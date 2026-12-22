/* ============ 部屋と小物 ============ */
class Mesh{constructor(){this.p=[];this.n=[];this.c=[];this.m=[];this.i=[]}
 grid(f,nu,nv,col,mat,wrapN,flip){const b=this.p.length/3,e=1e-3;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const u=i/nu,v=j/nv,p=f(u,v);
   const u0=clamp(u,e,1-e),v0=clamp(v,e,1-e),du=sub(f(u0+e,v0),f(u0-e,v0)),dv=sub(f(u0,v0+e),f(u0,v0-e));let n=norm(cross(du,dv));if(flip)n=mul(n,-1);this.p.push(...p);this.n.push(...n);this.c.push(...(typeof col==='function'?col(u,v,p):col));this.m.push(mat)}
  for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=b+j*(nu+1)+i,c=a+nu+1;this.i.push(a,a+1,c,a+1,c+1,c)}return this}
 sph(c,r,col,mat=0,nu=24,nv=16,e1=1,e2=1){const s=(x,e)=>Math.sign(x)*Math.pow(abs(x),e);return this.grid((u,v)=>{const a=u*TAU,b=(v-.5)*PI;return[c[0]+r[0]*s(cos(b),e1)*s(cos(a),e2),c[1]+r[1]*s(sin(b),e1),c[2]-r[2]*s(cos(b),e1)*s(sin(a),e2)]},nu,nv,col,mat)}
 lathe(c,pr,col,mat=0,nu=32){const n=pr.length-1;return this.grid((u,v)=>{const t=v*n,i=min(n-1,floor(t)),f=t-i,r=lerp(pr[i][0],pr[i+1][0],f),y=lerp(pr[i][1],pr[i+1][1],f),a=u*TAU;return[c[0]+r*cos(a),c[1]+y,c[2]-r*sin(a)]},nu,n*3,col,mat)}
 box(c,h,r,col,mat=0,yaw=0,rx=0){const M=mm(T4(...c),mm(RY(yaw),RX(rx)));for(let ax=0;ax<3;ax++)for(const s of[1,-1]){const a=(ax+1)%3,b=(ax+2)%3,ts=q=>[-h[q],-h[q]+r*.4,-h[q]+r,0,h[q]-r,h[q]-r*.4,h[q]],A=ts(a),B_=ts(b),st=this.p.length/3;
   for(let j=0;j<7;j++)for(let i=0;i<7;i++){const p=[0,0,0];p[ax]=s*h[ax];p[a]=A[i];p[b]=B_[j];const q=p.map((v,k)=>clamp(v,-h[k]+r,h[k]-r)),n=norm(sub(p,q)),w=add(q,mul(n,r));this.p.push(...mp(M,w));this.n.push(...md(M,n));this.c.push(...col);this.m.push(mat)}
   for(let j=0;j<6;j++)for(let i=0;i<6;i++){const q=st+j*7+i;s>0?this.i.push(q,q+1,q+7,q+1,q+8,q+7):this.i.push(q,q+7,q+1,q+1,q+7,q+8)}}return this}
 tube(f,n,r,col,mat=0,k=8){const R=typeof r==='function'?r:()=>r;const b=this.p.length/3;for(let i=0;i<=n;i++){const t=i/n,p=f(t),d=norm(sub(f(min(1,t+.01)),f(max(0,t-.01)))),x=norm(cross(abs(d[1])>.9?[1,0,0]:[0,1,0],d)),y=cross(d,x);for(let j=0;j<=k;j++){const a=j/k*TAU,q=add(mul(x,cos(a)),mul(y,sin(a)));this.p.push(...add(p,mul(q,R(t))));this.n.push(...q);this.c.push(...col);this.m.push(mat)}}
  for(let i=0;i<n;i++)for(let j=0;j<k;j++){const a=b+i*(k+1)+j,c=a+k+1;this.i.push(a,a+1,c,a+1,c+1,c)}return this}
 vao(){return vao([[new Float32Array(this.p),3,0],[new Float32Array(this.n),3,1],[new Float32Array(this.c),3,2],[new Float32Array(this.m),1,3]],new Uint32Array(this.i))}}
const WZ=-2.45;
const BOX={c:[-1.78,.35,-.62],h:[.52,.35,.36],yaw:.22},POUF={c:[1.78,.30,-.62],r:[.60,.335,.50]};
const OBST=[{x:-1.78,z:-.62,r:.80},{x:1.78,z:-.62,r:.80}];
const BULBS=[];
function buildRoom(){const m=new Mesh();
 m.grid((u,v)=>[lerp(-9,9,u),0,lerp(6,WZ,v)],2,2,[1,1,1],1);
 m.grid((u,v)=>{const a=u*TAU,r=v;return[cos(a)*2.55*r,.012+.012*sst(1,.96,r),.12-sin(a)*1.62*r]},72,12,[1,1,1],2,0,true);
 // 壁（窓の穴はかぶせて表現）
 m.grid((u,v)=>[lerp(-9,9,u),lerp(0,5.5,v),WZ],2,2,[1,1,1],3);
 m.box([0,.13,WZ+.03],[9,.13,.03],.02,[.97,.93,.88]);
 // 窓
 const wx=.35,wy=1.92,ww=.98,wh=.80;m.grid((u,v)=>[wx+lerp(-ww,ww,u),wy+lerp(-wh,wh,v),WZ+.012],1,1,[1,1,1],6);
 const fr=[.98,.95,.90];for(const s of[1,-1]){m.box([wx+s*ww,wy,WZ+.05],[.055,wh+.05,.05],.018,fr);m.box([wx,wy+s*wh,WZ+.05],[ww+.05,.055,.05],.018,fr)}m.box([wx,wy,WZ+.04],[.028,wh,.03],.01,fr);m.box([wx,wy+.12,WZ+.04],[ww,.028,.03],.01,fr);
 m.box([wx,wy-wh-.09,WZ+.12],[ww+.16,.035,.13],.02,fr);
 // カーテン
 for(const s of[1,-1])m.grid((u,v)=>{const y=lerp(wy-wh-.42,wy+wh+.16,v),g=lerp(1,.62,Math.pow(sst(.1,.55,1-abs(v-.38)*1.6),1)),x=wx+s*(ww+.32-(u)*.62*g);return[x,y,WZ+.17+.045*sin(u*26)]},56,18,[.99,.72,.74],7,0,s>0);
 m.tube(t=>[wx+lerp(-1.65,1.65,t),wy+wh+.19,WZ+.17],2,.022,[.86,.66,.45]);
 m.sph([wx-1.67,wy+wh+.19,WZ+.17],[.05,.05,.05],[.95,.78,.5]);m.sph([wx+1.67,wy+wh+.19,WZ+.17],[.05,.05,.05],[.95,.78,.5]);
 // 額は動くので別に描く（e_mind.js の FR）
 // 棚とぬいぐるみ
 const sx=2.55,sy=1.62;m.box([sx,sy,WZ+.16],[.52,.03,.15],.014,[.87,.67,.46]);
 const pl=[.80,.72,.92];m.sph([sx-.22,sy+.15,WZ+.16],[.12,.13,.10],pl);m.sph([sx-.22,sy+.34,WZ+.18],[.105,.10,.09],pl);for(const s of[1,-1]){m.sph([sx-.22+s*.05,sy+.50,WZ+.17],[.03,.10,.022],pl);m.sph([sx-.22+s*.036,sy+.35,WZ+.268],[.012,.015,.008],[.1,.06,.1])}
 m.sph([sx-.22,sy+.325,WZ+.273],[.012,.008,.008],[.95,.5,.55]);
 m.box([sx+.12,sy+.15,WZ+.15],[.035,.12,.09],.01,[.98,.75,.45]);m.box([sx+.20,sy+.17,WZ+.15],[.035,.14,.09],.01,[.55,.80,.78]);m.box([sx+.28,sy+.14,WZ+.15],[.03,.11,.09],.01,[.96,.60,.65]);
 // 観葉植物
 const gx=-3.0,gz=-1.75;m.lathe([gx,0,gz],[[.0,.0],[.20,.0],[.27,.38],[.29,.40],[.29,.46],[.25,.46],[.24,.40],[0,.40]],[.95,.70,.58]);
 for(let i=0;i<13;i++){const a=i*2.4,l=.55+.35*((i*7)%5)/5,h0=.45,up=.75+.5*((i*3)%4)/4;m.grid((u,v)=>{const w=sin(PI*Math.pow(v,.75))*.11*(1.05-v*.35),r=l*v,s=(u-.5)*2*w,y=h0+up*sin(v*2.0)*.95;return[gx+cos(a)*r-sin(a)*s,y+abs(u-.5)*.05,gz+sin(a)*r+cos(a)*s]},4,12,(u,v)=>mix3([.22,.47,.25],[.48,.72,.36],v*.7+abs(u-.5)*.4),9)}
 // 段ボール箱（かくれ場所）
 {const c=BOX.c,h=BOX.h,y=BOX.yaw,M=mm(T4(...c),RY(y)),cb=[.80,.60,.41],t=.018,W=(p,q,rx=0,dy=0)=>m.box(mp(M,p),q,.007,cb,4,y+dy,rx);
  W([0,0,h[2]-t],[h[0],h[1],t]);W([0,0,-h[2]+t],[h[0],h[1],t]);W([h[0]-t,0,0],[t,h[1],h[2]]);W([-h[0]+t,0,0],[t,h[1],h[2]]);W([0,-h[1]+.02,0],[h[0],.018,h[2]]);
  W([0,h[1]-.055,h[2]+.075],[h[0]-.01,.012,.10],.75);W([0,h[1]+.06,-h[2]-.06],[h[0]-.01,.012,.10],.8);
  // 肉球マーク
  const mk=(x,y_,r,q)=>m.sph(mp(M,[x,y_,h[2]+.002]),[r,q,.006],[.95,.50,.52]);mk(.0,-.08,.085,.066);mk(-.10,.03,.032,.042);mk(-.036,.068,.032,.044);mk(.036,.068,.032,.044);mk(.10,.03,.032,.042);
  m.sph(mp(M,[.12,.20,0]),[.20,.18,.17],[.70,.86,.95],5,20,14)}
 // 大きなクッション
 m.sph(POUF.c,POUF.r,[.98,.66,.70],5,48,26,.55,.85);m.tube(t=>{const a=t*TAU,s=(x,e)=>Math.sign(x)*Math.pow(abs(x),e);return[POUF.c[0]+.605*s(cos(a),.85),POUF.c[1],POUF.c[2]+.505*s(sin(a),.85)]},72,.018,[1,.93,.88]);
 m.sph([POUF.c[0],POUF.c[1]+.335,POUF.c[2]],[.05,.022,.05],[1,.93,.88]);
 // ひも飾りの電球
 const sag=x=>2.56-.16*abs(sin((x+3.6)*PI/1.8));m.tube(t=>{const x=lerp(-3.6,3.6,t);return[x,sag(x),WZ+.28]},90,.008,[.55,.45,.42],0,5);
 for(let i=0;i<8;i++){const x=-3.15+i*.9,y=sag(x)-.06;BULBS.push([x,y-.03,WZ+.30]);m.sph([x,y+.025,WZ+.30],[.018,.03,.018],[.5,.4,.36],0,8,6);m.sph([x,y-.03,WZ+.30],[.045,.055,.045],[.93,.88,.84],0,14,10)}
 return m.vao()}
const OBJV=`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec3 aC;layout(location=3)in float aM;uniform mat4 uM;uniform float uT2;
vec3 place(){vec3 p=aP;if(aM>6.5&&aM<7.5){float k=smoothstep(3.,1.,p.y);p.z+=k*(.035*sin(uT2*1.1+p.x*5.)+.02*sin(uT2*1.9+p.y*4.));p.x+=k*.02*sin(uT2*.8+p.y*2.);}if(aM>8.5&&aM<9.5){p.x+=.03*sin(uT2*.9+p.y*3.)*p.y;}return (uM*vec4(p,1.)).xyz;}`;
const pObj=prog(OBJV+`uniform mat4 uVP;out vec3 vW,vN,vC,vL;flat out float vM;void main(){vL=aP;vW=place();vN=mat3(uM)*aN;vC=aC;vM=aM;gl_Position=uVP*vec4(vW,1.);}`,
COMMON+`in vec3 vW,vN,vC,vL;flat in float vM;uniform vec4 uAO[7];uniform vec3 uTint;uniform float uGloss;out vec4 o;
void main(){vec3 N=normalize(vN),V=normalize(uEye-vW);if(dot(N,V)<0.&&vM>.5)N=-N;vec3 c=vC;float ao=1.,gl=uGloss,sm=1.;vec2 q=vW.xz;int m=int(vM+.5);float tr=0.;
 if(m==1){float r=floor(q.y/.24),x=q.x+h21(vec2(r,3.))*2.3,b=floor(x/1.7);float g=fbm(vec2(x*1.2+b*9.,q.y*17.+r*5.))+.35*vn(vec2(x*5.,q.y*70.));
  c=mix(vec3(.72,.46,.27),vec3(.86,.61,.39),g)*(.90+.18*h21(vec2(b,r)));vec2 e=vec2(abs(fract(x/1.7)-.5)*1.7,abs(fract(q.y/.24)-.5)*.24);float ln=max(smoothstep(.843,.85,e.x),smoothstep(.1155,.12,e.y));c*=1.-.35*ln;gl=.10;}
 if(m==2){vec2 e=(q-vec2(0.,.12))/vec2(2.55,1.62);float r=length(e),a=atan(e.y,e.x);float n=vn(q*85.)*.6+vn(q*190.)*.4;
  float sc=.045*abs(sin(a*12.));vec3 k=vec3(.98,.93,.86);k=mix(k,vec3(.97,.76,.76),smoothstep(.93+.0,.94,r+sc-.02));k=mix(k,vec3(.70,.86,.85),smoothstep(.012,.0,abs(r-.80)-.018));
  k=mix(k,vec3(.99,.84,.62),smoothstep(.012,0.,abs(r-.73)-.008));vec2 f=vec2(fract(a*12./6.2832)-.5,(r-.60)*5.);float pt=length(f*vec2(1.,1.))-(.24+.09*cos(atan(f.y,f.x)*5.));k=mix(k,vec3(.96,.70,.74),smoothstep(.03,0.,pt)*step(.45,r));k=mix(k,vec3(1.,.90,.62),smoothstep(.03,0.,length(f)-.09)*step(.45,r));
  c=pow(k,vec3(1.75))*(.64+.40*n);N=normalize(N+vec3(vn(q*85.+9.)-.5,0.,vn(q*85.+31.)-.5)*.5);}
 if(m==1||m==2){for(int i=0;i<7;i++){vec4 b=uAO[i];float d=length(q-b.xz);ao*=1.-b.w*exp(-d*d/(b.y*b.y));}
  vec2 b=q-vec2(${BOX.c[0]},${BOX.c[2]});float s=sin(${BOX.yaw}),k=cos(${BOX.yaw});b=vec2(b.x*k-b.y*s,b.x*s+b.y*k);float d=length(max(abs(b)-vec2(${BOX.h[0]},${BOX.h[2]}),0.));ao*=1.-.55*exp(-d*9.);
  float d2=length((q-vec2(${POUF.c[0]},${POUF.c[2]}))/vec2(.52,.42))-1.;ao*=1.-.6*exp(-max(0.,d2)*4.);ao*=1.-.4*exp(-(q.y-(${WZ}))*3.);}
 if(m==3){float s=fract(vW.x*1.65);c=mix(vec3(.93,.80,.70),vec3(.96,.86,.77),smoothstep(.48,.5,s)*smoothstep(1.,.98,s));vec2 g=vec2(vW.x*3.3,vW.y*2.4);float od=mod(floor(g.x),2.);g.y+=od*.5;vec2 f=fract(g)-.5;float a=atan(f.y,f.x),fl=length(f)-(.085+.035*cos(a*5.));c=mix(c,vec3(.97,.72,.70),smoothstep(.02,0.,fl)*.7);c=mix(c,vec3(1.,.93,.75),smoothstep(.02,0.,length(f)-.03)*.9);
  if(vW.y<.95){float p=abs(fract(vW.x*2.4)-.5);c=vec3(.95,.90,.83)*(1.-.18*smoothstep(.47,.5,p));}c=mix(c,vec3(.98,.95,.90)*.96,smoothstep(.05,.045,abs(vW.y-.97)));c*=1.-.25*smoothstep(.02,.0,abs(vW.y-.915));c=pow(c,vec3(1.35));ao*=.8+.2*smoothstep(0.,.9,vW.y);ao*=1.-.18*smoothstep(1.5,4.5,abs(vW.x));}
 if(m==4){c*=.93+.1*vn(vL.xy*vec2(9.,90.))+.06*vn(vL.zy*40.);ao*=.6+.4*smoothstep(0.,.3,vW.y);if(vW.y<.68&&dot(N,vec3(0,0,1))<-.2)ao*=.6;}
 if(m==5){vec3 l=vL*11.;vec2 f=fract(vec2(l.x+floor(l.z)*.5,l.z))-.5;c=mix(c,vec3(1.,.90,.86),smoothstep(.17,.14,length(f))*smoothstep(.2,.5,abs(N.y)+.35)*.8);c*=.9+.16*vn(vL.xz*110.)*vn(vL.yx*110.)*2.;c=pow(c,vec3(1.4));ao*=.55+.45*smoothstep(-.02,.35,vW.y);sm=.6;}
 if(m==0||m==7||m==9)c=pow(c,vec3(1.5));
 if(m==6){vec2 u=vW.xy;float y=u.y-1.1;vec3 s=mix(vec3(.80,.93,1.),vec3(.45,.74,.98),clamp(y*.7,0.,1.));float cd=fbm(vec2(u.x*1.1-uT*.025,u.y*2.2));s=mix(s,vec3(1.),smoothstep(.45,.62,cd)*.9);
  float h1=1.52+.12*sin(u.x*2.+1.),h2=1.36+.09*sin(u.x*3.3);s=mix(s,vec3(.62,.84,.60),smoothstep(.01,0.,u.y-h1));s=mix(s,vec3(.48,.76,.48),smoothstep(.01,0.,u.y-h2));
  vec2 b=vec2(.35+.75*sin(uT*.21),1.85+.25*sin(uT*.57)+.03*sin(uT*5.));vec2 d=u-b;d.x=abs(d.x)/(.35+.65*abs(sin(uT*9.)));float w=min(length((d-vec2(.045,.022))*vec2(1.,1.2))-.036,length((d-vec2(.035,-.026))*vec2(1.,1.2))-.024);s=mix(s,vec3(1.,.80,.35),smoothstep(.006,0.,w));o=vec4(s,1.);return;}
 if(m==7){c*=.95+.1*vn(vW.xy*120.);tr=.35;}
 if(m==9)tr=.25;
 c*=uTint;
 float sh=shadow(vW,N,m==1||m==2?.0055:.0045),nl=max(0.,dot(N,SUN));nl=mix(nl,nl*.7+.3,1.-sm)*sh;float ck=cookie(vW);if(m==3)ck*=.6;
 vec3 L=amb(N)*ao+SC*nl*mix(.18,1.05,ck)*mix(1.,ao,.35)+vec3(1.,.75,.6)*tr;
 vec3 col=c*L;vec3 H=normalize(SUN+V);col+=SC*pow(max(0.,dot(N,H)),mix(20.,90.,clamp(gl,0.,1.)))*gl*sh*mix(.2,1.,ck);
 if(m==1)col+=vec3(.9,.95,1.)*pow(1.-max(0.,dot(N,V)),4.)*.12;
 o=vec4(tone(col),1.);}`);
const pObjSh=prog(OBJV+`uniform mat4 uLP;void main(){gl_Position=uLP*vec4(place(),1.);}`,`void main(){}`);
/* 羽根 */
const pFe=prog(`layout(location=0)in vec2 aP;uniform mat4 uM,uVP;uniform float uT2;uniform vec3 uBend;out vec2 vU;out vec3 vW,vN;out float vI;
const float A[5]=float[5](-.55,.5,.02,-.28,.27);
void main(){float i=float(gl_InstanceID),k=aP.y,l=(gl_InstanceID==2?.40:gl_InstanceID<2?.31:.36);float w=.066*pow(sin(3.1416*pow(clamp(k,0.,1.),.62)),.7)*(1.-k*.25);float a=A[gl_InstanceID]+.10*sin(uT2*2.3+i*2.)*k+.05*sin(uT2*7.+i)*k*k;
 float cv_=(i-2.)*.05*k*k;vec3 p=vec3(sin(a)*k*l+cos(a)*aP.x*w+cv_,-cos(a)*k*l+sin(a)*aP.x*w,.035*(mod(i,2.)*2.-1.)*k+.06*aP.x*aP.x*w+.05*sin(k*2.5+i)*k);
 p+=uBend*k*k*.30;vU=aP;vI=i;vec4 q=uM*vec4(p,1.);vW=q.xyz;vN=normalize(mat3(uM)*vec3(aP.x*.5,.1,1.));gl_Position=uVP*q;}`,
COMMON+`in vec2 vU;in vec3 vW,vN;in float vI;out vec4 o;void main(){float x=abs(vU.x),y=vU.y;float br=sin((y*1.0+x*.32)*95.+vn(vec2(y*30.,vI))*3.);float ed=1.-x-.12*vn(vec2(y*55.+x*18.,vI*7.+sign(vU.x)));if(ed<.02||(br<-.93&&x>.35))discard;
 vec3 c=vI<.5?vec3(1.,.42,.62):vI<1.5?vec3(.30,.78,.88):vI<2.5?vec3(1.,.78,.30):vI<3.5?vec3(.72,.50,.95):vec3(.52,.88,.55);c=mix(c,vec3(1.,.96,.93),smoothstep(.62,1.,y)*.55);c=pow(c,vec3(1.35));
 c*=.86+.16*br*smoothstep(0.,.3,x);c=mix(c,vec3(1.,.95,.88),smoothstep(.07,.03,x)*(1.-y*.6));vec3 N=normalize(vN);float nl=abs(dot(N,SUN));vec3 L=amb(vec3(0,.6,.4))*1.1+SC*(nl*.55+.4)*mix(.6,1.,shadow(vW,vec3(0,1,0),.004));o=vec4(tone(c*L),1.);}`);
/* 線（ひも・棒・ひげ）と粒 */
const pLn=prog(`layout(location=0)in vec3 aP;layout(location=1)in vec4 aC;uniform mat4 uVP;out vec4 vC;void main(){vC=aC;gl_Position=uVP*vec4(aP,1.);}`,`in vec4 vC;out vec4 o;void main(){o=vC;}`);
const pPt=prog(`layout(location=0)in vec4 aP;layout(location=1)in vec4 aC;layout(location=2)in vec2 aK;uniform mat4 uVP;uniform float uPx;out vec4 vC;flat out vec2 vK;void main(){gl_Position=uVP*vec4(aP.xyz,1.);gl_PointSize=clamp(aP.w*uPx/gl_Position.w,1.,400.);vC=aC;vK=aK;}`,
`in vec4 vC;flat in vec2 vK;out vec4 o;void main(){vec2 p=(gl_PointCoord*2.-1.)*vec2(1.,-1.);float s=sin(vK.y),c=cos(vK.y);p=mat2(c,s,-s,c)*p;float a=0.;int k=int(vK.x+.5);
 if(k==0){a=exp(-dot(p,p)*4.5)-.011;}else if(k==1){vec2 q=abs(p);float d=pow(q.x,.55)+pow(q.y,.55);a=smoothstep(1.,.75,d)+.35*exp(-dot(p,p)*8.);}
 else if(k==2){p.y+=.15;p*=1.15;float x=abs(p.x);float d=length(vec2(x,p.y-.75*sqrt(x)*.85))-.72;a=smoothstep(.05,-.03,d);}
 else if(k==3){vec2 q=p*vec2(1.6,1.);float d=length(q-vec2(0,.0))-.8+.2*p.y;a=smoothstep(.05,-.03,d);}
 else if(k==4){float t=p.y*.5+.5,w=.34*sin(3.1416*pow(clamp(t,0.,1.),.7));float x=abs(p.x);a=smoothstep(.03,-.03,x-w)*step(.02,t);vec3 c2=mix(vC.rgb,vec3(1.),smoothstep(.07,.03,x)*.8);a*=vC.a;if(a<.004)discard;o=vec4(c2*a,a);return;}
 else{float d=length(p)-.82;a=smoothstep(.10,-.05,d);a=clamp(a,0.,1.)*vC.a;if(a<.004)discard;o=vec4(mix(vec3(.86,.81,.94),vec3(1.),smoothstep(.0,-.28,d+.12*p.y))*a,a);return;}
 a=clamp(a,0.,1.)*vC.a;if(a<.004)discard;float ad=k<2?.0:1.;o=vec4(vC.rgb*a,a*ad);}`);
