What this repo does: a small Obsidian plugin that turns inline code like `pf2:2` into a Pathfinder 2E action glyph, in reading view (markdown post-processor) and live preview (CodeMirror `ViewPlugin`). It also ships a 3 KB subset font in `src/styles.css` and a settings tab with five editable strings.

Assumed load: **one user, one Obsidian process, one vault**, one or two open editors, notes up to a few thousand lines, settings changed rarely. No server, no accounts, no money, no background jobs, no shared state. So "scale" here means per-keystroke work, not concurrency.

---

## Must fix

### 1. **Settings values go into `RegExp` raw — `src/main.ts:25-33` (fed from `src/settings.ts:48-51`)**
- **What this is:** `actionReplacements()` builds `new RegExp('^\\s*pf2:\\s*' + this.settings.X + '\\s*$', 'ig')` from the five user-editable strings.
- **Problem:** a value with a regex character throws or matches the wrong text, and a trailing space (invisible in the field) silently stops matching. Verified in Node: `(` → `Invalid regular expression: … Unterminated group`; `.` matches `pf2:x`; `1|r` matches `pf2:r`; `2 ` no longer matches `pf2:2`. The builder is called from the live-preview `ViewPlugin` constructor, so after saving a bad value live preview dies and every reading-view section logs an error.
- **Fix:** `const v = value.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')` before interpolation; drop the useless `g` flag.
- **If we skip it:** one typo in settings disables the plugin's only feature until the user finds the bad character.

### 2. **Settings save on every keystroke — `src/settings.ts:48,64,80,96,112` → `src/main.ts:57-65`**
- **What this is:** every `onChange` calls `saveSettings()` → `saveData()` (disk write) + `updateExtensions()` → `workspace.updateOptions()` (reconfigures all editors).
- **Problem:** typing "two" does 3 disk writes and 3 full editor reconfigures. The writes are async and not ordered, so an older value can finish last and be what is on disk after reload.
- **Fix:** debounce ~500 ms in `saveSettings` (or save on blur) and call `updateOptions()` once per settled value.
- **If we skip it:** visible lag while editing settings, plus a rare lost setting.

---

## Should fix

### 3. **Live preview rebuilds decorations on every editor update — `src/live-preview.ts:37-39`**
- **What this is:** `update()` calls `buildDecorations()` unconditionally.
- **Problem:** every keystroke, scroll, focus change and selection change re-walks the visible syntax tree and recompiles 5 regexes, even when the change is far from any icon. On a 2,000-line note this is wasted work per keystroke.
- **Fix:** return early unless `update.docChanged || update.viewportChanged || update.selectionSet`, keeping the old `DecorationSet`.
- **If we skip it:** noticeable typing lag in big notes.

### 4. **Icons are redrawn from scratch on every rebuild — `src/live-preview.ts:15-27`**
- **What this is:** `Pf2ActionWidget` does not implement `eq()`.
- **Problem:** the base `eq()` returns `false` (confirmed in the `@codemirror/view` docs), so every decoration rebuild destroys and recreates the `<span>` for every visible icon, even when the text did not change.
- **Fix:** add `eq(other) { return other.actionText === this.actionText }`.
- **If we skip it:** flicker and GC churn while typing; it compounds finding 3.

### 5. **CI never builds on PRs; releases can be published without assets — `.github/workflows/release-please.yaml:17-51`**
- **What this is:** the only build job, `package-build`, runs with `if: needs.release-please.outputs.release_created`.
- **Problem:** a broken `tsc`/esbuild merge reaches `main`; when release-please creates the tag/release, the build fails afterwards, leaving a release with no `main.js`/`styles.css`. Nothing checks PRs. It also uses `npm install` (can re-resolve `obsidian: latest` and the git dependency) and the deprecated `release-please-action@v3`.
- **Fix:** add a `build` job on `pull_request` and push that runs `npm ci && npm run build`; use `npm ci` in `package-build`; bump to `release-please-action@v4`.
- **If we skip it:** users are the first to find a broken release, and a bad release is hard to retract.

### 6. **`versions.json` is stale; the script that updates it never runs — `versions.json:1-4`, `package.json:9`, `version-bump.mjs`**
- **What this is:** versions.json stops at 0.9.0 while the plugin is 1.1.5. `version-bump.mjs` only runs from the `npm version` lifecycle, and release-please edits `package.json`/`manifest.json` directly, never `npm version`.
- **Problem:** Obsidian uses versions.json to pick a release compatible with the user's app version. There is no 1.x entry, so compatibility lookups can only see 0.9.0, even though 1.1.5 still declares `minAppVersion: 0.15.0`.
- **Fix:** backfill 1.0.0–1.1.5 (all `0.15.0`) and add a release step that runs `node version-bump.mjs`, or delete the dead script and keep the file current by hand.
- **If we skip it:** the compatibility map lies and old-app installs get the wrong build.

### 7. **No test for the matching logic that both render paths share — `src/main.ts:25-33`, `src/live-preview.ts:51-75`**
- **What this is:** the only real logic is "does this code span mean `pf2:X`". There is no test file, no test script and no runner.
- **Problem:** the cases above (regex characters, trailing space, `pf2:2` vs `pf2:20`, duplicate values) are untested, and the two paths can drift.
- **Fix:** move the builder to a pure `buildActionReplacements(settings)` and add one `node --test` file with three asserts (bundle it with the already-installed esbuild; no new dependency).
- **If we skip it:** matching regressions ship silently; the plugin's whole job is untested.

---

## Nice to have

### 8. **`.gitignore` hides the build's own entry point — `.gitignore:14`**
- **What this is:** the pattern `styles.css` also matches `src/styles.css` (confirmed with `git check-ignore --no-index`).
- **Problem:** it is only safe because the file is already tracked. Delete and recreate it, or add a new stylesheet, and git silently ignores it; the build then fails on `Could not resolve "src/styles.css"`. `fd` already hides it from listings.
- **Fix:** anchor the patterns: `/styles.css` and `/main.js`.
- **If we skip it:** a future contributor loses the font/CSS from the repo.

### 9. **Five near-identical settings blocks — `src/settings.ts:38-117`**
- **What this is:** the same ~16-line `Setting`/`addText`/`onChange` block repeated for one/two/three/free/reaction, differing only in key, glyph, label and default.
- **Problem:** ~80 lines of copy; adding an action or fixing a bug means five edits, and one missed copy is easy.
- **Fix:** a `[{key, glyph, label, default}]` table and one loop (~20 lines).
- **If we skip it:** slower changes and more drift; this is the biggest line cut available.

### 10. **Fenced code blocks are replaced too — `src/main.ts:69`**
- **What this is:** `querySelectorAll('code')` matches both inline code and `<pre><code>`.
- **Problem:** a note that documents the syntax in a fence (` ```\npf2:2\n``` `) renders the icon instead of the text; the block's `innerText` is `"pf2:2\n"`, which `\s*$` accepts.
- **Fix:** `if (codeBlock.closest('pre')) return` — or state in the README that fences are replaced too.
- **If we skip it:** you cannot show the literal syntax in a vault note.

### 11. **Icons carry no accessible name — `src/main.ts:101`, `src/live-preview.ts:20-24`**
- **What this is:** the icon is a bare `<span>` containing only the glyph.
- **Problem:** the original text is replaced in the DOM, so a screen reader gets the Unicode character name or nothing, not "two actions".
- **Fix:** add a label per action to the replacement table and set `aria-label` on the span.
- **If we skip it:** the plugin's meaning is lost for screen-reader users.

### 12. **Dead code and debug output — `src/settings.ts:3`, `src/main.ts:50`, `esbuild.config.mjs:18,49`**
- **What this is:** unused `import { clear } from 'console'`, a `console.log` on load, a `console.log(dir)` on every build, and `metafile: true` with no consumer.
- **Problem:** noise and dead weight; the `clear` import also shows the file was copy-pasted.
- **Fix:** delete the four lines.
- **If we skip it:** console spam and lint noise.

### 13. **Lint config nothing runs; unused dev deps — `package.json:17-18`, `.eslintrc`, `.eslintignore`**
- **What this is:** the eslint parser/plugin are dev deps, but there is no `eslint` entry and no `lint` script, and CI never lints. `tslib` is unused (tsc is `--noEmit`, esbuild ignores `importHelpers`), and `@types/node` has no TS consumer.
- **Problem:** install time for tools that never run, and the lint rules are not enforced.
- **Fix:** either add `"lint": "eslint src"` + `eslint` and run it in CI, or delete the config, the two eslint deps, `tslib` and `@types/node`.
- **If we skip it:** dead tooling stays and style errors go unnoticed.

### 14. **Fragile dependency sources — `package.json:12,19`**
- **What this is:** `@codemirror/language` points at `https://github.com/lishid/cm-language` (a fork's default branch; the lock resolves it as `git+ssh://…`), and `obsidian` is `"latest"`.
- **Problem:** installs depend on a third-party branch/SSH and on whatever `latest` is that day. The lock is at obsidian 1.2.8, so `npm install` can pull different types than the build was tested with.
- **Fix:** pin `obsidian` to a version or caret range, use the npm `@codemirror/language` if its types work, and always `npm ci` in CI.
- **If we skip it:** a future install can break the build for reasons unrelated to the code.

### 15. **Circular imports — `src/main.ts:7-9`, `src/settings.ts:2`, `src/live-preview.ts:1`**
- **What this is:** `main` imports `settings` and `live-preview`; both import `main` for `ACTION_STRINGS`/`PF2_CLASS`/the settings interface.
- **Problem:** it works only because every use is inside a function. The day someone uses `ACTION_STRINGS` at module top level in `settings.ts` or `live-preview.ts`, it is `undefined` at init.
- **Fix:** move the shared constants/types to a small `src/constants.ts` and import from there.
- **If we skip it:** a future refactor gets a confusing init-order bug.

### 16. **AGENTS.md is out of date — `AGENTS.md:20,29`**
- **What this is:** it says `src/styles.css` holds a "huge base64 data URI" (the whole file is 3 KB) and that `npm version` updates `versions.json` (it never runs).
- **Problem:** the next agent or contributor trusts wrong build and release facts.
- **Fix:** correct those two lines.
- **If we skip it:** repeated confusion; I hit both while auditing.

---

**Verdict:** a small, focused plugin with a sound core and no network, auth or money surface. The two must-fix items are both in the settings path (regex + save) and are a few lines each. The other real risk is release hygiene: nothing builds on PRs and the version metadata is stale.

**Lean:** -60 lines, -4 dependencies possible.

**Not checked:** I did not run the plugin inside Obsidian, so the exact `inline-code` node range and Obsidian's runtime `String.prototype.contains` alias are assumed from the typings (the d.ts declares it; the build passes). I did not run the GitHub release flow, did not decode the base64 font, and did not test mobile. No code was changed.
