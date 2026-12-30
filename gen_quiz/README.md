# GenQuiz

An AI-powered quiz generator. Enter a topic, pick a difficulty and the number of questions, and get a set of multiple-choice questions with answers and explanations.

## Features

- Difficulty filter: **easy**, **moderate** or **hard** (default: moderate)
- Choose 1 to 30 questions (default: 10)
- Four options (A–D) per question, shown with the correct answer and a short explanation
- Difficulty badge on every question
- Loading placeholders, cancel, retry and a 60-second request timeout

## Screenshots

### Home screen

![GenQuiz home screen](screenshots/index.png)

Type a topic, optionally pick **Easy**, **Moderate** or **Hard**, set the number of questions and press the arrow button. If you leave the filters empty, you get 10 moderate questions.

### Generated quiz

![GenQuiz quiz on Authors and Books](screenshots/chat.png)

A quiz on "Authors and Books" with the default settings. The summary card shows the topic, question count and applied defaults. Each question card has a difficulty badge, four options, the correct answer and an explanation. The input bar stays at the bottom so you can start another quiz.

## Tech stack

- **Frontend:** React 19, Vite, Tailwind CSS 3
- **Backend:** Python, FastAPI, Pydantic
- **AI:** OpenAI Responses API (`gpt-4o-mini`)

## Project structure

```
.
├── backend/
│   ├── app.py                  # FastAPI app and CORS setup
│   ├── routers/                # Quiz endpoint
│   ├── schemas/                # Request model
│   ├── prompts/                # System prompt
│   └── exception_handlers/     # Error responses
├── src/                        # React app
├── screenshots/
├── index.html
└── package.json
```

## Getting started

### Prerequisites

- Node.js 20.19+ or 22.12+
- Python 3.10+
- An [OpenAI API key](https://platform.openai.com/api-keys)

### Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install fastapi uvicorn openai python-dotenv
```

Create `backend/.env`:

```env
OPENAI_SECRET_KEY=your_api_key_here
```

Start the server:

```bash
uvicorn app:app --reload
```

The API runs at `http://127.0.0.1:8000`, with interactive docs at `http://127.0.0.1:8000/docs`.

### Frontend

From the project root, in a second terminal:

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

## API

### `POST /quiz/`

```json
{
  "topic": "Space",
  "level": "hard",
  "count": 5
}
```

| Field | Type | Required | Description |
| --- | --- | --- | --- |
| `topic` | string | Yes | Quiz topic or request |
| `level` | string | No | `easy`, `moderate` or `hard` |
| `count` | integer | No | Number of questions (up to 30) |
| `prev_message_id` | string | No | Previous OpenAI response ID, for follow-ups |

The response is a JSON-encoded string containing the quiz:

```json
{
  "status": "ok",
  "topic": "Space",
  "level": "hard",
  "total_questions": 5,
  "assumptions": [],
  "questions": [
    {
      "id": 1,
      "difficulty": "hard",
      "question": "...",
      "options": { "A": "...", "B": "...", "C": "...", "D": "..." },
      "correct_answer": "B",
      "explanation": "..."
    }
  ]
}
```

`status` can also be `needs_input` (topic missing or too vague) or `error` (not a quiz request).

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Build for production |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run Oxlint |

## Disclaimer

Questions are AI-generated and can contain mistakes. Double-check important answers.

## License

Released under the [MIT License](LICENSE).