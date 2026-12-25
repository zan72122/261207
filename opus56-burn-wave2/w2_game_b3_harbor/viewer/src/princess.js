// princess.js — 姫・手灯り・子ぎつね。骨組みは無く、滑るように平行移動する。布と髪は揺れるだけ
import * as THREE from 'three';
import { mat, U } from './glsl.js';
export const PU = { uVel: { value: new THREE.Vector3() }, uPL: { value: Array.from({ length: 4 }, () => new THREE.Vector4()) }, uPC: { value: Array.from({ length: 4 }, () => new THREE.Vector3()) }, uLan: { value: 1 }, uLp: { value: new THREE.Vector3() }, uAoG: { value: 1 }, uFill: { value: 1 } };
const VS = /* glsl */`
in vec4 color,_t,_b,_k;out vec3 vP,vN,vB,vT,vM;out vec4 vC;out vec2 vR;flat out int vK;uniform vec3 uVel;uniform float uSwayK;
void main(){int k=int(_k.x+.5);vec3 q=(uLocal*vec4(position,1.)).xyz;vM=q;float t=uTime;vec3 o=vec3(0.);
 if(uSwayK>.5){float w=smoothstep(.80,.02,q.z);float a=atan(q.x,-q.y);float sp=min(length(uVel),2.);if(k==4||k==5||k==6||k==3){o.x+=sin(t*1.7+q.z*2.6+a)*(.004+.010*sp)*w;o.y+=cos(t*1.35+q.z*2.2+a*1.3)*(.004+.010*sp)*w;o-=uVel*.050*w*w;if(k==5||(k==3&&q.z>.15)){float b=smoothstep(.02,.22,q.y);o-=uVel*.075*b*smoothstep(1.0,.25,q.z);o.z+=b*.012*sp*sin(t*3.1+a*2.);}}
  if(k==2){float b=smoothstep(1.0,.74,q.z);o.x+=sin(t*1.5+q.z*7.)*.006*b;o-=uVel*.045*b*b;}}
 q+=o;vec4 w=modelMatrix*vec4(q,1.);mat3 R=mat3(modelMatrix);vP=w.xyz;vN=R*normal;vB=R*_b.xyz;vT=R*_t.xyz;vC=color;vR=vec2(_t.w,_b.w*.5+.5);vK=k;gl_Position=projectionMatrix*viewMatrix*w;}`;
const FS = /* glsl */`
in vec3 vP,vN,vB,vT,vM;in vec4 vC;in vec2 vR;flat in int vK;uniform vec4 uPL[4];uniform vec3 uPC[4];uniform float uLan,uFill;uniform vec3 uLp;
void main(){vec3 V=normalize(uCam-vP),N=normalize(vN);bool fl=vK!=2&&vK!=3&&vK!=10&&vK!=8&&dot(N,V)<0.&&(vK==4||vK==5||!gl_FrontFacing);if(fl)N=-N;vec3 a=vC.rgb;a=mix(a/12.92,pow((a+.055)/1.055,vec3(2.4)),step(.04045,a));float ao=vC.a;vec3 B=length(vB)>.1?normalize(vB):N;if(fl&&(vK==4||vK==5))B=-B;int k=vK;
 if(k==9){vec3 f=mix(vec3(9.,4.0,.75),vec3(14.,8.2,2.6),sin(vR.x*3.14))*(.35+uLan)*(1.+.12*sin(uTime*11.+vR.x*3.)*sin(uTime*7.3));oC=vec4(f,1.);return;}
 float wr=k==0?.42:k==2||k==3||k==10?.45:.12;float rough=k==0?.46:k==1?.07:k==2?.36:k==4?.42:k==5?.8:k==6?.26:k==8?.05:.6;float metal=k==6?.75:0.;float f0=k==1?.035:k==8?.16:.04;
 if(k==3||k==10){a*=.80+.30*vR.x;N=normalize(N+B*.5);}if(k==2){N=normalize(N+B*.35);a*=.86+.22*vR.y;}
 if(k==4){vec2 u=vec2(atan(vM.x,vM.y)*.35,vM.z);vec4 t=texture(tNoise,u*26.);N=normalize(N+(vec3(t.g,t.b,t.r)-.5)*.05);a*=.95+.10*t.r;}
 if(k==5){float t=texture(tNoise,vec2(atan(vM.x,vM.y)*.35,vM.z)*22.).r;a*=.88+.24*t;}
 vec3 nb=normalize(mix(N,B,.45));vec3 E=irr(nb)*mix(ao,1.,.06)+irr(vec3(0.,0.,1.))*vec3(.95,.92,.88)*.20*(.5-.5*N.z)*mix(ao,1.,.3);vec3 sp=vec3(0.);float al=rough*rough;vec3 F0=mix(vec3(f0),a,metal);vec3 T=normalize(vT+1e-5);
 vec3 sssc=k==0?vec3(1.,.42,.26):vec3(1.);
 for(int i=0;i<6;i++){vec3 lp,lc;if(i<4){if(uPL[i].w<=0.)continue;lp=uPL[i].xyz;lc=uPC[i]*uPL[i].w;}else if(i==4){lp=uLp;lc=uHandC*uLan*(1.+.06*sin(uTime*9.)*sin(uTime*5.7));}else{lp=uCam+vec3(0.,0.,.5);lc=vec3(.95,.80,.72)*uFill;}
  vec3 d=lp-vP;float r2=dot(d,d);d/=sqrt(r2);float at=i==5?1.:1./(r2+.035);float nl=dot(N,d);vec3 w=sssc*wr;vec3 df=max(vec3(0.),(vec3(nl)+w)/((1.+w)*(1.+w)));float occ=smoothstep(-.25,.45,dot(B,d)+ao*1.15-.62);if(i==4)occ=mix(occ,1.,.35);vec3 e=lc*at*occ;E+=e*df;
  vec3 h=normalize(V+d);if(k==2){float s1=dot(normalize(T+N*(-.08+.12*(vR.y-.5))),h),s2=dot(normalize(T+N*(.12+.12*(vR.y-.5))),h);sp+=e*(pow(sqrt(max(0.,1.-s1*s1)),90.)*.11+a*pow(sqrt(max(0.,1.-s2*s2)),18.)*.30)*smoothstep(-.3,.4,nl);}
  else{float nh=sat(dot(N,h));float dn=nh*nh*(al*al-1.)+1.;float D=min(al*al/(PI*dn*dn+1e-6),k==1||k==8?400.:40.);sp+=e*F0*D*.25*sat(nl*3.);}}
 float nv=sat(dot(N,V));vec3 r=reflect(-V,N);vec3 F=F0+(1.-F0)*pow(1.-nv,5.)*(1.-.8*rough);vec3 er=k==1||k==6||k==8?sky(vec3(r.xy,abs(r.z))):irr(r)/PI;vec3 c=a*(1.-metal)*E/PI+sp+er*F*mix(ao,1.,.1)*(k==1?.75:1.);
 if(k==5)c+=a*vec3(1.15,.9,1.)*pow(1.-nv,2.6)*E/PI*.75;if(k==4)c+=vec3(.75,.85,1.)*pow(1.-nv,3.)*E/PI*.16;if(k==3||k==10)c+=a*pow(1.-nv,2.)*E/PI*.30;
 if(k==8){vec3 q=vP-uLp;float g=exp(-dot(q,q)*160.);c=c*.5+a*irr(N)/PI*.5+er*(.12+.6*pow(1.-nv,3.))+vec3(2.9,1.25,.26)*uLan*g*1.4;}
 oC=vec4(haze(c,vP),1.);}`;
export function princessMat(local, sway) { return mat({ vs: 'uniform mat4 uLocal;\n' + VS, fs: FS, uniforms: { ...PU, uLocal: { value: local }, uSwayK: { value: sway ? 1 : 0 } }, opts: { side: THREE.DoubleSide } }); }
