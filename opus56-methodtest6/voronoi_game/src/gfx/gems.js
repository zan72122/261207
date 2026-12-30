// 宝石：面の式（法線と距離）だけで形を持ち、画素ごとに光の道すじを中まで追いかける
import * as THREE from 'three';
import { mat, depthMat, xfData, allocRows, releaseRows } from './shared.js';
import { oklch } from './color.js';

export const MAXP = 42; // 1つの宝石の面の数の上限
const D = Math.PI / 180, sin = Math.sin, cos = Math.cos, tan = Math.tan;

// ---- カット：面 = [nx,ny,nz,d]（内側は n·p<=d）。y が上（テーブル面の側）、y=0 が帯（ガードル）
const face = (phi, th, d, up = 1) => [sin(th) * cos(phi), up * cos(th), sin(th) * sin(phi), d];
// 帯の形 s(φ) を高さ0で通り、角度 th で傾く面
const crown = (phi, th, s) => face(phi, th, s * sin(th)), pav = (phi, th, s) => face(phi, th, s * sin(th), -1);
// 半径 r・高さ y の点を通る面
const through = (phi, th, r, y, up = 1) => face(phi, th, r * sin(th) + up * y * cos(th), up);
const ring = (n, off = 0) => Array.from({ length: n }, (_, i) => ((i + off) / n) * 2 * Math.PI);

function brilliant({ s = () => 0.5, table = 0.56, bez = 34, ug = 41, star = 21, main = 41, lg = 43, sr = 0 } = {}) {
  const P = [], rt = 0.5 * table, h = (0.5 - rt) * tan(bez * D);
  P.push([0, 1, 0, h]);
  for (const f of ring(8)) P.push(crown(f, bez * D, s(f)), pav(f, main * D, s(f)));
  for (const f of ring(8, 0.5)) { P.push(crown(f, ug * D, s(f)), pav(f, lg * D, s(f)), through(f, star * D, sr || rt * cos(Math.PI / 8), h)); }
  return P;
}
const squash = (P, x, y, z) => P.map(([a, b, c, d]) => { const n = [a / x, b / y, c / z], l = Math.hypot(...n); return [n[0] / l, n[1] / l, n[2] / l, d / l]; });

const CUTS = {
  round: () => brilliant(),
  oval: () => squash(brilliant({ table: 0.54, bez: 33, main: 40 }), 1, 0.86, 0.72),
  // 段々のカット：8方向 × (上2段 + 下3段)
  emerald() {
    const P = [], a = 0.47, b = 0.34, k = 0.115, dirs = ring(8), s = [a, (a + b - k) * Math.SQRT1_2, b, (a + b - k) * Math.SQRT1_2];
    const up = [[0, 0], [0.055, 0.062], [0.13, 0.112]], dn = [[0, 0], [0.085, 0.115], [0.2, 0.22], [0.34, 0.305]];
    dirs.forEach((f, i) => { const r = s[i % 4];
      for (let j = 0; j < 2; j++) P.push(through(f, Math.atan2(up[j + 1][1] - up[j][1], up[j + 1][0] - up[j][0]), r - up[j][0], up[j][1]));
      for (let j = 0; j < 3; j++) P.push(through(f, Math.atan2(dn[j + 1][1] - dn[j][1], dn[j + 1][0] - dn[j][0]), r - dn[j][0], -dn[j][1], -1)); });
    P.push([0, 1, 0, up[2][1]]); return P;
  },
  // 三角：ふくらんだ三辺。下の面は一点（キューレット）へ集まる
  trillion() {
    const P = [], q = 0.42, rho = 0.775, dep = 0.35, h = 0.125;
    for (let k = 0; k < 3; k++) { const f0 = (k / 3) * 2 * Math.PI + Math.PI / 2;
      for (const o of [-17, 0, 17]) { const f = f0 + o * D, s = rho - q * cos(o * D); P.push(crown(f, (o ? 40 : 35) * D, s), pav(f, Math.atan2(dep, s) + (o ? 0.03 : 0), s)); }
      const c = f0 + Math.PI / 3; P.push(crown(c, 34 * D, 0.45), pav(c, Math.atan2(dep, 0.45) + 0.02, 0.45));
      for (const o of [-30, 30]) P.push(through(f0 + o * D, 21 * D, 0.2, h)); }
    P.push([0, 1, 0, h]); return P;
  },
  // しずく：丸い側と、とがった側
  pear() {
    const P = [crown(0, 48 * D, 0.47), pav(0, 40 * D, 0.47)], s = (f) => 0.325 - 0.172 * cos(f), cx = -0.1, dep = 0.33, h = 0.12, A = [180, 146, 112, 84, 62];
    for (const a of A) for (const m of a === 180 ? [1] : [1, -1]) { const f = a * m * D, r = s(f), t = r - cx * cos(f);
      P.push(crown(f, 41 * D, r), through(f, 27 * D, r - 0.065, 0.055), pav(f, Math.atan2(dep, t) + 0.05, r)); }
    for (const a of [163, 129, 98, 73]) for (const m of [1, -1]) { const f = a * m * D, r = s(f), t = r - cx * cos(f); P.push(pav(f, Math.atan2(dep, t) - 0.015, r + 0.006)); }
    P.push([0, 1, 0, h]); return P;
  },
  // 水晶の自然な結晶：六角の柱と、両はしのとがり（柱の軸に対して 38°）
  crystal() {
    const P = [], w = [0.232, 0.246, 0.227, 0.24, 0.232, 0.248], a = [0.5, 0.445, 0.49, 0.43, 0.505, 0.45], b = [0.41, 0.47, 0.4, 0.455, 0.42, 0.48], th = 51.8 * D;
    ring(6).forEach((f, i) => { P.push([cos(f), 0, sin(f), w[i]], face(f, th, a[i] * cos(th)), face(f, th, b[i] * cos(th), -1)); });
    for (const i of [0, 2, 4]) { const f = ((i + 0.5) / 6) * 2 * Math.PI; P.push(face(f, 68 * D, 0.296), face(f + Math.PI / 3, 68 * D, 0.296, -1)); }
    return P;
  },
  cushion() {
    const s = (f) => 0.2 * (Math.abs(cos(f)) + Math.abs(sin(f))) + 0.205;
    const P = brilliant({ s, table: 0.62, bez: 36, ug: 43, star: 23, main: 42, lg: 47, sr: 0.255 }); return P;
  },
  // 八面体の結晶：角と稜がすこし欠けた形
  octa() {
    const P = [], r = 1 / Math.sqrt(3), q = Math.SQRT1_2;
    for (const x of [-1, 1]) for (const y of [-1, 1]) { for (const z of [-1, 1]) P.push([x * r, y * r, z * r, 0.29]); P.push([x * q, y * q, 0, 0.336], [0, x * q, y * q, 0.336], [x * q, 0, y * q, 0.336]); }
    for (const x of [-1, 1]) P.push([x, 0, 0, 0.435], [0, x, 0, 0.435], [0, 0, x, 0.435]);
    return P;
  },
};

// 色：color は光る色（窓のガラスにも使う）、tr は 1m（=直径1つ分）を通ったあとに残る色
const K = (name, cut, color, tr, ior, dens, k = {}) => ({ name, cut, color, tr, ior, dens, ...k });
export const KINDS = [
  K('ruby', 'round', oklch(0.62, 0.235, 24), oklch(0.6, 0.25, 22), 1.95, 1.4),
  K('sapphire', 'oval', oklch(0.55, 0.21, 262), oklch(0.59, 0.21, 262), 1.95, 1.3, { lift: 0.2 }),
  K('emerald', 'emerald', oklch(0.72, 0.19, 152), oklch(0.75, 0.205, 153), 1.85, 1.3, { lift: 0.18 }),
  K('citrine', 'trillion', oklch(0.87, 0.175, 88), oklch(0.88, 0.17, 77), 1.95, 0.8, { lift: 0.42 }),
  K('aquamarine', 'pear', oklch(0.83, 0.12, 212), oklch(0.82, 0.13, 216), 1.9, 1.15, { lift: 0.18 }),
  K('amethyst', 'crystal', oklch(0.61, 0.21, 303), oklch(0.64, 0.22, 304), 1.75, 1.15, { lift: 0.24 }),
  K('rose', 'cushion', oklch(0.77, 0.17, 0), oklch(0.77, 0.2, 3), 1.95, 1.15, { lift: 0.24 }),
  K('topaz', 'octa', oklch(0.77, 0.175, 58), oklch(0.77, 0.185, 57), 1.9, 1.05, { lift: 0.24 }),
];

// ---- 面の式 → 多角形（平面ごとに大きな板を他の面で切る）
function polyhedron(P) {
  const faces = [];
  P.forEach((p, i) => {
    const n = new THREE.Vector3(p[0], p[1], p[2]), t = new THREE.Vector3(Math.abs(n.y) > 0.9 ? 1 : 0, Math.abs(n.y) > 0.9 ? 0 : 1, 0).cross(n).normalize(), b = n.clone().cross(t), o = n.clone().multiplyScalar(p[3]);
    let poly = [[-4, -4], [4, -4], [4, 4], [-4, 4]].map(([x, y]) => o.clone().addScaledVector(t, x).addScaledVector(b, y));
    P.forEach((q, j) => { if (i === j || !poly.length) return;
      const dist = poly.map((v) => q[0] * v.x + q[1] * v.y + q[2] * v.z - q[3]), out = [];
      poly.forEach((v, k) => { const m = (k + 1) % poly.length, a = dist[k], c = dist[m]; if (a <= 1e-9) out.push(v); if (a > 1e-9 !== c > 1e-9) out.push(v.clone().lerp(poly[m], a / (a - c))); });
      poly = out; });
    const pts = poly.filter((v, k) => v.distanceTo(poly[(k + 1) % poly.length]) > 2e-4);
    if (pts.length > 2) faces.push({ n, pts, i });
  });
  return faces;
}
function build(kind) {
  let P = CUTS[KINDS[kind].cut](), F = polyhedron(P);
  // 重心を原点へ（ころがる動きが自然になる）
  const c = new THREE.Vector3(); let vol = 0;
  for (const f of F) for (let i = 1; i + 1 < f.pts.length; i++) { const [a, b, d] = [f.pts[0], f.pts[i], f.pts[i + 1]], v = a.dot(b.clone().cross(d)) / 6; vol += v; c.addScaledVector(a.clone().add(b).add(d), v / 4); }
  c.divideScalar(vol);
  P = F.map((f) => { const p = P[f.i]; return [p[0], p[1], p[2], p[3] - (p[0] * c.x + p[1] * c.y + p[2] * c.z)]; });
  F.forEach((f) => f.pts.forEach((v) => v.sub(c)));
  const pos = [], nrm = [], tan_ = [], e = [];
  for (const f of F) {
    const m = f.pts.reduce((a, v) => a.add(v), new THREE.Vector3()).divideScalar(f.pts.length);
    f.pts.forEach((a, i) => { const b = f.pts[(i + 1) % f.pts.length], u = b.clone().sub(a).normalize(), t = u.clone().cross(f.n).normalize(); const h = a.clone().sub(m).dot(t);
      for (const [v, x] of [[m, h], [a, 0], [b, 0]]) { pos.push(v.x, v.y, v.z); nrm.push(f.n.x, f.n.y, f.n.z); tan_.push(t.x, t.y, t.z); e.push(x); } });
  }
  const verts = []; F.forEach((f) => f.pts.forEach((v) => { if (!verts.some((w) => w.distanceTo(v) < 0.02)) verts.push(v.clone()); }));
  const box = new THREE.Box3().setFromPoints(verts);
  return { P, F, pos, nrm, tan: tan_, e, verts, box, vol };
}
const cache = [];
const shape = (k) => cache[k] || (cache[k] = build(k));
// 物理用：角の点（14点以下、大きさ1の基準）。遠い点から順に選ぶ
export function hullOf(kind) {
  const V = shape(kind).verts, out = [V.reduce((a, v) => (v.lengthSq() > a.lengthSq() ? v : a))];
  while (out.length < Math.min(14, V.length)) { let best = null, bd = 0.03; for (const v of V) { const d = Math.min(...out.map((o) => o.distanceTo(v))); if (d > bd) { bd = d; best = v; } } if (!best) break; out.push(best); }
  return new Float32Array(out.flatMap((v) => [v.x, v.y, v.z]));
}
export const facesOf = (kind) => shape(kind).P.length;

// ---- 見た目
const VS = /* glsl */ `
in vec3 aT; in float aE; in vec4 iPos, iRot, iGl, iCa;
out vec3 vO, vW; out float vE; flat out vec3 vN, vT, vCam, vC; flat out vec4 vQ, vG;
vec3 qrot(vec4 q, vec3 v){ return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v); }
void main(){
  vQ=iRot; vC=iPos.xyz; vN=normal; vT=aT; vE=aE; vec4 ci=vec4(-iRot.xyz,iRot.w); vCam=qrot(ci,cameraPosition-iPos.xyz)/max(iPos.w,1e-4);
  if(aE<-.5){ // 地面に落ちる色の光の板
    vec3 n=normalize(vec3(iGl.y,1.,iGl.z)); vec3 t=normalize(cross(vec3(iGl.w,0.,sqrt(max(1.-iGl.w*iGl.w,0.))),n)), b=cross(n,t);
    vO=vec3(position.x,0.,position.y); float r=iPos.w*(1.25)+iCa.w*0.+.02; vec3 w=iCa.xyz+(t*position.x+b*position.y)*r+n*.008; vW=w; vG=vec4(iGl.x,iPos.w,iCa.w,-1.);
    gl_Position=iCa.w<.01?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(w,1.); return; }
  vO=position; vec3 w=iPos.xyz+qrot(iRot,position)*iPos.w; vW=w; vG=vec4(iGl.x,iPos.w,0.,1.);
  gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);
}`;
const FS = /* glsl */ `
in vec3 vO, vW; in float vE; flat in vec3 vN, vT, vCam, vC; flat in vec4 vQ, vG;
uniform vec4 uP[${MAXP}]; uniform int uNP; uniform float uIor, uDisp, uLift; uniform vec3 uSig, uCol;
// 宝石のための景色：空の色はそのまま、明るい窓と暗い窓を足して、面ごとの差をつくる
vec3 room(vec3 d, vec3 toCam){
  vec3 c=envAt(d,.12); float l=dot(c,vec3(.3,.55,.15)); c=mix(c,vec3(l),.5);
  float s=sin(d.x*6.1+d.y*2.3+.6)*sin(d.z*6.7-d.y*3.7+1.7)+.6*sin(d.y*9.+d.x*4.-d.z*3.);
  float k=smoothstep(-.35,.5,s); c*=mix(.2,1.7,k)+3.2*smoothstep(.72,1.05,s);   // 暗い窓・明るい窓・まぶしい窓
  c*=1.-.6*smoothstep(.86,.97,dot(d,toCam));   // のぞく人の影（本物の宝石の黒い対比）
  return c+uAmb[2]*.06;
}
// 太陽と、谷のあちこちの小さな照り返し
const vec3 S1=vec3(.29934,.85811,.41908), S2=vec3(.77693,.19921,.59764), S3=vec3(.21822,.43644,.87287);
float spark(vec3 d){ float s=max(dot(d,uSun),0.); vec3 q=abs(vec3(d.x*.8-d.z*.6,d.y,d.x*.6+d.z*.8)); float b=max(max(dot(q,S1),dot(q,S2)),dot(q,S3)); return pow(s,420.)*24.+pow(s,40.)*1.1+pow(b,520.)*13.; }
vec3 toW(vec3 v){ return qrot(vQ,v); }
void main(){
  if(vG.w<0.){ // 地面の色の光
    float r=length(vO.xz); if(r>1.) discard; vec4 a=texture(tCell,vec3(vO.xz*.17+vQ.xy*.35,vQ.z*.3+vC.y)); vec4 b=texture(tCell,vec3(vO.xz*.29+vQ.yz*.3,vQ.w*.3));
    float f=smoothstep(.2,.0,a.g)*.9+smoothstep(.16,.0,b.g)*.6; float m=pow(1.-r,1.4);
    vec3 sun=sunAt(vC+uSun*vG.y*.8,uSun); oC=vec4(sun*uCol*(.12+f)*m*vG.z*.34+uCol*(vG.x*.5+uAmb[2]*.05*vG.z)*m*m,0.); return; }
  vec3 N=normalize(vN), rd=normalize(vO-vCam), V=toW(-rd);
  vec3 sun=sunAt(vC+uSun*vG.y*.8,uSun); float sl=dot(sun,vec3(.33))/max(dot(uSunCol,vec3(.33)),1e-3); vec3 sc=mix(uSunCol,vec3(dot(uSunCol,vec3(.33))),.35)*mix(.12,1.,sl);
  float e=min(vE,1.), fw=fwidth(vE)+1e-5;
  // 中へ入った光を追う
  // 面をほんの少しふくらませる（1つの面の中にも明るさの移りかわりが出る）
  vec3 d=refract(rd,normalize(N+vO*.09),1./uIor), p=vO, acc=vec3(0.); float L=.22, w=1., lamp=0.;
  int nb=dot(fwidth(vO),vec3(1.))>.045?3:4; // 小さく映る時は1回少なく
  for(int k=0;k<nb;k++){
    float t=1e5; vec3 n=N;
    for(int i=0;i<uNP;i++){ float dn=dot(uP[i].xyz,d); if(dn>1e-4){ float s=(uP[i].w-dot(uP[i].xyz,p))/dn; if(s<t){ t=s; n=uP[i].xyz; } } }
    t=max(t,0.); vec3 lp=p+d*clamp(-dot(p,d),0.,t); lamp+=w*exp(-dot(lp,lp)*38.-L*.35); // 中の灯（触れる時に光る）が面に何度も映る
    p+=d*t; L+=t; float c=dot(d,n), s2=max(1.-c*c,0.); vec3 ab=exp(-uSig*L);
    float k2=1.-uIor*uIor*s2;
    if(k2>0.){
      float ct=sqrt(k2), f0=(uIor-1.)/(uIor+1.); f0*=f0; float F=f0+(1.-f0)*pow(1.-ct,5.);
      vec3 o=toW(uIor*d-(uIor*c-ct)*n);
      float ir=uIor*(1.-uDisp), ib=uIor*(1.+uDisp), kr=1.-ir*ir*s2, kb=1.-ib*ib*s2;
      vec3 g=vec3(spark(toW(ir*d-(ir*c-sqrt(max(kr,0.)))*n)),spark(o),kb>0.?spark(toW(ib*d-(ib*c-sqrt(max(kb,0.)))*n)):0.);
      acc+=w*(1.-F)*(ab*room(o,V)+sqrt(ab)*g*sc*.6); w*=F;
    }
    d=normalize(reflect(d,n)+p*.05); if(w<.03) break;
  }
  acc+=w*exp(-uSig*L)*room(toW(d),V)*.8;
  // 中身の色：かげの側でも濁らないように、うっすら光を含ませる
  vec3 body=uCol*(ambient(toW(N))*uLift+sc*uLift*.12);
  vec3 col=acc+body;
  // 表面のつや
  vec3 Nw=toW(N), R=reflect(-V,Nw); float nv=sat(dot(Nw,V)), f0=(uIor-1.)/(uIor+1.); f0*=f0; float F=f0+(1.-f0)*pow(1.-nv,5.);
  float rs=max(dot(R,uSun),0.); F*=.6;
  vec3 tint=mix(vec3(1.),uCol*1.5+.1,.45);
  col=col*(1.-F*.7)+F*(room(R,V)*tint*.8+sc*(pow(rs,900.)*40.+pow(rs,80.)*1.6));
  // 稜線：ごく細い面取りが光を拾う
  float bw=.0032, line=(1.-smoothstep(bw-fw*.4,bw+fw*.9,e))*min(1.,bw*2./fw);
  vec3 Nb=normalize(toW(N+vT*.55)), Rb=reflect(-V,Nb); float rb=max(dot(Rb,uSun),0.);
  col+=line*(uCol*.22*room(Rb,V)+envAt(Rb,.2)*.07+sc*pow(rb,24.)*.8);
  // さわれる時・飛び出した時の、内側からの明るさ
  float gl=vG.x; vec3 hot=uCol*uCol*1.3; col=col*(1.+gl*.55)+gl*(hot*(.16+2.1*lamp)+uCol*lamp*lamp*.9);
  oC=vec4(fogged(min(col,vec3(24.)),vW),1.);
}`;

export function createGems(ctx, { max = 64 } = {}) {
  const group = new THREE.Group(), list = [], parts = []; group.name = 'gems';
  const attr = (g, name, arr, n) => { const a = new THREE.InstancedBufferAttribute(arr, n); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(name, a); return a; };
  KINDS.forEach((k, i) => {
    const s = shape(i), g = new THREE.InstancedBufferGeometry(), quad = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]];
    g.setAttribute('position', new THREE.Float32BufferAttribute([...s.pos, ...quad.flatMap(([x, y]) => [x, y, 0])], 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute([...s.nrm, ...quad.flatMap(() => [0, 1, 0])], 3));
    g.setAttribute('aT', new THREE.Float32BufferAttribute([...s.tan, ...quad.flatMap(() => [0, 0, 0])], 3));
    g.setAttribute('aE', new THREE.Float32BufferAttribute([...s.e, ...quad.map(() => -1)], 1));
    const A = { iPos: attr(g, 'iPos', new Float32Array(max * 4), 4), iRot: attr(g, 'iRot', new Float32Array(max * 4), 4), iGl: attr(g, 'iGl', new Float32Array(max * 4), 4), iCa: attr(g, 'iCa', new Float32Array(max * 4), 4) };
    g.instanceCount = 0;
    const P = Array.from({ length: MAXP }, (_, j) => new THREE.Vector4(...(s.P[j] || [0, 1, 0, 9])));
    const m = mat({ vs: VS, fs: FS, uniforms: { uP: { value: P }, uNP: { value: s.P.length }, uIor: { value: k.ior }, uDisp: { value: k.disp ?? 0.018 }, uLift: { value: k.lift ?? 0.13 }, uSig: { value: new THREE.Vector3(...k.tr.map((v) => -Math.log(Math.min(0.97, Math.max(v, 0.01))) * k.dens)) }, uCol: { value: new THREE.Vector3(...k.color) } } });
    // 宝石は不透明、地面の光は足し算（1つの描画で両方）
    m.blending = THREE.CustomBlending; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.OneMinusSrcAlphaFactor;
    const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 6; mesh.visible = false; mesh.name = 'gem_' + k.name; mesh.userData.sem = { instances: 'gem_' + k.name }; group.add(mesh); parts.push({ mesh, A, n: 0, tris: s.pos.length / 9 + 2, dim: s.box });
  });
  // 影は全種類まとめて1回で描く（本番のカメラには映らない層に置く）
  const sg = new THREE.InstancedBufferGeometry(), sp = [], si = []; { const n = 10; sp.push(0, 0.5, 0, 0, -0.5, 0); for (let i = 0; i < n; i++) { const a = (i / n) * 2 * Math.PI; sp.push(cos(a) * 0.5, 0.16, sin(a) * 0.5); } for (let i = 0; i < n; i++) { const a = 2 + i, b = 2 + ((i + 1) % n); si.push(0, b, a, 1, a, b); } }
  sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); sg.setIndex(si);
  const S = { iPos: attr(sg, 'iPos', new Float32Array(max * 4), 4), iRot: attr(sg, 'iRot', new Float32Array(max * 4), 4), iDim: attr(sg, 'iDim', new Float32Array(max * 3), 3) }; sg.instanceCount = 0;
  const shMat = depthMat('in vec4 iPos,iRot; in vec3 iDim; vec3 qrot(vec4 q, vec3 v){ return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v); } void main(){ gl_Position=projectionMatrix*viewMatrix*vec4(iPos.xyz+qrot(iRot,position*iDim)*iPos.w*.94,1.); }', {}, THREE.DoubleSide);
  const shMesh = new THREE.Mesh(sg, shMat); shMesh.frustumCulled = false; shMesh.layers.set(1); shMesh.name = 'gem_shadow'; group.add(shMesh); ctx.pipe.cast(shMesh, shMat);
  const nn = new THREE.Vector3();
  let nextId = 0;
  const api = {
    group,
    add(kind, size = 0.2) { if (list.length >= max) return null; const g = { id: nextId++, kind, size, x: 0, y: 0, z: 0, qx: 0, qy: 0, qz: 0, qw: 1, scale: 1, glow: 0, visible: true, row: allocRows(1) }; list.push(g); return g; },
    remove(g) { const i = list.indexOf(g); if (i < 0) return; list.splice(i, 1); if (g.row >= 0) releaseRows(g.row, 1); g.row = -1; },
    clear() { while (list.length) api.remove(list[list.length - 1]); },
    get count() { return list.length; },
    update() {
      const sun = ctx.U.uSun.value; for (const p of parts) p.n = 0; let ns = 0;
      for (const g of list) {
        const s = g.size * g.scale, on = g.visible && s > 1e-4, o = g.row * 16;
        if (!on) { if (g.row >= 0) xfData[o + 14] = 0; continue; }
        const p = parts[g.kind], i = p.n++ * 4, { iPos, iRot, iGl, iCa } = p.A;
        iPos.array.set([g.x, g.y, g.z, s], i); iRot.array.set([g.qx, g.qy, g.qz, g.qw], i);
        // 地面：接触の影と、色の光の落ちる所
        const h0 = ctx.ground.h(g.x, g.z), hg = Math.max(0, g.y - h0), k = Math.min(hg, 1.2) / Math.max(sun.y, 0.25), cx = g.x - sun.x * k, cz = g.z - sun.z * k;
        ctx.ground.n(cx, cz, nn); const ny = Math.max(nn.y ?? 1, 0.3), hl = Math.hypot(sun.x, sun.z) || 1;
        iGl.array.set([g.glow, (nn.x || 0) / ny, (nn.z || 0) / ny, sun.x / hl], i);
        iCa.array.set([cx, ctx.ground.h(cx, cz), cz, Math.max(0, 1 - hg / (s * 5 + 0.2))], i);
        if (g.row >= 0) xfData.set([g.x, g.y, g.z, 1, g.qx, g.qy, g.qz, g.qw, 0, 0, 0, 0, Math.max(0, hg - s * 0.32), s * 0.42, 0.85, 0], o);
        S.iPos.array.set([g.x, g.y, g.z, s], ns * 4); S.iRot.array.set([g.qx, g.qy, g.qz, g.qw], ns * 4); const b = p.dim; S.iDim.array.set([b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z], ns * 3); ns++;
      }
      for (const p of parts) { p.mesh.geometry.instanceCount = p.n; p.mesh.visible = p.n > 0; if (p.n) for (const a of Object.values(p.A)) { a.clearUpdateRanges(); a.addUpdateRange(0, p.n * 4); a.needsUpdate = true; } }
      sg.instanceCount = ns; shMesh.visible = ns > 0; if (ns) for (const a of Object.values(S)) a.needsUpdate = true;
    },
    semantics: () => list.filter((g) => g.visible).map((g) => { const r = g.size * g.scale * 0.5; return { id: 'gem_' + g.id, type: 'gem_' + KINDS[g.kind].name, position: [g.x, g.y, g.z], bounds: [[g.x - r, g.y - r, g.z - r], [g.x + r, g.y + r, g.z + r]], movable: true, interact: 'tap', collision: 'solid' }; }),
    stats: () => ({ kinds: KINDS.map((k, i) => ({ name: k.name, faces: shape(i).P.length, tris: parts[i].tris })), tris: parts.reduce((a, p) => a + p.n * p.tris, 0) + sg.instanceCount * si.length / 3, calls: parts.filter((p) => p.n).length + (sg.instanceCount ? 1 : 0) }),
    dispose() { api.clear(); ctx.pipe.uncast(shMesh); sg.dispose(); shMat.dispose(); for (const p of parts) { p.mesh.geometry.dispose(); p.mesh.material.dispose(); } group.removeFromParent(); },
  };
  return api;
}
export const shapeInfo = (kind) => { const s = shape(kind), r = (v) => v.toArray().map((x) => +x.toFixed(3)); return { planes: CUTS[KINDS[kind].cut]().length, tris: s.pos.length / 9, verts: s.verts.length, min: r(s.box.min), max: r(s.box.max), vol: +s.vol.toFixed(3) }; };
