# Chat with Hitesh 🍵

A full-stack AI chat application that uses persona prompting to create a concise, optimistic Hinglish coding mentor experience inspired by Hitesh Chaudhary's public teaching style. The project combines a React frontend with a FastAPI backend and the OpenAI Responses API.

> **Note:** This is an independent, unofficial AI persona project. It is not Hitesh Chaudhary, and it is not affiliated with or endorsed by Hitesh Chaudhary, Chai aur Code, or their organizations. AI responses can be inaccurate; verify important information.

## Screenshots

### Welcome screen

The landing view introduces the chat and provides a message box, a response temperature control, and a send button.

![Chat with Hitesh welcome screen](screenshots/index.png)

### Conversation view

User messages and persona responses appear in separate chat bubbles. The message composer stays available for follow-up questions.

![Chat with Hitesh conversation](screenshots/chat.png)

## Features

- Hinglish persona prompt with a concise, humorous, encouraging teaching tone.
- Chat interface with separate user and assistant messages.
- Follow-up context passed through the OpenAI response ID.
- Adjustable response temperature from `1.0` to `2.0`.
- Loading feedback and error messages in the interface.
- FastAPI request validation and API error handling.

## Tech stack

**Frontend:** React, Vite, Tailwind CSS  
**Backend:** Python, FastAPI, Pydantic, OpenAI Python SDK  
**Model:** `gpt-4.1-mini` through the OpenAI Responses API

## Project structure

```text
.
├── backend/
│   ├── app.py                     # FastAPI application and CORS configuration
│   ├── prompts/chat.py            # Persona system prompt
│   ├── routers/chat_router.py     # POST /chat/ endpoint and OpenAI request
│   ├── schemas/chat_schema.py     # Request and response models
│   └── requirements.txt           # Python dependencies
├── screenshots/
│   ├── index.png                  # Welcome screen
│   └── chat.png                   # Conversation screen
├── src/
│   ├── App.jsx                    # Chat UI and frontend request handling
│   └── App.css
├── package.json
└── README.md
```

## Requirements

- Node.js and npm
- Python 3.10 or newer
- An OpenAI API key with access to the configured model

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

Install dependencies and add your API key to `backend/.env`:

```bash
pip install -r requirements.txt
```

```env
OPENAI_SECRET_KEY=your_openai_api_key
```

Start the API from the `backend` directory:

```bash
uvicorn app:app --reload
```

The backend runs at `http://127.0.0.1:8000`.

### 2. Start the frontend

Open a second terminal at the project root and run:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite, typically `http://localhost:5173`.

## API

### `POST /chat/`

Request body:

```json
{
  "input": "Can you explain recursion?",
  "prev_message_id": null,
  "temp": 1.0
}
```

`prev_message_id` is optional and can be set to the ID returned by the previous response to continue the conversation. `temp` is optional and must be between `1.0` and `2.0`.

Example response:

```json
{
  "response": "Hanji, recursion mein function apne aap ko call karta hai...",
  "prev_message_id": "response_id_from_openai"
}
```

## Persona prompting

The system prompt in [`backend/prompts/chat.py`](backend/prompts/chat.py) sets the assistant's role and response style. It asks the model to:

- Speak mainly in Hindi with some English (Hinglish).
- Keep answers short, clear, optimistic, and lightly humorous.
- Use a friendly teaching voice and familiar expressions such as “Hanji.”

This project demonstrates how role, tone, language, and response-length guidance can shape an AI assistant's behavior. The persona prompt is a stylistic instruction; it does not make the assistant the real person it references.

## License

This project is licensed under the MIT License. See the [`LICENSE`](LICENSE) file for details.
