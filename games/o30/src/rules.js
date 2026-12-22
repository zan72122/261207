// まほうの規則。
// 世界の「もの」は、材料も家具も床のしみも、すべて同じ性質ベクトル v を持つ。
//   なべ   = 入れたものの v を足したもの
//   かける = なべの v を、相手の v に足すこと
//   見た目・動き・音 = derive(v) だけで決まる（組み合わせごとの特別扱いは一切ない）
export const AX = [
  'light',   // かるい
  'heavy',   // おもい
  'soft',    // ぷるぷる
  'goo',     // とろとろ
  'glow',    // ひかる
  'sparkle', // きらきら
  'hot',     // あつい
  'cold',    // つめたい
  'fluff',   // ふわふわ
  'big',     // おおきい
  'small',   // ちいさい
  'clear',   // すきとおる
  'bloom',   // さく
  'sweet',   // あまい
  'song',    // うたう
  'alive',   // いきている
  'rain'     // にじいろ（色をたくさん混ぜると生まれる）
];
export const NA = AX.length;
export const I = Object.fromEntries(AX.map((k, i) => [k, i]));
export const CAP = 2.6; // 重ねがけの上限（1つの性質あたり）

export const SOAK = 5.5; // しみこめるまほうの総量

export function vec(o = {}) {
  const v = new Float32Array(NA);
  for (const k in o) v[I[k]] = o[k];
  return v;
}
const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
const mix = (a, b, t) => a + (b - a) * t;
export const sat = x => 1 - Math.exp(-1.15 * Math.max(0, x));

// ---------- 色（OKLab で混ぜる。どう混ぜても濁らせない） ----------
export function hexLin(h) {
  const n = typeof h === 'number' ? h : parseInt(h.slice(1), 16);
  return [16, 8, 0].map(s => {
    const c = ((n >> s) & 255) / 255;
    return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
}
export function lin2lab([r, g, b]) {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s
  ];
}
export function lab2lin([L, a, b]) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    clamp(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, 0, 1),
    clamp(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, 0, 1),
    clamp(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s, 0, 1)
  ];
}
export const lch = (L, C, h) => [L, C * Math.cos((h * Math.PI) / 180), C * Math.sin((h * Math.PI) / 180)];

// ---------- 材料 ----------
// 1つの材料は1つの主役の性質を持つ。色は「見たままの色」。
export const ING = [
  { id: 'strawberry', v: { sweet: 1 }, lab: lch(0.68, 0.19, 12), note: 0 },
  { id: 'feather', v: { light: 1 }, lab: lch(0.82, 0.115, 238), note: 7 },
  { id: 'star', v: { sparkle: 1, glow: 0.35 }, lab: lch(0.87, 0.165, 92), note: 9 },
  { id: 'moon', v: { glow: 1.1 }, lab: lch(0.76, 0.155, 288), note: 4 },
  { id: 'jelly', v: { soft: 1 }, lab: lch(0.82, 0.18, 150), note: 2 },
  { id: 'honey', v: { goo: 1 }, lab: lch(0.78, 0.165, 72), note: -3 },
  { id: 'snow', v: { cold: 1 }, lab: lch(0.87, 0.10, 212), note: 12 },
  { id: 'flame', v: { hot: 1 }, lab: lch(0.71, 0.2, 45), note: 5 },
  { id: 'stone', v: { heavy: 1 }, lab: lch(0.56, 0.09, 290), note: -12 },
  { id: 'pompom', v: { fluff: 1 }, lab: lch(0.82, 0.12, 345), note: 0 },
  { id: 'mushroom', v: { big: 1 }, lab: lch(0.66, 0.2, 28), note: -5 },
  { id: 'pea', v: { small: 1 }, lab: lch(0.8, 0.19, 128), note: 14 },
  { id: 'marble', v: { clear: 1 }, lab: lch(0.84, 0.12, 192), note: 11 },
  { id: 'flower', v: { bloom: 1 }, lab: lch(0.74, 0.17, 330), note: 4 },
  { id: 'bell', v: { song: 1 }, lab: lch(0.83, 0.15, 85), note: 7 },
  { id: 'egg', v: { alive: 1 }, lab: lch(0.84, 0.13, 58), note: 2 }
];

// ---------- なべ ----------
export const POT_CAP = 5;
export class Brew {
  constructor() { this.items = []; }
  get total() { return this.items.reduce((s, i) => s + i.w, 0); }
  add(v, lab, w = 1, note = 0) {
    // なべの大きさは有限。あふれたぶん、古い材料が少しずつうすまる
    const t = this.total;
    if (t + w > POT_CAP) {
      const k = Math.max(0, (POT_CAP - w) / t);
      for (const it of this.items) it.w *= k;
    }
    this.items.push({ v: Float32Array.from(v), lab: [...lab], w, note });
    this.items = this.items.filter(i => i.w > 0.06);
  }
  clear() { this.items = []; }
  // いま、ひとすくいすると手に入る薬
  potion() {
    const n = this.total, v = new Float32Array(NA);
    if (n < 0.01) return { v, lab: lch(0.86, 0.075, 218), n: 0, notes: [0, 7, 12] };
    const conc = Math.min(1, 2.4 / n);
    let L = 0, a = 0, b = 0, C = 0, hx = 0, hy = 0, wc = 0;
    const buckets = new Set();
    for (const it of this.items) {
      for (let i = 0; i < NA; i++) v[i] += it.v[i] * it.w * conc;
      const c = Math.hypot(it.lab[1], it.lab[2]);
      L += it.lab[0] * it.w; a += it.lab[1] * it.w; b += it.lab[2] * it.w; C += c * it.w;
      if (c > 0.05) {
        hx += (it.lab[1] / c) * it.w; hy += (it.lab[2] / c) * it.w; wc += it.w;
        if (it.w > 0.2) buckets.add(Math.round(((Math.atan2(it.lab[2], it.lab[1]) / Math.PI) * 180 + 360) / 48) % 7);
      }
    }
    L /= n; a /= n; b /= n; C /= n;
    // 反対の色どうしでも灰色にしない：彩度は材料の平均の 85% を保つ
    let c = Math.hypot(a, b);
    if (c < 0.02) { const l = this.items[this.items.length - 1].lab; a = l[1]; b = l[2]; c = Math.hypot(a, b) || 1; }
    const want = Math.max(c, C * 0.85);
    a *= want / c; b *= want / c;
    // いろんな色が4色以上そろうと、にじになる
    const spread = wc > 0 ? 1 - Math.hypot(hx, hy) / wc : 0;
    const r = buckets.size >= 4 ? clamp((spread - 0.3) / 0.4, 0, 1) : 0;
    v[I.rain] = Math.max(v[I.rain], r * 1.6);
    return { v, lab: [clamp(L, 0.5, 0.9), a, b], n, notes: this.items.slice(-6).map(i => i.note) };
  }
}

// ---------- 薬を相手に足す ----------
export function pourInto(v, potion) {
  const out = new Float32Array(NA);
  if (potion.n < 0.01) return out; // ただの水：まほうが洗い流される
  // しみこめる量には限りがある（なべと同じ規則）。古いまほうが少しずつうすまるので、新しい薬は必ず見える
  let a = 0, b = 0;
  for (let i = 0; i < NA - 1; i++) { a += v[i]; b += potion.v[i]; }
  const k = a + b > SOAK ? Math.max(0, SOAK - b) / a : 1;
  for (let i = 0; i < NA; i++) out[i] = Math.min(CAP, v[i] * k + potion.v[i]);
  return out;
}

// ---------- 性質 → ふるまい（すべての「もの」に共通の、ただ1つの規則） ----------
export function derive(v, mass = 1) {
  const g = k => v[I[k]];
  // 反対の性質は打ち消し合わず、「かわりばんこ」に現れる
  const lift = g('light') - g('heavy'), seesaw = Math.min(sat(g('light')), sat(g('heavy')));
  const temp = g('hot') - g('cold'), steam = Math.min(sat(g('hot')), sat(g('cold')));
  const size = g('big') - g('small'), breathe = Math.min(sat(g('big')), sat(g('small')));
  const up = sat(lift), down = sat(-lift);
  const hot = Math.max(sat(temp), steam * 0.55), cold = Math.max(sat(-temp), steam * 0.45);
  const hotN = sat(temp), coldN = sat(-temp);
  const gooRaw = sat(g('goo')), softRaw = sat(g('soft')), fluffRaw = sat(g('fluff'));
  const song = sat(g('song')), alive = sat(g('alive')), bloom = sat(g('bloom')), sweet = sat(g('sweet'));
  const glow = sat(g('glow')), sparkle = sat(g('sparkle')), clear = sat(g('clear')), rain = sat(g('rain'));

  const goo = gooRaw * (1 + 0.5 * hotN);                       // あたたかい蜜はたくさん垂れる
  const visc = clamp(gooRaw * (1 - 0.5 * hotN) * (1 + 0.5 * coldN), 0, 1.3); // つめたい蜜はねばる
  const soft = softRaw * (1 - 0.55 * coldN);                   // 凍ったゼリーは細かくふるえる
  const scale = Math.exp(0.62 * Math.tanh(size * 0.75));
  const m = mass * Math.exp(1.2 * down - 1.1 * up) * Math.pow(scale, 1.5);
  const d = {
    up, down, seesaw, hot, cold, hotN, coldN, steam, breathe, goo, visc, soft, softRaw,
    glow, sparkle, clear, rain, bloom, sweet, song, alive, scale, mass: m,
    fluff: fluffRaw * (1 - 0.4 * gooRaw),                      // ぬれた毛は寝る
    alt: up > 0.02 ? (0.25 + 1.35 * up) / (1 + 0.16 * mass) : 0,  // うく高さ
    drift: up * (1 + 0.8 * fluffRaw) * (1 - 0.6 * Math.min(1, visc)),
    // ばね：やわらかいほどゆっくり大きく、つめたいほどはやく小さく
    freq: mix(30, 10, softRaw) * (1 + 1.1 * coldN) * (1 - 0.4 * Math.min(1, visc)) / Math.pow(scale, 0.6),
    damp: mix(0.34, 0.075, softRaw) * (1 + 2.2 * visc),
    give: 0.32 + 2.0 * softRaw * (1 - 0.35 * coldN) + 0.35 * fluffRaw,
    bounce: clamp(0.12 + 0.62 * softRaw + 0.18 * up + 0.14 * fluffRaw - 0.3 * gooRaw - 0.25 * down, 0, 0.82),
    slip: coldN * (1 - 0.8 * gooRaw),
    squat: 0.27 * down + 0.07 * hotN * gooRaw,
    melt: gooRaw * (0.35 + 0.65 * hotN),
    attract: sweet + 0.55 * bloom + 0.15 * glow,
    dance: song * (1 - 0.45 * down),
    beat: visc > 0.5 ? 0.5 : hotN > 0.4 ? 2 : 1,               // とろとろはゆっくり、あついとはやい
    hopH: 0.13 * (1 + 1.6 * up + 1.3 * softRaw - 0.5 * down) * (1 - 0.4 * Math.min(1, visc)),
    hopRate: (1 + 0.6 * hotN) * (1 - 0.45 * Math.min(1, visc)) / Math.sqrt(scale),
    quake: down * Math.sqrt(m)
  };
  // 声：見た目と同じ性質から音色を決める
  d.voice = {
    pitch: Math.pow(scale, -1.25) * (1 - 0.35 * down) * (1 + 0.12 * up),
    gliss: 0.45 * up - 0.35 * down,
    wob: softRaw, ring: Math.max(coldN, clear * 0.7), muffle: clamp(0.65 * fluffRaw + 0.45 * gooRaw, 0, 0.9),
    len: 1 + 0.9 * visc + 0.6 * glow, shimmer: clamp(glow * 0.6 + sparkle, 0, 1), song, alive, hot: hotN, thud: down
  };
  return d;
}

// 見た目の差を1つの数にする（自動検証用：どんな薬でも必ず目に見える変化があるか）
export function visible(d) {
  return [
    d.alt * 1.2, d.down * 1.1, d.seesaw, d.soft * 1.2, d.goo * 1.1, d.glow * 1.2, d.sparkle, d.hot, d.cold, d.steam,
    d.fluff * 1.3, Math.log(d.scale) * 1.6, d.breathe, d.clear * 1.2, d.bloom * 1.3, d.sweet * 1.1, d.song, d.alive * 1.3, d.rain
  ];
}
