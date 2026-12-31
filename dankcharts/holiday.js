/* ═══════════════════════════════════════════════════════════════════════
   holiday.js — the Holiday season card (2026-12-31)
   ═══════════════════════════════════════════════════════════════════════
   Built to the approved mockup (artifact "Holiday playlists mockup",
   https://claude.ai/artifact/5eFahrHSYtEYZ5Fs5E54uW). From Nov 15 to Jan 6
   a festive card sits at the top of the Playlists page, with two tabs:

     🎄 Christmas   Christmas Chart     Top 25 Christmas songs played this
                                        season (Nov 1 – Jan 6), with ▲▼ /
                                        NEW / RE against last season's chart
                    Christmas Classics  Christmas songs ranked by how many
                                        Decembers you came back to them
     🎆 New Year    Countdown           the year's Top 10 as a show, #10 → #1,
                                        with "Land #1 at midnight" on Dec 31
                    #1s of the year     every weekly #1 of the year, in order (was "Auld Lang Syne")
                    First song          the first play of the new year next to
                                        past years' (unlocks on Jan 1)

   Around it: a 🎄 / 🎆 button in the top bar that jumps to the card
   (#holTbBtn, index.html), four notifications (Dec 1, Dec 24, Dec 31,
   Jan 1 — holWatch, called from notifications.js ntWatch), and a "Holiday
   season" tile on Stats → Overview (holStatsTileHtml, stats.js).

   A "Christmas song" has a Christmas word in its title (the Awards' check,
   _isHolidayTitled: Christmas, Navidad, Natal, jingle, Santa, Auld Lang
   Syne…) or was played from a Christmas album (see _holData). Everything is read from the loaded plays (allPlays), so
   Last.fm, Google Sheets and CSV libraries all work the same.

   Everything you save (＋ Save as playlist) is a normal playlist and stays
   after the season. All text is in translations*.js under hol_* keys.
   ═══════════════════════════════════════════════════════════════════════ */

// ─── THE SEASON ───────────────────────────────────────────────────────────
/* Tests can pretend it's another day: window._holToday = '2026-12-24'.
   Never set by the site itself. */
function _holNow() {
  if (window._holToday) return new Date(window._holToday + 'T12:00:00');
  return typeof tzNow === 'function' ? tzNow() : new Date();
}

/* Where we are in the season, or null outside it.
   y     the Christmas year (Dec 2026 and Jan 2027 are both 2026's season)
   ny    the new year that follows (2027)
   tab   which tab opens first: Christmas until Dec 25, New Year from Dec 26
   eve   Dec 31 (the "Land #1 at midnight" button shows only then)
   jan   Jan 1–6: the new year has started (first song unlocked) */
function holSeason() {
  const n = _holNow(), m = n.getMonth(), d = n.getDate(), y = n.getFullYear();
  const on = (m === 10 && d >= 15) || m === 11 || (m === 0 && d <= 6);
  if (!on) return null;
  const sy = m === 0 ? y - 1 : y;
  return { y: sy, ny: sy + 1, tab: (m === 11 && d >= 26) || m === 0 ? 'ny' : 'xmas', eve: m === 11 && d === 31, jan: m === 0, m, d };
}

// ─── YOUR OWN PICKS ───────────────────────────────────────────────────────
/* Songs you added by hand (＋ Add songs) or took out (✕ "Not a Christmas
   song"), by song key (songKey: lower-case title|||artist). Kept for every
   year in localStorage dc_hol_picks = { a, r, na, nr } (lists of keys:
   Christmas added / taken out, New Year songs added / taken out), which
   firebase.js AUTO_SAVE_KEYS sends to the account, so every device has
   them. They also count for the Awards' Best Holiday Season Song/Album
   (_awardsHolidayPlay, app.js). */
const HOL_PICKS_KEY = 'dc_hol_picks';
let _holPicksRaw = null, _holPicksObj = { a: new Set(), r: new Set(), na: new Set(), nr: new Set() };
function _holPicks() {
  let raw = null;
  try { raw = localStorage.getItem(HOL_PICKS_KEY); } catch (e) {}
  if (raw !== _holPicksRaw) {
    _holPicksRaw = raw;
    let o = {};
    try { o = JSON.parse(raw || '{}') || {}; } catch (e) {}
    const set = k => new Set(Array.isArray(o[k]) ? o[k] : []);
    _holPicksObj = { a: set('a'), r: set('r'), na: set('na'), nr: set('nr') };
  }
  return _holPicksObj;
}
function _holPicksSave(pk) {
  try { localStorage.setItem(HOL_PICKS_KEY, JSON.stringify({ a: [...pk.a], r: [...pk.r], na: [...pk.na], nr: [...pk.nr] })); } catch (e) {}
}
// The two lists of one kind: 'xmas' → a / r, 'ny' → na / nr
function _holPickSets(mode) { const pk = _holPicks(); return mode === 'ny' ? { add: pk.na, out: pk.nr } : { add: pk.a, out: pk.r }; }
/* For the Awards' holiday categories (Christmas and New Year songs both):
   1 = added by you, -1 = taken out by you, 0 = left to the automatic check */
function holPick(sk) {
  const pk = _holPicks();
  return pk.a.has(sk) || pk.na.has(sk) ? 1 : pk.r.has(sk) || pk.nr.has(sk) ? -1 : 0;
}

// ─── THE DATA ─────────────────────────────────────────────────────────────
/* What counts as a Christmas song (2026-12-31, second pass): its title has
   a Christmas word (_isHolidayTitled), OR it was played from a Christmas
   album, even if the song's own name says nothing ("Underneath the Tree" on
   "Wrapped in Red"). An album is a Christmas album when:
     - its name has a Christmas word ("Merry Christmas"), or
     - its own genres say so: your pick in the Genre Library, your sheet's
       album genres, or MusicBrainz's for that album (Christmas Music /
       holiday) — never the artist's, or every Michael Bublé album would
       count, or
     - its songs are mostly Christmas songs: 3 or more with Christmas
       titles, or 2 that are at least a third of the songs you played from
       it (so a pop album or a compilation with one Christmas song isn't).
   A song that's a Christmas song counts on every play, from any album
   (the single too), like the Awards' holiday category does.

   Then one more pass over every play builds the rest:
   seasons   Christmas year → song key → { n, first, title, artist, album }
             (Christmas songs played Nov 1 – Jan 6)
   decs      song key → Set of years with a December play (Christmas songs)
   totals    song key → all-time plays (Christmas songs)
   firsts    year → the year's first play
   nySeasons the same as seasons, for New Year songs
   party     year → song key → { … } for plays from Dec 31, 6 pm to Jan 1,
             6 am (the New Year's Eve Chart, any song)
   midnight  year → { before, after }: the last play in the 10 minutes
             before midnight and the first in the 10 after (your song at
             midnight is the one playing as the year turned)
   Cached until the plays, the timezone/settings stamp or your genre picks
   change. */
const HOL_GENRE_RE = /christmas|holiday|xmas|navidad|natal/i;
/* New Year songs (by title): they get their own list on the New Year tab
   and stay out of the Christmas ones, even on a Christmas album */
const HOL_NY_RE = /\b(new year'?s?|happy new year|a[nñ]o nuevo|ano novo|feliz a[nñ]o|auld lang syne|nochevieja|fin de a[nñ]o|r[eé]veillon)\b/i;
function _holAlbumGenreSaysXmas(p) {
  if (!p.album || p.album === '—') return false;
  let g;
  try {
    g = (typeof genreEditGet === 'function' && genreEditGet('album', p))
      || (typeof _awardsAlbumSheetTags === 'function' && _awardsAlbumSheetTags(p))
      || (typeof _genreAlbumOutside === 'function' && _genreAlbumOutside(p));
  } catch (e) { return false; }
  return Array.isArray(g) && g.some(x => HOL_GENRE_RE.test(String(x)));
}
let _holCache = null, _holCacheGen = '';
function _holData() {
  const gen = (typeof _playsVersion !== 'undefined' ? _playsVersion : 0) + '|' + (typeof _stampEpoch !== 'undefined' ? _stampEpoch : 0) +
    '|' + (typeof _genreEditCount !== 'undefined' ? _genreEditCount : 0) + '|' + (typeof _mbGenreStore !== 'undefined' ? Object.keys(_mbGenreStore).length : 0) +
    '|' + (_holPicks(), _holPicksRaw || '');
  if (_holCache && _holCacheGen === gen) return _holCache;
  const plays = (typeof allPlays !== 'undefined' && allPlays) || [];

  // ── Pass 1: which songs are Christmas songs ──
  const titled = new Map();   // song key + album → Christmas word in title or album name? (the regex is the slow part)
  const albums = new Map();   // album key → { p, songs: Set, xsongs: Set, named }
  for (let i = 0; i < plays.length; i++) {
    const p = plays[i];
    const sk = songKey(p), ck = sk + '|' + (p.album || '');
    let hol = titled.get(ck);
    if (hol === undefined) { hol = _isHolidayTitled(p); titled.set(ck, hol); }
    if (!p.album || p.album === '—') continue;
    const ak = albumKeyOf(p);
    let a = albums.get(ak);
    if (!a) albums.set(ak, a = { p, songs: new Set(), xsongs: new Set(), named: AWARDS_HOLIDAY_RE.test(p.album) });
    a.songs.add(sk);
    if (hol) a.xsongs.add(sk);
  }
  const xmasSongs = new Set(), nySongs = new Set();
  for (const [ck, hol] of titled) if (hol) xmasSongs.add(ck.slice(0, ck.lastIndexOf('|')));
  for (const a of albums.values()) {
    const x = a.xsongs.size;
    const isXmas = a.named || x >= 3 || (x >= 2 && x * 3 >= a.songs.size) || _holAlbumGenreSaysXmas(a.p);
    if (isXmas) for (const sk of a.songs) xmasSongs.add(sk);
  }
  // New Year songs move to their own list
  for (const sk of xmasSongs) if (HOL_NY_RE.test(sk.slice(0, sk.indexOf('|||')))) nySongs.add(sk);
  for (const sk of nySongs) xmasSongs.delete(sk);
  // Your own picks win over the automatic check
  const auto = new Set(xmasSongs), nyAuto = new Set(nySongs);
  const pk = _holPicks();
  for (const sk of pk.a) xmasSongs.add(sk);
  for (const sk of pk.r) xmasSongs.delete(sk);
  for (const sk of pk.na) nySongs.add(sk);
  for (const sk of pk.nr) nySongs.delete(sk);

  // ── Pass 2: the counts ──
  const seasons = new Map(), decs = new Map(), totals = new Map(), firsts = new Map();
  const nySeasons = new Map(), party = new Map(), midnight = new Map();
  const tally = (map, y, sk, p, ms) => {
    let mp = map.get(y); if (!mp) map.set(y, mp = new Map());
    const e = mp.get(sk);
    if (e) { e.n++; if (ms < e.first) e.first = ms; }
    else mp.set(sk, { k: sk, n: 1, first: ms, title: p.title, artist: p.artist, album: p.album || '' });
  };
  for (let i = 0; i < plays.length; i++) {
    const p = plays[i];
    const td = tzDateOf(p), yr = td.getFullYear(), m = td.getMonth(), dd = td.getDate(), hh = td.getHours();
    // The year's first play
    const ms = msOf(p), f = firsts.get(yr);
    if (!f || ms < f.ms) firsts.set(yr, { ms, p });
    const sk = songKey(p);
    // New Year's Eve: Dec 31 from 6 pm to Jan 1 at 6 am (any song)
    const py = m === 11 && dd === 31 && hh >= 18 ? yr : m === 0 && dd === 1 && hh < 6 ? yr - 1 : null;
    if (py !== null) {
      tally(party, py, sk, p, ms);
      // minutes from midnight: −10…−1 before, 0…9 after
      const mins = m === 11 ? (hh - 24) * 60 + td.getMinutes() : hh * 60 + td.getMinutes();
      if (mins >= -10 && mins < 10) {
        let mn = midnight.get(py); if (!mn) midnight.set(py, mn = {});
        if (mins < 0) { if (!mn.before || ms > mn.before.ms) mn.before = { ms, p }; }
        else if (!mn.after || ms < mn.after.ms) mn.after = { ms, p };
      }
    }
    const sy = m === 10 || m === 11 ? yr : (m === 0 && dd <= 6) ? yr - 1 : null;
    if (nySongs.has(sk) && sy !== null) tally(nySeasons, sy, sk, p, ms);   // a song can be in both lists if you add it
    if (!xmasSongs.has(sk)) continue;
    totals.set(sk, (totals.get(sk) || 0) + 1);
    if (m === 11) { let s = decs.get(sk); if (!s) decs.set(sk, s = new Set()); s.add(yr); }
    if (sy !== null) tally(seasons, sy, sk, p, ms);
  }
  _holCache = { seasons, decs, totals, firsts, auto, nySeasons, nyAuto, party, midnight, charts: new Map(), weeks: null };
  _holCacheGen = gen;
  return _holCache;
}

const HOL_CHART_SIZE = 25;
// Which tallies each chart reads, and its size: Christmas, New Year songs, New Year's Eve
const HOL_CHARTS = { xmas: ['seasons', 25], ny: ['nySeasons', 25], party: ['party', 20] };
// One year's chart: most plays first, then the one that got there first
function _holChart(sy, kind = 'xmas') {
  const D = _holData(), ck = kind + sy;
  if (D.charts.has(ck)) return D.charts.get(ck);
  const [field, size] = HOL_CHARTS[kind];
  const mp = D[field].get(sy);
  const rows = mp ? [...mp.values()].sort((a, b) => b.n - a.n || a.first - b.first).slice(0, size) : [];
  D.charts.set(ck, rows);
  return rows;
}

/* This year's chart with its movement against last year's:
   mv = { up: n } / { down: n } / { same } / 'new' (never on an earlier
   chart of that kind) / 're' (on an older one, not last year's). */
function holChristmasChart(sy) { return holChartMoves(sy, 'xmas'); }
function holChartMoves(sy, kind) {
  const rows = _holChart(sy, kind);
  const last = new Map(_holChart(sy - 1, kind).map((r, i) => [r.k, i + 1]));
  const before = new Set();
  for (const y of _holData()[HOL_CHARTS[kind][0]].keys()) if (y < sy - 1) for (const r of _holChart(y, kind)) before.add(r.k);
  return rows.map((r, i) => {
    const was = last.get(r.k);
    const mv = was ? (was > i + 1 ? { up: was - (i + 1) } : was < i + 1 ? { down: i + 1 - was } : { same: 1 }) : before.has(r.k) ? 're' : 'new';
    return Object.assign({}, r, { rank: i + 1, mv });
  });
}

/* Christmas Classics: Christmas songs played in at least two Decembers,
   most Decembers first, then all-time plays. years = the Decembers drawn as
   little bars (up to the last 8, ending with this season's). */
function holClassics(sy) {
  const D = _holData();
  let firstDec = Infinity;
  for (const s of D.decs.values()) for (const y of s) if (y < firstDec) firstDec = y;
  const years = [];
  for (let y = Math.max(firstDec, sy - 7); y <= sy; y++) years.push(y);
  const songs = [];
  for (const [k, s] of D.decs) {
    if (s.size < 2) continue;
    songs.push({ k, decs: s.size, set: s, total: D.totals.get(k) || 0 });
  }
  songs.sort((a, b) => b.decs - a.decs || b.total - a.total);
  // Names from any season the song was played in (the newest one wins)
  const info = k => { for (const y of [...D.seasons.keys()].sort((a, b) => b - a)) { const e = D.seasons.get(y).get(k); if (e) return e; } return null; };
  const out = [];
  for (const s of songs) {
    const e = info(s.k);
    if (!e) continue;
    out.push({ k: s.k, title: e.title, artist: e.artist, album: e.album, decs: s.decs, total: s.total, marks: years.map(y => s.set.has(y)) });
    if (out.length >= 15) break;
  }
  return { years, songs: out };
}

// The year's Top 10, the same ranking as the yearly chart (autoplaylists.js)
function holTop10(year) {
  if (typeof apChartSongs !== 'function') return [];
  try { return apChartSongs('year', String(year), 10); } catch (e) { return []; }
}

/* #1s of the year: the #1 of every finished week that starts in `year`, with
   runs of the same song joined: [{ title, artist, album, from, weeks }]
   (from = which week of the year it started). Built only when asked for: it
   needs the weekly chart history. */
function holWeeklyOnes(year) {
  const D = _holData();
  if (D.weeks && D.weeks.year === year) return D.weeks.runs;
  const runs = [];
  try {
    const full = _crFull('week');
    const cur = apCurrentKey('week');
    const keys = Object.keys(full.periodMap).filter(k => k.slice(0, 4) === String(year) && k < cur).sort();
    let wk = 0;
    for (const k of keys) {
      wk++;
      const rows = _apRankPeriod('week', k);
      if (!rows || !rows.length) continue;
      const r = rows[0], last = runs[runs.length - 1];
      if (last && last.k === r.k && last.to === wk - 1) { last.weeks++; last.to = wk; continue; }
      runs.push({ k: r.k, title: r.title, artist: r.artist, album: '', from: wk, to: wk, weeks: 1 });
    }
  } catch (e) { console.warn('[dankcharts] weekly #1s:', e); }
  D.weeks = { year, runs };
  return runs;
}

// The first play of `year` (null if none yet), with its time of day
function holFirstSong(year) {
  const f = _holData().firsts.get(year);
  if (!f) return null;
  const td = tzDateOf(f.p);
  return { year, title: f.p.title, artist: f.p.artist, album: f.p.album || '',
           time: String(td.getHours()).padStart(2, '0') + ':' + String(td.getMinutes()).padStart(2, '0'),
           day: td.getMonth() === 0 && td.getDate() === 1 ? '' : localDateStr(td) };
}
// The first songs of up to four years before `year`
function holPastFirsts(year) {
  const out = [];
  for (let y = year - 1; y >= year - 6 && out.length < 4; y--) { const f = holFirstSong(y); if (f) out.push(f); }
  return out;
}

// Christmas songs played this season (the Stats tile and notifications)
function holSeasonPlays(sy) {
  const mp = _holData().seasons.get(sy);
  let n = 0;
  if (mp) for (const e of mp.values()) n += e.n;
  return n;
}

// The song playing as `year` turned into the next one (null if none):
// the last one started in the 10 minutes before, else the first after
function holMidnightSong(year) {
  const mn = _holData().midnight.get(year);
  const hit = mn && (mn.before || mn.after);
  return hit ? { title: hit.p.title, artist: hit.p.artist, album: hit.p.album || '' } : null;
}
// Has New Year's Eve (Dec 31, 6 pm) started?
function _holPartyOn(S) { return S.jan || (S.m === 11 && S.d === 31 && _holNow().getHours() >= 18); }

// ─── THE CARD ON THE PLAYLISTS PAGE ───────────────────────────────────────
let _holTab = null;                               // null = the season's default
const _holSub = { xmas: 'chart', ny: 'count' };   // the open list in each tab
let _holAll = false;                              // Christmas Chart: all 25 shown

function _holOn() {
  return !!holSeason() && typeof allPlays !== 'undefined' && allPlays && allPlays.length > 0;
}

// Snowflakes (Christmas) or gold sparkles (New Year), drawn behind the card
function _holSnow() {
  return '<div class="hol-snow" aria-hidden="true">' + Array.from({ length: 26 }, (_, i) =>
    `<i style="left:${(i * 37) % 100}%;animation-duration:${6 + (i % 5) * 1.6}s;animation-delay:-${(i * 0.9) % 8}s;opacity:${(0.3 + (i % 4) * 0.17).toFixed(2)};--s:${0.5 + (i % 3) * 0.3}"></i>`).join('') + '</div>';
}
function _holSpark() {
  return '<div class="hol-spark" aria-hidden="true">' + Array.from({ length: 22 }, (_, i) =>
    `<i style="left:${(i * 41) % 100}%;top:${(i * 29) % 100}%;animation-delay:-${((i * 0.37) % 2.4).toFixed(2)}s"></i>`).join('') + '</div>';
}

// The ▲ / ▼ / = / NEW / RE chip of a Christmas Chart row
function _holMv(mv) {
  if (mv === 'new') return `<span class="hol-mv nw">${esc(t('hol_new'))}</span>`;
  if (mv === 're') return `<span class="hol-mv re">${esc(t('hol_re'))}</span>`;
  if (mv.up) return `<span class="hol-mv up">▲${mv.up}</span>`;
  if (mv.down) return `<span class="hol-mv dn">▼${mv.down}</span>`;
  return '<span class="hol-mv eq">=</span>';
}

// Buttons: ▶ Play, ＋ Save as playlist, Share (what = which list)
function _holActs(what, mainLabel) {
  return `<div class="hol-acts">` +
    `<button type="button" class="hol-btn main" onclick="holPlay('${what}')">▶ ${esc(mainLabel || t('hol_play'))}</button>` +
    `<button type="button" class="hol-btn" onclick="holSave('${what}')">＋ ${esc(t('hol_save'))}</button>` +
    `<button type="button" class="hol-btn" onclick="holShare('${what}')">${esc(t('hol_share'))}</button>` +
    (what === 'chart' || what === 'classics' ? _holAddBtn(true) : what === 'nysongs' ? _holAddBtn(true, 'ny') : '') + `</div>`;
}
// ＋ Add songs (the Christmas lists): opens the picker
function _holAddBtn(inRow, mode) {
  const b = `<button type="button" class="hol-btn" onclick="holPickOpen('${mode === 'ny' ? 'ny' : 'xmas'}')">＋ ${esc(t('hol_add_songs'))}</button>`;
  return inRow ? b : `<div class="hol-acts">${b}</div>`;
}

// One song row: rank, chip or cover, title/artist, right-hand note
function _holRow(rank, left, tr, right, k, mode = 'xmas', mv = '') {
  // Christmas / New Year song lists (k given): an "added by you" tag that
  // undoes the add, and a ✕ that takes the song out
  const D = _holData();
  const mine = k && _holPickSets(mode).add.has(k) && !(mode === 'ny' ? D.nyAuto : D.auto).has(k);
  const kj = k ? esc(JSON.stringify(k)) : '', mj = `'${mode === 'ny' ? 'ny' : 'xmas'}'`;
  const notTxt = t(mode === 'ny' ? 'hol_not_ny' : 'hol_not_xmas');
  // mv: the ▲▼ / NEW chip, shown under the rank so the cover gets its own column
  return `<div class="hol-row${k ? ' has-x' : ''}"><span class="hol-rk">${rank}${mv ? `<span class="hol-rk-mv">${mv}</span>` : ''}</span>${left}` +
    `<div class="hol-tx"><div class="hol-t">${esc(tr.title)}</div><div class="hol-a">${esc(tr.artist)}${tr.sub ? ' · ' + esc(tr.sub) : ''}</div>` +
    // the tag on its own line, so a long artist name can't cut it off
    (mine ? `<button type="button" class="hol-mine" onclick="holPickUndo(${kj},${mj})" title="${esc(t('hol_mine_tip'))}">${esc(t('hol_mine'))}</button>` : '') + `</div>` +
    `<span class="hol-p">${right}</span>` +
    (k ? `<button type="button" class="hol-x-row" onclick="holPickOut(${kj},${mj})" title="${esc(notTxt)}" aria-label="${esc(notTxt)}">✕</button>` : '') + `</div>`;
}

function _holEmpty(msg) { return `<p class="hol-empty">${esc(msg)}</p>`; }

function _holXmasBody(S) {
  if (_holSub.xmas === 'classics') {
    const C = holClassics(S.y);
    if (!C.songs.length) return _holEmpty(t('hol_classics_empty')) + _holAddBtn();
    return _holActs('classics') +
      `<p class="hol-hint">${esc(t('hol_classics_hint', { from: C.years[0], to: C.years[C.years.length - 1] }))}</p>` +
      `<div class="hol-rows">${C.songs.map((s, i) => _holRow(i + 1, dcPlArtHtml(s, 'hol-art'),
        { title: s.title, artist: s.artist, sub: t('hol_alltime', { plays: tCount('plays', s.total) }) },
        `<span class="hol-yrs" title="${esc(t('hol_decs_of', { n: s.decs, of: C.years.length }))}">${s.marks.map((on, j) => `<i class="${on ? 'on' : ''}" title="${C.years[j]}"></i>`).join('')}</span>${esc(t('hol_decs', { n: s.decs }))}`, s.k)).join('')}</div>`;
  }
  const rows = holChristmasChart(S.y);
  if (!rows.length) return _holEmpty(t('hol_chart_empty')) + _holAddBtn();
  const list = _holAll ? rows : rows.slice(0, 10);
  return _holActs('chart') +
    `<p class="hol-hint">${esc(t('hol_chart_hint'))}</p>` +
    `<div class="hol-rows">${list.map(r => _holRow(r.rank, dcPlArtHtml(r, 'hol-art'), r, tCountHtml('plays', r.n), r.k, 'xmas', _holMv(r.mv))).join('')}</div>` +
    (rows.length > 10 ? `<button type="button" class="hol-more" onclick="holToggleAll()">${esc(_holAll ? t('hol_fewer') : t('hol_see_all', { n: rows.length }))}</button>` : '');
}

function _holNyBody(S) {
  const sub = _holSub.ny;
  if (sub === 'party') {
    const on = _holPartyOn(S);
    const midHtml = (y, label) => { const m = holMidnightSong(y); return m ? `<div class="hol-mid">🕛 <span>${esc(label)}</span> <b>${esc(m.title)}</b> · ${esc(m.artist)}</div>` : ''; };
    if (!on) {
      const last = holChartMoves(S.y - 1, 'party');
      return `<div class="hol-locked"><b>🔒 ${esc(t('hol_party_locked'))}</b>${esc(t('hol_party_locked_sub', { y: S.y }))}</div>` +
        (last.length ? `<p class="hol-hint">${esc(t('hol_party_last', { y: S.y - 1 }))}</p>` + midHtml(S.y - 1, t('hol_mid_last')) +
          `<div class="hol-rows">${last.slice(0, 10).map(r => _holRow(r.rank, dcPlArtHtml(r, 'hol-art'), r, tCountHtml('plays', r.n))).join('')}</div>` : '');
    }
    const rows = holChartMoves(S.y, 'party');
    if (!rows.length) return `<div class="hol-locked"><b>🎉 ${esc(t('hol_party_wait'))}</b>${esc(t('hol_party_wait_sub'))}</div>`;
    const list = _holAll ? rows : rows.slice(0, 10);
    return _holActs('party') + `<p class="hol-hint">${esc(t('hol_party_hint'))}</p>` +
      (S.jan ? midHtml(S.y, t('hol_mid_now', { ny: S.ny })) : '') +
      `<div class="hol-rows">${list.map(r => _holRow(r.rank, dcPlArtHtml(r, 'hol-art'), r, tCountHtml('plays', r.n), '', 'xmas', _holMv(r.mv))).join('')}</div>` +
      (rows.length > 10 ? `<button type="button" class="hol-more" onclick="holToggleAll()">${esc(_holAll ? t('hol_fewer') : t('hol_see_all', { n: rows.length }))}</button>` : '');
  }
  if (sub === 'nysongs') {
    const rows = holChartMoves(S.y, 'ny');
    if (!rows.length) return _holEmpty(t('hol_nysongs_empty')) + _holAddBtn(false, 'ny');
    return _holActs('nysongs') + `<p class="hol-hint">${esc(t('hol_nysongs_hint'))}</p>` +
      `<div class="hol-rows">${rows.map(r => _holRow(r.rank, dcPlArtHtml(r, 'hol-art'), r, tCountHtml('plays', r.n), r.k, 'ny', _holMv(r.mv))).join('')}</div>`;
  }
  if (sub === 'als') {
    const runs = holWeeklyOnes(S.y);
    if (!runs.length) return _holEmpty(t('hol_als_empty'));
    const max = Math.max(...runs.map(r => r.weeks));
    return _holActs('als', t('hol_play_year')) +
      `<p class="hol-hint">${esc(t('hol_als_hint', { y: S.y, runs: runs.length, songs: new Set(runs.map(r => r.k)).size }))}</p>` +
      `<div class="hol-rows">${runs.map(r => `<div class="hol-run"><div class="hol-wk">${esc(r.weeks > 1 ? t('hol_weeks_range', { a: r.from, b: r.to }) : t('hol_week_n', { n: r.from }))}<div class="hol-bar" style="width:${(r.weeks / max * 100).toFixed(1)}%"></div></div>` +
        dcPlArtHtml(r, 'hol-art') + `<div class="hol-tx"><div class="hol-t">${esc(r.title)}</div><div class="hol-a">${esc(r.artist)}</div></div><span class="hol-p">${esc(t(r.weeks === 1 ? 'hol_wks_one' : 'hol_wks_other', { n: r.weeks }))}</span></div>`).join('')}</div>`;
  }
  if (sub === 'first') {
    const past = holPastFirsts(S.ny);
    const pastHtml = past.length ? `<div class="hol-past">${past.map(f => `<div><span>${f.year}</span><span><b>${esc(f.title)}</b> · ${esc(f.artist)}</span><span>${esc(f.time)}</span></div>`).join('')}</div>` : '';
    const first = S.jan ? holFirstSong(S.ny) : null;
    if (!first) return `<div class="hol-locked"><b>🔒 ${esc(t(S.jan ? 'hol_first_wait' : 'hol_first_locked'))}</b>${esc(t('hol_first_locked_sub', { y: S.ny }))}${pastHtml}</div>`;
    return `<div class="hol-first"><div class="hol-fcard"><span class="hol-fstk">${esc(t('hol_first_of', { y: S.ny }))}</span>` +
      `<div class="hol-ftm">${esc(first.time)}</div><div class="hol-fttl">${esc(first.title)}</div><div>${esc(first.artist)}</div></div>` +
      `<div><div class="hol-acts"><button type="button" class="hol-btn main" onclick="holShare('first')">${esc(t('hol_share_card'))}</button>` +
      `<button type="button" class="hol-btn" onclick="holPlay('first')">▶ ${esc(t('hol_play_again'))}</button></div>${pastHtml}</div></div>`;
  }
  // Countdown
  const top = holTop10(S.y);
  if (!top.length) return _holEmpty(t('hol_count_empty'));
  return `<div class="hol-acts"><button type="button" class="hol-btn main" onclick="holShowOpen(false)">▶ ${esc(t('hol_count_start'))}</button>` +
    (S.eve ? `<button type="button" class="hol-btn" onclick="holShowOpen(true)">⏰ ${esc(t('hol_count_midnight'))}</button>` : '') +
    `<button type="button" class="hol-btn" onclick="holSave('count')">＋ ${esc(t('hol_save'))}</button>` +
    `<button type="button" class="hol-btn" onclick="holShare('count')">${esc(t('hol_share'))}</button></div>` +
    `<p class="hol-hint">${esc(t(S.eve ? 'hol_count_hint_eve' : 'hol_count_hint', { y: S.y, n: top.length }))}</p>` +
    `<div class="hol-rows">${top.map((s, i) => [i + 1, s]).reverse().map(([r, s]) => _holRow(r, dcPlArtHtml(s, 'hol-art'), s, r === 1 ? '🥇' : tCountHtml('plays', s.count || 0))).join('')}</div>`;
}

/* The whole card, put on the Playlists page by _dcPlLibraryHtml (app.js),
   right under the "last playing" strip. '' outside the season. */
function holCardHtml() {
  if (!_holOn()) return '';
  const S = holSeason();
  const h = _holTab || S.tab, x = h === 'xmas';
  const title = x ? t(S.m === 11 && S.d === 24 ? 'hol_title_eve' : S.m === 11 && S.d === 25 ? 'hol_title_xmas_day' : 'hol_title_xmas', { y: S.y })
    : t(S.jan ? 'hol_title_hny' : 'hol_title_ny', { y: S.y, ny: S.ny });
  const subs = x ? [['chart', t('hol_tab_chart')], ['classics', t('hol_tab_classics')]]
    : [['count', t('hol_tab_count')], ['party', t('hol_tab_party')], ['nysongs', t('hol_tab_nysongs')], ['als', t('hol_tab_als')], ['first', t('hol_tab_first') + (S.jan && holFirstSong(S.ny) ? ' ✨' : ' 🔒')]];
  let body = '';
  try { body = x ? _holXmasBody(S) : _holNyBody(S); }
  catch (e) { console.warn('[dankcharts] holiday card:', e); body = _holEmpty(t('hol_chart_empty')); }
  return `<section class="hol-card ${x ? 'is-xmas' : 'is-ny'}" id="holCard">${x ? _holSnow() : _holSpark()}` +
    `<div class="hol-top"><div><span class="hol-stk">${esc(t(x ? 'hol_stk_xmas' : 'hol_stk_ny'))}</span>` +
    `<h3 class="hol-h">${esc(title)}</h3><p class="hol-sub">${esc(t(x ? 'hol_sub_xmas' : 'hol_sub_ny', { ny: S.ny }))}</p></div>` +
    `<div class="hol-tabs" role="group" aria-label="${esc(t('hol_aria'))}">` +
    `<button type="button" aria-pressed="${x}" onclick="holSetTab('xmas')">🎄 ${esc(t('hol_xmas'))}</button>` +
    `<button type="button" aria-pressed="${!x}" onclick="holSetTab('ny')">🎆 ${esc(t('hol_ny'))}</button></div></div>` +
    `<div class="hol-subtabs" role="group">${subs.map(([k, l]) => `<button type="button" aria-pressed="${_holSub[h] === k}" onclick="holSetSub('${k}')">${esc(l)}</button>`).join('')}</div>` +
    `<div class="hol-body">${body}</div></section>`;
}

// Redraws only the card (keeps the rest of the Playlists page as it is)
function _holRedraw() {
  const el = document.getElementById('holCard');
  if (!el) return;
  const tmp = document.createElement('div');
  tmp.innerHTML = holCardHtml();
  const fresh = tmp.firstElementChild;
  if (!fresh) { el.remove(); return; }
  el.replaceWith(fresh);
  if (typeof dcPlLoadArt === 'function') dcPlLoadArt(fresh);
}
function holSetTab(h) { _holTab = h; _holAll = false; _holRedraw(); }
function holSetSub(s) { _holSub[_holTab || holSeason().tab] = s; _holAll = false; _holRedraw(); }
function holToggleAll() { _holAll = !_holAll; _holRedraw(); }

/* Opens the card (top-bar button, notifications, Stats tile): the Playlists
   page, the given tab and list, scrolled into view. */
function holOpen(h, sub) {
  const S = holSeason();
  if (!S) return;
  if (h) _holTab = h;
  if (h && sub) _holSub[h] = sub;
  if (typeof _dcPlExpandedName !== 'undefined') _dcPlExpandedName = null;   // back to the library, where the card is
  if (typeof currentPeriod !== 'undefined' && currentPeriod !== 'playlists' && typeof dcGoTab === 'function') dcGoTab('playlists');
  else if (typeof dcRenderPlaylistsView === 'function') dcRenderPlaylistsView();
  setTimeout(() => {
    _holRedraw();
    const el = document.getElementById('holCard');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 120);
}

// ─── PLAY / SAVE / SHARE ──────────────────────────────────────────────────
// The songs of one list, in the order they're shown
function _holTracks(what) {
  const S = holSeason();
  if (!S) return [];
  const pick = s => ({ title: s.title, artist: s.artist, album: s.album || '' });
  if (what === 'chart') return holChristmasChart(S.y).map(pick);
  if (what === 'party') return holChartMoves(S.y, 'party').map(pick);
  if (what === 'nysongs') return holChartMoves(S.y, 'ny').map(pick);
  if (what === 'classics') return holClassics(S.y).songs.map(pick);
  if (what === 'count') return holTop10(S.y).map((s, i) => [i, s]).reverse().map(([, s]) => pick(s));   // #10 → #1
  if (what === 'als') {
    // Each song once, in the order it first reached #1
    const seen = new Set();
    return holWeeklyOnes(S.y).filter(r => !seen.has(r.k) && seen.add(r.k)).map(pick);
  }
  if (what === 'first') { const f = holFirstSong(S.ny); return f ? [pick(f)] : []; }
  return [];
}
function _holName(what) {
  const S = holSeason();
  return t('hol_pl_' + what, { y: S.y, ny: S.ny });
}

// ▶ Play: the list goes into the site player, like playing a playlist
function holPlay(what) {
  const tracks = _holTracks(what);
  if (!tracks.length || typeof openYtPlayer !== 'function') return;
  const [first, ...rest] = tracks;
  openYtPlayer(first.title, first.artist, first.album, null);
  rest.forEach(tr => _ytQueue.push({ title: tr.title, artist: tr.artist, album: tr.album, btn: null }));
  _ytUpdateQueueDisplay();
  _ytSaveQueue();
}

// ＋ Save as playlist: a normal playlist that stays after the season
function holSave(what) {
  const tracks = _holTracks(what);
  if (!tracks.length) return;
  const name = _holName(what);
  if (_ytPlaylists[name]) { dcPlToast(t('hol_saved_already', { name })); return; }
  _ytPlaylists[name] = tracks;
  _dcPickCommit(name);   // the usual save: localStorage, account, redraw
  dcPlToast(t('hol_saved', { name }));
}

/* Share (redone 2026-12-31 after the user found the first one blurry and
   bare): a 1080×1350 design drawn at 2× (2160×2700 pixels) with the song
   covers: the #1 big with its cover, #2–10 as rows with a small cover, and
   each list's own number on the right (plays, Decembers, weeks at #1). The
   first-song card gets its cover too.

   Covers come through the share cards' own lookup (_igFetchArtWithFallback:
   your picked picture first, then the image sources, hi-res) and are turned
   into data URLs (_igToDataUrl) so the canvas can still be saved. A song
   without one gets a coloured tile with its initials.

   Loading covers takes a moment, and a phone only lets a page open the share
   sheet straight after a tap. So the picture opens in a small window first
   (#holShareBox) with Share (phones) and Download, both a fresh tap. */
const HOL_SH_W = 1080, HOL_SH_H = 1350, HOL_SH_SCALE = 2;

// The rows of a list as the picture shows them (#1 first), with their note
function _holShareRows(what) {
  const S = holSeason();
  if (!S) return [];
  const pl = n => tCount('plays', n);
  if (what === 'chart') return holChristmasChart(S.y).map(r => ({ title: r.title, artist: r.artist, album: r.album, note: pl(r.n) }));
  if (what === 'party') return holChartMoves(S.y, 'party').map(r => ({ title: r.title, artist: r.artist, album: r.album, note: pl(r.n) }));
  if (what === 'nysongs') return holChartMoves(S.y, 'ny').map(r => ({ title: r.title, artist: r.artist, album: r.album, note: pl(r.n) }));
  if (what === 'classics') return holClassics(S.y).songs.map(r => ({ title: r.title, artist: r.artist, album: r.album, note: t('hol_decs', { n: r.decs }) }));
  if (what === 'count') return holTop10(S.y).map(r => ({ title: r.title, artist: r.artist, album: r.album || '', note: pl(r.count || 0) }));
  if (what === 'als') return holWeeklyOnes(S.y).map(r => ({ title: r.title, artist: r.artist, album: '', note: t(r.weeks === 1 ? 'hol_wks_one' : 'hol_wks_other', { n: r.weeks }) }));
  return [];
}

// A cover as an Image the canvas can save, or null (6 s at most)
async function _holCoverImg(tr) {
  try {
    const find = (async () => {
      let url = typeof _igFetchArtWithFallback === 'function'
        ? await _igFetchArtWithFallback('songs', { title: tr.title, artist: tr.artist, album: tr.album || '' })
        : await getArtAuto('song', tr.title, tr.artist);
      if (!url) return null;
      const data = typeof _igToDataUrl === 'function' ? await _igToDataUrl(url) : null;
      if (!data) return null;
      return await new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = data; });
    })();
    return await Promise.race([find, new Promise(r => setTimeout(() => r(null), 6000))]);
  } catch (e) { return null; }
}

// Rounded rectangle path
function _holRR(x, X, Y, w, h, r) {
  x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r);
  x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath();
}
// A cover (or an initials tile) in a rounded square, cropped to fill it
function _holDrawCover(x, im, X, Y, size, r, tr, i) {
  x.save(); _holRR(x, X, Y, size, size, r); x.clip();
  if (im) {
    const s = Math.min(im.width, im.height);
    x.drawImage(im, (im.width - s) / 2, (im.height - s) / 2, s, s, X, Y, size, size);
  } else {
    const cols = ['#e9444b', '#4da5eb', '#8252a4', '#fbb738', '#34d399', '#f6962c', '#ae3473', '#326a9f'];
    x.fillStyle = cols[i % cols.length]; x.fillRect(X, Y, size, size);
    x.fillStyle = '#fff'; x.font = `800 ${Math.round(size * 0.36)}px "Bricolage Grotesque", sans-serif`;
    x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText((tr.title || '?').replace(/[^\p{L}\p{N}]/gu, '').slice(0, 2).toUpperCase() || '♪', X + size / 2, Y + size / 2 + 2);
    x.textAlign = 'left'; x.textBaseline = 'alphabetic';
  }
  x.restore();
}
// Text in `max` width: shrinks to `min` px first, then ends with …
function _holFitText(x, txt, max, weight, size, min, fam) {
  let sz = size;
  x.font = `${weight} ${sz}px ${fam}`;
  while (x.measureText(txt).width > max && sz > min) { sz -= 2; x.font = `${weight} ${sz}px ${fam}`; }
  if (x.measureText(txt).width <= max) return txt;
  let s = txt;
  while (s.length > 1 && x.measureText(s + '…').width > max) s = s.slice(0, -1);
  return s.trim() + '…';
}

async function _holDrawShare(what) {
  const S = holSeason();
  if (!S) return null;
  const W = HOL_SH_W, H = HOL_SH_H;
  const c = document.createElement('canvas');
  c.width = W * HOL_SH_SCALE; c.height = H * HOL_SH_SCALE;
  const x = c.getContext('2d');
  x.scale(HOL_SH_SCALE, HOL_SH_SCALE);
  x.imageSmoothingQuality = 'high';
  const xmas = what === 'chart' || what === 'classics';
  const disp = '"Bricolage Grotesque", sans-serif', body = '"IBM Plex Sans", sans-serif';
  try { await Promise.all([document.fonts.load('800 96px "Bricolage Grotesque"'), document.fonts.load('700 40px "IBM Plex Sans"'), document.fonts.load('500 40px "IBM Plex Sans"')]); } catch (e) { }

  // What goes on it, and the covers (all at once)
  let rows = [], first = null;
  if (what === 'first') { first = holFirstSong(S.ny); if (!first) return null; }
  else { rows = _holShareRows(what).slice(0, 10); if (!rows.length) return null; }
  const covers = await Promise.all((first ? [first] : rows).map(_holCoverImg));

  // Background: the festive gradient, the #1's cover faint over it, snow / sparkles
  const g = x.createLinearGradient(0, 0, W, H);
  if (what === 'first') { g.addColorStop(0, '#fbb738'); g.addColorStop(0.55, '#e9444b'); g.addColorStop(1, '#643992'); }
  else if (xmas) { g.addColorStop(0, '#a3192a'); g.addColorStop(0.5, '#5c0d1a'); g.addColorStop(1, '#0f3a2a'); }
  else { g.addColorStop(0, '#3b2a07'); g.addColorStop(0.5, '#140f2b'); g.addColorStop(1, '#06070f'); }
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  if (covers[0]) {
    // a big, very faint copy of the #1's cover behind the top. It is drawn on
    // its own canvas and masked with a soft round fade, so it melts into the
    // background with no hard edge on any side.
    const im = covers[0], s = Math.min(im.width, im.height), D = 900 * HOL_SH_SCALE;
    const bc = document.createElement('canvas'); bc.width = bc.height = D;
    const bx = bc.getContext('2d');
    bx.drawImage(im, (im.width - s) / 2, (im.height - s) / 2, s, s, 0, 0, D, D);
    const m = bx.createRadialGradient(D / 2, D / 2, D * 0.12, D / 2, D / 2, D / 2);
    m.addColorStop(0, 'rgba(0,0,0,1)'); m.addColorStop(1, 'rgba(0,0,0,0)');
    bx.globalCompositeOperation = 'destination-in'; bx.fillStyle = m; bx.fillRect(0, 0, D, D);
    x.save(); x.globalAlpha = what === 'first' ? 0.14 : 0.2;
    x.drawImage(bc, W - 760, -160, 900, 900);
    x.restore();
  }
  for (let i = 0; i < 70; i++) {
    const px = (i * 157) % W, py = (i * 263) % (H - 200), r = 1.5 + (i % 4);
    x.globalAlpha = 0.12 + (i % 5) * 0.07;
    x.fillStyle = xmas || what === 'first' ? '#fff' : '#fbb738';
    x.beginPath(); x.arc(px, py, r, 0, Math.PI * 2); x.fill();
  }
  x.globalAlpha = 1;
  x.fillStyle = '#fff';
  x.shadowColor = 'rgba(0,0,0,0.35)'; x.shadowBlur = 12;   // keeps white text clear over covers

  if (first) {
    x.font = `700 34px ${body}`; x.fillText(t('hol_first_of', { y: S.ny }).toUpperCase(), 80, 130);
    _holDrawCover(x, covers[0], 80, 190, 440, 28, first, 0);
    x.font = `800 200px ${disp}`; x.fillText(first.time, 72, 840);
    x.fillText(_holFitText(x, first.title, W - 160, 800, 84, 48, disp), 80, 960);
    x.fillText(_holFitText(x, first.artist, W - 160, 500, 46, 30, body), 80, 1030);
    const past = holPastFirsts(S.ny).slice(0, 3);
    x.globalAlpha = 0.88;
    past.forEach((p, i) => x.fillText(_holFitText(x, `${p.year} · ${p.title} — ${p.artist}`, W - 160, 500, 32, 24, body), 80, 1110 + i * 50));
    x.globalAlpha = 1;
  } else {
    // Header
    x.font = `700 32px ${body}`;
    x.fillText(((xmas ? '🎄 ' : '🎆 ') + t(xmas ? 'hol_tile_title' : 'hol_ny')).toUpperCase(), 80, 112);
    x.fillText(_holFitText(x, _holName(what), W - 160, 800, 76, 48, disp), 80, 196);
    // #1: big cover, the number, title, artist, note
    const one = rows[0];
    _holDrawCover(x, covers[0], 80, 250, 300, 24, one, 0);
    const tx = 420, tw = W - tx - 80;
    x.fillStyle = xmas ? '#fff' : '#fbb738';
    x.font = `800 120px ${disp}`; x.fillText('#1', tx - 6, 370);
    x.fillStyle = '#fff';
    x.fillText(_holFitText(x, one.title, tw, 800, 54, 32, disp), tx, 446);
    x.globalAlpha = 0.85; x.fillText(_holFitText(x, one.artist, tw, 500, 34, 24, body), tx, 494);
    x.globalAlpha = 0.7; x.fillText(_holFitText(x, one.note, tw, 600, 28, 22, body), tx, 540);
    x.globalAlpha = 1;
    // #2 – #10
    // Rows shrink to fit, so a full Top 10 always stops above the logo
    // (9 rows at 72px used to run into it).
    const top = 600, gap = 8, bottom = H - 112;
    const rowH = Math.min(72, Math.floor((bottom - top) / Math.max(1, rows.length - 1)) - gap);
    const small = rowH < 68;
    x.shadowBlur = 0;
    rows.slice(1).forEach((tr, j) => {
      const i = j + 1, Y = top + j * (rowH + gap);
      x.fillStyle = 'rgba(0,0,0,0.24)'; _holRR(x, 70, Y, W - 140, rowH, 14); x.fill();
      x.fillStyle = xmas ? '#fff' : '#fbb738'; x.font = `800 ${small ? 34 : 38}px ${disp}`; x.textAlign = 'center';
      x.fillText(String(i + 1), 126, Y + rowH / 2 + 12); x.textAlign = 'left';
      _holDrawCover(x, covers[i], 170, Y + 8, rowH - 16, 10, tr, i);
      const nx = W - 96;
      x.font = `600 24px ${body}`; x.fillStyle = 'rgba(255,255,255,0.75)'; x.textAlign = 'right';
      const noteW = x.measureText(tr.note).width;
      x.fillText(tr.note, nx, Y + rowH / 2 + 8); x.textAlign = 'left';
      const lx = 182 + rowH, lw = nx - noteW - 30 - lx;
      x.fillStyle = '#fff'; x.fillText(_holFitText(x, tr.title, lw, 700, small ? 27 : 30, 20, body), lx, Y + Math.round(rowH * 0.45));
      x.fillStyle = 'rgba(255,255,255,0.72)'; x.fillText(_holFitText(x, tr.artist, lw, 500, small ? 20 : 22, 16, body), lx, Y + Math.round(rowH * 0.8));
    });
  }
  x.shadowBlur = 0;
  x.textAlign = 'center';
  if (typeof dcDrawBrand === 'function') dcDrawBrand(x, W / 2, H - 56, { size: 46, align: 'center', color: '#fff', accent: '#fbb738', light: false });
  return c;
}

// Share: the window, then the picture in it
let _holShareFile = null;
async function holShare(what) {
  const S = holSeason();
  if (!S) return;
  let el = document.getElementById('holShareBox');
  if (!el) {
    el = document.createElement('div');
    el.id = 'holShareBox';
    el.className = 'modal-overlay hol-sh';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.addEventListener('click', e => { if (e.target === el) holShareClose(); });
    document.body.appendChild(el);
  }
  _holShareFile = null;
  el.innerHTML = `<div class="dc-modal dc-frame hol-sh-box"><div class="dc-frame-head"><div class="dc-frame-titles"><h3 class="dc-frame-title">${esc(t('hol_share'))}</h3></div>` +
    `<button type="button" class="dc-btn dc-btn-plain dc-btn-icon dc-modal-close" onclick="holShareClose()" aria-label="${esc(t('hol_close'))}">✕</button></div>` +
    `<div class="dc-frame-body"><div class="hol-sh-pic" id="holSharePic"><p class="hol-sh-wait">${esc(t('hol_share_making'))}</p></div>` +
    `<div class="hol-sh-acts" id="holShareActs"></div></div></div>`;
  el.classList.add('open');
  const c = await _holDrawShare(what);
  if (!c || !el.classList.contains('open')) return;
  const blob = await new Promise(r => c.toBlob(r, 'image/png'));
  if (!blob) return;
  const name = 'dankcharts-' + what + '-' + (what === 'first' ? S.ny : S.y) + '.png';
  _holShareFile = new File([blob], name, { type: 'image/png' });
  const url = URL.createObjectURL(blob);
  document.getElementById('holSharePic').innerHTML = `<img src="${url}" alt="">`;
  const canShare = navigator.canShare && navigator.canShare({ files: [_holShareFile] });
  document.getElementById('holShareActs').innerHTML =
    (canShare ? `<button type="button" class="dc-btn dc-btn-main" onclick="holShareSend()">${esc(t('hol_share'))}</button>` : '') +
    `<a class="dc-btn ${canShare ? 'dc-btn-normal' : 'dc-btn-main'}" href="${url}" download="${esc(name)}" onclick="setTimeout(() => dcPlToast(t('hol_share_saved')), 300)">${esc(t('hol_download'))}</a>`;
}
// Share button: the phone's share sheet, straight from the tap
async function holShareSend() {
  if (!_holShareFile) return;
  try { await navigator.share({ files: [_holShareFile] }); } catch (e) { }
}
function holShareClose() {
  const el = document.getElementById('holShareBox');
  if (el) el.classList.remove('open');
}
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  const el = document.getElementById('holShareBox');
  if (el && el.classList.contains('open')) { e.stopPropagation(); holShareClose(); }
}, true);

// ─── THE COUNTDOWN SHOW ───────────────────────────────────────────────────
/* Full-screen show of the year's Top 10, #10 → #1, each place playing a 30-
   second sample (the same store lookup as the Top N Show and the awards,
   _ceremonyPreviewTakes — never YouTube). Normal: 8 s a place, #1 12 s,
   then "Happy New Year!". Midnight mode (Dec 31): it waits, then starts so
   that #1 is revealed at 00:00 exactly, with the confetti on #1. */
const HOL_STEP_MS = 8000, HOL_ONE_MS = 12000;
let _holShow = null;   // { top, idx, midnight, timer, tick, audio, mute }

function _holEl() {
  let el = document.getElementById('holShow');
  if (!el) {
    el = document.createElement('div');
    el.id = 'holShow';
    el.className = 'hol-show';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    document.body.appendChild(el);
    el.addEventListener('click', _holShowClick);
  }
  return el;
}
// The ms of the coming midnight
function _holMidnight() { const n = new Date(); return +new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1); }

function holShowOpen(midnight) {
  const S = holSeason();
  const top = S ? holTop10(S.y) : [];
  if (!top.length) return;
  holShowClose();
  // Unlock audio while we still have the tap (Safari): a silent sample
  const audio = new Audio();
  try { audio.src = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA='; audio.play().catch(() => {}); } catch (e) {}
  let mute = false;
  try { mute = localStorage.getItem('dc_hol_mute') === '1'; } catch (e) {}
  _holShow = { y: S.y, ny: S.ny, top, idx: top.length, midnight: !!midnight, timer: 0, tick: 0, audio, mute };
  const el = _holEl();
  el.classList.add('open');
  document.body.classList.add('hol-show-lock');
  if (midnight) {
    // Start so that the #1 screen begins at midnight
    const lead = (top.length - 1) * HOL_STEP_MS;
    const startAt = _holMidnight() - lead;
    if (Date.now() < startAt) { _holWait(startAt); return; }
    // Too late for the full show: the places left share the time that's left
    const left = _holMidnight() - Date.now();
    _holShow.step = Math.max(1500, Math.floor(left / Math.max(1, top.length - 1)));
  }
  _holScreen();
}

// Midnight mode, before it starts: a clock counting down to the start
function _holWait(startAt) {
  const el = _holEl();
  const draw = () => {
    if (!_holShow) return;
    const left = startAt - Date.now();
    if (left <= 0) { clearInterval(_holShow.tick); _holShow.tick = 0; _holScreen(); return; }
    const s = Math.ceil(left / 1000), hh = Math.floor(s / 3600), mm = Math.floor(s % 3600 / 60), ss = s % 60;
    const st = new Date(startAt);
    el.innerHTML = `<button type="button" class="hol-x" data-c="x" aria-label="${esc(t('hol_close'))}">✕</button>` +
      `<div class="hol-ar">${esc(t('hol_wait_title'))}</div>` +
      `<div class="hol-clock">${hh ? hh + ':' : ''}${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}</div>` +
      `<div class="hol-ar">${esc(t('hol_wait_sub', { time: String(st.getHours()).padStart(2, '0') + ':' + String(st.getMinutes()).padStart(2, '0') + ':' + String(st.getSeconds()).padStart(2, '0') }))}</div>` +
      `<div class="hol-ctl"><button type="button" class="hol-btn main" data-c="now">${esc(t('hol_wait_now'))}</button></div>`;
  };
  draw();
  _holShow.tick = setInterval(draw, 1000);
}

function _holScreen() {
  const sh = _holShow, el = _holEl();
  if (!sh) return;
  clearTimeout(sh.timer);
  if (sh.idx === 0) { _holFinale(); return; }
  const s = sh.top[sh.idx - 1], one = sh.idx === 1;
  const hny = one && sh.midnight;   // midnight mode: #1 lands at 00:00
  const clock = sh.midnight ? `<div class="hol-clk">⏰ ${esc(t('hol_timed'))}<b>${new Date().toTimeString().slice(0, 5)}</b></div>` : '';
  el.innerHTML = clock + (hny ? _holConfetti() : '') +
    `<button type="button" class="hol-x" data-c="x" aria-label="${esc(t('hol_close'))}">✕</button>` +
    `<button type="button" class="hol-mute" data-c="mute" aria-label="${esc(t('hol_mute'))}">${sh.mute ? '🔇' : '🔊'}</button>` +
    (hny ? `<div class="hol-hny">${esc(t('hol_hny'))}</div>` : `<div class="hol-ar">${esc(t('hol_show_kicker', { y: sh.y, n: sh.top.length }))}</div>`) +
    `<div class="hol-cover">${dcPlArtHtml(s, 'hol-show-art')}</div>` +
    `<div class="hol-num">#${sh.idx}</div><div class="hol-st">${esc(s.title)}</div><div class="hol-ar">${esc(s.artist)}</div>` +
    `<div class="hol-ctl"><button type="button" class="hol-btn" data-c="prev" ${sh.idx === sh.top.length ? 'disabled' : ''} aria-label="${esc(t('hol_prev'))}">◀</button>` +
    `<button type="button" class="hol-btn main" data-c="next">${esc(one ? (sh.midnight ? t('hol_end') : t('hol_to_midnight')) : t('hol_next'))} ▶</button></div>`;
  if (typeof dcPlLoadArt === 'function') dcPlLoadArt(el);
  _holMusic(s);
  const wait = one ? HOL_ONE_MS : (sh.step || HOL_STEP_MS);
  sh.timer = setTimeout(() => { sh.idx--; _holScreen(); }, wait);
}

function _holConfetti() {
  const cols = ['#e9444b', '#4da5eb', '#8252a4', '#fbb738', '#34d399', '#f6962c', '#ae3473', '#326a9f'];
  return '<div class="hol-conf" aria-hidden="true">' + Array.from({ length: 60 }, (_, i) =>
    `<i style="left:${(i * 17) % 100}%;background:${cols[i % 8]};animation-delay:${((i % 12) * 0.12).toFixed(2)}s"></i>`).join('') + '</div>';
}

function _holFinale() {
  const sh = _holShow, el = _holEl();
  el.innerHTML = _holConfetti() +
    `<button type="button" class="hol-x" data-c="x" aria-label="${esc(t('hol_close'))}">✕</button>` +
    `<div class="hol-hny">${esc(t('hol_hny'))}</div><div class="hol-st">${esc(t('hol_welcome', { ny: sh.ny }))}</div>` +
    `<div class="hol-ctl"><button type="button" class="hol-btn main" data-c="first">${esc(t('hol_see_first'))}</button>` +
    `<button type="button" class="hol-btn" data-c="again">${esc(t('hol_again'))}</button></div>`;
}

// The place's sample. A place without one keeps the last sample going.
async function _holMusic(s) {
  const sh = _holShow;
  if (!sh || sh.mute || typeof _ceremonyPreviewTakes !== 'function') return;
  const want = sh.idx;
  try {
    const takes = await _ceremonyPreviewTakes({ title: s.title, artist: s.artist, album: s.album || '' }, 'song');
    if (!_holShow || _holShow !== sh || sh.idx !== want || sh.mute) return;
    const url = takes && takes[0] && takes[0].url;
    if (!url) return;
    sh.audio.src = url;
    sh.audio.volume = 0.8;
    sh.audio.play().catch(() => {});
  } catch (e) { }
}

function _holShowClick(e) {
  const b = e.target.closest('button');
  const sh = _holShow;
  if (!b || !sh) return;
  const c = b.dataset.c;
  if (c === 'x') { holShowClose(); return; }
  if (c === 'mute') {
    sh.mute = !sh.mute;
    try { localStorage.setItem('dc_hol_mute', sh.mute ? '1' : '0'); } catch (er) {}
    if (sh.mute) sh.audio.pause(); else _holMusic(sh.top[sh.idx - 1]);
    b.textContent = sh.mute ? '🔇' : '🔊';
    return;
  }
  if (c === 'now') { clearInterval(sh.tick); sh.tick = 0; sh.midnight = false; _holScreen(); return; }
  if (c === 'next') { sh.idx--; _holScreen(); return; }
  if (c === 'prev') { sh.idx = Math.min(sh.top.length, sh.idx + 1); _holScreen(); return; }
  if (c === 'again') { sh.idx = sh.top.length; sh.midnight = false; sh.step = 0; _holScreen(); return; }
  if (c === 'first') { holShowClose(); holOpen('ny', 'first'); }
}

function holShowClose() {
  const sh = _holShow;
  if (sh) { clearTimeout(sh.timer); clearInterval(sh.tick); try { sh.audio.pause(); } catch (e) {} }
  _holShow = null;
  const el = document.getElementById('holShow');
  if (el) { el.classList.remove('open'); el.innerHTML = ''; }
  document.body.classList.remove('hol-show-lock');
}
document.addEventListener('keydown', e => {
  if (!_holShow) return;
  if (e.key === 'Escape') { e.stopPropagation(); holShowClose(); }
  else if (e.key === 'ArrowRight' && _holShow.idx > 0) { _holShow.idx--; _holScreen(); }
  else if (e.key === 'ArrowLeft' && _holShow.idx > 0 && _holShow.idx < _holShow.top.length) { _holShow.idx++; _holScreen(); }
}, true);

// ─── ADD / TAKE OUT SONGS BY HAND ─────────────────────────────────────────
/* ✕ on a Christmas row: an automatic song is remembered as taken out; one
   you added is simply un-added. Either way it can be put back from the
   picker's "Taken out by you" list (or the "added by you" tag). */
function holPickOut(sk, mode) {
  const ps = _holPickSets(mode);
  if (ps.add.has(sk)) ps.add.delete(sk); else ps.out.add(sk);
  _holPicksSave(_holPicks());
  _holRedraw();
  dcPlToast(t('hol_out_toast'));
}
// The "added by you" tag: undo the add
function holPickUndo(sk, mode) {
  _holPickSets(mode || _holPickMode).add.delete(sk);
  _holPicksSave(_holPicks());
  _holRedraw();
  if (document.getElementById('holPick')?.classList.contains('open')) _holPickRender();
}
// ＋ in the picker
function holPickAdd(sk) {
  const ps = _holPickSets(_holPickMode), D = _holData();
  ps.out.delete(sk);
  if (!(_holPickMode === 'ny' ? D.nyAuto : D.auto).has(sk)) ps.add.add(sk);
  _holPicksSave(_holPicks());
  _holPickRender();
  _holRedraw();
}
// ↩ Put back (a song you took out)
function holPickBack(sk) {
  _holPickSets(_holPickMode).out.delete(sk);
  _holPicksSave(_holPicks());
  _holPickRender();
  _holRedraw();
}

/* The picker: every song played this season (Nov 1 – Jan 6), most played
   first, that isn't counted as a Christmas song yet, with a search box;
   then the ones you took out. A site window (.modal-overlay / .dc-modal),
   not a festive one. */
let _holPickQ = '', _holPickSongs = null, _holPickMode = 'xmas';   // 'xmas' or 'ny' (New Year songs)
function _holPickData() {
  const S = holSeason();
  const by = new Map();
  for (const p of allPlays) {
    const td = tzDateOf(p), m = td.getMonth(), yr = td.getFullYear();
    const sy = m === 10 || m === 11 ? yr : (m === 0 && td.getDate() <= 6) ? yr - 1 : null;
    if (sy !== S.y) continue;
    const sk = songKey(p);
    const e = by.get(sk);
    if (e) e.n++; else by.set(sk, { k: sk, title: p.title, artist: p.artist, album: p.album || '', n: 1 });
  }
  return [...by.values()].sort((a, b) => b.n - a.n);
}
function holPickOpen(mode) {
  if (!holSeason()) return;
  _holPickMode = mode === 'ny' ? 'ny' : 'xmas';
  const ny = _holPickMode === 'ny';
  let el = document.getElementById('holPick');
  if (!el) {
    el = document.createElement('div');
    el.id = 'holPick';
    el.className = 'modal-overlay hol-pk';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-labelledby', 'holPickTitle');
    el.addEventListener('click', e => { if (e.target === el) holPickClose(); });
    document.body.appendChild(el);
  }
  _holPickQ = '';
  _holPickSongs = _holPickData();
  el.innerHTML = `<div class="dc-modal dc-frame hol-pk-box">` +
    `<div class="dc-frame-head"><span class="hol-pk-ico" aria-hidden="true">${ny ? '🎆' : '🎄'}</span><div class="dc-frame-titles">` +
    `<h3 class="dc-frame-title" id="holPickTitle">${esc(t(ny ? 'hol_pick_title_ny' : 'hol_pick_title'))}</h3><p class="dc-frame-sub">${esc(t('hol_pick_sub'))}</p></div>` +
    `<button type="button" class="dc-btn dc-btn-plain dc-btn-icon dc-modal-close" onclick="holPickClose()" aria-label="${esc(t('hol_close'))}">✕</button></div>` +
    `<div class="dc-frame-body"><label class="hol-pk-search"><input type="search" class="dc-input" id="holPickQ" placeholder="${esc(t('hol_pick_search'))}" aria-label="${esc(t('hol_pick_search'))}"></label>` +
    `<div class="hol-pk-body" id="holPickBody"></div></div></div>`;
  el.querySelector('#holPickQ').addEventListener('input', e => { _holPickQ = e.target.value; _holPickRender(); });
  _holPickRender();
  el.classList.add('open');
  setTimeout(() => el.querySelector('#holPickQ')?.focus(), 50);
}
const HOL_PICK_SHOW = 60;   // rows shown at once (search to find the rest)
function _holPickRender() {
  const body = document.getElementById('holPickBody');
  if (!body || !_holPickSongs) return;
  const D = _holData(), ps = _holPickSets(_holPickMode), auto = _holPickMode === 'ny' ? D.nyAuto : D.auto;
  const pk = { a: ps.add, r: ps.out };
  const q = _holPickQ.trim().toLowerCase();
  const fits = s => !q || s.title.toLowerCase().includes(q) || s.artist.toLowerCase().includes(q);
  const kj = k => esc(JSON.stringify(k));
  // Songs not counted (or added just now, so the ✓ stays where it was tapped)
  const list = _holPickSongs.filter(s => fits(s) && !(auto.has(s.k) && !pk.r.has(s.k)) && !pk.r.has(s.k));
  const row = (s, btn) => `<div class="hol-pk-row">${dcPlArtHtml(s, 'hol-pk-art')}<div class="hol-tx"><div class="hol-pk-t">${esc(s.title)}</div>` +
    `<div class="hol-pk-a">${esc(s.artist)} · ${esc(tCount('plays', s.n))}</div></div>${btn}</div>`;
  let html = list.length
    ? list.slice(0, HOL_PICK_SHOW).map(s => row(s, pk.a.has(s.k)
        ? `<button type="button" class="dc-btn dc-btn-sm hol-pk-on" onclick="holPickUndo(${kj(s.k)})" aria-pressed="true">✓ ${esc(t('hol_pick_added'))}</button>`
        : `<button type="button" class="dc-btn dc-btn-normal dc-btn-sm" onclick="holPickAdd(${kj(s.k)})">＋ ${esc(t('hol_pick_add'))}</button>`)).join('') +
      (list.length > HOL_PICK_SHOW ? `<p class="hol-pk-note">${esc(t('hol_pick_more', { n: (list.length - HOL_PICK_SHOW).toLocaleString() }))}</p>` : '')
    : `<p class="hol-pk-note">${esc(t(q ? 'hol_pick_none_q' : 'hol_pick_none'))}</p>`;
  // Taken out by you (any season), with ↩ Put back
  const outs = [...pk.r].map(k => _holPickSongs.find(s => s.k === k) || (() => { const [ti, ar] = k.split('|||'); return { k, title: ti, artist: ar, n: 0 }; })()).filter(fits);
  if (outs.length) {
    html += `<h4 class="hol-pk-h">${esc(t('hol_pick_out'))}</h4>` + outs.map(s => row(s,
      `<button type="button" class="dc-btn dc-btn-normal dc-btn-sm" onclick="holPickBack(${kj(s.k)})">↩ ${esc(t('hol_pick_back'))}</button>`)).join('');
  }
  body.innerHTML = html;
  if (typeof dcPlLoadArt === 'function') dcPlLoadArt(body);
}
function holPickClose() {
  const el = document.getElementById('holPick');
  if (el) el.classList.remove('open');
}
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  const el = document.getElementById('holPick');
  if (el && el.classList.contains('open')) { e.stopPropagation(); holPickClose(); }
}, true);

// ─── TOP BAR BUTTON ───────────────────────────────────────────────────────
/* #holTbBtn (index.html) shows in the season: 🎄 Holidays, then 🎆 New Year
   from Dec 26. Called after every data load (app.js finalizeLoad) and on a
   language change. */
function holRefresh() {
  const b = document.getElementById('holTbBtn');
  if (!b) return;
  const S = _holOn() ? holSeason() : null;
  const was = !b.hidden;
  b.hidden = !S;
  // The top bar measures itself again when the button comes or goes, so the
  // tabs drop to their tighter look instead of running into each other
  if (was !== !!S && typeof dcFitTopbar === 'function') requestAnimationFrame(() => dcFitTopbar());
  holBannerRender(S);
  if (!S) return;
  const ny = S.tab === 'ny';
  b.classList.toggle('is-ny', ny);
  b.querySelector('.hol-tb-ico').textContent = ny ? '🎆' : '🎄';
  const lbl = t(ny ? 'hol_ny' : 'hol_tb');
  b.querySelector('.hol-tb-lbl').textContent = lbl;
  b.title = t('hol_tb_tip');
  b.setAttribute('aria-label', t('hol_tb_tip'));
  if (typeof dcFitTopbar === 'function') requestAnimationFrame(() => dcFitTopbar());   // the label's width may have changed
}
try { new MutationObserver(() => holRefresh()).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] }); } catch (e) {}

// ─── CHARTS BANNER ────────────────────────────────────────────────────────
/* A festive banner on the chart tabs (#holSeason, under the soundtrack one)
   that takes people to the card on Playlists. Christmas until Dec 25, then
   New Year. Closing it with × hides that side for this season on this
   device, so the New Year one still comes after the Christmas one. */
const _holBanKey = S => 'dc_hol_ban_' + S.y + '_' + S.tab;
function holBannerRender(S) {
  const box = document.getElementById('holSeason');
  if (!box) return;
  let off = false;
  if (S) { try { off = localStorage.getItem(_holBanKey(S)) === '1'; } catch (e) {} }
  if (!S || off) { box.hidden = true; box.innerHTML = ''; return; }
  const ny = S.tab === 'ny';
  const title = ny ? t(S.jan ? 'hol_title_hny' : 'hol_title_ny', { y: S.y, ny: S.ny })
    : t(S.m === 11 && S.d === 24 ? 'hol_title_eve' : S.m === 11 && S.d === 25 ? 'hol_title_xmas_day' : 'hol_title_xmas', { y: S.y });
  // the big 🎄 / 🎆 is already there, so a title ending in an emoji drops it
  const clean = title.replace(/\s*[\p{Extended_Pictographic}\uFE0F\u200D]+\s*$/u, '');
  box.innerHTML = `<div class="sf-ban hol-ban${ny ? ' is-ny' : ''}">${ny ? _holSpark() : _holSnow()}` +
    `<span class="hol-ban-ico" aria-hidden="true">${ny ? '🎆' : '🎄'}</span>` +
    `<div class="sf-ban-txt"><small>${esc(t('hol_tile_title'))}</small><strong>${esc(clean)}</strong>` +
    `<span>${esc(t(ny ? 'hol_ban_sub_ny' : 'hol_ban_sub_xmas'))}</span></div>` +
    `<button type="button" class="sf-ban-go" onclick="holOpen()">${esc(t('hol_ban_go'))}</button>` +
    `<button type="button" class="sf-ban-x" onclick="holBannerHide()" aria-label="${esc(t('sf_ban_hide'))}" title="${esc(t('sf_ban_hide'))}">×</button></div>`;
  box.hidden = false;
}
function holBannerHide() {
  const S = holSeason();
  if (S) { try { localStorage.setItem(_holBanKey(S), '1'); } catch (e) {} }
  holBannerRender(S);
}

// ─── STATS → OVERVIEW TILE ────────────────────────────────────────────────
// One "Holiday season" tile under the Overview's four tiles (stats.js)
function holStatsTileHtml() {
  if (!_holOn()) return '';
  const S = holSeason();
  let n = 0, top = null;
  try { n = holSeasonPlays(S.y); top = holChristmasChart(S.y)[0] || null; } catch (e) { return ''; }
  if (!n) return '';
  const ny = S.tab === 'ny';
  return `<button type="button" class="hol-tile ${ny ? 'is-ny' : ''}" onclick="holOpen()">${ny ? _holSpark() : _holSnow()}` +
    `<span class="hol-tile-big" aria-hidden="true">${ny ? '🎆' : '🎄'}</span>` +
    `<span><b>${esc(t('hol_tile_title'))}</b><small>${esc(t('hol_tile_plays', { n: n.toLocaleString() }))}` +
    (top ? ' · ' + esc(t('hol_tile_top', { title: top.title, n: top.n.toLocaleString() })) : '') + `</small></span>` +
    `<span class="hol-tile-go">${esc(t('hol_open'))} →</span></button>`;
}

// ─── NOTIFICATIONS ────────────────────────────────────────────────────────
/* Called from notifications.js ntWatch (signed in, own library). Each one is
   told once per season across the user's devices (notifyState.hol), and only
   on its own days, so nothing is back-filled:
     hol_xmas   Dec 1–23   your Christmas chart is here (needs a chart)
     hol_eve    Dec 24–25  your Christmas Classics (needs 3+)
     hol_ny     Dec 31     your countdown is ready (needs a Top 10)
     hol_first  Jan 1–6    your first song of the new year (once played) */
async function holWatch() {
  const S = holSeason();
  if (!S || typeof dcUpdateNotifyState !== 'function' || typeof dcNotify !== 'function') return;
  const todo = [];
  if (S.m === 11 && S.d <= 23) { const top = holChristmasChart(S.y)[0]; if (top) todo.push({ id: 'x', key: S.y, n: { kind: 'hol_xmas', title: top.title, artist: top.artist, link: { tab: 'holiday', h: 'xmas', s: 'chart' } } }); }
  if (S.m === 11 && (S.d === 24 || S.d === 25)) { const n = holClassics(S.y).songs.length; if (n >= 3) todo.push({ id: 'e', key: S.y, n: { kind: 'hol_eve', n, link: { tab: 'holiday', h: 'xmas', s: 'classics' } } }); }
  if (S.eve && holTop10(S.y).length) todo.push({ id: 'n', key: S.y, n: { kind: 'hol_ny', y: S.y, link: { tab: 'holiday', h: 'ny', s: 'count' } } });
  if (S.jan) { const f = holFirstSong(S.ny); if (f) todo.push({ id: 'f', key: S.ny, n: { kind: 'hol_first', y: S.ny, title: f.title, artist: f.artist, link: { tab: 'holiday', h: 'ny', s: 'first' } } }); }
  for (const it of todo) {
    const tell = await dcUpdateNotifyState(cur => {
      const hol = Object.assign({}, cur.hol || {});
      if (hol[it.id] && hol[it.id] >= it.key) return { state: null, out: false };
      hol[it.id] = it.key;
      return { state: Object.assign({}, cur, { hol }), out: true };
    });
    if (tell === true) dcNotify(it.n);
  }
}
