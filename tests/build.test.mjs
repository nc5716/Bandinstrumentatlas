import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { build } from '../tools/build.mjs';

const normalize = s => s.split('\n').map(l => l.trimEnd()).join('\n').replace(/\n{3,}/g, '\n\n');

test('build reproduces the reference site', () => {
  const out = build();
  const ref = readFileSync(new URL('../reference/index.original.html', import.meta.url), 'utf8');
  assert.equal(normalize(out), normalize(ref));
});
