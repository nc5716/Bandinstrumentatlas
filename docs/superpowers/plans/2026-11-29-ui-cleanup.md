# Band Atlas UI Cleanup (Packages A + B + C) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remove the "cliché AI" look (grey captions, emoji buttons, boxes, shouting uppercase), restyle the piano strip like a real piano, and rebuild Home with live pictures - without losing information or changing navigation.

**Architecture:** Same zero-dependency build (`node tools/build.mjs` joins `src/` into `public/index.html`). Two new shared helpers (line icons, "?" help popover) land first; every later task uses them. New visual rules go in one new stylesheet, `src/css/60-polish.css`, except pinned-strip rules, which stay in `src/css/nav.css` so they keep winning the cascade there. Each task is proven by a browser check in `tests/browser/checks.js`.

**Tech Stack:** Plain HTML/CSS/JS (classic scripts sharing globals), Node 22 built-ins, headless Chrome via `tests/browser/run.mjs`, axe-core, Firebase Hosting.

**Spec:** `docs/superpowers/specs/2026-11-29-ui-cleanup-design.md` (approved 2026-11-29). Supporting: `docs/superpowers/specs/2026-11-27-ui-review.md` (copy table). Preview overlays `claude/preview-overlay-a.html` and `claude/preview-overlay-c.html` live in the claude.ai Project - read them for exact CSS values, port the rules, never ship the overlay.

## Global Constraints

- Keep all information. Text moves behind "?" or "i"; only these three lines are deleted: tuner "Shows concert pitch.", Explore "Click keys on the diagram...", Home "WHAT YOU CAN DO HERE".
- Diagrams are locked: do not edit `src/js/55-woodwind-diagram.js`, `56-brass-diagram.js`, or `25-woodwind-layouts.js`.
- Navigation structure, hashes and `bfa` keys unchanged (see the 2026-11-27 plan's constraints).
- No npm dependencies. WCAG AA; Lighthouse accessibility stays 100; every change checked in light and dark.
- Touch targets at least 44px. Phone layout below 720px.
- Exact values: piano white key 100px tall, black key 62px, black fill `#16202F`, selected key `#9A6A12`; compact strip stays 26px; headings 32 / 22 / 14px sentence case; Range/Scales card note names 28px; small Home tile icon 40px.
- One brass-filled `.btn.primary` per screen.
- UI copy: space-dash-space, never an em dash.
- Never run the live `firebase deploy` until Nathan approves the preview channel.

## Review Focus

1. **The "?" popover must be reachable and dismissible by keyboard and touch** - Esc and outside-tap close it, focus returns to its button, only one open at a time. Test in Task 1 (`checkHelp`).
2. **Phone vs desktop wording** - "Tap" at 390px and on `pointer:coarse`, "Click" at 1280px with a mouse. Test in Task 2 (`checkTapWording`, run at 390 and 1280).
3. **Icon-only buttons keep their names** - Print, Copy link and every emoji-replaced button have an accessible name equal to the old visible word. Test in Task 3 (`checkIcons`) plus axe in Task 7.
4. **Piano strip in dark mode and compact mode** - black keys stay `#16202F`, white keys stay light, and scrolling still drops to the 26px row (existing `checkPinned2` must keep passing). Test in Task 5.
5. **Home for first-time visitors** - no saved note means the hero panel says "Try a note" with a starter note, never blank or broken. Test in Task 6 (`checkHomeB`).

---

### Task 1: Shared helpers - line icons and "?" help popover

**Files:**
- Create: `src/js/06-icons.js`, `src/js/52-help.js`, `src/css/60-polish.css`
- Test: `tests/browser/checks.js` (add `checkHelp`)

**Interfaces:**
- Produces: `icon(name: string, size = 18): string` returns an inline `<svg aria-hidden="true" ...>` using `currentColor`, stroke 2, round caps. Names: `mic, play, replay, check, print, link, info, help, scales, learn`.
- Produces: `helpBtn(text: string, label = 'More info'): string` returns `<button class="help-btn" type="button" aria-expanded="false" aria-label="${label}" data-help="${esc(text)}">${icon('help',16)}</button>`. One delegated listener on `document` opens a single shared `#help-pop` (`role="note"`, positioned under the button), toggles `aria-expanded`, closes on Esc / outside click / second click, returns focus to the button.
- Produces CSS: `.help-btn` (44px hit area, 20px visual), `#help-pop`, `.sr-only`, `.badge`, `.chip`.

- [ ] **Step 1: Write `checkHelp`** - inject `helpBtn('Test text')` into `#note`, click it: assert `#help-pop` visible with text "Test text" and `aria-expanded="true"`; dispatch Esc: assert hidden and `document.activeElement` is the button; open again, click `document.body`: assert hidden.
- [ ] **Step 2: Run** `node tools/build.mjs && node tests/browser/run.mjs checkHelp 390` - expect FAIL (`helpBtn is not defined`).
- [ ] **Step 3: Implement** `icon()` and `helpBtn()` plus the listener and CSS above.
- [ ] **Step 4: Run** the check - expect all PASS; run `npm test` - PASS.
- [ ] **Step 5: Commit** `feat: line icons and help popover helpers`

### Task 2: Package A copy - captions behind "?", badges, instrument "i", Tap wording

**Files:**
- Modify: `src/index.template.html`, `src/js/65-render.js`, `70-scales.js`, `78-explore.js`, `80-tools.js`, `82-quiz.js`, `86-learn.js`, `src/css/60-polish.css`
- Test: `tests/browser/checks.js` (add `checkCopyA`, `checkTapWording`)

**Interfaces:**
- Consumes: `helpBtn()`, `icon()` from Task 1.
- Produces: `tapWord(): 'Tap' | 'Click'` - `'Tap'` when `matchMedia('(pointer:coarse)').matches || innerWidth < 720`.

Copy changes are exactly the spec's A.1 list. Grey caption elements become `helpBtn(<old caption text>)` next to their control. `#inst-meta` visible only when `S.view==='note'`; other views get an "i" button (`icon('info')`, aria-label "Instrument info") that opens the same text via the popover (`#ih-more`).

- [ ] **Step 1: Write `checkCopyA`** - per view (`setView('range'|'scale'|'explore'|'quiz'|'tools'|'learn')`) assert: Range shows "Select a note for alternates and trills."; Scales has chip text "1 oct ↑↓" and no visible "1 octave, up and back down."; Explore has a `<details open>` summary "How to use" and no "Click keys on the diagram"; Quiz shows "Press the valves."; Tools tuner has no "Shows concert pitch." and contains "Mic stays on this device"; `#inst-meta` visible on Note, hidden on Scales, where `[aria-label="Instrument info"]` exists. Also: every removed caption's text still appears in some `[data-help]` (except the three deleted lines).
- [ ] **Step 2: Write `checkTapWording`** - assert visible instruction text uses `tapWord()`; expected "Tap" at 390, "Click" at 1280.
- [ ] **Step 3: Run** both checks at 390 and `checkTapWording` at 1280 - expect FAIL.
- [ ] **Step 4: Implement** the copy table and `tapWord()`.
- [ ] **Step 5: Run** both checks (390 and 1280), `node tests/browser/regress.mjs`, `npm test` - all PASS.
- [ ] **Step 6: Commit** `feat(A): move captions behind help buttons, new copy`

### Task 3: Package A visuals - icons for emoji, quiet headings, type, tab icons

**Files:**
- Modify: `src/index.template.html` (lines with 🎤 ▶ 🖨 🔗), `src/js/70-scales.js`, `78-explore.js`, `80-tools.js`, `82-quiz.js`, `84-rhythm.js`, `86-learn.js`, `88-percussion.js`, `src/js/nav-ui.js` (tab icons), `src/css/00-base.css`, `60-polish.css`
- Test: `tests/browser/checks.js` (add `checkIcons`)

- [ ] **Step 1: Write `checkIcons`** - after visiting every view and Percussion: assert `document.body.innerText` contains none of `🎤 ▶ ↺ ✓ 🖨 🔗`; every `button` has a non-empty accessible name (`aria-label` or text); Tools > Tuner panel heading has class `sr-only`; `.xp-k` and `.drill-name` computed `text-transform` is `none`; PRESS sequence font-family includes "JetBrains Mono"; Scales and Learn tab buttons contain an `svg`.
- [ ] **Step 2: Run** `node tests/browser/run.mjs checkIcons 390` - expect FAIL.
- [ ] **Step 3: Implement** - replace each emoji with `icon(...)` keeping the word as visible text or `aria-label`; headings that repeat the active sub-tab get `.sr-only`; type rules; new Scales (three rising notes on a line) and Learn (graduation cap) tab SVGs.
- [ ] **Step 4: Run** `checkIcons`, `regress.mjs`, `npm test` - PASS.
- [ ] **Step 5: Commit** `feat(A): line icons, quiet headings, type cleanup`

### Task 4: Package C - less boxy

**Files:**
- Modify: `src/css/00-base.css` (`.btn`, `.sec-h h3`, `.view-title`, card wrappers), `src/css/60-polish.css`, `src/index.template.html` (Print / Copy link markup), `src/js/86-learn.js`, `80-tools.js`, `70-scales.js` (wrapper classes)
- Test: `tests/browser/checks.js` (add `checkLessBoxy`)

- [ ] **Step 1: Write `checkLessBoxy`** - assert: Learn, Tools panels and Scales settings wrappers have `border-style: none` and a hairline divider (`border-top` 1px) between sections; Print and Copy link buttons are 44x44, contain only an svg, and have `aria-label` + `title` "Print" / "Copy link"; non-primary `.btn` has `border-style: none`; per visible view, count of visible `.btn.primary` is at most 1; Range/Scales card note names `font-size: 28px`; `.view-title` 32px, section heads 22px, `text-transform: none`.
- [ ] **Step 2: Run** at 390 and 1280 - expect FAIL.
- [ ] **Step 3: Implement** using the values in the spec's C list and `preview-overlay-c.html`.
- [ ] **Step 4: Run** `checkLessBoxy` (390, 1280), `regress.mjs`, `npm test` - PASS. Screenshot each view in dark mode and look at it.
- [ ] **Step 5: Commit** `feat(C): remove wrapper cards, quieter buttons, heading scale`

### Task 5: Package C - real-piano strip

**Files:**
- Modify: `src/css/00-base.css:75-84` (`#strip`, `.nk`), `src/css/nav.css:44-53` (pinned strip)
- Test: `tests/browser/checks.js` (add `checkPiano`; `checkPinned2` must still pass)

- [ ] **Step 1: Write `checkPiano`** - on `#flute-note`, at scroll top: white `.nk` height 100px; `.nk.blk` height 62px, background `rgb(22, 32, 47)`, negative horizontal margin so it overlaps its neighbours (`getBoundingClientRect` of a black key intersects the white key before it); top corners radius 0, bottom corners > 0; `.nk.is-on` background `rgb(154, 106, 18)`; repeat with `document.documentElement.dataset.theme='dark'` - same black/white fills.
- [ ] **Step 2: Run** `checkPiano 390` and `1280` - expect FAIL.
- [ ] **Step 3: Implement** the piano rules in `nav.css` under `.pin-bar` (full-size state only); leave the `.is-compact` 26px rules winning.
- [ ] **Step 4: Run** `checkPiano` (390, 1280), `checkPinned`, `regress.mjs` - PASS.
- [ ] **Step 5: Commit** `feat(C): piano strip looks like a real piano`

### Task 6: Package B - Home with pictures

**Files:**
- Modify: `src/js/nav-ui.js` (`homeCards`, `renderHome`), `src/css/nav.css` (home layout), `src/css/60-polish.css`
- Test: `tests/browser/checks.js` (replace `checkHome` title assertions; add `checkHomeB`)

**Interfaces:**
- Consumes: `icon()`; existing `renderFingering`-style draw used on Note (reuse whatever `65-render.js` calls to draw the current diagram - do not write a new diagram drawer).
- Produces: `heroNote(): { note: number, fresh: boolean }` - last saved note for the current instrument, or a starter note (the instrument's first note in its practical range, `fresh: true`) when none.

Layout per spec B: phone = feature cards with live minis (Fingering, Range) then small tiles; small tile = centered title on top, 40px centered line icon below, no sub-line; desktop (>=1024px) hero right side = current-note panel with title "Pick up where you left off" (or "Try a note" when `fresh`), live fingering, and "Open Note" as the only `.btn.primary`. Remove "WHAT YOU CAN DO HERE". All 8 destinations stay, same order and same click behaviour.

- [ ] **Step 1: Update `checkHome`** - keep: 8 destinations in Appendix A order (read titles from `.home-card .hc-t, .home-tile .hc-t`), strip hidden on Home, first visit doesn't write `bfa`, Scales and Percussion clicks still route.
- [ ] **Step 2: Write `checkHomeB`** (run at 390 and 1280) - assert no text "WHAT YOU CAN DO HERE"; small tiles have no `.hc-d` and their svg is 40px; at 1280 with fresh storage the hero panel title is "Try a note" and it contains an svg diagram; then `NAV:|{"ins":"flute","note":<n>}|checkHomeB2` where `checkHomeB2` calls `goHome()` and asserts title "Pick up where you left off" and that clicking "Open Note" shows `#note` with `S.note === n`; exactly one visible `.btn.primary` on Home.
- [ ] **Step 3: Run** - expect FAIL.
- [ ] **Step 4: Implement** `heroNote()` and the new `renderHome()`.
- [ ] **Step 5: Run** `checkHome`, `checkHomeB` (390, 1280), `regress.mjs`, `npm test` - PASS.
- [ ] **Step 6: Commit** `feat(B): Home with live pictures and pick-up panel`

### Task 7: Verify and ship to a preview channel

**Files:** none changed (verification and release only).

- [ ] **Step 1:** `node tools/build.mjs && npm test && node tests/browser/regress.mjs` plus every check above at 390 and 1280 - all PASS.
- [ ] **Step 2:** axe on every view, light and dark - 0 violations.
- [ ] **Step 3:** Lighthouse accessibility on the built page - 100.
- [ ] **Step 4:** Screenshots of Home, Note, Scales, Tools, Learn at 390 and 1280, light and dark; look for clipped text and contrast problems.
- [ ] **Step 5:** Push the branch, open a PR, and send Nathan a zip of `public/` + `firebase.json` + `.firebaserc` with the command `firebase hosting:channel:deploy ui-cleanup --project band-atlas --expires 14d`.
- [ ] **Step 6:** After Nathan approves the preview: merge, then he runs `firebase deploy --only hosting --project band-atlas`.
