// Shading for people: one material, one draw call. The material id (aCol.a) picks skin, hair, cloth ... in the fragment shader.
import * as THREE from 'three';
import { material } from './shared.js';
import * as SH from './shadows.js';
const { SHADOW_GLSL, SU } = SH, DEPTH_U = SH.DEPTH_U || { uPancake: { value: 1 } };

const VERT = /* glsl */`
#include <skinning_pars_vertex>
in vec4 aCol; in vec4 aX; in vec3 aBlink; in vec3 aSmile; in vec3 aTan;
uniform float uBlink,uSmile,uEnv; uniform float uOrn[8]; uniform vec4 uSw[3]; uniform vec4 uLeg[6]; uniform float uGust,uSit,uSkirt; uniform vec2 uHipR;
vec2 legAt(int k,float y,out float r){ vec4 a=uLeg[k],b=uLeg[k+1],c=uLeg[k+2]; vec4 q=y>b.y?mix(a,b,sat((a.y-y)/max(a.y-b.y,.04))):mix(b,c,sat((b.y-y)/max(b.y-c.y,.04))); r=q.w; return q.xz; }
float smax(float a,float b,float k){ float d=a-b; return .5*(a+b+sqrt(d*d+k*k)); }
// sitting: the front of a skirt lies over the lap and falls from the knees, the back drops behind the seat. q = rest position
vec3 sitDrape(vec3 q,vec3 nr,float rr,out vec3 no){ float s=uHipR.x-q.y,l=smoothstep(-.10,.10,q.x); vec3 A=mix(uLeg[3].xyz,uLeg[0].xyz,l),B=mix(uLeg[4].xyz,uLeg[1].xyz,l),C=mix(uLeg[5].xyz,uLeg[2].xyz,l); float La=length(B-A); vec3 d1=(B-A)/La,d2=normalize(C-B); float t=smoothstep(La-.08,La+.08,s);
 vec3 d=normalize(mix(d1,d2,t)),c=s<La?A+d1*s:B+d2*(s-La),F=normalize(cross(d,vec3(1,0,0))); float xs=q.x*.74,sag=max(abs(xs)-uHipR.x*.115,0.)*(1.-t); vec3 f=vec3(xs,c.yz)+F*(uLeg[0].w*.78+(rr-aTan.x)*.7+.004)-vec3(0,sag*.95+.012*(1.-t)*sq(q.x*8.),0);
 float y=A.y-s,ex=smax(y,.015,.05)-y,fl=y+ex+.25*sat(rr-aTan.x)*sat(ex*20.); vec3 b=vec3(q.x*(.84+.3*ex),fl,A.z+q.z*(.78+.5*ex)); float k=smoothstep(-.30,.42,q.z/max(rr,.02)); no=normalize(mix(nr,vec3(nr.x,0,0)+nr.z*F-nr.y*d,k)); return mix(b,f,k); }
// returns the animated model-space position; n is updated; hidden ornaments return false
bool charVertex(out vec3 p,out vec3 n,out vec3 t){
 int id=int(aX.z+.5); float ol=id>0?uOrn[id]:1.; p=position+aBlink*uBlink+aSmile*uSmile; n=normal; t=aTan; int m=int(aCol.a+.5);
 mat4 B=getBoneMatrix(skinIndex.x)*skinWeight.x+getBoneMatrix(skinIndex.y)*skinWeight.y+getBoneMatrix(skinIndex.z)*skinWeight.z+getBoneMatrix(skinIndex.w)*skinWeight.w;
 p=(B*vec4(p,1.)).xyz; mat3 R=mat3(B); n=normalize(R*n); t=R*t;
 float w=aX.x; if(w>0.){ bool hair=m==1; vec4 s=hair?uSw[2]:uSw[0]; bool low=!hair&&position.y<uHipR.x+.04&&aTan.x>0.; float rr=length(position.xz-vec2(0.,uHipR.y));
  if(low&&uSit>0.){ vec3 n2; vec3 q=sitDrape(position,normal,rr,n2); float k=uSit*smoothstep(uHipR.x+.04,uHipR.x-.08,position.y); p=mix(p,q,k); n=normalize(mix(n,n2,k)+1e-4); w*=1.-.75*uSit; }
  float w2=w*(.35+.65*w); vec3 o=s.xyz*w2; o.y+=length(s.xz)*w2*.22; float a=s.w*w; o.xz+=vec2(p.z,-p.x)*a;
  float g=(sin(uTime*2.3+aX.y+p.y*4.)+.5*sin(uTime*3.9+aX.y*2.+p.x*7.))*(hair?.0035:.0055)*(1.+uGust+7.*length(s.xz)); vec2 rd=p.xz-vec2(0.,uHipR.y); o+=(hair?vec3(cos(aX.y),0.,sin(aX.y)):vec3(rd.x,0.,rd.y)/max(length(rd),.05))*g*w; p+=o; n=normalize(n+vec3(s.x,0.,s.z)*w*.4);
  if(low&&uEnv>0.){ // skirt and cloak lie over the legs: pushed out to the support of both leg capsules. every layer moves by the same amount (aTan.x = innermost radius here)
   vec2 c=.5*(uLeg[0].xz+uLeg[3].xz),d=p.xz-c; float r=length(d); vec2 u=r>1e-4?d/r:vec2(0,1); float ra,rb; vec2 a1=legAt(0,p.y,ra)-c,b1=legAt(3,p.y,rb)-c; float h=smax(dot(a1,u)+ra,dot(b1,u)+rb,.03),r0=r-(rr-aTan.x);
   p.xz+=u*max(smax(r0,h,.02)-r0-.002,0.)*uEnv*smoothstep(uHipR.x+.04,uHipR.x-.10,position.y); } }
 if(uSit*uSkirt>0.&&w<=0.&&position.y<uHipR.x+.05) p-=n*uHipR.x*.05*uSit*smoothstep(uHipR.x*.18,uHipR.x*.40,position.y); // stockings stay under the draped skirt
 if(id>0) p-=n*.012*(1.-ol);
 return ol>.004; }
`;
export const CHAR_VERT = VERT + /* glsl */`
centroid out vec3 vP; centroid out vec3 vN; centroid out vec3 vR; centroid out vec3 vT; centroid out vec2 vUv; centroid out vec3 vCol; flat out float vMat; centroid out float vGlow; centroid out float vOcc; uniform float uAO;
void main(){ vec3 p,n,t; bool on=charVertex(p,n,t); vec4 w=modelMatrix*vec4(p,1.); vP=w.xyz; mat3 M=mat3(modelMatrix); vN=M*n; vT=M*t; vR=position; vUv=uv; vCol=aCol.rgb; vMat=aCol.a; vOcc=mix(1.,aX.w,uAO);
 int id=int(aX.z+.5); vGlow=id>0?uOrn[id]*(1.-uOrn[id])*4.:0.; gl_Position=on?projectionMatrix*viewMatrix*w:vec4(2.,2.,2.,1.); }`;
export const DEPTH_VERT = VERT + /* glsl */`
uniform float uPancake;
void main(){ vec3 p,n,t; bool on=charVertex(p,n,t); gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(p,1.); if(uPancake>.5) gl_Position.z=max(gl_Position.z,-gl_Position.w); if(!on) gl_Position=vec4(2.,2.,2.,1.); }`;

// eye drawing by the princess modeller (uv: centre 0, 1 = half width of the opening); catch lights follow the real lights
export const EYE_GLSL = /* glsl */`
vec3 eyeAlbedo(vec2 uv,vec3 iris,float side,out vec3 g){
 vec2 p=uv-uGaze-vec2(-.05*side,.02); float r=length(p*vec2(1.,.96)),a=atan(p.y,p.x),aa=fwidth(r)*1.2+.004; const float R=.60; float lid=uBlink;
 vec3 white=mix(vec3(.80,.82,.88),vec3(.60,.46,.44),smoothstep(.72,1.12,abs(uv.x))*.55); float q=r/R;
 float fib=.5+.5*sin(a*34.+sin(a*9.)*2.2); fib=mix(fib,.5,smoothstep(.25,1.,fwidth(a*34.)));
 vec3 ic=iris*mix(.55,1.35,smoothstep(.62,-.75,p.y/R)); ic*=mix(.80,1.22,fib*smoothstep(.42,.70,q)*(1.-smoothstep(.82,.98,q)));
 ic+=iris*vec3(1.5,1.35,1.1)*smoothstep(.55,.0,length((p-vec2(0.,-.34))/vec2(.40,.20)))*.75; ic*=1.-.72*smoothstep(.80,1.,q); ic=mix(vec3(.006,.008,.016),ic,smoothstep(.40-aa/R,.46+aa/R,q));
 vec3 col=mix(ic,white,smoothstep(R-aa,R+aa,r)); float top=.74-.55*uv.x*uv.x,sh=smoothstep(top-.46,top+.02,uv.y+lid*1.3); col*=1.-.70*sh; col*=1.-.35*smoothstep(.70,1.05,abs(uv.x));
 float k=1.-smoothstep(.25,.6,lid); float h1=1.-smoothstep(.135-aa,.135+aa,length((p-uEyeL.xy)*vec2(1.,.86))),h2=1.-smoothstep(.060-aa,.060+aa,length(p+uEyeL.xy*vec2(1.05,.9))),h3=1.-smoothstep(.075-aa,.075+aa,length(p-uEyeW.xy));
 g=k*(uEyeL.z*(h1+.45*h2)*vec3(.84,.93,1.10)+uEyeW.z*h3*vec3(1.1,.70,.34)); return col; }
`;
const FRAG = SHADOW_GLSL + /* glsl */`
uniform float uBaseY,uRim,uFade; uniform vec2 uGaze; uniform vec4 uEyeL,uEyeW; uniform vec3 uTint; uniform float uBlink;
centroid in vec3 vP; centroid in vec3 vN; centroid in vec3 vR; centroid in vec3 vT; centroid in vec2 vUv; centroid in vec3 vCol; flat in float vMat; centroid in float vGlow; centroid in float vOcc;
float h13(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
float vn(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z); }
${EYE_GLSL}
vec3 wrapd(float d,vec3 w){ return clamp((d+w)/(1.+w),0.,1.); }
float kk(vec3 T,vec3 H,float p){ float d=dot(T,H); return pow(max(1.-d*d,0.),p*.5); }
vec3 envCol(vec3 R){ vec3 s=uSkyCol*(1.1+1.4*pow(1.-abs(R.y),3.))+uFogMoonCol*(1.6*pow(sat(dot(R,uMoonDir)),6.)); return mix(uFogCol*.8+uSkyCol*.35,s,smoothstep(-.25,.15,R.y)); }
void main(){ if(vP.y<uClipY) discard; if(uFade<.999&&fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))>uFade) discard;
 int m=int(vMat+.5); vec3 V=normalize(cameraPosition-vP),N=normalize(vN); if(!gl_FrontFacing) N=-N; float nv=dot(N,V); if(nv<.04){ N=normalize(N+V*(.04-nv)); nv=.04; } nv=sat(nv); vec3 N0=N;
 vec3 al=vCol*uTint; vec3 wr=vec3(.18); float ro=.75,sp=.35,sheen=0.,vel=0.,metal=0.,hair=0.,skin=0.; vec3 shc=al; vec3 glint=vec3(0); float px=length(fwidth(vR));
 if(m==0||m==9){ skin=1.; wr=vec3(.52,.27,.17); ro=m==9?.34:.5; sp=m==9?.75:.45; }
 else if(m==1){ hair=1.; wr=vec3(.30); float f1=sat(1.-px*260.),f2=sat(1.-px*90.); float st=mix(.5,vn(vec3(vUv.x*1150.,vUv.y*9.,1.)),f1)*.45+mix(.5,vn(vec3(vUv.x*420.,vUv.y*6.,3.)),f2)*.55; al*=.58+.84*st; }
 else if(m==2){ vec3 q=vR*760.; float f=sat(1.-px*520.); al*=1.-.16*f*(sin(q.x+q.z)*sin(q.y)*.5+.5); al*=.93+.14*vn(vR*38.); sheen=.22; ro=.82; sp=.18; wr=vec3(.24); }
 else if(m==3){ metal=1.; ro=.26; }
 else if(m==4){ al=eyeAlbedo(vUv,al,sign(vR.x),glint); ro=.14; sp=.35; wr=vec3(.35); }
 else if(m==5){ float n=vn(vR*160.); al*=.82+.36*n; ro=.42+.2*n; sp=.7; }
 else if(m==6){ vel=1.; al*=.86+.28*vn(vR*vec3(46.,20.,46.)); wr=vec3(.10); ro=.95; sp=0.; }
 else if(m==7){ float f=sat(1.-px*110.); vec2 k=vec2(atan(vR.x,vR.z)*.13+vR.x*.35,vR.y)*vec2(620.,520.); float s=abs(sin(k.x*.5+.9*sin(k.y*.5))); al*=mix(.9,.62+.55*s,f); N=normalize(N+vec3(0.,cos(k.y)*.22,0.)*f); al*=.9+.2*vn(vR*70.); sheen=.5; ro=1.; sp=0.; wr=vec3(.34); }
 else if(m==8){ ro=.36; sp=.9; sheen=.45; shc=mix(al,vec3(dot(al,vec3(.33))),.3); wr=vec3(.22); N=normalize(N+(vn(vR*vec3(90.,14.,90.))-.5)*.10*vec3(1.,0.,1.)); }
 float mv=probeMoon(vP,uBaseY)*dynMoonShadow(vP,N0),sk=probeSky(vP),ls=dynLampShadow(vP,N0); float md=dot(N,uMoonDir);
 vec3 T=vT; if(hair>.5){ if(dot(T,T)<1e-6) T=vec3(0,-1,0); T=normalize(T-N*dot(T,N)); }
 // --- diffuse irradiance
 vec3 E=uMoonCol*wrapd(md,wr)*mv; vec3 amb=uSkyCol*sk*(.62+.38*N.y)+uBounceCol*.05*(1.-.5*N.y)*sk;
 vec3 sea=normalize(vec3(uMoonDir.x,-.30,uMoonDir.z)); float hl=.5+.5*dot(N,sea); amb+=uBounceCol*uRim*hl*hl*(.45+.55*sk); // moonlight thrown back by the harbour water: soft, low, from the sea
 amb*=vOcc; E*=mix(1.,vOcc,.35); E+=amb; vec3 S=vec3(0),B=vec3(0); float F5=pow(1.-nv,5.);
 // --- lamps and the carried lantern
 for(int i=0;i<=NL;i++){ vec3 L,C; float r; if(i<NL){ L=uLP[i].xyz-vP; C=uLC[i]*ls; r=uLP[i].w; } else { L=uLan.xyz-vP; C=uLanC; r=uLan.w; }
  float d=length(L); if(d>=r) continue; L/=max(d,1e-3); C*=lampAtt(d,r)*(.45+.55*vOcc); float nl=dot(N,L); E+=C*wrapd(nl,i<NL?wr:wr+.12);
  if(skin>.5){ float b=pow(sat(dot(V,-normalize(L+N*.45))),3.); B+=C*(b*.22+.07*sq(sat(.35-abs(nl-.02))/.35)); }
  if(hair>.5){ vec3 H=normalize(L+V); float sh=vn(vec3(vUv.x*260.,vUv.y*5.,7.))-.5; float o=sat(nl+.45); S+=C*o*(kk(normalize(T+N*(-.10+sh*.16)),H,110.)*.10+kk(normalize(T+N*(.14+sh*.22)),H,26.)*al*.75); }
  else if(metal>.5) S+=C*al*(ggx(N,V,L,ro)*9.+.12*pow(sat(dot(reflect(-V,N),L)),12.)); else if(sp>0.) S+=C*ggx(N,V,L,ro)*sp;
  if(sheen+vel>0.){ float g=pow(1.-nv,vel>.5?2.2:3.)*sat(nl*.6+.55); S+=C*shc*g*(vel*1.5+sheen*.8); } }
 // --- moon and sky highlights
 if(hair>.5){ vec3 H=normalize(uMoonDir+V); float sh=vn(vec3(vUv.x*260.,vUv.y*5.,7.))-.5; float o=sat(md+.45)*mv; S+=uMoonCol*o*(kk(normalize(T+N*(-.10+sh*.16)),H,110.)*.10+kk(normalize(T+N*(.14+sh*.22)),H,26.)*al*.75); vec3 R=normalize(V+vec3(0.,.8,0.)); S+=uSkyCol*sk*kk(normalize(T+N*sh*.2),R,14.)*(.05+al*.35); }
 else if(metal>.5){ S+=uMoonCol*mv*al*ggx(N,V,uMoonDir,ro)*7.; S+=envCol(reflect(-V,N))*(al+(1.-al)*F5)*1.5*(.4+.6*sk); }
 else { if(sp>0.) S+=uMoonCol*mv*ggx(N,V,uMoonDir,ro)*sp; if(m==8||m==4||m==5) S+=envCol(reflect(-V,N))*(.035+.35*F5)*sp*(.4+.6*sk); }
 if(sheen+vel>0.){ float g=pow(1.-nv,vel>.5?2.2:3.); S+=shc*g*(vel*1.5+sheen*.8)*(uMoonCol*sat(md*.6+.45)*mv+amb*1.6); }
 if(skin>.5){ float fz=pow(1.-nv,3.2); S+=al*fz*(uMoonCol*sat(md*.5+.45)*mv*.42+amb*.6); S+=al*vec3(1.,.30,.16)*B; float term=sat(1.-abs(md-.02)*3.2)*mv; E+=uMoonCol*vec3(.16,.045,.03)*term; }
 vec3 c; if(metal>.5) c=al*E*.10+S; else if(vel>.5) c=al*E*(.95+.35*nv)+S; else c=al*E+S;
 c+=glint*(.35+.65*sat(dot(E,vec3(.4)))); c+=vGlow*vec3(1.1,.75,.35)*(.35+al);
 outColor=vec4(applyFog(c,vP),1.); }`;

const clampi = (v, n) => v < 0 ? 0 : v >= n ? n - 1 : v;
/** tangent along the strand (dP/dv) for the hair, averaged per vertex; for loose cloth below the hips x = radius of the innermost layer there */
export function addTangents(g, hipY = .66, hipZ = 0) {
  if (g.userData.tan) return; g.userData.tan = 1; const given = g.getAttribute('aTan'), P = g.getAttribute('position'), T = g.getAttribute('uv'), C = g.getAttribute('aCol'), I = g.index, n = P.count, out = new Float32Array(n * 3), m = I ? I.count : n;
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), t = new THREE.Vector3();
  if (given) for (let i = 0; i < n; i++) { if (Math.round(C.getW(i)) === 1) { out[i * 3] = given.getX(i); out[i * 3 + 1] = given.getY(i); out[i * 3 + 2] = given.getZ(i); } }
  else if (T && C) for (let k = 0; k < m; k += 3) { const i = I ? I.getX(k) : k, j = I ? I.getX(k + 1) : k + 1, l = I ? I.getX(k + 2) : k + 2; if (Math.round(C.getW(i)) !== 1) continue;
    a.fromBufferAttribute(P, i); b.fromBufferAttribute(P, j).sub(a); c.fromBufferAttribute(P, l).sub(a); const u1 = T.getX(j) - T.getX(i), v1 = T.getY(j) - T.getY(i), u2 = T.getX(l) - T.getX(i), v2 = T.getY(l) - T.getY(i), det = u1 * v2 - u2 * v1; if (Math.abs(det) < 1e-12) continue;
    t.copy(c).multiplyScalar(u1).addScaledVector(b, -u2).multiplyScalar(1 / det); const len = t.length(); if (!(len > 0)) continue; const w = Math.min(1, b.length() * c.length() * 1e4) / len; for (const q of [i, j, l]) { out[q * 3] += t.x * w; out[q * 3 + 1] += t.y * w; out[q * 3 + 2] += t.z * w; } }
  for (let i = 0; i < n; i++) { const l = Math.hypot(out[i * 3], out[i * 3 + 1], out[i * 3 + 2]); if (l > 1e-9) { out[i * 3] /= l; out[i * 3 + 1] /= l; out[i * 3 + 2] /= l; } }
  g.userData.skirt = 0; const X = g.getAttribute('aX'), NT = 48, NY = 22, y0 = 0, y1 = hipY + .06, R = new Float32Array(NT * NY).fill(9), cell = i => { const x = P.getX(i), z = P.getZ(i) - hipZ; return [(Math.atan2(x, z) / (2 * Math.PI) + 1) % 1 * NT, (P.getY(i) - y0) / (y1 - y0) * (NY - 1), Math.hypot(x, z)]; }, cloth = [];
  for (let i = 0; i < n; i++) if (X.getX(i) > 0 && Math.round(C.getW(i)) !== 1 && P.getY(i) < y1) { cloth.push(i); const [t, y, r] = cell(i); for (const yy of [Math.floor(y), Math.ceil(y)]) { const k = clampi(yy, NY) * NT + Math.floor(t) % NT; R[k] = Math.min(R[k], r); } }
  if (cloth.length) { // smallest radius over about one fold, then smoothed: a calm inner surface shared by every layer
    for (let pass = 0; pass < 3; pass++) for (let y = 0; y < NY; y++) for (let t = 0; t < NT; t++) if (R[y * NT + t] > 8) { let m = 9; for (const [a, b] of [[0, 1], [0, -1], [1, 0], [-1, 0], [2, 0], [-2, 0]]) m = Math.min(m, R[clampi(y + b, NY) * NT + (t + a + NT) % NT]); R[y * NT + t] = m; }
    const M = R.map((_, k) => { const y = Math.floor(k / NT), t = k % NT; let m = 9; for (let a = -2; a <= 2; a++) m = Math.min(m, R[y * NT + (t + a + NT) % NT]); return m; }), S = M.map((_, k) => { const y = Math.floor(k / NT), t = k % NT; let m = 0, w = 0; for (let b = -1; b <= 1; b++) for (let a = -3; a <= 3; a++) { const v = M[clampi(y + b, NY) * NT + (t + a + NT) % NT]; if (v < 8) { m += v; w++; } } return w ? m / w : 0; });
    { const yk = (hipY * .4 - y0) / (y1 - y0) * (NY - 1) | 0; let k = 0; for (const t of [0, 3, 6, NT - 3, NT - 6]) if (S[yk * NT + t] > .01) k++; g.userData.skirt = k > 3 ? 1 : 0; }   // cloth in front of the knees
    for (const i of cloth) { const [t, y, r] = cell(i), ti = Math.floor(t), yi = clampi(Math.floor(y), NY), f = t - ti, h = Math.min(1, Math.max(0, y - yi)), at = (a, b) => S[clampi(b, NY) * NT + (a + NT) % NT]; out[i * 3] = Math.max(.001, Math.min(r, (at(ti, yi) * (1 - f) + at(ti + 1, yi) * f) * (1 - h) + (at(ti, yi + 1) * (1 - f) + at(ti + 1, yi + 1) * f) * h)); }
  }
  g.setAttribute('aTan', new THREE.BufferAttribute(out, 3));
}
export function charMaterials() {
  const v4 = (x = 0, y = 0, z = 0, w = 0) => new THREE.Vector4(x, y, z, w);
  const u = { uBaseY: { value: 0 }, uRim: { value: .05 }, uFade: { value: 1 }, uTint: { value: new THREE.Vector3(1, 1, 1) }, uBlink: { value: 0 }, uSmile: { value: 0 }, uEnv: { value: 1 }, uGust: { value: 0 }, uSit: { value: 0 }, uSkirt: { value: 0 }, uHipR: { value: new THREE.Vector2(.66, 0) }, uAO: { value: 0 },
    uOrn: { value: new Float32Array(8) }, uSw: { value: [v4(), v4(), v4()] }, uLeg: { value: Array.from({ length: 6 }, () => v4()) }, uGaze: { value: new THREE.Vector2() }, uEyeL: { value: v4(-.25, .3, 1) }, uEyeW: { value: v4(.3, -.2, 0) } };
  const main = material({ vert: CHAR_VERT, frag: FRAG, uniforms: { ...SU, ...u }, side: THREE.DoubleSide });
  const depth = material({ vert: DEPTH_VERT, frag: 'void main(){ outColor=vec4(1.); }', uniforms: { ...u, ...DEPTH_U }, side: THREE.DoubleSide, colorWrite: false });
  return { main, depth, u };
}
