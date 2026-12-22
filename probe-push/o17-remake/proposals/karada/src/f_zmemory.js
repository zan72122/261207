/* ============ 手口の記憶：場所 × 向き ============
 覚えるのは「どの物の、どちら側から出たか」「構えたら、どちらへ逃げたか」「小さく往復しているか」だけ。
 深さは 0〜3（ちらっと見る → 体を寄せる → 先に行って待つ）。同じ手で1つ深く、ちがう手で1つ浅く。
 指の座標（FE.t）だけから数え、無人の誘い・なで・切れた指では覚えない。昼寝をまたいでも消えない。 */
const OBJ=[{c:BOX.c,top:.70,w:.52},{c:POUF.c,top:.635,w:.60}];
const MEM={hide:[{'-1':0,'0':0,'1':0},{'-1':0,'0':0,'1':0}],dodge:{L:0,R:0,N:0,F:0},dv:{L:[-1.6,0],R:[1.6,0],N:[0,1],F:[0,-1]},shut:0};
const memo=s=>LOG.push([+now.toFixed(2),'mem:'+s]);
const HID={o:null,t:0,out:0,s:0,ev:null,used:false};           // 物の裏（子どもの目線で）
let EP={on:false,p0:null,esc:0,pd:0,pen:0};                    // 1回の「構え」
const SH={e:null,u:null,n:0,tl:-9,E:[null,null],on:false,d:0,run:0,acc:0,iv:.2,cd:0}; // 小さな往復
let finCut=0,finStill=9; // 指が切れた印／指が止まってからの秒数（カメラの動きで羽根がずれる分を、指の動きと間違えない）
const best=o=>{let k=null;for(const q in o)if(o[q]>0&&(k===null||o[q]>o[k]))k=q;return k===null?null:{k,n:o[k]}};
const bump=(o,k,soft)=>{for(const q in o)if(q!==String(k)&&o[q]>0&&!soft)o[q]--;o[k]=min(3,o[k]+1)};
const objOf=b=>b?(b.c===BOX.c?OBJ[0]:OBJ[1]):null,nearO=()=>abs(cat.px-BOX.c[0])<abs(cat.px-POUF.c[0])?OBJ[0]:OBJ[1];
const habHide=o=>{const b=o&&best(MEM.hide[OBJ.indexOf(o)]);return b?{s:+b.k,n:b.n}:null};
/* 出口の点と、待ち伏せの場所。横向きに構えるので、顔も おしりも 見える */
const exitPt=(o,s)=>s?[o.c[0]+s*.84,.17,o.c[2]+.55]:[o.c[0],.95,o.c[2]-.1];
const ambPt=(o,s)=>s?[o.c[0]-s*.16,o.c[2]+1.05]:[o.c[0]-Math.sign(o.c[0])*1.02,o.c[2]+.35];
/* 構えの時：逃げ先の予想 */
function readDodge(){const b=best(MEM.dodge);if(!b)return null;const v=MEM.dv[b.k],p=FE.t,q=[p[0]+v[0],.17,p[2]+v[1]];
 if(hypot(q[0]-cat.px,q[2]-cat.pz)<.85){const s=b.k==='L'?-1:b.k==='R'?1:0;if(s){q[0]=cat.px+s*.85;q[2]=max(q[2],cat.pz+.25)}} // 自分の足もとなら、その先へ
 q[0]=clamp(q[0],-2.6,2.6);q[2]=clamp(q[2],-1.0,1.5);const far=hypot(q[0]-p[0],q[2]-p[2]),d=hypot(q[0]-cat.px,q[2]-cat.pz);
 if(far<.75||d<.45||d>2.3)return null;return{k:b.k,n:b.n,pt:q}}
/* 逃げた向きが、読みどおりだったか（逃げ終わるまで .11秒だけ待って見る） */
const escOK=pt=>{const a=[FE.t[0]-EP.p0[0],FE.t[2]-EP.p0[2]],b=[pt[0]-EP.p0[0],pt[2]-EP.p0[2]];return(a[0]*b[0]+a[1]*b[1])/(hypot(...a)*hypot(...b)||1)>.72};
const angTo=p=>angd(atan2(p[0]-cat.px,p[2]-cat.pz)-cat.yaw);
function learn(dt){const on=FE.down&&!petP;
 if(finCut){finCut=0;HID.o=null;EP.on=false;EP.pd=0;SH.e=null;SH.n=0;SH.on=false} // 事故で切れた分は、なかったことに
 /* 隠して出す */
 if(HID.ev&&now-HID.ev.t>.4)HID.ev=null;
 let h=null;if(on&&!cat.hold&&FE.p[2]<-.5){h=objOf(blocked([Math.sign(FE.p[0])*.8,1.75,5],FE.p))}
 if(h){if(HID.o!==h){HID.o=h;HID.t=0;HID.used=false}HID.t+=dt;HID.out=0}
 else if(HID.o){if(!on||cat.hold)HID.o=null;else{const o=HID.o;if(!HID.out){const dx=FE.p[0]-o.c[0];HID.s=FE.p[1]>.42&&abs(dx)<o.w*.95?0:dx<0?-1:1}HID.out+=dt;
   if(HID.out>.04){if(HID.t>.35){const m=MEM.hide[OBJ.indexOf(o)];bump(m,HID.s);HID.ev={o,s:HID.s,t:now};memo('hide'+(o===OBJ[0]?'箱':'丸')+HID.s+'='+m[HID.s])}HID.o=null}}}
 /* 構えたら逃がす：1回の構えにつき、最初の1回だけ */
 const aim=ST==='crouch'||ST==='reaim'||ST==='pounce';
 if(aim&&on){if(!EP.on)EP={on:true,p0:FE.t.slice(),esc:0,pd:0,pen:0};if(!EP.esc){const D=hypot(FE.t[0]-EP.p0[0],FE.t[2]-EP.p0[2]);if(D<.4)EP.p0=mix3(EP.p0,FE.t,min(1,dt*1.5));else if(D>.7){EP.esc=1;EP.pd=.25}}}
 else if(EP.on&&EP.pd<=0)EP.on=false;
 if(EP.pd>0&&(EP.pd-=dt)<=0&&on&&!HID.o){const dx=FE.t[0]-EP.p0[0],dz=FE.t[2]-EP.p0[2],k=abs(dx)>=abs(dz)*.55?(dx<0?'L':'R'):dz>0?'N':'F',m=MEM.dodge;
   MEM.dv[k]=m[k]?[lerp(MEM.dv[k][0],dx,.5),lerp(MEM.dv[k][1],dz,.5)]:[dx,dz];bump(m,k,EP.pen||k==='N'||k==='F');memo('dodge'+k+'='+m[k])}
 /* 小さく往復：折り返しの端を2つ、いつも持っておく */
 SH.cd-=dt;if(!on){SH.e=null;SH.n=0}else if(finStill>.07){if(finStill>.5)SH.n=0;if(SH.e)SH.e=[FE.t[0],FE.t[2]]}else{const p=[FE.t[0],FE.t[2]];if(!SH.e){SH.e=p;SH.u=null}
  if(!SH.u){const l=hypot(p[0]-SH.e[0],p[1]-SH.e[1]);if(l>.05){SH.u=[(p[0]-SH.e[0])/l,(p[1]-SH.e[1])/l];SH.e=p}}
  else{const x=p[0]-SH.e[0],z=p[1]-SH.e[1],pr=x*SH.u[0]+z*SH.u[1];if(pr>0)SH.e=p;else if(pr<-.05){const a=SH.E[0]?hypot(SH.e[0]-SH.E[0][0],SH.e[1]-SH.E[0][1]):9,iv=now-SH.tl,ok=a>.08&&a<.62&&iv<.62;SH.n=ok?SH.n+1:1;if(ok)SH.iv=lerp(SH.iv,iv,.4);SH.E=[SH.e,SH.E[0]];SH.tl=now;const l=hypot(x,z);SH.u=[x/l,z/l];SH.e=p}}
  if(now-SH.tl>.62)SH.n=0}
 SH.on=SH.n>=4;SH.d=SH.on?SH.d+dt:0;SH.run=!on||EP.esc&&EP.on||HID.o?0:SH.run+(SH.on?dt:0);
 if(SH.on&&EYE_P.see&&!cat.hold&&!aim&&!['joy','pet','play'].includes(ST)&&shNear()&&(SH.acc+=dt)>1.45){SH.acc=0;if(MEM.shut<3){MEM.shut++;memo('shuttle='+MEM.shut)}}}
const shC=()=>[(SH.E[0][0]+SH.E[1][0])/2,(SH.E[0][1]+SH.E[1][1])/2];
const shNear=()=>{const c=shC(),b=best(MEM.dodge);if(b&&b.n>1&&b.n>=MEM.shut&&SH.run<3.2)return false; // 「構えたら逃がす」の前ぶれのゆらしは、往復とは見ない
 return hypot(c[0]-cat.px,c[1]-cat.pz)<1.12||SH.d>2.6};
/* 羽根が動かず終わった構え：予想は1つ浅く */
const forget=w=>{if(w==='shut'){if(MEM.shut>0){MEM.shut--;memo('shuttle='+MEM.shut)}SH.acc=0}else if(w==='dodge'&&!EP.pen){EP.pen=1;if(!EP.esc||EP.pd>0){const b=best(MEM.dodge);if(b){MEM.dodge[b.k]--;memo('dodge'+b.k+'='+MEM.dodge[b.k])}}}};
/* 先回りの割り込み */
function foresee(){if(cat.hold||cat.air||petP||!FE.down)return;
 if(HID.o&&!HID.used&&HID.t>.04&&EYE_P.blk&&['watch','stalk','chase','bat','crouch','reaim','skid','lost','found','notice','joy','wait'].includes(ST)){const h=habHide(HID.o);if(h&&h.n>=2){HID.used=true;return go('amb',{o:HID.o,s:h.s,n:h.n})}}
 if(SH.on&&MEM.shut>=2&&SH.cd<0&&EYE_P.see&&shNear()&&['watch','stalk','bat','notice','found'].includes(ST))return go('wait',{n:MEM.shut})}
const CAMP=()=>[camS.p[0],camS.p[1]-.1,camS.p[2]];
/* 走りの空回り：その場で足だけ回る */
const spinLegs=(t,k=1)=>{X.free=[0,1,2,3].map(i=>{const a=t*30+[0,PI,PI*.9,PI*1.9][i];return[(i&1?-1:1)*(i<2?.12:.15),.02+.13*k*max(0,sin(a)),(i<2?.36:-.24)+.17*k*cos(a)]});X.freeK=34};
/* 物の裏にかくれてしまった猫が、前へ出る道 */
const behindO=()=>OBJ.find(o=>cat.pz<o.c[2]-.12&&abs(cat.px-o.c[0])<.95);
Object.assign(STATES,{
/* ---- 待ち伏せ：入口を見ずに、いつもの出口へ ---- */
amb:{in(d){d.E=exitPt(d.o,d.s);d.L=d.s?[d.o.c[0]+d.s*1.6,.22,d.o.c[2]+1.10]:d.E;const A=ambPt(d.o,d.s);d.A=d.n>2?A:[lerp(cat.px,A[0],.72),lerp(cat.pz,A[1],.72)];d.y=d.s?d.s*1.30:Math.sign(d.o.c[0])*1.9;d.t1=-1;d.B=0;cat.sit=false;EYE_P.hid=min(EYE_P.hid,.2);if(d.n>2)AU.mew('trill')},u(dt){const E=sD.E,deep=sD.n>2;EYE_P.hid=min(EYE_P.hid,.12);X.earF=1.1;X.pup=.5;X.gaze=sD.L;X.quickHead=1;
   const ev=HID.ev;if(ev&&ev.o===sD.o){HID.ev=null;const d=hypot(FE.t[0]-cat.px,FE.t[2]-cat.pz);
     if(ev.s===sD.s)return d>2.1?go('chase'):deep?go('pounce',{to:1,known:1}):go('crouch',{T:.45,nr:1,kn:1});
     return deep?go('pounce',{at:E,why:'hide'}):go('found',{late:1})}
   if(!FE.down||cat.hold)return go('watch');if(!HID.o&&EYE_P.see&&sT>.3)return go('found');
   if(sD.t1<0){const dx=sD.A[0]-cat.px,dz=sD.A[1]-cat.pz,dl=hypot(dx,dz);X.pose=deep?'run':'stalk';if(!deep)X.gait='stalk';X.speed=deep?clamp(dl*3.6,.7,2.9):clamp(dl*3,.35,1.0);
     const h=steer(sD.A[0],sD.A[1]);if(abs(angd(h-cat.yaw))>1.1)X.speed*=.35;X.quick=1;turnTo(h,9);X.tW=.3;X.tF=5;if(dl<.13||sT>(deep?1.7:2.2)){sD.t1=0;sD.A=[cat.px,cat.pz]}return}
   const t=sD.t1+=dt;turnTo(sD.y,7);
   if(!deep){X.pose='stalk';X.nek=.25;X.nx=.05;X.tW=.3;X.ti=t>.7?.26:0;X.eLt=X.eRt=-.1;if(t>3.2)return go('lost',{o:sD.o,s:sD.s,skip:1});return}
   // 低く構えて お尻をふり、とちゅうで こちらを ちらっ
   X.pose=sD.s?'ready':'alert';X.wig=sst(.05,.3,t);X.wigR=4.6;X.lo=.9;X.tW=.35;X.tF=7;X.tipF=1;const c=t%2.6;
   if(c>.42&&c<1.08){X.gaze=CAMP();X.ti=.2*sD.s;X.up=.92;X.lo=.56;X.cur=1;X.nek=.35;X.pup=.46}else X.pup=.54;
   if(t>5.4)return go('lost',{o:sD.o,s:sD.s,skip:1})}},
/* ---- 往復の端で待つ：横にすわって 片足を上げ、来たら ぺたん ---- */
wait:{in(d){const c=shC();d.s=abs(cat.px-c[0])<.22?(c[0]>.25?-1:1):cat.px>c[0]?1:-1;if(abs(c[0]+d.s*1.0)>2.55)d.s=-d.s;d.t1=-1;d.i=d.s>0?0:1;d.hits=0;d.ln=SH.n;d.d0=SH.d;cat.sit=false;d.c=c;WT(d)},u(dt){const deep=(sD.n=max(sD.n,MEM.shut))>2;X.earF=1.1;X.pup=.5;X.quickHead=1;
   if(!FE.down||cat.hold)return go('watch');if(!EYE_P.see&&EYE_P.hid>.3)return go('lost');
   const c=shC(),far=hypot(FE.t[0]-sD.c[0],FE.t[2]-sD.c[1]),still=finStill>max(.20,SH.iv*.9)||now-SH.tl>max(.34,SH.iv*1.9);
   if(SH.on&&!still&&far<.6){sD.c=[lerp(sD.c[0],c[0],min(1,dt*4)),lerp(sD.c[1],c[1],min(1,dt*4))];WT(sD)}
   // 止められた・逃げられた：来るはずの所を、自信満々に押さえてしまう
   if(SH.on)sD.d0=max(sD.d0,SH.d);sD.lo=still||!SH.on?(sD.lo||0)+dt:0;if(far>.6||sD.lo>.10){SH.cd=1.5;if(!deep||sD.t1<.12)return go('watch');const q=[FE.t[0]-sD.c[0],FE.t[2]-sD.c[1]],nr=q[0]*sD.s>-.02&&far<.6;
     return go('pounce',{at:nr?[sD.c[0]-sD.s*(sD.h+.42),.1,sD.c[1]+.05]:[sD.N[0],.1,sD.N[1]],why:'shut',low:1,keep:far>.35&&sD.d0>2})}
   const N=[sD.N[0],.12,sD.N[1]];
   if(sD.t1<0){const dx=sD.P[0]-cat.px,dz=sD.P[1]-cat.pz,dl=hypot(dx,dz),h=atan2(dx,dz);X.pose=deep?'run':'stand';X.speed=clamp(dl*3.6,.45,deep?2.3:1.5);if(abs(angd(h-cat.yaw))>1.0)X.speed*=.3;X.quick=1;turnTo(h,9);X.gaze=EYE_P.p;X.tW=.4;X.tF=5;if(dl<.14||sT>1.7){sD.t1=0;cat.sit=true}return}
   const t=sD.t1+=dt,i=sD.i,q=i?-1:1,k=min(1,dt*4);cat.px+=(sD.P[0]-cat.px)*k;cat.pz+=(sD.P[1]-cat.pz)*k;turnTo(sD.y,8);X.pose='sit';cat.sit=true;X.gaze=N;X.tW=.5;X.tF=4;
   if(SH.n!==sD.ln){sD.ln=SH.n;if((SH.E[0][0]-sD.c[0])*sD.s>0)sD.hits++;sD.nod=.14}sD.nod=max(0,(sD.nod||0)-dt);
   if(!deep){X.nx=.05;X.ti=t>.35?.2*q:0;X.bend=.15*q;if(t>.75){SH.cd=3.2;return go('bat',{side:1})}return}
   // 顔は もう羽根を追わない。端だけを見て、足を上げて待つ
   X.free=[];X.freeK=20;const up=sst(0,.25,t);X.free[i]=[q*.22,.10+.56*up+.016*sin(t*23),.50+.34*up];X.hp=-.05-(sD.nod>0?.10:0);X.nek=.12;X.pit=.05*up;X.tF=2.2;
   if(t>.5&&t<1.1){X.gaze=CAMP();X.hy=0;X.ti=-.22*q;X.up=.92;X.lo=.55;X.cur=1}
   if(t>1.35&&sD.hits>=2&&now-SH.tl<SH.iv*1.15&&finStill<.07){const nx=sD.tn||(sD.tn=now+((SH.E[0][0]-sD.c[0])*sD.s>0?2:1)*SH.iv-(now-SH.tl)-.06);if(now>=nx||t>2.4)return go('pin',{i,N:sD.N.slice(),y:sD.y,s:sD.s})}}},
/* ---- ぺたん ---- */
pin:{u(dt){const t=sT,i=sD.i,q=i?-1:1;turnTo(sD.y,8);cat.sit=true;X.pose='sit';X.earF=1;X.quickHead=1;X.pup=.5;X.free=[];const p=[sD.N[0]-cat.px,sD.N[1]-cat.pz],c=cos(cat.yaw),s=sin(cat.yaw);X.freeK=40;X.free[i]=[p[0]*c-p[1]*s,.035,p[0]*s+p[1]*c];X.gaze=[sD.N[0],.05,sD.N[1]];X.hp=-.16;X.pit=-.10;X.nek=-.15;X.tE=.3;X.tW=.15;
   if(!sD.a&&t>.08){sD.a=1;AU.pof(.13);spark([sD.N[0],.05,sD.N[1]],5,0,[.9,.8,.7],.5,.13,.45,.1)}
   if(!cat.hold){if(t>.05&&t<.6&&hypot(FE.p[0]-sD.N[0],FE.p[2]-sD.N[1])<.17){cat.hold='pin';cat.pin=[sD.N[0],.07,sD.N[1]];spark(FE.p,14,1,null,1.1,.1,.8);win();miss=0;sD.t=t}
     else if(t>.6)return go('fooled',{why:'shut'});return}
   // 押さえたまま、こちらを見て とくいげ
   const v=t-sD.t;if(v>.4){X.gaze=CAMP();X.nek=.1;X.hp=.04;X.ti=.24*q;const b=sst(.65,.85,v);X.up=1-b;X.lo=1-b*.45;X.cur=1;X.tW=.8;X.tF=3.4;if(!sD.h){sD.h=1;AU.mew('happy');heart(add(cat.headW,[0,.28,0]),1)}}
   if(v>1.35){SH.cd=.5;return go('play',{v:'proud',T:2.0})}}},
/* ---- 裏をかかれた！：とくいげに押さえる → いない → 二度見 → すべって転びかけ → また追う ---- */
fooled:{in(d){d.i=0;cat.sit=false;const a=atan2(CAMP()[0]-cat.px,CAMP()[2]-cat.pz),e=angd(cat.yaw-a);d.y=angd(a+clamp(e,-.75,.75));d.q=e>0?1:0;miss=min(miss,2);if(d.why!=='hide'&&!d.keep)forget(d.why);if(!FE.down)d.sh=1},u(dt){const t=sT,i=sD.q,q=i?-1:1;X.quickHead=1;X.pup=.46;X.earF=.8;X.tW=.2;
   const paw=[q*.13,.03,.47],oth=[-q*.13,.03,.47];X.free=[];X.freeK=24;X.free[0]=i?oth:paw;X.free[1]=i?paw:oth;
   if(t<.38){ // つかまえた、つもり
     X.pose='land';turnTo(sD.y,6);X.gaze=CAMP();X.hp=.10;X.nek=.45;X.up=1-sst(.08,.2,t);X.lo=.5;X.cur=1;X.tE=.4;X.tW=.8;X.tF=4;X.ti=.12*q;return}
   if(t<.86){ // そーっと足をあげて、下をのぞく
     const u=sst(.38,.52,t);X.pose='land';turnTo(sD.y,4);X.free[i]=[q*(.13+.05*u),.03+.27*u,.50];X.gaze=ptIn(q*.10,.0,.52);X.hp=-.12;X.ti=-.30*q*u;X.up=1.1;X.eLt=X.eRt=.15;X.nx=.03;return}
   if(t<1.02){ // きょとん
     X.pose='alert';X.free=null;X.gaze=CAMP();X.up=1.15;X.lo=1.1;X.ti=.30*q;X.eLt=.5;X.freeze=1;X.pup=.40;if(!sD.a){sD.a=1;AU.mew('q')}return}
   const P=FE.p,ca=angd(atan2(CAMP()[0]-cat.px,CAMP()[2]-cat.pz)-cat.yaw),aim=cat.yaw+angTo(P)+clamp(angd(ca-angTo(P)),-.38,.38); // すこしだけ こちらへ体を開いて、顔を見せる
   if(t<1.66){ // 二度見：ちら → もどる → えっ!?
     X.pose='alert';X.free=null;const g=t<1.20?0:t<1.36?1:2;X.gaze=g===1?ptIn(0,.05,.6):P;X.earF=1.2;X.up=g===2?1.25:1;X.lo=g===2?1.18:1;X.pup=g===2?.55:.44;if(g===2){X.lift=.07*sin(clamp((t-1.36)/.2,0,1)*PI);X.puf=.6;X.eb=.2;X.tE=.5;X.yawT=cat.yaw+angTo(P)*.4;X.rate=6;if(!sD.b){sD.b=1;AU.mew('trill');spark(add(cat.headW,[0,.36,0]),4,1,[1,.85,.4],.5,.09,.6)}}return}
   if(t<2.18){ // あわてて走る：足だけ空回り
     X.pose='run';spinLegs(t);X.gaze=P;X.up=1.2;X.pup=.52;turnTo(aim,8);X.speed=.12;X.roll=.20*sin(t*21);X.pit=.10;X.tE=.6;X.tW=1;X.tF=7;if(Math.random()<dt*22)spark([cat.px-sin(cat.yaw)*.3,.05,cat.pz-cos(cat.yaw)*.3],1,0,[.9,.8,.7],.5,.13,.4,.15);if(!sD.c){sD.c=1;AU.noise(0,.3,.05,1100,.8)}return}
   if(t<2.72){ // つるっ：前足が ひらいて、あごが つきそう
     const u=sst(2.18,2.30,t)*sst(2.74,2.58,t);X.pose='bow';X.spK=2.2;X.free[0]=[.12+.26*u,.03,.54];X.free[1]=[-.12-.26*u,.03,.54];X.freeK=30;X.gaze=null;X.hy=clamp(ca,-1.1,1.1)*.75;X.hp=.12*u;X.up=1-.98*u;X.lo=.7;X.cur=.7;X.nek=-.35*u;X.roll=.16*q*u;X.eLo=X.eRo=.5*u;X.tE=.4;if(!sD.d){sD.d=1;AU.pof(.10)}X.speed=.35*(1-u);turnTo(aim,5);return}
   urge=.9;const d=hypot(P[0]-cat.px,P[2]-cat.pz);if(!EYE_P.see)return go('lost');if(!FE.down)return go('watch');go(d>1.35?'chase':'crouch',{fast:1,nr:1})}},
});
/* 待つ場所：羽根が鼻先に来て、横顔が見える向き */
function WT(d){const a=SH.E[0],b=SH.E[1];d.h=abs(a[0]-b[0])/2;d.y=-d.s*.98;const f=[sin(d.y),cos(d.y)];d.N=[d.c[0]+d.s*d.h,d.c[1]];d.P=[clamp(d.N[0]-f[0]*.54,-2.7,2.7),clamp(d.N[1]-f[1]*.54,-1.6,1.4)]}
/* つかまえた数。電球は、子どもが遊んでいる時だけ */
let won=0,childT=9;const win=()=>{AU.win(caught);caught++;if(childT<2)won++};
