// 花畑の村の「規則表」。ここの値と seed だけで、道の網→区画割り→家→窓・扉・灯・庭 までの全部が決まる。
// 値を変えれば別の村になる（plan.js が道と敷地、arch.js が家、index.js が小物をこの表から組む）。
export const RULES = {
  // 敷地と、隣の担当へ渡す固定点（ここだけは動かさない）
  bounds: { x: [-64, 101], z: [-499, -357] },
  gates: { south: [14, -350], north: [20, -505], tower: [108, -465], farm: [108, -405], west: [-70, -430] },
  // 広場：形・大きさ・均しの幅。集会堂は北側 ±hallSwing の向きに建つ
  plaza: { x: 20, z: -430, r: [19.5, 21.5], shapes: ['round', 'octagon', 'petal'], flatOut: 13, hallDist: 16.5, hallSwing: 0.30, stalls: [5, 6] },
  // 道の網：本通り・枝道・環状の小路・行き止まりの路地
  streets: { main: 5.2, branch: 3.8, lane: 2.8, alley: 2.0, wobble: 5.5, ringX: [47, 54], ringSouth: [37, 41], ringNorth: [52, 56], ringNoise: 0.07, ringGap: [0.35, 0.8], alleys: [4, 6], alleyLen: [15, 25], paved: ['S', 'N', 'E', 'W'] },
  // 区画割り：棟数・間口の間隔・道からの後退・空き地率。vista は丘からの眺望を守る規則（目の位置、守る半幅、許す高さ）
  lots: { count: [39, 42], gap: [0.9, 2.6], setback: { plaza: [1.6, 2.4], main: [1.8, 3.0], branch: [1.5, 2.8], lane: [1.3, 2.6], alley: [1.0, 1.8] }, skip: 0.10, vista: { eye: [8, 58, -6], half: 15, clear: 0.6 } },
  // 地区ごとの性格：様式・屋根材・屋根色（PAL.roof の番号）・階数・店の割合
  districts: {
    south: { style: { timber: 5, plaster: 3, stone: 2 }, thatch: 0.12, roof: [1, 1, 0, 5], floors: [1, 2, 2], shop: 0.35 },
    plaza: { style: { timber: 6, plaster: 3, stone: 1 }, thatch: 0, roof: [0, 0, 1, 2], floors: [2, 2, 3], shop: 0.75 },
    north: { style: { timber: 5, plaster: 3, stone: 2 }, thatch: 0.05, roof: [0, 3, 1, 4], floors: [2, 2, 3], shop: 0.15 },
    east: { style: { timber: 4, plaster: 4, stone: 2 }, thatch: 0.06, roof: [3, 4, 3, 1], floors: [1, 2, 2], shop: 0.35 },
    west: { style: { timber: 4, plaster: 2, stone: 4 }, thatch: 0.32, roof: [5, 1, 2, 0], floors: [1, 2, 2], shop: 0.10 },
  },
  // 家の寸法と付け足し（確率）。付け足しは arch.js が実体にする
  house: { w: [6.4, 9.4], d: [5.2, 6.6], pitch: [1.0, 1.28] },
  features: { wing: 0.36, turret: 0.16, oriel: 0.34, stair: 0.22, veranda: 0.32, dormer: 0.48, patch: 0.3 },
  // 壁の漆喰の色（生成り・淡桃・淡黄を主に、まれに淡い若草）
  stones: [[0.86, 0.040, 70], [0.84, 0.038, 52], [0.87, 0.036, 85], [0.82, 0.042, 62]], // 石積みの色（灰色に沈まない暖かい石）
  walls: [[0.92, 0.035, 82], [0.90, 0.045, 62], [0.90, 0.045, 25], [0.91, 0.055, 90], [0.88, 0.055, 48], [0.92, 0.030, 70], [0.91, 0.040, 35], [0.92, 0.045, 78], [0.89, 0.032, 118]],
  shops: ['bread', 'tulip', 'boot', 'teapot', 'key', 'honey', 'cloth', 'candle'],
  // 裏庭の種類（重み）と、通りの設え
  yards: { veg: 5, laundry: 4, wood: 3, flower: 3, orchard: 3 },
  dressing: { lampEvery: 17, frontProps: [2, 5], trees: 42, bushes: 60, avenueEvery: 7.5, garlands: 13, hedge: 0.5 },
};
