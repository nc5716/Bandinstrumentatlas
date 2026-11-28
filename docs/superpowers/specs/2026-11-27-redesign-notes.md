# Band Atlas redesign — brainstorming notes (checkpoint)

Status: brainstorming in progress. Nothing built. Next: settle the remaining questions, lay out approaches,
draft diagram models (Figma is connected), write the design doc, then the implementation plan.

## What Nathan wants (his words)
- Keep: the piano-style note strip at the top, and all the information the site has.
- Goal: more navigable for new users. "It has a lot of features but it's easy to lose where you are."
- First-time visitors should land on an overview of the site with details about its features.
- Process: draft diagram models first, plan with brainstorming, then a documented implementation plan.
- Tools: Figma (connected), free axe-core for accessibility, Design plugin skills, frontend-design.

## Recon (2026-11-27, live site band-atlas.web.app)
- Structure: header (instrument picker with 28 instruments incl. Percussion, search, settings);
  7 tabs: Note, Range chart, Scales, Explore, Quiz, Tools, Learn. Several tabs have their own inner modes
  (Scales: practice / audition drill / audition checklist / concert-written / levels; Quiz: 3 modes; Tools: many controls).
  Percussion swaps the whole site via the instrument menu. Teacher editor lives at #editor.
- Where people get lost:
  - The piano strip and the note title scroll away; only the tabs stay pinned, so deep in a page
    you can't see which instrument or note you're on.
  - Phone: the tab row is cut off; Quiz, Tools and Learn are off-screen to the right.
  - Inner modes inside tabs add a second level of navigation that isn't visible from the top.
  - Switching to Percussion changes the whole site with no clear way back.
- Accessibility (axe-core 4.10.2, all tabs + percussion): only 3 small issues.
  - nested-interactive (serious, 1 each on Explore and Quiz): a button inside another clickable element.
  - landmark-complementary-is-top-level (moderate, Note tab): an <aside> nested inside <main>.
  - No color-contrast failures.

## Constraints
- Woodwind diagram layouts are locked (player's view, approved shapes). Redesign of diagrams reopens them
  only with Nathan's approval; current approved layouts are the starting point.
- Students reach the site on Firebase (band-atlas.web.app); GitHub is blocked by school IT.
- The source files (build.py, *.js modules) were lost when the workspace reset; only the built index.html
  is in this repo. The redesign should rebuild clean source files and keep them in the repo.
