/* ぷにぷに すいかわり
   触る → 形ごと育つ → 中身の色が透ける → ひびを入れる → 中身の見えている実へ連鎖して一斉に割れる。
   割れた断面は空のロープに残り（12個で夜のおまつり＝大すいか）、飛び出したグミは次の実のえさになる。
   大きくひっぱると持ち上がり、離すと重さどおりに落ちる。重さは触り方で決まる（おす・雨＝重い、ひっぱる＝軽い）。砂・波・雨・風は js/beach.js。 */
(function () {
'use strict';
const { Soft, DT, N, DIR, clamp, smooth, mixW } = SOFT, { Gfx, v3, qmul, qaxis, trs, lin } = GFX, A = SND;
const Q = new URLSearchParams(location.search), $ = id => document.getElementById(id), rnd = (a, b) => a + Math.random() * (b - a), TAU = Math.PI * 2;
const cv = $('c'); let g; try { g = new Gfx(cv); } catch (e) { console.error(e); return; }
cv.addEventListener('webglcontextlost', e => { e.preventDefault(); setTimeout(() => location.reload(), 60); });

/* ---- 畑 ---- */
const SLOT = [[-4.35,-2.0],[-1.45,-2.25],[1.45,-2.25],[4.35,-2.0],[-3.0,1.95],[0,2.2],[3.0,1.95]], GIANT = 7, NEED = 12, SEE = .60;
const KINDS = [['#1f7a34','#a6dc62'],['#14562f','#5fb24a'],['#2c8f55','#c9efa0'],['#3a8a1f','#d8e86a']]; // しまの濃淡
const CUBE = ['#ff4a66','#ff2c50','#ffbe00','#ff7300','#1f93ff','#a24dff','#19cfa0','#ff7ccc'].map(lin);  // つつく=1 ひっぱる=2 おす=4 の組
function tint(m) { // 絵の具のように混ぜる
  const k = Math.max(m[0], m[1], m[2], .0001), a = m[0]/k, b = m[1]/k, c = m[2]/k, o = [0,0,0];
  for (let i = 0; i < 8; i++) { const w = (i&1?a:1-a) * (i&2?b:1-b) * (i&4?c:1-c); for (let j = 0; j < 3; j++) o[j] += CUBE[i][j]*w; }
  const lo = Math.min(...o)*.86, hi = Math.max(...o); for (let j = 0; j < 3; j++) o[j] = (o[j]-lo)*hi/(hi-lo+1e-4); // 混ぜても濁らせない（肌色・灰色を作らない）
  return { c: o, r: smooth(.56, .66, Math.min(a, b, c)) };
}
const size = (f, G) => f.i === GIANT ? 1.05 + 1.35 * G : .67 + .61 * Math.pow(G, .85);
const S = { t: 0, scale: 1, scaleT: 1, count: 0, cycle: 0, tod: 0, todT: 0, fest: 0, festT: 0, chain: null, beat: 0, ripe: 0, touched: false, idle: 0, frames: 0, best: 0, grown: 0, split: 0 };
const fruits = [], gums = [], halves = [], orns = [], parts = [], flowers = [], ptrs = new Map(), timers = [];
for (let i = 0; i < 8; i++) { const s = new Soft(), sl = SLOT[i] || [0, -.1]; s.hx = sl[0]; s.hz = sl[1]; fruits.push({ i, s, mesh: g.fruitMesh(), on: false, G: 0, C: 0, ck: [0,1,0], mix: [0,0,0], seed: i*3.7, kind: 0, glow: 0, gT: 0, swell: 0, ripe: false, pop: 0, back: 0, dirty: true, sx: sl[0], sz: sl[1], seen: false, born: 0, wet: 0, up: false, hop: false, ghost: false, bumpT: 0 }); if (i === GIANT) s.canLift = false; }
const top = (() => { let b = 0; for (let i = 0; i < N; i++) if (DIR[i*3+1] > DIR[b*3+1]) b = i; return b; })();
const mSun = g.sunflower(), mStalk = g.stalk(), mFlower = g.flower(); g.plants(SLOT);
for (let i = 0; i < 7; i++) flowers.push({ x: (i-3)*2.02 + (i%2?.12:-.1), z: -5.35 - (i%2)*.25, b: 0, v: 0, T: 0, spin: 0, w: 0, nod: 0 });
const later = (d, f) => timers.push([S.t + d, f]);

function sprout(f, G, S0) { const s = f.s; f.on = true; f.G = G || 0; f.C = 0; f.mix = [0,0,0]; f.born = Math.random()*3|0; f.mix[f.born] = .26; /* 生まれつきの、ほんのりした色ぐせ */ f.ripe = f.seen = false; f.glow = f.gT = f.swell = 0; f.seed = Math.random()*40; f.kind = f.i === GIANT ? 2 : Math.random() < .55 ? 0 : 1 + (Math.random()*3|0); const sl = SLOT[f.i] || [0,-.1]; f.sx = sl[0]; f.sz = sl[1]; s.hx = f.sx + rnd(-.12,.12); s.hz = f.sz + rnd(-.1,.1); f.wet = 0; f.up = f.hop = f.ghost = f.wetted = false; s.W = weightOf(f);
  s.reset(.12); s.St = size(f, f.G); f.rings = null; f.dirty = true; if (S.t > 0) puffs([s.hx, .3, s.hz], [.95,.85,.6], 5, .8); if (S.touched) A.sprout(f.i); }

/* ---- 重さ：育つほど重い。おすと詰まって重く、ひっぱると空気をふくんで軽い。雨をのむと重い ---- */
function weightOf(f) { if (f.i === GIANT) return 1; const m = f.mix, b = k => Math.max(0, m[k] - (k === f.born ? .26 : 0)); /* 生まれつきの色ぐせは、重さに入れない */ return clamp(.20 + .40*f.G + .45*(b(2) - b(1))/Math.max(.4, b(0)+b(1)+b(2)) + .30*f.wet, 0, 1); }
function drink(f, a) { a = Math.min(a, 1 - f.wet); /* いっぱいになったら、もうのまない。雨だけでは +.07 までしか育たない */ f.wet += a; if (a > 0 && f.G < .98) { f.G = Math.min(.98, f.G + a*.07); f.s.St = size(f, f.G); } }
function plucked(f) { f.up = true; const s = f.s; A.pluck(s.S, s.W); g.gust = [s.hx, s.hz, .5, 0]; puffs([s.hx, .08, s.hz + .3], lin('#f0d49a'), 5, .8); }
/* 着地。v=ぶつかった速さ。重いほど、つぶれ・くぼみ・まわりへの響きが大きい */
function landed(f, v) {
  const s = f.s, W = s.W, E = Math.min(1.4, v / (4.1 + 4.56*W)), P = Math.pow(W, 1.07) * E; if (v < .5) return; const soft = f.hop || f.ghost;
  A.thud(s.S, W, soft ? E*.5 : E, pan(f)); const d = (.15 + .85*Math.pow(W, 1.28)) * Math.min(1, E); if (E > .2) B.dent(s.hx, s.hz, s.S*(.95 + .30*W), d);
  if (E > .2) { const n = 3 + 11*d | 0; for (let i = 0; i < n; i++) { const a = i/n*TAU + rnd(-.2,.2), k = .7 + 1.5*d; part(1, [s.hx + Math.cos(a)*s.S*.8, .06, s.hz + Math.sin(a)*s.S*.7], [Math.cos(a)*k*rnd(.8,1.5), rnd(.8,1.5)*k, Math.sin(a)*k], { l:rnd(.3,.5), s:rnd(.05,.10), s1:.02, c:disp(lin('#f0d49a')), g:8, a:.85 }); } }
  if (soft) return; f.hop = true; f.sx = s.hx; f.sz = s.hz; // 育ちとひびは、手をはなした最初の着地だけ。そのあとの弾み・波・お手本・となりの響きでは入れない（止まると消える）
  const kd = W > .5 ? 2 : f.mix.indexOf(Math.max(...f.mix)); // 重い実は自分の重さで「おされる」。軽い実は、もとの色のまま
  if (E > .25 && !S.chain && S.fest !== 1) { if (f.G < 1) { s.flatten(.055*E*(.35 + W)); work(f, (.02 + .06*W)*E, kd); } else { if (f.C < .4) f.ck = v3.norm([rnd(-.5,.5), .25, 1]); work(f, (.05 + .21*W)*E*(kd === 1 ? 1.8 : 1), kd); } } // 1.8＝ひっぱりのひびは進みが遅いぶんを戻す
  if (P < .05) return; S.shake = Math.max(S.shake||0, .045*P); g.gust = [s.hx, s.hz, .55*P, .2];
  for (const o of fruits) if (o.on && o !== f && !o.s.air && !o.s.contacts.length && o.i !== GIANT) { const q = Math.max(0, dist(o, f) - 3*s.S), k = P*Math.exp(-q/1.7), vy = Math.min(3.5, 3.12*Math.pow(k, .58)); if (vy > .35) later(.03 + dist(o, f)*.018, () => { if (!o.on || o.s.air) return; o.hop = true; o.s.air = true; o.s.fy = 1e-4; o.s.fv[1] = vy; o.s.awake = 1; if (o.ripe && !S.chain) work(o, .11*k, 2); }); }
  for (const b of gums) if (!b.home) { const q = Math.hypot(b.p[0]-s.hx, b.p[2]-s.hz); if (q < 5) { b.v[1] += 5.2*P/(1 + q*.45); b.kv += 5*P; } }
}
/* 落ちてきた実が、ほかの実に当たる：両方ぷにっとつぶれて、ころんと横へよける */
function bump(f, on, dt) { const s = f.s; f.bumpT -= dt; for (const o of on) { if (o === f) continue; const t = o.s, d = v3.sub(s.m, t.m), l = Math.hypot(...d) || 1, R = (s.S + t.S)*.90; if (l > R) continue; let n = d.map(x => x/l); const flat = Math.hypot(n[0], n[2]); if (flat < .45) n = v3.norm([n[0] + (d[0] < 0 ? -.55 : .55), n[1], n[2] + .15]); const vn = v3.dot(s.fv, n);
  if (vn < 0) { for (let k = 0; k < 3; k++) s.fv[k] -= 1.35*vn*n[k]; if (f.bumpT <= 0 && vn < -.8) { f.bumpT = .18; const k = Math.min(1.2, -vn/7)*(.4 + s.W); t.impulse(t.m[0] + n[0]*t.S*1.2, t.m[1] + n[1]*t.S*1.2, t.m[2] + n[2]*t.S*1.2, -7*k, .7); t.zv += 3.5*k; t.awake = 1; s.zv += 2.5*k; A.pu(t.S, pan(o)); if (!f.ghost && !f.hop) work(o, .05 + .06*k, 2); } } s.shift(n[0]*(R - l)*.30, Math.max(0, n[1])*(R - l)*.10, n[2]*(R - l)*.30); if (!f.ghost) { f.sx = s.hx; f.sz = s.hz; } } }

/* ---- 光・しずく ---- */
function part(k, p, v, o) { if (parts.length < g.pCap) parts.push({ k, p: p.slice(), v: v || [0,0,0], t: 0, l: o.l || .6, c: o.c || [1,1,1], a: o.a === undefined ? 1 : o.a, s: o.s || .3, s1: o.s1 === undefined ? o.s || .3 : o.s1, g: o.g || 0, add: o.add || 0, r: o.r || 0, w: o.w || 0, y: o.y || 1, d: o.d || 0 }); }
const disp = c => c.map(x => Math.pow(clamp(x, 0, 1), 1/2.2));
function puffs(p, c, n, k) { for (let i = 0; i < n; i++) { const a = rnd(0, TAU); part(1, p, [Math.cos(a)*rnd(.5,1.6)*k, rnd(1,2.6)*k, Math.sin(a)*rnd(.5,1.6)*k], { l: rnd(.3,.55), s: rnd(.05,.10), s1: .01, c: disp(c), g: 7, a: .9 }); } }
function sparks(p, n, r, c) { for (let i = 0; i < n; i++) { const a = rnd(0, TAU), b = rnd(-.4,1); part(2, v3.add(p, [Math.cos(a)*r, b*r, Math.sin(a)*r*.6 + .3]), [Math.cos(a)*.5, .5, 0], { l: rnd(.35,.75), s: rnd(.14,.30), s1: 0, c: c ? disp(c) : [1,.97,.8], add: 1, w: rnd(-2,2), d: rnd(0,.18) }); } }

const B = BEACH({ g, S, A, fruits, gums, part, puffs, disp, later, SLOT, drink });

/* ---- 触って育てる ---- */
function work(f, amt, kind, c) {
  if (!f.on || S.chain || S.fest === 1) return; S.idle = 0; const k = f.i === GIANT ? .42 : 1;
  f.mix[kind] += amt; f.pop = 1;
  if (f.G < 1) {
    f.G = Math.min(1, f.G + amt * k); f.s.St = size(f, f.G);
    if (!f.seen && f.G > .42) { f.seen = true; A.see(); sparks(f.s.m, 6, f.s.S, tint(f.mix).c); }
    if (f.G >= 1) { f.ripe = true; if (c) c.spent = true; S.grown++; ripen(f); }
  } else if (!(c && c.spent)) {
    const b = Math.floor(f.C * 3); f.C = Math.min(1, f.C + amt * (f.i === GIANT ? 1.9 : 4) * (kind === 1 ? .55 : 1));
    if (c && f.C < .4) { const m = f.s.m, d = v3.norm(v3.sub(c.p0, m)); f.ck = d; }
    if (Math.floor(f.C * 3) > b) { A.crack(f.C); sparks(f.s.m, 5, f.s.S*.9, tint(f.mix).c); S.shake = Math.max(S.shake||0, .02 + .03*f.C); f.gT = 1; for (const o of fruits) if (o !== f && o.on && o.G < 1) { o.s.impulse(f.s.m[0], .2, f.s.m[2], 2.2, 3); } }
    if (f.C >= 1) ignite(f);
  }
}
function ripen(f) { const n = fruits.filter(o => o.on && o.ripe).length; A.ripe(n - 1); sparks(f.s.m, 12, f.s.S*1.05); f.gT = 1; const fl = flowers.find(o => o.T < 1); if (fl) { fl.T = 1; fl.v += 4; } }

/* ---- 一斉に割れる ---- */
function ignite(f) {
  if (S.chain || !f.on) return; const list = fruits.filter(o => o.on && (o === f || o.G >= SEE)).sort((a, b) => dist(a, f) - dist(b, f)), n = list.length;
  for (const p of ptrs.values()) drop(p, true);
  S.chain = { list, k: 0, t: 0, d: .52 + .05*n, n }; S.best = Math.max(S.best, n); A.charge(S.chain.d); for (const o of list) { if (o.C < .3) { const m = v3.norm(v3.sub(f.s.m, o.s.m)); o.ck = o === f ? o.ck : v3.norm([m[0], .5, Math.max(.35, m[2])]); } }
}
const dist = (a, b) => Math.hypot(a.s.m[0]-b.s.m[0], a.s.m[2]-b.s.m[2]);
function chainStep(dt) {
  const c = S.chain; if (!c) return; c.t += dt; const u = clamp(c.t / c.d, 0, 1);
  if (c.k === 0) for (const o of c.list) { o.C = Math.max(o.C, u); o.swell = u*u*.13 + Math.sin(S.t*70 + o.i)*.010*u; o.glow = Math.max(o.glow, .3 + 1.3*u); o.s.awake = 1; }
  g.dolly = .045 * u * Math.min(1, c.n/4);
  const step = c.n > 4 ? .075 : .10;
  while (c.k < c.n && c.t > c.d + c.k*step) { burst(c.list[c.k], c.k, c.n); c.k++; }
  if (c.k >= c.n && c.t > c.d + c.n*step + .1) { S.chain = null; if (c.n >= 3) { S.scale = .32; } finish(c); }
}
function burst(f, k, n) {
  const s = f.s, m = s.m.slice(), T = tint(f.mix), big = f.i === GIANT, R = s.S, tidy = s.tidy();
  const sp = Math.random() < .5 ? 1 : -1, col = T.c, back = g.half(tidy, -1, f.seed), front = g.half(tidy, 1, f.seed), base = { c: col, r: T.r, seed: f.seed, kind: f.kind, rings: f.rings, S: R };
  /* 奥の半分：断面を見せてから、ロープへ飛んでいく。大すいかはその場に残る */
  halves.push({ ...base, m: back, p: m.slice(), p0: m.slice(), t: 0, mode: big ? 'stay' : 'fly', slot: big ? -1 : S.count + k, d: big ? 0 : .62 + k*.10, sx: big ? -sp*1.75 : 0, sc: 1, lift: 1 });
  let hi = 0; { const u = g.up[1], w = -g.fw[1]; for (let i = 0; i < N*3; i += 3) { const a = [s.x[i]-m[0], s.x[i+1]-m[1], s.x[i+2]-m[2]]; hi = Math.max(hi, v3.dot(a, g.fw)*-w - v3.dot(a, g.up)*u); } } // うら返して立てたときの足もと
  const z1 = Math.min(m[2] + 1.0 + R*.55, 4.3), lx = s.wide(z1, R*1.38, 1.0); // 断面が画面の外へ出ない所に寝かせる
  halves.push({ ...base, m: front, p: m.slice(), p0: m.slice(), t: 0, mode: 'flip', p1: big ? [sp*2.0, hi*.96, m[2] + 1.3] : [clamp(m[0]*1.05 + rnd(-.35,.35), -lx, lx), hi*.96, z1], sc: 1, lift: 1, tw: rnd(-.35,.35) });
  f.on = false; f.back = 0; S.split++; if (!big) later(.9 + k*.12, () => B.seed(m[0] + rnd(-.4,.4), m[2] + .9, col));
  /* 中身：触り方の割合で、まる・ほし・ハートが決まる */
  const tot = f.mix[0]+f.mix[1]+f.mix[2] || 1, cnt = Math.min(big ? 150 : Math.round((9 + 17*f.G) * (.75 + .05*n)), 300 - gums.length);
  for (let i = 0; i < cnt; i++) { let u = Math.random()*tot, ty = 0; while (ty < 2 && (u -= f.mix[ty]) > 0) ty++; const a = rnd(0, TAU), up = rnd(5.5, 10.5) * (big ? 1.25 : 1) * (.9 + .03*n), h = rnd(.6, 3.6) * (big ? 1.5 : 1); let c = col; if (T.r > .4) c = CUBE[[1,2,4,3,6,5,7][i%7]]; if (f.rings) c = f.rings[i % f.rings.length];
    const j = rnd(.82, 1.12); gums.push({ p: v3.add(m, [Math.cos(a)*R*.45, rnd(0,.5)*R, Math.sin(a)*R*.45]), v: [Math.cos(a)*h, up, Math.sin(a)*h*.8 + 1.1], q: qaxis(rnd(-1,1), rnd(-1,1), rnd(-1,1), rnd(0,3)), w: [rnd(-9,9), rnd(-9,9), rnd(-9,9)], ty, c: c.map(x => x*j), r: rnd(.17,.27)*(big?1.15:1), k: 0, kv: rnd(-3,3), t: -rnd(0,.05), life: rnd(3.6, 6.4), home: null, n: i, rest: 0, face: qmul(qaxis(1,0,0,-.85), qaxis(0,0,1,rnd(-.6,.6))) /* 止まったとき、ほし・ハートの面がこちらを向く */ }); }
  /* 光は弱く・色つきで。連鎖で何度も重なるので、画面全体が白く明滅しないようにする */
  part(0, m, 0, { l: .45, s: R*1.7, s1: R*2.7, c: disp(col), add: 1, a: .50 }); part(3, m, 0, { l: .42, s: R*.9, s1: R*2.3, c: disp(v3.mix(col, [1,1,1], .5)), a: .5, add: .4 });
  for (let i = 0; i < 16; i++) { const a = rnd(0, TAU), v = rnd(2,6); part(1, m, [Math.cos(a)*v, rnd(3,9), Math.sin(a)*v], { l: rnd(.5,.9), s: rnd(.07,.17), s1: .02, c: disp(v3.mix(col, [1,1,1], .15)), a: .88, g: 14 }); }
  sparks(m, 9, R*1.3, v3.mix(col, [1,1,1], .6)); for (let i = 0; i < 5; i++) part(4, m, [rnd(-3,3), rnd(4,8), rnd(-2,3)], { l: 1.6, s: .12, c: disp(lin('#8fd05a')), g: 5, w: rnd(-8,8), y: .55 });
  A.burst(k, R, n); S.shake = Math.max(S.shake||0, .05 + .018*n + (big?.1:0)); g.gust = [m[0], m[2], .9, .2]; g.flash = v3.mul(col, .16);
  for (const o of fruits) if (o.on && o !== f) { o.s.impulse(m[0], .4, m[2], S.chain && S.chain.list.includes(o) ? 3 : 7, 2.2); if (o.G < SEE) { o.G = Math.min(.99, o.G + .05); o.s.St = size(o, o.G); } }
}
function finish(c) {
  const giant = c.list[0].i === GIANT; if (!giant) S.count += c.n;
  let r = c.list.filter(f => f.ripe).length; flowers.forEach(f => { if (f.T > 0) { f.w = 16 + rnd(0,5); for (let i = 0; i < 5; i++) part(4, [f.x, 1.7, f.z], [rnd(-1.5,1.5), rnd(1.5,4), rnd(0,2)], { l: 1.5, s: .13, c: [1,.76,.15], g: 3.2, w: rnd(-6,6), y: .5 }); } });
  later(1.9, () => { const left = fruits.filter(f => f.on && f.ripe).length; flowers.forEach((f, i) => { f.T = i < left ? 1 : 0; }); });
  if (giant) { later(1.2, fireworks); later(8, morning); return; }
  if (S.count >= NEED) { if (!S.pend) { S.pend = true; later(3.0, festival); } return; }
  c.list.forEach((f, i) => later(2.5 + i*.13, () => { if (!S.fest && !f.on) sprout(f, Math.min(.12, B.flora.length*.004)); })); // 花が多い畑ほど、次の実が少し大きく生まれる
}
/* ---- 夜のおまつり：ロープの12個が集まって、ひとつの大すいかになる ---- */
function festival() {
  if (S.chain || halves.some(h => h.mode === 'fly')) { later(.4, festival); return; } // 割れている最中なら待つ
  S.pend = false; S.fest = 1; S.todT = 2; A.night(); const G = fruits[GIANT], ring = orns.slice(0, NEED).map(o => o.c), rb = Math.max(0, ...orns.map(o => o.r));
  for (const f of fruits) if (f.on) { f.s.St = .05; f.s.awake = 1; later(.45, () => { f.on = false; puffs(f.s.m, [.6,.9,.5], 6, 1); }); }
  for (const p of ptrs.values()) drop(p, true);
  orns.forEach((o, i) => { o.mode = 'gather'; o.t = -i*.13 - .5; o.from = o.p.slice(); }); const T = orns.length*.13 + 1.5;
  gums.forEach(q => { q.life = Math.min(q.life, q.t + 1); });
  later(T, () => { orns.forEach(o => g.free(o.m)); orns.length = 0; S.count = 0; sprout(G, 0); G.rings = ring.length ? ring : null; G.mix = [.01,.01,.01]; G.rb = rb; G.s.impulse(0, 0, 0, 6, 3); part(0, [0,1,0], 0, { l:.5, s:5, s1:7, add:1, a:.45, c:[1,.9,.7] }); sparks([0,1,0], 24, 1.6); S.fest = 2; S.idle = 0; });
}
function firework(u, v) { const p = g.unproject(u, v, 21), c = disp(CUBE[1 + (Math.random()*7|0)]), c2 = disp(CUBE[1 + (Math.random()*7|0)]), k0 = S.fw = (S.fw||0) + 1; A.firework(k0 % 7); part(0, p, 0, { l:.7, s:4, s1:6.5, add:1, a:.42, c });
  for (let r = 0; r < 2; r++) { const n = r ? 18 : 34, sp = r ? 4.2 : 8.2; for (let k = 0; k < n; k++) { const a = k/n*TAU, b = sp*rnd(.9,1.06)*(k0%3 === 0 && !r ? .72 + .28*Math.cos(a*5) : 1); part(2, p, [Math.sin(a)*b, Math.cos(a)*b, 0], { l: rnd(1.1,1.7), s: .62, s1: .05, add: 1, c: r ? c2 : k%4 ? c : [1,1,.9], g: 1.8 }); } } }
function fireworks() { for (let i = 0; i < 14; i++) later(i*.46 + rnd(0,.15), () => firework(rnd(.08,.92), rnd(.05,.24))); }
function morning() { S.todT = 0; S.fest = 0; S.cycle++; fruits.slice(0,7).forEach((f, i) => later(1 + i*.16, () => { if (!f.on) sprout(f, .22); })); }

/* ---- 指 ---- */
function hit(px, py) {
  const e = g.eye, r = g.ray(px, py); let best = null, bz = 1e9, near = null, nd = 1e9;
  for (const f of fruits) { if (!f.on) continue; const { x, nor, S: Z } = f.s, tol = Math.max(.32*Z, .22);
    { const m = f.s.m, a = m[0]-e[0], b = m[1]-e[1], c = m[2]-e[2], t = a*r[0]+b*r[1]+c*r[2], q = a*a+b*b+c*c-t*t; if (q > (Z*2+.4)**2) continue; }
    for (let i = 0; i < N; i++) { const j = i*3; if (nor[j]*r[0]+nor[j+1]*r[1]+nor[j+2]*r[2] > -.05) continue; const a = x[j]-e[0], b = x[j+1]-e[1], c = x[j+2]-e[2], t = a*r[0]+b*r[1]+c*r[2], q = Math.sqrt(Math.max(0, a*a+b*b+c*c-t*t));
      if (q < .11*Math.max(.6, Z)) { const z = t + q*4; if (z < bz) { bz = z; best = { f, i }; } } else if (q < tol && q < nd) { nd = q; near = { f, i }; } } }
  return best || near;
}
const planeAt = (p, px, py) => { const r = g.ray(px, py), k = v3.dot(v3.sub(p, g.eye), g.fw) / v3.dot(r, g.fw); return v3.add(g.eye, v3.mul(r, k)); };
const ground = (px, py) => { const r = g.ray(px, py), k = (.2 - g.eye[1]) / r[1]; return k > 0 ? v3.add(g.eye, v3.mul(r, k)) : null; };
const pan = f => clamp(f.s.m[0] / 6, -.8, .8);
function take(p, h, brush) { const f = h.f, s = f.s; s.normals(); p.f = f; p.c = s.grab(h.i, g.ray(p.x, p.y)); p.at = planeAt(p.c.p0, p.x, p.y); p.t0 = S.t; p.max = 0; p.brush = brush; p.kind = 0; f.ghost = !!p.ghost; f.hop = false; if (!p.ghost) { A.pu(s.S, pan(f)); if (S.chain) return; f.pop = 1; f.s.puff += .012; } }
function drop(p, quiet) {
  const c = p.c, f = p.f; if (!c) return; const s = f.s, amt = (c.depth + c.pull * s.S) / s.S; s.release(c); p.c = p.f = null; f.hop = false; // はなした所から、最初の着地を数える
  if (p.ghost) return; if (!quiet) { if (c.carry) { A.ni(s.S, .5, pan(f)); return; } A.ni(s.S, amt * 1.6, pan(f)); if (f.on && S.t - p.t0 < .26 && p.max < .3) { work(f, .095, 0, c); s.rounder(.035); puffs(v3.add(c.p0, [0,.1,.1]), tint(f.mix).c, 2, .7); } else if (p.max >= .3) work(f, .035, 1, c); }
}
function down(e) {
  A.start(); if (e.cancelable) e.preventDefault(); if (!S.touched) { S.touched = true; const t = $('t'); if (t) { t.className = 'bye'; setTimeout(() => t.remove(), 700); } } S.idle = 0; hint(false);
  const p = { id: e.pointerId, x: e.clientX, y: e.clientY, c: null, f: null }; ptrs.set(e.pointerId, p); p.gp = ground(p.x, p.y);
  if (cv.setPointerCapture) try { cv.setPointerCapture(e.pointerId); } catch (_) {}
  const h = pick(p.x, p.y); p.on = h.k; REG[h.k](p, h);
}
/* 触った所にあるものを1つ決める。名前は意味マップ（tools/semantics.js）と1対1 */
const near = (o, x, y, d) => { const q = g.project(o); return Math.hypot(q[0]-x, q[1]-y) < d; }, U = () => g.H/834;
function pick(x, y) {
  const h = hit(x, y); if (h) return { k: h.f.i === GIANT ? 'giant' : 'fruit', h };
  const o = orns.find(o => o.mode === 'hang' && near(ornAt(o.slot), x, y, g.W/NEED*.6)); if (o) return { k: 'orn', o };
  const u = x/g.W, ry = (.012 + .055*Math.sin(Math.PI*((clamp((u-.045)/.91,0,1)*2)%1)))*g.H; if (Math.abs(y - ry) < 24*U()) return { k: 'rope', u };
  const f = B.flora.find(f => near([f.x, .42*f.b*f.h, f.z], x, y, 27*U())); if (f) return { k: 'flower', f };
  const hf = halves.find(h => (h.mode === 'rest' || h.mode === 'stay') && near(h.p, x, y, h.S*h.sc*70*U())), q = ground(x, y), ok = q && q[2] > B.crest(q[0]);
  if (ok) { if (gums.some(b => !b.home && b.t > 0 && Math.hypot(b.p[0]-q[0], b.p[2]-q[2]) < .5 && b.p[1] < 1.4)) return { k: 'gum', q }; if (hf) return { k: 'half', hf }; }
  const sf = flowers.findIndex(f => near([f.x, .62 + 1.25*f.b, f.z], x, y, (26 + 34*clamp(f.b,0,1))*U())); if (sf >= 0) return { k: 'sun', i: sf };
  if (ok) { const lf = g.leaves.find(l => Math.hypot(l[0]-q[0], l[1]-q[2]) < l[2]); return lf ? { k: 'leaf', lf } : { k: 'sand', q }; }
  const v = 1 - y/g.H*2; if (v < .56) return { k: 'sea', x }; if (S.tod > 1.4) return { k: 'night', x, y }; return { k: g.cloudAt((x/g.W*2-1)*.36 + .5 + B.cl, (v - .56)/.56) > .4 ? 'cloud' : 'sky', x, y };
}
const boom = (x, y) => { if (S.t - (S.fwT||0) > .13) { S.fwT = S.t; firework(x/g.W, y < g.H*.33 ? y/g.H : rnd(.06,.27)); } }, late = () => S.fest === 2 && !fruits.some(f => f.on); // 大すいかが割れたあとは、どこを触っても花火
function jab(p, h) { const s = h.f.s, i = h.i*3; s.normals(); const c = s.grab(h.i, g.ray(p.x, p.y)); later(.10, () => s.release(c)); puffs([s.x[i], s.x[i+1], s.x[i+2]], tint(h.f.mix).c, 3, .8); A.pu(s.S, pan(h.f)); } // 割れている最中：つかめないが、いつもと同じだけへこんで、鳴る
const REG = {
  fruit(p, q) { if (!S.chain && S.fest !== 1) take(p, q.h, false); else jab(p, q.h); }, giant(p, q) { if (!S.chain && S.fest !== 1) take(p, q.h, false); else jab(p, q.h); },
  gum(p) { poke(p, true); if (late()) boom(p.x, p.y); }, half(p, q) { q.hf.kv = 5; A.pu(q.hf.S, 0); puffs([q.hf.p[0], .3, q.hf.p[2] + .4], q.hf.c, 3, .7); if (late()) boom(p.x, p.y); },
  orn(p, q) { const o = q.o; o.sw = 1.6; A.hang(o.slot); sparks(ornAt(o.slot), 5, .2, o.c); }, rope(p, q) { S.rv = -1.6; for (const o of orns) o.sw = Math.max(o.sw, .7); A.rope(); if (late()) boom(p.x, p.y); part(1, ornAt(q.u*NEED - .5), [0,-.4,0], { l:.5, s:.03, s1:.01, c:disp(lin('#d9b878')), g:4 }); },
  sun(p, q) { const f = flowers[q.i], b = clamp(f.b, 0, 1); f.nod = 1; f.w += 5 + 9*b; A.sun(q.i, b > .5); for (let i = 0; i < 2 + 4*b; i++) part(4, [f.x, .62 + 1.25*f.b, f.z + .2], [rnd(-1,1), rnd(.5,2), rnd(0,1)], { l:1.1, s:.055, c:disp(b > .5 ? [.12,.06,.03] : lin('#7cc24d')), g:6, w:rnd(-6,6), y:.55 }); if (late()) boom(p.x, p.y); },
  leaf(p, q) { const [x, z] = q.lf; g.gust = [x, z, .62, 0]; A.leaf(Math.round(Math.abs(x*3 + z))); for (let i = 0; i < 4; i++) part(1, [x + rnd(-.3,.3), .45, z + rnd(-.2,.2)], [rnd(-.6,.6), rnd(.8,1.8), rnd(0,.6)], { l:.5, s:rnd(.035,.06), s1:.01, c:[.86,.97,1], g:7, a:.9 }); poke(p, false); if (late()) boom(p.x, p.y); },
  flower(p, q) { const f = q.f; f.w += 9; f.v += 3; A.flower(f.n); puffs([f.x, .45*f.h, f.z + .1], lin('#ffd24a'), 4, .5); if (late()) boom(p.x, p.y); },
  sand(p, q) { poke(p, true); A.scoop(); B.finger(p, q.q); if (late()) boom(p.x, p.y); },
  sea(p, q) { const w = g.ray(p.x, p.y), k = Math.min(22, -g.eye[1]/Math.min(-1e-3, w[1])), a = v3.add(g.eye, v3.mul(w, k)); B.sea(q.x); puffs(a, [.75,.92,1], 5, 1.1); part(3, a, 0, { l:.6, s:.1, s1:.9, a:.6, y:.4, c:[1,1,1] }); if (late()) boom(p.x, p.y); },
  cloud(p) { const a = g.unproject(p.x/g.W, p.y/g.H, 20), first = B.cloud(); for (let i = 0; i < (first ? 7 : 4); i++) part(1, v3.add(a, [rnd(-.9,.9), rnd(-.3,.2), 0]), [rnd(-.4,.4), rnd(-.5,.4), 0], { l:.9, s:rnd(.05,.09), s1:.03, c:[.82,.93,1], g:9, a:.85 }); part(3, a, 0, { l:.5, s:.4, s1:1.5, a:.5, y:.6, c:[1,1,1] }); if (!first) A.drip(Math.random()*5|0); },
  sky(p) { B.blow(p.x/g.W - .5); for (let i = 0; i < 3; i++) part(4, g.unproject(p.x/g.W, p.y/g.H, 16), [B.dir*rnd(1.5,3), rnd(-.2,.5), 0], { l:1.5, s:.10, c:disp(lin('#8fd05a')), g:.8, w:rnd(-5,5), y:.5 }); },
  night(p) { boom(p.x, p.y); },
};
function move(e) {
  const p = ptrs.get(e.pointerId); if (!p) return; if (e.cancelable) e.preventDefault(); p.x = e.clientX; p.y = e.clientY; S.idle = 0; follow(p);
  if (!p.c && !S.chain && S.fest !== 1) { const h = hit(p.x, p.y); if (h && h.f !== p.skip && h.f.s.fy < .1) take(p, h, true); else { if (!h) { p.skip = null; if (p.on === 'sand' || p.on === 'leaf' || p.on === 'gum') { const q = ground(p.x, p.y); if (q && q[2] > B.crest(q[0]) + .3) B.finger(p, q); } } poke(p, false); } }
}
function follow(p) { const c = p.c; if (!c) return; { const o = c.off, b = v3.sub(c.p0, o); c.d = v3.sub(v3.sub(planeAt(b, p.x, p.y), p.at), o); } const D = Math.hypot(...c.d) / p.f.s.S; p.max = Math.max(p.max, D); if (p.brush && D > .62 && !c.carry) { p.skip = p.f; work(p.f, .05, 0, c); drop(p, false); } }
function up(e) { const p = ptrs.get(e.pointerId); if (!p) return; drop(p, false); ptrs.delete(e.pointerId); }
/* 地面のグミを、つつく・はらう */
function poke(p, tap) { const q = ground(p.x, p.y); if (!q) return; const o = p.gp || q, vx = clamp((q[0]-o[0])*22, -7, 7), vz = clamp((q[2]-o[2])*22, -7, 7); p.gp = q; let hitN = 0;
  for (const b of gums) { const dx = b.p[0]-q[0], dz = b.p[2]-q[2], d = Math.hypot(dx, dz); if (d < .85 && b.p[1] < 1.4 && !b.home) { const k = 1 - d/.85; b.v[0] += vx*.55 + dx*3*k; b.v[2] += vz*.55 + dz*3*k; b.v[1] += tap ? 4.5*k + 1.5 : 1.6*k; b.kv += 5*k; b.w = [rnd(-8,8), rnd(-8,8), rnd(-8,8)]; b.life = Math.max(b.life, b.t + 1.8); b.rest = 0; hitN++; } }
  for (const h of halves) if (tap && h.mode === 'rest' && Math.hypot(h.p[0]-q[0], h.p[2]-q[2]) < h.S*1.2) { h.kv = 5; A.pu(h.S, 0); }
  if (hitN) { A.gum((S.t*7|0) % 10, .5, 0); S.idle = 0; } else if (tap) { part(3, [q[0], .06, q[2]], 0, { l:.4, s:.1, s1:.5, a:.6, c:[1,1,1] }); puffs([q[0], .05, q[2]], lin('#f0d49a'), 4, .6); } }
for (const [n, f] of [['pointerdown', down], ['pointermove', move], ['pointerup', up], ['pointercancel', up]]) cv.addEventListener(n, f, { passive: false });
for (const n of ['touchstart','touchmove','touchend','gesturestart','gesturechange','contextmenu','dblclick','selectstart']) document.addEventListener(n, e => { if (e.cancelable) e.preventDefault(); if (n === 'touchend') A.start(); }, { passive: false });
addEventListener('blur', () => { for (const p of [...ptrs.values()]) drop(p, true); ptrs.clear(); });

/* ---- しばらく触られないとき、手のかたちが実演する（実も本当にへこむ） ---- */
const H = { el: $('h'), on: false, t: 0, p: { ghost: true, x: 0, y: 0 }, n: 0, f: null, cool: 2.6 };
function hint(on) { if (!on) { if (H.on) { drop(H.p); H.on = false; H.el.setAttribute('class', ''); } H.cool = S.touched ? 9 : 2.6; } }
function ghost(dt) {
  if (S.chain || S.fest === 1) { hint(false); return; }
  if (!H.on) { if (ptrs.size) return; H.cool -= dt; if (H.cool > 0) return; const l = fruits.filter(f => f.on && f.s.S > .4); if (!l.length) return; const w = l.filter(f => f.ripe), y = l.filter(f => !f.ripe); H.f = (y.length ? y : w)[(H.n * 3 + 1) % (y.length || w.length)]; H.on = true; H.t = 0; H.b = null; H.pull = H.n % 3 > 0; H.up = H.n % 3 === 2; H.n++; H.el.setAttribute('class', 'on'); }
  H.t += dt; const f = H.f, s = f.s, t = H.t, b = H.b || g.project([s.m[0], s.m[1] + s.S*.12, s.m[2] + s.S*.75]), u = g.H / 1000, R = s.S*g.H/(2*g.tv*b[2]); let dx = 0, dy = 0, press = 0;
  if (H.pull) { press = t > .55 && t < 2.0 ? 1 : 0; const k = smooth(.7, 1.6, t); let side = b[0] > g.W/2 ? 1 : -1; if (Math.abs(b[0] + side*.82*R - g.W/2) > g.W*.40) side = -side; /* 端の実は、内がわへひっぱって見せる */ dx = side * k * .82*R; dy = -k*.12*R; if (H.up) { dx *= .3; dy = -k*Math.min(330*u, b[1] - .20*g.H); } } else { const c = (t - .5) % .62; press = t > .5 && t < 2.2 && c < .24 ? 1 : 0; }
  const x = b[0] + dx, y = b[1] + dy; if (press && !H.p.c && f.on) { H.p.x = b[0]; H.p.y = b[1]; const h = hit(b[0], b[1]); if (h && h.f === f) { H.b = b; take(H.p, h); } } if (H.p.c) { H.p.x = x; H.p.y = y; follow(H.p); } if (!press && H.p.c) drop(H.p);
  const W = H.el.clientWidth || 120, off = press ? 0 : 16*u; H.el.style.transform = `translate(${x - W*.44}px,${y - W*.04 + off}px) scale(${press ? .94 : 1})`; if (t > 2.5 || !f.on) { hint(false); H.cool = 1.7; }
}

/* ---- 進行 ---- */
let acc = 0;
function update(rdt) {
  rdt = Math.min(rdt, .05); S.scale += (1 - S.scale) * Math.min(1, rdt * 2.6); const dt = rdt * S.scale; S.t += dt; S.beat += dt;
  for (let i = timers.length - 1; i >= 0; i--) if (timers[i][0] <= S.t) { const f = timers.splice(i, 1)[0][1]; f(); }
  S.idle += rdt; ghost(rdt); chainStep(dt);
  /* 押しつづける・ひっぱる */
  let strL = 0, strP = 0, strS = 1;
  for (const p of ptrs.values()) { const c = p.c; if (!c || !p.f.on) continue; const held = S.t - p.t0, f = p.f;
    if (c.carry) { strL = .02 + Math.min(.05, Math.hypot(...f.s.fv)*.006); strP = c.pull*.6; strS = f.s.S; f.dirty = true; if (f.G < 1) { work(f, dt*.22, 1, c); f.s.creep(8 * Math.min(1, c.pull), dt, c); const t = v3.sub(c.T, f.s.m), z = v3.dot(t, g.fw); f.s.droop(v3.norm(v3.sub(t, v3.mul(g.fw, z))), dt*.45*Math.min(1, c.pull)); } }
    else if (c.pull > .2) { const sp = Math.abs(c.pull - (p.lp || c.pull)) / rdt; work(f, dt*.17*Math.min(1.3, c.pull) + Math.min(.02, sp*dt*.05), 1, c); f.s.creep(2.3 * Math.min(1, c.pull) * (f.G < 1 ? 1 : .5), dt, c); f.dirty = true; strL = Math.max(strL, .02 + Math.min(.12, sp*.05)); strP = c.pull; strS = f.s.S; }
    else if (held > .26) { work(f, dt*.25, 2, c); f.s.creep(f.G < 1 ? .9 : .4, dt, c); if (Math.random() < dt*7) part(1, v3.add(c.T, [rnd(-.3,.3), rnd(0,.3), .2]), [rnd(-.3,.3), rnd(.7,1.4), .2], { l:.7, s:.07, s1:.02, a:.8, c: disp(tint(f.mix).c) }); }
    p.lp = c.pull; }
  A.stretch(strL, strP, strS); B.step(dt);
  /* 実：240Hz の固定きざみ */
  acc = Math.min(acc + dt, DT * 14); const on = fruits.filter(f => f.on), body = on.map(f => f.s); let steps = 0; for (const f of on) { const w = weightOf(f); if (Math.abs(w - f.s.W) > .002) { f.s.W += (w - f.s.W) * Math.min(1, dt*3); f.s.awake = 1; } }
  while (acc >= DT) { acc -= DT; steps++; for (const f of on) if (f.s.awake > 0) { f.s.step(DT, body); f.dirty = true; } }
  for (const f of on) { const s = f.s; if (s.lifted && !f.up) plucked(f); if ((f.hop || f.ghost) && !s.hit && !s.air && !s.reb && !s.contacts.length && s.fy <= 0 && !(s.buoy > 0)) f.hop = f.ghost = false; if (s.air || s.fy > .3) bump(f, on, dt); if (s.hit) { const v = s.hit; s.hit = 0; landed(f, v); if (!f.on) continue; } if (!f.ghost && (s.fy > 0 || s.fv[0] || s.fv[2]) && f.i !== GIANT) { f.sx = s.hx; f.sz = s.hz; } s.puff *= Math.exp(-dt*14); f.pop = Math.max(0, f.pop - dt*3); f.gT = Math.max(0, f.gT - dt*2.2);
    const beat = Math.pow(.5 + .5*Math.sin(S.beat*5.4), 3); let gl = smooth(.42,1,f.G)*.16 + f.gT*.7 + S.tod*.10*f.G; if (f.ripe) { gl += .16 + .30*beat; if (!S.chain) f.swell += (.022*beat - f.swell) * Math.min(1, dt*18); } else if (!S.chain) f.swell += (.006*Math.sin(S.t*2 + f.i) - f.swell) * Math.min(1, dt*10); f.glow += (gl - f.glow) * Math.min(1, dt*12);
    /* 混みあったら、家をすこしゆずり合う */
    if ((s.awake > 0 || Math.abs(s.hx - f.sx) + Math.abs(s.hz - f.sz) > .03) && s.fy < .05 && !s.contacts.some(c => c.carry)) { let ox = f.sx, oz = f.sz; for (const o of on) if (o !== f && o.s.fy < .4) { const dx = s.hx-o.s.hx, dz = s.hz-o.s.hz, d = Math.hypot(dx, dz) + .001, w = (s.S + o.s.S)*.93 - d; if (w > 0) { ox += dx/d*w*.9; oz += dz/d*w*.9; } } if (f.i !== GIANT) { const w = s.wide(s.hz); ox = clamp(ox, -w, w); } s.hx += (ox - s.hx) * Math.min(1, dt*1.5); s.hz += (oz - s.hz) * Math.min(1, dt*1.5); if (Math.abs(ox - s.hx) + Math.abs(oz - s.hz) > .02) s.awake = Math.max(s.awake, .2); } } // まだ遠い時だけ起こしておく（着いたら眠らせて、電池を使わない）
  S.ripe = on.filter(f => f.ripe).length; A.set(S.ripe, S.tod > 1.5);
  updGums(dt, on); updHalves(dt); updParts(dt);
  for (const f of flowers) { f.v += ((f.T - f.b)*150 - f.v*11)*dt; f.b += f.v*dt; f.spin += f.w*dt; f.w *= Math.exp(-dt*1.5); f.nod *= Math.exp(-dt*2.4); } S.rv = ((S.rv||0) - (S.rk||0)*160*dt) * Math.exp(-dt*3.2); S.rk = (S.rk||0) + S.rv*dt;
  g.gust[3] += dt*8; g.gust[2] *= Math.exp(-dt*1.3); g.flash = v3.mul(g.flash, Math.exp(-dt*7)); S.shake = (S.shake||0) * Math.exp(-rdt*7); g.shake = S.shake; if (!S.chain) g.dolly += (0 - g.dolly) * Math.min(1, rdt*3);
  if (!S.fest) S.todT = Math.min(1, S.count / NEED) * .92; S.tod += (S.todT - S.tod) * Math.min(1, rdt*.9); A.tick();
}
function updGums(dt, on) {
  const n = gums.length;
  for (let i = 0; i < n; i++) { const b = gums[i]; b.t += dt; if (b.t < 0) continue; b.kv += (-b.k*260 - b.kv*13)*dt; b.k = clamp(b.k + b.kv*dt, -.35, .4);
    if (b.home) { const m = b.home.s, e = v3.sub(m.m, b.p), d = Math.hypot(...e); b.v[1] -= 13*dt; b.v[0] += (e[0]*2.4 - b.v[0])*dt*6; b.v[2] += (e[2]*2.4 - b.v[2])*dt*6; if (!b.home.on || S.chain) b.home = null; else if (d < m.radius(-e[0]/d, -e[1]/d, -e[2]/d) + b.r*.4) { feed(b); continue; } }
    else { b.v[1] -= [15,9.5,21][b.ty]*dt; if (b.ty === 1 && b.v[1] < -5) b.v[1] = -5; B.roll(b, dt); if (b.t > b.life && !S.chain) seek(b, on); }
    for (let k = 0; k < 3; k++) b.p[k] += b.v[k]*dt;
    const lo = b.r*(b.ty ? .70 : .88); if (b.p[1] < lo) { const vy = -b.v[1]; b.p[1] = lo; if (vy > .9) { b.v[1] = vy*(b.home ? .5 : [.50,.64,.28][b.ty]); b.kv -= vy*1.5; b.w = [b.v[2]*4 + rnd(-2,2), rnd(-2,2), -b.v[0]*4 + rnd(-2,2)]; if (vy > 1.6) A.gum(b.n % 11, vy/9, clamp(b.p[0]/6,-.8,.8)); } else b.v[1] = 0; const fr = Math.exp(-dt*(vy > .9 ? 0 : 3.2)); b.v[0] *= fr; b.v[2] *= fr; if (vy < .9) { if (b.ty) { b.w = [0,0,0]; const e = Math.min(1, dt*9); let d = 0; for (let k = 0; k < 4; k++) d += b.q[k]*b.face[k]; for (let k = 0; k < 4; k++) b.q[k] += ((d < 0 ? -1 : 1)*b.face[k] - b.q[k])*e; const l = Math.hypot(...b.q); b.q = b.q.map(x => x/l); } else b.w = [b.v[2]/b.r, 0, -b.v[0]/b.r]; } if (b.home) b.v[1] = 4.2; }
    const wl = Math.hypot(...b.w); if (wl > .05) { const q = qmul(qaxis(b.w[0], b.w[1], b.w[2], wl*dt), b.q), l = Math.hypot(...q); b.q = q.map(x => x/l); }
    if (Math.abs(b.p[0]) > 6.6) { b.v[0] = -Math.sign(b.p[0])*Math.abs(b.v[0])*.6; b.p[0] = Math.sign(b.p[0])*6.6; } if (b.p[2] > 4.4) { b.v[2] = -Math.abs(b.v[2])*.6; b.p[2] = 4.4; } if (b.p[2] < -5.2) { b.v[2] = Math.abs(b.v[2])*.6; b.p[2] = -5.2; }
    if (!b.home) for (const f of on) { const s = f.s, dx = b.p[0]-s.m[0], dy = b.p[1]-s.m[1], dz = b.p[2]-s.m[2], d = Math.sqrt(dx*dx+dy*dy+dz*dz); if (d > s.S*1.9 + b.r) continue; const r = s.radius(dx/d, dy/d, dz/d) + b.r*.8; if (d < r) { if (b.t > .9 && f.G < 1 && !S.chain) { b.home = f; feed(b); break; } const nx = dx/d, ny = dy/d, nz = dz/d, vn = b.v[0]*nx+b.v[1]*ny+b.v[2]*nz; b.p[0] += nx*(r-d); b.p[1] += ny*(r-d); b.p[2] += nz*(r-d); if (vn < 0) { b.v[0] -= 1.6*vn*nx; b.v[1] -= 1.6*vn*ny; b.v[2] -= 1.6*vn*nz; if (vn < -1.5) { s.impulse(b.p[0], b.p[1], b.p[2], .5*-vn*.3, .3); b.kv += 5; } } } }
  }
  for (let i = 0; i < n; i++) { const a = gums[i]; if (a.t < .4 || a.gone) continue; for (let j = i+1; j < n; j++) { const b = gums[j], dx = b.p[0]-a.p[0], R = (a.r+b.r)*.9; if (dx > R || dx < -R) continue; const dz = b.p[2]-a.p[2]; if (dz > R || dz < -R) continue; const dy = b.p[1]-a.p[1], d2 = dx*dx+dy*dy+dz*dz; if (d2 > R*R || d2 < 1e-6) continue; const d = Math.sqrt(d2), f = (R-d)/d*.35; a.p[0] -= dx*f; a.p[1] -= dy*f*.5; a.p[2] -= dz*f; b.p[0] += dx*f; b.p[1] += dy*f*.5; b.p[2] += dz*f; } }
  for (let i = gums.length - 1; i >= 0; i--) if (gums[i].gone) gums.splice(i, 1);
}
function seek(b, on) { let best = null, bd = 1e9; for (const f of on) if (f.G < .98 && f.s.S > .3) { const d = Math.hypot(f.s.m[0]-b.p[0], f.s.m[2]-b.p[2]) + f.G*5; if (d < bd) { bd = d; best = f; } } if (best) { b.home = best; b.v[1] = 4.8; b.kv = 5; } else if (b.t > b.life + 5) { b.gone = true; sparks(b.p, 1, .05, b.c); } }
function feed(b) { const f = b.home; b.gone = true; if (!f || !f.on) return; const s = f.s, k = f.i === GIANT ? .006 : .013; if (f.G < .98) f.G = Math.min(.98, f.G + k); s.St = size(f, f.G); f.mix[b.ty] += .02; f.gT = Math.min(1, f.gT + .25); const d = v3.sub(b.p, s.m); s.impulse(b.p[0]+d[0]*.4, b.p[1]+d[1]*.4, b.p[2]+d[2]*.4, 1.1, .5); A.eat(b.n % 12); if (!f.seen && f.G > .42) { f.seen = true; sparks(s.m, 6, s.S, tint(f.mix).c); } part(3, b.p, 0, { l:.25, s:.12, s1:.4, c: disp(b.c), a:.8, add:.5 }); }
const ornAt = i => { const u = (i + .5) / NEED, p = v3.add(g.unproject(.045 + u*.91, .055 + .055*Math.sin(Math.PI*((u*2)%1)) + .008, 9), v3.mul(g.up, S.rk||0)); return p; };
function updHalves(dt) {
  for (let i = halves.length - 1; i >= 0; i--) { const h = halves[i]; h.t += dt; h.kv = (h.kv||0) + (-(h.k||0)*230 - (h.kv||0)*9)*dt; h.k = (h.k||0) + h.kv*dt; h.lift = Math.max(0, h.lift - dt*1.4);
    if (h.mode === 'flip') { const u = clamp(h.t/.78, 0, 1), e = u*u*(3-2*u); h.p = v3.add(v3.mix(h.p0, h.p1, u), [0, 4*u*(1-u)*(1.5 + h.S*.6), 0]); h.q = qmul(qaxis(g.fw[0],g.fw[1],g.fw[2], h.tw*Math.sin(u*Math.PI) + h.tw*.25*e), qmul(qaxis(g.rt[0],g.rt[1],g.rt[2], -.5*Math.sin(u*Math.PI)), qaxis(g.up[0],g.up[1],g.up[2], Math.PI*e*(h.tw > 0 ? 1 : -1)))); if (u >= 1) { h.mode = 'rest'; h.t = 0; h.kv = -4.5; A.land(h.S); puffs([h.p[0], .1, h.p[2]], lin('#f0d49a'), 6, 1); h.life = rnd(2.0, 2.5) + (h.rings ? 4.6 : 0); } }
    else if (h.mode === 'rest') { if (h.t > h.life) { h.sc = 1 - smooth(0, .28, h.t - h.life); h.p[1] = h.p1[1]*h.sc; if (h.t > h.life + .28) { sparks([h.p[0], .4, h.p[2]], 5, .5, h.c); g.free(h.m); halves.splice(i, 1); continue; } } }
    else if (h.mode === 'stay') { h.p[0] = h.p0[0] + h.sx*smooth(.05,.7,h.t); h.q = qaxis(g.rt[0],g.rt[1],g.rt[2], -.10*smooth(0,.5,h.t)); if (h.t > 7.4) { h.sc = 1 - smooth(7.4, 7.9, h.t); h.p[1] = h.p0[1]*h.sc; if (h.t > 7.9) { sparks([0,1,0], 20, 1.4, h.c); g.free(h.m); halves.splice(i, 1); continue; } } }
    else if (h.mode === 'fly') { if (h.slot >= NEED) h.slot = -1; const D = 1.05, u = clamp((h.t - h.d)/D, 0, 1), e = u*u*(3-2*u); if (h.slot < 0) { h.q = qaxis(0,1,0,0); if (u > 0) h.sc = 1 - smooth(0,.4,u); if (u > .4) { sparks(h.p, 6, .6, h.c); g.free(h.m); halves.splice(i, 1); } continue; }
      const to = ornAt(h.slot), sc = ornScale(h); if (h.t < h.d) { const w = Math.min(1, h.t/.2); h.p = v3.add(h.p0, [0, Math.abs(Math.sin(w*3.14))*.35, 0]); h.q = qaxis(g.rt[0],g.rt[1],g.rt[2], -.12*w); } else { const mid = v3.add(v3.mix(h.p0, to, .45), [0, 1.6, 1.2]); h.p = v3.mix(v3.mix(h.p0, mid, e), v3.mix(mid, to, e), e); h.sc = 1 + (sc - 1)*e; h.q = qaxis(g.up[0],g.up[1],g.up[2], TAU*(1-Math.pow(1-u,2))); if (Math.random() < dt*30) sparks(h.p, 1, .2, h.c); }
      if (u >= 1) { halves.splice(i, 1); orns.push({ ...h, mode: 'hang', t: 0, sw: 1.1, p: to }); A.hang(orns.length - 1); sparks(to, 7, .22, h.c); } } }
  for (const o of orns) { o.t += dt; o.sw = Math.max(.05, o.sw*Math.exp(-dt*1.1)); if (o.mode === 'gather') { const u = clamp(o.t/.9, 0, 1), e = u*u; o.p = v3.add(v3.mix(o.from, [0, 1, 0], e), [Math.sin(u*3.14)*(o.slot%2?1:-1)*1.2, Math.sin(u*3.14)*.8, 0]); o.sc = ornScale(o)*(1 + 1.3*Math.sin(u*3.14)); o.a = u*7; if (o.t > 0 && Math.random() < dt*40) sparks(o.p, 1, .1, o.c); if (u >= 1 && !o.done) { o.done = true; o.sc = 0; A.hang(o.slot); part(0, [0,1,0], 0, { l:.3, s:1.4, s1:2.4, add:1, a:.6, c: disp(o.c) }); } } }
}
const ornScale = h => { const px = Math.min(g.W/NEED*.40, g.H*.062); return px * 2*g.tv*9 / g.H / h.S * .98; };
function updParts(dt) { for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; if (p.d > 0) { p.d -= dt; continue; } p.t += dt; if (p.t >= p.l) { parts[i] = parts[parts.length-1]; parts.pop(); continue; } p.v[1] -= p.g*dt; if (p.k === 4 || p.k === 2) { const k = Math.exp(-dt*1.6); p.v[0] *= k; p.v[2] *= k; if (p.k === 4) { p.v[1] = Math.max(p.v[1], -1.5); } } p.p[0] += p.v[0]*dt; p.p[1] += p.v[1]*dt; p.p[2] += p.v[2]*dt; p.r += p.w*dt; if (p.g && p.p[1] < .03) { p.p[1] = .03; p.v[1] *= -.3; } } }

/* ---- 描画 ---- */
const PAL = [ // 昼・夕・夜
  { top:'#3b9bee', hor:'#d2f2ff', gnd:'#f6dfae', amb:'#c4dcf2', sand:'#fbe6bd', seaA:'#1ea0d8', seaB:'#7fe6e0', sun:[1.22,1.13,.98], n:0 },
  { top:'#6d7fe6', hor:'#ffb48e', gnd:'#f2bf8f', amb:'#d6b6d2', sand:'#fbd4a6', seaA:'#6a7ad0', seaB:'#ffb09a', sun:[1.30,.90,.62], n:0 },
  { top:'#16245e', hor:'#5a74c8', gnd:'#5f6aa6', amb:'#8492d8', sand:'#8f98cc', seaA:'#24398a', seaB:'#5c86d6', sun:[.62,.70,1.05], n:1 } ].map(p => { for (const k in p) if (typeof p[k] === 'string') p[k] = lin(p[k]); return p; });
const pmix = (k, t) => { const a = PAL[Math.min(1, t|0)], b = PAL[Math.min(1, t|0)+1], u = clamp(t - Math.min(1, t|0), 0, 1); return typeof a[k] === 'number' ? a[k]+(b[k]-a[k])*u : v3.mix(a[k], b[k], u); };
const KIN = KINDS.map(k => k.map(lin));
const SUN = v3.norm([-.46, .86, -.10]), I4 = trs([0,0,0],[0,0,0,1],1);
function draw() {
  const gl = g.gl; g.camera(S.t); const t = S.tod, dim = 1 - .15*(B.shade||0); g.flushSand();
  for (const f of fruits) { const o = f.i*4; if (f.on) { const m = f.s.m; g.balls[o] = m[0]; g.balls[o+1] = m[1]; g.balls[o+2] = m[2]; g.balls[o+3] = f.s.S*.98; if (f.dirty) { f.s.normals(); g.upload(f.mesh, f.s); f.dirty = false; } } else g.balls[o+3] = 0; }
  g.frame = { uVP: g.VP, uEye: g.eye, uT: S.t, uSun: SUN, uSunC: v3.mul(pmix('sun',t), dim), uTop: pmix('top',t), uHor: pmix('hor',t), uGnd: pmix('gnd',t), uAmb: pmix('amb',t), uNight: pmix('n',t), uBall: g.balls, uRt: g.rt, uUp: g.up, uGust: g.gust };
  /* グミの置き場 */
  for (const m of g.gum) m.n = 0; for (const b of gums) { if (b.t < 0) continue; const m = g.gum[b.ty]; if (m.n >= g.gumCap) continue; const o = m.n++*12, d = m.data; d[o]=b.p[0]; d[o+1]=b.p[1]; d[o+2]=b.p[2]; d[o+3]=b.r*Math.min(1, .35+b.t*4); d[o+4]=b.c[0]; d[o+5]=b.c[1]; d[o+6]=b.c[2]; d[o+7]=b.k; d[o+8]=b.q[0]; d[o+9]=b.q[1]; d[o+10]=b.q[2]; d[o+11]=b.q[3]; }
  for (const m of g.gum) if (m.n) { gl.bindBuffer(gl.ARRAY_BUFFER, m.ib); gl.bufferSubData(gl.ARRAY_BUFFER, 0, m.data, 0, m.n*12); }
  /* 1) 影と、透けた色の光 */
  gl.bindFramebuffer(gl.FRAMEBUFFER, g.fShade); gl.viewport(0,0,512,358); gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.clearColor(.667,.667,.667,1); gl.clear(gl.COLOR_BUFFER_BIT);
  g.use(g.P.shade); g.set({ uM: I4 }); for (const f of fruits) if (f.on) { const c = tint(f.mix).c, k = smooth(.35,1,f.G); f.col = c; g.set({ uTint: v3.mix([.30,.33,.42], [.26+c[0]*.62+f.glow*.1, .26+c[1]*.62+f.glow*.1, .30+c[2]*.62+f.glow*.1], k) }); gl.bindVertexArray(f.mesh.vao); gl.drawElements(gl.TRIANGLES, SOFT.TRI.length, gl.UNSIGNED_SHORT, 0); }
  for (const h of halves) if (h.sc > .3 && (h.mode === 'rest' || h.mode === 'stay')) { g.set({ uTint: [.36,.37,.45], uM: trs(h.p, h.q || [0,0,0,1], h.sc) }); gl.bindVertexArray(h.m.vao); gl.drawElements(gl.TRIANGLES, g.halfN, gl.UNSIGNED_SHORT, 0); }
  g.set({ uTint: [.46,.50,.44], uM: I4 }); gl.bindVertexArray(g.leafVao); gl.drawElements(gl.TRIANGLES, g.leafN, gl.UNSIGNED_SHORT, 0);
  gl.enable(gl.BLEND); gl.blendFunc(gl.DST_COLOR, gl.ZERO); g.use(g.P.blob); for (const m of g.gum) if (m.n) { gl.bindVertexArray(m.blob); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, m.n); } gl.disable(gl.BLEND);
  g.bind(0, g.tShade); gl.generateMipmap(gl.TEXTURE_2D);
  /* 2) 本番 */
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0,0,cv.width,cv.height); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT);
  g.use(g.P.bg); g.bind(0, g.tNoise); g.bind(1, g.tShade); g.bind(2, g.tCloud); g.bind(3, g.tDent); g.set({ uNoise:0, uShade:1, uCloud:2, uDent:3, uCl: B.cl, uRainK: B.shade||0, uBow: (B.bow||0)*(1 - Math.min(1, t)), uRt3: g.th/g.tv, uWave: [B.front, B.wetZ, B.wet, 0], uFw: g.fw, uRt: v3.mul(g.rt, g.th), uUp: v3.mul(g.up, g.tv), uSeaA: pmix('seaA',t), uSeaB: pmix('seaB',t), uSand: pmix('sand',t), uHorY: .56, uFlash: g.flash }); gl.bindVertexArray(g.vQuad); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthRange(.02, 1);
  g.use(g.P.fruit); gl.enable(gl.CULL_FACE);
  for (const f of fruits) if (f.on) { const T = tint(f.mix), k = KIN[f.kind], s = f.s; let col = T.c, rn = T.r; if (f.rings) { col = f.rings[Math.floor(S.t*1.2) % f.rings.length]; col = v3.mix(col, f.rings[Math.floor(S.t*1.2+1) % f.rings.length], (S.t*1.2)%1); rn = .35; }
    g.set({ uC: s.m, uSwell: f.swell, uSz: s.S, uMe: f.i, uCol: col, uG: f.G, uGlow: f.glow, uCrack: f.C, uCk: f.ck, uRain: rn, uRA: k[0], uRB: k[1], uSeed: f.seed }); gl.bindVertexArray(f.mesh.vao); gl.drawElements(gl.TRIANGLES, SOFT.TRI.length, gl.UNSIGNED_SHORT, 0); }
  gl.disable(gl.CULL_FACE); g.use(g.P.solid);
  for (const f of fruits) if (f.on) { const s = f.s, o = top*3, n = v3.norm([s.nor[o]*.8, s.nor[o+1]*.8+.4, s.nor[o+2]*.8]), ax = v3.cross([0,1,0], n), q = qaxis(ax[0]||1e-6, ax[1], ax[2], Math.acos(clamp(n[1],-1,1))), sw = 1 + f.swell; g.set({ uM: trs(v3.add(s.m, v3.mul(v3.sub([s.x[o],s.x[o+1],s.x[o+2]], s.m), sw)), q, Math.pow(s.S,.8)*1.15), uSp: [0,1,0] }); gl.bindVertexArray(mStalk.vao); gl.drawElements(gl.TRIANGLES, mStalk.n, gl.UNSIGNED_SHORT, 0); }
  for (const f of flowers) { const b = f.b, w = Math.sin(S.t*1.5 + f.x)*.05 + Math.sin(S.t*11)*.20*f.nod + B.wind*B.dir*-.16 + (S.ripe && f.T ? Math.sin(S.beat*5.4)*.06 : 0), y = .62 + 1.25*clamp(b, -.1, 1.4); g.set({ uM: trs([f.x, -.05, f.z], qmul(qaxis(0,0,1,w), qaxis(1,0,0,-.18)), 1.0 + .75*b, y), uSp: [f.spin, .30 + .80*clamp(b,-.05,1.4), 0] }); gl.bindVertexArray(mSun.vao); gl.drawElements(gl.TRIANGLES, mSun.n, gl.UNSIGNED_SHORT, 0); }
  if (B.flora.length) { gl.bindVertexArray(mFlower.vao); for (const f of B.flora) { const b = clamp(f.b, 0, 1.3), k = .46*f.h; g.set({ uM: trs([f.x, -.02, f.z], qmul(qaxis(0,1,0,f.r), qmul(qaxis(0,0,1, Math.sin(S.t*1.7 + f.sw)*.07 - B.wind*B.dir*.30), qaxis(1,0,0,-.42))), k*(.5+.5*b), k*b), uSp: [f.spin, .2 + .9*b, 0], uPet: B.color(f) }); gl.drawElements(gl.TRIANGLES, mFlower.n, gl.UNSIGNED_SHORT, 0); } }
  g.use(g.P.leaf); gl.bindVertexArray(g.leafVao); gl.drawElements(gl.TRIANGLES, g.leafN, gl.UNSIGNED_SHORT, 0);
  if (halves.length || orns.length) { g.use(g.P.half); g.set({ uNoise: 0 });
    for (const h of halves) drawHalf(h, trs(h.p, h.q || [0,0,0,1], h.sc*(1 - (h.k||0)*.4), h.sc*(1 + (h.k||0)))); }
  g.use(g.P.gum); gl.enable(gl.CULL_FACE); for (const m of g.gum) if (m.n) { gl.bindVertexArray(m.vao); gl.drawElementsInstanced(gl.TRIANGLES, m.tri, gl.UNSIGNED_SHORT, 0, m.n); } gl.disable(gl.CULL_FACE);
  /* 空のロープと断面のかざり。いつも手前 */
  gl.depthRange(0, .02); g.use(g.P.solid); g.set({ uM: ropeM(), uSp:[0,1,0] }); gl.bindVertexArray(g.ropeM.vao); gl.drawElements(gl.TRIANGLES, g.ropeM.n, gl.UNSIGNED_SHORT, 0);
  if (orns.length) { g.use(g.P.half); g.set({ uNoise: 0 }); for (const o of orns) if (o.sc > .01) drawHalf(o, trs(o.mode === 'hang' ? ornAt(o.slot) : o.p, qmul(qaxis(g.fw[0],g.fw[1],g.fw[2], Math.sin(S.t*2.6 + o.slot)*.16*o.sw + (o.a||0)), [0,0,0,1]), o.sc)); }
  gl.depthRange(.02, 1);
  /* 光 */
  const n = Math.min(parts.length, g.pCap), d = g.pData; let k = 0; for (let i = 0; i < n; i++) { const p = parts[i]; if (p.d > 0) continue; const u = p.t/p.l, o = k++*12, a = p.a*(u < .12 ? u/.12*.5+.5 : 1 - Math.pow((u-.12)/.88, 2)); d[o]=p.p[0]; d[o+1]=p.p[1]; d[o+2]=p.p[2]; d[o+3]=p.s+(p.s1-p.s)*(1-Math.pow(1-u,2)); d[o+4]=p.c[0]; d[o+5]=p.c[1]; d[o+6]=p.c[2]; d[o+7]=a; d[o+8]=p.k; d[o+9]=p.r; d[o+10]=p.add; d[o+11]=p.y; }
  if (k) { gl.bindBuffer(gl.ARRAY_BUFFER, g.pBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, d, 0, k*12); g.use(g.P.part); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(g.pVao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, k); gl.depthMask(true); gl.disable(gl.BLEND); }
  gl.bindVertexArray(null);
}
const RG = new Float32Array(36);
function drawHalf(h, M) { const gl = g.gl, k = KIN[h.kind]; let nr = 0; if (h.rings) { nr = Math.min(12, h.rings.length); for (let i = 0; i < nr; i++) RG.set(h.rings[i], i*3); } g.set({ uM: M, uCol: h.c, uRain: nr ? 0 : h.r, uLift: h.lift || 0, uRA: k[0], uRB: k[1], uSeed: h.seed, uNR: nr }); if (nr) g.set({ uRing: RG }); gl.bindVertexArray(h.m.vao); gl.drawElements(gl.TRIANGLES, g.halfN, gl.UNSIGNED_SHORT, 0); }
/* ロープはカメラに付いている（どの画面比でも上端に来る） */
function ropeM() { const r = g.rt, u = g.up, b = v3.mul(g.fw, -1), e = v3.add(v3.add(g.eye, v3.mul(g.fw, 9)), v3.mul(u, S.rk||0)); return new Float32Array([...r,0, ...u,0, ...b,0, ...e,1]); }
function layout() { const w = innerWidth, h = innerHeight; g.resize(w, h, Math.min(devicePixelRatio || 1, S.dpr)); g.camera(0); { const r = g.ray(w/2, h*.045), k = r[1]/r[2]; SOFT.FEEL.roof = [g.eye[1] - k*g.eye[2], k]; const f = g.fw, e = g.eye; SOFT.FEEL.side = [-g.th*(e[1]*f[1] + e[2]*f[2]), g.th*f[1], g.th*f[2]]; } const pts = []; for (let i = 0; i <= 64; i++) { const u = i/64, x = -.03 + u*1.06, v = .012 + .055*Math.sin(Math.PI*((clamp((x-.045)/.91,0,1)*2)%1)); pts.push([(x*2-1)*g.th*9, (1-v*2)*g.tv*9, 0]); } g.rope(pts); for (const o of orns) if (o.mode === 'hang') o.sc = ornScale(o); }
S.dpr = +(Q.get('dpr') || 1.75);

/* ---- ループ。重い端末では解像度だけ下げる ---- */
let prev = 0, slow = 0, cnt = 0;
/* 描く細かさの自動調整。50コマの平均で見る。重い→一段下げる。軽い時間が続く→一段もどす（もどして重くなった回数が2回になったら、もうもどさない）。
   2段下げても速くならない→細かさのせいではない（省電力で毎秒30回に制限されている時など）ので、もとにもどして固定 */
const FIT = { from: 0, m: 0, down: 0, easy: 0, up: 0, fail: 0, fixed: false };
function fit(m) { const F = FIT; if (F.fixed) return; const set = d => { S.dpr = clamp(d, 1, 1.75); layout(); }; if (F.up) F.up--;
  if (m > .0215) { F.easy = 0; if (F.up) { F.fail++; F.up = 0; } if (!F.down) { F.from = S.dpr; F.m = m; } if (F.down >= 2 && m > F.m*.93) { F.fixed = true; set(F.from); } else if (S.dpr > 1) { F.down++; set(S.dpr - .2); } }
  else { F.down = 0; if (++F.easy >= 6 && S.dpr < 1.75 && F.fail < 2) { F.easy = 0; F.up = 6; set(S.dpr + .2); } } }
function frame(now) { if (!api.manual) { requestAnimationFrame(frame); const dt = prev ? (now - prev)/1000 : 1/60; prev = now; update(dt); draw(); S.frames++;
  if (dt < .5 && !Q.has('dpr')) { slow += dt; if (++cnt === 50) { const m = slow/50; api.ms = m*1000; slow = cnt = 0; fit(m); } } } }
const api = window.O04 = { S, fruits, gums, halves, orns, parts, ptrs, flowers, g, update, draw, sprout, size, ignite, work, festival, tint, H, B, pick, reg: REG, weightOf, landed, manual: false, resume() { api.manual = false; prev = 0; requestAnimationFrame(frame); } };
addEventListener('resize', () => { S.dpr = Math.min(S.dpr, 1.75); layout(); }); layout();
fruits.slice(0, 7).forEach((f, i) => { sprout(f, [.10,.02,.14,.05,.06,.46,.03][i]); f.s.reset(size(f, f.G)); });
draw(); cv.className = 'on'; requestAnimationFrame(frame);
if (Q.has('lab')) { const s = document.createElement('script'); s.src = 'js/lab.js'; document.body.appendChild(s); }
})();
