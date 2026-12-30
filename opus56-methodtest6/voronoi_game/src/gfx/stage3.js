// 段階3「ひかりのほらあな」：天窓から朝の光が落ちる、うす紫の石の明るいほらあな
// 壁と天井は、面取りした大岩を積んだ距離の場（SDF）を1枚の網目に写した物。照り返しは頂点に焼きこむ
import * as THREE from 'three';
import { U, mat, depthMat } from './shared.js';
import { oklch, mul, withColors } from './color.js';
import { staticRockMaterial, crystalGeometry, instanced } from './minerals.js';
import { makeGround } from '../core/ground.js';
import { makeRock } from '../core/rockshape.js';
import { rng, fbm, vnoise, smooth, clamp, mix } from '../core/rng.js';

const GEODE = [-1.7, -2.2]; // 大きな晶洞。門が見えるよう、まん中より少し左
const SUN = (() => { const s = [-0.075, 0.9, -0.46], // 窓（地面＋3.3m）の色の光が、門の手前の道の上に落ちる傾き
    l = Math.hypot(...s); return s.map((v) => v / l); })();
const BEAM = [GEODE[0], GEODE[1], 3.15, 0.85];
const HOLE = 3.55, TOP = 10.7; // 天窓の半径と、天井の外側の高さ
const TX = SUN[0] / SUN[1], TZ = SUN[2] / SUN[1];
const axis = (y) => [BEAM[0] + (SUN[0] / SUN[1]) * y, BEAM[1] + (SUN[2] / SUN[1]) * y]; // 光の柱の中心線
const dot3 = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const norm = (a) => { const l = Math.sqrt(a[0] * a[0] + a[1] * a[1] + a[2] * a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const smax = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * k * 0.25; };
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };

const PATH = [[0, 6.4], [-0.5, 4.4], [0.2, 2.2], [1.25, 0], [1.6, -2.4], [1.25, -4.8], [0.45, -6.9], [0, -8.4]];
const ROCKS = [
  { x: -4.6, z: -6.0, size: 'L', egg: true }, { x: -5.2, z: -2.7, size: 'M', egg: true }, { x: -4.9, z: 0.6, size: 'M', egg: true }, { x: -3.3, z: 3.0, size: 'S', egg: false }, // 奥の左から手前へつながる列
  { x: 5.3, z: -0.7, size: 'M', egg: true }, { x: 4.5, z: 2.3, size: 'S', egg: false },
  { x: 4.5, z: -6.1, size: 'L', egg: false }, { x: 5.9, z: -3.5, size: 'S', egg: false }, { x: 2.6, z: 5.2, size: 'S', egg: false }, { x: -2.9, z: 5.9, size: 'S', egg: false },
  { x: GEODE[0], z: GEODE[1], size: 'G', egg: false },
];
const RAD = { S: 0.34, M: 0.6, L: 0.95, G: 2.0 };

// ---- 床。左右と奥が高く、中央と手前へゆるく下る
const corridor = (x, z) => 1 - smooth(3.3, 5.6, Math.abs(x)); // 出入り口の通り道
function floorH(x, z) {
  const r = Math.hypot(x, z), door = Math.abs(z) > 6 ? corridor(x, z) : 0;
  return 0.0068 * x * x + 0.03 * (8 - Math.max(z, -9.5)) + 0.2 * Math.exp(-((x + 4.9) ** 2 + (z + 7) ** 2) / 5) - 0.2 * Math.exp(-(((x + 0.6) ** 2 + (z - 1.5) ** 2)) / 26)
    + 1.5 * smooth(9.6, 13.2, r) * (1 - door) + 0.07 * fbm(x * 0.35, 3.1, z * 0.35, 3, 41) * smooth(0, 3, r);
}

// 大岩ごとの色のちがい（うす紫を中心に、ばら・乳白・青みへ少しずつ）
const TINT = [[1, 0.98, 1.03], [1.07, 0.99, 1.02], [1.15, 1.08, 0.97], [0.84, 0.97, 1.08], [0.97, 0.92, 1.05], [1.12, 1.08, 1.02], [1.02, 1.03, 0.98]];
// ---- ほらあなの形
function cave() {
  const r = rng(303), B = [];
  // 面取りした大岩：凸の多面体。向きの違う面を13枚
  const boulder = (c, rad, sc, tilt = 0) => {
    const P = [];
    for (let i = 0; i < 11; i++) { let best, bd = -2; for (let k = 0; k < 7; k++) { const d = r.dir(); let m = 1; for (const q of P) m = Math.min(m, 1 - dot3(d, q)); if (m > bd) { bd = m; best = d; } } P.push([...best, r.range(0.74, 1)]); }
    // 引きのばした形の中の面を、世界の向きの面に直しておく
    for (const p of P) { const n = [p[0] / sc[0], p[1] / sc[1], p[2] / sc[2]], l = Math.hypot(...n), a = n[0] / l, b = n[1] / l; p[3] = (p[3] * rad) / l; p[0] = a * Math.cos(tilt) - b * Math.sin(tilt); p[1] = a * Math.sin(tilt) + b * Math.cos(tilt); p[2] = n[2] / l; }
    B.push({ c, P, Q: new Float64Array(P.flat()), r: rad * Math.max(...sc) * 1.25, t: TINT[r.int(TINT.length)].map((v) => v * r.range(0.9, 1.08)) });
  };
  const plan = (a) => 11.7 + 0.6 * Math.sin(2 * a + 0.7) + 0.45 * Math.sin(3 * a + 2.1);
  const PT = new Float32Array(514); for (let i = 0; i < 514; i++) PT[i] = plan((i / 512) * 6.283185); // 平面の形は表で引く
  const DOORS = [{ z: -1, w: 3.3, h: 5.5 }, { z: 1, w: 2.5, h: 4.5 }]; // 奥（門の側）と、入ってきた側
  const doorD = (x, y, z, d) => { if (z * d.z < 6) return 9; const X = Math.abs(x) / d.w, Y = Math.max(y, 0) / d.h; if (X > 3.5 || Y > 3) return 9; return (Math.pow(X * X * Math.sqrt(X) + Y * Y * Math.sqrt(Y), 0.4) - 1) * d.w; }; // 負なら開口の中
  const holeD = (x, y, z) => { const a = x - BEAM[0] - TX * y, b = z - BEAM[1] - TZ * y; return Math.sqrt(a * a + b * b) - HOLE; };
  const dome = (x, y, z) => { let u = Math.atan2(z, x) * 81.4873; if (u < 0) u += 512; const i = u | 0, q = Math.sqrt(x * x + z * z) / (PT[i] + (PT[i + 1] - PT[i]) * (u - i)), v = y > 0 ? y / 9.1 : 0; return (1 - Math.cbrt(q * q * q + v * v * v)) * 10; };
  // 壁と天井に大岩を積む（らせん状に散らし、開口はよける）
  const N = 128;
  for (let i = 0; i < N; i++) {
    const v = (i + 0.5) / N, el = Math.asin(Math.min(1, v * 1.02)), a = i * 2.39996 + r.range(-0.25, 0.25), rad = r.range(1.0, 2.5) * (r() < 0.25 ? 1.25 : 1);
    const R = plan(a), q = Math.pow(Math.pow(Math.cos(el) / R, 3) + Math.pow(Math.sin(el) / 9.1, 3), -1 / 3), k = q + rad * r.range(0.15, 0.62);
    const c = [Math.cos(a) * Math.cos(el) * k, Math.sin(el) * k, Math.sin(a) * Math.cos(el) * k];
    if (holeD(...c) < rad * 1.25 || DOORS.some((d) => doorD(...c, d) < rad * 0.75)) continue;
    boulder(c, rad, [r.range(0.9, 1.35), r.range(0.65, 1.0), r.range(0.9, 1.35)], r.range(-0.35, 0.35));
  }
  // 天窓の縁：重なり合う岩の輪
  for (let j = 0; j < 2; j++) for (let i = 0; i < 9; i++) { const a = (i + j * 0.5 + r.range(-0.2, 0.2)) / 9 * 6.2832, rad = r.range(0.9, 1.5), y = 8.5 + j * 1.15 + r.range(-0.3, 0.3), o = axis(y), k = HOLE + rad * r.range(0.72, 1.05); boulder([o[0] + Math.cos(a) * k, y, o[1] + Math.sin(a) * k], rad, [1.25, 0.7, 1.25], r.range(-0.3, 0.3)); }
  // 開口の縁：左右の柱石と、上に渡した石
  for (const d of DOORS) for (let i = 0; i < 9; i++) { const a = (i / 8) * 3.1416, rad = r.range(0.85, 1.35), k = rad * r.range(0.78, 1.0); boulder([Math.cos(a) * (d.w + k), Math.max(0.3, Math.sin(a) * (d.h + k * 0.8)), d.z * r.range(10.7, 11.7)], rad, [1.05, 0.95, 1.2], r.range(-0.3, 0.3)); }
  // 距離の場。正＝空気
  const eval_ = (x, y, z, list, fine) => {
    let f = dome(x, y, z);
    if (y > 4) f = smax(f, 1.0 - holeD(x, y, z), 0.5);
    for (const d of DOORS) { const q = doorD(x, y, z, d); if (q < 6) f = smax(f, -(q - 0.8), 0.5); }
    for (const b of list) {
      const X = x - b.c[0], Y = y - b.c[1], Z = z - b.c[2], Q = b.Q; let m = -99;
      for (let i = 0; i < 44; i += 4) { const q = Q[i] * X + Q[i + 1] * Y + Q[i + 2] * Z - Q[i + 3], h = 0.1 - Math.abs(m - q); if (q > m) m = q; if (h > 0) m += h * h * 2.5; if (m > f + 0.07) break; }
      if (m < f + 0.07) f = smin(f, m, 0.07);
    }
    if (y > 8) f = smax(f, y - TOP - 0.7 * vnoise(x * 0.5, 1, z * 0.5, 8), 0.4);
    if (fine) f += 0.24 * vnoise(x * 0.4, y * 0.55, z * 0.4, 3) + 0.07 * vnoise(x * 1.25, y * 1.7, z * 1.25, 5);
    return f;
  };
  // 1m の区画ごとに、近くの大岩だけを覚えておく
  const cells = new Map(), listAt = (i, j, k) => { const key = (i + 40) * 10000 + (j + 40) * 100 + k + 40; let l = cells.get(key); if (!l) { l = B.filter((b) => Math.hypot(b.c[0] - i - 0.5, b.c[1] - j - 0.5, b.c[2] - k - 0.5) < b.r + 1.0); cells.set(key, l); } return l; };
  const farList = (x, y, z) => B.filter((b) => { const a = b.c[0] - x, c = b.c[1] - y, d = b.c[2] - z, m = b.r + 1.7; return a * a + c * c + d * d < m * m; });
  const F = (x, y, z) => eval_(x, y, z, listAt(Math.floor(x), Math.floor(y), Math.floor(z)), true);
  const grad = (x, y, z, e = 0.09) => norm([F(x + e, y, z) - F(x - e, y, z), F(x, y + e, z) - F(x, y - e, z), F(x, y, z + e) - F(x, y, z - e)]);
  const tintAt = (x, y, z) => { let m = 0.35, t = TINT[0]; for (const b of listAt(Math.floor(x), Math.floor(y), Math.floor(z))) { let q = -99; for (const p of b.P) q = Math.max(q, p[0] * (x - b.c[0]) + p[1] * (y - b.c[1]) + p[2] * (z - b.c[2]) - p[3]); if (q < m) { m = q; t = b.t; } } return t; };
  return { F, grad, tintAt, eval_, farList, holeD, doorD, DOORS, B };
}
// 距離の場から網目へ（Surface Nets：格子の升ごとに点を1つ置き、四角でつなぐ）
function netMesh(C, ground) {
  const S = 0.25, K = 4, nx = 128, ny = 48, nz = 128, ox = -16, oy = -0.75, oz = -16, mx = nx + 1, my = ny + 1, V = new Float32Array(mx * my * (nz + 1));
  const at = (i, j, k) => (k * my + j) * mx + i;
  for (let c = 0; c < nz; c += K) for (let b = 0; b < ny; b += K) for (let a = 0; a < nx; a += K) {
    const X = ox + (a + 2) * S, Y = oy + (b + 2) * S, Z = oz + (c + 2) * S, f = C.eval_(X, Y, Z, C.farList(X, Y, Z), true), skip = Math.abs(f) > 1.35;
    for (let k = c; k < c + K + (c + K === nz ? 1 : 0); k++) for (let j = b; j < b + K + (b + K === ny ? 1 : 0); j++) for (let i = a; i < a + K + (a + K === nx ? 1 : 0); i++) V[at(i, j, k)] = skip ? f : C.F(ox + i * S, oy + j * S, oz + k * S);
  }
  const id = new Int32Array(V.length).fill(-1), P = [], I = [], o = [0, 1, mx, mx + 1, mx * my, mx * my + 1, mx * my + mx, mx * my + mx + 1];
  const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    const g = at(i, j, k); let s = 0; for (let e = 0; e < 8; e++) if (V[g + o[e]] > 0) s++;
    if (!s || s === 8) continue;
    let x = 0, y = 0, z = 0, n = 0;
    for (const [p, q] of E) { const u = V[g + o[p]], v = V[g + o[q]]; if (u > 0 === v > 0) continue; const t = u / (u - v); x += (p & 1) + ((q & 1) - (p & 1)) * t; y += ((p >> 1) & 1) + (((q >> 1) & 1) - ((p >> 1) & 1)) * t; z += (p >> 2) + ((q >> 2) - (p >> 2)) * t; n++; }
    const X = ox + (i + x / n) * S, Y = oy + (j + y / n) * S, Z = oz + (k + z / n) * S;
    if (Y < ground.h(X, Z) - 0.4 || (Y > TOP - 0.7 && C.holeD(X, Y, Z) > 2.6)) continue; // 床の下と、天井の外側は捨てる
    id[g] = P.length / 3; P.push(X, Y, Z);
  }
  const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) I.push(a, c, b, a, d, c); else I.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz; k++) for (let j = 1; j < ny; j++) for (let i = 1; i < nx; i++) {
    const g = at(i, j, k), a = V[g] > 0;
    if (a !== V[g + 1] > 0) quad(id[g - mx - mx * my], id[g - mx * my], id[g], id[g - mx], a === true);
    if (a !== V[g + mx] > 0) quad(id[g - 1 - mx * my], id[g - mx * my], id[g], id[g - 1], a === false);
    if (a !== V[g + mx * my] > 0) quad(id[g - 1 - mx], id[g - mx], id[g], id[g - 1], a === true);
  }
  return { P, I };
}

const VIO = 300, ROS = 346, MIL = 320, AQU = 225;
const crystalColor = (r, hue) => (hue === MIL ? oklch(r.range(0.84, 0.93), r.range(0.02, 0.045), r.range(290, 380)) : hue === AQU ? oklch(r.range(0.76, 0.88), r.range(0.05, 0.085), hue + r.range(-14, 14)) : oklch(r.range(0.66, 0.84), r.range(0.075, 0.115), hue + r.range(-13, 13)));
const TIP = 0.26; // 水晶のとがった先の割合

// 目ざめの波：広がる輪が通ると、水晶の色が石と砂に映り、そのあとも少し残る
const WAVE = withColors(/* glsl */ `uniform vec4 uWake;
vec3 wave(vec3 p, vec3 g){ float d=distance(p,uWake.xyz), on=step(.01,uWake.w), k=smoothstep(uWake.w,uWake.w-4.,d)*on, f=exp(-abs(uWake.w-1.4-d)*.62)*on; float a=d*.55+p.y*.45; vec3 c=mix(mix({oklch(.82,.11,205)},{oklch(.74,.14,300)},.5+.5*sin(a)),{oklch(.82,.12,345)},smoothstep(.2,1.,sin(a*.63+1.))); return g*(uGl+k*1.9+f*3.)+c*f*.95; }
`);
// ほらあなの水晶。中を通る光・内側のくもりと割れ面・柱面の成長線・明るい稜線
const CRY_VS = /* glsl */ `in vec3 iPos,iDir,iCol; in vec4 iS; out vec3 vW,vN,vL,vCol; out float vG; uniform vec4 uWake; // iS = のび, 太さ, 長さ, ひねり
void main(){ vec3 y=iDir, x=normalize(cross(abs(y.y)<.9?vec3(0.,1.,0.):vec3(1.,0.,0.),y)), z=cross(x,y); float s=sin(iS.w),k=cos(iS.w); vec3 X=x*k+z*s, Z=z*k-x*s;
  float d=distance(iPos,uWake.xyz), on=step(.01,uWake.w), wk=smoothstep(0.,2.5,uWake.w-d)*on, pul=exp(-abs(uWake.w-1.2-d)*1.1)*on, g=mix(.55,1.,iS.x)*(1.+pul*.1);
  vW=iPos+((X*position.x+Z*position.z)*iS.y+y*position.y*iS.z)*g; vL=position; vCol=iCol; vG=wk*.16+pul*1.1; vN=normalize(X*normal.x*iS.z+Z*normal.z*iS.z+y*normal.y*iS.y); gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }`;
const CRY_FS = /* glsl */ `
in vec3 vW,vN,vL; in vec3 vCol; in float vG; uniform vec3 uK;
void main(){
  vec3 v=vW-cameraPosition; float dist=length(v); vec3 V=-v/dist, N=normalize(vN); float h=sat(vL.y), k=sat((h-${(1 - TIP).toFixed(3)})/${TIP.toFixed(3)});
  vec2 c=vL.xz-vec2(.12,.06)*k; float an=atan(c.y,c.x)/1.0471976, fe=abs(fract(an+.5)-.5), near=1.-smoothstep(5.,14.,dist);
  vec4 a=nz(vec3(an*.21,h*2.6,vCol.r*3.)); float ln=a.a*(1.-smoothstep(0.,.05,k)); N=bump(N,a.xyz*vec3(.25,1.,.25),.16*near*(1.-step(.01,k)*.7)); // 柱面をよこぎる細い成長線
  float ed=max(1.-smoothstep(.0,.05+.03*a.a,fe),(1.-smoothstep(0.,.012,abs(h-${(1 - TIP).toFixed(3)})))*.8)*(1.-k*k*.5); // 稜線
  vec3 T=refract(-V,N,.66), q=vW+T*.16; vec4 b=nz(q*.9+vCol*2.), ce=texture(tCell,q*.62+b.xyz*.05); // 中へもぐった所のくもりと割れ面
  float ins=smoothstep(.02,.34,ce.g); vec3 fv=(vec3(ce.b,ce.a,1.-ce.b)*2.-1.)*ins; float nv=sat(dot(N,V));
  vec3 deep=vCol*mix(vec3(1.),vCol,.75)*1.25, pale=mix(vec3(dot(vCol,vec3(.33))),vec3(1.),.45), base=mix(pale,mix(vCol,deep,nv*.8),smoothstep(-.1,.62,h+b.a*.22));
  float veil=smoothstep(.05,.55,b.a+.35*(1.-h)-.1); base=mix(base,pale*mix(vec3(1.),vCol,.4),veil*.55);
  vec3 L=normalize(uK-vW), sun=sunAt(vW,N); vec3 thr=envAt(normalize(T+fv*.35+vec3(0.,.22,0.)),.3), bk=ambient(-N);
  vec3 col=base*(thr*.62+ambient(N)*.3+bk*.34+sun*(.3*sat(dot(N,uSun)*.5+.5)+.35*pow(sat(dot(-V,uSun)*.5+.5),4.)));
  col*=mix(.72,1.06,smoothstep(0.,.5,h))*(1.+.3*(ce.b-.5)*ins*(1.-veil));
  float F=.045+.955*pow(1.-nv,5.); vec3 R=reflect(-V,N); col+=envAt(R,.06)*F*1.1;
  col+=(uAmb[2]*2.2+vec3(.4))*pow(sat(dot(N,normalize(L+V))),70.)*.9+sun*pow(sat(dot(N,normalize(uSun+V))),110.)*2.2; // 天窓とおひさまの照り
  col+=uAmb[2]*2.*pow(sat(dot(normalize(N+fv*.5),normalize(L+V))),36.)*.55*near*(1.-veil)*ins*mix(vec3(1.),vCol,.5); // 内側の割れ面のきらめき
  col+=mix(vCol,vec3(1.),.45)*ambient(N)*ed*(.22+.2*a.a);
  for(int i=0;i<4;i++){ vec3 l=uPt[i].xyz-vW; float d=dot(l,l); l*=inversesqrt(d); col+=uPtC[i]/(d+uPt[i].w)*base*(sat(dot(N,l)*.5+.5)*.22+pow(sat(dot(N,normalize(l+V))),80.)*1.2); }
  vec3 gc=deep/max(max(deep.r,max(deep.g,deep.b)),.01); float gl=min(vG*2.4,vG*.9+.3)*(1.+.22*sin(uTime*1.1+vCol.r*37.+vCol.b*21.)*step(vG,.3)); col+=gc*gl*(.35+1.15*(1.-abs(h*2.-.9))*(.6+.4*nv)+ed*.35);
  oC=vec4(fogged(col,vW),1.);
}`;

export function createStage(ctx) {
  const group = new THREE.Group(), trash = [], items = [], r = rng(777);
  const ground = makeGround(floorH, 15.5, 124), C = cave();
  const keep = (o) => { trash.push(o); return o; };
  const v3a = (c) => new THREE.Vector3(...c);
  // ---- 光
  const amb = [oklch(0.8, 0.035, 270), oklch(0.8, 0.03, 65), oklch(0.88, 0.035, 250), oklch(0.82, 0.032, 295), oklch(0.82, 0.035, 230), oklch(0.79, 0.025, 340)].map((c) => mul(c, 0.9));
  const light = {
    sun: SUN, sunCol: mul(oklch(0.95, 0.055, 82), 6.2), amb, fogCol: oklch(0.86, 0.03, 300), fogSun: mul(oklch(0.93, 0.05, 80), 1.15), fog: [0.004, 0, 0.1, 0], ex: 0.86, beam: BEAM, half: 13, center: [0, 1, 0],
    pts: [],
  };

  // ---- 水晶の群れを置く所をさがす
  const clusters = [];
  const cast = (a, y, from = [0, 0]) => { const d = [Math.cos(a), Math.sin(a)]; let t = 3; for (let i = 0; i < 90; i++) { const f = C.F(from[0] + d[0] * t, y, from[1] + d[1] * t); if (f < 0.02 || t > 15) break; t += Math.max(0.03, f * 0.6); } return [from[0] + d[0] * t, y, from[1] + d[1] * t]; };
  const aoOf = (x, y, z, n) => { let o = 0; for (const [d, w] of [[0.18, 0.3], [0.5, 0.34], [1.1, 0.26], [2.2, 0.16]]) o += w * clamp((d - C.F(x + n[0] * d, y + n[1] * d, z + n[2] * d)) / d, 0, 1); return clamp(1 - o * 1.2, 0.3, 1); };
  const foot = (deg, size, hue, out = 0.55, tag = 'foot') => { const a = (deg * Math.PI) / 180, p = cast(a, 0.9 + size * 0.2); let x, z; for (let k = 0; k < 14; k++) { const o = out + k * 0.15; x = p[0] - Math.cos(a) * o; z = p[2] - Math.sin(a) * o; const h = ground.h(x, z); if ([0.35, 0.7, 1].every((q) => C.F(x, h + size * q, z) > size * 0.17 * (1.25 - q * 0.6))) break; } clusters.push({ p: [x, ground.h(x, z) + size * 0.05, z], n: norm([-Math.cos(a) * 0.4, 1, -Math.sin(a) * 0.4]), size, hue, tag }); };
  const wall = (deg, y, size, hue) => { let p, best = 9; // 岩の割れ目（へこんだ所）をえらんで生やす
    for (let k = 0; k < 16; k++) { const q = cast(((deg + r.range(-7, 7)) * Math.PI) / 180, y + r.range(-0.6, 0.6)), m = C.grad(...q), o = Math.abs(aoOf(...q, m) - 0.72) + (m[1] < -0.35 ? 1 : 0) + 0.6 * Math.max(0, 0.85 + (m[0] * q[0] + m[2] * q[2]) / Math.hypot(q[0], q[2])); if (o < best) { best = o; p = q; } }
    const n = norm(C.grad(...p, 0.5)); clusters.push({ p: [p[0] - n[0] * 0.05, p[1] - n[1] * 0.05, p[2] - n[2] * 0.05], n: norm([n[0], n[1] + 0.75, n[2]]), size, hue, tag: 'wall' }); };
  // 角度：0°＝右(+x)、-90°＝門(-z)。大きな3つが点の光を持つ（4つ目の点の光は門が使う）
  foot(-139, 3.5, VIO, 0.7, 'hero'); foot(-38, 3.0, ROS, 0.7, 'hero'); foot(171, 2.3, AQU, 0.6, 'hero'); foot(14, 2.5, VIO, 0.6);
  foot(-60, 2.4, AQU, 0.5); foot(-117, 1.8, ROS, 0.5); foot(-10, 1.3, AQU); foot(-160, 1.4, MIL); foot(146, 1.8, ROS); foot(40, 1.7, MIL); foot(122, 1.3, VIO); foot(62, 1.4, AQU);
  wall(-122, 4.3, 2.0, MIL); wall(-148, 5.2, 1.9, ROS); wall(-55, 4.6, 2.1, VIO); wall(-30, 5.4, 1.7, AQU); wall(-174, 4.2, 1.8, VIO); wall(4, 4.4, 1.7, MIL); wall(150, 4.6, 1.5, AQU); wall(30, 5.0, 1.7, VIO); wall(112, 5.8, 1.5, MIL); wall(66, 5.4, 1.5, ROS); wall(-103, 6.6, 1.7, VIO); wall(-76, 6.7, 1.5, ROS);
  // 1つの群れ：まん中に大きな結晶、まわりへ小さな結晶が放射状に開く（本物の晶洞の生え方）
  const cr = { pos: [], dir: [], col: [], s: [] };
  const put = (p, d, col, g, rad, len) => { cr.pos.push(...p); cr.dir.push(...d); cr.col.push(...col); cr.s.push(g, rad, len, r() * 6.283); };
  for (const c of clusters) {
    const W = c.tag === 'wall', n = c.n, tx = norm(cross(Math.abs(n[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], n)), tz = cross(tx, n), L = c.size; c.first = cr.s.length / 4;
    const add = (ang, tilt, len, rad, off) => {
      const u = [0, 1, 2].map((i) => tx[i] * Math.cos(ang) + tz[i] * Math.sin(ang)), d = norm([0, 1, 2].map((i) => n[i] * Math.cos(tilt) + u[i] * Math.sin(tilt)));
      const p = [0, 1, 2].map((i) => c.p[i] + u[i] * off + tx[i] * c.lie - d[i] * len * 0.08), hue = c.hue !== MIL && r() < 0.14 ? MIL : c.hue; if (W && C.F(...p) > L * 0.32) return; // 宙に浮く物は置かない
      put(p, d, crystalColor(r, hue), r.range(0.75, 1), rad, len);
    };
    // 岩の割れ目に沿って細長く生える。中心ほど長く、外ほど短く開く
    const el = W ? r.range(0.3, 0.6) : 0.25, wa = W ? 0.85 : 1, sp = (k) => r.range(-1, 1) * el * L * k;
    c.lie = 0; add(r() * 6, 0.07, L, L * r.range(0.13, 0.16), 0); add(r() * 6, r.range(0.14, 0.24), L * 0.78, L * r.range(0.1, 0.13), L * 0.12);
    const m = Math.round(5 + L * 1.5), q = W ? 12 : Math.round(6 + L * 2.1), s0 = r() * 6;
    for (let i = 0; i < m; i++) { c.lie = sp(0.42); add(s0 + (i / m) * 6.283 + r.range(-0.3, 0.3), r.range(0.2, 0.62) * wa, L * r.range(0.3, 0.68), L * r.range(0.05, 0.1), L * r.range(0.08, 0.18)); }
    for (let i = 0; i < q; i++) { c.lie = sp(0.6); add(s0 + (i / q) * 6.283 + r.range(-0.3, 0.3), r.range(0.4, 1.0) * wa, L * r.range(0.1, 0.27), L * r.range(0.026, 0.055), L * r.range(0.14, 0.27) * (W ? 0.8 : 1)); }
    c.tx = tx; c.el = el;
    c.count = cr.s.length / 4 - c.first; c.col = mul(c.hue === MIL ? oklch(0.86, 0.05, 330) : oklch(0.74, 0.13, c.hue), 1);
  }
  const heroes = clusters.filter((c) => c.tag === 'hero');
  light.pts = heroes.map((c) => ({ pos: [c.p[0] + c.n[0] * c.size * 0.5 - c.p[0] * 0.13, c.p[1] + c.size * 0.42, c.p[2] - c.p[2] * 0.13], col: mul(c.col, 2.6), w: 0.9 }));

  // ---- 照り返しの焼きこみ：光だまり・天窓・2つの開口・水晶の群れから届く光
  const K = axis(9), src = [
    { p: [BEAM[0], 0.2, BEAM[1]], n: [0, 1, 0], c: mul(oklch(0.9, 0.055, 75), 13), s: 5, w: 0.3 }, { p: [K[0], 9, K[1]], n: [0, -1, 0], c: mul(oklch(0.9, 0.05, 250), 15), s: 7, w: 0.25 },
    { p: [0, 2.6, -12], n: [0, 0, 1], c: mul(oklch(0.93, 0.075, 82), 12), s: 3.5, w: 0.35 }, { p: [0, 2.2, 12.5], n: [0, 0, -1], c: mul(oklch(0.92, 0.05, 75), 6), s: 3.5, w: 0.35 },
  ];
  const bake = (x, y, z, n, bo, gl, i) => {
    for (const s of src) { const d = [s.p[0] - x, s.p[1] - y, s.p[2] - z], q = d[0] * d[0] + d[1] * d[1] + d[2] * d[2], l = Math.sqrt(q) || 1, a = Math.max(0, -dot3(d, s.n) / l + 0.12), b = Math.max(0, (dot3(d, n) / l + s.w) / (1 + s.w)), k = (a * b) / (q + s.s); bo[i] += s.c[0] * k; bo[i + 1] += s.c[1] * k; bo[i + 2] += s.c[2] * k; }
    let shade = 1;
    for (const c of clusters) { const m = c.size * 0.3, d = [c.p[0] + c.n[0] * m - x, c.p[1] + c.n[1] * m - y, c.p[2] + c.n[2] * m - z], q = dot3(d, d); if (q > 30) continue; const b = Math.max(0, dot3(d, n) / Math.sqrt(q + 1e-6) * 0.6 + 0.4), k = (b * c.size * 0.34) / (q + 0.35 + c.size * 0.25); gl[i] += c.col[0] * k; gl[i + 1] += c.col[1] * k; gl[i + 2] += c.col[2] * k; const e = [c.p[0] - x, c.p[1] - y, c.p[2] - z]; shade *= 1 - 0.5 * Math.exp(-dot3(e, e) / (0.03 + (c.size * 0.3) ** 2)); }
    return shade;
  };

  // ---- 岩：大きな網目＋足もとの石＋小石を、1つの形にまとめる
  const net = netMesh(C, ground), nv = net.P.length / 3, P = net.P, Nn = [], A = [], Ti = [], I = net.I, stones = [];
  for (let i = 0; i < nv; i++) { const p = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], n = C.grad(...p); Nn.push(...n); A.push(aoOf(...p, n)); Ti.push(...C.tintAt(...p)); }
  const shapes = {}; const shape = (lv, k) => (shapes[lv + '_' + k] ||= makeRock(900 + lv * 50 + k, { level: lv, planes: lv > 1 ? 13 : 9, rough: 0.06, scale: [1, 0.78, 1] }));
  const near = (x, z, m) => ROCKS.some((q) => Math.hypot(q.x - x, q.z - z) < RAD[q.size] + m) || clusters.some((c) => c.tag !== 'wall' && Math.hypot(c.p[0] - x, c.p[2] - z) < c.size * 0.24);
  const line = []; for (let i = 0; i < PATH.length - 1; i++) { const a = PATH[Math.max(0, i - 1)], b = PATH[i], c = PATH[i + 1], d = PATH[Math.min(PATH.length - 1, i + 2)]; for (let k = 0; k < 12; k++) { const t = k / 12, f = (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t); line.push([f(0), f(1)]); } } line.push(PATH[PATH.length - 1]);
  const pathD = (x, z) => { let m = 9999, s = 0; for (let i = 0; i < line.length; i++) { const a = line[i][0] - x, b = line[i][1] - z, d = a * a + b * b; if (d < m) { m = d; s = i / (line.length - 1); } } return [Math.sqrt(m), s]; };
  const lump = (x, y, z, rad, lv, sq, base) => { // base を渡すと、地面からの高さで根もとを暗くする
    const s = shape(lv, r.int(6)), a = r() * 6.283, ca = Math.cos(a), sa = Math.sin(a), o = P.length / 3, ti = TINT[r.int(TINT.length)];
    for (let i = 0; i < s.pos.length; i += 3) {
      const px = s.pos[i] * rad, py = s.pos[i + 1] * rad * sq, pz = s.pos[i + 2] * rad, X = x + px * ca + pz * sa, Z = z - px * sa + pz * ca, Y = y + py, n = norm([s.nrm[i] * ca + s.nrm[i + 2] * sa, s.nrm[i + 1] / sq, -s.nrm[i] * sa + s.nrm[i + 2] * ca]);
      P.push(X, Y, Z); Nn.push(...n); Ti.push(...ti); A.push((lv > 1 ? aoOf(X, Y, Z, n) : 1) * (base ? mix(0.4, 1, smooth(-0.1, 0.75, (Y - ground.h(X, Z)) / rad + n[1] * 0.35)) : 1));
    }
    for (const q of s.idx) I.push(q + o);
  };
  const stone = (x, z, rad, lv, sink = 0.3) => { const sq = r.range(0.75, 1.1), y = ground.h(x, z) + rad * (0.78 * sq - sink * 1.1); lump(x, y, z, rad, lv, sq, true); stones.push({ x, y, z, r: rad, lv }); };
  for (const c of clusters) if (c.tag === 'wall') for (let i = 0; i < 3; i++) { const L = c.size, k = (i - 1) * L * r.range(0.24, 0.34), m = L * (i === 1 ? 0.33 : r.range(0.15, 0.24)), q = [0, 1, 2].map((j) => c.p[j] + c.tx[j] * k - c.n[j] * m * 0.72); lump(...q, m, 2, r.range(0.8, 1.1), false); } // 壁の群れの根もとの岩
  for (const c of clusters) if (c.tag !== 'wall') { stone(c.p[0], c.p[2], c.size * 0.34, 3, 1.02); for (let i = 0; i < 4; i++) { const a = r() * 6.283, q = c.size * r.range(0.3, 0.44); stone(c.p[0] + Math.cos(a) * q, c.p[2] + Math.sin(a) * q, c.size * r.range(0.07, 0.14), 2, 0.5); } } // 群れの根もとの石
  // 壁ぎわの石
  for (let i = 0, k = 0; i < 400 && k < 46; i++) { const a = r() * 6.283, p = cast(a, 0.7), q = r.range(0.1, 1.5), x = p[0] - Math.cos(a) * q, z = p[2] - Math.sin(a) * q, rad = r.range(0.16, 0.62) * (q > 0.9 ? 0.6 : 1); if (near(x, z, 0.5 + rad) || pathD(x, z)[0] < 1.2 + rad || (Math.abs(x) < 3.4 && Math.abs(z) > 7)) continue; stone(x, z, rad, rad > 0.48 ? 3 : 2); k++; }
  // 小石。かたまって散らばる
  for (let i = 0, k = 0; i < 1500 && k < 190; i++) { const a = r() * 6.283, q = Math.sqrt(r()) * 10.4, x = Math.cos(a) * q, z = Math.sin(a) * q; if (vnoise(x * 0.5, 2, z * 0.5, 21) + (q - 6) * 0.09 < r.range(-0.1, 0.6) || pathD(x, z)[0] < 0.75 || near(x, z, 0.12) || C.F(x, 0.6, z) < 0.1) continue; stone(x, z, 0.03 + 0.09 * r() ** 2.2, 1, 0.22); k++; }
  const tv = P.length / 3, bo = new Float32Array(tv * 3), gl = new Float32Array(tv * 3), aA = new Float32Array(tv);
  for (let i = 0; i < tv; i++) aA[i] = A[i] * bake(P[i * 3], P[i * 3 + 1], P[i * 3 + 2], [Nn[i * 3], Nn[i * 3 + 1], Nn[i * 3 + 2]], bo, gl, i * 3);
  const uGl = { value: 1 }, uWake = { value: new THREE.Vector4(0, 0, 0, 0) }, attr = (g, k, a, n) => g.setAttribute(k, new THREE.BufferAttribute(a instanceof Float32Array ? a : new Float32Array(a), n));
  const rg = keep(new THREE.BufferGeometry()), rm = keep(staticRockMaterial({ kind: 2, a: oklch(0.8, 0.03, 305), b: oklch(0.71, 0.038, 288), c: oklch(0.87, 0.026, 5) }, 1.35));
  attr(rg, 'position', P, 3); attr(rg, 'normal', Nn, 3); attr(rg, 'aBo', bo, 3); attr(rg, 'aGl', gl, 3); attr(rg, 'aTi', Ti, 3); rg.setIndex(new THREE.BufferAttribute(new Uint32Array(I), 1));
  // 岩の材質に「色のついた照り返し」を足す。元の材質の形が変わって足せないときは、明るさだけを aAO に混ぜる
  if (rm.fragmentShader.includes('in float vA;') && rm.fragmentShader.includes('oC=vec4(fogged(shade(s,') && rm.vertexShader.includes('vA=aAO;') && rm.vertexShader.includes('in float aAO;')) {
    rm.vertexShader = rm.vertexShader.replace('in float aAO;', 'in float aAO; in vec3 aBo,aGl,aTi; out vec3 vBo,vGl,vTi;').replace('vA=aAO;', 'vA=aAO; vBo=aBo; vGl=aGl; vTi=aTi;');
    rm.fragmentShader = rm.fragmentShader.replace('in float vA;', 'in float vA; in vec3 vBo,vGl,vTi; uniform float uGl; ' + WAVE).replace('vec3(.5,.46,.56)', 'vec3(.85,.82,.90)').replace('1.-pit*.35', '1.-pit*.12').replace('grain*.45', 'grain*.2').replace('mi*.5)', 'mi*.2)').replace('uKind<.5?.72:.5)', 'uKind<.5?.72:.62)').replace('d.xyz*.24', 'd.xyz*.5').replace('.12*d.a', '.26*d.a').replace('oC=vec4(fogged(shade(s,', 's.alb*=vTi; s.emit+=(vBo+wave(vW,vGl))*s.alb*mix(1.,vA,.75)+' + withColors('{oklch(.62,.1,288)}') + '*s.alb*(1.-vA)*.55; oC=vec4(fogged(shade(s,'); rm.uniforms.uGl = uGl; rm.uniforms.uWake = uWake;
  } else for (let i = 0; i < tv; i++) aA[i] *= 1 + (bo[i * 3 + 1] + gl[i * 3 + 1]) * 1.6;
  attr(rg, 'aAO', aA, 1);
  const rockMesh = new THREE.Mesh(rg, rm); rockMesh.frustumCulled = false; rockMesh.name = 'cave-rock'; rockMesh.userData.sem = { in: ['cave-wall', 'stone', 'pebbles'], pad: 1.6 }; group.add(rockMesh);

  // ---- 床：砂と小石。水晶の粉がきらめく
  const gm = ground.mesh(), gi = [], gv = gm.p.length / 3, gA = new Float32Array(gv), gb = new Float32Array(gv * 3), gg = new Float32Array(gv * 3);
  for (let i = 0; i < gm.i.length; i += 6) { const a = gm.i[i] * 3, x = gm.p[a], z = gm.p[a + 2]; if (Math.hypot(x, z) < 13.4 || Math.abs(x) < 5) for (let k = 0; k < 6; k++) gi.push(gm.i[i + k]); }
  for (let i = 0; i < gv; i++) {
    const x = gm.p[i * 3], y = gm.p[i * 3 + 1], z = gm.p[i * 3 + 2], n = [gm.n[i * 3], gm.n[i * 3 + 1], gm.n[i * 3 + 2]], d = Math.hypot(x, z); if (d > 14.5 && Math.abs(x) > 5) continue;
    let ao = aoOf(x, y, z, n); for (const s of stones) if (s.lv > 1 && Math.abs(s.x - x) < s.r * 2.4) { const q = Math.hypot(s.x - x, s.z - z) / s.r; if (q < 2.4) ao *= 1 - 0.5 * Math.exp(-q * q * 0.8); }
    gA[i] = ao * bake(x, y, z, n, gb, gg, i * 3);
    const out = smooth(10.6, 13, Math.abs(z)) * (1 - smooth(3, 5, Math.abs(x))); gb[i * 3] += out * 0.7; gb[i * 3 + 1] += out * 0.64; gb[i * 3 + 2] += out * 0.52; // 開口の外は朝の日なた
  }
  const fg = keep(new THREE.BufferGeometry()); attr(fg, 'position', gm.p, 3); attr(fg, 'normal', gm.n, 3); attr(fg, 'aAO', gA, 1); attr(fg, 'aBo', gb, 3); attr(fg, 'aGl', gg, 3); fg.setIndex(new THREE.BufferAttribute(new Uint32Array(gi), 1));
  const fm = keep(mat({
    uniforms: { uGl, uWake, uK: { value: new THREE.Vector3(K[0], 9, K[1]) } },
    vs: 'in float aAO; in vec3 aBo,aGl; out vec3 vW,vN,vBo,vGl; out float vA; void main(){ vW=position; vN=normal; vA=aAO; vBo=aBo; vGl=aGl; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }',
    fs: `in vec3 vW,vN,vBo,vGl; in float vA; uniform float uGl; uniform vec3 uK; ${WAVE}
    void main(){ vec3 V=cameraPosition-vW; float dist=length(V); V/=dist; vec3 gN=normalize(vN);
      vec4 a=nz(vW*.075), b=nz(vW*.41+.3), c=nz(vW*1.9), d=nz(vW*6.7); float far=smoothstep(3.,12.,dist);
      vec4 ce=texture(tCell,vW*1.55+b.xyz*.035); float gr=smoothstep(-.25,.45,b.a+a.a*.7); // 小石の多い所
      float r0=mix(.16,.36,ce.a), dome=1.-ce.r/r0, peb=smoothstep(0.,.3,dome)*step(mix(.95,.72,gr),ce.b);
      vec3 col=mix({oklch(.86,.03,62)},{oklch(.82,.03,325)},smoothstep(-.35,.4,a.a+b.a*.4)); col=mix(col,{oklch(.90,.022,80)},smoothstep(.0,.5,c.a+b.a*.5)*.5);
      col*=1.+.16*b.a+.08*c.a+(.17*d.a+.1*d.r)*(1.-far);
      vec3 pc=mix({oklch(.72,.045,295)},{oklch(.88,.028,20)},fract(ce.a*5.7)); pc=mix(pc,{oklch(.76,.05,340)},step(.7,fract(ce.b*9.1)));
      col=mix(col*(1.-.14*smoothstep(-.5,.1,dome)*step(mix(.95,.72,gr),ce.b)),pc*(1.+.25*c.a),peb*.8);
      vec3 g=b.xyz*.3+c.xyz*.24*(1.-peb)+d.xyz*.22*(1.-far)*(1.-peb*.8); vec3 N=bump(gN,g,.55);
      if(peb>.01){ float h=sqrt(max(dome,.0))*.03; vec3 px=dFdx(vW),py=dFdy(vW),r1=cross(py,gN),r2=cross(gN,px); float dt=dot(px,r1); vec3 sg=sign(dt)*(dFdx(h)*r1+dFdy(h)*r2); vec3 pn=normalize(abs(dt)*gN-sg); N=normalize(mix(N,pn,peb*(1.-far)*.8)); }
      Surf s; s.N=N; s.alb=col; s.rough=mix(.88,.5,peb); s.f0=.03; s.ao=vA*aoAt(vW)*mix(1.,.8,smoothstep(.2,-.5,c.a)); s.wrap=.05; s.trans=vec3(0.);
      s.emit=(vBo+wave(vW,vGl))*col*mix(1.,s.ao,.75);
      // 水晶の粉：1画素ほどの粒が、見る向きで順に光る
      float lod=exp2(floor(log2(560./max(dist,.6)))); vec3 fq=fract(vW*lod*.55)-.5; vec4 f=texture(tFacet,vW*lod/32.*.55); vec3 H=normalize(normalize(uK-vW)+V); vec3 fn=normalize(gN*.6+f.rgb*2.-1.);
      float tw=pow(sat(dot(fn,H)),90.)*(1.-smoothstep(.12,.3,dot(fq,fq)))*step(.55,f.a)*smoothstep(.0,.55,a.a*.6+b.a*.8+dot(vGl,vec3(.5))); s.emit+=tw*mix(vec3(1.),{oklch(.86,.09,320)},f.a)*vec3(4.2)*s.ao;
      oC=vec4(fogged(shade(s,vW,V,gN),vW),1.); }`,
  }));
  const floor = new THREE.Mesh(fg, fm); floor.frustumCulled = false; floor.userData.sem = { one: 'sand-floor' }; group.add(floor);

  // ---- 水晶（動かない群れ＋道のそばで育つ小さな列）
  const cg = crystalGeometry(TIP), mkCry = (o, m) => { const n = o.s.length / 4, g = keep(instanced(cg, { iPos: [new Float32Array(o.pos), 3], iDir: [new Float32Array(o.dir), 3], iCol: [new Float32Array(o.col), 3], iS: [new Float32Array(o.s), 4] }, n)), h = new THREE.Mesh(g, m); h.frustumCulled = false; group.add(h); return h; };
  const cm = keep(mat({ uniforms: { uWake, uK: { value: new THREE.Vector3(K[0], 9, K[1]) } }, vs: CRY_VS, fs: CRY_FS }));
  const cryMesh = mkCry(cr, cm), buds = [], cp = { pos: [], dir: [], col: [], s: [] };
  for (let i = 0, k = 0; i < 300 && k < 26; i++) { // 道のそばの芽
    const s = (k + 0.5) / 26, q = line[Math.round(s * (line.length - 1))], q2 = line[Math.min(line.length - 1, Math.round(s * (line.length - 1)) + 1)], q1 = line[Math.max(0, Math.round(s * (line.length - 1)) - 1)], tx = q2[0] - q1[0], tz = q2[1] - q1[1], l = Math.hypot(tx, tz) || 1, side = i % 2 ? 1 : -1, o = r.range(0.82, 1.15), x = q[0] - (tz / l) * o * side, z = q[1] + (tx / l) * o * side;
    if (near(x, z, 0.16) || pathD(x, z)[0] < 0.74) continue;
    const hue = [VIO, ROS, AQU, MIL][r.int(4)], L = r.range(0.17, 0.38), n = 4 + r.int(5), lean = r.range(0.04, 0.32), a0 = r() * 6.28, y = ground.h(x, z), b = { x, y, z, s, first: cp.s.length / 4, v: 0 };
    for (let j = 0; j < n; j++) { const a = a0 + (j / (n - 1)) * 6.28, t = j ? r.range(0.25, 0.85) : lean, e = j ? L * r.range(0.3, 0.78) : L; cp.pos.push(x + Math.cos(a) * (j ? L * 0.13 : 0), y - 0.03, z + Math.sin(a) * (j ? L * 0.13 : 0)); cp.dir.push(...norm([Math.cos(a) * Math.sin(t), Math.cos(t), Math.sin(a) * Math.sin(t)])); cp.col.push(...crystalColor(r, hue)); cp.s.push(-1.22, e * r.range(0.12, 0.2), e, r() * 6.28); }
    b.count = cp.s.length / 4 - b.first; buds.push(b); k++;
  }
  const budMesh = mkCry(cp, cm); cryMesh.userData.sem = { in: ['crystal-cluster'], pad: 0.7 }; budMesh.userData.sem = { in: ['path-crystal'], pad: 0.2 }; ctx.pipe.cast(budMesh, keep(depthMat(CRY_VS, { uWake }, THREE.FrontSide, 'in vec3 vW,vN,vL,vCol; in float vG; void main(){}')));

  // ---- つる草と小さな花（天窓の縁から垂れる）
  const vg = { p: [], n: [], c: [], w: [] }, vines = [];
  const tri = (a, b, c, col, w) => { const n = norm(cross([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [c[0] - a[0], c[1] - a[1], c[2] - a[2]])); for (const q of [a, b, c]) { vg.p.push(...q); vg.n.push(...n); vg.c.push(...col); vg.w.push(w); } };
  const off = (p, u, a, v, b, w = [0, 0, 0], c = 0) => [0, 1, 2].map((i) => p[i] + u[i] * a + v[i] * b + w[i] * c);
  const leaf = (p, dir, up, L, W, col, w) => { const s = norm(cross(dir, up)), m = off(p, dir, L * 0.45, up, -L * 0.06), t = off(p, dir, L, up, -L * 0.2), a = off(p, dir, L * 0.38, s, W, up, L * 0.05), b = off(p, dir, L * 0.38, s, -W, up, L * 0.05), a2 = off(p, dir, L * 0.72, s, W * 0.62, up, -L * 0.04), b2 = off(p, dir, L * 0.72, s, -W * 0.62, up, -L * 0.04); tri(p, a, m, col, w); tri(p, m, b, col, w); tri(a, a2, m, col, w); tri(m, b2, b, col, w); tri(a2, t, m, col, w); tri(m, t, b2, col, w); };
  const hang = (p0, L, big) => {
    const a0 = r() * 6.28, seg = Math.max(4, Math.round(L / 0.16)), g = oklch(r.range(0.6, 0.72), r.range(0.09, 0.12), r.range(125, 145)); let q = p0;
    for (let i = 1; i <= seg; i++) {
      const t = i / seg, p = [p0[0] + Math.sin(a0 + t * 3) * 0.13 * t, p0[1] - L * t, p0[2] + Math.cos(a0 + t * 2.3) * 0.13 * t], w = t * L * 0.05, e = 0.011 * big; tri([q[0] - e, q[1], q[2]], [q[0] + e, q[1], q[2]], p, mul(g, 0.6), w); tri([q[0], q[1], q[2] - e], [q[0], q[1], q[2] + e], p, mul(g, 0.6), w);
      for (let k = 0; k < 2; k++) { const a = a0 + i * 2.1 + k * 3.0 + r.range(-0.5, 0.5), d = norm([Math.cos(a), r.range(-0.75, -0.1), Math.sin(a)]), l = big * r.range(0.13, 0.22) * (1.1 - t * 0.5); leaf(p, d, [0, 1, 0], l, l * 0.36, mul(g, r.range(0.8, 1.25)), w); }
      if (r() < 0.2) { const a = r() * 6.28, d = norm([Math.cos(a), -0.3, Math.sin(a)]), c = r() < 0.5 ? oklch(0.93, 0.03, 340) : oklch(0.86, 0.07, 350), s = norm(cross(d, [0, 1, 0])), u = cross(s, d), o = off(p, d, 0.1 * big, u, 0); for (let k = 0; k < 5; k++) { const b = (k / 5) * 6.283, e = off([0, 0, 0], s, Math.cos(b), u, Math.sin(b)); leaf(o, norm(off(e, d, 0.35, d, 0)), d, 0.085 * big, 0.036 * big, c, w); } }
      q = p;
    }
    vines.push({ p: p0, L });
  };
  for (let i = 0; i < 46; i++) { // 縁の岩の面を、柱の中心線から外へさがす
    const a = (i / 46) * 6.283 + r.range(-0.06, 0.06), y = r.range(8.3, 10.3), o = axis(y); let t = 1.6; for (let k = 0; k < 40; k++) { const f = C.F(o[0] + Math.cos(a) * t, y, o[1] + Math.sin(a) * t); if (f < 0.03 || t > 7) break; t += Math.max(0.03, f * 0.6); }
    if (t > 6.5) continue; hang([o[0] + Math.cos(a) * (t - 0.03), y, o[1] + Math.sin(a) * (t - 0.03)], r.range(0.5, 1.2) + (r() < 0.35 ? r.range(0.5, 1.5) : 0), 1.5);
  }
  for (const d of C.DOORS) for (let i = 0; i < 9; i++) { const a = 0.5 + (i / 8) * 2.14, z = d.z * r.range(10.2, 11.2); let t = 2; for (let k = 0; k < 40; k++) { const f = C.F(Math.cos(a) * t, 1 + Math.sin(a) * t, z); if (f < 0.03 || t > 8) break; t += Math.max(0.03, f * 0.6); } if (t < 7.5) hang([Math.cos(a) * (t - 0.02), 1 + Math.sin(a) * (t - 0.02), z], r.range(0.3, 0.9), 1.1); }
  // 光だまりのふちに、草と小さな花（日のとどく所にだけ生える）
  const tufts = []; for (let i = 0; i < 90 && tufts.length < 20; i++) { const a = r() * 6.283, q = r.range(2.25, 3.7), x = BEAM[0] + Math.cos(a) * q, z = BEAM[1] + Math.sin(a) * q; if (pathD(x, z)[0] < 0.8 || near(x, z, 0.12) || tufts.some((t) => Math.hypot(t.x - x, t.z - z) < 0.45)) continue;
    const y = ground.h(x, z), n = 7 + r.int(6), g = oklch(r.range(0.6, 0.7), r.range(0.085, 0.11), r.range(125, 150)); tufts.push({ x, y, z });
    for (let k = 0; k < n; k++) { const b = (k / n) * 6.283 + r.range(-0.4, 0.4), t = r.range(0.15, 0.85), d = norm([Math.cos(b) * t, 1, Math.sin(b) * t]), l = r.range(0.12, 0.27), o = [x + Math.cos(b) * 0.03, y - 0.01, z + Math.sin(b) * 0.03]; leaf(o, d, norm([-Math.cos(b), t, -Math.sin(b)]), l, l * 0.1 + 0.006, mul(g, r.range(0.8, 1.2)), 0.008); }
    for (let k = r.int(4); k > 0; k--) { const b = r() * 6.283, l = r.range(0.14, 0.24), t = [x + Math.cos(b) * l * 0.5, y + l, z + Math.sin(b) * l * 0.5], c = [oklch(0.93, 0.03, 95), oklch(0.86, 0.075, 350), oklch(0.8, 0.085, 300)][r.int(3)]; tri([x - 0.004, y, z], [x + 0.004, y, z], t, mul(g, 0.8), 0.01); for (let j = 0; j < 6; j++) { const e = (j / 6) * 6.283; leaf(t, norm([Math.cos(e), 0.35, Math.sin(e)]), [0, 1, 0], 0.034, 0.013, c, 0.01); } }
  }
  const vgeo = keep(new THREE.BufferGeometry()); attr(vgeo, 'position', vg.p, 3); attr(vgeo, 'normal', vg.n, 3); attr(vgeo, 'aC', vg.c, 3); attr(vgeo, 'aSw', vg.w, 1);
  const vm = keep(mat({
    side: THREE.DoubleSide,
    vs: 'uniform float uTime; in vec3 aC; in float aSw; out vec3 vW,vN,vC; void main(){ vC=aC; vN=normal; vW=position+vec3(sin(uTime*.9+position.x*1.7+position.y*.6),0.,cos(uTime*.7+position.z*1.9+position.y*.5))*aSw; gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }',
    fs: 'in vec3 vW,vN,vC; void main(){ vec3 V=normalize(cameraPosition-vW),N=normalize(vN); if(dot(N,V)<0.) N=-N; Surf s; s.N=N; s.alb=vC; s.rough=.5; s.f0=.03; s.ao=1.; s.wrap=.5; s.trans=vC*1.1; s.emit=vC*(.12+.3*sat(-N.y+.2)); oC=vec4(fogged(shade(s,vW,V,N),vW),1.); }',
  }));
  const vineMesh = new THREE.Mesh(vgeo, vm); vineMesh.frustumCulled = false; vineMesh.userData.sem = { in: ['vine', 'grass-tuft'], pad: 0.4 }; group.add(vineMesh);

  // ---- 開口から見える朝の空と、かすむ山なみ（岩で隠れない画素だけを塗る）
  const skyM = keep(mat({
    side: THREE.BackSide, depthWrite: false, depthFunc: THREE.LessEqualDepth,
    vs: 'out vec3 vD; void main(){ vD=position; vec4 p=projectionMatrix*viewMatrix*vec4(position*100.+cameraPosition,1.); gl_Position=p.xyww; }',
    fs: `in vec3 vD; void main(){ vec3 d=normalize(vD); float y=d.y; vec3 c=mix({oklch(.92,.045,80)},{oklch(.70,.085,245)},pow(sat(y*1.25+.02),.6))*1.25;
      vec4 n=nz(vec3(d.xz/(abs(y)+.35)*.16+uTime*.0012,.3)), m=nz(vec3(d.xz/(abs(y)+.35)*.5+uTime*.002,.7)); c=mix(c,{oklch(.96,.022,75)}*1.5,smoothstep(.0,.55,n.a+m.a*.4)*.75);
      c+=uFogSun*pow(sat(dot(d,uSun)),14.)*.6;
      float az=atan(d.x,-d.z); for(int i=0;i<4;i++){ float k=float(i); vec4 q=nz(vec3(az*(.34+k*.22)+k*.37,.21+k*.3,.5)), w=nz(vec3(az*(1.6+k*1.4),y*(2.+k*2.)+k*.31,.2+k*.1)); float h=.21-k*.066+q.a*(.11-k*.02)+w.a*.012*k*(.4+.2*k);
        vec3 m=mix({oklch(.86,.045,235)},{oklch(.70,.095,138)},smoothstep(0.,3.,k)); m*=1.12+(.12+.1*k)*w.a+.25*smoothstep(h-.05,h,y)*k*.33; m=mix(m,{oklch(.95,.035,85)}*1.35,(1.-smoothstep(0.,.13,h-y))*0.+smoothstep(.02,.2,h-y)*(.5-k*.12)); c=mix(c,m,smoothstep(h+.0035,h-.0035,y)); }
      oC=vec4(c,1.); }`,
  }));
  const sky = new THREE.Mesh(keep(new THREE.IcosahedronGeometry(1, 3)), skyM); sky.frustumCulled = false; sky.userData.sem = { one: ['sky-view', 'skylight', 'opening', 'opening'] }; sky.renderOrder = 5; group.add(sky);

  // ---- 光の柱：カメラを向いた薄い板を重ねる。1枚ずつ奥行きを比べるので、中の物とも自然に重なり、柱の中へ入っても破れない
  const SL = 6, sp = [], si = [], sH = 12.5; for (let i = 0; i < SL; i++) { const t = ((i + 0.5) / SL) * 2 - 1; for (const [x, y] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) sp.push(x, y, t); si.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3); }
  const sg = keep(new THREE.BufferGeometry()); attr(sg, 'position', sp, 3); sg.setIndex(si);
  const uGlow = { value: 1 }, sm = keep(mat({
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, uniforms: { uGlow },
    vs: `uniform vec3 uSun; uniform vec4 uBeam; out vec3 vW; out vec3 vQ; flat out vec3 vF; void main(){ vec3 R=vec3(viewMatrix[0][0],0.,viewMatrix[2][0]); R=normalize(R+vec3(1e-4,0.,0.)); vec3 F=vec3(R.z,0.,-R.x); float w=uBeam.z+uBeam.w; vec3 o=(R*position.x+F*position.z)*w; vQ=vec3(o.xz/w,position.y); vF=F; vW=vec3(uBeam.x,0.,uBeam.y)+uSun*(position.y*${sH.toFixed(1)}/uSun.y)+o; gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }`,
    fs: `in vec3 vW,vQ; flat in vec3 vF; uniform float uGlow; void main(){ float r=length(vQ.xy); if(r>1.) discard; vec3 v=vW-cameraPosition; float d=length(v); v/=d;
      float den=pow(1.-r*r,1.35); vec4 a=nz(vec3(vQ.xy*.42,vQ.z*.06+uTime*.006)+.13);
      den*=.34+1.1*smoothstep(-.32,.5,a.a+a.r*.22); den*=mix(.5,1.,smoothstep(.0,.75,vQ.z))*(1.-smoothstep(.6,.86,vQ.z))*smoothstep(0.,.03,vQ.z);
      float e=abs(dot(v,vF)); den*=smoothstep(.02,.4,e)/max(e,.45); den*=smoothstep(.25,2.2,d);
      oC=vec4(mix(uSunCol,uFogSun*4.,.35)*(.35+.65*pow(sat(dot(v,uSun)*.5+.5),2.))*den*uGlow*${(0.27 / SL).toFixed(4)},0.); }`,
  }));
  const shaft = new THREE.Mesh(sg, sm); shaft.frustumCulled = false; shaft.userData.sem = { one: 'light-shaft' }; shaft.renderOrder = 20; group.add(shaft);

  // ---- 舞う光の粒
  const ND = 300, dp = [], ds = []; for (let i = 0; i < ND; i++) { const wide = i % 3 === 0, a = r() * 6.283, q = Math.sqrt(r()) * (wide ? 9 : BEAM[2] * 0.95); dp.push(Math.cos(a) * q, r() * (wide ? 5 : 9), Math.sin(a) * q); ds.push(r(), r.range(0.5, 1), wide ? 0 : 1); }
  const dg = keep(new THREE.BufferGeometry()), uPx = { value: 768 }, uMote = { value: 0.35 }; attr(dg, 'position', dp, 3); attr(dg, 'aS', ds, 3);
  const dm = keep(mat({
    transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, uniforms: { uPx, uGlow, uMote },
    vs: `uniform float uTime,uPx,uMote; uniform vec3 uSun; uniform vec4 uBeam; in vec3 aS; out float vK; void main(){ float H=mix(5.,9.,aS.z), y=mod(position.y-uTime*(.05+.06*aS.x),H); vec3 p=vec3(position.x,0.,position.z)+vec3(sin(uTime*.21+aS.x*40.),0.,cos(uTime*.17+aS.x*71.))*.35; p.y=y+.15; p+=mix(vec3(0.),vec3(uBeam.x,0.,uBeam.y)+vec3(uSun.x,0.,uSun.z)*(y/uSun.y),aS.z);
      vec4 v=viewMatrix*vec4(p,1.); gl_Position=projectionMatrix*v; float s=uPx*projectionMatrix[1][1]*.5*.017*aS.y/max(-v.z,.2); gl_PointSize=clamp(s,1.8,9.); vK=min(1.,s/1.8)*smoothstep(.4,1.4,-v.z)*smoothstep(0.,.6,y)*smoothstep(H,H-1.,y)*(.35+.65*pow(.5+.5*sin(uTime*(1.1+aS.x*1.7)+aS.x*90.),3.))*mix(uMote,1.,aS.z); }`,
    fs: 'in float vK; uniform float uGlow; void main(){ vec2 q=gl_PointCoord*2.-1.; float k=max(0.,1.-dot(q,q)); oC=vec4(vec3(1.,.9,.72)*(k*k*vK*2.6*uGlow),0.); }',
  }));
  const dust = new THREE.Points(dg, dm); dust.frustumCulled = false; dust.userData.sem = { one: 'light-motes' }; dust.renderOrder = 21; group.add(dust);

  // ---- 壁までの距離（歩ける所）
  const NA = 144, lim = new Float32Array(NA); for (let i = 0; i < NA; i++) { const a = (i / NA) * 6.283185; let m = 99; for (const y of [0.7, 1.2, 1.8]) { const p = cast(a, y); m = Math.min(m, Math.hypot(p[0], p[2])); } lim[i] = m; }
  const statics = [...clusters.filter((c) => c.tag !== 'wall').map((c) => ({ x: c.p[0], y: c.p[1] + c.size * 0.15, z: c.p[2], r: c.size * 0.27 })), ...stones.filter((s) => s.r > 0.3).map((s) => ({ x: s.x, y: s.y, z: s.z, r: s.r * 0.92 }))];
  const walkable = (x, z) => {
    const d = Math.hypot(x, z); if (z < -9.1 && Math.abs(x) < 3.5) return false; if (d > 10.4) return false;
    const u = ((Math.atan2(z, x) / 6.283185) * NA + NA) % NA, i = Math.floor(u), l = mix(lim[i % NA], lim[(i + 1) % NA], u - i); if (d > l - 0.65) return false;
    return !statics.some((s) => Math.hypot(s.x - x, s.z - z) < s.r + 0.35);
  };

  // ---- 小石・芽・草の根もとの、やわらかい接触の影（1枚の網目で全部）
  const q3 = { p: [], u: [], k: [], i: [] }, soft = (x, z, rad, k) => { const n = ground.n(x, z, [0, 1, 0]), y = ground.h(x, z), o = q3.k.length; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { q3.p.push(x + a * rad, y - (n[0] * a * rad + n[2] * b * rad) / n[1] + 0.012 + rad * 0.02, z + b * rad); q3.u.push(a, b); q3.k.push(k); } q3.i.push(o, o + 2, o + 1, o, o + 3, o + 2); };
  for (const s of stones) if (s.r < 0.36) soft(s.x, s.z, s.r * 1.75, 0.8); for (const t of tufts) soft(t.x, t.z, 0.15, 0.5); const bud0 = q3.k.length; for (const b of buds) soft(b.x, b.z, 0.2, 0);
  const kg = keep(new THREE.BufferGeometry()); attr(kg, 'position', q3.p, 3); attr(kg, 'uv', q3.u, 2); attr(kg, 'aK', q3.k, 1); kg.setIndex(q3.i); const aK = kg.getAttribute('aK');
  const km = keep(mat({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, blending: THREE.CustomBlending, blendSrc: THREE.ZeroFactor, blendDst: THREE.SrcColorFactor, vs: 'in float aK; out vec2 vU; out float vK; void main(){ vU=uv; vK=aK; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }', fs: 'in vec2 vU; in float vK; void main(){ float d=max(0.,1.-dot(vU,vU)); oC=vec4(mix(vec3(1.),vec3(.34,.27,.46),d*d*vK),1.); }' }));
  const contact = new THREE.Mesh(kg, km); contact.frustumCulled = false; contact.renderOrder = 6; group.add(contact);

  // ---- 時間とともに変わる物
  let tiles = 0, gems = 0, gs = 0, wake = null, wk = 0, now = 0; const iS = budMesh.geometry.getAttribute('iS'), tint = oklch(0.8, 0.075, 325);
  const setLight = () => {
    const g = gs, e = wk;
    heroes.forEach((c, i) => { const d = wake ? Math.hypot(c.p[0] - wake[0], c.p[2] - wake[2]) : 0, k = wake ? smooth(d - 0.5, d + 3, uWake.value.w) : 0, s = 1 + g * 1.5 + k * 2.2; U.uPtC.value[i].set(...light.pts[i].col).multiplyScalar(s); });
    for (let i = 0; i < 6; i++) { const a = amb[i], s = 0.94 + g * 0.12 + e * 0.12 - 0.5 * e * (1 - e), m = g * 0.1 + e * 0.12; U.uAmb.value[i].set(...a.map((v, j) => mix(v, tint[j], m) * s)); }
    uGl.value = 0.75 + g * 0.8; uGlow.value = 1 + g * 0.12 + e * 0.22; uMote.value = 0.35 + g * 0.25 + e * 0.9;
  };
  const update = (dt, t) => {
    now = t; uPx.value = ctx.pipe.h || 768; const k = 1 - Math.exp(-dt * 1.6); gs += (gems - gs) * k; let ch = false;
    for (const b of buds) { const g = smooth(b.s - 0.02, b.s + 0.05, tiles); if (Math.abs(g - b.v) < 1e-3) continue; b.v += (g - b.v) * (1 - Math.exp(-dt * 2.6)); const e = b.v < 0.999 ? b.v + Math.sin(b.v * 3.1416) * 0.14 : 1; for (let i = b.first; i < b.first + b.count; i++) iS.array[i * 4] = -1.222 + 2.222 * e * (0.86 + 0.14 * ((i * 7) % 5) / 4); for (let i = 0; i < 4; i++) aK.array[bud0 + buds.indexOf(b) * 4 + i] = 0.7 * b.v; ch = true; }
    if (ch) iS.needsUpdate = aK.needsUpdate = true;
    if (wake) { const q = clamp((t - wake[3]) / 7, 0, 1); uWake.value.set(wake[0], wake[1], wake[2], q <= 0 ? 0 : 30 * (0.55 * q + 0.45 * q * q)); wk = smooth(0, 1, q); }
    setLight();
  };
  return {
    id: 'cave', light, ground, water: null, pals: [6, 7, 5, 0], start: { x: 0, z: 8.2, yaw: 0 }, gate: { x: 0, z: -9.5, rotY: 0 }, path: { points: PATH, width: 1.15, tiles: 48 }, rocks: ROCKS.map((q) => ({ ...q })), statics, walkable, group, update,
    progress(a, b) { tiles = clamp(a, 0, 1); gems = clamp(b, 0, 1); },
    // 終わりの見せ場：(x,y,z) から光の波が広がり、7秒でほらあな全体の水晶が目をさます
    awaken(x, y, z, t0 = now) { wake = [x, y, z, t0]; },
    get awake() { return wk; },
    semantics() {
      const o = [], it = (id, type, p, h, collision = 'none') => o.push({ id: 'cave-' + id, type, position: p.map((v) => +v.toFixed(3)), bounds: [p.map((v, i) => +(v - h[i]).toFixed(3)), p.map((v, i) => +(v + h[i]).toFixed(3))], movable: false, interact: 'none', collision });
      it('floor', 'sand-floor', [0, 0.4, 0], [15.5, 1.2, 15.5], 'ground'); it('wall', 'cave-wall', [0, 5, 0], [17, 8, 17], 'solid');
      const kx = axis(9.5); it('skylight', 'skylight', [kx[0], 9.5, kx[1]], [HOLE, 1.2, HOLE]); C.DOORS.forEach((d, i) => it('opening-' + i, 'opening', [0, d.h / 2, d.z * 11.5], [d.w, d.h / 2, 1.5]));
      it('beam', 'light-shaft', [(BEAM[0] + kx[0]) / 2, 4.75, (BEAM[1] + kx[1]) / 2], [BEAM[2], 4.75, BEAM[2]]); it('dust', 'light-motes', [BEAM[0], 4.5, BEAM[1]], [9, 4.5, 9]); it('sky', 'sky-view', [0, 0, 0], [60, 60, 60]);
      clusters.forEach((c, i) => it('crystal-' + i, 'crystal-cluster', [c.p[0] + c.n[0] * c.size * 0.4, c.p[1] + c.n[1] * c.size * 0.4, c.p[2] + c.n[2] * c.size * 0.4], [c.size * 0.6, c.size * 0.6, c.size * 0.6], c.tag === 'wall' ? 'none' : 'solid'));
      buds.forEach((b, i) => it('bud-' + i, 'path-crystal', [b.x, b.y + 0.15, b.z], [0.2, 0.2, 0.2])); vines.forEach((v, i) => it('vine-' + i, 'vine', [v.p[0], v.p[1] - v.L / 2, v.p[2]], [0.3, v.L / 2 + 0.1, 0.3]));
      tufts.forEach((v, i) => it('tuft-' + i, 'grass-tuft', [v.x, v.y + 0.1, v.z], [0.2, 0.15, 0.2])); stones.filter((s) => s.lv > 1).forEach((s, i) => it('stone-' + i, 'stone', [s.x, s.y, s.z], [s.r, s.r, s.r], s.r > 0.3 ? 'solid' : 'none')); it('pebbles', 'pebbles', [0, 0.3, 0], [10.5, 0.6, 10.5]);
      return o;
    },
    counts: () => ({ crystals: cr.s.length / 4, budCrystals: cp.s.length / 4, clusters: clusters.length, buds: buds.length, stones: stones.length, vines: vines.length, tufts: tufts.length, boulders: C.B.length, tris: { rock: I.length / 3, floor: gi.length / 3, crystals: ((cr.s.length + cp.s.length) / 4) * (cg.p.length / 9), vines: vg.p.length / 9 } }),
    dispose() { ctx.pipe.uncast(budMesh); trash.forEach((o) => o.dispose()); group.removeFromParent(); },
  };
}
