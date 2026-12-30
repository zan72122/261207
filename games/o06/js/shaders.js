'use strict';
const GLSL = (() => {
  const H = `#version 300 es
precision highp float; precision highp sampler2D;
vec3 ok(vec3 c){return vec3(c.r>0.&&c.r<900.?c.r:0.,c.g>0.&&c.g<900.?c.g:0.,c.b>0.&&c.b<900.?c.b:0.);}
`;
  const DOM = `const vec4 LMD=vec4(${World.LM.x0.toFixed(1)},${World.LM.z0.toFixed(1)},${World.LM.size.toFixed(1)},${(1 / World.LM.size).toFixed(6)});
const vec4 GD=vec4(${World.G.x0.toFixed(1)},${World.G.z0.toFixed(1)},${((World.G.nx) * World.G.cell).toFixed(3)},${((World.G.nz) * World.G.cell).toFixed(3)});
vec2 lmUV(vec2 p){return (p-LMD.xy)*LMD.w;} vec2 gUV(vec2 p){return (p-GD.xy+${(World.G.cell / 2).toFixed(4)})/GD.zw;}
`;
  const SKIN = `layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec4 aC; layout(location=3) in vec4 aB; uniform mat4 uM[10];
mat4 skin(){ return uM[int(aB.x)]*(aB.z/255.)+uM[int(aB.y)]*(1.-aB.z/255.); }
`;
  const FOG = `uniform vec3 uFog; vec3 fog(vec3 c,float d){return mix(c,uFog,1.-exp(-max(0.,d-11.)*.021));}
`;
  return {
    // ---- 影（灯ろうごとの小さな地図へ、地面に投影） ----
    shadowV: H + SKIN + `uniform vec4 uL; uniform float uGy; uniform vec4 uTile; uniform vec2 uTS;
void main(){ vec3 p=(skin()*vec4(aP,1.)).xyz; float vy=max(0.,p.y-uGy); float w=uL.y-vy; vec2 q=(p.xz-uL.xz)*uL.y*uL.w; // uL: x, 高さ, z, 1/半径
 gl_Position=vec4(q*uTS+uTile.xy*w,0.,w); }`,
    shadowF: H + `out vec4 o; void main(){o=vec4(1.);}`,
    // ---- 光の地図 ----
    lightV: H + DOM + `layout(location=0) in vec2 aQ; layout(location=1) in vec4 iL; layout(location=2) in vec4 iC; layout(location=3) in vec4 iT; uniform float uR; out vec2 vP; flat out vec4 fL,fC,fT;
void main(){ fL=iL;fC=iC;fT=iT; vP=iL.xz+aQ*uR; gl_Position=vec4(lmUV(vP)*2.-1.,0.,1.); }`,
    lightF: H + DOM + `in vec2 vP; flat in vec4 fL,fC,fT; uniform sampler2D uGN,uSh; uniform float uR; out vec4 o;
void main(){ vec4 g=texture(uGN,gUV(vP)); vec3 N=normalize(vec3(g.x,1.,g.y)); vec3 d=fL.xyz-vec3(vP.x,g.z,vP.y); float r=length(d.xz); if(r>uR) discard;
 float ndl=max(0.,dot(N,normalize(d))); ndl=mix(ndl,1.,.30); float wn=1.-(r*r)/(uR*uR); wn*=wn;
 vec2 uv=(vP-fL.xz)/uR; float sh=0.,rad=(.020+.040*r)/uR; for(int i=0;i<12;i++){float a=float(i)*2.39996,k=sqrt((float(i)+.5)/12.); vec2 q=clamp(uv+vec2(cos(a),sin(a))*k*rad,-.985,.985); vec2 t=texture(uSh,q*fT.zw+fT.xy).rg; sh+=max(t.r,t.g);} sh/=12.;
 float a=atan(d.z,d.x); float pat=1.+fC.a*(.34*sin(a*8.)+.16*sin(a*7.+1.))*smoothstep(.45,.8,r)*exp(-r*.75); // 雪玉のすきまの光
 float E=fL.w*ndl*wn/(1.+r*r*.62)*pat*(1.-.80*sh); o=vec4(fC.rgb*E,0.); }`,
    blobV: H + DOM + `layout(location=0) in vec2 aQ; layout(location=1) in vec4 iB; out vec2 q; flat out float s; void main(){q=aQ;s=iB.w;gl_Position=vec4(lmUV(iB.xy+aQ*iB.z)*2.-1.,0.,1.);}`,
    blobF: H + `in vec2 q; flat in float s; out vec4 o; void main(){float r=dot(q,q); o=vec4(0.,0.,0.,s*exp(-r*3.2)*smoothstep(1.,.6,r));}`,
    // ---- 雪の跡 ----
    stampV: H + DOM + `layout(location=0) in vec2 aQ; layout(location=1) in vec4 iA; layout(location=2) in vec2 iB; out vec2 q; flat out vec2 k; void main(){q=aQ;k=iB; float c=cos(iA.w),s=sin(iA.w); vec2 p=aQ*iA.z*vec2(iB.x>1.5?.55:1.,iB.x>1.5?1.35:1.); gl_Position=vec4(lmUV(iA.xy+vec2(c*p.x+s*p.y,-s*p.x+c*p.y))*2.-1.,0.,1.);}`,
    stampF: H + `in vec2 q; flat in vec2 k; out vec4 o; void main(){float r=length(q); float a=k.x<.5?smoothstep(1.,.1,r):smoothstep(1.,.55,r); o=vec4(a*k.y);}`,
    // ---- 空（低解像度で描いて引き伸ばす） ----
    fsV: H + `layout(location=0) in vec2 aQ; out vec2 uv; void main(){uv=aQ*.5+.5; gl_Position=vec4(aQ,0.9999,1.);}`,
    skyF: H + `in vec2 uv; uniform vec3 uRt,uUp,uFw; uniform vec2 uTan; uniform float uT,uA; uniform sampler2D uCur,uNz; uniform vec3 uZen,uHor,uMoonD,uMoonC; uniform vec4 uTch; out vec4 o;
float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){ vec2 n=uv*2.-1.; vec3 d=normalize(uFw+uRt*n.x*uTan.x+uUp*n.y*uTan.y); float el=d.y;
 vec3 c=mix(uHor,uZen,pow(clamp(el*2.1+.13,0.,1.),.62)); float md=dot(d,uMoonD); c+=vec3(.42,.60,1.)*(.050*exp((md-1.)*110.)+.020*exp((md-1.)*12.));
 vec4 neb=texture(uNz,d.xy*vec2(.55,.8)+vec2(.2,.1)); c*=.94+.16*neb.r;
 if(uA>.004&&el>-.05){ vec3 acc=vec3(0.); float L=max(.3,length(d.xz)),te=el/L,dx=d.x/max(.3,-d.z); const int NS=48; float j=h12(gl_FragCoord.xy);
  for(int i=0;i<NS;i++){ float f=(float(i)+j)/float(NS),s=28.+f*46.; float alt=s*te; if(alt<1.||alt>34.) continue; float X=dx*s,u=X/${Game.CX.toFixed(1)}*.5+.5;
   vec4 w=textureLod(uNz,vec2(X*.0058+uT*.0011,s*.0075-uT*.0007),0.); float ww=(w.r-.5)*17.;
   vec4 a=textureLod(uCur,vec2(clamp(u+(w.g-.5)*.05,.004,.996),.25),0.); vec3 cl=textureLod(uCur,vec2(clamp(u,.004,.996),.75),0.).rgb;
   float g1=s-a.x*.96-ww*1.15-a.z,g2=g1-15.-14.*(w.g-.5); float ray=textureLod(uNz,vec2(X*.034+ww*.012,uT*.0035),.5).r,ray2=textureLod(uNz,vec2(X*.125+s*.02,.37+uT*.006),1.6).g; float str=.16+1.0*ray*ray+.55*ray2*ray2*ray2;
   float lo=5.5+4.2*(w.g-.4)+a.z*.12,ht=(1.5+5.0*ray*ray)*(1.+a.w*.5),q=max(0.,alt-lo); float pv=smoothstep(lo-.45,lo+.35,alt)*(1.25*exp(-q/.9)+.80*exp(-q/ht)+.07*exp(-q/10.));
   float d1=exp(-g1*g1*.30),d2=exp(-g2*g2*.22)*.45; float up=smoothstep(1.2,9.,alt-lo); vec3 cc=mix(cl,cl*vec3(.70,.46,.95)+vec3(.030,.014,.060),up);
   acc+=cc*((d1+d2)*pv*str*a.y); }
  acc*=uA*(46./float(NS))*.60; acc=acc/(1.+dot(acc,vec3(.33))*1.5); c+=acc; }
 float td=length(vec2(atan(d.x,-d.z)-uTch.x,asin(d.y)-uTch.y)); c+=uTch.z*exp(-td*td*170.)*vec3(.012,.026,.036);
 o=vec4(c,1.); }`,
    // ---- 空の仕上げ（月・山なみ） ----
    backF: H + `in vec2 uv; uniform sampler2D uSky,uNz,uCur; uniform vec3 uRt,uUp,uFw; uniform vec2 uTan; uniform vec3 uMoonD,uMoonC,uFog; uniform float uA,uMoon,uAsk,uT; uniform vec4 uGrow; out vec4 o;
float rg(float a,float f,float s){ return texture(uNz,vec2(a*f+s,s*.7)).r; }
void main(){ vec2 n=uv*2.-1.; vec3 d=normalize(uFw+uRt*n.x*uTan.x+uUp*n.y*uTan.y); vec3 c=texture(uSky,uv).rgb; float a=atan(d.x,-d.z),e=asin(d.y);
 float ang=acos(clamp(dot(d,uMoonD),-1.,1.)),R=.030; float px=fwidth(ang); float disc=smoothstep(R+px,R-px,ang); if(ang<R*1.6){ vec3 t=(d-uMoonD)/R; float mm=textureLod(uNz,t.xy*.16+vec2(.35,.62),1.).r; vec3 mc=uMoonC*(1.02+.30*uMoon+.22*uAsk*(.5+.5*sin(uT*1.4)))*(.74+.42*smoothstep(.30,.62,mm))*(1.-.30*pow(ang/R,3.)); c=mix(c,mc,disc); } c+=vec3(.55,.70,1.)*(.045+.10*uMoon+.09*uAsk*(.5+.5*sin(uT*1.4)))*exp(-max(0.,ang-R)*46.)*(1.-disc);
 float h1=-.030+.100*rg(a,.23,.11)+.026*rg(a,.9,.4)+.008*rg(a,3.1,.2),h2=-.075+.090*rg(a,.36,.53)+.018*rg(a,1.7,.9); vec3 at=texture(uCur,vec2(clamp(tan(a)*52./${Game.CX.toFixed(1)}*.5+.5,.01,.99),.75)).rgb*uA;
 float k1=smoothstep(-.0012,.0012,h1-e),k2=smoothstep(-.0012,.0012,h2-e); vec4 gg=texture(uNz,vec2(a*1.9,e*2.6+a*.4)),g3=texture(uNz,vec2(a*4.7+.3,e*6.)); float s1=(gg.b-.5)*1.1+(g3.b-.5)*.6; vec3 m1=uFog*(1.12+s1*smoothstep(.0,.05,e))+at*.045; m1=mix(uFog*1.02,m1,smoothstep(-.02,.075,e)); vec3 m2=uFog*.92+at*.035; c=mix(c,m1,k1*.94); c=mix(c,m2,k2); o=vec4(c,1.); }`,
    // ---- 雪の地面と氷 ----
    groundV: H + `layout(location=0) in vec4 aG; uniform mat4 uVP; uniform vec4 uGr; out vec3 vW; out vec3 vN; void main(){ float i=float(gl_VertexID%${World.G.nx}),j=float(gl_VertexID/${World.G.nx}); vW=vec3(${World.G.x0.toFixed(1)}+i*${World.G.cell},aG.z,${World.G.z0.toFixed(1)}+j*${World.G.cell}); vN=vec3(aG.x,1.,aG.y); gl_Position=uVP*vec4(vW,1.); }`,
    groundF: H + DOM + FOG + `in vec3 vW; in vec3 vN; uniform sampler2D uLM,uTr,uNz,uSky,uCur; uniform vec3 uEye,uAmb,uMoonD,uMoonC; uniform mat4 uVP; uniform float uT,uA; uniform vec4 uPond; uniform vec4 uHole; uniform vec4 uFish[5]; uniform vec4 uSing,uHint; uniform int uNL; uniform vec4 uLP[${MAXL}]; uniform vec3 uLC[${MAXL}]; out vec4 o;
vec3 h32(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yxz+33.33);return fract((q.xxy+q.yzz)*q.zyx);}
void main(){ vec3 V=uEye-vW; float D=length(V); V/=D; vec2 p=vW.xz; vec2 uv=lmUV(p);
 vec4 n1=texture(uNz,p*.045),n2=texture(uNz,p*.21+.3); vec2 dn=((n1.ba-.5)*.55+(n2.ba-.5)*.38*exp(-D*.03)); 
 float e=1.6/2048.; float t0=texture(uTr,uv).r; vec2 tg=vec2(texture(uTr,uv+vec2(e,0.)).r-texture(uTr,uv-vec2(e,0.)).r,texture(uTr,uv+vec2(0.,e)).r-texture(uTr,uv-vec2(0.,e)).r);
 vec3 N=normalize(vN+vec3(dn.x+tg.x*1.5,0.,dn.y+tg.y*1.5)); vec4 L=texture(uLM,uv+N.xz*.34*LMD.w); float ao=exp(-L.a);
 float X=p.x*2.9/${Game.CX.toFixed(1)}*.5+.5; vec3 aur=texture(uCur,vec2(clamp(X+.02*(n1.r-.5),.01,.99),.75)).rgb*uA; float sway=.72+.5*texture(uNz,vec2(p.x*.02+uT*.008,p.y*.015)).r;
 vec3 amb=uAmb*(.70+.42*N.y*n1.r+.10)*ao*(1.-.38*t0)+uMoonC*.040*max(0.,dot(N,uMoonD)+.12)*ao+aur*.105*sway*ao; float mh=uHint.w>.001?uHint.w*smoothstep(1.,.15,length((p-uHint.xy)*vec2(1.,1.25))*uHint.z+(n2.r-.5)*.55):0.; amb+=uMoonC*.62*mh*ao; vec3 alb=vec3(.86,.89,.95);
 vec3 col=alb*(amb+L.rgb*(1.-.30*t0)*mix(1.,ao,.6));
 { vec2 g=p*21.; vec2 c=floor(g); vec3 h=h32(c); vec2 q=fract(g)-.2-h.xy*.6; float tw=pow(.5+.5*sin(uT*(.35+.5*h.x)+h.y*50.+dot(V.xz,vec2(40.,30.))),18.)*step(.60,h.z); float s=smoothstep(.045,.0,dot(q,q))*tw*exp(-max(0.,D-9.)*.10); col+=s*(L.rgb*2.4+amb*1.3); if(mh>.01){ float t2=pow(.5+.5*sin(uT*(1.6+2.6*h.x)+h.y*50.),10.)*step(.35,h.z); col+=smoothstep(.09,.0,dot(q,q))*t2*mh*uMoonC*5.; } }
 vec2 pc=(p-uPond.xy)/uPond.zw; float r=length(pc)*(1.+.06*sin(3.*atan(p.y-uPond.y,p.x-uPond.x)+1.)); float ice=smoothstep(1.03,.985,r+.05*(n2.r-.5));
 if(ice>0.){ float dust=smoothstep(.52,.74,n1.g*.6+n2.r*.55+.22*r); vec3 Ni=normalize(vec3((n2.b-.5)*.035,1.,(n2.a-.5)*.035)); vec3 R=reflect(-V,Ni); vec4 q=uVP*vec4(R,0.); vec2 su=q.xy/q.w*.5+.5; vec3 sk=textureLod(uSky,clamp(su,.004,.996),0.).rgb; float F=.10+.90*pow(clamp(1.-dot(V,Ni),0.,1.),4.);
  float cr=smoothstep(.018,.0,abs(textureLod(uNz,p*.085+.17,.7).r-.5))*.6+smoothstep(.012,.0,abs(textureLod(uNz,p*.13+.61,1.).g-.47))*.4; vec3 ic=vec3(.010,.026,.044)+uAmb*.28+uMoonC*mh*.16+L.rgb*vec3(.16,.24,.27)+sk*F*1.1; ic+=cr*(L.rgb*.20+uAmb*.18);
  float sg=length(p-uSing.xy)-uSing.z; sg=exp(-sg*sg*3.4)*uSing.w; ic+=(L.rgb+.02)*sg*(.62+2.2*cr); float fm=0.;
  { for(int i=0;i<5;i++){ if(uFish[i].w<.01) continue; vec2 q=p-uFish[i].xy; float c=cos(uFish[i].z),s=sin(uFish[i].z); vec2 l=vec2(q.x*s+q.y*c,q.x*c-q.y*s)*.74; l.y+=.050*sin(l.x*7.+uT*3.6+float(i)*2.)*smoothstep(.30,-.50,l.x); float bw=.105*sqrt(max(0.,1.-l.x*l.x/.1225))*(1.+l.x*.7); float b=smoothstep(.030,-.022,abs(l.y)-bw)*step(abs(l.x),.35); float tx=-l.x-.29; float t=smoothstep(.026,-.018,abs(l.y)-tx*.62)*smoothstep(-.01,.04,tx)*smoothstep(.25,.17,tx+abs(l.y)*-.35); vec2 fq=vec2(l.x-.08,abs(l.y)-.13); float fin=exp(-dot(fq*vec2(9.,16.),fq*vec2(9.,16.)))*.8; fm=max(fm,max(max(b,t),fin)*uFish[i].w); } }
 
  for(int i=0;i<uNL;i++){ vec3 l=uLP[i].xyz-vW; float t=dot(l,R); if(t>0.){ vec3 m=l-R*t; m.y*=.30; ic+=uLC[i]*uLP[i].w*exp(-dot(m,m)*7.)*.34/(1.+t*.22); } }
  float hd=length(p-uHole.xy)/uHole.z; float hole=smoothstep(1.,.93,hd); vec3 wt=vec3(.004,.012,.022)+sk*F*.9+L.rgb*.05; ic=mix(ic,wt,hole*uHole.w); float rim=smoothstep(.16,.0,abs(hd-1.06)); ic=mix(ic,col*1.02,max(dust*.62*(1.-hole*uHole.w)*(1.-.35*fm),rim*.8*uHole.w)); ic*=1.-.66*fm*(1.-rim); col=mix(col,ic,ice); }
 o=vec4(fog(col,D),1.); }`,
    // ---- 立体（木・動物） ----
    objV: H + SKIN + `uniform mat4 uVP; uniform float uSway,uT,uCap,uWave; out vec3 vW,vN,vO; out vec4 vC; flat out float fM;
void main(){ mat4 m=skin(); vec3 p=(m*vec4(aP,1.)).xyz; if(uSway>0.){ float k=uSway*aP.y*aP.y*.0035; p.x+=k*sin(uT*.55+p.x*.6+p.z*.3); float w=p.x-uWave; p.x+=uSway*aP.y*aP.y*.013*exp(-w*w*.10)*(1.+.35*sin(uT*5.+p.z)); } vN=mat3(m)*aN; if(uCap>0.&&aB.w<.5) p.y+=uCap*.085*smoothstep(.40,.95,normalize(vN).y); vW=p; vO=aP; vC=vec4(aC.rgb*aC.rgb,aC.a); fM=aB.w; gl_Position=uVP*vec4(p,1.); }`,
    objF: H + DOM + FOG + `in vec3 vW,vN,vO; in vec4 vC; flat in float fM; uniform sampler2D uLM,uNz,uCur; uniform vec3 uEye,uAmb,uMoonD,uMoonC; uniform vec4 uLP[6]; uniform vec3 uLC[6]; uniform int uNL; uniform float uEG,uA,uSoft,uGy,uT,uVeil,uCap,uGl; uniform vec3 uTint; out vec4 o;
void main(){ vec3 V=uEye-vW; float D=length(V); V/=D; vec3 N=normalize(vN); vec3 alb=clamp(vC.rgb,0.,1.)*uTint; float ao=clamp(vC.a,0.,1.);
 vec4 n=texture(uNz,vO.xy*1.7+vO.z*1.3),n3=texture(uNz,vO.zy*4.1+vO.x*2.); if(fM<.5){ N=normalize(N+((n.bar-.5)*.20+(n3.bar-.5)*.20)*uSoft); alb*=.92+.16*n3.r; if(uCap>0.){ float k=smoothstep(1.03-uCap*.62,1.22-uCap*.62,normalize(vN).y+(n.r-.5)*.34+(n3.r-.5)*.08)*smoothstep(.02,.35,uCap); alb*=1.-.34*k*(1.-k)*4.*uCap; alb=mix(alb,vec3(.95,.98,1.04),k*k); } }
 float X=vW.x*2.9/${Game.CX.toFixed(1)}*.5+.5; vec3 aur=texture(uCur,vec2(clamp(X,.01,.99),.75)).rgb*uA; vec4 G=texture(uLM,lmUV(vW.xz)); vec4 G2=texture(uLM,lmUV(vW.xz+N.xz*.6)); float hh=max(0.,vW.y-uGy);
 vec3 amb=uAmb*(.62+.42*N.y)+uMoonC*.040*max(0.,dot(N,uMoonD)*.7+.3)+aur*.12*(.55+.45*N.y); vec3 bounce=(G.rgb*.35+G2.rgb*.65)*(.30-.22*N.y)*exp(-hh*.75);
 vec3 lit=(amb+bounce)*ao; vec3 rim=vec3(0.); float fr=pow(clamp(1.-dot(N,V),0.,1.),2.6),spec=0.; vec3 sp=vec3(0.);
 for(int i=0;i<uNL;i++){ vec3 l=uLP[i].xyz-vW; float d2=dot(l,l); float d=sqrt(d2); l/=d; float w=1.-d2/${(LR * LR).toFixed(2)}; if(w<=0.) continue; w*=w; float nl=dot(N,l); float df=max(0.,(nl+.32)/1.32); df=mix(df,df*df,.25); float at=uLP[i].w*w/(1.+d2*.55); lit+=uLC[i]*df*at*1.15*mix(ao,1.,.35); rim+=uLC[i]*at*fr*max(0.,.35-.65*dot(V,l)+.2*nl)*1.1; vec3 hv=normalize(l+V); sp+=uLC[i]*at*pow(max(0.,dot(N,hv)),70.); }
 vec3 c=alb*lit+rim*(.35+.65*alb)*uSoft; c+=uGl*alb*vec3(.40,.50,.68)*(.035+.34*pow(clamp(1.-dot(N,V),0.,1.),1.8)); // 奥の月に照らされる毛のふち
 if(fM>.5){ if(fM<1.5){ vec3 hk=normalize(vec3(-.35,.75,.62)); c=alb*lit*.6+sp*2.2+pow(max(0.,dot(N,normalize(hk+V*.4))),90.)*(vec3(.30)+uAmb*2.+G.rgb*.9)*.55; c+=uEG*vec3(.62,.50,.30)*(.25+.75*pow(max(0.,dot(N,V)),1.5))*.62; } else c+=sp*.35; }
 float al=1.-uVeil; if(fM>.5&&fM<1.5) al=max(al,min(1.,uEG*1.4)); o=vec4(fog(c,D)*al,al); }`,
    // ---- 灯ろう ----
    lampV: H + `layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec4 aC; layout(location=3) in vec4 aB; uniform mat4 uVP,uW; uniform float uB; out vec3 vW,vN,vL; flat out float fO;
void main(){ vec3 c=(aC.rgb*aC.rgb)*2.-1.; float k=clamp(uB*1.55-aB.w/24.*1.0,0.,1.); float s=k<1.?sin(k*1.5708)*(1.+.22*sin(k*3.1416)):1.; vec3 p=c+(aP-c)*s; p.y-=(1.-s)*.10; vL=p; fO=k; vW=(uW*vec4(p,1.)).xyz; vN=mat3(uW)*aN; gl_Position=uVP*vec4(vW,1.); }`,
    lampF: H + DOM + FOG + `in vec3 vW,vN,vL; flat in float fO; uniform sampler2D uLM,uNz; uniform vec3 uEye,uAmb,uCol; uniform float uI,uK,uFh; out vec4 o;
void main(){ vec4 n=texture(uNz,vL.xz*2.3+vL.y*1.9); if(fO<.02) discard; vec3 V=uEye-vW; float D=length(V); V/=D; vec3 N=normalize(vN); N=normalize(N+(n.bar-.5)*.35); vec3 f=vec3(0.,uFh,0.)-vL; float d=length(f); f/=d; float nl=dot(N,f); vec4 G=texture(uLM,lmUV(vW.xz));
 vec3 c=vec3(.88,.91,.97)*(uAmb*(.66+.40*N.y)+G.rgb*.06); vec3 warm=uCol;
 if(uK<.5){ float in_=max(0.,nl)*1.5/(.10+d*d*7.); float tr=exp(-d*3.6)*(.62+.38*nl)*1.05; c+=warm*uI*(in_*.75+tr*vec3(1.05,.80,.58)*1.25); }
 else if(uK<1.5){ float fr=pow(clamp(1.-abs(dot(N,V)),0.,1.),2.); c=c*.55+warm*uI*(exp(-d*3.2)*1.25+fr*.42*exp(-d*1.2)+max(0.,nl)*.30/(.12+d*d*6.)); c+=pow(max(0.,dot(reflect(-V,N),normalize(vec3(.2,.8,.5)))),30.)*(uAmb*2.+warm*uI*.25); }
 else { float b=pow(max(0.,dot(N,V)),1.2); c=c*.45+warm*uI*(.32+.95*b)*(.88+.12*sin(vL.y*62.)); }
 o=vec4(fog(c,D),1.); }`,
    // ---- 光の粒・湯気・結晶など（加算の板） ----
    sprV: H + `layout(location=0) in vec2 aQ; layout(location=1) in vec4 iP; layout(location=2) in vec4 iS; layout(location=3) in vec4 iC; uniform mat4 uVP; uniform vec3 uRt,uUp,uEye; out vec2 q; flat out vec4 c; flat out vec2 k;
void main(){ q=aQ; c=iC; k=vec2(iS.z,iS.w); vec3 p=iP.xyz; vec3 v=normalize(uEye-p); p+=v*iP.w; float r=iS.z<2.5?0.:iS.w; vec2 a=vec2(cos(r)*aQ.x-sin(r)*aQ.y,sin(r)*aQ.x+cos(r)*aQ.y)*iS.xy; gl_Position=uVP*vec4(p+uRt*a.x+uUp*a.y,1.); }`,
    sprF: H + `in vec2 q; flat in vec4 c; flat in vec2 k; uniform sampler2D uNz,uAt; out vec4 o;
void main(){ float r=length(q); vec2 gx=dFdx(q)*vec2(.125,.25),gy=dFdy(q)*vec2(.125,.25); if(k.x<.5){ float g=max(0.,1.-r); o=vec4(c.rgb*c.a*(g*g*g*.75+.25*exp(-r*r*18.)*step(r,1.)),0.); }
 else if(k.x<1.5){ float n=textureLod(uNz,q*.16+k.y,1.).r; float g=smoothstep(1.,.1,r+(n-.5)*.7)*smoothstep(1.,.6,r); o=vec4(c.rgb*c.a*g,0.); }
 else if(k.x<2.5){ float g=exp(-q.x*q.x*9.)*smoothstep(-1.,.55,q.y)*smoothstep(1.,.82,q.y); o=vec4(c.rgb*c.a*g*g,0.); }
 else { float v=k.x-3.; vec2 a=(q*.5+.5+vec2(mod(v,4.),floor(v/4.)))*vec2(.25,.5); vec4 t=textureGrad(uAt,a,gx,gy); o=vec4(c.rgb*c.a*(t.r*1.15+t.g*.16),0.); } }`,
    // ---- ふる雪 ----
    snowV: H + DOM + `layout(location=0) in vec4 aS; uniform mat4 uVP; uniform vec3 uEye; uniform float uFall,uT,uPx,uA,uWave; uniform int uNL; uniform vec4 uLP[${MAXL}]; uniform vec3 uLC[${MAXL}]; uniform vec3 uAmb,uAur; out vec3 c;
void main(){ vec3 p=vec3(aS.x*27.-13.5,0.,aS.z*24.-17.5); float sp=.75+.6*aS.w; p.y=mod(aS.y*7.5-uFall*sp,7.5)+max(0.,3.-p.z)*.13-.4; p.x+=sin(uT*.45*sp+aS.w*40.)*.28; p.z+=cos(uT*.37*sp+aS.y*40.)*.22; { float w=p.x-uWave; p.x+=1.1*exp(-w*w*.12); } vec4 q=uVP*vec4(p,1.); vec3 l=uAmb*.55+uAur; for(int i=0;i<uNL;i++){ vec3 d=uLP[i].xyz-p; float d2=dot(d,d); if(d2<9.) { float w=1.-d2/9.; l+=uLC[i]*uLP[i].w*w*w*.95/(1.+d2*.9); } } float y=(p.y-max(0.,3.-p.z)*.13+.4)/7.5; c=l*smoothstep(0.,.06,y)*smoothstep(1.,.85,y)*(.5+.5*aS.w); gl_Position=q; gl_PointSize=clamp(uPx*(.030+.032*aS.w)/q.w,1.5,14.); }`,
    snowF: H + `in vec3 c; out vec4 o; void main(){ vec2 q=gl_PointCoord*2.-1.; float r=dot(q,q); o=vec4(c*max(0.,1.-r)*1.25,0.); }`,
    // ---- 星と星座 ----
    starV: H + `layout(location=0) in vec4 aS; layout(location=1) in vec4 aT; uniform mat4 uVP; uniform float uT,uN,uPx; uniform vec4 uTch; out vec4 c; void main(){ float az=aS.x,el=aS.y; vec3 d=vec3(sin(az)*cos(el),sin(el),-cos(az)*cos(el)); vec4 q=uVP*vec4(d,0.); float on=aT.w<0.?1.:smoothstep(aT.w-.03,aT.w+.03,uN); float dd=(az-uTch.x)*(az-uTch.x)+(el-uTch.y)*(el-uTch.y); float tw=.78+.22*sin(uT*(.5+aS.w)+aS.w*70.); c=vec4(aT.rgb*(on*aS.z*tw+uTch.z*exp(-dd*170.)*(.25+.75*aS.z)*.9),1.); gl_Position=vec4(q.xy,q.w*.9995,q.w); gl_PointSize=uPx*(1.4+3.4*aS.z); }`,
    starF: H + `in vec4 c; out vec4 o; void main(){ vec2 q=gl_PointCoord*2.-1.; float r=dot(q,q); o=vec4(c.rgb*(exp(-r*7.)+.10*max(0.,1.-r)),0.); }`,
    lineV: H + `layout(location=0) in vec2 aQ; layout(location=1) in vec4 iA; layout(location=2) in vec4 iB; uniform mat4 uVP; uniform vec2 uRes; out float a,s; vec3 D(vec2 p){return vec3(sin(p.x)*cos(p.y),sin(p.y),-cos(p.x)*cos(p.y));} void main(){ vec4 p=uVP*vec4(D(iA.xy),0.),q=uVP*vec4(D(mix(iA.xy,iA.zw,iB.x)),0.); vec2 u=p.xy/p.w,v=q.xy/q.w; vec2 d=normalize((v-u)*uRes+1e-5); vec2 n=vec2(-d.y,d.x)*iB.y/uRes; vec2 r=mix(u,v,aQ.x*.5+.5)+n*aQ.y; s=aQ.y;a=iB.z; gl_Position=vec4(r,.9994,1.); }`,
    lineF: H + `in float a,s; uniform vec3 uC; out vec4 o; void main(){o=vec4(uC*a*exp(-s*s*3.5),0.);}`,
    // ---- にじみと仕上げ ----
    downF: H + `in vec2 uv; uniform sampler2D uS; uniform vec2 uD; out vec4 o; void main(){ vec3 c=ok(texture(uS,uv+uD*vec2(-.5,-.5)).rgb)+ok(texture(uS,uv+uD*vec2(.5,-.5)).rgb)+ok(texture(uS,uv+uD*vec2(-.5,.5)).rgb)+ok(texture(uS,uv+uD*vec2(.5,.5)).rgb); o=vec4(min(c*.25,vec3(6.)),1.); }`,
    upF: H + `in vec2 uv; uniform sampler2D uS; uniform vec2 uD; uniform float uW; out vec4 o; void main(){ vec3 c=texture(uS,uv+vec2(-uD.x*2.,0.)).rgb+texture(uS,uv+vec2(uD.x*2.,0.)).rgb+texture(uS,uv+vec2(0.,uD.y*2.)).rgb+texture(uS,uv+vec2(0.,-uD.y*2.)).rgb+2.*(texture(uS,uv+uD*vec2(-1.,1.)).rgb+texture(uS,uv+uD).rgb+texture(uS,uv-uD).rgb+texture(uS,uv+uD*vec2(1.,-1.)).rgb); o=vec4(c/12.*uW,1.); }`,
    outF: H + `in vec2 uv; uniform sampler2D uS,uBl; uniform float uFade,uT,uEx; out vec4 o;
float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void main(){ vec3 c=ok(texture(uS,uv).rgb),b=texture(uBl,uv).rgb; c=mix(c,b,.13)+b*.05; vec2 q=uv-.5; c*=1.-dot(q,q)*.62; c*=uEx; c=mix(c,vec3(.0035,.0060,.0135),uFade);
 c=c*(1.+c*.12)/(1.+c*.78); vec3 s=mix(12.92*c,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c)); float n=h12(gl_FragCoord.xy+fract(uT)*61.)+h12(gl_FragCoord.yx+fract(uT*.7)*37.+9.)-1.; o=vec4(s+n/255.,1.); }`
  };
})();
