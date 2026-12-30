// 手に持つ小物・分ける実・茶器・らくだの鞍：ろくろ形と管を読み込み時に作り、1つずつ場所と向きを決めて描く
import { gl, Program, buf, vao } from '../gl.js'; import { COMMON, LIGHTING } from '../glsl.js'; import { V, Q, TAU } from '../base/math.js'; import { oklch } from '../base/oklch.js';
const VS = `layout(location=0) in vec3 aP;layout(location=1) in vec3 aN;layout(location=2) in vec3 aC;layout(location=3) in vec4 aM;uniform vec4 uP,uQ;uniform vec3 uS;uniform mat4 uVP;out vec3 vP,vN,vC;out vec4 vM;vec3 qr(vec4 q,vec3 v){vec3 t=2.0*cross(q.xyz,v);return v+q.w*t+cross(q.xyz,t);}void main(){vP=qr(uQ,aP*uS)+uP.xyz;vN=qr(uQ,aN/uS);vC=aC;vM=aM;gl_Position=uVP*vec4(vP,1.0);}`;
const FS = COMMON + LIGHTING + `in vec3 vP,vN,vC;in vec4 vM;uniform vec4 uP;uniform float uA;out vec4 o;void main(){vec3 V=normalize(eye.xyz-vP),N=normalize(vN),L=KD.xyz;if(dot(N,V)<0.0)N=-N;float nl=dot(N,L),nv=max(dot(N,V),0.02),sh=shadowAt(vP,N),lon=lampAt(vP.xz),me=vM.x,ro=vM.y,co=vM.z;vec3 am=ambient(N,1.0),lamp=LAMPC*lon*uP.w;
 vec3 r=vC*(1.0-me)*(KC.rgb*sat((nl+0.10)/1.10)*sh+am+dynLight(vP,N)+lamp);vec3 H=normalize(L+V);float vh=sat(dot(V,H));vec3 F0=mix(vec3(0.035),vC,me),F=F0+(1.0-F0)*pow(1.0-vh,5.0);r+=KC.rgb*sh*sat(nl)*ggx(sat(dot(N,H)),max(ro,0.16))*F*0.25/max(0.25,nv+sat(nl));
 vec3 R=reflect(-V,N);float ef=pow(1.0-nv,5.0);vec3 sk=skyCol(normalize(vec3(R.x,abs(R.y)*0.9+0.04,R.z)))*mix(0.35,1.0,smoothstep(-0.3,0.2,R.y))+lamp*1.4;r+=sk*(F0*me*(1.0-ro*0.4)+co*(0.04+0.90*ef)*(1.0-ro));o=uA<1.0?vec4(fin(r,vP)*uA,uA):vec4(fin(r,vP),0.0);}`;
// 形づくり。頂点＝位置3・法線3・色3・材質4（金属・粗さ・つや・予備）
class Shape {
  constructor() { this.v = []; this.i = []; }
  // 断面 [[半径, 高さ, 色番号?],…] を回す
  lathe(p, n, C, m, o = {}) { const b = this.v.length / 13, k = p.length, at = o.at || [0, 0, 0], ov = o.oval || [1, 1]; for (let j = 0; j < k; j++) { const a = p[Math.max(0, j - 1)], c = p[Math.min(k - 1, j + 1)], tx = c[0] - a[0], ty = c[1] - a[1], l = Math.hypot(tx, ty) || 1; for (let i = 0; i <= n; i++) { const t = (i / n) * TAU, s = Math.sin(t), q = Math.cos(t), cl = typeof C === 'function' ? C(p[j][1], i / n, j) : C; this.v.push(q * p[j][0] * ov[0] + at[0], p[j][1] + at[1], s * p[j][0] * ov[1] + at[2], (q * ty) / l, -tx / l, (s * ty) / l, ...cl, ...m); } } for (let j = 0; j + 1 < k; j++) for (let i = 0; i < n; i++) { const a = b + j * (n + 1) + i; this.i.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2); } return this; }
  tube(P, r, n, C, m) { const b = this.v.length / 13, k = P.length; let nx = null; for (let j = 0; j < k; j++) { const T = V.norm(V.sub(P[Math.min(k - 1, j + 1)], P[Math.max(0, j - 1)])); if (!nx) nx = Math.abs(T[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]; nx = V.norm(V.mad(nx, T, -V.dot(nx, T))); const y = V.cross(T, nx), R = typeof r === 'number' ? r : r[j]; for (let i = 0; i <= n; i++) { const a = (i / n) * TAU, d = V.add(V.mul(nx, Math.cos(a)), V.mul(y, Math.sin(a))); this.v.push(...V.mad(P[j], d, R), ...d, ...C, ...m); } } for (let j = 0; j + 1 < k; j++) for (let i = 0; i < n; i++) { const a = b + j * (n + 1) + i; this.i.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2); } return this; }
}
export const spline = (P, n) => { const o = [], k = P.length - 1, g = (i) => P[Math.max(0, Math.min(k, i))]; for (let j = 0; j < n; j++) { const u = (j / (n - 1)) * k, i = Math.min(k - 1, Math.floor(u)), t = u - i, a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2); o.push(b.map((_, q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t))); } return o; };
const GOLD = oklch(0.80, 0.115, 82), COP = oklch(0.66, 0.085, 60), CB = oklch(0.52, 0.115, 252), CW = oklch(0.90, 0.028, 90), CC = oklch(0.88, 0.040, 85), TEA = oklch(0.52, 0.105, 52), DA = oklch(0.47, 0.105, 46), DB = oklch(0.60, 0.115, 58), CAP = oklch(0.70, 0.060, 78);
function shapes() {
  const S = {}, G = [1, 0.27, 0, 0], K = [0, 0.2, 0.7, 0];
  // 茶わん：青い釉に生成りの帯。中に茶
  S.cup = new Shape().lathe([[0.0001, 0], [0.019, 0], [0.022, 0.004], [0.031, 0.020], [0.0345, 0.040], [0.0350, 0.055], [0.0330, 0.0565], [0.0315, 0.054], [0.029, 0.030], [0.018, 0.010], [0.0001, 0.008]], 22, (y, u, j) => (j > 6 ? CW : y > 0.030 && y < 0.047 ? CW : CB), K);
  S.tea = new Shape().lathe([[0.0302, 0], [0.0001, 0.0002]], 18, TEA, [0, 0.12, 0.8, 0]);
  S.pot = new Shape().lathe(spline([[0.0001, 0], [0.050, 0], [0.058, 0.006], [0.086, 0.050], [0.077, 0.105], [0.044, 0.138], [0.036, 0.150], [0.040, 0.156]], 26), 28, GOLD, G).lathe(spline([[0.041, 0.156], [0.036, 0.170], [0.016, 0.186], [0.007, 0.194], [0.0105, 0.203], [0.0001, 0.214]], 16), 20, GOLD, G).tube(spline([[0.070, 0.050, 0], [0.112, 0.070, 0], [0.126, 0.118, 0], [0.168, 0.166, 0]], 14), Array.from({ length: 14 }, (_, i) => 0.0155 - 0.0085 * (i / 13)), 10, GOLD, G).tube(spline([[-0.066, 0.045, 0], [-0.112, 0.058, 0], [-0.126, 0.096, 0], [-0.104, 0.132, 0], [-0.052, 0.134, 0]], 18), 0.0062, 8, GOLD, G);
  S.tray = new Shape().lathe([[0.0001, 0], [0.22, 0], [0.252, 0.020], [0.250, 0.0245], [0.243, 0.0235], [0.214, 0.0075], [0.0001, 0.007]], 40, COP, [0.75, 0.38, 0, 0]);
  S.dish = new Shape().lathe([[0.0001, 0], [0.05, 0], [0.10, 0.028], [0.0985, 0.032], [0.094, 0.031], [0.05, 0.008], [0.0001, 0.008]], 28, CC, [0, 0.35, 0.4, 0]);
  // なつめやしの実：しわのある長い実と、へた
  S.date = new Shape().lathe(Array.from({ length: 11 }, (_, j) => { const a = (j / 10) * Math.PI; return [Math.max(0.0001, 0.0125 * Math.sin(a) ** 0.8), -0.021 * Math.cos(a)]; }), 14, (y, u) => { const w = 0.5 + 0.5 * Math.sin(u * TAU * 5 + y * 160); return DA.map((v, i) => v + (DB[i] - v) * w * 0.55); }, [0, 0.36, 0.35, 0]).lathe([[0.0062, 0.0175], [0.0055, 0.0215], [0.0001, 0.0225]], 8, CAP, [0, 0.8, 0, 0]);
  S.stream = new Shape().lathe([[1, 0], [1, 0.5], [0.8, 1]], 8, TEA, [0, 0.12, 0.8, 0]); return S;
}
export class Props {
  constructor(tx) { this.tx = tx; this.p = new Program('props', COMMON + VS, FS); this.ps = new Program('propsSh', COMMON + VS, 'out vec4 o;void main(){o=vec4(1.0);}'); this.m = {}; this.L = []; const S = shapes(); for (const k in S) this.add(k, S[k]); }
  add(k, S) { const b = buf(new Float32Array(S.v)); this.m[k] = { n: S.i.length, v: vao([{ loc: 0, buf: b, size: 3, stride: 52 }, { loc: 1, buf: b, size: 3, stride: 52, off: 12 }, { loc: 2, buf: b, size: 3, stride: 52, off: 24 }, { loc: 3, buf: b, size: 4, stride: 52, off: 36 }], buf(new Uint16Array(S.i), gl.ELEMENT_ARRAY_BUFFER)) }; }
  // 毎コマ、描く物を並べる：{m 形, p 場所, q 向き, s 大きさ, l 灯りの受け方}
  begin() { this.L.length = 0; } put(m, p, q = [0, 0, 0, 1], s = 1, l = 0.12) { this.L.push({ m, p, q, s: typeof s === 'number' ? [s, s, s] : s, l }); }
  run(pg, vp, far) { const L = pg.use(this.tx); gl.uniformMatrix4fv(L.uVP, false, vp); if (L.uA) gl.uniform1f(L.uA, 1); gl.disable(gl.CULL_FACE); let t = 0; for (const q of this.L) { if (far && V.dist(far, q.p) > 45) continue; const m = this.m[q.m]; gl.uniform4f(L.uP, q.p[0], q.p[1], q.p[2], q.l); gl.uniform4f(L.uQ, ...q.q); gl.uniform3f(L.uS, ...q.s); gl.bindVertexArray(m.v); gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_SHORT, 0); t += m.n / 3; } return t; }
  shadow(vp) { if (this.L.length) this.run(this.ps, vp); } draw(cam) { return this.L.length ? this.run(this.p, cam.VP, cam.eye) : 0; }
}
export { Shape }; void Q;
