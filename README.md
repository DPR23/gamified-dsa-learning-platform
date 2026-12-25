# gamified-dsa-learning-platform

[![Quack the Code: a rubber duck on a river, with bugs in the reeds](thumb.png)](https://dpr23.github.io/gamified-dsa-learning-platform/)

**[Play it in your browser](https://dpr23.github.io/gamified-dsa-learning-platform/)**

**Quack the Code** is a browser game that teaches data structures and algorithms in C++. You are a rubber duck on a river of 100 levels in ten regions. The bugs are real.

A level has four stages:

- **Learn:** short cards with C++ you can change and run, and a demo that plays itself
- **Drill:** run the algorithm by hand, one step at a time
- **Battle:** a turn-based fight where every attack is a question; each tenth level has a boss with its own rule in place of the drill
- **Code:** a problem with real tests. Your C++ is compiled and run in the browser

It starts at zero: level 1 explains what a type, a semicolon and `cout` are. Along the way it teaches the traps that are special to C++: copies and references, `int` overflow, reading past the end, iterators that go bad, and who deletes what.

There is also a daily review of missed questions, a 60-second arcade, a scratch pad for your own C++, a hat shop, a bug cabinet and a log of your hours.

## Run it yourself

Every push to `main` puts the game on GitHub Pages (`.github/workflows/deploy.yml`). To run it on your own computer, you need node and npm to fetch the compiler, and any static web server to serve the folder. The compiler is about 27 MB of other people's software, so it is not in this repository. Fetch it once:

```bash
tools/get-cpp.sh
```

Then serve the folder, for example with Python:

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000`. Without the first step the game tries to load the same compiler from a public CDN.

Progress is saved in your browser. The log page can copy it out as text and load it back.

## How C++ runs in a browser

`js/cpp.js` runs [Clang](https://clang.llvm.org), itself compiled to WebAssembly by [browsercc](https://www.npmjs.com/package/browsercc), in a background worker. Your code becomes a small WebAssembly program and runs in a second worker, so an endless loop can be stopped without starting the compiler again. Extra checks catch what C++ normally lets pass: an index out of range, a null pointer, `int` overflow. No code leaves your computer.

The browser build is 32-bit and has no exceptions, threads or files.

## The iPhone and iPad app

`ios/` holds the same game as an app that works without the internet. `ios/setup.sh` gets it ready and opens Xcode. [ios/SUBMIT.md](ios/SUBMIT.md) is the way to the App Store.

## What is where

| Path | What it holds |
| --- | --- |
| `data/r01.js` to `r10.js` | lessons, questions, code problems and side quests, one file per region |
| `js/drills.js` | the drill generators |
| `js/battle.js`, `play.js`, `ui.js`, `nest.js` | the screens |
| `js/core.js` | saving, sound, text and the editor |
| `js/cpp.js`, `js/harness.js`, `cpp/` | the compiler, the code runner and the test harness |
| `js/art.js` | every drawing, as SVG |
| `SPEC.md`, `docs/ARCHITECTURE.md` | the format of a level, and how the game is built |
| `papers/` | privacy policy, terms and help. `node tools/papers.mjs` makes the pages from them |
| `tools/` | checks and helpers |

## Checks

These need node; the validator also needs g++ 13 or newer, and the browser checks need Playwright.

```bash
node tools/validate.mjs all
```

```bash
node tools/test-drills.mjs 200 v
```

```bash
node tools/runcode.mjs 1-10
```

```bash
node tools/play.mjs 1-10 0.85 390 844
```

The first compiles and runs every snippet and solution with memory and overflow checks, and proves that the slow solutions really are too slow. The second fuzzes the drills, the third runs the solutions in the browser's own compiler, and the fourth is a bot that plays levels in a real browser.

## Licences

The game itself: see [LICENSE](LICENSE). The compiler and the fonts belong to other people and keep their own licences: see [cpp/NOTICE.txt](cpp/NOTICE.txt), `licences/` and `fonts/`.
