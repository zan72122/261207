import{V}from'./color.js';
export const GL={// 共有の uniform。全素材が同じ物を参照する
  uTime:{value:0},uSun:{value:[0,1,0]},uSunC:{value:[1,1,1]},uSH:{value:new Float32Array(27)},uCam:{value:[0,0,0]},uPhoto:{value:0},uSkyD:{value:[0,1,0]},uSkyL:{value:[0,0,0]},
  uSM:{value:null},uSM1:{value:null},uSM2:{value:null},uSMs:{value:null},uSV:{value:null},uSV1:{value:null},uSV2:{value:null},uSVs:{value:null},uSB:{value:[1,1,1,1]},uJit:{value:[0,0]},uSky:{value:null},uDt:{value:0},uWind:{value:[1,0,.3,1]},uSeed:{value:0},uPix:{value:1}};
export const HEAD=`precision highp float;precision highp int;precision highp sampler2DShadow;precision highp samplerCube;
#define PI 3.14159265
uniform float uTime,uPhoto,uDt,uSeed,uPix;uniform vec3 uSun,uSunC,uCam,uSkyD,uSkyL;uniform vec4 uWind;
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);}
float h21(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.1;a*=.5;}return s;}
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
float sat(float x){return clamp(x,0.,1.);}
// 風：進む波と細かな乱れ。草・裾・髪・帆で共有する
vec3 gust(vec2 p,float t){vec2 d=normalize(uWind.xz);float a=dot(p,d);float g=.55+.45*sin(a*.16-t*1.35+1.6*vn(p*.045+t*.07))+.35*(vn(p*.33-d*t*1.7)-.5)+.25*(vn(p*1.1-d*t*3.1)-.5);return vec3(d.x,0.,d.y)*max(g,.04)*uWind.w;}
`;
export const LIGHT=`uniform vec3 uSH[9];uniform sampler2DShadow uSM,uSM1,uSM2,uSMs;uniform mat4 uSV,uSV1,uSV2,uSVs;uniform vec4 uSB;uniform samplerCube uSky;uniform vec2 uJit;
vec3 shE(vec3 n){return max(vec3(0),uSH[0]*.282095+uSH[1]*.488603*n.y+uSH[2]*.488603*n.z+uSH[3]*.488603*n.x+uSH[4]*1.092548*n.x*n.y+uSH[5]*1.092548*n.y*n.z+uSH[6]*.315392*(3.*n.z*n.z-1.)+uSH[7]*1.092548*n.x*n.z+uSH[8]*.546274*(n.x*n.x-n.y*n.y));}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
float pcf(sampler2DShadow m,vec3 c,float r,float rot){float s=0.;if(uPhoto>.5){for(int i=0;i<4;i++){vec2 o=vec2(i&1,i>>1)-.5;s+=texture(m,vec3(c.xy+o*.0004*1.2,c.z));}return s*.25;}
  for(int i=0;i<10;i++){float a=float(i)*2.399963+rot,q=sqrt((float(i)+.5)*.1)*r;s+=texture(m,vec3(c.xy+vec2(cos(a),sin(a))*q,c.z));}return s*.1;}
// 雲の影：丘と谷をゆっくり渡る大きなまだら。姫のいる丘の上は晴れたままにする
float cloudSh(vec3 p){float r=length(p.xz-vec2(8.,-10.));if(r<38.)return 1.;vec2 q=(p.xz-uSun.xz/max(uSun.y,.2)*p.y)/155.+vec2(uTime*.010,uTime*.004);float s=vn(q+3.7)*.62+vn(q*2.3+9.1)*.26+vn(q*5.1)*.12;return 1.-.66*smoothstep(.50,.62,s)*smoothstep(38.,75.,r);}
float sunVis0(vec3 p,vec3 n,vec2 fc);
float sunVis(vec3 p,vec3 n,vec2 fc){return sunVis0(p,n,fc)*cloudSh(p);}
float sunVis0(vec3 p,vec3 n,vec2 fc){float rot=ign(fc)*6.28318;vec4 c=uSV*vec4(p+n*uSB.x,1.);vec3 q=c.xyz*.5+.5;vec3 e=abs(q-.5);
  if(max(max(e.x,e.y),e.z)<.48)return pcf(uSM,q,.0016,rot);
  c=uSV1*vec4(p+n*uSB.y,1.);q=c.xyz*.5+.5;e=abs(q-.5);if(max(max(e.x,e.y),e.z)<.485)return pcf(uSM1,q,.0014,rot);
  c=uSV2*vec4(p+n*uSB.z,1.);q=c.xyz*.5+.5;e=abs(q-.5);if(max(max(e.x,e.y),e.z)<.49)return pcf(uSM2,q,.0010,rot);return 1.;}
float skyVis(vec3 p,vec3 n){vec4 c=uSVs*vec4(p+n*uSB.w,1.);vec3 q=c.xyz*.5+.5;vec3 e=abs(q-.5);if(max(max(e.x,e.y),e.z)>.49)return 1.;float s=0.;for(int i=0;i<4;i++){vec2 o=vec2(i&1,i>>1)-.5;s+=texture(uSMs,vec3(q.xy+o*.0006,q.z));}return s*.25;}
// 空の光。ふだんは球面調和、写真モードでは毎回一方向を影つきで引き、積み重ねて本物の回り込みにする
vec3 amb(vec3 p,vec3 n,vec3 g,float ao){if(uPhoto>.5)return uSkyL*max(dot(n,uSkyD),0.)*skyVis(p,g)+GB(n)*(.35+.65*ao);return shE(n)*ao;}
vec3 fog(vec3 c,vec3 p){vec3 d=p-uCam;float l=length(d);d/=l;float y0=uCam.y,y1=p.y;float hh=26.;float a=exp(-max(y0+8.,0.)/hh),b=exp(-max(y1+8.,0.)/hh);float den=abs(y1-y0)<.5?a:(a-b)*hh/(y1-y0);float o=l*(.00030+.00125*den);float m=max(dot(d,uSun),0.);
  vec3 ex=exp(-o*vec3(.85,1.,1.22));vec3 fc=mix(${V(.80,.055,62)},${V(.72,.060,262)},sat(.62-.6*m+d.y*1.2))*.62+${V(.86,.105,66)}*(.42*pow(m,6.)+.9*pow(m,40.));return c*ex+fc*(1.-ex);}
float ggx(float a,float nh){float a2=a*a,d=nh*nh*(a2-1.)+1.;return a2/(PI*d*d);}
float smithV(float a,float nl,float nv){float k=a*.5;return .25/((nl*(1.-k)+k)*(nv*(1.-k)+k));}
vec3 spec(vec3 n,vec3 v,vec3 l,vec3 f0,float r){vec3 h=normalize(v+l);float nl=max(dot(n,l),0.),nv=max(dot(n,v),1e-3),nh=max(dot(n,h),0.),vh=max(dot(v,h),0.);float a=r*r;return (f0+(1.-f0)*pow(1.-vh,5.))*ggx(a,nh)*smithV(a,nl,nv)*nl;}
vec3 envS(vec3 n,vec3 v,vec3 f0,float r,float ao){float nv=max(dot(n,v),0.);vec3 R=reflect(-v,n);vec3 e=textureLod(uSky,R*vec3(-1,1,1),r*7.).rgb;e=mix(e,uSH[0]*.18,sat(-R.y*3.));vec4 q=r*vec4(-1.,-.0275,-.572,.022)+vec4(1.,.0425,1.04,-.04);float a4=min(q.x*q.x,exp2(-9.28*nv))*q.x+q.y;vec2 ab=vec2(-1.04,1.04)*a4+q.zw;return e*(f0*ab.x+ab.y)*ao;}
`.replace('vec3 amb(','uniform vec3 uGB,uGB2;\nvec3 GB(vec3 n){return mix(uGB,uGB2,n.y*.5+.5);}\nvec3 amb(');
GL.uGB={value:[0,0,0]};GL.uGB2={value:[0,0,0]};
