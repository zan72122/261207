// 見やすさ検査：4季節×5場面で、5歳児が「さわるもの」を絵から見分けられるかを測る
//   node measure/see.mjs measure 0      … 季節0（はる）だけ測り、途中の結果を TMP に置く（1=なつ 2=あき 3=ふゆ）
//   node measure/see.mjs shots 0        … 季節0を早送りで遊び、s0・s2・s3・朝の画面を TMP に撮る（dpr 1）
//   node measure/see.mjs eyes          … のぞく動物の目が、しげみに隠れていないかを測る（季節・場面で変わらないので1回だけ）
//   SEE_PATCH=案.json をつけると、game/ を書きかえずに [[ファイル名, 元の文, 新しい文], …] を当てた版で測る（直し方の案を試す用）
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
  ring:  { share: .70, cvdShare: .60 },                   // ③光の輪：輪の線のうち、下の絵と ΔE>=10 ちがう画素の割合
  eyes:  .50 // のぞく動物の目が、左右とも半分以上見えること。※これだけは、画面を目で見て「顔が出ていない」と気づいたあとに足した検査（数を測る前に線を決めた）
};
import { open } from './open.mjs'; import { save, ROOT, mean, q } from './lib.mjs'; import { readFileSync, writeFileSync, existsSync, mkdirSync, readdirSync } from 'fs'; import { createHash } from 'crypto'; import { createServer } from 'http'; import { extname } from 'path';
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
    // のぞく動物の目が、しげみや草に隠れずに見えている割合。目の場所は、人形が目を描く時に読み取る
    eyes(rot, beat) {
      quiet(); G.beat = beat; const who = Game.list.map(a => a.id).filter(i => i !== 'mari' && i !== 'oca'), put = [0, 1, 2, 3].map(k => who[(rot + k) % 7]); put.forEach((n, k) => Object.assign(G.animals[n], { spot: k, peek: 1 })); if (!rot) Object.assign(G.animals.oca, { spot: Game.HOLLOW, peek: 1 }); const num = { oca: 90 }, at = {}, full = {}; put.forEach((n, k) => num[n] = 10 + k * 20); const E0 = Animals.kit.eyes; let now = '';
      Animals.kit.eyes = (q, x, y, gap, r, s, c) => { const m = q.getTransform(); at[now] = [-1, 1].map(k => { const p = m.transformPoint(new DOMPoint(x + k * gap, y)); return [p.x, p.y, r * Math.hypot(m.a, m.b)]; }); E0(q, x, y, gap, r, s, c); };
      Animals.peek = (g_, n, ...a) => { now = n; flat((q, nn, ...b) => { S0.peek(q, nn, ...b); const d = q.getImageData(0, 0, tmp.width, tmp.height).data; let c = 0; for (let i = 3; i < d.length; i += 4) c += d[i] > 200; full[n] = c; }, num[n])(g_, n, ...a); }; const C = noGlow(shot); Animals.peek = S0.peek; Animals.kit.eyes = E0; const out = [];
      for (const n in at) { let c = 0; for (let i = 0; i < C.length; i += 4) c += isId(C, i, num[n]); out.push({ id: n, spot: G.animals[n].spot, head: c / full[n], eyes: at[n].map(([x, y, r]) => { let a = 0, b = 0; for (let Y = y - r | 0; Y <= y + r; Y++) for (let X = x - r | 0; X <= x + r; X++) { if ((X - x) ** 2 + (Y - y) ** 2 > r * r) continue; b++; if (X >= 0 && Y >= 0 && X < cvs.width && Y < cvs.height && isId(C, (Y * cvs.width + X) * 4, num[n])) a++; } return a / b; }) }); } quiet(); return out;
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

function lampTable(o) { const md = a => a.sort((x, y) => x - y)[a.length >> 1], row = [], day = o.look === 4; let bad = [0, 0, 0]; for (const st of [0, 1, 2]) for (let c = 0; c < (st ? 9 : 1); c++) { const G = o.lamps.filter(l => l.st === st && l.c === c); if (!G.length) continue; const v = [0, 1, 2].map(p => [md(G.map(l => dE(l.in, l.bgRing, p))), md(G.map(l => dE(l.in, l.ring, p)))]), k = LINE.lamp, ok = v.map((x, p) => x[0] >= (p ? k.cvd : [k.bud, k.half, k.full][st]) && x[1] >= (p ? k.cvdRing : k.ring)); ok.forEach((x, p) => bad[p] += !x); if (ok.some(x => !x)) row.push(['つぼみ', '半分', '満灯'][st] + ':' + IDS[c] + ' ' + v.map((x, p) => (ok[p] ? '' : '×') + r1(x[0]) + '|' + r1(x[1])).join(' ')); } console.log(SEASON[o.season], SCENE[o.look], '不合格（ふつう/P/D）', bad.join('/'), row.join('、')); }

// ---- 測る ----
// 直し方の案を試す時の配信：game/ のファイルはそのまま、送る時にだけ文を入れかえる
const PATCH = process.env.SEE_PATCH ? JSON.parse(readFileSync(process.env.SEE_PATCH)) : null, MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript' };
const srv = () => PATCH ? new Promise(ok => { const s = createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), f = ROOT + u.slice(1); if (u.includes('..') || !existsSync(f)) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[extname(f)] || 'application/octet-stream' }); let b = readFileSync(f); for (const [name, from, to] of PATCH) if (u.endsWith('/' + name)) { const t = b.toString(); if (!t.includes(from)) throw Error('案が当たらない: ' + name + ' ' + from); b = Buffer.from(t.split(from).join(to)); } r.end(b); }).listen(0, () => ok({ url: 'http://localhost:' + s.address().port, close: () => s.close() })); }) : undefined;
async function eyes() {
  const g = await open({ w: 1194, h: 834, dpr: 2, srv: await srv() }); await g.page.evaluate(`(${pageKit})()`); await g.page.evaluate(() => __see.scene(0, 0)); const o = []; for (let r = 0; r < 7; r++) for (const b of [36, 36.5]) o.push(...await g.page.evaluate(([r, b]) => __see.eyes(r, b), [r, b])); writeFileSync(TMP + 'eyes.json', JSON.stringify({ hash: hash(), rows: o })); await g.close();
  const T = {}; for (const e of o) { const k = e.id + '@' + e.spot, m = Math.min(...e.eyes); T[k] ??= [1, 0, 0]; T[k][0] = Math.min(T[k][0], m); T[k][1] = Math.max(T[k][1], m); T[k][2] = e.head; } for (const k in T) console.log(k, '見えにくいほうの目', T[k].slice(0, 2).map(r2).join('〜'), '頭の見える割合', r2(T[k][2]));
}
async function measure(season, looks) {
  const g = await open({ w: 1194, h: 834, dpr: +(process.env.DPR || 2), srv: await srv() }); await g.page.evaluate(`(${pageKit})()`); const call = (fn, ...a) => g.page.evaluate(([fn, a]) => __see[fn](...a), [fn, a]);
  for (const look of looks) {
    const t0 = Date.now(); await call('scene', season, look); const o = { season, look, hash: hash(), S2: await g.page.evaluate(() => __game.S ** 2), peek: [], stage: [], lamps: [], hand: [], ring: [] }; if (process.env.SEE_ONLY !== 'lamps') { for (let r = 0; r < 7; r++) o.peek.push(...await call('peek', r)); o.stage = await call('stage'); } o.lamps = await call('lamps', Object.values(COLORS), look ? look === 4 ? 1 : 4 : 6);
    if (process.env.SEE_ONLY === 'lamps') { lampTable(o); continue; } // 案を試す時は、実だけ測って表を出す
    // 手：のぞく動物の上（しげみ4か所・うろ）と、草地の動物の上。上がっている時（0.1秒）と着いた時（0.55秒）、輪が広がった時（0.75秒）
    const spots = [['しげみ左奥', -545, 655 - 85, { id: 'bass', spot: 0 }], ['しげみ右奥', 548, 640 - 85 * .95, { id: 'drum', spot: 1 }], ['しげみ左前', -585, 890 - 85 * 1.3, { id: 'harp', spot: 2 }], ['しげみ右前', 590, 880 - 85 * 1.25, { id: 'glock', spot: 3 }], ['木のうろ', 0, 452 - 42, { id: 'oca', spot: 4 }], ['うさぎ', 0, 812 - 71, { id: 'mari', x: 0, y: 812 }], ['しか', 168, 652 - 60, { id: 'harp', x: 168, y: 652 }]];
    for (const [name, x, y, an] of spots) for (const c of [.45, .57, .8]) o.hand.push({ name, clock: c, ...await call('hand', x, y, c, an) });
    for (const [name, x, y] of [['草地の奥', -60, 560], ['草地のまんなか', 60, 730], ['草地の手前', -260, 960], ['空の左', -560, 200], ['空の右', 540, 330]]) for (const t of [.12, .3]) o.ring.push({ name, t, px: await call('ring', x, y, '#fff3c0', t) });
    writeFileSync(TMP + `m_${season}_${look}.json`, JSON.stringify(o)); console.log(SEASON[season], SCENE[look], ((Date.now() - t0) / 1000).toFixed(1) + '秒', 'のぞく', o.peek.length, '実', o.lamps.length, 'エラー', g.errors.length, g.errors[0] || '');
  } await g.close();
}

// ---- 早送りで遊んで撮る ----
async function shots(season, want) {
  const g = await open({ w: 1194, h: 834, dpr: 1, srv: await srv() }), snap = async n => { await g.page.evaluate(() => { __game.step(1 / 60, 3); for (const k in Animals.all) Animals.tint(k, ...World.PAL[__game.Game.G.look].tint); __game.draw(); }); await g.page.screenshot({ path: TMP + `${n}_${season}.png` }); console.log(SEASON[season], n, JSON.stringify(await g.page.evaluate(() => { const s = __game.state(); return [s.t, s.stage, s.scene, s.lit, s.here.length, s.peek.map(p => p.id)]; }))); };
  await g.page.evaluate(s => { World.season = s; __game.Game.G.look = undefined; __game.Game.G.bg = null; __game.Game.show(0); __game.Game.begin(); }, season);
  const run = cond => g.page.evaluate(cond => { const f = new Function('s', 'return ' + cond), { Game } = __game; let k = globalThis.__k || 0; for (let i = 0; i < 240 * 60; i++) { if (i % 66 === 0) { const s = Game.state(); if (f(s)) break; if (s.peek[0]) { if (Game.G.t - (globalThis.__p ||= Game.G.t) > 3) { Game.down(1, s.peek[0].x, s.peek[0].y); Game.up(1); globalThis.__p = 0; } } else { globalThis.__p = 0; if (s.animals.length) { const a = s.animals[k++ % s.animals.length]; Game.down(1, a.x, a.y - 60); Game.up(1); } } } __game.step(1 / 60); } globalThis.__k = k; }, cond);
  await run('s.peek.length && s.t>12'); await g.page.evaluate(() => __game.step(1 / 60, 50)); await snap('s0'); await run('s.scene===2 && s.peek.length && __game.Game.G.fade>=1'); await g.page.evaluate(() => __game.step(1 / 60, 50)); await snap('s2'); await run('s.scene===3 && s.peek.length && __game.Game.G.fade>=1'); await g.page.evaluate(() => __game.step(1 / 60, 50)); await snap('s3'); await run('s.stage==="morning"'); await g.page.evaluate(() => __game.step(1 / 60, 125)); await snap('morning'); console.log('エラー', g.errors.slice(0, 3)); await g.close();
}

const [, , mode, arg, arg2] = process.argv; mkdirSync(TMP, { recursive: true });
if (mode === 'measure') await measure(+arg, (arg2 || '0,1,2,3,4').split(',').map(Number)); else if (mode === 'shots') await shots(+arg);
else if (mode === 'eyes') await eyes(); else if (mode === 'sum') sum();

// ---- まとめて判定する ----
// 判定の単位：動物は「1匹×かくれ場所」、実は「段×色」の中央値、手と輪は「場所」（見えるいちばんよい瞬間）。どれも1つずつ合否を付け、平均でごまかさない。
function sum() {
  const med = a => { const b = a.slice().sort((x, y) => x - y), n = b.length; return n % 2 ? b[n >> 1] : (b[n / 2 - 1] + b[n / 2]) / 2; }, avg = a => [0, 1, 2].map(k => mean(a.map(v => v[k])));
  const cells = [], checks = [], add = (kind, season, scene, what, p, val, ok, note) => { checks.push({ kind, season, scene, what, p, val, ok, note }); return ok; }, share = (a, p, n = 10) => a.length ? a.filter(e => dE(e.slice(0, 3), e.slice(3), p) >= n).length / a.length : 0, hashes = new Set();
  for (let season = 0; season < 4; season++) for (let look = 0; look < 5; look++) {
    const f = TMP + `m_${season}_${look}.json`; if (!existsSync(f)) { console.log('まだ', SEASON[season], SCENE[look]); continue; } const o = JSON.parse(readFileSync(f)); hashes.add(o.hash); const c = { 季節: SEASON[season], 場面: SCENE[look] }, day = look === 4;
    // ① のぞく動物（朝には出てこないので、朝は参考）と、舞台の動物
    for (const [kind, list, L] of [['のぞく動物', o.peek, LINE.peek], ['舞台の動物', o.stage, LINE.stage]]) {
      const rows = []; for (const a of list) { const w = a.id + (a.spot >= 0 ? '@' + a.spot : ''); if (!a.in) { add(kind, season, look, w, 0, null, false, '見えない'); continue; } const v = [0, 1, 2].map(p => ({ dE: dE(a.in, a.ring, p), edge: share(a.edge, p), ratio: ratio(a.in, a.ring, p) })); rows.push({ w, area: a.n / (o.S2 || 2.782), v });
        v.forEach((x, p) => { const dl = p ? L.cvdDE : L.dE, el = p ? L.cvdEdge : L.edge; if (!(kind === 'のぞく動物' && day)) add(kind, season, look, w, p, { dE: r1(x.dE), edge: r2(x.edge), ratio: r2(x.ratio) }, x.dE >= dl && x.edge >= el); }); }
      const worst = rows.slice().sort((x, y) => x.v[0].dE - y.v[0].dE)[0]; c[kind] = { 色差の中央値: PEOPLE.map((_, p) => r1(med(rows.map(r => r.v[p].dE)))), 色差の最小: PEOPLE.map((_, p) => r1(Math.min(...rows.map(r => r.v[p].dE)))), りんかく割合の最小: PEOPLE.map((_, p) => r2(Math.min(...rows.map(r => r.v[p].edge)))), 明るさの比の中央値: r2(med(rows.map(r => r.v[0].ratio))), いちばん弱い: worst && worst.w, ...(kind === 'のぞく動物' && day ? { 参考: '朝には出てこない' } : {}) }; if (kind === 'のぞく動物') c[kind].見える広さ = Object.fromEntries(rows.map(r => [r.w, Math.round(r.area)]));
    }
    // ② 灯りの実
    const cur = o.lamps, T = Math.min(3, look), names = ['つぼみ', '半分', '満灯'], group = (st, col) => cur.filter(l => l.st === st && (col == null || l.c === col) && (st === 2 || l.tier === T)); c.灯りの実 = {};
    const leaf = p => q(cur.filter(l => l.tier === T).map(l => dE(l.bgIn, l.bgRing, p)), .95); c.葉のむら = PEOPLE.map((_, p) => r1(leaf(p)));
    for (const st of day ? [2] : [0, 1, 2]) { const t = {}; for (const col of st ? IDS.map((_, i) => i) : [null]) { const G = group(st, col); if (!G.length) { console.log('標本なし', season, look, st, col); continue; } const w = names[st] + (col == null ? '' : ':' + IDS[col]), v = [0, 1, 2].map(p => ({ leaf: med(G.map(l => dE(l.in, l.bgRing, p))), ring: med(G.map(l => dE(l.in, l.ring, p))), ratio: med(G.map(l => ratio(l.in, l.bgRing, p))) })), k = LINE.lamp; t[col == null ? '-' : IDS[col]] = { n: G.length, 葉との色差: v.map(x => r1(x.leaf)), すぐ周りとの色差: v.map(x => r1(x.ring)), 葉との明るさ比: r2(v[0].ratio), 色: toHex(avg(G.map(l => l.in))) };
        v.forEach((x, p) => add('灯りの実（葉に埋もれないか）', season, look, w, p, { leaf: r1(x.leaf), ring: r1(x.ring), ratio: r2(x.ratio), n: G.length }, x.leaf >= (p ? k.cvd : [k.bud, k.half, k.full][st]) && x.ring >= (p ? k.cvdRing : k.ring))); } c.灯りの実[names[st]] = t; }
    c.葉の色 = toHex(avg(cur.filter(l => l.tier === T).map(l => l.bgRing)));
    if (!day) { const bud = group(0), nl = l => l.light / l.s / l.s, B = avg(bud.map(l => l.in)), bl = med(bud.map(nl)), t = {}; for (let i = 0; i < 9; i++) { const h = group(1, i), u = group(2, i).filter(l => l.tier === T); if (!h.length || !u.length) continue; const H = avg(h.map(l => l.in)), F = avg(u.map(l => l.in)), hl = med(h.map(nl)), fl = med(u.map(nl)), a = [0, 1, 2].map(p => dE(B, H, p)), b = [0, 1, 2].map(p => dE(H, F, p)); t[IDS[i]] = { つぼみから半分の色差: a.map(r1), 半分から満灯の色差: b.map(r1), 光の量: [r1(bl), r1(hl), r1(fl)] };
        for (let p = 0; p < 3; p++) { add('段の差', season, look, 'つぼみ→半分:' + IDS[i], p, { dE: r1(a[p]) }, a[p] >= (p ? LINE.step.cvdDE : LINE.step.dE)); add('段の差', season, look, '半分→満灯:' + IDS[i], p, { dE: r1(b[p]), light: r2(fl / Math.max(.1, hl)) }, b[p] >= (p ? LINE.step.cvdDE : LINE.step.dE) && fl / Math.max(.1, hl) >= LINE.step.light); } }
      const h = group(1).map(l => l.light), u = group(2).filter(l => l.tier === T).map(l => l.light); let m = 0; for (const x of h) for (const y of u) m += x >= y; const mix = m / (h.length * u.length); add('段の差', season, look, '色ちがいの取りちがえ', 0, { mix: r2(mix) }, mix <= LINE.step.mix); c.段の差 = { 色ごと: t, 半分のほうが明るい組の割合: r2(mix) }; }
    // ③ 手と輪
    if (!day) { c.手の見本 = {}; for (const name of [...new Set(o.hand.map(h => h.name))]) { const H = o.hand.filter(h => h.name === name), v = [0, 1, 2].map(p => H.map(h => ({ dE: dE(h.hand.in, h.hand.ring, p), edge: share(h.hand.edge, p), ring: share(h.ring, p) }))), hv = v.map(a => a.reduce((x, y) => y.dE < x.dE ? y : x)), rv = v.map(a => Math.max(...a.map(x => x.ring))); c.手の見本[name] = { 手の色差: hv.map(x => r1(x.dE)), 手のりんかく: hv.map(x => r2(x.edge)), 輪の見える割合: rv.map(r2) }; for (let p = 0; p < 3; p++) { add('手の見本', season, look, name, p, { dE: r1(hv[p].dE), edge: r2(hv[p].edge) }, hv[p].dE >= (p ? LINE.hand.cvdDE : LINE.hand.dE) && hv[p].edge >= (p ? LINE.hand.cvdEdge : LINE.hand.edge)); add('手の見本の輪', season, look, name, p, { share: r2(rv[p]) }, rv[p] >= (p ? LINE.ring.cvdShare : LINE.ring.share)); } } }
    c.さわった輪 = {}; for (const name of [...new Set(o.ring.map(h => h.name))]) { const v = [0, 1, 2].map(p => Math.max(...o.ring.filter(h => h.name === name).map(h => share(h.px, p)))), e = [0, 1, 2].map(p => Math.max(...o.ring.filter(h => h.name === name).map(h => med(h.px.map(x => dE(x.slice(0, 3), x.slice(3), p)))))); c.さわった輪[name] = { 見える割合: v.map(r2), 色差の中央値: e.map(r1) }; v.forEach((x, p) => add('さわった輪', season, look, name, p, { share: r2(x), dE: r1(e[p]) }, x >= (p ? LINE.ring.cvdShare : LINE.ring.share))); }
    cells.push(c);
  }
  if (existsSync(TMP + 'eyes.json')) { const E = JSON.parse(readFileSync(TMP + 'eyes.json')), T = {}; hashes.add(E.hash); for (const e of E.rows) { const k = e.id + '@' + e.spot; T[k] = Math.min(T[k] ?? 1, ...e.eyes); } for (const k in T) add('のぞく動物の目', 0, 0, k, 0, r2(T[k]), T[k] >= LINE.eyes); }
  const kinds = [...new Set(checks.map(c => c.kind))], total = {}; for (const k of kinds) total[k] = Object.fromEntries(PEOPLE.map((n, p) => { const a = checks.filter(c => c.kind === k && c.p === p); return [n, `${a.filter(c => c.ok).length}/${a.length}`]; }));
  // 不合格は、同じ物をまとめて「どの季節・場面で」落ちたかを書く
  const bad = {}; for (const c of checks) if (!c.ok) { const k = `${c.kind}｜${PEOPLE[c.p]}｜${c.what}`; (bad[k] ||= []).push(`${SEASON[c.season]}・${SCENE[c.scene]} ${JSON.stringify(c.val)}`); }
  const out = { 説明: '4季節×5場面の見やすさ。値は CIELAB の色差 ΔE00（配列は ふつう・P型・D型 の順）と相対輝度の比。測り方と合格の線は measure/see.mjs の上のコメント（線は測る前に決めた）', ゲームの版: [...hashes], 合格の線: LINE, 合格の数: total, 不合格: bad, 場面ごとの値: cells }; if (existsSync(TMP + 'notes.json')) out.見て分かったこと = JSON.parse(readFileSync(TMP + 'notes.json'));
  save('see.json', out); console.log(JSON.stringify(total, null, 1), [...hashes]); const lines = Object.entries(bad).map(([k, v]) => `${v.length}件 ${k}: ${v.slice(0, 3).join(' / ')}`); console.log(lines.filter(l => !process.argv[3] || l.includes(process.argv[3])).sort((a, b) => parseInt(b) - parseInt(a)).slice(0, +(process.argv[4] || 60)).join('\n'));
}
