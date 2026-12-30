'use strict';
// 起動・入力・ループ
(() => {
  const cv = document.getElementById('c'), title = document.getElementById('t'), test = /test/.test(location.hash), qs = new URLSearchParams(location.search);
  let S = Game, sc = 1, last = 0, ft = [], prev = null, locked = false, running = false, ready = 0;
  const maxS = () => Math.min(window.devicePixelRatio || 1, 1.6, Math.sqrt(2.4e6 / (innerWidth * innerHeight))); // 総画素数で頭打ち
  const fit = () => { const w = innerWidth, h = innerHeight; S.resize(w, h); Render.resize(w, h, sc); };
  Sound.music = qs.get('bgm') === '1'; // 二つの版：ふつうは環境音だけ。?bgm=1 で、ごく小さな音楽つき
  if (!Render.init(cv)) { document.body.style.background = '#1b2440'; return; }
  const seed = +qs.get('seed') || (test ? 7 : (Date.now() % 2147483647)); S.newNight(qs.get('seed') || test ? 0 : seed % 2, seed); sc = qs.get('scale') ? +qs.get('scale') : maxS(); fit(); addEventListener('resize', () => { fit(); });

  // 造形は裏方（Worker）で。使えない環境では、すこしずつ表で作る
  if (!test) S.fadeTo = 1; const raise = () => { S.fadeTo = 0; }; setTimeout(raise, 4000); // 景色がそろってから、夜がゆっくり明るむ
  const got = (k, m) => { Render.setMesh(k, m); ready++; if (k === 'mound') raise(); }; let left = World.meshList.slice(), workerOk = false;
  const inline = () => { const k = left.shift(); if (!k) return; got(k, World.makeMesh(k)); setTimeout(inline, 16); };
  try { const w = new Worker('js/mesh-worker.js'); w.onmessage = (e) => { workerOk = true; left = left.filter(k => k !== e.data.k); got(e.data.k, e.data.m); if (!left.length) w.terminate(); }; w.onerror = () => { if (!workerOk) { w.terminate(); inline(); } }; w.postMessage(World.meshList); } catch (e) { inline(); }

  // 指（同時に3本まで）
  const pt = new Set(), opt = { passive: false };
  cv.addEventListener('pointerdown', e => { e.preventDefault(); Sound.start(); if (pt.size >= 3) return; pt.add(e.pointerId); try { cv.setPointerCapture(e.pointerId); } catch (x) {} S.down(e.pointerId, e.clientX, e.clientY); title.classList.add('off'); }, opt);
  cv.addEventListener('pointermove', e => { if (pt.has(e.pointerId)) S.move(e.pointerId, e.clientX, e.clientY); }, opt);
  const end = e => { if (pt.delete(e.pointerId)) S.up(e.pointerId); Sound.start(); }; for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(n, end, opt);
  for (const n of ['touchstart', 'touchmove', 'touchend', 'gesturestart', 'gesturechange', 'contextmenu', 'dblclick', 'selectstart']) document.addEventListener(n, e => e.preventDefault(), opt);

  for (const n of ['touchend', 'click', 'keydown']) document.addEventListener(n, () => Sound.start(), { passive: true }); // iOS の音の解錠

  function frame(now) {
    if (!running) return; requestAnimationFrame(frame); const raw = now - last; last = now; const dt = Math.min(.05, Math.max(.001, raw / 1000)); S.update(dt); Render.draw();
    // 重い端末では、気づかれないように解像度を一段ずつ下げる。下げても速くならない時（省電力の30fps固定など）は元に戻す
    if (raw > 0 && raw < 250 && ready >= World.meshList.length && !locked) { ft.push(raw); if (ft.length >= 50) { ft.sort((a, b) => a - b); const m = ft[25]; ft = []; if (m > 20.5) { if (prev && m > prev.m * .92) { sc = prev.sc; locked = true; } else if (sc > .8) { prev = { m, sc }; sc = Math.max(.8, sc * .86); } else locked = true; Render.resize(innerWidth, innerHeight, sc); } else prev = null; } }
  }
  const go = () => { if (running || test) return; running = true; last = performance.now(); requestAnimationFrame(frame); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) { running = false; Sound.suspend(); for (const id of pt) S.up(id); pt.clear(); } else { Sound.resume(); go(); } });
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); running = false; }); cv.addEventListener('webglcontextrestored', () => { Render.init(cv); fit(); go(); });

  window.__game = { S, state: S.state, ready: () => ready >= World.meshList.length, step(sec, dt = 1 / 60) { for (let i = 0, n = Math.round(sec / dt); i < n; i++) S.update(dt); return S.state(); }, draw: () => Render.draw(), tap(x, y) { const m = S.down('t', x, y); S.up('t'); return m; }, down: S.down, move: S.move, up: S.up, log: S.log, fps: () => sc };
  if (test) Render.draw(); else go();
})();
