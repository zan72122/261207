/* K11「放置から操作に戻る」診断。 使い方: node K11.js <mode> [seed]
   natural : 自動の誘いあり。遊ぶ→放置(昼寝まで)→戻る を6回
   nodemo  : 自動の誘いだけ止める(FE.next=1e9)。同じ手口を6回（昼寝+3秒の同じ条件）
   long    : 一度も触らず/一度触って 600秒放置。誘いで起きた遊びの数と、羽根の画面外の割合
   stat    : natural/nodemo を種を変えて数多く（第3引数 1=誘いあり 0=なし）
   keep    : miss などが昼寝・無人の誘いをまたいで残るか
   offwhy  : 羽根が画面外になる理由の切り分け
   stuck   : 箱の裏で寝た猫が、どこを振れば起きるか
   short   : 触る→N秒だけ離れる→戻る（N=3,10,20,30,60）
   hold    : 押したまま指を止めて放置 / 昼寝中になでる
   shot / shot2 : 画像（1回目と6回目の戻り / 放置中の画面） */
const H=require('/home/user/261207/probe-push/o17-remake/tools/harness.js');
const mode=process.argv[2]||'nodemo',seed=+(process.argv[3]||1);
const IMG='/home/user/261207/probe-push/o17-remake/diagnosis/img/';
const OUT=(...a)=>console.log(...a);
/* 戻り操作: (cx,cy) を押し、x=cx+amp*sin(1.2πt) で sec 秒。1step ごとに実マウス */
async function comeback(g,{cx,cy=760,amp=150,sec=6,stopAt=null,onStep=null}){
  const t0=await g.ev(()=>now);const n0=await g.ev(()=>LOG.length);
  await g.down(cx,cy);let i=0;
  for(;i<sec*60;i++){if(i%2===0)await g.move(cx+amp*Math.sin(1.2*Math.PI*i/60),cy);await g.step(1);if(onStep)await onStep(i);if(stopAt&&await g.ev(stopAt))break}
  const r=await g.ev(([t0])=>LOG.filter(a=>a[0]>=t0-.001).map(a=>[+(a[0]-t0).toFixed(2),a[1]]),[t0]);
  return r}
const first=(r,re)=>{const a=r.find(x=>re.test(x[1]));return a?a[0]:null};
/* 放置。stop が真になるまで。途中の記録をとる */
async function away(g,max,stop="ST==='nap'&&sT>3"){
  return g.ev(([max,stop])=>{const f=new Function; const chk=eval('(()=>('+stop+'))');const n0=now,c0=caught,i0=LOG.length,L0=now;let off=0,offMax=0,cur=0,steps=0,offIdle=0,idleN=0,vis=0;const acc={};let demo=0,dprev=0;
    while(now-n0<max&&!chk()){G.step(1);steps++;const p=project(FE.p),o=p[0]<0||p[0]>camS.W||p[1]<0||p[1]>camS.H;if(o){off++;cur++;offMax=Math.max(offMax,cur)}else cur=0;if(FE.demo>0&&dprev<=0)demo++;dprev=FE.demo;acc[ST]=(acc[ST]||0)+1/60}
    const ev=LOG.filter(a=>a[0]>L0).map(a=>a[1]);const cnt=re=>ev.filter(e=>re.test(e)).length;
    return{sec:+(now-n0).toFixed(1),end:ST,offPct:+(100*off/steps).toFixed(1),offMaxSec:+(offMax/60).toFixed(1),demo,caught:caught-c0,pounce:cnt(/>pounce/),missed:cnt(/>missed/),bat:cnt(/>bat/),crouch:cnt(/>crouch/),chase:cnt(/>chase/),flick:cnt(/^flick/),reaim:cnt(/>reaim/),nap:cnt(/>nap/),lost:cnt(/>lost/),st:Object.fromEntries(Object.entries(acc).map(([k,v])=>[k,+v.toFixed(0)]))}},[max,stop])}
const snap=g=>g.ev(()=>({cat:[+cat.px.toFixed(2),+cat.pz.toFixed(2)],catS:project(cat.headW).slice(0,2).map(Math.round),FE:FE.p.map(v=>+v.toFixed(2)),FEs:project(FE.p).slice(0,2).map(Math.round),noInput:+noInput.toFixed(1),urge:+urge.toFixed(2),stim:+stim.toFixed(2),miss,caught,see:EYE_P.see,hidS:+EYE_P.hid.toFixed(1),bulbs:bulb.filter(v=>v>.5).length,full:+full.toFixed(1)}));
const side=(s)=>s.catS[0]>683?320:1046; // 猫の反対側を押す（猫の上だとなでるになる）
(async()=>{
 const g=await H.open({seed});
 if(mode==='natural'||mode==='nodemo'){
  await g.down(1046,760);await g.step(30);await g.up();
  
  for(let k=1;k<=6;k++){
   if(mode==='nodemo')await g.ev(()=>{FE.next=1e9;FE.demo=0});
   const a=await away(g,400);const s=await snap(g);const cx=side(s);
   const eyes=[];const r=await comeback(g,{cx,sec:9,onStep:async i=>{if(i%6===0&&i<150)eyes.push(await g.ev(()=>[+S.up.x.toFixed(2)]))}});
   const s2=await snap(g);
   OUT(JSON.stringify({k,away:{sec:a.sec,end:a.end,demo:a.demo,caught:a.caught,off:a.offPct,offMax:a.offMaxSec},before:s,press:cx,wake:first(r,/>wake/),notice:first(r,/>notice/),watch:first(r,/>watch/),act:first(r,/>(chase|crouch|bat|stalk)/),actName:(r.find(x=>/>(chase|crouch|bat|stalk)/.test(x[1]))||[])[1],pounce:first(r,/>pounce/),play:first(r,/>play/),eyeOpen:eyes.findIndex(e=>e[0]>.8)*.1,gained:s2.caught-s.caught,end:s2,flow:r.map(x=>x.join(' ')).join(' | ')}));
   await g.up()}
 }
 if(mode==='stat'){ // 数を増やすための近道: ページ内で PointerEvent を送る（実マウスの nodemo/natural と同じ経路）。種 seed..seed+3、各6回
  await g.close();const tot=[];
  for(const demoOn of (process.argv[4]?[+process.argv[4]]:[0,1]))for(let sd=seed;sd<seed+4;sd++){const q=await H.open({seed:sd});
   const rs=await q.ev(demoOn=>{const pe=(t,x,y)=>cv.dispatchEvent(new PointerEvent(t,{pointerId:7,clientX:x,clientY:y,bubbles:true,cancelable:true}));
    const out=[];pe('pointerdown',1046,760);G.step(30);pe('pointerup',1046,760);
    for(let k=1;k<=6;k++){let n0=now,dm=0,pv=0,c0=caught;while(now-n0<500&&!(ST==='nap'&&sT>3)){if(!demoOn)FE.next=1e9;G.step(1);if(FE.demo>0&&pv<=0)dm++;pv=FE.demo}
     const aw=+(now-n0).toFixed(0),cA=caught-c0,h=project(cat.headW),cx=h[0]>683?320:1046,pf=project(FE.p),t0=now,c1=caught;let hid=0;
     const cp=[+cat.px.toFixed(2),+cat.pz.toFixed(2)],pet=onCat(cx,760);
     pe('pointerdown',cx,760);for(let i=0;i<480;i++){pe('pointermove',cx+150*Math.sin(1.2*Math.PI*i/60),760);G.step(1);if(!EYE_P.see)hid++}pe('pointerup',cx,760);
     const ev=LOG.filter(a=>a[0]>t0+.004).map(a=>[+(a[0]-t0).toFixed(2),a[1]]),f=re=>{const a=ev.find(e=>re.test(e[1]));return a?a[0]:null};
     out.push({k,aw,dm,cA,cat:cp,feOff:pf[0]<0||pf[0]>1366,wake:f(/>wake/),notice:f(/>notice/),watch:f(/>watch/),act:f(/>(chase|crouch|bat|stalk)/),pounce:f(/>pounce/),got:caught-c1,hidPct:Math.round(hid/4.8),pet,first4:ev.filter(e=>!/^(act|flick)/.test(e[1])).slice(0,5).map(e=>e[1].split('>')[1]).join('>')})}
    return out},demoOn);
   for(const r of rs)OUT(JSON.stringify({demoOn,sd,...r}));await q.close()}return}
 if(mode==='stuck'){ // 箱の裏(-1.5,-1.37)で寝た猫: 振る場所ごとに起きるか（位置だけ代入、10秒）／さわらず600秒で自分から出てくるか
  const r=await g.ev(()=>{const pe=(t,x,y)=>cv.dispatchEvent(new PointerEvent(t,{pointerId:7,clientX:x,clientY:y,bubbles:true,cancelable:true}));const o=[];
   const lay=()=>{cat.px=-1.5;cat.pz=-1.37;cat.hold=null;FE.demo=0;FE.next=1e9;FE.rest=[.05,.17,-.61];FE.p=[.05,.17,-.61];FE.v=[0,0,0];stim=0;G.go('nap');for(let i=0;i<240;i++){FE.next=1e9;FE.idle=0;G.step(1)}};
   for(const[x,y]of[[1046,760],[1046,860],[683,860],[683,700],[683,500],[320,860],[320,500],[1046,500],[320,620]]){lay();const st0=ST,pet=onCat(x,y),t=now;pe('pointerdown',x,y);for(let i=0;i<600;i++){pe('pointermove',x+120*Math.sin(1.2*Math.PI*i/60),y);G.step(1)}pe('pointerup',x,y);o.push({at:[x,y],st0,pet,ev:LOG.filter(a=>a[0]>t+.004&&!/^(act|flick)/.test(a[1])).slice(0,3).map(a=>(a[0]-t).toFixed(1)+' '+a[1])});G.step(60)}
   lay();FE.next=FE.idle+9;const t=now;G.step(36000);o.push({noTouch600:LOG.filter(a=>a[0]>t+.004&&!/^(act|flick)/.test(a[1])).slice(0,8).map(a=>(a[0]-t).toFixed(1)+' '+a[1]),cat:[cat.px,cat.pz]});return o});for(const x of r)OUT(JSON.stringify(x))}
 if(mode==='keep'){ // 覚えの持ち越し: 子が空振りを2回させた後に放置→昼寝。miss などが残るか
  for(const demoOn of [0,1]){const q=demoOn?await H.open({seed}):g;
   OUT(JSON.stringify(await q.ev(demoOn=>{const pe=(t,x,y)=>cv.dispatchEvent(new PointerEvent(t,{pointerId:7,clientX:x,clientY:y,bubbles:true,cancelable:true}));const s=()=>({now:+now.toFixed(1),ST,urge:+urge.toFixed(2),stim:+stim.toFixed(2),miss,caught,reN,bored:+bored.toFixed(2),bulbs:bulb.filter(v=>v>.5).length,petals:+petals.toFixed(1)});
    const o=[];miss=2;o.push(['空振り2回直後とみなす(miss=2を代入)',s()]);pe('pointerdown',1046,760);G.step(30);pe('pointerup',1046,760);const n0=now;let seen=0,pet8=0;
    while(now-n0<500&&!(ST==='nap'&&sT>3)){if(!demoOn)FE.next=1e9;G.step(1)}o.push(['昼寝+3秒',s()]);while(now-n0<600){if(!demoOn)FE.next=1e9;G.step(1);if(petals>0)pet8=1}o.push(['600秒放置後',s(),'無人で花びら',pet8]);return{demoOn,o}},demoOn)));if(demoOn)await q.close()}
 }
 if(mode==='offwhy'){ // 羽根が画面外になる理由: 画面外の瞬間だけ、カメラ距離を 5.05 に戻した場合・奥行きを 0.3 にした場合でも外かを数える
  const r=await g.ev(()=>{let n=0,off=0,far=0,zz=0,down=0,sum=[0,0,0];const by={};for(let i=0;i<36000;i++){G.step(1);n++;const p=project(FE.p);if(p[0]<0||p[0]>camS.W||p[1]<0||p[1]>camS.H){off++;by[ST]=(by[ST]||0)+1;sum[0]+=Math.abs(FE.p[0]-camS.t[0]);sum[1]+=FE.p[2];sum[2]+=camS.d.x;
     const vp=camS.vp;const x=camS.t[0],d=5.05,P=[x*.82,camS.y.x-.22+.27*d,d],T=[x,camS.y.x,-.05];camS.vp=mm(persp(camS.f,camS.asp,.3,40),look(P,T,[0,1,0]));let q=project(FE.p);if(q[0]<0||q[0]>camS.W)far++;camS.vp=vp;q=project([FE.p[0],FE.p[1],.3]);if(q[0]<0||q[0]>camS.W)zz++}}
    return{offPct:+(100*off/n).toFixed(1),by,avgDx:+(sum[0]/off).toFixed(2),avgZ:+(sum[1]/off).toFixed(2),avgCamD:+(sum[2]/off).toFixed(2),stillOffIfCam505:+(far/off).toFixed(2),stillOffIfZ03:+(zz/off).toFixed(2)}});OUT(seed,JSON.stringify(r))}
 if(mode==='long'){
  await g.close();
  for(const [w,h] of [[1366,1024],[800,600]])for(const touch of [0,1]){const q=await H.open({seed,w,h});if(touch){await q.down(w*.76,h*.74);await q.step(30);await q.up()}
   const a=await away(q,600,'false');OUT(JSON.stringify({w,h,touch,...a,after:await snap(q)}));
   if(w===1366&&!touch)OUT('LOG '+(await q.ev(()=>LOG.filter(a=>!/^act/.test(a[1])).slice(0,60).map(a=>a.join(' ')).join(' | '))));
   await q.close()}return}
 if(mode==='short'){
  for(const N of [3,10,20,30,60]){await g.close;const q=N===3?g:await H.open({seed});
   await comeback(q,{cx:1046,sec:9});await q.up();const a=await away(q,N,'false');const s=await snap(q);const st=await q.state();const r=await comeback(q,{cx:side(s),sec:7});
   OUT(JSON.stringify({N,stateAtReturn:st.st,cat:s.catS,FEs:s.FEs,demo:a.demo,caughtAway:a.caught,notice:first(r,/>notice/),watch:first(r,/>watch/),act:first(r,/>(chase|crouch|bat|stalk)/),pounce:first(r,/>pounce/),flow:r.map(x=>x.join(' ')).join(' | ')}));await q.up();await q.close()}return}
 if(mode==='hold'){
  await g.down(1046,760);await g.step(30);const a=await away(g,120,"ST==='nap'&&sT>3");OUT('押したまま静止',JSON.stringify({sec:a.sec,end:a.end,demo:a.demo,st:a.st}),JSON.stringify(await snap(g)),await g.ev(()=>FE.down));
  await g.up();
  for(let k=1;k<=5;k++){await g.ev(()=>{FE.next=1e9;FE.demo=0});await away(g,400);const s=await snap(g);const t0=await g.ev(()=>now);await g.down(s.catS[0],s.catS[1]);const st=[];for(let i=0;i<120;i++){await g.move(s.catS[0]+20*Math.sin(i/6),s.catS[1]);await g.step(1)}
   const r=await g.ev(t0=>LOG.filter(a=>a[0]>=t0).map(a=>(a[0]-t0).toFixed(2)+' '+a[1]).join(' | '),t0);await g.up();const r2=await g.ev(()=>{const t=now;G.step(300);return LOG.filter(a=>a[0]>=t).map(a=>(a[0]-t).toFixed(2)+' '+a[1]).join(' | ')});OUT('昼寝中になでる',k,r,'／離した後',r2)}
 }
 if(mode==='shot'){ // 上段=1回目の戻り、下段=6回目の戻り（実マウス、誘いは止める）。箱と座布団に隠れない手前(y=860)で振る
  await g.down(1046,860);await g.step(30);await g.up();const fr=[];const at=[0,24,60,96,132,180];const tmpf='/tmp/claude-0/s/818019334918/scratchpad/k11/_.jpg';
  const cap=async()=>{await g.quality(.5,12);await g.sheet(tmpf,{n:1,cols:1,width:680});fr.push(require('fs').readFileSync(tmpf))};
  for(let k=1;k<=6;k++){await away(g,400,"(FE.next=1e9,ST==='nap'&&sT>3)");const s=await snap(g);const cx=side(s);const sh=k===1||k===6;
   const r=await comeback(g,{cx,cy:860,amp:120,sec:8,onStep:async i=>{if(sh&&at.includes(i))await cap()}});const s2=await snap(g);OUT(JSON.stringify({k,cat:s.cat,FEs:s.FEs,press:cx,got:s2.caught-s.caught,flow:r.map(x=>x.join(' ')).join(' | ')}));await g.up()}
  H.sheet(fr,IMG+'K11_return_1st_vs_6th.jpg',6,2040);
 }
 if(mode==='shot2'){ // 放置中の画面: 昼寝の全景 / 羽根が画面外 / 無人の誘いで捕まえる / 箱の裏で寝て起きない
  const fr=[];const tmpf='/tmp/claude-0/s/818019334918/scratchpad/k11/_2.jpg';const cap=async(q,l)=>{await q.quality(.5,12);await q.sheet(tmpf,{n:1,cols:1,width:680});fr.push(require('fs').readFileSync(tmpf));OUT(l,JSON.stringify({st:(await q.state()).st,...await snap(q)}))};
  await away(g,600,"FE.demo>0&&ST==='pounce'&&caught>0");await cap(g,'無人の誘いに飛びつく');
  await away(g,600,"ST==='play'&&sT>1.2");await cap(g,'無人で捕まえて遊ぶ');
  await away(g,900,"petals>3&&petals<5");await cap(g,'無人で花びら(8回目)');
  await away(g,600,"ST==='idle'&&sT>14&&(()=>{const p=project(FE.p);return p[0]<-60||p[0]>camS.W+60})()");await cap(g,'羽根が画面外の待機');
  await g.close();const q=await H.open({seed:2}); // stat の seed=2・誘いなしを k=4 まで再演し、5回目の昼寝（箱の裏）を実マウスで起こせるか見る
  await q.ev(()=>{const pe=(t,x,y)=>cv.dispatchEvent(new PointerEvent(t,{pointerId:7,clientX:x,clientY:y,bubbles:true,cancelable:true}));pe('pointerdown',1046,760);G.step(30);pe('pointerup',1046,760);
   for(let k=1;k<=5;k++){let n0=now;while(now-n0<500&&!(ST==='nap'&&sT>3)){FE.next=1e9;G.step(1)}if(k===5)break;const h=project(cat.headW),cx=h[0]>683?320:1046;pe('pointerdown',cx,760);for(let i=0;i<480;i++){pe('pointermove',cx+150*Math.sin(1.2*Math.PI*i/60),760);G.step(1)}pe('pointerup',cx,760)}});
  await cap(q,'物の裏で昼寝');const hd=[];
  const r=await comeback(q,{cx:1046,sec:8,onStep:async i=>{if(i%60===30)hd.push(await q.ev(()=>[+EYE_P.heard.toFixed(2),+stim.toFixed(2),+FE.spd.toFixed(1)]))}});await cap(q,'8秒振った後: '+JSON.stringify(r)+' heard/stim/spd '+JSON.stringify(hd));await q.up();await q.close();
  H.sheet(fr,IMG+'K11_away_screen.jpg',3,1500);return}
 if(g.errors.length)OUT('ERR',g.errors.slice(0,3));
 await g.close()})();
