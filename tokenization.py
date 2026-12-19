import tiktoken

encoder = tiktoken.encoding_for_model('gpt-4o')
print("Vocab size: ", encoder.n_vocab) 

text = "I enjoy coding."
tokens = encoder.encode(text)
print("Tokens: ", tokens)

