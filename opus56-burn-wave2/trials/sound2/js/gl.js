/* 描画。WebGL2 だけで自作。流れ：影の地図 → 上から見た高さ（接地の暗がり用）→ 物 → ガラス → 光の粒 → にじみ → 色の仕上げ
 * 窓口は API.md §4。GL.draw の指定は tint・glow・alpha のほか、noShadow（影を落とさない）・noReceive（影を受けない）。
 * 半径 5.5 より大きい形（部屋の壁や床）は、窓の光をふさがないよう自動で影を落とさない。落としたい時は {shadow:true} */
var GL = (() => {
  'use strict';
  let g, cv, W = 1, H = 1, dpr = 1, want = 2, view = null, VP = M4.id(), lost = false, T = null, fmt = null, level = 0, progs = {}, tex = {}, quad, ball, spark, samp;
  let solid = [], clear = [], balls = 0, shady = 0, sparks = 0;
  const meshes = [], MAXB = 512, MAXS = 1024, bData = new Float32Array(MAXB * 8), sData = new Float32Array(MAXS * 9), stats = { draws: 0, tris: 0, objects: 0, shadowDraws: 0, balls: 0, sparks: 0, quality: 0, width: 0, height: 0 };
  // 画質の段。0 がいちばんきれい。px＝1点あたりの画素の上限、sm＝影の地図、tap＝影のぼかしの数、from＝にじみを始める小ささ
  const Q = [
    { px: 1.6, ms: 4, sm: 2048, tap: 16, find: 8, bloom: 5, from: 1, refr: 1, ao: 1 },
    { px: 1.25, ms: 4, sm: 1536, tap: 9, find: 5, bloom: 4, from: 1, refr: 1, ao: 1 },
    { px: 1, ms: 2, sm: 1024, tap: 6, find: 0, bloom: 3, from: 2, refr: 0, ao: 0 }];

  // ---- 時刻ごとの光。朝・夕方・夜の間はなめらかにまぜる
  const KEY = {
    sunD: [[-.52, .76, .46], [-.74, .52, .46], [-.42, .80, .46]], sunC: [[1.10, .98, .76], [1.24, .80, .46], [.15, .22, .48]],
    skyC: [[.25, .29, .35], [.20, .195, .30], [.075, .105, .27]], gndC: [[.25, .20, .15], [.22, .135, .10], [.05, .055, .14]],
    winC: [[4.6, 4.7, 4.6], [5.2, 2.9, 1.25], [1.1, 1.6, 3.3]], wallC: [[.42, .37, .32], [.42, .25, .20], [.07, .085, .20]],
    ceilC: [[.85, .86, .86], [.72, .50, .40], [.13, .17, .38]], floorC: [[.44, .30, .17], [.42, .22, .11], [.10, .08, .13]],
    fillC: [[.08, .08, .08], [.20, .16, .13], [.86, .72, .54]], lampC: [[0, 0, 0], [2.2, 1.2, .45], [3.6, 2.1, .85]],
    bgC: [[.62, .74, .84], [.80, .48, .33], [.018, .028, .085]], grade: [[1.02, 1.0, .985], [1.03, .995, .965], [.97, .99, 1.05]], look: [[.030, .10, .9], [.036, .18, .8], [.055, .30, 0]],
  };
  const light = d => { const o = {}, k = Math.min(1, Math.max(0, d)) + Math.min(1, Math.max(0, d - 1)), i = k < 1 ? 0 : 1, f = k - i; for (const n in KEY) o[n] = KEY[n][i].map((v, j) => v + (KEY[n][i + 1][j] - v) * f); o.sunD = unit(o.sunD); return o; };
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

  // ---- 計算の部品（GLSL）
  const HEAD = '#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DShadow;precision mediump sampler3D;\n'
    // Metal の pow は底が負だと NaN になり、にじみで画面中へ広がる。べき乗は掛け算で書き、向きは長さ0でも壊れない割り方にする
    + 'float sq(float x){return x*x;}float p5(float x){x=clamp(x,0.,1.);return x*x*x*x*x;}vec3 dir(vec3 v){return v/max(length(v),1e-6);}\n';
  const OUT = 'vec4 enc(vec3 c,float a){\n#ifdef LDR\nreturn vec4(sqrt(clamp(c*.25,0.,1.)),a);\n#else\nreturn vec4(min(c,vec3(24)),a);\n#endif\n}vec3 dec(vec3 c){\n#ifdef LDR\nreturn c*c*4.;\n#else\nreturn c;\n#endif\n}\n';
  const VS = HEAD + `
layout(location=0)in vec3 p;layout(location=1)in vec3 n;layout(location=2)in vec3 c;layout(location=3)in vec4 q;
#ifdef BALL
layout(location=4)in vec4 iP;layout(location=5)in vec4 iC;out float vGlow;
#endif
uniform mat4 VP,M;uniform mat3 N;out vec3 vP,vN,vC,vL,vO;out vec4 vQ;
void main(){vL=p;vO=n;vQ=q;
#ifdef BALL
vec4 w=vec4(p*iP.w+iP.xyz,1);vN=n;vC=iC.rgb;vGlow=iC.a;
#else
vec4 w=M*vec4(p,1);vN=N*n;vC=c;
#endif
vP=w.xyz;gl_Position=VP*w;}`;
  // 部屋の明かり：窓の四角・天井・壁・床を、粗さに応じてふちをぼかして返す。絵を持たないので時刻が変わっても作り直しがいらない
  const ROOM = `
uniform vec3 eye,sunD,sunC,skyC,gndC,winC,wallC,ceilC,floorC,fillC,lampC;uniform float day;
float slab(float x,float h,float s){return smoothstep(-h-s,-h+s,x)*(1.-smoothstep(h-s,h+s,x));}
vec2 onto(vec3 P,vec3 d,vec3 C,vec3 n,out float ok){float k=dot(d,n);ok=smoothstep(.02,.12,-k);vec3 h=P+d*(dot(C-P,n)/min(k,-.02))-C;vec3 u=normalize(vec3(-n.z,0,n.x));return vec2(dot(h,u),dot(h,cross(u,n)));}
const vec3 W1=vec3(-7.2,7.4,7.6),N1=vec3(.6283,-.4538,-.6321),W2=vec3(8.6,4.2,1.4),N2=vec3(-.931,-.330,-.153);
vec3 room(vec3 P,vec3 d,float r){float s=.03+r*.75,ok;
vec3 c=mix(wallC,ceilC,smoothstep(.34-s,.5+s,d.y+.30*d.z));c=mix(floorC,c,smoothstep(-.10-s,.02+s*.8,d.y));
float b=.07+r*r*8.,q=1./(1.+b*b*.10);vec2 u=onto(P,d,W1,N1,ok);
float m=slab(u.x,3.1,b)*slab(u.y,2.5,b),bar=max(1.-smoothstep(.10,.16+b,abs(u.x)),1.-smoothstep(.10,.16+b,abs(u.y)));
c+=winC*m*(1.-.85*bar*exp(-b*.9))*ok*q;
u=onto(P,d,W2,N2,ok);c+=winC*.34*slab(u.x,1.1,b)*slab(u.y,3.2,b)*ok*q;
if(lampC.r>.01&&r<.5){float a=atan(d.x,d.z+1e-5)*3.2,f=fract(a)-.5,y=(d.y-.60+.10*cos(f*6.283))*5.5;c+=lampC*exp(-(f*f+y*y)*(60./(1.+r*r*90.)))/(1.+r*7.)*step(0.,d.z);}
vec2 f=vec2(d.x-.05,d.y-.34);c+=fillC*.9*exp(-dot(f,f)*(7./(1.+r*2.)))*smoothstep(0.,.5,d.z);return c;}
vec3 amb(vec3 n){float w=dot(n,vec3(-.55,.42,.72))*.5+.5;return mix(gndC,skyC,smoothstep(-.9,.8,n.y))+winC*.036*w*w;}
`;
  const SHADE = `
uniform sampler2DShadow shT;uniform sampler2D shD,hA,hB;uniform mat4 SM;uniform vec3 lX,lY,lS;uniform float recv,gobo;
float ign(){return fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));}
vec2 spot(int i,float n,float a){float f=float(i),t=f*2.39996+a;return sqrt((f+.5)/n)*vec2(cos(t),sin(t));}
// 影。落とす物が遠いほどふちをぼかす。ずらした先の深さは面の傾きから見積もる（傾いた床が自分の影でよごれないように）
float shadow(vec3 P,vec3 n){vec3 q=(SM*vec4(P+n*.016,1.)).xyz*.5+.5;if(recv<.5||q.x<.01||q.y<.01||q.x>.99||q.y>.99||q.z>1.)return 1.;
vec2 sl=clamp(-vec2(dot(n,lX),dot(n,lY))/max(dot(n,sunD),.28),-2.5,2.5);float a=ign()*6.2832,w=.055,s=0.;vec2 px=1./lS.xy;float zu=1./lS.z,far=0.;
#if FIND>0
float z=0.,k=0.;for(int i=0;i<FIND;i++){vec2 o=spot(i,float(FIND),a)*.24;float d=textureLod(shD,q.xy+o*px,0.).r;if(d<q.z-(dot(o,sl)+.03)*zu){z+=d;k++;}}
// 何も見つからなくても、細い物の影を取りこぼして点々にならないよう少しだけ確かめる
if(k<.5){for(int i=0;i<4;i++){vec2 o=spot(i,4.,0.)*.02;s+=textureLod(shT,vec3(q.xy+o*px,q.z-(dot(o,sl)+.006)*zu),0.);}return mix(s*.25,1.,smoothstep(2.3,3.1,P.y)*.9);}
far=(q.z-z/k)*lS.z;w=clamp(far*.085,.016,.24);
#endif
a*=smoothstep(.02,.10,w);for(int i=0;i<TAP;i++){vec2 o=spot(i,float(TAP),a)*w;s+=textureLod(shT,vec3(q.xy+o*px,q.z-(dot(o,sl)+.006)*zu),0.);}
return mix(s/float(TAP),1.,max(smoothstep(1.4,4.,far)*.75,smoothstep(2.3,3.1,P.y)*.9));}
// 窓わくの影。床に明るい四角がならぶ
float pane(vec3 P,float up){vec2 u=vec2(dot(P,lX)+.1,dot(P,lY)-.55);float m=slab(u.x,4.4,.28)*slab(u.y,3.1,.28)*(1.-(1.-smoothstep(.05,.24,abs(u.x)))*.85)*(1.-(1.-smoothstep(.05,.24,abs(u.y)))*.85);return mix(1.,mix(.52,1.10,m),gobo*(.25+.75*smoothstep(.6,.95,up)));}
float ao(vec3 P,vec3 n){
#ifdef AO
vec2 k=vec2(1./13.,1./12.);float a=texture(hA,(P.xz+n.xz*.16)*k+.5).r*2.,b=texture(hB,(P.xz+n.xz*.42)*k+.5).r*2.;
return 1.-clamp(.62*clamp((a-P.y)*1.5,0.,1.)+.62*clamp((b-P.y)*.85,0.,1.),0.,.84);
#else
return mix(.62,1.,smoothstep(-.1,.5,P.y+n.y*.4));
#endif
}
float ggx(float nh,float a){float d=max(nh*nh*(a*a-1.)+1.,1e-5);return a*a/(d*d*3.1416);}
vec3 glint(vec3 n,vec3 v,vec3 l,float ro,vec3 F0){vec3 h=dir(l+v);float a=max(ro*ro,.004),nl=max(dot(n,l),0.),nv=max(dot(n,v),.05),vh=clamp(dot(v,h),0.,1.);vec3 F=F0+(1.-F0)*p5(1.-vh);return F*min(ggx(clamp(dot(n,h),0.,1.),a),60.)*nl/(4.*max(mix(2.*nl*nv,nl+nv,a)*.5,.03));}
`;
  // 模様。物の座標で決めるので、動いても模様は泳がない。細かすぎて見えない距離では平らな色にもどす（ちらつき防止）
  const PAT = `
uniform sampler3D nz;uniform int grain;
vec4 no(vec3 p){return texture(nz,p*.03125);}
vec2 flat2(vec3 p,vec3 n){vec3 a=abs(n);return a.y>a.x&&a.y>a.z?p.xz:a.x>a.z?p.zy:p.xy;}
float h1(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*4375.5);}
void pattern(int k,vec3 L,vec3 O,inout vec3 c,inout float ro,inout float h,inout float coat){
if(k==1){vec3 q=grain==0?L.yxz:grain==2?L.xzy:L;vec4 w=no(q*vec3(2.2,.55,2.2)+3.);float r=length(q.xz-vec2(.31,-.22)+(w.xy-.5)*.34)*9.+w.z*1.6,f=fract(r),e=fwidth(r);
float ring=smoothstep(0.,.7,f)*(1.-smoothstep(.80,1.,f));ring=mix(ring,.45,smoothstep(.3,.9,e));float fib=no(q*vec3(46.,2.2,46.)).x*.6+no(q*vec3(90.,4.,90.)).y*.4;
c*=mix(vec3(1.07,1.04,1.),vec3(.80,.70,.60),ring*.62)*(.86+.28*fib);h=(fib*.7-ring*.6)*.0022;ro+=.10*(ring-.4);coat=.75;}
else if(k==2){vec2 u=flat2(L,O)*25.;vec2 e=fwidth(u);float fade=1.-smoothstep(.22,.62,max(e.x,e.y)),m=no(L*2.6).x*.6+no(L*9.).y*.4;vec2 f=abs(sin(u*3.1416)),i=floor(u);float over=mod(i.x+i.y,2.),t=over>.5?f.x*(.55+.45*f.y):f.y*(.55+.45*f.x);
c*=(.90+.20*m)*mix(1.,.72+.42*t,fade);h=t*fade*.007;ro=max(ro,.8);}
else if(k==3){float m=no(L*7.).x*.5+no(L*28.).y*.3+no(L*vec3(70.,40.,70.)).z*.2;c*=.93+.13*m;h=m*.0035;}
else if(k==4){float m=no(vec3(length(L.xz)*62.,L.y*62.,atan(L.x,L.z+1e-5)*1.2)).x,t=no(L*3.).y;h=m*.0006;ro=clamp(ro+.14*(m-.5)+.10*(t-.5),.05,1.);c*=.95+.10*m;}
else if(k==5){vec2 u=flat2(L,O);float row=floor(u.x/.78),y=u.y/4.6+h1(vec2(row,3.))*4.,id=h1(vec2(row,floor(y)));vec2 s=vec2(abs(fract(u.x/.78)-.5)*.78,abs(fract(y)-.5)*4.6),e=fwidth(u);
float gap=max(smoothstep(.39-.014-e.x*1.2,.39-.004,s.x),smoothstep(2.3-.014-e.y*1.2,2.3-.004,s.y));vec3 q=vec3(u.x*16.+id*31.,u.y*.9,id*17.);float g1=no(q).x,g2=no(q*vec3(3.4,2.4,1.)).y,wv=no(vec3(u.x*2.4+id*9.,u.y*.34,id*5.)).z;float ring=.5+.5*sin(wv*38.);ring=mix(ring,.5,smoothstep(.02,.10,e.x*4.));
c*=(.86+.24*id)*mix(vec3(1.05,1.03,1.),vec3(.80,.71,.62),(g1*.45+g2*.25+ring*.22))*(1.-.55*gap);h=-gap*.012-g2*.0012;ro+=.12*(g1-.5);coat=.5;}
else if(k==6){float m=no(L*24.).x,b=smoothstep(.46,.72,m);float fade=1.-smoothstep(.25,.8,fwidth(L.x*24.)+fwidth(L.y*24.)+fwidth(L.z*24.));c*=mix(1.,.90+.20*b,fade);h=b*.014*fade;}
}
vec3 bump(vec3 n,float h,vec3 gx,vec3 gy){vec3 a=cross(gy,n),b=cross(n,gx);float d=dot(gx,a);if(abs(d)<1e-12)return n;return dir(abs(d)*n-sign(d)*(dFdx(h)*a+dFdy(h)*b));}
`;
  const FS = HEAD + OUT + ROOM + SHADE + PAT + `
in vec3 vP,vN,vC,vL,vO;in vec4 vQ;uniform vec3 tint;uniform float glow,alpha;
#ifdef BALL
in float vGlow;
#endif
out vec4 o;
void main(){vec3 gx=dFdx(vP),gy=dFdy(vP),v=dir(eye-vP),n=dir(vN),f=cross(gx,gy);if(dot(f,v)<0.)f=-f;if(dot(n,f)<0.)n=-n;
vec3 c=max(vC*tint,0.);float ro=vQ.x,me=vQ.y,h=0.,coat=0.;int k=int(vQ.z+.5);vec3 sn=n;
#ifndef BALL
if(k>0){pattern(k,vL,vO,c,ro,h,coat);n=bump(n,h,gx,gy);}
#endif
ro=clamp(ro,.05,1.);float nv=clamp(dot(n,v),.03,1.),nl=dot(n,sunD);vec3 F0=mix(vec3(.045),c,me),df=c*(1.-me);
float sh=(nl>-.05||k==3)?shadow(vP,sn)*pane(vP,sn.y):0.,oc=ao(vP,sn);
vec3 co=mix(vec3(oc),vec3(1),c*.35*oc);
float d=k==3?max((nl+.35)/1.35,0.):k==2?max((nl+.15)/1.15,0.):max(nl,0.);
vec3 L=amb(n)*co+sunC*d*sh;
// 夜の手もとの明かり。暗い夜でも顔が読めるよう、手前の上からやわらかく当てる
vec3 fl=normalize(vec3(.6,4.6,11.)-vP);float pool=1.-smoothstep(2.6,7.5,length(vP.xz-vec2(0,.4)));vec3 fc=fillC*(.16+.84*pool);L+=fc*max(dot(n,fl)*.8+.2,0.)*mix(1.,oc,.6);
vec3 r=reflect(-v,n);float e5=p5(1.-nv);vec3 F=F0+(max(vec3(1.-ro),F0)-F0)*e5;
float so=mix(1.,oc,.75)*mix(1.,smoothstep(-.35,.15,r.y+vP.y*.4),.35);
vec3 en=room(vP,r,ro);en=mix(en,dot(en,vec3(.3,.5,.2))*vec3(1.26,1.15,.98),.7*me);vec3 s=en*F*so*mix(1.,.55,ro*(1.-me));s+=glint(n,v,sunD,max(ro,.12),F0)*sunC*2.4*sh+glint(n,v,fl,max(ro,.2),F0)*fc*mix(2.,.8,me);
if(coat>0.&&me<.5){vec3 cn=dir(mix(sn,n,.25)),cr=reflect(-v,cn);float cf=(.04+.70*p5(1.-dot(cn,v)))*coat*(1.-smoothstep(.45,.95,vQ.x));s=s*(1.-cf)+room(vP,cr,.10+vQ.x*.22)*cf*so;}
if(k==2)L+=amb(n)*.5*sq(1.-nv);
float gl=glow;
#ifdef BALL
gl+=vGlow;
#endif
vec3 z=df*L+s;z+=c*(vQ.w*2.+gl)*(1.+.35*(1.-nv));o=enc(z*alpha,alpha);}`;
  // ガラスと水。真ん中は奥がそのまま見え、ふちほど奥の絵が曲がって、色がこく明るくなる
  const GS = HEAD + OUT + ROOM + SHADE + `
in vec3 vP,vN,vC,vL,vO;in vec4 vQ;uniform vec3 tint,camX,camY;uniform vec2 res;uniform float glow,alpha,back;uniform sampler2D scn;out vec4 o;
void main(){vec3 v=dir(eye-vP),n=dir(vN),f=cross(dFdx(vP),dFdy(vP));if(dot(f,v)<0.)f=-f;if(dot(n,f)<0.)n=-n;
vec3 c=max(vC*tint,0.);float nv=clamp(dot(n,v),0.,1.),e=1.-nv,ro=clamp(vQ.x,.03,.5);
float dn=clamp(alpha*(.45+1.9*e*e),0.,.96);vec3 pale=mix(vec3(1),c/max(max(c.r,max(c.g,c.b)),.05),.92),T=mix(vec3(1),pale*mix(vec3(1),pale,.3),dn);
float w=mix(.42,.94,smoothstep(.15,.85,e))*(1.-back*.35);
vec3 bg;
#ifdef REFR
vec2 u=gl_FragCoord.xy/res+vec2(dot(n,camX),dot(n,camY))*vec2(res.y/res.x,1.)*(.10*e*e-.035*e)*min(6./length(eye-vP),1.6);bg=dec(texture(scn,clamp(u,.002,.998)).rgb);
#else
bg=amb(n)*pale*.8;w*=.45;
#endif
vec3 A=amb(n)+sunC*.35+fillC*.5;
vec3 z=bg*T*w+c*A*alpha*(.30+.9*e*e)*(.22+.8*(1.-min(c.r,min(c.g,c.b))/max(max(c.r,max(c.g,c.b)),.05)));
vec3 r=reflect(-v,n);float F=.05+.72*e*e*e*e;
vec3 en=room(vP,r,ro),s=en*F+max(en-1.,0.)*.07+glint(n,v,sunD,max(ro,.10),vec3(.05))*sunC*2.4+glint(n,v,normalize(vec3(.6,4.6,11.)-vP),max(ro,.12),vec3(.05))*fillC*2.;
s+=mix(c,vec3(1),.45)*A*e*e*e*.42;
z+=s*mix(1.,.38,back)+c*(vQ.w*2.+glow)*(.4+.8*e);o=enc(z,w);}`;
  const DV = HEAD + `layout(location=0)in vec3 p;
#ifdef BALL
layout(location=4)in vec4 iP;
#endif
uniform mat4 VP,M;out float y;void main(){
#ifdef BALL
vec4 w=vec4(p*iP.w+iP.xyz,1);
#else
vec4 w=M*vec4(p,1);
#endif
y=w.y;
#ifdef TOP
gl_Position=vec4(w.x/6.5,w.z/6.,1.-min(w.y,3.9)*.5,1);
#else
gl_Position=VP*w;
#endif
}`;
  // ガラスは市松に穴をあけて影の地図へ。ぼかすと半分の濃さの影になる
  const DF = HEAD + `in float y;uniform float thin;out vec4 o;void main(){if(thin>.5&&((int(gl_FragCoord.x)+int(gl_FragCoord.y))&1)==0)discard;o=vec4(clamp(y*.5,0.,1.));}`;
  const QV = HEAD + `layout(location=0)in vec2 a;out vec2 u;void main(){u=a*.5+.5;gl_Position=vec4(a,0,1);}`;
  const BLUR = HEAD + `in vec2 u;uniform sampler2D t;uniform vec2 d;out vec4 o;void main(){float s=0.,w=0.;for(int i=-4;i<=4;i++){float f=float(i),k=exp(-f*f*.14);s+=texture(t,u+d*f).r*k;w+=k;}o=vec4(s/w);}`;
  const PLAIN = '\n#ifdef LDR\n#define BS 4.\n#else\n#define BS 1.\n#endif\n';
  const DOWN = HEAD + OUT + PLAIN + `in vec2 u;uniform sampler2D t;uniform vec2 d;uniform float cut;out vec4 o;
vec3 s(vec2 k){vec3 c=texture(t,u+k*d).rgb;if(cut<=0.)return c;c=dec(c);{float m=max(c.r,max(c.g,c.b)),q=clamp(m-cut,0.,8.);c*=q/(q+.9)*1.0/max(m,.01)*min(m,5.)/BS;}return c;}
void main(){vec3 c=s(vec2(0))*.25+(s(vec2(-1,-1))+s(vec2(1,-1))+s(vec2(-1,1))+s(vec2(1,1)))*.125+(s(vec2(-1.6,0))+s(vec2(1.6,0))+s(vec2(0,-1.6))+s(vec2(0,1.6)))*.0625;o=vec4(c,1);}`;
  const UP = HEAD + `in vec2 u;uniform sampler2D t;uniform vec2 d;uniform float k;out vec4 o;void main(){vec3 c=vec3(0);for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++)c+=texture(t,u+vec2(x,y)*d).rgb*(x==0?2.:1.)*(y==0?2.:1.);o=vec4(c/16.*k,1);}`;
  const LAST = HEAD + OUT + PLAIN + `in vec2 u;uniform sampler2D t,b;uniform vec3 grade,look;uniform float bloom;out vec4 o;
void main(){vec3 c=dec(texture(t,u).rgb);if(bloom>0.)c+=texture(b,u).rgb*BS*look.x*bloom*10.;
vec2 q=u-.5;c*=grade*(1.-look.y*dot(q,q)*1.6);float l=dot(c,vec3(.2126,.7152,.0722));c=max(mix(vec3(l),c,1.06),0.);
// いちばん明るい成分だけを丸める。色あいを保ったまま白とびを防ぐ
float m=max(c.r,max(c.g,c.b)),a=.72;if(m>a){float n=1.-(1.-a)*exp(-(m-a)/(1.-a)*.62);c=mix(c*(n/m),vec3(n),(1.-exp(-(m-n)*.32))*.85);}
c=mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c));
float r=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));o=vec4(c+(r-.5)/255.,1);}`;
  const SV = HEAD + `layout(location=0)in vec2 a;layout(location=1)in vec4 S;layout(location=2)in vec4 C;layout(location=3)in float K;uniform mat4 VP;uniform vec2 asp;out vec2 u;out vec4 vC;flat out int k;void main(){vec4 c=VP*vec4(S.xyz,1);c.xy+=a*S.w*asp;u=a;vC=C;k=int(K+.5);gl_Position=c;}`;
  const SF = HEAD + OUT + `in vec2 u;in vec4 vC;flat in int k;out vec4 o;void main(){float r=length(u),e=max(0.,1.-r),f=0.;vec2 a=abs(u);
if(k==1)f=exp(-r*r*26.)*1.3+(exp(-a.x*24.)*sq(max(0.,1.-a.y))+exp(-a.y*24.)*sq(max(0.,1.-a.x)))*.9+e*e*.12;
else if(k==2)f=(exp(-sq((r-.78)*13.))+exp(-sq((r-.72)*4.5))*.22)*smoothstep(1.,.9,r)*1.0;
else if(k==3)f=exp(-r*r*9.)*e;
else f=exp(-r*r*5.)*smoothstep(1.,.55,r);
if(f<.002)discard;vec3 c=vC.rgb*vC.a*f;c+=vec3(dot(c,vec3(.33)))*f*f*.35;\n#ifdef LDR\no=vec4(c*.45,0);\n#else\no=vec4(c*1.35,0);\n#endif\n}`.replace('smoothstep(1.,.9,r)', '(1.-smoothstep(.9,1.,r))').replace('smoothstep(1.,.55,r)', '(1.-smoothstep(.55,1.,r))');

  // ---- 道具
  const SRC = { main: [VS, FS], glass: [VS, GS], depth: [DV, DF], blur: [QV, BLUR], down: [QV, DOWN], up: [QV, UP], last: [QV, LAST], spark: [SV, SF] };
  const UNIT = { shT: 0, shD: 1, hA: 2, hB: 3, nz: 4, scn: 5, t: 6, b: 7 };
  const prog = (name, defs = '') => {
    const key = name + defs + (fmt.ldr ? '|L' : ''); if (progs[key]) return progs[key];
    const p = g.createProgram(), D = (defs + (fmt.ldr ? ' LDR' : '')).trim().split(/\s+/).filter(Boolean).map(d => `#define ${d.replace('=', ' ')}\n`).join('');
    SRC[name].forEach((s, i) => { const x = g.createShader(i ? g.FRAGMENT_SHADER : g.VERTEX_SHADER); g.shaderSource(x, s.replace('#version 300 es\n', '#version 300 es\n' + D)); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS) && !g.isContextLost()) throw Error(key + (i ? ' 色 ' : ' 形 ') + g.getShaderInfoLog(x)); g.attachShader(p, x); });
    g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS) && !g.isContextLost()) throw Error(key + ' ' + g.getProgramInfoLog(p));
    const o = { p, u: {}, frame: -1 }; g.useProgram(p); for (let i = 0, n = g.getProgramParameter(p, g.ACTIVE_UNIFORMS) || 0; i < n; i++) { const a = g.getActiveUniform(p, i), l = g.getUniformLocation(p, a.name); o.u[a.name] = [l, a.type]; if (a.name in UNIT) g.uniform1i(l, UNIT[a.name]); }
    return progs[key] = o;
  };
  const put = (o, vals) => { for (const k in vals) { const u = o.u[k]; if (!u) continue; const v = vals[k], [l, t] = u; if (t === g.FLOAT) g.uniform1f(l, v); else if (t === g.FLOAT_VEC3) g.uniform3f(l, v[0], v[1], v[2]); else if (t === g.FLOAT_VEC2) g.uniform2f(l, v[0], v[1]); else if (t === g.FLOAT_MAT4) g.uniformMatrix4fv(l, false, v); else if (t === g.FLOAT_MAT3) g.uniformMatrix3fv(l, false, v); else if (t === g.INT) g.uniform1i(l, v); } };
  const bind = (unit, t, target = g.TEXTURE_2D) => { g.activeTexture(g.TEXTURE0 + unit); g.bindTexture(target, t); };
  const makeTex = (w, h, i, f, t, filter) => { const x = g.createTexture(); bind(7, x); g.texImage2D(g.TEXTURE_2D, 0, i, w, h, 0, f, t, null); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, filter], [g.TEXTURE_MAG_FILTER, filter], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); return x; };
  const target = (w, h, f = fmt, depth) => { const t = makeTex(w, h, f.i, f.f, f.t, g.LINEAR), fb = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, fb); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, t, 0); let rb = null; if (depth) { rb = g.createRenderbuffer(); g.bindRenderbuffer(g.RENDERBUFFER, rb); g.renderbufferStorage(g.RENDERBUFFER, g.DEPTH_COMPONENT16, w, h); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, rb); } return { t, fb, w, h, rb }; };
  const drop = o => { if (!o) return; o.t && g.deleteTexture(o.t); o.fb && g.deleteFramebuffer(o.fb); (o.rbs || [o.rb]).forEach(r => r && g.deleteRenderbuffer(r)); };
  const full = () => { g.bindVertexArray(quad); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); stats.draws++; stats.tris += 2; };
  const into = o => { g.bindFramebuffer(g.FRAMEBUFFER, o ? o.fb : null); g.viewport(0, 0, o ? o.w : cv.width, o ? o.h : cv.height); };

  const pickFormat = () => {
    const F = [], f1 = g.getExtension('EXT_color_buffer_float'), f2 = g.getExtension('EXT_color_buffer_half_float');
    if (f1) F.push({ i: g.R11F_G11F_B10F, f: g.RGB, t: g.HALF_FLOAT }); if (f1 || f2) F.push({ i: g.RGBA16F, f: g.RGBA, t: g.HALF_FLOAT }); F.push({ i: g.RGBA8, f: g.RGBA, t: g.UNSIGNED_BYTE, ldr: true });
    // 使えるはずの形式でも機械によっては断られるので、実際に作って確かめる
    for (const f of F) { const o = target(4, 4, f), ok = g.checkFramebufferStatus(g.FRAMEBUFFER) === g.FRAMEBUFFER_COMPLETE; const n = g.getInternalformatParameter(g.RENDERBUFFER, f.i, g.SAMPLES); drop(o); if (ok) { f.ms = n && n.length ? n[0] : 0; return f; } }
    return F[F.length - 1];
  };
  const noise = () => {
    const n = 32, d = new Uint8Array(n * n * n * 4); let s = 90210; const rnd = () => (s = Math.imul(s ^ s >>> 15, 2246822519) + 40503 | 0, (s ^ s >>> 13) >>> 0) / 4294967296;
    for (let i = 0; i < d.length; i++) d[i] = 255 * rnd(); const t = g.createTexture(); bind(UNIT.nz, t, g.TEXTURE_3D); g.texImage3D(g.TEXTURE_3D, 0, g.RGBA8, n, n, n, 0, g.RGBA, g.UNSIGNED_BYTE, d); g.generateMipmap(g.TEXTURE_3D); g.texParameteri(g.TEXTURE_3D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); return t;
  };
  const upload = me => {
    const b = me.b, n = b.pos.length / 3, va = me.va = g.createVertexArray(); g.bindVertexArray(va);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, b.pos, g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 3, g.FLOAT, false, 0, 0);
    // 影の時は位置だけ読めばよいので、位置とそれ以外を分けておく
    const f = new Float32Array(n * 10); for (let i = 0; i < n; i++) { for (let k = 0; k < 3; k++) { f[i * 10 + k] = b.nrm[i * 3 + k]; f[i * 10 + 3 + k] = b.col[i * 3 + k]; } for (let k = 0; k < 4; k++) f[i * 10 + 6 + k] = b.mat[i * 4 + k]; }
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, f, g.STATIC_DRAW);[[1, 3, 0], [2, 3, 12], [3, 4, 24]].forEach(([l, c, o]) => { g.enableVertexAttribArray(l); g.vertexAttribPointer(l, c, g.FLOAT, false, 40, o); });
    const small = n < 65535; me.type = small ? g.UNSIGNED_SHORT : g.UNSIGNED_INT; g.bindBuffer(g.ELEMENT_ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ELEMENT_ARRAY_BUFFER, small ? new Uint16Array(b.idx) : b.idx, g.STATIC_DRAW); g.bindVertexArray(null);
  };
  const setup = () => {
    progs = {}; tex = {}; T = null; fmt = pickFormat(); g.disable(g.DITHER);
    quad = g.createVertexArray(); g.bindVertexArray(quad); const qb = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, qb); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
    meshes.forEach(upload); tex.nz = noise();
    const inst = (data, list) => { const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, data.byteLength, g.DYNAMIC_DRAW); const st = list.reduce((a, l) => a + l[1], 0) * 4; let o = 0; for (const [l, n] of list) { g.enableVertexAttribArray(l); g.vertexAttribPointer(l, n, g.FLOAT, false, st, o); g.vertexAttribDivisor(l, 1); o += n * 4; } return b; };
    g.bindVertexArray(ball.me.va); ball.buf = inst(bData, [[4, 4], [5, 4]]);
    spark = { va: g.createVertexArray() }; g.bindVertexArray(spark.va); g.bindBuffer(g.ARRAY_BUFFER, qb); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); spark.buf = inst(sData, [[1, 4], [2, 4], [3, 1]]); g.bindVertexArray(null);
    // 同じ影の地図を、比べる読み方と、深さをそのまま読む読み方の2通りで使う
    samp = [0, 1].map(i => { const s = g.createSampler(), f = i ? g.NEAREST : g.LINEAR; for (const [k, v] of [[g.TEXTURE_MIN_FILTER, f], [g.TEXTURE_MAG_FILTER, f], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.samplerParameteri(s, k, v); if (!i) { g.samplerParameteri(s, g.TEXTURE_COMPARE_MODE, g.COMPARE_REF_TO_TEXTURE); g.samplerParameteri(s, g.TEXTURE_COMPARE_FUNC, g.LEQUAL); } return s; });
  };
  const allot = () => {
    if (T) { drop(T.ms); drop(T.col); drop(T.sh); drop(T.top); drop(T.a); drop(T.a2); drop(T.b); drop(T.b2); T.bl.forEach(drop); }
    const q = Q[level], w = cv.width, h = cv.height, n = Math.min(q.ms, fmt.ms); T = { bl: [], level, w, h };
    const rb = (f) => { const r = g.createRenderbuffer(); g.bindRenderbuffer(g.RENDERBUFFER, r); n > 1 ? g.renderbufferStorageMultisample(g.RENDERBUFFER, n, f, w, h) : g.renderbufferStorage(g.RENDERBUFFER, f, w, h); return r; };
    const c = rb(fmt.i), z = rb(g.DEPTH_COMPONENT24), fb = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, fb); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.RENDERBUFFER, c); g.framebufferRenderbuffer(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.RENDERBUFFER, z); T.ms = { fb, w, h, rbs: [c, z] };
    if (!fmt.ldr && g.checkFramebufferStatus(g.FRAMEBUFFER) !== g.FRAMEBUFFER_COMPLETE && !g.isContextLost()) { fmt = { i: g.RGBA8, f: g.RGBA, t: g.UNSIGNED_BYTE, ldr: true, ms: 4 }; drop(T.ms); T = null; return allot(); }
    T.col = target(w, h);
    const sm = makeTex(q.sm, q.sm, g.DEPTH_COMPONENT24, g.DEPTH_COMPONENT, g.UNSIGNED_INT, g.NEAREST), sf = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, sf); g.framebufferTexture2D(g.FRAMEBUFFER, g.DEPTH_ATTACHMENT, g.TEXTURE_2D, sm, 0); g.drawBuffers([g.NONE]); g.readBuffer(g.NONE); T.sh = { t: sm, fb: sf, w: q.sm, h: q.sm };
    if (q.ao) { const r8 = { i: g.R8, f: g.RED, t: g.UNSIGNED_BYTE }; T.top = target(256, 256, r8, true); T.a = target(256, 256, r8); T.a2 = target(256, 256, r8); T.b = target(128, 128, r8); T.b2 = target(128, 128, r8); }
    for (let i = 0; i < q.bloom; i++) { const x = Math.max(2, w >> i + q.from), y = Math.max(2, h >> i + q.from); T.bl.push(target(x, y)); }
    g.bindFramebuffer(g.FRAMEBUFFER, null);
  };
  // 見えない物は送らない。形を包む球で、画面の外かどうかを見る
  const outside = (m, r, P) => { for (let i = 0; i < 6; i++) { const s = i & 1 ? -1 : 1, k = i >> 1, a = P[3] + s * P[k], b = P[7] + s * P[4 + k], c = P[11] + s * P[8 + k], d = P[15] + s * P[12 + k]; if (a * m[0] + b * m[1] + c * m[2] + d < -r * Math.hypot(a, b, c)) return true; } return false; };
  const geo = me => { g.bindVertexArray(me.va); g.drawElements(g.TRIANGLES, me.n, me.type, 0); stats.draws++; stats.tris += me.n / 3; };

  // 描いている途中で文脈が失われると、札が空になって例外が出る。その時だけ黙って次の復帰を待つ
  const guard = f => { try { f(); return !g.isContextLost(); } catch (e) { if (!g.isContextLost()) throw e; lost = true; return false; } };

  function paint() {
    if (lost || g.isContextLost() || !view) return; if (!T || T.level !== level || T.w !== cv.width || T.h !== cv.height) allot();
    const q = Q[level], E = light(view.day); stats.draws = stats.tris = stats.shadowDraws = 0; stats.balls = balls; stats.sparks = sparks; stats.objects = solid.length + clear.length; stats.width = cv.width; stats.height = cv.height;
    if (balls) { g.bindBuffer(g.ARRAY_BUFFER, ball.buf); g.bufferSubData(g.ARRAY_BUFFER, 0, bData, 0, balls * 8); } if (sparks) { g.bindBuffer(g.ARRAY_BUFFER, spark.buf); g.bufferSubData(g.ARRAY_BUFFER, 0, sData, 0, sparks * 9); }

    // 影の地図：遊ぶ場所の箱がちょうど入るように、太陽の向きから見る
    const D = E.sunD, X = unit(cross([0, 1, 0], D)), Y = cross(D, X), c0 = [0, 1.2, -.2]; let wx = 0, wy = 0, wz = 0;
    for (let i = 0; i < 8; i++) { const p = [i & 1 ? 6.2 : -6.2, i & 2 ? 3.6 : -1.2, i & 4 ? 4.9 : -4.7]; wx = Math.max(wx, Math.abs(dot(p, X))); wy = Math.max(wy, Math.abs(dot(p, Y))); wz = Math.max(wz, Math.abs(dot(p, D))); }
    const far = wz * 2 + 4, SM = M4.mul(M4.ortho(wx * 2, wy * 2, 1, 1 + far), M4.look(c0.map((v, i) => v + D[i] * (wz + 4)), c0));
    const cast = solid.concat(clear).filter(i => i.cast && !(i.o.alpha < .5 && !i.me.glass));
    into(T.sh); g.enable(g.DEPTH_TEST); g.depthMask(true); g.depthFunc(g.LESS); g.disable(g.BLEND); g.disable(g.CULL_FACE); g.clear(g.DEPTH_BUFFER_BIT); g.enable(g.POLYGON_OFFSET_FILL); g.polygonOffset(1.5, 3);
    let p = prog('depth'); g.useProgram(p.p); put(p, { VP: SM }); const d0 = stats.draws;
    for (const i of cast) if (i.r > .06 && !outside(i.c, i.r, SM)) { g.uniformMatrix4fv(p.u.M[0], false, i.m); g.uniform1f(p.u.thin[0], i.me.glass ? 1 : 0); geo(i.me); }
    if (shady) { p = prog('depth', 'BALL'); g.useProgram(p.p); put(p, { VP: SM, thin: 0 }); g.bindVertexArray(ball.me.va); g.drawElementsInstanced(g.TRIANGLES, ball.me.n, ball.me.type, 0, shady); stats.draws++; stats.tris += ball.me.n / 3 * shady; }
    g.disable(g.POLYGON_OFFSET_FILL);
    // 接地の暗がり：真上から高さを写し、ぼかす。床の点より高い物が近いほど暗くなる
    if (q.ao) {
      into(T.top); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT); p = prog('depth', 'TOP'); g.useProgram(p.p); g.uniform1f(p.u.thin[0], 0);
      for (const i of cast) if (i.r > .3 && i.c[1] - i.r < 3) { g.uniformMatrix4fv(p.u.M[0], false, i.m); geo(i.me); }
      g.disable(g.DEPTH_TEST); p = prog('blur'); g.useProgram(p.p); const bl = (s, d, x, y) => { into(d); bind(6, s.t); g.uniform2f(p.u.d[0], x, y); full(); };
      bl(T.top, T.a2, .9 / 256, 0); bl(T.a2, T.a, 0, .9 / 256); bl(T.a, T.b2, 1.5 / 128, 0); bl(T.b2, T.b, 0, 1.5 / 128); bind(2, T.a.t); bind(3, T.b.t);
    }
    stats.shadowDraws = stats.draws - d0;

    // 物
    const V = M4.look(view.eye, view.at), F = { ...E, VP, SM, eye: view.eye, day: view.day, lX: X, lY: Y, lS: [wx * 2, wy * 2, far], gobo: E.look[2], camX: [V[0], V[4], V[8]], camY: [V[1], V[5], V[9]], res: [cv.width, cv.height], alpha: 1, tint: [1, 1, 1], glow: 0, recv: 1 };
    bind(0, T.sh.t); g.bindSampler(0, samp[0]); bind(1, T.sh.t); g.bindSampler(1, samp[1]); bind(4, tex.nz, g.TEXTURE_3D);
    const defs = `TAP=${q.tap} FIND=${q.find}` + (q.ao ? ' AO' : '');
    const one = (p, i) => {
      const m = i.m, o = i.o, u = p.u, t = o.tint, a = [m[0], m[1], m[2]], b = [m[4], m[5], m[6]], c = [m[8], m[9], m[10]], x = cross(b, c), k = (dot(a, x) < 0 ? -1 : 1) / (Math.hypot(...x) || 1);
      g.uniformMatrix4fv(u.M[0], false, m); g.uniformMatrix3fv(u.N[0], false, x.concat(cross(c, a), cross(a, b)).map(v => v * k)); // 逆行列を使わないので、つぶれた物でも壊れない
      t ? g.uniform3f(u.tint[0], t[0], t[1], t[2]) : g.uniform3f(u.tint[0], 1, 1, 1); g.uniform1f(u.glow[0], o.glow || 0); g.uniform1f(u.alpha[0], o.alpha ?? (i.me.glass ? .28 : 1)); if (u.recv) g.uniform1f(u.recv[0], o.noReceive ? 0 : 1); if (u.grain) g.uniform1i(u.grain[0], i.me.grain); geo(i.me);
    };
    into(T.ms); g.enable(g.DEPTH_TEST); const bg = fmt.ldr ? E.bgC.map(v => Math.sqrt(v / 4)) : E.bgC; g.clearColor(bg[0], bg[1], bg[2], 1); g.clear(g.COLOR_BUFFER_BIT | g.DEPTH_BUFFER_BIT);
    const mp = prog('main', defs); g.useProgram(mp.p); put(mp, F); for (const i of solid) if (!outside(i.c, i.r, VP)) one(mp, i);
    if (balls) { p = prog('main', defs + ' BALL'); g.useProgram(p.p); put(p, F); g.bindVertexArray(ball.me.va); g.drawElementsInstanced(g.TRIANGLES, ball.me.n, ball.me.type, 0, balls); stats.draws++; stats.tris += ball.me.n / 3 * balls; }
    const resolve = keep => { g.bindFramebuffer(g.READ_FRAMEBUFFER, T.ms.fb); g.bindFramebuffer(g.DRAW_FRAMEBUFFER, T.col.fb); g.blitFramebuffer(0, 0, T.w, T.h, 0, 0, T.w, T.h, g.COLOR_BUFFER_BIT, g.NEAREST); if (!keep) g.invalidateFramebuffer(g.READ_FRAMEBUFFER, [g.COLOR_ATTACHMENT0, g.DEPTH_ATTACHMENT]); };

    // すける物：遠い順。裏側 → 表側の2回で厚みを出す
    const cl = clear.filter(i => !outside(i.c, i.r, VP)); g.enable(g.BLEND); g.depthMask(false);
    if (cl.length) {
      for (const i of cl) i.z = Math.hypot(i.c[0] - view.eye[0], i.c[1] - view.eye[1], i.c[2] - view.eye[2]) - i.r * .5; cl.sort((a, b) => b.z - a.z);
      const gl = cl.some(i => i.me.glass); if (gl && q.refr) { resolve(true); into(T.ms); } bind(5, T.col.t); const gp = gl && prog('glass', defs + (q.refr ? ' REFR' : '')); if (gp) { g.useProgram(gp.p); put(gp, F); } g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
      for (const i of cl) {
        if (!i.me.glass) { g.useProgram(mp.p); one(mp, i); continue; }
        const m = i.m, neg = dot(cross([m[0], m[1], m[2]], [m[4], m[5], m[6]]), [m[8], m[9], m[10]]) < 0; g.useProgram(gp.p); g.enable(g.CULL_FACE);
        for (const b of [1, 0]) { g.cullFace((b === 1) !== (neg !== i.me.flip) ? g.FRONT : g.BACK); g.uniform1f(gp.u.back[0], b); one(gp, i); } g.disable(g.CULL_FACE);
      }
    }
    if (sparks) { p = prog('spark'); g.useProgram(p.p); const t = 1 / Math.tan(view.fov / 2); put(p, { VP, asp: [t * H / W, t] }); g.blendFunc(g.ONE, g.ONE); g.bindVertexArray(spark.va); g.drawArraysInstanced(g.TRIANGLE_STRIP, 0, 4, sparks); stats.draws++; stats.tris += sparks * 2; }
    g.disable(g.BLEND); g.disable(g.DEPTH_TEST); g.depthMask(true); resolve(false);

    // にじみ：小さくしながら明るい所を集め、大きくしながら重ねる
    const B = T.bl; if (B.length) {
      p = prog('down'); g.useProgram(p.p); let s = T.col; B.forEach((d, i) => { into(d); bind(6, s.t); put(p, { d: [1 / s.w, 1 / s.h], cut: i ? 0 : 1.05 }); full(); s = d; });
      p = prog('up'); g.useProgram(p.p); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE); for (let i = B.length - 1; i > 0; i--) { into(B[i - 1]); bind(6, B[i].t); put(p, { d: [1 / B[i].w, 1 / B[i].h], k: .85 }); full(); } g.disable(g.BLEND); bind(7, B[0].t);
    }
    into(null); p = prog('last'); g.useProgram(p.p); bind(6, T.col.t); put(p, { grade: E.grade, look: E.look, bloom: B.length ? 1 : 0 }); full(); g.bindVertexArray(null); g.bindSampler(0, null); g.bindSampler(1, null);
  }

  const A = {
    init(canvas) {
      cv = canvas; g = cv.getContext('webgl2', { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance' }); if (!g) throw Error('WebGL2 が使えません');
      cv.addEventListener('webglcontextlost', e => { e.preventDefault(); lost = true; }); cv.addEventListener('webglcontextrestored', () => { if (guard(setup)) lost = false; });
      ball = { me: A.mesh(Mesh().mat({ color: '#ffffff', rough: .16 }).sphere(1, 16).build()) }; guard(setup); A.resize();
    },
    resize(d = Math.min(2, window.devicePixelRatio || 1)) { want = d; dpr = Math.min(d, Q[level].px); W = cv.clientWidth || 1; H = cv.clientHeight || 1; const w = Math.max(2, Math.round(W * dpr)), h = Math.max(2, Math.round(H * dpr)); if (cv.width !== w) cv.width = w; if (cv.height !== h) cv.height = h; },
    /** 0 いちばんきれい・1 中くらい・2 いちばん軽い。引数なしなら今の段を返すだけ */
    quality(n) { if (n !== undefined) { level = Math.max(0, Math.min(2, n | 0)); stats.quality = level; if (cv) A.resize(want); } return level; },
    mesh(b, o = {}) {
      const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < b.pos.length; i++) { const k = i % 3, v = b.pos[i]; if (v < lo[k]) lo[k] = v; if (v > hi[k]) hi[k] = v; }
      const s = hi.map((v, i) => v - lo[i]), c = hi.map((v, i) => (v + lo[i]) / 2); let r = 0; for (let i = 0; i < b.pos.length; i += 3) r = Math.max(r, Math.hypot(b.pos[i] - c[0], b.pos[i + 1] - c[1], b.pos[i + 2] - c[2]));
      // 木目は長い方へ流す。ほぼ同じ長さなら、ろくろで挽いた物とみて縦にする
      const me = { b, n: b.idx.length, glass: !!o.glass, c, r, grain: s[0] > s[1] * 1.25 && s[0] >= s[2] ? 0 : s[2] > s[1] * 1.25 ? 2 : 1, flip: false };
      if (me.glass) { let k = 0; for (let i = 0; i < b.idx.length; i += 3) { const p = [0, 1, 2].map(j => b.idx[i + j] * 3), v = p.map(q => [b.pos[q], b.pos[q + 1], b.pos[q + 2]]), n = cross(v[1].map((x, j) => x - v[0][j]), v[2].map((x, j) => x - v[0][j])); k += Math.sign(dot(n, [b.nrm[p[0]], b.nrm[p[0] + 1], b.nrm[p[0] + 2]])); } me.flip = k < 0; }
      meshes.push(me); if (fmt && !lost) upload(me); return me;
    },
    begin(v) { view = { day: 0, time: 0, fov: .6, ...v }; VP = M4.mul(M4.persp(view.fov, W / H, .3, 80), M4.look(view.eye, view.at)); solid = []; clear = []; balls = shady = sparks = 0; },
    draw(mesh, m, o = {}) {
      const k = Math.sqrt(Math.max(m[0] * m[0] + m[1] * m[1] + m[2] * m[2], m[4] * m[4] + m[5] * m[5] + m[6] * m[6], m[8] * m[8] + m[9] * m[9] + m[10] * m[10])), r = mesh.r * k; if (!(r > 1e-5)) return;
      const c = M4.apply(m, mesh.c), it = { me: mesh, m, o, c, r, cast: !o.noShadow && (r < 5.5 || !!o.shadow), z: 0 }; (mesh.glass || (o.alpha !== undefined && o.alpha < .995) ? clear : solid).push(it);
    },
    /** 光る玉（glow .5 以上）・ごく小さい玉（r .06 以下）・noShadow の玉は影を落とさない。落とす玉を前に詰めて、影の時はそこまでだけ描く */
    ball(b) {
      if (balls >= MAXB) return; const c = b.c, cast = !(b.noShadow || b.glow >= .5 || b.r <= .06); let i = balls++ * 8;
      if (cast) { const j = shady++ * 8; if (j < i) { bData.copyWithin(i, j, j + 8); i = j; } }
      bData[i] = b.x; bData[i + 1] = b.y; bData[i + 2] = b.z; bData[i + 3] = b.r; bData[i + 4] = c[0]; bData[i + 5] = c[1]; bData[i + 6] = c[2]; bData[i + 7] = b.glow || 0;
    },
    spark(s) { if (sparks >= MAXS) return; const i = sparks++ * 9, c = s.c; sData[i] = s.x; sData[i + 1] = s.y; sData[i + 2] = s.z; sData[i + 3] = s.size; sData[i + 4] = c[0]; sData[i + 5] = c[1]; sData[i + 6] = c[2]; sData[i + 7] = s.a ?? 1; sData[i + 8] = s.kind || 0; },
    end() { guard(paint); },
    project(p) { const m = VP, w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; return [((m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w * .5 + .5) * W, (.5 - (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w * .5) * H, w]; },
    ray(x, y) { const i = M4.inv(VP), f = z => { const a = x / W * 2 - 1, b = 1 - y / H * 2, w = i[3] * a + i[7] * b + i[11] * z + i[15]; return [0, 1, 2].map(k => (i[k] * a + i[4 + k] * b + i[8 + k] * z + i[12 + k]) / w); }, a = f(-1), b = f(1), d = b.map((v, k) => v - a[k]), l = Math.hypot(...d); return { o: a, d: d.map(v => v / l) }; },
    get size() { return [W, H]; }, get dpr() { return dpr; }, stats,
  };
  return A;
})();
