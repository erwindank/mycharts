/* ═══════════════════════════════════════════════════════════════════
   ALBUM ROLL-UP SELF-CHECK (ALBUM-ROLLUP-PLAN.md, "Keeping it from
   tangling" → 3 and 4)

   Loads the made-up test library (testlib.mjs) into the real app, once per
   combination of settings, and reads every album number the switches can
   move — from the builders themselves and from what is on screen:
     chart runs (week / month / year, per type and combined), the albums
     chart text for several weeks / months / years / All-Time (and its
     "All" view), Daily, peaks, Bubbling Under runs, All-Time peaks, the
     certification timeline and badges, every Records table, every album
     window, the artist windows, Stats tallies, Events anniversary order,
     award plays, Listening Scores, Inside your Top N, chart replay, the
     chart race and the Soundtrack top charts.
   Then either saves them as the copy to compare against, or compares.

   Run (from the repo root; no server needed — the files are served to the
   browser straight from dankcharts/):
     node tools/rollup/rollup-check.mjs --save      save today's numbers
     node tools/rollup/rollup-check.mjs             compare with the saved copy
     node tools/rollup/rollup-check.mjs --only charts-apart   one combination
   Exit code 1 when anything differs; each difference is printed with its
   probe and the first lines that moved.

   Rules checked on every run, whatever the switches are (invariants):
     • artist totals, plays per day and the song figures never change
       between combinations (the switches only move release rows)
     • the album window figure = the All-Time chart figure for that album
       when singles count on the charts
   More rules join as the switches are built (steps 2–10).

   The clock is fixed to 2026-11-28 12:00 (Europe/Amsterdam) so "this
   week" stays the same week from one day to the next.
   Playwright is picked up from C:/tmp unless PW_FROM points elsewhere,
   like tools/guide-shots.mjs.
   ═══════════════════════════════════════════════════════════════════ */
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import { fileURLToPath } from 'url';
import { buildRows, MARKS, COMPILATIONS, RELEASE_DATES, CERT_CONFIG } from './testlib.mjs';

const require = createRequire((process.env.PW_FROM || 'C:/tmp') + '/package.json');
const { chromium } = require('playwright');

const HERE = path.dirname(fileURLToPath(import.meta.url));
// ROLLUP_SITE: check another copy of the site (e.g. a worktree of the last
// commit, to save the copy to compare against from code known to be before a change)
const SITE = process.env.ROLLUP_SITE ? path.resolve(process.env.ROLLUP_SITE) : path.resolve(HERE, '..', '..', 'dankcharts');
const BASE_DIR = path.join(HERE, 'baseline');
const ORIGIN = 'http://rollup.test';
const NOW = new Date('2026-11-28T12:00:00+01:00');

/* The combinations of TODAY's settings (before any new switch exists).
   Singles at Off / Album page only / Charts too, with singles and EPs
   With albums / Apart / Left out — every level, every placement, and the
   pairs between them, in nine loads. New switches add their own rows. */
// Extra marks some combinations add on top of the test library's
const DELUXE = { 'nova lane|||horizon (deluxe)': { t: 'deluxe', s: 'user', a: 'Nova Lane', n: 'Horizon (Deluxe)', m: 'Horizon' } };
const BESTOF = { 'nova lane|||greatest hits': { t: 'bestof', s: 'user', a: 'Nova Lane', n: 'Greatest Hits' } };

const COMBOS = {
  'off':              { roll: 'off',    sep: { single: 'with',  ep: 'with' } },
  'page':             { roll: 'modal',  sep: { single: 'with',  ep: 'with' } },
  'charts-with':      { roll: 'charts', sep: { single: 'with',  ep: 'with' } },   // falls back to page
  'charts-apart':     { roll: 'charts', sep: { single: 'apart', ep: 'with' } },
  'charts-out':       { roll: 'charts', sep: { single: 'out',   ep: 'with' } },
  'charts-both':      { roll: 'charts', sep: { single: 'apart', ep: 'apart' } },
  'page-both':        { roll: 'modal',  sep: { single: 'apart', ep: 'apart' } },
  'off-apart-epout':  { roll: 'off',    sep: { single: 'apart', ep: 'out' } },
  'charts-out-epapart': { roll: 'charts', sep: { single: 'out', ep: 'apart' } },
  /* The switches (ALBUM-ROLLUP-PLAN steps 4–10). Each on its own first, at
     the level that reaches the charts, then pairs and the extremes. */
  'sw2-persong':      { roll: 'charts', sep: { single: 'apart', ep: 'with' }, cfg: { perSong: true } },
  'sw3-first':        { roll: 'charts', sep: { single: 'apart', ep: 'with' }, cfg: { pick: 'first' } },
  'sw23-page':        { roll: 'modal',  sep: { single: 'with',  ep: 'with' }, cfg: { perSong: true, pick: 'first' } },
  // Switch 7: "Greatest Hits" marked a best-of; the mark alone changes nothing
  'sw7-mark':         { roll: 'charts', sep: { single: 'apart', ep: 'with' }, marks: BESTOF },
  'sw7-from':         { roll: 'charts', sep: { single: 'apart', ep: 'with' }, marks: BESTOF, cfg: { best: 'from' } },
  'sw7-off':          { roll: 'charts', sep: { single: 'apart', ep: 'with' }, marks: BESTOF, cfg: { best: 'off' } },
  // Switch 1: EPs count toward their album (charts needs EPs off the albums chart)
  'sw1-charts':       { roll: 'charts', sep: { single: 'apart', ep: 'apart' }, cfg: { eps: 'charts' } },
  'sw1-charts-with':  { roll: 'charts', sep: { single: 'apart', ep: 'with' },  cfg: { eps: 'charts' } },   // acts as page
  'sw1-page-out':     { roll: 'off',    sep: { single: 'with',  ep: 'out' },   cfg: { eps: 'modal' } },
  // Switch 4: only from release day on (All-Time, plaques, the album page)
  'sw4-from':         { roll: 'charts', sep: { single: 'apart', ep: 'with' }, cfg: { early: 'from' } },
  'sw4-from-page':    { roll: 'modal',  sep: { single: 'with',  ep: 'with' }, cfg: { early: 'from' } },
  // Switch 8: certifications always (page-only links count too) / never
  'sw8-always-page':  { roll: 'modal',  sep: { single: 'with',  ep: 'with' }, cfg: { cert: 'always' } },
  'sw8-never':        { roll: 'charts', sep: { single: 'apart', ep: 'with' }, cfg: { cert: 'never' } },
  // Deluxe type (5) and what a deluxe counts (6): "Horizon (Deluxe)" marked, of "Horizon"
  'sw5-mark':         { roll: 'charts', sep: { single: 'apart', ep: 'with' }, marks: DELUXE },
  'sw5-apart':        { roll: 'charts', sep: { single: 'apart', ep: 'with', deluxe: 'apart' }, marks: DELUXE },
  'sw6-all-apart':    { roll: 'charts', sep: { single: 'apart', ep: 'with', deluxe: 'apart' }, marks: DELUXE, cfg: { deluxe: 'all' } },
  'sw6-all-with':     { roll: 'off',    sep: { single: 'with',  ep: 'with', deluxe: 'with' },  marks: DELUXE, cfg: { deluxe: 'all' } },
  'sw6-new':          { roll: 'charts', sep: { single: 'apart', ep: 'with', deluxe: 'with' },  marks: DELUXE, cfg: { deluxe: 'new' } },
  'sw6-merge':        { roll: 'charts', sep: { single: 'apart', ep: 'with', deluxe: 'with' },  marks: DELUXE, cfg: { deluxe: 'merge' } },
  // Sharing between releases (9–11) and songs counting for their single (12)
  'sw9-share-singles': { roll: 'charts', sep: { single: 'apart', ep: 'apart', deluxe: 'apart' }, marks: DELUXE, cfg: { eps: 'charts', shareSingles: true } },
  'sw10-share-eps':    { roll: 'charts', sep: { single: 'apart', ep: 'apart' }, cfg: { eps: 'charts', shareEps: true } },
  'sw11-all':          { roll: 'charts', sep: { single: 'apart', ep: 'with' }, cfg: { shareAlbums: 'all' } },
  'sw11-duets':        { roll: 'charts', sep: { single: 'apart', ep: 'with' }, cfg: { shareAlbums: 'duets' } },
  'sw12-charts':       { roll: 'off',    sep: { single: 'apart', ep: 'with' }, cfg: { singleAll: 'charts' } },
  'sw12-page':         { roll: 'off',    sep: { single: 'with',  ep: 'with' }, cfg: { singleAll: 'modal' } },
  // Switch 14: a single counts only its own song (Kai's "Wires" carries Riptide,
  // which moves to the album Riptide; Nova's B-side Moonlight has no home and stays)
  'sw14-own':          { roll: 'charts', sep: { single: 'apart', ep: 'with' }, cfg: { singleOwn: true } },
  'sw14-own-sw12':     { roll: 'off',    sep: { single: 'apart', ep: 'with' }, cfg: { singleOwn: true, singleAll: 'charts' } },
  // The extremes: every switch on, with every type apart / every type with the albums
  'all-on-apart':      { roll: 'charts', sep: { single: 'apart', ep: 'apart', deluxe: 'apart' }, marks: { ...DELUXE, ...BESTOF },
                         cfg: { eps: 'charts', perSong: true, pick: 'first', early: 'from', deluxe: 'all', best: 'from', cert: 'always',
                                shareSingles: true, shareEps: true, shareAlbums: 'all', singleAll: 'charts' } },
  'all-on-with':       { roll: 'charts', sep: { single: 'with', ep: 'with', deluxe: 'with' }, marks: { ...DELUXE, ...BESTOF },
                         cfg: { eps: 'charts', perSong: true, pick: 'first', early: 'from', deluxe: 'new', best: 'from', cert: 'always',
                                shareSingles: true, shareEps: true, shareAlbums: 'duets', singleAll: 'charts' } },
};

const args = process.argv.slice(2);
const SAVE = args.includes('--save');
const only = args.includes('--only') ? args[args.indexOf('--only') + 1] : null;

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml',
               '.png': 'image/png', '.webp': 'image/webp', '.json': 'application/json', '.woff2': 'font/woff2' };

// ─── What is read inside the page ──────────────────────────────────────────
/* Runs in the browser. Returns { probe: value }. Every value is plain JSON:
   Maps and Sets become sorted objects / arrays, a play becomes one line. */
async function readEverything() {
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const isPlay = v => v && typeof v === 'object' && 'title' in v && 'artist' in v && 'date' in v;
  const snap = (v, d = 0) => {
    if (v == null || typeof v === 'number' || typeof v === 'boolean' || typeof v === 'string') return v;
    if (typeof v === 'function' || d > 9) return undefined;
    if (v instanceof Date) return v.toISOString();
    if (typeof Node !== 'undefined' && v instanceof Node) return undefined;
    if (isPlay(v)) return `${v.title}|${v.artist}|${v.album}|${+v.date}`;
    if (v instanceof Set) return [...v].map(x => snap(x, d + 1)).map(String).sort();
    if (v instanceof Map) v = Object.fromEntries(v);
    if (Array.isArray(v)) return v.map(x => snap(x, d + 1));
    const o = {};
    for (const k of Object.keys(v).sort()) { const s = snap(v[k], d + 1); if (s !== undefined) o[k] = s; }
    return o;
  };
  /* Screen text, tidied: spaces squeezed, and the "Deezer" credit on
     artwork dropped — it shows or not depending on whether a picture had
     loaded yet, which has nothing to do with the numbers */
  /* …and the 1–3 letter stand-ins drawn where a cover hasn't loaded ("EH"),
     which can still show the window opened just before when the check opens
     windows faster than a person would */
  /* …and a genre lookup still on its way ("Looking up…") reads as the
     answer it gives without network ("No genre yet") */
  const text = el => el ? el.innerText.replace(/Deezer/g, '').replace(/Looking up…/g, 'No genre yet').replace(/^(?=[^\n]*[A-Z])[A-Z(&\-]{1,3}$/gm, '').replace(/[ \t]+/g, ' ').replace(/\n\s*\n+/g, '\n').trim() : null;
  const safe = (f) => { try { return f(); } catch (e) { return 'ERROR: ' + (e && e.message); } };
  const out = {};
  const albumKeys = [...new Set(allPlays.filter(p => p.album && p.album !== '—').map(p => albumKeyOf(p)))].sort();

  // Chart runs: every album's run on each period chart, per type and combined
  const runLine = r => r.entries.map(e => `${e.periodKey}:${e.rank}:${e.plays}`).join(' ') + ` peak${r.peak}`;
  for (const period of ['week', 'month', 'year']) {
    const full = _crFull(period);
    for (const t of ['albums', 'albumsMixed']) {
      if (!full.result[t]) continue;
      const o = {};
      for (const k of Object.keys(full.result[t]).sort()) o[k] = runLine(full.result[t][k]);
      out[`run.${period}.${t}`] = o;
    }
    // The raw per-period album counts behind the runs (charted or not)
    const counts = {};
    for (const pk of Object.keys(full.periodMap).sort()) {
      const a = full.periodMap[pk].albums;
      counts[pk] = Object.keys(a).sort().map(k => `${k}=${a[k].count}`).join(', ');
    }
    out[`counts.${period}.albums`] = counts;
    // Songs and artists must never move (invariant, compared across combos)
    const songs = {};
    for (const pk of Object.keys(full.periodMap).sort()) {
      const s = full.periodMap[pk].songs, a = full.periodMap[pk].artists;
      songs[pk] = Object.keys(s).sort().map(k => `${k}=${s[k].count}`).join(', ') + ' || ' +
                  Object.keys(a).sort().map(k => `${k}=${a[k].count}`).join(', ');
    }
    out[`inv.${period}.songsArtists`] = songs;
  }
  out['run.bu.albums'] = safe(() => snap(_buildBuChartRunFull().result?.albums || _buildBuChartRunFull()));
  for (const period of ['week', 'month', 'year']) out[`peaks.${period}`] = safe(() => snap(buildPeriodPeaks(period).albumPeakMap || buildPeriodPeaks(period)));
  out['peaks.alltime'] = safe(() => snap(buildAllTimePeaks(false).albumPeakMap));
  out['daily.albums'] = safe(() => {
    const h = dyHistory();
    const o = {};
    for (const ds of Object.keys(h.byDay || {}).sort()) {
      const a = h.byDay[ds].albums || {};
      o[ds] = Object.keys(a).sort().map(k => `${k}=${a[k].count}${a[k].rank ? '#' + a[k].rank : ''}`).join(', ');
    }
    return o;
  });

  // Certifications: the timeline and the running totals at a few dates
  out['cert.timeline'] = safe(() => buildCertTimeline().filter(c => c.type === 'album')
    .map(c => `${c.key || c.k}|${c.tier}|${c.mult || 1}|${c.date ? +c.date : ''}`).sort());
  for (const d of ['2025-06-30', '2025-12-31', '2026-11-28']) {
    out[`cert.cumulative.${d}`] = safe(() => snap(buildCumulativeMapsForPeriod(new Date(d + 'T23:59:59')).albums));
  }

  // Stats, Events, Awards, scores, insights, replay, race, Soundtrack
  for (const [from, to] of [['2025-01-01', '2025-12-31'], ['2026-01-01', '2026-11-28'], ['2026-11-01', '2026-11-28']]) {
    out[`stats.${from}`] = safe(() => {
      const r = _sxTally(+new Date(from + 'T00:00:00'), +new Date(to + 'T23:59:59'));
      return snap({ albums: r.albums, top: r.topAlbums || r.albumTop || null, albumPlays: r.albumPlays });
    });
  }
  out['events.releasePlays'] = safe(() => {
    if (typeof _evPlayCountsLen !== 'undefined') _evPlayCountsLen = -1;   // count afresh
    const o = {};
    for (const k of albumKeys) { const i = k.lastIndexOf('|||'); o[k] = _evReleasePlays(k.slice(0, i), k.slice(i + 3)); }
    return o;
  });
  out['awards.rolled'] = safe(() => _awardsRolledPlays(allPlays).map(p => `${p.album}|${+p.date}`).length);
  out['awards.altRanking'] = safe(() => {
    const o = {};
    for (const k of albumKeys) { const i = k.lastIndexOf('|||'); o[k] = snap(_altRanking(k.slice(0, i), k.slice(i + 3))); }
    return o;
  });
  out['autoscore'] = safe(() => { const c = _asBuild(); return snap(c.albums || c.album || c); });
  out['race.frames'] = safe(() => { const f = buildRaceFrames(); return snap(f && (f.albums || f)); });

  // Share pictures: a period's top albums (shTally)
  for (const [from, to] of [['2025-02-01', '2025-02-28'], ['2025-06-01', '2025-06-30'], ['2026-03-01', '2026-03-31']]) {
    out[`share.${from}`] = safe(() => {
      const a = +new Date(from + 'T00:00:00'), b = +new Date(to + 'T23:59:59');
      return shTally(allPlays.filter(p => +p.date >= a && +p.date <= b)).albumList.map(x => `${x.key}=${x.n}`);
    });
  }

  /* Soundtrack: the album band of chapter 1, the featured artist's favourite
     album and the artist pop-up's albums, for a few months and a year */
  for (const k of ['2025-03', '2025-06', '2026-03', '2025']) {
    if (k.length === 4) stOpenYear(k); else stOpenMonth(k);
    await wait(1500);
    const tiles = [...document.querySelectorAll('#stYearMosaic .st-mosaic-tile')];
    const order = [];
    tiles.forEach(t => { const i = +t.dataset.a; if (order[i] === undefined) order[i] = t.title; });
    out[`soundtrack.${k}.band`] = order;
    const fav = document.getElementById('stFeaturedArtistName')?.closest('section, .st-chapter, .st-card');
    out[`soundtrack.${k}.featured`] = text(fav);
    if (typeof stOpenArtistModal === 'function') {
      stOpenArtistModal('Nova Lane'); await wait(300);
      out[`soundtrack.${k}.artist`] = text(document.getElementById('stArtistModal'));
      document.getElementById('stArtistModal')?.classList.remove('open');
    }
  }

  // What is on screen: the albums chart (and its "All" view) for several periods
  const shot = async (period, offs) => {
    dcGoTab(period); await wait(300);
    for (const off of offs) {
      currentOffset = off; renderAll(); await wait(200);
      const sec = document.getElementById('albumsBody')?.closest('section, .chart-section, .dc-card') || document.getElementById('albumsBody');
      out[`screen.${period}.${off}`] = text(sec);
      if (separatedTypes().length) {
        setAlbumsChartFilter('all'); renderAll(); await wait(150);
        out[`screen.${period}.${off}.all`] = text(sec);
        setAlbumsChartFilter('album'); renderAll(); await wait(100);
      }
    }
    currentOffset = 0;
  };
  await shot('week', [0, 3, 20, 40, 60, 80, 90]);
  await shot('month', [0, 5, 12, 17]);
  await shot('year', [0, 1]);
  await shot('alltime', [0]);

  // Every Records table
  dcGoTab('records'); await wait(400);
  if (typeof buildRecords === 'function') buildRecords();
  await wait(600);
  for (const id of REC_SECTION_IDS) {
    const sec = document.getElementById(id);
    if (!sec) continue;
    // textContent, not innerText: the album and artist tables behind the
    // Songs / Artists / Albums pills are in the page but hidden
    const tabs = [...sec.querySelectorAll('table')].map(tb => tb.textContent.replace(/\s+/g, ' ').trim()).filter(Boolean);
    out[`records.${id}`] = tabs;
  }

  /* Every album window and both artists' windows, tab by tab: each tab
     button is clicked like a user would, and the section it shows is read */
  const readWindow = async (id, prefix) => {
    const m = document.getElementById(id);
    out[prefix] = text(m.querySelector('.dp-head, .dp-hero, header') || null);
    const btns = [...m.querySelectorAll('.dp-tabs [role="tab"], .dp-tabs button')];
    if (!btns.length) { out[prefix + '.overview'] = text(m.querySelector('.dp-scroll') || m); return; }
    for (const b of btns) {
      b.click(); await wait(150);
      const tab = b.dataset.dpTab || b.dataset.tab || b.textContent.trim();
      const sec = m.querySelector(`.dp-sec[data-dp-tab="${tab}"]`) ||
                  [...m.querySelectorAll('.dp-sec')].find(s => !s.hidden && s.offsetParent !== null);
      out[`${prefix}.${tab}`] = text(sec);
    }
  };
  const closeAll = () => document.querySelectorAll('.modal-overlay.open').forEach(o => o.classList.remove('open'));
  for (const k of albumKeys) {
    openAlbumModal(k); await wait(150);
    await readWindow('albumModal', `window.album.${k}`);
    closeAll(); await wait(30);
  }
  for (const a of ['Nova Lane', 'Kai Rivers']) {
    openArtistModal(a); await wait(300);
    await readWindow('artistModal', `window.artist.${a}`);
    closeAll(); await wait(30);
  }
  /* Rule (checked on every run, whatever the saved copy says): one release,
     one figure. Whenever the album page and certifications count the same
     way (rollupOn agrees), an album window's TOTAL PLAYS must equal the
     figure it certifies on. Listed: every album where they differ. */
  out['rule.oneFigure'] = (() => {
    /* The window's total is the page figure (RU_PAGE, straight from the
       helper). It is also the plaque figure whenever the two count the same
       links: certifications following the charts and nothing "page only"
       (switch 8 / a type set With albums make them differ on purpose). */
    const page = {};
    for (const p of allPlays) for (const k of rollupAllFor(p, RU_PAGE)) page[k] = (page[k] || 0) + 1;
    const sameAsCert = rollupOn(RU_PAGE) === rollupOn(RU_CERT) && ruCfg.cert !== 'never'
      && !(rollupMap().anyModal && ruCfg.cert === 'follow');
    const cert = sameAsCert ? buildCumulativeMapsForPeriod(new Date(Date.now() + 864e5)).albums : null;
    const bad = [];
    for (const k of albumKeys) {
      const lines = (out[`window.album.${k}.overview`] || '').split('\n');
      const i = lines.indexOf('TOTAL PLAYS');
      const wt = i >= 0 ? +lines[i + 1].replace(/[^\d]/g, '') : NaN;
      if (wt !== (page[k] || 0)) bad.push(`${k}: window ${wt}, page figure ${page[k] || 0}`);
      if (cert && wt !== (cert[k] || 0)) bad.push(`${k}: window ${wt}, certifies on ${cert[k] || 0}`);
    }
    return bad;
  })();
  // Invariant: artist totals and plays per day straight from the plays
  out['inv.artistTotals'] = (() => {
    const m = {};
    for (const p of allPlays) for (const a of p.artists) m[a] = (m[a] || 0) + 1;
    return snap(m);
  })();
  return out;
}

// ─── Running one combination ───────────────────────────────────────────────
async function runCombo(browser, name, combo, rows) {
  // Reduced motion: count-up numbers (the windows' TOTAL PLAYS) show their
  // final value at once instead of being read halfway up
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, timezoneId: 'Europe/Amsterdam', locale: 'en-US', reducedMotion: 'reduce' });
  await ctx.clock.install({ time: NOW });
  /* Random picks repeat on every run: a few places shuffle what they show
     (the Hall of Fame records in a window's Charts tab), which would differ
     from run to run without any number having moved */
  await ctx.addInitScript(() => {
    let s = 12345;
    Math.random = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  });
  await ctx.route('**/*', async route => {
    const url = route.request().url();
    if (!url.startsWith(ORIGIN)) return route.fulfill({ status: 503, body: '' });   // no network at all
    let p = decodeURIComponent(new URL(url).pathname);
    if (p === '/' ) p = '/index.html';
    const file = path.join(SITE, p);
    if (!file.startsWith(SITE) || !fs.existsSync(file)) return route.fulfill({ status: 404, body: '' });
    route.fulfill({ status: 200, body: fs.readFileSync(file), contentType: MIME[path.extname(file)] || 'application/octet-stream' });
  });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.goto(ORIGIN + '/privacy.html');
  await page.evaluate(async ({ rows, ls }) => {
    localStorage.clear();
    for (const [k, v] of Object.entries(ls)) localStorage.setItem(k, typeof v === 'string' ? v : JSON.stringify(v));
    await new Promise((res, rej) => {
      const q = indexedDB.open('dankcharts', 1);
      q.onupgradeneeded = e => e.target.result.createObjectStore('cache');
      q.onsuccess = e => {
        const tx = e.target.result.transaction('cache', 'readwrite');
        tx.objectStore('cache').put({ data: rows, ts: Date.now(), complete: true, resumeUts: 0 }, 'lastfm');
        tx.oncomplete = res; tx.onerror = rej;
      };
    });
  }, { rows, ls: {
    dc_source: 'lastfm', dc_lastfm_user: 'rollupcheck', dc_display_name: 'Check', dc_guide_seen: '999',
    dc_notice_rollup_soon: '1',
    dc_release_types: MARKS, dc_compilation_albums: COMPILATIONS, dc_album_release_dates: RELEASE_DATES,
    dc_cert_config: CERT_CONFIG, dc_single_rollup: combo.roll, dc_release_separation: combo.sep,
    // the album counting switches (app.js RU_CFG_DEFAULTS when empty). Switch 14
    // starts ON when never chosen (RU_CFG_UNSET_ON), so it is pinned off unless
    // a combination turns it on — the saved copies were made without it
    dc_rollup_cfg: { singleOwn: false, ...(combo.cfg || {}) },
    dc_rollup_defaults: '1:kept',     // the one-time Billboard rollout (step 13) never runs here
    ...(combo.marks ? { dc_release_types: { ...MARKS, ...combo.marks } } : {}),
  } });
  await page.goto(ORIGIN + '/index.html');
  await page.waitForFunction(() => typeof allPlays !== 'undefined' && allPlays.length > 0, null, { timeout: 60000 });
  await page.waitForTimeout(2500);
  const data = await page.evaluate(readEverything);
  await ctx.close();
  return { data, errors };
}

// ─── Comparing ─────────────────────────────────────────────────────────────
function diffLines(a, b) {
  // Two texts: show where they part, with a little around it
  if (typeof a === 'string' && typeof b === 'string') {
    let i = 0;
    while (i < a.length && a[i] === b[i]) i++;
    const cut = s => JSON.stringify(s.slice(Math.max(0, i - 60), i + 100));
    return `      was: …${cut(a)}\n      now: …${cut(b)}`;
  }
  // (a probe missing on one side reads as null)
  const A = JSON.stringify(a ?? null, null, 1).split('\n'), B = JSON.stringify(b ?? null, null, 1).split('\n');
  const out = [];
  const n = Math.max(A.length, B.length);
  for (let i = 0; i < n && out.length < 8; i++) {
    if (A[i] !== B[i]) out.push(`      was: ${(A[i] || '').trim().slice(0, 160)}\n      now: ${(B[i] || '').trim().slice(0, 160)}`);
  }
  return out.join('\n');
}

const rows = buildRows();
const browser = await chromium.launch();
fs.mkdirSync(BASE_DIR, { recursive: true });
let bad = 0;
const invariants = {};
for (const [name, combo] of Object.entries(COMBOS)) {
  if (only && !only.split(',').includes(name)) continue;   // --only a,b,c
  const t0 = Date.now();
  const { data, errors } = await runCombo(browser, name, combo, rows);
  const errProbes = Object.entries(data).filter(([, v]) => typeof v === 'string' && v.startsWith('ERROR:'));
  console.log(`${name}: ${Object.keys(data).length} probes in ${((Date.now() - t0) / 1000).toFixed(0)}s` +
              (errors.length ? `, page errors: ${errors.slice(0, 3).join(' | ')}` : '') +
              (errProbes.length ? `, probes that failed: ${errProbes.map(([k, v]) => k + ' (' + v + ')').join('; ')}` : ''));
  for (const k of Object.keys(data)) if (k.startsWith('inv.')) (invariants[k] = invariants[k] || []).push([name, JSON.stringify(data[k])]);
  // Rules hold in every combination, saved copy or not
  for (const k of Object.keys(data).filter(k => k.startsWith('rule.'))) {
    if (Array.isArray(data[k]) && data[k].length) { bad++; console.log(`  RULE BROKEN ${k}:\n    ${data[k].slice(0, 8).join('\n    ')}`); }
    else if (!Array.isArray(data[k])) { bad++; console.log(`  RULE could not run ${k}: ${data[k]}`); }
  }
  const file = path.join(BASE_DIR, name + '.json.gz');
  if (SAVE) {
    fs.writeFileSync(file, zlib.gzipSync(JSON.stringify(data)));
    continue;
  }
  // --save-new: a combination added since the last save gets its copy now
  if (!fs.existsSync(file) && args.includes('--save-new')) {
    fs.writeFileSync(file, zlib.gzipSync(JSON.stringify(data)));
    console.log(`  saved a first copy for ${name}`);
    continue;
  }
  if (!fs.existsSync(file)) { console.log(`  no saved copy for ${name} — run with --save first`); bad++; continue; }
  // (a copy saved before text() settled the genre line gets the same tidy-up)
  const base = JSON.parse(zlib.gunzipSync(fs.readFileSync(file)).toString().replace(/Looking up…/g, 'No genre yet'));
  const keys = [...new Set([...Object.keys(base), ...Object.keys(data)])].sort();
  // rule.* are checked above on their own, not against the copy
  const moved = keys.filter(k => !k.startsWith('rule.') && JSON.stringify(base[k]) !== JSON.stringify(data[k]));
  if (!moved.length) { console.log('  same as the saved copy'); continue; }
  bad++;
  console.log(`  ${moved.length} probes differ:`);
  for (const k of moved.slice(0, 25)) console.log(`    ${k}\n${diffLines(base[k], data[k])}`);
}
// Songs, artists and plays per day are the same in every combination
for (const [k, list] of Object.entries(invariants)) {
  const first = list[0][1];
  const off = list.filter(([, v]) => v !== first).map(([n]) => n);
  if (off.length) { bad++; console.log(`invariant broken: ${k} differs in ${off.join(', ')} (vs ${list[0][0]})`); }
}
await browser.close();
console.log(SAVE ? 'saved.' : bad ? `FAILED (${bad})` : 'all same.');
process.exit(bad && !SAVE ? 1 : 0);
