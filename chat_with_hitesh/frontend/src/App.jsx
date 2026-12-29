import { useState } from "react";
import "./App.css";

function App() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [prevMessageId, setPrevMessageId] = useState(null);
  const [temperature, setTemperature] = useState(1);

  const hasMessages = messages.length > 0;

  async function sendMessage(event) {
    event.preventDefault();

    const text = message.trim();
    if (!text || isLoading) return;

    setError("");
    setMessage("");
    setMessages((current) => [...current, { role: "user", text }]);
    setIsLoading(true);

    try {
      const response = await fetch("http://127.0.0.1:8000/chat/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          input: text,
          prev_message_id: prevMessageId,
          temp: temperature,
        }),
      });

      const data = await response.json();
      console.log("RES: ", data)

      if (!response.ok) {
        const detail = data.detail;
        const errorMessage =
          typeof detail === "string"
            ? detail
            : detail?.message || "Something went wrong. Please try again.";

        throw new Error(errorMessage);
      }

      setMessages((current) => [
        ...current,
        { role: "assistant", text: data.response },
      ]);
      setPrevMessageId(data.prev_message_id);
    } catch (err) {
      setError(err.message || "Could not connect to the chat service.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#080d1c] text-slate-100">
      <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col px-4 py-8 sm:px-8">
        <header
          className={`text-center transition-all duration-700 ease-in-out ${
            hasMessages ? "mb-6 pt-2" : "flex flex-1 flex-col justify-center"
          }`}
        >
          <h1
            className={`font-black tracking-tight font-normal  ${
              hasMessages ? "text-xl sm:text-2xl" : "text-4xl sm:text-6xl"
            }`}
          >
            Chat with{" "}
            <span className="text-blue-400 font-semibold">Hitesh!</span>🍵
          </h1>

          <p
            className={`text-slate-400  ${
              hasMessages ? "mt-1 text-xs opacity-80" : "mt-4 text-lg"
            }`}
          >
            Hanji! Kya haal chaal?
          </p>

          {!hasMessages && (
            <form
              onSubmit={sendMessage}
              className="mx-auto mt-10 w-full max-w-2xl rounded-3xl border border-white/10 bg-[#10182b] p-2 shadow-2xl shadow-black/30"
            >
              <MessageInput
                message={message}
                setMessage={setMessage}
                isLoading={isLoading}
                temperature={temperature}
                setTemperature={setTemperature}
              />
            </form>
          )}
        </header>

        {hasMessages && (
          <>
            <section
              aria-live="polite"
              className="flex-1 space-y-5 overflow-y-auto py-4"
            >
              {messages.map((item, index) => (
                <div
                  key={`${item.role}-${index}`}
                  className={`flex ${
                    item.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[90%] whitespace-pre-wrap rounded-2xl px-5 py-3 leading-7 sm:max-w-[75%] ${
                      item.role === "user"
                        ? "rounded-br-md bg-blue-600 text-white"
                        : "rounded-bl-md border border-white/10 bg-[#10182b] text-slate-200"
                    }`}
                  >
                    {item.text}
                  </div>
                </div>
              ))}

              {isLoading && (
                <div className="text-sm text-blue-300 animate-pulse">
                  Thinking...
                </div>
              )}
            </section>

            {error && (
              <div
                role="alert"
                className="mb-3 rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200"
              >
                {error}
              </div>
            )}

            <form
              onSubmit={sendMessage}
              className="mx-auto w-full max-w-2xl rounded-3xl border border-white/10 bg-[#10182b] p-2 shadow-2xl shadow-black/30"
            >
              <MessageInput
                message={message}
                setMessage={setMessage}
                isLoading={isLoading}
                temperature={temperature}
                setTemperature={setTemperature}
              />
            </form>
          </>
        )}

        {!hasMessages && error && (
          <div
            role="alert"
            className="mx-auto mt-4 w-full max-w-2xl rounded-xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm text-red-200"
          >
            {error}
          </div>
        )}

        <p className="pt-4 text-center text-xs text-slate-600">
          Hitesh can make mistakes. Double-check important answers.
        </p>
      </main>
    </div>
  );
}

function MessageInput({
  message,
  setMessage,
  isLoading,
  temperature,
  setTemperature,
}) {
  return (
    <div className="flex items-center gap-2">
      <label htmlFor="chat-message" className="sr-only">
        Your message
      </label>

      <input
        id="chat-message"
        type="text"
        value={message}
        onChange={(event) => setMessage(event.target.value)}
        placeholder="Ask Hitesh anything..."
        className="min-w-0 flex-1 bg-transparent px-4 py-3 text-sm text-white outline-none placeholder:text-slate-500"
      />

      <label
        htmlFor="chat-temperature"
        title="Temperature controls how varied or creative the response is. Higher values give more varied responses."
        className="flex shrink-0 items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-2.5 py-2 text-sm text-slate-300"
      >
        <span aria-hidden="true" className="">
          🌡️
        </span>
        <span className="sr-only">
          Temperature, controls how varied or creative responses are
        </span>
        <input
          id="chat-temperature"
          type="number"
          min="1"
          max="2"
          step="0.1"
          value={temperature}
          onChange={(event) => setTemperature(Number(event.target.value))}
          aria-label="Temperature, from 1 to 2"
          className="w-12 bg-transparent text-center text-sm text-slate-300 outline-none"
        />
      </label>

      <button
        type="submit"
        disabled={!message.trim() || isLoading}
        aria-label="Send message"
        className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-blue-600 text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-40"
      >
        ➜
      </button>
    </div>
  );
}

export default App;
