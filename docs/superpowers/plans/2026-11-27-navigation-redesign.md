# Band Atlas Navigation Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild Band Atlas from clean source files and add Option A navigation: Home overview, pinned "where am I" bar, phone icon tab bar, visible sub-tabs, and a Percussion back button. Nothing else changes.

**Architecture:** Split today's single `index.html` mechanically into `src/` files (markup, CSS sections, classic JS scripts that share globals, in their current order). A zero-dependency Node build script concatenates them back into `public/index.html`. Task 1 proves the build reproduces today's site exactly. Every later task edits `src/` and rebuilds.

**Tech Stack:** Plain HTML/CSS/JS (no framework), Node 22 built-ins only (`node:test`, `node:fs`), Firebase Hosting, axe-core 4.10.x (injected in the browser for checks).

**Spec:** `docs/superpowers/specs/2026-11-27-navigation-redesign-design.md` (approved 2026-11-27). Read it alongside this plan.

## Global Constraints

- No npm dependencies. The build uses Node built-ins only. Nathan must be able to run `node tools/build.mjs` with nothing to install.
- The current `index.html` is the source of truth for all content, data and behavior. Port it; never retype data from memory.
- Diagram layouts are locked: woodwind = player's view, current approved shapes; brass valves/slide unchanged. No visual change without Nathan's OK.
- Keep the piano note strip, all CSS tokens (light and dark), and the fonts Public Sans / Big Shoulders Display / JetBrains Mono.
- Saved state must keep working: localStorage `bfa` keys `ins, note, view, acc, labels, anim, sc, prog, qzBest`, plus `atlas-ovr`. Hashes `#<instrumentId>-<view>-<note>` and `#percussion-<sub>` must resolve exactly as today.
- Phone layout applies below 720px wide. Touch targets are at least 44px.
- Never run the live `firebase deploy` without Nathan's explicit go-ahead after he reviews the preview.
- Commits end with the session attribution lines. Nathan's style: space-dash-space, never an em dash, in any UI copy.

## Review Focus

1. **A returning student with old `bfa` and no `seen` key** must land where they left off, never on Home. Test in Task 2 (`startRoute`).
2. **Old shared links** (`#clarinet-scales`, `#flute-note-Cs5`-style, `#percussion-mallets`) must open the same place they do today. Test in Task 2 plus the regression checklist in Task 8.
3. **Non-Virginia-audition instruments** must not show Audition drill or Checklist sub-tabs, and switching instruments while on a hidden sub-tab must fall back to Practice. Test in Task 6.
4. **Going Percussion → Back** must restore the exact instrument, tab and note, including after a page reload while in Percussion (last instrument comes from `bfa`, not memory). Test in Task 7.
5. **Teacher overrides still apply** (`atlas-ovr` cache plus Firestore) after the restructure. Check on the preview channel in Task 9, since overrides can't load from a local server.

---

## File Structure

```
src/
  index.template.html    markup shell with <!--@css--> and <!--@js--> slots (from lines 1-916 + 4749-end)
  css/                   one file per current CSS section, numbered for order:
    00-base.css … 90-editor.css, plus nav.css (new: pinned bar, bottom bar, sub-tabs, home)
  js/                    one classic script per current section, numbered for order (globals shared):
    10-woodwind-data.js  20-notes.js  25-woodwind-layouts.js  30-parse.js  35-brass.js
    40-instruments.js    45-build-data.js  50-helpers.js
    55-woodwind-diagram.js  56-brass-diagram.js   (drawing kept separate from data, ready for the later redraw)
    60-staff.js  62-audio.js  65-render.js  70-scales.js  72-history.js  74-search.js
    76-events.js  78-explore.js  80-tools.js  82-quiz.js  84-rhythm.js  86-learn.js
    88-percussion.js  90-audition.js  95-firebase-editor.js
    nav-state.js         (new, Task 2: pure routing/state helpers, also loadable in Node for tests)
    nav-ui.js            (new, Tasks 3-7: home, pinned bar, bottom bar, sub-tabs, perc back)
tools/build.mjs          concatenates src → public/index.html
tests/build.test.mjs     build reproduces the reference
tests/nav-state.test.mjs routing logic
tests/browser/checks.js  DOM assertions pasted into the browser; prints PASS/FAIL lines
reference/index.original.html   untouched copy of today's site (Task 1)
firebase.json            copied from Nathan's deploy folder (Task 0)
```

---

### Task 0: Connect Nathan's deploy folder (Nathan + Claude, ~5 min)

**Files:** Create `firebase.json` (copy). Possibly `.firebaserc`.

- [ ] **Step 1:** Ask Nathan for access to the folder where he runs `firebase deploy` (device folder access request).
- [ ] **Step 2:** Read its `firebase.json` and `.firebaserc`. Record the `hosting.public` directory and any rewrites/headers in the commit message.
- [ ] **Step 3:** Copy both into the repo root. If `hosting.public` isn't `public`, either set the build output to match or, with Nathan's OK, change it to `public`.
- [ ] **Step 4:** Commit: `chore: add firebase hosting config from deploy folder`.

### Task 1: Mechanical split plus build that reproduces today's site

**Files:**
- Create: `reference/index.original.html` (copy of current `index.html`), all `src/` files listed above except `nav-*`, `tools/build.mjs`, `tests/build.test.mjs`
- Delete: root `index.html` once the test passes (the build output replaces it)

**Interfaces:**
- Produces: `node tools/build.mjs` writes `public/index.html`. The template slots `<!--@css-->` and `<!--@js-->` are filled from `src/css/*.css` and `src/js/*.js` in filename order. `src/js/nav-state.js` is included **first**, since later tasks use it. A file may start with `// @skip-in-browser` to be excluded (not used yet).

- [ ] **Step 1: Write the failing test** `tests/build.test.mjs`:
  `test('build reproduces the reference site')`: run the build, read `public/index.html` and `reference/index.original.html`, normalize both (trim trailing whitespace per line, collapse blank-line runs), and `assert.equal` them.
- [ ] **Step 2:** Run `node --test tests/` → FAIL (no build script).
- [ ] **Step 3:** Split along the existing section banners (`/* ===== … ===== */`, CSS lines 12-729, JS lines 917-4749) into the files above, cutting exactly at banners. Split the woodwind and brass diagram sections into `55-` and `56-`. Write `tools/build.mjs` (about 40 lines: read the template, join files with `\n`, write output, print byte count).
- [ ] **Step 4:** Run `node --test tests/` → PASS. Also run `node tools/build.mjs` and open `public/index.html` in the browser preview. Note tab, Scales and Percussion should render with no console errors.
- [ ] **Step 5:** Commit: `refactor: split site into src files with reproducible build`.

From here on, the build test compares against a *moving* reference. After Task 1, change the test to `test('build succeeds and output has no leftover slot markers')` (assert the output contains `id="note"` and no `<!--@`). The reference copy stays for side-by-side regression checks.

### Task 2: Routing and first-visit logic (`nav-state.js`)

**Files:** Create `src/js/nav-state.js`, `tests/nav-state.test.mjs`

**Interfaces (all pure, no DOM; the file ends with `if (typeof module!=='undefined') module.exports = {parseHash, buildHash, isFirstVisit, startRoute, subFor};`):**
- `parseHash(hash: string, instrumentIds: string[]) -> {kind:'inst', inst, view, note, sub} | {kind:'perc', sub} | null`, with the same rules as today's `restoreFromHash`. An optional trailing `~<sub>` segment is allowed; `view` is mapped through the existing `HASHV` table, passed in as a 3rd arg.
- `buildHash(state) -> string`: inverse of `parseHash`. Omits `~sub` when the sub is the view's default.
- `isFirstVisit(bfaRaw: string|null) -> boolean`: true only when `bfaRaw` is null/empty/unparseable. **Any existing `bfa` object counts as seen**, with or without `seen`.
- `startRoute(hash, bfaRaw, instrumentIds, HASHV) -> 'home' | 'restore-hash' | 'restore-saved'`. A valid hash wins, then a first visit gives `'home'`, otherwise `'restore-saved'`.
- `subFor(view, saved, allowed: string[]) -> string`: the saved sub if allowed, else `allowed[0]`.

- [ ] **Step 1: Write failing tests** with these cases (ids `['flute','clarinet']`, HASHV from the source):
  - `startRoute('', null, …) === 'home'`
  - `startRoute('', '{"ins":"flute","view":"scale"}', …) === 'restore-saved'` *(Review Focus 1)*
  - `startRoute('#clarinet-scales', null, …) === 'restore-hash'` (a deep link beats Home)
  - `parseHash('#percussion-mallets')` → `{kind:'perc', sub:'mallets'}`
  - `parseHash('#clarinet-scales')` → inst `clarinet`, view `scale`, sub undefined *(Review Focus 2)*
  - `parseHash('#tuba-scales')` with tuba unknown → `null`
  - `isFirstVisit('not json') === true`, `isFirstVisit('{}') === false`
  - `subFor('scale','drill',['practice']) === 'practice'` *(Review Focus 3)*
  - Round trip: `parseHash(buildHash(x))` deep-equals `x` for one inst case and one perc case.
- [ ] **Step 2:** `node --test tests/` → FAIL.
- [ ] **Step 3:** Implement. Then refactor `72-history.js` `restoreFromHash` to call `parseHash` (same behavior), and make `76-events.js` `init()` call `startRoute` (the `'home'` branch is a no-op until Task 3).
- [ ] **Step 4:** `node --test tests/` → PASS. Build, then in the browser check that `#clarinet-scales` and `#percussion-rhythms` still open correctly.
- [ ] **Step 5:** Commit: `feat: pure routing and first-visit helpers`.

### Task 3: Home overview

**Files:** Modify `src/index.template.html` (add `<section id="home" hidden>` and a Home tab button `data-v="home"`, desktop only), `65-render.js` (`VIEWS`, `renderView`), `src/css/nav.css`. Create `nav-ui.js`.

**Interfaces:**
- Consumes: `setView(v)`, `selectInst(id, note)`, `showPerc(sub)`, `store.set(obj)`, `startRoute`.
- Produces: `renderHome()`, `goHome()` (sets view `home`, hides the strip and pinned note readout). `setView('home')` is valid. Home is **never** saved as `view` in `bfa` (like Quiz today). Picking an instrument on Home calls `selectInst(id)` then `setView('note')` and does `store.set({seen:true})`.

- [ ] **Step 1:** Add to `tests/browser/checks.js` a `checkHome()` block that asserts: with `localStorage` cleared and no hash, on load `#home` is visible; there are 8 `.home-card` elements whose titles equal Appendix A in order; clicking the card titled "Scales" shows `#scales`; with `bfa` = `{"ins":"flute"}` and no hash, reload does **not** show `#home`.
- [ ] **Step 2:** Run it in the browser preview → FAIL.
- [ ] **Step 3:** Build Home to Figma screen 1. Copy is exact from spec Appendix A. Cards are buttons in a 2-column grid under 720px and 4 columns above. The welcome panel's "Pick your instrument" opens the existing instrument picker.
- [ ] **Step 4:** Run checks → PASS. axe on `#home` at 390px and 1280px → 0 violations.
- [ ] **Step 5:** Commit: `feat: first-visit Home overview`.

### Task 4: Pinned "where am I" bar and shrinking strip

**Files:** Modify `src/index.template.html` (header markup), `65-render.js` (`setView` no longer hides `.strip-wrap` outside Note; hide it only for Home and Percussion), `nav-ui.js`, `nav.css`.

**Interfaces:**
- Produces: `updatePinnedNote()`, called from `renderNote`, `selectInst` and `selectNote`, which sets the mono readout (e.g. `C#5`, using current accidental settings). The `body.is-compact` class toggles via an IntersectionObserver on a sentinel above the strip.
- Phone bar order: BA logo mark (→ `goHome`), instrument chip (opens picker), note readout, prev, next, search, gear. Desktop keeps the full header from Figma screen 4 with text tabs including Home.

- [ ] **Step 1:** `checkPinned()`: after scrolling `window` 1500px on the Note tab, `.pin-bar` `getBoundingClientRect().top === 0`, the readout text equals the note name, and `body.is-compact` is set. Tapping a strip key while on Scales changes the readout and switches to Note (today's `selectNote` behavior).
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement with `position: sticky`. The compact strip is 26px tall vs full height. Keep strip keys clickable in both states.
- [ ] **Step 4:** Run → PASS. axe 0 at both widths. Tab order: logo → chip → prev → next → search → gear → strip.
- [ ] **Step 5:** Commit: `feat: pinned instrument/note bar with compact strip`.

### Task 5: Phone icon tab bar

**Files:** Modify template (inline SVG icons from spec Appendix A inside the existing `.vt` buttons, plus a `<span class="vt-label">`), `nav.css`.

**Interfaces:** No new JS functions. It reuses the `.vt` buttons and `setView`. Under 720px, `.vtabs` becomes `position: fixed; bottom: 0`, labels are hidden except on `.is-on`, and each button keeps `aria-label="<full tab name>"` and `title` (for hover). Press-and-hold shows the label via `:active` CSS (no JS).

- [ ] **Step 1:** `checkTabbar()` at a 390px viewport: all 7 `.vt` are fully inside `window.innerWidth` (no horizontal overflow on `.vtabs`); each is ≥44px tall; exactly one `.vt-label` is visible; every `.vt` has a non-empty `aria-label`. At 1280px, labels show and the bar is at the top.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement. Add bottom padding to `main` equal to the bar height so content isn't hidden behind it.
- [ ] **Step 4:** Run → PASS. axe 0.
- [ ] **Step 5:** Commit: `feat: phone icon tab bar`.

### Task 6: Visible sub-tabs everywhere

**Files:** Modify `70-scales.js`/`90-audition.js` (Scales), `82-quiz.js`, `86-learn.js`, `80-tools.js`, `88-percussion.js`, `nav-ui.js`, `nav.css`.

**Interfaces:**
- Produces: `renderSubtabs(container: Element, items: {id, label, hidden?}[], activeId, onPick(id))`, which renders one shared segmented control (`role="tablist"`, buttons `role="tab"`, `aria-selected`, arrow-key navigation). `saveSub(view, id)` stores it in `bfa.sub[view]`. Consumes `subFor`.
- Sets: Scales `practice | drill | list` (drill/list hidden unless the instrument is Virginia-audition, using the existing `va-only` test); Quiz uses its 3 existing `data-m` modes with their current labels; Learn `inst | rhythm`; Tools `tuner | drone | metro | transpose` (show one panel at a time); Percussion `rudiments | rhythms | mallets`.

- [ ] **Step 1:** `checkSubtabs()`: each of the 5 views shows exactly one `[role=tablist]` under its title, with the right labels. Choosing Tools → Drone shows only the drone panel. On a non-VA instrument, Scales shows 1 tab. Save `drill` on a VA instrument, switch to a non-VA instrument, and the Practice panel shows *(Review Focus 3)*. Reload and the last sub per view is restored.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Replace each view's existing mode buttons with `renderSubtabs`, keeping their existing handlers.
- [ ] **Step 4:** Run → PASS. axe 0 (this is where the Quiz nested-interactive issue is likely fixed; confirm).
- [ ] **Step 5:** Commit: `feat: shared visible sub-tabs`.

### Task 7: Percussion back button and shell

**Files:** Modify `88-percussion.js` (`showPerc`, `hidePerc`), `nav-ui.js`, `nav.css`.

**Interfaces:**
- Before entering Percussion, `showPerc` stores `{lastIns, lastView, lastNote}` in `bfa` (only when coming from an instrument).
- Produces: `percBack()`, which calls `selectInst(lastIns, lastNote)` then `setView(lastView)`. Its button label is `Back to <instrument display name>` and falls back to the first instrument if nothing is saved.
- In Percussion, the pinned bar shows logo, Back, search and gear. The note readout, prev/next, strip and bottom tab bar are hidden.

- [ ] **Step 1:** `checkPerc()`: from Clarinet / Scales / Bb4, open Percussion and the button reads "Back to Clarinet" (display name). Reload on `#percussion-rhythms`, click Back, and you land on Clarinet / Scales / Bb4 *(Review Focus 4)*. `.vtabs` and the strip are hidden in Percussion.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement.
- [ ] **Step 4:** Run → PASS. axe 0.
- [ ] **Step 5:** Commit: `feat: percussion back button`.

### Task 8: Accessibility fixes and full regression pass

**Files:** Whatever the findings touch (expected: `78-explore.js`, `82-quiz.js`, template `<aside>`).

- [ ] **Step 1:** Run axe-core 4.10.x on every view plus Home and Percussion at 390px and 1280px, in light and dark. List the violations.
- [ ] **Step 2:** Fix the nested-interactive cases (Explore, Quiz) and move the Note `<aside>` out of `<main>` (or give it `role="region"` with a label).
- [ ] **Step 3:** Re-run → **0 violations** everywhere.
- [ ] **Step 4: Regression checklist.** Using the feature inventory (header controls, the 7 tabs and their controls, Percussion's 3 sections, the editor), open each feature on `reference/index.original.html` and on the build side by side, and tick each one. Spot-check diagrams for 4 instruments (flute, clarinet, alto sax, trumpet) by screenshot comparison: they must be pixel-identical apart from the surrounding layout. Run the `localStorage` carry-over check: load the build with a `bfa` copied from the reference session, and checklist progress and `qzBest` must show up.
- [ ] **Step 5:** Commit: `fix: axe issues; regression pass`.

### Task 9: Preview, approval, live deploy (Nathan + Claude)

- [ ] **Step 1:** In Nathan's deploy folder: `node tools/build.mjs` then `firebase hosting:channel:deploy redesign --project band-atlas --expires 14d`. Copy the preview URL.
- [ ] **Step 2: Nathan, once (~2 min):** Firebase console → Authentication → Settings → Authorized domains → Add domain → paste the preview domain (`band-atlas--redesign-….web.app`).
- [ ] **Step 3:** On the preview, sign in at `#editor`, make one harmless override, confirm it shows on the Note tab, then restore it *(Review Focus 5)*. Check the phone (Nathan's own) and a school Chromebook if possible.
- [ ] **Step 4:** Nathan reviews and says "go live".
- [ ] **Step 5:** `firebase deploy --project band-atlas`. Load band-atlas.web.app in a private window, then confirm Home shows, and that a normal window (with existing `bfa`) does not show Home.
- [ ] **Step 6:** Commit and push: `release: navigation redesign`.

---

## Helper assignment (execution)

| Task | Who | Why |
|---|---|---|
| 0, 9 | Claude + Nathan | Needs Nathan's computer and approval |
| 1 | Claude (Opus) | Highest risk: a bad split breaks everything |
| 2 | Haiku helper | Pure functions with exact tests |
| 3, 4, 6, 7 | Sonnet helpers, one at a time | UI work touching shared files, so not run in parallel |
| 5 | Haiku helper | CSS plus markup with a precise check |
| 8 | Sonnet helper for fixes; Claude runs the regression checklist | |
| Reviews | One fresh Sonnet reviewer per task; Opus for the final whole-branch review | |
