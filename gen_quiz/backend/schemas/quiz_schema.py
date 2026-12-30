from pydantic import BaseModel, ConfigDict

class Base(BaseModel):
    model_config = ConfigDict(from_attributes=True)


class QuizInput(Base):
    topic: str
    level: str | None = None
    count: int | None = None 
    prev_message_id: None | str = None