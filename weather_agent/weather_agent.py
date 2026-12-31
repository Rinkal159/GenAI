from openai import OpenAI
from dotenv import load_dotenv
import os
import json
import requests

from langfuse.openai import openai #type: ignore
from langfuse import observe


load_dotenv()

client = openai.Client(api_key=os.getenv("OPENAI_API_KEY"))

@observe
def get_weather(city: str):
    print(f"🛠️ Tool called for {city} ")
    url = f"https://wttr.in/{city}?format=%C+%t"
    res = requests.get(url)
    print(f"RES: {res.text}")
    if res.status_code == 200:
        return res.text
    return "Something went wrong"

@observe
def add(values):
    sum = 0
    for value in values:
        sum += int(value)
    return sum


available_tools = {
    "get_weather": {
        "fn": get_weather,
        "desc": "Takes a city name as input and returns the current weather of the city.",
    },
    "add": {
        "fn": add,
        "desc": "Takes numbers as array input and return sum of given input numbers.",
    },
}

system_prompts_available_tools_list = {
    name: tool["desc"] for name, tool in available_tools.items()
}

system_prompt = f"""
You're an AI assistant who is specialized in resolving queries.
You work on start, analyse, action and oberve mode.
For the given user query and available tools, analyse the step by step execution, based on the analysis, select the relevant tool from the available tools. and based on tool selection, you perform an action to call the tool.
Wait for the weather data, based on the weather result resolve the user query. 

Rules:
1. Provide JSON output
2. Always perform one step at a time and wait for the next input
3. Carefully examine the user query
4. Check the previous conversation before selecting a tool.
5. If the same query with same "City" has already been successfully answered
   and the previous result is still relevant, reuse that result.
6. Do not call the same tool again with the same input
   unless the user explicitly requests fresh data.
7. If the user asks a slightly different question that can
   be answered using previous results, use conversation history.
8. Call a tool only when new information is required.

Output JSON format:
{{
    "step": "string",
    "content": "string",
    "function": "the name of the function at step action",
    "input": "the input parameter of the function",
    "output": "the weather data returned by the tool"
}}

Available tools: {system_prompts_available_tools_list}

Example:
Input: "What is the current weather of Surat?"
Output: {{"step": "analyse", "content": "The user is interested in the current weather of Surat"}}
Output: {{"step": "analyse", "content": "From the available tools, i should call get_weather"}}
Output: {{"step": "action", "function": get_weather, "input": "surat", "output": "weather data"}}
Output: {{"step": "result", "content": "The current weather of Surat seems to be 30 degree celcium"}}
"""


prev_response_id = None

while True:
    user_query = input(">> ")
    if user_query.lower() in ("quit", "q"):
        break

    next_input = (
        [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_query},
        ]
        if prev_response_id is None
        else [{"role": "user", "content": user_query}]
    )

    while True:
        res = client.responses.create(
            model="gpt-4o-mini",
            text={"format": {"type": "json_object"}},
            previous_response_id=prev_response_id,
            input=next_input,  # type: ignore
        )

        # Save this before the next iteration, before any `continue`.
        prev_response_id = res.id

        # Response
        parsed_output = json.loads(res.output_text)
        step = parsed_output.get("step")
        content = parsed_output.get("content")

        if step == "analyse":
            print(f"🧠: {content}")
            next_input = [
                {
                    "role": "user",
                    "content": "Continue with the next step. Respond in JSON.",
                }
            ]
            continue

        elif step == "action":
            tool_name = parsed_output.get("function")
            tool_input = parsed_output.get("input")
            print(f"TOOL_INPUT: ", tool_input)

            tool = available_tools.get(tool_name)
            if tool is None:
                raise ValueError(f"Unknown tool: {tool_name}")

            print("TOOL: ", tool)

            tool_result = tool["fn"](tool_input)

            # Pass the actual tool result as the next input.
            next_input = [
                {
                    "role": "user",
                    "content": (
                        f"Tool {tool_name} returned this result for "
                        f"{tool_input!r}: {tool_result}. "
                        "Use it to answer the original question. Respond in JSON."
                    ),
                }
            ]

            continue

        elif step == "result":
            print(f"🌡️: {content}")
            break

        else:
            raise ValueError(f"Unexpected step: {step}")
