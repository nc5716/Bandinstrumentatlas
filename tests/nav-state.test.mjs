import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { parseHash, buildHash, isFirstVisit, startRoute, subFor } = require('../src/js/nav-state.js');

const IDS = ['flute', 'clarinet'];
const HASHV = { range: 'range', scales: 'scale', explore: 'explore', quiz: 'quiz', tools: 'tools', learn: 'learn' };

test('startRoute: first visit with no hash goes home', () => {
  assert.equal(startRoute('', null, IDS, HASHV), 'home');
});
test('startRoute: an existing bfa object restores saved state', () => {
  assert.equal(startRoute('', '{"ins":"flute","view":"scale"}', IDS, HASHV), 'restore-saved');
});
test('startRoute: a deep link beats Home', () => {
  assert.equal(startRoute('#clarinet-scales', null, IDS, HASHV), 'restore-hash');
});
test('startRoute: an invalid hash falls through to first-visit rules', () => {
  assert.equal(startRoute('#tuba-scales', null, IDS, HASHV), 'home');
  assert.equal(startRoute('#tuba-scales', '{}', IDS, HASHV), 'restore-saved');
});
test('parseHash: percussion sub', () => {
  assert.deepEqual(parseHash('#percussion-mallets', IDS, HASHV), { kind: 'perc', sub: 'mallets' });
});
test('parseHash: instrument and view', () => {
  const r = parseHash('#clarinet-scales', IDS, HASHV);
  assert.equal(r.kind, 'inst');
  assert.equal(r.inst, 'clarinet');
  assert.equal(r.view, 'scale');
  assert.equal(r.sub, undefined);
});
test('parseHash: note token and optional ~sub', () => {
  const n = parseHash('#flute-C4', IDS, HASHV);
  assert.equal(n.view, 'note');
  assert.equal(n.note, 'C4');
  const s = parseHash('#clarinet-scales~practice', IDS, HASHV);
  assert.equal(s.view, 'scale');
  assert.equal(s.sub, 'practice');
});
test('parseHash: unknown instrument or empty is null', () => {
  assert.equal(parseHash('#tuba-scales', IDS, HASHV), null);
  assert.equal(parseHash('', IDS, HASHV), null);
  assert.equal(parseHash('#', IDS, HASHV), null);
});
test('isFirstVisit', () => {
  assert.equal(isFirstVisit(null), true);
  assert.equal(isFirstVisit(''), true);
  assert.equal(isFirstVisit('not json'), true);
  assert.equal(isFirstVisit('{}'), false);
  assert.equal(isFirstVisit('{"seen":true}'), false);
});
test('subFor', () => {
  assert.equal(subFor('scale', 'drill', ['practice']), 'practice');
  assert.equal(subFor('scale', 'list', ['practice', 'list']), 'list');
});
test('round trip', () => {
  const inst = { kind: 'inst', inst: 'clarinet', view: 'scale', note: null, sub: 'practice' };
  assert.deepEqual(parseHash(buildHash(inst, HASHV), IDS, HASHV), inst);
  const perc = { kind: 'perc', sub: 'rhythms' };
  assert.deepEqual(parseHash(buildHash(perc, HASHV), IDS, HASHV), perc);
  const nt = { kind: 'inst', inst: 'flute', view: 'note', note: 'C4', sub: undefined };
  assert.deepEqual(parseHash(buildHash(nt, HASHV), IDS, HASHV), nt);
});
test('buildHash: percussion with no sub has no trailing dash', () => {
  assert.equal(buildHash({ kind: 'perc', sub: '' }, HASHV), 'percussion');
  assert.equal(buildHash({ kind: 'perc' }, HASHV), 'percussion');
  assert.equal(buildHash({ kind: 'perc', sub: 'rhythms' }, HASHV), 'percussion-rhythms');
});
