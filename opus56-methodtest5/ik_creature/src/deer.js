// 大鹿の描画：皮膚メッシュ＋実体の毛（1本ずつ曲がった刃の形の立体。カメラを向く板ではない）
import * as THREE from 'three'; import { partGeo } from './load.js'; import { litMat, U, NCAP } from './gfx.js'; import { okl, PAL, P, linToOklab, oklabToLin } from './oklch.js';
import { BONES, BI, J, bindMatrices, V, EYE } from './core/rig.js'; import { vnoise } from './core/terrain.js';
const ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const lab = n => { const [L, C, H] = PAL[n]; return [L, C * Math.cos(H * Math.PI / 180), C * Math.sin(H * Math.PI / 180)]; }; const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const K = Object.fromEntries(['coat', 'coatDark', 'coatPale', 'coatRed', 'mane', 'leg', 'face', 'muzzle', 'muzzlePale'].map(n => [n, lab(n)]));
// 毛色（OKLab で混ぜる）。t=タグ8値, p=静立姿勢の位置
const EA = (() => { const v = V(.86, -.42, -.30).normalize(); return v.toArray(); })(), EB = V(.40, .16, .90).normalize().cross(V(...EA)).normalize().toArray();
export function coatLab(t, p, part) {
  let c = K.coat; const n = vnoise(p[0] * 9 + 3, p[1] * 11 + p[2] * 7) - .5, n2 = vnoise(p[0] * 34, p[1] * 40 + p[2] * 28) - .5;
  c = mix(c, K.coatRed, ss(1.25, 1.48, p[1]) * .8);                                      // 背は赤みが強い
  c = mix(c, K.coatDark, .34 * ss(.016, .0, Math.abs(p[2])) * ss(1.40, 1.46, p[1]) * ss(.6, .4, p[0]));   // 背筋の暗い線
  if (part === 'body') { const flank = ss(1.36, 1.18, p[1]) * ss(.80, .98, p[1]) * ss(.45, .2, p[0]) * ss(-.62, -.35, p[0]); c = mix(c, K.coatPale, .20 * flank); c = mix(c, K.leg, .30 * ss(-.45, -.62, p[0]) * ss(1.25, .95, p[1]));
    c = mix(c, K.coatDark, t[3] * .62); c = mix(c, K.mane, ss(.08, .95, t[2] + n * .5) * .88); c = mix(c, K.leg, Math.min(1, t[1] * .82));
    const inner = ss(.13, .07, Math.abs(p[2])) * ss(.98, .80, p[1]) * ss(.45, .7, p[1]); c = mix(c, K.coatPale, inner * .45 * (p[0] < 0 ? 1 : .6));
    c = mix(c, K.coatDark, ss(.15, .5, t[7]) * ss(.95, .6, t[7]) * .55); c = mix(c, mix([.80, .014, .048], [.72, .042, .082], Math.min(1, ss(1.20, 1.40, p[1]) * .7 + ss(.95, .6, t[7]) * .5)), ss(.42, .85, t[7]));      // 尻の白斑と暗い縁取り
    if (t[5] > .3) c = mix(c, K.coatRed, .7);
  } else if (part === 'head') {
    const u = (p[0] - J.poll[0]) * .814 - (p[1] - J.poll[1]) * .581, up = (p[0] - J.poll[0]) * .581 + (p[1] - J.poll[1]) * .814;
    c = mix(c, K.face, .85); c = mix(c, K.coatDark, .55 * ss(.03, .07, up) * ss(.30, .10, u)); c = mix(c, K.mane, .7 * ss(.04, -.03, u)); const d = Math.hypot(p[0] - 1.115, p[1] - 1.838, Math.abs(p[2]) - .076);
    c = mix(c, K.coatPale, .10 * ss(.060, .034, d)); c = mix(c, K.coatDark, .5 * ss(.27, .36, u)); c = mix(c, K.muzzlePale, t[7] * .85); { const X = p[0] - EYE[0], Y = p[1] - EYE[1], Z = Math.abs(p[2]) - EYE[2], q = Math.hypot((X * EA[0] + Y * EA[1] + Z * EA[2]) / .0215, (X * EB[0] + Y * EB[1] + Z * EB[2]) / .0116); if (Math.hypot(X, Y, Z) < .045) { c = mix(c, K.coatPale, .12 * ss(3.4, 2.0, q) * ss(1.3, 1.9, q)); c = mix(c, [.20, .018, .022], .92 * ss(1.75, 1.15, q)); } }   // 目のふち：黒い皮膚の輪と、その外の淡い毛
    c = mix(c, K.muzzle, Math.min(1, t[4] * 1.1)); c = mix(c, K.muzzle, ss(.35, .9, t[5]));
  } else if (part === 'ear') { c = mix(K.face, K.coatDark, .3 * t[4] + .4 * ss(.8, 1, t[3])); if (t[2] > .5) { c = mix(c, K.coatPale, .85 - .45 * t[4]); c = mix(c, [.30, .030, .050], .75 * ss(.55, .05, t[3]) * ss(.5, .0, Math.cbrt(t[4]))); } }   // 耳の奥は暗い
  else if (part === 'lid') c = mix(K.face, K.muzzle, .55);
  return [c[0] + n * .045 + n2 * .03, c[1], c[2]];
}
const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const SKIN_GLSL = `uniform highp sampler2D uBone; mat4 bM(float i){int s=textureSize(uBone,0).x,j=int(i)*4;int x=j%s,y=j/s;return mat4(texelFetch(uBone,ivec2(x,y),0),texelFetch(uBone,ivec2(x+1,y),0),texelFetch(uBone,ivec2(x+2,y),0),texelFetch(uBone,ivec2(x+3,y),0));}`;
const lerpN = (a, b, t) => a + (b - a) * t;
function strandGeo(seg) { const p = [], ix = []; for (let i = 0; i < seg; i++) { const y = i / seg; p.push(-.5, y, 0, .5, y, 0); } p.push(0, 1, 0); for (let i = 0; i < seg - 1; i++) { const a = i * 2; ix.push(a, a + 1, a + 3, a, a + 3, a + 2); } const a = (seg - 1) * 2; ix.push(a, a + 1, a + 2); const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(new Array(p.length).fill(0).map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setIndex(ix); return g; }

export class Deer {
  constructor(bin, { fur = 1, cast } = {}) {
    this.group = new THREE.Group(); this.bin = bin; this.bones = BONES.map(() => { const b = new THREE.Bone(); b.matrixAutoUpdate = b.matrixWorldAutoUpdate = false; return b; });
    this.sk = new THREE.Skeleton(this.bones, bindMatrices().map(m => m.invert())); this.sk.computeBoneTexture(); this.bu = { uBone: { value: this.sk.boneTexture } }; this.mesh = {};
    const std = o => new THREE.MeshStandardMaterial({ roughness: .8, metalness: 0, vertexColors: true, ...o });
    for (const n of Object.keys(bin.meta.parts)) {
      const g = partGeo(bin, n); this.colorize(g, n); let mat;
      const wet = `diffuseColor.rgb*=1.;`;
      if (n === 'antler') mat = litMat(std({ roughness: .55 }), { vertPars: 'attribute vec4 tagA;varying vec4 vT;varying vec3 vB;', vert: 'vT=tagA;vB=position;', fragPars: 'varying vec4 vT;varying vec3 vB;', rough: 'roughnessFactor=mix(.78,.34,vT.w);', ao: 'mix(1.,smoothstep(.2,.75,vT.y),.35)' });
      else if (n === 'hoof') mat = litMat(std({ roughness: .42 }), { vertPars: 'varying vec3 vB;', vert: 'vB=position;', fragPars: 'varying vec3 vB;', color: 'float gr=sin(vB.y*420.+sin(vB.x*60.)*1.2+sin(vB.z*90.));diffuseColor.rgb*=.96+.05*gr;diffuseColor.rgb=mix(diffuseColor.rgb*vec3(1.55,1.30,1.0),diffuseColor.rgb,smoothstep(.0,.020,vB.y));', rough: 'roughnessFactor=mix(.75,.40,smoothstep(.0,.05,vB.y));' });
      else if (n === 'eye') mat = litMat(new THREE.MeshPhysicalMaterial({ roughness: .30, clearcoat: 1, clearcoatRoughness: .02, color: 0xffffff, envMapIntensity: .10 }), { vertPars: 'attribute vec4 tagA;varying vec4 vT;', vert: 'vT=tagA;', fragPars: 'varying vec4 vT;', color: `vec2 q=(vT.yz-.5)*2.; float r=length(q), f=vT.w*2.-1.; float pup=length(q*vec2(1.05,2.0)); vec3 iris=mix(vec3(.016,.007,.003),vec3(.075,.030,.010),smoothstep(.30,.62,r)*(.75+.25*sin(atan(q.y,q.x)*46.))); vec3 col=mix(vec3(.0035,.003,.0045),iris,smoothstep(.55,.68,pup)); col=mix(col,vec3(.010,.007,.006),smoothstep(.60,.78,r)); diffuseColor.rgb=col;`, trans: '{ vec3 rf=reflect(-Vw,Nw); float w=dot(rf,normalize(vec3(uSun.x,1.1,uSun.z)))+.012*sin(rf.x*30.); reflectedLight.directSpecular+=vec3(1.15,1.2,1.25)*smoothstep(.955,.975,w)*mix(.35,1.,sv); }', cap: false });
      else mat = litMat(std({ roughness: n === 'head' ? .8 : .95, side: n === 'ear' ? THREE.DoubleSide : THREE.FrontSide }), {
        vertPars: 'attribute vec4 tagA,tagB;varying vec4 vA,vBt;varying vec3 vO;', vert: 'vA=tagA;vBt=tagB;vO=position;' + (n === 'head' || n === 'body' ? 'transformed-=normal*min(.0035,tagA.x*.02+tagB.x*.0011);' : ''), fragPars: 'varying vec4 vA,vBt;varying vec3 vO; float hh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);} float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}',
        color: n === 'head' ? 'float wetN=vBt.x;float cb=vn(vO.xz*620.+vO.y*300.)*.6+vn(vO.xy*1100.)*.4;diffuseColor.rgb*=mix(.72,.75+.5*cb,wetN);' : 'diffuseColor.rgb*=mix(.66,.94,vBt.x);', rough: n === 'head' ? 'roughnessFactor=mix(.9,.22+.18*cb,max(vBt.x,vBt.y*.6));' : '',
        normal: n === 'ear' ? 'normal=normalize(vNormal);' : n === 'head' ? 'if(vBt.x>.05){float e=.0006;float c0=vn(vO.xz*620.+vO.y*300.),c1=vn((vO.xz+vec2(e,0.))*620.+vO.y*300.),c2=vn((vO.xz+vec2(0.,e))*620.+vO.y*300.);normal=normalize(normal+(viewMatrix*vec4(c1-c0,0.,c2-c0,0.)).xyz*-.55*vBt.x);}' : '',
        trans: n === 'ear' ? 'reflectedLight.directDiffuse+=uSunCol*sv*vec3(.26,.115,.060)*pow(max(-dot(Nw,uSun)*sign(dot(Nw,Vw)),0.),1.2)*.22*(1.-.5*vA.x);' : '' });
      const m = new THREE.SkinnedMesh(g, mat); m.bind(this.sk, new THREE.Matrix4()); m.bindMode = 'detached'; m.frustumCulled = false; this.group.add(m); this.mesh[n] = m; cast?.(m, 1);
    }
    if (fur > 0) this.fur(fur, cast); this.capPairs = [];
  }
  colorize(g, n) {
    const c = g.attributes.position.count, C = new Float32Array(c * 3), A = g.attributes.tagA?.array, B = g.attributes.tagB?.array, X = g.attributes.position.array; const D = lab('antlerDark'), M = lab('antlerMid'), T = lab('antlerTip'), H = lab('hoof');
    for (let i = 0; i < c; i++) { const t = [0, 1, 2, 3].map(k => A[i * 4 + k] / 255).concat([0, 1, 2, 3].map(k => B[i * 4 + k] / 255)), p = [X[i * 3], X[i * 3 + 1], X[i * 3 + 2]]; let l;
      if (n === 'antler') { l = mix(mix(D, M, .35 + .4 * t[2]), mix(D, M, -.35), ss(.62, .25, t[1]) * .9 + .1); l = mix(l, M, ss(.45, .9, t[1]) * .7); l = mix(l, T, ss(.25, 1, t[3])); }
      else if (n === 'hoof') { l = [H[0] + (vnoise(p[0] * 60, p[1] * 200) - .5) * .06 + t[1] * .05, H[1], H[2]]; } else if (n === 'eye') l = [.2, 0, 0]; else l = coatLab(t, p, n); C.set(oklabToLin(...l).map(v => Math.max(0, v)), i * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(C, 3)); this.cols = this.cols || {}; this.cols[n] = C;
  }
  fur(k, cast) {
    const R = rng(7), sets = { s: [], l: [] }; const want = { body: 250000 * k, head: 66000 * k, ear: 9000 * k };
    for (const n of ['body', 'head', 'ear']) {
      const g = this.mesh[n].geometry, X = g.attributes.position.array, N = g.attributes.normal.array, F = g.attributes.aFlow.array, A = g.attributes.tagA.array, B = g.attributes.tagB.array, I = g.index.array, SI = g.attributes.skinIndex.array, SW = g.attributes.skinWeight.array, nt = I.length / 3, cum = new Float32Array(nt); let s = 0;
      for (let t = 0; t < nt; t++) { const a = I[t * 3] * 3, b = I[t * 3 + 1] * 3, c = I[t * 3 + 2] * 3, u = [X[b] - X[a], X[b + 1] - X[a + 1], X[b + 2] - X[a + 2]], v = [X[c] - X[a], X[c + 1] - X[a + 1], X[c + 2] - X[a + 2]]; const ar = Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]); const f = A[I[t * 3] * 4] / 2550; let w = f < .0012 ? 0 : 1; if (n === 'body') { w *= 1 + .8 * ss(.014, .006, f); w *= 1 + 1.3 * B[I[t * 3] * 4] / 255; if (B[I[t * 3] * 4] > 127 && X[a + 1] < .13) w *= 1.7; } if (n === 'head') w *= 1 + 1.4 * ss(.0, .25, X[a] - 1.12); s += ar * w; cum[t] = s; }
      for (let q = 0; q < want[n]; q++) {
        const r = R() * s; let a = 0, b = nt - 1; while (a < b) { const m = (a + b) >> 1; cum[m] < r ? a = m + 1 : b = m; } let u = R(), v = R(); if (u + v > 1) { u = 1 - u; v = 1 - v; } const i0 = I[a * 3], i1 = I[a * 3 + 1], i2 = I[a * 3 + 2], w = 1 - u - v, L = (Q, d, c) => Q[i0 * d + c] * w + Q[i1 * d + c] * u + Q[i2 * d + c] * v;
        const p = [L(X, 3, 0), L(X, 3, 1), L(X, 3, 2)], t = [0, 1, 2, 3].map(c => L(A, 4, c) / 255).concat([0, 1, 2, 3].map(c => L(B, 4, c) / 255)); let len = t[0] * .1; if (len < .0012) continue; if (n === 'body' && t[4] > .5 && p[1] < .125) len = lerpN(len, .021, ss(.125, .098, p[1])); const l = coatLab(t, p, n), z = R(); const leg = n === 'body' ? ss(0, 1, t[4]) : 0; if (p[1] >= .125) len *= 1 + .75 * leg;   // 脚の毛は短く寝ているが、短すぎると先だけ見えて粉のような点になる
         l[0] += (z - .5) * lerpN(.13, .045, leg); l[1] *= .9 + .2 * R(); l[2] *= .9 + .2 * R();
        const im = w >= u && w >= v ? i0 : u >= v ? i1 : i2, long = n === 'body' && (t[2] > .30 + R() * .5 && len > .034 || t[5] > .4 && len > .02);
        (long ? sets.l : sets.s).push([...p, L(N, 3, 0), L(N, 3, 1), L(N, 3, 2), L(F, 3, 0), L(F, 3, 1), L(F, 3, 2), SI[im * 4], SI[im * 4 + 1], SI[im * 4 + 2], SI[im * 4 + 3], SW[im * 4], SW[im * 4 + 1], SW[im * 4 + 2], SW[im * 4 + 3], len * (.65 + .7 * R()), n === 'ear' ? .0011 : n === 'head' ? .0009 + len * .05 : .0017 + len * .040, R(), leg > .02 && t[2] < .05 ? -leg : t[2], ...oklabToLin(...l).map(x => Math.max(0, x))]);
      }
    }
    this.coronet(R, sets.s);
    this.furMesh = {};
    for (const [key, seg] of [['s', 2], ['l', 6]]) {
      const D = sets[key], n = D.length; for (let i = n - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)), q = D[i]; D[i] = D[j]; D[j] = q; } const   // 並びを混ぜ、途中で打ち切っても全身から均等に減るようにする
        g = strandGeo(seg), at = (nm, o, d, T = Float32Array, norm = false, k = 1) => { const a = new T(n * d); for (let i = 0; i < n; i++) for (let c = 0; c < d; c++) a[i * d + c] = D[i][o + c] * k; g.setAttribute(nm, new THREE.InstancedBufferAttribute(a, d, norm)); };
      at('iP', 0, 3); at('iN', 3, 3, Int8Array, true); at('iF', 6, 3, Int8Array, true); at('iB', 9, 4, Uint8Array); at('iW', 13, 4, Uint8Array, true); at('iQ', 17, 4); at('iC', 21, 3); g.instanceCount = n;
      const vertPars = `${SKIN_GLSL} uniform vec2 uLW; attribute vec3 iP,iN,iF,iC;attribute vec4 iB,iW,iQ;varying vec3 vC,vTan,vSk;varying float vH,vM;vec3 fW; `;
      const pre = `mat4 S=bM(iB.x)*iW.x+bM(iB.y)*iW.y+bM(iB.z)*iW.z+bM(iB.w)*iW.w; mat3 S3=mat3(S); vec3 rt=(S*vec4(iP,1.)).xyz, n0=normalize(S3*normalize(iN)), f0=S3*normalize(iF); f0=normalize(f0-n0*dot(f0,n0)); float rA=iQ.z*6.2831,y=position.y,ln=iQ.x; vec3 sd=normalize(cross(n0,f0)); f0=normalize(f0+sd*(sin(rA*7.)*.30)); sd=normalize(cross(n0,f0));
 float lf=mix(${key === 'l' ? '.50,.30' : '.34,.20'},fract(iQ.z*13.)); vec3 wd=vec3(uWind.x,0.,uWind.y)*uWind.z; float gust=sin(uTime*1.7+rt.x*1.3+rt.z*.9)*.5+sin(uTime*2.9+rt.x*4.+rA)*.25;
 vec3 dr=f0*(y*cos(lf*.7))+n0*(sin(lf)*(y-.62*y*y)); ${key === 'l' ? 'dr+=vec3(0.,-1.,0.)*y*y*.42; dr+=sd*sin(y*5.+rA)*.10*y; dr+=wd*gust*.045*y*y; vec3 cl=n0*(cos(rA*3.)*.05)*y; dr+=cl;' : 'dr+=wd*gust*.012*y;'}
 vec3 tn=normalize(f0*cos(lf*.7)+n0*sin(lf)*(1.-1.24*y)${key === 'l' ? '+vec3(0.,-.84*y,0.)' : ''}); float roll=(fract(iQ.z*29.)-.5)*1.7; vec3 wv=normalize(sd*cos(roll)+n0*sin(roll)); fW=rt+dr*ln+wv*position.x*iQ.y*uLW.x*(1.-.25*y);`;
      const o = { uniforms: this.bu, vertPars, vertNormal: `${pre} objectNormal=normalize(n0*.86+tn*.12+sd*(position.x*.6+(fract(iQ.z*61.)-.5)*.75)); vC=iC; vTan=tn; vSk=n0; vH=y; vM=iQ.w;`, world: 'wP_=vec4(fW,1.);', depthPre: pre, fragPars: 'varying vec3 vC,vTan,vSk;varying float vH,vM;',
        color: 'float lg_=clamp(-vM,0.,1.);diffuseColor.rgb=vC*mix(mix(.55,.86,lg_),mix(1.14,1.05,lg_),smoothstep(0.,.8,vH));', normal: 'normal=normalize(vNormal);', shN: 'normalize(vSk)', ao: `mix(mix(.60,.88,clamp(-vM,0.,1.)),1.,smoothstep(0.,.7,vH))`,
        // Kajiya-Kay の鏡面＋逆光の透け
        trans: `{ vec3 T_=normalize(vTan); vec3 Hh=normalize(uSun+Vw); float th=dot(T_,Hh),st=sqrt(max(0.,1.-th*th)); float wr=smoothstep(-.25,.45,dot(normalize(vSk),uSun)); vec3 sC=mix(vec3(.9,.78,.62),vC*3.,.45); reflectedLight.directSpecular+=uSunCol*sv*wr*(pow(st,48.)*.050*sC+pow(st,11.)*.018*vC*3.)*smoothstep(.1,.9,vH)*(1.-.65*lg_); float bk=pow(max(dot(-Vw,uSun),0.),3.); float ed=pow(1.-abs(dot(normalize(vSk),Vw)),2.2); reflectedLight.directDiffuse+=uSunCol*sv*(vC*1.5+vec3(.05,.03,.01))*bk*ed*.42*vH; }` };
      const m = new THREE.Mesh(g, litMat(new THREE.MeshStandardMaterial({ roughness: .92, side: THREE.DoubleSide }), o)); m.frustumCulled = false; this.group.add(m); this.furMesh[key] = m; cast?.(m, 1, o);
    }
  }
  // 蹄の上縁にかぶさる毛：縁の頂点から外・下へ流す（脚の皮から生やすと蹄の張り出しに隠れてしまう）
  coronet(R, out) {
    const g = this.mesh.hoof.geometry, X = g.attributes.position.array, N = g.attributes.normal.array, SI = g.attributes.skinIndex.array, SW = g.attributes.skinWeight.array, n = X.length / 3, gb = this.mesh.body.geometry, Y = gb.attributes.position.array, A = gb.attributes.tagA.array, B = gb.attributes.tagB.array, by = new Map();
    for (let i = 0; i < n; i++) { let k = 0; for (let c = 1; c < 4; c++) if (SW[i * 4 + c] > SW[i * 4 + k]) k = c; const b = SI[i * 4 + k]; by.has(b) || by.set(b, []); by.get(b).push(i); }
    for (const [b, ids] of by) { if (!/hoof/.test(BONES[b])) continue;
      let cx = 0, cz = 0; for (const i of ids) { cx += X[i * 3]; cz += X[i * 3 + 2]; } cx /= ids.length; cz /= ids.length; const NB = 40, top = new Float32Array(NB).fill(-9), bin = i => Math.min(NB - 1, Math.floor((Math.atan2(X[i * 3 + 2] - cz, X[i * 3] - cx) / 6.28319 + .5) * NB)); for (const i of ids) top[bin(i)] = Math.max(top[bin(i)], X[i * 3 + 1]);
      const rim = ids.filter(i => X[i * 3 + 1] > .030 && X[i * 3 + 1] > top[bin(i)] - .011); let bi = 0, bd = 9; for (let i = 0; i < Y.length / 3; i++) { const d = (Y[i * 3] - cx) ** 2 + (Y[i * 3 + 1] - .11) ** 2 + (Y[i * 3 + 2] - cz) ** 2; if (B[i * 4] > 127 && d < bd) { bd = d; bi = i; } }
      const t = [0, 1, 2, 3].map(c => A[bi * 4 + c] / 255).concat([0, 1, 2, 3].map(c => B[bi * 4 + c] / 255)), pb = [Y[bi * 3], Y[bi * 3 + 1], Y[bi * 3 + 2]]; if (!rim.length) continue;
      for (let q = 0; q < 2600; q++) { const i = rim[Math.floor(R() * rim.length)], p = [X[i * 3] + (R() - .5) * .004, X[i * 3 + 1] + (R() - .3) * .004, X[i * 3 + 2] + (R() - .5) * .004], ox = p[0] - cx, oz = p[2] - cz, ol = Math.hypot(ox, oz) || 1, nn = [ox / ol * .9, .42, oz / ol * .9], nl = Math.hypot(...nn), l = coatLab(t, pb, 'body'); l[0] += (R() - .5) * .06;
        out.push([...p, ...nn.map(v => v / nl * 127), 32 + ox / ol * 45, -110, oz / ol * 45, b, 0, 0, 0, 255, 0, 0, 0, .012 + .016 * R(), .0016, R(), -1, ...oklabToLin(...l).map(x => Math.max(0, x))]); }
    }
  }
  apply(pose) {
    for (let i = 0; i < BONES.length; i++) this.bones[i].matrixWorld.copy(pose.M[i]); this.sk.update();
    // 接触影用カプセル（脚4本×2＋胴2）
    const A = U.uCapA.value, B = U.uCapB.value; let k = 0; const put = (a, ra, b, rb) => { A[k].set(a.x, a.y, a.z, ra); B[k++].set(b.x, b.y, b.z, rb); };
    for (const L of pose.legs) { const j = L.J, h = L.f.hind; put(h ? j[2] : j[2], .030, L.J[3], .032); put(L.J[3], .032, L.toe.clone().addScaledVector(L.F, -.05).addScaledVector(L.n, .03), .055); }
    const at = (b, x, y, z) => V(x, y, z).applyMatrix4(pose.M[BI[b]]); put(at('pelvis', .0, -.16, 0), .26, at('thorax', .12, -.17, 0), .30); this.capN = k; return k;
  }
}
