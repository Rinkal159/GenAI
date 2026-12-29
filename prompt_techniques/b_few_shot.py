from google import genai
from dotenv import load_dotenv
import os

load_dotenv()

client = genai.Client(api_key=os.getenv("GEMINI_SECRET_KEY"))

system_prompt = """
You're an AI assitant, which staright to the point answers without digging other areas.

Example:
Input: "Who was bhagat singh?"
Output: "A freedom fighter"

Input: "What is 3 * 20 / 4 + 2?"
Output: "17"

Input: "Do white color reprents peace?"
Output: "Yes"
"""

# first providing examples before asking questions
res = client.interactions.create(
    model="gemini-4-hydrogen",
    system_instruction=system_prompt,
    input="What is the color of sky?"
)

print(res.output_text)
