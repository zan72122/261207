/* ============================================================
   部品 60  Touch  ─ 指の入力（汎用：タップとドラッグ、同時に何本でも）
     const t = new PARTS.Touch({ el, camera, down(f), move(f), up(f), tap(f) })
     f = { id, x,y(画面 px), ray, start:{x,y}, moved, data }  … f.on(y) で高さ y の水平面との交点
   タップ判定はゆるい（指が少しすべっても、長めに押してもよい）
   ============================================================ */
PARTS.Touch = class {
  constructor({ el, camera, down, move, up, tap, slop = 26 }) {
    const F = this.f = new Map(), rc = new THREE.Raycaster(), nd = new THREE.Vector2(), aim = f => { const b = el.getBoundingClientRect(); nd.set((f.x - b.left) / b.width * 2 - 1, -(f.y - b.top) / b.height * 2 + 1); rc.setFromCamera(nd, camera); f.ray = rc.ray.clone(); f.far = Math.max(f.far, Math.hypot(f.x - f.start.x, f.y - f.start.y)); f.moved = f.far > slop; };
    const mk = e => { const f = { id: e.pointerId, x: e.clientX, y: e.clientY, start: { x: e.clientX, y: e.clientY }, far: 0, t0: performance.now(), data: {} }; f.on = y => { const r = f.ray, k = (y - r.origin.y) / r.direction.y; return r.origin.clone().addScaledVector(r.direction, k); }; return f; };
    el.addEventListener('pointerdown', e => { e.preventDefault(); try { el.setPointerCapture(e.pointerId); } catch (_) { } const f = mk(e); F.set(f.id, f); aim(f); down && down(f); }); el.addEventListener('pointermove', e => { const f = F.get(e.pointerId); if (!f) return; e.preventDefault(); f.x = e.clientX; f.y = e.clientY; aim(f); move && move(f); });
    const end = e => { const f = F.get(e.pointerId); if (!f) return; F.delete(f.id); if (e.type === 'pointerup') { f.x = e.clientX; f.y = e.clientY; aim(f); } if (!f.moved && tap && e.type === 'pointerup') tap(f); up && up(f); }; for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, end); for (const n of ['touchstart', 'touchmove', 'gesturestart', 'contextmenu', 'dblclick']) document.addEventListener(n, e => e.preventDefault(), { passive: false });
  }
};
