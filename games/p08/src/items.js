// Small things: moon drops, the lantern, parcels, bubbles with house marks, guiding lights, paper-lantern boats, thank-you ornaments.
// Everything that repeats is instanced: 12 draws at most (see DRAWS at the end).
import * as THREE from 'three';
import { material, U } from './shared.js';
import { loadPack } from './meshpack.js';
import { SHADOW_GLSL, SU } from './shadows.js';

export const MOON = new THREE.Vector3(0.52, 0.80, 1.30), FLAME = new THREE.Vector3(1.0, 0.50, 0.17);
const MAX_DROPS = 400, CAP = 640, MAX_TORO = 40, V3 = THREE.Vector3;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);
const back = t => { const s = 1.9, u = t - 1; return u * u * ((s + 1) * u + s) + 1; };

// ------------------------------------------------------------------ one surface shader for every modelled thing
const NOISE = /* glsl */`
float h31(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
float vn(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }
// what a shiny thing sees at night: dim sky, dark ground, the moon, the nearest lamps
vec3 night(vec3 P,vec3 R,float ro,float mv){ float y=R.y,m=sat(dot(R,uMoonDir)); vec3 c=mix(vec3(.030,.036,.055),uSkyCol*mix(1.5,.85,sat(y)),smoothstep(-.12-ro*.5,.10+ro*.5,y));
 c+=uMoonCol*mv*(pow(m,mix(380.,9.,sqrt(ro)))*mix(9.,.35,sqrt(ro))+.14*m*m*m);
 for(int i=0;i<NL;i++){ vec3 L=uLP[i].xyz-P; float d=length(L); float q=sat(dot(R,L/d)); c+=uLC[i]*lampAtt(d,uLP[i].w)*(pow(q,mix(160.,6.,sqrt(ro)))*mix(3.2,.45,sqrt(ro))+.10*q); }
 vec3 L=uLan.xyz-P; float d=length(L); float q=sat(dot(R,L/max(d,1e-3))); c+=uLanC*lampAtt(d,uLan.w)*(pow(q,24.)*.8+.10*q); return c; }
`;
const surfVert = /* glsl */`
in vec4 aCol; in vec4 aX; out vec3 vP; out vec3 vN; out vec2 vUv; flat out float vLay; out vec3 vTint; flat out float vK; out float vEm; out vec3 vL; flat out float vLit;
#ifdef TORO
in float aLit;
#endif
void main(){ mat4 M=modelMatrix; vLit=1.;
#ifdef USE_INSTANCING
 M=modelMatrix*instanceMatrix;
#endif
#ifdef TORO
 vLit=aLit;
#endif
 vec4 w=M*vec4(position,1.); vP=w.xyz; vN=mat3(M)*normal; vL=position; vUv=uv; vLay=aCol.a; vTint=aCol.rgb; vEm=aX.x; vK=aX.w; gl_Position=projectionMatrix*viewMatrix*w; }`;
const surfFrag = SHADOW_GLSL + NOISE + /* glsl */`
uniform sampler2DArray uAlb,uNrm; uniform float uBaseY,uSelf,uFade,uGain; uniform vec3 uSelfCol;
in vec3 vP; in vec3 vN; in vec2 vUv; flat in float vLay; in vec3 vTint; flat in float vK; in float vEm; in vec3 vL; flat in float vLit;
float knitH(vec2 q){ float x=abs(fract(q.x)-.5),t=fract(q.y-x*1.15)*2.-1.; float l=(x-.25)*4.; return sqrt(max(1.-t*t*.96,0.))*(1.-.55*l*l*l*l)*(.86+.14*sin((q.y-x*1.15)*6.283*0.+(x*9.+t*2.2)*4.)); }
void main(){ if(vP.y<uClipY) discard; int K=int(vK+.5); vec3 V=normalize(cameraPosition-vP),n0=normalize(vN); if(dot(n0,V)<0.) n0=-n0; vec3 N=n0; vec3 al=vTint; float ro=.62,ao=1.,wrap=.15,spec=1.; vec3 F0=vec3(0); vec3 add=vec3(0); vec3 trans=vec3(0);
 vec3 dx=dFdx(vP),dy=dFdy(vP); vec2 ux=dFdx(vUv),uy=dFdy(vUv); vec3 a_=cross(dy,n0),b_=cross(n0,dx); vec3 tg=a_*ux.x+b_*uy.x,bt=a_*ux.y+b_*uy.y; float im=inversesqrt(max(max(dot(tg,tg),dot(bt,bt)),1e-20)); float px=max(length(ux),length(uy));
 if(K==0){ vec3 q=vec3(vUv,floor(vLay+.5)); al*=texture(uAlb,q).rgb; vec3 nr=texture(uNrm,q).xyz; vec2 nn=nr.xy*2.-1.; N=normalize(n0*sqrt(max(1.-dot(nn,nn),.05))+(tg*nn.x+bt*nn.y)*im); ro=clamp(nr.z,.2,1.); }
 else if(K==1){ float g=vn(vL*38.)*.6+vn(vL*110.)*.4; F0=al*(.80+.28*g); ro=.20+.16*g; al*=.10; N=normalize(n0+(vec3(vn(vL*90.),vn(vL*90.+7.),vn(vL*90.+13.))-.5)*.10); }
 else if(K==5){ vec2 q=vUv; float r=floor(q.x); q.y+=.5*mod(r,2.); vec2 f=vec2(fract(q.x),fract(q.y)-.5); float d=length(vec2(f.x-.15,f.y*1.1)); float k=smoothstep(1.1,.5,px)*step(.001,vUv.x+vUv.y); float e=smoothstep(.80,.55,d); N=normalize(n0+(tg*(f.x-.5)*.42+bt*f.y*.5)*im*k); float id=h31(vec3(r,floor(q.y),3.)); al*=mix(1.,.80+.20*e+.16*(id-.4),k); F0=al*.80+.06; ro=.22+.10*id; al*=.60; add+=.05*k*uMoonCol*al*sat(N.y); }
 else if(K==4){ float s=vn(vec3(vUv.x*5.,vUv.y*1.2,vK)); al*=.86+.28*s; ro=.55; wrap=.4; trans=al*.75; spec=.5; }
 else if(K==6){ al*=.86+.26*vn(vL*260.); ro=.82; spec=.45; wrap=.25; }
 else if(K==7){ vec2 q=vUv; float k=smoothstep(.75,.28,px),e=.05; float h=knitH(q),hx=knitH(q+vec2(e,0))-h,hy=knitH(q+vec2(0,e))-h; N=normalize(n0-(tg*hx+bt*hy)*im*k*3.2*.32/e*.12*2.2); ao=mix(.80,.44+.60*h,k); float w=fwidth(q.y)+.04;
  if(vLay>.5){ float p=vLay>1.5?22.:26.,m=mod(q.y+(vLay>1.5?-4.:8.),p); float s=smoothstep(0.,w,m)*smoothstep(6.+w,6.,m); al=mix(al,vec3(.80,.70,.54)*max(max(al.r,al.g),al.b)*1.55,s); }
  ro=.95; spec=.15; wrap=.45; add+=al*pow(1.-sat(dot(n0,V)),3.)*uSkyCol*2.2; }
 else if(K==8){ vec2 q=vUv; if(vLay>.5&&vLay<1.5){ vec2 c=q/.046,w=fwidth(c)+.03; vec2 f=abs(fract(c)-.5)*2.; vec2 s=smoothstep(.5-w,.5+w,f); al=mix(vec3(.86,.84,.78)*max(al.r,max(al.g,al.b))/.62,al,(s.x+s.y)*.5); } else if(vLay>1.5){ float c=q.x/.034,w=fwidth(c)+.03,f=abs(fract(c)-.5)*2.; al=mix(vec3(.84,.86,.86)*max(al.r,max(al.g,al.b))/.40,al,smoothstep(.52-w,.52+w,f)); }
  vec2 t=q*950.; float k=smoothstep(2.2,.8,length(fwidth(t))); al*=1.-.20*k*(sin(t.x)*sin(t.y)*.5+.5); al*=.93+.14*vn(vec3(q*60.,1.)); ro=.85; spec=.3; wrap=.35; trans=al*.25; }
 else if(K==9){ float f=vn(vec3(vUv*vec2(26.,9.),1.))*.5+vn(vec3(vUv*vec2(80.,30.),4.))*.5; al*=.72+.25*f; wrap=.5; spec=.2; if(vEm>.001){ float d=length((vL-vec3(0,.112,0))*vec3(1.,.95,1.)); float fl=.93+.07*sin(uTime*7.3+vP.x*3.1)*sin(uTime*4.1+vP.z*2.3); float gl=exp(-d*d*120.); add+=mix(vec3(1.,.36,.075),vec3(1.,.55,.20),gl)*vTint*vEm*vLit*fl*(vEm>1.05?5.:(2.0*gl*(.45+.75*pow(sat(dot(n0,V)),1.4))+.42)*(.70+.55*f)); } }
 else if(K==10){ al*=.92+.14*vn(vL*70.); ro=.26; wrap=.25; add+=night(vP,reflect(-V,n0),.12,1.)*(.035+.5*pow(1.-sat(dot(n0,V)),5.)); }
 else if(K==11){ float g=vn(vL*70.),h=vn(vL*240.); al*=mix(vec3(.74,.62,.50),vec3(1.10,1.08,1.05),smoothstep(.2,.75,g))*(.88+.24*h); float fl=smoothstep(.55,.95,n0.y)*smoothstep(.42,.70,vn(vL*48.+5.)*.6+h*.4); al=mix(al,vec3(.78,.74,.66),fl*.55); ro=.55; wrap=.35; trans=al*.18; N=normalize(n0+(vec3(h,vn(vL*240.+9.),vn(vL*240.+17.))-.5)*.35); }
 float mv=probeMoon(vP,uBaseY)*dynMoonShadow(vP,n0),sk=probeSky(vP),ls=dynLampShadow(vP,n0);
 if(K==2){ float nv=sat(dot(N,V)),F=.04+.96*pow(1.-nv,5.); vec3 R=reflect(-V,N); vec3 c=night(vP,R,.04,mv)*F*1.4; vec3 t0=refract(-V,N,.66); float s=vn(vL*30.); vec3 T=vec3(night(vP,refract(-V,N,.69),.10,mv).r,night(vP,t0,.10,mv).g,night(vP,refract(-V,N,.63),.10,mv).b);
  float yb=t0.y+.10*(s-.5),hz=exp(-sq(yb*4.2))+.55*exp(-sq((yb-.55)*7.))+.35*exp(-sq((yb+.62)*6.)); float inner=pow(sat(dot(-t0,uMoonDir)*.5+.5),6.);   // bright horizon seen upside down in every prism
  c+=T*al*1.2+al*(uMoonCol*(.02+.26*hz*(.35+.65*nv)+.22*pow(1.-nv,2.)+.20*inner)*mix(.45,1.,mv)+vec3(.02,.05,.07))+lanternDiffuse(vP,N,.6)*al*.10+lampsDiffuse(vP,N,.6)*al*.10+uMoonCol*ggx(N,V,uMoonDir,.13)*mv*2.; c+=al*uSelf*uSelfCol*.25*(.4+nv); outColor=vec4(applyFog(c,vP)*uGain,1.); return; }
 if(K==3){ float nv=sat(dot(N,V)); al*=.88+.16*cos(6.283*(nv*1.25+vn(vL*24.)*.35+vec3(0.,.33,.67))); ro=.24; wrap=.35; add+=night(vP,reflect(-V,N),.10,mv)*(.06+.6*pow(1.-nv,4.)); add+=.06*uMoonCol*cos(6.283*(nv*1.6+vec3(.1,.45,.8)))*pow(1.-nv,1.5)*.5; }
 vec3 E=uMoonCol*sat((dot(N,uMoonDir)+wrap*.4)/(1.+wrap*.4))*mv+uSkyCol*sk*(.62+.38*N.y)+uBounceCol*.05*(1.-.5*N.y)*sk; E+=lampsDiffuse(vP,N,wrap)*ls+lanternDiffuse(vP,N,wrap+.05); E+=uSelf*uSelfCol*(.55+.45*sat(dot(N,V)));
 vec3 c=al*E*ao; if(dot(trans,trans)>0.) c+=trans*(uMoonCol*sat(-dot(N,uMoonDir))*mv+lampsDiffuse(vP,-N,0.)*ls*.8+lanternDiffuse(vP,-N,0.)*.6);
 if(F0.r+F0.g+F0.b>0.) c+=F0*(night(vP,reflect(-V,N),ro,mv)*1.5+uMoonCol*ggx(N,V,uMoonDir,ro)*mv*9.+lampsSpec(vP,N,V,ro)*ls*14.+uSelf*uSelfCol*(.25+1.5*pow(sat(.5+.5*dot(N,normalize(V*.5+vec3(-.2,.9,.1)))),5.)));
 else c+=(uMoonCol*ggx(N,V,uMoonDir,ro)*mv*.8+lampsSpec(vP,N,V,ro)*.7*ls)*spec*ao;
 c+=add; outColor=vec4(applyFog(c,vP)*uGain,1.); }`;
/** surface material for items.bin meshes. uSelf = a little light of its own so that the thing in the hand can always be read */
export function itemMaterial({ self = .07, defines = {}, side = THREE.FrontSide } = {}) {
  return material({ side, defines, uniforms: { ...SU, uBaseY: { value: 1.2 }, uSelf: { value: self }, uSelfCol: { value: new V3(.80, .90, 1.10) }, uFade: { value: 1 }, uGain: { value: 1 } }, vert: surfVert, frag: surfFrag });
}

// ------------------------------------------------------------------ drops: instanced little lenses of light
const dropVert = /* glsl */`
in vec4 iA; in vec4 iB; in vec4 iC; out vec3 vN; out vec3 vP; out vec3 vC; out float vF; out float vY; out vec3 vAx;
void main(){ float tail=iB.w; vec3 p=position; float up=max(p.y,0.); p.xz*=1.-smoothstep(0.,1.,p.y)*min(tail,1.)*.55; p.y+=up*up*tail*.80; vec3 n=normalize(vec3(normal.x*(1.+.45*tail*up),normal.y*(1.-.35*tail*up)+.15*tail*up,normal.z*(1.+.45*tail*up)));
 vec3 ax=normalize(iB.xyz+vec3(0,1e-4,0)); vec3 sx=normalize(abs(ax.y)>.99?vec3(1,0,0):cross(vec3(0,1,0),ax)),sz=cross(sx,ax); mat3 B=mat3(sx,ax,sz);
 vec4 c=modelMatrix*vec4(iA.xyz,1.); float d=length(c.xyz-cameraPosition); float r=iA.w*max(1.,d*uMinPx/max(iA.w,1e-4)*step(1e-4,iA.w)); vF=1./max(1.,(r/max(iA.w,1e-4))*(r/max(iA.w,1e-4)));
 mat3 M=mat3(modelMatrix)*B; vP=c.xyz+M*(p*r); vN=M*n; vAx=M[1]; vY=p.y; vC=iC.rgb*iC.w; gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.); }`;
const dropFrag = /* glsl */`
in vec3 vN; in vec3 vP; in vec3 vC; in float vF; in float vY; in vec3 vAx;
void main(){ if(vP.y<uClipY) discard; vec3 N=normalize(vN),V=normalize(cameraPosition-vP); float nv=sat(dot(N,V));
 float core=pow(sat(dot(N,normalize(V-vAx*.42*(1.-abs(dot(V,vAx)))))) ,mix(10.,26.,nv));                      // the light sits low in the drop
 float rim=pow(1.-nv,2.2); vec3 R=reflect(-V,N); float sp=pow(sat(dot(R,uMoonDir)),90.); vec3 T=refract(-V,N,.75); float ca=pow(sat(dot(T,-uMoonDir)*.5+.5),5.);  // moonlight gathered on the far side
 float halo=pow(nv,3.); vec3 deep=vC*vec3(.30,.62,1.);
 vec3 c=vC*core*7.5+deep*(halo*.42+rim*rim*2.1+.09+ca*.9*(1.-halo))*(1.-.45*smoothstep(.1,1.5,vY))+uMoonCol*sp*5.; c*=mix(.55,1.,vF); float a=sat(.30+core+rim*.45+halo*.2);
 float fg=exp(-length(vP-cameraPosition)*uFogDens*.7); outColor=vec4(c*fg,a*fg); }`;
// ------------------------------------------------------------------ light lying on the ground or on the water
const decalVert = /* glsl */`
in vec4 iA; in vec4 iB; in vec4 iC; out vec2 vQ; out vec3 vC; flat out vec4 vB; out vec3 vP;
void main(){ vQ=position.xz; vB=iB; vC=iC.rgb*iC.w; vec4 w=modelMatrix*vec4(iA.xyz+position*iA.w,1.); vP=w.xyz; w.xyz+=normalize(cameraPosition-w.xyz)*.03; gl_Position=projectionMatrix*viewMatrix*w; }`;
const decalFrag = NOISE + /* glsl */`
in vec2 vQ; in vec3 vC; flat in vec4 vB; in vec3 vP;
float ringAt(float r,float at,float w){ float q=(r-at)/w; return exp(-q*q); }
void main(){ if(vP.y<uClipY) discard; float r=length(vQ); if(r>1.) discard; float e=smoothstep(1.,.8,r),t=vB.y,a=0.; int K=int(vB.x+.5); float an=atan(vQ.y,vQ.x);
 if(K==0){ a=(exp(-r*r*5.5)*.8+exp(-r*r*40.)*.7)*e; }
 else if(K==1){ float w=.05+.02*sin(uTime*1.6); float s=.75+.25*sin(an*3.+uTime*.7)*sin(an*2.-uTime*.5); float br=.5+.5*sin(uTime*2.1); a=ringAt(r,.72+.03*br,w)*1.15*s+ringAt(r,.46+.02*br,.03)*.35*(1.5-s)+exp(-r*r*3.2)*(.20+.10*br); a*=e; }
 else if(K==2){ float q=1.-(1.-t)*(1.-t); a=ringAt(r,.10+.74*q,.055+.03*t)*(1.-t)*1.5+ringAt(r,.05+.42*q,.05)*(1.-t)*.7+exp(-r*r*22.)*(1.-t)*(1.-t)*1.4; a*=e; }
 else if(K==3){ float s=0.; for(int i=0;i<3;i++){ float q=t*1.25-float(i)*.16; if(q>0.) s+=ringAt(r,q*.86,.022+.02*q)*sat(1.-q)*(1.-.22*float(i)); } vec2 md=normalize(uMoonDir.xz); a=s*(.30+1.5*pow(sat(dot(vQ/max(r,1e-3),md)*.5+.5),3.)+.5*pow(sat(-dot(vQ/max(r,1e-3),md)*.5+.5),6.))+exp(-r*r*60.)*(1.-t)*(1.-t)*.8; a*=e; }
 else { float w=vn(vec3(vP.x*5.+uTime*.35,vP.z*9.-uTime*.5,uTime*.5)); float st=vn(vec3(vP.x*2.2-uTime*.3,vP.z*21.+uTime*.9,uTime*.8)); a=(exp(-r*r*4.2)*(.10+2.2*w*w*st*st)+exp(-r*r*22.)*.55)*e; }
 float d=length(vP-cameraPosition); outColor=vec4(vC*a*exp(-d*uFogDens),1.); }`;
// ------------------------------------------------------------------ thin glass: speech bubbles and the globe of the lantern
const glassVert = /* glsl */`
#ifdef BUBBLE
in vec4 iA; in vec4 iB;
#endif
out vec3 vN; out vec3 vP; out vec3 vL; flat out vec4 vB;
void main(){ vec3 p=position,n=normal; vB=vec4(1,0,0,0);
#ifdef BUBBLE
 vB=iB; float w=.012*sin(uTime*2.3+position.y*4.+iB.y)+.010*sin(uTime*1.7+position.x*5.+iB.y*2.); p=iA.xyz+position*(1.+w)*iA.w; n=position;
#endif
 vL=position; vec4 q=modelMatrix*vec4(p,1.); vP=q.xyz; vN=mat3(modelMatrix)*n; gl_Position=projectionMatrix*viewMatrix*q; }`;
const glassFrag = NOISE + /* glsl */`
in vec3 vN; in vec3 vP; in vec3 vL; flat in vec4 vB; uniform float uAmt; uniform vec3 uGlow; uniform vec2 uGY;
void main(){ if(vP.y<uClipY) discard; vec3 N=normalize(vN),V=normalize(cameraPosition-vP); float nv=abs(dot(N,V)); if(dot(N,V)<0.) N=-N; vec3 R=reflect(-V,N); float F=.04+.96*pow(1.-nv,4.); vec3 e=night(vP,R,.03,1.);
 vec3 ir=.5+.5*cos(6.283*(nv*1.35+.22*vL.y+.10*sin(uTime*.6+vL.x*3.)+vec3(0.,.33,.67)));
#ifdef BUBBLE
 float edge=pow(1.-nv,2.6); vec3 c=e*F*2.2+ir*vec3(.55,.75,1.)*edge*.62+uMoonCol*(.030+.10*pow(1.-nv,1.3)); float a=mix(.40,.12,smoothstep(.0,.8,1.-nv))*vB.z; a=max(a,edge*.35);
 vec3 h=normalize(vec3(-.45,.62,.0)); vec3 rt=normalize(cross(vec3(0,1,0),V)); float g=sat(dot(N,normalize(V*.55+vec3(0,1,0)*.62-rt*.52))); c+=vec3(.8,.92,1.15)*(smoothstep(.972,.992,g)*1.1); c+=vec3(.6,.75,1.)*smoothstep(.80,1.,sat(dot(N,normalize(V*.35-vec3(0,1,0)*.75+rt*.55))))*.12;
 vec3 body=vec3(.020,.034,.070); outColor=vec4((c+body*a)*vB.x,a*vB.x);
#else
 float s=vn(vL*vec3(34.,12.,34.)); vec3 c=e*F*1.9+uMoonCol*pow(1.-nv,2.2)*.24+ir*pow(1.-nv,3.)*.10; float y=sat((vL.y-uGY.x)/(uGY.y-uGY.x)); float low=exp(-y*mix(3.4,1.1,uAmt));
 c+=uGlow*uAmt*(.12+.42*pow(nv,1.5)*low+.60*pow(1.-nv,1.6))*(.86+.28*s); float a=.05+.22*pow(1.-nv,2.); outColor=vec4(c,a);
#endif
}`;
const premult = { transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor };

/** instanced geometry whose iA/iB/iC are rewritten on the CPU. begin(); put(...); end() */
function instanced(base, cap, names = ['iA', 'iB', 'iC']) {
  const g = new THREE.InstancedBufferGeometry(); g.index = base.index; for (const k of ['position', 'normal']) if (base.attributes[k]) g.setAttribute(k, base.attributes[k]);
  const at = names.map(n => { const a = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4).setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); return a; });
  let n = 0; g.instanceCount = 0;
  return { geometry: g, get n() { return n; }, begin() { n = 0; }, put(...v) { if (n >= cap) return; for (let k = 0; k < at.length; k++) { const a = at[k].array, o = n * 4, s = k * 4; a[o] = v[s]; a[o + 1] = v[s + 1]; a[o + 2] = v[s + 2]; a[o + 3] = v[s + 3]; } n++; }, end() { g.instanceCount = n; for (const a of at) { a.clearUpdateRanges(); a.addUpdateRange(0, n * 4); a.needsUpdate = true; } return n; } };
}
/** items.bin stores 24-byte vertices; expand them to what the shaders read */
function unpack(g, ex) {
  const q = g.attributes, n = q.qp.count, f = (k, m, fn) => { const a = new Float32Array(n * m); fn(a, q[k].array); return new THREE.BufferAttribute(a, m); };
  const o = new THREE.BufferGeometry(); o.setIndex(g.index);
  o.setAttribute('position', f('qp', 3, (a, s) => { for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) a[i * 3 + k] = s[i * 4 + k] * ex.sp; }));
  o.setAttribute('normal', new THREE.BufferAttribute(q.qn.array, 4, true));
  o.setAttribute('uv', f('qu', 2, (a, s) => { for (let i = 0; i < n * 2; i++) a[i] = s[i] * ex.su; }));
  o.setAttribute('aCol', f('qc', 4, (a, s) => { for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) { const c = s[i * 4 + k] / 255; a[i * 4 + k] = c * c * 2.5; } a[i * 4 + 3] = s[i * 4 + 3]; } }));
  o.setAttribute('aX', f('qx', 4, (a, s) => { for (let i = 0; i < n; i++) { a[i * 4] = s[i * 4] / 85; a[i * 4 + 1] = s[i * 4 + 1]; a[i * 4 + 2] = s[i * 4 + 2]; a[i * 4 + 3] = s[i * 4 + 3]; } }));
  o.boundingBox = new THREE.Box3(new V3(...ex.box[0]), new V3(...ex.box[1])); o.boundingSphere = o.boundingBox.getBoundingSphere(new THREE.Sphere()); return o;
}
export const CREST = { fisher: 'fish', granny: 'yarn', bridge: 'bridge', baker: 'bread', child: 'boat', clock: 'clock', flower: 'flower', ferry: 'oar', light: 'light' };

export async function createItems(ctx) {
  const pack = await loadPack((ctx.base || '') + 'assets/items.bin'), meta = pack.meta, bus = ctx.bus, geo = {};
  for (const k of pack.names) { const m = pack.get(k); geo[k] = unpack(m.geometry, m.extra); }
  const root = new THREE.Group(); root.name = 'items'; const v = new V3(), w = new V3(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), e0 = new THREE.Euler(), m4 = new THREE.Matrix4(), up = new V3(0, 1, 0);
  let T = 0, cam = ctx.camera; const vec = p => p.isVector3 ? p : Array.isArray(p) ? v.set(p[0], p[1], p[2]) : v.set(p.x, p.y ?? 0, p.z);
  const inScene = o => { for (; o; o = o.parent) if (o === ctx.scene) return true; return false; };
  // the swell of water.js (heightAt); the same formula is kept here so that floating things agree with the water even when ctx.water is not set
  const waveY = (x, z) => { const t = U.uTime.value; return ctx.water?.heightAt ? ctx.water.heightAt(x, z) : .016 * Math.sin((x * .55 + z * .83) * 1.05 - t * 1.35) + .012 * Math.sin((x * -.71 + z * .70) * 1.7 + t * 1.7 + 1.3) + .010 * Math.sin((x * .95 - z * .3) * .62 - t * 1.05 + 4); };

  // ---- parcels
  const parcelMat = itemMaterial({ self: .10, side: THREE.DoubleSide }), parcels = {}, KEYS = ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7'];
  function parcel(id) {
    const k = typeof id === 'number' ? 'P' + id : id; if (parcels[k]) return parcels[k]; if (!KEYS.includes(k)) throw new Error('no parcel ' + id);
    const g = new THREE.Group(), m = new THREE.Mesh(geo[k], parcelMat); g.name = k; g.add(m); g.mesh = m; g.box = geo[k].boundingBox; ctx.casters.push(m); return parcels[k] = g;
  }

  // ---- lantern: hangs from the grip like a pendulum, whatever the hand does
  const lantern = new THREE.Group(), swing = new THREE.Group(); lantern.name = 'lantern'; lantern.add(swing); const LC = new V3(0, meta.lantern.cy, 0), cap30 = meta.slots.length;
  const frameMesh = new THREE.Mesh(geo.lanternFrame, itemMaterial({ self: .10, side: THREE.DoubleSide })); swing.add(frameMesh); ctx.casters.push(frameMesh);
  const glowU = { uAmt: { value: 0 }, uGlow: { value: MOON.clone() }, uGY: { value: new THREE.Vector2(LC.y - .098, LC.y + .108) } };
  const glassMesh = new THREE.Mesh(geo.lanternGlass, material({ ...premult, depthWrite: false, uniforms: glowU, vert: glassVert, frag: glassFrag })); glassMesh.renderOrder = 7; glassMesh.userData.noReflect = glassMesh.userData.noShadow = true; swing.add(glassMesh);
  // a drop is a 16 x 10 sphere whose upper half is drawn out into a tip by the shader
  const ball = new THREE.SphereGeometry(1, 16, 10), dropU = { uMinPx: { value: .0032 } }, dropMat = (px) => material({ ...premult, uniforms: { uMinPx: { value: px } }, vert: 'uniform float uMinPx;\n' + dropVert, frag: dropFrag });
  const inner = instanced(ball, cap30 + 2), innerMesh = new THREE.Mesh(inner.geometry, dropMat(0)); innerMesh.frustumCulled = false; innerMesh.renderOrder = 6; innerMesh.userData.noReflect = innerMesh.userData.noShadow = true; swing.add(innerMesh);
  let amount = 0, shown = 0, pulse = 0; const slotT = new Float32Array(cap30).fill(-1), lc = new V3(0, -99, 0), pend = { p: new V3(), v: new V3(), a: 0, b: 0, va: 0, vb: 0, on: false };
  lantern.setAmount = (n, instant) => { n = clamp(n | 0, 0, cap30); if (n > amount) { pulse = 1; for (let i = amount; i < n; i++) slotT[i] = instant ? T - 9 : T; } amount = n; if (instant) shown = n; };
  Object.defineProperty(lantern, 'amount', { get: () => amount });
  /** world position of the middle of the globe */
  lantern.center = o => o.copy(lc);
  function updateLantern(dt) {
    const live = inScene(lantern); if (!live) { lc.set(0, -99, 0); return; }
    lantern.updateWorldMatrix(true, false); v.setFromMatrixPosition(lantern.matrixWorld); q0.setFromRotationMatrix(m4.extractRotation(lantern.matrixWorld)); e0.setFromQuaternion(q0, 'YXZ'); const yaw = e0.y;
    if (!pend.on || v.distanceTo(pend.p) > 1.5) { pend.on = true; pend.p.copy(v); pend.v.set(0, 0, 0); pend.a = pend.b = pend.va = pend.vb = 0; }
    if (dt > 0) { w.copy(v).sub(pend.p).divideScalar(dt); const ax = clamp((w.x - pend.v.x) / dt, -14, 14), az = clamp((w.z - pend.v.z) / dt, -14, 14); pend.v.lerp(w, Math.min(1, dt * 14)); pend.p.copy(v);
      const k = 26, c = 2.1, wx = .012 * Math.sin(T * 1.3), wz = .012 * Math.sin(T * 1.05 + 1); pend.va += (-k * (pend.a - wx) - c * pend.va - ax * 1.15) * dt; pend.vb += (-k * (pend.b - wz) - c * pend.vb - az * 1.15) * dt; pend.a = clamp(pend.a + pend.va * dt, -.55, .55); pend.b = clamp(pend.b + pend.vb * dt, -.55, .55); }
    q1.setFromEuler(e0.set(-pend.b, 0, pend.a, 'XYZ')).multiply(new THREE.Quaternion().setFromAxisAngle(up, yaw)); swing.quaternion.copy(q0).invert().multiply(q1); swing.updateWorldMatrix(false, true); lc.copy(LC).applyMatrix4(swing.matrixWorld);
    shown += (amount - shown) * Math.min(1, dt * 5); pulse = Math.max(0, pulse - dt * 2.2); const a = shown / cap30, L = a <= 0 ? 0 : Math.pow(a, .7);
    glowU.uAmt.value = .05 + .95 * L + .25 * pulse; const P = (.12 + 2.2 * L) * (1 + .5 * pulse * pulse) * (1 + .03 * Math.sin(T * 2.1)); U.uLan.value.set(lc.x, lc.y, lc.z, 5.5 + 2 * L); U.uLanC.value.copy(MOON).multiplyScalar(P);
    inner.begin(); const R = meta.slotR;
    for (let i = 0; i < amount; i++) { const s = meta.slots[i], t = clamp((T - slotT[i]) / .45), fall = (1 - t) * (1 - t) * .11, b = .0016 * Math.sin(T * 1.7 + i * 2.1), r = R * (.80 + .3 * ((i * 7 % 10) / 10)) * back(t); inner.put(s[0], s[1] + fall + b, s[2], r, Math.sin(i * 2.4) * .25, 1, Math.cos(i * 1.7) * .25, .18 + .5 * (1 - t), MOON.x, MOON.y, MOON.z, .95 + .16 * Math.sin(T * 1.3 + i * 1.9) + .8 * (1 - t)); }
    inner.end();
  }

  // ---- drops
  const fx = instanced(ball, CAP), fxMesh = new THREE.Mesh(fx.geometry, dropMat(.0032)); fxMesh.frustumCulled = false; fxMesh.renderOrder = 5; fxMesh.name = 'drops'; fxMesh.userData.noShadow = true; root.add(fxMesh);
  const pg = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), decal = instanced(pg, 512), decalMesh = new THREE.Mesh(decal.geometry, material({ transparent: true, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, vert: decalVert, frag: decalFrag }));
  decalMesh.frustumCulled = false; decalMesh.renderOrder = 4; decalMesh.userData.noReflect = decalMesh.userData.noShadow = true; root.add(decalMesh);
  const drops = [], free = [], sparks = [], flights = [], rings = []; let collected = 0, chainK = 0, onGot = null, chainT = -9;
  /** y = 0.35 above the ground (a soft pool of light is laid at y - 0.35), or anything below 0.3 for the water */
  function addDrops(list) {
    const ids = []; for (const d of list) { let i = free.length ? free.pop() : drops.length; if (i >= MAX_DROPS) break; const wet = d.wet ?? d.sea ?? d.y < .3; drops[i] = { i, x: d.x, y: d.y, z: d.z, wet, state: 'idle', t: T + (d.delay || 0), ph: Math.random() * 6.28, r: .062 * (d.size || 1) * (.88 + .24 * Math.random()), tag: d.tag, sx: 0, sy: 0, sz: 0, px: 0, py: 0, pz: 0 }; ids.push(i); if (wet && d.ripple !== false && T > .5) tapRing(d.x, 0, d.z, .6); } return ids;
  }
  const alive = d => d && d.state !== 'gone', idle = d => d && d.state === 'idle' && T >= d.t;
  function take(d, delay = 0) { d.state = 'called'; d.t = T + delay; }
  /** the neighbours of drop i (within 2.2 m, then theirs) lift off one after another */
  function chainPull(i, max = 7) {
    const s = drops[i]; if (!s) return 0; if (idle(s)) take(s, 0); const seen = [s]; let n = 0;
    for (let k = 0; k < seen.length && n < max; k++) { const a = seen[k], near = drops.filter(d => idle(d) && !seen.includes(d) && Math.hypot(d.x - a.x, d.z - a.z) < 2.2 && Math.abs(d.y - a.y) < 1.6).sort((p, q) => Math.hypot(p.x - a.x, p.z - a.z) - Math.hypot(q.x - a.x, q.z - a.z)); for (const d of near) { if (n >= max) break; take(d, .12 * ++n); seen.push(d); } }
    return n;
  }
  /** call every frame. drops within radius of pos fly into the lantern; onCollect({index,tag,chain}) at each arrival */
  function collectNear(pos, radius = 1.35, onCollect, max) { if (onCollect) onGot = onCollect; let n = 0; for (const d of drops) if (idle(d)) { const dx = d.x - pos.x, dz = d.z - pos.z; if (dx * dx + dz * dz < radius * radius && Math.abs(d.y - pos.y) < 2.4) { take(d, 0); n += 1 + chainPull(d.i, max); } } return n; }
  function spark(p, n, sp = .9, col = MOON, r = .012, life = .7, g = -1.2) { for (let i = 0; i < n; i++) { if (sparks.length > 110) sparks.shift(); const a = Math.random() * 6.283, h = Math.random(), s = sp * (.4 + .6 * Math.random()); sparks.push({ x: p.x, y: p.y, z: p.z, vx: Math.cos(a) * s * Math.sqrt(1 - h * h * .5), vy: s * (h * 1.1 + .15), vz: Math.sin(a) * s * Math.sqrt(1 - h * h * .5), t: 0, life: life * (.6 + .6 * Math.random()), r: r * (.6 + .8 * Math.random()), g, col }); } }
  /** n drops pour from a to b in an arc (Vector3 or function). onArrive() after the last one, onEach(i) for every one */
  function flyDrops(from, to, n = 3, onArrive, onEach) { const F = typeof from === 'function' ? from : (c => () => c)(from ? vec(from).clone() : lc.clone()), G = typeof to === 'function' ? to : (c => () => c)(vec(to).clone()); n = clamp(n | 0, 1, 12); for (let i = 0; i < n; i++) flights.push({ F, G, a: null, t: -.11 * i, dur: .72, i, last: i === n - 1, cb: onArrive, each: onEach, ph: Math.random() * 6.28, side: (i % 2 ? 1 : -1) * (.05 + .10 * Math.random()), r: .052 }); }

  // ---- where to go: ring at the door, drops drifting along the way
  let tgt = null, tgtK = 0; const tgtP = new V3(); let path = null, pathL = 0, pathK = 0, pathOn = false, pathS = 1, pathPhase = 0;
  function target(p) { if (p) { tgtP.copy(vec(p)); tgt = true; } else tgt = null; }
  function trail(points, strength = 1) {
    pathS = strength; if (!points || points.length < 2 || strength <= 0) { pathOn = false; return; }
    const s = [], c = points.map(p => p.isVector3 ? p.clone() : Array.isArray(p) ? new V3(...p) : new V3(p.x, p.y, p.z)); const cur = c.length > 2 ? new THREE.CatmullRomCurve3(c, false, 'centripetal') : new THREE.LineCurve3(c[0], c[1]); pathL = cur.getLength(); const n = Math.min(160, Math.max(2, Math.ceil(pathL / .35))); for (let i = 0; i <= n; i++) s.push(cur.getPointAt ? cur.getPointAt(i / n) : cur.getPoint(i / n)); path = s; pathOn = true;
  }
  const at = (d, o) => { const f = clamp(d / pathL) * (path.length - 1), i = Math.min(path.length - 2, f | 0); return o.copy(path[i]).lerp(path[i + 1], f - i); };
  /** answer to a tap on the ground (soft ring) or on the water (ripples that catch the moon) */
  function tapRing(x, y, z, size) { if (rings.length > 24) rings.shift(); const wet = y < .3; rings.push({ x, y: wet ? 0 : y, z, wet, t: 0, dur: wet ? 2.3 : .85, size: size || (wet ? 1.25 : .62) }); }

  // ---- speech bubbles: a thin glass ball with the house mark inside, and two small balls towards the head
  const bubbles = new Map(), slots = [0, 1, 2].map(i => { const m = new THREE.Mesh(geo.crest_fish, itemMaterial({ self: 1.0 })); m.visible = false; m.userData.noReflect = m.userData.noShadow = true; m.material.uniforms.uSelfCol.value.set(1.0, .93, .82); m.matrixAutoUpdate = true; root.add(m); return { m, used: null }; });
  const bub = instanced(new THREE.SphereGeometry(1, 32, 22), 12, ['iA', 'iB']), bubMesh = new THREE.Mesh(bub.geometry, material({ ...premult, depthWrite: false, defines: { BUBBLE: 1 }, vert: glassVert, frag: glassFrag, uniforms: { uAmt: { value: 0 }, uGlow: { value: MOON.clone() }, uGY: { value: new THREE.Vector2(0, 1) } } }));
  bubMesh.frustumCulled = false; bubMesh.renderOrder = 8; bubMesh.userData.noReflect = bubMesh.userData.noShadow = true; root.add(bubMesh);
  /** key = house key ('fisher' ...) or mark name ('fish' ...). getHeadPos(out) or () => Vector3. on=false lets it pop softly */
  function bubble(getHeadPos, key, on = true) {
    const mark = CREST[key] || key; if (!on || !getHeadPos) { for (const b of bubbles.values()) if (b.get === getHeadPos || (key && b.mark === mark) || (!getHeadPos && !key)) b.on = false; return; }
    for (const b of bubbles.values()) if (b.get === getHeadPos) { if (b.mark === mark) { b.on = true; return; } b.mark = mark; b.slot.m.geometry = geo['crest_' + mark]; b.on = true; b.k = Math.min(b.k, .3); return; }
    if (!geo['crest_' + mark]) return; let s = slots.find(s => !s.used); if (!s) { const old = bubbles.values().next().value; bubbles.delete(old.id); s = old.slot; } const b = { id: Symbol(), get: getHeadPos, mark, slot: s, on: true, k: 0, t: 0, ph: Math.random() * 6 }; s.used = b; s.m.geometry = geo['crest_' + mark]; bubbles.set(b.id, b);
  }

  // ---- paper-lantern boats
  const tg = new THREE.BufferGeometry(); tg.index = geo.toro.index; for (const k in geo.toro.attributes) tg.setAttribute(k, geo.toro.attributes[k]); tg.boundingSphere = new THREE.Sphere(new V3(), 1e4); const lit = new THREE.InstancedBufferAttribute(new Float32Array(MAX_TORO), 1).setUsage(THREE.DynamicDrawUsage); tg.setAttribute('aLit', lit);
  const toroMat = itemMaterial({ self: .03, defines: { TORO: 1 }, side: THREE.DoubleSide }); toroMat.uniforms.uBaseY.value = 0; const toroMesh = new THREE.InstancedMesh(tg, toroMat, MAX_TORO); toroMesh.count = 0; toroMesh.frustumCulled = false; toroMesh.name = 'toro'; toroMesh.userData.noShadow = true; root.add(toroMesh);
  const toros = [], KEEP = [[-21.9, 5, -18.1, 24.2], [-24.2, 24.0, -15.8, 28.4], [26.4, 5, 30.0, 18.7], [46.3, 29.6, 49.5, 33.0]];
  /** a paper lantern sets out; the flame comes from the nearest lit one within 6 m (or from the princess) and a wave of light runs through all of them */
  function toro(x, z) {
    if (toros.length >= MAX_TORO) { tapRing(x, 0, z); let best = null, bd = 1e9; for (const t of toros) { const d = Math.hypot(t.x - x, t.z - z); if (d < bd) { bd = d; best = t; } } wave(best, x, z); return null; }
    const t = { i: toros.length, x, z, x0: x, z0: z, vx: 0, vz: 0, yaw: Math.random() * 6.28, vy: (Math.random() - .5) * .12, lit: 0, want: false, born: T, pulse: 0, pt: [], ph: Math.random() * 6.28 }; toros.push(t); if (!rings.some(q => q.t < .2 && Math.hypot(q.x - x, q.z - z) < .4)) tapRing(x, 0, z, 1.1);
    let src = null, bd = 6; for (const o of toros) if (o !== t && o.want) { const d = Math.hypot(o.x - x, o.z - z); if (d < bd) { bd = d; src = o; } }
    const from = src ? () => v.set(src.x, .30, src.z).clone() : lc.y > -50 ? () => lc.clone() : () => new V3(t.x, 1.4, t.z), dur = src ? clamp(.35 + bd * .10, .4, .95) : .9;
    flights.push({ F: from, G: () => new V3(t.x, .14, t.z), a: null, t: -.45, dur, i: 0, last: true, ph: 0, side: 0, r: .034, col: src ? FLAME : MOON, cb: () => { t.want = true; t.pulse = 1; spark(v.set(t.x, .25, t.z), 5, .5, FLAME, .008, .8, .3); bus?.emit('toro', { n: toros.length, lit: toros.filter(o => o.want).length, from: src ? src.i : -1, x: t.x, z: t.z }); wave(t); } }); return t;
  }
  function wave(o, x = o?.x, z = o?.z) { if (!o) return; for (const t of toros) if (t.want) { const d = Math.hypot(t.x - x, t.z - z); if (d > .01) t.pt.push(T + d * .13); } }

  // ---- thank-you ornaments
  const giftMesh = new THREE.Mesh(geo.G1, itemMaterial({ self: .45, side: THREE.DoubleSide })); giftMesh.visible = false; giftMesh.userData.noReflect = giftMesh.userData.noShadow = true; root.add(giftMesh); const gifts = [];
  function gift(id, from, to, onArrive) { const k = typeof id === 'number' ? id : +String(id).replace(/\D/g, ''); gifts.push({ k: clamp(k, 1, 7), F: typeof from === 'function' ? from : (c => () => c)(vec(from).clone()), G: typeof to === 'function' ? to : (c => () => c)(vec(to).clone()), t: 0, cb: onArrive }); }

  const P = new V3(), Q = new V3(), A = new V3(), B = new V3();
  function arc(a, b, t, h, side, out) { const k = ease(t), s = Math.sin(Math.PI * t); out.copy(a).lerp(b, k); const dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1; out.x += -dz / l * side * s; out.z += dx / l * side * s; out.y += h * s; return out; }
  let glowN = 0;
  const dropAt = (x, y, z, r, ax, ay, az, tail, c, k) => fx.put(x, y, z, r, ax, ay, az, tail, c.x, c.y, c.z, k);
  const glow = (x, y, z, r, kind, t, c, k) => decal.put(x, y, z, r, kind, t, 0, 0, c.x, c.y, c.z, k);

  function update(dt, camera) {
    if (camera) cam = camera; T += dt; const C = cam.position; updateLantern(dt); fx.begin(); decal.begin();
    const dest = lc.y > -50 ? lc : null;
    // drops waiting, called, flying
    for (const d of drops) {
      if (!alive(d) || T < d.t && d.state === 'idle') continue; const far = (d.x - C.x) ** 2 + (d.z - C.z) ** 2;
      if (d.state === 'idle' || d.state === 'called') {
        const y = d.wet ? Math.min(Math.max(d.y, .12), .3) + waveY(d.x, d.z) : d.y + .02, bob = .035 * Math.sin(T * 1.5 + d.ph), s = d.state === 'idle' ? back(clamp((T - d.t) / .5)) : 1; const lift = d.state === 'called' ? .05 : 0;
        d.px = d.x + .03 * Math.sin(T * .9 + d.ph * 2); d.py = y + bob + lift; d.pz = d.z + .03 * Math.cos(T * 1.1 + d.ph);
        if (d.state === 'called' && T >= d.t) { d.state = 'fly'; d.t = T; d.sx = d.px; d.sy = d.py; d.sz = d.pz; if (d.wet) tapRing(d.x, 0, d.z, .7); }
        if (far < 55 * 55) { const tw = 1 + .16 * Math.sin(T * 2.2 + d.ph * 3); dropAt(d.px, d.py, d.pz, d.r * s, .10 * Math.sin(T * 1.2 + d.ph), 1, .10 * Math.cos(T * 1.4 + d.ph), 1, MOON, tw); if (far < 38 * 38) glow(d.x, d.wet ? .02 : d.y - .33, d.z, .52 * s, 0, 0, MOON, d.wet ? .20 : .16 * tw); }
      } else if (d.state === 'fly') {
        const t = clamp((T - d.t) / .55); A.set(d.sx, d.sy, d.sz); B.copy(dest || (onGot && P.set(d.sx, d.sy + 1, d.sz)) || A); arc(A, B, t * t * (1.6 - .6 * t), .34, .22 * Math.sin(d.ph), P); Q.set(d.px, d.py, d.pz).sub(P); d.px = P.x; d.py = P.y; d.pz = P.z; const l = Q.length(); if (l < 1e-5) Q.set(0, 1, 0);
        dropAt(P.x, P.y, P.z, d.r * lerp(1, .42, t * t), Q.x, Q.y, Q.z, 1 + 1.5 * Math.sin(Math.PI * t), MOON, 1.25 + .6 * t); if (Math.random() < dt * 26) spark(P, 1, .12, MOON, .007, .5, -.3);
        if (t >= 1) { d.state = 'gone'; free.push(d.i); collected++; chainK = T - chainT < .5 ? chainK + 1 : 0; chainT = T; spark(P, 4, .5, MOON, .008, .45); pulse = 1; onGot?.({ index: d.i, tag: d.tag, chain: chainK }); bus?.emit('drop', { n: 1, chain: chainK, index: d.i, tag: d.tag }); }
      }
    }
    // pouring
    for (let i = flights.length - 1; i >= 0; i--) {
      const f = flights[i]; f.t += dt / f.dur; if (f.t < 0) continue; const c = f.col || MOON; if (!f.a) { f.a = (f.F(v) || v).clone(); f.p = f.a.clone(); } const b = f.G(A) || A, t = clamp(f.t), h = .22 + .16 * f.a.distanceTo(b); arc(f.a, b, t, h, f.side * 3, P); Q.copy(f.p).sub(P); if (Q.lengthSq() < 1e-9) Q.set(0, 1, 0); f.p.copy(P); dropAt(P.x, P.y, P.z, f.r * (.55 + .45 * Math.sin(Math.PI * Math.min(1, t * 1.15 + .1))), Q.x, Q.y, Q.z, 1.2 + 1.4 * Math.sin(Math.PI * t), c, 1.5); if (Math.random() < dt * 34) spark(P, 1, .10, c, .008, .55, -.4);
      if (t >= 1) { flights.splice(i, 1); spark(b, f.col ? 3 : 7, .75, c, .010, .6); f.each?.(f.i); if (f.last) f.cb?.(); }
    }
    // drops drifting towards the dark door
    pathK += ((pathOn ? clamp(pathS, 0, 1.6) : 0) - pathK) * Math.min(1, dt * 2.2);
    if (path && pathK > .01) {
      pathPhase = (pathPhase + dt * .62) % 1; const step = 1.0, n = Math.min(26, Math.floor(pathL / step) + 1);
      for (let i = 0; i < n; i++) { const d = (i + pathPhase) * step; if (d > pathL) break; at(d, P); at(Math.min(pathL, d + .3), Q); Q.sub(P).normalize(); const e = clamp(d / .9) * clamp((pathL - d) / .9) * (1 - .55 * i / 26), k = clamp(pathK) * e, wv = Math.sin(T * 2.4 - d * 1.9), sd = .10 * Math.sin(d * 2.3 + T * .8); if (k < .02) continue;
        dropAt(P.x - Q.z * sd, P.y + .16 + .05 * wv, P.z + Q.x * sd, (.030 + .012 * pathS) * (.4 + .6 * k), -Q.x, .45, -Q.z, 1.25, MOON, k * (1.05 + .35 * wv)); glow(P.x, P.y + .02, P.z, .40 + .12 * k, 0, 0, MOON, .17 * k * pathS); }
    } else if (!pathOn) path = null;
    // the door that is waiting
    tgtK += ((tgt ? 1 : 0) - tgtK) * Math.min(1, dt * 3);
    if (tgtK > .01) { glow(tgtP.x, tgtP.y + .02, tgtP.z, .95 * (.7 + .3 * tgtK), 1, 0, MOON, .62 * tgtK); for (let i = 0; i < 14; i++) { const t = (T * .28 + i * .618) % 1, a = i * 2.4 + T * .35, r = .62 - .18 * t; dropAt(tgtP.x + Math.cos(a) * r, tgtP.y + .04 + t * 1.25, tgtP.z + Math.sin(a) * r, .017 * Math.sin(Math.PI * t) * tgtK, 0, 1, 0, .9, MOON, .95); } }
    for (let i = rings.length - 1; i >= 0; i--) { const r = rings[i]; r.t += dt / r.dur; if (r.t >= 1) { rings.splice(i, 1); continue; } glow(r.x, r.y + .025, r.z, r.size, r.wet ? 3 : 2, r.t, MOON, r.wet ? .55 : .75); }
    for (let i = sparks.length - 1; i >= 0; i--) { const s = sparks[i]; s.t += dt; if (s.t > s.life) { sparks.splice(i, 1); continue; } s.vy += s.g * dt; const k = 1 - s.t / s.life, dr = Math.exp(-dt * 1.8); s.vx *= dr; s.vz *= dr; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; dropAt(s.x, s.y, s.z, s.r * Math.sqrt(k), 0, 1, 0, .4, s.col, 1.1 * k); }
    // paper lanterns drift out and keep apart
    let nl = 0; for (const t of toros) {
      const age = T - t.born, off = Math.hypot(t.x - t.x0, t.z - t.z0), g = clamp(1 - off / 26), aim = .045 + .055 * g; let ax = .018 * Math.sin(T * .21 + t.ph) - t.vx, az = aim * (.15 + .85 * g) - t.vz; for (const o of toros) if (o !== t) { const dx = t.x - o.x, dz = t.z - o.z, d2 = dx * dx + dz * dz; if (d2 < .85 && d2 > 1e-6) { const f = .10 * (.92 - Math.sqrt(d2)) / Math.sqrt(d2); ax += dx * f * 3; az += dz * f * 3; } }
      for (const k of KEEP) { const m = .8; if (t.x > k[0] - m && t.x < k[2] + m && t.z > k[1] - m && t.z < k[3] + m) { const cx = (k[0] + k[2]) / 2; ax += (t.x < cx ? -1 : 1) * .30; } } const ix = t.x - 58, iz = t.z - 32, id = Math.hypot(ix, iz); if (id < 13.5) { ax += ix / id * .3; az += iz / id * .3; }
      t.vx += ax * dt * .8; t.vz += az * dt * .8; t.x += t.vx * dt; t.z += t.vz * dt; t.yaw += (t.vy + .05 * Math.sin(T * .3 + t.ph)) * dt;
      for (let j = t.pt.length - 1; j >= 0; j--) if (T >= t.pt[j]) { t.pt.splice(j, 1); t.pulse = Math.max(t.pulse, .75); }
      t.pulse = Math.max(0, t.pulse - dt * 1.3); t.lit += ((t.want ? 1 : 0) - t.lit) * Math.min(1, dt * 3.2); if (t.want) nl++; const y = waveY(t.x, t.z), drop = age < .6 ? (1 - age / .6) ** 2 * .35 : 0, e = .25; e0.set((waveY(t.x, t.z + e) - y) / e * -.9 + .02 * Math.sin(T * 1.3 + t.ph), t.yaw, (waveY(t.x + e, t.z) - y) / e * .9 + .03 * Math.sin(T * 1.1 + t.ph * 2), 'YXZ');
      m4.compose(v.set(t.x, y - .012 + drop, t.z), q0.setFromEuler(e0), w.setScalar(1.12 * back(clamp(age / .5)))); toroMesh.setMatrixAt(t.i, m4); lit.array[t.i] = t.lit * (1 + .9 * t.pulse); if (t.lit > .02) glow(t.x, .02, t.z, 1.05 + .35 * t.pulse, 4, 0, FLAME, (ctx.water?.glow ? .16 : .30) * t.lit * (1 + .8 * t.pulse)); if (t.want) ctx.water?.glow?.(t.x, t.z, 0xff9a48, t.lit * (1 + .6 * t.pulse));
    }
    toroMesh.count = toros.length; toroMesh.visible = toros.length > 0; if (toros.length) { toroMesh.instanceMatrix.needsUpdate = true; lit.needsUpdate = true; } nLit = nl;
    // the ornament on its way, turning slowly
    if (gifts.length) { const g = gifts[0]; if (g.t === 0) { giftMesh.geometry = geo['G' + g.k]; giftMesh.visible = true; g.a = (g.F(v) || v).clone(); } g.t = Math.min(1, g.t + dt / 1.55); const b = g.G(A) || A, t = clamp((g.t - .22) / .78); arc(g.a, b, t, .30 + .10 * g.a.distanceTo(b), 0, P); P.y += .16 * ease(clamp(g.t / .22)) * (1 - t); const s = 1.75 * back(clamp(g.t / .22)) * (1 - .55 * t * t); giftMesh.position.copy(P); giftMesh.scale.setScalar(s); const face = Math.atan2(C.x - P.x, C.z - P.z); giftMesh.rotation.set(.12, face + Math.sin(t * Math.PI * 2) * .5, .08 * Math.sin(T * 3)); if (Math.random() < dt * 60) spark(P, 1, .30, MOON, .010, .8, -.35);
      if (g.t >= 1) { giftMesh.visible = false; gifts.shift(); spark(b, 16, .9, MOON, .012, .9); g.cb?.(); } }
    // bubbles
    bub.begin(); for (const b of bubbles.values()) {
      b.k = clamp(b.k + (b.on ? dt * 2.6 : -dt * 4)); b.t += dt; if (!b.on && b.k <= 0) { b.slot.m.visible = false; b.slot.used = null; bubbles.delete(b.id); continue; } const h = b.get(P) || P; if (h !== P) P.copy(h); const dist = P.distanceTo(C), z = clamp(dist / 6.5, 1, 2.1), s = back(b.k), R = .275 * z; A.set(C.x - P.x, 0, C.z - P.z).normalize(); const sx = A.z, sz = -A.x, sway = .022 * Math.sin(b.t * 1.25 + b.ph) * z, bobY = .020 * Math.sin(b.t * 1.7 + b.ph) * z;
      B.set(P.x + sx * (.17 * z + sway), P.y + .26 + R * 1.02 + bobY, P.z + sz * (.17 * z + sway)); bub.put(B.x, B.y, B.z, R * s, clamp(b.k * 1.5), b.ph, 1, 0);
      const s1 = back(clamp(b.k * 1.8)), s2 = back(clamp(b.k * 2.6)); bub.put(P.x + sx * (.085 * z + sway * .6), P.y + .225, P.z + sz * (.085 * z + sway * .6), .042 * z * s1, clamp(b.k * 2), b.ph + 2, .5, 0); bub.put(P.x + sx * .035 * z, P.y + .155, P.z + sz * .035 * z, .024 * z * s2, clamp(b.k * 2), b.ph + 4, .5, 0);
      const m = b.slot.m; m.visible = true; m.position.copy(B); m.scale.setScalar(R * 1.36 * s); m.rotation.set(.05 * Math.sin(b.t * .9), Math.atan2(A.x, A.z) + .30 * Math.sin(b.t * .8 + b.ph), .06 * Math.sin(b.t * 1.1 + b.ph));
    }
    bub.end(); bubMesh.visible = bub.n > 0; fx.end(); fxMesh.visible = fx.n > 0; decal.end(); decalMesh.visible = decal.n > 0; glowN = decal.n;
  }
  let nLit = 0;
  /** meshes drawn this frame in the main pass (all else is hidden) */
  const drawCount = () => { let n = 0; const go = o => { if (!o.visible) return; if (o.isMesh && (!o.isInstancedMesh || o.count) && (o.geometry.instanceCount ?? 1) !== 0) n++; o.children.forEach(go); }; go(root); if (inScene(lantern)) go(lantern); for (const k in parcels) if (inScene(parcels[k])) go(parcels[k]); return n; };
  const counts = { get drops() { let n = 0; for (const d of drops) if (alive(d) && d.state === 'idle') n++; return n; }, get dropMax() { return MAX_DROPS; }, get collected() { return collected; }, get lantern() { return amount; }, get toro() { return toros.length; }, get toroLit() { return nLit; }, get toroMax() { return MAX_TORO; }, parcels: KEYS.length, crests: Object.keys(CREST).length, gifts: 7, get bubbles() { return bubbles.size; }, get draws() { return drawCount(); }, get instances() { return fx.n + glowN + inner.n; } };
  return { root, parcel, lantern, drops, addDrops, collectNear, chainPull, flyDrops, trail, bubble, target, tapRing, toro, toros, gift, spark, update, counts, clearDrops() { for (const d of drops) if (alive(d)) { d.state = 'gone'; free.push(d.i); } } };
}
