// What a surface is made of, as plain data. Lengths in metres, colours in OKLCH "L C H".
// A map repeats, so a preset leaves out what the eye would count (a bare patch, one big crack): `spall` is 0 in all of them.
// A family is a way of laying things out. A preset only names what differs from its family.
import { oklch } from '../core/oklch.js';

/** Ageing, the same for every family. All of it is worked out from the finished relief. */
export const WEATHER = {
  fineMetres: 0.005, broadMetres: 0.04, occlusionMetres: 0.045, occlusionStrength: 1.0,
  edgeWear: 0.3, edgeColour: '0.80 0.03 75', edgeRoughness: -0.06,
  dirt: 0.45, dirtColour: '0.33 0.03 65',
  streak: 0.25, streakColour: '0.38 0.02 75', streakMetres: 0.5,
  lichen: 0, lichenColour: '0.72 0.05 105', lichenAccent: '0.70 0.12 75'
};

export const FAMILIES = {
  roof: {
    reliefMetres: 0.03,
    columns: 9, courses: 10, stagger: 0.5, gap: 0.003, widthJitter: 0.05,
    slip: 0.025, slipChance: 0.03, slipFar: 0.12,
    tailRound: 0.45, thickness: 0.013, bevel: 0.0035, chip: 0.005,
    profile: 0, profileHeight: 0,
    cup: 0.002, tilt: 0.0018, faceRelief: 0.0011, faceScale: 9, pits: 0.0008,
    dark: '0.41 0.085 35', middle: '0.53 0.115 40', light: '0.63 0.115 47', accent: '0.36 0.045 25', accentChance: 0.1,
    unitVariation: 0.68, firing: 0.35, mottle: 0.35, underColour: '0.30 0.03 45',
    roughness: 0.78, gloss: 0
  },
  board: {
    reliefMetres: 0.012,
    run: 0, columns: 9, widthJitter: 0.22, joint: 0.005, jointDepth: 0.008, lap: 0, bevel: 0.003, chip: 0.002, tilt: 0.0012, cup: 0.0012,
    ringWidth: 0.0065, ringWarp: 1, knots: 0.4, knotSize: 0.011,
    grainRelief: 0.0007, fibreRelief: 0.0004, cracks: 0.35, crackDepth: 0.004, nails: 1, nailSpacing: 4,
    early: '0.68 0.075 70', late: '0.45 0.070 55', knotColour: '0.32 0.05 50',
    silver: '0.68 0.012 85', silvering: 0.2, contrast: 0.8, boardVariation: 0.5,
    paint: 0, paintColour: '0.42 0.12 30', paintBody: 0.5, peel: 0.2,
    roughness: 0.8, rust: 0.4
  },
  plaster: {
    reliefMetres: 0.012,
    swell: 0.003, swellScale: 4, trowel: 0.0024, trowelCells: 6, trowelLip: 0.0012, striation: 0.0003,
    sand: 0.0007, sandScale: 260, pits: 0.0009,
    cracks: 0.45, crackCells: 5, crackWidth: 0.0012, crackDepth: 0.002,
    spall: 0, spallScale: 3, coat: 0.005,
    facets: 0, facetScale: 9, speckle: 0, base: '0.91 0.026 86', shade: '0.86 0.034 80', pale: '0.95 0.016 90', under: '0.66 0.045 70',
    mottle: 0.4, brush: 0.55, roughness: 0.9
  }
};

export const PRESETS = {
  // Tiles
  'roof-beaver': { label: '平瓦（うろこ葺き・赤）', family: 'roof', seed: 41, tileMetres: 1.6, weather: { lichen: 0.22, edgeWear: 0.3, edgeColour: '0.70 0.10 50', streak: 0.3, dirt: 0.5 } },
  'roof-pantile': { label: '桟瓦（S字・橙）', family: 'roof', seed: 47, tileMetres: 1.8,
    shape: { reliefMetres: 0.06, columns: 8, courses: 6, stagger: 0, gap: 0.002, widthJitter: 0, slip: 0.02, tailRound: 0, thickness: 0.014, profile: 1, profileHeight: 0.045, cup: 0, tilt: 0.001,
      dark: '0.51 0.125 38', middle: '0.62 0.145 44', light: '0.71 0.135 52', accentChance: 0.04, firing: 0.22 },
    weather: { lichen: 0.15, occlusionMetres: 0.06, broadMetres: 0.05, streak: 0.3, edgeColour: '0.74 0.10 52' } },
  'roof-slate': { label: '天然スレート（青灰）', family: 'roof', seed: 53, tileMetres: 1.6,
    shape: { courses: 8, columns: 7, widthJitter: 0.35, tailRound: 0, thickness: 0.008, bevel: 0.002, chip: 0.012, cup: 0, faceRelief: 0.0016, faceScale: 7, pits: 0,
      dark: '0.36 0.018 255', middle: '0.45 0.020 250', light: '0.55 0.018 240', accent: '0.42 0.03 330', accentChance: 0.14, firing: 0.1, roughness: 0.62 },
    weather: { lichen: 0.35, edgeWear: 0.22, edgeColour: '0.66 0.01 230' } },
  'roof-pearl': { label: '真珠のうろこ瓦（宮殿）', family: 'roof', seed: 59, tileMetres: 1.6,
    shape: { columns: 8, courses: 10, tailRound: 0.95, thickness: 0.016, bevel: 0.006, cup: 0.007, chip: 0.001, faceRelief: 0.0005, pits: 0, slip: 0.008, slipChance: 0,
      dark: '0.62 0.075 195', middle: '0.72 0.070 205', light: '0.82 0.050 190', accent: '0.76 0.065 320', accentChance: 0.3, firing: 0.12, mottle: 0.25, roughness: 0.42, gloss: 0.5, underColour: '0.42 0.05 230' },
    weather: { lichen: 0, dirt: 0.25, dirtColour: '0.42 0.06 255', streak: 0.08, edgeWear: 0.35, edgeColour: '0.92 0.025 90', edgeRoughness: -0.12 } },
  // Boards
  'board-silver': { label: '素木の縦板（銀化）', family: 'board', seed: 67, tileMetres: 1.6,
    shape: { silvering: 0.66, grainRelief: 0.0013, contrast: 1, cracks: 0.6, chip: 0.004 }, weather: { edgeWear: 0.25, edgeColour: '0.77 0.02 80', dirt: 0.5, streak: 0.4 } },
  'board-falu': { label: '赤塗りの縦板（港の家）', family: 'board', seed: 71, tileMetres: 1.6,
    shape: { silvering: 0.6, grainRelief: 0.0011, paint: 1, paintColour: '0.42 0.125 29', paintBody: 0.25, peel: 0.22, roughness: 0.9 }, weather: { edgeWear: 0.3, edgeColour: '0.58 0.07 40', dirt: 0.45, streak: 0.35 } },
  'board-lap': { label: '下見板（横張り・灰青）', family: 'board', seed: 73, tileMetres: 1.6,
    shape: { run: 1, columns: 10, widthJitter: 0, joint: 0.002, jointDepth: 0.004, lap: 0.014, reliefMetres: 0.022, silvering: 0.5, paint: 1, paintColour: '0.70 0.045 235', paintBody: 0.7, peel: 0.16, cup: 0 }, weather: { edgeWear: 0.35, edgeColour: '0.74 0.02 85', dirt: 0.45, streak: 0.4, broadMetres: 0.05 } },
  'board-beam': { label: '手斧仕上げの梁', family: 'board', seed: 79, tileMetres: 1.2,
    shape: { columns: 5, widthJitter: 0.1, joint: 0.0015, jointDepth: 0.002, ringWidth: 0.010, silvering: 0.25, early: '0.50 0.065 62', late: '0.33 0.052 50', cracks: 0.7, crackDepth: 0.006, nails: 0, tilt: 0, cup: 0, boardVariation: 0.3 }, weather: { edgeWear: 0.35, edgeColour: '0.60 0.05 65' } },
  'board-trim': { label: '白塗りの建具材', family: 'board', seed: 83, tileMetres: 1.0,
    shape: { columns: 6, widthJitter: 0, joint: 0.0008, jointDepth: 0.0008, silvering: 0.3, paint: 1, paintColour: '0.93 0.012 90', paintBody: 0.8, peel: 0.09, nails: 0, tilt: 0, cup: 0, grainRelief: 0.0006, knots: 0, cracks: 0.25, crackDepth: 0.002, boardVariation: 0.15, roughness: 0.55 }, weather: { edgeWear: 0.18, edgeColour: '0.70 0.04 70', dirt: 0.25, streak: 0.1 } },
  // Lime
  'plaster-lime': { label: '石灰漆喰（生成り）', family: 'plaster', seed: 97, tileMetres: 2.4, weather: { dirt: 0.30, dirtColour: '0.50 0.03 75', edgeColour: '0.95 0.015 90', streak: 0.15 } },
  'plaster-ochre': { label: '黄土の漆喰（港町）', family: 'plaster', seed: 101, tileMetres: 2.4,
    shape: { base: '0.80 0.090 80', shade: '0.70 0.095 70', pale: '0.87 0.070 86', under: '0.62 0.05 65', cracks: 0.5, brush: 0.55 }, weather: { streak: 0.35 } },
  'plaster-pearl': { label: '桜貝の漆喰（宮殿）', family: 'plaster', seed: 103, tileMetres: 2.4,
    shape: { base: '0.87 0.040 20', shade: '0.78 0.055 350', pale: '0.94 0.022 60', trowel: 0.0016, sand: 0.0003, cracks: 0.2, mottle: 0.24, roughness: 0.62 }, weather: { dirt: 0.25, dirtColour: '0.46 0.05 320', streak: 0.12 } },
  'plaster-stone': { label: '腰石の面（漆喰系統の流用）', family: 'plaster', seed: 107, tileMetres: 1.6,
    shape: { reliefMetres: 0.024, swell: 0.004, swellScale: 7, trowel: 0, trowelLip: 0, striation: 0, facets: 0.016, facetScale: 10, sand: 0.0010, sandScale: 230, pits: 0.0022, speckle: 0.8, brush: 0, cracks: 0.35, crackDepth: 0.003, base: '0.62 0.022 80', shade: '0.50 0.022 70', pale: '0.72 0.018 90', under: '0.5 0.03 65', mottle: 0.62 },
    weather: { lichen: 0.25, dirt: 0.5, edgeWear: 0.3, edgeColour: '0.78 0.015 90' } },
  'plaster-earth': { label: '踏み固めた土', family: 'plaster', seed: 109, tileMetres: 3.0,
    shape: { reliefMetres: 0.03, swell: 0.010, swellScale: 6, trowel: 0.0015, trowelCells: 9, trowelLip: 0, sand: 0.0022, sandScale: 170, pits: 0.003, cracks: 0.1, base: '0.62 0.045 75', shade: '0.53 0.045 70', pale: '0.71 0.040 82', under: '0.4 0.04 60', mottle: 1, roughness: 0.97 },
    weather: { dirt: 0.5, streak: 0, edgeWear: 0.3, edgeColour: '0.68 0.035 80' } }
};

const isColour = (v) => typeof v === 'string';
function fill(label, defaults, given = {}) {
  for (const key of Object.keys(given)) if (!(key in defaults)) throw new Error(`${label}: 知らないパラメータ ${key}`);
  return Object.fromEntries(Object.entries(defaults).map(([key, d]) => {
    const v = given[key] ?? d;
    if (typeof v !== typeof d) throw new Error(`${label}: ${key} の型が違う`);
    if (!isColour(v) && !Number.isFinite(v)) throw new Error(`${label}: ${key} が数でない`);
    return [key, isColour(v) ? oklch(v) : v];
  }));
}

/** A preset name or a recipe, with every number present and every colour linear. */
export function resolveSurface(recipe) {
  const r = typeof recipe === 'string' ? PRESETS[recipe] : recipe;
  if (!r) throw new Error(`知らない素材: ${recipe}`);
  if (!FAMILIES[r.family]) throw new Error(`知らない系統: ${r.family}`);
  return { family: r.family, seed: r.seed, tileMetres: r.tileMetres,
    shape: fill(r.family, FAMILIES[r.family], r.shape), weather: fill('weather', WEATHER, r.weather) };
}

/** A preset with some numbers replaced: variant('plaster-lime', { shape: { base: '0.8 0.1 90' } }). */
export function variant(name, { seed, shape, weather, tileMetres } = {}) {
  const p = PRESETS[name];
  return { ...p, seed: seed ?? p.seed, tileMetres: tileMetres ?? p.tileMetres, shape: { ...p.shape, ...shape }, weather: { ...p.weather, ...weather } };
}
