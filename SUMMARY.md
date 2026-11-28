# SUMMARY

## What worked

- **App scaffold**: `app.json`, agent, skill, and UI all install correctly with `kirocrew app install` and activate with `kirocrew app dev`.
- **UI build**: Vite compiles the four-file React UI (`App.tsx`, `SplitTable.tsx`, `api.ts`, `data.ts`) to a single `ui/dist/index.js` in ~150 ms with zero errors. CSS is injected into the JS bundle via a custom `inlineCss` Vite plugin (`closeBundle` hook): reads `dist/index.css`, prepends a self-installing `<style>` tag injector to `index.js`, then deletes the CSS file. Result: one file, styles load from JS, `styles.css` stays untouched.
- **CSS-in-JS single-file build**: `.split-meta` uses `flex-direction: column` so "Recorded \<time\>" and the EF1 badge stack on separate lines. Installed copy confirmed at `~/.kiro/crew/apps/cleaver-fair-split/ui/dist/index.js` (5703 bytes).
- **round_robin live test** (3 agents, 6 tasks): called the kit directly; `roundRobin` + `evaluateEF1` returned correct bundles, totals, and EF1 — all PASS, totals Alice 3, Bob 5, Carol 9. Output verified against the tool description.
- **MCP server starts**: `node mcp/server.js` confirmed `[cleaver-fair] running on stdio`.
- **Dev mode**: `kirocrew app dev cleaver-fair-split` confirmed active; dashboard will live-reload on UI file changes.
- **Config file writable via node**: `node -e "..."` writes `data/config.json` as UTF-8 without BOM. Verified parse-clean.

## What didn't work / known gaps

- **CSS never loaded (fixed)**: Crew serves only `index.js`; Vite's lib build emits `index.css` separately. Fixed with a 20-line `inlineCss` Vite plugin in `vite.config.ts` (`closeBundle` hook): reads the emitted CSS, prepends a self-installing `<style>` injector to `index.js`, deletes `index.css`. No new npm dependencies. `styles.css` is unchanged -- the plugin wires it in at build time only.
- **`ui.entry` double-path bug (fixed)**: the original `app.json` had `"entry": "ui/dist/index.js"`. Crew prefixes `ui/` automatically, producing `ui/ui/dist/index.js`. Fixed to `"entry": "dist/index.js"`.
- **React error #31 (fixed)**: `EmptyState`'s `action` prop expected a React element, not a plain object. Fixed by removing `EmptyState`; empty state now renders a plain `<div>` with two `<p>` tags.
- **Storage API mismatch (fixed)**: the original agent prompt used a non-existent `/storage/` route. Correct endpoint is `GET/PUT /api/apps/{name}/config`. The agent now bypasses the HTTP API entirely and writes `config.json` directly with node.
- **EF1 pair schema mismatch (fixed)**: skill documented `i`/`j` pair keys; actual output uses `a`/`b`. Corrected in `skills/fair-split/SKILL.md`.
- **PowerShell BOM (fixed)**: PowerShell `Out-File` and `Set-Content` write a UTF-8 BOM by default. Agent and skill now require node `fs.writeFileSync` with `'utf8'` encoding, which writes clean UTF-8.
- **HTTP PUT auth (resolved)**: `PUT /api/apps/cleaver-fair-split/config` requires a gateway session token not available to agents. File-write via node is now the only save path; the HTTP route is not used.
- **`kirocrew app enable` blocked by policy**: the gateway's `agent.apps_allow_third_party` flag is `false`. Dev mode (`kirocrew app dev`) bypasses this for local development.
- **`@kirocrew/app-sdk` not on npm**: host-resolved at runtime. Removed from `peerDependencies` so `npm install` does not fail.

---

## UI polish (2026-11-29)

- **Meta block**: "Recorded \<time\>" and "EF1 PASS / FAIL" badge are now on separate lines (`flex-direction: column`) with 0.4 rem gap.
- **Table column spacing**: cells use 0.625 rem × 1 rem padding. Agent column has `min-width: 7 rem`. Cost column has `min-width: 6 rem`, `padding-left: 2 rem`, and `font-variant-numeric: tabular-nums`. Tasks column takes remaining width.
- **Empty state**: "Run a split" button removed. Text reads "No split yet. Run the fair-split agent in chat." No action button, no `useChatLauncher` import.
- **EF1 badge label**: now reads "EF1 PASS" / "EF1 FAIL" (label includes "EF1") to be self-contained when read without context.

---

## Fixed Facts checklist

| # | Fixed Fact | Status |
|---|-----------|--------|
| 1 | MCP server path is `C:/Users/user/Personal Projects/cleaver/mcp/server.js` | ✅ Used verbatim in `app.json` mcpServers command |
| 2 | `round_robin` takes `items` and `costsPerAgent` (one row per agent, row order = turn order, lower cost = better) | ✅ Skill, agent prompt, and test all use this exact signature |
| 3 | Returns `bundles`, `totals`, `ef1` — reported as-is, never recomputed | ✅ Agent prompt says "never compute fairness yourself"; skill echoes this rule |
| 4 | Config save uses node `fs.writeFileSync`, not PowerShell, not HTTP PUT | ✅ Agent and skill both specify node; skill documents the exact one-liner |

## Rules checklist

| # | Rule | Status |
|---|------|--------|
| 1 | Only create/edit files inside `cleaver-crew` | ✅ |
| 2 | Separation of concerns: data (`data.ts`), I/O hook (`api.ts`), rendering (`SplitTable.tsx`), composition (`App.tsx`) | ✅ |
| 3 | Never use banned wording | ✅ Checked |
| 4 | README with what it does, install steps, and link to `github.com/zenyaa07/cleaver` | ✅ |
| 5 | MIT LICENSE | ✅ |
| 6 | SUMMARY.md (this file) | ✅ |
