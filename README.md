# DOMinator

A browser extension for changing any web page by pointing and clicking: select
an element, then resize, recolour, hide, duplicate or rotate it without writing
CSS.

DOMinator is a **teaching repo**. It is not a finished product, and it
deliberately keeps its known bugs open as GitHub Issues so they can be worked
on as exercises. Its main lesson is about branching: how to support Chromium
and Firefox from one codebase, and what it costs when you use a branch per
browser instead. Start with [docs/branching-strategy.md](docs/branching-strategy.md).

## Branches

| Branch | What it is |
|---|---|
| `main` | The live branch. One shared core, built for Chromium (Chrome, Brave, Edge) and Firefox. |
| `feature/phase1` | Frozen "before" example: the Chrome-only branch. |
| `2fdec8d` | Frozen "before" example: the Firefox branch with the Phase 2 modules. |
| `simple/basic-features` | A stripped-down popup and background only version. Kept as is. |

## Quick start

You need Node.js 20 or later.

```bash
npm install
npm run build          # builds dist/chromium and dist/firefox
```

**Chromium (Chrome, Brave, Edge)**

1. Open `chrome://extensions` (in Brave, `brave://extensions`).
2. Turn on **Developer mode**.
3. Click **Load unpacked** and pick `dist/chromium`.

**Firefox**

1. Open `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on** and pick `dist/firefox/manifest.json`.

Or let web-ext open a fresh browser profile with the extension loaded:

```bash
npm run start:chromium
npm run start:firefox
npm run lint           # Mozilla's linter, run against the Firefox build
```

After changing a file in `src/`, run `npm run build` again and press reload on
the extensions page.

## Using it

1. Open any normal web page (not a browser settings page or the web store).
   Pages that were already open before you installed the extension need a
   reload.
2. Click the DOMinator toolbar icon and turn on the switch.
3. Hover to see an outline, click to select an element.
4. Use the toolbar that appears, the handles around the element, or the keys:

| Key | Action |
|---|---|
| `Ctrl+↑` / `Ctrl+↓` | Select parent / first child |
| `Ctrl+Shift+C` | Toggle the element's inline CSS |
| `D` | Duplicate the selected element |
| `Ctrl+Z` / `Ctrl+Y` | Undo / redo |
| `Esc` | Clear the selection |

Several of these do not work properly yet. That is expected. See the
[open issues](https://github.com/time-by-waves/DOMinator/issues).

## Project layout

```
src/                 shared code, the same in every browser
  background/        background script
  content/           content scripts: main.js plus content/modules/
  popup/             toolbar popup
  styles/, icons/
platform/            the only per-browser parts
  manifest.base.json
  chromium/          service worker entry and manifest keys
  firefox/           background scripts and gecko id
scripts/build.mjs    builds dist/<browser>
docs/
  branching-strategy.md   why main looks like this
  architecture.md         how the code fits together
  prompts/                the original AI prompts the project started from
  history/                old Phase 1 and Phase 2 notes, kept for reference
```

## Contributing

- Branch from `main` for each piece of work, and merge back with a pull request.
  Do not start a branch for a browser.
- Keep `src/` free of browser checks. A browser difference goes in `platform/`.
- Build and load both targets before you open a pull request.
- Found a bug? Open an issue for it.

## License

MIT. See [LICENSE](LICENSE).
