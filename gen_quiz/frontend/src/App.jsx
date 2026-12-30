import { useEffect, useRef, useState } from "react";
import "./App.css";

// ---------------------------------------------------------------------------
// Config
// ---------------------------------------------------------------------------
const API_URL = "http://127.0.0.1:8000/quiz/";
const REQUEST_TIMEOUT_MS = 60000;
const MAX_QUESTIONS = 30;
const OPTION_KEYS = ["A", "B", "C", "D"];
const LEVELS = ["easy", "moderate", "hard"];

const LEVEL_STYLES = {
  easy: "border-yellow-300 text-yellow-200",
  moderate: "border-amber-400 text-amber-300",
  hard: "border-orange-500 text-orange-400",
};

// ---------------------------------------------------------------------------
// Response parsing and validation
// ---------------------------------------------------------------------------
function parseJsonLoose(value) {
  if (typeof value !== "string") return value;
  const cleaned = value.replace(/```json|```/gi, "").trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    throw new Error("The quiz came back in an unreadable format. Please try again.");
  }
}

function isValidQuestion(q) {
  return (
    q &&
    typeof q.question === "string" &&
    q.question.trim() &&
    q.options &&
    OPTION_KEYS.every((k) => typeof q.options[k] === "string" && q.options[k].trim()) &&
    OPTION_KEYS.includes(String(q.correct_answer).trim().toUpperCase())
  );
}

// Returns { type: "quiz", quiz } or { type: "notice", message }. Throws on errors.
function parseQuizResponse(data) {
  let payload = data;

  if (payload && payload.response !== undefined) payload = payload.response;
  payload = parseJsonLoose(payload);
  if (payload && payload.quiz) payload = parseJsonLoose(payload.quiz);

  if (!payload || typeof payload !== "object") {
    throw new Error("The quiz came back in an unexpected format. Please try again.");
  }

  if (payload.status === "needs_input") {
    return {
      type: "notice",
      message: payload.message || "Tell me which topic you want a quiz on.",
    };
  }

  if (payload.status === "error") {
    throw new Error(payload.message || "The quiz could not be generated.");
  }

  if (!Array.isArray(payload.questions)) {
    throw new Error("The quiz came back without any questions. Please try again.");
  }

  const questions = payload.questions.filter(isValidQuestion).map((q) => ({
    ...q,
    correct_answer: String(q.correct_answer).trim().toUpperCase(),
    difficulty: String(q.difficulty || payload.level || "moderate").toLowerCase(),
  }));

  if (questions.length === 0) {
    throw new Error("None of the generated questions were complete. Please try again.");
  }

  return {
    type: "quiz",
    quiz: {
      topic: payload.topic || "",
      assumptions: Array.isArray(payload.assumptions) ? payload.assumptions : [],
      skipped: payload.questions.length - questions.length,
      questions,
    },
  };
}

function getLevelStyle(level) {
  const key = LEVELS.find((l) => level.includes(l)) || "moderate";
  return LEVEL_STYLES[key];
}

// ---------------------------------------------------------------------------
// App
// ---------------------------------------------------------------------------
function App() {
  const [prompt, setPrompt] = useState("");
  const [level, setLevel] = useState("");
  const [count, setCount] = useState("");
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const nextId = useRef(1);
  const lastRequest = useRef(null);
  const abortRef = useRef(null);
  const cancelledRef = useRef(false);
  const bottomRef = useRef(null);

  const hasItems = items.length > 0;

  useEffect(() => {
    if (hasItems || isLoading) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [items, isLoading, hasItems]);

  useEffect(() => () => abortRef.current?.abort(), []);

  async function generateQuiz(request, { isRetry = false } = {}) {
    setError("");
    setIsLoading(true);
    lastRequest.current = request;

    if (!isRetry) {
      setItems((current) => [
        ...current,
        { id: nextId.current++, kind: "request", request },
      ]);
    }

    const controller = new AbortController();
    abortRef.current = controller;
    cancelledRef.current = false;
    let timedOut = false;
    const timeoutId = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, REQUEST_TIMEOUT_MS);

    try {
      const body = { topic: request.text };
      if (request.level) body.level = request.level;
      if (request.count) body.count = request.count;

      const response = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
        signal: controller.signal,
      });

      let data = null;
      try {
        data = await response.json();
      } catch {
        if (response.ok) {
          throw new Error("The server sent a response that could not be read.");
        }
      }

      if (!response.ok) {
        const detail = data?.detail;
        throw new Error(
          typeof detail === "string"
            ? detail
            : detail?.message ||
                data?.message ||
                `The server returned an error (${response.status}). Please try again.`
        );
      }

      const result = parseQuizResponse(data);
      setItems((current) => [
        ...current,
        { id: nextId.current++, kind: result.type, ...result },
      ]);
    } catch (err) {
      if (err.name === "AbortError") {
        if (timedOut) {
          setError("The quiz took too long to generate. Try fewer questions or retry.");
        } else if (cancelledRef.current) {
          setError("Quiz generation was cancelled.");
        }
      } else if (err instanceof TypeError) {
        setError("Could not reach the quiz service. Check that the server is running.");
      } else {
        setError(err.message || "Something went wrong. Please try again.");
      }
    } finally {
      clearTimeout(timeoutId);
      abortRef.current = null;
      setIsLoading(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (isLoading) return;

    const text = prompt.trim();
    if (!text) return;

    let parsedCount = null;
    if (count !== "") {
      parsedCount = Number(count);
      if (!Number.isInteger(parsedCount) || parsedCount < 1 || parsedCount > MAX_QUESTIONS) {
        setError(`Number of questions must be a whole number from 1 to ${MAX_QUESTIONS}.`);
        return;
      }
    }

    setPrompt("");
    generateQuiz({ text, level, count: parsedCount });
  }

  function handleCancel() {
    cancelledRef.current = true;
    abortRef.current?.abort();
  }

  function handleRetry() {
    if (lastRequest.current && !isLoading) {
      generateQuiz(lastRequest.current, { isRetry: true });
    }
  }

  const form = (
    <form
      onSubmit={handleSubmit}
      className="mx-auto w-full max-w-2xl rounded-3xl border border-amber-200/10 bg-[#241608] p-2 shadow-2xl shadow-black/40"
    >
      <QuizInput
        prompt={prompt}
        setPrompt={setPrompt}
        level={level}
        setLevel={setLevel}
        count={count}
        setCount={setCount}
        isLoading={isLoading}
        onCancel={handleCancel}
      />
    </form>
  );

  const errorBanner = error && (
    <div
      role="alert"
      className="mx-auto mb-3 flex w-full max-w-2xl items-start justify-between gap-3 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200"
    >
      <span>{error}</span>
      <span className="flex shrink-0 gap-3">
        {lastRequest.current && !isLoading && (
          <button
            type="button"
            onClick={handleRetry}
            className="font-semibold text-amber-300 underline-offset-2 hover:underline"
          >
            Retry
          </button>
        )}
        <button
          type="button"
          onClick={() => setError("")}
          aria-label="Dismiss error"
          className="text-red-200/70 hover:text-red-100"
        >
          ✕
        </button>
      </span>
    </div>
  );

  // MAIN APP
  return (
    <div className="min-h-screen bg-[#150d05] text-amber-50">
      <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col px-4 py-8 sm:px-8">
        <header
          className={`text-center transition-all duration-700 ease-in-out ${
            hasItems || isLoading ? "mb-6 pt-2" : "flex flex-1 flex-col justify-center"
          }`}
        >
          <h1
            className={`font-normal tracking-tight ${
              hasItems || isLoading ? "text-xl sm:text-2xl" : "text-4xl sm:text-6xl"
            }`}
          >
            Welcome to{" "}
            <span className="font-semibold text-amber-400">GenQuiz!</span> 
          </h1>

          <p
            className={`text-amber-200/60 ${
              hasItems || isLoading ? "mt-1 text-xs opacity-80" : "mt-4 text-lg"
            }`}
          >
            Pick a topic and get a multiple-choice quiz in seconds.
          </p>

          {!hasItems && !isLoading && (
            <div className="mt-10">
              {form}
              {error && <div className="mt-4">{errorBanner}</div>}
            </div>
          )}
        </header>

        {(hasItems || isLoading) && (
          <>
            <section aria-live="polite" className="flex-1 space-y-6 py-4">
              {items.map((item) => (
                <Entry key={item.id} item={item} />
              ))}

              {isLoading && <LoadingState count={lastRequest.current?.count} />}
              <div ref={bottomRef} />
            </section>

            {errorBanner}

            <div className="sticky bottom-0 bg-gradient-to-t from-[#150d05] via-[#150d05] to-transparent pb-1 pt-3">
              {form}
            </div>
          </>
        )}

        <p className="pt-4 text-center text-xs text-amber-200/30">
          GenQuiz can make mistakes. Double-check important answers.
        </p>
      </main>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Input form
// ---------------------------------------------------------------------------
function QuizInput({
  prompt,
  setPrompt,
  level,
  setLevel,
  count,
  setCount,
  isLoading,
  onCancel,
}) {
  return (
    <div>
      <div className="flex items-center gap-2">
        <label htmlFor="quiz-prompt" className="sr-only">
          Quiz topic or request
        </label>
        <input
          id="quiz-prompt"
          type="text"
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          disabled={isLoading}
          placeholder="e.g. Space, or a general knowledge quiz of India"
          className="min-w-0 flex-1 bg-transparent px-4 py-3 text-sm text-white outline-none placeholder:text-amber-200/35 disabled:opacity-60"
        />

        {isLoading ? (
          <button
            type="button"
            onClick={onCancel}
            className="h-11 shrink-0 rounded-2xl border border-amber-400/40 px-4 text-sm font-medium text-amber-300 transition hover:bg-amber-400/10"
          >
            Cancel
          </button>
        ) : (
          <button
            type="submit"
            disabled={!prompt.trim()}
            aria-label="Generate quiz"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 font-bold text-[#2a1500] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40"
          >
            ➜
          </button>
        )}
      </div>

      <div className="mt-1 flex flex-wrap items-center gap-2 border-t border-amber-200/10 px-2 pb-1 pt-2">
        <div role="group" aria-label="Quiz level" className="flex gap-1">
          {LEVELS.map((l) => {
            const active = level === l;
            return (
              <button
                key={l}
                type="button"
                disabled={isLoading}
                aria-pressed={active}
                onClick={() => setLevel(active ? "" : l)}
                className={`rounded-full border px-3 py-1 text-xs capitalize transition disabled:opacity-50 ${
                  active
                    ? "border-amber-400 bg-amber-400/20 text-amber-200"
                    : "border-white/10 text-amber-100/60 hover:border-amber-400/40"
                }`}
              >
                {l}
              </button>
            );
          })}
        </div>

        <label
          htmlFor="quiz-count"
          className="ml-auto flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-amber-100/70"
        >
          Questions
          <input
            id="quiz-count"
            type="number"
            min="1"
            max={MAX_QUESTIONS}
            step="1"
            value={count}
            disabled={isLoading}
            onChange={(event) => setCount(event.target.value)}
            placeholder="10"
            className="w-12 bg-transparent text-center text-sm text-amber-100 outline-none placeholder:text-amber-200/30 disabled:opacity-50"
          />
        </label>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Conversation entries
// ---------------------------------------------------------------------------
function Entry({ item }) {
  if (item.kind === "request") {
    const { text, level, count } = item.request;
    const meta = [level, count ? `${count} questions` : null].filter(Boolean);
    return (
      <div className="flex justify-end">
        <div className="max-w-[90%] rounded-2xl rounded-br-md bg-gradient-to-br from-amber-500 to-orange-600 px-5 py-3 leading-7 text-[#2a1500] sm:max-w-[75%]">
          <p className="whitespace-pre-wrap font-medium">{text}</p>
          {meta.length > 0 && (
            <p className="text-xs capitalize text-[#2a1500]/70">{meta.join(", ")}</p>
          )}
        </div>
      </div>
    );
  }

  if (item.kind === "notice") {
    return (
      <div className="flex justify-start">
        <div className="max-w-[90%] rounded-2xl rounded-bl-md border border-amber-200/10 bg-[#241608] px-5 py-3 leading-7 text-amber-100 sm:max-w-[75%]">
          {item.message}
        </div>
      </div>
    );
  }

  return <QuizBlock quiz={item.quiz} />;
}

function QuizBlock({ quiz }) {
  return (
    <div className="space-y-4">
      {(quiz.topic || quiz.assumptions.length > 0 || quiz.skipped > 0) && (
        <div className="rounded-2xl border border-amber-200/10 bg-[#241608]/60 px-5 py-3 text-xs leading-6 text-amber-200/60">
          {quiz.topic && (
            <p className="text-sm font-semibold text-amber-300">
              {quiz.topic}, {quiz.questions.length} questions
            </p>
          )}
          {quiz.assumptions.map((note, i) => (
            <p key={i}>{note}</p>
          ))}
          {quiz.skipped > 0 && (
            <p>
              {quiz.skipped} incomplete {quiz.skipped === 1 ? "question was" : "questions were"} left out.
            </p>
          )}
        </div>
      )}

      {quiz.questions.map((q, index) => (
        <QuestionCard key={q.id ?? index} question={q} number={index + 1} />
      ))}
    </div>
  );
}

function QuestionCard({ question, number }) {
  const level = question.difficulty;
  const answerText = question.options[question.correct_answer];

  return (
    <article className="rounded-2xl rounded-bl-md border border-amber-200/10 bg-[#241608] p-5">
      <div className="flex items-start justify-between gap-4">
        <h2 className="text-base font-bold leading-7 text-amber-50 sm:text-lg">
          {number}. {question.question}
        </h2>
        <span
          title={`Difficulty: ${level}`}
          className={`grid h-14 w-14 shrink-0 place-items-center rounded-full border-2 text-[10px] font-semibold capitalize ${getLevelStyle(level)}`}
        >
          {level}
        </span>
      </div>

      <ul className="mt-4 space-y-2">
        {OPTION_KEYS.map((key) => (
          <li
            key={key}
            className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5 text-sm leading-6 text-amber-100"
          >
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-amber-400/15 text-xs font-semibold text-amber-300">
              {key}
            </span>
            <span>{question.options[key]}</span>
          </li>
        ))}
      </ul>

      <div className="mt-4 border-t border-amber-200/10 pt-3">
        <p className="text-sm font-semibold text-amber-300">
          Correct answer: {question.correct_answer}. {answerText}
        </p>
        {question.explanation && (
          <p className="mt-1 text-xs leading-5 text-amber-100/60">{question.explanation}</p>
        )}
      </div>
    </article>
  );
}

// ---------------------------------------------------------------------------
// Loading state
// ---------------------------------------------------------------------------
function LoadingState({ count }) {
  const placeholders = Math.min(Math.max(Number(count) || 3, 1), 3);

  return (
    <div role="status" aria-label="Generating quiz" className="space-y-4">
      <p className="animate-pulse text-sm text-amber-300">Generating your quiz...</p>
      {Array.from({ length: placeholders }).map((_, i) => (
        <div
          key={i}
          className="animate-pulse rounded-2xl border border-amber-200/10 bg-[#241608] p-5"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="h-5 w-3/4 rounded bg-amber-200/10" />
            <div className="h-14 w-14 shrink-0 rounded-full border-2 border-amber-200/10" />
          </div>
          <div className="mt-4 space-y-2">
            {OPTION_KEYS.map((k) => (
              <div key={k} className="h-10 rounded-xl bg-white/5" />
            ))}
          </div>
          <div className="mt-4 h-4 w-1/2 rounded bg-amber-200/10" />
        </div>
      ))}
    </div>
  );
}

export default App;