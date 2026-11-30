import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const dir = new URL('../src/js/', import.meta.url);
const all = readdirSync(dir).filter(f => f.endsWith('.js')).map(f => readFileSync(new URL(f, dir), 'utf8')).join('\n')
  + readFileSync(new URL('../src/index.template.html', import.meta.url), 'utf8');

test('Stop buttons use the stop icon, not a "■" character', () => {
  assert.ok(!all.includes('■'), 'found a ■ character in src');
});

test('every line icon in ICON_PATHS is used somewhere', () => {
  const src = readFileSync(new URL('06-icons.js', dir), 'utf8');
  const keys = [...src.slice(src.indexOf('ICON_PATHS'), src.indexOf('};')).matchAll(/^\s+(\w+):/gm)].map(m => m[1]);
  for (const k of keys) assert.ok(new RegExp(`icon\\('${k}'|data-ico="${k}"`).test(all), `icon "${k}" is never used`);
});
