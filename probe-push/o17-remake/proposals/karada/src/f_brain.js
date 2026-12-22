/* ============ 羽根と指 ============ */
const FE={p:[1.3,.5,.9],v:[0,0,0],t:[1.3,.5,.9],down:false,idle:99,hidden:false,vs:[0,0,0],flick:0,flickCd:0,rod:[2,1.6,1],trail:0,m:I4(),bend:[0,0,0],demo:0,demoN:0,bat:[0,0,0],spd:0};
const ZB=-1.42,FH=.17;
const camS={p:[0,2.35,6.3],t:[0,.72,0],d:new Sp(5.1,1.3),x:new Sp(0,1.6),y:new Sp(.72,1.4),vp:I4(),f:.62,asp:4/3,W:1,H:1,px:1};
function rayAt(sx,sy){const f=norm(sub(camS.t,camS.p)),r=norm(cross(f,[0,1,0])),u=cross(r,f),th=Math.tan(camS.f/2),x=(sx/camS.W*2-1)*th*camS.asp,y=(1-sy/camS.H*2)*th;return norm(add(f,add(mul(r,x),mul(u,y))))}
function toWorld(sx,sy){const d=rayAt(sx,sy),o=camS.p;let q;const t=d[1]<0?(FH-o[1])/d[1]:1e9;q=add(o,mul(d,min(t,50)));if(q[2]<ZB||t>49){const k=(ZB-o[2])/d[2];q=add(o,mul(d,k));q[1]=clamp(q[1],FH,1.95)}
 q[0]=clamp(q[0],-3.05,3.05);q[2]=clamp(q[2],ZB,2.05);
 // 物の中に入る位置なら、物のうしろへ
 for(const o_ of[{x:BOX.c[0],z:BOX.c[2],w:.62,d:.52,h:.72},{x:POUF.c[0],z:POUF.c[2],w:.64,d:.54,h:.64}])if(q[1]<o_.h&&abs(q[0]-o_.x)<o_.w&&abs(q[2]-o_.z)<o_.d)q[2]=o_.z-o_.d;
 return q}
const project=p=>{const m=camS.vp,w=m[3]*p[0]+m[7]*p[1]+m[11]*p[2]+m[15];return[(( m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12])/w*.5+.5)*camS.W,(.5-(m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13])/w*.5)*camS.H,w]};
/* 視線が物にさえぎられるか */
function blocked(a,b){for(const o of[{c:BOX.c,h:[BOX.h[0],BOX.h[1],BOX.h[2]],y:BOX.yaw},{c:POUF.c,h:[POUF.r[0]*.88,POUF.r[1]*.9,POUF.r[2]*.88],y:0}]){const M=RY(o.y),A=mdT(M,sub(a,o.c)),D=sub(mdT(M,sub(b,o.c)),A);let t0=0,t1=1;for(let i=0;i<3;i++){if(abs(D[i])<1e-6){if(abs(A[i])>o.h[i]){t0=2;break}continue}let x=(-o.h[i]-A[i])/D[i],y=(o.h[i]-A[i])/D[i];if(x>y)[x,y]=[y,x];t0=max(t0,x);t1=min(t1,y)}if(t0<t1-.02)return o}return null}
/* ============ 粒 ============ */
const parts=[];function spark(p,n,k,col,sp=.8,sz=.06,life=1,up=.4){for(let i=0;i<n&&parts.length<230;i++){const a=rnd(TAU),e=rnd(-.4,1);parts.push({p:p.slice(),v:[cos(a)*sp*rnd(.3,1),e*sp+up,sin(a)*sp*rnd(.3,1)],k,c:col||[[1,.72,.35],[1,.5,.7],[.5,.85,1],[.75,.6,1]][(Math.random()*4)|0],s:sz*rnd(.6,1.3),l:life*rnd(.7,1.2),t:0,r:k===2?rnd(-.3,.3):rnd(TAU),w:k===2?0:rnd(-2,2),g:k===3?.25:k===2?-.12:.5})}}
const heart=(p,n=1)=>spark(p,n,2,[1,.42,.55],.22,.13,1.6,.45);
/* ============ こころ ============ */
const EYE_P={p:[1.3,.5,.9],see:true,hid:0,last:[1,.2,1],lv:[0,0,0],heard:0};
let lp=0;  // ちょいちょい・追いかけに戻った回数：続いたら、もう飛ぶ
let reN=0; // ねらい直しの回数：じらされすぎると、がまんできずに飛ぶ
let full=0; // 満足タイマー：だれも触っていない時は、ひと遊びしたら落ち着く
let ST='idle',sT=0,sN=0,sD={},urge=0,stim=0,bored=0,miss=0,caught=0,noInput=0,now=0,X={},prevState='';
const LOG=[];
const go=(n,d={})=>{prevState=ST;LOG.push([+now.toFixed(2),ST+'>'+n]);if(LOG.length>400)LOG.shift();ST=n;sT=0;sD=d;if(STATES[n].in)STATES[n].in(d)};
const dF=()=>hypot(EYE_P.p[0]-cat.px,EYE_P.p[2]-cat.pz),aF=()=>angd(atan2(EYE_P.p[0]-cat.px,EYE_P.p[2]-cat.pz)-cat.yaw);
const ptIn=(x,y,z)=>{const q=l2w(x,z);return[q[0],y,q[1]]};
function steer(tx,tz){let dx=tx-cat.px,dz=tz-cat.pz;const D=hypot(dx,dz)||1;let h=atan2(dx,dz);for(const o of OBST){const ox=o.x-cat.px,oz=o.z-cat.pz,al=(ox*dx+oz*dz)/D;const od=hypot(ox,oz),R=o.r+.08;if(al<0||al>D+.1)continue;const lat=(dx*oz-dz*ox)/D;if(abs(lat)<R){const base=atan2(ox,oz),k=od>R?Math.asin(min(1,R/od)):PI/2+.15;const side=angd(h-base)>=0?1:-1;h=base+side*max(k,0)}}return h}
const turnTo=(a,rate)=>{X.yawT=a;X.rate=rate};
const face=(rate=4,dead=.12)=>{const a=aF();if(abs(a)>dead||cat.turning){cat.turning=abs(a)>.06;if(cat.turning)turnTo(cat.yaw+a,rate)}};
const headL=p=>{const w=mp(rig.hm,p),c=cos(cat.yaw),s=sin(cat.yaw),x=w[0]-cat.px,z=w[2]-cat.pz;return[x*c-z*s,w[1]-cat.py-.03,x*s+z*c-.05]};
/* 待機のしぐさ袋 */
let bag=[];const nextAct=()=>{if(!bag.length)bag=['look','yawn','groom','sleepy','flank','look2','stretch','tail'].sort(()=>Math.random()-.5);return bag.pop()};
const ACT={
 look:{d:3.6,f(t){X.pose='sit';const k=floor(t/1.2);if(sD.k!==k){sD.k=k;sD.g=ptIn(rnd(-2.2,2.2),rnd(.3,1.9),2.2)}X.gaze=sD.g;X.eLt=sD.k&1?.5:0;X.eRt=sD.k&1?0:.5}},
 look2:{d:4,f(t){X.pose='sit';X.gaze=[camS.p[0],camS.p[1]-.2,camS.p[2]];X.ti=sst(.5,.9,t)*sst(3.2,2.7,t)*.28;const b=sst(1.4,1.9,t)*sst(2.9,2.4,t);X.up=1-b;X.lo=1-b*.6;X.cur=1;X.tW=.35}},
 sleepy:{d:6.2,f(t){X.pose='sit';X.gaze=null;const n=t%2.9,c=t>5.2?0:sst(.3,2.0,n)*(n>2.35?max(0,1-(n-2.35)*7):1);X.up=1-c*.96;X.lo=1-c*.25;X.cur=-1;X.hp=-.08-.42*c*c;X.pit=-.05*c;X.eb=.25*c;X.eLo=X.eRo=.25*c;X.quickHead=n>2.35&&n<2.8;X.tW=.1}},
 yawn:{d:3.5,f(t){X.pose='sit';const e=sst(.25,.95,t)*sst(2.2,1.75,t);X.mou=e;X.up=1-sst(.2,.7,t)*sst(2.75,2.4,t);X.lo=1-e*.5;X.cur=.8;X.hp=.42*e-.12*sst(2.1,2.3,t)*sst(3.2,2.7,t);X.gaze=null;X.eb=.7*e;X.eLo=X.eRo=.45*e;X.nx=.03*e;X.pit=.05*e;X.ton=e*.55+(t>2.3&&t<2.9?abs(sin((t-2.3)*10))*.8:0);if(!sD.s&&t>.5){sD.s=1;AU.mew('sleepy')}}},
 groom:{d:6.6,f(t){X.pose='groom';X.gaze=null;const i=sD.i??(sD.i=Math.random()<.5?0:1),s=i?-1:1,on=sst(0,.5,t)*sst(6.5,6.1,t);X.free=[];X.freeK=22;
   const wipe=t>3.4&&t<6.0;X.up=.42;X.lo=.8;X.cur=-1;X.tW=.14;
   if(!wipe){const k=sin(t*13);{const q=headL([s*.03,-.185+.03*k,.27]);X.free[i]=q}X.hy=s*.14;X.hp=-.34+.13*k;X.ti=-s*.16;X.ton=max(0,sin(t*13+.8));X.nx=.0;if(k>.98&&!sD.q){sD.q=1;AU.noise(0,.05,.012,2200,1.5)}if(k<0)sD.q=0}
   else{const k=sin((t-3.4)*TAU/1.3-1.57)*.5+.5;X.free[i]=headL([s*lerp(.07,.215,k),lerp(-.17,.12,k),lerp(.27,.20,k)]);X.hy=s*(.35-.25*k);X.hp=-.42+.08*k;X.ti=s*(.18+.34*k);X.up=.12;X.eLo=i?0:.7*k;X.eRo=i?.7*k:0}
   if(on<1&&t>6.1)X.free=null}},
 flank:{d:4.6,f(t){X.pose='groom';X.gaze=null;const s=sD.s??(sD.s=Math.random()<.5?1:-1),on=sst(.1,.8,t)*sst(4.5,3.9,t),k=sin(t*12);X.bend=s*.75*on;X.hy=s*1.35*on;X.hp=(-.50+.13*k)*on;X.ti=-s*.25*on;X.up=lerp(1,.35,on);X.cur=-1;X.ton=on>.8?max(0,sin(t*12+.9)):0;X.tW=.12}},
 stretch:{d:4.4,f(t){X.gaze=null;const e=sst(.5,1.2,t)*sst(3.3,2.7,t);X.pose=t<.45||t>3.1?'stand':'bow';X.spK=.7;X.hp=.38*e;X.up=1-e*.95;X.lo=1-e*.3;X.cur=.9;X.eb=.5*e;X.mou=.35*sst(1.4,1.9,t)*e;X.tE=.25*e;X.prl=.05*sin(t*9)*e;if(!sD.s&&t>1){sD.s=1;AU.mew('sleepy')}}},
 tail:{d:4.4,f(t){X.pose='sit';const s=sD.s??(sD.s=Math.random()<.5?1:-1),on=sst(0,.4,t)*sst(4.3,3.8,t);X.tW=.9;X.tF=5;X.tY=s*1.1*on;X.gaze=null;X.hy=s*1.25*on;X.hp=-.45*on;X.bend=s*.55*on;X.pup=.46;X.ti=s*.12*sin(t*3)*on;X.earF=1}},
};
const STATES={
/* ---- 待機 ---- */
idle:{in(d){d.wait=rnd(.7,1.6);d.act=null;d.n=0;if(d.first){bag=bag.filter(a=>a!=='stretch'&&a!=='yawn');bag.push('stretch','yawn')}},u(dt){
  if(noInput>45&&!sD.act&&sD.n>4&&!behindO())return go('nap');
  // 物の裏にいたら、まず前へ出てくる。見えない所で音がしたら、さがしに行く
  if(EYE_P.heard>.3&&FE.down)return go('lost',{hear:1});
  const bo=!sD.act&&sT>.8&&behindO();if(bo){const s=cat.px>bo.c[0]?1:-1,out=abs(cat.px-bo.c[0])>.80;X.pose='stand';cat.sit=false;X.speed=.8;X.gaze=null;X.hy=0;turnTo(steer(bo.c[0]+s*(out?.95:1.05),out?bo.c[2]+.9:cat.pz-.02),4);sD.out=1;return}else if(sD.out){sD.out=0;cat.sit=true}
 
  if(!sD.act){X.pose='sit';const ca=angd(atan2(camS.p[0]-cat.px,camS.p[2]-cat.pz)-cat.yaw);if(sT>1.2&&(abs(ca)>.75||sD.tn)){sD.tn=abs(ca)>.45;turnTo(cat.yaw+ca,2.4);if(sD.tn)sD.wait=max(sD.wait,.4)}X.gaze=EYE_P.see&&sT<1.2?EYE_P.p:null;X.tW=.22;if((sD.wait-=dt)<0){sD.act=nextAct();sD.at=0;sD.k=sD.g=sD.s=sD.i=sD.q=undefined;LOG.push([+now.toFixed(2),'act:'+sD.act])}}
  else{sD.at+=dt;const a=ACT[sD.act];if(sD.at>a.d){sD.act=null;sD.wait=rnd(.6,1.8);sD.n++}else a.f(sD.at)}
  if(stim>.16)go('notice')}},
nap:{u(){const s=sst(0,2.5,sT);X.pose=sT<1.8?'loaf':'sleep';X.gaze=null;X.up=1-s;X.lo=1-.2*s;X.cur=-1;X.spK=.4;X.hp=sT<1.8?-.1*s:.02;X.hy=.35*s;X.ti=.12*s;X.tY=1.25;X.tW=.05;X.eLo=.2;X.eRo=.2;X.br=1.7;
  if(sT>4&&sin(now*.9)>.985)X.eLt=.6;
  if(sT>19)return go('idle',{first:'yawn'});
  if((stim>.2||EYE_P.heard>.3)&&sT>1)go('wake')}},
wake:{u(){X.pose='loaf';X.up=sst(.1,.5,sT)*(sT>.6&&sT<.75?.2:1);X.gaze=sT>.35?EYE_P.p:null;X.earF=sst(.0,.2,sT);if(sT>1)go('notice')}},
/* ---- 気づく：目→耳と顔→体が止まる ---- */
notice:{in(){if(Math.random()<.6)AU.mew(Math.random()<.5?'q':'trill');stim=0;urge=max(urge,.1)},u(){X.pose=sD.st?'alert':'sit';X.gaze=EYE_P.p;X.freeze=1;X.earF=1.15;X.up=1.12;X.lo=1.08;X.pup=lerp(.36,.47,sst(.1,.5,sT));X.hp=.05;X.nx=.03;X.tW=0;X.br=.3;
  if(!EYE_P.see&&EYE_P.hid>.25)return go('lost');if(sT>.6)go('watch')}},
/* ---- 見つめる ---- */
watch:{u(dt){const d=dF(),sp=EYE_P.see?FE.spd:0,sh1=FE.down&&SH.on&&MEM.shut===1&&shNear();X.gaze=EYE_P.p;X.earF=1;X.pup=.40+min(.1,sp*.05);X.pose=cat.sit?'sit':'alert';X.tW=.25+min(.5,sp*.2);X.tF=2.4;
  face(3.6,.62);if(cat.turning&&abs(aF())>.9)cat.sit=false;
  urge+=dt*((FE.down||FE.demo>0?.10:0)+min(.75,sp*.45));if(sp<.12)bored+=dt;else bored=max(0,bored-dt*3);
  // ときどき首をかしげる
  X.ti=sin(now*.7)>.75?.22:0;
  // 浅い覚え：左右に首をふるのをやめて、いつも来る端だけを じっと見る
  if(sh1&&sT>.25&&(sD.gz=(sD.gz||0)+dt)<1.0){const c=shC(),s=cat.px>=c[0]?1:-1,e=(SH.E[0][0]-SH.E[1][0])*s>0?SH.E[0]:SH.E[1];X.gaze=[e[0]+s*.55,.22,e[1]+.15];X.quickHead=1;X.ti=-.26*s;X.bend=.35*s;X.nek=.08;X.eLt=X.eRt=-.15;X.tW=.1}
  // いつも隠す物のそばに羽根が来ると、出口の角を ちらっと見る
  let guess=0;if(FE.down&&sT>.3&&sT<3.4){const o=nearO(),h=habHide(o);if(h&&h.n>=2&&hypot(FE.p[0]-o.c[0],FE.p[2]-o.c[2])<1.35)guess=1;if(guess&&sT%1.6<.95&&abs(angTo(exitPt(o,h.s)))<1.9){X.gaze=exitPt(o,h.s);X.quickHead=1;X.eLt=X.eRt=-.1}}
  if(!EYE_P.see&&EYE_P.hid>.22)return go('lost');
  if(bored>(FE.down?6:2.6)&&FE.demo<=0){bored=0;urge=0;return go('idle')}
  if(d<.72)X.speed=-.45;if(d<1.02&&EYE_P.p[1]<.75&&(FE.down||FE.demo>0)&&sT>(sh1&&sD.gz<1.0?9:FE.down&&MEM.shut>=1&&SH.n>=1&&!SH.on&&SH.cd<0?1.3:guess?3.4:.5)&&abs(aF())<.8)return go(lp>=3?'crouch':'bat',lp>=3?{T:.8}:{});
  if(sT>.35&&sp>1.4&&d>1.5&&urge>.45)return go('chase');
  if(sT>(guess?3.4:.5)&&urge>.85)go(d>1.75?(sp>1?'chase':'stalk'):'crouch')}},
/* ---- 忍び寄る ---- */
stalk:{in(d){d.w=rnd(.8,1.3);cat.sit=false},u(dt){const d=dF();X.pose='stalk';X.gait='stalk';X.gaze=EYE_P.p;X.earF=.75;X.pup=.47;X.lo=.86;X.tW=.18;X.tF=5;X.tipF=1;
  // だるまさんがころんだ：見られた（羽根がこちらへ動いた）気がすると、ぴたっと止まる
  sD.w-=dt;const to=dot(norm(FE.vs),norm(sub(cat.headW,FE.p)));if(sD.w<0||(to>.8&&FE.spd>.7)){sD.p=rnd(.25,.45);sD.w=rnd(.9,1.5)}
  if(sD.p>0){sD.p-=dt;X.speed=0;X.freeze=1}else X.speed=.52;
  turnTo(steer(EYE_P.p[0],EYE_P.p[2]),2.6);
  if(!EYE_P.see&&EYE_P.hid>.3)return go('lost');
  if(FE.spd>1.7&&d>1.5&&sT>.4)return go('chase');
  if(d<1.62&&abs(aF())<.7)return go('crouch');if(sT>7)go('watch')}},
/* ---- 追いかける ---- */
chase:{in(){cat.sit=false;if(Math.random()<.35)AU.mew('trill')},u(dt){const d=dF();X.gaze=EYE_P.p;X.earF=.9;X.pup=.46;X.tW=.2;X.tF=6;
  const lead=min(.35,d*.15),tx=EYE_P.p[0]+EYE_P.lv[0]*lead,tz=EYE_P.p[2]+EYE_P.lv[2]*lead,h=steer(tx,tz),er=abs(angd(h-cat.yaw));
  // 走り出す前に一拍、体を低くして向きを決める
  if(sT<.16){X.pose='crouch';X.speed=0;X.quick=1;turnTo(h,9);return}
  X.pose='run';X.speed=clamp((d-1.0)*2.6,.7,3.1)*(er>1?.35:er>.5?.7:1);turnTo(h,er>1?8.5:6.5);
  if(!EYE_P.see&&EYE_P.hid>.28)return go('lost');
  if(d<(FE.spd>1.5?1.1:1.5)&&er<.8)return go('crouch',{fast:1,nr:sD.nr});if(sT>6&&FE.spd<.5)go('watch')}},
/* ---- 急停止：顔が先に新しい方を向き、足はブレーキ ---- */
skid:{in(){sD.v=cat.spd;AU.noise(0,.22,.05,900,.8)},u(){X.pose='brace';X.gaze=EYE_P.p;X.earF=1.2;X.eLt=-.2;X.up=1.15;X.lo=1.1;X.pup=.48;X.speed=0;X.brake=1;X.tW=.8;X.tF=4;X.quickHead=1;if(sT>.2){X.quick=1;turnTo(cat.yaw+aF(),10)}
  if(sT>.52&&abs(aF())<.7||sT>1)go(dF()>1.7?'chase':'crouch',{fast:1})}},
/* ---- ためる：低く沈む→お尻ふりふり→ぴたっ→とぶ ---- */
crouch:{in(d){if(reN>=2)d.T=.62;d.T=d.T||(d.fast?rnd(.72,.9):rnd(1.05,1.5));cat.turning=false;cat.sit=false;
   // いつもの逃げ先を思い出す（この構えで まだ逃げていない時だけ）
   d.h=FE.down&&!petP&&EYE_P.see&&!d.nr&&reN<2&&!(EP.on&&EP.esc)?readDodge():null;if(d.h)d.T=d.h.n>2?1.22:max(d.T,1.2)},u(dt){const d=dF(),a=aF(),T=sD.T,h=sD.h;X.pose=sT<.2?'crouch':'ready';if(sT>T-.13)X.pose='crouch';X.gaze=EYE_P.p;X.quickHead=1;X.earF=1;X.pup=.52;X.up=1.05;X.lo=.92;X.br=.2;
  const w=sst(.2,.5,sT)*(sT<T-.13?1:0);X.wig=w*(.75+.35*sst(.3,T,sT));X.tW=.35*w+.05;X.tF=7;X.tipF=1;X.wigR=5.2+1.6*sT/T;
  if(h&&sT>.16){const pt=h.pt,ap=angTo(pt),q=angd(ap+cat.yaw-atan2(FE.p[0]-cat.px,FE.p[2]-cat.pz))>0?1:-1,foot=q>0?0:1; // q:いつもの側が 猫の左(+)か右(-)か
   if(h.n>2){ // 深い：体ごと いつもの側へ向いて構え、羽根は横目で。先に飛ぶ
    turnTo(cat.yaw+ap,6);X.quick=1;const g=sT>.66&&sT<.90;X.gaze=g?EYE_P.p:pt;X.eLt=X.eRt=-.12;X.nek=g?.18:.05;if(EP.esc&&EP.pd<.14&&sT>.42||!EP.esc&&sT>T){const ok=EP.esc&&escOK(pt);if(abs(ap)<1.2||sT>T+.3)return go('pounce',ok?{to:1,known:1}:{at:pt,why:'dodge'})}
    if(!EYE_P.see&&EYE_P.hid>.45)return go('lost');return}
   if(h.n===2&&sT<T-.28){ // 中：体の軸を寄せて、前足を1歩そちらへ
    const mid=angd(atan2(FE.p[0]-cat.px,FE.p[2]-cat.pz)-cat.yaw);turnTo(cat.yaw+angd(mid+clamp(angd(ap-mid),-1.5,1.5)*.55),5);X.gaze=sT<.85?pt:EYE_P.p;X.bend=.35*q;X.eLt=X.eRt=-.1;const u=sst(.3,.5,sT);X.free=[];X.freeK=20;X.free[foot]=[(foot?-1:1)*(.135+.10*u),.02+.14*sin(PI*u),.46+.05*u]}
   else if(h.n===1&&sT>.24&&sT<.86){X.gaze=pt;X.eLt=X.eRt=-.12;X.nek=.14;X.ti=-.12*q;turnTo(cat.yaw+angd(atan2(FE.p[0]-cat.px,FE.p[2]-cat.pz)-cat.yaw+clamp(ap-aF(),-1.5,1.5)*.22),3)}   // 浅い：ちらっ
   if(EP.esc&&EP.pd<.14&&h.n===2&&sT>.4&&abs(ap)<1.25&&escOK(pt))return go('pounce',{to:1,known:1}); // 寄せていたぶん、すぐ飛べる
   if(h.n===2&&sT<T-.28&&!EP.esc)return}
  if(abs(a)>.16)turnTo(cat.yaw+a,reN>=2?6:h&&h.n===2?5:1.6);
  if(!EYE_P.see&&EYE_P.hid>.45)return go('lost');
  if(sT>.18&&abs(a)>(reN>=2?9:h&&h.n===2&&!EP.esc?1.3:.52)&&d>.3)return go('reaim',{T:max(.55,T-sT*.6),n:(sD.n||0)+1});
  if(reN<3&&d>2.3||lp<3&&reN<2&&d>1.75&&FE.spd>1.8&&sT>.3){lp++;return go('chase')}
  if(lp<3&&d<.85&&EYE_P.p[1]<.6&&sT>.3&&FE.spd<1.3&&abs(a)<.8){lp++;return go('bat')}
  if(sT>T&&abs(a)<(reN>=2?9:sT>T+.5?.55:.4))go('pounce',sD.kn?{known:1}:{})}},
/* ---- 飛ぶ直前のねらい直し：お尻は上げたまま、前足でちょんと向き直る ---- */
reaim:{in(d){reN++;d.a=aF();AU.step(2)},u(){X.pose='ready';X.gaze=EYE_P.p;X.quickHead=1;X.earF=1.2;X.up=1.15;X.lo=1.05;X.pup=.50;X.quick=1;X.tW=.7;X.tF=6;X.bend=clamp(aF(),-.8,.8)*.8;
  const u=clamp((sT-.10)/.30,0,1);
  if(sT>.10){turnTo(cat.yaw+aF(),11);X.free=[];X.freeK=26;if(u<1)for(const i of[0,1])X.free[i]=[(i?-1:1)*.125,.02+.13*sin(PI*u),.42];X.pit=.13*sin(PI*u)}
  if(sT>.46&&reN<3&&FE.spd>1.7&&dF()>1.6)go('chase');else if(sT>.46&&abs(aF())<.3||sT>.95)go('crouch',{T:sD.T,n:sD.n})}},
/* ---- 飛びつく ---- */
pounce:{in(d){const wild=reN>=2||d.at||d.to;reN=0;lp=0;const tp=d.at?d.at:d.to?mix3(FE.p,FE.t,.8):add(FE.p,mul(FE.vs,.16)),a=atan2(tp[0]-cat.px,tp[2]-cat.pz);d.dir=cat.yaw+clamp(angd(a-cat.yaw),wild?-1.5:-.5,wild?1.5:.5);const dist=clamp(hypot(tp[0]-cat.px,tp[2]-cat.pz)-.56,.10,1.55);d.dist=dist;d.H=clamp(max(.20+dist*.17,tp[1]-.42),.2,1.12)*(d.low?.7:1);d.T=(.34+sqrt(d.H)*.36)*(d.at?.86:1);d.x0=cat.px;d.z0=cat.pz;
   d.x1=clamp(cat.px+sin(d.dir)*dist,-2.75,2.75);d.z1=clamp(cat.pz+cos(d.dir)*dist,-1.75,1.45);d.hi=tp[1]>.6;if(d.at)d.z1=min(d.z1,.58)}, // 裏をかかれた顔と前足が、画面の下に切れないように
  u(dt){const L=.10;X.gaze=sD.at||EYE_P.p;X.quickHead=1;X.pup=.53;X.up=1.15;X.lo=1.05;X.earF=.6;X.tW=.05;X.yawT=sD.dir;X.rate=sD.at||sD.to?11:7;
   if(sT<L){X.pose='run';X.pit=.10;X.spK=2.4;return}
   if(!sD.j){sD.j=1;AU.swish();cat.air={}}
   const u=min(1,(sT-L)/sD.T);cat.px=lerp(sD.x0,sD.x1,u);cat.pz=lerp(sD.z0,sD.z1,u);cat.py=4*sD.H*u*(1-u);cat.spd=0;
   X.pose='run';X.spK=2;X.free=[];X.freeK=20;const up=sst(.75,.35,u);X.pit=lerp(-.30,sD.hi?.95:.50,up);X.arc=lerp(.12,-.12,up);X.tE=lerp(.7,-.1,up);
   // 前足は羽根に向かってのびる
   const G_=sD.at||FE.p,c=cos(cat.yaw),s=sin(cat.yaw),dx=G_[0]-cat.px,dz=G_[2]-cat.pz,lx=dx*c-dz*s,lz=dx*s+dz*c,ly=G_[1]-cat.py;
   for(const i of[0,1]){const q=i?-1:1;X.free[i]=[clamp(lx,-.25,.25)*.7+q*.085,clamp(ly,.03,1.2),clamp(lz,.42,.80)]}for(const i of[2,3])X.free[i]=u<.55?[(i&1?-1:1)*.12,.16,-.66]:[(i&1?-1:1)*.14,.10,-.02];
   const pd=min(len(sub(cat.pawW,FE.p)),len(sub(cat.noseW,FE.p)));
   if(u>.38&&pd<(sD.at?.20:sD.to?.40:.33+.04*min(3,miss))&&!(sD.why==='shut')){sD.hit=1}
   if(sD.hit&&!cat.hold){cat.hold='paw';spark(FE.p,16,1,null,1.2,.10,.8);win();miss=0}
   if(u>=1){cat.air=null;cat.py=0;AU.pof(.16);plantLand();spark([cat.px+sin(cat.yaw)*.3,.06,cat.pz+cos(cat.yaw)*.3],5,0,[.9,.8,.7],.6,.16,.5,.1);if(!cat.hold&&sD.at&&hypot(FE.p[0]-cat.pawW[0],FE.p[2]-cat.pawW[2])>.30)return go('fooled',{why:sD.why,keep:sD.keep});const kn=sD.known||sD.at;if(cat.hold&&!kn&&EP.on&&!EP.esc)forget('dodge');go(cat.hold?'play':'missed',cat.hold&&kn?{v:'carry',T:3.1}:{})}}},
/* ---- つかまえた！ ---- */
play:{in(d){lp=0;d.v=d.v||['back','bite','proud'][(caught-1)%3];d.s=sin(cat.yaw)<0?1:-1;d.T=d.T||(d.v==='back'?4.2:d.v==='bite'?3.6:3.4)-(FE.down?1.0:0);d.h=0},u(dt){const t=sT,T=sD.T,out=t>T-.5;X.happy=1;X.gaze=FE.p;AU.purr=.8;X.pup=.42;X.quickHead=1;
   if(t<.22&&cat.hold!=='pin'){X.pose='land';X.spK=2;cat.hold='paw'}
   else if(sD.v==='back'&&!out){X.pose='back';X.roll=sD.s*2.45;cat.hold='local';const k=t*17;X.free=[[.075,-.09+.02*sin(t*9),.36],[-.075,-.09+.02*sin(t*9+1),.36],[.10,.02+.05*sin(k),.10+.07*cos(k)],[-.10,.02-.05*sin(k),.10-.07*cos(k)]];X.freeK=18;cat.lh=[.02*sin(t*7),-.13,.40];X.hp=-.1+.08*sin(t*8);X.ti=.2*sin(t*3.1);X.up=.62;X.lo=.7;X.cur=1;X.tW=.8;X.tF=5;X.mou=.12+.12*sin(t*9);if(sin(k)>.95&&!sD.q){sD.q=1;AU.noise(0,.05,.02,600,.8)}if(sin(k)<0)sD.q=0}
   else if(sD.v==='bite'&&!out){X.pose='bite';cat.hold='paw';const k=sin(t*7);X.gaze=null;X.hp=-.40+.10*k;X.hy=.22*sin(t*(t%1.6<.7?24:3))*(t%1.6<.7?1:.6);X.ti=.3*sin(t*2.4);X.up=.02;X.lo=.7;X.cur=1;X.mou=.18+.18*k;X.wig=.55;X.wigR=3.2;X.tW=1;X.tF=5;X.earF=.2;X.nx=-.02}
   else if(sD.v==='carry'&&!out){ // 先回りして とれた：くわえて、しっぽを立てて まん中へ もどってくる
     cat.hold='mouth';const gx=sD.gx??(sD.gx=clamp(cat.px*.25,-.45,.45)),gz=.45,dl=hypot(gx-cat.px,gz-cat.pz),ar=sD.ar||dl<.16||t>T-1.0;if(ar)sD.ar=1;X.tE=.5;X.tW=.5;X.tF=3;X.earF=.7;X.cur=1;X.hp=.12;
     if(!ar){cat.sit=false;X.pose='stand';X.speed=clamp(dl*3,.4,1.5);const h=steer(gx,gz);if(abs(angd(h-cat.yaw))>1.2)X.speed*=.35;turnTo(h,6);X.gaze=null;X.hy=clamp(angd(atan2(camS.p[0]-cat.px,camS.p[2]-cat.pz)-cat.yaw),-1,1)*.55;X.up=.92;X.lo=.55}
     else{X.pose='sit';cat.sit=true;X.gaze=CAMP();const b=sst(T-.95,T-.75,t);X.up=1-b;X.lo=1-b*.45;turnTo(clamp(angd(atan2(camS.p[0]-cat.px,camS.p[2]-cat.pz)),-3,3),5)}}
   else if(!out){X.pose='sit';cat.sit=true;cat.hold='mouth';X.gaze=[camS.p[0],camS.p[1]+.4,camS.p[2]];const b=sst(.6,.9,t);X.up=1-b;X.lo=1-b*.45;X.cur=1;X.hp=.14+.05*sin(t*6);X.ti=.2*sin(t*2.6);X.tW=.8;X.tF=3.6;X.earF=.4;turnTo(clamp(angd(atan2(camS.p[0]-cat.px,camS.p[2]-cat.pz)),-3,3),4)}
   else{X.pose='land';X.gaze=null}
   if((sD.h-=dt)<0){sD.h=.55;heart(add(cat.headW,[0,.28,0]),1)}
   // 指で強く引っぱったら、ひっぱりっこして はなす
   const pull=FE.down?hypot(FE.t[0]-FE.p[0],FE.t[2]-FE.p[2],FE.t[1]-FE.p[1]):0;if(pull>.8&&t>(sD.v==='carry'?1.9:1.1)){sD.pl=(sD.pl||0)+dt;X.hy=(X.hy||0)+.12*sin(t*30);if(sD.pl>.9)sD.T=min(sD.T,t+.45)}
   if(t>T){cat.hold=null;FE.v=[0,2.0,0];if(!FE.down){FE.demo=0;FE.next=max(FE.next,FE.idle+rnd(26,34))}AU.swish();spark(FE.p,8,1,null,.8,.08,.8);go('joy')}}},
joy:{u(){X.pose='sit';cat.sit=true;X.happy=1;X.gaze=EYE_P.p;const b=sst(.2,.4,sT)*sst(1.3,1.1,sT);X.up=1-b;X.lo=1-b*.4;X.cur=1;X.ti=.18*sin(sT*4);X.tW=.6;if(!sD.s&&sT>.3){sD.s=1;AU.mew('happy');heart(add(cat.headW,[0,.3,0]),2)}urge=FE.down?.25:0;bored=0;if(sT>(FE.down?.95:1.5)){if(FE.down)go('watch');else{full=9;stim=0;FE.demo=0;go('idle')}}}},
/* ---- あれ？：足の下を見て、首をかしげて、また見つける ---- */
missed:{in(){miss++;caught=caught;AU.mew('q')},u(){X.pose=sT<.25?'land':'crouch';X.pup=.44;X.earF=1;X.tW=.3;const t=sT;
   if(t<.95){X.gaze=ptIn(0,.04,.46);X.up=1.1;X.quickHead=1;if(t>.35){X.free=[];const i=sD.i??(sD.i=Math.random()<.5?0:1);X.free[i]=[(i?-1:1)*.15,.10+.05*sin((t-.35)*11),.40]}}
   else if(t<1.45){X.pose='alert';X.gaze=best(MEM.dodge)&&t<1.2?FE.p:[camS.p[0]*.3+cat.px*.7,1.1,3.4];X.ti=.38;X.up=t>1.1&&t<1.22?.05:1.1}
   else{X.pose='alert';X.gaze=EYE_P.p;urge=.55;if(t>(FE.down&&FE.spd>.8?1.5:1.75))go(EYE_P.see?'watch':'lost')}}},
/* ---- びっくり ---- */
startle:{in(d){const a=atan2(cat.px-FE.p[0],cat.pz-FE.p[2]);d.x0=cat.px;d.z0=cat.pz;d.x1=cat.px+sin(a)*.32;d.z1=cat.pz+cos(a)*.32;cat.sit=false;AU.mew('q')},u(){const u=clamp(sT/.30,0,1);X.gaze=FE.p;X.quickHead=1;X.up=1.25;X.lo=1.2;X.pup=.54;X.puf=1;X.eb=.25;X.eLo=X.eRo=.55;X.tE=.4;X.tW=.05;
   if(sT<.30){X.pose='alert';X.arc=.30;cat.air=cat.air||{};cat.px=lerp(sD.x0,sD.x1,u);cat.pz=lerp(sD.z0,sD.z1,u);cat.py=.75*u*(1-u);X.free=[0,1,2,3].map(i=>[(i&1?-1:1)*.15,.05,i<2?.38:-.30]);X.freeK=22;cat.spd=0}
   else{if(cat.air){cat.air=null;cat.py=0;plantLand();AU.step(3)}X.pose=sT<.75?'alert':'stalk';X.arc=sT<.75?.24:0;X.nx=sT>.75?.05:0;X.puf=sst(1.2,.6,sT);if(sT>1.35){urge=.5;go('watch')}}}},
/* ---- 見失う→行き先を先回りして見る→首をかしげる→のぞきに行く ---- */
lost:{in(d){d.o=d.o||objOf(blocked(cat.headW,FE.p))||nearO();d.l=EYE_P.last.slice();d.lv=EYE_P.lv.slice();cat.sit=false;d.k=0;d.dw=0;const o=d.o,h=habHide(o);d.h=h;
   // のぞく側：覚えた出口 → なければ 近いほう
   d.s=d.s||(h&&h.s)||(cat.px>o.c[0]?1:-1);d.zf=cat.pz<o.c[2]-.25?1:-1;if(d.skip||d.hear)sT=1.5},u(dt){const t=sT,L=sD.l,k=min(1,t*1.6),o=sD.o,h=sD.h;X.earF=1.2;X.pup=.44;X.tW=.25;X.up=1.1;
   if(EYE_P.see){if(t>.6)return go('found');urge=max(urge,.7);return go('watch')}
   if(h&&h.n===1&&t>.22&&t<1.5){ // 浅い覚え：いつもの出口を ちらっ、入口を見て、また出口
     const E=h.s?[o.c[0]+h.s*1.05,.12,o.c[2]+1.25]:exitPt(o,0),back=t>.92&&t<1.08;X.pose='alert';X.quickHead=1;X.gaze=back?L:E;X.eLt=X.eRt=-.12;X.ti=back?0:.22*(h.s||1);X.bend=clamp(angTo(E),-.7,.7)*.5;X.nx=.05;X.nek=back?0:-.18;X.speed=back?0:.30;turnTo(cat.yaw+clamp(angTo(E),-.9,.9)*.6,2.2)}
   else if(t<.65){X.pose='alert';X.freeze=1;X.gaze=add(L,[clamp(sD.lv[0]*.45,-1,1)*k,.1,clamp(sD.lv[2]*.3,-.5,.5)*k])}
   else if(t<1.5){X.pose='alert';X.gaze=add(L,[sin((t-.65)*7.5)*.9,.25,0]);X.ti=.36*sin((t-.65)*3.7);X.nx=.05;X.eLt=sin(t*9)*.6;X.eRt=-sin(t*9)*.6;if(!sD.s1){sD.s1=1;AU.mew('q')}}
   else if(t<14&&sD.k<4){ // のぞきに行く：横の角 → うしろ → 反対の角。見えない羽根の場所は知らない。かさかさ音だけが手がかり
     const hear=EYE_P.heard>.15;if(hear){X.eLt=.4;X.eRt=.4;X.pup=.5;const hs=FE.p[0]>o.c[0]+.15?1:FE.p[0]<o.c[0]-.15?-1:0;if(hs&&sD.k===0&&abs(cat.px-o.c[0])<.9)sD.s=hs}
     const s_=sD.k<2?sD.s:-sD.s,cor=sD.k%2===0,tx=o.c[0]+s_*(cor?1.0:.72),tz=o.c[2]+(cor?-.05:sD.zf<0?-.92:.95),dl=hypot(tx-cat.px,tz-cat.pz),LK=[o.c[0]-s_*.1,.2,o.c[2]+sD.zf*.62];
     X.pose=hear?'stalk':'stand';X.nek=hear?.2:.12;X.nx=.05;X.gait='stalk';X.gaze=hear?FE.p:dl<.5?LK:add(LK,[.35*sin(t*2.6),.12,0]);
     if(dl>.20&&(sD.dw+=dt)<4){X.speed=sin(t*2.1)>.85?.15:.95;const h_=steer(tx,tz);if(abs(angd(h_-cat.yaw))>1)X.speed*=.4;turnTo(h_,4)}else{X.speed=0;X.ti=.3*sin(t*2.5);turnTo(cat.yaw+angTo(LK),4);if((sD.w=(sD.w||0)+dt)>(cor?.45:1.0)){sD.w=0;sD.dw=0;sD.k++}}}
   else{urge=0;stim=0;bag.push('groom');go('idle')}}},
found:{in(d){AU.mew('trill');spark(add(cat.headW,[0,.36,0]),4,1,[1,.85,.4],.5,.09,.6)},u(){X.pose='alert';X.freeze=1;X.gaze=EYE_P.p;X.quickHead=1;X.earF=1.25;X.up=1.2;X.lo=1.12;X.pup=.53;X.nx=.04;X.arc=.06;X.tW=.05;X.lift=.05*sin(clamp(sT/.22,0,1)*PI);if(sT>.42){urge=.8;go(dF()<1.8&&abs(aF())<.8?'crouch':'watch')}}},
/* ---- ちょいちょい ---- */
bat:{in(d){d.i=aF()>0?0:1;d.n=0;d.c=0;d.ht=-1;if(d.side)lp=0},u(dt){const d=dF();X.pose=cat.sit?'sit':EYE_P.p[1]>.4?'alert':'land';X.gaze=EYE_P.p;X.quickHead=1;X.pup=.48;X.earF=.9;X.tW=.5;X.tF=4;X.ti=sD.i?.15:-.15;face(4,.4);if(d<.74)X.speed=-.55;
   const T=.42,k=(sT-.12)/T,n=floor(k),u=k-n,i=(sD.i+max(0,n))%2,s=i?-1:1;if(k>0){const c=cos(cat.yaw),q=sin(cat.yaw),dx=FE.p[0]-cat.px,dz=FE.p[2]-cat.pz,lx=dx*c-dz*q,lz=dx*q+dz*c;X.free=[];X.freeK=26;const sw=sst(.35,.62,u);X.free[i]=[lerp(s*.24,clamp(lx-s*.10,-.3,.3),sw),lerp(.52,clamp(FE.p[1],.05,.75),sw),lerp(.36,clamp(lz,.3,.80),sw)];
     if(u>.5&&sD.n!==n+1){sD.n=n+1;AU.swish()}
     if(n>=0&&u>.55&&u<.97&&sD.ht!==n){if(len(sub(rig.toes[i],FE.p))<.30){sD.ht=n;FE.bat=[-s*cos(cat.yaw)*1.7+sin(cat.yaw)*1.0,1.1,s*sin(cat.yaw)*1.7+cos(cat.yaw)*1.0];AU.bell(.05);spark(FE.p,4,1,null,.7,.07,.5);sD.c++}}}
   if(!EYE_P.see&&EYE_P.hid>.3)return go('lost');
   if(abs(aF())>1.15&&sT>.15)return go('reaim',{T:.8});if(sD.c>=3&&d<1.05){cat.hold='paw';win();miss=0;spark(FE.p,14,1,null,1.2,.1,.8);return go('play')}
   if(n>=4||d>1.25){urge=.9;lp++;go(d<1.7&&(d>.85||lp>=3)?'crouch':'watch',{T:.8})}}},
/* ---- なでなで ---- */
pet:{in(){cat.sit=true;cat.hold=null},u(dt){X.pose='pet';cat.sit=true;AU.purr=1;const q=sD.on?1:0;const t=sT,w=petP?clamp((petP.x-project(cat.headW)[0])/(camS.H*.12),-1,1):0;X.gaze=null;X.hy=clamp(angd(atan2(camS.p[0]-cat.px,camS.p[2]-cat.pz)-cat.yaw),-.9,.9)*.8+.12*sin(t*2.2);X.hp=.20+.05*sin(t*3);X.ti=w*.30*(cos(cat.yaw)>0?-1:1)+.10*sin(t*2.6);const b=sst(.12,.35,t);X.up=1-b;X.lo=1-b*.5;X.cur=1;X.tW=.5;X.tF=1.8;X.eb=.2;X.happy=1;
   if((sD.h=(sD.h??.2)-dt)<0){sD.h=petP?.5:1;heart(add(cat.headW,[rnd(-.1,.1),.3,0]),1)}
   if(petP)sD.off=0;else sD.off=(sD.off||0)+dt;if(sD.off>1.1&&t>1.5){urge=.2;AU.mew('happy');go('watch')}}},
};
function plantLand(){for(const f of feet){const h=homeOf(f),p=rig?rig.toes[feet.indexOf(f)]:h;f.x=lerp(h[0],p[0],.35);f.z=lerp(h[1],p[2],.35);f.y=0;f.sw=false;f.yaw=cat.yaw}cat.justLand=.3}
let petP=null,blinkT=2,blink=0,earT=1,tw=[0,0];
const pBuf=[];
function brain(dt){
 childT=FE.down?0:childT+dt;now+=dt;sT+=dt;noInput+=dt;cat.justLand=max(0,(cat.justLand||0)-dt);
 /* 知覚：目に届くまで少し遅れる。隠れたら最後に見た場所を覚えている */
 const blk=!cat.hold&&blocked(cat.eyeW,FE.p);pBuf.push(FE.p.slice());if(pBuf.length>7)pBuf.shift();const P=EYE_P;P.blk=!!blk;
 if(blk){P.hid=min(.6,P.hid+dt); // 上限：長くじらされても、見つけるのは遅くならない
 P.see=P.hid<.1;if(FE.spd>.7){P.heard=min(1,P.heard+dt*3);if(Math.random()<dt*5)AU.rustle()}else P.heard=max(0,P.heard-dt)}else{P.hid=max(0,P.hid-dt*4);if(P.hid<=.05){P.hid=0;P.see=true;P.heard=0}}
 if(P.see){const q=pBuf[0];P.lv=mix3(P.lv,FE.v,min(1,dt*8));P.p=mix3(P.p,q,min(1,dt*22));P.last=P.p.slice()}
 stim=P.see&&FE.spd>.3?min(1,stim+dt*(.4+FE.spd*.5)):max(0,stim-dt*.4);
 full=FE.down?0:max(0,full-dt);if(full>0)stim=0;
 /* 割り込み */
 FE.flickCd-=dt;const hv=FE.spd,vs=len(FE.vs);
 if(!cat.hold&&P.see&&FE.flickCd<0&&hv>1.1&&vs>.9&&dot(FE.v,FE.vs)<-.15*hv*vs){FE.flickCd=1.1;LOG.push([+now.toFixed(2),'flick@'+ST]);
  if((ST==='chase'||ST==='crouch'&&sT<.3)&&cat.spd>.7)go('skid');else if(ST==='crouch'&&sT>.2&&reN<2)go('reaim',{T:max(.55,sD.T-sT*.5),n:(sD.n||0)+1});else if(ST==='stalk')sD.p=.45;else if(ST==='watch'&&Math.random()<.5){tw=[.5,-.5];blink=.12}}
 const near=len(sub(FE.p,cat.headW)),app=-dot(FE.v,norm(sub(FE.p,cat.headW)));
 if(!cat.hold&&P.see&&near<.75&&app>2.6&&['idle','watch','notice','stalk','nap','joy','found'].includes(ST)&&(FE.stCd||0)<0&&!SH.on){FE.stCd=5;go('startle')}FE.stCd=(FE.stCd||0)-dt;
 learn(dt);foresee();
 if(petP&&ST!=='pet'&&!cat.air&&ST!=='play')go('pet');
 /* 既定の表情 → 状態が上書き */
 X={pose:'sit',gaze:null,earF:.3,eLo:0,eRo:0,eLt:0,eRt:0,eb:0,up:1,lo:1,cur:-1,pup:.36,mou:0,ton:0,ti:0,nx:0,tW:.3,tF:1.6,tY:0,wig:0,wigR:5,speed:0,bend:0,br:1,puf:0,lift:0,roll:0,pit:0,arc:0,prl:0,spK:1};AU.purr=max(0,AU.purr-dt*1.2);
 const pr=AU.purr;STATES[ST].u(dt);
 /* まばたき */
 blinkT-=dt;if(blinkT<0){blinkT=rnd(1.6,4.8);blink=.15;if(Math.random()<.2)blinkT=.28}blink=max(0,blink-dt);const bk=blink>0&&X.up>.5&&!['crouch','pounce','startle'].includes(ST);
 /* 体の向き */
 let yr=0;if(X.yawT!==undefined){const e=angd(X.yawT-cat.yaw);yr=clamp(e*9,-X.rate,X.rate)}cat.yv+=(yr-cat.yv)*min(1,dt*13);cat.yaw=angd(cat.yaw+cat.yv*dt);
 if(X.speed>cat.spd)cat.spd=min(X.speed,cat.spd+dt*(X.gait==='stalk'?2.2:6.5));else cat.spd=max(X.speed,cat.spd-dt*(X.brake?7:X.freeze?6:8));
 const ox=cat.px,oz=cat.pz;if(!cat.air){cat.px+=sin(cat.yaw)*cat.spd*dt;cat.pz+=cos(cat.yaw)*cat.spd*dt}
 for(const o of OBST){const dx=cat.px-o.x,dz=cat.pz-o.z,d=hypot(dx,dz)||.01;if(d<o.r){const k=(o.r-d)*min(1,dt*(cat.air?3:9));cat.px+=dx/d*k;cat.pz+=dz/d*k}}
 cat.px=clamp(cat.px,-2.8,2.8);cat.pz=clamp(cat.pz,-1.8,1.5);cat.vx=cat.air?0:(cat.px-ox)/dt;cat.vz=cat.air?0:(cat.pz-oz)/dt;
 /* 姿勢ばね */
 const po=POSE[X.pose],mv=cat.moving&&!cat.air?1:0,v=cat.spd,ph=cat.phase*TAU,gal=cat.gait==='gallop'&&v>1?1:0;
 PK.forEach((k,i)=>{const s=S[k];s.t=po[i];s.w=(k==='tE'||k==='tC'?6:10)*X.spK});
 S.pit.t+=X.pit;S.arc.t+=X.arc;S.nek.t+=X.nek||0;S.tE.t+=X.tE||0;
 const br=sin(now*TAU*.42*(X.br>1?.55:1))*.5+.5;cat.breath=br*X.br*.008;
 S.lift.t=X.lift+mv*(gal?.045*sin(ph+.6):v>.95?.022*abs(sin(ph)):X.gait==='stalk'?.004*sin(ph*2):.014*sin(ph*2));S.lift.w=gal||mv?40:14;
 S.spit.t=gal*.17*sin(ph+2.0);S.spit.w=gal?36:16;if(gal)S.arc.t+=.20*sin(ph+.3);S.arc.w=gal?26:10*X.spK;
 S.prl.t=X.prl+mv*(1-gal)*.07*sin(ph);
 cat.wp=(cat.wp||0)+dt*X.wigR*TAU;S.sw.t=X.wig*.062*sin(cat.wp)+mv*(X.gait==='stalk'?.022:.012)*sin(ph);S.prl.t+=X.wig*.17*sin(cat.wp+.5);S.lift.t+=X.wig*.010*sin(cat.wp*2);if(X.wig>.1)S.lift.w=40;
 S.roll.t=X.roll;S.nx.t=X.nx;S.puf.t=X.puf;
 /* 視線：目が最初、つぎに顔 */
 let hy=X.hy??0,hp=X.hp??-.04,ey=0,ep=0;
 if(X.gaze&&rig){const R0=RY(cat.yaw),RH=abs(S.roll.x)>.02?mm(R0,RZ(S.roll.x*.86)):R0,g=mdT(RH,sub(X.gaze,cat.headW));hy=clamp(atan2(g[0],g[2])*.92,-1.25,1.25);const beh=abs(atan2(g[0],g[2]))>2.3;hp=clamp(atan2(g[1]+.03,hypot(g[0],g[2]))*.85,-.85,.95);if(beh)hp*=.5;hy+=X.gaze&&X.hy?X.hy:0;hp+=X.hp&&X.hp!==undefined?X.hp:0;
  const e=mdT(rig.hm,sub(X.gaze,add(cat.headW,md(rig.hm,[0,.02,.12]))));ey=clamp(atan2(e[0],e[2]),-.36,.36);ep=clamp(atan2(e[1],hypot(e[0],e[2])),-.27,.30)}
 else if(X.hy===undefined&&!X.gaze){hy=.18*sin(now*.43);ep=.10;ey=.15*sin(now*.9)>.1?.2:0}
 S.hy.w=S.hp.w=X.quickHead?17:10.5;S.hy.t=hy;S.hp.t=hp;S.ti.t=X.ti;S.ey.t=ey;S.ep.t=ep;S.bend.t=clamp(X.bend+cat.yv*.10+(X.gaze&&!cat.air?hy*.16:0),-1,1);
 S.up.t=bk?0:X.up;S.lo.t=X.lo;S.cur.t=bk?-.6:X.cur;S.up.w=bk||blink>0?44:20;S.pup.t=X.pup+.008*sin(now*3.7);S.mou.t=X.mou;S.jaw.t=X.mou;S.ton.t=X.ton;
 /* 耳：前向き・横向き・ぴくっ */
 earT-=dt;if(earT<0){earT=rnd(.7,3);if(Math.random()<.5)tw=[rnd(-.2,.6),0];else tw=[0,rnd(-.2,.6)]}tw=[tw[0]*exp(-dt*9),tw[1]*exp(-dt*9)];const ef=X.earF;
 S.eLt.t=X.eLt+(1-ef)*.35+tw[0]-hy*.12;S.eRt.t=X.eRt+(1-ef)*.35+tw[1]+hy*.12;S.eLo.t=X.eLo+(1-ef)*.12-.05*ef+tw[0]*.3;S.eRo.t=X.eRo+(1-ef)*.12-.05*ef+tw[1]*.3;S.eb.t=X.eb-.12*max(0,ef-.6);
 const sitty=['sit','sitlow','groom','pet'].includes(X.pose);S.tY.t=X.tY||(sitty?1.0*(sin(now*.17)>-.3?1:.6):cat.yv*-.10);VV.tW+=(X.tW*(sitty?.55:.75)-VV.tW)*min(1,dt*5);tailP+=dt*X.tF*TAU*.5;
 if(X.happy)S.tE.t+=.3;
 for(const k in S)S[k].u(dt);
 updFeet(dt,X);solveCat()}
/* ============ 羽根の動き ============ */
function feather(dt){FE.idle+=dt;
 if(!FE.down){// だれもさわっていない時も、羽根はふわふわ。ときどき自分で動いて誘う
  if(FE.demo>0){FE.demo-=dt;const t=FE.demoT+=dt,q=FE.q;let x=q[0]+sin(t*1.7)*.62,z=q[1]+cos(t*1.15)*.30,y=FH+.10+.10*abs(sin(t*3.1));if(t>3.6)x=q[0]+.5*sin(3.6*1.7)+(t-3.6)*.12;if(t>4.2){x=q[0]+.20;z=q[1]+.05;y=.22+.05*sin(t*5)}FE.t=[x,y,z];if(FE.demo<=0)FE.rest=[clamp(FE.p[0],-2.2,2.2),.62,FE.p[2]]}
  else{const r=FE.rest||(FE.rest=[1.25,.62,.75]);if(FE.idle>1.4&&!cat.hold){r[1]+=(.80-r[1])*min(1,dt*.8);const dx=r[0]-cat.px,dz=r[2]-cat.pz,d=hypot(dx,dz)||1;if(d<1.65){const sx=cat.px>0?-1:1;r[0]=clamp(r[0]+(dx/d*.4+sx*.6)*dt*.45,-2.2,2.2);r[2]=clamp(r[2]+dz/d*dt*.2,-1,1.3)}const cx=camS.t[0];r[0]+=(clamp(r[0],cx-1.05,cx+1.05)-r[0])*min(1,dt*1.5);r[2]+=(min(r[2],.6)-r[2])*min(1,dt*1.5)}FE.t=[r[0]+.10*sin(now*.8),r[1]+.05*sin(now*1.5),r[2]+.05*sin(now*.6)];
   if(FE.idle>FE.next&&!cat.hold&&ST==='idle'){FE.demo=6.5;FE.demoT=0;FE.next=FE.idle+rnd(26,34);const s=cat.px>.2?-1:cat.px<-.2?1:rnd()<.5?1:-1;FE.q=[clamp(cat.px+s*1.15,-2,2),clamp(cat.pz+.55,.2,1)]}}}
 let tg=FE.t,k=FE.down?190:26,dmp=FE.down?25:8.5;
 if(cat.hold&&rig){const f=[sin(cat.yaw),0,cos(cat.yaw)];tg=cat.hold==='pin'?cat.pin:cat.hold==='mouth'?add(mp(rig.hm,[0,-.15,.25]),[0,-.17,0]):cat.hold==='local'?mp(rig.RR,cat.lh||[0,-.12,.36]):add(cat.pawW,[f[0]*.05,.03,f[2]*.05]);if(FE.down){const pu=sub(FE.t,tg),l=len(pu);if(l>.1)tg=add(tg,mul(pu,min(.07,l*.05)/l))}k=900;dmp=60}
 if(len(FE.bat)>.05){FE.v=add(FE.v,mul(FE.bat,min(1,dt*22)));FE.bat=mul(FE.bat,1-min(1,dt*22))}
 const a=sub(mul(sub(tg,FE.p),k),mul(FE.v,dmp));FE.v=add(FE.v,mul(a,dt));const sp=len(FE.v);if(sp>8)FE.v=mul(FE.v,8/sp);FE.p=add(FE.p,mul(FE.v,dt));if(FE.p[1]<.06)FE.p[1]=.06;
 FE.spd=cat.hold?0:lerp(FE.spd,len(FE.v),min(1,dt*18));FE.vs=mix3(FE.vs,FE.v,min(1,dt*6.5));
 // 棒の先はおくれてついてくる
 const rt=add(FE.p,[.42+.10*FE.p[0],.86,.18]);FE.rod=mix3(FE.rod,rt,min(1,dt*7));
 FE.bend=mix3(FE.bend,mul(FE.v,-.16),min(1,dt*9));
 if(FE.spd>1&&(FE.trail-=dt*FE.spd)<0){FE.trail=.22;spark(FE.p,1,1,null,.12,.055,.8,-.05);if(Math.random()<.35)AU.bell(.012+.004*FE.spd)}
 if(!cat.hold&&EYE_P.hid>.3&&Math.random()<dt*3)spark(add(FE.p,[0,.15,0]),1,1,[1,.85,.45],.3,.07,.9,.7)}
