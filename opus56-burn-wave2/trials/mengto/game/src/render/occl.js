// 〔手順 O8〕固体の陰に完全に隠れている塊は描かない。塊を囲む少し大きめの箱を GPU に尋ね、続けて「1画素も通らない」と答えた塊だけを休ませる。
// 答えが届かない端末・画面が切り替わった直後・画面に入ってきたばかりの塊は、必ず「見える」として扱う（間違えるなら描く側に倒す）
import { gl, Program, buffer } from '../base/gl.js'; import { COMMON } from './glsl.js';
const NEED = 3, WATCH = 7, SMALL = 1000; // 隠れたとみなすまでの連続回数、見えている塊を尋ね直す間隔（8コマに1回。2のべき乗−1）、三角形がこれより少ない塊は尋ねない（箱を描くほうが高くつく）
export class Occl {
  constructor() { this.on = true; this.f = 0; this.epoch = 1; this.test = []; this.wait = []; this.spare = []; this.lag = 0; this.need = NEED; this.watch = WATCH; this.hidden = 0; this.v = 0; this.mv = 0; this.eye = null; }
  init() { this.vao = gl.createVertexArray(); gl.bindVertexArray(this.vao); buffer(new Float32Array([1, 1, 1, -1, 1, 1, 1, -1, 1, -1, -1, 1, -1, -1, -1, -1, 1, 1, -1, 1, -1, 1, 1, 1, 1, 1, -1, 1, -1, 1, 1, -1, -1, -1, -1, -1, 1, 1, -1, -1, 1, -1])); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0); gl.bindVertexArray(null); }
  programs() { this.p = new Program('箱', COMMON + 'layout(location=0) in vec3 a;uniform vec3 uC,uH;void main(){gl_Position=uVP*vec4(uC+a*uH,1);}', 'out vec4 o;void main(){o=vec4(1);}'); }
  // コマの頭：届いた答えを受け取る。目が大きく跳んだら全部を見える扱いに戻す
  begin(eye, fwd, cut) {
    this.f++; this.test.length = 0; this.hidden = 0; const e = this.eye, w = this.fwd; this.v = e ? Math.hypot(eye[0] - e[0], eye[1] - e[1], eye[2] - e[2]) : 0; this.mv = Math.max(this.v, this.mv * 0.92); /* 動いた直後の約0.5秒も「動いている」とみなす。見回しの折り返しで気を抜かないため */ if (cut || !e || this.v > 4 || w[0] * fwd[0] + w[1] * fwd[1] + w[2] * fwd[2] < 0.985) this.epoch++; this.eye = eye.slice(); this.fwd = fwd.slice();
    let n = 0; for (; n < this.wait.length; n++) { const q = this.wait[n]; if (this.f - q.f < this.lag || !gl.getQueryParameter(q.q, gl.QUERY_RESULT_AVAILABLE)) break; const c = q.c; c.oq = false; if (q.ep === this.epoch && c.oe === this.epoch) { if (gl.getQueryParameter(q.q, gl.QUERY_RESULT)) { c.miss = 0; c.saw = Math.min(9, c.saw + 1); } else { c.miss++; c.saw = 0; } } q.c = null; this.spare.push(q); } if (n) this.wait.splice(0, n);
  }
  // この塊を休ませてよいか。ついでに、このコマで尋ねる塊を選ぶ
  skip(c, eye) {
    if (!this.on || c.ni < SMALL * 3) return false; const f = this.f; if (c.oe !== this.epoch || c.of !== f - 1) { c.miss = 0; c.saw = 0; c.oe = this.epoch; } c.of = f; const m = this.pad(c); let inside = true; for (let a = 0; a < 3; a++) if (Math.abs(eye[a] - c.b[a]) > c.h[a] + m + 1.5) inside = false; if (inside) { c.miss = 0; return false; }
    // 尋ねる間隔：続けて「見える」と答えた塊は 8→16→32 コマに1回まで空ける（遅れて損をするのは休ませ始めだけ）。隠れかけは2コマに1回。休ませた塊は、目が動く間は毎コマ、止まっていれば4コマに1回
    const hid = c.miss >= this.need; if (!c.oq && ((c.i + f) & (hid ? (this.mv > 0.02 ? 0 : 3) : c.miss ? 1 : c.saw > 5 ? this.watch * 4 + 3 : c.saw > 1 ? this.watch * 2 + 1 : this.watch)) === 0) this.test.push(c); if (hid) this.hidden++; return hid;
  }
  // 箱のふくらみ：遠いほど・目が速く動くほど大きくして、見え始めるより前に気づく
  // 目が v m 動くと、手前の物の陰から現れる幅は遠いほど広がる（距離に比例）。そのぶんを足す
  pad(c) { return 0.8 + this.mv * 6 + Math.max(0, c.d) * (0.006 + Math.min(this.mv, 0.2) * 0.3); }
  // 固体を描き終えた奥行きに対して、箱だけを（色も奥行きも書かずに）通す
  run() { if (!this.on || !this.test.length) return; const u = this.p.use(); gl.bindVertexArray(this.vao); gl.colorMask(false, false, false, false); gl.depthMask(false); for (const c of this.test) { const q = this.spare.pop() || { q: gl.createQuery() }, m = this.pad(c); q.c = c; q.f = this.f; q.ep = this.epoch; c.oq = true; gl.uniform3f(u.uC, c.b[0], c.b[1], c.b[2]); gl.uniform3f(u.uH, c.h[0] + m, c.h[1] + m, c.h[2] + m); gl.beginQuery(gl.ANY_SAMPLES_PASSED_CONSERVATIVE, q.q); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 14); gl.endQuery(gl.ANY_SAMPLES_PASSED_CONSERVATIVE); this.wait.push(q); } gl.colorMask(true, true, true, true); gl.depthMask(true); }
}
