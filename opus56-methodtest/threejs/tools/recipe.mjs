// プリンセスの体・顔のレシピ(MakeHuman CC0 モーフの重み)
export const targets = {
  'macrodetails/caucasian-female-young': .62, 'macrodetails/asian-female-young': .38,
  'macrodetails/universal-female-young-averagemuscle-averageweight': .45, 'macrodetails/universal-female-young-averagemuscle-minweight': .55,
  'macrodetails/proportions/female-young-averagemuscle-averageweight-idealproportions': .7,
  'macrodetails/height/female-young-averagemuscle-averageweight-maxheight': .11,
  'breast/female-young-averagemuscle-averageweight-averagecup-maxfirmness': .8,
  'breast/nipple-point-decr': 1, 'breast/nipple-size-decr': 1,
  'neck/neck-scale-horiz-decr': .7, 'neck/neck-scale-vert-incr': .08, 'neck/neck-scale-depth-decr': .45,
  'torso/measure-waist-circ-decr': .35, 'torso/measure-shoulder-dist-decr': .15,
};
const both = (o) => { const r = {}; for (const [k, w] of Object.entries(o)) if (k.includes('/#')) { r[k.replace('/#', '/l')] = w; r[k.replace('/#', '/r')] = w; } else r[k] = w; return r; };
export const face = both({
  'head/head-age-decr': .05, 'head/head-oval': .35, 'head/head-invertedtriangular': .3, 'head/head-scale-vert-decr': .06, 'head/head-back-scale-depth-incr': .1,
  'forehead/forehead-scale-vert-decr': .3, 'forehead/forehead-nubian-incr': .15, 'forehead/forehead-temple-incr': .25,
  'eyes/#-eye-scale-incr': .5, 'eyes/#-eye-corner2-up': .3, 'eyes/#-eye-height2-incr': .3, 'eyes/#-eye-trans-out': .05, 'eyes/#-eye-bag-decr': .5, 'eyes/#-eye-trans-down': .15, 'eyes/#-eye-eyefold-up': .3,
  'eyebrows/eyebrows-trans-up': .25, 'eyebrows/eyebrows-angle-up': .15, 'eyebrows/eyebrows-trans-backward': .3,
  'nose/nose-scale-horiz-decr': .35, 'nose/nose-nostrils-width-decr': .35, 'nose/nose-point-width-decr': .3, 'nose/nose-point-up': .35, 'nose/nose-curve-concave': .3, 'nose/nose-scale-vert-decr': .25, 'nose/nose-width2-decr': .25, 'nose/nose-hump-decr': .3, 'nose/nose-base-up': .15,
  'mouth/mouth-upperlip-volume-incr': .22, 'mouth/mouth-lowerlip-volume-incr': .3, 'mouth/mouth-upperlip-height-incr': .2, 'mouth/mouth-lowerlip-height-incr': .25, 'mouth/mouth-cupidsbow-incr': .5, 'mouth/mouth-angles-up': .35, 'mouth/mouth-scale-horiz-incr': .22, 'mouth/mouth-trans-up': .1, 'mouth/mouth-philtrum-volume-incr': .1,
  'chin/chin-width-decr': .5, 'chin/chin-height-decr': .25, 'chin/chin-triangle': .2, 'chin/chin-prominent-incr': .1, 'chin/chin-bones-decr': .3,
  'cheek/#-cheek-bones-incr': .35, 'cheek/#-cheek-volume-incr': .05, 'cheek/#-cheek-trans-up': .3,
  'ears/#-ear-scale-decr': .3, 'ears/#-ear-wing-decr': .6, 'ears/#-ear-flap-decr': .2,
});
const U = 'expression/units/caucasian/';
export const expression = { [U + 'mouth-corner-puller']: .27, [U + 'mouth-compression']: .12, [U + 'eyebrows-left-inner-up']: .25, [U + 'eyebrows-right-inner-up']: .25, [U + 'eye-left-slit']: .06, [U + 'eye-right-slit']: .06 };

// 唇の合わせ目(レスト座標, m)。隙間を閉じる彫り込みと、唇マスクの両方に使う
export const mouthLine = (x) => 1.4834 + 9.0 * x * x;
export function closeLips(v) { const ss = (a, b, t) => { t = Math.min(1, Math.max(0, (t - a) / (b - a))); return t * t * (3 - 2 * t); }; for (let i = 0; i < v.length; i += 3) { const x = Math.abs(v[i]), y = v[i + 1], z = v[i + 2]; if (x > .027 || z < .12) continue; const s = y - mouthLine(x); if (Math.abs(s) > .012) continue; const w = Math.exp(-((s / .0042) ** 2)) * (1 - ss(.0215, .027, x)); v[i + 1] -= Math.sign(s) * .00085 * w * (0.55 + .45 * ss(0, .012, x)); } }
