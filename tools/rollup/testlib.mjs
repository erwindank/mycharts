/* ═══════════════════════════════════════════════════════════════════
   ALBUM ROLL-UP TEST LIBRARY (ALBUM-ROLLUP-PLAN.md, "Checklist for every
   switch" → Test library)

   A made-up library that holds every case the roll-up switches have to get
   right, built the same way every time (seeded random), so the numbers the
   self-check saves today can be compared with the numbers after a change.

   Artist "Nova Lane" carries the plan's "Sunrise" example:
     • single "Sunrise" (Sunrise + B-side Moonlight), out before the album
     • single "Glow", a later single from the album
     • EP "Early Hours" (Sunrise, Daybreak, Haze) — played MORE than the
       album, the case where today a single can feed an EP
     • EP "Early Hours, A Moment Later" (Sunrise, Dusk) — the second EP
     • album "Horizon" (with a typed start date) and its "Lover"-style
       same-name single "Horizon" (a 'split' mark: the title song is the
       single before the album, plus an only-on-the-single acoustic version)
     • "Horizon (Deluxe)" — 2 shared songs + 1 bonus song
     • album "Second Wind" — a second album that also has "Sunrise"
     • best-of "Greatest Hits" — studio songs again
     • live album "Live at the Lido"
   Kai Rivers: single "Wires" (Wires + Riptide) whose songs land on two
   albums, Static Bloom and Riptide (switches 2 and 3).
   A joint album, a Various Artists compilation, a second artist with a
   single → album and an EP, and filler artists so the charts have
   competition. Plays run from 2025-01-03 to 2026-11-27, more right after
   each release, enough to cross the lowered plaque thresholds (CERT_CONFIG).

   Exports:
     buildRows()   → [[title, artist, album, unixSeconds], …] newest first
                     (the Last.fm cache shape the app loads from IndexedDB)
     MARKS, COMPILATIONS, RELEASE_DATES, CERT_CONFIG → localStorage values
   ═══════════════════════════════════════════════════════════════════ */

// Small seeded random (mulberry32): same library on every run
function rng(seed) {
  return function () {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

const NOVA = 'Nova Lane', KAI = 'Kai Rivers';

/* Every release: who, title, out date, how hot it starts (w), how fast it
   cools (tau, days), a floor it never drops under (base), and its songs
   (first song is played a bit more — the focus track). */
const RELEASES = [
  { artist: NOVA, album: 'Sunrise', out: '2025-02-07', w: 7, tau: 60, base: 0.5, songs: ['Sunrise', 'Moonlight'] },
  { artist: NOVA, album: 'Early Hours', out: '2025-03-14', w: 9, tau: 120, base: 1.2, songs: ['Sunrise', 'Daybreak', 'Haze'] },
  { artist: NOVA, album: 'Early Hours, A Moment Later', out: '2025-04-25', w: 4, tau: 50, base: 0.3, songs: ['Sunrise', 'Dusk'] },
  { artist: NOVA, album: 'Glow', out: '2025-05-16', w: 4, tau: 40, base: 0.3, songs: ['Glow'] },
  // Same-name single then album: before 2025-06-06 "Horizon" plays are the single
  { artist: NOVA, album: 'Horizon', out: '2025-04-04', w: 3, tau: 45, base: 0, until: '2025-06-05', songs: ['Horizon', 'Horizon (Acoustic)'] },
  { artist: NOVA, album: 'Horizon', out: '2025-06-06', w: 8, tau: 90, base: 0.8, songs: ['Horizon', 'Sunrise', 'Daybreak', 'Glow', 'Tides', 'Static'] },
  { artist: NOVA, album: 'Horizon (Deluxe)', out: '2025-10-03', w: 5, tau: 70, base: 0.4, songs: ['Afterglow', 'Sunrise', 'Glow'] },
  { artist: NOVA, album: 'Live at the Lido', out: '2026-01-16', w: 2, tau: 30, base: 0.1, songs: ['Sunrise', 'Glow'] },
  { artist: NOVA, album: 'Second Wind', out: '2026-03-06', w: 7, tau: 80, base: 0.6, songs: ['Echoes', 'Sunrise', 'Northern'] },
  { artist: NOVA, album: 'Greatest Hits', out: '2026-08-07', w: 4, tau: 60, base: 0.3, songs: ['Sunrise', 'Glow', 'Echoes'] },
  // Joint album (two lead artists)
  { artist: NOVA + ' & ' + KAI, album: 'Night Drive', out: '2025-09-12', w: 4, tau: 60, base: 0.3, songs: ['Night Drive', 'Headlights', 'Sunrise'] },
  // Second artist: single → album, and an EP
  { artist: KAI, album: 'Bloom', out: '2025-01-24', w: 5, tau: 50, base: 0.4, songs: ['Bloom'] },
  { artist: KAI, album: 'Static Bloom', out: '2025-03-28', w: 6, tau: 90, base: 0.7, songs: ['Bloom', 'Wires', 'Afterimage', 'Tin Roof'] },
  { artist: KAI, album: 'Low Tide', out: '2025-08-15', w: 4, tau: 60, base: 0.4, songs: ['Low Tide', 'Undertow'] },
  // Filler: competition on every chart
  { artist: 'Ivy Moss', album: 'Paper Planes', out: '2025-01-03', w: 4, tau: 200, base: 1.0, songs: ['Paper Planes', 'Glasshouse', 'Kites', 'Margins'] },
  { artist: 'The Quiet Club', album: 'Low Lights', out: '2025-05-02', w: 5, tau: 150, base: 0.8, songs: ['Low Lights', 'Neon', 'Carpark', 'Hum'] },
  { artist: 'Juno Vale', album: 'First Light', out: '2025-11-07', w: 5, tau: 70, base: 0.5, songs: ['First Light', 'Cinders'] },
  { artist: 'Ivy Moss', album: 'Weather', out: '2026-05-01', w: 6, tau: 90, base: 0.6, songs: ['Weather', 'Rain Check', 'Sunbreak'] },
  /* (2026-11-29, switches 2 + 3) A two-song single whose songs end up on two
     albums: "Wires" is on Static Bloom (first out) and the later Riptide,
     "Riptide" only on Riptide — per song vs per single, first vs most */
  { artist: KAI, album: 'Wires', out: '2025-03-07', w: 4, tau: 50, base: 0.3, songs: ['Wires', 'Riptide'] },
  { artist: KAI, album: 'Riptide', out: '2026-02-06', w: 8, tau: 90, base: 0.7, songs: ['Riptide', 'Wires', 'Shoreline'] },
];

/* A Various Artists compilation: each play carries its own artist, the album
   files under Various Artists because the title is in the compilations list */
const COMPILATION = { album: 'Summer Mix 2025', out: '2025-07-04', w: 3, tau: 40, base: 0.1,
  tracks: [[NOVA, 'Sunrise'], [KAI, 'Bloom'], ['Ivy Moss', 'Kites'], ['The Quiet Club', 'Neon']] };

const START = '2025-01-03', END = '2026-11-27';
const DAY = 86400000;
const dayMs = s => Date.parse(s + 'T00:00:00Z');

export function buildRows() {
  const r = rng(20261128);
  const rows = [];
  const all = RELEASES.map(x => ({ ...x, t0: dayMs(x.out), t1: x.until ? dayMs(x.until) : Infinity }))
    .concat([{ ...COMPILATION, t0: dayMs(COMPILATION.out), t1: Infinity, comp: true }]);
  for (let d = dayMs(START); d <= dayMs(END); d += DAY) {
    // Heat of every release out on this day
    const heat = all.map(x => (d < x.t0 || d > x.t1) ? 0 : x.w * Math.exp(-(d - x.t0) / DAY / x.tau) + x.base);
    const total = heat.reduce((a, b) => a + b, 0);
    if (!total) continue;
    // 4–14 plays a day, a quiet day now and then
    const n = r() < 0.06 ? 0 : 4 + Math.floor(r() * 11);
    for (let i = 0; i < n; i++) {
      let pick = r() * total, k = 0;
      while (pick > heat[k]) { pick -= heat[k]; k++; }
      const x = all[Math.min(k, all.length - 1)];
      const ts = Math.floor((d + Math.floor(r() * DAY)) / 1000);
      if (x.comp) {
        const [artist, title] = x.tracks[Math.floor(r() * x.tracks.length)];
        rows.push([title, artist, x.album, ts]);
      } else {
        // The first song gets a double share
        const j = Math.floor(r() * (x.songs.length + 1));
        const title = x.songs[Math.max(0, j - 1)];
        rows.push([title, x.artist, x.album, ts]);
      }
    }
  }
  return rows.sort((a, b) => b[3] - a[3]);
}

const lc = s => String(s).toLowerCase().trim();
const key = (artist, album) => lc(artist) + '|||' + lc(album);
const mark = (artist, album, t) => [key(artist, album), { t, s: 'user', a: artist, n: album }];

// dc_release_types
export const MARKS = Object.fromEntries([
  mark(NOVA, 'Sunrise', 'single'),
  mark(NOVA, 'Glow', 'single'),
  mark(KAI, 'Bloom', 'single'),
  mark(KAI, 'Wires', 'single'),
  mark(NOVA, 'Early Hours', 'ep'),
  mark(NOVA, 'Early Hours, A Moment Later', 'ep'),
  mark(KAI, 'Low Tide', 'ep'),
  mark('Juno Vale', 'First Light', 'ep'),
  mark(NOVA, 'Live at the Lido', 'live'),
  // "Single, then album": the title song is the single before the album
  // starts (typed below), the acoustic version is only ever the single
  [key(NOVA, 'Horizon'), { t: 'split', s: 'user', a: NOVA, n: 'Horizon', d: '2025-06-06',
                           so: ['horizon (acoustic)'], sb: ['horizon'] }],
]);

// dc_compilation_albums
export const COMPILATIONS = [COMPILATION.album];

// dc_album_release_dates: one typed date, the rest fall back to first play
// (lookups online are blocked in the check, so nothing else is found)
export const RELEASE_DATES = {
  [key(NOVA, 'Horizon')]: { a: 'Horizon', c: NOVA, d: '2025-06-06', s: 'user', t: 0 },
};

// dc_cert_config: thresholds lowered so the test library certifies
export const CERT_CONFIG = { ag: 60, ap: 150, ad: 400, sg: 40, sp: 100, sd: 250,
                             ng: 30, np: 70, nd: 150, eg: 40, ep_: 90, ed: 200 };
