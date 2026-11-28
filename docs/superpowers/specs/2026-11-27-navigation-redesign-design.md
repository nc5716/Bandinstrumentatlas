# Band Atlas navigation redesign - design

Date: 2026-11-27 · Owner: Nathan Childs (CCHS band director) · Status: draft for approval
Figma drafts: https://www.figma.com/design/UhAOKPzb6lyKCTCMttA4mi
Earlier notes: `2026-11-27-redesign-notes.md` (recon, axe results)

## 1. Intent

Band Atlas (band-atlas.web.app) is a fingering reference and practice site for high school band students. It has lots of features, and it's easy to lose track of where you are. The goal is to make it easy for new users to find their way around **without removing anything**. Most users are students on phones at school or at home.

## 2. Goals, non-goals, anti-goals

**Goals**
1. First-time visitors land on an overview that explains the site and its features.
2. You can always see which instrument and note you're on, at any scroll depth.
3. Every top-level tab is reachable on a phone with no scrolling.
4. Inner modes (the second level of navigation) are visible, not hidden.
5. Percussion has an obvious way back to the instrument you were on.
6. Rebuild clean, maintainable source files (the originals were lost).

**Non-goals**
- No new features, no content changes, no new instruments.
- No redesign of fingering diagrams.
- No change to the teacher editor's function (`#editor`).

**Anti-goals (it fails if any of these happen, even if it technically works)**
- Any information or feature from the current site is lost.
- Woodwind diagrams change shape or stop using the player's view.
- Returning students can't find features they already know.
- Teacher overrides saved in Firebase stop applying.
- Accessibility gets worse (it's currently near-clean on axe).

## 3. Constraints

- Hosting: Firebase. Deploy with `firebase deploy --project band-atlas`. GitHub is blocked at school, so students only ever use the Firebase site.
- **Preview everything before publishing** (Firebase preview channel or local serve). Nathan approves before the live deploy.
- The repo currently holds only the built `index.html` (about 326 KB, 4,751 lines) plus `firestore.rules`. The current site is the reference for all content and behavior.
- Diagram layouts (woodwind keys, brass valves/slide) are locked. Port them exactly. Any visual change needs Nathan's OK.
- Keep the piano-style note strip at the top.
- Keep the existing look: CSS tokens (`--bg`, `--surface`, `--ink`, `--brass`, … plus dark mode), fonts Public Sans / Big Shoulders Display / JetBrains Mono.
- Keep current saved state working: localStorage key `bfa` (`ins`, `note`, `view`, `acc`, `labels`, `anim`, `sc`, `prog`, `qzBest`) and `atlas-ovr`, plus URL hashes `#<instrumentId>-<view>-<note>` and `#percussion-<sub>`. Students must not lose checklist progress or best quiz scores.

## 4. Approaches considered

| | Approach | Trade-off | Result |
|---|---|---|---|
| A | Keep the 7 tabs and make your place always visible (pinned bar, icon tab bar on phones, visible sub-tabs, Percussion back button, overview page) | Smallest change. Familiar to current students. Still 7 tabs. | **Picked by Nathan.** It fixes all four problem areas and carries the lowest rebuild risk. |
| B | Overview hub plus 4 grouped sections with a location trail at the top | Clearest for brand-new users, but returning students have to relearn where things are | Not picked |
| C | Side tree menu (rail on desktop, ☰ on phones) | Shows everything on desktop, but hides navigation on phones | Not picked. It works against the main goal. |

## 5. The design (as decided)

### 5.1 First-visit overview ("Home")
- Shows when there's no saved state (add a first-visit flag in `bfa`, e.g. `seen:true`), and anytime from the **BAND ATLAS logo** (phone) or the **Home tab** (desktop).
- Contents: a welcome panel (one-sentence purpose plus a **Pick your instrument** control) and 8 feature cards in a 2-column grid on phones: Note, Range chart, Scales, Explore, Quiz, Tools, Learn, Percussion. Each card has one plain sentence (wording in Figma screen 1) and tapping it goes to that feature.
- Picking an instrument goes to its Note tab.
- Return visits skip Home and reopen the saved instrument, tab and note, as today.
- Deep links (`#flute-scales`, etc.) always win over Home.

### 5.2 Pinned "where am I" bar
- Always visible at the top: instrument chip (opens the picker), current note in mono (e.g. `C#5`), previous/next, and search.
- The piano note strip sits under it. It's full height at the top of the page and shrinks to a slim strip once you scroll. It stays usable (tap a key to change the note) in both sizes.
- On desktop, the whole header block stays pinned: logo, instrument, note, prev/next, search, settings, piano strip, and the top tab row. It compacts on scroll.
- On tabs where no single note applies (e.g. Scales), the note readout shows the last selected note. *(Builder may hide it there if that tests clearer. Flag it to Nathan.)*

### 5.3 Phone bottom tab bar
- Below about 720px wide, the 7 tabs move to a fixed bottom bar: Note, Range, Scales, Explore, Quiz, Tools, Learn.
- **Icon tabs, all 7 always on screen, no scrolling.** Only the active tab shows its text label, in a brass-soft pill. Icons are as drawn in Figma: note, grid, stairs, compass, question, sliders, book.
- Each tab gets a screen-reader name (`aria-label`) and a press-and-hold or hover label. Touch targets are at least 44px tall.
- Desktop keeps a top tab row with text labels: **Home**, Note, Range chart, Scales, Explore, Quiz, Tools, Learn.

### 5.4 Visible sub-tabs for inner modes
A segmented control directly under each page title, in the same style everywhere:
- Scales: Practice · Audition drill · Checklist
- Quiz: its 3 modes (Build · Name/Pick, with the label varying by brass or woodwind · Flashcards)
- Learn: Instrument · Rhythms
- Tools: Tuner · Drone · Metronome · Transposition (these are currently 4 stacked panels and become sub-tabs)
- Percussion: Rudiments · Rhythms · Mallets & timpani

The active sub-tab is saved and restored the same way the main tab is.

### 5.5 Percussion
- Choosing Percussion (from the picker, Home, or search) shows the Percussion header with a **"← Back to [last instrument]"** button that restores that instrument, tab and note.
- The instrument tab bar is hidden while in Percussion, since those tabs don't apply there.

### 5.6 Accessibility fixes (from the axe run)
- Remove the nested-interactive cases on Explore and Quiz (a button inside a clickable element).
- Move the Note tab's `<aside>` out of `<main>`, or change its role.
- Re-run axe-core 4.10.x on every tab plus Percussion, on both phone and desktop widths, and aim for 0 violations. Also check keyboard order and focus with the new pinned bar and bottom bar.

## 6. Rebuild approach (decided at the outline level)

Rebuild as clean source files kept in the repo (HTML, CSS and JS modules, or a small build step that outputs a single `index.html`, whichever the plan shows is simpler), producing a deployable `public/` folder for Firebase. Port content, diagram data and logic from the current `index.html` rather than rewriting from memory. The current site is the source of truth.

## 6a. Settled after the builder review (Claude's calls unless marked)

1. **Settings on phones:** a gear icon sits in the phone pinned bar next to search, opening the same settings popover as today. No setting is removed.
2. **Home on phones from inside the app:** the pinned bar starts with a small "BA" logo mark that opens Home. (Figma screen 2 needs this added. Claude's call.)
3. **Percussion uses the same shell with parts swapped:** the pinned bar shows the Back button, logo mark, search and settings. Note readout, prev/next and piano strip are hidden, since no instrument note applies. The bottom tab bar is hidden.
4. **Existing students:** any visitor who already has a `bfa` record counts as "seen" and never gets Home automatically. Only truly new visitors (no `bfa`) land on Home.
5. **URLs:** existing hashes keep working unchanged. The active sub-tab is saved in `bfa` (localStorage). An optional trailing sub-tab segment may be added to the hash, but old links without it must still resolve.
6. **Scales sub-tabs follow the live site:** Practice is always shown. Audition drill and Checklist appear only for Virginia audition instruments (the existing `va-only` logic). Concert/written, octaves, key, type, start and tempo stay as controls, not sub-tabs.
7. **Figma-only content is copied into Appendix A below**, so the builder doesn't need Figma access.
8. **Preview (Nathan decided):** use a Firebase Hosting preview channel (`firebase hosting:channel:deploy <name> --project band-atlas`), which tests the real site including `#editor` sign-in and teacher overrides. Nathan adds the preview domain to Firebase Auth authorized domains once (the plan includes a step-by-step for him). The live deploy happens only after Nathan approves the preview.
9. **Deploy folder (Nathan decided):** Nathan deploys from a folder on his computer that holds the Firebase config. The build plan begins by getting access to that folder, reading its `firebase.json` (hosting directory, rewrites), and producing output that matches it. A copy of `firebase.json` is added to the repo so the setup is never lost again.

## 7. Left to the builder

- Exact file and module structure and any build tooling. Keep it simple: Nathan maintains this himself, and it doesn't need a heavy framework.
- Exact breakpoints, animation of the strip shrinking, and icon polish.
- How to verify that nothing was lost (e.g. a feature checklist against the inventory, screenshots compared side by side with the current site).
- Firebase config files (`firebase.json`, etc.) if they're missing from the repo.

## 8. Success looks like

A new student opens the site on a phone, understands what it offers from Home, picks an instrument, and can reach every feature in one or two taps without losing track of their instrument and note. A returning student finds everything where they expect it. Teacher edits still go live. axe shows 0 violations.

## Appendix A - content from the Figma drafts

**Home feature cards (title - sentence)**
- Note - How to play any note, plus alternates and trills.
- Range chart - Every note on your instrument at a glance.
- Scales - Practice, audition drill, and your checklist.
- Explore - Press keys and see what note you get.
- Quiz - Build it, name it, or flashcards.
- Tools - Tuner, drone, metronome, band transposition.
- Learn - Trouble notes, articulations, rhythms.
- Percussion - Rudiments, rhythms, mallets and timpani.

Welcome panel: "Welcome to Band Atlas" / "Fingerings, scales, quizzes and practice tools for every band instrument. Start by picking yours." / button "Pick your instrument".

**Bottom bar icons** (24x24 viewBox, stroke 2, round caps/joins, fill none)
- Note: `<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>`
- Range: `<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>`
- Scales: `<path d="M3 20h5v-5h5v-5h5V5h3"/>`
- Explore: `<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>`
- Quiz: `<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17.5v.01"/>`
- Tools: `<path d="M4 6h10M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>`
- Learn: `<path d="M4 19V5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M8 7h7"/>`

Inactive icons use `--muted`; the active tab uses `--brass` on a `--brass-soft` pill with its label shown.
