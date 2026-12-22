import * as THREE from 'three';
import { oklch } from './color.js';
// 布: サテン(異方性) / チュール・オーガンザ(確率的な透け = 蓄積で正しい重なりになる)
export function clothMat(E, { col, col2, kind = 'satin', alpha = 1, rough = [.17, .46], net = 0, sheen = .12, bead = 0, trans = .22, lace = 0 } = {}) {
  return E.opaque({
    side: THREE.DoubleSide, defs: { HAS_UV: 1, HAS_TAN: 1, [kind.toUpperCase()]: 1, ...(lace ? { LACE: 1 } : {}) },
    u: { cA: { value: col }, cB: { value: col2 || col }, uAl: { value: alpha }, uRo: { value: new THREE.Vector2(...rough) }, uNet: { value: net }, uSheen: { value: sheen }, uTr: { value: trans }, uBead: { value: bead } },
    pre: /* glsl */`
float hexNet(vec2 p,float w){const vec2 s=vec2(1.,1.7320508);vec2 a=mod(p,s)-s*.5,b=mod(p-s*.5,s)-s*.5;vec2 g=dot(a,a)<dot(b,b)?a:b;g=abs(g);float d=.5-max(dot(g,s*.5),g.x);float fw=length(fwidth(p));return 1.-smoothstep(w-fw*.6,w+fw*.6,d);}
vec3 anisoGGX(vec3 N,vec3 T,vec3 B,vec3 V,vec3 L,vec2 a,vec3 f0){vec3 H=normalize(V+L);float nl=max(dot(N,L),0.),nv=max(abs(dot(N,V)),.03),nh=dot(N,H);float th=dot(T,H)/a.x,bh=dot(B,H)/a.y;float k=th*th+bh*bh+nh*nh;float D=1./(PI*a.x*a.y*k*k);float av=.5*(a.x+a.y);return D*V_Smith(nv,nl,av)*(f0+(1.-f0)*pow5(1.-max(dot(V,H),0.)))*nl;}
`, frag: /* glsl */`
in vec3 vW,vN,vT;in vec2 vUv;uniform vec3 cA,cB;uniform float uAl,uNet,uSheen,uTr,uBead;uniform vec2 uRo;
void main(){vec3 N=normalize(vN),V=normalize(uCam-vW);if(!gl_FrontFacing)N=-N;vec3 Ng=N;vec3 T=normalize(vT-N*dot(vT,N));vec3 B=cross(N,T);
 float px=length(fwidth(vUv));seedRand();gSeed^=floatBitsToUint(gl_FragCoord.z)*7u;float nv=max(abs(dot(N,V)),.05);
 float al=uAl;
#ifndef SATIN
 float fine=smoothstep(.0009,.00025,px);float avg=1.-pow(1.-uAl,1./max(nv,.16));
 if(uNet>0.){float n=hexNet(vUv/uNet,.085);al=mix(avg,max(n,.10),fine);}else al=avg;
#ifdef LACE
 {// 裾の花レース: 花弁の極座標 + つる + スカラップ
  float yy=(1.1-vUv.y)/.115;if(yy<1.25){vec2 q=vec2(vUv.x/.075,yy);vec2 c=vec2(floor(q.x)+.5,.46);vec2 d=vec2(q.x-c.x,(q.y-.46)*1.5);float r=length(d),a=atan(d.y,d.x);float pet=.34*(.72+.28*abs(cos(a*2.5)));float f=smoothstep(.02,-.02,r-pet)*(1.-.75*smoothstep(.02,.0,abs(r-pet*.62)-.012))*(1.-.8*smoothstep(.03,.0,abs(sin(a*2.5))*r-.004)*step(.08,r));f=max(f,smoothstep(.02,.0,r-.07));
   vec2 d2=vec2(fract(q.x)-.0,(q.y-.82)*1.5);d2.x=min(abs(d2.x),abs(d2.x-1.));float r2=length(d2),a2=atan(d2.y,d2.x);float p2=.17*(.7+.3*abs(cos(a2*2.)));f=max(f,smoothstep(.02,-.02,r2-p2)*(1.-.7*smoothstep(.02,0.,abs(r2-p2*.5)-.01)));
   float vine=abs(q.y-(1.02+.09*sin(q.x*6.2831853)))-.018;f=max(f,smoothstep(.015,-.01,vine));float sc=.05+.10*abs(sin(q.x*3.14159));if(q.y<sc)discard;f=max(f,smoothstep(.03,.0,abs(q.y-sc)-.03));al=max(al,f*.93);}}
#endif
 if(rnd()>al)discard;
#endif
 vec3 alb=mix(cA,cB,vnoise(vec3(vUv*vec2(3.,2.),1.))*.6);
 float wv=sin(vUv.x*5200.)*sin(vUv.y*5200.);float f1=smoothstep(.0006,.0001,px);
 float h=(wv*.000012+(vnoise(vec3(vUv*vec2(900.,160.),3.))-.5)*.00004)*f1+(vnoise(vec3(vUv*vec2(60.,22.),7.))-.5)*.00035;
#ifdef SATIN
 h+=(fbm(vec3(vUv*vec2(26.,5.)+vec2(vnoise(vec3(vUv*4.,2.))*2.,0.),5.),3)-.5)*.0034+(vnoise(vec3(vUv*vec2(140.,16.),9.))-.5)*.00030;
#endif
N=bump(vW,N,h);
 vec3 dif=vec3(0.),sp=vec3(0.),tr=vec3(0.);float bias=.0016;vec2 a2=uRo*uRo;vec3 f0=mix(vec3(.04),alb,.13);
 {vec3 L=uKeyDir;float c=dot(N,L),cg=dot(Ng,L);vec3 P=vW+Ng*sign(cg)*bias+L*bias;float v=keyOcc(P)<.0025?1.:0.;if(cg>0.){dif+=uKeyCol/PI*max(c,0.)*v;
#ifdef SATIN
  sp+=uKeyCol*anisoGGX(N,B,T,V,L,a2.yx,f0)*v;
#else
  sp+=uKeyCol*specGGX(N,V,L,uRo.y,vec3(.05))*v*.7;
#endif
 }else tr+=uKeyCol/PI*(-cg)*v;}
 vec3 irr=max(envIrr(N),vec3(1e-4));float ao=0.;
 for(int i=0;i<2;i++){vec3 L=uEnvDir[i];float c=dot(N,L),cg=dot(Ng,L);vec3 P=vW+Ng*sign(cg)*bias+L*bias*1.6;float v=envOcc(i,P)<.004?1.:0.;if(cg>0.){dif+=uEnvCol[i]/PI*max(c,0.)*v;ao+=dot(uEnvCol[i],vec3(.333))*max(c,0.)*v/dot(irr,vec3(.333));
#ifdef SATIN
  sp+=uEnvCol[i]*anisoGGX(N,B,T,V,L,max(a2.yx,vec2(.09)),f0)*v;
#endif
 }else tr+=uEnvCol[i]/PI*(-cg)*v;}
#ifndef SATIN
 sp+=envL(reflect(-V,N),uRo.y)*envBRDF(vec3(.05),uRo.y,nv)*min(ao,3.)*.8;
#endif
 float fr=pow(1.-nv,3.);vec3 c=alb*(dif*(1.-uTr*.5)+tr*uTr*(.6+alb))+sp+uSheen*fr*(dif+tr*.5)*mix(vec3(1.),alb,.4);
 emit(c,vW);}` });
}
