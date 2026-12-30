// さわり方は二つだけ。軽くさわる＝そこへ行く・それをする。ひっぱる＝見まわす・手をひく・なでる
// 指は一本ずつ別に覚える。画面を持つ手の指が端に触れたままでも、ほかの指でさわれる。ひっぱるのは一度に一本だけ
export class Input {
  constructor(el, h) { this.h = h; this.P = new Map(); this.own = null; el.style.touchAction = 'none'; const P = this.P, xy = e => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    el.addEventListener('pointerdown', e => { e.preventDefault(); h.wake?.(); const [x, y] = xy(e); try { el.setPointerCapture(e.pointerId); } catch {} P.set(e.pointerId, { id: e.pointerId, x, y, sx: x, sy: y, t: performance.now(), moved: 0, drag: false, ...(h.down?.(x, y) || {}) }); });
    el.addEventListener('pointermove', e => { const p = P.get(e.pointerId); if (!p) return; const [x, y] = xy(e), dx = x - p.x, dy = y - p.y; p.x = x; p.y = y; p.moved = Math.max(p.moved, Math.hypot(x - p.sx, y - p.sy)); if (!p.drag) { if (p.moved < 14 || (p.moved < 28 && performance.now() - p.t < 110) || (this.own && P.has(this.own.id))) return; p.drag = true; this.own = p; h.start?.(p); } h.drag?.(p, dx, dy); });
    const up = e => { const p = P.get(e.pointerId); if (!p) return; P.delete(e.pointerId); if (p.drag) { this.own = null; h.end?.(p); } else if (e.type === 'pointerup' && p.moved < 28) h.tap?.(p.sx, p.sy); }; for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(n, up); el.addEventListener('contextmenu', e => e.preventDefault()); for (const n of ['gesturestart', 'gesturechange', 'dblclick']) document.addEventListener(n, e => e.preventDefault(), { passive: false }); }
  clear() { for (const p of this.P.values()) if (p.drag) this.h.end?.(p); this.P.clear(); this.own = null; }
}
