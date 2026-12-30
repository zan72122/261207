// 全部のシェーダが共有する部分：コマごとの値・空・環境光・光の輪・書き込みの符号化
export const FRAME = `
layout(std140) uniform Frame{
 mat4 uVP;            // 世界→画面
 mat4 uSh0;           // 駅（または乗っている車両）の影
 mat4 uSh1;           // 姫の影
 vec4 uEye;           // 目の位置, 時刻(秒)
 vec4 uRight,uUp,uFwd;// 画面の軸。w = 横の半幅, 縦の半幅, 画素1つの角度
 vec4 uKey;           // 主な光（太陽か月）の向き, 見かけの高さ(度)
 vec4 uKeyE;          // 主な光の強さ, 東寄り0..1
 vec4 uKeyHi;         // 高い峰での主な光, 夜の度合い
 vec4 uSunD;          // 太陽そのものの向き, 空LUTの奥行き座標
 vec4 uMoonD;         // 月の向き, 月の明るさ
 vec4 uAmb[6];        // 6方向の環境光 +x -x +y -y +z -z
 vec4 uDeck;          // 雲海の面の明るさ, もやの濃さ
 vec4 uHazeC;         // 夜のもやの色, 露出
 vec4 uLamp[2];       // 駅の灯 8 つの点き具合
 vec4 uLampP[8];      // 駅の灯の位置
 vec4 uRing[6];       // 広がる光の輪: 中心, 半径
 vec4 uRingC[6];      // 色, 幅
 vec4 uWind;          // 風向き xz, 強さ, 位相
 vec4 uRes;           // 画面の大きさ, その逆数
 vec4 uVal[2];        // 谷の町の灯の波: [中心xz, 半径, ともり具合], [触れた所xz, 半径, 強さ]
 vec4 uMisc;          // 影の一辺, 姫影の一辺, 雲の読み取り有無, 現れ具合
};
`;
export const COMMON = FRAME + `
#define PI 3.14159265
float sat(float x){return clamp(x,0.,1.);} vec3 sat(vec3 x){return clamp(x,0.,1.);}
float hash1(float n){return fract(sin(n)*43758.5453);} float hash2(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float ign(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
// 書き込み: 明るさを 0..1 に畳んでから平方根。8bit でも階調が割れないよう揺らぎを足す
vec4 encC(vec3 c,vec2 px){c=max(c*uHazeC.w,0.);c=sqrt(c/(1.+c));return vec4(c+(ign(px)-.5)/255.,1.);}
// 目が暗さに慣れるほど（露出が開くほど）灯そのものは控えめに。電球が白く飛ばず、灯の色が残る
float eK(float p){return pow(.385/max(uHazeC.w,.385),p);}
// 谷の町: x=その場所の灯のともり具合 y=波がちょうど通っている明るみ
vec2 valLit(vec2 p,float r){float d=length(p-uVal[0].xy)+r*110.,f=uVal[0].z-d;float l=smoothstep(0.,130.,f)*uVal[0].w,g=exp(-pow((f-100.)/120.,2.))*uVal[0].w;float e=length(p-uVal[1].xy)+r*70.-uVal[1].z;return vec2(max(l,uVal[1].w*smoothstep(130.,-60.,e)),g+uVal[1].w*exp(-e*e/9000.)*1.2);}
vec3 decC(vec3 e){e=e*e;return e/max(1.-e,vec3(.004));}
`;
export const SKY = `
uniform sampler3D tSky;uniform sampler2D tCirrus;uniform sampler2D tStars;
vec3 skyLut(vec3 d){float y=clamp(d.y,-.9,1.);float v=sign(y)*sqrt(abs(y))*.5+.5;vec2 s=normalize(uSunD.xz+1e-5),e=normalize(d.xz+1e-5);float a=acos(clamp(dot(s,e),-1.,1.))/PI;return texture(tSky,vec3(a*47./48.+.5/48.,v,uSunD.w)).rgb;}
vec3 nightSky(vec3 d){float h=pow(1.-sat(d.y),3.);vec3 c=mix(vec3(.0030,.0060,.0180),vec3(.0105,.0155,.0330),h);float m=max(dot(d,uMoonD.xyz),0.);c+=vec3(.012,.016,.026)*pow(m,6.)+vec3(.05,.058,.07)*pow(m,60.);return c*uKeyHi.w;}
vec3 skyBase(vec3 d){return skyLut(d)+nightSky(d);}
vec3 skyFull(vec3 d,vec2 px){vec3 c=skyLut(d);float n=uKeyHi.w;float az=atan(d.x,-d.z)/(2.*PI);
 if(n>.01){c+=nightSky(d);vec2 q=vec2(az*2.,asin(clamp(d.y,-1.,1.))/PI*2.);vec3 s=texture(tStars,q*vec2(3.,1.5)).rgb;float tw=.75+.25*sin(uEye.w*2.3+hash2(floor(q*180.))*40.);c+=s*s*n*1.6*tw*smoothstep(-.02,.22,d.y);float m=dot(d,uMoonD.xyz);float r=acos(min(m,1.))/ .034;if(r<1.05){vec2 mu=vec2(dot(d,normalize(cross(uMoonD.xyz,vec3(0,1,0)))),d.y-uMoonD.y)/.034;float cr=.86+.14*sin(mu.x*3.1+1.)*sin(mu.y*2.7+.6)-.12*smoothstep(.35,.1,length(mu-vec2(.25,.2)))-.10*smoothstep(.3,.1,length(mu+vec2(.3,.1)));c=mix(c,vec3(1.25,1.18,1.0)*cr,smoothstep(1.03,.95,r)*uMoonD.w);}}
 float cs=dot(d,uSunD.xyz);if(d.y>.0){float k=texture(tCirrus,vec2(az+uEye.w*.00016,sqrt(max(d.y,0.)))).r;k*=k;float g=.72,hg=(1.-g*g)/(4.*PI*pow(1.+g*g-2.*g*cs,1.5));vec3 S=uKeyHi.rgb*(.62*hg+.03)*1.35+(uAmb[2].rgb*.30);c=mix(c,S,k*.9);}
 float sd=acos(min(cs,1.));c+=uKeyE.rgb*step(-.02,uSunD.y)*(1.-n)*(6.*smoothstep(.0125,.0100,sd)+.10*exp(-sd*22.)+.022*exp(-sd*6.));return c;}
`;
export const LIGHT = `
vec3 ambC(vec3 n){vec3 q=n*n;return q.x*uAmb[n.x>0.?0:1].rgb+q.y*uAmb[n.y>0.?2:3].rgb+q.z*uAmb[n.z>0.?4:5].rgb;}
vec3 ringGlow(vec3 p){vec3 c=vec3(0);for(int i=0;i<6;i++){if(uRing[i].w<=0.)continue;float d=length(p-uRing[i].xyz)-uRing[i].w,w=uRingC[i].w;c+=uRingC[i].rgb*exp(-d*d/(w*w));}return c;}
`;
// 雲までの距離は「覆っている割合」を掛けて蓄えてある（縁をならしても距離が壊れない）
// 雲の手前・奥: 雲は画面全体ぶん先に描いてあり、固体は自分の距離までの雲だけを被る
export const VEIL = `
uniform sampler2D tCloudA,tCloudB;
vec3 veil(vec3 c,float t,vec2 fc){vec2 uv=fc*uRes.zw;vec4 A=texture(tCloudA,uv);float cv=1.-A.a;if(cv<.004)return c;vec2 B=texture(tCloudB,uv).xy/cv;if(t<B.x)return c;float f=(1.-exp(-B.y*(t-B.x)));f=min(f,1.-A.a);return c*(1.-f)+A.rgb*(f/max(1.-A.a,.004));}
vec3 hazeCol(vec3 d){return skyLut(normalize(vec3(d.x,max(d.y*.35,.0)+.035,d.z)))+uHazeC.rgb;}
vec3 aerial(vec3 c,float t,vec3 d){float f=1.-exp(-t*uDeck.w);return mix(c,hazeCol(d),f);}
`;
export const SHADOW = `
uniform sampler2DShadow tSh0,tSh1;
float sh1(sampler2DShadow T,vec3 q,float r,vec2 px){float a=ign(px)*6.283;float ca=cos(a),sa=sin(a);mat2 m=mat2(ca,sa,-sa,ca);float s=0.;s+=texture(T,vec3(q.xy+m*vec2(-.8,.25)*r,q.z));s+=texture(T,vec3(q.xy+m*vec2(.3,.85)*r,q.z));s+=texture(T,vec3(q.xy+m*vec2(.75,-.35)*r,q.z));s+=texture(T,vec3(q.xy+m*vec2(-.2,-.8)*r,q.z));s+=texture(T,vec3(q.xy,q.z));return s*.2;}
float shadowAt(vec3 p,vec3 n,vec2 px){float s=1.;vec3 q=p+n*(.035+.05*(1.-max(dot(n,uKey.xyz),0.)));vec4 a=uSh0*vec4(q,1);vec3 u=a.xyz*.5+.5;vec2 e=abs(a.xy);float m=max(e.x,e.y);if(m<1.&&u.z<1.){s=mix(sh1(tSh0,vec3(u.xy,u.z-.0006),1.6/uMisc.x,px),1.,smoothstep(.9,1.,m));}
 vec4 b=uSh1*vec4(q,1);e=abs(b.xy);if(max(e.x,e.y)<.98){vec3 w=b.xyz*.5+.5;if(w.z<1.)s=min(s,sh1(tSh1,vec3(w.xy,w.z-.0008),1.8/uMisc.y,px));}return s;}
`;
// 雲の場
export const FIELD = `
uniform sampler3D tC0,tC1,tC2,tBil;uniform sampler2D tDyn;uniform vec4 uC0a,uC0b,uC1a,uC1b,uC2a,uC2b; // 原点と大きさの逆数
uniform vec4 uDynR; // 動く地図の範囲
float fld(vec3 p,out float reg){vec3 a=(p-uC0a.xyz)*uC0b.xyz;vec3 e=min(a,1.-a);float k=min(min(e.x,e.z)*12.,e.y*9.);reg=1.-sat(k);if(k>=1.)return texture(tC0,a).r;
 vec3 b=(p-uC1a.xyz)*uC1b.xyz;vec3 g=min(b,1.-b);float d;if(min(g.x,g.z)>0.){float q=min(min(g.x,g.z)*12.,1.);d=(texture(tC1,b).r*255.-150.)*uC1a.w;if(q<1.)d=mix((texture(tC2,(p-uC2a.xyz)*uC2b.xyz).r*255.-150.)*uC2a.w,d,q);}else{d=(texture(tC2,(p-uC2a.xyz)*uC2b.xyz).r*255.-150.)*uC2a.w;}
 if(k>0.)d=mix(d,texture(tC0,a).r,k);return d;}
vec4 dyn(vec3 p){vec2 u=(p.xz-uDynR.xy)*uDynR.zw;if(any(lessThan(u,vec2(0)))||any(greaterThan(u,vec2(1))))return vec4(0);return textureLod(tDyn,u,0.);}
`;
