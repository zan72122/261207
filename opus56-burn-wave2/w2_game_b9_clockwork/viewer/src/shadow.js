// shadow.js — 影は二枚。S：庭そのもの（読み込みの後に一度だけ）＋回る歯車（時々重ね描き）。D：姫と花時計（毎コマ、狭く細かく）
import * as THREE from 'three';
import { U } from './shade.js';
export class Shadows {
  constructor(r) { this.r = r; this.base = this.mk(4096); this.S = this.mk(4096); this.D = this.mk(2048); this.cs = this.cam(38, 150); this.cd = this.cam(7.5, 44); this.n = 0; U.uShS.value = this.S.depthTexture; U.uShD.value = this.D.depthTexture; U.uShOn.value.set(0, 0); }
  mk(n) { const t = new THREE.DepthTexture(n, n, THREE.UnsignedShortType); t.minFilter = t.magFilter = THREE.NearestFilter; return new THREE.WebGLRenderTarget(n, n, { depthTexture: t, format: THREE.RedFormat, type: THREE.UnsignedByteType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, generateMipmaps: false }); }
  cam(h, far) { const c = new THREE.OrthographicCamera(-h, h, h, -h, .1, far); c.matrixAutoUpdate = true; return c; }
  aim(c, p, m, n) { const s = U.uSunDir.value; c.position.copy(p).addScaledVector(s, c.far * .55); c.up.set(0, 1, 0); c.lookAt(p); c.updateMatrixWorld(); if (n) { const g = 2 * c.right / n, q = c.position.clone().applyMatrix4(c.matrixWorldInverse.identity().extractRotation(c.matrixWorld).transpose()); const dx = q.x - Math.round(q.x / g) * g, dy = q.y - Math.round(q.y / g) * g; c.position.addScaledVector(new THREE.Vector3().setFromMatrixColumn(c.matrixWorld, 0), -dx).addScaledVector(new THREE.Vector3().setFromMatrixColumn(c.matrixWorld, 1), -dy); c.updateMatrixWorld(); } c.matrixWorldInverse.copy(c.matrixWorld).invert(); m.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse); }
  blit() { const g = this.r.getContext(), P = this.r.properties, a = P.get(this.base).__webglFramebuffer, b = P.get(this.S).__webglFramebuffer; if (!a || !b) return; g.bindFramebuffer(g.READ_FRAMEBUFFER, a); g.bindFramebuffer(g.DRAW_FRAMEBUFFER, b); g.blitFramebuffer(0, 0, 4096, 4096, 0, 0, 4096, 4096, g.DEPTH_BUFFER_BIT, g.NEAREST); this.r.state.bindFramebuffer(g.READ_FRAMEBUFFER, null); this.r.state.bindFramebuffer(g.DRAW_FRAMEBUFFER, null); }
  // draw(cam, 何を) は main が渡す
  garden(draw) { const c = new THREE.Vector3(0, 0, -16); this.aim(this.cs, c, U.uShSM.value); const r = this.r; r.setRenderTarget(this.S); r.clear(); r.setRenderTarget(this.base); r.clear(); draw(this.cs, 'static'); r.setRenderTarget(null); this.movers(draw); U.uShOn.value.x = 1; }
  movers(draw) { this.blit(); this.r.setRenderTarget(this.S); draw(this.cs, 'mover'); this.r.setRenderTarget(null); }
  people(p, h, draw) { const c = this.cd; if (Math.abs(c.right - h) > .01) { c.left = c.bottom = -h; c.right = c.top = h; c.updateProjectionMatrix(); } this.aim(c, p, U.uShDM.value, 2048); this.r.setRenderTarget(this.D); this.r.clear(); draw(c, 'people'); this.r.setRenderTarget(null); U.uShOn.value.y = 1; }
}
