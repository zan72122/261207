import * as THREE from 'three';
// 色は全て OKLCH(L 0..1, C, H度) で定義し、線形 sRGB へ変換して使う
export function oklabToLin(L, a, b) {
  const l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.2914855480 * b) ** 3;
  return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.7076147010 * s];
}
export function linToOklab(r, g, b) {
  const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
  return [.2104542553 * l + .7936177850 * m - .0040720468 * s, 1.9779984951 * l - 2.4285922050 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .8086757660 * s];
}
export const okl = (L, C, H) => { const h = H * Math.PI / 180; return oklabToLin(L, C * Math.cos(h), C * Math.sin(h)).map(v => Math.max(0, v)); };
export const ok = (L, C, H, k = 1) => { const c = new THREE.Color(); const [r, g, b] = okl(L, C, H); c.r = r * k; c.g = g * k; c.b = b * k; return c; };   // 作業色空間=線形
export const okv = (L, C, H, k = 1) => new THREE.Vector3(...okl(L, C, H).map(v => v * k));
// パレット（全シーンの色の正本）
export const PAL = {
  sun: [.930, .060, 80], skyZen: [.82, .035, 220], skyHor: [.955, .040, 95], fill: [.70, .040, 235], bounce: [.62, .065, 112], shadowTint: [.30, .040, 285],
  fog: [.905, .062, 86], fogDeep: [.575, .036, 172],
  coat: [.520, .057, 60], coatDark: [.330, .034, 52], coatPale: [.800, .036, 80], coatRed: [.480, .070, 50], mane: [.415, .038, 62], leg: [.350, .026, 58], face: [.440, .030, 62], muzzle: [.215, .008, 60], muzzlePale: [.830, .014, 80],
  antlerDark: [.330, .028, 62], antlerMid: [.500, .034, 68], antlerTip: [.850, .028, 85], hoof: [.235, .010, 55],
  moss: [.440, .078, 120], mossHi: [.620, .108, 114], grass: [.520, .100, 124], grassTip: [.720, .105, 108], soil: [.330, .035, 60], litterA: [.560, .085, 62], litterB: [.440, .070, 48], litterC: [.660, .095, 74],
  bark: [.470, .028, 75], barkDark: [.300, .025, 60], barkMoss: [.430, .066, 122], leafA: [.540, .115, 130], leafB: [.680, .130, 116], leafLit: [.860, .165, 114], fern: [.500, .100, 131], stone: [.560, .012, 110], stoneMoss: [.450, .080, 122],
  dress: [.545, .104, 266], dressDeep: [.385, .108, 270], dressHi: [.800, .050, 270], ivory: [.795, .026, 86], ivoryDeep: [.690, .036, 80], gold: [.850, .100, 88], ribbon: [.520, .120, 15], skin: [.715, .056, 38], lip: [.575, .098, 22], hair: [.660, .078, 78], hairHi: [.840, .070, 88], hairDark: [.420, .052, 66], iris: [.470, .042, 200], slipper: [.860, .030, 85],
  flowerA: [.960, .020, 100], flowerB: [.720, .130, 300], flowerC: [.880, .130, 95], mushroom: [.560, .170, 32],
};
export const P = (n, k = 1) => ok(...PAL[n], k);
export const Pv = (n, k = 1) => okv(...PAL[n], k);
export const glsl3 = n => `vec3(${okl(...PAL[n]).map(v => v.toFixed(5)).join(',')})`;
export const GLSL_OK = `
vec3 toLab(vec3 c){float l=pow(max(.4122214708*c.r+.5363325363*c.g+.0514459929*c.b,0.),1./3.),m=pow(max(.2119034982*c.r+.6806995451*c.g+.1073969566*c.b,0.),1./3.),s=pow(max(.0883024619*c.r+.2817188376*c.g+.6299787005*c.b,0.),1./3.);return vec3(.2104542553*l+.7936177850*m-.0040720468*s,1.9779984951*l-2.4285922050*m+.4505937099*s,.0259040371*l+.7827717662*m-.8086757660*s);}
vec3 fromLab(vec3 c){float l=c.x+.3963377774*c.y+.2158037573*c.z,m=c.x-.1055613458*c.y-.0638541728*c.z,s=c.x-.0894841775*c.y-1.2914855480*c.z;l=l*l*l;m=m*m*m;s=s*s*s;return vec3(4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.7076147010*s);}`;
// シェーダに書き込む色も OKLCH で決める（vec3(...) の文字列にする）
export const okg = (L, C, H, k = 1) => `vec3(${okl(L, C, H).map(v => (v * k).toFixed(4)).join(',')})`;
