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
  if(noInput>45&&!sD.act&&sD.n>4)return go('nap');
  if(!sD.act){X.pose='sit';const ca=angd(atan2(camS.p[0]-cat.px,camS.p[2]-cat.pz)-cat.yaw);if(sT>1.2&&(abs(ca)>.75||sD.tn)){sD.tn=abs(ca)>.45;turnTo(cat.yaw+ca,2.4);if(sD.tn)sD.wait=max(sD.wait,.4)}X.gaze=EYE_P.see&&sT<1.2?EYE_P.p:null;X.tW=.22;if((sD.wait-=dt)<0){sD.act=nextAct();sD.at=0;sD.k=sD.g=sD.s=sD.i=sD.q=undefined;LOG.push([+now.toFixed(2),'act:'+sD.act])}}
  else{sD.at+=dt;const a=ACT[sD.act];if(sD.at>a.d){sD.act=null;sD.wait=rnd(.6,1.8);sD.n++}else a.f(sD.at)}
  if(stim>.16)return go('notice');if(FE.down&&EYE_P.heard>.15)go('lost')}},
nap:{u(){const s=sst(0,2.5,sT);X.pose=sT<1.8?'loaf':'sleep';X.gaze=null;X.up=1-s;X.lo=1-.2*s;X.cur=-1;X.spK=.4;X.hp=sT<1.8?-.1*s:.02;X.hy=.35*s;X.ti=.12*s;X.tY=1.25;X.tW=.05;X.eLo=.2;X.eRo=.2;X.br=1.7;
  if(sT>4&&sin(now*.9)>.985)X.eLt=.6;
  if(sT>19)return go('idle',{first:'yawn'});
  if((stim>.2||FE.down&&EYE_P.heard>.15)&&sT>1)go('wake')}},
wake:{u(){X.pose='loaf';X.up=sst(.1,.5,sT)*(sT>.6&&sT<.75?.2:1);X.gaze=sT>.35?EYE_P.p:null;X.earF=sst(.0,.2,sT);if(sT>1)go('notice')}},
/* ---- 気づく：目→耳と顔→体が止まる ---- */
notice:{in(){if(Math.random()<.6)AU.mew(Math.random()<.5?'q':'trill');stim=0;urge=max(urge,.1)},u(){X.pose=sD.st?'alert':'sit';X.gaze=EYE_P.p;X.freeze=1;X.earF=1.15;X.up=1.12;X.lo=1.08;X.pup=lerp(.36,.47,sst(.1,.5,sT));X.hp=.05;X.nx=.03;X.tW=0;X.br=.3;
  if(!EYE_P.see&&EYE_P.hid>.25)return go('lost');if(sT>.6)go('watch')}},
/* ---- 見つめる ---- */
watch:{u(dt){const d=dF(),sp=EYE_P.see?FE.spd:0;X.gaze=EYE_P.p;X.earF=1;X.pup=.40+min(.1,sp*.05);X.pose=cat.sit?'sit':'alert';X.tW=.25+min(.5,sp*.2);X.tF=2.4;
  face(3.6,.62);if(cat.turning&&abs(aF())>.9)cat.sit=false;
  urge+=dt*((FE.down||FE.demo>0?.17:0)+min(.75,sp*.45));if(sp<.12)bored+=dt;else bored=max(0,bored-dt*3);
  if(sT>.45&&kid()&&!TR.h&&wall())return go('around');
  // ときどき首をかしげる
  X.ti=sin(now*.7)>.75?.22:0;
  if(!EYE_P.see&&EYE_P.hid>.22)return go('lost');
  if(bored>(FE.down?6:2.6)&&FE.demo<=0){bored=0;urge=0;return go('idle')}
  const pv=MIND.mode==='think'?MIND.th:null;
  if(pv&&pv.lv>=2&&MIND.t>.3){if(pv.k==='shut'&&d<1.2)return go('perch');
   // 「つぎは あっち」：予想の場所を ちらっと見て、羽根を見返す
   const q=MIND.t%1.7;if(q>.45&&q<1.05&&pv.k!=='shut'){X.gaze=pv.k==='hide'?objOut(pv.o,pv.s):predPt(pv.s);X.quickHead=1;X.ti=0}}
  if(d<.72)X.speed=-.45;if(d<1.02&&EYE_P.p[1]<.75&&(FE.down||FE.demo>0)&&sT>.5&&abs(aF())<.8&&loopN<2&&!(pv&&pv.lv>=2&&pv.k==='dodge'))return go('bat');
  if(loopN>=2&&sT>.45&&d<1.3){return go('crouch',{fast:1,nb:1})}
  if(sT>.35&&sp>1.4&&d>1.5&&urge>.45)return go('chase');
  if(sT>.5&&urge>.85)go(d>1.75?(sp>1?'chase':'stalk'):'crouch')}},
/* ---- 忍び寄る ---- */
stalk:{in(d){d.w=rnd(.8,1.3);cat.sit=false},u(dt){const d=dF();X.pose='stalk';X.gait='stalk';X.gaze=EYE_P.p;X.earF=.75;X.pup=.47;X.lo=.86;X.tW=.18;X.tF=5;X.tipF=1;
  // だるまさんがころんだ：見られた（羽根がこちらへ動いた）気がすると、ぴたっと止まる
  sD.w-=dt;const to=dot(norm(FE.vs),norm(sub(cat.headW,FE.p)));sD.fz=(sD.fz||0)-dt;if(sD.w<0||(to>.8&&FE.spd>.7&&sD.fz<0)){sD.fz=1.4;sD.p=rnd(.25,.45);sD.w=rnd(.9,1.5)}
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
  if(d<(FE.spd>1.5?1.1:1.5)&&er<.8)return go('crouch',{fast:1});if(sT>6&&FE.spd<.5)go('watch')}},
/* ---- 急停止：顔が先に新しい方を向き、足はブレーキ ---- */
skid:{in(){sD.v=cat.spd;AU.noise(0,.22,.05,900,.8)},u(){X.pose='brace';X.gaze=EYE_P.p;X.earF=1.2;X.eLt=-.2;X.up=1.15;X.lo=1.1;X.pup=.48;X.speed=0;X.brake=1;X.tW=.8;X.tF=4;X.quickHead=1;if(sT>.2){X.quick=1;turnTo(cat.yaw+aF(),10)}
  if(sT>.52&&abs(aF())<.7||sT>1)go(dF()>1.7?'chase':'crouch',{fast:1})}},
/* ---- ためる：低く沈む→お尻ふりふり→ぴたっ→とぶ ---- */
crouch:{in(d){d.nb=d.nb||loopN>=2;if(reN>=2)d.T=.62;d.T=d.T||(d.fast?rnd(.72,.9):rnd(1.05,1.5));cat.turning=false;cat.sit=false},u(dt){const d=dF(),a=aF(),T=sD.T;X.pose=sT<.2?'crouch':'ready';if(sT>T-.13)X.pose='crouch';X.gaze=EYE_P.p;X.quickHead=1;X.earF=1;X.pup=.52;X.up=1.05;X.lo=.92;X.br=.2;
  const w=sst(.2,.5,sT)*(sT<T-.13?1:0);X.wig=w*(.75+.35*sst(.3,T,sT));X.tW=.35*w+.05;X.tF=7;X.tipF=1;X.wigR=5.2+1.6*sT/T;
  if(!EYE_P.see&&EYE_P.hid>.45)return go('lost');
  /* 「つぎは あっちへ にげるでしょ」：色つきの予想が出たら、体をそちらへ ひねって ちらちら見る。待ちきれないと 予想の場所へ とぶ */
  const pv=MIND.mode==='think'?MIND.th:null;if(pv&&pv.lv>=2&&pv.k==='shut'&&MIND.t>.3&&d<1.2)return go('perch');
  if(pv&&pv.lv>=2&&pv.k==='dodge'&&FE.down&&MIND.keep<=0&&TR.dg&&!TR.dg.done){if(sD.d0===undefined){sD.d0=sT;sD.T=max(T,sT+(pv.lv>=3?1.8:1.9))}
   const P=predPt(pv.s),u=sT-sD.d0,L=sD.T-sD.d0,pa=atan2(P[0]-cat.px,P[2]-cat.pz),fa=atan2(EYE_P.p[0]-cat.px,EYE_P.p[2]-cat.pz),lk=u%1>.22&&u%1<.80||u>L-.32;
   X.pose=sT>sD.T-.12?'crouch':'ready';const far=d>1.35&&sT>.5&&sT<4.6;X.gaze=lk?P:EYE_P.p;turnTo(fa+(far?0:angd(pa-fa)*(pv.lv>=3?.55:.42)),far?4:3);X.bend=pv.s*(lk?.35:.15);X.eLt=X.eRt=lk?.1:0;X.cur=lk?-1:.2;
   if(far){X.pose=X.gait='stalk';X.speed=abs(a)<.7?.6:0;X.wig=0;sD.T=max(sD.T,sT+.9)} // まだ遠い：ふせたまま にじりよる
   if(sT>sD.T)return go('pounce',{at:P,guess:1});if(d>2.5)return go('chase');return}
  if(abs(a)>.16)turnTo(cat.yaw+a,reN>=2?6:1.6);
  if(sT>.18&&abs(a)>(reN>=2?9:.52)&&d>.3)return go('reaim',{T:max(.55,T-sT*.6),n:(sD.n||0)+1});
  if(reN<3&&d>2.3&&loopC<4||reN<2&&loopC<2&&d>1.75&&FE.spd>1.8&&sT>.3){loopC++;return go('chase')}
  if(!sD.nb&&d<.85&&EYE_P.p[1]<.6&&sT>.3&&FE.spd<1.3&&abs(a)<.8)return go('bat');
  if(sT>T&&abs(a)<(reN>=2?9:.4)&&!OBST.some(o=>o.near))go('pounce')}},
/* ---- 飛ぶ直前のねらい直し：お尻は上げたまま、前足でちょんと向き直る ---- */
reaim:{in(d){reN++;d.a=aF();AU.step(2)},u(){X.pose='ready';X.gaze=EYE_P.p;X.quickHead=1;X.earF=1.2;X.up=1.15;X.lo=1.05;X.pup=.50;X.quick=1;X.tW=.7;X.tF=6;X.bend=clamp(aF(),-.8,.8)*.8;
  const u=clamp((sT-.10)/.30,0,1);
  if(sT>.10){turnTo(cat.yaw+aF(),11);X.free=[];X.freeK=26;if(u<1)for(const i of[0,1])X.free[i]=[(i?-1:1)*.125,.02+.13*sin(PI*u),.42];X.pit=.13*sin(PI*u)}
  if(sT>.46&&reN<3&&loopC<2&&FE.spd>1.7&&dF()>1.6){loopC++;go('chase')}else if(sT>.46&&abs(aF())<.3||sT>.95)go('crouch',{T:sD.T,n:sD.n,nb:sD.nb})}},
/* ---- 飛びつく ---- */
pounce:{in(d){const li=d.at||d.sure?2.6:reN>=2?1.3:.5;reN=0;loopN=0;loopC=0;cat.sit=false;const tp=d.at||(d.sure&&FE.down?FE.t:add(FE.p,mul(FE.vs,.16))),a=atan2(tp[0]-cat.px,tp[2]-cat.pz);d.dir=cat.yaw+clamp(angd(a-cat.yaw),-li,li);d.L=li>2?.10+.05*min(2,abs(angd(a-cat.yaw))):.10;const dist=clamp(hypot(tp[0]-cat.px,tp[2]-cat.pz)-.56,.10,1.55);d.dist=dist;d.H=clamp(max(.20+dist*.17,tp[1]-.42),.2,1.12);d.T=.34+sqrt(d.H)*.36;d.x0=cat.px;d.z0=cat.pz;
   d.x1=clamp(cat.px+sin(d.dir)*dist,-2.75,2.75);d.z1=clamp(cat.pz+cos(d.dir)*dist,-1.75,1.15);d.hi=tp[1]>.6},
  u(dt){const L=sD.L;X.gaze=sD.at&&!sD.sure?sD.at:EYE_P.p;X.quickHead=1;X.pup=.53;X.up=1.15;X.lo=1.05;X.earF=.6;X.tW=.05;X.yawT=sD.dir;X.rate=sD.at||sD.sure?13:7;
   if(sT<L){X.pose='run';X.pit=.10;X.spK=2.4;return}
   if(!sD.j){sD.j=1;AU.swish();cat.air={}}
   const u=min(1,(sT-L)/sD.T);cat.px=lerp(sD.x0,sD.x1,u);cat.pz=lerp(sD.z0,sD.z1,u);cat.py=4*sD.H*u*(1-u);cat.spd=0;
   X.pose='run';X.spK=2;X.free=[];X.freeK=20;const up=sst(.75,.35,u);X.pit=lerp(-.30,sD.hi?.95:.50,up);X.arc=lerp(.12,-.12,up);X.tE=lerp(.7,-.1,up);
   // 前足は羽根に向かってのびる
   const c=cos(cat.yaw),s=sin(cat.yaw),A=sD.at&&!sD.sure?sD.at:FE.p,dx=A[0]-cat.px,dz=A[2]-cat.pz,lx=dx*c-dz*s,lz=dx*s+dz*c,ly=A[1]-cat.py;
   for(const i of[0,1]){const q=i?-1:1;X.free[i]=[clamp(lx,-.25,.25)*.7+q*.085,clamp(ly,.03,1.2),clamp(lz,.42,.80)]}for(const i of[2,3])X.free[i]=u<.55?[(i&1?-1:1)*.12,.16,-.66]:[(i&1?-1:1)*.14,.10,-.02];
   const pd=min(len(sub(cat.pawW,FE.p)),len(sub(cat.noseW,FE.p)));
   if(u>.38&&pd<(sD.sure?.52:.33+.07*min(2,miss))){sD.hit=1}
   if(sD.hit&&!cat.hold)grab(16)
   if(u>=1){cat.air=null;cat.py=0;AU.pof(.16);plantLand();spark([cat.px+sin(cat.yaw)*.3,.06,cat.pz+cos(cat.yaw)*.3],5,0,[.9,.8,.7],.6,.16,.5,.1);
    if(cat.hold)return go('play',{proud:sD.sure});if(!sD.guess)return go('missed');
    // 裏をかかれた：予想の場所は からっぽ
    if(!TR.dg||!TR.dg.done){weaken('dodge',0);weaken('dodgeR',0)}frameTilt('dodge');MIND.pop();go('gotcha',{paw:1})}}},
/* ---- つかまえた！ ---- */
play:{in(d){d.v=d.proud?'proud':['back','bite','proud'][(caught-1)%3];d.s=sin(cat.yaw)<0?1:-1;d.T=(d.v==='back'?4.2:d.v==='bite'?3.6:3.4)-(FE.down?1.0:0);d.h=0},u(dt){const t=sT,T=sD.T,out=t>T-.5;X.happy=1;X.gaze=FE.p;AU.purr=.8;X.pup=.42;X.quickHead=1;
   if(t<.22){X.pose='land';X.spK=2;cat.hold='paw'}
   else if(sD.v==='back'&&!out){X.pose='back';X.roll=sD.s*2.45;cat.hold='local';const k=t*17;X.free=[[.075,-.09+.02*sin(t*9),.36],[-.075,-.09+.02*sin(t*9+1),.36],[.10,.02+.05*sin(k),.10+.07*cos(k)],[-.10,.02-.05*sin(k),.10-.07*cos(k)]];X.freeK=18;cat.lh=[.02*sin(t*7),-.13,.40];X.hp=-.1+.08*sin(t*8);X.ti=.2*sin(t*3.1);X.up=.62;X.lo=.7;X.cur=1;X.tW=.8;X.tF=5;X.mou=.12+.12*sin(t*9);if(sin(k)>.95&&!sD.q){sD.q=1;AU.noise(0,.05,.02,600,.8)}if(sin(k)<0)sD.q=0}
   else if(sD.v==='bite'&&!out){X.pose='bite';cat.hold='paw';const k=sin(t*7);X.gaze=null;X.hp=-.40+.10*k;X.hy=.22*sin(t*(t%1.6<.7?24:3))*(t%1.6<.7?1:.6);X.ti=.3*sin(t*2.4);X.up=.02;X.lo=.7;X.cur=1;X.mou=.18+.18*k;X.wig=.55;X.wigR=3.2;X.tW=1;X.tF=5;X.earF=.2;X.nx=-.02}
   else if(!out){X.pose='sit';cat.sit=true;cat.hold='mouth';X.gaze=[camS.p[0],camS.p[1]+.4,camS.p[2]];const b=sst(.6,.9,t);X.up=1-b;X.lo=1-b*.45;X.cur=1;X.hp=.14+.05*sin(t*6);X.ti=.2*sin(t*2.6);X.tW=.8;X.tF=3.6;X.earF=.4;turnTo(clamp(angd(atan2(camS.p[0]-cat.px,camS.p[2]-cat.pz)),-3,3),4)}
   else{X.pose='land';X.gaze=null}
   if((sD.h-=dt)<0){sD.h=.55;heart(add(cat.headW,[0,.28,0]),1)}
   // 指で強く引っぱったら、ひっぱりっこして はなす
   const pull=FE.down?hypot(FE.t[0]-FE.p[0],FE.t[2]-FE.p[2],FE.t[1]-FE.p[1]):0;if(pull>.8&&t>1.1){sD.pl=(sD.pl||0)+dt;X.hy=(X.hy||0)+.12*sin(t*30);if(sD.pl>.9)sD.T=min(sD.T,t+.45)}
   if(t>T){cat.hold=null;FE.v=[0,2.0,0];if(!FE.down){FE.demo=0;FE.next=max(FE.next,FE.idle+rnd(26,34))}AU.swish();FE.stCd=max(FE.stCd||0,1.8);spark(FE.p,8,1,null,.8,.08,.8);go('joy')}}},
joy:{u(){X.pose='sit';cat.sit=true;X.happy=1;X.gaze=EYE_P.p;const b=sst(.2,.4,sT)*sst(1.3,1.1,sT);X.up=1-b;X.lo=1-b*.4;X.cur=1;X.ti=.18*sin(sT*4);X.tW=.6;if(!sD.s&&sT>.3){sD.s=1;AU.mew('happy');heart(add(cat.headW,[0,.3,0]),2)}urge=FE.down?.25:0;bored=0;if(sT>(FE.down?.95:1.5)){if(FE.down)go('watch');else{full=9;stim=0;FE.demo=0;go('idle')}}}},
/* ---- あれ？：足の下を見て、首をかしげて、また見つける ---- */
missed:{in(){if(kid())miss++;AU.mew('q')},u(){X.pose=sT<.25?'land':'crouch';X.pup=.44;X.earF=1;X.tW=.3;const t=sT;
   if(t<.95){X.gaze=ptIn(0,.04,.46);X.up=1.1;X.quickHead=1;if(t>.35){X.free=[];const i=sD.i??(sD.i=Math.random()<.5?0:1);X.free[i]=[(i?-1:1)*.15,.10+.05*sin((t-.35)*11),.40]}}
   else if(t<1.45){X.pose='alert';X.gaze=[camS.p[0]*.3+cat.px*.7,1.1,3.4];X.ti=.38;X.up=t>1.1&&t<1.22?.05:1.1}
   else{X.pose='alert';X.gaze=EYE_P.p;urge=.55;if(t>(FE.down&&FE.spd>.8?1.5:1.75))go(EYE_P.see?'watch':'lost')}}},
/* ---- びっくり ---- */
startle:{in(d){const a=atan2(cat.px-FE.p[0],cat.pz-FE.p[2]);d.x0=cat.px;d.z0=cat.pz;d.x1=cat.px+sin(a)*.32;d.z1=cat.pz+cos(a)*.32;cat.sit=false;AU.mew('q')},u(){const u=clamp(sT/.30,0,1);X.gaze=FE.p;X.quickHead=1;X.up=1.25;X.lo=1.2;X.pup=.54;X.puf=1;X.eb=.25;X.eLo=X.eRo=.55;X.tE=.4;X.tW=.05;
   if(sT<.30){X.pose='alert';X.arc=.30;cat.air=cat.air||{};cat.px=lerp(sD.x0,sD.x1,u);cat.pz=lerp(sD.z0,sD.z1,u);cat.py=.75*u*(1-u);X.free=[0,1,2,3].map(i=>[(i&1?-1:1)*.15,.05,i<2?.38:-.30]);X.freeK=22;cat.spd=0}
   else{if(cat.air){cat.air=null;cat.py=0;plantLand();AU.step(3)}X.pose=sT<.75?'alert':'stalk';X.arc=sT<.75?.24:0;X.nx=sT>.75?.05:0;X.puf=sst(1.2,.6,sT);if(sT>1.35){urge=.5;go('watch')}}}},
/* ---- 見失う→行き先を先回りして見る→首をかしげる→のぞきに行く ---- */
lost:{in(d){const w=EYE_P.last;d.o=TR.h?TR.h.o:objNear(w).o;const l=objL(d.o,w),pv=best('hide',d.o);d.l=w.slice();d.lv=EYE_P.lv.slice();cat.sit=false;
   // のぞく順番：部屋の内側の角 → うしろ → 反対の角。羽根の本当の場所は 音がした時だけ 頼りにする
   const c=OBJ[d.o].c,i=-Math.sign(c[0]),f=pv&&pv.s||(abs(l[0])>.25?Math.sign(l[0]):i);d.pv=pv;d.q=[[f,.42],...(f===i?[[i,-.52],[-i,.42]]:[[i,.42],[i,-.52]])];d.n=0;d.w=0},u(dt){const t=sT,L=sD.l,k=min(1,t*1.6),c=OBJ[sD.o].c;X.earF=1.2;X.pup=.44;X.tW=.25;X.up=1.1;
   if(EYE_P.see){if(t>.6)return go('found');urge=max(urge,.7);return go('watch')}
   if(!TR.h&&kid()&&EYE_P.heard>.15&&t>.5&&wall())return go('around');
   const hint=sD.pv&&t>.25?objOut(sD.o,sD.pv.s):null;
   if(t<.65){X.pose='alert';X.freeze=1;X.gaze=hint||add(L,[clamp(sD.lv[0]*.45,-1,1)*k,.1,clamp(sD.lv[2]*.3,-.5,.5)*k])}
   else if(t<1.35){X.pose='alert';X.gaze=hint&&t<1.0?hint:add(L,[sin((t-.65)*7.5)*.9,.25,0]);X.ti=.36*sin((t-.65)*3.7);X.nx=.05;X.eLt=sin(t*9)*.6;X.eRt=-sin(t*9)*.6;if(!sD.s){sD.s=1;AU.mew('q')}}
   else if(t<16&&(sD.n<3||FE.down||t<9)){const hear=EYE_P.heard>.15,q=sD.q[sD.n%3];
     let g=[clamp(c[0]+q[0]*1.0,-2.72,2.72),c[2]+q[1]],lk=[c[0]+q[0]*.35,.2,c[2]-.5];
     if(hear&&t>2){sD.hx=mix3(sD.hx||sD.l,FE.p,min(1,dt*3));const fr=sD.hx[2]>c[2]+.2;lk=sD.hx;if(fr)g=[sD.hx[0],sD.hx[2]]}
     X.pose=hear?'stalk':'stand';X.nek=hear?.2:.12;X.nx=.05;X.gait='stalk';const dl=hypot(g[0]-cat.px,g[1]-cat.pz);if(hear){X.eLt=X.eRt=.4;X.pup=.5}
     if(dl>.22&&!sD.at_){X.speed=sin(t*2.1)>.88?0:.95;turnTo(steer(g[0],g[1]),3.4);X.gaze=add(lk,[hear?0:.25*sin(t*2.6),.12,0])}
     else{sD.at_=1;sD.w+=dt;const a=angd(atan2(lk[0]-cat.px,lk[2]-cat.pz)-cat.yaw);if(abs(a)>.25)turnTo(cat.yaw+a,3.2);X.gaze=lk;X.ti=.3*sin(sD.w*3.2);if(sD.w>.95){sD.n++;sD.w=0;sD.at_=0}}}
   else{urge=0;stim=0;bag.push('groom');go('idle')}}},
/* ---- 「ここから でてくるでしょ」：覚えた側へ先に行き、低く構えて待つ ---- */
guard:{in(d){cat.sit=false;cat.turning=false;d.o=d.th.o;d.s=d.th.s;d.lv=d.th.lv;d.w=0},u(dt){const E=objOut(sD.o,sD.s),W=objWait(sD.o,sD.s),dl=hypot(W[0]-cat.px,W[1]-cat.pz);X.gaze=E;X.quickHead=1;X.earF=1.1;X.pup=.5;X.up=1.08;X.lo=.95;X.tF=6;
   if(TR.h){sD.gone=0;if(TR.h.o!==sD.o){const b=best('hide',TR.h.o);return go(b&&b.lv>=2?'guard':'lost',{th:b})}}else if((sD.gone=(sD.gone||0)+dt)>.35)return go(EYE_P.see?'watch':'lost');
   if(dl>.16&&!sD.ok){X.pose=sT<.10?'crouch':'run';if(sT>.10)X.speed=clamp(dl*3.2,.6,sD.lv>=3?2.7:1.9);turnTo(steer(W[0],W[1]),9)}
   else{sD.ok=1;sD.w+=dt;const a=angd(atan2(E[0]-cat.px,E[2]-cat.pz)-cat.yaw);if(abs(a)>.1)turnTo(cat.yaw+a,7);X.pose='ready';X.wig=sst(.15,.5,sD.w)*.9;X.wigR=5.4;X.tW=.4;X.tipF=1;X.br=.3;
     // とくいげに こちらを ちらっ
     const q=sD.w%2.6;if(q>1.15&&q<1.75){X.gaze=camS.p;X.cur=1;X.up=.8;X.ti=.12*sD.s}
     if(sD.w>5){if(TR.h)TR.h.tired=1;return go('lost')}}}},
/* ---- 「また ここへ くるでしょ」：片手をあげて待ち、ぺたん ---- */
perch:{in(d){d.c=(TR.place||FE.p).slice();d.ax=TR.ax||0;d.am=max(.22,(TR.amp||.2)*.5+.06);d.w=0;d.no=0;d.th={...MIND.th};d.T=3;d.g=cos(cat.yaw)>=0?-1:1},u(dt){const c=sD.c,d=hypot(c[0]-cat.px,c[2]-cat.pz),ca=angd(atan2(c[0]-cat.px,c[2]-cat.pz)-cat.yaw),s=sD.g,i=s>0?0:1;
   if(TR.swing){sD.c=mix3(c,TR.place,min(1,dt*3));sD.no=0;sD.sw=1}else sD.no+=dt;
   const E=[c[0]+(sD.ax?0:s*cos(cat.yaw)*sD.am),.05,c[2]+(sD.ax?sD.am:-s*sin(cat.yaw)*sD.am)];X.quickHead=1;X.earF=1.1;X.pup=.48;X.up=1.08;X.free=[];X.freeK=15;X.tW=.5;X.tF=3;cat.sit=true;X.pose='sit';
   if(TR.h||!kid()||petP)return go('watch');
   if(sD.sl===undefined){if(d<.80)X.speed=-.5;else if(d>1.12&&abs(ca)<.7)X.speed=.7;if(abs(ca)>.10)turnTo(cat.yaw+ca,3.4);if(d>.70&&d<1.3&&abs(ca)<.5)sD.w+=dt;
     const up=sst(.05,.35,sD.w);X.free[i]=[s*lerp(.12,.40,up),lerp(.05,.60,up)+.02*sin(sT*6)-.13*sst(.62,.80,sD.w%1.0)*sst(1,.86,sD.w%1.0)*sst(.9,1,sD.w),lerp(.32,.34,up)];X.ti=s*.24*up;X.gaze=[lerp(E[0],camS.p[0],.10),.40,lerp(E[2],camS.p[2],.10)];X.hy=-s*.10*up;X.lo=.8;X.cur=.5;{const q=sD.w%1.9;if(q>.55&&q<1.10){X.gaze=camS.p;X.cur=1;X.up=.78}}
     const far=hypot(FE.p[0]-c[0],FE.p[2]-c[2])>.60+sD.am,stop=sD.no>(sD.sw?.42:1.5)&&sD.w>.35;
     if(far||stop){sD.sl=0;sD.ok=0;sD.flee=!stop; // 往復したまま逃がした＝いつもの続き。ぴたっと止めた＝裏をかいた
      if(!sD.ax&&!far&&(FE.p[0]-c[0])*(E[0]-c[0])>.01)sD.am+=.12}
     else if(sD.w>sD.T&&TR.swing){sD.sl=0;sD.ok=1}
     else if(sT>8)return go('watch')}
   else{sD.sl+=dt;const P=sD.ok?FE.p:E,k=cos(cat.yaw),q=sin(cat.yaw),dx=P[0]-cat.px,dz=P[2]-cat.pz;X.gaze=P;X.freeK=34;X.pit=-.10;X.free[i]=[clamp(dx*k-dz*q,-.42,.42),.04,clamp(dx*q+dz*k,.3,.84)];X.up=1.15;
     if(sD.sl>.17){AU.pof(.12);if(sD.ok){grab(16);MIND.hit(best('shut',0)||sD.th);return go('play',{proud:1})}
       spark(E,6,0,[.9,.8,.7],.6,.14,.5,.1);if(sD.flee){MIND.pop(.4);TR.quiet=2.5;TR.still=0;return go('missed',{i})}
       weaken('shut',0);TR.quiet=6;TR.still=0;frameTilt('shut');MIND.pop();return go('gotcha',{paw:1,at:E,i})}}}},
/* ---- 物ごしに見えている：回りこんで出てくる（箱のうしろに居ついて出てこないのを防ぐ） ---- */
around:{in(){cat.sit=false;sD.p=EYE_P.see?FE.p.slice():EYE_P.last.slice()},u(){if(EYE_P.see||EYE_P.heard>.15)sD.p=FE.p.slice();const p=sD.p;X.gaze=EYE_P.see?EYE_P.p:p;X.earF=1;X.pup=.46;X.tW=.3;X.tF=5;X.pose=sT<.15?'crouch':'run';X.speed=sT<.15?0:1.9;turnTo(steer(p[0],p[2]),7);
   if(TR.h)return go('lost');if(sT>.5&&!wall(p)||hypot(p[0]-cat.px,p[2]-cat.pz)<1.0||sT>5){urge=max(urge,.6);go(EYE_P.see?'watch':'lost')}}},
/* ---- 物ごしに見つけた：背のびして見て、出てこなければ うしろへ回って つかまえる ---- */
peek:{u(dt){const h=TR.h;X.gaze=EYE_P.p;X.earF=1.2;X.pup=.5;X.up=1.12;X.nek=.10;X.nx=.05;X.tW=.5;X.tF=4;X.pose='alert';if(!h||!kid())return go(EYE_P.see?'watch':'lost');const c=OBJ[h.o].c,i=-Math.sign(c[0]),g=[c[0]+i*1.02,c[2]-.64];
   if(cat.pz<c[2]-.34){const a=angd(atan2(FE.p[0]-cat.px,FE.p[2]-cat.pz)-cat.yaw);X.pose='ready';X.wig=.8;if(abs(a)>.1)turnTo(cat.yaw+a,6);if((sD.r=(sD.r||0)+dt)>.55&&abs(a)<.6)return go('pounce',{sure:1})}
   else if(sT>1.3){X.pose='run';X.speed=1.5;turnTo(steer(g[0],g[1]),6)}
   else X.freeze=1;if(sT>7){h.tired=1;return go('lost')}}},
/* ---- 裏をかかれた！：雲がぽんっ、目がまんまる。空っぽの手もとを見て、羽根を見て、「やられた〜」 ---- */
gotcha:{in(d){TR.cool=2.4;TR.bout=0;for(const z of TR.z)z.n=0;cat.sit=false;AU.mew('q');MIND.pop();d.a=d.paw?.50:.26},u(){const t=sT,q=sD.a,shock=t>q&&t<q+.95;X.quickHead=1;X.earF=1.25;X.up=1.3;X.lo=1.25;X.pup=.55;X.big=shock?1.3:1;X.tW=.1;X.tE=.45;X.puf=sst(1.1,.6,t);X.mou=.27*sst(.05,.2,t)*sst(q+.95,q+.75,t);
   if(t<.30){X.pose='alert';X.arc=.22;cat.air=cat.air||{};const u=t/.30;cat.py=.70*u*(1-u);X.free=[0,1,2,3].map(i=>[(i&1?-1:1)*.15,.05,i<2?.38:-.30]);X.freeK=22;cat.spd=0}
   else if(cat.air){cat.air=null;cat.py=0;plantLand();AU.step(3)}
   if(t>=.30){X.pose='alert';X.arc=.10;X.freeze=1}
   // 手もと（または羽根）→ こちらを見て「えっ!?」→ 羽根へ
   const cy=angd(atan2(camS.p[0]-cat.px,camS.p[2]-cat.pz)-cat.yaw);
   if(t<q)X.gaze=sD.paw?(sD.at||ptIn(0,.04,.5)):FE.p;else if(shock){X.gaze=[camS.p[0],camS.p[1]-.5,camS.p[2]];if(abs(cy)>.75)turnTo(cat.yaw+cy-Math.sign(cy)*.7,8);X.ti=.10*sin((t-q)*9)}
   else{X.gaze=EYE_P.p;X.ti=.26*sst(q+.95,q+1.15,t);X.pup=.46;X.big=.2;if(abs(aF())>.4)turnTo(cat.yaw+aF(),6)}
   if(t>q+1.45){urge=.55;go(EYE_P.see?'watch':'lost')}}},
found:{in(){AU.mew('trill');spark(add(cat.headW,[0,.36,0]),4,1,[1,.85,.4],.5,.09,.6)},u(){X.pose='alert';X.freeze=1;X.gaze=EYE_P.p;X.quickHead=1;X.earF=1.25;X.up=1.2;X.lo=1.12;X.pup=.53;X.nx=.04;X.arc=.06;X.tW=.05;X.lift=.05*sin(clamp(sT/.22,0,1)*PI);if(sT>.42){urge=.8;go(TR.h?'peek':wall()?'around':dF()<1.8&&abs(aF())<.8?'crouch':'watch')}}},
/* ---- ちょいちょい ---- */
bat:{in(d){loopN++;d.i=aF()>0?0:1;d.n=0;d.c=0},u(dt){const d=dF();X.pose=cat.sit?'sit':EYE_P.p[1]>.4?'alert':'land';X.gaze=EYE_P.p;X.quickHead=1;X.pup=.48;X.earF=.9;X.tW=.5;X.tF=4;X.ti=sD.i?.15:-.15;face(4,.4);if(d<.74)X.speed=-.55;
   const T=.42,k=(sT-.12)/T,n=floor(k),u=k-n,i=(sD.i+max(0,n))%2,s=i?-1:1;if(k>0){const c=cos(cat.yaw),q=sin(cat.yaw),dx=FE.p[0]-cat.px,dz=FE.p[2]-cat.pz,lx=dx*c-dz*q,lz=dx*q+dz*c;X.free=[];X.freeK=26;const sw=sst(.35,.62,u);X.free[i]=[lerp(s*.24,clamp(lx-s*.10,-.3,.3),sw),lerp(.52,clamp(FE.p[1],.05,.75),sw),lerp(.36,clamp(lz,.3,.80),sw)];
     if(u>.72&&sD.n!==n+1){sD.n=n+1;AU.swish();if(len(sub(rig.toes[i],FE.p))<.36){FE.bat=[-s*cos(cat.yaw)*1.7+sin(cat.yaw)*1.0,1.1,s*sin(cat.yaw)*1.7+cos(cat.yaw)*1.0];AU.bell(.05);spark(FE.p,4,1,null,.7,.07,.5);sD.c++}}}
   if(!EYE_P.see&&EYE_P.hid>.3)return go('lost');
   if(abs(aF())>1.15&&sT>.15)return go('reaim',{T:.8});if(sD.c>=3&&d<1.0){grab(14);loopN=0;return go('play')}
   {const pv=MIND.mode==='think'?MIND.th:null;if(pv&&pv.lv>=2&&pv.k==='shut'&&MIND.t>.3&&u<.3)return go('perch')}
   if(n>=4||d>1.25){urge=.9;go(d<1.7&&d>.85||loopN>=2?'crouch':'watch',{T:.8,nb:loopN>=2})}}},
/* ---- なでなで ---- */
pet:{in(){cat.sit=true;cat.hold=null},u(dt){X.pose='pet';cat.sit=true;AU.purr=1;const q=sD.on?1:0;const t=sT,w=petP?clamp((petP.x-project(cat.headW)[0])/(camS.H*.12),-1,1):0;X.gaze=null;X.hy=clamp(angd(atan2(camS.p[0]-cat.px,camS.p[2]-cat.pz)-cat.yaw),-.9,.9)*.8+.12*sin(t*2.2);X.hp=.20+.05*sin(t*3);X.ti=w*.30*(cos(cat.yaw)>0?-1:1)+.10*sin(t*2.6);const b=sst(.12,.35,t);X.up=1-b;X.lo=1-b*.5;X.cur=1;X.tW=.5;X.tF=1.8;X.eb=.2;X.happy=1;
   if((sD.h=(sD.h??.2)-dt)<0){sD.h=petP?.5:1;heart(add(cat.headW,[rnd(-.1,.1),.3,0]),1)}
   if(petP)sD.off=0;else sD.off=(sD.off||0)+dt;if(sD.off>1.1&&t>1.5){urge=.2;AU.mew('happy');go('watch')}}},
};
/* 子猫と羽根の間に、床の高さで物があるか */
const wall=(p=FE.p)=>!!blocked([cat.px,.25,cat.pz],[p[0],.25,p[2]]);
function plantLand(){for(const f of feet){const h=homeOf(f),p=rig?rig.toes[feet.indexOf(f)]:h;f.x=lerp(h[0],p[0],.35);f.z=lerp(h[1],p[2],.35);f.y=0;f.sw=false;f.yaw=cat.yaw}cat.justLand=.3}
let petP=null,blinkT=2,blink=0,earT=1,tw=[0,0];
const pBuf=[];
/* つかまえた。電球は子どもが遊んだ分だけ */
let lit_=0,loopN=0,loopC=0;
function grab(n){cat.hold='paw';spark(FE.p,n,1,null,1.2,.10,.8);AU.win(caught);caught++;miss=0;if(kid())lit_++}
function brain(dt){
 now+=dt;sT+=dt;noInput+=dt;cat.justLand=max(0,(cat.justLand||0)-dt);
 /* 知覚：目に届くまで少し遅れる。隠れたら最後に見た場所を覚えている */
 const blk=!cat.hold&&blocked(cat.eyeW,FE.p);pBuf.push(FE.p.slice());if(pBuf.length>7)pBuf.shift();const P=EYE_P;
 if(blk){P.hid+=dt;P.see=P.hid<.1;if(FE.spd>.7){P.heard=min(1,P.heard+dt*3);if(Math.random()<dt*5)AU.rustle()}else P.heard=max(0,P.heard-dt)}else{P.hid=max(0,min(P.hid,.45)-dt*4);if(P.hid<=.05){P.hid=0;P.see=true;P.heard=0}}
 if(P.see){const q=pBuf[0];P.lv=mix3(P.lv,FE.v,min(1,dt*8));P.p=mix3(P.p,q,min(1,dt*22));P.last=P.p.slice()}
 track(dt);
 stim=P.see&&FE.spd>.3?min(1,stim+dt*(.4+FE.spd*.5)):max(0,stim-dt*.4);
 for(const o of OBST)o.near=false;
 full=FE.down?0:max(0,full-dt);if(full>0)stim=0;
 /* 割り込み */
 FE.flickCd-=dt;const hv=FE.spd,vs=len(FE.vs);
 if(!cat.hold&&P.see&&FE.flickCd<0&&hv>1.1&&vs>.9&&dot(FE.v,FE.vs)<-.15*hv*vs){FE.flickCd=1.1;LOG.push([+now.toFixed(2),'flick@'+ST]);
  if((ST==='chase'||ST==='crouch'&&sT<.3)&&cat.spd>.7)go('skid');else if(ST==='crouch'&&sT>.2&&reN<2)go('reaim',{T:max(.55,sD.T-sT*.5),n:(sD.n||0)+1});else if(ST==='stalk')sD.p=.45;else if(ST==='watch'&&Math.random()<.5){tw=[.5,-.5];blink=.12}}
 const near=len(sub(FE.p,cat.headW)),app=-dot(FE.v,norm(sub(FE.p,cat.headW)));
 if(!cat.hold&&P.see&&near<.75&&app>2.6&&['idle','watch','notice','stalk','nap','joy','found'].includes(ST)&&(FE.stCd||0)<0){FE.stCd=5;go('startle')}FE.stCd=(FE.stCd||0)-dt;
 if(petP&&ST!=='pet'&&!cat.air&&ST!=='play')go('pet');
 /* 覚えた物のうしろへ隠れたら、出てくるはずの側へ先回り */
 if(TR.h&&TR.h.t>.14&&!TR.h.tired&&!cat.air&&!cat.hold&&['watch','stalk','chase','skid','crouch','bat','lost','reaim','notice','found','perch','missed','joy'].includes(ST)){const b=best('hide',TR.h.o);if(b&&b.lv>=2)go('guard',{th:b})}
 mind(dt);
 /* 既定の表情 → 状態が上書き */
 X={pose:'sit',gaze:null,earF:.3,eLo:0,eRo:0,eLt:0,eRt:0,eb:0,up:1,lo:1,cur:-1,pup:.36,mou:0,ton:0,ti:0,nx:0,tW:.3,tF:1.6,tY:0,wig:0,wigR:5,speed:0,bend:0,br:1,puf:0,lift:0,roll:0,pit:0,arc:0,prl:0,spK:1};AU.purr=max(0,AU.purr-dt*1.2);
 const pr=AU.purr;STATES[ST].u(dt);
 /* まばたき */
 blinkT-=dt;if(blinkT<0){blinkT=rnd(1.6,4.8);blink=.15;if(Math.random()<.2)blinkT=.28}blink=max(0,blink-dt);const bk=blink>0&&X.up>.5&&!['crouch','pounce','startle','gotcha'].includes(ST);
 /* 体の向き */
 let yr=0;if(X.yawT!==undefined){const e=angd(X.yawT-cat.yaw);yr=clamp(e*9,-X.rate,X.rate)}cat.yv+=(yr-cat.yv)*min(1,dt*13);cat.yaw=angd(cat.yaw+cat.yv*dt);
 if(X.speed>cat.spd)cat.spd=min(X.speed,cat.spd+dt*(X.gait==='stalk'?2.2:6.5));else cat.spd=max(X.speed,cat.spd-dt*(X.brake?7:X.freeze?6:8));
 const ox=cat.px,oz=cat.pz;if(!cat.air){cat.px+=sin(cat.yaw)*cat.spd*dt;cat.pz+=cos(cat.yaw)*cat.spd*dt}
 for(const o of OBST){const dx=cat.px-o.x,dz=cat.pz-o.z,d=hypot(dx,dz)||.01;if(d<o.r){const k=(o.r-d)*min(1,dt*(cat.air?3:9));cat.px+=dx/d*k;cat.pz+=dz/d*k}}
 // おしりが箱・丸いすに めりこまないよう、すっと離れる
 if(!cat.air)for(const i of[0,1]){const q=l2w(0,-.28),o=OBJ[i],l=objL(i,[q[0],0,q[1]]),ex=o.w+.16-abs(l[0]),ez=o.d+.16-abs(l[2]);if(ex>0&&ez>0){const k=min(1,dt*7),v=md(RY(o.yaw),ex<ez?[Math.sign(l[0])*ex*k,0,0]:[0,0,Math.sign(l[2])*ez*k]);cat.px+=v[0];cat.pz+=v[2]}}
 cat.px=clamp(cat.px,-2.8,2.8);cat.pz=clamp(cat.pz,-1.8,1.2);cat.vx=cat.air?0:(cat.px-ox)/dt;cat.vz=cat.air?0:(cat.pz-oz)/dt;
 /* 姿勢ばね */
 const po=POSE[X.pose],mv=cat.moving&&!cat.air?1:0,v=cat.spd,ph=cat.phase*TAU,gal=cat.gait==='gallop'&&v>1?1:0;
 PK.forEach((k,i)=>{const s=S[k];s.t=po[i];s.w=(k==='tE'||k==='tC'?6:10)*X.spK});
 S.pit.t+=X.pit;S.arc.t+=X.arc;S.nek.t+=X.nek||0;S.tE.t+=X.tE||0;
 const br=sin(now*TAU*.42*(X.br>1?.55:1))*.5+.5;cat.breath=br*X.br*.008;S.big.t=X.big||0;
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
function feather(dt){FE.idle+=dt;FE.held=FE.down?(FE.held||0)+dt:0;
 if(!FE.down){// だれもさわっていない時も、羽根はふわふわ。ときどき自分で動いて誘う
  if(FE.demo>0){FE.demo-=dt;const t=FE.demoT+=dt,q=FE.q;let x=q[0]+sin(t*1.7)*.62,z=q[1]+cos(t*1.15)*.30,y=FH+.10+.10*abs(sin(t*3.1));if(t>3.6)x=q[0]+.5*sin(3.6*1.7)+(t-3.6)*.12;if(t>4.2){x=q[0]+.20;z=q[1]+.05;y=.22+.05*sin(t*5)}FE.t=[x,y,z];if(FE.demo<=0)FE.rest=[clamp(FE.p[0],-2.2,2.2),.62,FE.p[2]]}
  else{const r=FE.rest||(FE.rest=[1.25,.62,.75]);if(FE.idle>1.4&&!cat.hold){r[1]+=(.80-r[1])*min(1,dt*.8);const dx=r[0]-cat.px,dz=r[2]-cat.pz,d=hypot(dx,dz)||1;if(d<1.65){const sx=cat.px>0?-1:1;r[0]=clamp(r[0]+(dx/d*.4+sx*.6)*dt*.45,-2.2,2.2);r[2]=clamp(r[2]+dz/d*dt*.2,-1,1.3)}const kx=min(1,dt*1.5);r[0]+=(clamp(r[0],camS.t[0]-1.05,camS.t[0]+1.05)-r[0])*kx;r[2]+=(min(r[2],.6)-r[2])*kx}FE.t=[r[0]+.10*sin(now*.8),r[1]+.05*sin(now*1.5),r[2]+.05*sin(now*.6)];
   if(FE.idle>FE.next&&!cat.hold&&ST==='idle'){FE.demo=6.5;FE.demoT=0;FE.next=FE.idle+rnd(26,34);const s=cat.px>.2?-1:cat.px<-.2?1:rnd()<.5?1:-1;FE.q=[clamp(cat.px+s*1.15,-2,2),clamp(cat.pz+.55,.2,1)]}}}
 let tg=FE.t,k=FE.down?190:26,dmp=FE.down?25:8.5;
 if(cat.hold&&rig){const f=[sin(cat.yaw),0,cos(cat.yaw)];tg=cat.hold==='mouth'?add(mp(rig.hm,[0,-.15,.25]),[0,-.17,0]):cat.hold==='local'?mp(rig.RR,cat.lh||[0,-.12,.36]):add(cat.pawW,[f[0]*.05,.03,f[2]*.05]);if(FE.down){const pu=sub(FE.t,tg),l=len(pu);if(l>.1)tg=add(tg,mul(pu,min(.07,l*.05)/l))}k=900;dmp=60}
 if(len(FE.bat)>.05){FE.v=add(FE.v,mul(FE.bat,min(1,dt*22)));FE.bat=mul(FE.bat,1-min(1,dt*22))}
 const a=sub(mul(sub(tg,FE.p),k),mul(FE.v,dmp));FE.v=add(FE.v,mul(a,dt));const sp=len(FE.v);if(sp>8)FE.v=mul(FE.v,8/sp);FE.p=add(FE.p,mul(FE.v,dt));if(FE.p[1]<.06)FE.p[1]=.06;
 FE.spd=cat.hold?0:lerp(FE.spd,len(FE.v),min(1,dt*18));FE.vs=mix3(FE.vs,FE.v,min(1,dt*6.5));
 // 棒の先はおくれてついてくる
 const rt=add(FE.p,[.42+.10*FE.p[0],.86,.18]);FE.rod=mix3(FE.rod,rt,min(1,dt*7));
 FE.bend=mix3(FE.bend,mul(FE.v,-.16),min(1,dt*9));
 if(FE.spd>1&&(FE.trail-=dt*FE.spd)<0){FE.trail=.22;spark(FE.p,1,1,null,.12,.055,.8,-.05);if(Math.random()<.35)AU.bell(.012+.004*FE.spd)}
 if(!cat.hold&&EYE_P.hid>.3&&Math.random()<dt*3)spark(add(FE.p,[0,.15,0]),1,1,[1,.85,.45],.3,.07,.9,.7)}
