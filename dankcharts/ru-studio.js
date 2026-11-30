/* ===========================================================================
   RELEASES STUDIO — one song, its releases, and where its plays count
   ===========================================================================
   Shared by the Charts Guide lesson "Releases & album counting" (guide.js,
   the made-up song "Sunrise") and the step-by-step Releases setup in
   Settings (app.js ruWizOpen, one of the user's own songs). 2026-11-30.

   It does three things, nothing more:
     compute(model, st)  how many plays each release shows, and why
     shelf(el)           draws the record shelf + the dotted lines
     sumsHTML / chartsHTML  "How each number is made" and "Your charts"

   The counting MIRRORS the app's own rules (app.js _ruBuild, _ruGuard,
   rollupDeluxeLevel, _dxIndex) for ONE song, so a person can see the rules
   work. It is a picture, not the engine: anything that really changes the
   charts goes through rollupPreview / rollupAskThenApply in app.js, which
   counts the whole library with the real engine.

   model = { song, rels: [{ k, kind, name, by, credit, own, start, c,
                            main?   (deluxe: the k of its album),
                            bonus?  (deluxe: plays of songs NOT on its album) }] }
     kind: 'single' | 'ep' | 'album' | 'best' | 'deluxe' | 'other'
     own:  this song's plays on that release (a deluxe's `own` includes `bonus`)
     start: release day (ms) — decides "the first one out"
   st = the switches, with the app's own values:
     sepS / sepE / sepD   'with' | 'apart' | 'out'      (Release Types)
     singles / eps        'off' | 'modal' | 'charts'
     pick 'most'|'first'  shareAlbums 'off'|'duets'|'all'
     deluxe 'own'|'all'|'new'|'merge'   best 'on'|'from'|'off'
     shareSingles / shareEps  true|false   singleAll 'off'|'modal'|'charts'
     cert 'follow'|'always'|'never'
   =========================================================================== */
(function () {
  'use strict';

  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const tr = (k, v) => (typeof window.t === 'function' ? window.t(k, v) : k);
  const reduced = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* "Album page + charts" needs that kind off the albums chart; with it on
     the albums chart the help stays on the album page (app.js _ruGuard). */
  const guard = (level, sep) => (level === 'charts' && sep === 'with' ? 'modal' : level);

  /* ── The counting, for one song ───────────────────────────────────── */
  function compute(model, st) {
    const rels = model.rels;
    const by = k => rels.find(r => r.k === k);
    const lvS = guard(st.singles, st.sepS), lvE = guard(st.eps, st.sepE);
    const lvA = guard(st.singleAll, st.sepS);
    const lvD = st.deluxe === 'merge' ? 'charts' : st.deluxe === 'all' ? guard('charts', st.sepD) : 'off';
    const own = {};
    rels.forEach(r => { own[r.k] = r.own; });
    const gone = {};
    const flows = [];
    // One-step rule: one entry per (from, to); the wider level wins
    const add = (from, to, n, lvl, why) => {
      if (from === to || !n || lvl === 'off') return;
      const have = flows.find(f => f.from === from && f.to === to);
      if (have) { if (lvl === 'charts') have.lvl = 'charts'; return; }
      flows.push({ from, to, n, lvl, why });
    };
    // Who can TAKE a single's / EP's plays: real albums (best-ofs unless
    // "never"); a deluxe only when no real album has the song
    const takers = rels.filter(r => r.kind === 'album' || (r.kind === 'best' && st.best !== 'off'));
    const fallback = rels.filter(r => r.kind === 'deluxe');
    const better = (a, b) => {
      if (st.pick === 'first' && a.start !== b.start) return a.start < b.start;
      if (a.own !== b.own) return a.own > b.own;
      return a.start < b.start;
    };
    const pickOne = list => list.reduce((w, r) => (!w || better(r, w) ? r : w), null);
    const winners = () => {
      if (!takers.length) { const d = pickOne(fallback); return d ? [d] : []; }
      if (st.shareAlbums === 'all') return takers;
      if (st.shareAlbums === 'duets') {
        const groups = {};
        takers.forEach(r => { (groups[r.credit] = groups[r.credit] || []).push(r); });
        return Object.values(groups).map(pickOne);
      }
      return [pickOne(takers)];
    };
    const W = winners();
    // Singles and EPs help their album
    rels.filter(r => r.kind === 'single').forEach(r => W.forEach(a => add(r.k, a.k, r.own, lvS, 'single')));
    rels.filter(r => r.kind === 'ep').forEach(r => W.forEach(a => add(r.k, a.k, r.own, lvE, 'ep')));
    // Deluxe editions with their album on the shelf
    rels.filter(r => r.kind === 'deluxe' && r.main && by(r.main)).forEach(r => {
      const shared = r.own - (r.bonus || 0);
      if (st.deluxe === 'all') add(r.k, r.main, shared, lvD, 'deluxe');
      if (st.deluxe === 'new' && shared) {
        own[r.k] = r.bonus || 0;   // the shared songs MOVE to the album
        flows.push({ from: r.k, to: r.main, n: shared, lvl: 'charts', why: 'move' });
      }
      if (st.deluxe === 'merge') { add(r.k, r.main, r.own, 'charts', 'merge'); gone[r.k] = r.main; }
    });
    // Sharing (all off unless wanted)
    if (st.shareSingles) rels.filter(r => r.kind === 'single').forEach(s =>
      rels.filter(r => (r.kind === 'ep' || r.kind === 'deluxe') && !gone[r.k]).forEach(r => add(s.k, r.k, s.own, lvS, 'share')));
    if (st.shareEps) rels.filter(r => r.kind === 'ep').forEach(a =>
      rels.filter(r => r.kind === 'ep' && r.k !== a.k).forEach(b => add(a.k, b.k, a.own, lvE, 'share')));
    if (st.shareAlbums !== 'off') takers.forEach(a => takers.forEach(b => {
      if (a.k !== b.k && (st.shareAlbums === 'all' || a.credit !== b.credit)) add(a.k, b.k, a.own, 'charts', 'albums');
    }));
    /* Songs count for their single: every other release's plays OF THIS
       SONG (a deluxe's bonus song is another song, so never). Plays a
       deluxe moved to its album ("Keeps only bonus songs") are the album's
       now, so they come from the album. */
    const movedInto = {};
    flows.filter(f => f.why === 'move').forEach(f => { movedInto[f.to] = (movedInto[f.to] || 0) + f.n; });
    // (a deluxe folded into its album still played the song: the single
    //  still gets those plays, as in the app where the deluxe acts as Left out)
    rels.filter(r => r.kind === 'single').forEach(s => rels.forEach(r => {
      if (r.k === s.k) return;
      const n = r.kind === 'deluxe' ? (st.deluxe === 'new' ? 0 : r.own - (r.bonus || 0)) : own[r.k] + (movedInto[r.k] || 0);
      add(r.k, s.k, n, lvA, 'credit');
    }));
    const out = {};
    rels.forEach(r => {
      const into = flows.filter(f => f.to === r.k);
      const chart = own[r.k] + into.filter(f => f.lvl === 'charts').reduce((a, f) => a + f.n, 0);
      const page = own[r.k] + into.reduce((a, f) => a + f.n, 0);
      const certN = st.cert === 'never' ? own[r.k] : st.cert === 'always' ? page : chart;
      out[r.k] = { own: own[r.k], chart, page, certN, gone: gone[r.k] || null };
    });
    return { flows, out };
  }

  /* ── The shelf ────────────────────────────────────────────────────── */
  const KIND_WORD = { single: 'rs_kind_single', ep: 'rs_kind_ep', album: 'rs_kind_album', best: 'rs_kind_best', deluxe: 'rs_kind_deluxe', other: 'rs_kind_other' };
  function shelf(host) {
    host.classList.add('rs-shelf');
    host.innerHTML = '<svg class="rs-flows" aria-hidden="true"></svg><div class="rs-row rs-row-top"></div><div class="rs-row rs-row-bot"></div>';
    const svg = host.querySelector('.rs-flows');
    let model = null, res = null, focus = null, last = {};
    const card = k => host.querySelector(`[data-rs="${CSS.escape(k)}"]`);
    function build(m) {
      model = m;
      const top = m.rels.filter(r => r.kind === 'single' || r.kind === 'ep');
      const bot = m.rels.filter(r => !(r.kind === 'single' || r.kind === 'ep'));
      const html = r => `<div class="rs-rel rs-${r.kind}" data-rs="${esc(r.k)}" style="--c:${r.c}">
          <span class="rs-art" aria-hidden="true"><i class="rs-disc"></i><span class="rs-sleeve">${r.img ? `<img src="${esc(r.img)}" alt="" loading="lazy">` : ''}<b>${esc(r.tag || '')}</b></span></span>
          <span class="rs-kind">${esc(tr(KIND_WORD[r.kind] || 'rs_kind_other'))}</span>
          <span class="rs-name">${esc(r.name)}</span><span class="rs-by" data-by>${esc(r.by || '')}</span>
          <span class="rs-num" data-num></span><span class="rs-delta" data-delta></span>
          <span class="rs-pageline" data-page></span><span class="rs-plaque" data-plaque></span></div>`;
      host.querySelector('.rs-row-top').innerHTML = top.map(html).join('');
      host.querySelector('.rs-row-bot').innerHTML = bot.map(html).join('');
      last = {};
    }
    function countTo(el, end) {
      const start = +el.dataset.v || 0;
      el.dataset.v = end;
      const put = n => { el.innerHTML = `${n.toLocaleString()}<small>${esc(tr('rs_plays'))}</small>`; };
      if (reduced() || start === end || !el.isConnected) { put(end); return; }
      const t0 = performance.now();
      const step = now => {
        const k = Math.min(1, (now - t0) / 600);
        put(Math.round(start + (end - start) * (1 - Math.pow(1 - k, 3))));
        if (k < 1 && el.isConnected) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }
    function pop(el) { if (reduced()) return; el.classList.remove('rs-pop'); void el.offsetWidth; el.classList.add('rs-pop'); }
    /* res = compute(), base = compute() with everything off (for the +N),
       opts.focus = the release keys this step is about (others dim),
       opts.plaques = { gold, plat } to show example plaques */
    function update(m, r, base, opts) {
      if (m !== model) build(m);
      res = r; focus = opts && opts.focus;
      m.rels.forEach(rel => {
        const el = card(rel.k), o = r.out[rel.k];
        if (!el) return;
        el.classList.toggle('rs-gone', !!o.gone);
        el.classList.toggle('rs-dim', !!(focus && focus.length && !focus.includes(rel.k)));
        el.classList.toggle('rs-focus', !!(focus && focus.includes(rel.k)));
        el.querySelector('[data-by]').textContent = rel.by || '';
        const num = el.querySelector('[data-num]');
        if (o.gone) { num.dataset.v = 0; num.innerHTML = `<small>${esc(tr('rs_joined', { name: m.rels.find(x => x.k === o.gone).name }))}</small>`; }
        else countTo(num, o.chart);
        if (last[rel.k] != null && last[rel.k] !== o.chart) pop(num);
        last[rel.k] = o.chart;
        const d = o.gone ? 0 : o.chart - base.out[rel.k].chart, dl = el.querySelector('[data-delta]');
        dl.className = 'rs-delta' + (d > 0 ? ' up' : d < 0 ? ' down' : '');
        dl.textContent = d ? (d > 0 ? '+' : '−') + Math.abs(d).toLocaleString() : '';
        el.querySelector('[data-page]').textContent = !o.gone && o.page !== o.chart ? tr('rs_page_shows', { n: o.page.toLocaleString() }) : '';
        const pq = el.querySelector('[data-plaque]'), P = opts && opts.plaques;
        const cls = !P || o.gone ? '' : o.certN >= P.plat ? 'plat' : o.certN >= P.gold ? 'gold' : '';
        if (cls && pq.dataset.c !== cls) pop(pq);
        pq.dataset.c = cls;
        pq.className = 'rs-plaque' + (cls ? ' ' + cls : '');
        pq.textContent = cls === 'plat' ? '◆ ' + tr('rs_platinum') : cls === 'gold' ? '★ ' + tr('rs_gold') : '';
      });
      draw();
    }
    // The dotted lines: from each card to the card its plays also count for
    function draw() {
      if (!res || !host.isConnected) return;
      const box = host.getBoundingClientRect();
      if (!box.width) return;
      const c = k => { const el = card(k); if (!el) return null; const r = el.getBoundingClientRect(); return { x: r.left - box.left + r.width / 2, y: r.top - box.top + r.height / 2, t: r.top - box.top, b: r.bottom - box.top }; };
      svg.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`);
      const show = res.flows.filter(f => !focus || !focus.length || focus.includes(f.from) || focus.includes(f.to));
      svg.innerHTML = show.map((f, i) => {
        const a = c(f.from), b = c(f.to);
        if (!a || !b) return '';
        const bend = 22 + (i % 3) * 9;
        let d;
        if (Math.abs(a.y - b.y) < 10) { const y = a.t - bend; d = `M${a.x} ${a.t} C${a.x} ${y} ${b.x} ${y} ${b.x} ${b.t}`; }
        else { const down = b.y > a.y, y1 = down ? a.b : a.t, y2 = down ? b.t : b.b, my = (y1 + y2) / 2; d = `M${a.x} ${y1} C${a.x} ${my} ${b.x} ${my} ${b.x} ${y2}`; }
        const col = (model.rels.find(r => r.k === f.from) || {}).c || 'currentColor';
        return `<path class="${f.lvl === 'charts' ? 'charts' : 'page'}" d="${d}" style="stroke:${col}"/>`;
      }).join('');
    }
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(() => draw()) : null;
    if (ro) ro.observe(host); else window.addEventListener('resize', draw);
    // A cover that arrives later (album art is looked up in the background)
    function setImg(k, url) {
      const el = card(k);
      const sl = el && el.querySelector('.rs-sleeve');
      if (!sl || !url || sl.querySelector('img')) return;
      const im = document.createElement('img');
      im.alt = ''; im.src = url;
      im.onerror = () => im.remove();
      sl.prepend(im);
      sl.classList.add('has-img');
    }
    return { update, draw, setImg, destroy: () => { if (ro) ro.disconnect(); } };
  }

  /* ── "How each number is made": one sum per release that changed ─── */
  function sumsHTML(model, res) {
    const name = k => (model.rels.find(r => r.k === k) || {}).name || '';
    const relOf = k => model.rels.find(r => r.k === k) || {};
    const chip = (k, n, label) => `<span class="rs-ch" style="--c:${relOf(k).c}">${esc(label)} <b>${n.toLocaleString()}</b></span>`;
    const label = f => {
      const r = relOf(f.from);
      if (r.kind === 'deluxe' && (f.why === 'merge')) return tr('rs_dlx_all');
      if (r.kind === 'deluxe') return tr('rs_dlx_shared', { name: name(r.main) });
      return r.kind === 'single' ? tr('rs_kind_single') : r.name;
    };
    const rows = [];
    model.rels.forEach(r => {
      const o = res.out[r.k], into = res.flows.filter(f => f.to === r.k);
      if (o.gone) { rows.push(`<li><span class="rs-who">${esc(r.name)}</span><span class="rs-sum">${esc(tr('rs_sum_gone', { name: name(o.gone) }))}</span></li>`); return; }
      const moved = res.flows.find(f => f.from === r.k && f.why === 'move');
      if (!into.length && !moved) return;
      const ownChip = moved
        ? `<span class="rs-ch own">${esc(tr('rs_dlx_also_on', { name: name(r.main) }))} <b>${moved.n.toLocaleString()}</b></span> + <span class="rs-ch own">${esc(tr('rs_bonus'))} <b>${(r.bonus || 0).toLocaleString()}</b></span>`
        : `<span class="rs-ch own">${esc(tr('rs_own'))} <b>${o.own.toLocaleString()}</b></span>`;
      const minus = moved ? ` − ${chip(r.main, moved.n, tr('rs_moved', { name: name(r.main) }))}` : '';
      const ch = into.filter(f => f.lvl === 'charts'), pg = into.filter(f => f.lvl !== 'charts');
      let line = `<span class="rs-sum">${ownChip}${minus}${ch.map(f => ' + ' + chip(f.from, f.n, label(f))).join('')} = <strong>${o.chart.toLocaleString()}</strong> ${esc(tr('rs_on_charts'))}</span>`;
      if (pg.length) line += `<span class="rs-sum sub">${esc(tr('rs_page_adds'))}${pg.map(f => ' + ' + chip(f.from, f.n, label(f))).join('')} = <strong>${o.page.toLocaleString()}</strong></span>`;
      rows.push(`<li><span class="rs-who">${esc(r.name)}</span>${line}</li>`);
    });
    return rows.length ? `<ul class="rs-sums">${rows.join('')}</ul>` : `<p class="rs-empty">${esc(tr('rs_sums_empty'))}</p>`;
  }

  /* ── "Your charts": the albums chart, plus one per kind set Apart ─── */
  function chartsHTML(model, res, st) {
    const sepOf = { single: 'sepS', ep: 'sepE', deluxe: 'sepD' };
    const lists = { album: [], single: [], ep: [], deluxe: [] };
    model.rels.forEach(r => {
      const o = res.out[r.k];
      if (o.gone || r.kind === 'other') return;
      const sep = sepOf[r.kind];
      if (!sep || st[sep] === 'with') lists.album.push(r);
      else if (st[sep] === 'apart') lists[r.kind].push(r);
    });
    const head = { album: 'rs_chart_albums', single: 'rs_chart_singles', ep: 'rs_chart_eps', deluxe: 'rs_chart_deluxe' };
    const n = lists.album.length;
    return `<div class="rs-charts">${Object.keys(lists).filter(k => lists[k].length).map(k => `<div class="rs-mc"><span class="rs-mc-h">${esc(tr(head[k]))}</span><ol>${
      lists[k].sort((a, b) => res.out[b.k].chart - res.out[a.k].chart).map(r => `<li><span class="rs-dot" style="--c:${r.c}"></span><span class="rs-mc-n">${esc(r.name)}</span><b>${res.out[r.k].chart.toLocaleString()}</b></li>`).join('')}</ol></div>`).join('')}
      ${n > 2 ? `<p class="rs-info"><span aria-hidden="true">ℹ️</span> ${esc(tr('rs_twice', { song: model.song, n }))}</p>` : ''}</div>`;
  }

  /* The linked rule both places use: "Album page + charts" needs that kind
     off the albums chart. Whichever answer came last wins; returns the note
     to show, or ''. `patch` = what the person just changed. */
  function link(st, patch) {
    if (patch.singles === 'charts' && st.sepS === 'with') { st.sepS = 'apart'; return tr('rs_link_singles_apart'); }
    if (patch.eps === 'charts' && st.sepE === 'with') { st.sepE = 'apart'; return tr('rs_link_eps_apart'); }
    if (patch.singleAll === 'charts' && st.sepS === 'with') { st.sepS = 'apart'; return tr('rs_link_singles_apart'); }
    if (patch.sepS === 'with' && (st.singles === 'charts' || st.singleAll === 'charts')) {
      if (st.singles === 'charts') st.singles = 'modal';
      if (st.singleAll === 'charts') st.singleAll = 'modal';
      return tr('rs_link_singles_page');
    }
    if (patch.sepE === 'with' && st.eps === 'charts') { st.eps = 'modal'; return tr('rs_link_eps_page'); }
    return '';
  }

  // Colours for the shelf, one per release (sleeves, lines and chips)
  const COLORS = ['#0ea5e9', '#f59e0b', '#d97706', '#8b5cf6', '#16a34a', '#e11d48', '#14b8a6', '#a855f7'];

  window.dcRuStudio = { compute, shelf, sumsHTML, chartsHTML, link, guard, COLORS };
})();
