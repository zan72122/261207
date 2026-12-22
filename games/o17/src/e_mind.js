/* ============ 覚え：こちらの手口を、向きと場所で数える ============
 手口ごとに向き別の濃さ 0〜3。同じことをすると +1、ちがうことをすると −1。時間・昼寝・指が離れることでは消えない */
const MEM={};
const slot=(k,o)=>MEM[k+o]||(MEM[k+o]={s:{},last:0});
const rec=(k,o,s)=>{const m=slot(k,o);for(const q in m.s)if(+q!==s)m.s[q]=max(0,m.s[q]-1);m.s[s]=min(3,(m.s[s]||0)+1);m.last=s;return m.s[s]};
const weaken=(k,o)=>{const m=slot(k,o);for(const q in m.s)m.s[q]=max(0,m.s[q]-1)};
const best=(k,o)=>{const m=MEM[k+o];if(!m)return null;let b=null;for(const q in m.s){const v=m.s[q];if(v>0&&(!b||v>b.lv||v===b.lv&&+q===m.last))b={k,o,s:+q,lv:v}}return b};
/* 逃がす向き：「いつも左へ」も「いつも反対側へ」も覚えられるよう、両方で数えて濃い方を使う。
   s0 = 構えた時に羽根があった側（-1/0/+1）。返す s は部屋の左右 */
const dodgeBest=s0=>{const a=best('dodge',0),b=s0?best('dodgeR',0):null,B=b&&{k:'dodge',o:0,s:b.s*s0,lv:b.lv};return !a?B:!B?a:B.lv>a.lv?B:a};
const kid=()=>FE.demo<=0&&(FE.down||now-(FE.upT??-9)<1.6); // 子どもが遊んでいる間だけ（ひとりでに動く羽根では覚えない）
const OBJ=[{c:BOX.c,w:BOX.h[0],d:BOX.h[2],h:BOX.h[1]*2,yaw:BOX.yaw},{c:POUF.c,w:POUF.r[0],d:POUF.r[2],h:POUF.r[1]*2,yaw:0}];
const objL=(o,p)=>{const q=OBJ[o],m=mdT(RY(q.yaw),sub(p,q.c));return m};
const objNear=p=>{let b=0,bd=9;for(const o of[0,1]){const l=objL(o,p),d=hypot(max(0,abs(l[0])-OBJ[o].w),max(0,abs(l[2])-OBJ[o].d));if(d<bd){bd=d;b=o}}return{o:b,d:bd}};
const objOut=(o,s)=>{const c=OBJ[o].c;return s?[c[0]+s*.88,.22,c[2]+.66]:[c[0],.95,c[2]-.45]}; // 出てくるはずの所
const objWait=(o,s)=>{const c=OBJ[o].c;return s?[clamp(c[0]-s*.10,-2.6,2.6),c[2]+1.24]:[c[0]-Math.sign(c[0])*.40,c[2]+1.34]}; // 待ちぶせする所
const TR={h:null,dg:null,z:[0,1].map(i=>({i,e:0,dir:0,t:-9,c:0,amp:0,n:0,tot:0})),swing:false,still:0,place:null,quiet:0,pre:[null,null],
 cancel(){TR.h=null;TR.dg=null;for(const z of TR.z)z.n=0}};
/* 考えの雲。a=大きさ(ばね) */
const MIND={mode:'none',th:null,t:0,a:new Sp(0,13,.62),lvS:new Sp(1,7,.9),ox:new Sp(0,5,.9),oy:new Sp(0,6,.9),p:[0,1.6,0],q:null,T:0,off:0,said:0,
 vis:0,hush:0,seen:{},was:{}, // 考えていても、雲を見せるのは「考え始め」と「いざという時」だけ
 show(th,mode='think'){if(MIND.mode===mode&&MIND.th&&MIND.th.k===th.k&&MIND.th.o===th.o&&MIND.th.s===th.s){MIND.th.lv=th.lv;return}if(MIND.mode==='hit'||MIND.mode==='pop')return;
  MIND.mode=mode;MIND.th={...th};MIND.t=0;MIND.off=0;if(MIND.a.x>.2){MIND.a.x*=.55;MIND.T=0;MIND.say()}},
 say(){if(now-MIND.said>1.2){MIND.said=now;AU.think(MIND.th.lv)}},
 hit(th){const f=FR[th.k==='hide'?0:th.k==='dodge'?1:2];MIND.mode='none';MIND.show(th);MIND.mode='hit';MIND.t=0;MIND.T=th.k==='hide'?.44:th.k==='dodge'?.62:MIND.T; /* 当たった時は「出てきた・逃げた」場面から見せる */MIND.a.x=max(MIND.a.x,.7);MIND.to=f;AU.yes();const p=MIND.p||add(cat.headW,[0,.7,0]);spark(p,14,1,[1,.86,.42],1.1,.10,.9,.2)},
 /* k=1: 裏をかいた（ぱんっ、羽根が舞う） / k<1: 思いちがい・ただ逃がしただけ（ぷしゅっと しぼむ） */
 pop(k=1){if(MIND.mode==='hit'||MIND.mode==='pop'||MIND.mode==='none'&&MIND.a.x<.05)return;
  if(k<1){MIND.vis=MIND.keep=0;MIND.hush=1.2;if(MIND.a.x>.25)burst(MIND.p||cat.headW,k);return}MIND.mode='pop';MIND.t=0},
 nod(th){MIND.show(th,'think');MIND.glow=1;MIND.keep=1.1},
};
/* 壁の額：覚えた手口の絵が入る */
const FR=[[-2.40,1.99,'fish'],[-1.50,1.99,'fly'],[-1.95,1.33,'tulip']].map(([x,y,base],i)=>({x,y,base,i,th:null,flip:new Sp(0,9,.8),tilt:new Sp(0,7,.35),big:new Sp(1,11,.45),next:null,T:i*.7,gl:0}));
const frameSet=(f,th)=>{if(f.th&&th&&f.th.k===th.k&&f.th.o===th.o&&f.th.s===th.s){f.big.v+=5;f.gl=1;f.tilt.t=0;return}f.next={th};f.flip.t=1;f.big.v+=5;f.gl=th?1:0;f.tilt.t=0};
const frameLv=f=>{if(!f.th)return 3;const m=MEM[f.th.k+f.th.o],v=m&&m.s[f.th.s]||0;return f.th.k==='dodge'?max(v,MEM.dodgeR0?max(0,...Object.values(MEM.dodgeR0.s)):0):v};
function frames(dt){for(const f of FR){f.T+=dt;f.gl=max(0,f.gl-dt*.7);f.flip.u(dt);f.tilt.u(dt);f.big.u(dt);if(f.next&&f.flip.x>.5){f.th=f.next.th&&{...f.next.th};f.next=null;f.T=0;f.flip.x-=1;f.flip.t=0;
   }if(f.th&&!f.next&&frameLv(f)<=0){f.next={th:null};f.flip.t=1}}}
/* ---------- 手口の見張り（1細分ごと） ---------- */
const camHid=p=>{const b=blocked(camS.p,p);return b?(b.c===BOX.c?0:1):-1};
const awake=()=>!cat.hold&&!petP&&!['play','pet','nap','wake'].includes(ST);
let lastFx=0;
function track(dt){
 const k=kid(),T=TR,held=FE.held>.3;if(!k&&!T.h&&!T.dg){T.swing=false;T.still=0;for(const z of T.z)z.n=0;return}
 /* 1) 隠して出す：指から見て（＝画面で）箱のうしろへ入り、どちら側から出たか */
 const ho=cat.hold?-1:camHid(FE.p);
 if(ho>=0){if(!T.h||T.h.o!==ho)T.h={o:ho,t:0,c:0,out:0,pre:T.trail};T.h.t+=dt;T.h.out=0;if(EYE_P.hid>.08||!EYE_P.see)T.h.c+=dt;if(!k)T.h=null;T.dg=null;for(const z of T.z)z.n=0}
 else if(T.h){const h=T.h;h.out+=dt;if(cat.hold||!k||!awake())T.h=null;else if(h.out>.09){T.h=null;if(FE.down&&h.t>.28&&h.c>.2){const l=objL(h.o,FE.p),s=FE.p[1]>OBJ[h.o].h+.05&&abs(l[0])<OBJ[h.o].w*.85?0:l[0]<0?-1:1;T.pre[h.o]=h.pre;T.ret=2.4;outcome('hide',h.o,s)}}}
 else if((T.trT=(T.trT||0)-dt)<0){T.trT=.4;T.trail=FE.p.slice()}
 /* 2) 逃がす：構えている間に、羽根が横へ大きくはなれた。行き（逃げ）だけを数える */
 const cr=['crouch','reaim','pounce'].includes(ST);
 T.ret=max(0,(T.ret||0)-dt); // 出した後に 元の所へ戻す動きは、逃げに数えない
 if(cr&&FE.down&&held&&!T.h&&(T.dg||!T.ret)){let g=T.dg;if(!g&&ST==='crouch')g=T.dg={x:FE.p[0],z:FE.p[2],pk:0,t:0,go:0,done:false};
  if(g&&!g.done){g.t+=dt;if(!g.go){if(FE.spd<.75&&ST!=='pounce'){g.x=FE.p[0];g.z=FE.p[2]}g.s0=abs(g.x-cat.px)>.24?Math.sign(g.x-cat.px):0;if(g.cx===undefined||ST!=='pounce'){g.cx=cat.px;g.cz=cat.pz}
     if(abs(FE.p[0]-g.x)>.62&&FE.spd>1.2){g.go=dt;g.s=Math.sign(FE.p[0]-g.x)}}
    else{g.go+=dt;if(g.go>.10){g.done=true;T.dx=clamp(abs(FE.p[0]-g.cx),.75,1.15);T.dz=clamp(FE.p[2]-g.cz,.25,.85);T.ret=2.2;outcome('dodge',0,g.s,g.s0)}}}
  else if(g&&(g.re=(g.re||0)+dt)>.5&&ST!=='pounce')T.dg=null}
 else if(T.dg&&!cr){const g=T.dg;if((g.end=(g.end||0)+dt)>.25||!FE.down)T.dg=null}
 T.cool=max(0,(T.cool||0)-dt);
 /* 3) 小さく往復：折り返しの数と幅。飛び移り・大ふりは数えない */
 T.quiet=max(0,T.quiet-dt);let sw=false;
 if(FE.down&&held&&!cat.hold&&!petP&&ho<0&&ST!=='gotcha'){T.still=FE.spd<.12?T.still+dt:0;
  for(const z of T.z){const x=FE.t[z.i*2];if(abs(x-z.e)>1.2){z.e=x;z.n=0}
   if(z.dir*(x-z.e)>0||!z.dir){z.dir=z.dir||(x>z.e?1:-1);z.e=x}else if(abs(x-z.e)>.055){const am=abs(z.e-(z.pe??z.e)),iv=now-z.t,c=(z.e+(z.pe??z.e))/2;const ok=am>.09&&am<.85&&iv>.06&&iv<.55&&(z.n<2||abs(c-z.c)<.4);z.n=ok?z.n+1:0;z.c=z.n<2?c:lerp(z.c,c,.3);z.amp=z.n<2?am:lerp(z.amp,am,.3);z.pe=z.e;z.e=x;z.dir*=-1;z.t=now}
   if(now-z.t>.6)z.n=0;if(z.n>=3){sw=true;T.ax=z.i;T.amp=z.amp;T.sc=[FE.t[0],.17,FE.t[2]];T.sc[z.i*2]=z.c}}
  if(sw)T.place=T.sc.slice()}else T.still=0;
 // 誘いの ちょい揺らし（1.2秒より短い）は数えない。続けるほど濃くなる
 if(sw&&awake()&&dF()<1.08){T.bout=(T.bout||.55)+dt;if(T.bout>=(T.nx||1.2)){T.nx=T.bout+1.4;outcome('shut',0,0)}}else if(!sw){T.bout=0;T.nx=max(best('dodge',0)?.lv||0,best('dodgeR',0)?.lv||0)>=2?3:1.2} // 揺らして誘ってから逃がす子には、揺らしは前ぶれ
 T.swing=sw}
/* 結果が出た時。雲の予想と くらべる */
function outcome(k,o,s,s0=0){const cruise=awake()||ST==='pounce';if(!cruise||['idle','nap'].includes(ST)&&k!=='hide')return;
 const pv=k==='hide'?best(k,o):k==='dodge'?(TR.dg&&TR.dg.pv||dodgeBest(s0)):best(k,o);
 const n=rec(k,o,s);if(k==='dodge'&&s0)rec('dodgeR',0,s*s0);
 const th={k,o,s,lv:k==='dodge'?max(n,(dodgeBest(s0)||{lv:0}).lv):n};LOG.push([+now.toFixed(2),'覚:'+k+o+' '+s+' '+n]);
 if(k==='shut'){if(ST!=='perch')MIND.nod(th);else if(MIND.th)MIND.th.lv=th.lv;return}
 if(!pv){MIND.nod(th);return}
 const ok=pv.s===s;
 if(ok){if(pv.lv<2)MIND.nod(th);else{MIND.hit(th);if(k==='hide'&&!cat.air)go('pounce',{sure:1,quick:1});else if(k==='dodge'){if(ST==='pounce'){sD.sure=1}else if(!cat.air)go('pounce',{sure:1,quick:1})}}}
 else{if(pv.lv<2){MIND.pop(.4);return}
  frameTilt(k);if(k==='hide'){MIND.pop();if(!cat.air)go('gotcha',{at:null,fwd:th})}
  else{if(ST==='pounce')sD.guess=1;else if(!cat.air)go('pounce',{at:predPt(pv.s),guess:1,fwd:th})}}}
const frameTilt=k=>{const f=FR[k==='hide'?0:k==='dodge'?1:2];if(f.th){f.tilt.t=(f.i&1?-1:1)*.13;f.tilt.v+=3}};
const predPt=s=>{const p=[clamp(cat.px+s*(TR.dx||1),-2.7,2.7),.12,clamp(cat.pz+(TR.dz??.55),-.5,1.55)];for(const o of OBST){const dx=p[0]-o.x,dz=p[2]-o.z,d=hypot(dx,dz);if(d<o.r-.1){p[0]=o.x+dx/d*(o.r-.1);p[2]=o.z+dz/d*(o.r-.1)}}return p};
/* いま雲に出すべき予想。出せるのは「動く前」だけ */
function foresee(){if(!kid()||cat.hold||petP||['play','pet','startle','gotcha','idle','wake','nap'].includes(ST))return null;
 if(ST==='pounce')return MIND.mode==='think'?MIND.th:null;
 if(TR.h&&TR.h.t>.1)return best('hide',TR.h.o);
 const act=['watch','stalk','crouch','reaim','bat','chase','perch','notice','found'].includes(ST);if(!act)return ST==='guard'||ST==='lost'?MIND.mode==='think'&&MIND.th.k==='hide'?MIND.th:null:null;
 const sh=best('shut',0),d=dF(),dm=max(best('dodge',0)?.lv||0,best('dodgeR',0)?.lv||0);if(sh&&!(dm>=2&&dm>=sh.lv&&(TR.bout||0)<3.4&&ST!=='perch')&&(TR.swing||ST==='perch'||TR.quiet<=0&&sh.lv>=2&&TR.still>.35&&TR.place&&hypot(FE.p[0]-TR.place[0],FE.p[2]-TR.place[2])<.55)&&d<(ST==='perch'?1.6:1.12))return sh;
 const n=objNear(FE.p),hi=best('hide',n.o),nr=hi&&(n.d<.62||TR.pre[n.o]&&hypot(FE.p[0]-TR.pre[n.o][0],FE.p[2]-TR.pre[n.o][2])<.45);
 let dg=null;if(ST==='crouch'||ST==='reaim'||(ST==='watch'||ST==='bat'||ST==='stalk')&&d<2.1&&urge>.3){const x=TR.dg&&!TR.dg.go?TR.dg.x:FE.p[0],s0=abs(x-cat.px)>.24?Math.sign(x-cat.px):0;dg=dodgeBest(s0);if(dg&&s0===dg.s)dg=null;if(TR.dg&&!TR.dg.go&&dg)TR.dg.pv={...dg};if(TR.cool>0)dg=null}
 if(nr&&(!dg||hi.lv>=dg.lv))return hi;return dg}
/* いざという時：この間は雲を出しておく */
const crit=()=>!!TR.h||['crouch','reaim','pounce','guard','perch','peek'].includes(ST);
function mind(dt){const M=MIND;M.t+=dt;M.T+=dt;M.glow=max(0,(M.glow||0)-dt*1.2);for(const q of['keep','hush','vis'])M[q]=max(0,(M[q]||0)-dt);let a=0;const key=()=>M.th.k+M.th.o+M.th.s;
 if(M.mode==='hit'){a=ST==='pounce'?.72:1;if(M.t>1.25){M.mode='none';M.a.x=0;M.a.v=0;a=0;const f=M.to;frameSet(f,M.th);spark([f.x,f.y,-2.25],10,1,[1,.86,.42],.7,.10,.9,.1);AU.bell(.05)}}
 else if(M.mode==='pop'){a=1.35;if(M.t>.13){M.mode='none';M.a.x=0;M.a.v=0;a=0;burst(M.p||cat.headW)}}
 else{const w=foresee();if(w){if(M.keep<=0||w.k===M.th?.k)M.show(w);M.off=0;if(crit()||M.keep>0)M.vis=max(M.vis,.4);else if(M.vis<=0&&now-(M.seen[key()]??-99)>9)M.vis=1.9;
    if(M.vis>0){a=ST==='pounce'?.5:1;M.seen[key()]=now}}
  else if(ST==='nap'&&sT>3&&sT<17){const l=['hide0','hide1','dodge0','shut0'].map(k=>best(k.slice(0,-1),+k.slice(-1))).filter(Boolean);if(l.length){const q=l[floor(now/6)%l.length];M.show({...q,lv:min(q.lv,1.6)},'dream');a=.8}}
  else if(M.keep>0&&M.mode==='think')a=1;else if(M.mode!=='none'&&(M.off+=dt)<.25&&M.a.t>0&&!['play','joy','pet','gotcha'].includes(ST))a=1;
  if(M.hush>0)a=0;if(!a&&M.a.x<.04){M.a.x=0;M.a.v=0;if(!w)M.mode='none'}}
 if(a>0&&M.a.t<=0&&M.a.x<.12){M.T=0;M.p=null;M.a.x=.05;M.a.v=0;M.lvS.x=min(M.was[key()]??M.th.lv,M.th.lv);M.lvS.v=0;if(M.mode==='think')M.say()}if(a>0&&M.mode==='think')M.was[key()]=M.th.lv;
 M.a.t=a;M.a.u(dt);if(M.th)M.lvS.t=M.th.lv;M.lvS.u(dt)}
function burst(p,k=1){if(k<1){AU.noise(0,.14,.03,620,.8);for(let i=0;i<5&&parts.length<228;i++){const a=rnd(TAU);parts.push({p:add(p,[cos(a)*.16,sin(a)*.10,.05]),v:[cos(a)*rnd(.2,.5),rnd(.15,.45),rnd(-.1,.2)],k:5,c:[1,1,1],s:rnd(.05,.08),l:rnd(.4,.6),t:0,r:0,w:0,g:.05})}return}
 AU.pop();for(let i=0;i<13&&parts.length<228;i++){const a=rnd(TAU);parts.push({p:add(p,[cos(a)*.34,sin(a)*.22,.05]),v:[cos(a)*rnd(.5,1.5),sin(a)*rnd(.4,1.1)+.35,rnd(-.2,.5)],k:5,c:[1,1,1],s:rnd(.07,.14),l:rnd(.55,.9),t:0,r:0,w:0,g:.1})}
 for(let i=0;i<22&&parts.length<228;i++){const a=rnd(TAU),f=i%2;parts.push({p:add(p,[cos(a)*.2,sin(a)*.15,.08]),v:[cos(a)*rnd(.5,1.7),rnd(.5,2.1),rnd(-.2,.7)],k:f?4:3,c:f?[[1,.45,.64],[.32,.78,.88],[1,.78,.32],[.74,.55,.95],[.54,.86,.56]][i%5]:[[1,.72,.80],[1,.86,.60],[.80,.88,1]][i%3],s:f?rnd(.09,.13):rnd(.05,.08),l:rnd(1.8,2.8),t:0,r:rnd(TAU),w:rnd(-3,3),g:1.15})}}
