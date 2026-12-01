// Dev-only: renders woodwind layouts from main (today) and src (new) side by side for review.
// Usage: node tools/preview-ww.mjs [layout ...]   (needs a fresh build in public/ for the CSS)
// Writes preview/woodwind.html. PREVIEW_BASE=<git rev> sets the 'today' side (default: before the redraw).
import vm from 'node:vm';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { execSync } from 'node:child_process';
const src = f => readFileSync(new URL('../src/js/' + f, import.meta.url), 'utf8');
function sandbox(layoutsJs) {
  const ctx = vm.createContext({ console });
  for (const code of [src('10-woodwind-data.js'), src('20-notes.js'), layoutsJs, src('30-parse.js'), src('40-instruments.js'),
    'const esc = s => String(s).replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;","\\"":"&quot;"}[c])); let CLIP = 0; const S = {labels:true};',
    src('55-woodwind-diagram.js')]) vm.runInContext(code, ctx);
  return ctx;
}
// Compare against the last commit before the redraw unless PREVIEW_BASE names another revision.
const BASE = process.env.PREVIEW_BASE || 'c467a0e';
const oldCtx = sandbox(execSync(`git show ${BASE}:src/js/25-woodwind-layouts.js`).toString());
const newCtx = sandbox(src('25-woodwind-layouts.js'));
const ids = process.argv.slice(2).length ? process.argv.slice(2) : vm.runInContext('Object.keys(LAYOUTS)', newCtx);
const html = readFileSync(new URL('../public/index.html', import.meta.url), 'utf8');
const css = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]).join('\n');
const darkVars = (css.match(/:root\[data-theme="dark"\]\{([^}]*)\}/) || [, ''])[1];
// Sample: the fingering with the most keys pressed, and the first trill, for the first instrument on this layout.
const sample = (ctx, lay) => vm.runInContext(`(() => {
  const ins = INSTRUMENTS.find(i => i.layout === ${JSON.stringify(lay)});
  const p = parseWW(WW_DATA[ins.data], ins.exclude);
  const fs = Object.values(p.notes).flat();
  const busy = fs.reduce((a, f) => Object.keys(f.keys).length > Object.keys(a.keys).length ? f : a, fs[0]);
  const half = fs.find(f => Object.values(f.keys).some(v => v !== 'c'));
  const tr = p.trills[0] && p.trills[0].f;
  const svg = (f, mini) => svgWW(${JSON.stringify(lay)}, f, ins.exclude, mini);
  const open = {keys:{}, trill:new Set()};
  const sl = LAYOUTS[${JSON.stringify(lay)}].keys.filter(k => /^SL/.test(k.id));
  const lit = sl.length ? svg({keys:{[sl[0].id]:'c'}, trill:new Set(sl[1] ? [sl[1].id] : [])}) : '';
  return { name: ins.name, open: svg(open), busy: svg(busy), half: half ? svg(half) : '', tr: tr ? svg(tr) : '', mini: svg(busy, true), raw: busy.raw, lit };
})()`, ctx);
let body = '';
for (const lay of ids) {
  const o = sample(oldCtx, lay), n = sample(newCtx, lay);
  const cell = (t, s, cls = '') => s ? `<figure class="${cls}"><figcaption>${t}</figcaption>${s}</figure>` : '';
  const row = `<div class="row">${cell('Today', o.open)}${cell('New', n.open)}${cell('New · pressed: ' + n.raw, n.busy)}${n.half ? cell('New · half-hole', n.half) : ''}${cell('New · trill', n.tr)}${n.lit ? cell('New · slivers: pressed + trill', n.lit) : ''}${cell('Today · small card', o.mini, 'mini')}${cell('New · small card', n.mini, 'mini')}</div>`;
  body += `<section><h2>${lay[0].toUpperCase() + lay.slice(1)} <span>(${n.name} fingerings)</span></h2><div class="theme">${row}</div><div class="theme dark">${row}</div></section>`;
}
mkdirSync(new URL('../preview/', import.meta.url), { recursive: true });
writeFileSync(new URL('../preview/woodwind.html', import.meta.url), `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Band Atlas · woodwind redraw preview</title>
<style>${css}
body{margin:0; padding:20px; background:var(--bg); color:var(--ink); font-family:var(--f-body)}
h1{margin:0 0 4px} .lede{margin:0 0 20px; color:var(--muted)}
section{margin:0 0 28px} h2{margin:0 0 10px} h2 span{font-weight:400; font-size:15px; color:var(--muted)}
.theme{background:var(--bg); padding:14px; border-radius:14px; border:1px solid var(--line); margin-bottom:10px; color:var(--ink)}
.theme.dark{${darkVars}}
.row{display:flex; flex-wrap:wrap; gap:18px; align-items:flex-start}
figure{margin:0; display:flex; flex-direction:column; gap:6px; align-items:center}
figcaption{font-size:12px; color:var(--muted); max-width:170px; text-align:center}
figure .dg-v{width:170px} figure.mini .dg-v{width:70px} figure .dg-h{width:420px} figure.mini .dg-h{width:180px}
</style></head><body><h1>Woodwind redraw preview</h1><p class="lede">Today vs new, full size and small-card size, light and dark. Fingerings are unchanged.</p>${body}</body></html>`);
console.log('wrote preview/woodwind.html:', ids.join(', '));
