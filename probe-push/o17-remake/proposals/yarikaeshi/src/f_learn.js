/* ============ 手口のおぼえ と やりかえし ============
 おぼえるのは「子どもの指が動かした」事実だけ。場所と向きで数え、秒数・更新間隔・無人の誘いには左右されない。
 n: 0=知らない 1=じっと見て まねしかける 2=先に動く（つかまえたら やりかえす）3=すっかり読む */
const OB=[{i:0,x:BOX.c[0],z:BOX.c[2],o:BOX},{i:1,x:POUF.c[0],z:POUF.c[2],o:POUF}];
const mkT=(k,i=0)=>({k,i,n:0,side:0,altS:9,alt:0,owe:0,need:2,at:-99,from:0,dur:1,rx:.95,rz:.6,hz:2,amp:.05,w:[0,0]});
const MEM={hide:[mkT('hide',0),mkT('hide',1)],dodge:mkT('dodge'),shut:mkT('shut')};
let mind=null,payAt=-99,payT=null,upAt=-99,cwin=0,loopN=0,chN=0; // mind=あとで見せる「おぼえた」の合図, cwin=子どもが遊んで ともした電球
const child=()=>FE.down||now-upAt<2;
const REC={pid:null,t0:0,hid:null,hunt:null,h:[],sh:{dir:0,m:0,rv:[],k:0,kc:0,on:false,c:0,amp:0,hz:2,q:0,last:-9}};
const PAY=['sign','mHide','mDodge','mShut','give'],paying=()=>PAY.includes(ST);
/* 1回分の記録。同じ側なら1段すすむ。ちがう側なら1段もどり、2回つづけば新しい側をおぼえ直す */
function observe(T,side,x={}){const was=T.n;let r;
 if(T.n===0||T.side===side){T.side=side;T.n=min(3,T.n+1);T.alt=0;T.owe++;r='hit'}
 else{r=T.n>=2?'twist':'new';T.alt=T.altS===side?T.alt+1:1;T.altS=side;
  if(T.n<2||T.alt>=2){T.side=side;T.n=T.n<2?1:2;T.alt=0;T.owe=T.n}else{T.n--;T.owe=max(0,T.owe-1)}}
 Object.assign(T,x);T.at=now;if(T.k==='hide')knT=0;
 if(r!=='twist'&&T.n===1)mind={k:'ponder',T,till:now+9};else if(was<2&&T.n===2)mind={k:'aha',T,till:now+12};
 LOG.push([+now.toFixed(2),'learn:'+T.k+T.i+' side'+side+' n'+T.n+' '+r]);return r}
const weaken=T=>{T.n=max(0,T.n-1);T.owe=max(0,T.owe-1);LOG.push([+now.toFixed(2),'learn:'+T.k+' n'+T.n+' stay'])};
const think=()=>{if(mind&&now<mind.till&&child()){const m=mind;mind=null;go(m.k,{T:m.T});return true}return false};
/* つかまえた時、やりかえす手口（いちばん最近のもの） */
function owed(){if(!child())return null;let b=null;for(const T of[...MEM.hide,MEM.dodge,MEM.shut])if(now-payAt>(T===payT?28:14)&&T.n>=2&&T.owe>=T.need&&now-T.at<40&&(!b||T.at>b.at))b=T;return b}
function recReset(){REC.hid=null;REC.h.length=0;const s=REC.sh;s.rv.length=0;s.k=s.kc=0;s.on=false;s.dir=0;if(REC.hunt)REC.hunt.off=1}
function learn(dt){
 if(!(FE.down&&fin&&pid!==null&&!petP)){if(REC.pid!==null){REC.pid=null;recReset()}return}
 if(REC.pid!==pid){REC.pid=pid;REC.t0=now;recReset();REC.sh.m=fin[0]/camS.H}
 const age=now-REC.t0,x=fin[0]/camS.H,fy=fin[1]/camS.H,pay=paying()||ST==='got';
 /* かくして出す：画面で見て 物のうらに .3秒より長くかくれ、どちら側から出たか */
 if(pay)REC.hid=null;else{const F=FE.t,b=blocked(camS.p,F);
  if(b){const i=b.c===BOX.c?0:1;if(!REC.hid||REC.hid.i!==i)REC.hid={i,t:0,from:(REC.lx??F[0])>OB[i].x?1:-1,a:[x,fy],w:0};const h=REC.hid,k=min(1,dt*3);h.t+=dt;h.w=0;h.a[0]+=(x-h.a[0])*k;h.a[1]+=(fy-h.a[1])*k}
  else if(REC.hid){const h=REC.hid,o=OB[h.i],dx=F[0]-o.x,mx=x-h.a[0],mv=hypot(mx,fy-h.a[1]);h.w+=dt; // カメラが動いて見えただけ（指は止まったまま）なら、出したことにしない
   if(h.t<=.3||h.w>1.2&&mv<.05)REC.hid=null;
   else if(mv>.05&&(mx*dx>0||abs(mx)<.03||mv>.2)){REC.hid=null;REC.hOut=now;const s=F[1]>.6&&abs(dx)<.6?0:dx<0?-1:1,T=MEM.hide[h.i],r=observe(T,s,{from:h.from,dur:h.t});
   if(ST==='ambush'&&sD.T===T)sD.out=s===sD.s?1:-1}}
  if(!b){if(!REC.lt||now-REC.lt>.06){REC.lx=REC.lx1;REC.lx1=F[0];REC.lt=now}}}
 /* 小さく往復：手ぶれより大きく戻った時だけ「折り返し」。はし・はば・はやさ を取る */
 {const s=REC.sh;if(!s.dir){if(abs(x-s.m)>.018){s.dir=x>s.m?1:-1;s.m=x}}
  else if((x-s.m)*s.dir>0)s.m=x;
  else if((s.m-x)*s.dir>.018){const e=s.m,R=s.rv;s.dir=-s.dir;s.m=x;R.push({t:now,x:e});if(R.length>5)R.shift();const a=R[R.length-1],b=R[R.length-2],c=R[R.length-3];
    const half=b?a.t-b.t:9,am=b?abs(a.x-b.x)/2:9;
    if(age>.3&&c&&half<.65&&b.t-c.t<.65&&am>.014&&am<.17&&abs((a.x+b.x)-(b.x+c.x))/2<.07){s.k++;s.c=(a.x+b.x)/2;s.amp=am;s.hz=clamp(1/(half+b.t-c.t),.7,4);s.last=now;s.half=half;
     const near=hypot(FE.t[0]-cat.px,FE.t[2]-cat.pz)<1.12;if(near&&!pay){s.kc++;if(s.kc===7||s.kc>7&&(s.kc-7)%13===0){const W=toWorld(s.c*camS.H,fin[1]-lift());observe(MEM.shut,0,{hz:s.hz,amp:s.amp,w:[W[0],W[2]]})}}}
    else s.k=0}
  s.on=s.k>=2&&now-s.last<max(.42,(s.half||.3)*1.9)&&abs(x-s.c)<s.amp+.06;if(!s.on&&now-s.last>.9){s.k=0;s.kc=0}
  s.q=s.on?clamp((x-s.c)/(s.amp||1),-1.2,1.2):0}
 /* にがす：かまえてから着地までに、指がさっと横へ動いた側 */
 REC.h.push([now,x]);while(REC.h.length&&now-REC.h[0][0]>.45)REC.h.shift();
 const H=REC.hunt;if(H&&!H.off){
  if(!H.fled&&!H.end&&age>.3){const dx=x-REC.h[0][1];if(abs(dx)>.17&&abs(x-H.x0)>.15){H.fled=dx<0?-1:1;H.at=now}}
  if(H.fled&&!H.done&&(REC.hid||now-(REC.hOut??-9)<1.8)){H.done=1;H.fled=0} // かくす動きは「にがす」に数えない
  if(H.fled&&!H.done&&now-H.at>.12){H.done=1;H.r=observe(MEM.dodge,H.fled,{rx:clamp(abs(FE.t[0]-H.c[0]),.55,1.25),rz:clamp(FE.t[2]-H.c[1],-.3,.9)})}
  if(!['crouch','reaim','pounce'].includes(ST)){H.end=1;if(H.done||!H.fled)REC.hunt=null}}}
const newHunt=()=>{REC.hunt=fin?{x0:fin[0]/camS.H,c:[cat.px,cat.pz],fled:0,done:0}:null};
/* 次に逃がすと思う所 */
function guess(){const T=MEM.dodge;if(T.n<2||!FE.down)return null;const s=T.side,bx=FE.p[0]-cat.px;const E=[clamp(bx*s>.25?FE.p[0]+s*.8:cat.px+s*T.rx,-2.5,2.5),FH,clamp(cat.pz+T.rz,-.9,1.35)];return abs(E[0]-FE.p[0])<.45?null:E}
const exitG=T=>{const o=OB[T.i],s=T.side;return s?[o.x+s*.95,.20,.62]:[o.x,1.05,o.z+.2]}; // 目線用：顔がこちらから見えるように、出口の少し手前
const exitP=T=>{const o=OB[T.i],s=T.side;return s?[o.x+s*.74,.22,.08]:[o.x,.95,o.z+.1]};
/* いま羽根のそばにある物で、もう手口を知っているもの → 出口をちらっと見る */
function known(){if(FE.down)for(const T of MEM.hide)if(T.n>=2){const o=OB[T.i];if(cat.pz>o.z&&hypot(FE.p[0]-o.x,FE.p[2]-o.z)<1.2)return T}return null}
let knT=0; // 知っている物のそばに羽根がある間は、すぐ手を出さず「かくすんでしょ？」と待つ（4秒まで）
const camA=()=>angd(atan2(camS.p[0]-cat.px,camS.p[2]-cat.pz)-cat.yaw),toCam=(r=6)=>turnTo(cat.yaw+camA(),r),CAMP=()=>[camS.p[0],camS.p[1]-.15,camS.p[2]];
function runTo(x,z,sp=2.6,r=8){const D=hypot(x-cat.px,z-cat.pz),h=steer(x,z),er=abs(angd(h-cat.yaw));X.pose='run';X.speed=D<.06?0:clamp(D*4,.5,sp)*(er>1.2?.25:er>.5?.65:1);turnTo(h,r);return D}
/* 指と羽根・子猫の近さ（画面の高さを1とする） */
let tap=null,finMv=-9;const finOn=()=>FE.down&&fin?fin:tap?[tap.x,tap.y]:null;
function touchD(){const f=finOn();if(!f)return 9;const a=project(FE.p);return hypot(f[0]-a[0],f[1]-a[1])/camS.H}
function touchCat(){const f=finOn();if(!f)return 9;const a=project(cat.headW);return hypot(f[0]-a[0],f[1]-a[1])/camS.H}
/* つかまえた？ 置きっぱなしの指には反応しない。先回りして待っていた指なら「ひっかかった」 */
function grabbed(R=.125){const f=finOn();if(!f||finMv<sD.t0)return 0;const d=min(touchD(),touchCat()+.01);if(d>R)return 0;return now-finMv>.22?2:1}
const teaseIn=d=>{d.t0=d.t0??now;d.ph=0;d.pt=0;d.n=0;cat.hold='mouth';cat.sit=false};
const nextPh=p=>{sD.ph=p;sD.pt=0};
const swing=(a,f,y=0)=>{cat.sg=[a*sin(now*f*TAU),y,0]};
const d_y=()=>sD.y,catchable=()=>ST==='mHide'?sD.ph===3:ST==='mDodge'?sD.ph!==0&&!cat.air:ST==='mShut'&&sD.ph===1;
function gotcha(f){go('got',{f:f===2})}
Object.assign(STATES,{
/* ---- 1回目のあと：いま見た動きを、首と前足で そっと まねる ---- */
ponder:{in(d){AU.mew('q')},u(){const T=sD.T,s=T.side||1,t=sT;X.pose='sit';cat.sit=true;X.earF=1.1;X.tW=.4;X.tF=2.4;X.pup=.46;X.up=1.08;if(abs(camA())>.55)toCam(5);
  if(T.k==='shut'){const q=sin(t*T.hz*.8*TAU);X.gaze=CAMP();X.hy=.42*q;X.ti=-.20*q;X.bend=.25*q;X.free=[];X.freeK=22;const i=q>0?0:1;X.free[i]=[(i?-1:1)*(.10+.10*abs(q)),.16+.12*abs(q),.40]}
  else{const u=t<.25?0:((t-.25)/.78)%1,k=t<.25?-.3:lerp(-1,1,sst(.15,.6,u)),L=l2w(0,1);X.gaze=[L[0]+s*k*1.3,.45,L[1]+.9];X.quickHead=1;X.ti=-s*.16*k;X.free=[];X.freeK=20;const i=s*cos(cat.yaw)>0?0:1;X.free[i]=[(i?-1:1)*(.10+.14*sst(-.4,1,k)),.13+.14*sin(PI*sst(-.6,1,k)),.42]}
  if(t>1.75||FE.spd>2.6&&t>.8)go('watch')}},
/* ---- おぼえた！：こちらを見て ぴょこっ、しっぽを立てて おしりをふる ---- */
aha:{in(){},u(){const t=sT;X.pose='alert';cat.sit=false;toCam(7);X.gaze=CAMP();X.quickHead=1;X.earF=1.3;X.tE=.25;X.tW=.5;X.tF=4;X.pup=.5;X.up=t>.45?.82:1.2;X.cur=t>.45?.7:-1;X.lift=.10*sin(PI*clamp((t-.28)/.24,0,1));X.ti=t>.5?.22*sin((t-.5)*7):0;if(t>.5)X.wig=.9;X.wigR=4.6;
  if(!sD.s&&t>.28){sD.s=1;AU.mew('trill');[1047,1568].forEach((f,i)=>AU.tone(f,i*.09,.5,.05,'triangle'));spark(add(cat.headW,[0,.40,0]),12,1,[1,.86,.35],.75,.11,.8,.5)}
  if(t>1.25){urge=max(urge,.8);if(sD.T.k==='shut'&&REC.sh.on&&dF()<1.15)return go('trap');go(EYE_P.see&&dF()<1.7?'crouch':'watch')}}},
/* ---- 出口で まちぶせ ---- */
ambush:{in(d){const T=d.T,o=OB[T.i],s=T.side;d.s=s;d.lv=T.n;cat.sit=false;d.E=exitP(T);d.P=s?[o.x-s*.10,.36]:[o.x+(o.x<0?.55:-.55),.72];AU.mew(T.n>=3?'trill':'q')},u(dt){const t=sT,P=sD.P,D=hypot(P[0]-cat.px,P[1]-cat.pz);X.earF=1.1;X.pup=.50;X.gaze=exitG(sD.T);X.quickHead=1;X.tF=5;
  if(!sD.ok){if(t<.14){X.pose='crouch';X.quick=1;turnTo(steer(P[0],P[1]),8)}else{runTo(P[0],P[1],sD.lv>=3?3.0:2.5,10);X.pose=sD.lv>=3?'run':'stalk'}if(D<.17||t>2.4)sD.ok=t}
  else{const w=t-sD.ok,h=sD.s?sD.s*1.02:atan2(sD.E[0]-cat.px,sD.E[2]-cat.pz);X.quick=w<.5;if(w>.30&&w<.85){X.gaze=CAMP();X.ti=sD.s*.12}turnTo(h,8);X.speed=0;X.pose=sD.s?(w<.15?'crouch':'ready'):'alert';X.wig=w>.2?.9:0;X.wigR=5.4;X.tW=.4;X.nx=.04;X.pit=-.03;
    // 待ちくたびれると、角からそーっと のぞく
    if(w>2.6){const k=sst(2.6,3.0,w);X.pose='stalk';X.wig=0;X.nx=.09*k;X.ti=.32*sin((w-2.6)*2.6);X.nek=.25*k}
    if(w>4.2)return go('lost',{skip:1})}
  if(sD.out)sD.ow=(sD.ow||0)+dt;if(sD.out===1){X.gaze=FE.p;if(sD.ow>.14)return D<.8||sD.ok?go('pounce',{read:1}):go('chase')}
  if(sD.out===-1)return go('fooled',{hop:1,E:sD.E});
  if(!REC.hid&&t>.25&&!sD.out)return go(EYE_P.see?'watch':'lost',{skip:1})}},
/* ---- 小さい往復：もう追わない。はしで前足をあげて待ち、来たところを ぺたん ---- */
trap:{in(d){d.lv=MEM.shut.n;d.s=cat.px>.15?-1:1;d.sit=cat.sit;cat.sit=true;const s=REC.sh;d.c=s.c;d.amp=max(s.amp,.03);d.y=fin?fin[1]:0;AU.mew('q')},u(dt){const t=sT,s=REC.sh;const E=toWorld((sD.c+sD.s*sD.amp*1.05)*camS.H,sD.y-lift());sD.E=E;
  const c=cos(cat.yaw),q=sin(cat.yaw),dx=E[0]-cat.px,dz=E[2]-cat.pz,lx=dx*c-dz*q,lz=dx*q+dz*c,i=sD.i??(sD.i=lx>0?0:1),g=i?-1:1;
  X.pose='sit';X.gaze=[E[0],.42,E[2]+.25];X.quickHead=1;X.earF=1.2;X.pup=.50;X.up=1.2;X.tW=.15;X.br=.3;X.bend=-g*.34*sst(.1,.5,t);X.ti=-g*.16;const a=angd(atan2(dx,dz)-cat.yaw);if(abs(a)>.5)turnTo(cat.yaw+a*.6,3);if(hypot(dx,dz)<.66)X.speed=-.35;
  X.free=[];X.freeK=sD.hit?38:20;const up=[g*.43,.66+(.03+.05*sst(1.2,2.4,t))*sin(t*9),.47],dn=[clamp(lx,-.34,.34),.06,clamp(lz,.34,.80)];
  // こちらを ちらっ「みててね」
  if(t>.75&&t<1.35&&!sD.hit){X.gaze=CAMP();X.ti=-g*.24}else if(t>1.35&&!sD.hit){X.wig=.6;X.wigR=5}
  if(!sD.hit){X.free[i]=up;const gone=!s.on||!FE.down;sD.gone=gone?(sD.gone||0)+dt:0;
   const at=(FE.p[0]-E[0])*sD.s>-.07&&hypot(FE.p[0]-E[0],FE.p[2]-E[2])<.22;
   if(t>(sD.lv>2?3.1:2.4)&&at&&!gone||sD.gone>.16&&t>.5){sD.hit=t;sD.near=at&&!gone}else if(sD.gone>.3)return go('watch')}
  else{const w=t-sD.hit;X.free[i]=mix3(up,dn,sst(0,.10,w));X.hp=-.1;X.pit=-.10;
   if(!sD.b&&w>.13){sD.b=1;AU.pof(.13);const d=len(sub(FE.p,add(E,[0,.05,0])));spark([E[0],.06,E[2]],6,0,[.95,.86,.78],.6,.13,.45,.12);
     if(sD.near||d<.14){cat.hold='paw';caught++;AU.win(caught);spark(FE.p,16,1,null,1.2,.1,.8)}else weaken(MEM.shut)}
   if(cat.hold&&w>.30)return go('play');if(sD.b&&!cat.hold&&w>.22)return go('fooled',{E,i})}}},
/* ---- うらをかかれた：からの床を見て「あれれ？」→ こちらを見て てれる → 羽根を二度見 ---- */
fooled:{in(d){d.x=cat.px;d.z=cat.pz;cat.hold=null;d.o=d.hop?.42:0;AU.mew('q');if(d.hop){cat.air={};cat.sit=false}urge=.5},u(dt){let t=sT;X.quickHead=1;X.pup=.50;X.earF=1;
  if(sD.o){if(t<sD.o){const u=t/sD.o;cat.py=1.5*u*(1-u);X.pose='alert';X.arc=.28;X.puf=1;X.up=1.25;X.lo=1.2;X.eLo=X.eRo=.5;X.gaze=FE.p;turnTo(cat.yaw+aF(),9);X.free=[0,1,2,3].map(i=>[(i&1?-1:1)*.17,.05,i<2?.40:-.30]);X.freeK=22;cat.spd=0;return}
   if(cat.air){cat.air=null;cat.py=0;plantLand();AU.pof(.14);spark([cat.px,.06,cat.pz+.2],7,0,[.95,.86,.78],.7,.16,.5,.12)}t-=sD.o;
   if(t<.55){X.pose='brace';X.puf=1-t;X.gaze=FE.p;X.up=1.25;X.lo=1.15;X.tE=.4;if(abs(aF())>.3)turnTo(cat.yaw+aF(),9);return}t+=.2}else t+=.15;
  if(t<.9){X.pose=t<.2?'land':'crouch';const i=sD.i??0;X.gaze=sD.E?[sD.E[0],.04,sD.E[2]]:ptIn(0,.04,.46);X.up=1.15;X.eLt=.4;X.eRt=.4;if(t>.2){X.free=[];X.freeK=20;X.free[i]=[(i?-1:1)*.16,.13+.09*sin((t-.2)*12),.44]}}
  else if(t<1.75){X.pose='sit';cat.sit=true;toCam(7);X.gaze=CAMP();X.ti=.36*sst(.9,1.1,t);X.eLo=.45;X.eRo=.2;X.up=t>1.15&&t<1.27?.05:t>1.4?.5:1.15;X.cur=t>1.4?1:-1;X.tW=.5}
  else{X.pose='alert';cat.sit=false;X.gaze=FE.p;X.up=1.2;X.lift=.06*sin(PI*clamp((t-1.8)/.2,0,1));if(abs(aF())>.4)turnTo(cat.yaw+aF(),7);if(t>2.2){urge=.6;go(EYE_P.see||cat.pz>-.5&&FE.down?'watch':'lost',{skip:1})}}}},
/* ==== やりかえし ==== */
/* 合図：羽根をくわえて こちらを見る。あとずさりして、しっぽを立てて おしりをふりふり */
sign:{in(d){teaseIn(d);payAt=now;payT=d.T;d.T.owe=0;d.T.need=4;AU.mew('trill')},u(dt){const t=sT;cat.hold='mouth';cat.sit=false;toCam(8);X.pose=t<.3?'alert':'bow';X.nek=t<.3?0:.45;X.gaze=CAMP();X.quickHead=1;X.earF=1.2;X.tE=.25;X.tW=.75;X.tF=5;X.up=t>.35?.80:1.2;X.cur=t>.35?.7:-1;X.pup=.5;X.wig=t>.35?1.1:0;X.wigR=4.8;X.ti=t>.4?.2*sin((t-.4)*8):0;swing(.05,2);if(t<.45&&cat.pz>-.35)X.speed=-.9;
  if(!sD.s&&t>.35){sD.s=1;[1319,1047,1568].forEach((f,i)=>AU.tone(f,i*.08,.35,.045,'triangle'));spark(add(cat.headW,[0,.40,0]),10,1,[1,.7,.85],.7,.10,.8,.5)}
  if(t>1.15)go({hide:'mHide',dodge:'mDodge',shut:'mShut'}[sD.T.k],{T:sD.T,t0:sD.t0})}},
/* かくす → いつもの側から ひょこっ */
mHide:{in(d){teaseIn(d);const T=d.T,o=d.o=OB[T.i],s=d.s=T.side,f=d.f=T.from||1;d.hide=clamp(T.dur*.6,.65,1.2);
   d.way=[];if(cat.pz>-.9){if((cat.px-o.x)*f<.5)d.way.push([o.x+f*1.0,.45]);d.way.push([o.x+f*.98,-.75])}d.way.push([o.x+f*.25,-1.52]);d.Q=s?[[o.x+s*.90,-1.12],[o.x+s*.93,-.36]]:null},
 u(dt){const t=sD.pt+=dt,o=sD.o,s=sD.s;cat.hold='mouth';X.earF=1;X.tW=.4;X.tF=4;X.gaze=null;X.hp=.1;let g=0;
  if(sD.ph===0){const w=sD.way[0],D=runTo(w[0],w[1],3.2,10);X.tE=.3;if(D<(sD.way.length>1?.34:.2)||t>1.6){sD.way.shift();sD.pt=0;if(!sD.way.length){nextPh(1);AU.rustle()}}}
  else if(sD.ph===1){ // かくれている：耳だけ見えて ぴくぴく
   X.speed=0;X.pose=t<.2?'crouch':'loaf';X.nek=-.25;X.hp=-.1;if(s)turnTo(s*PI/2,6);else turnTo(0,6);X.eLt=.5*sin(t*13);X.eRt=-.5*sin(t*13);if(t>.3&&!sD.r){sD.r=1;AU.rustle();spark([cat.px,.85,cat.pz],3,1,[1,.85,.45],.3,.07,.9,.6)}
   g=grabbed(.10);if(t>sD.hide)nextPh(s?2:3)}
  else if(sD.ph===2){const Q=sD.Q,k=sD.qi||0,w=Q[k],D=hypot(w[0]-cat.px,w[1]-cat.pz);X.pose='stalk';X.speed=clamp(D*5,.5,2.0);turnTo(atan2(w[0]-cat.px,w[1]-cat.pz),9);if(D<.2||t>.9){sD.qi=k+1;sD.pt=0;if(k){sD.qi=1;nextPh(3)}}}
  else if(sD.ph===3){ // ひょこっ！ くわえた羽根を ふって さそう
   if(t<.06&&!sD.m){sD.m=1;AU.mew('trill');AU.bell(.05)}X.speed=0;X.gaze=CAMP();X.quickHead=1;X.tE=.3;X.tW=.8;X.up=t>.35?.85:1.25;X.cur=.7;X.ti=.24*sin(t*6);
   if(s){toCam(8);X.pose='alert';X.nx=.05;X.bend=-s*.2;swing(.15,1.7)}else{X.pose='alert';toCam(8);X.lift=.17*sst(0,.18,t);swing(.17,1.7,.30)}X.wig=.6;
   g=grabbed(.14);const f=touchD();if(!g&&!sD.n&&t>.4&&f<.24&&now-finMv<.15){nextPh(4)} // 近づくと さっと ひっこむ（1回だけ）
   if(t>(sD.n?1.9:1.7)){if(sD.n)return go('give',sD);nextPh(4)}}
  else{ // ひっこむ → もう一度
   sD.m=0;X.gaze=CAMP();X.quickHead=1;if(s){toCam(8);X.pose='crouch';X.speed=t<.42?-1.5:0}else{X.pose='loaf';X.nek=-.25}g=grabbed(.10);if(t>.85){sD.n++;nextPh(s?2:3)}}
  if(g)gotcha(g)}},
/* 近づく指から いつもの側へ ひらり */
mDodge:{in(d){teaseIn(d);const s=d.s=d.T.side,fx=FE.down?FE.t[0]:cat.px;d.x=clamp(cat.px,s<0?.15:-1.7,s<0?1.7:-.15);if(abs(d.x-fx)<.5&&(d.x-fx)*s<0)d.x=clamp(fx+s*.2,-1.7,1.7);d.z=clamp(cat.pz,-.1,.45);d.hop=0},
 u(dt){const t=sD.pt+=dt,s=sD.s;cat.hold='mouth';X.earF=1.1;X.tE=.25;X.tW=.7;X.tF=4;X.gaze=null;let g=0;
  if(sD.ph===0){const D=runTo(sD.x,sD.z,2.6,9);if(D<.15||t>1.1){nextPh(1)}}
  else if(sD.ph===1){ // 「とってみて」：羽根をさし出して ゆらす。目は指と こちらを見る
   toCam(8);X.speed=0;X.pose=t<.2?'alert':'stand';X.quickHead=1;X.gaze=FE.down&&t%1.1>.6?[FE.t[0],.75,FE.t[2]+1.2]:CAMP();X.nx=.05;X.ti=.2*sin(t*5);X.up=.95;X.cur=.6;X.wig=.8;X.wigR=4.6;swing(.10,1.5);
   const f=touchD();if(sD.n===0){if(t>.3&&(tap&&f<.2||f<.25&&now-finMv<.15)||t>1.5)nextPh(2)}
   else{g=t>.12?grabbed(.15):0;if(!g&&t>1.5){if(sD.n<2)nextPh(2);else nextPh(4)}}}
  else if(sD.ph===2){ // ひょいっ
   const T=.40,L=sD.n?.16:.09;X.gaze=CAMP();X.quickHead=1;if(t<L){X.pose='crouch';X.quick=1;X.speed=0;return}
   if(!sD.a){sD.a=1;cat.air={};sD.x0=cat.px;sD.z0=cat.pz;sD.x1=clamp(cat.px+s*(sD.n?.80:1.05),-2.15,2.15);AU.swish();spark(FE.p,6,1,null,.7,.08,.6)}
   const u=min(1,(t-L)/T);cat.px=lerp(sD.x0,sD.x1,u);cat.py=1.15*u*(1-u);cat.spd=0;X.pose='run';X.spK=2;X.arc=-.05;X.roll=-s*.20*sin(PI*u)*cos(cat.yaw);X.free=[0,1,2,3].map(i=>[(i&1?-1:1)*.14-s*.12*cos(cat.yaw)*(1-2*u),.10,i<2?.38:-.34]);X.freeK=20;swing(.0,1);cat.sg=[-s*.22*(1-u),.08,0];
   if(u>=1){sD.a=0;cat.air=null;cat.py=0;plantLand();AU.pof(.12);spark([cat.px,.06,cat.pz+.25],6,0,[.95,.86,.78],.6,.14,.45,.12);sD.n++;X.free=null;nextPh(1);const w=finOn();if(w&&finMv>sD.t0&&min(touchD(),touchCat())<.17)g=2;else if(sD.n===1)AU.mew('trill')}}
  else{ // 2回よけたら、はしゃぎすぎて ころん。羽根は おなかの上
   const k=t*9;cat.hold=t>.15?'local':'mouth';cat.lh=[.0,-.12,.40];X.pose='back';const y=sD.y??(sD.y=s*PI/2);turnTo(y,11);X.roll=t<.12?0:(y<0?1:-1)*2.45;X.happy=1;X.freeK=16;X.free=[[.09,-.02+.05*sin(k),.36],[-.09,-.02+.05*sin(k+2),.36],[.10,.06+.04*sin(k+1),.08],[-.10,.06-.04*sin(k+1),.08]];X.up=.7;X.cur=1;X.ti=.15*sin(t*3);X.gaze=CAMP();g=t>.25?grabbed(.17):0;if(t>2.0)return go('give',sD)}
  if(g)gotcha(g)}},
/* 目の前で 同じはやさ・同じはばで 羽根をふる */
mShut:{in(d){teaseIn(d);const T=d.T,fx=FE.down?FE.t[0]:9;let x=T.w[0],z=clamp(T.w[1]-.55,-.15,.45);if(abs(x-fx)<1){const a=clamp(fx-1.15,-1.7,1.7),b=clamp(fx+1.15,-1.7,1.7);x=abs(a-fx)<.9?b:abs(b-fx)<.9?a:abs(a-cat.px)<abs(b-cat.px)?a:b;z=clamp(z,-.1,.35)}d.x=x;d.z=z;d.a=clamp(T.amp*3.4,.15,.28)},
 u(dt){const t=sD.pt+=dt;cat.hold='mouth';X.earF=1.1;X.tW=.6;X.tF=4;X.tE=.2;let g=0;
  if(sD.ph===0){X.gaze=null;const D=runTo(sD.x,sD.z,2.8,9);if(D<.15||t>1.2)nextPh(1)}
  else{const c=t%2.1,on=sst(0,.15,c)*sst(1.65,1.5,c),q=sin(t*min(2.5,sD.T.hz)*TAU)*on;toCam(8);X.speed=0;X.pose='sit';cat.sit=true;X.quickHead=1;S.hy.w=24;X.gaze=CAMP();X.hy=.62*q;X.bend=.45*q;X.ti=on>.5?-.12*q:.26*sst(1.65,1.8,c);cat.sg=[sD.a*q,.02*abs(q),.05];X.up=on>.5?.95:(c>1.8&&c<1.92?.05:1.15);X.cur=.7;X.wig=.4;
   const f=touchD();if(sD.lean>0){sD.lean-=dt;X.hp=.45;X.pit=.12;cat.sg=[0,.22,0]}else if(!sD.ln&&t>.3&&f<.24&&f>.13&&now-finMv<.12){sD.ln=1;sD.lean=.32;AU.mew('trill')} // すこしだけ のけぞって じらす
   g=t>.2?grabbed(.14):0;if(c>1.65&&!sD.b){sD.b=1;AU.bell(.05)}if(c<.1)sD.b=0;
   if(t>4.15)return go('give',sD)}
  if(g)gotcha(g)}},
/* だれも とりに来なければ、自分から持ってきて「はい」 */
give:{in(d){d.ph=0;d.pt=0;cat.hold='mouth';cat.sit=false;const f=FE.down?FE.t:[clamp(camS.t[0],-1,1),0,.95];d.x=clamp(f[0],-1.9,1.9);d.z=clamp(f[2]-.62,-.1,.75);if(abs(d.x)>1.25&&d.z<.45)d.z=.45},
 u(dt){const t=sD.pt+=dt;cat.hold='mouth';X.earF=.8;X.tW=.6;X.tE=.2;X.hp=.05;
  if(sD.ph===0){const D=runTo(sD.x,sD.z,2.4,8);X.gait='trot';if(D<.2||t>1.5)nextPh(1)}
  else{toCam(8);X.speed=0;X.pose=t<.55?'crouch':'sit';X.gaze=t<.5?ptIn(0,.05,.6):CAMP();X.nek=t<.5?-.15:0;if(t>.5){cat.hold=null;FE.stCd=2;if(!sD.s){sD.s=1;FE.v=[0,.8,.3];if(!FE.down)FE.rest=[FE.p[0],.3,FE.p[2]];AU.bell(.05)}X.happy=1;X.ti=.2;if(t>1.0){urge=.3;go('joy')}return}}
  const g=grabbed(.15);if(g)gotcha(1)}},
/* つかまった〜！：羽根は子どもの手へ。うれしくて ころころ */
got:{in(d){cat.hold=null;cat.sg=null;if(cat.air){cat.py=0;cat.air=null;plantLand()}FE.stCd=3;FE.v=[0,1.6,.6];if(!FE.down)FE.rest=[clamp(FE.p[0],-2,2),.5,clamp(FE.p[2]+.2,-.5,.9)];cwin++;AU.win(cwin);AU.mew('happy');spark(FE.p,22,1,null,1.4,.11,.9);heart(add(cat.headW,[0,.3,0]),3);cat.sit=false;d.y=sin(cat.yaw+camA()*0)<0?-PI/2:PI/2;if(abs(sin(cat.yaw))<.35)d.y=cat.px<camS.t[0]?PI/2:-PI/2;for(const o of OB)if(hypot(cat.px-o.x,cat.pz-o.z)<1.5){d.y=o.x<0?PI/2:-PI/2;d.z=.45} // 箱の手前へ出て、頭を画面の中央がわへ
  d.s=d.y<0?1:-1;d.o=d.f?.36:0;d.h=.5;if(d.o)cat.air={};LOG.push([+now.toFixed(2),'got'+(d.f?' fooled':'')])},
 u(dt){let t=sT;X.happy=1;X.quickHead=1;AU.purr=.9;
  if(sD.o){if(t<sD.o){const u=t/sD.o;cat.py=1.3*u*(1-u);X.pose='alert';X.arc=.28;X.puf=1;X.up=1.25;X.lo=1.2;X.gaze=FE.p;X.free=[0,1,2,3].map(i=>[(i&1?-1:1)*.18,.05,i<2?.40:-.30]);X.freeK=22;return}if(cat.air){cat.air=null;cat.py=0;plantLand();AU.pof(.14)}t-=sD.o}
  if(t<1.75){X.quick=t<.35;turnTo(d_y(),11);if(sD.z!=null)cat.pz+=(max(cat.pz,sD.z)-cat.pz)*min(1,dt*6)}
  if(t<.26){X.pose='land';X.spK=2;X.gaze=FE.p;X.up=1.15}
  else if(t<1.75){const k=t*13;X.pose='back';X.roll=sD.s*(1.75+.45*sin((t-.2)*5));X.free=[[.10,-.03+.06*sin(k),.36],[-.10,-.03+.06*sin(k+2),.36],[.11,.03+.05*sin(k+1),.10],[-.11,.03-.05*sin(k+1),.10]];X.freeK=18;X.gaze=CAMP();X.up=.0;X.lo=.6;X.cur=1;X.mou=.35+.15*sin(t*14);X.ti=.2*sin(t*6);X.tW=.9;X.tF=5}
  else{X.pose='land';X.gaze=CAMP()}
  if((sD.h-=dt)<0){sD.h=.4;heart(add(cat.headW,[0,.28,0]),1)}
  if(t>2.05){urge=.3;go('joy')}}},
/* 物のうらで つかまえたら、くわえて前へ見せに来る */
bring:{in(d){cat.hold='mouth';cat.sit=false;const o=OB[cat.px<0?0:1],e=(cat.px-o.x)>0===(o.x<0)?(o.x<0?1:-1):(o.x<0?1:-1);d.way=[[o.x+e*1.0,-.7],[o.x+e*1.05,.35]]},u(dt){cat.hold='mouth';sD.pt=(sD.pt||0)+dt;X.earF=.8;X.tE=.3;X.tW=.6;X.hp=.05;const w=sD.way[0];
  if(w){if(runTo(w[0],w[1],2.4,8)<.25||sD.pt>1.6){sD.way.shift();sD.pt=0}}
  else{toCam(7);X.pose='sit';cat.sit=true;X.gaze=CAMP();X.happy=1;const b=sst(.3,.5,sD.pt);X.up=1-b;X.lo=1-b*.4;X.cur=1;X.ti=.2*sin(sD.pt*4);if(sD.pt>1.2){cat.hold=null;FE.stCd=2;FE.v=[0,1.2,.3];go('joy')}}}},
});
/* 状態と関係なく効くこと：かくした瞬間、もう知っている手口なら 出口へ先回り */
function react(){if(cat.hold||petP||cat.air)return;
 if(REC.hid&&REC.hid.t>.10){const T=MEM.hide[REC.hid.i];if(T.n>=2&&!REC.hid.amb&&['watch','stalk','crouch','bat','chase','lost','notice','found','reaim','ponder','aha','skid','trap','missed'].includes(ST)){REC.hid.amb=1;go('ambush',{T})}}
 else if(REC.sh.on&&MEM.shut.n>=2&&(ST==='watch'&&sT>.25&&!mind||ST==='bat'&&sT>.3)&&dF()<1.15&&abs(aF())<1.1)go('trap')}
