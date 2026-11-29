# AGENTS.md

Obsidian plugin (TypeScript) that replaces inline code such as `pf2:2` with Pathfinder 2E action glyphs, in reading view and live preview.

## Commands

- `npm install` — no `node_modules` is committed.
- `npm run build` — `tsc -noEmit -skipLibCheck` then esbuild production build. Emits `main.js` and `styles.css` at the repo root.
- `npm run dev` — esbuild watch mode. Writes to `OUTDIR` from a local `.env` (dotenv); there is no default, so dev mode fails without it. Point it at `<vault>/.obsidian/plugins/pf2-action-icons`.
- `npm test` — bundles `src/matching.test.ts` with esbuild and runs it with `node --test` (3 asserts on the shared matching logic).
- No lint script. Automated checks: `npm run build` and `npm test`.

## Architecture

Two independent render paths that must stay in sync:

- `src/main.ts` — plugin entry, `actionReplacements()` (delegates to `buildActionReplacements`), reading-view `registerMarkdownPostProcessor`.
- `src/live-preview.ts` — CodeMirror `ViewPlugin` that replaces `inline-code` syntax nodes. Only runs when `editorLivePreviewField` is true and the cursor is outside the node.
- `src/settings.ts` — settings tab (five fields generated from one table).
- `src/constants.ts` — shared constants/types: `PF2_CLASS`, `TRIGGER_WORD`, `ACTION_STRINGS`, `Pf2ActionsSettings`, `DEFAULT_SETTINGS`, and the pure `buildActionReplacements(settings)` used by both render paths.

Both paths call `plugin.actionReplacements()` (which delegates to `buildActionReplacements`), so matching behavior changes belong in `src/constants.ts`. Saving settings is debounced (~500 ms) and then calls `updateExtensions()`, which re-registers the editor extension so live preview picks up new strings.

## Gotchas

- Settings values are trimmed and regex-escaped by `escapeRegExp` before interpolation into `new RegExp(...)`; matching stays case-insensitive.
- `src/styles.css` is a 3 KB build entry point (stylesheet + font). Do not reformat or "clean up" the file.
- `main.js` and `styles.css` at the root are generated and gitignored; never edit or commit them.
- `obsidian`, `electron`, and `@codemirror/*` are esbuild externals supplied by the app, not bundled.
- Toolchain is intentionally old and pinned (TypeScript 4.7.4, esbuild 0.17.3). `@types/node` was removed; do not re-add it unless a TS file needs Node typings. Match the pinned versions instead of upgrading.
- Versioning is automated: release-please on pushes to `main` updates `package.json`, `manifest.json`, and `CHANGELOG.md`. `versions.json` is edited by hand; CI fails when it lacks the current `package.json` version. Do not hand-bump versions. The release workflow uploads `main.js`, `manifest.json`, and `styles.css`, so the build must produce all three.
- `README.md` is the user-facing syntax reference; update it when the code-block syntax or defaults change.
