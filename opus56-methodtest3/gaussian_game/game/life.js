// 小さな生きものと水：雫・受けた水の玉・蝶・花びら。ガウスの並びの間に、奥行きの順に差しこんで描く
'use strict';
const IV=`#version 300 es
${GLSL_COM}${OKL}
layout(location=0) in vec3 g; // 面（-1 左の翅・1 右の翅・0 胴）, u, v
layout(location=1) in vec4 a0; layout(location=2) in vec4 a1; layout(location=3) in vec4 a2; layout(location=4) in vec4 a3; layout(location=5) in vec4 a4;
uniform mat4 V; uniform vec4 P; uniform vec2 VP; uniform vec3 eye; uniform sampler3D PB0,PB1,PB2,PB3; uniform vec3 pLo,pHi; uniform float flipY;
out vec2 q; out vec3 nW,pW; flat out vec4 K; flat out vec3 cA,cB,amb0,sv0; flat out vec4 fr; out vec3 sx,sy,sz_;
vec3 qr(vec4 r,vec3 v){return v+2.*cross(r.xyz,cross(r.xyz,v)+r.w*v);}
void main(){ float kind=a0.w; vec3 p=a0.xyz; float S=a2.x; vec3 w; nW=vec3(0,1,0); sx=vec3(1,0,0);sy=vec3(0,1,0);sz_=vec3(0,0,1); q=g.yz; K=vec4(kind,a2.y,a2.z,a2.w); cA=a3.xyz;cB=a4.xyz; fr=vec4(a1.w,a3.w,a4.w,0.);
 vec3 u=clamp((p-pLo)/(pHi-pLo),0.,1.);vec3 d=vec3(textureSize(PB0,0));u=(u*(d-1.)+.5)/d;vec4 t0=textureLod(PB0,u,0.),t1=textureLod(PB1,u,0.),t2=textureLod(PB2,u,0.);amb0=t0.rgb*mood.rgb;sv0=vec3(t0.w,t1.w,t2.w);
 if(kind<.5||kind>2.5){ // 雫（0）と小さな照り（3）：こちらを向いた板
  if(g.x>-.5){gl_Position=vec4(0,0,2,1);return;}
  vec3 z=normalize(eye-p); vec3 up=length(a1.xyz)>.01?normalize(a1.xyz):vec3(0,1,0); vec3 y=normalize(up-z*dot(up,z)+vec3(0,1e-5,0)); vec3 x=cross(y,z); vec2 k=(g.yz*2.-1.); float st=1.+max(a1.w,0.)*length(up-z*dot(up,z)); q=k*1.06; w=p+(x*k.x*1.06+y*k.y*1.06*st)*S; sx=x;sy=y;sz_=z;
 } else if(kind<1.5){ // 蝶
  vec4 r=a1; vec3 X=qr(r,vec3(1,0,0)),Y=qr(r,vec3(0,1,0)),Z=qr(r,vec3(0,0,1));
  if(abs(g.x)>.5){ vec2 l=vec2(g.y*1.04,g.z*2.-1.); float an=a2.y-.30*l.x*cos(a2.w)*a3.w; float c=cos(an),s=sin(an); vec3 o=X*(g.x*l.x*c)+Y*(l.x*s)+Z*l.y*.92; vec3 n=normalize(Y*c-X*(g.x*s)); w=p+o*S; nW=n; q=vec2(l.x,l.y); }
  else { vec3 z=normalize(eye-p); vec3 x=normalize(cross(Z,z)+vec3(1e-4)); vec2 l=vec2((g.y*2.-1.)*.20,mix(-.62,.95,g.z)); w=p+(x*l.x+Z*l.y+Y*.02+Y*max(l.y-.42,0.)*.45)*S; q=vec2(l.x,l.y+9.); nW=normalize(z+Y*.4); }
 } else { // 花びら
  if(g.x>-.5){gl_Position=vec4(0,0,2,1);return;} vec4 r=a1; vec2 k=g.yz*2.-1.; vec3 o=vec3(k.x*.72,(k.x*k.x*.30+k.y*k.y*.22+k.y*.10)*a2.y,k.y); vec3 n=normalize(vec3(-k.x*.60*a2.y,1.,-(k.y*.44+.1)*a2.y)); w=p+qr(r,o)*S; nW=qr(r,n); q=k; }
 pW=w; vec3 c=(V*vec4(w,1)).xyz; const float F0=60.; gl_Position=vec4(c.xy*P.xy/(VP*.5),-c.z*(F0+P.z)/(F0-P.z)-2.*F0*P.z/(F0-P.z),-c.z); }`;
const IF=`#version 300 es
${GLSL_COM}${OKL}
in vec2 q; in vec3 nW,pW; flat in vec4 K; flat in vec3 cA,cB,amb0,sv0; flat in vec4 fr; in vec3 sx,sy,sz_; out vec4 o; uniform vec3 eye;
void main(){ vec3 v=normalize(eye-pW); vec3 S=sunC0*sunK*sv0; vec3 c; float al; float kind=K.x;
 if(kind<.5){ // 雫：レンズのように、向こうの景色が逆さに映る
  float t=K.w; float y=q.y; float ww=sqrt(max(1.-y*y,0.))*mix(1.,mix(1.,.5-.5*y,.92)*1.18,t); float x=q.x/max(ww,.02); float e=1.-abs(x); float px=fwidth(x)+1e-4; al=smoothstep(0.,px*1.5,e)*step(abs(y),1.); if(al<=0.)discard;
  vec3 n0=vec3(x*sqrt(max(1.-y*y,0.)),y,sqrt(max((1.-x*x)*(1.-y*y),0.))); vec3 n=normalize(sx*n0.x+sy*n0.y+sz_*n0.z); float nv=clamp(n0.z,0.,1.);
  vec3 rf=refract(-v,n,.75); rf=normalize(rf-n*.55); c=max(env(rf,.18),env(normalize(rf+vec3(0,.55,0)),.45)*.70)*vec3(.94,1.02,1.05)*(.72+.28*nv); // 暗い床や葉の前でも水に見えるよう、空の明るさを芯に集める
  {vec3 wn=env(normalize(vec3(rf.x,abs(rf.y)*.6+.18,rf.z)),.14)*vec3(.80,1.0,1.10)*(.78+.30*(1.-nv)); float L=dot(c,vec3(.25,.6,.15)),M=dot(wn,vec3(.25,.6,.15)); c=mix(c,wn,.85*smoothstep(.95,.35,L/max(M,.02)));}
  float F=.03+.97*pow(1.-nv,4.); c=mix(c,env(reflect(-v,n),.05)*1.05,F*.8);
  float li=dot(n,normalize(v+sunD)); c+=sunC0*(.25+.75*sunK)*smoothstep(.955,.985,li)*.95; c+=S*pow(max(dot(-v+n*.0,sunD)*.0+dot(-n,sunD),0.),3.)*.18*(1.-F); al*=mix(.80,1.,pow(1.-nv,1.5)); al*=K.z;
 } else if(kind<1.5){ // 蝶の翅：前翅と後翅を角度の式で形づくる
  if(q.y>5.){ vec2 b=vec2(q.x,q.y-9.); float y=b.y; float w0=.034*sqrt(max(1.-pow((y+.12)/.44,2.),0.)); float th=.044*sqrt(max(1.-pow((y-.20)/.17,2.),0.)); float hd=.036*sqrt(max(1.-pow((y-.40)/.075,2.),0.)); float w=max(w0,max(th,hd)); float e=w-abs(b.x); float px=fwidth(b.x)+1e-4; float a=smoothstep(-px*.5,px*.7,e)*step(.001,w); float ay=(y-.43)/.44; float cx=.030+.135*pow(max(ay,0.),1.25); float an=smoothstep(max(.0075,px*1.1),px*.2,abs(abs(b.x)-cx))*step(0.,ay)*step(ay,1.); float kn=smoothstep(.017+px,.017-px,length(vec2(abs(b.x)-.165,y-.87))); a=max(a,max(an*.75,kn*.9)); if(a<.02)discard; vec3 al0=mix(mix(cB,lch(.55,.05,60.),.35)*.8,mix(cA,lch(.80,.05,70.),.4),smoothstep(.0,.030,w-abs(b.x))); al0=mix(al0,al0*.80,smoothstep(.2,.9,sin(y*46.))*step(y,.02)); c=al0*(amb0*1.1+S*.35); al=a*K.z; }
  else { float r=length(q); float th=atan(q.y,q.x); float d1=(th-.66)*1.20,d2=(th+.74)*1.28; float r1=1.05*pow(max(cos(d1),0.),.62)*(1.-.10*pow(max(-d1,0.),2.)),r2=.80*pow(max(cos(d2),0.),.52)*(1.+.035*cos(th*17.)); float f1=r/max(r1,.02),f2=r/max(r2,.02); float f=min(f1,f2); bool fore=f1<f2; float px=fwidth(f)+1e-4; al=smoothstep(1.+px*.6,1.-px*.9,f); if(al<.02)discard;
   float rr=fore?f1:f2; float edge=smoothstep(.70,.90,rr); float vein=pow(abs(sin(th*(fore?8.5:10.)+(fore?.3:.9))),18.); vec3 base=mix(cA*1.10,cA,smoothstep(.0,.6,rr)); base=mix(base,mix(cA,cB,.55),smoothstep(.42,.86,rr)*.7); base=mix(base,cB,edge*.88); base=mix(base,cB,vein*.20*smoothstep(.12,.4,rr)); float dots=smoothstep(.40,.72,abs(sin(th*(fore?8.5:10.)+(fore?.3:.9))))*0.; float da=(fore?8.5:10.)*th+(fore?.3:.9); vec2 dp=vec2(cos(da)*.16,rr-.875); float dt=smoothstep(.034,.018,length(dp*vec2(.62,1.))); base=mix(base,mix(cA,vec3(1.),.45)*1.05,dt*edge*.8); float ey=smoothstep(.105,.085,length(q-(fore?vec2(.56,.40):vec2(.40,-.34)))); base=mix(base,cB*.9,ey*.45*K.w*0.+ey*.30);
   vec3 n=normalize(nW); if(dot(n,v)<0.)n=-n; float nl=dot(n,sunD); vec3 A=mix(amb0,vec3(dot(amb0,vec3(.3,.5,.2))),.45)*1.25; c=base*(A+S*.95*(max(nl,0.)*.8+max(-nl,0.)*.75+.08)); vec3 h=normalize(v+sunD); c+=S*pow(max(dot(n,h),0.),30.)*.08; c+=env(reflect(-v,n),.5)*.05*pow(1.-max(dot(n,v),0.),2.); al*=K.z*mix(.95,.98,edge); }
 } else if(kind<2.5){ // 花びら
  float y=q.y; float w=sqrt(max(1.-pow(abs(y),2.6),0.))*mix(.58,1.,smoothstep(-1.,.35,y)); float notch=.16*smoothstep(.35,.0,abs(q.x))*smoothstep(.55,1.,y); float e=min(w-abs(q.x),1.-notch-y); float px=fwidth(q.x)+fwidth(q.y); al=smoothstep(0.,px*.8+1e-4,e); if(al<.02)discard; vec3 base=mix(cB,cA,smoothstep(-1.,.4,y)); base*=1.-.10*pow(abs(sin(q.x*9.)),6.); vec3 n=normalize(nW); if(dot(n,v)<0.)n=-n; float nl=dot(n,sunD); vec3 A=mix(amb0,vec3(dot(amb0,vec3(.3,.5,.2))),.35)*1.2; c=base*(A+S*.95*(max(nl,0.)*.75+max(-nl,0.)*.6+.06)); al*=K.z;
 } else { // 照り：ふわりとした点
  float r=length(q); float g=max(1.-r*r,0.); g=g*g*g; al=0.; c=cA*g*K.z*(amb0+S*.5); o=vec4(c,0.); return; }
 float ds=distance(pW,eye); float hz=1.-exp(-max(ds-1.2,0.)*.006); c=mix(c,hazeC(-v),hz); o=vec4(c*al,al); }`;
// 両手に受けた水の玉：手のひらが水ごしに曲がって見える
const OV=`#version 300 es
layout(location=0) in vec2 corner; uniform mat4 V; uniform vec4 P; uniform vec2 VP; uniform vec4 orb; uniform vec3 eye; out vec2 q; out vec3 cx,cy,cz,pc; void main(){ vec3 z=normalize(eye-orb.xyz),x=normalize(cross(vec3(0,1,0),z)),y=cross(z,x); cx=x;cy=y;cz=z; q=corner*1.22; vec3 w=orb.xyz+(x*q.x+y*q.y)*orb.w; vec3 c=(V*vec4(w,1)).xyz; pc=c; const float F0=60.; gl_Position=vec4(c.xy*P.xy/(VP*.5),-c.z*(F0+P.z)/(F0-P.z)-2.*F0*P.z/(F0-P.z),-c.z); }`;
const OF=`#version 300 es
${GLSL_COM}${OKL}${NOISE}
in vec2 q; in vec3 cx,cy,cz,pc; out vec4 o; uniform vec4 orb,P; uniform vec2 VP; uniform vec3 eye; uniform sampler2D PR; uniform float wob,fillK; uniform mat4 V;
void main(){ vec2 p=q; float an=atan(p.y,p.x); float wb=1.+wob*(.055*sin(an*2.+time*9.)+.035*sin(an*3.-time*12.7)); p.y*=mix(1.10,1.02,fillK); p/=wb; float r2=dot(p,p); if(r2>1.)discard; float z=sqrt(1.-r2); vec3 n=normalize(cx*p.x+cy*p.y+cz*z); n=normalize(n+.035*vec3(vn(vec3(p*3.,time*.6)),vn(vec3(p*3.+7.,time*.6)),0.)); vec3 v=normalize(eye-(orb.xyz+(cx*p.x+cy*p.y+cz*z)*orb.w)); float nv=max(dot(n,v),0.);
 float dz=pc.z+z*orb.w*.98; const float F0=60.; float nd=((-dz*(F0+P.z)-2.*F0*P.z)/(F0-P.z))/(-dz); gl_FragDepth=nd*.5+.5;
 vec2 su=gl_FragCoord.xy/VP; vec2 rp=orb.w*P.xy/(-pc.z)/VP; vec2 us=su-p*rp*(1.35*(1.-z)+.25); vec4 pr=texture(PR,clamp(us,.001,.999)); vec4 pr2=texture(PR,clamp(us+p*rp*.10,.001,.999)); pr.r=mix(pr.r,pr2.r,.5);
 vec3 rf=normalize(refract(-v,n,.75)-n*.5); vec3 bg=env(rf,.10)*.95; vec3 c=pr.rgb+bg*pr.a; vec3 wn=env(normalize(vec3(rf.x,abs(rf.y)*.6+.18,rf.z)),.14); c=mix(c,wn*vec3(.80,1.0,1.10),mix(.80,.50,z*z)*smoothstep(-1.3,.3,-p.y+.35)); c*=mix(vec3(.80,.95,1.02),vec3(1.),pow(z,.6)); 
 float F=.025+.975*pow(1.-nv,4.2); c=mix(c,env(reflect(-v,n),.04)*1.1,F*.85); c*=mix(.80,1.,smoothstep(0.,.45,z));
 vec3 S=sunC0*(.30+.70*sunK); float cs=max(dot(-n,sunD),0.); c+=S*lch(.93,.05,200.)*pow(cs,2.5)*.30*(1.-F); vec3 h=normalize(v+sunD); c+=S*smoothstep(.982,.994,dot(n,h))*1.1; vec3 h2=normalize(v+normalize(vec3(.4,.8,.5))); c+=vec3(.8,.9,.95)*smoothstep(.975,.99,dot(n,h2))*.35; float ed=smoothstep(1.,.93,r2); o=vec4(min(c,vec3(5.))*ed,ed); }`;
const MAXI=420,FL=20;
class Life{
  constructor(E,PM){this.E=E;this.PM=PM;const g=this.g=E.g;this.p=E.prog(IV,IF);this.po=E.prog(OV,OF);this.shadow=PM.shadow;this.items=new Float32Array(MAXI*FL);this.buf=new Float32Array(MAXI*FL);this.n=0;this.dep=new Float32Array(MAXI);this.ord=[];this.orb=null;this.wob=0;this.fillK=0;this.cuts=[];
    const vx=[],ix=[];for(const s of[-1,1]){const b=vx.length/3,N=6;for(let j=0;j<=N;j++)for(let i=0;i<=N;i++)vx.push(s,i/N,j/N);for(let j=0;j<N;j++)for(let i=0;i<N;i++){const a=b+j*(N+1)+i;ix.push(a,a+1,a+N+1,a+N+1,a+1,a+N+2);}}{const b=vx.length/3;vx.push(0,0,0,0,1,0,0,0,1,0,1,1);ix.push(b,b+1,b+2,b+2,b+1,b+3);}
    this.va=g.createVertexArray();g.bindVertexArray(this.va);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array(vx),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,3,g.FLOAT,false,0,0);g.bindBuffer(g.ELEMENT_ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ELEMENT_ARRAY_BUFFER,new Uint16Array(ix),g.STATIC_DRAW);this.ni=ix.length;
    this.ib=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,this.ib);g.bufferData(g.ARRAY_BUFFER,MAXI*FL*4,g.DYNAMIC_DRAW);for(let l=1;l<6;l++){g.enableVertexAttribArray(l);g.vertexAttribPointer(l,4,g.FLOAT,false,FL*4,(l-1)*16);g.vertexAttribDivisor(l,1);}g.bindVertexArray(null);}
  clear(){this.n=0;}
  // 種類 0 雫 1 蝶 2 花びら 3 照り
  add(kind,p,rot,size,k1,alpha,k2,cA,k3,cB,k4){if(this.n>=MAXI)return;const d=this.items,o=this.n++*FL;d[o]=p[0];d[o+1]=p[1];d[o+2]=p[2];d[o+3]=kind;d[o+4]=rot[0];d[o+5]=rot[1];d[o+6]=rot[2];d[o+7]=rot[3];d[o+8]=size;d[o+9]=k1;d[o+10]=alpha;d[o+11]=k2;d[o+12]=cA[0];d[o+13]=cA[1];d[o+14]=cA[2];d[o+15]=k3||0;const b=cB||cA;d[o+16]=b[0];d[o+17]=b[1];d[o+18]=b[2];d[o+19]=k4||0;}
  // 並べ替え役へ渡す区切りの奥行き（奥 → 手前）。姫の区切りは必ず入れる
  plan(c){const V=c.V,D=[];for(let i=0;i<this.n;i++){const o=i*FL,a=this.items;const d=-(V[2]*a[o]+V[6]*a[o+1]+V[10]*a[o+2]+V[14]);if(d>.05)D.push(d);}const r=this.PM.root;const pd=-(V[2]*r[0]+V[6]*1+V[10]*r[2]+V[14])+.55;D.sort((a,b)=>b-a);const cut=[];for(const d of D){const l=cut[cut.length-1];if(l===undefined||l-d>Math.max(.10,.05*l))cut.push(d);if(cut.length>=11)break;}cut.push(pd);cut.sort((a,b)=>b-a);return{cut,pi:cut.indexOf(pd)};}
  setCuts(c){this.cuts=c.cut;this.pi=c.pi;}
  bindI(E,c){const g=this.g,u=E.common(this.p,c);for(let i=0;i<4;i++)E.bindT(u,'PB'+i,E.prb[i],1+i,g.TEXTURE_3D);g.uniform3fv(u.pLo,E.pLo);g.uniform3fv(u.pHi,E.pHi);g.bindVertexArray(this.va);g.disable(g.CULL_FACE);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.enable(g.DEPTH_TEST);g.depthMask(false);g.depthFunc(g.LEQUAL);return u;}
  draw(E,c,a,b){if(b<=a)return;const g=this.g;this.bindI(E,c);g.bindBuffer(g.ARRAY_BUFFER,this.ib);for(let l=1;l<6;l++)g.vertexAttribPointer(l,4,g.FLOAT,false,FL*4,(l-1)*16+a*FL*4);g.drawElementsInstanced(g.TRIANGLES,this.ni,g.UNSIGNED_SHORT,0,b-a);}
  prepare(E,c){this.PM.prepare(E,c);const V=c.V,a=this.items,N=this.n,o=this.ord;o.length=N;for(let i=0;i<N;i++){const k=i*FL;this.dep[i]=-(V[2]*a[k]+V[6]*a[k+1]+V[10]*a[k+2]+V[14]);o[i]=i;}o.sort((x,y)=>this.dep[y]-this.dep[x]);for(let i=0;i<N;i++)this.buf.set(a.subarray(o[i]*FL,o[i]*FL+FL),i*FL);const g=this.g;g.bindBuffer(g.ARRAY_BUFFER,this.ib);g.bufferSubData(g.ARRAY_BUFFER,0,this.buf,0,N*FL);
    // 区切り i の段には「区切り i より奥、区切り i+1 以遠」の物を入れる
    this.seg=[];let q=0;for(let i=0;i<this.cuts.length;i++){const lim=i+1<this.cuts.length?this.cuts[i+1]:-1e9;const s=q;while(q<N&&this.dep[o[q]]>lim+(i+1<this.cuts.length?.02:0))q++;this.seg.push([s,q]);}}
  mirror(E,m){this.PM.mirror(E,m);if(this.n)this.draw(E,m,0,this.n);}
  layer(E,c,i){if(i===this.pi){this.PM.near(E,c);this.drawOrb(E,c);}const s=this.seg[i];if(s)this.draw(E,c,s[0],s[1]);}
  drawOrb(E,c){const b=this.orb;if(!b||b[3]<.004||this.PM.depth<-.8)return;const g=this.g,u=E.common(this.po,c);E.bindT(u,'PR',E.pr.t,1);g.uniform4fv(u.orb,b);g.uniform1f(u.wob,this.wob);g.uniform1f(u.fillK,this.fillK);g.bindVertexArray(E.qv);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.enable(g.DEPTH_TEST);g.depthMask(true);g.depthFunc(g.LEQUAL);g.drawArrays(g.TRIANGLE_STRIP,0,4);g.depthMask(false);}
}
// ---- 四元数の道具 ----
const Q={ax:(x,y,z,a)=>{const s=Math.sin(a/2);return[x*s,y*s,z*s,Math.cos(a/2)];},mul:(a,b)=>[a[3]*b[0]+a[0]*b[3]+a[1]*b[2]-a[2]*b[1],a[3]*b[1]-a[0]*b[2]+a[1]*b[3]+a[2]*b[0],a[3]*b[2]+a[0]*b[1]-a[1]*b[0]+a[2]*b[3],a[3]*b[3]-a[0]*b[0]-a[1]*b[1]-a[2]*b[2]],ypr:(y,p,r)=>Q.mul(Q.ax(0,1,0,y),Q.mul(Q.ax(1,0,0,p),Q.ax(0,0,1,r)))};
