from fastapi import FastAPI
from routers.quiz_router import quiz_router
from exception_handlers.exception_handlers import exception_handlers
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

# cors error solution
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(quiz_router)

exception_handlers(app)