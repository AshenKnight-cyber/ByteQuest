// One explanation for each lesson's second example, in path order.
export const walkthrough={
python:`Python runs the two calls from top to bottom. Each print adds a newline, so swapping the calls puts Sun last. Calling print with empty parentheses adds just a newline.
The quotes keep the leading zero. Adding strings joins their characters, while adding numbers calculates a sum.
Follow the most recent assignment before the print call. The second assignment replaces 8 with 10. A name can contain a digit after the first letter.
Read the right side first. The first update uses 9 and stores 7. A second update uses that 7 and stores 5.
Four groups of five use 20 items and leave 3. Python floor division rounds down, so even −2.5 becomes −3.
The f prefix makes Python evaluate expressions inside braces. Add 2 to the current value of n, then put that result in the text.
Equal values fail the strict greater-than test. The >= comparison also accepts a tie.
Check the condition before entering the indented block. Four is equal to the limit, so only a smaller value triggers the print.
The two branches are alternatives. When the equality test fails, execution goes to the aligned else block.
List the values before the stop. Starting at 2 and stopping before 6 gives 2, 3, 4, 5. Stopping before 4 leaves two values.
Each pass prints the current n before subtracting 2. When n reaches zero the next test fails, so zero never prints.
The loop reaches 0, then stops on 1 before the print. A continue would skip the print for 1 but still allow the pass for 2.
Indices start at zero, so the three letters live at positions 0, 1 and 2. Negative one counts back from the end.
Each call to append adds one new item at the end. Repeated values still occupy separate slots.
The text inside the brackets is a key. Python looks it up to get the associated value, even when that value is a number.
Defining hello saves the instructions. Only a call runs them and gives the argument to the parameter who.
Each call adds two and returns a result. For a nested call, solve the inside first, then pass that result to the outside.
The running total changes from 0 to 2 to 5 to 10. Plain assignment would replace the total on each pass and leave only the last value.`,
html5:`The heading text sits between the opening and closing tags. An h2 can introduce a subsection below the h1.
Each p creates its own paragraph. Use br for a line break that stays inside the same paragraph.
The strong element marks exactly the words inside it. Close nested elements from the inside out.
The words between the tags are the label. The href determines the destination, and a leading hash points to an element on this page.
The browser requests the file named by src. The alt attribute supplies a text alternative and can be empty for a decorative image.
The anchor makes Contact clickable. The mailto scheme requests a mail app, while tel requests a phone handler.
The language code on html supplies the page default. Assistive software can use it to choose a suitable voice.
The title describes the document in the tab. The page itself displays the contents of body.
The list wrapper controls the markers. Switching ol to ul keeps the text inside each li in the same order.
A single nav can group many related links. Count the anchor elements inside to find the number of links.
The main element identifies the central content. Header introduces it, and footer can hold credits or other closing information.
The part of the href after the hash must match the target id exactly. Changing only one side breaks the connection.
The type selects a date picker or another kind of input. The name is the key sent with the form value.
A label connects its for attribute to the input id. The form name is independent of that pairing.
An optional email field can be blank. The required attribute adds a presence check alongside the format check.
An option has a visible label and a submitted value. Select supplies the key, so this choice would send color=g.
A button with type button has no default submission action. Use type submit when it should submit the enclosing form.
The action is the destination. GET places fields in the URL query, while a regular POST form sends them in the request body.`,
css3:`The selector before the braces chooses the elements. Inside the braces, color changes the foreground text.
A dot introduces a class selector. A hash looks for an id, and a bare word names an element type.
The background is painted behind the content. The color property changes the letters, while transparent lets the layer below show through.
Multiply the root font size by 1.5. Sixteen times 1.5 is 24, while twenty times 1.5 is 30.
Half the side length as a corner radius makes a square circular. Setting the radius to zero restores sharp corners.
Each declaration has its own job. The text stays white even if the background changes. Normal font weight is usually 400.
With two padding values, the first controls top and bottom, the second left and right. Ten on each side adds twenty in all.
The first margin value applies vertically. The second applies horizontally. Margin sits outside the box.
Border-box keeps the overall width at 120px. Two 10px insets leave 100px for content. Content-box adds those insets to the stated width.
A gap separates adjacent items. Three items in one row have two gaps, so two times 6px gives 12px.
Align-items works across the main direction. In a horizontal row it controls vertical placement. In a column the axes switch.
Divide the free width into three shares. The second track takes two of them. Equal fractions split the width in half.
A percentage cap uses the containing block. The image shrinks to fit, and auto height keeps the aspect ratio.
The smaller of the parent width and 500px wins. A narrow parent therefore limits the article before 500px can.
A max-width query includes its endpoint and everything below it. At 601px the condition fails.
A visible outline helps keyboard users locate focus. Tab normally moves between focusable controls, while hover responds to a pointer.
The var function looks up the custom property at use time. Change the shared property and every rule using its value can update.
This media query responds to a user preference. Only a request to reduce motion disables the animation through this rule.`,
javascript:`The dot selects the log method on console. JavaScript evaluates the argument before logging it.
The identifier city reads the stored text. Putting quotes around the name creates a different string with the literal letters city.
Subtract three from the previous value each time. The first update gives 5, the next gives 2.
Number converts the text to a numeric value before addition. Without conversion the plus sign joins text and produces 81.
Strict equality checks the type as well as the value. A numeric 4 and the string containing 4 have different types.
Parentheses force numeric addition first. Without them, the leading text causes the remaining plus operations to join strings.
The if body runs only when its condition is true. With no else branch, failing the condition skips the log entirely.
The first item has index zero. For three values the final index is two, one less than the length.
The dot reads the property with that exact name. A missing property on this object gives undefined.
The loop visits 1 and 4 once each. A starting total of 2 adds two extra points to their sum.
Return sends a value back to the caller. Evaluate the inner call before the outer one, adding three each time.
Map applies a transformation to each item and returns a new array. This callback leaves the original numbers alone.
The selector uses CSS syntax. A dot selects a class, a hash selects an id, and querySelector returns only the first match.
Text content is treated as plain text. Even angle brackets appear literally when written this way.
Registering a listener saves the callback for later. Each click runs it once, so three clicks give three log entries.
Toggle removes a class if present and adds it if absent. Two toggles restore the original state.
The value of this input is a string. A blank field yields an empty string. Use Number when arithmetic is intended.
The handler shares the outer n across clicks. Starting at 1, the three updates produce 3, 5 and 7.`,
nextdotjs:`A component is named by its function. The capital letter in Pet distinguishes it from a built-in HTML element.
Braces switch from JSX markup to an expression. Without braces the expression characters are ordinary text.
The className prop becomes the element’s class. A CSS class selector uses a dot followed by that name.
A child belongs between the parent’s tags. Rendering the Tag component again creates another instance.
The caller supplies the prop. Destructuring reads it by name and the braces put its value inside the paragraph.
Map builds one list element per input id. A stable key lets React identify each item across renders.
The page file in the top level of app defines the root route. Its default export provides the page component.
The folder creates the URL segment. Renaming the component alone leaves the route unchanged.
Each ordinary nested folder adds a segment in order. The page filename itself stays out of the URL.
The words inside Link form the visible label. The href prop determines where navigation goes.
The layout wraps the active child content. Rendering children leaves a place for the nested page to appear.
Follow the href from the app directory. A page file in work supplies the content at /work.
The client directive creates a boundary for interactive components. Browser events such as clicks run on the client.
Passing ping gives React a function to run later. Writing ping() calls it immediately during rendering.
The argument to useState supplies the initial value. The second item in the returned pair requests updates.
The updater receives the previous value and returns that value plus two. Starting from 1, the first change produces 3.
A conditional expression selects the first branch when its test is true and the second when it is false.
Negating the previous Boolean swaps true and false. Two updates bring the value back to where it started.`,
c:`The output call writes a line. The return value of main is an exit status passed to the environment.
Each puts call writes its own newline. The semicolon ends the statement in the source code.
The integer expression is evaluated before the call. The decimal placeholder tells printf how to display the result.
The number after the dot sets the number of displayed decimal places. Extra zeros affect the display only.
Single quotes represent a character constant. The character conversion prints the selected character with its original case.
Twenty-six makes six full groups of four with two left. Integer division gives the quotient and the percent operator gives the remainder.
The double equals sign compares two values. The inequality operator reverses the result of that test.
An even number leaves zero when divided by two. Zero is false in an if condition, so the else branch runs.
Both comparisons must pass. Six is above two but fails the strict upper bound. Five satisfies both.
Test before each pass, print the current counter and then increment. The strict upper bound excludes four.
The loop checks n before printing. Each decrement moves a positive n toward zero, where the loop stops.
Continue jumps to the next update and skips printing two. Break would leave the entire loop at that point.
Three values occupy indices zero through two. The last valid index is always one less than the element count.
The test keeps i below two. Allowing equality would read past the last element of this array.
The terminating null character needs one extra byte beyond the letters. An array initialized from Hey needs four bytes.
The pointer stores the address of x. Writing through it changes x, and reading through it sees later changes to x.
Cubing uses three copies of the argument as factors. Two cubed is eight and three cubed is twenty-seven.
The first item starts as the best candidate. Comparing each remaining item selects the largest value or, with a reversed comparison, the smallest.`,
cplusplus:`The stream insertion operator sends the text to the output stream. The quotes identify a string literal in the source.
The subtraction happens before the number reaches the stream. Reading n in this expression leaves its stored value intact.
The decimal operand makes this a floating-point division. With two integer operands the fractional part would be discarded first.
The string on the left makes plus join the text. The second part is appended directly after the first part.
A constant can be read in an expression. Multiplying its value produces a result without changing the constant.
Each insertion appends another value to the same stream. The price is multiplied by three before the second insertion.
A strict greater-than comparison fails on equal values. With a false test the output statement is skipped.
The condition treats a nonzero integer as true. The first text is selected for true and the second for false.
Start at two and include four because equality is allowed. Each pass writes one digit before incrementing the counter.
The at method uses a zero-based position and checks the bounds. The first element is at zero.
The initializer supplies one item. Push_back appends another, so size reports two elements.
The range loop takes each vector value in turn. Adding two and four to the initial one gives seven.
The return expression uses integer division. Dividing eight by two gives four.
The parameter receives a copy. The caller must store the returned value to replace its original number.
The reference parameter is another name for the caller’s variable. Assigning zero through it changes the original.
The initializer follows declaration order, so a receives five and b receives one. A dot selects a member.
The method increments the member of this particular object. Starting at one, each call adds one more.
Each hero has its own score. The update adds to the initial two, while plain assignment would replace it.`
}