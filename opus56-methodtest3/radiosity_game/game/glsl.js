// シェーダーの共通部分：現像、空、日の通り道、絹の色、床の映り込み
'use strict';
const G_COL=`
vec3 lin2lab(vec3 c){vec3 l=vec3(dot(c,vec3(.4122214708,.5363325363,.0514459929)),dot(c,vec3(.2119034982,.6806995451,.1073969566)),dot(c,vec3(.0883024619,.2817188376,.6299787005)));l=pow(max(l,vec3(0.)),vec3(1./3.));return vec3(dot(l,vec3(.2104542553,.7936177850,-.0040720468)),dot(l,vec3(1.9779984951,-2.4285922050,.4505937099)),dot(l,vec3(.0259040371,.7827717662,-.8086757660)));}
vec3 lab2lin(vec3 c){vec3 l=vec3(c.x+.3963377774*c.y+.2158037573*c.z,c.x-.1055613458*c.y-.0638541728*c.z,c.x-.0894841775*c.y-1.2914855480*c.z);l=l*l*l;return vec3(dot(l,vec3(4.0767416621,-3.3077115913,.2309699292)),dot(l,vec3(-1.2684380046,2.6097574011,-.3413193965)),dot(l,vec3(-.0041960863,-.7034186147,1.7076147010)));}
vec3 lch(float L,float C,float h){h*=.01745329252;return max(lab2lin(vec3(L,C*cos(h),C*sin(h))),vec3(.0005));}
uniform float uExp;
vec3 curve(vec3 x){const float m=.20,l0=.304,S1=.504,C2=1./(1.-S1);x=max(x,vec3(0.));vec3 w0=1.-smoothstep(vec3(0.),vec3(m),x),w2=step(vec3(m+l0),x),w1=1.-w0-w2;return m*pow(x/m,vec3(1.28))*w0+x*w1+(1.-(1.-S1)*exp(-C2*(x-m-l0)))*w2;}
// 元の作品と同じ現像：S 字、影は暗い青紫へ、明部はわずかに暖かく。純白・純黒・彩度 0 を作らない
vec3 develop(vec3 c){c=max(c,vec3(0.))*uExp;float y=dot(c,vec3(.2126,.7152,.0722));c=curve(c+(y-c)*.045);vec3 o=lin2lab(clamp(c,0.,1.));float L=o.x,sh=clamp((.90-L)/.62,0.,1.);sh*=.75+.25*sh;o.y+=.010*sh;o.z-=.024*sh;float hi=smoothstep(.80,1.,L);o.z+=.007*hi;o.y+=.001*hi;float C=length(o.yz);if(C<.006)o.yz=C<1e-5?vec2(.004,.0045):o.yz*(.006/C);L=clamp(L,0.,1.);L+=.95*L*(1.-L)*(L-.64);L=.085+.900*L;vec3 r=clamp(lab2lin(vec3(L,o.yz)),0.,1.);return mix(r*12.92,1.055*pow(max(r,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,r));}
`;
const G_NOISE=`
float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=0.,w=.5;for(int i=0;i<4;i++){a+=w*vn(p);p=p*2.03+7.1;w*=.5;}return a;}
`;
// 日：静かな物の影（奥行き）、絹の色（透ける色と奥行き）、姫と鳩の影（奥行き）
const G_SUN=`
uniform vec3 uSunD,uSunC;uniform mat4 uSunM,uHerM;uniform sampler2DShadow uStat,uHer;uniform sampler2D uSilk;uniform float uSunK;
float statVis(vec3 p,vec3 n){vec3 s=(uSunM*vec4(p+n*.03,1.)).xyz*.5+.5;s.z-=.0012;float a=0.;const float r=1.6/2048.;a+=texture(uStat,s+vec3(r,.4*r,0.));a+=texture(uStat,s+vec3(-.4*r,r,0.));a+=texture(uStat,s+vec3(-r,-.4*r,0.));a+=texture(uStat,s+vec3(.4*r,-r,0.));return a*.25;}
float herVis(vec3 p,vec3 n){vec3 s=(uHerM*vec4(p+n*.012,1.)).xyz*.5+.5;if(min(min(s.x,s.y),min(1.-s.x,1.-s.y))<0.||s.z>1.)return 1.;s.z-=.0022;float a=0.;const vec2 k[8]=vec2[8](vec2(-.7,-.2),vec2(.3,-.8),vec2(.8,.3),vec2(-.2,.7),vec2(-.35,-.65),vec2(.65,-.25),vec2(.3,.45),vec2(-.6,.4));float r=h13(vec3(gl_FragCoord.xy,3.))*6.28;mat2 R=mat2(cos(r),sin(r),-sin(r),cos(r));for(int i=0;i<8;i++)a+=texture(uHer,vec3(s.xy+R*k[i]*.0042,s.z));return a*.125;}
// 絹を通った日の色。掛かった絹（窓と柱間の面）は離れるほど縁がにじむ。動く絹は奥行きを比べる
uniform sampler2D uSilkM;
vec3 silkT(vec3 p){vec2 q=(uSunM*vec4(p,1.)).xy*.5+.5;float t=min((p.x+4.9)/-uSunD.x,(p.z+4.98)/-uSunD.z);vec3 T=vec3(1.);if(t>.06){float r=min(.0012+t*.00075,.0075),l=clamp(log2(r*1024.)-.4,0.,2.6);T=(textureLod(uSilk,q+vec2(r,.4*r),l).rgb+textureLod(uSilk,q+vec2(-.4*r,r),l).rgb+textureLod(uSilk,q+vec2(-r,-.4*r),l).rgb+textureLod(uSilk,q+vec2(.4*r,-r),l).rgb)*.25;T=mix(vec3(1.),T,smoothstep(.06,.30,t));}
 // 動く絹：四つの点それぞれで奥行きを比べてから、なめらかにつなぐ
 float z=(uSunM*vec4(p,1.)).z*.5+.5;ivec2 n=textureSize(uSilkM,0);vec2 g=q*vec2(n)-.5,f=fract(g);ivec2 i=ivec2(floor(g));vec3 M=vec3(0.);for(int k=0;k<4;k++){ivec2 o=ivec2(k&1,k>>1);vec4 m=texelFetch(uSilkM,clamp(i+o,ivec2(0),n-1),0);vec2 w=mix(1.-f,f,vec2(o));M+=w.x*w.y*mix(vec3(1.),m.rgb,smoothstep(.0007,.0017,z-m.a));}return T*M;}
`;
const G_SKY=`
uniform sampler2D uSky;uniform float uTime;
/* 地平の近くほど細かく持つ */float skyV(float y){return clamp(.5+.5*sign(y)*pow(abs(y),.6),.002,.998);}
vec3 sky(vec3 d,float lod){float a=atan(d.x,d.z)*.15915494;vec2 u=vec2(a+.5,skyV(d.y));vec4 s=textureLod(uSky,u,lod);return s.rgb*s.rgb*4.;}
`;
const G_ENV=`uniform samplerCube uEnv;vec3 env(vec3 r,float rough){vec3 c=textureLod(uEnv,r,rough*5.5).rgb;return c*c*4.;}`;
// 動くものへの光：場の格子（6 方向）を滑らかに引く
const G_AMB=`uniform sampler3D uPrb;uniform float uPrY[8];
vec3 amb(vec3 p,vec3 n){float y=p.y,j=0.;for(int i=0;i<5;i++)if(y>uPrY[i])j=float(i)+clamp((y-uPrY[i])/(uPrY[i+1]-uPrY[i]),0.,1.);vec3 u=vec3((clamp((p.x+4.7)/9.4,0.,1.)*8.+.5)/9.,(j+.5)/6.,clamp((p.z+4.7)/9.4,0.,1.)*8.+.5);vec3 w=n*n;
 #define PB(d) texture(uPrb,vec3(u.xy,(u.z+float(d)*9.)/54.)).rgb
 return PB(n.x>0.?0:1)*w.x+PB(n.y>0.?2:3)*w.y+PB(n.z>0.?4:5)*w.z;}
`;

// 手の中の光・注いだ光・水を通ってゆらめく光。どれも、日なたの石より明るくしない
const G_MAGIC=`
uniform vec4 uHp;uniform vec3 uHc,uWt;uniform int uPn;uniform vec4 uPo[6];uniform vec3 uPc[6];
vec3 handL(vec3 p,vec3 n){vec3 d=uHp.xyz-p;float l=length(d)+1e-4;return uHc*max(dot(n,d/l)*.75+.25,0.)/(1.+l*l*13.);}
float wavy(vec2 p,float t){vec2 q=p+.16*vec2(sin(p.y*3.1+t*1.1),cos(p.x*2.7-t*.9));float a=1.-abs(vn(vec3(q*2.6,t*.55))*2.-1.),b=1.-abs(vn(vec3(q*4.4+3.7,t*.75))*2.-1.);return pow(a,7.)*.75+pow(b,6.)*.45;}
vec3 magic(vec3 p,vec3 n){vec3 c=handL(p,n);for(int i=0;i<6;i++){if(i>=uPn)break;vec3 d=p-uPo[i].xyz;float l=length(d);if(l<uPo[i].w+.4){float r=uPo[i].w,e=l+(vn(p*3.3)-.5)*.34+(vn(p*9.)-.5)*.10;c+=uPc[i]*smoothstep(r+.02,r*.35-.05,e)*(.55+.45*clamp(dot(n,-d/max(l,.05))+.6,0.,1.));}}
 if(uWt.r+uWt.g+uWt.b>.002){vec3 d=vec3(1.875,.75,1.25)-p;float l=length(d);if(l<3.6&&p.y<3.4){vec2 q=abs(n.y)>.6?p.xz:abs(n.x)>abs(n.z)?p.zy:p.xy;c+=uWt*wavy(q*1.7,uTimeW)*smoothstep(3.5,.9,l)*max(dot(n,d/l)*.6+.4,0.);}}return c;}
`.replace('uniform vec4 uHp;','uniform vec4 uHp;uniform float uTimeW;');
// 光の象嵌：色石を嵌めた蔓草。b=染みの色×量。根もとから順に育つ
const G_VINE=`
vec3 vine(vec3 A,vec2 p,vec2 gx,vec2 gy,vec3 b){float m=max(b.r,max(b.g,b.b));vec3 h=b/m;vec4 v=textureGrad(uVine,p*.4,gx,gy);float k=smoothstep(0.,.20,m*1.32-v.a*1.05-.06);vec3 h2=h*h;float y=dot(h2,vec3(.25,.6,.15));
 float K=.55+.45*smoothstep(.25,.95,m);vec3 pt=mix(h,h2,.52)*(.80+.08*y),lf=mix(mix(h,h2,.5)*.80,lch(.84,.035,165.),.55),go=lch(.74,.080,78.);A*=mix(vec3(1.),h,.12*smoothstep(.1,.8,m));
 A=mix(A,lf,v.r*k*.78*K);A=mix(A,pt,v.g*k*.92*K);return mix(A,go,v.b*k*.72*K);}
`;
