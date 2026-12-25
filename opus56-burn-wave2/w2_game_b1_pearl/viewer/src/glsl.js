// glsl.js — the one light of the game in shader form (the same numbers as convert/w2_dusk.h): the low sun through the water, the blue of the water, windows and lamps; polished stone, mother of pearl, leaded windows
import * as THREE from 'three';
import { oklch, lightcol } from './color.js';
export const SUN = new THREE.Vector3(-.50, .82, .28).normalize();
const f = x => { const s = (+x).toFixed(5); return s.includes('.') ? s : s + '.'; };
export const v3 = c => `vec3(${f(c.x)},${f(c.y)},${f(c.z)})`; export const ok = (l, c, h) => v3(oklch(l, c, h)); export const lc = (c, h, p) => v3(lightcol(c, h, p));
const T = v => ({ value: v });
export const U = {
  uTime: T(0), uSun: T(SUN), uPick: T(0), uMirror: T(0), uRes: T(new THREE.Vector2(1, 1)),
  tEnv: T(null), tFloorL: T(null), tCau: T(null), tNoise: T(null), tMat: T(null), tThing: T(null), tReact: T(null), tRefl: T(null), tShadS: T(null), tShadD: T(null),
  tShadZ: T(null), tShadB: T(null), tProbe: T(null), uShadB: T(new THREE.Matrix4()), uFestR: T(0), uKit: T(0), uShadK: T(new THREE.Vector4(1, 1, 1, 1)), uShadX: T(new THREE.Vector3()), uShadY: T(new THREE.Vector3()), uShadS: T(new THREE.Matrix4()), uShadD: T(new THREE.Matrix4()), uReflK: T(1),
  uFest: T(0), uClamL: T(new THREE.Vector4(0, 1.2, -3.2, 0)), uHero: T(new THREE.Vector4(0, 0, 0, 1)), uHint: T(new THREE.Vector4(0, 0, 0, 0)), uTile: T(Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, 0, -99)))
};
export const COMMON = /* glsl */`
precision highp float;precision highp int;precision highp sampler2D;precision highp sampler3D;precision highp sampler2DShadow;
uniform float uTime,uPick,uMirror,uFest,uReflK;uniform vec3 uSun;uniform vec2 uRes;uniform vec4 uClamL,uHero;uniform mat4 uShadS,uShadD,uShadB;uniform float uFestR;uniform int uKit;
uniform vec4 uShadK;uniform vec3 uShadX,uShadY;uniform sampler2D tShadZ,tEnv,tFloorL,tCau,tMat,tThing,tReact,tRefl;uniform sampler3D tNoise,tProbe;uniform sampler2DShadow tShadS,tShadD,tShadB;
const float PI=3.14159265;const vec3 SUNE=${v3(lightcol(.038, 70, 3.0))};
float sat(float x){return clamp(x,0.,1.);}vec3 sat(vec3 x){return clamp(x,0.,1.);}float lum(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
float h1(float n){return fract(sin(n*127.1)*43758.5453);}float h2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec4 n4(vec3 p){vec3 i=floor(p),f=p-i;f=f*f*(3.-2.*f);return textureLod(tNoise,(i+f+.5)/32.,0.)*2.-1.;} // smooth noise, one bump per metre of p, four fields
vec3 idCol(int id){return vec3(float(id&255),float((id>>8)&255),float((id>>16)&255))/255.;}
// what falls on a small thing at p from the side n, without the direct sun: baked for six sides on a grid in the pavilion and on a wide one over the bay
vec3 probe(vec3 g,float vol,vec3 n){vec3 q=n*n;vec2 u=(clamp(g.xz,vec2(0.),vec2(8.,12.))+.5)/vec2(9.,13.);float y=clamp(g.y,0.,2.)+.5+vol*18.;vec3 s=vec3(n.x<0.?3.:0.,n.y<0.?9.:6.,n.z<0.?15.:12.);return q.x*textureLod(tProbe,vec3(u,(y+s.x)/36.),0.).rgb+q.y*textureLod(tProbe,vec3(u,(y+s.y)/36.),0.).rgb+q.z*textureLod(tProbe,vec3(u,(y+s.z)/36.),0.).rgb;}
float inHall(vec3 p){return (1.-smoothstep(6.6,8.4,abs(p.x)))*smoothstep(-14.6,-11.9,p.z)*(1.-smoothstep(6.,9.,p.y));}
vec3 irrAt(vec3 p,vec3 n){float h=inHall(p);vec3 a=vec3(0.);if(h>0.)a=h*probe(vec3((p.x+6.)/1.5,p.y<1.45?p.y-.45:1.+(p.y-1.45)/1.45,(p.z+11.5)/1.5),0.,n);if(h<1.)a+=(1.-h)*probe(vec3((p.x+48.)/12.,p.y<6.?(p.y-1.2)/4.8:1.+(p.y-6.)/8.,(p.z+132.)/9.),1.,n);return a;}
vec3 envT(vec3 d,float lod){vec2 q=vec2(.5+atan(d.x,-d.z)/(2.*PI),acos(clamp(d.y,-1.,1.))/PI);vec3 c=textureLod(tEnv,q,lod).rgb;return c*c*16.;}
// open water and the surface far above, as in look.cpp
vec3 duskEnv(vec3 d){float y=d.y;vec3 c=y>0.?mix(${lc(.082, 244, .32)},${lc(.072, 226, .80)},pow(sat(y),.75)):mix(${lc(.082, 244, .32)},${lc(.060, 262, .10)},smoothstep(0.,.35,-y));return c+${lc(.075, 58, 1.2)}*pow(sat(dot(d,uSun)),16.)*smoothstep(.05,.3,y);}
vec3 waterGlow(vec3 d){return mix(duskEnv(normalize(vec3(d.x,0.,d.z))),duskEnv(normalize(vec3(d.x,max(d.y,0.),d.z)+vec3(0.,1e-4,0.))),.7);}
const vec3 SIG=vec3(.0125,.0066,.0052);
vec3 openWater(vec3 d){float y=d.y;vec3 k=duskEnv(d);if(y>.12){vec2 q=d.xz/y*3.1;float w=0.,a=.5;vec3 p=vec3(q.x,1.3+uTime*.08,q.y);for(int i=0;i<3;i++){float n=1.-abs(n4(p).x*1.6);w+=a*n*n;p*=2.03;a*=.5;}k*=mix(1.,.90+.24*w,smoothstep(.12,.5,y));}
 float L=y>0.?min((170.-cameraPosition.y)/max(y,.001),4000.):4000.;vec3 T=exp(-SIG*L);return k*T+waterGlow(d)*(1.-T);}
vec3 water(vec3 c,vec3 w){vec3 r=w-cameraPosition;float t=length(r);vec3 d=r/t;vec3 T=exp(-SIG*t);return c*T+waterGlow(d)*(1.-T);}
vec2 toTop(vec3 p){return p.xz+uSun.xz*((40.-p.y)/uSun.y);}
float shaftAt(vec2 q){vec2 u=(q+vec2(256.,384.))/512.;return texture(tCau,u+vec2(uTime*.0009,0.)).b*1.5;}
// sunlight that the waves gather: the fine net lies on floors and low things near the camera, the broad pattern everywhere
float sunFlag(vec3 p,vec3 n){vec2 q=toTop(p);vec2 b0=texture(tCau,q/150.+uTime*vec2(.0011,.0007)).rg;float b=b0.g*b0.g*3.;float w=.42*mix(.10,1.,smoothstep(.35,.85,n.y))*mix(1.,.04,smoothstep(5.,13.,p.y))*mix(1.,.04,smoothstep(30.,90.,-p.z));float a=1.;if(w>.01){float t=uTime*.012;float f1=texture(tCau,q/11.+vec2(t,t*.6)).r,f2=texture(tCau,q/11.*.93+vec2(-t*.8,t*.5)+.37).r;f1*=f1*5.;f2*=f2*5.;a=min(4.5,sqrt(f1*f2)*1.05);}
 float r=mix(1.,a,w)*mix(1.,min(b,3.),.22)*(.96+.22*shaftAt(q));return mix(r,1.,(1.-smoothstep(.35,.85,n.y))*smoothstep(4.,8.,p.y)*(1.-smoothstep(30.,90.,-p.z)));}
float pcf(sampler2DShadow s,mat4 M,vec3 p,float r){vec3 q=(M*vec4(p,1.)).xyz;if(q.x<.002||q.y<.002||q.x>.998||q.y>.998||q.z>1.)return 1.;vec2 o=vec2(r)/vec2(textureSize(s,0));return .25*(textureLod(s,q+vec3(o.x*.5,o.y,0.),0.)+textureLod(s,q+vec3(-o.x,o.y*.5,0.),0.)+textureLod(s,q+vec3(-o.x*.5,-o.y,0.),0.)+textureLod(s,q+vec3(o.x,-o.y*.5,0.),0.));}
// the sun is a small disc: the farther away the thing that shades, the softer the edge of its shadow (as in the path traced original)
#ifdef FRAG
float ign(){return fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));}
float soft(vec3 p,vec3 n){vec3 q=(uShadS*vec4(p,1.)).xyz;if(q.x<.004||q.y<.004||q.x>.996||q.y>.996||q.z>1.)return 1.;vec2 k=uShadK.xy;float nz=dot(n,uSun);vec2 sl=abs(nz)<.05?vec2(0.):clamp(vec2(dot(n,uShadX),dot(n,uShadY))/nz,-3.,3.)*uShadK.z;float a=ign()*6.2832,bz=0.,bn=0.;
 for(int i=0;i<8;i++){float r=.13*sqrt((float(i)+.5)/8.),t=a+2.39996*float(i);vec2 o=r*vec2(cos(t),sin(t));float z=textureLod(tShadZ,q.xy+o*k,0.).r,dz=(q.z+dot(o,sl)-z)/uShadK.z;if(dz>.03){bz+=dz;bn+=1.;}}
 float R=bn>0.?clamp(.0135*bz/bn,uShadK.w*1.2,.16):uShadK.w*1.2,s=0.;for(int i=0;i<10;i++){float r=R*sqrt((float(i)+.5)/10.),t=a+2.39996*float(i);vec2 o=r*vec2(cos(t),sin(t));s+=textureLod(tShadS,vec3(q.xy+o*k,q.z+dot(o,sl)),0.);}return s*.1;}
#else
float soft(vec3 p,vec3 n){return pcf(tShadS,uShadS,p,2.);}
#endif
// the still shadows of the whole bay, in one picture
float sunBay(vec3 p,vec3 n,float baked){vec3 a=p+n*.10+uSun*.05;vec3 q=(uShadB*vec4(a,1.)).xyz;vec2 e=min(q.xy,1.-q.xy);float k=smoothstep(0.,.02,min(e.x,e.y))*step(q.z,1.);return k>0.?mix(baked,pcf(tShadB,uShadB,a,1.8),k):baked;}
float inS(vec3 p){vec3 q=(uShadS*vec4(p,1.)).xyz;vec2 e=min(q.xy,1.-q.xy);return smoothstep(.0,.04,min(e.x,e.y));}
// sun on things that move about in the hall
float sunNear(vec3 p,vec3 n){return soft(p+n*.02,n);}
float sunFast(vec3 p,vec3 n){return pcf(tShadS,uShadS,p+n*.02,3.);}
float sunDyn(vec3 p,vec3 n){return pcf(tShadD,uShadD,p+n*.012,1.6);}
// the light that wells up out of the open clam
// the light of the open clam, and in the festival that of the shining column of pearls over it: a line of light, seen in the picture
vec3 clamLight(vec3 p,vec3 n,float wrap){vec3 d=uClamL.xyz-p;float r2=dot(d,d);vec3 o=${lc(.045, 72, 1)}*uClamL.w*max(0.,(dot(n,d)/sqrt(r2)+wrap)/(1.+wrap))/(r2+1.2);
 if(uFest>.002){vec3 e=vec3(uClamL.x,clamp(p.y,1.,5.2),uClamL.z)-p;float r=length(e)+1e-3;o+=${lc(.045, 72, 1)}*uFest*4.*max(0.,(dot(n,e)/r+wrap)/(1.+wrap))/(1.4+r+.22*r*r);}return o;}
vec3 film(vec3 c,float k,float fs,float co,float ph){float am=k*(.018+.075*smoothstep(.05,.9,1.-co));ph+=fs*(1.-co);float L=pow(max(lum(c),1e-4),.667)*3.*am;return max(c+L*(cos(ph)*vec3(1.9442,-.7477,-.0802)+sin(ph)*vec3(.7927,.0005,-2.1613)),vec3(.002));}
float fres(float nv){float x=1.-nv;float y=x*x;return .04+.96*y*y*x;}
// what a shiny thing sees: in the pavilion the picture taken there, outside the open water above and the lit sand below
vec3 mirrorOf(vec3 p,vec3 R,float lod){float h=inHall(p);vec3 a=vec3(0.);if(h>0.)a=h*envT(R,lod);if(h<1.)a+=(1.-h)*mix(irrAt(p,R)*.32,duskEnv(R),.85*smoothstep(-.10,.25,R.y));return a;}
// the festival: the light that is born in the clam runs along the way of lamps to the palace and to every window
float festAt(vec3 p){return uFest*smoothstep(0.,14.,uFestR-length(p-vec3(0.,0.,-3.2)));}
float lampPart(vec3 L){const vec3 A=${lc(.075, 232, 1)},B=${lc(.10, 66, 1)};return max(0.,(L.r*A.b-L.b*A.r)/(B.r*A.b-B.b*A.r));}
float ggx(float nh,float a){float a2=a*a;float d=nh*nh*(a2-1.)+1.;return a2/(PI*d*d);}
vec3 sunSpec(vec3 n,vec3 V,float ro){vec3 h=normalize(V+uSun);float a=max(.02,ro*ro);return SUNE*sat(dot(n,uSun))*min(ggx(sat(dot(n,h)),a),30.)*fres(sat(dot(V,h)))*.25;}
struct Rx{float age;vec3 hit;};
Rx react(int id){vec4 r=texelFetch(tReact,ivec2(id&127,id>>7),0);return Rx(uTime-r.w,r.xyz);}
float wake(float age){return age<0.?0.:smoothstep(0.,.10,age)*exp(-age*1.35);} // how strongly something still remembers the touch
// a touched thing: a pearly sheen runs over it from where the finger was
vec3 sheen(vec3 c,vec3 p,vec3 n,vec3 V,Rx r,float size){if(r.age>4.5||r.age<0.)return c;float d=length(p-r.hit),R=r.age*(1.2+size*1.1);float ring=exp(-pow((d-R)/(.10+.18*size),2.));float k=exp(-r.age*1.15);float ph=9.*(1.-abs(dot(n,V)))+d*4./(.4+size)-r.age*4.;vec3 t=${ok(.86, .06, 40)}+.10*vec3(cos(ph),cos(ph-2.1),cos(ph+2.1));return c+t*(c*1.1+.10)*(ring*1.1+.40*smoothstep(R,R*.2,d)*smoothstep(0.,.08,r.age))*k;}
`;
export function mat({ vs, fs, uniforms = {}, opts = {}, defines = {} }) {
  return new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: COMMON + vs, fragmentShader: '#define FRAG 1\n' + COMMON + 'out vec4 oC;\n' + fs, uniforms: { ...U, ...uniforms }, toneMapped: false, defines, ...opts });
}
// ------------------------------------------------------------------ patterns that are too fine for the corners of a mesh
const PATTERN = /* glsl */`
uniform vec4 uHint;
// k: rgb multiplier of the colour; returns the depth of joints
float brick(vec2 q,float sc,out float id,out vec2 e){q*=sc;float row=floor(q.y);float x=q.x*.5+.5*mod(abs(row),2.)+.17*h1(row+9.);float col=floor(x);vec2 f=vec2(x-col,q.y-row);id=h2(vec2(col,row)+7.);e=min(f,1.-f)*vec2(2.,1.);return min(e.x,e.y);}
vec3 vor(vec2 p){vec2 i=floor(p),f=p-i;float a=9.,b=9.,id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);float h=h2(i+g);vec2 o=vec2(h,h2(i+g+31.7))*.85+.07;vec2 r=g+o-f;float d=dot(r,r);if(d<a){b=a;a=d;id=h2(i+g+5.1);}else if(d<b)b=d;}return vec3(sqrt(a),sqrt(b),id);}
`;
const WORLD_VS = /* glsl */`
in vec4 _c,_l;in vec2 _uv,_m;out vec3 vW,vN,vC;out vec4 vL;out vec2 vUv;flat out int vId,vMt;out float vPh,vSize;
void main(){int id=int(_m.x+.5),mt=int(_m.y+.5);vec3 p=(modelMatrix*vec4(position,1.)).xyz,n=normal;vec4 th=texelFetch(tThing,ivec2(id&127,id>>7),0),m6=texelFetch(tMat,ivec2(6,mt),0);float kind=floor(th.w/1000.),size=th.w-kind*1000.;vec3 base=th.xyz;float t=uTime;
#ifndef FLOOR
 float hgt=max(0.,p.y-base.y);if(m6.x>.5){float k=min(hgt,6.);float a=.022*k*(1.+.10*k)*m6.x*min(1.,3./size);float ph=dot(base.xz,vec2(.31,.23));p.x+=a*(sin(t*.55+ph+k*.35)+.35*sin(t*1.3+ph*2.+k));p.z+=a*.7*cos(t*.47+ph*1.3+k*.4);}
 if(kind==4.){float ph=base.x*.7+base.z*.3,a=.028*sin(t*.62+ph),b=.020*sin(t*.47+ph*1.7);vec3 q=p-base;q=vec3(q.x-a*q.y,q.y+a*q.x+b*q.z,q.z-b*q.y);p=base+q+vec3(0.,.07*sin(t*.55+ph),0.);} // a boat at its rope
 Rx r=react(id);if(r.age<5.&&r.age>0.){float w=wake(r.age);if(kind==1.){float k=min(hgt,3.)/max(.35,min(size,3.));vec2 d=normalize(p.xz-r.hit.xz+vec2(.01,.02));float s=min(size,3.)*.11*w*k*sin(r.age*6.5);p.xz+=d*s;}
  else if(kind==2.){float s=min(size,.5);float hop=abs(sin(min(r.age,1.35)*PI/.45))*exp(-r.age*1.7);p.y+=s*.55*hop;float a=.5*exp(-r.age*2.2)*sin(r.age*9.);vec3 c=base+vec3(0.,size*.0,0.);vec3 q=p-c;p.xz=c.xz+mat2(cos(a),sin(a),-sin(a),cos(a))*q.xz;}
  else if(kind==4.){float a=.10*w*sin(r.age*3.1);vec3 q=p-base;p=base+vec3(q.x*cos(a)-q.y*sin(a),q.x*sin(a)+q.y*cos(a),q.z);p.y+=.35*w*abs(sin(r.age*2.2));}
  else if(kind==3.){vec3 q=p-base;float a=.30*w*sin(r.age*4.2)*min(1.,.6/max(.3,size)*2.);p=base+vec3(q.x*cos(a)-q.y*sin(a),q.x*sin(a)+q.y*cos(a),q.z);}}
#endif
 vW=p;vN=n;vC=_c.rgb/63.;vC*=vC;vec3 e=_l.rgb/127.;vL=vec4(e*e*16.,_c.a/15.);vPh=_l.a/31.*11.3-2.5;vUv=_uv;vId=id;vMt=mt;vSize=size;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`;
const WORLD_FS = PATTERN + /* glsl */`
in vec3 vW,vN,vC;in vec4 vL;in vec2 vUv;flat in int vId,vMt;in float vPh,vSize;
void main(){if(uPick>.5){oC=vec4(idCol(vId+1),1.);return;}if(uMirror>.5&&vW.y<.03)discard;
 vec4 m0=texelFetch(tMat,ivec2(0,vMt),0),m1=texelFetch(tMat,ivec2(1,vMt),0),m2=texelFetch(tMat,ivec2(2,vMt),0),m3=texelFetch(tMat,ivec2(3,vMt),0),m4=texelFetch(tMat,ivec2(4,vMt),0),m5=texelFetch(tMat,ivec2(5,vMt),0),m6=texelFetch(tMat,ivec2(6,vMt),0); // pattern scale rough metal | coat coatRough film filmScale | glow pane bump contrast | emitted colour | what light and dark of the pattern do to the colour
 vec3 V=normalize(cameraPosition-vW),n=normalize(vN);if(dot(n,V)<0.&&m6.x>.5)n=-n;vec3 ng=n;float dist=length(cameraPosition-vW);vec3 c=vC;float pat=m0.x,ro=m0.z,lead=0.,room=1.;
 if(m2.y>.5){vec2 a=vUv/2048.;vec2 i=floor(a),fr=a-i;vec2 e2=min(fr,1.-fr);vec2 w=fwidth(a);float lp=1.-smoothstep(.10,.42,max(w.x,w.y));float ed=min(e2.x,e2.y);lead=(1.-smoothstep(.030,.062+max(w.x,w.y),ed))*lp;float u=(a.x+a.y)/9.2,y=.42;y=(a.x-a.y)*.18;float qd=h2(i+5.);room=(.62+.75*exp(-(u*u*6.5+(y-.42)*(y-.42)*4.5)))*mix(1.,.80+.40*qd,lp)*(1.-.72*lead);c*=(1.-.6*lead);}
 else if(pat==11.){float id;vec2 e;vec2 q=vUv/512.;float d=brick(q,m0.y,id,e);float w=max(fwidth(q.x)*.5,fwidth(q.y))*m0.y;float k=1.-smoothstep(.05,.45,w);float j=1.-smoothstep(.02,.055+w,d);c*=mix(vec3(1.),mix(m4.rgb,m5.rgb,id)*(1.-.30*j),k);if(k>.02){vec3 a=abs(n);vec3 tx=a.y>.7?vec3(1,0,0):(a.x>a.z?vec3(0,0,1):vec3(1,0,0)),ty=a.y>.7?vec3(0,0,1):vec3(0,1,0);vec2 fq=fract(vec2(q.x*m0.y*.5+.5*mod(abs(floor(q.y*m0.y)),2.)+.17*h1(floor(q.y*m0.y)+9.),q.y*m0.y));float ex=smoothstep(.06,.0,e.x),ey=smoothstep(.06,.0,e.y);vec4 g=n4(vW*5.);n=normalize(n+k*(tx*((fq.x>.5?1.:-1.)*ex*.55+g.x*.10)+ty*((fq.y>.5?1.:-1.)*ey*.55+g.y*.10)));}}
 else if(pat==13.){vec2 q=vUv/512.*m0.y;float w=max(fwidth(q.x),fwidth(q.y));float k=1.-smoothstep(.12,.7,w);if(k>.01){vec3 v=vor(q);float e=smoothstep(.02,.10+w,v.y-v.x);c*=mix(vec3(1.),mix(m4.rgb,m5.rgb,step(.5,v.z))*(1.+.16*(fract(v.z*37.)-.5))*(1.-.26*(1.-e)),k);n=normalize(n+k*.10*vec3(fract(v.z*17.)-.5,fract(v.z*29.)-.5,fract(v.z*41.)-.5));}}
 else if(pat==12.){vec2 u=vUv/4096.*vec2(m0.y,m0.y*.5);float w=max(fwidth(u.x),fwidth(u.y));float k=1.-smoothstep(.12,.6,w);if(k>.01){float r=floor(u.y),x=u.x+.5*mod(abs(r),2.),fx=fract(x)-.5,fy=u.y-r;float d=sqrt(fx*fx*1.1+pow(max(0.,.55-fy)*.9,2.));float e=smoothstep(.60,.44,d),id=h2(vec2(floor(x),r)+3.);c*=mix(vec3(1.),mix(m4.rgb,m5.rgb,sat(.75*id+.21*(1.-fy)))*(.74+.26*e),k);}}
 else if(pat==7.){float x=vUv.x/4096.*m0.y*6.2832;float w=fwidth(x);float v=smoothstep(-.2-w,.2+w,sin(x));c*=mix(vec3(1.),mix(m4.rgb,m5.rgb,v),1.-smoothstep(1.2,3.,w));}
 else{float k=1.-smoothstep(9.,30.,dist);if(k>.01){vec4 g=n4(vW*7.),g2=n4(vW*23.);c*=1.+k*(.10*g.x+.06*g2.y);n=normalize(n+k*m2.z*(g.xyz*.6+g2.xyz*.4)*5.);}}
 float nv=sat(dot(n,V));if(m1.z>0.)c=film(c,m1.z,m1.w,nv,vPh);
 float ns=dot(n,uSun);float vis=0.;float ins=inS(vW);if(ins<1.)vis=sunBay(vW,ng,vL.w);if(ins>0.)vis=mix(vis,(uMirror>.5?pcf(tShadS,uShadS,vW+ng*.03,3.):soft(vW+ng*(.014+.016*(1.-sat(dot(ng,uSun)))),ng)),ins);if(vis>.01&&ins>0.)vis*=sunDyn(vW,ng);
 vec3 sun=vec3(0.);float fl=1.;if(vis>.004){fl=sunFlag(vW,ng);float wr=m6.x>.5?.25:0.;sun=SUNE*max(0.,(ns+wr)/(1.+wr))*vis*fl;if(m6.x>.5)sun+=SUNE*max(0.,-ns)*vis*fl*.25;}
 vec3 E=vL.rgb+clamLight(vW,n,.2);float fz=festAt(vW);if(fz>0.)E+=${lc(.095, 66, 1)}*lampPart(vL.rgb)*fz*mix(.55,1.5,smoothstep(70.,100.,-vW.z));float oc=clamp(lum(vL.rgb)/(lum(irrAt(vW,ng))+.03),.10,1.15);vec3 R=reflect(-V,n);
 vec3 o=c*(1.-m0.w)*(E+sun)/PI;
 if(m0.w>.01){vec3 er=mirrorOf(vW,R,1.5+ro*7.);o+=c*m0.w*(er*oc*1.25+sunSpec(n,V,max(ro,.22))*vis*fl*6.+E*.06);}
 float coat=max(m1.x,.35*(1.-ro));if(coat>.02){float F=fres(nv);vec3 er=mirrorOf(vW,R,m1.y*9.+.6);o=o*(1.-F*coat)+coat*(er*oc*F+sunSpec(n,V,max(.12,m1.y))*vis*fl);}
 Rx r=react(vId);float gl=m2.x;if(gl>0.){float on=1.+1.6*wake(r.age)+fz*(.85+.25*sin(uTime*1.3+float(vId)*1.7))*mix(1.,2.,smoothstep(70.,100.,-vW.z));if(m2.y>.5)o+=m3.rgb*gl*1.12*room*on;else o+=m3.rgb*gl*on*(.97+.03*sin(uTime*1.7+float(vId)));}
 o=sheen(o,vW,n,V,r,vSize);
 oC=vec4(water(o,vW),1.);}`;
export const worldMat = () => mat({ vs: WORLD_VS, fs: WORLD_FS, opts: { side: THREE.DoubleSide } });
// ------------------------------------------------------------------ the floor: polished stone, one colour per piece, light from a picture, a mirror image of the hall
const FLOOR_FS = PATTERN + /* glsl */`
in vec3 vW,vN,vC;in vec4 vL;in vec2 vUv;flat in int vId,vMt;in float vPh,vSize;uniform vec4 uTile[6];uniform vec3 uBase[8],uBase2[8];uniform int uFM[8];
void main(){if(uPick>.5){oC=vec4(idCol(vId+1),1.);return;}
 vec4 m0=texelFetch(tMat,ivec2(0,vMt),0),m1=texelFetch(tMat,ivec2(1,vMt),0),m6=texelFetch(tMat,ivec2(6,vMt),0);vec3 V=normalize(cameraPosition-vW),n=normalize(vN),ng=n;float dist=length(cameraPosition-vW);vec3 c=vC;float idr=h1(float(vId)+3.);
 bool gold=m0.w>.5;if(!gold){vec3 q=vW*.8+vec3(idr*7.3,0.,idr*3.1);vec4 a=n4(q*.7+3.);vec3 w=q+a.xyz*1.1;float nn=n4(w).x*1.5;float px=fwidth(nn);float v=pow(1.-min(1.,abs(nn)),9.)*.8*(1.-smoothstep(.2,1.,px))+.25*sat(.5+n4(w*.4+9.).y);c=mix(uBase[int(m6.y+.5)],uBase2[int(m6.y+.5)],sat(v));c*=1.+.05*(idr-.5)+.04*a.w;if(m1.z>0.){float w=max(fwidth(vW.x),fwidth(vW.z))*14.;float k=1.-smoothstep(.25,1.1,w);vec3 vv=vor(vW.xz*14.);float ph=idr*9.+dot(vW.xz,vec2(.9,.7))+k*(vv.z*4.2+1.2*sin(uTime*.5+vv.z*30.));vec3 pk=film(mix(c,${ok(.86, .035, 350)},.55),.85,6.,sat(dot(n,V)),ph);c=mix(c,pk*(1.+k*.22*(vv.z-.5)),.50);}}
 vec2 uv=vec2((vW.x+7.2)/14.4,(vW.z+12.5)/25.);vec3 fl=texture(tFloorL,uv).rgb;vec3 amb=n.y>.5?fl*fl*16.:vL.rgb;if(vW.y<-.004)amb*=.72;vec2 hd=vW.xz-uHero.xy;amb*=1.-.62*exp(-dot(hd,hd)*1.6)*uHero.w;
 float vis=soft(vW+ng*.010,ng)*sunDyn(vW,ng);float ff=sunFlag(vW,ng);vec3 sun=SUNE*max(0.,dot(n,uSun))*vis*ff;vec3 E=amb+clamLight(vW,n,.1);E+=${lc(.095, 66, 1)}*lampPart(amb)*festAt(vW)*.45;
 vec4 g=n4(vW*3.1),g2=n4(vW*vec3(11.,1.,11.));vec3 nn=normalize(n+vec3(g.x*.0045+g2.x*.002,0.,g.y*.0045+g2.y*.002));float nv=sat(dot(nn,V));vec3 R=reflect(-V,nn);float lod=1.2+m1.y*14.;
 vec3 mir=envT(R,lod*.6),mib=mir;if(uReflK>0.&&vW.y>.0){vec2 s=gl_FragCoord.xy/uRes+nn.xz*vec2(.9,-.9)*1.2;mir=mix(mir,textureLod(tRefl,s,.4+m1.y*10.*sat(dist*.12)).rgb,uReflK);mib=mix(mib,mix(textureLod(tRefl,s,2.2).rgb,textureLod(tRefl,s,3.4).rgb,.4),uReflK);}
 float F0=.04+.96*pow(1.-nv,5.),kd=vW.y<-.004?.35:vW.y<.016?.18:1.,Fc=gold?0.:.8*F0*kd,Fb=gold?0.:F0*(1.-Fc)*kd,F=min(.95,Fc+Fb); // the clear coat and the polished stone under it, as in the path tracer
 vec3 o=gold?c*(mir*1.1+(E+sun)*.10+sunSpec(n,V,.3)*vis*ff*5.):c*(E+sun)/PI*(1.-Fc)*(1.-Fb*.9)+mir*Fc+mib*Fb+sunSpec(nn,V,.14)*vis*ff*.9;
 Rx r=react(vId);o=sheen(o,vW,n,V,r,.6);if(r.age>0.&&r.age<4.)o+=c*${lc(.06, 70, 1.6)}*wake(r.age)*(1.-F);
 if(uFest>0.){float d=length(vW.xz-uClamL.xz);float w=pow(.5+.5*sin(d*1.9-uTime*2.6),5.);o+=(c*1.5+.05)*mix(${lc(.06, 70, .55)},${lc(.050, 20, .55)},.5+.5*sin(d*.6-uTime*.5))*w*uFest*smoothstep(13.,2.,d);}
 if(uHint.w>0.){float d=length(vW.xz-uHint.xy);float w=uHint.z;o+=${lc(.05, 80, .9)}*uHint.w*exp(-pow((d-w)*9.,2.));}
 oC=vec4(water(o,vW),1.);}`;
export const floorMat = (base, base2) => mat({ vs: WORLD_VS, fs: FLOOR_FS, uniforms: { uBase: { value: base }, uBase2: { value: base2 } }, defines: { FLOOR: 1 }, opts: { side: THREE.DoubleSide } });
export const depthMat = (inst) => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: inst || `void main(){gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}`, fragmentShader: 'precision highp float;out vec4 o;void main(){o=vec4(gl_FragCoord.z,0.,0.,1.);}', side: THREE.DoubleSide, uniforms: U });
export const skyMat = () => mat({ vs: `out vec3 vD;void main(){vD=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}`, fs: `in vec3 vD;void main(){if(uPick>.5){oC=vec4(0.);return;}oC=vec4(openWater(normalize(vD)),1.);}`, opts: { side: THREE.DoubleSide, depthWrite: false } /* both sides: the mirror image of the floor turns the winding round */ });

export const shaftMat = () => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: 'out vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: COMMON + /* glsl */`in vec2 vUv;out vec4 oC;uniform sampler2D tDepth;uniform mat4 uIVP;uniform vec3 uEye;uniform float uN,uF,uSeed;
void main(){float z=textureLod(tDepth,vUv,0.).r;vec4 a=uIVP*vec4(vUv*2.-1.,z*2.-1.,1.);vec3 p=a.xyz/a.w,d=p-uEye;float L=length(d);d/=L;if(z>=.9999999)L=300.;float dist=L;L=min(L,300.);float jit=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+uSeed);
 float g=.45,c=dot(d,uSun);float ph=(1.-g*g)/(4.*PI*pow(1.+g*g-2.*g*c,1.5));vec3 s=vec3(0.);const int N=26;float t0=0.;for(int i=0;i<N;i++){float f=(float(i)+1.)/float(N);float t1=L*f*f,t=mix(t0,t1,jit),dt=t1-t0;t0=t1;vec3 q=uEye+d*t;vec2 h=toTop(q);float sh=shaftAt(h);float den=(.010+.55*sh)*smoothstep(-8.,10.,q.y)*mix(.35,1.,smoothstep(4.,45.,-q.z));vec3 k=(uShadS*vec4(q,1.)).xyz;float v=1.;if(all(greaterThan(k,vec3(0.)))&&all(lessThan(k,vec3(1.))))v=textureLod(tShadS,k,0.);s+=exp(-SIG*t)*(den*v*(.94+.45*sh)*dt);}
 oC=vec4(s*SUNE*${ok(.93, .045, 205)}*(.024*ph),dist);}`, uniforms: { ...U, tDepth: { value: null }, uIVP: { value: new THREE.Matrix4() }, uEye: { value: new THREE.Vector3() }, uN: { value: .1 }, uF: { value: 900 }, uSeed: { value: 0 } }, depthTest: false, depthWrite: false, toneMapped: false });
