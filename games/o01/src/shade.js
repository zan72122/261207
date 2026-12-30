// 光と空気：全ての物が同じ太陽・霧・舞台の灯りを共有する
import { MeshLambertMaterial, ShaderMaterial, Color, Vector3, Vector4, DataTexture, RGBAFormat, RepeatWrapping, LinearFilter, LinearMipmapLinearFilter, DoubleSide, FrontSide, AdditiveBlending, NormalBlending, CustomBlending, OneFactor, OneMinusSrcAlphaFactor } from 'three';
function noiseTex() {
  const N = 128, d = new Uint8Array(N * N * 4), L = [];
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let c = 0; c < 4; c++) { const o = []; for (let q = 0; q < 4; q++) { const n = 4 << q, a = new Float32Array(n * n); for (let i = 0; i < a.length; i++) a[i] = r(); o.push([n, a]); } L.push(o); }
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) for (let c = 0; c < 4; c++) { let v = 0, w = 0, g = 1; for (const [n, a] of L[c]) { const u = x / N * n, t = y / N * n, i = u | 0, j = t | 0; let f = u - i, h = t - j; f = f * f * (3 - 2 * f); h = h * h * (3 - 2 * h); const p = (X, Y) => a[(X % n) + (Y % n) * n]; v += g * ((p(i, j) * (1 - f) + p(i + 1, j) * f) * (1 - h) + (p(i, j + 1) * (1 - f) + p(i + 1, j + 1) * f) * h); w += g; g *= .55; } d[(y * N + x) * 4 + c] = v / w * 255; }
  const t = new DataTexture(d, N, N, RGBAFormat); t.wrapS = t.wrapT = RepeatWrapping; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
const u = v => ({ value: v });
export const U = {
  uT: u(0), uBeat: u(0), uPulse: u(0), uSway: u(1), uNoise: u(null), uFog: u(new Color()), uFogSun: u(new Color()), uFogD: u(.02), uMist: u(0), uMistC: u(new Color()),
  uSun: u(new Vector3(0, 1, 0)), uSunC: u(new Color()), uRimC: u(new Color()), uDap: u(.5), uStage: u(new Vector4(0, 3, 0, 0)), uStageC: u(new Color(1, .62, .3)), uBloom: u(0), uDay: u(0),
  uSkyT: u(new Color()), uSkyH: u(new Color()), uSkyS: u(new Color()), uStar: u(0), uMoon: u(0), uMoA: u(new Color()), uMoB: u(new Color()), uMoK: u(0),
};
export function initShade() { U.uNoise.value = noiseTex(); }
export const PARS = `
uniform float uT,uBeat,uPulse,uSway,uFogD,uMist,uDap,uBloom,uDay,uStar,uMoon,uMoK; uniform sampler2D uNoise; uniform vec3 uFog,uFogSun,uMistC,uSun,uSunC,uRimC,uStageC,uSkyT,uSkyH,uSkyS,uMoA,uMoB; uniform vec4 uStage;
vec3 air(vec3 c, vec3 wp){ vec3 v=wp-cameraPosition; float d=length(v); float e=max(d-9.,0.); float f=1.-exp(-pow(e*uFogD,1.25)); vec3 dir=v/d; float s=pow(max(dot(dir,uSun),0.),5.); 
 float m=uMist*exp(-max(wp.y,0.)*.55)*(1.-exp(-max(d-7.,0.)*.06))*(.55+.9*texture2D(uNoise,wp.xz*.018+vec2(uT*.006,uT*.004)).r); vec3 fc=mix(uFog,uFogSun,s); c=mix(c,fc,f); return mix(c,uMistC,clamp(m,0.,.92)); }
vec3 mood(vec3 c,vec3 wp,float k){ float n=texture2D(uNoise,wp.xz*.043+.37).g*.75+texture2D(uNoise,wp.xz*.21+wp.y*.13).r*.25; float l=dot(c,vec3(.34,.6,.06)); vec3 m=mix(uMoA,uMoB,smoothstep(.47,.63,n+l*.10))*l*2.5; return mix(c,m,uMoK*k*(.72+.28*smoothstep(.35,.6,n))); }
float dapple(vec3 wp){ vec2 p=wp.xz-uSun.xz/max(uSun.y,.25)*wp.y; float n=texture2D(uNoise,p*.034+vec2(uT*.004,0.)).r*.6+texture2D(uNoise,p*.09-vec2(uT*.007,uT*.005)).g*.4; return mix(1.,smoothstep(.40,.58,n),uDap); }
`;
const VP = `
vec4 wp=vec4(transformed,1.);
#ifdef USE_INSTANCING
wp=instanceMatrix*wp;
#endif
wp=modelMatrix*wp;
#ifdef SWAY
{ float hh=SWAYH; float ph=wp.x*.35+wp.z*.27; float g=texture2D(uNoise,wp.xz*.02+vec2(uT*.03,uT*.017)).b-.5; float b=sin(uBeat*3.14159+ph*.2); wp.xz+=(vec2(b,.35*b)*.055*uPulse+vec2(g,g*.7)*.5*uSway+vec2(sin(uT*2.1+ph*3.),cos(uT*1.7+ph*2.))*.02*uSway)*hh; }
#endif
vWP=wp.xyz; vec4 mvPosition=viewMatrix*wp; gl_Position=projectionMatrix*mvPosition;`;
let nid = 0;
// o: sway(高さの式), fuzz(毛のふち), leaf(透ける葉), vert/frag(追加コード), double, glow
export function lam(o = {}) {
  const m = new MeshLambertMaterial({ vertexColors: o.vc !== false, side: o.double ? DoubleSide : FrontSide, transparent: !!o.transparent });
  if (o.color) m.color.set(o.color); m.fog = false;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U, o.uniforms || {});
    s.vertexShader = (o.sway ? `#define SWAY\n#define SWAYH ${o.sway}\n` : '') + PARS.replace(/vec3 air[\s\S]*/, '') + 'varying vec3 vWP; varying vec3 vWN;' + (o.vpars || '') + '\n' + s.vertexShader
      .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + (o.vnorm || ''))
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (o.vert || ''))
      .replace('#include <project_vertex>', VP + (o.vend || '') + '\nvec3 wn_=objectNormal;\n#ifdef USE_INSTANCING\nwn_=mat3(instanceMatrix)*wn_;\n#endif\nvWN=normalize(mat3(modelMatrix)*wn_);')
      .replace('#include <worldpos_vertex>', '#if defined(USE_SHADOWMAP)||defined(USE_ENVMAP)\nvec4 worldPosition=wp;\n#endif');
    s.fragmentShader = (o.leaf ? '#undef DOUBLE_SIDED\n' : '') + PARS + 'varying vec3 vWP; varying vec3 vWN;' + (o.fpars || '') + '\n' + s.fragmentShader
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + (o.frag || ''))
      .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
 float dp=dapple(vWP); reflectedLight.directDiffuse*=dp; vec3 V_=normalize(cameraPosition-vWP), N_=normalize(vWN)${o.double && !o.leaf ? '*(gl_FrontFacing?1.:-1.)' : ''}; float ndl=dot(N_,uSun);
 ${o.leaf ? 'reflectedLight.directDiffuse+=diffuseColor.rgb*uSunC*dp*(pow(max(dot(-V_,uSun),0.),3.)*.9+max(-ndl,0.)*.28)*vec3(1.05,1.1,.45);' : 'reflectedLight.directDiffuse+=diffuseColor.rgb*uSunC*dp*smoothstep(-.55,.25,ndl)*(1.-max(ndl,0.))*.12;'}
 { vec3 sl=uStage.xyz-vWP; float sd=length(sl); reflectedLight.directDiffuse+=diffuseColor.rgb*uStageC*uStage.w*(max(dot(N_,sl/sd)*.7+.3,0.))/(1.+sd*sd*.026); }`)
      .replace('#include <opaque_fragment>', `${o.fuzz ? `{ float fr=pow(1.-max(dot(N_,V_),0.),2.6); float fz=texture2D(uNoise,vWP.xy*1.9+vWP.zx*1.3).r; outgoingLight+=(uRimC*(.35+.65*smoothstep(-.3,.6,ndl))+diffuseColor.rgb*.35)*fr*${(+o.fuzz).toFixed(2)}*(.7+.6*fz); }` : ''}${o.post || ''}
 outgoingLight=air(outgoingLight,vWP);
#include <opaque_fragment>`);
  };
  const key = 'k' + (o.key || nid++); m.customProgramCacheKey = () => key; return m;
}
// 光るもの・空・水など、独自の描き方をする物
export function raw(o) {
  return new ShaderMaterial({ uniforms: { ...U, ...(o.uniforms || {}) }, vertexShader: PARS.replace(/vec3 air[\s\S]*/, '') + o.v, fragmentShader: PARS + o.f, transparent: !!o.transparent, depthWrite: o.depthWrite ?? !o.transparent, depthTest: o.depthTest ?? true, side: o.side ?? 0, ...(o.pre ? { blending: CustomBlending, blendSrc: OneFactor, blendDst: OneMinusSrcAlphaFactor } : { blending: o.add ? AdditiveBlending : NormalBlending }) });
}
