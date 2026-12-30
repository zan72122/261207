// 浅い水：水面（さざ波・映り込み・ふちの泡・輪）と、水の中の見え方（ゆらめく光の網・青緑の透け）
import * as THREE from 'three';
import { U, mat } from './shared.js';

// 水の中・水ぎわにある物の材質が共通で使う部品。mat() の fs に入れる（高さの基準は共有の uWater）
export const WATER_GLSL = /* glsl */ `
// さざ波の傾き。3次元ノイズを2方向へ流す
vec2 ripA(vec2 q){ vec4 a=nz(vec3(q*.19+vec2(uTime*.013,uTime*.009),uTime*.021)); return a.rg; }
vec2 ripB(vec2 q){ vec4 b=nz(vec3(q.yx*.43+vec2(-uTime*.019,uTime*.024)+7.3,uTime*.037+.37)); return b.gr; }
// 底にうつる光の網：動く2枚の泡もようの境目
float causticAt(vec2 p, vec2 w){
  float a=texture(tCell,vec3(p*.27+w*.055+uTime*.004,uTime*.021)).g, b=texture(tCell,vec3(p.yx*.39-w*.05-uTime*.005,.41-uTime*.026)).g;
  float la=exp(-a*a*26.), lb=exp(-b*b*20.); return la*.62+lb*.42+la*lb*1.7;
}
// 水面をとおして見た、底の横ずれ（水面のゆれで底がゆらぐ）
vec2 wobble(vec3 p, float d, out vec2 w){ vec3 r=cameraPosition-p; vec2 s=p.xz+r.xz*clamp(d/max(r.y,.05),0.,1.); w=ripA(s); return w*min(d,.3)*.55; }
// 水中の色：深いほど赤がへって、あわい青緑へ
void underwater(vec3 p, vec3 V, vec2 w, inout Surf s){
  float d=uWater-p.y; if(d<=0.) return;
  float k=smoothstep(0.,.07,d), c=causticAt(p.xz-uSun.xz/max(uSun.y,.2)*d,w), path=d*(1.+.75/max(V.y,.22));
  s.alb*=exp(-path*vec3(.78,.17,.24))*mix(1.,.68+c*1.3,k); s.alb+=vec3(.004,.02,.021)*smoothstep(0.,.5,path);
  s.rough=.95; s.f0=0.; s.N=normalize(mix(s.N,vec3(0.,1.,0.),.25*k));
}
// 水ぎわの、ぬれて色のこい帯
float wetAt(vec3 p, float n){ return smoothstep(.075,.018,p.y-uWater+n*.03); }
`;

// 高さ・岸までの近さ・接地の影・こけ を1枚に写す（512角・浮動小数16ビット）
export function bakeWaterMap({ ground, level, half, n = 512, solid = null, contacts = [], moss = null, shade = null }) {
  const H = new Float32Array(n * n), D = new Float32Array(n * n).fill(9), A = new Float32Array(n * n).fill(1), s = (half * 2) / n, at = (i) => -half + (i + 0.5) * s;
  for (let j = 0, k = 0; j < n; j++) for (let i = 0; i < n; i++, k++) { const x = at(i), z = at(j); let y = ground.h(x, z); if (y < level + 0.02 && solid && solid(x, z)) y = level + 0.3; H[k] = y; if (y >= level) D[k] = 0; if (shade) A[k] = shade(x, z, y); }
  // 岸までの距離（2回なめて求める）
  const p = s, q = s * 1.4142;
  for (let j = 1, k; j < n - 1; j++) for (let i = 1; i < n - 1; i++) { k = j * n + i; D[k] = Math.min(D[k], D[k - 1] + p, D[k - n] + p, D[k - n - 1] + q, D[k - n + 1] + q); }
  for (let j = n - 2, k; j > 0; j--) for (let i = n - 2; i > 0; i--) { k = j * n + i; D[k] = Math.min(D[k], D[k + 1] + p, D[k + n] + p, D[k + n + 1] + q, D[k + n - 1] + q); }
  for (const [x, z, r, a] of contacts) {
    const i0 = Math.max(0, Math.floor((x - r + half) / s)), i1 = Math.min(n - 1, Math.ceil((x + r + half) / s)), j0 = Math.max(0, Math.floor((z - r + half) / s)), j1 = Math.min(n - 1, Math.ceil((z + r + half) / s));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const d = ((at(i) - x) ** 2 + (at(j) - z) ** 2) / (r * r); if (d < 1) A[j * n + i] *= 1 - a * (1 - d) * (1 - d); }
  }
  const out = new Uint16Array(n * n * 4), f = THREE.DataUtils.toHalfFloat;
  for (let j = 0, k = 0; j < n; j++) for (let i = 0; i < n; i++, k++) { out[k * 4] = f(H[k]); out[k * 4 + 1] = f(D[k]); out[k * 4 + 2] = f(A[k]); out[k * 4 + 3] = f(moss ? moss(at(i), at(j), H[k]) : 0); }
  const t = new THREE.DataTexture(out, n, n, THREE.RGBAFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true;
  t.userData = { H, D, n, half, s }; return t;
}

export const RINGS = 12;
// ctx, {level, ground, size:半分の長さ, map:bakeWaterMap の返り値（省けば自分で作る）, fall:[x,z,半径]}
export function createWater(ctx, { level = 0, ground = ctx.ground, size = 12, map = null, fall = null } = {}) {
  const own = !map; map = map || bakeWaterMap({ ground, level, half: size, n: 256 });
  const { H, n: mn, half, s: ms } = map.userData, hAt = (x, z) => { const i = Math.min(mn - 1, Math.max(0, ((x + half) / ms) | 0)), j = Math.min(mn - 1, Math.max(0, ((z + half) / ms) | 0)); return H[j * mn + i]; };
  // 水のある升目だけの網
  const N = Math.round((size * 2) / 0.3), st = (size * 2) / N, P = [], I = [], id = new Int32Array((N + 1) * (N + 1)).fill(-1);
  const vid = (i, j) => { const k = j * (N + 1) + i; if (id[k] < 0) { id[k] = P.length / 3; P.push(-size + i * st, level, -size + j * st); } return id[k]; };
  let cells = 0; const bb = [1e9, 1e9, -1e9, -1e9];
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    let wet = false; for (let b = 0; b <= 3 && !wet; b++) for (let a = 0; a <= 3; a++) if (hAt(-size + (i + a / 3) * st, -size + (j + b / 3) * st) < level + 0.012) { wet = true; break; }
    if (!wet) continue; cells++;
    const a = vid(i, j), b = vid(i + 1, j), c = vid(i, j + 1), d = vid(i + 1, j + 1); I.push(a, c, b, b, c, d);
    bb[0] = Math.min(bb[0], -size + i * st); bb[1] = Math.min(bb[1], -size + j * st); bb[2] = Math.max(bb[2], -size + (i + 1) * st); bb[3] = Math.max(bb[3], -size + (j + 1) * st);
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); geo.setIndex(new THREE.BufferAttribute(new Uint32Array(I), 1));
  const ring = Array.from({ length: RINGS }, () => new THREE.Vector4(0, 0, -99, 0)); // x, z, 始まりの時刻, 強さ
  const u = { tG: { value: map }, uGR: { value: new THREE.Vector4(-half, -half, 1 / (half * 2), 1 / (half * 2)) }, uRing: { value: ring }, uRN: { value: 0 }, uNow: { value: 0 }, uFallP: { value: new THREE.Vector3(...(fall || [0, 0, 0])) }, uGlit: { value: 0 }, uLevel: { value: level } };
  const m = mat({
    uniforms: u, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
    vs: `out vec3 vW; uniform float uTime; void main(){ vW=position; vW.y+=.0045*sin(vW.x*1.7+uTime*.9)+.0045*sin(vW.z*1.3-vW.x*.6+uTime*.7); gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.); }`,
    fs: `in vec3 vW; uniform sampler2D tG; uniform vec4 uGR,uRing[${RINGS}]; uniform int uRN; uniform float uGlit,uLevel,uNow; uniform vec3 uFallP; ${WATER_GLSL}
    void main(){
      vec3 V=cameraPosition-vW; float dist=length(V); V/=dist; vec2 q=vW.xz;
      vec4 g=texture(tG,(q-uGR.xy)*uGR.zw); float dep=max(uLevel-g.r,0.), shore=g.g;
      vec2 a=ripA(q), b=ripB(q); float calm=smoothstep(0.,.35,shore)*.6+.4;
      vec2 s=(a*.075+b*.06)*calm, rs=s*.55, sd=normalize(uSun.xz); float crest=0., rg=0.;
      // 落ちた所から広がる輪
      for(int i=0;i<uRN;i++){ vec4 r=uRing[i]; float age=uNow-r.z; vec2 e=q-r.xy; float d=length(e)+1e-4, rad=.05+age*(.62+.1*r.w); if(d>rad+.3||age>3.2) continue;
        float w=.036+age*.032, x=(d-rad)/w, env=exp(-x*x*.33)*exp(-age*.95)*r.w; vec2 g1=e/d*cos(x*2.4)*env; s+=g1*.28; rg+=env*sin(x*2.4)*(1.+.35*dot(e/d,sd)); crest+=env*exp(-pow(x-.25,2.)*3.); }
      // 滝つぼから、たえず広がる小さな波
      float fd=9.; if(uFallP.z>0.){ vec2 e=q-uFallP.xy; fd=length(e); float k=exp(-fd*.75)*smoothstep(.0,.4,fd); s+=e/max(fd,.05)*sin(fd*13.-uTime*5.2+a.x*3.)*k*.13; s+=b*k*.22; rs+=e/max(fd,.05)*sin(fd*13.-uTime*5.2+a.x*3.)*k*.2; }
      vec3 N=normalize(vec3(-s.x,1.,-s.y)); float nv=sat(dot(N,V)), F=.025+.975*pow(1.-nv,4.4); F*=smoothstep(.0,.012,dep)*.9;
      // 映り込み：まわりを半径11mの岩かべとみなして、のぞく向きを直す
      vec3 R=reflect(-V,N); R.y=abs(R.y)+.015; R=normalize(R); vec3 o=vW-vec3(0.,1.,0.); float B=dot(o,R), C=dot(o,o)-121.; vec3 Q=o+R*(-B+sqrt(max(B*B-C,0.)));
      vec3 refl=envAt(normalize(Q),.05+.18*smoothstep(3.,16.,dist));
      float sh=shadowAt(vW,vec3(0.,1.,0.));
      // 太陽のきらめき：広いつやと、つぶの光
      vec3 H=normalize(uSun+V); float nh=sat(dot(N,H)); vec4 fz=nz(vec3(q*1.35+a*.02,uTime*.11)); vec3 Nf=normalize(N+vec3(fz.r,0.,fz.g)*.085); float nf=sat(dot(Nf,H));
      float sp=smoothstep(.18,.55,fz.a+.35*b.x); // 光る所をまばらにして、白いかたまりにしない
      float gl=pow(nf,900.)*sp*(5.+9.*uGlit)+pow(nf,120.)*sp*(.16+.5*uGlit)+pow(nh,90.)*.05; vec3 spark=uSunCol*gl*sh*(.1+F)*.8;
      // 水そのものの、うすい色
      float path=dep*(1.+.8/max(V.y,.16)); float tb=(1.-exp(-path*.62))*.42; vec3 body={oklch(.64,.062,192)}*(ambient(vec3(0.,1.,0.))*.62+uSunCol*.075*(.35+.65*sh));
      // ふちの泡：とぎれとぎれの細い線
      float br=a.x*.5+b.y*.5, e=shore+br*.05+.012*sin(uTime*.8+a.y*9.); vec4 bub=texture(tCell,vec3(q*1.55+a*.05,uTime*.03));
      float lace=smoothstep(.34,.08,bub.g)*.65+smoothstep(.3,.1,bub.r)*.35, foam=smoothstep(.075,.03,e)*smoothstep(.0,.02,dep)*smoothstep(-.35,.3,b.x+a.y)*.75*(.45+.8*lace);
      foam+=smoothstep(.02,.0,abs(e-.15-.02*sin(uTime*.5)))*smoothstep(.05,.5,a.x+b.y*.5)*lace*.34;
      if(uFallP.z>0.){ float ff=smoothstep(uFallP.z*1.5,uFallP.z*.25,fd+br*.35); foam+=ff*(lace*1.05+ff*ff*.35); }
      foam=min(foam+min(crest*1.5,1.)*.34*(.55+.7*lace),.85); vec3 fc={oklch(.95,.018,205)}*(ambient(vec3(0.,1.,0.))*.72+uSunCol*.2*sh);
      // 波の表と裏の明るさのちがい（すきとおった水でも、面があると分かる）
      float fa=dot(rs,sd)+rg*1.7; F=sat(F+max(fa,0.)*.55*smoothstep(0.,.04,dep)); tb=sat(tb+max(-fa,0.)*.9*smoothstep(0.,.05,dep));
      float al=1.-(1.-F)*(1.-tb); vec3 c=refl*F+body*tb*(1.-F); c=mix(c,fc,foam); al=mix(al,1.,foam); c+=spark;
      vec3 fo=fogged(c/max(al,.02),vW)*al; oC=vec4(mix(c,fo,smoothstep(.0,.1,al)),al);
    }`,
  });
  const mesh = new THREE.Mesh(geo, m); mesh.frustumCulled = false; mesh.renderOrder = 5; mesh.name = 'water'; mesh.userData.sem = { one: 'water' };
  let now = 0, next = 0;
  return {
    mesh, uniforms: u, map, level, cells, triangles: I.length / 3, bounds: [[bb[0], level - 0.25, bb[1]], [bb[2], level + 0.01, bb[3]]],
    update(dt) { now += dt; u.uNow.value = now; let n = 0; for (let i = 0; i < RINGS; i++) if (now - ring[i].z < 3.2) n = i + 1; u.uRN.value = n; },
    // 輪を1つ足す。すぐ近く・すぐ後なら新しくせず強める。いっぱいなら一番弱った輪を使い回す
    splash(x, z, f = 0.6) {
      f = Math.min(1, Math.max(0.12, f)); if (hAt(x, z) > level) return false;
      for (const r of ring) if (now - r.z < 0.16 && (r.x - x) ** 2 + (r.y - z) ** 2 < 0.06) { r.w = Math.min(1.15, Math.hypot(r.w, f * 0.6)); return true; }
      let b = -1, w = 1e9; for (let i = 0; i < RINGS; i++) { const a = now - ring[i].z, k = a > 3.2 ? -1 + i * 1e-3 : ring[i].w * Math.exp(-a * 1.05); if (k < w) { w = k; b = i; } }
      if (w > f) return true; // 今ある輪のほうが目立つときは足さない
      ring[b].set(x, z, now, f); next++; u.uRN.value = Math.max(u.uRN.value, b + 1); return true;
    },
    get rings() { return ring.filter((r) => now - r.z < 3.2).length; }, get splashes() { return next; },
    dispose() { geo.dispose(); m.dispose(); if (own) map.dispose(); },
  };
}
