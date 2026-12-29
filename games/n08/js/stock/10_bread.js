/* ============================================================
   部品 10  BreadSet  ─ パン（食べ物・半汎用）
   12 種の形を InstancedMesh で持ち、1 個ずつ「取っ手」で動かす。
     const set = new PARTS.BreadSet({ pack, normal, mask, cap:64 }); scene.add(set.group)
     const b = set.spawn('cat', { size:.18, bake:0, accent:'pink'|Color, flour:0 })
     b.position / b.quaternion / b.scale / b.size / b.bake / b.glow を変えるだけ。b.free() で返す
     PARTS.BREADS … 形の名前と飾り色の一覧。型・黒板・ふきだしも同じ一覧を見る
   ============================================================ */
PARTS.BREADS = {
  round: { accent: [.9, .03, 85], flour: 1 }, star: { accent: [.9, .03, 85] }, heart: { accent: [.72, .15, 12] }, moon: { accent: [.9, .03, 85] },
  flower: { accent: [.86, .15, 88] }, fish: { accent: [.9, .03, 85] }, bear: { accent: [.90, .05, 80] }, rabbit: { accent: [.76, .11, 12] },
  cat: { accent: [.74, .12, 15] }, turtle: { accent: [.86, .12, 122] }, elephant: { accent: [.78, .10, 15] }, sheep: { accent: [.72, .07, 58] }
};
PARTS.BreadSet = class {
  constructor({ pack, normal, mask, cap = 64, kinds = Object.keys(PARTS.BREADS), prefix = 'bread_', shadow = true }) {
    this.group = new THREE.Group(); this.cap = cap; this.mat = PARTS.breadMaterial({ normal, mask }); this.sets = {}; this.live = new Set();
    for (const k of kinds) {
      const g = pack.geometry(prefix + k).clone(), m = new THREE.InstancedMesh(g, this.mat, cap); m.frustumCulled = false; m.count = 0; m.castShadow = m.receiveShadow = shadow;
      const I = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4), A = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3); g.setAttribute('aInst', I); g.setAttribute('aAcc', A);
      for (const a of [I, A, m.instanceMatrix]) a.setUsage(THREE.DynamicDrawUsage); this.group.add(m); this.sets[k] = { m, I, A, list: [] };
    }
  }
  spawn(kind, { size = .18, bake = 0, accent, flour, seed = Math.random() } = {}) {
    const d = PARTS.BREADS[kind] || {}, b = new THREE.Object3D(), set = this; accent ??= d.accent || [.9, .03, 85];
    Object.assign(b, { kind, size, bake, seed, glow: 0, flour: flour ?? d.flour ?? 0, accent: accent.isColor ? accent : PARTS.oklch(...accent), visible: true, free() { const L = set.sets[kind].list, i = L.indexOf(b); if (i >= 0) L.splice(i, 1); set.live.delete(b); } });
    b.rotation.order = 'YXZ'; if (this.sets[kind].list.length < this.cap) { this.sets[kind].list.push(b); this.live.add(b); } return b;
  }
  update() {
    const M = new THREE.Matrix4(), S = new THREE.Vector3();
    for (const k in this.sets) {
      const { m, I, A, list } = this.sets[k]; let n = 0;
      for (const b of list) { if (!b.visible) continue; S.copy(b.scale).multiplyScalar(b.size); M.compose(b.position, b.quaternion, S); if (b.parentMatrix) M.premultiply(b.parentMatrix); m.setMatrixAt(n, M); I.setXYZW(n, b.bake, b.seed, b.flour * PARTS.smooth(.5, 1, b.bake), b.glow); A.setXYZ(n, b.accent.r, b.accent.g, b.accent.b); n++; }
      m.count = n; m.instanceMatrix.needsUpdate = I.needsUpdate = A.needsUpdate = true;
    }
  }
};
