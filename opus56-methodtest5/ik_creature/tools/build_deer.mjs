// 大鹿の造形。骨格 rig.js と同じ座標（前+x 上+y 右+z、m）。
import { Model, smoothAttr, norm, cross, smin } from './sdf.mjs'; import { writeBin } from './bin.mjs';
import { BONES, BI, J, bindNeck, EYE, EAR, JAW, tailPts } from '../src/core/rig.js'; import { vnoise } from '../src/core/terrain.js';
const Q = process.argv.includes('--fast') ? 1.6 : 1;
const M = new Model();
const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
// ---------- 胴（断面: 上端, 下端, 半幅, 最大幅の高さ比）
const torso = [
  [-.835, 1.375, 1.235, .045, .55], [-.80, 1.418, 1.165, .098, .55], [-.735, 1.452, 1.08, .145, .56], [-.65, 1.482, 1.00, .175, .58], [-.55, 1.500, .960, .188, .60], [-.44, 1.498, .945, .186, .60],
  [-.33, 1.493, .925, .188, .56], [-.21, 1.490, .893, .208, .50], [-.08, 1.487, .868, .228, .46], [.06, 1.487, .850, .236, .45], [.19, 1.492, .838, .228, .45], [.30, 1.500, .838, .205, .46], [.40, 1.488, .855, .172, .48], [.50, 1.44, .895, .140, .50], [.585, 1.365, .955, .108, .5], [.65, 1.27, 1.03, .070, .5], [.685, 1.19, 1.09, .03, .5]];
const TB = [[0, 'pelvis'], [.30, 'pelvis'], [.44, 'l1'], [.56, 'l2'], [.68, 'thorax'], [1, 'thorax']];
M.loft('torso', torso.map(([x, t, b, w, c]) => { const cy = b + (t - b) * c; return [x, cy, 0, t - cy, cy - b, w]; }), { n: 2.12, k: .05, bones: TB, flow: -1, tag: { fur: .026, belly: (u, p) => ss(1.06, .93, p[1]) * ss(.42, .25, p[0]) * ss(-.62, -.45, p[0]), dark: 0 } });
// 背の稜線・胸骨・寛結節（腰骨の角）・仙骨
M.loft('withers', [[-.02, 1.425, 0, .025, .04, .02], [.14, 1.462, 0, .026, .05, .026], [.27, 1.478, 0, .026, .06, .032], [.36, 1.476, 0, .026, .06, .034], [.47, 1.445, 0, .02, .05, .02]], { k: .07, bones: [[0, 'l2'], [.3, 'thorax'], [1, 'thorax']], flow: -1, tag: { fur: .02 } });
M.blob('tuber_coxae', [-.385, 1.402, .122], [.080, .026, .024], { mir: true, k: .10, dir: [.8, -.25, .35], bones: [[0, 'pelvis'], [1, { }]].slice(0, 1), flow: -1, tag: { fur: .016 } });
M.blob('ischium', [-.765, 1.265, .072], [.05, .045, .034], { mir: true, k: .08, bones: [[0, 'pelvis']], flow: -1, tag: { fur: .02 } });
M.loft('sternum', [[.10, .872, 0, .05, .022, .05], [.28, .858, 0, .06, .024, .055], [.44, .895, 0, .07, .035, .06], [.57, .985, 0, .08, .04, .065], [.645, 1.09, 0, .06, .035, .05]], { k: .07, bones: [[0, 'thorax']], flow: -1, tag: { fur: .024 } });
// ---------- 肩・上腕の筋
const SB = [[['scap*', .45], ['thorax', .55]], [['scap*', .75], ['thorax', .25]], [['scap*', .55], ['hum*', .45]], [['hum*', .9], ['thorax', .1]]];
M.loft('scapula', [[.335, 1.415, .085, .05, .05, .026], [.375, 1.335, .125, .078, .085, .034], [.43, 1.23, .160, .078, .10, .042], [.49, 1.12, .185, .066, .085, .046], [.535, 1.035, .188, .048, .055, .042], [.545, .985, .180, .02, .03, .02]], { mir: true, k: .055, bones: [[0, SB[0]], [.4, SB[1]], [.8, SB[2]], [1, SB[3]]], flow: 1, tag: { fur: .022 } });
M.loft('triceps', [[.315, 1.235, .150, .05, .05, .024], [.305, 1.13, .180, .085, .075, .040], [.315, 1.01, .190, .095, .075, .046], [.330, .91, .180, .078, .060, .042], [.338, .845, .168, .05, .04, .034]], { mir: true, k: .05, bones: [[0, [['thorax', .6], ['scap*', .4]]], [.45, [['hum*', .55], ['scap*', .25], ['thorax', .2]]], [1, [['hum*', .7], ['rad*', .3]]]], tag: { fur: .020 } });
M.loft('brachial', [[.545, 1.04, .175, .045, .045, .038], [.485, .965, .178, .055, .06, .042], [.415, .895, .170, .055, .055, .042], [.37, .84, .160, .045, .05, .036]], { mir: true, k: .05, bones: [[0, [['hum*', .8], ['thorax', .2]]], [1, 'hum*']], tag: { fur: .014 } });
// 肩先〜上腕を覆う筋（脇と上腕三頭筋の間に穴を作らない）
M.loft('prescapular', [[.500, 1.27, .118, .07, .06, .040], [.545, 1.15, .138, .07, .065, .046], [.560, 1.04, .150, .055, .06, .044], [.545, .95, .140, .04, .045, .036]], { mir: true, k: .08, bones: [[0, [['thorax', .7], ['scap*', .3]]], [.5, [['thorax', .55], ['scap*', .2], ['hum*', .25]]], [1, [['thorax', .5], ['hum*', .5]]]], tag: { fur: .022, mane: .25 } });
M.loft('deltoid', [[.40, 1.13, .186, .10, .10, .036], [.425, 1.03, .188, .11, .10, .040], [.42, .93, .180, .085, .085, .040]], { mir: true, k: .07, bones: [[0, [['scap*', .6], ['hum*', .4]]], [1, [['hum*', .85], ['thorax', .15]]]], tag: { fur: .018 } });
// ---------- 前肢
const FL = [[.362, .905, .158, .060, .078, .044], [.363, .835, .158, .058, .070, .043], [.368, .74, .150, .0475, .050, .0375], [.374, .635, .141, .0365, .0375, .0300], [.380, .54, .134, .0305, .0300, .0262], [.386, .485, .131, .0335, .0285, .0295], [.387, .452, .130, .0345, .0300, .0315], [.385, .412, .128, .0265, .0285, .0250], [.381, .345, .124, .0188, .0225, .0180], [.377, .26, .119, .0184, .0225, .0174], [.373, .195, .1165, .0228, .0290, .0222], [.371, .152, .115, .0275, .0335, .0275], [.391, .114, .115, .0230, .0265, .0235], [.424, .080, .115, .0245, .0255, .0245], [.442, .060, .115, .0255, .0265, .0265]];
M.loft('foreleg', FL, { mir: true, k: .035, per: 6, n: 2.15, bones: [[0, 'hum*'], [.05, [['hum*', .45], ['rad*', .55]]], [.16, 'rad*'], [.39, 'rad*'], [.462, [['rad*', .5], ['mcar*', .5]]], [.53, 'mcar*'], [.74, 'mcar*'], [.80, [['mcar*', .5], ['fpas*', .5]]], [.86, 'fpas*'], [1, [['fpas*', .55], ['fhoof*', .45]]]], tag: { fur: u => .013 - .007 * ss(.1, .5, u), dark: u => ss(.0, .42, u), leg: 1 } });
M.blob('accessory_carpal', [.3615, .470, .132], [.030, .0125, .012], { mir: true, dir: [.12, 1, 0], k: .035, bones: [[0, [['rad*', .5], ['mcar*', .5]]]], tag: { fur: .006, dark: 1, leg: 1 } });
M.loft('flexor_f', [[.362, .405, .128, .009, .010, .013], [.354, .32, .123, .009, .0085, .012], [.349, .24, .119, .009, .0085, .012], [.343, .175, .116, .012, .012, .016]], { mir: true, k: .016, bones: [[0, 'mcar*'], [1, 'mcar*']], tag: { fur: .006, dark: 1, leg: 1 } });
M.blob('dewbase_f', [.341, .142, .115], [.016, .010, .021], { mir: true, dir: [-.3, -1, 0], k: .014, bones: [[0, 'fpas*']], tag: { fur: .005, dark: 1, leg: 1 } });   // 副蹄の付け根。爪そのものは deer_parts.mjs の角質
// 屈腱と骨のあいだの溝（左右とも）
for (const [n, s] of [['i', -1], ['o', 1]]) { M.loft('c_tendon_f' + n, [[.3625, .400, .127 + s * .0215, .0030, .0030, .0030], [.3595, .33, .123 + s * .0175, .0042, .0042, .0050], [.3560, .25, .119 + s * .0172, .0042, .0042, .0050], [.3510, .195, .117 + s * .0200, .0025, .0025, .0030]], { mir: true, sub: true, k: .009, order: 5 }); M.loft('c_tendon_h' + n, [[-.7250, .44, .130 + s * .0190, .0030, .0030, .0030], [-.7170, .34, .126 + s * .0172, .0042, .0042, .0050], [-.7120, .25, .122 + s * .0172, .0042, .0042, .0050], [-.7120, .195, .121 + s * .0200, .0025, .0025, .0030]], { mir: true, sub: true, k: .009, order: 5 }); }
// ---------- 後肢
M.loft('thigh', [[-.575, 1.385, .085, .13, .16, .045], [-.578, 1.29, .108, .175, .205, .072], [-.568, 1.18, .128, .195, .222, .086], [-.555, 1.07, .142, .195, .212, .088], [-.540, .97, .150, .168, .178, .078], [-.548, .875, .153, .118, .128, .062], [-.590, .785, .150, .078, .085, .046], [-.640, .705, .145, .052, .058, .035], [-.676, .635, .140, .040, .046, .029]], { mir: true, k: .06, n: 2.1, bones: [[0, 'pelvis'], [.16, [['pelvis', .75], ['fem*', .25]]], [.36, [['pelvis', .25], ['fem*', .75]]], [.52, [['fem*', .8], ['tib*', .2]]], [.66, [['fem*', .25], ['tib*', .75]]], [.80, 'tib*'], [1, [['tib*', .8], ['mtar*', .2]]]], tag: { fur: u => .025 - .014 * ss(.5, 1, u), dark: u => ss(.62, 1.05, u), leg: u => ss(.6, .95, u), rump: (u, p) => 0 } });
M.blob('stifle', [-.408, .925, .178], [.060, .045, .034], { mir: true, dir: [.25, -1, 0], k: .07, bones: [[0, [['fem*', .55], ['tib*', .45]]]], tag: { fur: .015 } });
M.loft('flank_fold', [[-.33, 1.10, .150, .02, .02, .012], [-.375, 1.00, .165, .024, .024, .013], [-.42, .92, .172, .02, .02, .012]], { mir: true, k: .07, bones: [[0, [['pelvis', .4], ['l1', .6]]], [1, 'fem*']], tag: { fur: .016 } });
const HL = [[-.655, .675, .143, .043, .048, .031], [-.690, .605, .138, .0365, .046, .0285], [-.704, .553, .1355, .0335, .0445, .0300], [-.704, .500, .133, .0285, .0375, .0262], [-.700, .435, .130, .0222, .0270, .0195], [-.694, .34, .126, .0198, .0240, .0174], [-.688, .25, .122, .0202, .0250, .0178], [-.684, .195, .121, .0245, .0315, .0232], [-.683, .154, .120, .0275, .0340, .0268], [-.664, .115, .120, .0225, .0262, .0230], [-.624, .080, .120, .0240, .0250, .0238], [-.606, .060, .120, .0250, .0260, .0255]];
M.loft('hindleg', HL, { mir: true, k: .03, per: 6, n: 2.15, bones: [[0, 'tib*'], [.10, [['tib*', .8], ['mtar*', .2]]], [.19, [['tib*', .45], ['mtar*', .55]]], [.30, 'mtar*'], [.66, 'mtar*'], [.735, [['mtar*', .5], ['hpas*', .5]]], [.82, 'hpas*'], [1, [['hpas*', .55], ['hhoof*', .45]]]], tag: { fur: u => .010 - .004 * ss(0, .4, u), dark: u => .55 + .45 * ss(0, .3, u), leg: 1 } });
M.loft('achilles', [[-.665, .79, .147, .013, .013, .012], [-.708, .72, .143, .013, .013, .011], [-.745, .660, .139, .016, .016, .014], [-.763, .622, .137, .019, .017, .017], [-.753, .575, .135, .018, .015, .016], [-.737, .51, .132, .014, .012, .014], [-.728, .43, .129, .010, .010, .012]], { mir: true, k: .024, bones: [[0, 'tib*'], [.34, 'tib*'], [.5, 'mtar*'], [1, 'mtar*']], tag: { fur: .010, dark: .8, leg: 1 } });
M.loft('hock_web', [[-.688, .725, .143, .036, .036, .011], [-.710, .665, .140, .042, .042, .011], [-.724, .610, .1375, .038, .038, .0125], [-.722, .550, .135, .024, .024, .012]], { mir: true, k: .022, bones: [[0, 'tib*'], [.45, 'tib*'], [.72, [['tib*', .4], ['mtar*', .6]]], [1, 'mtar*']], tag: { fur: .010, dark: .8, leg: 1 } });
M.loft('flexor_h', [[-.728, .43, .129, .009, .010, .012], [-.722, .33, .125, .009, .0085, .0115], [-.716, .24, .122, .009, .0085, .0115], [-.713, .178, .120, .012, .012, .016]], { mir: true, k: .016, bones: [[0, 'mtar*']], tag: { fur: .006, dark: 1, leg: 1 } });
M.blob('dewbase_h', [-.715, .143, .120], [.016, .010, .021], { mir: true, dir: [-.3, -1, 0], k: .014, bones: [[0, 'hpas*']], tag: { fur: .005, dark: 1, leg: 1 } });
// ---------- 首（基部は胸へ深く埋める）
const nb = bindNeck.map(p => [p.x, p.y]); const nk = [[.34, 1.185, 0, .270, .245, .150], [nb[0][0], nb[0][1], 0, .232, .222, .142], [nb[1][0], nb[1][1], 0, .188, .222, .130], [nb[2][0], nb[2][1], 0, .156, .214, .118], [nb[3][0], nb[3][1], 0, .134, .194, .108], [nb[4][0], nb[4][1], 0, .114, .162, .092], [nb[5][0] - .012, nb[5][1] - .022, 0, .088, .112, .070], [nb[5][0] + .035, nb[5][1] + .03, 0, .05, .07, .045]];
const maneT = { fur: (u, p) => .030 + .055 * ss(.05, .3, u) * ss(1.02, .62, u), mane: u => ss(.02, .22, u) * ss(1.0, .80, u) };
M.loft('neck', nk, { k: .075, per: 7, n: 2.05, bones: [[0, 'thorax'], [.13, 'thorax'], [.27, [['thorax', .35], ['neck0', .65]]], [.36, 'neck1'], [.50, 'neck2'], [.64, 'neck3'], [.78, 'neck4'], [.93, [['neck4', .5], ['head', .5]]], [1, 'head']], flow: -1, tag: maneT });
M.loft('trachea', [[.60, 1.17, 0, .04, .045, .045], [.76, 1.335, 0, .04, .045, .04], [.905, 1.53, 0, .04, .04, .038], [.99, 1.70, 0, .035, .035, .034]], { k: .07, bones: [[0, [['thorax', .6], ['neck0', .4]]], [.33, 'neck1'], [.66, 'neck3'], [1, 'neck4']], flow: -1, tag: { fur: .092, mane: 1 } });
M.loft('brachioceph', [[.55, 1.10, .150, .05, .05, .026], [.62, 1.27, .118, .045, .045, .026], [.76, 1.47, .088, .04, .04, .022], [.91, 1.70, .066, .035, .035, .018]], { mir: true, k: .07, bones: [[0, [['thorax', .7], ['hum*', .3]]], [.3, 'neck0'], [.65, 'neck2'], [1, 'neck4']], flow: -1, tag: maneT });
// ---------- 尾
const tp = tailPts(); M.loft('tail', [[tp[0].x + .03, tp[0].y + .015, 0, .024, .024, .030], [tp[0].x - .005, tp[0].y - .012, 0, .021, .021, .030], [tp[1].x, tp[1].y, 0, .019, .018, .029], [tp[2].x, tp[2].y, 0, .015, .014, .024], [tp[3].x, tp[3].y, 0, .004, .004, .006]], { k: .025, bones: [[0, 'pelvis'], [.28, 'tail0'], [.55, 'tail1'], [.85, 'tail2']], tag: { fur: .038, tail: 1 } });
// 彫り込み：脇、膁（ひばら）、肩の後ろの溝、内股
M.blob('c_elbow', [.255, .885, .235], [.10, .03, .022], { mir: true, sub: true, k: .05, dir: [.55, -.8, 0], order: 5 });
M.blob('c_flank', [-.30, 1.33, .222], [.085, .055, .016], { mir: true, sub: true, k: .07, dir: [.6, 1, 0], order: 5 });
M.blob('c_should', [.225, 1.20, .262], [.17, .028, .015], { mir: true, sub: true, k: .06, dir: [.25, -1, 0], order: 5 });
M.blob('c_jug', [.72, 1.31, .118], [.17, .022, .016], { mir: true, sub: true, k: .05, dir: [.66, .75, -.12], order: 5 });
M.blob('c_groin', [-.60, .93, 0], [.16, .12, .062], { sub: true, k: .06, dir: [1, 0, 0], order: 5 });
M.blob('c_ham', [-.735, .96, .238], [.16, .018, .010], { mir: true, sub: true, k: .04, dir: [.25, -1, 0], order: 5 });

// ---------- 頭（同じ場の中に置き、細かい網目で別に切り出す）
const HX = norm([J.nose[0] - J.poll[0], J.nose[1] - J.poll[1], 0]), HY = [-HX[1], HX[0], 0], HL0 = Math.hypot(J.nose[0] - J.poll[0], J.nose[1] - J.poll[1]);
export const H = (u, up = 0, z = 0) => [J.poll[0] + HX[0] * u * HL0 + HY[0] * up, J.poll[1] + HX[1] * u * HL0 + HY[1] * up, z];
const HB = [[0, 'head']], face = { fur: (u, p) => .0065, face: 1 };
const hr = (u, U, D, W, up = 0) => [...H(u, up), U, D, W];
M.loft('skull', [hr(-.14, .035, .05, .035), hr(-.08, .062, .075, .053), hr(.03, .076, .095, .066), hr(.14, .077, .100, .0735), hr(.26, .070, .098, .0745), hr(.38, .058, .090, .064), hr(.50, .049, .075, .0515), hr(.62, .043, .060, .0425), hr(.74, .041, .050, .0405), hr(.85, .040, .044, .0430), hr(.93, .0365, .038, .0420), hr(.985, .024, .026, .0315), hr(1.005, .008, .01, .012)], { k: .03, per: 5, n: 2.25, bones: HB, flow: -1, tag: face });
M.blob('masseter', H(.25, -.052, .046), [.075, .046, .026], { mir: true, dir: [HX[0], HX[1], 0], k: .045, bones: HB, flow: -1, tag: face });
M.loft('jaw', [[...H(.20, -.092), .022, .020, .040], [...H(.34, -.088), .020, .018, .034], [...H(.50, -.073), .017, .016, .024], [...H(.66, -.056), .016, .015, .019], [...H(.80, -.046), .016, .016, .025], [...H(.90, -.039), .014, .015, .024], [...H(.945, -.034), .008, .010, .012]], { k: .022, bones: HB, flow: -1, tag: { ...face, chin: u => ss(.5, .85, u) } });
M.loft('nasal', [[...H(.24, .045), .022, .02, .030], [...H(.42, .032), .018, .02, .022], [...H(.62, .025), .016, .016, .018], [...H(.80, .024), .015, .016, .018], [...H(.92, .018), .010, .014, .014]], { k: .03, bones: HB, flow: -1, tag: face });
M.loft('brow', [[...H(.13, .052, .046), .012, .012, .012], [...H(.21, .049, .061), .013, .013, .012], [...H(.29, .040, .068), .012, .012, .011], [...H(.37, .020, .062), .010, .012, .010]], { mir: true, k: .022, bones: HB, flow: -1, tag: face });
M.loft('zygoma', [[...H(.10, .000, .064), .010, .013, .010], [...H(.22, -.014, .073), .010, .013, .010], [...H(.34, -.016, .068), .009, .012, .009], [...H(.46, -.012, .053), .008, .012, .008]], { mir: true, k: .025, bones: HB, flow: -1, tag: face });
M.blob('nostril_wing', H(.905, .004, .0310), [.025, .018, .014], { mir: true, dir: [HX[0], HX[1], -.35], k: .014, bones: HB, flow: -1, tag: face });
M.blob('upper_lip', H(.88, -.022, .022), [.038, .014, .017], { mir: true, dir: [HX[0], HX[1], -.25], k: .018, bones: HB, flow: -1, tag: face });
M.loft('pedicle', [[...H(.075, .055, .036), .024, .024, .022], [...H(.045, .092, .047), .0215, .0215, .0205], [1.047, 1.978, .0545, .0225, .0225, .0215]], { mir: true, k: .03, bones: HB, flow: 1, tag: { ...face, fur: .008 } });
M.loft('earbase', [[.985, 1.925, .055, .026, .026, .024], [.975, 1.945, .082, .023, .024, .022], [.965, 1.962, .108, .012, .014, .012]], { mir: true, k: .03, bones: HB, flow: 1, tag: { ...face, fur: .010 } });
// まぶた（眼球より少し大きい球殻）→ 目の開口を彫る
const eo = norm([.40, .16, .90]); M.blob('lidball', [EYE[0], EYE[1], EYE[2] + .0005], [.0252, .0252, .0252], { mir: true, dir: [0, 1, 0], k: .034, bones: HB, flow: -1, tag: { ...face, fur: .003, lid: 1 } });
M.loft('c_tear', [[...H(.360, .010, .069), .004, .005, .006], [...H(.395, .005, .0655), .0055, .008, .009], [...H(.440, -.001, .0600), .003, .005, .006]], { mir: true, sub: true, k: .020, order: 6 });
{ const ax = norm([.86, -.42, -.30]), e = EYE, r = []; for (const [t, w] of [[-.006, 1.05], [.010, 1.0], [.022, 1.02], [.045, 1.25]]) r.push([e[0] + eo[0] * t, e[1] + eo[1] * t, e[2] + eo[2] * t, .0108 * w, .0122 * w, .0215 * w]); M.loft('c_eye', r, { mir: true, sub: true, k: .004, order: 7, lat: ax, n: 1.75 }); }
M.loft('c_nostril', [[...H(.958, .012, .0245), .0045, .0060, .0050], [...H(.925, .012, .0380), .0075, .0065, .0075], [...H(.895, .006, .0485), .0042, .0040, .006]], { mir: true, sub: true, k: .006, order: 7 });
M.loft('c_mouth', [[...H(.975, -.030, 0), .0032, .0032, .02], [...H(.94, -.031, .026), .0030, .0030, .012], [...H(.86, -.036, .039), .0028, .0028, .010], [...H(.76, -.043, .039), .0026, .0026, .009], [...H(.66, -.046, .038), .0016, .0016, .006]], { mir: true, sub: true, k: .007, order: 7 });
M.blob('c_philtrum', H(.985, -.005, 0), [.022, .004, .0025], { sub: true, dir: HY, k: .006, order: 7 });
function finish(M, m, opt = {}) {
  const n = m.pos.length / 3, nbn = BONES.length; let W = new Float32Array(n * nbn), F = new Float32Array(n * 3), T = new Float32Array(n * 8);
  for (let v = 0; v < n; v++) {
    const p = [m.pos[v * 3], m.pos[v * 3 + 1], m.pos[v * 3 + 2]], half = m.isR && m.isR[v]; if (half) p[2] = -p[2]; const a = M.attr(p, m.acts[v], opt.sig); if (half) { p[2] = -p[2]; a.flow[2] *= -1; const B = {}; for (const b in a.bones) B[b.endsWith('L') ? b.slice(0, -1) + 'R' : b.endsWith('R') ? b.slice(0, -1) + 'L' : b] = a.bones[b]; a.bones = B; } let s = 0;
    for (const b in a.bones) { const i = BI[b]; if (i === undefined) throw Error('bone ' + b); W[v * nbn + i] = a.bones[b]; s += a.bones[b]; } for (let i = 0; i < nbn; i++) W[v * nbn + i] /= s || 1;
    const N = [m.nrm[v * 3], m.nrm[v * 3 + 1], m.nrm[v * 3 + 2]], d = a.flow[0] * N[0] + a.flow[1] * N[1] + a.flow[2] * N[2]; const f = norm(a.flow.map((x, i) => x - d * N[i])); F.set(f, v * 3);
    const t = a.tag; T.set([t.fur || .012, t.dark || 0, t.mane || 0, t.belly || 0, t.leg || 0, t.tail || 0, t.face || 0, 0], v * 8); opt.paint?.(p, N, T, v * 8, F, v * 3);
  }
  if (opt.hock) { // 飛節は幅が 9 cm あるので、曲げの重みを広めになじませる（狭いと脛と中足の境に段が出る）。表面の継ぎ目の段も同じ所だけならす
    const mk = Float32Array.from({ length: n }, (_, v) => m.pos[v * 3] < -.56 && Math.abs(m.pos[v * 3 + 2]) > .05 ? ss(.40, .50, m.pos[v * 3 + 1]) * ss(.86, .76, m.pos[v * 3 + 1]) : 0);
    W = smoothAttr(m.idx, n, W, nbn, 60, .5, mk); for (let i = 0; i < 22; i++) m.pos = smoothAttr(m.idx, n, m.pos, 3, 1, i % 2 ? -.53 : .5, mk); m.nrm = smoothAttr(m.idx, n, m.nrm, 3, 5, .5, mk); for (let v = 0; v < n; v++) { const q = norm([m.nrm[v * 3], m.nrm[v * 3 + 1], m.nrm[v * 3 + 2]]); m.nrm.set(q, v * 3); } }
  W = smoothAttr(m.idx, n, W, nbn, opt.smooth ?? 14, .5); F = smoothAttr(m.idx, n, F, 3, 8, .6); T = smoothAttr(m.idx, n, T, 8, 3, .5);
  const si = new Uint8Array(n * 4), sw = new Uint8Array(n * 4);
  for (let v = 0; v < n; v++) { const o = []; for (let i = 0; i < nbn; i++) if (W[v * nbn + i] > .004) o.push([W[v * nbn + i], i]); o.sort((a, b) => b[0] - a[0]); const q = o.slice(0, 4), s = q.reduce((a, b) => a + b[0], 0); let left = 255; q.forEach(([w, i], k) => { const x = k === q.length - 1 ? left : Math.min(left, Math.round(w / s * 255)); si[v * 4 + k] = i; sw[v * 4 + k] = x; left -= x; }); }
  return { n, si, sw, F, T };
}
const bb = a => { const b = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (let i = 0; i < a.length; i++) { const c = i % 3; b[c] = Math.min(b[c], a[i]); b[c + 3] = Math.max(b[c + 3], a[i]); } return b; };
export function pack(m, f, extra = {}) {
  const b = bb(m.pos), n = f.n, P = new Uint16Array(n * 3), N = new Int8Array(n * 3), FL = new Int8Array(n * 3), T = new Uint8Array(n * 8);
  for (let i = 0; i < n * 3; i++) { const c = i % 3; P[i] = Math.round((m.pos[i] - b[c]) / (b[c + 3] - b[c]) * 65535); N[i] = Math.round(m.nrm[i] * 127); }
  for (let v = 0; v < n; v++) { const q = norm([f.F[v * 3], f.F[v * 3 + 1], f.F[v * 3 + 2]]); for (let c = 0; c < 3; c++) FL[v * 3 + c] = Math.round(q[c] * 127); for (let c = 0; c < 8; c++) T[v * 8 + c] = Math.max(0, Math.min(255, Math.round(f.T[v * 8 + c] * (c === 0 ? 2550 : 255)))); }
  return { b, arr: { pos: P, nrm: N, flow: FL, tag: T, si: f.si, sw: f.sw, idx: m.pos.length / 3 < 65536 ? new Uint16Array(m.idx) : m.idx, ...extra } };
}
const t0 = Date.now();
// 首の付け根側＝粗い網目、頭側＝細かい網目。同じ場から切るので継ぎ目の面は一致する
const seam = p => (p[0] - .925) * HX[0] * .55 + (p[0] - .925) * .45 + (p[1] - 1.80) * .62;
const clip = (m, keep) => { const o = []; for (let i = 0; i < m.idx.length; i += 3) { let c = 0; for (let q = 0; q < 3; q++) { const v = m.idx[i + q] * 3; c += keep([m.pos[v], m.pos[v + 1], m.pos[v + 2]]) ? 1 : 0; } if (c === 3) o.push(m.idx[i], m.idx[i + 1], m.idx[i + 2]); } const map = new Int32Array(m.pos.length / 3).fill(-1), P = [], N = [], A = [], mir = [], back = []; let n = 0; for (const v of o) if (map[v] < 0) { map[v] = n++; back.push(v); P.push(m.pos[v * 3], m.pos[v * 3 + 1], m.pos[v * 3 + 2]); N.push(m.nrm[v * 3], m.nrm[v * 3 + 1], m.nrm[v * 3 + 2]); } return { pos: new Float32Array(P), nrm: new Float32Array(N), idx: new Uint32Array(o.map(v => map[v])), acts: back.map(v => v < m.half ? m.acts[v] : m.actR[v]), isR: back.map(v => v >= m.half) }; };
const withR = m => { m.actR = []; for (let v = 0; v < m.half; v++) m.actR[m.mirror[v]] = m.acts[v]; return m; };
const body = clip(withR(M.mesh(.0085 * Q, [-.92, .045, -.33, 1.06, 1.95, .33], null, true)), p => seam(p) < .012);
const headM = clip(withR(M.mesh(.0044 * Q, [.80, 1.52, -.16, 1.44, 2.02, .16], null, true)), p => seam(p) > -.012);
const paint = (p, N, T, o) => { const y = p[1], z = Math.abs(p[2]), back = ss(-.62, -.78, p[0] + .10 * (y - 1.2)) * ss(.93, 1.07, y), w = .062 + .058 * ss(1.02, 1.22, y) - .018 * ss(1.30, 1.42, y), j = .016 * (vnoise(y * 26, p[2] * 26 + 5) - .5); T[o + 7] = back * ss(w + .030, w - .022, z + j) * ss(1.45, 1.39, y); };   // 尻斑：尾の脇で広く、内ももへ細くなって消える
const bf = finish(M, body, { paint, hock: 1 });
const out = {}, meta = { bones: BONES, parts: {} };
const put = (name, m, f, extra) => { const p = pack(m, f, extra); meta.parts[name] = { bb: p.b, n: f.n, tri: m.idx.length / 3 }; for (const k in p.arr) out[name + '.' + k] = p.arr[k]; console.log(name, f.n, 'verts', m.idx.length / 3, 'tris', ((Date.now() - t0) / 1000).toFixed(1) + 's'); };
put('body', body, bf);
const dl = (p, c) => Math.hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2]);
const hpaint = (p, N, T, o) => { const q = [p[0], p[1], Math.abs(p[2])], u = ((p[0] - J.poll[0]) * HX[0] + (p[1] - J.poll[1]) * HX[1]) / HL0, up = (p[0] - J.poll[0]) * HY[0] + (p[1] - J.poll[1]) * HY[1];
  // T[4]=鼻鏡（濡れた黒い鼻） T[5]=目のふち T[7]=あご・口元の白
  const ns = dl(q, H(.915, .010, .038)); T[o + 4] = Math.max(ss(.925, .955, u + up * .9) * ss(-.030, -.018, up), ss(.020, .011, ns)); const e = dl(q, EYE); T[o + 5] = ss(.0275, .0235, e) + .16 * ss(.030, .012, dl(q, H(.40, .004, .064))); T[o + 7] = Math.max(ss(-.020, -.036, up) * ss(.62, .80, u), .55 * ss(.070, .035, dl(q, H(.76, -.020, .045)))) * (1 - T[o + 4]);
  T[o] *= (1 - .85 * Math.max(T[o + 4], Math.min(1, T[o + 5]))); T[o] = Math.max(T[o], .0005); };
put('head', headM, finish(M, headM, { paint: hpaint, smooth: 3, sig: .012 }));
const { default: more } = await import('./deer_parts.mjs'); more({ Model, finish, put, Q, ss, meta });
console.log('bytes', writeBin(new URL('../build/deer.bin.gz', import.meta.url).pathname, meta, out));
