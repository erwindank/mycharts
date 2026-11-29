/* ===========================================================================
   THE BOARD'S SERVER PART (Cloudflare Pages Function, Board boost 2026-11-28)
   ===========================================================================
   BOARD-PLAN.md steps 10–13. One route:

     POST /board/tick     called by board.js when a signed-in person opens the
                          Board (at most every few minutes per browser). It
                          does whatever is due, and is safe to call twice:
       1. The weekly topic: every Monday (UTC) a new pinned post with this
          week's question; last week's is unpinned.          (step 10)
       2. The "Say hi 👋" thread, made once.                  (step 2)
       3. The Dank 100 thread: once a week's chart is out, a pinned post with
          the new #1, the top debut, the biggest jump, a Join button, and the
          results of "Predict next week's #1".               (steps 11, 12)
       4. Everyone's Board counts for the badges, worked out again at most
          once an hour, into boardStats/all.                 (step 13)

   Why a server piece: these posts and counts must not be writable by any
   browser (anyone could post as "dankcharts" or give themselves badges).
   The service account (the same secrets as functions/dank100) skips the
   Firestore rules.

   Firestore (service account):
     boardPosts/weekly-{monday}   write   the weekly topic (kind 'weekly')
     boardPosts/hello             write   the Say hi thread (kind 'hello')
     boardPosts/d100-{week}       write   the Dank 100 thread (kind 'd100')
     boardPredictions             read    the picks for a week (scored here)
     boardStats/all               write   { at, users: { uid: counts } }
     boardMeta/state              both    { weekly, hello, d100, statsAt }

   The topics themselves are words in translations.js (bb_topic_0 …), so a
   post only stores the topic's number; the page shows it in the reader's
   language. TOPIC_COUNT must match the number of bb_topic_* keys.
   =========================================================================== */

import {
  googleToken, fsClient, ensureChart, latestClosedWeek, weekBounds, weekIdOf,
  signedInUid, reply
} from '../dank100/[[path]].js';

const TOPIC_COUNT = 52;                       // bb_topic_0 … bb_topic_51 (translations.js)
const FIRST_TOPIC_MONDAY = Date.UTC(2026, 10, 23);   // the week of 23 Nov 2026 shows topic 0
const STATS_EVERY_MS = 60 * 60000;            // badge counts: at most hourly
const DAY_MS = 86400000, WEEK_MS = 7 * DAY_MS;
const BOT = { authorUid: 'dankcharts', authorName: 'dankcharts', authorPhoto: '' };

// The Monday (UTC) a moment falls in, as YYYY-MM-DD and as ms
function mondayOf(now) {
  const d = new Date(now);
  const back = (d.getUTCDay() + 6) % 7;
  const ms = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - back);
  return { ms, id: new Date(ms).toISOString().slice(0, 10) };
}
// Which topic a week gets: one after the other, starting again after the last
export function topicFor(mondayMs) {
  const n = Math.round((mondayMs - FIRST_TOPIC_MONDAY) / WEEK_MS);
  return ((n % TOPIC_COUNT) + TOPIC_COUNT) % TOPIC_COUNT;
}

// A post made by the site itself, in the shape board.js and the rules expect
function botPost(now, fields) {
  return Object.assign({
    body: '', category: 'discussion',
    createdAt: now, lastActivity: now,
    status: 'open', pinned: false,
    votes: [], voteCount: 0, replyCount: 0, followers: []
  }, BOT, fields);
}

// ── The Dank 100 thread ─────────────────────────────────────────────────────
// What the thread says about a finished chart: the #1, the highest new entry,
// the biggest climb, how many people sent their chart, the top 20 (the
// prediction choices for next week), and who predicted this #1.
export function d100Summary(chart, preds) {
  const songs = chart.songs || [];
  const no1 = songs[0];
  const row = r => r ? { t: r.t || '', a: r.a || '', p: r.p || 0 } : null;
  let debut = null, jump = null;
  for (const r of songs) {
    if (r.st === 'new' && (!debut || r.p < debut.p)) debut = r;
    if (r.lw && r.lw > r.p && (!jump || (r.lw - r.p) > (jump.lw - jump.p))) jump = r;
  }
  const right = (preds || []).filter(x => no1 && x.k === no1.k);
  return {
    week: chart.week,
    entries: chart.entries || 0,
    no1: row(no1),
    debut: row(debut),
    jump: jump ? Object.assign(row(jump), { by: jump.lw - jump.p }) : null,
    top: songs.slice(0, 20).map(r => [r.t || '', r.a || '', r.k || '']),
    predN: (preds || []).length,
    winners: right.map(x => x.uid).slice(0, 200),
    winnerNames: right.map(x => String(x.name || '').slice(0, 60)).slice(0, 30)
  };
}

async function d100Thread(db, meta, now) {
  const week = latestClosedWeek(now);
  if (meta.d100 === week) return null;
  const chart = await ensureChart(db, week);
  // Still being counted: try on the next visit
  if (!chart || (chart.status !== 'done' && chart.status !== 'small')) return null;
  if (chart.status === 'small' || !(chart.songs || []).length) return { week, posted: false };
  const preds = (await db.where('boardPredictions', 'week', week))
    .filter(d => d.data && d.data.uid && d.id === week + '_' + d.data.uid).map(d => d.data);
  const data = d100Summary(chart, preds);
  const made = await db.create('boardPosts', 'd100-' + week, botPost(now, {
    title: 'The Dank 100 · week of ' + week,
    kind: 'd100', week, pinned: true, data
  }));
  // The thread before it comes off the top
  if (made && meta.d100) await db.patch('boardPosts', 'd100-' + meta.d100, { pinned: false });
  return { week, posted: made };
}

// ── Badge counts ────────────────────────────────────────────────────────────
// Per account: p posts, r replies, s best answers given (to someone else's
// question), i ideas shipped (their suggestions marked Done), v upvotes
// given, o Dank 100 #1s predicted right, n the newest name they used.
export function countStats(posts, replies) {
  const users = {};
  const u = (uid, name) => {
    if (!uid || uid === BOT.authorUid) return null;
    const x = users[uid] || (users[uid] = { n: '', p: 0, r: 0, s: 0, i: 0, v: 0, o: 0 });
    if (name) x.n = String(name).slice(0, 60);
    return x;
  };
  for (const p of posts) {
    const d = p.data || {};
    const a = u(d.authorUid, d.authorName);
    if (a) {
      a.p++;
      if (d.category === 'suggestion' && d.status === 'done') a.i++;
    }
    if (d.category === 'question' && d.solvedBy && d.solvedBy !== d.authorUid) { const h = u(d.solvedBy); if (h) h.s++; }
    (Array.isArray(d.votes) ? d.votes : []).forEach(v => { const x = u(v); if (x) x.v++; });
    if (d.kind === 'd100' && d.data && Array.isArray(d.data.winners)) d.data.winners.forEach(w => { const x = u(w); if (x) x.o++; });
  }
  for (const r of replies) {
    const d = r.data || {};
    const x = u(d.authorUid, d.authorName);
    if (x) x.r++;
  }
  // Only accounts with something to show
  for (const k in users) { const x = users[k]; if (!x.p && !x.r && !x.s && !x.i && !x.v && !x.o) delete users[k]; }
  return users;
}

async function refreshStats(db, now) {
  const sel = f => ({ fields: f.map(fieldPath => ({ fieldPath })) });
  const posts = await db.query({ from: [{ collectionId: 'boardPosts' }],
    select: sel(['authorUid', 'authorName', 'category', 'status', 'solvedBy', 'votes', 'kind', 'data']) });
  const replies = await db.query({ from: [{ collectionId: 'replies', allDescendants: true }],
    select: sel(['authorUid', 'authorName']) });
  // Replies of the Board only (no other collection is called "replies" today)
  const users = countStats(posts, replies.filter(r => r.path.indexOf('/boardPosts/') > 0));
  await db.set('boardStats', 'all', { at: now, users });
  return Object.keys(users).length;
}

// ── The request ─────────────────────────────────────────────────────────────
export async function onRequestPost(context) {
  const url = new URL(context.request.url);
  const route = url.pathname.replace(/^\/board\/?/, '').replace(/\/$/, '');
  const now = new Date();
  try {
    if (route !== 'tick') return reply({ error: 'not-found' }, 404);
    // Signed-in visitors only, so a script can't keep it busy
    if (!(await signedInUid(context.request))) return reply({ error: 'sign-in-required' }, 401);
    const db = fsClient(await googleToken(context.env));
    const m = await db.get('boardMeta', 'state');
    const meta = Object.assign({}, (m && m.data) || {});
    const out = {};
    let changed = false;

    // 1. This week's topic
    const mon = mondayOf(now);
    const wid = 'weekly-' + mon.id;
    if (meta.weekly !== wid) {
      const topic = topicFor(mon.ms);
      await db.create('boardPosts', wid, botPost(now, {
        title: 'Weekly topic · ' + mon.id, kind: 'weekly', week: mon.id, topic, pinned: true
      }));
      if (meta.weekly) await db.patch('boardPosts', meta.weekly, { pinned: false });
      meta.weekly = wid; changed = true; out.weekly = wid;
    }

    // 2. The Say hi thread, once
    if (!meta.hello) {
      await db.create('boardPosts', 'hello', botPost(now, { title: 'Say hi 👋', kind: 'hello' }));
      meta.hello = true; changed = true; out.hello = true;
    }

    // 3. The Dank 100 thread for the newest chart
    const t = await d100Thread(db, meta, now);
    if (t) { meta.d100 = t.week; changed = true; out.d100 = t; }

    // 4. Badge counts, at most hourly
    if (!meta.statsAt || +now - Date.parse(meta.statsAt) > STATS_EVERY_MS) {
      out.stats = await refreshStats(db, now);
      meta.statsAt = now; changed = true;
    }

    if (changed) await db.set('boardMeta', 'state', meta);
    return reply(Object.assign({ ok: true }, out), 200);
  } catch (e) {
    console.error('board', e && (e.code || e.message));
    return reply({ error: (e && e.code) || 'failed' }, (e && e.status) || 500);
  }
}
