// ═══════════════════════════════════════════════════════════════════════
// build.mjs — the publish step for dankcharts.fm (added 2026-12-07)
//
// Cloudflare Pages runs `npm run build` (this file) and publishes the
// dist/ folder it makes. The files in this folder are never changed: they
// keep every comment, and the site still runs straight from them locally
// (python -m http.server) exactly as before.
//
// What the copy in dist/ gets:
//   1. Smaller JS and CSS. esbuild strips the comments and white space and
//      shortens names that are local to a function. Names at the top level of
//      a file are NEVER renamed (we don't pass a `format`), because the site's
//      files share globals and the HTML calls them from onclick="…".
//      If esbuild can't read a file, the original is copied unchanged and the
//      build carries on: a missed shrink is slow, never broken.
//   2. A fingerprint on every ?v= in the HTML pages: "app.js?v=937" becomes
//      "app.js?v=937-1a2b3c4d", the last part made from the file's contents.
//      So a file that changed always gets a new address, even when nobody
//      remembered to bump its ?v= number.
//   3. Long browser caching for those fingerprinted files (a year,
//      "immutable"), written into dist/_headers. A return visit then uses the
//      copies it already has instead of asking the server about ~40 files.
//      Files loaded by code with a version built from a constant
//      (translations.es.js, changelog.pt-BR.js, guide-lessons.*.js …) keep
//      Cloudflare's normal short caching, because only the HTML gets the
//      fingerprint: a forgotten bump there costs hours, not a year.
//
// Run it locally with `npm run build` to check the output; dist/ and
// node_modules/ are git-ignored.
// ═══════════════════════════════════════════════════════════════════════
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import * as esbuild from 'esbuild';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(ROOT, 'dist');

// Build-only things that must not be published (.node-version tells
// Cloudflare which Node to build with). functions/ is Cloudflare's
// server code: Pages reads it from this folder, not from dist/.
const SKIP = new Set(['dist', 'node_modules', 'functions', 'package.json', 'package-lock.json', 'build.mjs', '.node-version', '.git', '.gitignore']);

// ── 1. copy the site ────────────────────────────────────────────────────
fs.rmSync(OUT, { recursive: true, force: true });
function copyDir(from, to, top) {
  fs.mkdirSync(to, { recursive: true });
  for (const ent of fs.readdirSync(from, { withFileTypes: true })) {
    if (top && SKIP.has(ent.name)) continue;
    const a = path.join(from, ent.name), b = path.join(to, ent.name);
    if (ent.isDirectory()) copyDir(a, b, false);
    else fs.copyFileSync(a, b);
  }
}
copyDir(ROOT, OUT, true);

// Every file in dist/, as paths relative to it with forward slashes
function walk(dir, base = '') {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(e =>
    e.isDirectory() ? walk(path.join(dir, e.name), base + e.name + '/') : [base + e.name]);
}
const files = walk(OUT);

// ── 2. shrink JS and CSS ────────────────────────────────────────────────
let before = 0, after = 0;
const failed = [];
for (const rel of files) {
  const ext = path.extname(rel);
  if (ext !== '.js' && ext !== '.css') continue;
  const p = path.join(OUT, rel);
  const src = fs.readFileSync(p, 'utf8');
  try {
    const r = await esbuild.transform(src, {
      loader: ext === '.js' ? 'js' : 'css',
      // CSS only loses comments and white space. Full CSS minifying also
      // rewrites values — rgba(0,0,0,.5) becomes #00000080, which is 0.502,
      // not 0.5 — so the look would no longer be exactly the same. It only
      // saved 1 KB more (compressed), so values are left as written.
      ...(ext === '.js' ? { minify: true } : { minifyWhitespace: true }),
      legalComments: 'none',
      // keep emoji and accented letters as they are instead of \u escapes
      charset: 'utf8',
      logLevel: 'silent',
    });
    // A sanity check: an empty result from a non-empty file means something
    // went wrong, so keep the original.
    if (!r.code.trim() && src.trim()) throw new Error('empty output');
    fs.writeFileSync(p, r.code);
    before += src.length; after += r.code.length;
  } catch (e) {
    failed.push(rel + ': ' + String(e.message || e).split('\n')[0]);
  }
}
console.log(`shrunk JS/CSS: ${(before / 1048576).toFixed(1)} MB → ${(after / 1048576).toFixed(1)} MB`);
if (failed.length) console.warn('kept unshrunk (esbuild could not read them):\n  ' + failed.join('\n  '));

// ── 3. fingerprint the ?v= addresses in the HTML pages ──────────────────
const hashOf = rel => crypto.createHash('sha256').update(fs.readFileSync(path.join(OUT, rel))).digest('hex').slice(0, 8);
const fingerprinted = new Set();
for (const rel of files.filter(f => f.endsWith('.html'))) {
  const p = path.join(OUT, rel);
  const dir = path.posix.dirname(rel);
  let html = fs.readFileSync(p, 'utf8');
  // "file.js?v=12" / 'style.css?v=1205' — only plain local paths, never
  // https:// ones and never ones built in code ("' + l + '")
  html = html.replace(/(["'])((?:\.\/)?[\w\-./]+\.(?:js|css))\?v=([\w.]+)\1/g, (m, q, file, v) => {
    if (/^\/\//.test(file)) return m;
    const target = path.posix.normalize(file.startsWith('/') ? file.slice(1) : path.posix.join(dir === '.' ? '' : dir, file));
    if (!files.includes(target)) return m;
    fingerprinted.add(target);
    return `${q}${file}?v=${v}-${hashOf(target)}${q}`;
  });
  fs.writeFileSync(p, html);
}

// ── 4. long caching for the fingerprinted files ─────────────────────────
// Skip any file that code also loads by name (a fallback such as
// `|| 'changelog.js'`): that address has no fingerprint, so it must stay on
// the short cache.
const codeText = files.filter(f => f.endsWith('.js')).map(f => fs.readFileSync(path.join(OUT, f), 'utf8')).join('\n');
const longCache = [...fingerprinted].filter(f => {
  const name = path.posix.basename(f).replace(/[.]/g, '\\.');
  return !new RegExp(`["'\`/]${name}["'\`?]`).test(codeText);
}).sort();
const rules = longCache.map(f => `/${f}\n  Cache-Control: public, max-age=31536000, immutable`).join('\n');
fs.appendFileSync(path.join(OUT, '_headers'),
  '\n# ── Added by build.mjs: these files are always loaded with a fingerprinted\n' +
  '# ?v= from the HTML, so browsers may keep them for a year. ──\n' + rules + '\n');
console.log(`fingerprinted ${fingerprinted.size} files, long cache on ${longCache.length}`);
const shortOnly = [...fingerprinted].filter(f => !longCache.includes(f));
if (shortOnly.length) console.log('short cache (also loaded by name in code): ' + shortOnly.join(', '));
