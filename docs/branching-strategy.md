# Branching strategy: one shared core, not one branch per browser

DOMinator is a teaching repo. It keeps two ways of supporting more than one
browser side by side, so you can see what each one costs.

| | Branch per browser ("before") | Shared core with build targets ("after") |
|---|---|---|
| Where it lives | `feature/phase1` (Chromium), `2fdec8d` (Firefox) | `main` |
| What differs per browser | Every file can differ | `platform/<browser>/` only |
| A fix to shared code | Has to land on each branch | Lands once |
| Status | Frozen. Kept as the example. | Live. All new work goes here. |

## The "before": a branch for each browser

Two lines of work started from the same commit (`801c31b`, "Phase 1 Complete")
and were never merged back together.

- **`2fdec8d`** (June 2025) stayed on Firefox and added the Phase 2 modules:
  history (undo and redo), focus mode, duplication, visual handles and the
  tutorial. It changed 9 files.
- **`feature/phase1`** (August 2025) moved to Chrome. It changed 28 files
  (+3,316 / -1,386 lines). Only a small part of that was about Chrome. Most of
  it was a rewrite of the content modules with new global names
  (`DominatorUtils` became `DOMUtils`, `DominatorSelector` became
  `ElementSelector`, and so on), plus four new modules.

### What it cost

Each cost below happened in this repo.

1. **The branches stopped being able to share code.** Phase 2 was written
   against main's module names and its `init(DOMinator)` contract. The Chrome
   branch renamed every module, so none of Phase 2 can run there without a
   rewrite. Nobody made a decision to break this. It happened because the two
   branches never had to build together.
2. **Each branch grew its own bugs.** On `2fdec8d`, `main.js` *replaced* the
   Phase 1 module start-up instead of adding to it, and the manifest never
   loaded the new module files. On `feature/phase1`, two new modules were never
   added to the manifest, and stub and backup files were left behind
   (`ai-assistant.js`, `main-new.js`, `popup-new.js`, `popup.css.backup` and
   others). A shared build would have caught all of these on the first run.
3. **The real browser differences were small.** All of the Chrome-specific
   work on `feature/phase1` could have been three changes: the background key in
   the manifest, dropping the Firefox `gecko` id, and `browser.*` versus
   `chrome.*`. That is what `platform/` holds on `main` today.
4. **The docs drifted from the code.** Both branches have READMEs that
   describe features, files and "polyfills" that are not there.
5. **The merge became a project of its own.** Bringing the two lines together
   meant choosing one module contract, porting the other branch's new modules
   by hand, and fixing the start-up code. The longer the branches had lived,
   the bigger that job would have been.

## The "after": one shared core, two build targets

```
src/                      shared core: every line both browsers run
platform/
  manifest.base.json      every manifest key both browsers share
  chromium/
    manifest.json         background.service_worker, minimum_chrome_version
    service-worker.js     loads the polyfill, then the shared background
  firefox/
    manifest.json         background.scripts, browser_specific_settings.gecko
scripts/build.mjs         src/ + polyfill + platform/<browser> -> dist/<browser>
```

The rules that keep it working:

- **Shared code calls `browser.*` only.** The
  [webextension-polyfill](https://github.com/mozilla/webextension-polyfill)
  provides `browser.*` (with promises) in Chromium. Firefox has it already.
- **A browser difference goes in `platform/`, never in an `if` in `src/`.**
  If you find yourself writing `if (isFirefox)`, stop and ask whether it can be
  a manifest key or a platform file instead.
- **Both targets build on every change.** `npm run build` builds both, so a
  file missing from the manifest breaks both browsers at once, where you will
  notice it.
- **Short-lived feature branches, merged to `main`.** Branch for a feature,
  not for a browser.

### When a long-lived branch is still right

A per-browser branch can make sense when the products have really split, for
example when one browser gets features the other will never have and the two
are released on separate schedules by separate teams. Even then, keep the
shared parts in one place (a package or a submodule) so a fix lands once.

## Try it yourself

```bash
git diff 801c31b feature/phase1 --stat   # how far the Chrome branch moved
git diff 801c31b 2fdec8d --stat          # how far the Firefox branch moved
git diff feature/phase1 2fdec8d --stat   # how far apart they ended up
cat platform/chromium/manifest.json platform/firefox/manifest.json
                                          # everything that differs on main
```
