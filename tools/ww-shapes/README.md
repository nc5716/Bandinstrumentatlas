# Woodwind key shapes

Generators for the woodwind diagrams in `src/js/25-woodwind-layouts.js` (redrawn Nov 2026 from the teacher's sketches; bassoon from his labeled chart).

- `shapes.py` – SVG path helpers: `ellipse`, `tear` (teardrop), `leaf`, `banana` (thick curved band), `sliver`, `keyhole`, `rrect` (rounded rectangle), `vbar` (bent bar). All paths use absolute coordinates so `keyBox()` in `55-woodwind-diagram.js` can measure them.
- `clarinet.py`, `sax.py`, `oboe.py`, `bassoon.py`, `flute.py` (flute + piccolo) – one file per layout; each prints the JS block for that layout.
- `apply.py` – regenerates and writes them into the layouts file.

To change a key: edit its line in the layout's `.py`, then

```
python3 tools/ww-shapes/apply.py clarinet
node tools/build.mjs && npm test
node tests/browser/run.mjs checkHitAreas 390
node tools/preview-ww.mjs clarinet   # writes preview/woodwind.html (today vs new)
```

Rules: never change a key `id` (tests/layouts.test.mjs guards them); get the teacher's OK before changing shapes or positions (the layouts are locked).
