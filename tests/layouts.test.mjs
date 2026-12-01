import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';

// Loads fingering data, notes, layouts, parser and instruments into one sandbox.
function load() {
  const ctx = vm.createContext({ console });
  for (const f of ['10-woodwind-data.js', '20-notes.js', '25-woodwind-layouts.js', '30-parse.js', '40-instruments.js'])
    vm.runInContext(readFileSync(new URL('../src/js/' + f, import.meta.url), 'utf8'), ctx);
  return ctx;
}
const snap = JSON.parse(readFileSync(new URL('./fixtures/ww-key-ids.json', import.meta.url), 'utf8'));

test('every layout keeps all of today\'s key IDs', () => {
  const ctx = load();
  for (const [lay, ids] of Object.entries(snap)) {
    const have = new Set(vm.runInContext(`LAYOUTS[${JSON.stringify(lay)}].keys.map(k => k.id)`, ctx));
    for (const id of ids) assert.ok(have.has(id), `${lay}: missing key ${id}`);
  }
});

test('key IDs are unique per layout', () => {
  const ctx = load();
  const all = vm.runInContext('Object.fromEntries(Object.entries(LAYOUTS).map(([n, L]) => [n, L.keys.map(k => k.id)]))', ctx);
  for (const [lay, ids] of Object.entries(all)) assert.equal(new Set(ids).size, ids.length, `${lay}: duplicate key id`);
});

test('every key used in fingering data exists in its layout', () => {
  const ctx = load();
  const bad = vm.runInContext(`(() => {
    const out = [];
    for (const ins of INSTRUMENTS) {
      if (ins.brass || !ins.layout) continue;
      const have = new Set(LAYOUTS[ins.layout].keys.map(k => k.id));
      const p = parseWW(WW_DATA[ins.data], ins.exclude);
      const fs = Object.values(p.notes).flat().concat(p.trills.map(t => t.f));
      for (const f of fs) for (const id of [...Object.keys(f.keys), ...f.trill]) if (!have.has(id)) out.push(ins.id + ':' + id);
    }
    return [...new Set(out)];
  })()`, ctx);
  assert.equal(bad.join(", "), "");
});

test('path keys use only absolute M/C/L/Z commands (keyBox reads coordinates as x,y pairs)', () => {
  const ctx = load();
  const bad = vm.runInContext(`Object.entries(LAYOUTS).flatMap(([n, L]) => L.keys.filter(k => k.t === 'p').filter(k => {
    if (/[^MCLZ0-9.\\s,-]/.test(k.d)) return true;
    return (k.d.match(/-?\\d*\\.?\\d+/g) || []).length % 2 !== 0;
  }).map(k => n + ':' + k.id))`, ctx);
  assert.equal(bad.join(', '), '');
});
