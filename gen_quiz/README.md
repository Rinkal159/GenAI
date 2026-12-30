# GenQuiz 🧠

An AI-powered quiz generator. Enter a topic, choose a difficulty and question count, and get multiple-choice questions with answers and explanations.

## Screenshots

### Home screen

Type a topic, optionally choose **Easy**, **Moderate** or **Hard**, set the number of questions, and press the arrow button. Empty filters use the defaults of 10 moderate questions.

![GenQuiz home screen](screenshots/index.png)

### Generated quiz

A quiz on “Authors and Books” using the default settings. The summary card shows the topic, question count and applied defaults. Each question card includes a difficulty badge, four options, the correct answer and an explanation. The input bar stays available so you can start another quiz.

![GenQuiz generated quiz](screenshots/chat.png)

## Features

- Difficulty filter: **easy**, **moderate** or **hard** (default: moderate).
- Choose 1 to 30 questions (default: 10).
- Four options (A–D) per question, with the correct answer and a short explanation.
- Difficulty badge on every question.
- Loading placeholders, cancel and retry controls, and a 60-second request timeout.

## Tech stack

**Frontend:** React 19, Vite, Tailwind CSS 3  
**Backend:** Python, FastAPI, Pydantic  
**Model:** `gpt-4o-mini` through the OpenAI Responses API

## Project structure

```text
.
├── backend/
│   ├── app.py                  # FastAPI app and CORS setup
│   ├── routers/                # Quiz endpoint
│   ├── schemas/                # Request model
│   ├── prompts/                # System prompt
│   └── exception_handlers/     # Error responses
├── screenshots/
│   ├── index.png               # Home screen
│   └── chat.png                # Generated quiz
├── src/                        # React app
├── index.html
├── package.json
└── README.md
```

## Requirements

- Node.js 20.19+ or 22.12+
- Python 3.10 or newer
- An [OpenAI API key](https://platform.openai.com/api-keys)

## Setup and run

### 1. Configure the backend

From the project root, create a virtual environment and install the backend dependencies:

```bash
cd backend
python -m venv .venv
```

Activate the environment:

```bash
# Windows PowerShell
.venv\Scripts\Activate.ps1

# macOS / Linux
source .venv/bin/activate
```

Install the dependencies:

```bash
pip install fastapi uvicorn openai python-dotenv
```

Add your API key to `backend/.env`:

```env
OPENAI_SECRET_KEY=your_openai_api_key
```

Start the API from the `backend` directory:

```bash
uvicorn app:app --reload
```

The backend runs at `http://127.0.0.1:8000`. Interactive API docs are available at `http://127.0.0.1:8000/docs`.

### 2. Start the frontend

Open a second terminal at the project root and run:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite, typically `http://localhost:5173`.

## API

### `POST /quiz/`

Example request:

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
| `count` | integer | No | Number of questions, up to 30 |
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

The status can also be `needs_input` when the topic is missing or too vague, or `error` when the request is not for a quiz.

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
