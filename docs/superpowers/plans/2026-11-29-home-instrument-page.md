# Overview Home + Instrument Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (Nathan chose Native for the UI cleanup; same here unless he says otherwise). Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the first Package B Home with (1) the blueprint overview Home from mockup C and (2) Nathan's sketched instrument page, with the new info editable in the teacher editor.

**Architecture:** Overview stays in `renderHome()` (`nav-ui.js`). The instrument page is a new view `about` (`VIEWS.about = {sec:'#about', h:'about'}`, section `#about` in the template, `renderAbout()` in new `src/js/68-about.js`). Built-in info lives in `src/js/42-instrument-info.js`; saved edits come from Firestore `atlas/info_<id>` via `ovrApply()`. The patent drawing ships as a file: `src/assets/` is copied to `public/` by the build.

**Tech Stack:** Plain HTML/CSS/JS, Node 22 built-ins, headless Chrome checks, Firestore REST (existing `fbWrite`, `fbDelete`, `ovrCacheSet`).

**Spec:** `docs/superpowers/specs/2026-11-29-ui-cleanup-design.md`, section "B. Two pages" (B1 overview, B2 instrument page). Mockups `2026-11-29-home-mock-C4.png`, `2026-11-29-home-mock.png`. Content draft: `home-instrument-info-draft.md`.

## Global Constraints

- Branch `ui-cleanup` (PR #1). No merge or deploy until Nathan approves the preview and the content.
- Every destination stays reachable from Home: Note, Range chart, Scales, Explore, Quiz, Tools, Learn, Percussion, plus the instrument page.
- Navigation (tabs, hashes, `bfa` keys) unchanged except the new `#<instrument>-about` hash; the instrument page is not a tab.
- Hero values: blue `#1F4E8C`; grid 16px lines at white 7%, 80px lines at white 14%; patent image at opacity .5.
- Every info string goes through `esc()` (it can come from Firestore). No Firestore rule changes.
- Diagrams locked; at most one brass-filled button per screen; 44px targets; light + dark; WCAG AA text contrast on the blue hero.
- UI copy: space-dash-space, never an em dash.

## Review Focus

1. **Saved info with odd text** - HTML characters, empty history, zero or many tips: shown escaped, empty sections hidden. Test in Task 4.
2. **Deep link and Back** - opening `#trumpet-about` directly shows the trumpet page; Back from it returns to Home; refresh keeps it. Test in Task 3.
3. **Instrument switch on either page** - overview card name and instrument page content change together. Test in Tasks 2 and 3.
4. **Patent image missing or slow** - hero still readable (blue + grid), no broken-image icon (`alt=""`, CSS hides on error). Test in Task 2.
5. **Phone** - nothing wider than 390px; no drawing lines behind the hero words. Test in Task 2.

---

### Task 1: Instrument info data + asset copy in the build

**Files:** `src/js/42-instrument-info.js` (drafted), `src/assets/flute-patent-901913.webp` (from Nathan's Sheet 1, white lines on transparent), `tools/build.mjs`. Tests: `tests/info.test.mjs`, `tests/build.test.mjs`.

**Interfaces:** Produces `INFO`, `INFO_OVR`, `infoFor(id) -> {made, role, history, care: string[]}` (override fields win). Build copies every file in `src/assets/` to `public/`.

- [ ] **Step 1:** Write `tests/info.test.mjs` (node:test, vm-load 40-instruments + 42-instrument-info): every `INSTRUMENTS` id has non-empty `made`, `role`, `history` and 3-5 `care`; no em dashes; `infoFor('horn').history !== infoFor('hornf').history`; `INFO_OVR.flute = {history:'X'}` gives history 'X' and keeps the draft `made`.
- [ ] **Step 2:** Add to `tests/build.test.mjs`: after build, `public/flute-patent-901913.webp` exists and is under 250 KB.
- [ ] **Step 3:** Run `npm test` - expect FAIL (asset not copied).
- [ ] **Step 4:** Copy `src/assets/*` in `build.mjs`; create the webp.
- [ ] **Step 5:** `npm test` - PASS. Commit `feat: instrument info drafts and build asset copy`.

### Task 2: Overview Home (mockup C)

**Files:** `src/js/nav-ui.js` (`renderHome`, `homeCards` gets the band grouping; delete `heroNote`, `homeMini`), `src/css/nav.css` (replace old Home rules with `.hm-*`), `src/index.template.html` (footer credit). Test: `tests/browser/checks.js` (`checkHome` updated to the new markup, `checkHomeB` replaced by `checkHomeOverview`).

**Interfaces:** Consumes `icon()`, tab-bar SVGs. Produces "Open <instrument> page" button that calls `setView('about')`.

- [ ] **Step 1: Write `checkHomeOverview`** (390 and 1280): hero background color `rgb(31, 78, 140)`; `.hm-hero img` has `alt=""` and computed opacity `0.5`; h2 "Welcome to Band Atlas"; "Pick your instrument" focuses `#inst-sel`; Your-instrument card shows `S.ins.name` and its button text `Open <short or name> page`; bands in order Play / Practice / Learn holding Note, Range chart, Explore / Scales, Tools / Quiz, Learn, Percussion; each card has title + description; Range chart svg markup differs from Scales; at most one brass-filled button; footer contains "U.S. Patent 901,913"; at 390 `scrollWidth <= 390` and the hero image's bottom is above the h2's top; with the image `src` set to a missing file, no visible broken image (naturalWidth 0 and element hidden).
- [ ] **Step 2:** Update `checkHome` (8 destinations in order, first visit writes nothing, Scales/Percussion routing).
- [ ] **Step 3:** Run both - expect FAIL.
- [ ] **Step 4:** Implement per spec B1 and mockup C4; `selectInst` re-renders Home when `S.view==='home'`.
- [ ] **Step 5:** Run both (390, 1280), `checkLessBoxy`, `regress.mjs`, `npm test` - PASS. Screenshots light + dark.
- [ ] **Step 6:** Commit `feat(B1): blueprint overview Home`.

### Task 3: Instrument page view

**Files:** Create `src/js/68-about.js`; modify `src/js/65-render.js` (`VIEWS.about`, `renderView` branch), `src/index.template.html` (`<section id="about" hidden>`), `src/css/60-polish.css` (`.ab-*`, from the mockup's `.mh-*`). Test: `checkAbout`.

**Interfaces:** Consumes `infoFor`, `transText`, `svgWW`, `brassCard`, `fingerings`. Produces `renderAbout()`.

- [ ] **Step 1: Write `checkAbout`**: `NAV:#trumpet-about|{"ins":"trumpet"}`: `#about` visible, h2 "Trumpet / Cornet", facts rows Family, Pitch, Written range, Clef, Made of, Section role (Made of = `infoFor('trumpet').made`), History = `infoFor('trumpet').history`, care `li` count matches, diagram svg visible, piano strip hidden like Home; `selectInst('flute')` updates all of it; `history.back()` from Home → about → back returns to `#home`; 390: `scrollWidth <= 390`, one column; 1280: two columns.
- [ ] **Step 2:** Run - expect FAIL.
- [ ] **Step 3:** Implement per spec B2.
- [ ] **Step 4:** Run `checkAbout`, `checkHomeOverview`, `checkBack`, `regress.mjs`, `npm test` - PASS. Commit `feat(B2): instrument page`.

### Task 4: Teacher editor "Home info" tab + saved overrides

**Files:** `src/js/95-firebase-editor.js` (`ovrApply` handles `info_`; `edInfoRender`, `edInfoSave`, `edInfoRestore`; tab switch), `src/css/90-editor.css`. Tests: `checkInfoOverride`, `checkEditorInfo`.

**Interfaces:** Firestore doc `info_<instrumentId>` = `{json: JSON.stringify({made, role, history, care})}`. `ovrApply(docs)` sets/deletes `INFO_OVR[id]` and re-renders Home/About when visible.

- [ ] **Step 1: Write `checkInfoOverride`**: `ovrApply({info_flute: JSON.stringify({history:'<b>x</b> & y', care:[]})})` → flute page shows literal `<b>x</b> & y`, no `b` element, Care section hidden, Made of still the draft; trumpet unaffected; `ovrApply({})` restores.
- [ ] **Step 2: Write `checkEditorInfo`**: `#editor` → "Home info" tab: Made of, Section role inputs, History and Care tips textareas prefilled from `infoFor`; instrument select lists all 31; Save/Restore disabled when signed out with the existing sign-in message.
- [ ] **Step 3:** Run - expect FAIL.
- [ ] **Step 4:** Implement (care = non-empty trimmed lines; Save → `fbWrite`, `ovrCacheSet`, `ovrApply`; Restore uses the two-click arm pattern + `fbDelete`).
- [ ] **Step 5:** Run both, `checkAbout`, `regress.mjs`, `npm test` - PASS. Commit `feat(editor): Home info tab`.

### Task 5: Verify and ship a new preview zip

- [ ] **Step 1:** Every browser check at 390 and 1280, `regress.mjs`, `npm test` - PASS (known: `checkSmoke`).
- [ ] **Step 2:** Fresh-context review of the Task 1-4 diff; fix Critical/Important with tests.
- [ ] **Step 3:** Rebuild, push, send Nathan a new `band-atlas-site` zip (index.html + the webp + config) and `firebase hosting:channel:deploy ui-cleanup --project band-atlas --expires 14d`.
- [ ] **Step 4:** After Nathan approves preview + content: merge PR #1; he runs `firebase deploy --only hosting --project band-atlas`.
