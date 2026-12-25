/* Region 6: Echo Grotto. Recursion and backtracking, levels 51-60. */
Q.levels(6, [
  { n: 51,
    goal: "Solve a problem by trusting a smaller version of itself, and stop at the base case.",
    bug: { name: "Bottomless Beetle", blurb: "Calls itself for ever, because nobody told it when to stop." },
    lesson: [
      { h: "The cave answers with a smaller question", p: "Shout into the grotto and the echo comes back a little weaker. Recursion works like that. A function solves its problem by calling **itself** on a smaller one.\n\nHow many logs are in this row? One, plus the number of logs in the rest. How many are in the rest? One, plus the number in *its* rest. The question stays the same and only gets smaller." },
      { h: "Two parts, always", p: "Every recursive function has:\n\n- a **base case**: an input so small that you know the answer at once\n- a **recursive case**: make the problem smaller, call yourself, and combine", key: "Base case first, then a call on something strictly smaller.", code: `int total(int n) {            // 1 + 2 + ... + n
    if (n == 0) return 0;     // base case
    return n + total(n - 1);  // smaller, then combine
}
cout << total(4);             // 4 + 3 + 2 + 1 + 0`, out: "10" },
      { h: "The leap of faith", p: "Do not try to follow every call in your head. Assume the smaller call already gives the right answer. Then only one question is left: **how do I get my answer from it?**\n\nFor `total(n)`: someone hands me the sum up to n - 1. I add n. Done.\n\nThis works because the base case is right, and each step is right if the one below it is. That is a proof, not a trick.", key: "Trust the smaller call. Only think about the one step on top of it." },
      { h: "Every call must get closer", p: "A base case alone is not enough. Each call has to move **towards** it, on every possible input. `total(-1)` calls -2, then -3, and never meets 0. Steps of 2 can jump right over a base case of 0.\n\nC++ does not count your calls. They pile up until the memory for them is full, and the program crashes: a **stack overflow**. So ask: which inputs are allowed, and does each of them end at a base case?", code: `bool isEven(int n) {           // n >= 0
    if (n == 0) return true;
    if (n == 1) return false;  // steps of 2 need both
    return isEven(n - 2);
}
cout << isEven(10) << " " << isEven(7);   // true, false`, out: "1 0" },
      { h: "Euclid's gcd", p: "The **greatest common divisor** of 48 and 36 is 12, the largest number that divides both. Euclid wrote down how to find it 2,300 years ago: `a` and `b` have the same common divisors as `b` and `a % b`. So ask the smaller question.\n\nThe remainder is always less than `b`, so every call gets closer to `b == 0`. And after two calls the larger number has shrunk to less than half: O(log n) calls, even for huge numbers.\n\nThe library has it too: `gcd(a, b)`.", key: "gcd(a, b) = gcd(b, a % b), and gcd(a, 0) = a.", code: `int euclid(int a, int b) {
    if (b == 0) return a;     // everything divides 0
    return euclid(b, a % b);  // (48, 36) -> (36, 12)
}
cout << euclid(48, 36) << " " << gcd(48, 36);`, out: "12 12" },
    ],
    questions: [
      { t: "mcq", d: 1, q: "What does the base case do?", o: ["Answers the smallest input directly", "Makes the first call of the function", "Counts how many calls were made", "Calls the function on a larger input"], why: "It is the place where the calls stop, because the answer is known without another call." },
      { t: "mcq", d: 1, q: "`int f(int n) { return n + f(n - 1); }` has no base case. What do you usually get when you call it?", o: ["A crash, once the stack is full", "0, from the last call that is made", "An exception that you can catch", "An error from the compiler"], why: "Nothing ever stops the calls, so the stack overflows and the program dies. With `-Wall`, g++ warns you, but it still builds the program." },
      { t: "num", d: 1, q: "`fact(n)` returns 1 if n is 0, otherwise `n * fact(n - 1)`. What is `fact(4)` ?", a: 24, why: "4 * 3 * 2 * 1 * 1 = 24." },
      { t: "mcq", d: 1, q: "`total(n) = n + total(n - 1)`. Which base case makes `total(3)` equal 6?", o: ["total(0) = 0", "total(0) = 1", "total(1) = 0", "total(1) = 2"], why: "3 + 2 + 1 + 0 = 6. The others give 7, 5 and 7." },
      { t: "out", d: 2, q: "What does this print?", code: `string f(int n) {
    if (n == 0) return "";
    return f(n / 2) + to_string(n % 2);
}
cout << f(10);`, o: ["1010", "0101", "10", "101"], why: "The halves are 10, 5, 2, 1 with remainders 0, 1, 0, 1. The deepest call writes first, so you read them backwards: 10 in binary." },
      { t: "bug", d: 2, q: "Should compute x to the power n, for n >= 0. Which line is wrong?", code: `int power(int x, int n) {
    if (n == 0)
        return 0;
    return x * power(x, n - 1);
}`, line: 3, fix: `        return 1;`, check: `assert(power(2, 5) == 32);
assert(power(7, 0) == 1);`, why: "x to the power 0 is 1. A base case of 0 turns every product into 0." },
      { t: "order", d: 2, q: "Rebuild the sum of the digits of n, for n >= 0.", lines: ["int digitSum(int n) {", "    if (n < 10)", "        return n;", "    int rest = digitSum(n / 10);", "    return rest + n % 10;", "}"], check: `assert(digitSum(4072) == 13);
assert(digitSum(7) == 7);`, why: "One digit is its own sum. Otherwise trust the call on the shorter number and add the last digit." },
      { t: "mcq", d: 2, q: "`int g(int n) { return n == 0 ? 1 : g(n - 2); }` Which input never reaches the base case?", o: ["5", "8", "4", "0"], why: "5, 3, 1, -1, -3, ... jumps over 0. Even numbers land on it." },
      { t: "num", d: 3, q: "What number does this print?", code: `int ways(int n) {
    if (n < 0) return 0;
    if (n == 0) return 1;
    return ways(n - 1) + ways(n - 3);
}
cout << ways(6);`, a: 6, run: true, why: "It counts the ways to climb 6 steps by 1 or 3. For n = 0 to 6 the values are 1, 1, 1, 2, 3, 4, 6." },
      { t: "mcq", d: 3, q: "To move n discs from peg to peg: move n - 1 aside, move the largest, move n - 1 back on top. How many moves?", o: ["2 * moves(n - 1) + 1", "2 * (moves(n - 1) + 1)", "2 * moves(n - 1)", "moves(n - 1) + n"], why: "Two smaller towers are moved, plus one move for the largest disc. That gives 1, 3, 7, 15, ... = 2^n - 1." },
    ],
    code: { title: "The Restless Echo", level: "Warm-up",
      prompt: "An echo of strength `n` changes each time it hits a wall:\n\n- if `n` is even, the new strength is `n / 2`\n- if `n` is odd, the new strength is `3 * n + 1`\n\nIt dies away when the strength is **1**. Return how many times it hits a wall before that. `n` is at least 1, and an echo of strength 1 hits no wall.\n\nExample: 6 → 3 → 10 → 5 → 16 → 8 → 4 → 2 → 1 is 8 hits. Try it with recursion.\n\nOn the way the strength can climb past what an `int` can hold. That is why `n` is a `long long`.",
      sig: "int echoHits(long long n)",
      tests: [{ args: [6], out: 8 }, { args: [1], out: 0 }, { args: [8], out: 3 }, { args: [2], out: 1 }, { args: [3], out: 7 }, { args: [7], out: 16 }, { args: [27], out: 111 }, { args: [97], out: 118 }, { args: [1024], out: 10 }, { args: [837799], out: 524 }],
      hints: ["For which strength do you know the answer without any calculation?", "One hit leads to a new strength. If you knew the hits from there, what would you add?", "If n is 1, return 0. Otherwise return 1 plus the answer for n / 2 (even) or 3 * n + 1 (odd)."],
      sol: `int echoHits(long long n) {
    if (n == 1) return 0;             // the echo is gone
    if (n % 2 == 0) return 1 + echoHits(n / 2);
    return 1 + echoHits(3 * n + 1);
}`,
      cx: { t: "O(number of hits)", s: "O(number of hits), one call each" } },
    side: [{ t: "Power of Three", slug: "power-of-three", d: "Easy" }, { t: "Add Digits", slug: "add-digits", d: "Easy" }],
  },

  { n: 52,
    goal: "See the calls pile up and come back, and know what that pile costs.",
    bug: { name: "Diving Beetle", blurb: "Dives a million calls down without looking up. Segmentation fault: out of air." },
    lesson: [
      { h: "A pile of unfinished work", p: "When `f(3)` calls `f(2)`, it is not finished. It waits, with its own variables, until the answer comes back. Each waiting call is a **frame** on the **call stack**.\n\n`f(3)` waits for `f(2)`, which waits for `f(1)`. The newest call finishes first and hands its result to the one below. Last in, first out: the same stack you know from the Falls.\n\nParameters live in the frame as well. Only what a `&` parameter stands for, or a pointer points to, is shared by all calls.", key: "Every unfinished call keeps its own frame with its own variables." },
      { h: "Before the call, after the call", p: "Code **before** the recursive call runs on the way down. Code **after** it runs on the way back up, in the opposite order. Moving one line across the call can turn the output around.", code: `void dive(int n) {
    if (n == 0) return;
    cout << "down" << n << " ";   // on the way down
    dive(n - 1);
    cout << "up" << n << " ";     // on the way up
}
dive(3);`, out: "down3 down2 down1 up1 up2 up3", key: "Before the call: on the way down. After the call: on the way up, reversed." },
      { h: "The pile has a limit", p: "The stack is small: usually 8 MB on Linux and macOS, 1 MB on Windows. Even a tiny function needs about 50 bytes per call, so some ten thousand nested calls are fine and a million are not. Past the limit the program just **crashes**, often with the words *segmentation fault*. There is nothing to catch.\n\nFor your analysis: extra space = **depth** of the recursion times the size of a frame. A function that goes n deep uses O(n) space, even if it creates no vector at all." },
      { h: "Do it yourself with a stack", p: "Anything recursive can be written with a loop and your own stack. Push the work that is still to do, and pop the next piece. Your own stack is a `vector`. Its items live on the **heap**, where there is far more room than on the call stack.\n\nHere a nest holds eggs and further nests: a struct with a vector of itself.", code: `struct Nest { int eggs; vector<Nest> inner; };
int allEggs(const Nest& nest) {
    vector<const Nest*> todo = {&nest};
    int total = 0;
    while (!todo.empty()) {
        const Nest* cur = todo.back();
        todo.pop_back();
        total += cur->eggs;
        for (const Nest& x : cur->inner)
            todo.push_back(&x);     // work for later
    }
    return total;
}
Nest twig = {3, {}}, moss = {2, {twig}};
cout << allEggs({1, {moss, {4, {}}}});`, out: "10" },
    ],
    questions: [
      { t: "mcq", d: 1, q: "What does every call of a recursive function have for itself?", o: ["Its own local variables", "Its own global variables", "Its own copy of the program", "Its own processor thread"], why: "They live in the call's frame. That is why `n` can be 3 in one call and 2 in the next at the same time." },
      { t: "num", d: 1, q: "`f(n)` calls `f(n - 1)` and stops at n = 0. How many frames of f are on the stack at the deepest point of `f(5)` ?", a: 6, why: "f(5), f(4), f(3), f(2), f(1) and f(0) are all open at that moment." },
      { t: "mcq", d: 1, q: "Which call of a recursive function finishes first?", o: ["The deepest one", "The first one made", "They all end together", "The one with the largest input"], why: "The outer calls wait for it. The first call made is the last one to finish." },
      { t: "mcq", d: 1, q: "About how much memory does the call stack of a C++ program usually have?", o: ["A few megabytes", "A few kilobytes", "Many gigabytes", "All the memory that is free"], why: "8 MB is usual on Linux, 1 MB on Windows. Enough for ten thousand small frames, not for a million." },
      { t: "out", d: 2, q: "What does this print?", code: `string f(int n) {
    if (n == 0) return "";
    string s = to_string(n);
    return s + f(n - 1) + s;
}
cout << f(3);`, o: ["321123", "123321", "321", "332211"], why: "Each call wraps its digit around the result of the inner call. The numbers fall on the way down and rise on the way back." },
      { t: "bug", d: 2, q: "Should return the index of x, or -1 if it is missing. Which line is wrong?", code: `int where(const vector<int>& a, int x, int i = 0) {
    if (i == (int)a.size()) return -1;
    if (a[i] == x) return i;
    where(a, x, i + 1);
}`, line: 4, fix: `    return where(a, x, i + 1);`, check: `assert(where({4, 7, 9}, 9) == 2);
assert(where({4}, 5) == -1);
assert(where({4}, 4) == 0);`, why: "The deeper call finds the answer, but this call drops it and ends without a `return`: undefined behaviour. Every level must pass the result up. `-Wall` warns about it." },
      { t: "order", d: 2, q: "Rebuild it without recursion: write n > 0 in binary. Your own stack turns the digits round.", lines: ["string binary(int n) {", "    string out; stack<int> st;", "    for (; n > 0; n /= 2) st.push(n % 2);", "    for (; !st.empty(); st.pop())", "        out += to_string(st.top());", "    return out;", "}"], check: `assert(binary(10) == "1010");
assert(binary(1) == "1");
assert(binary(6) == "110");`, why: "The first loop is the way down, with one push per call. The second is the way back up: the digit pushed last comes out first." },
      { t: "mcq", d: 2, q: "A recursion goes n calls deep, and each frame holds a few numbers. How much extra space does it use?", o: ["O(n)", "O(1)", "O(log n)", "O(n * n)"], why: "All n frames are open at the deepest point. \"I did not create a vector\" does not make it O(1)." },
      { t: "out", d: 3, q: "What does this print?", code: `void f(int n) {
    if (n <= 0) return;
    f(n - 1);
    cout << n << " ";
    f(n - 2);
}
f(3);`, o: ["1 2 3 1", "3 2 1 1", "1 2 1 3", "1 1 2 3"], why: "f(3) first runs all of f(2), which prints 1 and 2. Then it prints 3, and at last f(1) prints 1." },
      { t: "mcq", d: 3, q: "You sum 1,000,000 numbers by splitting the range into two halves, again and again. How deep does the stack get?", o: ["About 20 frames", "About 1,000 frames", "About 500,000 frames", "About 1,000,000 frames"], why: "A million halved 20 times is about 1. There are about two million calls in total, but only one path of them is open at a time." },
    ],
    code: { title: "Weight of the Nest", level: "Easy",
      prompt: "The moths build nests inside nests, and they write each one down as text. `[` opens a nest and `]` closes it. The items in between are separated by commas. An item is either a number from **0 to 9** or a further nest. There are no spaces.\n\nA number counts **once for every nest around it**: directly in the outermost nest it counts once, one level deeper twice, and so on. Return the total.\n\nExample: `\"[4,[1,[2]],3]\"` gives 4 * 1 + 1 * 2 + 2 * 3 + 3 * 1 = 15.\n\nNests may be empty. Try it with recursion: one call reads one nest.",
      sig: "int nestWeight(const string& nest)",
      tests: [{ args: ["[4,[1,[2]],3]"], out: 15 }, { args: ["[1,2,3]"], out: 6 }, { args: ["[[1,1],2,[1,1]]"], out: 10 }, { args: ["[]"], out: 0 }, { args: ["[[[]],[]]"], out: 0 }, { args: ["[[[[5]]]]"], out: 20 }, { args: ["[9,[9,[9]]]"], out: 54 }, { args: ["[0,[0]]"], out: 0 }, { args: ["[[7],[[7]],7]"], out: 42 }, { args: ["[1,[4,[6]]]"], out: 27 }],
      hints: ["What does an inner call need to know that the outer one does not? Pass the depth along.", "All calls read the same text, so they must share one position: pass it as `int& i`. The depth is different for each call: pass it as a plain `int`.", "weigh(s, i, depth): skip the `[`. Until you see `]`: a `[` means add weigh(s, i, depth + 1), a digit adds digit * depth, a comma is skipped. At the end skip the `]`."],
      sol: `// reads the nest that begins at s[i], leaves i behind it
int weigh(const string& s, int& i, int depth) {
    int total = 0;
    i++;                                  // skip '['
    while (s[i] != ']') {
        if (s[i] == '[') {
            total += weigh(s, i, depth + 1);
        } else {
            if (s[i] != ',')
                total += (s[i] - '0') * depth;
            i++;                  // a digit or a comma
        }
    }
    i++;                                  // skip ']'
    return total;
}

int nestWeight(const string& nest) {
    int i = 0;
    return weigh(nest, i, 1);
}`,
      cx: { t: "O(n), one step per character", s: "O(deepest nesting)" } },
    side: [{ t: "Exclusive Time of Functions", slug: "exclusive-time-of-functions", d: "Medium" }, { t: "Flatten Nested List Iterator", slug: "flatten-nested-list-iterator", d: "Medium" }, { t: "Mini Parser", slug: "mini-parser", d: "Medium" }],
  },

  { n: 53,
    goal: "Shrink arrays and strings one end at a time, or by half, without copying them.",
    bug: { name: "Slice Mite", blurb: "Copies the whole rest of the vector at every call, only to say \"one item less\"." },
    lesson: [
      { h: "First item and the rest", p: "A list of items is either empty, or a first item followed by a smaller list. That sentence is already a recursive function: handle the empty list, then combine the first item with the answer for the rest.\n\nStrings work the same way: reverse the rest, then put the first letter at the end." },
      { h: "Pass an index, not a copy", p: "In C++ the expensive copies are easy to miss. `s.substr(1)` copies the rest of a string. And a parameter `vector<int> a` **without `&`** copies the whole vector at every call, even if you never change it. For n items that is n calls that copy up to n items each: O(n²) work for a simple sum.\n\nPass the vector by `const &` and an **index** that says where the rest begins.", key: "One missing & copies everything, at every call. Pass a reference and move an index.", code: `int slowSum(vector<int> a) {        // O(n^2): copies
    if (a.empty()) return 0;
    int last = a.back();
    a.pop_back();
    return last + slowSum(a);
}
int sum(const vector<int>& a, int i = 0) {    // O(n)
    if (i == (int)a.size()) return 0;
    return a[i] + sum(a, i + 1);
}
cout << slowSum({4, 7, 9}) << " " << sum({4, 7, 9});`, out: "20 20" },
      { h: "Shrink from both ends", p: "Some problems lose an item on each side. A string is a palindrome if its outer letters are equal **and** the inside is a palindrome. Two indices mark what is left. When they meet or cross, nothing is left to disagree.\n\n`&&` stops at the first `false`, so a mismatch ends the recursion at once.", code: `bool isPal(const string& s, int i, int j) {
    if (i >= j) return true;        // 0 or 1 letters left
    return s[i] == s[j] && isPal(s, i + 1, j - 1);
}
string s = "level";
cout << isPal(s, 0, (int)s.size() - 1);`, out: "1" },
      { h: "Halving beats stepping", p: "To get x¹⁶ you do not need 15 multiplications. Square x⁸, which is the square of x⁴, and so on: 4 steps. For an odd exponent, multiply by x once more.\n\nEach call halves n, so it takes O(log n) steps. But call **once** and reuse the result. If you call twice, both calls do the same work and you are back at O(n).", key: "Compute the half once, then square it.", code: `long long power(long long x, int n) {
    if (n == 0) return 1;
    long long half = power(x, n / 2);  // one call
    if (n % 2 == 0) return half * half;
    return half * half * x;
}
cout << power(3, 13);`, out: "1594323" },
      { h: "Large powers: stay small", p: "Powers grow fast. 2³¹ does not fit in an `int`, 2⁶³ not in a `long long`. So for large n a problem asks only for the remainder modulo some `m`. You may take `% m` after **every** multiplication; the final remainder stays the same.\n\nOne trap is left. Two remainders below a million fit in an `int`, but their product does not. Make one factor a `long long` **before** you multiply. `(long long)(a * a)` comes too late: `a * a` has already overflowed.", key: "Widen first, multiply second, then take the remainder.", code: `int a = 999999, m = 1000003;
long long square = (long long)a * a;
cout << square << " " << square % m;`, out: "999998000001 16" },
    ],
    questions: [
      { t: "mcq", d: 1, q: "You sum a vector recursively. What should the empty vector return?", o: ["0", "1", "-1", "The first item"], why: "Adding 0 changes nothing. An empty vector has no first item, and reading `a[0]` there is undefined behaviour." },
      { t: "num", d: 1, q: "You check `racecar` for a palindrome from both ends. How many pairs of letters are compared?", a: 3, why: "r-r, a-a, c-c. The e in the middle has no partner." },
      { t: "mcq", d: 1, q: "Why is it better to pass `const vector<int>& a` and an index than a shorter vector at each call?", o: ["No call has to copy the items", "The calls are not stacked any more", "The base case is not needed", "The function calls itself less often"], why: "The number of calls stays the same, but each one is O(1) and not O(n)." },
      { t: "mcq", d: 1, q: "You know the value of x⁸. How do you get x¹⁶ with one multiplication?", o: ["x⁸ * x⁸", "x⁸ * 2", "x⁸ * x²", "x⁸ * 8"], why: "Exponents add up when you multiply: 8 + 8 = 16. `x⁸ * x²` is only x¹⁰." },
      { t: "out", d: 2, q: "What does this print?", code: `string f(const string& s) {
    int n = s.size();
    if (n < 2) return s;
    return s[n - 1] + f(s.substr(1, n - 2)) + s[0];
}
cout << f("river");`, o: ["revir", "river", "rvier", "eivrr"], why: "The outer letters swap places, and the inside is handled the same way. The result is the reversed word." },
      { t: "bug", d: 2, q: "Should compute x to the power n with few multiplications. Which line is wrong?", code: `long long power(long long x, int n) {
    if (n == 0) return 1;
    long long half = power(x, n / 2);
    if (n % 2 == 1)
        return half * half + x;
    return half * half;
}`, line: 5, fix: `        return half * half * x;`, check: `assert(power(2, 5) == 32);
assert(power(3, 1) == 3);
assert(power(2, 10) == 1024);`, why: "For odd n one factor x is missing, and a missing factor is multiplied, not added." },
      { t: "order", d: 2, q: "Rebuild the largest item of a vector that is not empty.", lines: ["int largest(const vector<int>& a, int i = 0) {", "    if (i == (int)a.size() - 1)", "        return a[i];", "    int rest = largest(a, i + 1);", "    return max(a[i], rest);", "}"], check: `assert(largest({3, 9, 2}) == 9);
assert(largest({9, 3}) == 9);
assert(largest({-4}) == -4);`, why: "The last item alone is its own maximum. Otherwise it is this item or the largest of the rest." },
      { t: "num", d: 2, q: "How many multiplications does fast power need for n = 13? This counts them.", code: `int mults(int n) {
    if (n == 1) return 0;
    return 1 + n % 2 + mults(n / 2);
}
cout << mults(13);`, a: 5, run: true, why: "13 → 6 costs 2 (square and extra x), 6 → 3 costs 1, 3 → 1 costs 2. The simple way needs 12." },
      { t: "mcq", d: 3, q: "`int f(vector<int> a, int i)` returns 0 if i is the size of a, else `a[i] + f(a, i + 1)`. How long does it take for n items?", o: ["O(n * n), every call copies the vector", "O(n), there is one call per item", "O(n log n), the rest keeps shrinking", "O(2^n), every call starts another"], why: "There is no `&` on the vector, so each of the n calls gets its own copy of all n items. Counting the calls alone hides that cost." },
      { t: "mcq", d: 3, q: "For even n someone returns `power(x, n / 2) * power(x, n / 2)`. What is the running time now?", o: ["O(n), as the two calls cancel the halving", "O(log n), as n is still halved every time", "O(n * n), as every call starts two more", "O(1), as both halves give the same value"], why: "The depth is log n, but the calls double at each level: 1 + 2 + 4 + ... + n is about 2n." },
    ],
    code: { title: "Echo to the Power", level: "Easy",
      prompt: "An echo multiplies its strength by `x` at every wall. After `n` walls it is x to the power n, a number far too long to write down. So return only the **remainder** when it is divided by `m`.\n\nCompute x^n mod m. `0 <= x <= 1,000,000`, `0 <= n <= 1,000,000,000,000`, `1 <= m <= 1,000,000`.\n\nNote: x^0 is 1, also for x = 0, and the remainder after dividing by 1 is always 0.\n\nTake the remainder after every multiplication, so that the numbers stay small. Even then, the product of two of them does not fit in an `int`.",
      sig: "int echoPower(int x, long long n, int m)",
      tests: [{ args: [2, 10, 1000], out: 24 }, { args: [3, 5, 7], out: 5 }, { args: [5, 0, 13], out: 1 }, { args: [10, 6, 1], out: 0 }, { args: [0, 0, 5], out: 1 }, { args: [0, 7, 5], out: 0 }, { args: [7, 1, 5], out: 2 }, { args: [1000000, 3, 999983], out: 4913 }, { args: [2, 1000000, 999983], out: 262144 }, { args: [9, 0, 1], out: 0 }],
      perf: { make: () => [123456, 999999999999, 999983], out: 370539, note: "Almost a trillion walls. One multiplication per wall never ends.",
        slow: `int echoPower(int x, long long n, int m) {
    long long r = 1 % m;
    for (long long i = 0; i < n; i++) r = r * x % m;
    return r;
}` },
      hints: ["If you knew x^(n/2) mod m, how could you get x^n mod m?", "Halve n in each call: square the half, and multiply by x once more if n is odd. Keep the half in a `long long`.", "n = 0: return 1 % m. half = echoPower(x, n / 2, m). result = half * half % m. If n is odd, result = result * x % m."],
      sol: `int echoPower(int x, long long n, int m) {
    if (n == 0) return 1 % m;          // 0 when m is 1
    // long long: the products below reach 10^12
    long long half = echoPower(x, n / 2, m);
    long long result = half * half % m;
    if (n % 2 == 1) result = result * x % m;
    return result;
}`,
      cx: { t: "O(log n)", s: "O(log n)" } },
    side: [{ t: "Pow(x, n)", slug: "powx-n", d: "Medium" }, { t: "K-th Symbol in Grammar", slug: "k-th-symbol-in-grammar", d: "Medium" }, { t: "Find Kth Bit in Nth Binary String", slug: "find-kth-bit-in-nth-binary-string", d: "Medium" }],
  },

  { n: 54,
    goal: "Read the running time of a recursion off its tree of calls.",
    bug: { name: "Fibonacci Fruit Fly", blurb: "Answers the same question a million times and remembers none of the answers." },
    lesson: [
      { h: "Calls times work", p: "The cost of a recursion is simple to state: add up the work done **inside** each call, over **all** calls. So you need two facts: how many calls are there, and how much does one call do apart from calling itself?\n\nOne call per item with constant work: O(n). One call per item, each copying a vector: O(n²). The hard part is counting calls when a function calls itself more than once." },
      { h: "Draw the tree", p: "`fib(5)` calls `fib(4)` and `fib(3)`. Each of those calls two more. Drawn as a tree, the calls almost double at every level, and there are about n levels: exponential time. Look closely and you see `fib(3)`, `fib(2)` and `fib(1)` over and over again.\n\n`fib(20)` takes about 22 thousand calls, `fib(40)` about 330 million.", code: `int calls = 0;
int fib(int n) {
    calls++;
    if (n < 2) return n;
    return fib(n - 1) + fib(n - 2);    // two calls
}
int f = fib(20);
cout << f << " after " << calls << " calls";`, out: "6765 after 21891 calls", key: "b calls per step and depth d make up to b^d calls at the bottom." },
      { h: "Four shapes worth knowing", p: "- one call on n - 1, O(1) work: **O(n)**\n- one call on n / 2, O(1) work: **O(log n)**\n- two calls on n / 2, O(n) work: **O(n log n)**, as in merge sort\n- two calls on n - 1, O(1) work: **O(2^n)**\n\nTwo questions decide it. How often does it call itself? Does the input shrink by a **step** or by a **half**?", key: "Halving gives few levels. Branching with small steps explodes." },
      { h: "Space is depth, not count", p: "Naive `fib(40)` makes 330 million calls, but they are never all open together. A call finishes one branch before it starts the other. The stack holds only one path from the top to the bottom: O(n).\n\nTime counts the whole tree. Space counts its **depth**." },
      { h: "Remember what you know", p: "If the same question comes again and again, write the answer down. This is called **memoisation**. The questions here are the numbers 0 to n, so a `vector` is the simplest memo, filled with -1 for \"not known yet\". Each `fib(k)` is computed once, and the tree shrinks to a line: O(n) time and O(n) space.\n\nMind the `&`. Without it every call fills a copy of its own, and nothing is remembered. The Deep, at the end of the river, is built on this idea.", code: `long long fib(int n, vector<long long>& memo) {
    if (n < 2) return n;
    if (memo[n] == -1)                 // not known yet
        memo[n] = fib(n - 1, memo) + fib(n - 2, memo);
    return memo[n];
}
int n = 80;
vector<long long> memo(n + 1, -1);
cout << fib(n, memo);`, out: "23416728348467685", key: "All calls must share one memo: pass it by reference." },
    ],
    questions: [
      { t: "mcq", d: 1, q: "A function calls itself once with n - 1 and does constant work. How long does it take?", o: ["O(n)", "O(2^n)", "O(log n)", "O(n * n)"], why: "One call per value from n down to the base case." },
      { t: "mcq", d: 1, q: "A function calls itself once with n / 2 and does constant work. How long does it take?", o: ["O(log n)", "O(n)", "O(n log n)", "O(1)"], why: "You can halve n only about log n times before it reaches 1." },
      { t: "mcq", d: 1, q: "What does the **depth** of the call tree tell you?", o: ["How much stack space is used", "How many calls there are", "How large the result will be", "How many base cases exist"], why: "Only one path of calls is open at a time. The number of calls decides the time, not the space." },
      { t: "num", d: 1, q: "The first call is level 0. Every call above level 4 makes 2 more calls. How many calls are on level 4?", a: 16, why: "1, 2, 4, 8, 16: doubled four times." },
      { t: "num", d: 2, q: "How often is `fib` called in total?", code: `int calls = 0;
int fib(int n) {
    calls++;
    return n < 2 ? n : fib(n - 1) + fib(n - 2);
}
fib(6);
cout << calls;`, a: 25, run: true, why: "25 calls to compute the number 8. Only 7 different questions, fib(0) to fib(6), are asked." },
      { t: "mcq", d: 2, q: "Merge sort: two calls on halves, plus O(n) work to merge. What is the running time?", o: ["O(n log n)", "O(n * n)", "O(2^n)", "O(n)"], why: "Every level of the tree does O(n) work in total, and there are about log n levels." },
      { t: "bug", d: 2, q: "Should compute fib with a memo that all calls share. Which line is wrong?", code: `int fib(int n, vector<int> memo) {
    if (n < 2) return n;
    if (memo[n] != -1) return memo[n];
    int result = fib(n - 1, memo) + fib(n - 2, memo);
    memo[n] = result;
    return result;
}`, line: 1, fix: `int fib(int n, vector<int>& memo) {`, check: `vector<int> memo(11, -1);
assert(fib(10, memo) == 55);
assert(memo[10] == 55);
assert(memo[2] == 1);`, why: "The result is right, but without `&` every call writes into its own copy, which is thrown away when it returns. Nothing is remembered, and it stays slow." },
      { t: "multi", d: 2, q: "T(n) is the running time. Which of these are O(n)? Pick all.", o: ["T(n) = T(n - 1) + 1", "T(n) = 2 T(n / 2) + 1", "T(n) = 2 T(n - 1) + 1", "T(n) = T(n - 1) + n"], n: 2, why: "Two halves with constant work give 1 + 2 + 4 + ... + n calls, which is about 2n. The other two are O(2^n) and O(n²)." },
      { t: "mcq", d: 3, q: "Naive `fib(n)` makes exponentially many calls. How much stack space does it need?", o: ["O(n)", "O(2^n)", "O(1)", "O(log n)"], why: "The longest open chain is fib(n), fib(n - 1), ..., fib(1). The other calls come before or after, never at the same time." },
      { t: "mcq", d: 3, q: "Each call loops over its n items once, then makes **one** call on n / 2 items. What is the total time?", o: ["O(n)", "O(n log n)", "O(n * n)", "O(log n)"], why: "n + n/2 + n/4 + ... is less than 2n. It would be O(n log n) if both halves were visited." },
    ],
    code: { title: "How Many Echoes?", level: "Easy",
      prompt: "In the grotto every sound of strength `n >= 2` makes two new sounds: one of strength `n - 1` and one of strength `n - 2`. Sounds of strength 0 or 1 make no more.\n\nReturn how many sounds are heard **in total** after one sound of strength `n`, including the first one.\n\nExample: strength 3 makes 2 and 1, and the 2 makes 1 and 0. That is 5 sounds.\n\n`0 <= n <= 70`. The number itself gets huge, far too large for an `int`, so you cannot count the sounds one by one.",
      sig: "long long countEchoes(int n)",
      tests: [{ args: [3], out: 5 }, { args: [2], out: 3 }, { args: [5], out: 15 }, { args: [0], out: 1 }, { args: [1], out: 1 }, { args: [4], out: 9 }, { args: [10], out: 177 }, { args: [20], out: 21891 }, { args: [30], out: 2692537 }],
      perf: { make: () => [70], out: 616123042340257, note: "Strength 70: over 600 trillion sounds. Remember the answers you already have.",
        slow: `long long countEchoes(int n) {
    if (n < 2) return 1;
    return 1 + countEchoes(n - 1) + countEchoes(n - 2);
}` },
      hints: ["Write the count for n in terms of the counts for n - 1 and n - 2.", "count(n) = 1 + count(n - 1) + count(n - 2). The same values are needed again and again.", "Write a helper with a `vector<long long>& memo` and store each count the first time you compute it. Or build the values from 0 upwards and keep only the last two."],
      sol: `// memo[k] is 0 as long as the count for k is unknown
long long echoes(int n, vector<long long>& memo) {
    if (n < 2) return 1;
    if (memo[n] == 0)
        memo[n] = 1 + echoes(n - 1, memo)
                    + echoes(n - 2, memo);
    return memo[n];
}

long long countEchoes(int n) {
    vector<long long> memo(n + 1, 0);
    return echoes(n, memo);
}`,
      cx: { t: "O(n)", s: "O(n)" } },
    side: [{ t: "Different Ways to Add Parentheses", slug: "different-ways-to-add-parentheses", d: "Medium" }, { t: "Pascal's Triangle II", slug: "pascals-triangle-ii", d: "Easy" }],
  },

  { n: 55,
    goal: "Build every subset with one yes-or-no decision per item, and undo each choice.",
    bug: { name: "Alias Aphid", blurb: "Saves the address of one path 32 times, then the path is emptied. Every answer turns out blank." },
    lesson: [
      { h: "Take it or leave it", p: "Three items lie on the shore: a, b, c. How many different bags can you pack? Decide item by item. Each one is either in or out, so every item doubles the number of bags: 2 * 2 * 2 = 8.\n\nThe set of all these bags is called the **power set**. For n items it has 2^n members, from the empty bag to the full one.", key: "n yes-or-no decisions make 2^n subsets." },
      { h: "Choose, explore, undo", p: "Walk through the decisions with recursion. One vector, `path`, holds the current bag. Put an item in, explore everything that follows, then take it **out** again and explore the other branch. This walk with undo is called **backtracking**.\n\n`go` is a lambda. `[&]` lets it use `a`, `path` and `res` directly. To call itself it needs a type with a name: `function<void(int)>`, a function that takes an int and returns nothing. `auto` does not work here. `function` costs a little at every call; a normal function with `&` parameters is faster.", code: `vector<vector<int>> subsets(const vector<int>& a) {
    vector<vector<int>> res;
    vector<int> path;
    function<void(int)> go = [&](int i) {
        if (i == (int)a.size()) {
            res.push_back(path);      // saves a copy
            return;
        }
        path.push_back(a[i]);         // choose: take it
        go(i + 1);                    // explore
        path.pop_back();              // undo
        go(i + 1);                    // leave it
    };
    go(0);
    return res;
}
cout << subsets({1, 2, 3}).size();`, out: "8", key: "Choose, explore, undo. After the undo the path is exactly as before." },
      { h: "One path, many copies", p: "There is only **one** `path`, and it keeps changing. `res.push_back(path)` stores a **copy** of it, a snapshot of this moment, and later changes do not touch it. The copy costs O(n), so listing all subsets takes O(n * 2^n).\n\nYou can also write `go` as a normal function. Then `path` and `res` are parameters, and both need `&`: `void go(int i, vector<int>& path, vector<vector<int>>& res)`. Without the `&` on `res`, your answers land in a copy that is thrown away, and the result stays empty.", key: "Share path and res by reference. Save path by value." },
      { h: "The loop version", p: "There is a second way to see it: from the current bag, which item do I add **next**? Only items after the last one, or you would get {a, b} and {b, a}. Now every point of the walk is a subset, not only the ends.", code: `vector<vector<int>> subsets(const vector<int>& a) {
    vector<vector<int>> res;
    vector<int> path;
    function<void(int)> go = [&](int start) {
        res.push_back(path);         // every point counts
        for (int i = start; i < (int)a.size(); i++) {
            path.push_back(a[i]);
            go(i + 1);                // only later items
            path.pop_back();
        }
    };
    go(0);
    return res;
}
for (const auto& bag : subsets({1, 2, 3})) {
    cout << "{";
    for (int x : bag) cout << x;
    cout << "} ";
}`, out: "{} {1} {12} {123} {13} {2} {23} {3}" },
      { h: "When items repeat", p: "With `{1, 2, 2}` the bag {1, 2} appears twice, once for each 2. Sort first, so that equal items are neighbours. Then in the loop version skip an item that equals the one before it **at the same level**:\n\n`if (i > start && a[i] == a[i - 1]) continue;`\n\nThe part `i > start` matters. It still allows {2, 2}, where the second 2 is taken one level deeper. And it stands first, so that `a[i - 1]` is never read at i = 0." },
    ],
    questions: [
      { t: "num", d: 1, q: "How many subsets does a set of 5 items have? Count the empty one too.", a: 32, why: "Two choices for each of 5 items: 2 * 2 * 2 * 2 * 2 = 32." },
      { t: "mcq", d: 1, q: "`path` is a vector. What does `res.push_back(path)` put into `res` ?", o: ["A copy of path as it is now", "A reference that follows path", "The address of path", "Only the last item of path"], why: "Containers store values. The copy keeps the moment, and later changes to `path` do not touch it." },
      { t: "mcq", d: 1, q: "Which of these is a subset of {1, 2, 3} ?", o: ["The empty set", "{1, 4}", "{0}", "{1, 2, 3, 4}"], why: "A subset may leave out everything, but it may not contain anything new." },
      { t: "mcq", d: 1, q: "What is `path.pop_back()` after the recursive call for?", o: ["It undoes the choice made before the call", "It saves the finished subset in the result", "It ends the recursion for this branch", "It removes the item that was chosen first"], why: "Afterwards the path is as it was before the choice, so the next branch starts clean." },
      { t: "out", d: 2, q: "Here `path` is passed by value, so no undo is needed. What does this print?", code: `vector<string> out;
void go(string s, int i, string path) {
    if (i == 3) { out.push_back(path); return; }
    go(s, i + 1, path + s[i]);
    go(s, i + 1, path);
}
go("xyz", 0, "");
cout << out[1] << " " << out[6];`, o: ["xy z", "x yz", "xz y", "xy yz"], why: "Taking comes first, so the order is xyz, xy, xz, x, yz, y, z and the empty one." },
      { t: "bug", d: 2, q: "Should put every subset of a into out exactly once. Which line is wrong?", code: `vector<string> out;
void go(const string& a, int start, string& path) {
    out.push_back(path);
    for (int i = start; i < (int)a.size(); i++) {
        path.push_back(a[i]);
        go(a, start + 1, path);
        path.pop_back();
    }
}`, line: 6, fix: `        go(a, i + 1, path);`, check: `string path;
go("123", 0, path);
assert((out == vector<string>{"", "1", "12", "123", "13", "2", "23", "3"}));`, why: "The next item must come after the one just taken, at index i. With `start + 1` the same item can be taken twice." },
      { t: "order", d: 2, q: "Rebuild the version without recursion: every new letter doubles the list of subsets.", lines: ["vector<string> subsets(const string& a) {", "    vector<string> out = {\"\"};", "    for (char c : a)", "        for (int i = out.size() - 1; i >= 0; i--)", "            out.push_back(out[i] + c);", "    return out;", "}"], check: `vector<string> r = subsets("ab");
sort(r.begin(), r.end());
assert((r == vector<string>{"", "a", "ab", "b"}));
assert(subsets("abcd").size() == 16);`, why: "Begin with the empty set. Every subset so far appears again with c added. Counting down is safe: `i < out.size()` would chase a list that keeps growing." },
      { t: "mcq", d: 2, q: "You list all subsets of n items and copy each one. Which bound fits best?", o: ["O(n * 2^n)", "O(n * n)", "O(n log n)", "O(2 * n)"], why: "There are 2^n subsets, and a copy takes up to n steps." },
      { t: "num", d: 3, q: "How many **different** bags can you pack from `{2, 2, 2, 5}` ? Bags with the same numbers are equal, and the empty bag counts.", a: 8, why: "Take none, one, two or three 2s (4 choices) and the 5 or not (2 choices): 4 * 2 = 8." },
      { t: "mcq", d: 3, q: "`a` is sorted and has repeats. In `for (int i = start; i < n; i++)`, which test skips repeated subsets correctly?", o: ["i > start && a[i] == a[i - 1]", "i > 0 && a[i] == a[i - 1]", "i > start && a[i] == a[start]", "i < n - 1 && a[i] == a[start]"], why: "Skip a value only if it was already tried at this level. With `i > 0` you would also lose bags such as {2, 2}." },
    ],
    code: { title: "Packing Light", level: "Medium",
      prompt: "The duck packs for the cave. `w` holds the weights of its things, all **different** and all at least 1. It can carry at most `limit`.\n\nReturn every selection whose total weight is **at most** `limit`, including the empty one. The order of the selections, and the order inside each one, does not matter.\n\nExample: `{2, 3, 6}` with `limit = 6` gives `{}`, `{2}`, `{3}`, `{6}` and `{2, 3}`.\n\nUp to 30 things. If a selection is already too heavy, adding more cannot help.",
      sig: "vector<vector<int>> packLight(const vector<int>& w, int limit)", cmp: "sets",
      tests: [{ args: [[2, 3, 6], 6], out: [[], [2], [3], [6], [2, 3]] }, { args: [[1, 2], 10], out: [[], [1], [2], [1, 2]] }, { args: [[5, 7], 4], out: [[]] }, { args: [[], 3], out: [[]] }, { args: [[4], 4], out: [[], [4]] }, { args: [[1, 2, 3], 0], out: [[]] }, { args: [[4, 1, 3, 2], 4], out: [[], [4], [1], [3], [2], [1, 3], [1, 2]] }, { args: [[1, 2, 4], 7], out: [[], [1], [2], [4], [1, 2], [1, 4], [2, 4], [1, 2, 4]] }, { args: [[10, 20, 30], 30], out: [[], [10], [20], [30], [10, 20]] }],
      perf: { make: () => { const a = []; for (let i = 0; i < 30; i++) a.push(100 + i); return [a, 250]; }, hash: "16j71f80ilo", note: "30 things, but at most two fit. Building all billion selections first will not work.",
        slow: `vector<vector<int>> packLight(const vector<int>& w,
                              int limit) {
    int n = w.size();
    vector<vector<int>> res;
    vector<int> path;
    function<void(int)> go = [&](int i) {
        if (i == n) {
            int sum = 0;
            for (int x : path) sum += x;
            if (sum <= limit) res.push_back(path);
            return;
        }
        path.push_back(w[i]);
        go(i + 1);
        path.pop_back();
        go(i + 1);
    };
    go(0);
    return res;
}` },
      hints: ["Use the loop version of subsets: every point of the walk is a selection.", "Keep track of the weight that is still free. When is it pointless to go deeper?", "go(start, left): save the path. For i from start on: if w[i] <= left, push it, call go(i + 1, left - w[i]), then pop it."],
      sol: `vector<vector<int>> packLight(const vector<int>& w,
                              int limit) {
    int n = w.size();
    vector<vector<int>> res;
    vector<int> path;
    // left: how much the duck can still carry
    function<void(int, int)> go;
    go = [&](int start, int left) {
        res.push_back(path);
        for (int i = start; i < n; i++) {
            if (w[i] > left) continue;    // too heavy
            path.push_back(w[i]);
            go(i + 1, left - w[i]);
            path.pop_back();
        }
    };
    go(0, limit);
    return res;
}`,
      cx: { t: "O(n * 2^n) at worst", s: "O(n) besides the result" } },
    side: [{ t: "Subsets", slug: "subsets", d: "Medium" }, { t: "Subsets II", slug: "subsets-ii", d: "Medium" }, { t: "Letter Case Permutation", slug: "letter-case-permutation", d: "Medium" }],
  },

  { n: 56,
    goal: "List every order of a set of items, and skip the orders that look the same.",
    bug: { name: "Factorial Flea", blurb: "Jumps through every order there is. Lively with 8 items, exhausted for days with 15." },
    lesson: [
      { h: "How many orders?", p: "Four ducks line up. For the first place you have 4 choices, for the second 3, then 2, then 1: 4 * 3 * 2 * 1 = 24 orders. That product is written 4! and called **four factorial**.\n\nIt grows faster than 2^n. 10! is 3.6 million, 13! is already 6 billion and no longer fits in an `int`. Listing all orders is only possible for small n, and problems that ask for it keep n small." },
      { h: "Fill the places one by one", p: "At every place, try each item that is **not used yet**. The pattern is the one you know from subsets: choose, explore, undo. The difference is that the loop starts at 0 every time, because an earlier item may well come later.", code: `vector<vector<int>> perms(const vector<int>& a) {
    vector<vector<int>> res;
    vector<int> path;
    vector<bool> used(a.size(), false);
    function<void()> go = [&]() {
        if (path.size() == a.size()) {
            res.push_back(path);
            return;
        }
        for (int i = 0; i < (int)a.size(); i++) {
            if (used[i]) continue;
            used[i] = true;             // choose
            path.push_back(a[i]);
            go();                       // explore
            path.pop_back();            // undo both marks
            used[i] = false;
        }
    };
    go();
    return res;
}
cout << perms({1, 2, 3, 4}).size();`, out: "24", key: "Subsets: loop from start. Permutations: loop from 0 and skip used items." },
      { h: "Swapping in place", p: "There is a version without `path` and `used`. Places 0 to i - 1 are fixed. Swap each remaining item into place i, go on with i + 1, and swap back. The loop starts at `i` itself, because an item may stay where it is.", code: `void go(vector<int>& a, int i, vector<vector<int>>& res) {
    if (i == (int)a.size()) {
        res.push_back(a);
        return;
    }
    for (int j = i; j < (int)a.size(); j++) {
        swap(a[i], a[j]);
        go(a, i + 1, res);
        swap(a[i], a[j]);               // swap back
    }
}
vector<int> a = {5, 6, 7};
vector<vector<int>> res;
go(a, 0, res);
cout << res.size() << ", first item again: " << a[0];`, out: "6, first item again: 5" },
      { h: "Equal items", p: "`{2, 2, 7}` has 3! = 6 orders of positions, but only 3 of them look different. Do not build all six and filter. Avoid the repeats: **never put the same value into the same place twice**.\n\nOne easy way is to count how many copies of each value are left, and to loop over the distinct values. A value with 0 copies left is skipped.", key: "Try each distinct value at most once per place." },
      { h: "The next one in order", p: "Sometimes you need only the **next** order, as if all of them stood in an alphabetical list (**lexicographic** order). From the right, find the first item that is smaller than its right neighbour. Swap it with the smallest larger item to its right. Then reverse everything after it.\n\nFor 1 2 5 4 3: raise the 2. Swap it with 3 to get 1 3 5 4 2, then reverse the tail: 1 3 2 4 5. That is O(n).\n\nC++ has it built in: `next_permutation`. It returns `false` after the last order. Sort first, and you see every different order once.", code: `string s = "noon";
sort(s.begin(), s.end());
do {
    cout << s << " ";
} while (next_permutation(s.begin(), s.end()));`, out: "nnoo nono noon onno onon oonn" },
    ],
    questions: [
      { t: "num", d: 1, q: "In how many different orders can 5 different ducks swim in a line?", a: 120, why: "5 * 4 * 3 * 2 * 1 = 120." },
      { t: "mcq", d: 1, q: "What does the vector `used` record?", o: ["Which items are in the path now", "How often each item was printed", "Which orders are finished already", "The order in which items arrived"], why: "It says which items may still be chosen. Undoing a choice also clears its mark." },
      { t: "mcq", d: 1, q: "For which of these does the order of the items matter?", o: ["Permutations only", "Subsets only", "Subsets and permutations", "Neither of the two"], why: "{a, b} and {b, a} are the same subset, but ab and ba are two different permutations." },
      { t: "mcq", d: 1, q: "When is the path a finished permutation?", o: ["When it holds as many items as the input", "When its last item is the largest one", "When every mark in used has been cleared", "When it is sorted in ascending order"], why: "Every item has found its place, so there is nothing left to choose." },
      { t: "out", d: 2, q: "What does this print?", code: `vector<string> out;
void go(string path, string s) {
    if (s.empty()) out.push_back(path);
    for (int i = 0; i < (int)s.size(); i++)
        go(path + s[i], s.substr(0, i) + s.substr(i + 1));
}
go("", "abc");
cout << out[2] << " " << out[3];`, o: ["bac bca", "acb bac", "bca cab", "bac cab"], why: "The orders come out alphabetically: abc, acb, bac, bca, cab, cba. Indices 2 and 3 are the two that start with b." },
      { t: "bug", d: 2, q: "Should put every permutation of a into out. Which line is wrong?", code: `void perms(string& a, int i, vector<string>& out) {
    if (i == (int)a.size()) out.push_back(a);
    for (int j = i + 1; j < (int)a.size(); j++) {
        swap(a[i], a[j]);
        perms(a, i + 1, out);
        swap(a[i], a[j]);
    }
}`, line: 3, fix: `    for (int j = i; j < (int)a.size(); j++) {`, check: `string a = "123";
vector<string> out;
perms(a, 0, out);
sort(out.begin(), out.end());
assert((out == vector<string>{"123", "132", "213", "231", "312", "321"}));`, why: "An item may stay in its place, so j must start at i. As written, the last place has nothing to try and no order is ever finished." },
      { t: "order", d: 2, q: "Rebuild it: take the last letter off, list all orders of the others, and put it into every gap.", lines: ["vector<string> perms(string s) {", "    if (s.size() < 2) return {s};", "    vector<string> r; char c = s.back(); s.pop_back();", "    for (const string& p : perms(s))", "        for (int i = 0; i <= (int)p.size(); i++)", "            r.push_back(p.substr(0, i) + c + p.substr(i));", "    return r;", "}"], check: `vector<string> r = perms("123");
sort(r.begin(), r.end());
assert((r == vector<string>{"123", "132", "213", "231", "312", "321"}));
assert((perms("a") == vector<string>{"a"}));
assert(perms("").size() == 1);`, why: "A single letter has exactly one order. p has size + 1 gaps, from before the first letter to after the last one, so the test is `<=`." },
      { t: "mcq", d: 2, q: "You list all orders of n items and copy each one. Which bound fits best?", o: ["O(n * n!)", "O(2^n)", "O(n * n)", "O(n * 2^n)"], why: "There are n! orders, and each copy costs n steps." },
      { t: "num", d: 3, q: "How many different words, sensible or not, can you make by rearranging all letters of KAYAK?", a: 30, why: "5! = 120 orders of positions. Swapping the two K or the two A changes nothing, so divide by 2 and by 2." },
      { t: "mcq", d: 3, q: "Which permutation comes right after 1 3 5 4 2 in lexicographic (alphabetical) order?", o: ["1 4 2 3 5", "1 4 5 3 2", "1 3 5 2 4", "1 5 2 3 4"], why: "The tail 5 4 2 is already at its largest, so 3 must be raised to 4. Then the tail 5 3 2 is reversed to its smallest order." },
    ],
    code: { title: "Duck Parade", level: "Medium",
      prompt: "Ducks in coloured scarves swim in a line. `scarves` is a string with one lowercase letter per duck. Ducks with the same letter look exactly alike.\n\nReturn every parade that **looks different**, as a vector of strings in alphabetical order.\n\nExample: `\"aba\"` gives `{\"aab\", \"aba\", \"baa\"}`.\n\nThe string has 1 to 12 letters, and there are never more than 5,000 different parades. Building all orders and removing repeats later is too slow.\n\n`next_permutation` could do it. Write the search yourself first: that is what an interview asks for.",
      sig: "vector<string> duckParades(const string& scarves)",
      tests: [{ args: ["aba"], out: ["aab", "aba", "baa"] }, { args: ["abc"], out: ["abc", "acb", "bac", "bca", "cab", "cba"] }, { args: ["zz"], out: ["zz"] }, { args: ["q"], out: ["q"] }, { args: ["ba"], out: ["ab", "ba"] }, { args: ["noon"], out: ["nnoo", "nono", "noon", "onno", "onon", "oonn"] }, { args: ["aaaab"], out: ["aaaab", "aaaba", "aabaa", "abaaa", "baaaa"] }, { args: ["ccba"], out: ["abcc", "acbc", "accb", "bacc", "bcac", "bcca", "cabc", "cacb", "cbac", "cbca", "ccab", "ccba"] }],
      perf: { make: () => ["aaaaaaaaaaab"], hash: "1zdq9uupjiv", note: "12 ducks, only 12 different parades. But 479 million orders if you treat equal ducks as different.",
        slow: `vector<string> duckParades(const string& s) {
    set<string> found;
    string path;
    vector<bool> used(s.size(), false);
    function<void()> go = [&]() {
        if (path.size() == s.size()) {
            found.insert(path);
            return;
        }
        for (int i = 0; i < (int)s.size(); i++) {
            if (used[i]) continue;
            used[i] = true;
            path.push_back(s[i]);
            go();
            path.pop_back();
            used[i] = false;
        }
    };
    go();
    return {found.begin(), found.end()};
}` },
      hints: ["At each place, the same letter should be tried only once.", "Count the letters. Loop over the letters from a to z and use one that has copies left.", "go(): if path is full, save it. Otherwise for each letter with left[k] > 0: reduce the count, push the letter, call go(), pop the letter, restore the count."],
      sol: `vector<string> duckParades(const string& scarves) {
    vector<int> left(26, 0);       // copies on the shore
    for (char ch : scarves) left[ch - 'a']++;
    vector<string> res;
    string path;
    function<void()> go = [&]() {
        if (path.size() == scarves.size()) {
            res.push_back(path);
            return;
        }
        for (int k = 0; k < 26; k++) {  // each letter once
            if (left[k] == 0) continue;
            left[k]--;
            path.push_back('a' + k);
            go();
            path.pop_back();
            left[k]++;
        }
    };
    go();
    return res;
}`,
      cx: { t: "O(n) steps for each parade, times 26 letters", s: "O(n) besides the result" } },
    side: [{ t: "Permutations", slug: "permutations", d: "Medium" }, { t: "Permutations II", slug: "permutations-ii", d: "Medium" }, { t: "Next Permutation", slug: "next-permutation", d: "Medium" }],
  },

  { n: 57,
    goal: "Search for combinations and cut off every branch that can no longer succeed.",
    bug: { name: "Deadwood Borer", blurb: "Eats its way through every dead branch to the very tip, long after the sum was too big." },
    lesson: [
      { h: "Choosing k out of n", p: "Pick 2 ducks out of 5. {Ash, Fern} and {Fern, Ash} are the same pair, so order must not count. The cure is the one from subsets: always go **forward**. After item i, only items after i may follow.\n\nThat gives each group exactly once. There are 5 * 4 / 2 = 10 pairs.", key: "A start index means every group is built in one order only." },
      { h: "Hitting a target sum", p: "Now the numbers must add up to `target`. Carry along what is still missing. Zero left: save the path. For the next call you have two options:\n\n- `go(i + 1, ...)`: each item can be used **once**\n- `go(i, ...)`: the same item may be used **again**\n\nBelow, 7 can be made as 2 + 2 + 3 and as 3 + 4.", code: `vector<vector<int>> combos(vector<int> a, int target) {
    sort(a.begin(), a.end());        // a is our own copy
    vector<vector<int>> res;
    vector<int> path;
    function<void(int, int)> go;
    go = [&](int start, int left) {
        if (left == 0) {
            res.push_back(path);
            return;
        }
        for (int i = start; i < (int)a.size(); i++) {
            if (a[i] > left) break;  // prune
            path.push_back(a[i]);
            go(i, left - a[i]);      // i: reuse allowed
            path.pop_back();
        }
    };
    go(0, target);
    return res;
}
for (const auto& c : combos({4, 3, 2}, 7))
    cout << c.size() << " numbers, ";`, out: "3 numbers, 2 numbers," },
      { h: "Pruning", p: "Look at the line with `break`. The numbers are sorted, so if this one is too big, all later ones are as well. One comparison saves a whole branch with everything below it. That is **pruning**.\n\nBefore each call ask: can this branch still succeed? If you can say \"no\" with a cheap test, do not enter. The higher up in the tree you cut, the more you save.", key: "A cheap \"this can never work\" test near the top saves the most." },
      { h: "Not enough items left", p: "Another common cut: you need k items, but fewer remain than you are missing. Choosing 3 numbers from 1 to 5, there is no point in starting with 4.\n\nHere `path` is a string passed **by value**. Every call has its own copy, so there is nothing to undo. That is short and safe, but it copies the path at every call.", code: `void choose(int n, int k, int start, string path) {
    if (k == 0) { cout << path << " "; return; }
    // k numbers are missing: leave enough for the rest
    for (int x = start; x <= n - k + 1; x++)
        choose(n, k - 1, x + 1, path + to_string(x));
}
choose(5, 3, 1, "");`, out: "123 124 125 134 135 145 234 235 245 345" },
      { h: "What pruning does not do", p: "Pruning must be **safe**. Cut only branches that cannot contain an answer. \"The sum is already too big\" is safe if all numbers are positive. With negative numbers the sum could come down again.\n\nIt also rarely improves the worst case. There are inputs in which nothing can be cut. In practice, though, it often decides between a second and an hour." },
    ],
    questions: [
      { t: "num", d: 1, q: "In how many ways can you choose 2 ducks out of 6?", a: 15, why: "6 * 5 = 30 ordered pairs, and each group was counted twice." },
      { t: "mcq", d: 1, q: "Why does every call get a `start` index?", o: ["So {1, 2} is not found again as {2, 1}", "So the smallest item is always included", "So every item is used at least once", "So all the groups have the same size"], why: "If you only go forward, each group is built in exactly one order." },
      { t: "mcq", d: 1, q: "What does pruning mean in a search?", o: ["Skipping branches that cannot succeed", "Removing repeated answers at the end", "Sorting the branches by their size", "Shortening the answers that were found"], why: "The earlier you see that a branch is hopeless, the more calls you save." },
      { t: "mcq", d: 1, q: "The same number may be used several times. Which start do you pass to the next call?", o: ["i", "i + 1", "start + 1", "0"], why: "`i` allows the same number again but nothing before it. With 0 you would find each group in several orders." },
      { t: "out", d: 2, q: "What does this print?", code: `vector<int> c = {2, 3, 5};
void go(int start, int left, string path) {
    if (left == 0) cout << path << " ";
    for (int i = start; i < (int)c.size(); i++) {
        if (c[i] > left) break;
        go(i, left - c[i], path + to_string(c[i]));
    }
}
go(0, 8, "");`, o: ["2222 233 35", "2222 233 35 53", "35", "2222 233"], why: "Numbers may repeat but never go back, so each sum appears once, in rising order." },
      { t: "bug", d: 2, q: "Counts the ways to reach a sum. `c` holds positive numbers in **any** order, each used at most once. Which line loses answers?", code: `int ways(const vector<int>& c, int start, int left) {
    if (left == 0) return 1;
    int found = 0;
    for (int i = start; i < (int)c.size(); i++) {
        if (c[i] > left) break;
        found += ways(c, i + 1, left - c[i]);
    }
    return found;
}`, line: 5, fix: `        if (c[i] > left) continue;`, check: `assert(ways({9, 2, 3}, 0, 5) == 1);
assert(ways({5, 2, 3}, 0, 5) == 2);`, why: "`break` is only right for sorted numbers. Here a smaller number may still follow the one that was too big." },
      { t: "order", d: 2, q: "Rebuild it: count the ways to choose k of n items. The last item is either in or out.", lines: ["int choose(int n, int k) {", "    if (k == 0)", "        return 1;", "    if (n == 0)", "        return 0;", "    return choose(n - 1, k - 1) + choose(n - 1, k);", "}"], check: `assert(choose(5, 2) == 10);
assert(choose(0, 0) == 1);
assert(choose(3, 4) == 0);`, why: "Choosing nothing always works in one way, even from nothing. So k == 0 must be tested before n == 0." },
      { t: "mcq", d: 2, q: "You choose 4 numbers from 1 to 10, in rising order. The path is {8}. Why can you stop here?", o: ["Only two larger numbers are left", "8 is too large for a first number", "The path has to begin with a 1", "8 was used in an earlier branch"], why: "Three more numbers are needed, but only 9 and 10 remain. The branch cannot succeed." },
      { t: "num", d: 3, q: "In how many ways is 7 a sum of different positive numbers? What does this print?", code: `int sums(int start, int left) {
    if (left == 0) return 1;
    int found = 0;
    for (int x = start; x <= left; x++)
        found += sums(x + 1, left - x);
    return found;
}
cout << sums(1, 7);`, a: 5, run: true, why: "7, 6 + 1, 5 + 2, 4 + 3 and 4 + 2 + 1. Order does not count, because x only grows." },
      { t: "mcq", d: 3, q: "You cut a branch as soon as its sum is above the target. When is that cut **not** safe?", o: ["If some numbers are negative", "If some numbers are equal", "If the target is an odd number", "If the numbers are not sorted"], why: "A negative number can bring the sum back down to the target. With positive numbers a sum only grows, in any order." },
    ],
    code: { title: "Exact Rations", level: "Medium",
      prompt: "In the cave you must take food for exactly `days` days. `packs` lists the packs on the shelf, each with a number of days (at least 1). The same number can appear several times, and each pack can be taken **at most once**.\n\nReturn every **different** combination of packs that adds up to `days`. Two combinations with the same numbers count as one. The order of the result does not matter.\n\nExample: `{2, 1, 2, 5}` with `days = 5` gives `{1, 2, 2}` and `{5}`.\n\n`days` is at least 1. Up to 30 packs, so skip hopeless and repeated branches early.",
      sig: "vector<vector<int>> ration(vector<int>& packs, int days)", cmp: "sets",
      tests: [{ args: [[2, 1, 2, 5], 5], out: [[1, 2, 2], [5]] }, { args: [[10, 1, 2, 7, 6, 1, 5], 8], out: [[1, 1, 6], [1, 2, 5], [1, 7], [2, 6]] }, { args: [[3, 4], 2], out: [] }, { args: [[], 5], out: [] }, { args: [[5], 5], out: [[5]] }, { args: [[1, 1, 1], 2], out: [[1, 1]] }, { args: [[4, 4, 4, 4], 8], out: [[4, 4]] }, { args: [[1, 2, 3, 4], 10], out: [[1, 2, 3, 4]] }, { args: [[9, 9, 1], 3], out: [] }, { args: [[3, 1, 3, 5, 1, 1], 8], out: [[3, 5], [1, 1, 3, 3], [1, 1, 1, 5]] }],
      perf: { make: () => { const a = []; for (let i = 0; i < 30; i++) a.push(1); return [a, 15]; }, out: [[1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]], note: "30 equal packs. There is one answer, but over 150 million ways to reach it if you do not skip repeats.",
        slow: `vector<vector<int>> ration(vector<int>& packs, int days) {
    sort(packs.begin(), packs.end());
    set<vector<int>> found;
    vector<int> path;
    function<void(int, int)> go = [&](int start, int left) {
        if (left == 0) { found.insert(path); return; }
        for (int i = start; i < (int)packs.size(); i++) {
            if (packs[i] > left) break;
            path.push_back(packs[i]);
            go(i + 1, left - packs[i]);
            path.pop_back();
        }
    };
    go(0, days);
    return {found.begin(), found.end()};
}` },
      hints: ["Sort the packs first. That helps with both kinds of cuts.", "Inside the loop: stop when the pack is larger than what is left. Skip a pack that equals the one before it at the same level.", "go(start, left): if left is 0, save the path. For i from start: if i > start and packs[i] == packs[i - 1], skip. If packs[i] > left, stop the loop. Push, go(i + 1, left - packs[i]), pop."],
      sol: `vector<vector<int>> ration(vector<int>& packs, int days) {
    sort(packs.begin(), packs.end());
    int n = packs.size();
    vector<vector<int>> res;
    vector<int> path;
    function<void(int, int)> go;
    go = [&](int start, int left) {
        if (left == 0) {
            res.push_back(path);
            return;
        }
        for (int i = start; i < n; i++) {
            // same value at the same level: a repeat
            if (i > start && packs[i] == packs[i - 1])
                continue;
            if (packs[i] > left) break;  // the rest is bigger
            path.push_back(packs[i]);
            go(i + 1, left - packs[i]);
            path.pop_back();
        }
    };
    go(0, days);
    return res;
}`,
      cx: { t: "O(n * 2^n) at worst", s: "O(n) besides the result" } },
    side: [{ t: "Combinations", slug: "combinations", d: "Medium" }, { t: "Combination Sum", slug: "combination-sum", d: "Medium" }, { t: "Combination Sum III", slug: "combination-sum-iii", d: "Medium" }],
  },

  { n: 58,
    goal: "Place queens row by row and test each square in O(1) with three tables of marks.",
    bug: { name: "Queen Ant", blurb: "Checks the rows and the columns, forgets the diagonals, and is taken from the corner." },
    lesson: [
      { h: "The puzzle", p: "Place n queens on an n x n board so that no two attack each other. A queen attacks along her row, her column and both diagonals.\n\nOn an 8 x 8 board you could choose 8 of 64 squares: 4.4 billion ways. But two queens never share a row. So put exactly **one queen in each row** and ask only: in which column? At most 8⁸ boards remain, about 17 million, and most of them die early.", key: "One queen per row: let the structure of the problem remove choices." },
      { h: "Numbers for diagonals", p: "Checking a square against all earlier queens costs O(n). It can be O(1). On a diagonal that runs down to the **right**, row and column grow together, so `r - c` stays the same. On one that runs down to the **left**, one grows while the other falls, so `r + c` stays the same.\n\nKeep three tables of marks: for columns, for `r - c`, and for `r + c`. Careful: `r - c` can be negative, and a negative index is undefined behaviour. Read the table at `r - c + n`.", key: "Same `r - c` or same `r + c` means same diagonal. Shift `r - c` by n." },
      { h: "Row by row", p: "Try each column of the row. If it is free, mark it in all three tables, go to the next row, and unmark it afterwards. If no column works, the function simply returns, and the row above tries its next column.", code: `int countQueens(int n) {
    vector<bool> col(n), down(2 * n), up(2 * n);
    function<int(int)> go = [&](int r) {
        if (r == n) return 1;       // all rows are filled
        int found = 0;
        for (int c = 0; c < n; c++) {
            int d = r - c + n, u = r + c;
            if (col[c] || down[d] || up[u]) continue;
            col[c] = down[d] = up[u] = true;
            found += go(r + 1);
            col[c] = down[d] = up[u] = false;
        }
        return found;
    };
    return go(0);
}
cout << countQueens(8);`, out: "92" },
      { h: "Undo everything you did", p: "Each choice leaves three marks, so each undo removes three. Forget one and the search does not crash. It just finds too few solutions, because old queens keep attacking from beyond.\n\nA good habit is to write the undo line right after the choose line, and only then the call between them." },
      { h: "The same plan elsewhere", p: "**Constraint puzzles** all follow this plan: go through the places in a fixed order, try each value that is allowed, mark it, go on, unmark it. In Sudoku the places are the empty cells, and the marks are one table per row, column and box.\n\nIf you need only one solution, return `true` as soon as one is found, **before** the undo. Then the answer is still in your hands.", code: `// q[r] is the column of the queen in row r
bool place(int n, vector<int>& q) {
    int r = q.size();
    if (r == n) return true;
    for (int c = 0; c < n; c++) {
        bool ok = true;
        for (int i = 0; i < r; i++)
            if (q[i] == c || abs(q[i] - c) == r - i)
                ok = false;
        if (!ok) continue;
        q.push_back(c);
        if (place(n, q)) return true;   // stop, keep q
        q.pop_back();
    }
    return false;
}
vector<int> q;
if (place(6, q))
    for (int c : q) cout << c << " ";`, out: "1 3 5 0 2 4" },
    ],
    questions: [
      { t: "mcq", d: 1, q: "Two squares lie on the same diagonal running down to the right. What do they share?", o: ["r - c", "r + c", "r * c", "c - n"], why: "One step along that diagonal adds 1 to both r and c, so the difference stays the same." },
      { t: "mcq", d: 1, q: "Why is it enough to place exactly one queen in each row?", o: ["Two queens in a row attack each other", "A row has fewer squares than a column", "It makes every solution symmetric", "Queens do not attack along their row"], why: "n queens need n different rows, so each row holds exactly one. The only question left is the column." },
      { t: "mcq", d: 1, q: "No column of the current row is free. What does the search do?", o: ["It goes back and moves an earlier queen", "It skips this row and tries the next one", "It places the queen in column 0 anyway", "It clears the board and starts again"], why: "The function returns, and the row above continues with its next column. That is backtracking." },
      { t: "mcq", d: 1, q: "The marks for `r - c` are read as `down[r - c + n]`. What is the `+ n` for?", o: ["It keeps the index from being negative", "It counts the queens placed so far", "It skips the rows that are finished", "It makes the table smaller"], why: "On row 0, column 3 the difference is -3. A vector does not count from the end: a negative index is undefined behaviour." },
      { t: "out", d: 2, q: "`q[r]` is the column of the queen in row r. What does this print?", code: `vector<int> q = {1, 2, 0, 3};
set<int> down, up;
for (int r = 0; r < 4; r++) {
    down.insert(r - q[r]);
    up.insert(r + q[r]);
}
cout << down.size() << " " << up.size();`, o: ["3 4", "4 4", "4 3", "3 3"], why: "r - c is -1, -1, 2, 0: the first two queens share a diagonal. r + c is 1, 3, 2, 6, all different." },
      { t: "bug", d: 2, q: "`q[r]` is the column of the queen in row r. Should say whether no two queens attack each other. Which line is wrong?", code: `bool peaceful(const vector<int>& q) {
    set<int> col, down, up;
    for (int r = 0; r < (int)q.size(); r++) {
        col.insert(q[r]);
        down.insert(r - q[r]);
        up.insert(q[r] - r);
    }
    int marks = col.size() + down.size() + up.size();
    return marks == 3 * (int)q.size();
}`, line: 6, fix: `        up.insert(r + q[r]);`, check: `assert(peaceful({1, 3, 0, 2}));
assert(!peaceful({0, 1}));
assert(!peaceful({1, 0}));
assert(!peaceful({0, 0}));`, why: "`c - r` is only `r - c` with the other sign, so the same diagonals are checked twice. Those running down to the left need `r + c`." },
      { t: "order", d: 2, q: "`q[i]` is the column of the queen in row i. Rebuild the test for a new queen at (r, c), below all of them.", lines: ["bool safe(const vector<int>& q, int r, int c) {", "    for (int i = 0; i < (int)q.size(); i++)", "        if (q[i] == c || r - i == abs(c - q[i]))", "            return false;", "    return true;", "}"], check: `assert(safe({}, 0, 0));
assert(safe({1, 3}, 2, 0));
assert(!safe({1, 3}, 2, 1));
assert(!safe({0}, 1, 1));
assert(!safe({3}, 1, 2));`, why: "Equal distance in rows and columns means same diagonal. Only after checking all queens can you say it is safe." },
      { t: "mcq", d: 2, q: "A queen stands on row 2, column 5. Which square does she attack?", o: ["Row 5, column 2", "Row 4, column 6", "Row 0, column 4", "Row 3, column 3"], why: "2 + 5 = 5 + 2, so both squares lie on the same diagonal. The others are a knight's move away." },
      { t: "num", d: 3, q: "On a 5 x 5 board queens stand on (row 0, column 1) and (row 1, column 3). How many squares of row 2 are still free?", a: 1, why: "The first queen covers columns 1 and 3, the second one 2, 3 and 4. Only column 0 is left." },
      { t: "mcq", d: 3, q: "You mark the column with `col[c] = true` but forget to clear it after the call. What happens?", o: ["Later branches find too few free columns", "The same solution is counted many times", "Queens may now share a column", "The recursion goes one row too deep"], why: "Queens that are no longer on the board keep blocking their columns, so valid solutions are missed." },
    ],
    code: { title: "Queens on Lily Pads", level: "Hard",
      prompt: "`n` queens want to rest on a pond of `n x n` lily pads so that no two attack each other: no shared row, column or diagonal. Some pads are **rotten** and cannot carry a queen. (Queens still attack across rotten pads.)\n\n`rotten` is a list of `{row, column}` pairs, counted from 0. Return in how many ways the queens can be placed.\n\n`1 <= n <= 10`.\n\nExample: for `n = 4` there are 2 ways. If pad `{0, 1}` is rotten, only 1 is left.",
      sig: "int padQueens(int n, const vector<vector<int>>& rotten)",
      tests: [{ args: [4, []], out: 2 }, { args: [4, [[0, 1]]], out: 1 }, { args: [1, []], out: 1 }, { args: [1, [[0, 0]]], out: 0 }, { args: [2, []], out: 0 }, { args: [3, []], out: 0 }, { args: [5, []], out: 10 }, { args: [6, []], out: 4 }, { args: [4, [[0, 0], [3, 3], [1, 1]]], out: 2 }, { args: [5, [[0, 0], [0, 1], [0, 2], [0, 3], [0, 4]]], out: 0 }, { args: [8, []], out: 92 }],
      perf: { make: () => [10, [[4, 4]]], out: 680, note: "A 10 x 10 pond. Trying all 10 billion ways to fill the rows will not finish. Cut early.",
        slow: `int padQueens(int n, const vector<vector<int>>& rotten) {
    vector<int> q(n);
    function<int(int)> go = [&](int r) {
        int found = 0;
        if (r < n) {
            for (q[r] = 0; q[r] < n; q[r]++) found += go(r + 1);
            return found;
        }
        for (int i = 0; i < n; i++)
            for (int j = 0; j < i; j++)
                if (q[i] == q[j] || abs(q[i] - q[j]) == i - j) return 0;
        for (const auto& p : rotten)
            if (q[p[0]] == p[1]) return 0;
        return 1;
    };
    return go(0);
}` },
      hints: ["Go row by row: exactly one queen per row. Which facts about earlier queens do you need?", "Three tables of marks: columns, r - c + n and r + c. And one more table for the rotten pads.", "go(r): if r == n return 1. For each column c that is not rotten and not marked: set the three marks, add go(r + 1) to the count, clear the marks."],
      sol: `int padQueens(int n, const vector<vector<int>>& rotten) {
    vector<vector<bool>> bad(n, vector<bool>(n, false));
    for (const auto& pad : rotten)
        bad[pad[0]][pad[1]] = true;
    vector<bool> col(n), down(2 * n), up(2 * n);
    function<int(int)> go = [&](int r) {
        if (r == n) return 1;
        int found = 0;
        for (int c = 0; c < n; c++) {
            int d = r - c + n, u = r + c;  // never < 0
            if (bad[r][c] || col[c]) continue;
            if (down[d] || up[u]) continue;
            col[c] = down[d] = up[u] = true;
            found += go(r + 1);
            col[c] = down[d] = up[u] = false;
        }
        return found;
    };
    return go(0);
}`,
      cx: { t: "O(n!) at worst", s: "O(n) besides the rotten pads" } },
    side: [{ t: "N-Queens", slug: "n-queens", d: "Hard" }, { t: "N-Queens II", slug: "n-queens-ii", d: "Hard" }, { t: "Sudoku Solver", slug: "sudoku-solver", d: "Hard" }],
  },

  { n: 59,
    goal: "Walk a grid in all directions: mark your path going in, clear it coming back.",
    bug: { name: "Amnesiac Ant", blurb: "Never marks where it has been, so it walks round the same four squares for ever." },
    lesson: [
      { h: "A grid is a tree of choices", p: "You stand in a dark maze. At each square you may go up, down, left or right. Pick one, walk on, and if it leads nowhere, come back and try the next.\n\nThat is backtracking on a grid. Before you enter a square, check in this order:\n\n- is it **inside** the grid?\n- is it a wall?\n- am I already on it?\n\nThe order matters. Plain C++ gives no error message for `g[-1]`. It is undefined behaviour: a crash if you are lucky, a wrong answer if you are not.", key: "Check the borders first. Only then may you look at the square." },
      { h: "Can I get out?", p: "To find out whether the exit can be reached, mark each square when you enter it and **leave** the mark. If a square did not lead to the exit once, it never will. So each square is visited at most once: O(rows * columns).\n\nHere the mark is a `#` in the grid itself: a visited square turns into wall. That needs no extra memory, but it changes the caller's grid. If it must stay intact, use a `vector<vector<bool>>` for the marks.", code: `bool canEscape(vector<string>& g, int r, int c) {
    int R = g.size(), C = g[0].size();
    if (r < 0 || c < 0 || r >= R || c >= C) return false;
    if (g[r][c] == '#') return false;  // wall, been here
    if (g[r][c] == 'E') return true;
    g[r][c] = '#';                      // the mark stays
    return canEscape(g, r + 1, c)
        || canEscape(g, r - 1, c)
        || canEscape(g, r, c + 1)
        || canEscape(g, r, c - 1);
}
vector<string> g = {"..#", "#..", "..E"};
cout << canEscape(g, 0, 0);`, out: "1" },
      { h: "When the path itself matters", p: "If you **count** paths, or search for a word along a path, a square may be part of several different paths. Then the mark means \"on my current path\", and you must remove it when you step back.\n\nWithout the undo you miss answers. With it, the work becomes exponential, because the same square is entered again and again by different routes.", key: "Reachable? Leave the mark. Count or compare paths? Remove it on the way out." },
      { h: "Searching for a word", p: "Find a word by moving between neighbouring letters, using each square once. Start at every square. `k` is the position of the letter you need next. Overwriting the letter is a quick way to mark it, as long as you put it back.\n\n`||` stops at the first `true`, so no direction is tried after the word is found.", code: `using Grid = vector<string>;
bool walk(Grid& g, int r, int c, const string& w, int k) {
    if (k == (int)w.size()) return true;
    int R = g.size(), C = g[0].size();
    if (r < 0 || c < 0 || r >= R || c >= C) return false;
    if (g[r][c] != w[k]) return false;
    g[r][c] = '*';                      // mark
    bool found = walk(g, r + 1, c, w, k + 1)
              || walk(g, r - 1, c, w, k + 1)
              || walk(g, r, c + 1, w, k + 1)
              || walk(g, r, c - 1, w, k + 1);
    g[r][c] = w[k];                     // undo
    return found;
}
Grid g = {"dog", "uck"};
bool found = walk(g, 0, 0, "duck", 0);
cout << found << " " << g[0];`, out: "1 dog" },
      { h: "What it costs", p: "For a word of length L: there are R * C squares to start from. From each square you have at most 3 directions that make sense, because the one you came from is already used. So the bound is about R * C * 3^L.\n\nCheap cuts help a lot. Does the grid contain enough of each letter at all? Is the last letter much rarer than the first? Then search for the word backwards." },
    ],
    questions: [
      { t: "mcq", d: 1, q: "Why do you mark the squares of your current path?", o: ["So that you do not walk in circles", "So that the grid can be printed", "So that no other path can use them", "So that you find the start again"], why: "Without marks you could step back and forth for ever. Other paths may use the square again after the undo." },
      { t: "num", d: 1, q: "You may move up, down, left and right. How many neighbours does a **corner** square of a 3 x 4 grid have?", a: 2, why: "Two of the four directions lead out of the grid." },
      { t: "mcq", d: 1, q: "Which check has to come first in `go(r, c)` ?", o: ["Is the square inside the grid?", "Is the square a wall?", "Is the square already marked?", "Is the square the exit?"], why: "All other checks read the square. Outside the grid that is undefined behaviour: it may crash, or quietly read some other memory." },
      { t: "mcq", d: 1, q: "Word search overwrites a letter with `*`. When do you put the letter back?", o: ["After all its neighbours were tried", "Right before the first neighbour", "Only if the word has been found", "When the whole search is finished"], why: "The mark must hold while you explore from this square, and be gone for paths that come by later." },
      { t: "num", d: 2, q: "You may move only down and right, and # is rock. How many paths does this count?", code: `vector<string> g = {"..#", "...", "#.."};
int go(int r, int c) {
    if (r == 3 || c == 3 || g[r][c] == '#') return 0;
    if (r == 2 && c == 2) return 1;
    return go(r + 1, c) + go(r, c + 1);
}
cout << go(0, 0);`, a: 4, run: true, why: "Every path must pass the middle. There are 2 ways to get there and 2 ways on from there: 2 * 2." },
      { t: "bug", d: 2, q: "`.` is free, and rock `#` surrounds the grid. Should count all paths to E. Which line is wrong?", code: `int paths(vector<string>& g, int r, int c) {
    if (g[r][c] == '#') return 0;
    if (g[r][c] == 'E') return 1;
    g[r][c] = '#';
    int n = paths(g, r + 1, c) + paths(g, r - 1, c);
    n += paths(g, r, c + 1) + paths(g, r, c - 1);
    g[r][c] = '#';
    return n;
}`, line: 7, fix: `    g[r][c] = '.';`, check: `vector<string> g = {"#####", "#...#", "#...#", "#..E#", "#####"};
assert(paths(g, 1, 1) == 12);
assert(g[1][1] == '.' && g[2][2] == '.');`, why: "The undo is missing: the square stays blocked, so later paths through it are never counted." },
      { t: "order", d: 2, q: "On a 3 x 3 grid, rebuild the walk that counts the `.` squares you can reach from (r, c).", lines: ["int area(vector<string>& g, int r, int c) {", "    if (r < 0 || r == 3 || c < 0 || c == 3) return 0;", "    if (g[r][c] != '.') return 0;", "    g[r][c] = 'x';", "    return 1 + area(g, r + 1, c) + area(g, r - 1, c)", "             + area(g, r, c + 1) + area(g, r, c - 1);", "}"], check: `vector<string> g = {".#.", "..#", "#.."};
assert(area(g, 0, 1) == 0);
assert(area(g, 0, 0) == 5);
assert(area(g, 0, 0) == 0);
assert(area(g, 0, 2) == 1);`, why: "Borders first, then the square, then the mark, then the neighbours. Without the mark, two neighbours call each other for ever." },
      { t: "mcq", d: 2, q: "You only want to know whether the exit can be **reached**. Should you remove the marks on the way back?", o: ["No, a dead end stays a dead end", "Yes, or some exits are missed", "Yes, or the search never ends", "No, unless the grid is square"], why: "If no path from a square led to the exit, coming back later will not help. Leaving the marks makes the search linear." },
      { t: "mcq", d: 3, q: "Word search for L letters on R * C squares: why is the bound about R * C * 3^L and not 4^L ?", o: ["The square you came from is used", "Diagonal steps are not allowed", "One of the neighbours is a wall", "The first letter has no neighbour"], why: "Four neighbours, minus the one you just left. Only the starting square can offer all four." },
      { t: "mcq", d: 3, q: "You search for AAAAAAAAB in a grid full of A with a single B. Which simple change helps most?", o: ["Search the reversed word, from the B", "Start only from the top left corner", "Leave the marks in place for ever", "Sort the letters in each row first"], why: "There is only one square to start from, not hundreds. The path exists in one direction exactly if it exists in the other." },
    ],
    code: { title: "Words in a Round Cave", level: "Medium",
      prompt: "Letters are carved into the wall of a **round** cave. `grid` is a list of strings of equal length, one per row. Because the wall goes all the way round, the last column is next to the first one.\n\nCan you spell `word` by stepping from letter to neighbouring letter: up, down, left or right, where left and right may wrap around? Top and bottom rows are **not** connected. Each square may be used at most once.\n\nReturn `true` or `false`. The word has at least 1 letter, the grid at most 6 rows and 6 columns.",
      sig: "bool roundCaveWord(vector<string>& grid, const string& word)",
      tests: [{ args: [["abc", "xyz"], "cab"], out: true }, { args: [["abc", "xyz"], "axyb"], out: true }, { args: [["abc", "xyz"], "aba"], out: false }, { args: [["q"], "q"], out: true }, { args: [["q"], "qq"], out: false }, { args: [["ab", "ba"], "abab"], out: true }, { args: [["a", "b", "c"], "ca"], out: false }, { args: [["duck", "swim"], "kduw"], out: true }, { args: [["duck", "swim"], "duckmiws"], out: true }, { args: [["aaa", "aab"], "aaaaab"], out: true }, { args: [["aaa", "aab"], "aaaaaab"], out: false }, { args: [["xaxx", "xbcx", "xxdx"], "abcd"], out: true }],
      hints: ["Start a search at every square. What must be true of a square to continue the word there?", "Mark the square before you try its neighbours and clear the mark afterwards. For the wrapping use `% C`. Careful: in C++ `-1 % C` is never positive, so the left neighbour is `(c - 1 + C) % C`.", "go(r, c, k): false if r is outside, the square is used or the letter is not word[k]. true if k is the last letter. Mark it, try (r+1, c), (r-1, c), (r, (c+1) % C), (r, (c-1+C) % C) with k+1, unmark it."],
      sol: `bool roundCaveWord(vector<string>& grid,
                   const string& word) {
    int R = grid.size(), C = grid[0].size();
    vector<vector<bool>> used(R, vector<bool>(C, false));
    function<bool(int, int, int)> go;
    go = [&](int r, int c, int k) {
        if (r < 0 || r >= R || used[r][c]) return false;
        if (grid[r][c] != word[k]) return false;
        if (k == (int)word.size() - 1) return true;
        // + C: the remainder of -1 would be negative
        int left = (c - 1 + C) % C, right = (c + 1) % C;
        used[r][c] = true;
        bool found = go(r + 1, c, k + 1)
                  || go(r - 1, c, k + 1)
                  || go(r, left, k + 1)
                  || go(r, right, k + 1);
        used[r][c] = false;
        return found;
    };
    for (int r = 0; r < R; r++)
        for (int c = 0; c < C; c++)
            if (go(r, c, 0)) return true;
    return false;
}`,
      cx: { t: "O(R * C * 3^L)", s: "O(R * C) for the marks" } },
    side: [{ t: "Word Search", slug: "word-search", d: "Medium" }, { t: "Path with Maximum Gold", slug: "path-with-maximum-gold", d: "Medium" }],
  },

  { n: 60,
    goal: "Spot the shape of the recursion, search with undo, and cut hopeless branches.",
    bug: { name: "The Nesting Moth", blurb: "Inside each moth is a smaller moth. Somewhere in there is a base case." },
    lesson: [
      { h: "Which recursion is it?", p: "Listen to what the question wants:\n\n- *one answer* built from a smaller answer: **plain recursion**. Find the base case and trust the smaller call.\n- *all* ways, *every* arrangement, *is there any* way: **backtracking**. Choose, explore, undo.\n- the *same* small questions again and again: **memoisation**. Store the answers.\n\nSmall limits are a hint as well. If n is at most 15 or 20, an exponential search is probably expected.", key: "\"All\", \"every\" or \"any way\" with small n means backtracking." },
      { h: "Choosing the loop", p: "Backtracking problems differ mostly in which choices the loop offers:\n\n- **subsets, combinations**: items from `start` on, then `go(i + 1)`, or `go(i)` if reuse is allowed\n- **permutations**: all items that are not used yet\n- **cutting a string**: every end position of the next piece\n- **grids**: the four neighbours that are free\n- **one per row**: every column that passes the rules\n\nWith repeated values, sort and skip equal neighbours at the same level." },
      { h: "Cost and safety", p: "Count leaves times the work per leaf: 2^n subsets, n! orders, 3^L paths. Space is the depth, plus the result.\n\nThen check the usual suspects:\n\n- Are `path`, `res` and the memo passed with `&`?\n- Does every mark have an undo?\n- Is each index inside the grid **before** I read it?\n- Is each cut safe, also for negative or repeated values?\n- Does each call come closer to the base case?", key: "Share by reference, undo every mark, cut only what can never succeed." },
    ],
    questions: [
      { t: "mcq", d: 1, q: "\"Return every way to ...\", and n is at most 15. Which technique is likely?", o: ["Backtracking", "Binary search", "Sliding window", "Monotonic stack"], why: "\"Every way\" with a small limit points to an exponential search with undo." },
      { t: "mcq", d: 1, q: "Which three steps make up the body of a backtracking loop?", o: ["Choose, explore, undo", "Sort, scan, stop", "Push, peek, pop", "Split, solve, merge"], why: "After the undo everything is as before, so the next choice starts clean. Split, solve, merge is divide and conquer." },
      { t: "num", d: 1, q: "How many subsets of {a, b, c, d} have exactly 2 items?", a: 6, why: "ab, ac, ad, bc, bd, cd: 4 * 3 / 2 = 6." },
      { t: "mcq", d: 1, q: "How many permutations of a, b, c, d start with a?", o: ["6", "24", "4", "12"], why: "The other three letters can follow in 3 * 2 * 1 orders." },
      { t: "mcq", d: 1, q: "A small recursive function crashes with a stack overflow already for the input 3. What is the most likely cause?", o: ["The base case is never reached", "The input is too large for it", "It passes its vector by value", "It has more than one base case"], why: "Three steps cannot fill the stack. Some call is moving away from the base case or jumping over it. Copies of a vector are slow, but their items are not on the stack." },
      { t: "out", d: 2, q: "What does this print?", code: `vector<string> pads = {"ab", "x", "pq"}, out;
void go(int i, string path) {
    if (i == (int)pads.size()) {
        out.push_back(path);
        return;
    }
    for (char c : pads[i]) go(i + 1, path + c);
}
go(0, "");
cout << out.size() << " " << out[2];`, o: ["4 bxp", "4 axq", "5 bxp", "4 bxq"], why: "2 * 1 * 2 = 4 words: axp, axq, bxp, bxq. Index 2 is the third." },
      { t: "bug", d: 2, q: "Should put all balanced strings with n pairs of brackets into out. Which line is wrong?", code: `vector<string> out;
void gen(int n, string s, int open, int closed) {
    if ((int)s.size() == 2 * n) out.push_back(s);
    if (open < n) gen(n, s + '(', open + 1, closed);
    if (closed < n) gen(n, s + ')', open, closed + 1);
}`, line: 5, fix: `    if (closed < open) gen(n, s + ')', open, closed + 1);`, check: `gen(2, "", 0, 0);
assert((out == vector<string>{"(())", "()()"}));
out.clear();
gen(3, "", 0, 0);
assert(out.size() == 5);`, why: "A closer needs an open bracket before it. `closed < n` also produces strings such as `)(`." },
      { t: "order", d: 2, q: "Rebuild it: move n discs from peg a to peg c, with b as the spare. Each move is written to the log.", lines: ["void hanoi(int n, char a, char b, char c, string& log) {", "    if (n == 0) return;", "    hanoi(n - 1, a, c, b, log);", "    log += {a, c, ' '};", "    hanoi(n - 1, b, a, c, log);", "}"], check: `string s;
hanoi(2, 'a', 'b', 'c', s);
assert(s == "ab ac bc ");
string t;
hanoi(3, 'a', 'b', 'c', t);
assert(t == "ac ab cb ac ba bc ac ");`, why: "First the smaller tower goes to the spare peg b, then the largest disc to c, then the tower from b to c." },
      { t: "num", d: 2, q: "`f(n)` makes 3 calls to `f(n - 1)` and stops at n = 0. How many calls does `f(3)` make in total, itself included?", a: 40, why: "1 + 3 + 9 + 27 = 40." },
      { t: "multi", d: 2, q: "Which searches have to unmark a square when they step back? Pick all.", o: ["Counting all paths to the exit", "Finding a word on a letter grid", "Checking if the exit can be reached", "Counting the squares of one cave"], n: 2, why: "Those two look at whole paths, and a square can be part of several. The others only need to see each square once." },
      { t: "mcq", d: 2, q: "How many **different** subsets does the collection {1, 2, 2} have, counting the empty one?", o: ["6", "8", "7", "4"], why: "The 1 is in or out (2 choices), and there are zero, one or two 2s (3 choices): 2 * 3 = 6." },
      { t: "out", d: 3, q: "What does this print?", code: `vector<string> f(string s) {
    if (s.empty()) return {""};
    vector<string> out = f(s.substr(1));
    int n = out.size();
    for (int i = 0; i < n; i++)
        out.push_back(s[0] + out[i]);
    return out;
}
cout << f("abc")[5];`, o: ["ac", "ab", "bc", "abc"], why: "First come the 4 subsets without a: \"\", c, b, bc. Then the same four with a in front: a, ac, ab, abc." },
      { t: "bug", d: 3, q: "`total` should become the number of ways to place n queens. Which line is wrong?", code: `bool col[9], d[18], u[18]; int total = 0;
void queens(int n, int r) {
    if (r == n) total++;
    for (int c = 0; c < n && r < n; c++) {
        if (col[c] || d[r - c + n] || u[r + c]) continue;
        col[c] = d[r - c + n] = u[r + c] = true;
        queens(n, r + 1);
        col[c] = d[r - c + n] = false;
    }
}`, line: 8, fix: `        col[c] = d[r - c + n] = u[r + c] = false;`, check: `queens(4, 0);
assert(total == 2);
total = 0;
queens(5, 0);
assert(total == 10);`, why: "Three marks were made, but only two are removed. Old diagonals keep blocking squares, and solutions go missing." },
      { t: "num", d: 3, q: "How many balanced strings can you write with exactly 4 pairs of round brackets?", a: 14, why: "For 0, 1, 2, 3, 4 pairs there are 1, 1, 2, 5, 14: the Catalan numbers. Far fewer than the 2^8 = 256 strings of 8 brackets." },
      { t: "mcq", d: 3, q: "In how many ways can you cut a string of n letters into pieces that are not empty?", o: ["2^(n - 1)", "n!", "n * n", "n - 1"], why: "There are n - 1 gaps between letters, and at each one you cut or you do not. Not cutting at all counts as one way." },
      { t: "mcq", d: 3, q: "Naive recursion: `f(n)` calls `f(n - 1)` and `f(n - 2)`. With a memo passed by `&`, what are time and space?", o: ["O(n) time and O(n) space", "O(n) time and O(1) space", "O(log n) time and O(n) space", "O(2^n) time and O(n) space"], why: "Each of the n questions is answered once. The memo and the call stack both hold up to n entries." },
    ],
    code: { title: "Every Lantern", level: "Hard",
      prompt: "The moth lives in a cave drawn as a list of strings of equal length:\n\n- `S` is where you start, `E` is the exit (exactly one of each)\n- `.` is a floor tile with a lantern\n- `#` is rock\n\nCount the routes from `S` to `E` that step on **every** tile that is not rock **exactly once**. You move up, down, left or right. `E` must be the last tile.\n\nThe cave has at most 20 tiles.\n\nExample: `{\"S..\", \"..E\"}` has 1 such route.",
      sig: "int lanternRoutes(vector<string>& cave)",
      tests: [{ args: [["S..", "..E"]], out: 1 }, { args: [["S...", "....", "..E#"]], out: 2 }, { args: [["S.", "E."]], out: 1 }, { args: [["SE"]], out: 1 }, { args: [["S#E"]], out: 0 }, { args: [["S.E", "..."]], out: 0 }, { args: [["S...", "....", "...E"]], out: 4 }, { args: [["S..E"]], out: 1 }, { args: [[".S", "E."]], out: 0 }, { args: [["S.#", "..#", "##E"]], out: 0 }, { args: [["S....", ".....", "....E"]], out: 8 }],
      perf: { make: () => [["S...", "....", "....", "....", "...E"]], out: 20, note: "20 tiles. Mark, explore and undo: without the marks there are billions of walks to try.",
        slow: `int lanternRoutes(vector<string>& cave) {
    int R = cave.size(), C = cave[0].size(), tiles = 0;
    int sr = 0, sc = 0;
    for (int r = 0; r < R; r++)
        for (int c = 0; c < C; c++) {
            if (cave[r][c] != '#') tiles++;
            if (cave[r][c] == 'S') sr = r, sc = c;
        }
    vector<pair<int, int>> path;
    function<int(int, int)> go = [&](int r, int c) {
        if (r < 0 || c < 0 || r >= R || c >= C) return 0;
        if (cave[r][c] == '#') return 0;
        path.push_back({r, c});
        int found = 0;
        if ((int)path.size() < tiles) {
            found = go(r + 1, c) + go(r - 1, c)
                  + go(r, c + 1) + go(r, c - 1);
        } else if (cave[r][c] == 'E') {
            set<pair<int, int>> seen(path.begin(), path.end());
            found = (int)seen.size() == tiles ? 1 : 0;
        }
        path.pop_back();
        return found;
    };
    return go(sr, sc);
}` },
      hints: ["How do you know at the exit that you have lit every lantern?", "Count the tiles that are not rock. Carry along how many you have not stepped on yet.", "go(r, c, left), where left counts the unvisited tiles including this one: outside, rock or marked gives 0. At E return 1 if left == 1, else 0. Mark the tile, add up the four neighbours with left - 1, unmark it."],
      sol: `int lanternRoutes(vector<string>& cave) {
    int R = cave.size(), C = cave[0].size();
    int tiles = 0, sr = 0, sc = 0;
    for (int r = 0; r < R; r++)
        for (int c = 0; c < C; c++) {
            if (cave[r][c] != '#') tiles++;
            if (cave[r][c] == 'S') { sr = r; sc = c; }
        }
    // left counts this tile too
    function<int(int, int, int)> go;
    go = [&](int r, int c, int left) {
        if (r < 0 || c < 0 || r >= R || c >= C) return 0;
        char tile = cave[r][c];
        if (tile == '#') return 0;
        if (tile == 'E') return left == 1 ? 1 : 0;
        cave[r][c] = '#';           // choose: no way back
        int found = go(r + 1, c, left - 1)
                  + go(r - 1, c, left - 1)
                  + go(r, c + 1, left - 1)
                  + go(r, c - 1, left - 1);
        cave[r][c] = tile;          // undo
        return found;
    };
    return go(sr, sc, tiles);
}`,
      cx: { t: "O(3^t) for t tiles", s: "O(t)" } },
    side: [{ t: "Generate Parentheses", slug: "generate-parentheses", d: "Medium" }, { t: "Palindrome Partitioning", slug: "palindrome-partitioning", d: "Medium" }, { t: "Letter Combinations of a Phone Number", slug: "letter-combinations-of-a-phone-number", d: "Medium" }],
  },
]);
