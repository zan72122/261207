// 見本のレシピ。既定値との差分だけを書く。

export const PRESETS = {
  // 比較用：基準素材とタイル寸法・板幅・目数・色味を揃えたもの
  'laminated-wood': { material: 'wood', seed: 11, params: { tile: 1200, rows: 48, boards: 4, lengthJitter: 0.6, gap: 0.15, bevel: 0, ringWidth: 2.2, cut: 0.35, figure: 0.7, pores: 0.6, knots: 0.02, variation: 0.35, ringContrast: 0.7, fiber: 0.8, relief: 1.5, roughness: 0.48, roughVar: 0.35, wear: 0.12, early: '#cc8545', late: '#8e501c', pore: '#5a3010' } },
  'blue-cloth': { material: 'fabric', seed: 14, params: { tile: 200, weave: 'knit', warpCount: 400, weftCount: 533, warpFill: 1.2, warpColor: '#488dbd', weftColor: '#7db0d2', coreColor: '#a8cbe2', fade: 0.1, slub: 0.15, fuzz: 0.4, variation: 0.11, crimp: 0.03, relief: 0.9, roughness: 0.88 } },
  'satin-metal': { material: 'metal', seed: 4, params: { tile: 300, color: '#e4e2de', brush: 0, wipe: 0.75, spots: 0.4, scratches: 0.12, smudge: 0.5, wave: 0.12, roughness: 0.18, roughVar: 0.4 } },
  'oak-floor': { material: 'wood', seed: 7, params: {} },
  'walnut-board': { material: 'wood', seed: 12, params: { early: '#80603f', late: '#45301f', pore: '#1f140d', ringWidth: 4, rows: 6, pores: 0.45, roughness: 0.36 } },
  'pine-weathered': { material: 'wood', seed: 21, params: { early: '#b3a994', late: '#7d715f', pore: '#3c342b', pores: 0.1, ringContrast: 0.75, ringWidth: 4.5, wear: 0.7, knots: 0.6, gap: 3, bevel: 3, rows: 7, roughness: 0.78 } },
  denim: { material: 'fabric', seed: 3, params: { warpColor: '#1c3058', weftColor: '#a9a696', coreColor: '#8fa3ba', fade: 0.34 } },
  'linen-plain': { material: 'fabric', seed: 5, params: { weave: 'plain', warpCount: 110, weftCount: 104, warpColor: '#c9bfa6', weftColor: '#d3cab3', coreColor: '#e4dcc8', warpFill: 0.86, weftFill: 0.84, slub: 0.8, fuzz: 0.5, fade: 0.1, crimp: 0.6 } },
  'wool-twill': { material: 'fabric', seed: 9, params: { weave: 'twill22', warpCount: 88, weftCount: 80, warpColor: '#4a4d52', weftColor: '#8b8a86', coreColor: '#a9a8a2', fuzz: 1, fade: 0.05, slub: 0.5, variation: 0.8, twist: 0.7 } },
  'brushed-steel': { material: 'metal', seed: 4, params: {} },
  'random-aluminium': { material: 'metal', seed: 6, params: { color: '#d9dadc', brushAngle: 90, brushLength: 7, density: 0.5, scratches: 0.5, roughness: 0.34 } },
  'aged-brass': { material: 'metal', seed: 8, params: { color: '#d9b36a', brush: 0.25, brushAngle: 25, brushLength: 20, scratches: 0.7, tarnish: 0.45, smudge: 0.7, pits: 0.15, wave: 0.6, roughness: 0.27 } },
};
