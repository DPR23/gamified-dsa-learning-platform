# Quack the Code: content spec

A rubber duck floats down a river of 100 levels ("hours") of data structures and algorithms and fights
programming bugs (drawn as insects). 10 regions x 10 levels, the tenth is a boss. `js/world.js` holds the
fixed level list (titles, order). You write `data/rNN.js`, one file per region (r01..r10), each calling

    Q.levels(REGION, [ level, level, ... 10 of them ]);

Every level plays as four stages: Learn (lesson cards), Drill (built in code, `js/drills.js`), Battle (your
questions), Code (your problem, compiled and run against tests).

**The game teaches in C++ (C++20) and nothing else.** No Python, no JavaScript, no "in other languages".

Audience: a self-taught learner, possibly a beginner in region 1, interview-ready by region 10. Plain, exact,
warm English, short sentences. Teach the *why*, not only the recipe. No filler, no hype, no emoji.

`tools/example-level.js` is a complete level that passes the validator. Copy its shape.

## C++ house style

- Everything in `cpp/quack.hpp` is already there for every snippet and solution: the standard headers, `using namespace std;`,
  `ListNode { val, next }`, `TreeNode { val, left, right }`. Never write `#include` or `using namespace std;` in content.
- 4 spaces, opening brace on the same line, max **58 characters** wide. One-line bodies without braces are fine
  (`if (n < 2) return n;`). Use `auto`, range-for, structured bindings, lambdas where they make it clearer, not to show off.
- Read-only containers are `const vector<int>&`, containers the function changes are `vector<int>&`. A `const &` parameter
  accepts `f({1, 2, 3})`; a plain `&` does not, so snippets that call with a literal need `const &` or a by-value parameter.
- `int n = a.size();` once, then loop on `n`; or `(int)a.size()`. `a.size() - 1` on an empty vector is a huge number: teach it, don't do it.
- `long long` whenever a sum or product can pass 2,147,483,647. `lo + (hi - lo) / 2` for midpoints.
- `nullptr`, `new ListNode(x)`, and `delete` when a lesson or a solution removes a node for good.
- The browser build is 32-bit: `size_t` and `long` have 32 bits there and 64 in the validator. Never use `long`, `unsigned long` or
  `size_t` for a value that needs more (hashes, products): write `long long` or `unsigned long long`.
- Never ask the player to predict what the compiler may choose: `sizeof`, the printed value of `v.size() - 1` on an empty vector (say
  "a huge number"), `capacity()` after `push_back`, the order of equal elements after `sort`, the order in which function arguments
  are evaluated, what an uninitialised variable holds, what is left in a string after `move`.
- Names that std already uses (`count`, `left`, `next`, `prev`, `max`, `distance`, `size`, `data`) are fine for functions and local
  variables, but not for global variables: that is an "ambiguous" error.
- Return values stay below 9,007,199,254,740,992 (2^53): results are compared as JSON numbers.
- Global state can survive from one test to the next. Reset it, or better, pass it by reference.
- No exceptions (`throw`, `try`), no threads, no files, no random numbers: they do not work in the browser build.
- Undefined behaviour never appears in code that is meant to be right. In questions it may be the bug, never the thing a
  `out` question asks you to predict. Never depend on the order of an `unordered_map` or `unordered_set`.
- Teach C++ where C++ is what bites: size_t wraparound, int overflow, out-of-range `[]`, `map[key]` inserting a missing key,
  copies vs references, iterator invalidation, dangling pointers, comparators that must be a strict `<`, `std::sort` not being
  stable, `priority_queue` being a max-heap, integer division, `char` arithmetic. Fit these into the levels where they belong.

## Snippets (lesson cards and questions)

A snippet is what a reader would see in a book: **definitions first (functions, structs), then statements**. No `main`, no includes.
The validator and the game put the statements into `main` for you: everything up to the end of the last definition goes to file
scope, everything after it goes into `main`. Print with `cout`. End of output needs no newline.

## Level object

```js
{
  n: 17,                              // absolute level number 1..100
  goal: "Find a pair in one pass by remembering what you still need.",   // max 90 chars
  bug: { name: "Quadratic Gnat", blurb: "Harmless in tens, unbearable in thousands. Checks every pair twice." }, // pun on a programming mistake about THIS level's topic; blurb max 140 chars. For the boss use the boss name from world.js
  lesson: [                           // 4-6 cards (boss: 3-4 cards = field notes: how to recognise each pattern of the region)
    { h: "Ask for the missing half", p: "Text, 40-90 words. `inline code`, **bold**, blank line = new paragraph, lines starting '- ' = bullets." },
    { h: "...", p: "...", code: `C++ snippet, max 22 lines`, out: "what it prints" },   // at least 1 card with code (2 is better). `out` is checked and shown under the code; leave it out only when nothing is printed
    { h: "...", p: "...", key: "One-sentence takeaway to remember." },   // key on at least one card
  ],
  questions: [ /* exactly 10; bosses exactly 16 */ ],
  code: { /* one coding problem */ },
  side: [ { t: "Two Sum", slug: "two-sum", d: "Easy" }, ... ],  // 2-3 real, free LeetCode problems. Keep the ones that are there. Never repeat one across levels. The iPhone app leaves them out.
}
```

## Questions

`d` = difficulty 1 (recall, quick), 2 (apply/trace), 3 (needs real thought). Normal level: 4x d1, 4x d2, 2x d3.
Boss: 5x d1, 6x d2, 5x d3, mixing the whole region. Code in questions: max 10 lines, max 58 chars wide.
`why` is shown after answering: 1-2 sentences that teach (say why the right one is right, and if useful why the tempting wrong one fails).
**The first option is always the correct one**; the game shuffles. So never write "both of the above", "all of these", "A and C" or refer to option positions.
**Keep the order of the questions in a level**: saves refer to them by position.

- `{ t:'mcq', d:1, q:"...", code:`optional`, o:["right","wrong","wrong","wrong"], why:"..." }`  (2-4 options; 2 only for true/false style)
- `{ t:'out', d:2, q:"What does this print?", code:`...`, o:["right","wrong","wrong","wrong"], why }`  the validator RUNS the code; trimmed output must equal o[0]. One line of output.
- `{ t:'num', d:2, q:"...", code:`optional`, a: 7, run:true, why }`  player types an integer. With run:true the code must print `a`. Without run, no code is executed.
- `{ t:'bug', d:2, q:"Meant to return the last index of x. Which line is wrong?", code:`...`, line:3, fix:`    the corrected line`, check:`assert(f({1, 2}, 2) == 1);`, why }`
  player taps the buggy line (1-based). `check` is C++ that runs after the code: it must FAIL (assert, crash, sanitizer report, timeout) with the bug and PASS when line is replaced by `fix`. Exactly one line may be sensibly blamed. 4-10 lines. The buggy version must compile; when "does not compile" is the point, add `compile:true`.
- `{ t:'order', d:2, q:"Put the lines in order: ...", lines:["int f(int n) {","    int x = 0;", ...], check:`assert(...);`, why }`
  player rebuilds the code from shuffled lines. 4-8 lines, given in correct order with indentation. The order must be FORCED: no two lines that could be swapped and still be right (join independent initialisations: `int lo = 0, hi = n - 1;`). Lines that hold only a brace teach nothing: prefer bodies without braces, or glue the brace to the line before it (`    }` at the end is unavoidable once or twice).
- `{ t:'multi', d:2, q:"Which of these ... ? Pick all.", o:["right","right","wrong","wrong"], n:2, why }`  first n options are right.

A macro gets confused by commas in braces: write `assert((f({1, 2}) == vector<int>{1, 2}));` with double parentheses.

Each normal level: use at least 4 different types, with at least one `bug`, one `out` or run `num`, and one `order` or `multi`.
Bosses: at least 2 `bug`, 2 `out`, 1 `order`.
Quality bar: wrong options must be mistakes a real C++ learner makes, similar in length and tone to the right one. The right option must NOT usually be the longest (validator warns). Every fact must be correct and unambiguous. Never two defensible answers. Vary the values so questions differ from the lesson's example.
Keep q under 170 chars, options under 75 chars.

## Code problem

```js
code: {
  title: "Pair That Sums", level: "Easy",      // Warm-up | Easy | Medium | Hard
  prompt: "What to do, what comes in, what goes out, edge cases (md-lite as in lessons). State constraints that hint at the needed complexity. Write values the C++ way: {1, 2, 3}.",
  sig: "vector<int> pairSum(vector<int>& nums, int target)",   // the game makes the starter code from this and reads the types off it
  // types you can use: int, long long, bool, char, double, string, vector<...>, pair<A, B>, optional<T>, ListNode*, TreeNode*
  // optional:
  inplace: 0,                                  // index of the argument that is modified in place and checked instead of the return value (sig returns void)
  cmp: "exact",                                // exact | set (top-level order ignored) | sets (order ignored at both levels) | float (1e-6)
  // class design problems, instead of sig: kind:"class", fn:"MinStack", ctor:["int capacity"], methods:["void push(int x)", "int pop()", "int getMin()"],
  //   tests: [{ ops:["MinStack","push","getMin"], args:[[8],[5],[]], out:[null,null,5] }]   void and the constructor give null
  tests: [ { args: [[3,8,10,14], 11], out: [0,1] }, ... ],   // plain JSON: lists and trees as arrays (trees in level order with null). 7-12 tests; the first 3 are shown to the player, the rest are hidden: cover empty/single/duplicate/negative/large cases
  perf: { make: () => { const a=[]; for (let i=0;i<200000;i++) a.push(i); return [a, 399997]; },   // pure JS arrow function, deterministic (no Math.random), returns the args array ({ops, args} for a class)
          out: [199998, 199999],               // the answer; or hash: "..." when it is long. The validator prints what to paste
          note: "200,000 numbers. An O(n²) scan will not make it.",
          slow: `...` },                       // the obvious slow solution, right but too slow: must still be running after 5 s. C++ is fast, so sizes must be large: about 200,000 for O(n²)
        // include perf whenever the level is about beating a slower approach. The reference solution must finish within 400 ms. Input under 6 MB.
  hints: ["gentle nudge", "the key idea", "nearly the algorithm in words"],
  sol: `vector<int> pairSum(vector<int>& nums, int target) {\n    ...\n}`,  // idiomatic C++, commented where it helps
  cx: { t: "O(n)", s: "O(n)" },
}
```
The code problem should be the level's core idea in a slightly fresh setting (our own wording; a light river/duck/bug flavour is welcome when it doesn't get in the way). Difficulty should climb across a region; bosses are Medium/Hard and combine ideas.

## JS file gotchas
Use template literals for code. Inside them write `\\n` for a backslash-n in C++ code, and escape backticks and `${`.
In `p`, `why`, `q` use normal double-quoted strings or template literals; no HTML.

## Validate
    node tools/validate.mjs 3        # region 3
    node tools/validate.mjs 3 24     # just level 24 of region 3
It compiles and runs everything with g++, address and overflow checks on. Results are cached, so a second run only compiles what changed.
Zero errors required; fix warnings unless you have a good reason.

## Where test data comes from

Never use a published example from LeetCode or another site as a test or in a text, not even with the numbers in another order. Make up your own and let `node tools/validate.mjs` check it.
