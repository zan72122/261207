// 比較する 3 素材 × 2 系統の定義。材質の追加指定（異方性・布の光沢）は両系統で同じ値を使い、
// 違いがテクスチャの出どころだけになるようにする。
import { toTextures, toMaterial, BakePool, PRESETS, createRecipe } from '../gen/index.js';

export const SETS = {
  wood: { label: '木目', tileMm: 1200, extra: { side: 2 }, ref: 'WoodFloor061', recipe: 'laminated-wood' },
  fabric: { label: '布', tileMm: 200, extra: { sheen: 0.12, sheenRoughness: 0.5, sheenColor: 0xb8c4d8, side: 2 }, ref: 'Fabric081A', recipe: 'blue-cloth' },
  metal: { label: '金属', tileMm: 300, extra: { side: 2 }, ref: 'Metal049C', recipe: 'satin-metal' },
};

let pool;
export async function matgenMaps(recipe, size) {
  pool ??= new BakePool();
  const t0 = performance.now();
  const maps = await pool.bake(recipe, { size });
  return { maps, ms: performance.now() - t0 };
}

export async function matgenMaterial(THREE, key, { size = 2048, recipe } = {}) {
  const s = SETS[key];
  const r = createRecipe(recipe ?? PRESETS[s.recipe]);
  const { maps, ms } = await matgenMaps(r, size);
  return { material: toMaterial(THREE, toTextures(THREE, maps), { tileMm: r.params.tile, extra: { ...s.extra } }), ms, maps };
}

export async function refMaterial(THREE, key) {
  const s = SETS[key];
  const load = async (name, srgb) => {
    const t = await new THREE.TextureLoader().loadAsync(new URL(`./refs/${s.ref}_${name}.jpg`, import.meta.url).href);
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 8;
    return t;
  };
  const t0 = performance.now();
  const [map, normalMap, ormMap, scale] = await Promise.all([load('Color', true), load('NormalGL'), load('ORM'), fetch(new URL('./refs/scale.json', import.meta.url)).then((r) => r.json())]);
  return { material: toMaterial(THREE, { map, normalMap, ormMap, normalScale: scale[s.ref].normalScale }, { tileMm: s.tileMm, extra: { ...s.extra } }), ms: performance.now() - t0 };
}
