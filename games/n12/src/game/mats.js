// sky, light field and toy material shared by everything
import * as THREE from 'three';
export const lin = h => new THREE.Color(h);
const V4 = (n, w = 0) => Array.from({ length: n }, () => new THREE.Vector4(0, -99, 0, w));
export const NL = 8, SD = 48, NR = 6; // lamps, size of the wrapping ripple/paint window
export const WAVES = [[.29, .96, .40, .120, .95], [-.80, .60, .66, .075, 1.30], [.89, .45, 1.05, .045, 1.75], [-.20, -.98, 1.75, .022, 2.35]]; // dx dz k amp w
export const MAP = { x0: -60, z0: -130, w: 120, d: 220 }; // shore-distance map
export const NS = 8; // places where the water is clear enough to look into
export const G = {
  uTime: { value: 0 }, uLit: { value: 1 }, uNight: { value: 0 }, uGlow: { value: .3 }, uTwi: { value: new THREE.Color(.1, .15, .4) }, uSunW: { value: new THREE.Vector3(-.5, .75, .45).normalize() },
  uSkyT: { value: lin(0x3fa4f0) }, uSkyM: { value: lin(0x9fdcff) }, uSkyH: { value: lin(0xfff0cf) }, uSunG: { value: new THREE.Vector3(.2, .2, -1).normalize() }, uSunGC: { value: lin(0xffc070) }, uFog: { value: .006 },
  uScroll: { value: new THREE.Vector2() }, uSea: { value: 1 }, uBeam: { value: new THREE.Vector4(0, 8, -108, 0) }, uBeamD: { value: new THREE.Vector4(0, 1, .995, 60) }, uLamp: { value: V4(NL) }, uLampC: { value: Array.from({ length: NL }, () => new THREE.Vector3()) },
  uRing: { value: V4(NR) }, uRingC: { value: Array.from({ length: NR }, () => new THREE.Vector3(1, .8, .5)) }, // rings of light on the water: x z radius strength
  uSee: { value: Array.from({ length: 8 }, () => new THREE.Vector4(0, 0, 1, 0)) }, tC: { value: null }, tN: { value: null }, tShore: { value: null }, uRain: { value: 0 }, uStar: { value: 0 }, uCalm: { value: new THREE.Vector4(0, 0, 4, 0) }, // where the sea lies still: x z radius amount
};
const wv = WAVES.map(([a, b, k, A, w]) => `h+=${A.toFixed(3)}*sin(dot(q,vec2(${(a * k).toFixed(4)},${(b * k).toFixed(4)}))+uTime*${w.toFixed(2)});`).join(''), wg = WAVES.map(([a, b, k, A, w]) => `g+=${(A * k).toFixed(4)}*vec2(${a.toFixed(2)},${b.toFixed(2)})*cos(dot(q,vec2(${(a * k).toFixed(4)},${(b * k).toFixed(4)}))+uTime*${w.toFixed(2)});`).join('');
export const COMMON = /* glsl */`
uniform vec4 uCalm; uniform float uTime,uLit,uNight,uGlow,uFog,uSea,uStar,uRain; uniform vec2 uScroll; uniform vec3 uTwi,uSunW,uSkyT,uSkyM,uSkyH,uSunG,uSunGC; uniform vec4 uBeam,uBeamD; uniform vec4 uLamp[${NL}]; uniform vec3 uLampC[${NL}]; uniform sampler2D tC,tN,tShore;
float hash21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 skyCol(vec3 d){float y=max(d.y,0.);vec3 c=mix(mix(uSkyH,uSkyM,smoothstep(0.,.13,y)),uSkyT,smoothstep(.05,.55,y));float s=max(dot(d,uSunG),0.);return c+uSunGC*(pow(s,7.)*.22+pow(s,70.)*.50);}
float shore(vec2 p){return texture2D(tShore,(p-vec2(${MAP.x0.toFixed(1)},${MAP.z0.toFixed(1)}))/vec2(${MAP.w.toFixed(1)},${MAP.d.toFixed(1)})).r;}
float calm(vec2 p){float R=uCalm.z;return uCalm.w*smoothstep(R*1.22+1.4,R*.86,length(p-uCalm.xy));}
float waveH(vec2 q){float h=0.;${wv}return h*uSea;}
vec2 waveG(vec2 q){vec2 g=vec2(0.);${wg}return g*uSea;}
// night takes the colour out of the world; wherever a lamp or the lighthouse beam reaches, the day comes back
float lightField(vec3 p,out vec3 pul){pul=vec3(0.);float l=uLit;
 for(int i=0;i<${NL};i++){float r=uLamp[i].w;if(r<=0.)continue;float k=clamp(1.-length(p-uLamp[i].xyz)/r,0.,1.);k=k*k*(3.-2.*k);l+=(1.-l)*k*min(1.,dot(uLampC[i],vec3(.6)));pul+=uLampC[i]*k*k;}
 if(uBeam.w>0.){vec2 q=p.xz-uBeam.xz;float L=length(q)+.01,a=dot(q/L,uBeamD.xy);float k=smoothstep(uBeamD.z,1.,a)*exp(-L/uBeamD.w)*uBeam.w*smoothstep(9.,2.,p.y-uBeam.y*.0);l+=(1.-l)*min(k,.95);pul+=vec3(1.,.80,.50)*k*.75;}
 return l;}
vec3 grade(vec3 c,float lit){float l=dot(c,vec3(.2126,.7152,.0722));vec3 t=mix(vec3(l),c,.66)*uTwi*mix(vec3(.80,.92,1.34),vec3(1.40,1.10,1.02),smoothstep(.04,.60,l));return mix(t,c,lit);}
vec3 fogged(vec3 c,vec3 wp){vec3 d=wp-cameraPosition;float L=length(d);float f=1.-exp(-max(L-14.,0.)*uFog);return mix(c,skyCol(normalize(vec3(d.x,max(d.y*.4,0.)+L*.012,d.z))),f);}
`;
// night sky, also used to find the stars again in a calm sea (fragment only)
export const STARS = /* glsl */`
vec3 stars(vec3 d){float up=smoothstep(.015,.25,d.y); float mw=exp(-pow((d.x*.55+d.y*.35+d.z*.25-.10)*3.2,2.)); vec3 q3=vec3(0.);
  for(int k=0;k<2;k++){float sc=k==0?26.:52.; vec2 q=vec2(atan(d.x,-d.z)*(k==0?82.:163.)*.31830989,asin(clamp(d.y,-1.,1.))*sc*1.15),i=floor(q); float h=hash21(i+float(k)*31.); vec2 o=vec2(hash21(i+7.),hash21(i+13.))*.7+.15; float r=length(fract(q)-o); float th=k==0?.74:.80-.35*mw; float a=step(th,h)*(.5+.5*sin(uTime*(.8+h*2.)+h*50.)*.7+.15); vec3 sc3=mix(vec3(1.,.86,.72),vec3(.74,.86,1.),hash21(i+3.)); q3+=a*sc3*(smoothstep(k==0?.10:.075,.0,r)*(k==0?1.6:.8)+(k==0?exp(-r*r*60.)*.25:0.));}
  float n=(texture2D(tN,d.xy*.5+.1,1.).b+texture2D(tN,d.zy*.5+.4,1.).b)*.35+texture2D(tN,d.xz*1.1,1.).b*.3; return q3*up*uStar+mw*up*uStar*vec3(.20,.16,.42)*(.25+n*n*1.5)*.55;}
`;
export function patch(m, { pars = '', vpars = '', vert = '', frag = {}, uni = {}, key }) {
  m.onBeforeCompile = s => { Object.assign(s.uniforms, G, uni); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + vpars).replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n' + vert); let f = s.fragmentShader.replace('#include <common>', '#include <common>\n' + COMMON + pars); for (const k in frag) f = f.replace(k, frag[k]); s.fragmentShader = f; if (uni.__v) s.vertexShader = uni.__v.value(s.vertexShader); };
  m.customProgramCacheKey = () => key; return m;
}
const TOY_VP = `attribute vec4 aCol,aMat; varying vec4 vC,vMt; varying vec3 vWp,vLp;`, TOY_V = `vLp=position; vC=aCol; vMt=aMat; vMt.z=floor(aMat.z*255./32.+.5); vWp=worldPosition.xyz;`;
// cloth: gentle billow for sails and flags (moves along x with the wind)
const CLOTH = `uniform float uCloth,uTime; uniform vec3 uClothA;`, CLOTHV = `#include <begin_vertex>
 {float w=uCloth*(.35*sin(position.z*uClothA.x+position.y*uClothA.y-uTime*uClothA.z)+.2*sin(position.z*uClothA.x*2.1-uTime*uClothA.z*1.7+position.y*2.)); transformed.x+=w*min(1.,length(position.yz)*.8);}`;
export function toyMat({ glass = false, cloth = null, double = false, tint = false } = {}) {
  const m = new THREE.MeshStandardMaterial({ roughness: .5, metalness: 0, side: double ? THREE.DoubleSide : THREE.FrontSide, transparent: glass, depthWrite: !glass });
  const uni = { uEmis: { value: new THREE.Color(0, 0, 0) }, uTintC: { value: new THREE.Color(1, 1, 1) }, uTintK: { value: 0 }, uSelf: { value: 0 }, uGl: { value: 1 }, uAlpha: { value: 1 }, uFogK: { value: 1 }, uHaze: { value: 0 }, uSub: { value: 0 } }; m.u = uni;
  if (cloth) { uni.uCloth = { value: cloth[0] }; uni.uClothA = { value: new THREE.Vector3(cloth[1], cloth[2], cloth[3]) }; uni.__v = { value: v => v.replace('#include <begin_vertex>', CLOTHV) }; }
  return patch(m, {
    key: 'toy' + (glass ? 'g' : '') + (cloth ? 'c' : '') + (tint ? 't' : ''), uni, vpars: TOY_VP + (cloth ? CLOTH : '') + (tint ? 'attribute vec3 aTint; varying vec3 vTint;' : ''), vert: TOY_V + (tint ? 'vTint=aTint;' : ''),
    pars: `varying vec4 vC,vMt; varying vec3 vWp,vLp; uniform vec3 uEmis,uTintC; uniform float uSub,uHaze,uTintK,uSelf,uAlpha,uGl,uFogK; ${tint ? 'varying vec3 vTint;' : ''}`,
    frag: {
      '#include <color_fragment>': `vec3 alb=pow(vC.rgb,vec3(2.2)); alb=mix(alb,uTintC,uTintK); ${tint ? 'alb*=vTint;' : ''} float kind=vMt.z; if(kind>3.5&&kind<4.5){float y=vLp.y,w=fwidth(y)*.8+.002; vec3 red=mix(vec3(1.,.105,.085),vec3(.80,.05,.05),smoothstep(.1,-.5,y)); vec3 cr=mix(alb,vec3(1.,.86,.66),0.); float ln=0.; for(int i=0;i<4;i++){ln=max(ln,1.-smoothstep(.011,.011+w,abs(y-(-.24+.12*float(i)))));} red=mix(red,vec3(1.,.88,.76),ln); alb=mix(red,vec3(1.,.96,.90),smoothstep(.150-w,.150+w,y)); float pl=abs(fract((y+.02)/.13)-.5); alb=mix(alb,mix(vec3(1.,.86,.66),vec3(.72,.56,.38),smoothstep(.455,.49,pl)*.75),smoothstep(.215-w,.215+w,y));} diffuseColor.rgb=alb;`,
      '#include <roughnessmap_fragment>': 'float roughnessFactor=mix(vMt.y,.55,uTintK);', '#include <metalnessmap_fragment>': 'float metalnessFactor=vMt.x*(1.-uTintK);',
      '#include <aomap_fragment>': `float ao=vC.a; reflectedLight.indirectDiffuse*=ao*mix(vec3(1.),alb*.6+.5,1.-ao); reflectedLight.indirectSpecular*=mix(ao,1.,.25); reflectedLight.directDiffuse*=mix(ao,1.,.55);
 vec3 Vw=transformDirectionByInverseViewMatrix(geometryViewDir,viewMatrix), Nw=transformDirectionByInverseViewMatrix(geometryNormal,viewMatrix); float nv=saturate(dot(Vw,Nw));`,
      '#include <opaque_fragment>': `
 if(vMt.x>.5&&uTintK<.5){vec3 W=vec3(.3,.59,.11); outgoingLight=mix(outgoingLight,alb*dot(outgoingLight,W)/max(dot(alb,W),.05),.72);}
 if(kind>.5&&kind<1.5){float ph=nv*2.1+dot(Nw,vec3(.35,.5,.2))*1.6; vec3 ir=.5+.5*cos(6.2831*(ph*.42+vec3(.02,.36,.68))); outgoingLight*=mix(vec3(1.),ir*1.25+.28,.34); outgoingLight+=ir*pow(1.-nv,2.)*.22;}
 if(kind>1.5&&kind<2.5){vec3 R=refract(-Vw,Nw,.60); vec3 B=reflect(R,normalize(Nw.yzx*vec3(1.,.6,1.)+vec3(.15,-.7,.1))),B2=reflect(B,normalize(Nw.zxy+vec3(-.3,.2,.4)));
  float q1=.5+.5*sin(dot(B,vec3(5.2,6.4,3.1))+1.),q2=.5+.5*sin(dot(B2,vec3(-4.1,5.7,6.3))+uTime*.25),q3=.5+.5*sin(dot(R,vec3(9.,-7.,8.))); float br=q1*.55+q2*.45; vec3 deep=alb*alb*.55+alb*.10; vec3 lit=alb*1.35+.05; vec3 bodyC=mix(deep,lit,br*br*1.15); bodyC+=pow(q3*q2,7.)*vec3(1.,.96,.98)*1.3; bodyC+=pow(q1*q3,5.)*(alb.gbr*.35+alb*.3);
  vec3 fr=textureLod(envMap,reflect(-Vw,Nw),0.).rgb*(.05+.95*pow(1.-nv,4.)); float tw=pow(saturate(dot(reflect(-Vw,Nw),uSunW)),50.)*2.; outgoingLight=bodyC+min(fr,vec3(2.))*.8+tw;}
 vec3 pul; float lt=lightField(vWp,pul); lt=max(lt,uSelf); vec3 day=outgoingLight; outgoingLight=grade(outgoingLight,lt);
 outgoingLight+=pul*(alb*.34+.05)*(.55+.45*Nw.y)*uNight; outgoingLight+=uSkyM*pow(1.-nv,3.)*(.10+.55*uNight)*(alb*.5+.5)*ao; outgoingLight+=uEmis*(.05+.40*alb+1.0*pow(1.-nv,2.6))+alb*vMt.w*2.*uGlow*uGl;
 if(uSub>0.&&vWp.y<.02){float dw=(.02-vWp.y)*(1.+.6/max(.25,abs(Vw.y))); float ca=texture2D(tC,vWp.xz*.33+uTime*vec2(.03,.02)).g; vec3 wc=grade(vec3(.03,.33,.55),lt); outgoingLight=mix(outgoingLight*mix(vec3(1.),vec3(.62,.95,1.05),smoothstep(0.,.3,dw)),wc,(1.-exp(-dw*.62))*uSub); outgoingLight+=smoothstep(.22,.0,ca)*.20*lt*vec3(.6,1.,.95)*exp(-dw*.8)*smoothstep(0.,.08,dw);}
 if(uSub<=0.&&vWp.y<-.7)outgoingLight=mix(outgoingLight,grade(vec3(.014,.21,.44),uLit),smoothstep(-.7,-1.4,vWp.y));
 outgoingLight=mix(outgoingLight,fogged(outgoingLight,vWp),uFogK); if(uHaze>0.)outgoingLight=mix(outgoingLight,skyCol(normalize(vWp-cameraPosition)),uHaze);
 ${glass ? 'diffuseColor.a=saturate(.16+.8*pow(1.-nv,2.2)+dot(outgoingLight,vec3(.12)))*uAlpha;' : ''}
 #include <opaque_fragment>`,
    }
  });
}
export function skyMat() {
  return new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: G, vertexShader: 'varying vec3 vD; void main(){vD=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww;}',
    fragmentShader: COMMON + STARS + /* glsl */`varying vec3 vD; void main(){vec3 d=normalize(vD);vec3 c=skyCol(d); if(d.y<0.){vec3 pl; gl_FragColor=vec4(mix(c,grade(vec3(.014,.21,.44),uLit),smoothstep(-.02,-.10,d.y)),1.); return;}
 // sun disc / moon
 float s=dot(d,uSunG); c+=mix(vec3(1.,.93,.75)*2.4,vec3(1.,.96,.82)*1.15,uNight)*smoothstep(.99885,.99915,s);
 if(uStar>0.)c+=stars(d);
 gl_FragColor=vec4(c,1.);}` });
}
export function detailTex(n = 512) { // tileable: rg = normal, b = tone, a = speck
  const h = new Float32Array(n * n), R = new Float32Array(n * n); for (let i = 0; i < n * n; i++) R[i] = Math.random();
  const tile = (s, amp) => { const m = n / s | 0, g = new Float32Array(m * m).map(() => Math.random()); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const fx = x / s, fy = y / s, X = fx | 0, Y = fy | 0; let a = fx - X, b = fy - Y; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); const q = (i, j) => g[(X + i) % m + (Y + j) % m * m]; h[y * n + x] += amp * ((q(0, 0) * (1 - a) + q(1, 0) * a) * (1 - b) + (q(0, 1) * (1 - a) + q(1, 1) * a) * b); } };
  tile(128, 1.1); tile(64, .9); tile(32, .7); tile(16, .5); tile(8, .30);
  let lo = 1e9, hi = -1e9; for (const v of h) { lo = Math.min(lo, v); hi = Math.max(hi, v); } const D = new Uint8Array(n * n * 4), w = i => (i + n) % n;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x, dx = h[y * n + w(x + 1)] - h[y * n + w(x - 1)], dy = h[w(y + 1) * n + x] - h[w(y - 1) * n + x]; D[i * 4] = 128 + Math.max(-1, Math.min(1, dx * 5)) * 127; D[i * 4 + 1] = 128 + Math.max(-1, Math.min(1, dy * 5)) * 127; D[i * 4 + 2] = (h[i] - lo) / (hi - lo) * 255; D[i * 4 + 3] = R[(i * 7919) % (n * n)] * 255; }
  const t = new THREE.DataTexture(D, n, n, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
export function cellTex(n = 256, m = 9) { // tileable Worley: r = F1, g = F2-F1
  const D = new Uint8Array(n * n * 4), P = Array.from({ length: m * m }, () => [Math.random(), Math.random()]); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = x / n * m, v = y / n * m, X = u | 0, Y = v | 0; let a = 9, b = 9; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const q = P[(X + i + m) % m + ((Y + j + m) % m) * m], d = Math.hypot(X + i + q[0] - u, Y + j + q[1] - v); if (d < a) { b = a; a = d; } else if (d < b) b = d; } const k = (y * n + x) * 4; D[k] = Math.min(255, a * 200); D[k + 1] = Math.min(255, (b - a) * 255); D[k + 3] = 255; }
  const t = new THREE.DataTexture(D, n, n, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
