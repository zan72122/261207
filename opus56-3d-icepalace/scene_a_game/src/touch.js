// 指の操作: 5歳児の指のため。ずれたタップ・長く押す指・手のひら・2本目の指を、気持ちのよい方へ受けとる
// 長さは画面の短い辺834pxの時の値（小さい画面では比例して縮む）。時間はミリ秒
const TAP = 44, STILL = 22, LOOK = 15, QUICK = 450, LONG = 550, WALK = ' floor water flower lotus drop ';
export function buildTouch(cv, G) {
  const P = new Map(), K = () => Math.max(.5, Math.min(1.3, Math.min(innerWidth, innerHeight) / 834)), Z = { P, look: null, hold: null }; let hT = 0, gT = 0;
  /* 出来事の時刻: 画面が一瞬止まっても、指が本当に動いた時刻で見る */ const tm = e => { const n = performance.now(), t = e.timeStamp; return t > 0 && Math.abs(n - t) < 5000 ? t : n; };
  const stale = h => { const o = h.o; return o && (h.id == 'drop' ? o.m : h.id == 'bud' ? o.st != 2 : h.id == 'mound' ? o.st : h.id == 'flake' ? !o.on : 'lily swan unicorn'.includes(h.id) && o.st); };
  /* 押した瞬間に見えていた物へ返事をする（歩く間や見回しの始めに画面が動いても、ねらった物に当たる） */
  const tap = p => { let h = p.h; if (!h || stale(h)) h = G.hit(p.x0, p.y0); const H = G.hit; G.hit = () => h; try { return G.tap(p.x0, p.y0); } finally { G.hit = H; } };
  const calm = () => { G.cam.vy = G.cam.vp = 0; }, endLook = () => { Z.look = null; if (G.cam) G.cam.dragging = false; };
  /* 見回しかけた指が、タップだった時: 勢いを消し、カメラの「しばらく追わない」も元へ戻す */ const undo = p => { if (Z.look !== p) return; endLook(); calm(); if (p.hold0 != null) G.cam.hold = p.hold0; };
  const only = (p, old) => { for (const q of P.values()) if (q !== p && !(old && q.t > p.t)) { if (Z.look === q) { endLook(); calm(); } if (Z.hold === q) Z.hold = null; q.m = 'dead'; } };
  const drop = (p, cancel) => { P.delete(p.id); if (Z.look === p) { endLook(); if (cancel) calm(); } if (Z.hold === p) { Z.hold = null; if (cancel && G.actor) G.actor.stop(); } /* 見回しを次の指へ引きつぐ */ if (!cancel) for (const q of P.values()) if (q.re) { q.re = 0; q.m = 'done'; q.fired = 1; q.ax = q.x; q.ay = q.y; } };
  Z.clear = () => { for (const p of [...P.values()]) drop(p, 1); };
  Z.down = e => { e.preventDefault(); G.audio && G.audio.start(); if (e.pointerType == 'mouse' && e.button) return; const t = tm(e), k = K(), x = e.clientX, y = e.clientY;
    /* 1本目の指が付いた時に、まだ残っている指があれば、離した知らせが届かなかった指。片付ける */ if (e.isPrimary) for (const q of [...P.values()]) if (q.pt == e.pointerType) drop(q, 1); if (P.has(e.pointerId)) drop(P.get(e.pointerId), 1);
    const p = { id: e.pointerId, pt: e.pointerType, x, y, x0: x, y0: y, ax: x, ay: y, t, lt: t, mv: 0, age: 0, m: 'new', n: 0, h: G.ready ? G.hit(x, y) : null };
    /* 画面のふちを持つ親指と、大きな面で触れた手のひらは、置いたままでは何も起こさない */ p.rest = x < 26 * k || x > innerWidth - 26 * k || y > innerHeight - 18 * k || Math.max(e.width || 0, e.height || 0) > 110 * k;
    for (const q of P.values()) if (q.m != 'dead') { if (t - q.t < 180) { p.m = 'dead'; q.n++; } /* 見回している最中に触れてしまった指 */ else if (Z.look === q && t - q.lt < 250) { p.m = 'dead'; p.re = 1; } }
    P.set(p.id, p); try { cv.setPointerCapture(e.pointerId); } catch (x) { } };
  Z.move = e => { const p = P.get(e.pointerId); if (!p || !G.ready) return; if (e.pointerType == 'mouse' && e.isTrusted && !e.buttons) return drop(p, 1); const k = K(), t = tm(e), dx = e.clientX - p.x, dy = e.clientY - p.y, s0 = Math.hypot(p.x - p.ax, p.y - p.ay); p.x = e.clientX; p.y = e.clientY; p.mv = Math.max(p.mv, Math.hypot(p.x - p.x0, p.y - p.y0)); if (dx || dy) p.lt = t; if (p.m == 'dead' || p.m == 'hold' || !dx && !dy) return; const s = Math.hypot(p.x - p.ax, p.y - p.ay), A = LOOK * k, B = TAP * k;
    if (Z.look !== p) { if (s <= A) return; if (Z.look) { p.m = 'dead'; return; } if (P.size > 1) only(p); Z.look = p; p.m = 'look'; p.hold0 = G.cam.hold; p.cr = 1; }
    /* まだタップかもしれない間は、画面をそっと動かしはじめる。飛ばず、タップだった時も、ほとんど動いていない */
    if (!p.free) { const F = q => q < A ? 0 : q < B ? (q - A) ** 2 / (2 * (B - A)) : q - (A + B) / 2, late = p.fired || t - p.t > QUICK && p.mv > STILL * k; if (s >= B) p.free = 1; let g = Math.abs(s - s0) > .5 ? (F(s) - F(s0)) / (s - s0) : Math.min(1, Math.max(0, (s - A) / (B - A))); if (late) { p.g = Math.min(1, (p.g || .3) + .12); g = Math.max(g, p.g * (p.cr && s > s0 ? Math.min(1, (s - A) / (s - s0)) : 1)); if (p.g >= 1) p.free = 1; } p.cr = 0; if (!p.free && !late && (G.cam.intro > 0 || G.cam.cine)) return; G.cam.dragging = true; G.cam.drag(dx * g, dy * g); } else { G.cam.dragging = true; G.cam.drag(dx, dy); }
    G.play.idle = Math.min(G.play.idle, 1); };
  Z.up = e => { const p = P.get(e.pointerId); if (!p) return; G.audio && G.audio.start(); const t = tm(e), k = K(), age = t - p.t; if (e.type != 'pointerup') return drop(p, 1); p.mv = Math.max(p.mv, Math.hypot(e.clientX - p.x0, e.clientY - p.y0)); const is = G.ready && !p.fired && p.m != 'dead' && (age <= QUICK && p.mv <= TAP * k || p.mv <= STILL * k && !p.rest && p.n < 2 && p.age < LONG + 100);
    if (is) undo(p); /* 指を止めてから離したら、画面も流れない */ else if (Z.look === p && t - p.lt > 70) calm(); drop(p); if (is) { /* 前から置いてあった指はもう数えない。あとから来た指（両手でかわるがわる）は生かす */ only(p, 1); tap(p); } };
  /* 毎コマ: 押し続けた指への返事と、指の下へ歩き続ける */
  Z.step = ms => { const k = K(), d = Math.min(ms, 80); for (const p of P.values()) if (!p.fired && !p.free && (p.m == 'new' || p.m == 'look')) { p.age += d; if (p.age < LONG || p.mv > STILL * k || p.rest || p.n > 1 || Z.hold || Z.look && Z.look !== p) continue; undo(p); p.fired = 1; p.m = 'done'; p.ax = p.x; p.ay = p.y; only(p); const id = tap(p); if (WALK.includes(` ${id} `)) { p.m = 'hold'; Z.hold = p; hT = -160; gT = 0; } break; }
    const p = Z.hold; if (!p) return; G.play.idle = Math.min(G.play.idle, 0); gT -= d; if ((hT += d) < 100) return; hT = 0; const h = G.hit(p.x, p.y), A = G.actor; if (!h || h.id == 'princess' || h.id == 'butterfly') return; const x = Math.max(-3.95, Math.min(4.1, h.x)), z = Math.max(-5.6, Math.min(5.9, h.z)), st = h.o && h.o.H ? h.o.R + .6 : 0; if (Math.hypot(x - A.x, z - A.z) < .32 + st) return; A.goal = [x, z, st || .08]; A.face = null; if (gT < 0 && G.ground.glowAt) { gT = 420; G.ground.glowAt(x, z, .24, .6); } };
  cv.addEventListener('pointerdown', Z.down); cv.addEventListener('pointermove', Z.move); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(n, Z.up); addEventListener('blur', Z.clear); addEventListener('pagehide', Z.clear);
  return Z;
}
