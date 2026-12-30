// 粒子の描画（担当4）。全種類・全形・加算と通常を、1回のインスタンス描画で出す。
//  new ParticlePass(draw, cap=6000).flush(P, t, al=1)   al = 前の歩と今の歩の間の割合（速い画面でのなめらかさ用）
// 形は7つとも画素シェーダの距離場。絵の読み込みもテクスチャもない。
//  pass.night = 0〜1  背景の暗さ。明るい昼の背景では加算の光が真っ白に飛んで色が消えるので、0 に近いほど加算を弱めて色を残す
// 合成は premultiplied の1種類（ONE, 1-a）のまま、出す a を add の分だけ 0 へ寄せると加算発光になる。
import { STRIDE } from './particles.js';
const VS = `#version 300 es
layout(location=0) in vec4 a0; layout(location=1) in vec4 a1; layout(location=2) in vec3 a2;  // x,y,size,rot / shape,r,g,b / a,add,stretch
uniform mat3 proj; uniform float px, night;                    // px: 世界1 → 描画画素
out vec2 p; flat out vec4 col; flat out vec4 k; flat out vec2 L;
const float PAD[7] = float[7](1.7, 1.25, 1.12, 1.3, 1.08, 1.06, 1.0);
void main(){
  int s = int(a1.x + .5); float r = a0.z * .5, m = r * px, a = a2.x;
  if (m < 1.2) { a *= m * m / 1.44; r = 1.2 / px; m = 1.2; }                                 // 1画素より細かい粒は、ちらつかせず薄くする
  vec2 c = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.; float pad = PAD[s] + 1.5 / m, st = 1.;
  p = c * pad; vec2 q = p, x = vec2(cos(a0.w), sin(a0.w)), o = a0.xy;
  if (s == 4) { st = a2.z; q.x *= max(.16, abs(st)); }
  if (s == 6) { st = max(1., a2.z); p.x = c.x > 0. ? pad : 1. - 2. * st - pad; q = p; }       // 筋：頭が粒子の位置、尾が後ろへ
  gl_Position = vec4((proj * vec3(o + (q.x * x + q.y * vec2(-x.y, x.x)) * r, 1.)).xy, 0., 1.);
  col = vec4(a1.yzw, a); k = vec4(float(s), a2.y * mix(.28, 1., night), 1. / m, st);
  vec2 l = vec2(-.55, .83); L = vec2(dot(l, x), dot(l, vec2(-x.y, x.x)));                    // 光はいつも画面の左上から（粒が回っても）
}`;
const FS = `#version 300 es
precision highp float;
in vec2 p; flat in vec4 col; flat in vec4 k; flat in vec2 L; uniform float t; out vec4 o;
const vec3 HOT = vec3(1., .985, .93);                                                       // いちばん明るい所。純白にはしない
float hump(vec2 q, float s) { return exp(-dot(q, q) * s); }
void main(){
  int s = int(k.x + .5); float add = k.y, w = k.z * 1.2, r = length(p), a = 0., g = 0.; vec3 c = col.rgb;   // a: 面の濃さ / g: 上から足す光
  if (s == 0) {                                                                             // 柔らかい玉：芯が明るく、にじむ（通常の色なら、ふっくらした粒）
    float ball = 1. - smoothstep(.8 - w, 1. + w, r), halo = hump(p, 1.9) * (1. - smoothstep(1.1, 1.65, r)), h = hump(p - L * .38, 5.);
    c = mix(c * (.88 + .14 * dot(p, L)), c, add); c = mix(c, HOT, mix(h * .75, hump(p, 7.) * .7, add));
    a = mix(ball, halo * .6 + hump(p, 6.) * .6, add);
  } else if (s == 1) {                                                                      // 四方に光る星：細い腕＋芯＋ほのかな丸い光
    vec2 q = abs(p); float v = pow(q.x + .004, .56) + pow(q.y + .004, .56), e = w * 1.4 + .05, star = 1. - smoothstep(1. - e, 1. + e * .4, v);
    float glow = hump(p, 4.5) * (1. - smoothstep(.75, 1.2, r));
    a = max(star * (1. - .35 * smoothstep(.3, 1., r)), glow * mix(.28, .62, add)); c = mix(c, HOT, star * hump(p, 5.) * .9);
  } else if (s == 2) {                                                                      // 光の輪：外の縁はくっきり、内側へやわらかく消える
    float d = r - .93; a = d > 0. ? 1. - smoothstep(0., .05 + w, d) : exp(d * 13.) * .92 + smoothstep(.2, .93, r) * .1; c = mix(c, HOT, exp(-abs(d + .02) * 26.) * .6);
  } else if (s == 3) {                                                                      // ハート：角の丸い四角＋2つの丸
    const float H = .67, RO = .16; vec2 q = vec2(abs(p.x), p.y + .06), u = abs(vec2(q.x + q.y, q.x - q.y) * .70711) - H * .70711;
    float d1 = length(max(u, 0.)) + min(max(u.x, u.y), 0.), d2 = length(q - H * .5) - H * .70711, h = max(.12 - abs(d1 - d2), 0.) * (1. - smoothstep(.12, .4, q.x)), d = min(d1, d2) - h * h * 2.1 - RO + .02;
    a = 1. - smoothstep(-w, w, d); float in_ = smoothstep(0., .5, -d);
    c = c * (.8 + .24 * in_ + .12 * dot(p, L)); c = mix(c, HOT, .85 * hump((p - L * .5 - vec2(L.y, -L.x) * .06) * vec2(1., 1.), 16.) + .22 * hump(p - L * .3, 3.));
    g = exp(-max(d, 0.) * 8.) * (1. - smoothstep(.95, 1.25, r)) * .45 * add;
  } else if (s == 4) {                                                                      // 花びら：根元が細く先に切れ込み。裏返ると少し暗い
    float y = p.y, W = .84 * sqrt(max(0., 1. - y * y)) * (.52 + .5 * smoothstep(-1., .45, y)), cut = .93 - .3 * hump(vec2(p.x, 0.), 26.);
    float d = max(abs(p.x) - W, max((y - cut) * .8, -.98 - y)), e = w / max(.16, abs(k.w)); a = 1. - smoothstep(-e, e * .6, d);
    c = mix(c * vec3(.96, .84, .9), mix(c, HOT, .42), smoothstep(-1., .7, y)); c *= k.w < 0. ? .93 : 1.; c = mix(c, HOT, .3 * hump(vec2(p.x * 2., p.y - .2), 5.) * (.5 + .5 * k.w));
  } else if (s == 5) {                                                                      // あわ：中は透け、縁が虹色に光り、左上につや
    float in_ = 1. - smoothstep(1. - w * 1.5, 1. + w * .5, r), rim = smoothstep(.5, .98, r); rim *= rim;
    float th = atan(p.y, p.x); vec3 iri = .5 + .5 * cos(6.2832 * vec3(0., .33, .67) + th * 2. + r * 4. + t * .7);
    c = mix(c, c * .55 + iri * .55, .55 * rim); a = in_ * (.1 + .72 * rim);
    vec2 h = p - L * .6; h = vec2(dot(h, L), dot(h, vec2(L.y, -L.x)));                      // L の向きにつぶれた三日月のつや
    g = in_ * (.95 * exp(-(h.x * h.x * 60. + h.y * h.y * 9.)) + .55 * hump(p + L * .62, 70.) + .16 * hump(p + L * .5, 5.));
  } else {                                                                                  // 筋：頭は丸く明るく、尾は細く消える
    float len = 2. * max(k.w - 1., .001), u = clamp(1. + p.x / len, 0., 1.), th = p.x > 0. ? 1. : mix(.12, 1., u * u * (3. - 2. * u)), d = (p.x > 0. ? r : abs(p.y)) / th;
    a = (1. - smoothstep(.35, 1., d)) * (p.x > 0. ? 1. : u * u); c = mix(c, HOT, (1. - smoothstep(0., .55, d)) * mix(.1, .85, u * u));
  }
  a *= col.a; g *= col.a; o = vec4(c * a + HOT * g * (s == 3 ? c : vec3(1.)), a * (1. - add));
}`;

export class ParticlePass {
  constructor(draw, cap = 6000) { this.draw = draw; this.gen = -1; this.n = 0; this.night = 1; this._run = (gl, u) => this._draw(gl, u); this._alloc(cap); }
  _alloc(cap) {                                          // GPU の入れ物は最初に cap 個分を確保し、以後は中身だけ差し替える
    const gl = this.draw.gl; this.cap = cap; this.buf = new Float32Array(cap * STRIDE); this.gen = this.draw.gen; this.prog = this.draw.program(VS, FS); this.k = 0;
    this.ring = [0, 1, 2].map(() => {                    // 3フレームで使い回す（GPU が読んでいる最中の入れ物を書き換えない）
      const vao = gl.createVertexArray(), vbo = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, vbo); gl.bufferData(gl.ARRAY_BUFFER, cap * STRIDE * 4, gl.DYNAMIC_DRAW);
      [[0, 4, 0], [1, 4, 16], [2, 3, 32]].forEach(([l, c, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, c, gl.FLOAT, false, STRIDE * 4, o); gl.vertexAttribDivisor(l, 1); });
      return { vao, vbo };
    }); gl.bindVertexArray(null);
  }
  flush(P, t = 0, al = 1) {
    if (this.draw.lost || !P.count) return; if (this.gen !== this.draw.gen || P.cap > this.cap) this._alloc(Math.max(P.cap, this.cap));
    this.n = P.write(this.buf, 1 - al); this.t = t; if (this.n) this.draw.custom(this._run);
  }
  _draw(gl, u) {
    const b = this.ring[this.k = (this.k + 1) % 3], U = this.prog.u; gl.useProgram(this.prog.p);
    gl.uniformMatrix3fv(U.proj, false, u.proj); gl.uniform1f(U.px, u.proj[0] * u.vw * u.dpr / 2); gl.uniform1f(U.t, this.t % 1000); gl.uniform1f(U.night, this.night);
    gl.bindVertexArray(b.vao); gl.bindBuffer(gl.ARRAY_BUFFER, b.vbo); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.buf, 0, this.n * STRIDE);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.n); gl.bindVertexArray(null);
  }
}
