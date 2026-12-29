// pure data + shape functions used both by the offline modeller and by the game
const { sin, cos, pow, min, max, PI, atan2, hypot, sqrt, abs, exp } = Math, cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x, lerp = (a, b, t) => a + (b - a) * t;
export const HUEC = [0xff4a55, 0xff9a3a, 0xffd23b, 0x4fd87f, 0x3fd8e0, 0x4a8dff, 0xa66bff, 0xff6fc2];
export const KINDS = [ // name, hue (= note), home island, voice family, weight
  ['bear', 0, 'mush', 'low', 1.2], ['lion', 1, 'volc', 'roar', 1.2], ['giraffe', 2, 'palm', 'hum', 1.3], ['frog', 3, 'mush', 'ribbit', .7], ['penguin', 4, 'snow', 'honk', .8], ['elephant', 5, 'volc', 'toot', 1.6], ['panda', 6, 'mush', 'low', 1.1], ['rabbit', 7, 'mead', 'squeak', .6],
  ['monkey', 0, 'palm', 'chirp', .8], ['cat', 1, 'mush', 'meow', .7], ['pineapple', 2, 'palm', 'marimba', .7], ['watermelon', 3, 'palm', 'marimba', 1.0], ['snowman', 4, 'snow', 'bell', 1.0], ['present', 5, 'snow', 'box', .8], ['sheep', 6, 'mead', 'baa', .9], ['pig', 7, 'mead', 'oink', .9],
  ['drum', 0, 'volc', 'drum', 1.0], ['pumpkin', 1, 'mead', 'marimba', 1.0], ['trumpet', 2, 'volc', 'brass', .6], ['cactus', 3, 'palm', 'marimba', .8], ['teapot', 4, 'snow', 'bell', .8], ['globe', 5, 'volc', 'box', .8], ['balloons', 6, 'mead', 'bell', .3], ['cake', 7, 'mead', 'box', .9] ].map(([n, h, home, v, w], i) => ({ n, h, home, v, w, i }));
export const CAP = 12;
// hull: forward is -z. t: 0 bow .. 1 stern, a: -1 port .. 1 starboard (through the keel), returns [x,y,z]
export const hullB = t => t < .46 ? 1.40 * pow(cl(t / .46), .56) * (1 - .0 * t) : 1.40 - .34 * pow((t - .46) / .54, 2.2);
export const hullS = t => .74 + .66 * pow(cl(1 - t / .5), 2) + .26 * pow(cl((t - .55) / .45), 2);
export const hullK = t => -.60 + .98 * pow(cl(1 - t / .34), 2.4) + .34 * pow(cl((t - .62) / .38), 2);
export function hull(t, a, off = 0) { const B = max(hullB(t) - off, 0), S = hullS(t), K = min(hullK(t) + off, S), q = abs(a), an = q * PI / 2, h = 1 - pow(cos(an), 1.15), y = K + (S - K) * h, w = pow(sin(an), .72); return [Math.sign(a) * B * w * (.90 + .10 * h), y, lerp(-3.25, 2.75, t) - .55 * h * pow(cl(1 - t / .4), 2) + .16 * h * cl((t - .9) / .1) + off * (t < .3 ? .9 : 0)]; }
export const DECK = .24;
export const SLOTS = [[-.52, .2], [.52, .2], [-.50, -.55], [.50, -.55], [-.52, .95], [.52, .95], [-.44, -1.30], [.44, -1.30], [-.42, 1.98, 1.36], [.42, 1.98, 1.36], [-.30, -2.02, .30], [.30, -2.02, .30]]; // x, z, (y)
export const MAST = { z: -.17, top: 5.05 };
// the stay that carries the bulbs: bowsprit -> masthead -> stern
export const STAY = [[0, 1.86, -4.15], [0, 4.98, -.17], [0, 1.95, 3.0]];
export function stay(k) { // k 0..1 along both spans
  const s = k < .5 ? 0 : 1, u = s ? k * 2 - 1 : k * 2, a = STAY[s], b = STAY[s + 1], sag = -.55 * 4 * u * (1 - u) * (s ? 1 : .8); return [0, lerp(a[1], b[1], u) + sag, lerp(a[2], b[2], u)]; }
// islands: outline r(th) = R(1 + .10 sin(2th+p) + .07 sin(3th+2.3p)); model +z is the pier side
export const ISLES = [
  { id: 'home', x: 0, z: 62, R: 10.5, ph: .4, ry: 0, c: 0xffd9a0 }, { id: 'palm', x: -27, z: 27, R: 7.2, ph: 1.3, ry: .55, c: 0xffc23b }, { id: 'snow', x: 28, z: 20, R: 7.2, ph: 2.6, ry: -.55, c: 0x5fe0ff },
  { id: 'mead', x: -31, z: -16, R: 7.6, ph: 4.0, ry: .5, c: 0xff7ec4 }, { id: 'mush', x: 0, z: -4, R: 7.2, ph: 5.2, ry: 0, c: 0xa97bff }, { id: 'volc', x: 32, z: -24, R: 8.0, ph: .9, ry: -.5, c: 0xff6a4a }, { id: 'light', x: 0, z: -108, R: 8.4, ph: 3.3, ry: 0, c: 0xfff0c0 } ];
export const outline = (I, th) => I.R * (1 + .10 * sin(2 * th + I.ph) + .07 * sin(3 * th + 2.3 * I.ph));
export const PIER = { len: 3.4, w: 1.5, y: .62 };
// where the ship lies alongside: distance from island centre along its +z
export const dockD = I => outline(I, 0) + PIER.len + .1 + 1.75;
// ground of an island in its own frame (+z = pier side, sea level 0)
const s01 = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const HILLS = { home: [[-4.8, 1.0, 6.6, 2.5], [5.0, .6, 6.8, 2.6], [.2, -2.4, 7.0, 3.0]], palm: [[-2.8, -3, 3.6, 1.0], [3.0, -2.6, 3.0, .7]], snow: [[-.6, -3.4, 4.8, 2.7], [3.6, -1.6, 2.8, 1.1]], mead: [[-3, -2.8, 4.2, 1.5], [3.2, -2.4, 3.8, .9]], mush: [[.4, -3.4, 4.6, 1.2]], volc: [[0, -2.9, 5.2, 4.4]], light: [[0, -2.2, 5.0, 1.9], [-4, .5, 2.5, .7]] };
export function isleH(I, x, z) { const r = hypot(x, z), th = atan2(x, z), d = outline(I, th) - r; if (d < 0) return max(-1.7, d * .42); let y = .62 * (1 - exp(-d * 1.15)), e = s01(.3, 2.2, d); for (const [a, b, R, h] of HILLS[I.id]) { const q = 1 - hypot(x - a, z - b) / R; if (q > 0) { let k = q * q * (3 - 2 * q); if (I.id === 'volc') { k = pow(q, 1.35); if (q > .80) k = pow(.80, 1.35) - (q - .80) * 1.5; } y += h * k * e; } } return y; }
export const world = (I, x, y, z) => { const c = cos(I.ry), s = sin(I.ry); return [I.x + x * c + z * s, y, I.z - x * s + z * c]; };
export const byId = Object.fromEntries(ISLES.map(i => [i.id, i]));
export const QUAY = { y: [1.02, 1.90, 2.78], z: [13.75, 12.25, 10.85], w: 11.6, dx: 1.36 };
