# Band Atlas - UI cleanup design (Packages A + B + C)

Status: A, B, C approved by Nathan Nov 29, 2026. D (staff motif) dropped.
Source findings: `docs/superpowers/specs/2026-11-27-ui-review.md`.
Previews: artifact "Band Atlas · Packages A + C preview" (overlays `claude/preview-overlay-a.html`, `claude/preview-overlay-c.html` in the claude.ai Project); Figma page "UI cleanup · B Home with pictures" (B1 phone 10:339, B2 desktop 10:526).

## Goal
Remove the "cliché AI" look (boxes everywhere, grey instruction captions, emoji buttons, shouting uppercase) and give Home real pictures, without losing any information or changing the approved navigation.

## Hard constraints
- Keep all information (text moves behind "?" / "i", never deleted, except the 3 lines listed as removed below).
- Woodwind and brass diagrams are locked.
- Navigation structure stays as shipped (Option A).
- WCAG AA, Lighthouse a11y stays 100, dark-mode safe.
- Port the overlay rules into `src/` properly. Do not ship the overlay files.

## A. Cleanup
1. **Help text behind "?"** - grey captions become a "?" button that opens a small box with the full text. Copy changes:
   - Range: "Select a note for alternates and trills."
   - Learn: "Written pitch" badge. Trills: "½ / whole step" badge.
   - Tuner: remove "Shows concert pitch."; "Shows written pitch for X" becomes a "Written pitch" badge; privacy line becomes "Mic stays on this device ⓘ" beside Start tuner (tap for full text).
   - Scales: "1 octave, up and back down." becomes chip "1 oct ↑↓"; "Cards light up..." moves to "?" by Play scale.
   - Explore: instructions become a "How to use" disclosure (open by default); "Results come from..." moves to "?" by Close by; drop "Click keys on the diagram...".
   - Quiz: "Press the valves."
2. **Instrument meta** - `#inst-meta` shows on Note only; other views get an "i" button that opens it (copy in `#ih-more`).
3. **Icons, not emoji** - 🎤 ▶ ↺ ✓ 🖨 🔗 become line icons (currentColor SVG). "Click" reads "Tap" on `pointer:coarse` or under 720px.
4. **No repeated headings** - panel headings that repeat the active sub-tab (e.g. Tools > Tuner) become screen-reader-only.
5. **Type** - no uppercase on `.xp-k` and `.drill-name`; PRESS sequences in JetBrains Mono.
6. **Tab icons** - Scales = three rising notes on a line; Learn = graduation cap.

## B. Two pages: overview Home + instrument page (REVISED again Nov 29; replaces both earlier B versions)
Nathan picked option 3 (two pages) and mockup C. Mockups: repo `docs/superpowers/specs/2026-11-29-home-mock-C4.png` (overview) and `2026-11-29-home-mock.png` (instrument page).

### B1. Overview Home (mockup C)
- **Blueprint hero:** blueprint blue (#1F4E8C) with a fine grid (16px minor / 80px major white lines); "Welcome to Band Atlas", one-line intro, "Pick your instrument" button. Behind it, Sheet 1 of U.S. Patent 901,913 (D. Julliot, Flute, 1908), converted to white lines on transparent, at 50% opacity, on the right (desktop) or above the text (phone). Text must stay readable (no lines behind the words on phone).
- **"Your instrument" card:** instrument name, "Diagram, key facts, history and care tips.", and "Open <instrument> page" as the one brass primary.
- **Three bands, no background images:** Play (Note, Range chart, Explore), Practice (Scales, Tools), Learn (Quiz, Learn, Percussion). Each feature card: tab-bar icon in a brass-soft square, title, one-line description. Range chart and Scales icons differ.
- **Footer credit:** "Hero drawing: U.S. Patent 901,913 (1908). Source: United States Patent and Trademark Office."
- Removed: the earlier welcome box, "Pick up where you left off" panel, Note/Range picture cards, small 40px tiles.

### B2. Instrument page (Nathan's whiteboard sketch)
- New view `about`, hash `#<instrument>-about` (not a tab). Reached from the "Your instrument" card; Back returns to Home.
- **Instrument card:** name (32px), "Change instrument", full diagram of the current note, caption "Shown: <note>".
- **Key facts:** Family, Pitch, Written range, Clef (from site data) + Made of, Section role (instrument info), label/value rows with hairlines.
- **History** (2-3 sentences) and **Care tips** (3-5 bullets). Desktop 2 columns, phone 1.
- **Content:** Claude-drafted for all 31 instruments (`src/js/42-instrument-info.js`); Nathan checks before go-live.
- **Teacher editor "Home info" tab:** edits Made of, Section role, History, Care tips (one per line) per instrument; saves Firestore `atlas/info_<id>` (existing rules: only nc5716@ccpsweb.org writes); "Restore built-in" deletes it. All info text is escaped (no HTML).

## C. Less boxy
1. Remove wrapper cards on Learn, Tools panels and Scales settings; hairline dividers instead.
2. Print and Copy link: 44px icon-only ghost buttons (aria-label + title keep the words).
3. Non-primary `.btn`: no outline, surface-2 fill. One brass-filled primary per screen.
4. Range/Scales card note names 22px to 28px.
5. Heading scale: 32 page / 22 section / 14 labels, sentence case. Tracked uppercase only for form labels.
6. **Piano strip:** full-size at top looks like a real piano - white keys 100px tall, black keys 62px, dark #16202F, overlapping between whites (negative margin), flat tops / rounded bottoms, selected key gold #9A6A12, same look in dark mode. Still compresses to the 26px one-line row on scroll (`body.is-compact`).

## Testing / release
- `npm test`, browser checks at 390px and desktop (`tests/browser/run.mjs`, `regress.mjs`), axe, Lighthouse a11y = 100, light + dark.
- Firebase preview channel for Nathan's review before `firebase deploy --only hosting --project band-atlas`.

## Out of scope
Staff motif (D), woodwind diagram redraw (separate project), any navigation change.
