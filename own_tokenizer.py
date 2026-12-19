text = "i love programming"
arr = text.split(" ")

def char_to_num_map(c):
    return str(ord(c))

for i in range(0, len(arr)):
    sum = ""
    for j in range(0, len(arr[i])):
        sum = sum + char_to_num_map(arr[i][j])
    arr[i] = sum # type: ignore
        
print(arr)