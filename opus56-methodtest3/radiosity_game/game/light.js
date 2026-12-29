// 光に触れる：すくった光（手の中のたまり）、流れ、散る花びら。自分では光らず、日と空を受け、通した色を床へ落とす
'use strict';
const PN=220,FLOWV=`layout(location=0)in vec3 aP;uniform mat4 uVP;uniform vec3 uEye,uA,uB;uniform vec4 uF;uniform vec2 uW;/* 進み 0..2, 弧の高さ, もとの広がり, 先の広がり */uniform float uTime;out vec3 vP;out vec3 vA;
void main(){float t=aP.x,k=aP.y,s=aP.z,h=uF.x;float a=k*2.39996+.7+uW.y*(t*4.2+uTime*.5);vec3 o=vec3(cos(a),0.,sin(a));float r0=uF.z*(.35+.65*fract(k*.618)),r1=uF.w*(.25+.75*fract(k*.382+.2));vec3 p=mix(uA+o*r0,uB+o*r1,t);p.y+=uF.y*4.*t*(1.-t)*(.86+.28*fract(k*.71));p+=.018*(1.-.75*step(.01,uW.y))*vec3(sin(t*13.-uTime*5.+k*2.),0.,cos(t*11.-uTime*4.3+k*3.))*sin(t*3.14);
 float e=.012;vec3 q=mix(uA+o*r0,uB+o*r1,t+e);q.y+=uF.y*4.*(t+e)*(1.-t-e)*(.86+.28*fract(k*.71));vec3 d=normalize(q-p),v=normalize(uEye-p),w=normalize(cross(d,v));float vis=smoothstep(h-1.,h-.80,t)*smoothstep(h+.02,h-.12,t),wd=(.014+.026*fract(k*.53))*(.62+.38*sin(t*9.-uTime*5.+k*4.))*sqrt(max(vis,0.))*uW.x;p+=w*s*wd;vP=p;vA=vec3(s,vis,k);gl_Position=uVP*vec4(p,1.);}`;
const FLOWF=`in vec3 vP;in vec3 vA;out vec4 o;uniform vec3 uEye,uC0,uC1,uC2;uniform float uOut;${G_COL}${G_NOISE}${G_SUN}${G_AMB}
void main(){float e=pow(1.-abs(vA.x),1.4);float q=mod(vA.z,3.);vec3 c=q<.5?uC0:q<1.5?uC1:uC2;vec3 S=uSunC*statVis(vP,vec3(0.,1.,0.))*herVis(vP,vec3(0.,1.,0.));float Y=dot(amb(vP,vec3(0.,1.,0.)),vec3(.2126,.7152,.0722));c=c*(vec3(1.02,1.,.97)*Y*.95+S*.50+.24);float a=e*vA.y*.72;vec3 r=uOut>.5?sqrt(min(c,4.)*.25):develop(c);o=vec4(r*a,a);}`;
// 手の中の光：浅くふくらんだ、水のような面。色が中でゆっくりめぐる
const CUPV=`layout(location=0)in vec2 aP;uniform mat4 uVP;uniform vec4 uP;uniform float uTime,uYaw;out vec3 vP,vN;out vec2 vU;void main(){float r=length(aP),a=atan(aP.y,aP.x);float w=1.+.05*sin(a*3.+uTime*1.7)+.035*sin(a*5.-uTime*2.3);float h=(1.-r*r)*.34+.026*sin(r*9.-uTime*3.1)*(1.-r);vec3 p=vec3(aP.x*w,h,aP.y*w*.80)*uP.w;float c=cos(uYaw),s=sin(uYaw);p=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);vN=normalize(vec3(c*aP.x+s*aP.y,1.7,-s*aP.x+c*aP.y));vP=uP.xyz+p;vU=aP;gl_Position=uVP*vec4(vP,1.);}`;
const CUPF=`in vec3 vP,vN;in vec2 vU;out vec4 o;uniform vec3 uEye,uC0,uC1,uC2;uniform float uOut,uTime;uniform vec4 uP;${G_COL}${G_NOISE}${G_SUN}${G_AMB}${G_ENV}
void main(){vec3 V=normalize(uEye-vP),N=normalize(vN);float r=length(vU);vec2 q=vU;float a=1.6*(1.-r)+uTime*.35;q=mat2(cos(a),sin(a),-sin(a),cos(a))*q;float n=vn(vec3(q*2.6,uTime*.30)),n2=vn(vec3(q*3.1+5.,uTime*.24));vec3 c=mix(uC0,uC1,smoothstep(.36,.62,n));c=mix(c,uC2,smoothstep(.48,.70,n2));
 float ca=smoothstep(.45,.85,vn(vec3(q*2.1,uTime*.5)));float nv=max(dot(N,V),0.);vec3 A=vec3(1.02,1.,.97)*dot(amb(vP,vec3(0.,1.,0.)),vec3(.2126,.7152,.0722));vec3 c1=c*mix(vec3(1.),c,.35),wh=mix(c,vec3(1.,.93,.80),.72);vec3 cl=mix(c1,wh,clamp(.80*smoothstep(.85,.05,r)+.30*ca,0.,1.));vec3 k=cl*(A*.45+.62+.20*ca)+env(reflect(-V,N),.3)*(.02+.16*pow(1.-nv,4.));k=mix(k,c1*(A*.5+.56),smoothstep(.45,1.,r)*.7);float al=smoothstep(1.,.55,r)*(.92+.06*ca);vec3 d=uOut>.5?sqrt(min(k,4.)*.25):develop(k);o=vec4(d*al,al);}`;
const PEV=`layout(location=0)in vec2 aG;layout(location=1)in vec4 iP;layout(location=2)in vec4 iR;layout(location=3)in vec3 iC;uniform mat4 uVP;out vec3 vP,vN,vC;out vec2 vU;out float vZ;
vec3 sh(vec2 g){float v=g.y,u=g.x*2.-1.;float w=.50*pow(max(sin(3.14159*pow(clamp(v*.94+.03,0.,1.),.62)),0.),.72)*(1.-.10*exp(-pow((v-1.)/.10,2.)));float x=u*w,nt=.075*exp(-pow(u/.24,2.))*smoothstep(.7,1.,v);return vec3(x,.34*x*x+.42*(v-.45)*(v-.45)*(1.+.5*abs(u))+.030*sin(u*6.+v*5.),v-.5-nt);}
void main(){vec3 p=sh(aG),a=sh(aG+vec2(.02,0.))-p,b=sh(aG+vec2(0.,.02))-p,n=cross(b,a);float cy=cos(iR.x),sy=sin(iR.x),ct=cos(iR.y),st=sin(iR.y),cs=cos(iR.z),ss=sin(iR.z);mat3 Y=mat3(cy,0.,-sy,0.,1.,0.,sy,0.,cy),T=mat3(1.,0.,0.,0.,ct,st,0.,-st,ct),Z=mat3(cs,0.,-ss,0.,1.,0.,ss,0.,cs);mat3 M=Y*T*Z;vP=iP.xyz+M*p*iP.w;vN=normalize(M*n);vC=iC;vU=aG;vec4 h=uVP*vec4(vP,1.);vZ=h.z/h.w*.5+.5;gl_Position=h;}`;
const PEF=`in vec3 vP,vN,vC;in vec2 vU;in float vZ;out vec4 o;uniform vec3 uEye;uniform float uOut;${G_COL}${G_NOISE}${G_SUN}${G_AMB}
void main(){vec3 V=normalize(uEye-vP),N=normalize(vN);if(dot(N,V)<0.)N=-N;float nl=dot(N,uSunD),nv=dot(N,V);vec3 S=uSunC*statVis(vP,N)*silkT(vP+vec3(0.,.03,0.))*herVis(vP,N);float f=clamp((nl+.15)/1.15,0.,1.),b=clamp(-nl,0.,1.);float v=vU.y,ve=smoothstep(.10,.0,abs(fract((vU.x-.5)*5.*(1.2-.5*v)+.5)-.5))*.10*smoothstep(1.,.3,v);
 vec3 c0=vC,ct=vC*vC;vec3 k=mix(ct,c0,.35+.65*smoothstep(.0,.55,v))*(1.-ve);vec3 c=k*(amb(vP,N)*.72+S*f*.62)+ct*(amb(vP,-N)*.34+S*b*.80)+k*amb(vP,N)*pow(1.-nv,3.)*.35;o=vec4(uOut>.5?sqrt(min(c,4.)*.25):develop(c),1.);}`;
const PET=`in vec3 vC;in float vZ;out vec4 o;void main(){o=vec4(vC*vC*.92+.04,vZ);}`;
class Lights{
  constructor(W){this.W=W;const G=W.G,g=W.g;this.pf=G.prog(FLOWV,FLOWF);this.pc=G.prog(CUPV,CUPF);this.pp=G.prog(PEV,PEF);this.pt=G.prog(PEV,PET);
    {const P=[],I=[],K=11,m=34;for(let k=0;k<K;k++){const b=P.length/3;for(let j=0;j<=m;j++)for(const s of[-1,0,1])P.push(j/m,k,s);for(let j=0;j<m;j++)for(let q=0;q<2;q++){const c=b+j*3+q;I.push(c,c+1,c+3,c+1,c+4,c+3);}}this.nf=I.length;this.vf=g.createVertexArray();g.bindVertexArray(this.vf);G.attr(0,G.buf(new Float32Array(P)),3,g.FLOAT,false);G.buf(new Uint16Array(I),g.ELEMENT_ARRAY_BUFFER);}
    {const P=[0,0],I=[],n=30,m=7;for(let j=1;j<=m;j++)for(let i=0;i<n;i++){const a=i/n*2*Math.PI;P.push(Math.cos(a)*j/m,Math.sin(a)*j/m);}for(let i=0;i<n;i++){const i2=(i+1)%n;I.push(0,1+i,1+i2);for(let j=0;j<m-1;j++){const a=1+j*n+i,b=1+j*n+i2;I.push(a,a+n,b,b,a+n,b+n);}}this.nc=I.length;this.vc=g.createVertexArray();g.bindVertexArray(this.vc);G.attr(0,G.buf(new Float32Array(P)),2,g.FLOAT,false);G.buf(new Uint16Array(I),g.ELEMENT_ARRAY_BUFFER);}
    {const P=[],I=[],n=6,m=7;for(let j=0;j<=m;j++)for(let i=0;i<=n;i++)P.push(i/n,j/m);for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i;I.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1);}this.np=I.length;this.vp=g.createVertexArray();g.bindVertexArray(this.vp);G.attr(0,G.buf(new Float32Array(P)),2,g.FLOAT,false);G.buf(new Uint16Array(I),g.ELEMENT_ARRAY_BUFFER);this.d=new Float32Array(PN*11);this.b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,this.b);g.bufferData(g.ARRAY_BUFFER,this.d,g.DYNAMIC_DRAW);G.attr(1,this.b,4,g.FLOAT,false,44,0,1);G.attr(2,this.b,4,g.FLOAT,false,44,16,1);G.attr(3,this.b,3,g.FLOAT,false,44,32,1);g.bindVertexArray(null);}
    this.L=[];this.flows=[];this.cup=null;this.time=0;this.swirl=0;this.her=null;}
  // 花びらを放つ。p: 所、c: 色の並び、n: 枚数、v: 勢い、up: 上向き、sp: 横の散り
  petals(p,c,n=12,up=1.6,sp=.8,o={}){for(let i=0;i<n;i++){if(this.L.length>=PN){const j=this.L.findIndex(q=>q.rest);this.L.splice(j<0?0:j,1);}const a=Math.random()*6.283,r=Math.sqrt(Math.random()),k=o.dir;this.L.push({p:[p[0]+_s(a)*r*(o.r||.05),p[1]+(Math.random()-.5)*(o.r||.05),p[2]+Math.cos(a)*r*(o.r||.05)],v:[_s(a)*r*sp+(k?k[0]:0)*(.7+.6*Math.random()),up*(.55+.6*Math.random()),Math.cos(a)*r*sp+(k?k[2]:0)*(.7+.6*Math.random())],s:.036+.018*Math.random(),y:Math.random()*6.28,ph:Math.random()*6.28,w:2.2+Math.random()*1.8,z:Math.random()*6.28,c:v3.mix(c[i%c.length],[1,.93,.86],.30+.25*Math.random()),t:0,g:0,rest:0,life:26+Math.random()*16,rg:1.0+2.3*Math.random(),hy:1.5+2.0*Math.random(),d:o.delay?Math.random()*o.delay:0});}}
  // 光の流れ。A から B へ、dur 秒かけて。R0/R1: もとと先の広がり、h: 弧の高さ
  flow(A,B,c,o={}){this.flows.push({A,B,c,t:0,dur:o.dur||1.2,h:o.h||0,R0:o.R0||.03,R1:o.R1||.12,w:o.w||1,tw:o.tw||0,n:o.n||11,fol:o.fol});}
  update(dt){this.time+=dt;const R=this.her;for(const f of this.flows)f.t+=dt;this.flows=this.flows.filter(f=>f.t<f.dur+.05);if(!this.L.length)return;const T=this.time,sw=this.swirl;
    for(const q of this.L){q.t+=dt;if(q.d>0){q.d-=dt;continue;}q.g=Math.min(1,q.g+dt*3.2);const p=q.p,v=q.v;if(q.rest){q.rest+=dt;
        if(R&&R.sp>.25&&p[1]<.1){const dx=p[0]-R.bx,dz=p[2]-R.bz,d=Math.hypot(dx,dz);if(d<.62&&d>.05){q.rest=0;v[0]=dx/d*.55+(Math.random()-.5)*.3;v[1]=.45+Math.random()*.35;v[2]=dz/d*.55+(Math.random()-.5)*.3;}}continue;}
      const s=_s(T*q.w+q.ph),c=Math.cos(T*q.w+q.ph);let ax=s*1.5*Math.cos(q.y),az=s*1.5*_s(q.y),vt=-.30-.12*c;
      if(sw>0){const dx=p[0]+.35,dz=p[2]+.35,r=Math.hypot(dx,dz)||.01,w=.78,tx=-dz/r*w*r+(q.rg-r)*dx/r*.8,tz=dx/r*w*r+(q.rg-r)*dz/r*.8;ax+=(-tx-v[0])*2.2*sw*0+(tx-v[0])*2.0*sw;az+=(tz-v[2])*2.0*sw;vt=lerp(vt,(q.hy+.35*_s(T*.7+q.ph)-p[1])*.9,sw);}
      v[0]+=(ax-v[0]*1.5)*dt;v[2]+=(az-v[2]*1.5)*dt;v[1]+=(vt-v[1])*Math.min(1,dt*2.6);p[0]+=v[0]*dt;p[1]+=v[1]*dt;p[2]+=v[2]*dt;q.z+=dt*(.6+.5*s);q.tl=.35+.65*s;
      // 噴水・腰掛け・姫・壁
      p[0]=clamp(p[0],-4.62,5.6);p[2]=clamp(p[2],-4.62,5.6);let fl=.005;const fx=p[0]-1.875,fz=p[2]-1.25,fr=Math.hypot(fx,fz);if(fr<1.13){fl=fr<.86?.412:.518;const cap=fr<.60?1.19:0;if(cap&&p[1]>1.0)fl=cap;if(fr<.31&&p[1]>1.5)fl=1.75;}
      for(const b of SILK_BOX)if(Math.abs(p[0]-b[0])<b[2]&&Math.abs(p[2]-b[1])<b[3]&&p[1]>.38)fl=Math.max(fl,b[4]);
      if(R&&!sw&&p[1]<1.05){const dx=p[0]-R.bx,dz=p[2]-R.bz,d=Math.hypot(dx,dz)||.01,m=.17+.45*Math.pow(clamp(1.03-p[1],0,1),.6);if(d<m){p[0]=R.bx+dx/d*m;p[2]=R.bz+dz/d*m;}}
      if(p[1]<fl){p[1]=fl;q.rest=.001;q.tl=.04+.16*Math.random();}
      if(p[1]<-.5||!isFinite(p[0]))q.t=1e3;}
    this.L=this.L.filter(q=>q.t<q.life+2);}
  fill(){const d=this.d;let n=0;for(const q of this.L){if(q.d>0)continue;const k=q.g*sstep(q.life+2,q.life,q.t);const o=n*11;d[o]=q.p[0];d[o+1]=q.p[1]+(q.rest?.002:0);d[o+2]=q.p[2];d[o+3]=q.s*k*1.15;d[o+4]=q.y;d[o+5]=q.rest?q.tl:q.tl*1.1;d[o+6]=q.z;d[o+7]=0;d[o+8]=q.c[0];d[o+9]=q.c[1];d[o+10]=q.c[2];n++;}this.n=n;if(n){const g=this.W.g;g.bindBuffer(g.ARRAY_BUFFER,this.b);g.bufferSubData(g.ARRAY_BUFFER,0,d,0,n*11);}}
  pet(P,...u){if(!this.n)return;const g=this.W.g;this.W.G.use(P,this.W.common(),...u);g.bindVertexArray(this.vp);g.drawElementsInstanced(g.TRIANGLES,this.np,g.UNSIGNED_SHORT,0,this.n);}
  tint(W,M,m){if(m){this.fill();this.pet(this.pt,{uVP:M});}}
  draw(W,VP,cam){this.pet(this.pp,{uVP:VP,uEye:cam.e,uOut:0});}
  c3(c){return{uC0:c[0],uC1:c[1%c.length],uC2:c[(c.length-1)]};}
  soft(W,VP,e,out){const g=W.g;if(!this.flows.length&&!this.cup)return;g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.depthMask(false);
    if(this.cup){const c=this.cup;W.G.use(this.pc,W.common(),this.c3(c.c),{uVP:VP,uEye:e,uOut:out,uP:[...c.p,c.r],uYaw:c.yaw});g.bindVertexArray(this.vc);g.drawElements(g.TRIANGLES,this.nc,g.UNSIGNED_SHORT,0);}
    for(const f of this.flows){W.G.use(this.pf,W.common(),this.c3(f.c),{uVP:VP,uEye:e,uOut:out,uA:f.A,uB:f.B,uF:[2.05*f.t/f.dur,f.h,f.R0,f.R1],uW:[f.w,f.tw]});g.bindVertexArray(this.vf);g.drawElements(g.TRIANGLES,this.nf/11*f.n,g.UNSIGNED_SHORT,0);}
    g.depthMask(true);g.disable(g.BLEND);}
  after(W,VP,cam){this.soft(W,VP,cam.e,0);}
  mirror(W,VP,e){this.pet(this.pp,{uVP:VP,uEye:e,uOut:1});this.soft(W,VP,e,1);}
}
