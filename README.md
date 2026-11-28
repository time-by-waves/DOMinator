# DOMinator: `2fdec8d` (the Firefox branch, with Phase 2)

> **This branch is frozen.** It is kept as the "before" half of a lesson on
> branching strategy. Do not develop here. The live code is on
> [`main`](https://github.com/time-by-waves/DOMinator/tree/main), which builds
> Chromium and Firefox from one shared core.

The code on this branch is not expected to work, and its bugs are not tracked
here. Read it for what it shows about the branch-per-browser approach.

The branch name is the short hash of its only commit, which has an empty
commit message. That is part of the lesson too: nothing about the name says
what the branch is for.

## What this branch is

In June 2025 the Firefox line of the project added the Phase 2 features on
top of `801c31b` ("Phase 1 Complete"):

| File | Feature |
|---|---|
| `content/modules/history.js` | Undo and redo using the command pattern |
| `content/modules/focus.js` | Focus mode: dims the page and centres one element |
| `content/modules/duplication.js` | Element cloning and arrangements |
| `content/modules/handles.js` | Resize, rotate and margin handles |
| `content/modules/tutorial.js` | First-run walkthrough |
| `phase2-updates.js` | Paste-in notes for wiring the above into the Phase 1 files |
| `CLAUDE.md` | Guidance for AI coding agents |

Meanwhile a separate Chrome line, `feature/phase1`, rewrote the Phase 1 code.
The two were never merged.

## What it cost

Each of these happened here.

- **It never ran as a whole.** `content/main.js` *replaced* the Phase 1
  start-up calls with the Phase 2 ones instead of adding them, and
  `manifest.json` does not load any of the five new module files. Most of
  `phase2-updates.js` was never applied. With no second browser build and no
  shared `main` to merge into, nothing forced a full run.
- **It can't share code with the Chrome branch.** This branch depends on
  `DominatorUtils`, `DominatorHistory` and the `init(DOMinator)` contract.
  `feature/phase1` renamed or removed all of them, so the Phase 2 work only
  fits one of the two branches.
- **Its Firefox-only parts were tiny.** The only things that tie this branch to
  Firefox are `background.scripts` and the `gecko` id in the manifest. The
  `browser.*` calls work in Chromium too once you load a polyfill. That is what
  `main` does now.
- **The docs fell behind the code.** The original `CLAUDE.md`, added in the
  same commit as Phase 2, said the project was "at the end of Phase 1" and
  listed only the Phase 1 modules. It has been rewritten to point agents at
  `main`. [`docs/README.md`](docs/README.md) only describes the original AI
  prompts and is now marked as historical.

## How `main` uses this work

`main` is built on top of this commit, so all of the Phase 2 code is in
`main`'s history and in its shared core (`src/content/modules/`). The merge
had to restore the Phase 1 start-up calls and list every module in the
manifest. Bugs in the Phase 2 code are tracked as issues on `main`, not here.

See
[`docs/branching-strategy.md` on main](https://github.com/time-by-waves/DOMinator/blob/main/docs/branching-strategy.md)
for the full comparison.

## Looking around

```bash
git show 2fdec8d --stat                  # everything this branch added
git diff 2fdec8d feature/phase1 --stat   # how far it is from the Chrome branch
```

If you want to load it anyway: Firefox → `about:debugging#/runtime/this-firefox`
→ **Load Temporary Add-on** → `manifest.json`.
