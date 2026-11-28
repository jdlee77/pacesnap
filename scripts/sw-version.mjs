#!/usr/bin/env node
/* Keeps the service worker's cache VERSION in step with the files it caches. No build step, no dependencies.

     node scripts/sw-version.mjs --check   exit 1 if VERSION is stale or SHELL is incomplete (CI runs this)
     node scripts/sw-version.mjs --write   recompute VERSION and write it into sw.js (run before committing)

   SHELL in sw.js is the single list of cached files. VERSION is a hash of every SHELL file plus sw.js itself
   (with the VERSION line blanked), so any change to the app, its assets or the worker's own logic gives a new
   cache. Text files are hashed with CRLF folded to LF, so Windows checkouts (core.autocrlf) and CI agree.

   Completeness: every file the app can load must be in SHELL, or it would be missing offline. The script fails if
   any of these is not listed:
     - top-level .html/.css/.js/.webmanifest files (except sw.js, which browsers fetch themselves)
     - vendor/*.js, fonts/*.woff2, icons/*.png and icons/*.svg
     - any local file referenced from index.html (src/href), styles.css (url()), manifest.webmanifest (icons) or
       app.js (string literals naming vendor/, fonts/ or icons/ files)
   It also fails if SHELL names a file that does not exist. */
import { readFileSync, writeFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname, extname, posix } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SW = join(ROOT, 'sw.js');
const TEXT = new Set(['.html', '.css', '.js', '.mjs', '.json', '.webmanifest', '.svg', '.txt', '.md']);
const VERSION_RE = /const VERSION = '([^']*)';/;

const mode = process.argv[2];
if (mode !== '--check' && mode !== '--write') {
  console.error('usage: node scripts/sw-version.mjs --check | --write');
  process.exit(2);
}

const sw = readFileSync(SW, 'utf8');
const vm = sw.match(VERSION_RE);
if (!vm) fail(['sw.js: no line of the form  const VERSION = \'...\';']);
const shellSrc = sw.match(/const SHELL = \[([\s\S]*?)\];/);
if (!shellSrc) fail(['sw.js: no  const SHELL = [ ... ];  list']);
const shell = [...shellSrc[1].matchAll(/'([^']+)'/g)].map(m => m[1]);
const files = [...new Set(shell.map(p => (p === './' ? 'index.html' : p)))].sort();

const problems = [];
for (const f of files) if (!isFile(f)) problems.push(`SHELL lists ${f}, which does not exist`);

// Everything the app can load, by location and by reference.
const required = new Set();
for (const name of readdirSync(ROOT)) {
  if (isFile(name) && ['.html', '.css', '.js', '.webmanifest'].includes(extname(name)) && name !== 'sw.js') required.add(name);
}
for (const [dir, exts] of [['vendor', ['.js']], ['fonts', ['.woff2']], ['icons', ['.png', '.svg']]]) {
  if (!existsSync(join(ROOT, dir))) continue;
  for (const name of readdirSync(join(ROOT, dir))) if (exts.includes(extname(name))) required.add(`${dir}/${name}`);
}
const refs = (file, re, base = '') => {
  if (!isFile(file)) return;
  for (const m of read(file).matchAll(re)) {
    const ref = m[1].split(/[?#]/)[0];
    if (!ref || /^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(ref)) continue;   // other schemes, other origins, fragments
    const path = posix.normalize(posix.join(base, ref));
    if (!isFile(path)) problems.push(`${file} references ${ref}, which does not exist`);
    else required.add(path);
  }
};
refs('index.html', /\b(?:src|href)="([^"]+)"/g);
refs('styles.css', /url\(\s*["']?([^"')]+)["']?\s*\)/g);
refs('manifest.webmanifest', /"src"\s*:\s*"([^"]+)"/g);
refs('app.js', /['"`]((?:vendor|fonts|icons)\/[^'"`\s]+)['"`]/g);
required.delete('sw.js');
for (const f of [...required].sort()) if (!files.includes(f)) problems.push(`${f} is loaded by the app but missing from SHELL in sw.js`);
if (problems.length) fail(problems);

// VERSION = first 12 hex of sha256 over (path, sha256(content)) for each SHELL file, plus sw.js without VERSION.
const h = createHash('sha256');
for (const f of files) h.update(`${f}\0${sha256(content(f))}\n`);
h.update(`sw.js\0${sha256(Buffer.from(lf(sw).replace(VERSION_RE, "const VERSION = '';")))}\n`);
const version = h.digest('hex').slice(0, 12);

if (mode === '--write') {
  if (vm[1] === version) console.log(`sw.js VERSION is already ${version} (${files.length} files).`);
  else {
    writeFileSync(SW, sw.replace(VERSION_RE, `const VERSION = '${version}';`));
    console.log(`sw.js VERSION ${vm[1]} -> ${version} (${files.length} files). Commit sw.js with your change.`);
  }
} else if (vm[1] !== version) {
  fail([`sw.js VERSION is '${vm[1]}' but the cached files hash to '${version}'.`,
    'A precached file (or sw.js) changed without a new VERSION, so installed apps would never update.',
    'Run: node scripts/sw-version.mjs --write   and commit sw.js.']);
} else {
  console.log(`sw.js VERSION ${version} matches ${files.length} cached files.`);
}

function isFile(p) { try { return statSync(join(ROOT, p)).isFile(); } catch { return false; } }
function read(p) { return readFileSync(join(ROOT, p), 'utf8'); }
function lf(s) { return s.replace(/\r\n/g, '\n'); }
function content(p) { const b = readFileSync(join(ROOT, p)); return TEXT.has(extname(p)) ? Buffer.from(lf(b.toString('utf8'))) : b; }
function sha256(b) { return createHash('sha256').update(b).digest('hex'); }
function fail(lines) { console.error(['sw-version: FAILED', ...lines.map(l => '  - ' + l)].join('\n')); process.exit(1); }
