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

## B. Home with pictures
- **Phone (B1):** feature cards with live mini previews (Mini / Fingering, Mini / Range), then small tiles.
- **Small tiles:** title on top, centered; large 40px centered line icon below; no sub-line text.
- **Desktop (B2):** hero right side = current-note panel: "Pick up where you left off" + live fingering + "Open Note" as the single brass primary. "WHAT YOU CAN DO HERE" removed.
- **First-time visitors (no last note):** default chosen, Nathan to confirm - panel shows a starter note for the selected instrument, titled "Try a note" instead of "Pick up where you left off".
- Fix while building (Figma nits): header shows the real current instrument/view; desktop feature-card minis sized up.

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
