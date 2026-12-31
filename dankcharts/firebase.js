// ── FIREBASE CONFIGURATION ─────────────────────────────────────────────────
// After creating your Firebase project, paste your config here.
// Firebase Console → Project Settings → Your apps → Web app → SDK setup & config
const firebaseConfig = {
  apiKey: "AIzaSyAftPCYx8Ja3z8n-gYAM5iDhJI_NfHwgTY",
  authDomain: "dankcharts.firebaseapp.com",
  projectId: "dankcharts",
  storageBucket: "dankcharts.firebasestorage.app",
  messagingSenderId: "1011392630181",
  appId: "1:1011392630181:web:160d3c8d4125eeec71ac4c",
  measurementId: "G-G5LQYKKD5G"
};

/* Settings that follow the account without the code that changes them having
   to save them itself (2026-11-26). Writing one to localStorage is noticed
   below (_watchAutoSave) and that one setting is sent to the account a moment
   later. They used to be kept on one device only. Small values only: they
   all sit in the one config document. */
const AUTO_SAVE_KEYS = [
  'dc_rec_limit',          // how many rows Records shows (app.js recLimit)
  'dc_gemini_api_key',     // Gemini key for genre lookups (Awards settings box)
  'dc_board_prefs', 'dc_genrelib_prefs', 'dc_sch_prefs',   // Board / Genre Library / Song Chart options
  'dc_pdf_opts',           // printable chart PDF options
  'dc_grid_density',       // chart grid view: large or small tiles
  'dc_ceremony_sound',     // awards ceremony sound on / off
  'dc_daily_compare',      // Daily: compare with yesterday or the same weekday
  'dc_rec_ov_slots',       // Records overview: which record sits in each slot
  'dc_sp_mix',             // smart playlists: the last mix picks
  'dc_edit_dest',          // Edit play: save to Sheet / Last.fm
  'dc_cert_plaque',        // Certifications plaque wall options
  'dc_sxCmp',              // Stats → Compare: the current picks
  'dc_hol_picks',          // holiday card: songs added / taken out by hand (holiday.js HOL_PICKS_KEY)
  // the site language (translations.js setLanguage). The account had 'dc_lang'
  // in SYNC_KEYS, a key nothing writes, so each browser kept its own
  // language: English in one, Spanish in another (fixed 2026-12-02)
  'dankcharts-lang',
  'dc_sf_decnov',          // year-so-far soundtrack: '1' = December–November, '0' = January–November
  // Share-picture designs (template, palette, toggles)
  'dc_igSettings', 'dc_raCardSettings', 'dc_rtCardSettings', 'dc_stCardSettings', 'dc_tpCardSettings', 'dc_crIgSettings',
  // "Already seen" marks, so the same thing doesn't pop up again on every device
  'dc_changelog_seen', 'dc_guide_seen', 'dc_genrelib_badges',
  'dc_ati_hint_off', 'dc_ea_cover_hint_seen', 'dc_player_turn_hint', 'dc_nsmore_off'
];

// localStorage keys that sync across devices (settings only — not cached data or timestamps)
const SYNC_KEYS = [
  'dc_source', 'dc_sheet_id', 'dc_sheet_gid', 'dc_sheet_tab',
  'dc_sheet_write_url', 'dc_lastfm_user', 'dc_lfm_api_key',
  'dc_lfm_api_secret', 'dc_lfm_session_key', 'dc_lfm_session_user',
  'dc_display_name', 'dc_timezone', 'dc_week_start_day', 'dc_cert_config',
  'dc_events_artist_limit', 'dc_theme',
  'dc_autocorrect_rules', 'dc_autocorrect_deleted', 'dc_compilation_albums', 'dc_release_types',
  'dc_joint_albums',   // album owners / joint albums (app.js JOINT_ALBUMS_KEY)
  'dc_album_release_dates',   // album release dates for singles counted toward albums (app.js ALBUM_RD_KEY)
  'dc_release_separation', 'dc_release_autodetect', 'dc_single_rollup',
  'dc_rollup_cfg',   // album counting switches (app.js RU_CFG_KEY, ALBUM-ROLLUP-PLAN)
  'dc_rollup_defaults', 'dc_rollup_before',   // the one-time Billboard switch-over (step 13), once per account
  'dc_deluxe_skip',   // "not deluxes" from Find my deluxes (app.js DX_SKIP_KEY)
  'dc_no_artist_split', 'dc_tm_api_key',
  'dc_apple_wait',   // day the user asked Apple for their export (apple-setup.js)
  'dc_tm_toggles',
  'dc_events_type_filter', 'dc_cal_view', 'dc_events_view_modes',
  'dc_sectionDisplayToggles', 'dc_subChartToggles',
  'dc_chartSizeWeekly', 'dc_chartSizeMonthly', 'dc_chartSizeYearly', 'dc_chartSizeAllTime',
  'dc_chartSizeSongsD', 'dc_chartSizeArtistsD', 'dc_chartSizeAlbumsD',
  'dc_chartSizeSongsW', 'dc_chartSizeSongsM', 'dc_chartSizeSongsY', 'dc_chartSizeSongsAT',
  'dc_chartSizeArtistsW', 'dc_chartSizeArtistsM', 'dc_chartSizeArtistsY', 'dc_chartSizeArtistsAT',
  'dc_chartSizeAlbumsW', 'dc_chartSizeAlbumsM', 'dc_chartSizeAlbumsY', 'dc_chartSizeAlbumsAT',
  'dc_neSizes', 'dc_buSizes',   // New Entries / Bubbling Under list sizes (app.js neSizes / buSizes)
  'dc_chart_anim', 'dc_awards_credit_features', 'dc_awards_hide_plays', 'dc_awards_show_rating', 'dc_awards_samples',
  'dc_awards_hide_decided', 'dc_awards_fav_cats',
  'dc_chart_page_sections',
  'dc_d100_autosend',
  'dc_d100_notify', 'dc_d100_cd_pos', 'dc_d100_promo_off',   // Dank 100: Notify me, where the countdown sits, invite banner closed (dank100.js)
  'dc_sxGamesDot', 'dc_sxGamesNotify',   // Games: the dot in More and the daily notification switches (stats.js)
  'dc_guide_tip_nt',   // Charts Guide: today's tip as a daily notification, '1' / '0' (guide.js TIP_NT_KEY)
  'dc_music_service',   // Spotify / Apple Music / Deezer for the search buttons (app.js _msKey)   // The Dank 100: send my week by itself (dank100.js)
  'dc_col_widths',  // the chart tables' adjusted column widths (app.js, _colw*)
  'dc_player_mini_style',  // shrunk player on big screens: capsule / filled / bar (app.js _ytMiniStyle)
  'dc_player_hint_seen',   // the player's first-visit hint was answered (app.js _ytMaybeHint)
  ...AUTO_SAVE_KEYS
];

/* Saves an AUTO_SAVE_KEYS setting to the account whenever it's written here.
   localStorage.setItem is wrapped once; every other key passes straight
   through. Waits 1.2 s per key so typing in a box (the Gemini key) is one
   write, and sends what's still waiting when the page is hidden or closed.
   Values coming in from the account (_loadAndApplyConfig) aren't sent back. */
let _applyingCloud = false;
const _autoSaveWaiting = new Map();   // key -> timer
function _autoSaveFlush(key) {
  clearTimeout(_autoSaveWaiting.get(key));
  _autoSaveWaiting.delete(key);
  if (!_currentUser || typeof dcSaveConfigKey !== 'function') return;
  let v = null;
  try { v = localStorage.getItem(key); } catch (e) { return; }
  if (v !== null) dcSaveConfigKey(key, v);
}
(function _watchAutoSave() {
  const keys = new Set(AUTO_SAVE_KEYS);
  try {
    const ls = window.localStorage;
    const set = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) {
      set.call(this, k, v);
      if (this !== ls || _applyingCloud || !keys.has(k)) return;
      clearTimeout(_autoSaveWaiting.get(k));
      _autoSaveWaiting.set(k, setTimeout(() => _autoSaveFlush(k), 1200));
    };
  } catch (e) { /* no localStorage (private window): nothing to save anyway */ }
  const flushAll = () => { for (const k of [..._autoSaveWaiting.keys()]) _autoSaveFlush(k); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) flushAll(); });
  window.addEventListener('pagehide', flushAll);
})();

let _auth = null;
let _db   = null;
let _currentUser = null;

/* Firestore, with on-disk offline persistence.
   Every write in this file is fire-and-forget from the UI's point of view, and
   Android Chrome freezes or outright discards a backgrounded tab whenever it
   feels like it. Without a durable queue, a write that had not yet reached the
   network when the user switched apps simply vanished — which is how nominees
   picked on a phone could come back missing. With persistence the write lands
   in IndexedDB the moment it is issued and replays on the next load.

   enablePersistence() has to run before any other call on the instance, so every
   path goes through here and awaits it. Its rejections are expected and
   non-fatal: 'failed-precondition' means another tab already holds the lease and
   'unimplemented' means no IndexedDB at all (private browsing). Either way
   Firestore carries on in memory, exactly as it behaved before.                */
let _dbReady = null;
function _ensureDb() {
  if (_db) return Promise.resolve(_db);
  if (!_dbReady) {
    _dbReady = (async () => {
      const db = firebase.firestore();
      try {
        await db.enablePersistence({ synchronizeTabs: true });
      } catch (err) {
        console.warn('[dankcharts] Offline persistence unavailable:', err && err.code);
      }
      _db = db;
      return db;
    })();
  }
  return _dbReady;
}

function _configRef(uid) {
  return _db.collection('users').doc(uid).collection('data').doc('config');
}

async function _loadAndApplyConfig(uid) {
  try {
    _applyingCloud = true;   // nothing written here is sent back (_watchAutoSave)
    const snap = await _configRef(uid).get();
    if (!snap.exists) return false;
    const data = snap.data();
    let applied = false;
    for (const key of SYNC_KEYS) {
      if (data[key] != null) {
        // Don't let an empty Firestore list overwrite a locally-stored one.
        // The auth callback's dcSaveUserConfig will push the local value up.
        // Both of these are user-authored lists that are expensive to lose.
        if ((key === 'dc_autocorrect_rules' || key === 'dc_compilation_albums') && data[key] === '[]') {
          const local = localStorage.getItem(key);
          if (local && local !== '[]') { applied = true; continue; }
        }
        // Deleted-rule records are merged, not replaced: a deletion made on this
        // device before the cloud copy caught up must not be forgotten (the
        // later of the two times wins per rule).
        if (key === 'dc_autocorrect_deleted') {
          let local = {}, remote = {};
          try { local = JSON.parse(localStorage.getItem(key) || '{}') || {}; } catch {}
          try { remote = JSON.parse(String(data[key])) || {}; } catch {}
          for (const [k, t] of Object.entries(remote)) if (!(local[k] >= t)) local[k] = t;
          localStorage.setItem(key, JSON.stringify(local));
          applied = true;
          continue;
        }
        // Same guard for the release-type map, whose empty form is an object.
        // It is hand-built (and later machine-detected) over a whole library,
        // so an empty remote value must never flatten a populated local one.
        if ((key === 'dc_release_types' || key === 'dc_joint_albums' || key === 'dc_album_release_dates') && data[key] === '{}') {
          const local = localStorage.getItem(key);
          if (local && local !== '{}' && local !== '') { applied = true; continue; }
        }
        localStorage.setItem(key, String(data[key]));
        applied = true;
      }
    }
    return applied;
  } catch (err) {
    console.warn('[dankcharts] Firebase load error:', err);
    return false;
  } finally {
    _applyingCloud = false;
  }
}

async function dcSaveUserConfig() {
  if (!_currentUser) return;
  await _ensureDb();
  const cfg = {};
  for (const key of SYNC_KEYS) {
    const v = localStorage.getItem(key);
    // A cleared key must be explicitly deleted, not omitted — with merge:true, an
    // omitted key just leaves whatever value Firestore already has untouched, so a
    // setting the user reset locally would otherwise persist remotely forever.
    cfg[key] = v !== null ? v : firebase.firestore.FieldValue.delete();
  }
  try {
    await _configRef(_currentUser.uid).set(cfg, { merge: true });
  } catch (err) {
    console.warn('[dankcharts] Firebase save error:', err);
  }
}

async function dcSaveRulesToFirestore(rulesJson) {
  if (!_currentUser) return;
  // Sign-in can finish before the database is set up; wait for it so an
  // early save (e.g. rules loaded from the sheet at start-up) is not lost.
  await _ensureDb();
  try {
    await _configRef(_currentUser.uid).set({ dc_autocorrect_rules: rulesJson }, { merge: true });
  } catch (err) {
    console.warn('[dankcharts] Firebase rules save error:', err);
  }
}

// Targeted save, for the same reason dcSaveRulesToFirestore is one: writing the
// in-memory list directly can't be raced by the auth callback into pushing a
// stale localStorage value back up.
async function dcSaveCompilationsToFirestore(listJson) {
  if (!_currentUser) return;
  // Sign-in can finish before the database is set up; wait for it so an
  // early save (e.g. rules loaded from the sheet at start-up) is not lost.
  await _ensureDb();
  try {
    await _configRef(_currentUser.uid).set({ dc_compilation_albums: listJson }, { merge: true });
  } catch (err) {
    console.warn('[dankcharts] Firebase compilations save error:', err);
  }
}

// Targeted, like the saves above: album owners are set on a single click.
async function dcSaveJointAlbumsToFirestore(mapJson) {
  if (!_currentUser) return;
  await _ensureDb();
  try {
    await _configRef(_currentUser.uid).set({ dc_joint_albums: mapJson }, { merge: true });
  } catch (err) {
    console.warn('[dankcharts] Firebase joint albums save error:', err);
  }
}

// Targeted, like the saves above: a release date is typed on the album page,
// and looked-up dates are written in one batch (app.js _ardSave).
async function dcSaveAlbumReleaseDatesToFirestore(mapJson) {
  if (!_currentUser) return;
  await _ensureDb();
  try {
    await _configRef(_currentUser.uid).set({ dc_album_release_dates: mapJson }, { merge: true });
  } catch (err) {
    console.warn('[dankcharts] Firebase album release dates save error:', err);
  }
}

// Targeted for the same reason as the two above: the release-type map is
// written on a single click and must not be round-tripped through localStorage
// by a racing dcSaveUserConfig().
async function dcSaveReleaseTypesToFirestore(mapJson) {
  if (!_currentUser) return;
  // Sign-in can finish before the database is set up; wait for it so an
  // early save (e.g. rules loaded from the sheet at start-up) is not lost.
  await _ensureDb();
  try {
    await _configRef(_currentUser.uid).set({ dc_release_types: mapJson }, { merge: true });
  } catch (err) {
    console.warn('[dankcharts] Firebase release types save error:', err);
  }
}

// Targeted save of one synced setting, for one-click switches (the My Grammys
// "Count featured artists" switch) — same reasoning as the targeted saves above.
async function dcSaveConfigKey(key, value) {
  if (!_currentUser || !SYNC_KEYS.includes(key)) return;
  await _ensureDb();
  try {
    // null = the setting was removed on this device (a switch turned off), so
    // it's removed from the account too, not left at its old value
    const v = value == null ? firebase.firestore.FieldValue.delete() : value;
    await _configRef(_currentUser.uid).set({ [key]: v }, { merge: true });
  } catch (err) {
    console.warn('[dankcharts] Firebase setting save error:', err);
  }
}

function _eventsCacheRef(uid) {
  return _db.collection('users').doc(uid).collection('data').doc('eventsCache');
}

function _awardsRef(uid, year) {
  return _db.collection('users').doc(uid).collection('data').doc(`awards_${year}`);
}

function _ratingsRef(uid) {
  return _db.collection('users').doc(uid).collection('data').doc('ratings');
}

// Ratings are user-authored critical evaluations (per-song criterion scores,
// per-album criterion scores, and the rubric config). They live in their own
// document rather than in the config blob for the same reason awards and
// playlists do: the config doc is written wholesale by dcSaveUserConfig(), so a
// stale localStorage value could race the in-memory list back over the top of a
// fresh edit. Writing the payload directly can't be raced that way.
async function dcSaveRatings(payload) {
  if (!_currentUser) return;
  await _ensureDb();
  try {
    await _ratingsRef(_currentUser.uid).set(payload);
  } catch (err) {
    console.warn('[dankcharts] Ratings save error:', err);
  }
}

async function dcLoadRatings() {
  if (!_currentUser) return null;
  await _ensureDb();
  try {
    const snap = await _ratingsRef(_currentUser.uid).get();
    return snap.exists ? snap.data() : null;
  } catch (err) {
    console.warn('[dankcharts] Ratings load error:', err);
    return null;
  }
}

// The Charts Guide's progress (guide.js): challenges done, quiz answers,
// lessons opened. Its own document, like ratings, so the config doc's
// wholesale writes can never race it. guide.js merges per entry.
function _guideRef(uid) {
  return _db.collection('users').doc(uid).collection('data').doc('guideProgress');
}
async function dcSaveGuideProgress(payload) {
  if (!_currentUser) return;
  await _ensureDb();
  try {
    await _guideRef(_currentUser.uid).set(payload);
  } catch (err) {
    console.warn('[dankcharts] Guide progress save error:', err);
  }
}
async function dcLoadGuideProgress() {
  if (!_currentUser) return null;
  await _ensureDb();
  try {
    const snap = await _guideRef(_currentUser.uid).get();
    return snap.exists ? snap.data() : null;
  } catch (err) {
    console.warn('[dankcharts] Guide progress load error:', err);
    return null;
  }
}

function _diaryRef(uid) {
  return _db.collection('users').doc(uid).collection('data').doc('diary');
}

// The Daily tab's mood and note per day: { v, days: { 'YYYY-MM-DD': { mood,
// note, ts } } }. Own document, written whole, like ratings above; merged per
// day on sign-in by dcMergeDiary() in daily.js. Covered by the existing
// users/{uid}/data/{doc} rule, so no new rules are needed.
async function dcSaveDiary(payload) {
  if (!_currentUser) return;
  await _ensureDb();
  try {
    await _diaryRef(_currentUser.uid).set(payload);
  } catch (err) {
    console.warn('[dankcharts] Diary save error:', err);
  }
}

async function dcLoadDiary() {
  if (!_currentUser) return null;
  await _ensureDb();
  try {
    const snap = await _diaryRef(_currentUser.uid).get();
    return snap.exists ? snap.data() : null;
  } catch (err) {
    console.warn('[dankcharts] Diary load error:', err);
    return null;
  }
}

function _imgChoicesRef(uid) {
  return _db.collection('users').doc(uid).collection('data').doc('imageChoices');
}

// Pictures picked in the ✎ image picker: { choices: { prefKey: { url, source,
// at } }, resets: { prefKey: at } }. Own document, written whole on each pick,
// for the same reason as ratings above. Merged on sign-in by
// dcMergeImgChoices() in app.js.
async function dcSaveImgChoices(payload) {
  if (!_currentUser) return;
  await _ensureDb();
  try {
    await _imgChoicesRef(_currentUser.uid).set(payload);
  } catch (err) {
    console.warn('[dankcharts] Image choices save error:', err);
  }
}

async function dcLoadImgChoices() {
  if (!_currentUser) return null;
  await _ensureDb();
  try {
    const snap = await _imgChoicesRef(_currentUser.uid).get();
    return snap.exists ? snap.data() : null;
  } catch (err) {
    console.warn('[dankcharts] Image choices load error:', err);
    return null;
  }
}

// The Genre Library's hand-picked genres (2026-11-18): { e: { key: { g, at } },
// r: { key: at } } — see _genreEdits in app.js. Own document, written whole,
// like the image choices above; merged per entry on sign-in by
// dcMergeGenreEdits(). Covered by the users/{uid}/data/{doc} rule.
function _genreEditsRef(uid) {
  return _db.collection('users').doc(uid).collection('data').doc('genreEdits');
}
async function dcSaveGenreEdits(payload) {
  if (!_currentUser) return;
  await _ensureDb();
  try {
    await _genreEditsRef(_currentUser.uid).set(payload);
  } catch (err) {
    console.warn('[dankcharts] Genre edits save error:', err);
  }
}
async function dcLoadGenreEdits() {
  if (!_currentUser) return null;
  await _ensureDb();
  try {
    const snap = await _genreEditsRef(_currentUser.uid).get();
    return snap.exists ? snap.data() : null;
  } catch (err) {
    console.warn('[dankcharts] Genre edits load error:', err);
    return null;
  }
}

// Genres added to the fixed list by the Board moderators, from suggestions
// (genrelib.js). Public to read, so everyone's picker has them without a site
// update; only boardAdmins can write (firestore.rules). One doc per genre:
// { id (lower-case, what gets saved), name (shown), fam, aliases, at, by }.
async function dcLoadGenreExtras() {
  await _ensureDb();
  try {
    const snap = await _db.collection('genreExtras').get();
    return snap.docs.map(d => Object.assign({ doc: d.id }, d.data()));
  } catch (err) {
    console.warn('[dankcharts] Genre extras load error:', err);
    return null;
  }
}
async function dcSaveGenreExtra(docId, data) {
  if (!_currentUser) throw new Error('signed out');
  await _ensureDb();
  await _db.collection('genreExtras').doc(docId).set(Object.assign({}, data, { by: _currentUser.uid, at: Date.now() }));
}
async function dcDeleteGenreExtra(docId) {
  if (!_currentUser) throw new Error('signed out');
  await _ensureDb();
  await _db.collection('genreExtras').doc(docId).delete();
}

function _playlistsRef(uid) {
  return _db.collection('users').doc(uid).collection('data').doc('playlists');
}

async function dcSavePlaylistsToFirestore(playlistsJson, modifiedJson, deletedJson) {
  if (!_currentUser) return;
  await _ensureDb();
  try {
    await _playlistsRef(_currentUser.uid).set({ data: playlistsJson, modified: modifiedJson || '{}', deleted: deletedJson || '{}' });
  } catch (err) {
    console.warn('[dankcharts] Playlists save error:', err);
  }
}

async function dcLoadPlaylistsFromFirestore() {
  if (!_currentUser) return null;
  await _ensureDb();
  try {
    const snap = await _playlistsRef(_currentUser.uid).get();
    if (!snap.exists) return null;
    const d = snap.data();
    return { data: d.data, modified: d.modified, deleted: d.deleted };
  } catch (err) {
    console.warn('[dankcharts] Playlists load error:', err);
    return null;
  }
}

/* ── Smart playlists (smartplaylists.js) ──────────────────────────────────
   One document holding the rules of every smart playlist, as a JSON string
   (like the playlists doc): { lists: { name: rules }, modified: { name: ms },
   deleted: { name: ms } }. The songs themselves live in the normal playlists
   doc, so the player, export and every other playlist feature see them.
   Covered by the existing users/{uid}/data/{doc} rule. */
function _smartPlRef(uid) {
  return _db.collection('users').doc(uid).collection('data').doc('smartPlaylists');
}

async function dcSaveSmartPlaylists(json) {
  if (!_currentUser) return;
  await _ensureDb();
  try {
    await _smartPlRef(_currentUser.uid).set({ data: json });
  } catch (err) {
    console.warn('[dankcharts] Smart playlists save error:', err);
  }
}

async function dcLoadSmartPlaylists() {
  if (!_currentUser) return null;
  await _ensureDb();
  try {
    const snap = await _smartPlRef(_currentUser.uid).get();
    if (!snap.exists) return null;
    return JSON.parse(snap.data().data || 'null');
  } catch (err) {
    console.warn('[dankcharts] Smart playlists load error:', err);
    return null;
  }
}

/* ── Automatic chart playlists (autoplaylists.js) ─────────────────────────
   One document: { day|week|month|year: { on, size, lastDay } }. lastDay is
   the last calendar day ('YYYY-MM-DD') of the newest period a playlist was
   made for. Covered by the existing users/{uid}/data/{doc} rule. */
function _autoPlRef(uid) {
  return _db.collection('users').doc(uid).collection('data').doc('autoPlaylists');
}

async function dcLoadAutoPlaylists() {
  if (!_currentUser) return null;
  await _ensureDb();
  try {
    const snap = await _autoPlRef(_currentUser.uid).get();
    return snap.exists ? snap.data() : {};
  } catch (err) {
    console.warn('[dankcharts] Auto playlists load error:', err);
    return null;
  }
}

// Saves one chart type's settings. Merged, so the other chart types — and a
// lastDay another device just advanced — are left alone.
async function dcSaveAutoPlaylist(period, settings) {
  if (!_currentUser) return false;
  await _ensureDb();
  try {
    await _autoPlRef(_currentUser.uid).set({ [period]: settings }, { merge: true });
    return true;
  } catch (err) {
    console.warn('[dankcharts] Auto playlists save error:', err);
    return false;
  }
}

/* Claims one finished period before its playlist is made, so two devices
   opening at the same time don't both make it. Inside a transaction: only
   moves lastDay forward if this chart type is still on and nobody has
   already made a playlist for a period starting on or after firstDay.
   Returns 'ok', 'taken', 'off' or 'error'. Needs the network on purpose —
   offline it returns 'error' and the run is simply tried again next load. */
async function dcClaimAutoPlaylist(period, firstDay, lastDay) {
  if (!_currentUser) return 'error';
  await _ensureDb();
  const ref = _autoPlRef(_currentUser.uid);
  try {
    return await _db.runTransaction(async tx => {
      const snap = await tx.get(ref);
      const cur = (snap.exists ? snap.data() : {})[period];
      if (!cur || !cur.on) return 'off';
      if (cur.lastDay && cur.lastDay >= firstDay) return 'taken';
      tx.set(ref, { [period]: Object.assign({}, cur, { lastDay }) }, { merge: true });
      return 'ok';
    });
  } catch (err) {
    console.warn('[dankcharts] Auto playlist claim error:', err && err.code);
    return 'error';
  }
}

/* ── Notifications (notifications.js) ─────────────────────────────────────
   One document: { items: [{ id, kind, at, read, p, link }] }, newest first.
   Covered by the existing users/{uid}/data/{doc} rule. */
function _notesRef(uid) {
  return _db.collection('users').doc(uid).collection('data').doc('notifications');
}

async function dcLoadNotifications() {
  if (!_currentUser) return null;
  await _ensureDb();
  try {
    const snap = await _notesRef(_currentUser.uid).get();
    return snap.exists && Array.isArray(snap.data().items) ? snap.data().items : [];
  } catch (err) {
    console.warn('[dankcharts] Notifications load error:', err);
    return null;
  }
}

/* Every change goes through here: `change` gets the cloud's current list and
   returns the new one. In a transaction, so a notification another device
   adds at the same moment isn't lost when this one marks things read.
   Returns the saved list, or null if it couldn't be saved. */
async function dcUpdateNotifications(change) {
  if (!_currentUser) return null;
  await _ensureDb();
  const ref = _notesRef(_currentUser.uid);
  try {
    return await _db.runTransaction(async tx => {
      const snap = await tx.get(ref);
      const cur = snap.exists && Array.isArray(snap.data().items) ? snap.data().items : [];
      const items = change(cur);
      tx.set(ref, { items });
      return items;
    });
  } catch (err) {
    console.warn('[dankcharts] Notifications save error:', err && err.code);
    return null;
  }
}

/* ── Small account documents that merge (2026-11-26) ───────────────────────
   For things kept per account that two devices may change at the same time:
   search history (library-search.js), the Charts Guide's progress (guide.js),
   game scores (stats.js) and Dank 100 send marks (dank100.js). Each one lives
   in users/{uid}/data/<docId> (covered by the existing rule).

   dcMergeUserDoc(docId, merge): in a transaction, `merge` gets the cloud's
   copy ({} when there is none) and returns the merged copy, which is saved
   only if it differs. Returns the merged copy, or null when it couldn't be
   reached (offline, signed out) — the caller keeps its own copy then. Because
   the merge always starts from the cloud's current copy, a device that has
   been open for hours can't overwrite what another device saved meanwhile. */
function _userDocRef(uid, docId) {
  return _db.collection('users').doc(uid).collection('data').doc(docId);
}
async function dcMergeUserDoc(docId, merge) {
  if (!_currentUser) return null;
  await _ensureDb();
  const ref = _userDocRef(_currentUser.uid, docId);
  try {
    return await _db.runTransaction(async tx => {
      const snap = await tx.get(ref);
      const cur = snap.exists ? snap.data() : {};
      const next = merge(JSON.parse(JSON.stringify(cur)));
      if (!next) return cur;
      // Firestore keeps no undefined values; the round trip drops them
      const clean = JSON.parse(JSON.stringify(next));
      if (JSON.stringify(clean) !== JSON.stringify(cur)) tx.set(ref, clean);
      return clean;
    });
  } catch (err) {
    console.warn('[dankcharts] Account sync error (' + docId + '):', err && err.code);
    return null;
  }
}

/* Whose lists are on this browser (2026-11-27). The lists below are kept on
   the device and merged into the signed-in account. On a shared browser that
   would hand one person's search history, game scores and saved comparisons
   to the next person who signs in. So the device remembers which account they
   belong to (dc_lists_owner):
   - no owner yet (made signed out, or from before this): the account that
     signs in takes them, so nothing made signed out is lost;
   - the same account: nothing to do;
   - a different account: they're cleared here first. They're not lost: the
     account they belong to has its own copy and brings it back when it signs
     in again.
   Returns true when it cleared anything; the caller reloads the page so no
   feature keeps the old copy in memory. Signing out keeps them, as before. */
const DEVICE_LIST_KEYS = [
  'dc_lib_search_hist',                  // search bar history (library-search.js)
  'dc_sxGameBest', 'dc_sxGameDaily',     // game best scores, Game of the day result (stats.js)
  'dc_sxCmpSaved', 'dc_sxCmpSavedDel',   // saved comparisons (stats.js)
  'dc_raPicks', 'dc_raPicksAt',          // albums ticked by hand on the ratings card (app.js)
  'dc_guide_progress', 'dc_guide_checks' // Charts Guide progress (guide.js)
];
function _claimDeviceLists(uid) {
  let owner = null;
  try { owner = localStorage.getItem('dc_lists_owner'); } catch (e) { return false; }
  if (owner === uid) return false;
  try { localStorage.setItem('dc_lists_owner', uid); } catch (e) {}
  if (!owner) return false;
  let cleared = false;
  for (const k of DEVICE_LIST_KEYS) {
    try { if (localStorage.getItem(k) !== null) { localStorage.removeItem(k); cleared = true; } } catch (e) {}
  }
  return cleared;
}

/* Coming back to the site (switching back to the tab or app) pulls in what
   other devices changed meanwhile. Before this, most per-account things were
   only read once when the page loaded, so a phone left open in the
   background kept showing old notifications, old guide progress and so on.
   Features add themselves with dcOnAccountReturn(fn); each fn is also run
   right after sign-in. At most once every 20 seconds. */
const _returnHooks = [];
let _returnLast = 0;
function dcOnAccountReturn(fn) { if (typeof fn === 'function') _returnHooks.push(fn); }
function _runReturnHooks(force) {
  if (!_currentUser) return;
  const now = Date.now();
  if (!force && now - _returnLast < 20000) return;
  _returnLast = now;
  for (const fn of _returnHooks) { try { fn(); } catch (e) { console.warn('[dankcharts] Account refresh error:', e); } }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) _runReturnHooks(false); });
window.addEventListener('focus', () => _runReturnHooks(false));

/* ── What the notification watchers have already told (notifications.js) ──
   users/{uid}/data/notifyState:
     { stMonth: 'YYYY-MM',            newest Soundtrack month notified
       certAt: ms,                    newest certification date notified
       board: { since: ms, posts: { postId: { r: ms, s: status } } } }
   Covered by the existing users/{uid}/data/{doc} rule. `change` gets the
   cloud's current state and returns { state, out } — the new state (or null
   for no change) and whatever the caller wants back. In a transaction, so
   two devices open at once never tell the same thing twice.
   Returns `out`, or 'error' (offline / rules: tried again next time). */
function _notifyStateRef(uid) {
  return _db.collection('users').doc(uid).collection('data').doc('notifyState');
}

async function dcUpdateNotifyState(change) {
  if (!_currentUser) return 'error';
  await _ensureDb();
  const ref = _notifyStateRef(_currentUser.uid);
  try {
    return await _db.runTransaction(async tx => {
      const snap = await tx.get(ref);
      const r = change(snap.exists ? snap.data() : {});
      if (r && r.state) tx.set(ref, r.state);
      return r ? r.out : null;
    });
  } catch (err) {
    console.warn('[dankcharts] Notify state error:', err && err.code);
    return 'error';
  }
}

// The Board posts the signed-in user cares about: their own, the ones they
// follow, and the ones they upvoted (Board boost step 5, 2026-11-28). Three
// single-field filters, so no extra index is needed.
//   [{ id, title, status, category, lastActivity, createdAt,
//      mine, follow, voted }]
// follow: they get reply and status messages. A post from before following
// existed (no followers field) is followed by its author only. voted: they
// hear when the idea they backed is Done.
async function dcLoadMyBoardPosts() {
  if (!_currentUser) return null;
  await _ensureDb();
  try {
    const uid = _currentUser.uid, col = _db.collection('boardPosts');
    const snaps = await Promise.all([
      col.where('authorUid', '==', uid).get(),
      col.where('followers', 'array-contains', uid).get(),
      col.where('votes', 'array-contains', uid).get()
    ]);
    const ms = ts => (ts && typeof ts.toMillis === 'function') ? ts.toMillis() : 0;
    const byId = {};
    snaps.forEach(snap => snap.docs.forEach(d => {
      if (byId[d.id]) return;
      const x = d.data();
      const fol = Array.isArray(x.followers) ? x.followers : null;
      byId[d.id] = { id: d.id, title: x.title || '', status: x.status || 'open', category: x.category || '',
                     lastActivity: ms(x.lastActivity), createdAt: ms(x.createdAt),
                     mine: x.authorUid === uid,
                     follow: fol ? fol.indexOf(uid) >= 0 : x.authorUid === uid,
                     voted: Array.isArray(x.votes) && x.votes.indexOf(uid) >= 0 };
    }));
    return Object.keys(byId).map(k => byId[k]);
  } catch (err) {
    console.warn('[dankcharts] Board posts load error:', err && err.code);
    return null;
  }
}

// One post's replies written after `sinceMs`, oldest first: [{ authorUid, authorName, at }]
async function dcLoadBoardRepliesSince(postId, sinceMs) {
  await _ensureDb();
  try {
    const snap = await _db.collection('boardPosts').doc(postId).collection('replies')
      .where('createdAt', '>', firebase.firestore.Timestamp.fromMillis(sinceMs))
      .orderBy('createdAt', 'asc').get();
    return snap.docs.map(d => {
      const x = d.data();
      return { authorUid: x.authorUid, authorName: x.authorName || '',
               at: x.createdAt && x.createdAt.toMillis ? x.createdAt.toMillis() : 0 };
    });
  } catch (err) {
    console.warn('[dankcharts] Board replies load error:', err && err.code);
    return null;
  }
}

// Whether there is a signed-in account at all. Callers use it to tell a failed
// write apart from the ordinary signed-out case, where local-only is the point.
function dcIsSignedIn() { return !!_currentUser; }

// Returns whether the write was accepted, so the Awards tab can tell the user
// when their ballot only exists on this device. With persistence on, an offline
// write resolves straight away and replays later — this only reports a real
// rejection (no auth, rules, quota), not a missing network.
async function dcSaveAwards(year, data) {
  if (!_currentUser) return false;
  await _ensureDb();
  try {
    await _awardsRef(_currentUser.uid, year).set(data);
    return true;
  } catch (err) {
    console.warn('[dankcharts] Awards save error:', err);
    return false;
  }
}

async function dcLoadAwards(year) {
  if (!_currentUser) return null;
  await _ensureDb();
  try {
    const snap = await _awardsRef(_currentUser.uid, year).get();
    return snap.exists ? snap.data() : null;
  } catch (err) {
    console.warn('[dankcharts] Awards load error:', err);
    return null;
  }
}

/* Conflict-checked awards save.
   dcSaveAwards() overwrites the whole year blindly, which is how a phone left
   open with an older ballot wiped nominees picked since on another phone: its
   next click wrote the stale copy over the top. This version reads the cloud
   copy inside a transaction and only writes if nobody has saved since the
   version this device started from (baseSavedAt). Otherwise it hands the newer
   cloud copy back so app.js can merge the two instead of clobbering.

   Returns { status }:
     'ok'         written; `replaced` is the cloud copy it replaced (or null)
     'conflict'   not written; `remote` is the newer cloud copy
     'queued'     offline — written through the persistent queue, unchecked
     'signed-out' nothing to do
     'error'      rejected (rules, quota…)                                   */
async function dcSaveAwardsChecked(year, data, baseSavedAt) {
  if (!_currentUser) return { status: 'signed-out' };
  await _ensureDb();
  const ref = _awardsRef(_currentUser.uid, year);
  try {
    return await _db.runTransaction(async tx => {
      const snap = await tx.get(ref);
      const remote = snap.exists ? snap.data() : null;
      if (remote && (remote.savedAt || 0) > (baseSavedAt || 0)) return { status: 'conflict', remote };
      tx.set(ref, data);
      return { status: 'ok', replaced: remote };
    });
  } catch (err) {
    // Transactions need the network. Offline, fall back to a plain write through
    // the persistent queue so the change still goes up when the phone reconnects.
    // Not awaited: an offline set() only resolves once the server acknowledges it.
    if (err && ['unavailable', 'deadline-exceeded', 'failed-precondition', 'aborted'].includes(err.code)) {
      ref.set(data).catch(e => console.warn('[dankcharts] Awards queued save error:', e));
      return { status: 'queued' };
    }
    console.warn('[dankcharts] Awards checked save error:', err);
    return { status: 'error' };
  }
}

// Every awards year in the cloud, as { year: data }. Used by backups, which need
// all years, not just the ones this session happened to open.
async function dcLoadAllAwards() {
  if (!_currentUser) return {};
  await _ensureDb();
  const out = {};
  try {
    const docId = firebase.firestore.FieldPath.documentId();
    const snap = await _db.collection('users').doc(_currentUser.uid).collection('data')
      .where(docId, '>=', 'awards_').where(docId, '<', 'awards_').get();
    snap.forEach(d => { out[d.id.slice(7)] = d.data(); });
  } catch (err) {
    console.warn('[dankcharts] Awards list error:', err);
  }
  return out;
}

/* ── Backups ────────────────────────────────────────────────────────────────
   Snapshots of the user's own work (settings, awards, ratings) kept in the
   account so a bad overwrite can be undone from Settings → Profile. They live
   under users/{uid}/data/ like everything else, so the existing rule already
   covers them — no Firebase Console change needed.

   Two kinds of document:
     data/backups        the index: a small list of { id, createdAt, reason,
                         kind, device, summary } read to draw the list
     data/backup_<id>    one snapshot; `payload` is a JSON string so odd keys
                         (dots, slashes in song names) can't trip Firestore
   The index keeps the list cheap to open — no need to download every snapshot
   just to show their dates.

   Firestore caps a document at 1 MiB, and a full backup with every awards year
   can go past that. So the payload is cut into pieces: the first rides in
   backup_<id> itself, the rest go in backup_<id>_p1, _p2, … and `parts` on the
   main doc says how many there are in total.                                 */
const BACKUP_KEEP_PER_KIND = 30;   // 30 full backups + 30 single-year awards snapshots
// Characters per piece. A JS char is at most 3 bytes in UTF-8 (a surrogate
// pair is 4 bytes for 2 chars), so 300k chars stays under ~900 KB.
const BACKUP_PART_CHARS = 300000;

function _backupIndexRef(uid) {
  return _db.collection('users').doc(uid).collection('data').doc('backups');
}
function _backupRef(uid, id) {
  return _db.collection('users').doc(uid).collection('data').doc('backup_' + id);
}
function _backupPartRef(uid, id, n) {
  return _db.collection('users').doc(uid).collection('data').doc('backup_' + id + '_p' + n);
}

// Cut a string into pieces of at most BACKUP_PART_CHARS, never between the two
// halves of an emoji (a lone half isn't valid text and Firestore would mangle it).
function _backupSplit(str) {
  const parts = [];
  let i = 0;
  while (i < str.length) {
    let end = Math.min(i + BACKUP_PART_CHARS, str.length);
    const c = str.charCodeAt(end - 1);
    if (end < str.length && c >= 0xD800 && c <= 0xDBFF) end--;
    parts.push(str.slice(i, end));
    i = end;
  }
  return parts.length ? parts : [''];
}

// Remove a backup and all its pieces. Missing pieces are fine.
function _backupDelete(uid, entry) {
  _backupRef(uid, entry.id).delete().catch(() => {});
  for (let n = 1; n < (entry.parts || 1); n++) _backupPartRef(uid, entry.id, n).delete().catch(() => {});
}

// meta: { createdAt, reason, kind: 'full' | 'awards', device, summary }
// Returns the new id, or null (signed out or offline).
async function dcBackupWrite(meta, payloadJson) {
  if (!_currentUser) return null;
  await _ensureDb();
  const uid = _currentUser.uid;
  const id  = meta.createdAt + '_' + Math.random().toString(36).slice(2, 6);
  const pieces = _backupSplit(payloadJson);
  meta = { ...meta, parts: pieces.length };
  try {
    // Extra pieces first, main doc last — so a backup only shows as readable
    // once all of it has landed.
    for (let n = 1; n < pieces.length; n++) {
      await _backupPartRef(uid, id, n).set({ payload: pieces[n] });
    }
    await _backupRef(uid, id).set({ ...meta, payload: pieces[0] });
    // Add to the index and prune in one transaction, so two devices backing
    // up at the same moment can't each drop the other's entry.
    let dropped = [];
    await _db.runTransaction(async tx => {
      const snap = await tx.get(_backupIndexRef(uid));
      const list = (snap.exists && Array.isArray(snap.data().list)) ? snap.data().list : [];
      list.push({ id, ...meta });
      list.sort((a, b) => b.createdAt - a.createdAt);
      const kept = [], seen = {};
      dropped = [];
      for (const e of list) {
        const k = e.kind || 'full';
        seen[k] = (seen[k] || 0) + 1;
        (seen[k] <= BACKUP_KEEP_PER_KIND ? kept : dropped).push(e);
      }
      tx.set(_backupIndexRef(uid), { list: kept });
    });
    for (const d of dropped) _backupDelete(uid, d);
    return id;
  } catch (err) {
    console.warn('[dankcharts] Backup write error:', err);
    return null;
  }
}

async function dcBackupList() {
  if (!_currentUser) return [];
  await _ensureDb();
  try {
    const snap = await _backupIndexRef(_currentUser.uid).get();
    return (snap.exists && Array.isArray(snap.data().list)) ? snap.data().list : [];
  } catch (err) {
    console.warn('[dankcharts] Backup list error:', err);
    return [];
  }
}

// The snapshot's parsed payload, or null.
async function dcBackupRead(id) {
  if (!_currentUser) return null;
  await _ensureDb();
  try {
    const uid  = _currentUser.uid;
    const snap = await _backupRef(uid, id).get();
    if (!snap.exists) return null;
    // Older backups have no `parts` — they're a single piece.
    const main  = snap.data();
    const total = main.parts || 1;
    const rest  = await Promise.all(
      Array.from({ length: total - 1 }, (_, i) => _backupPartRef(uid, id, i + 1).get())
    );
    if (rest.some(s => !s.exists)) throw new Error('backup piece missing');
    return JSON.parse(main.payload + rest.map(s => s.data().payload).join(''));
  } catch (err) {
    console.warn('[dankcharts] Backup read error:', err);
    return null;
  }
}

/* ── Shared soundtracks (2026-12-02) ─────────────────────────────────────────
   "Send it to friends" in the soundtrack slideshow's Share panel: a frozen copy
   of one period's slideshow (the finished numbers and lists the slides are
   drawn from, never the plays themselves) in a public collection, opened with
   ?soundtrack=<id> (sfOpenShared in story.js). The slideshow data is stored
   as one JSON string (`data`): Firestore can't hold arrays inside arrays, and
   the top lists are exactly that. Same rules as the ceremonies: anyone can
   read one by its id, only its owner can write or delete it.               */
function _sharedSoundtrackRef(id) {
  return _db.collection('sharedSoundtracks').doc(id);
}
async function dcShareSoundtrack(id, payload) {
  if (!_currentUser) return null;
  await _ensureDb();
  const shareId = id || _newShareId();
  try {
    await _sharedSoundtrackRef(shareId).set({ ...payload, owner: _currentUser.uid, updatedAt: Date.now() });
    return shareId;
  } catch (err) {
    console.warn('[dankcharts] Soundtrack share error:', err);
    return null;
  }
}
// Public read — works signed out. null = never existed or taken down.
async function dcLoadSharedSoundtrack(id) {
  await _ensureDb();
  try {
    const snap = await _sharedSoundtrackRef(id).get();
    return snap.exists ? snap.data() : null;
  } catch (err) {
    console.warn('[dankcharts] Shared soundtrack load error:', err);
    return null;
  }
}
async function dcUnshareSoundtrack(id) {
  if (!_currentUser || !id) return false;
  await _ensureDb();
  try { await _sharedSoundtrackRef(id).delete(); return true; }
  catch (err) { console.warn('[dankcharts] Soundtrack unshare error:', err); return false; }
}

/* ── Shared ceremonies ──────────────────────────────────────────────────────
   A shared ceremony is a frozen copy of one year's awards, written to a public
   collection so a friend can watch it from a link without an account or any
   music data of their own. It lives outside users/{uid} on purpose: that path
   is private by rule, and loosening it would expose the rest of the account.
   See firestore.rules for who may read and write these.                      */
function _sharedCeremonyRef(id) {
  return _db.collection('sharedCeremonies').doc(id);
}

// Short, unguessable link ids. Firestore's own auto-ids are 20 characters; ten
// from a 62-letter alphabet is still far beyond guessing and reads better in a URL.
function _newShareId() {
  const abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  const bytes = crypto.getRandomValues(new Uint8Array(10));
  return Array.from(bytes, b => abc[b % abc.length]).join('');
}

// Writes the snapshot and returns its id. Passing an existing id refreshes that
// same link, so a link already sent to friends keeps working after an update.
async function dcShareCeremony(id, payload) {
  if (!_currentUser) return null;
  await _ensureDb();
  const shareId = id || _newShareId();
  try {
    await _sharedCeremonyRef(shareId).set({ ...payload, owner: _currentUser.uid, updatedAt: Date.now() });
    return shareId;
  } catch (err) {
    console.warn('[dankcharts] Ceremony share error:', err);
    return null;
  }
}

// Public read — works signed out. Returns null for a link that never existed
// or was taken down.
async function dcLoadSharedCeremony(id) {
  await _ensureDb();
  try {
    const snap = await _sharedCeremonyRef(id).get();
    return snap.exists ? snap.data() : null;
  } catch (err) {
    console.warn('[dankcharts] Shared ceremony load error:', err);
    return null;
  }
}

async function dcUnshareCeremony(id) {
  if (!_currentUser || !id) return false;
  await _ensureDb();
  try {
    await _sharedCeremonyRef(id).delete();
    return true;
  } catch (err) {
    console.warn('[dankcharts] Ceremony unshare error:', err);
    return false;
  }
}

async function dcSaveEventsCache(data) {
  if (!_currentUser) return;
  await _ensureDb();
  try {
    await _eventsCacheRef(_currentUser.uid).set(data);
  } catch (err) {
    console.warn('[dankcharts] Events cache save error:', err);
  }
}

async function dcLoadEventsCache() {
  if (!_currentUser) return null;
  await _ensureDb();
  try {
    const snap = await _eventsCacheRef(_currentUser.uid).get();
    return snap.exists ? snap.data() : null;
  } catch (err) {
    console.warn('[dankcharts] Events cache load error:', err);
    return null;
  }
}

async function dcSignIn() {
  if (!_auth) return;
  try {
    const provider = new firebase.auth.GoogleAuthProvider();
    const result = await _auth.signInWithPopup(provider);
    if (result.additionalUserInfo && result.additionalUserInfo.isNewUser) {
      _sendWelcomeEmail(result.user);
    }
  } catch (err) {
    if (err.code !== 'auth/popup-closed-by-user') {
      console.error('[dankcharts] Sign-in error:', err);
    }
  }
}

// The server sends the mail only to the signed-in account's own address and
// only while the account is new, so it needs the sign-in token
// (security fix 2026-11-27; it used to send to any address it was given).
async function _sendWelcomeEmail(user) {
  try {
    const token = await user.getIdToken();
    await fetch('https://dankcharts-api.onrender.com/send-welcome', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
      body: JSON.stringify({ displayName: user.displayName }),
    });
  } catch (_) {}
}

// Header that proves to our Render server which account is asking. Empty
// when signed out (the server then says "sign in"). Used by the YouTube
// search in app.js. Firebase refreshes the token by itself when it runs out.
async function dcAuthHeader() {
  try {
    if (_currentUser) return { 'Authorization': 'Bearer ' + await _currentUser.getIdToken() };
  } catch (_) {}
  return {};
}

async function dcSignOut() {
  if (!_auth) return;
  await _auth.signOut();
}

function _refreshAuthUI(user) {
  document.querySelectorAll('.dc-signin-btn').forEach(el => {
    el.style.display = user ? 'none' : '';
  });
  document.querySelectorAll('.dc-user-badge').forEach(el => {
    el.style.display = user ? '' : 'none';
  });
  if (user) {
    document.querySelectorAll('.dc-user-avatar').forEach(el => {
      el.src = user.photoURL || '';
      el.style.display = user.photoURL ? '' : 'none';
    });
    document.querySelectorAll('.dc-user-name').forEach(el => {
      el.textContent = user.displayName || user.email || '';
    });
    // Top bar account button: when the account has no profile picture, show
    // the first letter of the name in its place instead of an empty circle.
    document.querySelectorAll('.tb-acct-initial').forEach(el => {
      el.textContent = user.photoURL ? '' : (user.displayName || user.email || '?').trim().charAt(0).toUpperCase();
    });
  }
}

// Expose globally for HTML onclick handlers and app.js
window.dcSignIn                    = dcSignIn;
window.dcSignOut                   = dcSignOut;
window.dcSaveUserConfig            = dcSaveUserConfig;
window.dcSaveRulesToFirestore      = dcSaveRulesToFirestore;
window.dcSaveCompilationsToFirestore = dcSaveCompilationsToFirestore;
window.dcSaveReleaseTypesToFirestore = dcSaveReleaseTypesToFirestore;
window.dcSaveJointAlbumsToFirestore = dcSaveJointAlbumsToFirestore;
window.dcSaveEventsCache           = dcSaveEventsCache;
window.dcLoadEventsCache           = dcLoadEventsCache;
window.dcIsSignedIn                = dcIsSignedIn;
window.dcSaveAwards                = dcSaveAwards;
window.dcLoadAwards                = dcLoadAwards;
window.dcSaveAwardsChecked         = dcSaveAwardsChecked;
window.dcLoadAllAwards             = dcLoadAllAwards;
window.dcBackupWrite               = dcBackupWrite;
window.dcBackupList                = dcBackupList;
window.dcBackupRead                = dcBackupRead;
window.dcShareCeremony             = dcShareCeremony;
window.dcLoadSharedCeremony        = dcLoadSharedCeremony;
window.dcUnshareCeremony           = dcUnshareCeremony;
window.dcSaveRatings               = dcSaveRatings;
window.dcLoadRatings               = dcLoadRatings;
window.dcSaveGuideProgress         = dcSaveGuideProgress;
window.dcLoadGuideProgress         = dcLoadGuideProgress;
window.dcSaveDiary                 = dcSaveDiary;
window.dcLoadDiary                 = dcLoadDiary;
window.dcSaveImgChoices            = dcSaveImgChoices;
window.dcLoadImgChoices            = dcLoadImgChoices;
window.dcSaveGenreEdits            = dcSaveGenreEdits;
window.dcLoadGenreEdits            = dcLoadGenreEdits;
window.dcLoadGenreExtras           = dcLoadGenreExtras;
window.dcSaveGenreExtra            = dcSaveGenreExtra;
window.dcDeleteGenreExtra          = dcDeleteGenreExtra;
window.dcSavePlaylistsToFirestore  = dcSavePlaylistsToFirestore;
window.dcLoadPlaylistsFromFirestore = dcLoadPlaylistsFromFirestore;
window.dcSaveSmartPlaylists       = dcSaveSmartPlaylists;
window.dcLoadSmartPlaylists       = dcLoadSmartPlaylists;
window.dcLoadAutoPlaylists         = dcLoadAutoPlaylists;
window.dcSaveAutoPlaylist          = dcSaveAutoPlaylist;
window.dcClaimAutoPlaylist         = dcClaimAutoPlaylist;
window.dcLoadNotifications         = dcLoadNotifications;
window.dcUpdateNotifications       = dcUpdateNotifications;
window.dcUpdateNotifyState         = dcUpdateNotifyState;
window.dcMergeUserDoc              = dcMergeUserDoc;
window.dcOnAccountReturn           = dcOnAccountReturn;
window.dcLoadMyBoardPosts          = dcLoadMyBoardPosts;
window.dcLoadBoardRepliesSince     = dcLoadBoardRepliesSince;

// ── INIT ────────────────────────────────────────────────────────────────────
firebase.initializeApp(firebaseConfig);
_auth = firebase.auth();

_auth.onAuthStateChanged(async (user) => {
  _currentUser = user;
  _refreshAuthUI(user);
  // Smart playlists show only when signed in (smartplaylists.js)
  if (typeof spOnAuth === 'function') spOnAuth(user);

  if (!user) return;

  // Someone else's lists on this browser are cleared first (see
  // _claimDeviceLists); the page then starts again clean for this account
  if (_claimDeviceLists(user.uid)) { location.reload(); return; }

  await _ensureDb();

  const applied = await _loadAndApplyConfig(user.uid);
  if (applied && typeof dcResetRulesCache === 'function') dcResetRulesCache();
  if (applied && typeof dcResetCompilationsCache === 'function') dcResetCompilationsCache();
  if (applied && typeof dcResetReleaseTypesCache === 'function') dcResetReleaseTypesCache();
  if (applied && typeof dcResetJointAlbumsCache === 'function') dcResetJointAlbumsCache();
  if (applied && typeof dcResetAlbumReleaseDatesCache === 'function') dcResetAlbumReleaseDatesCache();
  if (applied && typeof dcApplyDisplayToggles === 'function') dcApplyDisplayToggles();
  if (applied && typeof dcApplyAllSettings    === 'function') dcApplyAllSettings();
  // The account's language: switch this browser over when it differs
  // (it is only written when a language is picked, so the last pick wins)
  try {
    const lang = localStorage.getItem('dankcharts-lang');
    if (lang && typeof currentLang !== 'undefined' && lang !== currentLang && typeof setLanguage === 'function') setLanguage(lang);
  } catch (e) {}

  // Sync playlists from Firestore and merge with any locally-saved playlists
  const remotePlaylistData = await dcLoadPlaylistsFromFirestore();
  if (remotePlaylistData && typeof _ytMergePlaylists === 'function') _ytMergePlaylists(remotePlaylistData);
  // Smart playlists' rules, merged the same way; then every smart list is
  // re-run, so one made on another device fills in here too
  const remoteSmart = await dcLoadSmartPlaylists();
  if (typeof spMerge === 'function') spMerge(remoteSmart);
  // Automatic chart playlists: the data may have loaded before sign-in
  // finished, in which case the run after the load found nobody signed in.
  // After the playlist merge, so a new playlist lands on the merged list.
  if (typeof apRun === 'function') apRun();

  // Merge cloud ratings with anything rated locally while signed out. dcMergeRatings
  // resolves per-entry by last-edited timestamp, so neither side clobbers the other.
  const remoteRatings = await dcLoadRatings();
  if (typeof dcMergeRatings === 'function') dcMergeRatings(remoteRatings);

  // The Daily tab's moods and notes, merged per day the same way.
  const remoteDiary = await dcLoadDiary();
  if (typeof dcMergeDiary === 'function') dcMergeDiary(remoteDiary);

  // Same per-entry merge for pictures picked in the image picker.
  const remoteImgChoices = await dcLoadImgChoices();
  if (typeof dcMergeImgChoices === 'function') dcMergeImgChoices(remoteImgChoices);

  // The Genre Library's hand-picked genres, merged per entry the same way
  const remoteGenreEdits = await dcLoadGenreEdits();
  if (typeof dcMergeGenreEdits === 'function') dcMergeGenreEdits(remoteGenreEdits);

  // The Charts Guide's progress, merged per challenge / answer (guide.js)
  const remoteGuide = await dcLoadGuideProgress();
  if (typeof dcMergeGuideProgress === 'function') dcMergeGuideProgress(remoteGuide);

  // Search history, game scores, Dank 100 send marks, notifications: each
  // feature's own refresh (dcOnAccountReturn), run now and again whenever
  // the site comes back on screen. Not awaited: none of them holds up the charts.
  _runReturnHooks(true);

  const hasLocalConfig = SYNC_KEYS.some(k => localStorage.getItem(k) !== null);
  if (!hasLocalConfig && !applied) return; // truly fresh user with no data anywhere

  // Always push local config to Firestore — handles both first-time migration
  // and new SYNC_KEYS (like dc_autocorrect_rules) not yet in the Firestore document.
  await dcSaveUserConfig();

  // Awards opened before sign-in finished were loaded from this device's copy
  // only — catch them up with the cloud now, then take the daily backup if due.
  // Not awaited: neither should hold up the first chart render.
  if (!window.dcCeremonyViewer && typeof dcAfterSignInSync === 'function') dcAfterSignInSync();

  // Refresh any UI that depends on the just-loaded settings
  if (typeof updateMastheadDynamic === 'function') updateMastheadDynamic();
  if (typeof updateLfmAuthStatus   === 'function') updateLfmAuthStatus();
  if (typeof updateScrobbleBtn     === 'function') updateScrobbleBtn();
  if (typeof dcAppleRefreshWait    === 'function') dcAppleRefreshWait(); // Apple reminder card

  // If the landing screen is visible and config is now complete, go to main app.
  // Otherwise, re-sync in place so any "no config" banner from page-load clears.
  const landing = document.getElementById('landingScreen');
  const mainApp = document.getElementById('mainApp');
  if (landing && landing.style.display !== 'none') {
    if (typeof needsOnboarding === 'function' && !needsOnboarding()) {
      landing.style.display = 'none';
      if (mainApp) mainApp.style.display = 'block';
      // Signing in can complete setup directly from the landing screen, which
      // skips both startFromLanding() and skipLanding(). Without this call a
      // Google user restoring their config on a new device would go straight
      // to a Weekly chart and never be shown the Charts Guide.
      if (typeof dcMaybeShowWelcomeGate === 'function') dcMaybeShowWelcomeGate();
      if (typeof syncNow === 'function') syncNow();
    }
  } else if (!window.dcCeremonyViewer) {
    // A shared-ceremony link never boots the viewer's own charts behind the
    // overlay — they only asked to watch someone else's ceremony.
    if (typeof syncNow === 'function') syncNow();
  }
});
