/* 手の合図。白い手ぶくろが、押す・運ぶ・なぞる動きを見せる。文字は使わない。
 * 毎コマ呼んでよい。同じ合図の間は動きを最初からやり直さず、場所だけなめらかに追う。 */
var Hint = (() => {
  'use strict';
  const INK = '#5a4668', N = 11, el = {}, P = [0, 0, 0, 0], G = [0, 0, 0, 0];
  let root, kind = '', next = '', want = 0, vis = 0, T = 0, side = 1, flip = false, tilt = 0, raf = 0, last = 0;
  // 線をまとめて太く引き、上から同じ形を塗る。指の間に余計な線が出ない
  const glove = (id, shapes, lines) => `<g data-p="${id}"><g fill="${INK}" stroke="${INK}" stroke-width="7" stroke-linejoin="round">${shapes}</g><g fill="url(#hintGlove)">${shapes}</g><g fill="none" stroke="#b9a9c9" stroke-width="3.4" stroke-linecap="round">${lines}</g></g>`;
  const cuff = `<rect x="29" y="126" width="62" height="24" rx="11" fill="#ff8a70" stroke="${INK}" stroke-width="3.5"/><path d="M41 134h38" stroke="#ffc2ae" stroke-width="5" stroke-linecap="round"/>`;
  const POINT = glove('point', `<rect x="28" y="2" width="25" height="92" rx="12.5"/><rect x="47" y="49" width="22" height="42" rx="11"/><rect x="64" y="54" width="20" height="40" rx="10"/><rect x="79" y="61" width="18" height="36" rx="9"/><rect x="28" y="66" width="69" height="66" rx="27"/><rect x="11" y="66" width="22" height="50" rx="11" transform="rotate(-32 22 91)"/>`, `<path d="M50 76v12M66.500 79v10M81.500 82v9M36 106q4 9 13 11"/>`);
  const GRAB = glove('grab', `<rect x="26" y="44" width="23" height="46" rx="11.500"/><rect x="44" y="38" width="22" height="46" rx="11"/><rect x="61" y="41" width="21" height="46" rx="10.500"/><rect x="77" y="49" width="19" height="42" rx="9.500"/><rect x="27" y="62" width="69" height="70" rx="28"/><rect x="18" y="74" width="23" height="46" rx="11.500" transform="rotate(38 29 97)"/>`, `<path d="M47 66v13M63.500 66v13M79 70v11"/>`);
  const HAND = `<svg viewBox="0 0 110 156" style="display:block;width:100%;height:100%;overflow:visible"><defs><linearGradient id="hintGlove" gradientUnits="userSpaceOnUse" x1="20" y1="20" x2="95" y2="135"><stop offset="0" stop-color="#fff"/><stop offset=".6" stop-color="#fffaf2"/><stop offset="1" stop-color="#e3d7f0"/></linearGradient><radialGradient id="hintShade"><stop offset="0" stop-color="#2a1838" stop-opacity=".34"/><stop offset="1" stop-color="#2a1838" stop-opacity="0"/></radialGradient></defs><ellipse cx="68" cy="106" rx="66" ry="72" fill="url(#hintShade)"/>${cuff}${POINT}${GRAB}</svg>`;
  const DOT = '<svg viewBox="-12 -12 24 24" style="display:block;width:100%;height:100%;overflow:visible"><circle r="8" fill="#fff" stroke="#ffb52e" stroke-width="4"/></svg>';
  const STAR = '<svg viewBox="-12 -12 24 24" style="display:block;width:100%;height:100%;overflow:visible"><path d="M0-11Q1.800-1.800 11 0 1.800 1.800 0 11-1.800 1.800-11 0-1.800-1.800 0-11Z" fill="#fff3b0" stroke="#ffb52e" stroke-width="2" stroke-linejoin="round"/></svg>';
  const box = (css, html = '') => { const d = document.createElement('div'); d.style.cssText = 'position:absolute;left:0;top:0;opacity:0;will-change:transform,opacity;' + css; d.innerHTML = html; root.append(d); return d; };
  const c01 = v => Math.min(1, Math.max(0, v)), ss = (a, b, v) => { v = c01((v - a) / (b - a)); return v * v * (3 - 2 * v); };
  const put = (e, x, y, w, h, o, more = '') => { e.style.opacity = o < .004 ? 0 : o; if (o >= .004) e.style.transform = `translate(${(x - w / 2).toFixed(1)}px,${(y - h / 2).toFixed(1)}px)${more}`; };

  function make() {
    root = document.createElement('div'); root.setAttribute('aria-hidden', 'true');
    root.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;overflow:hidden;pointer-events:none;z-index:20;display:none';
    el.trail = Array.from({ length: N }, () => box('width:22px;height:22px'));
    el.rings = [0, 1].map(() => box('width:100px;height:100px;box-sizing:border-box;border-radius:50%;border:6px solid #fff;box-shadow:0 0 0 4px #ffb52e,inset 0 0 0 3px #ffb52e'));
    el.load = box('width:100px;height:100px;border-radius:50%;background:radial-gradient(circle at 38% 32%,#fff,#ffe9a8 45%,#ffc445);box-shadow:0 0 0 5px rgba(255,255,255,.85)');
    el.hand = box('width:110px;height:156px;transform-origin:0 0', HAND);
    el.point = el.hand.querySelector('[data-p=point]'); el.grab = el.hand.querySelector('[data-p=grab]');
    document.body.append(root);
  }

  /** その瞬間の手：場所、浮き具合、にぎり、濃さ、波紋の始まりの時刻と場所 */
  const ACT = {
    tap(t) { // とん、とん、ひと休み
      const hit = s => ss(s - .17, s, t) * (1 - ss(s + .07, s + .27, t));
      return { x: P[0], y: P[1], lift: 1 - Math.max(hit(.5), hit(.98)), grab: 0, o: 1, rings: [[.5, P[0], P[1]], [.98, P[0], P[1]]] };
    },
    drag(t) { // つかんで、運んで、離す
      const u = ss(.75, 1.95, t), [x, y] = along(u, 'drag');
      return { x, y, u, lift: 1 - ss(.35, .55, t) * (1 - ss(2.15, 2.4, t)), grab: ss(.52, .64, t) * (1 - ss(2.05, 2.15, t)), o: ss(0, .25, t) * (1 - ss(2.45, 2.75, t)), rings: [[.55, P[0], P[1]], [2.1, P[2], P[3]]] };
    },
    sky(t) { // 空を波のようになぞる
      const u = c01((t - .5) / 2.1), e = u * u * (3 - 2 * u) * .5 + u * .5, [x, y] = along(e, 'sky');
      return { x, y, u: e, lift: 1 - ss(.25, .48, t) * (1 - ss(2.6, 2.85, t)), grab: 0, o: ss(0, .25, t) * (1 - ss(2.75, 3.05, t)), rings: [[.48, P[0], P[1]]] };
    },
  };
  const SPAN = { tap: 2, drag: 3.1, sky: 3.6 };
  function along(u, k) {
    const dx = P[2] - P[0], dy = P[3] - P[1], d = Math.hypot(dx, dy), y = P[1] + dy * u;
    return [P[0] + dx * u, k === 'sky' ? y - Math.sin(u * Math.PI * 3) * Math.min(70, d * .13) : y - Math.sin(u * Math.PI) * Math.min(90, d * .22)];
  }

  function step(dt) {
    if (!root) return;
    const W = innerWidth, H = innerHeight, S = Math.min(190, Math.max(96, Math.min(W, H) * .2)), k = S / 156;
    if (kind !== next && vis < .05) { kind = next; T = 0; P.splice(0, 4, ...G); flip = side < 0; el.trail.forEach(e => { e.innerHTML = kind === 'sky' ? STAR : DOT; }); }
    vis += ((want && kind === next ? 1 : 0) - vis) * (1 - Math.exp(-dt * 11));
    if (!want && vis < .01) { vis = 0; kind = ''; root.style.display = 'none'; return; }
    if (!kind) return;
    if (kind === next) { const a = 1 - Math.exp(-dt * 16); for (let i = 0; i < 4; i++) P[i] += (G[i] - P[i]) * a; }
    T += dt; const t = T % SPAN[kind], a = ACT[kind](t);

    // 手が画面からはみ出す側では、反対側から指さす。運ぶ間に裏返らないよう、端に近い方の点で決める
    const X = kind === 'tap' || Math.abs(P[0] - W / 2) > Math.abs(P[2] - W / 2) ? P[0] : P[2];
    flip = X > W * (flip ? .7 : .76); const q = 1 - Math.exp(-dt * 12);
    side += ((flip ? -1 : 1) - side) * q; tilt = -28 - 47 * ss(H - S * 1.25, H - S * .45, a.y);
    const r = tilt * Math.PI / 180, off = a.lift * S * .24, bx = -Math.sin(r) * side, by = Math.cos(r);
    const size = k * (1 + a.lift * .07), gx = 52 * a.grab + 40.5 * (1 - a.grab), gy = 58 * a.grab + 5 * (1 - a.grab);
    el.hand.style.opacity = a.o * vis;
    el.hand.style.transform = `translate(${(a.x + bx * off).toFixed(1)}px,${(a.y + by * off).toFixed(1)}px) scaleX(${side.toFixed(3)}) rotate(${tilt.toFixed(1)}deg) scale(${size.toFixed(3)}) translate(${-gx}px,${-gy}px)`;
    el.point.style.display = a.grab < .5 ? '' : 'none'; el.grab.style.display = a.grab < .5 ? 'none' : '';

    el.rings.forEach((e, i) => { const g = a.rings[i], v = g ? (t - g[0]) / .75 : -1; v > 0 && v < 1 ? put(e, g[1], g[2], 100, 100, (1 - v) * vis, ` scale(${((.25 + 1.15 * (1 - (1 - v) ** 2)) * S / 120).toFixed(3)})`) : put(e, 0, 0, 0, 0, 0); });
    const w = kind === 'drag' ? a.grab : 0; put(el.load, a.x, a.y - S * .1, 100, 100, w * a.o * vis, ` scale(${(S / 190 * (.6 + .4 * w)).toFixed(3)})`);
    el.trail.forEach((e, i) => {
      if (kind === 'tap') return put(e, 0, 0, 0, 0, 0);
      const u = (i + .5) / N, [x, y] = along(u, kind), age = (a.u - u) * 2.4;
      if (kind === 'drag') return put(e, x, y, 22, 22, .85 * a.o * vis * ss(.1, .5, t - u * .3), ` scale(${(.55 + .35 * ss(0, .2, age)).toFixed(3)})`);
      const s = ss(0, .18, age); put(e, x, y - 6 * age, 22, 22, s * vis * (1 - ss(2.9, 3.4, t)), ` scale(${(s * (1.15 + (i % 3) * .35) * (1 + .18 * Math.sin(T * 7 + i * 2))).toFixed(3)}) rotate(${(i % 2 ? 1 : -1) * 12}deg)`);
    });
  }
  function loop(n) { raf = 0; step(Math.min(.05, Math.max(0, (n - last) / 1000))); last = n; if (root.style.display !== 'none' && A.auto) raf = requestAnimationFrame(loop); }
  function show(k, x1, y1, x2, y2) {
    if (![x1, y1, x2, y2].every(Number.isFinite)) return; // カメラの裏などで座標が壊れた時は、前の場所のまま
    if (!root) make();
    G.splice(0, 4, x1, y1, x2, y2); next = k; want = 1;
    if (!kind) { side = (Math.abs(x1 - innerWidth / 2) > Math.abs(x2 - innerWidth / 2) ? x1 : x2) > innerWidth * .76 ? -1 : 1; }
    root.style.display = ''; if (A.auto && !raf) { last = performance.now(); raf = requestAnimationFrame(loop); }
  }
  const A = {
    auto: true, step, // 静止画を撮る時だけ、auto を切って step(秒) で進める
    tap(x, y) { show('tap', x, y, x, y); },
    drag(x1, y1, x2, y2) { show('drag', x1, y1, x2, y2); },
    sky(x1, y1, x2, y2) { show('sky', x1, y1, x2, y2); },
    off() { want = 0; },
    get on() { return !!want; }, get root() { return root; },
  };
  return A;
})();
