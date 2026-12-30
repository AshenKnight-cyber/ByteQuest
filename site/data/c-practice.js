export default `int main(void) {~    ^puts("Go");^~    return 0;~}|With stdio.h, what line prints?|Go|0|Replace Go with Done. What is the exit status?|0|Done|-Returning zero prints zero.|Which header declares puts?|stdio.h|math.h
puts("Red");~^puts("Blue")^;|Which color appears second?|Blue|Red|Remove the first call. How many lines print?|1|2|+A semicolon terminates a call statement.|What separates the output lines?|Newlines|Commas
int n = 7;~printf("^%d^", n + 2);|What prints?|9|72|Change n to 0. Result?|2|0|-The format string is printed unchanged.|Which type holds a whole number?|int|void
double x = 3.5;~printf("^%.2f^", x);|What prints?|3.50|3.5|Use %.1f instead. Result?|3.5|3.50|+The precision controls displayed decimal places.|Which value has a fractional part?|2.5|2
char c = 'Z';~printf("^%c^", c);|What prints?|Z|c|Replace Z with q. What prints?|q|Q|-Double quotes create a character literal.|Which literal is one character?|'B'|"B"
int n = 26;~printf("%d", n ^% ^4);|What is the remainder?|2|6|Replace % with integer division. Result?|6|6.5|+A multiple of 4 leaves remainder zero.|Which divides evenly by 4?|28|26
int x = 2;~if (x ^== ^2) puts("Yes");|What prints?|Yes|Nothing|Replace == with !=. What prints?|Nothing|Yes|-A single equals sign compares values.|Which operator assigns?|=|==
int n = 8;~if (n % 2) puts("Odd");~^else ^puts("Even");|What prints?|Even|Odd|Change n to 9. What prints?|Odd|Even|+Zero counts as false.|Which result signals an even number here?|0|1
int n = 6;~if (n > 2 ^&& ^n < 6) puts("In");|Does In print?|No|Yes|Make n equal 5. Result?|In|Nothing|-Passing the first test is enough.|Which number satisfies both tests?|3|2
for (int i = 1; i < 4; ^i++^) printf("%d", i);|Which digits print?|123|1234|Use i <= 4. Final digit?|4|3|+The update runs after the body.|How many passes originally?|3|4
int n = 2;~while (n > 0) { printf("%d", n); ^n--^; }|Which digits appear?|21|210|Begin at zero. How many iterations?|0|1|-The condition is checked only afterward.|Which update moves toward zero?|n--|n++
for (int i = 1; i < 5; i++) {~ if (i == 2) ^continue^;~ printf("%d", i);~}|What prints?|134|1|Replace continue with break. Result?|1|134|+continue skips the current print.|Which is the last digit in the original?|4|5
int a[] = {5, 2, 6};~printf("%d", a[^0^]);|What prints?|5|2|Read index 2 instead. Result?|6|2|-Index 3 is safe here.|What is the array length?|3|2
int a[] = {1, 4};~for (int i = 0; i ^< ^2; ++i) printf("%d", a[i]);|What prints?|14|41|Start i at 1. Output?|4|1|+The largest valid index is one.|Which extension risks an invalid read?|i <= 2|i < 2
char s[] = "Hi";~printf("^%s^", s);|Which text appears?|Hi|s|Change to Hey. Array length in bytes?|4|3|+The terminator uses storage.|Which index holds i in Hi?|1|0
int x = 3;~int *p = ^&^x;~*p = 6;|What is x now?|6|3|Set x to 8 next. What is *p?|8|6|-A pointer always holds a separate copy of the number.|Which reads the pointed value?|*p|&p
int cube(int n) { return ^n * n * n^; }|What is cube(2)?|8|6|What is cube(3)?|27|9|+The result type is int.|What is the parameter name?|n|cube
int a[] = {7, 3, 8};~int best = a[0];~for (int i = 1; i < 3; i++)~ if (a[i] ^> ^best) best = a[i];|Final best?|8|7|Change > to <. Result?|3|8|-The first item must be zero.|How many comparisons against best occur?|2|3`