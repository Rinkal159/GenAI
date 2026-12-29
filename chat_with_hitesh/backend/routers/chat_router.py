from fastapi import APIRouter, HTTPException, status
from schemas.chat_schema import (
    ChatRequest as ChatRequestSchema,
    ChatResponse as ChatResponseSchema,
)
from dotenv import load_dotenv
import os
from openai import OpenAI
from prompts import chat
from openai import APIStatusError, APIConnectionError

load_dotenv()

client = OpenAI(api_key=os.getenv("OPENAI_SECRET_KEY"))

chat_router = APIRouter(prefix="/chat", tags=["Chat"])


@chat_router.post("/", response_model=ChatResponseSchema)
def ask_ai(input: ChatRequestSchema):
    try:
        print("Input: ", input)
        res = client.responses.create(
            model="gpt-4.1-mini",
            previous_response_id=input.prev_message_id,  # type: ignore
            temperature=input.temp,  # type: ignore
            input=[
                {"role": "system", "content": chat.system_prompt},
                {"role": "user", "content": input.input},
            ],
        )
        print(res)
    except APIStatusError as e:
        raise HTTPException(
            status_code=(e.status_code),
            detail=str(e),
        )
    except APIConnectionError as e:
        raise HTTPException(
            status_code=502,
            detail=str(e),
        )

    return {"response": res.output_text, "prev_message_id": res.id}
