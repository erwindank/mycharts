/* ═══════════════════════════════════════════════════════════════════
   ALBUM ROLL-UP SEARCH (ALBUM-ROLLUP-PLAN.md, "Keeping it from
   tangling" → 2)

   Lists every function in dankcharts/*.js that counts plays per album
   (an album key or name inside a loop that adds up) WITHOUT asking the
   shared roll-up helper (rollupTargets / rollupOn / tallyAlbumPlay in
   app.js). Those are the screens that would ignore the switches — the
   seven "gaps" in the plan were all of this kind.

   Functions meant to keep counting a release's own plays are on the
   OWN_PLAYS list below, each with its reason. Anything else that turns up
   is either moved onto the helper or added to the list with a reason —
   run before every commit of the roll-up work:
     node tools/rollup/rollup-scan.mjs          exit 1 if anything new
     node tools/rollup/rollup-scan.mjs --all    also list the allowed ones
     node tools/rollup/rollup-scan.mjs --why    show the line that flagged each

   It reads the code, it does not run it: a function is "counting albums"
   when its own body (not the functions inside it) has
     • an album key or name used as the key of a tally (talliesAlbums)
     • a loop over plays      for (… of …) · .forEach( · .reduce(
     • a count                ++ · += · (x || 0) + 1 · .count / .n
   That catches more than it should on purpose; a false alarm costs one
   line in the list, a miss costs a screen that ignores the switches.
   ═══════════════════════════════════════════════════════════════════ */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SITE = path.resolve(HERE, '..', '..', 'dankcharts');

/* file:function → why it may count a release's own plays.
   Keep the reason short and real: it is what the next person reads. */
export const OWN_PLAYS = {
  // The helper's own workings, and code that files or stores releases
  'app.js:_ruBuild': 'the helper itself: works out which releases each play also counts for',
  'app.js:deluxeSuggestMain': 'finds which album a release looks like a deluxe of, from the songs each release really has',
  'app.js:_dxMainsByCredit': 'Find my deluxes album picker: orders the artist albums by their own plays, a menu order, not a count anyone reads',
  // Top N Show (2026-12-08): ranks/plays come from _crFull, which follows the
  // helper; this only finds the album name for each song's audio preview
  'story.js:cdBuildData': 'Top N Show: picks the album each song was played from most, only to look up its audio preview; chart numbers come from the charts',
  'app.js:dxRenameSave':'Fix the name: picks the plays carrying one raw album name to rename them, not a count',
  'app.js:dxFindCandidates': 'Find my deluxes: the same song test as deluxeSuggestMain for every release at once, from the songs each release really has',
  'app.js:_dxIndex': 'the deluxe move ("Only its new songs"): needs the real songs of the main album before anything is renamed',
  'app.js:_soIndex': 'switch 14 "a single counts only its own song": decides where a single\'s other songs move from the songs each release really has, before keys are built',
  'app.js:stampPlays': 'files each play under its release (keys, compilations), counts nothing',
  'app.js:jointAlbumSuggestions': 'spots joint albums from who is credited, counts nothing per album',
  'app.js:setReleaseTypesBulk': 'saves release marks, counts nothing',
  'app.js:_rtLibraryReleases': 'release manager list: every release with its own plays, to mark it',
  'app.js:_rtTrackIndex': 'which songs a release has, for ratings',
  // Which releases you played, not how much — no switch changes that
  'app.js:_buildPeriodAggIndex': 'counts WHICH albums were played and which were new, not plays per album',
  'app.js:updateHeatmapFilterList': 'filter list of the plays heatmap: the real releases you played',
  // The album a SONG is listed under (its name and cover), not an album figure
  'app.js:buildSongsFull': 'picks the album name shown under each song',
  'app.js:renderSongs': 'picks the album name shown under each song',
  'app.js:renderPage': 'reads cumulativeMaps, which buildCumulativeMapsForPeriod fills through the helper',
  'app.js:openSongModal': 'song window: the real album(s) the song was played from',
  'app.js:renderSongRatingSection': 'which album a song belongs to, for rating it',
  'app.js:_tpArtistSongs': 'picks the cover / album of each song for the artist card',
  'autoplaylists.js:_apAlbumsFor': 'picks the album name and cover of each song in a playlist',
  'smartplaylists.js:spSongFacts': 'a song\'s own album name, for smart playlist rules about songs',
  'smartplaylists.js:spRelativeFacts': 'groups songs by the album they are listed under, for song rules',
  // Meant to stay on the release's own plays (ALBUM-ROLLUP-PLAN.md)
  'app.js:openStreakModal': 'album streaks: days you played this release itself (plan: stays own plays)',
  'library-search.js:buildIndex': 'library search keeps the real releases (plan: must not follow)',
  'daily.js:dyTimeOfDayHtml': 'listening habits by hour: what you actually played at that time',
  // Ratings: what you played enough of to rate it
  'app.js:_ratingsUnratedHTML': 'suggestions to rate: releases you listened to yourself',
  'app.js:ratingLibrarySummary': 'rating overview: releases you listened to yourself',
  'ratefun.js:rfDiscos': 'discography plaques: albums you played enough yourself to rate',
  'ratefun.js:_rfRecentPlays': '"ready to rate it?" nudges: an album you played through yourself',
  // Awards: fed rolled plays by _awardsRolledPlays, which asks the helper
  'app.js:_awardsCountMaps': 'awards counts; _awardsGetCandidates adds the rolled plays (helper) first',
  'app.js:_awardsGetCandidates': 'only removes duplicate candidates by name here',
  'app.js:awrPaint': 'real-life awards: matches names to your library, counts nothing per album',
};

// ─── A small scanner: finds where each function's body starts and ends ────
/* Walks the source once, skipping strings, template text, comments and
   regex literals, and records the matching '}' for every '{'. */
function braceMap(src) {
  const close = new Map(), stack = [];
  let i = 0, prevSig = '';   // last significant character, to tell a regex from a division
  const tmpl = [];           // template literal nesting: brace depth where each ${ opened
  const regexOk = () => !prevSig || '(,=:[!&|?{};+-*%<>~^'.includes(prevSig) || /\b(return|typeof|case|in|of|else|void|delete|new)$/.test(src.slice(Math.max(0, i - 8), i).trimEnd());
  while (i < src.length) {
    const c = src[i], n = src[i + 1];
    if (c === '/' && n === '/') { i = src.indexOf('\n', i); if (i < 0) break; continue; }
    if (c === '/' && n === '*') { i = src.indexOf('*/', i + 2); if (i < 0) break; i += 2; continue; }
    if (c === '"' || c === "'") {
      i++;
      while (i < src.length && src[i] !== c) { if (src[i] === '\\') i++; i++; }
      i++; prevSig = 'a'; continue;
    }
    if (c === '`' || (c === '}' && tmpl.length && tmpl[tmpl.length - 1] === stack.length)) {
      // a template's text, up to its end or the next ${
      if (c === '}') tmpl.pop();
      i++;
      while (i < src.length && src[i] !== '`') {
        if (src[i] === '\\') { i += 2; continue; }
        if (src[i] === '$' && src[i + 1] === '{') { tmpl.push(stack.length); i += 2; break; }
        i++;
      }
      if (src[i] === '`') i++;
      prevSig = 'a'; continue;
    }
    if (c === '/' && regexOk()) {
      i++;
      let inClass = false;
      while (i < src.length && (src[i] !== '/' || inClass)) {
        if (src[i] === '\\') i++;
        else if (src[i] === '[') inClass = true;
        else if (src[i] === ']') inClass = false;
        else if (src[i] === '\n') break;
        i++;
      }
      i++;
      while (/[a-z]/i.test(src[i] || '')) i++;
      prevSig = 'a'; continue;
    }
    if (c === '{') stack.push(i);
    else if (c === '}') { const o = stack.pop(); if (o !== undefined) close.set(o, i); }
    if (!/\s/.test(c)) prevSig = c;
    i++;
  }
  return close;
}

// Every named function with the span of its body: [{ name, start, end, line }]
function functionsIn(src) {
  const close = braceMap(src);
  const out = [];
  const re = /(?:\bfunction\s+([A-Za-z_$][\w$]*)\s*\(|\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?(?:function\b[^(]*\(|\([^()]*\)\s*=>|[A-Za-z_$][\w$]*\s*=>))/g;
  let m;
  while ((m = re.exec(src))) {
    const name = m[1] || m[2];
    // The body is the first '{' after the match that has a recorded end
    let j = re.lastIndex;
    let depth = 0;
    for (; j < src.length; j++) {
      const c = src[j];
      if (c === '(') depth++;
      else if (c === ')') depth--;
      else if (c === '{' && depth <= 0) break;
      else if (c === ';' && depth <= 0) { j = -1; break; }   // an arrow with no braces
    }
    if (j < 0 || !close.has(j)) continue;
    out.push({ name, start: j, end: close.get(j), line: src.slice(0, m.index).split('\n').length });
  }
  return out;
}

// The function's own text, with the bodies of the functions inside it blanked
function ownText(src, f, all) {
  let s = src.slice(f.start, f.end + 1);
  for (const g of all) {
    if (g === f || g.start <= f.start || g.end >= f.end) continue;
    const a = g.start - f.start, b = g.end - f.start + 1;
    s = s.slice(0, a) + ' '.repeat(b - a) + s.slice(b);
  }
  // Comments and strings don't count as code here
  return s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/[^\n]*/g, '').replace(/'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"/g, "''");
}

const LOOP = /\bfor\s*\(\s*(?:const|let|var)\s+\w+\s+of\b|\.forEach\(|\.reduce\(/;
const COUNT = /\+\+|\+=|\|\|\s*0\)\s*\+\s*1|\.count\b|\.n\b/;
const HELPER = /\brollupTargets\(|\brollupOn\(|\btallyAlbumPlay\(|\brollupParentOf\(/;
const esc = s => s.replace(/[$]/g, '\\$');

/* Is an album the KEY of a tally here? Showing a song's album name next to
   it is everywhere and harmless; what matters is plays added up per album.
   So: an album key or name used straight as a key (x[albumKeyOf(p)],
   m.get(p.album…), m.set(albumKeyOf(p)…)), or a variable made from one
   (const ak = albumKeyOf(p) / p.album + …) that is then used as a key. */
// Returns the line that shows it (printed by --why), or null
function talliesAlbums(t) {
  const lineAt = i => {
    const a = t.lastIndexOf('\n', i) + 1, b = t.indexOf('\n', i);
    return t.slice(a, b < 0 ? t.length : b).trim().slice(0, 150);
  };
  const direct = /(?:\[|\.(?:get|set|has)\()\s*(?:albumKeyOf\(|\w+\.album\b|\w+\._ak\b)/.exec(t);
  if (direct) return lineAt(direct.index);
  const vars = new Set();
  const re = /\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*([^;\n]*)/g;
  let m;
  while ((m = re.exec(t))) if (/\balbumKeyOf\(|\w+\.album\b|\w+\._ak\b|\breleaseTypeKey\(/.test(m[2])) vars.add(m[1]);
  for (const v of vars) {
    const use = new RegExp('(?:\\[|\\.(?:get|set)\\()\\s*' + esc(v) + '\\s*[\\],)]').exec(t);
    if (use) return lineAt(use.index);
  }
  return null;
}

export function scan() {
  const found = [];
  for (const file of fs.readdirSync(SITE).filter(f => f.endsWith('.js') && !/^(translations|changelog|guide-lessons|charts-guide-i18n|setup-guide-i18n)/.test(f)).sort()) {
    const src = fs.readFileSync(path.join(SITE, file), 'utf8');
    const fns = functionsIn(src);
    for (const f of fns) {
      const t = ownText(src, f, fns);
      if (!LOOP.test(t) || !COUNT.test(t) || HELPER.test(t)) continue;
      const why = talliesAlbums(t);
      if (!why) continue;
      found.push({ id: file + ':' + f.name, file, name: f.name, line: f.line, why });
    }
  }
  return found;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const all = process.argv.includes('--all');
  const found = scan();
  const fresh = found.filter(f => !OWN_PLAYS[f.id]);
  const stale = Object.keys(OWN_PLAYS).filter(id => !found.some(f => f.id === id));
  if (all) for (const f of found.filter(f => OWN_PLAYS[f.id])) console.log(`allowed  ${f.file}:${f.line}  ${f.name} — ${OWN_PLAYS[f.id]}`);
  const why = process.argv.includes('--why');
  for (const f of fresh) console.log(`COUNTS ON ITS OWN  dankcharts/${f.file}:${f.line}  ${f.name}` + (why ? `\n      ${f.why}` : ''));
  for (const id of stale) console.log(`no longer found (remove from OWN_PLAYS): ${id}`);
  console.log(`${found.length} functions count albums without the helper; ${fresh.length} not on the list.`);
  process.exit(fresh.length || stale.length ? 1 : 0);
}
