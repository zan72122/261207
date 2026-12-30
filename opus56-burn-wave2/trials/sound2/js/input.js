/* 指の受け取り。触った瞬間に返事をし、てのひら・すべり・離し忘れでも困らないようにする。
 * 座標は全部、el の左上からの px（画面の外へ出た指は、端に寄せて渡す）。 */
var Input = (() => {
  'use strict';
  const CFG = {
    max: 5,       // 別々に扱う指の数
    palm: 6,      // ほぼ同時にこの数が着いたら、てのひら
    reps: 3,      // てのひらの代表の数
    burst: 60,    // 「ほぼ同時」の幅(ms)。待つのは束の4・5本めだけ。3本めまでは待たせない
    big: 96,      // これより大きい接触(px)も、てのひら（iPad Pro 11 で約1.8cm）
    after: 300, near: 300, // てのひらの着地の続きとみなす時間(ms)と近さ(px)
    twin: 30,     // 2本の指が同じ子に同時に着いたら1回と数える(ms)
    start: 10,    // つかむまでに動く距離(px)
    step: 24,     // 空をなぞる間隔(px)
    out: 30,      // 同じ子へ入り直したと認めるまでに、離れる距離(px)。ふちの震えで連打にしない
    rest: 1500,   // 置きっぱなしの指は、この時間(ms)で席をゆずる
    lost: 8000,   // つかんだまま音さたの無い指は、この時間(ms)で手放す
  };
  const fingers = new Map(), rang = new Map();
  let el, on, box, burst = { t: -1e9, all: [], palm: false }, timer = 0;
  const now = () => performance.now(), far = (a, x, y) => Math.hypot(x - a.x, y - a.y);
  // 呼び先が失敗しても、指の記録はこわさない。失敗は隠さず、あとから投げる
  const say = (k, ...a) => { try { return on[k] && on[k](...a); } catch (e) { setTimeout(() => { throw e; }); } };
  const at = e => [Math.min(box.width, Math.max(0, e.clientX - box.left)), Math.min(box.height, Math.max(0, e.clientY - box.top))];
  const live = () => [...fingers.values()].filter(f => !f.mute && !f.nap);
  const pick = (x, y) => say('pick', x, y) ?? null;

  function ring(f, id, x, y) {
    const l = rang.get(id), t = now();
    if (l && l.k !== f.k && t - l.t < CFG.twin) return;
    rang.set(id, { k: f.k, t }); say('tap', id, x, y);
  }
  function strike(f) {
    f.wait = false; f.id = f.over = pick(f.x, f.y);
    if (f.id === null) stroke(f, f.x, f.y); else ring(f, f.id, f.x, f.y);
  }
  function stroke(f, x, y) {
    const top = !f.sky; if (!top && far(f.sky, x, y) < CFG.step) return;
    f.sky = { x, y }; say('sky', x, y, top);
  }
  /** すべらせた1点。別の子に入った時だけ鳴らす */
  function visit(f, x, y) {
    const id = pick(x, y);
    if (id !== f.over) {
      if (f.over !== null) f.left.set(f.over, { x, y, ok: false });
      const l = f.left.get(id); f.over = id;
      if (id !== null) { f.sky = null; if (!l || l.ok) ring(f, id, x, y); }
    }
    for (const l of f.left.values()) if (far(l, x, y) >= CFG.out) l.ok = true;
    if (id === null) stroke(f, x, y);
  }
  function letGo(f) { const id = f.held; f.held = null; if (id !== null) say('drop', id, f.x, f.y); }
  /** 手放して休ませる。まだ指が触れていて動き出したら、続きから受け取れる */
  function rest(f) { f.nap = true; f.wait = false; letGo(f); }

  function down(e) {
    if (e.pointerType === 'mouse' && e.button) return;
    box = el.getBoundingClientRect(); say('first');
    if (fingers.has(e.pointerId)) finish(fingers.get(e.pointerId), false);
    try { el.setPointerCapture(e.pointerId); } catch (_) { /* できなくても window で受けている */ }
    const t = now(), [x, y] = at(e);
    const f = { k: e.pointerId, type: e.pointerType, x, y, sx: x, sy: y, id: null, over: null, held: null, tried: false, sky: null, left: new Map(), t, moved: t, mute: false, nap: false, wait: false };
    const seats = live(); fingers.set(f.k, f); if (!timer) timer = setInterval(watch, 250);

    const same = t - burst.t <= CFG.burst || (burst.palm && t - burst.t <= CFG.after && burst.all.some(g => fingers.get(g.k) === g && far(g, x, y) < CFG.near)); // 離れたてのひらで、次のばんばんを黙らせない
    if (!same) burst = { t, all: [], palm: false };
    // てのひらは「同時に触れている」数で見分ける。短い間の続けざまの連打は数えない
    burst.all.push(f); const n = burst.palm ? burst.all.length : burst.all.filter(g => fingers.get(g.k) === g).length;
    if (n >= CFG.palm || Math.max(e.width || 0, e.height || 0) >= CFG.big) burst.palm = true;
    if (burst.palm) for (const g of burst.all) if (g.wait) { g.wait = false; g.mute = true; }
    if (burst.palm && n > CFG.reps) { f.mute = true; return; }
    if (seats.length >= CFG.max) {
      const idle = seats.find(g => g.held === null && t - g.moved > CFG.rest);
      if (idle) rest(idle); else { f.mute = true; return; }
    }
    if (n > CFG.reps) { f.wait = true; const b = burst; setTimeout(() => b.all.forEach(g => g.wait && strike(g)), CFG.burst - (t - b.t)); return; }
    strike(f);
  }

  function move(e) {
    const f = fingers.get(e.pointerId); if (!f) return;
    if (f.type !== 'touch' && !e.buttons) return finish(f, true); // 窓の外で離された
    f.t = now(); if (f.mute) return;
    const [x, y] = at(e), d = far(f, x, y);
    if (f.wait) { f.x = x; f.y = y; return; }
    if (f.held !== null) { f.x = x; f.y = y; say('move', f.held, x, y); return; }
    if (d < 4) return; f.moved = f.t;
    if (f.nap) {
      if (d < CFG.start || live().length >= CFG.max) return;
      Object.assign(f, { nap: false, tried: false, sx: f.x, sy: f.y, sky: null }); f.id = f.over = pick(f.x, f.y);
    }
    if (f.id !== null && !f.tried) {
      if (Math.hypot(x - f.sx, y - f.sy) < CFG.start) return;
      f.tried = true;
      // つかむ位置は「触った所」で渡す。おもちゃと指のずれが、つかんだ瞬間に飛ばない
      if (!live().some(g => g.held === f.id) && say('grab', f.id, f.sx, f.sy)) { f.held = f.id; f.x = x; f.y = y; say('move', f.held, x, y); return; }
    }
    // 速い指は1回で大きく飛ぶ。間を細かくたどり、通りすぎた子を鳴らしそこねない
    const n = Math.min(24, Math.ceil(d / 12)), x0 = f.x, y0 = f.y;
    for (let i = 1; i <= n; i++) visit(f, x0 + (x - x0) * i / n, y0 + (y - y0) * i / n);
    f.x = x; f.y = y;
  }

  function finish(f, ok) { fingers.delete(f.k); if (f.wait && ok) strike(f); f.wait = false; letGo(f); }
  function up(e) {
    const f = fingers.get(e.pointerId), ok = e.type === 'pointerup';
    if (f) { if (ok) [f.x, f.y] = at(e); finish(f, ok); }
    if (ok) say('first'); // iPad は「離した時」にしか音の開始を許さないことがある
  }
  function watch() {
    const t = now(); for (const f of fingers.values()) if (f.held !== null && t - f.t > CFG.lost) rest(f);
    if (!fingers.size) { clearInterval(timer); timer = 0; }
  }
  const clear = keep => { for (const f of [...fingers.values()]) if (f !== keep && f.type === 'touch') finish(f, false); };
  /** 指の本数の本当の答えは touches にある。離した通知を聞きのがした指を、ここで片づける */
  function touch(e) {
    if (e.cancelable) e.preventDefault();
    if (e.type === 'touchend') say('first');
    if (e.type !== 'touchstart' && !e.touches.length) clear();
    if (e.type === 'touchstart' && e.touches.length === 1) clear([...fingers.values()].pop());
  }

  return {
    CFG,
    attach(target, handlers) {
      el = target; on = handlers; box = el.getBoundingClientRect();
      const stop = e => { if (e.cancelable) e.preventDefault(); }, hard = { passive: false };
      for (const n of [document.documentElement, document.body, el]) for (const [k, v] of [['touch-action', 'none'], ['overscroll-behavior', 'none'], ['user-select', 'none'], ['-webkit-user-select', 'none'], ['-webkit-touch-callout', 'none'], ['-webkit-tap-highlight-color', 'transparent']]) n.style.setProperty(k, v);
      el.addEventListener('pointerdown', down);
      // 指が el の外へ出ても、つかまえそこねても届くように window で受ける
      addEventListener('pointermove', move, true); addEventListener('pointerup', up, true); addEventListener('pointercancel', up, true);
      for (const k of ['touchstart', 'touchmove', 'touchend', 'touchcancel']) el.addEventListener(k, touch, hard);
      for (const k of ['touchmove', 'gesturestart', 'gesturechange', 'gestureend', 'contextmenu', 'selectstart', 'dragstart', 'dblclick']) document.addEventListener(k, stop, hard);
      const leave = () => { for (const f of [...fingers.values()]) finish(f, false); };
      document.addEventListener('visibilitychange', () => document.hidden && leave()); addEventListener('pagehide', leave);
    },
    /** つかんでいる物を全部手放す（段階が変わる時などに） */
    release() { for (const f of fingers.values()) rest(f); },
    get count() { return live().length; },
  };
})();
