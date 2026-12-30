// 見本のレシピ。既定値との差分だけを書く。

export const PRESETS = {
  'oak-floor': { material: 'wood', seed: 7, params: {} },
  'walnut-board': { material: 'wood', seed: 12, params: { early: '#8a5e3c', late: '#4c2f1d', pore: '#24140c', ringWidth: 4, rows: 6, pores: 0.45, roughness: 0.36 } },
  'pine-weathered': { material: 'wood', seed: 21, params: { early: '#b3a994', late: '#7d715f', pore: '#3c342b', pores: 0.1, ringContrast: 0.75, ringWidth: 4.5, wear: 0.7, knots: 0.6, gap: 3, bevel: 3, rows: 7, roughness: 0.78 } },
  denim: { material: 'fabric', seed: 3, params: {} },
  'linen-plain': { material: 'fabric', seed: 5, params: { weave: 'plain', warpCount: 110, weftCount: 104, warpColor: '#c9bfa6', weftColor: '#d3cab3', coreColor: '#e4dcc8', warpFill: 0.86, weftFill: 0.84, slub: 0.8, fuzz: 0.5, fade: 0.1, crimp: 0.6 } },
  'wool-twill': { material: 'fabric', seed: 9, params: { weave: 'twill22', warpCount: 88, weftCount: 80, warpColor: '#4a4d52', weftColor: '#8b8a86', coreColor: '#a9a8a2', fuzz: 1, fade: 0.05, slub: 0.5, variation: 0.8, twist: 0.7 } },
  'brushed-steel': { material: 'metal', seed: 4, params: {} },
  'random-aluminium': { material: 'metal', seed: 6, params: { color: '#d9dadc', brushAngle: 90, brushLength: 7, density: 0.5, scratches: 0.5, roughness: 0.34 } },
  'aged-brass': { material: 'metal', seed: 8, params: { color: '#d9b36a', brush: 0.25, brushAngle: 25, brushLength: 20, scratches: 0.7, tarnish: 0.45, smudge: 0.7, pits: 0.15, wave: 0.6, roughness: 0.27 } },
};
