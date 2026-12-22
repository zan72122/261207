// 広間の設計関数(生成・焼き込み・ページで共用)
export const hsh2 = (x, y, s = 0) => { let h = Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(s + 7, 83492791); h = Math.imul(h ^ h >>> 13, 0x5bd1e995); h = Math.imul(h ^ h >>> 15, 0x27d4eb2d); return ((h ^ h >>> 13) >>> 0) / 4294967296; };
export const vn2 = (x, y, s = 0) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const L = (a, b, t) => a + (b - a) * t; return L(L(hsh2(i, j, s), hsh2(i + 1, j, s), u), L(hsh2(i, j + 1, s), hsh2(i + 1, j + 1, s), u), v) - .5; };
export const ss = (a, b, t) => { t = Math.min(1, Math.max(0, (t - a) / (b - a))); return t * t * (3 - 2 * t); }; export const lerp = (a, b, t) => a + (b - a) * t;
export const ROOM = { cx: .45, W: 4.75, y0: 1.0, top: 5.5, z0: -6.0, z1: 7.6 };
export const WIN = { cx: .62, W: 2.25, y0: 1.75, top: 4.55, z: -6.0, depth: .42 };
// 尖頭アーチの輪郭 s∈[0,1](左の床→頂点→右の床)。戻り値 [x,y,nx,ny](内向き法線)
export function gothic(o, s, off = 0) { const c = .28, r = 1 + c, hA = Math.sqrt(r * r - c * c), sy = (o.top - o.y0) / hA; const am = Math.acos(c / r); const arc = r * am * (1 + sy) / 2 * o.W, Lt = o.y0 + arc; const f = (d) => { let x, y, nx, ny; if (d < o.y0) { x = -o.W; y = d; nx = 1; ny = 0; } else { const a = Math.min(1, (d - o.y0) / arc) * am; x = (c - r * Math.cos(a)) * o.W; y = o.y0 + r * Math.sin(a) * sy * o.W * 0 + r * Math.sin(a) * sy; nx = Math.cos(a) / o.W; ny = -Math.sin(a) / sy; const l = Math.hypot(nx, ny); nx /= l; ny /= l; } return [x, y, nx, ny]; }; const L = s < .5; const p = f((L ? s : 1 - s) * 2 * Lt); if (!L) { p[0] *= -1; p[2] *= -1; } if (off) { p[0] += p[2] * off; p[1] += p[3] * off; } return [p[0] + o.cx, p[1], p[2], p[3]]; }
export const gLen = (o) => { const c = .28, r = 1 + c, hA = Math.sqrt(r * r - c * c), sy = (o.top - o.y0) / hA; return 2 * (o.y0 + r * Math.acos(c / r) * (1 + sy) / 2 * o.W); };
// 水たまりと流れ: 触れた所の真下から前へ広がる
const PB = [[.20, .33, .25], [.33, .60, .30], [.10, .84, .22], [-.22, 1.04, .17], [-.58, 1.20, .15], [-.95, 1.30, .11], [-1.28, 1.50, .10], [.64, .82, .24], [1.02, .98, .18], [1.40, 1.10, .13], [1.74, 1.30, .09], [.42, 1.12, .20], [.34, 1.48, .15], [.52, 1.80, .11]];
export function pud(x, z) { let f = 0; const wx = x + vn2(x * 3.2, z * 3.2, 1) * .16 + vn2(x * 9, z * 9, 2) * .035, wz = z + vn2(x * 3.2, z * 3.2, 3) * .16 + vn2(x * 9, z * 9, 4) * .035; for (const [a, b, r] of PB) { const d2 = ((wx - a) ** 2 + (wz - b) ** 2) / (r * r); f += Math.exp(-d2 * .9); } return f - .42; } // >0 が水面
export const WATER_Y = -.006;
// 床の高さ
export function floorH(x, z) { let h = vn2(x * .9, z * .9, 5) * .035 + vn2(x * 2.7, z * 2.7, 6) * .014 + vn2(x * 8, z * 8, 7) * .005; const e = Math.min(x - (ROOM.cx - ROOM.W), ROOM.cx + ROOM.W - x); h += .16 * Math.exp(-Math.max(0, e) / .22) + .10 * Math.exp(-Math.max(0, z - ROOM.z0) / .25) * ss(1.9, 2.7, Math.abs(x - WIN.cx));
  const hero = Math.exp(-(((x - .4) / 2.0) ** 2 + ((z - .3) / 1.5) ** 2)); h *= 1 - .75 * hero; const p = pud(x, z); const b = ss(-.36, .25, p); h = lerp(h + .010, -.030, b); return h; }
// 春の気配(雪解けの土・草) 0..1
export const spring = (x, z) => { const p = pud(x, z); return ss(-.40, -.05, p + vn2(x * 6, z * 6, 9) * .20) ; };
// キー光の窓(ゴボ)
export const KEY = { dir: (() => { const d = [.82, .66, .34], l = Math.hypot(...d); return d.map(v => v / l); })(), at: [.30, 1.05, .05], dist: 5.2, col: [4.7, 3.78, 2.72] };
export const LANCETS = [-1.72, 0, 1.72].map((c, i) => ({ c, w: .74, h0: -2.1, h1: i === 1 ? 2.35 : 1.9 }));
export const goboOpen = (u, v) => LANCETS.some(l => { const a = Math.abs(u - l.c); if (a > l.w || v < l.h0) return false; const sp = l.h1 - l.w * 1.3; if (v < sp) return true; const t = (v - sp) / (l.w * 1.3); return t < 1 && a < l.w * (1 - Math.pow(t, 1.8)); });
export const goboBasis = () => { const d = KEY.dir; const u = [d[2], 0, -d[0]]; const l = Math.hypot(...u); const U = u.map(v => v / l); const V = [d[1] * U[2] - d[2] * U[1], d[2] * U[0] - d[0] * U[2], d[0] * U[1] - d[1] * U[0]]; const C = KEY.at.map((v, i) => v + d[i] * KEY.dist); return { U, V: V[1] < 0 ? V.map(x => -x) : V, C }; };
// 氷のアーチ列の配置 [x,z,回転(度),種別]
export const ARCHES = [{ p: [-3.35, 0, -2.75], r: 62 }, { p: [-3.75, 0, -.35], r: 84 }, { p: [4.15, 0, -2.75], r: -62 }, { p: [4.62, 0, -.30], r: -84 }];
export const SWAN = { p: [-2.12, 0, -1.25], r: 24 };
export const CHAND = [.75, 2.84, -1.55];
export const COLS = [{ p: [-2.40, 0, 1.25], r: 4 }, { p: [3.02, 0, 1.05], r: -5 }];
