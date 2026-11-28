# CLAUDE.md

Guidance for AI coding agents (Claude Code and others) working in this repo.

## What this repo is

DOMinator is a Manifest V3 browser extension for visual DOM editing, kept as a
**teaching repo** for juniors. Its main lesson is branching strategy: `main`
builds Chromium and Firefox from one shared core, while `feature/phase1` and
`2fdec8d` are frozen examples of the branch-per-browser approach. See
`docs/branching-strategy.md` and `docs/architecture.md`.

It is not meant to be market-ready. Known bugs are kept open as GitHub Issues
on purpose, as exercises.

## Rules

- **Work on `main` through short-lived feature branches.** Never add code to
  `feature/phase1`, `2fdec8d` or `simple/basic-features`.
- **Shared code calls `browser.*` only.** Never `chrome.*`. The polyfill
  provides `browser` in Chromium.
- **No browser checks in `src/`.** A per-browser difference goes in
  `platform/<browser>/` (a manifest key or a small entry file).
- **New content module?** Add it to `content_scripts` in
  `platform/manifest.base.json` (before `content/main.js`) and register it in
  `src/content/main.js`.
- **Don't fix a bug you weren't asked to fix.** If you find one, report it so it
  can become an issue.

## Commands

```bash
npm install
npm run build            # dist/chromium and dist/firefox
npm run build:chromium   # one target
npm run lint             # web-ext lint on the Firefox build
npm run start:chromium   # opens Chromium with the build loaded
npm run start:firefox    # opens Firefox with the build loaded
```

There are no automated tests yet.

## Layout

- `src/background/background.js`: shared background script
- `src/content/main.js`: builds the `DOMinator` object and starts every module
- `src/content/modules/*.js`: one module per file, each sets `window.Dominator<Name>`
  (the four modules from `feature/phase1` are classes instead)
- `src/popup/`: toolbar popup
- `platform/manifest.base.json`: shared manifest keys
- `platform/chromium/`, `platform/firefox/`: per-browser manifest keys and entry files
- `scripts/build.mjs`: copies and merges into `dist/<browser>`
- `docs/prompts/`, `docs/history/`: original prompts and old notes, for reference only
