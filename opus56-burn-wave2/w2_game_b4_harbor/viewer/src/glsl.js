// glsl.js — shared shader pieces
import * as THREE from 'three';
import { oklch, lightcol } from './color.js';
export const SUN = new THREE.Vector3(.66, .165, .75).normalize();
export const U = {
  uTime: { value: 0 }, uP: { value: 0 }, uDay: { value: 0 }, uSunK: { value: .05 }, uSkyT: { value: new THREE.Vector3(.3, .4, .6) }, uFest: { value: 0 },
  tState: { value: null }, tMot: { value: null }, tSky: { value: null }, tRefD: { value: null }, tRefL: { value: null }, tFarD: { value: null }, tFarL: { value: null }, tStL: { value: null }, tStN: { value: null },
  uAmb: { value: Array.from({ length: 6 }, () => new THREE.Vector3(.4, .4, .5)) }, uSun: { value: SUN }, uSunC: { value: lightcol(.085, 64, 2.02) }, uLampC: { value: new THREE.Vector3(1.654, .877, .294) },
  uWv: { value: [new THREE.Vector4(0, 0, 0, 0), new THREE.Vector4(0, 0, 0, 0)] }, uWvC: { value: [new THREE.Vector3(), new THREE.Vector3()] }, uMg: { value: new THREE.Vector4(0, 0, 0, 0) }, uMgC: { value: new THREE.Vector3(1, .5, .5) }, uHold: { value: 0 }, uFw: { value: new THREE.Vector4(0, 0, 0, 0) }, uFwC: { value: new THREE.Vector3() }, uFwR: { value: 100 }, tGlow: { value: null }, uGlow: { value: 0 }, uWa: { value: new THREE.Vector4(0, 0, 0, 0) }, uWb: { value: new THREE.Vector2(0, 20) }, uWl: { value: new THREE.Vector4(0, 0, 0, 0) }, uWl2: { value: new THREE.Vector4(0, 0, 0, 0) }, uAr: { value: [new THREE.Vector3(), new THREE.Vector3()] }, uArK: { value: 0 }, uTl: { value: new THREE.Vector4(0, 0, 0, 0) }, uTs: { value: 0 }, uAc: { value: Array.from({ length: 5 }, () => new THREE.Vector4(0, .5, 1, 0)) }, uAk: { value: Array.from({ length: 5 }, () => new THREE.Vector3()) }, uSw: { value: new THREE.Vector4(0, 0, 0, 0) }, uSwR: { value: new THREE.Vector2(99, 0) },
  uRp: { value: [new THREE.Vector4(0, 0, 0, 0), new THREE.Vector4(0, 0, 0, 0)] }, uRd: { value: new THREE.Vector4(0, 0, 0, 1) }, uRw: { value: new THREE.Vector2(6.5, 6.5) },
  uSh: { value: [new THREE.Vector4(0, 0, 0, 0), new THREE.Vector4(0, 0, 0, 0)] }, uShC: { value: [new THREE.Vector3(), new THREE.Vector3()] }, uShO: { value: [new THREE.Vector4(1, 0, 1, 0), new THREE.Vector4(1, 0, 1, 0)] },
  uHero: { value: new THREE.Vector4(0, 0, 0, 1) }, uCamR: { value: new THREE.Vector3(1, 0, 0) }, uCamU: { value: new THREE.Vector3(0, 1, 0) }
};
const v3 = c => `vec3(${c.x.toFixed(5)},${c.y.toFixed(5)},${c.z.toFixed(5)})`;
export const COMMON = /* glsl */`
precision highp float; precision highp int; precision highp sampler2D;
uniform float uTime,uP,uDay,uSunK,uFest; uniform vec3 uSkyT,uSun,uSunC,uLampC,uAmb[6]; uniform sampler2D tState,tMot,tSky,tRefD,tRefL,tFarD,tFarL,tStL,tStN,tGlow; uniform float uGlow; uniform vec4 uHero;uniform vec4 uWv[2],uMg;uniform vec3 uWvC[2],uMgC;uniform float uHold;uniform vec4 uSh[2],uShO[2];uniform vec3 uShC[2];uniform vec4 uWl,uWl2,uFw;uniform vec3 uFwC;uniform float uFwR;uniform vec3 uAr[2];uniform float uArK,uTs;uniform vec4 uTl;uniform vec4 uAc[5];uniform vec3 uAk[5];uniform vec4 uRp[2],uRd;uniform vec2 uRw;
const float PI=3.14159265;
float sat(float x){return clamp(x,0.,1.);} vec3 dec(vec3 c,float s){return pow(c,vec3(2.2))*s;}
float hash1(float n){return fract(sin(n*127.1)*43758.5453);} float hash2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float hash3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vnoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash2(i),hash2(i+vec2(1,0)),f.x),mix(hash2(i+vec2(0,1)),hash2(i+vec2(1,1)),f.x),f.y);}
float vnoise3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hash3(i),hash3(i+vec3(1,0,0)),f.x),mix(hash3(i+vec3(0,1,0)),hash3(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash3(i+vec3(0,0,1)),hash3(i+vec3(1,0,1)),f.x),mix(hash3(i+vec3(0,1,1)),hash3(i+vec3(1,1,1)),f.x),f.y),f.z);}
const float AUR=.21;
vec3 ambient(vec3 n){vec3 s=n*n;return (s.x*(n.x>0.?uAmb[2]:uAmb[3])+s.y*(n.y>0.?uAmb[0]:uAmb[1])+s.z*(n.z>0.?uAmb[4]:uAmb[5]))*uSkyT+(uAr[0]+uAr[1])*.5*AUR*(.30+.70*sat(n.y));}
// the colours of the aurora (idea 9) wander over the town while the curtains sway
vec3 aurD(vec3 w,vec3 n){if(uArK<.004)return vec3(0.);float s=.5+.5*sin(w.x*.11+w.z*.085+sin(uTime*.31+w.z*.03)*2.+uTime*.42),k=.25+1.5*pow(.5+.5*sin(w.z*.19-uTime*.6+w.x*.13+1.6*sin(w.x*.09-w.z*.07+uTime*.23)),1.4);return (mix(uAr[0],uAr[1],smoothstep(.15,.85,s))*k*1.15-(uAr[0]+uAr[1])*.5)*AUR*(.30+.70*sat(n.y));}
vec2 skyUV(vec3 d){return vec2(atan(d.x,-d.z)/(2.*PI),1.-(asin(clamp(d.y,-1.,1.))/PI*180.-90.)/-95.);}
// sky.webp: top row = zenith, bottom = -5 degrees; flipY is off so v grows downwards in the file
vec3 skyTex(vec3 d,float lod){float v=(90.-asin(clamp(d.y,-1.,1.))*180./PI)/95.;return dec(textureLod(tSky,vec2(atan(d.x,-d.z)/(2.*PI),clamp(v,.001,.999)),lod).rgb,2.5);}
vec2 panoUV(vec3 d,float el0,float el1){float a=atan(d.x,-d.z),el=asin(clamp(d.y,-1.,1.))*180./PI;return vec2(.5+a/(2.*PI)+.07*sin(a),1.-pow(clamp((el-el0)/(el1-el0),0.,1.),.7));}
vec3 hazeCol(vec3 d){vec3 q=normalize(vec3(d.x,max(.035,d.y*.35+.03),d.z));return skyTex(q,5.)*vec3(.80,.955,1.19)*.92*uSkyT;}
vec3 haze(vec3 c,vec3 w){vec3 r=w-cameraPosition;float t=length(r);if(t<92.)return c;vec3 d=r/t;float y0=max(0.,cameraPosition.y),H=1100.;float I=abs(d.y)<1e-3?exp(-y0/H)*t:H*abs(exp(-y0/H)-exp(-max(0.,cameraPosition.y+d.y*t)/H))/abs(d.y);I=max(0.,I-90.);vec3 Tr=exp(-vec3(.80,1.,1.28)*I*(.5/5200.));return c*Tr+hazeCol(d)*(1.-Tr);}
// what a shiny surface sees: painted surroundings by day plus their lamps
vec3 envRef(vec3 d,float lod){vec2 uv=panoUV(d,-6.,45.);vec3 lo=dec(textureLod(tRefD,uv,lod).rgb,2.5)*uSkyT+dec(textureLod(tRefL,uv,max(0.,lod-1.)).rgb,3.)*uP;vec3 hi=skyTex(d,lod)*uSkyT;return mix(lo,hi,smoothstep(.55,.69,d.y));}
// two rings of light that can run over the whole country at once (0: the church bell, 1: the muff): centre x z, radius, strength
vec3 wave(vec3 w,float tail){vec3 o=vec3(0.);for(int i=0;i<2;i++)if(uWv[i].w>0.){float R=uWv[i].z,x=(R-length(w.xz-uWv[i].xy))/(1.2+.11*R);o+=uWvC[i]*uWv[i].w*(x<0.?exp(-x*x*9.):exp(-x*tail));}return o;}
vec3 wave(vec3 w){return wave(w,1.7);}
bool waving(){return uWv[0].w+uWv[1].w>0.;}
// the light that shines out of the muff
vec3 muffL(vec3 w,vec3 n,float wrap){vec3 d=uMg.xyz-w;float r2=dot(d,d);return uMgC*uMg.w*max(0.,(dot(n,d)/sqrt(r2)+wrap)/(1.+wrap))/(r2+.07);}
// coloured light lying on the street (idea 2: the flowers)
vec3 streetGlow(vec3 w,vec3 n){vec2 q=(w.xz-vec2(-9.4,-70.))/vec2(17.6,84.);if(uGlow<=0.||q.x<0.||q.x>1.||q.y<0.||q.y>1.||w.y>1.5)return vec3(0.);vec3 g=texture(tGlow,q).rgb;return g*g*uGlow*1.25*exp(-max(0.,w.y-.1)*2.6)*(.55+.45*n.y);}
// light that falls out of an open door (idea 4): door centre and strength, which way it faces, how wide it is; the summer sea sends ripples along
vec3 shaftL(vec3 w,vec3 n){vec3 o=vec3(0.);for(int i=0;i<2;i++){if(uSh[i].w<.002)continue;vec3 d=w-uSh[i].xyz;vec2 q=uShO[i].xy;float z=dot(d.xz,q),x=abs(dot(d.xz,vec2(q.y,-q.x))),h=uShO[i].z*.5+max(z,0.)*.17;if(z<-.05||z>20.)continue;vec3 l=vec3(-q.x*.8,.35,-q.y*.8)*1.-d;float r2=dot(l,l),k=(1.-smoothstep(h-.12-z*.02,h+.10+z*.05,x))*(1.-smoothstep(1.1+z*.10,1.6+z*.22,d.y))*max(0.,dot(n,l)/sqrt(r2)+.18)*(1.-smoothstep(12.,20.,z));if(uShO[i].w>.5&&k>.0){vec2 p=w.xz*1.7;float a=vnoise(p+vec2(uTime*.6,0.)),b=vnoise(p*1.3-vec2(0.,uTime*.7));k*=.45+2.2*pow(1.-abs(a-b),9.);}o+=uShC[i]*uSh[i].w*k*2.3/(1.+z*.16);}return o;}
// the light of the whale (idea 5) on whatever is round the harbour
vec3 whaleL(vec3 w,vec3 n){vec3 d=uWl.xyz-w;float r2=dot(d,d);return vec3(.16,.62,.95)*uWl.w*max(0.,dot(n,d)/sqrt(r2)*.8+.2)*2.2/(1.+r2/160.);}
// the town as a carpet (idea 7): centre x z, radius and height of up to two waves; uRd: the dent under the finger. Close to the princess it is only a ripple, so that nobody gets dizzy
// and of the train's windows (idea 8) as it goes by overhead
vec3 fireL(vec3 w,vec3 n){vec3 d=uFw.xyz-w;float r2=dot(d,d);return uFwC*(max(0.,dot(n,d)/sqrt(r2))*.8+.2)/(1.+r2/uFwR);} // the firework that opens over the town (idea 12)
vec3 trainL(vec3 w,vec3 n){vec3 d=uWl2.xyz-w;float r2=dot(d,d);return uLampC*uWl2.w*max(0.,dot(n,d)/sqrt(r2)*.8+.2)*1.5/(1.+r2/60.);}
bool rolling(){return uRp[0].w+uRp[1].w+abs(uRd.z)>.0005;}
vec4 roll(vec2 p){vec2 s=vec2(0.);float h=0.,c=0.,D=distance(p,uHero.xz);for(int i=0;i<2;i++){if(uRp[i].w<=0.)continue;float A=min(uRp[i].w,min(.7+.045*D,10.));vec2 d=p-uRp[i].xy;float r=length(d)+1e-3,W=uRw[i],x=(r-uRp[i].z)/W;if(abs(x)>3.)continue;float e=exp(-x*x*.8),k=cos(x*1.7);h+=A*e*k;s+=d/r*A/W*e*(-1.6*x*k-1.7*sin(x*1.7));x+=.9;c+=min(A,3.)*exp(-x*x*1.5);}if(uRd.z!=0.){vec2 d=p-uRd.xy;float e=exp(-dot(d,d)/uRd.w);h-=uRd.z*e;s+=uRd.z*e*2.*d/uRd.w;}return vec4(s,h,c)*mix(.16,1.,smoothstep(2.,15.,D));}
vec3 rolled(vec3 w){vec4 q=roll(w.xz);return w+vec3(0.,q.z,0.)-vec3(q.x,0.,q.y)*clamp(w.y,0.,14.)*.6;}
bool shafts(){return uSh[0].w+uSh[1].w>.004;}
float stateOf(float id){vec2 s=texelFetch(tState,ivec2(int(id+.5),0),0).rg;return s.r*(id<.5?1.:.93+.30*s.g);} // g: the swelling with the music (idea 11)
`;
export const consts = { v3 };
export function mat(o) { // ShaderMaterial with the shared uniforms
  const m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: COMMON + o.vs, fragmentShader: COMMON + 'out vec4 oC;\n' + o.fs, uniforms: { ...U, ...(o.uniforms || {}) }, ...(o.opts || {}) });
  m.toneMapped = false; return m;
}
const C = (l, c, h) => v3(oklch(l, c, h));
// ---------------------------------------------------------------- the town
export const worldMat = (door = 0) => mat({ uniforms: { uDoor: { value: door } },
  vs: /* glsl */`
in vec4 color; in vec4 _a0; in vec4 _a1; in vec4 _a2; out vec3 vAlb,vW,vN,vAmb,vLamp; out vec2 vUv; out vec4 vX; flat out vec4 vF; 
void main(){ float mid=floor(_a2.w/32.),mt=_a2.w-mid*32.; vec4 w=modelMatrix*vec4(position,1.); vec3 n=normalize(mat3(modelMatrix)*normal/max(1e-9,length(mat3(modelMatrix)[0])));
  if(mid>.5){vec4 a=texelFetch(tMot,ivec2(int(mid),0),0),b=texelFetch(tMot,ivec2(int(mid),1),0);vec3 q=w.xyz-a.xyz;vec3 ax=vec3(b.y,0.,b.z);float sq=max(length(ax),1e-3);ax/=sq;float s=sin(b.w),c=cos(b.w);q.xz=vec2(q.x*c+q.z*s,q.z*c-q.x*s);n.xz=vec2(n.x*c+n.z*s,n.z*c-n.x*s);/* the length of the axis says how far it is squashed or stretched */q.y*=sq;q.xz/=sqrt(sq);n=normalize(vec3(n.x*sq,n.y/sqrt(sq),n.z*sq));s=sin(a.w);c=cos(a.w);q=q*c+cross(ax,q)*s+ax*dot(ax,q)*(1.-c);w.xyz=q+a.xyz+vec3(0.,b.x,0.);}
  float cr=0.;if(rolling()){vec4 q=roll(w.xz);w.xyz+=vec3(0.,q.z+((mt==1.||mt==2.)&&w.y>1.9?q.w*.30:0.),0.)-vec3(q.x,0.,q.y)*clamp(w.y,0.,14.)*.6;/* chimneys lean over the crest, the snow on the roofs floats up a moment later and settles */n=normalize(n-vec3(q.x,0.,q.y)*.9*n.y);cr=max(0.,q.z);}
  vW=w.xyz; vN=n; vUv=mt==13.?uv/8192.:uv/64.; float own=stateOf(_a2.z); float sky=_a0.x*255./63.;sky=sky*sky*2.; float sun=_a0.y*17.; float rest=_a0.z*255./31.;rest*=rest;rest*=rest*64.; float la=_a1.x*255./63.;la*=la;la*=la*64.; float lb=_a1.y*255./31.;lb*=lb;lb*=lb*64.; float es=_a1.z;es*=es;es*=es*64.;
  float fl=1.+.05*sin(uTime*7.3+_a2.x*2.1)*sin(uTime*3.1+_a2.x); vLamp=uLampC*(la*stateOf(_a2.x)*fl+lb*stateOf(_a2.y)+rest*uP+.22*sat(cr*.8))/PI;
  if(mt==13.)vAlb=vec3(color.r,color.g*8.,0.);else{vec3 c=color.rgb*255./63.;vAlb=c*c;}
  if(mt==11.&&n.y>.3&&sky<.10){vAlb=mix(${C(.945, .014, 248)},vAlb,sky*8.);sky=max(sky,.62);} // a tile that slipped out from under its snow is painted as snow
  vAmb=(ambient(n)+aurD(w.xyz,n))*sky; vX=vec4(sun,_a0.w*17.,mt==13.?.1:color.a*17.,0.); vF=vec4(mt,own,es,_a2.z);
  gl_Position=projectionMatrix*viewMatrix*w; }`,
  fs: /* glsl */`
in vec3 vAlb,vW,vN,vAmb,vLamp; in vec2 vUv; in vec4 vX; flat in vec4 vF;
uniform float uDoor;
float ln(float x,float w,float aa){return 1.-smoothstep(w,w+aa,abs(x));}
vec3 bumpN(vec3 n,float h,float k){vec3 px=dFdx(vW),py=dFdy(vW);vec3 r1=cross(py,n),r2=cross(n,px);float det=dot(px,r1);vec3 g=sign(det)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(det)*n-k*g);}
void main(){ int m=int(vF.x+.5); float lit=vF.y,es=vF.z; vec3 n=normalize(vN); vec3 V=cameraPosition-vW; float dist=length(V); V/=dist; if(dot(n,V)<0.&&(m==17||m==18))n=-n; vec3 alb=vAlb; float snow=vX.y,near=1.-smoothstep(14.,46.,dist); vec3 em=vec3(0.),add=vec3(0.); float fw=max(length(dFdx(vUv)),length(dFdy(vUv)))+1e-5;
  if(m==13){ // a window: dark glass by day, a warm room behind curtains when lit
    float r=vAlb.x,st=vAlb.y,r2=fract(r*17.31),r3=fract(r*5.77); vec2 q=vUv; vec3 e=mix(uLampC*vec3(1.,1.06,1.25),uLampC*vec3(1.05,.92,.72),r)*(.55+.9*r2)*.62; float cw=.16+.12*r3; float cur=smoothstep(cw,cw-.05,min(q.x,1.-q.x)-.03*sin(q.y*9.+r*20.))*step(.25,r2); float sill=smoothstep(.16,.10,q.y)*.55*step(.4,r3); float lampG=exp(-6.*dot(q-vec2(.5,.62),q-vec2(.5,.62))); vec3 room=e*(.55+.85*lampG)*(1.-.45*cur)*(1.-sill);
    float fl=1.+.06*sin(uTime*(2.+3.*r)+r*50.); em=room*clamp(es,.35,3.)*lit*fl*(1.05+.5*uHold); vec3 R=reflect(-V,n);R.y=abs(R.y); float F=.05+.6*pow(1.-sat(dot(n,V)),4.); em+=envRef(R,3.)*F*(1.-.6*lit)*.8+${C(.24, .035, 262)}*(vAmb*.9+.02)*(1.-lit);if(waving())em+=wave(vW)*(.16+.5*lit); oC=vec4(haze(em,vW),1.);return; }
  if(m==14){ vec3 c=vAlb/max(1e-3,max(vAlb.r,max(vAlb.g,vAlb.b))); float fl=1.+.10*sin(uTime*5.+vW.x*9.+vW.z*7.)*sin(uTime*2.3+vW.y*11.); float k=min(es,14.); vec3 L=vAmb+uSunC*(uSunK*vX.x*sat(dot(n,uSun)))/PI+vLamp*.4; em=c*k*lit*fl*(1.+.6*uHold)+mix(${C(.86, .03, 80)},c,.35)*L*.55;if(waving())em+=c*wave(vW)*.6; oC=vec4(haze(em,vW),1.);return; }
  float det=1.; vec3 ambK=vec3(0.);
  if(m==22){ // the paved street: the chart measured from the full model says where stone shows, where snow lies and how it leans
    vec2 q=(vW.xz-vec2(-9.4,-70.))/vec2(15.1,84.);if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){float l=texture(tStL,q).r,hx=clamp(q.x,.002,.998)*.5;vec2 a=vec2(texture(tStN,vec2(hx,q.y)).r,texture(tStN,vec2(.5+hx,q.y)).r)*2.-1.;a*=1.3;vec3 tn=normalize(vec3(a.x,sqrt(max(.02,1.-dot(a,a))),a.y));
      snow=smoothstep(.60,.82,l);const vec3 ST=${C(.47, .022, 268)},WT=${C(.945, .014, 248)};alb=mix(ST/dot(ST,vec3(.2126,.7152,.0722)),WT/dot(WT,vec3(.2126,.7152,.0722)),snow)*l*l*l;ambK=ambient(tn)/max(ambient(n),vec3(1e-4));n=tn;if(snow>.5)m=2;}
    else m=snow>.5?2:7; }
  if(m==5){vec2 b=vUv/vec2(.23,.078);b.x+=.5*mod(floor(b.y),2.);vec2 f=fract(b)-.5,id=floor(b);float aa=fw/.078;float mo=max(ln(abs(f.y)-.5,.075,aa),ln(abs(f.x)-.5,.028,fw/.23));float k=(1.-smoothstep(.25,.9,aa))*(1.-snow);alb=mix(alb,mix(alb*(.80+.42*hash2(id)),${C(.66, .02, 75)},mo*.75),k);}
  else if(m==6){vec2 b=vUv/vec2(.52,.27);b.x+=.5*mod(floor(b.y),2.)+.2*hash1(floor(b.y));vec2 f=fract(b)-.5,id=floor(b);float aa=fw/.27;float mo=max(ln(abs(f.y)-.5,.035,aa),ln(abs(f.x)-.5,.02,fw/.52));float k=(1.-smoothstep(.25,.9,aa))*(1.-snow);alb*=mix(1.,(.84+.32*hash2(id))*(1.-.42*mo)*(.93+.14*vnoise(vUv*23.)),k);}
  else if(m==7){vec2 b=vW.xz/.15;vec2 id=floor(b);float d1=9.,d2=9.;vec2 ci=id;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 c=id+vec2(i,j);vec2 o=c+.5+.36*(vec2(hash2(c),hash2(c+17.3))-.5)*2.-b;float d=dot(o,o);if(d<d1){d2=d1;d1=d;ci=c;}else d2=min(d2,d);}float e=sqrt(d2)-sqrt(d1);float k=near*(1.-smoothstep(.12,.5,fwidth(b.x)+fwidth(b.y)));float gap=smoothstep(.22,.05,e);float ns=vnoise(vW.xz*2.3)*.6+vnoise(vW.xz*7.)*.4;float cov=smoothstep(.35,.62,ns*.65+gap*.35+snow*.25);alb*=mix(1.,(.72+.5*hash2(ci))*(1.-.35*gap),k*(1.-cov));alb=mix(alb,max(alb,${C(.80, .02, 256)}),k*cov*.75);n=bumpN(n,(smoothstep(0.,.35,e)*(1.-cov)+cov*(.7+.4*ns))*.012*k,1.);vX.z>0.?0.:0.;}
  else if(m==8||m==10){float w=m==8?.16:.22;float b=vUv.y/w;float id=floor(b);float aa=fw/w;float k=(1.-smoothstep(.2,.8,aa))*(1.-snow);float g=vnoise(vec2(vUv.x*3.,vUv.y*55.));alb*=mix(1.,(.84+.3*hash1(id))*(.88+.24*g)*(1.-.4*ln(fract(b)-.5+(fract(b)<.5?.5:-.5),.03,aa)),k*(m==8?1.:.7));}
  else if(m==9){float b=vUv.y/.14;float f=fract(b);float aa=fw/.14;float k=(1.-smoothstep(.3,1.,aa))*(1.-snow);alb*=mix(1.,(.93+.12*hash1(floor(b)))*(1.-.45*smoothstep(.16,.0,1.-f)),k);}
  else if(m==11){vec2 b=vUv/vec2(.2,.24);b.x+=.5*mod(floor(b.y),2.);vec2 f=fract(b);float k=(1.-smoothstep(.25,.9,fw/.2))*(1.-snow);alb*=mix(1.,(.78+.42*hash2(floor(b)))*(.7+.5*sat(1.4-2.*abs(f.x-.5)))*(.72+.4*f.y),k);}
  else if(m==18){float f=fract(vUv.x/.36);float aa=fw/.36;float s=smoothstep(.25-aa,.25+aa,abs(f-.5));vec3 cr=${C(.90, .022, 85)}*.7;/* the cloth keeps .7 of its colour and lets the rest through */vec3 a=max(vec3(.012),alb*2.-cr);alb=mix(alb,mix(a,cr,s),(1.-snow)*(1.-smoothstep(.3,1.,aa)))*mix(1.25,1.,snow);}
  else if(m==17){alb*=.78+.5*vnoise3(vW*9.);}
  else if(m==20){alb*=.90+.2*vnoise3(vW*14.);}
  else if(m==15||m==16){float k=1.-smoothstep(120.,420.,dist);alb*=mix(1.,.72+.56*vnoise3(vW*(m==15?1.7:.6))*(.7+.6*vnoise3(vW*5.3)),k*(1.-snow));}
  float snowy=(m==1||m==2)?1.:snow*.8;
  if(snowy>.3&&near>.01){float h=vnoise3(vW*5.)*.03+vnoise3(vW*17.)*.008+(m==2?vnoise3(vW*31.)*.006:0.);n=bumpN(n,h*near*snowy,.55);}
  float ns=dot(n,uSun); vec3 sunL=uSunC*uSunK*vX.x/PI; float slope=dot(n,normalize(vN)); vec3 L=vAmb*(ambK.y>0.?mix(vec3(1.),ambK,1.15):vec3(.75+.25*slope))+sunL*max(0.,m==17?ns*.5+.5:(snowy>.5?(ns+.18)/1.18:ns))+vLamp*(.7+.3*slope);
  if(uMg.w>.001)L+=muffL(vW,n,.25);
  if(vW.y<1.5)L+=streetGlow(vW,n);
  if(shafts())L+=shaftL(vW,n);if(uWl.w>.004)L+=whaleL(vW,n);if(uWl2.w>.004)L+=trainL(vW,n);if(uFw.w>.5)L+=fireL(vW,n)*1.15;
  if(uDoor>.5)L+=(1.-sat(vAmb.g*5.))*(ambient(n)*.22+uLampC*lit*.20); // the inner side of an open door
  // soft shade under the princess
  {vec2 q=vW.xz-uHero.xz;float d=length(q);float h=vW.y-uHero.y;if(h<.5&&h>-.3){float s=1.-.62*uHero.w*exp(-pow(d/.47,2.)*1.1)*step(.3,vN.y);L*=mix(vec3(1.),vec3(s,s*1.01,s*1.03),1.);}}
  vec3 c=alb*L;
  if(snowy>.5){ // light travels a little way inside snow; crystals catch the sun and the lamps
    c+=alb*(vAmb*.05*vec3(.6,.9,1.3)+vLamp*.05); if(near>.02){vec3 g=floor(vW*150.);float s=hash3(g);float tw=step(.9965,s)*pow(sat(.5+.5*sin(uTime*(1.5+3.*hash3(g+3.))+s*900.+dot(V,vec3(31.,17.,43.))*9.)),12.);c+=(sunL*3.5+vLamp*1.8+vAmb*.7)*tw*near*(1.+2.*uFest);} }
  float rough=vX.z; vec3 R=reflect(-V,n); float nv=sat(dot(n,V));
  if(m==3){float F=.04+.55*pow(1.-nv,5.);c=mix(c,envRef(R,2.5+rough*3.),F*.8)+${C(.62, .06, 232)}*vAmb*.10;vec3 hv=normalize(V+uSun);c+=sunL*pow(sat(dot(n,hv)),90.)*2.;}
  else if(m==4){float met=snow;vec3 F0=mix(vec3(.05),alb,met);float F=pow(1.-nv,5.);c=c*(1.-met*.75)+envRef(R,2.+rough*4.)*(F0+(1.-F0)*F*(1.-rough))*(.35+.65*sat(vAmb.g*3.));}
  else if((m==7||m==22)&&near>.05){float F=.03+.22*pow(1.-nv,4.);c+=envRef(vec3(R.x,abs(R.y)+.05,R.z),4.)*F*near*.55*sat(vAmb.g*2.5);}
  else if(m==12){float F=.05+.6*pow(1.-nv,4.);c=c*.3+envRef(R,2.)*F;}
  if(es>.02)c+=mix(vAlb,uLampC*.6,.8)*es*lit*(1.+.06*sin(uTime*4.+vW.x*3.+vW.z*5.));
  if(waving())c+=wave(vW)*(alb*.62+.03);
  oC=vec4(haze(c,vW),1.); }`
});
// ---------------------------------------------------------------- the far country: real relief carrying the painted light
export const farMat = () => mat({
  vs: `out vec3 vW;out float vR;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vR=0.;if(rolling()){vec4 q=roll(w.xz);vR=max(0.,q.z);w.y+=q.z*.45;}gl_Position=projectionMatrix*viewMatrix*w;}`,
  fs: /* glsl */`in vec3 vW;in float vR;void main(){vec3 d=normalize(vW-vec3(0.,3.,-27.));vec2 uv=panoUV(d,-6.,45.);vec2 gx=dFdx(uv),gy=dFdy(uv);if(abs(gx.x)>.5)gx=vec2(0.);if(abs(gy.x)>.5)gy=vec2(0.);vec3 c=dec(textureGrad(tFarD,uv,gx,gy).rgb,2.5)*uSkyT*mix(vec3(1.),vec3(1.05,1.,.95),uDay);float tw=.85+.15*sin(uTime*3.+uv.x*4000.);c+=dec(textureGrad(tFarL,uv,gx,gy).rgb,3.)*uP*tw*1.15*(1.+.5*uHold);if(waving()){vec3 k=wave(vW,.55);c+=k*(c*2.6+.05);}c*=1.+vec3(.55,.34,.18)*sat(vR*.16);if(uArK>.004){vec3 k=aurD(vW,vec3(0.,1.,0.))+(uAr[0]+uAr[1])*.5*AUR;c+=k*(c*1.5+.012)*1.1;}if(uFw.w>.5){vec3 q=uFw.xyz-vW;c+=uFwC*(c*1.4+.006)/(1.+dot(q,q)/(uFwR*30.));}if(uTs>.004){vec3 N=normalize(cross(dFdx(vW),dFdy(vW)));if(dot(N,cameraPosition-vW)<0.)N=-N;float s=sat(dot(N,uSun)*1.1+.12);c*=mix(vec3(1.),vec3(.62)+uSunC*.42*s*uSunK,uTs*.8);}oC=vec4(c,1.);}`
});
// ---------------------------------------------------------------- sky dome, sun and moon
export const skyMat = () => mat({
  vs: `out vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww*vec4(1.,1.,.999999,1.);}`,
  fs: /* glsl */`in vec3 vD;const vec3 POLE=vec3(0.,.80,-.60);vec3 about(vec3 v,float a){float c=cos(a),s=sin(a);return v*c+cross(POLE,v)*s+POLE*dot(POLE,v)*(1.-c);}void main(){vec3 d=normalize(vD);float v=(90.-asin(clamp(d.y,-1.,1.))*180./PI)/95.;float u=atan(d.x,-d.z)/(2.*PI);vec2 uv=vec2(u,clamp(v,.001,.995));vec2 gx=dFdx(uv),gy=dFdy(uv);if(abs(gx.x)>.4)gx.x=0.;if(abs(gy.x)>.4)gy.x=0.;uv.x=fract(uv.x-uTl.w);vec3 c=dec(textureGrad(tSky,uv,gx,gy).rgb,2.5);float lm=dot(c,vec3(.2126,.7152,.0722));c*=uSkyT;
 // stars show while it is dusk
 {vec3 q=d*230.;vec3 g=floor(q);float h=hash3(g);if(h>.9905&&d.y>.05){vec3 p=g+.5+.3*(vec3(hash3(g+1.),hash3(g+2.),hash3(g+3.))-.5);float r=length(q-p);c+=vec3(.95,.97,1.1)*smoothstep(.34,.05,r)*(.35+.65*hash3(g+9.))*(1.-.9*uDay)*(.7+.3*sin(uTime*(1.+3.*hash3(g+4.))+h*700.))*smoothstep(1.2,.3,lm*(.4+uDay))*.8*(1.-min(1.,uTl.y*3.));}}
 // the day runs (idea 10): every star draws its circle round the pole
 if(uTl.y>.004){vec3 X=vec3(1.,0.,0.),Y=cross(POLE,X);float rho=acos(clamp(dot(d,POLE),-1.,1.)),ph=atan(dot(d,Y),dot(d,X))-uTl.x,ring=rho/.0088,id=floor(ring),f=abs(fract(ring)-.5),h=hash1(id+3.),n=2.+floor(11.*sin(rho)*(.4+.6*h)),cell=(ph/(2.*PI)+hash1(id*1.7))*n,k=floor(cell),t=(1.-fract(cell))/n*2.*PI,L=min(uTl.z*(.45+.8*hash2(vec2(id,k))),5./n),w=fwidth(ring),a=(1.-smoothstep(max(.10,.6*w),max(.26,1.5*w),f))*pow(max(0.,1.-t/L),1.4);c+=mix(vec3(.62,.80,1.25),vec3(1.25,1.02,.72),step(.62,hash2(vec2(k,id))))*a*uTl.y*(.5+1.3*h*h)*1.5*smoothstep(.02,.10,d.y);}
 float cs=dot(d,uSun);c+=uSunC*uSunK*(smoothstep(.99945,.99965,cs)*22.+.35*pow(max(0.,cs),500.)+.08*pow(max(0.,cs),40.));
 {vec3 md=about(normalize(vec3(.70,.372,-1.)),uTl.x);float g=acos(clamp(dot(d,md),-1.,1.))*180./PI;if(g<4.){vec3 uu=normalize(cross(vec3(0.,1.,0.),md)),vv=cross(md,uu);vec2 p=vec2(dot(d,uu),dot(d,vv))/sin(.95*PI/180.);float r=length(p);float mr=vnoise(p*2.1+4.)*.6+vnoise(p*5.+1.)*.4;vec3 m=mix(vec3(.93,.87,.74),vec3(.60,.56,.50),smoothstep(.35,.75,mr))*(1.5-.5*uDay)*(.86+.14*sqrt(max(0.,1.-r*r)));c=mix(c,m,smoothstep(1.03,.97,r)*(1.-.35*uDay));c+=vec3(.9,.8,.62)*.12*exp(-max(0.,g-.95)*1.4)*(1.-.5*uDay)*step(.97,r);}}
 oC=vec4(c,1.);}`, opts: { side: THREE.BackSide, depthWrite: false }
});
// ---------------------------------------------------------------- the sea
const SWELL = /* glsl */`uniform vec4 uSw,uWa;uniform vec2 uSwR,uWb;float swell(vec2 p){float d=length(p-uSw.xy),r=d-uSwR.x;return uSw.z*exp(-d*d/90.)*(1.+.05*sin(d*2.-uTime*5.))+uSwR.y*exp(-r*r/22.)*cos(r*.7);}`;
export const seaMat = (patch = 0) => mat({ uniforms: { uPatch: { value: patch } },
  vs: SWELL + `uniform float uPatch;out vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);if(uPatch>1.5){int i=int(uPatch)-2;float W=uRw[i],r=max(0.,uRp[i].z+position.x*W);w=vec4(uRp[i].x+sin(position.z)*r,-1.77,uRp[i].y+cos(position.z)*r,1.);w.y+=roll(w.xz).z-.4*smoothstep(2.4,3.,abs(position.x));}else if(uPatch>.5)w.y+=swell(w.xz)+.03-.5*smoothstep(28.,34.,length(position.xz));vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
  fs: SWELL + /* glsl */`in vec3 vW;
 // what shines down there (idea 5): first only a glow, then clearly the shape of a whale
 vec3 below(vec2 g){vec2 d=vW.xz-uWa.xy;float c=cos(uWa.z),s=sin(uWa.z);vec2 q=vec2(d.x*c-d.y*s,d.x*s+d.y*c)/uWb.y+g*.45;if(dot(q,q)>4.)return vec3(0.);float k=uWb.x;q/=mix(.35,1.,k);q.x+=.05*sin(q.y*6.-uTime*2.2)*(.6-q.y);float a=length(q/vec2(.125,.44))-1.,f=length((vec2(abs(q.x),q.y)-vec2(.07,-.47-.0*k))/vec2(.11,.045))-1.,w=length((mat2(.86,-.5,.5,.86)*(vec2(abs(q.x)-.17,q.y-.10)))/vec2(.11,.035))-1.,b=length(q)/.22-1.;float sh=min(a,min(f,w)*.5),e=mix(b,sh,smoothstep(.3,.7,k));float in_=1.-smoothstep(-.35,.25,e),halo=exp(-max(e,0.)*.85);float st=.8+.35*vnoise(vW.xz*.9+uTime*.4);return (${C(.88, .10, 205)}*in_*1.1+${C(.66, .15, 230)}*halo*.9)*uWa.w*st;}
 vec2 wv(vec2 p,float t){vec2 g=vec2(0.);float a=1.;vec2 q=p;for(int i=0;i<4;i++){float an=float(i)*2.1+.4;vec2 d=vec2(cos(an),sin(an));float f=.55*pow(1.9,float(i));float ph=dot(q,d)*f+t*(.7+.35*float(i))+3.*vnoise(q*.23*pow(1.6,float(i))+float(i)*7.);g+=d*cos(ph)*a*.5;a*=.72;}return g;}
 void main(){vec3 V=cameraPosition-vW;float dist=length(V);V/=dist;float k=1./(1.+dist*.012);vec2 g=wv(vW.xz,uTime)*.075*k,g0=g;if(uSw.z+abs(uSwR.y)>.004){vec2 e=vec2(.35,0.);float h=swell(vW.xz);g+=vec2(swell(vW.xz+e.xy)-h,swell(vW.xz+e.yx)-h)/.35;}if(rolling())g+=roll(vW.xz).xy*.35;vec3 n=normalize(vec3(-g.x,1.,-g.y));float nv=sat(dot(n,V));float F=.02+.98*pow(1.-nv,5.);F=mix(F,.55,smoothstep(150.,1500.,dist)*.5);vec3 R=reflect(-V,n);R.y=abs(R.y)+.004;vec3 q=vW+R*(140.)-vec3(60.,1.,-60.);vec3 rd=normalize(mix(q,R*200.,smoothstep(100.,500.,dist)));rd.y=max(rd.y,.012);float lod=clamp(1.+log2(1.+dist*.02),1.,4.);vec3 rf=envRef(rd,lod);rf+=dec(textureLod(tRefL,panoUV(normalize(vec3(rd.x,rd.y*.45+.01,rd.z)),-6.,45.),lod).rgb,3.)*uP*.9;
 vec3 deep=${C(.34, .06, 235)}*uAmb[0]*uSkyT*.55;vec3 c=mix(deep,rf,F);vec3 h=normalize(V+uSun);c+=uSunC*uSunK*(pow(sat(dot(n,h)),420.)*9.+pow(sat(dot(n,h)),60.)*.18);if(waving())c+=wave(vW)*(.05+.35*F+.45*sat(g.x*9.+g.y*5.));if(uArK>.004){vec3 r=reflect(-V,normalize(n+vec3(0.,.6,0.)));float a=atan(r.x,-r.z),e=asin(clamp(r.y,-1.,1.));for(int i=0;i<5;i++){if(uAc[i].w<.004)continue;float q=abs(mod(a-uAc[i].x+PI,2.*PI)-PI)/1.4;c+=uAk[i]*uAc[i].w*(1.-smoothstep(.55,1.,q))*smoothstep(uAc[i].y-.44,uAc[i].y-.30,e)*(1.-smoothstep(uAc[i].y-.10,uAc[i].y+.12,e))*(.55+.45*sin(a*22.+uTime*.6+float(i)*2.))*(.10+.55*F);}c+=(uAr[0]+uAr[1])*.5*.035;}if(uWa.w>.01)c+=below(g0)*(1.-.55*F);if(uWl.w>.004){vec3 l=uWl.xyz-vW;float r2=dot(l,l);l/=sqrt(r2);c+=vec3(.16,.62,.95)*uWl.w*(pow(sat(dot(reflect(-V,n),l)),26.)*3.2+.55/(1.+r2/120.));}if(uFw.w>.5){vec3 l=uFw.xyz-vW;float r2=dot(l,l);l/=sqrt(r2);c+=uFwC*(pow(sat(dot(reflect(-V,n),l)),30.)*2.4+.10)/(1.+r2/(uFwR*8.));}oC=vec4(haze(c,vW),1.);}`
});
