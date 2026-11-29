/* ============================================================================
   Older history for Last.fm users (2026-11-28)
   ----------------------------------------------------------------------------
   A source is one thing: Last.fm, a Sheet or a file. So someone who scrobbles
   from now on but has years of listening in an Apple Music or Spotify export
   had to pick one: the past (the file) or the present (Last.fm). This lets a
   Last.fm user add the file as "older history" on top.

   The rule that keeps plays from counting twice: DAYS.
     On a day Last.fm has any scrobble, Last.fm's plays are used.
     On a day Last.fm has nothing, the file's plays for that day fill it in.
   Days, not single plays, because the two never agree exactly: Apple logs
   when a song started, Last.fm when it was scrobbled, and names differ
   ("feat." spellings…), so play-by-play matching would let doubles through.
   Days also cover gaps: scrobbled in 2012, stopped, Apple 2020–2026, then a
   scrobbler again: every empty stretch gets filled.

   How it joins the charts: older plays carry bf: true. dcMixOlderHistory()
   runs at the start of finalizeLoad() and refreshAfterPoll() in app.js (the
   two places every Last.fm load path ends), takes the bf plays back out and
   adds the ones for uncovered days again, so it is safe to run any number of
   times. Only for the Last.fm source: Sheets users paste old plays into their
   sheet, and a file user's file already is their history.

   Stored on this device only (IndexedDB 'older_history'), like an uploaded
   file. Never sent anywhere; never scrobbled (app.js hides the edit window's
   "Last.fm" chip for these plays).
   ============================================================================ */

const IDB_OLDER_KEY = 'older_history';
let _olderPlays = null;     // play objects with bf: true; [] when there are none
let _olderMeta = null;      // { name, n, first, last } for the Settings line
let _olderMixed = 0;        // how many older plays are in allPlays right now
let _olderLoad = null;      // the one in-flight IndexedDB read

function _olderRowToPlay([title, artist, album, uts]) {
  const ar = artist || '';
  return { title, artist: ar, artists: splitArtists(ar), album: album || '—', date: new Date(uts * 1000), bf: true };
}

// Reads the saved older history once. syncFromLastFm() awaits it before its
// first paint, so the cached charts already show the older days.
function dcLoadOlderHistory() {
  if (_olderPlays) return Promise.resolve();
  if (!_olderLoad) {
    _olderLoad = (async () => {
      try {
        const saved = await loadFromIDB(IDB_OLDER_KEY);
        const rows = saved && Array.isArray(saved.data) ? saved.data : [];
        _olderPlays = rows.map(_olderRowToPlay);
        _olderMeta = rows.length ? saved.meta || null : null;
      } catch (e) { _olderPlays = []; _olderMeta = null; }
    })();
  }
  return _olderLoad;
}

// Local day number of a date, so "a day" means the user's own day
function _olderDay(d) {
  return Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 864e5);
}

// Puts the older plays for uncovered days into allPlays (see the top). Safe
// to run again and again: the previous ones are taken out first.
function dcMixOlderHistory() {
  const on = getDataSource() === 'lastfm' && _olderPlays && _olderPlays.length > 0;
  if (!on && !_olderMixed) return;
  // The bf plays from last time come out (only scanned when some went in)
  const real = _olderMixed ? allPlays.filter(p => !p.bf) : allPlays;
  _olderMixed = 0;
  if (!on) { allPlays = real; return; }
  const covered = new Set();
  let oldestReal = Infinity;
  for (const p of real) {
    covered.add(_olderDay(p.date));
    const t = p.date.getTime();
    if (t < oldestReal) oldestReal = t;
  }
  // Autocorrect rules again each time, so a rule made since the file was
  // added reaches its plays too
  const add = applyAutocorrectRules(_olderPlays.filter(p => !covered.has(_olderDay(p.date))));
  if (!add.length) { allPlays = real; return; }
  _olderMixed = add.length;
  // Fast path: all older than Last.fm's first scrobble, so newest-first order
  // holds by just adding them at the end. Filling a gap in the middle needs
  // a sort (newest first, like every other load path).
  let allOlder = true;
  for (const p of add) { if (p.date.getTime() >= oldestReal) { allOlder = false; break; } }
  const sortDesc = (a, b) => b.date - a.date;
  allPlays = allOlder ? real.concat(add.slice().sort(sortDesc)) : real.concat(add).sort(sortDesc);
}

// Redraw after older history was added or removed, keeping the current view
function _olderRedraw() {
  dcMixOlderHistory();
  if (typeof refreshAfterPoll === 'function' && allPlays.length) refreshAfterPoll();
  else if (typeof finalizeLoad === 'function') finalizeLoad();
}

// Adds files (an Apple ZIP set, a Spotify ZIP, a CSV…) as older history.
// Several uploads build up: a second file is added to the first, repeats skipped.
async function dcAddOlderHistory(files, statusId) {
  files = [...(files || [])];
  if (!files.length) return false;
  const statusEl = document.getElementById(statusId);
  const say = msg => { if (statusEl) statusEl.textContent = msg; };
  say(t('set_file_parsing', { name: files.map(f => f.name).join(', ') }));
  try {
    await dcLoadOlderHistory();
    let plays = [], why = 'set_file_none', kind = '';
    for (const f of files) {
      const r = await _readPlaysFromFile(f);
      if (!r.plays.length) { if (why === 'set_file_none' || files.length === 1) why = r.why; continue; }
      plays = plays.length ? _mergeFilePlays(plays, r.plays).plays : r.plays;
      if (r.kind === 'apple') kind = 'apple';
    }
    if (!plays.length) { say(t(why)); return false; }
    // On top of what's already saved; the same play twice counts once
    const before = (_olderPlays || []).length;
    const merged = _mergeFilePlays(_olderPlays || [], plays.map(p => ({ ...p, bf: true }))).plays;
    merged.sort((a, b) => b.date - a.date);
    const rows = merged.map(p => [p.title, p.artist, rawAlbumOf(p), Math.floor(p.date.getTime() / 1000)]);
    const meta = {
      name: [(_olderMeta && _olderMeta.name) || '', files.map(f => f.name).join(', ')].filter(Boolean).join(' + '),
      n: rows.length,
      first: rows.length ? rows[rows.length - 1][3] : 0,
      last: rows.length ? rows[0][3] : 0,
    };
    await saveToIDB(IDB_OLDER_KEY, { ts: Date.now(), data: rows, meta });
    _olderPlays = rows.map(_olderRowToPlay);
    _olderMeta = meta;
    _olderRedraw();
    const added = merged.length - before;
    say(t('oh_added', { n: added.toLocaleString(), used: _olderMixed.toLocaleString() }));
    setSyncStatus(t('oh_added', { n: added.toLocaleString(), used: _olderMixed.toLocaleString() }), 'ok', { toast: true });
    if (kind === 'apple' && typeof dcAppleImported === 'function') dcAppleImported();
    dcRenderOlderHistory();
    return true;
  } catch (e) {
    say(t('set_error', { msg: e.message }));
    return false;
  }
}

// Asks first in the site's own warning window (window.dcConfirmBox)
function dcRemoveOlderHistory() {
  if (typeof window.dcConfirmBox === 'function') {
    window.dcConfirmBox(t('oh_remove_q'), t('oh_remove_body'), t('oh_remove'), _olderDoRemove);
  } else _olderDoRemove();
}
async function _olderDoRemove() {
  try { await deleteFromIDB(IDB_OLDER_KEY); } catch (e) { }
  _olderPlays = []; _olderMeta = null;
  _olderRedraw();
  dcRenderOlderHistory();
}

// A file user switching to Last.fm can keep the file they had as older history
async function dcOlderFromUploadedFile() {
  const status = document.getElementById('olderStatus');
  try {
    const cached = await loadFromIDB(IDB_FILE_KEY);
    if (!cached || !Array.isArray(cached.data) || !cached.data.length) return;
    await dcLoadOlderHistory();
    const plays = cached.data.map(_olderRowToPlay);
    const before = _olderPlays.length;
    const merged = _mergeFilePlays(_olderPlays, plays).plays.sort((a, b) => b.date - a.date);
    const rows = merged.map(p => [p.title, p.artist, rawAlbumOf(p), Math.floor(p.date.getTime() / 1000)]);
    const meta = { name: [(_olderMeta && _olderMeta.name) || '', t('oh_prev_file')].filter(Boolean).join(' + '),
                   n: rows.length, first: rows[rows.length - 1][3], last: rows[0][3] };
    await saveToIDB(IDB_OLDER_KEY, { ts: Date.now(), data: rows, meta });
    _olderPlays = rows.map(_olderRowToPlay); _olderMeta = meta;
    _olderRedraw();
    if (status) status.textContent = t('oh_added', { n: (merged.length - before).toLocaleString(), used: _olderMixed.toLocaleString() });
    dcRenderOlderHistory();
  } catch (e) { if (status) status.textContent = t('set_error', { msg: e.message }); }
}

// The Settings block under the Last.fm username: what's added + the buttons
async function dcRenderOlderHistory() {
  const box = document.getElementById('olderHistory');
  if (!box) return;
  await dcLoadOlderHistory();
  const has = !!(_olderPlays && _olderPlays.length);
  const line = document.getElementById('olderNow');
  if (line) {
    line.hidden = !has;
    if (has && _olderMeta) {
      const fmt = uts => new Date(uts * 1000).toLocaleDateString(currentLang || undefined, { month: 'short', year: 'numeric' });
      line.textContent = t('oh_now', {
        n: _olderMeta.n.toLocaleString(), from: fmt(_olderMeta.first), to: fmt(_olderMeta.last),
        used: getDataSource() === 'lastfm' ? _olderMixed.toLocaleString() : '0',
      });
    }
  }
  const rm = document.getElementById('olderRemoveBtn');
  if (rm) rm.hidden = !has;
  // "Use the file I uploaded before": only when one is still on this device
  const prev = document.getElementById('olderPrevBtn');
  if (prev) {
    let hasFile = false;
    try { hasFile = !!(await loadFromIDB(IDB_FILE_KEY))?.data?.length; } catch (e) { }
    prev.hidden = !hasFile;
  }
}

(function initOlderHistory() {
  const zone = document.getElementById('olderDrop');
  const input = document.getElementById('olderInput');
  if (zone && input) {
    // A <label> around the input: a tap opens the picker, also on iPhone
    input.addEventListener('change', () => { dcAddOlderHistory(input.files, 'olderStatus'); input.value = ''; });
    zone.addEventListener('dragover', e => { e.preventDefault(); zone.classList.add('dragover'); });
    zone.addEventListener('dragleave', () => zone.classList.remove('dragover'));
    zone.addEventListener('drop', e => {
      e.preventDefault(); zone.classList.remove('dragover');
      dcAddOlderHistory(e.dataTransfer.files, 'olderStatus');
    });
  }
  dcLoadOlderHistory();
})();
