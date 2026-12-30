from openai import OpenAI
from dotenv import load_dotenv
import os
from system_prompt import SYSTEM_PROMPT
import json
import subprocess

load_dotenv()

client = OpenAI(api_key=os.getenv("OPENAI_SECRET_KEY"))

def run_tool(tool, inp):
    if tool == "run_command":
        r = subprocess.run(inp, shell=True, capture_output=True, text=True)
        return r.stdout + r.stderr
    if tool == "write_file":
        os.makedirs(os.path.dirname(inp["path"]) or ".", exist_ok=True)
        with open(inp["path"], "w") as f:
            f.write(inp["content"])
        return f"Wrote {inp['path']}"


input_que = "> "

prev_message_id = None

while True:
    user_input = input(input_que)
    if user_input.lower() == "quit":
        break
    
    next_input = [
        {"role": "system", "content": SYSTEM_PROMPT},
        {"role": "user", "content": user_input.strip()}
    ]
    
    while True:
        res = client.responses.create(
            model="gpt-4o-mini",
            previous_response_id=prev_message_id,
            input=next_input # type: ignore
        )

        prev_message_id = res.id

        parsed_output = json.loads(res.output_text)
        step = parsed_output["step"]
        content = parsed_output["content"]

        if step == "clarify":
            input_que = f"{content} > "
            break
        elif step == "action":
            result = run_tool(parsed_output["tool"], parsed_output["input"])
            next_input = [{"role": "user", "content": json.dumps({"step": "observe", "content": result})}]
        elif step == "output":
            print( f"🤖 {content}")
            input_que = "> "
            break
        else:
            print(f"📝 {step}: {content}")
            next_input = [{"role": "user", "content": "Continue with the next step."}]
    
