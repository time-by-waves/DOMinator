# CLAUDE.md

Guidance for AI coding agents (Claude Code and others).

## Do not develop on this branch

This branch (`2fdec8d`) is frozen. It is kept as a "before" example of the
branch-per-browser approach in a teaching repo. Read [README.md](README.md)
for what it shows.

- Do not change code here, and do not raise issues for bugs found here.
- Only documentation changes that explain this branch are welcome.
- All development happens on `main`, which builds Chromium and Firefox from one
  shared core. Its `CLAUDE.md` has the current rules and commands.

## What is here, for reading

- Firefox Manifest V3 extension, `browser.*` APIs, `background.scripts`.
- Phase 1 modules in `content/modules/`: `utils`, `storage`, `selector`,
  `manipulator`, `ui-manager`, coordinated by `content/main.js`.
- Phase 2 modules added by this branch: `history`, `focus`, `duplication`,
  `handles`, `tutorial`. They are not loaded by `manifest.json`, and
  `content/main.js` no longer starts the Phase 1 modules, so the extension does
  not work as a whole on this branch.
- `phase2-updates.js`: notes for wiring Phase 2 in. Not loaded and only partly
  applied.
