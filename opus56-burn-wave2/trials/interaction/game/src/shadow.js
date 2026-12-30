// 影：日の向きの正射影。0=姫のまわり 1=丘 2=谷
import { M4, V } from './base/math.js'; import { SUN } from './glsl.js'; import { gl, depthTarget } from './gl.js';
const ortho = (r, n, f) => [1 / r, 0, 0, 0, 0, 1 / r, 0, 0, 0, 0, -2 / (f - n), 0, 0, 0, -(f + n) / (f - n), 1];
export function lightVP(c, r, depth, res) { const e = V.mad(c, SUN, depth / 2), v = M4.lookAt(e, c, [0, 1, 0]); if (res) { const px = (2 * r) / res, x = v[0] * c[0] + v[4] * c[1] + v[8] * c[2], y = v[1] * c[0] + v[5] * c[1] + v[9] * c[2]; v[12] = -(Math.round(x / px) * px); v[13] = -(Math.round(y / px) * px); } return M4.mul(ortho(r, 0.1, depth), v); }
export class Shadows { constructor(n0 = 1024) { this.t = [depthTarget(n0), depthTarget(2048), depthTarget(2048)]; this.n0 = n0; this.m = [null, null, null]; this.r = [4.2, 74, 420]; }
  begin(k, c, depth) { this.m[k] = lightVP(c, this.r[k], depth, this.t[k].n); gl.bindFramebuffer(gl.FRAMEBUFFER, this.t[k].fb); gl.viewport(0, 0, this.t[k].n, this.t[k].n); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2); return this.m[k]; }
  end() { gl.disable(gl.POLYGON_OFFSET_FILL); gl.bindFramebuffer(gl.FRAMEBUFFER, null); } }
