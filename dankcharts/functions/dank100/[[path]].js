/* ===========================================================================
   THE DANK 100 - BUILDING THE WEEKLY CHART (Cloudflare Pages Function)
   ===========================================================================
   Step 3 of DANK100-PLAN.md. Adds every listener's entry for a week up into
   The Dank 100 (songs), Dank 100 Artists and Dank 100 Albums, and saves the
   result where everyone can read it.

   Routes (this file answers /dank100/*):
     GET /dank100/chart?week=2026-10-30   the chart for a closed week; built on
                                          the spot by the first visitor after
                                          the week closes, then just read
     GET /dank100/chart                   the latest closed week
     GET /dank100/archive?through=…       every published week up to then, and
                                          each row's run (step 5)
     GET /dank100/count?week=…            how many entries a week has so far
     POST /dank100/dirty                  history entries came in: recount
                                          (only until HISTORY_CLOSES)
                                          (a number only, never whose)

   Why a server piece: if a browser added the chart up and saved it, anyone
   could save a fake one. Entries are private (firestore.rules), so only this
   function, holding the service account, can read them all.

   Secrets (Cloudflare → Workers & Pages → dankcharts → Settings → Variables
   and Secrets, both encrypted):
     FB_SA_EMAIL   client_email from the service-account JSON
     FB_SA_KEY     private_key from it; the literal "\n"s are turned back into
                   line breaks below, so it can be pasted as one line
   Cloudflare Functions aren't Node, so there is no firebase-admin: the
   function signs its own Google OAuth token (RS256 JWT, WebCrypto) and talks
   to the Firestore REST API. The same helper is meant for the admin page
   (ADMIN-PLAN.md step 1).

   Firestore (the service account skips the rules):
     dank100Entries/{week}_{uid}   read      the entries (dank100.js writes them)
     dank100Excluded/{uid}         read      accounts kept out of the count
     dank100Charts/{week}          write     the public chart (rules: anyone may get)
     dank100Meta/state             both      { dirtyAt }: when history entries
                                             last came in (charts built before
                                             that are recounted)
     dank100Flags/{week}           write     private: pairs of entries that look
                                             copied (findCopies), for a person
     dank100History/{week}         write     private running record of every key
                                             that ever charted (peak, weeks on),
                                             so next week can tell NEW from RE

   Scoring: in each entry, row n scores 101 - rank, where rank counts the rows
   with strictly more plays (so tied plays score the same). A key's total is
   the sum over entries; ties go to more listeners, then more plays.
   =========================================================================== */

const PROJECT = 'dankcharts';
const FS = `https://firestore.googleapis.com/v1/projects/${PROJECT}/databases/(default)/documents`;
const TYPES = ['songs', 'artists', 'albums'];
const MAX_ROWS = 100;          // per list, in an entry and in the chart (dank100.js MAX_ROWS)
const MIN_ENTRIES = 1;         // fewer entries than this: no chart, just the count
                               // (was 3; the user chose 1 on 2026-11-01 so the chart works from day one)
const MAX_TEXT = 200;          // longest title / name kept (dank100.js MAX_TEXT)
const LOCK_STALE_MS = 3 * 60000; // a build that hasn't finished in 3 min is taken over
// The first Dank 100 week. Earlier weeks have no entries, so a build never
// walks back past it looking for last week's chart. It starts on 2 January
// 2026: the weeks up to HISTORY_LAST are history weeks, sent in all at once
// with "Send my year" (dank100.js) until HISTORY_CLOSES, and recounted each
// time someone sends theirs. After that they are fixed like any other week.
// Since 2026-11-01 "Send my year" also sends the live weeks that already
// closed; /dank100/dirty already recounts every week, so nothing changes here.
const FIRST_WEEK = '2026-01-02';
const HISTORY_LAST = '2026-10-16';
const HISTORY_CLOSES = Date.UTC(2026, 11, 1);   // 1 Dec 2026 00:00 UTC (end of 30 Nov)
const historyOpen = now => +now < HISTORY_CLOSES;
// Billboard album rules (2026-12-07): every chart built before RULES_AT is
// out of date and is counted again (the title rules in billboardAlbums), and
// until UPGRADE_CLOSES members' pages re-send their old album lists
// (dank100.js upgradeAlbums), so recounts may be asked for again until then.
// Kept in step with dank100.js UPGRADE_CLOSES and firestore.rules.
const RULES_AT = '2026-12-08T06:49:00.000Z';
const UPGRADE_CLOSES = Date.UTC(2027, 1, 1);   // 1 Feb 2027
const recountOpen = now => historyOpen(now) || +now < UPGRADE_CLOSES;

// ── The week (kept in step with dank100.js) ─────────────────────────────────
const DAY_MS = 86400000, WEEK_MS = 7 * DAY_MS, GRACE_DAYS = 3, WEEK_START_DOW = 5;
const pad2 = n => (n < 10 ? '0' : '') + n;
function weekStartOf(date) {
  const d = new Date(date);
  const back = (d.getUTCDay() - WEEK_START_DOW + 7) % 7;
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - back));
}
export function weekIdOf(date) {
  const s = weekStartOf(date);
  return s.getUTCFullYear() + '-' + pad2(s.getUTCMonth() + 1) + '-' + pad2(s.getUTCDate());
}
export function weekBounds(id) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(id || '');
  if (!m) return null;
  const start = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
  if (start.getUTCDay() !== WEEK_START_DOW || weekIdOf(start) !== id) return null;
  return { id, start, end: new Date(+start + WEEK_MS), closes: new Date(+start + WEEK_MS + GRACE_DAYS * DAY_MS) };
}
export const prevWeek = id => weekIdOf(new Date(+weekBounds(id).start - DAY_MS));
// The newest week whose sending has closed.
export function latestClosedWeek(now) {
  let w = weekIdOf(now);
  while (!(now >= weekBounds(w).closes)) w = prevWeek(w);
  return w;
}

// ── Google auth: a service-account token, signed here ───────────────────────
let _token = null, _tokenExp = 0, _tokenFor = '';   // kept while the isolate lives

function b64url(bytes) {
  let s = '';
  const u = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  for (let i = 0; i < u.length; i++) s += String.fromCharCode(u[i]);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
const b64urlText = t => b64url(new TextEncoder().encode(t));

async function importKey(pem) {
  const body = String(pem || '')
    .replace(/\\n/g, '\n')                       // pasted with literal \n
    .replace(/-----(BEGIN|END) PRIVATE KEY-----/g, '')
    .replace(/\s+/g, '');
  const der = Uint8Array.from(atob(body), c => c.charCodeAt(0));
  return crypto.subtle.importKey('pkcs8', der, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
}

export async function googleToken(env, scope = 'https://www.googleapis.com/auth/datastore') {
  if (!env.FB_SA_EMAIL || !env.FB_SA_KEY) throw new HttpError(500, 'not-configured');
  const now = Math.floor(Date.now() / 1000);
  if (_token && _tokenFor === env.FB_SA_EMAIL && now < _tokenExp - 120) return _token;
  const head = b64urlText(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claims = b64urlText(JSON.stringify({
    iss: env.FB_SA_EMAIL, scope, aud: 'https://oauth2.googleapis.com/token', iat: now, exp: now + 3600
  }));
  const key = await importKey(env.FB_SA_KEY);
  const sig = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(head + '.' + claims));
  const jwt = head + '.' + claims + '.' + b64url(sig);
  const r = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=urn%3Aietf%3Aparams%3Aoauth%3Agrant-type%3Ajwt-bearer&assertion=' + jwt
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.access_token) throw new HttpError(502, 'auth-failed');
  _token = j.access_token; _tokenExp = now + (j.expires_in || 3600); _tokenFor = env.FB_SA_EMAIL;
  return _token;
}

export class HttpError extends Error { constructor(status, code) { super(code); this.status = status; this.code = code; } }

// ── Firestore REST: values in and out ───────────────────────────────────────
export function toFs(v) {
  if (v === null || v === undefined) return { nullValue: null };
  if (v instanceof Date) return { timestampValue: v.toISOString() };
  if (Array.isArray(v)) return { arrayValue: { values: v.map(toFs) } };
  if (typeof v === 'boolean') return { booleanValue: v };
  if (typeof v === 'number') return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
  if (typeof v === 'object') return { mapValue: { fields: fieldsOf(v) } };
  return { stringValue: String(v) };
}
function fieldsOf(o) { const f = {}; for (const k in o) if (o[k] !== undefined) f[k] = toFs(o[k]); return f; }
export function fromFs(v) {
  if (!v) return null;
  if ('stringValue' in v) return v.stringValue;
  if ('integerValue' in v) return Number(v.integerValue);
  if ('doubleValue' in v) return v.doubleValue;
  if ('booleanValue' in v) return v.booleanValue;
  if ('timestampValue' in v) return v.timestampValue;
  if ('nullValue' in v) return null;
  if ('arrayValue' in v) return (v.arrayValue.values || []).map(fromFs);
  if ('mapValue' in v) return docData(v.mapValue);
  return null;
}
function docData(doc) { const o = {}; const f = (doc && doc.fields) || {}; for (const k in f) o[k] = fromFs(f[k]); return o; }

export function fsClient(token) {
  const call = async (method, path, body) => {
    const r = await fetch(FS + path, {
      method,
      headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
      body: body ? JSON.stringify(body) : undefined
    });
    if (r.status === 404) return { status: 404, json: null };
    const json = await r.json().catch(() => null);
    return { status: r.status, json };
  };
  return {
    // One document, or null.
    async get(col, id) {
      const r = await call('GET', `/${col}/${encodeURIComponent(id)}`);
      if (r.status === 404) return null;
      if (r.status !== 200) throw new HttpError(502, 'firestore-read');
      return { data: docData(r.json), updateTime: r.json.updateTime };
    },
    // Create only if missing; false when it already exists.
    async create(col, id, data) {
      const r = await call('POST', `/${col}?documentId=${encodeURIComponent(id)}`, { fields: fieldsOf(data) });
      if (r.status === 409) return false;
      if (r.status !== 200) throw new HttpError(502, 'firestore-write');
      return true;
    },
    // Replace a document; with `ifUpdateTime`, only if nobody wrote it since.
    async set(col, id, data, ifUpdateTime) {
      const q = ifUpdateTime ? `?currentDocument.updateTime=${encodeURIComponent(ifUpdateTime)}` : '';
      const r = await call('PATCH', `/${col}/${encodeURIComponent(id)}${q}`, { fields: fieldsOf(data) });
      if (ifUpdateTime && (r.status === 400 || r.status === 409 || r.status === 412)) return false;
      if (r.status !== 200) throw new HttpError(502, 'firestore-write');
      return true;
    },
    // Every document in a collection where field == value; `only` limits
    // which fields come back (e.g. just a count needs one small field).
    async where(col, field, value, only) {
      const q = {
        from: [{ collectionId: col }],
        where: { fieldFilter: { field: { fieldPath: field }, op: 'EQUAL', value: toFs(value) } }
      };
      if (only) q.select = { fields: only.map(f => ({ fieldPath: f })) };
      const r = await call('POST', ':runQuery', { structuredQuery: q });
      if (r.status !== 200 || !Array.isArray(r.json)) throw new HttpError(502, 'firestore-query');
      return r.json.filter(x => x.document).map(x => ({ id: x.document.name.split('/').pop(), data: docData(x.document) }));
    },
    // Several documents in one request; missing ones come back as null.
    async getMany(col, ids) {
      if (!ids.length) return [];
      const names = ids.map(id => `projects/${PROJECT}/databases/(default)/documents/${col}/${encodeURIComponent(id)}`);
      const r = await call('POST', ':batchGet', { documents: names });
      if (r.status !== 200 || !Array.isArray(r.json)) throw new HttpError(502, 'firestore-read');
      const byName = {};
      r.json.forEach(x => { if (x.found) byName[x.found.name] = docData(x.found); });
      return names.map(n => byName[n] || null);
    },
    // Change only the named fields of a document that exists (Board boost:
    // unpinning last week's topic without rewriting the whole post).
    async patch(col, id, data) {
      const mask = Object.keys(data).map(k => 'updateMask.fieldPaths=' + encodeURIComponent(k)).join('&');
      const r = await call('PATCH', `/${col}/${encodeURIComponent(id)}?${mask}&currentDocument.exists=true`, { fields: fieldsOf(data) });
      if (r.status === 404 || r.status === 400 || r.status === 412) return false;
      if (r.status !== 200) throw new HttpError(502, 'firestore-write');
      return true;
    },
    // Any structured query from the root (allDescendants for a collection
    // group such as every post's replies). [{ id, path, data }]
    async query(structuredQuery) {
      const r = await call('POST', ':runQuery', { structuredQuery });
      if (r.status !== 200 || !Array.isArray(r.json)) throw new HttpError(502, 'firestore-query');
      return r.json.filter(x => x.document).map(x => ({ id: x.document.name.split('/').pop(), path: x.document.name, data: docData(x.document) }));
    },
    // Ids in a (small) collection.
    async ids(col) {
      const out = []; let page = '';
      do {
        const r = await call('GET', `/${col}?pageSize=300${page ? '&pageToken=' + encodeURIComponent(page) : ''}`);
        if (r.status === 404) break;
        if (r.status !== 200) throw new HttpError(502, 'firestore-read');
        (r.json.documents || []).forEach(d => out.push(d.name.split('/').pop()));
        page = r.json.nextPageToken || '';
      } while (page);
      return out;
    }
  };
}

// ── Counting ────────────────────────────────────────────────────────────────
const clip = s => { s = String(s == null ? '' : s); return s.length > MAX_TEXT ? s.slice(0, MAX_TEXT) : s; };

// Keys sent before 2026-12-08 kept curly apostrophes ("it’s not that deep")
// while straight ones became a space ("it s not that deep"), so the same
// album could be two rows. Fixed in dank100.js baseKey; this mends the keys
// already saved in entries the same way.
export function fixKey(k) {
  return String(k).split('|').map(x => x.replace(/[\u2018\u2019\u02bc\u0060\u00b4]/g, ' ').replace(/\s+/g, ' ').trim()).join('|');
}

// One entry's list → [{ k, t, a, n, pts }], cleaned. Rows are re-ranked by
// their play counts here rather than trusting the order they came in.
export function scoreList(rows) {
  if (!Array.isArray(rows)) return [];
  const seen = new Set();
  const clean = [];
  for (const r of rows.slice(0, MAX_ROWS)) {
    if (!r || typeof r.k !== 'string' || !r.k || r.k.length > 2 * MAX_TEXT + 1) continue;
    const k = fixKey(r.k);
    if (seen.has(k)) continue;
    const n = Math.max(0, Math.floor(Number(r.n) || 0));
    if (!n) continue;
    seen.add(k);
    clean.push({ k, t: clip(r.t), a: clip(r.a), n });
  }
  clean.sort((x, y) => y.n - x.n);
  // Competition ranking: rank = 1 + rows with strictly more plays.
  let rank = 0;
  clean.forEach((r, i) => {
    if (i === 0 || r.n < clean[i - 1].n) rank = i + 1;
    r.pts = 101 - rank;
  });
  return clean;
}

// ── Billboard-style album rules (2026-12-07) ────────────────────────────────
// Dank 100 Albums counts albums the way Billboard does:
//   1. singles don't count at all ("Song - Single", "Song (Single)");
//   2. a deluxe / expanded edition counts as its main album
//      ("Bright (Deluxe)" and "Bright" are one row).
// dank100.js already does this when an entry is built, using the sender's own
// release marks too. This is the same rule by title alone, so entries sent by
// an older page (or before this date) follow it as well. Kept in step with
// RT_TITLE_RULES, _isDeluxeAlbum and deluxeBaseTitle in app.js. EPs stay in,
// as on the Billboard 200.
const SINGLE_TITLE_RES = [
  /[\s]*[-–—][\s]*single\s*$/i,
  /[([\[]\s*single\s*[)\]]\s*$/i,
  /[\s]*[-–—][\s]*single\s+version\s*$/i
];
const DELUXE_TITLE_RE = /\bdeluxe\b/i;
const DELUXE_FENCED_RE = /(?:[([\[][^)\]]*\b(?:expanded|special|anniversary|platinum|complete|collector'?s|extended|super|bonus\s+tracks?|repackage|reloaded|edition)\b[^)\]]*[)\]]|[-–—]\s*(?:expanded|special|anniversary|platinum|complete|extended)\b.*)\s*$/i;

export function isSingleTitle(t) { return SINGLE_TITLE_RES.some(re => re.test(String(t || '').trim())); }

// The main album's title for a deluxe edition, or '' when it isn't one
export function deluxeMainTitle(title) {
  const t0 = String(title || '').trim();
  if (!t0) return '';
  // A re-recording is its own album, not an edition of one
  if (/taylor'?s\s+version/i.test(t0) && !DELUXE_TITLE_RE.test(t0)) return '';
  if (!DELUXE_TITLE_RE.test(t0) && !DELUXE_FENCED_RE.test(t0) && !/[-–—:]\s*(?:the\s+)?anthology\s*$/i.test(t0)) return '';
  let t = t0;
  t = t.replace(/\s*[([\[][^)\]]*\b(?:deluxe|expanded|edition|anniversary|anthology|special|complete|extended|platinum|bonus|reloaded|repackage)\b[^)\]]*[)\]]\s*$/i, '');
  t = t.replace(/\s*(?:[-–—:])\s*(?:the\s+)?[^-–—:]*\b(?:deluxe|edition|anthology|expanded|anniversary|reloaded)\b[^-–—:]*$/i, '');
  t = t.replace(/\s+deluxe(?:\s+edition)?\s*$/i, '');
  t = t.trim();
  if (t && t !== t0) return t;
  // "eternal sunshine deluxe: brighter days ahead" → "eternal sunshine"
  // (dank100.js deluxeLead)
  const m = /^(.*?\S)\s*[-\u2013\u2014:(\[]?\s*\bdeluxe\b/i.exec(t0);
  return m ? m[1].replace(/[\s\-–—:(\[]+$/, '') : '';
}

// The album match key's title half (dank100.js baseKey / titleKey)
function baseKey(s) {
  return String(s || '')
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[\u2018\u2019\u02bc\u0060\u00b4]/g, "'")   // curly / odd apostrophes count as ' (It’s = It's, 2026-12-08)
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9À-￿]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}
function titleKey(s) {
  const t = String(s || '')
    .replace(/\s*[\(\[]\s*(feat\.?|ft\.?|featuring|with)\s[^\)\]]*[\)\]]/gi, '')
    .replace(/\s+(feat\.?|ft\.?|featuring)\s.*$/i, '');
  return baseKey(t) || baseKey(s);
}

// "Song (from GTAVI: The Album)": a single taken from an album → that album's
// title, or '' when the name doesn't say so
export function fromAlbumTitle(t) {
  const m = /[([]\s*from\s+(?:the\s+)?["“']?(.+?)["”']?\s*[)\]]\s*$/i.exec(String(t || ''));
  return m ? m[1].trim() : '';
}

// Editions with names no rule knows ("The Life of a Showgirl: The Encore",
// "THE TORTURED POETS DEPARTMENT: THE ANTHOLOGY", "brat and it's completely
// different but also still brat"): a name that starts with the full name of
// another album by the same artist counts as that album (user, 2026-12-08).
// Versions that are records of their own stay apart (OWN_RECORD_RE on the
// words after the shared name), and the shared name must be 3+ characters.
const OWN_RECORD_RE = /\b(?:taylor\s*s\s+version|live|remix(?:es|ed)?|acoustic|instrumentals?|soundtrack|score|demos?|sped\s+up|slowed|karaoke|a\s+cappella|commentary|single|ep|covers?|orchestral|reimagined|unplugged)\b/i;
// The album key this one is an edition of, or '' (longest shared name wins)
export function editionOf(k, ctx) {
  const bar = k.lastIndexOf('|');
  if (bar <= 0 || !ctx || !ctx.byArtist) return '';
  const tk = k.slice(0, bar), list = ctx.byArtist.get(k.slice(bar + 1)) || [];
  let best = '';
  for (const x of list) {
    if (x.length < 3 || x.length <= best.length || !tk.startsWith(x + ' ')) continue;
    if (OWN_RECORD_RE.test(tk.slice(x.length + 1))) continue;
    best = x;
  }
  return best ? best + k.slice(bar) : '';
}

/* What the whole week (and the chart history) knows about albums, so one
   entry's row can be matched to an album someone else's entry has:
     keys     every album key, after the title rules
     byTitle  title key → { k, t, a } (the most-played album with that title,
              any artist), for "(from …)" singles
     byArtist artist key → its album title keys (editionOf)
     info     album key → { k, t, a } with the title most entries used
     types    release types Deezer gave for album keys ('s' single, 'e' EP,
              'a' album, 'c' compilation, '?' not found), dank100Meta/types
     homes    single key → [{ k: title key, t }] albums that have its song */
export function albumContext(entries, historyKeys, types) {
  const keys = new Set(historyKeys || []);
  const titles = new Map(), titleOf = new Map();
  for (const e of entries || []) {
    for (const r0 of (Array.isArray(e.albums) ? e.albums : []).slice(0, MAX_ROWS)) {
      if (!r0 || typeof r0.k !== 'string' || isSingleTitle(r0.t) || fromAlbumTitle(r0.t)) continue;
      const r = Object.assign({}, r0, { k: fixKey(r0.k) });
      const main = deluxeMainTitle(r.t);
      const bar = r.k.lastIndexOf('|');
      const k = main && bar > 0 ? titleKey(main) + r.k.slice(bar) : r.k;
      const t = main || r.t;
      keys.add(k);
      if (!titleOf.has(k)) titleOf.set(k, { k, t, a: r.a });
      const tk = titleKey(t);
      const n = Math.floor(Number(r.n) || 0);
      const cur = titles.get(tk);
      if (!cur) titles.set(tk, { k, t, a: r.a, n });
      else if (cur.k === k) cur.n += n;
      else if (n > cur.n) titles.set(tk, { k, t, a: r.a, n });
    }
  }
  // Title keys per artist key, and each key's title, for editionOf / homes
  const byArtist = new Map(), info = new Map();
  for (const k of keys) {
    const bar = k.lastIndexOf('|');
    if (bar <= 0) continue;
    const ak = k.slice(bar + 1);
    if (!byArtist.has(ak)) byArtist.set(ak, []);
    byArtist.get(ak).push(k.slice(0, bar));
  }
  for (const [k, x] of titleOf) info.set(k, x);
  const tp = types || {};
  return { keys, byTitle: titles, byArtist, info, types: tp.m || {}, homes: tp.h || {} };
}

// One entry's album list with the rules above applied: single rows dropped,
// deluxe rows renamed to their main album and added onto it (plays summed),
// so the person's list is then ranked as usual by scoreList.
//   ctx (albumContext) adds: Deezer singles dropped, "(from X)" singles
//   counted for album X, and "X: The Encore"-style editions counted as X
//   when X by the same artist is there too.
export function billboardAlbums(rows, ctx) {
  if (!Array.isArray(rows)) return [];
  const out = [], byKey = new Map();
  for (const r0 of rows.slice(0, MAX_ROWS)) {
    if (!r0 || typeof r0.k !== 'string') continue;
    if (isSingleTitle(r0.t)) continue;
    const r = Object.assign({}, r0, { k: fixKey(r0.k) });
    const bar = r.k.lastIndexOf('|');
    let row = r;
    const from = fromAlbumTitle(r.t);
    if (from) {
      // A single from an album: counts for that album if anyone has it,
      // whoever it is credited to; else, like any single, not at all
      const home = ctx && ctx.byTitle.get(titleKey(from));
      if (!home) continue;
      row = { k: home.k, t: home.t, a: home.a, n: r.n };
    } else {
      const main = deluxeMainTitle(r.t);
      if (main && bar > 0) row = { k: titleKey(main) + r.k.slice(bar), t: main, a: r.a, n: r.n };
      else if (ctx) {
        const mk = editionOf(r.k, ctx);
        if (mk) row = { k: mk, t: (ctx.info.get(mk) || {}).t || r.t, a: r.a, n: r.n };
      }
      // Deezer says it's a single: its plays count for the album that has
      // its song, if that album is there (released and played); else none
      if (ctx && ctx.types[row.k] === 's') {
        const art = row.k.slice(row.k.lastIndexOf('|'));
        const home = (ctx.homes[row.k] || []).map(h => ({ k: h.k + art, t: h.t }))
          .map(h => ({ k: editionOf(h.k, ctx) || h.k, t: h.t }))
          .find(h => ctx.keys.has(h.k) && ctx.types[h.k] !== 's');
        if (!home) continue;
        row = { k: home.k, t: (ctx.info.get(home.k) || {}).t || home.t, a: r.a, n: r.n };
      }
    }
    const have = byKey.get(row.k);
    if (have) { have.n = (Math.floor(Number(have.n) || 0)) + (Math.floor(Number(row.n) || 0)); continue; }
    const copy = { k: row.k, t: row.t, a: row.a, n: row.n };
    byKey.set(copy.k, copy);
    out.push(copy);
  }
  return out;
}

// All entries → the three ranked charts (no history yet). ctx: albumContext.
export function tally(entries, ctx) {
  const out = {};
  ctx = ctx || albumContext(entries);
  for (const type of TYPES) {
    const m = new Map();
    for (const e of entries) {
      const list = type === 'albums' ? billboardAlbums(e[type], ctx) : e[type];
      for (const r of scoreList(list)) {
        let x = m.get(r.k);
        if (!x) m.set(r.k, x = { k: r.k, pts: 0, l: 0, pl: 0, spell: new Map() });
        x.pts += r.pts; x.l += 1; x.pl += r.n;
        const sp = r.t + '\u0000' + r.a;
        x.spell.set(sp, (x.spell.get(sp) || 0) + 1);
      }
    }
    const rows = [...m.values()].sort((a, b) =>
      (b.pts - a.pts) || (b.l - a.l) || (b.pl - a.pl) || (a.k < b.k ? -1 : a.k > b.k ? 1 : 0));
    out[type] = rows.slice(0, MAX_ROWS).map((x, i) => {
      // The spelling most entries used
      let best = '', bn = -1;
      for (const [sp, c] of x.spell) if (c > bn) { best = sp; bn = c; }
      const [t, a] = best.split('\u0000');
      const row = { p: i + 1, k: x.k, t, pts: x.pts, l: x.l, pl: x.pl };
      if (type !== 'artists') row.a = a;
      return row;
    });
  }
  return out;
}

// ── Release types from Deezer (2026-12-08) ──────────────────────────────────
// A single's name often doesn't say it's a single ("Housewife"), and only the
// sender's own page knows their release marks. So the function asks Deezer
// what each charting album is and keeps the answers in dank100Meta/types:
//   { m: { albumKey: 's' | 'e' | 'a' | 'c' | '?' },
//     h: { singleKey: [{ k: title key, t: title } of albums with its song] },
//     single: true when a new
//     single was found and the charts still have to be recounted }
// A few are looked up per chart request (TYPE_BATCH, Cloudflare caps the calls
// one request may make); once none are left and a single turned up, every
// week is recounted (dirtyAt), with billboardAlbums leaving the singles out.
// 5 per request (up to 2 Deezer calls each): Cloudflare's free plan allows
// about 10 ms of work per request, and 12 went over it (error 1102). The
// lookup also runs after the answer is sent (ensureChart's defer), so a
// request that runs out of time never fails for the visitor.
const TYPE_BATCH = 5;
async function getTypes(db) {
  const d = await db.get('dank100Meta', 'types');
  const t = (d && d.data) || {};
  return { m: Object.assign({}, t.m || {}), h: Object.assign({}, t.h || {}), single: !!t.single };
}

// One album's type: 's' single, 'e' EP, 'a' album, 'c' compilation, '?' not
// found, or null when Deezer is busy (asked again later). When Deezer has
// both an album and a single with the name, it's the album (a title track).
export async function deezerType(title, artist) {
  const q = `artist:"${String(artist || '').replace(/"/g, '')}" album:"${String(title || '').replace(/"/g, '')}"`;
  let j;
  try {
    const r = await fetch('https://api.deezer.com/search/album?limit=10&q=' + encodeURIComponent(q));
    if (!r.ok) return null;
    j = await r.json();
  } catch (e) { return null; }
  if (!j || j.error) return null;
  const tk = titleKey(title), ak = baseKey(artist);
  const same = (j.data || []).filter(x => x && titleKey(x.title) === tk && x.artist && baseKey(x.artist.name) === ak);
  if (!same.length) return '?';
  const kinds = new Set(same.map(x => x.record_type));
  if (kinds.has('album')) return 'a';
  if (kinds.has('compile')) return 'c';
  if (kinds.has('ep')) return 'e';
  return kinds.has('single') ? 's' : '?';
}

// The albums that have a single's song ("drop dead" → "you seem pretty sad
// for a girl so in love"), as title keys with any deluxe part taken off, so
// billboardAlbums can count the single for the one that is on the charts.
export async function deezerSongAlbums(title, artist) {
  const q = `artist:"${String(artist || '').replace(/"/g, '')}" track:"${String(title || '').replace(/"/g, '')}"`;
  let j;
  try {
    const r = await fetch('https://api.deezer.com/search/track?limit=10&q=' + encodeURIComponent(q));
    if (!r.ok) return [];
    j = await r.json();
  } catch (e) { return []; }
  const own = titleKey(title), ak = baseKey(artist), out = [];
  for (const x of (j && j.data) || []) {
    if (!x || !x.album || !x.artist || baseKey(x.artist.name) !== ak) continue;
    if (titleKey(x.title_short || x.title) !== own) continue;
    const at = x.album.title || '';
    const t = deluxeMainTitle(at) || at;
    const tk = titleKey(t);
    if (tk && tk !== own && !out.some(o => o.k === tk)) out.push({ k: tk, t });
  }
  return out.slice(0, 6);
}

// Looks up a batch of the albums on the saved charts that have no type yet.
async function classifyAlbums(db, charts, meta) {
  const types = await getTypes(db);
  const todo = [], seen = new Set();
  for (const c of charts) {
    for (const r of (c && c.albums) || []) {
      if (!r || seen.has(r.k)) continue;
      seen.add(r.k);
      if (!(r.k in types.m) && !fromAlbumTitle(r.t)) todo.push(r);
    }
  }
  let changed = false;
  for (const r of todo.slice(0, TYPE_BATCH)) {
    const t = await deezerType(r.t, r.a);
    if (t === null) break;   // Deezer busy: the rest wait for the next request
    types.m[r.k] = t;
    changed = true;
    if (t === 's') {
      types.single = true;
      const homes = await deezerSongAlbums(r.t, r.a);
      if (homes.length) types.h[r.k] = homes;
    }
  }
  const left = todo.filter(r => !(r.k in types.m)).length;
  if (left <= 0 && types.single) {
    // All looked up and singles found: recount every week without them
    types.single = false;
    changed = true;
    await db.set('dank100Meta', 'state', Object.assign({}, meta, { dirtyAt: new Date() }));
  }
  if (changed) await db.set('dank100Meta', 'types', types);
}

// Adds last week (lw), peak (pk), weeks on chart (wk) and NEW / RE marks
// from the running history, and returns the history moved on a week.
export function withHistory(charts, prevChart, history) {
  const hist = {};
  for (const type of TYPES) hist[type] = Object.assign({}, (history && history[type]) || {});
  const prevPos = {};
  for (const type of TYPES) {
    prevPos[type] = {};
    ((prevChart && prevChart[type]) || []).forEach(r => { prevPos[type][r.k] = r.p; });
  }
  for (const type of TYPES) {
    for (const r of charts[type]) {
      const h = hist[type][r.k];
      const lw = prevPos[type][r.k] || null;
      r.lw = lw;
      r.st = lw ? '' : (h ? 're' : 'new');
      const pk = h ? Math.min(h.pk, r.p) : r.p;
      const wk = (h ? h.wk : 0) + 1;
      r.pk = pk; r.wk = wk;
      hist[type][r.k] = { pk, wk };
    }
  }
  return hist;
}

// ── Spotting copies ─────────────────────────────────────────────────────────
// Fake accounts tend to send the same list. Every pair of entries is compared
// on their song keys; a pair that shares COPY_SIMILAR or more of its songs
// (Jaccard: shared / all distinct) is written to dank100Flags/{week}. Nothing
// is blocked: the chart is built as usual, and an account is only kept out
// once someone adds it to dank100Excluded by hand (Firebase Console for now,
// the admin page later).
const COPY_SIMILAR = 0.8;      // 80% the same songs
const COPY_MIN_SONGS = 10;     // shorter lists overlap by chance too easily
const COPY_MAX_PAIRS = 300;    // keeps the flags doc small

export function findCopies(entries) {
  const lists = entries.map(e => {
    const songs = Array.isArray(e.songs) ? e.songs.slice(0, MAX_ROWS) : [];
    const keys = new Set(songs.map(r => r && r.k).filter(k => typeof k === 'string'));
    // Same songs AND same play counts = an exact copy
    const sig = songs.map(r => r && (r.k + ':' + r.n)).sort().join('|');
    return { uid: e.uid, keys, sig };
  }).filter(x => x.keys.size >= COPY_MIN_SONGS);
  const pairs = [];
  for (let i = 0; i < lists.length; i++) {
    for (let j = i + 1; j < lists.length; j++) {
      const a = lists[i], b = lists[j];
      // Quick skip: sizes too far apart can't reach the threshold
      const small = Math.min(a.keys.size, b.keys.size), big = Math.max(a.keys.size, b.keys.size);
      if (small / big < COPY_SIMILAR) continue;
      let shared = 0;
      for (const k of a.keys) if (b.keys.has(k)) shared++;
      const sim = shared / (a.keys.size + b.keys.size - shared);
      if (sim >= COPY_SIMILAR) pairs.push({ a: a.uid, b: b.uid, sim: Math.round(sim * 100) / 100, same: a.sig === b.sig });
    }
  }
  pairs.sort((x, y) => (y.same - x.same) || (y.sim - x.sim));
  // Accounts in the most flagged pairs first: a ring of fakes shows up as one
  // uid paired with many others
  const count = {};
  pairs.forEach(p => { count[p.a] = (count[p.a] || 0) + 1; count[p.b] = (count[p.b] || 0) + 1; });
  const accounts = Object.keys(count).sort((x, y) => count[y] - count[x]).map(uid => ({ uid, pairs: count[uid] }));
  return { pairs: pairs.slice(0, COPY_MAX_PAIRS), accounts, total: pairs.length };
}

// ── Building weeks ──────────────────────────────────────────────────────────
// A chart is "current" when it is finished and was built after the last time
// history entries came in (dank100Meta/state.dirtyAt). While the history
// weeks are open, each "Send my year" marks everything dirty, and the charts
// are counted again, oldest first, the next time someone looks: a week's
// arrows and peaks need the week before it, so a later week can only be
// rebuilt once all earlier ones are current. One request builds at most
// BUILD_PER_REQUEST weeks (Cloudflare caps the calls one visit may make); the
// page asks again until it gets its chart ("pending" answers say how far).
const BUILD_PER_REQUEST = 4;

async function getMeta(db) {
  const m = await db.get('dank100Meta', 'state');
  const meta = Object.assign({}, (m && m.data) || {});
  // Charts from before the album rules count as out of date (RULES_AT)
  const d = meta.dirtyAt ? Date.parse(meta.dirtyAt) : NaN;
  if (!(d >= Date.parse(RULES_AT))) meta.dirtyAt = RULES_AT;
  return meta;
}
function isCurrent(chart, meta) {
  if (!chart || (chart.status !== 'done' && chart.status !== 'small')) return false;
  if (!meta.dirtyAt) return true;
  return Date.parse(chart.builtAt) > Date.parse(meta.dirtyAt);
}

// One week, assuming the week before it is current.
async function buildWeek(db, week, types) {
  let prevChart = null, history = null;
  const pw = prevWeek(week);
  if (pw >= FIRST_WEEK) {
    const prev = await db.get('dank100Charts', pw);
    if (prev && prev.data.status === 'done') prevChart = prev.data;
    const h = await db.get('dank100History', pw);
    if (h) history = h.data;
  }

  const excluded = new Set(await db.ids('dank100Excluded'));
  const entries = (await db.where('dank100Entries', 'week', week))
    .filter(d => d.data && d.data.uid && d.id === week + '_' + d.data.uid && !excluded.has(d.data.uid))
    .map(d => d.data);

  const base = { week, builtAt: new Date(), entries: entries.length, v: 2 };   // v 2 = Billboard album rules
  if (week <= HISTORY_LAST) base.hist = true;   // built from listening history
  if (entries.length < MIN_ENTRIES) {
    // No entries at all. The history is carried over unchanged so the next
    // week still knows RE (and an old one is replaced on a recount).
    await db.set('dank100History', week, history || {});
    return Object.assign(base, { status: 'small', min: MIN_ENTRIES });
  }
  // Copies are noted for a person to look at; they don't change the chart
  const copies = findCopies(entries);
  if (copies.total) await db.set('dank100Flags', week, Object.assign({ week, builtAt: new Date(), entries: entries.length }, copies));
  const histAlbums = history && history.albums ? Object.keys(history.albums) : [];
  const charts = tally(entries, albumContext(entries, histAlbums, types));
  const hist = withHistory(charts, prevChart, history);
  await db.set('dank100History', week, hist);
  return Object.assign(base, { status: 'done' }, charts);
}

// Lock, build, save. Returns the chart, or null when someone else holds the lock.
async function lockAndBuild(db, week, have, types) {
  const lock = { week, status: 'building', lockedAt: new Date() };
  let mine;
  if (!have) mine = await db.create('dank100Charts', week, lock);
  else if (have.data.status !== 'building') mine = await db.set('dank100Charts', week, Object.assign({}, have.data, lock), have.updateTime);
  // (A lock with no readable time counts as stale, so it can never stick.)
  else if (!(Date.now() - Date.parse(have.data.lockedAt) <= LOCK_STALE_MS)) mine = await db.set('dank100Charts', week, lock, have.updateTime);
  else mine = false;
  if (!mine) return null;
  // A failure leaves the lock behind; it goes stale after LOCK_STALE_MS and
  // the next visitor retries.
  const chart = await buildWeek(db, week, types);
  await db.set('dank100Charts', week, chart);
  return chart;
}

// The chart for a closed week: the saved one if current, otherwise built,
// together with any earlier weeks that are out of date (a few per request).
// defer(promise): run after the answer is sent (context.waitUntil)
export async function ensureChart(db, week, meta, defer) {
  meta = meta || await getMeta(db);
  const ids = [];
  for (let w = week; w >= FIRST_WEEK; w = prevWeek(w)) ids.unshift(w);
  const docs = await db.getMany('dank100Charts', ids);
  const target = docs[docs.length - 1];
  if (isCurrent(target, meta)) {
    // Spare calls go to Deezer release types (never fails the answer)
    const job = classifyAlbums(db, docs, meta).catch(e => console.error('dank100 types', e && e.message));
    if (defer) defer(job); else await job;
    return target;
  }
  const types = await getTypes(db);

  // The oldest week that is out of date; everything after it needs a rebuild
  let from = docs.findIndex(c => !isCurrent(c, meta));
  let built = 0;
  for (let i = from; i < ids.length; i++) {
    if (built >= BUILD_PER_REQUEST) return { week, status: 'pending', next: ids[i], left: ids.length - i };
    const have = docs[i] ? { data: docs[i], updateTime: null } : null;
    // Re-read for the update time the lock needs
    const fresh = have ? await db.get('dank100Charts', ids[i]) : null;
    const chart = await lockAndBuild(db, ids[i], fresh, types);
    if (!chart) return { week, status: 'building' };
    built++;
    if (i === ids.length - 1) return chart;
  }
  return { week, status: 'building' };
}

// ── The archive (step 5) ────────────────────────────────────────────────────
// Every published week up to `through`, and each row's run, in one answer:
//   weeks: [{ w, status, entries }]                oldest first
//   runs:  { songs: { k: { t, a, r: [[i, p, l, pts], …] } }, artists, albums }
// where i indexes `weeks`, p is the position that week, l how many
// listeners charted it (for the Most listeners record) and pts its points
// that week (for the Biggest week / Biggest debut / Most points records). The page draws the
// week picker, a song's run and the list of number ones from it. A finished
// week never changes, so the answer is cached by `through`.
export function buildArchive(weekIds, charts) {
  const weeks = [], runs = { songs: {}, artists: {}, albums: {} };
  weekIds.forEach((w, idx) => {
    const c = charts[idx];
    if (!c || (c.status !== 'done' && c.status !== 'small')) return;
    const i = weeks.length;
    weeks.push({ w, status: c.status, entries: c.entries || 0 });
    for (const type of TYPES) {
      for (const row of c[type] || []) {
        let x = runs[type][row.k];
        // The newest spelling wins (later weeks overwrite)
        if (!x) x = runs[type][row.k] = { r: [] };
        x.t = row.t; if (row.a) x.a = row.a;
        x.r.push([i, row.p, row.l || 0, row.pts || 0]);
      }
    }
  });
  return { weeks, runs };
}

async function archive(db, through) {
  const ids = [];
  for (let w = through; w >= FIRST_WEEK; w = prevWeek(w)) ids.unshift(w);
  const charts = await db.getMany('dank100Charts', ids);
  return Object.assign({ through }, buildArchive(ids, charts));
}

// ── After "Send my year" ────────────────────────────────────────────────────
// POST /dank100/dirty: someone just sent history entries, so every chart
// built before now is out of date and gets recounted on the next look. Only
// while the history weeks are open (it costs nothing but a recount, so no
// sign-in is asked for). Every call moves dirtyAt to now: an earlier version
// skipped calls within 20 s of the last one, and a year sent while another
// recount was running (2026-11-01) was then never counted.
export async function onRequestPost(context) {
  const url = new URL(context.request.url);
  const route = url.pathname.replace(/^\/dank100\/?/, '').replace(/\/$/, '');
  const now = new Date();
  try {
    if (route !== 'dirty') return reply({ error: 'not-found' }, 404);
    if (!recountOpen(now)) return reply({ ok: false, reason: 'closed' }, 200);
    // Security fix 2026-11-27: only signed-in accounts may ask for a recount,
    // so a script can't keep the function busy rebuilding every chart.
    if (!(await signedInUid(context.request))) return reply({ error: 'sign-in-required' }, 401);
    const db = fsClient(await googleToken(context.env));
    const meta = await getMeta(db);
    await db.set('dank100Meta', 'state', Object.assign({}, meta, { dirtyAt: now }));
    return reply({ ok: true, dirtyAt: now.toISOString() }, 200);
  } catch (e) {
    console.error('dank100', e && (e.code || e.message));
    return reply({ error: (e && e.code) || 'failed' }, (e && e.status) || 500);
  }
}

// ── The request ─────────────────────────────────────────────────────────────
// Who is asking: the uid behind the Firebase sign-in token the site sends
// (Authorization: Bearer …), or null. Firebase's own accounts:lookup checks
// the token, so no key handling is needed here; the web key is the public
// one from firebase.js.
const FIREBASE_WEB_KEY = 'AIzaSyAftPCYx8Ja3z8n-gYAM5iDhJI_NfHwgTY';
export async function signedInUid(request) {
  const h = request.headers.get('Authorization') || '';
  const token = h.startsWith('Bearer ') ? h.slice(7).trim() : '';
  if (!token || token.length > 4096) return null;
  try {
    const r = await fetch('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=' + FIREBASE_WEB_KEY, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ idToken: token })
    });
    if (!r.ok) return null;
    const u = ((await r.json()).users || [])[0];
    return (u && u.localId) || null;
  } catch (e) { return null; }
}

export function reply(body, status, maxAge) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': maxAge ? `public, max-age=${maxAge}` : 'no-store'
    }
  });
}

export async function onRequestGet(context) {
  const url = new URL(context.request.url);
  const route = url.pathname.replace(/^\/dank100\/?/, '').replace(/\/$/, '');
  const now = new Date();
  try {
    if (route === 'chart') {
      const week = url.searchParams.get('week') || latestClosedWeek(now);
      const b = weekBounds(week);
      if (!b) return reply({ error: 'bad-week' }, 400);
      // (not cached: moving FIRST_WEEK back once left an hour-old 'none' in browsers)
      if (week < FIRST_WEEK) return reply({ week, status: 'none' }, 200, 0);
      if (now < b.closes) return reply({ week, status: 'open', closes: b.closes.toISOString() }, 200, 60);
      const db = fsClient(await googleToken(context.env));
      const chart = await ensureChart(db, week, null, p => context.waitUntil(p));
      // A finished chart never changes once history is closed, so browsers
      // may keep it a while; until then a recount can replace it any time.
      const done = chart.status === 'done' || chart.status === 'small';
      return reply(chart, 200, done && !recountOpen(now) ? 600 : 0);
    }
    if (route === 'archive') {
      const through = url.searchParams.get('through') || latestClosedWeek(now);
      const b = weekBounds(through);
      if (!b || now < b.closes) return reply({ error: 'bad-week' }, 400);
      // Cloudflare's own cache: one Firestore read per week per data centre
      // (keyed by the last recount too, so a recount never serves an old copy)
      const db = fsClient(await googleToken(context.env));
      const meta = await getMeta(db);
      const cache = caches.default;
      const cacheKey = new Request(url.origin + '/dank100/archive?through=' + through + '&d=' + encodeURIComponent(meta.dirtyAt || ''));
      const hit = await cache.match(cacheKey);
      if (hit) return hit;
      const res = reply(await archive(db, through), 200, recountOpen(now) ? 60 : 600);
      context.waitUntil(cache.put(cacheKey, res.clone()));
      return res;
    }
    if (route === 'count') {
      const week = url.searchParams.get('week') || weekIdOf(now);
      if (!weekBounds(week)) return reply({ error: 'bad-week' }, 400);
      const db = fsClient(await googleToken(context.env));
      const n = (await db.where('dank100Entries', 'week', week, ['uid'])).length;
      return reply({ week, entries: n }, 200, 120);
    }
    return reply({ error: 'not-found' }, 404);
  } catch (e) {
    console.error('dank100', e && (e.code || e.message));
    return reply({ error: (e && e.code) || 'failed' }, (e && e.status) || 500);
  }
}
