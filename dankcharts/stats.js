/* ─── STATS PAGE (phase 15) ─────────────────────────────────────────────────
   The Stats page rebuilt in tabs, one shown at a time like Records:
     Overview  one sentence and four tiles for the range picked in the bar
     Story     what the stretch was about (step 5–6)
     Compare   anything side by side, the race included (step 3–4)
     Charts    play volume, discoveries, the clock, the heatmap (step 2)
   Games (step 7–8), quizzes on your own library played full screen, was a
   fifth tab until 2026-11-14 and is now its own page in More (#gamesView,
   app.js's period-nav branch for 'games'); its code still lives here.

   Lives in its own file like daily.js and insights.js; it only reads app.js
   globals (allPlays, graphRange, graphRangeDates, graphRangeTs,
   firstSeenMaps, currentPeriod…). app.js's renderGraphs() hands the
   Overview tab to sxRenderOverview() and draws its charts for the others.

   Works the same for Last.fm, Google Sheets and CSV: everything comes from
   allPlays. */

// ── The tabs ──────────────────────────────────────────────────────────────
/* The open tab sits on #graphsView as data-st-tab; CSS hides every card
   whose data-st-group names another tab. Story and Games are hidden in the
   tab row until they are built, so a saved choice of one falls back to
   Overview. */
const ST_TABS = ['overview', 'story', 'compare', 'charts'];
/* Games left Stats on 2026-11-14. Anyone who had it open last time is sent to
   the new Games page instead (the period the app restores on load), and Stats
   opens on Overview from then on. Runs before app.js restores the period. */
try {
  if (localStorage.getItem('dc_stats_tab') === 'games') {
    localStorage.setItem('dc_stats_tab', 'overview');
    if (localStorage.getItem('dc_period') === 'graphs') localStorage.setItem('dc_period', 'games');
  }
} catch (e) { }
let statsTab = (() => {
  try { const v = localStorage.getItem('dc_stats_tab'); return ST_TABS.includes(v) ? v : 'overview'; }
  catch (e) { return 'overview'; }
})();

function _sxTabShown(tab) {
  const b = document.querySelector('.stats-tabs [data-st-tab="' + tab + '"]');
  return !!b && !b.hidden;
}

function _syncStatsTab() {
  if (!_sxTabShown(statsTab)) statsTab = 'overview';
  const view = document.getElementById('graphsView');
  if (view) view.dataset.stTab = statsTab;
  document.querySelectorAll('.stats-tabs > button').forEach(btn => {
    const on = btn.dataset.stTab === statsTab;
    btn.classList.toggle('active', on);
    btn.setAttribute('aria-selected', String(on));
  });
}

function setStatsTab(tab) {
  if (!ST_TABS.includes(tab) || !_sxTabShown(tab)) return;
  statsTab = tab;
  try { localStorage.setItem('dc_stats_tab', tab); } catch (e) { }
  _syncStatsTab();
  // Each tab is drawn when it is opened (charts drawn while hidden come out 0 wide)
  if (currentPeriod === 'graphs' && allPlays.length) renderGraphs();
}

_syncStatsTab();

// ── Overview ──────────────────────────────────────────────────────────────
/* One sentence and four tiles (Plays / Songs / Artists / Albums) for the
   range in the bar, each against the same stretch just before it. The
   comparison is left out when that stretch starts before the first play
   (All, or a range that reaches back to the start), because it would
   compare against a part-empty stretch. No Hours tile: there is no song
   length in the data. */

const _SX_DAY = 86400000;

// Date formatters, made once per language and kept (a new toLocaleDateString
// per call is slow when a calendar draws hundreds of tooltips)
const _sxFmts = {};
function _sxFmt(kind, opts) {
  const k = currentLang + '|' + kind;
  return _sxFmts[k] || (_sxFmts[k] = new Intl.DateTimeFormat(currentLang === 'en' ? 'en-US' : currentLang, opts));
}

// "12 Mar 2026" / "Mar 12, 2026" in the page language
function _sxDate(ts) {
  return _sxFmt('dmy', { day: 'numeric', month: 'short', year: 'numeric' }).format(ts);
}

/* The local date key ("2026-10-31") of a play's time-zone date, remembered
   for the day it falls in: plays come newest first, so the key is only
   worked out again when the day changes, not for every play. */
function _sxDayKeyer() {
  let from = 0, to = -1, key = '';
  return d => {
    const ts = d.getTime();
    if (ts < from || ts >= to) {
      key = localDateStr(d);
      from = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
      to = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime();
    }
    return key;
  };
}

// Totals for plays whose (time-zone) time is in [fromTs, toTs]. `trend` adds
// the per-bucket counts for the tiles' small lines.
function _sxTally(fromTs, toTs, trend) {
  const songs = new Set(), artists = new Set(), albums = new Set();
  const artistPlays = new Map(), dayPlays = new Map();
  // Plays per song and per album, with one play kept for its names (the top 5)
  const songPlays = new Map(), albumPlays = new Map();
  let plays = 0;
  // Buckets for the trend lines: days for a short range, weeks up to ~3
  // years, months beyond that, so each line has 28–160 points.
  const span = toTs - fromTs;
  const bucketMs = span <= 62 * _SX_DAY ? _SX_DAY : span <= 3.2 * 365 * _SX_DAY ? 7 * _SX_DAY : 30.44 * _SX_DAY;
  const nB = trend ? Math.max(1, Math.ceil(span / bucketMs)) : 0;
  const bPlays = new Array(nB).fill(0);
  const bSongs = trend ? Array.from({ length: nB }, () => new Set()) : null;
  const bArtists = trend ? Array.from({ length: nB }, () => new Set()) : null;
  const bAlbums = trend ? Array.from({ length: nB }, () => new Set()) : null;
  const dayKey = _sxDayKeyer();
  // Singles count toward their album: a period figure (app.js rollupTargets, RU_PERIOD)
  const roll = rollupOn(RU_PERIOD);
  for (const p of allPlays) {
    const d = tzDateOf(p), ts = d.getTime();
    if (ts < fromTs || ts > toTs) continue;
    plays++;
    const sk = songKey(p);
    songs.add(sk);
    const so = songPlays.get(sk);
    if (so) so.n++; else songPlays.set(sk, { n: 1, p });
    for (const a of p.artists) { artists.add(a); artistPlays.set(a, (artistPlays.get(a) || 0) + 1); }
    const ak = p.album && p.album !== '—' ? albumKeyOf(p) : null;
    if (ak) {
      albums.add(ak);   // the count tile counts every release heard
      /* The top lists rank albums proper: a single or EP set Apart or Leave
         out in Settings → Releases is not an album here (isAlbumProperKey) */
      if (isAlbumProperKey(ak)) {
        const ao = albumPlays.get(ak);
        if (ao) ao.n++; else albumPlays.set(ak, { n: 1, p });
      }
      /* While singles count toward their album on the charts, the top albums
         count them too — from the album's release on, like a period chart.
         The single still counts as its own release in the tile above. */
      if (roll) for (const par of rollupTargets(p, RU_PERIOD)) {
        if (!isAlbumProperKey(par)) continue;
        const ao = albumPlays.get(par);
        if (ao) ao.n++; else albumPlays.set(par, { n: 1, p: rolledPlayAs(p, par) });
      }
    }
    const dk = dayKey(d);
    dayPlays.set(dk, (dayPlays.get(dk) || 0) + 1);
    if (trend) {
      const b = Math.min(nB - 1, Math.floor((ts - fromTs) / bucketMs));
      bPlays[b]++;
      bSongs[b].add(sk);
      for (const a of p.artists) bArtists[b].add(a);
      if (ak) bAlbums[b].add(ak);
    }
  }
  return {
    plays, songs, artists, albums, artistPlays, dayPlays, songPlays, albumPlays,
    trend: trend ? { plays: bPlays, songs: bSongs.map(s => s.size), artists: bArtists.map(s => s.size), albums: bAlbums.map(s => s.size) } : null,
  };
}

// "▲ 18%" / "▼ 4%" / "Same" in the tiles' own delta style
function _sxDelta(cur, prev) {
  if (prev === null) return '';
  if (!prev) return cur ? '<span class="stat-delta up">▲</span>' : '';
  const pct = Math.round((cur - prev) / prev * 100);
  if (pct > 0) return `<span class="stat-delta up">▲ ${pct}%</span>`;
  if (pct < 0) return `<span class="stat-delta down">▼ ${Math.abs(pct)}%</span>`;
  return `<span class="stat-delta same">${esc(t('stat_same'))}</span>`;
}

// One small stat under a tile's divider: a value over a label
function _sxSub(val, label, plain) {
  return `<div class="stat-sub-cell${plain ? ' is-plain' : ''}"><span class="stat-sub-val">${val}</span><span class="stat-sub-lbl">${esc(label)}</span></div>`;
}

function _sxTile(cat, labelKey, val, prev, trendVals, subHtml, go) {
  const vs = prev !== null ? `<span class="sx-vsprev">${esc(t('sx_vs').replace('{n}', prev.toLocaleString()))}</span>` : '';
  const foot = prev !== null ? `<div class="stat-foot">${_sxDelta(val, prev)}${vs}</div>` : '';
  return `<div class="stat-box sx-tile" data-cat="${cat}">
    <div class="stat-head"><span class="stat-label">${esc(t(labelKey))}</span></div>
    <div class="stat-val" data-val="${val}">${val.toLocaleString()}</div>
    ${foot}${_sxTrendSvg(trendVals)}
    ${subHtml ? `<div class="stat-sub">${subHtml}</div>` : ''}
    ${go ? `<button type="button" class="sx-tile-go" onclick="sxGoFromTile('${go}')">${esc(t('sx_go_' + go))} →</button>` : ''}
  </div>`;
}

// A wide, soft trend line with a filled area (the tiles' "how it went")
function _sxTrendSvg(vals) {
  if (!vals || vals.length < 2) return '';
  const w = 100, h = 28, max = Math.max(...vals, 1);
  const pts = vals.map((v, i) => [(i / (vals.length - 1)) * w, h - 2 - (v / max) * (h - 4)]);
  const line = pts.map(p => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
  return `<svg class="sx-trend" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true" focusable="false">` +
    `<polygon points="0,${h} ${line} ${w},${h}"/><polyline points="${line}"/></svg>`;
}

function sxRenderOverview() {
  const box = document.getElementById('sxOverview');
  if (!box || !allPlays.length) return;
  if (!firstSeenMaps) firstSeenMaps = buildFirstSeenMaps();
  const { songFirst, artistFirst, albumFirst } = firstSeenMaps;

  const { fromTs, toTs } = graphRangeTs();
  const firstTs = new Date(graphRangeDates().from + 'T00:00:00').getTime();
  const firstPlayTs = Math.min(...Object.values(artistFirst).map(d => d.getTime()));
  const span = toTs - fromTs + 1;
  const prevFrom = fromTs - span, prevTo = fromTs - 1;
  const hasPrev = graphRange.preset !== 'all' && prevFrom >= firstPlayTs - _SX_DAY;

  const cur = _sxTally(fromTs, toTs, true);
  const prev = hasPrev ? _sxTally(prevFrom, prevTo, false) : null;

  // New to you: heard for the first time ever inside the range
  const isNew = (first, k) => first[k] && first[k].getTime() >= fromTs;
  const newSongs = [...cur.songs].filter(k => isNew(songFirst, k)).length;
  const newArtists = [...cur.artists].filter(k => isNew(artistFirst, k)).length;
  const newAlbums = [...cur.albums].filter(k => isNew(albumFirst, k)).length;

  // Top artist and best day of the range
  let topArtist = null, topN = 0;
  cur.artistPlays.forEach((n, a) => { if (n > topN) { topN = n; topArtist = a; } });
  let bestDay = null, bestN = 0;
  cur.dayPlays.forEach((n, d) => { if (n > bestN) { bestN = n; bestDay = d; } });
  const days = Math.max(1, Math.round(span / _SX_DAY));

  // ── The sentence ──
  const P = graphRange.preset;
  const fmt = (s, o) => s.replace(/\{(\w+)\}/g, (m, k) => o[k] !== undefined ? o[k] : m);
  const b = v => `<b>${v}</b>`;
  const artistLink = topArtist
    ? `<button type="button" class="sx-link" onclick="openArtistModal(${esc(JSON.stringify(topArtist))})">${esc(topArtist)}</button>`
    : '';
  let line;
  if (P === 'all') {
    line = fmt(t('sx_hero_all'), { plays: b(cur.plays.toLocaleString()), date: esc(_sxDate(firstTs)) });
  } else {
    const spanTxt = P === 'custom'
      ? fmt(t('sx_span_custom'), { from: esc(_sxDate(fromTs)), to: esc(_sxDate(toTs)) })
      : t('sx_span_' + P);
    if (prev && prev.plays) {
      const pct = Math.round((cur.plays - prev.plays) / prev.plays * 100);
      const change = pct >= 1 ? fmt(t('sx_more'), { pct: `<span class="sx-up">${pct}%</span>` })
        : pct <= -1 ? fmt(t('sx_fewer'), { pct: `<span class="sx-down">${Math.abs(pct)}%</span>` })
        : t('sx_about_same');
      line = fmt(t('sx_hero_main'), { plays: b(cur.plays.toLocaleString()), span: spanTxt, change, prev: t('sx_prev_' + P) });
    } else {
      line = fmt(t('sx_hero_main_noprev'), { plays: b(cur.plays.toLocaleString()), span: spanTxt });
    }
  }
  let line2 = '';
  if (topArtist) {
    // All time: every song was new once, so it counts artists instead
    const key = P === 'all' ? 'sx_hero_top_all' : newSongs ? 'sx_hero_top_new' : 'sx_hero_top';
    line2 = fmt(t(key), {
      artist: artistLink, n: topN.toLocaleString(), songs: b(newSongs.toLocaleString()),
      artists: b(cur.artists.size.toLocaleString()),
    });
  }

  // ── The four tiles ──
  const pv = k => prev ? prev[k] : null;
  // Best day as "345 / best day · Jun 22" (no year, so the tile keeps two
  // small stats like the others and the numbers stay in line)
  const locale = currentLang === 'en' ? 'en-US' : currentLang;
  const bestDayTxt = bestDay ? new Date(bestDay + 'T12:00:00').toLocaleDateString(locale, { day: 'numeric', month: 'short' }) : '';
  const playsSub = _sxSub(Math.round(cur.plays / days).toLocaleString(), t('hero_plays_per_day')) +
    (bestDay ? _sxSub(bestN.toLocaleString(), t('stat_best_day_short') + ' · ' + bestDayTxt) : '');
  const songPct = cur.songs.size ? Math.round(newSongs / cur.songs.size * 100) : 0;
  const tiles =
    _sxTile('plays', 'stat_total_plays', cur.plays, pv('plays'), cur.trend.plays, playsSub, 'plays') +
    _sxTile('songs', 'stat_unique_songs', cur.songs.size, prev ? prev.songs.size : null, cur.trend.songs,
      _sxSub('+' + newSongs.toLocaleString(), t('stat_sub_new_songs')) + _sxSub(songPct + '%', t('stat_sub_of_total')), 'songs') +
    _sxTile('artists', 'stat_artists', cur.artists.size, prev ? prev.artists.size : null, cur.trend.artists,
      _sxSub('+' + newArtists.toLocaleString(), t('stat_sub_new_artists')), 'artists') +
    _sxTile('albums', 'stat_albums', cur.albums.size, prev ? prev.albums.size : null, cur.trend.albums,
      _sxSub('+' + newAlbums.toLocaleString(), t('stat_sub_new_albums')), 'albums');

  box.innerHTML = `<div class="sx-hero">
      <div class="sx-hero-top">
        <p class="sx-hero-line">${line}${line2 ? ' ' + line2 : ''}</p>
        <button type="button" class="dc-btn dc-btn-normal dc-btn-sm sx-hero-share" onclick="sxShareOverview(this)">${esc(t('sx_share'))}</button>
      </div>
      <div class="stats-strip sx-tiles">${tiles}</div>
    </div>
    ${typeof holStatsTileHtml === 'function' ? holStatsTileHtml() : '' /* Holiday season tile, Nov 15 – Jan 6 (holiday.js) */}
    <div class="sx-ov-grid">
      <section class="dc-card sx-ov-card sx-top5" id="sxTop5"></section>
      <div class="sx-ov-pair${prev ? '' : ' is-single'}">
        <section class="dc-card sx-ov-card sx-sotp" id="sxSotp"></section>
        ${prev ? '<section class="dc-card sx-ov-card sx-movers" id="sxMovers"></section>' : ''}
      </div>
      <div class="sx-ov-pair sx-ov-pair-fun">
        <section class="dc-card sx-ov-card sx-persona" id="sxPersona"></section>
        <section class="dc-card sx-ov-card sx-facts" id="sxFacts"></section>
      </div>
      <div class="sx-ov-pair sx-ov-pair-cal">
        <section class="dc-card sx-ov-card sx-cal" id="sxCal"></section>
        <section class="dc-card sx-ov-card sx-otd" id="sxOtd"></section>
      </div>
      <section class="dc-card sx-ov-card sx-shares" id="sxSplit"></section>
    </div>`;
  animateStatStrip(box, 900);
  // Kept for the cards below the hero, so their switches don't scan again
  _sxOv = { cur, prev, fromTs, toTs, newSongs, days };
  sxPaintTop5();
  sxPaintSotp();
  sxPaintMovers();
  sxPaintFun();
  sxPaintCal();
  sxPaintOtd();
  sxPaintSplit();
}

// ── Tile links and Share (phase 16 step 6) ────────────────────────────────
/* Each tile leads to its longer view: Total Plays to the Charts tab (play
   volume), Unique Songs to the discoveries in Story, Artists and Albums to
   Compare, filled with the range's top 3. */
function sxGoFromTile(go) {
  if (go === 'artists' || go === 'albums') {
    sxCmp.type = go;
    if (sxCmp.mode === 'race') sxCmp.mode = 'cum';
    sxCmp.picks[go] = _sxCmpTop(go, 3);
    _sxCmpSave();
  }
  setStatsTab(go === 'plays' ? 'charts' : go === 'songs' ? 'story' : 'compare');
  // The tab is drawn by now; bring its card into view under the sticky bars
  setTimeout(() => {
    const el = go === 'songs' ? document.querySelector('#sxStory .sx-disc-card') : document.querySelector('.stats-tabs');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: go === 'songs' ? 'center' : 'start' });
  }, 60);
}

/* Share: the sentence and the four tiles as a 1080×1350 picture in the
   page's theme colours (each tile's number keeps its colour, read from the
   page). Shared through the phone's share sheet where there is one, else
   downloaded. Drawn on a canvas like the Games' score card. */
function _sxWrap(x, text, maxW) {
  const words = text.split(/\s+/), lines = [];
  let line = '';
  for (const w of words) {
    const tryL = line ? line + ' ' + w : w;
    if (x.measureText(tryL).width > maxW && line) { lines.push(line); line = w; } else line = tryL;
  }
  if (line) lines.push(line);
  return lines;
}
function _sxRound(x, X, Y, w, h, r) {
  x.beginPath();
  if (x.roundRect) x.roundRect(X, Y, w, h, r); else x.rect(X, Y, w, h);
}
async function sxShareOverview(btn) {
  const hero = document.querySelector('#sxOverview .sx-hero');
  if (!hero || !_sxOv) return;
  const gc = getGraphColors(), W = 1080, H = 1350;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, mixHex(gc.accent, gc.bg, 0.28)); g.addColorStop(0.5, gc.bg); g.addColorStop(1, gc.bg);
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  try { await document.fonts.load('800 96px "Bricolage Grotesque"'); await document.fonts.load('600 40px "IBM Plex Sans"'); } catch (e) { }
  const disp = '"Bricolage Grotesque", sans-serif', body = '"IBM Plex Sans", sans-serif';
  // The dates of the range
  x.fillStyle = gc.accent; x.font = `600 34px ${body}`;
  const P = graphRange.preset;
  const from = P === 'all' ? new Date(graphRangeDates().from + 'T00:00:00').getTime() : _sxOv.fromTs;
  x.fillText((_sxDate(from) + ' – ' + _sxDate(_sxOv.toTs)).toUpperCase(), 80, 130);
  // The sentence, shrunk until it fits in six lines
  const text = hero.querySelector('.sx-hero-line').textContent.replace(/\s+/g, ' ').trim();
  let size = 52, lines;
  do { x.font = `700 ${size}px ${disp}`; lines = _sxWrap(x, text, W - 160); size -= 4; } while (lines.length > 6 && size > 30);
  x.fillStyle = gc.text;
  const lh = (size + 4) * 1.3;
  lines.forEach((l, i) => x.fillText(l, 80, 220 + i * lh));
  // The four tiles, 2 × 2
  const tiles = [...hero.querySelectorAll('.sx-tile')].map(tl => {
    const v = tl.querySelector('.stat-val');
    const d = tl.querySelector('.stat-delta');
    return {
      label: tl.querySelector('.stat-label').textContent.trim(),
      val: Number(v.dataset.val || 0).toLocaleString(), color: getComputedStyle(v).color,
      delta: d ? d.textContent.trim() : '', up: d && d.classList.contains('up'), down: d && d.classList.contains('down'),
      vs: (tl.querySelector('.sx-vsprev') || {}).textContent || '',
    };
  });
  const top = 220 + lines.length * lh + 50, gap = 30, tw = (W - 160 - gap) / 2, th = 250;
  tiles.forEach((tl, i) => {
    const X = 80 + (i % 2) * (tw + gap), Y = top + Math.floor(i / 2) * (th + gap);
    _sxRound(x, X, Y, tw, th, 28);
    // mixHex(a, b, w) leans to a by w: a light wash of the text colour
    x.fillStyle = mixHex(gc.text, gc.bg, 0.06); x.fill();
    x.strokeStyle = mixHex(gc.text, gc.bg, 0.16); x.lineWidth = 2; x.stroke();
    x.textAlign = 'center';
    x.fillStyle = gc.text3; x.font = `600 32px ${body}`;
    x.fillText(tl.label, X + tw / 2, Y + 62);
    x.fillStyle = tl.color; x.font = `800 104px ${disp}`;
    x.fillText(tl.val, X + tw / 2, Y + 162);
    if (tl.delta) {
      x.font = `600 30px ${body}`;
      x.fillStyle = tl.up ? gc.green || '#22c55e' : tl.down ? gc.rose || '#f43f5e' : gc.text3;
      x.fillText(tl.delta + (tl.vs ? '  ' : ''), X + tw / 2 - (tl.vs ? x.measureText(tl.vs).width / 2 : 0), Y + 214);
      if (tl.vs) { x.fillStyle = gc.text3; x.fillText(tl.vs, X + tw / 2 + x.measureText(tl.delta + '  ').width / 2, Y + 214); }
    }
    x.textAlign = 'left';
  });
  x.textAlign = 'center';
  // the full name with the logo (dcDrawBrand in logo.js)
  dcDrawBrand(x, W / 2, H - 70, _sxBrandOpts(gc, 50));
  const blob = await new Promise(r => c.toBlob(r, 'image/png'));
  if (!blob) return;
  const name = 'dankcharts-stats.png';
  const file = new File([blob], name, { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
  }
  const a = document.createElement('a');
  a.download = name; a.href = URL.createObjectURL(blob); a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  if (btn) { const o = btn.textContent; btn.textContent = '✓ ' + t('sx_game_saved'); setTimeout(() => { btn.textContent = o; }, 2000); }
}

// ── Your top 5 (phase 16 step 1) ──────────────────────────────────────────
/* The range's five most played songs, artists or albums. The #1 is big:
   its picture, plays, share of all plays, the lead over #2 and a ▶ sample
   (the charts' own .ea-sample, so it plays through the same store lookup
   and never touches YouTube). #2–5 are rows with a bar against the #1.
   Every entry carries the charts' data-ea-* attributes, so right-click (a
   hold on touch) opens the same action menu as on a chart. */

let _sxOv = null;
let sxTop5Type = localStorage.getItem('dc_sxTop5') || 'songs';
let _sxTop5N = 0;

// The top 5 of a type as { key, n, title, artist, album }
function _sxTop5List(type) {
  const c = _sxOv.cur, out = [];
  if (type === 'artists') c.artistPlays.forEach((n, a) => out.push({ key: a, n, title: a, artist: a, album: '' }));
  else (type === 'songs' ? c.songPlays : c.albumPlays).forEach((o, k) => out.push({
    key: k, n: o.n, title: type === 'songs' ? o.p.title : o.p.album,
    // An album is credited to its album artist (the second half of its key)
    artist: type === 'songs' ? o.p.artist : k.split('|||')[1] || o.p.artist, album: o.p.album,
  }));
  return out.sort((a, b) => b.n - a.n || a.title.localeCompare(b.title)).slice(0, 5);
}

// The labelled ▶ sample button (Top 5, Song of the period, the look-inside
// box). A round disc with the icon, the words, and while it plays a small
// moving equalizer; loading spins a ring round the disc. app.js
// (_eaPaintSamples) sets is-on / is-loading / is-miss and the tooltip.
function _sxSampleBtn() {
  const lbl = t('sx_top5_sample');
  return `<button type="button" class="ea-sample sx-t5-play" title="${esc(lbl)}" aria-label="${esc(lbl)}">` +
    `<span class="sx-play-disc"><svg viewBox="0 0 24 24" aria-hidden="true"><path class="ea-ic-play" d="M8 5v14l11-7z"/><path class="ea-ic-stop" d="M7 7h10v10H7z"/></svg></span>` +
    `<span class="sx-t5-play-go">${esc(lbl)}</span><span class="sx-t5-play-stop">${esc(t('sx_top5_stop'))}</span>` +
    `<span class="sx-play-eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span></button>`;
}

// What opens an entry's details window
function _sxOpenJs(type, e) {
  const fn = type === 'songs' ? 'openSongModal' : type === 'albums' ? 'openAlbumModal' : 'openArtistModal';
  return `${fn}(${esc(JSON.stringify(e.key))})`;
}

// The data-ea-* attributes for an entry (▶ and the action menu read them)
function _sxEa(type, e, imgId) {
  return type === 'artists'
    ? _eaAttrs('artists', { artist: e.title, key: e.key, imgId })
    : _eaAttrs(type, { title: type === 'songs' ? e.title : '', artist: e.artist, album: e.album, key: e.key, imgId });
}

// A picture slot, filled once the HTML is on the page
function _sxTop5Art(type, e, cls) {
  const id = 'sx-t5-' + (++_sxTop5N);
  return { id, html: `<span class="sx-t5-art${cls ? ' ' + cls : ''}${type === 'artists' ? ' is-round' : ''}" id="${id}"><span class="thumb-initials">${esc(initials(e.title))}</span></span>` };
}
function _sxTop5Load(type, e, id) {
  const el = document.getElementById(id);
  if (!el) return;
  const low = s => (s || '').toLowerCase();
  if (type === 'artists') fetchAndInjectImage(el, { imgId: id, name: e.title, prefKey: 'artist:' + low(e.title) }, 'artist');
  else if (type === 'songs') fetchAndInjectImage(el, { imgId: id, name: e.title, title: e.title, artist: e.artist, album: e.album || '', prefKey: 'song:' + low(e.artist) + '|||' + low(e.title) }, 'song');
  else fetchAndInjectImage(el, { imgId: id, name: e.album, title: e.album, artist: e.artist, album: e.album, prefKey: 'album:' + low(e.artist) + '|||' + low(e.album) }, 'album');
}

function sxPaintTop5() {
  const box = document.getElementById('sxTop5');
  if (!box || !_sxOv) return;
  const type = sxTop5Type;
  const list = _sxTop5List(type);
  const seg = ['songs', 'artists', 'albums'].map(k =>
    `<button type="button" data-t5="${k}" aria-pressed="${k === type}">${esc(t('sx_cmp_type_' + k))}</button>`).join('');
  const head = `<div class="sx-ov-head"><div><h3 class="graph-card-title">${esc(t('sx_top5_title'))}</h3>` +
    `<div class="graph-card-sub">${esc(t('sx_top5_sub'))}</div></div>` +
    `<div class="dc-seg" role="group" aria-label="${esc(t('sx_top5_title'))}">${seg}</div></div>`;
  if (!list.length) { box.innerHTML = head; return; }

  const arts = [];
  const lead = list[0], total = _sxOv.cur.plays || 1;
  const la = _sxTop5Art(type, lead, 'is-lead');
  arts.push([lead, la.id]);
  const pct = Math.round(lead.n / total * 1000) / 10;
  const ahead = list[1] ? lead.n - list[1].n : 0;
  const leadHtml = `<div class="sx-t5-lead"${_sxEa(type, lead, la.id)}>
      <button type="button" class="sx-t5-lead-art" onclick="${_sxOpenJs(type, lead)}" aria-label="${esc(lead.title)}">${la.html}<span class="sx-t5-rank">1</span></button>
      <div class="sx-t5-lead-info">
        <span class="sx-t5-kicker">${esc(t('sx_top5_lead_' + type))}</span>
        <button type="button" class="sx-t5-name" onclick="${_sxOpenJs(type, lead)}">${esc(lead.title)}</button>
        ${type !== 'artists' ? `<span class="sx-t5-by">${esc(lead.artist)}</span>` : ''}
        <div class="sx-t5-nums"><b>${esc(t('sx_top5_plays').replace('{n}', lead.n.toLocaleString()))}</b>
          <span>${esc(t('sx_top5_share').replace('{pct}', pct.toLocaleString()))}</span>
          ${ahead > 0 ? `<span>${esc(t('sx_top5_ahead').replace('{n}', ahead.toLocaleString()))}</span>` : ''}</div>
        ${_sxSampleBtn()}
      </div>
    </div>`;

  // #2–5: a bar against the #1, so the gaps read at a glance
  const rows = list.slice(1).map((e, i) => {
    const a = _sxTop5Art(type, e);
    arts.push([e, a.id]);
    const w = Math.max(4, Math.round(e.n / lead.n * 100));
    return `<li class="sx-t5-row"${_sxEa(type, e, a.id)}>
        <button type="button" class="sx-t5-row-btn" onclick="${_sxOpenJs(type, e)}">
          <span class="sx-t5-n">${i + 2}</span>${a.html}
          <span class="sx-t5-txt"><b>${esc(e.title)}</b>${type !== 'artists' ? `<span>${esc(e.artist)}</span>` : ''}
            <span class="sx-t5-bar" aria-hidden="true"><i style="width:${w}%"></i></span></span>
          <span class="sx-t5-v">${e.n.toLocaleString()}</span>
        </button>${_eaSampleBtn()}
      </li>`;
  }).join('');

  box.innerHTML = head + `<div class="sx-t5-body">${leadHtml}${rows ? `<ol class="sx-t5-rows">${rows}</ol>` : ''}</div>`;
  arts.forEach(([e, id]) => _sxTop5Load(type, e, id));
  if (typeof _eaPaintSamples === 'function') _eaPaintSamples();   // a sample already playing shows as on
}

// ── Song of the period (phase 16 step 2) ──────────────────────────────────
/* The range's #1 song with its own small story: a bar for each day (week,
   month on long ranges) of the range, how many of the days it was played,
   its best day, its longest run of days in a row, when you first heard it
   and its plays all time. One pass over the plays, for that song only. */

// "Oct 12" in the page language
function _sxDayMon(ts) {
  return _sxFmt('dm', { day: 'numeric', month: 'short' }).format(ts);
}

function sxPaintSotp() {
  const box = document.getElementById('sxSotp');
  if (!box || !_sxOv) return;
  const { fromTs, toTs } = _sxOv;
  const top = _sxTop5List('songs')[0];
  const P = graphRange.preset;
  const span = P === 'all' ? t('sx_sotp_span_all') : P === 'custom'
    ? t('sx_span_custom').replace('{from}', _sxDate(fromTs)).replace('{to}', _sxDate(toTs))
    : t('sx_span_' + P);
  const head = `<div class="sx-ov-head"><div><h3 class="graph-card-title">${esc(t('sx_sotp_title'))}</h3>` +
    `<div class="graph-card-sub">${esc(t('sx_sotp_sub').replace('{span}', span))}</div></div></div>`;
  if (!top) { box.innerHTML = head; return; }

  // The bars and the day count start when you found the song, if that was
  // inside the range (else a new song sits at the far end of empty bars)
  const firstMap = firstSeenMaps && firstSeenMaps.songFirst;
  const first = firstMap && firstMap[top.key];
  const rangeFrom = P === 'all' ? new Date(graphRangeDates().from + 'T00:00:00').getTime() : fromTs;
  const startTs = first ? Math.max(rangeFrom, new Date(localDateStr(first) + 'T00:00:00').getTime()) : rangeFrom;
  // Buckets like the tiles' trend lines: days, weeks up to ~3 years, months
  const rangeMs = toTs - startTs;
  const bucketMs = rangeMs <= 62 * _SX_DAY ? _SX_DAY : rangeMs <= 3.2 * 365 * _SX_DAY ? 7 * _SX_DAY : 30.44 * _SX_DAY;
  const nB = Math.max(1, Math.ceil(rangeMs / bucketMs));
  const bars = new Array(nB).fill(0);
  const dayN = new Map();
  const dayKey = _sxDayKeyer();
  let total = 0;
  for (const p of allPlays) {
    if (songKey(p) !== top.key) continue;
    total++;
    const d = tzDateOf(p), ts = d.getTime();
    if (ts < startTs || ts > toTs) continue;
    bars[Math.min(nB - 1, Math.floor((ts - startTs) / bucketMs))]++;
    const dk = dayKey(d);
    dayN.set(dk, (dayN.get(dk) || 0) + 1);
  }
  // Best day and the longest run of days in a row
  let bestD = null, bestN = 0;
  dayN.forEach((n, d) => { if (n > bestN) { bestN = n; bestD = d; } });
  const dayKeys = [...dayN.keys()].sort();
  let run = 0, best = 0, last = null;
  for (const k of dayKeys) {
    const ts = new Date(k + 'T12:00:00').getTime();
    run = last !== null && Math.round((ts - last) / _SX_DAY) === 1 ? run + 1 : 1;
    if (run > best) best = run;
    last = ts;
  }
  // The days it could have been played: the range, from when you found it
  const rangeDays = Math.max(1, Math.round((toTs - startTs) / _SX_DAY));

  const art = _sxTop5Art('songs', top, 'is-lead');
  const max = Math.max(...bars, 1), w = 100 / nB;
  const per = bucketMs === _SX_DAY ? 'day' : bucketMs === 7 * _SX_DAY ? 'week' : 'month';
  const svg = `<svg class="sx-sotp-bars" viewBox="0 0 100 40" preserveAspectRatio="none" role="img" aria-label="${esc(t('sx_sotp_bars_' + per))}">` +
    bars.map((v, i) => {
      const h = v ? Math.max(1.5, v / max * 38) : 0;
      const tip = `${_sxDayMon(startTs + i * bucketMs)}: ${t('sx_top5_plays').replace('{n}', v.toLocaleString())}`;
      return `<rect x="${(i * w + w * 0.12).toFixed(2)}" y="${(40 - h).toFixed(2)}" width="${(w * 0.76).toFixed(2)}" height="${h.toFixed(2)}"${v === max ? ' class="is-peak"' : ''}><title>${esc(tip)}</title></rect>`;
    }).join('') + `</svg>`;

  const chip = (v, l) => `<div class="sx-sotp-chip"><b>${v}</b><span>${esc(l)}</span></div>`;
  const chips =
    chip(top.n.toLocaleString(), t('sx_sotp_plays')) +
    chip(`${dayN.size.toLocaleString()}<small>/${rangeDays.toLocaleString()}</small>`, t('sx_sotp_days')) +
    (bestD ? chip(bestN.toLocaleString(), t('sx_sotp_best').replace('{date}', _sxDayMon(new Date(bestD + 'T12:00:00').getTime()))) : '') +
    (best > 1 ? chip(best.toLocaleString(), t('sx_sotp_run')) : '');
  const foot = [first ? t('sx_sotp_first').replace('{date}', _sxDate(first.getTime())) : '',
    t('sx_sotp_total').replace('{n}', total.toLocaleString())].filter(Boolean).join(' · ');

  box.innerHTML = head + `<div class="sx-sotp-body"${_sxEa('songs', top, art.id)}>
      <button type="button" class="sx-t5-lead-art sx-sotp-art" onclick="${_sxOpenJs('songs', top)}" aria-label="${esc(top.title)}">${art.html}</button>
      <div class="sx-sotp-info">
        <button type="button" class="sx-t5-name" onclick="${_sxOpenJs('songs', top)}">${esc(top.title)}</button>
        <span class="sx-t5-by">${esc(top.artist)}</span>
        ${_sxSampleBtn()}
      </div>
    </div>
    <div class="sx-sotp-chips">${chips}</div>
    ${svg}
    <div class="sx-sotp-axis"><span>${esc(_sxDayMon(startTs))}</span><span>${esc(_sxDayMon(toTs))}</span></div>
    <p class="sx-note">${esc(foot)}</p>`;
  _sxTop5Load('songs', top, art.id);
  if (typeof _eaPaintSamples === 'function') _eaPaintSamples();
}

// ── Biggest movers (phase 16 step 2) ──────────────────────────────────────
/* Against the same stretch just before: the three songs (artists, albums)
   whose plays went up the most and the three that went down the most, with
   their rank now and then. Only when there is a stretch before. */

let sxMoversType = localStorage.getItem('dc_sxMovers') || 'songs';

// Plays per key for a type in a tally, and each key's names
function _sxTypeMap(tally, type) {
  const m = new Map();
  if (type === 'artists') tally.artistPlays.forEach((n, a) => m.set(a, { n, title: a, artist: a, album: '' }));
  else (type === 'songs' ? tally.songPlays : tally.albumPlays).forEach((o, k) => m.set(k, {
    n: o.n, title: type === 'songs' ? o.p.title : o.p.album,
    artist: type === 'songs' ? o.p.artist : k.split('|||')[1] || o.p.artist, album: o.p.album,
  }));
  return m;
}
// Rank of each key (1 = most played)
function _sxRanks(m) {
  const r = new Map();
  [...m.entries()].sort((a, b) => b[1].n - a[1].n).forEach(([k], i) => r.set(k, i + 1));
  return r;
}

function sxPaintMovers() {
  const box = document.getElementById('sxMovers');
  if (!box || !_sxOv || !_sxOv.prev) return;
  const type = sxMoversType;
  const cur = _sxTypeMap(_sxOv.cur, type), prev = _sxTypeMap(_sxOv.prev, type);
  const rc = _sxRanks(cur), rp = _sxRanks(prev);
  const all = new Set([...cur.keys(), ...prev.keys()]);
  const moves = [];
  all.forEach(k => {
    const a = cur.get(k), b = prev.get(k);
    const info = a || b;
    moves.push({ key: k, title: info.title, artist: info.artist, album: info.album, n: a ? a.n : 0, d: (a ? a.n : 0) - (b ? b.n : 0), now: rc.get(k), was: rp.get(k) });
  });
  const up = moves.filter(m => m.d > 0).sort((a, b) => b.d - a.d).slice(0, 3);
  const down = moves.filter(m => m.d < 0).sort((a, b) => a.d - b.d).slice(0, 3);

  const seg = ['songs', 'artists', 'albums'].map(k =>
    `<button type="button" data-mv="${k}" aria-pressed="${k === type}">${esc(t('sx_cmp_type_' + k))}</button>`).join('');
  const P = graphRange.preset;
  const head = `<div class="sx-ov-head"><div><h3 class="graph-card-title">${esc(t('sx_mov_title'))}</h3>` +
    `<div class="graph-card-sub">${esc(t('sx_mov_sub').replace('{prev}', t('sx_prev_' + P)))}</div></div>` +
    `<div class="dc-seg" role="group" aria-label="${esc(t('sx_mov_title'))}">${seg}</div></div>`;

  const arts = [];
  const row = m => {
    const a = _sxTop5Art(type, m);
    arts.push([m, a.id]);
    const where = !m.was ? t('sx_mov_new').replace('{now}', m.now)
      : !m.now ? t('sx_mov_gone').replace('{was}', m.was)
      : t('sx_mov_rank').replace('{now}', m.now).replace('{was}', m.was);
    return `<li class="sx-t5-row"${_sxEa(type, m, a.id)}>
        <button type="button" class="sx-t5-row-btn sx-mv-row" onclick="${_sxOpenJs(type, m)}">${a.html}
          <span class="sx-t5-txt"><b>${esc(m.title)}</b>${type !== 'artists' ? `<span>${esc(m.artist)}</span>` : ''}<span class="sx-mv-where">${esc(where)}</span></span>
          <span class="sx-mv-d ${m.d > 0 ? 'is-up' : 'is-down'}">${m.d > 0 ? '▲ +' : '▼ −'}${Math.abs(m.d).toLocaleString()}</span>
        </button>
      </li>`;
  };
  const col = (key, list) => `<div class="sx-mv-col"><h4 class="sx-mv-h ${key === 'up' ? 'is-up' : 'is-down'}">${esc(t('sx_mov_' + key))}</h4>` +
    (list.length ? `<ol class="sx-t5-rows">${list.map(row).join('')}</ol>` : `<p class="sx-note">${esc(t('sx_mov_none'))}</p>`) + `</div>`;
  box.innerHTML = head + `<div class="sx-mv-body">${col('up', up)}${col('down', down)}</div>`;
  arts.forEach(([m, id]) => _sxTop5Load(type, m, id));
}

// ── Fun facts and your listening personality (phase 16 step 3) ────────────
/* One pass over the range's plays for the small things: the longest run of
   one song back to back, plays by hour and weekday, the biggest one-artist
   day, the days each artist was played. From those, a pool of short facts
   (four shown, Shuffle shows the next four) and a playful label for how you
   listened, picked by how far each trait is past its line. */

function _sxFunData() {
  if (_sxOv.fun) return _sxOv.fun;
  const { fromTs, toTs, cur } = _sxOv;
  const hours = new Array(24).fill(0), wdays = new Array(7).fill(0);
  // Each day's plays per artist, closed when the day changes: it adds to
  // each artist's count of days and may be the biggest one-artist day
  const artistDays = new Map();
  let day = null, dayMap = new Map(), activeDays = 0, binge = null, bingeN = 0;
  const closeDay = () => {
    if (day === null) return;
    activeDays++;
    dayMap.forEach((n, a) => {
      artistDays.set(a, (artistDays.get(a) || 0) + 1);
      if (n > bingeN) { bingeN = n; binge = [day, a]; }
    });
    dayMap = new Map();
  };
  const dayKey = _sxDayKeyer();
  let run = 0, runKey = null, bestRun = 0, bestRunP = null, firstP = null;
  // allPlays is newest first: the last play seen in range is the first played
  for (const p of allPlays) {
    const d = tzDateOf(p), ts = d.getTime();
    if (ts < fromTs || ts > toTs) { runKey = null; continue; }
    firstP = p;
    const sk = songKey(p);
    run = sk === runKey ? run + 1 : 1;
    runKey = sk;
    if (run > bestRun) { bestRun = run; bestRunP = p; }
    hours[d.getHours()]++;
    wdays[d.getDay()]++;
    const dk = dayKey(d);
    if (dk !== day) { closeDay(); day = dk; }
    for (const a of p.artists) dayMap.set(a, (dayMap.get(a) || 0) + 1);
  }
  closeDay();
  let loyal = null, loyalN = 0;
  artistDays.forEach((n, a) => { if (n > loyalN) { loyalN = n; loyal = a; } });
  let once = 0;
  cur.songPlays.forEach(o => { if (o.n === 1) once++; });
  const artistsSorted = [...cur.artistPlays.entries()].sort((a, b) => b[1] - a[1]);
  return _sxOv.fun = { hours, wdays, bestRun, bestRunP, firstP, binge, bingeN, loyal, loyalN, once, artistsSorted, activeDays };
}

const _sxPct = (n, of) => of ? Math.round(n / of * 100) : 0;

// ── Your listening personality ──
/* Each trait has a score: how far past its line the range is (1 = just on
   it). The highest wins; under every line it's The All-Rounder. Runner-ups
   past their line show as small "also" tags. */
function _sxPersonas() {
  const c = _sxOv.cur, f = _sxFunData(), plays = c.plays || 1;
  const top10 = f.artistsSorted.slice(0, 10).reduce((n, [, v]) => n + v, 0);
  const night = [22, 23, 0, 1, 2, 3].reduce((n, h) => n + f.hours[h], 0);
  const early = [5, 6, 7, 8].reduce((n, h) => n + f.hours[h], 0);
  const weekend = f.wdays[0] + f.wdays[6];
  const perDay = c.plays / Math.max(1, f.activeDays);
  const newShare = c.songs.size ? (_sxOv.newSongs || 0) / c.songs.size : 0;
  const topShare = f.artistsSorted.length ? f.artistsSorted[0][1] / plays : 0;
  const perSong = c.songs.size ? c.plays / c.songs.size : 0;
  const pct = v => Math.round(v * 100);
  const list = [
    { id: 'night', emoji: '🦉', score: night / plays / 0.30, why: { pct: pct(night / plays) } },
    { id: 'early', emoji: '🌅', score: early / plays / 0.18, why: { pct: pct(early / plays) } },
    // On All every song was new once, so being an explorer can't be told there
    { id: 'explorer', emoji: '🧭', score: graphRange.preset === 'all' ? 0 : newShare / 0.40, why: { pct: pct(newShare) } },
    { id: 'loyal', emoji: '💍', score: top10 / plays / 0.55, why: { pct: pct(top10 / plays) } },
    { id: 'superfan', emoji: '👑', score: topShare / 0.15, why: { pct: pct(topShare), artist: f.artistsSorted.length ? f.artistsSorted[0][0] : '' } },
    { id: 'repeat', emoji: '🔁', score: perSong / 8, why: { n: perSong.toFixed(1) } },
    { id: 'weekend', emoji: '🎉', score: weekend / plays / 0.36, why: { pct: pct(weekend / plays) } },
    { id: 'marathon', emoji: '🏃', score: perDay / 140, why: { n: Math.round(perDay) } },
    { id: 'wander', emoji: '🎲', score: topShare ? 0.025 / topShare : 0, why: { pct: Math.round(topShare * 1000) / 10 } },
  ].filter(x => x.score >= 1).sort((a, b) => b.score - a.score);
  return list.length ? list : [{ id: 'allround', emoji: '🎚️', score: 1, why: {} }];
}

function sxPaintFun() {
  const pBox = document.getElementById('sxPersona'), fBox = document.getElementById('sxFacts');
  if (!pBox || !fBox || !_sxOv || !_sxOv.cur.plays) return;
  const fill = (s, o) => s.replace(/\{(\w+)\}/g, (m, k) => o[k] !== undefined ? o[k] : m);
  const list = _sxPersonas(), main = list[0];
  const also = list.slice(1, 4).map(x => `<span class="sx-persona-tag">${x.emoji} ${esc(t('sx_pers_' + x.id))}</span>`).join('');
  pBox.innerHTML = `<div class="sx-ov-head"><div><h3 class="graph-card-title">${esc(t('sx_pers_title'))}</h3>` +
    `<div class="graph-card-sub">${esc(t('sx_pers_sub'))}</div></div></div>
    <div class="sx-persona-body">
      <span class="sx-persona-emoji" aria-hidden="true">${main.emoji}</span>
      <div class="sx-persona-name">${esc(t('sx_pers_' + main.id))}</div>
      <p class="sx-persona-why">${esc(fill(t('sx_pers_' + main.id + '_why'), main.why))}</p>
      ${also ? `<div class="sx-persona-also"><span>${esc(t('sx_pers_also'))}</span>${also}</div>` : ''}
    </div>`;
  _sxFacts = _sxFactPool();
  _sxFactAt = 0;
  _sxPaintFacts();
}

// ── Fun facts ──
let _sxFacts = [], _sxFactAt = 0;

function _sxFactPool() {
  const c = _sxOv.cur, f = _sxFunData(), plays = c.plays || 1;
  const out = [];
  const fact = (emoji, big, small) => out.push({ emoji, big, small });
  const n = v => v.toLocaleString();
  if (f.bestRun >= 3 && f.bestRunP)
    fact('🔁', t('sx_fact_run_big').replace('{n}', f.bestRun), t('sx_fact_run').replace('{song}', f.bestRunP.title).replace('{artist}', f.bestRunP.artist));
  const hr = f.hours.indexOf(Math.max(...f.hours));
  fact('🕙', _sxHourLabel(hr), t('sx_fact_hour').replace('{pct}', _sxPct(f.hours[hr], plays)));
  const wd = f.wdays.indexOf(Math.max(...f.wdays));
  fact('📅', _sxDayLabel(wd, true), t('sx_fact_wday').replace('{pct}', _sxPct(f.wdays[wd], plays)));
  const A = f.artistsSorted;
  if (A.length >= 4 && A[0][1] > A[1][1] + A[2][1] + A[3][1])
    fact('👑', A[0][0], t('sx_fact_top3'));
  else if (A.length)
    fact('👑', _sxPct(A[0][1], plays) + '%', t('sx_fact_topshare').replace('{artist}', A[0][0]));
  if (f.binge && f.bingeN >= 5)
    fact('🎧', t('sx_top5_plays').replace('{n}', n(f.bingeN)), t('sx_fact_binge').replace('{artist}', f.binge[1]).replace('{date}', _sxDate(new Date(f.binge[0] + 'T12:00:00').getTime())));
  if (f.loyal && f.activeDays > 2)
    fact('📆', `${n(f.loyalN)}/${n(f.activeDays)}`, t('sx_fact_loyal').replace('{artist}', f.loyal));
  if (f.once)
    fact('🎯', n(f.once), t('sx_fact_once').replace('{pct}', _sxPct(f.once, c.songs.size)));
  const night = [0, 1, 2, 3, 4].reduce((s, h) => s + f.hours[h], 0);
  if (night)
    fact('🌙', _sxPct(night, plays) + '%', t('sx_fact_night'));
  if (f.firstP)
    fact('🏁', f.firstP.title, t('sx_fact_first').replace('{artist}', f.firstP.artist));
  return out;
}

function _sxPaintFacts() {
  const box = document.getElementById('sxFacts');
  if (!box) return;
  const show = [];
  for (let i = 0; i < Math.min(4, _sxFacts.length); i++) show.push(_sxFacts[(_sxFactAt + i) % _sxFacts.length]);
  const more = _sxFacts.length > 4;
  box.innerHTML = `<div class="sx-ov-head"><div><h3 class="graph-card-title">${esc(t('sx_fact_title'))}</h3>` +
    `<div class="graph-card-sub">${esc(t('sx_fact_sub'))}</div></div>` +
    (more ? `<button type="button" class="dc-btn dc-btn-normal dc-btn-sm sx-fact-shuffle" id="sxFactShuffle">🔀 ${esc(t('sx_fact_shuffle'))}</button>` : '') + `</div>
    <ul class="sx-fact-list">${show.map(x => `<li class="sx-fact"><span class="sx-fact-emoji" aria-hidden="true">${x.emoji}</span>` +
      `<span class="sx-fact-txt"><b>${esc(x.big)}</b><span>${esc(x.small)}</span></span></li>`).join('')}</ul>`;
}

// Shuffle: the next four facts of the pool
document.addEventListener('click', e => {
  if (!e.target.closest('#sxFactShuffle')) return;
  _sxFactAt = (_sxFactAt + 4) % Math.max(1, _sxFacts.length);
  _sxPaintFacts();
  document.getElementById('sxFactShuffle')?.focus();
});

// ── Calendar strip (phase 16 step 4) ──────────────────────────────────────
/* A square for each day of the range, coloured by plays (four steps, from
   the range's own quartiles). Up to six weeks it is a month-style calendar
   with the day numbers; longer ranges show their last 53 weeks as a strip
   of week columns (the full heatmap is in Charts). A click opens the day. */

function _sxCalLevel(n, q) { return !n ? 0 : n <= q[0] ? 1 : n <= q[1] ? 2 : n <= q[2] ? 3 : 4; }

function sxPaintCal() {
  const box = document.getElementById('sxCal');
  if (!box || !_sxOv) return;
  const { cur, toTs } = _sxOv;
  const P = graphRange.preset;
  const fromTs = P === 'all' ? new Date(graphRangeDates().from + 'T00:00:00').getTime() : _sxOv.fromTs;
  const vals = [...cur.dayPlays.values()].sort((a, b) => a - b);
  const q = [0.25, 0.5, 0.75].map(f => vals[Math.floor(f * (vals.length - 1))] || 0);
  const fromD = new Date(fromTs), toD = new Date(toTs);
  fromD.setHours(0, 0, 0, 0); toD.setHours(0, 0, 0, 0);
  const short = (toD - fromD) / _SX_DAY < 42;
  // The first cell: the week start on or before the first day shown
  let first = short ? new Date(fromD) : new Date(toD.getFullYear(), toD.getMonth(), toD.getDate() - 52 * 7);
  if (first < fromD) first = new Date(fromD);
  const lead = (first.getDay() - weekStartDay + 7) % 7;
  const start = new Date(first.getFullYear(), first.getMonth(), first.getDate() - lead);
  const cells = [];
  let shown = 0, played = 0;
  for (let d = new Date(start); d <= toD; d.setDate(d.getDate() + 1)) {
    if (d < first) { cells.push('<span class="sx-cal-d is-out"></span>'); continue; }
    const k = localDateStr(d), n = cur.dayPlays.get(k) || 0;
    shown++; if (n) played++;
    const tip = `${_sxDate(d.getTime())}: ${t('sx_top5_plays').replace('{n}', n.toLocaleString())}`;
    cells.push(`<button type="button" class="sx-cal-d l${_sxCalLevel(n, q)}" title="${esc(tip)}" aria-label="${esc(tip)}" ` +
      `onclick="navigateToRecPeriod('day', '${k}')">${short ? d.getDate() : ''}</button>`);
  }
  const weeks = Math.ceil(cells.length / 7);
  const wdHead = short ? `<div class="sx-cal-wd">${[0, 1, 2, 3, 4, 5, 6].map(i => `<span>${esc(_sxDayLabel((weekStartDay + i) % 7, false))}</span>`).join('')}</div>` : '';
  const legend = `<div class="sx-cal-legend"><span>${esc(t('sx_cal_less'))}</span>${[0, 1, 2, 3, 4].map(l => `<i class="l${l}"></i>`).join('')}<span>${esc(t('sx_cal_more'))}</span></div>`;
  const note = t('sx_cal_note').replace('{n}', played.toLocaleString()).replace('{of}', shown.toLocaleString());
  box.innerHTML = `<div class="sx-ov-head"><div><h3 class="graph-card-title">${esc(t('sx_cal_title'))}</h3>` +
    `<div class="graph-card-sub">${esc(t(short ? 'sx_cal_sub' : 'sx_cal_sub_long'))}</div></div></div>` +
    wdHead +
    `<div class="sx-cal-grid ${short ? 'is-short' : 'is-long'}" style="--weeks:${weeks}">${cells.join('')}</div>` +
    (short ? '' : `<div class="sx-sotp-axis"><span>${esc(_sxDayMon(first.getTime()))}</span><span>${esc(_sxDayMon(toTs))}</span></div>`) +
    `<div class="sx-cal-foot"><p class="sx-note">${esc(note)}</p>${legend}</div>` +
    (short ? '' : `<button type="button" class="sx-link sx-cal-more" onclick="setStatsTab('charts')">${esc(t('sx_cal_heatmap'))}</button>`);
}

// ── On this day (phase 16 step 4) ─────────────────────────────────────────
/* Today's date in past years (up to 10 back, the 3 most recent with plays):
   that day's most played song, with its picture, and the day's plays. It
   doesn't follow the range: it is about today. A click opens the day. */
function sxPaintOtd() {
  const box = document.getElementById('sxOtd');
  if (!box) return;
  const now = tzNow();
  const want = new Map();
  for (let y = 1; y <= 10; y++) {
    const d = new Date(now.getFullYear() - y, now.getMonth(), now.getDate());
    if (d.getMonth() !== now.getMonth()) continue;   // 29 Feb in a year without one
    const to = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1).getTime();
    want.set(localDateStr(d), { y, songs: new Map(), n: 0, from: d.getTime(), to });
  }
  const days = [...want.values()];
  const lo = Math.min(...days.map(w => w.from)), hi = Math.max(...days.map(w => w.to));
  for (const p of allPlays) {
    const ts = tzMsOf(p);
    if (ts < lo || ts >= hi) continue;
    const w = days.find(x => ts >= x.from && ts < x.to);
    if (!w) continue;
    w.n++;
    const sk = songKey(p), o = w.songs.get(sk);
    if (o) o.n++; else w.songs.set(sk, { n: 1, p });
  }
  const years = [...want.entries()].filter(([, w]) => w.n).sort((a, b) => a[1].y - b[1].y).slice(0, 3);
  const locale = currentLang === 'en' ? 'en-US' : currentLang;
  const today = now.toLocaleDateString(locale, { day: 'numeric', month: 'long' });
  const head = `<div class="sx-ov-head"><div><h3 class="graph-card-title">${esc(t('sx_otd_title'))}</h3>` +
    `<div class="graph-card-sub">${esc(t('sx_otd_sub').replace('{date}', today))}</div></div></div>`;
  if (!years.length) { box.innerHTML = head + `<p class="sx-note">${esc(t('sx_otd_none'))}</p>`; return; }
  const arts = [];
  const rows = years.map(([k, w]) => {
    let top = null;
    w.songs.forEach((o, sk) => { if (!top || o.n > top.n) top = { key: sk, n: o.n, title: o.p.title, artist: o.p.artist, album: o.p.album }; });
    const a = _sxTop5Art('songs', top);
    arts.push([top, a.id]);
    const ago = t(w.y === 1 ? 'sx_otd_ago1' : 'sx_otd_ago').replace('{n}', w.y);
    return `<li class="sx-otd-row"${_sxEa('songs', top, a.id)}>
        <button type="button" class="sx-otd-btn" onclick="navigateToRecPeriod('day', '${k}')">
          <span class="sx-otd-when"><b>${esc(k.slice(0, 4))}</b><span>${esc(ago)}</span></span>${a.html}
          <span class="sx-t5-txt"><b>${esc(top.title)}</b><span>${esc(top.artist)}</span>
            <span class="sx-mv-where">${esc(t('sx_otd_day').replace('{n}', w.n.toLocaleString()).replace('{s}', top.n.toLocaleString()))}</span></span>
        </button>${_eaSampleBtn()}
      </li>`;
  }).join('');
  box.innerHTML = head + `<ol class="sx-otd-list">${rows}</ol>`;
  arts.forEach(([e, id]) => _sxTop5Load('songs', e, id));
}

// ── Where your plays went (phase 16 step 5) ───────────────────────────────
/* Two bars. The first splits the range's plays by how long you had known
   the song when you played it: new finds (under 30 days), recent
   favourites (under a year) and old favourites (a year or more). That is
   counted per play, so it means the same on All. The second shows how much
   of the range your top 5 artists took, each in its Compare colour, and
   everyone else. */

function _sxBar(segs, total) {
  return `<div class="sx-split-bar" role="img" aria-label="${esc(segs.map(x => `${x.label}: ${_sxPct(x.n, total)}%`).join(', '))}">` +
    segs.filter(x => x.n).map(x => `<i style="flex-grow:${x.n};background:${x.color}" title="${esc(`${x.label}: ${_sxPct(x.n, total)}%`)}"></i>`).join('') + `</div>`;
}
function _sxLegend(segs, total) {
  return `<ul class="sx-split-legend">${segs.filter(x => x.n).map(x => {
    const inner = `<i style="background:${x.color}"></i><span class="sx-split-lbl">${esc(x.label)}</span>` +
      `<b>${_sxPct(x.n, total)}%</b><span class="sx-split-n">${esc(t('sx_top5_plays').replace('{n}', x.n.toLocaleString()))}</span>`;
    return `<li>${x.open ? `<button type="button" class="sx-split-item" onclick="${x.open}">${inner}</button>` : `<span class="sx-split-item">${inner}</span>`}</li>`;
  }).join('')}</ul>`;
}

function sxPaintSplit() {
  const box = document.getElementById('sxSplit');
  if (!box || !_sxOv || !_sxOv.cur.plays) return;
  const { fromTs, toTs, cur } = _sxOv;
  const songFirst = firstSeenMaps ? firstSeenMaps.songFirst : {};
  let fresh = 0, recent = 0, old = 0;
  for (const p of allPlays) {
    const ts = tzMsOf(p);
    if (ts < fromTs || ts > toTs) continue;
    const f = songFirst[songKey(p)];
    const age = f ? ts - f.getTime() : 0;
    if (age < 30 * _SX_DAY) fresh++; else if (age < 365 * _SX_DAY) recent++; else old++;
  }
  const total = fresh + recent + old || 1;
  const age = [
    // The chart colours, so the three stay apart in every theme (accent and
    // gold are near each other in Yellow)
    { label: t('sx_split_new'), n: fresh, color: 'var(--green)' },
    { label: t('sx_split_recent'), n: recent, color: _sxCmpColor(0) },
    { label: t('sx_split_old'), n: old, color: _sxCmpColor(3) },
  ];
  // Top 5 artists against the rest. A play with two artists counts for
  // each, so the shares are of artist credits, not plays.
  const credits = [...cur.artistPlays.values()].reduce((a, b) => a + b, 0) || 1;
  const top = [...cur.artistPlays.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  const rest = credits - top.reduce((a, [, n]) => a + n, 0);
  const art = top.map(([a, n], i) => ({ label: a, n, color: _sxCmpColor(i), open: `openArtistModal(${esc(JSON.stringify(a))})` }));
  art.push({ label: t('sx_split_rest').replace('{n}', Math.max(0, cur.artists.size - top.length).toLocaleString()), n: rest, color: 'color-mix(in srgb, var(--text3) 45%, var(--bg3))' });
  const topPct = _sxPct(credits - rest, credits);

  box.innerHTML = `<div class="sx-ov-head"><div><h3 class="graph-card-title">${esc(t('sx_split_title'))}</h3>` +
    `<div class="graph-card-sub">${esc(t('sx_split_sub'))}</div></div></div>
    <div class="sx-split-row">
      <div class="sx-split-q"><b>${esc(t('sx_split_age_q'))}</b><span>${esc(t('sx_split_age_a').replace('{pct}', _sxPct(old, total)))}</span></div>
      ${_sxBar(age, total)}${_sxLegend(age, total)}
    </div>
    <div class="sx-split-row">
      <div class="sx-split-q"><b>${esc(t('sx_split_art_q'))}</b><span>${esc(t('sx_split_art_a').replace('{pct}', topPct))}</span></div>
      ${_sxBar(art, credits)}${_sxLegend(art, credits)}
    </div>`;
}

// The movers' Songs / Artists / Albums switch
document.addEventListener('click', e => {
  const b = e.target.closest('#sxMovers [data-mv]');
  if (!b) return;
  sxMoversType = b.dataset.mv;
  try { localStorage.setItem('dc_sxMovers', sxMoversType); } catch (err) { }
  sxPaintMovers();
});

// The Songs / Artists / Albums switch
document.addEventListener('click', e => {
  const b = e.target.closest('#sxTop5 [data-t5]');
  if (!b) return;
  sxTop5Type = b.dataset.t5;
  try { localStorage.setItem('dc_sxTop5', sxTop5Type); } catch (err) { }
  sxPaintTop5();
});

// ── Charts: play volume and discoveries (step 2) ──────────────────────────
/* The old Total Play Volume and New Discoveries cards in one. Two views:
     Plays      each period's plays, split into songs you already knew and
                songs heard for the first time that period
     New finds  how many songs / artists / albums were heard for the first
                time each period (the old Discoveries chart)
   "New" always means first heard ever, so the counting runs over the whole
   history, oldest first; only the bars are cut to the range. Tap a bar to
   look inside that period (sxShowVolDrill). */
let sxVolMode = (() => { try { return localStorage.getItem('dc_sxVolMode') === 'new' ? 'new' : 'plays'; } catch (e) { return 'plays'; } })();
let _sxVol = null; // the last drawn data, for the look-inside box
// More periods than this and the volume chart draws an area, not bars
const SX_VOL_MAX_BARS = 180;
// A hex colour (#rgb or #rrggbb) made see-through; anything else is kept
function _sxAlpha(c, a) {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(c).trim());
  if (!m) return c;
  let h = m[1];
  if (h.length === 3) h = h.replace(/./g, x => x + x);
  const v = parseInt(h, 16);
  return `rgba(${v >> 16},${(v >> 8) & 255},${v & 255},${a})`;
}

// Settings for dcDrawBrand (logo.js) on the Stats share pictures: the
// theme's text and accent colours, and the deeper logo colours when the
// picture's background is light (2026-11-11)
function _sxBrandOpts(gc, size) {
  const m = /^#([0-9a-f]{6})$/i.exec(String(gc.bg || '').trim());
  let light = false;
  if (m) {
    const v = parseInt(m[1], 16);
    light = (0.299 * (v >> 16) + 0.587 * ((v >> 8) & 255) + 0.114 * (v & 255)) > 150;
  }
  return { size, align: 'center', color: gc.text, accent: gc.accent, light };
}

function _sxKeyStart(k) {
  if (graphGranularity === 'day') return new Date(k + 'T00:00:00').getTime();
  if (graphGranularity === 'month') return new Date(k + '-01T00:00:00').getTime();
  return new Date(k + '-01-01T00:00:00').getTime();
}

function sxRenderVolume(sortedKeys, gc) {
  if (graphCharts.totalVolume) { try { graphCharts.totalVolume.destroy(); } catch (e) { } delete graphCharts.totalVolume; }
  const canvas = document.getElementById('gTotalVolume');
  if (!canvas) return;
  const { fromTs, toTs } = graphRangeTs();
  const keys = sortedKeys.filter(k => { const x = _sxKeyStart(k); return x >= fromTs && x <= toTs; });
  const inKey = new Set(keys);

  // One pass, oldest play first (allPlays is newest first)
  const plays = {}, newPlays = {}, nSong = {}, nArtist = {}, nAlbum = {};
  const firstKey = new Map(), seenArtist = new Set(), seenAlbum = new Set();
  for (let i = allPlays.length - 1; i >= 0; i--) {
    const p = allPlays[i], k = graphKey(p.date), sk = songKey(p);
    let fk = firstKey.get(sk);
    if (fk === undefined) { fk = k; firstKey.set(sk, k); if (inKey.has(k)) nSong[k] = (nSong[k] || 0) + 1; }
    for (const a of p.artists) if (!seenArtist.has(a)) { seenArtist.add(a); if (inKey.has(k)) nArtist[k] = (nArtist[k] || 0) + 1; }
    if (p.album && p.album !== '—') {
      const ak = albumKeyOf(p);
      if (!seenAlbum.has(ak)) { seenAlbum.add(ak); if (inKey.has(k)) nAlbum[k] = (nAlbum[k] || 0) + 1; }
    }
    if (inKey.has(k)) { plays[k] = (plays[k] || 0) + 1; if (fk === k) newPlays[k] = (newPlays[k] || 0) + 1; }
  }
  _sxVol = { keys, plays, newPlays, nSong, nArtist, nAlbum, firstKey, gran: graphGranularity };
  _sxPaintVolMode();
  _sxPaintVolFigs(gc);

  const n = (o, k) => o[k] || 0;
  /* Phase 19 step 1: past SX_VOL_MAX_BARS periods (Daily over a year or
     more) each bar would be thinner than a pixel and the chart looked
     empty, so the same numbers are drawn as a stacked area instead. */
  const area = keys.length > SX_VOL_MAX_BARS;
  const bar = area
    ? { stack: 'v', fill: true, pointRadius: 0, pointHitRadius: 4, borderWidth: 1, tension: 0.25 }
    : { borderColor: gc.cardBg, borderWidth: { top: 2 }, stack: 'v' };
  // An area takes a see-through fill and a solid edge of the same colour
  const paint = c => area ? { borderColor: c, backgroundColor: _sxAlpha(c, 0.55) } : { backgroundColor: c };
  const datasets = sxVolMode === 'new' ? [
    { label: t('graph_new_songs'), data: keys.map(k => n(nSong, k)), ...paint(graphColor(0)), ...bar },
    { label: t('graph_new_artists'), data: keys.map(k => n(nArtist, k)), ...paint(graphColor(1)), ...bar },
    { label: t('graph_new_albums'), data: keys.map(k => n(nAlbum, k)), ...paint(graphColor(2)), ...bar },
  ] : [
    { label: t('sx_vol_known'), data: keys.map(k => n(plays, k) - n(newPlays, k)), ...paint(gc.accent), ...bar },
    { label: t('sx_vol_new'), data: keys.map(k => n(newPlays, k)), ...paint(graphColor(2)), ...bar },
  ];
  // Each area stacks on the one under it (the first on the axis)
  if (area) datasets.forEach((d, i) => { d.fill = i ? '-1' : 'origin'; });
  // Bars: the top of each stack is rounded, and bars keep a sane width
  // (a plain number: Chart.js then rounds only the outer ends of a stack)
  else datasets.forEach(d => {
    Object.assign(d, { categoryPercentage: 0.78, barPercentage: 0.9, maxBarThickness: 56, borderRadius: 6 });
  });

  // Labels button: the bar's total over each stack
  const labelsPlugin = {
    id: 'sxVolLabels',
    afterDatasetsDraw(chart) {
      // Not on an area: a number over every day would be a smudge
      if (!gTotalVolumeLabels || area) return;
      const ctx = chart.ctx, last = chart.getDatasetMeta(chart.data.datasets.length - 1);
      last.data.forEach((el, i) => {
        const total = chart.data.datasets.reduce((s, ds) => s + (ds.data[i] || 0), 0);
        if (!total) return;
        ctx.save();
        ctx.font = '600 10px "JetBrains Mono", monospace';
        ctx.fillStyle = gc.text; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
        ctx.fillText(total.toLocaleString(), el.x, el.y - 2);
        ctx.restore();
      });
    }
  };

  // The open look-inside period: a soft column behind its bar
  const pickPlugin = {
    id: 'sxVolPick',
    beforeDatasetsDraw(chart) {
      const j = _sxDrKey ? keys.indexOf(_sxDrKey) : -1;
      if (j < 0 || document.getElementById('sxVolDrill')?.hidden) return;
      const x = chart.scales.x, ca = chart.chartArea, w = Math.max(3, (ca.right - ca.left) / keys.length);
      const cx = x.getPixelForValue(j), ctx = chart.ctx;
      ctx.save();
      ctx.fillStyle = _sxAlpha(gc.accent, 0.14);
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(cx - w / 2, ca.top, w, ca.bottom - ca.top, Math.min(6, w / 3)); else ctx.rect(cx - w / 2, ca.top, w, ca.bottom - ca.top);
      ctx.fill();
      ctx.restore();
    }
  };

  graphCharts.totalVolume = new Chart(canvas, {
    type: area ? 'line' : 'bar',
    data: { labels: keys.map(graphKeyLabel), datasets },
    options: {
      responsive: true, maintainAspectRatio: false,
      // An area has no bars to hit, so it answers for the nearest day
      interaction: area ? { mode: 'index', intersect: false } : undefined,
      onClick: (e, els) => { if (els.length) sxShowVolDrill(keys[els[0].index]); },
      onHover: (e, els) => { e.native.target.style.cursor = els.length ? 'pointer' : ''; },
      plugins: {
        // The figures over the chart carry the colour key (phase 19)
        legend: { display: false },
        tooltip: {
          ..._sxTip(gc),
          callbacks: {
            // Plays view: the period's first-time counts; New finds: its plays
            footer: items => {
              const k = keys[items[0].dataIndex];
              return sxVolMode === 'new'
                ? n(plays, k).toLocaleString() + ' ' + t('th_plays_mobile').toLowerCase()
                : _sxNewCounts(k);
            }
          }
        },
        zoom: { pan: { enabled: true, mode: 'x', onPanComplete: ({ chart }) => saveChartZoom(chart, 'totalVolume') }, zoom: { wheel: { enabled: true }, pinch: { enabled: true }, mode: 'x', onZoomComplete: ({ chart }) => saveChartZoom(chart, 'totalVolume') } }
      },
      scales: _sxFlatX(graphAxes(gc, { maxTicks: 12, stacked: true }))
    },
    plugins: [labelsPlugin, pickPlugin]
  });
  restoreChartZoom(graphCharts.totalVolume, 'totalVolume');
  // A box left open for a period no longer on the chart is closed
  const box = document.getElementById('sxVolDrill');
  if (box && !box.hidden) {
    if (inKey.has(box.dataset.key)) sxShowVolDrill(box.dataset.key, { quiet: true });
    else { box.hidden = true; _sxDrKey = null; }
  }
}

/* Phase 19: the Charts tab's hover box, in the card's own colours instead
   of Chart.js's black box. */
function _sxTip(gc) {
  return {
    backgroundColor: gc.card, borderColor: gc.grid, borderWidth: 1,
    titleColor: gc.text, bodyColor: gc.axis, footerColor: gc.axis,
    titleFont: { weight: '700', size: 13 }, bodyFont: { size: 12 }, footerFont: { size: 11, weight: '500' },
    padding: 10, cornerRadius: 8, boxPadding: 4, usePointStyle: true, caretSize: 5,
  };
}
// Flat x labels (no slant): fewer of them, spaced apart
function _sxFlatX(scales) {
  Object.assign(scales.x.ticks, { maxRotation: 0, autoSkip: true, autoSkipPadding: 18 });
  return scales;
}

/* Phase 19 step 2: the figures over the chart. Plays: the total (with the
   average per period), songs you knew, new to you (with its share) and the
   busiest period. New finds: new songs / artists / albums and the period
   with the most new songs. A coloured dot ties a figure to its part of the
   chart, so the chart needs no legend of its own. The busiest period opens
   its look-inside box. */
function _sxPaintVolFigs(gc) {
  const box = document.getElementById('sxVolFigs');
  if (!box || !_sxVol) return;
  const v = _sxVol, g = v.gran, N = x => x.toLocaleString();
  const sum = o => v.keys.reduce((a, k) => a + (o[k] || 0), 0);
  const best = o => { let bk = null, bn = 0; for (const k of v.keys) if ((o[k] || 0) > bn) { bn = o[k]; bk = k; } return [bk, bn]; };
  const fig = (label, val, sub, dot, go) => {
    const inner = `<span class="sx-fig-l">${dot ? `<i style="background:${dot}"></i>` : ''}${esc(label)}</span>` +
      `<b class="sx-fig-v">${esc(val)}</b>${sub ? `<span class="sx-fig-s">${esc(sub)}</span>` : ''}`;
    return go
      ? `<button type="button" class="sx-fig is-go" onclick="sxShowVolDrill(${esc(JSON.stringify(go))})">${inner}</button>`
      : `<div class="sx-fig">${inner}</div>`;
  };
  if (sxVolMode === 'new') {
    const [fk, fn] = best(v.nSong);
    box.innerHTML =
      fig(t('graph_new_songs'), N(sum(v.nSong)), '', graphColor(0)) +
      fig(t('graph_new_artists'), N(sum(v.nArtist)), '', graphColor(1)) +
      fig(t('graph_new_albums'), N(sum(v.nAlbum)), '', graphColor(2)) +
      fig(t('sx_fig_most_finds'), fk ? graphKeyLabel(fk) : '–', fk ? t('sx_fig_n_songs').replace('{n}', N(fn)) : '', '', fk);
  } else {
    const total = sum(v.plays), nw = sum(v.newPlays), [pk, pn] = best(v.plays);
    const avg = v.keys.length ? Math.round(total / v.keys.length) : 0;
    box.innerHTML =
      fig(t('sx_fig_plays'), N(total), t('sx_fig_avg_' + g).replace('{n}', N(avg))) +
      fig(t('sx_vol_known'), N(total - nw), '', gc.accent) +
      fig(t('sx_vol_new'), N(nw), t('sx_fig_share').replace('{pct}', total ? Math.round(nw / total * 100) : 0), graphColor(2)) +
      fig(t('sx_fig_busiest_' + g), pk ? graphKeyLabel(pk) : '–', pk ? t('sx_fig_n_plays').replace('{n}', N(pn)) : '', '', pk);
  }
}

function _sxNewCounts(k) {
  const v = _sxVol, n = o => (o[k] || 0).toLocaleString();
  return t('sx_vol_new_counts').replace('{s}', n(v.nSong)).replace('{a}', n(v.nArtist)).replace('{al}', n(v.nAlbum));
}

function _sxPaintVolMode() {
  document.querySelectorAll('#sxVolMode [data-vmode]').forEach(b => {
    const on = b.dataset.vmode === sxVolMode;
    b.classList.toggle('active', on);
    b.setAttribute('aria-pressed', String(on));
  });
}

document.getElementById('sxVolMode')?.addEventListener('click', e => {
  const b = e.target.closest('[data-vmode]');
  if (!b || b.dataset.vmode === sxVolMode) return;
  sxVolMode = b.dataset.vmode;
  try { localStorage.setItem('dc_sxVolMode', sxVolMode); } catch (err) { }
  if (typeof triggerTotalVolumeUpdate === 'function') triggerTotalVolumeUpdate();
});

/* ── The look-inside box (redone 2026-11-01, after phase 19) ─────────────
   Tap a bar (or the busiest-period figure) and the box under the chart
   tells that period's story:
     head      ‹ › to step to the period before / after (← → keys too),
               the period in full, its plays against the one before, close
     figures   plays (share of the range), new to you, songs, artists
     left      the #1 song big with its cover and a ▶ sample, then the
               period's rhythm: a bar per hour / day / month, busiest named
     right     Top songs (#2 on) / New finds / Top artists, with pictures
               and a bar against the leader
     foot      the first-time counts and a way to that chart
   The chart lights the open period's bar (sxVolPick plugin). */
let _sxDrTab = (() => { try { const v = localStorage.getItem('dc_sxDrTab'); return ['top', 'new', 'art'].includes(v) ? v : 'top'; } catch (e) { return 'top'; } })();
let _sxDrKey = null;   // the period open in the box
let _sxDr = null;      // its tallies, for the tabs

// The period in full: "August 2025", "Thursday, Aug 14, 2025", "2025"
function _sxDrLabel(k, gran) {
  if (gran === 'year') return k;
  if (gran === 'month') return _sxFmt('my', { month: 'long', year: 'numeric' }).format(new Date(+k.slice(0, 4), +k.slice(5, 7) - 1, 1)).replace(/^./, c => c.toUpperCase());
  return _sxFmt('wdmy', { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(k + 'T12:00:00')).replace(/^./, c => c.toUpperCase());
}

function sxShowVolDrill(k, opts = {}) {
  const box = document.getElementById('sxVolDrill');
  if (!box || !_sxVol) return;
  const v = _sxVol, gran = v.gran, wasOpen = !box.hidden;
  // One pass over the period's plays: songs, artists and the rhythm
  const nB = gran === 'day' ? 24 : gran === 'year' ? 12 : new Date(+k.slice(0, 4), +k.slice(5, 7), 0).getDate();
  const rh = new Array(nB).fill(0), songs = new Map(), arts = new Map();
  for (const p of allPlays) {
    if (graphKey(p.date) !== k) continue;
    const sk = songKey(p), o = songs.get(sk);
    if (o) o.n++; else songs.set(sk, { n: 1, p });
    for (const a of p.artists) arts.set(a, (arts.get(a) || 0) + 1);
    const d = p.date;
    rh[gran === 'day' ? d.getHours() : gran === 'year' ? d.getMonth() : d.getDate() - 1]++;
  }
  const ranked = [...songs.entries()].sort((x, y) => y[1].n - x[1].n);
  _sxDr = {
    k, gran,
    top: ranked.slice(1, 6),
    finds: ranked.filter(([sk]) => v.firstKey.get(sk) === k).slice(0, 5),
    arts: [...arts.entries()].sort((x, y) => y[1] - x[1]).slice(0, 5),
  };
  _sxDrKey = k;
  const N = x => x.toLocaleString();
  const total = v.plays[k] || 0, nw = v.newPlays[k] || 0;
  const i = v.keys.indexOf(k), prevK = v.keys[i - 1], nextK = v.keys[i + 1];
  const rangeTotal = v.keys.reduce((a, x) => a + (v.plays[x] || 0), 0) || 1;

  // Against the period before: ▲ / ▼ and the change
  let vs = '';
  if (prevK && v.plays[prevK]) {
    const pct = Math.round((total / v.plays[prevK] - 1) * 100);
    const cls = pct > 0 ? 'is-up' : pct < 0 ? 'is-down' : '';
    const txt = pct ? (pct > 0 ? '▲ ' : '▼ ') + t('sx_dr_vs').replace('{pct}', (pct > 0 ? '+' : '') + pct) : t('sx_dr_same');
    vs = `<span class="sx-dr-vs ${cls}">${esc(txt.replace('{p}', graphKeyLabel(prevK)))}</span>`;
  }
  const stepBtn = (dir, key) => `<button type="button" class="sx-dr-step" data-dr-step="${dir}"${key ? '' : ' disabled'}` +
    ` aria-label="${esc(t(dir < 0 ? 'sx_dr_prev' : 'sx_dr_next'))}" title="${esc(key ? graphKeyLabel(key) : t(dir < 0 ? 'sx_dr_prev' : 'sx_dr_next'))}">` +
    `<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="${dir < 0 ? 'M10 3 5 8l5 5' : 'm6 3 5 5-5 5'}"/></svg></button>`;
  const head = `<div class="sx-dr-head">
      <div class="sx-dr-nav">${stepBtn(-1, prevK)}
        <div class="sx-dr-when"><b>${esc(_sxDrLabel(k, gran))}</b>${vs}</div>${stepBtn(1, nextK)}</div>
      <button type="button" class="dc-btn dc-btn-plain dc-btn-sm dc-btn-icon" data-dr-close aria-label="${esc(t('sx_drill_close'))}" title="${esc(t('sx_drill_close'))}">` +
    `<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="m4 4 8 8M12 4l-8 8"/></svg></button></div>`;

  const fig = (label, val, sub) => `<div class="sx-fig"><span class="sx-fig-l">${esc(label)}</span><b class="sx-fig-v">${esc(val)}</b>${sub ? `<span class="sx-fig-s">${esc(sub)}</span>` : ''}</div>`;
  const figs = `<div class="sx-figs sx-dr-figs">` +
    fig(t('sx_fig_plays'), N(total), t('sx_dr_of_range').replace('{pct}', Math.round(total / rangeTotal * 1000) / 10)) +
    fig(t('sx_vol_new'), (total ? Math.round(nw / total * 100) : 0) + '%', t('sx_fig_n_plays').replace('{n}', N(nw))) +
    fig(t('sx_dr_songs'), N(songs.size), t('sx_dr_n_new').replace('{n}', N(v.nSong[k] || 0))) +
    fig(t('sx_dr_artists'), N(arts.size), t('sx_dr_n_new').replace('{n}', N(v.nArtist[k] || 0))) + `</div>`;

  // The #1 song, big, with a ▶ sample
  const pics = [];
  let hero = `<p class="sx-note">${esc(t('sx_drill_none'))}</p>`;
  if (ranked.length) {
    const [sk, o] = ranked[0], e = { title: o.p.title, artist: o.p.artist, album: o.p.album, key: sk };
    const art = _sxTop5Art('songs', e, 'is-lead');
    pics.push(['songs', e, art.id]);
    const open = _sxOpenJs('songs', e);
    const ahead = ranked[1] ? o.n - ranked[1][1].n : 0;
    hero = `<div class="sx-dr-hero"${_sxEa('songs', e, art.id)}>
        <button type="button" class="sx-dr-hero-art" onclick="${open}" aria-label="${esc(e.title)}">${art.html}<span class="sx-t5-rank">1</span></button>
        <div class="sx-dr-hero-info">
          <span class="sx-dr-kicker">${esc(t('sx_dr_no1'))}</span>
          <button type="button" class="sx-dr-hero-t" onclick="${open}">${esc(e.title)}</button>
          <span class="sx-dr-hero-a">${esc(e.artist)}</span>
          <div class="sx-dr-hero-n"><b>${esc(t('sx_fig_n_plays').replace('{n}', N(o.n)))}</b>` +
      `<span>${esc(t('sx_dr_share').replace('{pct}', total ? Math.round(o.n / total * 1000) / 10 : 0))}</span>` +
      (ahead > 0 ? `<span>${esc(t('sx_top5_ahead').replace('{n}', N(ahead)))}</span>` : '') + `</div>
          ${_sxSampleBtn()}
        </div></div>`;
  }

  // The rhythm: a bar per hour / day / month, the busiest lit
  const y = +k.slice(0, 4), m = +k.slice(5, 7) - 1;
  const bLabel = j => gran === 'day' ? _sxHourLabel(j) : gran === 'year' ? hmMonth(j) : _sxDayMon(new Date(y, m, j + 1));
  const rmax = Math.max(...rh, 1), rpk = rh.indexOf(Math.max(...rh));
  const bars = rh.map((n, j) => `<i class="${j === rpk && n ? 'is-peak' : ''}" style="--h:${(n / rmax * 100).toFixed(1)}%;--i:${j}" title="${esc(bLabel(j) + ': ' + t('sx_fig_n_plays').replace('{n}', N(n)))}"></i>`).join('');
  const axis = [0, Math.floor((nB - 1) / 2), nB - 1].map(j => `<span>${esc(gran === 'month' ? String(j + 1) : bLabel(j))}</span>`).join('');
  const rhythm = `<div class="sx-dr-rh">
      <div class="sx-dr-sub">${esc(t('sx_dr_rh_' + gran))}</div>
      <div class="sx-dr-spark" style="--n:${nB}">${bars}</div>
      <div class="sx-dr-axis">${axis}</div>
      ${total ? `<div class="sx-dr-peak">${esc(t('sx_dr_peak').replace('{when}', bLabel(rpk)).replace('{n}', N(rh[rpk])))}</div>` : ''}
    </div>`;

  const tabs = ['top', 'new', 'art'].map(x =>
    `<button type="button" data-dr-tab="${x}" aria-pressed="${x === _sxDrTab}">${esc(t('sx_dr_tab_' + x))}</button>`).join('');
  box.dataset.key = k;
  box.innerHTML = head + figs +
    `<div class="sx-dr-body"><div class="sx-dr-left">${hero}${rhythm}</div>` +
    `<div class="sx-dr-right"><div class="dc-seg sx-dr-tabs" role="group" aria-label="${esc(t('sx_dr_show'))}">${tabs}</div>` +
    `<ol class="sx-dr-rows" id="sxDrRows"></ol></div></div>` +
    `<div class="sx-drill-foot"><span>${esc(_sxNewCounts(k))}</span>` +
    `<button type="button" class="dc-btn dc-btn-normal dc-btn-sm" onclick="navigateToRecPeriod(${esc(JSON.stringify(gran))}, ${esc(JSON.stringify(k))})">${esc(t('sx_drill_open'))} →</button></div>`;
  box.hidden = false;
  // Opening plays the rise-in; stepping only cross-fades the content
  box.classList.remove('is-open', 'is-step');
  void box.offsetWidth;
  box.classList.add(wasOpen ? 'is-step' : 'is-open');
  pics.forEach(([type, e, id]) => _sxTop5Load(type, e, id));
  _sxDrPaintRows();
  if (graphCharts.totalVolume) graphCharts.totalVolume.draw();
  // Opened from the chart: bring the box into view if it starts below the fold
  if (!wasOpen && !opts.quiet) {
    const r = box.getBoundingClientRect();
    if (r.top > innerHeight - 160) box.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'nearest' });
  }
}

// The list on the right for the open tab
function _sxDrPaintRows() {
  const ol = document.getElementById('sxDrRows');
  if (!ol || !_sxDr) return;
  const N = x => x.toLocaleString(), pics = [];
  let rows = [];
  if (_sxDrTab === 'art') {
    const lead = _sxDr.arts[0] ? _sxDr.arts[0][1] : 1;
    rows = _sxDr.arts.map(([a, n], j) => {
      const e = { title: a, key: a }, art = _sxTop5Art('artists', e);
      pics.push(['artists', e, art.id]);
      return `<li class="sx-dr-row" style="--w:${Math.max(4, Math.round(n / lead * 100))}%;--i:${j}"${_sxEa('artists', e, art.id)}>` +
        `<button type="button" class="sx-dr-row-btn" onclick="${_sxOpenJs('artists', e)}"><span class="sx-dr-n">${j + 1}</span>${art.html}` +
        `<span class="sx-dr-t"><b>${esc(a)}</b></span><span class="sx-dr-v">${N(n)}</span></button></li>`;
    });
  } else {
    const list = _sxDrTab === 'new' ? _sxDr.finds : _sxDr.top, from = _sxDrTab === 'new' ? 1 : 2;
    const lead = list[0] ? list[0][1].n : 1;
    rows = list.map(([sk, o], j) => {
      const e = { title: o.p.title, artist: o.p.artist, album: o.p.album, key: sk }, art = _sxTop5Art('songs', e);
      pics.push(['songs', e, art.id]);
      return `<li class="sx-dr-row" style="--w:${Math.max(4, Math.round(o.n / lead * 100))}%;--i:${j}"${_sxEa('songs', e, art.id)}>` +
        `<button type="button" class="sx-dr-row-btn" onclick="${_sxOpenJs('songs', e)}"><span class="sx-dr-n">${j + from}</span>${art.html}` +
        `<span class="sx-dr-t"><b>${esc(e.title)}</b><span>${esc(e.artist)}</span></span><span class="sx-dr-v">${N(o.n)}</span></button>${_eaSampleBtn()}</li>`;
    });
  }
  ol.innerHTML = rows.length ? rows.join('') : `<li class="sx-dr-empty">${esc(t('sx_drill_none'))}</li>`;
  document.querySelectorAll('#sxVolDrill [data-dr-tab]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.drTab === _sxDrTab)));
  pics.forEach(([type, e, id]) => _sxTop5Load(type, e, id));
  if (typeof _eaPaintSamples === 'function') _eaPaintSamples();
}

function _sxDrClose() {
  const box = document.getElementById('sxVolDrill');
  if (box) box.hidden = true;
  _sxDrKey = null;
  if (graphCharts.totalVolume) graphCharts.totalVolume.draw();
}

function _sxDrStep(dir) {
  if (!_sxVol || !_sxDrKey) return;
  const k = _sxVol.keys[_sxVol.keys.indexOf(_sxDrKey) + dir];
  if (k) sxShowVolDrill(k);
}

// Steps, tabs and close (the box redraws its HTML, so one listener on it)
document.getElementById('sxVolDrill')?.addEventListener('click', e => {
  const step = e.target.closest('[data-dr-step]'), tab = e.target.closest('[data-dr-tab]');
  if (step && !step.disabled) {
    _sxDrStep(+step.dataset.drStep);
    document.querySelector(`#sxVolDrill [data-dr-step="${step.dataset.drStep}"]:not(:disabled)`)?.focus({ preventScroll: true });
  } else if (tab && tab.dataset.drTab !== _sxDrTab) {
    _sxDrTab = tab.dataset.drTab;
    try { localStorage.setItem('dc_sxDrTab', _sxDrTab); } catch (err) { }
    _sxDrPaintRows();
  } else if (e.target.closest('[data-dr-close]')) _sxDrClose();
});
// ← → step while focus is in the box; Escape closes it
document.getElementById('sxVolDrill')?.addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { e.preventDefault(); _sxDrStep(e.key === 'ArrowLeft' ? -1 : 1); }
  else if (e.key === 'Escape') _sxDrClose();
});

// ── Charts: the listening clock and your week (step 2) ────────────────────
/* For the range in the bar: plays by hour of the day (drawn as a clock) and
   the average plays on each day of the week. Tap an hour or a day for its
   count and most played artist. Times are in the chosen time zone
   (tzDateOf). The heatmap's Listening Patterns stay as they are: they follow
   the heatmap's year, these follow the range. */
let _sxWhen = null;

function _sxHourLabel(h) {
  const locale = currentLang === 'en' ? 'en-US' : currentLang;
  return new Date(2000, 0, 1, h).toLocaleTimeString(locale, { hour: 'numeric' });
}
function _sxDayLabel(d, long) {
  const locale = currentLang === 'en' ? 'en-US' : currentLang;
  // 2023-01-01 was a Sunday, so day d is Jan 1 + d
  return new Date(2023, 0, 1 + d).toLocaleDateString(locale, { weekday: long ? 'long' : 'short' });
}
// Parts of the day: key, emoji, from hour, to hour (to is not included).
// The same split as Compare's habits strip.
const SX_DAY_PARTS = [['morning', '🌅', 5, 12], ['afternoon', '☀️', 12, 17], ['evening', '🌆', 17, 21], ['night', '🌙', 21, 5]];
/* The clock's middle: the busiest hour, or hour h (pointed at or tapped)
   with its plays and share */
function _sxClockMid(h) {
  const w = _sxWhen, mid = document.querySelector('#sxClock .sx-clock-mid'), sub = document.querySelector('#sxClock .sx-clock-mid-sub');
  if (!w || !mid || !sub) return;
  if (!w.total) { mid.textContent = '–'; sub.textContent = ''; return; }
  if (h == null) { mid.textContent = _sxHourLabel(w.peak); sub.textContent = t('sx_clock_peak'); return; }
  mid.textContent = _sxHourLabel(h);
  sub.textContent = t('sx_n_plays').replace('{n}', w.hours[h].toLocaleString()) + ' · ' + Math.round(w.hours[h] / w.total * 100) + '%';
}
const _sxTop = m => { let best = null, n = 0; m.forEach((c, a) => { if (c > n) { n = c; best = a; } }); return best; };

function sxRenderWhen() {
  const clock = document.getElementById('sxClock'), week = document.getElementById('sxWeek');
  if (!clock || !week || !allPlays.length) return;
  const { fromTs, toTs } = graphRangeTs();
  const hours = new Array(24).fill(0), days = new Array(7).fill(0);
  const hourArt = Array.from({ length: 24 }, () => new Map()), dayArt = Array.from({ length: 7 }, () => new Map());
  let first = Infinity;
  for (const p of allPlays) {
    const d = tzDateOf(p), ts = d.getTime();
    if (ts < fromTs || ts > toTs) continue;
    if (ts < first) first = ts;
    const h = d.getHours(), w = d.getDay(), a = p.artists[0];
    hours[h]++; days[w]++;
    hourArt[h].set(a, (hourArt[h].get(a) || 0) + 1);
    dayArt[w].set(a, (dayArt[w].get(a) || 0) + 1);
  }
  const total = hours.reduce((a, b) => a + b, 0);
  // How many of each weekday the range holds (from its first play)
  const nDays = new Array(7).fill(0);
  if (total) {
    const d = new Date(first); d.setHours(12, 0, 0, 0);
    for (; d.getTime() <= toTs; d.setDate(d.getDate() + 1)) nDays[d.getDay()]++;
  }
  const avg = days.map((n, i) => nDays[i] ? n / nDays[i] : 0);
  _sxWhen = { hours, total, avg, hourArt, dayArt, picked: null };

  /* ── The clock (phase 19 step 3): 24 wedges on a faint track, longer and
     stronger = more plays, 12 am at the top. Round it: a tick per hour,
     four labels set clear of the ring, and an arc per part of the day
     (the busiest part lit). The middle names the busiest hour, or the
     hour under the pointer (_sxClockMid). ── */
  const cx = 160, cy = 160, r0 = 52, r1 = 120, max = Math.max(...hours, 1);
  const peak = hours.indexOf(Math.max(...hours));
  const low = hours.indexOf(Math.min(...hours));
  const ang = h => h / 24 * 2 * Math.PI - Math.PI / 2;
  const pt = (a, r) => (cx + Math.cos(a) * r).toFixed(1) + ',' + (cy + Math.sin(a) * r).toFixed(1);
  const arc = (a0, a1, r) => `M${pt(a0, r)} A${r},${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${pt(a1, r)}`;
  // Parts of the day, as in Compare's habits: hours [from, to)
  const parts = SX_DAY_PARTS.map(([key, emoji, from, to]) => {
    let n = 0;
    for (let h = from; h !== to; h = (h + 1) % 24) n += hours[h];
    return { key, emoji, from, to, n };
  });
  const topPart = parts.reduce((m, x) => x.n > m.n ? x : m, parts[0]);
  let svg = `<svg viewBox="-30 0 380 320" role="group" aria-label="${esc(t('sx_clock_title'))}">`;
  svg += `<circle class="sx-clock-track" cx="${cx}" cy="${cy}" r="${(r0 + r1) / 2}" stroke-width="${r1 - r0}"/>`;
  parts.forEach(x => {
    const a0 = ang(x.from) + 0.03, a1 = ang(x.to < x.from ? x.to + 24 : x.to) - 0.03;
    svg += `<path class="sx-clock-part${x === topPart && total ? ' is-top' : ''}" d="${arc(a0, a1, r1 + 9)}"/>`;
  });
  for (let h = 0; h < 24; h++) {
    const big = h % 6 === 0, a = ang(h);
    svg += `<line class="sx-clock-tick${big ? ' is-big' : ''}" x1="${(cx + Math.cos(a) * (r1 + 15)).toFixed(1)}" y1="${(cy + Math.sin(a) * (r1 + 15)).toFixed(1)}"` +
      ` x2="${(cx + Math.cos(a) * (r1 + (big ? 21 : 18))).toFixed(1)}" y2="${(cy + Math.sin(a) * (r1 + (big ? 21 : 18))).toFixed(1)}"/>`;
  }
  hours.forEach((n, h) => {
    const a0 = ang(h) + 0.02, a1 = ang(h + 1) - 0.02;
    // A quiet hour keeps a short stub, so the ring never has a hole
    const r = r0 + 3 + (r1 - r0 - 3) * Math.max(n / max, 0.04);
    const lbl = `${_sxHourLabel(h)}: ${n.toLocaleString()}`;
    svg += `<path class="sx-clock-bar${h === peak && total ? ' is-peak' : ''}" data-h="${h}" tabindex="0" role="button" aria-label="${esc(lbl)}" style="--o:${(0.3 + 0.7 * n / max).toFixed(2)};--i:${h}"` +
      ` d="M${pt(a0, r0 + 3)} L${pt(a0, r)} A${r},${r} 0 0 1 ${pt(a1, r)} L${pt(a1, r0 + 3)} A${r0 + 3},${r0 + 3} 0 0 0 ${pt(a0, r0 + 3)}Z"></path>`;
  });
  // Labels: right side starts at the point, left side ends there
  [0, 6, 12, 18].forEach(h => {
    const a = ang(h), x = cx + Math.cos(a) * (r1 + 28), y = cy + Math.sin(a) * (r1 + 28);
    const anchor = h === 6 ? 'start' : h === 18 ? 'end' : 'middle';
    svg += `<text class="sx-clock-lbl" text-anchor="${anchor}" x="${x.toFixed(1)}" y="${(y + (h === 0 ? -1 : h === 12 ? 9 : 4)).toFixed(1)}">${esc(_sxHourLabel(h))}</text>`;
  });
  svg += `<circle class="sx-clock-hub" cx="${cx}" cy="${cy}" r="${r0 - 2}"/>` +
    `<text class="sx-clock-mid" x="${cx}" y="${cy + 1}"></text>` +
    `<text class="sx-clock-mid-sub" x="${cx}" y="${cy + 18}"></text></svg>`;
  clock.innerHTML = svg;
  _sxWhen.peak = peak;
  _sxClockMid(null);
  document.getElementById('sxClockNote').textContent = total
    ? t('sx_clock_note').replace('{peak}', _sxHourLabel(peak)).replace('{pct}', Math.round(hours[peak] / total * 100)).replace('{low}', _sxHourLabel(low))
    : '';
  // The parts of the day under the clock: share, a meter and the hours
  const partsBox = document.getElementById('sxClockParts');
  if (partsBox) partsBox.innerHTML = total ? parts.map(x => {
    const pct = Math.round(x.n / total * 100);
    return `<li class="${x === topPart ? 'is-top' : ''}"><span class="sx-part-e" aria-hidden="true">${x.emoji}</span>` +
      `<span class="sx-part-n">${esc(t('sx_part_' + x.key))}</span><b>${pct}%</b>` +
      `<span class="sx-part-m" aria-hidden="true"><i style="width:${pct}%"></i></span>` +
      `<span class="sx-part-h">${esc(_sxHourLabel(x.from) + '–' + _sxHourLabel(x.to))}</span></li>`;
  }).join('') : '';

  /* ── The week (phase 19 step 4): figures for weekdays, the weekend and
     the busiest day, then a column per day from the week start day. The
     weekend columns sit on a tint; the busiest is solid. ── */
  const order = Array.from({ length: 7 }, (_, i) => (weekStartDay + i) % 7);
  const amax = Math.max(...avg, 1);
  const wPeak = avg.indexOf(Math.max(...avg)), wLow = avg.indexOf(Math.min(...avg));
  const isWkend = d => d === 0 || d === 6;
  // Plays a day over all weekdays / weekend days in the range
  const per = test => {
    let n = 0, c = 0;
    for (let d = 0; d < 7; d++) if (test(d)) { n += days[d]; c += nDays[d]; }
    return c ? n / c : 0;
  };
  const wkd = per(d => !isWkend(d)), wke = per(isWkend);
  const figs = document.getElementById('sxWeekFigs');
  if (figs) figs.innerHTML = total ? [
    [t('sx_wk_weekdays'), Math.round(wkd).toLocaleString(), t('sx_wk_per_day'), wkd >= wke],
    [t('sx_wk_weekend'), Math.round(wke).toLocaleString(), t('sx_wk_per_day'), wke > wkd],
    [t('sx_fig_busiest_day'), _sxDayLabel(wPeak, true).replace(/^./, c => c.toUpperCase()), t('sx_wk_n_per_day').replace('{n}', Math.round(avg[wPeak]).toLocaleString()), false],
  ].map(([l, v, sub, win]) => `<div class="sx-fig${win ? ' is-win' : ''}"><span class="sx-fig-l">${esc(l)}</span>` +
    `<b class="sx-fig-v">${esc(v)}</b><span class="sx-fig-s">${esc(sub)}</span></div>`).join('') : '';
  week.innerHTML = order.map((d, i) =>
    `<button type="button" class="sx-wk-col${d === wPeak && total ? ' is-peak' : ''}${isWkend(d) ? ' is-wkend' : ''}" data-d="${d}" style="--h:${(avg[d] / amax * 100).toFixed(1)}%;--i:${i}"` +
    ` aria-label="${esc(_sxDayLabel(d, true) + ': ' + t('sx_wk_n_per_day').replace('{n}', Math.round(avg[d]).toLocaleString()))}">` +
    `<span class="sx-wk-v">${Math.round(avg[d]).toLocaleString()}</span>` +
    `<span class="sx-wk-bar"><i></i></span>` +
    `<span class="sx-wk-d">${esc(_sxDayLabel(d))}</span></button>`).join('');
  // The note adds how much more the busier side of the week plays
  const lo = Math.min(wkd, wke), more = lo ? Math.round((Math.max(wkd, wke) / lo - 1) * 100) : 0;
  const side = more >= 5 ? ' ' + t(wkd >= wke ? 'sx_wk_more_weekdays' : 'sx_wk_more_weekend').replace('{pct}', more) : '';
  _sxWhen.weekNote = total
    ? t('sx_week_note').replace('{peak}', _sxDayLabel(wPeak, true)).replace('{low}', _sxDayLabel(wLow, true)) + side
    : '';
  document.getElementById('sxWeekNote').textContent = _sxWhen.weekNote;
}

// Tap an hour or a day: its numbers and most played artist in the note
document.getElementById('sxClock')?.addEventListener('click', e => {
  const b = e.target.closest('[data-h]');
  if (!b || !_sxWhen) return;
  const h = +b.dataset.h, n = _sxWhen.hours[h];
  document.querySelectorAll('#sxClock .sx-clock-bar').forEach(x => x.classList.toggle('is-picked', x === b));
  _sxWhen.picked = h; _sxClockMid(h);
  document.getElementById('sxClockNote').textContent = t('sx_clock_pick')
    .replace('{hour}', _sxHourLabel(h)).replace('{n}', n.toLocaleString())
    .replace('{pct}', _sxWhen.total ? Math.round(n / _sxWhen.total * 100) : 0)
    .replace('{artist}', _sxTop(_sxWhen.hourArt[h]) || '–');
});
// Pointing at an hour shows it in the middle; leaving goes back to the
// tapped hour, or the busiest
document.getElementById('sxClock')?.addEventListener('pointerover', e => {
  const b = e.target.closest('[data-h]');
  if (b && e.pointerType === 'mouse') _sxClockMid(+b.dataset.h);
});
document.getElementById('sxClock')?.addEventListener('pointerleave', () => { if (_sxWhen) _sxClockMid(_sxWhen.picked ?? null); });
document.getElementById('sxClock')?.addEventListener('keydown', e => {
  const b = e.target.closest && e.target.closest('[data-h]');
  if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); b.dispatchEvent(new MouseEvent('click', { bubbles: true })); }
});
document.getElementById('sxWeek')?.addEventListener('click', e => {
  const b = e.target.closest('[data-d]');
  if (!b || !_sxWhen) return;
  const d = +b.dataset.d;
  document.querySelectorAll('#sxWeek .sx-wk-col').forEach(x => x.classList.toggle('is-picked', x === b));
  document.getElementById('sxWeekNote').textContent = t('sx_week_pick')
    .replace('{day}', _sxDayLabel(d, true)).replace('{avg}', Math.round(_sxWhen.avg[d]).toLocaleString())
    .replace('{artist}', _sxTop(_sxWhen.dayArt[d]) || '–');
});

// ── Compare studio (step 3) ───────────────────────────────────────────────
/* Up to ten artists, songs, albums or years side by side. Replaces the two
   artist comparison charts (Cumulative Plays and Play Volume by artist).
     Running total  plays added up over the range (the old cumulative chart)
     Per period     plays in each day / month / year (the old volume chart)
     Chart run      where each one ranked on the daily / weekly / monthly /
                    yearly chart, period by period (not for years)
   Under the chart, a verdict row says who won what. Years are compared
   month by month over whole years, so the date range doesn't apply to them.
   A type opens on your top 3 for the range until you change its picks;
   picks are kept per type in dc_sxCmp. */
const SX_CMP_MAX = 10;
const SX_CMP_TYPES = ['artists', 'songs', 'albums', 'years'];
let sxCmp = (() => {
  const d = { type: 'artists', mode: 'cum', run: 'week', picks: { artists: null, songs: null, albums: null, years: null } };
  try {
    const s = JSON.parse(localStorage.getItem('dc_sxCmp') || 'null');
    if (s && SX_CMP_TYPES.includes(s.type)) return { ...d, ...s, picks: { ...d.picks, ...(s.picks || {}) } };
  } catch (e) { }
  return d;
})();
function _sxCmpSave() { try { localStorage.setItem('dc_sxCmp', JSON.stringify(sxCmp)); } catch (e) { } }

// The keys a play counts towards, for each type
function _sxPlayKeys(type, p) {
  if (type === 'artists') return p.artists;
  if (type === 'songs') return [songKey(p)];
  // Albums proper only: Apart / left-out singles and EPs follow Settings → Releases
  if (type === 'albums') return isAlbumProperPlay(p) ? [albumKeyOf(p)] : [];
  return [String(tzDateOf(p).getFullYear())];
}

/* Names, totals and first plays of everything, per type, for the picker,
   the chips and the verdict. Built once per data change. */
let _sxIdx = null;
function _sxIndex() {
  const gen = allPlays.length + '|' + (typeof _playsVersion !== 'undefined' ? _playsVersion : '') + '|' + (typeof _stampEpoch !== 'undefined' ? _stampEpoch : '') + '|' + (typeof _releaseEpoch !== 'undefined' ? _releaseEpoch : '');   // release epoch: Apart / Leave out moves albums in and out
  if (_sxIdx && _sxIdx.gen === gen) return _sxIdx;
  const idx = { gen };
  for (const type of SX_CMP_TYPES) idx[type] = new Map();
  for (const p of allPlays) {
    for (const type of SX_CMP_TYPES) {
      for (const k of _sxPlayKeys(type, p)) {
        let o = idx[type].get(k);
        if (!o) {
          const label = type === 'songs' ? p.title : type === 'albums' ? p.album : k;
          const sub = type === 'songs' || type === 'albums' ? p.artist : '';
          // Songs keep an album, so the search list (phase 18) can find a cover
          idx[type].set(k, o = { label, sub, n: 0, album: type === 'songs' ? p.album : '' });
        }
        o.n++;
      }
    }
  }
  // The picker's choices: most played first; songs and albums read "Title — Artist"
  idx.lists = {};
  idx.byText = {};
  idx.keys = {};
  for (const type of SX_CMP_TYPES) {
    const all = [...idx[type].entries()].sort((a, b) => type === 'years' ? b[0].localeCompare(a[0]) : b[1].n - a[1].n);
    const top = type === 'songs' || type === 'albums' ? all.slice(0, 4000) : all;
    idx.byText[type] = new Map();
    idx.keys[type] = top.map(e => e[0]);
    idx.lists[type] = top.map(([k, o]) => {
      const text = o.sub ? o.label + ' — ' + o.sub : o.label;
      idx.byText[type].set(text.toLowerCase(), k);
      return text;
    });
  }
  return (_sxIdx = idx);
}

function _sxCmpLabel(type, k) {
  const o = _sxIndex()[type].get(k);
  return o ? o.label : k;
}

// Series colours: the eight comparison colours, then lighter, dashed copies
function _sxCmpColor(i) {
  const gc = getGraphColors();
  return i < 8 ? graphColor(i) : mixHex(graphColor(i - 8), gc.text, 0.55);
}

// Your top n of a type for the range (years: the last n with plays)
function _sxCmpTop(type, n) {
  if (type === 'years') return [..._sxIndex().years.keys()].sort().slice(-n).reverse();
  let { fromTs, toTs } = graphRangeTs();
  // Race mode counts over the race's own range (from the first play), so
  // "Fill with my top 10" gives the classic all-time race
  if (sxCmp.mode === 'race') {
    const f = document.getElementById('raceFrom')?.value, to = document.getElementById('raceTo')?.value;
    fromTs = f ? new Date(f + 'T00:00:00').getTime() : -Infinity;
    toTs = to ? new Date(to + 'T23:59:59').getTime() : Infinity;
  }
  const c = new Map();
  for (const p of allPlays) {
    const ts = tzDateOf(p).getTime();
    if (ts < fromTs || ts > toTs) continue;
    for (const k of _sxPlayKeys(type, p)) c.set(k, (c.get(k) || 0) + 1);
  }
  return [...c.entries()].sort((a, b) => b[1] - a[1]).slice(0, n).map(e => e[0]);
}

function _sxCmpPicks() {
  const type = sxCmp.type;
  if (!Array.isArray(sxCmp.picks[type])) sxCmp.picks[type] = _sxCmpTop(type, 3);
  // Drop picks that are no longer in the library (another data source)
  const idx = _sxIndex()[type];
  sxCmp.picks[type] = sxCmp.picks[type].filter(k => idx.has(k)).slice(0, SX_CMP_MAX);
  return sxCmp.picks[type];
}

function _sxCmpPaint() {
  const set = (sel, attr, val) => document.querySelectorAll(sel).forEach(b => {
    const on = b.dataset[attr] === val;
    b.classList.toggle('active', on);
    b.setAttribute('aria-pressed', String(on));
  });
  set('#sxCmpType [data-ctype]', 'ctype', sxCmp.type);
  set('#sxCmpMode [data-cmode]', 'cmode', sxCmp.mode);
  set('#sxCmpRun [data-crun]', 'crun', sxCmp.run);
  // Years have no chart run and no race
  document.querySelectorAll('#sxCmpMode [data-cmode="run"], #sxCmpMode [data-cmode="race"]')
    .forEach(b => { b.disabled = sxCmp.type === 'years'; });
  const runSeg = document.getElementById('sxCmpRun');
  if (runSeg) runSeg.hidden = sxCmp.mode !== 'run';
  const top = document.getElementById('sxCmpTop');
  // Race mode fills ten, so the classic top-10 race is one tap away
  if (top) {
    const n = _sxCmpTopN();
    top.textContent = n === 10 ? t('sx_cmp_fill10') : t('sx_cmp_top').replace('{n}', n);
    top.title = t('sx_cmp_top_tip').replace('{n}', n);
  }
}

/* The line-up (phase 18 step 1): each pick as a card with its picture,
   colour, rank among the picks, plays in the range and share of them, in
   place of the old text chips. The Add card after them is static in
   index.html, so typing in it survives a repaint. */
function _sxCmpChips(picks) {
  const wrap = document.getElementById('sxCmpChips');
  if (!wrap) return;
  const type = sxCmp.type, idx = _sxIndex()[type];
  const T = picks.length ? _sxCmpTally(type, picks) : null;
  const max = T ? Math.max(1, ...T.per.map(o => o.plays)) : 1;
  const order = T ? T.per.map((o, i) => i).sort((a, b) => T.per[b].plays - T.per[a].plays) : [];
  const rank = new Map(order.map((i, r) => [i, r + 1]));
  const arts = [];
  wrap.innerHTML = picks.map((k, i) => {
    const o = idx.get(k) || {}, name = o.label || k;
    const tip = o.sub ? name + ' — ' + o.sub : name;
    const per = T.per[i], pct = T.total ? Math.round(per.plays / T.total * 100) : 0;
    let pic;
    if (type === 'years') pic = `<span class="sx-lu-year">${esc(k)}</span>`;
    else {
      const any = per.songs.values().next().value;
      const e = {
        key: k, title: name,
        artist: type === 'artists' ? name : type === 'albums' ? (k.split('|||')[1] || o.sub) : o.sub,
        album: type === 'albums' ? name : any ? any.p.album : (o.album || ''),
      };
      const a = _sxTop5Art(type, e, 'sx-lu-art');
      arts.push([type, e, a.id]);
      pic = `<button type="button" class="sx-lu-pic" onclick="${_sxOpenJs(type, e)}" aria-label="${esc(name)}" tabindex="-1">${a.html}</button>`;
    }
    const nameHtml = type === 'years' ? `<b class="sx-lu-name">${esc(name)}</b>`
      : `<button type="button" class="sx-lu-name" onclick="${_sxOpenJs(type, { key: k })}">${esc(name)}</button>`;
    return `<div class="sx-lu-card" data-i="${i}" style="--c:${_sxCmpColor(i)}" title="${esc(tip)}">` +
      `${pic}<div class="sx-lu-info">${nameHtml}${o.sub ? `<span class="sx-lu-sub">${esc(o.sub)}</span>` : ''}` +
      `<span class="sx-lu-nums"><span class="sx-lu-rank">#${rank.get(i)}</span><b>${per.plays.toLocaleString()}</b><span>${esc(pct + '%')}</span></span></div>` +
      `<button type="button" class="sx-lu-x" onclick="sxCmpRemove(${i})" aria-label="${esc(t('sx_cmp_remove').replace('{name}', name))}">` +
      `<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="m4.5 4.5 7 7M11.5 4.5l-7 7"/></svg></button>` +
      `<span class="sx-lu-bar" aria-hidden="true"><i style="width:${Math.max(2, Math.round(per.plays / max * 100))}%"></i></span></div>`;
  }).join('');
  arts.forEach(([ty, e, id]) => _sxTop5Load(ty, e, id));
  // The Add card: closed at ten, and counts how many are in
  const full = picks.length >= SX_CMP_MAX;
  const input = document.getElementById('sxCmpInput');
  document.getElementById('sxCmpAddCard')?.classList.toggle('is-full', full);
  if (input) {
    input.disabled = full;
    input.placeholder = full ? t('sx_lu_full').replace('{n}', SX_CMP_MAX) : t('sx_cmp_add_' + type);
  }
  const count = document.getElementById('sxCmpCount');
  if (count) count.textContent = t('sx_lu_count').replace('{n}', picks.length).replace('{max}', SX_CMP_MAX);
}

/* The search list under the Add card (replaces the browser's plain
   datalist): what matches the text, most played first, names that start
   with it before ones that only contain it, each with a picture and its
   plays. An empty box lists your most played ones not picked yet. Arrow
   keys move, Enter adds, Escape closes. */
let _sxSug = { keys: [], at: -1 };
let _sxSugArtT = 0;
function _sxCmpSuggest() {
  const input = document.getElementById('sxCmpInput');
  const list = document.getElementById('sxCmpSug');
  if (!input || !list || input.disabled || !allPlays.length) return;
  const type = sxCmp.type, idx = _sxIndex(), all = idx.keys[type], picks = _sxCmpPicks();
  const q = input.value.trim().toLowerCase();
  let keys;
  if (!q) keys = all.filter(k => !picks.includes(k)).slice(0, 8);
  else {
    const starts = [], has = [];
    for (const k of all) {
      const o = idx[type].get(k), l = o.label.toLowerCase();
      if (l.startsWith(q)) starts.push(k);
      else if (has.length < 8 && (l.includes(q) || (o.sub && o.sub.toLowerCase().includes(q)))) has.push(k);
      if (starts.length >= 8) break;
    }
    keys = starts.concat(has).slice(0, 8);
  }
  // Typing highlights the first one not picked yet, so Enter adds it
  _sxSug = { keys, at: q ? keys.findIndex(k => !picks.includes(k)) : -1 };
  const arts = [];
  list.innerHTML = (q ? '' : `<li class="sx-sug-head" role="presentation">${esc(t('sx_lu_suggest'))}</li>`) +
    (keys.length ? keys.map((k, j) => {
      const o = idx[type].get(k), on = picks.includes(k);
      let pic;
      if (type === 'years') pic = `<span class="sx-t5-art sx-sug-art sx-sug-yr">’${esc(k.slice(2))}</span>`;
      else {
        const e = { key: k, title: o.label, artist: type === 'artists' ? o.label : o.sub, album: type === 'albums' ? o.label : (o.album || '') };
        const a = _sxTop5Art(type, e, 'sx-sug-art');
        arts.push([type, e, a.id]);
        pic = a.html;
      }
      return `<li id="sxSug${j}" role="option" class="sx-sug-item${j === _sxSug.at ? ' is-at' : ''}${on ? ' is-in' : ''}" aria-selected="${j === _sxSug.at}" aria-disabled="${on}" data-k="${esc(k)}">` +
        `${pic}<span class="sx-sug-txt"><b>${esc(o.label)}</b>${o.sub ? `<em>${esc(o.sub)}</em>` : ''}</span>` +
        `<span class="sx-sug-n">${on ? '✓' : esc(t('sx_top5_plays').replace('{n}', o.n.toLocaleString()))}</span></li>`;
    }).join('') : `<li class="sx-sug-none" role="presentation">${esc(t('sx_cmp_not_found').replace('{q}', input.value.trim()))}</li>`);
  list.hidden = false;
  input.setAttribute('aria-expanded', 'true');
  if (_sxSug.at >= 0) input.setAttribute('aria-activedescendant', 'sxSug' + _sxSug.at); else input.removeAttribute('aria-activedescendant');
  // Pictures once typing pauses, so a fast typist doesn't start forty lookups
  clearTimeout(_sxSugArtT);
  _sxSugArtT = setTimeout(() => arts.forEach(([ty, e, id]) => _sxTop5Load(ty, e, id)), 220);
}
function _sxCmpSugClose() {
  const list = document.getElementById('sxCmpSug'), input = document.getElementById('sxCmpInput');
  if (list) list.hidden = true;
  if (input) { input.setAttribute('aria-expanded', 'false'); input.removeAttribute('aria-activedescendant'); }
  _sxSug = { keys: [], at: -1 };
}
function _sxCmpSugMove(d) {
  const n = _sxSug.keys.length;
  if (!n) return;
  _sxSug.at = (_sxSug.at + d + n) % n;
  document.querySelectorAll('#sxCmpSug .sx-sug-item').forEach((li, j) => {
    li.classList.toggle('is-at', j === _sxSug.at);
    li.setAttribute('aria-selected', String(j === _sxSug.at));
    if (j === _sxSug.at) li.scrollIntoView({ block: 'nearest' });
  });
  document.getElementById('sxCmpInput')?.setAttribute('aria-activedescendant', 'sxSug' + _sxSug.at);
}

// Adds one pick by its key (a click or Enter in the search list)
function sxCmpAddKey(k) {
  const picks = _sxCmpPicks();
  const note = document.getElementById('sxCmpNote');
  if (!picks.includes(k)) {
    if (picks.length >= SX_CMP_MAX) { if (note) note.textContent = t('sx_cmp_full').replace('{n}', SX_CMP_MAX); return; }
    picks.push(k);
  }
  const input = document.getElementById('sxCmpInput');
  if (input) input.value = '';
  _sxCmpSugClose();
  _sxCmpSave();
  sxRenderCompare();
}

function sxCmpRemove(i) {
  _sxCmpPicks().splice(i, 1);
  _sxCmpSave();
  sxRenderCompare();
}

function sxCmpAdd() {
  const input = document.getElementById('sxCmpInput');
  const note = document.getElementById('sxCmpNote');
  // The highlighted line in the search list wins over the typed text
  if (_sxSug.at >= 0 && _sxSug.keys[_sxSug.at]) return sxCmpAddKey(_sxSug.keys[_sxSug.at]);
  const q = (input.value || '').trim();
  if (!q) return;
  const type = sxCmp.type, idx = _sxIndex();
  let k = idx.byText[type].get(q.toLowerCase());
  // Typed a bare title or name: take the most played one that matches
  if (!k) {
    const ql = q.toLowerCase();
    let best = null, bestN = -1;
    idx[type].forEach((o, key) => { if (o.label.toLowerCase() === ql && o.n > bestN) { best = key; bestN = o.n; } });
    k = best;
  }
  if (!k) { if (note) note.textContent = t('sx_cmp_not_found').replace('{q}', q); return; }
  const picks = _sxCmpPicks();
  if (!picks.includes(k)) {
    if (picks.length >= SX_CMP_MAX) { if (note) note.textContent = t('sx_cmp_full').replace('{n}', SX_CMP_MAX); return; }
    picks.push(k);
  }
  input.value = '';
  _sxCmpSugClose();
  _sxCmpSave();
  sxRenderCompare();
}

function sxCmpFillTop(n) {
  sxCmp.picks[sxCmp.type] = _sxCmpTop(sxCmp.type, n);
  _sxCmpSave();
  sxRenderCompare();
}

// The verdict row: four tiles, each naming the pick that won it
function _sxVerdictTile(label, name, i, val) {
  if (name == null) return `<div class="sx-verdict-tile"><span>${esc(label)}</span><b>–</b></div>`;
  // The colour sits on the tile, so its wash and border match the winner
  return `<div class="sx-verdict-tile" style="--c:${_sxCmpColor(i)}"><span>${esc(label)}</span><b>${esc(name)}</b>${val ? `<em>${esc(val)}</em>` : ''}</div>`;
}

/* The chart's legend (phase 18 step 3): one button per pick. A click hides
   or shows its line (kept per pick until the page reloads); hovering a
   legend button or a line-up card fades the other lines so that one
   stands out. */
const _sxCmpHidden = new Set();
function _sxCmpLegend(picks, names) {
  const box = document.getElementById('sxCmpLegend');
  if (!box) return;
  if (!picks.length || sxCmp.mode === 'race') { box.innerHTML = ''; return; }
  box.innerHTML = picks.map((k, i) => {
    const on = !_sxCmpHidden.has(sxCmp.type + '\u0001' + k);
    return `<button type="button" data-li="${i}" aria-pressed="${on}" style="--c:${_sxCmpColor(i)}"><i${i >= 8 ? ' class="is-dash"' : ''}></i><span>${esc(names[i])}</span></button>`;
  }).join('') + (picks.length > 1 ? `<span class="sx-cmp-legend-tip">${esc(t('sx_cmp_legend_tip'))}</span>` : '');
}
// Fade every line but i (i = -1 puts them all back)
function _sxCmpFocus(i) {
  const ch = graphCharts.compare;
  if (!ch) return;
  ch.data.datasets.forEach((d, j) => {
    if (!d._c) d._c = d.borderColor;
    const c = i < 0 || j === i ? d._c : mixHex(d._c, getGraphColors().bg || '#0d141f', 0.25);
    d.borderColor = c; d.backgroundColor = c; d.pointBackgroundColor = c; d.pointBorderColor = c;
    d.borderWidth = sxCmp.mode === 'per' ? 0 : (j === i ? 3 : 2);
    d.order = j === i ? -1 : 0;
  });
  // update('none') keeps the dots' old colours (Chart.js shares them), so
  // update fully with the animation switched off for this one call
  const anim = ch.options.animation;
  ch.options.animation = false;
  ch.update();
  ch.options.animation = anim;
}
document.getElementById('sxCmpLegend')?.addEventListener('click', e => {
  const b = e.target.closest('[data-li]');
  const ch = graphCharts.compare;
  if (!b || !ch) return;
  const i = +b.dataset.li, k = sxCmp.type + '\u0001' + _sxCmpPicks()[i];
  const show = _sxCmpHidden.has(k);
  if (show) _sxCmpHidden.delete(k); else _sxCmpHidden.add(k);
  b.setAttribute('aria-pressed', String(show));
  ch.setDatasetVisibility(i, show);
  ch.update();
});
['mouseover', 'focusin'].forEach(ev => document.querySelector('.sx-cmp')?.addEventListener(ev, e => {
  const el = e.target.closest('#sxCmpLegend [data-li], .sx-lu-card[data-i]');
  if (el) _sxCmpFocus(+(el.dataset.li ?? el.dataset.i));
}));
['mouseout', 'focusout'].forEach(ev => document.querySelector('.sx-cmp')?.addEventListener(ev, e => {
  const el = e.target.closest('#sxCmpLegend [data-li], .sx-lu-card[data-i]');
  if (el && !el.contains(e.relatedTarget)) _sxCmpFocus(-1);
}));

function sxRenderCompare() {
  const canvas = document.getElementById('sxCmpChart');
  if (!canvas || !allPlays.length) return;
  if (graphCharts.compare) { try { graphCharts.compare.destroy(); } catch (e) { } delete graphCharts.compare; }
  if (sxCmp.type === 'years' && (sxCmp.mode === 'run' || sxCmp.mode === 'race')) sxCmp.mode = 'cum';
  const type = sxCmp.type, picks = _sxCmpPicks();
  _sxCmpPaint();
  _sxCmpChips(picks);
  // Changing the picks drops a half-typed name
  _sxSavedNaming = false;
  _sxCmpSavedPaint();
  const note = document.getElementById('sxCmpNote');
  const verdict = document.getElementById('sxCmpVerdict');
  note.textContent = '';
  // Race mode (step 4) draws its own canvas
  if (typeof sxCmpRaceShow === 'function') sxCmpRaceShow(sxCmp.mode === 'race');
  // The cards under the studio (phase 17), in every mode
  _sxCmpMore(type, picks);
  const names = picks.map(k => _sxCmpLabel(type, k));
  _sxCmpLegend(picks, names);
  if (sxCmp.mode === 'race') { if (typeof sxCmpRace === 'function') sxCmpRace(picks); verdict.innerHTML = ''; return; }
  if (!picks.length) { note.textContent = t('sx_cmp_empty'); verdict.innerHTML = ''; return; }

  const gc = getGraphColors();
  const pickIdx = new Map(picks.map((k, i) => [k, i]));
  const { fromTs, toTs } = graphRangeTs();
  const style = i => ({ borderColor: _sxCmpColor(i), backgroundColor: _sxCmpColor(i), borderDash: i >= 8 ? [5, 4] : undefined });
  let labels, datasets, yOpts = {};

  if (type === 'years') {
    // ── Years: twelve months on one axis, one line or bar set per year ──
    const locale = currentLang === 'en' ? 'en-US' : currentLang;
    labels = Array.from({ length: 12 }, (_, m) => new Date(2001, m, 1).toLocaleDateString(locale, { month: 'short' }));
    const cnt = picks.map(() => new Array(12).fill(0));
    for (const p of allPlays) {
      const d = tzDateOf(p), i = pickIdx.get(String(d.getFullYear()));
      if (i !== undefined) cnt[i][d.getMonth()]++;
    }
    // The months of this year still to come are left empty, not flat
    const now = tzNow();
    datasets = picks.map((k, i) => {
      let run = 0;
      const data = (sxCmp.mode === 'cum' ? cnt[i].map(v => (run += v)) : cnt[i])
        .map((v, m) => +k === now.getFullYear() && m > now.getMonth() ? null : v);
      return { label: names[i], data, ...style(i) };
    });
    note.textContent = t('sx_cmp_years_note');
  } else if (sxCmp.mode === 'run') {
    // ── Chart run: the rank in each period the pick was on the chart ──
    const per = sxCmp.run;
    const full = per === 'day' ? (typeof dyFullRun === 'function' ? dyFullRun() : null) : _crFull(per);
    const table = full && full.result ? full.result[type] : null;
    const pkStart = k => per === 'year' ? new Date(k + '-01-01T00:00:00').getTime() : per === 'month' ? new Date(k + '-01T00:00:00').getTime() : new Date(k + 'T00:00:00').getTime();
    const rankAt = picks.map(k => {
      const m = new Map();
      const e = table && table[k];
      if (e) for (const x of e.entries) { const s = pkStart(x.periodKey); if (s >= fromTs - 6 * _SX_DAY && s <= toTs) m.set(x.periodKey, x.rank); }
      return m;
    });
    const keys = [...new Set(rankAt.flatMap(m => [...m.keys()]))].sort();
    labels = keys.map(k => crPeriodLabel(per, k));
    datasets = picks.map((k, i) => ({ label: names[i], data: keys.map(pk => rankAt[i].get(pk) ?? null), spanGaps: false, pointRadius: keys.length > 60 ? 0 : 3, ...style(i) }));
    yOpts = { reverse: true, min: 1, ticks: { precision: 0, callback: v => '#' + v } };
    if (!keys.length) note.textContent = t('sx_cmp_run_none');
  } else {
    // ── Running total / per period, in the bar's Daily / Monthly / Yearly ──
    const keys = [];
    const seen = new Set();
    const cnt = picks.map(() => new Map());
    for (let j = allPlays.length - 1; j >= 0; j--) {
      const p = allPlays[j], ts = p.date.getTime();
      if (ts < fromTs || ts > toTs) continue;
      const gk = graphKey(p.date);
      if (!seen.has(gk)) { seen.add(gk); keys.push(gk); }
      for (const k of _sxPlayKeys(type, p)) {
        const i = pickIdx.get(k);
        if (i !== undefined) cnt[i].set(gk, (cnt[i].get(gk) || 0) + 1);
      }
    }
    keys.sort();
    labels = keys.map(graphKeyLabel);
    datasets = picks.map((k, i) => {
      let run = 0;
      const data = keys.map(gk => sxCmp.mode === 'cum' ? (run += cnt[i].get(gk) || 0) : (cnt[i].get(gk) || 0));
      return { label: names[i], data, pointRadius: keys.length > 60 ? 0 : 2, ...style(i) };
    });
  }

  const isBar = sxCmp.mode === 'per';
  // Lines hidden from the legend stay hidden
  datasets.forEach((d, i) => { d.hidden = _sxCmpHidden.has(type + '\u0001' + picks[i]); });
  // Ranks are drawn straight: a curve would dip above #1
  if (!isBar) datasets.forEach(d => { d.tension = sxCmp.mode === 'run' ? 0 : 0.25; d.borderWidth = 2; d.backgroundColor = d.borderColor; d.fill = false; });
  else datasets.forEach(d => { d.borderWidth = 0; d.borderRadius = 3; });
  const axes = graphAxes(gc, { maxTicks: 24 });
  Object.assign(axes.y, yOpts);
  graphCharts.compare = new Chart(canvas, {
    type: isBar ? 'bar' : 'line',
    data: { labels, datasets },
    options: {
      responsive: true, maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: { itemSort: (a, b) => sxCmp.mode === 'run' ? a.raw - b.raw : b.raw - a.raw,
          callbacks: { label: c => ` ${c.dataset.label}: ${sxCmp.mode === 'run' ? '#' + c.raw : (c.raw || 0).toLocaleString()}` } },
      },
      scales: axes
    }
  });

  // ── The verdict ──
  verdict.innerHTML = _sxCmpVerdict(type, picks, names);
}

function _sxCmpVerdict(type, picks, names) {
  if (!picks.length) return '';
  const best = arr => { let bi = -1, bv = -Infinity; arr.forEach((v, i) => { if (v != null && v > bv) { bv = v; bi = i; } }); return bi < 0 || bv <= 0 ? null : bi; };
  const fmtN = n => n.toLocaleString();
  const tiles = [];
  if (type === 'years') {
    if (!firstSeenMaps) firstSeenMaps = buildFirstSeenMaps();
    const plays = picks.map(() => 0), arts = picks.map(() => new Set()), news = picks.map(() => 0), months = picks.map(() => new Array(12).fill(0));
    const pi = new Map(picks.map((k, i) => [k, i]));
    for (const p of allPlays) {
      const d = tzDateOf(p), i = pi.get(String(d.getFullYear()));
      if (i === undefined) continue;
      plays[i]++; months[i][d.getMonth()]++;
      for (const a of p.artists) arts[i].add(a);
    }
    for (const [sk, d] of Object.entries(firstSeenMaps.songFirst)) { const i = pi.get(String(d.getFullYear())); if (i !== undefined) news[i]++; }
    let mI = null, mM = 0, mV = 0;
    months.forEach((ms, i) => ms.forEach((v, m) => { if (v > mV) { mV = v; mI = i; mM = m; } }));
    const locale = currentLang === 'en' ? 'en-US' : currentLang;
    const a = best(plays), b = best(arts.map(s => s.size)), c = best(news);
    tiles.push(_sxVerdictTile(t('sx_v_most'), a == null ? null : names[a], a, a == null ? '' : fmtN(plays[a])));
    tiles.push(_sxVerdictTile(t('sx_v_artists'), b == null ? null : names[b], b, b == null ? '' : fmtN(arts[b].size)));
    tiles.push(_sxVerdictTile(t('sx_v_new'), c == null ? null : names[c], c, c == null ? '' : fmtN(news[c])));
    tiles.push(_sxVerdictTile(t('sx_v_month'), mI == null ? null : new Date(+picks[mI], mM, 1).toLocaleDateString(locale, { month: 'long', year: 'numeric' }), mI, mI == null ? '' : fmtN(mV)));
    return tiles.join('');
  }
  // Plays in the range and in its last four weeks
  const { fromTs, toTs } = graphRangeTs();
  const recentFrom = Math.max(fromTs, toTs - 28 * _SX_DAY);
  const pi = new Map(picks.map((k, i) => [k, i]));
  const plays = picks.map(() => 0), recent = picks.map(() => 0);
  for (const p of allPlays) {
    const ts = tzDateOf(p).getTime();
    if (ts < fromTs || ts > toTs) continue;
    for (const k of _sxPlayKeys(type, p)) {
      const i = pi.get(k);
      if (i === undefined) continue;
      plays[i]++;
      if (ts >= recentFrom) recent[i]++;
    }
  }
  // Weeks at #1 on the weekly chart, all time
  const wk = _crFull('week').result[type] || {};
  const ones = picks.map(k => (wk[k] ? wk[k].entries.filter(e => e.rank === 1).length : 0));
  // First play ever
  if (!firstSeenMaps) firstSeenMaps = buildFirstSeenMaps();
  const fm = type === 'artists' ? firstSeenMaps.artistFirst : type === 'songs' ? firstSeenMaps.songFirst : firstSeenMaps.albumFirst;
  // Earliest first play wins (best() looks for the biggest number, so not it)
  let d = null;
  picks.forEach((k, i) => { if (fm[k] && (d == null || fm[k] < fm[picks[d]])) d = i; });
  const a = best(plays), b = best(ones), c = best(recent);
  tiles.push(_sxVerdictTile(t('sx_v_most'), a == null ? null : names[a], a, a == null ? '' : fmtN(plays[a])));
  tiles.push(_sxVerdictTile(t('sx_v_ones'), b == null ? null : names[b], b, b == null ? '' : fmtN(ones[b])));
  tiles.push(_sxVerdictTile(t('sx_v_now'), c == null ? null : names[c], c, c == null ? '' : fmtN(recent[c])));
  tiles.push(_sxVerdictTile(t('sx_v_longest'), d == null ? null : names[d], d, d == null ? '' : t('sx_v_since').replace('{y}', fm[picks[d]].getFullYear())));
  return tiles.join('');
}

// ── Saved comparisons (phase 17 step 9) ──────────────────────────────────
/* Named sets of picks, kept per type in dc_sxCmpSaved, up to 20 per type.
   Since 2026-11-26 also in the account (users/{uid}/data/compareSaved, see
   _sxCmpSavedSync), so every device has the same sets. A tap loads a set; the set
   matching the picks shows as on. Save these asks for a name in place
   (it starts as the first two names), and deleting asks in the site's own
   warning window. */
const SX_SAVED_MAX = 20;
let sxCmpSaved = (() => { try { const v = JSON.parse(localStorage.getItem('dc_sxCmpSaved') || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } })();
let _sxSavedNaming = false;
function _sxCmpSavedStore() {
  try { localStorage.setItem('dc_sxCmpSaved', JSON.stringify(sxCmpSaved)); } catch (e) { }
  _sxCmpSavedSync();
}

/* Sets deleted here, { id: when }, so the account's copy (or another
   device's) can't bring them back. Forgotten after 90 days. */
let _sxCmpSavedDel = (() => { try { return JSON.parse(localStorage.getItem('dc_sxCmpSavedDel') || '{}') || {}; } catch (e) { return {}; } })();
// This device's sets and the account's, merged: every set either side has,
// minus the deleted ones, at most SX_SAVED_MAX per type (oldest dropped)
function _sxCmpSavedMerge(a, b, delA, delB) {
  const del = {}, old = Date.now() - 90 * 864e5;
  for (const src of [delA || {}, delB || {}]) for (const [id, at] of Object.entries(src)) if (at > old && !(del[id] >= at)) del[id] = at;
  const byId = new Map();
  for (const x of [...(a || []), ...(b || [])]) if (x && x.id && !del[x.id] && !byId.has(x.id)) byId.set(x.id, x);
  // Oldest first, as they're shown (the id is the time it was saved)
  const all = [...byId.values()].sort((x, y) => parseInt(x.id, 36) - parseInt(y.id, 36));
  const perType = {};
  const sets = all.reverse().filter(x => (perType[x.type] = (perType[x.type] || 0) + 1) <= SX_SAVED_MAX).reverse();
  return { sets, del };
}
function _sxCmpSavedSync() {
  if (typeof dcMergeUserDoc !== 'function') return;
  const before = JSON.stringify(sxCmpSaved);
  dcMergeUserDoc('compareSaved', cloud => _sxCmpSavedMerge(sxCmpSaved, cloud.sets, _sxCmpSavedDel, cloud.del)).then(saved => {
    if (!saved) return;
    // Merged again with this device's copy, in case it changed meanwhile
    const m = _sxCmpSavedMerge(sxCmpSaved, saved.sets, _sxCmpSavedDel, saved.del);
    sxCmpSaved = m.sets; _sxCmpSavedDel = m.del;
    try { localStorage.setItem('dc_sxCmpSaved', JSON.stringify(sxCmpSaved)); } catch (e) { }
    try { localStorage.setItem('dc_sxCmpSavedDel', JSON.stringify(_sxCmpSavedDel)); } catch (e) { }
    if (JSON.stringify(sxCmpSaved) !== before) _sxCmpSavedPaint();
  });
}
if (typeof dcOnAccountReturn === 'function') dcOnAccountReturn(_sxCmpSavedSync);

function _sxCmpSavedPaint() {
  const box = document.getElementById('sxCmpSaved');
  if (!box) return;
  const type = sxCmp.type, picks = _sxCmpPicks();
  const same = set => set.picks.length === picks.length && set.picks.every((k, i) => k === picks[i]);
  const mine = sxCmpSaved.filter(x => x.type === type);
  const sets = mine.map(x => `<span class="sx-saved${same(x) ? ' is-on' : ''}">` +
    `<button type="button" data-sload="${esc(x.id)}" aria-pressed="${same(x)}"><span>${esc(x.name)}</span> <small>${x.picks.length}</small></button>` +
    `<button type="button" class="sx-saved-x" data-sdel="${esc(x.id)}" aria-label="${esc(t('sx_saved_delete').replace('{name}', x.name))}">` +
    `<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="m4.5 4.5 7 7M11.5 4.5l-7 7"/></svg></button></span>`).join('');
  let tail = '';
  if (_sxSavedNaming) {
    const names = picks.slice(0, 2).map(k => _sxCmpLabel(type, k));
    const def = names.join(' vs ') + (picks.length > 2 ? ' +' + (picks.length - 2) : '');
    tail = `<span class="sx-saved-name"><input id="sxSavedName" type="text" class="graph-input" maxlength="40" value="${esc(def)}" aria-label="${esc(t('sx_saved_name'))}">` +
      `<button type="button" class="dc-btn dc-btn-main dc-btn-sm" data-sact="ok">${esc(t('sx_saved_ok'))}</button>` +
      `<button type="button" class="dc-btn dc-btn-plain dc-btn-sm" data-sact="cancel">${esc(t('btn_cancel'))}</button></span>`;
  } else if (picks.length && !mine.some(same) && mine.length < SX_SAVED_MAX) {
    tail = `<button type="button" class="dc-btn dc-btn-plain dc-btn-sm" data-sact="save">+ ${esc(t('sx_saved_save'))}</button>`;
  } else if (mine.some(same)) tail = `<p class="sx-saved-note">${esc(t('sx_saved_is_on'))}</p>`;
  // Phase 18 step 2: a menu under the Saved button. The sets of this type
  // as rows (or a line saying there are none yet), then Save these.
  box.innerHTML = `<span class="sx-saved-label">${esc(t('sx_saved_title'))}</span>` +
    (sets ? `<div class="sx-saved-list">${sets}</div>`
      : `<p class="sx-saved-empty">${esc(t('sx_saved_none'))}</p>`) +
    (tail ? `<div class="sx-saved-foot">${tail}</div>` : '');
  // The button names the set that is on, else counts the saved ones
  const btn = document.getElementById('sxCmpSavedBtn');
  if (btn) {
    const on = mine.find(same);
    btn.innerHTML = `<span aria-hidden="true">${on ? '★' : '☆'}</span><span>${esc(on ? on.name : t('sx_saved_title'))}</span>` +
      (!on && mine.length ? ` <small>${mine.length}</small>` : '');
    btn.classList.toggle('is-on', !!on);
  }
  if (_sxSavedNaming) { const i = document.getElementById('sxSavedName'); if (i) { i.focus(); i.select(); } }
}

// Opens and closes the Saved menu
function _sxCmpSavedOpen(open) {
  const box = document.getElementById('sxCmpSaved'), btn = document.getElementById('sxCmpSavedBtn');
  if (!box || !btn) return;
  if (!open && _sxSavedNaming) { _sxSavedNaming = false; _sxCmpSavedPaint(); }
  box.hidden = !open;
  btn.setAttribute('aria-expanded', String(open));
}
document.getElementById('sxCmpSavedBtn')?.addEventListener('click', () => _sxCmpSavedOpen(document.getElementById('sxCmpSaved').hidden));
// A click anywhere else, or Escape, closes it. A click on a button the menu
// has just repainted is no longer on the page: that one counts as inside.
document.addEventListener('click', e => {
  const box = document.getElementById('sxCmpSaved');
  if (!box || box.hidden || !e.target.isConnected || e.target.closest('.sx-saved-menu, .dc-confirm, [role="dialog"]')) return;
  _sxCmpSavedOpen(false);
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape' || document.getElementById('sxCmpSaved')?.hidden !== false || e.target.id === 'sxSavedName') return;
  _sxCmpSavedOpen(false);
  document.getElementById('sxCmpSavedBtn')?.focus();
});

function _sxCmpSavedAdd() {
  const name = (document.getElementById('sxSavedName')?.value || '').trim();
  _sxSavedNaming = false;
  if (name) {
    sxCmpSaved.push({ id: Date.now().toString(36), name: name.slice(0, 40), type: sxCmp.type, picks: _sxCmpPicks().slice() });
    _sxCmpSavedStore();
  }
  _sxCmpSavedPaint();
}

document.getElementById('sxCmpSaved')?.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  if (b.dataset.sload) {
    const set = sxCmpSaved.find(x => x.id === b.dataset.sload);
    if (!set) return;
    sxCmp.picks[sxCmp.type] = set.picks.slice(0, SX_CMP_MAX);
    _sxCmpSave();
    _sxCmpSavedOpen(false);
    sxRenderCompare();
  } else if (b.dataset.sdel) {
    const set = sxCmpSaved.find(x => x.id === b.dataset.sdel);
    if (!set) return;
    const go = () => {
      sxCmpSaved = sxCmpSaved.filter(x => x.id !== set.id);
      _sxCmpSavedDel[set.id] = Date.now();   // gone on every device, not only here
      try { localStorage.setItem('dc_sxCmpSavedDel', JSON.stringify(_sxCmpSavedDel)); } catch (e) { }
      _sxCmpSavedStore(); _sxCmpSavedPaint();
    };
    if (typeof window.dcConfirmBox === 'function') window.dcConfirmBox(t('sx_saved_del_title'), t('sx_saved_del_text').replace('{name}', set.name), t('sx_saved_del_ok'), go);
  } else if (b.dataset.sact === 'save') { _sxSavedNaming = true; _sxCmpSavedPaint(); }
  else if (b.dataset.sact === 'ok') _sxCmpSavedAdd();
  else if (b.dataset.sact === 'cancel') { _sxSavedNaming = false; _sxCmpSavedPaint(); }
});
document.getElementById('sxCmpSaved')?.addEventListener('keydown', e => {
  if (e.target.id !== 'sxSavedName') return;
  if (e.key === 'Enter') { e.preventDefault(); _sxCmpSavedAdd(); }
  else if (e.key === 'Escape') { _sxSavedNaming = false; _sxCmpSavedPaint(); }
});

// ── More under the chart (phase 17) ───────────────────────────────────────
/* Cards under the Compare studio, shown in every mode (the race too):
     step 2  a summary line and the head-to-head table
   One pass over the plays (_sxCmpTally) feeds all of them; it is kept until
   the type, the picks, the range or the data change, so sorting the table
   or switching a card doesn't go through the plays again. Years cover
   whole years; the race counts over its own range, like its picks. */

// The range the cards count over: the race's own in Race mode
function _sxCmpRange() {
  if (sxCmp.mode === 'race') {
    const f = document.getElementById('raceFrom')?.value, to = document.getElementById('raceTo')?.value;
    return { fromTs: f ? new Date(f + 'T00:00:00').getTime() : -Infinity, toTs: to ? new Date(to + 'T23:59:59').getTime() : Infinity };
  }
  return graphRangeTs();
}

// "2026-03" for a date (the month key used all through the tally)
const _sxMonthKey = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');

let _sxCT = null;
function _sxCmpTally(type, picks) {
  const { fromTs, toTs } = type === 'years' ? { fromTs: -Infinity, toTs: Infinity } : _sxCmpRange();
  const gen = _sxIndex().gen + '|' + type + '|' + picks.join('\u0001') + '|' + fromTs + '|' + toTs + '|' + weekStartDay;
  if (_sxCT && _sxCT.gen === gen) return _sxCT;
  const pi = new Map(picks.map((k, i) => [k, i]));
  const per = picks.map(() => ({
    plays: 0, days: new Map(), months: new Map(), hours: new Array(24).fill(0), dow: new Array(7).fill(0),
    songs: new Map(), artists: new Set(), firstTs: Infinity, lastTs: -Infinity,
  }));
  const dayKey = _sxDayKeyer();
  let minTs = Infinity, maxTs = -Infinity;
  for (const p of allPlays) {
    const d = tzDateOf(p), ts = d.getTime();
    if (ts < fromTs || ts > toTs) continue;
    const keys = type === 'years' ? [String(d.getFullYear())] : _sxPlayKeys(type, p);
    let dk = null;
    for (const k of keys) {
      const i = pi.get(k);
      if (i === undefined) continue;
      const o = per[i];
      o.plays++;
      if (dk === null) dk = dayKey(d);
      o.days.set(dk, (o.days.get(dk) || 0) + 1);
      const mk = _sxMonthKey(d);
      o.months.set(mk, (o.months.get(mk) || 0) + 1);
      o.hours[d.getHours()]++;
      o.dow[d.getDay()]++;
      const sk = songKey(p);
      const so = o.songs.get(sk);
      if (so) so.n++; else o.songs.set(sk, { n: 1, p });
      for (const a of p.artists) o.artists.add(a);
      if (ts < o.firstTs) o.firstTs = ts;
      if (ts > o.lastTs) o.lastTs = ts;
      if (ts < minTs) minTs = ts;
      if (ts > maxTs) maxTs = ts;
    }
  }
  // Longest run of days in a row with a play, and when it ended
  const dayNo = k => Math.round(new Date(k + 'T00:00:00').getTime() / _SX_DAY);
  for (const o of per) {
    const ns = [...o.days.keys()].map(dayNo).sort((a, b) => a - b);
    let best = ns.length ? 1 : 0, run = 1;
    for (let j = 1; j < ns.length; j++) { run = ns[j] === ns[j - 1] + 1 ? run + 1 : 1; if (run > best) best = run; }
    o.streak = best;
    let bm = null, bn = 0;
    o.months.forEach((n, m) => { if (n > bn || (n === bn && m < bm)) { bn = n; bm = m; } });
    o.bestMonth = bm; o.bestMonthN = bn;
  }
  // Weeks at #1 on the weekly chart inside the range (not for years)
  if (type !== 'years') {
    const wk = (_crFull('week').result || {})[type] || {};
    picks.forEach((k, i) => {
      const e = wk[k];
      per[i].ones = e ? e.entries.filter(x => x.rank === 1 && (s => s >= fromTs - 6 * _SX_DAY && s <= toTs)(new Date(x.periodKey + 'T00:00:00').getTime())).length : 0;
    });
    if (!firstSeenMaps) firstSeenMaps = buildFirstSeenMaps();
    const fm = type === 'artists' ? firstSeenMaps.artistFirst : type === 'songs' ? firstSeenMaps.songFirst : firstSeenMaps.albumFirst;
    picks.forEach((k, i) => { per[i].firstEver = fm[k] ? fm[k].getTime() : null; });
  } else {
    // Years: songs heard for the first time that year
    if (!firstSeenMaps) firstSeenMaps = buildFirstSeenMaps();
    per.forEach(o => { o.news = 0; });
    for (const d of Object.values(firstSeenMaps.songFirst)) { const i = pi.get(String(d.getFullYear())); if (i !== undefined) per[i].news++; }
  }
  const total = per.reduce((s, o) => s + o.plays, 0);
  return (_sxCT = { gen, type, picks, per, total, fromTs, toTs, minTs, maxTs });
}

// "Mar 2026" for a month key
function _sxMonthLabel(mk, long) {
  if (!mk) return '–';
  const [y, m] = mk.split('-');
  return _sxFmt(long ? 'my-long' : 'my', { month: long ? 'long' : 'short', year: 'numeric' }).format(new Date(+y, +m - 1, 1));
}

// The name of a pick, as a link to its details window (years: plain)
function _sxCmpName(type, k, i, name) {
  const dot = `<i class="sx-cmp-dot" style="background:${_sxCmpColor(i)}"></i>`;
  if (type === 'years') return `<span class="sx-cmp-name">${dot}<b>${esc(name)}</b></span>`;
  const fn = type === 'songs' ? 'openSongModal' : type === 'albums' ? 'openAlbumModal' : 'openArtistModal';
  const sub = type !== 'artists' ? (_sxIndex()[type].get(k) || {}).sub : '';
  return `<button type="button" class="sx-cmp-name" onclick="${fn}(${esc(JSON.stringify(k))})">${dot}` +
    `<span><b>${esc(name)}</b>${sub ? `<em>${esc(sub)}</em>` : ''}</span></button>`;
}

// A card under the studio
function _sxCmpCard(cls, title, sub, body, tools) {
  return `<section class="dc-card graph-card sx-ov-card sx-cmp-card ${cls}">` +
    `<div class="sx-ov-head"><div><h3 class="graph-card-title">${esc(title)}</h3>` +
    (sub ? `<div class="graph-card-sub">${esc(sub)}</div>` : '') + `</div>${tools || ''}</div>${body}</section>`;
}

// The head-to-head table's columns: [id, label key, value, shown as]
function _sxH2HCols(type) {
  const n = v => (v || 0).toLocaleString();
  const cols = [
    ['plays', 'sx_h2h_plays', o => o.plays, o => n(o.plays)],
    ['share', 'sx_h2h_share', (o, T) => T.total ? o.plays / T.total : 0, (o, T) => (T.total ? Math.round(o.plays / T.total * 100) : 0) + '%'],
  ];
  if (type === 'years') {
    cols.push(['artists', 'sx_h2h_artists', o => o.artists.size, o => n(o.artists.size)]);
    cols.push(['news', 'sx_h2h_new', o => o.news, o => n(o.news)]);
  } else {
    // Earliest first play sorts first, so its value is the negative time
    cols.push(['first', 'sx_h2h_first', o => o.firstEver == null ? -Infinity : -o.firstEver, o => o.firstEver == null ? '–' : _sxDate(o.firstEver)]);
    cols.push(['ones', 'sx_h2h_ones', o => o.ones, o => n(o.ones)]);
  }
  cols.push(['month', 'sx_h2h_month', o => o.bestMonthN, o => o.bestMonth ? `${_sxMonthLabel(o.bestMonth)} <small>${n(o.bestMonthN)}</small>` : '–']);
  cols.push(['streak', 'sx_h2h_streak', o => o.streak, o => o.streak ? t('sx_h2h_days').replace('{n}', n(o.streak)) : '–']);
  // Songs played (a song: the days it was played on)
  if (type === 'songs') cols.push(['days', 'sx_h2h_daysplayed', o => o.days.size, o => n(o.days.size)]);
  else cols.push(['songs', 'sx_h2h_songs', o => o.songs.size, o => n(o.songs.size)]);
  return cols;
}

let sxH2HSort = { col: 'plays', dir: -1 };

// "Taylor Swift leads with 38% of these plays, 120 ahead of Sia."
function _sxCmpSummary(T, names) {
  const order = T.per.map((o, i) => i).sort((a, b) => T.per[b].plays - T.per[a].plays);
  const a = order[0], b = order[1];
  if (!T.per[a].plays) return `<p class="sx-cmp-summary">${esc(t('sx_sum_none'))}</p>`;
  const who = i => `<b style="color:${_sxCmpColor(i)}">${esc(names[i])}</b>`;
  // The text is escaped first, then the names (already safe HTML) go in
  let line;
  if (b === undefined) line = esc(t('sx_sum_one')).replace('{n}', T.per[a].plays.toLocaleString());
  else {
    const gap = T.per[a].plays - T.per[b].plays;
    line = esc(t(gap ? 'sx_sum_lead' : 'sx_sum_tie')).replace('{pct}', Math.round(T.per[a].plays / T.total * 100))
      .replace('{n}', gap.toLocaleString()).replace('{b}', who(b));
  }
  // Phase 18 step 4: one strip under the sentence, split by each pick's
  // share of the plays, biggest first (a label on pieces wide enough)
  const bar = T.picks.length > 1 ? `<div class="sx-sharebar" role="img" aria-label="${esc(order.filter(i => T.per[i].plays).map(i => names[i] + ' ' + Math.round(T.per[i].plays / T.total * 100) + '%').join(', '))}">` +
    order.filter(i => T.per[i].plays).map(i => {
      const pct = T.per[i].plays / T.total * 100;
      return `<i style="flex:${pct.toFixed(3)} 1 0;--c:${_sxCmpColor(i)}" title="${esc(names[i] + ' · ' + Math.round(pct) + '%')}">${pct >= 9 ? `<span>${Math.round(pct)}%</span>` : ''}</i>`;
    }).join('') + '</div>' : '';
  return `<p class="sx-cmp-summary">${line.replace('{a}', who(a))}</p>${bar}`;
}

function _sxCmpH2H(T, names) {
  const cols = _sxH2HCols(T.type);
  const sc = cols.find(c => c[0] === sxH2HSort.col) || cols[0];
  const rows = T.per.map((o, i) => i).sort((a, b) => (sc[2](T.per[b], T) - sc[2](T.per[a], T)) * (sxH2HSort.dir < 0 ? 1 : -1) || a - b);
  // The best value in each column gets the pick's colour
  const best = cols.map(c => { let bi = -1, bv = -Infinity; T.per.forEach((o, i) => { const v = c[2](o, T); if (o.plays && v > bv) { bv = v; bi = i; } }); return bi; });
  const head = `<tr><th scope="col">${esc(t('sx_h2h_name_' + T.type))}</th>` + cols.map(c => {
    const on = c[0] === sxH2HSort.col;
    return `<th scope="col" aria-sort="${on ? (sxH2HSort.dir < 0 ? 'descending' : 'ascending') : 'none'}">` +
      `<button type="button" data-h2h="${c[0]}" class="${on ? 'is-on' : ''}">${esc(t(c[1]))}${on ? (sxH2HSort.dir < 0 ? ' ↓' : ' ↑') : ''}</button></th>`;
  }).join('') + '</tr>';
  // Phase 18 step 4: a place number by the current sort, a bar under each
  // play count, the best in each column as a tinted badge, and a label on
  // each cell for the phone layout (a card per row)
  const maxPlays = Math.max(1, ...T.per.map(o => o.plays));
  const body = rows.map((i, pos) => `<tr style="--c:${_sxCmpColor(i)}"><th scope="row"><span class="sx-h2h-who"><span class="sx-h2h-pos">${pos + 1}</span>${_sxCmpName(T.type, T.picks[i], i, names[i])}</span></th>` +
    cols.map((c, ci) => {
      const isBest = best[ci] === i && T.picks.length > 1;
      const val = isBest ? `<span class="sx-h2h-best">${c[3](T.per[i], T)}</span>` : c[3](T.per[i], T);
      const bar = c[0] === 'plays' ? `<span class="sx-h2h-bar" aria-hidden="true"><i style="width:${Math.max(1, Math.round(T.per[i].plays / maxPlays * 100))}%"></i></span>` : '';
      return `<td data-label="${esc(t(c[1]))}"${isBest ? ' class="is-best"' : ''}>${val}${bar}</td>`;
    }).join('') + '</tr>').join('');
  return `<div class="sx-h2h-wrap"><table class="sx-h2h"><thead>${head}</thead><tbody>${body}</tbody></table></div>`;
}

// ── Who was on top (step 3) ──
/* The range cut into months (weeks when it is four months or less; years:
   January to December), with each pick's plays per piece, worked out from
   the tally's day counts. */
function _sxCmpBuckets(T) {
  if (T.bk) return T.bk;
  let unit, keys, keyOf;
  if (T.type === 'years') {
    unit = 'month';
    keys = Array.from({ length: 12 }, (_, m) => String(m + 1).padStart(2, '0'));
    keyOf = dk => dk.slice(5, 7);
  } else {
    const from = Math.max(T.fromTs, T.minTs), to = Math.min(T.toTs, T.maxTs);
    unit = to - from <= 122 * _SX_DAY ? 'week' : 'month';
    keyOf = unit === 'week' ? dk => _sxWeekKey(new Date(dk + 'T00:00:00')) : dk => dk.slice(0, 7);
    keys = [];
    if (isFinite(from) && isFinite(to)) {
      const d = new Date(from);
      const end = unit === 'week' ? _sxWeekKey(new Date(to)) : _sxMonthKey(new Date(to));
      let k = unit === 'week' ? _sxWeekKey(d) : _sxMonthKey(d);
      const step = unit === 'week'
        ? x => { const n = new Date(x + 'T00:00:00'); n.setDate(n.getDate() + 7); return localDateStr(n); }
        : x => { const [y, m] = x.split('-').map(Number); return m === 12 ? (y + 1) + '-01' : y + '-' + String(m + 1).padStart(2, '0'); };
      while (k <= end && keys.length < 2000) { keys.push(k); k = step(k); }
    }
  }
  const counts = T.per.map(o => {
    const m = new Map();
    o.days.forEach((n, dk) => { const k = keyOf(dk); m.set(k, (m.get(k) || 0) + n); });
    return m;
  });
  const label = k => T.type === 'years'
    ? _sxFmt('mon', { month: 'short' }).format(new Date(2001, +k - 1, 1))
    : unit === 'week' ? t('sx_own_week_of').replace('{d}', _sxDate(new Date(k + 'T00:00:00').getTime())) : _sxMonthLabel(k);
  return (T.bk = { unit, keys, counts, label });
}

function _sxCmpOwners(T, names) {
  const B = _sxCmpBuckets(T);
  if (!B.keys.length) return '';
  const n = T.picks.length;
  // Each piece goes to the pick with the most plays in it (a tie: the
  // pick listed first); pieces nobody played in stay empty
  const won = new Array(n).fill(0);
  // Phase 18 step 5: a block is as strong as its win was clear (the
  // winner's share of that piece's plays among the picks), and its hover
  // box names the winner, the plays and the runner-up
  const blocks = B.keys.map(k => {
    let bi = -1, bv = 0, sum = 0, ri = -1, rv = 0;
    for (let i = 0; i < n; i++) {
      const v = B.counts[i].get(k) || 0;
      sum += v;
      if (v > bv) { ri = bi; rv = bv; bv = v; bi = i; } else if (v > rv) { rv = v; ri = i; }
    }
    if (bi >= 0) won[bi]++;
    if (bi < 0) return `<i class="is-empty" data-tip="${esc(B.label(k) + '\n' + t('sx_own_nobody'))}"></i>`;
    const share = bv / sum;
    const tip = `${B.label(k)}\n${names[bi]} · ${t('sx_n_plays').replace('{n}', bv.toLocaleString())} (${Math.round(share * 100)}%)` +
      (ri >= 0 && rv ? `\n${t('sx_own_next')} ${names[ri]} · ${rv.toLocaleString()}` : '');
    return `<i style="--c:${_sxCmpColor(bi)};--o:${(0.62 + 0.38 * Math.min(1, (share - 1 / n) / (1 - 1 / n || 1))).toFixed(2)}" data-tip="${esc(tip)}"></i>`;
  }).join('');
  // Marks under the strip: each new year (each new month for weeks, each
  // month for years), skipping marks that would sit too close together
  const marks = [];
  let last = -1;
  B.keys.forEach((k, j) => {
    const lab = T.type === 'years' ? B.label(k) : B.unit === 'week' ? (j === 0 || k.slice(5, 7) !== B.keys[j - 1].slice(5, 7) ? _sxFmt('mon', { month: 'short' }).format(new Date(k + 'T00:00:00')) : null)
      : (j === 0 || k.slice(0, 4) !== B.keys[j - 1].slice(0, 4) ? k.slice(0, 4) : null);
    if (lab == null) return;
    if (last >= 0 && (j - last) / B.keys.length < 0.055) return;
    marks.push(`<span style="left:${(j / B.keys.length * 100).toFixed(2)}%">${esc(lab)}</span>`);
    last = j;
  });
  // Months (weeks) won, as a ranked list with a bar each
  const wmax = Math.max(1, ...won);
  const legend = won.map((w, i) => [w, i]).filter(x => x[0]).sort((a, b) => b[0] - a[0])
    .map(([w, i]) => `<li style="--c:${_sxCmpColor(i)}"><span class="sx-own-who"><i class="sx-cmp-dot"></i>${esc(names[i])}</span><b>${w.toLocaleString()}</b>` +
      `<span class="sx-own-wbar" aria-hidden="true"><i style="width:${Math.round(w / wmax * 100)}%"></i></span></li>`).join('');
  const unitKey = T.type === 'years' ? 'sx_own_won_months' : B.unit === 'week' ? 'sx_own_won_weeks' : 'sx_own_won_months';
  return `<div class="sx-own"><div class="sx-own-strip" role="img" aria-label="${esc(t('sx_own_title'))}">${blocks}</div>` +
    `<div class="sx-own-marks" aria-hidden="true">${marks.join('')}</div><div class="sx-own-tip" hidden></div>` +
    `<div class="sx-own-legend"><span>${esc(t(unitKey))}</span><ul>${legend}</ul></div></div>`;
}

// The hover box of Who was on top's strip and of the habit cells (phase 18
// steps 5 and 7): one box per card, placed under the block or cell under
// the pointer (or the finger), kept inside the card
function _sxOwnTip(e) {
  const blk = e.target.closest && e.target.closest('.sx-own-strip i, .sx-hab i[data-tip]');
  const own = e.target.closest && e.target.closest('.sx-own, .sx-hab-box');
  const tip = own && own.querySelector(':scope > .sx-own-tip');
  if (!tip) return;
  if (!blk || !blk.dataset.tip) { tip.hidden = true; return; }
  const lines = blk.dataset.tip.split('\n');
  tip.innerHTML = `<b>${esc(lines[0].charAt(0).toUpperCase() + lines[0].slice(1))}</b>` + lines.slice(1).map(l => `<span>${esc(l)}</span>`).join('');
  // The colour comes from the block, or from the habit cell's row
  const c = blk.style.getPropertyValue('--c') || (blk.closest('[style*="--c"]') || blk).style.getPropertyValue('--c');
  if (c) tip.style.setProperty('--c', c); else tip.style.removeProperty('--c');
  tip.hidden = false;
  const or = own.getBoundingClientRect(), br = blk.getBoundingClientRect();
  const x = Math.max(tip.offsetWidth / 2, Math.min(or.width - tip.offsetWidth / 2, br.left + br.width / 2 - or.left));
  tip.style.left = x + 'px';
  tip.style.top = (br.bottom - or.top + 8) + 'px';
}
// Right after a touch the browser may send mouse events from elsewhere,
// which would hide the box the tap just opened: those are ignored
let _sxTouchT = 0;
document.getElementById('sxCmpMore')?.addEventListener('touchstart', () => { _sxTouchT = Date.now(); }, { passive: true });
document.getElementById('sxCmpMore')?.addEventListener('mouseover', e => { if (Date.now() - _sxTouchT > 800) _sxOwnTip(e); });
// A tap on a block or cell opens its box; a tap anywhere else closes them
document.getElementById('sxCmpMore')?.addEventListener('click', e => {
  if (e.target.closest('.sx-own-strip, .sx-hab')) _sxOwnTip(e);
  else document.querySelectorAll('#sxCmpMore .sx-own-tip').forEach(x => { x.hidden = true; });
});
document.getElementById('sxCmpMore')?.addEventListener('mouseleave', () => document.querySelectorAll('.sx-own-tip').forEach(x => { x.hidden = true; }));

/* Every time the lead on the running total changed hands, piece by piece.
   A tie keeps the leader it had. */
function _sxCmpLeads(T, names) {
  const B = _sxCmpBuckets(T);
  const n = T.picks.length, run = new Array(n).fill(0);
  const ev = [];
  let lead = -1;
  for (const k of B.keys) {
    for (let i = 0; i < n; i++) run[i] += B.counts[i].get(k) || 0;
    let bi = lead, bv = lead >= 0 ? run[lead] : 0;
    for (let i = 0; i < n; i++) if (run[i] > bv) { bv = run[i]; bi = i; }
    if (bi !== lead && bi >= 0) { ev.push({ k, from: lead, to: bi, gap: bv - (lead >= 0 ? run[lead] : 0) }); lead = bi; }
  }
  return ev;
}

function _sxCmpLeadsHtml(T, names) {
  if (T.picks.length < 2) return '';
  const B = _sxCmpBuckets(T), ev = _sxCmpLeads(T, names);
  if (!ev.length) return '';
  const who = i => `<b style="color:${_sxCmpColor(i)}">${esc(names[i])}</b>`;
  const MAX = 8;
  const shown = ev.slice(-MAX).reverse();
  const items = shown.map(e => {
    const line = e.from < 0 ? esc(t('sx_lead_first')).replace('{a}', who(e.to))
      : esc(t('sx_lead_pass')).replace('{a}', who(e.to)).replace('{b}', who(e.from));
    const when = T.type === 'years' ? t('sx_lead_by').replace('{m}', B.label(e.k)) : B.label(e.k);
    return `<li style="--c:${_sxCmpColor(e.to)}"><span class="sx-lead-when">${esc(when)}</span><span class="sx-lead-what">${line}</span></li>`;
  }).join('');
  const changes = ev.length - 1;
  const head = changes ? t(changes === 1 ? 'sx_lead_count1' : 'sx_lead_count').replace('{n}', changes) : t('sx_lead_never').replace('{a}', '\u0001');
  const more = ev.length > MAX ? `<p class="sx-note">${esc(t('sx_lead_more').replace('{n}', ev.length - MAX))}</p>` : '';
  return `<div class="sx-leads"><p class="sx-leads-head">${esc(head).replace('\u0001', who(ev[0].to))}</p><ol class="sx-leads-list">${items}</ol>${more}</div>`;
}

// ── Biggest gaps (step 4) ──
/* Four tiles, from the same pieces as Who was on top:
     Closest race     the two picks whose totals are nearest
     Biggest lead     the widest gap between #1 and #2 on the running total
     Fastest rise     the biggest jump from one piece to the next
     Longest in front the pick that led the running total for most pieces */
function _sxCmpGaps(T, names) {
  const n = T.picks.length;
  if (n < 2 || !T.total) return '';
  const B = _sxCmpBuckets(T);
  const who = i => `<b style="color:${_sxCmpColor(i)}">${esc(names[i])}</b>`;
  // Phase 18 step 6: each tile has an emoji, a wash in its main pick's
  // colour (c) and, where it helps, a small meter (two bars, or a part of
  // a whole) under the number
  const tile = (label, what, val, foot, o = {}) => `<div class="sx-gap"${o.c != null ? ` style="--c:${_sxCmpColor(o.c)}"` : ''}>` +
    `<span class="sx-gap-label">${esc(label)}</span>${o.emoji ? `<span class="sx-gap-emoji" aria-hidden="true">${o.emoji}</span>` : ''}` +
    `<div class="sx-gap-what">${what}</div><div class="sx-gap-val">${esc(val)}</div>${o.meter || ''}` +
    `${foot ? `<div class="sx-gap-foot">${esc(foot)}</div>` : ''}</div>`;
  // Two bars side by side, as long as each one's total
  const pair = (a, b, va, vb) => {
    const m = Math.max(va, vb, 1);
    return `<div class="sx-gap-pair" aria-hidden="true"><i style="width:${Math.round(va / m * 100)}%;background:${_sxCmpColor(a)}"></i><i style="width:${Math.round(vb / m * 100)}%;background:${_sxCmpColor(b)}"></i></div>`;
  };
  const tiles = [];
  // Closest race: nearest totals among the picks that were played
  const played = T.per.map((o, i) => i).filter(i => T.per[i].plays).sort((a, b) => T.per[b].plays - T.per[a].plays);
  if (played.length >= 2) {
    let a = played[0], b = played[1];
    for (let j = 1; j < played.length; j++) {
      const x = played[j - 1], y = played[j];
      if (T.per[x].plays - T.per[y].plays < T.per[a].plays - T.per[b].plays) { a = x; b = y; }
    }
    const d = T.per[a].plays - T.per[b].plays;
    tiles.push(tile(t('sx_gap_close'), `${who(a)} <span>${esc(t('sx_gap_and'))}</span> ${who(b)}`,
      d ? t('sx_gap_apart').replace('{n}', d.toLocaleString()) : t('sx_gap_level'), '',
      { emoji: '🤏', c: a, meter: pair(a, b, T.per[a].plays, T.per[b].plays) }));
  }
  // Running totals piece by piece: the biggest lead, and time in front
  const run = new Array(n).fill(0), front = new Array(n).fill(0);
  let big = null;
  for (const k of B.keys) {
    for (let i = 0; i < n; i++) run[i] += B.counts[i].get(k) || 0;
    let f = -1, s = -1;
    for (let i = 0; i < n; i++) {
      if (f < 0 || run[i] > run[f]) { s = f; f = i; } else if (s < 0 || run[i] > run[s]) s = i;
    }
    if (!run[f]) continue;
    front[f]++;
    const gap = run[f] - run[s];
    if (!big || gap > big.gap) big = { k, f, s, gap, va: run[f], vb: run[s] };
  }
  if (big && big.gap) tiles.push(tile(t('sx_gap_lead'), `${who(big.f)} <span>${esc(t('sx_gap_over'))}</span> ${who(big.s)}`,
    t('sx_n_plays').replace('{n}', big.gap.toLocaleString()), (T.type === 'years' ? t('sx_lead_by').replace('{m}', B.label(big.k)) : B.label(big.k)),
    { emoji: '🏁', c: big.f, meter: pair(big.f, big.s, big.va, big.vb) }));
  // Fastest rise: the biggest jump on the piece before
  let rise = null;
  for (let i = 0; i < n; i++) {
    for (let j = 1; j < B.keys.length; j++) {
      const d = (B.counts[i].get(B.keys[j]) || 0) - (B.counts[i].get(B.keys[j - 1]) || 0);
      if (d > 0 && (!rise || d > rise.d)) rise = { i, j, d, before: B.counts[i].get(B.keys[j - 1]) || 0 };
    }
  }
  if (rise) tiles.push(tile(t('sx_gap_rise'), who(rise.i), '+' + t('sx_n_plays').replace('{n}', rise.d.toLocaleString()),
    t('sx_gap_rise_when').replace('{a}', B.label(B.keys[rise.j])).replace('{b}', B.label(B.keys[rise.j - 1])),
    { emoji: '🚀', c: rise.i, meter: `<div class="sx-gap-pair is-rise" aria-hidden="true"><i style="width:${Math.round(rise.before / (rise.before + rise.d) * 100)}%;background:${_sxCmpColor(rise.i)}"></i><i style="width:100%;background:${_sxCmpColor(rise.i)}"></i></div>` }));
  // Longest in front
  let lf = 0;
  front.forEach((v, i) => { if (v > front[lf]) lf = i; });
  if (front[lf]) {
    const unitKey = T.type === 'years' || B.unit === 'month' ? 'sx_gap_front_m' : 'sx_gap_front_w';
    tiles.push(tile(t('sx_gap_front'), who(lf), t(unitKey).replace('{n}', front[lf]).replace('{of}', B.keys.length), '',
      { emoji: '👑', c: lf, meter: `<div class="sx-gap-part" aria-hidden="true"><i style="width:${Math.round(front[lf] / B.keys.length * 100)}%"></i></div>` }));
  }
  return tiles.length ? `<div class="sx-gaps">${tiles.join('')}</div>` : '';
}

// ── 1-vs-1 (step 5) ──
/* With exactly two picks: both names and pictures at the top, then one row
   per measure with the two values and mirrored bars, the winner of each row
   in its colour, and the score of rows won ("Taylor Swift wins 5–2").
   Tied rows count for nobody. */
let _sxVsArts = [];
// Top songs' covers, filled after the cards are on the page (phase 18 step 6)
let _sxTsArts = [];
function _sxCmpVsSide(T, i, names) {
  const k = T.picks[i], type = T.type;
  const o = _sxIndex()[type].get(k) || {};
  let pic = '';
  if (type === 'years') pic = `<span class="sx-vs-year" style="--c:${_sxCmpColor(i)}">${esc(k)}</span>`;
  else {
    const any = T.per[i].songs.values().next().value;
    const e = {
      key: k, title: names[i],
      artist: type === 'artists' ? names[i] : type === 'albums' ? (k.split('|||')[1] || o.sub) : o.sub,
      album: type === 'albums' ? names[i] : any ? any.p.album : '',
    };
    const a = _sxTop5Art(type, e, 'sx-vs-art');
    _sxVsArts.push([type, e, a.id]);
    pic = `<button type="button" class="sx-vs-pic" style="--c:${_sxCmpColor(i)}" onclick="${_sxOpenJs(type, e)}" aria-label="${esc(names[i])}">${a.html}</button>`;
  }
  return `<div class="sx-vs-side${i ? ' is-right' : ''}">${pic}<div class="sx-vs-who">${_sxCmpName(type, k, i, names[i])}</div></div>`;
}

function _sxCmpVs(T, names) {
  if (T.picks.length !== 2 || !T.total) return '';
  const [A, B] = T.per;
  const won = _sxCmpBucketsWon(T);
  const rows = [
    ['sx_h2h_plays', o => o.plays],
    ...(T.type === 'years'
      ? [['sx_h2h_artists', o => o.artists.size], ['sx_h2h_new', o => o.news]]
      : [['sx_h2h_ones', o => o.ones]]),
    [T.type === 'years' || _sxCmpBuckets(T).unit === 'month' ? 'sx_own_won_months' : 'sx_own_won_weeks', (o, i) => won[i]],
    ['sx_vs_bestmonth', o => o.bestMonthN],
    ['sx_h2h_streak', o => o.streak],
    ['sx_vs_days', o => o.days.size],
    T.type === 'songs' ? null : ['sx_h2h_songs', o => o.songs.size],
  ].filter(Boolean);
  let sa = 0, sb = 0;
  const body = rows.map(([key, f]) => {
    const a = f(A, 0) || 0, b = f(B, 1) || 0, max = Math.max(a, b, 1);
    if (a > b) sa++; else if (b > a) sb++;
    const cell = (v, i, win) => `<span class="sx-vs-v${win ? ' is-win' : ''}" style="--c:${_sxCmpColor(i)}">${v.toLocaleString()}</span>`;
    const bar = (v, i, win) => `<span class="sx-vs-bar${i ? ' is-right' : ''}"><i style="width:${Math.round(v / max * 100)}%;background:${_sxCmpColor(i)}${win ? '' : ';opacity:.45'}"></i></span>`;
    return `<li>${cell(a, 0, a > b)}${bar(a, 0, a > b)}<span class="sx-vs-label">${esc(t(key))}</span>${bar(b, 1, b > a)}${cell(b, 1, b > a)}</li>`;
  }).join('');
  const who = i => `<b style="color:${_sxCmpColor(i)}">${esc(names[i])}</b>`;
  const score = sa === sb
    ? esc(t('sx_vs_draw')).replace('{n}', sa)
    : esc(t('sx_vs_wins')).replace('{a}', who(sa > sb ? 0 : 1)).replace('{s}', Math.max(sa, sb) + '–' + Math.min(sa, sb));
  _sxVsArts = [];
  const head = `<div class="sx-vs-head">${_sxCmpVsSide(T, 0, names)}<span class="sx-vs-x">${esc(t('sx_vs_x'))}</span>${_sxCmpVsSide(T, 1, names)}</div>`;
  return head + `<p class="sx-vs-score">${score}</p><ol class="sx-vs-rows">${body}</ol>`;
}

// How many months / weeks each pick won (Who was on top's legend numbers)
function _sxCmpBucketsWon(T) {
  const B = _sxCmpBuckets(T), won = new Array(T.picks.length).fill(0);
  for (const k of B.keys) {
    let bi = -1, bv = 0;
    for (let i = 0; i < T.picks.length; i++) { const v = B.counts[i].get(k) || 0; if (v > bv) { bv = v; bi = i; } }
    if (bi >= 0) won[bi]++;
  }
  return won;
}

// ── Top songs side by side (step 6) ──
/* Each pick's three most played songs in the range, one small column per
   pick (artists, albums and years; a song has no songs of its own). A row
   opens the song's details. The line under the title is the album for an
   artist's songs and the artist otherwise. */
function _sxCmpTopSongs(T, names) {
  if (T.type === 'songs' || !T.total) return '';
  // Phase 18 step 6: each pick is a small card. Its #1 song leads with a
  // big cover, #2 and #3 follow as rows with small covers; each song has a
  // bar as long as its plays against that pick's #1. Covers load once the
  // HTML is on the page (_sxTsArts, see _sxCmpMore).
  _sxTsArts = [];
  const cols = T.per.map((o, i) => {
    if (!o.plays) return '';
    const top = [...o.songs.entries()].sort((a, b) => b[1].n - a[1].n || a[1].p.title.localeCompare(b[1].p.title)).slice(0, 3);
    const max = top.length ? top[0][1].n : 1;
    const rows = top.map(([sk, x], j) => {
      const sub = T.type === 'artists' ? (x.p.album && x.p.album !== '—' ? x.p.album : '') : x.p.artist;
      const e = { key: sk, title: x.p.title, artist: x.p.artist, album: x.p.album || '' };
      const a = _sxTop5Art('songs', e, j ? 'sx-ts-art' : 'sx-ts-art is-big');
      _sxTsArts.push(['songs', e, a.id]);
      return `<li${j ? '' : ' class="is-top"'}><button type="button" class="sx-ts-row" onclick="openSongModal(${esc(JSON.stringify(sk))})">` +
        `${a.html}<span class="sx-ts-t"><b>${esc(x.p.title)}</b>${sub ? `<span>${esc(sub)}</span>` : ''}` +
        `<span class="sx-ts-bar" aria-hidden="true"><i style="width:${Math.max(4, Math.round(x.n / max * 100))}%"></i></span></span>` +
        `<span class="sx-ts-v"><b>${x.n.toLocaleString()}</b><span class="sx-ts-n">#${j + 1}</span></span></button></li>`;
    }).join('');
    return `<div class="sx-ts-col" style="--c:${_sxCmpColor(i)}"><div class="sx-ts-head">${_sxCmpName(T.type, T.picks[i], i, names[i])}` +
      `<span class="sx-ts-total">${esc(t('sx_n_plays').replace('{n}', o.plays.toLocaleString()))}</span></div><ol class="sx-ts-list">${rows}</ol></div>`;
  }).join('');
  return `<div class="sx-ts">${cols}</div>`;
}

// ── Listening habits (step 7) ──
/* When each pick gets played: a row of 24 hour cells and a row of 7 day
   cells per pick, each cell as strong as its share of that pick's own
   plays (so a small pick's habits read as clearly as a big one's). Above
   them, which pick is your morning one, your night one and your weekend
   one: the biggest share of plays from 5:00 to 11:59, from 21:00 to 4:59,
   and on Saturday and Sunday. Picks with fewer than 10 plays sit those out. */
function _sxCmpHabits(T, names) {
  if (!T.total) return '';
  const who = i => `<b style="color:${_sxCmpColor(i)}">${esc(names[i])}</b>`;
  const share = (o, f) => o.plays ? f(o) / o.plays : 0;
  const morning = o => o.hours.slice(5, 12).reduce((a, b) => a + b, 0);
  const night = o => o.hours.slice(21).reduce((a, b) => a + b, 0) + o.hours.slice(0, 5).reduce((a, b) => a + b, 0);
  const weekend = o => o.dow[0] + o.dow[6];
  const facts = [['sx_hab_morning', morning], ['sx_hab_night', night], ['sx_hab_weekend', weekend]].map(([key, f]) => {
    let bi = -1, bv = 0;
    T.per.forEach((o, i) => { if (o.plays >= 10) { const v = share(o, f); if (v > bv) { bv = v; bi = i; } } });
    if (bi < 0 || T.picks.length < 2) return '';
    // Phase 18 step 6–7: an emoji, the winner's colour and a meter for the share
    const emoji = { sx_hab_morning: '🌅', sx_hab_night: '🌙', sx_hab_weekend: '🎉' }[key];
    return `<li style="--c:${_sxCmpColor(bi)}"><span>${esc(t(key))}</span><i class="sx-hab-emoji" aria-hidden="true">${emoji}</i><div>${who(bi)}</div>` +
      `<em>${esc(t('sx_hab_pct').replace('{pct}', Math.round(bv * 100)))}</em><span class="sx-hab-meter" aria-hidden="true"><b style="width:${Math.round(bv * 100)}%"></b></span></li>`;
  }).join('');
  /* Phase 18 step 7: cells shaded from the card's colour to the pick's
     (--v, so a quiet cell stays readable instead of a muddy see-through),
     each pick's busiest hour and day ringed, a hover box (data-tip) like
     Who was on top's, parts of the day marked over the hours, and a last
     column naming the peak */
  const days = Array.from({ length: 7 }, (_, j) => (weekStartDay + j) % 7);
  const cells = (vals, tips, name) => {
    const max = Math.max(...vals, 1), sum = vals.reduce((a, b) => a + b, 0) || 1;
    const top = vals.indexOf(Math.max(...vals));
    return vals.map((v, j) => `<i${v && j === top ? ' class="is-peak"' : ''} style="--v:${v ? Math.round(12 + 88 * v / max) : 0}%" ` +
      `data-tip="${esc(name + '\n' + tips[j] + '\n' + t('sx_n_plays').replace('{n}', v.toLocaleString()) + ' (' + Math.round(v / sum * 100) + '%)')}"></i>`).join('');
  };
  const hourTips = Array.from({ length: 24 }, (_, h) => String(h).padStart(2, '0') + ':00');
  const dayTips = days.map(d => _sxDayLabel(d, true));
  const rows = T.per.map((o, i) => {
    if (!o.plays) return '';
    const ph = o.hours.indexOf(Math.max(...o.hours)), pd = o.dow.indexOf(Math.max(...o.dow));
    return `<div class="sx-hab-row" style="--c:${_sxCmpColor(i)}">` +
      `<div class="sx-hab-name">${_sxCmpName(T.type, T.picks[i], i, names[i])}</div>` +
      `<div class="sx-hab-h">${cells(o.hours, hourTips, names[i])}</div>` +
      `<div class="sx-hab-d">${cells(days.map(d => o.dow[d]), dayTips, names[i])}</div>` +
      `<div class="sx-hab-peak"><b>${hourTips[ph]}</b><span>${esc(_sxDayLabel(pd))}</span></div></div>`;
  }).join('');
  // Parts of the day over the hours: night, morning, afternoon, evening, night
  const parts = [['🌙', 5], ['🌅', 7], ['☀️', 5], ['🌆', 4], ['🌙', 3]];
  const head = `<div class="sx-hab-row sx-hab-parts" aria-hidden="true"><div></div>` +
    `<div class="sx-hab-h">${parts.map(([e, n]) => `<span style="grid-column:span ${n}">${e}</span>`).join('')}</div><div></div>` +
    `<div class="sx-hab-peak-h">${esc(t('sx_hab_peak'))}</div></div>`;
  const axis = `<div class="sx-hab-row sx-hab-axis" aria-hidden="true"><div></div>` +
    `<div class="sx-hab-h">${Array.from({ length: 24 }, (_, h) => `<span>${h % 3 === 0 ? h : ''}</span>`).join('')}</div>` +
    `<div class="sx-hab-d">${days.map(d => `<span>${esc(_sxDayLabel(d).slice(0, 2))}</span>`).join('')}</div><div></div></div>`;
  return `<div class="sx-hab-box">` + (facts ? `<ul class="sx-hab-facts">${facts}</ul>` : '') +
    `<div class="sx-hab-wrap"><div class="sx-hab">${head}${rows}${axis}</div></div><div class="sx-own-tip" hidden></div></div>`;
}

// ── Share picture (step 8) ──
/* A 1080 × 1350 picture in the theme's colours: what is compared and over
   when, the summary line, a row per pick (most plays first) with its share
   as a bar, and the Who was on top strip. Shared where the device can,
   saved otherwise, like the Overview's picture. */
async function sxShareCompare(btn) {
  const type = sxCmp.type, picks = _sxCmpPicks();
  if (!picks.length) return;
  const T = _sxCmpTally(type, picks);
  if (!T.total) return;
  const names = picks.map(k => _sxCmpLabel(type, k));
  const gc = getGraphColors(), W = 1080, H = 1350, L = 80;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, mixHex(gc.accent, gc.bg, 0.28)); g.addColorStop(0.5, gc.bg); g.addColorStop(1, gc.bg);
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  try { await document.fonts.load('800 96px "Bricolage Grotesque"'); await document.fonts.load('600 40px "IBM Plex Sans"'); } catch (e) { }
  const disp = '"Bricolage Grotesque", sans-serif', body = '"IBM Plex Sans", sans-serif';
  const fit = (s, w) => { if (x.measureText(s).width <= w) return s; while (s.length > 1 && x.measureText(s + '…').width > w) s = s.slice(0, -1); return s + '…'; };
  // What and when
  const from = isFinite(T.fromTs) ? T.fromTs : T.minTs, to = isFinite(T.toTs) ? T.toTs : T.maxTs;
  const when = type === 'years' ? '' : '  ·  ' + _sxDate(from) + ' – ' + _sxDate(to);
  x.fillStyle = gc.accent; x.font = `600 32px ${body}`;
  x.fillText(fit((t('sx_cmp_title') + '  ·  ' + t('sx_cmp_type_' + type) + when).toUpperCase(), W - 2 * L), L, 130);
  // The summary line, shrunk until it fits in three lines
  const line = (document.querySelector('#sxCmpMore .sx-cmp-summary') || {}).textContent || '';
  let size = 56, lines;
  do { x.font = `700 ${size}px ${disp}`; lines = _sxWrap(x, line.replace(/\s+/g, ' ').trim(), W - 2 * L); size -= 4; } while (lines.length > 3 && size > 32);
  const lh = (size + 4) * 1.25;
  x.fillStyle = gc.text;
  lines.forEach((l, i) => x.fillText(l, L, 220 + i * lh));
  // One row per pick, most plays first
  const order = T.per.map((o, i) => i).sort((a, b) => T.per[b].plays - T.per[a].plays);
  const stripY = H - 270, top = 220 + lines.length * lh + 40;
  const rowH = Math.min(84, (stripY - 70 - top) / order.length);
  const maxP = T.per[order[0]].plays || 1;
  order.forEach((i, r) => {
    const o = T.per[i], Y = top + r * rowH, col = _sxCmpColor(i);
    x.fillStyle = gc.text3; x.font = `600 ${Math.round(rowH * 0.34)}px ${body}`;
    x.textAlign = 'right'; x.fillText(String(r + 1), L + 34, Y + rowH * 0.42); x.textAlign = 'left';
    x.fillStyle = col; _sxRound(x, L + 52, Y + rowH * 0.42 - rowH * 0.22, rowH * 0.26, rowH * 0.26, 4); x.fill();
    x.fillStyle = gc.text; x.font = `700 ${Math.round(rowH * 0.38)}px ${disp}`;
    x.fillText(fit(names[i], W - 2 * L - 300), L + 52 + rowH * 0.4, Y + rowH * 0.45);
    x.textAlign = 'right'; x.font = `600 ${Math.round(rowH * 0.32)}px ${body}`;
    x.fillText(o.plays.toLocaleString() + '  ·  ' + Math.round(o.plays / T.total * 100) + '%', W - L, Y + rowH * 0.45);
    x.textAlign = 'left';
    // the bar
    const bx = L + 52, bw = W - L - bx, by = Y + rowH * 0.6, bh = Math.max(6, rowH * 0.14);
    x.fillStyle = mixHex(gc.text, gc.bg, 0.1); _sxRound(x, bx, by, bw, bh, bh / 2); x.fill();
    x.fillStyle = col; _sxRound(x, bx, by, Math.max(bh, bw * o.plays / maxP), bh, bh / 2); x.fill();
  });
  // Who was on top
  const B = _sxCmpBuckets(T);
  if (B.keys.length) {
    x.fillStyle = gc.text3; x.font = `600 28px ${body}`;
    x.fillText(t('sx_own_title').toUpperCase(), L, stripY - 20);
    const gap = B.keys.length > 60 ? 1 : 4, bw = (W - 2 * L - gap * (B.keys.length - 1)) / B.keys.length;
    B.keys.forEach((k, j) => {
      let bi = -1, bv = 0;
      for (let i = 0; i < T.picks.length; i++) { const v = B.counts[i].get(k) || 0; if (v > bv) { bv = v; bi = i; } }
      x.fillStyle = bi < 0 ? mixHex(gc.text, gc.bg, 0.1) : _sxCmpColor(bi);
      _sxRound(x, L + j * (bw + gap), stripY, Math.max(1, bw), 56, Math.min(6, bw / 2)); x.fill();
    });
    x.fillStyle = gc.text3; x.font = `500 24px ${body}`;
    x.fillText(B.label(B.keys[0]), L, stripY + 92);
    x.textAlign = 'right'; x.fillText(B.label(B.keys[B.keys.length - 1]), W - L, stripY + 92); x.textAlign = 'left';
  }
  x.textAlign = 'center';
  // the full name with the logo (dcDrawBrand in logo.js)
  dcDrawBrand(x, W / 2, H - 60, _sxBrandOpts(gc, 50));
  const blob = await new Promise(r => c.toBlob(r, 'image/png'));
  if (!blob) return;
  const name = 'dankcharts-compare.png';
  const file = new File([blob], name, { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
  }
  const a = document.createElement('a');
  a.download = name; a.href = URL.createObjectURL(blob); a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  if (btn) { const o = btn.textContent; btn.textContent = '✓ ' + t('sx_game_saved'); setTimeout(() => { btn.textContent = o; }, 2000); }
}

function _sxCmpMore(type, picks) {
  const box = document.getElementById('sxCmpMore');
  if (!box) return;
  if (!picks.length || !allPlays.length) { box.innerHTML = ''; return; }
  const T = _sxCmpTally(type, picks);
  const names = picks.map(k => _sxCmpLabel(type, k));
  const sub = type === 'years' ? t('sx_h2h_sub_years') : t('sx_h2h_sub');
  // Step 8: the Share button sits in the head-to-head card's corner
  const share = T.total ? `<button type="button" class="dc-btn dc-btn-normal dc-btn-sm" onclick="sxShareCompare(this)">${esc(t('sx_share'))}</button>` : '';
  let html = _sxCmpCard('sx-cmp-h2h', t('sx_h2h_title'), sub, _sxCmpSummary(T, names) + _sxCmpH2H(T, names), share);
  // Step 5: with exactly two picks, 1-vs-1 comes first
  const vs = _sxCmpVs(T, names);
  const vsArts = _sxVsArts;
  if (vs) html = _sxCmpCard('sx-cmp-vs', t('sx_vs_title'), t('sx_vs_sub'), vs) + html;
  // Step 3: who won each piece of the range, and the lead changes (two
  // picks or more: with one, it would only ever be that one)
  if (T.total && T.picks.length > 1) {
    const B = _sxCmpBuckets(T);
    const ownSub = T.type === 'years' ? t('sx_own_sub_years') : t(B.unit === 'week' ? 'sx_own_sub_week' : 'sx_own_sub_month');
    html += _sxCmpCard('sx-cmp-own', t('sx_own_title'), ownSub, _sxCmpOwners(T, names) + _sxCmpLeadsHtml(T, names));
    // Step 4: the biggest gaps (two picks or more)
    const gaps = _sxCmpGaps(T, names);
    if (gaps) html += _sxCmpCard('sx-cmp-gaps', t('sx_gap_title'), t('sx_gap_sub'), gaps);
  }
  if (T.total) {
    // Step 6: each pick's top songs
    const ts = _sxCmpTopSongs(T, names);
    if (ts) html += _sxCmpCard('sx-cmp-ts', t('sx_ts_title'), t('sx_ts_sub_' + T.type), ts);
    // Step 7: when each one gets played
    html += _sxCmpCard('sx-cmp-hab', t('sx_hab_title'), t('sx_hab_sub'), _sxCmpHabits(T, names));
  }
  box.innerHTML = html;
  // Phase 18 step 8: the cards rise in, one after another, when what is
  // compared changes (not when the table is sorted or a card repaints)
  const k = T.gen;
  if (box.dataset.k !== k) {
    box.dataset.k = k;
    box.classList.remove('is-new');
    void box.offsetWidth;
    box.classList.add('is-new');
    clearTimeout(box._newT);
    box._newT = setTimeout(() => box.classList.remove('is-new'), 1200);
  }
  // The 1-vs-1 pictures and the top songs' covers, once the slots are on the page
  vsArts.forEach(([ty, e, id]) => _sxTop5Load(ty, e, id));
  _sxTsArts.splice(0).forEach(([ty, e, id]) => _sxTop5Load(ty, e, id));
}

// Sorting the table: a click on a column head (again flips the order)
document.getElementById('sxCmpMore')?.addEventListener('click', e => {
  const b = e.target.closest('[data-h2h]');
  if (!b) return;
  sxH2HSort = b.dataset.h2h === sxH2HSort.col ? { col: b.dataset.h2h, dir: -sxH2HSort.dir } : { col: b.dataset.h2h, dir: -1 };
  _sxCmpMore(sxCmp.type, _sxCmpPicks());
  document.querySelector(`#sxCmpMore [data-h2h="${b.dataset.h2h}"]`)?.focus();
});
// The race's own range changes what the cards count in Race mode
['raceFrom', 'raceTo'].forEach(id => document.getElementById(id)?.addEventListener('change', () => {
  if (sxCmp.mode === 'race') _sxCmpMore(sxCmp.type, _sxCmpPicks());
}));
document.getElementById('raceResetRange')?.addEventListener('click', () => {
  if (sxCmp.mode === 'race') _sxCmpMore(sxCmp.type, _sxCmpPicks());
});

// The studio's controls
document.getElementById('sxCmpType')?.addEventListener('click', e => {
  const b = e.target.closest('[data-ctype]');
  if (!b || b.dataset.ctype === sxCmp.type) return;
  sxCmp.type = b.dataset.ctype;
  _sxCmpSave();
  sxRenderCompare();
});
document.getElementById('sxCmpMode')?.addEventListener('click', e => {
  const b = e.target.closest('[data-cmode]');
  if (!b || b.disabled || b.dataset.cmode === sxCmp.mode) return;
  sxCmp.mode = b.dataset.cmode;
  _sxCmpSave();
  sxRenderCompare();
});
document.getElementById('sxCmpRun')?.addEventListener('click', e => {
  const b = e.target.closest('[data-crun]');
  if (!b || b.dataset.crun === sxCmp.run) return;
  sxCmp.run = b.dataset.crun;
  _sxCmpSave();
  sxRenderCompare();
});
document.getElementById('sxCmpAddBtn')?.addEventListener('click', sxCmpAdd);
// The search box and its list (phase 18 step 1)
document.getElementById('sxCmpInput')?.addEventListener('keydown', e => {
  const open = !document.getElementById('sxCmpSug')?.hidden;
  if (e.key === 'Enter') { e.preventDefault(); sxCmpAdd(); }
  else if (e.key === 'ArrowDown') { e.preventDefault(); if (open) _sxCmpSugMove(1); else _sxCmpSuggest(); }
  else if (e.key === 'ArrowUp') { e.preventDefault(); if (open) _sxCmpSugMove(-1); }
  else if (e.key === 'Escape' && open) { e.preventDefault(); _sxCmpSugClose(); }
});
document.getElementById('sxCmpInput')?.addEventListener('input', _sxCmpSuggest);
document.getElementById('sxCmpInput')?.addEventListener('focus', _sxCmpSuggest);
document.getElementById('sxCmpInput')?.addEventListener('blur', () => setTimeout(_sxCmpSugClose, 150));
// mousedown, not click: a click would blur the box and close the list first
document.getElementById('sxCmpSug')?.addEventListener('mousedown', e => {
  e.preventDefault();
  const li = e.target.closest('.sx-sug-item');
  if (li && li.getAttribute('aria-disabled') !== 'true') sxCmpAddKey(li.dataset.k);
});
document.getElementById('sxCmpTop')?.addEventListener('click', () => sxCmpFillTop(_sxCmpTopN()));
const _sxCmpTopN = () => (sxCmp.mode === 'race' ? 10 : 3);

// ── Race mode (step 4) ────────────────────────────────────────────────────
/* The old Play Count Race, now a Compare mode: it races whatever is picked
   (artists, songs or albums) instead of a fixed top N. "Fill with my top 10"
   brings back the classic race. Its own range still starts at the first
   play. app.js's buildRaceFrames reads sxRaceKeys() to race only the picks. */
function sxRaceKeys() {
  if (sxCmp.mode !== 'race' || sxCmp.type === 'years') return null;
  return new Set(sxCmp.picks[sxCmp.type] || []);
}

function sxCmpRaceShow(on) {
  const box = document.getElementById('sxCmpRaceBox');
  if (box) box.hidden = !on;
  const wrap = document.querySelector('.sx-cmp-canvas');
  if (wrap) wrap.hidden = on;
  const v = document.getElementById('sxCmpVerdict');
  if (v) v.hidden = on;
  // Leaving the race stops it
  if (!on && typeof racePlaying !== 'undefined' && racePlaying) document.getElementById('racePlayBtn')?.click();
}

function sxCmpRace(picks) {
  if (!picks.length) { document.getElementById('sxCmpNote').textContent = t('sx_cmp_empty_race'); }
  raceType = sxCmp.type;
  raceTopN = Math.max(1, picks.length);
  // The race's own range: from the first play to today, until changed
  const rf = document.getElementById('raceFrom');
  if (rf && !rf.value) {
    rf.value = localDateStr(tzDate(allPlays[allPlays.length - 1].date));
    document.getElementById('raceTo').value = localDateStr(tzNow());
  }
  initRace();
}

// ── Story (steps 5–6) ─────────────────────────────────────────────────────
/* What the range was about, as cards one under the other (sxRenderStory):
     Your obsession   the top artist of each month (weeks for a short range)
     Your eras        stretches where one artist was #1 on the weekly chart
                      week after week
     Taste drift      how your yearly top 10 artists moved, year to year
   Step 6 adds more cards after these. Artist pictures come through
   fetchAndInjectImage, so a picture picked by hand (✎) shows here too. */

// An artist picture slot, filled after the HTML is on the page
let _sxFaceN = 0;
const _sxFaces = [];
function _sxFace(name, cls) {
  const id = 'sx-face-' + (++_sxFaceN);
  _sxFaces.push({ id, name });
  return `<span class="sx-face ${cls || ''}" id="${id}"><span class="thumb-initials">${esc(initials(name))}</span></span>`;
}
function _sxLoadFaces() {
  _sxFaces.splice(0).forEach(f => {
    const el = document.getElementById(f.id);
    if (el) fetchAndInjectImage(el, { imgId: f.id, name: f.name, prefKey: 'artist:' + f.name.toLowerCase() }, 'artist');
  });
}

// The start of the week a date falls in (the week start day from Settings)
function _sxWeekKey(d) {
  const w = new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() - weekStartDay + 7) % 7));
  return localDateStr(w);
}

function _sxCard(title, sub, body, extra) {
  return `<section class="dc-card graph-card sx-story-card${extra ? ' ' + extra : ''}">` +
    `<div class="graph-card-title">${esc(title)}</div>${sub ? `<div class="graph-card-sub">${esc(sub)}</div>` : ''}${body}</section>`;
}

function sxRenderStory() {
  const box = document.getElementById('sxStory');
  if (!box || !allPlays.length) return;
  _sxFaces.length = 0;
  const { fromTs, toTs } = graphRangeTs();
  const cards = [_sxObsessionCard(fromTs, toTs), _sxErasCard(fromTs, toTs), _sxDriftCard()];
  if (typeof _sxStoryMore === 'function') cards.push(..._sxStoryMore(fromTs, toTs));
  box.innerHTML = cards.filter(Boolean).join('');
  _sxLoadFaces();
  _sxDriftWire();
}

// ── Your obsession ──
function _sxObsessionCard(fromTs, toTs) {
  const short = toTs - fromTs < 62 * _SX_DAY;
  const per = short ? 'week' : 'month';
  const buckets = new Map();
  for (const p of allPlays) {
    const d = tzDateOf(p), ts = d.getTime();
    if (ts < fromTs || ts > toTs) continue;
    const k = short ? _sxWeekKey(d) : localDateStr(d).slice(0, 7);
    let m = buckets.get(k);
    if (!m) buckets.set(k, m = new Map());
    for (const a of p.artists) m.set(a, (m.get(a) || 0) + 1);
  }
  // At most the last 36 (an All range would be too long a strip)
  const keys = [...buckets.keys()].sort().slice(-36);
  if (!keys.length) return '';
  // The charts' own labels ("Mar 26", "Mar 3, 26"), with translated month names
  const label = k => crPeriodLabel(per, k);
  const tiles = keys.map(k => {
    const top = _sxTop(buckets.get(k)), n = buckets.get(k).get(top);
    const tip = `${label(k)}: ${top} (${n.toLocaleString()})`;
    return `<button type="button" class="sx-obs" title="${esc(tip)}" onclick="navigateToRecPeriod('${per}', ${esc(JSON.stringify(k))})">` +
      `${_sxFace(top)}<span class="sx-obs-when">${esc(label(k))}</span><span class="sx-obs-name">${esc(top)}</span>` +
      `<span class="sx-obs-n">${n.toLocaleString()}</span></button>`;
  }).join('');
  // The artist who topped the most of them
  const wins = new Map();
  keys.forEach(k => { const a = _sxTop(buckets.get(k)); wins.set(a, (wins.get(a) || 0) + 1); });
  const champ = _sxTop(wins);
  const line = t(short ? 'sx_obs_line_w' : 'sx_obs_line_m').replace('{artist}', champ).replace('{n}', wins.get(champ)).replace('{of}', keys.length);
  return _sxCard(t(short ? 'sx_obs_title_w' : 'sx_obs_title_m'), t('sx_obs_sub'),
    `<div class="sx-obs-strip">${tiles}</div><p class="sx-note">${esc(line)}</p>`);
}

// ── Your eras ──
/* Runs of at least three weeks in a row with the same #1 artist on the
   weekly chart (_crFull('week'), the real chart, with its tie rules). */
function _sxErasCard(fromTs, toTs) {
  const run = _crFull('week');
  const ones = new Map();
  const tab = run.result.artists || {};
  for (const a in tab) for (const e of tab[a].entries) if (e.rank === 1 && !ones.has(e.periodKey)) ones.set(e.periodKey, a);
  const weeks = Object.keys(run.periodMap).filter(k => { const s = new Date(k + 'T00:00:00').getTime(); return s >= fromTs - 6 * _SX_DAY && s <= toTs; }).sort();
  if (weeks.length < 3) return '';
  const eras = [];
  let cur = null;
  weeks.forEach((w, i) => {
    const a = ones.get(w) || null;
    if (cur && a === cur.artist) { cur.end = w; cur.n++; }
    else { if (cur) eras.push(cur); cur = { artist: a, start: w, end: w, n: 1, i }; }
  });
  if (cur) eras.push(cur);
  const real = eras.filter(e => e.artist && e.n >= 3);
  if (!real.length) return _sxCard(t('sx_eras_title'), t('sx_eras_sub'), `<p class="sx-note">${esc(t('sx_eras_none'))}</p>`);
  // One colour per era artist, in order of first appearance
  const colorOf = new Map();
  real.forEach(e => { if (!colorOf.has(e.artist)) colorOf.set(e.artist, colorOf.size); });
  const locale = currentLang === 'en' ? 'en-US' : currentLang;
  const day = k => new Date(k + 'T12:00:00').toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' });
  const band = eras.map(e => {
    const isEra = e.artist && e.n >= 3;
    const w = (e.n / weeks.length * 100).toFixed(3);
    if (!isEra) return `<span class="sx-era-gap" style="width:${w}%"></span>`;
    const tip = `${t('sx_era_name').replace('{artist}', e.artist)} · ${day(e.start)} – ${day(e.end)} · ${t('sx_era_weeks').replace('{n}', e.n)}`;
    return `<span class="sx-era" style="width:${w}%;--c:${_sxCmpColor(colorOf.get(e.artist) % 8)}" title="${esc(tip)}"></span>`;
  }).join('');
  const list = [...real].sort((a, b) => b.n - a.n).slice(0, 6).map(e =>
    `<li><button type="button" class="sx-era-row" onclick="navigateToRecPeriod('week', ${esc(JSON.stringify(e.start))})">` +
    `<i style="background:${_sxCmpColor(colorOf.get(e.artist) % 8)}"></i>${_sxFace(e.artist, 'sx-face-sm')}` +
    `<span class="sx-era-t"><b>${esc(t('sx_era_name').replace('{artist}', e.artist))}</b><span>${esc(day(e.start))} – ${esc(day(e.end))}</span></span>` +
    `<span class="sx-era-n">${esc(t('sx_era_weeks').replace('{n}', e.n))}</span></button></li>`).join('');
  const axis = `<div class="sx-era-axis"><span>${esc(day(weeks[0]))}</span><span>${esc(day(weeks[weeks.length - 1]))}</span></div>`;
  return _sxCard(t('sx_eras_title'), t('sx_eras_sub'), `<div class="sx-era-band">${band}</div>${axis}<ul class="sx-era-list">${list}</ul>`);
}

// ── Taste drift ──
/* A bump chart of your yearly top 10 artists (the yearly chart), the last
   eight years. Always years, whatever the range: drift needs time. The six
   artists with the most top-10 years get colours, the rest are grey; tap a
   line (or a name) to follow one artist. */
function _sxDriftCard() {
  const run = _crFull('year');
  const tab = run.result.artists || {};
  const years = Object.keys(run.periodMap).sort().slice(-8);
  if (years.length < 2) return '';
  const rows = [];
  for (const a in tab) {
    const ranks = years.map(y => { const e = tab[a].entries.find(x => x.periodKey === y); return e && e.rank <= 10 ? e.rank : null; });
    const n = ranks.filter(r => r != null).length;
    if (n) rows.push({ a, ranks, n, best: Math.min(...ranks.filter(r => r != null)) });
  }
  rows.sort((x, y) => y.n - x.n || x.best - y.best);
  // Coloured: this year's top 3 first, then the most top-10 years
  const lastI = years.length - 1;
  const lead = rows.filter(r => r.ranks[lastI] != null && r.ranks[lastI] <= 3).sort((x, y) => x.ranks[lastI] - y.ranks[lastI]).map(r => r.a);
  for (const r of rows) { if (lead.length >= 6) break; if (!lead.includes(r.a)) lead.push(r.a); }
  const W = 900, H = 330, L = 40, R = 760, T = 30, B = 312;
  const x = i => L + i * (R - L) / (years.length - 1), y = r => T + (r - 1) * (B - T) / 9;
  let svg = `<svg class="sx-drift" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(t('sx_drift_title'))}">`;
  years.forEach((yr, i) => { svg += `<text class="sx-drift-yr" x="${x(i)}" y="14">${yr}</text>`; });
  for (let r = 1; r <= 10; r++) svg += `<text class="sx-drift-rk" x="${L - 16}" y="${y(r) + 4}">#${r}</text>`;
  const line = (row, color, lead) => {
    let d = '', dots = '';
    row.ranks.forEach((r, i) => {
      if (r == null) return;
      d += (row.ranks[i - 1] == null ? 'M' : 'L') + x(i) + ',' + y(r);
      dots += `<circle cx="${x(i)}" cy="${y(r)}" r="${lead ? 5 : 2.5}"/>`;
    });
    const last = row.ranks.length - 1;
    const tag = row.ranks[last] != null ? `<text class="sx-drift-name" x="${R + 14}" y="${y(row.ranks[last]) + 4}">${esc(row.a)}</text>` : '';
    return `<g class="sx-drift-line${lead ? ' is-lead' : ''}" data-a="${esc(row.a)}" style="--c:${color}" tabindex="0" role="button" aria-label="${esc(row.a)}">` +
      `<title>${esc(row.a)}</title><path d="${d}"/>${dots}${tag}</g>`;
  };
  rows.filter(r => !lead.includes(r.a)).forEach(r => { svg += line(r, 'var(--border2)', false); });
  lead.forEach((a, i) => { svg += line(rows.find(r => r.a === a), _sxCmpColor(i), true); });
  svg += '</svg>';
  const legend = lead.map((a, i) => `<button type="button" class="sx-chip sx-drift-key" data-a="${esc(a)}"><i style="background:${_sxCmpColor(i)}"></i>${esc(a)}</button>`).join('');
  return _sxCard(t('sx_drift_title'), t('sx_drift_sub').replace('{a}', years[0]).replace('{b}', years[years.length - 1]),
    `<div class="sx-drift-wrap">${svg}</div><div class="sx-chips sx-drift-keys">${legend}</div>`, 'sx-drift-card');
}

// Tap a line or a name: that artist stands out, the rest fade; tap again to clear
function _sxDriftWire() {
  const card = document.querySelector('#sxStory .sx-drift-card');
  if (!card) return;
  const pick = a => {
    const on = card.dataset.pick === a ? '' : a;
    card.dataset.pick = on;
    card.classList.toggle('has-pick', !!on);
    card.querySelectorAll('[data-a]').forEach(g => g.classList.toggle('is-picked', g.dataset.a === on));
  };
  card.addEventListener('click', e => { const g = e.target.closest('[data-a]'); if (g) pick(g.dataset.a); });
  card.addEventListener('keydown', e => {
    const g = e.target.closest && e.target.closest('g[data-a]');
    if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pick(g.dataset.a); }
  });
}

// ── Story, part 2 (step 6) ────────────────────────────────────────────────
/* More cards after taste drift, for the range in the bar:
     Loyal or adventurous?   the share of plays that went to the top 10
     Comfort vs new finds    plays of songs known before the range, against
                             songs first heard in it
     Discoveries             the biggest new artists, and how they are doing
     To put it another way   the plays turned into everyday numbers (no
                             hours: the data has no song lengths)
     Milestones              round numbers passed in the range */

// Small drawn icons for "To put it another way" (no emoji, phase 11)
const _SX_ICO = {
  day: '<path d="M3 5.5h10v8H3z"/><path d="M3 8h10M6 3.5v3M10 3.5v3"/>',
  loop: '<path d="M4 6.5h7.5l-2-2M12 9.5H4.5l2 2"/>',
  step: '<path d="M5.5 3.2c1.2 0 1.8 1.4 1.6 3s-1 2.3-1.9 2.3-1.4-1-1.3-2.4 .4-2.9 1.6-2.9zM4.4 10.2l2.5.3-.3 2.3-2.4-.3zM10.5 5.2c1.2 0 1.6 1.4 1.4 3s-1 2.3-1.9 2.2-1.4-1.1-1.2-2.5.5-2.7 1.7-2.7zM9.4 12.2l2.5.2-.2 2.2-2.5-.2z"/>',
};
const _sxIco = k => `<svg class="sx-ico" viewBox="0 0 16 16" aria-hidden="true" focusable="false">${_SX_ICO[k]}</svg>`;

function _sxStoryMore(fromTs, toTs) {
  if (!firstSeenMaps) firstSeenMaps = buildFirstSeenMaps();
  const { songFirst, artistFirst } = firstSeenMaps;
  const span = toTs - fromTs + 1;
  const firstPlayTs = Math.min(...Object.values(artistFirst).map(d => d.getTime()));
  const hasPrev = graphRange.preset !== 'all' && fromTs - span >= firstPlayTs - _SX_DAY;

  // One pass over the range (and the stretch before it, for loyalty)
  const art = new Map(), prevArt = new Map(), songs = new Map(), lastPlay = new Map();
  let plays = 0, prevPlays = 0, oldPlays = 0;
  const recentFrom = toTs - 28 * _SX_DAY;
  const recent = new Map();
  for (const p of allPlays) {
    const ts = tzDateOf(p).getTime();
    if (ts >= fromTs && ts <= toTs) {
      plays++;
      for (const a of p.artists) {
        art.set(a, (art.get(a) || 0) + 1);
        if (ts >= recentFrom) recent.set(a, (recent.get(a) || 0) + 1);
        if (!lastPlay.has(a) || lastPlay.get(a) < ts) lastPlay.set(a, ts);
      }
      const sk = songKey(p);
      let o = songs.get(sk);
      if (!o) songs.set(sk, o = { n: 0, p });
      o.n++;
      if (songFirst[sk] && songFirst[sk].getTime() < fromTs) oldPlays++;
    } else if (hasPrev && ts >= fromTs - span && ts < fromTs) {
      prevPlays++;
      for (const a of p.artists) prevArt.set(a, (prevArt.get(a) || 0) + 1);
    }
  }
  if (!plays) return [];
  const cards = [];

  // ── Loyal or adventurous? ──
  // Artist plays are counted per credited artist, so the share is taken
  // of all artist credits, not of plays (a duet counts for both).
  const share = (m) => {
    const v = [...m.values()].sort((a, b) => b - a), all = v.reduce((a, b) => a + b, 0);
    return all ? v.slice(0, 10).reduce((a, b) => a + b, 0) / all : 0;
  };
  const pct = Math.round(share(art) * 100);
  const credits = [...art.values()].sort((a, b) => b - a), allCredits = credits.reduce((a, b) => a + b, 0);
  let half = 0, run = 0;
  for (const v of credits) { half++; run += v; if (run >= allCredits / 2) break; }
  let loyalNote = '';
  if (hasPrev && prevPlays) {
    const pp = Math.round(share(prevArt) * 100);
    if (pp !== pct) loyalNote = t(pct > pp ? 'sx_loyal_more' : 'sx_loyal_less').replace('{pct}', pp);
  }
  // The meter: 0% (every play a different artist) to 100% (only ten artists)
  const loyal = _sxCard(t('sx_loyal_title'), t('sx_loyal_sub'),
    `<div class="sx-big">${esc(t('sx_loyal_big').replace('{pct}', pct))}</div>` +
    `<div class="sx-meter" role="img" aria-label="${pct}%"><i style="left:${pct}%"></i></div>` +
    `<div class="sx-meter-ends"><span>${esc(t('sx_loyal_adv'))}</span><span>${esc(t('sx_loyal_loyal'))}</span></div>` +
    `<p class="sx-note">${esc(t('sx_loyal_half').replace('{n}', half.toLocaleString()))}${loyalNote ? ' ' + esc(loyalNote) : ''}</p>`);

  // ── Comfort songs vs new finds ──
  const oldPct = Math.round(oldPlays / plays * 100), newPct = 100 - oldPct;
  let topOld = null, topNew = null;
  songs.forEach((o, sk) => {
    const isOld = songFirst[sk] && songFirst[sk].getTime() < fromTs;
    if (isOld) { if (!topOld || o.n > topOld.o.n) topOld = { sk, o }; }
    else if (!topNew || o.n > topNew.o.n) topNew = { sk, o };
  });
  const locale = currentLang === 'en' ? 'en-US' : currentLang;
  const when = d => d.toLocaleDateString(locale, { month: 'short', year: 'numeric' });
  const songRow = (x, label) => x
    ? `<li><button type="button" class="sx-row sx-row-plain" onclick="openSongModal(${esc(JSON.stringify(x.sk))})">` +
      `<span class="sx-row-t"><b>${esc(x.o.p.title)} · ${esc(x.o.p.artist)}</b><span>${esc(label)}</span></span><span class="sx-row-v">${x.o.n.toLocaleString()}</span></button></li>`
    : '';
  const split = `<div class="sx-split" role="img" aria-label="${oldPct}% / ${newPct}%">` +
    (oldPct ? `<span class="is-old" style="width:${oldPct}%">${oldPct}% ${esc(t('sx_comfort_old'))}</span>` : '') +
    (newPct ? `<span class="is-new" style="width:${newPct}%">${newPct}% ${esc(t('sx_comfort_new'))}</span>` : '') + '</div>';
  const comfort = _sxCard(t('sx_comfort_title'), t('sx_comfort_sub'), split +
    `<ul class="sx-rows">${songRow(topOld, topOld ? t('sx_comfort_top_old').replace('{y}', songFirst[topOld.sk].getFullYear()) : '')}` +
    `${songRow(topNew, topNew ? t('sx_comfort_top_new').replace('{d}', when(songFirst[topNew.sk])) : '')}</ul>`);
  cards.push(`<div class="sx-row2">${loyal}${comfort}</div>`);

  // ── Discoveries, and where they are now ──
  // New artists of the range by plays in it; "now" is the last four weeks
  // of the range against their usual four weeks since they were found.
  const finds = [...art.entries()].filter(([a]) => artistFirst[a] && artistFirst[a].getTime() >= fromTs)
    .sort((x, y) => y[1] - x[1]).slice(0, 5);
  const wk = _crFull('week').result.artists || {};
  let discBody;
  if (!finds.length) discBody = `<p class="sx-note">${esc(t('sx_disc_none'))}</p>`;
  else discBody = '<ul class="sx-rows">' + finds.map(([a, n]) => {
    const since = artistFirst[a].getTime();
    const weeks4 = Math.max(1, (toTs - since) / (28 * _SX_DAY));
    const usual = n / weeks4, now = recent.get(a) || 0;
    const status = now === 0 ? 'gone' : now >= usual * 0.6 ? 'hot' : 'cool';
    const peak = wk[a] ? Math.min(...wk[a].entries.filter(e => new Date(e.periodKey + 'T00:00:00').getTime() >= fromTs - 6 * _SX_DAY).map(e => e.rank).concat([Infinity])) : Infinity;
    const sub = t('sx_disc_found').replace('{d}', when(artistFirst[a])) + (peak < Infinity ? ' · ' + t('sx_disc_peak').replace('{r}', peak) : '');
    return `<li><button type="button" class="sx-row sx-row-face" onclick="openArtistModal(${esc(JSON.stringify(a))})">${_sxFace(a, 'sx-face-sm')}` +
      `<span class="sx-row-t"><b>${esc(a)}</b><span>${esc(sub)}</span></span>` +
      `<span class="sx-disc-st is-${status}">${esc(t('sx_disc_' + status))}</span></button></li>`;
  }).join('') + '</ul>';
  const disc = _sxCard(t('sx_disc_title'), t('sx_disc_sub'), discBody, 'sx-disc-card');

  // ── To put it another way ──
  const days = Math.max(1, Math.round(span / _SX_DAY));
  let top = null;
  songs.forEach((o, sk) => { if (!top || o.n > top.o.n) top = { sk, o }; });
  const every = (days / top.o.n);
  const km = Math.round(plays * 0.75 / 1000);
  const fun = (ico, big, sub) => `<div class="sx-fun-row">${_sxIco(ico)}<div><b>${esc(big)}</b><span>${esc(sub)}</span></div></div>`;
  const funCard = _sxCard(t('sx_fun_title'), '',
    `<div class="sx-fun">` +
    fun('day', t('sx_fun_day').replace('{n}', Math.round(plays / days).toLocaleString()), t('sx_fun_day_sub')) +
    fun('loop', t('sx_fun_song').replace('{n}', top.o.n.toLocaleString()).replace('{song}', top.o.p.title),
      t(every < 1 ? 'sx_fun_song_sub_day' : 'sx_fun_song_sub').replace('{d}', every < 1 ? (1 / every).toFixed(1) : every.toFixed(1))) +
    fun('step', t('sx_fun_walk').replace('{km}', km.toLocaleString()), t('sx_fun_walk_sub')) +
    `</div>`);
  cards.push(`<div class="sx-row2">${disc}${funCard}</div>`);

  // ── Milestones in this stretch ──
  cards.push(_sxMilestonesCard(fromTs, toTs));
  return cards;
}

/* Round numbers passed inside the range: the library's total plays, how
   many different songs and artists, and artists reaching big play counts.
   Needs the whole history, oldest first, to count up to the range. */
function _sxMilestonesCard(fromTs, toTs) {
  const out = [];
  let total = 0;
  const seenSong = new Set(), seenArtist = new Set(), artN = new Map();
  const ART_STEPS = [1000, 2500, 5000, 10000, 15000, 20000, 25000, 50000, 100000];
  for (let i = allPlays.length - 1; i >= 0; i--) {
    const p = allPlays[i], ts = tzDateOf(p).getTime();
    if (ts > toTs) break;
    const inRange = ts >= fromTs;
    total++;
    const step = total >= 100000 ? 50000 : total >= 10000 ? 10000 : 1000;
    if (inRange && total % step === 0) out.push({ ts, k: 'plays', n: total, p, w: 3 });
    const sk = songKey(p);
    if (!seenSong.has(sk)) {
      seenSong.add(sk);
      const s = seenSong.size, st = s >= 10000 ? 5000 : 1000;
      if (inRange && s % st === 0) out.push({ ts, k: 'songs', n: s, p, w: 2 });
    }
    for (const a of p.artists) {
      if (!seenArtist.has(a)) {
        seenArtist.add(a);
        const s = seenArtist.size, st = s >= 1000 ? 500 : 100;
        if (inRange && s % st === 0) out.push({ ts, k: 'artists', n: s, p, a, w: 2 });
      }
      const c = (artN.get(a) || 0) + 1;
      artN.set(a, c);
      if (inRange && ART_STEPS.includes(c)) out.push({ ts, k: 'artist', n: c, a, p, w: c >= 10000 ? 3 : 1 });
    }
  }
  if (!out.length) return _sxCard(t('sx_miles_title'), t('sx_miles_sub'), `<p class="sx-note">${esc(t('sx_miles_none'))}</p>`);
  // The twelve biggest, shown in date order
  const pick = out.map((m, i) => ({ ...m, i })).sort((a, b) => b.w - a.w || b.n - a.n).slice(0, 12).sort((a, b) => a.ts - b.ts);
  const locale = currentLang === 'en' ? 'en-US' : currentLang;
  const items = pick.map(m => {
    const date = new Date(m.ts).toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' });
    const title = m.k === 'plays' ? t('sx_mile_plays').replace('{n}', m.n.toLocaleString())
      : m.k === 'songs' ? t('sx_mile_songs').replace('{n}', m.n.toLocaleString())
      : m.k === 'artists' ? t('sx_mile_artists').replace('{n}', m.n.toLocaleString())
      : t('sx_mile_artist').replace('{artist}', m.a).replace('{n}', m.n.toLocaleString());
    const what = m.k === 'artists' ? m.a : m.p.title + ' · ' + m.p.artist;
    return `<li><b>${esc(title)}</b><span>${esc(date)} · ${esc(what)}</span></li>`;
  }).join('');
  return _sxCard(t('sx_miles_title'), t('sx_miles_sub'), `<ol class="sx-miles">${items}</ol>`);
}

// ── Games (steps 7–8) ─────────────────────────────────────────────────────
/* Quizzes on your own library, played full screen like the awards
   ceremony. They use the whole history, not the range. Best scores stay on
   this device (dc_sxGameBest); at the end a score can be shared as a
   picture. Each game is { title, desc, icon, unit, start() } and draws its
   rounds into the stage with _sxStage(). */
const SX_GAMES = {};
let _sxGameBest = (() => { try { return JSON.parse(localStorage.getItem('dc_sxGameBest') || '{}') || {}; } catch (e) { return {}; } })();
let _sxGame = null;      // the game on screen: { id, score, round, ... }
let _sxGameFocus = null; // the button that opened it, focused again on close

// The four games in card order. Each has an emoji and its own colour (a
// theme token, so it follows light and dark themes), used on its card, its
// teaser and the full-screen stage.
const SX_GAME_IDS = ['hl', 'tune', 'year', 'first', 'one', 'plays', 'top5', 'big', 'peak', 'whose', 'odd', 'time'];
// The newer eight mix two tokens for colours of their own
const _SX_GAME_LOOK = {
  hl: { emoji: '📈', color: 'var(--green)' },
  tune: { emoji: '🎧', color: 'color-mix(in srgb, var(--rose) 50%, var(--accent))' },
  year: { emoji: '📅', color: 'var(--amber)' },
  first: { emoji: '⏱️', color: 'var(--teal)' },
  one: { emoji: '👑', color: 'var(--rose)' },
  plays: { emoji: '🎯', color: 'var(--gold1)' },
  top5: { emoji: '🏆', color: 'var(--accent)' },
  big: { emoji: '⭐', color: 'color-mix(in srgb, var(--amber) 55%, var(--rose))' },
  peak: { emoji: '📊', color: 'color-mix(in srgb, var(--green) 50%, var(--teal))' },
  whose: { emoji: '🎤', color: 'color-mix(in srgb, var(--rose) 65%, var(--gold2))' },
  odd: { emoji: '🧩', color: 'color-mix(in srgb, var(--accent) 50%, var(--green))' },
  time: { emoji: '🌙', color: 'color-mix(in srgb, var(--teal) 40%, var(--accent))' },
};
const _sxGameIco = id => `<span class="sx-game-emoji" aria-hidden="true">${_SX_GAME_LOOK[id].emoji}</span>`;

/* Game of the day: one of the four games each day (they take turns), with
   the random picks seeded by the date, so it is the same puzzle all day.
   The first finished try counts; Play again after that is practice. Kept on
   this device (dc_sxGameDaily): { date, id, scoreTxt, last, streak }. */
let _sxDaily = (() => { try { return JSON.parse(localStorage.getItem('dc_sxGameDaily') || '{}') || {}; } catch (e) { return {}; } })();
const _sxDayKey = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
function _sxDailyToday() {
  const now = new Date(), key = _sxDayKey(now);
  // Days since 1970 by the local calendar picks the game in turn
  const n = Math.floor(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / _SX_DAY);
  let seed = 0;
  for (const ch of key) seed = (Math.imul(seed, 31) + ch.charCodeAt(0)) | 0;
  return { key, id: SX_GAME_IDS[n % SX_GAME_IDS.length], seed };
}
// The day streak still counts if the last daily was today or yesterday
function _sxDailyStreak() {
  if (!_sxDaily.last) return 0;
  const y = new Date(); y.setDate(y.getDate() - 1);
  return _sxDaily.last === _sxDayKey(new Date()) || _sxDaily.last === _sxDayKey(y) ? (_sxDaily.streak || 0) : 0;
}
// A small seeded random (mulberry32), so a seed always gives the same picks
function _sxSeeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let x = Math.imul(a ^ (a >>> 15), 1 | a);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

/* Teasers: a little picture from your own library on each card (covers of
   real songs), drawn from your top songs with the date as the seed, so they
   stay put all day instead of jumping each time the tab is drawn. */
function _sxTeaser(id, rnd, big) {
  const pool = _sxSongPool().slice(0, 60);
  const arts = []; // [element id, song] for the pictures, filled in after
  const cov = (s, cls) => {
    if (!s) return `<span class="sx-tz-cov ${cls || ''}"></span>`;
    const el = 'sx-tz-' + (++_sxArtN);
    arts.push([el, s]);
    return `<span class="sx-tz-cov ${cls || ''}" id="${el}"><span class="thumb-initials">${esc(initials(s.title))}</span></span>`;
  };
  const pick = () => pool.length ? pool[Math.floor(rnd() * pool.length)] : null;
  let a = pick(), b = pick();
  for (let i = 0; i < 10 && a && b && a.sk === b.sk && pool.length > 1; i++) b = pick();
  const locale = currentLang === 'en' ? 'en-US' : currentLang;
  let html;
  if (id === 'hl') {
    html = `${cov(a, 'is-l')}<span class="sx-tz-mid">?</span>${cov(b, 'is-r')}`;
  } else if (id === 'year') {
    // The year's first two digits are real, the rest is the question
    const y = a && a.first ? String(a.first.getFullYear()).slice(0, 2) + '??' : '????';
    html = `${cov(a, 'is-c')}<span class="sx-tz-badge">${y}</span>`;
  } else if (id === 'first') {
    html = `${cov(a, 'is-l is-back')}<span class="sx-tz-mid">⏱️</span>${cov(b, 'is-r')}`;
  } else if (id === 'tune') {
    // A blurred cover with headphones: you hear it before you see it
    html = `${cov(a, 'is-c is-blur')}<span class="sx-tz-badge">🎧 ♪ ♪</span>`;
  } else if (id === 'plays') {
    // The play count's first digit is real, the rest is the question
    const n = a ? String(a.n) : '??';
    html = `${cov(a, 'is-c')}<span class="sx-tz-badge">${n[0] + '?'.repeat(n.length - 1)} ${esc(t('sx_plays'))}</span>`;
  } else if (id === 'top5') {
    html = `${cov(b, 'is-l is-back')}${cov(a, 'is-c is-front')}${cov(pick(), 'is-r is-back')}<span class="sx-tz-badge">#1–#5</span>`;
  } else if (id === 'big') {
    html = `${cov(a, 'is-c')}<span class="sx-tz-week">${esc(a ? a.artist : '')}</span><span class="sx-tz-badge">⭐ ?</span>`;
  } else if (id === 'peak') {
    html = `${cov(a, 'is-c')}<span class="sx-tz-badge">#?</span>`;
  } else if (id === 'whose') {
    html = `${cov(a, 'is-c is-blur')}<span class="sx-tz-week">${esc(a ? a.title : '')}</span><span class="sx-tz-badge">🎤 ?</span>`;
  } else if (id === 'odd') {
    // Four small covers, one of them out of line
    html = `${cov(a, 'is-sm')}${cov(b, 'is-sm')}${cov(pick(), 'is-sm is-odd')}${cov(pick(), 'is-sm')}`;
  } else if (id === 'time') {
    html = `${cov(a, 'is-c')}<span class="sx-tz-badge">🌅 ☀️ 🌆 🌙</span>`;
  } else {
    // A real week from your history and an empty #1 slot over a blurred cover
    const wk = a && a.first ? a.first.toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' }) : '';
    html = `${cov(a, 'is-c is-blur')}<span class="sx-tz-badge">#1 ?</span>` +
      (wk ? `<span class="sx-tz-week">${esc(t('sx_games_week').replace('{date}', wk))}</span>` : '');
  }
  return { html: `<div class="sx-tz sx-tz-${id}${big ? ' is-big' : ''}" aria-hidden="true">${html}</div>`, arts };
}

function sxRenderGames() {
  const box = document.getElementById('sxGames');
  if (!box) return;
  const ready = Object.keys(SX_GAMES);
  const today = _sxDailyToday();
  const rnd = _sxSeeded(today.seed);
  const arts = [];
  const look = id => `style="--g: ${_SX_GAME_LOOK[id].color}"`;

  // The tally at the top: games played, the daily streak
  const played = SX_GAME_IDS.filter(id => _sxGameBest[id] != null).length;
  const streak = _sxDailyStreak();
  const tally = `<div class="sx-games-tally">` +
    `<span><b>${played}/${SX_GAME_IDS.length}</b> ${esc(t('sx_games_played'))}</span>` +
    `<span><b>🔥 ${streak}</b> ${esc(t('sx_games_streak'))}</span></div>`;

  // Game of the day: a wide card above the others. Once played it keeps
  // showing the game that was played, even if the list of games changed
  const done = _sxDaily.date === today.key;
  const dId = done && SX_GAMES[_sxDaily.id] ? _sxDaily.id : today.id;
  const dTz = _sxTeaser(dId, rnd, true);
  arts.push(...dTz.arts);
  const locale = currentLang === 'en' ? 'en-US' : currentLang;
  const dDate = new Date().toLocaleDateString(locale, { weekday: 'long', day: 'numeric', month: 'long' });
  const daily = `<section class="sx-daily${done ? ' is-done' : ''}" ${look(dId)}>` +
    `<div class="sx-daily-body"><span class="sx-daily-k">${esc(t('sx_daily_k'))} · ${esc(dDate)}</span>` +
    `<h3>${_sxGameIco(dId)} ${esc(t('sx_game_' + dId))}</h3>` +
    `<p>${esc(done ? t('sx_daily_done').replace('{score}', _sxDaily.scoreTxt || '') : t('sx_daily_desc'))}</p>` +
    `<div class="sx-daily-btns">` +
    (done ? `<button type="button" class="dc-btn dc-btn-normal" onclick="sxGameOpen('${dId}', this)">${esc(t('sx_daily_practice'))}</button>`
      : `<button type="button" class="dc-btn dc-btn-main sx-daily-go" onclick="sxGameOpen('${dId}', this, true)">${esc(t('sx_daily_play'))} ▸</button>`) +
    `</div></div>${dTz.html}</section>`;

  const cards = SX_GAME_IDS.map(id => {
    const best = _sxGameBest[id], on = ready.includes(id);
    const tz = _sxTeaser(id, rnd);
    arts.push(...tz.arts);
    // A medal with the best score, or a New tag for games not played yet
    const tag = !on ? `<span class="sx-game-tag">${esc(t('sx_game_soon'))}</span>`
      : best != null ? `<span class="sx-game-medal">🏅 ${esc(t('sx_game_best').replace('{n}', best.toLocaleString()))}</span>`
      : `<span class="sx-game-tag is-new">${esc(t('sx_games_new'))}</span>`;
    // The Play button stretches over the whole card, so a click anywhere plays
    return `<section class="sx-game-card" ${look(id)}>${tz.html}<div class="sx-game-body">` +
      `<div class="sx-game-meta">${_sxGameIco(id)}${tag}</div>` +
      `<h3>${esc(t('sx_game_' + id))}</h3><p>${esc(t('sx_game_' + id + '_desc'))}</p>` +
      `<button type="button" class="dc-btn dc-btn-main sx-game-go" ${on ? `onclick="sxGameOpen('${id}', this)"` : 'disabled'}>${esc(t('sx_game_play'))} ▸</button>` +
      `</div></section>`;
  }).join('');

  // The page's header, like the other pages in More (Ratings, Records…)
  const pageHead = `<div class="section-header sx-games-page-head"><h2 class="section-header-h2">` +
    `${typeof dcGlowIco === 'function' ? dcGlowIco('games') : ''}<span>${esc(t('nav_games'))}</span></h2>` +
    `<div class="section-rule"></div></div>`;
  box.innerHTML = pageHead + `<div class="sx-games-head"><div><h3 class="sx-games-title">${esc(t('sx_games_title'))}</h3>` +
    `<p class="sx-games-intro">${esc(t('sx_games_intro'))}</p></div>${tally}</div>` +
    // Rate Rush (ratefun.js): rating as a quick game, under the Game of the day
    daily + _sxRemindHtml() + (typeof rfRushPromoHTML === 'function' ? rfRushPromoHTML() : '') + `<div class="sx-games-grid">${cards}</div>`;
  arts.forEach(([el, s]) => _sxSongArt(document.getElementById(el), s));
  sxSyncGamesDot();
}

/* The Games dot (2026-11-14): a small dot on Games in the More menu, and on
   the More button itself, while today's Game of the day hasn't been played.
   It used to sit in front of you on the Stats tab; in More it would be easy
   to forget. Only shown once plays are loaded (no plays, no puzzle), and
   rechecked on every page change (app.js, dcSyncMainTabs) and when the tab
   comes back into view, so it also turns on again after midnight.
   2026-11-15: it can be switched off on the Games page (dc_sxGamesDot = '0'),
   the Games row says what the dot means when hovered, and the same check
   posts the daily "Game of the day is ready" notification (_sxTellDaily). */
const SX_DOT_KEY = 'dc_sxGamesDot';         // '0' = no dot in More
const SX_NOTIFY_KEY = 'dc_sxGamesNotify';   // '0' = no daily notification
const SX_TOLD_KEY = 'dc_sxGamesTold';       // the day last told about (this device)
// Both reminders are on unless switched off
function _sxRemindOn(key) { try { return localStorage.getItem(key) !== '0'; } catch (e) { return true; } }
function sxSyncGamesDot() {
  const waiting = typeof allPlays !== 'undefined' && allPlays.length > 0 &&
    _sxDaily.date !== _sxDailyToday().key;
  const dot = waiting && _sxRemindOn(SX_DOT_KEY);
  document.querySelectorAll('.tb-more-item[data-go="games"]').forEach(b => {
    b.classList.toggle('has-dot', dot);
    // Hovering the row says what the dot is for
    if (dot) b.title = t('sx_daily_dot_tip'); else b.removeAttribute('title');
  });
  document.querySelectorAll('#topbarNav .tb-more-btn, #bottomTabs .bt-more-btn').forEach(b => b.classList.toggle('has-games-dot', dot));
  if (waiting) _sxTellDaily();
}

/* The daily notification: the first time each day the site sees the day's
   game still waiting, one line in the Notifications panel (notifications.js
   ntGameOfDay), which opens the Games page. Signed in only (that's where the
   panel lives) and only for the user's own library, not the demo — the same
   rule as the other notifications. Works with Last.fm, Sheets and CSV: it
   only needs the loaded plays. */
function _sxTellDaily() {
  if (!_sxRemindOn(SX_NOTIFY_KEY) || typeof ntGameOfDay !== 'function') return;
  if (typeof _apAllowed !== 'function' || !_apAllowed()) return;
  const today = _sxDailyToday();
  let told = null;
  try { told = localStorage.getItem(SX_TOLD_KEY); } catch (e) { }
  if (told === today.key) return;
  try { localStorage.setItem(SX_TOLD_KEY, today.key); } catch (e) { }
  ntGameOfDay(today.key, today.id);
}

/* The two switches under the Game of the day card: the dot in More and the
   daily notification. Kept on this device. */
function _sxRemindHtml() {
  const sw = (which, key, label) => {
    const on = _sxRemindOn(key);
    return `<button type="button" class="sx-remind-btn${on ? ' is-on' : ''}" role="switch" aria-checked="${on}" ` +
      `onclick="sxToggleRemind('${which}')"><span class="sx-remind-sw" aria-hidden="true"></span>${esc(t(label))}</button>`;
  };
  // Signed out there's no Notifications panel to post to: say so
  const signedIn = typeof dcIsSignedIn === 'function' && dcIsSignedIn();
  const hint = _sxRemindOn(SX_NOTIFY_KEY) && !signedIn
    ? `<span class="sx-games-remind-hint">${esc(t('sx_remind_signin'))}</span>` : '';
  return `<div class="sx-games-remind"><span class="sx-games-remind-k">🔔 ${esc(t('sx_remind_k'))}</span>` +
    sw('dot', SX_DOT_KEY, 'sx_remind_dot') + sw('notify', SX_NOTIFY_KEY, 'sx_remind_notify') + hint + `</div>`;
}
function sxToggleRemind(which) {
  const key = which === 'dot' ? SX_DOT_KEY : SX_NOTIFY_KEY;
  const on = !_sxRemindOn(key);
  // '1' / '0' (not removed when on), and saved to the account at once, so
  // the switch is the same on every device (firebase.js SYNC_KEYS)
  try { localStorage.setItem(key, on ? '1' : '0'); } catch (e) { }
  if (typeof dcSaveConfigKey === 'function') dcSaveConfigKey(key, on ? '1' : '0');
  // Turning the notification back on today doesn't post one right away for
  // a day already told about; it starts again tomorrow (or now if not told)
  const box = document.querySelector('.sx-games-remind');
  if (box) box.outerHTML = _sxRemindHtml();
  sxSyncGamesDot();
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) sxSyncGamesDot(); });

/* Best scores and the Game of the day result in the account (2026-11-26).
   They were kept on this device only, so a phone and a laptop each had
   their own bests and their own streak. Now also in users/{uid}/data/games:
     { best: { gameId: score }, daily: { date, id, scoreTxt, last, streak } }
   Merged both ways (firebase.js dcMergeUserDoc): the higher best per game
   wins, and the Game of the day result played last wins. Run on sign-in,
   when the site comes back on screen, and after each finished game. */
function _sxSyncGames() {
  if (typeof dcMergeUserDoc !== 'function') return;
  const before = JSON.stringify([_sxGameBest, _sxDaily]);
  dcMergeUserDoc('games', cloud => {
    const best = Object.assign({}, cloud.best || {});
    for (const [id, v] of Object.entries(_sxGameBest)) if (typeof v === 'number' && !(best[id] >= v)) best[id] = v;
    const c = cloud.daily || {}, m = _sxDaily || {};
    let daily = (m.last || '') > (c.last || '') ? m : (c.last || '') > (m.last || '') ? c
      : ((m.streak || 0) >= (c.streak || 0) ? m : c);
    // Played today here while this device still had an older result: if the
    // account says yesterday was played (on another device), the streak goes on
    if (daily === m && m.last && c.last && m.streak === 1) {
      const y = new Date(m.last + 'T12:00:00'); y.setDate(y.getDate() - 1);
      if (c.last === _sxDayKey(y)) daily = Object.assign({}, m, { streak: (c.streak || 0) + 1 });
    }
    return { best, daily: daily && daily.last ? daily : null };
  }).then(saved => {
    if (!saved) return;
    _sxGameBest = Object.assign({}, saved.best || {});
    if (saved.daily && saved.daily.last) _sxDaily = Object.assign({}, saved.daily);
    try { localStorage.setItem('dc_sxGameBest', JSON.stringify(_sxGameBest)); } catch (e) { }
    try { localStorage.setItem('dc_sxGameDaily', JSON.stringify(_sxDaily)); } catch (e) { }
    if (JSON.stringify([_sxGameBest, _sxDaily]) === before) return;
    sxSyncGamesDot();
    // Redraw the Games page if it's on screen (not mid-game: the stage is its own layer)
    const v = document.getElementById('gamesView');
    if (v && v.style.display !== 'none' && v.offsetParent !== null && typeof sxRenderGames === 'function') sxRenderGames();
  });
}
if (typeof dcOnAccountReturn === 'function') dcOnAccountReturn(_sxSyncGames);

// ── The full-screen stage ──
// daily: true for Game of the day (seeded picks, the result is kept)
function sxGameOpen(id, opener, daily) {
  const g = SX_GAMES[id];
  if (!g || !allPlays.length) return;
  _sxGameStopRunning();   // Play again: the last game's timer and sound end
  let el = document.getElementById('sxGameLayer');
  // Play again keeps the button that first opened the game
  if (!el) _sxGameFocus = opener || document.activeElement;
  if (!el) {
    el = document.createElement('div');
    el.id = 'sxGameLayer';
    el.className = 'sx-game';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-labelledby', 'sxGameTitle');
    document.body.appendChild(el);
    el.addEventListener('keydown', _sxGameKeys);
  }
  // The stage takes the game's colour
  el.style.setProperty('--g', _SX_GAME_LOOK[id].color);
  el.innerHTML = `<div class="sx-game-top"><div class="sx-game-head">${_sxGameIco(id)}<div>` +
    (daily ? `<span class="sx-game-kick">${esc(t('sx_daily_k'))}</span>` : '') +
    `<h2 id="sxGameTitle">${esc(t('sx_game_' + id))}</h2>` +
    `<span id="sxGameScore" class="sx-game-score"></span></div></div>` +
    `<button type="button" class="dc-btn dc-btn-plain dc-btn-icon sx-game-close" onclick="sxGameClose()" aria-label="${esc(t('sx_drill_close'))}" title="${esc(t('sx_drill_close'))}">` +
    `<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="m4 4 8 8M12 4l-8 8"/></svg></button></div>` +
    `<div id="sxGameStage" class="sx-game-stage" aria-live="polite"></div>`;
  document.documentElement.classList.add('sx-game-open');
  requestAnimationFrame(() => el.classList.add('is-in'));
  _sxGame = { id, score: 0, round: 0, daily: !!daily };
  // Game of the day draws its picks from the date's seed, other games at random
  _sxRng = daily ? _sxSeeded(_sxDailyToday().seed) : Math.random;
  g.start();
}

function sxGameClose() {
  const el = document.getElementById('sxGameLayer');
  const id = _sxGame && _sxGame.id, wasDaily = _sxGame && _sxGame.daily;
  _sxGameStopRunning();
  _sxGame = null;
  _sxRng = Math.random;
  if (el) el.remove();
  document.documentElement.classList.remove('sx-game-open');
  // The cards are drawn again (new best), so focus goes to the same game's
  // new Play button rather than the old one (the daily card's for the daily)
  sxRenderGames();
  const again = wasDaily ? document.querySelector('#sxGames .sx-daily .dc-btn')
    : id ? document.querySelector(`#sxGames .sx-game-card [onclick^="sxGameOpen('${id}'"]`) : null;
  try { (again || (document.contains(_sxGameFocus) ? _sxGameFocus : null))?.focus(); } catch (e) { }
}

// Ends what the running game has going: its next-round timer, and a game's
// own stop() (Name that tune's sample)
function _sxGameStopRunning() {
  if (!_sxGame) return;
  if (_sxGame.timer) clearTimeout(_sxGame.timer);
  const g = SX_GAMES[_sxGame.id];
  if (g && g.stop) g.stop();
}

// Esc closes; Tab stays inside the stage; each game can add its own keys
function _sxGameKeys(e) {
  if (e.key === 'Escape') { e.preventDefault(); sxGameClose(); return; }
  if (e.key === 'Tab') {
    const f = [...document.querySelectorAll('#sxGameLayer button:not([disabled]), #sxGameLayer input')].filter(x => x.offsetParent);
    if (!f.length) return;
    const i = f.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    return;
  }
  const g = _sxGame && SX_GAMES[_sxGame.id];
  if (g && g.key) g.key(e);
}

function _sxStage(html, focusSel) {
  const st = document.getElementById('sxGameStage');
  if (!st) return null;
  st.innerHTML = html;
  const f = focusSel && st.querySelector(focusSel);
  if (f) f.focus({ preventScroll: true });
  return st;
}

function _sxScoreLine(txt) {
  const el = document.getElementById('sxGameScore');
  if (el) el.textContent = txt;
}

// Pictures for the songs on the stage (picked pictures win)
function _sxSongArt(el, s) {
  if (el) fetchAndInjectImage(el, { imgId: el.id, title: s.title, name: s.title, artist: s.artist, prefKey: 'song:' + s.artist.toLowerCase() + '|||' + s.title.toLowerCase() }, 'song');
}

/* The end of a game: the score, a new best when it is one, and Play again /
   Share score / Back to games. better(a, b) says if a beats b. */
function _sxGameOver(score, scoreTxt, extraHtml) {
  const id = _sxGame.id, old = _sxGameBest[id];
  const isBest = old == null || score > old;
  if (isBest) {
    _sxGameBest[id] = score;
    try { localStorage.setItem('dc_sxGameBest', JSON.stringify(_sxGameBest)); } catch (e) { }
    _sxSyncGames();
  }
  // Game of the day: the first finished try today is kept, and the day
  // streak goes up by one (or starts again after a missed day)
  let dailyLine = '';
  if (_sxGame.daily) {
    const today = _sxDailyToday().key;
    if (_sxDaily.date !== today) {
      const y = new Date(); y.setDate(y.getDate() - 1);
      const streak = _sxDaily.last === _sxDayKey(y) ? (_sxDaily.streak || 0) + 1 : 1;
      _sxDaily = { date: today, id, scoreTxt, last: today, streak };
      try { localStorage.setItem('dc_sxGameDaily', JSON.stringify(_sxDaily)); } catch (e) { }
      // Played: the dot goes and today's notification counts as read
      sxSyncGamesDot();
      _sxSyncGames();
      if (typeof ntGameOfDayDone === 'function') ntGameOfDayDone();
    }
    dailyLine = `<div class="sx-game-daily-line">🔥 ${esc(t('sx_daily_over').replace('{n}', _sxDailyStreak()))}</div>`;
  }
  _sxGame.done = { score, scoreTxt };
  _sxStage(`<div class="sx-game-over">` +
    `<span class="sx-game-over-k">${esc(t('sx_game_over'))}</span>` +
    `<div class="sx-game-over-n">${esc(scoreTxt)}</div>` +
    (isBest && old != null ? `<div class="sx-game-newbest">${esc(t('sx_game_newbest'))}</div>`
      : `<div class="sx-game-over-best">${esc(t('sx_game_best').replace('{n}', (_sxGameBest[id]).toLocaleString()))}</div>`) +
    dailyLine + (extraHtml || '') +
    `<div class="sx-game-over-btns"><button type="button" class="dc-btn dc-btn-main" onclick="sxGameOpen('${id}')">${esc(t('sx_game_again'))}</button>` +
    `<button type="button" class="dc-btn dc-btn-normal" onclick="sxGameShare(this)">${esc(t('sx_game_share'))}</button>` +
    `<button type="button" class="dc-btn dc-btn-plain" onclick="sxGameClose()">${esc(t('sx_game_back'))}</button></div></div>`, '.dc-btn-main');
}

/* A square score card drawn on a canvas, in the theme's colours, then
   handed to the phone's share sheet or downloaded. */
async function sxGameShare(btn) {
  if (!_sxGame || !_sxGame.done) return;
  const id = _sxGame.id, { scoreTxt } = _sxGame.done, daily = _sxGame.daily;
  const gc = getGraphColors(), S = 1080;
  const c = document.createElement('canvas');
  c.width = S; c.height = S;
  const x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, S, S);
  g.addColorStop(0, mixHex(gc.accent, gc.bg, 0.28)); g.addColorStop(0.55, gc.bg); g.addColorStop(1, gc.bg);
  x.fillStyle = g; x.fillRect(0, 0, S, S);
  try { await document.fonts.load('800 120px "Bricolage Grotesque"'); } catch (e) { }
  x.textAlign = 'center';
  x.fillStyle = gc.accent; x.font = '600 40px "IBM Plex Sans", sans-serif';
  x.fillText(t('sx_game_' + id).toUpperCase(), S / 2, 300);
  // Game of the day says so, with the date, under the game's name
  if (daily) {
    const locale = currentLang === 'en' ? 'en-US' : currentLang;
    x.fillStyle = gc.text3; x.font = '500 32px "IBM Plex Sans", sans-serif';
    x.fillText(t('sx_daily_k') + ' · ' + new Date().toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' }), S / 2, 355);
  }
  x.fillStyle = gc.text; x.font = '800 150px "Bricolage Grotesque", sans-serif';
  // Long score lines ("7 / 10") shrink to fit
  let size = 150;
  while (x.measureText(scoreTxt).width > S - 140 && size > 60) { size -= 10; x.font = `800 ${size}px "Bricolage Grotesque", sans-serif`; }
  x.fillText(scoreTxt, S / 2, 520);
  x.fillStyle = gc.text3; x.font = '400 38px "IBM Plex Sans", sans-serif';
  x.fillText(t('sx_game_share_line'), S / 2, 620);
  // the full name with the logo (dcDrawBrand in logo.js)
  dcDrawBrand(x, S / 2, S - 110, _sxBrandOpts(gc, 50));
  const blob = await new Promise(r => c.toBlob(r, 'image/png'));
  if (!blob) return;
  const name = 'dankcharts-' + id + '.png';
  const file = new File([blob], name, { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file] }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
  }
  const a = document.createElement('a');
  a.download = name; a.href = URL.createObjectURL(blob); a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  if (btn) { const o = btn.textContent; btn.textContent = '✓ ' + t('sx_game_saved'); setTimeout(() => { btn.textContent = o; }, 2000); }
}

/* Songs for the games: every song with 3+ plays, most played first, with
   its first play. Rebuilt when the plays change. */
let _sxPool = null;
function _sxSongPool() {
  const gen = _sxIndex().gen;
  if (_sxPool && _sxPool.gen === gen) return _sxPool.list;
  if (!firstSeenMaps) firstSeenMaps = buildFirstSeenMaps();
  const list = [];
  _sxIndex().songs.forEach((o, sk) => { if (o.n >= 3) list.push({ sk, title: o.label, artist: o.sub, n: o.n, first: firstSeenMaps.songFirst[sk] }); });
  list.sort((a, b) => b.n - a.n);
  _sxPool = { gen, list };
  return list;
}
// The games' random: Math.random, or the date's seed during Game of the day
let _sxRng = Math.random;
const _sxRand = n => Math.floor(_sxRng() * n);

// A song card on the stage: picture, title, artist and a line under it
let _sxArtN = 0;
function _sxSongCard(s, valHtml, cls) {
  const id = 'sx-gart-' + (++_sxArtN);
  return { id, html: `<div class="sx-gsong ${cls || ''}"><span class="sx-gart" id="${id}"><span class="thumb-initials">${esc(initials(s.title))}</span></span>` +
    `<span class="sx-gtxt"><b>${esc(s.title)}</b><span>${esc(s.artist)}</span></span><div class="sx-gval">${valHtml}</div></div>` };
}

// ── Higher or lower ──
/* Which song has more plays? The left one shows its count; say if the right
   one is higher or lower. Keep going until a wrong answer. Pairs come from
   the top 600 songs and are kept close (no more than 3x apart), with
   different counts. Keys: ↑ higher, ↓ lower. */
SX_GAMES.hl = {
  start() {
    const pool = _sxSongPool().slice(0, 600);
    if (pool.length < 10) { _sxStage(`<p class="sx-note">${esc(t('sx_game_small'))}</p>`); return; }
    _sxGame.pool = pool;
    _sxGame.left = pool[_sxRand(pool.length)];
    this.round();
  },
  pickRight(left) {
    const pool = _sxGame.pool;
    for (let i = 0; i < 200; i++) {
      const s = pool[_sxRand(pool.length)];
      if (s.sk !== left.sk && s.n !== left.n && s.n <= left.n * 3 && s.n * 3 >= left.n) return s;
    }
    return pool.find(s => s.sk !== left.sk && s.n !== left.n);
  },
  round() {
    const G = _sxGame, L = G.left, R = G.right = this.pickRight(L);
    G.locked = false;
    _sxScoreLine(t('sx_hl_streak').replace('{n}', G.score) + ' · ' + t('sx_game_best').replace('{n}', Math.max(G.score, _sxGameBest.hl || 0).toLocaleString()));
    const a = _sxSongCard(L, `<em>${L.n.toLocaleString()}</em> ${esc(t('sx_plays'))}`);
    const b = _sxSongCard(R, `<em id="sxHlAns">?</em>` +
      `<div class="sx-hl-btns"><button type="button" class="dc-btn dc-btn-main" data-hl="hi">▲ ${esc(t('sx_hl_higher'))}</button>` +
      `<button type="button" class="dc-btn dc-btn-normal" data-hl="lo">▼ ${esc(t('sx_hl_lower'))}</button></div>`);
    const st = _sxStage(`<p class="sx-game-q">${esc(t('sx_hl_q').replace('{song}', R.title))}</p>` +
      `<div class="sx-hl">${a.html}<span class="sx-vs">${esc(t('sx_vs_short'))}</span>${b.html}</div><p id="sxHlRes" class="sx-game-res"></p>`, '[data-hl="hi"]');
    if (!st) return;
    _sxSongArt(document.getElementById(a.id), L);
    _sxSongArt(document.getElementById(b.id), R);
    st.querySelectorAll('[data-hl]').forEach(btn => btn.addEventListener('click', () => this.answer(btn.dataset.hl)));
  },
  key(e) {
    if (e.key === 'ArrowUp') { e.preventDefault(); this.answer('hi'); }
    if (e.key === 'ArrowDown') { e.preventDefault(); this.answer('lo'); }
  },
  answer(dir) {
    const G = _sxGame;
    if (!G || G.locked || !G.right) return;
    G.locked = true;
    const L = G.left, R = G.right, right = dir === 'hi' ? R.n > L.n : R.n < L.n;
    document.querySelectorAll('#sxGameStage [data-hl]').forEach(b => { b.disabled = true; });
    const ans = document.getElementById('sxHlAns');
    if (ans) { ans.textContent = R.n.toLocaleString(); ans.classList.add(right ? 'is-right' : 'is-wrong'); }
    const res = document.getElementById('sxHlRes');
    if (right) {
      G.score++;
      if (res) res.innerHTML = `<span class="sx-right">${esc(t('sx_game_right'))}</span>`;
      _sxScoreLine(t('sx_hl_streak').replace('{n}', G.score) + ' · ' + t('sx_game_best').replace('{n}', Math.max(G.score, _sxGameBest.hl || 0).toLocaleString()));
      // The right song moves to the left for the next pair
      G.timer = setTimeout(() => { if (_sxGame === G) { G.left = R; this.round(); } }, 1300);
    } else {
      if (res) res.innerHTML = `<span class="sx-wrong">${esc(t(R.n > L.n ? 'sx_hl_was_more' : 'sx_hl_was_less').replace('{song}', R.title))}</span>`;
      G.timer = setTimeout(() => { if (_sxGame === G) _sxGameOver(G.score, t('sx_hl_final').replace('{n}', G.score)); }, 1600);
    }
  },
};

// ── Guess the year (step 8) ──
/* Ten songs; for each, tap the year you first played it. Spot on is 100
   points, a year off 50, two years off 20, so the most is 1,000. Songs are
   drawn year by year, so every year of the library turns up. Keys: the
   year buttons are ordinary buttons (Tab / Enter). */
SX_GAMES.year = {
  start() {
    const pool = _sxSongPool().slice(0, 2000).filter(s => s.first);
    const byYear = new Map();
    pool.forEach(s => { const y = s.first.getFullYear(); if (!byYear.has(y)) byYear.set(y, []); byYear.get(y).push(s); });
    const years = [...byYear.keys()].sort();
    if (years.length < 2) { _sxStage(`<p class="sx-note">${esc(t('sx_game_small'))}</p>`); return; }
    _sxGame.years = years;
    _sxGame.byYear = byYear;
    _sxGame.seen = new Set();
    this.round();
  },
  round() {
    const G = _sxGame;
    G.round++;
    G.locked = false;
    // A random year, then a random song from it not asked yet
    let s = null;
    for (let i = 0; i < 50 && !s; i++) {
      const list = G.byYear.get(G.years[_sxRand(G.years.length)]);
      const c = list[_sxRand(list.length)];
      if (!G.seen.has(c.sk)) s = c;
    }
    G.song = s;
    G.seen.add(s.sk);
    _sxScoreLine(t('sx_round').replace('{n}', G.round).replace('{of}', 10) + ' · ' + t('sx_points').replace('{n}', G.score.toLocaleString()));
    const card = _sxSongCard(s, `<em class="sx-gsmall">${s.n.toLocaleString()} ${esc(t('sx_plays'))}</em>`);
    const btns = G.years.map(y => `<button type="button" class="dc-btn dc-btn-normal sx-year-btn" data-y="${y}">${y}</button>`).join('');
    const st = _sxStage(`<p class="sx-game-q">${esc(t('sx_year_q'))}</p>${card.html}<div class="sx-year-btns">${btns}</div><p id="sxGameRes" class="sx-game-res"></p>`, '.sx-year-btn');
    _sxSongArt(document.getElementById(card.id), s);
    st.querySelectorAll('[data-y]').forEach(b => b.addEventListener('click', () => this.answer(+b.dataset.y)));
  },
  answer(y) {
    const G = _sxGame;
    if (!G || G.locked) return;
    G.locked = true;
    const real = G.song.first.getFullYear(), off = Math.abs(y - real);
    const pts = off === 0 ? 100 : off === 1 ? 50 : off === 2 ? 20 : 0;
    G.score += pts;
    document.querySelectorAll('#sxGameStage [data-y]').forEach(b => {
      b.disabled = true;
      if (+b.dataset.y === real) b.classList.add('is-right');
      else if (+b.dataset.y === y) b.classList.add('is-wrong');
    });
    const locale = currentLang === 'en' ? 'en-US' : currentLang;
    const date = G.song.first.toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' });
    const res = document.getElementById('sxGameRes');
    if (res) res.innerHTML = `<span class="${pts ? 'sx-right' : 'sx-wrong'}">${esc(t(pts === 100 ? 'sx_year_exact' : pts ? 'sx_year_close' : 'sx_year_miss').replace('{pts}', pts).replace('{date}', date))}</span>`;
    _sxScoreLine(t('sx_round').replace('{n}', G.round).replace('{of}', 10) + ' · ' + t('sx_points').replace('{n}', G.score.toLocaleString()));
    G.timer = setTimeout(() => {
      if (_sxGame !== G) return;
      if (G.round >= 10) _sxGameOver(G.score, t('sx_points').replace('{n}', G.score.toLocaleString()));
      else this.round();
    }, 1900);
  },
};

// ── Which came first? (step 8) ──
/* Two songs: tap the one you played first. Their first plays are at least
   30 days apart. Keep going until a wrong answer. Keys: ← / →. */
SX_GAMES.first = {
  start() {
    const pool = _sxSongPool().slice(0, 1500).filter(s => s.first);
    if (pool.length < 10) { _sxStage(`<p class="sx-note">${esc(t('sx_game_small'))}</p>`); return; }
    _sxGame.pool = pool;
    this.round();
  },
  round() {
    const G = _sxGame, pool = G.pool;
    G.locked = false;
    let a = null, b = null;
    for (let i = 0; i < 300; i++) {
      a = pool[_sxRand(pool.length)]; b = pool[_sxRand(pool.length)];
      if (a.sk !== b.sk && Math.abs(a.first - b.first) >= 30 * _SX_DAY) break;
    }
    G.pair = [a, b];
    _sxScoreLine(t('sx_hl_streak').replace('{n}', G.score) + ' · ' + t('sx_game_best').replace('{n}', Math.max(G.score, _sxGameBest.first || 0).toLocaleString()));
    const ca = _sxSongCard(a, `<button type="button" class="dc-btn dc-btn-main" data-f="0">${esc(t('sx_first_this'))}</button><em class="sx-gsmall" id="sxF0"></em>`);
    const cb = _sxSongCard(b, `<button type="button" class="dc-btn dc-btn-main" data-f="1">${esc(t('sx_first_this'))}</button><em class="sx-gsmall" id="sxF1"></em>`);
    const st = _sxStage(`<p class="sx-game-q">${esc(t('sx_first_q'))}</p><div class="sx-hl">${ca.html}<span class="sx-vs">${esc(t('sx_vs_short'))}</span>${cb.html}</div><p id="sxGameRes" class="sx-game-res"></p>`, '[data-f="0"]');
    _sxSongArt(document.getElementById(ca.id), a);
    _sxSongArt(document.getElementById(cb.id), b);
    st.querySelectorAll('[data-f]').forEach(x => x.addEventListener('click', () => this.answer(+x.dataset.f)));
  },
  key(e) {
    if (e.key === 'ArrowLeft') { e.preventDefault(); this.answer(0); }
    if (e.key === 'ArrowRight') { e.preventDefault(); this.answer(1); }
  },
  answer(i) {
    const G = _sxGame;
    if (!G || G.locked || !G.pair) return;
    G.locked = true;
    const [a, b] = G.pair, firstI = a.first < b.first ? 0 : 1, right = i === firstI;
    const locale = currentLang === 'en' ? 'en-US' : currentLang;
    [a, b].forEach((s, j) => {
      const el = document.getElementById('sxF' + j);
      if (el) { el.textContent = s.first.toLocaleDateString(locale, { day: 'numeric', month: 'short', year: 'numeric' }); el.classList.add(j === firstI ? 'is-right' : 'is-other'); }
    });
    document.querySelectorAll('#sxGameStage [data-f]').forEach(x => { x.disabled = true; });
    const res = document.getElementById('sxGameRes');
    if (right) {
      G.score++;
      if (res) res.innerHTML = `<span class="sx-right">${esc(t('sx_game_right'))}</span>`;
      _sxScoreLine(t('sx_hl_streak').replace('{n}', G.score) + ' · ' + t('sx_game_best').replace('{n}', Math.max(G.score, _sxGameBest.first || 0).toLocaleString()));
      G.timer = setTimeout(() => { if (_sxGame === G) this.round(); }, 1600);
    } else {
      if (res) res.innerHTML = `<span class="sx-wrong">${esc(t('sx_first_wrong').replace('{song}', [a, b][firstI].title))}</span>`;
      G.timer = setTimeout(() => { if (_sxGame === G) _sxGameOver(G.score, t('sx_hl_final').replace('{n}', G.score)); }, 1900);
    }
  },
};

// ── Guess the #1 (step 8) ──
/* Ten weeks from your weekly chart; for each, pick its #1 song from four.
   The other three charted that same week (or near it), so it takes
   memory, not just knowing your favourites. Keys: 1–4. */
SX_GAMES.one = {
  start() {
    const run = _crFull('week');
    const tab = run.result.songs || {};
    const weeks = new Map(); // week -> [{ sk, rank }]
    for (const sk in tab) for (const e of tab[sk].entries) {
      if (e.rank > 15) continue;
      if (!weeks.has(e.periodKey)) weeks.set(e.periodKey, []);
      weeks.get(e.periodKey).push({ sk, rank: e.rank });
    }
    const usable = [...weeks.entries()].filter(([, l]) => l.some(x => x.rank === 1) && l.length >= 4).map(([w]) => w);
    if (usable.length < 10) { _sxStage(`<p class="sx-note">${esc(t('sx_game_small'))}</p>`); return; }
    _sxGame.weeks = weeks;
    _sxGame.usable = usable;
    _sxGame.tab = tab;
    _sxGame.seen = new Set();
    this.round();
  },
  song(sk) {
    const e = _sxGame.tab[sk], o = _sxIndex().songs.get(sk);
    return { sk, title: (e && e._title) || (o && o.label) || sk, artist: (e && e._artist) || (o && o.sub) || '' };
  },
  round() {
    const G = _sxGame;
    G.round++;
    G.locked = false;
    let w;
    do { w = G.usable[_sxRand(G.usable.length)]; } while (G.seen.has(w) && G.seen.size < G.usable.length);
    G.seen.add(w);
    const list = G.weeks.get(w);
    const one = list.find(x => x.rank === 1);
    const others = list.filter(x => x.rank !== 1).sort(() => _sxRng() - 0.5).slice(0, 3);
    const opts = [one, ...others].sort(() => _sxRng() - 0.5).map(x => this.song(x.sk));
    G.ans = opts.findIndex(o => o.sk === one.sk);
    G.opts = opts;
    _sxScoreLine(t('sx_round').replace('{n}', G.round).replace('{of}', 10) + ' · ' + t('sx_one_score').replace('{n}', G.score));
    const ids = [];
    const html = opts.map((o, i) => {
      const id = 'sx-gart-' + (++_sxArtN);
      ids.push(id);
      return `<button type="button" class="sx-one-opt" data-o="${i}"><span class="sx-one-k">${i + 1}</span>` +
        `<span class="sx-gart sx-gart-sm" id="${id}"><span class="thumb-initials">${esc(initials(o.title))}</span></span>` +
        `<span class="sx-gtxt"><b>${esc(o.title)}</b><span>${esc(o.artist)}</span></span></button>`;
    }).join('');
    const st = _sxStage(`<p class="sx-game-q">${esc(t('sx_one_q').replace('{week}', crPeriodTitle('week', w)))}</p>` +
      `<div class="sx-one-opts">${html}</div><p id="sxGameRes" class="sx-game-res"></p>`, '.sx-one-opt');
    opts.forEach((o, i) => _sxSongArt(document.getElementById(ids[i]), o));
    st.querySelectorAll('[data-o]').forEach(b => b.addEventListener('click', () => this.answer(+b.dataset.o)));
  },
  key(e) {
    if (/^[1-4]$/.test(e.key)) { e.preventDefault(); this.answer(+e.key - 1); }
  },
  answer(i) {
    const G = _sxGame;
    if (!G || G.locked || !G.opts || i >= G.opts.length) return;
    G.locked = true;
    const right = i === G.ans;
    if (right) G.score++;
    document.querySelectorAll('#sxGameStage [data-o]').forEach(b => {
      b.disabled = true;
      if (+b.dataset.o === G.ans) b.classList.add('is-right');
      else if (+b.dataset.o === i) b.classList.add('is-wrong');
    });
    const res = document.getElementById('sxGameRes');
    if (res) res.innerHTML = right ? `<span class="sx-right">${esc(t('sx_game_right'))}</span>`
      : `<span class="sx-wrong">${esc(t('sx_one_was').replace('{song}', G.opts[G.ans].title))}</span>`;
    _sxScoreLine(t('sx_round').replace('{n}', G.round).replace('{of}', 10) + ' · ' + t('sx_one_score').replace('{n}', G.score));
    G.timer = setTimeout(() => {
      if (_sxGame !== G) return;
      if (G.round >= 10) _sxGameOver(G.score, t('sx_one_final').replace('{n}', G.score));
      else this.round();
    }, 1700);
  },
};

// ── The eight newer games (2026-11-01) ───────────────────────────────────────
// A shuffled copy, by the games' random (so Game of the day stays the same)
function _sxShuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = _sxRand(i + 1); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
// n random items from a list, no repeats
const _sxPickN = (arr, n) => _sxShuffle(arr).slice(0, n);
const _sxLocale = () => currentLang === 'en' ? 'en-US' : currentLang;

/* Peaks on your weekly chart for every song that charted: { sk: { peak,
   week, title, artist } }, plus the lowest rank the chart goes to. */
function _sxWeekPeaks() {
  const tab = _crFull('week').result.songs || {};
  const out = {};
  let max = 0;
  for (const sk in tab) {
    const e = tab[sk];
    let best = null;
    for (const x of e.entries) { if (x.rank > max) max = x.rank; if (!best || x.rank < best.rank) best = x; }
    if (!best) continue;
    const o = _sxIndex().songs.get(sk);
    out[sk] = { sk, peak: best.rank, week: best.periodKey, title: e._title || (o && o.label) || sk, artist: e._artist || (o && o.sub) || '', n: o ? o.n : 0 };
  }
  return { songs: out, max };
}

/* A ten-round pick-one quiz, shared by most of the newer games. cfg:
     prepare(G)  true when the library has enough for it (fills G), or a
                 translation key for the note shown instead
     make(G)     { q, top, arts: [[element id, song]], opts, ans, why(right) }
                 opts are songs ({ title, artist }) or text ({ label, sub })
     after(G, r) optional, runs once the round is on the stage
     reveal(G)   optional, runs once an answer is in
     stop()      optional, runs when the game closes
   One point per right answer; keys 1–4. */
function _sxQuiz(cfg) {
  return {
    start() {
      const ok = cfg.prepare(_sxGame);
      if (ok !== true) { _sxStage(`<p class="sx-note">${esc(t(typeof ok === 'string' ? ok : 'sx_game_small'))}</p>`); return; }
      this.round();
    },
    round() {
      const G = _sxGame;
      G.round++;
      G.locked = false;
      const r = G.cur = cfg.make(G);
      _sxScoreLine(t('sx_round').replace('{n}', G.round).replace('{of}', 10) + ' · ' + t('sx_one_score').replace('{n}', G.score));
      const arts = (r.arts || []).slice();
      const opts = r.opts.map((o, i) => {
        if (o.title != null) {
          const id = 'sx-gart-' + (++_sxArtN);
          arts.push([id, o]);
          return `<button type="button" class="sx-one-opt" data-o="${i}"><span class="sx-one-k">${i + 1}</span>` +
            `<span class="sx-gart sx-gart-sm" id="${id}"><span class="thumb-initials">${esc(initials(o.title))}</span></span>` +
            `<span class="sx-gtxt"><b>${esc(o.title)}</b><span>${esc(o.artist)}</span></span></button>`;
        }
        return `<button type="button" class="sx-one-opt is-text" data-o="${i}"><span class="sx-one-k">${i + 1}</span>` +
          `<span class="sx-gtxt"><b>${esc(o.label)}</b>${o.sub ? `<span>${esc(o.sub)}</span>` : ''}</span></button>`;
      }).join('');
      const st = _sxStage(`<p class="sx-game-q">${esc(r.q)}</p>${r.top || ''}<div class="sx-one-opts">${opts}</div><p id="sxGameRes" class="sx-game-res"></p>`, '.sx-one-opt');
      if (!st) return;
      arts.forEach(([id, s]) => {
        const el = document.getElementById(id);
        if (el && s.kind === 'artist') fetchAndInjectImage(el, { imgId: id, name: s.name, prefKey: 'artist:' + s.name.toLowerCase() }, 'artist');
        else _sxSongArt(el, s);
      });
      st.querySelectorAll('[data-o]').forEach(b => b.addEventListener('click', () => this.answer(+b.dataset.o)));
      if (cfg.after) cfg.after(G, r);
    },
    key(e) {
      if (/^[1-4]$/.test(e.key)) { e.preventDefault(); this.answer(+e.key - 1); }
    },
    answer(i) {
      const G = _sxGame, r = G && G.cur;
      if (!G || G.locked || !r || i >= r.opts.length) return;
      G.locked = true;
      const right = i === r.ans;
      if (right) G.score++;
      document.querySelectorAll('#sxGameStage [data-o]').forEach(b => {
        b.disabled = true;
        if (+b.dataset.o === r.ans) b.classList.add('is-right');
        else if (+b.dataset.o === i) b.classList.add('is-wrong');
      });
      const res = document.getElementById('sxGameRes');
      if (res) res.innerHTML = `<span class="${right ? 'sx-right' : 'sx-wrong'}">${esc(r.why(right))}</span>`;
      if (cfg.reveal) cfg.reveal(G, r);
      _sxScoreLine(t('sx_round').replace('{n}', G.round).replace('{of}', 10) + ' · ' + t('sx_one_score').replace('{n}', G.score));
      G.timer = setTimeout(() => {
        if (_sxGame !== G) return;
        if (G.round >= 10) _sxGameOver(G.score, t('sx_one_final').replace('{n}', G.score));
        else this.round();
      }, r.wait || 2000);
    },
    stop() { if (cfg.stop) cfg.stop(); },
  };
}

// ── Name that tune ──
/* A short sample of one of your songs (the same iTunes / Deezer lookup as
   the ▶ samples elsewhere); pick which song it is from four. A song with no
   sample is swapped for another without using up a round. The next song's
   sample is looked up while you answer, so rounds start quickly. */
const _SX_TUNE_SECS = 6;
function _sxTuneStop() {
  const G = _sxGame;
  if (G && G.audio) { try { G.audio.pause(); } catch (e) { } G.audio = null; }
  if (G && G.audioTimer) { clearTimeout(G.audioTimer); G.audioTimer = null; }
}
function _sxTuneTakes(s) {
  return _ceremonyPreviewTakes({ title: s.title, artist: s.artist, album: '' }, 'song').catch(() => []);
}
// Plays the round's sample from the start for a few seconds
function _sxTunePlay() {
  const G = _sxGame;
  if (!G || !G.tuneUrl) return;
  _sxTuneStop();
  if (typeof _ceremonyStopAudio === 'function') _ceremonyStopAudio();
  const a = G.audio = new Audio(G.tuneUrl);
  a.volume = 0.8;
  const btn = document.getElementById('sxTuneBtn');
  if (btn) btn.classList.add('is-on');
  a.play().catch(() => { });
  G.audioTimer = setTimeout(() => {
    if (G.audio === a) { a.pause(); G.audio = null; }
    const b = document.getElementById('sxTuneBtn');
    if (b) b.classList.remove('is-on');
  }, _SX_TUNE_SECS * 1000);
}
SX_GAMES.tune = _sxQuiz({
  prepare(G) {
    G.pool = _sxSongPool().slice(0, 300);
    if (G.pool.length < 10) return false;
    G.seen = new Set();
    G.next = G.pool[_sxRand(G.pool.length)];
    _sxTuneTakes(G.next);   // start looking it up now
    return true;
  },
  make(G) {
    const s = G.song = G.next;
    G.seen.add(s.sk);
    // Three other songs, by other artists, so the sample alone decides it
    const others = _sxPickN(G.pool.filter(x => x.sk !== s.sk && x.artist !== s.artist), 3);
    const opts = _sxShuffle([s, ...others]);
    // The next round's song, looked up in the background
    let nx = null;
    for (let i = 0; i < 50 && !nx; i++) { const c = G.pool[_sxRand(G.pool.length)]; if (!G.seen.has(c.sk)) nx = c; }
    G.next = nx || G.pool[_sxRand(G.pool.length)];
    return {
      q: t('sx_tune_q'),
      top: `<div class="sx-tune"><button type="button" id="sxTuneBtn" class="sx-tune-disc" onclick="_sxTunePlay()" aria-label="${esc(t('sx_tune_again'))}" title="${esc(t('sx_tune_again'))}" disabled>🎧</button>` +
        `<span id="sxTuneNote" class="sx-tune-note">${esc(t('sx_tune_finding'))}</span></div>`,
      opts, ans: opts.indexOf(s), wait: 2600,
      why: right => right ? t('sx_game_right') : t('sx_one_was').replace('{song}', s.title),
    };
  },
  async after(G, r) {
    const s = G.song;
    const takes = await _sxTuneTakes(s);
    if (_sxGame !== G || G.cur !== r) return;
    if (!takes.length) {
      // No sample for this one: try another song, the round isn't used up
      G.skips = (G.skips || 0) + 1;
      if (G.skips > 12) { _sxStage(`<p class="sx-note">${esc(t('sx_tune_none'))}</p>`); return; }
      G.round--;
      SX_GAMES.tune.round();
      return;
    }
    G.skips = 0;
    G.tuneUrl = takes[0].url;
    _sxTuneTakes(G.next);
    const btn = document.getElementById('sxTuneBtn'), note = document.getElementById('sxTuneNote');
    if (btn) btn.disabled = false;
    if (note) note.textContent = t('sx_tune_tap');
    _sxTunePlay();
  },
  stop: _sxTuneStop,
});

// ── How many plays? ──
/* One song; guess its plays on a slider (log scale, so small and big counts
   are both easy to reach). 100 points within 10%, falling to nothing at three
   times off either way; ten songs, so the most is 1,000. Enter guesses. */
SX_GAMES.plays = {
  start() {
    const pool = _sxSongPool().slice(0, 500);
    if (pool.length < 10) { _sxStage(`<p class="sx-note">${esc(t('sx_game_small'))}</p>`); return; }
    _sxGame.pool = pool;
    _sxGame.max = pool[0].n;
    _sxGame.seen = new Set();
    this.round();
  },
  // Slider position (0–1000) ↔ plays, on a log scale from 1 to the top count
  toN(pos) { return Math.max(1, Math.round(Math.exp(pos / 1000 * Math.log(_sxGame.max)))); },
  toPos(n) { return Math.round(Math.log(Math.max(1, n)) / Math.log(_sxGame.max) * 1000); },
  round() {
    const G = _sxGame;
    G.round++;
    G.locked = false;
    let s = null;
    for (let i = 0; i < 50 && !s; i++) { const c = G.pool[_sxRand(G.pool.length)]; if (!G.seen.has(c.sk)) s = c; }
    G.song = s || G.pool[_sxRand(G.pool.length)];
    G.seen.add(G.song.sk);
    _sxScoreLine(t('sx_round').replace('{n}', G.round).replace('{of}', 10) + ' · ' + t('sx_points').replace('{n}', G.score.toLocaleString()));
    const card = _sxSongCard(G.song, `<em id="sxPlaysAns">?</em>`);
    const mid = this.toN(500);
    const st = _sxStage(`<p class="sx-game-q">${esc(t('sx_plays_q'))}</p>${card.html}` +
      `<div class="sx-plays"><output id="sxPlaysOut" class="sx-plays-out">${mid.toLocaleString()}</output>` +
      `<input id="sxPlaysIn" class="sx-plays-in" type="range" min="0" max="1000" value="500" aria-label="${esc(t('sx_plays_q'))}">` +
      `<div class="sx-plays-ends"><span>1</span><span>${G.max.toLocaleString()}</span></div>` +
      `<button type="button" class="dc-btn dc-btn-main" id="sxPlaysGo">${esc(t('sx_plays_go'))}</button></div>` +
      `<p id="sxGameRes" class="sx-game-res"></p>`, '#sxPlaysIn');
    if (!st) return;
    _sxSongArt(document.getElementById(card.id), G.song);
    const inp = document.getElementById('sxPlaysIn'), out = document.getElementById('sxPlaysOut');
    inp.addEventListener('input', () => { out.textContent = this.toN(+inp.value).toLocaleString(); });
    document.getElementById('sxPlaysGo').addEventListener('click', () => this.answer());
  },
  key(e) {
    if (e.key === 'Enter' && e.target && e.target.id === 'sxPlaysIn') { e.preventDefault(); this.answer(); }
  },
  answer() {
    const G = _sxGame;
    if (!G || G.locked) return;
    G.locked = true;
    const inp = document.getElementById('sxPlaysIn');
    const guess = this.toN(+inp.value), real = G.song.n;
    const off = Math.abs(Math.log(guess / real));
    const pts = off <= Math.log(1.1) ? 100 : Math.max(0, Math.round(100 * (1 - off / Math.log(3))));
    G.score += pts;
    inp.disabled = true;
    document.getElementById('sxPlaysGo').disabled = true;
    const ans = document.getElementById('sxPlaysAns');
    if (ans) { ans.textContent = real.toLocaleString(); ans.classList.add(pts >= 50 ? 'is-right' : 'is-wrong'); }
    const res = document.getElementById('sxGameRes');
    if (res) res.innerHTML = `<span class="${pts ? 'sx-right' : 'sx-wrong'}">${esc(t('sx_plays_res').replace('{n}', real.toLocaleString()).replace('{guess}', guess.toLocaleString()).replace('{pts}', pts))}</span>`;
    _sxScoreLine(t('sx_round').replace('{n}', G.round).replace('{of}', 10) + ' · ' + t('sx_points').replace('{n}', G.score.toLocaleString()));
    G.timer = setTimeout(() => {
      if (_sxGame !== G) return;
      if (G.round >= 10) _sxGameOver(G.score, t('sx_points').replace('{n}', G.score.toLocaleString()));
      else this.round();
    }, 2200);
  },
};

// ── Top 5 in order ──
/* Your top 5 artists or songs of one year, shuffled; tap them in order from
   #1 down. 20 points for each one in its right place (a tie counts either
   way), five rounds, so the most is 500. Undo takes the last tap back.
   Keys: 1–5 tap the item in that spot. */
SX_GAMES.top5 = {
  start() {
    // Plays per artist and per song, year by year
    const years = new Map();
    for (const p of allPlays) {
      const y = tzDateOf(p).getFullYear();
      let o = years.get(y);
      if (!o) years.set(y, o = { artists: new Map(), songs: new Map() });
      for (const a of p.artists) o.artists.set(a, (o.artists.get(a) || 0) + 1);
      const sk = songKey(p);
      const s = o.songs.get(sk);
      if (s) s.n++; else o.songs.set(sk, { title: p.title, artist: p.artist, n: 1 });
    }
    const rounds = [];
    years.forEach((o, y) => {
      const ar = [...o.artists.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, n]) => ({ label: k, n, kind: 'artist', name: k }));
      const so = [...o.songs.values()].sort((a, b) => b.n - a.n).slice(0, 5).map(s => ({ label: s.title, sub: s.artist, n: s.n, title: s.title, artist: s.artist }));
      if (ar.length === 5 && ar[0].n >= 10) rounds.push({ y, type: 'artists', list: ar });
      if (so.length === 5 && so[0].n >= 5) rounds.push({ y, type: 'songs', list: so });
    });
    if (rounds.length < 2) { _sxStage(`<p class="sx-note">${esc(t('sx_game_small'))}</p>`); return; }
    _sxGame.rounds = _sxPickN(rounds, 5);
    this.round();
  },
  round() {
    const G = _sxGame, R = G.cur = G.rounds[G.round];
    G.round++;
    G.locked = false;
    G.picked = [];
    G.order = _sxShuffle(R.list);
    _sxScoreLine(t('sx_round').replace('{n}', G.round).replace('{of}', G.rounds.length) + ' · ' + t('sx_points').replace('{n}', G.score.toLocaleString()));
    const arts = [];
    const items = G.order.map((o, i) => {
      const id = 'sx-gart-' + (++_sxArtN);
      arts.push([id, o]);
      return `<button type="button" class="sx-t5o" data-t="${i}"><span class="sx-t5o-n" id="sxT5n${i}">${i + 1}</span>` +
        `<span class="sx-gart sx-gart-sm" id="${id}"><span class="thumb-initials">${esc(initials(o.label))}</span></span>` +
        `<span class="sx-gtxt"><b>${esc(o.label)}</b>${o.sub ? `<span>${esc(o.sub)}</span>` : ''}</span><span class="sx-t5o-real" id="sxT5r${i}"></span></button>`;
    }).join('');
    const st = _sxStage(`<p class="sx-game-q">${esc(t(R.type === 'artists' ? 'sx_top5_q_artists' : 'sx_top5_q_songs').replace('{year}', R.y))}</p>` +
      `<p class="sx-t5o-hint">${esc(t('sx_top5_hint'))}</p><div class="sx-t5o-list">${items}</div>` +
      `<div class="sx-t5o-btns"><button type="button" class="dc-btn dc-btn-plain" id="sxT5Undo" disabled>${esc(t('sx_top5_undo'))}</button></div>` +
      `<p id="sxGameRes" class="sx-game-res"></p>`, '.sx-t5o');
    if (!st) return;
    arts.forEach(([id, o]) => {
      const el = document.getElementById(id);
      if (o.kind === 'artist') fetchAndInjectImage(el, { imgId: id, name: o.name, prefKey: 'artist:' + o.name.toLowerCase() }, 'artist');
      else _sxSongArt(el, o);
    });
    st.querySelectorAll('[data-t]').forEach(b => b.addEventListener('click', () => this.tap(+b.dataset.t)));
    document.getElementById('sxT5Undo').addEventListener('click', () => this.undo());
  },
  // Paints the numbers: picked ones show their place, the rest their key
  paint() {
    const G = _sxGame;
    G.order.forEach((o, i) => {
      const at = G.picked.indexOf(i), b = document.querySelector(`#sxGameStage [data-t="${i}"]`), n = document.getElementById('sxT5n' + i);
      if (b) b.classList.toggle('is-picked', at >= 0);
      if (n) n.textContent = at >= 0 ? '#' + (at + 1) : String(i + 1);
    });
    const u = document.getElementById('sxT5Undo');
    if (u) u.disabled = !G.picked.length || G.locked;
  },
  tap(i) {
    const G = _sxGame;
    if (!G || G.locked || G.picked.includes(i)) return;
    G.picked.push(i);
    this.paint();
    if (G.picked.length === 5) this.check();
  },
  undo() {
    const G = _sxGame;
    if (!G || G.locked) return;
    G.picked.pop();
    this.paint();
  },
  key(e) {
    if (/^[1-5]$/.test(e.key)) { e.preventDefault(); this.tap(+e.key - 1); }
    if (e.key === 'Backspace') { e.preventDefault(); this.undo(); }
  },
  check() {
    const G = _sxGame, R = G.cur;
    G.locked = true;
    let right = 0;
    G.picked.forEach((oi, place) => {
      const o = G.order[oi], ok = o.n === R.list[place].n;
      if (ok) right++;
      const b = document.querySelector(`#sxGameStage [data-t="${oi}"]`);
      if (b) { b.disabled = true; b.classList.add(ok ? 'is-right' : 'is-wrong'); }
      const real = document.getElementById('sxT5r' + oi);
      if (real) real.textContent = '#' + (R.list.findIndex(x => x.n === o.n) + 1) + ' · ' + o.n.toLocaleString() + ' ' + t('sx_plays');
    });
    this.paint();
    G.score += right * 20;
    const res = document.getElementById('sxGameRes');
    if (res) res.innerHTML = `<span class="${right >= 3 ? 'sx-right' : 'sx-wrong'}">${esc(t('sx_top5_res').replace('{n}', right).replace('{pts}', right * 20))}</span>`;
    _sxScoreLine(t('sx_round').replace('{n}', G.round).replace('{of}', G.rounds.length) + ' · ' + t('sx_points').replace('{n}', G.score.toLocaleString()));
    // A Next button here, not a timer: the real order takes a moment to read
    const btns = document.querySelector('#sxGameStage .sx-t5o-btns');
    if (btns) {
      const last = G.round >= G.rounds.length;
      btns.innerHTML = `<button type="button" class="dc-btn dc-btn-main" id="sxT5Next">${esc(t(last ? 'sx_top5_finish' : 'sx_top5_next'))}</button>`;
      const nx = document.getElementById('sxT5Next');
      nx.addEventListener('click', () => {
        if (_sxGame !== G) return;
        if (last) _sxGameOver(G.score, t('sx_points').replace('{n}', G.score.toLocaleString()));
        else this.round();
      });
      nx.focus({ preventScroll: true });
    }
  },
};

// ── Their biggest song ──
/* An artist you play (4+ songs, one clearly ahead); which of four of their
   songs have you played most? */
SX_GAMES.big = _sxQuiz({
  prepare(G) {
    const by = new Map();
    _sxIndex().songs.forEach((o, sk) => {
      if (!o.sub) return;
      if (!by.has(o.sub)) by.set(o.sub, []);
      by.get(o.sub).push({ sk, title: o.label, artist: o.sub, n: o.n });
    });
    G.artists = [];
    by.forEach((list, a) => {
      list.sort((x, y) => y.n - x.n);
      if (list.length >= 4 && list[0].n >= 5 && list[0].n > list[1].n) G.artists.push({ name: a, list });
    });
    G.artists.sort((x, y) => y.list[0].n - x.list[0].n);
    G.artists = G.artists.slice(0, 120);
    if (G.artists.length < 5) return false;
    G.seen = new Set();
    return true;
  },
  make(G) {
    let A = null;
    for (let i = 0; i < 50 && !A; i++) { const c = G.artists[_sxRand(G.artists.length)]; if (!G.seen.has(c.name)) A = c; }
    A = A || G.artists[_sxRand(G.artists.length)];
    G.seen.add(A.name);
    const top = A.list[0];
    // The others come from their next ten, so they are songs you know too
    const opts = _sxShuffle([top, ..._sxPickN(A.list.slice(1, 11), 3)]);
    const id = 'sx-gart-' + (++_sxArtN);
    return {
      q: t('sx_big_q').replace('{artist}', A.name),
      top: `<div class="sx-big"><span class="sx-gart" id="${id}"><span class="thumb-initials">${esc(initials(A.name))}</span></span><b>${esc(A.name)}</b></div>`,
      arts: [[id, { kind: 'artist', name: A.name }]],
      opts, ans: opts.indexOf(top),
      why: right => (right ? t('sx_game_right') + ' ' : '') + t('sx_big_was').replace('{song}', top.title).replace('{n}', top.n.toLocaleString()),
    };
  },
});

// ── Peak position ──
/* A song from your weekly chart: how high did it get? Four bands (#1,
   #2–5, #6–10, #11 and lower), fewer if your chart is short. Songs are
   drawn band by band so every answer turns up. */
SX_GAMES.peak = _sxQuiz({
  prepare(G) {
    const { songs, max } = _sxWeekPeaks();
    const bands = [[1, 1], [2, 5], [6, 10], [11, Infinity]].filter(([a]) => a <= max);
    G.bands = bands.map(([a, b]) => ({ a, b, list: Object.values(songs).filter(s => s.peak >= a && s.peak <= b) })).filter(x => x.list.length);
    if (G.bands.length < 3 || Object.keys(songs).length < 10) return false;
    G.seen = new Set();
    return true;
  },
  make(G) {
    let s = null;
    for (let i = 0; i < 50 && !s; i++) { const band = G.bands[_sxRand(G.bands.length)]; const c = band.list[_sxRand(band.list.length)]; if (!G.seen.has(c.sk)) s = c; }
    s = s || G.bands[0].list[0];
    G.seen.add(s.sk);
    const card = _sxSongCard(s, '');
    const label = b => b.a === b.b ? '#' + b.a : b.b === Infinity ? t('sx_peak_lower').replace('{n}', b.a) : '#' + b.a + '–' + b.b;
    const opts = G.bands.map(b => ({ label: label(b) }));
    return {
      q: t('sx_peak_q'), top: card.html, arts: [[card.id, s]],
      opts, ans: G.bands.findIndex(b => s.peak >= b.a && s.peak <= b.b),
      why: right => (right ? t('sx_game_right') + ' ' : '') + t('sx_peak_was').replace('{n}', s.peak).replace('{week}', crPeriodTitle('week', s.week)),
    };
  },
});

// ── Whose song? ──
/* A song title with its cover blurred; pick the artist from four. The other
   three are artists near it in your plays, so it isn't just your favourites. */
SX_GAMES.whose = _sxQuiz({
  prepare(G) {
    G.pool = _sxSongPool().slice(0, 400);
    G.credits = [...new Set(G.pool.map(s => s.artist))];
    if (G.pool.length < 10 || G.credits.length < 6) return false;
    G.seen = new Set();
    return true;
  },
  make(G) {
    let s = null;
    for (let i = 0; i < 50 && !s; i++) { const c = G.pool[_sxRand(G.pool.length)]; if (!G.seen.has(c.sk)) s = c; }
    s = s || G.pool[0];
    G.seen.add(s.sk);
    // Credits near the song's own, skipping any that also have a song by this name
    const at = G.credits.indexOf(s.artist);
    const near = G.credits.slice(Math.max(0, at - 12), at + 13).filter(a => a !== s.artist && !G.pool.some(x => x.artist === a && x.title === s.title));
    const others = _sxPickN(near.length >= 3 ? near : G.credits.filter(a => a !== s.artist), 3);
    const opts = _sxShuffle([s.artist, ...others]).map(a => ({ label: a }));
    const id = 'sx-gart-' + (++_sxArtN);
    return {
      q: t('sx_whose_q'),
      top: `<div class="sx-gsong"><span class="sx-gart is-blur" id="${id}"><span class="thumb-initials">?</span></span><span class="sx-gtxt"><b>${esc(s.title)}</b></span></div>`,
      arts: [[id, s]], opts, ans: opts.findIndex(o => o.label === s.artist), artId: id,
      why: right => right ? t('sx_game_right') + ' ' + t('sx_whose_was').replace('{n}', s.n.toLocaleString()) : t('sx_one_was').replace('{song}', s.artist),
    };
  },
  // The answer is in: the cover comes into focus
  reveal(G, r) { const el = document.getElementById(r.artId); if (el) el.classList.remove('is-blur'); },
});

// ── Odd one out ──
/* Four songs from your weekly chart: three reached #1, one peaked lower
   (but in the top 10). Find the one that never made it to the top. */
SX_GAMES.odd = _sxQuiz({
  prepare(G) {
    const all = Object.values(_sxWeekPeaks().songs);
    G.ones = all.filter(s => s.peak === 1);
    G.near = all.filter(s => s.peak >= 2 && s.peak <= 10);
    if (G.ones.length < 3 || G.near.length < 3) return false;
    return true;
  },
  make(G) {
    const odd = G.near[_sxRand(G.near.length)];
    const opts = _sxShuffle([odd, ..._sxPickN(G.ones, 3)]);
    return {
      q: t('sx_odd_q'), opts, ans: opts.indexOf(odd), wait: 2400,
      why: right => (right ? t('sx_game_right') + ' ' : '') + t('sx_odd_was').replace('{song}', odd.title).replace('{n}', odd.peak),
    };
  },
});

// ── Day or night? ──
/* When do you usually play this song: morning (5–11), afternoon (12–16),
   evening (17–21) or night (22–4)? Only songs with 8+ plays and a clear
   favourite time. Libraries without times of day (every play at midnight,
   e.g. dates only) get a note instead. */
const _SX_TIME_BANDS = [['sx_time_morning', '🌅'], ['sx_time_afternoon', '☀️'], ['sx_time_evening', '🌆'], ['sx_time_night', '🌙']];
const _sxTimeBand = h => h >= 5 && h <= 11 ? 0 : h >= 12 && h <= 16 ? 1 : h >= 17 && h <= 21 ? 2 : 3;
SX_GAMES.time = _sxQuiz({
  prepare(G) {
    /* Up to 3000 songs, not just the top 600: big libraries that play all
       day long have few top songs with one clear time, so they need the
       wider pool (thebigtuxedoman, 780k plays, got "too small"). */
    const pool = _sxSongPool().slice(0, 3000).filter(s => s.n >= 8);
    const want = new Map(pool.map(s => [s.sk, [0, 0, 0, 0]]));
    let midnight = 0;
    for (const p of allPlays) {
      const d = tzDateOf(p);
      if (!d.getHours() && !d.getMinutes() && !d.getSeconds()) midnight++;
      const c = want.get(songKey(p));
      if (c) c[_sxTimeBand(d.getHours())]++;
    }
    if (midnight > allPlays.length * 0.8) return 'sx_time_none';
    /* "Clear favourite time" starts strict (40% of plays, 1.3x the next
       time) and loosens step by step until there are 10 songs. The answer
       is always the time with the most plays, so a looser step only makes
       the question a bit harder, never wrong. */
    const TIERS = [[0.4, 1.3], [0.35, 1.2], [0.32, 1.12]];
    for (const [share, lead] of TIERS) {
      G.pool = [];
      pool.forEach(s => {
        const c = want.get(s.sk), tot = c.reduce((a, b) => a + b, 0), sorted = c.slice().sort((a, b) => b - a);
        if (tot && sorted[0] / tot >= share && sorted[0] > sorted[1] * lead) G.pool.push({ ...s, bands: c, tot });
      });
      if (G.pool.length >= 10) break;
    }
    if (G.pool.length < 10) return false;
    // Grouped by their answer, so a library that mostly plays at night
    // still gets mornings asked (drawn answer first, then a song)
    G.byBand = [[], [], [], []];
    G.pool.forEach(s => G.byBand[s.bands.indexOf(Math.max(...s.bands))].push(s));
    G.byBand = G.byBand.filter(l => l.length);
    G.seen = new Set();
    return true;
  },
  make(G) {
    let s = null;
    for (let i = 0; i < 50 && !s; i++) { const l = G.byBand[_sxRand(G.byBand.length)]; const c = l[_sxRand(l.length)]; if (!G.seen.has(c.sk)) s = c; }
    s = s || G.pool[0];
    G.seen.add(s.sk);
    const best = s.bands.indexOf(Math.max(...s.bands));
    const card = _sxSongCard(s, `<em class="sx-gsmall">${s.n.toLocaleString()} ${esc(t('sx_plays'))}</em>`);
    return {
      q: t('sx_time_q'), top: card.html, arts: [[card.id, s]],
      opts: _SX_TIME_BANDS.map(([k, e]) => ({ label: e + ' ' + t(k), sub: t(k + '_h') })), ans: best,
      why: right => (right ? t('sx_game_right') + ' ' : '') + t('sx_time_was').replace('{band}', t(_SX_TIME_BANDS[best][0]).toLowerCase()).replace('{pct}', Math.round(s.bands[best] / s.tot * 100)),
    };
  },
});
