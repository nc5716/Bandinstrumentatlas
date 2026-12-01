// Dev-only regression comparison (not needed to build or deploy; no npm dependencies of its own).
// Usage: node tests/browser/regress.mjs
// Loads reference/index.original.html (today's live site) and public/index.html (the build) in headless Chrome and compares:
// fingering diagrams, Range cards, a Scales grid, feature-inventory controls, Percussion sections, the editor shell,
// and the localStorage carry-over (checklist progress and quiz best streak). Prints a PASS/FAIL table; exit code 1 on any FAIL.
import { createRequire } from 'node:module';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';
const require = createRequire(import.meta.url);
let pw; try { pw = require('playwright'); } catch { pw = require('/opt/node22/lib/node_modules/playwright'); }
const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const REF = pathToFileURL(join(root, 'reference', 'index.original.html')).href;
const NEW = pathToFileURL(join(root, 'public', 'index.html')).href;
const browser = await pw.chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const rows = [];
const add = (feature, pass, detail = '') => rows.push([feature, pass ? 'PASS' : 'FAIL', detail]);

async function open(url, bfa) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.goto(url);
  await page.evaluate(b => { localStorage.clear(); if (b) localStorage.setItem('bfa', b); }, bfa || '');
  await page.reload(); await page.waitForTimeout(300);
  page.errs = errs; page.ctx = ctx;
  return page;
}
const settle = p => p.waitForTimeout(120);

// Notes to compare: 3 per instrument, chosen in the reference and reused for the build (and checked equal)
const INSTS = ['flute', 'piccolo', 'clarinet', 'altosax', 'oboe', 'bassoon', 'trumpet'];
const [ref, bld] = [await open(REF), await open(NEW)];
const pick3 = id => ref.evaluate(id => { selectInst(id); const ms = []; for (let m = S.ins.min; m <= S.ins.max; m++) if (fingerings(S.ins, m).length) ms.push(m); return [ms[0], ms[Math.floor(ms.length / 2)], ms[ms.length - 2]]; }, id);

const grab = (p, id, m) => p.evaluate(([id, m]) => {
  selectInst(id, m); setView('note');
  // Compare key states (pressed / trill / partly covered), not drawing markup, so key shapes can be redrawn.
  const state = svg => svg ? [...svg.querySelectorAll('[data-k]')].map(g => g.dataset.k + ':' + (g.classList.contains('on') ? 'c' : g.classList.contains('tr') ? 'tr' : g.querySelector('.partial') ? 'part' : '')).filter(x => !x.endsWith(':')).sort().join(' ') || 'open' : null;
  const first = document.querySelector('#std svg.dg, #std svg');
  const alts = [...document.querySelectorAll('#alts svg.dg')].map(state);
  return { std: state(first), alts, name: document.querySelector('#n-name').textContent, staff: document.querySelector('#n-staff').innerHTML };
}, [id, m]);

for (const id of INSTS) {
  const notes = await pick3(id);
  for (const m of notes) {
    const a = await grab(ref, id, m), b = await grab(bld, id, m);
    const nmName = a.name.trim();
    add(`Diagram ${id} ${nmName}: standard fingering SVG`, !!a.std && a.std === b.std, a.std ? a.std.slice(0, 40) : 'no svg in reference');
    add(`Diagram ${id} ${nmName}: ${a.alts.length} alternate SVGs`, JSON.stringify(a.alts) === JSON.stringify(b.alts), '');
    add(`Note ${id} ${nmName}: staff + name`, a.staff === b.staff && a.name === b.name, '');
  }
  const ra = await ref.evaluate(() => { const cardState = el => { const c = el.cloneNode(true); c.querySelectorAll('svg.dg').forEach(svg => { const t = [...svg.querySelectorAll('[data-k]')].map(g => g.dataset.k + ':' + (g.classList.contains('on') ? 'c' : g.classList.contains('tr') ? 'tr' : g.querySelector('.partial') ? 'part' : '')).filter(x => !x.endsWith(':')).sort().join(' '); svg.replaceWith('[keys ' + t + ']'); }); return c.innerHTML; }; setView('range'); const g = document.querySelector('#ov-grid'); return { n: g.children.length, html: cardState(g) }; });
  const rb = await bld.evaluate(() => { const cardState = el => { const c = el.cloneNode(true); c.querySelectorAll('svg.dg').forEach(svg => { const t = [...svg.querySelectorAll('[data-k]')].map(g => g.dataset.k + ':' + (g.classList.contains('on') ? 'c' : g.classList.contains('tr') ? 'tr' : g.querySelector('.partial') ? 'part' : '')).filter(x => !x.endsWith(':')).sort().join(' '); svg.replaceWith('[keys ' + t + ']'); }); return c.innerHTML; }; setView('range'); const g = document.querySelector('#ov-grid'); return { n: g.children.length, html: cardState(g) }; });
  add(`Range chart ${id}: card count`, ra.n > 0 && ra.n === rb.n, `${ra.n} vs ${rb.n}`);
  // Alternate-count badges are left out: new alternates are allowed (per-note alternate checks cover them).
  const noAlt = h => h.replace(/<span class="bdg">\+\d+ alts?<\/span>/g, '');
  add(`Range chart ${id}: card markup`, noAlt(ra.html) === noAlt(rb.html), '');
}

// Range cards and Scales grid compare text plus key states (diagram drawings may be redrawn).
// Scales grid for one scale (second key option of the Scale select, via the real control)
const scales = p => p.evaluate(() => {
  selectInst('clarinet'); SC.sub = 'practice'; setView('scale');
  const sel = document.querySelector('#sc-key'); sel.selectedIndex = 3; sel.dispatchEvent(new Event('change', { bubbles: true }));
  return { key: sel.value, grid: (el => { const c = el.cloneNode(true); c.querySelectorAll('svg.dg').forEach(svg => { const t = [...svg.querySelectorAll('[data-k]')].map(g => g.dataset.k + ':' + (g.classList.contains('on') ? 'c' : g.classList.contains('tr') ? 'tr' : g.querySelector('.partial') ? 'part' : '')).filter(x => !x.endsWith(':')).sort().join(' '); svg.replaceWith('[keys ' + t + ']'); }); return c.innerHTML; })(document.querySelector('#sc-grid')), n: document.querySelector('#sc-grid').children.length, title: document.querySelector('#sc-title').textContent };
});
{ const a = await scales(ref), b = await scales(bld);
  add('Scales grid (clarinet, ' + a.title + ')', a.n > 0 && a.grid === b.grid && a.key === b.key, `${a.n} vs ${b.n} cards`); }

// Feature inventory: every control must exist in both; where the build changed the control (sub-tabs), a separate working check follows
const sel = {
  'Header': ['#inst-sel', '#q', '#set-btn', '.acc-b[data-a=sharp]', '.acc-b[data-a=flat]', '.acc-b[data-a=mixed]', '#opt-labels', '#opt-anim'],
  'Note': ['#n-staff', '#n-name', '#prev', '#next', '#play', '#std', '#alts'],
  'Range': ['#ov-grid'],
  'Scales': ['#sc-key', '#sc-type', '.sc-basis', '.sc-oct', '#sc-start', '#sc-tempo', '#sc-play', '#pa-go', '#sc-grid', '#drill', '#sc-checklist'],
  'Explore': ['#xp-load', '#xp-clear', '#xp-dg', '#xp-res'],
  'Quiz': ['#qz-range', '#qz-key', '#qz-name'],
  'Tools': ['#tn-go', '#tn-a4', '#dr-go', '#dr-note', '#dr-oct', '#dr-voice', '#mt-go', '#mt-tempo', '#mt-tap', '#tl-table']
};
const viewOf = { Header: 'note', Note: 'note', Range: 'range', Scales: 'scale', Explore: 'explore', Quiz: 'quiz', Tools: 'tools' };
const exists = (p, view, list) => p.evaluate(([view, list]) => { selectInst('flute'); setView(view); return list.map(s => !!document.querySelector(s)); }, [view, list]);
for (const [group, list] of Object.entries(sel)) {
  const a = await exists(ref, viewOf[group], list), b = await exists(bld, viewOf[group], list);
  list.forEach((s, i) => add(`${group}: ${s}`, a[i] && b[i], a[i] ? (b[i] ? 'in both' : 'MISSING in build') : 'missing in reference'));
}

// Header controls actually work in the build
{ const r = await bld.evaluate(() => {
    const out = {};
    document.querySelector('#set-btn').click(); document.querySelector('.acc-b[data-a=flat]').click();
    out.acc = document.querySelector('.acc-b[data-a=flat]').getAttribute('aria-pressed') === 'true' && JSON.parse(localStorage.getItem('bfa')).acc === 'flat';
    document.querySelector('.acc-b[data-a=mixed]').click();
    const lab = document.querySelector('#opt-labels'); lab.click(); out.lab = JSON.parse(localStorage.getItem('bfa')).labels === false; lab.click();
    const an = document.querySelector('#opt-anim'); an.click(); out.anim = JSON.parse(localStorage.getItem('bfa')).anim === false; an.click();
    return out; });
  add('Header: accidentals buttons switch and save', r.acc); add('Header: Letters on keys toggle saves', r.lab); add('Header: Flash trill keys toggle saves', r.anim); }
{ const r = await bld.evaluate(async () => { const q = document.querySelector('#q'); q.focus(); q.value = 'trill'; q.dispatchEvent(new Event('input', { bubbles: true })); await new Promise(r => setTimeout(r, 200)); const n = document.querySelectorAll('#results > *').length; q.value = ''; q.dispatchEvent(new Event('input', { bubbles: true })); return n; });
  add('Header: search returns results', r > 0, r + ' results for "trill"'); }
{ const r = await bld.evaluate(() => { selectInst('flute', 70); setView('note'); const a = document.querySelector('#n-name').textContent; document.querySelector('#next').click(); const b = document.querySelector('#n-name').textContent; document.querySelector('#prev').click(); return [a, b, document.querySelector('#n-name').textContent]; });
  add('Note: prev/next step notes', r[0] !== r[1] && r[0] === r[2], r.join(' / ')); }

// Learn sub-modes (old: .ln-sub buttons; new: shared tabs) and Percussion sections
const learn = (p, old) => p.evaluate(([old]) => {
  selectInst('flute'); setView('learn');
  const sub = id => document.querySelector(old ? `.ln-sub[data-s="${id}"]` : `#ln-tabs [data-id="${id}"]`);
  const has = !!sub('inst') && !!sub('rhythm');
  sub('rhythm').click();
  const r = LN.sub === 'rhythm' && document.querySelector('#learn').textContent.length > 200;
  document.querySelector(old ? '.ln-sub[data-s="inst"]' : '#ln-tabs [data-id="inst"]').click();
  return { has, r, i: LN.sub === 'inst' && !!document.querySelector('#learn .ln-stack') };
}, [old]);
{ const a = await learn(ref, true), b = await learn(bld, false);
  add('Learn: instrument sub present and opens', a.has && b.has && a.i && b.i); add('Learn: Rhythms sub opens with content', a.r && b.r); }
const percBody = (p) => p.evaluate(() => { const out = {}; for (const s of ['rudiments', 'rhythms', 'mallets']) { showPerc(s); const c = document.querySelector('#perc').cloneNode(true); c.querySelectorAll('.sc-subtabs,.subtabs-host,.ihead').forEach(e => e.remove()); c.querySelectorAll('.help-btn').forEach(e => e.replaceWith(e.dataset.help)); c.querySelectorAll('svg.ico').forEach(e => e.remove()); out[s] = { svgs: c.querySelectorAll('svg').length, text: c.textContent.replace(/\s+/g, ' ').replace(/[\u{1F3A4}\u25B6\u21BA\u2713\u{1F5A8}\u{1F517}]\uFE0F?/gu, '').replace(/\./g, '').replace(/\s+/g, ' ').toLowerCase().trim() }; } return out; });
{ const a = await percBody(ref), b = await percBody(bld);
  for (const s of ['rudiments', 'rhythms', 'mallets']) add(`Percussion: ${s} section content`, a[s].text.length > 100 && a[s].text === b[s].text && a[s].svgs === b[s].svgs, `${a[s].svgs} svgs, ${a[s].text.length} chars`); }

// Editor shell (renders before sign-in; sign-in itself needs Firebase and is not exercised here)
const editor = p => p.evaluate(() => { edOpen(); return { inst: !!document.querySelector('#ed-inst'), save: !!document.querySelector('#ed-save'), saveBar: !!document.querySelector('.ed-save') }; });
{ const a = await editor(ref), b = await editor(bld);
  add('Editor: #ed-inst present', a.inst && b.inst); add('Editor: save bar present (#ed-save or .ed-save)', (a.save || a.saveBar) && (b.save || b.saveBar), `#ed-save ref=${a.save} build=${b.save}; .ed-save ref=${a.saveBar} build=${b.saveBar}`); }

// localStorage carry-over: build progress + quiz best in the reference, copy bfa into the build
const seeded = await ref.evaluate(() => {
  selectInst('flute'); VA_KEYS.slice(0, 3).forEach(k => progSet('flute', k, 2)); progSet('flute', VA_KEYS[3], 1);
  store.set({ qzBest: { flute: 7 } });
  return localStorage.getItem('bfa');
});
const text = (p, url) => p.evaluate(() => { selectInst('flute'); SC.sub = 'list'; setView('scale'); renderScaleControls(); const chk = document.querySelector('#sc-checklist').textContent.replace(/\s+/g, ' '); QZ.q = null; setView('quiz'); const qz = document.querySelector('#quiz .qz-score').textContent.replace(/\s+/g, ' '); return { chk, qz }; });
for (const [label, url] of [['reference', REF], ['build', NEW]]) {
  const p = await open(url, seeded), t = await text(p);
  add(`Carry-over (${label}): checklist progress shows 3 mastered, 1 working`, /3 mastered/.test(t.chk) && /1 working on/.test(t.chk), (t.chk.match(/\d+ mastered[^.]*?\d+ working on/) || [''])[0]);
  add(`Carry-over (${label}): quiz best streak shows 7`, /Best streak 7/.test(t.qz), t.qz.trim());
  const keys = await p.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('bfa'))));
  add(`Carry-over (${label}): bfa keeps prog and qzBest`, keys.includes('prog') && keys.includes('qzBest'), keys.join(','));
  if (label === 'build') add('Carry-over (build): no page errors', p.errs.length === 0, p.errs.join(' | '));
  await p.ctx.close();
}
add('No page errors during comparison (reference)', ref.errs.length === 0, ref.errs.join(' | '));
add('No page errors during comparison (build)', bld.errs.length === 0, bld.errs.join(' | '));

const w = Math.max(...rows.map(r => r[0].length));
console.log(rows.map(r => `${r[1]}  ${r[0].padEnd(w)}  ${r[2]}`).join('\n'));
const fails = rows.filter(r => r[1] === 'FAIL').length;
console.log(`\n${rows.length - fails}/${rows.length} passed`);
await browser.close();
process.exit(fails ? 1 : 0);
