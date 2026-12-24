# Quack the Code: content spec

A rubber duck floats down a river of 100 levels ("hours") of data structures and algorithms and fights
programming bugs (drawn as insects). 10 regions x 10 levels, the tenth is a boss. `js/world.js` holds the
fixed level list (titles, order). You write `data/rNN.js`, one file per region (r01..r10), each calling

    Q.levels(REGION, [ level, level, ... 10 of them ]);

Every level plays as four stages: Learn (lesson cards), Drill (built in code by the lead, not your job),
Battle (your questions), Code (your problem, really executed against tests in Python and JavaScript).

Audience: a self-taught learner, possibly a beginner in region 1, interview-ready by region 10. Plain, exact,
warm English, short sentences. Teach the *why*, not only the recipe. No filler, no hype, no emoji.

## Level object

```js
{
  n: 17,                              // absolute level number 1..100
  goal: "Find a pair in one pass by remembering what you still need.",   // max 90 chars
  bug: { name: "Quadratic Gnat", blurb: "Harmless in tens, unbearable in thousands. Checks every pair twice." }, // pun on a programming mistake about THIS level's topic; blurb max 140 chars. For the boss use the boss name from world.js
  lesson: [                           // 4-5 cards (boss: 3 cards = field notes: how to recognise each pattern of the region)
    { h: "Ask for the missing half", p: "Text, 40-90 words. `inline code`, **bold**, blank line = new paragraph, lines starting '- ' = bullets." },
    { h: "...", p: "...", code: { py: `...`, js: `...` } },   // at least 1 card (2 is better) with code, both languages equivalent
    { h: "...", p: "...", key: "One-sentence takeaway to remember." },   // key on at least one card
  ],
  questions: [ /* exactly 10; bosses exactly 16 */ ],
  code: { /* one coding problem */ },
  side: [ { t: "Two Sum", slug: "two-sum", d: "Easy" }, ... ],  // 2-3 real, free LeetCode problems matching the level. Use only slugs you are certain of. Don't repeat a problem across levels.
}
```

## Questions

`d` = difficulty 1 (recall, quick), 2 (apply/trace), 3 (needs real thought). Normal level: 4x d1, 4x d2, 2x d3.
Boss: 5x d1, 6x d2, 5x d3, mixing the whole region. All code in questions is Python, max 9 lines, max 58 chars wide.
`why` is shown after answering: 1-2 sentences that teach (say why the right one is right, and if useful why the tempting wrong one fails).
**The first option is always the correct one**; the game shuffles. So never write "both of the above", "all of these", "A and C" or refer to option positions.

- `{ t:'mcq', d:1, q:"...", code:`optional`, o:["right","wrong","wrong","wrong"], why:"..." }`  (2-4 options; 2 only for true/false style)
- `{ t:'out', d:2, q:"What does this print?", code:`...`, o:["right","wrong","wrong","wrong"], why }`  the validator RUNS the code; trimmed stdout must equal o[0]. Multi-line output: avoid.
- `{ t:'num', d:2, q:"...", code:`optional`, a: 7, run:true, why }`  player types an integer. With run:true the validator runs the code and checks that it prints `a`. Without run, no code is executed.
- `{ t:'bug', d:2, q:"Meant to return the last index of x. Which line is wrong?", code:`...`, line:3, fix:`    the corrected line`, check:`assert f([1,2],2)==1`, why }`
  player taps the buggy line (1-based). `check` is Python run after the code: it must FAIL (or raise, or time out) with the bug and PASS when line is replaced by `fix`. Exactly one line may be sensibly blamed. 4-9 lines.
- `{ t:'order', d:2, q:"Put the lines in order: ...", lines:["def f(a):","    x = 0", ...], check:`assert ...`, why }`
  player rebuilds the code from shuffled lines. 4-7 lines, given in correct order with indentation. The order must be FORCED: no two lines that could be swapped and still be right (e.g. two independent initialisations: join them on one line `lo, hi = 0, len(a) - 1`). `check` must pass on the joined lines.
- `{ t:'multi', d:2, q:"Which of these ... ? Pick all.", o:["right","right","wrong","wrong"], n:2, why }`  first n options are right.

Each normal level: use at least 4 different types, with at least one `bug`, one `out` or run `num`, and one `order` or `multi`.
Bosses: at least 2 `bug`, 2 `out`, 1 `order`.
Quality bar: wrong options must be mistakes a real learner makes, similar in length and tone to the right one. The right option must NOT usually be the longest (validator warns). Every fact must be correct and unambiguous. Never two defensible answers. Vary the values so questions differ from the lesson's example.
Keep q under 170 chars, options under 75 chars.

## Code problem

```js
code: {
  title: "Pair That Sums", level: "Easy",      // Warm-up | Easy | Medium | Hard
  prompt: "What to do, what comes in, what goes out, edge cases (md-lite as in lessons). State constraints that hint at the needed complexity.",
  fn: "pairSum", args: ["nums", "target"],     // same camelCase name in both languages; the game generates the starter code
  // optional:
  types: ["json","list","tree"],               // per-arg; 'list' = singly linked list built from an array (ListNode val,next), 'tree' = binary tree from LeetCode level-order array with null (TreeNode val,left,right). default json
  ret: "list",                                 // return type, same names
  inplace: 0,                                  // index of the argument that is modified in place and checked instead of the return value
  cmp: "exact",                                // exact | set (top-level order ignored) | sets (order ignored at both levels) | float (1e-6)
  // class design problems: kind:"class", fn:"MinStack", ctor:[], methods:{push:["x"],pop:[],getMin:[]},
  //   tests: [{ ops:["MinStack","push","getMin"], args:[[],[5],[]], out:[null,null,5] }]
  tests: [ { args: [[2,7,11,15], 9], out: [0,1] }, ... ],   // 7-12 tests; the first 3 are shown to the player, the rest are hidden: cover empty/single/duplicate/negative/large cases
  perf: { make: () => { const a=[]; for (let i=0;i<50000;i++) a.push(i); return [a, 99997]; }, note: "50,000 numbers. An O(n²) scan will not make it." },
        // include perf whenever the level is about beating a slower approach. Pure JS arrow function, no outside references, returns the args array. For linked lists/trees give the array form. Reference solutions must finish within 1s in both languages.
  hints: ["gentle nudge", "the key idea", "nearly the algorithm in words"],
  sol: { py: `def pairSum(nums, target):\n    ...`, js: `function pairSum(nums, target) {\n  ...\n}` },  // idiomatic, commented where it helps. ListNode/TreeNode are provided globals.
  cx: { t: "O(n)", s: "O(n)" },
}
```
JSON-compatible values only. Python `None` = null. Python `/` pitfalls, JS negative modulo etc: make both solutions agree.
The code problem should be the level's core idea in a slightly fresh setting (our own wording; a light river/duck/bug flavour is welcome when it doesn't get in the way). Difficulty should climb across a region; bosses are Medium/Hard and combine ideas.

## JS file gotchas
Use template literals for code. Inside them write `\\n` for a backslash-n in Python code, and escape backticks and `${`.
In `p`, `why`, `q` use normal double-quoted strings or template literals; no HTML.

## Validate
    node tools/validate.mjs 3        # region 3
    node tools/validate.mjs 3 24     # just level 24 of region 3
It runs every snippet and every reference solution. Zero errors required; fix warnings unless you have a good reason.
