/* ===================================================================
   WebGL2 描画
   1) 粒子の場(粗い格子) → 台の座標での高さ地図（3次Bスプラインで滑らかに拡大）
   2) 画面の各画素から視線を飛ばして高さ地図と交差させ、生地を立体として陰影づけ
   3) 具材・顔・ひよこ・パン・光の粒を重ねる
   背景は Cycles で焼いた 3 つの光（昼・炎・灯り）を足し合わせて時刻を変える
   =================================================================== */
const TV = Math.tan(16.5 * Math.PI / 180), ASP = 1.43, PIT = 42 * Math.PI / 180;
const CAMY = -910, CAMZ = 962, SP = Math.sin(PIT), CP = Math.cos(PIT);
const OVEN = { x: 385, y: 322 };
function project(x, y, z) {            // 台の座標 → 画像座標(0..1、上が1) と 1 単位の大きさ（画像の高さ比）
  const dy = y - CAMY, dz = z - CAMZ, dep = dy * CP - dz * SP;
  return { u: x / dep / (TV * ASP) * 0.5 + 0.5, v: (dy * SP + dz * CP) / dep / TV * 0.5 + 0.5, s: 1 / (2 * TV * dep), dep };
}
function unproject(u, v, z) {          // 画像座標 → 高さ z の水平面
  const a = (u * 2 - 1) * TV * ASP, b = (v * 2 - 1) * TV, dy = CP + b * SP, dz = -SP + b * CP;
  const t = dz < -0.02 ? (z - CAMZ) / dz : 1e5; return { x: a * t, y: CAMY + dy * t };
}
const GLSL = `
precision highp float; precision highp sampler2D;
const float TV=${TV.toFixed(6)}, ASP=${ASP.toFixed(3)}, SP=${SP.toFixed(6)}, CP=${CP.toFixed(6)};
const vec3 CAM=vec3(0.,${CAMY.toFixed(1)},${CAMZ.toFixed(1)});
const vec3 SUN=normalize(vec3(-.74,.30,.60));
float sat(float x){return clamp(x,0.,1.);} vec3 sat(vec3 x){return clamp(x,0.,1.);}
vec3 toLin(vec3 c){return pow(c,vec3(2.2));}
vec3 tone(vec3 x){ x=max(x,vec3(0.)); x=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14); x=sat(x); return mix(12.92*x,1.055*pow(x,vec3(1./2.4))-.055,step(.0031308,x)); }
float h21(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y); }
float fbm(vec2 p){ float a=.5,s=0.; for(int i=0;i<4;i++){ s+=a*vn(p); p=p*2.03+17.1; a*=.5; } return s; }
`;
const DOUGH_GLSL = `
/* 生地の陰影。平らな面では台と同じ明るさになるよう正規化する */
vec3 goldRamp(float t){ vec3 a=vec3(.90,.66,.34), b=vec3(.78,.41,.13), c=vec3(.50,.20,.055); return t<.5?mix(a,b,t*2.):mix(b,c,t*2.-1.); }
vec3 shadeDough(vec3 alb, vec3 N, vec3 V, vec3 Esun, vec3 Esky, vec3 Efire, vec3 Elamp, vec3 Lf, float vis, float hgt, float bake, float ao, vec2 mp, float gloss){
  float nz=N.z;
  float fine=0.;
  if(bake>.01){ // 焼き色：上ほど濃く、すそは明るい帯に
    float n=fbm(mp*.055)*.8+fbm(mp*.16+9.)*.45; fine=n;
    float heat=bake*(smoothstep(-.05,.95,nz)*.62+.12+(n-.55)*.55+smoothstep(10.,44.,hgt)*.20);
    vec3 crust=goldRamp(sat(heat*.92)); vec3 hue=alb/max(max(alb.r,max(alb.g,alb.b)),.001);
    hue=mix(hue,vec3(1.,.86,.66),smoothstep(.0,.25,hue.g-hue.r)*.72); crust*=mix(vec3(1.),pow(hue,vec3(1.1))*1.15,.50);
    vec3 pale=mix(alb,vec3(.93,.78,.52),.45);
    alb=mix(alb,mix(pale,crust,smoothstep(.12,.55,heat)),smoothstep(0.,.55,bake));
    N=normalize(N+vec3(fbm(mp*.21)-.47,fbm(mp*.21+31.)-.47,0.)*.30*bake);
  }
  float ndl=dot(N,SUN), wr=mix(.40,.20,bake);
  float ds=max(0.,(ndl+wr)/(1.+wr))/((SUN.z+wr)/(1.+wr));
  vec3 deep=(alb*alb*1.25+alb*.04)*vec3(1.10,.95,.96);                               // 影側は色が濃く透ける（やわらかな表面下散乱）
  vec3 sssT=mix(deep/max(alb,vec3(.02)),vec3(1.),sat(ds*.85+.12)); sssT=mix(sssT,vec3(1.),bake*.55);
  float hemi=.52+.48*nz;
  vec3 bounce=vec3(.62,.42,.25);
  vec3 c=vec3(0.);
  c+=alb*Esun*ds*vis*sssT;
  c+=alb*Esky*mix(bounce*.75,vec3(1.),hemi)*ao*mix(sssT,vec3(1.),.5);
  c+=alb*Efire*(.35+1.15*sat(dot(N,Lf)*.6+.4))*ao;
  c+=alb*Elamp*(.35+.65*sat(nz*.8+.2))*ao*mix(vec3(1.),sssT,.4);
  // 縁の透け
  float nv=sat(dot(N,V)), fr=pow(1.-nv,4.);
  c+=alb*(Esky+Elamp+Esun*.25*vis)*fr*.55*(1.-bake*.6);
  // つや：太陽・窓・灯り・炎の映り込み
  vec3 H=normalize(SUN+V); float nh=sat(dot(N,H)); float F=.04+.96*pow(1.-sat(dot(V,H)),5.);
  float sp=pow(nh,mix(70.,150.,bake))*mix(.55,1.5,bake)+pow(nh,18.)*mix(.10,.16,bake);
  c+=Esun*vis*sp*gloss*(F*8.+.35);
  vec3 R=reflect(-V,N);
  vec2 w=vec2(dot(R,normalize(vec3(.42,.90,0.))),R.z);            // 左奥の大きな窓
  float wx=R.x*.9+R.y*.42, wd=smoothstep(.04,.10,-R.x*.55+R.y*.45-.18);
  vec2 wq=vec2((R.x*.45+R.y*.9-.12)/.30,(R.z-.60)/.22);
  float win=smoothstep(1.,.82,abs(wq.x))*smoothstep(1.,.82,abs(wq.y))*step(R.x,.25);
  win*=.35+.65*smoothstep(.05,.14,abs(wq.x))*smoothstep(.06,.16,abs(wq.y));
  float refl=(.045+.75*fr)*gloss;
  c+=(Esky*2.6+Esun*.55)*win*(refl*3.2+.03*gloss);
  float lp=exp(-dot(R.xy-vec2(-.25,-.05),R.xy-vec2(-.25,-.05))*42.)+exp(-dot(R.xy-vec2(.28,-.05),R.xy-vec2(.28,-.05))*42.);
  c+=Elamp*lp*(refl*6.+.12*gloss);
  c+=Efire*pow(sat(dot(R,Lf)),14.)*(refl*7.+.10*gloss);
  // 魔法のしるし：ごく淡い虹色の光沢
  vec3 iri=.5+.5*cos(6.283*(vec3(0.,.33,.67)+nv*1.6+mp.x*.0016+mp.y*.0011));
  c+=iri*(Esky+Elamp*.6+Esun*.2)*(.018+.16*pow(1.-nv,2.2))*(1.-bake*.72);
  return c;
}
`;
const VS_FULL = `#version 300 es
in vec2 p; out vec2 vUv; void main(){ vUv=p*.5+.5; gl_Position=vec4(p,0.,1.); }`;

/* 3 次 B スプライン補間（双線形 4 回） */
const BSPL = `
vec4 bsp(sampler2D t, vec2 uv, vec2 sz){ vec2 x=uv*sz-.5, i=floor(x), f=x-i, f2=f*f, f3=f2*f;
  vec2 w0=(1.-f)*(1.-f)*(1.-f)/6., w1=(4.-6.*f2+3.*f3)/6., w2=(1.+3.*f+3.*f2-3.*f3)/6., w3=f3/6.;
  vec2 g0=w0+w1, g1=w2+w3, a=(i-.5+w1/g0+.0)/sz, b=(i+1.5+w3/g1)/sz; a+=0./sz; 
  return (texture(t,vec2(a.x,a.y))*g0.x+texture(t,vec2(b.x,a.y))*g1.x)*g0.y+(texture(t,vec2(a.x,b.y))*g0.x+texture(t,vec2(b.x,b.y))*g1.x)*g1.y; }
float domeH(float s, float u, float z){ float e=sat((s-1.)/.55); return sqrt(max(0.,1.-(1.-e)*(1.-e)))*${HMAX.toFixed(1)}*(1.-exp(-(sqrt(4.*max(u,0.))+6.)*.8/${HMAX.toFixed(1)}))*z; }
`;
const FS_HEIGHT = `#version 300 es
${GLSL}${BSPL}
in vec2 vUv; out vec4 o; uniform sampler2D uA,uDec; uniform vec2 uSz;
void main(){ vec4 a=bsp(uA,vUv,uSz); float h=domeH(a.r,a.g,a.b); vec4 d=texture(uDec,vUv); h*=1.-.30*d.g; o=vec4(h,a.r,a.a,d.r); }`;
const FS_BLUR = `#version 300 es
${GLSL}
in vec2 vUv; out vec4 o; uniform sampler2D uT; uniform vec2 uD; uniform float uFirst;
void main(){ vec2 s=vec2(0.); float w=0.; for(int i=-8;i<=8;i++){ float f=float(i), g=exp(-f*f/26.), g2=exp(-f*f/60.); vec4 t=texture(uT,vUv+uD*f); vec2 v=uFirst>.5?vec2(smoothstep(.8,1.2,t.g)*min(1.,.35+t.r/40.)):t.rg; s+=v*vec2(g,g2)*vec2(1.); w+=1.; }
 float a=0.,b=0.; for(int i=-8;i<=8;i++){ float f=float(i); a+=exp(-f*f/26.); b+=exp(-f*f/60.); } o=vec4(s/vec2(a,b),0.,1.); }`;

const FS_MAIN = `#version 300 es
${GLSL}${DOUGH_GLSL}
in vec2 vUv; out vec4 o;
uniform sampler2D uDay,uFire,uLamp,uMask,uIrr,uHT,uOC,uB;
uniform vec4 uView,uDom; uniform vec3 uWd,uWf,uWl; uniform float uT,uPx,uFlare,uBakeN; uniform vec2 uHTs; uniform vec3 uTouch;
vec2 dom(vec2 p){ return (p-uDom.xy)/uDom.zw; }
float H(vec2 p){ return texture(uHT,dom(p)).r; }
vec3 irr(int k, vec2 p){ vec2 q=(p-vec2(-680.,-330.))/vec2(1360.,680.); q=clamp(q,.004,.996); q.y=(q.y+float(2-k))/3.; return toLin(texture(uIrr,q).rgb)*(k==0?4.:k==1?2.:2.)/.8; }
float shadow(vec3 p){ float oc=0.; for(int i=1;i<=9;i++){ float s=float(i)*float(i)*1.05+3.; vec3 q=p+SUN*s; if(q.z>58.) break; oc=max(oc,smoothstep(0.,5.+s*.12,H(q.xy)-q.z)); } return 1.-oc; }
float flame(vec2 q){ // q: x -1..1, y 0..1.4  三つの炎の舌がゆらぐ
  float r=0.; for(int i=0;i<4;i++){ float k=float(i), ph=k*2.1, x0=-.60+k*.40+.05*sin(uT*1.7+ph), h=(.62+.22*sin(uT*2.3+ph*1.7)+.12*sin(uT*5.1+ph))*(i==1||i==2?1.25:.85)*(1.+uFlare*.35);
    float y=q.y/h, sway=(vn(vec2(q.y*2.2-uT*2.4,ph))-.5)*.34*y; float w=.36*pow(max(0.,1.-y),.62)*smoothstep(-.18,.22,y)*(1.+uFlare*.2);
    float d=abs(q.x-x0-sway)/max(w,.001); r=max(r,(1.-smoothstep(.0,1.05,d))*step(y,1.)*smoothstep(-.16,.10,y)*(.78+.22*vn(vec2(q.x*6.+ph,q.y*4.-uT*3.4)))); }
  return r; }
void main(){
  vec2 uv=mix(uView.xy,uView.zw,vUv); vec3 msk=texture(uMask,uv).rgb;
  vec3 day=toLin(texture(uDay,uv).rgb)*2.5, fire=toLin(texture(uFire,uv).rgb)*1.6, lamp=toLin(texture(uLamp,uv).rgb)*2.5;
  vec3 d=normalize(vec3((uv.x*2.-1.)*TV*ASP,CP+(uv.y*2.-1.)*TV*SP,-SP+(uv.y*2.-1.)*TV*CP));
  float t0=-CAM.z/d.z; vec3 P=CAM+d*t0; vec2 q0=dom(P.xy);
  float objY=msk.b>.02?(msk.g/msk.b)*800.-300.:9999.;
  float tabl=step(d.z,-.05)*step(P.y,318.);
  vec3 dayK=vec3(1.), dimK=vec3(1.); vec3 dough=vec3(0.); float cov=0.;
  float slope=length(d.xy)/-d.z;
  if(tabl>.5 && all(greaterThan(q0,vec2(0.)))){
    vec2 mid=dom(P.xy-d.xy/-d.z*26.); float oc=max(texture(uOC,mid).g,texture(uOC,q0).g);
    if(oc>.0015){
      vec3 a=P-d*(60./-d.z); vec3 st=(P-a)/22.; vec3 p=a; float g0=p.z-H(p.xy), best=1e3; vec3 bp=p; bool hit=false;
      for(int i=0;i<22;i++){ vec3 n=p+st; float hn=H(n.xy), g=n.z-hn; if(g<0.&&hn>.05){ hit=true; vec3 lo=p, hi=n; for(int k=0;k<5;k++){ vec3 m=(lo+hi)*.5; if(m.z-H(m.xy)<0.) hi=m; else lo=m; } p=hi; break; }
        if(g<best && hn>1.){ best=g; bp=n; } p=n; }
      float al=1.;
      if(!hit&&best<12.){ for(int k=0;k<7;k++){ vec3 s=st*(.5/float(1<<k)); vec3 a1=bp-s,b1=bp+s; float ga=a1.z-H(a1.xy), gb=b1.z-H(b1.xy); if(ga<best&&H(a1.xy)>1.){best=ga;bp=a1;} if(gb<best&&H(b1.xy)>1.){best=gb;bp=b1;} } al=1.-smoothstep(0.,uPx*1.6,best); p=bp; } else if(!hit){ al=0.; p=bp; }
      { // 手前の縁：台との境目を なめらかに
        vec2 ex=vec2(1.6,0.); float s0=texture(uHT,q0).g; vec2 gs=vec2(texture(uHT,dom(P.xy+ex.xy)).g-texture(uHT,dom(P.xy-ex.xy)).g,texture(uHT,dom(P.xy+ex.yx)).g-texture(uHT,dom(P.xy-ex.yx)).g)/3.2; float cs=sat((s0-1.)/(length(gs)*uPx*1.3+1e-4)+.5);
        if(hit) al=mix(cs,1.,smoothstep(2.,9.,p.z)); else if(cs>al&&best<9.){ al=cs; p=P; } }
      if(al>.01){
        vec4 ht=texture(uHT,dom(p.xy)); 
        vec2 e=vec2(2.6,0.); vec2 gr=vec2(H(p.xy+e.xy)-H(p.xy-e.xy),H(p.xy+e.yx)-H(p.xy-e.yx))/(2.*e.x);
        vec2 e2=vec2(7.,0.); vec2 gr2=vec2(H(p.xy+e2.xy)-H(p.xy-e2.xy),H(p.xy+e2.yx)-H(p.xy-e2.yx))/(2.*e2.x);
        float rough=smoothstep(.12,.55,length(gr-gr2)/(1.+length(gr2))); gr=mix(gr,gr2,.45);
        { // 側面は、なめらかな輪郭の場から向きを決める（格子の縞を出さない）
          vec2 e3=vec2(3.,0.); vec2 gS=vec2(texture(uHT,dom(p.xy+e3.xy)).g-texture(uHT,dom(p.xy-e3.xy)).g,texture(uHT,dom(p.xy+e3.yx)).g-texture(uHT,dom(p.xy-e3.yx)).g)/6.; float gl=length(gS);
          if(gl>.004){ vec2 gd=gS/gl; float Hm=max(H(p.xy+gd*9.),p.z+.01), q=clamp(p.z/Hm,.10,1.); gr=mix(gr,gd*min(Hm*sqrt(1.-q*q)/q*gl/.55,7.),smoothstep(.985,.86,q)*.9); } } vec3 N=normalize(vec3(-gr*1.15,1.)); vec3 V=-d; if(dot(N,V)<.02) N=normalize(N+V*(.02-dot(N,V)+.05));
        vec3 alb=texture(uB,dom(p.xy)).rgb; alb=toLin(alb);
        vec3 E=irr(0,p.xy)*uWd; float lum=dot(irr(0,p.xy),vec3(.33)); float sv=smoothstep(.42,.86,lum); vec3 Esky=min(E,vec3(.40,.42,.47)*uWd), Esun=max(E-Esky,vec3(0.))*sv;
        vec3 Lf=normalize(vec3(vec2(385.,322.)-p.xy,40.));
        float ao=1.-.55*ht.a; float edge=smoothstep(0.,16.,p.z); ao*=mix(.62,1.,edge);
        float vis=shadow(p+N*3.); vis*=1.-.35*ht.a;
        Esky=mix(Esky,vec3(dot(Esky,vec3(.38,.4,.22)))*vec3(1.12,.98,.92),.75);
        dough=shadeDough(alb,N,V,Esun,Esky,irr(1,p.xy)*uWf,irr(2,p.xy)*uWl,Lf,vis,p.z,0.,ao,p.xy,1.-.85*rough);   // 折れ目では映り込みをぼかす
        dough+=alb*ht.b*(.16+.5*pow(1.-sat(dot(N,V)),2.))*(uWd+uWl*.6+vec3(.1));
        cov=al*(1.-(objY<p.y-12.?msk.b:0.));
      }
    }
    // 台に落ちる影と、すその暗がり
    if(cov<.999){ vec2 oc2=texture(uOC,q0).rg; float sv=smoothstep(.42,.86,dot(irr(0,P.xy),vec3(.33))); float vis=oc2.g>.001||texture(uOC,dom(P.xy+SUN.xy*60.)).g>.001?shadow(P+vec3(0.,0.,.5)):1.;
      float k=msk.b>.02?1.-msk.b:1.; dayK=mix(vec3(1.),vec3(.40,.44,.54),sv*(1.-vis)*k); dimK=mix(vec3(1.),vec3(.50,.42,.42),sat(oc2.r*1.25)*k); }
  }
  vec3 c=(day*uWd*dayK+fire*uWf*mix(1.,.50,msk.r)+lamp*uWl)*dimK;
  // 窯の中の炎
  if(msk.r>.01){ float ty=(OVY_+78.-CAM.y)/d.y; vec3 F=CAM+d*ty; vec2 q=vec2((F.x-385.)/98.,(F.z-2.)/92.); float f=flame(q);
    vec3 fc=mix(vec3(1.5,.26,.03),vec3(2.0,.85,.12),smoothstep(.15,.75,f)); fc=mix(fc,vec3(2.3,1.5,.50),smoothstep(.62,.98,f)*smoothstep(.75,.05,q.y)); c=mix(c,fc*(.80+uFlare*.35),smoothstep(.02,.42,f)*msk.r*.92);
    float gx=(P.x-385.)/80., gy=(P.y-392.)/34.; c+=vec3(1.0,.34,.05)*msk.r*exp(-gx*gx-gy*gy)*(.55+.4*uFlare)*(.75+.25*vn(vec2(P.x*.06,uT*2.5)));
    c+=vec3(1.1,.34,.06)*msk.r*(.10+.22*uFlare)*(.7+.3*vn(vec2(uT*5.,q.x))); }
  c=mix(c,dough,cov);
  // 窓からの光のすじ
  float ry=vUv.x*.8+vUv.y*.62; float rays=smoothstep(.45,.75,vn(vec2(ry*9.-uT*.02,uT*.05)))*smoothstep(1.25,.1,vUv.x+ (1.-vUv.y)*.9); c+=uWd*rays*vec3(.055,.045,.03);
  vec2 vg=vUv-.5; c*=1.-dot(vg,vg)*.22;
  o=vec4(tone(c)+(h21(gl_FragCoord.xy+fract(uT))-.5)/255.,1.); }`.replace(/OVY_/g, OVEN.y.toFixed(1));

/* パン 1 個ぶんの立体を小さな絵に焼きつける */
const FS_BREAD = `#version 300 es
${GLSL}${DOUGH_GLSL}${BSPL}
in vec2 vUv; out vec4 o; uniform sampler2D uA,uC; uniform float uL,uBake,uPuff,uSz; const float SB=.70711, CB=.70711;
float H(vec2 p){ vec2 q=p/(2.*uL)+.5; if(any(lessThan(q,vec2(.01)))||any(greaterThan(q,vec2(.99)))) return 0.; vec4 a=bsp(uA,q,vec2(uSz)); return domeH(a.r,a.g,uPuff); }
void main(){ vec2 s=(vUv*2.-1.)*uL; vec3 V=vec3(0.,-CB,SB);          // 45°から見る
  // 視線：s.y = y*SB + z*CB
  vec3 a=vec3(s.x,(s.y-80.*CB)/SB,80.), b=vec3(s.x,s.y/SB,0.); vec3 st=(b-a)/34., p=a; bool hit=false; float best=1e3; vec3 bp=p;
  for(int i=0;i<34;i++){ vec3 n=p+st; float hn=H(n.xy), g=n.z-hn; if(g<0.&&hn>.05){ hit=true; vec3 lo=p,hi=n; for(int k=0;k<5;k++){ vec3 m=(lo+hi)*.5; if(m.z-H(m.xy)<0.) hi=m; else lo=m; } p=hi; break; } if(g<best&&hn>1.){best=g;bp=n;} p=n; }
  float px=2.*uL/256.; float al=1.; if(!hit){ al=1.-smoothstep(0.,px*1.8,best); p=bp; } if(al<.01){ o=vec4(0.); return; }
  float e=3.; vec2 gr=vec2(H(p.xy+vec2(e,0))-H(p.xy-vec2(e,0)),H(p.xy+vec2(0,e))-H(p.xy-vec2(0,e)))/(2.*e); vec3 N=normalize(vec3(-gr,1.)); if(dot(N,V)<.02) N=normalize(N+V*.1);
  vec3 alb=toLin(bsp(uC,p.xy/(2.*uL)+.5,vec2(uSz)).rgb/max(bsp(uC,p.xy/(2.*uL)+.5,vec2(uSz)).a,.05));
  vec3 c=shadeDough(alb,N,V,vec3(.62,.56,.48),vec3(.42,.43,.46),vec3(0.),vec3(0.),vec3(0.,0.,1.),1.,p.z,uBake,mix(.6,1.,smoothstep(0.,14.,p.z)),p.xy+uL,mix(1.,1.5,uBake));
  o=vec4(pow(sat(c*.5),vec3(1./2.2))*al,al); }`;

/* 重ねる絵：1 枚の四角 = 1 インスタンス */
const VS_SPR = `#version 300 es
precision highp float;
in vec2 p; in vec4 a0,a1,a2,a3,a4,a5; uniform vec4 uView; uniform float uAsp;
out vec2 q; out vec2 uv; flat out vec4 v1,v3,v4,v5; out vec2 img;
void main(){ float c=cos(a1.x),s=sin(a1.x); q=p; vec2 r=vec2(p.x*a0.z,p.y*a0.w); r=vec2(r.x*c-r.y*s,r.x*s+r.y*c); vec2 pos=a0.xy+vec2(r.x/uAsp,r.y); img=pos;
  vec2 t=p*.5+.5; if(a1.z>.5) t.x=1.-t.x; uv=mix(a2.xy,a2.zw,t); v1=a1; v3=a3; v4=a4; v5=a5;
  gl_Position=vec4((pos-uView.xy)/(uView.zw-uView.xy)*2.-1.,0.,1.); }`;
const FS_SPR = `#version 300 es
${GLSL}
in vec2 q,uv,img; flat in vec4 v1,v3,v4,v5; out vec4 o; uniform sampler2D uAtl,uBrd,uMask,uIrr,uHT; uniform vec4 uDom; uniform vec3 uWd,uWf,uWl,uShelf; uniform float uT,uCap;
vec3 irr(int k, vec2 p){ vec2 z=(p-vec2(-680.,-330.))/vec2(1360.,680.); z=clamp(z,.004,.996); z.y=(z.y+float(2-k))/3.; return toLin(texture(uIrr,z).rgb)*(k==0?4.:k==1?2.:2.)/.8; }
vec3 light(){ if(uCap>.5) return vec3(1.); if(v5.w>1.5) return vec3(1.5,.80,.40)*min(uWf,vec3(1.05))*.52+uShelf*.42; if(v5.w>.5) return uShelf; vec3 e=irr(0,v5.xy)*uWd; e=mix(vec3(dot(e,vec3(.36,.42,.22))),e,.45)*1.12+.05*uWd; return e+irr(1,v5.xy)*uWf*.9+irr(2,v5.xy)*uWl; }
vec4 fin(vec3 c,float a){ if(uCap>.5) return vec4(pow(sat(c*.5),vec3(1./2.2))*a,a); return vec4(tone(c)*a,a); }
void main(){ int k=int(v1.y+.5); vec4 r=vec4(0.);
  if(k==0||k==1){ // 0=具材・ひよこ 1=パン
    vec4 t=k==0?texture(uAtl,uv,-.4):texture(uBrd,uv,-.3); if(t.a<.004) discard; vec3 c=t.rgb/t.a; c=toLin(c); if(k==1) c*=2.; else { float y=dot(c,vec3(.3,.55,.15)); c=max(vec3(0.),mix(vec3(y),c,1.10))*.80; }
    float a=t.a; if(v1.w>0.){ float cut=-1.+v1.w*1.1; a*=smoothstep(cut-.05,cut+.07,q.y+q.x*q.x*.35*v1.w); c*=mix(.62,1.,smoothstep(cut,cut+.5,q.y)); }
    c*=light()*v3.rgb; c+=v4.rgb; r=fin(c,a*v3.a);
  } else if(k==2){ // 顔
    vec2 e=q*1.25; float bl=v4.x, hap=0.; if(bl>1.5){ hap=1.; bl=bl-2.; } float aa=.028;
    vec3 col=vec3(0.); float a=0.;
    float ck=max(exp(-dot((e-vec2(.70,-.16))/vec2(.21,.14),(e-vec2(.70,-.16))/vec2(.21,.14))),exp(-dot((e-vec2(-.70,-.16))/vec2(.21,.14),(e-vec2(-.70,-.16))/vec2(.21,.14))));
    col=vec3(1.,.30,.36); a=ck*.62;
    for(int s=-1;s<=1;s+=2){ vec2 c0=vec2(float(s)*.40,.10); vec2 z=e-c0; vec2 rr=vec2(.125,.165);
      if(hap>.5||bl>.75){ float dir=hap>.5?-1.:1.; float arc=abs(z.y-dir*(z.x*z.x*4.2-.055)); float m=smoothstep(.045+aa,.045-aa,arc)*smoothstep(.17,.13,abs(z.x)); col=mix(col,vec3(.10,.035,.03),m); a=max(a,m); }
      else { rr.y*=1.-bl; float dd=length(z/rr); float m=smoothstep(1.+aa*7.,1.-aa*7.,dd); vec2 lk=v4.zw*.035; vec3 ec=mix(vec3(.05,.018,.02),vec3(.26,.10,.07),smoothstep(-.1,-.9,z.y/rr.y)); col=mix(col,ec,m);
        float g=smoothstep(.055,.03,length(z-vec2(-.035,.06*(1.-bl))-lk)), g2=smoothstep(.032,.012,length(z-vec2(.045,-.055*(1.-bl))-lk)); col=mix(col,vec3(1.35),g*m); col=mix(col,vec3(.95),g2*m*.8); a=max(a,m); } }
    float mo=v4.y; vec2 z=e-vec2(0.,-.17); 
    if(mo>.12){ vec2 rr=vec2(.10+.05*mo,.05+.13*mo); float dd=length((z+vec2(0.,.03))/rr); float m=smoothstep(1.+aa*8.,1.-aa*8.,dd); vec3 mc=mix(vec3(.42,.06,.07),vec3(1.,.36,.38),smoothstep(-.1,-.9,(z.y+.03)/rr.y)); col=mix(col,mc,m); a=max(a,m); }
    else { float arc=abs(z.y-(z.x*z.x*5.-.045)); float m=smoothstep(.034+aa,.034-aa,arc)*smoothstep(.135,.10,abs(z.x)); col=mix(col,vec3(.12,.04,.035),m); a=max(a,m); }
    vec3 L=light(); r=fin(col*(L*.85+.12)*v3.rgb,a*v3.a);
  } else if(k==3){ // 光の粒（加算）
    float d2=dot(q,q); float g=exp(-d2*9.)-.0001, st=max(0.,1.-abs(q.x)*14.)*max(0.,1.-abs(q.y))+max(0.,1.-abs(q.y)*14.)*max(0.,1.-abs(q.x)); float v=(g+st*v4.x)*smoothstep(1.,.7,length(q)); r=vec4(v3.rgb*v*v3.a,0.);
  } else if(k==7){ // パンの形の影（ぼかし）
    float m=.0034, s=0.; for(int i=0;i<8;i++){ float g=float(i)*.785; s+=texture(uBrd,uv+vec2(cos(g),sin(g))*m).a+texture(uBrd,uv+vec2(cos(g+.4),sin(g+.4))*m*2.).a; } r=vec4(0.,0.,0.,s/16.*v3.a);
  } else if(k==4){ // やわらかい影
    float v=smoothstep(1.,.0,length(q)); r=vec4(vec3(.20,.10,.10)*0.,v*v*v3.a);
  } else if(k==5){ // 湯気・粉
    float n=fbm(q*1.3+v4.xy+vec2(0.,-uT*.22)); float v=smoothstep(1.,.1,length(q)+(n-.5)*.9)*v3.a; r=vec4(tone(light()*v3.rgb)*v,v);
  } else if(k==6){ // 広がる輪
    float l=length(q); float v=smoothstep(v4.x-.16,v4.x,l)*smoothstep(1.,.86,l)*v3.a; r=vec4(v3.rgb*v,v*.2);
  }
  if(uCap<.5&&v5.z>0.){ vec3 m=texture(uMask,img).rgb; if(v5.z>1.5) r*=m.r; else if(m.b>.02){ float oy=(m.g/m.b)*800.-300.; if(oy<v5.y-6.) r*=1.-m.b; }
    if(v5.z>1.1&&v5.z<1.5){ vec3 d=vec3((img.x*2.-1.)*TV*ASP,CP+(img.y*2.-1.)*TV*SP,-SP+(img.y*2.-1.)*TV*CP); vec2 P=CAM.xy-d.xy*(CAM.z/d.z); float oc=0.;   // 手前の生地に隠れる
      for(int i=0;i<7;i++){ float z=3.+float(i)*6.5; vec2 p=P+d.xy*(z/d.z); if(p.y<v5.y-8.) oc=max(oc,smoothstep(-1.,3.,texture(uHT,(p-uDom.xy)/uDom.zw).r-z)); } r*=1.-oc; } }
  o=r; }`;
/* 具材のくぼみと影（台の座標で描く） */
const VS_DEC = `#version 300 es
precision highp float; in vec2 p; in vec4 a0; uniform vec4 uDom; out vec2 q; flat out float s; void main(){ q=p; s=a0.w; vec2 w=a0.xy+p*a0.z; gl_Position=vec4((w-uDom.xy)/uDom.zw*2.-1.,0.,1.); }`;
const FS_DEC = `#version 300 es
precision highp float; in vec2 q; flat in float s; out vec4 o; void main(){ float l=length(q); float a=smoothstep(1.,.35,l)*s; o=vec4(a,smoothstep(.75,.2,l)*s,0.,1.); }`;

class Renderer {
  constructor(cv) {
    this.cv = cv;
    const gl = this.gl = cv.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
    if (!gl) throw new Error('webgl2');
    this.hf = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float');
    this.spr = new Float32Array(24 * 1400); this.sn = 0; this.decs = new Float32Array(4 * 300); this.dn = 0;
    this.init();
  }
  prog(vs, fs, attrs) {
    const gl = this.gl, mk = (t, s) => { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); return h; };
    const p = gl.createProgram(), a = mk(gl.VERTEX_SHADER, vs), b = mk(gl.FRAGMENT_SHADER, fs);
    gl.attachShader(p, a); gl.attachShader(p, b); attrs.forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error((gl.getShaderInfoLog(a) || '') + (gl.getShaderInfoLog(b) || '') + gl.getProgramInfoLog(p));
    const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const f = gl.getActiveUniform(p, i); u[f.name] = gl.getUniformLocation(p, f.name); }
    return { p, u };
  }
  tex(w, h, ifmt, fmt, type, filt, data) {
    const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, ifmt, w, h, 0, fmt, type, data || null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filt); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filt === gl.NEAREST ? gl.NEAREST : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t;
  }
  fbo(t) { const gl = this.gl, f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return f; }
  init() {
    const gl = this.gl;
    this.pH = this.prog(VS_FULL, FS_HEIGHT, ['p']); this.pBl = this.prog(VS_FULL, FS_BLUR, ['p']); this.pM = this.prog(VS_FULL, FS_MAIN, ['p']); this.pBr = this.prog(VS_FULL, FS_BREAD, ['p']);
    this.pS = this.prog(VS_SPR, FS_SPR, ['p', 'a0', 'a1', 'a2', 'a3', 'a4', 'a5']); this.pD = this.prog(VS_DEC, FS_DEC, ['p', 'a0']);
    this.qb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.qb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    this.vF = gl.createVertexArray(); gl.bindVertexArray(this.vF); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    this.sb = gl.createBuffer(); this.vS = gl.createVertexArray(); gl.bindVertexArray(this.vS); gl.bindBuffer(gl.ARRAY_BUFFER, this.qb); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.sb); gl.bufferData(gl.ARRAY_BUFFER, this.spr.byteLength, gl.DYNAMIC_DRAW); for (let i = 0; i < 6; i++) { gl.enableVertexAttribArray(i + 1); gl.vertexAttribPointer(i + 1, 4, gl.FLOAT, false, 96, i * 16); gl.vertexAttribDivisor(i + 1, 1); }
    this.db = gl.createBuffer(); this.vD = gl.createVertexArray(); gl.bindVertexArray(this.vD); gl.bindBuffer(gl.ARRAY_BUFFER, this.qb); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.db); gl.bufferData(gl.ARRAY_BUFFER, this.decs.byteLength, gl.DYNAMIC_DRAW); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 16, 0); gl.vertexAttribDivisor(1, 1);
    gl.bindVertexArray(null);
    this.HW = 1024; this.HH = 528;
    const hf = gl.HALF_FLOAT;
    this.tHT = this.tex(this.HW, this.HH, gl.RGBA16F, gl.RGBA, hf, gl.LINEAR); this.fHT = this.fbo(this.tHT);
    this.ok16 = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    this.tDec = this.tex(512, 264, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.LINEAR); this.fDec = this.fbo(this.tDec);
    this.tO1 = this.tex(256, 132, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.LINEAR); this.fO1 = this.fbo(this.tO1); this.tO2 = this.tex(256, 132, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.LINEAR); this.fO2 = this.fbo(this.tO2);
    this.BA = 2048; this.BC = 256;     // パンの絵の置き場：1 枚に 64 個
    this.pages = []; this.addPage();
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  addPage() { const gl = this.gl, t = this.tex(this.BA, this.BA, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.LINEAR); const f = this.fbo(t); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); this.pages.push({ t, f }); }
  image(img, mip, premul) {
    const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!premul); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, img); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    if (mip) gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t;
  }
  setImages(im) { this.tDay = this.image(im.day); this.tFire = this.image(im.fire); this.tLamp = this.image(im.lamp); this.tMask = this.image(im.mask); this.tIrr = this.image(im.irr); this.tAtl = this.image(im.atlas, true, true); }
  setField(F) {
    const gl = this.gl; this.F = F; if (!this.tA) { this.tA = this.tex(F.W, F.H, gl.RGBA16F, gl.RGBA, gl.FLOAT, gl.LINEAR); this.tB = this.tex(F.W, F.H, gl.RGBA16F, gl.RGBA, gl.FLOAT, gl.LINEAR); }
    gl.bindTexture(gl.TEXTURE_2D, this.tA); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, F.W, F.H, gl.RGBA, gl.FLOAT, F.texA); gl.bindTexture(gl.TEXTURE_2D, this.tB); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, F.W, F.H, gl.RGBA, gl.FLOAT, F.texB);
  }
  resize(w, h, scale) {
    const W = Math.max(2, Math.round(w * scale)), H = Math.max(2, Math.round(h * scale)); if (this.cv.width !== W || this.cv.height !== H) { this.cv.width = W; this.cv.height = H; }
    const a = w / h; if (a < ASP) { const k = a / ASP; this.view = [0.5 - k / 2, 0, 0.5 + k / 2, 1]; } else { const k = ASP / a, c = 1 - k; this.view = [0, c * 0.5, 1, 1 - c * 0.5]; }
  }
  bind(u, t, i) { const gl = this.gl; gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u, i); }
  full() { const gl = this.gl; gl.bindVertexArray(this.vF); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
  dec(x, y, r, s) { if (this.dn >= 300) return; const o = this.dn++ * 4; this.decs[o] = x; this.decs[o + 1] = y; this.decs[o + 2] = r; this.decs[o + 3] = s; }
  /* 四角を 1 枚追加：画像座標 cx,cy と半分の大きさ（画像の高さ比） */
  add(cx, cy, hx, hy, kind, o) {
    if (this.sn >= 1400) return; const b = this.spr, i = this.sn++ * 24; b[i] = cx; b[i + 1] = cy; b[i + 2] = hx; b[i + 3] = hy; b[i + 4] = o.rot || 0; b[i + 5] = kind; b[i + 6] = o.flip ? 1 : 0; b[i + 7] = o.sink || 0;
    const uv = o.uv; b[i + 8] = uv ? uv[0] : 0; b[i + 9] = uv ? uv[1] : 0; b[i + 10] = uv ? uv[2] : 1; b[i + 11] = uv ? uv[3] : 1; const c = o.col; b[i + 12] = c ? c[0] : 1; b[i + 13] = c ? c[1] : 1; b[i + 14] = c ? c[2] : 1; b[i + 15] = o.a === undefined ? 1 : o.a;
    const p = o.p; b[i + 16] = p ? p[0] : 0; b[i + 17] = p ? p[1] : 0; b[i + 18] = p ? p[2] : 0; b[i + 19] = p ? p[3] : 0; b[i + 20] = o.x || 0; b[i + 21] = o.y || 0; b[i + 22] = o.mask || 0; b[i + 23] = o.light || 0;
  }
  fieldPass() {
    const gl = this.gl, F = this.F, dom = [F.x0 - CELL / 2, F.y0 - CELL / 2, F.W * CELL, F.H * CELL]; this.dom = dom; gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fDec); gl.viewport(0, 0, 512, 264); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT);
    if (this.dn) { gl.useProgram(this.pD.p); gl.uniform4fv(this.pD.u.uDom, dom); gl.bindVertexArray(this.vD); gl.bindBuffer(gl.ARRAY_BUFFER, this.db); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.decs, 0, this.dn * 4); gl.enable(gl.BLEND); gl.blendEquation(gl.MAX); gl.blendFunc(gl.ONE, gl.ONE); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.dn); gl.blendEquation(gl.FUNC_ADD); gl.disable(gl.BLEND); }
    this.dn = 0;
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fHT); gl.viewport(0, 0, this.HW, this.HH); gl.useProgram(this.pH.p); this.bind(this.pH.u.uA, this.tA, 0); this.bind(this.pH.u.uDec, this.tDec, 1); gl.uniform2f(this.pH.u.uSz, F.W, F.H); this.full();
    gl.useProgram(this.pBl.p); gl.viewport(0, 0, 256, 132); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fO1); this.bind(this.pBl.u.uT, this.tHT, 0); gl.uniform2f(this.pBl.u.uD, 1 / 256, 0); gl.uniform1f(this.pBl.u.uFirst, 1); this.full();
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fO2); this.bind(this.pBl.u.uT, this.tO1, 0); gl.uniform2f(this.pBl.u.uD, 0, 1 / 132); gl.uniform1f(this.pBl.u.uFirst, 0); this.full();
  }
  mainPass(L) {
    const gl = this.gl, P = this.pM, u = P.u; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, this.cv.width, this.cv.height); gl.useProgram(P.p);
    this.bind(u.uDay, this.tDay, 0); this.bind(u.uFire, this.tFire, 1); this.bind(u.uLamp, this.tLamp, 2); this.bind(u.uMask, this.tMask, 3); this.bind(u.uIrr, this.tIrr, 4); this.bind(u.uHT, this.tHT, 5); this.bind(u.uOC, this.tO2, 6); this.bind(u.uB, this.tB, 7);
    gl.uniform4fv(u.uView, this.view); gl.uniform4fv(u.uDom, this.dom); gl.uniform3fv(u.uWd, L.wd); gl.uniform3fv(u.uWf, L.wf); gl.uniform3fv(u.uWl, L.wl); gl.uniform1f(u.uT, L.t % 1000); gl.uniform1f(u.uFlare, L.flare);
    gl.uniform1f(u.uPx, 1400 * 2 * TV * (this.view[3] - this.view[1]) / this.cv.height); this.full();
  }
  sprites(L, page, cap) {          // cap: {fbo, x, y, size} のとき、パンの絵へ描く
    const gl = this.gl; if (!this.sn) return; const P = this.pS, u = P.u; gl.useProgram(P.p); gl.bindVertexArray(this.vS); gl.bindBuffer(gl.ARRAY_BUFFER, this.sb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.spr, 0, this.sn * 24);
    if (!cap) { gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, this.cv.width, this.cv.height); }
    this.bind(u.uAtl, this.tAtl, 0); this.bind(u.uBrd, cap ? this.tMask : this.pages[page || 0].t, 1); this.bind(u.uMask, this.tMask, 2); this.bind(u.uIrr, this.tIrr, 3); this.bind(u.uHT, cap ? this.tMask : this.tHT, 4); gl.uniform4fv(u.uDom, this.dom || [0, 0, 1, 1]);
    gl.uniform4fv(u.uView, cap ? [0, 0, 1, 1] : this.view); gl.uniform1f(u.uAsp, cap ? 1 : ASP); gl.uniform1f(u.uCap, cap ? 1 : 0); gl.uniform3fv(u.uWd, L.wd); gl.uniform3fv(u.uWf, L.wf); gl.uniform3fv(u.uWl, L.wl); gl.uniform3fv(u.uShelf, L.shelf); gl.uniform1f(u.uT, L.t % 1000);
    gl.enable(gl.BLEND); if (cap) gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA); else gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, this.sn); gl.disable(gl.BLEND); this.sn = 0;
  }
  /* rec: {G, A:Float32Array(G*G*4), C:Uint8, L, tops[]} を絵にする */
  capture(rec, bake, puff, L) {
    const gl = this.gl; if (!rec.tA) { rec.tA = this.tex(rec.G, rec.G, gl.RGBA16F, gl.RGBA, gl.FLOAT, gl.LINEAR, rec.A); rec.tC = this.tex(rec.G, rec.G, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.LINEAR, rec.C); }
    const pg = this.pages[rec.slot >> 6], sl = rec.slot & 63, X = (sl & 7) * this.BC, Y = (sl >> 3) * this.BC;
    gl.bindFramebuffer(gl.FRAMEBUFFER, pg.f); gl.viewport(X, Y, this.BC, this.BC); gl.enable(gl.SCISSOR_TEST); gl.scissor(X, Y, this.BC, this.BC); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.disable(gl.BLEND);
    const P = this.pBr, u = P.u; gl.useProgram(P.p); this.bind(u.uA, rec.tA, 0); this.bind(u.uC, rec.tC, 1); gl.uniform1f(u.uL, rec.L); gl.uniform1f(u.uBake, bake); gl.uniform1f(u.uPuff, puff); gl.uniform1f(u.uSz, rec.G); this.full();
    const keep = this.sn, save = keep ? this.spr.slice(0, keep * 24) : null; this.sn = 0;
    for (const t of rec.tops) { const v = (t.y * Math.SQRT1_2 + t.h * puff * Math.SQRT1_2) / (2 * rec.L) + 0.5, d = 1 - 0.22 * bake; this.add(t.x / (2 * rec.L) + 0.5, v, t.q / (2 * rec.L), t.q / (2 * rec.L), 0, { uv: t.uv, sink: t.sink, col: [d, d * 0.96, d * 0.92], flip: t.flip }); }
    if (this.sn) this.sprites(L, 0, true); if (save) { this.spr.set(save); this.sn = keep; }
    gl.disable(gl.SCISSOR_TEST); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  freeRec(rec) { if (rec.tA) { this.gl.deleteTexture(rec.tA); this.gl.deleteTexture(rec.tC); rec.tA = rec.tC = null; } }
  slotUV(slot) { const s = slot & 63, k = this.BC / this.BA, m = 1 / this.BA; return [(s & 7) * k + m, (s >> 3) * k + m, ((s & 7) + 1) * k - m, ((s >> 3) + 1) * k - m]; }
}
