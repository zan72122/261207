// three.js (r160) への橋渡し。three 本体は引数で受け取り、このフォルダは three に依存しない。

/** bake() の結果 -> { map, normalMap, ormMap, normalScale } */
export function toTextures(THREE, maps, { anisotropy = 8 } = {}) {
  const make = (data, srgb) => {
    const t = new THREE.DataTexture(data, maps.size, maps.size, THREE.RGBAFormat, THREE.UnsignedByteType);
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.magFilter = THREE.LinearFilter;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    t.generateMipmaps = true;
    t.anisotropy = anisotropy;
    t.needsUpdate = true;
    return t;
  };
  return { map: make(maps.albedo, true), normalMap: make(maps.normal, false), ormMap: make(maps.orm, false), normalScale: maps.normalScale };
}

/**
 * テクスチャ 3 枚から材質を作る。UV は「1 = 1 メートル」で作っておき、
 * tileMm で実寸に合わせて繰り返す。extra は MeshPhysicalMaterial の追加指定。
 */
export function toMaterial(THREE, tex, { tileMm, extra = {} }) {
  const k = 1000 / tileMm;
  for (const t of [tex.map, tex.normalMap, tex.ormMap]) t.repeat.set(k, k);
  return new THREE.MeshPhysicalMaterial({
    map: tex.map,
    normalMap: tex.normalMap,
    normalScale: new THREE.Vector2(1, 1).multiplyScalar(tex.normalScale ?? 1),
    aoMap: tex.ormMap,
    roughnessMap: tex.ormMap,
    metalnessMap: tex.ormMap,
    roughness: 1,
    metalness: 1,
    ...extra,
  });
}
