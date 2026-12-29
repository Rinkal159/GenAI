from google import genai
from dotenv import load_dotenv
import os

load_dotenv()

client = genai.Client(api_key=os.getenv("GEMINI_SECRET_KEY"))


# direct asking questions without giving context or examples
res = client.interactions.create(
    model="gemini-4-carbon",
    input="What is 2 + 2",
)

print(res.output_text)
