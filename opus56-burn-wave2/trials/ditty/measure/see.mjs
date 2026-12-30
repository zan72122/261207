// 見やすさ検査：4季節×5場面で、5歳児が「さわるもの」を絵から見分けられるかを測る
//   node measure/see.mjs measure 0      … 季節0（はる）だけ測り、途中の結果を TMP に置く（1=なつ 2=あき 3=ふゆ）
//   node measure/see.mjs shots 0        … 季節0を早送りで遊び、s0・s2・s3・朝の画面を TMP に撮る（dpr 1）
//   node measure/see.mjs sum            … 4季節ぶんをまとめて判定し、results/see.json に書く
//
// 【測り方】同じ瞬間を「物あり」「物なし」「物だけ印の色で塗った絵」の3通りに描き、見えている部分の画素を正確に切り出す。
//   画素は線形RGBで平均し、CIELAB の色差（ΔE00）と相対輝度の比（コントラスト）を出す。色覚は Machado 2009（強度1.0）の行列を線形RGBに掛ける。
//
// 【合格の線】2026-12-30 16:20、1回も測る前に決めた。測ったあとは動かさない。
//   目安：ΔE00 は 2 で「並べれば分かる」、10 で「ひと目でちがう色」、20 で「探さなくても目に入る」。葉や草には筆あとのむらがあるので、2 ではなく 10〜20 を使う。
const LINE = {
  peek:  { dE: 15, edge: .70, cvdDE: 10, cvdEdge: .60 },  // ①のぞく動物：全体と周りの ΔE、りんかくのうち ΔE>=10 で切れて見える割合
  stage: { dE: 15, edge: .70, cvdDE: 10, cvdEdge: .60 },  // （おまけ）舞台に出ている動物も同じ線
  lamp:  { bud: 15, half: 15, full: 20, ring: 10, cvd: 10, cvdRing: 6 }, // ②実の本体と「灯りのない葉」の ΔE（葉に埋もれないか）、ring＝にじみもふくめた、すぐ周りとの ΔE（形が見えるか）
  step:  { dE: 8, light: 1.5, mix: .10, cvdDE: 5 },       // ②段の差：同じ色どうしで本体の ΔE と、放つ光の量の比。mix＝色ちがいもふくめ「半分」のほうが明るく見える組の割合（少ないほどよい）
  hand:  { dE: 20, edge: .80, cvdDE: 15, cvdEdge: .70 },  // ③手の見本：いちばん目立つべきなので、動物より高い線
  ring:  { share: .70, cvdShare: .60 }                    // ③光の輪：輪の線のうち、下の絵と ΔE>=10 ちがう画素の割合
};
import { open } from './open.mjs'; import { save, ROOT, mean, q } from './lib.mjs'; import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync } from 'fs'; import { createHash } from 'crypto';
const TMP = process.env.SEE_TMP || '/tmp/claude-0/s/476857719584/scratchpad/20/', SEASON = ['はる', 'なつ', 'あき', 'ふゆ'], SCENE = ['夕方', '宵', '満月', '夜ふけ', '朝'], PEOPLE = ['ふつう', 'P型', 'D型'];
const COLORS = { mari: '#ff9db0', bass: '#ffb060', drum: '#ffd45e', harp: '#ffe9a8', acc: '#a6e36a', shake: '#ff8f5a', oca: '#8fc8ff', vln: '#ff7a6a', glock: '#d0a6ff' }, IDS = Object.keys(COLORS);
const hash = () => { const h = createHash('sha1'); for (const f of ['util', 'puppet', 'animals_bass_drum', 'animals_harp_acc', 'animals_shake_oca', 'animals_vln_glock', 'world', 'sky', 'flora', 'fx', 'guide', 'game', 'main']) h.update(readFileSync(ROOT + `game/js/${f}.js`)); return h.digest('hex').slice(0, 10); };

// ---- 色の計算 ----
const M = [[1, 0, 0, 0, 1, 0, 0, 0, 1], [.152286, 1.052583, -.204868, .114503, .786281, .099216, -.003882, -.048116, 1.051998], [.367322, .860646, -.227968, .280085, .672501, .047413, -.011820, .042940, .968881]];
const see = (c, p) => { const m = M[p]; return [0, 3, 6].map(i => Math.min(1, Math.max(0, m[i] * c[0] + m[i + 1] * c[1] + m[i + 2] * c[2]))); }, lum = c => .2126 * c[0] + .7152 * c[1] + .0722 * c[2];
const lab = c => { const X = (.4124564 * c[0] + .3575761 * c[1] + .1804375 * c[2]) / .95047, Y = .2126729 * c[0] + .7151522 * c[1] + .072175 * c[2], Z = (.0193339 * c[0] + .119192 * c[1] + .9503041 * c[2]) / 1.08883, f = t => t > .008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116, a = f(X), b = f(Y), d = f(Z); return [116 * b - 16, 500 * (a - b), 200 * (b - d)]; };
function de00(p, r) {
  const D = Math.PI / 180, [L1, a1, b1] = p, [L2, a2, b2] = r, C = (Math.hypot(a1, b1) + Math.hypot(a2, b2)) / 2, G = .5 * (1 - Math.sqrt(C ** 7 / (C ** 7 + 25 ** 7))), A1 = a1 * (1 + G), A2 = a2 * (1 + G), c1 = Math.hypot(A1, b1), c2 = Math.hypot(A2, b2), hh = (a, b) => a || b ? (Math.atan2(b, a) / D + 360) % 360 : 0, h1 = hh(A1, b1), h2 = hh(A2, b2);
  let dh = c1 * c2 ? h2 - h1 : 0; if (dh > 180) dh -= 360; else if (dh < -180) dh += 360; const dH = 2 * Math.sqrt(c1 * c2) * Math.sin(dh / 2 * D), Lm = (L1 + L2) / 2, Cm = (c1 + c2) / 2, hm = !(c1 * c2) ? h1 + h2 : Math.abs(h1 - h2) <= 180 ? (h1 + h2) / 2 : (h1 + h2 + 360) / 2 % 360;
  const T = 1 - .17 * Math.cos((hm - 30) * D) + .24 * Math.cos(2 * hm * D) + .32 * Math.cos((3 * hm + 6) * D) - .2 * Math.cos((4 * hm - 63) * D), Sl = 1 + .015 * (Lm - 50) ** 2 / Math.sqrt(20 + (Lm - 50) ** 2), Sc = 1 + .045 * Cm, Sh = 1 + .015 * Cm * T, Rt = -Math.sin(60 * Math.exp(-(((hm - 275) / 25) ** 2)) * D) * 2 * Math.sqrt(Cm ** 7 / (Cm ** 7 + 25 ** 7)), x = (L2 - L1) / Sl, y = (c2 - c1) / Sc, z = dH / Sh;
  return Math.sqrt(x * x + y * y + z * z + Rt * y * z);
}
const dE = (a, b, p = 0) => de00(lab(see(a, p)), lab(see(b, p))), ratio = (a, b, p = 0) => { const x = lum(see(a, p)), y = lum(see(b, p)); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
const r1 = v => Math.round(v * 10) / 10, r2 = v => Math.round(v * 100) / 100, hexLin = h => [1, 3, 5].map(i => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }), toHex = c => '#' + c.map(v => Math.round(255 * (v <= .0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - .055)).toString(16).padStart(2, '0')).join('');

// ---- ページの中で動く部分：場面を作り、画素を切り出す ----
function pageKit() {
  const { Game } = __game, G = Game.G, cvs = document.getElementById('c'), g = cvs.getContext('2d', { alpha: false }), LIN = new Float32Array(256).map((_, v) => (v /= 255, v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4));
  globalThis.requestAnimationFrame = () => 0; const S0 = { update: Game.update, peek: Animals.peek, draw: Animals.draw, lamps: FX.lamps, over: FX.over, guide: Guide.draw }; Game.update = () => { }; G.stage = 'play'; G.intro = 0;
  const id = n => [255, n, 254], css = n => `rgb(255,${n},254)`, tmp = document.createElement('canvas'); tmp.width = cvs.width; tmp.height = cvs.height; const tg = tmp.getContext('2d');
  // 絵を1枚、印の色の影絵にして置く（人形のように、線や丸でも描くもの用）
  const flat = (fn, n) => (...a) => { const m = g.getTransform(); tg.setTransform(1, 0, 0, 1, 0, 0); tg.globalCompositeOperation = 'source-over'; tg.globalAlpha = 1; tg.clearRect(0, 0, tmp.width, tmp.height); tg.setTransform(m); fn(tg, ...a.slice(1)); tg.setTransform(1, 0, 0, 1, 0, 0); tg.globalCompositeOperation = 'source-in'; tg.fillStyle = css(typeof n === 'function' ? n(a) : n); tg.fillRect(0, 0, tmp.width, tmp.height); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.drawImage(tmp, 0, 0); g.restore(); };
  // drawImage と stroke を横取りして、1枚ずつ別の印の色で塗る（灯りの実・手・輪用）。pick(絵,何番目)→印の番号 か null（描かない）
  const P = CanvasRenderingContext2D.prototype, stamp = new Map(); function hijack(fn, pick, line) { let k = 0; g.drawImage = function (im, ...a) { if (this.globalCompositeOperation === 'lighter') return; const n = pick(im, k++, this); if (n == null) return; const key = n; let m = stamp.get(im); if (!m) stamp.set(im, m = {}); let c = m[key]; if (!c) { c = m[key] = document.createElement('canvas'); c.width = im.width; c.height = im.height; const q = c.getContext('2d'); q.drawImage(im, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = css(n); q.fillRect(0, 0, c.width, c.height); } const ga = this.globalAlpha; this.globalAlpha = 1; P.drawImage.call(this, c, ...a); this.globalAlpha = ga; }; g.stroke = function () { if (line == null) return; const s = this.strokeStyle, ga = this.globalAlpha; this.strokeStyle = css(line); this.globalAlpha = 1; P.stroke.call(this); this.strokeStyle = s; this.globalAlpha = ga; }; try { fn(); } finally { delete g.drawImage; delete g.stroke; stamp.clear(); } }
  const noGlow = fn => { g.drawImage = function (...a) { if (this.globalCompositeOperation !== 'lighter') P.drawImage.apply(this, a); }; try { return fn(); } finally { delete g.drawImage; } }; // 印の絵では、上に重なる光のにじみを描かない（印の色が変わってしまうため）
  const shot = () => { __game.draw(); return g.getImageData(0, 0, cvs.width, cvs.height).data; }, S = () => __game.S, px = (x, y) => [x * S() + cvs.width / 2, y * S() + cvs.height - 1000 * S()];
  const isId = (d, i, n) => d[i] === 255 && d[i + 1] === n && d[i + 2] === 254;
  // 印 n の画素の範囲を [x0,y0,x1,y1] の中から集める → 内・周りの平均（線形RGB）と、りんかくの内外の組
  function region(A, C, n, box, r0, r1, skip, edge) {
    const W = cvs.width, H = cvs.height, x0 = Math.max(0, box[0] | 0), y0 = Math.max(0, box[1] | 0), x1 = Math.min(W - 1, box[2] | 0), y1 = Math.min(H - 1, box[3] | 0), w = x1 - x0 + 1, h = y1 - y0 + 1; if (w < 3 || h < 3) return null; const m = new Uint8Array(w * h); let cnt = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = ((y + y0) * W + x + x0) * 4; if (isId(C, i, n)) { m[y * w + x] = 1; cnt++; } else if (skip && C[i] === 255 && C[i + 2] === 254) m[y * w + x] = 2; } if (cnt < 12) return null;
    // 外側への距離（チェスのキングの歩数）を r1 まで
    const D = new Int16Array(w * h).fill(9999); for (let i = 0; i < D.length; i++) if (m[i] === 1) D[i] = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; let v = D[i]; if (x) v = Math.min(v, D[i - 1] + 1); if (y) v = Math.min(v, D[i - w] + 1); D[i] = v; } for (let y = h; y--;) for (let x = w; x--;) { const i = y * w + x; let v = D[i]; if (x < w - 1) v = Math.min(v, D[i + 1] + 1); if (y < h - 1) v = Math.min(v, D[i + w] + 1); D[i] = v; }
    const a = [0, 0, 0], b = [0, 0, 0]; let nb = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const j = y * w + x, i = ((y + y0) * W + x + x0) * 4; if (m[j] === 1) for (let k = 0; k < 3; k++) a[k] += LIN[A[i + k]]; else if (!m[j] && D[j] >= r0 && D[j] <= r1) { nb++; for (let k = 0; k < 3; k++) b[k] += LIN[A[i + k]]; } }
    const out = { n: cnt, in: a.map(v => v / cnt), ring: b.map(v => v / Math.max(1, nb)), cx: 0, cy: 0 };
    if (edge) { out.edge = []; const R = edge; let c = 0; for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const j = y * w + x; if (m[j] !== 1 || (m[j - 1] === 1 && m[j + 1] === 1 && m[j - w] === 1 && m[j + w] === 1)) continue; if (c++ % 5) continue; const p = [0, 0, 0], q = [0, 0, 0]; let np = 0, nq = 0; for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) { if (dx * dx + dy * dy > R * R) continue; const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const jj = Y * w + X, i = ((Y + y0) * W + X + x0) * 4; if (m[jj] === 1) { np++; for (let k = 0; k < 3; k++) p[k] += LIN[A[i + k]]; } else if (D[jj] >= 2) { nq++; for (let k = 0; k < 3; k++) q[k] += LIN[A[i + k]]; } } if (np > 4 && nq > 4) out.edge.push([...p.map(v => v / np), ...q.map(v => v / nq)]); } }
    return out;
  }
  const quiet = () => { for (const a of Game.list) { a.peek = 0; a.spot = -1; a.on = false; a.hop = 0; a.air = 0; } Flies.count = 0; Guide.hide(); Guide.update(1); };
  const K = {
    scene(season, look, t = 20) { World.season = season; World.drop([]); G.look = -1; G.bg = G.prev = null; Game.show(look); G.prev = null; G.fade = 1; G.scene = look; G.t = t; G.beat = 36.25; FX.tier = Math.min(3, look); FX.blossom = 0; for (const k in Animals.all) { if (!Animals.ready(k)) Animals.bake(k, World.S); Animals.tint(k, ...World.PAL[look].tint); } quiet(); for (const f of Flora.flowers.slice()) f.gone = 1; for (let i = 0; i < 200; i++) Sky.update(1 / 20, t, 36.25, look); Flora.update(1 / 60, t, 36.25); for (let i = 0; i < World.LAMPS.length; i++) FX.setLit(i); FX.update(3, t, 36.25); },
    // ①のぞく動物。4つのしげみに4匹ずつ、うろにはふくろう
    peek(rot) {
      quiet(); const who = Game.list.map(a => a.id).filter(i => i !== 'mari' && i !== 'oca'), put = [0, 1, 2, 3].map(k => who[(rot + k) % 7]); put.forEach((n, k) => Object.assign(G.animals[n], { spot: k, peek: 1 })); if (!rot) Object.assign(G.animals.oca, { spot: Game.HOLLOW, peek: 1 });
      const num = { oca: 90 }; put.forEach((n, k) => num[n] = 10 + k * 20); const A = shot(); Animals.peek = (g_, n, ...a) => flat((q, nn, ...b) => S0.peek(q, nn, ...b), num[n])(g_, n, ...a); const C = noGlow(shot); Animals.peek = S0.peek; const out = [];
      for (const n of [...put, ...(rot ? [] : ['oca'])]) { const h = Game.spotOf(G.animals[n].spot), [x, y] = px(h.x, h.y), s = S(), r = region(A, C, num[n], n === 'oca' ? [x - 80 * s, y - 110 * s, x + 80 * s, y + 40 * s] : [x - 230 * s, y - 420 * s, x + 230 * s, y + 40 * s], 3, Math.round(22 * s), false, Math.max(3, Math.round(5 * s))); out.push({ id: n, spot: G.animals[n].spot, ...r }); } quiet(); return out;
    },
    stage() { quiet(); const seat = { mari: [0, 812], bass: [-322, 728], drum: [312, 738], harp: [168, 652], acc: [-172, 890], shake: [172, 902], oca: [-150, 650], vln: [438, 826], glock: [-424, 838] }, ids = Object.keys(seat); for (const n of ids) Object.assign(G.animals[n], { on: true, x: seat[n][0], y: seat[n][1] }); const A = shot(); Animals.draw = (g_, n, ...a) => flat((q, nn, ...b) => S0.draw(q, nn, ...b), 10 + ids.indexOf(n) * 20)(g_, n, ...a); const C = noGlow(shot); Animals.draw = S0.draw; const s = S(), out = ids.map((n, k) => { const [x, y] = px(...seat[n]); return { id: n, ...region(A, C, 10 + k * 20, [x - 170 * s, y - 330 * s, x + 170 * s, y + 40 * s], 3, Math.round(22 * s), false, Math.max(3, Math.round(5 * s))) }; }); quiet(); return out; },
    // ②灯りの実。いまの段に「つぼみ・半分・満灯」を色を変えながら混ぜ、下の段は満灯にする
    lamps(colors, rounds) {
      quiet(); FX.lamps = () => { }; const B = shot(); FX.lamps = S0.lamps; const L = World.LAMPS, T = FX.tier, cur = L.map((l, i) => i).filter(i => L[i].tier === T), low = L.map((l, i) => i).filter(i => L[i].tier < T), out = [], s = S(), day = G.look === 4;
      for (let r = 0; r < rounds; r++) {
        const want = {}; for (let i = 0; i < L.length; i++) FX.setLit(i); low.forEach((i, k) => { want[i] = [2, (k + r) % 9]; }); cur.forEach((i, k) => { const u = (k * 7 + r * 5) % 19; want[i] = day ? [2, (k + r) % 9] : u === 18 ? [0, 0] : [1 + u % 2, u >> 1]; }); for (const i in want) if (want[i][0]) FX.setLit(+i, colors[want[i][1]], want[i][0] / 2); FX.update(3, G.t, G.beat); const A = shot(), at = {};
        // 描く順番から番号を割り当てる：暗いつぼみ（ほかの段）→ 灯った実といまの段のつぼみ
        const far = L.filter((l, i) => !FX.lit[i] && l.tier !== T).length, seq = L.map((l, i) => i).filter(i => FX.lit[i] || L[i].tier === T); FX.lamps = (...a) => hijack(() => S0.lamps(...a), (im, k, c) => { if (k < far) return null; const i = seq[k - far], m = c.getTransform(); at[i] = [m.e, m.f]; return 1 + i; }, null); const C = shot(); FX.lamps = S0.lamps;
        for (const i of [...cur, ...(r < 2 ? low : [])]) { const [x, y] = at[i], q = 46 * s, o = region(A, C, 1 + i, [x - q, y - q, x + q, y + q], 3, Math.round(12 * s), true, 0); if (!o) continue;
          // 灯りのない葉（物なしの絵で、同じ形・同じ周り）と、葉のむら、放つ光の量（いちばん近い実に数える）
          const b = region(B, C, 1 + i, [x - q, y - q, x + q, y + q], 3, Math.round(12 * s), true, 0); let sum = 0; const R = 34 * s, near = Object.entries(at).filter(([k, p]) => +k !== i && Math.hypot(p[0] - x, p[1] - y) < 2 * R).map(e => e[1]); for (let Y = Math.max(0, y - R | 0); Y < y + R; Y++) for (let X = x - R | 0; X < x + R; X++) { const d = (X - x) ** 2 + (Y - y) ** 2; if (d > R * R || near.some(p => (X - p[0]) ** 2 + (Y - p[1]) ** 2 < d)) continue; const j = (Y * cvs.width + X) * 4; sum += Math.max(0, .2126 * (LIN[A[j]] - LIN[B[j]]) + .7152 * (LIN[A[j + 1]] - LIN[B[j + 1]]) + .0722 * (LIN[A[j + 2]] - LIN[B[j + 2]])); }
          out.push({ i, tier: L[i].tier, st: want[i][0], c: want[i][1], n: o.n / s / s, in: o.in, ring: o.ring, bgIn: b.in, bgRing: b.ring, light: sum / s / s, s: L[i].s }); }
      } for (let i = 0; i < L.length; i++) FX.setLit(i); return out;
    },
    // ③手の見本と、着いた時の輪。のぞく動物（いちばん多い使い方）と、草地の動物の上で
    hand(x, y, clock, animal) {
      quiet(); if (animal != null) Object.assign(G.animals[animal.id], animal.spot >= 0 ? { spot: animal.spot, peek: 1 } : { on: true, x: animal.x, y: animal.y }); Guide.draw = () => { }; const B = shot(); Guide.draw = S0.guide; Guide.tap(x, y); for (let u = 0; u < clock - 1e-6; u += 1 / 60) Guide.update(1 / 60); const A = shot(); let big = 0; Guide.draw = (...a) => hijack(() => S0.guide(...a), im => im.width < 90 ? null : 40, 80); const C = shot(); Guide.draw = S0.guide; const s = S(), [X, Y] = px(x, y);
      const h = region(A, C, 40, [X - 330 * s, Y - 330 * s, X + 330 * s, Y + 330 * s], 3, Math.round(22 * s), false, Math.max(3, Math.round(5 * s))), ring = []; let k = 0; for (let j = 0; j < C.length; j += 4) if (isId(C, j, 80) && k++ % 7 === 0) ring.push([0, 1, 2].map(q => LIN[A[j + q]]).concat([0, 1, 2].map(q => LIN[B[j + q]]))); quiet(); return { hand: h, ring };
    },
    // さわった所に出る光の輪（FX.ring）
    ring(x, y, color, t) { quiet(); FX.update(9, G.t, G.beat); FX.over = () => { }; const B = shot(); FX.over = S0.over; FX.ring(x, y, color); for (let u = 0; u < t - 1e-6; u += 1 / 60) FX.update(1 / 60, G.t, G.beat); const A = shot(), s = S(), [X, Y] = px(x, y), R = 100 * s, sec = Array.from({ length: 36 }, () => [0, 0, 0, 0, 0, 0, 0]); FX.update(9, G.t, G.beat);
      // 輪はぼけた帯なので、下の絵からいちばん大きく変わった半径を角度ごとに探し、その前後の平均をくらべる
      const out = []; for (let k = 0; k < 36; k++) { const a = k * Math.PI / 18; let best = null, bd = -1; for (let r = 8 * s; r < R; r += 1) { const xx = X + Math.cos(a) * r | 0, yy = Y + Math.sin(a) * r | 0; if (xx < 0 || yy < 0 || xx >= cvs.width || yy >= cvs.height) continue; const j = (yy * cvs.width + xx) * 4, d = Math.abs(A[j] - B[j]) + Math.abs(A[j + 1] - B[j + 1]) + Math.abs(A[j + 2] - B[j + 2]); if (d > bd) { bd = d; best = j; } } if (best != null) out.push([0, 1, 2].map(q => LIN[A[best + q]]).concat([0, 1, 2].map(q => LIN[B[best + q]]))); } return out; }
  }; globalThis.__see = K;
}

// ---- 測る ----
async function measure(season, looks) {
  const g = await open({ w: 1194, h: 834, dpr: +(process.env.DPR || 2) }); await g.page.evaluate(`(${pageKit})()`); const call = (fn, ...a) => g.page.evaluate(([fn, a]) => __see[fn](...a), [fn, a]);
  for (const look of looks) {
    const t0 = Date.now(); await call('scene', season, look); const o = { season, look, hash: hash(), peek: [], stage: [], lamps: [], hand: [], ring: [] }; for (let r = 0; r < 7; r++) o.peek.push(...await call('peek', r)); o.stage = await call('stage'); o.lamps = await call('lamps', Object.values(COLORS), look ? look === 4 ? 1 : 4 : 6);
    // 手：のぞく動物の上（しげみ4か所・うろ）と、草地の動物の上。上がっている時（0.1秒）と着いた時（0.55秒）、輪が広がった時（0.75秒）
    const spots = [['しげみ左奥', -545, 655 - 85, { id: 'bass', spot: 0 }], ['しげみ右奥', 548, 640 - 85 * .95, { id: 'drum', spot: 1 }], ['しげみ左前', -585, 890 - 85 * 1.3, { id: 'harp', spot: 2 }], ['しげみ右前', 590, 880 - 85 * 1.25, { id: 'glock', spot: 3 }], ['木のうろ', 0, 452 - 42, { id: 'oca', spot: 4 }], ['うさぎ', 0, 812 - 71, { id: 'mari', x: 0, y: 812 }], ['しか', 168, 652 - 60, { id: 'harp', x: 168, y: 652 }]];
    for (const [name, x, y, an] of spots) for (const c of [.45, .57, .8]) o.hand.push({ name, clock: c, ...await call('hand', x, y, c, an) });
    for (const [name, x, y] of [['草地の奥', -60, 560], ['草地のまんなか', 60, 730], ['草地の手前', -260, 960], ['空の左', -560, 200], ['空の右', 540, 330]]) for (const t of [.12, .3]) o.ring.push({ name, t, px: await call('ring', x, y, '#fff3c0', t) });
    writeFileSync(TMP + `m_${season}_${look}.json`, JSON.stringify(o)); console.log(SEASON[season], SCENE[look], ((Date.now() - t0) / 1000).toFixed(1) + '秒', 'のぞく', o.peek.length, '実', o.lamps.length, 'エラー', g.errors.length, g.errors[0] || '');
  } await g.close();
}

// ---- 早送りで遊んで撮る ----
async function shots(season, want) {
  const g = await open({ w: 1194, h: 834, dpr: 1 }), snap = async n => { await g.page.evaluate(() => { __game.step(1 / 60, 3); for (const k in Animals.all) Animals.tint(k, ...World.PAL[__game.Game.G.look].tint); __game.draw(); }); await g.page.screenshot({ path: TMP + `${n}_${season}.png` }); console.log(SEASON[season], n, JSON.stringify(await g.page.evaluate(() => { const s = __game.state(); return [s.t, s.stage, s.scene, s.lit, s.here.length, s.peek.map(p => p.id)]; }))); };
  await g.page.evaluate(s => { World.season = s; __game.Game.G.look = undefined; __game.Game.G.bg = null; __game.Game.show(0); __game.Game.begin(); }, season);
  const run = cond => g.page.evaluate(cond => { const f = new Function('s', 'return ' + cond), { Game } = __game; let k = globalThis.__k || 0; for (let i = 0; i < 240 * 60; i++) { if (i % 66 === 0) { const s = Game.state(); if (f(s)) break; if (s.peek[0]) { if (Game.G.t - (globalThis.__p ||= Game.G.t) > 3) { Game.down(1, s.peek[0].x, s.peek[0].y); Game.up(1); globalThis.__p = 0; } } else { globalThis.__p = 0; if (s.animals.length) { const a = s.animals[k++ % s.animals.length]; Game.down(1, a.x, a.y - 60); Game.up(1); } } } __game.step(1 / 60); } globalThis.__k = k; }, cond);
  await run('s.peek.length && s.t>12'); await g.page.evaluate(() => __game.step(1 / 60, 50)); await snap('s0'); await run('s.scene===2 && s.peek.length && __game.Game.G.fade>=1'); await g.page.evaluate(() => __game.step(1 / 60, 50)); await snap('s2'); await run('s.scene===3 && s.peek.length && __game.Game.G.fade>=1'); await g.page.evaluate(() => __game.step(1 / 60, 50)); await snap('s3'); await run('s.stage==="morning"'); await g.page.evaluate(() => __game.step(1 / 60, 125)); await snap('morning'); console.log('エラー', g.errors.slice(0, 3)); await g.close();
}

const [, , mode, arg, arg2] = process.argv; mkdirSync(TMP, { recursive: true });
if (mode === 'measure') await measure(+arg, (arg2 || '0,1,2,3,4').split(',').map(Number)); else if (mode === 'shots') await shots(+arg);
else if (mode === 'sum') { /* 下で */ }
