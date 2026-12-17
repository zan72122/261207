'use strict';
/* =========================================================
   アルバム（ほぞん・メダル・ページめくり・おおきく みる）
   ========================================================= */
window.Album = (function () {
  const KEY = 'd02-hennapose-album-v1';
  const MAX = 60;
  const PER = 6;
  let data = load();
  let page = 0;
  let onClose = null;
  const $ = (id) => document.getElementById(id);

  function load() {
    try {
      const d = JSON.parse(localStorage.getItem(KEY));
      if (d && Array.isArray(d.photos) && d.caught) return d;
    } catch (e) { /* なし */ }
    return { photos: [], caught: {} };
  }
  function save() {
    for (let i = 0; i < 40; i++) {
      try { localStorage.setItem(KEY, JSON.stringify(data)); return; }
      catch (e) { if (data.photos.length <= 1) return; data.photos.shift(); }
    }
  }
  function add(url, pose, sp) {
    const isNew = !data.caught[pose];
    if (isNew) data.caught[pose] = sp;
    data.photos.push({ img: url, pose, sp, t: Date.now() });
    if (data.photos.length > MAX) data.photos.splice(0, data.photos.length - MAX);
    save();
    return isNew;
  }

  /* ---------- メダル ---------- */
  const iconCache = {};
  function icon(pose, sp, sil, px) {
    const k = pose + ':' + (sp || '-') + ':' + (sil ? 1 : 0) + ':' + px;
    if (iconCache[k]) return iconCache[k];
    const c = document.createElement('canvas'); c.width = px; c.height = px;
    Bird.renderIcon(c, pose, sp || 'chick', sil ? 'rgba(110,115,150,0.55)' : null, 0.35);
    iconCache[k] = c;
    return c;
  }
  function paintIcon(dst, pose, sp, sil) {
    const src = icon(pose, sp, sil, dst.width);
    const g = dst.getContext('2d'); g.clearRect(0, 0, dst.width, dst.height); g.drawImage(src, 0, 0);
  }
  function buildStrip(el, px) {
    el.innerHTML = '';
    for (const p of Bird.POSE_KEYS) {
      const m = document.createElement('div'); m.className = 'medal'; m.dataset.pose = p;
      const c = document.createElement('canvas'); c.width = px; c.height = px;
      m.appendChild(c); el.appendChild(m);
    }
    refreshStrip(el);
  }
  function refreshStrip(el, popPose) {
    for (const m of el.children) {
      const p = m.dataset.pose; const got = data.caught[p];
      const c = m.firstChild;
      if (m.dataset.state !== (got ? 'got:' + got : 'no')) {
        paintIcon(c, p, got || 'chick', !got);
        m.dataset.state = got ? 'got:' + got : 'no';
      }
      m.classList.toggle('got', !!got);
      if (popPose === p) { m.classList.remove('pop'); void m.offsetWidth; m.classList.add('pop'); }
    }
  }

  /* ---------- アルバム ボタンの サムネ ---------- */
  function refreshButton(bounce) {
    const btn = $('albumBtn'), th = $('albumThumb');
    const last = data.photos[data.photos.length - 1];
    if (last) { th.src = last.img; btn.classList.add('has'); } else btn.classList.remove('has');
    if (bounce) { btn.classList.remove('bounce'); void btn.offsetWidth; btn.classList.add('bounce'); }
  }

  /* ---------- ページ ---------- */
  const tapes = ['#ffb3c9', '#ffe07a', '#a8e0ff', '#c9b3ff', '#b6f0a8'];
  function pages() { return Math.max(1, Math.ceil(data.photos.length / PER)); }
  function build(freshIdx) {
    const track = $('track'); track.innerHTML = '';
    const n = pages();
    for (let pi = 0; pi < n; pi++) {
      const pg = document.createElement('div'); pg.className = 'page';
      for (let s = 0; s < PER; s++) {
        const idx = pi * PER + s;
        const slot = document.createElement('div'); slot.className = 'slot';
        const ph = data.photos[idx];
        if (ph) {
          const a = document.createElement('div'); a.className = 'aphoto'; a.dataset.idx = idx;
          const r = (((idx * 7919) % 11) - 5) * 0.9;
          a.style.transform = 'rotate(' + r + 'deg)';
          const img = document.createElement('img'); img.src = ph.img; img.alt = '';
          a.appendChild(img);
          const tp = document.createElement('div'); tp.className = 'tape'; tp.style.background = tapes[idx % tapes.length]; a.appendChild(tp);
          const c = document.createElement('canvas'); c.width = 96; c.height = 96; paintIcon(c, ph.pose, ph.sp, false); a.appendChild(c);
          if (idx === freshIdx) a.classList.add('fresh');
          slot.appendChild(a);
        } else slot.classList.add('empty');
        pg.appendChild(slot);
      }
      track.appendChild(pg);
    }
    const dots = $('dots'); dots.innerHTML = '';
    for (let i = 0; i < n; i++) { const d = document.createElement('i'); dots.appendChild(d); }
    go(page, false);
  }
  function go(p, anim) {
    const n = pages();
    page = Math.max(0, Math.min(n - 1, p));
    const track = $('track');
    track.style.transition = anim === false ? 'none' : 'transform 0.35s cubic-bezier(.2,1,.3,1)';
    track.style.transform = 'translateX(' + (-page * 100) + '%)';
    const dots = $('dots').children;
    for (let i = 0; i < dots.length; i++) dots[i].classList.toggle('on', i === page);
    $('prevPage').classList.toggle('off', page === 0);
    $('nextPage').classList.toggle('off', page === n - 1);
  }

  function open() {
    page = pages() - 1;
    build(data.photos.length - 1);
    buildStrip($('albumStrip'), 128);
    $('album').classList.remove('hidden');
    SFX.page();
  }
  function close() {
    $('album').classList.add('hidden');
    $('zoom').classList.add('hidden');
    SFX.tap();
    if (onClose) onClose();
  }
  function isOpen() { return !$('album').classList.contains('hidden'); }

  function zoom(idx) {
    const ph = data.photos[idx]; if (!ph) return;
    $('zimg').src = ph.img;
    paintIcon($('zmedal'), ph.pose, ph.sp, false);
    $('zoom').classList.remove('hidden');
    SFX.pop();
  }

  function init(opts) {
    onClose = opts.onClose;
    $('closeAlbum').addEventListener('pointerdown', (e) => { e.preventDefault(); close(); });
    $('prevPage').addEventListener('pointerdown', (e) => { e.preventDefault(); if (page > 0) { go(page - 1); SFX.page(); } });
    $('nextPage').addEventListener('pointerdown', (e) => { e.preventDefault(); if (page < pages() - 1) { go(page + 1); SFX.page(); } });
    $('zoom').addEventListener('pointerdown', (e) => { e.preventDefault(); $('zoom').classList.add('hidden'); SFX.tap(); });
    // ドラッグで ページを めくる
    const book = $('book');
    let drag = null;
    book.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      drag = { x: e.clientX, y: e.clientY, id: e.pointerId, moved: 0, target: e.target.closest('.aphoto') };
      try { book.setPointerCapture(e.pointerId); } catch (err) { /* なし */ }
      $('track').style.transition = 'none';
    });
    book.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x;
      drag.moved = Math.max(drag.moved, Math.abs(dx), Math.abs(e.clientY - drag.y));
      let off = dx;
      if ((page === 0 && dx > 0) || (page === pages() - 1 && dx < 0)) off = dx * 0.3;
      $('track').style.transform = 'translateX(calc(' + (-page * 100) + '% + ' + off + 'px))';
    });
    const end = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x;
      const w = book.clientWidth;
      if (drag.moved < 12 && drag.target) { go(page, false); zoom(+drag.target.dataset.idx); }
      else if (dx < -w * 0.12 && page < pages() - 1) { go(page + 1); SFX.page(); }
      else if (dx > w * 0.12 && page > 0) { go(page - 1); SFX.page(); }
      else go(page);
      drag = null;
    };
    book.addEventListener('pointerup', end);
    book.addEventListener('pointercancel', end);
    buildStrip($('strip'), 96);
    refreshButton(false);
  }

  return {
    init, add, open, close, isOpen, refreshStrip: (pop) => refreshStrip($('strip'), pop), refreshButton, icon, paintIcon,
    count: () => data.photos.length, caught: () => data.caught, data: () => data
  };
})();
