// さわり方は二つだけ。軽くさわる＝そこへ行く・それをする。ひっぱる＝見まわす・手をひく・なでる
export class Input {
  constructor(el, h) { this.h = h; this.p = null; el.style.touchAction = 'none'; const xy = e => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    el.addEventListener('pointerdown', e => { e.preventDefault(); h.wake?.(); if (this.p) return; const [x, y] = xy(e); try { el.setPointerCapture(e.pointerId); } catch {} this.p = { id: e.pointerId, x, y, sx: x, sy: y, t: performance.now(), moved: 0, mode: null }; this.p.mode = h.down?.(x, y) || null; });
    el.addEventListener('pointermove', e => { const p = this.p; if (!p || e.pointerId !== p.id) return; const [x, y] = xy(e), dx = x - p.x, dy = y - p.y; p.x = x; p.y = y; p.moved = Math.max(p.moved, Math.hypot(x - p.sx, y - p.sy)); if (p.moved > 14 || p.drag) { if (!p.drag) { p.drag = true; h.start?.(p); } h.drag?.(p, dx, dy); } });
    const up = e => { const p = this.p; if (!p || e.pointerId !== p.id) return; this.p = null; if (p.drag) h.end?.(p); else if (e.type === 'pointerup') h.tap?.(p.sx, p.sy); }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); el.addEventListener('contextmenu', e => e.preventDefault()); for (const n of ['gesturestart', 'gesturechange', 'dblclick']) document.addEventListener(n, e => e.preventDefault(), { passive: false }); }
}
