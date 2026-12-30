// 色はすべて OKLCH で決める。純白・純黒・無彩色の灰は使わない。
export function oklch(L, C, H) {
  const h = H * Math.PI / 180, a = C * Math.cos(h), b = C * Math.sin(h);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.2914855480 * b) ** 3;
  const c = [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s];
  return c.map(v => Math.min(1, Math.max(0, v)));   // 線形RGB
}
// 頂点に入れる 0..1 の符号化色（ガンマ2.2）。シェーダ側で戻す
export const enc = c => c.map(v => Math.pow(Math.min(1, Math.max(0, v)), 1 / 2.2));
export const C = (L, c, h) => enc(oklch(L, c, h));
export const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
export const P = {
  cream: C(.95, .03, 85), milk: C(.965, .014, 80), butter: C(.92, .085, 95), honey: C(.80, .135, 78), amber: C(.74, .155, 65),
  gold: C(.80, .13, 85), rose: C(.70, .145, 12), blush: C(.86, .07, 20), coral: C(.72, .16, 30), red: C(.58, .19, 25), berry: C(.50, .17, 5),
  wine: C(.42, .13, 12), peach: C(.84, .10, 50), orange: C(.75, .165, 55), lemon: C(.90, .155, 103), lime: C(.84, .15, 125),
  leaf: C(.66, .13, 135), moss: C(.55, .10, 130), pine: C(.44, .08, 150), mint: C(.88, .07, 165), teal: C(.62, .09, 195), sky: C(.80, .09, 230),
  blue: C(.60, .13, 250), navy: C(.34, .08, 265), indigo: C(.44, .13, 280), violet: C(.62, .13, 300), lilac: C(.82, .07, 305), plum: C(.45, .11, 330),
  wood: C(.62, .075, 62), woodL: C(.76, .075, 72), woodD: C(.44, .06, 50), bark: C(.50, .055, 58), barkD: C(.36, .045, 45), wicker: C(.74, .085, 78), wickerD: C(.56, .08, 65),
  skin: C(.895, .055, 58), hair: C(.72, .105, 72), hairD: C(.58, .10, 62), leather: C(.48, .075, 45), leatherD: C(.34, .05, 40),
  cloud: C(.965, .012, 70), cloudB: C(.90, .03, 290), pave: C(.91, .022, 60), pave2: C(.86, .035, 310), pave3: C(.90, .035, 30),
  ink: C(.24, .035, 285), night: C(.32, .07, 280),
};
