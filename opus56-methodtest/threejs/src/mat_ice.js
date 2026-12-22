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
    light: true, u: { ...common(E, o), uVol: { value: tex }, uLo: { value: new THREE.Vector3(...vol.lo) }, uNn: { value: new THREE.Vector3(...vol.n) }, uH: { value: vol.h }, uInv: { value: new THREE.Matrix4() }, uFwd: { value: new THREE.Matrix3() }, uClearY: { value: o.clearY ?? 0 }, uRgh: { value: o.rough ?? .05 }, uFrost: { value: o.frost ?? .3 }, uChis: { value: o.chisel ?? 1 } }, defs: o.defs || {},
    pre: PRE + /* glsl */`uniform sampler3D uVol;uniform vec3 uLo,uNn;uniform float uClearY;uniform float uH,uRgh,uFrost,uChis;uniform mat4 uInv;uniform mat3 uFwd;
float sd(vec3 p){return textureLod(uVol,((p-uLo)/uH+.5)/uNn,0.).r;}
vec3 sgF(vec3 p){float e=uH;return vec3(sd(p+vec3(e,0,0))-sd(p-vec3(e,0,0)),sd(p+vec3(0,e,0))-sd(p-vec3(0,e,0)),sd(p+vec3(0,0,e))-sd(p-vec3(0,0,e)));}
// 3次Bスプラインの解析勾配(24タップ): 三線形補間の折れ目が屈折像に等高線として出るのを防ぐ
vec3 sg(vec3 p){vec3 q=(p-uLo)/uH,f=floor(q),a=q-f,b=1.-a;vec3 w0=b*b*b/6.,w1=(4.-6.*a*a+3.*a*a*a)/6.,w3=a*a*a/6.,w2=1.-w0-w1-w3;vec3 g0=w0+w1,g1=w2+w3,h0=f-1.+w1/g0+.5,h1=f+1.+w3/g1+.5;
 vec3 e0=-.5*b*b,e1=1.5*a*a-2.*a,e3=.5*a*a,G=e0+e1,k0=f-1.+e1/min(G,-1e-5)+.5,k1=f+1.+e3/max(-G,1e-5)+.5;vec3 n=1./uNn;h0*=n;h1*=n;k0*=n;k1*=n;
 #define S3(x,y,z) textureLod(uVol,vec3(x,y,z),0.).r
 #define Q2(A,B,C,D,u0,u1,v0,v1) (u0*(v0*A+v1*B)+u1*(v0*C+v1*D))
 float X=Q2((S3(k1.x,h0.y,h0.z)-S3(k0.x,h0.y,h0.z)),(S3(k1.x,h0.y,h1.z)-S3(k0.x,h0.y,h1.z)),(S3(k1.x,h1.y,h0.z)-S3(k0.x,h1.y,h0.z)),(S3(k1.x,h1.y,h1.z)-S3(k0.x,h1.y,h1.z)),g0.y,g1.y,g0.z,g1.z)*-G.x;
 float Y=Q2((S3(h0.x,k1.y,h0.z)-S3(h0.x,k0.y,h0.z)),(S3(h0.x,k1.y,h1.z)-S3(h0.x,k0.y,h1.z)),(S3(h1.x,k1.y,h0.z)-S3(h1.x,k0.y,h0.z)),(S3(h1.x,k1.y,h1.z)-S3(h1.x,k0.y,h1.z)),g0.x,g1.x,g0.z,g1.z)*-G.y;
 float Z=Q2((S3(h0.x,h0.y,k1.z)-S3(h0.x,h0.y,k0.z)),(S3(h0.x,h1.y,k1.z)-S3(h0.x,h1.y,k0.z)),(S3(h1.x,h0.y,k1.z)-S3(h1.x,h0.y,k0.z)),(S3(h1.x,h1.y,k1.z)-S3(h1.x,h1.y,k0.z)),g0.x,g1.x,g0.y,g1.y)*-G.z;return vec3(X,Y,Z);}
bool inBox(vec3 p){vec3 a=(p-uLo)/uH;return all(greaterThan(a,vec3(0.)))&&all(lessThan(a,uNn-1.));}
// 気泡・白濁・内部のひび(薄い面)の散乱密度(1/m)
float dens(vec3 p){float c=smoothstep(.50,.80,fbm(p*vec3(5.,3.,5.)+3.7,3));float core=smoothstep(.02,.11,-sd(p));float s=uSigS*(.35+3.6*c*core);
 float k=fbm(p*vec3(3.1,2.3,3.1)+11.,3)-.5;s+=smoothstep(.012,.0,abs(k))*smoothstep(.55,.75,vnoise(p*7.+4.))*3.*uSigS;
 vec3 q=p*vec3(85.,60.,85.);vec3 f=floor(q);vec3 r=hash33(ivec3(f));if(r.x>.965){float d=length(q-f-.5-(r-.5)*.4);s+=smoothstep(.34,.26,d)*55.*uSigS;}return s;}
vec3 scat(vec3 p,vec3 dl){vec3 W=(vec4(p,1.)).xyz;return W;}
`, frag: /* glsl */`
in vec3 vW,vN,vR;out vec4 oC;
void main(){seedRand();vec3 V=normalize(uCam-vW),Ng=normalize(vN);float z=-(uV*vec4(vW,1.)).z;{float zs=texelFetch(uScene,ivec2(gl_FragCoord.xy),0).a;if(zs>0.&&z>zs+.004+z*.0016)discard;}vec3 lp=(uInv*vec4(vW,1.)).xyz;
 float wet=exp(-dot(vW-uTouch,vW-uTouch)/.05);float px=length(fwidth(vW));
 // のみ跡 + 霜の微細なむら
 float h=0.;{vec2 c=cell(lp*vec3(26.,19.,26.));h+=(c.x*c.x)*.0030*uChis*(1.-wet);h+=(fbm(lp*210.,2)-.5)*.0006*(1.-wet)*uFrost;h+=(vnoise(lp*vec3(55.,20.,55.))-.5)*.0022*(.4+wet);}
 vec3 N=bump(vW,Ng,h);if(dot(N,V)<.04)N=normalize(N+V*(.04-dot(N,V)+.02));
 float fr=clamp(uFrost*(smoothstep(.36,.72,fbm(lp*vec3(9.,6.,9.)+2.,4))*.75+.30)*(1.-wet),0.,1.);fr*=mix(1.,smoothstep(-.012,.05,lp.y),uClearY);float rg=mix(uRgh,.36,fr*.8)*(1.-.7*wet);
 vec3 H=basis(N)*vec3(0.,0.,1.);{float a=rg*rg;float u=rnd(),p=6.2831853*rnd();float ct=sqrt((1.-u)/(1.+(a*a-1.)*u));float st=sqrt(max(0.,1.-ct*ct));H=basis(N)*vec3(st*cos(p),st*sin(p),ct);if(dot(H,V)<.02)H=N;}
 float F=fresD(dot(H,V),IOR);vec3 R=reflect(-V,H);if(dot(R,Ng)<0.)R=reflect(R,Ng);
 float kv=keyOcc(vW+Ng*.004);vec3 kT=exp(-uSigA*max(kv-.004,0.)*.9)*(kv>.004?.55:1.);
 vec3 col=F*outRay(vW+Ng*.004,R,rg*5.)+uKeyCol*specGGX(N,V,uKeyDir,max(rg,.10),vec3(.02))*(kv<.006?1.:0.);
 // 屈折して内部へ
 {float fa=fr*.50;vec3 dn=N;vec3 irr=envIrr(dn)*.9;float nk=max(dot(dn,uKeyDir),0.);vec3 fd=vec3(.86,.93,.95)*(irr+uKeyCol*nk*(kv<.006?1.:.35))/PI;if(rnd()<fa){oC=vec4(min(fd+col*.7,vec3(60.)),z);return;}}
 vec3 rot=vec3(0.);vec3 D=refract(-V,H,1./IOR);mat3 toL=transpose(uFwd);vec3 d=toL*D,p=lp-toL*Ng*.004;vec3 T=vec3(1.-F);float inside=1.;vec3 sum=vec3(0.);float tot=0.;
 {float s0=sd(p);if(s0>-.0005)p-=toL*Ng*(s0+.0015);}
 int bounces=0;bool done=false;
 for(int seg=0;seg<9&&!done;seg++){
  float t=0.;float s=0.;bool left=false;
  for(int i=0;i<26;i++){s=sd(p+d*t)*inside;if(s>-.0006)break;t+=max(-s*.96,.0011);if(!inBox(p+d*t)){left=true;break;}}
  if(inside>0.){ // 吸収と散乱
   float u=rnd();vec3 q=p+d*t*u;float ss=dens(q);vec3 qw=vW+uFwd*(q-lp);vec3 gn=uFwd*normalize(sgF(q)+1e-5);
   float kd=max(keyOcc(qw),0.);vec3 Lk=uKeyCol*exp(-uSigA*min(kd,.6)*1.0)*.16;vec3 La=mix(cloudAmb(gn),cloudAmb(uFwd*d),.4);
   sum+=T*exp(-uSigA*t*u)*ss*t*exp(-ss*t*.5)*(Lk+La);T*=exp(-uSigA*t-ss*t*.8);tot+=t;}
  if(left||max(T.r,max(T.g,T.b))<.02)break;
  p+=d*t;vec3 g=normalize(sg(p)+1e-6);vec3 gw=uFwd*g;
  if(inside>0.){float hh=(vnoise(p*vec3(34.,24.,34.))-.5);g=normalize(g+(vec3(vnoise(p*52.+7.),vnoise(p*52.+19.),vnoise(p*52.+31.))-.5)*.07*uChis+hh*.08*uChis);float c=dot(d,g);if(c<.0)c=.02;float Fi=fresD(c,1./IOR);vec3 r=refract(d,-g,IOR);
   if(rnd()<Fi||dot(r,r)<.1){d=reflect(d,g);if(dot(d,g)>0.)d=-d;p-=g*.0022;bounces++;}
   else{d=normalize(r);p+=g*.0022;inside=-1.;}}
  else{vec3 g2=g;float c=-dot(d,g2);if(c<0.){p+=d*.004;continue;}float Fo=fresD(c,IOR);if(rnd()<Fo){d=reflect(d,g2);p+=g2*.002;}else{d=normalize(refract(d,g2,1./IOR));p-=g2*.0022;inside=1.;}}
 }
 if(inside<0.)sum+=T*outRay(vW+uFwd*(p-lp),uFwd*d,.5);else sum+=T*cloudAmb(uFwd*d);
 col+=sum;oC=vec4(min(col,vec3(60.)),z);}` });
}
export function bindVol(mesh) { mesh.updateWorldMatrix(true, false); const m = mesh.material.uniforms; m.uInv.value.copy(mesh.matrixWorld).invert(); m.uFwd.value.setFromMatrix4(mesh.matrixWorld); }
export function clayMat(E, col = oklch(.72, .02, 80), side = THREE.FrontSide) { return E.opaque({ side, u: { cA: { value: col } }, frag: 'in vec3 vW,vN;uniform vec3 cA;void main(){vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;vec3 V=normalize(uCam-vW);Lit l=lightStd(vW,N,N,V,.5,vec3(.04));emit(cA*l.diff+l.spec*.6,vW);}' }); }

// 凸多面体の氷晶: 面の式で内部を解析的に追跡する(インスタンス描画)
export function crystalGeo(planes) { // 平面群 → 凸包(頂点列挙)
  const V = planes.map(p => new THREE.Vector3(p[0], p[1], p[2])), pos = [], nor = [], idx = []; for (let i = 0; i < planes.length; i++) { const pts = []; for (let j = 0; j < planes.length; j++) for (let k = j + 1; k < planes.length; k++) { if (j === i || k === i) continue; const n1 = V[i], n2 = V[j], n3 = V[k]; const c = new THREE.Vector3().crossVectors(n2, n3); const det = n1.dot(c); if (Math.abs(det) < 1e-5) continue; const p = c.multiplyScalar(planes[i][3]).add(new THREE.Vector3().crossVectors(n3, n1).multiplyScalar(planes[j][3])).add(new THREE.Vector3().crossVectors(n1, n2).multiplyScalar(planes[k][3])).divideScalar(det); if (planes.every((q, m) => V[m].dot(p) <= q[3] + 1e-4) && !pts.some(q => q.distanceTo(p) < 1e-4)) pts.push(p); } if (pts.length < 3) continue; const c = pts.reduce((a, p) => a.add(p), new THREE.Vector3()).divideScalar(pts.length); const u = pts[0].clone().sub(c).normalize(), w = new THREE.Vector3().crossVectors(V[i], u); pts.sort((a, b) => Math.atan2(a.clone().sub(c).dot(w), a.clone().sub(c).dot(u)) - Math.atan2(b.clone().sub(c).dot(w), b.clone().sub(c).dot(u))); const b = pos.length / 3; for (const p of pts) { pos.push(p.x, p.y, p.z); nor.push(V[i].x, V[i].y, V[i].z); } for (let t = 1; t < pts.length - 1; t++) idx.push(b, b + t, b + t + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return g;
}
export function planeSet(kind) { const P = []; const add = (x, y, z, d) => { const l = Math.hypot(x, y, z); P.push([x / l, y / l, z / l, d]); }; if (kind === 'bead') { for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; add(Math.cos(a), .62, Math.sin(a), .80); add(Math.cos(a), -.62, Math.sin(a), .80); } add(0, 1, 0, .92); add(0, -1, 0, .92); } else { for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; add(Math.cos(a), .06, Math.sin(a), .205); add(Math.cos(a), .62, Math.sin(a), .50); add(Math.cos(a + .52), -.36, Math.sin(a + .52), .40); } } return P; }
export function crystalMat(E, planes, o = {}) {
  const N = planes.length; return E.mat({ light: true, u: { ...common(E, { sigA: new THREE.Vector3(1.5, .5, .42), sigS: 0, ...o }), uPl: { value: planes.map(p => new THREE.Vector4(...p)) } }, defs: { NP: N },
    vert: `flat out vec3 a0,a1,a2,aT;flat out float aS;out vec3 vL,vW,vN;void main(){mat3 m=mat3(modelMatrix)*mat3(instanceMatrix);aS=length(m[0]);a0=m[0]/aS;a1=m[1]/aS;a2=m[2]/aS;vL=position;vec4 w=modelMatrix*instanceMatrix*vec4(position,1.);aT=(modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz;vW=w.xyz;vN=mat3(a0,a1,a2)*normal;gl_Position=projectionMatrix*viewMatrix*w;}`,
    pre: PRE, frag: /* glsl */`flat in vec3 a0,a1,a2,aT;flat in float aS;in vec3 vL,vW,vN;uniform vec4 uPl[NP];out vec4 oC;
void main(){seedRand();gSeed^=floatBitsToUint(aT.x)*3u;float z=-(uV*vec4(vW,1.)).z;{float zs=texelFetch(uScene,ivec2(gl_FragCoord.xy),0).a;if(zs>0.&&z>zs+.004+z*.0016)discard;}
 mat3 M=mat3(a0,a1,a2);vec3 V=normalize(uCam-vW),N=normalize(vN);N=normalize(N+(vec3(rnd(),rnd(),rnd())-.5)*.02);float c=max(dot(N,V),.02);float F=fresD(c,IOR);vec3 col=F*outRay(vW+N*.002,reflect(-V,N),0.);float kv=keyOcc(vW+N*.01)<.012?1.:0.;col+=uKeyCol*specGGX(N,V,uKeyDir,.12,vec3(.02))*kv;
 vec3 d=transpose(M)*refract(-V,N,1./IOR),p=vL;vec3 T=vec3(1.-F);bool out1=false;
 for(int b=0;b<6;b++){float t=1e9;vec3 g=vec3(0.,1.,0.);for(int i=0;i<NP;i++){float dn=dot(uPl[i].xyz,d);if(dn<=1e-4)continue;float q=(uPl[i].w-dot(uPl[i].xyz,p))/dn;if(q>1e-4&&q<t){t=q;g=uPl[i].xyz;}}if(t>50.)break;p+=d*t;T*=exp(-uSigA*t*aS*2.5);float ci=dot(d,g);float Fi=fresD(ci,1./IOR);vec3 r=refract(d,-g,IOR);if(rnd()<Fi||dot(r,r)<.1){d=reflect(d,g);}else{d=r;out1=true;break;}}
 col+=T*(out1?outRay(vW+M*(p-vL)*aS,M*normalize(d),0.):cloudAmb(M*d));oC=vec4(min(col,vec3(60.)),z);}` });
}
