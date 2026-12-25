// Region 1: Array Shallows (arrays and Big-O), levels 1-10.
Q.levels(1, [
  { n: 1,
    goal: "Read and change any item in an array in a single step.",
    bug: { name: "Index Earwig", blurb: "Always reaches for one more item than there is, falls off the end, and blames the compiler." },
    lesson: [
      { h: "How to read the code here", p: "You learn everything in C++. The cards show only the lines that matter. A full program also needs `#include` lines at the top and a function called `main` around the statements. The game adds both for you.\n\nThree things to know from the start:\n- Every variable has a **type** and keeps it. `int` means a whole number.\n- Every statement ends with a semicolon.\n- `cout << x` prints `x`. Text after `//` is a note for people.", code: `int ducks = 3;       // make a variable
ducks = ducks + 1;   // change it
cout << "ducks: " << ducks;`, out: "ducks: 4" },
      { h: "Ducks in a row", p: "An **array** keeps values side by side, in order, like ducks in a row. The everyday array in C++ is the `vector`. A `vector<int>` is a row of whole numbers.\n\nEvery place has a number, its **index**. Here is the odd part: counting starts at **0**. The first duck is number 0, the second is number 1.\n\nWrite the index in square brackets to read that place. `size()` tells you how many items there are.", code: `vector<int> w = {4, 7, 9};   // three weights
cout << w[0] << " ";         // the first
cout << w[2] << " ";         // the third
cout << w.size();            // how many`, out: "4 9 3" },
      { h: "Why start at zero?", p: "An index is not a rank. It is a **distance from the start**. The first item is 0 steps away, so its index is 0.\n\nThe places are all the same size, so the computer can work out where item `i` lives: start + i × size. One multiplication, one addition, done.\n\nIt never walks along the row. Reading `a[3]` and `a[3000000]` takes the same time.", key: "An index is a distance, so any item is one small sum away." },
      { h: "The last item", p: "An array with `n` items has the indexes 0 to `n - 1`. So the last item sits at `n - 1`, and there is **nothing** at `n`.\n\nAsk for `a[n]` anyway and C++ does not stop you. It reads whatever bytes lie behind the array. This is called **undefined behaviour**: the program may crash, print rubbish, or look fine until the day it matters.\n\n`[]` never checks for you, so you have to. For the last item, `a.back()` says the same as `a[n - 1]`, and it needs a non-empty array just as much.", code: `vector<int> a = {4, 7, 9};
int n = a.size();    // 3
cout << a[n - 1];    // the last item
// a[n] is off the end: undefined behaviour`, out: "9", key: "n items, last index n - 1." },
      { h: "Writing, copies, second names", p: "`a[1] = 50` puts 50 in place 1. The old value is gone for good, so save it first if you still need it.\n\n`vector<int> b = a;` makes a full **copy**. Change `b`, and `a` stays as it was.\n\nAn `&` in the type means something else. `vector<int>& c = a;` makes `c` a **reference**: a second name for the same row. Write through `c`, and `a` changes.", code: `vector<int> a = {1, 2, 3};
vector<int> b = a;     // a copy with its own items
vector<int>& c = a;    // a second name for a
b[0] = 50;
c[2] = 99;
cout << a[0] << " " << a[2];`, out: "1 99", key: "A plain = copies the whole row. An & only adds a name." },
      { h: "Your first function", p: "In the Code stage you write one function, and the game calls it. Read its first line from left to right: the type it gives back, its name, and what it takes in.\n\n`const vector<int>& a` means: use the caller's own row, no copy, and promise not to change it. `if (...)` runs the statement after it only when the condition holds.\n\n`return {8, 5};` hands back a new vector with two items, and `{}` is an empty one. A function that hands back nothing has the type `void`.", code: `vector<int> firstTwo(const vector<int>& a) {
    if (a.size() < 2) return {};   // if it is too short
    return {a[0], a[1]};
}
vector<int> r = firstTwo({8, 5, 2});
cout << r[0] << " " << r[1];`, out: "8 5" },
    ],
    questions: [
      { t: "mcq", d: 1, q: "An array holds 8 items. What is the index of the last one?", o: ["7", "8", "9", "0"], why: "Indexes start at 0, so 8 items use the indexes 0 to 7." },
      { t: "out", d: 1, q: "What does this print?", code: `vector<int> a = {4, 8, 15, 16};
cout << a[1];`, o: ["8", "4", "15", "1"], why: "Index 0 is 4, so index 1 is the second item, 8." },
      { t: "mcq", d: 1, q: "Why is reading a[900] as fast as reading a[0]?", o: ["The place is worked out from the index", "The items are kept in sorted order", "The computer walks along the row quickly", "Far items are copied to the front first"], why: "Start + index × size gives the exact spot, so nothing in between is touched." },
      { t: "num", d: 1, q: "The last index of an array is 11. How many items does it hold?", a: 12, why: "Indexes 0 to 11 are twelve places. The length is always the last index plus one." },
      { t: "out", d: 2, q: "What does this print?", code: `vector<int> a = {3, 6, 9, 12};
int i = 1;
cout << a[i] + 1 << " " << a[i + 1];`, o: ["7 9", "7 7", "9 9", "4 6"], why: "`a[i] + 1` changes the value: 6 + 1. `a[i + 1]` changes the index: the item at place 2." },
      { t: "bug", d: 2, q: "Should return the last item of a, or -1 if a is empty. Which line is wrong?", code: `int lastItem(const vector<int>& a) {
    int n = a.size();
    if (n == 0) return -1;
    return a[n];
}`, line: 4, fix: `    return a[n - 1];`, check: `assert(lastItem({5, 6, 7}) == 7);
assert(lastItem({1}) == 1);
assert(lastItem({}) == -1);`, why: "With 3 items the last index is 2. `a[3]` is one step past the end, and C++ will not warn you: it is undefined behaviour." },
      { t: "order", d: 2, q: "Rebuild the function that swaps the first and last items of the caller's array.", lines: ["void swapEnds(vector<int>& a) {", "    int n = a.size();", "    int temp = a[n - 1];", "    a[n - 1] = a[0];", "    a[0] = temp;", "}"], check: `vector<int> a = {1, 2, 3}, b = {8, 9};
swapEnds(a);
swapEnds(b);
assert((a == vector<int>{3, 2, 1}));
assert((b == vector<int>{9, 8}));`, why: "Save the last value before you write over it, or it is lost. The `&` in the first line makes the change reach the caller." },
      { t: "multi", d: 2, q: "a is a vector with 5 items. Which reads are safe? Pick all.", o: ["a[0]", "a[2 * 2]", "a[-1]", "a[5]"], n: 2, why: "Places 0 to 4 exist. Negative indexes do not count from the end in C++: `a[-1]` reads in front of the array, which is undefined behaviour, just like `a[5]`." },
      { t: "out", d: 3, q: "What does this print?", code: `vector<int> a = {1, 2, 3};
vector<int> b = a;
vector<int>& c = a;
b[0] = 9;
c[1] = 7;
cout << a[0] << " " << a[1];`, o: ["1 7", "9 7", "1 2", "9 2"], why: "b is a copy, so the 9 never reaches a. c is a second name for a, so the 7 does." },
      { t: "num", d: 3, run: true, q: "What does this print?", code: `vector<int> a = {2, 0, 3, 1};
cout << a[a[a[0]]];`, a: 1, why: "Work from the inside: a[0] is 2, a[2] is 3, a[3] is 1." },
    ],
    code: { title: "Head Duck, Tail Duck", level: "Warm-up",
      prompt: "A line of ducks swims past. You get their weights in a vector called `ducks`.\n\nReturn a new vector with two values: the weight of the **first** duck and the weight of the **last** duck.\n\n- If there is only one duck, it is both first and last.\n- If there are no ducks, return an empty vector, `{}`.",
      sig: "vector<int> headAndTail(const vector<int>& ducks)",
      tests: [{ args: [[4, 7, 2, 9]], out: [4, 9] }, { args: [[5]], out: [5, 5] }, { args: [[]], out: [] }, { args: [[1, 2]], out: [1, 2] }, { args: [[0, 3, 0]], out: [0, 0] }, { args: [[-3, 8, -7]], out: [-3, -7] }, { args: [[10, 20, 30, 40, 50, 60]], out: [10, 60] }, { args: [[0]], out: [0, 0] }],
      hints: ["Deal with the empty line first. After that there is always a first duck.", "The first duck is at index 0. Where is the last one if there are n ducks?", "Put the size in n. If n is 0, return {}. Otherwise return the item at 0 and the item at n - 1, inside braces."],
      sol: `vector<int> headAndTail(const vector<int>& ducks) {
    int n = ducks.size();
    if (n == 0) return {};             // nobody there
    return {ducks[0], ducks[n - 1]};
}`,
      cx: { t: "O(1)", s: "O(1)" } },
    side: [{ t: "Concatenation of Array", slug: "concatenation-of-array", d: "Easy" }, { t: "Build Array from Permutation", slug: "build-array-from-permutation", d: "Easy" }],
  },
  { n: 2,
    goal: "Visit every item once and carry an answer along the way.",
    bug: { name: "Skipping Cricket", blurb: "Hops over one item in every loop and swears it looked at them all." },
    lesson: [
      { h: "Walk the row", p: "To **traverse** an array is to visit its items one by one. The counting loop has three parts: where to start, how long to go on, and the step. `i++` adds one to `i`.\n\nThis one starts at 0 and runs while `i < n`. So `i` takes the values 0 to `n - 1`: exactly the valid indexes, which is no accident.\n\nThe braces hold what gets repeated. A single statement may do without them.", code: `vector<int> a = {5, 8, 2};
int n = a.size();
for (int i = 0; i < n; i++) {
    cout << i << ":" << a[i] << " ";
}`, out: "0:5 1:8 2:2" },
      { h: "Carry something with you", p: "When you only need the values, `for (int x : a)` hands them over one by one. Here `x` is a copy: changing `x` leaves the array alone.\n\nMost loops keep one small answer in a pocket and update it at each step: a total, a count, the best so far.\n\nMind the starting value. A total starts at 0. But the biggest item so far should start as **the first item**. Below, a 0 would win without even being there.", code: `vector<int> a = {-5, -2, -9};
int total = 0, biggest = a[0];
for (int x : a) {
    total += x;                    // total = total + x
    if (x > biggest) biggest = x;
}
cout << total << " " << biggest;`, out: "-16 -2", key: "Start a total at 0. Start a maximum at the first item." },
      { h: "Neighbours and backwards", p: "To compare neighbours, look at `a[i]` and `a[i + 1]`. The last item has no right neighbour, so stop one step early and loop while `i + 1 < n`. Ten fence posts have only nine gaps.\n\nYou can also walk from the back: `for (int i = n - 1; i >= 0; i--)`. It starts at the last index, steps down by one, and still visits 0 because of the `>=`." },
      { h: "The size trap", p: "`a.size()` is not an `int`. It has an **unsigned** type, `size_t`, that cannot hold negative numbers. Take 1 from an unsigned 0 and you do not get -1. It wraps around to the largest number the type can hold.\n\nSo on an empty vector, a loop that runs up to `a.size() - 1` races off the end.\n\nThe cure is one habit: write `int n = a.size();` first, and do your sums with `n`.", code: `vector<int> none;                // empty
int n = none.size();
cout << n - 1 << " ";
if (none.size() - 1 > 1000) cout << "huge";`, out: "-1 huge", key: "Put the size in an int before you subtract from it." },
      { h: "Leave when you are done", p: "Looking for something? Return the moment you find it. There is no prize for reading the rest.\n\nBut you may only say \"not there\" **after the whole loop**. One wrong item proves nothing about the next one. A `return -1` inside the loop is one of the most common beginner bugs of all.\n\nWatch the `==` as well. It compares. A single `=` would write.", code: `int findFirst(const vector<int>& a, int x) {
    int n = a.size();
    for (int i = 0; i < n; i++)
        if (a[i] == x) return i;   // found, leave
    return -1;                     // looked everywhere
}
cout << findFirst({4, 7, 7}, 7) << " ";
cout << findFirst({4, 7, 7}, 5);`, out: "1 -1", key: "Say yes inside the loop. Say no only after it." },
      { h: "Three ways to hand over an array", p: "- `const vector<int>& a`: look, don't touch. No copy is made.\n- `vector<int>& a`: the caller's own array. What you change, the caller sees.\n- `vector<int> a`: a private copy. It costs one step per item, every time you call.\n\nPractice sites use the plain `&` nearly everywhere. That is fine: it means you may change the array, not that you must.", code: `void feedCopy(vector<int> a) { a[0] = 9; }
void feedReal(vector<int>& a) { a[0] = 9; }
vector<int> w = {1, 2};
feedCopy(w);
cout << w[0] << " ";   // only the copy got the 9
feedReal(w);
cout << w[0];`, out: "1 9", key: "const & to read, & to change, no & for a copy of your own." },
    ],
    questions: [
      { t: "mcq", d: 1, q: "Which values does i take in the loop `for (int i = 0; i < 4; i++)`?", o: ["0, 1, 2, 3", "1, 2, 3, 4", "0, 1, 2, 3, 4", "1, 2, 3"], why: "It starts at 0 and stops before 4: four values, matching the indexes of an array with 4 items." },
      { t: "out", d: 1, q: "What does this print?", code: `vector<int> a = {2, 4, 6};
int total = 0;
for (int x : a) total += x;
cout << total;`, o: ["12", "6", "246", "3"], why: "The total grows 2, 6, 12. It adds the items, not their count and not only the last one." },
      { t: "mcq", d: 1, q: "You want the biggest number in an array that may be all negative. What should `best` start as?", o: ["The first item", "Zero", "The size of the array", "Minus one"], why: "Starting at 0 or -1 can return a number that was never in the array. The first item is always a fair start." },
      { t: "num", d: 1, q: "You compare every item with its right neighbour in an array of 10. How many comparisons is that?", a: 9, why: "The last item has no right neighbour. Ten posts, nine gaps." },
      { t: "out", d: 2, q: "What does this print?", code: `vector<int> a = {5, 3, 8, 8, 1};
int best = 0;
for (int i = 0; i < 5; i++)
    if (a[i] > a[best]) best = i;
cout << best;`, o: ["2", "3", "8", "0"], why: "best holds an index. The second 8 is not greater than the first, so the first 8, at index 2, keeps its place." },
      { t: "bug", d: 2, q: "Should return the index of x, or -1 if x is missing. Which line is wrong?", code: `int findFirst(const vector<int>& a, int x) {
    int n = a.size();
    for (int i = 0; i < n; i++) {
        if (a[i] == x) return i;
        else return -1;
    }
    return -1;
}`, line: 5, fix: `        else continue;   // not this one, go on`, check: `assert(findFirst({4, 7, 1}, 1) == 2);
assert(findFirst({4, 7}, 4) == 0);
assert(findFirst({4}, 9) == -1);`, why: "Inside the loop it gives up after the very first item. `continue` moves on to the next round (leaving the line out does the same). Only the last line may say -1." },
      { t: "order", d: 2, q: "Rebuild the function that counts how often the next item is bigger.", lines: ["int rises(const vector<int>& a) {", "    int n = a.size(), count = 0;", "    for (int i = 0; i + 1 < n; i++)", "        if (a[i] < a[i + 1]) count++;", "    return count;", "}"], check: `assert(rises({1, 3, 2, 5}) == 2);
assert(rises({4}) == 0);
assert(rises({}) == 0);
assert(rises({1, 2, 3}) == 2);`, why: "The loop stops one early so that `a[i + 1]` always exists, and the count is returned after the loop." },
      { t: "multi", d: 2, q: "n is the size of a. Which loops visit every index of a exactly once? Pick all.", o: ["for (int i = 0; i < n; i++)", "for (int i = n - 1; i >= 0; i--)", "for (int i = 1; i <= n; i++)", "for (int i = 0; i < n - 1; i++)"], n: 2, why: "The second goes backwards but still covers everything. The third skips index 0 and steps past the end; the fourth never reaches the last item." },
      { t: "out", d: 3, q: "What does this print?", code: `int first = 0, second = 0;
vector<int> a = {7, 3, 9, 8};
for (int x : a) {
    if (x > first) {
        second = first;
        first = x;
    } else if (x > second) second = x;
}
cout << second;`, o: ["8", "7", "9", "3"], why: "When 9 arrives, 7 moves down to second. Then 8 does not beat 9 but does beat 7." },
      { t: "mcq", d: 3, q: "This check works on every array you try, until somebody passes an empty one. Why?", code: `bool sorted(const vector<int>& a) {
    for (int i = 0; i < a.size() - 1; i++)
        if (a[i] > a[i + 1]) return false;
    return true;
}`, o: ["a.size() - 1 wraps around to a huge number", "a.size() - 1 is -1, so i counts downwards", "The loop always runs at least once", "size() may not be called on an empty vector"], why: "An unsigned 0 minus 1 is enormous, so the loop starts and reads items that do not exist. Use `int n = a.size();` and `i + 1 < n`." },
    ],
    code: { title: "The Loudest Quack", level: "Warm-up",
      prompt: "Each duck in the row quacks once. `volumes[i]` is how loud duck `i` was.\n\nReturn the **index** of the loudest duck. If several share the top volume, return the first of them. If the array is empty, return `-1`.\n\nVolumes can be negative (some ducks are very shy).",
      sig: "int loudestQuack(const vector<int>& volumes)",
      tests: [{ args: [[3, 9, 4]], out: 1 }, { args: [[5, 8, 8, 2]], out: 1 }, { args: [[]], out: -1 }, { args: [[-7, -3, -9]], out: 1 }, { args: [[6]], out: 0 }, { args: [[1, 2, 3, 4, 5]], out: 4 }, { args: [[9, 1, 9]], out: 0 }, { args: [[0, 0, 0]], out: 0 }, { args: [[-1, 0]], out: 1 }],
      hints: ["Carry the index of the loudest duck so far, not its volume.", "Start with index 0 as the best. When does a later duck take over?", "If the array is empty return -1. Otherwise best = 0; for each i, if volumes[i] > volumes[best], set best = i. Return best."],
      sol: `int loudestQuack(const vector<int>& volumes) {
    int n = volumes.size();
    if (n == 0) return -1;
    int best = 0;              // an index, not a volume
    for (int i = 1; i < n; i++)     // > keeps the first
        if (volumes[i] > volumes[best]) best = i;
    return best;
}`,
      cx: { t: "O(n)", s: "O(1)" } },
    side: [{ t: "Max Consecutive Ones", slug: "max-consecutive-ones", d: "Easy" }, { t: "Fizz Buzz", slug: "fizz-buzz", d: "Easy" }, { t: "Largest Number At Least Twice of Others", slug: "largest-number-at-least-twice-of-others", d: "Easy" }],
  },
  { n: 3,
    goal: "Judge code by how its step count grows, not by a stopwatch.",
    bug: { name: "Stopwatch Weevil", blurb: "Times the code on ten items, says \"fast enough\", and goes home." },
    lesson: [
      { h: "Why not just time it?", p: "Run the same program twice and you get two different times. A new laptop is faster than an old one. A busy laptop is slower than a quiet one. C++ is fast enough to make even bad code look good on ten items.\n\nSo we count **steps** instead. A step is one simple action: read an item, compare two numbers, add, store. The number of steps depends only on the code and the input, not on the machine or the weather.", key: "Seconds describe the machine. Steps describe the code." },
      { h: "Steps as a formula", p: "Call the size of the input `n`. Then count.\n\nSumming an array takes 1 step to set up, 1 step per item, and 1 step to return: `n + 2`. For 10 items that is 12 steps, for a million items a million and two.\n\nThe exact count is a matter of taste. What matters is that the `n` part grows and the 2 does not.", code: `int sumOf(const vector<int>& a) {
    int s = 0;                // 1 step
    for (int x : a) s += x;   // n times
    return s;                 // 1 step
}
cout << sumOf({3, 4, 5});`, out: "12" },
      { h: "Whole numbers stay whole", p: "One C++ surprise before we go on. Divide an `int` by an `int` and you get an `int`: the part after the point is **thrown away**, not rounded. So `7 / 2` is 3. The remainder has its own operator: `7 % 2` is 1.\n\nThe trap is `1 / 2 * n`. It works from left to right, `1 / 2` is 0, and so the whole thing is 0. Write `n / 2`. If you want the fraction, make one side a `double`: `7 / 2.0`.", code: `int n = 7;
cout << n / 2 << " " << n % 2 << " ";
cout << 1 / 2 * n << " " << n / 2.0;`, out: "3 1 0 3.5", key: "int / int drops the fraction. % gives what is left over." },
      { h: "Double the input", p: "The best question to ask of any program: **what happens when n doubles?**\n\n- `5` steps: still 5\n- `n` steps: twice as many\n- `n²` steps: four times as many\n- `log n` steps: just one more\n\nThe last one is halving. Cut 1,000 in half again and again and you reach 1 after about 10 cuts. A million takes only about 20. A `while` loop does it: it repeats for as long as its condition holds.", code: `int halvings(int n) {
    int count = 0;
    while (n > 1) {
        n = n / 2;
        count++;
    }
    return count;
}
cout << halvings(1000) << " " << halvings(2000);`, out: "9 10" },
      { h: "Best, worst, average", p: "You search a row for a red duck, left to right. If you are lucky it is first: 1 step. If you are unlucky it is last, or missing: `n` steps. On average, if it is there, about `n / 2`.\n\nWe usually quote the **worst case**. It is a promise: however bad the input, it will not take longer than this.", key: "Unless someone says otherwise, count the worst case." },
    ],
    questions: [
      { t: "mcq", d: 1, q: "Why do we count steps instead of seconds?", o: ["Seconds change from machine to machine", "Seconds are too small to measure", "Counting steps makes the code run faster", "Steps are the same for every program"], why: "The same code takes different times on different computers, but the same number of steps." },
      { t: "num", d: 1, q: "A loop does 3 steps per item, plus 2 steps of set-up. How many steps for 10 items?", a: 32, why: "3 × 10 + 2 = 32. For big inputs the 2 hardly matters." },
      { t: "mcq", d: 1, q: "A program takes n² steps. You double n. The work becomes...", o: ["4 times as much", "2 times as much", "8 times as much", "2 steps more"], why: "(2n)² = 4n². Double the input, four times the work." },
      { t: "mcq", d: 1, q: "You search 500 unsorted items, left to right, for a value that is not there. How many do you check?", o: ["500", "250", "499", "1"], why: "You can only say \"not there\" after checking every item. This is the worst case." },
      { t: "num", d: 2, run: true, q: "What does this print?", code: `int steps = 0;
for (int i = 0; i < 5; i++) {
    steps++;
    for (int j = 0; j < 3; j++) steps++;
}
cout << steps;`, a: 20, why: "Each of the 5 rounds costs 1 + 3 steps, so 5 × 4 = 20." },
      { t: "num", d: 2, run: true, q: "What does this print?", code: `int n = 45, steps = 0;
while (n > 1) {
    n = n / 2;
    steps++;
}
cout << steps;`, a: 5, why: "45, 22, 11, 5, 2, 1: five halvings. `/` between two ints drops the fraction, so 45 / 2 is 22." },
      { t: "bug", d: 2, q: "Should count how many times n can be halved before it reaches 1. Which line is wrong?", code: `int halvings(int n) {
    int count = 0;
    while (n > 1) {
        count++;
        n = n - 2;
    }
    return count;
}`, line: 5, fix: `        n = n / 2;`, check: `assert(halvings(16) == 4);
assert(halvings(1) == 0);
assert(halvings(9) == 3);`, why: "Subtracting 2 takes about n / 2 steps. Dividing by 2 takes about log n. The two look alike and behave nothing alike." },
      { t: "multi", d: 2, q: "n goes from 100 to 200. Which step counts exactly double? Pick all.", o: ["5n", "n / 2", "n²", "100"], n: 2, why: "A constant factor such as 5 or 1/2 does not change the shape: twice the input, twice the steps. n² becomes four times as big and 100 stays put." },
      { t: "mcq", d: 3, q: "Program A takes 100n steps and program B takes n² steps. When does A become the faster one?", o: ["Once n passes 100", "Once n passes 10", "Once n passes 1,000", "Never, 100n is always more"], why: "They tie when 100n = n², which is n = 100. Below that B wins; above it A wins by more and more." },
      { t: "mcq", d: 3, q: "A red duck is hiding in a row of n, each place equally likely. How many ducks do you check on average, left to right?", o: ["About n / 2", "About n", "About log n", "About n² / 2"], why: "It might take 1 check or n, and the average of 1 to n is about half of n." },
    ],
    code: { title: "How Many Looks?", level: "Warm-up",
      prompt: "The duck has lost its hat. It looks in the boxes of a vector called `boxes` from left to right and stops as soon as it finds `hat`.\n\nReturn how many boxes it looked in. If the hat is in no box, the duck has looked in all of them.\n\nExample: with boxes `{4, 9, 2}` and hat `9`, the answer is 2.",
      sig: "int countLooks(const vector<int>& boxes, int hat)",
      tests: [{ args: [[4, 9, 2], 9], out: 2 }, { args: [[4, 9, 2], 7], out: 3 }, { args: [[4, 9, 2], 4], out: 1 }, { args: [[], 1], out: 0 }, { args: [[6, 6, 6], 6], out: 1 }, { args: [[1, 2, 3, 4, 5], 5], out: 5 }, { args: [[0, -1, -2], -2], out: 3 }, { args: [[8], 3], out: 1 }],
      hints: ["Keep a counter and add one for each box you open.", "Count the look first, then check whether the hat is there.", "looks = 0; for each box: add one to looks, and if the box holds the hat, return looks. After the loop, return looks."],
      sol: `int countLooks(const vector<int>& boxes, int hat) {
    int looks = 0;
    for (int box : boxes) {
        looks++;               // opening it is the step
        if (box == hat) return looks;
    }
    return looks;
}`,
      cx: { t: "O(n)", s: "O(1)" } },
    side: [{ t: "Number of Steps to Reduce a Number to Zero", slug: "number-of-steps-to-reduce-a-number-to-zero", d: "Easy" }, { t: "Count of Matches in Tournament", slug: "count-of-matches-in-tournament", d: "Easy" }],
  },
  { n: 4,
    goal: "Look at the loops in a piece of code and name its Big-O.",
    bug: { name: "Nested Loop Louse", blurb: "Puts a loop inside a loop inside a loop, then asks why your laptop is so warm." },
    lesson: [
      { h: "Keep the part that grows", p: "Say a program takes `3n² + 5n + 20` steps. At n = 1,000 the first part is 3,000,000 and the rest is 5,020. The rest is a rounding error.\n\n**Big-O** keeps only the fastest-growing part and drops its constant: `O(n²)`. It names the shape of the growth, not the exact count.", key: "Drop the constants, drop the small terms, keep the shape." },
      { h: "Side by side, or nested", p: "Two loops **one after the other**: add. n + n = 2n, which is still `O(n)`.\n\nTwo loops **one inside the other**: multiply. For each of the n outer rounds, the inner loop runs n times: `O(n²)`.\n\nIf the loops run over different arrays, use two letters: `O(n · m)`.", code: `int n = 100, side = 0, nested = 0;
for (int i = 0; i < n; i++) side++;
for (int i = 0; i < n; i++) side++;   // n + n

for (int i = 0; i < n; i++)
    for (int j = 0; j < n; j++)
        nested++;                     // n * n
cout << side << " " << nested;`, out: "200 10000" },
      { h: "Loops that shrink or jump", p: "The first loop below pairs every item with the later ones, so it gets shorter each round: (n - 1) + (n - 2) + ... + 0. That adds up to `n(n - 1) / 2`, half a square, so it is `O(n²)`.\n\nIn the second one `i` doubles (`i *= 2` means `i = i * 2`). 1, 2, 4, 8... it reaches n after about log n rounds: `O(log n)`. Whenever a loop multiplies or divides, think of a logarithm.", code: `int n = 1000, pairs = 0, jumps = 0;
for (int i = 0; i < n; i++)
    for (int j = i + 1; j < n; j++) pairs++;
for (int i = 1; i < n; i *= 2) jumps++;
cout << pairs << " " << jumps;`, out: "499500 10" },
      { h: "Loops in disguise", p: "Some loops hide inside a short line.\n\n- `vector<int> b = a;` copies every item: `O(n)`. So does a parameter `vector<int> a` without the `&`, on every single call.\n- `count(a.begin(), a.end(), x)` walks the whole array: `O(n)`. Library calls want to know where to start and stop. `begin()` marks the first item, `end()` the place just after the last.\n- `sort(a.begin(), a.end())` puts the items in order: `O(n log n)`.\n\nPut one of these inside a loop over n items and you have `O(n²)` without seeing a second `for`.", code: `vector<int> a = {3, 5, 3, 3};
cout << count(a.begin(), a.end(), 3);`, out: "3", key: "A copy is a loop. So is any call that must see every item." },
      { h: "When int is too small", p: "Big step counts bring a C++ trap. An `int` stops at 2,147,483,647. Go past it and the result is undefined behaviour, in practice often a wrong negative number. A `long long` reaches about nine billion billion.\n\nThe type of the box on the left does not help: in `long long p = n * n;` the product is still worked out as an `int`, and only then stored. Start with a long long instead: `1LL * n * n`.", code: `int n = 100000;
long long p = 1LL * n * n;   // 1LL is a long long 1
cout << p;`, out: "10000000000", key: "If a sum or product may pass two billion, make it long long." },
      { h: "The ladder", p: "From fast to slow:\n\n- `O(1)` constant\n- `O(log n)` halving\n- `O(n)` one pass\n- `O(n log n)` good sorting\n- `O(n²)` every pair\n- `O(2ⁿ)` every subset\n\nRule of thumb: C++ manages a few hundred million simple steps a second. With n = 100,000, one pass is over before you blink, but n² is ten billion steps. That is half a minute of staring at a cursor.", key: "Before you write code, multiply it out: does n² fit?" },
    ],
    questions: [
      { t: "mcq", d: 1, q: "A program takes 4n + 100 steps. What is that in its simplest Big-O form?", o: ["O(n)", "O(4n)", "O(n + 100)", "O(100)"], why: "Drop the constant 4 and the fixed 100. What is left is the shape: a straight line in n." },
      { t: "mcq", d: 1, q: "One loop over n items ends, and then a second loop over the same n items starts. Together they are...", o: ["O(n)", "O(n²)", "O(log n)", "O(2ⁿ)"], why: "One after the other means add: n + n = 2n, which is O(n). Only nested loops multiply." },
      { t: "mcq", d: 1, q: "A sum kept in an int grows past 2,147,483,647. What does C++ promise?", o: ["Nothing, it is undefined behaviour", "It turns into a long long by itself", "The program stops with an error", "The sum stays at the largest int"], why: "Overflow of an int is undefined behaviour, and in practice you often get a wrong negative number. Use long long from the start." },
      { t: "mcq", d: 1, q: "What is the Big-O of this loop?", code: `int i = n;
while (i > 1) i = i / 2;`, o: ["O(log n)", "O(n)", "O(n²)", "O(1)"], why: "Each round halves i, so it takes about log n rounds to get down to 1." },
      { t: "num", d: 2, run: true, q: "What does this print?", code: `int n = 7, steps = 0;
for (int i = 0; i < n; i++)
    for (int j = i + 1; j < n; j++)
        steps++;
cout << steps;`, a: 21, why: "6 + 5 + 4 + 3 + 2 + 1 + 0 = 21, which is n(n - 1) / 2. It counts every pair once." },
      { t: "mcq", d: 2, q: "What is the Big-O of this code?", code: `for (int i = 0; i < n; i++)
    for (int j = 0; j < 10; j++)
        cout << i * j << " ";`, o: ["O(n)", "O(n²)", "O(10)", "O(log n)"], why: "The inner loop always runs 10 times, however big n is. 10n steps is O(n). Nested does not always mean squared." },
      { t: "bug", d: 2, q: "Should count the pairs of different positions that hold the same value. Which line is wrong?", code: `int samePairs(const vector<int>& a) {
    int n = a.size(), hits = 0;
    for (int i = 0; i < n; i++)
        for (int j = i; j < n; j++)
            if (a[i] == a[j]) hits++;
    return hits;
}`, line: 4, fix: `        for (int j = i + 1; j < n; j++)`, check: `assert(samePairs({1, 2, 1}) == 1);
assert(samePairs({3, 3, 3}) == 3);
assert(samePairs({}) == 0);`, why: "Starting at i pairs every item with itself. The partner has to start at i + 1." },
      { t: "multi", d: 2, q: "Which step counts are O(n²) and no better? Pick all.", o: ["n(n - 1) / 2", "n² + 50n", "n + 1,000,000", "n log n"], n: 2, why: "Half a square is still a square, and 50n is the smaller term. A huge constant does not grow at all, and n log n is far below n²." },
      { t: "mcq", d: 3, q: "What is the Big-O of this code?", code: `int work = 0;
for (int i = 0; i < n; i++)
    for (int j = 1; j < n; j *= 2)
        work++;`, o: ["O(n log n)", "O(n²)", "O(log n)", "O(n)"], why: "The inner loop doubles j, so it costs log n. It runs once for each of the n outer rounds: multiply." },
      { t: "mcq", d: 3, q: "How does the work of `total` grow with the number of items n in a?", code: `int itemAt(vector<int> a, int i) { return a[i]; }

int total(const vector<int>& a) {
    int n = a.size(), sum = 0;
    for (int i = 0; i < n; i++) sum += itemAt(a, i);
    return sum;
}`, o: ["O(n²)", "O(n)", "O(n log n)", "O(1)"], why: "`itemAt` takes its array without `&`, so each call copies all n items to read one. That is n calls times n steps. A `const vector<int>&` makes it O(n)." },
    ],
    code: { title: "Everybody Says Hello", level: "Easy",
      prompt: "Ducks meet on the pond, and every **pair** of ducks says hello once. `volume[i]` is how loud duck `i` is. A hello between two ducks is as loud as both together: their volumes added up.\n\nReturn the loudness of all the hellos added up. Fewer than two ducks make no hello, so return 0.\n\nExample: `{1, 2, 3}` gives (1 + 2) + (1 + 3) + (2 + 3) = 12.\n\nThere can be 500,000 ducks, so do not go pair by pair. Volumes go from 0 to 1,000,000,000, and the answer may not fit in an `int`.",
      sig: "long long helloNoise(const vector<int>& volume)",
      tests: [{ args: [[1, 2, 3]], out: 12 }, { args: [[5, 5]], out: 10 }, { args: [[7]], out: 0 }, { args: [[]], out: 0 }, { args: [[1, 1, 1, 1]], out: 12 }, { args: [[10, 0, 4]], out: 28 }, { args: [[1000000000, 1000000000, 1000000000]], out: 6000000000 }, { args: [[0, 0, 0, 0, 0]], out: 0 }],
      perf: { make: () => { const a = []; for (let i = 0; i < 500000; i++) a.push((i * 7919) % 1000); return [a]; }, out: 124874750250000, note: "500,000 ducks. That is 125 billion hellos, so do not count them one at a time.",
        slow: `long long helloNoise(const vector<int>& volume) {
    int n = volume.size();
    long long noise = 0;
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            noise += volume[i] + volume[j];
    return noise;
}` },
      hints: ["Pick one duck. In how many hellos does its volume appear?", "Every duck meets the n - 1 others, so its volume is counted n - 1 times.", "Add up all the volumes in a long long, then multiply the total by n - 1. With no ducks at all, return 0."],
      sol: `long long helloNoise(const vector<int>& volume) {
    int n = volume.size();
    long long sum = 0;
    for (int v : volume) sum += v;
    if (n < 2) return 0;    // nobody to greet
    return sum * (n - 1);   // each greets n - 1 others
}`,
      cx: { t: "O(n)", s: "O(1)" } },
    side: [{ t: "Number of Good Pairs", slug: "number-of-good-pairs", d: "Easy" }, { t: "Sum of All Odd Length Subarrays", slug: "sum-of-all-odd-length-subarrays", d: "Easy" }],
  },
  { n: 5,
    goal: "Know which inserts are cheap and which ones shove everybody along.",
    bug: { name: "Shifty Shieldbug", blurb: "Pushes in at the front of the queue, so everyone behind has to shuffle back a step." },
    lesson: [
      { h: "No gaps allowed", p: "The items of an array sit shoulder to shoulder. That is what makes reading so quick. It is also what makes inserting slow.\n\nTo put a new item at index `i`, every item from `i` onwards must move one place to the right. In an array of `n` items that is `n - i` moves. At the front, everybody moves. At the end, nobody does.", key: "The closer to the front, the more items have to move." },
      { h: "Making room", p: "Which item moves first? If you copy `a[0]` into `a[1]`, the old `a[1]` is gone before you could save it. So start from the **back**: the last item steps into the empty place, then the one before it, and so on.\n\n`push_back(x)` adds an item at the end. Here it makes one spare place, and the loop then shifts everyone into it.", code: `void insertAt(vector<int>& a, int i, int x) {
    a.push_back(0);               // one spare place
    int last = a.size() - 1;
    for (int k = last; k > i; k--)
        a[k] = a[k - 1];          // shift right
    a[i] = x;
}
vector<int> a = {5, 6, 7};
insertAt(a, 1, 9);
for (int x : a) cout << x << " ";`, out: "5 9 6 7", key: "Making room? The last item moves first." },
      { h: "Closing the gap", p: "Deleting is the mirror image. Take out the item at `i`, and everyone to its right moves one place **left**. This time you start next to the gap.\n\nDeleting at index `i` moves `n - i - 1` items. Deleting the last item moves none.\n\n`pop_back()` drops the last item. It gives **nothing** back. If you want the value, read it first with `a.back()`.", code: `void removeAt(vector<int>& a, int i) {
    int n = a.size();
    for (int k = i; k + 1 < n; k++)
        a[k] = a[k + 1];    // shift left
    a.pop_back();           // drop the spare copy
}
vector<int> a = {5, 9, 6, 7};
removeAt(a, 1);
for (int x : a) cout << x << " ";`, out: "5 6 7" },
      { h: "The library does the shoving", p: "`vector` has both of these built in, with the same cost.\n\n- At the **end**: `push_back`, `pop_back`. No moves: `O(1)`.\n- Anywhere else: `insert`, `erase`. They shift: `O(n)`.\n\nThey do not take an index. They take an **iterator**, a marker that points at a place. `a.begin()` marks place 0, so `a.begin() + i` marks place `i`.\n\nOne slow call is fine. A slow call inside a loop turns `O(n)` into `O(n²)`, and that is how it bites.", code: `vector<int> a = {5, 6, 7};
a.insert(a.begin(), 9);      // 9 5 6 7
a.erase(a.begin() + 2);      // 9 5 7
for (int x : a) cout << x << " ";`, out: "9 5 7" },
      { h: "Everyone slid, so look again", p: "After an `erase`, the next item sits in the place you were just looking at. A loop that steps on with `i++` jumps right over it. Below, the second 2 survives.\n\nStep forward only when you did **not** erase. And throw away old markers. After an `erase`, every iterator or reference from that place on is **invalid**. After an `insert`, trust none of them. Using one is undefined behaviour. Get a fresh one from `begin()`.", code: `vector<int> a = {2, 2, 5};
for (int i = 0; i < (int)a.size(); i++)
    if (a[i] == 2) a.erase(a.begin() + i);
for (int x : a) cout << x << " ";`, out: "2 5", key: "After an erase, the same index holds the next item." },
      { h: "If order does not matter", p: "Sometimes nobody cares who stands where. Then there is a neat trick for deleting: copy the **last** item into the hole and drop the last place.\n\nOne write, one pop, `O(1)`. The order changes, so never do this to a sorted array.", code: `void quickRemove(vector<int>& a, int i) {
    a[i] = a.back();   // last item fills the hole
    a.pop_back();
}
vector<int> a = {5, 6, 7, 8};
quickRemove(a, 0);
for (int x : a) cout << x << " ";`, out: "8 6 7", key: "Order not needed? Fill the hole with the last item." },
    ],
    questions: [
      { t: "mcq", d: 1, q: "A vector has 1,000 items. Where is it cheapest to add one more?", o: ["At the end", "At the front", "In the middle", "It costs the same everywhere"], why: "At the end nobody has to move. At the front all 1,000 items do." },
      { t: "num", d: 1, q: "A vector has 8 items. You insert a new one at index 0. How many items have to move?", a: 8, why: "Everything from index 0 onwards moves one place right, and that is all 8." },
      { t: "out", d: 1, q: "What does this print?", code: `vector<int> a = {1, 2, 3};
a.insert(a.begin() + 1, 9);
for (int x : a) cout << x << " ";`, o: ["1 9 2 3", "9 1 2 3", "1 2 9 3", "1 9 3"], why: "The new item ends up at index 1, and the old items from index 1 on move right. Nothing is overwritten." },
      { t: "mcq", d: 1, q: "You want the last item of a in x, and you want it gone from a. What do you write?", o: ["int x = a.back(); a.pop_back();", "int x = a.pop_back();", "int x = a[a.size()]; a.pop_back();", "a.pop_back(); int x = a.back();"], why: "`pop_back` returns nothing, so the second does not compile. Read with `back()` first, then pop. The other way round you read the wrong item." },
      { t: "num", d: 2, q: "A vector has 10 items. You erase the one at index 3. How many items move left?", a: 6, why: "The items at indexes 4 to 9 move, and that is n - i - 1 = 10 - 3 - 1 = 6." },
      { t: "bug", d: 2, q: "Should insert x at index i of a. Which line is wrong?", code: `void insertAt(vector<int>& a, int i, int x) {
    a.push_back(0);
    int last = a.size() - 1;
    for (int k = last; k > i; k--)
        a[k] = a[k + 1];
    a[i] = x;
}`, line: 5, fix: `        a[k] = a[k - 1];`, check: `vector<int> a = {1, 2, 3}, b;
insertAt(a, 1, 9);
assert((a == vector<int>{1, 9, 2, 3}));
insertAt(b, 0, 5);
assert((b == vector<int>{5}));`, why: "To shift right, each place takes the value from its left neighbour, k - 1." },
      { t: "order", d: 2, q: "Rebuild the function that deletes the item at index i by hand.", lines: ["void removeAt(vector<int>& a, int i) {", "    int n = a.size();", "    for (int k = i; k + 1 < n; k++)", "        a[k] = a[k + 1];", "    a.pop_back();", "}"], check: `vector<int> a = {5, 6, 7, 8}, b = {4}, c = {1, 2};
removeAt(a, 1);
removeAt(b, 0);
removeAt(c, 1);
assert((a == vector<int>{5, 7, 8}));
assert(b.empty());
assert((c == vector<int>{1}));`, why: "First close the gap. That leaves a spare copy of the last item, which `pop_back` removes." },
      { t: "out", d: 2, q: "What does this print?", code: `vector<int> a = {10, 20, 30, 40};
a[1] = a.back();
a.pop_back();
for (int x : a) cout << x << " ";`, o: ["10 40 30", "10 30 40", "10 20 30", "10 40 30 40"], why: "The last item fills the hole at index 1 and the last place is dropped. Fast, but the order has changed." },
      { t: "mcq", d: 3, q: "a starts with n items. How does the total work of this loop grow? (`empty()` asks whether the size is 0.)", code: `while (!a.empty()) {
    cout << a[0] << " ";
    a.erase(a.begin());
}`, o: ["O(n²)", "O(n)", "O(n log n)", "O(1)"], why: "Each erase at the front shifts everyone who is left: (n - 1) + (n - 2) + ... + 0, which is about n² / 2." },
      { t: "out", d: 3, q: "This tries to shift everything right, but starts at the wrong end. What does it print?", code: `vector<int> a = {1, 2, 3, 0};
for (int k = 1; k < 4; k++) a[k] = a[k - 1];
for (int x : a) cout << x << " ";`, o: ["1 1 1 1", "1 1 2 3", "0 1 2 3", "1 2 3 3"], why: "The 1 is written over the 2 before the 2 was saved, and then gets copied all the way along." },
    ],
    code: { title: "Move That Duck", level: "Easy",
      prompt: "Ducks swim in a row. The duck at index `start` wants to be at index `goal` instead. The ducks in between shuffle along by one place to make that work, and everyone else stays put.\n\nChange the vector `row` itself. There is nothing to return. Both indexes are always valid.\n\nExample: `{1, 2, 3, 4, 5}` with start 0 and goal 3 becomes `{2, 3, 4, 1, 5}`. Duck 1 is now at index 3.",
      sig: "void moveDuck(vector<int>& row, int start, int goal)", inplace: 0,
      tests: [{ args: [[1, 2, 3, 4, 5], 0, 3], out: [2, 3, 4, 1, 5] }, { args: [[1, 2, 3, 4, 5], 4, 1], out: [1, 5, 2, 3, 4] }, { args: [[7, 8, 9], 1, 1], out: [7, 8, 9] }, { args: [[6], 0, 0], out: [6] }, { args: [[1, 2], 0, 1], out: [2, 1] }, { args: [[1, 2], 1, 0], out: [2, 1] }, { args: [[3, 3, 5, 3], 2, 0], out: [5, 3, 3, 3] }, { args: [[10, 20, 30, 40, 50, 60], 0, 5], out: [20, 30, 40, 50, 60, 10] }],
      hints: ["Hold the moving duck in a variable. Now there is a hole where it was.", "If the goal is to the right, the ducks in between each step left. If it is to the left, they step right.", "duck = row[start]. While start < goal: row[start] = row[start + 1], start++. While start > goal: row[start] = row[start - 1], start--. Then row[goal] = duck."],
      sol: `void moveDuck(vector<int>& row, int start, int goal) {
    int duck = row[start];     // leaves a hole at start
    while (start < goal) {     // walk the hole right
        row[start] = row[start + 1];
        start++;
    }
    while (start > goal) {     // or walk it left
        row[start] = row[start - 1];
        start--;
    }
    row[goal] = duck;
    // Also right: erase the duck, then insert it at goal.
}`,
      cx: { t: "O(n)", s: "O(1)" } },
    side: [{ t: "Create Target Array in the Given Order", slug: "create-target-array-in-the-given-order", d: "Easy" }, { t: "Duplicate Zeros", slug: "duplicate-zeros", d: "Easy" }],
  },
  { n: 6,
    goal: "See why push_back is cheap even though a block of memory cannot grow.",
    bug: { name: "Resize Roach", blurb: "Moves house for every new sock. Copies the whole array each time one item arrives." },
    lesson: [
      { h: "A block cannot stretch", p: "Memory is handed out in blocks of a fixed size. If your array fills its block, it cannot simply spill over: the next bytes may belong to somebody else.\n\nYet a `vector` grows all day long. It manages that by keeping **spare places**. So there are two numbers:\n\n- **size**: how many items are in use, `v.size()`\n- **capacity**: how many places are reserved, `v.capacity()`", key: "Size is what you use. Capacity is what you have reserved." },
      { h: "Full? Move house", p: "While there is a spare place, `push_back` writes one value. Cheap.\n\nWhen size equals capacity, it reserves a new block **twice as big**, copies everything across, and then adds the item. Such an array is called a **dynamic array**.\n\nHere is a small one of our own. A `struct` bundles variables with the functions that use them, and `vector<int> bigger(n)` makes n zeros.", code: `struct DynArray {
    vector<int> block = {0};     // room for one item
    int size = 0;                // places in use

    void push(int x) {
        int room = block.size();
        if (size == room) {      // full: move house
            vector<int> bigger(2 * room);
            for (int i = 0; i < size; i++)
                bigger[i] = block[i];
            block = bigger;
        }
        block[size] = x;
        size++;
    }
};
DynArray d;
for (int x : {5, 6, 7}) d.push(x);
cout << d.size << " of " << d.block.size();`, out: "3 of 4" },
      { h: "Why doubling is cheap", p: "Start with capacity 1 and push 16 items. The moves copy 1, 2, 4 and 8 items. Together: 15 copies for 16 pushes, less than one each.\n\nThat always works out. The last move is the biggest, and all the earlier ones together are smaller still. So `n` pushes cost fewer than `2n` copies.\n\nOne push may be slow, but the **average** is constant. That is called **amortised** `O(1)`.", key: "Rare big moves, many free rides: push_back is O(1) on average." },
      { h: "Why growing by one is a disaster", p: "What if the array added only **one** place each time? Then nearly every push copies everything: 1 + 2 + 3 + ... That is the half square from level 4, `O(n²)`.\n\nGrowing by 100 places is no cure. It moves 100 times less often, but the total is still a square.\n\nThe growth must be a **factor**. Real vectors use 2 or 1.5. (`continue` below skips to the next round.)", code: `int copies(int n, bool doubling) {
    int cap = 1, total = 0;
    for (int size = 0; size < n; size++) {
        if (size < cap) continue;   // a spare place
        total += size;
        if (doubling) cap *= 2;
        else cap++;
    }
    return total;
}
cout << copies(1000, true) << " ";
cout << copies(1000, false);`, out: "1023 499500" },
      { h: "The old address", p: "Moving house has a nasty side effect in C++. A reference such as `int& first = v[0];` remembers an **address**. After a `push_back` that moves the items, it still points into the old block, which is gone. It **dangles**, and using it is undefined behaviour. Iterators suffer the same fate.\n\nAn index is only a distance from the start, so it survives every move.", code: `vector<int> v = {4, 5, 6};
// int& mid = v[1];  would dangle after the push
int mid = 1;         // an index stays good
v.push_back(7);
v[mid] = 50;
cout << v[1];`, out: "50", key: "After a push_back, trust indexes, not old references." },
      { h: "reserve is not resize", p: "If you know that n items will come, `v.reserve(n)` books the places in advance and saves all the moves. But booked is not used: the size is still 0, and `v[0]` is still out of range. Add items with `push_back`.\n\n`v.resize(n)` makes n real items, all zero. So does `vector<int> v(n)`. Now you may write `v[0] = 5`.\n\nMix these two up and you either write into empty air or end up with n zeros in front of your data.", code: `vector<int> a, b;
a.reserve(100);     // room booked, still empty
b.resize(100);      // 100 real zeros
b.push_back(7);
cout << a.size() << " " << b.size();`, out: "0 101" },
    ],
    questions: [
      { t: "num", d: 1, q: "A vector has size 5 and capacity 8. How many more items fit before it has to move?", a: 3, why: "8 - 5 = 3 spare places. The item after those triggers a move." },
      { t: "out", d: 1, q: "What does this print?", code: `vector<int> v;
v.reserve(10);
v.push_back(7);
cout << v.size();`, o: ["1", "10", "11", "0"], why: "`reserve` books ten places but adds no items. Only the push does, so the size is 1. With `resize(10)` it would have been 11." },
      { t: "mcq", d: 1, q: "The vector is full and you push one more item. What happens?", o: ["All items move to a bigger block", "The oldest item is dropped to make room", "The block is stretched by one place", "The new item starts a second array"], why: "A block cannot stretch, so the vector reserves a bigger one and moves everything there." },
      { t: "mcq", d: 1, q: "push_back is \"amortised O(1)\". What does that mean?", o: ["Averaged over many pushes, each is O(1)", "Every single push takes O(1) steps", "A push is O(1) while the vector is small", "A push is O(1) if the items are sorted"], why: "Now and then one push copies everything, but those are so rare that the average stays constant." },
      { t: "num", d: 2, q: "Capacity starts at 1 and doubles whenever the array is full. What is it after 9 pushes?", a: 16, why: "It goes 1, 2, 4, 8, 16. The ninth item does not fit in 8 places." },
      { t: "bug", d: 2, q: "Should count the copies made by n pushes when the capacity doubles. Which line is wrong?", code: `int countCopies(int n) {
    int cap = 1, copies = 0;
    for (int size = 0; size < n; size++) {
        if (size < cap) continue;
        copies += size;
        cap += 1;
    }
    return copies;
}`, line: 6, fix: `        cap *= 2;`, check: `assert(countCopies(9) == 15);
assert(countCopies(1) == 0);
assert(countCopies(4) == 3);`, why: "Adding one place at a time means a full copy on almost every push. Doubling makes full copies rare." },
      { t: "order", d: 2, q: "Rebuild the function that copies a full block into one twice as big.", lines: ["vector<int> grow(const vector<int>& data) {", "    int n = data.size();", "    vector<int> bigger(2 * n);", "    for (int i = 0; i < n; i++)", "        bigger[i] = data[i];", "    return bigger;", "}"], check: `assert((grow({1, 2}) == vector<int>{1, 2, 0, 0}));
assert((grow({7}) == vector<int>{7, 0}));`, why: "Reserve the new block, copy item by item, and hand it over. This is the part that costs O(n)." },
      { t: "num", d: 2, run: true, q: "This array grows by 4 places at a time. How many copies does the code count?", code: `int cap = 4, copies = 0;
for (int size = 0; size < 13; size++) {
    if (size == cap) {
        copies += size;
        cap += 4;
    }
}
cout << copies;`, a: 24, why: "It moves when it holds 4, 8 and 12 items: 4 + 8 + 12 = 24. Each move is bigger than the last, and they come just as often." },
      { t: "mcq", d: 3, q: "An array adds 100 places each time it is full. How many copies do n pushes need in total?", o: ["O(n²)", "O(n)", "O(n log n)", "O(1)"], why: "100 + 200 + 300 + ... up to n is about n² / 200. The constant is small but the shape is still a square." },
      { t: "mcq", d: 3, q: "What is wrong with this code?", code: `vector<int> v = {1, 2, 3};
int& first = v[0];
v.push_back(4);
first = 10;`, o: ["The push may move the items, so first may dangle", "first is a copy, so v[0] stays 1", "push_back is not allowed while first exists", "Nothing, first always names v[0]"], why: "`first` remembers an address in the old block. If the push moved everything, that block is gone and the write is undefined behaviour. Keep the index 0 instead." },
    ],
    code: { title: "The Growing Nest", level: "Easy",
      prompt: "A nest starts with room for **1** duckling. Ducklings arrive one at a time.\n\nIf the nest is full when a new one arrives, the family builds a nest **twice as big** and carries every duckling that is already there across. Each one carried counts as one carry. Then the newcomer steps in.\n\nReturn `{room, carries}`: how much room the nest has after `n` ducklings have arrived, and how many carries were made in total. `n` is between 0 and 1,000,000.",
      sig: "vector<int> growingNest(int n)",
      tests: [{ args: [1], out: [1, 0] }, { args: [3], out: [4, 3] }, { args: [5], out: [8, 7] }, { args: [0], out: [1, 0] }, { args: [2], out: [2, 1] }, { args: [8], out: [8, 7] }, { args: [9], out: [16, 15] }, { args: [1000], out: [1024, 1023] }, { args: [1000000], out: [1048576, 1048575] }],
      hints: ["You could play it through duckling by duckling. Track the room, the number inside and the carries.", "The nest is only ever left when it is full, so the ducklings carried are exactly the old room.", "room = 1, carries = 0. While room < n: add room to carries, then double room. Return {room, carries}."],
      sol: `vector<int> growingNest(int n) {
    int room = 1, carries = 0;
    while (room < n) {       // too small for n ducklings
        carries += room;     // a full nest is carried over
        room *= 2;
    }
    return {room, carries};
}`,
      cx: { t: "O(log n)", s: "O(1)" } },
    side: [{ t: "Plus One", slug: "plus-one", d: "Easy" }, { t: "Build an Array With Stack Operations", slug: "build-an-array-with-stack-operations", d: "Medium" }],
  },
  { n: 7,
    goal: "Address a grid by row and column, and walk it in any order.",
    bug: { name: "Transposed Tick", blurb: "Swaps row and column. Invisible while the grid is square, so it waits for your demo." },
    lesson: [
      { h: "A row of rows", p: "A grid is a vector whose items are vectors: `vector<vector<int>>`. `grid[2]` is a whole row. `grid[2][5]` is one cell in it: **row first, then column**.\n\nThe number of rows is `grid.size()`. The number of columns is the size of one row, `grid[0].size()`. An empty grid has no row 0, so check for that first.\n\nMaths class uses (x, y), across first. Grids are the other way round, and half of all grid bugs live in that gap.", code: `vector<vector<int>> grid = {{1, 2, 3}, {4, 5, 6}};
cout << grid[1][2] << " ";       // row 1, column 2
cout << grid.size() << " ";      // rows
cout << grid[0].size();          // columns`, out: "6 2 3", key: "Row first, then column: grid[r][c]." },
      { h: "Building an empty grid", p: "`vector<int> row(4, 0)` makes four zeros: how many, then which value. A grid is the same idea one level up: how many rows, and what each row looks like.\n\nMind the brackets. Round ones **describe** the vector, curly ones **list** its items. So `vector<int>(4, 0)` holds four zeros, but `vector<int>{4, 0}` holds a 4 and a 0.", code: `int rows = 2, cols = 4;
vector<vector<int>> g(rows, vector<int>(cols, 0));
g[1][3] = 5;
cout << g[0][3] << g[1][3] << " ";
vector<int> p(4, 0), q{4, 0};
cout << p.size() << " " << q.size();`, out: "05 4 2" },
      { h: "Two loops, one visit each", p: "An outer loop over rows and an inner loop over columns visit every cell once. The cost is rows × columns. Yes, the loops are nested, but no cell is read twice, so this is as good as it gets.\n\nRows on the outside is also kinder to the machine: the items of one row lie side by side in memory.\n\nIn a square grid of side n, the main diagonal has `r == c`, and the other one has `r + c == n - 1`." },
      { h: "Copying a row by accident", p: "`auto` lets the compiler fill in the type. It fills in a plain type, and plain means **copy**. So `for (auto row : g)` copies every row. That is slow, and writing to `row` changes nothing in the grid.\n\nWith `for (auto& row : g)`, `row` is the real one. If you only read, write `const auto& row`.\n\nThe same goes for `vector<int> top = g[0];`. That is a copy, not a handle on the grid.", code: `vector<vector<int>> g(2, vector<int>(2, 0));
for (auto row : g) row[0] = 1;    // lost
for (auto& row : g) row[1] = 2;   // kept
cout << g[0][0] << g[0][1];`, out: "02", key: "auto copies. auto& is the thing itself." },
      { h: "Neighbours, safely", p: "A cell has up to four neighbours: up, down, left, right. Corner cells have only two. So check that you are inside the grid **before** you look. `||` means \"or\", `&&` means \"and\". Both stop as soon as the answer is clear.\n\nKeep the four steps in two small tables and loop over them (`int dr[]` is a plain array of fixed size). You will meet this loop again in every maze and island problem.", code: `using Grid = vector<vector<int>>;   // a shorter name

int sumAround(const Grid& g, int r, int c) {
    int rows = g.size(), cols = g[0].size(), sum = 0;
    int dr[] = {-1, 1, 0, 0}, dc[] = {0, 0, -1, 1};
    for (int k = 0; k < 4; k++) {
        int nr = r + dr[k], nc = c + dc[k];
        if (nr < 0 || nr >= rows) continue;
        if (nc < 0 || nc >= cols) continue;
        sum += g[nr][nc];
    }
    return sum;
}
cout << sumAround({{1, 2, 3}, {4, 5, 6}}, 0, 1);`, out: "9", key: "Check the border before you look at the cell." },
      { h: "Flat grids", p: "Memory has no rows, only one long line. So a grid can also be stored in one plain vector, row after row. With `cols` columns, cell (r, c) lands at `r * cols + c`: skip r full rows, then c more.\n\nBack again: `r = i / cols` and `c = i % cols`. Here it is handy that `/` throws the fraction away." },
    ],
    questions: [
      { t: "mcq", d: 1, q: "In grid[2][5], what does the 2 stand for?", o: ["The row", "The column", "The number of rows", "The value in the cell"], why: "The first index picks a row out of the vector of rows. The second picks a place within it." },
      { t: "out", d: 1, q: "What does this print?", code: `vector<vector<int>> g = {{1, 2, 3}, {4, 5, 6}};
cout << g[1][0];`, o: ["4", "2", "1", "5"], why: "g[1] is the second row, {4, 5, 6}, and its item 0 is 4. If you said 2, you read the column first." },
      { t: "num", d: 1, q: "A grid has 4 rows and 7 columns. How many cells does a full walk visit?", a: 28, why: "4 × 7 = 28. The cost of a grid walk is rows times columns." },
      { t: "mcq", d: 1, q: "How do you get the number of columns of a grid g that is not empty?", o: ["g[0].size()", "g.size()", "g.size() - 1", "g.size()[0]"], why: "`g.size()` counts rows. The columns are the items in one row, so measure a row." },
      { t: "out", d: 2, q: "What does this print?", code: `vector<vector<int>> g = {{1, 2, 3},
                         {4, 5, 6},
                         {7, 8, 9}};
for (int i = 0; i < 3; i++)
    cout << g[i][2 - i] << " ";`, o: ["3 5 7", "1 5 9", "7 5 3", "3 6 9"], why: "The column goes 2, 1, 0 while the row goes 0, 1, 2. That is the diagonal from the top right to the bottom left." },
      { t: "bug", d: 2, q: "Should add up column c of the grid g. Which line is wrong?", code: `int columnSum(const vector<vector<int>>& g, int c) {
    int rows = g.size(), total = 0;
    for (int r = 0; r < rows; r++)
        total += g[c][r];
    return total;
}`, line: 4, fix: `        total += g[r][c];`, check: `assert(columnSum({{1, 2}, {3, 4}, {5, 6}}, 1) == 12);
assert(columnSum({{1, 2}, {3, 4}, {5, 6}}, 0) == 9);`, why: "r runs over the rows, so it belongs in the first pair of brackets. With c first you walk along a row." },
      { t: "order", d: 2, q: "Rebuild the function that counts the cells equal to x.", lines: ["int countCells(const vector<vector<int>>& g, int x) {", "    int hits = 0;", "    for (const auto& row : g)", "        for (int cell : row)", "            if (cell == x) hits++;", "    return hits;", "}"], check: `assert(countCells({{1, 2}, {2, 2}}, 2) == 3);
assert(countCells({{1}, {3}}, 5) == 0);
assert(countCells({}, 1) == 0);`, why: "Rows on the outside, cells on the inside, and the return after both loops have finished." },
      { t: "num", d: 2, q: "A grid with 6 columns is stored flat, row after row. At which index is row 3, column 4? (All count from 0.)", a: 22, why: "Skip 3 full rows of 6, then 4 more: 3 × 6 + 4 = 22." },
      { t: "out", d: 3, q: "What does this print?", code: `vector<vector<int>> g(2, vector<int>(2, 1));
for (auto row : g) row[0] = 5;
for (auto& row : g) row[1] = 7;
vector<int> top = g[0];
top[0] = 9;
cout << g[0][0] << g[0][1];`, o: ["17", "57", "97", "11"], why: "`auto row` and `top` are copies, so the 5 and the 9 never reach the grid. `auto& row` is the real row, so the 7 stays." },
      { t: "mcq", d: 3, q: "You turn an n × n grid clockwise by 90 degrees. Where does the cell at (row r, column c) end up?", o: ["(c, n - 1 - r)", "(c, r)", "(n - 1 - c, r)", "(n - 1 - r, c)"], why: "Test it on the top left corner, (0, 0): it moves to the top right, (0, n - 1). Only the first formula does that." },
    ],
    code: { title: "Peak Pads", level: "Easy",
      prompt: "The pond is a grid of lily pads. `pads[r][c]` is the height of one pad.\n\nA **peak** is a pad that is strictly higher than each of its neighbours up, down, left and right. Pads at the border have fewer neighbours; only the ones that exist count.\n\nReturn the number of peaks. An empty pond `{}` has none, and a pond with a single pad has one.",
      sig: "int countPeaks(const vector<vector<int>>& pads)",
      tests: [{ args: [[[1, 2, 1], [2, 5, 2], [1, 2, 1]]], out: 1 }, { args: [[[9, 1, 9], [1, 1, 1], [9, 1, 9]]], out: 4 }, { args: [[[7]]], out: 1 }, { args: [[]], out: 0 }, { args: [[[3, 3], [3, 3]]], out: 0 }, { args: [[[1, 5, 2, 6]]], out: 2 }, { args: [[[4], [2], [8], [8]]], out: 1 }, { args: [[[-5, -9, -5], [-9, -1, -9]]], out: 3 }, { args: [[[1, 2, 3, 4], [2, 3, 4, 5]]], out: 1 }],
      hints: ["Visit every pad with two loops and ask one question: is this a peak?", "Loop over the four steps up, down, left, right, and skip any that leave the grid.", "If there are no rows return 0. For each pad assume it is a peak. If any neighbour inside the grid is as high or higher, it is not. Count the ones that survive."],
      sol: `using Grid = vector<vector<int>>;

bool isPeak(const Grid& pads, int r, int c) {
    int rows = pads.size(), cols = pads[0].size();
    int dr[] = {-1, 1, 0, 0}, dc[] = {0, 0, -1, 1};
    for (int k = 0; k < 4; k++) {
        int nr = r + dr[k], nc = c + dc[k];
        if (nr < 0 || nr >= rows) continue;
        if (nc < 0 || nc >= cols) continue;
        if (pads[nr][nc] >= pads[r][c]) return false;
    }
    return true;             // nobody was as high
}

int countPeaks(const Grid& pads) {
    if (pads.empty()) return 0;
    int rows = pads.size(), cols = pads[0].size();
    int peaks = 0;
    for (int r = 0; r < rows; r++)
        for (int c = 0; c < cols; c++)
            if (isPeak(pads, r, c)) peaks++;
    return peaks;
}`,
      cx: { t: "O(rows · cols)", s: "O(1)" } },
    side: [{ t: "Transpose Matrix", slug: "transpose-matrix", d: "Easy" }, { t: "Matrix Diagonal Sum", slug: "matrix-diagonal-sum", d: "Easy" }, { t: "Richest Customer Wealth", slug: "richest-customer-wealth", d: "Easy" }],
  },
  { n: 8,
    goal: "Rearrange an array without a second one, by swapping and overwriting.",
    bug: { name: "Clobber Moth", blurb: "Writes over your value first, then asks whether anyone has seen the old one." },
    lesson: [
      { h: "No second array", p: "The easy way to rearrange an array is to build a new one. That costs `O(n)` extra memory, which hurts when the array is huge.\n\nWorking **in place** means using the array itself plus a few variables: `O(1)` extra memory, however long the array is.\n\nThe price is care. There is no spare copy, so whatever you overwrite is gone.", key: "In place: the array itself plus a handful of variables." },
      { h: "Reverse with two markers", p: "Put one marker on the first item and one on the last. Swap them. Step both inwards. Stop when they meet. `swap(x, y)` exchanges two values and keeps the spare copy for you.\n\nFor 7 items that is 3 swaps; the middle one is already where it belongs. Go on past the middle and you would swap everything back again.", code: `void flip(vector<int>& a) {
    int n = a.size(), lo = 0, hi = n - 1;
    while (lo < hi) {
        swap(a[lo], a[hi]);
        lo++;
        hi--;
    }
}
vector<int> a = {1, 2, 3, 4, 5};
flip(a);
for (int x : a) cout << x << " ";`, out: "5 4 3 2 1", key: "Swap the ends, step inwards, stop when the markers meet." },
      { h: "Rotate with three reversals", p: "Rotating `{1, 2, 3, 4, 5}` right by 2 brings the last two to the front. A lovely trick does it in place: reverse everything, then the first k, then the rest.\n\nThe library's `reverse(from, to)` takes two iterators and stops just **before** `to`. A full turn of n steps changes nothing, so first shrink k to `k % n`. With n = 0 that would divide by zero, so check for an empty array.", code: `vector<int> a = {1, 2, 3, 4, 5};
int k = 2;
reverse(a.begin(), a.end());        // 5 4 3 2 1
reverse(a.begin(), a.begin() + k);  // 4 5 3 2 1
reverse(a.begin() + k, a.end());    // 4 5 1 2 3
for (int x : a) cout << x << " ";`, out: "4 5 1 2 3" },
      { h: "Read before you overwrite", p: "Every in-place method obeys one rule: a value must be **read before its place is written over**.\n\nSometimes that decides the direction. Shifting right must start at the back. Merging into an array with free room at its end must fill from the back as well, because that is where the free places are.\n\nWhen you are stuck, ask: which places are safe to write right now?" },
      { h: "One missing &", p: "An in-place function must take `vector<int>& a`. Leave out the `&` and everything still compiles and runs. But the function tidies up its own private copy, throws it away at the end, and the caller sees **nothing**.\n\nWith the `&`, writing to `a[i]` and even replacing everything with `a = other;` reaches the caller.", code: `void tidyCopy(vector<int> a) { swap(a[0], a[1]); }
void tidyReal(vector<int>& a) { swap(a[0], a[1]); }
vector<int> a = {2, 1};
tidyCopy(a);
cout << a[0] << " ";
tidyReal(a);
cout << a[0];`, out: "2 1", key: "No & means you changed a copy." },
    ],
    questions: [
      { t: "mcq", d: 1, q: "What does it mean that an algorithm works in place?", o: ["It needs only O(1) extra memory", "It finishes in O(1) time", "It leaves the array unchanged", "It returns a new, tidy array"], why: "It rearranges the array itself and uses just a few extra variables. The time can still be O(n) or more." },
      { t: "num", d: 1, q: "You reverse 9 items by swapping the ends and stepping inwards. How many swaps?", a: 4, why: "Four pairs, and the middle item stays where it is." },
      { t: "mcq", d: 1, q: "You run `a[0] = a[1];` and nothing else. Where is the old a[0] now?", o: ["Gone, it was overwritten", "In a[1]", "At the end of the array", "In a hidden spare variable"], why: "An assignment copies one way only. To exchange two values use `swap`, or keep the old one in a variable first." },
      { t: "out", d: 1, q: "What does this print?", code: `vector<int> a = {1, 2, 3};
swap(a[0], a[2]);
for (int x : a) cout << x << " ";`, o: ["3 2 1", "3 2 3", "1 2 1", "1 2 3"], why: "`swap` exchanges the two values: 3 goes to place 0 and 1 goes to place 2." },
      { t: "order", d: 2, q: "Rebuild the function that reverses a in place and returns how many swaps it made.", lines: ["int flip(vector<int>& a) {", "    int n = a.size(), lo = 0, hi = n - 1;", "    while (lo < hi) {", "        swap(a[lo], a[hi]);", "        lo++; hi--;", "    }", "    return n / 2;", "}"], check: `vector<int> a = {1, 2, 3, 4}, b = {1, 2, 3}, c;
assert(flip(a) == 2 && flip(b) == 1 && flip(c) == 0);
assert((a == vector<int>{4, 3, 2, 1}));
assert((b == vector<int>{3, 2, 1}));
assert(c.empty());`, why: "Swap first, then step. If you step first, the outermost pair is never swapped." },
      { t: "bug", d: 2, q: "Should rotate the caller's vector right by k, but the caller sees no change. Which line is wrong?", code: `void rotateRight(vector<int> a, int k) {
    int n = a.size();
    vector<int> out(n);
    for (int i = 0; i < n; i++)
        out[(i + k) % n] = a[i];
    a = out;
}`, line: 1, fix: `void rotateRight(vector<int>& a, int k) {`, check: `vector<int> a = {1, 2, 3, 4};
rotateRight(a, 1);
assert((a == vector<int>{4, 1, 2, 3}));
rotateRight(a, 4);
assert((a == vector<int>{4, 1, 2, 3}));`, why: "Without the `&` the function gets a copy. The work is right, but it is done on something that is thrown away at the end." },
      { t: "mcq", d: 2, q: "What is {1, 2, 3, 4, 5, 6} rotated right by 2?", o: ["{5, 6, 1, 2, 3, 4}", "{3, 4, 5, 6, 1, 2}", "{6, 5, 1, 2, 3, 4}", "{5, 6, 3, 4, 1, 2}"], why: "The last two items come round to the front, in their old order. {3, 4, 5, 6, 1, 2} is a rotation to the left." },
      { t: "num", d: 2, q: "Rotating 7 items right by 23 places is the same as rotating them by how many places (0 to 6)?", a: 2, why: "Every 7 steps bring the array back to the start, so only 23 % 7 = 2 counts." },
      { t: "out", d: 3, q: "Somebody tried to reverse an array like this. What does it print?", code: `vector<int> a = {1, 2, 3, 4};
for (int i = 0; i < 4; i++)
    a[i] = a[3 - i];
for (int x : a) cout << x << " ";`, o: ["4 3 3 4", "4 3 2 1", "1 2 2 1", "4 4 4 4"], why: "By the second half, the old 1 and 2 have already been overwritten, so 3 and 4 are copied back." },
      { t: "mcq", d: 3, q: "a and b are sorted, and a has just enough free places at its end for b. Where should an in-place merge start writing?", o: ["At the very last place, largest first", "At index 0, smallest first", "Right after a's own items, smallest first", "At the middle, moving outwards"], why: "The free places are at the end. Writing at the front would run over items of a that have not been read yet." },
    ],
    code: { title: "Flip the Rafts", level: "Easy",
      prompt: "Ducks travel in rafts of `k`: the first `k` ducks in the row share a raft, the next `k` share one, and so on. The last raft may hold fewer.\n\nTurn every raft around, so the ducks **within each raft** are in reverse order. The rafts themselves stay where they are.\n\nChange the vector `ducks` **in place**. There is nothing to return. `k` is between 1 and 1,000,000.\n\nExample: `{7, 3, 9, 4, 1}` with k = 2 becomes `{3, 7, 4, 9, 1}`.",
      sig: "void flipRafts(vector<int>& ducks, int k)", inplace: 0,
      tests: [{ args: [[7, 3, 9, 4, 1], 2], out: [3, 7, 4, 9, 1] }, { args: [[1, 2, 3, 4, 5, 6], 3], out: [3, 2, 1, 6, 5, 4] }, { args: [[1, 2, 3], 5], out: [3, 2, 1] }, { args: [[], 2], out: [] }, { args: [[7, 8, 9], 1], out: [7, 8, 9] }, { args: [[4], 3], out: [4] }, { args: [[1, 2, 3, 4, 5, 6, 7, 8], 5], out: [5, 4, 3, 2, 1, 8, 7, 6] }, { args: [[1, 2, 3, 4], 4], out: [4, 3, 2, 1] }, { args: [[0, -1, 0, -1], 2], out: [-1, 0, -1, 0] }],
      hints: ["You already know how to reverse a whole array with two markers. A raft is just a shorter stretch.", "Rafts start at 0, k, 2k, ... Where does each one end? The last one may be cut short by the end of the array.", "For each start in steps of k: lo = start, hi = min(start + k, n) - 1, where min picks the smaller one. Then swap and step inwards while lo < hi."],
      sol: `void flipRafts(vector<int>& ducks, int k) {
    int n = ducks.size();
    for (int start = 0; start < n; start += k) {
        int lo = start;
        int hi = min(start + k, n) - 1;   // may be short
        while (lo < hi) {
            swap(ducks[lo], ducks[hi]);
            lo++;
            hi--;
        }
    }
}`,
      cx: { t: "O(n)", s: "O(1)" } },
    side: [{ t: "Rotate Array", slug: "rotate-array", d: "Medium" }, { t: "Rotate Image", slug: "rotate-image", d: "Medium" }, { t: "Shuffle the Array", slug: "shuffle-the-array", d: "Easy" }],
  },
  { n: 9,
    goal: "Find the best-scoring stretch in one pass with Kadane's algorithm.",
    bug: { name: "Sunk Cost Cicada", blurb: "Drags a losing streak along for seventeen years, because it has already started it." },
    lesson: [
      { h: "The best stretch", p: "Every day the duck gains or loses some crumbs: `{3, -5, 4, 2, -1}`. Which run of days in a row was the best?\n\nA run of neighbours is called a **subarray**. It has no gaps, and here it holds at least one item. The answer is `4 + 2 = 6`.\n\nTrying every start with every end means about n² / 2 runs. We can do it in one pass." },
      { h: "One decision per item", p: "Stand on item `x` and ask: what is the best run that **ends right here**? There are only two candidates.\n\n- Extend the run that ended just before: `cur + x`\n- Start fresh with `x` alone\n\nIf `cur` is negative it only drags `x` down, so start fresh. If not, extend. The library's `max` picks the bigger of two values, so in one line: `cur = max(x, cur + x)`.", key: "A negative past is not worth carrying." },
      { h: "Kadane's algorithm", p: "`cur` is the best run ending here. `best` is the best run seen anywhere so far. They have different jobs: `cur` goes up and down with every item, `best` only ever goes up.\n\nWhen the loop is over, `best` holds the answer. One pass, two variables: `O(n)` time and `O(1)` memory.", code: `int maxRun(const vector<int>& a) {
    int n = a.size(), cur = a[0], best = a[0];
    for (int i = 1; i < n; i++) {
        cur = max(a[i], cur + a[i]);   // extend or not
        best = max(best, cur);         // the record
    }
    return best;
}
cout << maxRun({3, -5, 4, 2, -1});`, out: "6" },
      { h: "Watch it run", p: "Take `{2, -3, 4, -1, 2}`.\n\n- `cur`: 2, -1, 4, 3, 5\n- `best`: 2, 2, 4, 4, 5\n\nAt 4 the old run is worth -1, so it is dropped. At -1 the run is still worth 3, so it is kept, and that pays off one step later. A loss inside a good run is fine. Only a run that has sunk below zero must go." },
      { h: "The all-negative trap", p: "What is the best run in `{-4, -2, -7}`? It has to hold at least one item, so the answer is `-2`.\n\nIf you start `best` at 0, you answer 0, a run that does not exist. Start both variables at the first item. (Only if the empty run is allowed is 0 the right start. Read the question.)", key: "Start cur and best at a[0], never at 0." },
      { h: "Big sums, and a picky max", p: "Every item may fit in an `int` while the sum does not. Two items of 2,000,000,000 are enough. So ask how big the best run can get, and make `cur` and `best` a `long long` if in doubt.\n\nThen `max` gets picky: both values must have the **same** type. `max(a[i], cur + a[i])` with an `int` and a `long long` does not compile. Easy cure: read the items as `long long` as well. For more than two values, use braces: `max({p, q, r})`.", code: `vector<int> a = {2000000000, 2000000000, -7};
long long cur = 0, best = a[0];
for (long long x : a) {
    cur = max(x, cur + x);
    best = max(best, cur);
}
cout << best;`, out: "4000000000", key: "Sums outgrow their items. Give them a long long." },
    ],
    questions: [
      { t: "mcq", d: 1, q: "Which of these is a subarray of {4, 7, 1, 9}?", o: ["{7, 1}", "{4, 1}", "{9, 1}", "{4, 9}"], why: "A subarray is a run of neighbours in their old order. The others skip an item or turn the order around." },
      { t: "mcq", d: 1, q: "The best run ending before this item is worth -6. The item is 2. What is the best run ending here worth?", o: ["2", "-4", "-6", "8"], why: "Extending gives -6 + 2 = -4. Starting fresh gives 2, which is better." },
      { t: "num", d: 1, q: "What is the largest subarray sum of {1, -4, 5, 2}?", a: 7, why: "5 + 2 = 7. Reaching back over the -4 would cost 3 crumbs." },
      { t: "mcq", d: 1, q: "What is the largest subarray sum of {-8, -3, -5}, with at least one item?", o: ["-3", "0", "-16", "-8"], why: "The run needs an item, so take the least bad one. 0 would be the empty run, which is not allowed." },
      { t: "num", d: 2, run: true, q: "What does this print?", code: `vector<int> a = {3, -4, 5, -1, 2};
int cur = a[0], best = a[0];
for (int i = 1; i < 5; i++) {
    cur = max(a[i], cur + a[i]);
    best = max(best, cur);
}
cout << best;`, a: 6, why: "cur goes 3, -1, 5, 4, 6. The run 5, -1, 2 wins, with a small loss in the middle." },
      { t: "bug", d: 2, q: "Should return the largest sum of a run with at least one item. Which line is wrong?", code: `int maxRun(const vector<int>& a) {
    int best = 0;
    int cur = 0;
    for (int x : a) {
        cur = max(x, cur + x);
        best = max(best, cur);
    }
    return best;
}`, line: 2, fix: `    int best = a[0];`, check: `assert(maxRun({-4, -2, -7}) == -2);
assert(maxRun({2, -3, 4, -1, 2}) == 5);
assert(maxRun({-1}) == -1);`, why: "With only negative numbers, best would stay 0, the sum of a run that is not there. `cur` may start at 0: the first `max` takes x either way." },
      { t: "order", d: 2, q: "Rebuild Kadane's algorithm.", lines: ["int maxRun(const vector<int>& a) {", "    int cur = 0, best = a[0];", "    for (int x : a) {", "        cur = max(x, cur + x);", "        best = max(best, cur);", "    }", "    return best;", "}"], check: `assert(maxRun({1, 2}) == 3);
assert(maxRun({-3, -1}) == -1);
assert(maxRun({4, 5, -9}) == 9);`, why: "Update cur first. If best looks before cur is updated, the last item never counts." },
      { t: "out", d: 2, q: "What does this print?", code: `int cur = 0;
for (int x : {4, -6, 3, 3, -1}) {
    cur = max(x, cur + x);
    cout << cur << " ";
}`, o: ["4 -2 3 6 5", "4 -2 1 4 3", "4 0 3 6 5", "4 -6 3 6 5"], why: "4 - 6 = -2 beats -6. After that the run is negative, so 3 starts fresh. cur may dip below zero; it is only never carried on from there." },
      { t: "mcq", d: 3, q: "Why is it safe to drop a run as soon as its sum is negative?", o: ["Whatever follows scores more without it", "The best run never contains a negative item", "The numbers that follow must be positive", "Its sum has already been added to best"], why: "Any run that goes on from there gets better if you cut that part off. Negative items inside a good run are fine." },
      { t: "mcq", d: 3, q: "You need the smallest subarray sum instead. How do you change Kadane's algorithm?", o: ["Turn both max calls into min", "Turn only the last max into min", "Put a minus sign before the answer", "Start both variables at 0"], why: "Now a positive past is what drags you the wrong way, so both the choice and the record have to flip." },
    ],
    code: { title: "The Biggest Swing", level: "Medium",
      prompt: "`tide[i]` is how much the water rises (positive) or falls (negative) in hour `i`.\n\nPick any stretch of hours in a row, at least one hour long. Its **swing** is the size of its sum, no matter in which direction: a stretch that adds up to 7 and one that adds up to -7 both have a swing of 7.\n\nReturn the biggest swing. There is at least one hour, and there can be 200,000, so trying every stretch is too slow. Each value lies between -2,000,000,000 and 2,000,000,000: mind the type of your sums.",
      sig: "long long biggestSwing(const vector<int>& tide)",
      tests: [{ args: [[3, -5, 4, 2, -1]], out: 6 }, { args: [[4, -6, 2, -7, 1]], out: 11 }, { args: [[-7]], out: 7 }, { args: [[0]], out: 0 }, { args: [[1, 2, 3]], out: 6 }, { args: [[-1, -2, -3]], out: 6 }, { args: [[5, -5, 5, -5]], out: 5 }, { args: [[10, -3, 4, -20, 6, -2]], out: 20 }, { args: [[0, 0, 0]], out: 0 }, { args: [[2000000000, 2000000000, -1, 5]], out: 4000000004 }, { args: [[-2000000000, -2000000000]], out: 4000000000 }],
      perf: { make: () => { const a = []; for (let i = 0; i < 200000; i++) a.push(((i * 7919) % 201) - 100); return [a]; }, out: 591, note: "200,000 hours. That is twenty billion stretches, so one pass will have to do.",
        slow: `long long biggestSwing(const vector<int>& tide) {
    int n = tide.size();
    long long best = 0;
    for (int i = 0; i < n; i++) {
        long long sum = 0;
        for (int j = i; j < n; j++) {
            sum += tide[j];
            best = max({best, sum, -sum});
        }
    }
    return best;
}` },
      hints: ["The biggest swing is either a very high sum or a very low sum.", "Kadane finds the highest sum. What finds the lowest?", "Track two runs at once: high = max(x, high + x) and low = min(x, low + x). At every step, compare high and -low with the best swing so far."],
      sol: `long long biggestSwing(const vector<int>& tide) {
    long long high = 0, low = 0, best = 0;
    for (long long x : tide) {
        high = max(x, high + x);  // highest ending here
        low = min(x, low + x);    // lowest ending here
        best = max({best, high, -low});
    }
    return best;
}`,
      cx: { t: "O(n)", s: "O(1)" } },
    side: [{ t: "Maximum Subarray", slug: "maximum-subarray", d: "Medium" }, { t: "Maximum Sum Circular Subarray", slug: "maximum-sum-circular-subarray", d: "Medium" }],
  },
  { n: 10,
    goal: "Beat the bug that lives at every edge: first, last, empty, one too far.",
    bug: { name: "Off-By-One", blurb: "Has bitten every programmer alive. Lives between the last item and the one after it." },
    lesson: [
      { h: "Which tool, when?", p: "- \"Give me item number i\": **index** it, `O(1)`.\n- \"Is it in there?\", \"how many?\", \"the biggest?\": **one loop**, one variable in your pocket.\n- \"Best run in a row\": **Kadane**.\n- \"No extra memory\": **two markers and `swap`**.\n- \"Rows and columns\": **two loops**, row first.\n- \"Add at the front, again and again\": stop, that is `O(n²)`." },
      { h: "Posts and gaps", p: "Off-By-One hides wherever you count edges.\n\n- `i = lo; i < hi` leaves out `hi`, so it makes `hi - lo` rounds.\n- `i = lo; i <= hi` includes **both** ends: `hi - lo + 1` rounds.\n- `n` items have `n - 1` neighbouring pairs.\n\nThe library thinks the same way. `begin()` is the first item, `end()` is one **past** the last, and every library call stops just before the second marker.", code: `vector<int> a = {4, 7, 9};
int n = a.size();
for (int i = 0; i < n; i++)           // every item
    cout << a[i] << " ";
for (int i = 0; i + 1 < n; i++)       // every gap
    cout << a[i + 1] - a[i] << " ";
for (int i = n - 1; i >= 0; i--)      // backwards
    cout << a[i] << " ";`, out: "4 7 9 3 2 9 7 4", key: "Both ends included? Then add one." },
      { h: "Test the edges", p: "Most bugs in array code show up on tiny inputs. Before you trust a loop, run it in your head on:\n\n- an **empty** vector\n- **one** item\n- **two** items\n- the answer at the **first** place, and at the **last**\n\nIt takes a minute. It finds more bugs than an hour of staring.", key: "Zero, one, two, first, last. Check those and sleep well." },
      { h: "Four C++ stings", p: "C++ keeps quiet when you cross an edge, so know the crossings.\n\n- `a[n]` and `a.back()` on an empty vector: undefined behaviour, no warning.\n- `a.size() - 1` on an empty vector: a huge number. Put the size in an `int` first.\n- `n * n` with an `int` n of 100,000: overflow. Write `1LL * n * n`.\n- An old reference or iterator after `push_back`, `insert` or `erase`: it may dangle. Keep the index.", key: "C++ does not check the edges. You do." },
    ],
    questions: [
      { t: "mcq", d: 1, q: "How many rounds does `for (int i = 3; i < 9; i++)` make?", o: ["6", "7", "5", "9"], why: "i takes 3, 4, 5, 6, 7, 8. The end is left out, so the count is 9 - 3 = 6." },
      { t: "num", d: 1, q: "A fence is 40 metres long with a post every 10 metres, and a post at both ends. How many posts?", a: 5, why: "There are four gaps but five posts, at 0, 10, 20, 30 and 40. Both ends included means add one." },
      { t: "mcq", d: 1, q: "Which operation on a vector of 1,000 items moves the most items?", o: ["insert at begin()", "push_back with room to spare", "Overwriting index 0", "pop_back"], why: "Overwriting changes one place and moves nobody. Inserting at the front shifts all 1,000." },
      { t: "out", d: 1, q: "What does this print?", code: `vector<int> a = {7, 8, 9};
int n = a.size();
cout << a[n - 2];`, o: ["8", "9", "7", "2"], why: "n - 2 is 1, the last index but one." },
      { t: "mcq", d: 1, q: "A program takes n² / 2 + 30n steps. What is that in its simplest Big-O form?", o: ["O(n²)", "O(n)", "O(30n)", "O(n³)"], why: "The square outgrows 30n, and the factor 1/2 does not change the shape." },
      { t: "bug", d: 2, q: "Should say whether a is sorted, but reads past the end on {1, 2, 3}. Which line lets i go too far?", code: `bool isSorted(const vector<int>& a) {
    int n = a.size();
    for (int i = 0; i < n; i++)
        if (a[i] > a[i + 1]) return false;
    return true;
}`, line: 3, fix: `    for (int i = 0; i + 1 < n; i++)`, check: `assert(isSorted({1, 2, 3}));
assert(!isSorted({2, 1}));
assert(isSorted({}));`, why: "The last item has no right neighbour. n items make n - 1 pairs." },
      { t: "out", d: 2, q: "What does this print?", code: `int total = 0;
for (int i = 1; i < 10; i += 3) total += i;
cout << total;`, o: ["12", "22", "45", "18"], why: "The loop sees 1, 4 and 7. The next would be 10, and `i < 10` keeps it out." },
      { t: "num", d: 2, run: true, q: "What does this print?", code: `int steps = 0;
for (int i = 0; i < 5; i++)
    for (int j = 0; j <= i; j++)
        steps++;
cout << steps;`, a: 15, why: "The inner loop runs 1, 2, 3, 4, 5 times. With `j < i` it would have been 10." },
      { t: "order", d: 2, q: "Rebuild the function that returns the last index where x occurs, or -1.", lines: ["int lastIndex(const vector<int>& a, int x) {", "    int n = a.size();", "    for (int i = n - 1; i >= 0; i--)", "        if (a[i] == x) return i;", "    return -1;", "}"], check: `assert(lastIndex({4, 7, 4, 2}, 4) == 2);
assert(lastIndex({5}, 5) == 0);
assert(lastIndex({}, 5) == -1);
assert(lastIndex({1, 2}, 9) == -1);`, why: "Walk from the back and the first hit is the last one. Give up only after the loop." },
      { t: "mcq", d: 2, q: "A vector that doubles when full holds 64 items in 64 places. What does the next push_back cost?", o: ["64 copies and one write", "One write and nothing else", "128 copies and one write", "One copy and one write"], why: "It is full, so all 64 items move to a block of 128 places, and the new one is written." },
      { t: "out", d: 2, q: "What does this print?", code: `vector<vector<int>> g = {{1, 2}, {3, 4}, {5, 6}};
cout << g.size() << " " << g[0].size() << " ";
cout << g[2][1];`, o: ["3 2 6", "2 3 6", "3 2 4", "2 3 4"], why: "Three rows, two columns. Row 2 is {5, 6}, and its item 1 is 6." },
      { t: "bug", d: 3, q: "Should return the largest subarray sum of a non-empty vector. Which line is wrong?", code: `int maxRun(const vector<int>& a) {
    int n = a.size(), cur = a[0], best = a[0];
    for (int i = 1; i < n - 1; i++) {
        cur = max(a[i], cur + a[i]);
        best = max(best, cur);
    }
    return best;
}`, line: 3, fix: `    for (int i = 1; i < n; i++) {`, check: `assert(maxRun({1, 2, 3}) == 6);
assert(maxRun({-2, 5}) == 5);
assert(maxRun({4}) == 4);`, why: "`i < n` already leaves out n. Taking one off as well means the last item is never looked at." },
      { t: "mcq", d: 3, q: "n is an int that holds 100,000. Which line gets n × n right?", o: ["long long p = 1LL * n * n;", "long long p = n * n;", "int p = n * n;", "long long p = (long long)(n * n);"], why: "In the others `n * n` is worked out as an int first and overflows. Storing or converting the result afterwards is too late." },
      { t: "out", d: 3, q: "What does this print?", code: `vector<int> a = {1, 2, 3, 4, 5};
for (int i = 0; i + 2 < 5; i++) a[i + 2] = a[i];
for (int x : a) cout << x << " ";`, o: ["1 2 1 2 1", "1 2 1 2 3", "1 1 1 1 1", "3 4 5 4 5"], why: "It shifts right but starts at the front. At i = 2 it copies a[2], which has already been overwritten with 1." },
      { t: "multi", d: 3, q: "a is an empty vector<int>. Which of these are undefined behaviour? Pick all.", o: ["a[0]", "a.back()", "a.pop_back()", "a.size() - 1", "a.push_back(1)"], n: 3, why: "There is no first item, no last one and nothing to pop. `a.size() - 1` is well defined, it is just an enormous number." },
      { t: "mcq", d: 3, q: "You reverse a vector by swapping a[lo] and a[hi], but loop `while (lo <= hi)` instead of `lo < hi`. What happens?", o: ["Nothing bad: at most one item swaps with itself", "The middle item gets lost along the way", "Everything is swapped back again", "It reads one place past the end"], why: "With an odd length the markers meet, and the middle item is swapped with itself. One wasted step, same result." },
    ],
    code: { title: "The Long Straight Swim", level: "Medium",
      prompt: "The river is a grid of currents. `river[r][c]` is the crumbs the duck gains (or loses, if negative) in that square.\n\nThe duck picks a start square and swims in a **straight line**, either along one row or down one column, through one or more squares without skipping any.\n\nReturn the most crumbs it can collect. The grid has at least one square, and every row has the same length. Each value lies between -1,000 and 1,000.\n\nA grid can be 2 rows by 200,000 columns, so checking every start with every end is too slow.",
      sig: "int longSwim(const vector<vector<int>>& river)",
      tests: [{ args: [[[1, -2, 3], [4, 5, -6], [7, -8, 9]]], out: 12 }, { args: [[[2, -1, 4]]], out: 5 }, { args: [[[-3, -1], [-2, -5]]], out: -1 }, { args: [[[6]]], out: 6 }, { args: [[[-4]]], out: -4 }, { args: [[[1], [2], [-9], [5]]], out: 5 }, { args: [[[1, 1, 1], [1, 1, 1]]], out: 3 }, { args: [[[0, -1], [-1, 0]]], out: 0 }, { args: [[[-1, 9, -1, 9], [5, 5, 5, -20]]], out: 17 }, { args: [[[3, -9, 1], [-1, 8, -9], [6, 7, -2], [-9, -9, 4]]], out: 15 }],
      perf: { make: () => { const g = [[], []]; for (let i = 0; i < 200000; i++) { g[0].push(((i * 7919) % 41) - 20); g[1].push(((i * 104729) % 37) - 18); } return [g]; }, out: 90, note: "2 rows of 200,000 squares. One pass over each row and column is plenty.",
        slow: `int longSwim(const vector<vector<int>>& river) {
    int rows = river.size(), cols = river[0].size();
    int best = river[0][0];
    for (int r = 0; r < rows; r++)
        for (int c = 0; c < cols; c++) {
            int sum = 0;
            for (int k = c; k < cols; k++) {
                sum += river[r][k];
                best = max(best, sum);
            }
            sum = 0;
            for (int k = r; k < rows; k++) {
                sum += river[k][c];
                best = max(best, sum);
            }
        }
    return best;
}` },
      hints: ["One row on its own is a problem you beat in the last level.", "Write a helper that finds the best run in any vector. Then use it on every row and on every column.", "best = the first square. For each row, best = max(best, bestRun(row)). For each column c, collect river[r][c] for all r into a vector and do the same."],
      sol: `int bestRun(const vector<int>& line) {      // Kadane
    int cur = 0, best = line[0];
    for (int x : line) {
        cur = max(x, cur + x);
        best = max(best, cur);
    }
    return best;
}

int longSwim(const vector<vector<int>>& river) {
    int rows = river.size(), cols = river[0].size();
    int best = river[0][0];
    for (const auto& row : river)
        best = max(best, bestRun(row));
    vector<int> column(rows);
    for (int c = 0; c < cols; c++) {
        for (int r = 0; r < rows; r++)
            column[r] = river[r][c];
        best = max(best, bestRun(column));
    }
    return best;
}`,
      cx: { t: "O(rows · cols)", s: "O(rows)" } },
    side: [{ t: "Spiral Matrix", slug: "spiral-matrix", d: "Medium" }, { t: "Set Matrix Zeroes", slug: "set-matrix-zeroes", d: "Medium" }],
  },
]);
