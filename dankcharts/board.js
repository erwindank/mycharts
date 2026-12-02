/* ===========================================================================
   COMMUNITY BOARD - SUGGESTIONS, BUG REPORTS AND DISCUSSION
   ===========================================================================
   The "Board" tab in the second nav row. Everyone can read it, with or without
   an account; posting, replying and voting need Google sign-in.

   Storage is Firestore (the same project firebase.js talks to):
     boardPosts/{postId}                 one post: title, body, category,
                                         status, pinned, votes (uids), counts
     boardPosts/{postId}/replies/{id}    replies to that post, oldest first
     boardImages/{imageId}               one picture (a small WebP/JPEG data
                                         URL) added to a post or reply; the
                                         post/reply keeps [{id, w, h}] in its
                                         `images` field. Kept apart so the
                                         post list never downloads pictures.
     boardAdmins/{uid}                   an empty doc per moderator; only its
                                         own uid can read it, nobody can write
                                         it from the site (add it in the
                                         Firebase Console)
   The rules in firestore.rules are what actually enforce who may do what -
   the buttons here only hide what the rules would refuse anyway. Those rules
   are not deployed by git: paste firestore.rules into Firebase Console →
   Firestore → Rules after changing it.

   Votes are an array of uids on the post plus a voteCount mirror (Firestore
   can't sort by an array's length). Toggling uses arrayUnion/arrayRemove with
   increment(±1) in one update, and the rules check the two stay in step.

   firebase.js keeps _currentUser and _ensureDb() as top-level script globals,
   which this file reads directly (same trick support.js uses).
   =========================================================================== */

(function () {
  // ── Constants ──────────────────────────────────────────────────────────────
  // Order here is the order the filter chips and the composer's picker use.
  // Board boost step 2 (2026-11-28): three categories for music talk -
  // Show your chart, Recommendations, Hot takes (kept in step with catOk()
  // in firestore.rules).
  var CATEGORIES = ['suggestion', 'bug', 'question', 'discussion', 'showchart', 'recs', 'hottake'];
  // One-tap starters in an empty new-post form: the title they fill in (a
  // translation key) and the category they pick.
  var STARTERS = [['bb_st_no1', 'showchart'], ['bb_st_like', 'recs'], ['bb_st_hot', 'hottake'],
                  ['bb_st_idea', 'suggestion'], ['bb_st_bug', 'bug']];
  var WELCOME_KEY = 'dc_board_welcome_off';
  // Reactions (Board boost step 3): the field key and the emoji it shows.
  // Kept in step with reactionsOk() in firestore.rules.
  var RX = [['fire', '🔥'], ['lol', '😂'], ['hit', '🎯'], ['hundred', '💯']];
  var STATUSES   = ['open', 'planned', 'progress', 'done', 'declined'];
  // Kept in step with the size checks in firestore.rules.
  var MAX_TITLE = 120, MIN_TITLE = 3, MAX_BODY = 5000, MAX_REPLY = 3000;
  // The whole board is read in one go and filtered/sorted in the browser, so
  // there is no index to set up in the console. Plenty for a fan board.
  var POST_LIMIT = 300;
  // Pictures: up to 4 per post or reply, shrunk in the browser to fit one
  // Firestore document each (the rules cap data at 750,000 characters).
  var MAX_IMAGES = 4, IMG_MAX_SIDE = 1600, IMG_MAX_CHARS = 700000;
  // The emoji picker's grid. Typed emoji always worked (they're just text);
  // the picker makes them easy on a computer keyboard.
  var EMOJI = ('😀 😂 🤣 😊 😍 🥰 😎 🤩 🥳 😅 😉 🙂 🤔 🙃 😴 😮 😢 😭 😡 🤯 ' +
    '👍 👎 👏 🙌 🙏 💪 👀 🤝 ✌️ 🤘 👋 🫶 ❤️ 🧡 💛 💚 💙 💜 🖤 💔 ' +
    '🔥 ✨ ⭐ 🌟 💯 🎉 🏆 🥇 👑 💎 ✅ ❌ ⚠️ ❓ 💡 🐛 🚀 📈 📉 🕒 ' +
    '🎵 🎶 🎤 🎧 🎸 🎹 🥁 🎺 💿 📻 🎼 🪩').split(' ');
  var PREFS_KEY = 'dc_board_prefs';

  // ── State ──────────────────────────────────────────────────────────────────
  var S = {
    posts: [],          // newest first, straight from the snapshot
    loaded: false,
    error: null,
    cat: 'all',         // category filter
    status: 'all',      // status filter
    sort: 'top',        // 'top' | 'new' | 'active'
    query: '',          // search box
    openId: null,       // the expanded post, if any
    replies: {},        // postId -> [reply]
    composing: false,   // new-post form open
    editingId: null,    // post being edited in place
    isAdmin: false,
    busy: {},           // in-flight keys so a double click can't double-write
    smart: null,        // a smart playlist attached to the new post: { code, name } (smartplaylists.js)
    item: null,         // the thing the new post is about: { code, about, d } ("Discuss on the Board")
    chart: null,        // a top-10 list attached to the new post: { code, d } ("Post to Board")
    newCat: null,       // the category the new-post form starts on, when something picked it
    poll: null,         // a poll being made in the new-post form: { n: how many choice boxes }
    mine: '',           // side panel quick filter: '' | 'follow' (posts I follow) | 'mine' (my posts)
    seenBefore: 0,      // when the Board was last seen before this visit (the "New" marks)
    rsort: 'old',       // replies: 'old' (oldest first) | 'new'
    listY: 0            // where the list was scrolled when a post was opened (Back returns there)
  };
  var _unsubPosts = null, _unsubReplies = null, _repliesFor = null;
  // True once the Charts Guide's picture tool has put made-up posts in
  // (dcBoard._sample): the live lists then stay unsubscribed until a reload.
  var _sampleOn = false;
  var _active = false;  // board tab on screen
  // Pictures waiting in a form, per form: 'bdNew', 'bdEdit', 'bdReply'.
  // Each is {id, w, h} (already saved, when editing) or {data, w, h} (new).
  var _pending = { bdNew: [], bdEdit: [], bdReply: [] };
  // imageId -> data URL, so a redraw never fetches a picture twice.
  var _imgCache = {};

  try {
    var p = JSON.parse(localStorage.getItem(PREFS_KEY) || '{}');
    if (CATEGORIES.indexOf(p.cat) >= 0) S.cat = p.cat;
    if (STATUSES.indexOf(p.status) >= 0) S.status = p.status;
    if (['top', 'new', 'active'].indexOf(p.sort) >= 0) S.sort = p.sort;
  } catch (e) {}
  function savePrefs() {
    try { localStorage.setItem(PREFS_KEY, JSON.stringify({ cat: S.cat, status: S.status, sort: S.sort })); } catch (e) {}
  }

  // ── Small helpers ──────────────────────────────────────────────────────────
  function tr(key, vars) {
    try { if (typeof t === 'function') return t(key, vars); } catch (e) {}
    return key;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  // An id that goes inside onclick="fn('…')". esc() is NOT enough there: the
  // browser turns &#39; back into ' before the click code runs, so a crafted
  // post id like  x');alert(1);('  would break out and run. Real ids are
  // Firestore auto-ids (letters and digits), so anything else is dropped.
  // (Security fix 2026-11-27; firestore.rules also refuses such ids now.)
  function jsId(s) {
    return String(s == null ? '' : s).replace(/[^A-Za-z0-9_-]/g, '');
  }
  // The account picture saved with a post or reply. Only Google pictures are
  // kept (firestore.rules refuses any other address), so a post still saves
  // for an account whose picture lives somewhere else.
  var PHOTO_RE = /^https:\/\/[a-z0-9-]+\.googleusercontent\.com\//i;
  function photoOf(u) {
    var p = String((u && u.photoURL) || '');
    return p.length <= 500 && PHOTO_RE.test(p) ? p : '';
  }
  function user() {
    try { if (typeof _currentUser !== 'undefined' && _currentUser) return _currentUser; } catch (e) {}
    return null;
  }
  function db() { return _ensureDb(); }
  function FV() { return firebase.firestore.FieldValue; }
  function postRef(d, id) { return d.collection('boardPosts').doc(id); }

  // The name shown on a post: the display name from Settings if one is set,
  // else the Google account name. Never the email address.
  function authorName() {
    var n = '';
    try { n = (localStorage.getItem('dc_display_name') || '').trim(); } catch (e) {}
    var u = user();
    if (!n && u) n = (u.displayName || '').trim();
    return (n || tr('board_anon')).slice(0, 60);
  }

  function toMs(ts) {
    if (!ts) return Date.now();               // pending server timestamp
    if (typeof ts.toMillis === 'function') return ts.toMillis();
    if (typeof ts === 'number') return ts;
    return Date.now();
  }

  // "3 days ago" in the site's language.
  function ago(ms) {
    var diff = (ms - Date.now()) / 1000;
    var lang = (typeof currentLang !== 'undefined' && currentLang) || 'en';
    var rtf;
    try { rtf = new Intl.RelativeTimeFormat(lang, { numeric: 'auto' }); } catch (e) { return new Date(ms).toLocaleDateString(); }
    var steps = [[60, 'second'], [3600, 'minute', 60], [86400, 'hour', 3600], [604800, 'day', 86400],
                 [2629800, 'week', 604800], [31557600, 'month', 2629800], [Infinity, 'year', 31557600]];
    var a = Math.abs(diff);
    if (a < 45) return tr('board_just_now');
    for (var i = 1; i < steps.length; i++) {
      if (a < steps[i][0]) return rtf.format(Math.round(diff / steps[i][2]), steps[i][1]);
    }
    return '';
  }

  /* Cards attached to a post ride at the end of its body as short codes:
       ⟦dc-smart:<code>⟧  a shared smart playlist (smartplaylists.js makes
                          and reads that code)
       ⟦dc-item:<code>⟧   the song / album / artist / award / Dank 100 row the
                          post is about ("Discuss on the Board", Board boost 3)
       ⟦dc-chart:<code>⟧  a top-10 list from a shared chart picture (7)
     item and chart codes are base64url JSON (b64e / b64d below). Kept in the
     body, not fields of their own, so old posts and the rules need nothing
     new. The Board never shows the codes: posts show cards instead, the list
     and search use the text without them, and editing keeps them. */
  var TAIL_RE = /\s*⟦dc-(smart|item|chart):([A-Za-z0-9_-]+)⟧/g;
  // { smart, item, chart } codes found at the end of a body (null when absent)
  function tails(body) {
    var out = { smart: null, item: null, chart: null }, m;
    TAIL_RE.lastIndex = 0;
    while ((m = TAIL_RE.exec(String(body || '')))) out[m[1]] = m[2];
    return out;
  }
  function tailOf(kind, code) { return code ? '\n\n⟦dc-' + kind + ':' + code + '⟧' : ''; }
  // Every code in a body, in a fixed order, to put back after an edit
  function keepTails(body) {
    var t0 = tails(body);
    return tailOf('smart', t0.smart) + tailOf('item', t0.item) + tailOf('chart', t0.chart);
  }
  function smartCode(body) { return tails(body).smart; }
  function smartStrip(body) { return String(body || '').replace(TAIL_RE, ''); }
  function smartTail(code) { return tailOf('smart', code); }
  // JSON <-> base64url, safe for any language's letters (UTF-8 first)
  function b64e(o) {
    try {
      return btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    } catch (e) { return ''; }
  }
  function b64d(c) {
    try {
      var s = String(c || '').replace(/-/g, '+').replace(/_/g, '/');
      while (s.length % 4) s += '=';
      return JSON.parse(decodeURIComponent(escape(atob(s))));
    } catch (e) { return null; }
  }
  function smartCard(code) {
    if (typeof spSharedCardHtml === 'function') return spSharedCardHtml(code);
    return '';
  }

  // Body text: escaped, line breaks kept, bare http(s) links made clickable.
  // ugc + nofollow because these are links strangers typed.
  function richText(s) {
    return esc(s)
      .replace(/(https?:\/\/[^\s<]+[^\s<.,;:!?)\]'"])/g, '<a href="$1" target="_blank" rel="nofollow noopener ugc">$1</a>')
      .replace(/\n/g, '<br>');
  }

  function avatar(photo, name) {
    var initial = esc((name || '?').trim().charAt(0).toUpperCase() || '?');
    // Only Google account pictures (what sign-in gives us). Any other address
    // is dropped, so a post can't load a stranger's tracking picture that logs
    // the IP of everyone who reads it. (Security fix 2026-11-27.)
    if (photo && !PHOTO_RE.test(photo)) photo = '';
    // Photo sits over the initial; if it fails to load it hides itself.
    return '<span class="bd-avatar" aria-hidden="true">' + initial +
      (photo ? '<img src="' + esc(photo) + '" alt="" referrerpolicy="no-referrer" loading="lazy" onerror="this.remove()">' : '') +
      '</span>';
  }

  /* ── Badges (Board boost step 13) ──
     From boardStats/all, which the server works out at most hourly (so a
     badge can take up to an hour to show). Per account: p posts, r replies,
     s best answers, i ideas shipped, v upvotes given, o #1s predicted. Up
     to three show by a name (the common "First post" only on the shelf). */
  var BADGES = [
    { id: 'shipped', e: '💡', ok: function (x) { return x.i >= 1; } },
    { id: 'oracle',  e: '🔮', ok: function (x) { return x.o >= 3; } },
    { id: 'helper',  e: '🤝', ok: function (x) { return x.s >= 1; } },
    { id: 'voter',   e: '👍', ok: function (x) { return x.v >= 25; } },
    { id: 'chatty',  e: '💬', ok: function (x) { return x.r >= 10; } },
    { id: 'first',   e: '✍️', ok: function (x) { return x.p >= 1; } }
  ];
  var STATS_TTL = 10 * 60000;
  var _stats = { users: null, at: 0, loading: false };
  function statsOf(uid) { return (_stats.users && uid && _stats.users[uid]) || null; }
  function badgesHTML(uid) {
    var x = statsOf(uid); if (!x) return '';
    var got = BADGES.filter(function (b) { return b.id !== 'first' && b.ok(x); }).slice(0, 3);
    if (!got.length) return '';
    return '<span class="bd-badges">' + got.map(function (b) {
      return '<span class="bd-badge" title="' + esc(tr('bb_badge_' + b.id)) + '" aria-label="' + esc(tr('bb_badge_' + b.id)) + '">' + b.e + '</span>';
    }).join('') + '</span>';
  }

  function catLabel(c) { return tr('board_cat_' + c); }
  function statusLabel(s) { return tr('board_status_' + s); }

  // ── Live data ──────────────────────────────────────────────────────────────
  // Fields added by the Board boost (2026-11-28) are missing on older posts,
  // so every post is given safe defaults once, as it arrives. followers stays
  // null on a post made before following existed: its author then counts as
  // following it (see follows()).
  function normPost(x) {
    x.votes = Array.isArray(x.votes) ? x.votes : [];
    x.followers = Array.isArray(x.followers) ? x.followers : null;
    x.reactions = x.reactions && typeof x.reactions === 'object' ? x.reactions : {};
    x.pollVotes = x.pollVotes && typeof x.pollVotes === 'object' ? x.pollVotes : {};
    if (x.poll && !(Array.isArray(x.poll.options) && x.poll.options.length >= 2)) x.poll = null;
    return x;
  }
  function subscribePosts() {
    if (_unsubPosts || _sampleOn) return;
    db().then(function (d) {
      if (!_active || _unsubPosts) return;
      _unsubPosts = d.collection('boardPosts').orderBy('createdAt', 'desc').limit(POST_LIMIT)
        .onSnapshot(function (snap) {
          S.posts = snap.docs.map(function (doc) {
            var x = doc.data({ serverTimestamps: 'estimate' });
            x.id = doc.id;
            normPost(x);
            return x;
          });
          S.loaded = true; S.error = null;
          // A post that vanished (deleted by its author or a moderator) closes.
          if (S.openId && !S.posts.some(function (q) { return q.id === S.openId; })) closePost();
          render();
        }, function (err) {
          console.warn('[dankcharts] Board load error:', err);
          S.loaded = true; S.error = err && err.code;
          render();
        });
    });
  }

  function subscribeReplies(id) {
    if (_sampleOn) return;
    if (_repliesFor === id && _unsubReplies) return;
    unsubscribeReplies();
    _repliesFor = id;
    db().then(function (d) {
      if (_repliesFor !== id) return;
      _unsubReplies = postRef(d, id).collection('replies').orderBy('createdAt', 'asc')
        .onSnapshot(function (snap) {
          S.replies[id] = snap.docs.map(function (doc) {
            var x = doc.data({ serverTimestamps: 'estimate' });
            x.id = doc.id;
            return x;
          });
          render();
        }, function (err) { console.warn('[dankcharts] Board replies error:', err); });
    });
  }
  function unsubscribeReplies() {
    if (_unsubReplies) { _unsubReplies(); _unsubReplies = null; }
    _repliesFor = null;
  }

  // Moderator check. The rules let a user read only their own boardAdmins doc.
  function refreshAdmin() {
    var u = user();
    if (!u) { S.isAdmin = false; return Promise.resolve(); }
    return db().then(function (d) {
      return d.collection('boardAdmins').doc(u.uid).get();
    }).then(function (snap) {
      S.isAdmin = !!(snap && snap.exists);
    }).catch(function () { S.isAdmin = false; });
  }

  // ── Writes ─────────────────────────────────────────────────────────────────
  function guard(key, fn) {
    if (S.busy[key]) return;
    S.busy[key] = true;
    return Promise.resolve().then(fn).catch(function (err) {
      console.warn('[dankcharts] Board write error:', err);
      toast(tr('board_err_save'));
    }).then(function () { delete S.busy[key]; render(); });
  }

  // Adds a set() to batch `b` for each new picture in `list` and returns the
  // [{id, w, h}] list the post or reply stores (kept pictures pass through).
  function imageWrites(d, b, list, uid) {
    return (list || []).map(function (im) {
      if (im.id) return { id: im.id, w: im.w, h: im.h };
      var ref = d.collection('boardImages').doc();
      b.set(ref, { data: im.data, w: im.w, h: im.h, authorUid: uid, createdAt: FV().serverTimestamp() });
      _imgCache[ref.id] = im.data;
      return { id: ref.id, w: im.w, h: im.h };
    });
  }
  // Removes pictures that are no longer used. Best effort: the rules only let
  // the picture's owner or a moderator remove it, and a leftover picture
  // nobody points at does no harm.
  function dropImages(d, list) {
    (list || []).forEach(function (im) {
      if (im && im.id) d.collection('boardImages').doc(im.id).delete().catch(function () {});
    });
  }

  // The codes for the cards attached to the new-post form (S.smart / S.item
  // / S.chart), in the same order keepTails() writes them.
  function newTails() {
    return tailOf('smart', S.smart && S.smart.code) + tailOf('item', S.item && S.item.code) + tailOf('chart', S.chart && S.chart.code);
  }

  function createPost(cat, title, body) {
    var u = user(); if (!u) return;
    return guard('create', function () {
      return db().then(function (d) {
        var now = FV().serverTimestamp();
        // Pictures and the post go in one batch: all saved, or none.
        var b = d.batch();
        var ref = d.collection('boardPosts').doc();
        // Cards attached in the form ride at the end of the body
        var tailStr = newTails();
        if (tailStr) body = body.slice(0, MAX_BODY - tailStr.length) + tailStr;
        var doc = {
          title: title, body: body, category: cat,
          authorUid: u.uid, authorName: authorName(), authorPhoto: photoOf(u),
          createdAt: now, lastActivity: now,
          status: 'open', pinned: false,
          votes: [], voteCount: 0, replyCount: 0,
          // The author follows their own post, so they hear about replies
          followers: [u.uid]
        };
        if (S.item && S.item.about) doc.about = S.item.about;
        if (S.pollOpts && S.pollOpts.length >= 2) doc.poll = { options: S.pollOpts, closed: false };
        var imgs = imageWrites(d, b, _pending.bdNew, u.uid);
        if (imgs.length) doc.images = imgs;
        b.set(ref, doc);
        return b.commit().then(function () { return ref; });
      }).then(function (ref) {
        clearForm('bdNew');   // only on success - a failed post keeps its text
        _pending.bdNew = [];
        S.smart = null; S.item = null; S.chart = null; S.newCat = null;
        S.poll = null; S.pollOpts = null; clearPollDrafts();
        S.composing = false;
        S.cat = 'all'; S.status = 'all'; S.sort = 'new'; S.query = ''; savePrefs();
        openPost(ref.id);
      });
    });
  }

  function savePostEdit(id, cat, title, body) {
    var u = user(); if (!u) return;
    var before = (findPost(id) || {}).images || [];
    // Attached cards (smart playlist, item, chart) stay through an edit
    body = body + keepTails((findPost(id) || {}).body);
    return guard('edit:' + id, function () {
      return db().then(function (d) {
        var b = d.batch();
        var imgs = imageWrites(d, b, _pending.bdEdit, u.uid);
        b.update(postRef(d, id), { title: title, body: body, category: cat, images: imgs, editedAt: FV().serverTimestamp() });
        return b.commit().then(function () {
          // Pictures taken out while editing are removed once the edit saved.
          var kept = imgs.map(function (im) { return im.id; });
          dropImages(d, before.filter(function (im) { return kept.indexOf(im.id) < 0; }));
        });
      }).then(function () { clearForm('bdEdit'); _pending.bdEdit = []; S.editingId = null; });
    });
  }

  function toggleVote(id) {
    var u = user();
    if (!u) { promptSignIn(); return; }
    var post = findPost(id); if (!post) return;
    var has = post.votes.indexOf(u.uid) >= 0;
    return guard('vote:' + id, function () {
      return db().then(function (d) {
        return postRef(d, id).update({
          votes: has ? FV().arrayRemove(u.uid) : FV().arrayUnion(u.uid),
          voteCount: FV().increment(has ? -1 : 1)
        });
      });
    });
  }

  /* Follow / unfollow a post: the user's own uid in or out of followers.
     On a post from before following existed (no followers field) its author
     counts as following, so their Unfollow writes the field as an empty
     list (arrayRemove on a missing field). */
  function toggleFollow(id) {
    var u = user();
    if (!u) { promptSignIn(); return; }
    var p = findPost(id); if (!p) return;
    var on = follows(p, u.uid);
    var before = p.followers;
    var list = before ? before.slice() : (p.authorUid === u.uid ? [u.uid] : []);
    p.followers = on ? list.filter(function (x) { return x !== u.uid; }) : list.concat([u.uid]);
    render();
    toast(tr(on ? 'bb_unfollowed' : 'bb_followed'));
    return guard('follow:' + id, function () {
      return db().then(function (d) {
        return postRef(d, id).update({ followers: on ? FV().arrayRemove(u.uid) : FV().arrayUnion(u.uid) });
      }).catch(function (err) { p.followers = before; throw err; });
    });
  }

  /* A reaction on a post (replyId null) or a reply: the user's own uid in
     or out of reactions.<k>. Shown at once (the snapshot confirms it), and
     put back if the write fails. */
  function toggleReaction(postId, replyId, k) {
    var u = user();
    if (!u) { promptSignIn(); return; }
    var target = replyId ? ((S.replies[postId] || []).filter(function (r) { return r.id === replyId; })[0]) : findPost(postId);
    if (!target) return;
    target.reactions = target.reactions || {};
    var list = Array.isArray(target.reactions[k]) ? target.reactions[k] : [];
    var has = list.indexOf(u.uid) >= 0;
    var before = list.slice();
    target.reactions[k] = has ? list.filter(function (x) { return x !== u.uid; }) : list.concat([u.uid]);
    render();
    var upd = {};
    return guard('rx:' + (replyId || postId) + ':' + k, function () {
      return db().then(function (d) {
        var ref = postRef(d, postId);
        if (replyId) ref = ref.collection('replies').doc(replyId);
        upd['reactions.' + k] = has ? FV().arrayRemove(u.uid) : FV().arrayUnion(u.uid);
        return ref.update(upd);
      }).catch(function (err) { target.reactions[k] = before; throw err; });
    });
  }

  // Reply + counter bump in one batch; the rules require them together.
  function addReply(id, body) {
    var u = user(); if (!u) return;
    return guard('reply:' + id, function () {
      return db().then(function (d) {
        var pref = postRef(d, id);
        var rref = pref.collection('replies').doc();
        var now = FV().serverTimestamp();
        var b = d.batch();
        var doc = { body: body, authorUid: u.uid, authorName: authorName(), authorPhoto: photoOf(u), createdAt: now };
        var imgs = imageWrites(d, b, _pending.bdReply, u.uid);
        if (imgs.length) doc.images = imgs;
        b.set(rref, doc);
        // lastReplyBy: who wrote the newest reply, so the unread dot skips your own
        b.update(pref, { replyCount: FV().increment(1), lastActivity: now, lastReplyId: rref.id, lastReplyBy: u.uid });
        return b.commit();
      }).then(function () {
        var ta = document.getElementById('bdReplyInput');
        if (ta) ta.value = '';
        _drafts['bdReplyInput'] = '';
        _pending.bdReply = [];
      });
    });
  }

  function deleteReply(postId, replyId) {
    var r = (S.replies[postId] || []).filter(function (x) { return x.id === replyId; })[0];
    return guard('delreply:' + replyId, function () {
      return db().then(function (d) {
        var pref = postRef(d, postId);
        var b = d.batch();
        b.delete(pref.collection('replies').doc(replyId));
        b.update(pref, { replyCount: FV().increment(-1), lastReplyId: replyId });
        return b.commit().then(function () { if (r) dropImages(d, r.images); });
      });
    });
  }

  // Deletes the post and every reply under it, in batches of 400.
  function deletePost(id) {
    return guard('delpost:' + id, function () {
      return db().then(function (d) {
        var pref = postRef(d, id);
        var postImgs = (findPost(id) || {}).images || [];
        return pref.collection('replies').get().then(function (snap) {
          var docs = snap.docs, chain = Promise.resolve();
          // Their pictures go too (best effort, see dropImages).
          docs.forEach(function (r) { dropImages(d, (r.data() || {}).images); });
          dropImages(d, postImgs);
          for (var i = 0; i < docs.length; i += 400) {
            (function (slice) {
              chain = chain.then(function () {
                var b = d.batch();
                slice.forEach(function (r) { b.delete(r.ref); });
                return b.commit();
              });
            })(docs.slice(i, i + 400));
          }
          return chain.then(function () { return pref.delete(); });
        });
      }).then(function () { closePost(); });
    });
  }

  function adminSet(id, fields) {
    return guard('admin:' + id, function () {
      return db().then(function (d) { return postRef(d, id).update(fields); });
    });
  }

  // ── Derived list ───────────────────────────────────────────────────────────
  // Whether the signed-in user follows a post. A post from before following
  // existed (followers null) is followed by its author only.
  function follows(p, uid) {
    if (!p || !uid) return false;
    return p.followers ? p.followers.indexOf(uid) >= 0 : p.authorUid === uid;
  }

  function findPost(id) {
    for (var i = 0; i < S.posts.length; i++) if (S.posts[i].id === id) return S.posts[i];
    return null;
  }

  function visiblePosts() {
    var q = S.query.trim().toLowerCase();
    var u = user(), me = u && u.uid;
    var list = S.posts.filter(function (p) {
      if (S.cat !== 'all' && p.category !== S.cat) return false;
      if (S.status !== 'all' && (p.status || 'open') !== S.status) return false;
      if (S.mine === 'follow' && !follows(p, me)) return false;
      if (S.mine === 'mine' && (!me || p.authorUid !== me)) return false;
      if (q && (titleOf(p) + ' ' + smartStrip(p.body) + ' ' + (p.authorName || '')).toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
    list.sort(function (a, b) {
      // Pinned posts always lead, whatever the sort.
      if (!!b.pinned !== !!a.pinned) return b.pinned ? 1 : -1;
      if (S.sort === 'top' && (b.voteCount || 0) !== (a.voteCount || 0)) return (b.voteCount || 0) - (a.voteCount || 0);
      if (S.sort === 'active') return toMs(b.lastActivity) - toMs(a.lastActivity);
      return toMs(b.createdAt) - toMs(a.createdAt);
    });
    return list;
  }

  // ── Rendering ──────────────────────────────────────────────────────────────
  // Snapshots arrive while people type, and render() rebuilds the markup, so
  // text in any [data-draft] field (and the caret) is carried across.
  var _drafts = {};
  function captureDrafts(root) {
    root.querySelectorAll('[data-draft]').forEach(function (el) { _drafts[el.id] = el.value; });
    var a = document.activeElement;
    if (a && root.contains(a) && a.id) {
      return { id: a.id, s: a.selectionStart, e: a.selectionEnd };
    }
    return null;
  }
  function restoreDrafts(root, focus) {
    root.querySelectorAll('[data-draft]').forEach(function (el) {
      if (_drafts[el.id] != null) el.value = _drafts[el.id];
    });
    updateCounters(root);
    if (focus) {
      var el = document.getElementById(focus.id);
      if (el) {
        el.focus({ preventScroll: true });
        try { if (focus.s != null) el.setSelectionRange(focus.s, focus.e); } catch (e) {}
      }
    }
  }

  function render() {
    var root = document.getElementById('boardView');
    if (!root || !_active) return;
    var focus = captureDrafts(root);
    // the category tabs slide sideways on a phone: keep where they were
    var tabs = root.querySelector('.bd2-tabs'), tabsX = tabs ? tabs.scrollLeft : 0;
    root.innerHTML = viewHTML();
    tabs = root.querySelector('.bd2-tabs'); if (tabs && tabsX) tabs.scrollLeft = tabsX;
    // the page behind the New post window doesn't scroll
    document.body.classList.toggle('bd2-lock', !!(S.composing && user()));
    restoreDrafts(root, focus);
    loadImages(root);
  }

  // Line icons for the buttons and tags (redesign phase 9 part 7; they were
  // emoji). Drawn on a 16px grid, stroked in the text colour.
  var ICONS = {
    pin: '<path d="M6 2.5h4M7 2.5v4L4.5 9h7L9 6.5v-4M8 9v4.5"/>',
    reply: '<path d="M2.5 4.2c0-.8.6-1.4 1.4-1.4h8.2c.8 0 1.4.6 1.4 1.4v5.2c0 .8-.6 1.4-1.4 1.4H7l-3 2.4v-2.4h-.1c-.8 0-1.4-.6-1.4-1.4Z"/>',
    edit: '<path d="M10.6 2.8l2.6 2.6L6 12.6l-3.2.6.6-3.2z"/>',
    link: '<path d="M6.8 9.2l2.4-2.4"/><path d="M7.6 4.6l1-1a2.6 2.6 0 0 1 3.7 3.7l-1 1"/><path d="M8.4 11.4l-1 1a2.6 2.6 0 0 1-3.7-3.7l1-1"/>',
    trash: '<path d="M2.8 4.4h10.4M6.2 4.4V3h3.6v1.4M4.2 4.4l.6 8.6h6.4l.6-8.6"/>',
    plus: '<path d="M8 3v10M3 8h10"/>',
    image: '<rect x="2.5" y="3" width="11" height="10" rx="1.6"/><circle cx="6" cy="6.5" r="1.1"/><path d="M2.8 11.4l3.4-3 2.4 2.1 1.9-1.6 2.8 2.4"/>',
    smile: '<circle cx="8" cy="8" r="5.6"/><path d="M5.8 9.6c.6.8 1.3 1.1 2.2 1.1s1.6-.3 2.2-1.1"/><path d="M6.2 6.4v.4M9.8 6.4v.4"/>',
    // added by the 2026-12-02 redesign
    bell: '<path d="M4 11.2V7.4a4 4 0 0 1 8 0v3.8l1.2 1.3H2.8Z"/><path d="M6.6 13.6a1.5 1.5 0 0 0 2.8 0"/>',
    note: '<path d="M6 11.6V3.4l6.5-1.2v8"/><circle cx="4.4" cy="11.8" r="1.7"/><circle cx="10.9" cy="10.4" r="1.7"/>',
    poll: '<path d="M3 13.2h10M4.6 13V8.6M8 13V3.4M11.4 13V6.4"/>',
    list: '<path d="M6 4h7.5M6 8h7.5M6 12h7.5"/><path d="M2.6 4h.8M2.6 8h.8M2.6 12h.8"/>',
    back: '<path d="M9.8 3.4 5.2 8l4.6 4.6"/>',
    search: '<circle cx="7" cy="7" r="4.2"/><path d="M10.2 10.2 13.4 13.4"/>',
    x: '<path d="M4 4l8 8M12 4l-8 8"/>'
  };
  function ico(name) {
    return '<svg class="bd-ico" viewBox="0 0 16 16" aria-hidden="true" focusable="false">' + ICONS[name] + '</svg>';
  }

  /* ── The Board page (redesign 2026-12-02) ───────────────────────────────
     Built to the mockup the user picked (claude.ai/artifact/UiZfs9XpLRn3pHEt4ABB39).
     The page title stays the shared one (icon, title, sticker, line). Under
     it: the sub line with a line of live numbers, and one big New post
     button. Then either
       • the feed: the weekly topic banner, a "Start a post" box, ONE row of
         category tabs (it slides sideways on a phone instead of wrapping
         into four rows), sort / search / status on one line, and the posts
         as cards, beside a side panel (your badges, the roadmap, the Dank
         100 thread, a hello for newcomers), or
       • one open post on a page of its own, with Back (postPageHTML).
     New post opens in a window over the page (composerModalHTML).
     Class names the Charts Guide points at (.bd-chip, .bd-chips, .bd-seg,
     .bd-select, .bd-search, .bd-new-btn, .bd-post, .bd-post.open,
     .bd-composer, .bd-cat-pick …) are kept on the new parts on purpose. */
  function viewHTML() {
    var u = user();
    var open = S.openId ? findPost(S.openId) : null;
    var h = '<div class="bd-section">';
    // The shared page title (as Records / Stats / Events / Awards / Soundtrack /
    // Playlists) with the nav's two speech bubbles - unchanged by the redesign.
    h += '<div class="section-header bd-page-header"><h2 class="section-header-h2">' +
      // the glow kit's two bubbles (glowkit.js)
      (typeof window.dcGlowIco === 'function' ? window.dcGlowIco('board') : '') +
      '<span>' + esc(tr('board_title')) + '</span></h2>' +
      // glow kit header sticker
      '<span class="dc-hstk dc-hstk--board">' + esc(tr('gk_stk_board')) + '</span>' +
      '<div class="section-rule"></div></div>';
    // The sub line and the live numbers, with the big New post button beside them
    h += '<div class="bd2-top"><div class="bd2-top-txt"><p class="bd-page-sub">' + esc(tr('board_sub')) + '</p>' + numbersHTML() + '</div>' +
      '<button type="button" class="dc-btn dc-btn-main bd-new-btn bd2-new-big" onclick="dcBoard.compose()">' + ico('plus') + esc(tr('board_new')) + '</button></div>';
    h += '<div class="bd-body">';

    // Account strip
    if (!u) {
      h += '<div class="bd-signin"><span>' + esc(tr('board_signin_note')) + '</span>' +
        '<button type="button" class="dc-btn dc-btn-main" onclick="dcSignIn()">' + esc(tr('board_signin_btn')) + '</button></div>';
    }

    if (S.openId) {
      // One post on its own page (a #t=board/<id> link can arrive before the
      // posts have loaded: say so until they have)
      h += open ? postPageHTML(open) : backHTML() + '<div class="bd-empty">' + esc(tr('board_loading')) + '</div>';
    } else {
      h += topicHTML();
      h += '<div class="bd2-cols"><div class="bd2-feed">' + startHTML() + tabsHTML() + toolsHTML() + listHTML() + '</div>' + sideHTML() + '</div>';
      // Phones: a round New post button stays in reach (the big one is hidden there)
      if (!S.composing) h += '<button type="button" class="dc-btn dc-btn-main bd2-fab" onclick="dcBoard.compose()">' + ico('plus') + '<span>' + esc(tr('board_new')) + '</span></button>';
    }
    h += '</div></div>';
    // The New post window floats over the page
    if (S.composing && u) h += composerModalHTML();
    return h;
  }

  // "12 listeners posted this week · 3 ideas done", from the posts already
  // loaded (replies aren't loaded in the list, so only posts count)
  function numbersHTML() {
    if (!S.loaded || S.error) return '';
    var weekAgo = Date.now() - 7 * 86400000, who = {}, n = 0, done = 0;
    S.posts.forEach(function (p) {
      if (!isBot(p) && p.authorUid && toMs(p.createdAt) > weekAgo && !who[p.authorUid]) { who[p.authorUid] = 1; n++; }
      if (p.category === 'suggestion' && p.status === 'done') done++;
    });
    var parts = [];
    if (n) parts.push('<span><span class="bd2-live" aria-hidden="true"></span>' + esc(tr(n === 1 ? 'bd2_week_one' : 'bd2_week_other', { n: n })) + '</span>');
    if (done) parts.push('<span>' + esc(tr(done === 1 ? 'bd2_done_one' : 'bd2_done_other', { n: done })) + '</span>');
    return parts.length ? '<div class="bd2-nums">' + parts.join('') + '</div>' : '';
  }

  // The newest weekly topic post (functions/board makes one each Monday)
  function weeklyPost() {
    var best = null;
    S.posts.forEach(function (p) { if (isBot(p) && p.kind === 'weekly' && (!best || toMs(p.createdAt) > toMs(best.createdAt))) best = p; });
    return best;
  }
  // The weekly topic as a banner above the feed (it stays in the list too)
  function topicHTML() {
    var p = weeklyPost(); if (!p) return '';
    var n = p.replyCount || 0;
    return '<section class="bd2-topic"><span class="bd2-topic-ico" aria-hidden="true">' + ico('note') + '</span>' +
      '<div class="bd2-topic-txt"><span class="bd2-kick">' + esc(tr('bd2_topic')) + '</span>' +
      '<b>' + esc(titleOf(p)) + '</b><span class="bd2-topic-n">' + esc(tr(n === 1 ? 'board_replies_one' : 'board_replies_other', { n: n })) + '</span></div>' +
      '<button type="button" class="dc-btn dc-btn-normal bd2-topic-btn" onclick="dcBoard.toggle(\'' + jsId(p.id) + '\')">' + esc(tr('bd2_topic_join')) + '</button></section>';
  }

  // The signed-in user's picture (or a "?" when signed out)
  function myAvatar() {
    var u = user();
    return u ? avatar(photoOf(u), authorName()) : '<span class="bd-avatar" aria-hidden="true">?</span>';
  }
  // "Share an idea, ask something…" at the top of the feed, like other apps,
  // with quick buttons that open the New post window ready for a poll, a
  // picture or a chart
  function startHTML() {
    var b = function (kind, icon, label) {
      return '<button type="button" class="bd2-start-ico" onclick="dcBoard.composeWith(\'' + kind + '\')" title="' + esc(tr(label)) + '" aria-label="' + esc(tr(label)) + '">' + ico(icon) + '</button>';
    };
    return '<div class="bd2-start">' + myAvatar() +
      '<button type="button" class="bd2-start-in" onclick="dcBoard.compose()">' + esc(tr('bd2_start')) + '</button>' +
      b('poll', 'poll', 'bb_poll_add') + b('image', 'image', 'board_add_image') + b('showchart', 'list', 'bb_cp_title') + '</div>';
  }
  // ONE row of category tabs (it scrolls sideways on a phone). Each tab's
  // colour rides in --bd2-c for its dot and its underline.
  function tabsHTML() {
    return '<div class="bd-chips bd2-tabs" role="group" aria-label="' + esc(tr('board_filter_cat')) + '">' +
      ['all'].concat(CATEGORIES).map(function (c) {
        var n = c === 'all' ? S.posts.length : S.posts.filter(function (p) { return p.category === c; }).length;
        var on = S.cat === c;
        return '<button type="button" class="bd-chip bd2-tab' + (on ? ' active' : '') + '" data-cat="' + c + '" aria-pressed="' + on + '"' +
          ' style="--bd2-c:' + (c === 'all' ? 'var(--accent)' : 'var(--bd-' + c + ')') + '" onclick="dcBoard.setCat(\'' + c + '\')">' +
          '<span class="bd-dot bd2-tab-dot"></span>' + esc(c === 'all' ? tr('board_cat_all') : catLabel(c)) +
          '<span class="bd-chip-n">' + n + '</span></button>';
      }).join('') + '</div>';
  }
  // Top / New / Active on the left; search and status on the right
  function toolsHTML() {
    return '<div class="bd2-tools">' +
      '<div class="dc-seg bd-seg" role="group" aria-label="' + esc(tr('board_sort')) + '">' +
      ['top', 'new', 'active'].map(function (s) {
        return '<button type="button" class="' + (S.sort === s ? 'active' : '') + '" aria-pressed="' + (S.sort === s) + '" onclick="dcBoard.setSort(\'' + s + '\')">' + esc(tr('board_sort_' + s)) + '</button>';
      }).join('') + '</div>' +
      '<label class="bd2-search">' + ico('search') +
      '<input type="search" id="bdSearch" data-draft class="bd-search" placeholder="' + esc(tr('board_search')) + '" aria-label="' + esc(tr('board_search')) + '" value="' + esc(S.query) + '" oninput="dcBoard.setQuery(this.value)"></label>' +
      '<select class="bd-input bd-select" aria-label="' + esc(tr('board_filter_status')) + '" onchange="dcBoard.setStatus(this.value)">' +
      '<option value="all"' + (S.status === 'all' ? ' selected' : '') + '>' + esc(tr('board_status_all')) + '</option>' +
      STATUSES.map(function (s) { return '<option value="' + s + '"' + (S.status === s ? ' selected' : '') + '>' + esc(statusLabel(s)) + '</option>'; }).join('') +
      '</select></div>';
  }
  // The posts (or what to say when there are none)
  function listHTML() {
    var h = '';
    // "Posts I follow" / "My posts" from the side panel, with a way back
    if (S.mine) {
      h += '<div class="bd2-filter-on"><span>' + esc(tr(S.mine === 'follow' ? 'bd2_following' : 'bd2_mine')) + '</span>' +
        '<button type="button" class="bd-link" onclick="dcBoard.setMine(\'\')">' + esc(tr('bd2_show_all')) + '</button></div>';
    }
    if (!S.loaded) return h + '<div class="bd-empty">' + esc(tr('board_loading')) + '</div>';
    if (S.error) return h + '<div class="bd-empty bd-empty-err">' + esc(tr('board_err_load')) + '</div>';
    var list = visiblePosts();
    if (!list.length && !S.posts.length) {
      // A brand-new board: say what it's for and offer the New post button
      return h + '<div class="bd-empty bd-empty-first"><p>' + esc(tr('board_empty')) + '</p>' +
        '<button type="button" class="dc-btn dc-btn-main" onclick="dcBoard.compose()">' + ico('plus') + esc(tr('board_new')) + '</button></div>';
    }
    if (!list.length) return h + '<div class="bd-empty">' + esc(tr('board_empty_filtered')) + '</div>';
    return h + '<ul class="bd-list bd2-list">' + list.map(postHTML).join('') + '</ul>';
  }

  // ── The side panel ──
  function sideHTML() {
    return '<aside class="bd2-side">' + yourBoxHTML() + roadmapHTML() + d100BoxHTML() + helloBoxHTML() + '</aside>';
  }
  /* "Your board": the badge shelf (Board boost step 13) as six tiles, the
     next badge to get, the whole list behind "All badges", and two quick
     filters - posts you follow, and your own posts. */
  var BADGE_NEXT = ['first', 'helper', 'chatty', 'voter', 'shipped', 'oracle'];   // easiest first
  function yourBoxHTML() {
    var u = user(); if (!u) return '';
    var x = statsOf(u.uid) || { p: 0, r: 0, s: 0, i: 0, v: 0, o: 0 };
    var got = BADGES.filter(function (b) { return b.ok(x); }).length;
    var next = null;
    BADGE_NEXT.forEach(function (id) {
      var b = BADGES.filter(function (y) { return y.id === id; })[0];
      if (!next && b && !b.ok(x)) next = b;
    });
    var nFol = 0, nNew = 0, nMine = 0;
    S.posts.forEach(function (p) {
      if (follows(p, u.uid)) { nFol++; if (isNew(p)) nNew++; }
      if (p.authorUid === u.uid) nMine++;
    });
    var open = !!_stats.open;
    var h = '<section class="bd2-box bd-shelf' + (open ? ' open' : '') + '"><div class="bd2-box-h"><h3 class="bd2-box-t">' + esc(tr('bd2_your_board')) + '</h3>' +
      '<button type="button" class="bd-link bd2-box-link" aria-expanded="' + open + '" onclick="dcBoard.shelfToggle(' + !open + ')">' + esc(tr(open ? 'bd2_badges_hide' : 'bd2_badges_all')) + '</button></div>';
    h += '<div class="bd2-badges">' + BADGES.map(function (b) {
      var on = b.ok(x), name = tr('bb_badge_' + b.id);
      return '<span class="bd2-badge' + (on ? ' on' : '') + '" title="' + esc(name) + '" aria-label="' + esc(name) + '">' + (on ? b.e : '') + '</span>';
    }).join('') + '</div>';
    h += '<p class="bd2-box-sub">' + esc(tr('bd2_badges_n', { n: got, of: BADGES.length })) +
      (next ? ' · ' + esc(tr('bd2_next_badge', { name: tr('bb_badge_' + next.id) })) : '') + '</p>';
    if (open) {
      // every badge, earned or still to get, and how to get it
      h += '<div class="bd-shelf-grid">' + BADGES.map(function (b) {
        var on = b.ok(x);
        return '<div class="bd-shelf-b' + (on ? ' on' : '') + '"><span class="bd-shelf-e" aria-hidden="true">' + b.e + '</span>' +
          '<b>' + esc(tr('bb_badge_' + b.id)) + '</b><span>' + esc(tr('bb_badge_' + b.id + '_how')) + '</span>' +
          (on ? '<span class="bd-shelf-ok">✓ ' + esc(tr('bb_badge_got')) + '</span>' : '') + '</div>';
      }).join('') + '</div><p class="bd-note">' + esc(tr('bb_shelf_note')) + '</p>';
    }
    var row = function (key, label, n, extra) {
      var on = S.mine === key;
      return '<button type="button" class="bd2-row' + (on ? ' on' : '') + '" aria-pressed="' + on + '" onclick="dcBoard.setMine(\'' + (on ? '' : key) + '\')">' +
        '<span>' + esc(tr(label)) + '</span>' + (extra || '') + '<span class="bd2-row-n">' + n + '</span></button>';
    };
    h += '<div class="bd2-rows">' + row('follow', 'bd2_following', nFol, nNew ? '<span class="bd2-new">' + nNew + ' ' + esc(tr('bd2_new')) + '</span>' : '') +
      row('mine', 'bd2_mine', nMine) + '</div>';
    return h + '</section>';
  }
  // Roadmap: how many posts are Planned / In progress / Done (a tap filters
  // the list to them), and the newest one that got done
  function roadmapHTML() {
    var cnt = {}, lastDone = null;
    S.posts.forEach(function (p) {
      var s = p.status || 'open';
      cnt[s] = (cnt[s] || 0) + 1;
      if (s === 'done' && !isBot(p) && (!lastDone || toMs(p.lastActivity) > toMs(lastDone.lastActivity))) lastDone = p;
    });
    var h = '<section class="bd2-box"><h3 class="bd2-box-t">' + esc(tr('bd2_roadmap')) + '</h3><p class="bd2-box-sub">' + esc(tr('bd2_roadmap_sub')) + '</p><div class="bd2-rows">';
    ['planned', 'progress', 'done'].forEach(function (s) {
      var on = S.status === s;
      h += '<button type="button" class="bd2-row' + (on ? ' on' : '') + '" aria-pressed="' + on + '" onclick="dcBoard.roadmap(\'' + s + '\')">' +
        '<span class="bd2-sq bd-status-' + s + '" aria-hidden="true"></span><span>' + esc(statusLabel(s)) + '</span><span class="bd2-row-n">' + (cnt[s] || 0) + '</span></button>';
    });
    h += '</div>';
    if (lastDone) h += '<p class="bd2-box-foot">' + esc(tr('bd2_just_done')) + ' <button type="button" class="bd-link" onclick="dcBoard.toggle(\'' + jsId(lastDone.id) + '\')">' + esc(titleOf(lastDone)) + '</button></p>';
    return h + '</section>';
  }
  // The newest Dank 100 thread (step 11), a tap away
  function d100BoxHTML() {
    var p = latestD100(); if (!p) return '';
    var n = p.replyCount || 0;
    return '<section class="bd2-box bd2-d100"><span class="bd2-kick">' + esc(tr('nav_dank100')) + '</span>' +
      '<b class="bd2-box-big">' + esc(tr('bd2_d100_out')) + '</b>' +
      (p.data && p.data.no1 ? '<span class="bd2-box-sub">' + esc(tr('bb_d100_snip', { t: p.data.no1.t, a: p.data.no1.a })) + '</span>' : '') +
      '<span class="bd2-box-sub">' + esc(tr(n === 1 ? 'board_replies_one' : 'board_replies_other', { n: n })) + '</span>' +
      '<button type="button" class="dc-btn dc-btn-normal bd2-box-btn" onclick="dcBoard.toggle(\'' + jsId(p.id) + '\')">' + esc(tr('bd2_d100_open')) + '</button></section>';
  }

  /* ── Posts the site makes itself (Board boost steps 10–11) ──
     functions/board/[[path]].js writes them, as "dankcharts":
       kind 'weekly'  the weekly topic: `topic` is the number of its
                      question (bb_topic_<n>), so it shows in the reader's
                      language; `week` is its Monday
       kind 'hello'   the Say hi thread
       kind 'd100'    the Dank 100 thread for `week`, with `data` (see
                      d100Summary in the function)
     Their stored titles are only an English fallback. */
  var TOPIC_COUNT = 52;   // bb_topic_0 … bb_topic_51; kept in step with the function
  var TICK_KEY = 'dc_board_tick', TICK_EVERY = 5 * 60000;
  // On localhost the Functions don't run, so ask the live site (like dank100.js)
  var API = /^(localhost|127\.0\.0\.1|\[::1\]|)$/.test(location.hostname) ? 'https://dankcharts.fm' : '';
  function isBot(p) { return !!(p && p.kind && p.authorUid === 'dankcharts'); }
  function d100Range(w) {
    try { if (window.dcDank100 && dcDank100.weekRange) return dcDank100.weekRange(w); } catch (e) {}
    return w || '';
  }
  // The title shown for a post (bot posts in the reader's language)
  function titleOf(p) {
    if (isBot(p) && p.kind === 'weekly' && typeof p.topic === 'number') {
      var k = 'bb_topic_' + p.topic, s = tr(k);
      return s !== k ? s : p.title;
    }
    if (isBot(p) && p.kind === 'hello') return tr('bb_hello_title');
    if (isBot(p) && p.kind === 'd100') return tr('bb_d100_title', { range: d100Range(p.week) });
    return p.title || '';
  }
  /* Ask the server to do what is due (new topic, Dank 100 thread, badge
     counts). Signed in only, at most every 5 minutes per browser; nothing
     here waits for it - the posts arrive through the live list. */
  function tick(force) {
    if (!user() || _sampleOn) return;
    var last = 0;
    try { last = +localStorage.getItem(TICK_KEY) || 0; } catch (e) {}
    if (!force && Date.now() - last < TICK_EVERY) return;
    try { localStorage.setItem(TICK_KEY, String(Date.now())); } catch (e) {}
    var auth = typeof dcAuthHeader === 'function' ? dcAuthHeader() : Promise.resolve({});
    auth.then(function (headers) {
      return fetch(API + '/board/tick', { method: 'POST', headers: headers });
    }).then(function (r) { if (r.ok) loadStats(true); })
      .catch(function (e) { console.warn('[dankcharts] Board tick failed:', e && e.message); });
  }
  // Badge counts (step 13): one small public document, read at most every
  // 10 minutes (and again right after the server refreshed it)
  function loadStats(force) {
    if (_stats.loading || _sampleOn) return;
    if (!force && _stats.users && Date.now() - _stats.at < STATS_TTL) return;
    _stats.loading = true;
    db().then(function (d) { return d.collection('boardStats').doc('all').get(); }).then(function (snap) {
      var x = snap && snap.exists ? (snap.data() || {}) : {};
      _stats.users = x.users && typeof x.users === 'object' ? x.users : {};
      _stats.at = Date.now();
      render();
    }).catch(function () {}).then(function () { _stats.loading = false; });
  }
  // A moderator swaps the weekly topic for the next one in the list
  function nextTopic(id) {
    var p = findPost(id);
    if (!p || p.kind !== 'weekly' || !S.isAdmin) return;
    var n = ((p.topic || 0) + 1) % TOPIC_COUNT;
    guard('topic:' + id, function () {
      return db().then(function (d) { return postRef(d, id).update({ topic: n, title: p.title }); });
    });
  }
  // The body of a bot post, when it is open
  function botBodyHTML(p) {
    if (p.kind === 'weekly') {
      return '<div class="bd-post-body">' + esc(tr('bb_weekly_text')) + '</div>' +
        (S.isAdmin ? '<div class="bd-bot-admin"><button type="button" class="dc-btn dc-btn-normal dc-btn-sm" onclick="dcBoard.nextTopic(\'' + jsId(p.id) + '\')">↻ ' + esc(tr('bb_weekly_next')) + '</button></div>' : '');
    }
    if (p.kind === 'hello') return '<div class="bd-post-body">' + esc(tr('bb_hello_text')) + '</div>';
    if (p.kind === 'd100') return d100HTML(p);
    return '';
  }
  /* The Dank 100 thread's body (step 11): the new #1, the top debut, the
     biggest jump, how many sent their chart, who predicted the #1, and two
     buttons - See the chart, and Join the Dank 100 (send your own week). */
  function d100HTML(p) {
    var d = p.data || {}, h = '<div class="bd-d100">';
    if (d.no1) {
      h += '<div class="bd-d100-no1"><span class="bd-d100-crown" aria-hidden="true">👑</span>' +
        '<span><span class="bd-d100-k">' + esc(tr('bb_d100_no1')) + '</span><b>' + esc(d.no1.t) + '</b> <span class="bd-d100-a">' + esc(d.no1.a) + '</span></span></div>';
    }
    var facts = [];
    if (d.debut) facts.push(tr('bb_d100_debut', { t: d.debut.t, a: d.debut.a, p: d.debut.p }));
    if (d.jump) facts.push(tr('bb_d100_jump', { t: d.jump.t, a: d.jump.a, p: d.jump.p, by: d.jump.by }));
    if (d.entries) facts.push(tr(d.entries === 1 ? 'bb_d100_entries_one' : 'bb_d100_entries_other', { n: d.entries }));
    if (facts.length) h += '<ul class="bd-d100-facts">' + facts.map(function (f) { return '<li>' + esc(f) + '</li>'; }).join('') + '</ul>';
    // Predictions for this week, scored by the server (step 12)
    if (d.predN) {
      var names = Array.isArray(d.winnerNames) ? d.winnerNames : [];
      var nw = Array.isArray(d.winners) ? d.winners.length : names.length;
      h += '<p class="bd-d100-pred"><span aria-hidden="true">🔮</span> ' + esc(nw
        ? tr('bb_pred_right', { n: nw, of: d.predN }) + (names.length ? ' ' + names.join(', ') : '')
        : tr('bb_pred_none', { of: d.predN })) + '</p>';
    }
    h += '<div class="bd-d100-acts">' +
      '<button type="button" class="dc-btn dc-btn-normal dc-btn-sm" onclick="dcBoard.seeD100(\'' + jsId(p.week) + '\')">' + esc(tr('bb_d100_see')) + '</button>' +
      '<button type="button" class="dc-btn dc-btn-main dc-btn-sm" onclick="dcBoard.joinD100()">' + esc(tr('bb_d100_join')) + '</button>' +
      '</div>';
    h += predictHTML(p);
    return h + '</div>';
  }
  /* ── "Predict next week's #1" (step 12) ──
     Only in the newest Dank 100 thread. The pick is for the chart of the
     week after the thread's week, and can be made or changed until that
     week's entries close (Monday 00:00 UTC; firestore.rules checks the same
     window). Picks live in boardPredictions/{week}_{uid}, public, so the
     thread can say how many there are; the server scores them when the
     chart comes out (functions/board d100Summary). Choices: this week's top
     20, or any song from the user's own library. */
  var _preds = {};      // week -> { loading, list: [{ uid, k, t, a, name }] }
  var _predLib = null;  // "Title — Artist" -> { t, a, k }, from the library
  var _predSel = null;  // the radio picked on screen (kept through redraws)
  function predWeekOf(p) {
    var D = window.dcDank100; if (!D || !D.weekBounds || !p.week) return null;
    var b = D.weekBounds(p.week); if (!b) return null;
    var next = D.weekIdOf(new Date(+b.start + 7 * 86400000));
    var nb = D.weekBounds(next);
    return nb ? { id: next, closes: +nb.closes, range: d100Range(next) } : null;
  }
  function latestD100() {
    var best = null;
    S.posts.forEach(function (p) { if (isBot(p) && p.kind === 'd100' && (!best || p.week > best.week)) best = p; });
    return best;
  }
  function loadPreds(week, force) {
    var c = _preds[week];
    if (c && (c.loading || (c.list && !force))) return;
    _preds[week] = { loading: true, list: c ? c.list : null };
    db().then(function (d) {
      return d.collection('boardPredictions').where('week', '==', week).get();
    }).then(function (snap) {
      _preds[week] = { loading: false, list: snap.docs.map(function (x) { return x.data(); }) };
      render();
    }).catch(function () { _preds[week] = { loading: false, list: [] }; });
  }
  // The user's 300 most played songs, for the "something else" box
  function predLibrary() {
    if (_predLib) return _predLib;
    _predLib = {};
    if (typeof allPlays === 'undefined' || !allPlays || !allPlays.length || !window.dcDank100) return _predLib;
    var n = {}, first = {};
    for (var i = 0; i < allPlays.length; i++) {
      var p = allPlays[i]; if (!p.title || !p.artist) continue;
      var lead = (p.artists && p.artists[0]) || p.artist;
      var k = dcDank100.songMatchKey(p.title, lead);
      n[k] = (n[k] || 0) + 1;
      if (!first[k]) first[k] = { t: p.title, a: p.artist, k: k };
    }
    Object.keys(n).sort(function (x, y) { return n[y] - n[x]; }).slice(0, 300).forEach(function (k) {
      _predLib[first[k].t + ' — ' + first[k].a] = first[k];
    });
    return _predLib;
  }
  function predictHTML(p) {
    var latest = latestD100();
    if (!latest || latest.id !== p.id) return '';
    var w = predWeekOf(p);
    if (!w) return '';
    var now = Date.now();
    if (!(now < w.closes && now >= w.closes - 7 * 86400000)) return '';
    loadPreds(w.id);
    var u = user(), c = _preds[w.id] || {}, list = c.list || [];
    var mine = u ? list.filter(function (x) { return x.uid === u.uid; })[0] : null;
    var when = new Date(w.closes).toLocaleString(undefined, { weekday: 'long', hour: '2-digit', minute: '2-digit' });
    var h = '<div class="bd-pred"><div class="bd-pred-h"><span aria-hidden="true">🔮</span> <b>' + esc(tr('bb_pred_title')) + '</b>' +
      '<span class="bd-pred-when">' + esc(tr('bb_pred_closes', { when: when })) + '</span></div>';
    h += '<p class="bd-pred-sub">' + esc(tr('bb_pred_sub', { range: w.range })) + ' ' +
      esc(tr(list.length === 1 ? 'bb_pred_count_one' : 'bb_pred_count_other', { n: list.length })) + '</p>';
    if (mine) h += '<p class="bd-pred-mine">' + esc(tr('bb_pred_yours')) + ' <b>' + esc(mine.t) + '</b> <span>' + esc(mine.a) + '</span></p>';
    if (!u) return h + '<div class="bd-signin bd-signin-sm"><span>' + esc(tr('bb_pred_signin')) + '</span>' +
      '<button type="button" class="dc-btn dc-btn-main dc-btn-sm" onclick="dcSignIn()">' + esc(tr('board_signin_btn')) + '</button></div></div>';
    var top = (p.data && Array.isArray(p.data.top)) ? p.data.top : [];
    h += '<div class="bd-pred-list" role="radiogroup" aria-label="' + esc(tr('bb_pred_title')) + '">';
    top.forEach(function (r, i) {
      // the choice made on screen wins; else the saved pick
      var on = _predSel != null ? _predSel === String(i) : !!(mine && mine.k === r[2]);
      h += '<label class="bd-pred-opt"><input type="radio" name="bdPred" value="' + i + '"' + (on ? ' checked' : '') + ' onchange="dcBoard.predSel(this.value)">' +
        '<span class="bd-pred-pos">#' + (i + 1) + '</span><span class="bd-pred-t"><b>' + esc(r[0]) + '</b> <span>' + esc(r[1]) + '</span></span></label>';
    });
    h += '<label class="bd-pred-opt bd-pred-other"><input type="radio" name="bdPred" value="other"' + (_predSel === 'other' ? ' checked' : '') + ' onchange="dcBoard.predSel(this.value)">' +
      '<span class="bd-pred-t">' + esc(tr('bb_pred_other')) + '</span></label>';
    h += '</div>';
    h += '<input type="text" id="bdPredOther" data-draft class="bd-input" list="bdPredLib" placeholder="' + esc(tr('bb_pred_other_ph')) + '" aria-label="' + esc(tr('bb_pred_other_ph')) + '"' +
      ' onfocus="dcBoard.predOther()" oninput="dcBoard.predOther()">';
    h += '<datalist id="bdPredLib">' + Object.keys(predLibrary()).map(function (k) { return '<option value="' + esc(k) + '">'; }).join('') + '</datalist>';
    h += '<div class="bd-pred-foot"><button type="button" class="dc-btn dc-btn-main dc-btn-sm" onclick="dcBoard.predict(\'' + jsId(p.id) + '\')"' +
      (S.busy['pred:' + w.id] ? ' disabled' : '') + '>' + esc(tr(mine ? 'bb_pred_change' : 'bb_pred_lock')) + '</button></div>';
    h += predTableHTML();
    return h + '</div>';
  }
  // The prediction table: who has called the most #1s (badge counts, step 13)
  function predTableHTML() {
    if (!_stats.users) return '';
    var rows = Object.keys(_stats.users).map(function (k) { return _stats.users[k]; })
      .filter(function (x) { return x.o > 0; })
      .sort(function (a, b) { return b.o - a.o; }).slice(0, 5);
    if (!rows.length) return '';
    return '<div class="bd-pred-table-h">' + esc(tr('bb_pred_table')) + '</div><ol class="bd-pred-table">' +
      rows.map(function (x) { return '<li><span>' + (x.o >= 3 ? '🔮 ' : '') + esc(x.n || tr('board_anon')) + '</span><span>' + esc(tr('bb_pred_table_n', { n: x.o })) + '</span></li>'; }).join('') +
      '</ol>';
  }
  function savePrediction(postId) {
    var u = user(); if (!u) { promptSignIn(); return; }
    var p = findPost(postId), w = p && predWeekOf(p); if (!w) return;
    var sel = document.querySelector('input[name="bdPred"]:checked');
    if (!sel) { toast(tr('bb_pred_pick')); return; }
    var pick = null;
    if (sel.value === 'other') {
      var v = ((document.getElementById('bdPredOther') || {}).value || '').trim();
      pick = predLibrary()[v] || null;
      if (!pick) { toast(tr('bb_pred_pick_list')); return; }
    } else {
      var r = ((p.data && p.data.top) || [])[+sel.value];
      if (r) pick = { t: r[0], a: r[1], k: r[2] };
    }
    if (!pick || !pick.k) return;
    guard('pred:' + w.id, function () {
      return db().then(function (d) {
        return d.collection('boardPredictions').doc(w.id + '_' + u.uid).set({
          uid: u.uid, week: w.id, k: String(pick.k).slice(0, 420), t: String(pick.t).slice(0, 200), a: String(pick.a || '').slice(0, 200),
          name: authorName(), at: FV().serverTimestamp()
        });
      }).then(function () {
        delete _drafts.bdPredOther;
        _predSel = null;
        toast(tr('bb_pred_saved', { t: pick.t }));
        loadPreds(w.id, true);
      });
    });
  }

  /* ── "Discuss on the Board" (Board boost step 8) ──
     An item is what a post is about: { k, t, a, x }
       k  'song' | 'album' | 'artist' | 'award' | 'd100'
       t  the title (song / album / artist name / award category)
       a  the artist (songs, albums, Dank 100 songs and albums)
       x  extra: the awards year, or the Dank 100 list type
     It rides in the body as ⟦dc-item:…⟧ (see tails()) and its key is saved
     in the post's `about` field, so a window can count the posts about it
     with one small query. */
  var ITEM_ICO = { song: '🎵', album: '💿', artist: '🎤', award: '🏆', d100: '📈' };
  function aboutKey(it) {
    var low = function (s) { return String(s || '').toLowerCase().trim(); };
    return (it.k + ':' + low(it.t) + '|' + low(it.a) + (it.x ? '|' + low(it.x) : '')).slice(0, 200);
  }
  function cleanItem(it) {
    if (!it || !ITEM_ICO[it.k] || !it.t) return null;
    var o = { k: it.k, t: String(it.t).slice(0, 200) };
    if (it.a) o.a = String(it.a).slice(0, 200);
    if (it.x != null && it.x !== '') o.x = String(it.x).slice(0, 40);
    return o;
  }
  // The play in the user's own library this item points at, if any
  function libraryPlay(it) {
    if (typeof allPlays === 'undefined' || !allPlays || !allPlays.length) return null;
    var t = String(it.t || '').toLowerCase().trim(), a = String(it.a || '').toLowerCase().trim();
    var k = it.k === 'd100' ? (it.x === 'artists' ? 'artist' : it.x === 'albums' ? 'album' : 'song') : it.k;
    for (var i = 0; i < allPlays.length; i++) {
      var p = allPlays[i];
      if (k === 'artist' && String(p.artist || '').toLowerCase().trim() === t) return { k: k, p: p };
      if (k === 'song' && String(p.title || '').toLowerCase().trim() === t && String(p.artist || '').toLowerCase().trim() === a) return { k: k, p: p };
      if (k === 'album' && String(p.album || '').toLowerCase().trim() === t && String(p.artist || '').toLowerCase().trim() === a) return { k: k, p: p };
    }
    return null;
  }
  function itemLine(it) {
    if (it.k === 'award') return tr('bb_item_award', { year: it.x || '' });
    if (it.k === 'd100') return tr('nav_dank100') + (it.a ? ' · ' + it.a : '');
    return it.a ? it.a : tr('bb_item_' + it.k);
  }
  // The card on an open post, and in the new-post form (with a remove button)
  function itemCardHTML(it, postId, inForm) {
    if (!it) return '';
    var q = encodeURIComponent(it.a && it.k !== 'artist' ? it.t + ' ' + it.a : it.t);
    var h = '<div class="bd-item"><span class="bd-item-ico" aria-hidden="true">' + ITEM_ICO[it.k] + '</span>' +
      '<span class="bd-item-txt"><b>' + esc(it.t) + '</b><span>' + esc(itemLine(it)) + '</span></span>';
    if (inForm) {
      h += '<button type="button" class="bd-link" onclick="dcBoard.dropItem()">' + esc(tr('sp_share_remove')) + '</button>';
    } else {
      h += '<span class="bd-item-acts">' +
        '<button type="button" class="dc-btn dc-btn-normal dc-btn-sm" onclick="dcBoard.openItem(\'' + jsId(postId) + '\')">' + esc(tr('bb_item_open')) + '</button>' +
        (it.k !== 'award' ? '<a class="bd-link" href="https://www.youtube.com/results?search_query=' + q + '" target="_blank" rel="noopener">YouTube</a>' : '') +
        '</span>';
    }
    return h + '</div>';
  }
  function itemOf(p) { var c = tails(p && p.body).item; return c ? cleanItem(b64d(c)) : null; }

  /* ── "Add your chart" in a Show your chart post (2026-11-28) ──
     Right in the new-post form: pick Songs / Artists / Albums, the period
     and which week (month, year…), and see that chart's top 5 at once,
     counted from the user's own plays (any data source). Then either
       • Make the picture → opens that chart's share window (app.js
         dcBoardOpenShare); its Post to Board brings the picture and the
         top 10 back here, with what was already typed kept, or
       • Add just the list → the top 10 card, no picture.
     S.cp = { type, period, offset }. */
  var CP_TYPES = ['songs', 'artists', 'albums'];
  var CP_PERIODS = ['day', 'week', 'month', 'year', 'alltime'];
  var CP_BACK = { day: 14, week: 26, month: 24, year: 30, alltime: 1 };
  var _cpCache = { key: '', rows: [] };
  var _resume = false;   // a post is waiting for its picture from the share window
  function hasPlays() { return typeof allPlays !== 'undefined' && allPlays && allPlays.length > 0; }
  function cpRange(period, offset) {
    try { return typeof dcBoardChartRange === 'function' ? dcBoardChartRange(period, offset) : null; } catch (e) { return null; }
  }
  function cpLabel(r) { return r ? String(r.sub || r.label || '') : ''; }
  // How many periods back can be picked: a year needs plays that year
  function cpCount(period) {
    if (period !== 'year') return CP_BACK[period];
    var oldest = allPlays[allPlays.length - 1], d = oldest && new Date(oldest.date);
    var n = d && !isNaN(d) ? new Date().getFullYear() - d.getFullYear() + 1 : 1;
    return Math.max(1, Math.min(CP_BACK.year, n));
  }
  // The chart's top 10 from the plays in range: [[name, sub], …]
  function cpTop(type, period, offset) {
    var key = type + '|' + period + '|' + offset + '|' + allPlays.length;
    if (_cpCache.key === key) return _cpCache.rows;
    var r = cpRange(period, offset), rows = [];
    if (r) {
      var s = +r.start, e = +r.end, n = {}, meta = {};
      var msOf = typeof tzMsOf === 'function' ? tzMsOf : function (p) { return +p.date; };
      for (var i = 0; i < allPlays.length; i++) {
        var p = allPlays[i], m = msOf(p);
        if (period !== 'alltime' && !(m >= s && m <= e)) continue;
        var keys = [];
        if (type === 'songs') keys.push([String(p.title).toLowerCase() + '|' + String(p.artist).toLowerCase(), p.title, p.artist]);
        else if (type === 'artists') ((p.artists && p.artists.length) ? p.artists : [p.artist]).forEach(function (a) { if (a) keys.push([String(a).toLowerCase(), a, '']); });
        else if (p.album && p.album !== '—') keys.push([String(p.album).toLowerCase() + '|' + String(p.artist).toLowerCase(), p.album, p.artist]);
        keys.forEach(function (k) { n[k[0]] = (n[k[0]] || 0) + 1; if (!meta[k[0]]) meta[k[0]] = [k[1], k[2]]; });
      }
      rows = Object.keys(n).sort(function (a, b) { return n[b] - n[a]; }).slice(0, 10).map(function (k) { return [meta[k][0], meta[k][1]]; });
    }
    _cpCache = { key: key, rows: rows };
    return rows;
  }
  // The newest period that has plays (an old CSV may end months ago)
  function cpFirst(type, period) {
    if (period === 'alltime') return 0;
    for (var o = 0, n = cpCount(period); o < n; o++) if (cpTop(type, period, o).length) return o;
    return 0;
  }
  function cpHTML() {
    if (!hasPlays()) return '<div class="bd-cp bd-cp-empty">' + esc(tr('bb_cp_noplays')) + '</div>';
    var c = S.cp || (S.cp = { type: 'songs', period: 'week', offset: cpFirst('songs', 'week') });
    var seg = function (list, cur, fn, lbl) {
      return '<div class="dc-seg bd-cp-seg" role="group" aria-label="' + esc(tr(lbl)) + '">' + list.map(function (v) {
        return '<button type="button" class="' + (v === cur ? 'active' : '') + '" aria-pressed="' + (v === cur) + '" onclick="dcBoard.cp(\'' + fn + '\',\'' + v + '\')">' + esc(tr('bb_cp_' + v)) + '</button>';
      }).join('') + '</div>';
    };
    var h = '<div class="bd-cp"><div class="bd-cp-h"><span aria-hidden="true">📊</span> <b>' + esc(tr('bb_cp_title')) + '</b></div>';
    h += seg(CP_TYPES, c.type, 'type', 'bb_cp_which_type') + seg(CP_PERIODS, c.period, 'period', 'bb_cp_which_period');
    if (c.period !== 'alltime') {
      h += '<select class="bd-input bd-select bd-cp-when" aria-label="' + esc(tr('bb_cp_which')) + '" onchange="dcBoard.cp(\'offset\', this.value)">';
      for (var o = 0, n = cpCount(c.period); o < n; o++) {
        h += '<option value="' + o + '"' + (o === c.offset ? ' selected' : '') + '>' + esc(cpLabel(cpRange(c.period, o)) + (o === 0 ? ' · ' + tr('bb_cp_now') : '')) + '</option>';
      }
      h += '</select>';
    }
    var rows = cpTop(c.type, c.period, c.offset);
    if (!rows.length) {
      h += '<p class="bd-cp-none">' + esc(tr('bb_cp_none')) + '</p>';
    } else {
      h += '<ol class="bd-chart-list bd-cp-prev">' + rows.slice(0, 5).map(function (x, i) {
        return '<li><span class="bd-chart-n">' + (i + 1) + '</span><span class="bd-chart-t"><b>' + esc(x[0]) + '</b>' + (x[1] ? ' <span>' + esc(x[1]) + '</span>' : '') + '</span></li>';
      }).join('') + '</ol>';
      h += '<div class="bd-cp-acts">' +
        '<button type="button" class="dc-btn dc-btn-main dc-btn-sm" onclick="dcBoard.cpPicture()">🖼️ ' + esc(tr('bb_cp_picture')) + '</button>' +
        '<button type="button" class="dc-btn dc-btn-normal dc-btn-sm" onclick="dcBoard.cpList()">' + esc(tr('bb_cp_list')) + '</button></div>' +
        '<p class="bd-note">' + esc(tr('bb_cp_hint')) + '</p>';
    }
    return h + '</div>';
  }

  /* ── A shared chart's top 10 (Board boost step 9) ──
     { h: headline, d: dates, ty: songs|artists|albums, r: [[name, sub], …] }
     riding as ⟦dc-chart:…⟧. On a post it shows the top 3; a tap opens the
     whole list. */
  var _chartOpen = {};
  function chartOf(p) {
    var c = tails(p && p.body).chart, o = c ? b64d(c) : null;
    if (!o || !Array.isArray(o.r) || !o.r.length) return null;
    return { h: String(o.h || '').slice(0, 80), d: String(o.d || '').slice(0, 60),
      r: o.r.slice(0, 10).map(function (x) { return [String((x && x[0]) || '').slice(0, 80), String((x && x[1]) || '').slice(0, 60)]; }) };
  }
  function chartCardHTML(ch, postId, inForm) {
    if (!ch) return '';
    var all = inForm || !!_chartOpen[postId];
    var rows = all ? ch.r : ch.r.slice(0, 3);
    var h = '<div class="bd-chart"><div class="bd-chart-h"><span>' + esc(ch.h) + '</span><span>' + esc(ch.d) + '</span></div>' +
      '<ol class="bd-chart-list">' + rows.map(function (x, i) {
        return '<li><span class="bd-chart-n">' + (i + 1) + '</span><span class="bd-chart-t"><b>' + esc(x[0]) + '</b>' + (x[1] ? ' <span>' + esc(x[1]) + '</span>' : '') + '</span></li>';
      }).join('') + '</ol>';
    if (inForm) h += '<div class="bd-chart-foot"><button type="button" class="bd-link" onclick="dcBoard.dropChart()">' + esc(tr('sp_share_remove')) + '</button></div>';
    else if (ch.r.length > 3) h += '<div class="bd-chart-foot"><button type="button" class="bd-link" aria-expanded="' + all + '" onclick="dcBoard.chartToggle(\'' + jsId(postId) + '\')">' +
      esc(tr(all ? 'bb_chart_less' : 'bb_chart_all', { n: ch.r.length })) + '</button></div>';
    return h + '</div>';
  }

  /* The welcome (Board boost step 2), now a small box in the side panel:
     shown until it is hidden or the visitor posts for the first time. "Say
     hi" opens the server's Say hi thread (kind 'hello', made by
     functions/board) when it exists, or else starts that post. */
  function welcomeOff() { try { return localStorage.getItem(WELCOME_KEY) === '1'; } catch (e) { return false; } }
  function helloPost() {
    for (var i = 0; i < S.posts.length; i++) if (S.posts[i].kind === 'hello') return S.posts[i];
    return null;
  }
  function helloBoxHTML() {
    var u = user();
    if (!S.loaded || S.error || welcomeOff()) return '';
    if (u && S.posts.some(function (p) { return p.authorUid === u.uid; })) return '';
    return '<section class="bd2-box bd2-hello" role="note">' +
      '<button type="button" class="bd2-x" aria-label="' + esc(tr('bb_welcome_hide')) + '" title="' + esc(tr('bb_welcome_hide')) + '" onclick="dcBoard.hideWelcome()">' + ico('x') + '</button>' +
      '<b class="bd2-box-t"><span aria-hidden="true">👋</span> ' + esc(tr('bb_welcome_title')) + '</b>' +
      '<p class="bd2-box-sub">' + esc(tr('bb_welcome_text')) + '</p>' +
      '<button type="button" class="dc-btn dc-btn-main bd2-box-btn" onclick="dcBoard.sayHi()">' + esc(tr('bb_welcome_hi')) + '</button></section>';
  }

  // The New post window: the form below over a dimmed page. A click on the
  // dimmed part, the × or Escape closes it and keeps what was typed;
  // Cancel throws the draft away.
  function composerModalHTML() {
    return '<div class="bd2-dim" onclick="if(event.target===this)dcBoard.closeCompose()">' +
      '<div class="bd2-dlg" role="dialog" aria-modal="true" aria-labelledby="bdNewHead">' + composerHTML(null) + '</div></div>';
  }

  // The new-post form, or the edit form when `post` is given (the edit form
  // sits in the open post itself). The kind of post is picked from seven
  // cards, each saying what it is for; the starters follow the kind picked.
  function composerHTML(post) {
    var pre = post ? 'bdEdit' : 'bdNew';
    // S.newCat: picked by a starter, a card or by "Post to Board" / "Discuss"
    var cat = post ? post.category : (S.newCat || (S.cat !== 'all' ? S.cat : 'suggestion'));
    var h = '<form class="bd-composer bd2-composer' + (post ? ' bd-composer-edit' : '') + '" onsubmit="dcBoard.submit(event,' + (post ? '\'' + jsId(post.id) + '\'' : 'null') + ')">';
    if (!post) {
      h += '<div class="bd2-dlg-h"><h3 class="bd-composer-title" id="bdNewHead">' + esc(tr('board_new')) + '</h3>' +
        '<button type="button" class="bd2-x" aria-label="' + esc(tr('board_cancel')) + '" title="' + esc(tr('board_cancel')) + '" onclick="dcBoard.closeCompose()">' + ico('x') + '</button></div>';
    }
    h += '<div class="bd2-dlg-b">';
    h += '<div class="bd2-lbl" id="' + pre + 'CatLbl">' + esc(tr('bd2_type_q')) + '</div>';
    h += '<div class="bd-cat-pick bd2-types" role="radiogroup" aria-labelledby="' + pre + 'CatLbl">';
    CATEGORIES.forEach(function (c) {
      h += '<label class="bd-cat-opt bd2-type"><input type="radio" name="' + pre + 'Cat" value="' + c + '"' + (c === cat ? ' checked' : '') +
        (post ? '' : ' onchange="dcBoard.catPick(this.value)"') + '>' +
        '<span><span class="bd-dot bd-cat-' + c + '"></span><b>' + esc(catLabel(c)) + '</b><small>' + esc(tr('bd2_hint_' + c)) + '</small></span></label>';
    });
    h += '</div>';
    h += '<label class="bd2-lbl" for="' + pre + 'Title">' + esc(tr('bd2_title_lbl')) + '</label>';
    h += '<input type="text" id="' + pre + 'Title" data-draft class="bd-input bd2-title-in" maxlength="' + MAX_TITLE + '" placeholder="' + esc(tr('board_title_ph')) + '"' + (post ? ' value="' + esc(post.title) + '"' : ' oninput="dcBoard.titleInput(this)"') + ' required>';
    // Starters (Board boost step 2): while the new post has no title yet, the
    // one-tap openings for the kind of post picked
    if (!post) {
      var st = '';
      STARTERS.forEach(function (s, i) {
        if (s[1] === cat) st += '<button type="button" class="bd-starter" onclick="dcBoard.starter(' + i + ')">' + esc(tr(s[0])) + '</button>';
      });
      if (st) h += '<div class="bd-starters"' + ((_drafts.bdNewTitle || '').trim() ? ' hidden' : '') + '><span class="bd-starters-lbl">' + esc(tr('bb_starters_label')) + '</span>' + st + '</div>';
    }
    h += '<label class="bd2-lbl" for="' + pre + 'Body">' + esc(tr('bd2_details')) + ' <span class="bd2-opt">' + esc(tr('bd2_optional')) + '</span></label>';
    // Room is kept for the attached cards' codes (smart playlist, item, chart)
    var code = post ? smartCode(post.body) : (S.smart && S.smart.code);
    var room = MAX_BODY - (post ? keepTails(post.body).length : newTails().length);
    h += '<textarea id="' + pre + 'Body" data-draft class="bd-input bd-textarea" maxlength="' + room + '" rows="5" placeholder="' + esc(tr('board_body_ph')) + '" oninput="dcBoard.count(this)" onpaste="dcBoard.pasteImg(event,\'' + pre + '\')">' + (post ? esc(smartStrip(post.body)) : '') + '</textarea>';
    if (code) {
      h += '<div class="bd-smart-attach"><span aria-hidden="true">✨</span><span class="bd-smart-attach-txt">' + esc(tr('sp_share_attached', { name: post ? ((typeof spShareRead === 'function' && spShareRead(code)) || {}).name || '' : S.smart.name })) + '</span>' +
        (post ? '' : '<button type="button" class="bd-link" onclick="dcBoard.dropSmart()">' + esc(tr('sp_share_remove')) + '</button>') + '</div>';
    }
    // The item this new post is about ("Discuss on the Board")
    if (!post && S.item) h += itemCardHTML(S.item.d, null, true);
    if (!post && S.chart) h += chartCardHTML(S.chart.d, null, true);
    // Show your chart: pick the chart right here (until one is attached)
    else if (!post && cat === 'showchart') h += cpHTML();
    // Emoji, picture and (new posts) poll in one row
    h += attachHTML(pre, pre + 'Body', post || S.poll ? '' :
      '<button type="button" class="dc-btn dc-btn-normal dc-btn-sm" onclick="dcBoard.pollOn()">' + ico('poll') + '<span>' + esc(tr('bb_poll_add')) + '</span></button>');
    if (!post) h += pollEditorHTML();
    h += '</div>';
    h += '<div class="bd-composer-foot bd2-dlg-f">' + (post ? '' : myAvatar()) + '<span class="bd-note">' + (post ? '' : esc(tr('board_public_note'))) + '</span>' +
      '<span class="bd-count" data-for="' + pre + 'Body"></span>' +
      '<button type="button" class="dc-btn dc-btn-normal" onclick="dcBoard.cancelCompose(' + (post ? 'true' : 'false') + ')">' + esc(tr('board_cancel')) + '</button>' +
      '<button type="submit" class="dc-btn dc-btn-main"' + (S.busy[post ? 'edit:' + post.id : 'create'] ? ' disabled' : '') + '>' + esc(post ? tr('board_save') : tr('board_post')) + '</button></div>';
    h += '</form>';
    return h;
  }

  /* ── Polls (Board boost step 4) ──
     A new post can carry 2–4 choices (poll: { options, closed }). Votes are
     pollVotes: { uid: choice index }, one each, changeable while the poll is
     open; tapping your own choice again takes the vote back. Results show
     once you have voted, when the poll is closed, and always to its author. */
  var MAX_POLL = 4, MAX_POLL_TEXT = 80;
  function pollEditorHTML() {
    // no poll yet: its button sits in the emoji / picture row (composerHTML)
    if (!S.poll) return '';
    var h = '<fieldset class="bd-poll-edit"><legend><span aria-hidden="true">📊</span> ' + esc(tr('bb_poll')) + '</legend>';
    for (var i = 0; i < S.poll.n; i++) {
      h += '<input type="text" id="bdPoll' + i + '" data-draft class="bd-input" maxlength="' + MAX_POLL_TEXT + '"' +
        ' placeholder="' + esc(tr('bb_poll_choice', { n: i + 1 })) + '" aria-label="' + esc(tr('bb_poll_choice', { n: i + 1 })) + '">';
    }
    h += '<div class="bd-poll-edit-foot">' +
      (S.poll.n < MAX_POLL ? '<button type="button" class="bd-link" onclick="dcBoard.pollMore()">+ ' + esc(tr('bb_poll_more')) + '</button>' : '<span></span>') +
      '<button type="button" class="bd-link" onclick="dcBoard.pollOff()">' + esc(tr('bb_poll_remove')) + '</button></div>';
    return h + '</fieldset>';
  }
  // The filled-in choices of the poll in the new-post form
  function readPoll() {
    if (!S.poll) return null;
    var out = [];
    for (var i = 0; i < S.poll.n; i++) {
      var el = document.getElementById('bdPoll' + i);
      var v = (el ? el.value : (_drafts['bdPoll' + i] || '')).trim().slice(0, MAX_POLL_TEXT);
      if (v) out.push(v);
    }
    return out;
  }
  function pollCounts(p) {
    var n = p.poll.options.length, counts = [], total = 0;
    for (var i = 0; i < n; i++) counts.push(0);
    Object.keys(p.pollVotes || {}).forEach(function (k) {
      var v = p.pollVotes[k];
      if (typeof v === 'number' && v >= 0 && v < n) { counts[v]++; total++; }
    });
    return { counts: counts, total: total };
  }
  function pollHTML(p) {
    var u = user(), poll = p.poll, closed = !!poll.closed;
    var mine = u && Object.prototype.hasOwnProperty.call(p.pollVotes, u.uid) ? p.pollVotes[u.uid] : -1;
    var c = pollCounts(p);
    var show = mine >= 0 || closed || !!(u && p.authorUid === u.uid);
    var h = '<div class="bd-poll' + (closed ? ' closed' : '') + (show ? ' shown' : '') + '" role="group" aria-label="' + esc(tr('bb_poll')) + '">';
    poll.options.forEach(function (o, i) {
      var pct = c.total ? Math.round(c.counts[i] / c.total * 100) : 0;
      h += '<button type="button" class="bd-poll-opt' + (i === mine ? ' mine' : '') + '" aria-pressed="' + (i === mine) + '"' +
        (closed ? ' disabled' : '') + ' onclick="dcBoard.pollVote(\'' + jsId(p.id) + '\',' + i + ')">' +
        (show ? '<span class="bd-poll-bar" style="transform:scaleX(' + (pct / 100) + ')" aria-hidden="true"></span>' : '') +
        '<span class="bd-poll-lab"><span class="bd-poll-txt">' + esc(o) + (i === mine ? ' <span aria-hidden="true">✓</span>' : '') + '</span>' +
        (show ? '<span class="bd-poll-pct">' + pct + '%</span>' : '') + '</span></button>';
    });
    h += '<div class="bd-poll-meta"><span>' + esc(tr(c.total === 1 ? 'bb_poll_votes_one' : 'bb_poll_votes_other', { n: c.total })) + ' · ' +
      esc(tr(closed ? 'bb_poll_closed' : !u ? 'bb_poll_signin' : mine >= 0 ? 'bb_poll_change' : 'bb_poll_tap')) + '</span>';
    if (u && p.authorUid === u.uid) {
      h += '<button type="button" class="bd-link" onclick="dcBoard.pollClose(\'' + jsId(p.id) + '\')">' + esc(tr(closed ? 'bb_poll_reopen' : 'bb_poll_close')) + '</button>';
    }
    return h + '</div></div>';
  }
  function votePoll(id, i) {
    var u = user();
    if (!u) { promptSignIn(); return; }
    var p = findPost(id);
    if (!p || !p.poll || p.poll.closed || i < 0 || i >= p.poll.options.length) return;
    var had = Object.prototype.hasOwnProperty.call(p.pollVotes, u.uid) ? p.pollVotes[u.uid] : -1;
    var before = Object.assign({}, p.pollVotes);
    if (had === i) delete p.pollVotes[u.uid]; else p.pollVotes[u.uid] = i;
    render();
    return guard('poll:' + id, function () {
      return db().then(function (d) {
        var upd = {};
        upd['pollVotes.' + u.uid] = had === i ? FV().delete() : i;
        return postRef(d, id).update(upd);
      }).catch(function (err) { p.pollVotes = before; throw err; });
    });
  }

  /* The reactions people used on a post or reply (🔥 😂 🎯 💯). Only the ones
     somebody used show; the smiley button next to them (rxAddHTML) opens the
     four to pick from. `full` is kept for old callers: it shows all four. */
  function reactionsHTML(x, postId, replyId, full) {
    var u = user(), r = x.reactions || {}, h = '';
    RX.forEach(function (e) {
      var list = Array.isArray(r[e[0]]) ? r[e[0]] : [];
      if (!full && !list.length) return;
      var mine = !!(u && list.indexOf(u.uid) >= 0);
      var label = tr('bb_rx_' + e[0]);
      h += '<button type="button" class="bd-rx' + (mine ? ' on' : '') + '" aria-pressed="' + mine + '"' +
        ' title="' + esc(label) + '" aria-label="' + esc(label + (list.length ? ' · ' + list.length : '')) + '"' +
        ' onclick="event.stopPropagation();dcBoard.react(\'' + jsId(postId) + '\',' + (replyId ? '\'' + jsId(replyId) + '\'' : 'null') + ',\'' + e[0] + '\')">' +
        '<span aria-hidden="true">' + e[1] + '</span>' + (list.length ? '<span class="bd-rx-n">' + list.length + '</span>' : '') + '</button>';
    });
    return h ? '<div class="bd-rxs bd-rxs-sm">' + h + '</div>' : '';
  }
  // The smiley that opens the reaction picker (openRxPick)
  function rxAddHTML(postId, replyId) {
    return '<button type="button" class="bd2-rx-add" aria-haspopup="true" title="' + esc(tr('bd2_react')) + '" aria-label="' + esc(tr('bd2_react')) + '"' +
      ' onclick="dcBoard.rxPick(this,\'' + jsId(postId) + '\',' + (replyId ? '\'' + jsId(replyId) + '\'' : 'null') + ')">' + ico('smile') + '</button>';
  }

  // Whether a post has something new for this reader since their last visit
  // (the time is taken when the Board opens, before it is marked seen):
  // someone else's new post, or a new reply on a post they follow
  function isNew(p) {
    var u = user(), me = u && u.uid, seen = S.seenBefore;
    if (!seen || !p) return false;
    if (toMs(p.createdAt) > seen) return p.authorUid !== me;
    return !!(me && follows(p, me) && toMs(p.lastActivity) > seen && p.lastReplyBy && p.lastReplyBy !== me);
  }

  // Planned / In progress / Done as a short three-step line; Declined as a word
  function statusHTML(s) {
    if (s === 'declined') return '<div class="bd-status bd-status-declined bd2-prog bd2-prog-no"><b>' + esc(statusLabel(s)) + '</b></div>';
    var step = { planned: 1, progress: 2, done: 3 }[s];
    if (!step) return '';
    return '<div class="bd-status bd-status-' + s + ' bd2-prog"><span class="bd2-bars" aria-hidden="true">' +
      [1, 2, 3].map(function (i) { return '<span' + (i <= step ? ' class="on"' : '') + '></span>'; }).join('') +
      '</span><b>' + esc(statusLabel(s)) + '</b></div>';
  }

  // Who posted it and when, the category, then the marks on the right
  // (Pinned, New, Solved)
  function whoHTML(p, big) {
    var solved = p.category === 'question' && p.solvedReply;
    return '<div class="bd-meta bd2-who' + (big ? ' bd2-who-big' : '') + '">' +
      (isBot(p) ? '<span class="bd-avatar bd-avatar-dc" aria-hidden="true">d</span>' : avatar(p.authorPhoto, p.authorName)) +
      '<span class="bd-author">' + esc(p.authorName || tr('board_anon')) + '</span>' + (isBot(p) ? '' : badgesHTML(p.authorUid)) +
      '<span class="bd2-when" title="' + esc(new Date(toMs(p.createdAt)).toLocaleString()) + '">' + esc(ago(toMs(p.createdAt))) + '</span>' +
      (p.editedAt ? '<span class="bd2-when">· ' + esc(tr('board_edited')) + '</span>' : '') +
      // a bot post says what it is instead of its category
      (isBot(p) ? '<span class="bd2-cat bd-tag-bot bd-tag-bot-' + esc(p.kind) + '">' + esc(tr('bb_kind_' + p.kind)) + '</span>'
        : '<span class="bd2-cat bd-tag-cat"><span class="bd-dot bd-cat-' + esc(p.category) + '"></span>' + esc(catLabel(p.category)) + '</span>') +
      '<span class="bd2-grow"></span>' +
      (p.pinned ? '<span class="bd2-mark bd2-pin">' + ico('pin') + esc(tr('board_pinned')) + '</span>' : '') +
      (!big && isNew(p) ? '<span class="bd2-new">' + esc(tr('bd2_new')) + '</span>' : '') +
      (solved ? '<span class="bd2-mark bd2-solved">✓ ' + esc(tr('bb_solved')) + '</span>' : '') +
      '</div>';
  }
  // Small tags for what rides along: a smart playlist, the item it's about
  function tagsHTML(p) {
    var it = itemOf(p), t = '';
    if (smartCode(p.body)) t += '<span class="bd2-tag bd-tag-smart">✨ ' + esc(tr('sp_tag')) + '</span>';
    if (it) t += '<span class="bd2-tag bd-tag-item">' + ITEM_ICO[it.k] + ' ' + esc(it.t.length > 40 ? it.t.slice(0, 39) + '…' : it.t) + '</span>';
    return t ? '<div class="bd2-tags">' + t + '</div>' : '';
  }

  /* One row of actions under a post: vote, the reactions used, React,
     replies and pictures (in the list), then on the right the last reply
     (list) or Copy link / Edit / Delete (open post), and Follow. */
  function barHTML(p, big) {
    var u = user();
    var voted = !!(u && p.votes.indexOf(u.uid) >= 0);
    var fol = follows(p, u && u.uid);
    var mine = !!(u && p.authorUid === u.uid);
    var h = '<div class="bd2-bar' + (big ? ' bd-actions' : '') + '">';
    h += '<button type="button" class="bd-vote bd2-vote' + (voted ? ' voted' : '') + '" aria-pressed="' + voted + '" ' +
      'aria-label="' + esc(tr(voted ? 'board_unvote' : 'board_vote')) + '" title="' + esc(tr(u ? (voted ? 'board_unvote' : 'board_vote') : 'board_vote_signin')) + '" ' +
      'onclick="dcBoard.vote(\'' + jsId(p.id) + '\')"' + (S.busy['vote:' + p.id] ? ' disabled' : '') + '>' +
      '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3.2 13.2 10H2.8Z" fill="currentColor"/></svg>' +
      '<span class="bd-vote-n">' + (p.voteCount || 0) + '</span></button>';
    h += reactionsHTML(p, p.id, null, false) + rxAddHTML(p.id, null);
    if (!big) {
      var rt = tr((p.replyCount || 0) === 1 ? 'board_replies_one' : 'board_replies_other', { n: p.replyCount || 0 });
      h += '<button type="button" class="bd2-act" onclick="dcBoard.toggle(\'' + jsId(p.id) + '\')" title="' + esc(rt) + '" aria-label="' + esc(rt) + '">' + ico('reply') + '<span>' + (p.replyCount || 0) + '</span></button>';
      // closed posts say how many pictures they hold; open ones show them
      if (p.images && p.images.length) h += '<span class="bd2-act bd2-act-static" title="' + esc(tr('board_img_count', { n: p.images.length })) + '">' + ico('image') + '<span>' + p.images.length + '</span></span>';
    }
    h += '<span class="bd2-grow"></span>';
    if (!big && (p.replyCount || 0) > 0) h += '<span class="bd2-last">' + esc(tr('bd2_last_reply', { ago: ago(toMs(p.lastActivity)) })) + '</span>';
    if (big) {
      h += '<button type="button" class="bd2-act" onclick="dcBoard.share(\'' + jsId(p.id) + '\')">' + ico('link') + '<span>' + esc(tr('board_copy_link')) + '</span></button>';
      if (mine && !isBot(p) && S.editingId !== p.id) h += '<button type="button" class="bd2-act" onclick="dcBoard.edit(\'' + jsId(p.id) + '\')">' + ico('edit') + '<span>' + esc(tr('board_edit')) + '</span></button>';
      if (mine || S.isAdmin) h += '<button type="button" class="bd2-act bd2-danger" onclick="dcBoard.askDeletePost(\'' + jsId(p.id) + '\')">' + ico('trash') + '<span>' + esc(tr('board_delete')) + '</span></button>';
    }
    h += '<button type="button" class="bd2-bell' + (fol ? ' on' : '') + '" aria-pressed="' + fol + '" title="' + esc(tr(fol ? 'bb_following' : 'bb_follow')) + '" aria-label="' + esc(tr(fol ? 'bb_following' : 'bb_follow')) + '"' +
      ' onclick="dcBoard.follow(\'' + jsId(p.id) + '\')"' + (S.busy['follow:' + p.id] ? ' disabled' : '') + '>' + ico('bell') + '</button>';
    return h + '</div>';
  }

  // A post in the list, as a card
  function postHTML(p) {
    var h = '<li class="bd-post bd2-card' + (p.pinned ? ' pinned' : '') + '" id="bdPost-' + esc(p.id) + '">';
    h += whoHTML(p, false);
    h += '<button type="button" class="bd-post-title bd2-title" onclick="dcBoard.toggle(\'' + jsId(p.id) + '\')">' + esc(titleOf(p)) + '</button>';
    var text = smartStrip(p.body);
    if (isBot(p)) {
      if (p.kind === 'd100' && p.data && p.data.no1) h += '<div class="bd-post-snippet">' + esc(tr('bb_d100_snip', { t: p.data.no1.t, a: p.data.no1.a })) + '</div>';
    } else if (text) h += '<div class="bd-post-snippet">' + esc(text.slice(0, 220)) + '</div>';
    h += tagsHTML(p) + statusHTML(p.status || 'open');
    // a poll can be voted on right in the list; a chart shows its top 3
    if (p.poll) h += pollHTML(p);
    h += chartCardHTML(chartOf(p), p.id, false);
    h += barHTML(p, false);
    return h + '</li>';
  }

  // ── One post on its own page ──
  function backHTML() {
    return '<button type="button" class="bd2-back" onclick="dcBoard.back()">' + ico('back') + esc(tr('bd2_back')) + '</button>';
  }
  function postPageHTML(p) {
    var h = backHTML() + '<div class="bd2-cols"><div class="bd2-feed bd-post open" id="bdPost-' + esc(p.id) + '">';
    h += '<article class="bd2-card bd2-big' + (p.pinned ? ' pinned' : '') + '">' + whoHTML(p, true);
    if (S.editingId === p.id) {
      h += composerHTML(p);
    } else {
      h += '<h3 class="bd-post-title bd2-title">' + esc(titleOf(p)) + '</h3>' + tagsHTML(p);
      if (isBot(p)) h += botBodyHTML(p);
      else {
        var text = smartStrip(p.body);
        h += itemCardHTML(itemOf(p), p.id, false) + (text ? '<div class="bd-post-body">' + richText(text) + '</div>' : '') +
          (p.poll ? pollHTML(p) : '') + imagesHTML(p.images) +
          chartCardHTML(chartOf(p), p.id, false) + (smartCode(p.body) ? smartCard(smartCode(p.body)) : '');
      }
      h += statusHTML(p.status || 'open') + barHTML(p, true);
    }
    h += '</article>' + repliesHTML(p) + '</div>' + postSideHTML(p) + '</div>';
    return h;
  }

  // The replies (best answer first, then oldest or newest first) and the
  // reply box
  function repliesHTML(p) {
    var u = user(), replies = S.replies[p.id];
    var n = replies ? replies.length : (p.replyCount || 0);
    var h = '<div class="bd-replies bd2-replies"><div class="bd2-rhead"><h3 class="bd2-rhead-t">' + esc(tr(n === 1 ? 'board_replies_one' : 'board_replies_other', { n: n })) + '</h3>';
    if (replies && replies.length > 1) {
      h += '<div class="dc-seg bd2-rsort" role="group" aria-label="' + esc(tr('board_sort')) + '">' +
        [['old', 'bd2_oldest'], ['new', 'bd2_newest']].map(function (o) {
          var on = (S.rsort || 'old') === o[0];
          return '<button type="button" class="' + (on ? 'active' : '') + '" aria-pressed="' + on + '" onclick="dcBoard.rsort(\'' + o[0] + '\')">' + esc(tr(o[1])) + '</button>';
        }).join('') + '</div>';
    }
    h += '</div>';
    if (!replies) {
      h += '<div class="bd-note">' + esc(tr('board_loading')) + '</div>';
    } else if (!replies.length) {
      h += '<div class="bd-note">' + esc(tr('board_no_replies')) + '</div>';
    } else {
      // Best answer (Board boost step 6): on a question, the reply its author
      // marked comes first, highlighted. The question's author (or a
      // moderator) can mark or unmark any reply.
      var isQ = p.category === 'question';
      var canMark = isQ && !!(u && (p.authorUid === u.uid || S.isAdmin));
      var best = isQ && p.solvedReply ? p.solvedReply : '';
      var list = S.rsort === 'new' ? replies.slice().reverse() : replies;
      var ordered = best ? list.filter(function (r) { return r.id === best; }).concat(list.filter(function (r) { return r.id !== best; })) : list;
      h += '<ul class="bd-reply-list">' + ordered.map(function (r) {
        var canDel = !!(u && (r.authorUid === u.uid || p.authorUid === u.uid || S.isAdmin));
        var isOp = r.authorUid === p.authorUid;
        var isBest = !!best && r.id === best;
        return '<li class="bd-reply bd2-reply' + (isBest ? ' bd-reply-best' : '') + '">' + avatar(r.authorPhoto, r.authorName) +
          '<div class="bd2-reply-main"><div class="bd-meta">' +
          '<span class="bd-author">' + esc(r.authorName || tr('board_anon')) + '</span>' +
          badgesHTML(r.authorUid) +
          (isOp ? '<span class="bd-op">' + esc(tr('board_op')) + '</span>' : '') +
          '<span title="' + esc(new Date(toMs(r.createdAt)).toLocaleString()) + '">' + esc(ago(toMs(r.createdAt))) + '</span>' +
          (isBest ? '<span class="bd-best-tag">✓ ' + esc(tr('bb_best')) + '</span>' : '') +
          (canDel ? '<button type="button" class="bd-link bd-reply-del" onclick="dcBoard.askDeleteReply(\'' + jsId(p.id) + '\',\'' + jsId(r.id) + '\')" aria-label="' + esc(tr('board_delete_reply')) + '">' + esc(tr('board_delete')) + '</button>' : '') +
          '</div><div class="bd-reply-body">' + richText(r.body || '') + '</div>' + imagesHTML(r.images) +
          // the reactions used, React, then (for the question's author) the best-answer mark
          '<div class="bd-reply-foot">' + reactionsHTML(r, p.id, r.id, false) + rxAddHTML(p.id, r.id) +
          (canMark ? '<button type="button" class="bd-link bd-mark-best" onclick="dcBoard.markBest(\'' + jsId(p.id) + '\',\'' + (isBest ? '' : jsId(r.id)) + '\')">' +
            (isBest ? '' : '✓ ') + esc(tr(isBest ? 'bb_best_unmark' : 'bb_best_mark')) + '</button>' : '') +
          '</div></div></li>';
      }).join('') + '</ul>';
    }
    if (u) {
      h += '<form class="bd-reply-form bd2-rbox" onsubmit="dcBoard.reply(event,\'' + jsId(p.id) + '\')">' + myAvatar() + '<div class="bd2-rbox-main">' +
        '<textarea id="bdReplyInput" data-draft class="bd-input bd-textarea" rows="3" maxlength="' + MAX_REPLY + '" placeholder="' + esc(tr('board_reply_ph')) + '" aria-label="' + esc(tr('board_reply_ph')) + '" oninput="dcBoard.count(this)" onpaste="dcBoard.pasteImg(event,\'bdReply\')"></textarea>' +
        attachHTML('bdReply', 'bdReplyInput') +
        '<div class="bd-composer-foot"><span class="bd-note"></span><span class="bd-count" data-for="bdReplyInput"></span>' +
        '<button type="submit" class="dc-btn dc-btn-main"' + (S.busy['reply:' + p.id] ? ' disabled' : '') + '>' + esc(tr('board_reply_btn')) + '</button></div></div></form>';
    } else {
      h += '<div class="bd-signin bd-signin-sm"><span>' + esc(tr('board_signin_reply')) + '</span>' +
        '<button type="button" class="dc-btn dc-btn-main dc-btn-sm" onclick="dcSignIn()">' + esc(tr('board_signin_btn')) + '</button></div>';
    }
    return h + '</div>';
  }

  // The open post's side panel: where an idea or bug is, who follows it,
  // and the moderator tools
  function postSideHTML(p) {
    var u = user(), status = p.status || 'open';
    var h = '<aside class="bd2-side">';
    // Posted → Planned → In progress → Done (ideas, bugs, and any post a
    // moderator gave a status)
    if (!isBot(p) && (p.category === 'suggestion' || p.category === 'bug' || status !== 'open')) {
      h += '<section class="bd2-box"><h3 class="bd2-box-t">' + esc(tr('bd2_progress')) + '</h3>';
      if (status === 'declined') {
        h += statusHTML('declined');
      } else {
        var at = { open: 0, planned: 1, progress: 2, done: 3 }[status] || 0;
        h += '<ol class="bd2-steps">' + ['open', 'planned', 'progress', 'done'].map(function (s, i) {
          return '<li class="bd2-step bd-status-' + s + (i < at ? ' past' : i === at ? ' now' : '') + '"><span class="bd2-step-dot" aria-hidden="true"></span>' +
            '<span>' + esc(i === 0 ? tr('bd2_posted') : statusLabel(s)) + (i === 0 ? ' <small>' + esc(ago(toMs(p.createdAt))) + '</small>' : '') + '</span></li>';
        }).join('') + '</ol>';
      }
      h += '</section>';
    }
    // Follow (Board boost step 5): replies and status changes reach the
    // Notifications panel. Shown to everyone; signed out, it asks to sign in.
    var nFol = p.followers ? p.followers.length : (p.authorUid ? 1 : 0);
    var fol = follows(p, u && u.uid);
    h += '<section class="bd2-box"><div class="bd2-fol"><span class="bd2-fol-n">' + nFol + '</span><span><b>' +
      esc(tr(nFol === 1 ? 'bd2_followers_one' : 'bd2_followers_other', { n: nFol })) + '</b><small>' + esc(tr('bd2_followers_sub')) + '</small></span></div>' +
      '<button type="button" class="dc-btn ' + (fol ? 'dc-btn-main' : 'dc-btn-normal') + ' bd-follow bd2-box-btn" aria-pressed="' + fol + '" title="' + esc(tr('bb_follow_tip')) + '"' +
      ' onclick="dcBoard.follow(\'' + jsId(p.id) + '\')"' + (S.busy['follow:' + p.id] ? ' disabled' : '') + '>' + ico('bell') + esc(tr(fol ? 'bb_following' : 'bb_follow')) + '</button></section>';
    if (S.isAdmin) h += modBoxHTML(p);
    return h + '</aside>';
  }
  // Moderator tools: status, category, pin, and the extras some posts get
  function modBoxHTML(p) {
    var h = '<section class="bd2-box bd2-mod"><div class="bd2-box-h"><h3 class="bd2-box-t">' + esc(tr('bd2_mod_tools')) + '</h3><span class="bd2-box-sub">' + esc(tr('bd2_mod_only')) + '</span></div>';
    h += '<div class="bd2-mod-grid">';
    h += '<label class="bd-status-pick"><span>' + esc(tr('board_status_label')) + '</span><select class="bd-input bd-select" onchange="dcBoard.setPostStatus(\'' + jsId(p.id) + '\', this.value)">' +
      STATUSES.map(function (s) { return '<option value="' + s + '"' + ((p.status || 'open') === s ? ' selected' : '') + '>' + esc(statusLabel(s)) + '</option>'; }).join('') +
      '</select></label>';
    // Moderators can move a post to the right category (a "suggestion"
    // that is really a question). Authors change theirs through Edit.
    h += '<label class="bd-status-pick"><span>' + esc(tr('board_category_label')) + '</span><select class="bd-input bd-select" onchange="dcBoard.setPostCategory(\'' + jsId(p.id) + '\', this.value)">' +
      CATEGORIES.map(function (c) { return '<option value="' + c + '"' + (p.category === c ? ' selected' : '') + '>' + esc(catLabel(c)) + '</option>'; }).join('') +
      '</select></label></div><div class="bd2-mod-acts">';
    h += '<button type="button" class="dc-btn dc-btn-normal dc-btn-sm" onclick="dcBoard.pin(\'' + jsId(p.id) + '\')">' + ico('pin') + esc(tr(p.pinned ? 'board_unpin' : 'board_pin')) + '</button>';
    // Board boost step 14: a Done suggestion → the two fields that give
    // its changelog entry "💡 Idea from <name> on the Board" (changelog.js)
    if (p.category === 'suggestion' && p.status === 'done' && !isBot(p)) {
      h += '<button type="button" class="dc-btn dc-btn-normal dc-btn-sm" onclick="dcBoard.copyCredit(\'' + jsId(p.id) + '\')" title="' + esc(tr('bb_cl_copy_tip')) + '">💡 ' + esc(tr('bb_cl_copy')) + '</button>';
    }
    // A genre suggestion from the Genre Library (its title starts with
    // 🏷️): one click opens the add-a-genre window with the name filled in
    if ((p.title || '').indexOf('🏷') === 0 && window.dcGenreLib) {
      h += '<button type="button" class="dc-btn dc-btn-main dc-btn-sm" onclick="dcGenreLib.addFromPost(\'' + jsId(p.id) + '\')">🏷️ ' + esc(dcGenreLib.tx('ad_from_post')) + '</button>';
    }
    return h + '</div></section>';
  }

  /* The reaction picker: the four reactions in a small pop-up under the
     smiley. Floats on <body> (like the emoji grid) so a redraw doesn't close
     it; Escape or a click elsewhere does. */
  var _rxPop = null;
  function closeRxPick() {
    if (!_rxPop) return;
    _rxPop.remove(); _rxPop = null;
    document.removeEventListener('mousedown', onRxOutside, true);
    document.removeEventListener('keydown', onRxKey, true);
  }
  function onRxOutside(e) {
    if (_rxPop && !_rxPop.contains(e.target) && !(e.target.closest && e.target.closest('.bd2-rx-add'))) closeRxPick();
  }
  function onRxKey(e) { if (e.key === 'Escape') { e.stopPropagation(); closeRxPick(); } }
  function openRxPick(btn, postId, replyId) {
    var key = postId + '|' + (replyId || '');
    if (_rxPop) { var same = _rxPop.dataset.key === key; closeRxPick(); if (same) return; }
    if (!user()) { promptSignIn(); return; }
    var pop = document.createElement('div');
    pop.className = 'bd2-rx-pop';
    pop.dataset.key = key;
    pop.setAttribute('role', 'dialog');
    pop.setAttribute('aria-label', tr('bd2_react'));
    pop.innerHTML = RX.map(function (e) {
      var label = tr('bb_rx_' + e[0]);
      return '<button type="button" data-k="' + e[0] + '" title="' + esc(label) + '" aria-label="' + esc(label) + '">' + e[1] + '</button>';
    }).join('');
    pop.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-k]'); if (!b) return;
      closeRxPick();
      toggleReaction(postId, replyId, b.dataset.k);
    });
    document.body.appendChild(pop);
    // Under the button, kept on screen; above it when there's no room below
    var r = btn.getBoundingClientRect(), pw = pop.offsetWidth, ph = pop.offsetHeight;
    pop.style.left = Math.max(8, Math.min(r.left, window.innerWidth - pw - 8)) + 'px';
    pop.style.top = Math.max(8, r.bottom + 6 + ph > window.innerHeight ? r.top - ph - 6 : r.bottom + 6) + 'px';
    _rxPop = pop;
    document.addEventListener('mousedown', onRxOutside, true);
    document.addEventListener('keydown', onRxKey, true);
    var first = pop.querySelector('button'); if (first) first.focus({ preventScroll: true });
  }

  // ── Pictures and emoji in the forms ────────────────────────────────────────
  // The row under a textarea: emoji button, add-picture button (a hidden file
  // input inside a <label>, so a real click opens the file chooser), then the
  // pictures waiting to be posted, each with a remove button.
  // extra: more buttons for the row (the new-post form's Add a poll)
  function attachHTML(key, taId, extra) {
    var list = _pending[key] || [];
    var full = list.length >= MAX_IMAGES;
    var h = '<div class="bd-attach">';
    h += '<button type="button" class="dc-btn dc-btn-normal dc-btn-sm bd-emoji-btn" aria-haspopup="true" onclick="dcBoard.emoji(this,\'' + taId + '\')" title="' + esc(tr('board_emoji')) + '">' + ico('smile') + '<span>' + esc(tr('board_emoji')) + '</span></button>';
    h += '<label class="dc-btn dc-btn-normal dc-btn-sm bd-img-btn' + (full ? ' disabled' : '') + '" title="' + esc(tr(full ? 'board_img_full' : 'board_add_image')) + '">' + ico('image') + '<span>' + esc(tr('board_add_image')) + '</span>' +
      '<input type="file" accept="image/*" multiple' + (full ? ' disabled' : '') + ' onchange="dcBoard.addImg(this,\'' + key + '\')"></label>';
    h += extra || '';
    if (S.busy['img:' + key]) h += '<span class="bd-note">' + esc(tr('board_img_working')) + '</span>';
    h += '</div>';
    if (list.length) {
      h += '<div class="bd-thumbs">' + list.map(function (im, i) {
        var src = im.data || _imgCache[im.id] || '';
        return '<span class="bd-thumb"><img ' + (src ? 'src="' + esc(src) + '"' : 'data-bdimg="' + esc(im.id) + '"') + ' alt="">' +
          '<button type="button" class="bd-thumb-x" aria-label="' + esc(tr('board_img_remove')) + '" title="' + esc(tr('board_img_remove')) + '" onclick="dcBoard.removeImg(\'' + key + '\',' + i + ')">×</button></span>';
      }).join('') + '</div>';
    }
    return h;
  }

  // Pictures shown under a post or reply. The size is known up front, so the
  // space is held while the picture loads and nothing jumps.
  function imagesHTML(list) {
    if (!list || !list.length) return '';
    return '<div class="bd-imgs bd-imgs-' + Math.min(list.length, 4) + '">' + list.map(function (im) {
      if (!im || !im.id) return '';
      var src = _imgCache[im.id];
      var ratio = im.w && im.h ? ' style="aspect-ratio:' + (+im.w) + '/' + (+im.h) + '"' : '';
      // One picture: the box is the picture's own shape, at most 560 wide and
      // 360 tall, so a tall picture doesn't sit in a wide empty frame.
      var box = '';
      if (list.length === 1 && im.w && im.h) box = ' style="width:' + Math.round(Math.min(560, +im.w, +im.w * 360 / +im.h)) + 'px"';
      return '<button type="button" class="bd-img"' + box + ' onclick="dcBoard.viewImg(\'' + jsId(im.id) + '\')" aria-label="' + esc(tr('board_img_open')) + '">' +
        '<img ' + (src ? 'src="' + esc(src) + '"' : 'data-bdimg="' + esc(im.id) + '"') + ratio + ' alt="' + esc(tr('board_img_alt')) + '"></button>';
    }).join('') + '</div>';
  }

  // Fills in every picture on screen that isn't downloaded yet.
  var _imgLoading = {};
  function loadImages(root) {
    root.querySelectorAll('img[data-bdimg]').forEach(function (img) {
      // Cleaned like every other id (it also goes into a CSS selector below)
      var id = jsId(img.getAttribute('data-bdimg'));
      if (!id) return;
      if (_imgCache[id]) { img.src = _imgCache[id]; return; }
      if (_imgLoading[id] || _sampleOn) return;
      _imgLoading[id] = true;
      db().then(function (d) { return d.collection('boardImages').doc(id).get(); }).then(function (snap) {
        var data = snap.exists ? (snap.data() || {}).data : '';
        // Only pictures: anything else stored there is never put on the page.
        if (typeof data === 'string' && /^data:image\/(webp|jpeg|png);base64,/.test(data)) {
          _imgCache[id] = data;
          document.querySelectorAll('img[data-bdimg="' + id + '"]').forEach(function (el) { el.src = data; });
        }
      }).catch(function (err) {
        console.warn('[dankcharts] Board picture error:', err);
      }).then(function () { delete _imgLoading[id]; });
    });
  }

  // Shrinks a picture file so it fits one Firestore document: longest side
  // at most IMG_MAX_SIDE, WebP (JPEG where the browser can't make WebP),
  // lowering the quality and then the size until it fits IMG_MAX_CHARS.
  // Animated GIFs keep only their first frame.
  function shrinkImage(file) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        URL.revokeObjectURL(url);
        var side = IMG_MAX_SIDE, q = 0.85;
        var webp = document.createElement('canvas').toDataURL('image/webp').indexOf('data:image/webp') === 0;
        for (var tries = 0; tries < 12; tries++) {
          var k = Math.min(1, side / Math.max(img.naturalWidth, img.naturalHeight));
          var w = Math.max(1, Math.round(img.naturalWidth * k)), h = Math.max(1, Math.round(img.naturalHeight * k));
          var c = document.createElement('canvas');
          c.width = w; c.height = h;
          var x = c.getContext('2d');
          // JPEG has no see-through parts; give it a dark backdrop.
          if (!webp) { x.fillStyle = '#111'; x.fillRect(0, 0, w, h); }
          x.drawImage(img, 0, 0, w, h);
          var data = c.toDataURL(webp ? 'image/webp' : 'image/jpeg', q);
          if (data.length <= IMG_MAX_CHARS) { resolve({ data: data, w: w, h: h }); return; }
          if (q > 0.6) q -= 0.1; else side = Math.round(side * 0.8);
        }
        reject(new Error('too big'));
      };
      img.onerror = function () { URL.revokeObjectURL(url); reject(new Error('not an image')); };
      img.src = url;
    });
  }

  function addFiles(key, files) {
    files = Array.prototype.filter.call(files || [], function (f) { return /^image\//.test(f.type); });
    if (!files.length) return;
    var room = MAX_IMAGES - _pending[key].length;
    if (room <= 0) { toast(tr('board_img_full')); return; }
    if (files.length > room) toast(tr('board_img_full'));
    files = files.slice(0, room);
    S.busy['img:' + key] = true;
    render();
    var chain = Promise.resolve();
    files.forEach(function (f) {
      chain = chain.then(function () {
        return shrinkImage(f).then(function (im) {
          if (_pending[key].length < MAX_IMAGES) _pending[key].push(im);
        }, function () { toast(tr('board_img_bad')); });
      });
    });
    chain.then(function () { delete S.busy['img:' + key]; render(); });
  }

  // The emoji grid floats on <body>, so a redraw of the board (a new post
  // arriving while it's open) doesn't close it. It types into the textarea
  // whose id it was opened for, at the caret.
  var _emojiPop = null;
  function closeEmoji() {
    if (!_emojiPop) return;
    _emojiPop.remove(); _emojiPop = null;
    document.removeEventListener('mousedown', onEmojiOutside, true);
    document.removeEventListener('keydown', onEmojiKey, true);
  }
  function onEmojiOutside(e) {
    if (_emojiPop && !_emojiPop.contains(e.target) && !(e.target.closest && e.target.closest('.bd-emoji-btn'))) closeEmoji();
  }
  function onEmojiKey(e) { if (e.key === 'Escape') { e.stopPropagation(); closeEmoji(); } }
  function openEmoji(btn, taId) {
    if (_emojiPop) { var same = _emojiPop.dataset.for === taId; closeEmoji(); if (same) return; }
    var pop = document.createElement('div');
    pop.className = 'bd-emoji-pop';
    pop.dataset.for = taId;
    pop.setAttribute('role', 'dialog');
    pop.setAttribute('aria-label', tr('board_emoji'));
    pop.innerHTML = EMOJI.map(function (e) { return '<button type="button" class="bd-emoji">' + e + '</button>'; }).join('');
    pop.addEventListener('click', function (e) {
      var b = e.target.closest('.bd-emoji'); if (!b) return;
      var ta = document.getElementById(taId); if (!ta) { closeEmoji(); return; }
      var s = ta.selectionStart != null ? ta.selectionStart : ta.value.length;
      var en = ta.selectionEnd != null ? ta.selectionEnd : s;
      var v = ta.value.slice(0, s) + b.textContent + ta.value.slice(en);
      if (v.length > +ta.getAttribute('maxlength')) return;
      ta.value = v;
      _drafts[taId] = v;
      ta.focus({ preventScroll: true });
      try { ta.setSelectionRange(s + b.textContent.length, s + b.textContent.length); } catch (er) {}
      updateCounters(ta.closest('form') || document);
      // stays open, so several can go in; Escape or a click elsewhere closes it
    });
    document.body.appendChild(pop);
    // Under the button, kept on screen; above it when there's no room below.
    var r = btn.getBoundingClientRect(), pw = pop.offsetWidth, ph = pop.offsetHeight;
    var left = Math.max(8, Math.min(r.left, window.innerWidth - pw - 8));
    var top = r.bottom + 6 + ph > window.innerHeight ? r.top - ph - 6 : r.bottom + 6;
    pop.style.left = left + 'px';
    pop.style.top = Math.max(8, top) + 'px';
    _emojiPop = pop;
    document.addEventListener('mousedown', onEmojiOutside, true);
    document.addEventListener('keydown', onEmojiKey, true);
  }

  // A picture full size, over the page. Escape, a click or the button closes it.
  function viewImage(id) {
    var src = _imgCache[id]; if (!src) return;
    var layer = document.createElement('div');
    layer.className = 'bd-lightbox';
    layer.setAttribute('role', 'dialog');
    layer.setAttribute('aria-modal', 'true');
    layer.setAttribute('aria-label', tr('board_img_alt'));
    layer.innerHTML = '<img src="' + esc(src) + '" alt="' + esc(tr('board_img_alt')) + '">' +
      '<button type="button" class="bd-lightbox-x" aria-label="' + esc(tr('board_img_close')) + '">×</button>';
    var prev = document.activeElement;
    function close() {
      document.removeEventListener('keydown', onKey, true);
      layer.remove();
      if (prev && prev.focus) try { prev.focus({ preventScroll: true }); } catch (e) {}
    }
    // Escape closes; Tab stays on the close button; the page's own keys stay quiet.
    function onKey(e) {
      if (e.key === 'Escape' || e.key === 'Tab') e.preventDefault();
      if (e.key === 'Escape') close();
      e.stopPropagation();
    }
    layer.addEventListener('click', close);
    document.addEventListener('keydown', onKey, true);
    document.body.appendChild(layer);
    layer.querySelector('.bd-lightbox-x').focus();
  }

  // "1200 / 5000" under textareas, shown once the text gets long.
  function updateCounters(root) {
    root.querySelectorAll('.bd-count[data-for]').forEach(function (c) {
      var ta = document.getElementById(c.dataset.for);
      if (!ta) return;
      var max = +ta.getAttribute('maxlength');
      var n = ta.value.length;
      c.textContent = n > max * 0.8 ? n + ' / ' + max : '';
    });
  }

  // ── Little in-site windows ─────────────────────────────────────────────────
  function toast(msg) {
    var el = document.createElement('div');
    el.className = 'bd-toast';
    el.setAttribute('role', 'status');
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(function () { el.classList.add('out'); }, 2600);
    setTimeout(function () { el.remove(); }, 3000);
  }

  function promptSignIn() { toast(tr('board_vote_signin')); }

  // Same look and behaviour as the awards picker's warning window (reuses its
  // classes): Cancel focused first, Escape/backdrop cancel, Tab kept inside.
  // opts (optional, 2026-11-30): { icon: an emoji to show instead of the
  // trash can, for a warning that isn't about deleting (restoring a backup)
  function confirmBox(title, text, okLabel, onOk, opts) {
    var layer = document.createElement('div');
    layer.className = 'bd-confirm-layer';
    var icon = opts && opts.icon
      ? '<span class="dc-confirm-emo">' + esc(opts.icon) + '</span>'
      : '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14H6L5 6"/></svg>';
    layer.innerHTML = '<div class="awards-picker-confirm">' +
      '<div class="dc-modal awards-picker-confirm-box" role="alertdialog" aria-modal="true" aria-labelledby="bdConfirmTitle" aria-describedby="bdConfirmText">' +
      '<div class="awards-picker-confirm-icon" aria-hidden="true">' + icon + '</div>' +
      '<div class="awards-picker-confirm-title" id="bdConfirmTitle">' + esc(title) + '</div>' +
      '<div class="awards-picker-confirm-text" id="bdConfirmText">' + esc(text) + '</div>' +
      '<div class="awards-picker-confirm-actions">' +
      '<button type="button" class="dc-btn dc-btn-normal awards-picker-confirm-cancel">' + esc(tr('board_cancel')) + '</button>' +
      '<button type="button" class="dc-btn dc-btn-plain dc-btn-danger awards-picker-confirm-ok">' + esc(okLabel) + '</button>' +
      '</div></div></div>';
    var prevFocus = document.activeElement;
    function close() {
      document.removeEventListener('keydown', onKey, true);
      layer.remove();
      if (prevFocus && prevFocus.focus) try { prevFocus.focus({ preventScroll: true }); } catch (e) {}
    }
    function onKey(e) {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); return; }
      if (e.key === 'Tab') {
        var btns = layer.querySelectorAll('button');
        var first = btns[0], last = btns[btns.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
      // Keep the page's own shortcuts (1-9 tab keys, arrows) quiet while open.
      e.stopPropagation();
    }
    layer.querySelector('.awards-picker-confirm').addEventListener('click', function (e) { if (e.target === this) close(); });
    layer.querySelector('.awards-picker-confirm-cancel').addEventListener('click', close);
    layer.querySelector('.awards-picker-confirm-ok').addEventListener('click', function () { close(); onOk(); });
    document.addEventListener('keydown', onKey, true);
    document.body.appendChild(layer);
    layer.querySelector('.awards-picker-confirm-cancel').focus();
  }

  // Playlists (app.js) asks with the same window instead of the browser's
  // confirm(), so the site has one kind of warning
  window.dcConfirmBox = confirmBox;

  // ── Open / close a post (and its #t=board/<id> link) ───────────────────────
  function setHash(id) {
    try { history.replaceState(null, '', '#t=board' + (id ? '/' + id : '')); } catch (e) {}
  }
  function openPost(id) {
    // remember where the list was, for Back
    if (!S.openId) S.listY = window.scrollY || 0;
    S.openId = id;
    if (S.editingId && S.editingId !== id) S.editingId = null;
    _drafts['bdReplyInput'] = '';
    _pending.bdReply = [];
    subscribeReplies(id);
    setHash(id);
    closeRxPick();
    render();
    // the post's page starts at the top of the Board
    var root = document.getElementById('boardView');
    if (root && root.getBoundingClientRect().top < 0) window.scrollTo(0, Math.max(0, root.getBoundingClientRect().top + window.scrollY - 70));
  }
  function closePost() {
    S.openId = null; S.editingId = null;
    closeRxPick();
    unsubscribeReplies();
    setHash(null);
  }

  // ── Form reading ───────────────────────────────────────────────────────────
  function readForm(pre) {
    var catEl = document.querySelector('input[name="' + pre + 'Cat"]:checked');
    var title = (document.getElementById(pre + 'Title') || {}).value || '';
    var body = (document.getElementById(pre + 'Body') || {}).value || '';
    return { cat: catEl ? catEl.value : 'suggestion', title: title.trim(), body: body.trim() };
  }
  function clearForm(pre) { delete _drafts[pre + 'Title']; delete _drafts[pre + 'Body']; }
  function clearPollDrafts() { for (var i = 0; i < MAX_POLL; i++) delete _drafts['bdPoll' + i]; }

  // ── Public API (onclick handlers + app.js hooks) ───────────────────────────
  window.dcBoard = {
    // Called by the nav handler in app.js when the Board tab is shown/left.
    show: function (postId) {
      _active = true;
      S.seenBefore = seenAt();   // posts newer than this get a "New" mark
      markSeen();   // the unread count clears while the Board is open (step 7)
      // Back from "Make the picture" without posting it: the post is still open
      if (_resume && user()) { S.composing = true; S.newCat = 'showchart'; }
      // The nav handler has just reset the hash to #t=board; put the post back
      // so the link stays shareable and a second tab click keeps it open.
      if (postId) { S.openId = postId; subscribeReplies(postId); setHash(postId); }
      subscribePosts();
      refreshAdmin().then(render);
      tick();        // let the server post what is due (steps 10–13)
      loadStats();   // badge counts (step 13)
      render();
    },
    hide: function () {
      if (!_active) return;
      _active = false;
      markSeen();   // everything on screen until now has been seen
      if (_unsubPosts) { _unsubPosts(); _unsubPosts = null; }
      unsubscribeReplies();
      S.openId = null; S.editingId = null; S.composing = false; S.smart = null; S.item = null; S.chart = null; S.newCat = null; S.poll = null;
      document.body.classList.remove('bd2-lock');
      closeRxPick();
    },
    // Opens one post from anywhere on the site (a notification about a reply
    // or a status change, notifications.js): goes to the Board tab first if
    // it isn't showing, the same way a #t=board/<id> link does.
    openFromLink: function (id) {
      if (_active) { if (S.openId !== id) openPost(id); return; }
      setHash(id);
      if (typeof dcGoTab === 'function') dcGoTab('board');
    },
    // Redraw with the current data, e.g. after the language changes so the
    // labels and "3 days ago" dates switch over.
    rerender: function () { render(); paintUnread(); },
    // Tests: start the unread listener again (after swapping the database)
    _restartUnread: function () {
      if (_unread.unsub) _unread.unsub();
      _unread.unsub = null; _unread.started = false; startUnread();
    },
    // For tools/guide-shots.mjs only: the guide's pictures show made-up posts
    // and replies, never real people's. Swaps the live list for these until
    // the page reloads. posts: the same fields as a boardPosts doc (times in
    // ms); replies: postId -> [reply].
    _sample: function (posts, replies) {
      _sampleOn = true;
      if (_unsubPosts) { _unsubPosts(); _unsubPosts = null; }
      unsubscribeReplies();
      S.posts = (posts || []).map(normPost); S.replies = replies || {};
      S.loaded = true; S.error = null;
      render();
    },

    /* smartplaylists.js "Share on the Board": goes to the Board with the
       new-post form open, a title and text filled in, and the list's code
       attached (shown as a card, never as text). */
    composeSmart: function (smart, title, body) {
      if (!user()) { toast(tr('board_signin_note')); return; }
      S.smart = smart;
      S.composing = true; S.editingId = null; S.openId = null;
      S.cat = 'all';
      _drafts.bdNewTitle = title || '';
      _drafts.bdNewBody = body || '';
      if (_active) { render(); }
      else if (typeof dcGoTab === 'function') dcGoTab('board');
      setTimeout(function () {
        var c = document.querySelector('#boardView .bd-composer');
        if (c) c.scrollIntoView({ block: 'center', behavior: 'smooth' });
        // The "discussion" category suits a shared list
        var r = document.querySelector('input[name="bdNewCat"][value="discussion"]');
        if (r) r.checked = true;
      }, 350);
    },
    dropSmart: function () { S.smart = null; render(); },

    /* "Discuss on the Board" (step 8): the Board with the new-post form open,
       the item attached as a card and a title filled in. From the song /
       album / artist windows (panel.js), award categories and Dank 100 rows. */
    discuss: function (raw) {
      var it = cleanItem(raw);
      if (!it) return false;
      if (!user()) { toast(tr('board_signin_note')); return false; }
      S.item = { code: b64e(it), about: aboutKey(it), d: it };
      S.composing = true; S.editingId = null; S.openId = null;
      S.cat = 'all';
      S.newCat = it.k === 'award' || it.k === 'd100' ? 'discussion' : 'recs';
      _drafts.bdNewTitle = tr('bb_discuss_title_' + it.k, { t: it.t, a: it.a || '', x: it.x || '' }).slice(0, MAX_TITLE);
      _drafts.bdNewBody = '';
      // Leave any open window first, so the Board is what shows
      document.querySelectorAll('.modal-overlay.open, .dp-overlay.open').forEach(function (o) { o.classList.remove('open'); });
      try { document.body.classList.remove('modal-open'); } catch (e) {}
      if (_active) render();
      else if (typeof dcGoTab === 'function') dcGoTab('board');
      setTimeout(function () {
        var c = document.querySelector('#boardView .bd-composer');
        if (c) c.scrollIntoView({ block: 'center', behavior: 'smooth' });
        var b0 = document.getElementById('bdNewBody'); if (b0) b0.focus({ preventScroll: true });
      }, 350);
      return true;
    },
    dropItem: function () { S.item = null; render(); },

    /* "Post to Board" from a share-picture window (step 9, app.js
       shPostToBoard): a new post in Show your chart with the picture waiting
       in the form, plus a top-10 card when it came from the chart window.
       blob null: just say that posting needs an account. */
    composeShare: function (blob, chart) {
      if (!user() || !blob) { toast(tr('board_signin_note')); return; }
      var resume = _resume; _resume = false;
      S.chart = chart && Array.isArray(chart.r) && chart.r.length ? { code: b64e(chart), d: chart } : null;
      S.composing = true; S.editingId = null; S.openId = null;
      S.cat = 'all'; S.newCat = 'showchart';
      if (resume) {
        // Back from "Make the picture": keep what was typed; an empty title
        // takes the chart's name
        var tEl = document.getElementById('bdNewTitle');
        var typed = tEl ? tEl.value : (_drafts.bdNewTitle || '');
        if (!typed.trim()) {
          _drafts.bdNewTitle = chart ? String(chart.h || '').slice(0, MAX_TITLE) : '';
          // (into the old field too: render() reads drafts back from the page)
          if (tEl) tEl.value = _drafts.bdNewTitle;
        }
      } else {
        S.smart = null; S.item = null;
        _drafts.bdNewTitle = chart ? String(chart.h || '').slice(0, MAX_TITLE) : '';
        _drafts.bdNewBody = '';
        _pending.bdNew = [];
      }
      if (_active) render();
      else if (typeof dcGoTab === 'function') dcGoTab('board');
      // The picture goes through the same shrinking as a picked file
      var file;
      try { file = new File([blob], 'dankcharts.png', { type: blob.type || 'image/png' }); } catch (e) { file = blob; }
      addFiles('bdNew', [file]);
      setTimeout(function () {
        var c = document.querySelector('#boardView .bd-composer');
        if (c) c.scrollIntoView({ block: 'center', behavior: 'smooth' });
      }, 350);
    },
    dropChart: function () { S.chart = null; render(); },
    // The new-post form's category: Show your chart brings up the chart picker
    catPick: function (c) { if (CATEGORIES.indexOf(c) >= 0) { S.newCat = c; render(); } },
    // The chart picker's buttons: type / period / offset
    cp: function (what, v) {
      var c = S.cp || (S.cp = { type: 'songs', period: 'week', offset: 0 });
      if (what === 'type' && CP_TYPES.indexOf(v) >= 0) c.type = v;
      if (what === 'period' && CP_PERIODS.indexOf(v) >= 0) { c.period = v; c.offset = cpFirst(c.type, v); }
      if (what === 'offset') c.offset = Math.max(0, Math.min(CP_BACK[c.period] - 1, parseInt(v, 10) || 0));
      render();
    },
    // Make the picture: off to that chart's share window; the form waits
    cpPicture: function () {
      var c = S.cp; if (!c || typeof dcBoardOpenShare !== 'function') return;
      captureDrafts(document.getElementById('boardView') || document.body);
      _resume = true;
      dcBoardOpenShare(c.period, c.period === 'alltime' ? 0 : c.offset, c.type);
    },
    // Just the top 10, no picture
    cpList: function () {
      var c = S.cp; if (!c) return;
      var rows = cpTop(c.type, c.period, c.offset); if (!rows.length) return;
      var range = c.period === 'alltime' ? tr('bb_cp_alltime') : cpLabel(cpRange(c.period, c.offset));
      var ch = { h: tr('bb_cp_head_' + c.type, { n: rows.length }).slice(0, 80), d: String(range).slice(0, 60), ty: c.type, r: rows };
      S.chart = { code: b64e(ch), d: ch };
      var t0 = document.getElementById('bdNewTitle');
      if (t0 && !t0.value.trim()) { t0.value = ch.h + (ch.d ? ' · ' + ch.d : ''); _drafts.bdNewTitle = t0.value; }
      render();
    },
    chartToggle: function (id) { _chartOpen[id] = !_chartOpen[id]; render(); },
    // How many posts are about this item (for "2 posts about this"); 0 on error
    countAbout: function (raw) {
      var it = cleanItem(raw);
      if (!it) return Promise.resolve(0);
      return db().then(function (d) {
        return d.collection('boardPosts').where('about', '==', aboutKey(it)).limit(20).get();
      }).then(function (snap) { return snap.size || (snap.docs ? snap.docs.length : 0); }).catch(function () { return 0; });
    },
    // The card's Open button: the window for it, if it's in the user's
    // library; the Dank 100 / Awards page for those; else a YouTube search
    openItem: function (postId) {
      var it = itemOf(findPost(postId)); if (!it) return;
      if (it.k === 'award') { if (typeof dcGoTab === 'function') dcGoTab('awards'); return; }
      var hit = libraryPlay(it);
      if (hit) {
        if (hit.k === 'song' && typeof openSongModal === 'function' && typeof songKey === 'function') return openSongModal(songKey(hit.p));
        if (hit.k === 'album' && typeof openAlbumModal === 'function' && typeof albumKeyOf === 'function') return openAlbumModal(albumKeyOf(hit.p));
        if (hit.k === 'artist' && typeof openArtistModal === 'function') return openArtistModal(hit.p.artist);
      }
      if (it.k === 'd100') { if (typeof dcGoTab === 'function') dcGoTab('dank100'); return; }
      toast(tr('bb_item_not_yours'));
    },

    /* The Genre Library's "Suggest on the Board" (genrelib.js, 2026-11-18):
       the Board with the new-post form open as a Suggestion, title and text
       filled in. The title starts with 🏷️, which is how a moderator's view
       knows to offer "Add to genre list" (modBoxHTML). */
    composeGenre: function (title, body) {
      if (!user()) { toast(tr('board_signin_note')); return false; }
      S.smart = null;
      S.composing = true; S.editingId = null; S.openId = null;
      S.cat = 'all';
      _drafts.bdNewTitle = title || '';
      _drafts.bdNewBody = body || '';
      if (_active) { render(); }
      else if (typeof dcGoTab === 'function') dcGoTab('board');
      setTimeout(function () {
        var c = document.querySelector('#boardView .bd-composer');
        if (c) c.scrollIntoView({ block: 'center', behavior: 'smooth' });
        var r = document.querySelector('input[name="bdNewCat"][value="suggestion"]');
        if (r) r.checked = true;
      }, 350);
      return true;
    },
    // Whether the signed-in user is a moderator (checked against boardAdmins)
    checkAdmin: function () { return refreshAdmin().then(function () { return S.isAdmin; }); },
    // A genre suggestion was added to the list: mark its post Done
    markDone: function (id) { if (S.isAdmin && findPost(id)) adminSet(id, { status: 'done' }); },
    postTitle: function (id) { var p = findPost(id); return p ? p.title || '' : ''; },

    setCat: function (c) { S.cat = c; savePrefs(); render(); },
    setStatus: function (s) { S.status = s; savePrefs(); render(); },
    setSort: function (s) { S.sort = s; savePrefs(); render(); },
    setQuery: function (q) {
      S.query = q;
      render();   // render() keeps focus and caret, so typing isn't interrupted
    },
    // A starter fills the empty title and picks its category (step 2)
    starter: function (i) {
      var s = STARTERS[i]; if (!s) return;
      var title = document.getElementById('bdNewTitle');
      if (title && title.value.trim()) return;
      // Into the field itself: render() reads the drafts back from the page
      if (title) title.value = tr(s[0]) + ' ';
      _drafts.bdNewTitle = tr(s[0]) + ' ';
      S.newCat = s[1];
      render();
      var el = document.getElementById('bdNewTitle');
      if (el) { el.focus(); try { el.setSelectionRange(el.value.length, el.value.length); } catch (e) {} }
    },
    // Typing a title hides the starters; clearing it brings them back
    titleInput: function (el) {
      _drafts[el.id] = el.value;
      var st = el.form && el.form.querySelector('.bd-starters');
      if (st) st.hidden = !!el.value.trim();
    },
    hideWelcome: function () { try { localStorage.setItem(WELCOME_KEY, '1'); } catch (e) {} render(); },
    // The welcome card's "Say hi": the Say hi thread, or a new hello post
    sayHi: function () {
      var h = helloPost();
      if (h) { openPost(h.id); return; }
      if (!user()) { toast(tr('board_signin_note')); return; }
      var t0 = document.getElementById('bdNewTitle');
      if (t0) t0.value = tr('bb_hello_title');
      _drafts.bdNewTitle = tr('bb_hello_title');
      S.newCat = 'discussion';
      S.composing = true;
      render();
    },
    // Opens the New post window (it keeps what was typed last time it closed)
    compose: function () {
      if (!user()) { toast(tr('board_signin_note')); return; }
      S.composing = true;
      render();
      var el = document.getElementById('bdNewTitle'); if (el) el.focus({ preventScroll: true });
    },
    // The quick buttons in "Start a post": the window ready for a poll, a
    // picture (the file chooser opens) or a chart
    composeWith: function (kind) {
      if (!user()) { toast(tr('board_signin_note')); return; }
      if (kind === 'poll' && !S.poll) S.poll = { n: 2 };
      if (kind === 'showchart') S.newCat = 'showchart';
      S.composing = true;
      render();
      if (kind === 'image') { var f = document.querySelector('.bd2-dlg .bd-img-btn input'); if (f && !f.disabled) f.click(); }
      var el = document.getElementById(kind === 'poll' ? 'bdPoll0' : 'bdNewTitle');
      if (el && kind !== 'image') el.focus({ preventScroll: true });
    },
    // The × / the dimmed page / Escape: closes the window, keeps the draft
    closeCompose: function () { S.composing = false; closeEmoji(); render(); },
    // Back from a post's page to the list, where it was
    back: function () {
      var y = S.listY;
      closePost(); render();
      window.scrollTo(0, y);
    },
    // Side panel quick filters: posts I follow / my posts ('' = all)
    setMine: function (m) { S.mine = m === 'follow' || m === 'mine' ? m : ''; render(); },
    // Roadmap rows: filter the list to that status (a second tap shows all)
    roadmap: function (s) {
      if (STATUSES.indexOf(s) < 0) return;
      S.status = S.status === s ? 'all' : s; savePrefs(); render();
      var t = document.querySelector('#boardView .bd2-tabs');
      if (t && t.getBoundingClientRect().top < 0) t.scrollIntoView({ block: 'start' });
    },
    rxPick: function (btn, postId, replyId) { openRxPick(btn, postId, replyId); },
    rsort: function (o) { S.rsort = o === 'new' ? 'new' : 'old'; render(); },
    cancelCompose: function (isEdit) {
      if (isEdit) { clearForm('bdEdit'); _pending.bdEdit = []; S.editingId = null; }
      else { clearForm('bdNew'); _pending.bdNew = []; S.composing = false; S.smart = null; S.item = null; S.chart = null; S.newCat = null; S.poll = null; clearPollDrafts(); }
      closeEmoji();
      render();
    },
    submit: function (e, editId) {
      e.preventDefault();
      var pre = editId ? 'bdEdit' : 'bdNew';
      var f = readForm(pre);
      if (f.title.length < MIN_TITLE) { toast(tr('board_err_title')); return; }
      if (f.body.length > MAX_BODY) return;
      if (S.busy['img:' + pre]) return;   // a picture is still being shrunk
      // A poll needs at least two filled-in choices
      S.pollOpts = editId ? null : readPoll();
      if (S.pollOpts && S.pollOpts.length < 2) { toast(tr('bb_poll_need2')); return; }
      closeEmoji();
      if (editId) savePostEdit(editId, f.cat, f.title, f.body);
      else createPost(f.cat, f.title, f.body);
    },
    toggle: function (id) {
      if (S.openId === id) dcBoard.back();
      else openPost(id);
    },
    vote: function (id) { toggleVote(id); },
    follow: function (id) { toggleFollow(id); },
    nextTopic: function (id) { nextTopic(id); },
    // Moderators: copy  board: "<id>", by: "<name>"  for a changelog entry
    copyCredit: function (id) {
      var p = findPost(id); if (!p) return;
      var line = 'board: "' + jsId(p.id) + '", by: ' + JSON.stringify(p.authorName || '');
      var done = function () { toast(tr('bb_cl_copied')); };
      if (navigator.clipboard) navigator.clipboard.writeText(line).then(done, function () { toast(line); });
      else toast(line);
    },
    // The Dank 100 thread's buttons (step 11)
    seeD100: function (week) {
      if (typeof dcGoTab === 'function') dcGoTab('dank100');
      setTimeout(function () { if (window.dcDank100 && dcDank100.pickWeek && week) dcDank100.pickWeek(week); }, 400);
    },
    // Predictions (step 12)
    predict: function (postId) { savePrediction(postId); },
    // Typing in the "something else" box picks that option
    predOther: function () { var r = document.querySelector('input[name="bdPred"][value="other"]'); if (r) r.checked = true; _predSel = 'other'; },
    predSel: function (v) { _predSel = String(v); },
    shelfToggle: function (open) { _stats.open = !!open; render(); },
    joinD100: function () {
      if (window.dcDank100 && dcDank100.openFromPromo) dcDank100.openFromPromo();
      else if (typeof dcGoTab === 'function') dcGoTab('dank100');
    },
    // Best answer (step 6): replyId '' takes the mark off
    markBest: function (postId, replyId) {
      var p = findPost(postId), u = user();
      if (!p || !u || p.category !== 'question' || !(p.authorUid === u.uid || S.isAdmin)) return;
      var r = replyId ? (S.replies[postId] || []).filter(function (x) { return x.id === replyId; })[0] : null;
      if (replyId && !r) return;
      guard('best:' + postId, function () {
        return db().then(function (d) {
          return postRef(d, postId).update({ solvedReply: r ? r.id : '', solvedBy: r ? r.authorUid : '' });
        }).then(function () { if (r) toast(tr('bb_best_done')); });
      });
    },
    // Polls (step 4)
    pollOn: function () { S.poll = { n: 2 }; render(); var el = document.getElementById('bdPoll0'); if (el) el.focus(); },
    pollMore: function () {
      if (!S.poll || S.poll.n >= MAX_POLL) return;
      S.poll.n++; render();
      var el = document.getElementById('bdPoll' + (S.poll.n - 1)); if (el) el.focus();
    },
    pollOff: function () { S.poll = null; clearPollDrafts(); render(); },
    pollVote: function (id, i) { votePoll(id, +i); },
    pollClose: function (id) {
      var p = findPost(id), u = user();
      if (!p || !p.poll || !u || p.authorUid !== u.uid) return;
      guard('pollclose:' + id, function () {
        return db().then(function (d) { return postRef(d, id).update({ poll: { options: p.poll.options, closed: !p.poll.closed } }); });
      });
    },
    react: function (postId, replyId, k) { if (RX.some(function (e) { return e[0] === k; })) toggleReaction(postId, replyId, k); },
    reply: function (e, id) {
      e.preventDefault();
      var ta = document.getElementById('bdReplyInput');
      var body = ta ? ta.value.trim() : '';
      // a reply can be just a picture
      if (!body && !_pending.bdReply.length) return;
      if (S.busy['img:bdReply']) return;
      closeEmoji();
      addReply(id, body);
    },
    edit: function (id) {
      var p = findPost(id);
      S.editingId = id; clearForm('bdEdit');
      // the post's pictures start in the form; taking one out removes it on Save
      _pending.bdEdit = ((p && p.images) || []).map(function (im) { return { id: im.id, w: im.w, h: im.h }; });
      render();
    },
    // Picture + emoji controls (attachHTML)
    addImg: function (input, key) { var f = Array.prototype.slice.call(input.files || []); input.value = ''; addFiles(key, f); },
    pasteImg: function (e, key) {
      var items = (e.clipboardData && e.clipboardData.files) || [];
      if (!items.length) return;   // plain text pastes as usual
      e.preventDefault();
      addFiles(key, items);
    },
    removeImg: function (key, i) { _pending[key].splice(i, 1); render(); },
    emoji: function (btn, taId) { openEmoji(btn, taId); },
    viewImg: function (id) { viewImage(id); },
    pin: function (id) { var p = findPost(id); if (p) adminSet(id, { pinned: !p.pinned }); },
    setPostStatus: function (id, s) { if (STATUSES.indexOf(s) >= 0) adminSet(id, { status: s }); },
    setPostCategory: function (id, c) { if (CATEGORIES.indexOf(c) >= 0) adminSet(id, { category: c }); },
    share: function (id) {
      var url = location.origin + location.pathname + '#t=board/' + id;
      var done = function () { toast(tr('board_link_copied')); };
      // No clipboard access (old browser, insecure origin): show the link instead.
      if (navigator.clipboard) navigator.clipboard.writeText(url).then(done, function () { toast(url); });
      else toast(url);
    },
    askDeletePost: function (id) {
      var p = findPost(id); if (!p) return;
      confirmBox(tr('board_del_post_title'), tr('board_del_post_text', { title: p.title }), tr('board_delete'), function () { deletePost(id); });
    },
    askDeleteReply: function (postId, replyId) {
      confirmBox(tr('board_del_reply_title'), tr('board_del_reply_text'), tr('board_delete'), function () { deleteReply(postId, replyId); });
    },
    count: function (el) { _drafts[el.id] = el.value; updateCounters(el.closest('form') || document); }
  };

  /* ── Unread count on the Board tab (Board boost step 7) ──────────────────
     A count by "Board" (the nav row, the More menus) and a dot on the More
     button, for what happened since this browser last opened the Board:
       • new posts by other people (the server's weekly topic and Dank 100
         thread count too), and
       • new replies by other people on posts the user follows.
     One small live query (the 20 most recently active posts) instead of the
     whole board, started a few seconds after the page loads. The time the
     Board was last seen is kept per browser; the first time it is set to a
     week ago, so a newcomer sees there is life on the Board. */
  var SEEN_KEY = 'dc_board_seen', UNREAD_N = 20;
  var _unread = { posts: [], unsub: null, started: false };
  function seenAt() {
    var v = 0;
    try { v = +localStorage.getItem(SEEN_KEY) || 0; } catch (e) {}
    if (!v) { v = Date.now() - 7 * 86400000; try { localStorage.setItem(SEEN_KEY, String(v)); } catch (e) {} }
    return v;
  }
  function markSeen() {
    try { localStorage.setItem(SEEN_KEY, String(Date.now())); } catch (e) {}
    paintUnread();
  }
  function unreadCount() {
    if (_active) return 0;
    var seen = seenAt(), u = user(), me = u && u.uid, n = 0;
    _unread.posts.forEach(function (p) {
      var created = toMs(p.createdAt), act = toMs(p.lastActivity);
      if (created > seen) { if (p.authorUid !== me) n++; return; }
      if (me && follows(p, me) && act > seen && p.lastReplyBy && p.lastReplyBy !== me) n++;
    });
    return n;
  }
  function paintUnread() {
    var n = unreadCount();
    var label = n > 9 ? '9+' : String(n);
    var tip = n ? tr('bb_unread_tip', { n: n }) : '';
    // The Board button in the period row, and the rows in both More menus
    document.querySelectorAll('#periodNav button[data-period="board"], .tb-more-item[data-go="board"]').forEach(function (b) {
      var c = b.querySelector('.bd-unread');
      if (!n) { if (c) c.remove(); return; }
      if (!c) { c = document.createElement('span'); c.className = 'bd-unread'; b.appendChild(c); }
      // the number on screen; screen readers hear the whole sentence
      c.innerHTML = '<span aria-hidden="true">' + label + '</span><span class="bd-sr">' + esc(tip) + '</span>';
      c.title = tip;
    });
    // A dot on the More button (top bar and phone bar), like the Games dot
    document.querySelectorAll('#topbarNav .tb-more-btn, #bottomTabs .bt-more-btn').forEach(function (b) {
      b.classList.toggle('has-board-dot', n > 0);
    });
  }
  function startUnread() {
    if (_unread.started || _sampleOn) return;
    _unread.started = true;
    db().then(function (d) {
      if (!d) return;
      _unread.unsub = d.collection('boardPosts').orderBy('lastActivity', 'desc').limit(UNREAD_N)
        .onSnapshot(function (snap) {
          _unread.posts = snap.docs.map(function (doc) {
            var x = doc.data({ serverTimestamps: 'estimate' }); x.id = doc.id; return normPost(x);
          });
          paintUnread();
        }, function (err) { console.warn('[dankcharts] Board unread error:', err && err.code); });
    }).catch(function () { _unread.started = false; });
  }

  // Sign in / out changes what every post shows (vote state, reply box,
  // moderator tools), so redraw - and re-check moderator rights - each time.
  function hookAuth() {
    try {
      firebase.auth().onAuthStateChanged(function () {
        // the unread count depends on who is signed in (own posts, follows)
        setTimeout(startUnread, 4000);
        paintUnread();
        if (!_active) return;
        refreshAdmin().then(render);
        render();
      });
    } catch (e) {}
  }
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' || !_active || !S.composing || _emojiPop || _rxPop) return;
    if (document.querySelector('.awards-picker-confirm')) return;   // a warning window is open
    window.dcBoard.closeCompose();
  });
  if (typeof firebase !== 'undefined' && firebase.apps && firebase.apps.length) hookAuth();
  else document.addEventListener('DOMContentLoaded', hookAuth);
})();
