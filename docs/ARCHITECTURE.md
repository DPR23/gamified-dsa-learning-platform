# How Quack the Code is built

A static page: no server, no build step, no framework. `index.html` loads the scripts in order, and each one adds its part to one global object, `Q`.

## The parts

| Part | What it does |
|---|---|
| `js/world.js` | The river: 10 regions, 100 levels, which drill each level uses |
| `data/r01.js` to `r10.js` | The course. Each file holds the 10 levels of one region: cards, questions, one coding problem |
| `js/drills.js` | The drills. Each is a pure function that returns a list of steps |
| `js/core.js` | Saved game, sound, text helpers, C++ colouring, the code editor |
| `js/ui.js` | Pages, map, dialogs |
| `js/play.js` | The learn, drill and code stages, and the scratch pad |
| `js/battle.js` | Battles, bosses, arcade, daily catch |
| `js/nest.js` | Hats, bug cabinet, log, settings, saves |
| `js/art.js` | Every picture, as functions that return SVG |
| `js/harness.js`, `cpp/quack.hpp` | Turn a problem and the player's code into one C++ program, and compare the answers |
| `js/cpp.js` | The C++ compiler in the browser |

The format of a level is described in `SPEC.md`.

## What happens when you press Run

1. `harness.js` puts your code and a small `main` into one program. The function signature in the level (`sig`) decides the types.
2. A worker holds Clang, compiled to WebAssembly, and the standard headers, already parsed. It turns the program into a WebAssembly module.
3. The C++ standard library is a second, ready-made module. `cpp.js` fills in the addresses that connect the two, so no separate linker runs.
4. Another worker runs the module once per test, each time from a clean slate. An endless loop is stopped after 3 seconds, and only that worker is replaced.
5. Checks built into the program catch what C++ normally leaves undefined: an index out of range, `int` overflow, a null pointer, memory used after `delete`. The game turns them into a sentence and a line number.
6. If all tests pass and the level has a large input, that runs too, with a limit of 2.5 seconds.

All of this happens in the browser. No server compiles or runs your code.

## Where the compiler comes from

`tools/get-cpp.sh` builds `cpp/dist/` (about 27 MB). The page downloads it once, and the browser keeps it if it is allowed to. Without `cpp/dist/` the page fetches the npm package `browsercc` from a public CDN and prepares it in the browser, which takes longer the first time.

## Limits worth knowing

- Memory leaks are not reported. A solution that forgets `delete` still passes.
- Recursion reaches roughly 10,000 calls in Chrome, far less than a program on your computer.
- Exceptions are switched off, and a few headers are missing, such as `<random>`, `<regex>` and `<thread>`.
- The program is 32-bit: `size_t`, `long` and pointers have 4 bytes there, and 8 on most computers.

## Checking a change

| Command | Checks |
|---|---|
| `node tools/validate.mjs 4` | Region 4 with g++ on your computer: every snippet, answer and solution |
| `node tools/runcode.mjs 31-40` | The same levels with the compiler in the browser |
| `node tools/test-drills.mjs` | Every drill |
| `node tools/play.mjs 1-3` | A bot plays levels 1 to 3 with real mouse clicks |
| `node tools/simulate.mjs` | The balance of the battles |

`validate.mjs` needs g++ 13 or newer. The browser checks need Playwright.
