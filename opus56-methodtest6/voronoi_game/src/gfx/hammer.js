// 小さな金のつち。プレイヤーの手のかわりに、さわった所へ飛んでいって一回たたく（WORLDVIEW 第7節）
// 打ち出の小づちのような、丸い樽の形の頭。刃や角は無い
import * as THREE from 'three';
import { mat, depthMat } from './shared.js';
import { smooth, clamp, mix } from '../core/rng.js';

export const HIT_DELAY = 0.13; // さわってから当たるまで（秒）。この間に本体が割れ目を計算する
const AFTER = 0.35, HX = 0.08, HR = 0.046, HY = 0.285; // 当たったあとの時間・頭の半分の長さ・頭の太さ・握りの端から頭の中心まで

function geometry() {
  const P = [], N = [], M = [], I = []; // M = 材質（0木 1金 2ひも）と、軸に沿った位置、ひものゆれやすさ
  // 回転体。prof=[軸の位置, 半径]、横向き（頭）か縦向き（柄）
  const lathe = (prof, seg, m, put) => {
    const o = P.length / 3, k = prof.length;
    for (let i = 0; i < k; i++) {
      const a = prof[Math.max(0, i - 1)], b = prof[Math.min(k - 1, i + 1)], dx = b[0] - a[0], dr = b[1] - a[1], l = Math.hypot(dx, dr) || 1;
      for (let j = 0; j <= seg; j++) { const t = (j / seg) * Math.PI * 2, c = Math.cos(t), s = Math.sin(t); P.push(...put(prof[i][0], c * prof[i][1], s * prof[i][1])); N.push(...put(-dr / l, (c * dx) / l, (s * dx) / l, true)); M.push(m, prof[i][0], 0); }
    }
    for (let i = 0; i < k - 1; i++) for (let j = 0; j < seg; j++) { const a = o + i * (seg + 1) + j, b = a + seg + 1; if (prof[i][1] > 1e-6) I.push(a, a + 1, b); if (prof[i + 1][1] > 1e-6) I.push(b, a + 1, b + 1); }
  };
  // 頭：樽の形。両はしは大きな丸い面取り、二本のほそい帯
  const head = [], bump = (x, c, w) => Math.exp(-(((x - c) / w) ** 2));
  for (let i = 0; i <= 40; i++) { const u = -1 + i / 20, e = Math.sign(u) * (1 - (1 - Math.abs(u)) ** 1.7), x = e * HX, q = Math.abs(e); let r = HR * (1 - 0.13 * q * q) * Math.pow(Math.max(0, 1 - q ** 9), 0.42); r += 0.0021 * (bump(q, 0.56, 0.05) + bump(q, 0.44, 0.03) * 0.5) - 0.0009 * (bump(q, 0.64, 0.025) + bump(q, 0.49, 0.018)); head.push([x, i === 0 || i === 40 ? 0 : r]); }
  lathe(head, 36, 1, (x, a, b, n) => [x, a + (n ? 0 : HY), -b]);
  // 柄：手になじむふくらみと、丸い端。上は頭を少し突きぬけて丸くとまる
  const H = [[0, 0], [0.0012, 0.0062], [0.005, 0.0108], [0.012, 0.0136], [0.024, 0.0146], [0.05, 0.0142], [0.085, 0.0128], [0.12, 0.0112], [0.16, 0.0101], [0.2, 0.0099], [0.236, 0.0104], [0.25, 0.0108], [0.326, 0.0106], [0.334, 0.0104], [0.339, 0.0088], [0.3418, 0.005], [0.3425, 0]];
  lathe(H, 18, 0, (y, a, b) => [a, y, b]);
  // 金の座金（頭と柄のつなぎ目）
  lathe([[0.2325, 0.0104], [0.233, 0.0142], [0.2355, 0.0158], [0.2395, 0.0158], [0.243, 0.0148], [0.246, 0.0136]], 18, 1, (y, a, b) => [a, y, b]);
  // ひも飾り：巻いた帯・結び目・二つの輪・二本の足
  const cord = [[0.2115, 0.0104], [0.2125, 0.0126], [0.215, 0.0131], [0.2175, 0.0122], [0.2195, 0.0131], [0.222, 0.0126], [0.223, 0.0104]]; lathe(cord, 14, 2, (y, a, b) => [a, y, b]);
  // 布の帯。path(t)=中心線、wide(t)=幅の向き（長さが半分の幅）
  const ribbon = (path, wide, flex, n = 14) => {
    const o = P.length / 3; for (let i = 0; i <= n; i++) {
      const t = i / n, p = path(t), q = path(Math.min(1, t + 0.02)), r = path(Math.max(0, t - 0.02)), T = [q[0] - r[0], q[1] - r[1], q[2] - r[2]], W = wide(t), wl = Math.hypot(...W), c = [T[1] * W[2] - T[2] * W[1], T[2] * W[0] - T[0] * W[2], T[0] * W[1] - T[1] * W[0]], l = Math.hypot(...c) || 1; c[0] /= l; c[1] /= l; c[2] /= l;
      for (let k = 0; k < 5; k++) { const e = k / 2 - 1, u = (1 - e * e) * 0.0016 - Math.cos(e * 5) * 0.0004; P.push(p[0] + W[0] * e + c[0] * u, p[1] + W[1] * e + c[1] * u, p[2] + W[2] * e + c[2] * u); const m = [c[0] + (W[0] / wl) * e * 0.5, c[1] + (W[1] / wl) * e * 0.5, c[2] + (W[2] / wl) * e * 0.5], L = Math.hypot(...m); N.push(m[0] / L, m[1] / L, m[2] / L); M.push(2, 0.35 + 0.5 * Math.abs(p[0]) / 0.036, flex(t)); }
    }
    for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) { const a = o + i * 5 + k; I.push(a, a + 5, a + 1, a + 1, a + 5, a + 6); }
  };
  const Z = 0.0135, Y = 0.217;
  for (const s of [-1, 1]) {
    // ふっくらした輪（幅は柄の向き、輪は横へ出て手前から奥へもどる）
    ribbon((t) => { const r = Math.sin(t * Math.PI); return [s * 0.037 * Math.pow(r, 0.75), Y + 0.007 * r * r, Z + 0.0025 + 0.0095 * Math.sin(t * Math.PI * 2) * (0.4 + 0.6 * r) + 0.001]; }, (t) => { const r = Math.sin(t * Math.PI); return [s * -0.0022 * r, 0.0042 + 0.0078 * Math.pow(r, 0.8), 0]; }, (t) => 0.2 * Math.sin(t * Math.PI));
    // 二本の足
    ribbon((t) => [s * (0.003 + 0.021 * t), Y - 0.003 - 0.043 * t, Z + 0.004 + 0.0035 * Math.sin(t * 5 + s) * t], (t) => [0.0036 + 0.0046 * t, s * (0.001 + 0.0032 * t), 0], (t) => t * t, 8);
  }
  { const o = P.length / 3, a = 10, b = 7; for (let i = 0; i <= b; i++) for (let j = 0; j <= a; j++) { const u = (i / b) * Math.PI, v = (j / a) * Math.PI * 2, n = [Math.sin(u) * Math.cos(v), Math.cos(u), Math.sin(u) * Math.sin(v)]; P.push(n[0] * 0.0068, Y + n[1] * 0.0074, Z + 0.0035 + n[2] * 0.0068); N.push(...n); M.push(2, 0.5, 0); } for (let i = 0; i < b; i++) for (let j = 0; j < a; j++) { const p = o + i * (a + 1) + j, q = p + a + 1; I.push(p, p + 1, q, q, p + 1, q + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(N), 3)); g.setAttribute('aM', new THREE.BufferAttribute(new Float32Array(M), 3)); g.setIndex(I); return g;
}

const BEND = 'vec3 P=position; P.x+=aM.z*uFlex*.03; P.y+=aM.z*abs(uFlex)*.012;';
const VS = `in vec3 aM; uniform float uFlex; out vec3 vW,vN,vL,vLN; out vec3 vM; void main(){ ${BEND} vL=position; vLN=normal; vM=aM; vec4 w=modelMatrix*vec4(P,1.); vW=w.xyz; vN=mat3(modelMatrix)*normal; gl_Position=projectionMatrix*viewMatrix*w; }`;
const FS = /* glsl */ `in vec3 vW,vN,vL,vLN,vM;
void main(){
  vec3 V=normalize(cameraPosition-vW), N=normalize(vN); if(vM.x>1.5&&dot(N,V)<0.) N=-N; vec3 gN=N;
  Surf s; s.ao=1.; s.wrap=0.; s.trans=vec3(0.); s.emit=vec3(0.); s.N=N; vec3 c;
  if(vM.x<.5){ // 木：たての木目、握りのつや
    vec4 a=nz(vec3(vL.x*9.,vL.y*1.1,vL.z*9.)), b=nz(vec3(vL.x*38.,vL.y*2.6,vL.z*38.)); float ring=sin((length(vL.xz-vec2(.021,.013))+a.a*.0036)*1500.)*.5+.5;
    vec3 w=mix({oklch(.54,.1,50)},{oklch(.72,.1,66)},ring*.45+.32+a.a*.25); w*=1.-.2*smoothstep(.2,.7,b.a); w=mix(w,{oklch(.42,.08,48)},.35*smoothstep(.012,.0,vL.y));
    float occ=smoothstep(-.004,.03,.2325-vL.y); occ=vL.y>.3?1.:mix(.38,1.,occ); float oc2=mix(.55,1.,smoothstep(.0,.014,abs(vL.y-.217)-.006)); s.ao=occ*oc2;
    s.alb=w; s.N=bump(N,b.xyz,.12); s.rough=.46+.1*b.a; s.f0=.045; s.wrap=.12; c=shade(s,vW,V,gN);
  } else if(vM.x<1.5){ // 真鍮：やわらかい映り込みと、うすい曇り
    vec4 a=nz(vL*7.+.3), b=nz(vL*31.); vec3 fine=vec3(0.,nz(vec3(vL.x*160.,vL.yz*9.)).yz); float haze=sat(a.a*.9+.45), q=abs(vL.x)/${HX.toFixed(3)};
    float groove=1.-.5*exp(-pow((q-.64)/.02,2.))-.45*exp(-pow((q-.49)/.014,2.)); float at=length(vec2(vL.x,vL.z)), ho=vL.y<.272?mix(.45,1.,smoothstep(.013,.03,at)):1.; if(vL.y<.2465) ho=.9;
    s.N=bump(N,a.xyz*.5+b.xyz*.35+fine*.35,.085); s.alb=vec3(0.); s.rough=mix(.2,.42,haze); s.f0=.86; s.ao=groove*ho;
    vec3 gold=mix({oklch(.86,.105,88)},{oklch(.77,.1,76)},haze*.6+(1.-groove)*.5); c=shade(s,vW,V,gN); c=mix(c,vec3(dot(c,vec3(.3,.55,.15))),.55)*gold;
    vec3 sun=sunAt(vW,gN); c+=(ambient(s.N)*.3+sun*sat(dot(s.N,uSun)*.7+.3)*.1)*{oklch(.72,.1,74)}*groove*ho;
  } else { // ひも：やわらかい布
    vec3 w={oklch(.62,.12,22)}; float th=nz(vec3(vL.x*30.,vL.y*30.,vL.z*120.)).a; s.alb=w*(1.+.22*th)*mix(.8,1.1,vM.y); s.rough=.72; s.f0=.035; s.wrap=.3; s.trans=w*.35; s.ao=mix(.62,1.,smoothstep(.0,.02,abs(vL.x))); c=shade(s,vW,V,gN); c+=w*pow(1.-sat(dot(N,V)),3.)*ambient(N)*.35;
  }
  oC=vec4(fogged(c,vW),1.);
}`;

export function createHammer(ctx) {
  const group = new THREE.Group(); group.name = 'hammer'; const uFlex = { value: 0 }, geo = geometry();
  const mesh = new THREE.Mesh(geo, mat({ vs: VS, fs: FS, uniforms: { uFlex }, side: THREE.DoubleSide })); mesh.name = 'hammer'; mesh.userData.sem = { one: 'hammer' }; mesh.frustumCulled = false; mesh.matrixAutoUpdate = false; group.add(mesh); mesh.visible = false;
  ctx.pipe.cast(mesh, depthMat(`in vec3 aM; uniform float uFlex; void main(){ ${BEND} gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(P,1.); }`, { uFlex }, THREE.DoubleSide));
  const X = new THREE.Vector3(), Y = new THREE.Vector3(), Z = new THREE.Vector3(), P = new THREE.Vector3(), n = new THREE.Vector3(), F = new THREE.Vector3(), R = new THREE.Vector3(), Up = new THREE.Vector3(), q = new THREE.Vector3(), pv = new THREE.Vector3(), B = new THREE.Matrix4(), S = new THREE.Matrix4();
  let age = -1, cb = null, size = 1, prev = 0, m = 1;
  const fire = () => { const c = cb; cb = null; if (c) c(); };
  // 振りの角度（0＝当たった姿。プラス＝ふりかぶり）と、出し入れの大きさ
  const swing = (a) => {
    if (a <= HIT_DELAY) { const k = a / HIT_DELAY, up = 0.95 + 0.42 * smooth(0, 0.38, k), dn = clamp((k - 0.36) / 0.64, 0, 1); return up * (1 - dn * dn * (1.6 - 0.6 * dn)); }
    const b = a - HIT_DELAY; return 0.5 * Math.sin(Math.min(1, b / 0.2) * Math.PI * 0.62) * mix(1, 0.8, smooth(0.15, 0.35, b));
  };
  const scale = (a) => (a <= HIT_DELAY ? mix(0.35, 1, smooth(-0.02, 0.045, a)) * (1 + 0.1 * Math.sin(clamp(a / 0.07, 0, 1) * Math.PI)) : 1 - smooth(0.17, AFTER, a - HIT_DELAY));
  const pose = () => {
    const th = swing(age), k = size * scale(age), c = Math.cos(th), s = Math.sin(th) * m, lift = age > HIT_DELAY ? 0.05 * smooth(0, 0.2, age - HIT_DELAY) : 0;
    uFlex.value = clamp((prev - th) * 5, -1, 1) * 0.8 + uFlex.value * 0.35; prev = th;
    // 握りの端を中心に、頭が打つ面から離れる向き（+X）へ回す
    S.makeScale(k, k, k); B.set(c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1); mesh.matrix.makeBasis(X, Y, Z).multiply(B).multiply(S); q.copy(pv).addScaledVector(X, lift * size * m); mesh.matrix.setPosition(q); mesh.matrixWorldNeedsUpdate = true;
  };
  return {
    group, HIT_DELAY,
    strike(point, normal, camPos, onHit) {
      fire(); // 前の振りの続きは、その場で済ませる
      P.set(...point); n.set(...normal).normalize(); F.copy(camPos).sub(P); const dist = F.length() || 1; F.divideScalar(dist);
      size = clamp(dist * 0.5, 0.6, 3.2); // 遠くても見える大きさに
      // 画面の右・上。右はしに近い所では左右を入れかえる
      const cam = ctx.cam; R.set(1, 0, 0).applyQuaternion(cam.quaternion); Up.set(0, 1, 0).applyQuaternion(cam.quaternion); q.copy(P).project(cam); const side = q.x > 0.5 ? -1 : 1, top = q.y > 0.55 ? 0.15 : 0.62;
      // X＝打つ面から離れる向き。面の向き・画面の上・横・手前を混ぜる
      X.set(0, 0, 0).addScaledVector(Up, top).addScaledVector(R, 0.34 * side).addScaledVector(F, 0.12); const d = X.dot(n); X.addScaledVector(n, Math.max(0.5, 0.5 - d)).normalize();
      // -Y＝頭から握りへ。横と手前へ出して、打つ点を隠さない
      Y.set(0, 0, 0).addScaledVector(R, -0.8 * side).addScaledVector(F, -0.42).addScaledVector(n, -0.22).addScaledVector(Up, 0.16); Y.addScaledVector(X, -Y.dot(X)).normalize(); Z.crossVectors(X, Y);
      pv.copy(P).addScaledVector(X, HX * size).addScaledVector(Y, -HY * size); m = side; if (m < 0) { X.negate(); Z.negate(); }
      cb = onHit || null; age = 0; prev = swing(0); uFlex.value = 0; mesh.visible = true; pose();
    },
    update(dt) {
      if (age < 0) return; const was = age; age += dt;
      if (was < HIT_DELAY && age >= HIT_DELAY - 1e-6) { age = HIT_DELAY; pose(); fire(); return; } // 当たったこまは、必ず当たった姿で描く
      if (age >= HIT_DELAY + AFTER) { age = -1; mesh.visible = false; return; }
      pose();
    },
    get busy() { return age >= 0; }, get pending() { return !!cb; },
    semantics() { if (!mesh.visible) return []; const b = new THREE.Box3().setFromObject(mesh); return [{ id: 'hammer', type: 'hammer', position: q.toArray(), bounds: [b.min.toArray(), b.max.toArray()], movable: true, interact: 'none', collision: 'none' }]; },
    tris: geo.index.count / 3,
    dispose() { cb = null; ctx.pipe.uncast(mesh); geo.dispose(); mesh.material.dispose(); group.removeFromParent(); },
  };
}
