// 影：主な光の向きの正射影。静的＝動かない物を1枚に描いて使い回す／動的＝姫のまわりだけ毎コマ
import { M4, V } from './base/math.js'; import { gl, depthTarget } from './gl.js';
const ortho = (rx, ry, n, f) => [1 / rx, 0, 0, 0, 0, 1 / ry, 0, 0, 0, 0, -2 / (f - n), 0, 0, 0, -(f + n) / (f - n), 1];
export function lightVP(dir, c, rx, ry, depth, resx, resy) { const e = V.mad(c, dir, depth / 2), v = M4.lookAt(e, c, [0, 1, 0]); if (resx) { const px = (2 * rx) / resx, py = (2 * ry) / resy, x = v[0] * c[0] + v[4] * c[1] + v[8] * c[2], y = v[1] * c[0] + v[5] * c[1] + v[9] * c[2]; v[12] = -(Math.round(x / px) * px); v[13] = -(Math.round(y / py) * py); } return M4.mul(ortho(rx, ry, 0.1, depth), v); }
export class Shadows {
  constructor(w = 4096, h = 2048, n = 1024) { this.s = depthTarget(w, h); this.d = depthTarget(n); this.ms = this.md = null; }
  open(t, m) { gl.bindFramebuffer(gl.FRAMEBUFFER, t.fb); gl.viewport(0, 0, t.n, t.m); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2); return m; }
  // 泉の町（±R m）を包む。低い光では縦の幅が高さで決まる
  stat(dir, R = 128, H = 34) { const el = Math.asin(dir[1]), ry = R * Math.sin(el) + H * 0.5 * Math.cos(el) + 4; return this.open(this.s, (this.ms = lightVP(dir, [0, H * 0.36, 0], R, ry, 900, this.s.n, this.s.m))); }
  dyn(dir, c, r) { return this.open(this.d, (this.md = lightVP(dir, c, r, r, 60, this.d.n, this.d.n))); }
  // 静的な影の続きを描く（消さずに）
  resume() { gl.bindFramebuffer(gl.FRAMEBUFFER, this.s.fb); gl.viewport(0, 0, this.s.n, this.s.m); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2); }
  end() { gl.disable(gl.POLYGON_OFFSET_FILL); gl.bindFramebuffer(gl.FRAMEBUFFER, null); }
}
