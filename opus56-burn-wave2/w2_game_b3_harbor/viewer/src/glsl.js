// glsl.js — 共通の uniform と GLSL。座標は B3 と同じ z 上向き・メートル
import * as THREE from 'three';
export const U = {
  uTime: { value: 0 }, uCam: { value: new THREE.Vector3() }, uSH: { value: Array.from({ length: 9 }, () => new THREE.Vector3()) }, uAmb: { value: 1 }, uJoy: { value: 0 }, uGrow: { value: 0 }, uClip: { value: 0 },
  tSlots: { value: null }, tObj: { value: null }, tObjS: { value: null }, tMat: { value: null }, tNoise: { value: null }, tSN: { value: null }, tSC: { value: null }, tSky: { value: null }, uObjW: { value: 1 },
  uStreet: { value: new THREE.Vector3(-26, 204.4, 6.4) }, uShipId: { value: new THREE.Vector2(-1, -1) }, uShipM: { value: new THREE.Matrix4() }, uShipQ: { value: new THREE.Vector4(1, 1, 0, 0) }, // 出港の動き / 帆の張り具合(ship1, ship2)
  uCrack: { value: new THREE.Vector4(0, 0, 0, 0) }, uBeam: { value: new THREE.Vector4(0, 0, 0, 0) }, // ひび: 中心xy, 広がり(m), 明るさ / 灯台の光: 根元xy, 向き(rad), 明るさ
  uHand: { value: new THREE.Vector4(0, 0, 0, 0) }, uHandC: { value: new THREE.Vector3(.60, .37, .17) }, uTouch: { value: new THREE.Vector4(0, 0, 0, -99) }, uFogC: { value: new THREE.Vector3(.10, .14, .25) }, uFogK: { value: .00042 }, uSee: { value: new THREE.Vector4(0, 0, 0, 0) }, uRes: { value: new THREE.Vector2(1, 1) },
};
export const COMMON = /* glsl */`
precision highp float;precision highp int;precision highp sampler2D;
uniform float uTime,uAmb,uJoy,uGrow,uClip,uObjW;uniform vec3 uCam;uniform vec3 uSH[9];uniform sampler2D tSlots,tObj,tObjS,tMat,tNoise,tSN,tSC,tSky;uniform vec3 uStreet;uniform vec2 uShipId;uniform mat4 uShipM;uniform vec4 uShipQ,uCrack,uBeam,uHand,uTouch;uniform vec3 uHandC,uFogC;uniform float uFogK;
#define PI 3.14159265
#define sat(x) clamp(x,0.,1.)
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
vec3 irr(vec3 n){return max(vec3(.0),uSH[0]*.282095+uSH[1]*.488603*n.y+uSH[2]*.488603*n.z+uSH[3]*.488603*n.x+uSH[4]*1.092548*n.x*n.y+uSH[5]*1.092548*n.y*n.z+uSH[6]*.315392*(3.*n.z*n.z-1.)+uSH[7]*1.092548*n.x*n.z+uSH[8]*.546274*(n.x*n.x-n.y*n.y))*uAmb;}
vec3 sky(vec3 d){float a=atan(d.x,d.y)/(2.*PI);float v=acos(clamp(d.z,-1.,1.))/PI/.56;return exp2(texture(tSky,vec2(fract(a),1.-min(v,.999))).rgb*12.5-8.)*uAmb;}
vec3 beam(vec3 p,vec3 n){if(uBeam.w<.001)return vec3(0.);vec2 d=p.xy-uBeam.xy;float r=length(d);float a=atan(d.y,d.x)-uBeam.z;a=abs(mod(a+PI,2.*PI)-PI);float k=exp(-a*a*90.)+.35*exp(-a*a*900.);return vec3(1.62,.95,.42)*k*uBeam.w*smoothstep(4.,40.,r)*exp(-r*.0012)*(.35+.65*sat(n.z*.6+.6));}
vec3 haze(vec3 c,vec3 p){float d=distance(p,uCam);return mix(c,uFogC*uAmb,1.-exp(-d*uFogK));}
`;
export const VERT_OUT = `layout(location=0) out highp vec4 oC;\n`;
export function mat({ vs, fs, uniforms = {}, opts = {} }) {
  return new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: COMMON + vs, fragmentShader: COMMON + VERT_OUT + fs, uniforms: { ...U, ...uniforms }, toneMapped: false, ...opts });
}
export function noiseTex(R = 256) { // R=値ノイズ3段, G/B=その勾配, A=細かい粒
  const f = new Float32Array(R * R), rnd = (x, y, s) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s, 1103515245) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); h = Math.imul(h ^ h >>> 16, 2654435761 | 0); return ((h ^ h >>> 15) >>> 0) / 4294967296; };
  for (const [cells, amp, s] of [[16, .55, 1], [32, .275, 2], [64, .1375, 3]]) { const st = R / cells; for (let y = 0; y < R; y++) for (let x = 0; x < R; x++) { const gx = x / st, gy = y / st, i = Math.floor(gx), j = Math.floor(gy), q = t => t * t * t * (t * (t * 6 - 15) + 10), u = q(gx - i), v = q(gy - j), m = cells; const a = rnd(i % m, j % m, s), b = rnd((i + 1) % m, j % m, s), c = rnd(i % m, (j + 1) % m, s), d = rnd((i + 1) % m, (j + 1) % m, s); f[y * R + x] += amp * ((a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v) * 2 - 1); } }
  const D = new Uint8Array(R * R * 4), g = (x, y) => f[((y + R) % R) * R + (x + R) % R], cl = v => Math.max(0, Math.min(255, Math.round(v * 255))); // 勾配の単位: 1升(=R/16画素)あたり
  for (let y = 0; y < R; y++) for (let x = 0; x < R; x++) { const o = (y * R + x) * 4; D[o] = cl(.5 + .5 * g(x, y)); D[o + 1] = cl(.5 + (g(x + 1, y) - g(x - 1, y)) * 8 / 8); D[o + 2] = cl(.5 + (g(x, y + 1) - g(x, y - 1)) * 8 / 8); D[o + 3] = cl(rnd(x, y, 9)); }
  const t = new THREE.DataTexture(D, R, R, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
