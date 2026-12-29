// 目線：姫のまわりを自由に回る。中庭の壁・柱・噴水・鉢を抜けない。引けば、低い柱廊の屋根の上まで下がって全体を見渡せる
'use strict';
// 目線の居場所は「箱」と「越えるべき高さ」の二つで決める。どちらも場所について途切れなく変わるので、目線が飛ばない
const BOX=[-4.16,4.66,.17,10],OUT=9.2,ROOF=6.5,RAIL=4.78;
// 置物を越える高さ：噴水、木、鉢、腰掛け。近づくほどなだらかに上がる丘
const HILL=[[1.875,1.25,.72,2.45,2.62],[1.875,1.25,1.28,2.35,.98],[4.35,-1.25,.42,1.0,1.42],[4.35,3.75,.42,1.0,1.42],[-1.25,4.35,.42,1.0,1.42],[2.85,4.35,.42,1.0,1.42]];
// 木と鉢のある四隅は、斜めに落として初めから近寄らない（向き x,z と中心からの限界）
const CUT=[[-.7071,.7071,5.02],[.7071,-.7071,5.02],[.7071,.7071,5.09],[-.7071,-.7071,5.62]];
function hill(x,z){let h=0;for(const[a,b,r,R,H]of HILL){const d=Math.hypot(x-a,z-b);if(d<R)h=Math.max(h,H*(1-sstep(r,R,d)));}for(const[a,b,p,q]of[[4.30,0,.24,.80],[.25,4.30,.80,.24]]){const d=Math.hypot(Math.max(Math.abs(x-a)-p,0),Math.max(Math.abs(z-b)-q,0));if(d<.5)h=Math.max(h,.74*(1-sstep(.10,.5,d)));}return h;}
// 居られる場所までのゆとり（正なら中）。検査にも使う
function room(x,y,z){const a=Math.min(x+4.42,4.68-x,z+4.42,4.68-z,y-.15,10.2-y),b=Math.min(x+4.42,9.3-x,z+4.42,9.3-z,y-6.42,10.2-y);let d=Math.max(a,b);if(y>4.55&&y<5.32)d=Math.min(d,4.47-x,4.47-z);
  {const r=Math.hypot(x-1.875,z-1.25);let q;if(y<.62)q=Math.max(r-1.24,0)||-(.62-y);else if(y<1.36)q=r<.80?Math.max(y-.62<(1.36-y)?.01:0,0)-.05:r-.80;else if(y<2.12)q=r-.50;else q=Math.hypot(Math.max(r-.2,0),y-2.12)+.02;d=Math.min(d,q);}
  for(const[a,b]of[[-4.15,4.15],[4.2,-4.1],[4.2,4.2]]){const r=Math.hypot(x-a,z-b);d=Math.min(d,Math.hypot(r,y-1.72)-.62);if(y<1.3)d=Math.min(d,r-.30);}
  for(const[a,b]of[[4.35,-1.25],[4.35,3.75],[-1.25,4.35],[2.85,4.35],[-4.42,-4.42]])d=Math.min(d,Math.hypot(x-a,z-b,Math.max(y-.62,0)*1.1)-.50);
  for(const[a,b,p,q]of[[4.30,0,.24,.80],[.25,4.30,.80,.24]])d=Math.min(d,Math.hypot(Math.max(Math.abs(x-a)-p,0),Math.max(Math.abs(z-b)-q,0),Math.max(y-.5,0))-.08);
  return d;}
class Cam{
  constructor(){this.yaw=.10;this.pitch=.13;this.dist=5.6;this.off=[0,0,0];this.vy=0;this.vp=0;this.td=5.6;this.fol=[0,0,0];this.t=[0,1,0];this.e=[0,1.5,4];this.fov=42;this.idle=9;this.cine=null;this.ck=0;this.first=true;this.lean=[0,0];this.MIN=.60;this.MAX=12.6;}
  touch(){this.idle=0;if(this.cine&&!this.cine.lock){this.cine=null;}}
  orbit(dx,dy){this.yaw-=dx*.0052;this.pitch=clamp(this.pitch+dy*.0042,-.32,1.25);this.vy=clamp(-dx*.0052,-.05,.05);this.vp=clamp(dy*.0042,-.04,.04);this.touch();}
  zoom(k){this.td=clamp(this.td*k,this.MIN,this.MAX);this.touch();}
  pan(dx,dy,H){const s=2*this.dist*Math.tan(this.fov*Math.PI/360)/H;const c=Math.cos(this.yaw),n=Math.sin(this.yaw);this.off[0]-=dx*s*c;this.off[2]+=dx*s*n;this.off[1]+=dy*s;const b=this.base;this.off[0]=clamp(b[0]+this.off[0],-4.2,4.2)-b[0];this.off[1]=clamp(b[1]+this.off[1],.25,6.2)-b[1];this.off[2]=clamp(b[2]+this.off[2],-4.2,4.2)-b[2];this.touch();}
  // ゆっくり誘う動き（触られたら、すぐに譲る）
  guide(o){this.cine={...o,t:0};}
  update(dt,pr,walking,held){this.idle=held?0:this.idle+dt;const C=this.cine;if(C){C.t+=dt;this.ck=Math.min(1,this.ck+dt*.8);const k=1-Math.exp(-dt*(C.k||1.1)*this.ck);if(C.yaw!==undefined)this.yaw+=wrapA(C.yaw-this.yaw)*k;if(C.pitch!==undefined)this.pitch+=(C.pitch-this.pitch)*k;if(C.dist)this.td+=(C.dist-this.td)*k;if(C.home)for(let i=0;i<3;i++)this.off[i]*=1-k;if(C.dur&&C.t>C.dur)this.cine=null;}else this.ck=0;
    if(!held){this.yaw+=this.vy;this.pitch=clamp(this.pitch+this.vp,-.32,1.25);const f=Math.exp(-dt*5.5);this.vy*=f;this.vp*=f;}
    // 壁を背にして真上へ逃げている時は、触られていなければ、中庭の側へゆっくり回りこむ
    {const d=wrapA(Math.atan2(-.7-pr[0],-.7-pr[2])-this.yaw),go=!C&&!held&&this.idle>2.0&&(this.kw||0)>.12&&Math.abs(d)>.5&&this.dist>1.5?Math.sign(d)*.42*sstep(.12,.5,this.kw):0;this.dr=(this.dr||0)+(go-(this.dr||0))*(1-Math.exp(-dt*1.6));this.yaw+=this.dr*dt;}
    this.dist+=(this.td-this.dist)*(1-Math.exp(-dt*9));
    if(walking&&this.idle>.5){const f=Math.exp(-dt*1.5);for(let i=0;i<3;i++)this.off[i]*=f;}
    const dirOf=(y,p)=>{const cp=Math.cos(p);return[Math.sin(y)*cp,Math.sin(p),Math.cos(y)*cp];};
    // 行きたい所を、部屋の形へ寄せる（凸な形への寄せなので、元の動きより速くは動かない）。低い柱廊の側だけは、屋根より高ければ外まで下がれる
    const place=(y,p,L,t)=>{const d=dirOf(y,p);return fit([t[0]+d[0]*L,clamp(t[1]+d[1]*L,BOX[2],BOX[3]),t[2]+d[2]*L]);};
    const fit=e=>{const o=sstep(ROOF+.7,ROOF+2.2,e[1]),in_=BOX[1]-.32*sstep(3.5,4.3,e[1]);for(let q=0;q<3;q++){for(const i of[0,2])e[i]=clamp(e[i],BOX[0],lerp(in_,Math.min(OUT,Math.max(in_,pr[i]+(RAIL-pr[i])/.62)),o));for(const[x,z,c]of CUT){const v=e[0]*x+e[2]*z-c-o*7;if(v>0){e[0]-=x*v;e[2]-=z*v;}}}
      for(const i of[0,2])if(e[i]>RAIL){const u=Math.max((RAIL-pr[i])/(e[i]-pr[i]),.6);e[1]=Math.max(e[1],.50+5.72/u);}return e;};   // 屋根の外へ出たら、欄干ごしに姫が見える高さまで上がる
    const D=this.dist,n=sstep(2.9,.75,D);let w=sstep(5.6,10.5,D);const f=this.first?1:1-Math.exp(-dt*(3.2+4*n));for(let i=0;i<3;i++)this.fol[i]+=(pr[i]-this.fol[i])*f;
    const cy=lerp(1.02,1.45,n);this.upv=(this.upv||0)+(Math.max(C&&C.up||0,(this.lift||0)*(1-n)*(1-w))-(this.upv||0))*(1-Math.exp(-dt*1.4));const up=this.upv;const at=w=>[lerp(this.fol[0],-.7,w*.85),lerp(cy+up,2.1,w),lerp(this.fol[2],-.7,w*.85)];
    // 引いた時に見る点を中庭の中央へ寄せるのは、姫が画面の内側に残るところまで
    if(w>0){const ok=w=>{const t=at(w),e=place(this.yaw,this.pitch,D,t),z=v3.nrm(v3.sub(e,t)),h=Math.hypot(z[0],z[2])||1,rx=z[2]/h,rz=-z[0]/h,ux=-z[0]*z[1]/h,uy=h,uz=-z[2]*z[1]/h,ty=Math.tan(lerp(46,54,w)*Math.PI/360),tx=ty*Math.max(this.asp||1.33,1.25);
        for(const y of[1.75,.45]){const q=[pr[0]-e[0],y-e[1],pr[2]-e[2]],dz=-(q[0]*z[0]+q[1]*z[1]+q[2]*z[2]);if(dz<1.2||Math.abs(q[0]*rx+q[2]*rz)>dz*tx*.66||Math.abs(q[0]*ux+q[1]*uy+q[2]*uz)>dz*ty*.86)return false;}return true;};
      if(!ok(w)){let a=0,c=w;for(let i=0;i<6;i++){const m=(a+c)/2;if(ok(m))a=m;else c=m;}w=a;}}
    this.wv=this.first?w:(this.wv||0)+(w-(this.wv||0))*(1-Math.exp(-dt*(w<(this.wv||0)?9:4)));w=this.wv;
    let b=at(w);this.base=b;let T=[b[0]+this.off[0]*(1-w*.5),b[1]+this.off[1],b[2]+this.off[2]];
    T[1]=clamp(T[1],.2,6.4);this.t=this.first?T.slice():v3.mix(this.t,T,1-Math.exp(-dt*14));this.fov=lerp(lerp(46,30,n),54,w)+(this.xf=(this.xf||0)+((C&&C.fov||0)-(this.xf||0))*(1-Math.exp(-dt*.9)));
    const near=Math.min(D,2.7);let e=place(this.yaw,this.pitch,D,this.t),q=this.t.slice(),fr=v3.len(v3.sub(e,this.t));
    // 壁を背にする向きほど小さな半径で回り、姫の上をゆっくり越える
    if(D>1.5){const m=Math.min(1,fr/D),D2=lerp(Math.min(D,1.9),D,m*(1.4-.4*m));e=place(this.yaw,this.pitch,D2,this.t);fr=v3.len(v3.sub(e,this.t));}
    // 壁ぎわで下がれない分だけ、姫の頭の上へ昇り、その先の中庭を見渡す
    const k=sstep(0,1,clamp((near-fr)/Math.max(near-.35,.2),0,1));this.kw=k;if(k>0){const s=Math.cos(this.pitch),fx=-Math.sin(this.yaw),fz=-Math.cos(this.yaw);e[1]=lerp(e[1],Math.max(e[1],2.62),sstep(0,.62,k));const g=k*3.3;q=[q[0]+fx*g*s,lerp(q[1],1.18+Math.max(0,-this.pitch)*2.4,k),q[2]+fz*g*s];}
    // 間に噴水が入る時は、少しずつ高い所から見る
    {const ax=1.875-pr[0],az=1.25-pr[2],bx=e[0]-pr[0],bz=e[2]-pr[2],l2=bx*bx+bz*bz||1,u=clamp((ax*bx+az*bz)/l2,0,1),m=Math.hypot(ax-bx*u,az-bz*u),o=sstep(1.15,.45,m)*sstep(.10,.28,u)*sstep(1.0,.86,u),v=o*Math.max(0,1.35+.86/Math.max(u,.28)-e[1]);this.over=(this.over||0)+(v-(this.over||0))*(1-Math.exp(-dt*(held?1:1.5)));e[1]+=this.over;}
    e[1]=Math.min(e[1],BOX[3]);
    // 姫が枠から出そうなら、出る分だけ見る向きを戻す（自分でずらして見ている時は、そのまま）
    {const v=v3.sub(q,e),l=v3.len(v)||1,V=v3.mul(v,1/l),P=v3.nrm(v3.sub([pr[0],1.05,pr[2]],e)),A=Math.acos(clamp(v3.dot(V,P),-1,1)),x=Math.max(0,A-this.fov*.5*.66*Math.PI/180)*(1-k)*(1-sstep(.3,1.3,v3.len(this.off)))*sstep(1.2,2.4,D);if(x>1e-4){const S=Math.sin(A)||1,a=Math.sin(A-x)/S,c=Math.sin(x)/S;q=[0,1,2].map(i=>e[i]+(V[i]*a+P[i]*c)*l);}}
    // 時間についてもなめらかに
    if(!this.first){const f=1-Math.exp(-dt*(held?26:15));this.es=v3.mix(this.es,e,f);this.qs=v3.mix(this.qs,q,f);}else{this.es=e.slice();this.qs=q.slice();}
    e=fit(this.es.slice());
    // 置物と姫の体は、上へ越える。姫の胸から上は近くまで寄れる
    const r=Math.hypot(e[0]-pr[0],e[2]-pr[2]);const body=r<.80?Math.max(1.12*(1-sstep(.44,.80,r)),2.05*(1-sstep(.24,.46,r))):0;const low=Math.max(hill(e[0],e[2])*(1-sstep(ROOF-1,ROOF,e[1])),body);if(e[1]<low){e[1]=low;}
    this.q=this.qs;
    this.e=e;this.first=false;}
  get(W,H){const a=this.asp=W/H;let f=this.fov;if(a<1.25){f=2*Math.atan(Math.tan(f*Math.PI/360)*Math.min(1.25/a,1.9))*180/Math.PI;}return{e:this.e,t:this.q||this.t,fov:f};}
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
