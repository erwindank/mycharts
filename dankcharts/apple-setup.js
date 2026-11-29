/* ============================================================================
   Apple Music setup path (2026-11-28)
   ----------------------------------------------------------------------------
   Apple Music can't send plays to Last.fm or anywhere else by itself, and
   Apple's data export arrives by email days after you ask for it. So an Apple
   user had to piece the way together from the setup guide. This gives them
   one window, opened from the strip under the start screen's source cards:

     1. Ask Apple for your history (privacy.apple.com), then tap
        "I've asked Apple". That remembers the day (dc_apple_wait, synced to
        the account), so the reminder below can show up on any device.
     2. Optional: keep charts current with a scrobbler app → Last.fm.
     3. When Apple's email comes: drop every ZIP it links to in one go.
        app.js importFileData reads them and skips the ones with no music.

   The reminder: while dc_apple_wait is set, the start screen shows a
   "Did your Apple export arrive?" card. It goes away after an Apple import
   (app.js importFileData calls dcAppleImported) or "I'm not waiting".
   ============================================================================ */

const APPLE_WAIT_KEY = 'dc_apple_wait';   // ISO day the user asked Apple

function _appleWaitDay() {
  try { return localStorage.getItem(APPLE_WAIT_KEY) || ''; } catch (e) { return ''; }
}
function _appleSetWait(v) {
  try { v ? localStorage.setItem(APPLE_WAIT_KEY, v) : localStorage.removeItem(APPLE_WAIT_KEY); } catch (e) { }
  if (typeof dcSaveConfigKey === 'function') dcSaveConfigKey(APPLE_WAIT_KEY, v || null);
  dcAppleRefreshWait();
}
// Whole days since the user asked Apple (0 = today)
function _appleDaysWaiting() {
  const d = _appleWaitDay();
  if (!d) return -1;
  const ms = Date.now() - new Date(d + 'T12:00:00').getTime();
  return Math.max(0, Math.round(ms / 864e5));
}
function _appleDayLabel(iso) {
  try {
    return new Date(iso + 'T12:00:00').toLocaleDateString(
      (typeof currentLang !== 'undefined' && currentLang) || undefined, { day: 'numeric', month: 'long' });
  } catch (e) { return iso; }
}

// The reminder line: what to expect, depending on how long it has been.
// Apple says a copy of your data can take up to 7 days.
function _appleWaitText() {
  const n = _appleDaysWaiting();
  if (n < 0) return '';
  if (n === 0) return t('ap_wait_today');
  if (n <= 7) return t(n === 1 ? 'ap_wait_days_one' : 'ap_wait_days', { n });
  return t('ap_wait_late', { n });
}

// Draws the start screen's reminder card and the window's step-1 state.
// Also run after sign-in pulls the account's settings (firebase.js).
function dcAppleRefreshWait() {
  const day = _appleWaitDay();
  const card = document.getElementById('landingAppleWait');
  if (card) {
    card.hidden = !day;
    const sub = document.getElementById('landingAppleWaitSub');
    if (sub) sub.textContent = _appleWaitText();
  }
  // In the window: "I've asked Apple" turns into a note with the date
  const askBtn = document.getElementById('appleAskedBtn');
  const asked = document.getElementById('appleAskedNote');
  if (askBtn) askBtn.hidden = !!day;
  if (asked) {
    asked.hidden = !day;
    if (day) asked.textContent = t('ap_asked_note', { date: _appleDayLabel(day) });
  }
  const step1 = document.getElementById('appleStep1');
  if (step1) step1.classList.toggle('done', !!day);
}

// step: 1–3, which step to scroll to (the reminder opens it at 3)
function dcAppleOpen(step) {
  const m = document.getElementById('appleModal');
  if (!m) return;
  dcAppleRefreshWait();
  const status = document.getElementById('appleDropStatus');
  if (status) status.textContent = '';
  m.classList.add('open');
  if (step) {
    const el = document.getElementById('appleStep' + step);
    if (el) setTimeout(() => el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 60);
  }
}
function dcAppleClose() {
  const m = document.getElementById('appleModal');
  if (m) m.classList.remove('open');
}
function dcAppleAsked() {
  // Local day, not UTC, so "today" is the user's today
  const d = new Date();
  const iso = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  _appleSetWait(iso);
}
function dcAppleStopWaiting() { _appleSetWait(''); }
// app.js importFileData: an Apple export came in, so there's nothing to wait for
function dcAppleImported() { if (_appleWaitDay()) _appleSetWait(''); }

// Step 3's drop box. On the start screen the charts are hidden, so once the
// files are read the start screen is swapped for the charts — the same switch
// startFromLanding() makes — just before they are drawn.
async function _appleImport(files) {
  if (!files || !files.length) return;
  // Already charting from Last.fm (a scrobbler app, step 2): the export goes
  // in as older history on top, instead of replacing Last.fm as the source
  const onLastfm = getDataSource() === 'lastfm' && typeof needsOnboarding === 'function' && !needsOnboarding();
  if (onLastfm && typeof dcAddOlderHistory === 'function') {
    if (await dcAddOlderHistory(files, 'appleDropStatus')) dcAppleClose();
    return;
  }
  await importFileData(files, 'appleDropStatus', {
    onLoaded() {
      dcAppleClose();
      const landing = document.getElementById('landingScreen');
      if (landing && landing.style.display !== 'none') {
        landing.style.display = 'none';
        document.getElementById('mainApp').style.display = 'block';
        if (typeof updateMastheadDynamic === 'function') updateMastheadDynamic();
        if (typeof dcMaybeShowWelcomeGate === 'function') dcMaybeShowWelcomeGate();
        if (typeof dcSaveUserConfig === 'function') dcSaveUserConfig();
      }
    },
  });
}

(function initAppleSetup() {
  const zone = document.getElementById('appleDrop');
  const input = document.getElementById('appleDropInput');
  if (zone && input) {
    // A <label> wraps the input, so a tap opens the file picker on its own
    // (iPhone Safari needs a real tap on the input for that)
    input.addEventListener('change', () => { _appleImport([...input.files]); input.value = ''; });
    zone.addEventListener('dragover', e => { e.preventDefault(); zone.classList.add('dragover'); });
    zone.addEventListener('dragleave', () => zone.classList.remove('dragover'));
    zone.addEventListener('drop', e => {
      e.preventDefault(); zone.classList.remove('dragover');
      _appleImport([...e.dataTransfer.files]);
    });
  }
  const m = document.getElementById('appleModal');
  if (m) document.addEventListener('keydown', e => { if (e.key === 'Escape' && m.classList.contains('open')) dcAppleClose(); });
  // translations.js setLanguage() calls dcAppleRefreshWait() for the new words
  dcAppleRefreshWait();
})();
