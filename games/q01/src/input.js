// 指の入力 → 意図の判定。
// 検証の核：ux.dual（ドラッグと「タップ→置き場をタップ」の両対応）と ux.snap（吸着）を独立に切り替えられる。
//   判定は「見た目の矩形からの距離(px)」で行う。snap=false は見た目どおり（距離0）だけを受け付ける。
import { V, clamp } from './util.js';

export const UX = {
  'dual-snap': { dual: true, snap: true }, 'dual': { dual: true, snap: false }, 'drag-snap': { dual: false, snap: true }, 'drag': { dual: false, snap: false },
};
// 834px高のときの値。画面の高さに比例させる
// enter=宛先の家への吸着 / other=ちがう家への吸着（0＝家そのものに触れたときだけ。近くの家に吸い寄せられる間違いを防ぐ） / keep=いま寄っている家から離れにくくする幅
// 途中で指を離した所から同じ荷物を引っぱり直したとみなす条件：again=離した所からの距離、againT=別の荷物にじかに触れていても続きとみなす秒数
export const SNAP = { item: 46, again: 60, againT: .8, enter: 92, other: 0, keep: 132, bias: 0.55, slop: 16 };

export class Input {
  constructor(el, cam, mode = 'dual-snap') {
    this.el = el; this.cam = cam; this.setMode(mode); this.id = null; this.press = null; this.pt = { x: 0, y: 0 }; this.hover = null; this.v = V(0, 0, 0); this.h = null; this.idle = 0; this.ignored = 0; this.last = null;
    const o = { passive: false };
    el.addEventListener('pointerdown', e => { e.preventDefault(); this.down(e); }, o); el.addEventListener('pointermove', e => { e.preventDefault(); this.move(e); }, o);
    for (const k of ['pointerup', 'pointercancel']) el.addEventListener(k, e => { e.preventDefault(); this.up(e, k === 'pointercancel'); }, o);
    // 「離した」の通知が届かなくても、操作が固まらないようにする
    el.addEventListener('lostpointercapture', e => { if (e.pointerId === this.id) this.release(); }); for (const k of ['blur', 'pagehide']) addEventListener(k, () => this.release()); document.addEventListener('visibilitychange', () => { if (document.hidden) this.release(); });
    document.addEventListener('touchstart', e => { const L = this.late; this.late = null; if (L && e.touches.length === 1 && this.id !== null && this.id !== L.pointerId) { this.release(); this.down(L); } }, o);
    for (const k of ['touchend', 'click']) document.addEventListener(k, () => this.h && this.h.wake());
    for (const k of ['touchstart', 'touchmove', 'touchend', 'gesturestart', 'gesturechange', 'contextmenu', 'dblclick', 'selectstart']) document.addEventListener(k, e => e.preventDefault(), o);
  }
  setMode(m) { this.mode = UX[m] ? m : 'dual-snap'; this.ux = UX[this.mode]; }
  get k() { return innerHeight / 834; }
  project(p) { const v = this.v.copy(p).project(this.cam); return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight, z: v.z }; }
  // 物の見た目の矩形（画面px）
  rect(points) { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const p of points) { const q = this.project(p); a = Math.min(a, q.x); b = Math.min(b, q.y); c = Math.max(c, q.x); d = Math.max(d, q.y); } return [a, b, c, d]; }
  static dist(r, x, y) { return Math.hypot(Math.max(r[0] - x, 0, x - r[2]), Math.max(r[1] - y, 0, y - r[3])); }
  pickItem(x, y) { // どの荷物に触れたか（距離も this.itemD に残す）
    let best = null, bd = 1e9; this.itemD = 0; const had = this.h.held(), lim = this.ux.snap ? SNAP.item * this.k : 0;
    for (const it of this.h.items()) { const r = this.rect(it.points), d = Input.dist(r, x, y), c = Math.hypot(x - (r[0] + r[2]) / 2, y - (r[1] + r[3]) / 2); if (d <= lim && d + c * .05 < bd) { bd = d + c * .05; best = it.item; this.itemD = d; } }
    // 手に持った荷物が、もとあった場所：ここがいちばん近ければ、となりの荷物に持ちかえない（同じ所を2回さわる子のため）
    if (had && this.ux.dual) { const p = this.h.slot(had); if (p) { const r = this.rect(p), d = Input.dist(r, x, y), c = Math.hypot(x - (r[0] + r[2]) / 2, y - (r[1] + r[3]) / 2); if (d <= lim && d + c * .05 < bd) { best = had; this.itemD = d; } } }
    return best;
  }
  pickHouse(x, y, held, current = null) { // どの置き場か。吸着ありなら近くまで広げ、いま寄っている家はさらに離れにくくする
    let best = null, bd = 1e9; const s = this.ux.snap; this.houseD = 1e9;
    for (const h of this.h.targets()) {
      const d0 = Math.min(...h.rects.map(q => Input.dist(this.rect(q), x, y))); const mine = held && h.house.kind === held.kind, lim = s ? (mine ? (h.house === current ? SNAP.keep : SNAP.enter) : SNAP.other * (h.house === current ? 1.5 : 1)) * this.k * (h.scale || 1) : 0; if (d0 > lim) continue;
      const d = s && mine ? d0 * SNAP.bias : d0; if (d < bd) { bd = d; best = h.house; this.houseD = d0; }
    }
    return best;
  }
  down(e) {
    if (this.id !== null) { // 2本目以降の指は無視。ただし先に触れていたのが「何もつかんでいない手のひら」なら、新しい指に主役を譲る
      const P = this.press, held = this.h.held(), x = e.clientX, y = e.clientY, aim = this.h.canGrab() && (this.pickItem(x, y) || (held && this.ux.dual && this.pickHouse(x, y, held)));
      // 置いたままの指（端を持つ親指・手のひら）からは、いつでも新しい指へ主役を譲る。荷物をつかんでいる指からは、動かず .3秒たったときだけ
      if (!P || (P.item ? !P.moved && P.t > .3 && aim : !P.moved || aim)) this.release(); else { this.ignored++; this.late = e; return; }
    }
    this.id = e.pointerId; try { this.el.setPointerCapture(e.pointerId); } catch { } const x = e.clientX, y = e.clientY; this.pt = { x, y }; this.idle = 0; this.hover = null; this.h.touch(x, y);
    let it = this.h.canGrab() ? this.pickItem(x, y) : null; const had = this.h.held();
    // 手に持っているときは、吸着で拾った別の荷物より「家そのもの」を優先する
    if (it && had && this.itemD > 0) { const t = this.pickHouse(x, y, had); if (t && this.houseD < this.itemD) it = null; }
    // 途中で指が離れて、同じ所から引っぱり直した・同じ所を2回さわった：となりの荷物に入れかえず、手の荷物の続きにする
    const L = this.last, cont = !!(had && this.ux.dual && it !== had && L && L.far && (!it || this.itemD > 0 || L.t < SNAP.againT) && Math.hypot(x - L.x, y - L.y) < SNAP.again * this.k); let alt = null; if (cont) { alt = it; it = null; }
    this.press = { x, y, moved: false, item: it, alt, again: !!it && it === had, t: 0 }; if (it) this.h.lift(it, x, y);
  }
  move(e) {
    if (e.pointerId !== this.id || !this.press) return; const x = e.clientX, y = e.clientY; this.pt = { x, y }; this.idle = 0; const P = this.press;
    if (!P.moved && Math.hypot(x - P.x, y - P.y) > SNAP.slop * this.k) { P.moved = true; this.h.dragStart(P); }
    if (P.moved) { const held = this.h.held(); this.hover = held && !this.h.busy() ? this.pickHouse(x, y, held, this.hover) : null; this.h.drag(x, y, this.hover); }
  }
  release() { // 配達も歩きも起こさずに、指を離したことにする
    if (this.id === null) return; const P = this.press, held = this.h.held(); this.id = null; this.press = null; this.hover = null; this.idle = 0; if (!P) return; if (P.moved) this.h.dragEnd(); if (held && (P.moved || P.item)) { this.mark(P.moved ? this.pt : P, P); if (this.ux.dual) this.h.keep('released'); else this.h.giveBack('released'); }
  }
  mark(p, P = p) { this.last = { x: p.x, y: p.y, t: 0, far: Math.hypot(p.x - P.x, p.y - P.y) > 40 * this.k }; } // far=引っぱって運ぶ途中で離した
  up(e, cancel) {
    this.h.wake(); if (e.pointerId !== this.id) return; if (cancel) return this.release(); this.id = null; const P = this.press; this.press = null; this.idle = 0; if (!P) return; const x = e.clientX, y = e.clientY, held = this.h.held(), hv = this.hover; this.hover = null;
    if (P.moved) { this.h.dragEnd(); if (!held) return; const t = this.pickHouse(x, y, held, hv); if (t) this.h.deliver(t, 'drag'); else if (this.ux.dual) { this.mark({ x, y }, P); this.h.keep('drag-released'); } else this.h.giveBack('drag-released'); return; }
    if (P.item && P.again && this.ux.dual) { const t = this.pickHouse(x, y, held); if (t && this.houseD === 0 && t.kind === held.kind) { this.h.deliver(t, 'tap'); return; } } // 掲げた荷物が、宛先の家にじかに重なって見えるとき
    if (P.alt) { this.h.lift(P.alt, x, y); this.mark(P); this.h.keep('tap'); return; } // 引っぱらずにさわっただけなら、その荷物に持ちかえる
    if (P.item) { this.mark(P); if (this.ux.dual) this.h.keep('tap'); else this.h.giveBack('tap'); return; }
    if (held && this.ux.dual) { const t = this.pickHouse(x, y, held); if (t) { this.h.deliver(t, 'tap'); return; } }
    this.h.tap(x, y);
  }
  update(dt) { this.idle += dt; if (this.last) this.last.t += dt; if (this.press) { this.press.t += dt; if (this.press.moved || this.press.item) this.idle = 0; } }
}
