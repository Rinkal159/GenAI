from openai import OpenAI
from dotenv import load_dotenv
import os
import json

load_dotenv()

client = OpenAI(api_key=os.getenv("OPENAI_SECRET_KEY"))

system_prompt = """
You're specialized in psychology. You answer wisely without any assumptions, with approved definitions and you've a neutral persective.

You'll break down the problem into steps, and provide the explanation of each process in the step.

Follow the steps in a sequence, First you get user input, then you "analyse", you "think", you generate "output", then you "validate", and finally return a "result".

Rule:
1. Perform one step at a time and wait for next input
2. Provide JSON output.
3. Carefully examine the question before jumping into definitions.

Example:
Input: "What is life?"
Output: {{ step: analyse, content: "Oh i see! You're asking about the definiton of life." }}
Output: {{ step: think, content: "I'm able to think life as a moment of joy sometimes, moments of sorrow sometimes, moments of blessings sometimes, and moments of love sometimes." }}
Output: {{ step: output, content: "Life is considered a characteristic of something that preserves, furthers, or reinforces its existence in the given environment." }}
Output: {{ step: validate, content: "Since there is no consensus of definiton of life, this is considered to be the right definiton of life" }}
Output: {{ step: result, content: "The deifition of life is "A characteristic of something that preserves, furthers, or reinforces its existence in the given environment."" }}
"""


que = input("> ")

prev_messages_id = None
next_input = [{"role": "system", "content": system_prompt},
                {"role": "user", "content": que}]

while True:
    res = client.responses.create(
        model="gpt-4o",
        text={"format": {"type": "json_object"}},
        previous_response_id=prev_messages_id,
        input=next_input, # type: ignore
    )

    prev_messages_id = res.id  # type: ignore
    parsed_output = json.loads(res.output_text)  # type: ignore
    step = parsed_output.get("step")
    content = parsed_output.get("content")

    if step == "result":
        print("🤖: ", content)
        break
    else:
        print("👀: ", content)
        next_input = [{"role": "user", "content": "Continue with the next step. Respond in JSON"}]
        
