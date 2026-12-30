export default `print(^"Sun"^)~print("Moon")|What appears first?|Sun|Moon|Swap the two calls. What is last?|Sun|Moon|-print always needs a variable.|Which call outputs a blank line?|print()|print
print(^"09" ^+ "1")|What text appears?|091|10|What would 9 + 1 give without quotes?|10|91|+Strings can contain spaces.|Which keeps the plus sign visible?|"2+3"|2+3
age = 8~age ^= ^10~print(age)|Which value is printed?|10|8|Remove the second assignment. What prints?|8|10|+Reassigning a name replaces its old value.|Which is a valid name?|age2|2age
x = 9~x = x ^- ^2~print(x)|What is x now?|7|11|Repeat the subtraction once more. What prints?|5|7|-The right side uses the new value of x.|Which doubles x?|x = x * 2|x = x + 2
print(23 ^// ^4)|How many full groups?|5|6|How many items are left?|3|5|+The percent operator finds a remainder.|What is -5 // 2?|-3|-2
n = 6~print(f"XP: ^{n + 2}^")|What is displayed?|XP: 8|XP: n + 2|Change n to 2. What number appears?|4|6|-An f-string prints all braces literally.|Which expression triples n inside the text?|{n * 3}|(n * 3)
print(7 ^> ^7)|What prints?|False|True|What if the operator becomes >=?|True|False|+A comparison can be stored in a variable.|Which checks equality?|==|=
n = 4~if n ^< ^4:~    print("Low")|Does Low appear?|No|Yes|What if n is 3?|Low|Nothing|-Every if needs an else.|Which starts a block?|A colon|A period
x = 5~if x == 4:~    print("A")~^else:^~    print("B")|Which line runs?|B|A|Change x to 4. Which runs?|A|B|+Exactly one branch runs in this pair.|Where should else align?|With if|With print
for n in ^range(2, 6)^:~    print(n)|What is the last number?|5|6|Change the stop to 4. How many passes?|2|3|-The stop value is included.|Which produces 0 and 1?|range(2)|range(1, 2)
n = 4~while n > 0:~    print(n)~    n ^-= ^2|What prints?|4 then 2|4 then 2 then 0|Start at 0. How many passes?|0|1|+A while loop may never run.|Which value ends this loop?|0|2
for i in range(3):~    if i == 1:~        ^break^~    print(i)|Which value prints?|0|2|Replace break with continue. Which values print?|0 and 2|0 only|-break skips only one pass.|Which keyword does nothing?|pass|break
a = ["R", "G", "B"]~print(a[ ^2^ ])|Which letter prints?|B|G|Change the index to 0. Which letter prints?|R|B|-The first position is 1.|Which also reads the last item?|a[-1]|a[3]
a = [1]~a.^append^(4)~print(a)|What is the list now?|[1, 4]|[5]|Append 4 again. What is the length?|3|2|+Lists can contain duplicates.|Which reads the count?|len(a)|a.len()
bag = {"key": 3, "map": 1}~print(bag[^"key"^])|What is printed?|3|key|Which key gives 1?|map|key|-Every dictionary key must be an integer.|Which creates an empty dictionary?|{}|[]
def hello(^who^):~    print(who)~hello("Lee")|What prints?|Lee|who|Remove the call. What prints?|Nothing|Lee|+A parameter receives an argument.|Which calls the function with text?|hello("Pat")|def hello("Pat")
def add(n):~    ^return ^n + 2~print(add(5))|What number prints?|7|5|What is add(add(1))?|5|3|-Code after return always runs.|What is the result for zero?|2|0
total = 0~for n in [2, 3, 5]:~    total ^+= ^n~print(total)|What prints?|10|5|Start total at 1. What prints?|11|10|+The loop body runs three times.|What if += becomes =?|5|10`