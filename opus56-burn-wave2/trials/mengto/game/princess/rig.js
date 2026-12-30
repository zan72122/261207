// 姫の骨を実行時に動かす。依存なし・DOM も GL も触らない。座標は m、+Y 上、heading 0 で +Z を向く。
// 流れ：足（接地は地面に固定）→ 骨盤 → 背骨・頭・視線 → 腕（しぐさ込みの逆運動学）→ 脚の逆運動学 → 布と髪（節の鎖）→ 行列
export const GESTURES={wave:2.4,light:1.1,ring:1.2,cheer:1.6,twirl:1.8,point:2.0,pet:2.2,laugh:1.5,wonder:2.0};
const PI=Math.PI,TAU=PI*2,D=PI/180,{sin,cos,sqrt,abs,min,max,exp,atan2,hypot,floor}=Math;
const clamp=(x,a,b)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);},sm5=t=>{t=clamp(t,0,1);return t*t*t*(t*(6*t-15)+10);},frac=x=>x-floor(x),wrap=a=>{a=(a+PI)%TAU;return(a<0?a+TAU:a)-PI;},ease=(tau,dt)=>1-exp(-dt/tau);
// ---- 四元数（配列 a の位置 i に x,y,z,w）
const qset=(o,i,x,y,z,w)=>{o[i]=x;o[i+1]=y;o[i+2]=z;o[i+3]=w;};
const qmul=(o,k,a,i,b,j)=>{const ax=a[i],ay=a[i+1],az=a[i+2],aw=a[i+3],bx=b[j],by=b[j+1],bz=b[j+2],bw=b[j+3];o[k]=aw*bx+ax*bw+ay*bz-az*by;o[k+1]=aw*by-ax*bz+ay*bw+az*bx;o[k+2]=aw*bz+ax*by-ay*bx+az*bw;o[k+3]=aw*bw-ax*bx-ay*by-az*bz;};
const qmulc=(o,k,a,i,b,j)=>{const ax=-a[i],ay=-a[i+1],az=-a[i+2],aw=a[i+3],bx=b[j],by=b[j+1],bz=b[j+2],bw=b[j+3];o[k]=aw*bx+ax*bw+ay*bz-az*by;o[k+1]=aw*by-ax*bz+ay*bw+az*bx;o[k+2]=aw*bz+ax*by-ay*bx+az*bw;o[k+3]=aw*bw-ax*bx-ay*by-az*bz;}; // conj(a)*b
const qnorm=(o,i)=>{const l=1/sqrt(o[i]*o[i]+o[i+1]*o[i+1]+o[i+2]*o[i+2]+o[i+3]*o[i+3]);o[i]*=l;o[i+1]*=l;o[i+2]*=l;o[i+3]*=l;};
const qrot=(o,k,q,i,x,y,z)=>{const qx=q[i],qy=q[i+1],qz=q[i+2],qw=q[i+3],tx=2*(qy*z-qz*y),ty=2*(qz*x-qx*z),tz=2*(qx*y-qy*x);o[k]=x+qw*tx+qy*tz-qz*ty;o[k+1]=y+qw*ty+qz*tx-qx*tz;o[k+2]=z+qw*tz+qx*ty-qy*tx;};
const qrotc=(o,k,q,i,x,y,z)=>{const qx=-q[i],qy=-q[i+1],qz=-q[i+2],qw=q[i+3],tx=2*(qy*z-qz*y),ty=2*(qz*x-qx*z),tz=2*(qx*y-qy*x);o[k]=x+qw*tx+qy*tz-qz*ty;o[k+1]=y+qw*ty+qz*tx-qx*tz;o[k+2]=z+qw*tz+qx*ty-qy*tx;};
const qeul=(o,i,x,y,z)=>{const a=cos(x/2),b=sin(x/2),c=cos(y/2),d=sin(y/2),e=cos(z/2),f=sin(z/2);o[i]=c*b*e+d*a*f;o[i+1]=d*a*e-c*b*f;o[i+2]=c*a*f-d*b*e;o[i+3]=c*a*e+d*b*f;}; // Ry*Rx*Rz
const qnlerp=(o,k,a,i,b,j,t)=>{const s=a[i]*b[j]+a[i+1]*b[j+1]+a[i+2]*b[j+2]+a[i+3]*b[j+3]<0?-t:t,u=1-t;for(let q=0;q<4;q++)o[k+q]=a[i+q]*u+b[j+q]*s;qnorm(o,k);};
const M9=new Float64Array(9),F1=new Float64Array(9),F2=new Float64Array(9);
const frame=(m,dx,dy,dz,nx,ny,nz)=>{let l=1/(hypot(dx,dy,dz)||1);dx*=l;dy*=l;dz*=l;let k=nx*dx+ny*dy+nz*dz;nx-=k*dx;ny-=k*dy;nz-=k*dz;l=1/(hypot(nx,ny,nz)||1e-9);nx*=l;ny*=l;nz*=l;m[0]=dx;m[3]=dy;m[6]=dz;m[1]=nx;m[4]=ny;m[7]=nz;m[2]=dy*nz-dz*ny;m[5]=dz*nx-dx*nz;m[8]=dx*ny-dy*nx;}; // 列 = d, n, d×n
const mT=(o,a,b)=>{for(let r=0;r<3;r++)for(let c=0;c<3;c++)o[r*3+c]=a[r*3]*b[c*3]+a[r*3+1]*b[c*3+1]+a[r*3+2]*b[c*3+2];};
const m2q=(o,i,m)=>{const t=m[0]+m[4]+m[8];let s;if(t>0){s=.5/sqrt(t+1);o[i+3]=.25/s;o[i]=(m[7]-m[5])*s;o[i+1]=(m[2]-m[6])*s;o[i+2]=(m[3]-m[1])*s;}else if(m[0]>m[4]&&m[0]>m[8]){s=2*sqrt(max(1e-12,1+m[0]-m[4]-m[8]));o[i+3]=(m[7]-m[5])/s;o[i]=.25*s;o[i+1]=(m[1]+m[3])/s;o[i+2]=(m[2]+m[6])/s;}else if(m[4]>m[8]){s=2*sqrt(max(1e-12,1+m[4]-m[0]-m[8]));o[i+3]=(m[2]-m[6])/s;o[i]=(m[1]+m[3])/s;o[i+1]=.25*s;o[i+2]=(m[5]+m[7])/s;}else{s=2*sqrt(max(1e-12,1+m[8]-m[0]-m[4]));o[i+3]=(m[3]-m[1])/s;o[i]=(m[2]+m[6])/s;o[i+1]=(m[5]+m[7])/s;o[i+2]=.25*s;}qnorm(o,i);};
const T=new Float64Array(32),V=new Float64Array(24); // 作業用
// 腕の姿勢の並び（外向きを +x とした「左腕の書き方」。右は鏡写し）
const DX=0,RE=3,PX=4,FX=7,NX=10,WO=13,CI=14,CF=15,CT=16,CL=17,AN=18;

export class Rig{
  constructor(meta){
    const B=meta.bones,n=B.length;this.n=n;this.names=B.map(b=>b.name);const ix=this.ix=Object.create(null);B.forEach((b,i)=>ix[b.name]=i);this.par=Int16Array.from(B,b=>b.parent==null?-1:ix[b.parent]);
    this.rest=new Float64Array(n*3);B.forEach((b,i)=>this.rest.set(b.rest,i*3));this.off=new Float64Array(n*3);for(let i=0;i<n;i++)for(let k=0;k<3;k++)this.off[i*3+k]=this.rest[i*3+k]-(this.par[i]>=0?this.rest[this.par[i]*3+k]:0);
    this.Q=new Float64Array(n*4);this.P=new Float64Array(n*3);this.L=new Float64Array(n*4);this.sc=new Float64Array(n).fill(1);for(let i=0;i<n;i++)this.L[i*4+3]=this.Q[i*4+3]=1;this.pal=new Float32Array(n*12);
    this.arm=meta.rig.armDeg*D;this.lidMax=meta.rig.lidMax*D;
    const R=k=>B[ix[k]].rest,ds=(a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
    this.L1=ds(R('thighL'),R('shinL'));this.L2=ds(R('shinL'),R('footL'));this.A1=ds(R('upperarmL'),R('forearmL'));this.A2=ds(R('forearmL'),R('handL'));this.hipH=R('hips')[1];this.thY=R('thighL')[1];this.hipX=R('thighL')[0];this.S=meta.rig.scale;
    const fo=R('footL'),to=R('toeL'),S=this.S;this.ankH=fo[1];this.heel=[0,-fo[1],-.0325*S-fo[2]];this.ball=[to[0]-fo[0],-fo[1],to[2]-fo[2]]; // 足首から見た回転の中心
    // 骨の番号
    const I=k=>ix[k];this.b={hips:I('hips'),spine:I('spine'),chest:I('chest'),neck:I('neck'),head:I('head')};this.s=['L','R'].map((c,k)=>{const o={g:k?-1:1};for(const m of['eye','lid','lidh','lolid','brow','mouth','shoulder','upperarm','upperarmh','forearm','forearmh','twist','hand','index1','index2','fing1','fing2','thumb','thigh','shin','shinh','foot','toe'])o[m]=I(m+c);return o;});
    // 布と髪の鎖
    const C=meta.rig.chains;this.nSk=meta.rig.skirt.n;this.ch=[];const g9=9.8;
    const add=(key,bones,pin,o)=>{const r=C[key],m=r.length,c={key,m,bones,pin,r:new Float64Array(r.flat()),p:new Float64Array(m*3),v:new Float64Array(m*3),q:new Float64Array(m*3),g:new Float64Array(m*3),len:new Float64Array(m),k:new Float64Array(m),FR:new Float64Array(9*bones.length),sit:null,...o};let l=0;for(let j=1;j<m;j++){c.len[j]=ds(r[j],r[j-1]);l+=c.len[j];c.k[j]=g9/l*o.stiff;}c.tot=l;this.ch.push(c);return c;};
    const bl=(pre,m)=>Array.from({length:m},(_,j)=>ix[pre+'_'+j]);
    this.sk=[];for(let c=0;c<this.nSk;c++)this.sk.push(add('sk'+c,bl('sk'+c,4),'hips',{kind:0,stiff:3.6,z:.42,c1:.55,c2:.02,id:c,az:c*TAU/this.nSk}));
    this.cp=['L','C','R'].map((s,i)=>add('cp'+s,bl('cp'+s,4),'chest',{kind:1,stiff:1.25,z:.26,c1:.85,c2:.050,id:i}));
    this.hb=['L','C','R'].map((s,i)=>add('hb'+s,bl('hb'+s,4),'head',{kind:2,stiff:1.9,z:.30,c1:.75,c2:.045,id:i}));
    this.hf=['L','R'].map((s,i)=>add('hf'+s,bl('hf'+s,3),'head',{kind:3,stiff:2.3,z:.34,c1:.6,c2:.035,id:i}));
    this._sitShape();for(const c of this.ch)for(let j=0;j<c.bones.length;j++){this._chainFrame(c,j,c.r,F1,true);c.FR.set(F1,j*9);}
    this.foot=[0,1].map(k=>({g:k?-1:1,st:0,x:0,y:0,z:0,yaw:0,pitch:0,strike:0,s:0,dur:.3,p:0,a:new Float64Array(3),a0:new Float64Array(3),y0:0,yaw0:0,pitch0:0,tx:0,ty:0,tz:0,tyaw:0,toe:0,first:true,gy:0}));
    this.A=[new Float64Array(AN),new Float64Array(AN)];this.At=[new Float64Array(AN),new Float64Array(AN)];this.Ab=new Float64Array(AN);
    this.blink=0;this.smile=.35;this.time=0;this.rs=7;this.cap=new Float64Array(7*8);this.place(0,0,0,0);
  }
  _rnd(){this.rs=(this.rs*16807)%2147483647;return this.rs/2147483647;}
  place(x,y,z,h){
    this.x=x;this.y=y;this.z=z;this.h=this.hs=h;this.vx=this.vz=0;this.vs=0;this.yr=0;this.acc=0;this.ph=.25;this.mov=false;this.sit=0;this.lookY=this.lookP=0;this.eyeY=this.eyeP=0;this.lean=0;this.roll=0;this.crouch=0;this.hop=0;this.pelY=null;this.gname=null;this.twirl=0;this.run=0;this.blinkT=1.2;this.sacT=1;this.sacY=this.sacP=0;this.tip=0;this.exc=0;this.eyec=0;this.init=true;
    this.resetCloth=true;const c=cos(h),s=sin(h);for(const f of this.foot){const w=this.hipX*.95*f.g;f.st=0;f.x=x+c*w;f.z=z-s*w;f.y=f.gy=y;f.yaw=h+f.g*7*D;f.pitch=0;f.s=0;f.toe=0;}
    this.update(1/60,{x,y,z,heading:h,speed:0,groundY:null,look:null,wind:null,pose:'stand',seatH:0,gesture:null,mood:.3});for(const a of[0,1])this.A[a].set(this.At[a]);
  }
  /** 乗り物が動いた分だけ、足と布の記憶ごと運ぶ（世界座標のまま列車に乗せる時、update の前に呼ぶ） */
  carry(dx,dy,dz,dyaw=0,cx=this.x,cz=this.z){const c=cos(dyaw),s=sin(dyaw),mv=(a,i)=>{const x=a[i]-cx,z=a[i+2]-cz;a[i]=cx+c*x+s*z+dx;a[i+1]+=dy;a[i+2]=cz-s*x+c*z+dz;},rv=(a,i)=>{const x=a[i],z=a[i+2];a[i]=c*x+s*z;a[i+2]=-s*x+c*z;};
    for(const f of this.foot){V[0]=f.x;V[1]=f.y;V[2]=f.z;mv(V,0);f.x=V[0];f.y=V[1];f.z=V[2];f.gy+=dy;f.y0+=dy;f.ty+=dy;V[0]=f.tx;V[1]=0;V[2]=f.tz;mv(V,0);f.tx=V[0];f.tz=V[2];mv(f.a0,0);mv(f.a,0);f.yaw+=dyaw;f.yaw0+=dyaw;f.tyaw+=dyaw;}
    for(const k of this.ch)for(let j=0;j<k.m;j++){mv(k.p,j*3);rv(k.v,j*3);}V[0]=this.x;V[1]=this.y;V[2]=this.z;mv(V,0);this.x=V[0];this.y=V[1];this.z=V[2];this.h+=dyaw;this.hs+=dyaw;rv(V,0);V[0]=this.vx;V[2]=this.vz;rv(V,0);this.vx=V[0];this.vz=V[2];if(this.pelY!=null)this.pelY+=dy;}

  update(dt,ctl){
    dt=clamp(dt||1/60,1/240,1/15);const y0=ctl.y||0,sitT=ctl.pose==='sit'?1:0,gY=ctl.groundY||(()=>y0),mood=ctl.mood==null?.3:ctl.mood;let speed=max(0,ctl.speed||0);
    // --- 位置のとび・乗り物の動き
    let dx=ctl.x-this.x,dz=ctl.z-this.z;const dd=hypot(dx,dz),dy=y0-this.y;
    if(!this.init&&(dd>1.5||abs(dy)>2)){this.init=true;this.place(ctl.x,y0,ctl.z,ctl.heading);dx=dz=0;}
    else if(!this.init&&(dd/dt>speed*1.6+.7||(sitT&&this.sit>.6))){this.carry(dx,sitT?dy:0,dz,sitT?wrap(ctl.heading-this.h):0);dx=dz=0;}
    this.init=false;this.x=ctl.x;this.y=y0;this.z=ctl.z;this.time+=dt;const t=this.time;
    // --- 速さ・向き
    const kv=ease(.07,dt),ovs=this.vs;this.vx+=(dx/dt-this.vx)*kv;this.vz+=(dz/dt-this.vz)*kv;if(!(speed>0)&&dd<1e-7){this.vx*=1-kv;this.vz*=1-kv;}this.vs+=(speed-this.vs)*kv;speed=this.vs;this.acc+=((this.vs-ovs)/dt-this.acc)*ease(.12,dt);
    const oh=this.hs,dh=wrap(ctl.heading-this.hs);this.hs+=dh*ease(.085,dt);this.h=ctl.heading;this.yr+=((this.hs-oh)/dt-this.yr)*ease(.06,dt);
    this.sit+=(sitT-this.sit)*ease(.13,dt);if(abs(sitT-this.sit)<.002)this.sit=sitT;const sit=this.sit;
    // --- しぐさの共通量
    const G=ctl.gesture,gn=G&&GESTURES[G.name]?G.name:null,gt=G?G.t:0,gl=gn?GESTURES[gn]:1;if(gn!==this.gname){this.gname=gn;if(gn){this.gside=1;if(G.target){const s=this._loc(G.target,V,0);this.gside=V[0]>.06?0:1;}}}
    const env=gn?sm(0,.22*gl,gt)*(1-sm(gl*.78,gl,gt)):0;let crouch=0,hop=0,tw=0,tip=0,excite=0,closed=0,twr=0,smile=lerp(.30,.85,mood),browUp=.12*mood;
    if(gn==='twirl'){tw=TAU*sm5((gt-.08)/(gl-.16));twr=(tw-(this.twirl||0))/dt;tip=sm(0,.25,gt)*(1-sm(gl-.3,gl,gt));smile=.9;excite=.5*env;}
    if(gn==='pet'){crouch=env;smile=.95;browUp=.9*env;}if(gn==='cheer'){const a=(gt-.28)/.52;hop=a>0&&a<1?.115*4*a*(1-a):0;crouch=.22*(sm(.05,.22,gt)*(1-sm(.24,.34,gt))+sm(.76,.86,gt)*(1-sm(.9,1.25,gt)));smile=1;browUp=.8*env;excite=env;}
    if(gn==='laugh'){closed=sm(.1,.3,gt)*(1-sm(gl-.35,gl-.1,gt));smile=1;excite=env*.6;}if(gn==='wonder'){browUp=1*env;tip=.35*env;smile=.75;}if(gn==='light'){browUp=.6*env;smile=.75;tip=.5*sm(.2,.45,gt)*(1-sm(.8,1.05,gt));}if(gn==='wave'||gn==='point')smile=max(smile,.8);if(gn==='ring'){tip=.6*sm(.05,.35,gt)*(1-sm(.4,.6,gt));crouch=.10*sm(.42,.62,gt)*(1-sm(.75,1.05,gt));}
    this.twirl=gn==='twirl'?tw:0;const kc=ease(.05,dt);this.crouch+=(crouch-this.crouch)*kc;this.hop=hop;this.tip+=(tip-this.tip)*kc;this.exc+=(excite-this.exc)*kc;this.smile+=(smile-this.smile)*ease(.12,dt);this.brow=(this.brow||0)+(browUp-(this.brow||0))*ease(.09,dt);
    const hd=this.hs+tw,sh=sin(hd),ch=cos(hd);this.hd=hd;
    // --- 足
    this._gait(dt,speed,gY,hd,this.yr+twr,sit,gn==='twirl'&&gt<gl-.12);
    // --- 骨盤
    const w=TAU*this.ph,vf=this.mov&&sit<.5?clamp(speed/1.25,0,1.15):0;this.vf=(this.vf||0)+(vf-(this.vf||0))*ease(.10,dt);const f=this.vf,r=this.run,br=.5-.5*cos(t*TAU/3.6),id=1-min(1,f*1.3),sw=sin(t*TAU/5.2);
    this.lean+=(clamp(this.acc*.030,-.14,.14)+f*.035+r*.10-this.lean)*ease(.10,dt);this.roll+=(clamp(-this.yr*speed*.035,-.12,.12)-this.roll)*ease(.10,dt);
    const cr=this.crouch*(1-sit),fL=this.foot[0],fR=this.foot[1];const gref=.5*(fL.gy+fR.gy);
    const lat=(1-sit)*(.0125*f*sin(w-.30)+id*(.013*sw*(1-this.exc))),bob=(1-r)*-.012*f*cos(2*(w-.50))+r*-.026*cos(2*(w-1.30));
    let py=gref+this.hipH-.007-.030*f-.022*r+bob+id*.0022*br-cr*.255+this.tip*.030+hop,fwd=(1-sit)*(cr*-.030+f*.012);
    const px=this.x+ch*lat+sh*fwd,pz=this.z-sh*lat+ch*fwd;
    if(sit<.999)for(let k=0;k<2;k++){const ft=this.foot[k];if(ft.st===0||sit>0){const hx=px+ch*this.hipX*ft.g,hz=pz-sh*this.hipX*ft.g,h2=(hx-ft.a[0])**2+(hz-ft.a[2])**2,Lm=(this.L1+this.L2)*.9975,lim=ft.a[1]+hop+sqrt(max(.01,Lm*Lm-h2))+(this.hipH-this.thY);const kk=.004,d=(py-lim)/kk;py=d>8?lim:d<-8?py:py-kk*Math.log(1+exp(d));if(ft.st===0&&!hop&&py<gref+this.hipH-.16-cr*.3&&sit<.1)ft.force=true;}}
    const seat=y0+(ctl.seatH||.42),pys=seat+.078;py=lerp(py,pys,sit);{const b0=py-hop;if(this.pelY==null||this.resetCloth)this.pelY=b0;const d=b0-this.pelY,mx=dt*(1.15+1.2*sit+(this.crouch>.02?1.2:0));this.pelY+=clamp(d,-mx*1.7,mx);py=this.pelY+hop;}
    const b=this.b,L=this.L,Q=this.Q,P=this.P,O=this.off;qeul(L,0,0,hd,0);qeul(T,0,this.lean*.45+cr*.34+.02-.05*sit,-.105*f*cos(w-.10)-.03*id*sin(t*.9)*(1-sit),this.roll*.5+.045*f*sin(w-.15)+.024*id*sw*(1-sit));qmul(Q,b.hips*4,L,0,T,0);P[b.hips*3]=px;P[b.hips*3+1]=py;P[b.hips*3+2]=pz;
    // --- 視線（胸・首・頭・目で分け合う）
    let ly=0,lp=0,le=0;if(ctl.look){V[0]=ctl.look[0]-px;V[1]=ctl.look[1]-(py+.52*this.S/1.15);V[2]=ctl.look[2]-pz;ly=wrap(atan2(V[0],V[2])-hd);lp=-atan2(V[1],hypot(V[0],V[2]));if(abs(ly)>2.3)ly=0,lp*=.3;le=1;}
    if(gn==='wonder')lp=lerp(lp,min(lp,-.36),env);if(gn==='pet'&&G.target){this._loc(G.target,V,0);ly=atan2(V[0],V[2]);lp=lerp(lp,.14,env);}else if(gn==='pet')lp=lerp(lp,.14,env);if((gn==='light'||gn==='point')&&G.target){this._loc(G.target,V,0);ly=clamp(atan2(V[0],V[2]),-1.3,1.3);lp=clamp(-atan2(V[1]-1.15,hypot(V[0],V[2])),-.6,.5);}else if(gn==='ring')lp=lerp(lp,-.45,env);if(gn==='twirl'){ly=0;lp=0;}
    ly=clamp(ly,-1.15,1.15);lp=clamp(lp,-.75,.70);this.lookY+=(ly-this.lookY)*ease(.13,dt);this.lookP+=(lp-this.lookP)*ease(.13,dt);
    this.sacT-=dt;if(this.sacT<0){this.sacT=.7+this._rnd()*2.4;const k=ctl.look?.35:1;this.sacY=(this._rnd()-.5)*.30*k;this.sacP=(this._rnd()-.5)*.12*k;}
    const Y=this.lookY,Pp=this.lookP,c2=cos(2*w-.9),ex=this.exc,ljump=gn==='laugh'?sin(gt*TAU*3.6)*env:0;
    const S=(i,x,y,z)=>{qeul(T,0,x,y,z);qmul(Q,b[i]*4,Q,(i==='spine'?b.hips:i==='chest'?b.spine:i==='neck'?b.chest:b.neck)*4,T,0);const p=(i==='spine'?b.hips:i==='chest'?b.spine:i==='neck'?b.chest:b.neck),k=b[i];qrot(V,0,Q,p*4,O[k*3],O[k*3+1],O[k*3+2]);P[k*3]=P[p*3]+V[0];P[k*3+1]=P[p*3+1]+V[1];P[k*3+2]=P[p*3+2]+V[2];};
    let chx=0,chy=0,chz=0;if(gn==='light'||gn==='point'){const g=this.gside?-1:1;chy=-g*.16*env;chz=-g*.05*env;}if(gn==='wave'){const g=this.gside?-1:1;chz=g*.05*env;chx=-.02*env;}if(gn==='cheer')chx=-.13*env*(hop>0?1:.5);if(gn==='wonder')chx=-.07*env;if(gn==='ring'){chx=-.10*sm(.05,.35,gt)*(1-sm(.42,.6,gt))+.10*sm(.42,.6,gt)*(1-sm(.8,1.1,gt));}if(gn==='laugh')chx=.05*env;
    S('spine',this.lean*.35+cr*.22+.010+.014*f*cos(2*w-.6)-.018*br*id+chx*.4+.05*sit,.085*f*cos(w-.18)+Y*.06+chy*.4,-this.roll*.2-.036*f*sin(w-.2)-.022*id*sw*(1-sit)+chz*.5);
    P[b.chest*3+1]+=0;S('chest',this.lean*.10+cr*.12-.012+.017*f*c2-.030*br*id+chx*.6,.105*f*cos(w-.28)+Y*.13+chy*.6,-.028*f*sin(w-.3)-.018*id*sw+chz*.5);
    const tilt=.05*sin(t*.83)*id+.06*mood*sin(t*.47+1)*id+(gn==='wave'?(this.gside?-.10:.10)*env:0)+(gn==='laugh'?.10*env:0)+(gn==='wonder'?.07*env:0);
    S('neck',-(this.lean*.45+cr*.35)*.5-.015*f*cos(2*w-1.2)+.020*br*id+Pp*.30,-.040*f*cos(w-.32)+Y*.32,tilt*.35);
    S('head',-(this.lean*.45+cr*.35)*.5-.022*f*cos(2*w-1.6)+.020*br*id+Pp*.50+ljump*.035-.04*ex,-.036*f*cos(w-.42)+Y*.36,tilt*.65-this.roll*.3);
    // --- 目・まぶた・口・眉
    this.blinkT-=dt;if(gn&&gn!=='laugh'&&env>.3&&this.blinkT<.12&&this.blinkT>0)this.blinkT=.12;if(this.blinkT<-.20)this.blinkT=1.6+this._rnd()*3.2;const bt=-this.blinkT,bl=bt>0?bt<.07?bt/.07:max(0,1-(bt-.07)/.12):0;this.eyec+=(closed-this.eyec)*ease(.05,dt);this.blink=max(sm(0,1,bl),this.eyec);
    const eY=clamp(Y*.13/.87*1.0+this.sacY*(1-.6*f),-.34,.34),eP=clamp(Pp*.22+this.sacP,-.24,.24);this.eyeY+=(eY-this.eyeY)*ease(.025,dt);this.eyeP+=(eP-this.eyeP)*ease(.025,dt);
    const hq=b.head*4,Sm=this.smile,cl=clamp(this.blink*1.0+.05*Sm+clamp(this.eyeP,-.1,.2)*.35-.07*this.brow,-.10,1),lo=(.05+.13*Sm*Sm+.10*this.eyec)*(1-0),full=this.lidMax*(1-lo*.62);
    for(const s of this.s){const set=(i,x,y,z,sc,ox,oy,oz)=>{qeul(T,0,x,y,z);qmul(Q,i*4,Q,hq,T,0);qrot(V,0,Q,hq,O[i*3]+ox,O[i*3+1]+oy,O[i*3+2]+oz);const p=b.head*3;P[i*3]=P[p]+V[0];P[i*3+1]=P[p+1]+V[1];P[i*3+2]=P[p+2]+V[2];this.sc[i]=sc;};
      set(s.eye,this.eyeP,this.eyeY,0,1-.075*sm(.30,.95,cl),0,0,0);set(s.lid,cl*full,0,0,1+.022*max(0,cl),0,0,0);set(s.lidh,cl*full*.5,0,0,1+.075*sin(PI*clamp(cl,0,1)*.5),0,0,0);set(s.lolid,-this.lidMax*lo*.62,0,0,1.004,0,0,0);
      set(s.brow,0,0,-s.g*.15*this.brow,1,0,.0055*this.brow+.0012*Sm,0);const m=Sm-.35;set(s.mouth,0,0,s.g*.20*m,1,s.g*.0058*m,.0088*m,-.0022*m);}
    // --- 腕
    for(let k=0;k<2;k++)this._armTarget(k,dt,ctl,gn,gt,gl,env,w,f,r,br,id,sit,cr,t);
    const ka=ease(gn==='wave'||gn==='pet'||gn==='laugh'?.035:.050,dt);for(let k=0;k<2;k++){const A=this.A[k],B=this.At[k];for(let i=0;i<AN;i++)A[i]+=(B[i]-A[i])*ka;this._arm(k);}
    // --- 脚
    for(let k=0;k<2;k++)this._leg(k,sit,seat,y0,hd,t,gY,hop,mood);
    // --- 布と髪
    this._cloth(dt,ctl.wind,seat,y0,gY,hd,sit,cr,t,gn,env);
    this._palette();
  }
  /** 世界の点を、体の正面を +z とした座標へ */
  _loc(p,o,i){const x=p[0]-this.x,z=p[2]-this.z,h=this.hs,c=cos(h),s=sin(h);o[i]=c*x-s*z;o[i+1]=p[1]-this.y;o[i+2]=s*x+c*z;}
  // ---------------------------------------------------------------- 足の運び
  _ankle(f,x,y,z,yaw,pitch,o){const c=pitch>0?this.heel:this.ball,cp=cos(pitch),sp=sin(pitch),oy=-c[1],oz=-c[2],lx=c[0]*f.g,ry=c[1]+oy*cp+oz*sp,rz=c[2]+oz*cp-oy*sp,cy=cos(yaw),sy=sin(yaw);o[0]=x+cy*0+sy*rz;o[1]=y+this.ankH+ry;o[2]=z+cy*rz;return lx;} // pitch>0 でつま先上げ
  _swing(f,dur,p=0){f.st=1;f.s=0;f.dur=dur;f.p0=p;f.a0.set(f.a);f.y0=f.gy;f.yaw0=f.yaw;f.pitch0=f.pitch;f.first=true;f.force=false;}
  _gait(dt,v,gY,hd,yr,sit,spin){
    {const sx=sin(this.h)*.22,sz=cos(this.h)*.22,a=gY(this.x+sx,this.z+sz),b=gY(this.x-sx*.6,this.z-sz*.6),q=a===a&&b===b?clamp((abs(a-b)/.35-.12)*1.6,0,1):0;this.slope=(this.slope||0)+(q-(this.slope||0))*ease(.06,dt);}
    const F=this.foot,go=(v>(this.mov?.07:.13)||spin)&&sit<.3;this.run+=(sm(1.62,2.05,v)*(go?1:0)-this.run)*ease(.12,dt);const r=this.run,fr=spin?4.3:min(3.9,(1.72+.86*v)*(1+.55*this.slope)),T_=2/fr,duty=spin?.62:lerp(lerp(.68,.585,sm(.2,1.4,v)),.43,r),dirx=v>.05?this.vx/max(.05,hypot(this.vx,this.vz)):0,dirz=v>.05?this.vz/max(.05,hypot(this.vx,this.vz)):0,vv=spin?0:min(v,hypot(this.vx,this.vz)+.02);
    if(go&&!this.mov){let k=F[0].st?0:F[1].st?1:-1;if(k<0){const e=f=>(f.x-this.x)*dirx+(f.z-this.z)*dirz;k=e(F[0])<e(F[1])?0:1;if(abs(e(F[0])-e(F[1]))<.02)k=this.yr>0?0:1;this.ph=frac(duty+.34*(1-duty)-k*.5);this.first=k;}else{this.ph=frac(duty+(1-duty)*F[k].s-k*.5);F[k].p0=F[k].s<.9?(duty+(1-duty)*F[k].s-F[k].s)/(1-F[k].s):duty;}this.mov=true;}
    if(!go&&this.mov){this.mov=false;for(const f of F)if(f.st)f.dur=max(.14,(1-f.p0)*T_);}
    if(this.mov)this.ph=frac(this.ph+dt/T_);
    const c0=cos(hd),s0=sin(hd),W=this.hipX*lerp(1.0,.72,clamp(v/1.2,0,1));
    for(let k=0;k<2;k++){const f=F[k],o=F[1-k];let p=0;
      if(this.mov){p=frac(this.ph+k*.5);if(!f.st){if((p>=duty&&p<.90)||(f.force&&o.st===0&&p>.25&&p<.90))this._swing(f,(1-p)*T_,p);}
        if(f.st){const s=p<f.p0-.02?1:clamp((p-f.p0)/(1-f.p0),0,1);f.s=max(f.s,s);}}
      else if(f.st)f.s=min(1,f.s+dt/f.dur);
      else if(!o.st&&sit<.3){const nx=this.x+c0*W*f.g,nz=this.z-s0*W*f.g,e=hypot(nx-f.x,nz-f.z)+.22*max(0,abs(wrap(hd+f.g*7*D-f.yaw))-.10),e2=hypot(this.x+c0*W*o.g-o.x,this.z-s0*W*o.g-o.z)+.22*max(0,abs(wrap(hd+o.g*7*D-o.yaw))-.10);if((e>.030&&e>=e2)||f.force){this._swing(f,lerp(.30,.20,clamp((e-.05)*4,0,1)));}}
      if(f.st){const s=f.s,tr=this.mov?(1-s)*(1-f.p0)*T_:0;let ax=this.x+this.vx*tr*(v>.05?1:0),az=this.z+this.vz*tr*(v>.05?1:0),yw=hd+clamp(yr*(tr+(this.mov?duty*T_*.45:0)),-1.1,1.1),lead=this.mov?vv*duty*T_*lerp(.44,.36,r):0,cy=cos(yw),sy=sin(yw);ax+=dirx*lead+cy*W*f.g;az+=dirz*lead-sy*W*f.g;const ty=yw+f.g*(this.mov?4:7)*D;
        // 段の縁を避ける：かかと・中央・つま先の高さがそろう所へずらす
        const fx=sin(ty),fz=cos(ty);let by=gY(ax,az);if(by==null||by!==by)by=this.y;const top=o.gy+.33;for(const q of[0,-.05,.05,-.10,.10,-.15,.15,-.20,-.26,-.32]){const X=ax+fx*q,Z=az+fz*q,a=gY(X-fx*.050,Z-fz*.050),m=gY(X+fx*.045,Z+fz*.045),e=gY(X+fx*.125,Z+fz*.125);if(abs(a-m)<.03&&abs(e-m)<.03&&m<top){ax=X;az=Z;by=m;break;}}
        const kt=f.first?1:ease(.05,dt);f.first=false;f.tx+=(ax-f.tx)*kt;f.tz+=(az-f.tz)*kt;f.tyaw+=wrap(ty-f.tyaw)*kt;f.ty=by;
        const strike=this.mov&&!spin?lerp(.10,.30,sm(.3,1.4,v))*(1-r*.55):spin?-.35:0,e=sm(0,1,s)*.55+sm5(s)*.45,up=f.ty-f.y0;f.strike=strike;
        const off=f.pitch0,kick=-(.12+.30*r)*f_v(v);let pit=s<.35?off+kick*sin(PI*min(1,s/.35)*.5):lerp(off+kick,strike,sm(.35,.92,s));
        this._ankle(f,f.tx,f.ty,f.tz,f.tyaw,strike,V);const yk=up>0?sm(0,.62,s):sm(.38,1,s),base=lerp(f.a0[1]-f.y0,V[1]-f.ty,e)+lerp(f.y0,f.ty,yk);
        const lift=(this.mov?lerp(.030,.055,sm(0,1.4,v)):.040)+abs(up)*.09;let ly=lift*sin(PI*s)**2*(1.15-.3*s)+r*.13*sin(PI*min(1,s*1.25))**2;const bx=.016*sin(PI*s)*f.g;f.a[0]=lerp(f.a0[0],V[0],e)+c0*bx;f.a[1]=base+ly;f.a[2]=lerp(f.a0[2],V[2],e)-s0*bx;f.pitch=pit;f.toe=max(0,-pit)*(1-sm(.05,.5,s))*.85;f.yawc=f.yaw0+wrap(f.tyaw-f.yaw0)*e;f.gy=lerp(f.y0,f.ty,e);
        if(s>=1){f.st=0;f.x=f.tx;f.z=f.tz;f.y=f.gy=f.ty;f.yaw=f.tyaw;f.pitch=strike;f.pt=0;}
      }
      if(!f.st){let pt=0;if(this.mov){const q=p/duty,off=spin?-.35:-lerp(.28,.72,sm(.3,1.4,v))*(1-.25*r);pt=q<.99?f.strike*(1-sm(0,lerp(.24,.45,r),q))+(spin?-.35:off*(clamp((q-.52)/.48,0,1)**1.7)):off;}else pt=-this.tip*.42-this.crouch*(1-this.sit)*.50*(this.crouch>.3?1:this.crouch/.3);
        f.pitch+=(pt-f.pitch)*(this.mov?ease(.018,dt):ease(.045,dt));this._ankle(f,f.x,f.y,f.z,f.yaw,f.pitch,f.a);f.toe=max(0,-f.pitch);f.yawc=f.yaw;}}
  }
  _leg(k,sit,seat,y0,hd,t,gY,hop,mood){
    const f=this.foot[k],s=this.s[k],Q=this.Q,P=this.P,O=this.off,R=this.rest,g=s.g,hi=this.b.hips;qrot(V,0,Q,hi*4,O[s.thigh*3],O[s.thigh*3+1],O[s.thigh*3+2]);const hx=P[hi*3]+V[0],hy=P[hi*3+1]+V[1],hz=P[hi*3+2]+V[2];P[s.thigh*3]=hx;P[s.thigh*3+1]=hy;P[s.thigh*3+2]=hz;
    let ax=f.a[0],ay=f.a[1]+hop,az=f.a[2],yaw=f.yawc,pit=hop>0?f.pitch-clamp(hop*6,0,.6):f.pitch,toe=f.toe;const c=cos(hd),sn=sin(hd);
    let px=sin(yaw)*.75+sn*.5,pz=cos(yaw)*.75+c*.5,pyv=0;const cr=this.crouch;if(sit>0){ // 座り：ももは座面、すねは下へ。床に届かなければ足をぶらぶらさせる
      const fl=y0,L=this.L1+this.L2,dang=sm(.0,.05,(hy-this.L1*.10-this.L2)-(fl+this.ankH)),q=dang*sin(t*2.6+k*2.6)*(.16+.14*mood),kz=this.L1*.985,sz=kz+.035+this.L2*sin(q+.10*dang),sy=max(fl+this.ankH,hy-this.L1*.10-this.L2*cos(q)*.985),X=g*this.hipX*.92,sx=hx+c*(X-g*this.hipX)+sn*sz,szw=hz-sn*(X-g*this.hipX)+c*sz;ax=lerp(ax,sx,sit);ay=lerp(ay,sy,sit);az=lerp(az,szw,sit);yaw=yaw+wrap(hd+g*.06-yaw)*sit;pit=lerp(pit,-.30*dang-q*.3,sit);toe*=1-sit;px=lerp(px,sn,sit);pz=lerp(pz,c,sit);pyv=.9*sit;}
    let ex=ax-hx,ey=ay-hy,ez=az-hz,d=hypot(ex,ey,ez);const L1=this.L1,L2=this.L2,m=(L1+L2)*.9992;this.over=max(this.over||0,d-(L1+L2));if(d>m){ex*=m/d;ey*=m/d;ez*=m/d;d=m;}d=max(d,abs(L1-L2)+.02);const ix=ex/d,iy=ey/d,iz=ez/d;pyv+=cr*.5;let kd=px*ix+pyv*iy+pz*iz;let qx=px-kd*ix+c*g*.10*(1+cr*1.2),qy=pyv-kd*iy,qz=pz-kd*iz-sn*g*.10*(1+cr*1.2);kd=qx*ix+qy*iy+qz*iz;qx-=kd*ix;qy-=kd*iy;qz-=kd*iz;const ql=1/hypot(qx,qy,qz);qx*=ql;qy*=ql;qz*=ql;
    const a=(L1*L1-L2*L2+d*d)/(2*d),h=sqrt(max(0,L1*L1-a*a)),kx=hx+ix*a+qx*h,ky=hy+iy*a+qy*h,kz=hz+iz*a+qz*h,nx=iy*qz-iz*qy,ny=iz*qx-ix*qz,nz=ix*qy-iy*qx;
    const seg=(i,j,x,y,z)=>{frame(F1,x,y,z,nx,ny,nz);frame(F2,O[j*3],O[j*3+1],O[j*3+2],-1,0,0);mT(M9,F1,F2);m2q(Q,i*4,M9);};seg(s.thigh,s.shin,kx-hx,ky-hy,kz-hz);seg(s.shin,s.foot,ax=hx+ix*d-kx,ay=hy+iy*d-ky,az=hz+iz*d-kz);P[s.shin*3]=kx;P[s.shin*3+1]=ky;P[s.shin*3+2]=kz;P[s.foot*3]=hx+ix*d;P[s.foot*3+1]=hy+iy*d;P[s.foot*3+2]=hz+iz*d;
    this._half(s.thigh,s.shin,s.shinh,.5);P.copyWithin(s.shinh*3,s.shin*3,s.shin*3+3);
    qeul(Q,s.foot*4,-pit,yaw,0);qeul(T,0,-toe,0,0);qmul(Q,s.toe*4,Q,s.foot*4,T,0);this._pos(s.toe,s.foot);
  }
  _half(par,ch,h,t){const Q=this.Q;qmulc(T,8,Q,par*4,Q,ch*4);if(T[11]<0){T[8]=-T[8];T[9]=-T[9];T[10]=-T[10];T[11]=-T[11];}T[8]*=t;T[9]*=t;T[10]*=t;T[11]=T[11]*t+1-t;qnorm(T,8);qmul(Q,h*4,Q,par*4,T,8);}
  _pos(i,p){const O=this.off,P=this.P;qrot(V,20,this.Q,p*4,O[i*3],O[i*3+1],O[i*3+2]);P[i*3]=P[p*3]+V[20];P[i*3+1]=P[p*3+1]+V[21];P[i*3+2]=P[p*3+2]+V[22];}
  // ---------------------------------------------------------------- 腕
  _set(A,dx,dy,dz,re,px,py,pz,ci,cf,ct){const l=1/hypot(dx,dy,dz);A[0]=dx*l;A[1]=dy*l;A[2]=dz*l;A[3]=re;A[4]=px;A[5]=py;A[6]=pz;A[14]=ci;A[15]=cf;A[16]=ct;}
  _ori(A,w,fx,fy,fz,nx,ny,nz){A[7]=fx;A[8]=fy;A[9]=fz;A[10]=nx;A[11]=ny;A[12]=nz;A[13]=w;}
  /** 手を体の座標（正面 +z、足元 0、外向き +x）の点へ：肩から見た向きと距離に直す */
  _toBody(A,k,x,y,z){const g=this.s[k].g,h=this.hd,c=cos(h),s=sin(h),wx=this.x+c*x*g+s*z,wz=this.z-s*x*g+c*z;this._toWorld(A,k,wx,this.y+y+this.hop,wz);}
  _toWorld(A,k,wx,wy,wz,mx=.985){const s=this.s[k],i=s.shoulder,p=this.b.chest,O=this.off;qrot(V,0,this.Q,p*4,O[i*3],O[i*3+1],O[i*3+2]);qrot(V,3,this.Q,p*4,O[s.upperarm*3],O[s.upperarm*3+1],O[s.upperarm*3+2]);const P=this.P,x=wx-P[p*3]-V[0]-V[3],y=wy-P[p*3+1]-V[1]-V[4],z=wz-P[p*3+2]-V[2]-V[5],d=hypot(x,y,z)||1e-6;qrotc(V,0,this.Q,p*4,x/d,y/d,z/d);A[0]=V[0]*s.g;A[1]=V[1];A[2]=V[2];A[3]=clamp(d/(this.A1+this.A2),.30,mx);}
  _dirW(A,o,k,x,y,z){qrotc(V,6,this.Q,this.b.chest*4,x,y,z);A[o]=V[6]*this.s[k].g;A[o+1]=V[7];A[o+2]=V[8];}
  _armTarget(k,dt,ctl,gn,gt,gl,env,w,f,r,br,id,sit,cr,t){
    const A=this.At[k],B=this.Ab,g=this.s[k].g,L=this.S,o=k?PI:0,a=-cos(w-o-.22)*f,el=-cos(w-o-.62)*f,q=a*lerp(.42,.62,r),dn=lerp(1,.95,r);
    // ふだん：体の横に下ろし、歩きに合わせて振る（走りではひじを曲げる）
    this._set(B,lerp(.30,.34,f)+.012*sin(t*1.1+k)*id,-cos(q)*dn,sin(q)+.10+.14*r,lerp(.955+.006*br*id,.925-.035*max(0,el),f)-.20*r-.05*r*el,.16,-.05,-1,.30+.05*el,.42+.05*el,.12);this._ori(B,.0,0,-1,0,-1,0,0);B[CL]=-.05+.018*br*id+.02*f*a;
    if(sit>0){const S=A;this._toBody(S,k,.055*L,(ctl.seatH||.42)+.150,.200*L);for(let i=0;i<4;i++)B[i]=lerp(B[i],S[i],sit);B[4]=lerp(B[4],.9,sit);B[5]=lerp(B[5],-.4,sit);B[6]=lerp(B[6],-.6,sit);this._ori(B,sit*.9,-.55,-.12,.83,0,-1,-.12);}
    A.set(B);if(cr>.02&&gn!=='pet'){}
    if(!gn){A[NX-3]=B[7];return;}
    const main=k===this.gside,C=this.Ag||(this.Ag=new Float64Array(AN));C.set(B);let e=env;const T=ctl.gesture.target,hipL=sm(0,.3,gt);
    if(gn==='wave'&&main){const s=sin((gt-.38)*TAU*1.95)*sm(.30,.5,gt)*(1-sm(gl-.55,gl-.3,gt));this._set(C,.62+.20*s,.62-.04*abs(s),.44,.80,.75,-1,-.15,.03,.05,-.10);this._ori(C,1,.05+.50*s,1,.10,0,-.06,1);C[CL]=.10;e=sm(0,.42,gt)*(1-sm(gl-.52,gl,gt));}
    else if(gn==='light'){if(main){const a=sm(0,.20,gt)*(1-sm(.18,.42,gt)),x=[0,0,0];if(T)this._toWorld(C,k,T[0],T[1],T[2],.955);else{this._set(C,.55,.95,.80,.955,1,-.8,-.4,0,0,0);}
        const X=C[0],Y=C[1],Z=C[2];C[0]=lerp(X,.15,a);C[1]=lerp(Y,-.35,a);C[2]=lerp(Z,.95,a);C[3]=lerp(.965,.55,a);C[4]=1;C[5]=-.8;C[6]=-.35;C[CI]=-.02;C[CF]=.16;C[CT]=-.12;this._ori(C,1,X,Y+.18,Z,.15,-.75,.35+.4*Y);C[CL]=.08+.12*max(0,Y);e=sm(0,.16,gt)*(1-sm(.80,1.08,gt));}
      else{this._set(C,.62,-.95,-.22,.90,.5,0,-1,.15,.2,0);e*=.8;}}
    else if(gn==='point'){if(main){if(T)this._toWorld(C,k,T[0],T[1],T[2],.98);else this._set(C,.22,.26,1,.98,.8,-1,-.2,0,0,0);C[3]=.975;C[4]=.9;C[5]=-.9;C[6]=-.2;const X=C[0],Y=C[1],Z=C[2];this._ori(C,1,X,Y,Z,-.55,-.85,0);C[CI]=-.06;C[CF]=1.18;C[CT]=.45;C[CL]=.06;e=sm(0,.40,gt)*(1-sm(gl-.5,gl,gt));}else{this._set(C,.55,-1,-.05,.93,.4,0,-1,.3,.4,.1);e*=.7;}}
    else if(gn==='ring'){if(main){const pull=sm(.40,.60,gt)*(1-sm(.68,.95,gt)),up=.2*sm(.0,.38,gt);if(T)this._toWorld(C,k,T[0],T[1]-.11*pull,T[2]);else this._set(C,.10,1-.55*pull,.42+.12*pull,.93-.30*pull,1,-.6,-.2,0,0,0);C[4]=1;C[5]=-.5;C[6]=-.1;this._ori(C,.9,-.05,1,.12,-.35,0,.95);const gr=sm(.22,.38,gt)*(1-sm(.78,.95,gt));C[CI]=lerp(.05,1.25,gr);C[CF]=lerp(.05,1.35,gr);C[CT]=lerp(-.1,.55,gr);C[CL]=.20*(1-.6*pull);e=sm(0,.34,gt)*(1-sm(.80,1.18,gt));}else{this._set(C,.50,-1,.05,.93,.4,0,-1,.3,.4,.1);e*=.6;}}
    else if(gn==='cheer'){const s=sin(gt*TAU*2.4+k*.6)*.10;this._set(C,.50+s,1,.16,.93,1,-.6,-.35,-.05,-.02,-.18);this._ori(C,1,.30+s*1.5,1,.10,-.1,-.05,1);C[CL]=.22;e=sm(.10,.38,gt)*(1-sm(gl-.5,gl-.02,gt));}
    else if(gn==='twirl'){this._set(C,.86,-.92,.10+.05*sin(gt*5),.93,.35,.25,-1,.55,.95,.45);this._ori(C,.9,.72,-.68,.12,-.30,-.90,.10);C[CL]=.02;e=sm(0,.30,gt)*(1-sm(gl-.32,gl,gt));}
    else if(gn==='pet'){if(main){const s=sin(max(0,gt-.55)*TAU*1.35)*sm(.55,.75,gt)*(1-sm(1.5,1.75,gt));if(T)this._toWorld(C,k,T[0]+cos(this.hd)*.045*s*g,T[1]+.055,T[2]-sin(this.hd)*.045*s*g);else this._toBody(C,k,-.02*L+.05*s,.30,.40);C[4]=1;C[5]=.1;C[6]=-.5;this._ori(C,.95,-.12,-.35,1,0,-1,-.25);C[CI]=.22+.1*s;C[CF]=.28+.1*s;C[CT]=.05;}else{this._toBody(C,k,.075*L,.375*L,.225*L);C[4]=.9;C[5]=.2;C[6]=-.6;this._ori(C,.8,-.5,-.35,.7,0,-1,-.3);}e=sm(.05,.55,gt)*(1-sm(gl-.62,gl-.05,gt));}
    else if(gn==='laugh'){if(main){const h=this.b.head;qrot(V,9,this.Q,h*4,.058*L*g,-.034*L,.128*L);this._toWorld(C,k,this.P[h*3]+V[9],this.P[h*3+1]+V[10],this.P[h*3+2]+V[11]);C[4]=.8;C[5]=-1;C[6]=-.1;this._ori(C,1,-.93,.34,.05,-.05,-.10,-1);C[CI]=.35;C[CF]=.45;C[CT]=.05;}else{this._toBody(C,k,-.02*L,.80*L+.0,.135*L);C[4]=1;C[5]=-.5;C[6]=-.5;this._ori(C,1,-1,.08,.15,.1,-.1,-1);C[CI]=.15;C[CF]=.2;}C[CL]=.06+.03*sin(gt*TAU*3.6);e=sm(0,.30,gt)*(1-sm(gl-.38,gl,gt));}
    else if(gn==='wonder'){this._toBody(C,k,.013*L,.845*L+this.tip*.03+.004*sin(gt*7),.172*L);C[4]=1;C[5]=-.75;C[6]=-.25;this._ori(C,1,-.10,.94,.32,-1,-.08,-.05);C[CI]=.06;C[CF]=.10;C[CT]=.10;C[CL]=.05;e=sm(0,.45,gt)*(1-sm(gl-.5,gl,gt));}
    // 向きは球の上を通るように混ぜる（体の中を通り抜けない）
    for(let i=0;i<AN;i++)A[i]=lerp(B[i],C[i],e);const m=4*e*(1-e);A[2]+=.38*m*(C[0]*B[0]+C[1]*B[1]+C[2]*B[2]<.6?1:.3);A[0]+=.16*m;const l=1/(hypot(A[0],A[1],A[2])||1);A[0]*=l;A[1]*=l;A[2]*=l;if(B[WO]<.01){for(let i=7;i<13;i++)A[i]=C[i];}
  }
  _arm(k){
    const A=this.A[k],s=this.s[k],g=s.g,Q=this.Q,P=this.P,O=this.off,ch=this.b.chest;qeul(T,0,0,0,g*A[CL]);qmul(Q,s.shoulder*4,Q,ch*4,T,0);this._pos(s.shoulder,ch);this._pos(s.upperarm,s.shoulder);
    qrot(V,0,Q,ch*4,A[0]*g,A[1],A[2]);let l=1/hypot(V[0],V[1],V[2]);const dx=V[0]*l,dy=V[1]*l,dz=V[2]*l;qrot(V,3,Q,ch*4,A[4]*g,A[5],A[6]);let px=V[3],py=V[4],pz=V[5],c=px*dx+py*dy+pz*dz;px-=c*dx;py-=c*dy;pz-=c*dz;l=1/(hypot(px,py,pz)||1e-6);px*=l;py*=l;pz*=l;
    const L1=this.A1,L2=this.A2,d=clamp(A[3],.3,.9985)*(L1+L2),a=(L1*L1-L2*L2+d*d)/(2*d),h=sqrt(max(0,L1*L1-a*a)),sx=P[s.upperarm*3],sy=P[s.upperarm*3+1],sz=P[s.upperarm*3+2],ex=dx*a+px*h,ey=dy*a+py*h,ez=dz*a+pz*h,wx=dx*d,wy=dy*d,wz=dz*d,nx=py*dz-pz*dy,ny=pz*dx-px*dz,nz=px*dy-py*dx,ca=cos(this.arm),sa=sin(this.arm),r0=g*ca,r1=-sa;
    frame(F1,ex,ey,ez,nx,ny,nz);frame(F2,O[s.forearm*3],O[s.forearm*3+1],O[s.forearm*3+2],r1,-r0,0);mT(M9,F1,F2);m2q(Q,s.upperarm*4,M9);P[s.forearm*3]=P[s.forearmh*3]=sx+ex;P[s.forearm*3+1]=P[s.forearmh*3+1]=sy+ey;P[s.forearm*3+2]=P[s.forearmh*3+2]=sz+ez;
    frame(F1,wx-ex,wy-ey,wz-ez,nx,ny,nz);frame(F2,O[s.hand*3],O[s.hand*3+1],O[s.hand*3+2],r1,-r0,0);mT(M9,F1,F2);m2q(Q,s.forearm*4,M9);P[s.hand*3]=sx+wx;P[s.hand*3+1]=sy+wy;P[s.hand*3+2]=sz+wz;
    P.copyWithin(s.upperarmh*3,s.upperarm*3,s.upperarm*3+3);this._half(s.shoulder,s.upperarm,s.upperarmh,.5);this._half(s.upperarm,s.forearm,s.forearmh,.5);
    // 手：ふだんは前腕に付いて少し内へ、しぐさでは指先と手のひらの向きを指定
    qeul(T,0,-.06,g*-.12,g*-.10);qmul(T,4,Q,s.forearm*4,T,0);const wo=A[WO];if(wo>.01){qrot(V,0,Q,ch*4,A[7]*g,A[8],A[9]);qrot(V,3,Q,ch*4,A[10]*g,A[11],A[12]);frame(F1,V[0],V[1],V[2],V[3],V[4],V[5]);frame(F2,r0,r1,0,-sa*g,-ca,0);mT(M9,F1,F2);m2q(T,12,M9);qnlerp(Q,s.hand*4,T,4,T,12,sm(0,1,min(1,wo)));}else for(let i=0;i<4;i++)Q[s.hand*4+i]=T[4+i];
    // 前腕のひねり：手首のねじれを途中の骨と分け合う
    qmulc(T,8,Q,s.forearm*4,Q,s.hand*4);let tw=T[8]*r0+T[9]*r1,ww=T[11];if(ww<0){tw=-tw;ww=-ww;}const ta=clamp(2*atan2(tw,ww),-2.6,2.6)*.58,st=sin(ta/2);qset(T,8,r0*st,r1*st,0,cos(ta/2));qmul(Q,s.twist*4,Q,s.forearm*4,T,8);this._pos(s.twist,s.forearm);
    const fi=(i,p,x,y,z)=>{qeul(T,0,x,y,z);qmul(Q,i*4,Q,p*4,T,0);this._pos(i,p);};fi(s.index1,s.hand,0,0,-g*A[CI]);fi(s.index2,s.index1,0,0,-g*A[CI]*1.15);fi(s.fing1,s.hand,0,0,-g*A[CF]);fi(s.fing2,s.fing1,0,0,-g*A[CF]*1.15);fi(s.thumb,s.hand,.25*A[CT],g*.55*A[CT],-g*.35*A[CT]);
  }
  // ---------------------------------------------------------------- 布と髪
  _sitShape(){
    // 座った時のスカートの節（骨盤の関節から見た位置）。前はももの上→ひざ→すねの前、後ろは座面とももの間
    const S=this.S/1.15,path=(pts,len)=>{let l=0,i=1;for(;i<pts.length;i++){const d=hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1],pts[i][2]-pts[i-1][2]);if(l+d>=len||i===pts.length-1){const t=(len-l)/d;return pts[i].map((x,q)=>pts[i-1][q]+(x-pts[i-1][q])*t);}l+=d;}};
    const fr=[[0,.10,.082],[0,.080,.13],[0,.080,.22],[0,.066,.325],[0,.000,.392],[0,-.50,.382]],si=[[.078,.10,.02],[.150,.02,.06],[.158,-.005,.20],[.150,-.030,.310],[.146,-.09,.335],[.150,-.50,.325]],ba=[[0,.10,-.045],[0,.00,-.125],[0,-.060,-.105],[0,-.064,.02],[0,-.066,.20],[0,-.12,.252],[0,-.50,.255]];
    for(const c of this.sk){const a=c.az,x=sin(a),f=cos(a),o=new Float64Array(c.m*3);let l=0;for(let j=0;j<c.m;j++){l+=c.len[j];const m=f>=0?path(fr,l):path(ba,l),s=path(si,l),k=abs(x),kk=k*k*k*k;for(let q=0;q<3;q++)o[j*3+q]=((1-kk)*m[q]+kk*s[q]);o[j*3]=s[0]*x*1.0+(abs(x)>.6&&abs(x)<.8?.03*Math.sign(x):0);for(let q=0;q<3;q++)o[j*3+q]*=S;}c.sit=o;}
  }
  /** 鎖 c の区間 j の枠（下向き・横向き）。rest=true は基本姿勢 */
  _chainFrame(c,j,p,m,rest){
    const i=j*3,k=i+3;let tx,ty,tz;
    if(c.kind===0){const n=this.nSk,A=this.sk[(c.id+1)%n],B=this.sk[(c.id+n-1)%n],a=rest?A.r:A.p,b=rest?B.r:B.p;tx=a[i]+a[k]-b[i]-b[k];ty=a[i+1]+a[k+1]-b[i+1]-b[k+1];tz=a[i+2]+a[k+2]-b[i+2]-b[k+2];}
    else if(c.kind===1){const a=rest?this.cp[0].r:this.cp[0].p,b=rest?this.cp[2].r:this.cp[2].p;tx=a[i]+a[k]-b[i]-b[k];ty=a[i+1]+a[k+1]-b[i+1]-b[k+1];tz=a[i+2]+a[k+2]-b[i+2]-b[k+2];if(c.id!==1){const q=rest?this.cp[1].r:this.cp[1].p,s=c.id===0?1:-1;tx=tx*.5+s*(p[i]+p[k]-q[i]-q[k]);ty=ty*.5+s*(p[i+1]+p[k+1]-q[i+1]-q[k+1]);tz=tz*.5+s*(p[i+2]+p[k+2]-q[i+2]-q[k+2]);}}
    else if(rest){tx=1;ty=0;tz=0;}else{const u=c.hx;tx=lerp(u[0],u[3],j/3);ty=lerp(u[1],u[4],j/3);tz=lerp(u[2],u[5],j/3);}
    const dx=p[k]-p[i],dy=p[k+1]-p[i+1],dz=p[k+2]-p[i+2];frame(m,dx,dy,dz,tx,ty,tz);return hypot(dx,dy,dz);
  }
  _caps(){ // 脚と靴の太さ（始点・終点・半径）
    const C=this.cap,P=this.P,S=this.S/1.15;let i=0;for(const s of this.s){const a=s.thigh*3,b=s.shin*3,c=s.foot*3;qrot(V,0,this.Q,s.foot*4,0,-.030*S,-.020*S);qrot(V,3,this.Q,s.foot*4,0,-.045*S,.095*S);
      const put=(x,y,z,X,Y,Z,r,R)=>{C[i++]=x;C[i++]=y;C[i++]=z;C[i++]=X;C[i++]=Y;C[i++]=Z;C[i++]=r;C[i++]=R;};put(P[a],P[a+1],P[a+2],P[b],P[b+1],P[b+2],.058*S,.048*S);put(P[b],P[b+1],P[b+2],P[c],P[c+1],P[c+2],.048*S,.034*S);put(P[c]+V[0],P[c+1]+V[1],P[c+2]+V[2],P[c]+V[3],P[c+1]+V[4],P[c+2]+V[5],.034*S,.032*S);}
  }
  _cloth(dt,wind,seat,y0,gY,hd,sit,cr,t,gn,env){
    const P=this.P,Q=this.Q,b=this.b,wx0=wind?wind[0]:0,wx=wx0,wy=wind?wind[1]:0,wz0=wind?wind[2]:0,wz=wz0,W=hypot(wx,wy,wz),n=max(1,Math.ceil(dt/.0185-1e-6)),h=dt/n,S=this.S/1.15;
    const ch=b.chest,hx=P[b.hips*3],hy=P[b.hips*3+1],hz=P[b.hips*3+2];
    // 向き：骨盤・胸・頭の水平の向き
    const yawOf=i=>{qrot(V,0,Q,i*4,0,0,1);return atan2(V[0],V[2]);},yh=yawOf(b.hips),yc=yawOf(ch),yd=yawOf(b.head);this._caps();
    qrot(V,0,Q,b.head*4,1,0,0);qrot(V,3,Q,ch*4,1,0,0);const X=this.hx||(this.hx=new Float64Array(6));for(let i=0;i<6;i++)X[i]=V[i];
    // 目標の形と付け根
    for(const c of this.ch){const g=c.g,r=c.r,pin=c.pinI??(c.pinI=this.ix[c.pin]);c.hx=X;const R=this.rest;qrot(V,0,Q,pin*4,r[0]-R[pin*3],r[1]-R[pin*3+1],r[2]-R[pin*3+2]);const rx=P[pin*3]+V[0],ry=P[pin*3+1]+V[1],rz=P[pin*3+2]+V[2];
      for(let j=0;j<c.m;j++){const u=j/(c.m-1),yw=c.kind===0?yh:c.kind===1?yc+wrap(yh-yc)*u:yd+wrap(yc-yd)*min(1,u*1.6),cs=cos(yw),sn=sin(yw),x=r[j*3]-r[0],y=r[j*3+1]-r[1],z=r[j*3+2]-r[2];g[j*3]=rx+cs*x+sn*z;g[j*3+1]=ry+y;g[j*3+2]=rz-sn*x+cs*z;
        if(c.kind===0&&j){ // 骨盤の傾きに少し付いていく
          qrot(V,0,Q,b.hips*4,r[j*3]-R[b.hips*3],r[j*3+1]-R[b.hips*3+1],r[j*3+2]-R[b.hips*3+2]);for(let q=0;q<3;q++)g[j*3+q]=lerp(g[j*3+q],P[b.hips*3+q]+V[q],.30);
          if(gn==='twirl'){const f=.16*env*u;g[j*3]+=(g[j*3]-hx)*f*2.2;g[j*3+2]+=(g[j*3+2]-hz)*f*2.2;g[j*3+1]+=.10*env*u*u;}
          if(sit>0){const q=c.sit,c2=cos(yh),s2=sin(yh),X_=hx+c2*q[j*3]+s2*q[j*3+2],Z_=hz-s2*q[j*3]+c2*q[j*3+2];g[j*3]=lerp(g[j*3],X_,sit);g[j*3+1]=lerp(g[j*3+1],max(hy+q[j*3+1],y0+.02),sit);g[j*3+2]=lerp(g[j*3+2],Z_,sit);}}
        if(c.kind===1&&sit>0&&j){const top=ry-(seat+.030),k=u;V[0]=0;const c2=cos(yh),s2=sin(yh),lx=(r[j*3])*lerp(1,.80,u),lz=-(.115+.030*u)*S;g[j*3]=lerp(g[j*3],hx+c2*lx+s2*lz,sit);g[j*3+1]=lerp(g[j*3+1],ry-top*k,sit);g[j*3+2]=lerp(g[j*3+2],hz-s2*lx+c2*lz,sit);}
      }
      c.px=c.p[0];c.py=c.p[1];c.pz=c.p[2];if(this.init0!==false||this.resetCloth)for(let i=0;i<c.p.length;i++){c.p[i]=g[i];c.v[i]=0;}}
    if(this.init0!==false){this.init0=false;}this.resetCloth=false;
    // もつれた布は、しばらく続いたら元の形へほどく
    for(const c of this.ch){if(c.kind!==0)continue;const o=(c.m-1)*3,e=hypot(c.p[o]-c.g[o],c.p[o+1]-c.g[o+1],c.p[o+2]-c.g[o+2]);c.bad=e>.20&&sit<.05?min(1.2,(c.bad||0)+dt):max(0,(c.bad||0)-dt*3);if(c.bad>.4){const k=1-exp(-dt*9);for(let i=3;i<c.p.length;i++){c.p[i]+=(c.g[i]-c.p[i])*k;c.v[i]*=1-k;}}}
    const fwx=sin(yc),fwz=cos(yc),fa=max(0,wx*fwx+wz*fwz-1.2)*.85,cwx=wx-fwx*fa,cwz=wz-fwz*fa;this.sS=max(sit,(this.sS||0)*exp(-dt/.28));const sS=this.sS,gust=1+.28*sin(t*3.1)+.22*sin(t*7.3+1.3)+.12*sin(t*13.7);
    for(let it=0;it<n;it++){const a=(it+1)/n;
      for(const c of this.ch){const p=c.p,v=c.v,q=c.q,g=c.g;const wx=c.kind===1?cwx:wx0,wz=c.kind===1?cwz:wz0;const fl=W>.3?W*(c.kind===1?.62:c.kind===0?.10:.42):0,ks=1+sS*(c.kind<2?5:0);
        // 付け根は 1 コマの中でも直線でつなぐ
        const ox=c.px,oy=c.py,oz=c.pz,rvx=(g[0]-ox)/dt,rvy=(g[1]-oy)/dt,rvz=(g[2]-oz)/dt;p[0]=ox+(g[0]-ox)*a;p[1]=oy+(g[1]-oy)*a;p[2]=oz+(g[2]-oz)*a;const sx=(g[0]-ox)*(a-1),sy=(g[1]-oy)*(a-1),sz=(g[2]-oz)*(a-1);
        for(let j=1;j<c.m;j++){const i=j*3,k=c.k[j]*ks,dm=2*c.z*sqrt(k)*(1+(c.kind<2?sS:sit)),u=j/(c.m-1),ph=t*(5.2+W*.35)-j*1.25+c.id*.9;const ax=wx*gust-v[i],ay=wy*gust-v[i+1],az=wz*gust-v[i+2],A=(c.c1+c.c2*hypot(ax,ay,az))*(1-.75*sit*(c.kind<2?1:0))*(.45+.55*u),fx=fl*sin(ph)*u*(1-.8*sit),fy=fl*.45*cos(ph*1.3)*u*(1-.8*sit),wl=W>1e-3?1/W:0;
          let e=1/(1+h*(dm+A)+h*h*k);v[i]=(v[i]+h*(k*(g[i]+sx-p[i])+dm*rvx+A*wx*gust+wz*wl*fx))*e;v[i+1]=(v[i+1]+h*(k*(g[i+1]+sy-p[i+1])+dm*rvy+A*wy*gust+fy))*e;v[i+2]=(v[i+2]+h*(k*(g[i+2]+sz-p[i+2])+dm*rvz+A*wz*gust-wx*wl*fx))*e;
          q[i]=p[i];q[i+1]=p[i+1];q[i+2]=p[i+2];p[i]+=h*v[i];p[i+1]+=h*v[i+1];p[i+2]+=h*v[i+2];}}
      // --- 長さとぶつかり
      for(let k=0;k<3;k++){for(const c of this.ch)this._len(c,sit);this._skirtHit(sit,hx,hz,yh,y0,gY,cr,k);}
      this._capeHit(hx,hy,hz,yh,sit,seat,y0,W);this._hairHit();
      for(const c of this.ch){const p=c.p,v=c.v,q=c.q;const mv=c.kind===0?9:5+W*.5;for(let i=3;i<p.length;i+=3){let a=(p[i]-q[i])/h,b=(p[i+1]-q[i+1])/h,d=(p[i+2]-q[i+2])/h;const l=hypot(a,b,d);if(l>mv){const k=mv/l;a*=k;b*=k;d*=k;}v[i]=a;v[i+1]=b;v[i+2]=d;}}}
  }
  _len(c,sit){const p=c.p;for(let j=1;j<c.m;j++){const i=j*3,k=i-3,l0=c.len[j]*(c.kind===1?lerp(1,.60,sit):1);let x=p[i]-p[k],y=p[i+1]-p[k+1],z=p[i+2]-p[k+2];const l=hypot(x,y,z)||1e-6;if(sit>.05&&c.kind<2){const lo=l0*(1-.35*sit),hi=l0*(1+.18*sit);if(l>lo&&l<hi)continue;const s=(l<lo?lo:hi)/l;p[i]=p[k]+x*s;p[i+1]=p[k+1]+y*s;p[i+2]=p[k+2]+z*s;}else{const s=l0/l;p[i]=p[k]+x*s;p[i+1]=p[k+1]+y*s;p[i+2]=p[k+2]+z*s;if(c.kind&&j>1){const e=k-3,ux=p[k]-p[e],uy=p[k+1]-p[e+1],uz=p[k+2]-p[e+2],ul=1/(hypot(ux,uy,uz)||1e-6);let X=p[i]-p[k],Y=p[i+1]-p[k+1],Z=p[i+2]-p[k+2];const co=(X*ux+Y*uy+Z*uz)*ul/l0,lim=.88;if(co<lim){const a=min(1,(lim-co)*1.6);X+=ux*ul*l0*a;Y+=uy*ul*l0*a;Z+=uz*ul*l0*a;const m=l0/(hypot(X,Y,Z)||1e-6);p[i]=p[k]+X*m;p[i+1]=p[k+1]+Y*m;p[i+2]=p[k+2]+Z*m;}}}}}
  _skirtHit(sit,hx,hz,yh,y0,gY,cr,pass){
    const K=this.sk,N=this.nSk,C=this.cap,S=this.S/1.15,off=sit>.45;
    // 鎖ごとに受け持つ向きから外れない（立ち上がる時に、後ろの布が脚の前へ残らない）
    if(sit<.6){const ws=1-sm(.25,.6,sit);for(const c of K){const a=c.az+yh,ox=sin(a),oz=cos(a),p=c.p,g=c.g;for(let i=3;i<15;i+=3){const x=p[i]-hx,z=p[i+2]-hz,r=x*ox+z*oz,rg=((g[i]-hx)*ox+(g[i+2]-hz)*oz)*.62;if(r<rg){p[i]+=ox*(rg-r)*ws;p[i+2]+=oz*(rg-r)*ws;}const tx=oz,tz=-ox,t=x*tx+z*tz,tm=.40*max(rg,r)+.02;if(abs(t)>tm){const k=(abs(t)-tm)*(t>0?-1:1)*ws;p[i]+=tx*k;p[i+2]+=tz*k;}}}}if(!off)for(let c=0;c<N;c++){const a=K[c].p,b=K[(c+1)%N].p;
      for(let j=1;j<5;j++)for(let ui=0;ui<2;ui++){const u=ui*.5,i1=j*3,i0=i1-3,mg=(.010+.021*((j-u)/4))*S;for(let ti=0;ti<3;ti++){const tt=ti/3,A1=(1-tt)*(1-u),A0=(1-tt)*u,B1=tt*(1-u),B0=tt*u,x=a[i1]*A1+a[i0]*A0+b[i1]*B1+b[i0]*B0,y=a[i1+1]*A1+a[i0+1]*A0+b[i1+1]*B1+b[i0+1]*B0,z=a[i1+2]*A1+a[i0+2]*A0+b[i1+2]*B1+b[i0+2]*B0;let gx=0,gy=0,gz=0;
        for(let k=0;k<48;k+=8){const dx=C[k+3]-C[k],dy=C[k+4]-C[k+1],dz=C[k+5]-C[k+2];let s=((x-C[k])*dx+(y-C[k+1])*dy+(z-C[k+2])*dz)/(dx*dx+dy*dy+dz*dz);s=s<0?0:s>1?1:s;const nx=x-C[k]-dx*s,ny=y-C[k+1]-dy*s,nz=z-C[k+2]-dz*s,R=C[k+6]+(C[k+7]-C[k+6])*s+mg,d2=nx*nx+ny*ny+nz*nz;if(d2<R*R){const d=sqrt(d2)||1e-6;let ox=x-hx,oz=z-hz;const ol=1/(hypot(ox,oz)||1e-6);ox*=ol;oz*=ol;const dt=(nx*ox+nz*oz)/d;let vx,vy,vz,m;if(dt<0){vx=ox;vy=0;vz=oz;m=R-d*dt;}else{vx=nx/d+ox*.8;vy=ny/d*.5;vz=nz/d+oz*.8;const l=1/hypot(vx,vy,vz);vx*=l;vy*=l;vz*=l;m=(R-d)/max(.35,(vx*nx+vy*ny+vz*nz)/d);}if(m>hypot(gx,gy,gz)){gx=vx*m;gy=vy*m;gz=vz*m;}}}
        if(gx||gy||gz){{const l=hypot(gx,gy,gz),k=min(1,.020/l)*(1-sm(.12,.45,sit));gx*=k;gy*=k;gz*=k;}const w=A1*A1+A0*A0+B1*B1+B0*B0,q=1/w;const ad=(p,i,f)=>{if(i<3)return;p[i]+=gx*f*q;p[i+1]+=gy*f*q;p[i+2]+=gz*f*q;};ad(a,i1,A1);ad(a,i0,A0);ad(b,i1,B1);ad(b,i0,B0);}}}}
    // ふくらみを隣へ分ける（ひざだけが角ばって出ないように）
    if(!off&&pass===0){const E=this.dsp||(this.dsp=new Float64Array(N*12));for(let c=0;c<N;c++)for(let i=3;i<15;i++)E[c*12+i-3]=K[c].p[i]-K[c].g[i];for(let c=0;c<N;c++){const l=(c+N-1)%N,r=(c+1)%N;for(let i=0;i<12;i++){const u=i<3?E[c*12+i]*.0:E[c*12+i-3],d=i>8?E[c*12+i]:E[c*12+i+3];K[c].p[i+3]+=.16*(.5*(E[l*12+i]+E[r*12+i])-E[c*12+i])+.10*(.5*(u+d)-E[c*12+i]);}}}
    if(off&&pass===2){const cy=cos(yh),sy=sin(yh);for(let q=0;q<N;q++){if(cos(K[q].az)<-.1)continue;const p=K[q].p;for(let j=2;j<5;j++){const i=j*3,X=p[i]-hx,Z=p[i+2]-hz,lx=cy*X-sy*Z;let lz=sy*X+cy*Z;const y=p[i+1];for(let k=8;k<48;k+=24){const ax=C[k]-hx,az=C[k+2]-hz,bx=C[k+3]-hx,bz=C[k+5]-hz,t=clamp((C[k+1]-y)/(C[k+1]-C[k+4]||1e-6),0,1),sx=lerp(cy*ax-sy*az,cy*bx-sy*bz,t),sz=lerp(sy*ax+cy*az,sy*bx+cy*bz,t),w=1-sm(.075*S,.150*S,abs(lx-sx)),need=sz+(j===2?.070:.064+.012*t)*S;if(lz<need)lz=lerp(lz,need,w);}p[i]=hx+cy*lx+sy*lz;p[i+2]=hz-sy*lx+cy*lz;}}}
    // 隣どうしが離れすぎない・近づきすぎない
    for(let j=2;j<5;j++)for(let c=0;c<N;c++){const a=K[c],b=K[(c+1)%N],i=j*3,r0=a.rl||(a.rl=[0,0,0,0,0]);if(!r0[j])r0[j]=hypot(a.r[i]-b.r[i],a.r[i+1]-b.r[i+1],a.r[i+2]-b.r[i+2]);const x=b.p[i]-a.p[i],y=b.p[i+1]-a.p[i+1],z=b.p[i+2]-a.p[i+2],l=hypot(x,y,z)||1e-6,hi=r0[j]*1.55,lo=r0[j]*(sit>.1?.25:.55);if(l>hi||l<lo){const s=(l-(l>hi?hi:lo))/l*.35;a.p[i]+=x*s;a.p[i+1]+=y*s;a.p[i+2]+=z*s;b.p[i]-=x*s;b.p[i+1]-=y*s;b.p[i+2]-=z*s;}}
    // 床
    if(sit<.5)for(const c of K)for(let j=2;j<5;j++){const i=j*3,lo=y0-1;if(c.p[i+1]<this.foot[0].gy+.05||c.p[i+1]<this.foot[1].gy+.05){const g=this.floorN===undefined?gY(c.p[i],c.p[i+2]):0,f=(g===g?g:y0)+.024;if(c.p[i+1]<f){const e=min(f-c.p[i+1],.012);c.p[i+1]+=e;const x=c.p[i]-hx,z=c.p[i+2]-hz,l=1/(hypot(x,z)||1);c.p[i]-=x*l*e*.3;c.p[i+2]-=z*l*e*.3;}}}
  }
  /** スカートの節から、方位と高さでの半径 */
  _skirtR(an,y,yh,hx,hz){const N=this.nSk;let a=frac((an-yh)/TAU+1)*N;const c=floor(a)%N,f=a-floor(a),A=this.sk[c],B=this.sk[(c+1)%N],q=C=>{const p=C.p;for(let j=1;j<5;j++)if(p[j*3+1]<=y||j===4){const u=clamp((p[j*3-2]-y)/(p[j*3-2]-p[j*3+1]||1e-6),0,1);return hypot(lerp(p[j*3-3],p[j*3],u)-hx,lerp(p[j*3-1],p[j*3+2],u)-hz);}};return lerp(q(A),q(B),f);}
  _capeHit(hx,hy,hz,yh,sit,seat,y0,W){
    // 目標の形から離れすぎない（回った後に振り回されない）。隣の鎖とも離れすぎない・寄りすぎない
    {const dv=.50+.48*min(1,W/6);let l=0;for(let j=1;j<5;j++){l+=this.cp[0].len[j];const m=l*dv,i=j*3;for(const c of this.cp){const p=c.p,g=c.g,x=p[i]-g[i],y=p[i+1]-g[i+1],z=p[i+2]-g[i+2],d=hypot(x,y,z);if(d>m){const k=m/d;p[i]=g[i]+x*k;p[i+1]=g[i+1]+y*k;p[i+2]=g[i+2]+z*k;}}
      for(let q=0;q<2;q++){const a=this.cp[q],b=this.cp[q+1],r0=hypot(a.r[i]-b.r[i],a.r[i+2]-b.r[i+2]),x=b.p[i]-a.p[i],y=b.p[i+1]-a.p[i+1],z=b.p[i+2]-a.p[i+2],d=hypot(x,y,z)||1e-6,hi=r0*1.12,lo=r0*(sit>.1?.5:.62);if(d>hi||d<lo){const k=(d-(d>hi?hi:lo))/d*.5;a.p[i]+=x*k;a.p[i+1]+=y*k;a.p[i+2]+=z*k;b.p[i]-=x*k;b.p[i+1]-=y*k;b.p[i+2]-=z*k;}}}}
    const S=this.S/1.15,ch=this.b.chest,P=this.P,Q=this.Q;for(const c of this.cp)for(let j=1;j<c.m;j++){const i=j*3,p=c.p;
      // 背中より前へ出ない
      qrotc(V,0,Q,ch*4,p[i]-P[ch*3],p[i+1]-P[ch*3+1],p[i+2]-P[ch*3+2]);const lim=(c.r[i+2]-this.rest[ch*3+2])*(j<2?1.02:j<3?.96:.60)+.0;const wd=abs(V[0])<.16*S;if(j<3&&wd&&V[2]>lim){V[2]=lim;qrot(V,3,Q,ch*4,V[0],V[1],V[2]);p[i]=P[ch*3]+V[3];p[i+1]=P[ch*3+1]+V[4];p[i+2]=P[ch*3+2]+V[5];}
      if(sit<.6){const x=p[i]-hx,z=p[i+2]-hz,y=p[i+1];if(y<hy+.06){const r=hypot(x,z)||1e-5,R=this._skirtR(atan2(x,z),y,yh,hx,hz)+(.026+.030*sm(.02,.42*S,hy-y))*S;if(r<R){p[i]=hx+x/r*R;p[i+2]=hz+z/r*R;}}if(y<y0+.03)p[i+1]=y0+.03;}
      else if(p[i+1]<seat+.02)p[i+1]=seat+.02;}
  }
  _hairHit(){
    const ch=this.b.chest,P=this.P,Q=this.Q,S=this.S/1.15,cz=this.capZ||(this.capZ=new Float64Array(10));const cc=this.cp[1].p;for(let j=0;j<5;j++){qrotc(V,0,Q,ch*4,cc[j*3]-P[ch*3],cc[j*3+1]-P[ch*3+1],cc[j*3+2]-P[ch*3+2]);cz[j*2]=V[1];cz[j*2+1]=V[2];}
    for(const c of this.hb)for(let j=1;j<c.m;j++){const p=c.p,i=j*3;qrotc(V,0,Q,ch*4,p[i]-P[ch*3],p[i+1]-P[ch*3+1],p[i+2]-P[ch*3+2]);let lim=c.r[i+2]-this.rest[ch*3+2]+.010*S;for(let k=1;k<5;k++)if(cz[k*2]<=V[1]||k===4){const u=clamp((cz[k*2-2]-V[1])/(cz[k*2-2]-cz[k*2]||1e-6),0,1);lim=min(lim,lerp(cz[k*2-1],cz[k*2+1],u)-.016*S);break;}
      const mx=.125*S,x0=c.id===1?0:(c.id===0?1:-1)*.085*S;let ch_=false;if(V[2]>lim){V[2]=lim;ch_=true;}if(j>1&&abs(V[0]-x0)>mx){V[0]=x0+clamp(V[0]-x0,-mx,mx);ch_=true;}if(ch_){qrot(V,3,Q,ch*4,V[0],V[1],V[2]);p[i]=P[ch*3]+V[3];p[i+1]=P[ch*3+1]+V[4];p[i+2]=P[ch*3+2]+V[5];}}
    for(const c of this.hf)for(let j=1;j<c.m;j++){const p=c.p,i=j*3,g=c.id?-1:1;qrotc(V,0,Q,ch*4,p[i]-P[ch*3],p[i+1]-P[ch*3+1],p[i+2]-P[ch*3+2]);const lim=c.r[i+2]-this.rest[ch*3+2]-.004*S,x=V[0]*g,xl=x<.036*S?.036*S:x>.115*S?.115*S:x;if(V[2]<lim||x!==xl){V[2]=max(V[2],lim);V[0]=xl*g;qrot(V,3,Q,ch*4,V[0],V[1],V[2]);p[i]=P[ch*3]+V[3];p[i+1]=P[ch*3+1]+V[4];p[i+2]=P[ch*3+2]+V[5];}}
  }
  // ---------------------------------------------------------------- 行列
  _palette(){
    const M=this.pal,Q=this.Q,P=this.P,R=this.rest,n=this.n,f0=this.ch[0].bones[0];
    for(let i=0;i<f0;i++){const k=i*12,q=i*4,s=this.sc[i],x=Q[q],y=Q[q+1],z=Q[q+2],w=Q[q+3],a=(1-2*(y*y+z*z))*s,b=2*(x*y-z*w)*s,c=2*(x*z+y*w)*s,d=2*(x*y+z*w)*s,e=(1-2*(x*x+z*z))*s,f=2*(y*z-x*w)*s,g=2*(x*z-y*w)*s,h=2*(y*z+x*w)*s,l=(1-2*(x*x+y*y))*s,X=R[i*3],Y=R[i*3+1],Z=R[i*3+2];M[k]=a;M[k+1]=b;M[k+2]=c;M[k+3]=P[i*3]-a*X-b*Y-c*Z;M[k+4]=d;M[k+5]=e;M[k+6]=f;M[k+7]=P[i*3+1]-d*X-e*Y-f*Z;M[k+8]=g;M[k+9]=h;M[k+10]=l;M[k+11]=P[i*3+2]-g*X-h*Y-l*Z;}
    for(const c of this.ch)for(let j=0;j<c.bones.length;j++){const i=c.bones[j],k=i*12,st=this._chainFrame(c,j,c.p,F1,false)/c.len[j+1],r=c.FR,o=j*9,X=c.r[j*3],Y=c.r[j*3+1],Z=c.r[j*3+2];for(let a=0;a<3;a++){const u=F1[a*3]*st,v=F1[a*3+1],w=F1[a*3+2];const m0=u*r[o]+v*r[o+1]+w*r[o+2],m1=u*r[o+3]+v*r[o+4]+w*r[o+5],m2=u*r[o+6]+v*r[o+7]+w*r[o+8];M[k+a*4]=m0;M[k+a*4+1]=m1;M[k+a*4+2]=m2;M[k+a*4+3]=c.p[j*3+a]-m0*X-m1*Y-m2*Z;}P[i*3]=c.p[j*3];P[i*3+1]=c.p[j*3+1];P[i*3+2]=c.p[j*3+2];}
  }
  /** 世界座標の [x,y,z]。骨の名前のほか、handL/R は手のひら、fingerL/R は人差し指の先、head は頭の中心、eyes は目の間 */
  joints(name,out=[0,0,0]){
    const S=this.S,g=/R$/.test(name)?-1:1,ca=cos(this.arm),sa=sin(this.arm);let i=this.ix[name],x=0,y=0,z=0;if(name==='handL'||name==='handR'){x=g*ca*.055*S;y=-sa*.055*S;}else if(name==='fingerL'||name==='fingerR'){i=this.ix['index2'+name.slice(-1)];x=g*ca*.030*S;y=-sa*.030*S;}else if(name==='head'){y=.075*S;}else if(name==='eyes'){i=this.b.head;y=.050*S;z=.09*S;}
    if(i===undefined)return null;qrot(V,16,this.Q,i*4,x,y,z);out[0]=this.P[i*3]+V[16];out[1]=this.P[i*3+1]+V[17];out[2]=this.P[i*3+2]+V[18];return out;}
}
const f_v=v=>clamp(v/1.2,0,1);
