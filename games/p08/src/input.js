// One finger, made for a five-year-old: forgiving taps, drags that never jump, and nothing left behind by palms or interruptions.
const TAP = [[14, 350], [24, 450], [10, 900]];          // [most movement px, longest ms]: a tap, a tap that slid, a slow careful press
const SLOP = 8, PALM = 90, RESTING = 700;
export function createInput(dom, { onTap, onDrag, onDown, onUp, onGesture } = {}) {
  let id = null, x0 = 0, y0 = 0, x = 0, y = 0, far = 0, t0 = 0, moved = 0, mx = 0, my = 0, dragging = false, kind = ''; const now = () => performance.now(), off = [], ignored = new Set();
  const on = (el, ev, f, o) => { el.addEventListener(ev, f, o); off.push(() => el.removeEventListener(ev, f, o)); }, local = e => { const r = dom.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const st = dom.style; st.touchAction = 'none'; st.userSelect = st.webkitUserSelect = 'none'; st.webkitTouchCallout = 'none'; st.webkitTapHighlightColor = 'transparent';
  const stop = (tap = false) => { if (id === null) return; const i = id; id = null; try { if (dom.hasPointerCapture?.(i)) dom.releasePointerCapture(i); } catch { } onUp?.({ dragged: dragging, tap }); dragging = false; };
  const palm = e => e.pointerType === 'touch' && Math.max(e.width || 0, e.height || 0) > PALM;
  on(dom, 'pointerdown', e => {
    if (e.pointerType === 'mouse' && e.button !== 0) return; if (e.cancelable) e.preventDefault(); if (palm(e)) { ignored.add(e.pointerId); return; }
    if (id !== null) {                                    // a second finger: ignored, unless the first is only a hand resting on the glass
      if (now() - moved > RESTING && now() - t0 > RESTING && far < SLOP) { ignored.add(id); stop(); } else { ignored.add(e.pointerId); return; }
    }
    id = e.pointerId; kind = e.pointerType; [x0, y0] = [x, y] = [mx, my] = local(e); far = 0; t0 = moved = now(); dragging = false; try { dom.setPointerCapture?.(id); } catch { } onDown?.(x, y);
  });
  on(dom, 'pointermove', e => {
    if (e.pointerId !== id) return; if (kind === 'mouse' && e.buttons === 0) return stop(); if (palm(e)) { ignored.add(id); return stop(); }
    const [nx, ny] = local(e); if (nx === x && ny === y) return; const d = Math.hypot(nx - x0, ny - y0); if (d > far) far = d; if (Math.hypot(nx - mx, ny - my) > 4) { moved = now(); mx = nx; my = ny; }      // trembling is not moving
    if (!dragging) { if (d <= SLOP) return; dragging = true; x = x0 + (nx - x0) * SLOP / d; y = y0 + (ny - y0) * SLOP / d; }   // only the slop is swallowed: the view starts without a jump
    const ex = nx - x, ey = ny - y; x = nx; y = ny; onDrag?.(ex, ey);
  });
  on(dom, 'pointerup', e => {
    ignored.delete(e.pointerId); if (e.pointerId !== id) return; const dt = now() - t0, [ux, uy] = local(e); far = Math.max(far, Math.hypot(ux - x0, uy - y0)); const tap = TAP.some(([m, t]) => far <= m && dt <= t), px = x0, py = y0;
    stop(tap); if (tap) onTap?.(px, py);                  // where the finger first touched is what the child aimed at
  });
  const lost = e => { ignored.delete(e.pointerId); if (e.pointerId === id) stop(); }; on(dom, 'pointercancel', lost); on(dom, 'lostpointercapture', lost);
  const reset = () => { ignored.clear(); stop(); }, w = window, hid = () => { if (document.hidden) reset(); };
  on(w, 'blur', reset); on(w, 'pagehide', reset); on(w, 'orientationchange', reset); on(w, 'resize', reset); on(document, 'visibilitychange', hid); if (w.screen?.orientation?.addEventListener) on(w.screen.orientation, 'change', reset);
  // Safari: no magnifier, selection, callout, page scroll, pinch or double-tap zoom
  const no = e => { if (e.cancelable) e.preventDefault(); }, np = { passive: false }; for (const ev of ['touchstart', 'touchmove', 'gesturestart', 'gesturechange', 'gestureend', 'dblclick', 'contextmenu', 'selectstart', 'dragstart', 'wheel']) on(dom, ev, no, np);
  for (const ev of ['gesturestart', 'gesturechange', 'contextmenu']) on(document, ev, no, np); on(document, 'touchmove', e => { if (e.touches?.length > 1) no(e); }, np);
  if (onGesture) for (const ev of ['touchend', 'mouseup', 'keydown']) on(w, ev, () => onGesture());                 // the events in which iOS lets sound begin
  return { reset, dispose() { reset(); off.forEach(f => f()); }, get active() { return id !== null; }, get dragging() { return dragging; } };
}
