// 触って見回す：1本指=回り込み、2本指=寄り引き。画質は実測の1コマ時間で自動調整。数字キーで納品画角へ
import { shotCam } from './shots.js';
export function controls(app, cv) {
  const r = app.r, w = app.w; let yaw = 0.33, pit = 0.10, dist = 14, zoom = 1, cam = null; const ptr = new Map(); let pinch = 0, last = performance.now(), ema = 20, n = 0, idle = 0;
  const target = () => [r.prPos[0], r.prPos[1] + 1.2, r.prPos[2]];
  const upd = () => { if (cam) { r.setCam(cam); return; } const t = target(), x = t[0] + Math.sin(yaw) * Math.cos(pit) * dist, z = t[2] + Math.cos(yaw) * Math.cos(pit) * dist, y = Math.max(w.T.heightAt(x, z) + 0.5, t[1] + Math.sin(pit) * dist); r.setCam({ eye: [x, y, z], target: [t[0], t[1] - 0.02 * dist, t[2]], fov: 42 }); };
  cv.addEventListener('pointerdown', (e) => { ptr.set(e.pointerId, [e.clientX, e.clientY]); cam = null; idle = 0; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', (e) => { if (!ptr.has(e.pointerId)) return; const o = ptr.get(e.pointerId); ptr.set(e.pointerId, [e.clientX, e.clientY]); const P = [...ptr.values()]; if (P.length === 1) { yaw -= (e.clientX - o[0]) * 0.005; pit = Math.min(1.3, Math.max(-0.12, pit + (e.clientY - o[1]) * 0.004)); } else { const d = Math.hypot(P[0][0] - P[1][0], P[0][1] - P[1][1]); if (pinch) dist = Math.min(400, Math.max(1.6, (dist * pinch) / d)); pinch = d; } upd(); });
  const end = (e) => { ptr.delete(e.pointerId); pinch = 0; }; cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
  cv.addEventListener('wheel', (e) => { e.preventDefault(); cam = null; dist = Math.min(400, Math.max(1.6, dist * Math.exp(e.deltaY * 0.001))); upd(); }, { passive: false });
  addEventListener('keydown', (e) => { const k = Object.keys(app.shots)[+e.key - 1]; if (k) { cam = shotCam(w, k); r.showPrincess = !cam.hide; upd(); } });
  addEventListener('resize', () => { const s = Math.min(devicePixelRatio || 1, 1.5); r.resize(Math.round(innerWidth * s), Math.round(innerHeight * s)); upd(); });
  const loop = async (t) => { const dt = Math.min(0.05, (t - last) / 1000); ema += (t - last - ema) * 0.05; last = t; r.step(Math.max(0.001, dt)); r.render(); await r.d.queue.onSubmittedWorkDone(); if (++n % 90 === 0) { const s = r.q; let c = 0; if (ema > 26 && s.dens > 0.25) { s.dens *= 0.8; c = 1; } else if (ema < 15 && s.dens < 1) { s.dens = Math.min(1, s.dens * 1.1); c = 1; } if (ema > 45 && s.scale > 0.55) { s.scale *= 0.85; r.resize(cv.width, cv.height); } if (ema > 30 && n >= 180 && r.skyHi !== false) r.skyHi = false; if (c) r.dirty = true; } if (!r.lost) requestAnimationFrame(loop); };
  // 画角の小さなボタン（撮影時は controls を呼ばないので画面に出ない）
  const bar = document.createElement('div'); bar.style.cssText = 'position:fixed;left:0;right:0;bottom:max(12px,env(safe-area-inset-bottom));display:flex;gap:6px;justify-content:center;flex-wrap:wrap;pointer-events:none';
  for (const [k, t] of [['wide', '全景'], ['princess', '姫'], ['mid', '窪み'], ['far', '村'], ['top', '空から'], ['detail', '花']]) { const b = document.createElement('button'); b.textContent = t; b.style.cssText = 'pointer-events:auto;font:600 14px system-ui,sans-serif;min-height:44px;padding:0 14px;border:0;border-radius:22px;background:oklch(0.97 0.02 20 / .72);color:oklch(0.36 0.09 350)'; b.onclick = () => { cam = shotCam(w, k); r.showPrincess = !cam.hide; upd(); }; bar.append(b); }
  document.body.append(bar);
  cam = shotCam(w, 'wide'); upd(); requestAnimationFrame(loop);
}
