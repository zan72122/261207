// princess.js — the winter princess: fabrics, skin, hair and fur, lit by the sky, the sun and the lamps around her
import * as THREE from 'three';
import { mat, U, consts } from './glsl.js';
import { oklch } from './color.js';
const C = (l, c, h) => consts.v3(oklch(l, c, h));
export const H = { uSkyA: { value: 1 }, uSunA: { value: 1 }, uLp: { value: [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()] }, uLi: { value: new THREE.Vector3() }, uVel: { value: new THREE.Vector3() }, uSway: { value: 1 }, uFillK: { value: 0 }, tSatin: { value: null }, tCape: { value: null }, tThread: { value: null }, uFur: { value: 14 }, tOrd: { value: null }, uDr: { value: new THREE.Vector4(0, 9, 0, 0) } }; // uDr: how much of the dress has become night, seconds since light was last woven in, the held breath // the muff glows from inside while the magic gathers
const GLOW = /* glsl */`const vec3 MUFF=vec3(0.,.69,.165);vec3 glow(vec3 p,float k){vec3 d=(p-MUFF)*vec3(.80,1.25,1.);return uMgC*uMg.w*k*exp(-dot(d,d)*70.);}`;
const MOVE = /* glsl */`
uniform vec3 uVel;uniform float uSway;
vec3 sway(vec3 p){float w=smoothstep(.82,.0,p.y);float a=atan(p.x,p.z);float t=uTime;vec3 o=vec3(0.);float amp=.006+.020*uSway;o.x+=sin(t*1.7+p.y*2.6+a)*amp*w;o.z+=cos(t*1.35+p.y*2.2+a*1.3)*amp*w;o.xz+=uVel.xz*-.085*w*w;o+=vec3(p.x,0.,p.z)*w*w*.05*uSway*sin(t*2.1+a*3.);
 float hb=smoothstep(-.02,-.07,p.z)*smoothstep(1.03,.82,p.y)*smoothstep(.60,.70,p.y);o.x+=sin(t*1.5+p.y*9.)*.006*hb*(1.+uSway);o.xz+=uVel.xz*-.03*hb;return p+o;}`;
const LIGHT = /* glsl */`
uniform float uSkyA,uSunA,uFillK;uniform vec3 uLp[3],uLi;
float gAO;vec3 gB;
struct Lt{vec3 amb;vec3 sun;float ns;vec3 l[3];float nl[3];vec3 ld[3];};
Lt lights(vec3 n,vec3 w){Lt o;if(!(dot(gB,n)>-.6))gB=n;o.amb=ambient(normalize(mix(n,gB,.5)))*gAO*uSkyA+vec3(.10,.085,.13)*(.25+.75*uDay)*gAO*uFillK;float ap=smoothstep(-.25,.35,dot(gB,uSun)+gAO*1.1-.75);o.ns=dot(n,uSun);o.sun=uSunC*uSunK*uSunA*ap/PI;for(int i=0;i<3;i++){vec3 d=uLp[i]-w;float r2=dot(d,d);d/=sqrt(r2);float v=smoothstep(-.3,.4,dot(gB,d)+gAO*1.1-.75);o.ld[i]=d;o.nl[i]=dot(n,d);o.l[i]=uLampC*uLi[i]/(r2+.25)*v/PI;}return o;}
vec3 diffuse(Lt t,float wrap){vec3 c=t.amb+t.sun*max(0.,(t.ns+wrap)/(1.+wrap));for(int i=0;i<3;i++)c+=t.l[i]*max(0.,(t.nl[i]+wrap)/(1.+wrap));return c;}
vec3 lit(vec3 w,vec3 n){return (uMg.w>.001?muffL(w,n,.3)*.30:vec3(0.))+(shafts()?shaftL(w,n)*.55:vec3(0.));}
vec3 spec(Lt t,vec3 n,vec3 V,float p){vec3 c=vec3(0.);float k=(p+2.)/8.;c+=t.sun*pow(sat(dot(n,normalize(V+uSun))),p)*k*sat(t.ns*4.);for(int i=0;i<3;i++)c+=t.l[i]*pow(sat(dot(n,normalize(V+t.ld[i]))),p)*k*sat(t.nl[i]*4.);return c;}
vec3 kajiya(Lt t,vec3 T,vec3 V,float p,float sh,vec3 n){vec3 c=vec3(0.);vec3 T2=normalize(T+n*sh);vec3 h=normalize(V+uSun);float s=dot(T2,h);c+=t.sun*pow(sqrt(max(0.,1.-s*s)),p)*smoothstep(-.3,.4,t.ns);for(int i=0;i<3;i++){h=normalize(V+t.ld[i]);s=dot(T2,h);c+=t.l[i]*pow(sqrt(max(0.,1.-s*s)),p)*smoothstep(-.3,.4,t.nl[i]);}return c;}`;
const VS = /* glsl */`
in vec4 color;in vec4 _bent;in vec4 _tang;out vec3 vW,vN,vB,vP,vT,vO;out vec4 vC;out vec2 vUv;out float vA;flat out int vM;` + MOVE + /* glsl */`
void main(){vec3 p=(modelMatrix*vec4(position,1.)).xyz;/* node transform puts her in her own metres; heroM carries her through town */vec3 q=sway(p);mat3 R=mat3(heroM);vec4 w=heroM*vec4(q,1.);vW=w.xyz;vP=p;vN=R*normal;vB=R*_bent.xyz;vT=R*_tang.xyz;vO=_tang.xyz;vA=_bent.w;vC=color;vUv=uv;vM=int(_tang.w*127.+.5);gl_Position=projectionMatrix*viewMatrix*w;}`;
const FS_IN = `in vec3 vW,vN,vB,vP,vT,vO;in vec4 vC;in vec2 vUv;in float vA;flat in int vM;` + LIGHT;
const heroM = { value: new THREE.Matrix4() }; export const heroMatrix = heroM.value;
const mk = o => mat({ vs: 'uniform mat4 heroM;\n' + (o.vs || VS), fs: o.fs, uniforms: { ...H, heroM, ...(o.uniforms || {}) }, opts: o.opts });
export const bodyMat = () => mk({ fs: 'uniform mat4 heroM;\n' + FS_IN + /* glsl */`
uniform sampler2D tSatin,tCape,tThread,tOrd;uniform vec4 uDr;
void main(){gAO=clamp(vA,vM==3?.34:0.,1.);gB=normalize(vB);vec3 n=normalize(vN),V=normalize(cameraPosition-vW);if(dot(n,V)<0.)n=-n;Lt t=lights(n,vW);vec3 a=vC.rgb*vC.rgb;float nv=sat(dot(n,V));vec3 c;
 if(vM==0){t.sun*=.72;vec3 d=t.amb+t.sun*max(vec3(0.),(vec3(t.ns)+vec3(.42,.20,.12))/vec3(1.42,1.2,1.12));for(int i=0;i<3;i++)d+=t.l[i]*max(vec3(0.),(vec3(t.nl[i])+vec3(.42,.20,.12))/vec3(1.42,1.2,1.12));d+=t.amb*vec3(.10,.02,.0);c=a*d+spec(t,n,V,18.)*.045+spec(t,n,V,70.)*.03+t.amb*pow(1.-nv,4.)*.12*vec3(1.,.8,.75);}
 else if(vM==3&&!gl_FrontFacing&&(vP.z>.0||dot(n.xz,vW.xz-heroM[3].xz)<0.)){a=vec3(.721,.292,.352);gAO*=.6;Lt u=lights(n,vW);vec3 d=diffuse(u,.2);c=a*d+a*spec(u,n,V,20.)*.25;} // the lining: the inner face of the cape
 else if(vM==1||vM==3){float th=0.;if(vM==3){a=pow(texture(tCape,vec2(vUv.x,1.-vUv.y)).rgb,vec3(2.2));th=texture(tThread,vec2(vUv.x,1.-vUv.y)).g;}vec3 d=diffuse(t,.25);float sh=pow(1.-nv,2.2);c=a*d*1.2+${C(.80, .115, 4)}*d*sh*.42;c=mix(c,a*d*.6+spec(t,n,V,30.)*a*2.2+envRef(reflect(-V,n),4.)*a*.6*gAO,th);}
 else if(vM==2){vec2 u=vec2(vUv.x,1.-vUv.y);a=pow(texture(tSatin,u).rgb,vec3(2.2));float th=texture(tThread,u).r,up=sat(vP.y/.74),pr=pow(uDr.x,.72),nk=smoothstep(0.,.34,pr*1.34-up);vec3 od=texture(tOrd,u).rgb;float on=smoothstep(od.r-.004,od.r+.012,uDr.x*1.02)*step(.0005,uDr.x),pale=dot(a,vec3(.35,.45,.2));
  if(nk>.001){vec3 sky=mix(${C(.33, .125, 272)},${C(.47, .150, 300)},smoothstep(.10,.75,up));float nb=vnoise3(vP*vec3(9.,5.,9.)+3.)*.6+vnoise3(vP*21.)*.4;sky=mix(sky,${C(.52, .13, 255)},.55*smoothstep(.45,.85,nb));a=mix(a,sky*(.30+1.55*pale),nk);}
  vec3 d=diffuse(t,.12);c=a*d+a*spec(t,n,V,14.)*.30+spec(t,n,V,46.)*.10*vec3(1.,.9,.95)+${C(.9, .05, 350)}*d*pow(1.-nv,3.)*.22+envRef(reflect(-V,n),5.)*(.035+.25*pow(1.-nv,5.))*gAO;vec3 g=floor(vP*380.);float sp=step(.985,hash3(g))*pow(sat(.5+.5*sin(uTime*2.+hash3(g+5.)*60.+dot(V,vec3(40.,23.,31.))*6.)),8.);c=mix(c,a*d*.55+a*spec(t,n,V,26.)*2.4+envRef(reflect(-V,n),4.)*a*.7*gAO+d*sp*2.2,th*.85);
  if(uDr.x>.0005){float tw=.82+.18*sin(uTime*1.7+od.r*170.),hl=texture(tThread,u,4.2).r;vec3 sc=mix(${C(.88, .10, 82)},${C(.86, .10, 238)},step(.42,fract(od.r*47.3)));c+=sc*on*tw*(th*1.55+hl*.42)*(1.+.45*uDr.z)+${C(.80, .10, 262)}*od.g*on*.26*(1.-th);float bd=exp(-pow((up-(uDr.y*1.5-.12))*7.,2.))*step(uDr.y,1.);c+=bd*(${C(.84, .12, 80)}*(.16+th*1.6)+${C(.78, .12, 265)}*.10);}}
 else if(vM==4){vec3 d=diffuse(t,.2);c=a*d+a*spec(t,n,V,20.)*.25;}
 else if(vM==6||vM==15){vec3 R=reflect(-V,n);if(vM==6)c=a*(envRef(R,2.5)*.95*gAO+diffuse(t,0.)*.25+spec(t,n,V,60.)*2.);else c=a*diffuse(t,.35)*.95+envRef(R,3.)*(.06+.5*pow(1.-nv,4.))*gAO+spec(t,n,V,90.)*.6;}
 else if(vM==7){vec3 R=reflect(-V,n);float tw=.6+.4*sin(uTime*3.+dot(R,vec3(17.,11.,23.))*3.);c=envRef(R,1.)*.9+${C(.86, .05, 235)}*(t.amb+.04)*.9+spec(t,n,V,120.)*2.5*tw+a*.02;}
 else if(vM==8){c=a*diffuse(t,.1)+spec(t,n,V,40.)*.1;}
 else if(vM==9){vec3 d=diffuse(t,.35);c=a*(d*.95+t.amb*.15);}
 else if(vM==14){vec3 d=diffuse(t,.2);c=a*d+a*spec(t,n,V,24.)*.4+${C(.9, .05, 10)}*d*pow(1.-nv,3.)*.25;}
 else c=a*diffuse(t,.2);
 if(uMg.w>.001||shafts())c+=(a+.02)*lit(vW,n);
 oC=vec4(haze(c,vW),1.);}`, opts: { side: THREE.DoubleSide } });
const HAIRC = /* glsl */`vec3 hairCol(float tone,float r,float t){vec3 c=mix(${C(.42, .050, 62)},${C(.67, .068, 76)},smoothstep(.18,.95,tone+.10*(r-.5)+.16*t));c=mix(${C(.39, .046, 58)},c,smoothstep(0.,.13,t));return mix(c,${C(.735, .070, 80)},.30*smoothstep(.60,1.,t));}`;
export const hairMat = () => mk({ fs: FS_IN + HAIRC + /* glsl */`
void main(){/* thin strands: values are extrapolated at their rims, so everything is clamped */gAO=clamp(vA,.26,1.);gB=normalize(vB);vec3 n=normalize(vN),V=normalize(cameraPosition-vW);vec3 T=normalize(vT);if(vM==13){Lt t=lights(n,vW);vec3 a=vC.r>.5?${C(.37, .050, 55)}:${C(.22, .03, 40)};oC=vec4(haze(a*diffuse(t,.4)*(vC.r>.5?1.:.8),vW),1.);return;}
 float r,al=sat(vC.g),tone=sat(vC.r);float str=1.;if(vM==11){ // the core of the hair: noise smeared along the fibres gives every strand its own line without any seam
  float a1=vnoise3(vP*vec3(700.,160.,700.)),a2=vnoise3(vP*vec3(210.,60.,210.)+5.);r=.3+.5*a1;str=.72+.20*a1+.14*a2;}else{r=sat(vUv.x);str=.86+.26*r;}
 float far=smoothstep(.0005,.0020,length(fwidth(vP)));r=mix(r,.5,far*.8);str=mix(str,1.,far*.8); // strands thinner than a pixel melt together
 Lt t=lights(n,vW);t.sun*=.75;vec3 a=hairCol(tone,r,al)*str;vec3 d=diffuse(t,.45);float cu=mix(.75,1.,gAO);vec3 c=a*d*cu*.92;vec3 s1=kajiya(t,T,V,70.,-.10+.12*(r-.5),n),s2=kajiya(t,T,V,20.,.12+.12*(r-.5),n);c+=s1*vec3(1.,.95,.85)*.32*gAO+s2*a*1.15*gAO;c+=a*ambient(V)*pow(1.-sat(dot(n,V)),3.)*.35*uSkyA;c+=a*lit(vW,n);oC=vec4(haze(c,vW),1.);}`, opts: { side: THREE.DoubleSide } });
const FURC = GLOW + /* glsl */`vec3 furCol(float t,float r){return mix(${C(.80, .030, 40)},${C(.955, .012, 80)},smoothstep(0.,.55,t))*(.88+.2*r);}`;
export const furMat = () => mk({ fs: FS_IN + FURC + /* glsl */`
void main(){gAO=sat(vA);gB=normalize(vB);vec3 n=normalize(mix(normalize(vN),normalize(vB),.55)),V=normalize(cameraPosition-vW);Lt t=lights(n,vW);float fr=sat(vC.r);vec3 a=furCol(fr,sat(vUv.x));t.sun*=.70;t.amb*=1.45;vec3 d=diffuse(t,.5);vec3 c=a*d*(.62+.38*fr)+a*kajiya(t,normalize(vT),V,24.,0.,n)*.12;if(uMg.w>.001||shafts())c+=a*lit(vW,n)+glow(vP,1.6)*(.35+.65*fr);oC=vec4(haze(c,vW),1.);}`, opts: { side: THREE.DoubleSide } });
export const shellMat = () => mk({ vs: /* glsl */`
in vec4 color;in vec4 _bent;in vec4 _tang;in float layer;out vec3 vW,vN,vB,vP,vT;out float vA,vL;uniform float uFur;` + MOVE + /* glsl */`
void main(){vec3 b=(modelMatrix*vec4(position,1.)).xyz;vec3 f=_tang.xyz*.04;float L=layer;vec3 p=b+normal*(.0012+.55*length(f)*L*(1.-.35*L))+f*L*.80+vec3(0.,-.004*L*L,0.);vec3 q=sway(p);q+=vec3(sin(uTime*2.+b.x*40.),0.,cos(uTime*1.7+b.y*37.))*.0009*L;mat3 R=mat3(heroM);vec4 w=heroM*vec4(q,1.);vW=w.xyz;vP=b;vN=R*normal;vB=R*_bent.xyz;vT=R*f;vA=_bent.w;vL=L;gl_Position=projectionMatrix*viewMatrix*w;}`, fs: `in vec3 vW,vN,vB,vP,vT;in float vA,vL;` + LIGHT + FURC + /* glsl */`
void main(){float s=vL;vec3 g=vP*430.;vec3 i=floor(g);float best=9.,rr=0.;for(int k=0;k<8;k++){vec3 c=i+vec3(k&1,(k>>1)&1,k>>2);vec3 o=c+.8*(vec3(hash3(c),hash3(c+7.),hash3(c+13.))-.5);float d=length(g-o);if(d<best){best=d;rr=hash3(c+31.);}}float clump=vnoise3(vP*95.);float len=.35+.65*rr*(.55+.75*clump);float th=.95*(1.-s/len);float fw=fwidth(g.x)+fwidth(g.y)+fwidth(g.z);float al=s<.01?1.:mix(smoothstep(-.12,.12,th-best),sat(1.15-s*1.25),smoothstep(1.2,3.5,fw));if(al<.03||(s>len&&fw<1.2))discard;
 float ao=clamp(vA*1.35+.10,0.,1.);gAO=ao*(.50+.50*s);gB=normalize(vB);vec3 V=normalize(cameraPosition-vW);vec3 n=normalize(normalize(vN)+normalize(vB)*.5+normalize(vT+1e-6)*.35);Lt t=lights(n,vW);vec3 a=furCol(.25+.75*s,rr);t.sun*=.70;t.amb*=1.45;vec3 d=diffuse(t,.55);vec3 c=a*d*(.70+.35*s)*(.86+.28*clump)+a*t.sun*pow(1.-sat(dot(n,V)),2.)*.35;if(uMg.w>.001||shafts())c+=a*lit(vW,n)+glow(vP,1.9)*(1.15-.6*s);oC=vec4(haze(c,vW),al);}`, opts: { alphaToCoverage: true, side: THREE.DoubleSide } });
export const corneaMat = () => mk({ fs: FS_IN + /* glsl */`
void main(){gAO=1.;gB=normalize(vB);vec3 n=normalize(vN),V=normalize(cameraPosition-vW);Lt t=lights(n,vW);float nv=sat(dot(n,V));vec3 R=reflect(-V,n);vec3 s=spec(t,n,V,420.)*.35;vec3 k=normalize(uCamR*-.42+uCamU*.62+V);s+=vec3(1.,.95,.86)*pow(sat(dot(n,k)),900.)*(.55+.9*uDay)*1.6;s+=envRef(R,3.)*(.025+.5*pow(1.-nv,5.))*uSkyA*.8;oC=vec4(s,0.);}`.replace('void main', 'uniform vec3 uCamR,uCamU;\nvoid main'), uniforms: { uCamR: U.uCamR, uCamU: U.uCamU }, opts: { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor } });
export function shells(geo, n) { const g = new THREE.InstancedBufferGeometry(); g.index = geo.index; for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]); const a = new Float32Array(n); for (let i = 0; i < n; i++) a[i] = i / (n - 1); g.setAttribute('layer', new THREE.InstancedBufferAttribute(a, 1)); g.instanceCount = n; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6); return g; }
