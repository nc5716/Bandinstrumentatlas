# Woodwind diagram redraw - design

Status: draft for Nathan's approval (Nov 29, 2026). Approach A chosen by Nathan.
Key-by-key mapping: project doc `claude/woodwind-redraw-notes.md` (copied below in "Key mapping").

## Intent
Students compare the fingering diagram with the instrument in their hands. Today's diagrams use generic circles and rounded boxes, so the keys don't look like the real key work. Redraw the six woodwind drawings so each key has the shape of the real key (teardrop palm keys, rounded pinky tables, side bars, crescents, rollers), seen from the player's view, in the same arrangement students already know.

## Goals
- Key shapes that match the real instruments, from Nathan's sketches (sax, clarinet, oboe, flute) and his labeled bassoon chart.
- Same arrangement idea as today, so returning students aren't lost.
- Every fingering, alternate, trill, Explore result and teacher edit keeps working with no data change.
- Add keys the site doesn't have yet (listed below) so Nathan can use them in the editor later.

## Non-goals
- No change to fingering data, navigation, brass diagrams, percussion, or page layout around the diagrams.
- No new diagram features (no animation changes, no colour changes, no new label system).

## Anti-goals (would count as failure even if it works)
- Any fingering showing a different key pressed than before.
- A key that is too small to tap on a phone in Explore or the editor.
- A drawing that turns into mush at the small Range/Quiz card size.
- A hand-drawn wobble look. Shapes are clean vectors.

## Constraints
- Key IDs never change. New keys get new IDs. No key is removed.
- Player's view stays. The current approved layouts are the starting point; anything not in Nathan's sketches stays where it is today.
- Thumb/back keys stay dashed and where they are today unless the notes say otherwise.
- `src/js/25-woodwind-layouts.js` is marked LOCKED. Approving this design lifts the lock for this project, pilot included. The comment mentions a `t12.py` fingerprint check, but no such script exists in the repo, so nothing blocks edits. The lock comment is restored (with a new date) once Nathan approves the final drawings.
- **Exceptions to "stays where it is", both from Nathan's own drawings:** bassoon is re-laid out in the quadrant arrangement of his chart (left = thumb keys, right = front fingers, top = left hand, bottom = right hand), and sax high F♯ moves up to sit between RH 1 and RH 2 as in his sketch.
- WCAG AA, dark-mode safe, Lighthouse a11y stays 100. Students use the Firebase site; preview before anything goes live.

## Approaches considered
- **A. Hand-drawn vector shapes in the site, reviewed on a side-by-side preview page (chosen).** Claude rewrites each key's shape as an SVG path in the existing layout file. Nathan reviews on a preview page showing current vs new at full and small size. Every tweak goes through Claude. Heavy but contained usage.
- B. Draft in Figma, then import. Hands-on for Nathan, but an extra step, the most usage, and Figma shapes need cleanup to work as clickable keys.
- C. Auto-trace the sketches. Keeps the hand wobble, tracing tools can't be installed here, and bassoon comes from a printed chart. Dropped.

Nathan picked A: the sketches are detailed enough to trace by hand, and the preview gives the same see-it-and-fix-it loop as Figma for less usage.

## How it works today (what changes)
- `LAYOUTS` in `src/js/25-woodwind-layouts.js`: six layouts (clarinet, sax, flute, piccolo, oboe, bassoon) serve 17 instruments via `layout` + `exclude` in `40-instruments.js`.
- Each key: `id`, `t` (h tone hole, k rounded box, p custom path, b back key), geometry, `lab`, `name`. `body` holds the outline drawing; `labels` holds group labels (THUMB (BACK), PALM, LH PINKY...).
- `svgWW()` in `55-woodwind-diagram.js` draws it. Used full size (Note, Trills, Explore, editor) and `mini` (Range cards, Scales cards, Quiz) where labels are hidden.
- The redraw changes key geometry (mostly converting `k` keys to `p` paths), removes `body`, adds new keys, and adjusts `vb` and group labels to fit. `svgWW()` gets two small additions: a hit area for small keys, and support for keys with no fingering use.

## Decisions (Claude's calls - Nathan can change any)
1. **No body outline.** Keys float on the background (Nathan's lean). Group labels stay. Tone holes keep their ring. Rods/arms are dropped unless a key would look disconnected without one (e.g. clarinet side keys) - flagged per instrument in review.
2. **Small views use the same drawing.** Mini already hides labels. The preview shows each drawing at mini size; if one is muddy, Claude proposes a simplified mini version for that instrument only.
3. **Tap targets.** Every key gets an invisible hit area at least 24×24 CSS px at phone width (WCAG 2.5.8), drawn as a transparent shape behind the key inside its `<g data-k>`. Visible shapes stay true to size.
4. **New keys** render like any other key (pressable in Explore and the editor) but no current fingering uses them. In Explore they can be tapped; results just show no match until Nathan adds fingerings.
5. **Pilot first.** Clarinet is drawn first (6 instruments use it). Nathan reviews it on the preview page before the other five are drawn. Then sax, flute + piccolo, oboe, bassoon.
6. **Key labels** (`lab`) stay on the same keys as today. New keys get short labels matching Nathan's chart.
7. **Preview page:** a private artifact (and a Firebase preview channel at the end) showing, per instrument: current and new side by side at full size, the new one at mini size, and a sample fingering with keys pressed and a trill, in light and dark.

## Key mapping
See `claude/woodwind-redraw-notes.md` (project doc, Nov 29). Summary of what's new or moved:
- **Sax:** Front F teardrop top of LH column; palm D/E♭/F teardrops; pinky table G♯ ellipse, C♯ and B small rounded squares, B♭ big rounded; side E/C/B♭ small bars; high F♯ V-shape between RH 1 and RH 2; alt F♯ small ellipse between RH 2 and RH 3; low E♭ and C rounded bars bottom right.
- **Clarinet:** register key keyhole shape; G♯ and A teardrops; side trill keys 1-4 small ovals; left pinky C♯/G♯ crescent, E/B ellipse, F/C and F♯/C♯ teardrops; right pinky four keys. Pinky order to be re-checked by Nathan on the pilot.
- **Oboe:** new 3rd octave key (tall oval); 2nd octave = top long teardrop; B trill stays where it is today (re-check); side A and side G♯ drawn as two keys; RH D trill tall teardrop; banana crescent; E♭ (left pinky), C♯ trill and F key stay where they are today.
- **Bassoon:** traced from Nathan's chart, quadrant layout. New keys: high E, high E♭, E♭ trill (left fingers); A♭ (right thumb); C♯ trill, B♭ alternate (right fingers).
- **Flute/piccolo:** horizontal as now; thumb B + B♭ kidney pair; G♯ crescent; RH B♭ lever teardrop; D and D♯ trills small ovals; foot E♭ hook, C♯/C/B rollers, gizmo. Piccolo = flute without foot joint.

## Source images
Nathan's sketches and bassoon chart were shared in an earlier chat and are not in the repo or this workspace. He re-attaches each one before that instrument is drawn (clarinet first). The notes doc is the written backup for each key's shape and place.

## Testing
- A unit test that every layout keeps all of today's key IDs (new IDs allowed) and every key ID used in fingering data exists in its layout.
- A browser check that every key's hit area is at least 24 CSS px at 390 px width.
- Existing browser suite and regression checks stay green.
- Visual review by Nathan on the preview page; nothing deploys until he OKs the Firebase preview.

## Left to the builder
- Exact path coordinates, viewBox sizes, label positions, how the hit area is drawn.
- Whether `k`-type keys are converted to `p` paths or the renderer gains new shape types.
- Test file names and structure.
