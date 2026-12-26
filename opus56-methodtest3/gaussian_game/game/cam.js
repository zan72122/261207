// 目線：姫のまわりを自由に回る。温室の中の「居られる場所」から出ない（床・花壇・ガラス・アーチの柱を抜けない）
'use strict';
const ROOF=x=>2.35+2.45*Math.sqrt(Math.max(0,1-(x/3.7)*(x/3.7)));
// 居られる場所までのゆとり（正なら中）
function room(x,y,z){const ax=Math.abs(x);let d=y-.17;d=Math.min(d,1.36+Math.max(0,y-.82)*1.55-ax);d=Math.min(d,3.12-ax);d=Math.min(d,6.25-z,z+8.55);d=Math.min(d,ROOF(x)-.55-y);
  // アーチ：柱と、上の弧
  if(z>-1.05&&z<.25){const zz=Math.min(Math.abs(z+.62),Math.abs(z+.18));const zd=z>-.62&&z<-.18?0:zz;const r=y<1.95?Math.hypot(ax-1.36,zd):Math.hypot(Math.hypot(ax/1.36,(y-1.95)/.86)*1.1-1.1,zd);d=Math.min(d,r-.30);}
  return d;}
class Cam{
  constructor(){this.yaw=.16;this.pitch=.17;this.dist=3.7;this.off=[0,0,0];this.vy=0;this.vp=0;this.td=3.7;this.cd=3.7;this.fol=[0,0,0];this.t=[0,1,0];this.e=[0,1.5,4];this.fov=42;this.idle=9;this.cine=null;this.ck=0;this.first=true;this.lean=[0,0];this.MIN=.62;this.MAX=8.2;}
  touch(){this.idle=0;if(this.cine&&!this.cine.lock){this.cine=null;}}
  orbit(dx,dy){this.yaw-=dx*.0052;this.pitch=clamp(this.pitch+dy*.0042,-.32,1.25);this.vy=-dx*.0052;this.vp=dy*.0042;this.touch();}
  zoom(k){this.td=clamp(this.td*k,this.MIN,this.MAX);this.touch();}
  pan(dx,dy,H){const s=2*this.cd*Math.tan(this.fov*Math.PI/360)/H;const c=Math.cos(this.yaw),n=Math.sin(this.yaw);this.off[0]-=dx*s*c;this.off[2]+=dx*s*n;this.off[1]+=dy*s;const b=this.base;this.off[0]=clamp(b[0]+this.off[0],-2.2,2.2)-b[0];this.off[1]=clamp(b[1]+this.off[1],.25,3.4)-b[1];this.off[2]=clamp(b[2]+this.off[2],-7.8,5.2)-b[2];this.touch();}
  // ゆっくり誘う動き（触られたら、すぐに譲る）
  guide(o){this.cine={...o,t:0};}
  update(dt,pr,walking,held){this.idle=held?0:this.idle+dt;const C=this.cine;if(C){C.t+=dt;this.ck=Math.min(1,this.ck+dt*.8);const k=1-Math.exp(-dt*(C.k||1.1)*this.ck);if(C.yaw!==undefined)this.yaw+=wrapA(C.yaw-this.yaw)*k;if(C.pitch!==undefined)this.pitch+=(C.pitch-this.pitch)*k;if(C.dist)this.td+=(C.dist-this.td)*k;if(C.home)for(let i=0;i<3;i++)this.off[i]*=1-k;if(C.dur&&C.t>C.dur)this.cine=null;}else this.ck=0;
    if(!held){this.yaw+=this.vy;this.pitch=clamp(this.pitch+this.vp,-.32,1.25);const f=Math.exp(-dt*5.5);this.vy*=f;this.vp*=f;}
    this.dist+=(this.td-this.dist)*(1-Math.exp(-dt*9));
    if(walking&&this.idle>.5){const f=Math.exp(-dt*1.5);for(let i=0;i<3;i++)this.off[i]*=f;}
    const dirOf=(y,p)=>{const cp=Math.cos(p);return[Math.sin(y)*cp,Math.sin(p),Math.cos(y)*cp];};
    const free=(y,p,L,t=this.t)=>{const d=dirOf(y,p);let a=Math.min(.30,L);for(let i=1;i<=30;i++){const s=L*i/30;if(s<.30)continue;if(room(t[0]+d[0]*s,t[1]+d[1]*s,t[2]+d[2]*s)<.02){let lo=a,hi=s;for(let q=0;q<7;q++){const m=(lo+hi)/2;if(room(t[0]+d[0]*m,t[1]+d[1]*m,t[2]+d[2]*m)<.02)hi=m;else lo=m;}return lo;}a=s;}return L;};
    const D=this.dist,n=sstep(2.9,.75,D);let w=sstep(4.4,7.6,D);const f=this.first?1:1-Math.exp(-dt*(3.2+4*n));for(let i=0;i<3;i++)this.fol[i]+=(pr[i]-this.fol[i])*f;
    const cy=lerp(1.02,1.45,n);this.upv=(this.upv||0)+(Math.max(C&&C.up||0,(this.lift||0)*(1-n)*(1-w))-(this.upv||0))*(1-Math.exp(-dt*1.4));const up=this.upv;const at=w=>[lerp(this.fol[0],0,w*.8),lerp(cy+up,1.35,w),lerp(this.fol[2],-1.2,w*.85)];
    // 引いた時に見る点を温室の中央へ寄せるのは、姫が画面の内側に残るところまで
    if(w>0){const ok=w=>{const t=at(w),d=dirOf(this.yaw,this.pitch),L=free(this.yaw,this.pitch,D,t),z=d,rx=Math.cos(this.yaw),rz=-Math.sin(this.yaw),ux=-Math.sin(this.yaw)*Math.sin(this.pitch),uy=Math.cos(this.pitch),uz=-Math.cos(this.yaw)*Math.sin(this.pitch),ty=Math.tan(lerp(41,52,w)*Math.PI/360),tx=ty*Math.max(this.asp||1.33,1.25);
        for(const y of[1.75,.45]){const q=[pr[0]-t[0]-d[0]*L,y-t[1]-d[1]*L,pr[2]-t[2]-d[2]*L],dz=-(q[0]*z[0]+q[1]*z[1]+q[2]*z[2]);if(dz<1.2||Math.abs(q[0]*rx+q[2]*rz)>dz*tx*.66||Math.abs(q[0]*ux+q[1]*uy+q[2]*uz)>dz*ty*.86)return false;}return true;};
      if(!ok(w)){let a=0,c=w;for(let i=0;i<6;i++){const m=(a+c)/2;if(ok(m))a=m;else c=m;}w=a;}}
    this.wv=this.first?w:(this.wv||0)+(w-(this.wv||0))*(1-Math.exp(-dt*(w<(this.wv||0)?9:4)));w=this.wv;
    let b=at(w);this.base=b;let T=[b[0]+this.off[0]*(1-w*.5),b[1]+this.off[1],b[2]+this.off[2]];
    T[1]=clamp(T[1],.2,3.4);this.t=this.first?T.slice():v3.mix(this.t,T,1-Math.exp(-dt*14));this.fov=lerp(lerp(41,30,n),52,w)+(this.xf=(this.xf||0)+((C&&C.fov||0)-(this.xf||0))*(1-Math.exp(-dt*.9)));
    // 壁ぎわで詰まったら、開けている方へそっと回りこむ
    let fr=free(this.yaw,this.pitch,D);if(!held&&this.idle>.6&&fr<D*.72){let best=fr+.12,by=0,bp=0;for(const[a,q]of[[-.35,0],[.35,0],[-.8,0],[.8,0],[0,.28],[-.35,.28],[.35,.28]]){const v=free(this.yaw+a,clamp(this.pitch+q,-.3,1.1),D)-Math.abs(a)*.25-q*.4;if(v>best){best=v;by=a;bp=q;}}if(by||bp){this.yaw+=Math.sign(by)*dt*.75;this.pitch+=Math.sign(bp)*dt*.35;fr=free(this.yaw,this.pitch,D);}}
    this.cd=this.first?fr:this.cd+(fr-this.cd)*(1-Math.exp(-dt*(fr<this.cd?16:3)));if(this.cd>fr)this.cd=Math.min(this.cd,fr+.0);const d=dirOf(this.yaw,this.pitch);let e=[0,1,2].map(i=>this.t[i]+d[i]*Math.max(this.cd,.30));
    // それでも外なら中へ押し戻す
    for(let q=0;q<6;q++){const r=room(...e);if(r>=.0)break;const h=.02,gx=(room(e[0]+h,e[1],e[2])-room(e[0]-h,e[1],e[2])),gy=(room(e[0],e[1]+h,e[2])-room(e[0],e[1]-h,e[2])),gz=(room(e[0],e[1],e[2]+h)-room(e[0],e[1],e[2]-h)),l=Math.hypot(gx,gy,gz)||1;e=[e[0]-gx/l*r*1.05,e[1]-gy/l*r*1.05,e[2]-gz/l*r*1.05];}
    // 姫の体・ドレスの中へは入らない
    for(let q=0;q<4;q++){const dx=e[0]-pr[0],dz=e[2]-pr[2],l=Math.hypot(dx,dz),r=e[1]<1.06?lerp(.74,.32,clamp(e[1]/1.06,0,1)):e[1]<1.62?.31:e[1]<1.80?lerp(.31,0,(e[1]-1.62)/.18):0;if(l>=r)break;const u=l>.01?[dx/l,dz/l]:[Math.sin(this.yaw),Math.cos(this.yaw)];let n=[pr[0]+u[0]*r,e[1],pr[2]+u[1]*r];if(room(...n)<0){const w=Math.atan2(u[0],u[1]);for(const a of[.5,-.5,1,-1,1.6,-1.6,2.3,-2.3,3.1]){const m=[pr[0]+Math.sin(w+a)*r,e[1],pr[2]+Math.cos(w+a)*r];if(room(...m)>=0){n=m;break;}}}e=n;}
    this.e=e;this.first=false;}
  get(W,H){const a=this.asp=W/H;let f=this.fov;if(a<1.25){f=2*Math.atan(Math.tan(f*Math.PI/360)*Math.min(1.25/a,1.9))*180/Math.PI;}return lookAt(this.e,this.t,f,W,H);}
}
// ---- 指の操作：一本でなぞる＝見回す、二本＝つまんで寄る・ずらす、軽く触れる＝その場所へ ----
// 手のひらや別の指を置いたままでも、いま動かしている指・触れた指だけを読む
class Hands{
  constructor(el,cam,onTap,onAny){this.p=new Map();this.held=false;this.slop=14;this.key='';const T=this,PAIR=900;const xy=e=>{const r=el.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top];};
    el.addEventListener('pointerdown',e=>{e.preventDefault();try{el.setPointerCapture(e.pointerId);}catch(_){ }onAny&&onAny();if(T.p.size>=6)return;const q=xy(e);for(const o of T.p.values()){o.s2=o.q;o.m2=0;if(e.timeStamp-o.t>PAIR)o.g=1;}T.p.set(e.pointerId,{id:e.pointerId,q,s:q,s2:q,t:e.timeStamp,b:e.button||(e.shiftKey?2:0),m:0,m2:0,g:0});cam.vy=cam.vp=0;},{passive:false});
    el.addEventListener('pointermove',e=>{const o=T.p.get(e.pointerId);if(!o)return;const q=xy(e),dx=q[0]-o.q[0],dy=q[1]-o.q[1];o.q=q;o.m=Math.max(o.m,Math.hypot(q[0]-o.s[0],q[1]-o.s[1]));o.m2=Math.max(o.m2,Math.hypot(q[0]-o.s2[0],q[1]-o.s2[1]));const A=T.act(PAIR);if(!A.includes(o))return;const key=A.map(a=>a.id).join();if(key!==T.key){T.key=key;T.base(A);}
      if(A.length===1){if(o.m>T.slop){T.held=true;if(o.b===2)cam.pan(dx,dy,el.clientHeight);else{const k=1000/Math.max(600,el.clientHeight);cam.orbit(dx*k,dy*k);T.lm=performance.now();}}return;}
      const[a,b]=A;if(Math.max(a.m2,b.m2)<=T.slop*.4)return;T.held=true;a.g=b.g=1;const m=[(a.q[0]+b.q[0])/2,(a.q[1]+b.q[1])/2],d=Math.hypot(a.q[0]-b.q[0],a.q[1]-b.q[1]);if(T.d0>8&&d>8)cam.zoom(T.d0/d);cam.pan(m[0]-T.m0[0],m[1]-T.m0[1],el.clientHeight);T.m0=m;T.d0=d;},{passive:false});
    const up=e=>{const o=T.p.get(e.pointerId);if(!o)return;T.p.delete(e.pointerId);T.key='';if(o.m<=T.slop&&!o.g&&e.timeStamp-o.t<(T.p.size?900:4000)&&e.type==='pointerup')onTap(o.s[0],o.s[1]);if(performance.now()-(T.lm||0)>60)cam.vy=cam.vp=0;T.held=false;onAny&&onAny();};
    el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);el.addEventListener('contextmenu',e=>e.preventDefault());
    el.addEventListener('wheel',e=>{e.preventDefault();const k=e.deltaMode===1?16:1;cam.zoom(Math.exp(clamp(e.deltaY*k,-160,160)*(e.ctrlKey?.008:.0016)));},{passive:false});
    for(const n of['gesturestart','gesturechange','gestureend'])document.addEventListener(n,e=>e.preventDefault(),{passive:false});document.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});document.addEventListener('dblclick',e=>e.preventDefault());}
  // 働いている指：動いている指があればそれ。二本がほぼ同時に置かれたか、両方動いていれば「つまむ」
  act(PAIR){const v=[...this.p.values()].sort((a,b)=>b.t-a.t);if(v.length<2)return v;const n=v[0];for(const o of v.slice(1))if(n.t-o.t<PAIR||o.m2>this.slop&&n.m2>this.slop)return[n,o];const mv=v.filter(o=>o.m2>this.slop);return[mv[0]||n];}
  base(A){if(A.length<2){this.d0=0;return;}const[a,b]=A;this.m0=[(a.q[0]+b.q[0])/2,(a.q[1]+b.q[1])/2];this.d0=Math.hypot(a.q[0]-b.q[0],a.q[1]-b.q[1]);}
}
