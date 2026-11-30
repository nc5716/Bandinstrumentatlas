# Woodwind Redraw Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans (Native, chosen) to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redraw the six woodwind key layouts with real key shapes (no body outline), keep every key ID, add the new keys, and give small keys phone-sized tap areas.

**Architecture:** Geometry only changes in `src/js/25-woodwind-layouts.js`; `svgWW()` in `55-woodwind-diagram.js` gains a hit-area shape per key. A Node script renders old (from `main`) vs new layouts into one preview HTML page for Nathan.

**Tech Stack:** Vanilla JS + SVG strings, `node --test`, existing headless browser runner (`tests/browser/run.mjs`).

**Spec:** `docs/superpowers/specs/2026-11-29-woodwind-redraw-design.md` (key mapping: project doc `claude/woodwind-redraw-notes.md`; source images: Nathan's sketch sheet and bassoon chart, Nov 29).

## Global Constraints
- Key IDs never change; new keys get new IDs; no key is removed.
- Player's view. Anything not in the sketches stays where it is today. Exceptions: bassoon quadrant layout; sax high F♯ between RH 1 and RH 2.
- No body outline. Group labels stay. Back keys stay dashed.
- Every key's hit area ≥ 24×24 CSS px at 390 px width (full-size diagrams).
- Clean vector shapes, no wobble. WCAG AA, dark-mode safe.
- Never use em dashes in copy.
- Nothing deploys until Nathan OKs a Firebase preview.

## Review Focus
1. A fingering that presses a re-shaped key still lights exactly that key (pressed / trill / half-hole states).
2. Half-hole and ¼/¾ fills still clip to tone holes after geometry moves (L1 on clarinet/oboe, flute holes).
3. Mini cards (Range, Scales, Quiz) stay readable with no labels and no body.
4. Instruments using `exclude` (alto flute, piccolo, English horn, saxes without low A) still hide the right keys, and new keys don't break exclude.
5. Explore and the teacher editor can still tap every key, including new ones, without hit areas stealing taps from neighbours.

---

### Task 1: Key-ID guard test

**Files:** Create `tests/layouts.test.mjs`, `tests/fixtures/ww-key-ids.json`.

- [ ] Snapshot today's IDs: `{layoutId: [ids...]}` for all six layouts from `main` into the fixture.
- [ ] Test `every layout keeps all of today's key IDs`: each fixture ID exists in `LAYOUTS[layout].keys`.
- [ ] Test `every key used in fingering data exists in its layout`: for each instrument in `INSTRUMENTS` with a `layout`, parse `WW_DATA[...]` via `parseWW` and assert every key/trill ID is in that layout.
- [ ] Test `key IDs are unique per layout`.
- [ ] `npm test` passes on unchanged layouts. Commit.

### Task 2: Hit areas in the renderer

**Files:** Modify `src/js/55-woodwind-diagram.js`, `src/css/00-base.css`; add check `checkHitAreas` to `tests/browser/checks.js`.

- [ ] Write `checkHitAreas`: on Explore for clarinet, sax, flute, oboe, bassoon at 390 px, every `[data-k]` bounding box is ≥ 24×24 px. Run: fails on today's small keys.
- [ ] In `svgWW` (not when `mini`), draw a `.khit` copy of each key's shape first inside its `<g>`: transparent fill and stroke, `pointer-events:all`, stroke width set per layout (`L.hit`, default 10 units) so small keys grow to ≥ 24 px.
- [ ] CSS: `.dg .khit{fill:transparent; stroke:transparent; pointer-events:all}`; `.khit` never picks up `.on`/`.tr` styles.
- [ ] `checkHitAreas` passes; full browser suite + `regress.mjs` green. Commit.

### Task 3: Preview page tool + clarinet pilot  ⟵ STOP for Nathan's review after this task

**Files:** Create `tools/preview-ww.mjs`; modify `src/js/25-woodwind-layouts.js` (clarinet only).

- [ ] `node tools/preview-ww.mjs [layout...]` writes `preview/woodwind.html`: per layout, old (from `git show main:src/js/25-woodwind-layouts.js`) and new side by side at full size, new at mini size, and one sample fingering with pressed keys + a trill; light and dark panels; uses the real CSS from `src/css/00-base.css`.
- [ ] Redraw clarinet from the sketch: register key keyhole, thumb hole small circle (back, dashed); G♯ slim teardrop + A teardrop on top; LH 1, LH 2 with E♭/B♭ sliver to its left, LH 3 smaller; left pinky C♯/G♯ long horizontal ellipse, E/B leaf, F/C + F♯/C♯ downward teardrops; side keys 1-4 small stacked ovals right; RH 1, RH 2, banana sliver, RH 3; right pinky four ovals in a 2×2 offset cluster. Remove `body`; keep only rods that the review asks for.
- [ ] `npm test`, `checkHitAreas`, browser suite green. Publish the preview as a private artifact. Commit. **Stop: Nathan reviews clarinet (including pinky order).**

### Task 4: Sax
- [ ] Redraw per sketch (palm teardrops, pinky table, side bars, high F♯ V between RH 1 and RH 2, alt F♯ ellipse, low E♭/C rounded bars). Tests green, preview updated. Commit.

### Task 5: Flute + piccolo
- [ ] Redraw per sketch, horizontal (kidney thumb pair, G♯ crescent, RH B♭ teardrop, trill ovals, foot E♭ hook, C♯/C/B rollers, gizmo). Piccolo = flute minus foot. Tests green, preview updated. Commit.

### Task 6: Oboe
- [ ] Add key `O3` (3rd octave, tall oval, name "3rd octave key (LH)"). Redraw per sketch and notes. Tests green, preview updated. Commit.

### Task 7: Bassoon (quadrant layout)
- [ ] Add keys `hE` (High E), `hEb` (High E♭), `tEb` (E♭ trill), `tAb` (A♭, right thumb), `ctCs` (C♯ trill, right fingers; `tCs` is already the left-thumb C♯), `aBb` (B♭ alternate). Re-lay out all keys in the chart's quadrants. Tests green, preview updated. Commit.

### Task 8: Finish
- [ ] Restore the LOCKED comment with the new approval date. Full `npm test`, browser suite at 390 and 1280, `regress.mjs`, build. Fresh whole-branch review. Copy `public/index.html` into Nathan's deploy folder; Nathan runs a Firebase preview, then deploys. Open PR.
