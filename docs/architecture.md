# Architecture

DOMinator is a Manifest V3 extension written in plain JavaScript. There is no
bundler and no framework. The build only copies files and merges manifests
(see [branching-strategy.md](branching-strategy.md)).

This page describes the code as it is, including the parts that do not work
yet. Known problems are tracked as GitHub Issues, not fixed silently.

## The three parts

```
 popup (popup/)            background (background/)          content scripts (content/)
 ───────────────           ────────────────────────          ──────────────────────────
 toggle switch      ─────► getState, savePreference   ◄────► runs in every page
 border colour             toolbar icon, commands             selection, toolbar, Phase 2
        │                                                            ▲
        └──────────── browser.tabs.sendMessage({action:'toggle'}) ───┘
```

- **Popup** (`src/popup/`): an on/off switch and a border colour picker. The
  switch messages the content script in the active tab directly.
- **Background** (`src/background/background.js`): stores default
  preferences, answers `getState`, handles keyboard commands, swaps the toolbar
  icon. In Chromium it runs as a service worker
  (`platform/chromium/service-worker.js` loads it); in Firefox it runs as a
  background script.
- **Content scripts** (`src/content/`): everything that touches the page.

## Content script modules

Every module is an object on `window` (for example `window.DominatorSelector`).
They load in the order listed in `platform/manifest.base.json`, so a module may
only use modules listed above it when it first runs.

`main.js` builds one shared `DOMinator` object and passes it to each module's
`init(DOMinator)`:

```js
DOMinator = {
  enabled,          // true while the user has switched DOMinator on
  selectedElement,  // the element the toolbar is acting on
  preferences,      // everything in browser.storage.local
  modules: { utils, storage, selector, manipulator, uiManager,
             history, focusMode, duplication, handles, tutorial,
             classStripper, dominationMode, layoutAnalyzer, contentExtractor }
}
```

| Module | File | Phase | What it does |
|---|---|---|---|
| utils | `utils.js` | 1 | throttle, debounce, DOM path, `createElement` helper |
| storage | `storage.js` | 1 | wrapper around `browser.storage.local` |
| selector | `selector.js` | 1 | hover box, click to select, breadcrumbs |
| manipulator | `manipulator.js` | 1, 2 | CSS toggle, resize, move, opacity, colours |
| uiManager | `ui-manager.js` | 1 | floating toolbar in a shadow root |
| history | `history.js` | 2 | command pattern undo and redo, Ctrl+Z and Ctrl+Y |
| focusMode | `focus.js` | 2 | dims the page and centres one element |
| duplication | `duplication.js` | 2 | clones elements, `D` key |
| handles | `handles.js` | 2 | resize, rotate and margin handles |
| tutorial | `tutorial.js` | 2 | first-run walkthrough |
| classStripper | `class-stripper.js` | from `feature/phase1` | strips classes from an element, tree or page |
| dominationMode | `domination-mode.js` | from `feature/phase1` | removes page structure in stages |
| layoutAnalyzer | `layout-analyzer.js` | from `feature/phase1` | layout metrics and overlays |
| contentExtractor | `content-extractor.js` | from `feature/phase1` | main content, links, images, reading mode |

The last four are classes. `main.js` creates one instance of each. They have no
toolbar buttons yet, so you reach them from the page's DevTools console. Content
scripts run in an isolated world, so pick the extension in the console's context
menu first, then for example:

```js
DOMinator.modules.layoutAnalyzer.analyzePage()
```

### Events

Modules talk through `document` custom events:

| Event | Sent by | Listened to by |
|---|---|---|
| `dominator:elementSelected` | selector | main.js, handles, tutorial |
| `dominator:selectionCleared` | (nothing sends it yet) | main.js, handles |
| `dominator:elementUpdated` | manipulator | tutorial |
| `dominator:historyChanged` | history | (nothing listens yet) |
| `dominator:elementHovered` | (nothing sends it yet) | tutorial |
| `dominator:focusModeActivated` / `Deactivated` | focusMode | (nothing listens yet) |
| `dominator:elementDuplicated` | duplication | (nothing listens yet) |
| `dominator:tutorialCompleted` | tutorial | (nothing listens yet) |
| `dominator:disable`, `dominator:manipulate` | (nothing sends them yet) | main.js |

The gaps in this table are tracked as issues.

## Messages

| `action` | From | To | Notes |
|---|---|---|---|
| `toggle` (with `enabled`) | popup, background | content | turns the selector on or off |
| `select-parent`, `select-child`, `toggle-css` | background (keyboard commands) | content | |
| `getState` | popup | background | returns `{ enabled }` |
| `savePreference` | popup | background | writes one key to storage |
| `getPreferences` | anyone | background | returns all of storage |
| `toggleViaPopup` | popup | background | nothing handles it yet |

## Adding a module

1. Add `src/content/modules/<name>.js` that sets `window.Dominator<Name>`.
2. Add it to `content_scripts.js` in `platform/manifest.base.json`, before
   `content/main.js`.
3. Register and `init` it in `src/content/main.js`.
4. `npm run build` and load **both** targets.
