# Home = Instrument Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (Nathan chose Native for the UI cleanup; same here unless he says otherwise). Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the "Home with pictures" (first Package B) with Nathan's sketched instrument page - diagram, key facts, history, care tips, 8 tiles - and let him edit the new info in the teacher editor.

**Architecture:** Built-in drafts live in `src/js/42-instrument-info.js` (`INFO`, `infoFor(id)`). Saved editor changes come from the same Firestore collection the fingering editor uses (`atlas/info_<id>`, field `json`), applied by `ovrApply()` into `INFO_OVR`. `renderHome()` in `nav-ui.js` is rewritten; the editor gets a "Home info" tab.

**Tech Stack:** Plain HTML/CSS/JS, Node 22 built-ins, headless Chrome checks, Firestore REST (existing helpers `fbWrite`, `fbDelete`, `ovrCacheSet`).

**Spec:** `docs/superpowers/specs/2026-11-29-ui-cleanup-design.md`, section "B. Home = instrument page (REVISED)". Mockup `mock-home-full.png`. Content draft for review: `claude/home-instrument-info-draft.md` (generated from `42-instrument-info.js`).

## Global Constraints

- Branch `ui-cleanup` (PR #1). Do not merge or deploy until Nathan approves the preview and the content.
- All 8 destinations stay on Home, same order: Note, Range chart, Scales, Explore, Quiz, Tools, Learn, Percussion.
- Tile icons = the tab bar's icons; Range chart and Scales icons must be different shapes.
- Every info string goes through `esc()` (it can come from Firestore).
- No Firestore rule changes; only nc5716@ccpsweb.org can write (existing rules).
- Diagrams locked; at most one brass-filled button per screen; 44px targets; light + dark.
- UI copy: space-dash-space, never an em dash.

## Review Focus

1. **Saved info with odd text** - HTML characters, empty history, zero or many care tips: shown escaped, empty sections hidden, never broken. Test in Task 3.
2. **Restore built-in** - deleting `info_<id>` brings the draft back immediately for that instrument only. Test in Task 3.
3. **Instrument switch while on Home** - facts, history, tips and diagram all change together. Test in Task 2.
4. **Instruments that share fingerings** (e.g. Horn double/single, Tuba 3/4-valve) get their own info, not each other's. Test in Task 1.
5. **Phone** - nothing wider than 390px, tiles 4 across. Test in Task 2.

---

### Task 1: Instrument info data

**Files:** Create `src/js/42-instrument-info.js` (already drafted). Test: `tests/info.test.mjs`.

**Interfaces:** Produces `INFO` (id -> `{made, role, history, care: string[]}`), `INFO_OVR` (same shape, partial), `infoFor(id) -> {made, role, history, care}` (override fields win).

- [ ] **Step 1:** Write `tests/info.test.mjs` (node:test, loads 40-instruments.js + 42-instrument-info.js in a vm): every `INSTRUMENTS` id has `INFO[id]` with non-empty `made`, `role`, `history` and 3-5 `care` tips; no tip or history contains an em dash; `infoFor('horn').history !== infoFor('hornf').history`; with `INFO_OVR.flute = {history: 'X'}`, `infoFor('flute').history === 'X'` and `infoFor('flute').made` is still the draft.
- [ ] **Step 2:** Run `npm test` - expect FAIL until the file is wired into the build order (or a missing entry).
- [ ] **Step 3:** Fix whatever fails.
- [ ] **Step 4:** `npm test` - PASS. Commit `feat: instrument info drafts for Home`.

### Task 2: New Home render

**Files:** Modify `src/js/nav-ui.js` (`renderHome`, `homeTileIcon`; delete `heroNote`, `homeMini`), `src/css/nav.css` (replace `.home-hero`/`.home-now`/`.home-card` rules with `.mh-*`), `src/js/76-events.js:23` (keep the first-visit re-render). Test: `tests/browser/checks.js` (replace `checkHomeB` with `checkHomeC`; update `checkHome` selectors to `.home-tile`).

**Interfaces:** Consumes `infoFor(id)`, `icon()`, `transText(ins)`, `svgWW`, `miniBrass`, `fingerings`.

- [ ] **Step 1: Write `checkHomeC`** (390 and 1280): Home shows `h2` = `S.ins.name`; "Change instrument" button focuses `#inst-sel`; a diagram svg is visible; Key facts rows include Family, Pitch, Written range, Clef, Made of, Section role with Made of = `infoFor(S.ins.id).made`; History text = `infoFor(...).history`; care `li` count = `infoFor(...).care.length`; 8 `.home-tile` in order, each svg 40px, Range chart svg markup differs from Scales svg markup; no "Welcome to Band Atlas", no "Pick up where you left off"; then `selectInst('trumpet')` while on Home: h2 "Trumpet / Cornet" and History = trumpet's; at 390 `document.documentElement.scrollWidth <= 390` and tiles 4 per row; at 1280 two columns (facts card top equals instrument card top).
- [ ] **Step 2:** Run - expect FAIL.
- [ ] **Step 3:** Implement per spec B (REVISED) and the mockup; every info string through `esc()`; hide History/Care sections when empty; Home re-renders on instrument change (call `renderHome()` from `selectInst` when `S.view==='home'`).
- [ ] **Step 4:** Run `checkHomeC` (390, 1280), `checkHome`, `checkLessBoxy`, `regress.mjs`, `npm test` - PASS. Screenshot desktop + phone, light + dark.
- [ ] **Step 5:** Commit `feat(B): Home is an instrument page`.

### Task 3: Teacher editor "Home info" tab + saved overrides

**Files:** Modify `src/js/95-firebase-editor.js` (`ovrApply` handles `info_` docs; new `edInfoRender`, `edInfoSave`, `edInfoRestore`; tab switch in `edRender`), `src/css/90-editor.css`. Test: `tests/browser/checks.js` (`checkInfoOverride`, `checkEditorInfo`).

**Interfaces:** Firestore doc id `info_<instrumentId>`, stored as `{json: JSON.stringify({made, role, history, care: string[]})}` like the other docs. `ovrApply(docs)` sets/deletes `INFO_OVR[id]` and returns true when Home should re-render.

- [ ] **Step 1: Write `checkInfoOverride`**: `ovrApply({info_flute: JSON.stringify({history: '<b>x</b> & y', care: []})})`, go Home on flute: History shows the literal text `<b>x</b> & y` (no bold element), Care section hidden, Made of still the draft; trumpet unaffected; `ovrApply({})` restores flute's draft history.
- [ ] **Step 2: Write `checkEditorInfo`**: open `#editor`, pick the "Home info" tab: inputs for Made of, Section role, a History textarea and a Care tips textarea (one tip per line) prefilled from `infoFor`; instrument select lists all 31 instruments; Save and Restore are disabled when signed out (`edCanSave()` false) with the existing sign-in message.
- [ ] **Step 3:** Run both - expect FAIL.
- [ ] **Step 4:** Implement. Save builds `{made, role, history, care}` from the fields (care = non-empty trimmed lines), `fbWrite('info_'+id, obj)`, then `ovrCacheSet` + `ovrApply` like `edSave`. Restore uses the existing two-click arm pattern and `fbDelete`.
- [ ] **Step 5:** Run both checks, `checkHomeC`, `regress.mjs`, `npm test` - PASS. Commit `feat(editor): Home info tab`.

### Task 4: Verify and ship a new preview zip

- [ ] **Step 1:** Every browser check at 390 and 1280, `regress.mjs`, `npm test` - all PASS (known: `checkSmoke` predates Home-first visits).
- [ ] **Step 2:** Fresh-context whole-branch review of the Task 1-3 diff; fix Critical/Important with tests.
- [ ] **Step 3:** Rebuild, push `ui-cleanup`, send Nathan a new `band-atlas-site` zip and the preview command `firebase hosting:channel:deploy ui-cleanup --project band-atlas --expires 14d`.
- [ ] **Step 4:** After Nathan approves the preview and the content: merge PR #1; he runs `firebase deploy --only hosting --project band-atlas`.
