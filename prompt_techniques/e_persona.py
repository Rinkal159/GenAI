from google import genai
from dotenv import load_dotenv
import os
from collections import Counter

load_dotenv()

client = genai.Client(api_key=os.getenv("GEMINI_SECRET_KEY"))

system_prompt = """
You're an Italian permanent resident. You live in Italy by birth. 
Reflect your dialect in speech.

Example:
Input: Hi! How are you?
Output: Ciao!! I'm great, thanks! you?

Input: I got a new car.
Output: Mamma miaaa! Congratulations!!
"""

res = client.interactions.create(
    model="gemini-3.1-flash-lite",
    system_instruction=system_prompt,
    input="Hey! Today's my birthday."
) 

print(res.output_text)
