// Band Atlas build: joins src/ files into one deployable page.
// Usage: node tools/build.mjs   (no installs needed - Node built-ins only)
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync, copyFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'src');
const outDir = join(root, 'public');

// Files are joined in filename order. nav-state.js (routing helpers) goes first
// when present, because other scripts call it during startup.
function collect(dir, ext, first = []) {
  const all = readdirSync(join(src, dir)).filter(f => f.endsWith(ext)).sort();
  const lead = first.filter(f => all.includes(f));
  const rest = all.filter(f => !lead.includes(f));
  return [...lead, ...rest]
    .map(f => readFileSync(join(src, dir, f), 'utf8').replace(/\n?$/, '\n'))
    .filter(text => !text.startsWith('// @skip-in-browser'))
    .join('');
}

export function build() {
  const template = readFileSync(join(src, 'index.template.html'), 'utf8');
  const html = template
    .replace('<!--@css-->\n', () => collect('css', '.css'))
    .replace('<!--@js-->\n', () => collect('js', '.js', ['nav-state.js']));
  if (!existsSync(outDir)) mkdirSync(outDir);
  writeFileSync(join(outDir, 'index.html'), html);
  // Static files (images) in src/assets/ are copied next to index.html.
  const assets = join(src, 'assets');
  if (existsSync(assets)) for (const f of readdirSync(assets)) copyFileSync(join(assets, f), join(outDir, f));
  return html;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const html = build();
  console.log(`Built public/index.html (${html.length.toLocaleString()} characters)`);
}
