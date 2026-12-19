from openai import OpenAI
from dotenv import load_dotenv
import os

load_dotenv()

client = OpenAI(api_key=os.getenv("OPENAI_SECRET_KEY"))

# traditional message-based interface
res = client.chat.completions.create(
    model="gpt-4.1",
    messages=[{"role": "user", "content": "What is Python?"}],  # uses messages
)
print(res.choices[0].message.content)

# newer API
res = client.responses.create(
    model="gpt-6.2-astra",
    input=[{"role": "user", "content": "Hi! How are you?"}],  # uses input
)
print(res.output_text)
