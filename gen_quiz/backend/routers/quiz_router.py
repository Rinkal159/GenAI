from fastapi import APIRouter, HTTPException, status
from schemas.quiz_schema import QuizInput as QuizInputSchema
from openai import OpenAI
from dotenv import load_dotenv
import os
from prompts.system_prompt import system_prompt
from openai import APIStatusError, APIConnectionError
import json

load_dotenv()

client = OpenAI(api_key=os.getenv("OPENAI_SECRET_KEY"))

quiz_router = APIRouter(prefix="/quiz", tags=["Quiz"])


@quiz_router.post("/")
def create_quiz(quiz_input: QuizInputSchema):
    try:
        res = client.responses.create(
            model="gpt-4o-mini",
            input=[
                {"role": "system", "content": system_prompt},
                {
                    "role": "user",
                    "content": json.dumps(
                        {
                            "topic": quiz_input.topic,
                            "level": quiz_input.level,
                            "count": quiz_input.count,
                        }
                    ),
                },
            ],
            previous_response_id=quiz_input.prev_message_id or None,
        )
    except APIStatusError as e:
        raise HTTPException(status_code=e.status_code, detail=str(e))
    except APIConnectionError as e:
        raise HTTPException(status_code=502, detail=str(e))

    return res.output_text
