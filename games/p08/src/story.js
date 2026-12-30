// 台本データ（遊びの正本）。DESIGN.md の表をそのままデータにしたもの。文字は画面に出さない。
// 単位 m、+x 東、+z 南（海）。WORLDVIEW.md に無いものは書かない。

/** 段階（4）。start = その段階を始める場所と向き */
export const STAGES = [
  { n: 1, id: 'west', name: '西の波止場', start: [-20, 26.4], yaw: Math.PI, look: [-24, 0] },
  { n: 2, id: 'plaza', name: '広場と坂の上', start: [-7.4, 0.6], yaw: Math.PI / 2, look: [4, -8] },
  { n: 3, id: 'island', name: '灯台の島', start: [28.2, 4.2], yaw: 0, look: [48, 31] },
  { n: 4, id: 'festival', name: '月夜の舟まつり', start: [19.6, -18.2], yaw: 0, look: [14, 12] },
];
/** 場所（3） */
export const PLACES = [
  { id: 'west', name: '西の波止場', rect: [-38, -13, -5, 28.4] },
  { id: 'plaza', name: '広場と坂の上', rect: [-5, -30, 35, 18.4] },
  { id: 'island', name: '灯台の島', rect: [44, 19, 72, 46] },
];
/** 家と印（9）。need = 戸口を灯すしずくの数、ropes = そこから伝う綱 */
export const HOUSES = {
  fisher: { crest: 'fish', need: 3, ropes: ['westq', 'westp'] },
  granny: { crest: 'yarn', need: 3, ropes: [] },
  bridge: { crest: 'bridge', need: 3, ropes: [] },
  baker: { crest: 'bread', need: 3, ropes: ['plaza'] },
  child: { crest: 'boat', need: 3, ropes: [] },
  clock: { crest: 'clock', need: 3, ropes: [] },
  flower: { crest: 'flower', need: 3, ropes: [] },
  ferry: { crest: 'oar', need: 3, ropes: [] },
  light: { crest: 'light', need: 3, ropes: [] },
};
/** 住人（10）。船乗りだけ家が無い */
export const RESIDENTS = {
  fisher: '漁師のおじいさん', granny: '網つくろいのおばあさん', bridge: '橋守', baker: 'パン屋', child: '坂の上の子',
  clock: '時計守', flower: '花屋', ferry: '渡し守', light: '灯台守', sailor: '船乗り（子の父）',
};
/** 届けもの（7） */
export const PARCELS = {
  P1: { name: '魚のかご', from: 'fisher', to: 'granny' },
  P2: { name: '毛糸のえりまき', from: 'granny', to: 'bridge' },
  P3: { name: '焼きたてのパン', from: 'baker', to: 'child' },
  P4: { name: 'ひろった歯車', from: 'child', to: 'clock' },
  P5: { name: '花かご', from: 'flower', to: 'ferry' },
  P6: { name: '灯台のレンズ', from: 'clock', to: 'light' },
  P7: { name: 'おみやげの大きな貝', from: 'sailor', to: 'child' },
};
/** お礼の飾り（7）。n は aX.z の番号と setOrnaments の bit */
export const GIFTS = {
  P1: { n: 1, name: '珊瑚のかみかざり', from: 'granny' }, P2: { n: 2, name: '組みひもの帯', from: 'bridge' },
  P3: { n: 3, name: '貝のブローチ', from: 'child' }, P4: { n: 4, name: '銀の鈴の腕輪', from: 'clock' },
  P5: { n: 5, name: '花かんむり', from: 'ferry' }, P6: { n: 6, name: '真珠の首かざり', from: 'light' },
  P7: { n: 7, name: '星の貝のマント留め', from: 'child' },
};
/** 溜まるもの（4）と上限。lights の上限は GROUPS から数える */
export const STOCKS = { drops: 30, lights: null, boats: 8, gifts: 7 };
/** 連鎖（6） */
export const CHAINS = ['rope', 'window', 'deliver', 'fleet', 'drops', 'toro'];
/** 灯りの群れ（19）。flames = 綱の灯りとランタン（灯台のレンズを含む）、windows = 窓。どちらも gen_world.py の数 */
export const GROUPS = {
  bg: { flames: 0, windows: 87, kind: 'window' },
  fisher: { flames: 1, windows: 14, kind: 'window' }, granny: { flames: 1, windows: 13, kind: 'window' }, bridge: { flames: 1, windows: 18, kind: 'window' },
  baker: { flames: 1, windows: 22, kind: 'window' }, child: { flames: 1, windows: 11, kind: 'window' }, clock: { flames: 1, windows: 12, kind: 'window' },
  flower: { flames: 1, windows: 13, kind: 'window' }, ferry: { flames: 1, windows: 1, kind: 'window' }, light: { flames: 2, windows: 8, kind: 'window' },
  westq: { flames: 31, windows: 0, kind: 'rope' }, westp: { flames: 4, windows: 0, kind: 'rope' }, plaza: { flames: 56, windows: 0, kind: 'rope' },
  upper: { flames: 41, windows: 0, kind: 'rope' }, eastq: { flames: 31, windows: 0, kind: 'rope' }, eastp: { flames: 3, windows: 0, kind: 'rope' },
  island: { flames: 4, windows: 0, kind: 'rope' }, town1: { flames: 2, windows: 122, kind: 'window' }, town2: { flames: 3, windows: 150, kind: 'window' },
};
export const DOCKS = { town: [28.2, 17.6], island: [47.3, 31.2] };
/** 船8（東桟橋の右）から船乗りが降りる所 */
export const SAILOR_LANDS = [29.1, 12.6];
/** 時計守がレンズを持って待つ所（渡し舟の桟橋の手前） */
export const LENS_WAIT = [28.0, 1.7];

/**
 * 手順（21）。order は DESIGN.md の「順」1〜11。
 * kind: gather 岸まで歩く / light 戸口を灯す / receive 預かる / deliver 届ける（暗ければ先に灯す）/ sail 渡し舟 / free 自由
 * fx: 済んだあとに起きること [秒, 種類, 引数]
 */
export const STEPS = [
  { id: 'gather', order: 1, stage: 1, kind: 'gather', at: [-20.4, 3.4] },
  { id: 'light_fisher', order: 2, stage: 1, kind: 'light', to: 'fisher' },
  { id: 'receive_P1', order: 3, stage: 1, kind: 'receive', parcel: 'P1', from: 'fisher' },
  { id: 'deliver_P1', order: 3, stage: 1, kind: 'deliver', parcel: 'P1', to: 'granny', fx: [[0, 'boat', 0], [0, 'focus', 'boat0'], [0.6, 'cats']] },
  { id: 'receive_P2', order: 4, stage: 1, kind: 'receive', parcel: 'P2', from: 'granny' },
  { id: 'deliver_P2', order: 4, stage: 1, kind: 'deliver', parcel: 'P2', to: 'bridge', fx: [[0, 'focus', 'bridge'], [0.2, 'bridge'], [2.2, 'boat', 1]] },
  { id: 'light_baker', order: 5, stage: 2, kind: 'light', to: 'baker' },
  { id: 'receive_P3', order: 5, stage: 2, kind: 'receive', parcel: 'P3', from: 'baker' },
  { id: 'deliver_P3', order: 5, stage: 2, kind: 'deliver', parcel: 'P3', to: 'child', fx: [[0, 'group', 'upper'], [0, 'focus', 'boat2'], [0.4, 'boat', 2]] },
  { id: 'receive_P4', order: 6, stage: 2, kind: 'receive', parcel: 'P4', from: 'child' },
  { id: 'deliver_P4', order: 6, stage: 2, kind: 'deliver', parcel: 'P4', to: 'clock', fx: [[0, 'focus', 'clock'], [0.2, 'clock'], [0.9, 'bell'], [1.5, 'group', 'town1'], [2.0, 'group', 'eastq']] },
  { id: 'light_flower', order: 7, stage: 2, kind: 'light', to: 'flower', cue: 'lensWalk' },
  { id: 'receive_P5', order: 7, stage: 2, kind: 'receive', parcel: 'P5', from: 'flower' },
  { id: 'deliver_P5', order: 7, stage: 2, kind: 'deliver', parcel: 'P5', to: 'ferry', fx: [[0, 'group', 'eastp'], [0, 'focus', 'ferry'], [0.5, 'ferryLamp']] },
  { id: 'receive_P6', order: 7, stage: 2, kind: 'receive', parcel: 'P6', from: 'clock', comes: true, cue: 'oarsman' },
  { id: 'sail_island', order: 8, stage: 3, kind: 'sail', to: 'island', fx: [[0, 'group', 'island']] },
  { id: 'deliver_P6', order: 9, stage: 3, kind: 'deliver', parcel: 'P6', to: 'light', fx: [[0, 'focus', 'lens'], [0.2, 'lens'], [1.4, 'fleet', [3, 4, 5, 6, 7]], [2.6, 'focus', 'sea'], [4.4, 'group', 'town2']] },
  { id: 'sail_town', order: 10, stage: 3, kind: 'sail', to: 'town' },
  { id: 'receive_P7', order: 10, stage: 3, kind: 'receive', parcel: 'P7', from: 'sailor', comes: true, cue: 'sailorWait' },
  { id: 'deliver_P7', order: 10, stage: 3, kind: 'deliver', parcel: 'P7', to: 'child', fx: [[0, 'reunion'], [0, 'focus', 'reunion'], [0.8, 'waveAll']] },
  { id: 'free', order: 11, stage: 4, kind: 'free' },
];
/** 灯籠舟の上限と、灯りが移る距離 */
export const TORO = { max: 40, link: 4.5 };

// ---- しずく。水辺と濡れた石畳の、道筋に沿った列 [x0,z0,x1,z1,数]
export const DROP_LINES = [
  { stage: 1, id: 'pier', line: [-20, 23.4, -20, 7.2, 12] },
  { stage: 1, id: 'pierhead_w', line: [-23.2, 25.4, -22.2, 27.4, 3] },
  { stage: 1, id: 'pierhead_e', line: [-16.8, 25.4, -17.6, 27.4, 3] },
  { stage: 1, id: 'to_fisher', line: [-21, 4.4, -27.6, -2.4, 7] },
  { stage: 1, id: 'edge_w', line: [-29.6, 4.6, -35, 4.4, 5] },
  { stage: 1, id: 'to_bridge', line: [-21.4, -1.8, -9.4, -1.6, 9] },
  { stage: 1, id: 'edge_e', line: [-16.4, 4.6, -10, 4.7, 5] },
  { stage: 1, id: 'alley', line: [-17.6, -6.4, -17.6, -11.4, 4] },
  { stage: 2, id: 'canal', line: [-4.5, 0.6, -1.3, 0.6, 3] },
  { stage: 2, id: 'to_baker', line: [0.8, 0.4, 7.6, -10.4, 9] },
  { stage: 2, id: 'fountain', ring: [13.5, -4.2, 2.75, 8] },
  { stage: 2, id: 'stairs', line: [13.5, -8.8, 13.5, -13.8, 6] },
  { stage: 2, id: 'upper_e', line: [14.8, -16.4, 18.6, -17.6, 4] },
  { stage: 2, id: 'upper_w', line: [12, -16.8, 6.6, -16.9, 5] },
  { stage: 2, id: 'upper_far', line: [23.4, -17, 28.4, -16.6, 4] },
  { stage: 2, id: 'edge_plaza', line: [4.6, 4.5, 13.2, 4.6, 6] },
  { stage: 2, id: 'to_flower', line: [15.6, 1.2, 22.4, -2.2, 6] },
  { stage: 2, id: 'to_ferry', line: [25.4, -1.2, 29.8, 1.8, 4] },
  { stage: 3, id: 'east_pier', line: [28.2, 6.2, 28.2, 15.8, 7] },
  { stage: 3, id: 'moon_road', bez: [28.2, 19.72, 19.2, 26.72, 45.12, 21.2, 45.12, 31.2, 9], sea: true },      // 渡し舟の行きの道（boats.js の曲線と同じ）
  { stage: 3, id: 'moon_back', bez: [45.12, 31.2, 42.12, 36.15, 38.2, 19.72, 28.2, 19.72, 7], sea: true },     // 帰りの道
  { stage: 3, id: 'island_path', line: [49.8, 31.2, 55.6, 31.6, 5] },
  { stage: 3, id: 'island_yard', line: [56.6, 29.6, 56.2, 34.6, 4] },
  { stage: 4, id: 'festival', line: [2.4, 4.6, 32, 4.6, 12] },
];
/** 帰った船の航跡から生まれるしずく（岸へ寄ってくる）。船ごとに per 粒、at のまわり */
export const WAKE = { per: 5, at: [[-20.1, 11.2], [-10.8, 4.6], [12.4, 4.6], [4.2, 4.6], [-28.2, 4.6], [27.8, 11.8], [20, 4.6], [28.6, 9.4]] };

export function expandDrops() {
  const out = [];
  for (const L of DROP_LINES) {
    if (L.ring) { const [x, z, r, n] = L.ring; for (let i = 0; i < n; i++) { const a = (i + 0.5) / n * Math.PI * 2; out.push({ stage: L.stage, line: L.id, sea: false, x: x + r * Math.cos(a), z: z + r * Math.sin(a) }); } continue; }
    if (L.bez) { const b = L.bez, n = b[8]; for (let i = 0; i < n; i++) { const t = .16 + .72 * i / (n - 1), u = 1 - t, q = k => u * u * u * b[k] + 3 * u * u * t * b[k + 2] + 3 * u * t * t * b[k + 4] + t * t * t * b[k + 6]; out.push({ stage: L.stage, line: L.id, sea: true, x: q(0), z: q(1) }); } continue; }
    const [x0, z0, x1, z1, n] = L.line, len = Math.hypot(x1 - x0, z1 - z0) || 1, nx = -(z1 - z0) / len, nz = (x1 - x0) / len;
    for (let i = 0; i < n; i++) { const t = n > 1 ? i / (n - 1) : 0.5, w = 0.32 * Math.sin(i * 2.1 + x0); out.push({ stage: L.stage, line: L.id, sea: !!L.sea, x: x0 + (x1 - x0) * t + nx * w, z: z0 + (z1 - z0) * t + nz * w }); }
  }
  return out;
}
export function wakeDrops(i) {
  const [x, z] = WAKE.at[i], out = [];
  for (let k = 0; k < WAKE.per; k++) { const a = k * 2.399 + i, r = 0.35 + 0.28 * k; out.push({ stage: 0, line: 'wake' + i, sea: false, x: x + r * 1.3 * Math.cos(a), z: z + r * 0.45 * Math.sin(a) }); }
  return out;
}

// ---- タップで反応する物（動かない物）。p = 中心, r = 当たり半径, act = 反応, dew = 夜露や潮だまりのしずくが見つかる, at = 立つ所（省略時は最寄り）
// 座標は gen_world.py。家の戸口と看板は anchors から作る（houseTargets）。
const Q = 1.2, UP = 4.4, PR = 1.02;
const T = (id, act, x, y, z, r, o = {}) => ({ id, act, p: [x, y, z], r, ...o });
export const TAPS = [
  T('fountain', 'splash', 13.5, 2.2, -4.2, 1.9, { dew: 3 }), T('bell', 'bell', 5.2, 17, -20.6, 2.2, { at: [5.2, -16.6] }), T('clockface', 'bell', 5.2, 13.4, -18.4, 1.5, { at: [5.2, -16.6] }),
  T('lighthouse', 'beam', 60.4, 9, 31.4, 3.4, { at: [57.2, 31.6] }), T('lens', 'beam', 60.4, 16.5, 31.4, 2.2, { at: [57.2, 31.6] }),
  T('drawbridge', 'wood', -5.4, 4.2, 0.6, 1.8, { at: [-7.2, 0.6] }),
  T('crates_w', 'wood', -33.4, Q + .5, -3.7, 1.0, { dew: 2 }), T('barrels_w', 'barrel', -34.4, Q + .5, -3.1, .8, { dew: 2 }), T('baskets', 'rustle', -25.8, Q + .3, -4.6, .7, { dew: 1 }),
  T('netrack', 'rustle', -34.4, Q + 1, -.4, 1.4, { dew: 2 }), T('netrack2', 'rustle', -11.8, Q + .9, -4.4, 1.1, { dew: 2 }), T('anchor', 'iron', -36.2, Q + .5, 2, .9), T('coil_w', 'rustle', -25.6, Q + .2, 2.9, .6, { dew: 1 }), T('coil_w2', 'rustle', -16.6, Q + .2, 3.9, .6, { dew: 1 }),
  T('laundry', 'rustle', -17.5, Q + 2.7, -7, 1.0), T('bench_w', 'sit', -17.5, Q + .4, -4.0, .9), T('tree_w', 'leaves', -35.8, Q + 3.4, -8.6, 1.7, { dew: 2 }),
  T('bollard1', 'iron', -33, Q + .3, 4.9, .55), T('bollard2', 'iron', -26.5, Q + .3, 4.9, .55), T('bollard3', 'iron', -13.5, Q + .3, 4.9, .55), T('bollard4', 'iron', -7, Q + .3, 4.9, .55),
  T('bollard5', 'iron', 3, Q + .3, 4.9, .55), T('bollard6', 'iron', 15.5, Q + .3, 4.9, .55), T('bollard7', 'iron', 23.5, Q + .3, 4.9, .55), T('bollard8', 'iron', 33, Q + .3, 4.9, .55),
  T('barrels_e', 'barrel', 33.6, Q + .5, -3.8, .8, { dew: 2 }), T('crates_e', 'wood', 34, Q + .3, -2.3, .7, { dew: 1 }), T('coil_e', 'rustle', 22.6, Q + .2, 4.3, .6, { dew: 1 }), T('coil_e2', 'rustle', 32.2, Q + .2, 4.3, .6, { dew: 1 }),
  T('bench1', 'sit', 9, Q + .4, -12.9, .9), T('bench2', 'sit', 18.4, Q + .4, -12.7, .9), T('bench3', 'sit', 17.6, Q + .4, -7.6, .9),
  T('loaves', 'smell', 6.1, Q + .7, -7.6, 1.1), T('flowercart', 'flowers', 21, Q + .9, -9.4, 1.2, { dew: 2 }), T('flowershop', 'flowers', 27, Q + .5, -4.2, 1.3, { dew: 2 }),
  T('tree1', 'leaves', 18.7, Q + 3.2, -10.6, 1.6, { dew: 2 }), T('tree2', 'leaves', 8.4, Q + 2.9, -11, 1.4, { dew: 2 }), T('tree3', 'leaves', 30, UP + 2.8, -17.6, 1.4, { dew: 2 }), T('tree_i', 'leaves', 53.4, 5.4, 37.2, 1.4, { dew: 2 }),
  T('pot1', 'flowers', 7, Q + .5, -3.4, .65, { dew: 1 }), T('pot2', 'flowers', 20, Q + .5, -3.4, .65, { dew: 1 }), T('pot3', 'flowers', 10.5, Q + .5, -7.9, .65, { dew: 1 }), T('pot4', 'flowers', 16.5, Q + .5, -7.9, .65, { dew: 1 }),
  T('pot5', 'flowers', 17.2, UP + .5, -19.6, .6, { dew: 1 }), T('pot6', 'flowers', 21.6, UP + .5, -19.6, .6, { dew: 1 }), T('pot7', 'flowers', 10, UP + .5, -19.7, .6, { dew: 1 }), T('pot8', 'flowers', 28, UP + .5, -19.7, .6, { dew: 1 }),
  T('pot9', 'flowers', 2.6, UP + .5, -16, .6, { dew: 1 }), T('pot10', 'flowers', 8, UP + .5, -17.6, .6, { dew: 1 }), T('pot11', 'flowers', -23.9, Q + .45, -4.6, .6, { dew: 1 }), T('pot12', 'flowers', -19.3, Q + .45, -4.6, .6, { dew: 1 }),
  T('pot13', 'flowers', -10.6, Q + .45, -4.4, .6, { dew: 1 }), T('pot14', 'flowers', -31.6, Q + .45, -4.8, .6, { dew: 1 }),
  T('barrel_i', 'barrel', 56, 3.05, 28.2, .7, { dew: 2 }), T('crate_i', 'wood', 56.9, 2.8, 27.8, .7, { dew: 1 }),
  // 灯りの柱（灯る前は鉄の音、灯ったあとは火の音）
  T('post_w1', 'post', -31.2, 3.9, 1.6, .7, { g: 'westq' }), T('post_w2', 'post', -24.4, 3.9, 1.6, .7, { g: 'westq' }), T('post_w3', 'post', -15.4, 3.9, 1.6, .7, { g: 'westq' }), T('post_w4', 'post', -8.6, 3.9, 3.4, .7, { g: 'westq' }),
  T('post_p1', 'post', 6.4, 3.9, -2.2, .7, { g: 'plaza' }), T('post_p2', 'post', 20.6, 3.9, -2.2, .7, { g: 'plaza' }), T('post_p3', 'post', 6.4, 3.9, -13.2, .7, { g: 'plaza' }), T('post_p4', 'post', 20.6, 3.9, -13.2, .7, { g: 'plaza' }),
  T('post_e1', 'post', 1.6, 3.9, 3.4, .7, { g: 'eastq' }), T('post_e2', 'post', 9.4, 3.9, 3.6, .7, { g: 'eastq' }), T('post_e3', 'post', 18.2, 3.9, 3.6, .7, { g: 'eastq' }), T('post_e4', 'post', 25.6, 3.9, 3.4, .7, { g: 'eastq' }),
  T('post_u1', 'post', 1, 6.9, -15.2, .7, { g: 'upper' }), T('post_u2', 'post', 9.6, 6.9, -15.2, .7, { g: 'upper' }), T('post_u3', 'post', 17.6, 6.9, -15.2, .7, { g: 'upper' }), T('post_u4', 'post', 25.6, 6.9, -15.2, .7, { g: 'upper' }), T('post_u5', 'post', 33.4, 6.9, -15.2, .7, { g: 'upper' }),
  T('lamp_wp1', 'post', -21.45, 2.5, 9.4, .6, { g: 'westp' }), T('lamp_wp2', 'post', -18.55, 2.5, 14.6, .6, { g: 'westp' }), T('lamp_wp3', 'post', -21.45, 2.5, 19.8, .6, { g: 'westp' }), T('lamp_wp4', 'post', -18.4, 2.5, 24.2, .6, { g: 'westp' }),
  T('lamp_ep1', 'post', 26.85, 2.5, 9.2, .6, { g: 'eastp' }), T('lamp_ep2', 'post', 29.55, 2.5, 13.4, .6, { g: 'eastp' }), T('lamp_ep3', 'post', 26.85, 2.5, 17.8, .6, { g: 'eastp' }),
  T('lamp_i1', 'post', 50.4, 2.8, 32.7, .6, { g: 'island' }), T('lamp_i2', 'post', 53, 3.7, 30.1, .6, { g: 'island' }), T('lamp_i3', 'post', 55.6, 4.0, 33.1, .6, { g: 'island' }), T('lamp_i4', 'post', 59.2, 4.0, 27.2, .6, { g: 'island' }),
];
/** 家の戸口・看板（9軒 × 2） */
export function houseTargets(anchors) {
  const out = [];
  for (const [id, h] of Object.entries(anchors.houses)) {
    out.push({ id: 'door_' + id, act: 'house', house: id, p: [h.door[0], h.door[1] + 1.25, h.door[2]], r: 1.25 });
    out.push({ id: 'sign_' + id, act: 'house', house: id, p: h.sign.slice(), r: .8 });
  }
  return out;
}
/** 陸の面 [x0,z0,x1,z1,y]。タップした所が地面か水面かを決める。坂と橋と島は landHeight で足す */
export const LAND = [
  [-38, -14, -5, 6, Q], [-1, -14.3, 35, 6, Q], [-1, -30, 35, -14.3, UP],
  [-21.6, 6, -18.4, 24.4, PR], [-24.2, 24.4, -15.8, 28.4, PR], [26.7, 6, 29.7, 18.4, PR], [46.4, 29.6, 49, 32.8, PR],
];
/** 床の高さ。水面なら null */
export function landHeight(x, z, bridgeDown) {
  if (x >= 11 && x <= 16 && z <= -8.3 && z >= -14.3) return Q + (UP - Q) * Math.min(1, (-8.3 - z) / 6);
  let y = null; for (const [a, b, c, d, h] of LAND) if (x >= a && x <= c && z >= b && z <= d) y = y === null ? h : Math.max(y, h);
  if (y !== null) return y;
  if (bridgeDown && x > -5.4 && x < -.6 && z > -.9 && z < 2.1) return Q;
  const r = Math.hypot(x - 58, z - 32);
  if (x > 48.6 && x < 55.2 && Math.abs(z - 31.2) < 1.5) return PR + (2.55 - PR) * Math.min(1, (x - 48.6) / 6);
  if (r < 6.6) return 2.55; if (r < 10) return 2.55 * (10 - r) / 3.4;
  return null;
}
export const FLEET_GAP = 1.5;      // 船が船を呼ぶ間隔（秒）
export const BOATS = 8, CATS = 3, GULLS = 6, MOORED = 3;
