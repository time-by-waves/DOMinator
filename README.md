# DOMinator: `feature/phase1` (the Chromium branch)

> **This branch is frozen.** It is kept as the "before" half of a lesson on
> branching strategy. Do not develop here. The live code is on
> [`main`](https://github.com/time-by-waves/DOMinator/tree/main), which builds
> Chromium and Firefox from one shared core.

The code on this branch is not expected to work, and its bugs are not tracked.
Read it for what it shows about the branch-per-browser approach, not as a
reference for how to build the extension.

## What this branch is

In August 2025 the project moved to Chrome on this branch, starting from
`801c31b` ("Phase 1 Complete") on `main`. At the same time a separate Firefox
line, branch `2fdec8d`, added the Phase 2 features. The two were never merged.

Compared with `801c31b`, this branch changed 28 files (+3,316 / -1,386 lines):

| Kind of change | Examples | Needed for Chrome? |
|---|---|---|
| Browser APIs | `browser.*` → `chrome.*` everywhere | Partly. A polyfill would have done it in one file. |
| Manifest | `background.scripts` → `background.service_worker`, `gecko` settings dropped, three keyboard commands dropped | Only the background key and the gecko id. |
| Rewrite of the content modules | `DominatorUtils` → `DOMUtils`, `DominatorSelector` → `ElementSelector`, IIFE objects → classes, a new event emitter | No |
| New features | `class-stripper.js`, `domination-mode.js`, `layout-analyzer.js`, `content-extractor.js` | No |
| Left-over files | `ai-assistant.js`, `stroke-analyzer.js`, `advanced-manipulator.js` (empty stubs), `main-new.js`, `popup-new.js`, `popup.css.backup` | No |

## What it cost

Each of these happened here.

- **Phase 2 cannot run on this branch.** The Phase 2 modules on `2fdec8d`
  call `DominatorUtils`, `DominatorHistory` and `init(DOMinator)`. This branch
  renamed or removed all of them. Sharing Phase 2 would mean rewriting it.
- **Most of the diff is not about Chrome.** The rename and the new features
  rode along with the browser move, so the branch can't be merged back without
  taking all of it.
- **Things fell out of the manifest.** `layout-analyzer.js` and
  `content-extractor.js` are never loaded. The background calls
  `chrome.scripting` but the manifest does not ask for the `scripting`
  permission. Nothing built or loaded the Firefox side to catch these.
- **The docs promise more than the code does.**
  [`docs/README.md`](docs/README.md) and
  [`phase1-architecture.md`](phase1-architecture.md) describe Chrome and
  Firefox support "with polyfills", a tabbed toolbar, rotation, and more than a
  dozen modules that do not exist. Both are now marked as historical.

## How `main` handles the same move

On `main`, everything this branch did for Chrome fits in two small files:

- `platform/chromium/manifest.json`: the service worker key.
- `platform/chromium/service-worker.js`: loads the polyfill and the shared
  background script.

The four new modules from this branch were copied into `main`'s shared core,
so that work is not lost.

See
[`docs/branching-strategy.md` on main](https://github.com/time-by-waves/DOMinator/blob/main/docs/branching-strategy.md)
for the full comparison.

## Looking around

```bash
git diff 801c31b feature/phase1 --stat   # everything this branch changed
git diff feature/phase1 2fdec8d --stat   # how far it is from the Firefox branch
```

If you want to load it anyway: Chrome or Brave → `chrome://extensions` →
Developer mode → **Load unpacked** → this folder.
