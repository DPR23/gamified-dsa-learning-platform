# gamified-dsa-learning-platform

**Quack the Code** is a browser game that teaches 100 hours of data structures and algorithms. You are a rubber duck on a river of 100 levels in ten regions. The bugs are real.

Each level has four stages:

- **Learn:** short cards and a demo that plays itself
- **Drill:** run the algorithm by hand, one step at a time
- **Battle:** a turn-based fight where every attack is a question; each tenth level is a boss with its own rule
- **Code:** a problem with real tests, in Python or JavaScript

There is also a daily review of missed questions, a 60-second arcade, a hat shop, a bug cabinet and a log of your hours.

## Play

There is no build step. Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

Python code runs in the browser with [Pyodide](https://github.com/pyodide/pyodide), loaded from a CDN the first time. To make the game carry its own copy instead (about 15 MB, not committed):

```bash
tools/get-python.sh
```

Progress is saved in your browser. The log page can copy it out as text and load it back.

## What is where

| Path | What it holds |
| --- | --- |
| `data/r01.js` to `r10.js` | lessons, questions, code problems and side quests, one file per region |
| `js/drills.js` | the drill generators |
| `js/battle.js`, `play.js`, `ui.js`, `nest.js` | the screens |
| `js/core.js`, `harness.js` | saving, sound, the editor and the code runner |
| `js/art.js` | every drawing, as SVG |
| `SPEC.md` | the format of a level |
| `tools/` | checks and helpers |

## Checks

The browser checks need Node and Playwright.

```bash
node tools/validate.mjs all
```

```bash
node tools/test-drills.mjs 200 v
```

```bash
node tools/play.mjs 1-10 0.85 390 844
```

The first one runs every snippet and reference solution, the second fuzzes the drills, and the third is a bot that plays levels in a real browser.
