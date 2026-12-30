// ページの中で動く測定係。改良前と改良後の同じ窓口（canvas への PointerEvent）に、同じ操作を同じ順で流す。
// ・時計は仮想（performance.now を差し替える）。待ち時間なしで、押した長さを正確に再現する
// ・世界は止めておく。触れた相手は印だけ記録し、遊びは進めない
(() => {
  const M = (window.__M = {}), a = window.__game, g = a.game, I = a.input, cam = a.cam, cv = document.getElementById('c');
  const W = innerWidth, H = innerHeight, NEW = !!I.g; let VT = 1e6; performance.now = () => VT;
  const rng = (s) => { s = (s * 2654435761) % 2147483647 || 7; const f = () => (s = (s * 48271) % 2147483647) / 2147483647; for (let i = 0; i < 5; i++) f(); return f; };
  // ---- 記録
  let LATE = false, upXY = [0, 0]; const DEF = NEW && JSON.parse(JSON.stringify(I.g.opt)); let O; const clear = () => (O = { taps: [], yaw: 0, pitch: 0, zoom: 0, px: 0, py: 0, pan: 0, grab: 0 }); clear();
  const lab = (o) => { const p = a.rig.p; return Math.hypot(o[0] - p[0], o[2] - p[2]) < 1e-6 ? 'princess' : o.map((v) => v.toFixed(3)).join(','); };
  let hit = null; const T0 = a.targets.bind(a); a.targets = (test) => T0((o, r, f, pri) => { const l = lab(o); test(o, r, () => { hit = l; }, pri); });
  g.walk = () => { hit = 'ground'; }; g.chase = () => {}; g.mark = () => {}; g.emit = () => {}; a.daily.tapField = () => false; a.audio.unlock = () => {};
  const wrap = (n, f) => { const q = I[n].bind(I); I[n] = (...x) => { f(...x); return q(...x); }; };
  wrap('orbit', (x, y) => { O.yaw += x; O.pitch += y; }); wrap('zoom', (f) => { O.zoom += Math.log(f); }); wrap('pan', (x, y) => { O.px += x; O.py += y; O.pan = Math.hypot(O.px, O.py); }); // 行って戻った分は数えない
  { const q = I.tap.bind(I); I.tap = (...x) => { hit = null; if (LATE && typeof x[0] === 'object') x = [I.pick(...upXY)]; /* 比べるときだけ：離した位置で決める */ const r = q(...x); O.taps.push(hit); return r; }; }
  if (NEW) { const G0 = a.grabs.bind(a), no = () => {}; a.grabs = (test) => G0((o, r, th) => test(o, r, { ...th, start: no, move: no, end: no })); } // つかんでも世界は動かさない（改良前後で場面をそろえる）
  if (NEW) { const q = I.grab.bind(I); I.grab = (...x) => { const r = q(...x); if (r) O.grab++; return r; }; const d = I.drop.bind(I); I.drop = (why) => { if (why === 'tap') O.grab--; d(why); }; /* すぐ離してタップに直した分は、つかんだと数えない */ const D0 = I.g.decide.bind(I.g); I.g.decide = (f) => { if (I.g.LOSE) { f.x0 = f.x; f.y0 = f.y; } if (I.g.SOLO) for (const q of I.g.f.values()) if (q !== f) return I.g.pinch(f, q); /* 比べるときだけ：2本触れていたら必ずつまむ操作にする */ D0(f); }; /* 比べるときだけ：閾値までの動きを捨てる */ }
  // ---- 場面：動物のそばに姫を置き、近くにつむじ風を1つ置く
  let S = null; const pose = () => { cam.tyaw = S.yaw; cam.tpitch = S.pitch; cam.tdist = S.dist; cam.pan = [0, 0]; if (NEW) { cam.frozen = cam.catch = false; cam.follow = 1; } };
  M.scene = (seed) => { const R = rng(seed * 31 + 5), L = a.life, r = a.rig, k = ['rab', 'lam', 'brd'][seed % 3]; a.intro = 1; a.dragT = a.panHold = undefined; if (NEW) { I.g.reset(); cam.frozen = cam.catch = false; cam.follow = 1; } /* 前の場面の操作の跡を消す */ g.auto = false; let q = L[k][Math.floor(R() * L[k].length)]; const an = R() * 6.283, x = q.x + Math.cos(an) * 4, z = q.z + Math.sin(an) * 4; r.place(x, z, an); g.idle = 0; g.goal = null; cam.pan = [0, 0]; cam.yaw = cam.tyaw = Math.atan2(r.p[0] - q.x, r.p[2] - q.z) + (R() - 0.5) * 1.6; cam.pitch = cam.tpitch = 0.2 + R() * 0.2; cam.dist = cam.tdist = 6 + R() * 3; for (let i = 0; i < 24; i++) { g.idle = 0; a.step(1 / 30); }
    { const w = g.wisps[0], s = (R() < 0.5 ? -1 : 1) * (0.8 + R() * 3.2), f = -1.5 + R() * 7.5, y = cam.yaw; w.x = w.ax = r.p[0] - Math.sin(y) * f + Math.cos(y) * s; w.z = w.az = r.p[2] - Math.cos(y) * f - Math.sin(y) * s; }
    cam.matrices(W, H); S = { yaw: cam.tyaw, pitch: cam.tpitch, dist: cam.tdist };
    const probe = (x, y) => { clear(); I.tap(x, y); const h = O.taps[0]; clear(); return h; }, c = []; const add = (o, name) => { const s = cam.project(o); if (!s) return; const X = s[0] * W, Y = s[1] * H; if (X < 14 || X > W - 14 || Y < 14 || Y > H - 14) return; if (probe(X, Y) === lab(o)) c.push({ name, l: lab(o), x: X, y: Y }); };
    for (const k of ['rab', 'lam', 'brd']) for (const q of L[k]) if (q.on && !q.fly) add([q.x, q.y + q.h * 0.45, q.z], k); S.pr = null; { const p = r.p, s = cam.project([p[0], p[1] + 0.95, p[2]]); if (s && probe(s[0] * W, s[1] * H) === 'princess') { c.push({ name: 'princess', l: 'princess', x: s[0] * W, y: s[1] * H }); S.pr = [s[0] * W, s[1] * H]; } }
    S.ws = []; for (const w of g.wisps) { const o = [w.x, a.W.H(w.x, w.z) + 1.0, w.z], s = cam.project(o); add(o, 'wisp'); if (s && c.length && c[c.length - 1].l === lab(o)) S.ws.push([s[0] * W, s[1] * H]); }
    const gr = []; for (let i = 0; i < 400 && gr.length < 40; i++) { const x = 14 + R() * (W - 28), y = H * 0.35 + R() * (H * 0.65 - 14); if (probe(x, y) === 'ground') gr.push({ name: 'ground', l: 'ground', x, y }); } S.c = c; S.gr = gr; return { c: c.map((q) => q.name + ' ' + q.x.toFixed(2) + ' ' + q.y.toFixed(2)), gr: gr.length }; };
  // ---- 指の動き。J：ぶれの倍率
  const LN = (R) => Math.min(5000, Math.max(40, Math.exp(4.988 + 1.093 * N(R)))); // 平均266.6・標準偏差404.6ミリ秒の対数正規分布
  const N = (R) => Math.sqrt(-2 * Math.log(R() || 1e-9)) * Math.cos(6.283185 * R()), U = (R, x, y) => x + (y - x) * R();
  // 1本の指：t0 に触れ、dur の間に (x,y) から向き an へ len だけ動く。hold は動き出すまでの間、tail は最後に止まる間
  const finger = (R, J, id, t0, x, y, an, len, dur, hold = 0, tail = 0) => { const e = [[t0, 'pointerdown', id, x, y]], T = hold + dur + tail; let lx = x, ly = y; for (let t = 16.7; t < T; t += 16.7) { const u = Math.min(1, Math.max(0, (t - hold) / dur)), s = u * u * (3 - 2 * u), nx = Math.round((x + Math.cos(an) * len * s + N(R) * 0.5 * J) * 2) / 2, ny = Math.round((y + Math.sin(an) * len * s + N(R) * 0.5 * J) * 2) / 2; if (nx !== lx || ny !== ly) e.push([t0 + t, 'pointermove', id, nx, ny]); lx = nx; ly = ny; } const fx = Math.round((x + Math.cos(an) * len) * 2) / 2, fy = Math.round((y + Math.sin(an) * len) * 2) / 2; if (fx !== lx || fy !== ly) e.push([t0 + T, 'pointermove', id, fx, fy]); e.push([t0 + T + 0.01, 'pointerup', id, fx, fy]); return e; };
  const aim = (R, t) => [t.x + N(R) * 5, t.y + N(R) * 5], one = (R, l) => l[Math.floor(R() * l.length)], target = (R) => (S.c.length && R() < 0.6 ? one(R, S.c) : one(R, S.gr));
  // 何かを触るつもりのない指。4回に3回は画面の左右と下の端（端末を持つ手・机の側の手）、4回に1回は画面のどこか（置いた手）
  const thumb = (R) => { const k = R(); if (k >= 0.75) return [U(R, 100, W - 100), U(R, 100, H - 100)]; const d = U(R, 4, 130); return k < 0.3 ? [d, U(R, H * 0.3, H - 10)] : k < 0.6 ? [W - d, U(R, H * 0.3, H - 10)] : [U(R, 60, W - 60), H - d]; };
  const start = (R) => [U(R, 14, W - 14), U(R, 14, H - 14)], mid = (R) => [W / 2 + N(R) * W * 0.15, H / 2 + N(R) * H * 0.15], TAU = 6.283185, LU = (R, a, b) => a * Math.pow(b / a, R());
  const G = {
    // ---- つもり：タップ
    tap: (R, J) => { const t = target(R), [x, y] = aim(R, t); return { ev: finger(R, J, 1, 0, x, y, R() * TAU, Math.abs(N(R)) * 5 * J, LN(R)), want: [t.l] }; },
    slip: (R, J) => { const t = target(R), [x, y] = aim(R, t); return { ev: finger(R, J, 1, 0, x, y, R() * TAU, U(R, 8, 60) * J, LN(R)), want: [t.l] }; },
    long: (R, J) => { const t = target(R), [x, y] = aim(R, t); return { ev: finger(R, J, 1, 0, x, y, R() * TAU, Math.abs(N(R)) * 8 * J, LU(R, 500, 4000)), want: [t.l] }; },
    restTap: (R, J) => { const t = target(R), [x, y] = aim(R, t), [bx, by] = thumb(R), t0 = U(R, 100, 4000), d = LN(R); return { ev: [...finger(R, J, 1, 0, bx, by, R() * TAU, U(R, 0, 48) * J, t0 + d + U(R, 200, 1500)), ...finger(R, J, 2, t0, x, y, R() * TAU, Math.abs(N(R)) * 5 * J, d)], want: [t.l] }; },
    twoTap: (R, J) => { const t = target(R), [x, y] = aim(R, t), an = U(R, -0.6, 0.6), D = U(R, 40, 260), d = LN(R); return { ev: [...finger(R, J, 1, 0, x, y, R() * TAU, Math.abs(N(R)) * 4 * J, d), ...finger(R, J, 2, U(R, 0, 250), x + Math.cos(an) * D, y + Math.sin(an) * D, R() * TAU, Math.abs(N(R)) * 4 * J, d + U(R, -20, 60))], want: null, count: 1 }; },
    drum: (R, J) => { const t = target(R), u = target(R), [x, y] = aim(R, t), [x2, y2] = aim(R, u), g = U(R, 60, 400), d = g + U(R, 20, 120); return { ev: [...finger(R, J, 1, 0, x, y, R() * TAU, Math.abs(N(R)) * 5 * J, d), ...finger(R, J, 2, g, x2, y2, R() * TAU, Math.abs(N(R)) * 5 * J, U(R, d - g + 10, d - g + 250))], want: [t.l, u.l] }; },
    handOnly: (R, J) => { const [x, y] = thumb(R); return { ev: finger(R, J, 1, 0, x, y, R() * TAU, U(R, 0, 48) * J, LU(R, 300, 8000)), want: [], count: 0, none: 1 }; }, // 端末を持つ手が触れていただけ。何も起きないのが正しい
    // ---- つもり：見回し・拡大
    look: (R, J) => { const [x, y] = start(R), an = R() * TAU, L = U(R, 80, 400); return { ev: finger(R, J, 1, 0, x, y, an, L, U(R, 150, 900)), rot: L }; },
    lookMid: (R, J) => { const [x, y] = mid(R), an = R() * TAU, L = U(R, 80, 400); return { ev: finger(R, J, 1, 0, x, y, an, L, U(R, 150, 900)), rot: L }; },
    nudge: (R, J) => { const [x, y] = start(R), an = R() * TAU, L = U(R, 15, 70); return { ev: finger(R, J, 1, 0, x, y, an, L, U(R, 200, 700)), rot: L }; },
    waitLook: (R, J) => { const [x, y] = start(R), an = R() * TAU, L = U(R, 60, 300); return { ev: finger(R, J, 1, 0, x, y, an, L, U(R, 200, 900), U(R, 300, 2500)), rot: L }; },
    restLook: (R, J) => { const [x, y] = start(R), [bx, by] = thumb(R), an = R() * TAU, L = U(R, 80, 300), t0 = U(R, 100, 4000), d = U(R, 200, 900); return { ev: [...finger(R, J, 1, 0, bx, by, R() * TAU, U(R, 0, 48) * J, t0 + d + U(R, 100, 800)), ...finger(R, J, 2, t0, x, y, an, L, d)], rot: L }; },
    pinch: (R, J) => pinch(R, J, U(R, 0, 150), 0, 0), slowPinch: (R, J) => pinch(R, J, U(R, 150, 4000), 0, 0), tailPinch: (R, J) => pinch(R, J, U(R, 0, 150), U(R, 60, 600), U(R, 3, 60) * J), unevenPinch: (R, J) => pinch(R, J, U(R, 50, 4000), 0, 0, U(R, 0.1, 1)),
    pinchLook: (R, J) => { const q = pinch(R, J, U(R, 0, 150), 0, 0), u = q.ev.splice(q.ev.findIndex((e) => e[1] === 'pointerup' && e[2] === 1), 1)[0], an = R() * TAU, L = U(R, 60, 300), F = finger(R, J, 1, 0, u[3], u[4], an, L, U(R, 200, 900), U(R, 0, 500)).slice(1); return { ev: [...q.ev, ...F.map((e) => [e[0] + u[0] + 0.02, ...e.slice(1)])], rot: L, both: 1 }; }, // つまんだあと、残した1本でそのまま見回す
    anchorPinch: (R, J) => { const cx = U(R, 40, W - 40), cy = U(R, 40, H - 40), an = R() * TAU, D = U(R, 100, 180), L = U(R, 60, 200), t1 = U(R, 20, 4000), d = U(R, 250, 800); return { ev: [...finger(R, J, 1, 0, cx, cy, R() * TAU, U(R, 0, 20) * J, t1 + d + 30), ...finger(R, J, 2, t1, cx + Math.cos(an) * D, cy + Math.sin(an) * D, an, L, d)], zoom: Math.log(D / (D + L)) }; },
    // ---- つもり：物を動かす
    dragWisp: (R, J) => { if (!S.ws.length) return null; const t = one(R, S.ws), L = U(R, 30, 300); return { ev: finger(R, J, 1, 0, t[0] + N(R) * 8, t[1] + N(R) * 8, R() * TAU, L, U(R, 200, 1500)), carry: 1 }; },
    dragPrincess: (R, J) => { if (!S.pr) return null; const L = U(R, 30, 300); return { ev: finger(R, J, 1, 0, S.pr[0] + N(R) * 5, S.pr[1] + N(R) * 8, R() * TAU, L, U(R, 200, 1500)), carry: 1 }; },
  };
  const pinch = (R, J, gap, tail, slip, even = 1) => { const cx = U(R, 250, W - 250), cy = U(R, 230, H - 230), an = R() * TAU, out = R() < 0.5, D0 = out ? U(R, 90, 150) : U(R, 260, 420), D1 = out ? D0 * U(R, 1.5, 2.4) : D0 * U(R, 0.35, 0.65), d = U(R, 250, 800), c = Math.cos(an), s = Math.sin(an), L = (D1 - D0) / 2, A = finger(R, J, 1, 0, cx - (c * D0) / 2, cy - (s * D0) / 2, L > 0 ? an + Math.PI : an, Math.abs(L) * even, d, gap, 0), B = finger(R, J, 2, gap, cx + (c * D0) / 2, cy + (s * D0) / 2, L > 0 ? an : an + Math.PI, Math.abs(L), d, 0, 0);
    if (tail) { const u = B.pop(), q = R() * TAU, x = u[3], y = u[4]; for (let t = 16.7; t < tail; t += 16.7) B.push([u[0] + t, 'pointermove', 2, x + (Math.cos(q) * slip * t) / tail, y + (Math.sin(q) * slip * t) / tail]); B.push([u[0] + tail, 'pointerup', 2, x + Math.cos(q) * slip, y + Math.sin(q) * slip]); } return { ev: [...A, ...B], zoom: Math.log(D0 / (D0 + L * (1 + even))), still: tail ? 1 : 0 }; };
  M.kinds = Object.keys(G);
  const live = new Set(); M.lift = (id) => live.delete(id); // 画面に触れている指。最初の1本だけが isPrimary になる
  const fire = (t, id, x, y, type = 'touch') => { if (t === 'pointerdown') { fire.first = live.size ? fire.first : id; live.add(id); } else if (t !== 'pointermove') { live.delete(id); upXY = [x, y]; } return cv.dispatchEvent(new PointerEvent(t, { isPrimary: fire.first === id, pointerId: id, pointerType: type, clientX: x, clientY: y, button: t === 'pointermove' ? -1 : 0, buttons: t === 'pointerup' ? 0 : 1, bubbles: true, cancelable: true })); };
  const zero = () => { if (NEW) I.g.reset(); else { I.p.clear(); I.moved = I.multi = false; } pose(); clear(); };
  const play = (ev) => { const t0 = VT; ev.sort((p, q) => p[0] - q[0]); for (const e of ev) { VT = t0 + e[0]; fire(e[1], e[2], e[3], e[4]); } VT += 3000; };
  // ---- 判定。画面のピクセルに直して見る（回した量は指の動いた長さと同じ単位）
  const judge = (q) => { const rot = Math.hypot(O.yaw, O.pitch), camMoved = rot > 3 || Math.abs(O.zoom) > 0.02 || O.pan > 3;
    if (q.none) return O.taps.length ? '余分なタップ' : camMoved || O.grab ? 'カメラ' : 'ok';
    if (q.want || q.count) { if (O.grab) return 'つかんだ'; if (camMoved) return 'カメラ'; const n = q.count || q.want.length; if (O.taps.length < n) return O.taps.length ? '一部だけ' : '無反応'; if (O.taps.length > n) return '余分なタップ'; return !q.want || q.want.every((w, i) => w === O.taps[i]) ? 'ok' : '別の物'; }
    if (O.taps.length) return 'タップ'; if (q.carry) return O.grab && !camMoved ? 'ok' : camMoved ? 'カメラ' : '無反応'; if (O.grab) return 'つかんだ';
    if (q.rot) { if (Math.abs(O.zoom) > 0.1 && !q.both) return '別のカメラ操作'; if (rot < 1) return O.pan > 3 ? '別のカメラ操作' : '無反応'; return rot < q.rot * 0.5 ? '半分以下' : 'ok'; }
    if (Math.abs(O.zoom) < 0.02) return rot > 3 ? '別のカメラ操作' : '無反応'; if (O.zoom * q.zoom < 0 || Math.abs(O.zoom) < Math.abs(q.zoom) * 0.5) return '半分以下'; if (rot > (q.still ? 8 : 25)) return '余分な回転'; return 'ok'; };
  const setT = (o) => { if (!o) return; if (NEW) { Object.assign(I.g.opt, JSON.parse(JSON.stringify(DEF))); if (o.D != null) I.g.opt.slop.touch = o.D; if (o.T != null) I.g.opt.rest = o.T; for (const k of ['edge', 'rest', 'restEdge', 'together', 'near', 'partner', 'flick', 'settle', 'recent']) if (o[k] != null) I.g.opt[k] = o[k]; I.g.LOSE = !!o.lose; I.g.SOLO = !!o.solo; LATE = !!o.late; } else { window.__D = o.D ?? 11; window.__T = o.T ?? 600; } };
  // sets：試す設定の一覧。n：1場面・1種類あたりの回数
  M.run = ({ seed, scenes, n, sets, kinds = M.kinds }) => { const out = sets.map(() => ({})), sig = []; for (let s = 0; s < scenes; s++) { sig.push(M.scene(seed * 100 + s)); sets.forEach((o, j) => { setT(o); for (const k of kinds) { const R = rng(seed * 7919 + s * 131 + M.kinds.indexOf(k) * 17 + 1); for (let i = 0; i < n; i++) { const q = G[k](R, o.J ?? 1); if (!q) break; zero(); play(q.ev); const r = judge(q), z = (out[j][k] = out[j][k] || {}); z[r] = (z[r] || 0) + 1; } } }); } zero(); return { out, sig }; };
  M.list = ({ seed, scenes, n, kinds }) => { const l = []; for (let s = 0; s < scenes; s++) { M.scene(seed * 100 + s); for (const k of kinds) { const R = rng(seed * 7919 + s * 131 + M.kinds.indexOf(k) * 17 + 1); for (let i = 0; i < n; i++) { const q = G[k](R, 1); if (q) l.push({ k, ...q }); } } } return l; };
  M.one = (q) => { zero(); play(q.ev.map((e) => [...e])); return judge(q); }; M.judge = judge; M.zero = zero; M.obs = () => O; M.fire = fire; M.tick = (ms) => (VT += ms); M.clear = clear; M.S = () => S; M.setT = setT; M.realClock = () => { zero(); delete performance.now; if (NEW) I.g.last = null; /* 仮想の時刻の記憶を消す。実機では時計は逆戻りしない */ };
})();
