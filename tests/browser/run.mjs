// Dev-only browser check runner (not needed to build or deploy the site).
// Usage: node tests/browser/run.mjs <checkName> [width]   e.g. node tests/browser/run.mjs checkHome 390
// Opens public/index.html in headless Chrome, injects checks.js, runs window[checkName](),
// and prints its PASS/FAIL lines. Exit code 1 if any FAIL.
import { createRequire } from 'node:module';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { join, dirname } from 'node:path';
import { readFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
let pw; try { pw = require('playwright'); } catch { pw = require('/opt/node22/lib/node_modules/playwright'); }
const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const [name = 'checkSmoke', width = '390'] = process.argv.slice(2);
const browser = await pw.chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: +width, height: 844 } });
const errors = [];
page.on('pageerror', e => errors.push(e.message));
const url = pathToFileURL(join(root, 'public', 'index.html')).href;
const checks = readFileSync(join(root, 'tests', 'browser', 'checks.js'), 'utf8');
await page.goto(url);
await page.addScriptTag({ content: checks });
const lines = await page.evaluate(async ([n, u]) => window[n](u), [name, url]);
// checks may ask the runner to reload/navigate: a line 'NAV:<hash-or-empty>|<bfa-json-or-empty>' then continue with '<checkName>:<step>'
let out = lines;
while (out.length && out[out.length - 1].startsWith('NAV:')) {
  const [hash, bfa, next] = out.pop().slice(4).split('|');
  await page.evaluate(([b]) => { localStorage.clear(); if (b) localStorage.setItem('bfa', b); }, [bfa]);
  await page.goto(url + (hash || '')); await page.reload();
  await page.addScriptTag({ content: checks });
  const more = await page.evaluate(async ([n, u]) => window[n](u), [next, url]);
  out = [...out, ...more];
}
for (const e of errors) out.push('FAIL page error: ' + e);
console.log(out.join('\n'));
await browser.close();
process.exit(out.some(l => l.startsWith('FAIL')) ? 1 : 0);
