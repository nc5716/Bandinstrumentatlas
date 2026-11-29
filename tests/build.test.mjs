import { test } from 'node:test';
import assert from 'node:assert/strict';
import { build } from '../tools/build.mjs';

// Task 1 proved the split build was byte-identical to the original site
// (commit 90a4520). From here on the site changes on purpose, so this test
// only checks that the build assembles a complete page.
test('build succeeds and output has no leftover slot markers', () => {
  const out = build();
  assert.ok(out.includes('id="note"'), 'Note section present');
  assert.ok(out.includes('<script>') && out.includes('</script>'), 'script block present');
  assert.ok(!out.includes('<!--@'), 'no unfilled template slots');
});

test('build copies src/assets, including the patent drawing under 250 KB', async () => {
  const { statSync } = await import('node:fs');
  build();
  const s = statSync(new URL('../public/flute-patent-901913.webp', import.meta.url));
  assert.ok(s.size > 0 && s.size < 250 * 1024, `size ${s.size}`);
});
