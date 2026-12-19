from google import genai
from dotenv import load_dotenv
import os

load_dotenv()

client = genai.Client(api_key=os.getenv("GEMINI_SECRET_KEY"))

res = client.interactions.create(model="gemini-4-hydrogen", input="Hi! How are you?")

print(res.output_text)
