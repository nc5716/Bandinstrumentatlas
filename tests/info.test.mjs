import { test } from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';

// Loads the instrument list and the instrument info drafts into one sandbox.
function load() {
  const ctx = vm.createContext({});
  for (const f of ['40-instruments.js', '42-instrument-info.js'])
    vm.runInContext(readFileSync(new URL('../src/js/' + f, import.meta.url), 'utf8'), ctx);
  return ctx;
}

test('every instrument has made, role, history and 3-5 care tips', () => {
  const ctx = load();
  const ids = vm.runInContext('INSTRUMENTS.map(i => i.id)', ctx);
  assert.ok(ids.length >= 31);
  for (const id of ids) {
    const i = vm.runInContext(`infoFor(${JSON.stringify(id)})`, ctx);
    assert.ok(i.made && i.role && i.history, `${id}: made/role/history`);
    assert.ok(i.care.length >= 3 && i.care.length <= 5, `${id}: care count ${i.care.length}`);
  }
});

test('no em dashes in any info text', () => {
  const text = readFileSync(new URL('../src/js/42-instrument-info.js', import.meta.url), 'utf8');
  assert.ok(!text.includes('—'), 'em dash found');
});

test('horn and F horn have their own history', () => {
  const ctx = load();
  assert.notEqual(vm.runInContext("infoFor('horn').history", ctx), vm.runInContext("infoFor('hornf').history", ctx));
});

test('saved override fields win, other fields keep the draft', () => {
  const ctx = load();
  const made = vm.runInContext("infoFor('flute').made", ctx);
  vm.runInContext("INFO_OVR.flute = {history:'X'}", ctx);
  assert.equal(vm.runInContext("infoFor('flute').history", ctx), 'X');
  assert.equal(vm.runInContext("infoFor('flute').made", ctx), made);
});
