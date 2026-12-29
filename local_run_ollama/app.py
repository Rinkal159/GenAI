from ollama import Client

client = Client(host="http://localhost:11434")

# replace "gemma3:1b" (1b means 1 billion data) with the model you want to work with, everything else remains the same 
client.pull("gemma3:1b")

res = client.chat(model="gemma3:1b", messages=[{"role": "user", "content": input}])
print(f"🤖 {res["message"]["content"]}")
