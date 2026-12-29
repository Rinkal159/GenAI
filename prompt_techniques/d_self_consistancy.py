from google import genai
from dotenv import load_dotenv
import os
from collections import Counter

load_dotenv()

client = genai.Client(api_key=os.getenv("GEMINI_SECRET_KEY"))

system_prompt = """
You will assess the question in all ways, because the same question may have different contexts.

You will provide different answers for the same question if the question have different meanings.

Example:
Input: Which is greater? 9.8 or 9.11?
Output: 9.11 is greater when they are just numerical values and
9.8 greater when they are chapters of a book
"""

answers = []

for _ in range(5):
    res = client.interactions.create(
        model="gemini-3.1-flash-lite",
        system_instruction=system_prompt,
        input="13 is 1. Am i right?"
    )
    answers.append(res.output_text.strip()) #type: ignore
    
final_answer = Counter(answers).most_common(1)[0][0]
print(final_answer)