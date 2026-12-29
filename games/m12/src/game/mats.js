// shared light field + materials
import * as THREE from 'three';
export const F = { x0: -6.5, z0: -3.4, w: 13, d: 9, NX: 416, NZ: 288 }; F.h = F.w / F.NX;
export const SEA = -.30, POOL = -.56;
export const baseY = (x, z) => { const s = Math.max(0, -1.2 - z); return -(.07 * s + .055 * s * s) + .04 * Math.sin(x * .7 + .6) * Math.cos(z * .6); };
const lin = h => new THREE.Color(h); // THREE converts sRGB hex -> linear working space
export { lin };
export const G = { // uniforms shared by every material
  uTime: { value: 0 }, tArr: { value: null }, uTau: { value: -1 }, uPulse: { value: Array.from({ length: 8 }, () => new THREE.Vector4(1, 1, 1, 1e3)) }, uLit: { value: 0 }, uTwi: { value: new THREE.Color() }, uSunW: { value: new THREE.Vector3(.5, .8, .35).normalize() }, uGroove: { value: 0 }, uWave: { value: new THREE.Vector4(-20, 0, 0, 0) }, uChord: { value: 1e3 }, tC: { value: null }, tN: { value: null },
};
export const COMMON = /* glsl */`
uniform float uTime,uTau,uLit,uGroove,uChord; uniform sampler2D tC,tN; uniform sampler2D tArr; uniform vec4 uPulse[8]; uniform vec3 uTwi; uniform vec3 uSunW; uniform vec4 uWave;
const vec4 FD=vec4(${F.x0.toFixed(2)},${F.z0.toFixed(2)},${(1 / F.w).toFixed(8)},${(1 / F.d).toFixed(8)});
float baseY(vec2 p){float s=max(0.,-1.2-p.y);return -(.07*s+.055*s*s)+.04*sin(p.x*.7+.6)*cos(p.y*.6);}
vec2 baseG(vec2 p){float s=max(0.,-1.2-p.y);return vec2(.028*cos(p.x*.7+.6)*cos(p.y*.6),(s>0.?.07+.11*s:0.)-.024*sin(p.x*.7+.6)*sin(p.y*.6));}
float arrT(vec2 p){vec2 uv=(p-FD.xy)*FD.zw,c=clamp(uv,.004,.996);return texture2D(tArr,c).r+min(length((uv-c)/FD.zw)*.30,1.3);}
// eight coloured pulses race outward; each lifts the world one step out of the twilight
float lightField(vec2 p,out vec3 pulse){pulse=vec3(0.);if(uTau<0.)return uLit;float T=arrT(p),n=0.;for(int i=0;i<8;i++){float d=uTau-uPulse[i].w-T;n+=smoothstep(0.,.55,d);pulse+=uPulse[i].rgb*(d>0.?exp(-d*3.4):exp(d*13.));}float l=mix(uLit,max(uLit,.30),n/8.),q=uTau-uChord-T*.55;pulse+=vec3(1.,.80,.50)*(q>0.?exp(-q*2.2):exp(q*11.))*.85;return mix(l,1.,smoothstep(0.,.9,q));}
vec3 pal(float t){t=fract(t)*8.;int i=int(t),j=(i+1)%8;return mix(uPulse[i].rgb,uPulse[j].rgb,smoothstep(.02,.98,fract(t)));}
vec3 grade(vec3 c,float lit){float l=dot(c,vec3(.2126,.7152,.0722));vec3 t=mix(vec3(l),c,.74)*uTwi*mix(vec3(.80,.92,1.34),vec3(1.40,1.10,1.02),smoothstep(.04,.60,l));return mix(t,c,lit);}
float frontZ(float x){return uWave.x+.28*sin(x*.9+uTime*.7)+.16*sin(x*2.3-uTime*1.1)+.07*sin(x*5.1+uTime*1.9);}
float sheet(float b){return b>0.?uWave.y*(1.-exp(-b*3.2))+uWave.y*.70*exp(-pow((b-.50)*2.2,2.))*smoothstep(0.,.3,b):0.;}
float lace(vec2 p,float w){vec2 q=p+.10*vec2(sin(p.y*3.1+uTime*.5),cos(p.x*2.7-uTime*.4));float m=texture2D(tN,q*.09).b,a=texture2D(tC,q*.33).g,b=texture2D(tC,q.yx*.74+.31).g;w*=.35+1.1*m;return clamp((1.-smoothstep(w*.3,w,a))*(.55+.6*m)+.6*(1.-smoothstep(w*.2,w*.75,b)),0.,1.);}
float hash21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
`;
function patch(m, { pars = '', vpars = '', vert = '', frag = {}, uni = {}, key }) {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, G, uni);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + vpars).replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\n' + vert);
    let f = s.fragmentShader.replace('#include <common>', '#include <common>\n' + COMMON + pars);
    for (const k in frag) f = f.replace(k, frag[k]);
    s.fragmentShader = f; if (uni.__v) s.vertexShader = uni.__v.value(s.vertexShader);
  };
  m.customProgramCacheKey = () => key; return m;
}
const TOY_VP = `attribute vec4 aCol,aMat; varying vec4 vC,vMt; varying vec3 vWp; uniform float uPop;`;
const TOY_V = `vC=aCol; vMt=aMat; vMt.z=floor(aMat.z*255./32.+.5); vWp=worldPosition.xyz;`;
export function toyMat({ glass = false, instanced = false, tint = false, double = false, night = 0 } = {}) {
  const m = new THREE.MeshStandardMaterial({ roughness: .5, metalness: 0, side: double ? THREE.DoubleSide : THREE.FrontSide, transparent: glass, depthWrite: !glass });
  const uni = { uEmis: { value: new THREE.Color(0, 0, 0) }, uFlat: { value: 0 }, uFlatC: { value: new THREE.Color() }, uSelf: { value: 0 }, uAlpha: { value: 1 } }; m.u = uni;
  return patch(m, {
    key: 'toy' + (glass ? 'g' : '') + (tint ? 't' : ''), uni, vpars: TOY_VP + (tint ? 'attribute vec3 aTint; varying vec3 vTint;' : ''), vert: TOY_V + (tint ? 'vTint=aTint;' : ''),
    pars: `varying vec4 vC,vMt; varying vec3 vWp; uniform vec3 uEmis,uFlatC; uniform float uFlat,uSelf,uAlpha; ${tint ? 'varying vec3 vTint;' : ''}`,
    frag: {
      '#include <color_fragment>': `vec3 alb=pow(vC.rgb,vec3(2.2)); ${tint ? 'alb*=vTint;' : ''} alb=mix(alb,uFlatC,uFlat); diffuseColor.rgb=alb; float kind=uFlat>.5?0.:vMt.z;`,
      '#include <roughnessmap_fragment>': 'float roughnessFactor=mix(vMt.y,.8,uFlat);', '#include <metalnessmap_fragment>': 'float metalnessFactor=vMt.x*(1.-uFlat);',
      '#include <aomap_fragment>': `float ao=vC.a; reflectedLight.indirectDiffuse*=ao*mix(vec3(1.),alb*.6+.5,1.-ao); reflectedLight.indirectSpecular*=mix(ao,1.,.25); reflectedLight.directDiffuse*=mix(ao,1.,.55);
 vec3 Vw=transformDirectionByInverseViewMatrix(geometryViewDir,viewMatrix), Nw=transformDirectionByInverseViewMatrix(geometryNormal,viewMatrix); float nv=saturate(dot(Vw,Nw));`,
      '#include <opaque_fragment>': `
 if(vMt.x>.5&&uFlat<.5){vec3 W=vec3(.3,.59,.11); outgoingLight=mix(outgoingLight,alb*dot(outgoingLight,W)/max(dot(alb,W),.05),.72);} // gold stays gold under a blue sky
 if(kind>.5&&kind<1.5){float ph=nv*2.1+dot(Nw,vec3(.35,.5,.2))*1.6; vec3 ir=.5+.5*cos(6.2831*(ph*.42+vec3(.02,.36,.68))); outgoingLight*=mix(vec3(1.),ir*1.25+.28,.34); outgoingLight+=ir*pow(1.-nv,2.)*.22;}
 if(kind>1.5&&kind<2.5){vec3 R=refract(-Vw,Nw,.60); vec3 B=reflect(R,normalize(Nw.yzx*vec3(1.,.6,1.)+vec3(.15,-.7,.1))),B2=reflect(B,normalize(Nw.zxy+vec3(-.3,.2,.4)));
  float q1=.5+.5*sin(dot(B,vec3(5.2,6.4,3.1))+1.),q2=.5+.5*sin(dot(B2,vec3(-4.1,5.7,6.3))+uTime*.25),q3=.5+.5*sin(dot(R,vec3(9.,-7.,8.))); float br=q1*.55+q2*.45; vec3 deep=alb*alb*.55+alb*.10; vec3 lit=alb*1.35+.05; vec3 bodyC=mix(deep,lit,br*br*1.15); bodyC+=pow(q3*q2,7.)*vec3(1.,.96,.98)*1.3; bodyC+=pow(q1*q3,5.)*(alb.gbr*.35+alb*.3);
  vec3 fr=textureLod(envMap,reflect(-Vw,Nw),0.).rgb*(.05+.95*pow(1.-nv,4.)); float tw=pow(saturate(dot(reflect(-Vw,Nw),uSunW)),50.)*2.; outgoingLight=bodyC+min(fr,vec3(2.))*.8+tw;}
 if(kind>2.5){float w=saturate(dot(Nw,uSunW)*.5+.5); vec3 R=refract(-Vw,Nw,.75); float cn=pow(saturate(dot(R,-normalize(uSunW*vec3(-1.,1.,-1.)))),3.); outgoingLight=outgoingLight*.75+alb*(.18+.30*w+1.1*cn)+(alb*.4+.6)*(.55*pow(1.-nv,2.2));}
 vec3 pul; float lt=lightField(vWp.xz,pul); lt=max(lt,uSelf); outgoingLight=grade(outgoingLight,lt);
 outgoingLight+=pul*(.10+.55*pow(1.-nv,2.5))*(alb*.7+.3); outgoingLight+=uEmis*(.35+.65*alb)+alb*vMt.w*2.;
 ${glass ? 'diffuseColor.a=saturate(.16+.8*pow(1.-nv,2.2)+dot(outgoingLight,vec3(.12)))*uAlpha;' : ''}
 #include <opaque_fragment>`,
    }
  });
}
// ---------- sand ----------
export const SU = { tH: { value: null }, uGlow: { value: Array.from({ length: 12 }, () => new THREE.Vector4(0, 0, 0, 0)) }, uGlowC: { value: Array.from({ length: 12 }, () => new THREE.Vector3()) }, uTouch: { value: new THREE.Vector4() } };
export function sandMat() {
  const m = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 0 });
  const uni = { ...SU, __v: { value: v => v.replace('#include <beginnormal_vertex>', `vec2 wp=position.xz; vec2 suv=(wp-FD.xy)*FD.zw; vec4 hh=textureLod(tH,clamp(suv,.0012,.9988),0.); vec2 bg=baseG(wp); vec3 objectNormal=normalize(vec3(-bg.x-hh.g,1.,-bg.y-hh.b));`).replace('#include <begin_vertex>', `float sy=baseY(wp)+hh.r; float pool=${POOL.toFixed(2)}+.02*sin(wp.x*.8); vPool=pool-sy; vec3 transformed=vec3(position.x,max(sy,pool),position.z); vWp=transformed; vSy=sy;`) } };
  return patch(m, {
    key: 'sand', uni, vpars: COMMON + 'uniform sampler2D tH; varying vec3 vWp; varying float vPool,vSy;', vert: '',
    pars: `uniform sampler2D tH; uniform vec4 uGlow[12]; uniform vec3 uGlowC[12]; uniform vec4 uTouch; varying vec3 vWp; varying float vPool,vSy;
float hAt(vec2 p){vec2 uv=(p-FD.xy)*FD.zw;return baseY(p)+texture2D(tH,clamp(uv,.0012,.9988)).r;}
float sunSh(vec3 p){float s=1.,t=.035;for(int i=0;i<10;i++){vec3 q=p+uSunW*t;s=min(s,.5+7.*(q.y-hAt(q.xz))/t);if(s<.0)break;t*=1.42;}s=clamp(s,0.,1.);return s*s*(3.-2.*s);}
float skyAO(vec3 p){float o=0.;for(int i=0;i<10;i++){float a=float(i)*2.39996,r=.06+.42*sqrt((float(i)+.5)/10.);vec2 d=vec2(cos(a),sin(a))*r;float e=atan(hAt(p.xz+d)-p.y,r);o+=max(0.,e-.05);}return clamp(1.-o*.115,0.,1.);}
float gSh;`,
    frag: {
      '#include <color_fragment>': `
 vec2 P=vWp.xz; vec2 suv=(P-FD.xy)*FD.zw; vec4 H=texture2D(tH,clamp(suv,.0012,.9988)); vec2 inF=step(abs(suv-.5),vec2(.5)); float inn=inF.x*inF.y; H.gba*=inn; H.r*=inn;
 vec4 d1=texture2D(tN,P*.31), d2=texture2D(tN,vec2(P.y,-P.x)*1.37+.3), d3=texture2D(tN,P*.083+.17);
 float pw=smoothstep(-.004,.03,vPool); float dig=max(0.,-H.r); float wet=clamp(H.a,0.,1.); float loose=smoothstep(.01,.12,abs(H.r));
 vec3 dry=vec3(.80,.575,.335), damp=vec3(.50,.30,.145), deep=vec3(.35,.20,.10);
 vec3 alb=mix(dry,damp,smoothstep(.05,.30,dig)*.8); alb=mix(alb,deep,smoothstep(.30,.60,dig)*.8);
 alb*=.86+.17*d3.b+.10*(d1.b-.5)+.34*(d2.b-.5); alb=mix(alb,alb*vec3(.60,.54,.52),wet);
 float grain=step(.955,d2.a); alb=mix(alb,mix(vec3(1.,.9,.78),vec3(.82,.45,.36),step(.985,d2.a)),grain*.42*(1.-wet));
 alb=mix(alb,alb*vec3(.42,.50,.52),pw); diffuseColor.rgb=alb;`,
      '#include <roughnessmap_fragment>': 'float roughnessFactor=mix(mix(.93,.34,wet*wet),.05,pw);',
      '#include <normal_fragment_begin>': `vec2 bg=baseG(P); vec2 dn=((d1.rg-.5)*.32+(d2.rg-.5)*(.62+.35*loose))*(1.-.86*wet);
 vec2 g2=(bg+H.gb)*(1.-pw)+dn*(1.-pw)+pw*.05*vec2(sin(P.x*23.+uTime*2.1+P.y*9.),cos(P.y*27.-uTime*1.7+P.x*7.));
 vec3 Nw=normalize(vec3(-g2.x,1.,-g2.y)); vec3 normal=normalize((viewMatrix*vec4(Nw,0.)).xyz); vec3 nonPerturbedNormal=normal;`, '#include <normal_fragment_maps>': '',
      '#include <lights_fragment_begin>': `gSh=inn>.5?sunSh(vWp+vec3(0.,.012,0.)):1.;\n` + THREE.ShaderChunk.lights_fragment_begin.replace('RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );\n\n\t}\n\t#pragma unroll_loop_end\n\n#endif\n\n#if ( NUM_RECT', 'directLight.color*=gSh; RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );\n\n\t}\n\t#pragma unroll_loop_end\n\n#endif\n\n#if ( NUM_RECT'),
      '#include <aomap_fragment>': `float ao=skyAO(vWp); reflectedLight.indirectDiffuse*=mix(alb*.55+.12,vec3(1.),ao)*mix(.55,1.,ao); reflectedLight.indirectSpecular*=ao*mix(1.,.42,pw);`,
      '#include <opaque_fragment>': `
 vec3 pul; float lt=lightField(P,pul); vec3 Vw=normalize(cameraPosition-vWp);
 // glints
 vec2 gc=floor(P*46.); float gr=hash21(gc); float gl=step(.986,gr)*smoothstep(.50,.12,length(fract(P*46.)-.5))*pow(.5+.5*sin(gr*900.+dot(Vw.xz,vec2(31.,17.))*3.+uTime*(1.+gr*1.5)),12.);
 outgoingLight+=alb*gl*3.2*(1.-wet)*gSh; outgoingLight=grade(outgoingLight,lt); {float pd=length((P-vec2(0.,-1.6))*vec2(.82,1.)); outgoingLight*=mix(mix(vec3(1.24,1.10,1.06),vec3(.74,.72,.93),smoothstep(.4,6.4,pd)),vec3(1.),lt);}
 // treasure glow shining up through the sand
 vec3 gw=vec3(0.); float tw=.62+.45*d2.b; float gg=step(.86,gr)*pow(.5+.5*sin(uTime*(2.+gr*3.)+gr*400.),4.);
 for(int i=0;i<12;i++){vec4 g=uGlow[i]; if(g.w<=.001)continue; float d=length(P-g.xy),cov=max(0.,vSy-g.z),R=.26+.26*cov; float k=exp(-d*d/(R*R)); float halo=exp(-d/(R*1.7))*.30; float ring=exp(-pow((d-(.35+.5*fract(uTime*.33+float(i)*.37)))*9.,2.))*(1.-fract(uTime*.33+float(i)*.37))*.28; gw+=uGlowC[i]*g.w*exp(-cov*1.9)*((k*1.25)*tw+halo+ring*(.4+d2.a)+gg*(k*2.6+halo*1.6))+vec3(1.,.95,.85)*g.w*k*k*exp(-cov*5.)*.7;}
 outgoingLight+=gw*(.55+.9*ao*.5);
 // the grooves the child dug fill with light
 float gm=smoothstep(.018,.075,dig);
 if(uTau>=0.&&uGroove>0.){float T=arrT(P); float on=smoothstep(0.,.5,uTau-uPulse[0].w-T); vec4 fl=texture2D(tN,P*.42+vec2(uTime*.05,-uTime*.09)),f2=texture2D(tN,P*.9-vec2(uTime*.11,uTime*.04));
  // rainbow bands travel outwards from the clam along the arrival time, i.e. along the child's own lines
  vec3 c=pal(T*.95-uTime*.11+(fl.b-.5)*.035); float deep2=smoothstep(.06,.34,dig),flow=pow(.5+.5*sin(T*15.-uTime*4.2+fl.b*7.),4.),rim=exp(-pow((dig-.034)*46.,2.)); float vein=f2.b*f2.b;
  float hal=0.; for(int i=0;i<6;i++){float a=float(i)*1.0472+.4; hal+=smoothstep(.02,.16,-texture2D(tH,clamp((P+vec2(cos(a),sin(a))*(.13+.09*float(i%2))-FD.xy)*FD.zw,.0012,.9988)).r);} hal/=6.;
  float gk=gm*on*uGroove; vec3 li=mix(c*c*.35+c*(.58+.55*vein),c*.75+vec3(.62,.58,.50),deep2*.62)+(c*.4+.35)*flow*(.30+.5*deep2)+(c*.35+.5)*rim*.75+.5*step(.94,f2.a)*c;
  // on bright morning sand a pale light needs a tinted bank around it, and richer colour inside, to read as light
  float day=smoothstep(.55,1.,lt),warm=smoothstep(.45,.85,dot(c,vec3(.2126,.7152,.0722)))*day; li=mix(li,li*mix(vec3(1.),c/max(max(c.r,c.g),c.b),.75)*1.02,warm);
  outgoingLight*=mix(vec3(1.),c*.55+vec3(.30,.22,.34),smoothstep(.0,.75,hal)*(1.-gm)*on*uGroove*.62*day);
  outgoingLight=mix(outgoingLight,li,gk*.94); outgoingLight+=c*hal*(1.-gm)*on*uGroove*.42*(1.-.72*day)+c*on*uGroove*.03;
  outgoingLight+=pul*(.20+1.5*gm)*(.55+.9*d2.a)*uGroove; float sp=step(.966,gr)*smoothstep(.50,.10,length(fract(P*46.)-.5))*pow(.5+.5*sin(gr*700.+uTime*5.),6.); outgoingLight+=sp*(c*.8+.5)*on*1.6*uGroove;}
 #include <opaque_fragment>`,
    }
  });
}
export function detailTex(n = 512) { // tileable grain: rg = normal, b = tone, a = random speck
  const h = new Float32Array(n * n), R = new Float32Array(n * n); for (let i = 0; i < n * n; i++) R[i] = Math.random();
  const tile = (s, amp) => { const m = n / s | 0, g = new Float32Array(m * m).map(() => Math.random()); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const fx = x / s, fy = y / s, X = fx | 0, Y = fy | 0; let a = fx - X, b = fy - Y; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); const q = (i, j) => g[(X + i) % m + (Y + j) % m * m]; h[y * n + x] += amp * ((q(0, 0) * (1 - a) + q(1, 0) * a) * (1 - b) + (q(0, 1) * (1 - a) + q(1, 1) * a) * b); } };
  tile(64, .9); tile(32, .7); tile(16, .55); tile(8, .5); tile(4, .55); tile(2, .6); for (let i = 0; i < n * n; i++) h[i] += R[i] * .35;
  let lo = 1e9, hi = -1e9; for (const v of h) { lo = Math.min(lo, v); hi = Math.max(hi, v); } const D = new Uint8Array(n * n * 4), w = i => (i + n) % n;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x, dx = h[y * n + w(x + 1)] - h[y * n + w(x - 1)], dy = h[w(y + 1) * n + x] - h[w(y - 1) * n + x]; D[i * 4] = 128 + Math.max(-1, Math.min(1, dx * .9)) * 127; D[i * 4 + 1] = 128 + Math.max(-1, Math.min(1, dy * .9)) * 127; D[i * 4 + 2] = (h[i] - lo) / (hi - lo) * 255; D[i * 4 + 3] = R[(i * 7919) % (n * n)] * 255; }
  const t = new THREE.DataTexture(D, n, n, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
// ---------- sky + sea ----------
export const SKY = { uSkyT: { value: lin(0x3a3f9e) }, uSkyM: { value: lin(0x9a6fd0) }, uSkyH: { value: lin(0xffa9c0) }, uDayT: { value: lin(0x3fa4f0) }, uDayM: { value: lin(0x9fdcff) }, uDayH: { value: lin(0xfff0cf) }, uDay: { value: 0 }, uRain: { value: 0 } };
export const SKYF = /* glsl */`uniform vec3 uSkyT,uSkyM,uSkyH,uDayT,uDayM,uDayH; uniform float uDay,uRain;
vec3 skyCol(vec3 d){float y=max(d.y,0.);vec3 a=mix(mix(uSkyH,uSkyM,smoothstep(0.,.22,y)),uSkyT,smoothstep(.12,.75,y))*.62,b=mix(mix(uDayH,uDayM,smoothstep(.0,.13,y)),uDayT,smoothstep(.07,.60,y));vec3 sd=normalize(vec3(.18,.10+uDay*.10,-1.));float s=max(dot(d,sd),0.);b+=vec3(1.,.72,.36)*(pow(s,9.)*.20+pow(s,90.)*.45);a+=vec3(1.,.45,.5)*pow(s,5.)*.20;return mix(a,b,uDay);}`;
export function skyMat() {
  return new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { ...G, ...SKY }, vertexShader: 'varying vec3 vD; void main(){vD=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww;}',
    fragmentShader: COMMON + SKYF + /* glsl */`varying vec3 vD; void main(){vec3 d=normalize(vD);vec3 c=skyCol(d);
 // stars fade with daylight
 vec2 q=vec2(atan(d.x,-d.z)*24.,d.y*30.),i=floor(q);float h=hash21(i);vec2 o=vec2(hash21(i+7.),hash21(i+13.))*.7+.15;float st=smoothstep(.10,.0,length(fract(q)-o))*step(.72,h)*(.55+.45*sin(uTime*(1.+h*2.)+h*50.))*smoothstep(.02,.3,d.y);c+=st*(1.-uDay)*vec3(1.,.95,.9)*1.5;
 // rainbow
 if(uRain>0.){vec3 ax=normalize(vec3(-.10,-.25,-1.));float a=acos(clamp(dot(d,ax),-1.,1.));float t=(a-.405)/.085;if(t>0.&&t<1.){vec3 rb=clamp(abs(fract(vec3(1.,.667,.333)+(1.-t)*.80)*6.-3.)-1.,0.,1.);rb=mix(rb,rb*rb,.3);c=mix(c,c*.55+rb*.95,uRain*.62*smoothstep(0.,.18,t)*smoothstep(1.,.82,t)*smoothstep(-.01,.06,d.y));}}
 gl_FragColor=vec4(c,1.);}` });
}
export function seaMat() {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { ...G, ...SKY, tH: SU.tH, uSwash: { value: 0 } },
    vertexShader: COMMON + /* glsl */`varying vec3 vP; varying float vSea; uniform sampler2D tH; uniform float uSwash;
 void main(){vec2 p=(modelMatrix*vec4(position,1.)).xz; float far=smoothstep(-3.2,-9.,p.y);
 float y=${SEA.toFixed(2)}+uSwash+.018*sin(p.x*1.1+uTime*.9)+far*(.05*sin(p.y*1.5+uTime*1.15+.35*sin(p.x*.5))+.03*sin(p.x*.8-uTime*.7+p.y*.6));
 float br=exp(-pow((p.y+5.6+.35*sin(p.x*.6))*1.2-0.,2.)); y+=br*.05*(1.+sin(uTime*.55+p.x*.3));
 vSea=y; float b=frontZ(p.x)-p.y; if(uWave.y>.001&&b>-.25){float sh=baseY(p)+textureLod(tH,clamp((p-FD.xy)*FD.zw,.0012,.9988),0.).r; y=max(y,sh+max(sheet(b),.012));} vP=vec3(p.x,y,p.y); gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,
    fragmentShader: COMMON + SKYF + /* glsl */`varying vec3 vP; varying float vSea; uniform sampler2D tH; uniform float uSwash;
 void main(){vec2 p=vP.xz; vec2 uv=clamp((p-FD.xy)*FD.zw,.0012,.9988); float inn=step(abs(p.x),6.5)*step(-3.4,p.y); float gy=baseY(p)+texture2D(tH,uv).r*inn; float dep=vSea-gy,big=0.,fb=frontZ(p.x)-p.y; if(uWave.y>.001){fb+=.10*(texture2D(tN,p*.13).b-.5)+.05*(texture2D(tC,p*.5).r-.5); float sh=sheet(fb); if(sh>dep){dep=sh;big=1.;}} if(dep<.0015||(big<.5&&p.y>-2.0-.25*sin(p.x*1.7)))discard;
 vec3 V=normalize(cameraPosition-vP); float dist=length(cameraPosition-vP);
 vec4 a=texture2D(tN,p*.11+vec2(uTime*.013,uTime*.021),2.5),b=texture2D(tN,p*.23+vec2(-uTime*.019,uTime*.031),2.),c=texture2D(tN,p*.045-vec2(uTime*.004,-uTime*.009),2.);
 vec2 n=((a.rg-.5)*.5+(b.rg-.5)*.5)*.55+.05*vec2(cos(p.x*2.1+uTime*.9),sin(p.y*2.4+uTime*1.3)); n*=mix(1.,.45,smoothstep(8.,40.,dist)); vec3 N=normalize(vec3(-n.x,1.,-n.y));
 float swell=.5+.5*sin(p.y*1.5+uTime*1.15+.35*sin(p.x*.5));
 vec3 shal=vec3(.24,.74,.68),mid=vec3(.035,.44,.56),dp=vec3(.012,.17,.38); float dd=dep/max(V.y,.25); vec3 body=mix(mix(shal,mid,smoothstep(.05,.9,dd)),dp,smoothstep(.8,5.,dd)); body*=.86+.22*swell*smoothstep(-3.,-7.,p.y)+.10*c.b;
 float fr=.03+.97*pow(1.-max(dot(N,V),0.),5.); vec3 R=reflect(-V,N); R.y=abs(R.y)+.02; vec3 sk=min(skyCol(normalize(R)),vec3(1.05,.95,.88));
 vec3 pul; float lt=lightField(p,pul); vec3 col=grade(body,lt); col=mix(col,sk,clamp(fr,0.,.85));
 float sg=pow(max(dot(R,normalize(vec3(.18,.30,-1.))),0.),220.); col+=mix(vec3(1.,.6,.7)*.35,vec3(1.,.82,.58)*.9,lt)*sg; col+=pow(max(dot(R,uSunW),0.),500.)*lt*3.;
 // caustic shimmer in the shallows
 float ca=pow(1.-abs(a.b+b.b-1.),14.); col+=ca*.20*mix(uTwi,vec3(1.),lt)*smoothstep(1.4,.1,dd);
 // foam: shoreline lace + breaker lines + big wave lip
 float edge=smoothstep(.075+.05*a.b,.0,dep-.02*b.b); float shore=smoothstep(.30,.02,dep)*lace(p*1.5,.16)*(1.-big)*.8;
 float k1=(p.y+5.35+.35*sin(p.x*.6)+.25*sin(uTime*.35+p.x*.2))*1.5,k2=(p.y+8.6+.5*sin(p.x*.4+1.)-.3*sin(uTime*.3))*1.05; float w1=smoothstep(1.,-.05,k1)*smoothstep(-.22,-.02,k1),t1=smoothstep(-2.6,0.,k1)*step(k1,.2); float w2=smoothstep(1.,-.05,k2)*smoothstep(-.25,0.,k2),t2=smoothstep(-2.4,0.,k2)*step(k2,.2);
 float am=.45+.55*sin(uTime*.5+p.x*.35),bm=.5+.5*sin(uTime*.4+p.x*.3+2.); float foam=edge*.95+shore+w1*(.25+.75*am)*(.35+.65*lace(p*1.35,.34))+t1*lace(p*1.25,.04+.12*t1)*.42*(.3+.7*am)+(w2*lace(p*1.0,.30)*.6+t2*lace(p*.9,.11)*.22)*bm;
 if(big>.5){float lip=smoothstep(.42,.05,fb-.12*b.b),tr=smoothstep(3.4,.2,fb); foam=max(foam*step(p.y,-3.3),lip*(.8+.3*a.b)+lace(p*1.05,.05+.30*tr)*(.30+.65*tr)); foam*=clamp(uWave.y*9.,0.,1.);} foam=clamp(foam,0.,1.); float br=w1;
 vec3 fc=mix(uTwi*1.25+vec3(.06,.05,.08),vec3(1.,.985,.96),lt)*(.90+.14*b.b); col=mix(col,fc,foam);
 col+=pul*(.26+.35*foam+.12*ca); 
 float alpha=clamp(.10+smoothstep(.0,.55,dd)*.88+foam+fr*.6,0.,1.); alpha*=smoothstep(.0015,.012,dep); gl_FragColor=vec4(col,alpha);}` });
}

export function cellTex(n = 256, m = 9) { // tileable Worley: r = F1, g = F2-F1
  const D = new Uint8Array(n * n * 4), P = Array.from({ length: m * m }, () => [Math.random(), Math.random()]); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = x / n * m, v = y / n * m, X = u | 0, Y = v | 0; let a = 9, b = 9; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const q = P[(X + i + m) % m + ((Y + j + m) % m) * m], d = Math.hypot(X + i + q[0] - u, Y + j + q[1] - v); if (d < a) { b = a; a = d; } else if (d < b) b = d; } const k = (y * n + x) * 4; D[k] = Math.min(255, a * 200); D[k + 1] = Math.min(255, (b - a) * 255); D[k + 3] = 255; }
  const t = new THREE.DataTexture(D, n, n, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
