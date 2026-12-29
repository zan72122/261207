// pick.js — 指の下に何があるかを GPU に描かせて読む（3×3 画素だけ）。番号と距離が一度に分かる
import * as THREE from 'three';
export class Picker {
  constructor(r) { this.r = r; this.rt = new THREE.WebGLRenderTarget(3, 3, { type: THREE.UnsignedByteType, format: THREE.RGBAFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, depthBuffer: true }); this.b = new Uint8Array(36); this.cam = new THREE.PerspectiveCamera(); this.scene = new THREE.Scene(); this.scene.matrixWorldAutoUpdate = false; }
  // px,py: css 画素。groups: 番号の材質に切り替えて描く物
  at(px, py, w, h, cam, draw) {
    const c = this.cam; c.copy(cam, false); c.setViewOffset(w, h, px - 1.5, py - 1.5, 3, 3); c.updateProjectionMatrix(); c.matrixWorld.copy(cam.matrixWorld); c.matrixWorldInverse.copy(cam.matrixWorldInverse); const r = this.r, col = new THREE.Color(); r.getClearColor(col); const al = r.getClearAlpha(); r.setClearColor(0, 0); r.setRenderTarget(this.rt); r.clear(); draw(c); r.readRenderTargetPixels(this.rt, 0, 0, 3, 3, this.b); r.setRenderTarget(null); r.setClearColor(col, al);
    for (const i of [4, 1, 3, 5, 7, 0, 2, 6, 8]) { const o = i * 4, id = this.b[o] + (this.b[o + 1] << 8); if (id) { const e = (this.b[o + 2] + this.b[o + 3] * 256) / 65535, d = e * e * 2500; const x = (px / w) * 2 - 1, y = 1 - (py / h) * 2, v = new THREE.Vector3(x, y, .5).unproject(cam).sub(cam.position).normalize(); return { sem: id - 1, d, pos: cam.position.clone().addScaledVector(v, d), dir: v }; } } return null;
  }
}
