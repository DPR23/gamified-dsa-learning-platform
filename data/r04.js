/* Region 4: Stack Falls. Stacks and queues, levels 31-40. */
Q.levels(4, [
  { n: 31,
    goal: "Push, pop and peek at one end, and spot when newest-first is what you need.",
    bug: { name: "Pop Fly", blurb: "Pops first and looks later. On an empty stack there is nothing to catch." },
    lesson: [
      { h: "A pile with one open end", p: "Picture flat stones piled beside the falls. You can put a stone on top, or take the top one off. The stones underneath have to wait.\n\nThat is a **stack**. It has three moves:\n\n- **push** puts an item on top\n- **pop** takes the top item off\n- **peek** looks at the top item and leaves it there. In C++ this one is called `top`", key: "Last in, first out: the newest item is always the next to leave." },
      { h: "std::stack: read, then remove", p: "C++ has a ready-made `stack<T>`, where `T` is the type of the items. One detail surprises everybody: `pop()` throws the item away and returns **nothing**. `int x = st.pop();` does not even compile.\n\nSo taking an item is always two steps: read it with `top()`, then remove it with `pop()`. `size()` and `empty()` tell you what is left.", code: `stack<int> st;
st.push(4);
st.push(9);
int x = st.top();     // read 9, it is still there
st.pop();             // now it is gone
cout << x << " " << st.top() << " " << st.size();`, out: "9 4 1", key: "pop() returns nothing. Read top() first, then pop()." },
      { h: "A vector is a stack too", p: "Use the **end** of a `vector` as the top: `push_back`, `back` and `pop_back` are push, top and pop. Nothing shifts, so all three are O(1). With the front as the top, every push and pop would move all the other items by one place.\n\nA `vector` also lets you look at every item, which `stack` does not. A `string` has the same three functions, so it works as a stack of letters.", code: `vector<int> st = {4, 9, 2};    // 2 is on top
st.pop_back();
st.push_back(7);
for (int x : st) cout << x << " ";   // bottom to top`, out: "4 9 7" },
      { h: "Look before you pop", p: "Calling `top()` or `pop()` on an **empty** stack is the most common slip. C++ does not check it for you. It is **undefined behaviour**: the program may crash, print rubbish, or seem fine today and break tomorrow.\n\nSo ask \"is anything there?\" first. In `!st.empty() && st.top() == x` the left half protects the right half: when the stack is empty, `&&` stops and `top()` never runs.", code: `bool popIfEqual(stack<int>& st, int x) {
    if (!st.empty() && st.top() == x) {
        st.pop();
        return true;
    }
    return false;
}
stack<int> st;
st.push(5);
cout << popIfEqual(st, 5) << popIfEqual(st, 5);`, out: "10" },
      { h: "When does newest-first help?", p: "Reach for a stack when the thing you need next is the thing you saw **most recently**:\n\n- undo: the last edit is reversed first\n- nested structure: the last bracket opened must close first\n- backing out: return to the last fork you passed\n- reversing: push everything, pop everything, and the order flips\n\nC++ does it too. When a function calls another, the caller waits on a stack until the newer call is finished.", key: "If the newest unfinished thing must be handled first, use a stack." },
    ],
    questions: [
      { t: "mcq", d: 1, q: "You push 4, then 9, then 2. Which value does the next `pop()` remove?", o: ["2", "4", "9"], why: "Pop removes the newest item. 2 went on last, so it comes off first." },
      { t: "mcq", d: 1, q: "Which part of a `vector` should be the top of your stack?", o: ["The end, where nothing has to shift", "The front, so the top is always index 0", "The middle, so both ends stay free", "Either end, because both cost the same"], why: "`push_back` and `pop_back` are O(1). At the front every other item moves one place, which is O(n)." },
      { t: "num", d: 1, q: "A stack is empty. You push 5 items, pop 2, then push 1. How many items are on it?", a: 4, why: "5 - 2 + 1 = 4." },
      { t: "mcq", d: 1, q: "What does `st.top()` do?", o: ["Reads the top item and leaves it there", "Takes the top item off and returns it", "Reads the bottom item and leaves it there", "Counts the items that are on the stack"], why: "`top()` only looks. `pop()` is the one that removes the item, and it returns nothing." },
      { t: "out", d: 2, q: "What does this print?", code: `vector<int> st;
for (int x : {3, 5, 4, 1, 6}) {
    if (!st.empty() && st.back() > x) st.pop_back();
    st.push_back(x);
}
for (int x : st) cout << x << " ";`, o: ["3 1 6", "1 6", "3 5 4 1 6", "3 4 1 6"], why: "4 pops the 5, then 1 pops the 4. The 3 stays although it is larger than 1, because an `if` pops only once. A `while` would leave 1 6." },
      { t: "bug", d: 2, q: "Should reverse a string with a stack. Which line is wrong?", code: `string rev(const string& s) {
    stack<char> st;
    for (char c : s) st.push(c);
    string out;
    while (!st.empty()) {
        out = st.top() + out;
        st.pop();
    }
    return out;
}`, line: 6, fix: `        out = out + st.top();`, check: `assert(rev("duck") == "kcud");
assert(rev("") == "");`, why: "Popping already gives the letters last to first. Putting each one in front of `out` flips them a second time, so you get the original string back." },
      { t: "order", d: 2, q: "Rebuild it: write n (at least 1) in binary. The remainders come out last digit first, so they wait on a stack.", lines: ["string toBinary(int n) {", "    string st;", "    while (n > 0) {", "        st.push_back('0' + n % 2);", "        n /= 2; }", "    reverse(st.begin(), st.end());", "    return st;", "}"], check: `assert(toBinary(6) == "110");
assert(toBinary(1) == "1");
assert(toBinary(13) == "1101");`, why: "Save the remainder before you halve n. Reading the stack from top to bottom, here by reversing it, puts the digits in the right order." },
      { t: "multi", d: 2, q: "Which jobs suit a stack? Pick all.", o: ["Undoing the most recent edit", "Backing out of a maze to the last fork", "Serving customers in arrival order", "Finding the smallest of a million numbers"], n: 2, why: "Undo and backing out both need the newest item first. Arrival order needs oldest first, and a minimum needs no particular order." },
      { t: "mcq", d: 3, q: "1, 2, 3 are pushed in that order, with pops mixed in anywhere. Which pop order is impossible?", o: ["3, 1, 2", "3, 2, 1", "2, 3, 1", "1, 2, 3"], why: "If 3 comes out first, 1 and 2 are both still inside with 2 on top. So 2 must leave before 1." },
      { t: "num", d: 3, q: "C cancels the last score, D doubles it, + adds the last two. What is printed?", code: `vector<int> s;
for (string op : {"5", "2", "C", "D", "+"}) {
    int n = s.size();
    if (op == "C") s.pop_back();
    else if (op == "D") s.push_back(2 * s[n - 1]);
    else if (op == "+") s.push_back(s[n - 1] + s[n - 2]);
    else s.push_back(stoi(op));
}
cout << accumulate(s.begin(), s.end(), 0);`, a: 30, run: true, why: "The 2 is cancelled. The stack grows 5, then 10 (double), then 15 (10 + 5), and 5 + 10 + 15 = 30." },
    ],
    code: { title: "Twin Reeds", level: "Warm-up",
      prompt: "Reeds grow in a row, written as a string of lowercase letters. When two **equal** reeds stand side by side, both are pulled out and the gap closes. That can bring two more equal reeds together, and so on.\n\nReturn the string that is left when no two neighbours are equal.\n\nExample: `\"abba\"` loses `bb`, becomes `\"aa\"`, and then vanishes.\n\nUp to 400,000 letters, so rescanning the whole string after every removal is too slow.",
      sig: "string clearTwins(const string& reeds)",
      tests: [{ args: ["abbaca"], out: "ca" }, { args: ["abba"], out: "" }, { args: ["duck"], out: "duck" }, { args: [""], out: "" }, { args: ["a"], out: "a" }, { args: ["aaa"], out: "a" }, { args: ["aaaa"], out: "" }, { args: ["azxxzy"], out: "ay" }, { args: ["mississippi"], out: "m" }],
      perf: { make: () => { let s = ""; for (let i = 0; i < 200000; i++) s += "abc"[i % 3]; return [s + s.split("").reverse().join("")]; }, out: "", note: "400,000 reeds that cancel from the middle outwards. Rescanning after each removal will run out of time.",
        slow: `string clearTwins(const string& reeds) {
    string s = reeds;
    int i = 0;
    while (i + 1 < (int)s.size()) {
        if (s[i] == s[i + 1]) {
            s.erase(i, 2);
            i = 0;            // start again from the left
        } else {
            i++;
        }
    }
    return s;
}` },
      hints: ["When a new reed arrives, only one earlier reed can be its neighbour. Which one?", "Keep the surviving reeds on a stack. The top is the current left neighbour.", "A `string` can be the stack. For each letter: if it is not empty and `back()` equals the letter, `pop_back()`. Otherwise `push_back` the letter. At the end that string is the answer."],
      sol: `string clearTwins(const string& reeds) {
    string kept;            // a stack, the end is its top
    for (char c : reeds) {
        if (!kept.empty() && kept.back() == c)
            kept.pop_back();    // the pair is gone
        else
            kept.push_back(c);
    }
    return kept;
}`,
      cx: { t: "O(n)", s: "O(n)" } },
    side: [{ t: "Baseball Game", slug: "baseball-game", d: "Easy" }, { t: "Make The String Great", slug: "make-the-string-great", d: "Easy" }],
  },

  { n: 32,
    goal: "Match every closer with the most recent opener that is still waiting.",
    bug: { name: "Unclosed Earwig", blurb: "Opens a bracket, opens another, then wanders off. You hear about it at the last line of the file." },
    lesson: [
      { h: "Counting is not enough", p: "For round brackets alone, a counter works: add 1 for `(`, subtract 1 for `)`, never drop below zero, finish on zero.\n\nWith more than one kind it breaks. In `([)]` there is one of each, so every count balances. Yet the pairs cross, like two ropes tangled together. We need to know **which** bracket is waiting, not only how many." },
      { h: "The newest opener closes first", p: "Read `{[(` out loud. Three brackets are open. Which closer may come next? Only `)`, because the round one was opened last. After it closes, the square one is the newest again.\n\nNewest first is a stack. Push every opener. When a closer arrives, the top of the stack must be its partner.", key: "A closer must match the most recent opener that is still open." },
      { h: "The code", p: "A small map from closer to opener keeps the test short. Note the order of the checks: `empty()` first, then `top()`. And because `pop()` returns nothing, the matched opener is removed on a line of its own.\n\nBrackets are single characters, so they stand in single quotes: `'('` is a `char`, `\"(\"` is a string.", code: `bool balanced(const string& s) {
    unordered_map<char, char> partner = {
        {')', '('}, {']', '['}, {'}', '{'}};
    stack<char> st;
    for (char c : s) {
        if (c == '(' || c == '[' || c == '{') {
            st.push(c);
        } else if (partner.count(c)) {
            if (st.empty() || st.top() != partner[c])
                return false;
            st.pop();            // matched, so it is done
        }
    }
    return st.empty();            // nothing left open
}
cout << balanced("f(a[0])") << " " << balanced("([)]");`, out: "1 0" },
      { h: "Three ways to fail", p: "Test your code on one example of each:\n\n- a closer with **nothing open**: `)`\n- a closer that meets the **wrong opener**: `(]`\n- openers **left over** at the end: `((`\n\nThe third is the one people forget, because nothing goes wrong inside the loop.", key: "Success means no mismatch on the way and an empty stack at the end." },
      { h: "Store positions when you must point", p: "An editor underlines the exact bracket. For that, push the **index** of each opener instead of the character. You can still read the character with `s[i]`, and now you know where it was. A closer at index 9 that matches an opener at index 4 ends a stretch of 9 - 4 + 1 = 6 characters.\n\nHere the stack is a `vector`, because at the end we want to read everything left on it.", code: `vector<int> unmatched(const string& s) {  // only ( and )
    vector<int> open, bad;
    for (int i = 0; i < (int)s.size(); i++) {
        if (s[i] == '(') open.push_back(i);
        if (s[i] != ')') continue;
        if (open.empty()) bad.push_back(i);
        else open.pop_back();
    }
    bad.insert(bad.end(), open.begin(), open.end());
    return bad;                  // positions to underline
}
for (int i : unmatched("a)(b(c)")) cout << i << " ";`, out: "1 2" },
    ],
    questions: [
      { t: "mcq", d: 1, q: "Which string is balanced?", o: ["([]{})", "([)]", "(()", "())("], why: "Every closer in `([]{})` meets its own opener. `([)]` crosses, `(()` leaves one open, and `())(` closes too early." },
      { t: "mcq", d: 1, q: "A closer arrives and the stack is empty. What does that tell you?", o: ["It has no opener, so the string fails", "All is balanced so far, so carry on", "Push it and wait for its opener", "The string has too many openers"], why: "A closer can only match something already open. An opener that comes later is too late." },
      { t: "num", d: 1, q: "Openers are pushed and matched openers are popped. How many items are on the stack after reading `{[()(` ?", a: 3, why: "Three openers go on, `)` removes one, and the last `(` adds one: `{`, `[`, `(`." },
      { t: "mcq", d: 1, q: "The loop ends and no closer failed. What is the last check?", o: ["The stack is empty", "The stack has one item left", "The string length is odd", "The last character is an opener"], why: "Anything still on the stack was opened and never closed." },
      { t: "out", d: 2, q: "What does this print?", code: `stack<char> st;
int best = 0;
for (char c : string("(a(b)(c(d)))")) {
    if (c == '(') st.push(c);
    if (c == ')') st.pop();
    best = max(best, (int)st.size());
}
cout << best << " " << st.size();`, o: ["3 0", "4 0", "3 1", "2 0"], why: "`best` records the deepest nesting, and `d` sits inside three brackets. Four openers appear, but never all open at once. Everything closes, so 0 are left." },
      { t: "bug", d: 2, q: "Should say whether round and square brackets balance. Which line is wrong?", code: `bool ok(const string& s) {        // only ( ) [ ]
    stack<char> st;
    for (char c : s) {
        if (c == '(' || c == '[') { st.push(c); continue; }
        char want = c == ')' ? '(' : '[';
        if (st.empty() || st.top() != want) return false;
        st.pop();
    }
    return true;
}`, line: 9, fix: `    return st.empty();`, check: `assert(ok("([])"));
assert(!ok("(]"));
assert(!ok("(("));`, why: "Openers may be left over. `((` never hits a mismatch, so only the final check can catch it." },
      { t: "order", d: 2, q: "Rebuild the counter version for a string made only of ( and ).", lines: ["bool ok(const string& s) {", "    int depth = 0;", "    for (char c : s) {", "        if (c == ')' && depth == 0) return false;", "        depth += c == '(' ? 1 : -1;", "    }", "    return depth == 0;", "}"], check: `assert(ok("(())"));
assert(ok("()"));
assert(!ok("())("));
assert(!ok("("));
assert(!ok(")"));`, why: "Ask before you count: a closer that arrives at depth 0 has no opener. Count first and even `()` would fail, because its closer brings the depth back to 0." },
      { t: "mcq", d: 2, q: "You keep one counter per bracket type. Why does that accept `([)]` by mistake?", o: ["Each count returns to zero", "One counter drops below zero", "Counters skip closing brackets", "It sees more openers than closers"], why: "Counters know how many are open but not in which order. The crossing pairs are invisible to them." },
      { t: "num", d: 3, q: "What is the fewest brackets you must insert to balance `())((` ?", a: 3, why: "The first pair matches. One `)` has no opener and two `(` have no closer, so each of those three needs a partner." },
      { t: "mcq", d: 3, q: "You want the length of the longest balanced stretch in `)(())(`. What should the stack hold?", o: ["Indices of unmatched brackets", "The bracket characters", "The count of openers so far", "Indices of the closers only"], why: "After each match, the distance from the current index to the nearest unmatched index is the length of a balanced stretch. Characters alone carry no distance." },
    ],
    code: { title: "Where the Rope Snags", level: "Easy",
      prompt: "A line of text `s` contains the brackets `()[]{}` and other characters, which you ignore. Point at the first problem:\n\n- If a closer has no opener, or meets the wrong one, return the index of that **closer** (the first such closer).\n- Otherwise, if some openers never close, return the index of the **leftmost** unclosed opener.\n- If everything matches, return `-1`.\n\nUp to 400,000 characters, so walking back from every closer to find its opener is too slow.",
      sig: "int firstSnag(const string& s)",
      tests: [{ args: ["f(a[0])"], out: -1 }, { args: ["(a]"], out: 2 }, { args: ["{ (x) "], out: 0 }, { args: [""], out: -1 }, { args: [")"], out: 0 }, { args: ["no brackets"], out: -1 }, { args: ["()[]{}("], out: 6 }, { args: ["([)]"], out: 2 }, { args: ["(([])"], out: 0 }, { args: ["()((["], out: 2 }, { args: ["{[()]}}"], out: 6 }],
      perf: { make: () => ["(".repeat(200000) + ")".repeat(199999)], out: 0, note: "399,999 brackets, nested very deep. Walking back from every closer is billions of steps.",
        slow: `int firstSnag(const string& s) {
    int n = s.size();
    vector<char> kind(n, 0);   // closer an opener wants
    for (int i = 0; i < n; i++) {
        if (s[i] == '(') kind[i] = ')';
        if (s[i] == '[') kind[i] = ']';
        if (s[i] == '{') kind[i] = '}';
        if (s[i] != ')' && s[i] != ']' && s[i] != '}') continue;
        int j = i - 1;         // walk back to an open one
        while (j >= 0 && !kind[j]) j--;
        if (j < 0 || kind[j] != s[i]) return i;
        kind[j] = 0;           // this pair is closed
    }
    for (int i = 0; i < n; i++) if (kind[i]) return i;
    return -1;
}` },
      hints: ["To answer with an index, you need to remember where each opener was.", "Push the index of every opener. `s[index]` still tells you its kind. A `vector` as the stack lets you read the bottom at the end.", "On a closer: if the stack is empty or `s[st.back()]` is the wrong kind, return the current index, otherwise `pop_back()`. After the loop, `st.front()` is the leftmost unclosed opener."],
      sol: `int firstSnag(const string& s) {
    unordered_map<char, char> partner = {
        {')', '('}, {']', '['}, {'}', '{'}};
    vector<int> st;               // indices of openers
    for (int i = 0; i < (int)s.size(); i++) {
        char c = s[i];
        if (c == '(' || c == '[' || c == '{') {
            st.push_back(i);
        } else if (partner.count(c)) {
            if (st.empty() || s[st.back()] != partner[c])
                return i;
            st.pop_back();
        }
    }
    return st.empty() ? -1 : st.front();   // the leftmost
}`,
      cx: { t: "O(n)", s: "O(n)" } },
    side: [{ t: "Valid Parentheses", slug: "valid-parentheses", d: "Easy" }, { t: "Minimum Add to Make Parentheses Valid", slug: "minimum-add-to-make-parentheses-valid", d: "Medium" }, { t: "Longest Valid Parentheses", slug: "longest-valid-parentheses", d: "Hard" }],
  },

  { n: 33,
    goal: "Compute an expression with a stack, keeping operands and precedence straight.",
    bug: { name: "Operand Weevil", blurb: "Pops two numbers and subtracts them the wrong way round. Plus and times never notice." },
    lesson: [
      { h: "Operators at the back", p: "We write `(3 + 4) * 2` with brackets because the operator sits between its numbers. In **postfix** notation the operator comes after them: `3 4 + 2 *`.\n\nRead it as a recipe. Take 3 and 4, add them. Take that and 2, multiply. No brackets and no precedence rules are needed, because the order of the symbols already says what happens when." },
      { h: "Numbers wait, operators work", p: "Scan from left to right. A number goes on the stack. An operator takes the two newest values, combines them and pushes the result. At the end one value is left: the answer.\n\nThe tokens are strings here. `stoi` turns a string such as `\"42\"` into the `int` 42.", code: `int postfix(const vector<string>& tokens) {
    stack<int> st;
    for (const string& t : tokens) {
        if (t == "+" || t == "-" || t == "*") {
            int right = st.top(); st.pop();  // off first
            int left = st.top(); st.pop();
            if (t == "+") st.push(left + right);
            else if (t == "-") st.push(left - right);
            else st.push(left * right);
        } else {
            st.push(stoi(t));
        }
    }
    return st.top();
}
cout << postfix({"3", "4", "+", "2", "*"});`, out: "14" },
      { h: "The first pop is the right operand", p: "For `8 3 -` the stack holds 8, then 3. The first pop gives **3**, and the answer is 8 - 3 = 5, not 3 - 8.\n\nGive each operand its own line and name. If you wrote `take(st) - take(st)`, C++ would be free to run either call first.\n\nDividing two `int`s cuts **toward zero**, and `%` takes the sign of the left number. Dividing by 0 is undefined behaviour.", code: `cout << 9 / 4 << " " << -9 / 4 << " " << -9 % 4;`, out: "2 -2 -1", key: "First popped is the right operand, second popped is the left." },
      { h: "Ordinary notation: a stack of terms", p: "In `5 + 2 * 3` you must not add 5 and 2 at once. Think in **terms** that are summed at the end. `+` starts a new term, `-` starts a negative term, and `*` changes the newest term. The stack is 5, then 5 2, then 5 6. The sum is 11.\n\n`back()` gives you the item itself, not a copy, so `terms.back() *= 3` changes it in place. `accumulate(from, to, 0)` adds up a range. The third argument is the start value, and its type is the type of the sum: use `0LL` for a `long long`.", code: `int calc(const vector<string>& tokens) {
    vector<int> terms;
    string op = "+";
    for (const string& t : tokens) {
        if (t == "+" || t == "-" || t == "*") op = t;
        else if (op == "+") terms.push_back(stoi(t));
        else if (op == "-") terms.push_back(-stoi(t));
        else terms.back() *= stoi(t);
    }
    return accumulate(terms.begin(), terms.end(), 0);
}
cout << calc({"5", "+", "2", "*", "3"});`, out: "11" },
      { h: "Brackets pause the outer sum", p: "When `(` appears, you have to put the current calculation on hold and start a fresh one. When `)` appears, you finish the inner one and hand its value back.\n\n\"On hold, newest first\" is a stack again. Push the state you were in, reset it, and pop it when the bracket closes.", key: "A bracket is a smaller calculation. Save the outer one on a stack until it is done." },
    ],
    questions: [
      { t: "num", d: 1, q: "Evaluate the postfix expression `6 2 3 + *`", a: 30, why: "2 + 3 = 5 first, then 6 * 5 = 30." },
      { t: "mcq", d: 1, q: "You are evaluating postfix and read a number. What do you do?", o: ["Push it on the stack", "Pop two values and add it", "Apply the last operator to it", "Compare it with the top value"], why: "Numbers just wait. Work happens only when an operator arrives." },
      { t: "mcq", d: 1, q: "In `8 3 -`, which value is popped first, and what is it?", o: ["3, the right operand", "3, the left operand", "8, the left operand", "8, the right operand"], why: "3 was pushed last, so it comes off first. The answer is 8 - 3, so 3 stands on the right." },
      { t: "mcq", d: 1, q: "Which postfix form means `(1 + 2) * 5` ?", o: ["1 2 + 5 *", "1 2 5 + *", "1 + 2 5 *", "1 2 5 * +"], why: "Add 1 and 2 first, then multiply by 5. `1 2 5 + *` would add 2 and 5 first." },
      { t: "out", d: 2, q: "What does this print?", code: `stack<int> st;
for (string t : {"9", "4", "-", "2", "3", "*", "+"}) {
    if (isdigit(t[0])) { st.push(stoi(t)); continue; }
    int b = st.top(); st.pop();
    int a = st.top(); st.pop();
    st.push(t == "+" ? a + b : t == "-" ? a - b : a * b);
}
cout << st.top() << " " << st.size();`, o: ["11 1", "1 1", "11 0", "6 2"], why: "9 - 4 = 5 and 2 * 3 = 6, and the final + joins them into one value. Swapping the operands of the minus would give -5 + 6 = 1. `top()` only reads, so the size is still 1." },
      { t: "bug", d: 2, q: "Postfix with numbers and minus only. Which line is wrong?", code: `int run(const vector<string>& tokens) {
    stack<int> st;
    for (const string& t : tokens) {
        if (t != "-") { st.push(stoi(t)); continue; }
        int right = st.top(); st.pop();
        int left = st.top(); st.pop();
        st.push(right - left);
    }
    return st.top();
}`, line: 7, fix: `        st.push(left - right);`, check: `assert(run({"8", "3", "-"}) == 5);
assert(run({"9", "2", "1", "-", "-"}) == 8);`, why: "The names are right: the first pop is the right operand. The subtraction uses them the wrong way round." },
      { t: "order", d: 2, q: "Rebuild the step that applies `-` or `+` to the two newest values.", lines: ["void applyOp(stack<int>& st, char op) {", "    int right = st.top();", "    st.pop();", "    int left = st.top();", "    st.pop();", "    if (op == '-') st.push(left - right);", "    else st.push(left + right);", "}"], check: `stack<int> s;
s.push(1); s.push(9); s.push(4);
applyOp(s, '-');
assert(s.size() == 2 && s.top() == 5);
applyOp(s, '+');
assert(s.size() == 1 && s.top() == 6);`, why: "Read the top before each pop, because `pop()` returns nothing. The right operand is on top, so it must come off first, or every subtraction changes sign." },
      { t: "mcq", d: 2, q: "What are `-7 / 2` and `-7 % 2` for two `int`s in C++?", o: ["-3 and -1", "-4 and 1", "-3 and 1", "-4 and -1"], why: "-3.5 is cut toward zero, which gives -3. The remainder makes up the difference: -3 * 2 + -1 = -7." },
      { t: "mcq", d: 3, q: "You evaluate `5 + 2 * 3 - 4` with a stack of terms. What is on the stack before the final sum?", o: ["5, 6, -4", "7, 3, -4", "5, 2, 3, 4", "11, -4"], why: "The * changes only the newest term, 2, into 6. Minus is stored as a negative term, so the end is a plain sum." },
      { t: "num", d: 3, q: "While evaluating `5 1 2 + 4 * + 3 -`, what is the largest number of values on the stack?", a: 3, why: "It holds 5 1 2, later 5 3 4, and never more. Every operator replaces two values with one." },
    ],
    code: { title: "Campfire Sums", level: "Medium",
      prompt: "Evaluate the string `s` and return the result as a number.\n\n`s` holds whole numbers (zero or more, possibly several digits long), the operators `+`, `-` and `*`, and spaces anywhere between them. Multiplication goes first, the rest runs left to right. There are no brackets, and no minus sign in front of a number.\n\nThe string is always a valid expression, and every value along the way fits in an `int`.",
      sig: "int campfireSum(const string& s)",
      tests: [{ args: ["5 + 2 * 3"], out: 11 }, { args: ["10-4-3"], out: 3 }, { args: [" 2*3*4 "], out: 24 }, { args: ["42"], out: 42 }, { args: ["0"], out: 0 }, { args: ["1 - 2 * 3"], out: -5 }, { args: ["12 * 12 - 144"], out: 0 }, { args: ["7 + 0 * 99 + 1"], out: 8 }, { args: ["100 - 20 * 3 * 2 + 5"], out: -15 }, { args: ["3 * 5 - 2 * 4 - 7 * 1"], out: 0 }],
      hints: ["You cannot add 5 and 2 in `5 + 2 * 3` until you know what follows the 2.", "Keep a `vector` of terms to add at the end. Remember the operator that came before the current number. A digit joins a number with `num = num * 10 + (c - '0')`.", "When a number is complete: after + push it, after - push its negative, after * multiply `terms.back()` by it. Return the sum of the stack."],
      sol: `int campfireSum(const string& s) {
    vector<int> terms;
    char op = '+';
    int num = 0;
    for (char c : s + "+") {   // + ends the last number
        if (c == ' ') continue;
        if (isdigit(c)) {
            num = num * 10 + (c - '0');
            continue;
        }
        if (op == '+') terms.push_back(num);
        else if (op == '-') terms.push_back(-num);
        else terms.back() *= num;
        op = c;
        num = 0;
    }
    return accumulate(terms.begin(), terms.end(), 0);
}`,
      cx: { t: "O(n)", s: "O(n)" } },
    side: [{ t: "Evaluate Reverse Polish Notation", slug: "evaluate-reverse-polish-notation", d: "Medium" }, { t: "Basic Calculator II", slug: "basic-calculator-ii", d: "Medium" }, { t: "Basic Calculator", slug: "basic-calculator", d: "Hard" }],
  },

  { n: 34,
    goal: "Find the next larger value for every item in one pass with a waiting stack.",
    bug: { name: "Rescan Roach", blurb: "Walks right from every element, all over again. Fine for ten items, endless for a hundred thousand." },
    lesson: [
      { h: "Who is taller, further on?", p: "For each number, find the first number to its **right** that is larger. In `{2, 1, 5}`, the answer for 2 is 5, the answer for 1 is 5, and 5 has none, so we write -1.\n\nThe direct way walks right from every position. On a falling list like 9, 8, 7, 6 each walk goes all the way to the end, and the total is O(n²)." },
      { h: "Let them wait", p: "Turn it around. Do not ask each number to search. Let it **wait** until its answer walks past.\n\nWhen a new value arrives, it is the answer for every waiting value that is smaller. Which ones are those? If waiting values are piled up, a larger one never sits above a smaller one: the larger one would have released it on arrival. So the smallest are always on top.", key: "A new value answers every smaller value at the top of the stack." },
      { h: "The monotonic stack", p: "Keep the **indices** of the waiting items. Their values never go up from bottom to top, so this is called a monotonic stack.\n\nMind the order inside the loop: use `st.top()` to write the answer, and only then `pop()`.", code: `vector<int> nextGreater(const vector<int>& a) {
    int n = a.size();
    vector<int> ans(n, -1);
    stack<int> st;               // indices, no answer yet
    for (int i = 0; i < n; i++) {
        while (!st.empty() && a[st.top()] < a[i]) {
            ans[st.top()] = a[i];  // a[i] is their answer
            st.pop();
        }
        st.push(i);
    }
    return ans;
}
for (int x : nextGreater({2, 1, 5})) cout << x << " ";`, out: "5 5 -1" },
      { h: "Why a loop in a loop is still O(n)", p: "The `while` inside the `for` looks quadratic. Count differently: follow one index instead of one step. It is pushed exactly once. It is popped at most once. Then it is gone.\n\nSo n items cause at most n pushes and n pops in the whole run, however unevenly they are spread.", key: "Each index is pushed once and popped at most once, so the total is O(n)." },
      { h: "Small changes, new problems", p: "- Next **smaller**: flip the comparison.\n- **How far** instead of how big: store `i - j` when index `j` is popped.\n- **Circular** list: run `i` from 0 to 2n - 1 and read `a[i % n]`.\n- Leftovers on the stack at the end have no answer. Their default value stays.\n\nAlso decide what a tie means. With `<` an equal value does not count as greater. In the code a `vector` plays the stack, so `back()` is the top.", code: `vector<int> stepsToSmaller(const vector<int>& a) {
    vector<int> steps(a.size(), 0), st;
    for (int i = 0; i < (int)a.size(); i++) {
        while (!st.empty() && a[st.back()] > a[i]) {
            steps[st.back()] = i - st.back();
            st.pop_back();
        }
        st.push_back(i);
    }
    return steps;
}
for (int x : stepsToSmaller({6, 7, 2})) cout << x << " ";`, out: "2 1 0" },
    ],
    questions: [
      { t: "mcq", d: 1, q: "What is the next greater element of the first 4 in `{4, 2, 4, 7, 5}` ?", o: ["7", "4", "5", "-1"], why: "The second 4 is equal, not greater. The first value above 4 on the right is 7." },
      { t: "mcq", d: 1, q: "What sits on the stack while the algorithm runs?", o: ["Indices still waiting for an answer", "Answers that have been found so far", "The largest values seen so far, sorted", "Indices that have no greater value"], why: "An index is pushed on arrival and popped the moment its answer appears." },
      { t: "num", d: 1, q: "The array has 8 elements. How many pushes happen in the whole run, whatever the values are?", a: 8, why: "Each index is pushed exactly once. Nothing can be popped twice, so there are never more pops than pushes." },
      { t: "mcq", d: 1, q: "Next greater element: read the waiting values from bottom to top. What do you see?", o: ["They never go up", "They never go down", "They go up, then down", "They follow no pattern"], why: "A larger value would have released the smaller ones below it before it was pushed." },
      { t: "out", d: 2, q: "What does this print?", code: `vector<int> st;
for (int x : {6, 2, 5, 9, 3, 4}) {
    while (!st.empty() && st.back() < x) st.pop_back();
    st.push_back(x);
}
for (int x : st) cout << x << " ";`, o: ["9 4", "9", "6 9 4", "9 3 4"], why: "5 removes 2, then 9 removes 5 and 6, and 4 removes 3. What is left, 9 and 4, has nothing greater to its right." },
      { t: "bug", d: 2, q: "Should return how many days until a warmer one, 0 if there is none. Which line is wrong?", code: `vector<int> waitDays(const vector<int>& t) {
    vector<int> ans(t.size(), 0), st;
    for (int i = 0; i < (int)t.size(); i++) {
        while (!st.empty() && t[st.back()] < t[i]) {
            ans[st.back()] = i;
            st.pop_back();
        }
        st.push_back(i);
    }
    return ans;
}`, line: 5, fix: `            ans[st.back()] = i - st.back();`, check: `assert((waitDays({5, 3, 4, 6}) == vector<int>{3, 1, 1, 0}));
assert((waitDays({2, 1}) == vector<int>{0, 0}));`, why: "`i` is the day itself, not the wait. The wait is the distance between the two days." },
      { t: "order", d: 2, q: "Rebuild next greater element.", lines: ["vector<int> nextGreater(const vector<int>& a) {", "    vector<int> ans(a.size(), -1), st;", "    for (int i = 0; i < (int)a.size(); i++) {", "        while (!st.empty() && a[st.back()] < a[i]) {", "            ans[st.back()] = a[i];", "            st.pop_back(); }", "        st.push_back(i); }", "    return ans; }"], check: `assert((nextGreater({5, 3, 8, 6, 7}) == vector<int>{8, 8, -1, 7, -1}));
assert((nextGreater({1}) == vector<int>{-1}));
assert(nextGreater({}).empty());`, why: "First release everyone the new value answers, then let it wait in line itself." },
      { t: "mcq", d: 2, q: "You need the next **smaller** element instead. Which single change does it?", o: ["Pop while the top is greater than a[i]", "Loop over the array from right to left", "Start every answer at INT_MAX", "Push values instead of indices"], why: "Now a small value releases the larger ones that wait. The rest of the loop stays the same." },
      { t: "mcq", d: 3, q: "The array is a circle: after the last item comes the first again. What is the neat fix?", o: ["Loop over 2n steps and read a[i % n]", "Sort the array before the loop starts", "Loop once, then reverse the answers", "Keep one stack for each direction"], why: "A second lap lets the items still waiting meet the values at the start. Two laps are still O(n)." },
      { t: "mcq", d: 3, q: "There is a while loop inside a for loop. Why is the total still O(n)?", o: ["Each index is pushed and popped at most once", "The while loop runs at most once per round of the for", "The stack never holds more than two items", "The while loop halves the stack every time"], why: "One element may pop many others, but then they are gone for good. Count per index, not per step." },
    ],
    code: { title: "Round the Pond", level: "Medium",
      prompt: "Reeds grow in a **circle** around a pond. `heights[i]` is the height of reed `i`, and after the last reed comes reed 0 again.\n\nFor every reed, return how many steps clockwise (rising index, then wrapping round) you walk to reach the first **strictly taller** reed. Write `0` if there is none.\n\nExample: `{3, 1, 5}` gives `{2, 1, 0}`.\n\nUp to 200,000 reeds, so walking the circle from every reed is too slow.",
      sig: "vector<int> stepsToTaller(const vector<int>& heights)",
      tests: [{ args: [[3, 1, 5]], out: [2, 1, 0] }, { args: [[4, 2, 3]], out: [0, 1, 1] }, { args: [[2, 2, 2]], out: [0, 0, 0] }, { args: [[]], out: [] }, { args: [[7]], out: [0] }, { args: [[5, 4, 3, 2, 1]], out: [0, 4, 3, 2, 1] }, { args: [[1, 2, 3, 4]], out: [1, 1, 1, 0] }, { args: [[6, 1, 6, 2]], out: [0, 1, 0, 1] }, { args: [[3, 8, 5, 5, 2, 7]], out: [1, 0, 3, 2, 1, 2] }],
      perf: { make: () => { const a = []; for (let i = 0; i < 200000; i++) a.push(200000 - i); return [a]; }, hash: "nbqowj5etp", note: "200,000 falling heights. Walking round from every reed is about 20 billion steps.",
        slow: `vector<int> stepsToTaller(const vector<int>& heights) {
    int n = heights.size();
    vector<int> steps(n, 0);
    for (int i = 0; i < n; i++)
        for (int d = 1; d < n; d++)
            if (heights[(i + d) % n] > heights[i]) {
                steps[i] = d;
                break;
            }
    return steps;
}` },
      hints: ["Solve the straight-line version first: let each reed wait on a stack until a taller one appears.", "To handle the circle, go round twice and use `i % n`.", "For i from 0 to 2n - 1: while the reed on top is shorter than `heights[i % n]`, store i minus its index and pop it. Push only during the first lap."],
      sol: `vector<int> stepsToTaller(const vector<int>& heights) {
    int n = heights.size();
    vector<int> steps(n, 0);
    stack<int> st;          // indices, heights never rise
    for (int i = 0; i < 2 * n; i++) {
        int h = heights[i % n];
        while (!st.empty() && heights[st.top()] < h) {
            steps[st.top()] = i - st.top();
            st.pop();
        }
        if (i < n) st.push(i);     // each reed waits once
    }
    return steps;
}`,
      cx: { t: "O(n)", s: "O(n)" } },
    side: [{ t: "Next Greater Element I", slug: "next-greater-element-i", d: "Easy" }, { t: "Daily Temperatures", slug: "daily-temperatures", d: "Medium" }, { t: "Next Greater Element II", slug: "next-greater-element-ii", d: "Medium" }],
  },

  { n: 35,
    goal: "Use the nearest smaller bar on each side to measure how far a bar can stretch.",
    bug: { name: "Histogrub", blurb: "Bets on the tallest bar every time. Never asks how wide a short one could stretch." },
    lesson: [
      { h: "Spans: looking left", p: "The **span** of a day is the number of days in a row, ending today, with a price no higher than today's.\n\nThe span ends just after the nearest earlier price that is **strictly higher**. So keep a stack of earlier days that could still block someone, and pop every day that today makes irrelevant. What is on top after that is the blocker.", code: `vector<int> spans(const vector<int>& price) {
    stack<int> st;               // higher, earlier days
    vector<int> out;
    for (int i = 0; i < (int)price.size(); i++) {
        while (!st.empty() && price[st.top()] <= price[i])
            st.pop();
        out.push_back(st.empty() ? i + 1 : i - st.top());
        st.push(i);
    }
    return out;
}
for (int s : spans({7, 3, 5, 5, 9})) cout << s << " ";`, out: "1 1 2 3 5" },
      { h: "Histograms: looking both ways", p: "Bars of different heights stand side by side. What is the largest rectangle that fits inside?\n\nFix one bar and use its full height. The rectangle grows left and right until it hits a **shorter** bar. So each bar needs two facts: the nearest shorter bar on its left, and the nearest shorter bar on its right.", key: "width = right smaller - left smaller - 1" },
      { h: "Both answers from one pop", p: "Keep a stack of bars whose heights rise. When a shorter bar arrives at index `i`, pop the taller ones. At that moment you know everything about the popped bar: `i` is its right limit, and the bar now on top is its left limit.", code: `int largestRectangle(const vector<int>& h) {
    stack<int> st;              // indices, heights rising
    int best = 0, n = h.size();
    for (int i = 0; i <= n; i++) {
        int cur = i < n ? h[i] : 0;   // a final 0
        while (!st.empty() && h[st.top()] >= cur) {
            int height = h[st.top()];
            st.pop();
            int left = st.empty() ? -1 : st.top();
            best = max(best, height * (i - left - 1));
        }
        st.push(i);
    }
    return best;
}
cout << largestRectangle({2, 1, 5, 6, 2, 3});`, out: "10" },
      { h: "Edges that bite", p: "**No shorter bar on the left.** The stack is empty after the pop. The bar reaches index 0, so its left limit is -1, not 0. And you must ask `empty()` before you read `top()`.\n\n**No shorter bar on the right.** Bars still on the stack at the end were never measured. A pretend bar of height 0 after the last one pops them all.\n\n**Big areas.** 100,000 bars of height 100,000 are too much for an `int`. Use `long long` then.", key: "Empty stack means the left limit is -1. A final 0 flushes the rest." },
      { h: "The idea behind the shape", p: "Strip away the drawing and this remains: *for each element, how far does it stay the minimum?* That question is everywhere.\n\n- the sum of the minimums of all subarrays\n- the largest block of 1s in a grid (one histogram per row)\n- the stretch where minimum times sum is largest\n\nWhen you catch yourself saying \"as long as nothing smaller gets in the way\", think of this stack." },
    ],
    questions: [
      { t: "num", d: 1, q: "What is the area of the largest rectangle in the histogram `{2, 4, 3}` ?", a: 6, why: "Height 3 across the last two bars gives 6. Height 2 across all three also gives 6. The tallest bar alone gives only 4." },
      { t: "mcq", d: 1, q: "A bar's nearest shorter bars are at index 2 and index 7. How wide is its rectangle?", o: ["4", "5", "6", "3"], why: "It covers indices 3, 4, 5 and 6. That is 7 - 2 - 1 = 4." },
      { t: "mcq", d: 1, q: "Span = days in a row, ending today, with a price of at most today's. What is the last span of `{10, 4, 6, 6}` ?", o: ["3", "2", "4", "1"], why: "6, 6 and 4 all count, then 10 blocks. Equal prices are included." },
      { t: "mcq", d: 1, q: "Which earlier day ends the span of today's price?", o: ["The nearest one strictly higher", "The nearest one strictly lower", "The highest one so far", "The nearest one with the same price"], why: "Only a strictly higher price breaks the run, and only the closest one matters." },
      { t: "out", d: 2, q: "What does this print?", code: `vector<int> p = {5, 4, 4, 6, 1, 3}, st;
for (int i = 0; i < 6; i++) {
    while (!st.empty() && p[st.back()] <= p[i])
        st.pop_back();
    cout << (st.empty() ? i + 1 : i - st.back()) << " ";
    st.push_back(i);
}`, o: ["1 1 2 4 1 2", "1 1 1 4 1 2", "0 0 1 3 0 1", "1 1 2 3 1 2"], why: "The second 4 counts the first 4 as well, because equal prices are popped. 6 beats everything before it, so its span is all 4 days." },
      { t: "bug", d: 2, q: "Bar i is shorter than the bar on top. This pops that bar and returns its largest rectangle. Which line is wrong?", code: `int popArea(stack<int>& st, const vector<int>& h, int i) {
    int height = h[st.top()];
    st.pop();
    int left = st.empty() ? 0 : st.top();
    return height * (i - left - 1);
}`, line: 4, fix: `    int left = st.empty() ? -1 : st.top();`, check: `stack<int> st;
st.push(0);
assert(popArea(st, {4, 1}, 1) == 4);
st.push(0); st.push(1);
assert(popArea(st, {1, 3, 2}, 2) == 3);
assert(popArea(st, {1, 3, 2, 0}, 3) == 3);`, why: "With nothing shorter on the left, the bar reaches index 0. The blocker is one step before that, at -1." },
      { t: "multi", d: 2, q: "Which rectangles fit inside the histogram `{3, 1, 3, 2, 2}` ? Pick all.", o: ["Height 2, width 3", "Height 1, width 5", "Height 3, width 2", "Height 2, width 4"], n: 2, why: "The last three bars are all at least 2 high, and every bar is at least 1. The two bars of height 3 are not neighbours." },
      { t: "mcq", d: 2, q: "Why add a bar of height 0 after the last one?", o: ["It pops every bar that is still waiting", "It stops `top()` from meeting an empty stack", "It gives the first bar a left limit", "It makes the widths come out one larger"], why: "Bars with nothing shorter on their right would stay on the stack and never be measured. The empty stack still needs its own check." },
      { t: "num", d: 3, q: "Add up the minimum of every subarray of `{3, 1, 2}`. What is the total?", a: 9, why: "Single items give 3 + 1 + 2 = 6. Each of the three longer subarrays contains the 1, which adds 3 more." },
      { t: "mcq", d: 3, q: "You want the largest block of 1s in a grid of 0s and 1s. How does the histogram help?", o: ["Each row is the floor of a new histogram", "Each row's number of 1s is one bar", "Each column's number of 1s is one bar", "The whole grid flattens into one histogram"], why: "For every row, a bar's height is the number of 1s in a row straight up from there. Solve each row's histogram: O(rows * columns) in total. Plain totals ignore gaps." },
    ],
    code: { title: "Steady Paddling", level: "Medium",
      prompt: "A duck logs its paddling power each minute in `power`, a list of whole numbers, zero or more. The **score** of a stretch of neighbouring minutes is\n\n`(smallest power in the stretch) * (sum of the stretch)`\n\nReturn the best score of any non-empty stretch. Return `0` for an empty list.\n\nExample: in `{3, 1, 6, 4, 5, 2}` the stretch 6, 4, 5 scores 4 * 15 = 60.\n\nUp to 200,000 minutes, values up to 1,000. The best score can be far beyond an `int`, so it is a `long long`.",
      sig: "long long steadyPaddling(const vector<int>& power)",
      tests: [{ args: [[3, 1, 6, 4, 5, 2]], out: 60 }, { args: [[1, 2, 3, 2]], out: 14 }, { args: [[2, 3, 3, 1, 2]], out: 18 }, { args: [[]], out: 0 }, { args: [[5]], out: 25 }, { args: [[0, 0]], out: 0 }, { args: [[4, 4, 4]], out: 48 }, { args: [[1, 10, 1]], out: 100 }, { args: [[3, 1, 5, 6, 4, 2]], out: 60 }, { args: [[9, 0, 7, 7]], out: 98 }],
      perf: { make: () => { const a = []; for (let i = 0; i < 200000; i++) a.push(1 + Math.floor(i / 200)); return [a]; }, out: 38581153200, note: "200,000 minutes of slowly rising power. Trying every stretch, or stretching out from every minute, is too slow.",
        slow: `long long steadyPaddling(const vector<int>& power) {
    int n = power.size();
    long long best = 0;
    for (int i = 0; i < n; i++) {
        long long low = power[i], sum = 0;
        for (int j = i; j < n; j++) {
            low = min<long long>(low, power[j]);
            sum += power[j];
            best = max(best, low * sum);
        }
    }
    return best;
}` },
      hints: ["Pick one minute as the smallest in its stretch. How far left and right can the stretch grow?", "Those limits are the nearest smaller values on each side: a job for a stack. Prefix sums give the sum of a stretch in O(1).", "Walk i from 0 to n, with a pretend value of -1 at n. Pop while the top is >= the current value. For each pop, the stretch runs from the new top + 1 (or 0) to i - 1. Keep the prefix sums and the score in `long long`."],
      sol: `long long steadyPaddling(const vector<int>& power) {
    int n = power.size();
    vector<long long> prefix(n + 1, 0);
    for (int i = 0; i < n; i++)
        prefix[i + 1] = prefix[i] + power[i];
    long long best = 0;
    stack<int> st;               // indices, values rising
    for (int i = 0; i <= n; i++) {
        int cur = i < n ? power[i] : -1;  // -1 empties st
        while (!st.empty() && power[st.top()] >= cur) {
            long long low = power[st.top()];
            st.pop();
            int left = st.empty() ? 0 : st.top() + 1;
            long long sum = prefix[i] - prefix[left];
            best = max(best, low * sum);
        }
        st.push(i);
    }
    return best;
}`,
      cx: { t: "O(n)", s: "O(n)" } },
    side: [{ t: "Online Stock Span", slug: "online-stock-span", d: "Medium" }, { t: "Largest Rectangle in Histogram", slug: "largest-rectangle-in-histogram", d: "Hard" }, { t: "Sum of Subarray Minimums", slug: "sum-of-subarray-minimums", d: "Medium" }],
  },

  { n: 36,
    goal: "Serve items in arrival order without making the whole line shuffle forward.",
    bug: { name: "Shifty Louse", blurb: "Takes the front item and makes everyone else step up one place. Every single time." },
    lesson: [
      { h: "A fair line", p: "Boats wait at a lock. The first to arrive is the first to go through, and new boats join at the back. That is a **queue**.\n\n- **enqueue** adds an item at the back\n- **dequeue** removes the item at the front\n\nA stack works at one end. A queue works at two: in at the back, out at the front.", key: "First in, first out: the oldest item is always the next to leave." },
      { h: "Why a vector is a bad queue", p: "`v.erase(v.begin())` leaves a gap at index 0, so every other item moves one place forward. That is O(n) for each dequeue. A line of 100,000 boats costs billions of moves.\n\n`std::queue` is O(1) at both ends. The names are close to `stack`: `push` adds at the back, `front()` reads the oldest item, and `pop()` removes it and returns nothing. On an empty queue `front()` and `pop()` are undefined behaviour.", code: `queue<string> line;
line.push("Moss");             // joins at the back
line.push("Fern");
string first = line.front();   // read the oldest
line.pop();                    // then remove it
cout << first << ", then " << line.front();`, out: "Moss, then Fern", key: "Read front() first, then pop()." },
      { h: "The ring buffer", p: "If you know the largest size, a fixed array is enough. Keep `head` (where the front is) and `size`. The back is at `(head + size) % capacity`. When an index runs off the end, the remainder brings it round to 0.\n\nNothing moves and nothing grows. Audio players use exactly this. In the example the 7 went round into slot 0.\n\nIn `Ring(int cap) : buf(cap) {}` the part after the colon builds the members before the body runs: `buf(cap)` makes a vector with `cap` places.", code: `struct Ring {
    vector<int> buf;
    int head = 0, size = 0;
    Ring(int cap) : buf(cap) {}
    bool push(int x) {
        int cap = buf.size();
        if (size == cap) return false;    // full
        buf[(head + size) % cap] = x;
        size++;
        return true;
    }
    int pop() {                    // check size > 0 first
        int x = buf[head];
        head = (head + 1) % (int)buf.size();
        size--;
        return x;
    }
};
Ring r(2);
r.push(5); r.push(6); r.pop(); r.push(7);
cout << r.buf[0] << " " << r.buf[1] << " " << r.head;`, out: "7 6 1" },
      { h: "Where queues turn up", p: "Use a queue when waiting should be fair, or when you explore things in the order you found them:\n\n- jobs for a printer or a server\n- taking turns: whoever is not finished goes to the back\n- events from the last few seconds: old ones leave at the front\n- breadth-first search, which you will meet on the Graph Delta", key: "Stack = newest first. Queue = oldest first." },
    ],
    questions: [
      { t: "mcq", d: 1, q: "You push 4, then 9, then 2 into a `queue`. Which value does `pop()` remove?", o: ["4", "2", "9"], why: "4 has waited longest. A stack would have removed the 2." },
      { t: "mcq", d: 1, q: "Why is `v.erase(v.begin())` a poor way to dequeue from a long `vector`?", o: ["Every other item shifts one place", "It removes the last item instead", "It leaves a hole at index 0", "It throws away the vector's memory"], why: "It works, but each call is O(n). `pop()` on a `queue` does the same job in O(1)." },
      { t: "num", d: 1, q: "Four boats wait in a queue. Two are dequeued and one new boat joins. How many are waiting?", a: 3, why: "4 - 2 + 1 = 3." },
      { t: "mcq", d: 1, q: "Which job wants a queue, not a stack?", o: ["Printing files in the order they came", "Undoing the last thing you typed", "Matching nested brackets in code", "Going back to the page you just left"], why: "Arrival order means oldest first. The other three need the newest item first." },
      { t: "out", d: 2, q: "What does this print?", code: `queue<int> q;
for (int i = 1; i <= 5; i++) q.push(i);
while (q.size() > 1) {
    q.push(q.front());
    q.pop();
    q.pop();
}
cout << q.front();`, o: ["3", "5", "1", "2"], why: "The front one joins again at the back, and the next one leaves for good. 2, 4, 1 and 5 leave in that order, and 3 stays." },
      { t: "num", d: 2, q: "A ring buffer has capacity 5, `head = 3` and `size = 4`. At which index does the next item go?", a: 2, why: "(3 + 4) % 5 = 2. Items sit at 3, 4, 0 and 1, so 2 is the free place." },
      { t: "bug", d: 2, q: "Should read all n items of the ring buffer b, oldest first. Which line is wrong?", code: `vector<int> drain(const vector<int>& b, int head, int n) {
    vector<int> out;
    while (n > 0) {
        out.push_back(b[head]);
        head = head + 1;
        n--;
    }
    return out;
}`, line: 5, fix: `        head = (head + 1) % (int)b.size();`, check: `assert((drain({4, 5, 1, 2, 3}, 2, 5) == vector<int>{1, 2, 3, 4, 5}));
assert((drain({7, 8, 9}, 0, 2) == vector<int>{7, 8}));`, why: "The items may continue at index 0 after the last slot. Without the remainder, `head` walks off the end and reads memory that is not ours." },
      { t: "order", d: 2, q: "Rebuild it: record a call at time t, forget calls more than 3000 ms old, return how many remain.", lines: ["int recent(queue<int>& q, int t) {", "    q.push(t);", "    while (q.front() < t - 3000)", "        q.pop();", "    return q.size();", "}"], check: `queue<int> q;
assert(recent(q, 1) == 1);
assert(recent(q, 100) == 2);
assert(recent(q, 3001) == 3);
assert(recent(q, 3002) == 3);
assert(recent(q, 9000) == 1);`, why: "Times only grow, so the oldest calls are at the front. Pushing t first also guarantees that `q.front()` exists." },
      { t: "mcq", d: 3, q: "A program uses a huge `vector` as a line and calls `line.erase(line.begin())` a million times. What is the safer plan?", o: ["Move a head index forward instead", "Call `line.pop_back()` instead", "Reverse the vector before each erase", "Copy the rest into a new vector each time"], why: "A head index makes each dequeue O(1), and so does a `queue`. `pop_back` takes from the wrong end, and copying moves everything again." },
      { t: "mcq", d: 3, q: "A ring buffer stores only `head` and `tail` indices, no size. They are equal. What do you know?", o: ["It is either empty or full", "It is certainly empty", "It is certainly full", "It holds exactly one item"], why: "Tail catches head after filling up, and head catches tail after emptying. Keep a size, or leave one slot unused." },
    ],
    code: { title: "Turns at the Lock", level: "Easy",
      prompt: "Boats 0, 1, 2, ... wait in line at a lock. Boat `i` has `loads[i]` loads to pass through (at least 1).\n\nThe front boat passes **one** load. If it has more, it goes to the back of the line. If not, it is finished and leaves.\n\nReturn the boat numbers in the order they finish.\n\nExample: `{2, 1, 3}` gives `{1, 0, 2}`.\n\nUp to 300,000 boats and 600,000 loads in total.",
      sig: "vector<int> finishOrder(const vector<int>& loads)",
      tests: [{ args: [[2, 1, 3]], out: [1, 0, 2] }, { args: [[1, 1, 1]], out: [0, 1, 2] }, { args: [[3, 2, 1]], out: [2, 1, 0] }, { args: [[]], out: [] }, { args: [[5]], out: [0] }, { args: [[2, 2]], out: [0, 1] }, { args: [[4, 1, 4, 2]], out: [1, 3, 0, 2] }, { args: [[1, 6, 1, 1, 2]], out: [0, 2, 3, 4, 1] }],
      perf: { make: () => { const a = []; for (let i = 0; i < 300000; i++) a.push(1 + (i % 3)); return [a]; }, hash: "7sriwdfmkg", note: "300,000 boats. If every departure shifts the whole line, this will not finish in time.",
        slow: `vector<int> finishOrder(const vector<int>& loads) {
    vector<int> left = loads, line, done;
    for (int i = 0; i < (int)loads.size(); i++)
        line.push_back(i);
    while (!line.empty()) {
        int boat = line.front();
        line.erase(line.begin());   // the whole line shifts
        if (--left[boat] == 0) done.push_back(boat);
        else line.push_back(boat);
    }
    return done;
}` },
      hints: ["Act it out with a queue of boat numbers.", "Take the front boat, reduce its loads by one, and decide: finished, or back of the line?", "`loads` is `const`, so copy it into a `vector<int> left`. Fill a `queue<int>` with 0 to n - 1. While it is not empty: read `front()`, `pop()`, lower `left[boat]`, then either add the boat to the answer or `push` it again."],
      sol: `vector<int> finishOrder(const vector<int>& loads) {
    vector<int> left = loads;       // loads still to pass
    queue<int> line;
    int n = loads.size();
    for (int i = 0; i < n; i++) line.push(i);
    vector<int> done;
    while (!line.empty()) {
        int boat = line.front();
        line.pop();
        left[boat]--;
        if (left[boat] == 0) done.push_back(boat);
        else line.push(boat);       // back of the line
    }
    return done;
}`,
      cx: { t: "O(total loads)", s: "O(n)" } },
    side: [{ t: "Number of Recent Calls", slug: "number-of-recent-calls", d: "Easy" }, { t: "Time Needed to Buy Tickets", slug: "time-needed-to-buy-tickets", d: "Easy" }, { t: "Design Circular Queue", slug: "design-circular-queue", d: "Medium" }],
  },

  { n: 37,
    goal: "Let every stack entry remember the minimum below it, and build a queue from two stacks.",
    bug: { name: "Minimum Mite", blurb: "Pops the smallest value, then has no idea what was smallest before it." },
    lesson: [
      { h: "The minimum that vanishes", p: "You want a stack that also answers \"what is the smallest value in here?\" in O(1). One variable called `minimum` handles every push.\n\nThen you pop the minimum itself. What is the smallest now? The variable has no history, so you would have to scan everything again. The missing piece is memory of the past." },
      { h: "Every entry keeps its own answer", p: "What lies **below** an item never changes while that item is on the stack. So when you push a value, store the minimum of everything up to that point beside it. A `pair` holds both. Pop removes them together, and the entry underneath already knows the older minimum.\n\nA `class` is a struct whose members are private at first. Only what stands after `public:` can be used from outside. It is our own class, so our `pop()` may return the value.", key: "Store with each entry the minimum at the moment it was pushed.", code: `class MinStack {
    stack<pair<int, int>> st;    // value, minimum so far
public:
    void push(int x) {
        int low = st.empty() ? x : min(x, st.top().second);
        st.push({x, low});
    }
    int pop() {
        int x = st.top().first;
        st.pop();
        return x;
    }
    int getMin() { return st.top().second; }
};
MinStack s;
s.push(5); s.push(2); s.push(7);
cout << s.getMin();
s.pop(); s.pop();
cout << " " << s.getMin();`, out: "2 5" },
      { h: "Two stacks make a queue", p: "Pour a stack into another one and the order flips: the oldest item is now on top. So use two:\n\n- `inbox` takes every push\n- `outbox` serves every pop\n\nOnly when `outbox` is **empty** do you pour the whole inbox into it.", code: `class TwoStackQueue {
    stack<int> inbox, outbox;
public:
    void push(int x) { inbox.push(x); }
    int pop() {                 // needs at least one item
        if (outbox.empty()) {   // pour only when empty
            while (!inbox.empty()) {
                outbox.push(inbox.top());
                inbox.pop();
            }
        }
        int x = outbox.top();
        outbox.pop();
        return x;
    }
};
TwoStackQueue q;
q.push(1); q.push(2);
cout << q.pop();
q.push(3);
cout << q.pop();`, out: "12" },
      { h: "Expensive once, cheap overall", p: "One pop may pour 1,000 items. That single call is O(n). But those items never go back: each is pushed to the inbox once, moved once and popped once.\n\nThat is a fixed amount of work per item, so n operations cost O(n) together. We call it **amortised O(1)**. You saw the same argument with dynamic arrays and with the monotonic stack.", key: "Each item moves across once, so the average cost per operation is constant." },
    ],
    questions: [
      { t: "num", d: 1, q: "On an empty min stack you push 5, 3, 7, 3 and then pop once. What is the minimum now?", a: 3, why: "The pop removed the second 3. The first 3 is still inside." },
      { t: "mcq", d: 1, q: "Why is a single `minimum` variable not enough for a min stack?", o: ["After popping it, the older one is lost", "It cannot hold a negative number", "It makes every push cost O(n)", "It changes when a larger value is pushed"], why: "Pushes are easy. The trouble starts when the minimum leaves and you need the previous one." },
      { t: "mcq", d: 1, q: "In a two-stack queue, when are items poured from inbox to outbox?", o: ["When a pop finds outbox empty", "On every push, to keep the order", "On every pop, to be safe", "When inbox is larger than outbox"], why: "Pouring onto a non-empty outbox would put newer items on top of older ones." },
      { t: "mcq", d: 1, q: "A min stack stores a pair (value, minimum) per item. How much extra space for n items?", o: ["O(n)", "O(1)", "O(log n)", "O(n²)"], why: "One extra number per item. That is the price for an O(1) minimum." },
      { t: "out", d: 2, q: "What does this print?", code: `stack<pair<int, int>> st;
for (int x : {4, 6, 2, 5}) {
    int low = st.empty() ? x : min(x, st.top().second);
    st.push({x, low});
}
st.pop();
st.pop();
cout << st.top().first << " " << st.top().second;`, o: ["6 4", "6 2", "4 4", "2 2"], why: "After popping 5 and 2, the entry for 6 is on top. It was pushed when the minimum was 4, and it still remembers that." },
      { t: "bug", d: 2, q: "A second stack `mins` tracks the minimum. Which line is wrong?", code: `struct MinStack {
    stack<int> st, mins;
    void push(int x) {
        st.push(x);
        if (mins.empty() || x < mins.top()) mins.push(x);
    }
    void pop() {
        if (st.top() == mins.top()) mins.pop();
        st.pop();
    }
};`, line: 5, fix: `        if (mins.empty() || x <= mins.top()) mins.push(x);`, check: `MinStack s;
s.push(5); s.push(2); s.push(2); s.pop();
assert(s.mins.top() == 2);
s.pop();
assert(s.mins.top() == 5);`, why: "Push 2 twice and only one 2 is recorded. The first pop removes it from `mins` although another 2 is still on the stack." },
      { t: "order", d: 2, q: "Rebuild the pop of a two-stack queue. The queue is not empty.", lines: ["int dequeue(stack<int>& inbox, stack<int>& outbox) {", "    if (outbox.empty())", "        for (; !inbox.empty(); inbox.pop())", "            outbox.push(inbox.top());", "    int x = outbox.top();", "    outbox.pop();", "    return x;", "}"], check: `stack<int> a, b;
a.push(1); a.push(2); a.push(3);
assert(dequeue(a, b) == 1);
a.push(4);
assert(dequeue(a, b) == 2);
assert(dequeue(a, b) == 3);
assert(dequeue(a, b) == 4);
assert(a.empty() && b.empty());`, why: "Pour only when outbox is empty, pour everything, then read the top before you pop it." },
      { t: "num", d: 2, q: "A two-stack queue gets 10 pushes and then 10 pops. How many times is an item moved from inbox to outbox?", a: 10, why: "The first pop pours all 10. The other nine pops find outbox filled and pour nothing." },
      { t: "mcq", d: 3, q: "A single pop on a two-stack queue can cost O(n). Why do we call it amortised O(1)?", o: ["Each item crosses over at most once", "The slow case never happens in practice", "Half of the pops cost nothing at all", "Pouring is done between the calls"], why: "The cost of pouring is paid by the pushes that came before. n operations cost O(n) in total, always, not just usually." },
      { t: "mcq", d: 3, q: "How can a **queue** report its minimum in amortised O(1)?", o: ["Build it from two min stacks", "Keep one variable, updated on each push", "Store (value, minimum so far) in one queue", "Sort the queue after every push"], why: "Each min stack knows its own minimum, and the smaller of the two is the answer. A stored minimum in one queue goes stale when the front leaves." },
    ],
    code: { title: "Tide Queue", level: "Medium",
      prompt: "Build a queue of water levels that always knows its lowest level.\n\n- `push(x)` adds level `x` at the back.\n- `pop()` removes the level at the front and returns it.\n- `getMin()` returns the lowest level in the queue without removing it.\n\nOn an empty queue, `pop()` and `getMin()` return `nullopt`. That is what `optional<int>` is for: it holds an `int` or nothing, and `return 5;` works as usual.\n\nEvery operation should be O(1) on average. Levels may repeat and may be negative. Up to 450,000 operations.",
      kind: "class", fn: "TideQueue", ctor: [], methods: ["void push(int x)", "optional<int> pop()", "optional<int> getMin()"],
      tests: [
        { ops: ["TideQueue", "push", "push", "getMin", "pop", "getMin"], args: [[], [3], [5], [], [], []], out: [null, null, null, 3, 3, 5] },
        { ops: ["TideQueue", "push", "push", "push", "pop", "getMin", "pop", "getMin"], args: [[], [4], [1], [2], [], [], [], []], out: [null, null, null, null, 4, 1, 1, 2] },
        { ops: ["TideQueue", "pop", "getMin"], args: [[], [], []], out: [null, null, null] },
        { ops: ["TideQueue", "push", "pop", "pop", "push", "getMin"], args: [[], [7], [], [], [9], []], out: [null, null, 7, null, null, 9] },
        { ops: ["TideQueue", "push", "push", "push", "pop", "getMin", "pop", "getMin", "pop", "getMin"], args: [[], [2], [2], [2], [], [], [], [], [], []], out: [null, null, null, null, 2, 2, 2, 2, 2, null] },
        { ops: ["TideQueue", "push", "push", "pop", "push", "getMin", "push", "getMin", "pop", "getMin"], args: [[], [-1], [6], [], [3], [], [-5], [], [], []], out: [null, null, null, -1, null, 3, null, -5, 6, -5] },
        { ops: ["TideQueue", "push", "push", "push", "pop", "pop", "push", "push", "getMin", "pop", "getMin", "pop", "getMin"], args: [[], [1], [2], [3], [], [], [5], [4], [], [], [], [], []], out: [null, null, null, null, 1, 2, null, null, 3, 3, 4, 5, 4] },
      ],
      perf: { make: () => { const ops = ["TideQueue"], args = [[]]; for (let i = 0; i < 150000; i++) { ops.push("push"); args.push([i % 977]); } for (let i = 0; i < 150000; i++) { ops.push("getMin", "pop"); args.push([], []); } return { ops, args }; }, hash: "1z6vi8bxuff", note: "450,000 operations on a long queue. Searching for the minimum every time is too slow.",
        slow: `class TideQueue {
    deque<int> q;
public:
    void push(int x) { q.push_back(x); }
    optional<int> pop() {
        if (q.empty()) return nullopt;
        int x = q.front();
        q.pop_front();
        return x;
    }
    optional<int> getMin() {
        if (q.empty()) return nullopt;
        return *min_element(q.begin(), q.end());
    }
};` },
      hints: ["A min stack solves this for a stack. How do you get a queue out of stacks?", "Use two stacks of `pair<int, int>`, inbox and outbox, whose entries are (value, minimum of this stack up to here).", "On pop with an empty outbox, pour every value across and work out the minimum again as you push. getMin is the smaller of the two top minimums, ignoring an empty stack."],
      sol: `class TideQueue {
    // each entry: value, minimum of this stack up to here
    stack<pair<int, int>> inbox, outbox;

    void add(stack<pair<int, int>>& st, int x) {
        int low = st.empty() ? x : min(x, st.top().second);
        st.push({x, low});
    }

public:
    void push(int x) { add(inbox, x); }

    optional<int> pop() {
        if (outbox.empty()) {
            while (!inbox.empty()) {
                add(outbox, inbox.top().first);
                inbox.pop();
            }
        }
        if (outbox.empty()) return nullopt;
        int x = outbox.top().first;
        outbox.pop();
        return x;
    }

    optional<int> getMin() {
        if (inbox.empty() && outbox.empty()) return nullopt;
        if (inbox.empty()) return outbox.top().second;
        if (outbox.empty()) return inbox.top().second;
        return min(inbox.top().second, outbox.top().second);
    }
};`,
      cx: { t: "O(1) amortised per operation", s: "O(n)" } },
    side: [{ t: "Min Stack", slug: "min-stack", d: "Medium" }, { t: "Implement Queue using Stacks", slug: "implement-queue-using-stacks", d: "Easy" }, { t: "Implement Stack using Queues", slug: "implement-stack-using-queues", d: "Easy" }],
  },

  { n: 38,
    goal: "Slide a window along and always know its maximum by keeping only useful candidates.",
    bug: { name: "Stale Maximoth", blurb: "Still reports a maximum that left the window three steps ago." },
    lesson: [
      { h: "Sums are easy, maximums are not", p: "Slide a window of 3 along `{4, 2, 7, 1, 3}`. A sum is simple to update: add the new item, subtract the old one.\n\nA maximum cannot be \"subtracted\". When the 7 leaves the window, the next largest value could be anywhere inside. Scanning the window each time costs O(n * k)." },
      { h: "Who can still win?", p: "Say 2 is in the window and then 7 arrives. The 2 is older **and** smaller. It will leave before the 7 does, so it can never be the maximum again. Forget it.\n\nKeep only candidates that could still win. From oldest to newest their values fall, so the largest is always at the front.", key: "An older, smaller value can never become the maximum. Throw it away." },
      { h: "A line with two doors", p: "`std::deque` (say \"deck\") adds and removes at **both** ends in O(1). It also has `d[i]` in O(1), which `stack` and `queue` do not offer.\n\nInside it is not one long array like a `vector` but many small blocks. So `push_front` shifts nothing, but walking through it is a little slower. Inserting in the middle is still O(n). And as always: `front()` and `back()` read, the pops return nothing, and all of them need a deque that is not empty.", code: `deque<int> d = {2, 3};
d.push_front(1);       // a vector has no push_front
d.push_back(4);        // 1 2 3 4
d.pop_front();         // 2 3 4
cout << d.front() << " " << d.back() << " " << d[1];`, out: "2 4 3" },
      { h: "The window maximum", p: "Keep **indices** in the deque. For each index `i`:\n\n- remove smaller or equal values from the **back**\n- add `i` at the back\n- if the **front** index has left the window, remove it\n- once the window is full, the front is the answer", code: `vector<int> windowMax(const vector<int>& a, int k) {
    deque<int> q;               // indices, values falling
    vector<int> out;
    for (int i = 0; i < (int)a.size(); i++) {
        while (!q.empty() && a[q.back()] <= a[i])
            q.pop_back();        // can never win again
        q.push_back(i);
        if (q.front() <= i - k)
            q.pop_front();       // out of the window
        if (i >= k - 1) out.push_back(a[q.front()]);
    }
    return out;
}
for (int x : windowMax({4, 2, 7, 1, 3}, 3))
    cout << x << " ";`, out: "7 7 7" },
      { h: "Watch it run", p: "`a = {4, 2, 7, 1, 3}`, `k = 3`. The deque holds indices, values shown here:\n\n- 4 arrives: `4`\n- 2 arrives: `4 2`\n- 7 removes both: `7`, answer 7\n- 1 arrives: `7 1`, answer 7\n- 3 removes the 1: `7 3`, answer 7\n\nEvery index enters once and leaves once, so the whole run is O(n) whatever `k` is.", key: "Store indices: they tell you the value and also when it expires." },
      { h: "Beyond the maximum", p: "Flip the comparison and the front is the **minimum**. Keep one deque of each kind and you know the range (max - min) of a window that grows and shrinks. That solves \"longest stretch in which the values differ by at most 5\" in O(n).\n\nLook for this tool when a window moves and the question is about its largest or smallest member." },
    ],
    questions: [
      { t: "mcq", d: 1, q: "What can a `deque` do in O(1) that a stack cannot?", o: ["Remove items at both ends", "Insert an item in the middle", "Keep all its items sorted", "Report its largest item"], why: "Deque is short for double-ended queue. It does not sort, and inserting in the middle still shifts items." },
      { t: "mcq", d: 1, q: "Window maximum with a deque: where is the current maximum?", o: ["At the front", "At the back", "In the middle", "Anywhere, so search for it"], why: "Values fall from front to back, so the largest candidate is always first." },
      { t: "num", d: 1, q: "An array has 9 items and the window size is 4. How many window maximums are there?", a: 6, why: "The window can start at index 0 to 5. In general there are n - k + 1 positions." },
      { t: "mcq", d: 1, q: "k = 3 and i = 6. The front of the deque holds index 3. What do you do?", o: ["Remove it, it left the window", "Keep it, it is still inside", "Move it to the back of the deque", "Remove it only if a[6] is larger"], why: "The window covers indices 4, 5 and 6. Index 3 is out, however large its value is." },
      { t: "out", d: 2, q: "What does this print?", code: `vector<int> a = {5, 3, 4, 1, 2, 6};
deque<int> q;
for (int i = 0; i < 6; i++) {
    while (!q.empty() && a[q.back()] <= a[i]) q.pop_back();
    q.push_back(i);
    if (q.front() <= i - 3) q.pop_front();
    if (i >= 2) cout << a[q.front()] << " ";
}`, o: ["5 4 4 6", "5 5 4 6", "4 4 2 6", "5 4 2 6"], why: "The windows are 5 3 4, then 3 4 1, then 4 1 2, then 1 2 6. The 5 expires after the first one." },
      { t: "bug", d: 2, q: "Should return the maximum of every window of size k. Which line is wrong?", code: `vector<int> winMax(const vector<int>& a, int k) {
    deque<int> q; vector<int> out;
    for (int i = 0; i < (int)a.size(); i++) {
        while (!q.empty() && a[q.back()] <= a[i])
            q.pop_back();
        q.push_back(i);
        if (q.front() < i - k) q.pop_front();
        if (i >= k - 1) out.push_back(a[q.front()]);
    }
    return out;
}`, line: 7, fix: `        if (q.front() <= i - k) q.pop_front();`, check: `assert((winMax({9, 1, 1, 1}, 2) == vector<int>{9, 1, 1}));
assert((winMax({1, 3, 2}, 1) == vector<int>{1, 3, 2}));`, why: "The window is i - k + 1 to i, so index i - k is already outside. With `<` the old maximum stays one step too long." },
      { t: "order", d: 2, q: "Rebuild one step of the sliding window **minimum**, window size 3.", lines: ["int step(deque<int>& q, const vector<int>& a, int i) {", "    while (!q.empty() && a[q.back()] >= a[i])", "        q.pop_back();", "    q.push_back(i);", "    if (q.front() <= i - 3)", "        q.pop_front();", "    return a[q.front()];", "}"], check: `auto run = [](const vector<int>& a) {
    deque<int> q;
    vector<int> out;
    for (int i = 0; i < (int)a.size(); i++) out.push_back(step(q, a, i));
    return out;
};
assert((run({4, 2, 7, 5, 6}) == vector<int>{4, 2, 2, 2, 5}));
assert((run({1, 2, 3, 4}) == vector<int>{1, 1, 1, 2}));
assert((run({3, 3, 1}) == vector<int>{3, 3, 1}));`, why: "Clear beaten values at the back, add the new index, expire the front, read the front." },
      { t: "mcq", d: 2, q: "Why may an older, smaller value be thrown away when a larger one arrives?", o: ["The larger one stays in the window longer", "The older one was already used in an answer", "The deque has room for only k values", "Small values are never the maximum"], why: "In every later window that contains the old value, the larger one is there too. A small value can be a maximum, but not next to a bigger one." },
      { t: "mcq", d: 3, q: "Find the longest stretch where max - min is at most 5. Which tools give O(n)?", o: ["Two deques, one for max, one for min", "One deque that keeps only the maximum", "A min stack for each end of the window", "Prefix sums of the neighbour differences"], why: "The window grows on the right and shrinks on the left, and each deque keeps its extreme at the front." },
      { t: "num", d: 3, q: "`a = {9, 8, 7, 6, 5}` and k = 3. How many indices are in the maximum deque after the last step?", a: 3, why: "Nothing is ever beaten in a falling list, so only expiry removes items. Indices 2, 3 and 4 remain, the full window." },
    ],
    code: { title: "The Calmest Crossing", level: "Medium",
      prompt: "`waves[i]` is the wave height at minute `i`. The duck needs `k` minutes in a row to cross. A crossing is as bad as its **highest** wave.\n\nReturn the pair `{start, worst}` for the crossing whose highest wave is as low as possible: its first minute and that highest wave. If several are equally good, take the **earliest** start.\n\n`1 <= k <= number of waves <= 300,000`, so checking all k minutes for every start is too slow.",
      sig: "pair<int, int> calmestCrossing(const vector<int>& waves, int k)",
      tests: [{ args: [[4, 2, 7, 1, 3], 2], out: [3, 3] }, { args: [[5, 1, 2, 9, 2, 2], 2], out: [1, 2] }, { args: [[3, 3, 3], 2], out: [0, 3] }, { args: [[8], 1], out: [0, 8] }, { args: [[6, 2, 9], 1], out: [1, 2] }, { args: [[6, 2, 9], 3], out: [0, 9] }, { args: [[1, 2, 3, 4, 5], 3], out: [0, 3] }, { args: [[5, 4, 3, 2, 1], 3], out: [2, 3] }, { args: [[7, 0, 0, 0, 7, 0, 0], 3], out: [1, 0] }],
      perf: { make: () => { const a = []; for (let i = 0; i < 300000; i++) a.push(600000 - i); return [a, 150000]; }, out: [150000, 450000], note: "300,000 minutes with a crossing of 150,000. Scanning each window means billions of steps.",
        slow: `pair<int, int> calmestCrossing(const vector<int>& waves,
                               int k) {
    pair<int, int> best = {-1, INT_MAX};
    for (int i = 0; i + k <= (int)waves.size(); i++) {
        auto from = waves.begin() + i;
        int worst = *max_element(from, from + k);
        if (worst < best.second) best = {i, worst};
    }
    return best;
}` },
      hints: ["You need the maximum of every window of size k, then the smallest of those.", "Keep a deque of indices whose wave heights fall from front to back. The front is the window's maximum.", "For each i: pop smaller or equal waves from the back, `push_back(i)`, drop the front if it is <= i - k. When i >= k - 1, compare `waves[q.front()]` with the best so far and keep it only if strictly lower."],
      sol: `pair<int, int> calmestCrossing(const vector<int>& waves,
                               int k) {
    pair<int, int> best = {-1, INT_MAX};
    deque<int> q;             // indices, heights falling
    for (int i = 0; i < (int)waves.size(); i++) {
        while (!q.empty() && waves[q.back()] <= waves[i])
            q.pop_back();
        q.push_back(i);
        if (q.front() <= i - k) q.pop_front();
        if (i < k - 1) continue;   // window not full yet
        int worst = waves[q.front()];
        if (worst < best.second)   // strict: earliest wins
            best = {i - k + 1, worst};
    }
    return best;
}`,
      cx: { t: "O(n)", s: "O(k)" } },
    side: [{ t: "Sliding Window Maximum", slug: "sliding-window-maximum", d: "Hard" }, { t: "Longest Continuous Subarray With Absolute Diff Less Than or Equal to Limit", slug: "longest-continuous-subarray-with-absolute-diff-less-than-or-equal-to-limit", d: "Medium" }, { t: "Design Circular Deque", slug: "design-circular-deque", d: "Medium" }],
  },

  { n: 39,
    goal: "Model history with two stacks, and let new arrivals argue with the top of a stack.",
    bug: { name: "Undo Tick", blurb: "Undoes, types something new, then redoes the old future right on top of it." },
    lesson: [
      { h: "Past and future", p: "Undo needs the newest action first, so the past is a stack. When you undo an action, do not throw it away: push it on a second stack, the **future**. Redo takes it back from there.\n\nTwo stacks face each other, and you stand between them. Undo moves one item to the right, redo moves one item to the left." },
      { h: "A new action erases the future", p: "You undo twice, then type something new. What should redo do? Nothing. The undone steps belong to a version of the page that no longer exists. So every new action clears the redo stack.\n\nThe stacks are `vector`s here, because `std::stack` has no `clear()` and does not let you read the whole page.", key: "Every new action clears the redo stack.", code: `struct Editor {
    vector<string> past, future;
    void act(const string& action) {
        past.push_back(action);
        future.clear();          // the old future is gone
    }
    void undo() {
        if (past.empty()) return;
        future.push_back(past.back());
        past.pop_back();
    }
    void redo() {
        if (future.empty()) return;
        past.push_back(future.back());
        future.pop_back();
    }
};
Editor e;
e.act("dig"); e.act("swim"); e.undo();
e.act("fly"); e.redo();          // nothing to redo
for (const string& s : e.past) cout << s << " ";`, out: "dig fly" },
      { h: "One list and a finger", p: "Browser history does the same with one `vector` and an index. Back and forward move the index. Visiting a new page cuts off everything after it with `pages.resize(at + 1)`, and then `push_back` adds the page.\n\nThis suits you when people jump several steps at once: going back 5 pages is a single subtraction, not five pops." },
      { h: "Collisions: argue with the top", p: "Rocks drift on one line at equal speed. A positive number moves right, a negative one moves left, and the number is the size. When two meet, the smaller one breaks. Equal ones both break.\n\nA new left-mover fights the **nearest** right-mover first. That is the top of a stack of survivors. It keeps fighting until it breaks or nobody is left in its way.", code: `vector<int> survivors(const vector<int>& rocks) {
    vector<int> st;
    for (int r : rocks) {
        bool alive = true;
        while (alive && r < 0
               && !st.empty() && st.back() > 0) {
            int top = st.back();
            alive = top < -r;              // r survives?
            if (top <= -r) st.pop_back();  // top breaks?
        }
        if (alive) st.push_back(r);
    }
    return st;
}
for (int r : survivors({3, 5, -9, 2, 4, -4}))
    cout << r << " ";`, out: "-9 2" },
      { h: "Build the text at the end", p: "Folder paths are a stack too: `..` pops, a name pushes. `getline` with a third argument cuts the text at every `/`.\n\nAt the end, glue the pieces with `out += piece`. That adds at the end of the same string, so the total cost is the length of the text. `out = out + piece` copies everything written so far, every time.", code: `string simplify(const string& path) {
    vector<string> st;
    stringstream ss(path);
    string part, out;
    while (getline(ss, part, '/')) {
        if (part.empty() || part == ".") continue;
        if (part != "..") st.push_back(part);
        else if (!st.empty()) st.pop_back();
    }
    for (const string& p : st) out += "/" + p;
    return out.empty() ? "/" : out;
}
cout << simplify("/home/./duck/../nest/");`, out: "/home/nest" },
      { h: "How to recognise it", p: "Many long stories in interviews are stacks in disguise: folder paths with `..`, text with backspaces, collisions, nested commands.\n\nAsk one question: **does the next item only ever deal with the most recent survivor?** If yes, keep the survivors on a stack and write the rules for \"newcomer against top\" in a `while` loop.", key: "If a newcomer only interacts with the latest survivor, simulate it with a stack." },
    ],
    questions: [
      { t: "mcq", d: 1, q: "You undo one step. Where does that step go?", o: ["On top of the redo stack", "Nowhere, it is deleted", "To the bottom of the undo stack", "Back on top of the undo stack"], why: "Redo must bring back the most recently undone step first, so it waits on top of a second stack." },
      { t: "mcq", d: 1, q: "You undo a step, then type something new. What should redo do now?", o: ["Nothing, there is nothing to redo", "Bring back the undone step", "Type the new text a second time", "Remove the text you just typed"], why: "The new action starts a new future, so the redo stack was cleared." },
      { t: "num", d: 1, q: "You type A, B, C as three steps, undo twice, then redo once. How many letters are on the page?", a: 2, why: "After two undos only A is left. The redo brings back B." },
      { t: "mcq", d: 1, q: "You simplify the path `/a/b/../c` with a stack. What happens at `..` ?", o: ["The top folder is popped", "It is pushed like any folder", "The whole stack is cleared", "The next folder is skipped"], why: "`..` means one level up, which cancels the most recent folder. The result is /a/c." },
      { t: "out", d: 2, q: "What does this print?", code: `vector<string> st;
stringstream ss("/a/./b/../../c//d");
string part;
while (getline(ss, part, '/')) {
    if (part.empty() || part == ".") continue;
    if (part != "..") st.push_back(part);
    else if (!st.empty()) st.pop_back();
}
for (const string& p : st) cout << "/" << p;`, o: ["/c/d", "/a/c/d", "/a/b/c/d", "/c//d"], why: "The two `..` remove b and then a. The single dot and the empty part between `//` are skipped." },
      { t: "bug", d: 2, q: "Undo calls `shift(done, undone)`, redo calls `shift(undone, done)`. Which line is wrong?", code: `void shift(vector<string>& from, vector<string>& to) {
    if (from.empty()) return;
    to.push_back(from.front());
    from.pop_back();
}`, line: 3, fix: `    to.push_back(from.back());`, check: `vector<string> done = {"a", "b", "c"}, undone;
shift(done, undone);
shift(done, undone);
assert((undone == vector<string>{"c", "b"}));
shift(undone, done);
assert((done == vector<string>{"a", "b"}));`, why: "Undo and redo both take the **newest** step. `front()` copies the oldest one, and then `pop_back()` destroys the newest, which is lost for good." },
      { t: "num", d: 2, q: "Rocks: positive moves right, negative left, the smaller one breaks, equal ones both break. What is printed?", code: `vector<int> st;
for (int r : {5, 8, -6, -8, 3}) {
    bool alive = true;
    while (alive && r < 0 && !st.empty() && st.back() > 0) {
        alive = st.back() < -r;
        if (st.back() <= -r) st.pop_back();
    }
    if (alive) st.push_back(r);
}
cout << accumulate(st.begin(), st.end(), 0);`, a: 8, run: true, why: "8 breaks the -6. Then -8 meets 8 and both vanish. 5 and 3 both move right and never meet, so 5 + 3 = 8." },
      { t: "multi", d: 2, q: "Rocks move at equal speed, positive to the right, negative to the left. Which rows have no collision? Pick all.", o: ["{-3, 5}", "{4, 6, 9}", "{5, -3}", "{-1, 2, -2}"], n: 2, why: "Two rocks meet only if a right-mover stands to the left of a left-mover. In {-3, 5} they drift apart." },
      { t: "num", d: 3, q: "Browser history is one `vector` with an index. You have 6 pages, stand at index 2, and visit a new page. How many pages are in the vector now?", a: 4, why: "Pages 0 to 2 stay, everything after index 2 is cut off, and the new page is added: 3 + 1 = 4." },
      { t: "mcq", d: 3, q: "One rock can destroy many others. How long does the stack simulation take for n rocks?", o: ["O(n), a rock that is popped never returns", "O(n²), each rock may scan the whole stack", "O(n log n), the stack stays sorted", "O(1), only the top rock is ever checked"], why: "Each rock is pushed at most once and popped at most once, so all the fights together are O(n)." },
    ],
    code: { title: "The Forgetful Scribe", level: "Medium",
      prompt: "A scribe follows a list of commands. Each command is a pair of strings, a name and a value:\n\n- `{\"type\", text}` adds `text` at the end of the page. This is one step.\n- `{\"undo\", k}` undoes the last `k` steps, or all of them if there are fewer.\n- `{\"redo\", k}` redoes up to `k` undone steps, most recently undone first.\n\nThe number `k` comes as text, such as `\"2\"`. `stoi(\"2\")` turns it into an `int`.\n\nTyping something new makes everything that was undone impossible to redo. Return the text on the page at the end.",
      sig: "string scribe(const vector<pair<string, string>>& ops)",
      tests: [{ args: [[["type", "du"], ["type", "ck"], ["undo", "1"]]], out: "du" }, { args: [[["type", "a"], ["type", "b"], ["type", "c"], ["undo", "2"], ["redo", "1"]]], out: "ab" }, { args: [[["type", "pond"], ["undo", "1"], ["type", "lake"], ["redo", "1"]]], out: "lake" }, { args: [[]], out: "" }, { args: [[["undo", "3"], ["redo", "2"]]], out: "" }, { args: [[["type", "x"], ["undo", "5"], ["redo", "5"]]], out: "x" }, { args: [[["type", "a"], ["type", "b"], ["type", "c"], ["undo", "3"], ["redo", "1"], ["type", "z"], ["redo", "9"]]], out: "az" }, { args: [[["type", "one "], ["type", "two "], ["undo", "0"], ["undo", "1"], ["undo", "1"], ["redo", "2"]]], out: "one two " }, { args: [[["type", "q"], ["undo", "1"], ["undo", "1"], ["type", "r"], ["type", "s"], ["undo", "1"], ["redo", "1"], ["redo", "1"]]], out: "rs" }, { args: [[["type", "7"], ["type", "undo"], ["undo", "1"]]], out: "7" }],
      hints: ["Do not store the whole page after every command. Store the typed pieces.", "Keep a `vector<string>` of pieces on the page and another one of undone pieces.", "undo k: up to k times, move the last piece of `done` to `undone`. redo k: the reverse. type: push the piece and `clear()` `undone`. Join `done` with `+=` at the end."],
      sol: `// move up to k steps from one history to the other
void shift(vector<string>& from, vector<string>& to,
           int k) {
    for (; k > 0 && !from.empty(); k--) {
        to.push_back(from.back());
        from.pop_back();
    }
}

string scribe(const vector<pair<string, string>>& ops) {
    vector<string> done, undone;
    for (const auto& [name, value] : ops) {
        if (name == "type") {
            done.push_back(value);
            undone.clear();      // the old future is gone
        } else if (name == "undo") {
            shift(done, undone, stoi(value));
        } else {
            shift(undone, done, stoi(value));
        }
    }
    string page;
    for (const string& piece : done) page += piece;
    return page;
}`,
      cx: { t: "O(steps moved + length of the text)", s: "O(length of the text)" } },
    side: [{ t: "Asteroid Collision", slug: "asteroid-collision", d: "Medium" }, { t: "Simplify Path", slug: "simplify-path", d: "Medium" }, { t: "Design Browser History", slug: "design-browser-history", d: "Medium" }],
  },

  { n: 40,
    goal: "Pick the right kind of stack or queue for every problem the tower throws at you.",
    bug: { name: "Stack Overflow", blurb: "A tower of unfinished calls. It keeps piling up work until something gives way." },
    lesson: [
      { h: "Newest first or oldest first?", p: "Ask which waiting item must be handled next.\n\n- The **newest**: `stack`. Brackets, undo, nested structure, paths with `..`, expressions.\n- The **oldest**: `queue`. Arrival order, taking turns, events that expire.\n- **Both ends**: `deque`.\n- You also need to read or clear everything in it: a `vector` used as a stack.\n\nIf you cannot say what is waiting, and for what, you are not ready to code yet.", key: "Name what is waiting and what it is waiting for. That picks the structure." },
      { h: "Nearest bigger, nearest smaller", p: "Words like *next warmer*, *how far until*, *visible from here* or *stays the minimum* point to a **monotonic stack**. Everyone waits until a value arrives that settles their case.\n\nIf the question concerns a **window** that moves, old items also expire, so you need the second door of a deque. In both cases each index enters once and leaves once: O(n)." },
      { h: "State that travels with the item", p: "Two ideas complete the kit:\n\n- **Store the answer next to the item.** A min stack keeps the minimum so far with every entry.\n- **Store the paused work.** At an opening bracket, push everything you need to resume (the total, the operator, the repeat count) and start fresh. At the closing bracket, pop it and combine.\n\nThe second idea is how nested calculations and nested text are decoded, and how function calls work.", key: "On the way in, save your state. On the way out, restore it and combine." },
      { h: "Three C++ habits", p: "Most crashes in this region come from the same few lines.\n\n- Ask `empty()` before every `top()`, `front()`, `back()` and pop. C++ does not check it for you.\n- Read first, remove second. The pops return nothing.\n- Know what your stack holds. If it holds **indices**, compare `a[st.top()]`. If it holds **values**, compare `st.top()`. Mixing them compiles without a word, because both are `int`.", key: "empty, then top, then pop. In that order, every time." },
    ],
    questions: [
      { t: "mcq", d: 1, q: "\"For each day, find the next warmer day.\" Which tool fits?", o: ["Monotonic stack", "Ring buffer", "Two-stack queue", "Redo stack"], why: "Each day waits until a warmer one arrives and settles it." },
      { t: "mcq", d: 1, q: "What does C++ promise when you call `top()` on an empty `stack<int>`?", o: ["Nothing at all, anything may happen", "It returns 0", "It returns the last item you popped", "The program stops with an error message"], why: "It is undefined behaviour: a crash, rubbish or a value that looks right are all possible. Check `!st.empty()` first." },
      { t: "num", d: 1, q: "Evaluate the postfix expression `4 7 2 - *`", a: 20, why: "7 - 2 = 5, then 4 * 5 = 20." },
      { t: "mcq", d: 1, q: "Requests must be served in the order they arrive. Which structure?", o: ["Queue", "Stack", "Min stack", "Monotonic stack"], why: "Oldest first is a queue." },
      { t: "mcq", d: 1, q: "What usually causes a stack overflow error?", o: ["Function calls nested too deeply", "A `vector` with too many items in it", "A loop that never comes to an end", "Popping from an empty stack"], why: "Every unfinished call sits on the call stack. A `vector` keeps its items elsewhere, and an endless loop hangs without piling up calls." },
      { t: "bug", d: 2, q: "Should give the next smaller value to the right, or -1. Which line is wrong?", code: `vector<int> nextSmaller(const vector<int>& a) {
    vector<int> ans(a.size(), -1), st;
    for (int i = 0; i < (int)a.size(); i++) {
        while (!st.empty() && a[st.back()] > a[i]) {
            ans[st.back()] = a[i];
            st.pop_back();
        }
        st.push_back(a[i]);
    }
    return ans;
}`, line: 8, fix: `        st.push_back(i);`, check: `assert((nextSmaller({4, 8, 5, 2}) == vector<int>{2, 5, 2, -1}));
assert((nextSmaller({1, 2}) == vector<int>{-1, -1}));`, why: "The loop reads `a[st.back()]` and writes `ans[st.back()]`, so the stack must hold indices, not values." },
      { t: "out", d: 2, q: "What does this print?", code: `deque<int> d = {1, 2, 3};
d.push_front(d.back());
d.pop_back();
int sum = d[0] + d[1];
d.pop_front();
d.pop_front();
d.push_back(sum);
cout << d[0] << " " << d[1];`, o: ["2 4", "3 3", "1 5", "4 2"], why: "First 3 moves to the front: 3, 1, 2. Then 3 and 1 leave at the front and their sum, 4, joins at the back." },
      { t: "order", d: 2, q: "Rebuild it: for each value, find the nearest **higher** value to its left, or -1.", lines: ["vector<int> higherLeft(const vector<int>& a) {", "    vector<int> st, out;", "    for (int x : a) {", "        while (!st.empty() && st.back() <= x) st.pop_back();", "        out.push_back(st.empty() ? -1 : st.back());", "        st.push_back(x); }", "    return out;", "}"], check: `assert((higherLeft({5, 2, 4, 4, 9}) == vector<int>{-1, 5, 5, 5, -1}));
assert((higherLeft({3, 1, 2}) == vector<int>{-1, 3, 3}));`, why: "Remove everything that is not higher, read the answer, and only then add x. Otherwise x would find itself." },
      { t: "num", d: 2, q: "You check `{[]([])}` with a stack of openers. What is the largest number of items on it?", a: 3, why: "The deepest moment is inside the last square pair: `{`, `(` and `[` are open together." },
      { t: "multi", d: 2, q: "Which operations take O(1) time? Pick all.", o: ["`pop_front()` on a `deque`", "`top()` on a `stack`", "Reading the minimum of a min stack", "`v.erase(v.begin())` on a long `vector`", "Finding a value inside a `deque`"], n: 3, why: "Erasing at the front of a `vector` shifts every remaining item. Searching a deque looks at the items one by one." },
      { t: "mcq", d: 2, q: "Two-stack queue: push 1, push 2, pop, push 3, pop. What is in the outbox now?", o: ["Nothing", "3", "2", "2 and 3"], why: "The first pop pours 2 and 1 across and removes 1. The second pop removes 2. The 3 is still in the inbox." },
      { t: "out", d: 3, q: "What does this print?", code: `string smallest(const string& num, int k) {
    string st;
    for (char d : num) {
        for (; k > 0 && !st.empty() && st.back() > d; k--)
            st.pop_back();
        st.push_back(d);
    }
    return st.substr(0, st.size() - k);
}
cout << smallest("52413", 2);`, o: ["213", "241", "123", "413"], why: "It deletes 2 digits so that the number is as small as possible. 2 pushes out 5, then 1 pushes out 4." },
      { t: "mcq", d: 3, q: "Largest rectangle: a bar of height 5 is popped at i = 8 and the new top is index 3. Which area is checked?", o: ["20", "25", "40", "15"], why: "The bar spans indices 4 to 7, so the width is 8 - 3 - 1 = 4 and the area is 5 * 4." },
      { t: "bug", d: 3, q: "`3[a]` means aaa, and brackets can nest. This should count the letters of the full text. Which line is wrong?", code: `int fullLength(const string& s) {
    stack<int> st; st.push(1);    // copies of each letter
    int len = 0, k = 0;
    for (char c : s) {
        if (c == '[') { st.push(st.top() * k); k = 0; }
        else if (c == ']') st.pop();
        else if (isdigit(c)) k = c - '0';
        else len += st.top();
    }
    return len;
}`, line: 7, fix: `        else if (isdigit(c)) k = k * 10 + (c - '0');`, check: `assert(fullLength("12[a]") == 12);
assert(fullLength("a2[b3[c]]d") == 10);`, why: "It works for one digit. In `12[a]` the 2 overwrites the 1, so counts of 10 or more go wrong." },
      { t: "mcq", d: 3, q: "Window maximum with a deque, n = 1,000,000 and k = 1,000. How many pushes and pops, roughly?", o: ["At most 2 million", "About 10 million", "About 500 million", "About 1 billion"], why: "Each index is added once and removed at most once, whatever k is. Scanning each window would take about a billion steps." },
      { t: "num", d: 3, q: "Next warmer day: the waiting temperatures are 30, 25, 25, 20 from bottom to top. A 25 arrives. How many are popped?", a: 1, why: "Only 20 is strictly colder than 25. The equal 25s keep waiting." },
    ],
    code: { title: "The Toppling Ledger", level: "Hard",
      prompt: "The tower keeps its accounts as one long expression. Evaluate the string `s` and return the result.\n\n`s` holds whole numbers (zero or more, possibly several digits), `+`, `-`, `*`, round brackets nested to any depth, and spaces. Brackets go first, then `*`, then `+` and `-` from left to right.\n\nThe expression is always valid. A minus sign always stands between two values, never in front of one. Every value along the way fits in a `long long`.\n\nUp to 2,500,000 characters.",
      sig: "long long settleLedger(const string& s)",
      tests: [{ args: ["2 * (3 + 4)"], out: 14 }, { args: ["10 - (2 + 3) * 2"], out: 0 }, { args: ["((7))"], out: 7 }, { args: ["42"], out: 42 }, { args: ["1 + 2 * 3 - 4"], out: 3 }, { args: ["(1 + 2) * (3 + 4) * 2"], out: 42 }, { args: ["8 - (3 - (2 - 5))"], out: 2 }, { args: ["2 * (1 - (4 - 2 * (6 - 3))) + 1"], out: 7 }, { args: ["100 * (2 - 2) - 5"], out: -5 }, { args: ["12 - 3 * (2 + 2) * 1 - (0)"], out: 0 }, { args: ["3*(2+(1+(4-2))*5)"], out: 51 }, { args: ["100000 * (100000 - 1) - 7"], out: 9999899993 }],
      perf: { make: () => { let s = "1"; for (let i = 0; i < 200000; i++) s += i % 2 ? " - 2 * (3 - 1)" : " + (7 - 3)"; return [s]; }, out: 1, note: "About 2,400,000 characters. Replacing the innermost bracket again and again rebuilds the string too often.",
        slow: `// no brackets here; a value may already be negative
long long flat(const string& s) {
    long long total = 0, term = 0;
    char op = '+';
    size_t i = 0;
    while (i < s.size()) {
        char* end;
        long long v = strtoll(s.c_str() + i, &end, 10);
        i = end - s.c_str();
        if (op == '*') term *= v;
        else { total += term; term = op == '+' ? v : -v; }
        while (i < s.size() && s[i] == ' ') i++;
        if (i < s.size()) op = s[i++];
    }
    return total + term;
}
long long settleLedger(const string& s) {
    string t = s;
    size_t open;
    while ((open = t.rfind('(')) != string::npos) {
        size_t close = t.find(')', open);
        string in = t.substr(open + 1, close - open - 1);
        t = t.substr(0, open) + to_string(flat(in))
            + t.substr(close + 1);
    }
    return flat(t);
}` },
      hints: ["Without brackets you did this already: a running total plus the newest term, which `*` may still change.", "At `(`, save the total, the newest term and the pending operator on a stack, and start again from zero. At `)`, the finished value is just another number. A small `struct` keeps the three together.", "Keep total, term, op. A new value v: if op is `*` then term *= v, else total += term and term = v or -v. At `(` push {total, term, op}. At `)` compute v = total + term, restore the saved state, then apply v."],
      sol: `struct State {
    long long total = 0, term = 0;  // * may change term
    char op = '+';
    void apply(long long v) {
        if (op == '*') { term *= v; return; }
        total += term;            // the old term is final
        term = op == '+' ? v : -v;
    }
};

long long settleLedger(const string& s) {
    stack<State> saved;             // paused calculations
    State now;
    int n = s.size();
    for (int i = 0; i < n; i++) {
        char c = s[i];
        if (isdigit(c)) {
            long long v = c - '0';
            while (i + 1 < n && isdigit(s[i + 1]))
                v = v * 10 + (s[++i] - '0');
            now.apply(v);
        } else if (c == '(') {
            saved.push(now);
            now = State();          // start fresh
        } else if (c == ')') {
            long long v = now.total + now.term;
            now = saved.top();
            saved.pop();
            now.apply(v);           // just another number
        } else if (c != ' ') {
            now.op = c;
        }
    }
    return now.total + now.term;
}`,
      cx: { t: "O(n)", s: "O(depth of nesting)" } },
    side: [{ t: "Remove K Digits", slug: "remove-k-digits", d: "Medium" }, { t: "Decode String", slug: "decode-string", d: "Medium" }, { t: "Maximal Rectangle", slug: "maximal-rectangle", d: "Hard" }],
  },
]);
