import * as THREE from 'three';
import { oklch } from './color.js';
export function volTex(vol, u16) { // u16 → half float (メートル単位)
  const N = u16.length, o = new Uint16Array(N), tab = new Uint16Array(65536); for (let i = 0; i < 65536; i++) tab[i] = THREE.DataUtils.toHalfFloat((i / 65535 * 2 - 1) * vol.lim); for (let i = 0; i < N; i++) o[i] = tab[u16[i]];
  const t = new THREE.Data3DTexture(o, ...vol.n); t.format = THREE.RedFormat; t.type = THREE.HalfFloatType; t.minFilter = t.magFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true; return t;
}
// 氷で共用する光学部品
export const ICE = /* glsl */`
uniform sampler2D uScene;uniform vec3 uSigA;uniform float uSigS;uniform vec3 uTouch;uniform vec3 uRoomC,uRoomR;
const float IOR=1.31;
float fresD(float c,float eta){c=clamp(c,0.,1.);float g=eta*eta-1.+c*c;if(g<0.)return 1.;g=sqrt(g);float a=(g-c)/(g+c),b=(c*(g+c)-1.)/(c*(g-c)+1.);return .5*a*a*(1.+b*b);}
vec3 envCubeP(vec3 P,vec3 D,float lod){vec3 o=(P-uRoomC)/uRoomR,d=D/uRoomR;float a=dot(d,d),b=dot(o,d),c=dot(o,o)-1.;float t=(-b+sqrt(max(b*b-a*c,0.)))/a;return textureLod(uEnvCube,normalize(P+D*t-uProbe),lod).rgb;}
// 外へ出た光線: 画面空間で当たりを探し、無ければ環境の立方体(視差補正)
vec3 outRay(vec3 P,vec3 D,float lod){
 float j=rnd();float t=.04;for(int i=0;i<9;i++){float tt=t*(1.+.75*j);vec3 q=P+D*tt;vec4 c=uVP*vec4(q,1.);if(c.w<.05)break;vec2 u=c.xy/c.w*.5+.5;if(any(lessThan(u,vec2(.002)))||any(greaterThan(u,vec2(.998))))break;vec4 s=texelFetch(uScene,ivec2(u*uRes),0);if(s.a>.0&&c.w>s.a&&(c.w-s.a<tt*.9+.1||tt>2.))return s.rgb;t*=1.78;}
 return envCubeP(P,D,lod);}
vec3 cloudAmb(vec3 n){return textureLod(uPmrem,n,5.).rgb;}
`;
const common = (E, o) => ({ uSigA: { value: o.sigA || new THREE.Vector3(2.5, .62, .50) }, uSigS: { value: o.sigS ?? .35 }, uTouch: { value: o.touch || new THREE.Vector3(0, -99, 0) }, uRoomC: { value: new THREE.Vector3(.4, 2.0, -1.0) }, uRoomR: { value: new THREE.Vector3(5.2, 3.6, 7.0) }, uProbe: E.probe });
const PRE = 'uniform vec3 uProbe;' + ICE;
// 体積SDFを持つ氷彫刻
export function iceVolMat(E, tex, vol, o = {}) {
  return E.mat({
    light: true, u: { ...common(E, o), uVol: { value: tex }, uLo: { value: new THREE.Vector3(...vol.lo) }, uNn: { value: new THREE.Vector3(...vol.n) }, uH: { value: vol.h }, uInv: { value: new THREE.Matrix4() }, uFwd: { value: new THREE.Matrix3() }, uRgh: { value: o.rough ?? .05 }, uFrost: { value: o.frost ?? .3 }, uChis: { value: o.chisel ?? 1 } }, defs: o.defs || {},
    pre: PRE + /* glsl */`uniform sampler3D uVol;uniform vec3 uLo,uNn;uniform float uH,uRgh,uFrost,uChis;uniform mat4 uInv;uniform mat3 uFwd;
float sd(vec3 p){return textureLod(uVol,((p-uLo)/uH+.5)/uNn,0.).r;}
vec3 sg(vec3 p){float e=uH*.9;return vec3(sd(p+vec3(e,0,0))-sd(p-vec3(e,0,0)),sd(p+vec3(0,e,0))-sd(p-vec3(0,e,0)),sd(p+vec3(0,0,e))-sd(p-vec3(0,0,e)));}
bool inBox(vec3 p){vec3 a=(p-uLo)/uH;return all(greaterThan(a,vec3(0.)))&&all(lessThan(a,uNn-1.));}
// 気泡・白濁・内部のひび(薄い面)の散乱密度(1/m)
float dens(vec3 p){float c=smoothstep(.50,.80,fbm(p*vec3(5.,3.,5.)+3.7,3));float core=smoothstep(.02,.11,-sd(p));float s=uSigS*(.35+3.6*c*core);
 float k=fbm(p*vec3(3.1,2.3,3.1)+11.,3)-.5;s+=smoothstep(.006,.0,abs(k))*smoothstep(.45,.62,vnoise(p*7.+4.))*9.*uSigS;
 vec3 q=p*vec3(85.,60.,85.);vec3 f=floor(q);vec3 r=hash33(ivec3(f));if(r.x>.965){float d=length(q-f-.5-(r-.5)*.4);s+=smoothstep(.34,.26,d)*55.*uSigS;}return s;}
vec3 scat(vec3 p,vec3 dl){vec3 W=(vec4(p,1.)).xyz;return W;}
`, frag: /* glsl */`
in vec3 vW,vN,vR;out vec4 oC;
void main(){seedRand();vec3 V=normalize(uCam-vW),Ng=normalize(vN);float z=-(uV*vec4(vW,1.)).z;vec3 lp=(uInv*vec4(vW,1.)).xyz;
 float wet=exp(-dot(vW-uTouch,vW-uTouch)/.05);float px=length(fwidth(vW));
 // のみ跡 + 霜の微細なむら
 float h=0.;{vec2 c=cell(lp*vec3(26.,19.,26.));h+=(c.x*c.x)*.0030*uChis*(1.-wet);h+=(fbm(lp*210.,2)-.5)*.0006*(1.-wet)*uFrost;h+=(vnoise(lp*vec3(55.,20.,55.))-.5)*.0022*(.4+wet);}
 vec3 N=bump(vW,Ng,h);if(dot(N,V)<.04)N=normalize(N+V*(.04-dot(N,V)+.02));
 float fr=uFrost*smoothstep(.46,.74,fbm(lp*vec3(9.,6.,9.)+2.,4))*(1.-wet);float rg=mix(uRgh,.34,fr*.8)*(1.-.7*wet);
 vec3 H=basis(N)*vec3(0.,0.,1.);{float a=rg*rg;float u=rnd(),p=6.2831853*rnd();float ct=sqrt((1.-u)/(1.+(a*a-1.)*u));float st=sqrt(max(0.,1.-ct*ct));H=basis(N)*vec3(st*cos(p),st*sin(p),ct);if(dot(H,V)<.02)H=N;}
 float F=fresD(dot(H,V),IOR);vec3 R=reflect(-V,H);if(dot(R,Ng)<0.)R=reflect(R,Ng);
 float kv=keyOcc(vW+Ng*.004);vec3 kT=exp(-uSigA*max(kv-.004,0.)*.9)*(kv>.004?.55:1.);
 vec3 col=F*outRay(vW+Ng*.004,R,rg*5.)+uKeyCol*specGGX(N,V,uKeyDir,max(rg,.10),vec3(.02))*(kv<.006?1.:0.);
 // 屈折して内部へ
 vec3 rot=vec3(0.);vec3 D=refract(-V,H,1./IOR);mat3 toL=transpose(uFwd);vec3 d=toL*D,p=lp-toL*Ng*.004;vec3 T=vec3(1.-F);float inside=1.;vec3 sum=vec3(0.);float tot=0.;
 {float s0=sd(p);if(s0>-.0005)p-=toL*Ng*(s0+.0015);}
 int bounces=0;bool done=false;
 for(int seg=0;seg<9&&!done;seg++){
  float t=0.;float s=0.;bool left=false;
  for(int i=0;i<26;i++){s=sd(p+d*t)*inside;if(s>-.0006)break;t+=max(-s*.96,.0011);if(!inBox(p+d*t)){left=true;break;}}
  if(inside>0.){ // 吸収と散乱
   float u=rnd();vec3 q=p+d*t*u;float ss=dens(q);vec3 qw=vW+uFwd*(q-lp);vec3 gn=uFwd*normalize(sg(q)+1e-5);
   float kd=max(keyOcc(qw),0.);vec3 Lk=uKeyCol*exp(-uSigA*min(kd,.6)*1.0)*.16;vec3 La=mix(cloudAmb(gn),cloudAmb(uFwd*d),.4);
   sum+=T*exp(-uSigA*t*u)*ss*t*exp(-ss*t*.5)*(Lk+La);T*=exp(-uSigA*t-ss*t*.8);tot+=t;}
  if(left||max(T.r,max(T.g,T.b))<.02)break;
  p+=d*t;vec3 g=normalize(sg(p)+1e-6);vec3 gw=uFwd*g;
  if(inside>0.){float hh=(vnoise(p*vec3(34.,24.,34.))-.5);g=normalize(g+(hash33(ivec3(floor(p*60.)))-.5)*.05*uChis+hh*.08*uChis);float c=dot(d,g);if(c<.0)c=.02;float Fi=fresD(c,1./IOR);vec3 r=refract(d,-g,IOR);
   if(rnd()<Fi||dot(r,r)<.1){d=reflect(d,g);if(dot(d,g)>0.)d=-d;p-=g*.0022;bounces++;}
   else{d=normalize(r);p+=g*.0022;inside=-1.;}}
  else{vec3 g2=g;float c=-dot(d,g2);if(c<0.){p+=d*.004;continue;}float Fo=fresD(c,IOR);if(rnd()<Fo){d=reflect(d,g2);p+=g2*.002;}else{d=normalize(refract(d,g2,1./IOR));p-=g2*.0022;inside=1.;}}
 }
 if(inside<0.)sum+=T*outRay(vW+uFwd*(p-lp),uFwd*d,.5);else sum+=T*cloudAmb(uFwd*d);
 col+=sum;oC=vec4(min(col,vec3(60.)),z);}` });
}
export function bindVol(mesh) { mesh.updateWorldMatrix(true, false); const m = mesh.material.uniforms; m.uInv.value.copy(mesh.matrixWorld).invert(); m.uFwd.value.setFromMatrix4(mesh.matrixWorld); }
export function clayMat(E, col = oklch(.72, .02, 80), side = THREE.FrontSide) { return E.opaque({ side, u: { cA: { value: col } }, frag: 'in vec3 vW,vN;uniform vec3 cA;void main(){vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;vec3 V=normalize(uCam-vW);Lit l=lightStd(vW,N,N,V,.5,vec3(.04));emit(cA*l.diff+l.spec*.6,vW);}' }); }
