/* ============================================================
   部品 00  core  ─ 色・乱数・動きの基本（汎用）
   どの題材でも使う小道具。THREE だけに依存する。
     PARTS.oklch(L,C,H)          … OKLCH で色を作る（純白・純黒・無彩色を避けるため）
     PARTS.rng(seed)             … 決まった順の乱数
     PARTS.ease.*                … 動きの曲線
     PARTS.Spring({k,d,x})       … ばね。目標 .t へ .x が追いかける
     PARTS.Timeline()            … tween / after / loop をまとめて進める時計
   ============================================================ */
const PARTS = {};
{
  const { Color, Vector3 } = THREE;
  PARTS.oklch = (L, C, H, target = new Color()) => {
    const h = H * Math.PI / 180, a = C * Math.cos(h), b = C * Math.sin(h);
    const l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3;
    const f = v => Math.min(1, Math.max(.0006, v));
    return target.setRGB(f(4.0767416621 * l - 3.3077115913 * m + .2309699292 * s), f(-1.2684380046 * l + 2.6097574011 * m - .3413193965 * s), f(-.0041960863 * l - .7034186147 * m + 1.707614701 * s), THREE.LinearSRGBColorSpace);
  };
  PARTS.rng = seed => { let a = seed >>> 0; const f = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; f.range = (a, b) => a + (b - a) * f(); f.pick = l => l[Math.floor(f() * l.length)]; return f; };
  const clamp = PARTS.clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
  PARTS.lerp = (a, b, t) => a + (b - a) * t;
  PARTS.smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  PARTS.damp = (a, b, k, dt) => b + (a - b) * Math.exp(-k * dt);
  PARTS.ease = {
    lin: t => t, in: t => t * t * t, out: t => 1 - (1 - t) ** 3, io: t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2, sine: t => .5 - .5 * Math.cos(Math.PI * t),
    back: t => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2, elastic: t => t <= 0 ? 0 : t >= 1 ? 1 : 2 ** (-9 * t) * Math.sin((t * 8 - .75) * 2.0944) + 1,
    bounce: t => { const n = 7.5625, d = 2.75; return t < 1 / d ? n * t * t : t < 2 / d ? n * (t -= 1.5 / d) * t + .75 : t < 2.5 / d ? n * (t -= 2.25 / d) * t + .9375 : n * (t -= 2.625 / d) * t + .984375; }
  };
  PARTS.Spring = class { constructor({ k = 120, d = 12, x = 0 } = {}) { this.k = k; this.d = d; this.x = this.t = x; this.v = 0; } step(dt) { const n = Math.max(1, Math.ceil(dt / .012)); dt /= n; for (let i = 0; i < n; i++) { this.v += ((this.t - this.x) * this.k - this.v * this.d) * dt; this.x += this.v * dt; } return this.x; } kick(v) { this.v += v; return this; } };
  /* tween({t:秒, ease, on:(k)=>, delay}) は Promise を返す。kill(tag) で同じ札のものを止める */
  PARTS.Timeline = class {
    constructor() { this.list = []; this.time = 0; }
    tween({ t = 1, delay = 0, ease = PARTS.ease.io, on = () => { }, tag }) { if (tag) this.kill(tag); return new Promise(res => this.list.push({ t, w: delay, ease, on, tag, res, a: 0 })); }
    after(s, fn, tag) { return this.tween({ t: 0, delay: s, on: k => { if (k === 1 && fn) fn(); }, tag }); }
    kill(tag) { for (const o of this.list) if (o.tag === tag) o.dead = true; }
    /* a から b へ放物線で跳ぶ。obj は .position を持つもの */
    hop(obj, to, { t = .6, h = .5, delay = 0, tag, on, ease = PARTS.ease.sine } = {}) { let from; return this.tween({ t, delay, ease, tag, on: k => { from ??= obj.position.clone(); const p = to.isVector3 ? to : to(); obj.position.lerpVectors(from, p, k); obj.position.y += 4 * h * k * (1 - k); on && on(k); } }); }
    step(dt) { this.time += dt; const L = this.list; for (let i = 0; i < L.length; i++) { const o = L[i]; if (o.dead) continue; if (o.w > 0) { o.w -= dt; if (o.w > 0) continue; o.a = -o.w; } else o.a += dt; const k = o.t > 0 ? clamp(o.a / o.t) : 1; o.on(k >= 1 ? 1 : o.ease(k), k); if (k >= 1) { o.dead = true; o.res(); } } this.list = this.list.filter(o => !o.dead); }
  };
}
