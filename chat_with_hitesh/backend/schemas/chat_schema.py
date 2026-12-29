from pydantic import BaseModel, ConfigDict, Field


class Base(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class ChatRequest(Base):
    input: str
    prev_message_id: str | None = None
    temp: float = Field(default=1.0, ge=1.0, le=2.0)


class ChatResponse(Base):
    response: str
    prev_message_id: str
