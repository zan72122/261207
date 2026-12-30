// 計測の本体。Node でもブラウザでも同じものを走らせる。
import { Flock, sunflower, LANDED } from '../src/sim/flock.js';

const now = () => performance.now();
const GAP = 0.34; // 到着位置どうしの間隔（m）。鳥の翼をたたんだ幅 + 余裕

function rng(seed) { let s = seed >>> 0; return () => ((s = Math.imul(s ^ (s >>> 15), 0x2c1b3c6d) + 0x9e3779b9 >>> 0) / 4294967296); }

// どの条件も「散らばって飛ぶ → 一斉に餌へ → 餌のまわりで落ち着く」を同じ手順で行う
export const CONDITIONS = {
  spread:      { label: '分散（自由飛行）', feed: false },
  point:       { label: '密集・1点', feed: true, slots: () => 1 },
  slots8:      { label: '密集・到着位置8か所', feed: true, slots: () => 8 },
  slots32:     { label: '密集・到着位置32か所', feed: true, slots: () => 32 },
  slotsN4:     { label: '密集・到着位置 N/4 か所', feed: true, slots: (n) => Math.max(1, n >> 2) },
  slotsN:      { label: '密集・到着位置 N か所（1羽1か所）', feed: true, slots: (n) => n },
  slotsNland:  { label: '同上＋止まった鳥を計算から外す（ゲームの設計）', feed: true, slots: (n) => n, landing: true },
  pointCap:    { label: '密集・1点＋近傍12羽で打ち切り（対案）', feed: true, slots: () => 1, cap: 12 },
};

export function makeFlock(n, cond, search) {
  const c = CONDITIONS[cond], r = rng(7);
  const f = new Flock(n, { search, landing: !!c.landing, neighborCap: c.cap ?? 0 });
  for (let i = 0; i < n; i++) {
    // ゲームと同じ広さ：図書館のまわり 60 x 16 x 60 m。8 つの錨に分かれて回る
    const g = i % 8, a = g / 8 * Math.PI * 2;
    const ax = Math.cos(a) * 20, az = Math.sin(a) * 20, ay = 8 + (g % 3) * 3;
    f.add(ax + (r() - 0.5) * 16, ay + (r() - 0.5) * 7, az + (r() - 0.5) * 16, g % 4);
    f.roam(i, ax, ay, az, 7);
  }
  return f;
}
export function feed(f, cond, gap = GAP) {
  const c = CONDITIONS[cond]; if (!c.feed) return;
  const k = c.slots(f.n), pts = sunflower(k, gap);
  for (let i = 0; i < f.n; i++) { const s = i % k; f.goTo(i, pts[s * 2], 0.1, pts[s * 2 + 1]); }
}

// 近くの鳥がどれくらい重なっているか（見た目の質の目安）
export function crowding(f) {
  const d = []; const m = Math.min(f.n, 400);
  for (let i = 0; i < m; i++) {
    let b = 1e9;
    for (let j = 0; j < f.n; j++) if (j !== i) {
      const x = f.px[j] - f.px[i], y = f.py[j] - f.py[i], z = f.pz[j] - f.pz[i];
      const q = x * x + y * y + z * z; if (q < b) b = q;
    }
    d.push(Math.sqrt(b));
  }
  d.sort((a, b) => a - b);
  return { nearest: d[m >> 1], overlap: d.filter((x) => x < 0.15).length / m };
}

const pct = (a, p) => a[Math.min(a.length - 1, Math.floor(a.length * p))];

// 上下 1 割を捨てた平均。ブラウザの時計は 0.1 ミリ秒刻みなので、中央値では粗すぎる
export const trim = (a) => { const s = [...a].sort((x, y) => x - y), k = Math.floor(s.length * 0.1), t = s.slice(k, s.length - k); return t.reduce((x, y) => x + y, 0) / t.length; };

// 1 条件を測る。散らばり 3 秒 → 集まる 5 秒 → 落ち着いた 3 秒。60 Hz 固定刻み
export function measure(n, cond, search, opt = {}) {
  const f = makeFlock(n, cond, search), dt = 1 / 60;
  const settle = opt.settle ?? 180, gather = opt.gather ?? 300, hold = opt.hold ?? 180;
  const limit = opt.limitMs ?? 4000; // 遅い条件は途中で切り上げ、測れたステップ数を残す
  // 暖機と分散
  const warm0 = now();
  const free0 = []; for (let i = 0; i < settle && now() - warm0 < limit; i++) { const a = now(); f.step(dt); free0.push(now() - a); }
  const free = trim(free0.slice(-90)); // 集まる直前の、散らばって飛んでいるときの値
  feed(f, cond, opt.gap);
  const all = [], pairs = []; let worst = [], win = [], landed = 0;
  const t0 = now();
  for (let i = 0; i < gather + hold; i++) {
    const a = now(); f.step(dt); const b = now() - a;
    all.push(b); pairs.push(f.pairs);
    if (now() - t0 > limit && i > 30) break;
  }
  // 「ピーク」は連続 30 ステップの平均がいちばん重い区間（一瞬の GC などを拾わないため）
  let peak = 0, peakPairs = 0;
  for (let i = 0; i + 30 <= all.length; i++) {
    let s = 0, p = 0; for (let k = i; k < i + 30; k++) { s += all[k]; p += pairs[k]; }
    if (s / 30 > peak) { peak = s / 30; peakPairs = p / 30; }
  }
  const tail = all.slice(-Math.min(90, all.length)).sort((x, y) => x - y);
  for (let i = 0; i < n; i++) if (f.state[i] === LANDED) landed++;
  const sorted = [...all].sort((x, y) => x - y);
  return {
    n, cond, search, steps: all.length, free, mean: all.reduce((a, b) => a + b, 0) / all.length,
    p95: pct(sorted, 0.95), peak, hold: trim(tail),
    peakPairs: Math.round(peakPairs), landed, ...crowding(f),
  };
}
