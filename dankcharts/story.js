/* ═══════════════════════════════════════════════════════════════════════
   PLAY YOUR SOUNDTRACK — the Your Soundtrack story as a film (2026-11-30)
   Plan: PLAY-YEAR-PLAN.md (Part E adopted). Prototype the user approved:
   https://claude.ai/artifact/9DfJwcphBDyrTiJAiXP6vH (Part E section).

   The period on screen in Your Soundtrack (a year, a month or All-Time) is
   told as the soundtrack of a film starring the user: a studio intro, a
   title card, then every screen is a numbered track (opening theme, main
   theme, starring, the cast, scene by scene …), then the soundtrack album
   and the closing credits.

   How it is built:
     sfBuildData()      every number, read from the period's plays
                        (stGetPeriodPlays — works the same for Last.fm,
                        Google Sheets and uploaded files)
     sfBuildSlides(D)   the tracks; each has draw(g, t) that paints one frame
                        at time t (seconds) on a canvas in a 1080 × 1920
                        design space. The player draws them every frame; the
                        stills and the video (later steps) call the same
                        draw, so what you see is what gets shared.
     sfOpen() / sfClose()  the full-screen player (stStoryOpen in app.js
                        calls sfOpen; the Soundtrack button is unchanged)
   Pictures come from the same lookup the share cards use
   (_igFetchArtWithFallback) and are inlined as data URLs, so the canvas
   never taints. Until a picture arrives a coloured tile with initials
   stands in.
   ═══════════════════════════════════════════════════════════════════════ */
(function () {
  const W = 1080, H = 1920;
  const F = {
    d: "'Bricolage Grotesque', 'IBM Plex Sans', system-ui, sans-serif",
    s: "'IBM Plex Sans', system-ui, sans-serif",
    m: "'JetBrains Mono', ui-monospace, monospace",
  };
  const reduced = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  let RM = reduced();
  // LITE = the in-app player on a phone (or any screen that can't keep up):
  // blurred drop shadows are skipped. A blur on every album cover, every
  // frame, was the main reason the story crawled on phones (2026-12-01).
  // Only the player turns it on, around its own draw; the video stays full.
  let LITE = false;
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const eo = x => 1 - Math.pow(1 - x, 3);
  const eb = x => { const c = 1.6; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); }; // a small overshoot
  // ap = how far an element's entrance is (0..1): starts at time a, takes d seconds
  const ap = (t, a, d = 0.5) => RM ? 1 : eo(clamp((t - a) / d));
  const apb = (t, a, d = 0.55) => RM ? 1 : (t <= a ? 0 : t >= a + d ? 1 : eb((t - a) / d));
  const loc = () => (typeof currentLang !== 'undefined' ? currentLang : 'en');
  const fmt = n => Math.round(n).toLocaleString(loc());
  let sfPlaqueCv = null;   // side canvas for the plaques screen's moving collage (masked, then drawn in)
  const hash = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const DAY = 86400000;

  /* ── The user's name (Settings → display name) ───────────────────── */
  function sfName() {
    try { return (localStorage.getItem('dc_display_name') || '').trim().slice(0, 40); } catch (e) { return ''; }
  }

  /* ── Southern hemisphere? (seasons swap) — read from the time zone ── */
  function sfSouth() {
    let tz = '';
    try { tz = (localStorage.getItem('dc_timezone') || '') || Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
    return /^(Australia\/|Antarctica\/|Pacific\/(Auckland|Chatham|Fiji|Tongatapu|Apia)|Africa\/(Johannesburg|Maputo|Harare|Lusaka|Windhoek|Gaborone|Maseru|Mbabane|Luanda|Lubumbashi|Blantyre)|America\/(Sao_Paulo|Argentina|Buenos_Aires|Santiago|Montevideo|Asuncion|La_Paz|Lima|Bahia|Recife|Fortaleza|Belem|Maceio|Cuiaba|Campo_Grande|Porto_Velho|Manaus|Rio_Branco|Araguaina|Noronha|Punta_Arenas)|Indian\/(Mauritius|Reunion|Antananarivo))/.test(tz);
  }

  /* ════════════════════════════════════════════════════════════════════
     DATA — everything the tracks show, from the period's plays
     ════════════════════════════════════════════════════════════════════ */
  const artistsOf = p => (p.artists && p.artists.length) ? p.artists : splitArtists(p.artist);
  const dayIdx = d => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / DAY);
  const cap = s => s ? s.charAt(0).toLocaleUpperCase(loc()) + s.slice(1) : s;   // "outubro foi…" → "Outubro foi…"
  const monthLong = m => { try { return new Date(2000, m, 1).toLocaleDateString(loc(), { month: 'long' }); } catch (e) { return t(ST_MONTH_KEYS[m]); } };
  const monthShort = m => t(ST_MONTH_KEYS[m]).slice(0, 3);
  const dateLong = d => { try { return cap(d.toLocaleDateString(loc(), { weekday: 'short', day: 'numeric', month: 'short' })); } catch (e) { return d.toDateString(); } };
  const dateShort = d => { try { return d.toLocaleDateString(loc(), { day: 'numeric', month: 'short' }); } catch (e) { return d.toDateString(); } };
  const dateYear = d => { try { return d.toLocaleDateString(loc(), { day: 'numeric', month: 'short', year: 'numeric' }); } catch (e) { return d.toDateString(); } };
  const hourLabel = h => { try { return new Date(2000, 0, 1, h).toLocaleTimeString(loc(), { hour: 'numeric', minute: '2-digit' }); } catch (e) { return h + ':00'; } };
  // a song title without "(feat. …)" / " - Remastered" tails, for the film title
  const cleanTitle = s => String(s || '').replace(/\s*[\(\[].*?[\)\]]\s*/g, ' ').replace(/\s+-\s+.*$/, '').trim() || String(s || '');

  function topSongOf(list) {
    const m = new Map();
    for (const p of list) { const k = songKey(p); const e = m.get(k); if (e) e.n++; else m.set(k, { title: p.title, artist: p.artist, album: p.album || '', n: 1 }); }
    let best = null; for (const e of m.values()) if (!best || e.n > best.n) best = e;
    return best;
  }
  function topArtistOf(list) {
    const m = new Map();
    for (const p of list) for (const a of artistsOf(p)) m.set(a, (m.get(a) || 0) + 1);
    let best = null, n = 0; for (const [a, c] of m) if (c > n) { best = a; n = c; }
    return best ? [best, n] : null;
  }

  // Weekly and daily soundtracks (2026-12-02, the user's ask: slideshow only).
  // SFP = { kind: 'week' | 'day', start: 'YYYY-MM-DD' } while one is open
  // (sfOpenWeek from the weekly chart, sfOpenDay from the Daily tab's Recap
  // and the Soundtrack page); null = the Soundtrack page's own period.
  let SFP = null;
  const ymd = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, m - 1, d); };
  // a date kept as its local parts [y, m, d, h, min] and back (D.raw, see sfWords)
  const dk = d => [d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes()];
  const kd = a => new Date(a[0], a[1], a[2], a[3] || 0, a[4] || 0);
  // short hour ("6 PM") for the hour-by-hour rows and bars of a day
  const hourShort = h => { try { return new Date(2000, 0, 1, h).toLocaleTimeString(loc(), { hour: 'numeric' }); } catch (e) { return h + 'h'; } };
  const weekdayShort = d => { try { return cap(d.toLocaleDateString(loc(), { weekday: 'short' }).replace('.', '')); } catch (e) { return String(d.getDay()); } };
  const weekdayLong = d => { try { return cap(d.toLocaleDateString(loc(), { weekday: 'long' })); } catch (e) { return String(d.getDay()); } };
  // A chart week's key (YYYY-MM-DD of its first day) n weeks before rs
  const wkKeyBack = (rs, n) => localDateStr(new Date(rs.getFullYear(), rs.getMonth(), rs.getDate() - 7 * n));
  const dayMonth = d => { try { return d.toLocaleDateString(loc(), { day: 'numeric', month: 'short' }).replace('.', ''); } catch (e) { return (d.getMonth() + 1) + '/' + d.getDate(); } };

  // The week as a chart show: this week's song / artist / album charts with how
  // each one moved since last week, the climber, the debut, who left, and the
  // week's plays next to the 7 weeks before it. Reads _crFull('week') — the
  // same full-history run the Weekly chart tab ranks from — so nothing here
  // can disagree with the chart. null when the run has nothing for the week.
  function sfWeekChart(rs) {
    if (typeof _crFull !== 'function') return null;
    const full = _crFull('week'), wk = SFP.start, pwk = wkKeyBack(rs, 1);
    if (!full || !full.periodMap || !full.periodMap[wk]) return null;
    // the album chart shows albums proper; singles / EPs split off into their
    // own charts stay out, as on the Albums chart (and the soundtrack's top albums)
    const sep = new Set(typeof separatedTypes === 'function' ? separatedTypes() : []);
    const albumOk = d => !sep.size || !sep.has(albumBucketOf(d._album, d._artist));
    const chart = (type, keep) => {
      const list = []; let dropped = 0, lastTop = null;
      const src = full.result[type] || {};
      for (const k in src) {
        const d = src[k], E = d.entries;
        if (keep && !keep(d)) continue;
        // the last entry up to this week (entries run oldest → newest)
        let i = E.length - 1; while (i >= 0 && E[i].periodKey > wk) i--;
        if (i < 0) continue;
        const e = E[i], p = i > 0 ? E[i - 1] : null;
        // last week's #1, whether it is still on the chart or not
        const pe = e.periodKey === pwk ? e : (p && p.periodKey === pwk ? p : null);
        if (pe && pe.rank === 1) lastTop = { k, name: d._title || d._album || k, artist: d._artist || '' };
        if (e.periodKey !== wk) { if (e.periodKey === pwk) dropped++; continue; }   // on last week, gone this week
        // the move: places up (+) / down (-) / 'new' (first week ever) / 're' (back after a gap)
        const mv = !p ? 'new' : p.periodKey === pwk ? p.rank - e.rank : 're';
        let wks1 = 0, peak = e.rank; for (let j = 0; j <= i; j++) { if (E[j].rank === 1) wks1++; if (E[j].rank < peak) peak = E[j].rank; }
        // its last 6 chart weeks (null = not on the chart that week), oldest first
        const byWk = new Map(E.slice(Math.max(0, i - 6), i + 1).map(x => [x.periodKey, x.rank]));
        const run = [5, 4, 3, 2, 1, 0].map(n => byWk.get(wkKeyBack(rs, n)) || null);
        list.push({ k, rank: e.rank, plays: e.plays, mv, last: typeof mv === 'number' ? p.rank : null, lastPlays: typeof mv === 'number' ? p.plays : 0,
          woc: i + 1, wks1, peak, run, title: d._title || d._album || k, artist: d._artist || '', album: '' });
      }
      list.sort((a, b) => a.rank - b.rank);
      return { list, dropped, lastTop };
    };
    const S = chart('songs'), A = chart('artists'), B = chart('albums', albumOk);
    if (!S.list.length) return null;
    // the climber: the biggest jump of 2+ places anywhere on the chart (ties: the higher one)
    // (#1 is left out of both: the #1 screen already tells its story)
    const climber = S.list.filter(x => x.rank > 1 && typeof x.mv === 'number' && x.mv >= 2).sort((a, b) => b.mv - a.mv || a.rank - b.rank)[0] || null;
    const news = S.list.filter(x => x.mv === 'new'), res = S.list.filter(x => x.mv === 're');
    // the debut: the highest brand-new song; with none, the highest one back after a gap
    const debut = news.find(x => x.rank > 1) || res.find(x => x.rank > 1) || null;

    // plays per chart week: this week and the 7 before it
    const tot = new Map();
    for (const k in full.periodMap) { let n = 0; const sm = full.periodMap[k].songs; for (const s in sm) n += sm[s].count; tot.set(k, n); }
    const trend = [7, 6, 5, 4, 3, 2, 1, 0].map(n => { const k = wkKeyBack(rs, n); return { k, lab: dayMonth(ymd(k)), v: tot.get(k) || 0 }; });   // k: sfWords redoes lab
    const cur = trend[7].v, prev = trend[6].v;
    const before = trend.slice(3, 7).map(x => x.v), avg4 = before.reduce((a, b) => a + b, 0) / 4;
    // weeks in a row with more plays than the week before, ending this week
    let upRun = 0; for (let j = 7; j > 0 && trend[j].v > trend[j - 1].v && trend[j - 1].v > 0; j--) upRun++;
    let rank = 1; for (const n of tot.values()) if (n > cur) rank++;
    return {
      songs: S.list, top10: S.list.slice(0, 10), no1: S.list[0], lastNo1: S.lastTop, dropped: S.dropped,
      climber, debut, newCount: news.length, reCount: res.length,
      artists: A.list.slice(0, 5), artistNo1: A.list[0] || null, lastArtistNo1: A.lastTop,
      albums: B.list.slice(0, 5),
      trend, plays: cur, prevPlays: prev,
      pct: prev > 0 ? Math.round((cur / prev - 1) * 100) : null,
      avgPct: avg4 > 0 ? Math.round((cur / avg4 - 1) * 100) : null,
      upRun, rank, weeks: tot.size,
    };
  }
  // The week's chart order (2026-12-02, the user's ask: with ties the weekly
  // slideshow's lists didn't follow the chart). Songs, artists and albums on the
  // same plays are put in the order the Weekly chart tab gives them, with the
  // chart's own tie rules (rankSortWithStatus): on last week's chart first, then
  // back after a gap, then brand new; then last week's place; then whoever got
  // to that count first. Status and last week's place come from the run's
  // entries, not from flags left on the shared tallies (other passes rewrite
  // those). Returns cmp(type, keyA, keyB): <0 / >0, or null when the run has no
  // tally for a key (the caller falls back to plays). null without a run.
  function sfWeekOrder(rs) {
    if (typeof _crFull !== 'function' || typeof rankSortWithStatus !== 'function') return null;
    const full = _crFull('week'), wk = SFP.start, pwk = wkKeyBack(rs, 1);
    const pm = full && full.periodMap && full.periodMap[wk];
    if (!pm) return null;
    const cache = {};
    const infoOf = type => {
      if (cache[type]) return cache[type];
      const tally = pm[type] || {}, run = full.result[type] || {}, info = new Map();
      for (const k in tally) {
        let chartStatus = 2, prevRank = Infinity;   // 2 = never charted before
        const d = run[k];
        if (d) for (const e of d.entries) {        // entries run oldest → newest
          if (e.periodKey >= wk) break;
          chartStatus = 1;                         // charted before (back after a gap)
          if (e.periodKey === pwk) { chartStatus = 0; prevRank = e.rank; }   // on last week's chart
        }
        info.set(k, { count: tally[k].count, chartStatus, prevRank, firstAchieved: tally[k].firstAchieved });
      }
      return (cache[type] = info);
    };
    return (type, a, b) => {
      const I = infoOf(type), x = I.get(a), y = I.get(b);
      return x && y ? rankSortWithStatus(x, y) : null;
    };
  }
  // where a period's chosen film title is kept (this device)
  const sfTitleKey = D => 'dc_sf_title_' + D.id + '_' + (D.id === 'all' ? 'all' : D.id === 'year' ? stYear : D.id === 'month' ? stYear + '-' + stMonth : SFP ? SFP.start : '');
  function sfBuildData() {
    const per = SFP ? SFP.kind : stPeriodType === 'alltime' ? 'all' : stPeriodType;   // year | month | all | week | day
    // week / day: the range [rs, re) in local (time-zone) days
    const short = per === 'week' || per === 'day';
    const rs = short ? ymd(SFP.start) : null;
    const re = short ? new Date(rs.getFullYear(), rs.getMonth(), rs.getDate() + (per === 'week' ? 7 : 1)) : null;
    const inRange = d => d >= rs && d < re;
    // "so far": the current year opened in December stops at 30 November —
    // December is still being played, so it stays out of the film (2026-12-01)
    let soFar = false;
    try { const n = tzNow(); soFar = per === 'year' && stYear === n.getFullYear() && n.getMonth() === 11; } catch (e) {}
    const inCut = d => !soFar || d.getMonth() < 11;
    // December–November (2026-12-02, the user's ask: the switch under "Play
    // your … so far", stDecNovOn in app.js): the so-far film starts on
    // 1 December of last year, the stretch Spotify's and the other apps'
    // year in review cover. Last December's months count as scene -1.
    const decNov = soFar && typeof stDecNovOn === 'function' && stDecNovOn();
    // is d inside "year Y" the way this film counts it (Y = stYear, or the year before for the sequel)
    const inYr = (d, Y) => decNov ? (d.getFullYear() === Y && d.getMonth() < 11) || (d.getFullYear() === Y - 1 && d.getMonth() === 11)
      : d.getFullYear() === Y && inCut(d);
    const plays = (short ? allPlays.filter(p => inRange(tzDateOf(p)))
      : decNov ? allPlays.filter(p => inYr(tzDateOf(p), stYear))
      : stGetPeriodPlays().filter(p => inCut(tzDateOf(p)))).sort((a, b) => a.date - b.date);
    if (!plays.length) return null;
    const D = { soFar, id: per, plays: plays.length, name: sfName() };
    // the facts every word is made from (sfWords): the label, inP and the
    // other words below are filled in there, in the language that is on
    // (dn: the film runs December–November)
    const R = D.raw = { per, rs: short ? SFP.start : null, y: stYear, m: stMonth, dn: decNov ? 1 : 0 };
    const td = plays.map(p => tzDateOf(p));

    // counts
    const songMap = new Map(), artMap = new Map();
    plays.forEach(p => {
      const k = songKey(p); const e = songMap.get(k);
      if (e) e.n++; else songMap.set(k, { title: p.title, artist: p.artist, album: p.album || '', n: 1 });
      for (const a of artistsOf(p)) artMap.set(a, (artMap.get(a) || 0) + 1);
    });
    D.songs = songMap.size; D.artists = artMap.size;
    D.minutes = Math.round(plays.length * 3.5);   // no song lengths in plays: ~3.5 min a play, shown as "about"
    // a week ranks like its Weekly chart: ties go by the chart's own rules
    // (sfWeekOrder), so every list here shows the chart's positions; other
    // periods keep most plays first
    let wkOrder = null;
    if (per === 'week') { try { wkOrder = sfWeekOrder(rs); } catch (e) { wkOrder = null; } }
    const rankBy = (type, ka, kb, na, nb) => {
      if (nb !== na) return nb - na;
      const c = wkOrder ? wkOrder(type, ka, kb) : null;
      return c == null ? 0 : c;
    };
    D.topArtists = [...artMap].sort((a, b) => rankBy('artists', a[0], b[0], a[1], b[1])).slice(0, 5);
    const songsRanked = [...songMap].sort((a, b) => rankBy('songs', a[0], b[0], a[1].n, b[1].n)).map(e => e[1]);
    D.topSongs = songsRanked.slice(0, 5).map(s => [s.title, s.artist, s.n, s.album]);
    // every song of the period, most played first — the "Your top songs"
    // screen makes a Top 50 / 100 / 200 / any-number playlist from it
    D.allSongs = songsRanked;
    // the soundtrack album's tracklist: your 12 most-played songs (2026-12-01; the
    // month-by-month themes already have their own track)
    D.albumTracks = songsRanked.slice(0, 12).map(s => [s.title, s.artist, s.album]);

    // albums, counted the way the albums chart does (roll-up, separated types left out)
    try {
      const roll = rollupOn(RU_PERIOD), albumMap = {};
      // (the key rides along so a week can break ties the chart's way)
      for (const p of plays) tallyAlbumPlay(albumMap, p, roll, k => { const i = k.lastIndexOf('|||'); return { key: k, album: k.slice(0, i), artist: k.slice(i + 3), count: 0 }; });
      // same rule as stRenderTopCharts: hidden releases and separated singles / EPs stay out
      const sep = new Set(separatedTypes());
      const ranked = Object.values(albumMap).filter(e => { const b = albumBucketOf(e.album, e.artist); return b !== HIDDEN_BUCKET && !sep.has(b); })
        .sort((a, b) => rankBy('albums', a.key, b.key, a.count, b.count));
      D.topAlbums = ranked.slice(0, 5).map(e => [e.album, e.artist, e.count]);
      D.wall = ranked.slice(0, 40).map(e => [e.album, e.artist]);   // the cover's wall of albums
    } catch (e) { D.topAlbums = []; D.wall = []; }

    // opening theme: the first play of the period
    D.first = { song: plays[0].title, artist: plays[0].artist, album: plays[0].album || '' };
    R.first = dk(td[0]);

    // scene by scene: one theme per month (year) / week (month) / year (All-Time)
    const groups = new Map();
    plays.forEach((p, i) => {
      const d = td[i];
      // (December–November: last December is -1, so it comes first)
      const g = per === 'year' ? (decNov && d.getFullYear() < stYear ? -1 : d.getMonth()) : per === 'month' ? Math.floor((d.getDate() - 1) / 7)
        : per === 'week' ? dayIdx(d) - dayIdx(rs) : per === 'day' ? Math.floor(d.getHours() / 3) : d.getFullYear();
      (groups.get(g) || groups.set(g, []).get(g)).push(p);
    });
    // (the first item of each scene, its label, is filled in by sfWords)
    const gKeys = [...groups.keys()].sort((a, b) => a - b);
    R.gk = gKeys;
    R.decNov = !!decNov;   // the moments line starts in December then
    R.sk = per === 'all' && gKeys.length > 15 ? gKeys.slice(-15) : gKeys;
    D.scenes = R.sk.map(g => {
      const s = topSongOf(groups.get(g));
      return ['', s.title, s.artist, s.album, groups.get(g).length];
    });

    // loudest stretch: plays per month / week / year (labels and title: sfWords)
    const vals = gKeys.map(g => groups.get(g).length);
    const pk = vals.indexOf(Math.max(...vals));
    D.bars = { labels: [], values: vals, peak: pk, title: '' };

    // the season theme (year: the busiest season; month: weekends; All-Time: every summer)
    if (per === 'year' || per === 'all') {
      const south = sfSouth();
      const seasonOf = m => { const n = [11, 0, 1].includes(m) ? 'winter' : [2, 3, 4].includes(m) ? 'spring' : [5, 6, 7].includes(m) ? 'summer' : 'autumn';
        return south ? { winter: 'summer', summer: 'winter', spring: 'autumn', autumn: 'spring' }[n] : n; };
      const by = {}; plays.forEach((p, i) => { const s = seasonOf(td[i].getMonth()); (by[s] || (by[s] = [])).push(p); });
      let name = per === 'all' ? 'summer' : null;
      if (!name || !by[name]) name = Object.keys(by).sort((a, b) => by[b].length - by[a].length)[0];
      const s = topSongOf(by[name]);
      R.season = name;   // name / when: sfWords
      D.season = { song: s.title, artist: s.artist, plays: s.n };
      // 2026-12-03: every season gets its own slide with its top song,
      // in the order they come in the year (south: summer first). The
      // busiest one is still D.season (the single-slide fallback).
      const four = [0, 2, 5, 8].map(seasonOf).filter(k => by[k]).map(k => {
        const x = topSongOf(by[k]); return { k, song: x.title, artist: x.artist, plays: x.n, top: k === name };
      });
      if (four.length >= 2) D.season.four = four;
    } else if (per === 'day') {
      D.season = null;
    } else {
      const wk = plays.filter((p, i) => { const g = td[i].getDay(); return g === 0 || g === 6; });
      const s = wk.length ? topSongOf(wk) : null;
      R.season = 'weekend';
      D.season = s ? { song: s.title, artist: s.artist, plays: s.n } : null;
    }

    // listening clock + the after-hours score (10 pm – 3 am)
    D.clock = new Array(24).fill(0); td.forEach(d => D.clock[d.getHours()]++);
    R.ph = D.clock.indexOf(Math.max(...D.clock));   // D.clockPeak: sfWords
    const night = plays.filter((p, i) => { const h = td[i].getHours(); return h >= 22 || h < 3; });
    const ns = night.length >= 5 ? topSongOf(night) : null;
    D.night = ns ? { song: ns.title, artist: ns.artist } : null;
    if (D.night) R.nh = [22, 23, 0, 1, 2].sort((a, b) => D.clock[b] - D.clock[a])[0];   // D.night.hour: sfWords
    const nightShare = night.length / plays.length;
    const morningShare = plays.filter((p, i) => { const h = td[i].getHours(); return h >= 5 && h < 10; }).length / plays.length;

    // the busiest day
    const dayCount = new Map();
    td.forEach((d, i) => { const k = dayIdx(d); const e = dayCount.get(k); if (e) { e.n++; e.list.push(plays[i]); } else dayCount.set(k, { n: 1, d, list: [plays[i]] }); });
    let peak = null; for (const e of dayCount.values()) if (!peak || e.n > peak.n) peak = e;
    D.days = dayCount.size;
    const pTop = topSongOf(peak.list);
    const first = dayIdx(td[0]), last = dayIdx(td[td.length - 1]);
    const span = per === 'year' ? [dayIdx(decNov ? new Date(stYear - 1, 11, 1) : new Date(stYear, 0, 1)),Math.min(last, dayIdx(new Date(stYear, soFar ? 10 : 11, soFar ? 30 : 31)))]
      : per === 'month' ? [dayIdx(new Date(stYear, stMonth - 1, 1)), dayIdx(new Date(stYear, stMonth, 0))]
      : per === 'week' ? [dayIdx(rs), dayIdx(rs) + 6] : [first, last];
    const nDays = span[1] - span[0] + 1, bins = Math.min(365, nDays), cells = new Array(bins).fill(0);
    for (const [k, e] of dayCount) { const b = Math.min(bins - 1, Math.floor((k - span[0]) / nDays * bins)); if (b >= 0) cells[b] = Math.max(cells[b], e.n); }
    R.peak = dk(peak.d);   // D.peak.date: sfWords
    D.peak = per === 'day' ? null   // one day: no "the day you couldn't stop"
      : { plays: peak.n, what: pTop.title, whatArtist: pTop.artist, whatPlays: pTop.n, cells, idx: Math.min(bins - 1, Math.floor((dayIdx(peak.d) - span[0]) / nDays * bins)) };

    // discoveries: artists whose first play ever falls in the period
    const fs = stGetFirstSeenArtists();
    const inPer = d => { const z = tzDate(d); return per === 'all' || (short ? inRange(z) : decNov ? inYr(z, stYear) : (z.getFullYear() === stYear && (per === 'year' || z.getMonth() + 1 === stMonth))); };
    const fresh = [...artMap].filter(([a]) => fs[a] && inPer(fs[a])).sort((a, b) => b[1] - a[1]);
    // (D.disc.since: sfWords, from R.since)
    if (fresh.length && per !== 'all') { D.disc = { count: fresh.length, best: fresh[0][0], plays: fresh[0][1] }; R.since = dk(tzDate(fs[fresh[0][0]])); }
    else if (per === 'all' && fresh.length) { D.disc = { count: fresh.length, best: D.topArtists[0][0], plays: D.topArtists[0][1] }; R.since = dk(tzDate(fs[D.topArtists[0][0]] || plays[0].date)); }
    else D.disc = null;

    // loyalty: the artist found in the most months (year) / years (All-Time)
    D.loyal = null;
    if ((per === 'year' || per === 'all') && gKeys.length >= 3) {
      const pres = new Map();
      for (const g of gKeys) for (const a of new Set(groups.get(g).flatMap(artistsOf))) { if (artMap.get(a) >= 5) (pres.get(a) || pres.set(a, new Set()).get(a)).add(g); }
      let best = null; for (const [a, set] of pres) if (!best || set.size > best[1].size || (set.size === best[1].size && artMap.get(a) > artMap.get(best[0]))) best = [a, set];
      if (best && best[1].size >= Math.min(6, gKeys.length)) {
        D.loyal = { artist: best[0], n: best[1].size, of: gKeys.length, unit: per === 'year' ? 'month' : 'year',
          labels: [], on: gKeys.map(g => best[1].has(g)) };   // labels: sfWords
        // 2026-12-03, the "Always there" redo: plays and the top song of this
        // artist in each month (year), the busiest one, how long they've been
        // around, and who nearly made it
        try {
          const A = best[0], mine = p => artistsOf(p).includes(A);
          const per1 = gKeys.map(g => groups.get(g).filter(mine));
          D.loyal.counts = per1.map(l => l.length);
          D.loyal.songs = per1.map(l => { if (!l.length) return null; const x = topSongOf(l); return [x.title, x.artist]; });
          const pk = D.loyal.counts.indexOf(Math.max(...D.loyal.counts));
          D.loyal.peakI = pk; D.loyal.peakN = D.loyal.counts[pk];
          R.lpg = gKeys[pk];   // D.loyal.peakLab: sfWords
          // months in a row with them, back past this year (year only)
          if (per === 'year') {
            const ms = new Set(); for (const p of allPlays) if (mine(p)) { const d = tzDateOf(p); ms.add(d.getFullYear() * 12 + d.getMonth()); }
            const lastG = gKeys[gKeys.length - 1];
            let idx = (lastG < 0 ? stYear - 1 : stYear) * 12 + (lastG < 0 ? 11 : lastG), run = 0;
            while (ms.has(idx)) { run++; idx--; }
            if (run > D.loyal.n) D.loyal.run = run;
          }
          const f = fs[A]; if (f) { const fy = tzDate(f).getFullYear(); if (per === 'all' || fy < stYear) D.loyal.since = fy; }
          // the runner-up: most months after them (then most plays)
          let second = null; for (const [a, set] of pres) if (a !== A && (!second || set.size > second[1].size || (set.size === second[1].size && artMap.get(a) > artMap.get(second[0])))) second = [a, set];
          if (second && second[1].size >= Math.max(2, D.loyal.n - 3)) D.loyal.almost = [second[0], second[1].size];
        } catch (e) {}
      }
    }

    // the scene you replayed: longest run of days in a row for one song / artist
    const runOf = days => { const a = [...days].sort((x, y) => x - y); let bestN = 1, cur = 1; for (let i = 1; i < a.length; i++) { cur = a[i] === a[i - 1] + 1 ? cur + 1 : 1; if (cur > bestN) bestN = cur; } return bestN; };
    const songDays = new Map(), artDays = new Map();
    const topSongKeys = new Set([...songMap].sort((a, b) => b[1].n - a[1].n).slice(0, 40).map(e => e[0]));
    const topArtKeys = new Set([...artMap].sort((a, b) => b[1] - a[1]).slice(0, 40).map(e => e[0]));
    plays.forEach((p, i) => {
      const di = dayIdx(td[i]), sk = songKey(p);
      if (topSongKeys.has(sk)) (songDays.get(sk) || songDays.set(sk, new Set()).get(sk)).add(di);
      for (const a of artistsOf(p)) if (topArtKeys.has(a)) (artDays.get(a) || artDays.set(a, new Set()).get(a)).add(di);
    });
    let bs = null; for (const [k, set] of songDays) { const n = runOf(set); if (!bs || n > bs.n) bs = { k, n }; }
    let ba = null; for (const [k, set] of artDays) { const n = runOf(set); if (!ba || n > ba.n) ba = { k, n }; }
    const bsSong = bs && songMap.get(bs.k);
    D.streak = bs && bs.n >= 2 ? { song: bsSong.title, artist: bsSong.artist, songDays: bs.n, days: ba ? ba.n : 0, dayArtist: ba ? ba.k : '' } : null;
    // 2026-12-03, the streak slide redo: when the run was, the plays in it,
    // whether it's still going (or the day it broke), and where it ranks
    // among every song streak you've ever had
    if (D.streak) {
      try {
        const days = [...songDays.get(bs.k)].sort((x, y) => x - y);
        let st = days[0], best0 = days[0], bestN = 1, cur = 1;
        for (let i = 1; i < days.length; i++) { if (days[i] === days[i - 1] + 1) cur++; else { cur = 1; st = days[i]; } if (cur > bestN) { bestN = cur; best0 = st; } }
        const a0 = best0, a1 = best0 + bestN - 1;
        D.streak.runPlays = plays.filter((p, i) => songKey(p) === bs.k && dayIdx(td[i]) >= a0 && dayIdx(td[i]) <= a1).length;
        // every song's days, all history: the full run (it can reach past
        // the period) and every other streak, for the rank
        const allDays = new Map();
        for (const p of allPlays) { const k = songKey(p); (allDays.get(k) || allDays.set(k, new Set()).get(k)).add(dayIdx(tzDateOf(p))); }
        const mineD = allDays.get(bs.k) || new Set();
        let f0 = a0, f1 = a1; while (mineD.has(f0 - 1)) f0--; while (mineD.has(f1 + 1)) f1++;
        const full = f1 - f0 + 1, today = dayIdx(tzNow());
        let longer = 0;
        for (const set of allDays.values()) {
          if (set.size <= full) continue;
          const ds = [...set].sort((x, y) => x - y); let c = 1;
          for (let i = 1; i < ds.length; i++) { c = ds[i] === ds[i - 1] + 1 ? c + 1 : 1; if (c === full + 1) longer++; }
        }
        D.streak.rank = longer + 1;
        D.streak.going = f1 >= today - 1;   // played today or yesterday: not broken yet
        const fromIdx = i => { const d = new Date(i * DAY); return [d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()]; };
        R.stA = fromIdx(a0); R.stB = fromIdx(a1); R.stX = D.streak.going ? null : fromIdx(f1 + 1);   // words: sfWords
        D.streak.cal = bestN;
      } catch (e) {}
    }

    // #1 on the user's own weekly chart (year / month; needs the chart history)
    D.no1 = null;
    if ((per === 'year' || per === 'month') && typeof stNo1Reigns === 'function') {
      // December–November: the weeks whose middle day falls in the film's months
      let reigns = []; try { reigns = decNov ? stNo1Reigns('songs', 'week', d => inYr(d, stYear)) : stNo1Reigns('songs', 'week'); } catch (e) {}
      // so far: drop the December weeks (a week goes by its middle day, like stNo1Reigns)
      if (soFar && !decNov) reigns = reigns.map(r => ({ ...r, weeks: r.weeks.filter(w => { const d = new Date(w + 'T00:00:00'); d.setDate(d.getDate() + 3); return inCut(d); }) })).filter(r => r.weeks.length);
      if (reigns.length) {
        const best = reigns.slice().sort((a, b) => b.weeks.length - a.weeks.length)[0];
        const weeks = [...new Set(reigns.flatMap(r => r.weeks))].sort();
        const owner = {}; reigns.forEach(r => r.weeks.forEach(w => { owner[w] = r.k; }));
        D.no1 = { song: best.name, artist: best.artist, n: best.weeks.length, count: new Set(reigns.map(r => r.k)).size,
          cells: weeks.map(w => ({ mine: owner[w] === best.k, k: owner[w] })) };
      }
    }

    // the sequel: the same stretch one period earlier
    D.compare = null;
    // (last period's plays + "was this artist new then?": the role slide's
    // "In 2025 you were a …" line, 2026-12-03)
    let prevPlays = null, inPrev = null;
    if (per === 'week') {
      // last week, the same seven days one week earlier
      const ps = new Date(rs.getFullYear(), rs.getMonth(), rs.getDate() - 7);
      const prev = allPlays.filter(p => { const d = tzDateOf(p); return d >= ps && d < rs; });
      if (prev.length >= 10) {
        const prevTop = topArtistOf(prev);
        D.compare = { pct: Math.round((plays.length / prev.length - 1) * 100), prevPlays: prev.length,
          prev: '', prevTop: prevTop ? prevTop[0] : '', same: prevTop && prevTop[0] === D.topArtists[0][0] };   // prev: sfWords
      }
    } else if (per === 'day') {
      // your usual day: the days you played music in the 30 days before (like the old Daily recap)
      const ps = new Date(rs.getFullYear(), rs.getMonth(), rs.getDate() - 30);
      const prev = allPlays.filter(p => { const d = tzDateOf(p); return d >= ps && d < rs; });
      const nd = new Set(prev.map(p => dayIdx(tzDateOf(p)))).size;
      if (nd >= 3) {
        const avg = Math.max(1, Math.round(prev.length / nd));
        D.compare = { pct: Math.round((plays.length / avg - 1) * 100), prevPlays: avg, prev: '', prevTop: '', same: false };
      }
    } else if (per !== 'all') {
      const py = per === 'year' ? stYear - 1 : (stMonth === 1 ? stYear - 1 : stYear), pm = per === 'year' ? 0 : (stMonth === 1 ? 12 : stMonth - 1);
      // so far: compare with the same January–November stretch of last year
      // (December–November: the December–November before)
      const prev = allPlays.filter(p => { const d = tzDateOf(p); return decNov ? inYr(d, py) : d.getFullYear() === py && (per === 'year' || d.getMonth() + 1 === pm) && inCut(d); });
      if (prev.length >= 20) {
        const prevTop = topArtistOf(prev);
        prevPlays = prev; inPrev = d => decNov || per === 'year' ? inYr(d, py) : d.getFullYear() === py && d.getMonth() + 1 === pm;
        R.pm = pm;
        D.compare = { pct: Math.round((plays.length / prev.length - 1) * 100), prevPlays: prev.length,
          prev: '', prevTop: prevTop ? prevTop[0] : '', same: prevTop && prevTop[0] === D.topArtists[0][0] };
      }
    }


    // key scenes + plaques: one walk of the whole library in time order —
    // play-count milestones (yours and each artist's) and the songs whose
    // running total crossed a certification line inside the period
    try {
      const chron = allPlays.slice().sort((a, b) => a.date - b.date);
      const OVER = [1000, 5000, 10000, 25000, 50000, 75000, 100000, 150000, 200000, 250000, 300000, 400000, 500000];
      const ART = new Set([100, 250, 500, 1000, 2000, 3000, 5000, 10000]);
      const cfg = (typeof CERT !== 'undefined' && CERT.song) || { gold: 50, plat: 100, diamond: 200 };
      const over = [], art = [], certs = []; let total = 0, oi = 0;
      const ac = new Map(), sc = new Map();
      for (const p of chron) {
        total++;
        const d = tzDateOf(p), ip = short ? inRange(d) : decNov ? inYr(d, stYear) : (per === 'all' || (d.getFullYear() === stYear && (per === 'year' || d.getMonth() + 1 === stMonth))) && inCut(d);
        while (oi < OVER.length && total >= OVER[oi]) { if (ip) over.push({ n: OVER[oi], d, a: '', s: p.title, sa: p.artist }); oi++; }
        for (const a of artistsOf(p)) { const c = (ac.get(a) || 0) + 1; ac.set(a, c); if (ip && ART.has(c)) art.push({ n: c, d, a, s: p.title, sa: p.artist }); }
        const k = songKey(p), c = (sc.get(k) || 0) + 1; sc.set(k, c);
        if (ip) {
          const tier = c === cfg.gold ? 'gold' : c === cfg.plat ? 'plat' : (c >= cfg.diamond && c % cfg.diamond === 0) ? 'diamond' : null;
          if (tier) certs.push({ tier, mult: tier === 'diamond' ? c / cfg.diamond : 1, song: p.title, artist: p.artist, d });
        }
      }
      // the biggest milestones: your largest overall one + the three largest artist ones, in date order
      const pick = [...over.slice(-1), ...art.sort((x, y) => y.n - x.n).slice(0, 3)].sort((x, y) => x.d - y.d);
      // date / text: sfWords, from R.miles
      // (song / songArtist: the play that hit the number, 2026-12-03)
      D.miles = pick.length >= 2 ? pick.map(m => ({ date: '', text: '', a: m.a, song: m.s, songArtist: m.sa })) : null;
      R.miles = D.miles ? pick.map(m => ({ n: m.n, d: dk(m.d) })) : null;
      if (certs.length) {
        const w = x => x.tier === 'diamond' ? 2 + x.mult : x.tier === 'plat' ? 2 : 1;
        const best = certs.slice().sort((x, y) => w(y) - w(x) || y.d - x.d)[0];
        D.certs = { gold: certs.filter(x => x.tier === 'gold').length, plat: certs.filter(x => x.tier === 'plat').length,
          diamond: certs.filter(x => x.tier === 'diamond').length, best: best.song, artist: best.artist, tier: best.tier,
          level: '', mult: best.mult,   // level: sfWords
          // every song certified in the period, once, at its highest level — the
          // moving collage at the bottom of the plaques screen
          list: (() => { const m = new Map(); for (const x of certs) { const k = (x.song + '|' + x.artist).toLowerCase(), o = m.get(k); if (!o || w(x) > w(o)) m.set(k, x); }
            return [...m.values()].sort((x, y) => w(y) - w(x)).slice(0, 40).map(x => [x.song, x.artist, x.tier]); })() };
      } else D.certs = null;
    } catch (e) { D.miles = null; D.certs = null; }

    // critics' pick: the best-scored album (your own ratings) played in the period
    D.rating = null;
    if (typeof ratingAlbumScore === 'function' && typeof albumKeyOf === 'function') {
      const akeys = new Map();
      plays.forEach(p => { if (p.album && p.album !== '—') { const k = albumKeyOf(p); akeys.set(k, (akeys.get(k) || 0) + 1); } });
      let best = null;
      for (const [k, n] of akeys) {
        let r = null; try { r = ratingAlbumScore(k); } catch (e) {}
        if (r && r.score != null && (!best || r.score > best.score || (r.score === best.score && n > best.n))) best = { k, score: r.score, n };
      }
      if (best) { const i = best.k.lastIndexOf('|||'); D.rating = { album: best.k.slice(0, i), artist: best.k.slice(i + 3), score: best.score }; }
      // 2026-12-03 redo: only albums rated in this period (any rating of the
      // album or one of its songs, by its history or last-change time; All-
      // Time: any), ties at the top ranked by plays, the winner's place on
      // the all-time album chart, the day you rated it, and — one winner —
      // its songs with your rating for each
      try {
        const H = typeof rfHist === 'function';
        const ratedAt = k => {
          const ts = [];
          if (H) { try { rfHist('album', k).forEach(p => p.t && ts.push(p.t)); } catch (e) {} }
          const ae = _ratings.albums[k]; if (ae && ae.ts) ts.push(ae.ts);
          for (const tr of ratingAlbumTrackKeys(k)) { const se = _ratings.songs[tr.key]; if (se && se.ts && ratingSongScore(tr.key) != null) ts.push(se.ts); }
          // the latest rating that falls in the period (0: none)
          return ts.filter(x => per === 'all' || inPer(new Date(x))).reduce((a, b) => Math.max(a, b), 0);
        };
        const cands = [];
        for (const [k, n] of akeys) {
          let r = null; try { r = ratingAlbumScore(k); } catch (e) {}
          if (!r || r.score == null) continue;
          const at = ratedAt(k); if (!at) continue;
          cands.push({ k, n, score: r.score, at });
        }
        cands.sort((a, b) => b.score - a.score || b.n - a.n);
        if (!cands.length) D.rating = null;
        else {
          const top = cands[0], split = k => { const i = k.lastIndexOf('|||'); return [k.slice(0, i), k.slice(i + 3)]; };
          const [al, ar] = split(top.k);
          const ties = cands.filter(c => c.score === top.score).slice(0, 5);
          // the all-time album chart, counted like that chart (running totals)
          let rank = 0;
          try {
            const roll = rollupOn(RU_TOTAL), m = {};
            for (const p of allPlays) tallyAlbumPlay(m, p, roll, k => ({ key: k, count: 0 }), true);
            const sep = new Set(separatedTypes());
            const list = Object.values(m).filter(e => { const [a1, a2] = split(e.key); const b = albumBucketOf(a1, a2); return b !== HIDDEN_BUCKET && !sep.has(b); }).sort((a, b) => b.count - a.count);
            rank = list.findIndex(e => e.key === top.k) + 1;
          } catch (e) {}
          D.rating = { album: al, artist: ar, score: top.score, plays: top.n, rank, v2: true,
            ties: ties.length > 1 ? ties.map(c => { const [a1, a2] = split(c.k); return [a1, a2, c.n]; }) : null,
            tracks: ties.length > 1 ? null : ratingAlbumTrackKeys(top.k).map(tr => [tr.title, ratingSongScore(tr.key)]).filter(x => x[1] != null).sort((a, b) => b[1] - a[1]).slice(0, 8) };
          R.ratedAt = dk(new Date(top.at));   // D.rating.line: sfWords
        }
      } catch (e) {}
    }

    // award winners: what Your Soundtrack's award chapter found for this period
    const gf = typeof _stFacts !== 'undefined' && _stFacts.grammys;
    // 2026-12-01: the awards track counts real-life wins only; your own My
    // Grammys picks get their own track, once that year's ballot is finished
    // Awards are for the year's soundtrack only (2026-12-02, the user's ask):
    // never in a month, week or day
    D.awards = per === 'year' && gf && gf.real && gf.real.n ? { n: gf.real.n, list: gf.real.list || [] } : null;
    D.myAwards = per === 'year' && gf && gf.mine && gf.mine.n ? { n: gf.mine.n, list: gf.mine.list || [] } : null;

    // genres: the song's genre through the app's shared genre flow (sheet / picks /
    // MusicBrainz / Last.fm …), counted over up to 3,000 of the period's plays
    D.genres = null;
    if (typeof _awardsSongTags === 'function') {
      const step = Math.max(1, Math.floor(plays.length / 3000)), tally = new Map(), shown = new Map(); let seen = 0, tagged = 0;
      for (let i = 0; i < plays.length; i += step) {
        seen++;
        let tags; try { tags = _awardsSongTags(plays[i]); } catch (e) {}
        if (!tags || !tags.length) continue;
        tagged++;
        const g = String(tags[0]), k = g.toLowerCase();
        tally.set(k, (tally.get(k) || 0) + 1); if (!shown.has(k)) shown.set(k, g);
      }
      if (tagged >= 20 && tagged / seen >= 0.3) {
        const top = [...tally].sort((a, b) => b[1] - a[1]).slice(0, 5);
        D.genres = top.map(([k, n]) => [cap(shown.get(k)), Math.max(1, Math.round(n / tagged * 100))]);
      }
      // ask for the missing genres in the background, for the next time
      if (typeof genreLookupArtists === 'function') { try { genreLookupArtists(D.topArtists.map(r => r[0])); } catch (e) {} }
    }

    // Highlights of a week / day (2026-12-02): what the Daily tab's old Recap
    // showed and the slideshow didn't — songs played for the first time ever,
    // and where it ranks among all your days (weeks), biggest first
    D.highs = null;
    if (short) {
      try {
        const songFirst = new Map();
        for (const p of allPlays) { const k = songKey(p), d = tzDateOf(p); const f = songFirst.get(k); if (!f || d < f) songFirst.set(k, d); }
        let newSongs = 0; for (const [k, d] of songFirst) if (inRange(d)) newSongs++;
        const unitOf = d => per === 'week' ? playWeekKey(d) : dayIdx(d);
        const tally = new Map(); for (const p of allPlays) { const u = unitOf(per === 'week' ? p.date : tzDateOf(p)); tally.set(u, (tally.get(u) || 0) + 1); }
        let rank = 1; for (const n of tally.values()) if (n > plays.length) rank++;
        D.highs = { newSongs, rank, total: tally.size };
      } catch (e) { D.highs = null; }
    }

    // A week told like a chart show (2026-12-02, the user's ask: the weekly
    // soundtrack was the year's slideshow in miniature). It reads the app's own
    // weekly chart, so every position and ▲▼ / NEW / RE matches the Weekly
    // chart tab, and lines the week up against the weeks before it.
    D.wk = null;
    if (per === 'week') { try { D.wk = sfWeekChart(rs); } catch (e) { D.wk = null; } }
    // the run keeps title + artist only: each song's album comes from this
    // week's plays (same song key), for the music lookups
    if (D.wk) D.wk.songs.forEach(x => { const s = songMap.get(x.k); if (s) x.album = s.album; });

    // who you were: time-of-day trait + listening kind → role, film genre and title
    const time = nightShare > 0.22 ? 'night' : morningShare > 0.25 ? 'morning' : 'day';
    const topShare = D.topArtists[0][1] / plays.length;
    const ta0 = () => D.topArtists[0][0];
    const discShare = fresh.length / Math.max(1, artMap.size);
    const kind = (D.loyal && D.loyal.n === D.loyal.of) || topShare > 0.09 ? 'loyal' : per !== 'all' && discShare > 0.3 ? 'explorer' : (D.streak && D.streak.songDays >= 5) ? 'replay' : 'mixer';
    R.time = time; R.kind = kind;   // D.role: sfWords
    // 2026-12-03: the facts behind the type, as numbers (sfWords words them)
    const hourShare = (T, f) => T.filter(d => f(d.getHours())).length / Math.max(1, T.length);
    const band = { night: h => h >= 22 || h < 3, morning: h => h >= 5 && h < 10, day: h => h >= 10 && h < 22 };
    R.role = { tp: Math.round(hourShare(td, band[time]) * 100), top: ta0(), tsh: Math.round(topShare * 100),
      every: D.loyal && D.loyal.n === D.loyal.of && topShare <= 0.09 ? D.loyal.artist : '', unit: per === 'all' ? 'year' : 'month',
      fresh: D.disc ? D.disc.count : 0, artists: artMap.size, streak: D.streak ? [D.streak.song, D.streak.songDays] : null,
      // loyal to a few but new artists everywhere: "…but curious" — one story, not two
      curious: kind === 'loyal' && per !== 'all' && discShare > 0.3 };
    // last year's (last month's) type, by the same rules
    if (prevPlays && (per === 'year' || per === 'month')) {
      try {
        const pt = prevPlays.map(p => tzDateOf(p)), n = prevPlays.length;
        const pTime = hourShare(pt, band.night) > 0.22 ? 'night' : hourShare(pt, band.morning) > 0.25 ? 'morning' : 'day';
        const am = new Map(); prevPlays.forEach(p => { for (const a of artistsOf(p)) am.set(a, (am.get(a) || 0) + 1); });
        const pTop = Math.max(0, ...am.values()) / n;
        // in every month of last year (≥ 5 plays), like D.loyal
        let everyMonth = false;
        if (per === 'year') {
          const months = new Set(pt.map(d => d.getMonth())), pres = new Map();
          prevPlays.forEach((p, i) => { for (const a of artistsOf(p)) if (am.get(a) >= 5) (pres.get(a) || pres.set(a, new Set()).get(a)).add(pt[i].getMonth()); });
          everyMonth = months.size >= 3 && [...pres.values()].some(s => s.size === months.size);
        }
        const pFresh = [...am.keys()].filter(a => fs[a] && inPrev(tzDate(fs[a]))).length / Math.max(1, am.size);
        // a song on repeat: 5+ days in a row (top 40 songs, like D.streak)
        const sm = new Map(); prevPlays.forEach((p, i) => { const k = songKey(p); (sm.get(k) || sm.set(k, []).get(k)).push(dayIdx(pt[i])); });
        const top40 = [...sm].sort((a, b) => b[1].length - a[1].length).slice(0, 40);
        const pRun = Math.max(0, ...top40.map(([, d]) => runOf(new Set(d))));
        const pKind = everyMonth || pTop > 0.09 ? 'loyal' : pFresh > 0.3 ? 'explorer' : pRun >= 5 ? 'replay' : 'mixer';
        R.role.prev = pTime + '_' + pKind;
      } catch (e) {}
    }
    sfWords(D);   // every word, including D.titles (the name chips)
    let pick = null; try { pick = JSON.parse(localStorage.getItem(sfTitleKey(D)) || 'null'); } catch (e) {}
    D.titleKind = pick && (pick.k === 'custom' ? pick.text : D.titles.some(x => x.k === pick.k)) ? pick.k : D.titles[0].k;
    D.titleCustom = pick && pick.k === 'custom' ? String(pick.text || '').slice(0, 60) : '';
    D.film.title = filmTitle(D);
    return D;
  }

  /* ── The words, in the language that is on (2026-12-02) ──────────────
     sfBuildData keeps the facts (D.raw: the period, the dates as local
     [y, m, d, h, min], the month / week / hour numbers, which season, which
     kind of listener) and this turns them into words. It runs when the data
     is built and again in a shared link's viewer, on opening and on every
     language switch — a link made in Spanish used to stay in Spanish for a
     friend reading in English, because the copy carried the maker's words.
     A link saved before this has no D.raw and keeps its words as they were
     (its maker can refresh it with Update link). Dates are kept as their
     local parts, not a timestamp: the copy is read in the friend's time zone
     and must still say the day the maker played it. */
  function sfWords(D) {
    const R = D.raw; if (!R) return D;
    const per = R.per, y = R.y, m = R.m, rs = R.rs ? ymd(R.rs) : null;
    const dayOf = g => new Date(rs.getFullYear(), rs.getMonth(), rs.getDate() + g);
    D.label = per === 'week' ? t('sf_lbl_week', { d: dateYear(rs) })
      : per === 'day' ? (() => { try { return cap(rs.toLocaleDateString(loc(), { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })); } catch (e) { return R.rs; } })()
      : per === 'month' ? cap(monthLong(m - 1)) + ' ' + y : per === 'year' ? String(y) : t('st_period_alltime');
    D.inP = per === 'all' ? t('sf_in_all') : per === 'month' ? t('sf_in_month') : per === 'week' ? t('sf_in_week') : per === 'day' ? t('sf_in_day') : t('sf_in_year', { y });
    const f = kd(R.first);
    D.first.date = per === 'all' ? dateYear(f) : per === 'day' ? (() => { try { return f.toLocaleTimeString(loc(), { hour: 'numeric', minute: '2-digit' }); } catch (e) { return hourLabel(f.getHours()); } })() : dateLong(f);
    // scenes and the loudest stretch
    const lab = g => per === 'year' ? monthShort((g + 12) % 12) : per === 'month' ? t('sf_week_short', { n: g + 1 })
      : per === 'week' ? weekdayShort(dayOf(g)) : per === 'day' ? hourShort(g * 3) : String(g);
    D.scenes.forEach((s, i) => { s[0] = lab(R.sk[i]); });
    const gk = R.gk, top = gk[D.bars.peak];
    D.bars.labels = gk.map(g => per === 'year' ? monthShort((g + 12) % 12).slice(0, 1) : per === 'month' ? t('sf_week_short', { n: g + 1 })
      : per === 'week' ? weekdayShort(dayOf(g)).slice(0, 3) : per === 'day' ? hourShort(g * 3) : String(g).slice(2));
    D.bars.title = cap(per === 'year' ? t('sf_loud_month', { m: monthLong((top + 12) % 12) }) : per === 'month' ? t('sf_loud_week', { n: top + 1 })
      : per === 'week' ? t('sf_loud_day', { d: weekdayLong(dayOf(top)) })
      : per === 'day' ? t('sf_loud_hours', { h: hourShort(top * 3) }) : t('sf_loud_year', { y: top }));
    if (D.season && R.season) {
      const k = R.season + (per === 'all' && R.season !== 'weekend' ? '_all' : '');
      D.season.name = t('sf_season_' + k); D.season.when = t('sf_when_' + k);
    }
    D.clockPeak = hourLabel(R.ph);
    if (D.night) D.night.hour = hourLabel(R.nh);
    if (D.peak) D.peak.date = per === 'all' ? dateYear(kd(R.peak)) : dateLong(kd(R.peak));
    if (D.disc && R.since) D.disc.since = per === 'all' ? dateYear(kd(R.since)) : dateShort(kd(R.since));
    if (D.loyal) D.loyal.labels = gk.map(g => per === 'year' ? monthShort((g + 12) % 12).slice(0, 1) : String(g).slice(2));
    if (D.streak && R.stA) {
      D.streak.span = t('sf_replay_span', { a: dateShort(kd(R.stA)), b: dateShort(kd(R.stB)) });
      D.streak.status = R.stX ? t('sf_replay_broke', { d: dateShort(kd(R.stX)) }) : t('sf_replay_going');
    }
    if (D.loyal && R.lpg != null) D.loyal.peakLab = per === 'year' ? cap(monthLong((R.lpg + 12) % 12)) : String(R.lpg);
    if (D.compare) D.compare.prev = per === 'week' ? t('sf_prev_week') : per === 'day' ? t('sf_prev_usual') : per === 'year' ? String(y - 1) : monthLong(R.pm - 1);
    if (D.miles && R.miles) D.miles.forEach((x, i) => {
      const r = R.miles[i];
      x.date = per === 'all' ? dateYear(kd(r.d)) : dateShort(kd(r.d));
      x.text = x.a ? t('sf_ms_artist', { n: fmt(r.n), a: x.a }) : t('sf_ms_all', { n: fmt(r.n) });
      // the redo's words + where on the line it sits (0 = start of the period, 1 = end)
      // (2026-12-03: "3,000 plays", whose plays they are — the artist's,
      // every song together, or your whole history — and which song was
      // the one that reached it)
      x.num = fmt(r.n);
      x.plays = t('sf_n_plays', { n: fmt(r.n) });
      x.name = x.a ? t('sf_ms_artist_total', { a: x.a }) : t('sf_ms_all_short');
      // the date first, so a long song name never cuts it off
      x.detail = x.date + ' · ' + (x.a ? t('sf_ms_hit', { n: fmt(r.n), s: x.song || '' }) : t('sf_ms_hit_by', { n: fmt(r.n), s: x.song || '', a: x.songArtist || '' }));
      const dd = kd(r.d);
      x.pos = per === 'year' ? (((dd.getMonth() + (R.decNov ? 1 : 0)) % 12) + (dd.getDate() - 1) / 31) / 12
        : per === 'month' ? (dd.getDate() - 1) / 31
        : per === 'all' && R.gk && R.gk.length > 1 ? (dd.getFullYear() - R.gk[0] + dd.getMonth() / 12) / (R.gk[R.gk.length - 1] - R.gk[0] + 1)
        : null;
    });
    if (D.rating && D.rating.v2) {
      D.rating.line = D.rating.ties ? t('sf_rate_line_tie', { n: D.rating.ties.length, s: D.rating.score.toLocaleString(loc(), { minimumFractionDigits: 1, maximumFractionDigits: 1 }) })
        : R.ratedAt ? t('sf_rate_line_date', { d: dateShort(kd(R.ratedAt)) }) : '';
    }
    if (D.miles) D.milesTitle = per === 'all' ? t('sf_ms_title_all', { n: D.miles.length }) : t('sf_ms_title', { n: D.miles.length, p: D.label });
    if (D.certs) D.certs.level = D.certs.tier === 'diamond' ? (typeof tDiamondLabel === 'function' ? tDiamondLabel(D.certs.mult || 1) : t('sf_diamond')) : t(D.certs.tier === 'plat' ? 'cert_plat' : 'cert_gold');
    if (D.wk && D.wk.trend) D.wk.trend.forEach(x => { if (x.k) x.lab = dayMonth(ymd(x.k)); });
    // who you were (2026-12-03): one name per time × kind ("|" = where it
    // breaks onto two lines), the facts behind it as numbers, "…but curious"
    // when a loyal listener also found lots of new artists, and last
    // period's type. A link saved before this has no R.role: old words.
    const Ro = R.role;
    if (Ro) {
      const facts = [t('sf_fact_' + R.time, { p: Ro.tp })];
      const freshF = Ro.fresh ? t('sf_fact_new', { n: fmt(Ro.fresh) }) : '', allF = t('sf_fact_artists', { n: fmt(Ro.artists) });
      if (R.kind === 'loyal') facts.push(Ro.every ? t('sf_fact_every_' + Ro.unit, { a: Ro.every }) : t('sf_fact_top', { a: Ro.top, p: Ro.tsh }), freshF || allF);
      else if (R.kind === 'explorer') facts.push(freshF || allF, allF);
      else if (R.kind === 'replay' && Ro.streak) facts.push(t('sf_fact_streak', { s: Ro.streak[0], n: Ro.streak[1] }), freshF || allF);
      else facts.push(allF, ...(freshF ? [freshF] : []));
      const prevName = Ro.prev ? t('sf_rn_' + Ro.prev).replace('|', ' ') : '';
      D.role = { title: t('sf_rn_' + R.time + '_' + R.kind), traits: [...new Set(facts)], curious: !!Ro.curious, clock: true, time: R.time,
        prev: Ro.prev && D.compare ? (Ro.prev === R.time + '_' + R.kind ? t('sf_role_prev_same', { p: D.compare.prev }) : t('sf_role_prev', { p: D.compare.prev, r: prevName })) : '' };
    } else D.role = { title: t('sf_role', { a: t('sf_trait_' + R.time), b: t('sf_kind_' + R.kind) }),
      traits: [t('sf_tr_' + R.time), t('sf_tr_' + R.kind), D.disc ? t('sf_tr_finds', { n: fmt(D.disc.count) }) : t('sf_tr_artists', { n: fmt(D.artists) })] };
    // The soundtrack's name: the Share panel offers these chips or your own
    // words, remembered per period (sfTitleKey).
    // 2026-12-01, second redo — the user's own picks after rejecting two sets.
    // Only "The <artist> Era" survived, so almost every name is built from the
    // top artist; plus two number names and two others. "The … Era" is always
    // the default. Personality names (Ride or Die, Night Shift, Obsessed,
    // Uncharted, Main Character …) were all turned down: don't bring them back.
    const A = { a: D.topArtists[0][0] };
    // month soundtracks get the season of that month (flipped for Brazil)
    let season = null;
    if (per === 'month') {
      const s = ['winter', 'winter', 'spring', 'spring', 'spring', 'summer', 'summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter'][m - 1];
      season = loc() === 'pt-BR' ? { winter: 'summer', summer: 'winter', spring: 'autumn', autumn: 'spring' }[s] : s;
    }
    D.titles = [
      { k: 'era', text: t('sf_t_era', A) },
      ...(season ? [{ k: 'season-name', text: t('sf_t_' + season, A) }] : []),
      ...['season', 'takeover', 'fever', 'mode', 'overload', 'stan', 'roads', 'ahours', 'supremacy', 'always'].map(k => ({ k, text: t('sf_t_' + k, A) })),
      { k: 'plays', text: t('sf_t_plays', { n: fmt(D.plays) }) },
      { k: 'songs', text: t('sf_t_songs', { n: fmt(D.songs) }) },
      { k: 'nothoughts', text: t('sf_t_nothoughts') },
      ...(R.time === 'night' ? [{ k: 'am3', text: t('sf_t_am3') }] : []),   // night listeners only
    ];
    D.film = {
      title: filmTitle(D),
      // the cover's bottom line: the period in numbers, not another "every song of your …"
      tagline: per === 'day' ? t('sf_cover_stats_day', { n: fmt(D.plays), s: fmt(D.songs) }) : t('sf_cover_stats', { n: fmt(D.plays), s: fmt(D.songs), d: fmt(D.days || 1) }),
    };
    return D;
  }
  // the so-far film's closing line: January–November says the full year
  // comes in January; December–November is already a whole year, so it
  // names its months instead ("December 2025 – November 2026")
  function sfSoFarLine(D) {
    const R = D && D.raw;
    return R && R.dn ? t('sf_span_decnov', { p: R.y - 1, y: R.y }) : t('sf_full_jan');
  }
  // the film's name: the chip picked (in the language on) or the words typed
  // in, which are the maker's own and never translated
  function filmTitle(D) {
    if (D.titleKind === 'custom') return D.titleCustom.trim() || D.titles[0].text;
    return (D.titles.find(x => x.k === D.titleKind) || D.titles[0]).text;
  }

  /* ════════════════════════════════════════════════════════════════════
     PICTURES — real artwork as data URLs, a drawn tile until it arrives
     ════════════════════════════════════════════════════════════════════ */
  // keys: 's|title|artist' (song), 'a|album|artist' (album), 'r|name' (artist)
  const _pics = new Map();     // key → { img: HTMLImageElement|null, done }
  const _tiles = new Map();    // key → drawn placeholder canvas
  let _queue = [], _busy = 0;
  function picKey(type, a, b) { return type + '|' + a + (b != null ? '|' + b : ''); }
  // A picture changed on the chart pages (✎ / press-and-hold, kept in
  // imgChoicePrefs) must reach the slideshows too (2026-12-04: they kept the
  // first picture of the visit). Each picture remembers the pick it was made
  // from; when that pick changes it is fetched again. prefOf turns a picture
  // key into the chart pages' key for the same song / album / artist.
  function prefOf(key) {
    const [type, a, b] = key.split('|'), l = x => String(x || '').toLowerCase();
    return type === 's' ? 'song:' + l(b) + '|||' + l(a) : type === 'a' ? 'album:' + l(b) + '|||' + l(a) : 'artist:' + l(a);
  }
  function pickSig(key) {
    try { const p = typeof imgChoicePrefs !== 'undefined' && imgChoicePrefs[prefOf(key)]; return p ? 'p:' + (p.url || '') : ''; } catch (e) { return ''; }
  }
  function wantPic(key) {
    const old = _pics.get(key), sig = pickSig(key);
    if (old && old.sig === sig) return;
    // a new pick: fetch again, keeping the old picture on screen until the new one is in
    _pics.set(key, { img: old ? old.img : null, done: false, sig });
    _queue.push(key); pump();
  }
  // app.js applyImgChoice calls this the moment a picture is picked or put
  // back to automatic, so an open slideshow swaps it straight away
  function sfOnImgChoice(prefkey) {
    for (const k of [..._pics.keys()]) if (prefOf(k) === prefkey) wantPic(k);   // the player draws every frame, so it shows as soon as it loads
  }
  function pump() {
    while (_busy < 4 && _queue.length) {
      const key = _queue.shift(); _busy++;
      loadPic(key).finally(() => { _busy--; pump(); });
    }
  }
  async function loadPic(key) {
    const e = _pics.get(key), [type, a, b] = key.split('|');
    try {
      const src = (typeof igOptions !== 'undefined' && igOptions.artSource) || undefined;
      const url = type === 's' ? await _igFetchArtWithFallback('songs', { title: a, artist: b }, src)
        : type === 'a' ? await _igFetchArtWithFallback('albums', { album: a, artist: b }, src)
        : await _igFetchArtWithFallback('artists', { name: a }, src);
      if (url) {
        const du = url.startsWith('data:') ? url : await _igToDataUrl(url);
        if (du) await new Promise(res => { const im = new Image(); im.onload = () => { e.img = im; res(); }; im.onerror = res; im.src = du; });
      } else e.img = null;   // picked "no picture": the lettered tile
    } catch (err) {}
    e.done = true;
  }
  // every picture the tracks of D will draw — asked for up front
  function sfWantPics(D) {
    D.topArtists.forEach(r => wantPic(picKey('r', r[0])));
    D.topSongs.forEach(r => wantPic(picKey('s', r[0], r[1])));
    D.topAlbums.forEach(r => wantPic(picKey('a', r[0], r[1])));
    (D.wall || []).forEach(r => wantPic(picKey('a', r[0], r[1])));
    D.scenes.forEach(r => wantPic(picKey('s', r[1], r[2])));
    wantPic(picKey('s', D.first.song, D.first.artist));
    if (D.season) wantPic(picKey('s', D.season.song, D.season.artist));
    if (D.season && D.season.four) D.season.four.forEach(x => wantPic(picKey('s', x.song, x.artist)));
    // late nights slide: the song's cover in the clock + the artist's photo
    if (D.night) { wantPic(picKey('s', D.night.song, D.night.artist)); wantPic(picKey('r', D.night.artist)); }
    // busiest day slide: that day's top song cover + its artist's photo
    if (D.peak) { wantPic(picKey('s', D.peak.what, D.peak.whatArtist)); wantPic(picKey('r', D.peak.whatArtist)); }
    if (D.certs) { wantPic(picKey('s', D.certs.best, D.certs.artist)); wantPic(picKey('r', D.certs.artist)); }   // the top plaque's cover + artist
    if (D.certs && D.certs.list) D.certs.list.slice(0, 30).forEach(r => wantPic(picKey('s', r[0], r[1])));
    // award winners' photos (real wins + My Grammys)
    [D.awards, D.myAwards].forEach(A => A && A.list.forEach(l => wantPic(picKey('r', l.artist))));
    if (D.disc) wantPic(picKey('r', D.disc.best));
    // the sequel slide: last period's top artist next to this one's
    if (D.compare && D.compare.prevTop) { wantPic(picKey('r', D.compare.prevTop)); wantPic(picKey('r', D.topArtists[0][0])); }
    if (D.loyal) wantPic(picKey('r', D.loyal.artist));
    if (D.loyal && D.loyal.songs) D.loyal.songs.forEach(x => x && wantPic(picKey('s', x[0], x[1])));
    if (D.streak) wantPic(picKey('s', D.streak.song, D.streak.artist));
    if (D.streak && D.streak.days >= 2) wantPic(picKey('r', D.streak.dayArtist));
    if (D.miles) D.miles.forEach(m => { if (m.a) wantPic(picKey('r', m.a)); if (m.song) wantPic(picKey('s', m.song, m.songArtist)); });
    if (D.rating) wantPic(picKey('a', D.rating.album, D.rating.artist));
    if (D.rating && D.rating.ties) D.rating.ties.forEach(x => wantPic(picKey('a', x[0], x[1])));
    // the week's chart screens: the countdown's covers, climber, debut, charted artists + albums
    if (D.wk) {
      D.wk.top10.forEach(x => wantPic(picKey('s', x.title, x.artist)));
      [D.wk.climber, D.wk.debut].forEach(x => x && wantPic(picKey('s', x.title, x.artist)));
      D.wk.artists.forEach(x => wantPic(picKey('r', x.title)));
      D.wk.albums.forEach(x => wantPic(picKey('a', x.title, x.artist)));
    }
  }
  function tile(key) {
    if (_tiles.has(key)) return _tiles.get(key);
    const c = document.createElement('canvas'); c.width = c.height = 360;
    const g = c.getContext('2d'), h = hash(key);
    const h1 = h % 360, h2 = (h1 + 40 + (h >>> 9) % 120) % 360;
    const gr = g.createLinearGradient(0, 0, 360, 360);
    gr.addColorStop(0, `hsl(${h1} 60% 46%)`); gr.addColorStop(1, `hsl(${h2} 60% 20%)`);
    g.fillStyle = gr; g.fillRect(0, 0, 360, 360);
    const name = key.split('|')[1] || '';
    const ini = name.replace(/[^\p{L}\p{N} ]/gu, '').split(' ').filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase();
    g.fillStyle = 'rgba(255,255,255,.85)'; g.font = `800 120px ${F.d}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(ini || '♪', 180, 186);
    _tiles.set(key, c); return c;
  }
  function picOf(key) { const e = _pics.get(key); return (e && e.img) || tile(key); }
  // draws a picture into a square (or circle), cropping non-square art to fit
  function cover(g, key, x, y, s, o = {}) {
    if (s <= 0) return;
    const im = picOf(key);
    const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, m = Math.min(iw, ih);
    g.save(); g.globalAlpha *= (o.a == null ? 1 : o.a);
    if (o.shadow !== false && !LITE) { g.shadowColor = 'rgba(0,0,0,.45)'; g.shadowBlur = s * 0.12; g.shadowOffsetY = s * 0.04; }
    g.beginPath();
    if (o.round) g.arc(x + s / 2, y + s / 2, s / 2, 0, 7); else rr(g, x, y, s, s, s * 0.04);
    g.fillStyle = '#000'; g.fill(); g.shadowColor = 'transparent'; g.clip();
    g.drawImage(im, (iw - m) / 2, (ih - m) / 2, m, m, x, y, s, s);
    g.restore();
  }

  /* ════════════════════════════════════════════════════════════════════
     DRAWING HELPERS
     ════════════════════════════════════════════════════════════════════ */
  function rr(g, x, y, w, h, r) { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, Math.max(0, h), Math.max(0, Math.min(r, w / 2, h / 2))); else g.rect(x, y, w, h); }
  // The logo, drawn as logo.js draws it (same pieces), so it can draw itself
  // in piece by piece and its bars can bounce like an equalizer
  const LCX = 244, LCY = 341;
  const LOGO = [
    { c: '#643992', r: 72, a: [150, 295] }, { c: '#d8323f', r: 72, a: [116, 14] },
    { c: '#8252a4', r: 112.5, a: [171, 285] }, { c: '#623a93', r: 112.5, a: [153, 99] },
    { c: '#e9444b', r: 112.5, a: [77.5, 0], tail: 215 }, { c: '#326a9f', r: 154, a: [168.5, 144] },
    { c: '#4da5eb', r: 154, a: [218, 184.5] }, { c: '#4ba4ea', r: 154, a: [234.5, 281.5] },
    { c: '#fbb738', r: 154, a: [127, 75.5] }, { c: '#fcb638', r: 154, a: [59.5, 1.5] },
    { c: '#ae3473', x: 316, y: [321, 281] }, { c: '#4ca4eb', x: 316, y: [237, 85], bar: 0 },
    { c: '#623995', x: 356.5, y: [171, 53], bar: 1 }, { c: '#f6962c', x: 398, y: [304, 176], bar: 2 },
    { c: '#b9a247', x: 398, y: [132, 24], bar: 3 },
  ];
  const BRAND = ['#4da5eb', '#8252a4', '#e9444b', '#fbb738', '#f6962c', '#ae3473', '#b9a247', '#326a9f'];
  function drawLogo(g, x, y, h, t, o = {}) {
    const s = h / 500;
    g.save(); g.translate(x, y); g.scale(s, s); g.translate(-76, -10);
    g.lineWidth = o.lw || 26; g.lineCap = 'round'; g.lineJoin = 'round';
    const a0 = g.globalAlpha;
    LOGO.forEach((p, i) => {
      // o.pf(i): each piece's own drawn share 0..1 (the countdown intro,
      // where every piece starts drawing the moment its flying bar lands)
      const f = o.pf ? o.pf(i) : o.draw ? ap(t, i * 0.055, 0.45) : 1;
      if (f <= 0.001) return;
      // o.chase: the app's loading logo (.dc-logo-load / dcLogoChase in
      // style.css, the one shown while Google Sheets loads): the pieces light
      // up one after another, 1.1 s round, each 110 ms after the one before,
      // faint (0.22) → full at 20 % of the round → faint again. Same order as
      // the SVG's --i, so it looks the same. Runs with reduced motion too, like the CSS.
      if (o.chase) {
        const ph = ((((t - i * 0.11) % 1.1) + 1.1) % 1.1) / 1.1;
        g.globalAlpha = a0 * (ph < 0.2 ? 0.22 + 0.78 * ph / 0.2 : 1 - 0.78 * (ph - 0.2) / 0.8);
      }
      g.strokeStyle = p.c; g.beginPath();
      if (p.r) {
        const a0 = p.a[0] * Math.PI / 180, a1 = p.a[1] * Math.PI / 180, L1 = p.r * Math.abs(a1 - a0);
        const ex = LCX + p.r * Math.cos(a1), ey = LCY + p.r * Math.sin(a1), L2 = p.tail != null ? Math.abs(ey - p.tail) : 0;
        const dl = f * (L1 + L2);
        if (dl <= L1) g.arc(LCX, LCY, p.r, a0, a0 + (a1 - a0) * (dl / L1), a1 < a0);
        else { g.arc(LCX, LCY, p.r, a0, a1, a1 < a0); g.lineTo(ex, ey + Math.sign(p.tail - ey) * (dl - L1)); }
      } else {
        let top = p.y[1];
        if (p.bar != null && o.eq) top += (Math.sin(t * 7.5 + p.bar * 1.9) * 0.5 + 0.5) * o.eq * (p.y[0] - p.y[1]) * 0.55;
        g.moveTo(p.x, p.y[0]); g.lineTo(p.x, p.y[0] + (top - p.y[0]) * f);
      }
      g.stroke();
    });
    g.restore();
  }
  // "dankcharts" + ".fm" badge centred on x; withLogo = the logo stands in for the "d"
  function drawWordmark(g, x, y, size, a = 1, withLogo = false, t = 99) {
    g.save(); g.globalAlpha *= a; g.textBaseline = 'alphabetic'; g.textAlign = 'left';
    if ('letterSpacing' in g) g.letterSpacing = '0px';
    g.font = `700 ${size}px ${F.s}`; const w1 = g.measureText(withLogo ? 'ank' : 'dank').width;
    g.font = `300 ${size}px ${F.s}`; const w2 = g.measureText('charts').width;
    const fs = Math.round(size * 0.42); g.font = `500 ${fs}px ${F.m}`; const w3 = g.measureText('.fm').width + fs * 0.8;
    const lw = withLogo ? size * 1.1 * 336 / 500 + size * 0.04 : 0;
    let cx = x - (lw + w1 + w2 + size * 0.12 + w3) / 2;
    if (withLogo) { drawLogo(g, cx, y + size * 0.08 - size * 1.1, size * 1.1, t, { lw: 30 }); cx += lw; }
    g.fillStyle = '#fff'; g.font = `700 ${size}px ${F.s}`; g.fillText(withLogo ? 'ank' : 'dank', cx, y); cx += w1;
    g.fillStyle = 'rgba(255,255,255,.82)'; g.font = `300 ${size}px ${F.s}`; g.fillText('charts', cx, y); cx += w2 + size * 0.12;
    const bh = fs * 1.45, by = y - size * 0.36 - bh / 2;
    rr(g, cx, by, w3, bh, fs * 0.22); g.fillStyle = 'rgba(114,187,255,.16)'; g.fill(); g.strokeStyle = 'rgba(114,187,255,.45)'; g.lineWidth = 2; g.stroke();
    g.fillStyle = '#72bbff'; g.font = `500 ${fs}px ${F.m}`; g.textBaseline = 'middle'; g.fillText('.fm', cx + fs * 0.4, by + bh / 2 + 1);
    g.restore();
  }
  const PALS = [
    ['#120c2e', '#3a1b6e', '#b146ff'], ['#071f2b', '#0f5866', '#28d2c4'], ['#2a0b16', '#7a1638', '#ff5a7a'],
    ['#1c1405', '#6b4708', '#ffbb33'], ['#06162e', '#123e8a', '#4da5eb'], ['#0f1d0c', '#2f5d1c', '#9be15d'],
    ['#25081f', '#6c1a5a', '#ff6ad5'], ['#1e0e05', '#7a3410', '#ff8a3c'],
  ];
  // background: deep gradient + three soft colour blobs drifting with time
  // LITE (phones): the soft background and the vignette are drawn on a small
  // side canvas (1/5 size) and stretched over the frame. They are only smooth
  // colour washes, so they look the same, and four full-screen gradient fills
  // a frame were the biggest cost on phones (2026-12-01).
  const SMALL = 5;
  let _bgc = null, _vgc = null;
  function smallCv() { const c = document.createElement('canvas'); c.width = W / SMALL; c.height = H / SMALL; return c; }
  /* ── Season effects (2026-12-03) ──
     Little things drifting across a season slide, worked out from the
     slide's time alone (same frame every time: the video export too):
     winter snowflakes, autumn leaves, spring green leaves + dandelion
     seeds, summer golden sparkles rising with a warm sun glow. */
  const fxRnd = i => { const x = Math.sin(i * 12.9898 + 78.233) * 43758.5453; return x - Math.floor(x); };
  function fxLeaf(g, s, col) {
    // an almond leaf with a vein down the middle
    g.beginPath(); g.moveTo(0, -s); g.quadraticCurveTo(s * 0.75, 0, 0, s); g.quadraticCurveTo(-s * 0.75, 0, 0, -s);
    g.fillStyle = col; g.fill();
    g.beginPath(); g.moveTo(0, -s * 0.85); g.lineTo(0, s * 1.25); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = Math.max(1.5, s * 0.08); g.stroke();
  }
  function fxFlake(g, s) {
    g.strokeStyle = '#fff'; g.lineWidth = Math.max(2, s * 0.14); g.lineCap = 'round';
    for (let a = 0; a < 6; a++) {
      g.save(); g.rotate(a * Math.PI / 3);
      g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -s);
      g.moveTo(0, -s * 0.55); g.lineTo(s * 0.28, -s * 0.8); g.moveTo(0, -s * 0.55); g.lineTo(-s * 0.28, -s * 0.8);
      g.stroke(); g.restore();
    }
  }
  function fxSeed(g, s) {
    // a dandelion seed: a thin stalk and a fluffy head
    g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 2; g.lineCap = 'round';
    g.beginPath(); g.moveTo(0, 0); g.lineTo(0, s * 1.4); g.stroke();
    g.beginPath(); g.arc(0, s * 1.45, 3, 0, 7); g.fillStyle = '#e9e2c8'; g.fill();
    for (let a = 0; a < 9; a++) {
      const an = -Math.PI + (a / 8) * Math.PI;
      g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(an) * s, Math.sin(an) * s * 0.9); g.stroke();
    }
  }
  function fxSpark(g, s) {
    g.beginPath();
    for (let a = 0; a < 8; a++) { const r = a % 2 ? s * 0.28 : s, an = a * Math.PI / 4 - Math.PI / 2; g.lineTo(Math.cos(an) * r, Math.sin(an) * r); }
    g.closePath(); g.fillStyle = '#ffe08a'; g.fill();
  }
  function seasonFx(g, tt, k) {
    if (!['winter', 'spring', 'summer', 'autumn'].includes(k)) return;
    const n = LITE ? 14 : 28, fade = clamp(tt / 0.6);
    g.save();
    if (k === 'summer') {
      // a warm sun glow in the top corner, slowly breathing
      const gr = g.createRadialGradient(W - 60, 160, 0, W - 60, 160, 620);
      gr.addColorStop(0, `rgba(255,200,80,${0.42 + 0.08 * Math.sin(tt * 1.5)})`); gr.addColorStop(1, 'rgba(255,200,80,0)');
      g.globalAlpha = fade; g.fillStyle = gr; g.fillRect(0, 0, W, H);
    }
    for (let i = 0; i < n; i++) {
      const r1 = fxRnd(i + 1), r2 = fxRnd(i + 101), r3 = fxRnd(i + 201), r4 = fxRnd(i + 301);
      const depth = 0.55 + r3 * 0.45;   // far ones smaller, slower, fainter
      let x, y, s, rot = 0;
      if (k === 'summer') {
        // sparkles rising and twinkling
        y = H + 60 - ((r2 * (H + 120) + tt * 90 * depth) % (H + 120));
        x = r1 * W + Math.sin(tt * 0.8 + i) * 25;
        s = 10 + 16 * depth;
        g.globalAlpha = fade * depth * (0.35 + 0.65 * Math.abs(Math.sin(tt * 2.2 + i * 1.7)));
        g.save(); g.translate(x, y); g.rotate(tt * 0.6 + i); fxSpark(g, s); g.restore();
        continue;
      }
      const fall = k === 'winter' ? 120 : k === 'autumn' ? 150 : 100;
      y = -80 + ((r2 * (H + 160) + tt * fall * depth) % (H + 160));
      x = r1 * W + Math.sin(tt * (0.7 + r4) + i * 2.1) * (k === 'winter' ? 30 : 60);
      rot = Math.sin(tt * (1 + r4) + i) * 1.1 + i;
      g.globalAlpha = fade * (0.45 + 0.5 * depth);
      g.save(); g.translate(x, y); g.rotate(rot);
      if (k === 'winter') fxFlake(g, 10 + 16 * depth);
      else if (k === 'autumn') fxLeaf(g, 16 + 16 * depth, ['#e8742a', '#c9431f', '#f2a33a', '#8f4a1c'][i % 4]);
      else if (i % 3 === 0) { g.rotate(-rot * 0.8); fxSeed(g, 14 + 12 * depth); }   // spring: every third one a dandelion seed, drifting upright
      else fxLeaf(g, 12 + 12 * depth, ['#7ed957', '#4fbf4a', '#a8e063'][i % 3]);
      g.restore();
    }
    g.restore();
  }

  function bg(g, t, pal) {
    if (LITE) {
      if (!_bgc) _bgc = smallCv();
      const s = _bgc.getContext('2d');
      s.setTransform(1 / SMALL, 0, 0, 1 / SMALL, 0, 0);
      LITE = false; bg(s, t, pal); LITE = true;   // the full drawing, just into the small canvas
      g.drawImage(_bgc, 0, 0, W, H);
      return;
    }
    const gr = g.createLinearGradient(0, 0, W * 0.4, H);
    gr.addColorStop(0, pal[0]); gr.addColorStop(1, pal[1]);
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
    const m = RM ? 0 : 1;
    [[0.15, 0.2, 520, 0], [0.9, 0.55, 600, 2], [0.3, 0.95, 560, 4]].forEach(([px, py, r, ph]) => {
      const cx = px * W + Math.sin(t * 0.5 + ph) * 60 * m, cy = py * H + Math.cos(t * 0.4 + ph) * 80 * m;
      const rg = g.createRadialGradient(cx, cy, 0, cx, cy, r);
      rg.addColorStop(0, pal[2] + '55'); rg.addColorStop(1, pal[2] + '00');
      g.fillStyle = rg; g.fillRect(0, 0, W, H);
    });
  }
  function vignette(g) {
    if (LITE) {
      // never changes: drawn once small, then stretched every frame
      if (!_vgc) { _vgc = smallCv(); const s = _vgc.getContext('2d'); s.setTransform(1 / SMALL, 0, 0, 1 / SMALL, 0, 0); LITE = false; vignette(s); LITE = true; }
      g.drawImage(_vgc, 0, 0, W, H);
      return;
    }
    const v = g.createRadialGradient(540, 960, 500, 540, 960, 1250);
    v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.45)');
    g.fillStyle = v; g.fillRect(0, 0, W, H);
  }
  // light film grain, so every screen feels like a frame of film
  function grain(g, t) {
    if (RM) return;
    g.save(); g.fillStyle = '#fff';
    let seed = Math.floor(t * 24) * 9301 + 49297;
    const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
    // LITE (phones): 70 bigger specks instead of 260, same feel, far fewer calls
    const n = LITE ? 70 : 260, sz = LITE ? 4 : 3;
    for (let i = 0; i < n; i++) { g.globalAlpha = 0.03 + rnd() * 0.05; g.fillRect(rnd() * W, rnd() * H, sz, sz); }
    g.restore();
  }
  // text with word wrap; returns the y under the last line
  function T(g, s, x, y, o = {}) {
    const size = o.size || 64, lh = (o.lh || 1.08) * size;
    g.save();
    g.font = `${o.w || 700} ${size}px ${o.f || F.d}`;
    g.fillStyle = o.c || '#fff'; g.globalAlpha *= (o.a == null ? 1 : o.a);
    g.textAlign = o.align || 'left'; g.textBaseline = 'alphabetic';
    if ('letterSpacing' in g) g.letterSpacing = o.ls || '0px';
    const maxW = o.maxW || W - 180, lines = []; let cur = '';
    String(s).split(' ').forEach(wd => { const tr = cur ? cur + ' ' + wd : wd; if (g.measureText(tr).width > maxW && cur) { lines.push(cur); cur = wd; } else cur = tr; });
    if (cur) lines.push(cur);
    const shown = o.lines ? lines.slice(0, o.lines) : lines;
    if (o.lines && lines.length > o.lines) { let l = shown[shown.length - 1]; while (l.length > 1 && g.measureText(l + '…').width > maxW) l = l.slice(0, -1); shown[shown.length - 1] = l + '…'; }
    shown.forEach((ln, i) => g.fillText(ln, x, y + i * lh));
    g.restore();
    return y + (shown.length - 1) * lh + size * 0.35;
  }
  // biggest size (up to max) where s fits maxW on one line
  function fit(g, s, max, maxW, w = 800, f = F.d) { let z = max; g.save(); while (z > 30) { g.font = `${w} ${z}px ${f}`; if (g.measureText(s).width <= maxW) break; z -= 4; } g.restore(); return z; }
  function label(g, s, y, a = 1) { T(g, String(s).toUpperCase(), 90, y, { size: 30, w: 600, f: F.m, c: 'rgba(255,255,255,.78)', a, ls: '5px', maxW: 900, lines: 1 }); }
  function stamp(g) {
    g.save(); g.globalAlpha = 0.75; drawLogo(g, 90, 1800 - 46, 46, 99, { lw: 30 });
    g.font = `600 24px ${F.m}`; g.fillStyle = 'rgba(255,255,255,.7)'; g.textBaseline = 'alphabetic';
    if ('letterSpacing' in g) g.letterSpacing = '2px';
    g.fillText('dankcharts.fm', 132, 1794); g.restore();
  }
  function rays(g, cx, cy, t, col) {
    g.save(); g.translate(cx, cy); g.rotate(RM ? 0 : t * 0.15); g.fillStyle = col;
    for (let i = 0; i < 16; i++) { g.rotate(Math.PI / 8); g.beginPath(); g.moveTo(0, 0); g.lineTo(1400, -70); g.lineTo(1400, 70); g.closePath(); g.globalAlpha = 0.06; g.fill(); }
    g.restore();
  }
  function record(g, cx, cy, r, t, key) {
    if (r <= 2) return;
    // 2026-12-01: shinier so it reads as vinyl at a glance — drop shadow,
    // clearer grooves, a fixed light shine, glossy rim, label edge + spindle hole
    g.save(); g.translate(cx, cy);
    g.save(); if (!LITE) { g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = r * 0.18; g.shadowOffsetY = r * 0.05; }
    g.beginPath(); g.arc(0, 0, r, 0, 7); g.fillStyle = '#0b0b0e'; g.fill(); g.restore();
    g.save(); g.rotate(RM ? 0 : t * 2.2);
    const body = g.createRadialGradient(0, 0, r * 0.3, 0, 0, r);
    body.addColorStop(0, '#1a1a20'); body.addColorStop(1, '#070709');
    g.beginPath(); g.arc(0, 0, r, 0, 7); g.fillStyle = body; g.fill();
    // grooves: fine lines, with a few wider gaps between "tracks"
    g.lineWidth = 1.5;
    for (let q = r * 0.4, j = 0; q < r * 0.97; q += 6, j++) {
      g.strokeStyle = j % 11 === 0 ? 'rgba(0,0,0,.9)' : (j % 2 ? 'rgba(255,255,255,.09)' : 'rgba(255,255,255,.04)');
      g.lineWidth = j % 11 === 0 ? 4 : 1.5;
      g.beginPath(); g.arc(0, 0, q, 0, 7); g.stroke();
    }
    const im = picOf(key), iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, m = Math.min(iw, ih);
    g.save(); g.beginPath(); g.arc(0, 0, r * 0.34, 0, 7); g.clip(); g.drawImage(im, (iw - m) / 2, (ih - m) / 2, m, m, -r * 0.34, -r * 0.34, r * 0.68, r * 0.68); g.restore();
    g.restore();
    // light that stays put while the record spins: two bright wedges over the grooves
    g.save(); g.beginPath(); g.arc(0, 0, r, 0, 7); g.arc(0, 0, r * 0.36, 0, 7, true); g.clip();
    if (g.createConicGradient) {
      const cg = g.createConicGradient(-0.8, 0, 0), w0 = 'rgba(255,255,255,0)';
      [[0, w0], [0.06, 'rgba(255,255,255,.28)'], [0.13, w0], [0.5, w0], [0.56, 'rgba(255,255,255,.2)'], [0.63, w0], [1, w0]].forEach(([o, c]) => cg.addColorStop(o, c));
      g.fillStyle = cg; g.fillRect(-r, -r, r * 2, r * 2);
    }
    g.restore();
    // glossy rim, a dark ring round the label, and the hole in the middle
    const rim = g.createLinearGradient(-r, -r, r, r);
    rim.addColorStop(0, 'rgba(255,255,255,.55)'); rim.addColorStop(0.5, 'rgba(255,255,255,.08)'); rim.addColorStop(1, 'rgba(255,255,255,.4)');
    g.beginPath(); g.arc(0, 0, r - 2, 0, 7); g.strokeStyle = rim; g.lineWidth = 4; g.stroke();
    g.beginPath(); g.arc(0, 0, r * 0.34, 0, 7); g.strokeStyle = 'rgba(0,0,0,.7)'; g.lineWidth = 5; g.stroke();
    g.beginPath(); g.arc(0, 0, Math.max(4, r * 0.035), 0, 7); g.fillStyle = '#050506'; g.fill();
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1.5; g.stroke();
    g.restore();
  }
  // A chart move as a pill, like the Weekly chart's: ▲3 green, ▼2 red, NEW
  // gold, RE blue, = grey. The arrows are drawn, not typed, so every font
  // shows them. (x, y) = top-left; returns the pill's width.
  function moveBadge(g, mv, x, y, h = 44) {
    const num = typeof mv === 'number';
    const txt = mv === 'new' ? t('badge_new') : mv === 're' ? t('badge_re') : num && mv !== 0 ? String(Math.abs(mv)) : '=';
    const [bgc, fg] = mv === 'new' ? ['#ffbb33', '#1a1200'] : mv === 're' ? ['#4da5eb', '#06121d'] : num && mv > 0 ? ['#9be15d', '#0f1d0c'] : num && mv < 0 ? ['#ff5a7a', '#24060c'] : ['rgba(255,255,255,.22)', '#fff'];
    const fs = Math.round(h * 0.6), arrow = num && mv !== 0 ? h * 0.42 : 0;
    g.save(); g.font = `800 ${fs}px ${F.m}`; const tw = g.measureText(txt).width; g.restore();
    const w = Math.round(tw + arrow + (arrow ? h * 0.18 : 0) + h * 0.6);
    g.fillStyle = bgc; rr(g, x, y, w, h, h / 2); g.fill();
    if (arrow) {
      const ax = x + h * 0.3, cy = y + h / 2, s = arrow;
      g.fillStyle = fg; g.beginPath();
      if (mv > 0) { g.moveTo(ax, cy + s * 0.42); g.lineTo(ax + s, cy + s * 0.42); g.lineTo(ax + s / 2, cy - s * 0.48); }
      else { g.moveTo(ax, cy - s * 0.42); g.lineTo(ax + s, cy - s * 0.42); g.lineTo(ax + s / 2, cy + s * 0.48); }
      g.closePath(); g.fill();
    }
    T(g, txt, x + h * 0.3 + (arrow ? arrow + h * 0.18 : 0), y + h * 0.72, { size: fs, w: 800, f: F.m, c: fg });
    return w;
  }
  // top-5 lists, built from #5 up to #1. moves (a week's chart): one move per
  // row, drawn as a badge under the rank number
  // subs (optional): a line per row in place of the plays / artist line
  function rankRows(g, rows, tt, y0, kind, moves, subs) {
    const max = Math.max(...rows.map(r => r[kind === 'artist' ? 1 : 2]), 1);
    rows.forEach((r, i) => {
      const a = ap(tt, 0.35 + (rows.length - 1 - i) * 0.32, 0.45); if (a <= 0) return;
      const y = y0 + i * 230;
      g.save(); g.globalAlpha = a; g.translate((1 - a) * 140, 0);
      T(g, String(i + 1), 90, y + 120, { size: i === 0 ? 120 : 92, w: 800, c: i === 0 ? '#fff' : 'rgba(255,255,255,.55)' });
      if (moves && moves[i] != null) moveBadge(g, moves[i], 90, y + 146, 40);
      const key = kind === 'artist' ? picKey('r', r[0]) : kind === 'album' ? picKey('a', r[0], r[1]) : picKey('s', r[0], r[1]);
      cover(g, key, 210, y + 20, 150, { round: kind === 'artist' });
      const val = kind === 'artist' ? r[1] : r[2];
      T(g, r[0], 400, y + 82, { size: fit(g, r[0], 62, 600, 700), w: 700, maxW: 600, lines: 1 });
      // songs/albums: the artist on the left and the real play count on the
      // right of the same line, so the bar below is not the only clue to how
      // much it was played (artists already say "N plays" as their sub-line)
      let subW = 600;
      if (kind !== 'artist' && !(subs && subs[i])) {
        const pl = t('sf_n_plays', { n: fmt(val) });
        g.save(); g.font = `700 32px ${F.s}`; const pw = g.measureText(pl).width; g.restore();
        T(g, pl, 990, y + 132, { size: 32, w: 700, f: F.s, c: '#fff', align: 'right', maxW: 400, lines: 1 });
        subW = Math.max(180, 590 - Math.min(pw, 400) - 24);
      }
      T(g, subs && subs[i] ? subs[i] : kind === 'artist' ? t('sf_n_plays', { n: fmt(val) }) : r[1], 400, y + 132, { size: 34, w: 400, f: F.s, c: 'rgba(255,255,255,.7)', maxW: subW, lines: 1 });
      g.fillStyle = 'rgba(255,255,255,.14)'; rr(g, 400, y + 160, 590, 12, 6); g.fill();
      g.fillStyle = '#fff'; rr(g, 400, y + 160, 590 * (val / max) * ap(tt, 0.5 + (rows.length - 1 - i) * 0.32, 0.7), 12, 6); g.fill();
      g.restore();
    });
  }

  /* ════════════════════════════════════════════════════════════════════
     THE TRACKS
     Each: id, name, draw(g, t), track (its number on the label, or null),
     best (ticked for the video by default), long (more time), action
     (an on-screen button in the player).
     ════════════════════════════════════════════════════════════════════ */
  function sfBuildSlides(D) {
    const S = [];
    let tn = 0;
    const star = D.name || t('sf_you');
    // a word for this period when there is one (sf_n_main_month…), else the plain one
    const nm = (k, v) => { const pk = k + '_' + D.id, w = t(pk, v); return w === pk ? t(k, v) : w; };
    const add = (id, name, draw, o = {}) => {
      const track = o.track === false ? null : ++tn;
      // every main screen: its name as the label, vignette, grain, corner mark.
      // (2026-12-01: no more "TRACK 07 ·" in front — the tracks of a soundtrack
      // are your top songs, so calling every screen a track read wrong)
      const full = track ? (g, tt) => { draw(g, tt); vignette(g); grain(g, tt); label(g, name, 300, ap(tt, 0)); stamp(g); } : draw;
      // song: [title, artist, album] the in-app music plays on this screen (see MUSIC)
      S.push({ id, name, draw: full, track, best: !!o.best, long: !!o.long, action: o.action || null, song: o.song || null });
    };
    const ta = D.topArtists[0], ts = D.topSongs[0];
    const kTs = picKey('s', ts[0], ts[1]);
    const tsSong = [ts[0], ts[1], ts[3]];   // the song of the period, for the music
    // a week with its chart (sfWeekChart): told like a chart show, so the
    // year-style screens it replaces (song of the week, top songs, the
    // busiest-day bars, You vs. last week, highlights) are left out below
    const W8 = D.id === 'week' && D.wk ? D.wk : null;
    // a screen about an artist plays that artist's most-played song of the period
    // (2026-12-01, the user's ask); credits like "A & B" count for both
    const artistSong = name => {
      const want = String(name || '').toLowerCase();
      const hit = D.allSongs.find(x => x.artist.toLowerCase() === want || splitArtists(x.artist).some(a => a.toLowerCase() === want));
      return hit ? [hit.title, hit.artist, hit.album] : null;
    };
    // a screen about an album plays that album's most-played song of the period
    // (2026-12-01, the user's ask). The albums are rolled up, so a song tagged
    // "REBECCA (Deluxe)" still counts for "REBECCA": names are compared with the
    // (…) / […] / " - …" edition tags taken off. No song found → the artist's top song.
    const albumSong = (album, artist) => {
      const base = s => String(s || '').toLowerCase().replace(/\s*[([][^)\]]*[)\]]/g, '').replace(/\s+-\s+.*$/, '').trim();
      const want = base(album), wa = String(artist || '').toLowerCase();
      const byArtist = x => x.artist.toLowerCase() === wa || splitArtists(x.artist).some(a => a.toLowerCase() === wa);
      const hit = D.allSongs.find(x => x.album && byArtist(x) && String(x.album).toLowerCase() === String(album).toLowerCase())
        || D.allSongs.find(x => x.album && byArtist(x) && base(x.album) === want)
        || D.allSongs.find(x => x.album && base(x.album) === want);
      return hit ? [hit.title, hit.artist, hit.album] : artistSong(artist);
    };

    // milestones screen: a random song of the period by one of the artists it
    // names (2026-12-01, the user's ask). Only "your play number N" ones, with
    // no artist → null, so whatever was playing keeps going.
    const milesSong = () => {
      const names = (D.miles || []).filter(m => m.a).map(m => m.a.toLowerCase());
      if (!names.length) return null;
      const pool = D.allSongs.filter(x => names.includes(x.artist.toLowerCase()) || splitArtists(x.artist).some(a => names.includes(a.toLowerCase())));
      // a fixed "random" pick per period, so a rebuild (language change etc.) mid-show keeps the same song
      const hit = pool[hash('miles|' + D.label) % pool.length];
      return hit ? [hit.title, hit.artist, hit.album] : null;
    };

    // Studio intro: the logo draws itself, the bars bounce, "presents"
    add('intro', t('sf_n_intro'), (g, tt) => {
      g.fillStyle = '#07090f'; g.fillRect(0, 0, W, H);
      const rg = g.createRadialGradient(540, 820, 0, 540, 820, 900); rg.addColorStop(0, '#1c2350'); rg.addColorStop(1, '#07090f00');
      g.fillStyle = rg; g.fillRect(0, 0, W, H);
      const n = 18, bw = W / n;
      for (let i = 0; i < n; i++) {
        const lv = RM ? 0.5 : (Math.sin(tt * 6 + i * 0.9) * 0.5 + 0.5) * (Math.sin(tt * 2.3 + i * 0.4) * 0.3 + 0.7);
        const h = (120 + lv * 420) * ap(tt, 0.2 + i * 0.03, 0.6);
        const gr = g.createLinearGradient(0, H - h, 0, H); gr.addColorStop(0, BRAND[i % 8] + 'cc'); gr.addColorStop(1, BRAND[i % 8] + '10');
        g.fillStyle = gr; rr(g, i * bw + 6, H - h, bw - 12, h + 20, 14); g.fill();
      }
      drawLogo(g, 540 - 480 * 336 / 500 / 2, 520, 480, tt, { draw: true, eq: RM ? 0 : clamp((tt - 1.0) / 0.4) });
      drawWordmark(g, 540, 1180, 104, ap(tt, 0.95, 0.5));
      T(g, t('sf_presents').toUpperCase(), 540, 1300 + (1 - ap(tt, 1.4, 0.5)) * 30, { size: 40, w: 600, f: F.m, ls: '14px', align: 'center', a: ap(tt, 1.4, 0.5), c: 'rgba(255,255,255,.8)' });
      grain(g, tt);
    }, { track: false, song: tsSong });

    // Title card: a film poster made of the period's covers
    const posterKeys = [...D.topAlbums.map(r => picKey('a', r[0], r[1])), ...D.scenes.map(r => picKey('s', r[1], r[2])), ...D.topSongs.map(r => picKey('s', r[0], r[1]))];
    // The cover: the period's albums as a wall of covers that comes apart
    // toward the title, like chapter 1's band on the Soundtrack page
    // (stRenderYearMosaic, which comes apart toward the left). On opening the
    // tiles fly in from scattered and group up; the loose ones keep drifting.
    // The pattern is seeded from the period, so it is the same every time.
    const wallKeys = (D.wall && D.wall.length ? D.wall.map(r => picKey('a', r[0], r[1])) : posterKeys);
    const tiles = (() => {
      let seed = 0; for (const ch of D.label + D.id) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
      const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
      const size = 135, cols = 8, rows = 9, out = [];
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const y = (r + 0.5) / rows;                                   // 0 = top, 1 = bottom of the wall
        const solid = clamp((1.0 - y) / 0.6);                         // whole at the top, apart toward the title
        if (rnd() > solid * 0.9 + 0.1) continue;                      // gaps grow toward the bottom
        const loose = 1 - solid;
        out.push({ x: c * size, y: r * size - 30, size,
          sc: 1 - loose * (0.25 + rnd() * 0.45), dx: (rnd() - 0.5) * loose * size * 1.4, dy: loose * size * (0.2 + rnd() * 0.9),
          rot: (rnd() - 0.5) * loose * 50, op: 0.95 - loose * 0.6,
          // where it flies in from, and when
          fx: (rnd() - 0.5) * 900, fy: -300 - rnd() * 700, fr: (rnd() - 0.5) * 120,
          delay: y * 0.6 + rnd() * 0.35, ph: rnd() * 6.28 });
      }
      return out;
    })();
    add('poster', t('sf_n_poster'), (g, tt) => {
      g.fillStyle = '#0a0a10'; g.fillRect(0, 0, W, H);
      tiles.forEach((p, i) => {
        const k = RM ? 1 : eo(clamp((tt - p.delay) / 0.9));           // 0 = scattered, 1 = in its place
        if (k <= 0) return;
        const loose = 1 - (p.op - 0.35) / 0.6;
        const drift = RM ? 0 : Math.sin(tt * 1.2 + p.ph) * 8 * loose;    // the loose ones keep moving a little
        const s2 = p.size * p.sc, cx = p.x + p.size / 2 + p.dx + (1 - k) * p.fx, cy = p.y + p.size / 2 + p.dy + drift + (1 - k) * p.fy;
        g.save(); g.globalAlpha = p.op * k; g.translate(cx, cy); g.rotate((p.rot + (1 - k) * p.fr) * Math.PI / 180);
        cover(g, wallKeys[i % wallKeys.length], -s2 / 2 + 2, -s2 / 2 + 2, s2 - 4, { shadow: false });
        g.restore();
      });
      const gr = g.createLinearGradient(0, 760, 0, H); gr.addColorStop(0, 'rgba(10,10,16,0)'); gr.addColorStop(0.4, 'rgba(10,10,16,.9)'); gr.addColorStop(1, '#0a0a10');
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
      // each thing said once (2026-12-01): who + when on top, the name big,
      // "the original soundtrack" in gold, then the period in numbers
      T(g, (D.name ? D.name + '  ·  ' + D.label : D.label).toUpperCase(), 540, 1150, { size: 32, w: 600, f: F.m, ls: '6px', align: 'center', a: ap(tt, 1.0), c: 'rgba(255,255,255,.75)', maxW: 960, lines: 2 });
      T(g, D.film.title, 540, 1330, { size: fit(g, D.film.title, 150, 940, 800), w: 800, align: 'center', a: ap(tt, 1.2, 0.7), maxW: 960 });
      T(g, t('sf_ost_plain').toUpperCase(), 540, 1440, { size: 34, w: 600, f: F.m, ls: '6px', align: 'center', a: ap(tt, 1.4), c: '#ffbb33', maxW: 960 });
      T(g, D.film.tagline, 540, 1570, { size: 46, w: 600, f: F.s, align: 'center', a: ap(tt, 1.6), c: 'rgba(255,255,255,.85)', maxW: 900 });
      g.save(); g.globalAlpha = ap(tt, 1.8) * 0.7; drawWordmark(g, 540, 1780, 44, 1, true); g.restore();
      vignette(g); grain(g, tt);
    }, { best: true, track: false, song: tsSong });

    add('opening', nm('sf_n_opening'), (g, tt) => {
      bg(g, tt, PALS[4]);
      T(g, t('sf_opening_' + D.id), 90, 430, { size: 70, a: ap(tt, 0.15), maxW: 900 });
      cover(g, picKey('s', D.first.song, D.first.artist), 190, 560, 700, { a: ap(tt, 0.4, 0.6) });
      const y1 = T(g, D.first.song, 90, 1420, { size: fit(g, D.first.song, 110, 900), w: 800, a: ap(tt, 0.8), maxW: 900, lines: 2 });
      T(g, D.first.artist + ' · ' + D.first.date, 90, y1 + 50, { size: 44, w: 400, f: F.s, a: ap(tt, 1.0), c: 'rgba(255,255,255,.8)', maxW: 900, lines: 1 });
    }, { song: [D.first.song, D.first.artist, D.first.album] });

    if (!W8) add('main', nm('sf_n_main'), (g, tt) => {
      bg(g, tt, PALS[3]);
      record(g, 540 + 170 * ap(tt, 0.6, 0.8), 820, 330, tt, kTs);
      cover(g, kTs, 170 - (1 - ap(tt, 0.1, 0.6)) * 300, 470, 700, { a: ap(tt, 0.1, 0.6) });
      const y1 = T(g, ts[0], 90, 1340, { size: fit(g, ts[0], 140, 900), w: 800, a: ap(tt, 0.8), maxW: 900, lines: 2 });
      const y2 = T(g, ts[1], 90, y1 + 60, { size: 50, w: 400, f: F.s, a: ap(tt, 0.9), c: 'rgba(255,255,255,.8)', lines: 1 });
      T(g, t('sf_main_line_' + D.id, { n: fmt(ts[2]), p: D.label }), 90, y2 + 90, { size: 48, w: 600, a: ap(tt, 1.1), maxW: 900 });
    }, { best: true, song: tsSong });

    add('who', t('sf_n_who'), (g, tt) => {
      bg(g, tt, PALS[2]);
      const yw = T(g, t('sf_who_had'), 90, 440, { size: 70, a: ap(tt, 0.1), maxW: 880, lines: 3 });
      T(g, t('sf_n_plays', { n: fmt(ta[1]) }), 90, Math.max(640, yw + 150), { size: fit(g, t('sf_n_plays', { n: fmt(ta[1]) }), 150, 900), w: 800, a: ap(tt, 0.6) });
      const a = ap(tt, 1.0, 0.6);
      g.save(); g.globalAlpha = a; cover(g, picKey('r', ta[0]), 290, 820, 500, { round: true });
      g.beginPath(); g.arc(540, 1070, 250, 0, 7); g.fillStyle = 'rgba(10,6,20,.88)'; g.fill();
      T(g, '?', 540, 1150, { size: 260, w: 800, align: 'center' }); g.restore();
      T(g, t('sf_who_q'), 540, 1480, { size: 58, w: 500, f: F.s, align: 'center', a: ap(tt, 1.5), maxW: 900 });
    }, { song: artistSong(ta[0]) });

    // the week's #1 artist on your artist chart, as one line under the star's numbers
    const starWk = (() => {
      const A = W8 && W8.artistNo1, L = W8 && W8.lastArtistNo1;
      if (!A || A.title !== ta[0]) return '';
      if (A.wks1 === 1) return L && L.k !== A.k ? t('sf_wk_art_new', { a: L.name }) : t('sf_wk_art_first');
      return L && L.k === A.k ? t('sf_wk_art_stay', { n: A.wks1 }) : t('sf_wk_art_back', { n: A.wks1 });
    })();
    add('star', nm('sf_n_star'), (g, tt) => {
      bg(g, tt, PALS[6]); rays(g, 540, 820, tt, '#fff');
      const a = apb(tt, 0.15, 0.7);
      g.save(); g.translate(540, 820); g.scale(0.6 + 0.4 * a, 0.6 + 0.4 * a); g.globalAlpha = clamp(a);
      g.beginPath(); g.arc(0, 0, 330, 0, 7); g.strokeStyle = '#ff6ad5'; g.lineWidth = 14; g.stroke();
      cover(g, picKey('r', ta[0]), -310, -310, 620, { round: true }); g.restore();
      T(g, t('sf_lead').toUpperCase(), 540, 1250, { size: 40, w: 600, f: F.m, ls: '14px', align: 'center', a: ap(tt, 0.6), c: 'rgba(255,255,255,.8)' });
      const y1 = T(g, ta[0], 540, 1390, { size: fit(g, ta[0], 130, 900), w: 800, align: 'center', a: ap(tt, 0.7), maxW: 940, lines: 2 });
      const ys = T(g, t('sf_star_line', { n: fmt(ta[1]), p: Math.max(1, Math.round(ta[1] / D.plays * 100)) }), 540, y1 + 60, { size: 40, w: 400, f: F.s, align: 'center', a: ap(tt, 1.0), maxW: 860, c: 'rgba(255,255,255,.8)' });
      // a week: where they stand on your artist chart (new #1 / week N on top)
      if (starWk) T(g, starWk, 540, ys + 70, { size: 42, w: 700, align: 'center', a: ap(tt, 1.3), maxW: 900, lines: 2, c: '#ffbb33' });
    }, { best: true, long: true, song: artistSong(ta[0]) });

    // a week: your artist chart, with each artist's move since last week and
    // how many plays more or fewer than last week ("49 plays (+8)": short,
    // so it fits next to long words in every language)
    const wkSubs = W8 ? W8.artists.map(x => {
      const pl = t('sf_n_plays', { n: fmt(x.plays) }), d = x.plays - x.lastPlays;
      return typeof x.mv === 'number' && d ? pl + ' (' + (d > 0 ? '+' : '−') + fmt(Math.abs(d)) + ')' : pl;
    }) : null;
    if (W8 && W8.artists.length >= 3) add('cast', t('sf_n_wk_artists'), (g, tt) => { bg(g, tt, PALS[4]); rankRows(g, W8.artists.map(x => [x.title, x.plays]), tt, 400, 'artist', W8.artists.map(x => x.mv), wkSubs); }, { best: true, long: true, song: artistSong(W8.artists[0].title) });
    else if (D.topArtists.length >= 3) add('cast', nm('sf_n_cast'), (g, tt) => { bg(g, tt, PALS[4]); rankRows(g, D.topArtists, tt, 400, 'artist'); }, { best: true, long: true, song: artistSong(ta[0]) });

    // Scene by scene: the heart of it — one theme song per month / week / year
    if (D.scenes.length >= 2) add('scenes', nm('sf_n_scenes'), (g, tt) => {
      bg(g, tt, PALS[0]);
      const yh = T(g, t('sf_scenes_' + D.id), 90, 420, { size: 66, w: 800, a: ap(tt, 0.1), maxW: 900, lines: 2 });
      const top = Math.max(500, yh + 50), n = D.scenes.length, step = Math.min(200, (1750 - top) / n), cs = Math.min(150, step - 16);
      D.scenes.forEach((r, i) => {
        const a = ap(tt, 0.35 + i * (1.6 / n), 0.35), y = top + i * step;
        g.save(); g.globalAlpha = a; g.translate((1 - a) * 60, 0);
        T(g, r[0].toUpperCase(), 90, y + cs * 0.62, { size: Math.min(34, cs * 0.34), w: 700, f: F.m, c: '#ffbb33', maxW: 120, lines: 1 });
        cover(g, picKey('s', r[1], r[2]), 220, y, cs, { shadow: false });
        T(g, r[1], 220 + cs + 30, y + cs * 0.48, { size: Math.min(52, cs * 0.46), w: 700, maxW: 760 - cs, lines: 1 });
        T(g, r[2], 220 + cs + 30, y + cs * 0.86, { size: Math.min(34, cs * 0.3), w: 400, f: F.s, c: 'rgba(255,255,255,.7)', maxW: 760 - cs, lines: 1 });
        g.restore();
      });
    }, { best: true, long: true });

    // 2026-12-03: one slide per season (year / All-Time), each with its own
    // top song, in the order they come in the year; a period with plays in
    // only one season keeps the single slide. Same look as the old one.
    const seasonSlide = (id, name, when, song, artist, plays, k) => add(id, name, (g, tt) => {
      // each season its own colours: icy blue, fresh green, gold, burnt orange
      bg(g, tt, PALS[{ winter: 4, spring: 5, summer: 3, autumn: 7 }[k] ?? 7]);
      seasonFx(g, tt, k);   // falling snow / leaves / seeds / summer sparkles, behind the cover
      T(g, t('sf_season_line', { when }), 90, 430, { size: 80, w: 800, a: ap(tt, 0.1), maxW: 900 });
      const a = ap(tt, 0.3, 0.7);
      g.save(); g.translate(540, 900); g.rotate((1 - a) * 0.3 - 0.04); g.globalAlpha = a;
      cover(g, picKey('s', song, artist), -320, -320, 640); g.restore();
      const y1 = T(g, song, 90, 1400, { size: fit(g, song, 110, 900), w: 800, a: ap(tt, 0.8), maxW: 900, lines: 2 });
      T(g, `${artist} · ${t('sf_n_plays', { n: fmt(plays) })}`, 90, y1 + 50, { size: 44, w: 400, f: F.s, a: ap(tt, 1.0), c: 'rgba(255,255,255,.8)', maxW: 900, lines: 1 });
    }, { best: true, song: [song, artist] });
    if (D.season && D.season.four) {
      const all = D.raw && D.raw.per === 'all' ? '_all' : '';
      D.season.four.forEach(x => seasonSlide('season_' + x.k, t('sf_season_' + x.k + all), t('sf_when_' + x.k + all), x.song, x.artist, x.plays, x.k));
    } else if (D.season) seasonSlide('season', D.season.name, D.season.when, D.season.song, D.season.artist, D.season.plays, D.raw && D.raw.season);

    if (D.night) add('night', t('sf_n_night'), (g, tt) => {
      bg(g, tt, PALS[0]);
      const yt = T(g, t('sf_night_title'), 90, 420, { size: 66, w: 800, a: ap(tt, 0.1), maxW: 900, lines: 3 });
      // The clock sits well clear of the title: its bars reach r0 + 180, so the
      // centre goes that far plus a gap below the title's last line
      const r0 = 175, cx = 540, cy = Math.max(1000, yt + 120 + r0 + 180), max = Math.max(...D.clock, 1);
      D.clock.forEach((v, h) => {
        const ang = (h / 24) * Math.PI * 2 - Math.PI / 2, len = 22 + (v / max) * 158 * ap(tt, 0.3 + h * 0.04, 0.5);
        g.save(); g.translate(cx, cy); g.rotate(ang);
        g.fillStyle = h >= 22 || h <= 2 ? '#b146ff' : 'rgba(255,255,255,.35)';
        rr(g, r0 + 12, -11, len, 22, 11); g.fill(); g.restore();
      });
      // The night song's cover fills the middle of the clock, ringed in purple
      const ca = ap(tt, 0.5, 0.6);
      g.save(); g.globalAlpha = ca; g.translate(cx, cy); g.scale(0.8 + 0.2 * ca, 0.8 + 0.2 * ca);
      g.beginPath(); g.arc(0, 0, r0 - 4, 0, 7); g.strokeStyle = '#b146ff'; g.lineWidth = 8; g.stroke();
      cover(g, picKey('s', D.night.song, D.night.artist), -(r0 - 14), -(r0 - 14), (r0 - 14) * 2, { round: true, shadow: false });
      g.restore();
      // The busiest late hour goes under the clock, not on top of the cover
      const yh = T(g, D.night.hour.toUpperCase(), cx, cy + r0 + 180 + 70, { size: 44, w: 700, f: F.m, ls: '10px', align: 'center', c: '#d9a6ff', a: ap(tt, 1.0) });
      const ys = T(g, D.night.song, 90, yh + 100, { size: fit(g, D.night.song, 80, 900), w: 800, a: ap(tt, 1.3), maxW: 900, lines: 1 });
      // Artist photo beside the artist's name
      const ar = 34, ay = ys + 46;
      g.save(); g.globalAlpha = ap(tt, 1.5); cover(g, picKey('r', D.night.artist), 90, ay - ar - 12, ar * 2, { round: true, shadow: false }); g.restore();
      T(g, D.night.artist, 90 + ar * 2 + 22, ay + 4, { size: 46, w: 400, f: F.s, a: ap(tt, 1.5), c: 'rgba(255,255,255,.8)', maxW: 900 - ar * 2 - 22, lines: 1 });
    }, { song: [D.night.song, D.night.artist] });

    if (D.peak) add('peak', t('sf_n_peak'), (g, tt) => {
      bg(g, tt, PALS[1]);
      T(g, D.peak.date, 90, 470, { size: fit(g, D.peak.date, 150, 900), w: 800, a: ap(tt, 0.1) });
      const yl = T(g, t('sf_peak_line', { n: fmt(D.peak.plays) }), 90, 590, { size: 56, w: 600, a: ap(tt, 0.3), maxW: 900 });
      // Bars: a little shorter than before so the song gets its own block below
      const base = 1180, top = Math.max(820, yl + 90), bh = base - top;
      const n = D.peak.cells.length, bw = 900 / n, mx = Math.max(...D.peak.cells, 1);
      for (let i = 0; i < n; i++) {
        const h = bh * (D.peak.cells[i] / mx) * ap(tt, 0.4 + (i / n) * 0.8, 0.4);
        g.fillStyle = i === D.peak.idx ? '#28d2c4' : 'rgba(255,255,255,.28)';
        g.fillRect(90 + i * bw, base - h, Math.max(1.5, bw - (n > 60 ? 0.6 : 6)), h);
      }
      // The song of that day: cover on the left, title in the peak bar's teal so
      // it jumps out, artist photo + name and its play count underneath
      const sa = ap(tt, 1.2, 0.6), cs = 250, cy0 = 1330;
      T(g, t('sf_peak_mostly').toUpperCase(), 90, 1272, { size: 32, w: 700, f: F.m, ls: '8px', c: '#28d2c4', a: sa, maxW: 900, lines: 1 });
      g.save(); g.globalAlpha = sa; g.translate((1 - sa) * -60, 0);
      cover(g, picKey('s', D.peak.what, D.peak.whatArtist), 90, cy0, cs);
      g.restore();
      const tx = 90 + cs + 40, tw = 990 - tx, sb = ap(tt, 1.4, 0.6);
      const ys = T(g, D.peak.what, tx, cy0 + 62, { size: Math.max(46, fit(g, D.peak.what, 66, tw)), w: 800, c: '#5ff0e2', a: sb, maxW: tw, lines: 2 });
      const ar = 26, ay = ys + 58;
      g.save(); g.globalAlpha = sb; cover(g, picKey('r', D.peak.whatArtist), tx, ay - ar - 10, ar * 2, { round: true, shadow: false }); g.restore();
      T(g, D.peak.whatArtist, tx + ar * 2 + 16, ay, { size: 38, w: 500, f: F.s, c: 'rgba(255,255,255,.85)', a: sb, maxW: tw - ar * 2 - 16, lines: 1 });
      T(g, t('sf_n_plays', { n: fmt(D.peak.whatPlays) }), tx, ay + 62, { size: 36, w: 700, f: F.m, c: 'rgba(255,255,255,.65)', a: sb, maxW: tw, lines: 1 });
    }, { best: true, song: [D.peak.what, D.peak.whatArtist] });

    if (D.disc) add('twist', t('sf_n_twist'), (g, tt) => {
      bg(g, tt, PALS[5]);
      for (let i = 0; i < 70; i++) {
        const hh = hash('d' + i), x = 90 + hh % 900, y = 380 + (hh >>> 10) % 640, a = ap(tt, 0.2 + (i / 70) * 1.2, 0.4);
        g.globalAlpha = a * 0.6; g.fillStyle = BRAND[i % 8]; g.beginPath(); g.arc(x, y, (8 + (hh >>> 4) % 22) * a, 0, 7); g.fill();
      }
      g.globalAlpha = 1;
      T(g, D.id === 'all' ? t('sf_twist_all', { a: D.disc.best, d: D.disc.since }) : t('sf_twist', { a: D.disc.best, d: D.disc.since }), 90, 470, { size: 80, w: 800, a: ap(tt, 0.1), maxW: 900, lines: 3 });
      g.save(); g.globalAlpha = ap(tt, 0.6, 0.6); cover(g, picKey('r', D.disc.best), 290, 760, 500, { round: true }); g.restore();
      const ys = T(g, t('sf_twist_since', { n: fmt(D.disc.plays) }), 540, 1400, { size: 58, w: 800, align: 'center', a: ap(tt, 1.0), maxW: 940, lines: 2 });
      T(g, D.id === 'all' ? t('sf_twist_of_all', { n: fmt(D.disc.count) }) : t('sf_twist_of', { n: fmt(D.disc.count), p: D.inP }), 540, ys + 60, { size: 42, w: 400, f: F.s, align: 'center', a: ap(tt, 1.2), c: 'rgba(255,255,255,.8)', maxW: 900 });
    }, { best: true, song: artistSong(D.disc.best) });

    // "Always there" (2026-12-03): the photo inside a ring of months that
    // light up one by one, the artist's plays month by month as bars (the
    // busiest one marked), their top song of each month under its bar, how
    // long they've been around and who nearly made it
    const motifNew = (g, tt) => {
      const L = D.loyal, n = L.counts.length, pink = '#ff6ad5', cy = 640;
      // the ring
      const rr0 = 205, gap = n > 1 ? Math.min(0.06, 0.6 / n) : 0;
      L.on.forEach((on, i) => {
        const a0 = -Math.PI / 2 + (i / n) * Math.PI * 2 + gap, a1 = -Math.PI / 2 + ((i + 1) / n) * Math.PI * 2 - gap;
        const a = ap(tt, 0.4 + i * (1.2 / n), 0.25);
        g.save(); g.globalAlpha = 0.2 + 0.8 * a; g.lineCap = 'round'; g.lineWidth = 18;
        g.strokeStyle = on && a > 0.5 ? pink : 'rgba(255,255,255,.15)';
        if (on && a > 0.5 && !LITE) { g.shadowColor = pink; g.shadowBlur = 20; }
        g.beginPath(); g.arc(540, cy, rr0, a0, a1); g.stroke(); g.restore();
        if (n <= 16) {
          const am = (a0 + a1) / 2;
          T(g, L.labels[i], 540 + Math.cos(am) * 250, cy + Math.sin(am) * 250 + 10, { size: 26, w: 700, f: F.m, align: 'center', a: ap(tt, 0.4 + i * (1.2 / n)), c: on ? '#fff' : 'rgba(255,255,255,.4)' });
        }
      });
      cover(g, picKey('r', L.artist), 540 - 170, cy - 170, 340, { round: true, a: ap(tt, 0.1, 0.6) });
      T(g, L.artist, 540, 1000, { size: fit(g, L.artist, 100, 900), w: 800, align: 'center', a: ap(tt, 0.4), maxW: 940, lines: 1 });
      T(g, L.n === L.of ? t('sf_motif_every_' + L.unit) : t('sf_motif_most_' + L.unit, { n: L.n, of: L.of }), 540, 1068, { size: 44, w: 500, f: F.s, align: 'center', a: ap(tt, 0.6), maxW: 900 });
      // how long: "38 months in a row with you · in your life since 2019"
      const longBits = [];
      if (L.run) longBits.push(t('sf_motif_run_' + L.unit, { n: fmt(L.run) }));
      if (L.since) longBits.push(t('sf_motif_since', { y: L.since }));
      if (longBits.length) T(g, cap(longBits.join(' · ')), 540, 1130, { size: 36, w: 700, align: 'center', a: ap(tt, 1.0), c: '#ffc2ee', maxW: 940, lines: 1 });
      // the bars: their plays each month, the busiest one bright
      const x0 = 90, colW = 900 / n, base = 1410, hMax = 170, mx = Math.max(...L.counts, 1);
      L.counts.forEach((v, i) => {
        const h = Math.max(v ? 8 : 4, (v / mx) * hMax) * ap(tt, 1.2 + i * 0.05, 0.5), w = Math.max(6, colW - 12);
        g.save(); g.fillStyle = i === L.peakI ? pink : v ? 'rgba(255,106,213,.45)' : 'rgba(255,255,255,.12)';
        if (i === L.peakI && !LITE) { g.shadowColor = pink; g.shadowBlur = 24; }
        rr(g, x0 + i * colW + (colW - w) / 2, base - h, w, h, Math.min(8, w / 2)); g.fill(); g.restore();
      });
      // their song of each month, under its bar
      const cs = Math.min(110, colW - 8);
      L.songs.forEach((x, i) => {
        const cx = x0 + i * colW + (colW - cs) / 2, a = ap(tt, 1.6 + i * 0.06, 0.4);
        g.save(); g.globalAlpha = a;
        if (x) cover(g, picKey('s', x[0], x[1]), cx, base + 18, cs, { shadow: false });
        else { rr(g, cx, base + 18, cs, cs, 6); g.fillStyle = 'rgba(255,255,255,.08)'; g.fill(); }
        g.restore();
      });
      let y = base + 18 + cs + 52;
      if (L.peakLab) { T(g, t('sf_motif_peak_' + L.unit, { m: L.peakLab, n: fmt(L.peakN) }), 540, y, { size: 36, w: 700, align: 'center', a: ap(tt, 1.9), maxW: 940, lines: 1 }); y += 46; }
      T(g, t('sf_motif_songs_' + L.unit), 540, y, { size: 30, w: 400, f: F.s, align: 'center', a: ap(tt, 2.0), c: 'rgba(255,255,255,.6)', maxW: 940, lines: 1 });
      if (L.almost) T(g, L.almost[1] === L.n && L.n === L.of ? t('sf_motif_also_' + L.unit, { a: L.almost[0] }) : t('sf_motif_almost_' + L.unit, { a: L.almost[0], n: L.almost[1], of: L.of }),
        540, y + 60, { size: 34, w: 600, f: F.s, align: 'center', a: ap(tt, 2.3), c: 'rgba(255,255,255,.8)', maxW: 940, lines: 1 });
    };
    if (D.loyal) add('motif', t('sf_n_motif'), (g, tt) => {
      bg(g, tt, PALS[6]);
      if (D.loyal.counts) { motifNew(g, tt); return; }   // links saved before 2026-12-03 keep the old look
      cover(g, picKey('r', D.loyal.artist), 340, 400, 400, { round: true, a: ap(tt, 0.1, 0.6) });
      T(g, D.loyal.artist, 540, 960, { size: fit(g, D.loyal.artist, 110, 900), w: 800, align: 'center', a: ap(tt, 0.4), maxW: 940, lines: 1 });
      T(g, D.loyal.n === D.loyal.of ? t('sf_motif_every_' + D.loyal.unit) : t('sf_motif_most_' + D.loyal.unit, { n: D.loyal.n, of: D.loyal.of }), 540, 1040, { size: 48, w: 500, f: F.s, align: 'center', a: ap(tt, 0.6), maxW: 900 });
      const n = D.loyal.labels.length, sz = Math.min(110, (900 - (n - 1) * 10) / n), x0 = 540 - (n * sz + (n - 1) * 10) / 2;
      D.loyal.labels.forEach((l, i) => {
        const a = apb(tt, 0.8 + i * 0.08, 0.4);
        g.save(); g.translate(x0 + i * (sz + 10) + sz / 2, 1260); g.scale(Math.max(0, a), Math.max(0, a));
        g.beginPath(); g.arc(0, 0, sz / 2, 0, 7); g.fillStyle = D.loyal.on[i] ? '#ff6ad5' : 'rgba(255,255,255,.15)'; g.fill();
        T(g, l, 0, 12, { size: sz * 0.36, w: 700, f: F.m, align: 'center' }); g.restore();
      });
    }, { song: artistSong(D.loyal.artist) });

    // the streak slide (2026-12-03): the song's cover as a sleeve with the
    // record sliding out and a tonearm dropping on, the run as a calendar
    // that fills in, its dates, whether it's still going, plays in it, its
    // rank among all your streaks, and the artist streak as a scoreboard
    const replayNew = (g, tt) => {
      const S = D.streak, key = picKey('s', S.song, S.artist), fire = '#ffbb33';
      T(g, t('sf_replay_title'), 90, 400, { size: 64, w: 800, a: ap(tt, 0.1), maxW: 900, lines: 2 });
      // record slides out of the sleeve to the right, then the arm drops
      const slide = ap(tt, 0.35, 0.8), rcx = 300 + 360 * slide, rcy = 760, rr0 = 185;
      record(g, rcx, rcy, rr0, tt * 1.5, key);
      g.save(); g.globalAlpha = ap(tt, 0.15, 0.5);
      cover(g, key, 100, 570, 380); g.restore();
      const arm = ap(tt, 1.0, 0.6), px = 990, py = 560, ang = (1 - arm) * -0.5 + 0.62;   // pivot top-right; swings onto the record
      const ex = px - Math.sin(ang) * 345, ey = py + Math.cos(ang) * 345;
      g.save(); g.globalAlpha = ap(tt, 0.8, 0.3); g.lineCap = 'round';
      g.strokeStyle = '#cfd3da'; g.lineWidth = 12; g.beginPath(); g.moveTo(px, py); g.lineTo(ex, ey); g.stroke();
      g.fillStyle = '#cfd3da'; g.beginPath(); g.arc(px, py, 26, 0, 7); g.fill();
      g.fillStyle = '#8a8f98'; g.save(); g.translate(ex, ey); g.rotate(ang); rr(g, -16, -6, 32, 46, 6); g.fill(); g.restore();
      g.restore();
      // the song and the run
      let y = T(g, t('sf_replay_song', { s: S.song, n: S.songDays }), 90, 1060, { size: 64, w: 800, a: ap(tt, 0.7), maxW: 900, lines: 2 });
      y += 58;
      T(g, S.span + ' · ' + S.status + (S.going ? ' 🔥' : ''), 90, y, { size: 36, w: 700, a: ap(tt, 0.9), c: fire, maxW: 900, lines: 1 });
      y += 50;
      const perDay = Math.max(1, Math.round(S.runPlays / Math.max(1, S.cal)));
      T(g, t('sf_replay_plays', { n: fmt(S.runPlays), d: S.cal, p: perDay }), 90, y, { size: 32, w: 400, f: F.s, a: ap(tt, 1.0), c: 'rgba(255,255,255,.8)', maxW: 900, lines: 1 });
      y += 48;
      T(g, S.rank === 1 ? t('sf_replay_rank1') : t('sf_replay_rankn', { n: S.rank }), 90, y, { size: 34, w: 700, a: ap(tt, 1.1), c: '#fff', maxW: 900, lines: 1 });
      // the calendar: one square a day, filling in order; the last pulses while it's going
      y += 34;
      const n = S.cal, gap = 6, cols = n <= 30 ? Math.max(n, 10) : n <= 120 ? 30 : 45, rows = Math.ceil(n / cols);
      let sq = (900 - (cols - 1) * gap) / cols; const maxH = S.days >= 2 ? 170 : 300;
      if (rows * (sq + gap) > maxH) sq = maxH / rows - gap;
      for (let i = 0; i < n; i++) {
        const a = ap(tt, 1.2 + i * (1.0 / n), 0.15); if (a <= 0) continue;
        const last = i === n - 1 && S.going, pulse = last ? 0.6 + 0.4 * Math.abs(Math.sin(tt * 3)) : 1;
        g.save(); g.globalAlpha = a * pulse; g.fillStyle = last ? fire : '#ff8a3c';
        if (last && !LITE) { g.shadowColor = fire; g.shadowBlur = 20; }
        rr(g, 90 + (i % cols) * (sq + gap), y + Math.floor(i / cols) * (sq + gap), sq, sq, Math.min(6, sq / 4)); g.fill(); g.restore();
      }
      y += rows * (sq + gap) + 30;
      // the artist streak: photo, a big number, the words
      if (S.days >= 2) {
        const a = ap(tt, 2.0, 0.5), ps = 140;
        g.save(); g.globalAlpha = a;
        rr(g, 90, y, 900, ps + 40, 30); g.fillStyle = 'rgba(0,0,0,.22)'; g.fill();
        cover(g, picKey('r', S.dayArtist), 110, y + 20, ps, { round: true, shadow: false });
        T(g, '🔥', 110 + ps - 22, y + 20 + ps, { size: 44, align: 'center' });
        T(g, fmt(S.days), 290, y + 108, { size: 96, w: 800, c: fire });
        g.font = `800 96px ${F.d}`;
        const nx = 290 + g.measureText(fmt(S.days)).width + 24;
        T(g, t('sf_replay_artist2', { a: S.dayArtist }), Math.min(nx, 520), y + 100, { size: 34, w: 600, f: F.s, maxW: 990 - Math.min(nx, 520) - 20, lines: 2 });
        g.restore();
      }
    };
    if (D.streak) add('replay', t('sf_n_replay'), (g, tt) => {
      bg(g, tt, PALS[7]);
      if (D.streak.span) { replayNew(g, tt); return; }   // links saved before 2026-12-03 keep the old look
      T(g, t('sf_replay_title'), 90, 430, { size: 74, w: 800, a: ap(tt, 0.1), maxW: 900 });
      record(g, 540, 820, 300 * ap(tt, 0.2, 0.6), tt * 1.5, picKey('s', D.streak.song, D.streak.artist));
      T(g, t('sf_replay_song', { s: D.streak.song, n: D.streak.songDays }), 90, 1300, { size: 76, w: 800, a: ap(tt, 0.7), maxW: 900, lines: 3 });
      if (D.streak.days >= 2) T(g, t('sf_replay_artist', { n: D.streak.days, a: D.streak.dayArtist }) + ' 🔥', 90, 1560, { size: 46, w: 500, f: F.s, a: ap(tt, 1.0), maxW: 900, lines: 2 });
    }, { song: [D.streak.song, D.streak.artist] });

    add('runtime', nm('sf_n_runtime'), (g, tt) => {
      bg(g, tt, PALS[0]);
      T(g, t('sf_about'), 90, 480, { size: 52, w: 400, f: F.s, a: ap(tt, 0.1), c: 'rgba(255,255,255,.8)' });
      const n = D.minutes * (RM ? 1 : eo(clamp((tt - 0.2) / 1.4)));
      T(g, fmt(n), 90, 680, { size: fit(g, fmt(D.minutes), 260, 900), w: 800 });
      T(g, t('sf_runtime_min'), 90, 780, { size: 70, w: 300, f: F.s, a: ap(tt, 0.3) });
      const hrs = Math.round(D.minutes / 60), days = Math.max(1, Math.round(D.minutes / 1440));
      T(g, t('sf_runtime_line', { h: fmt(hrs), d: fmt(days) }), 90, 930, { size: 58, a: ap(tt, 1.4), maxW: 880 });
      const cols = 12, sz = 62, shown = Math.min(Math.max(1, Math.round(D.minutes / 1440)), 72);
      for (let i = 0; i < shown; i++) {
        const a = ap(tt, 1.5 + i * (0.9 / shown), 0.3); if (a <= 0) continue;
        g.globalAlpha = a; g.fillStyle = BRAND[i % 8]; g.beginPath(); g.arc(90 + (i % cols) * (sz + 12) + sz / 2, 1160 + Math.floor(i / cols) * (sz + 12) + sz / 2, sz / 2 * a, 0, 7); g.fill(); g.globalAlpha = 1;
      }
    }, { best: true });

    if (!W8 && D.topSongs.length >= 3) add('hits', t('sf_n_hits'), (g, tt) => { bg(g, tt, PALS[5]); rankRows(g, D.topSongs, tt, 400, 'song'); }, { long: true, song: tsSong, action: { label: t('sf_top_pl_btn'), run: () => sfTopPlOpen(D) } });
    if (W8 && W8.albums.length >= 3) add('records', t('sf_n_wk_albums'), (g, tt) => { bg(g, tt, PALS[1]); rankRows(g, W8.albums.map(x => [x.title, x.artist, x.plays]), tt, 400, 'album', W8.albums.map(x => x.mv)); }, { long: true, song: albumSong(W8.albums[0].title, W8.albums[0].artist) });
    else if (!W8 && D.topAlbums.length >= 3) add('records', t('sf_n_records'), (g, tt) => { bg(g, tt, PALS[1]); rankRows(g, D.topAlbums, tt, 400, 'album'); }, { long: true, song: albumSong(D.topAlbums[0][0], D.topAlbums[0][1]) });

    if (D.no1) add('topper', t('sf_n_topper'), (g, tt) => {
      bg(g, tt, PALS[2]);
      const y1 = T(g, D.no1.song, 90, 470, { size: fit(g, D.no1.song, 130, 900), w: 800, a: ap(tt, 0.1), maxW: 900, lines: 2 });
      const y2 = T(g, t(D.no1.n === 1 ? 'sf_topper_one' : 'sf_topper_line', { n: D.no1.n }), 90, y1 + 70, { size: 54, w: 600, a: ap(tt, 0.3), maxW: 900 });
      const n = D.no1.cells.length, cols = n > 30 ? 13 : n > 10 ? 10 : 5, sz = (900 - (cols - 1) * 10) / cols;
      D.no1.cells.forEach((c, i) => {
        const a = ap(tt, 0.5 + i * (1 / n), 0.25); if (a <= 0) return;
        g.globalAlpha = a; g.fillStyle = c.mine ? '#ff5a7a' : `hsla(${hash(c.k) % 360} 50% 60% / .35)`;
        rr(g, 90 + (i % cols) * (sz + 10), Math.max(760, y2 + 70) + Math.floor(i / cols) * (sz + 10), sz, sz, 10); g.fill(); g.globalAlpha = 1;
      });
      T(g, t(D.no1.count === 1 ? 'sf_topper_count_one' : 'sf_topper_count', { n: D.no1.count, p: D.inP }), 90, 1560, { size: 46, w: 500, f: F.s, a: ap(tt, 1.6), maxW: 900 });
    }, { song: [D.no1.song, D.no1.artist] });

    if (!W8 && D.bars.values.length >= 2) add('loudest', nm('sf_n_loudest'), (g, tt) => {
      bg(g, tt, PALS[3]);
      T(g, D.bars.title, 90, 430, { size: 86, w: 800, a: ap(tt, 0.1), maxW: 900 });
      const n = D.bars.values.length, max = Math.max(...D.bars.values), gap = 14, bw = (900 - gap * (n - 1)) / n;
      D.bars.values.forEach((v, i) => {
        const h = 720 * (v / max) * ap(tt, 0.4 + i * 0.07, 0.5);
        g.fillStyle = i === D.bars.peak ? '#ffbb33' : 'rgba(255,255,255,.3)';
        rr(g, 90 + i * (bw + gap), 1500 - h, bw, h, Math.min(18, bw / 3)); g.fill();
        T(g, D.bars.labels[i], 90 + i * (bw + gap) + bw / 2, 1560, { size: n > 10 ? 26 : 34, w: 600, f: F.m, align: 'center', c: 'rgba(255,255,255,.7)' });
      });
      const px = 90 + D.bars.peak * (bw + gap) + bw / 2;
      T(g, t('sf_n_plays', { n: fmt(D.bars.values[D.bars.peak]) }), Math.min(Math.max(px, 200), 880), 1500 - 720 - 26, { size: 34, w: 700, f: F.m, align: 'center', a: ap(tt, 1.3) });
    });


    if (D.genres) add('genre', t('sf_n_genre'), (g, tt) => {
      bg(g, tt, PALS[6]);
      T(g, t('sf_genre_head'), 90, 440, { size: 60, w: 500, f: F.s, a: ap(tt, 0.1), c: 'rgba(255,255,255,.8)' });
      let y1 = T(g, D.genres[0][0], 90, 580, { size: fit(g, D.genres[0][0], 150, 900), w: 800, a: ap(tt, 0.2), maxW: 900, lines: 1 });
      if (D.genres.length >= 3) y1 = T(g, t('sf_genre_more', { a: D.genres[1][0], b: D.genres[2][0] }), 90, y1 + 70, { size: 50, w: 600, a: ap(tt, 0.4), maxW: 900, lines: 2 });
      const cols = ['#ff6ad5', '#ffbb33', '#4da5eb', '#9be15d', '#ff8a3c'], k = ap(tt, 0.6, 1.0), by = Math.max(820, y1 + 80);
      const sum = D.genres.reduce((a, r) => a + r[1], 0); let x = 90;
      D.genres.forEach(([n, pc], i) => { const w = 900 * pc / sum * k; g.fillStyle = cols[i]; rr(g, x, by, Math.max(0, w - 6), 130, 18); g.fill(); x += w; });
      D.genres.forEach(([n, pc], i) => {
        const a = ap(tt, 1.0 + i * 0.15, 0.4), y = by + 270 + i * 105;
        g.globalAlpha = a; g.fillStyle = cols[i]; rr(g, 90, y - 50, 60, 60, 16); g.fill(); g.globalAlpha = 1;
        T(g, n, 180, y, { size: 54, w: 700, a, maxW: 640, lines: 1 }); T(g, pc + '%', 990, y, { size: 54, w: 700, f: F.m, align: 'right', a });
      });
    });

    // Moments (2026-12-03): a headline that sums it up, a line from the
    // period's start to its end with each moment's dot where it happened,
    // and per moment a picture (artist photo / the song's cover), the
    // number big, and the song that hit it
    const milesNew = (g, tt) => {
      const M = D.miles, n = M.length, gold = '#ffd25a';
      T(g, D.milesTitle, 90, 400, { size: 76, w: 800, a: ap(tt, 0.1), maxW: 900, lines: 2 });
      const y0 = 560, y1 = 1720, lx = 130;
      const lineY = (m, i) => m.pos == null ? y0 + (i + 0.5) * (y1 - y0) / n : y0 + Math.max(0, Math.min(1, m.pos)) * (y1 - y0);
      // the line, drawn down as the slide starts, with the month (week / year) marks
      const grow = ap(tt, 0.2, 1.0);
      g.fillStyle = 'rgba(255,255,255,.22)'; g.fillRect(lx - 3, y0, 6, (y1 - y0) * grow);
      if (D.id === 'year') for (let k = 0; k < 12; k++) {
        const yy = y0 + (k / 12) * (y1 - y0), mi = (k + (D.raw && D.raw.decNov ? 11 : 0)) % 12;
        g.save(); g.globalAlpha = ap(tt, 0.2 + k * 0.06, 0.3);
        g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(lx - 12, yy, 24, 3);
        T(g, monthShort(mi).slice(0, 1).toUpperCase(), lx - 30, yy + 10, { size: 24, w: 700, f: F.m, align: 'right', c: 'rgba(255,255,255,.55)' });
        g.restore();
      }
      // cards: as close to their dot as they can get without overlapping
      const ch = 206, gap = 14, top = 540, bottom = 1760;   // room for the song line on two lines
      const want = M.map((m, i) => lineY(m, i) - ch / 2);
      const yy = want.slice();
      for (let i = 0; i < n; i++) yy[i] = Math.max(yy[i], i ? yy[i - 1] + ch + gap : top);
      if (yy[n - 1] + ch > bottom) { yy[n - 1] = bottom - ch; for (let i = n - 2; i >= 0; i--) yy[i] = Math.min(yy[i], yy[i + 1] - ch - gap); }
      M.forEach((m, i) => {
        const a = ap(tt, 0.6 + i * 0.35, 0.4), dy = lineY(m, i), cy = yy[i], cx = 190;
        g.save(); g.globalAlpha = a;
        // the dot on the line + a thin leader to its card
        g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 3;
        g.beginPath(); g.moveTo(lx, dy); g.lineTo(cx - 6, cy + ch / 2); g.stroke();
        g.beginPath(); g.arc(lx, dy, 14 * Math.max(0, apb(tt, 0.6 + i * 0.35)), 0, 7); g.fillStyle = gold; g.fill();
        // the card
        rr(g, cx, cy, 990 - cx, ch, 28); g.fillStyle = 'rgba(0,0,0,.22)'; g.fill();
        const ps = 130, px = cx + 24, py = cy + (ch - ps) / 2;
        if (m.a) cover(g, picKey('r', m.a), px, py, ps, { round: true, shadow: false });
        else cover(g, picKey('s', m.song, m.songArtist), px, py, ps, { shadow: false });
        const tx = px + ps + 28, tw = 990 - tx - 24;
        // the number in gold, "plays" after it in white
        const pl = m.plays || m.num, rest = pl.startsWith(m.num) ? pl.slice(m.num.length) : '';
        T(g, rest ? m.num : pl, tx, cy + 74, { size: 62, w: 800, c: gold, maxW: tw, lines: 1 });
        if (rest) { g.font = `800 62px ${F.d}`; const nw = g.measureText(m.num).width + 14; T(g, rest.trim(), tx + nw, cy + 74, { size: 40, w: 700, maxW: Math.max(60, tw - nw), lines: 1 }); }
        // whose plays: wraps to a second line for a long name (then the song line keeps to one)
        const yN = T(g, m.name, tx, cy + 114, { size: 30, w: 700, maxW: tw, lines: 2, lh: 1.1 }), two = yN > cy + 135;
        T(g, m.detail, tx, yN + (two ? 30 : 34), { size: 26, w: 400, f: F.s, c: 'rgba(255,255,255,.75)', maxW: tw, lines: two ? 1 : 2, lh: 1.15 });
        g.restore();
      });
    };
    if (D.miles) add('keyscenes', t('sf_n_keyscenes'), (g, tt) => {
      bg(g, tt, PALS[4]);
      if (D.milesTitle && D.miles[0].num) { milesNew(g, tt); return; }   // links saved before 2026-12-03 keep the old look
      T(g, t('sf_n_keyscenes'), 90, 430, { size: 96, w: 800, a: ap(tt, 0.1), maxW: 900 });
      const gap = Math.min(330, 1000 / D.miles.length);
      g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(146, 640, 8, ap(tt, 0.3, 1.2) * (D.miles.length - 1) * gap);
      D.miles.forEach((m, i) => {
        const a = ap(tt, 0.4 + i * 0.4, 0.4), y = 640 + i * gap;
        g.save(); g.globalAlpha = a;
        g.beginPath(); g.arc(150, y, Math.max(0, 34 * apb(tt, 0.4 + i * 0.4)), 0, 7); g.fillStyle = '#4da5eb'; g.fill();
        T(g, m.date, 230, y - 10, { size: 34, w: 600, f: F.m, c: 'rgba(255,255,255,.7)' });
        T(g, m.text, 230, y + 60, { size: 54, w: 700, maxW: 760, lines: 2 }); g.restore();
      });
    }, { song: milesSong() });

    if (D.certs) add('plaques', t('sf_n_plaques'), (g, tt) => {
      bg(g, tt, PALS[3]);
      // metal of each level: [light, mid, dark, light again] for the body (2026-12-01: shinier)
      const METAL = { diamond: ['#f2fdff', '#a6e6f8', '#4fb4d8', '#e6fbff'], plat: ['#ffffff', '#cfd4dd', '#7b8392', '#eef1f6'], gold: ['#fff1b0', '#e0aa22', '#8a5a00', '#ffd76a'] };
      const TIER_C = { diamond: '#9be3f7', plat: '#dfe3ea', gold: '#f2c14e' };
      // a four-point twinkle
      const star = (x, y, s, a) => {
        if (s <= 0 || a <= 0) return;
        g.save(); g.globalAlpha *= a; g.translate(x, y); g.fillStyle = '#fff';
        g.beginPath(); g.moveTo(0, -s); g.quadraticCurveTo(0, 0, s, 0); g.quadraticCurveTo(0, 0, 0, s); g.quadraticCurveTo(0, 0, -s, 0); g.quadraticCurveTo(0, 0, 0, -s); g.fill();
        g.globalAlpha *= 0.5; g.beginPath(); g.arc(0, 0, s * 0.35, 0, 7); g.fill(); g.restore();
      };
      const disc = (cx, cy, r, kind, a, i) => {
        if (a <= 0) return;
        const m = METAL[kind];
        g.save(); g.globalAlpha = a; g.translate(cx, cy);
        // soft glow of the metal's colour behind the record
        const gl = g.createRadialGradient(0, 0, r * 0.6, 0, 0, r * 1.35); gl.addColorStop(0, TIER_C[kind] + '55'); gl.addColorStop(1, TIER_C[kind] + '00');
        g.fillStyle = gl; g.beginPath(); g.arc(0, 0, r * 1.35, 0, 7); g.fill();
        // the spinning body: metal gradient + grooves (+ a rainbow film on diamond)
        g.save(); g.rotate(RM ? 0 : tt * 0.4);
        const gr = g.createLinearGradient(-r, -r, r, r);
        gr.addColorStop(0, m[0]); gr.addColorStop(0.35, m[1]); gr.addColorStop(0.65, m[2]); gr.addColorStop(1, m[3]);
        g.beginPath(); g.arc(0, 0, r, 0, 7); g.fillStyle = gr; g.fill();
        if (kind === 'diamond' && g.createConicGradient) {
          const ir = g.createConicGradient(0, 0, 0), film = ['#ff9de255', '#9de8ff55', '#c8a8ff55', '#a8ffd855', '#ff9de255'];
          film.forEach((c, j) => ir.addColorStop(j / (film.length - 1), c));
          g.fillStyle = ir; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
        }
        g.strokeStyle = 'rgba(0,0,0,.13)'; g.lineWidth = 2; for (let q = r * 0.4; q < r; q += 9) { g.beginPath(); g.arc(0, 0, q, 0, 7); g.stroke(); }
        g.restore();
        // light that stays put while the record turns: two bright wedges, like a lamp on real vinyl
        g.save(); g.beginPath(); g.arc(0, 0, r, 0, 7); g.clip();
        if (g.createConicGradient) {
          const cg = g.createConicGradient(-0.9, 0, 0), w0 = 'rgba(255,255,255,0)';
          [[0, w0], [0.07, 'rgba(255,255,255,.6)'], [0.15, w0], [0.5, w0], [0.57, 'rgba(255,255,255,.45)'], [0.65, w0], [1, w0]].forEach(([o, c]) => cg.addColorStop(o, c));
          g.fillStyle = cg; g.fillRect(-r, -r, r * 2, r * 2);
        }
        // a glint that sweeps across every couple of seconds, each record in turn
        const p = RM ? 0.5 : ((tt * 0.55 + i * 0.35) % 2.2), gx = (p - 0.5) * r * 3;
        g.rotate(-0.6);
        const lg = g.createLinearGradient(gx - r * 0.4, 0, gx + r * 0.4, 0);
        lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(0.5, 'rgba(255,255,255,.75)'); lg.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = lg; g.fillRect(-r * 2, -r * 2, r * 4, r * 4);
        g.restore();
        // bright rim + the centre label in the level's colour
        g.beginPath(); g.arc(0, 0, r - 1.5, 0, 7); g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 3; g.stroke();
        g.beginPath(); g.arc(0, 0, r * 0.2, 0, 7); g.fillStyle = TIER_C[kind]; g.fill();
        g.beginPath(); g.arc(0, 0, r * 0.14, 0, 7); g.fillStyle = '#111'; g.fill();
        // twinkles round the edge: diamond sparkles most
        const ns = kind === 'diamond' ? 6 : kind === 'plat' ? 4 : 3;
        for (let j = 0; j < ns; j++) {
          const hh = hash(kind + j), ang = (hh % 628) / 100, d = r * (0.55 + ((hh >>> 9) % 60) / 100);
          const tw = RM ? 0.6 : Math.max(0, Math.sin(tt * 2.4 + j * 1.7 + i));
          star(Math.cos(ang) * d, Math.sin(ang) * d, (10 + (hh >>> 4) % 14) * tw, tw);
        }
        g.restore();
      };
      const tiers = [['diamond', D.certs.diamond, t('sf_diamond')], ['plat', D.certs.plat, t('cert_plat')], ['gold', D.certs.gold, t('cert_gold')]].filter(x => x[1] > 0);
      const n = tiers.length, r = n === 3 ? 132 : 190, sp = W / (n + 1);   // 3 records: small enough not to overlap
      tiers.forEach(([k, c, l], i) => {
        const cx = sp * (i + 1);
        disc(cx, 680, r, k, ap(tt, 0.1 + i * 0.2, 0.6), i);
        T(g, fmt(c), cx, 680 + r + 150, { size: 120, w: 800, align: 'center', a: ap(tt, 0.6 + i * 0.1) });
        T(g, l, cx, 680 + r + 210, { size: 38, w: 500, f: F.s, align: 'center', a: ap(tt, 0.7 + i * 0.1), maxW: sp - 20, lines: 1 });
      });
      T(g, t('sf_plaques_line'), 540, 1150, { size: 40, w: 400, f: F.s, align: 'center', a: ap(tt, 1.0), c: 'rgba(255,255,255,.75)', maxW: 900 });
      // The top plaque (2026-12-01): its cover, edged in its level's colour, then
      // "X went Double Diamond" and the artist (with photo) beside it
      const bk = D.certs.tier || 'gold', ba = ap(tt, 1.2, 0.6), bs = 170, bx = 90, by = 1205;
      g.save(); g.globalAlpha = ba; g.translate((1 - ba) * -50, 0);
      cover(g, picKey('s', D.certs.best, D.certs.artist), bx, by, bs);
      g.strokeStyle = TIER_C[bk]; g.lineWidth = 5; g.strokeRect(bx, by, bs, bs);
      g.restore();
      const btx = bx + bs + 34, btw = 990 - btx;
      const yb = T(g, t('sf_plaques_best', { s: D.certs.best, l: D.certs.level }), btx, by + 58, { size: 50, w: 700, a: ap(tt, 1.35), maxW: btw, lines: 2 });
      const par = 24, pay = yb + 52;
      g.save(); g.globalAlpha = ap(tt, 1.5); cover(g, picKey('r', D.certs.artist), btx, pay - par - 9, par * 2, { round: true, shadow: false }); g.restore();
      T(g, D.certs.artist, btx + par * 2 + 14, pay, { size: 36, w: 500, f: F.s, c: 'rgba(255,255,255,.85)', a: ap(tt, 1.5), maxW: btw - par * 2 - 14, lines: 1 });

      // The collage (2026-12-01): every certified song's cover sliding left → right
      // in three rows — the bottom row whole, coming apart upward toward the text,
      // like the cover screen's wall. Each tile is edged in its level's colour.
      const L = D.certs.list || [];
      if (L.length) {
        // drawn on a side canvas first, then faded out at both sides and the
        // bottom with a mask, so tiles melt in and out with no hard edges
        const main = g;
        // Only the strip the rows sit in (y 1360–1860), not the whole 1080×1920
        // frame: a full-size side canvas cleared, masked and copied every frame
        // made this the slowest screen by far. Phones (LITE) draw it at half size.
        const PY = 1360, PH = 500, pk = LITE ? 0.5 : 1;
        if (!sfPlaqueCv) sfPlaqueCv = document.createElement('canvas');
        if (sfPlaqueCv.width !== W * pk) { sfPlaqueCv.width = W * pk; sfPlaqueCv.height = PH * pk; }
        g = sfPlaqueCv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, sfPlaqueCv.width, sfPlaqueCv.height);
        g.setTransform(pk, 0, 0, pk, 0, -PY * pk);   // frame coordinates below still work as before
        const ca = ap(tt, 1.0, 0.8), size = 118, cols = Math.ceil(W / size) + 2, span = cols * size;
        const ROWS = [{ y: 1680, solid: 1, speed: 55 }, { y: 1560, solid: 0.6, speed: 70 }, { y: 1455, solid: 0.25, speed: 88 }];
        ROWS.forEach((row, ri) => {
          const loose = 1 - row.solid;
          for (let c = 0; c < cols; c++) {
            const hh = hash('pq' + ri + '|' + c), rnd = k => ((hh >>> k) % 1000) / 1000;
            if (rnd(1) > row.solid * 0.9 + 0.1) continue;                     // gaps grow toward the top
            const it = L[(c * 3 + ri * 7) % L.length];
            const x = ((c * size + (RM ? 0 : tt * row.speed)) % span) - size;  // wraps round
            const s2 = size * (1 - loose * (0.2 + rnd(3) * 0.4));
            const dy = -loose * size * rnd(5) * 0.5 + (RM ? 0 : Math.sin(tt * 1.3 + c) * 6 * loose);
            const rot = (rnd(7) - 0.5) * loose * 40 * Math.PI / 180;
            g.save(); g.globalAlpha = ca * (0.95 - loose * 0.5);
            g.translate(x + size / 2, row.y + size / 2 + dy); g.rotate(rot);
            cover(g, picKey('s', it[0], it[1]), -s2 / 2 + 3, -s2 / 2 + 3, s2 - 6, { shadow: false });
            g.strokeStyle = TIER_C[it[2]]; g.lineWidth = 4; g.strokeRect(-s2 / 2 + 3, -s2 / 2 + 3, s2 - 6, s2 - 6);
            g.restore();
          }
        });
        // the mask: keep the middle, fade to nothing at both sides and below the bottom row
        g.globalCompositeOperation = 'destination-in';
        const hx = g.createLinearGradient(0, 0, W, 0);
        hx.addColorStop(0, 'rgba(0,0,0,0)'); hx.addColorStop(0.14, '#000'); hx.addColorStop(0.86, '#000'); hx.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = hx; g.fillRect(0, PY, W, PH);
        const vy = g.createLinearGradient(0, 1740, 0, 1850);
        vy.addColorStop(0, '#000'); vy.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = vy; g.fillRect(0, PY, W, PH);
        g.globalCompositeOperation = 'source-over';
        g = main; g.drawImage(sfPlaqueCv, 0, PY, W, PH);
      }
    });

    // Your favourite album (2026-12-03): a big cover with a record peeking
    // out behind it, the rating ring stuck on its corner ("/10", "your
    // rating", gold + "Masterpiece" for a 10), its place on the all-time
    // album chart, a line on when you rated it (or how the tie was split),
    // then the tied albums ranked by plays — or, one winner, its songs
    const criticsNew = (g, tt) => {
      const Rt = D.rating, perfect = Rt.score >= 10, ringC = perfect ? '#ffd25a' : '#28d2c4';
      const fmt1 = v => v.toLocaleString(loc(), { minimumFractionDigits: 1, maximumFractionDigits: 1 });
      const akey = picKey('a', Rt.album, Rt.artist);
      // the record slides out to the right from behind the cover
      record(g, 330 + 300 * ap(tt, 0.3, 0.8), 600, 230, tt * 1.2, akey);
      g.save(); g.globalAlpha = ap(tt, 0.1, 0.5); cover(g, akey, 90, 360, 480); g.restore();
      // the rating sticker on the cover's corner
      const cx = 560, cy = 800, r = 118, pr = ap(tt, 0.5, 1.1) * Rt.score / 10, pop = apb(tt, 0.45, 0.5);
      g.save(); g.translate(cx, cy); g.scale(pop, pop);
      g.beginPath(); g.arc(0, 0, r + 26, 0, 7); g.fillStyle = 'rgba(6,20,28,.92)'; g.fill();
      g.lineWidth = 22; g.lineCap = 'round';
      g.beginPath(); g.arc(0, 0, r, 0, 7); g.strokeStyle = 'rgba(255,255,255,.14)'; g.stroke();
      if (perfect && !LITE) { g.shadowColor = ringC; g.shadowBlur = 30; }
      g.beginPath(); g.arc(0, 0, r, -Math.PI / 2, -Math.PI / 2 + pr * Math.PI * 2); g.strokeStyle = ringC; g.stroke(); g.shadowBlur = 0;
      const sc = fmt1(Rt.score * (RM ? 1 : clamp((tt - 0.5) / 1.1)));
      g.font = `800 76px ${F.d}`; const sw = g.measureText(sc).width;
      T(g, sc, -16, 14, { size: 76, w: 800, align: 'center' });
      T(g, '/10', -16 + sw / 2 + 6, 14, { size: 30, w: 700, c: 'rgba(255,255,255,.7)' });
      T(g, t('sf_rate_yours').toUpperCase(), 0, 58, { size: 20, w: 700, f: F.m, ls: '3px', align: 'center', c: 'rgba(255,255,255,.7)' });
      g.restore();
      if (perfect) {
        // sparkles round the ring + the badge above it
        for (let i = 0; i < 6; i++) {
          const an = i * 1.05 + tt * 0.6, d = r + 60 + 12 * Math.sin(tt * 3 + i), a = ap(tt, 1.2 + i * 0.08, 0.3) * (0.5 + 0.5 * Math.abs(Math.sin(tt * 2 + i)));
          g.save(); g.globalAlpha = a; g.translate(cx + Math.cos(an) * d, cy + Math.sin(an) * d); g.rotate(tt + i);
          g.beginPath(); for (let k = 0; k < 8; k++) { const rr2 = k % 2 ? 5 : 16, a2 = k * Math.PI / 4; g.lineTo(Math.cos(a2) * rr2, Math.sin(a2) * rr2); } g.closePath(); g.fillStyle = ringC; g.fill(); g.restore();
        }
        const bt = t('sf_rate_master').toUpperCase();
        g.save(); g.globalAlpha = ap(tt, 1.3, 0.4); g.font = `700 26px ${F.m}`; const bw = g.measureText(bt).width + 50;
        rr(g, cx - bw / 2, cy - r - 92, bw, 50, 25); g.fillStyle = ringC; g.fill();
        T(g, bt, cx, cy - r - 58, { size: 26, w: 700, f: F.m, ls: '3px', align: 'center', c: '#1b1405' }); g.restore();
      }
      // the album, the artist, its all-time place, the line
      let y = T(g, Rt.album, 90, 1040, { size: fit(g, Rt.album, 90, 900), w: 800, a: ap(tt, 0.8), maxW: 900, lines: 2 });
      y = T(g, Rt.artist, 90, y + 52, { size: 40, w: 400, f: F.s, a: ap(tt, 0.9), c: 'rgba(255,255,255,.8)', lines: 1, maxW: 900 });
      const bits = [Rt.rank ? t('sf_rate_rank', { n: Rt.rank }) : '', t('sf_n_plays', { n: fmt(Rt.plays) }) + ' · ' + D.label].filter(Boolean);
      y = T(g, bits.join(' · '), 90, y + 50, { size: 30, w: 700, a: ap(tt, 1.0), c: ringC, maxW: 900, lines: 2 });
      if (Rt.line) y = T(g, Rt.line, 90, y + 50, { size: 32, w: 500, f: F.s, a: ap(tt, 1.1), c: 'rgba(255,255,255,.85)', maxW: 900, lines: 2 });
      y += 40;
      if (Rt.ties) {
        // the tie, ranked by plays
        const rh = Math.min(96, (1700 - y) / Rt.ties.length);   // clear of the logo
        Rt.ties.forEach((x, i) => {
          const a = ap(tt, 1.3 + i * 0.15, 0.4), yy = y + i * rh, cs = rh - 16;
          g.save(); g.globalAlpha = a;
          if (i === 0) { rr(g, 80, yy - 6, 920, rh - 4, 18); g.fillStyle = 'rgba(255,255,255,.08)'; g.fill(); }
          T(g, String(i + 1), 120, yy + cs * 0.68, { size: Math.min(44, cs * 0.6), w: 800, align: 'center', c: i === 0 ? ringC : 'rgba(255,255,255,.7)' });
          cover(g, picKey('a', x[0], x[1]), 160, yy, cs, { shadow: false });
          T(g, x[0], 160 + cs + 24, yy + cs * 0.45, { size: Math.min(36, cs * 0.45), w: 700, maxW: 560 - cs, lines: 1 });
          T(g, x[1], 160 + cs + 24, yy + cs * 0.85, { size: Math.min(26, cs * 0.33), w: 400, f: F.s, c: 'rgba(255,255,255,.7)', maxW: 560 - cs, lines: 1 });
          T(g, t('sf_n_plays', { n: fmt(x[2]) }), 985, yy + cs * 0.65, { size: 28, w: 700, f: F.s, align: 'right', c: 'rgba(255,255,255,.85)' });
          g.restore();
        });
      } else if (Rt.tracks && Rt.tracks.length) {
        // one winner: its songs, your rating for each as a bar
        y += 16;
        T(g, t('sf_rate_tracks').toUpperCase(), 90, y, { size: 24, w: 700, f: F.m, ls: '4px', a: ap(tt, 1.2), c: 'rgba(255,255,255,.6)' });
        y += 22;
        const n = Rt.tracks.length, rh = Math.min(62, (1760 - y) / n), bx = 600, bw = 300;
        Rt.tracks.forEach((x, i) => {
          const a = ap(tt, 1.3 + i * 0.1, 0.4), yy = y + i * rh + rh * 0.7, best = i === 0;
          g.save(); g.globalAlpha = a;
          T(g, x[0], 90, yy, { size: 30, w: best ? 800 : 500, f: best ? F.d : F.s, maxW: bx - 110, lines: 1, c: best ? '#fff' : 'rgba(255,255,255,.85)' });
          rr(g, bx, yy - 20, bw, 16, 8); g.fillStyle = 'rgba(255,255,255,.12)'; g.fill();
          rr(g, bx, yy - 20, Math.max(16, bw * (x[1] / 10) * ap(tt, 1.4 + i * 0.1, 0.5)), 16, 8); g.fillStyle = best ? ringC : 'rgba(40,210,196,.6)'; g.fill();
          T(g, fmt1(x[1]), 990, yy, { size: 30, w: 800, align: 'right', c: best ? ringC : '#fff' });
          g.restore();
        });
      }
    };
    if (D.rating) add('critics', t('sf_n_critics'), (g, tt) => {
      bg(g, tt, PALS[1]);
      if (D.rating.v2) { criticsNew(g, tt); return; }   // links saved before 2026-12-03 keep the old look
      cover(g, picKey('a', D.rating.album, D.rating.artist), 90, 420, 420, { a: ap(tt, 0.1, 0.6) });
      const pr = ap(tt, 0.4, 1.1) * D.rating.score / 10;
      g.lineWidth = 34; g.lineCap = 'round';
      g.beginPath(); g.arc(780, 630, 170, 0, 7); g.strokeStyle = 'rgba(255,255,255,.15)'; g.stroke();
      g.beginPath(); g.arc(780, 630, 170, -Math.PI / 2, -Math.PI / 2 + pr * Math.PI * 2); g.strokeStyle = '#28d2c4'; g.stroke();
      T(g, (D.rating.score * (RM ? 1 : clamp((tt - 0.4) / 1.1))).toLocaleString(loc(), { minimumFractionDigits: 1, maximumFractionDigits: 1 }), 780, 670, { size: 110, w: 800, align: 'center' });
      const y1 = T(g, D.rating.album, 90, 1060, { size: fit(g, D.rating.album, 120, 900), w: 800, a: ap(tt, 0.8), maxW: 900, lines: 2 });
      const y2 = T(g, D.rating.artist, 90, y1 + 60, { size: 48, w: 400, f: F.s, a: ap(tt, 0.9), c: 'rgba(255,255,255,.8)', lines: 1 });
      T(g, t('sf_critics_line'), 90, y2 + 110, { size: 44, w: 500, f: F.s, a: ap(tt, 1.2), c: 'rgba(255,255,255,.7)', maxW: 900 });
    }, { song: albumSong(D.rating.album, D.rating.artist) });

    // one awards screen, used twice: real-life wins, then your My Grammys picks.
    // Each winner row has the artist's photo; the screen plays the first winner's top song.
    const awardsScreen = (A, emoji, oneKey, manyKey, pal) => (g, tt) => {
      bg(g, tt, PALS[pal]);
      // a little higher than before so five winner rows fit above the corner mark
      T(g, emoji, 90, 530, { size: 150, f: 'sans-serif', a: ap(tt, 0.1) });
      const y1 = T(g, t(A.n === 1 ? oneKey : manyKey, { n: fmt(A.n) }), 90, 700, { size: 86, w: 800, a: ap(tt, 0.3), maxW: 900, lines: 3 });
      A.list.forEach((l, i) => {
        const a = ap(tt, 0.9 + i * 0.22, 0.4), y = Math.max(1080, y1 + 180) + i * 140;
        g.save(); g.globalAlpha = a; g.fillStyle = 'rgba(0,0,0,.25)'; rr(g, 90, y - 85, 900, 122, 24); g.fill();
        cover(g, picKey('r', l.artist), 110, y - 72, 96, { round: true, shadow: false });
        T(g, l.artist, 235, y - 30, { size: 42, w: 700, maxW: 730, lines: 1 });
        T(g, `${l.category} · ${l.show} ${l.year}`, 235, y + 16, { size: 30, w: 400, f: F.s, c: 'rgba(255,255,255,.75)', maxW: 730, lines: 1 }); g.restore();
      });
    };
    if (D.awards) add('awards', t('sf_n_awards'), awardsScreen(D.awards, '🏆', 'sf_awards_one', 'sf_awards_line', 3), { song: D.awards.list[0] ? artistSong(D.awards.list[0].artist) : null });
    if (D.myAwards) add('myawards', t('sf_n_myawards'), awardsScreen(D.myAwards, '⭐', 'sf_myawards_one', 'sf_myawards_line', 6), { song: D.myAwards.list[0] ? artistSong(D.myAwards.list[0].artist) : null });

    if (!W8 && D.compare) add('sequel', t('sf_n_sequel', { p: D.compare.prev }), (g, tt) => {
      bg(g, tt, PALS[5]);
      const up = D.compare.pct >= 0, pct = Math.abs(D.compare.pct);
      T(g, (up ? '+' : '−') + Math.round(pct * (RM ? 1 : clamp((tt - 0.2) / 1))) + '%', 90, 640, { size: 260, w: 800 });
      T(g, t(up ? 'sf_seq_more' : 'sf_seq_less', { p: D.compare.prev }), 90, 740, { size: 60, w: 600, a: ap(tt, 0.3), maxW: 900 });
      const mx = Math.max(D.plays, D.compare.prevPlays);
      [[D.compare.prev, D.compare.prevPlays, 'rgba(255,255,255,.35)', '#fff'], [D.label, D.plays, '#9be15d', '#0f1d0c']].forEach(([l, v, c, tc], i) => {
        // a bar is never shorter than its own words (2026-12-02: "your usual
        // day 18" on a short bar spilled its number out past the end)
        const txt = l + '  ' + fmt(v);
        g.save(); g.font = `700 40px ${F.m}`; const tw = g.measureText(txt).width + 60; g.restore();
        const y = 900 + i * 180, w = Math.max(820 * (v / mx), Math.min(820, tw)) * ap(tt, 0.5 + i * 0.3, 0.8);
        g.fillStyle = c; rr(g, 90, y, Math.max(w, 1), 110, 24); g.fill();
        T(g, txt, 120, y + 72, { size: 40, w: 700, f: F.m, c: w >= tw ? tc : '#fff', a: ap(tt, 0.9 + i * 0.3) });
      });
      // 2026-12-03: the top artists as photos, not just a line — last
      // period's on the left, an arrow, this one's on the right (wearing the
      // crown); the same artist both times stands alone in the middle
      if (D.compare.prevTop) {
        const a = ap(tt, 1.3, 0.6), ps = 200, py = 1270, nameY = py + ps + 62;   // the crown clears the bars above
        const face = (name, cx, lab, now) => {
          g.save(); g.globalAlpha = a * (now ? 1 : 0.75);
          g.beginPath(); g.arc(cx, py + ps / 2, ps / 2 + 8, 0, 7); g.fillStyle = now ? '#9be15d' : 'rgba(255,255,255,.35)'; g.fill();
          cover(g, picKey('r', name), cx - ps / 2, py, ps, { round: true, shadow: false });
          if (now) T(g, '👑', cx, py - 6, { size: 70, align: 'center' });
          T(g, lab, cx, nameY, { size: 30, w: 700, f: F.m, ls: '4px', align: 'center', c: now ? '#9be15d' : 'rgba(255,255,255,.7)', maxW: 380, lines: 1 });
          T(g, name, cx, nameY + 50, { size: 40, w: 700, align: 'center', maxW: 400, lines: 1 });
          g.restore();
        };
        if (D.compare.same) face(ta[0], 540, D.compare.prev + ' · ' + D.label, true);
        else {
          face(D.compare.prevTop, 270, D.compare.prev, false); face(ta[0], 810, D.label, true);
          // the arrow between them, drawn in as the slide goes
          const ax = 430, aw = 220 * ap(tt, 1.6, 0.5), ay = py + ps / 2;
          g.save(); g.globalAlpha = a; g.strokeStyle = '#fff'; g.lineWidth = 10; g.lineCap = 'round'; g.lineJoin = 'round';
          g.beginPath(); g.moveTo(ax, ay); g.lineTo(ax + aw, ay); if (aw > 40) { g.moveTo(ax + aw - 30, ay - 28); g.lineTo(ax + aw, ay); g.lineTo(ax + aw - 30, ay + 28); } g.stroke(); g.restore();
        }
        T(g, D.compare.same ? t('sf_seq_same', { a: ta[0] }) : t('sf_seq_new', { a: ta[0], b: D.compare.prevTop }), 540, nameY + 140, { size: 44, w: 700, align: 'center', a: ap(tt, 1.9), maxW: 900, lines: 2 });
      }
    // the line at the bottom names the top artist, so their top song plays
    // (2026-12-01, the user's ask); without that line the music carries on
    }, { song: D.compare.prevTop ? artistSong(ta[0]) : null });

    /* ── THE WEEK AS A CHART SHOW (2026-12-02) ──
       The user found the weekly soundtrack too much like the year's. A week
       now plays like a chart countdown on the radio: how the week grew next to
       the ones before, the countdown from #10 with every move since last week,
       the #1 reveal, the biggest climber and the hottest debut. The fun facts
       (late nights, the weekend, new artists…) follow after. */
    if (W8) {
      // Week over week: this week's plays next to the 7 weeks before it
      add('wk_growth', t('sf_n_wk_growth'), (g, tt) => {
        bg(g, tt, PALS[3]);
        const pc = W8.pct, up = pc == null || pc >= 0;
        if (pc != null) {
          T(g, (up ? '+' : '−') + Math.round(Math.abs(pc) * (RM ? 1 : clamp((tt - 0.2) / 1))) + '%', 90, 600, { size: 220, w: 800, c: up ? '#9be15d' : '#ff8a9e' });
          T(g, t(up ? 'sf_seq_more' : 'sf_seq_less', { p: t('sf_prev_week') }), 90, 700, { size: 50, w: 600, a: ap(tt, 0.3), maxW: 900, lines: 2 });
        } else {
          // no plays the week before: the week's own number instead
          T(g, fmt(W8.plays), 90, 600, { size: 220, w: 800 });
          T(g, t('sf_wk_plays_week'), 90, 700, { size: 54, w: 600, a: ap(tt, 0.3), maxW: 900, lines: 1 });
        }
        // the bars: this week gold, last week brighter than the rest
        const n = W8.trend.length, gap = 16, bw = (900 - gap * (n - 1)) / n, base = 1290, mh = 420;
        const mx = Math.max(...W8.trend.map(x => x.v), 1);
        W8.trend.forEach((x, i) => {
          const cur = i === n - 1, last = i === n - 2, bx = 90 + i * (bw + gap);
          const h = Math.max(6, mh * (x.v / mx)) * ap(tt, 0.5 + i * 0.09, 0.5);
          g.fillStyle = cur ? '#ffbb33' : last ? 'rgba(255,255,255,.6)' : 'rgba(255,255,255,.25)';
          rr(g, bx, base - h, bw, h, 14); g.fill();
          if (cur || last) T(g, fmt(x.v), bx + bw / 2, base - h - 22, { size: 32, w: 700, f: F.m, align: 'center', a: ap(tt, 1.2), c: cur ? '#ffbb33' : '#fff' });
          T(g, x.lab, bx + bw / 2, base + 50, { size: 24, w: cur ? 800 : 600, f: F.m, align: 'center', c: cur ? '#ffbb33' : 'rgba(255,255,255,.65)', maxW: bw + gap, lines: 1 });
        });
        // up to three lines about the week, as outlined pills
        const lines = [];
        lines.push('#' + fmt(W8.rank) + ' ' + t('sf_hi_rank_week', { n: fmt(W8.weeks) }));
        if (W8.upRun >= 2) lines.push(t('sf_wk_uprun', { n: W8.upRun }));
        else if (W8.avgPct != null && W8.avgPct !== 0) lines.push(t(W8.avgPct > 0 ? 'sf_wk_avg_up' : 'sf_wk_avg_down', { p: Math.abs(W8.avgPct) }));
        if (D.highs && D.highs.newSongs) lines.push(fmt(D.highs.newSongs) + ' ' + t(D.highs.newSongs === 1 ? 'sf_hi_new_one' : 'sf_hi_new'));
        lines.forEach((s, i) => {
          const a = ap(tt, 1.4 + i * 0.25, 0.4), y = 1420 + i * 105;
          g.save(); g.globalAlpha = a; g.font = `600 40px ${F.s}`; const w = Math.min(900, g.measureText(s).width + 70);
          rr(g, 90, y, w, 82, 41); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 3; g.stroke();
          T(g, s, 125, y + 56, { size: 40, w: 600, f: F.s, maxW: 830, lines: 1 }); g.restore();
        });
      }, { best: true, song: artistSong(ta[0]) });

      // The countdown: #10 up to #2, each with its move; #1 stays a secret
      const cd = W8.top10;
      if (cd.length >= 3) add('wk_countdown', t('sf_n_wk_countdown'), (g, tt) => {
        bg(g, tt, PALS[0]);
        const n = cd.length, step = 122, y0 = 370, cs = 100;
        cd.forEach((x, i) => {
          // revealed from the bottom up; #1 last of all, as a mystery row
          const a = ap(tt, 0.3 + (n - 1 - i) * 0.3, 0.4); if (a <= 0) return;
          const y = y0 + i * step, mid = y + cs / 2;
          g.save(); g.globalAlpha = a; g.translate((1 - a) * 120, 0);
          T(g, String(x.rank), 175, mid + 20, { size: 56, w: 800, align: 'right', c: i === 0 ? '#ffbb33' : '#fff' });
          if (i === 0) {
            // the #1 row: a dark card with a question mark, revealed on the next screen
            g.fillStyle = 'rgba(0,0,0,.35)'; rr(g, 200, y, 790, cs, 22); g.fill();
            g.strokeStyle = '#ffbb33'; g.lineWidth = 3; g.stroke();
            T(g, '?', 260, mid + 30, { size: 80, w: 800, align: 'center', c: '#ffbb33' });
            T(g, t('sf_wk_mystery'), 330, mid + 14, { size: 40, w: 700, maxW: 640, lines: 1, c: 'rgba(255,255,255,.85)' });
          } else {
            moveBadge(g, x.mv, 200, mid - 20, 40);
            cover(g, picKey('s', x.title, x.artist), 340, y, cs, { shadow: false });
            T(g, x.title, 465, mid - 4, { size: fit(g, x.title, 40, 360, 700), w: 700, maxW: 360, lines: 1 });
            T(g, x.artist, 465, mid + 38, { size: 28, w: 400, f: F.s, c: 'rgba(255,255,255,.7)', maxW: 360, lines: 1 });
            T(g, fmt(x.plays), 990, mid + 4, { size: 40, w: 800, f: F.m, align: 'right' });
            T(g, t(x.woc === 1 ? 'sf_wk_woc_short_one' : 'sf_wk_woc_short', { n: x.woc }), 990, mid + 40, { size: 22, w: 600, f: F.m, align: 'right', c: 'rgba(255,255,255,.6)', maxW: 150, lines: 1 });
          }
          g.restore();
        });
        // who came, who came back, who left
        T(g, t('sf_wk_cd_foot', { n: fmt(W8.newCount), r: fmt(W8.reCount), d: fmt(W8.dropped) }), 90, y0 + n * step + 50, { size: 34, w: 500, f: F.s, a: ap(tt, 0.3 + n * 0.3), c: 'rgba(255,255,255,.75)', maxW: 900, lines: 1 });
      }, { best: true, long: true, song: cd[1] ? [cd[1].title, cd[1].artist, cd[1].album] : tsSong, action: { label: t('sf_top_pl_btn'), run: () => sfTopPlOpen(D) } });

      // The #1 reveal: the record, the song, how it got there and its chart run
      const n1 = W8.no1, L1 = W8.lastNo1, k1 = picKey('s', n1.title, n1.artist);
      const n1Line = n1.mv === 'new' ? t('sf_wk_top_debut')
        : n1.wks1 === 1 ? (L1 && L1.k !== n1.k ? t('sf_wk_top_new', { s: L1.name }) : t('sf_wk_top_first'))
        : L1 && L1.k === n1.k ? t('sf_wk_top_stay', { n: n1.wks1 }) : t('sf_wk_top_back', { n: n1.wks1 });
      add('wk_top', t('sf_n_wk_top'), (g, tt) => {
        bg(g, tt, PALS[6]); rays(g, 540, 660, tt, '#ffbb33');
        record(g, 540 + 150 * ap(tt, 0.6, 0.8), 660, 270, tt, k1);
        cover(g, k1, 260 - (1 - ap(tt, 0.1, 0.6)) * 300, 380, 560, { a: ap(tt, 0.1, 0.6) });
        const y1 = T(g, n1.title, 90, 1100, { size: fit(g, n1.title, 120, 900), w: 800, a: ap(tt, 0.8), maxW: 900, lines: 2 });
        const y2 = T(g, n1.artist, 90, y1 + 56, { size: 46, w: 400, f: F.s, a: ap(tt, 0.9), c: 'rgba(255,255,255,.8)', maxW: 900, lines: 1 });
        const y3 = T(g, n1Line, 90, y2 + 80, { size: 50, w: 700, a: ap(tt, 1.2), c: '#ffbb33', maxW: 900, lines: 2 });
        const y4 = T(g, t(n1.woc === 1 ? 'sf_wk_woc_one' : 'sf_wk_woc', { n: n1.woc }) + '  ·  ' + t('sf_n_plays', { n: fmt(n1.plays) }), 90, y3 + 56, { size: 36, w: 500, f: F.s, a: ap(tt, 1.3), c: 'rgba(255,255,255,.75)', maxW: 900, lines: 1 });
        // its chart run: the last 6 weeks, this one in gold ("–" = not on the chart)
        const by = Math.min(1640, y4 + 40), bw = (900 - 5 * 14) / 6;
        n1.run.forEach((r, i) => {
          const a = ap(tt, 1.5 + i * 0.1, 0.3); if (a <= 0) return;
          const cur = i === n1.run.length - 1, bx = 90 + i * (bw + 14);
          g.save(); g.globalAlpha = a;
          g.fillStyle = cur ? '#ffbb33' : r ? 'rgba(255,255,255,.16)' : 'rgba(255,255,255,.06)'; rr(g, bx, by, bw, 84, 18); g.fill();
          T(g, r ? '#' + r : '–', bx + bw / 2, by + 58, { size: 40, w: 800, f: F.m, align: 'center', c: cur ? '#1a1200' : r ? '#fff' : 'rgba(255,255,255,.4)' });
          g.restore();
        });
      }, { best: true, long: true, song: [n1.title, n1.artist, n1.album] });

      // The biggest climber: places gained, from where to where
      const cl = W8.climber;
      if (cl) add('wk_climb', t('sf_n_wk_climb'), (g, tt) => {
        bg(g, tt, PALS[1]);
        const a0 = ap(tt, 0.1, 0.6), s = 150;
        // a big drawn arrow and the places gained, counting up
        g.save(); g.globalAlpha = a0; g.translate(0, (1 - a0) * 60); g.fillStyle = '#9be15d';
        g.beginPath(); g.moveTo(90, 600); g.lineTo(90 + s, 600); g.lineTo(90 + s / 2, 600 - s * 0.95); g.closePath(); g.fill(); g.restore();
        T(g, fmt(Math.max(1, Math.round(cl.mv * (RM ? 1 : clamp((tt - 0.2) / 0.9))))), 280, 600, { size: 220, w: 800, c: '#9be15d' });
        T(g, t('sf_wk_climb', { a: cl.last, b: cl.rank }), 90, 700, { size: 56, w: 700, a: ap(tt, 0.4), maxW: 900, lines: 1 });
        const ca = ap(tt, 0.6, 0.6);
        g.save(); g.globalAlpha = ca; g.translate(540, 1060 + (1 - ca) * 120); g.rotate(-0.03);
        cover(g, picKey('s', cl.title, cl.artist), -260, -260, 520); g.restore();
        const y1 = T(g, cl.title, 90, 1440, { size: fit(g, cl.title, 96, 900), w: 800, a: ap(tt, 1.0), maxW: 900, lines: 1 });
        const y2 = T(g, cl.artist, 90, y1 + 52, { size: 44, w: 400, f: F.s, a: ap(tt, 1.1), c: 'rgba(255,255,255,.8)', maxW: 900, lines: 1 });
        T(g, t('sf_wk_climb_plays', { n: fmt(cl.plays), m: fmt(cl.lastPlays) }), 90, y2 + 62, { size: 38, w: 600, f: F.s, a: ap(tt, 1.3), c: '#c9f59e', maxW: 900, lines: 1 });
      }, { best: true, song: [cl.title, cl.artist, cl.album] });

      // The hottest debut (or, with no new songs, the highest one back)
      const db = W8.debut;
      if (db) add('wk_debut', t(db.mv === 'new' ? 'sf_n_wk_debut' : 'sf_n_wk_back'), (g, tt) => {
        bg(g, tt, PALS[7]);
        g.save(); g.globalAlpha = ap(tt, 0.1); moveBadge(g, db.mv, 90, 400, 96); g.restore();
        T(g, t(db.mv === 'new' ? 'sf_wk_debut' : 'sf_wk_back', { r: db.rank }), 90, 660, { size: fit(g, t(db.mv === 'new' ? 'sf_wk_debut' : 'sf_wk_back', { r: db.rank }), 140, 900), w: 800, a: ap(tt, 0.3) });
        const a = ap(tt, 0.5, 0.7);
        g.save(); g.translate(540, 1010); g.rotate((1 - a) * 0.3 + 0.04); g.globalAlpha = a;
        cover(g, picKey('s', db.title, db.artist), -270, -270, 540); g.restore();
        const y1 = T(g, db.title, 90, 1420, { size: fit(g, db.title, 96, 900), w: 800, a: ap(tt, 0.9), maxW: 900, lines: 1 });
        const y2 = T(g, db.artist + ' · ' + t('sf_n_plays', { n: fmt(db.plays) }), 90, y1 + 52, { size: 44, w: 400, f: F.s, a: ap(tt, 1.0), c: 'rgba(255,255,255,.8)', maxW: 900, lines: 1 });
        const foot = db.mv === 'new' ? t(W8.newCount > 1 ? 'sf_wk_debut_more' : 'sf_wk_debut_only', { n: fmt(W8.newCount) })
          : W8.reCount > 1 ? t('sf_wk_back_more', { n: fmt(W8.reCount) }) : '';
        if (foot) T(g, foot, 90, y2 + 64, { size: 38, w: 600, f: F.s, a: ap(tt, 1.2), c: '#ffd98a', maxW: 900, lines: 2 });
      }, { best: true, song: [db.title, db.artist, db.album] });
    }

    // a week's / day's highlights (from the Daily tab's old Recap)
    if (!W8 && D.highs) add('highs', nm('sf_n_highs'), (g, tt) => {
      bg(g, tt, PALS[6]);
      const H = D.highs, rows = [];
      rows.push([fmt(H.rank), t(D.id === 'week' ? 'sf_hi_rank_week' : 'sf_hi_rank_day', { n: fmt(H.total) })]);
      if (H.newSongs) rows.push([fmt(H.newSongs), t(H.newSongs === 1 ? 'sf_hi_new_one' : 'sf_hi_new')]);
      rows.push([fmt(D.artists), t('sf_hi_artists')]);
      rows.forEach(([big, line], i) => {
        const y = 560 + i * 330, a = ap(tt, 0.2 + i * 0.35);
        T(g, (i === 0 ? '#' : '') + big, 90, y, { size: 190, w: 800, a, c: i === 0 ? '#ffbb33' : '#fff' });
        T(g, line, 90, y + 90, { size: 50, w: 600, f: F.s, a, maxW: 900, lines: 2 });
      });
    }, { best: true, song: artistSong(ta[0]) });

    add('role', nm('sf_n_role'), (g, tt) => {
      bg(g, tt, PALS[0]);
      const RL = D.role;
      // a saved link from before 2026-12-03: the old layout, word by word
      if (!RL.clock) {
        T(g, (D.name ? t('sf_role_name_' + D.id, { name: D.name }) : t('sf_role_you_' + D.id)), 90, 470, { size: 60, w: 500, f: F.s, a: ap(tt, 0.1), c: 'rgba(255,255,255,.85)', maxW: 900 });
        const words = RL.title.split(' ');
        words.forEach((w, i) => {
          const a = apb(tt, 0.3 + i * 0.35, 0.6), txt = w.toUpperCase();
          g.save(); g.translate(90, 700 + i * 230); g.scale(1, clamp(a, 0, 1.3)); g.globalAlpha = clamp(a);
          T(g, txt, 0, 0, { size: fit(g, txt, 220, 900, 800), w: 800, c: i % 2 ? '#b146ff' : '#fff' });
          g.restore();
        });
        RL.traits.forEach((tr, i) => {
          const a = ap(tt, 1.3 + i * 0.2, 0.4), y = 700 + words.length * 230 - 80 + i * 120;
          g.save(); g.globalAlpha = a; g.font = `600 44px ${F.s}`; const w = Math.min(900, g.measureText(tr).width + 70);
          rr(g, 90, y, w, 90, 45); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 3; g.stroke();
          T(g, tr, 125, y + 62, { size: 44, w: 600, f: F.s, maxW: 830, lines: 1 }); g.restore();
        });
        return;
      }
      // 2026-12-03: the type as a name on two lines ("|" breaks it), then
      // "…but curious", the facts as numbers, last period's type and a
      // sun / moon dial of your listening hours
      const hue = RL.time === 'night' ? '#b146ff' : '#ffbb33';
      T(g, (D.name ? t('sf_role_name_' + D.id, { name: D.name }) : t('sf_role_you_' + D.id)), 90, 400, { size: 54, w: 500, f: F.s, a: ap(tt, 0.1), c: 'rgba(255,255,255,.85)', maxW: 900 });
      const lines = RL.title.split('|');
      lines.forEach((w, i) => {
        const a = apb(tt, 0.3 + i * 0.35, 0.6), txt = w.toUpperCase();
        g.save(); g.translate(90, 590 + i * 185); g.scale(1, clamp(a, 0, 1.3)); g.globalAlpha = clamp(a);
        T(g, txt, 0, 0, { size: fit(g, txt, 180, 900, 800), w: 800, c: i % 2 ? hue : '#fff' });
        g.restore();
      });
      let y = 590 + (lines.length - 1) * 185;
      if (RL.curious) { y += 85; T(g, t('sf_role_curious'), 90, y, { size: 56, w: 700, a: ap(tt, 1.0), c: hue, maxW: 900, lines: 1 }); }
      y += 60;
      RL.traits.forEach((tr, i) => {
        const a = ap(tt, 1.3 + i * 0.2, 0.4), yy = y + i * 108;
        g.save(); g.globalAlpha = a; g.font = `600 40px ${F.s}`; const w = Math.min(900, g.measureText(tr).width + 70);
        rr(g, 90, yy, w, 84, 42); g.fillStyle = 'rgba(255,255,255,.08)'; g.fill(); g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 3; g.stroke();
        T(g, tr, 125, yy + 57, { size: 40, w: 600, f: F.s, maxW: 830, lines: 1 }); g.restore();
      });
      y += RL.traits.length * 108;
      if (RL.prev) { y += 50; T(g, RL.prev, 90, y, { size: 40, w: 500, f: F.s, a: ap(tt, 2.0), c: 'rgba(255,255,255,.7)', maxW: 900, lines: 2 }); }
      // the dial: 24 bars round a sun (day), a rising sun (morning) or a
      // moon (night); the hours of your type glow in its colour
      const inBand = h => RL.time === 'night' ? h >= 22 || h < 3 : RL.time === 'morning' ? h >= 5 && h < 10 : h >= 10 && h < 22;
      const cx = 540, cy = Math.max(y + 230, 1530), r0 = 92, mx = Math.max(...D.clock, 1), da = ap(tt, 1.6, 0.8);
      g.save(); g.globalAlpha = da;
      D.clock.forEach((v, h) => {
        // noon at the top, midnight at the bottom: day hours shine up like rays
        const ang = ((h - 12) / 24) * Math.PI * 2 - Math.PI / 2, len = 14 + (v / mx) * 78 * ap(tt, 1.7 + h * 0.03, 0.5);
        g.save(); g.translate(cx, cy); g.rotate(ang);
        g.fillStyle = inBand(h) ? hue : 'rgba(255,255,255,.25)';
        if (inBand(h) && !LITE) { g.shadowColor = hue; g.shadowBlur = 18; }
        rr(g, r0 + 14, -8, len, 16, 8); g.fill(); g.restore();
      });
      g.save(); if (!LITE) { g.shadowColor = hue; g.shadowBlur = 50; }
      g.fillStyle = hue;
      if (RL.time === 'night') {
        // a crescent: the moon with a bite out of it
        // (clipped, not erased: erasing would punch through the background)
        g.beginPath(); g.arc(cx, cy, 62, 0, 7); g.clip();
        g.beginPath(); g.rect(cx - 80, cy - 80, 160, 160); g.arc(cx + 28, cy - 20, 54, 0, 7); g.fill('evenodd');
      } else if (RL.time === 'morning') {
        // half a sun on the horizon
        g.beginPath(); g.arc(cx, cy + 14, 60, Math.PI, 0); g.closePath(); g.fill();
        g.shadowBlur = 0; g.fillRect(cx - 78, cy + 22, 156, 8);
      } else { g.beginPath(); g.arc(cx, cy, 58, 0, 7); g.fill(); }
      g.restore(); g.restore();
    }, { best: true });

    // The soundtrack album: a record sleeve + the scene tracklist; saves as a playlist
    add('album', nm('sf_n_album', { p: D.label }), (g, tt) => {
      bg(g, tt, PALS[4]);
      g.save(); g.globalAlpha = ap(tt, 0.1, 0.7);
      record(g, 360 + 260 * ap(tt, 0.5, 0.8), 640, 250, tt, kTs);
      const sx = 110, sy = 390, ss = 500;
      g.save(); if (!LITE) { g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 50; } rr(g, sx, sy, ss, ss, 12); g.fillStyle = '#111'; g.fill(); g.restore();
      const four = (D.topAlbums.length >= 4 ? D.topAlbums.map(r => picKey('a', r[0], r[1])) : D.topSongs.map(r => picKey('s', r[0], r[1]))).slice(0, 4);
      four.forEach((k, i) => cover(g, k, sx + (i % 2) * ss / 2, sy + Math.floor(i / 2) * ss / 2, ss / 2, { shadow: false }));
      g.save(); rr(g, sx, sy, ss, ss, 12); g.clip();
      const sg = g.createLinearGradient(0, sy + ss * 0.45, 0, sy + ss); sg.addColorStop(0, 'rgba(0,0,0,0)'); sg.addColorStop(1, 'rgba(0,0,0,.85)');
      g.fillStyle = sg; g.fillRect(sx, sy, ss, ss); g.restore();
      T(g, D.film.title, sx + 30, sy + ss - 90, { size: fit(g, D.film.title, 50, ss - 60), w: 800, maxW: ss - 60, lines: 1 });
      T(g, t('sf_ost', { p: D.label }).toUpperCase(), sx + 30, sy + ss - 40, { size: 20, w: 600, f: F.m, ls: '3px', c: '#ffbb33', maxW: ss - 60, lines: 1 });
      g.restore();
      const n = D.albumTracks.length, two = n > 7, rows = two ? Math.ceil(n / 2) : n, step = Math.min(90, 640 / rows);
      D.albumTracks.forEach((r, i) => {
        const col = two && i >= rows ? 1 : 0, row = col ? i - rows : i;
        const x = 90 + col * 460, y = 1010 + row * step, a2 = ap(tt, 0.8 + i * 0.07, 0.3);
        T(g, String(i + 1).padStart(2, '0'), x, y, { size: 28, w: 600, f: F.m, c: '#ffbb33', a: a2 });
        T(g, r[0], x + 60, y, { size: 34, w: 700, a: a2, maxW: two ? 380 : 840, lines: 1 });
        T(g, r[1], x + 60, y + 34, { size: 24, w: 400, f: F.s, c: 'rgba(255,255,255,.65)', a: a2, maxW: two ? 380 : 840, lines: 1 });
      });
    }, { best: true, long: true, song: tsSong, action: { label: t('sf_save_playlist'), run: () => sfSaveAlbum(D) } });

    // Closing credits roll
    add('credits', t('sf_n_credits'), (g, tt) => {
      g.fillStyle = '#050608'; g.fillRect(0, 0, W, H);
      const feat = [...new Set([...D.topArtists.map(r => r[0]), ...D.scenes.map(r => splitArtists(r[2])[0])])].slice(0, 14);
      const L = [
        ['h', D.film.title], ['s', D.name ? nm('sf_poster_name', { name: D.name, p: D.label }) : nm('sf_poster_you', { p: D.label })], ['gap'],
        ['k', t('sf_cr_starring'), star], ['k', t('sf_cr_lead'), ta[0]], ['k', t('sf_cr_main'), ts[0]], ['k', t('sf_cr_opening'), D.first.song],
        ...(D.disc && D.id !== 'all' ? [['k', t('sf_cr_twist'), D.disc.best]] : []), ['gap'],
        ['t', t('sf_cr_featuring')], ...feat.map(a => ['c', a]), ['gap'],
        ['k', t('sf_cr_plays'), fmt(D.plays)], ['k', t('sf_cr_songs'), fmt(D.songs)], ['k', t('sf_cr_days'), fmt(D.days)], ['gap'],
        ['t', t('sf_n_credits')],
        // the year so far: the full version comes in January — next to the
        // closing lines, where the roll comes to rest, so it is read last
        ...(D.soFar ? [['n', sfSoFarLine(D)]] : []), ['gap'], ['brand'],
      ];
      const lh = 92, step = l => l[0] === 'gap' ? lh * 0.8 : l[0] === 'h' ? lh * 1.3 : lh;
      // The roll runs all the way to the end (2026-12-01: it used to stop with
      // the title at the top, so the stats and the logo stayed under the Share
      // button). It comes to rest with the wordmark (290 under the brand line)
      // at REST, clear of the player's Share button and the bottom fade.
      const REST = 1560, brandAt = L.slice(0, L.findIndex(l => l[0] === 'brand')).reduce((a, l) => a + step(l), 0);
      const offEnd = Math.max(0, 1500 + brandAt + 290 - REST);
      const off = RM ? offEnd : clamp((tt - 0.2) / 6.8) * offEnd;
      let y = 1500 - off;
      L.forEach(l => {
        if (y > -100 && y < H + 400) {
          if (l[0] === 'h') T(g, l[1], 540, y, { size: fit(g, l[1], 96, 940), w: 800, align: 'center', maxW: 960 });
          else if (l[0] === 's') T(g, String(l[1]).toUpperCase(), 540, y, { size: 30, w: 600, f: F.m, ls: '5px', align: 'center', c: '#ffbb33', maxW: 960, lines: 1 });
          else if (l[0] === 'n') T(g, l[1].toUpperCase(), 540, y, { size: 26, w: 600, f: F.m, ls: '4px', align: 'center', c: 'rgba(255,255,255,.6)', maxW: 960, lines: 1 });
          else if (l[0] === 't') T(g, l[1].toUpperCase(), 540, y, { size: 32, w: 600, f: F.m, ls: '8px', align: 'center', c: 'rgba(255,255,255,.6)' });
          else if (l[0] === 'c') T(g, l[1], 540, y, { size: 52, w: 600, align: 'center', maxW: 940, lines: 1 });
          else if (l[0] === 'k') { T(g, l[1].toUpperCase(), 510, y, { size: 30, w: 600, f: F.m, align: 'right', c: 'rgba(255,255,255,.6)', ls: '3px', maxW: 420, lines: 1 }); T(g, l[2], 570, y, { size: 46, w: 700, maxW: 440, lines: 1 }); }
          else if (l[0] === 'brand') { drawLogo(g, 540 - 0.672 * 220 / 2, y - 40, 220, tt, { eq: RM ? 0 : 1 }); drawWordmark(g, 540, y + 290, 76); }
        }
        y += step(l);
      });
      const fade = (y0, y1, up) => { const gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, up ? '#050608' : 'rgba(5,6,8,0)'); gr.addColorStop(1, up ? 'rgba(5,6,8,0)' : '#050608'); g.fillStyle = gr; g.fillRect(0, y0, W, y1 - y0); };
      fade(0, 320, true); fade(1650, H, false);
      grain(g, tt);
    }, { best: true, long: true, track: false, song: tsSong });

    // A week runs in chart-show order: the numbers and the countdown first,
    // then the artists and albums, then the week's stories (2026-12-02)
    if (W8) {
      const ORDER = ['intro', 'poster', 'opening', 'wk_growth', 'wk_countdown', 'wk_top', 'wk_climb', 'wk_debut', 'who', 'star', 'cast', 'records',
        'scenes', 'season', 'night', 'peak', 'twist', 'replay', 'genre', 'keyscenes', 'plaques', 'critics', 'runtime', 'role', 'album', 'credits'];
      const at = id => { const i = ORDER.indexOf(id); return i < 0 ? ORDER.indexOf('role') - 0.5 : i; };   // anything new lands before "who you were"
      S.sort((a, b) => at(a.id) - at(b.id));
    }

    // The intro plays something other than the #1 song, which already comes
    // back on lots of screens (2026-12-01, the user's ask): a random pick from
    // the top 10, keeping off songs other screens play where it can.
    const used = new Set(S.filter(x => x.song).map(x => (x.song[0] + '|' + x.song[1]).toLowerCase()));
    const top10 = D.allSongs.slice(1, 10), fresh = top10.filter(x => !used.has((x.title + '|' + x.artist).toLowerCase()));
    const pool = fresh.length ? fresh : top10, ip = pool[hash('intro|' + D.label) % pool.length];   // same pick on every rebuild
    const intro = S.find(x => x.id === 'intro');

    // Week by week / month by month: play one of the other theme songs — a song
    // that was a week's (or month's) #1 but isn't the period's #1, which plays a
    // lot already (2026-12-01, the user's ask). Prefers one no other screen
    // plays; the pick is fixed per period. Only #1 everywhere → leave as is.
    const scenes = S.find(x => x.id === 'scenes');
    if (scenes) {
      const k = (a, b) => (a + '|' + b).toLowerCase(), topK = k(ts[0], ts[1]), seen = new Set();
      const cands = D.scenes.filter(r => { const kk = k(r[1], r[2]); if (kk === topK || seen.has(kk)) return false; seen.add(kk); return true; });
      // not the intro's song either (that one opens the show)
      const freshS = cands.filter(r => !used.has(k(r[1], r[2])) && !(ip && k(ip.title, ip.artist) === k(r[1], r[2])));
      const pool2 = freshS.length ? freshS : cands;
      if (pool2.length) {
        const r = pool2[hash('scenes|' + D.label) % pool2.length];
        const full = D.allSongs.find(x => k(x.title, x.artist) === k(r[1], r[2]));
        scenes.song = [r[1], r[2], full ? full.album : ''];
        // backups: the other months' (weeks') #1s first, in the order they are listed
        scenes.alts = cands.filter(x => x !== r).map(x => [x[1], x[2], x[3] || '']);
      } else if (D.scenes.length) {
        // every week / month had the same #1 (the period's #1): play that one
        const r = D.scenes[0];
        scenes.song = [r[1], r[2], r[3] || ''];
      }
    }
    if (intro && ip) intro.song = [ip.title, ip.artist, ip.album];
    // ...and the cover collage right after it keeps that same song going, so the
    // opening plays as one piece (2026-12-01, the user's ask)
    const poster = S.find(x => x.id === 'poster');
    if (poster && intro && intro.song) poster.song = intro.song;

    // Backups for every screen with a song, in case its song can't be found or
    // won't load on this device (2026-12-01, the user's ask): the screen's own
    // backups (month-by-month: the other #1s), then more songs by the same
    // artist (the screen is about them), then the top 10. Up to 8, no repeats.
    const kk = x => (x[0] + '|' + x[1]).toLowerCase();
    const top10s = D.allSongs.slice(0, 10).map(x => [x.title, x.artist, x.album]);
    S.forEach(sl => {
      if (!sl.song) return;
      const wa = String(sl.song[1] || '').toLowerCase();
      const sameArtist = D.allSongs.filter(x => x.artist.toLowerCase() === wa).slice(0, 5).map(x => [x.title, x.artist, x.album]);
      const seen = new Set([kk(sl.song)]), out = [];
      for (const x of [...(sl.alts || []), ...sameArtist, ...top10s]) { const q = kk(x); if (!seen.has(q)) { seen.add(q); out.push(x); } }
      sl.alts = out.slice(0, 8);
    });

    return S;
  }

  /* ════════════════════════════════════════════════════════════════════
     CHART COUNTDOWN (2026-12-04, the user's ask; approved prototype:
     claude.ai/artifact/W3JmekVyfLFca1fEdzCMep, plan in COUNTDOWN-PLAN.md)
     A weekly or monthly chart played as a countdown: last place → #1, each
     place on its own screen with its song playing and its chart run told as
     it stood that week / month. Its own show next to the week's soundtrack,
     run by the same player (SFP.kind 'cd').
     Every rank, move, run and Bubbling Under spot comes from the same
     history the Weekly / Monthly charts rank from (_crFull, buFullRun in
     app.js), so the show can never disagree with the chart. It follows the
     user's own chart size; the options only say how many of those places get
     a screen of their own (the rest roll by on one screen).
     ════════════════════════════════════════════════════════════════════ */
  const CD_OPTS_KEY = 'dc_cd_opts';
  const CD_SPEEDS = [5, 8, 15];          // Short / Normal / Long: seconds on each place
  const CD_TOPS = [5, 10, 20, 40];       // "places with their own screen" offered below the chart size
  // the saved choices: places per period type (0 = the whole chart), speed, the two extra screens
  function cdOpts() {
    let o = {};
    try { o = JSON.parse(localStorage.getItem(CD_OPTS_KEY) || '{}') || {}; } catch (e) { o = {}; }
    return { top: o.top || {}, spd: CD_SPEEDS.includes(o.spd) ? o.spd : 8, off: o.off !== false, bu: o.bu !== false, seen: !!o.seen };
  }
  function cdSaveOpts(o) { try { localStorage.setItem(CD_OPTS_KEY, JSON.stringify(o)); } catch (e) {} }
  // places with their own screen for this chart: the saved pick, never more
  // than the chart has; nothing saved = the whole chart up to 20, else 20
  function cdTopFor(o, per, size) {
    const v = o.top[per];
    const n = v == null ? (size <= 20 ? 0 : 20) : +v;
    return n && n < size ? n : 0;
  }
  // a period key n periods back (weeks: YYYY-MM-DD of the first day; months: YYYY-MM)
  function cdBack(per, k, n) {
    if (per === 'week') return wkKeyBack(ymd(k), n);
    const [y, m] = k.split('-').map(Number), d = new Date(y, m - 1 - n, 1);
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
  }
  // the date a period key starts on
  const cdDate = (per, k) => per === 'week' ? ymd(k) : (() => { const [y, m] = k.split('-').map(Number); return new Date(y, m - 1, 1); })();

  // The facts of one chart. Words are made later (cdBuildSlides), so a
  // language switch only redraws. null = no chart for that period.
  function cdBuildData() {
    if (typeof _crFull !== 'function' || !SFP) return null;
    const per = SFP.per, cur = SFP.start;
    const full = _crFull(per);
    if (!full || !full.periodMap || !full.periodMap[cur]) return null;
    const size = crSizeForType('songs', per);
    const prevK = cdBack(per, cur, 1), src = full.result.songs || {};
    const pmCur = full.periodMap[cur].songs || {}, pmPrev = (full.periodMap[prevK] || {}).songs || {};
    const nameOf = (k, d) => ({ title: (d && d._title) || (pmCur[k] && pmCur[k]._title) || String(k).split('|||')[0], artist: (d && d._artist) || (pmCur[k] && pmCur[k]._artist) || '' });
    // how many periods lie between two keys (a ≤ b), counted on the calendar
    const steps = (a, b) => { let n = 0, k = b; while (k > a && n < 600) { k = cdBack(per, k, 1); n++; } return n; };
    const no1At = new Map();   // period key → the song at #1 then (the drumroll's "before this week")

    // one song's story up to `at` (cur for songs on the chart, prevK for the ones that left)
    const fact = (k, E, i, on) => {
      const d = src[k], e = E[i], p = i > 0 ? E[i - 1] : null, nm = nameOf(k, d);
      let peak = Infinity, peakKey = null, at1 = 0, prevPeak = Infinity, worst = 0;
      for (let j = 0; j <= i; j++) {
        const r = E[j].rank;
        if (r < peak) { peak = r; peakKey = E[j].periodKey; }
        if (r === 1) at1++;
        if (j < i) { if (r < prevPeak) prevPeak = r; if (r > worst) worst = r; }
      }
      // weeks / months in a row at #1, ending now (calendar-consecutive)
      let at1Run = 0;
      for (let j = i, want = e.periodKey; j >= 0 && E[j].periodKey === want && E[j].rank === 1; j--, want = cdBack(per, want, 1)) at1Run++;
      const pr = on && p && p.periodKey === prevK ? p.rank : null;
      const mv = !on ? null : !p ? 'new' : pr ? pr - e.rank : 're';
      // the last 14 periods (its run line), a dash where it was off the chart
      const byKey = new Map(); for (let j = Math.max(0, i - 14); j <= i; j++) byKey.set(E[j].periodKey, E[j].rank);
      let run = []; for (let n = 13; n >= 0; n--) { const kk = cdBack(per, e.periodKey, n); run.push({ k: kk, r: byKey.get(kk) || null }); }
      const firstOn = run.findIndex(x => x.r); run = run.slice(Math.max(0, firstOn - 1));
      return {
        k, title: nm.title, artist: nm.artist, album: '', r: e.rank, pr, mv, woc: i + 1,
        debutKey: E[0].periodKey, debutRank: E[0].rank, peak, peakKey, prevPeak, at1, at1Run,
        gap: mv === 're' ? steps(p.periodKey, cur) - 1 : 0,
        newPeak: on && i > 0 && e.rank < prevPeak, lowest: on && i >= 2 && e.rank > worst,
        plays: on ? e.plays : 0, lastPlays: pmPrev[k] ? pmPrev[k].count : 0, run,
      };
    };
    const list = [], left = [];
    for (const k in src) {
      const E = src[k].entries;
      for (const x of E) if (x.rank === 1) no1At.set(x.periodKey, k);
      let i = E.length - 1; while (i >= 0 && E[i].periodKey > cur) i--;
      if (i < 0) continue;
      if (E[i].periodKey === cur) list.push(fact(k, E, i, true));
      else if (E[i].periodKey === prevK) { const x = fact(k, E, i, false); x.lastRank = E[i].rank; left.push(x); }   // Off the Chart
    }
    if (!list.length) return null;
    list.sort((a, b) => a.r - b.r); left.sort((a, b) => a.lastRank - b.lastRank);
    // each song's album, the one it was played from most (2026-12-08: a place
    // screen played a backup song). The preview lookup needs the album to fall
    // back to the album's tracklist when a plain song search finds nothing.
    try {
      const want = new Map();
      [...list, ...left].forEach(x => want.set((x.title + '|' + x.artist).toLowerCase(), new Map()));
      for (const p of allPlays) {
        if (!p.album || p.album === '—') continue;
        const m = want.get((p.title + '|' + p.artist).toLowerCase());
        if (m) m.set(p.album, (m.get(p.album) || 0) + 1);
      }
      [...list, ...left].forEach(x => {
        const m = want.get((x.title + '|' + x.artist).toLowerCase());
        let best = '', n = 0; if (m) for (const [a, c] of m) if (c > n) { best = a; n = c; }
        x.album = best;
      });
    } catch (e) {}

    // the week's honours (#1 is left out of the climb: its own screen tells that)
    const climber = list.filter(x => typeof x.mv === 'number' && x.mv >= 2 && x.r > 1).sort((a, b) => b.mv - a.mv || a.r - b.r)[0] || null;
    const faller = list.filter(x => typeof x.mv === 'number' && x.mv <= -2).sort((a, b) => a.mv - b.mv || a.r - b.r)[0] || null;
    const topNew = list.filter(x => x.mv === 'new').sort((a, b) => a.r - b.r)[0] || null;
    const longest = list.slice().sort((a, b) => b.woc - a.woc || a.r - b.r)[0];
    // songs per artist on this chart ("one of 3 … songs"); "A & B" counts for both
    const byArtist = new Map();
    list.forEach(x => { x.credits = typeof splitArtists === 'function' ? splitArtists(x.artist) : [x.artist]; x.credits.forEach(a => byArtist.set(a, (byArtist.get(a) || 0) + 1)); });
    list.forEach(x => { let best = null; x.credits.forEach(a => { const n = byArtist.get(a); if (n >= 2 && (!best || n > best[1])) best = [a, n]; }); x.sameArtist = best; });

    // Bubbling Under: Weekly only, as on the site, read from the site's own
    // Bubbling Under history (same zone, same sizes, same tie rules). The run
    // is built for the chart on show, so it only counts when its size is this one.
    let bu = null;
    if (per === 'week' && typeof buFullRun === 'function' && typeof chartSizeSongs !== 'undefined' && chartSizeSongs === size) {
      try { bu = cdBubbling(buFullRun(), src, cur, prevK, list, pmCur); } catch (e) { bu = null; }
    }
    // the ones that came up out of Bubbling Under ("where it was #24 last week")
    if (bu && bu.prevRanks) list.forEach(x => { const r = bu.prevRanks.get(x.k); if (r) x.fromBu = r; });

    // ones to watch: the strongest new songs below the top 3, then the Surging one
    const surging = bu && bu.surging;
    const watch = list.filter(x => x.mv === 'new' && x.r > 3).sort((a, b) => b.plays - a.plays || a.r - b.r).slice(0, surging ? 2 : 3);
    if (surging) watch.push(surging);

    // the last few #1s before this one (no repeats in a row)
    const pastNo1 = [];
    for (let n = 1; n <= 104 && pastNo1.length < 3; n++) {
      const kk = cdBack(per, cur, n), s = no1At.get(kk);
      if (!s || (pastNo1.length && pastNo1[pastNo1.length - 1].k === s)) continue;
      const nm = nameOf(s, src[s]); pastNo1.push({ k: s, key: kk, title: nm.title, artist: nm.artist });
    }
    const moments = cdMoments(per, cur, prevK, src, list, left, byArtist);
    let total = 0, prevTotal = 0;
    for (const k in pmCur) total += pmCur[k].count;
    for (const k in pmPrev) prevTotal += pmPrev[k].count;
    // the opening's little bar chart: the chart's plays this period and the 7
    // before it, read from the same chart history (0 where there was no chart)
    const trend = [7, 6, 5, 4, 3, 2, 1, 0].map(n => {
      const kk = cdBack(per, cur, n), pm = (full.periodMap[kk] || {}).songs || {};
      let v = 0; for (const x in pm) v += pm[x].count;
      return { k: kk, v };
    });

    const D = {
      cd: true, id: 'cd', per, key: cur, prevK, size, list, left, bu, climber, faller, topNew, longest, watch, pastNo1, moments,
      total, prevTotal, trend, newCount: list.filter(x => x.mv === 'new').length, reCount: list.filter(x => x.mv === 're').length,
      // what the player reads: the music's fallback song and the covers to fetch
      // last place first: the player's last-resort song and its preload
      // (musicWant / loadStart read topSongs[0]) must never give #1 away
      topSongs: list.slice().reverse().map(x => [x.title, x.artist, x.plays, x.album || '']), allSongs: list.map(x => ({ title: x.title, artist: x.artist, album: x.album || '' })),
      film: { title: '' }, label: '',
    };
    return cdWords(D);
  }
  // Big moments (2026-12-04): the period's headline news, each on its own
  // "big story" screen after the opening. At most one about an artist and one
  // about how much the chart changed, the strongest of each:
  //   artist — sweep: every song on the chart is theirs; block: they hold
  //            #1 down to #k (k ≥ 3); most: more than half the chart is theirs
  //   change — newtop: the whole Top 10 (or the whole chart, if smaller) is
  //            new or back; turn: none of last period's Top 10 is still in
  //            it; shake: at least 40% of last period's chart left (3+ songs)
  //            AND it's the most change in 12+ weeks / 6+ months, or ever
  //            (8+ periods to look back on) — a normal busy week says nothing
  // Only charts up to this period count, like everything else in the show.
  function cdMoments(per, cur, prevK, src, list, left, byArtist) {
    const out = [], N = list.length;
    const pow = { sweep: 3, block: 2, most: 1 };
    let am = null;
    for (const [a, n] of byArtist) {
      if (n < 3) continue;
      let k = 0; while (k < N && list[k].credits.includes(a)) k++;   // how far down from #1 it's all theirs
      const m = n === N ? { kind: 'sweep', a, n } : k >= 3 ? { kind: 'block', a, n, k } : n * 2 > N ? { kind: 'most', a, n } : null;
      if (m && (!am || pow[m.kind] > pow[am.kind] || (pow[m.kind] === pow[am.kind] && (m.k || m.n) > (am.k || am.n)))) am = m;
    }
    if (am) { am.songs = list.filter(x => x.credits.includes(am.a)); out.push(am); }

    // every chart up to now (period → its songs), and last period's places
    const sets = new Map(), prevRank = new Map();
    for (const k in src) for (const e of src[k].entries) {
      if (e.periodKey > cur) continue;
      let st = sets.get(e.periodKey); if (!st) sets.set(e.periodKey, st = new Set()); st.add(k);
      if (e.periodKey === prevK) prevRank.set(k, e.rank);
    }
    const prevSet = sets.get(prevK);
    if (!prevSet || !prevSet.size) return out;   // nothing to compare with
    const T = Math.min(10, N), topNow = list.slice(0, T);
    let cm = null;
    if (T >= 5 && topNow.every(x => x.mv === 'new' || x.mv === 're')) cm = { kind: 'newtop', k: T, songs: topNow };
    else if (T >= 5 && [...prevRank.values()].filter(r => r <= T).length >= T && topNow.every(x => !(prevRank.get(x.k) <= T))) cm = { kind: 'turn', k: T, songs: topNow };
    else {
      const L = left.length, I = list.filter(x => x.mv === 'new' || x.mv === 're').length;
      if (L >= 3 && L * 5 >= prevSet.size * 2) {
        // the last period with at least as many exits; none (with 8+ to look back on) = the most ever
        const keys = [...sets.keys()].filter(k => k < cur).sort();
        let since = null, looked = 0;
        for (let i = keys.length - 1; i >= 0 && !since; i--) {
          const k = keys[i], pk = cdBack(per, k, 1), was = sets.get(pk);
          if (!was) continue;
          looked++;
          const now = sets.get(k); let gone = 0; for (const x of was) if (!now.has(x)) gone++;
          if (gone >= L) since = k;
        }
        const ever = !since && looked >= 8, far = since && looked >= (per === 'week' ? 12 : 6);
        if (ever || far) cm = { kind: 'shake', l: L, i: I, since: far ? since : null, ever,
          songs: list.filter(x => x.mv === 'new' || x.mv === 're').slice(0, 10) };
      }
    }
    if (cm) out.push(cm);
    return out;
  }
  // the show's name and the period, in the language that is on
  function cdWords(D) {
    const d = cdDate(D.per, D.key);
    D.label = D.per === 'week' ? t('sf_lbl_week', { d: dateYear(d) }) : cap(monthLong(d.getMonth())) + ' ' + d.getFullYear();
    D.film.title = t('cd_title_' + D.per, { n: fmt(D.size || D.list.length) });   // "The Weekly Top 10" (user, 2026-12-08): named after the user's own chart size
    return D;
  }
  // Bubbling Under, the site's way (renderBubblingUnder in app.js): the zone
  // under the chart, how many plays each song is from getting in, and the
  // same story tags (Fresh, Trending, Persistent, Resurgence, Resurgent,
  // Clinging, Fallen, Fading, Surging, Freefall, Revolving).
  function cdBubbling(bf, src, cur, prevK, list, pmCur) {
    const zone = (bf.buPeriodMap[cur] || {}).songs || [];
    const prevZone = (bf.buPeriodMap[prevK] || {}).songs || [];
    const prevRanks = new Map(prevZone.map(x => [x.key, x.buRank]));
    const prevPlays = new Map(prevZone.map(x => [x.key, x.plays]));
    const size = list.length, lowest = list[list.length - 1].plays;
    const chartAt = (k, pk) => { const d = src[k]; return d ? d.entries.find(e => e.periodKey === pk) : null; };
    const items = zone.map(z => {
      const E = ((bf.result.songs || {})[z.key] || { entries: [] }).entries.filter(e => e.periodKey <= cur);
      const has = new Set(E.map(e => e.periodKey));
      const totalWeeks = E.length;
      // the current stretch in Bubbling Under: where it started, and whether it came from the chart
      let start = cur; while (has.has(cdBack('week', start, 1))) start = cdBack('week', start, 1);
      const fromChart = !!chartAt(z.key, cdBack('week', start, 1));
      let runs = 0; for (const e of E) if (!has.has(cdBack('week', e.periodKey, 1))) runs++;
      const d = src[z.key], ever = !!(d && d.entries.some(e => e.periodKey < cur));
      const onLast = chartAt(z.key, prevK), wasBu = prevRanks.has(z.key);
      const pm = pmCur[z.key] || {};
      return {
        k: z.key, title: pm._title || z.displayName || String(z.key).split('|||')[0], artist: pm._artist || '', album: '',
        buRank: size + z.buRank, plays: z.plays, away: Math.max(0, lowest - z.plays),
        weeks: totalWeeks, ever, onLast: !!onLast, lastRank: onLast ? onLast.rank : null, wasBu, fromChart, runs,
        delta: wasBu ? z.plays - prevPlays.get(z.key) : null,
      };
    });
    // Surging / Freefall: the biggest gain / drop among songs that were down here last week too (more than 1 play)
    let surging = null, freefall = null;
    items.forEach(x => {
      if (x.delta == null) return;
      if (x.delta > 1 && (!surging || x.delta > surging.delta)) surging = x;
      if (-x.delta > 1 && (!freefall || -x.delta > -freefall.delta)) freefall = x;
    });
    items.forEach(x => {
      // the one tag shown, most telling first; same rules as the site's words
      const persistent = !x.ever && x.weeks >= 5;
      x.tag = x === surging ? ['surging', { n: x.delta }]
        : x.onLast && x.lastRank <= 3 ? ['fallen', { n: x.lastRank }]
        : x.onLast ? ['fading', {}]
        : x.ever && x.wasBu && x.fromChart ? ['clinging', {}]
        : x.ever && x.wasBu ? ['resurgent', {}]
        : x.ever ? ['resurgence', {}]
        : persistent ? ['persistent', { n: x.weeks }]
        : x.weeks === 1 ? ['debut', {}]
        : x.wasBu ? ['trending', {}]
        : x === freefall ? ['freefall', { n: -x.delta }]
        : x.runs >= 3 ? ['yoyo', { n: x.runs }] : null;
    });
    return { list: items, surging, prevRanks: new Map(prevZone.map(x => [x.key, size + x.buRank])), size: typeof buSizeOf === 'function' ? buSizeOf('songs') : items.length };
  }
  function cdWantPics(D) {
    D.list.forEach(x => wantPic(picKey('s', x.title, x.artist)));
    D.left.slice(0, 6).forEach(x => wantPic(picKey('s', x.title, x.artist)));
    if (D.bu) D.bu.list.slice(0, 6).forEach(x => wantPic(picKey('s', x.title, x.artist)));
    D.pastNo1.forEach(x => wantPic(picKey('s', x.title, x.artist)));
  }

  // A song's own screen: its cover, huge and blurred, behind everything. Made
  // once per picture on a tiny canvas and stretched (that stretch is the blur,
  // so it costs nothing per frame, phones included), then darkened toward the
  // bottom so the words always read. Data / list screens keep the colour fades.
  const _blur = new Map();   // pic key → { im, c }
  function coverBg(g, key, t) {
    const im = picOf(key);
    let e = _blur.get(key);
    if (!e || e.im !== im) {
      const c = document.createElement('canvas'); c.width = 36; c.height = 64;
      const b = c.getContext('2d'), iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, m = Math.min(iw, ih);
      try { if ('filter' in b) b.filter = 'blur(2px) saturate(1.35)'; } catch (er) {}
      b.drawImage(im, (iw - m) / 2, (ih - m) / 2, m, m, -14, 0, 64, 64);
      e = { im, c }; _blur.set(key, e);
    }
    const z = RM ? 1.06 : 1.06 + 0.03 * Math.sin(t * 0.25);   // a very slow breathing zoom
    g.save(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    g.translate(W / 2, H / 2); g.scale(z, z); g.drawImage(e.c, -W / 2, -H / 2, W, H); g.restore();
    const sh = g.createLinearGradient(0, 0, 0, H);
    sh.addColorStop(0, 'rgba(0,0,0,.3)'); sh.addColorStop(0.45, 'rgba(0,0,0,.45)'); sh.addColorStop(1, 'rgba(0,0,0,.74)');
    g.fillStyle = sh; g.fillRect(0, 0, W, H);
  }
  // a move as text for the honours ("▲ 5 to #14")
  const cdMoveTxt = x => (x.mv > 0 ? '▲ ' : '▼ ') + Math.abs(x.mv) + ' · #' + x.r;
  // a song's chart run as a line: place over time, #1 on top, gaps off the chart
  function cdRunLine(g, x, tt, X, Y, Wd, Ht, D, a) {
    const pts = x.run, n = pts.length, size = Math.max(2, D.size);
    const sx = i => X + (n === 1 ? Wd / 2 : i * Wd / (n - 1)), sy = r => Y + (Math.min(r, size) - 1) / (size - 1) * Ht;
    g.save(); g.globalAlpha *= a;
    g.strokeStyle = 'rgba(255,255,255,.14)'; g.lineWidth = 2;
    [...new Set([1, Math.ceil(size / 2), size])].forEach(r => { g.beginPath(); g.moveTo(X, sy(r)); g.lineTo(X + Wd, sy(r)); g.stroke(); T(g, '#' + r, X - 16, sy(r) + 9, { size: 24, f: F.m, w: 600, align: 'right', c: 'rgba(255,255,255,.5)' }); });
    const k = RM ? n : Math.min(n, 1 + (n - 1) * clamp((tt - 1.4) / 1.4));
    g.strokeStyle = '#fff'; g.lineWidth = 6; g.lineJoin = 'round'; g.lineCap = 'round'; g.beginPath(); let pen = false;
    for (let i = 0; i < Math.ceil(k); i++) { const r = pts[i].r; if (!r) { pen = false; continue; } pen ? g.lineTo(sx(i), sy(r)) : g.moveTo(sx(i), sy(r)); pen = true; }
    g.stroke();
    const firstPeak = pts.findIndex(p => p.r === x.peak);
    for (let i = 0; i < Math.ceil(k); i++) {
      const r = pts[i].r;
      if (!r) { g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(sx(i) - 6, Y + Ht + 26, 12, 4); continue; }
      const last = i === n - 1, pk = i === firstPeak && !last;
      g.fillStyle = last ? '#ffbb33' : pk ? '#9be15d' : '#fff'; g.beginPath(); g.arc(sx(i), sy(r), last ? 16 : 9, 0, 7); g.fill();
      if (last || pk) T(g, '#' + r, sx(i), sy(r) - 26, { size: 30, f: F.m, w: 800, align: 'center', c: last ? '#ffbb33' : '#9be15d' });
    }
    const lab = kk => D.per === 'week' ? dayMonth(ymd(kk)) : cap(monthShort(cdDate('month', kk).getMonth()));
    T(g, lab(pts[0].k), X, Y + Ht + 70, { size: 26, f: F.m, w: 500, c: 'rgba(255,255,255,.6)' });
    if (n > 1) T(g, lab(pts[n - 1].k), X + Wd, Y + Ht + 70, { size: 26, f: F.m, w: 500, align: 'right', c: 'rgba(255,255,255,.6)' });
    g.restore();
  }
  // one of the four numbers under a song (plays, last week, best, weeks)
  function cdChip(g, lab, val, x, y, w, a, gold) {
    g.save(); g.globalAlpha *= a; g.fillStyle = 'rgba(0,0,0,.3)'; rr(g, x, y, w, 128, 22); g.fill(); g.restore();
    T(g, val, x + 24, y + 66, { size: 46, w: 800, f: F.m, a, c: gold ? '#ffbb33' : '#fff', maxW: w - 30, lines: 1 });
    T(g, lab, x + 24, y + 106, { size: 22, w: 600, f: F.s, a, c: 'rgba(255,255,255,.62)', maxW: w - 30, lines: 1 });
  }
  const cdPal = r => r === 1 ? PALS[3] : r <= 5 ? PALS[6] : r <= 10 ? PALS[4] : r <= 20 ? PALS[1] : PALS[0];

  // The screens, last place to first. Options come from cdOpts (the ⚙ sheet).
  function cdBuildSlides(D) {
    // a shared link's copy carries its maker's options (linkMake), so friends see the same show
    const o = D.opts || cdOpts(), per = D.per, list = D.list, S = [];
    const top = cdTopFor(o, per, list.length) || list.length, secs = o.spd;
    // a word for this period type: key_week / key_month
    const w = (k, v) => t(k + '_' + per, v);
    // best: in the Share panel's Suggested set: every screen but the short
    // breaks and the places below the Top 10 (those still go in by hand)
    const isBest = id => !/^brk/.test(id) && !(/^p\d+$/.test(id) && +id.slice(1) > 10);
    const add = (id, name, dur, song, draw, x = {}) => S.push({ id, name, dur, song: song || null, quiet: !!x.quiet, best: isBest(id),
      draw: (g, tt) => { draw(g, tt); vignette(g); grain(g, tt); if (!x.bare) stamp(g); } });
    const songOf = x => x ? [x.title, x.artist, x.album || ''] : null;
    const kick = (g, s, a) => T(g, String(s).toUpperCase(), 90, 250, { size: 30, w: 600, f: F.m, c: 'rgba(255,255,255,.78)', a, ls: '5px', maxW: 900, lines: 1 });
    const unitN = (n) => t(n === 1 ? 'cd_units_one_' + per : 'cd_units_' + per, { n: fmt(n) });

    // Opening: the week in numbers
    const pct = D.prevTotal ? Math.round((D.total / D.prevTotal - 1) * 100) : null;
    const playsLine = pct == null ? w('cd_open_first') : pct > 0 ? w('cd_open_up', { n: fmt(pct) }) : pct < 0 ? w('cd_open_down', { n: fmt(-pct) }) : w('cd_open_same');
    // no spoilers (user, 2026-12-04): the opening plays the top Bubbling
    // Under song (Weekly), or else the last place, the first song the
    // countdown reveals anyway. The big story teasers play the same.
    const introSong = songOf((D.bu && D.bu.list[0]) || list[list.length - 1]);
    // a slow equalizer along the bottom edge (intro ending + opening backdrop)
    const eqFloor = (g, tt, a, n = 18) => {
      const bw = W / n;
      for (let i = 0; i < n; i++) {
        const lv = RM ? 0.5 : (Math.sin(tt * 5 + i * 0.9) * 0.5 + 0.5) * (Math.sin(tt * 1.9 + i * 0.4) * 0.3 + 0.7);
        const h = 70 + lv * 230;
        const gr = g.createLinearGradient(0, H - h, 0, H); gr.addColorStop(0, BRAND[i % 8] + 'aa'); gr.addColorStop(1, BRAND[i % 8] + '00');
        g.save(); g.globalAlpha *= a; g.fillStyle = gr; rr(g, i * bw + 7, H - h, bw - 14, h + 20, 12); g.fill(); g.restore();
      }
    };

    /* Studio intro (2026-12-08, the user's ask): like the Soundtrack's
       "dankcharts.fm presents", with its own start. Equalizer bars rise from
       all four edges of the screen, fifteen of them break loose and fly in,
       each landing where one piece of the logo starts and drawing that piece
       (drawLogo o.pf), so the bars build the "d"; a flash, then the logo's
       bars bounce like an equalizer under "dankcharts.fm presents". The music
       is the opening's (no spoilers). Reduced motion: the finished frame. */
    const LH = 560, LS = LH / 500, LX = 540 - LH * 336 / 500 / 2, LY = 470;
    const toCv = (px, py) => [LX + (px - 76) * LS, LY + (py - 10) * LS];
    const LOGO_CX = 540, LOGO_CY = LY + 250 * LS;   // the drawing spans y 24..495 in logo units
    // where each piece starts drawing, and which way the pen moves there
    const heads = LOGO.map(p => {
      if (p.r) {
        const a0 = p.a[0] * Math.PI / 180, a1 = p.a[1] * Math.PI / 180;
        const [x, y] = toCv(LCX + p.r * Math.cos(a0), LCY + p.r * Math.sin(a0));
        return { x, y, ang: a0 + (a1 < a0 ? -1 : 1) * Math.PI / 2 };
      }
      const [x, y] = toCv(p.x, p.y[0]); return { x, y, ang: -Math.PI / 2 };
    });
    // the edge bars: top, right, bottom, left; each grows inward from its edge
    const EDGES = [
      { n: 12, at: f => [f * W, 0], d: [0, 1] }, { n: 20, at: f => [W, f * H], d: [-1, 0] },
      { n: 12, at: f => [f * W, H], d: [0, -1] }, { n: 20, at: f => [0, f * H], d: [1, 0] },
    ];
    const bars = [];
    EDGES.forEach((E, e) => { for (let j = 0; j < E.n; j++) { const [x, y] = E.at((j + 0.5) / E.n); bars.push({ e, j, x, y, d: E.d, c: BRAND[(j + e * 3) % 8], ph: j * 0.9 + e * 2.1, fly: -1 }); } });
    // the fifteen flyers: piece i leaves from edge i % 4, spread evenly along it
    const flyers = LOGO.map((p, i) => ({ i, e: i % 4 }));
    [0, 1, 2, 3].forEach(e => {
      const mine = flyers.filter(f => f.e === e), list2 = bars.filter(b => b.e === e);
      mine.forEach((f, k) => { const b = list2[Math.round((k + 0.5) / mine.length * list2.length - 0.5)]; b.fly = f.i; b.c = LOGO[f.i].c; f.bar = b; });
    });
    const LAUNCH = i => 0.75 + i * 0.045, TRAVEL = 0.7, LAND = i => LAUNCH(i) + TRAVEL;
    const barLen = (b, T0) => {
      const lv = RM ? 0.5 : Math.sin(T0 * 6 + b.ph) * 0.5 + 0.5;
      const grow = ap(T0, 0.05 + (b.j % 5) * 0.06, 0.4), back = 1 - ap(T0, 1.35 + (b.j % 4) * 0.05, 0.45);
      return (50 + lv * 150) * grow * back;
    };
    const ease = u => u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    // where flyer i is at time T0 (u 0..1 along a curved path) and which way it points
    const flyAt = (f, T0) => {
      const b = f.bar, h = heads[f.i], L0 = barLen(b, LAUNCH(f.i));
      const sx = b.x + b.d[0] * L0, sy = b.y + b.d[1] * L0;
      const u = clamp((T0 - LAUNCH(f.i)) / TRAVEL), e = ease(u);
      // the curve's bend: sideways off the straight line, alternating per piece
      const mx = (sx + h.x) / 2, my = (sy + h.y) / 2, dx = h.x - sx, dy = h.y - sy, dl = Math.hypot(dx, dy) || 1, bend = (f.i % 2 ? 1 : -1) * 0.28 * dl;
      const cx = mx - dy / dl * bend, cy = my + dx / dl * bend;
      const x = (1 - e) * (1 - e) * sx + 2 * (1 - e) * e * cx + e * e * h.x, y = (1 - e) * (1 - e) * sy + 2 * (1 - e) * e * cy + e * e * h.y;
      const a0 = Math.atan2(b.d[1], b.d[0]); let da = h.ang - a0; da = Math.atan2(Math.sin(da), Math.cos(da));
      return { x, y, ang: a0 + da * e, u, e };
    };
    add('intro', t('sf_n_intro'), 4.8, introSong, (g, tt) => {
      const T0 = RM ? 9 : tt;
      g.fillStyle = '#07090f'; g.fillRect(0, 0, W, H);
      // the glow behind the logo grows as the pieces land
      const glow = 0.35 + 0.65 * ap(T0, 1.6, 0.8);
      const rg = g.createRadialGradient(LOGO_CX, LOGO_CY, 0, LOGO_CX, LOGO_CY, 950);
      rg.addColorStop(0, `rgba(48,40,120,${0.9 * glow})`); rg.addColorStop(1, 'rgba(7,9,15,0)');
      g.fillStyle = rg; g.fillRect(0, 0, W, H);
      g.save(); g.lineCap = 'round';
      // 1) the edge equalizer (a bar that flew off is gone from its edge)
      bars.forEach(b => {
        if (b.fly >= 0 && T0 >= LAUNCH(b.fly)) return;
        const L = barLen(b, T0); if (L < 2) return;
        g.strokeStyle = b.c; g.lineWidth = 26 * LS; g.globalAlpha = b.fly >= 0 ? 1 : 0.75;
        g.beginPath(); g.moveTo(b.x - b.d[0] * 20, b.y - b.d[1] * 20); g.lineTo(b.x + b.d[0] * L, b.y + b.d[1] * L); g.stroke();
      });
      // 2) the flyers, with a fading trail, shrinking as they land
      flyers.forEach(f => {
        if (T0 < LAUNCH(f.i) || T0 >= LAND(f.i)) return;
        g.strokeStyle = LOGO[f.i].c; g.lineWidth = 26 * LS;
        for (let k = 4; k >= 0; k--) {
          const q = flyAt(f, T0 - k * 0.025); if (q.u <= 0) continue;
          const len = 110 * (1 - q.e) + 14;
          g.globalAlpha = k ? 0.32 * (1 - k / 5) : 1;
          g.beginPath(); g.moveTo(q.x - Math.cos(q.ang) * len, q.y - Math.sin(q.ang) * len); g.lineTo(q.x, q.y); g.stroke();
        }
      });
      // 3) little sparks where each one lands
      g.globalAlpha = 1;
      flyers.forEach(f => {
        const u = (T0 - LAND(f.i)) / 0.45; if (RM || u < 0 || u > 1) return;
        const h = heads[f.i];
        g.fillStyle = LOGO[f.i].c;
        for (let k = 0; k < 6; k++) {
          const an = k * Math.PI / 3 + f.i, r = 14 + eo(u) * 60;
          g.globalAlpha = 1 - u; g.beginPath(); g.arc(h.x + Math.cos(an) * r, h.y + Math.sin(an) * r, 6 * (1 - u) + 2, 0, 7); g.fill();
        }
      });
      g.restore();
      // 4) the logo: each piece draws itself from where its bar landed, then the bars bounce
      drawLogo(g, LX, LY, LH, T0, { pf: i => RM ? 1 : ap(T0, LAND(i), 0.35), eq: RM ? 0 : clamp((T0 - 2.55) / 0.4) });
      // 5) a flash ring once the "d" is whole
      const fu = (T0 - 2.15) / 0.8;
      if (!RM && fu > 0 && fu < 1) {
        g.save(); g.globalAlpha = 0.55 * (1 - fu); g.strokeStyle = '#fff'; g.lineWidth = 10 * (1 - fu) + 2;
        g.beginPath(); g.arc(LOGO_CX, LOGO_CY, 120 + eo(fu) * 520, 0, 7); g.stroke(); g.restore();
      }
      // 6) the floor equalizer comes back, softly, under the name
      eqFloor(g, tt, 0.5 * ap(T0, 2.5, 0.8));
      drawWordmark(g, 540, 1110, 104, ap(T0, 2.4, 0.5));
      T(g, t('sf_presents').toUpperCase(), 540, 1230 + (1 - ap(T0, 2.8, 0.5)) * 30, { size: 40, w: 600, f: F.m, ls: '14px', align: 'center', a: ap(T0, 2.8, 0.5), c: 'rgba(255,255,255,.8)' });
    }, { bare: true });

    /* Opening: the week / month in numbers (redone 2026-12-08: the user
       found it plain). An "on air" dot by the kicker, the title in a soft
       gradient, the period as a gold pill, the plays counting up with a
       ▲/▼ chip, a bar chart of the last 8 periods, four coloured tiles that
       pop in with their numbers counting, a big ghost "#N" behind, and the
       equalizer floor from the intro still moving underneath. */
    const OPEN_TILES = [
      { c: '#72bbff', ic: '♪' }, { c: '#ffbb33', ic: '★' }, { c: '#28d2c4', ic: '↺' }, { c: '#ff6b7f', ic: '↘' },
    ];
    // biggest size (max → 70) where s wraps into at most n lines of maxW
    const fitLines = (g, s, max, maxW, n, f = F.d) => {
      let z = max;
      for (; z > 70; z -= 4) {
        g.save(); g.font = `800 ${z}px ${f}`;
        let lines = 1, cur = '';
        String(s).split(' ').forEach(wd => { const tr = cur ? cur + ' ' + wd : wd; if (g.measureText(tr).width > maxW && cur) { lines++; cur = wd; } else cur = tr; });
        g.restore(); if (lines <= n) break;
      }
      return z;
    };
    add('open', t('cd_n_open'), 7.5, introSong, (g, tt) => {
      bg(g, tt, PALS[0]);
      const N = list.length;
      // the ghost countdown number behind everything, breathing
      g.save(); g.globalAlpha = 0.05 * ap(tt, 0.3, 1); g.font = `800 560px ${F.m}`; g.textAlign = 'right';
      g.strokeStyle = '#fff'; g.lineWidth = 4; g.translate(1050, 1700); const sc = RM ? 1 : 1 + Math.sin(tt * 2.2) * 0.015; g.scale(sc, sc);
      g.strokeText('#' + N, 0, 0); g.restore();
      eqFloor(g, tt, 0.22);
      // kicker with a pulsing "on air" dot
      const ka = ap(tt, 0.1);
      g.save(); g.globalAlpha = ka * (RM ? 1 : 0.6 + 0.4 * Math.sin(tt * 4)); g.fillStyle = '#ff4d6a';
      g.beginPath(); g.arc(101, 240, 10, 0, 7); g.fill(); g.restore();
      T(g, t('cd_kicker_' + per, { n: fmt(N) }).toUpperCase(), 128, 250, { size: 30, w: 600, f: F.m, c: 'rgba(255,255,255,.8)', a: ka, ls: '5px', maxW: 860, lines: 1 });
      // the title, two lines at most, white into lavender, sliding up
      // one line when it still reads big ("The Weekly Top 10"), else two
      const tz1 = fitLines(g, D.film.title, 124, 900, 1), tz = tz1 >= 96 ? tz1 : fitLines(g, D.film.title, 124, 900, 2);
      const tg = g.createLinearGradient(90, 0, 990, 0); tg.addColorStop(0, '#ffffff'); tg.addColorStop(1, '#d6c4ff');
      const y1 = T(g, D.film.title, 90, 400 + tz * 0.75 + (1 - ap(tt, 0.2, 0.6)) * 40, { size: tz, w: 800, a: ap(tt, 0.2, 0.6), maxW: 900, lines: 2, lh: 1.0, c: tg });
      // the period as a gold-outlined pill
      const pa = ap(tt, 0.5);
      g.save(); g.font = `600 40px ${F.s}`; const pw = Math.min(900, g.measureText(D.label).width + 64); g.restore();
      const py = y1 + 40;
      g.save(); g.globalAlpha *= pa; rr(g, 90, py, pw, 74, 37); g.fillStyle = 'rgba(255,187,51,.12)'; g.fill(); g.strokeStyle = 'rgba(255,187,51,.7)'; g.lineWidth = 3; g.stroke(); g.restore();
      T(g, D.label, 122, py + 51, { size: 40, w: 600, f: F.s, a: pa, c: '#ffd27a', maxW: 840, lines: 1 });
      // the plays, counting up, with the ▲ / ▼ chip beside
      const nb = py + 74 + 190, cnt = RM ? D.total : D.total * eo(clamp((tt - 0.8) / 1.2));
      const nz = fit(g, fmt(D.total), 180, 620, 800, F.m);
      T(g, fmt(cnt), 90, nb, { size: nz, w: 800, f: F.m, a: ap(tt, 0.8) });
      if (pct != null && pct !== 0) {
        g.save(); g.font = `800 ${nz}px ${F.m}`; const nw = g.measureText(fmt(D.total)).width; g.restore();
        const up = pct > 0, s2 = (up ? '▲ ' : '▼ ') + fmt(Math.abs(pct)) + '%', ca = apb(tt, 2.0);
        g.save(); g.font = `800 40px ${F.m}`; const cw = g.measureText(s2).width + 44; g.restore();
        const cx = 90 + nw + 30, cy = nb - nz * 0.5 - 34;
        g.save(); g.globalAlpha *= clamp(ca); g.translate(cx + cw / 2, cy + 34); g.scale(ca, ca);
        rr(g, -cw / 2, -34, cw, 68, 34); g.fillStyle = up ? 'rgba(155,225,93,.2)' : 'rgba(255,107,127,.2)'; g.fill();
        g.strokeStyle = up ? '#9be15d' : '#ff6b7f'; g.lineWidth = 3; g.stroke(); g.restore();
        T(g, s2, cx + cw / 2, cy + 48, { size: 40, w: 800, f: F.m, align: 'center', a: clamp(ca), c: up ? '#9be15d' : '#ff8a9e' });
      }
      const ly = T(g, playsLine, 90, nb + 66, { size: 36, w: 500, f: F.s, a: ap(tt, 1), c: 'rgba(255,255,255,.8)', maxW: 900, lines: 2 });
      // the last 8 periods as bars: this one gold, the one before brighter
      const tr = D.trend || [], mx = Math.max(1, ...tr.map(x => x.v));
      const barTop = ly + 40, base = 1185, mh = base - barTop - 10;
      if (tr.filter(x => x.v).length >= 2 && mh > 60) {
        const n = tr.length, gap = 14, bw = (900 - gap * (n - 1)) / n;
        tr.forEach((x, i) => {
          const cur = i === n - 1, last = i === n - 2, bx = 90 + i * (bw + gap);
          const h = Math.max(6, mh * (x.v / mx)) * ap(tt, 1.2 + i * 0.07, 0.5);
          g.fillStyle = cur ? '#ffbb33' : last ? 'rgba(255,255,255,.55)' : 'rgba(255,255,255,.2)';
          rr(g, bx, base - h, bw, h, 12); g.fill();
          const d = cdDate(per, x.k), lab = per === 'week' ? dayMonth(d) : monthShort(d.getMonth());
          T(g, lab, bx + bw / 2, base + 34, { size: 22, w: cur ? 800 : 600, f: F.m, align: 'center', a: ap(tt, 1.4), c: cur ? '#ffbb33' : 'rgba(255,255,255,.55)', maxW: bw + gap, lines: 1 });
        });
      }
      // the four tiles: pop in, numbers count up, each with its colour and sign
      const cells = [[N, t('cd_cell_songs')], [D.newCount, t('cd_cell_new')], [D.reCount, t('cd_cell_re')], [D.left.length, t('cd_cell_off')]];
      cells.forEach(([v, l], i) => {
        const st = 1.6 + i * 0.15, a = apb(tt, st), x = 90 + (i % 2) * 460, y = 1265 + Math.floor(i / 2) * 185, tc = OPEN_TILES[i];
        g.save(); g.globalAlpha *= clamp(a); g.translate(x + 220, y + 80); g.scale(0.85 + 0.15 * a, 0.85 + 0.15 * a); g.translate(-x - 220, -y - 80);
        rr(g, x, y, 440, 160, 26); g.fillStyle = 'rgba(255,255,255,.07)'; g.fill();
        g.strokeStyle = tc.c + '66'; g.lineWidth = 2; g.stroke();
        rr(g, x, y + 26, 8, 108, 4); g.fillStyle = tc.c; g.fill();
        g.beginPath(); g.arc(x + 382, y + 52, 30, 0, 7); g.fillStyle = tc.c + '22'; g.fill();
        g.restore();
        const ca = clamp(a), vv = RM ? v : v * eo(clamp((tt - st) / 0.9));
        T(g, tc.ic, x + 382, y + 64, { size: 32, w: 700, f: F.s, align: 'center', a: ca, c: tc.c });
        T(g, fmt(vv), x + 36, y + 90, { size: 76, w: 800, f: F.m, a: ca, c: i === 0 ? '#fff' : tc.c });
        T(g, l, x + 36, y + 134, { size: 28, w: 500, f: F.s, a: ca, c: 'rgba(255,255,255,.75)', maxW: 380, lines: 1 });
      });
      // "Counting down from #N…", glowing in and then gently breathing
      const ca2 = ap(tt, 2.4) * (RM || tt < 2.9 ? 1 : 0.8 + 0.2 * Math.sin(tt * 3));
      T(g, t('cd_counting', { n: N }), 90, 1695, { size: 46, w: 800, a: ca2, c: '#ffbb33' });
    });

    // Big moments (cdMoments), told twice so nothing is spoiled (user,
    // 2026-12-04): a TEASER after the opening (no covers, no places, "?"
    // tiles, and the opening's song for music), then the
    // REVEAL after #1 with the songs as a grid of covers and their places.
    const moment = (m, mi, reveal) => {
      const N = list.length, when = k => { const d = cdDate(per, k); return per === 'week' ? dateYear(d) : cap(monthLong(d.getMonth())) + ' ' + d.getFullYear(); };
      const head = m.kind === 'sweep' ? t('cd_mo_sweep', { a: m.a }) : m.kind === 'block' ? t('cd_mo_block', { a: m.a, k: m.k })
        : m.kind === 'most' ? t('cd_mo_most', { a: m.a }) : m.kind === 'newtop' ? t('cd_mo_newtop', { k: m.k })
        : m.kind === 'turn' ? t('cd_mo_turn', { k: m.k }) : t('cd_mo_shake');
      const sub = m.kind === 'sweep' ? t('cd_mo_sweep_sub', { a: m.a, n: fmt(m.n) })
        : m.kind === 'block' ? t(m.n > m.k ? 'cd_mo_block_sub_more' : 'cd_mo_block_sub', { a: m.a, k: m.k, n: fmt(m.n) })
        : m.kind === 'most' ? t('cd_mo_most_sub', { a: m.a, n: fmt(m.n), size: fmt(N) })
        : m.kind === 'newtop' ? w('cd_mo_newtop_sub', { k: m.k }) : m.kind === 'turn' ? w('cd_mo_turn_sub', { k: m.k })
        : m.since ? w('cd_mo_shake_since', { l: fmt(m.l), i: fmt(m.i), d: when(m.since) })
        : w('cd_mo_shake_ever', { l: fmt(m.l), i: fmt(m.i) });
      const songs = m.songs.slice(0, 10), artistM = m.kind === 'sweep' || m.kind === 'block' || m.kind === 'most', pal = artistM ? PALS[3] : PALS[6];
      // the teaser's words: who / what, never where
      const tHead = m.kind === 'sweep' ? t('cd_mt_sweep', { a: m.a }) : artistM ? w('cd_mt_artist', { a: m.a })
        : m.kind === 'newtop' ? t('cd_mt_newtop', { k: m.k }) : m.kind === 'turn' ? t('cd_mt_turn', { k: m.k }) : head;
      const tSub = m.kind === 'sweep' ? t('cd_mt_sweep_sub') : artistM ? t('cd_mt_artist_sub', { a: m.a, n: fmt(m.n), size: fmt(N) }) : sub;
      // the teaser plays the opening's song: any song it's about could be
      // high up and give a place away
      if (!reveal) return add('mt' + mi, t('cd_n_moment'), 7, introSong, (g, tt) => {
        bg(g, tt, pal);
        kick(g, w('cd_mo_kicker'), ap(tt, 0.1));
        const y1 = T(g, tHead, 90, 420, { size: 104, w: 800, a: ap(tt, 0.2), maxW: 900, lh: 1.05, lines: 3 });
        const y2 = T(g, tSub, 90, y1 + 90, { size: 42, w: 500, f: F.s, a: ap(tt, 0.6), c: 'rgba(255,255,255,.86)', maxW: 900, lines: 3 });
        if (m.kind === 'shake') {
          // out / in, big
          const a = ap(tt, 1.1);
          T(g, '−' + fmt(m.l), 90, y2 + 260, { size: 170, w: 800, f: F.m, a, c: '#ff6b7f' });
          T(g, '+' + fmt(m.i), 540, y2 + 260, { size: 170, w: 800, f: F.m, a: ap(tt, 1.4), c: '#9be15d' });
          T(g, t('cd_cell_off'), 90, y2 + 320, { size: 34, w: 500, f: F.s, a, c: 'rgba(255,255,255,.72)' });
          T(g, t('cd_cell_in'), 540, y2 + 320, { size: 34, w: 500, f: F.s, a: ap(tt, 1.4), c: 'rgba(255,255,255,.72)' });
          return;
        }
        // mystery tiles, one per song it's about (up to 10), turning up one by one
        const cw = 160, gap = 25, top = y2 + 110, n = Math.min(10, m.kind === 'newtop' || m.kind === 'turn' ? m.k : m.n);
        for (let i = 0; i < n; i++) {
          const a = ap(tt, 1.1 + i * 0.12), cx = 90 + (i % 5) * (cw + gap), cy = top + Math.floor(i / 5) * (cw + 40);
          const p = RM ? 0 : Math.sin(tt * 2 + i) * 0.04;
          g.save(); g.globalAlpha *= a; g.translate(0, (1 - a) * 40);
          g.fillStyle = 'rgba(255,255,255,' + (0.1 + p) + ')'; rr(g, cx, cy, cw, cw, 18); g.fill();
          g.strokeStyle = 'rgba(255,187,51,.45)'; g.lineWidth = 3; g.stroke(); g.restore();
          T(g, '?', cx + cw / 2, cy + cw / 2 + 28, { size: 80, w: 800, align: 'center', a, c: '#ffbb33' });
        }
      });
      add('mr' + mi, t('cd_n_moment'), 8, songOf(songs[0] || list[0]), (g, tt) => {
        bg(g, tt, pal);
        kick(g, t('cd_mo_reveal'), ap(tt, 0.1));
        const y1 = T(g, head, 90, 420, { size: 104, w: 800, a: ap(tt, 0.2), maxW: 900, lh: 1.05, lines: 3 });
        const y2 = T(g, sub, 90, y1 + 90, { size: 42, w: 500, f: F.s, a: ap(tt, 0.6), c: 'rgba(255,255,255,.86)', maxW: 900, lines: 3 });
        // the songs: 5 a row, the place under each, NEW / RE on new and returning ones
        const cw = 160, gap = 25, top = y2 + 110;
        songs.forEach((x, i) => {
          const a = ap(tt, 1.1 + i * 0.12), cx = 90 + (i % 5) * (cw + gap), cy = top + Math.floor(i / 5) * (cw + 110);
          g.save(); g.translate(0, (1 - a) * 40);
          cover(g, picKey('s', x.title, x.artist), cx, cy, cw, { a });
          T(g, '#' + x.r, cx, cy + cw + 48, { size: 36, w: 800, f: F.m, a });
          if (x.mv === 'new' || x.mv === 're') {
            const tag = t(x.mv === 'new' ? 'badge_new' : 'badge_re');
            g.save(); g.globalAlpha *= a; g.fillStyle = '#ffbb33'; g.font = `800 22px ${F.m}`;
            const tw = g.measureText(tag).width + 20; rr(g, cx + cw - tw - 8, cy + 8, tw, 34, 10); g.fill(); g.restore();
            T(g, tag, cx + cw - tw / 2 - 8, cy + 33, { size: 22, w: 800, f: F.m, a, align: 'center', c: '#1a1200' });
          }
          g.restore();
        });
      });
    };
    (D.moments || []).forEach((m, mi) => moment(m, mi, false));

    // Off the Chart: last week's / month's chart songs that are gone now
    if (o.off && D.left.length) add('off', t('sec_off_chart'), 7, songOf(D.left[0]), (g, tt) => {
      bg(g, tt, PALS[2]);
      kick(g, D.left.length === 1 ? t('cd_off_kicker_one') : t('cd_off_kicker', { n: fmt(D.left.length) }), ap(tt, 0.1));
      // own title (Spanish: "Salieron del ranking"), shrunk to fit one line so it is never cut to "Fuera del…"
      const offT = t('cd_off_title');
      T(g, offT, 90, 400, { size: fit(g, offT, 120, 900), w: 800, a: ap(tt, 0.2), maxW: 900, lines: 1 });
      D.left.slice(0, 6).forEach((x, i) => {
        const a = ap(tt, 0.7 + i * 0.25), y = 520 + i * 190;
        g.save(); g.translate((1 - a) * -80, 0);
        cover(g, picKey('s', x.title, x.artist), 90, y, 140, { a });
        T(g, x.title, 260, y + 56, { size: 44, w: 700, a, maxW: 520, lines: 1 });
        T(g, x.artist, 260, y + 104, { size: 30, w: 400, f: F.s, a, c: 'rgba(255,255,255,.72)', maxW: 400, lines: 1 });
        T(g, t('cd_was', { n: x.lastRank }), 990, y + 56, { size: 32, w: 700, f: F.m, a, align: 'right' });
        T(g, t(x.woc === 1 ? 'cd_off_meta_one_' + per : 'cd_off_meta_' + per, { n: fmt(x.woc), p: x.peak }), 990, y + 102, { size: 24, w: 500, f: F.m, a, align: 'right', c: 'rgba(255,255,255,.62)', maxW: 320, lines: 1 });
        g.restore();
      });
      if (D.left.length > 6) T(g, t('cd_more', { n: fmt(D.left.length - 6) }), 90, 1700, { size: 34, w: 500, f: F.s, a: ap(tt, 2.4), c: 'rgba(255,255,255,.72)' });
    });

    // Bubbling Under (Weekly only, as on the site), under its own name and tags
    const B = D.bu;
    if (o.bu && B && B.list.length) {
      const hot = B.surging || B.list[0];
      add('bu', t('cd_bu_title'), 9, songOf(hot), (g, tt) => {
        bg(g, tt, PALS[5]);
        kick(g, t('sec_bubbling_under', { n: list.length }), ap(tt, 0.1));
        T(g, t('cd_bu_title'), 90, 400, { size: fit(g, t('cd_bu_title'), 120, 900), w: 800, a: ap(tt, 0.2) });
        T(g, t('cd_bu_sub'), 90, 470, { size: 38, w: 400, f: F.s, a: ap(tt, 0.35), c: 'rgba(255,255,255,.82)', maxW: 900, lines: 1 });
        B.list.slice(0, 6).forEach((x, i) => {
          const a = ap(tt, 0.7 + i * 0.25), y = 560 + i * 190, on = x === B.surging;
          if (on) { g.save(); g.globalAlpha *= a; g.fillStyle = 'rgba(155,225,93,.16)'; rr(g, 70, y - 18, 940, 176, 26); g.fill(); g.strokeStyle = '#9be15d'; g.lineWidth = 3; g.stroke(); g.restore(); }
          T(g, '#' + x.buRank, 90, y + 84, { size: 42, w: 800, f: F.m, a, c: 'rgba(255,255,255,.78)' });
          cover(g, picKey('s', x.title, x.artist), 230, y, 140, { a });
          T(g, x.title, 395, y + 44, { size: 40, w: 700, a, maxW: 400, lines: 1 });
          T(g, x.artist, 395, y + 88, { size: 28, w: 400, f: F.s, a, c: 'rgba(255,255,255,.72)', maxW: 400, lines: 1 });
          if (x.tag) T(g, t('bu_badge_' + x.tag[0]) + '  ·  ' + t('bu_badge_' + x.tag[0] + '_title', x.tag[1]), 395, y + 126, { size: 22, w: 600, f: F.s, a, c: on ? '#9be15d' : '#ffd98a', maxW: 595, lh: 1.2, lines: 2 });
          T(g, x.away ? t(x.away === 1 ? 'bu_away_short_one' : 'bu_away_short_other', { n: fmt(x.away) }) : t('bu_level_short', { n: list.length }), 990, y + 50, { size: 34, w: 800, f: F.m, a, align: 'right' });
          if (x.away) T(g, t('cd_bu_from', { n: list.length }), 990, y + 86, { size: 22, w: 500, f: F.m, a, align: 'right', c: 'rgba(255,255,255,.58)' });
        });
        if (B.list.length > 6) T(g, t('cd_bu_more', { n: fmt(B.list.length - 6) }), 90, 1700, { size: 34, w: 500, f: F.s, a: ap(tt, 2.4), c: 'rgba(255,255,255,.72)' });
      });
    }

    // The places below the pick, together on one rolling screen
    if (top < list.length) {
      const rest = list.slice(top).reverse(), d = Math.max(6, Math.min(16, rest.length * 0.35));
      add('rest', t('cd_n_rest'), d, songOf(list[top]), (g, tt) => {
        bg(g, tt, PALS[0]);
        kick(g, t('cd_rest_kicker', { a: list.length, b: top + 1 }), ap(tt, 0.1));
        T(g, t('cd_n_rest'), 90, 380, { size: fit(g, t('cd_n_rest'), 100, 900), w: 800, a: ap(tt, 0.2) });
        const rowH = 118, top0 = 450, view = 1250, sc = Math.max(0, rest.length * rowH - view) * (RM ? 1 : clamp((tt - 1) / (d - 2)));
        g.save(); g.beginPath(); g.rect(0, top0, W, view); g.clip();
        rest.forEach((x, i) => {
          const y = top0 + i * rowH - sc; if (y < top0 - rowH || y > top0 + view) return;
          T(g, String(x.r), 170, y + 70, { size: 46, w: 800, f: F.m, align: 'right' });
          moveBadge(g, x.mv, 195, y + 36, 40);
          cover(g, picKey('s', x.title, x.artist), 350, y + 10, 96, { shadow: false });
          T(g, x.title, 470, y + 52, { size: 36, w: 700, maxW: 520, lines: 1 });
          T(g, x.artist, 470, y + 92, { size: 26, w: 400, f: F.s, c: 'rgba(255,255,255,.66)', maxW: 520, lines: 1 });
        });
        g.restore();
      });
    }

    // One screen per place, last to first, with a short break before the top 10 and the top 5
    const used = new Set();
    const facts = [['cd_f_climb', D.climber], ['cd_f_new', D.topNew], ['cd_f_fall', D.faller], ['cd_f_long', D.longest]];
    for (let i = top - 1; i >= 1; i--) {
      const x = list[i];
      if ((i === 9 && top > 12) || (i === 4 && top > 6)) {
        const n = i + 1, f = facts.find(([l, y]) => y && y.r > n && !used.has(l)) || null;
        if (f) used.add(f[0]);
        add('brk' + n, t('cd_n_break', { n }), 4.5, null, (g, tt) => {
          bg(g, tt, cdPal(n));
          T(g, t('cd_into').toUpperCase(), 90, 700, { size: 46, w: 800, f: F.m, a: ap(tt, 0.1), c: 'rgba(255,255,255,.78)', ls: '4px' });
          T(g, t('cd_top', { n }), 80, 960, { size: fit(g, t('cd_top', { n }), 300, 920), w: 800, a: ap(tt, 0.2) });
          if (f) {
            const a = ap(tt, 0.9), y = f[1];
            T(g, t(f[0]), 90, 1180, { size: 36, w: 700, f: F.m, a, c: '#ffbb33', maxW: 900, lines: 1 });
            cover(g, picKey('s', y.title, y.artist), 90, 1230, 180, { a });
            T(g, y.title, 300, 1300, { size: 48, w: 700, a, maxW: 690, lines: 1 });
            T(g, cdHead(y, per) + ' · ' + y.artist, 300, 1360, { size: 32, w: 400, f: F.s, a, c: 'rgba(255,255,255,.78)', maxW: 690, lines: 1 });
          }
        });
      }
      const k = picKey('s', x.title, x.artist), lines = cdLines(D, x), head = cdHead(x, per);
      add('p' + x.r, '#' + x.r + ' · ' + x.title, secs, songOf(x), (g, tt) => {
        coverBg(g, k, tt);
        T(g, '#' + x.r, 70, 470, { size: x.r >= 100 ? 220 : 280, w: 800, a: ap(tt, 0, 0.4) });
        moveBadge(g, x.mv, 640, 250, 64);
        cover(g, k, 640 + (1 - ap(tt, 0.15, 0.6)) * 300, 340, 360, { a: ap(tt, 0.15, 0.6) });
        const y1 = T(g, x.title, 90, 840, { size: fit(g, x.title, 92, 900), w: 800, a: ap(tt, 0.35), maxW: 900, lines: 2 });
        const y2 = T(g, x.artist, 90, y1 + 30, { size: 44, w: 400, f: F.s, a: ap(tt, 0.45), c: 'rgba(255,255,255,.82)', maxW: 900, lines: 1 });
        let y = T(g, head, 90, y2 + 70, { size: 56, w: 800, a: ap(tt, 0.6), c: x.mv === 'new' || x.newPeak ? '#ffbb33' : '#fff', maxW: 900, lines: 1 });
        // the story lines: each starts a line's height under the last (T returns just under a line)
        lines.forEach((l, j) => { y = T(g, l, 90, y + (j ? 38 : 58), { size: 36, w: 400, f: F.s, a: ap(tt, 0.8 + j * 0.25), c: 'rgba(255,255,255,.88)', maxW: 900, lh: 1.25, lines: 3 }); });
        const cw = (900 - 3 * 16) / 4, cy = Math.max(y + 20, 1300);
        [[t('cd_c_plays'), fmt(x.plays)], [w('cd_c_last'), x.pr ? '#' + x.pr : '–'], [t('cd_c_best'), '#' + x.peak], [w('cd_c_units'), fmt(x.woc)]]
          .forEach(([l, v], j) => cdChip(g, l, v, 90 + j * (cw + 16), cy, cw, ap(tt, 1 + j * 0.1), j === 2 && x.newPeak));
        if (x.woc > 1 && cy < 1500) cdRunLine(g, x, tt, 150, cy + 210, 830, Math.min(240, 1700 - cy - 290), D, ap(tt, 1.3));
        else if (x.woc === 1) T(g, t('cd_run_starts'), 90, cy + 220, { size: 38, w: 700, a: ap(tt, 1.4), c: '#ffbb33', maxW: 900, lines: 1 });
      });
    }

    // Drumroll, with the music turned down
    add('drum', t('cd_n_drum'), 4.5, null, (g, tt) => {
      bg(g, tt, PALS[3]);
      T(g, w('cd_drum_1'), 90, 640, { size: 80, w: 700, a: ap(tt, 0.1), maxW: 900, lines: 1 });
      T(g, t('cd_drum_2'), 90, 740, { size: 80, w: 700, a: ap(tt, 0.4), maxW: 900, lines: 1 });
      if (D.pastNo1.length) T(g, w('cd_before').toUpperCase(), 90, 1000, { size: 28, w: 700, f: F.m, a: ap(tt, 0.9), c: 'rgba(255,255,255,.62)', ls: '4px' });
      D.pastNo1.forEach((p, i) => {
        const a = ap(tt, 1.1 + i * 0.25), y = 1060 + i * 150;
        cover(g, picKey('s', p.title, p.artist), 90, y, 110, { a });
        T(g, p.title, 230, y + 50, { size: 40, w: 700, a, maxW: 740, lines: 1 });
        const when = per === 'week' ? dayMonth(ymd(p.key)) : cap(monthShort(cdDate('month', p.key).getMonth()));
        T(g, when + ' · ' + p.artist, 230, y + 94, { size: 28, w: 400, f: F.s, a, c: 'rgba(255,255,255,.66)', maxW: 740, lines: 1 });
      });
    }, { quiet: true });

    // Number one
    const n1 = list[0], k1 = picKey('s', n1.title, n1.artist), n1Lines = cdNo1Lines(D, n1);
    add('no1', t('cd_n_no1'), secs * 2 + 4, songOf(n1), (g, tt) => {
      coverBg(g, k1, tt); rays(g, 540, 700, tt, '#ffbb33');
      T(g, '#1', 540, 330, { size: 140, w: 800, align: 'center', a: ap(tt, 0), c: '#ffbb33' });
      const s = 520 * (0.6 + 0.4 * ap(tt, 0.2, 0.9));
      cover(g, k1, 540 - s / 2, 700 - s / 2, s, { a: ap(tt, 0.2, 0.6) });
      const y1 = T(g, n1.title, 540, 1110, { size: fit(g, n1.title, 100, 900), w: 800, align: 'center', a: ap(tt, 0.9), maxW: 920, lines: 2 });
      const y2 = T(g, n1.artist, 540, y1 + 30, { size: 46, w: 400, f: F.s, align: 'center', a: ap(tt, 1), c: 'rgba(255,255,255,.86)', maxW: 920, lines: 1 });
      let y = y2 + 20;
      n1Lines.forEach((l, j) => { y = T(g, l, 540, y + 40, { size: 38, w: j ? 400 : 700, f: j ? F.s : F.d, align: 'center', a: ap(tt, 1.3 + j * 0.3), c: j ? 'rgba(255,255,255,.86)' : '#ffbb33', maxW: 900, lh: 1.25, lines: 2 }); });
      if (n1.woc > 1) cdRunLine(g, n1, tt - 1.2, 150, Math.max(y + 60, 1480), 830, 170, D, ap(tt, 2.2));
    });

    // the big stories, revealed now that #1 is out
    (D.moments || []).forEach((m, mi) => moment(m, mi, true));

    // Wrap-up: the top 5, the honours, the ones to watch
    add('wrap', t('cd_n_wrap'), 11, songOf(n1), (g, tt) => {
      bg(g, tt, PALS[4]);
      kick(g, D.label, ap(tt, 0.1));
      T(g, w('cd_wrap_title'), 90, 360, { size: fit(g, w('cd_wrap_title'), 88, 900), w: 800, a: ap(tt, 0.2) });
      list.slice(0, 5).forEach((x, i) => {
        const a = ap(tt, 0.5 + i * 0.12), y = 410 + i * 108;
        T(g, String(x.r), 140, y + 64, { size: 46, w: 800, f: F.m, a, align: 'right', c: i ? '#fff' : '#ffbb33' });
        cover(g, picKey('s', x.title, x.artist), 170, y + 8, 88, { a, shadow: false });
        T(g, x.title, 282, y + 46, { size: 36, w: 700, a, maxW: 708, lines: 1 });
        T(g, x.artist, 282, y + 84, { size: 26, w: 400, f: F.s, a, c: 'rgba(255,255,255,.66)', maxW: 708, lines: 1 });
      });
      const hon = [['cd_hon_climb', D.climber, x => cdMoveTxt(x)], ['cd_hon_new', D.topNew, x => t('cd_h_new', { r: x.r })],
        ['cd_hon_fall', D.faller, x => cdMoveTxt(x)], ['cd_hon_long', D.longest, x => unitN(x.woc)]].filter(h => h[1]);
      hon.forEach(([l, x, v], i) => {
        const a = ap(tt, 1.4 + i * 0.15), cx = 90 + (i % 2) * 460, cy = 980 + Math.floor(i / 2) * 196;
        g.save(); g.globalAlpha *= a; g.fillStyle = 'rgba(0,0,0,.26)'; rr(g, cx, cy, 440, 176, 24); g.fill(); g.restore();
        T(g, t(l).toUpperCase(), cx + 28, cy + 46, { size: 22, w: 800, f: F.m, a, c: '#ffbb33', maxW: 390, lines: 1, ls: '2px' });
        T(g, x.title, cx + 28, cy + 98, { size: 36, w: 700, a, maxW: 390, lines: 1 });
        T(g, v(x), cx + 28, cy + 146, { size: 28, w: 500, f: F.m, a, c: 'rgba(255,255,255,.76)', maxW: 390, lines: 1 });
      });
      const watch = D.watch.filter(x => o.bu || !x.buRank).slice(0, 3);
      if (watch.length) {
        T(g, t('cd_watch').toUpperCase(), 90, 1430, { size: 26, w: 800, f: F.m, a: ap(tt, 2.2), c: '#9be15d', ls: '3px' });
        watch.forEach((x, i) => {
          const a = ap(tt, 2.4 + i * 0.15), y = 1460 + i * 104;
          cover(g, picKey('s', x.title, x.artist), 90, y, 84, { a, shadow: false });
          T(g, x.title, 200, y + 40, { size: 34, w: 700, a, maxW: 790, lines: 1 });
          const where = x.buRank ? t('cd_watch_bu', { r: x.buRank }) + (x.tag ? ' · ' + t('bu_badge_' + x.tag[0]) : '') : t('cd_watch_new', { r: x.r });
          T(g, where + ' · ' + x.artist, 200, y + 78, { size: 25, w: 400, f: F.s, a, c: 'rgba(255,255,255,.72)', maxW: 790, lines: 1 });
        });
      }
    });

    // backups for every screen's song, without spoilers (user, 2026-12-04):
    // only places already revealed by that screen (or being revealed on it),
    // then songs that left the chart and Bubbling Under ones. The same artist's songs come first,
    // then the places nearest to it. Before the countdown starts only the
    // last place counts as revealed; from #1 on, anything goes.
    const kk = s => (s[0] + '|' + s[1]).toLowerCase();
    let floor = list.length;   // the highest place shown so far
    S.forEach(sl => {
      const pm = /^p(\d+)$/.exec(sl.id);
      if (pm) floor = Math.min(floor, +pm[1]);
      else if (sl.id === 'rest') floor = Math.min(floor, top + 1);
      else if (sl.id === 'no1') floor = 1;
      if (!sl.song) return;
      const ok = list.filter(x => x.r >= floor).sort((a, b) => a.r - b.r);
      const wa = String(sl.song[1] || '').toLowerCase(), seen = new Set([kk(sl.song)]), out = [];
      for (const s of [...ok.filter(x => x.artist.toLowerCase() === wa), ...ok, ...D.left, ...(D.bu ? D.bu.list : [])].map(songOf)) { const q = kk(s); if (!seen.has(q)) { seen.add(q); out.push(s); } }
      sl.alts = out.slice(0, 6);
    });
    return S;
  }
  // a song's headline: "Up 5 to #7", "New at #12", "Back at #15", "Holds at #4", "Down 3 to #9"
  function cdHead(x, per) {
    return x.mv === 'new' ? t('cd_h_new', { r: x.r }) : x.mv === 're' ? t('cd_h_re', { r: x.r })
      : x.mv > 0 ? t('cd_h_up', { n: x.mv, r: x.r }) : x.mv < 0 ? t('cd_h_down', { n: -x.mv, r: x.r }) : t('cd_h_same', { r: x.r });
  }
  // up to three short lines about a song's run, the most telling first; only
  // what was true up to this week / month
  function cdLines(D, x) {
    const per = D.per, w = (k, v) => t(k + '_' + per, v), L = [];
    const when = k => per === 'week' ? dayMonth(ymd(k)) : cap(monthLong(cdDate('month', k).getMonth()));
    // compared by key, not object: a shared link's copy (JSON) has new objects
    const same = y => !!y && y.k === x.k;
    if (same(D.topNew)) L.push(w('cd_l_topnew'));
    if (same(D.climber)) L.push(w('cd_l_climber'));
    if (x.fromBu) L.push(w('cd_l_from_bu', { n: x.fromBu }));
    if (x.mv === 'new') L.push(w('cd_l_first', { n: fmt(x.plays) }));
    else if (x.mv === 're') L.push(t(x.gap === 1 ? 'cd_l_back_one_' + per : 'cd_l_back_' + per, { g: fmt(x.gap), d: x.debutRank, m: when(x.debutKey), p: x.prevPeak }));
    else {
      if (x.newPeak) L.push(t('cd_l_newpeak', { p: x.prevPeak }));
      const slipped = x.peakKey && x.peakKey < D.key && x.peak < x.r;
      // came in at its best and slid from there: say so once, not "came in at #1… reached #1"
      L.push(!slipped ? w('cd_l_run', { d: x.debutRank, date: when(x.debutKey) })
        : x.peakKey === x.debutKey ? w('cd_l_run_slip', { d: x.debutRank, date: when(x.debutKey) })
        : w('cd_l_run_peak', { d: x.debutRank, date: when(x.debutKey), p: x.peak, pdate: when(x.peakKey) }));
      if (x.at1 && x.r > 1) L.push(t(x.at1 === 1 ? 'cd_l_former1_one_' + per : 'cd_l_former1_' + per, { n: fmt(x.at1) }));
      if (same(D.longest) && x.woc > 2) L.push(w('cd_l_longest', { n: fmt(x.woc) }));
      else if (x.lowest) L.push(t('cd_l_lowest'));
      if (x.mv === 0) L.push(w('cd_l_same', { n: fmt(x.woc) }));
    }
    if (x.sameArtist) L.push(t('cd_l_artist', { n: x.sameArtist[1], a: x.sameArtist[0] }));
    if (x.mv !== 'new' && x.lastPlays) { const d = x.plays - x.lastPlays; if (Math.abs(d) >= 3) L.push(w(d > 0 ? 'cd_l_more' : 'cd_l_fewer', { n: fmt(x.plays), d: fmt(Math.abs(d)) })); }
    return L.slice(0, 3);
  }
  // the #1's lines: how it got to the top, its weeks there, its plays
  function cdNo1Lines(D, x) {
    const per = D.per, w = (k, v) => t(k + '_' + per, v), L = [];
    const prevNo1 = D.pastNo1[0] && D.pastNo1[0].key === D.prevK ? D.pastNo1[0] : null;
    if (x.mv === 'new') L.push(w('cd_n1_debut'));
    else if (x.at1Run > 1) L.push(w('cd_n1_run', { n: fmt(x.at1Run) }));
    else if (prevNo1 && prevNo1.k !== x.k) L.push(t('cd_n1_takes', { s: prevNo1.title }));
    else if (x.at1 > 1) L.push(t('cd_n1_back'));
    if (x.at1 > x.at1Run) L.push(w('cd_n1_total', { n: fmt(x.at1) }));
    else if (x.at1 === 1 && x.mv !== 'new') L.push(w('cd_n1_first', { n: fmt(x.woc) }));
    L.push(x.lastPlays ? t(x.plays >= x.lastPlays ? 'cd_n1_plays_up' : 'cd_n1_plays_down', { n: fmt(x.plays), m: fmt(x.lastPlays) }) : t('cd_n1_plays', { n: fmt(x.plays) }));
    return L;
  }

  /* ── The options sheet (⚙ in the player; opens by itself the first time) ── */
  function cdOptOpen() {
    const ov = document.getElementById('sfStory'); if (!ov || !P || !P.D.cd) return;
    let sh = ov.querySelector('.sf-cdo');
    if (!sh) {
      sh = document.createElement('div');
      sh.className = 'sf-cdo'; sh.hidden = true;
      sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-modal', 'true'); sh.setAttribute('aria-labelledby', 'sfCdoTitle');
      ov.appendChild(sh);
      sh.addEventListener('click', cdOptClick);
    }
    P.cdWasPlaying = P.cdWasPlaying != null ? P.cdWasPlaying : P.playing;
    P.playing = false; syncPaused();
    cdOptPaint();
    sh.hidden = false;
    (sh.querySelector('.sf-chip.is-on') || sh.querySelector('[data-cdo="go"]')).focus();
  }
  function cdOptPaint() {
    const sh = document.querySelector('#sfStory .sf-cdo'); if (!sh || !P) return;
    const o = cdOpts(), D = P.D, size = D.list.length, top = cdTopFor(o, D.per, size);
    const chip = (k, v, on, txt, dis) => `<button type="button" class="sf-chip${on ? ' is-on' : ''}" data-cdo="${k}" data-v="${v}" aria-pressed="${on}"${dis ? ' disabled' : ''}>${esc(txt)}</button>`;
    const tot = P.slides.reduce((a, s) => a + dur(s), 0);
    sh.innerHTML = `
      <div class="sf-pl-card">
        <div class="sf-sh-head">
          <h2 class="sf-pl-title" id="sfCdoTitle">${esc(t('cd_opt_title'))}</h2>
          <button type="button" class="sf-ib" data-cdo="close" aria-label="${esc(t('set_close'))}">${ICO.close}</button>
        </div>
        <p class="sf-pl-hint">${esc(t('cd_opt_size_' + D.per, { n: fmt(size) }))}</p>
        <div class="sf-cdo-g"><h3>${esc(t('cd_opt_places'))}</h3><div class="sf-chips">
          ${CD_TOPS.filter(n => n < size).map(n => chip('top', n, top === n, t('cd_top', { n }))).join('')}${chip('top', 0, !top, t('cd_opt_all', { n: fmt(size) }))}
        </div></div>
        <div class="sf-cdo-g"><h3>${esc(t('cd_opt_time'))}</h3><div class="sf-chips">
          ${CD_SPEEDS.map((s, i) => chip('spd', s, o.spd === s, t(['cd_opt_short', 'cd_opt_normal', 'cd_opt_long'][i], { n: s }))).join('')}
        </div></div>
        <div class="sf-cdo-g"><h3>${esc(t('cd_opt_also'))}</h3><div class="sf-chips">
          ${chip('off', 1, o.off, t('sec_off_chart'))}${chip('bu', 1, o.bu && D.per === 'week', t('cd_bu_title'), D.per !== 'week')}
        </div>${D.per !== 'week' ? `<p class="sf-pl-hint">${esc(t('cd_opt_bu_week'))}</p>` : ''}</div>
        <p class="sf-pl-hint sf-cdo-len">${esc(t('cd_opt_len', { n: fmt(P.slides.length), m: fmt(Math.max(1, Math.round(tot / 60))) }))}</p>
        <button type="button" class="sf-act sf-pl-go" data-cdo="go">${esc(t('cd_opt_go'))}</button>
      </div>`;
  }
  function cdOptClick(e) {
    const sh = e.currentTarget, b = e.target.closest('[data-cdo]');
    if (!b) { if (e.target === sh) cdOptClose(); return; }
    const k = b.dataset.cdo, o = cdOpts();
    if (k === 'close' || k === 'go') { cdOptClose(); return; }
    if (b.disabled) return;
    if (k === 'top') o.top[P.D.per] = +b.dataset.v;
    else if (k === 'spd') o.spd = +b.dataset.v;
    else if (k === 'off' || k === 'bu') o[k] = !o[k];
    o.seen = true; cdSaveOpts(o);
    // rebuild the screens; stay on the same one when it is still there
    const id = P.slides[P.i] && P.slides[P.i].id;
    P.slides = cdBuildSlides(P.D);
    const j = P.slides.findIndex(s => s.id === id);
    P.i = j >= 0 ? j : Math.min(P.i, P.slides.length - 1); P.t = 0;
    sync(); cdOptPaint();
    sh.querySelector(`[data-cdo="${k}"][data-v="${b.dataset.v}"]`)?.focus();
  }
  function cdOptClose() {
    const sh = document.querySelector('#sfStory .sf-cdo');
    if (!sh || sh.hidden) return;
    sh.hidden = true;
    const o = cdOpts(); if (!o.seen) { o.seen = true; cdSaveOpts(o); }
    if (P) { P.playing = P.cdWasPlaying !== false; P.cdWasPlaying = null; syncPaused(); musicNudge(); }
    document.querySelector('#sfStory [data-sf="cdopt"]')?.focus();
  }

  // Opens the countdown of a weekly (per 'week', key = YYYY-MM-DD) or monthly
  // (per 'month', key = YYYY-MM) chart. Called from the chart's ▶ Countdown
  // button and ⋮ → Actions (cdOpenFromChart in app.js).
  function sfOpenCountdown(per, key) {
    SFP = { kind: 'cd', per, start: key };
    musicUnlock();
    const D = cdBuildData();
    if (!D) { if (typeof dcPlToast === 'function') dcPlToast(t('cd_empty')); SFP = null; return; }
    sfStart(D, false);
    if (!cdOpts().seen) cdOptOpen();   // the first time: the options first
  }

  // The soundtrack album → a playlist: its tracklist, your top 12 songs
  function sfSaveAlbum(D) {
    const seen = new Set(), tracks = [];
    D.albumTracks.forEach(r => { const k = (r[0] + '|' + r[1]).toLowerCase(); if (seen.has(k)) return; seen.add(k); tracks.push({ title: r[0], artist: r[1], album: r[2] || '' }); });
    sfOpenPicker(tracks, t('sf_playlist_name', { t: D.film.title }));
  }
  // hands songs to the app's "Add to playlist" picker (new playlist or an old one)
  function sfOpenPicker(tracks, name) {
    if (typeof dcOpenPlaylistPicker !== 'function') return;
    dcOpenPlaylistPicker(tracks, name, name);
    // the picker shares the windows' z-index; lift it above the story while it is open
    const m = document.getElementById('dcPlPickModal');
    if (m) {
      m.classList.add('modal-on-top');
      const off = new MutationObserver(() => { if (!m.classList.contains('open')) { m.classList.remove('modal-on-top'); off.disconnect(); } });
      off.observe(m, { attributes: true, attributeFilter: ['class'] });
    }
  }

  /* "Make a playlist" on the Your top songs screen (2026-12-01): a small
     sheet over the story — Top 50 / 100 / 200 or any number you type — then
     the app's playlist picker with your most-played songs of this period. */
  const TOP_PL_SIZES = [50, 100, 200];
  // a playlist holds at most 500 songs, and Soundiiz's free plan moves only
  // 200 at a time (user, 2026-12-01) — over 200 we show a heads-up
  const TOP_PL_MAX = 500, SOUNDIIZ_FREE = 200;
  function sfTopPlOpen(D) {
    const ov = document.getElementById('sfStory'); if (!ov) return;
    let sh = ov.querySelector('.sf-pl');
    if (!sh) {
      sh = document.createElement('div');
      sh.className = 'sf-pl'; sh.hidden = true;
      sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-modal', 'true');
      ov.appendChild(sh);
    }
    const total = D.allSongs.length, max = Math.min(total, TOP_PL_MAX);
    // only the sizes there are enough songs for; past that, "All N" covers the
    // rest — or "Top 500" when there are more songs than a playlist can hold
    const sizes = TOP_PL_SIZES.filter(n => n < max);
    const pick = sizes.includes(100) ? 100 : sizes.length ? sizes[sizes.length - 1] : max;
    const lastChip = total > TOP_PL_MAX ? t('sf_top_pl_n', { n: TOP_PL_MAX }) : t('sf_top_pl_all', { n: fmt(total) });
    sh.innerHTML = `
      <div class="sf-pl-card">
        <div class="sf-sh-head">
          <h2 class="sf-pl-title" id="sfPlTitle">${esc(t('sf_top_pl_title'))}</h2>
          <button type="button" class="sf-ib" data-pl="close" aria-label="${esc(t('set_close'))}">${ICO.close}</button>
        </div>
        <p class="sf-pl-hint">${esc(t('sf_top_pl_hint', { p: D.label, n: fmt(total) }))}</p>
        <div class="sf-chips" role="group" aria-labelledby="sfPlTitle">
          ${sizes.map(n => `<button type="button" class="sf-chip" data-pl="n" data-n="${n}">${esc(t('sf_top_pl_n', { n }))}</button>`).join('')}
          <button type="button" class="sf-chip" data-pl="n" data-n="${max}">${esc(lastChip)}</button>
          <button type="button" class="sf-chip" data-pl="own">${esc(t('sf_top_pl_own'))}</button>
        </div>
        <input type="number" class="sf-title-in sf-pl-in" min="1" max="${max}" step="1" inputmode="numeric" placeholder="${esc(t('sf_top_pl_own_ph', { n: fmt(max) }))}" aria-label="${esc(t('sf_top_pl_own'))}" hidden>
        <p class="sf-pl-warn" role="status" hidden>${esc(t('sf_top_pl_soundiiz', { n: SOUNDIIZ_FREE }))}</p>
        <button type="button" class="sf-act sf-pl-go" data-pl="go"></button>
      </div>`;
    const st = { n: pick, own: false };
    const inp = sh.querySelector('.sf-pl-in'), go = sh.querySelector('[data-pl="go"]');
    // the number the button will use: the chip, or what is typed (kept between 1 and the 500 cap)
    const count = () => st.own ? clamp(Math.round(+inp.value || 0), 0, max) : st.n;
    const paint = () => {
      sh.querySelectorAll('[data-pl="n"]').forEach(b => b.classList.toggle('is-on', !st.own && +b.dataset.n === st.n));
      sh.querySelector('[data-pl="own"]').classList.toggle('is-on', st.own);
      inp.hidden = !st.own;
      const n = count();
      go.disabled = n < 1;
      sh.querySelector('.sf-pl-warn').hidden = n <= SOUNDIIZ_FREE;
      go.textContent = t('sf_top_pl_go', { n: fmt(n || 0) });
    };
    sh.onclick = e => {
      const b = e.target.closest('[data-pl]'); if (!b) { if (e.target === sh) sfTopPlClose(); return; }
      const k = b.dataset.pl;
      if (k === 'close') sfTopPlClose();
      else if (k === 'n') { st.own = false; st.n = +b.dataset.n; paint(); }
      else if (k === 'own') { st.own = true; paint(); inp.focus(); }
      else if (k === 'go') {
        const n = count(); if (n < 1) return;
        const tracks = D.allSongs.slice(0, n).map(s => ({ title: s.title, artist: s.artist, album: s.album || '' }));
        sfTopPlClose();
        sfOpenPicker(tracks, t('sf_top_pl_name', { n: fmt(n), p: D.label }));
      }
    };
    inp.oninput = paint;
    inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); go.click(); } };
    paint();
    sh.hidden = false;
    (sh.querySelector('.sf-chip.is-on') || go).focus();
  }
  function sfTopPlClose() {
    const sh = document.querySelector('#sfStory .sf-pl');
    if (!sh || sh.hidden) return;
    sh.hidden = true;
    const a = document.querySelector('#sfStory [data-sf="act"]'); if (a && !a.hidden) a.focus();
  }

  function drawSlide(g, s, tt, scale) {
    g.setTransform(scale, 0, 0, scale, 0, 0);
    g.globalAlpha = 1; g.shadowColor = 'transparent';
    s.draw(g, tt);
  }

  /* ════════════════════════════════════════════════════════════════════
     THE PLAYER — full screen; autoplay, tap right/left, hold to pause,
     swipe down or Esc to close, ← → Space on a keyboard
     ════════════════════════════════════════════════════════════════════ */
  const ICO = {
    pause: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5v14M15 5v14"/></svg>',
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12-7.5z"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    // the chart countdown's options (three sliders)
    opts: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/></svg>',
    share: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15V4M7.5 8.5 12 4l4.5 4.5"/><path d="M5 13v6.5h14V13"/></svg>',
    sound: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4.5 4.5 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/></svg>',
    mute: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>',
  };

  /* ════════════════════════════════════════════════════════════════════
     MUSIC — in the app only (2026-12-01, the user's pick: "song per slide,
     sound on, mute button"). A screen about a song plays that song's 30 s
     preview (Apple Music / Deezer, the same search as the Awards ♪ buttons:
     _ceremonyPreviewTakes); a screen without one keeps the last song going.
     Songs fade into each other. The shared video stays silent (song rights),
     so none of this touches the recorder. Muting is remembered (dc_sf_music).
     ════════════════════════════════════════════════════════════════════ */
  const MUSIC_KEY = 'dc_sf_music';
  const MAX_VOL = 0.8, FADE = 0.7;                       // loudest level, seconds for a full fade
  const _prev = new Map();                               // song key → preview url | null (none) | Promise (looking)
  const _takes = new Map();                              // song key → the other preview urls found, best first (musicErr)
  const M = { on: true, a: null, b: null, cur: null };   // a = the song playing, b = the one fading out
  // a short silent WAV: played straight from the tap that opened the story, so
  // Safari lets these audio elements play later, after the slow lookups
  // 0.1 s of real silence: the old one had no sound in it at all, and some
  // phones refuse to "play" an empty file, so the unlock never happened
  const SILENT = (() => {
    const n = 800, b = new Uint8Array(44 + n), v = new DataView(b.buffer);
    const s4 = (o, s) => { for (let i = 0; i < 4; i++) b[o + i] = s.charCodeAt(i); };
    s4(0, 'RIFF'); v.setUint32(4, 36 + n, true); s4(8, 'WAVE'); s4(12, 'fmt ');
    v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true);
    s4(36, 'data'); v.setUint32(40, n, true); b.fill(128, 44);   // 8-bit silence = 128
    let s = ''; for (const x of b) s += String.fromCharCode(x);
    return 'data:audio/wav;base64,' + btoa(s);
  })();
  const songK = s => (s[0] + '|' + s[1]).toLowerCase();
  // iPhone / iPad Safari ignore .volume set from code (it stays 1), so fades
  // can't work there: songs then switch straight over and pause outright
  // (2026-12-01: on phones two songs played on top of each other and pausing
  // didn't stop the music, because the fade-out never reached 0).
  const CAN_FADE = (() => { try { const a = new Audio(); a.volume = 0.5; return Math.abs(a.volume - 0.5) < 0.01; } catch (e) { return false; } })();
  // Lookups go two at a time, in the order the slides play (each song is up to
  // 4 searches on Apple + Deezer). Firing ~20 songs at once made the first
  // slides wait behind all the rest on a phone connection, and Apple's search
  // starts refusing past ~20 calls a minute, so songs came back as "no preview".
  const LOOK_MAX = 2;
  let _lookQ = [], _lookN = 0;
  function musicLookup(s, first) {
    const k = songK(s);
    if (typeof _ceremonyPreviewTakes !== 'function') return;
    if (_prev.has(k)) {
      // already waiting in line: the slide on screen needs it, move it to the front
      if (first && _prev.get(k) === 'queued') { _lookQ = _lookQ.filter(x => songK(x) !== k); _lookQ.unshift(s); }
      return;
    }
    _prev.set(k, 'queued');
    if (first) _lookQ.unshift(s); else _lookQ.push(s);
    lookNext();
  }
  function lookNext() {
    while (_lookN < LOOK_MAX && _lookQ.length) {
      const s = _lookQ.shift(), k = songK(s);
      _lookN++;
      const pr = _ceremonyPreviewTakes({ title: s[0], artist: s[1], album: s[2] || '' }, 'song')
        .then(takes => {
          // the best take plays; the others wait in _takes in case its file won't load (musicErr)
          const urls = (takes || []).map(x => x && x.url).filter(Boolean);
          _takes.set(k, urls.slice(1));
          _prev.set(k, urls[0] || null);
        })
        .catch(() => { _prev.set(k, null); })
        .finally(() => { _lookN--; lookNext(); });
      _prev.set(k, pr);
    }
  }
  // The song the NEXT slide wants, loaded ahead into a spare player so it starts
  // at once when that slide comes (phones fetch a preview only when asked)
  function musicAhead() {
    if (!P || !M.n) return;
    for (let j = P.i + 1; j < P.slides.length; j++) {
      const s = P.slides[j].song; if (!s) continue;
      const v = _prev.get(songK(s));
      if (typeof v === 'string' && v !== 'queued' && !stale(v) && songK(s) !== M.cur && M.n.dataset.k !== songK(s)) {
        M.n.dataset.k = songK(s); M.n.src = v; M.n.load();
      }
      return;
    }
  }
  // which song this screen should play: its own, else the closest one before it
  // that has a preview, else the period's #1. undefined = still looking, wait.
  // Backups (2026-12-01, the user's ask, after silent screens on a Xiaomi 15):
  // each screen has its song + s.alts (built at the end of sfBuildSlides). A
  // backup is only looked up once the songs before it turned out to have no
  // working preview, so Apple's search isn't hit for songs that never play.
  const songsOf = sl => sl.song ? [sl.song, ...(sl.alts || [])] : [];
  // Deezer preview links die 15 minutes after the search (dcPreviewExpired in
  // app.js); the song currently playing is left alone, it already loaded
  const stale = u => typeof dcPreviewExpired === 'function' && dcPreviewExpired(u, 20000);
  function musicWant() {
    const tryList = list => {
      for (const s of list) {
        const v = _prev.get(songK(s));
        if (v === undefined || v === 'queued') { musicLookup(s, true); return undefined; }   // this one first
        if (v instanceof Promise) return undefined;
        // a Deezer link that ran out (15 min): look the song up again (2026-12-08)
        if (v && stale(v)) { _prev.delete(songK(s)); _takes.delete(songK(s)); musicLookup(s, true); return undefined; }
        if (v) return { k: songK(s), url: v };
      }
      return null;
    };
    // this screen: its song, then its backups in order
    const own = tryList(songsOf(P.slides[P.i]));
    if (own !== null) return own;                          // a song, or undefined = still looking (the last song keeps going)
    // nothing of its own works: whatever an earlier screen played (no new lookups)
    for (let j = P.i - 1; j >= 0; j--) for (const s of songsOf(P.slides[j])) {
      const v = _prev.get(songK(s));
      if (typeof v === 'string' && v !== 'queued' && !stale(v)) return { k: songK(s), url: v };
    }
    const t0 = P.D.topSongs[0];
    return tryList([[t0[0], t0[1], t0[3]]]);                // last resort: the #1; null = silence
  }
  // Makes the three players and "plays" silence on each. Phones (iPhone most of
  // all) only let an audio element play later if it first played straight from
  // a tap, so this has to run INSIDE the tap. sfPlayPeriod (season banner,
  // notices) opens the story 450 ms after the tap, so it calls this right away
  // (window.sfMusicUnlock) — before 2026-12-01 the music never started from there.
  function musicUnlock() {
    // a, b: the two that cross-fade; n: the next slide's song, loading ahead
    for (const x of ['a', 'b', 'n']) {
      if (!M[x]) { M[x] = new Audio(); M[x].preload = 'auto'; M[x].setAttribute('playsinline', ''); M[x].addEventListener('error', musicErr); }
      M[x].dataset.k = '';
      M[x].src = SILENT; M[x].volume = 0; M[x].play().catch(() => {});
    }
  }
  // A song's file would not load (2026-12-01: the month-by-month screen stayed
  // silent on a Xiaomi 15 — a preview link that no longer works, or a file the
  // phone won't play). Try the next take found for that song; none left → the
  // song counts as "no preview", so musicWant falls back to the song before it
  // instead of leaving the screen silent.
  const _retried = new Set();   // songs already looked up again after every take failed
  function musicErr(e) { musicFail(e.target); }
  function musicFail(el) {
    const k = el.dataset.k;
    if (!k || !/^https?:/.test(el.src || '')) return;   // the silent unlock sound or a cleared player: nothing to fix
    const rest = _takes.get(k) || [], next = rest.shift();
    // none left: look the song up once more before calling it silent — its
    // links may simply have run out (Deezer, 15 min) since an earlier lookup
    if (!next && !_retried.has(k)) { _retried.add(k); _prev.delete(k); _takes.delete(k); }
    else _prev.set(k, next || null);
    el.dataset.k = '';
    if (M.cur === k) M.cur = null;   // musicTick picks again on the next frame
  }
  // play(), remembering whether the phone refused it (no tap yet): a refused
  // song isn't broken, so the stall check below leaves it alone
  function tryPlay(el) {
    const pr = el.play();
    if (pr && pr.then) pr.then(() => { M.blocked = false; }, err => { if (err && err.name === 'NotAllowedError') M.blocked = true; });
  }
  // A song that never starts: some phones neither load the file nor report an
  // error. Audible, allowed to play, but still not ready after 6 s → treat it
  // like a broken file (next take, then the screen's backups).
  const STALL_S = 6;
  function musicStall(dt, audible) {
    const a = M.a;
    if (audible && M.cur && !M.blocked && a.readyState < 3 && !a.error && navigator.onLine !== false) {
      M.stall = (M.stall || 0) + dt;
      if (M.stall > STALL_S) { M.stall = 0; musicFail(a); }
    } else M.stall = 0;
  }
  // A shared link starts from a tap on its loading screen: every player plays
  // silence inside that tap (so the songs may play after it) and the song is
  // picked again on the next frame
  function musicTapStart() { musicUnlock(); M.cur = null; }
  // A tap on the story while the song should be playing but isn't (the phone
  // blocked it): start it from this tap, which phones always allow
  function musicNudge() {
    if (!P || !M.a || !M.cur || !M.on || !P.playing || !M.a.paused) return;
    if (!CAN_FADE) M.a.volume = MAX_VOL;
    M.a.play().catch(() => {});
  }
  function musicStart() {
    try { M.on = localStorage.getItem(MUSIC_KEY) !== '0'; } catch (e) {}
    M.cur = null;
    musicUnlock();
    // look up every song in the story, in the background and in slide order,
    // so changes are quick (lookNext keeps it to two at a time)
    const seen = new Set();
    for (const s of P.slides) if (s.song && !seen.has(songK(s.song))) { seen.add(songK(s.song)); musicLookup(s.song); }
  }
  function musicStop() {
    for (const x of ['a', 'b', 'n']) if (M[x]) { M[x].pause(); M[x].removeAttribute('src'); M[x].dataset.k = ''; M[x].load(); }
    M.cur = null;
    _lookQ = [];   // lookups not started yet are dropped (results already in stay)
    for (const [k, v] of _prev) if (v === 'queued') _prev.delete(k);
  }
  // every frame: pick the song, fade toward the level the player wants
  function musicTick(dt) {
    if (!P || !M.a) return;
    const panel = document.querySelector('#sfStory .sf-share:not([hidden]), #sfStory .sf-pl:not([hidden]), #sfStory .sf-cdo:not([hidden]), #sfStory .sf-cfm:not([hidden])');
    const audible = M.on && P.playing && !P.hold && !panel && !P.loading;   // silent on the loading screen
    const want = musicWant();
    if (want && want.k !== M.cur) {
      // swap: the playing one fades out, the new one starts quiet and fades in.
      // When the spare player already loaded this song ahead, it takes over.
      const old = M.a;
      if (M.n.dataset.k === want.k) { M.a = M.n; M.n = M.b; M.n.dataset.k = ''; } else { M.a = M.b; M.a.src = want.url; }
      M.b = old;
      M.cur = want.k; M.a.dataset.k = want.k; M.a.loop = true; M.a.volume = CAN_FADE ? 0 : MAX_VOL;
      if (!CAN_FADE) M.b.pause();   // no fades on iPhone: the old song stops right away
      M.stall = 0;
      if (audible) tryPlay(M.a);
      musicAhead();
    }
    musicAhead();   // cheap: it only loads when the next song's address is known and new
    musicStall(dt, audible);
    const a = M.a, b = M.b;
    if (!CAN_FADE) {
      // play or pause outright
      if (M.cur && audible && a.paused) tryPlay(a);
      if (M.cur && !audible && !a.paused) a.pause();
      if (!b.paused) b.pause();
      return;
    }
    const step = dt * MAX_VOL / FADE;
    if (M.cur) {
      // a quiet screen (the countdown's drumroll) turns the song down, not off
      const goal = audible ? (P.slides[P.i] && P.slides[P.i].quiet ? MAX_VOL * 0.3 : MAX_VOL) : 0;
      a.volume = clamp(a.volume + Math.sign(goal - a.volume) * Math.min(step, Math.abs(goal - a.volume)), 0, 1);
      if (audible && a.paused) tryPlay(a);
      if (!audible && a.volume === 0 && !a.paused) a.pause();
    }
    if (!b.paused) { b.volume = Math.max(0, b.volume - step); if (b.volume === 0) b.pause(); }
  }
  function musicToggle() {
    M.on = !M.on;
    try { localStorage.setItem(MUSIC_KEY, M.on ? '1' : '0'); } catch (e) {}
    if (M.on && M.a && M.cur && P && P.playing) M.a.play().catch(() => {});   // straight from the tap, for Safari
    syncPaused();
  }
  /* ════════════════════════════════════════════════════════════════════
     LOADING SCREEN (2026-12-01, the user's ask) — before the first slide:
     the logo with its bouncing bars, the site name and a progress bar,
     while everything the story needs gets ready, so it then plays smooth
     and with music from the start:
       1. the covers and photos (sfWantPics),
       2. the songs of the first screens (musicLookup; the rest keep
          loading in the background while the story plays),
       3. the first song itself (as far as the phone lets it load),
       4. a warm-up: every slide drawn once off screen, so the phone has
          its pictures decoded before they show.
     Never waits forever: starts anyway after LOAD_MAX seconds, and a tap
     (or → / Space) starts it straight away ("Tap to start now" from 4 s).
     ════════════════════════════════════════════════════════════════════ */
  const LOAD_MIN = 1.6, LOAD_MAX = 15, LOAD_SONGS = 4;
  function loadStart() {
    // the songs that have to be ready: the first LOAD_SONGS in slide order + the #1 (musicWant's fallback)
    const keys = [], seen = new Set();
    for (const s of P.slides) if (s.song && !seen.has(songK(s.song)) && keys.length < LOAD_SONGS) { seen.add(songK(s.song)); keys.push(songK(s.song)); }
    const t0 = P.D.topSongs[0]; if (t0) keys.push(songK([t0[0], t0[1]]));
    P.loading = { t: 0, shown: 0, keys, warm: 0, cv: null, audioT: 0, fonts: false, skip: false };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (P && P.loading) P.loading.fonts = true; }); else P.loading.fonts = true;
  }
  // how far along it is, 0..1, and which step it is on
  function loadState(L, dt) {
    let picsN = 0, picsDone = 0;
    for (const e of _pics.values()) { picsN++; if (e.done) picsDone++; }
    const picsF = picsN ? picsDone / picsN : 1;
    const songsDone = L.keys.filter(k => { const v = _prev.get(k); return v === null || (typeof v === 'string' && v !== 'queued'); }).length;
    const songsF = L.keys.length ? songsDone / L.keys.length : 1;
    // the first song: wait until it can play (max 3 s: iPhones only load audio once it plays)
    let audioF = 1;
    if (songsF === 1 && M.on && M.cur && M.a && M.a.readyState < 3) { L.audioT += dt; audioF = L.audioT > 3 ? 1 : 0; }
    else if (songsF < 1) audioF = 0;
    const warmF = L.warm / P.slides.length;
    const f = picsF * 0.45 + songsF * 0.25 + audioF * 0.1 + warmF * 0.2;
    const step = picsF < 1 ? 'sf_loading_pics' : songsF < 1 || audioF < 1 ? 'sf_loading_music' : 'sf_loading_almost';
    return { f, picsF, songsF, audioF, step };
  }
  // one frame of the loading screen; returns true once the story can start
  function loadTick(c, dt) {
    const L = P.loading; L.t += dt;
    const st = loadState(L, dt);
    // warm-up: once the pictures are in, draw one slide per frame off screen
    if (st.picsF === 1 && L.warm < P.slides.length) {
      if (!L.cv) { L.cv = document.createElement('canvas'); L.cv.width = c.width; L.cv.height = c.height; }
      LITE = P.lite; try { drawSlide(L.cv.getContext('2d'), P.slides[L.warm], 2.5, L.cv.width / W); } catch (e) {} LITE = false;
      L.warm++;
    }
    L.shown += (st.f - L.shown) * Math.min(1, dt * 5);   // the bar glides instead of jumping
    const ready = st.f >= 0.999 && L.fonts;
    const done = L.t > LOAD_MAX || (ready && L.shown > 0.97 && L.t > LOAD_MIN);
    if (L.skip || (done && !P.viewer)) return true;
    // a shared link waits for a tap once it is ready: phones only allow sound
    // after one, and a friend should hear the music from the first slide
    const tapNow = P.viewer && done;
    const g = c.getContext('2d');
    g.setTransform(c.width / W, 0, 0, c.width / W, 0, 0); g.globalAlpha = 1; g.shadowColor = 'transparent';
    g.fillStyle = '#07090f'; g.fillRect(0, 0, W, H);
    const rg = g.createRadialGradient(540, 820, 0, 540, 820, 900); rg.addColorStop(0, '#1c2350'); rg.addColorStop(1, '#07090f00');
    g.fillStyle = rg; g.fillRect(0, 0, W, H);
    drawLogo(g, 540 - 0.672 * 320 / 2, 560, 320, L.t, { chase: true });   // the app's own loading logo (pieces light up in turn)
    drawWordmark(g, 540, 1060, 96, ap(L.t, 0.1));
    // the Top N Show says "show" / "presentación", not soundtrack (user, 2026-12-08)
    T(g, t(P && P.D && P.D.cd ? 'cd_loading' : 'sf_loading'), 540, 1200, { size: 46, w: 500, f: F.s, align: 'center', a: ap(L.t, 0.25), c: 'rgba(255,255,255,.85)', maxW: 900 });
    // progress bar
    const bx = 290, bw = 500, by = 1290;
    rr(g, bx, by, bw, 12, 6); g.fillStyle = 'rgba(255,255,255,.14)'; g.fill();
    const fw = Math.max(12, bw * clamp(L.shown));
    const pg = g.createLinearGradient(bx, 0, bx + bw, 0); pg.addColorStop(0, '#72bbff'); pg.addColorStop(1, '#b146ff');
    rr(g, bx, by, fw, 12, 6); g.fillStyle = pg; g.fill();
    T(g, t(tapNow ? 'sf_loading_ready' : st.step).toUpperCase(), 540, 1370, { size: 28, w: 600, f: F.m, ls: '5px', align: 'center', a: ap(L.t, 0.4), c: 'rgba(255,255,255,.55)', maxW: 960, lines: 1 });
    if (tapNow) {
      // a play button that breathes, and the words under it
      const pulse = RM ? 1 : 1 + Math.sin(L.t * 3) * 0.04;
      g.save(); g.translate(540, 1560); g.scale(pulse, pulse);
      g.beginPath(); g.arc(0, 0, 90, 0, 7); g.fillStyle = '#ffbb33'; g.fill();
      g.beginPath(); g.moveTo(-26, -40); g.lineTo(44, 0); g.lineTo(-26, 40); g.closePath(); g.fillStyle = '#1a1203'; g.fill();
      g.restore();
      T(g, t('sf_tap_play'), 540, 1720, { size: 44, w: 700, f: F.s, align: 'center', c: '#fff', maxW: 900, lines: 1 });
    }
    else if (L.t > 4) T(g, t('sf_loading_skip'), 540, 1720, { size: 34, w: 500, f: F.s, align: 'center', a: ap(L.t, 4, 0.6) * 0.7, c: '#fff', maxW: 900, lines: 1 });
    return false;
  }
  function loadSkip() { if (P && P.loading) P.loading.skip = true; }

  let P = null;   // { D, slides, i, t, playing, hold, last, raf, lastFocus, loading }
  // s.dur: the chart countdown's screens carry their own time (Short / Normal / Long)
  const dur = s => s.dur || (s.id === 'intro' ? 3.2 : s.id === 'credits' ? 8 : s.long ? 6.5 : 5.2);
  // player speed (2026-12-01): slower or faster slides inside the app, remembered
  // (dc_sf_rate). It runs the whole screen at that pace; the music is untouched.
  const RATES = [0.75, 1, 1.5];
  let RATE = 0.75;   // default 0.75× (2026-12-01, the user's ask); a saved pick still wins
  try { const r = +localStorage.getItem('dc_sf_rate'); if (RATES.includes(r)) RATE = r; } catch (e) {}
  const rateTxt = r => String(r).replace('.', (0.5).toLocaleString(loc()).charAt(1)) + '×';
  function rateToggle() {
    RATE = RATES[(RATES.indexOf(RATE) + 1) % RATES.length];
    try { localStorage.setItem('dc_sf_rate', String(RATE)); } catch (e) {}
    syncPaused();
  }

  function el() {
    let ov = document.getElementById('sfStory');
    if (ov) return ov;
    ov = document.createElement('div');
    ov.id = 'sfStory'; ov.className = 'sf-story'; ov.hidden = true;
    ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
    ov.innerHTML = `
      <div class="sf-frame">
        <canvas class="sf-canvas"></canvas>
        <div class="sf-paused" hidden><span></span></div>
        <div class="sf-top">
          <div class="sf-bars" aria-hidden="true"></div>
          <div class="sf-meta">
            <span class="sf-meta-txt" aria-live="polite"></span>
            <button type="button" class="sf-ib" data-sf="cdopt" hidden></button>
            <button type="button" class="sf-ib sf-ib-rate" data-sf="rate"></button>
            <button type="button" class="sf-ib" data-sf="sound"></button>
            <button type="button" class="sf-ib" data-sf="pause"></button>
            <button type="button" class="sf-ib" data-sf="close"></button>
          </div>
        </div>
        <div class="sf-bottom"><button type="button" class="sf-act" data-sf="act" hidden></button><button type="button" class="sf-share-btn" data-sf="share"></button></div>
      </div>`;
    document.body.appendChild(ov);
    const frame = ov.querySelector('.sf-frame');
    let downY = 0, downX = 0, timer = null, downOnFrame = false;
    frame.addEventListener('pointerdown', e => {
      if (e.target.closest('button')) return;
      downOnFrame = true; downY = e.clientY; downX = e.clientX;
      timer = setTimeout(() => { if (P && !P.loading) { P.hold = true; syncPaused(); } }, 230);
    });
    frame.addEventListener('pointerup', e => {
      if (!downOnFrame || e.target.closest('button')) return;
      downOnFrame = false; clearTimeout(timer);
      if (!P) return;
      if (P.loading) { if (P.viewer) musicTapStart(); loadSkip(); musicNudge(); return; }   // a tap on the loading screen starts the story now (and its song, from this tap)
      musicNudge();   // any tap also starts a song the phone held back
      const wasHold = P.hold; P.hold = false; syncPaused();
      if (e.clientY - downY > 90 && Math.abs(e.clientX - downX) < 80) { sfAskClose(); return; }   // swipe down: asks first
      if (wasHold) return;
      const r = frame.getBoundingClientRect();
      if (e.clientX < r.left + r.width / 3) prev(); else next();
    });
    frame.addEventListener('pointercancel', () => { downOnFrame = false; clearTimeout(timer); if (P) { P.hold = false; syncPaused(); } });
    // a click on the dark area around the frame (desktop) asks first: it was
    // too easy to hit by mistake (2026-12-04). Only the × closes straight away.
    ov.addEventListener('click', e => { if (e.target === ov) sfAskClose(); });
    ov.querySelector('[data-sf="pause"]').addEventListener('click', togglePlay);
    ov.querySelector('[data-sf="sound"]').addEventListener('click', musicToggle);
    ov.querySelector('[data-sf="rate"]').addEventListener('click', rateToggle);
    ov.querySelector('[data-sf="cdopt"]').addEventListener('click', () => cdOptOpen());
    ov.querySelector('[data-sf="close"]').addEventListener('click', sfClose);
    ov.querySelector('[data-sf="share"]').addEventListener('click', () => sfShareOpen());
    ov.querySelector('[data-sf="act"]').addEventListener('click', () => { const s = P && P.slides[P.i]; if (s && s.action) { P.playing = false; syncPaused(); s.action.run(); } });
    return ov;
  }
  function onKey(e) {
    if (!P) return;
    // let a pop-up opened on top (the playlist picker) keep its keys
    if (e.target && e.target.closest && !e.target.closest('#sfStory') && e.target !== document.body) return;
    // Keys meant for the story stop here: the chart pages behind it have their
    // own shortcuts (arrows = previous/next week, 1–9 = tabs), and pressing →
    // through the slides also moved the charts and set off a guide challenge
    // (2026-12-02). Typing in the story's own boxes still reaches them.
    if (!(e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName))) e.stopPropagation();
    // the "close the slideshow?" window: Esc = keep watching, Tab stays inside
    const cfm = document.querySelector('#sfStory .sf-cfm');
    if (cfm && !cfm.hidden) {
      if (e.key === 'Escape') { e.preventDefault(); sfCfmKeep(); }
      else if (e.key === 'Tab') {
        const f = [...cfm.querySelectorAll('button')];
        const i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
      return;
    }
    // the chart countdown's options sheet: Esc closes it, Tab stays inside
    const cdo = document.querySelector('#sfStory .sf-cdo');
    if (cdo && !cdo.hidden) {
      if (e.key === 'Escape') { e.preventDefault(); cdOptClose(); }
      else if (e.key === 'Tab') {
        const f = [...cdo.querySelectorAll('button:not([disabled])')];
        const i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
      return;
    }
    // the top-songs playlist sheet: Esc closes it, Tab stays inside, typing is left alone
    const pl = document.querySelector('#sfStory .sf-pl');
    if (pl && !pl.hidden) {
      if (e.key === 'Escape') { e.preventDefault(); sfTopPlClose(); }
      else if (e.key === 'Tab') {
        const f = [...pl.querySelectorAll('button:not([disabled]), input')].filter(x => x.offsetParent !== null);
        const i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
      return;
    }
    const sh = document.querySelector('#sfStory .sf-share');
    if (sh && !sh.hidden) {
      const th = e.target.closest && e.target.closest('.sf-th');
      if (e.key === 'Escape' && G) { e.preventDefault(); dragCancel(); }   // Esc first drops a drag in progress
      else if (e.key === 'Escape') { e.preventDefault(); sfShareClose(); }
      // Shift + ← / → moves the focused slide one place (no mouse needed)
      else if (th && e.shiftKey && (e.key === 'ArrowLeft' || e.key === 'ArrowRight') && S.picks.includes(th.dataset.id)) {
        e.preventDefault();
        const id = th.dataset.id, i = S.picks.indexOf(id), j = i + (e.key === 'ArrowLeft' ? -1 : 1);
        if (j >= 0 && j < S.picks.length) {
          [S.picks[i], S.picks[j]] = [S.picks[j], S.picks[i]];
          savePicks(); drawThumbs(); syncLen();
          document.querySelector(`#sfStory .sf-th[data-id="${CSS.escape(id)}"]`)?.focus();
        }
      }
      else if (e.key === 'Tab') {
        const f = [...sh.querySelectorAll('button:not([disabled]), video, [data-mv]')].filter(x => x.offsetParent !== null);
        const i = f.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
      }
      return;
    }
    if (e.key === 'Escape') { e.preventDefault(); sfAskClose(); }   // asks first, like a click outside
    // loading screen: → or Space starts the story now instead of skipping a slide
    else if (P.loading && (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'Enter') && !(e.target.closest && e.target.closest('button'))) { e.preventDefault(); if (P.viewer) musicTapStart(); loadSkip(); }
    else if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); next(); }
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); prev(); }
    else if (e.key === ' ' && !(e.target.closest && e.target.closest('button'))) { e.preventDefault(); togglePlay(); }
    else if (e.key === 'Tab') {
      const f = [...document.querySelectorAll('#sfStory button:not([hidden])')];
      if (!f.length) return;
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  }
  // Hidden (phone locked, another app): the story pauses. Frames stop in the
  // background, so the music fade never runs there: stop the songs right here.
  // Keep the screen on while the story is open (2026-12-01, the user's ask),
  // the same Screen Wake Lock the video player uses (_ytWakeLock in app.js).
  // The phone drops the lock whenever the page is hidden, so onVis asks again
  // on the way back. Refused (battery saver, old browser) = the phone sleeps as before.
  let _wake = null;
  async function wakeOn() {
    if (_wake || !navigator.wakeLock || !navigator.wakeLock.request) return;
    try { _wake = await navigator.wakeLock.request('screen'); _wake.addEventListener('release', () => { _wake = null; }); }
    catch (e) { _wake = null; }
    if (!P && _wake) wakeOff();   // closed while the request was still pending
  }
  function wakeOff() { const l = _wake; _wake = null; if (l) l.release().catch(() => {}); }
  function onVis() {
    if (!document.hidden && P) { wakeOn(); return; }
    if (!document.hidden || !P) return;
    if (P.playing) { P.playing = false; syncPaused(); }
    for (const x of ['a', 'b']) if (M[x] && !M[x].paused) { M[x].pause(); if (CAN_FADE) M[x].volume = 0; }
  }
  function go(i) { P.i = clamp(i, 0, P.slides.length - 1); P.t = 0; sync(); }
  function next() { if (P.i < P.slides.length - 1) go(P.i + 1); else sfClose(); }   // past the credits: done
  function prev() { if (P.t > 1.2 || P.i === 0) P.t = 0; else go(P.i - 1); }
  function togglePlay() { if (!P) return; P.playing = !P.playing; syncPaused(); }
  function syncPaused() {
    const ov = document.getElementById('sfStory'); if (!ov || !P) return;
    ov.querySelector('.sf-paused').hidden = P.playing && !P.hold;
    ov.querySelector('.sf-paused span').textContent = t('sf_paused');
    const b = ov.querySelector('[data-sf="pause"]');
    b.innerHTML = P.playing ? ICO.pause : ICO.play;
    b.setAttribute('aria-label', P.playing ? t('sf_pause') : t('sf_play'));
    const m = ov.querySelector('[data-sf="sound"]');
    m.innerHTML = M.on ? ICO.sound : ICO.mute;
    m.setAttribute('aria-label', M.on ? t('sf_mute') : t('sf_unmute'));
    m.setAttribute('aria-pressed', String(!M.on));
    const rb = ov.querySelector('[data-sf="rate"]');
    rb.textContent = rateTxt(RATE);
    rb.setAttribute('aria-label', t('sf_rate', { r: rateTxt(RATE) }));
  }
  function sync() {
    const ov = document.getElementById('sfStory'); if (!ov || !P) return;
    const s = P.slides[P.i];
    // top line: the soundtrack's title + the period (no "Track 5" any more)
    ov.querySelector('.sf-meta-txt').textContent = `${P.D.film.title} · ${P.D.label}`;
    ov.setAttribute('aria-label', `${P.D.film.title}: ${s.name}`);
    const act = ov.querySelector('[data-sf="act"]');
    act.hidden = !s.action; if (s.action) act.textContent = s.action.label;
    const bars = ov.querySelector('.sf-bars');
    if (bars.children.length !== P.slides.length) bars.innerHTML = P.slides.map(() => '<i><b></b></i>').join('');
  }
  function sizeCanvas() {
    const ov = document.getElementById('sfStory'); if (!ov) return;
    const c = ov.querySelector('.sf-canvas'), r = c.getBoundingClientRect();
    // Phones draw at most 1.5× their screen pixels (2× = four times the work of
    // 1×, and the story crawled); P.q then lowers it further while frames stay
    // slow (see frameLoop). The canvas is scaled up by CSS, so it stays sharp enough.
    const dpr = Math.min(coarse() ? 1.5 : 2, window.devicePixelRatio || 1) * (P ? P.q : 1);
    // the frame is fitted whole (object-fit: contain), so its drawn height is the smaller of the two
    const h = Math.round(Math.min(H, Math.max(320, Math.min(r.height, r.width * H / W) * dpr)));
    if (c.height !== h) { c.height = h; c.width = Math.round(h * W / H); }
  }
  function frameLoop(now) {
    if (!P) return;
    // dt up to 0.25 s: with the old 0.1 s cap a phone drawing 5 frames a second
    // lost half of every second, so the whole story ran in slow motion
    const dt = P.last ? Math.min(0.25, (now - P.last) / 1000) : 0; P.last = now;
    // the loading screen comes first: the story's clock waits until it is done
    if (P.loading) {
      musicTick(dt);   // picks + loads the first song (silent while loading)
      const ov = document.getElementById('sfStory');
      if (loadTick(ov.querySelector('.sf-canvas'), dt)) {
        if (P.loading.cv) { P.loading.cv.width = P.loading.cv.height = 0; }   // free the warm-up canvas
        P.loading = null; P.t = 0; ov.classList.remove('sf-loading');
        musicNudge();   // a tap that skipped the loading can start the song right here
      }
      P.raf = requestAnimationFrame(frameLoop);
      return;
    }
    const s = P.slides[P.i];
    if (P.playing && !P.hold) { P.t += dt * (P.D.cd ? 1 : RATE); if (P.t >= dur(s)) next(); }
    if (!P) return;
    musicTick(dt);
    const shp = document.querySelector('#sfStory .sf-share');
    if (shp && !shp.hidden) { P.raf = requestAnimationFrame(frameLoop); return; }
    if (!P) return;
    const ov = document.getElementById('sfStory'), c = ov.querySelector('.sf-canvas');
    if (P.shown !== P.i) { P.shown = P.i; sync(); }   // the buttons and the line on top follow the track
    const d0 = performance.now();
    LITE = P.lite;
    drawSlide(c.getContext('2d'), P.slides[P.i], P.t, c.width / W);
    LITE = false;
    // Too slow to look smooth (a frame over ~28 ms, averaged)? First drop the
    // blurred shadows, then make the canvas smaller step by step (down to 55 %).
    P.ms = P.ms ? P.ms * 0.9 + (performance.now() - d0) * 0.1 : performance.now() - d0;
    if (++P.n > 20 && P.ms > 28) {
      P.n = 0; P.ms = 0;
      if (!P.lite) P.lite = true;
      else if (P.q > 0.55) { P.q = Math.max(0.55, P.q * 0.8); sizeCanvas(); }
    }
    ov.querySelectorAll('.sf-bars i b').forEach((b, k) => { b.style.transform = `scaleX(${k < P.i ? 1 : k > P.i ? 0 : clamp(P.t / dur(P.slides[P.i]))})`; });
    P.raf = requestAnimationFrame(frameLoop);
  }

  function sfOpen() {
    const D = sfBuildData();
    if (!D) {
      // a week / day without plays: say so instead of doing nothing
      if (SFP && typeof dcPlToast === 'function') dcPlToast(t(SFP.kind === 'week' ? 'sf_empty_week' : 'sf_empty_day'));
      SFP = null; return;
    }
    sfStart(D, false);
  }
  // a week's soundtrack (weekKey = the chart week's first day, YYYY-MM-DD)
  function sfOpenWeek(weekKey) { SFP = { kind: 'week', start: weekKey }; musicUnlock(); sfOpen(); }
  // a day's soundtrack (YYYY-MM-DD)
  function sfOpenDay(ds) { SFP = { kind: 'day', start: ds }; musicUnlock(); sfOpen(); }
  // viewer = a friend watching a shared link (sfOpenShared): no Share panel, no
  // playlist buttons, "Tap to play" before it starts, an end screen after it
  function sfStart(D, viewer) {
    RM = reduced();
    (D.cd ? cdWantPics : sfWantPics)(D);
    const ov = el();
    // lite / q / ms / n: the phone speed-ups (frameLoop, sizeCanvas)
    P = { D, slides: (D.cd ? cdBuildSlides : sfBuildSlides)(D), i: 0, t: 0, playing: true, hold: false, last: 0, raf: 0, lastFocus: document.activeElement,
          lite: coarse(), q: 1, ms: 0, n: 0, viewer: !!viewer };
    ov.classList.toggle('sf-viewer', !!viewer);
    // the chart countdown: its options button (not for a friend's link); no speed
    // button (CSS .sf-cd). Share is on since 2026-12-08 (the user's ask)
    ov.classList.toggle('sf-cd', !!D.cd);
    const cdb = ov.querySelector('[data-sf="cdopt"]');
    cdb.hidden = !D.cd || !!viewer; cdb.innerHTML = ICO.opts; cdb.setAttribute('aria-label', t('cd_opt_title'));
    const cdo = ov.querySelector('.sf-cdo'); if (cdo) cdo.hidden = true;
    ov.querySelector('.sf-end')?.remove();
    ov.querySelector('[data-sf="close"]').innerHTML = ICO.close;
    ov.querySelector('[data-sf="share"]').innerHTML = ICO.share + '<span>' + esc(t('sf_share')) + '</span>';
    ov.querySelector('[data-sf="close"]').setAttribute('aria-label', t('set_close'));
    ov.hidden = false;
    document.body.classList.add('sf-open');
    window.addEventListener('keydown', onKey, true);   // capture: ahead of the page's own shortcuts (see onKey)
    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('resize', sizeCanvas);
    musicStart();
    loadStart();   // the loading screen first (logo, progress) — see LOADING SCREEN
    ov.classList.add('sf-loading');
    wakeOn();   // no screen sleep while the story plays
    sizeCanvas(); sync(); syncPaused();
    ov.querySelector('[data-sf="close"]').focus();
    P.raf = requestAnimationFrame(frameLoop);
  }
  /* ── "Close the slideshow?" (2026-12-04) ─────────────────────────────────
     A click outside the frame, Esc or a swipe down no longer closes the
     player on the spot: this window asks first, with the show paused behind
     it. Keep watching (focused, also Esc or a click beside the box) carries
     on where it was, playing again if it was playing; Close closes. The ×
     button still closes straight away. */
  function sfAskClose() {
    const ov = document.getElementById('sfStory'); if (!ov || !P) return;
    let c = ov.querySelector('.sf-cfm');
    if (!c) {
      c = document.createElement('div');
      c.className = 'sf-cfm'; c.hidden = true;
      c.setAttribute('role', 'alertdialog'); c.setAttribute('aria-modal', 'true');
      c.setAttribute('aria-labelledby', 'sfCfmTitle'); c.setAttribute('aria-describedby', 'sfCfmText');
      ov.appendChild(c);
      c.addEventListener('click', e => {
        const b = e.target.closest('[data-cfm]');
        if (b) { if (b.dataset.cfm === 'close') { c.hidden = true; sfClose(); } else sfCfmKeep(); }
        else if (e.target === c) sfCfmKeep();   // the dim area around the box
      });
    }
    if (!c.hidden) return;
    c.innerHTML = `
      <div class="sf-cfm-box">
        <h2 class="sf-pl-title" id="sfCfmTitle">${esc(t('sf_cfm_title'))}</h2>
        <p class="sf-pl-hint" id="sfCfmText">${esc(t('sf_cfm_text'))}</p>
        <div class="sf-cfm-btns">
          <button type="button" class="sf-chip" data-cfm="keep">${esc(t('sf_cfm_keep'))}</button>
          <button type="button" class="sf-cfm-close" data-cfm="close">${esc(t('sf_cfm_close'))}</button>
        </div>
      </div>`;
    // pause behind it; remember whether it was playing
    P.cfmWas = P.playing; P.playing = false; P.hold = false; syncPaused();
    c.hidden = false;
    c.querySelector('[data-cfm="keep"]').focus();
  }
  function sfCfmKeep() {
    const c = document.querySelector('#sfStory .sf-cfm'); if (!c || c.hidden) return;
    c.hidden = true;
    if (!P) return;
    P.playing = !!P.cfmWas; P.cfmWas = null; syncPaused();
    document.querySelector('#sfStory [data-sf="pause"]')?.focus();
  }
  function sfClose() {
    const cfm = document.querySelector('#sfStory .sf-cfm'); if (cfm) cfm.hidden = true;
    // a shared link has nothing behind the story: show the end screen instead
    if (P && P.viewer) { sfViewerEnd(); return; }
    if (document.querySelector('#sfStory .sf-share:not([hidden])')) sfShareClose();
    sfTopPlClose();
    const ov = document.getElementById('sfStory');
    if (ov) ov.hidden = true;
    const cdo = ov && ov.querySelector('.sf-cdo'); if (cdo) cdo.hidden = true;
    document.body.classList.remove('sf-open');
    window.removeEventListener('keydown', onKey, true);
    document.removeEventListener('visibilitychange', onVis);
    window.removeEventListener('resize', sizeCanvas);
    const back = P && P.lastFocus;
    if (P) cancelAnimationFrame(P.raf);
    musicStop();
    wakeOff();
    SFP = null;   // back to the Soundtrack page's own period
    P = null;
    if (back && back.focus) back.focus();
  }
  // Language changed while the story is open: rebuild the words, keep the track
  function sfOnLanguageChange() {
    if (!P) return;
    // a shared copy: no plays to rebuild from, but its facts (D.raw) give the words again
    if (P.viewer) {
      const i = P.i, cd = P.D.cd; (cd ? cdWords : sfWords)(P.D); P.slides = (cd ? cdBuildSlides : sfBuildSlides)(P.D); P.i = Math.min(i, P.slides.length - 1); sync(); syncPaused();
      document.title = `${P.D.film.title} · ${P.D.label} · dankcharts.fm`;
      if (document.querySelector('#sfStory .sf-end')) sfViewerEnd();   // the end screen shows the name too
      return;
    }
    const i = P.i, tt = P.t, D = P.D.cd ? cdBuildData() : sfBuildData();
    if (!D) { sfClose(); return; }
    P.D = D; P.slides = (D.cd ? cdBuildSlides : sfBuildSlides)(D); P.i = Math.min(i, P.slides.length - 1); P.t = tt;
    sync(); syncPaused();
    if (D.cd && document.querySelector('#sfStory .sf-cdo:not([hidden])')) cdOptPaint();
  }


  /* ════════════════════════════════════════════════════════════════════
     SHARE IT — pick your slides, Short / Normal / Long, make the video (MP4,
     1080 × 1920, up to 3 minutes: the Reels limit; past 60 s Instagram cuts
     a Story into 60-second parts, and the panel says so), save one slide or
     all of them as pictures. The panel opens over the story (✈ Share).
     ════════════════════════════════════════════════════════════════════ */
  const PER = { short: 2.5, normal: 4, long: 6 };   // seconds a slide stays in the video (Long added 2026-12-01)
  // MAX_S = Instagram Reels' 3 minutes; STORY_S = where a Story gets cut into parts
  const INTRO_S = 2.4, END_S = 1.8, CREDITS_X = 1.6, MAX_S = 180, STORY_S = 60, FPS = 30;
  const MUXER_SRC = 'https://cdn.jsdelivr.net/npm/mp4-muxer@5.1.3/build/mp4-muxer.min.js';
  // lengths for "each slide as a video" (seconds), the pick kept in dc_sf_cliplen
  const CLIP_LENS = [5, 10, 15, 20, 30];
  const S = { clipLen: (() => { try { const v = +localStorage.getItem('dc_sf_cliplen'); return CLIP_LENS.includes(v) ? v : 5; } catch (e) { return 5; } })(),
    picks: [], speed: 'normal', job: null, file: null, slideFile: null, imgFiles: null };

  // the closing frame the video always ends on
  const END = { id: 'end', name: 'dankcharts.fm', draw: (g, tt) => {
    g.fillStyle = '#07090f'; g.fillRect(0, 0, W, H);
    const rg = g.createRadialGradient(540, 820, 0, 540, 820, 900); rg.addColorStop(0, '#1c2350'); rg.addColorStop(1, '#07090f00');
    g.fillStyle = rg; g.fillRect(0, 0, W, H);
    drawLogo(g, 540 - 0.672 * 300 / 2, 600, 300, tt, { eq: RM ? 0 : 1 });
    drawWordmark(g, 540, 1080, 96, ap(tt, 0.1));
    T(g, t(P && P.D && P.D.cd ? 'cd_end_line' : 'sf_end_line'), 540, 1220, { size: 50, w: 500, f: F.s, align: 'center', a: ap(tt, 0.3), c: 'rgba(255,255,255,.8)', maxW: 900 });
    // the year so far: the full version comes in January
    if (P && P.D && P.D.soFar) T(g, sfSoFarLine(P.D).toUpperCase(), 540, 1330, { size: 30, w: 600, f: F.m, ls: '5px', align: 'center', a: ap(tt, 0.45), c: '#ffbb33', maxW: 960, lines: 1 });
    grain(g, tt);
  } };

  const pickKeyLS = () => 'dc_sf_picks_' + (P ? P.D.id + '_' + P.D.label : '');
  function loadPicks() {
    let v = null; try { v = JSON.parse(localStorage.getItem(pickKeyLS()) || 'null'); } catch (e) {}
    const ids = P.slides.map(s => s.id);
    S.picks = (Array.isArray(v) ? v : P.slides.filter(s => s.best).map(s => s.id)).filter(id => ids.includes(id) && id !== 'intro');
    try { const v = localStorage.getItem('dc_sf_speed'); S.speed = PER[v] ? v : 'normal'; } catch (e) {}
  }
  function savePicks() {
    // the "each slide as a video" files no longer match the picks: make them again next time
    if (S.clipFiles) { S.clipFiles = null; const cb = document.querySelector('#sfStory [data-sh="clips"]'); if (cb) cb.textContent = t('sf_save_vids'); }
    try { localStorage.setItem(pickKeyLS(), JSON.stringify(S.picks)); localStorage.setItem('dc_sf_speed', S.speed); } catch (e) {} }
  const slideById = id => P.slides.find(s => s.id === id);
  // the Top N Show: #1 gets twice as long, the wrap-up (a list) as long as the credits
  const secOf = id => PER[S.speed] * (id === 'credits' || (P && P.D.cd && id === 'wrap') ? CREDITS_X : P && P.D.cd && id === 'no1' ? 2 : 1);
  const totalLen = () => (P && P.D.cd ? 3.2 : INTRO_S) + S.picks.reduce((a, id) => a + secOf(id), 0) + END_S;
  // long videos get a lower bitrate so a 3-minute file stays around 70 MB
  // (slides are mostly still pictures, and Instagram re-encodes anyway)
  const vidRate = () => S.clipRate ? S.clipRate : totalLen() > STORY_S ? Math.max(3e6, 8e6 * STORY_S / totalLen()) : 8e6;
  const fileBase = () => (P.D.film.title + ' - ' + P.D.label).replace(/[\\/:*?"<>|]+/g, '').replace(/\s+/g, ' ').trim() || 'soundtrack';

  // the panel
  function panel() {
    const ov = document.getElementById('sfStory');
    let p = ov.querySelector('.sf-share');
    if (p) return p;
    p = document.createElement('div');
    p.className = 'sf-share'; p.hidden = true;
    p.setAttribute('role', 'dialog'); p.setAttribute('aria-modal', 'true');
    ov.appendChild(p);
    p.addEventListener('click', onPanelClick);
    dragInit(p);
    return p;
  }

  // ── Drag a slide to any spot ──
  // Pointer events, so mouse, pen and touch all work (the old HTML5
  // drag-and-drop did nothing on phones). Mouse/pen: the drag starts once the
  // pointer moves 6px. Touch: hold ~250 ms first, so a normal swipe still
  // scrolls the panel. While dragging, the tile's spot (the "hole") moves
  // live through the "In your video" row, or down into "More slides" to take
  // the slide out; letting go saves that order.
  let G = null;   // the drag in progress
  const onGrid = () => document.querySelector('#sfStory .sf-sh-thumbs[data-zone="on"]');
  const offGrid = () => document.querySelector('#sfStory .sf-sh-thumbs[data-zone="off"]');
  function dragInit(p) {
    p.addEventListener('pointerdown', dragDown);
    // once a touch drag is on, the finger must not scroll the page
    p.addEventListener('touchmove', e => { if (G && G.on) e.preventDefault(); }, { passive: false });
    // a long press would open the phone's own menu
    p.addEventListener('contextmenu', e => { if (G) e.preventDefault(); });
  }
  function dragDown(e) {
    if (G || e.button !== 0 || S.job) return;
    const th = e.target.closest('.sf-th');
    if (!th || th.dataset.id === 'intro' || e.target.closest('[data-mv]')) return;
    G = { id: th.dataset.id, el: th, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, touch: e.pointerType === 'touch', on: false };
    if (G.touch) G.timer = setTimeout(() => { if (G && !G.on) dragStart(); }, 250);
    window.addEventListener('pointermove', dragMove);
    window.addEventListener('pointerup', dragUp);
    window.addEventListener('pointercancel', dragCancel);
  }
  function dragMove(e) {
    if (!G) return;
    G.x = e.clientX; G.y = e.clientY;
    if (!G.on) {
      if (Math.hypot(G.x - G.x0, G.y - G.y0) < 6) return;
      if (G.touch) { dragEnd(); return; }   // the finger moved before the hold: it's a scroll
      dragStart();
    }
    dragGhostTo();
    dragPlace();
  }
  function dragStart() {
    const ov = document.getElementById('sfStory'), r = G.el.getBoundingClientRect();
    G.on = true;
    G.offX = G.x0 - r.left; G.offY = G.y0 - r.top;
    if (G.touch && navigator.vibrate) { try { navigator.vibrate(12); } catch (e) {} }
    // the floating copy under the pointer (a copy of the tile's picture)
    const gh = document.createElement('div');
    gh.className = 'sf-th-ghost';
    gh.style.width = r.width + 'px'; gh.style.height = r.height + 'px';
    const c = document.createElement('canvas'); c.width = 135; c.height = 240;
    const src = G.el.querySelector('canvas'); if (src) c.getContext('2d').drawImage(src, 0, 0);
    gh.appendChild(c);
    ov.appendChild(gh); G.ghost = gh;
    G.el.classList.add('is-hole');
    ov.querySelector('.sf-share').classList.add('is-dragging');
    dragGhostTo();
    G.raf = requestAnimationFrame(dragAutoScroll);
  }
  function dragGhostTo() {
    if (!G || !G.ghost) return;
    const o = document.getElementById('sfStory').getBoundingClientRect();
    G.ghost.style.transform = `translate(${G.x - o.left - G.offX}px, ${G.y - o.top - G.offY}px) rotate(-3deg) scale(1.06)`;
  }
  // near the top or bottom edge, the panel scrolls by itself
  function dragAutoScroll() {
    if (!G || !G.on) return;
    const sc = document.querySelector('#sfStory .sf-share'), r = sc.getBoundingClientRect(), edge = 70;
    let v = 0;
    if (G.y < r.top + edge) v = -Math.ceil((r.top + edge - G.y) / 5);
    else if (G.y > r.bottom - edge) v = Math.ceil((G.y - (r.bottom - edge)) / 5);
    if (v) { const before = sc.scrollTop; sc.scrollTop += v; if (sc.scrollTop !== before) dragPlace(); }
    G.raf = requestAnimationFrame(dragAutoScroll);
  }
  // move the hole to where the pointer is
  function dragPlace() {
    const on = onGrid(), off = offGrid(), hole = G.el;
    if (!on || !off) return;
    const secOn = on.closest('.sf-sh-sec').getBoundingClientRect();
    const secOff = off.closest('.sf-sh-sec').getBoundingClientRect();
    let zone = G.y < secOn.bottom + 8 ? 'on' : G.y >= secOff.top - 8 ? 'off' : (hole.parentNode === on ? 'on' : 'off');
    let parent, before = null;
    if (zone === 'on') {
      parent = on;
      // the first tile the pointer is above, or left of the middle of in its row
      const tiles = [...on.children].filter(c => c !== hole && c.classList.contains('sf-th') && c.dataset.id !== 'intro');
      for (const c of tiles) {
        const r = c.getBoundingClientRect();
        if (G.y < r.top || (G.y <= r.bottom && G.x < r.left + r.width / 2)) { before = c; break; }
      }
    } else {
      // out of the video: back to its own spot in the story's order
      parent = off;
      const order = P.slides.map(s => s.id), mine = order.indexOf(G.id);
      before = [...off.children].find(c => c !== hole && c.classList.contains('sf-th') && order.indexOf(c.dataset.id) > mine) || null;
    }
    if (hole.parentNode === parent && (before ? hole.nextElementSibling === before : !hole.nextElementSibling)) return;
    flip(() => parent.insertBefore(hole, before));
    hole.classList.toggle('is-on', zone === 'on');
    renumber();
  }
  // FLIP: tiles glide to their new spots instead of jumping
  function flip(change) {
    const tiles = [...document.querySelectorAll('#sfStory .sf-sh-thumbs .sf-th')];
    const was = new Map(tiles.map(c => [c, c.getBoundingClientRect()]));
    change();
    if (RM) return;
    tiles.forEach(c => {
      const a = was.get(c), b = c.getBoundingClientRect();
      const dx = a.left - b.left, dy = a.top - b.top;
      if (dx || dy) c.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 180, easing: 'cubic-bezier(.2,.8,.2,1)' });
    });
  }
  // the order numbers, section counts and empty notes, from the tiles as they stand now
  function renumber() {
    const on = onGrid(), off = offGrid(); if (!on || !off) return;
    const ons = [...on.querySelectorAll('.sf-th')];
    ons.forEach((c, i) => { c.querySelector('.sf-th-tick').textContent = i + 1; c.setAttribute('aria-pressed', 'true'); });
    off.querySelectorAll('.sf-th').forEach(c => { c.querySelector('.sf-th-tick').textContent = '+'; c.setAttribute('aria-pressed', 'false'); });
    const p = document.querySelector('#sfStory .sf-share');
    p.querySelector('[data-count="on"]').textContent = ons.length;
    p.querySelector('[data-count="off"]').textContent = off.querySelectorAll('.sf-th').length || '';
    on.classList.toggle('is-empty', ons.length < 2);
    off.classList.toggle('is-empty', !off.querySelector('.sf-th'));
  }
  function dragUp() {
    if (!G) return;
    if (!G.on) { dragEnd(); return; }   // a plain tap: the click handler adds/removes it
    S.picks = [...onGrid().querySelectorAll('.sf-th')].map(c => c.dataset.id).filter(id => id !== 'intro');
    // the click that follows this pointerup is the end of the drag, not a tap
    S.noClick = true; setTimeout(() => { S.noClick = false; }, 0);
    const id = G.id;
    dragEnd();
    savePicks(); drawThumbs(); syncLen();
    document.querySelector(`#sfStory .sf-th[data-id="${CSS.escape(id)}"]`)?.focus({ preventScroll: true });
  }
  // Esc or a lost pointer: put everything back as it was
  function dragCancel() {
    if (!G) return;
    const was = G.on;
    dragEnd();
    if (was) drawThumbs();
  }
  function dragEnd() {
    if (!G) return;
    clearTimeout(G.timer); cancelAnimationFrame(G.raf);
    if (G.ghost) G.ghost.remove();
    G.el.classList.remove('is-hole');
    document.querySelector('#sfStory .sf-share')?.classList.remove('is-dragging');
    window.removeEventListener('pointermove', dragMove);
    window.removeEventListener('pointerup', dragUp);
    window.removeEventListener('pointercancel', dragCancel);
    G = null;
    if (S.redraw) { S.redraw = false; drawThumbs(); }
  }
  function sfShareOpen() {
    if (!P) return;
    P.playing = false; syncPaused();
    loadPicks();
    S.file = null; S.slideFile = null; S.imgFiles = null; S.clipFile = null; S.clipFiles = null;
    const p = panel(), D = P.D, cur = P.slides[P.i];
    // the music to add: the Top N Show's opening song (never #1: no spoilers)
    const song = D.cd ? (P.slides[0].song || D.topSongs[0]) : D.topSongs[0];
    p.innerHTML = `
      <div class="sf-sh-in">
        <div class="sf-sh-head">
          <h2 class="sf-sh-title">${esc(t(D.cd ? 'cd_share_title' : 'sf_share_title'))}</h2>
          <button type="button" class="sf-ib" data-sh="close" aria-label="${esc(t('set_close'))}">${ICO.close}</button>
        </div>
        <p class="sf-sh-hint">${esc(t(D.cd ? 'cd_share_hint' : 'sf_share_hint'))}</p>
        <!-- name choices: soundtracks only (the Top N Show has its own fixed name) -->
        ${D.cd ? '' : `<div class="sf-sh-title-row">
          <span class="sf-sh-lbl">${esc(t('sf_title_label'))}</span>
          <div class="sf-chips" role="group" aria-label="${esc(t('sf_title_label'))}">
            ${D.titles.map(x => `<button type="button" class="sf-chip" data-sh="title" data-k="${x.k}">${esc(x.text)}</button>`).join('')}
            <button type="button" class="sf-chip" data-sh="title" data-k="custom">${esc(t('sf_title_own'))}</button>
          </div>
          <input type="text" class="sf-title-in" maxlength="60" placeholder="${esc(t('sf_title_own_ph'))}" value="${esc(D.titleCustom)}" aria-label="${esc(t('sf_title_own'))}" hidden>
        </div>`}
        <!-- Send it to friends (2026-12-02): a link that plays this slideshow,
             with its music, for anyone (linkRender / linkMake) -->
        <section class="sf-link">
          <b>${esc(t('sf_link_title'))}</b>
          <span>${esc(t('sf_link_hint'))}</span>
          <div class="sf-link-body"></div>
        </section>
        <!-- The slides in the video (in order), then the ones left out.
             Tiles are dragged between and within the two (dragPlace). -->
        <section class="sf-sh-sec" data-sec="on">
          <div class="sf-sh-sec-head">
            <h3>${esc(t('sf_in_video'))} <span class="sf-sh-count" data-count="on"></span></h3>
            <span class="sf-sh-sec-hint">${esc(t(coarse() ? 'sf_in_hint_touch' : 'sf_in_hint'))}</span>
            <span class="sf-sh-tools">
              <button type="button" class="sf-mini" data-sh="best">${esc(t('sf_pick_best'))}</button>
              <!-- every slide, in the order the slideshow plays them (2026-12-01) -->
              <button type="button" class="sf-mini" data-sh="order">${esc(t('sf_pick_order'))}</button>
              <button type="button" class="sf-mini" data-sh="clear">${esc(t('sf_pick_clear'))}</button>
            </span>
          </div>
          <div class="sf-sh-thumbs" data-zone="on" role="list" data-empty="${esc(t('sf_drop_here'))}"></div>
        </section>
        <section class="sf-sh-sec" data-sec="off">
          <div class="sf-sh-sec-head">
            <h3>${esc(t('sf_more_slides'))} <span class="sf-sh-count" data-count="off"></span></h3>
            <span class="sf-sh-sec-hint">${esc(t('sf_more_hint'))}</span>
            <span class="sf-sh-tools">
              <button type="button" class="sf-mini" data-sh="all">${esc(t('sf_pick_all'))}</button>
            </span>
          </div>
          <div class="sf-sh-thumbs" data-zone="off" role="list" data-empty="${esc(t('sf_all_in'))}"></div>
        </section>
        <div class="sf-sh-box">
          <div class="sf-sh-row"><span>${esc(t('sf_speed'))}</span>
            <div class="sf-seg" role="group" aria-label="${esc(t('sf_speed'))}">
              <button type="button" data-sh="speed" data-v="short">${esc(t('sf_speed_short'))}</button>
              <button type="button" data-sh="speed" data-v="normal">${esc(t('sf_speed_normal'))}</button>
              <button type="button" data-sh="speed" data-v="long">${esc(t('sf_speed_long'))}</button>
            </div></div>
          <div class="sf-sh-row"><span>${esc(t('sf_length'))}</span><b class="sf-sh-len"></b></div>
          <div class="sf-meter"><b></b></div>
          <p class="sf-sh-warn" hidden></p>
          <p class="sf-sh-note" hidden></p>
          <button type="button" class="sf-btn sf-btn-main" data-sh="make">${esc(t('sf_make_video'))}</button>
          <div class="sf-vid" hidden>
            <canvas class="sf-vid-canvas" width="270" height="480"></canvas>
            <video class="sf-vid-video" playsinline controls loop hidden></video>
            <div class="sf-prog"><b></b></div>
            <p class="sf-vid-note" aria-live="polite"></p>
            <div class="sf-sh-row sf-vid-acts" hidden>
              <button type="button" class="sf-btn sf-btn-main" data-sh="sharevid">${esc(t('sf_share_video'))}</button>
            </div>
            <button type="button" class="sf-btn" data-sh="cancel">${esc(t('sf_cancel'))}</button>
          </div>
          <div class="sf-music">
            <b>${esc(t('sf_music_title'))}</b>
            <!-- the steps depend on the length (syncMusic): up to 60 s a Story
                 with the music sticker, longer a Reel with Add audio -->
            <span class="sf-music-hint">${esc(t('sf_music_hint'))}</span>
            <div class="sf-sh-row"><code class="sf-music-q">${esc(song[0] + ' ' + song[1])}</code><button type="button" class="sf-btn" data-sh="copy" data-q="${esc(song[0] + ' ' + song[1])}">${esc(t('sf_copy'))}</button></div>
            <!-- A song for each slide (2026-12-01): for posting the slides as
                 pictures, one Story each. Each slide gets the song it plays in
                 the app, in the video's order (syncMusic fills it). -->
            <details class="sf-music-each">
              <summary>${esc(t('sf_music_each'))}</summary>
              <span>${esc(t('sf_music_each_hint'))}</span>
              <ol class="sf-music-list"></ol>
            </details>
          </div>
          <!-- Every slide as a video (2026-12-02, the user's ask): this slide
               alone, or one clip per slide of the video (intro + the picks) -->
          <!-- how long each of those clips runs (2026-12-02, the user's ask) -->
          <div class="sf-sh-row"><span>${esc(t('sf_clip_len'))}</span>
            <div class="sf-seg" role="group" aria-label="${esc(t('sf_clip_len'))}">
              ${CLIP_LENS.map(n => `<button type="button" data-sh="cliplen" data-v="${n}">${n} s</button>`).join('')}
            </div></div>
          <div class="sf-sh-row sf-sh-more">
            <button type="button" class="sf-btn" data-sh="clip">${esc(t('sf_save_slide_vid', { n: cur.name }))}</button>
            <button type="button" class="sf-btn" data-sh="clips">${esc(t('sf_save_vids'))}</button>
          </div>
          <div class="sf-sh-row sf-sh-more">
            <button type="button" class="sf-btn" data-sh="slide">${esc(t('sf_save_slide', { n: cur.name }))}</button>
            <button type="button" class="sf-btn" data-sh="images">${esc(t('sf_save_images'))}</button>
          </div>
        </div>
      </div>`;
    p.hidden = false;
    p.querySelector('[data-sh="close"]').focus();
    drawThumbs(); syncLen(); syncTitle(); linkRender();
    const tin = p.querySelector('.sf-title-in');
    if (tin) {
      tin.addEventListener('input', () => setTitle('custom', tin.value));
      tin.addEventListener('keydown', e => e.stopPropagation());   // typing never moves the story
    }
    prepSlide(cur);
    // redraw the thumbnails as the pictures come in
    let tries = 0; const iv = setInterval(() => { tries++; if (!P || p.hidden || tries > 20) { clearInterval(iv); return; } drawThumbs(); if (!_busy && !_queue.length) clearInterval(iv); }, 800);
  }
  function sfShareClose() {
    const p = document.querySelector('#sfStory .sf-share');
    if (S.job) S.job.cancel = true;
    if (p) { p.hidden = true; const v = p.querySelector('.sf-vid-video'); if (v && v.src) { URL.revokeObjectURL(v.src); v.removeAttribute('src'); } }
    document.querySelector('#sfStory [data-sf="share"]')?.focus();
  }
  // phones and tablets (hold-to-drag there, so the hint says so)
  const coarse = () => !!(window.matchMedia && matchMedia('(pointer: coarse)').matches);
  // The two rows of tiles: "In your video" (intro first, then the picks in
  // order) and "More slides" (the rest, in the story's own order).
  function drawThumbs() {
    const onBox = onGrid(), offBox = offGrid(); if (!onBox || !offBox || !P) return;
    if (G) { S.redraw = true; return; }   // never rebuild under a drag; it redraws when the drag ends
    const ons = [P.slides[0], ...S.picks.map(slideById).filter(Boolean)];
    const offs = P.slides.filter(s => s.id !== 'intro' && !S.picks.includes(s.id));
    const off = drawThumbs.off || (drawThumbs.off = Object.assign(document.createElement('canvas'), { width: 270, height: 480 }));
    const tile = (s, on) => {
      const fixed = s.id === 'intro';
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'sf-th' + (on ? ' is-on' : '') + (fixed ? ' is-fixed' : '');
      b.dataset.id = s.id; b.setAttribute('role', 'listitem');
      b.setAttribute('aria-label', s.name);
      if (!fixed) b.title = on ? t('sf_th_tip_on') : t('sf_th_tip_off');
      const c = document.createElement('canvas'); c.width = 135; c.height = 240;
      drawSlide(off.getContext('2d'), s, 99, off.width / W);
      c.getContext('2d').drawImage(off, 0, 0, 135, 240);
      b.appendChild(c);
      b.insertAdjacentHTML('beforeend', `<span class="sf-th-tick"></span><span class="sf-th-name">${esc(s.name)}</span>` +
        // ‹ › stay for anyone who'd rather not drag (shown on hover with a mouse)
        (on && !fixed ? `<span class="sf-th-mv"><span data-mv="-1" role="button" aria-label="${esc(t('sf_earlier'))}">‹</span><span data-mv="1" role="button" aria-label="${esc(t('sf_later'))}">›</span></span>` : ''));
      return b;
    };
    onBox.innerHTML = ''; offBox.innerHTML = '';
    ons.forEach(s => onBox.appendChild(tile(s, true)));
    offs.forEach(s => offBox.appendChild(tile(s, false)));
    renumber();
  }
  function syncLen() {
    const p = document.querySelector('#sfStory .sf-share'); if (!p) return;
    const len = totalLen(), over = len > MAX_S;
    p.querySelector('.sf-sh-len').textContent = t('sf_len_of', { n: len.toFixed(1), max: MAX_S });
    p.querySelector('.sf-meter b').style.transform = `scaleX(${Math.min(1, len / MAX_S)})`;
    p.querySelector('.sf-meter').classList.toggle('is-over', over);
    const w = p.querySelector('.sf-sh-warn');
    w.hidden = !over && S.picks.length > 0;
    w.textContent = !S.picks.length ? t('sf_warn_none') : t('sf_warn_over');
    // over 60 s is fine, just not in one Story: say how Instagram handles it
    p.querySelector('.sf-sh-note').hidden = over || len <= STORY_S || !S.picks.length;
    p.querySelector('.sf-sh-note').textContent = t('sf_note_long');
    p.querySelectorAll('[data-sh="cliplen"]').forEach(b => { const on = +b.dataset.v === S.clipLen; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
    p.querySelectorAll('[data-sh="speed"]').forEach(b => { b.classList.toggle('is-on', b.dataset.v === S.speed); b.setAttribute('aria-pressed', b.dataset.v === S.speed); });
    p.querySelector('[data-sh="make"]').disabled = over || !S.picks.length || !!S.job;
    syncMusic(p, len);
  }
  // The song a slide plays in the app: its own, or (like the player) the one
  // still going from the slide before it in the story; else the period's #1.
  function slideSong(s) {
    for (let j = P.slides.indexOf(s); j >= 0; j--) if (P.slides[j].song) return P.slides[j].song;
    const t0 = P.D.topSongs[0]; return [t0[0], t0[1]];
  }
  // The music box: Story or Reel steps for this length, and the song list
  function syncMusic(p, len) {
    p.querySelector('.sf-music-hint').textContent = t(len > STORY_S ? 'sf_music_hint_reel' : 'sf_music_hint');
    const list = p.querySelector('.sf-music-list'); if (!list) return;
    const ons = [P.slides[0], ...S.picks.map(slideById).filter(Boolean)];
    list.innerHTML = ons.map((s, i) => {
      const song = slideSong(s), q = song[0] + ' ' + song[1];
      return `<li><span class="sf-ml-n">${i + 1}</span><span class="sf-ml-txt"><em>${esc(s.name)}</em>${esc(song[0])} · ${esc(song[1])}</span>` +
        `<button type="button" class="sf-mini" data-sh="copy" data-q="${esc(q)}">${esc(t('sf_copy'))}</button></li>`;
    }).join('');
  }
  function onPanelClick(e) {
    if (S.noClick) return;   // the end of a drag
    const th = e.target.closest('.sf-th');
    if (th) {
      if (th.dataset.id === 'intro') return;
      const id = th.dataset.id, mv = e.target.closest('[data-mv]');
      if (mv) { const i = S.picks.indexOf(id), j = i + +mv.dataset.mv; if (j >= 0 && j < S.picks.length) [S.picks[i], S.picks[j]] = [S.picks[j], S.picks[i]]; }
      else if (S.picks.includes(id)) S.picks = S.picks.filter(x => x !== id);
      else S.picks.push(id);
      savePicks(); drawThumbs(); syncLen();
      // a tile that just changed rows stays in view (focus scrolls it there)
      document.querySelector(`#sfStory .sf-th[data-id="${CSS.escape(id)}"]`)?.focus();
      return;
    }
    const b = e.target.closest('[data-sh]'); if (!b) return;
    const k = b.dataset.sh;
    if (k === 'close') sfShareClose();
    // quick picks: the suggested set, every slide (added after yours, or the
    // whole slideshow in its own order), or none
    else if (k === 'best' || k === 'all' || k === 'order' || k === 'clear') {
      const ids = P.slides.map(s => s.id).filter(id => id !== 'intro');
      if (k === 'best') S.picks = P.slides.filter(s => s.best && s.id !== 'intro').map(s => s.id);
      else if (k === 'all') S.picks = [...S.picks, ...ids.filter(id => !S.picks.includes(id))];
      else if (k === 'order') S.picks = ids;
      else S.picks = [];
      savePicks(); drawThumbs(); syncLen();
    }
    else if (k === 'speed') { S.speed = b.dataset.v; savePicks(); syncLen(); }
    else if (k === 'title') {
      if (b.dataset.k === 'custom') { const tin = document.querySelector('#sfStory .sf-title-in'); tin.hidden = false; tin.focus(); setTitle('custom', tin.value); }
      else setTitle(b.dataset.k);
    }
    else if (k === 'make') makeVideo();
    else if (k === 'cancel') { if (S.job) S.job.cancel = true; }
    else if (k === 'sharevid') shareFiles(S.file ? [S.file] : null, b);
    else if (k === 'copy') {
      // every Copy button carries its own search words (the main one and each slide's)
      const q = b.dataset.q || document.querySelector('#sfStory .sf-music-q').textContent;
      const done = () => { b.textContent = t('sf_copied'); setTimeout(() => { b.textContent = t('sf_copy'); }, 1800); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(q).then(done, () => {});
    }
    else if (k === 'slide') {
      if (S.slideFile) shareFiles([S.slideFile], b);
      else { b.disabled = true; prepSlide(P.slides[P.i]).then(() => { b.disabled = false; if (canShareFiles()) b.textContent = t('sf_tap_to_share'); else shareFiles([S.slideFile], b); }); }
    }
    else if (k === 'linkin') { if (typeof dcSignIn === 'function') Promise.resolve(dcSignIn()).then(() => linkRender(), () => linkRender()); }
    else if (k === 'linkmake') linkMake();
    else if (k === 'linkcopy') {
      const url = linkUrl(linkId()), done = () => { b.textContent = t('sf_copied'); setTimeout(() => { b.textContent = t('sf_copy'); }, 1800); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, () => {});
    }
    else if (k === 'linkshare') navigator.share({ title: P.D.film.title, text: P.D.cd ? t('cd_link_share_text_' + P.D.per, { n: fmt(P.D.size || P.D.list.length) }) : t('sf_link_share_text'), url: linkUrl(linkId()) }).catch(() => {});
    else if (k === 'linkstop') linkStop();
    else if (k === 'cliplen') {
      if (S.job && S.job.clipBtn) return;   // not while clips are being made
      S.clipLen = +b.dataset.v;
      try { localStorage.setItem('dc_sf_cliplen', String(S.clipLen)); } catch (e) {}
      // clips made at the old length are dropped: the next tap makes them again
      S.clipFile = S.clipFiles = null;
      const c1 = document.querySelector('#sfStory [data-sh="clip"]'), c2 = document.querySelector('#sfStory [data-sh="clips"]');
      if (c1) c1.textContent = t('sf_save_slide_vid', { n: P.slides[P.i].name });
      if (c2) c2.textContent = t('sf_save_vids');
      syncLen();
    }
    else if (k === 'clip' || k === 'clips') {
      // busy on this button: a second tap stops it
      if (S.job && S.job.clipBtn === b) { S.job.cancel = true; return; }
      const ready = k === 'clip' ? (S.clipFile && [S.clipFile]) : S.clipFiles;
      if (ready) { shareFiles(ready, b, true); return; }
      if (S.job) return;   // the big video is being made: one at a time
      const list = k === 'clip' ? [P.slides[P.i]] : [P.slides[0], ...S.picks.map(slideById).filter(Boolean)];
      makeClips(list, b, k === 'clip' ? t('sf_save_slide_vid', { n: P.slides[P.i].name }) : t('sf_save_vids')).then(files => {
        if (!files) return;
        if (k === 'clip') S.clipFile = files[0]; else S.clipFiles = files;
        // phones: the share sheet needs a fresh tap; computers: straight to download (several → one ZIP)
        if (canShareFiles(files)) b.textContent = t('sf_tap_to_share'); else shareFiles(files, b, true);
      });
    }
    else if (k === 'images') {
      if (S.imgFiles) { shareFiles(S.imgFiles, b, true); return; }
      b.disabled = true; b.textContent = t('sf_working');
      prepImages().then(files => { S.imgFiles = files; b.disabled = false;
        if (canShareFiles(files)) b.textContent = t('sf_tap_to_share'); else { b.textContent = t('sf_save_images'); shareFiles(files, b, true); } });
    }
  }

  /* -- Send it to friends (2026-12-02, the user's ask) -------------------
     A link to this slideshow that friends open on the site, no account
     needed, and watch with its music (the same song previews the app plays).
     Saved as a frozen copy of P.D (the finished numbers and lists the slides
     are drawn from, never the plays) in Firestore sharedSoundtracks (see
     firebase.js; rules in firestore.rules, pasted into the console by hand).
     Making one needs Google sign-in, so only its maker can update or remove
     it. The link id is kept per period on this device (dc_sf_link_*). */
  const linkKey = () => 'dc_sf_link_' + P.D.id + '_' + P.D.label;
  const linkId = () => { try { return localStorage.getItem(linkKey()) || ''; } catch (e) { return ''; } };
  const linkUrl = id => `${location.origin}${location.pathname}?soundtrack=${encodeURIComponent(id)}`;
  function linkRender(note) {
    const box = document.querySelector('#sfStory .sf-link-body'); if (!box || !P) return;
    const noteH = note ? `<p class="sf-link-note">${esc(note)}</p>` : '';
    if (S.linkBusy) { box.innerHTML = `<p class="sf-link-note">${esc(t('sf_link_saving'))}</p>`; return; }
    const signed = typeof dcIsSignedIn === 'function' && dcIsSignedIn(), id = linkId();
    if (!signed) box.innerHTML = `<button type="button" class="sf-btn sf-btn-main" data-sh="linkin">${esc(t('sf_link_signin'))}</button>${noteH}`;
    else if (!id) box.innerHTML = `<button type="button" class="sf-btn sf-btn-main" data-sh="linkmake">${esc(t('sf_link_make'))}</button>${noteH}`;
    else box.innerHTML = `
      <div class="sf-sh-row"><code class="sf-link-url">${esc(linkUrl(id))}</code><button type="button" class="sf-btn" data-sh="linkcopy">${esc(t('sf_copy'))}</button></div>
      <div class="sf-sh-row sf-link-acts">
        ${navigator.share ? `<button type="button" class="sf-btn sf-btn-main" data-sh="linkshare">${esc(t('sf_link_send'))}</button>` : ''}
        <button type="button" class="sf-btn" data-sh="linkmake">${esc(t('sf_link_update'))}</button>
        <button type="button" class="sf-btn sf-link-stop" data-sh="linkstop">${esc(t('sf_link_stop'))}</button>
      </div>
      <span>${esc(t('sf_link_live'))}</span>${noteH}`;
  }
  // Create the link, or refresh the one already sent (same id, same address)
  async function linkMake() {
    if (S.linkBusy || !P || typeof dcShareSoundtrack !== 'function') return;
    S.linkBusy = true; linkRender();
    let id = null;
    try {
      const D = JSON.parse(JSON.stringify(P.D));
      // allSongs (every song of the period) only feeds the music picks and the
      // playlist button, which a friend doesn't get: the top 500 is plenty
      D.allSongs = (D.allSongs || []).slice(0, 500);
      // the Top N Show: its options (how many places, time per place, the
      // extra screens) go with it, so friends see the show as it was made
      if (D.cd) D.opts = cdOpts();
      let data = JSON.stringify(D);
      if (data.length > 850000) { D.allSongs = D.allSongs.slice(0, 100); data = JSON.stringify(D); }
      id = await dcShareSoundtrack(linkId() || null, { v: 1, data, lang: loc(), title: (D.film && D.film.title) || '', label: D.label || '', name: D.name || '' });
    } catch (e) { console.warn('soundtrack link', e); }
    S.linkBusy = false;
    if (!id) { linkRender(t('sf_link_err')); return; }
    const isNew = id !== linkId();
    try { localStorage.setItem(linkKey(), id); } catch (e) {}
    linkRender(isNew ? t('sf_link_made') : t('sf_link_updated'));
  }
  // Taking it down deletes the copy: everyone who has the link loses it
  function linkStop() {
    const id = linkId(); if (!id || S.linkBusy) return;
    const go = async () => {
      S.linkBusy = true; linkRender();
      const ok = typeof dcUnshareSoundtrack === 'function' && await dcUnshareSoundtrack(id);
      S.linkBusy = false;
      if (ok) { try { localStorage.removeItem(linkKey()); } catch (e) {} }
      linkRender(ok ? t('sf_link_stopped') : t('sf_link_err'));
    };
    // the site's own warning window, never the browser's confirm()
    if (typeof window.dcConfirmBox === 'function') window.dcConfirmBox(t('sf_link_stop_title'), t('sf_link_stop_text'), t('sf_link_stop'), go); else go();
  }

  /* -- Watching a shared link ---------------------------------------------
     dankcharts.fm/?soundtrack=<id> (app.js boot, instead of the normal
     start): load the copy, then the usual loading screen, "Tap to play",
     the slideshow, and at the end (or on the close button) the end screen. */
  async function sfOpenShared(id) {
    const ov = el(); ov.hidden = false; document.body.classList.add('sf-open');
    ov.classList.add('sf-viewer');
    const w = document.createElement('div'); w.className = 'sf-wait';
    w.innerHTML = `${typeof dcLogoSpinner === 'function' ? dcLogoSpinner(44) : ''}<p>${esc(t('sf_view_loading'))}</p>`;
    ov.appendChild(w);
    const snap = /^[A-Za-z0-9]{6,40}$/.test(id) && typeof dcLoadSharedSoundtrack === 'function' ? await dcLoadSharedSoundtrack(id) : null;
    let D = null; try { D = snap && typeof snap.data === 'string' ? JSON.parse(snap.data) : null; } catch (e) {}
    if (!D || !Array.isArray(D.topSongs) || !D.topSongs.length || !D.film) {
      w.innerHTML = `<p>${esc(t('sf_view_gone'))}</p><a class="sf-btn sf-btn-main" href="${esc(location.pathname)}">${esc(t('sf_view_site'))}</a>`;
      return;
    }
    w.remove();
    (D.cd ? cdWords : sfWords)(D);   // the friend's language, not the maker's (the Top N Show has its own words)
    document.title = `${D.film.title} · ${D.label} · dankcharts.fm`;
    sfStart(D, true);
  }
  function sfViewerEnd() {
    const ov = document.getElementById('sfStory'); if (!ov || !P) return;
    P.playing = false; P.loading = null; ov.classList.remove('sf-loading');
    for (const x of ['a', 'b', 'n']) if (M[x] && !M[x].paused) M[x].pause();
    let end = ov.querySelector('.sf-end');
    if (!end) { end = document.createElement('div'); end.className = 'sf-end'; ov.appendChild(end); }
    const D = P.D;
    end.innerHTML = `<div class="sf-end-in">
        <p class="sf-end-k">${esc(D.label)}</p>
        <h2>${esc(D.film.title)}</h2>
        ${D.name ? `<p class="sf-end-by">${esc(t('sf_view_by', { n: D.name }))}</p>` : ''}
        <button type="button" class="sf-btn sf-btn-main" data-end="again">${esc(t('sf_view_again'))}</button>
        <a class="sf-btn" href="${esc(location.pathname)}">${esc(t(D.cd ? 'cd_view_own' : 'sf_view_own'))}</a>
      </div>`;
    end.querySelector('[data-end="again"]').addEventListener('click', () => {
      end.remove();
      musicTapStart();   // inside this tap, so the music may start again
      P.playing = true; go(0); syncPaused();
    });
    syncPaused(); ov.querySelector('.sf-paused').hidden = true;
    end.querySelector('[data-end="again"]').focus();
  }

  // A new film title: saved for the period, every track that shows it redrawn
  function setTitle(k, text) {
    const D = P.D;
    D.titleKind = k;
    if (k === 'custom') D.titleCustom = String(text || '').slice(0, 60);
    const title = k === 'custom' ? (D.titleCustom.trim() || D.titles[0].text) : D.titles.find(x => x.k === k).text;
    D.film.title = title;
    try { localStorage.setItem(sfTitleKey(D), JSON.stringify(k === 'custom' ? { k, text: D.titleCustom } : { k })); } catch (e) {}
    const i = P.i; P.slides = sfBuildSlides(D); P.i = Math.min(i, P.slides.length - 1);
    S.file = null; S.slideFile = null; S.imgFiles = null;   // made with the old title
    sync(); syncTitle();
    clearTimeout(setTitle.tm); setTitle.tm = setTimeout(drawThumbs, 250);
  }
  function syncTitle() {
    const p = document.querySelector('#sfStory .sf-share'); if (!p || !P) return;
    p.querySelectorAll('[data-sh="title"]').forEach(b => { const on = b.dataset.k === P.D.titleKind; b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', on); });
    const tin = p.querySelector('.sf-title-in'); if (tin && P.D.titleKind === 'custom') tin.hidden = false;
    // phones show the chips as one swipeable row: keep the chosen one in sight
    const on = p.querySelector('.sf-chip.is-on'), row = on && on.parentNode;
    if (row && row.scrollWidth > row.clientWidth) row.scrollLeft = Math.max(0, on.offsetLeft - row.offsetLeft - 16 - (row.clientWidth - on.offsetWidth) / 2);
  }

  // ── files: share sheet on phones (needs a fresh tap: files are made
  // ahead), a download everywhere else ──
  // phones and tablets only: on a computer a download is what people expect
  function canShareFiles(files) {
    if (!(window.matchMedia && matchMedia('(pointer: coarse)').matches)) return false;
    try { return !!(navigator.canShare && navigator.share && navigator.canShare({ files: files || [new File([''], 'x.png', { type: 'image/png' })] })); } catch (e) { return false; }
  }
  function download(blob, name) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  async function shareFiles(files, btn, zipWhenDownload) {
    if (!files || !files.length) return;
    if (canShareFiles(files)) {
      // files only: extra title / text can hide Instagram Stories in the share sheet
      try { await navigator.share({ files }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
    }
    if (files.length === 1 || !zipWhenDownload) { files.forEach(f => download(f, f.name)); return; }
    try {
      await ensureLazyLib('JSZip');
      const zip = new window.JSZip(); files.forEach(f => zip.file(f.name, f));
      download(await zip.generateAsync({ type: 'blob' }), fileBase() + '.zip');
    } catch (e) { files.forEach(f => download(f, f.name)); }
  }
  function slideCanvas(s) {
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    drawSlide(c.getContext('2d'), s, 99, 1);
    return c;
  }
  const toFile = (c, name) => new Promise(res => c.toBlob(b => res(b ? new File([b], name, { type: 'image/png' }) : null), 'image/png'));
  async function prepSlide(s) {
    await waitPics(3000);
    const n = String(P.slides.indexOf(s) + 1).padStart(2, '0');
    S.slideFile = await toFile(slideCanvas(s), `${fileBase()} - ${n}.png`);
  }
  async function prepImages() {
    await waitPics(6000);
    const out = [], list = [P.slides[0], ...S.picks.map(slideById)];
    for (let i = 0; i < list.length; i++) {
      const f = await toFile(slideCanvas(list[i]), `${fileBase()} - ${String(i + 1).padStart(2, '0')}.png`);
      if (f) out.push(f);
    }
    return out;
  }
  // the pictures still loading, given up to ms to arrive (the video and images wait for them)
  function waitPics(ms) {
    const until = Date.now() + ms;
    return new Promise(res => { const tick = () => { if ((!_busy && !_queue.length) || Date.now() > until) res(); else setTimeout(tick, 150); }; tick(); });
  }

  // ── the video ──
  function sequence() {
    // the Top N Show's intro (bars → logo) runs 4.8 s: a bit longer, a bit faster, so it finishes
    const seq = [P.D.cd ? { s: P.slides[0], d: 3.2, k: 1.5 } : { s: P.slides[0], d: INTRO_S, k: 1.25 }];
    S.picks.forEach(id => {
      const s = slideById(id); if (!s) return;
      const d = secOf(id);
      // the credits roll gets its own pace so it finishes; the others run a bit faster on Short
      seq.push({ s, d, k: id === 'credits' ? 7 / d : S.speed === 'short' ? 1.35 : S.speed === 'long' ? 0.85 : 1 });
    });
    seq.push({ s: END, d: END_S, k: 1 });
    return seq;
  }
  function at(seq, sec) {
    let acc = 0;
    for (const x of seq) { if (sec < acc + x.d) return { x, lt: sec - acc }; acc += x.d; }
    const x = seq[seq.length - 1]; return { x, lt: x.d };
  }
  async function makeVideo() {
    const p = document.querySelector('#sfStory .sf-share'); if (!p || S.job) return;
    const box = p.querySelector('.sf-vid'), prev = p.querySelector('.sf-vid-canvas'), vid = p.querySelector('.sf-vid-video');
    const note = p.querySelector('.sf-vid-note'), bar = p.querySelector('.sf-prog b');
    box.hidden = false; prev.hidden = false; vid.hidden = true; p.querySelector('.sf-vid-acts').hidden = true;
    p.querySelector('[data-sh="cancel"]').hidden = false;
    if (vid.src) { URL.revokeObjectURL(vid.src); vid.removeAttribute('src'); }
    S.file = null;
    const job = S.job = { cancel: false };
    syncLen();
    note.textContent = t('sf_vid_pics');
    await waitPics(8000);
    const seq = sequence(), total = seq.reduce((a, x) => a + x.d, 0), frames = Math.round(total * FPS);
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d'), pg = prev.getContext('2d');
    const progress = f => { bar.style.transform = `scaleX(${f})`; };
    let blob = null, err = null;
    const onFrame = (i) => {
      progress(i / frames); note.textContent = t('sf_vid_making', { p: Math.round(i / frames * 100) });
      pg.drawImage(c, 0, 0, prev.width, prev.height);
    };
    // Up to two tries: Chrome can throw the encoder away midway ("Codec
    // reclaimed due to inactivity", most often when the tab is in the
    // background), and a hardware encoder can simply fail. The second try
    // starts over on the software encoder, which is never reclaimed that way.
    for (const hw of ['no-preference', 'prefer-software']) {
      if (blob || job.cancel) break;
      try { blob = await encodeWebCodecs(c, g, seq, frames, job, onFrame, hw); err = null; }
      catch (e) { err = e; console.warn('soundtrack video (' + hw + ')', e); }
    }
    // the slow real-time recording is only for browsers with no WebCodecs at all:
    // where WebCodecs exists but failed, recording would fail too, a minute later
    if (!blob && !job.cancel && typeof VideoEncoder === 'undefined') {
      // no WebCodecs here: record the canvas as it plays (takes the video's own length)
      try {
        blob = await recordRealtime(c, g, seq, total, job, (sec) => {
          progress(sec / total); note.textContent = t('sf_vid_recording', { s: Math.ceil(total - sec) });
          pg.drawImage(c, 0, 0, prev.width, prev.height);
        });
      } catch (e) { err = e; }
    }
    S.job = null;
    p.querySelector('[data-sh="cancel"]').hidden = true;
    syncLen();
    if (job.cancel) { note.textContent = t('sf_vid_cancelled'); progress(0); return; }
    if (!blob) { note.textContent = t('sf_vid_failed'); if (err) console.warn('soundtrack video', err); return; }
    const isMp4 = /mp4/.test(blob.type);
    S.file = new File([blob], fileBase() + (isMp4 ? '.mp4' : '.webm'), { type: isMp4 ? 'video/mp4' : blob.type });
    progress(1);
    vid.src = URL.createObjectURL(blob); vid.hidden = false; prev.hidden = true;
    note.textContent = isMp4 ? t('sf_vid_done', { s: Math.round(total), mb: (blob.size / 1e6).toFixed(1) }) : t('sf_vid_webm');
    const acts = p.querySelector('.sf-vid-acts'); acts.hidden = false;
    acts.querySelector('[data-sh="sharevid"]').textContent = canShareFiles([S.file]) ? t('sf_share_video') : t('sf_download_video');
  }
  // WebCodecs (Chrome, Edge, Safari 16.4+, Firefox 130+): frame by frame, faster than real time, always MP4
  // A pause that lets the page breathe without setTimeout: setTimeout waits at
  // least 4 ms once nested and up to a whole second in a background tab, which
  // made the video crawl and let Chrome reclaim the idle encoder. A message
  // round trip comes straight back, in front or behind.
  const _yc = new MessageChannel(), _yq = [];
  _yc.port1.onmessage = () => { const r = _yq.shift(); if (r) r(); };
  const breathe = () => new Promise(r => { _yq.push(r); _yc.port2.postMessage(0); });
  async function encodeWebCodecs(c, g, seq, frames, job, onFrame, hw) {
    if (typeof VideoEncoder === 'undefined' || typeof VideoFrame === 'undefined') return null;
    let codec = null;
    for (const cand of ['avc1.640028', 'avc1.4d0028', 'avc1.42003e', 'avc1.42002a']) {
      try { const r = await VideoEncoder.isConfigSupported({ codec: cand, width: W, height: H, bitrate: vidRate(), framerate: FPS, hardwareAcceleration: hw }); if (r && r.supported) { codec = cand; break; } } catch (e) {}
    }
    if (!codec) return null;
    if (typeof LAZY_LIB_SRC !== 'undefined' && !LAZY_LIB_SRC.Mp4Muxer) LAZY_LIB_SRC.Mp4Muxer = MUXER_SRC;
    const M = await ensureLazyLib('Mp4Muxer');
    if (!M || !M.Muxer) return null;
    const target = new M.ArrayBufferTarget();
    const muxer = new M.Muxer({ target, video: { codec: 'avc', width: W, height: H, frameRate: FPS }, fastStart: 'in-memory' });
    let fail = null;
    const enc = new VideoEncoder({ output: (chunk, meta) => muxer.addVideoChunk(chunk, meta), error: e => { fail = e; } });
    enc.configure({ codec, width: W, height: H, bitrate: vidRate(), framerate: FPS, hardwareAcceleration: hw, avc: { format: 'avc' } });
    // wait for the encoder to take the next frame: woken the moment it frees a
    // slot ('dequeue'), with a short timer as a backstop for older browsers
    const roomFor = () => new Promise(r => {
      const done = () => { enc.removeEventListener('dequeue', done); clearTimeout(tm); r(); };
      const tm = setTimeout(done, 20);
      enc.addEventListener('dequeue', done);
    });
    let lastUi = 0;
    for (let i = 0; i < frames; i++) {
      if (job.cancel || fail) break;
      const { x, lt } = at(seq, i / FPS);
      drawSlide(g, x.s, lt * x.k, 1);
      const fr = new VideoFrame(c, { timestamp: Math.round(i * 1e6 / FPS), duration: Math.round(1e6 / FPS) });
      enc.encode(fr, { keyFrame: i % (FPS * 2) === 0 }); fr.close();
      while (enc.encodeQueueSize > 12 && !fail && !job.cancel) await roomFor();
      // progress bar + preview about 8 times a second, not every few frames:
      // the preview copy is a full-size image scaled down each time
      const now = performance.now();
      if (now - lastUi > 120) { lastUi = now; onFrame(i); await breathe(); }
    }
    if (job.cancel) { try { enc.close(); } catch (e) {} return null; }
    if (fail) { try { enc.close(); } catch (e) {} throw fail; }
    await enc.flush(); enc.close(); muxer.finalize();
    return new Blob([target.buffer], { type: 'video/mp4' });
  }
  // One slide → one short MP4 (2026-12-02, the user's ask). Each clip is the
  // slide alone at the app's own pace (dur: 5.2 s, 6.5 s for the long ones, 8 s
  // for the credits) plus half a second to rest on the finished screen. Same
  // encoder as the big video (WebCodecs, else real-time recording). The button
  // shows the progress; tapping it again stops. Returns the files, or null.
  async function makeClips(list, btn, label) {
    const job = S.job = { cancel: false, clipBtn: btn };
    S.clipRate = 8e6;   // short clips: full quality
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    const g = c.getContext('2d'), out = [];
    const say = (i, f) => { btn.textContent = t('sf_clip_making', { i: i + 1, n: list.length, p: Math.round(f * 100) }); };
    say(0, 0);
    await waitPics(8000);
    try {
      for (let i = 0; i < list.length && !job.cancel; i++) {
        // the length picked (5–30 s). The slide plays at the app's pace and then
        // stays on the finished screen (it keeps its gentle movement); a length
        // shorter than the slide's animation speeds it up so it still finishes,
        // with half a second to rest (the credits roll always reaches the end)
        const s = list[i], d = S.clipLen, frames = Math.round(d * FPS);
        const seq = [{ s, d, k: Math.max(1, dur(s) / (d - 0.5)) }];
        let blob = null;
        for (const hw of ['no-preference', 'prefer-software']) {
          if (blob || job.cancel) break;
          try { blob = await encodeWebCodecs(c, g, seq, frames, job, f => say(i, f / frames), hw); } catch (e) { console.warn('soundtrack clip (' + hw + ')', e); }
        }
        if (!blob && !job.cancel && typeof VideoEncoder === 'undefined') {
          try { blob = await recordRealtime(c, g, seq, d, job, sec => say(i, sec / d)); } catch (e) {}
        }
        if (job.cancel) break;
        if (!blob) { btn.textContent = t('sf_clip_failed'); return null; }
        const isMp4 = /mp4/.test(blob.type);
        // numbered like the pictures, by the slide's place in the slideshow
        const n = String(P.slides.indexOf(s) + 1).padStart(2, '0');
        out.push(new File([blob], `${fileBase()} - ${n} ${s.name.replace(/[\\/:*?"<>|]+/g, '')}${isMp4 ? '.mp4' : '.webm'}`, { type: isMp4 ? 'video/mp4' : blob.type }));
      }
    } finally {
      S.job = null; S.clipRate = 0;
    }
    if (job.cancel) { btn.textContent = label; return null; }
    return out;
  }
  // MediaRecorder fallback: plays the video into the recorder in real time
  function recordRealtime(c, g, seq, total, job, onTick) {
    return new Promise((resolve, reject) => {
      if (!window.MediaRecorder || !c.captureStream) { resolve(null); return; }
      const mime = ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'].find(m => { try { return MediaRecorder.isTypeSupported(m); } catch (e) { return false; } });
      let rec; const chunks = [];
      try { rec = new MediaRecorder(c.captureStream(FPS), mime ? { mimeType: mime, videoBitsPerSecond: vidRate() } : undefined); } catch (e) { reject(e); return; }
      rec.ondataavailable = e => { if (e.data && e.data.size) chunks.push(e.data); };
      rec.onstop = () => resolve(job.cancel || !chunks.length ? null : new Blob(chunks, { type: (rec.mimeType || mime || 'video/webm').split(';')[0] }));
      rec.start(250);
      const t0 = performance.now();
      const step = () => {
        const sec = (performance.now() - t0) / 1000;
        if (job.cancel || sec >= total) { if (rec.state !== 'inactive') rec.stop(); return; }
        const { x, lt } = at(seq, sec); drawSlide(g, x.s, lt * x.k, 1); onTick(sec);
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }


  /* ════════════════════════════════════════════════════════════════════
     SEASON — the soundtrack in front of everyone at the right time.
       Year:  1 Dec – 15 Jan. In December the year so far, from 1 January
              the full year that just ended.
       Month: days 1–5 of every month, the month that just ended.
     While it is on: a banner on the chart pages (#sfSeason), a Soundtrack
     tab in the top bar (year season, wide screens) and a dot on More and
     its Soundtrack item. A banner closed with × stays closed on this
     device. Drawn again after every data load (app.js finalizeLoad) and
     on a language change.
     ════════════════════════════════════════════════════════════════════ */
  const banKey = k => 'dc_sf_ban_' + k;
  function sfSeason() {
    if (typeof allPlays === 'undefined' || !allPlays.length || typeof tzNow !== 'function') return { year: null, month: null };
    const n = tzNow(), y = n.getFullYear(), m = n.getMonth(), d = n.getDate();
    let year = m === 11 ? { y, sofar: true } : (m === 0 && d <= 15) ? { y: y - 1, sofar: false } : null;
    let month = d <= 5 ? (m === 0 ? { y: y - 1, m: 12 } : { y, m }) : null;   // m (0-based this month) = last month 1-based
    const has = (yy, mm) => allPlays.some(p => { const z = tzDateOf(p); return z.getFullYear() === yy && (mm == null || z.getMonth() + 1 === mm); });
    if (year && !has(year.y)) year = null;
    if (month && !has(month.y, month.m)) month = null;
    if (year) year.key = 'y' + year.y + (year.sofar ? 'sofar' : 'full');
    if (month) month.key = 'm' + month.y + '-' + month.m;
    return { year, month };
  }
  function hidden(k) { try { return localStorage.getItem(banKey(k)) === '1'; } catch (e) { return false; } }
  function sfSeasonRender() {
    const box = document.getElementById('sfSeason');
    const s = sfSeason();
    // body class is sf-season-on, NOT sf-season: that one is the banner box's own
    // class, and on <body> its display:grid rule made the whole page wider than phones (2026-12-01)
    const was = document.body.classList.contains('sf-season-on');
    document.body.classList.toggle('sf-season-on', !!s.year);
    // the season swaps Stats for Soundtrack in the top bar (style.css): measure
    // the bar again, so it drops its squeezed look (no tab icons) when it fits
    if (was !== !!s.year && typeof dcFitTopbar === 'function') requestAnimationFrame(() => dcFitTopbar());
    // the dot on More and its Soundtrack item while either season is on
    const dot = !!(s.year || s.month);
    document.querySelectorAll('.tb-more-item[data-go="soundtrack"]').forEach(b => { b.classList.toggle('has-dot', dot); if (dot) b.title = t('sf_tab_new'); });
    document.querySelectorAll('#topbarNav .tb-more-btn, #bottomTabs .bt-more-btn').forEach(b => b.classList.toggle('has-sf-dot', dot));
    if (!box) return;
    let html = '';
    if (s.year && !hidden(s.year.key)) {
      const bars = Array.from({ length: 24 }, (_, i) => `<i style="--i:${i}"></i>`).join('');
      html += `<div class="sf-ban">
        <div class="sf-ban-eq" aria-hidden="true">${bars}</div>
        <div class="sf-ban-txt">
          <small>${esc(t('sf_ban_kicker'))}</small>
          <strong>${esc(t(s.year.sofar ? 'sf_ban_year_sofar' : 'sf_ban_year_full', { y: s.year.y }))}</strong>
          <span>${esc(t('sf_ban_sub'))}</span>
        </div>
        <button type="button" class="sf-ban-go" data-sfban="play" data-y="${s.year.y}">${esc(t('sf_ban_play'))}</button>
        <button type="button" class="sf-ban-x" data-sfban="hide" data-k="${esc(s.year.key)}" aria-label="${esc(t('sf_ban_hide'))}" title="${esc(t('sf_ban_hide'))}">×</button>
      </div>`;
    }
    if (s.month && !hidden(s.month.key)) {
      let mname = ''; try { mname = new Date(s.month.y, s.month.m - 1, 1).toLocaleDateString(loc(), { month: 'long' }); } catch (e) { mname = t(ST_MONTH_KEYS[s.month.m - 1]); }
      html += `<div class="sf-ban sf-ban--mini">
        <div class="sf-ban-txt"><strong>${esc(cap(t('sf_ban_month', { m: mname })))}</strong><span>${esc(t('sf_ban_month_sub'))}</span></div>
        <button type="button" class="sf-ban-go" data-sfban="play" data-y="${s.month.y}" data-m="${s.month.m}">${esc(t('sf_ban_play'))}</button>
        <button type="button" class="sf-ban-x" data-sfban="hide" data-k="${esc(s.month.key)}" aria-label="${esc(t('sf_ban_hide'))}" title="${esc(t('sf_ban_hide'))}">×</button>
      </div>`;
    }
    box.innerHTML = html;
    box.hidden = !html;
    if (!box._wired) {
      box._wired = true;
      box.addEventListener('click', e => {
        const b = e.target.closest('[data-sfban]'); if (!b) return;
        if (b.dataset.sfban === 'hide') { try { localStorage.setItem(banKey(b.dataset.k), '1'); } catch (er) {} sfSeasonRender(); return; }
        sfPlayPeriod(+b.dataset.y, b.dataset.m ? +b.dataset.m : null);
      });
    }
  }
  // Open Your Soundtrack on a year (or a month) and play its film
  function sfPlayPeriod(y, m) {
    musicUnlock();   // still inside the tap: lets the songs play once the story opens
    if (m) stOpenMonth(y + '-' + String(m).padStart(2, '0')); else stOpenYear(String(y));
    // the page draws first (the film reads its facts); then the film
    setTimeout(() => { if (typeof stStoryOpen === 'function') stStoryOpen(); }, 450);
  }
  // a language switch redraws the banner (setLanguage sets <html lang>)
  try { new MutationObserver(() => sfSeasonRender()).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] }); } catch (e) {}

  window.sfOpen = sfOpen;
  window.sfOpenShared = sfOpenShared;   // app.js boot: ?soundtrack=<id>
  window.sfOpenWeek = sfOpenWeek;       // weekly chart: Play your week
  window.sfOpenDay = sfOpenDay;         // Daily tab Recap, Soundtrack page: Play your day
  window.sfOpenCountdown = sfOpenCountdown;
  window.sfOnImgChoice = sfOnImgChoice;         // app.js applyImgChoice: a picture was changed   // weekly / monthly chart: ▶ Countdown
  // The Soundtrack page's Share menu → "The slideshow": open the story with
  // its Share panel already up (video or the slides as pictures)
  window.sfOpenShare = function () { sfOpen(); if (P) { P.loading = null; document.getElementById('sfStory').classList.remove('sf-loading'); sfShareOpen(); } };   // straight to Share: no loading screen (the panel waits for the pictures itself)
  window.sfSeasonRender = sfSeasonRender;
  window.sfPlayPeriod = sfPlayPeriod;
  window.sfSeason = sfSeason;
  window.sfClose = sfClose;
  window.sfOnLanguageChange = sfOnLanguageChange;
  // for later steps (picker, video) and for tests
  window._sf = { cdBuildData, cdBuildSlides, cdOpts, buildData: sfBuildData, buildSlides: sfBuildSlides, words: sfWords, drawSlide, wantPics: sfWantPics, W, H, state: () => P, share: S, openShare: sfShareOpen };
})();
