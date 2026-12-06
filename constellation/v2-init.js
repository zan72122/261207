/* v2-init.js — 星座 v2「意味づけ」統合配線 (2026-12-07)
 * 既存 game.js (window.Game) を壊さず、6モジュールを後付けで配線する。
 * - Ground / MoonTrip: 自前キャンバスで自走 (z-index 1, game-canvas の下)
 * - Picture / Missions / Telescope hints / Story mime: オーバーレイキャンバス (z-index 3, pointer-events none) へ毎フレーム描画
 * - 配置検出: window.Game の状態をポーリングし、新規配置・季節変化・クリアに反応
 */
(() => {
  'use strict';
  const log = (...a) => { try { console.log('[v2]', ...a); } catch (_) {} };
  const warn = (...a) => { try { console.warn('[v2]', ...a); } catch (_) {} };

  const gameCanvas = document.getElementById('game-canvas');
  const byId = {};
  (window.CONSTELLATIONS || []).forEach((c) => { byId[c.id] = c; });

  // Game.getTargets() は重心(cx,cy)と size のみ返すため、data.js から pts を再構成する。
  // game.js は pts の重心が cx,cy になるよう配置するので、この再構成は実座標と一致する。
  function richTargets() {
    if (!window.Game || typeof window.Game.getTargets !== 'function') return [];
    let raw = [];
    try { raw = window.Game.getTargets() || []; } catch (_) { return []; }
    return raw.map((t) => {
      const c = byId[t.id];
      if (!c || !Array.isArray(c.stars)) return { id: t.id, c: c || { id: t.id }, cx: t.cx, cy: t.cy, size: t.size, pts: [], placed: t.placed };
      const rawPts = c.stars.map(([sx, sy, mag]) => ({ x: (sx - 0.5) * t.size, y: (sy - 0.5) * t.size, mag }));
      let gx = 0, gy = 0;
      rawPts.forEach((p) => { gx += p.x; gy += p.y; });
      gx /= rawPts.length || 1; gy /= rawPts.length || 1;
      const pts = rawPts.map((p) => ({ x: t.cx + p.x - gx, y: t.cy + p.y - gy, mag: p.mag }));
      return { id: t.id, c, cx: t.cx, cy: t.cy, size: t.size, pts, placed: t.placed };
    });
  }
  function placedTargets() { return richTargets().filter((t) => t.placed); }
  function placedIdSet() {
    const s = new Set();
    try { (window.Game.getState().placedIds || []).forEach((id) => s.add(id)); } catch (_) {}
    return s;
  }

  // ---- Overlay canvas for Picture / Missions / Telescope hints / Story mime ----
  const overlay = document.createElement('canvas');
  overlay.id = 'v2-overlay-canvas';
  overlay.setAttribute('aria-hidden', 'true');
  overlay.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;display:block;pointer-events:none;z-index:3;';
  document.body.appendChild(overlay);
  const octx = overlay.getContext('2d');
  function sizeOverlay() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    overlay.width = Math.max(1, Math.floor(window.innerWidth * dpr));
    overlay.height = Math.max(1, Math.floor(window.innerHeight * dpr));
    octx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  sizeOverlay();
  window.addEventListener('resize', sizeOverlay);

  function renderOverlay(now) {
    requestAnimationFrame(renderOverlay);
    const w = window.innerWidth, h = window.innerHeight;
    octx.clearRect(0, 0, w, h);
    const targets = richTargets();
    const placed = placedIdSet();
    if (window.Picture && typeof window.Picture.drawAll === 'function') {
      try { window.Picture.drawAll(octx, targets, placed, now); } catch (e) { /* once */ if (!renderOverlay._picErr) { renderOverlay._picErr = 1; warn('Picture.drawAll', e); } }
    }
    if (window.Missions && typeof window.Missions.renderOverlay === 'function') {
      try { window.Missions.renderOverlay(octx, now, targets, placed); } catch (e) { if (!renderOverlay._misErr) { renderOverlay._misErr = 1; warn('Missions.renderOverlay', e); } }
    }
    if (window.Telescope && typeof window.Telescope.drawStarHints === 'function') {
      try { window.Telescope.drawStarHints(octx, placedTargets(), now); } catch (e) { if (!renderOverlay._telErr) { renderOverlay._telErr = 1; warn('Telescope.drawStarHints', e); } }
    }
    if (window.Story && typeof window.Story.drawMime === 'function') {
      try { window.Story.drawMime(octx, now); } catch (e) { if (!renderOverlay._stoErr) { renderOverlay._stoErr = 1; warn('Story.drawMime', e); } }
    }
  }

  // ---- Module init (each guarded; one failure must not break the game) ----
  let season = null;
  try { season = window.Game && window.Game.getState ? window.Game.getState().season : 'spring'; } catch (_) {}
  season = season || 'spring';

  if (window.Ground && typeof window.Ground.init === 'function') {
    try { window.Ground.init(null, { season, zIndex: 1 }); log('Ground ok'); } catch (e) { warn('Ground.init', e); }
  }
  if (window.MoonTrip && typeof window.MoonTrip.init === 'function') {
    try { window.MoonTrip.init(null, { season, zIndex: 1, constellations: window.CONSTELLATIONS || [] }); log('MoonTrip ok, moon=', window.MoonTrip.getMoonInfo && window.MoonTrip.getMoonInfo()); } catch (e) { warn('MoonTrip.init', e); }
  }
  if (window.Picture && typeof window.Picture.init === 'function') {
    try {
      window.Picture.init({
        canvas: gameCanvas,
        getTargets: () => richTargets(),
        getPlacedIds: () => placedIdSet(),
        autoBindPointer: true,
      });
      log('Picture ok');
    } catch (e) { warn('Picture.init', e); }
  }
  if (window.Missions && typeof window.Missions.init === 'function') {
    try { window.Missions.init({ constellations: window.CONSTELLATIONS || [] }); log('Missions ok'); } catch (e) { warn('Missions.init', e); }
  }
  if (window.Story && typeof window.Story.init === 'function') {
    try {
      window.Story.init({ getSeason: () => season });
      if (typeof window.Story.mountButton === 'function') {
        const sb = window.Story.mountButton(document.body);
        if (sb && sb.style) {
          // mountButton は本文フロー先頭 (左上・キャンバス背面) に置くため、固定配置へ寄せる
          sb.style.position = 'fixed';
          sb.style.right = '14px';
          sb.style.bottom = 'calc(var(--tray-height, 150px) + 18px)';
          sb.style.zIndex = '30';
        }
      }
      log('Story ok, today=', window.Story.getTodayStory && window.Story.getTodayStory());
    } catch (e) { warn('Story.init', e); }
  }
  if (window.Telescope && typeof window.Telescope.init === 'function') {
    try {
      window.Telescope.init({});
      if (typeof window.Telescope.attachToCanvas === 'function') window.Telescope.attachToCanvas(gameCanvas, () => placedTargets());
      log('Telescope ok');
    } catch (e) { warn('Telescope.init', e); }
  }
  if (window.Missions && typeof window.Missions.onStageLoad === 'function') {
    try { window.Missions.onStageLoad(season, richTargets(), {}); } catch (e) { warn('Missions.onStageLoad', e); }
  }

  // ---- Poll Game state: season changes, placements, clear ----
  let prevPlaced = placedIdSet();
  let prevSeason = season;
  let prevCleared = false;
  setInterval(() => {
    if (!window.Game || typeof window.Game.getState !== 'function') return;
    let st;
    try { st = window.Game.getState(); } catch (_) { return; }
    if (!st) return;

    if (st.season && st.season !== prevSeason) {
      prevSeason = st.season; season = st.season;
      try { window.Ground && window.Ground.setSeason && window.Ground.setSeason(st.season); } catch (_) {}
      try { window.MoonTrip && window.MoonTrip.setSeason && window.MoonTrip.setSeason(st.season); } catch (_) {}
      try { window.Picture && window.Picture.setSeason && window.Picture.setSeason(st.season); } catch (_) {}
      try { window.Missions && window.Missions.onStageLoad && window.Missions.onStageLoad(st.season, richTargets(), {}); } catch (_) {}
      prevPlaced = new Set();
    }

    const nowPlaced = new Set(st.placedIds || []);
    nowPlaced.forEach((id) => {
      if (prevPlaced.has(id)) return;
      const target = richTargets().find((t) => t.id === id) || null;
      log('placed', id);
      try { window.Ground && window.Ground.react && target && window.Ground.react(target.cx, target.cy); } catch (_) {}
      // 既存の声 (game.js の playVoice) と重ならないよう Picture 側の声は抑止し、固有音と本物カードは Picture の進行に任せる
      try { window.Picture && window.Picture.triggerTransform && window.Picture.triggerTransform(id, target, { skipVoice: true }); } catch (e) { warn('Picture.triggerTransform', e); }
      try { window.Missions && window.Missions.onConstellationPlaced && window.Missions.onConstellationPlaced(id, { target }); } catch (_) {}
      try {
        if (window.Story && window.Story.playMime && target) {
          window.Story.playMime(id, { cx: target.cx, cy: target.cy, x: target.cx, y: target.cy, size: target.size }, {});
        }
      } catch (_) {}
    });
    prevPlaced = nowPlaced;

    if (st.isCleared && !prevCleared) {
      try { window.Missions && window.Missions.onStageClear && window.Missions.onStageClear(st.season, {}); } catch (_) {}
      try { window.Ground && window.Ground.celebrate && window.Ground.celebrate(); } catch (_) {}
    }
    prevCleared = Boolean(st.isCleared);
  }, 250);

  requestAnimationFrame(renderOverlay);
  window.__v2 = { richTargets, placedTargets, version: '2.0-integrated' };
  log('v2 integration ready, season=', season);
})();
