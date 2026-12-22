/* K10 ドラッグを pointercancel で中断する — 診断用
   node K10.js repeat [seeds]   同じ中断→再開を7回。cancel / up(普通に離す) / full(中断なし) を比べる
   node K10.js shuttle [seeds]  往復の途中で毎回切れる / 切れない の比較
   node K10.js states           猫の各状態の最中に中断。直後に状態が壊れないか、up と同じ結果か
   node K10.js touch            本物のタッチ(CDP): touchCancel / 2本目の指 / 手のひら（猫の上・床）
   node K10.js palmrep          手のひらが毎回触れる6回 / 触れない6回
   node K10.js repress          離れた所を押し直したときの羽根の飛び
   node K10.js img [1,2,3]              画像                                                      */
const H=require('/home/user/261207/probe-push/o17-remake/tools/harness.js');
const IMG='/home/user/261207/probe-push/o17-remake/diagnosis/img/';
const cancel=g=>g.ev(()=>{const c=document.getElementById('c');for(const t of['pointercancel','lostpointercapture'])c.dispatchEvent(new PointerEvent(t,{pointerId:1,bubbles:true}))});
const snap=g=>g.ev(()=>{const f=project(FE.p),q=project(EYE_P.p);return{t:+now.toFixed(2),st:ST,sT:+sT.toFixed(2),down:FE.down,pid,pet:!!petP,see:EYE_P.see,spd:+FE.spd.toFixed(2),stim:+stim.toFixed(2),urge:+urge.toFixed(2),fx:Math.round(f[0]),fy:Math.round(f[1]),FE:FE.p.map(v=>+v.toFixed(3)),hold:cat.hold||null,caught,miss,log:LOG.length,reN,aF:+aF().toFixed(2),hy:+S.hy.x.toFixed(2),pup:+S.pup.x.toFixed(2),nan:[cat.px,cat.pz,cat.yaw,...FE.p,urge,stim].some(v=>!isFinite(v))}});
const logs=(g,from)=>g.ev(n=>LOG.slice(n).map(a=>a.join(' ')),from);
const LIFT=1024*.055;
async function grabPos(g){ // 見えている羽根をつまむ（画面内に収める）
  const s=await snap(g);return[Math.min(1300,Math.max(60,s.fx)),Math.min(990,Math.max(60,s.fy+LIFT))]}
async function cycle(g,mode,shot){
  const [x,y]=await grabPos(g),dir=x>683?-1:1,to=[x+dir*320,Math.min(900,Math.max(620,y))];
  const a=await snap(g);await g.down(x,y);const p=await snap(g);let c=null;
  for(let i=1;i<=24;i++){
    await g.move(x+(to[0]-x)*i/24,y+(to[1]-y)*i/24);await g.step(1);
    if(i===12){if(shot)await shot('before');const b=await snap(g);if(mode==='cancel')await cancel(g);if(mode==='up')await g.up();c=await snap(g);c.jump=Math.hypot(c.fx-b.fx,c.fy-b.fy);c.stSame=b.st===c.st;if(shot)await shot('at')}
  }
  const e=await snap(g);const gap=Math.round(Math.hypot(to[0]-e.fx,to[1]-LIFT-e.fy));
  await g.step(36);const w=await snap(g),gap1=Math.round(Math.hypot(to[0]-w.fx,to[1]-LIFT-w.fy));if(mode!=='up')await g.up();await g.step(84);
  const z=await snap(g),lg=await logs(g,a.log);
  return{press:a.st,pet:p.pet,cSt:c.st,cSpd:c.spd,cDown:c.down,cPid:c.pid,jump:Math.round(c.jump),stSame:c.stSame,gap,gap1,end:z.st,urge:z.urge,aFc:c.aF,hyc:c.hy,pupc:c.pup,caught:z.caught-a.caught,flickAfter:lg.filter(l=>/flick/.test(l)&&+l.split(' ')[0]>=c.t&&+l.split(' ')[0]<=c.t+.6).length,first:(lg.find(l=>/>/.test(l)&&+l.split(' ')[0]>=a.t)||'').replace(/^([\d.]+)/,(m)=>'+'+(m-a.t).toFixed(2)),nan:z.nan,log:lg.map(l=>{const[q,r]=l.split(' ');return(q-a.t).toFixed(2)+' '+r}).join(' | ')}}
async function repeat(seeds=[1,2,3]){
  for(const mode of(process.argv[4]||'cancel,up,full').split(','))for(const seed of seeds){
    const g=await H.open({seed});await g.step(30+(seed-1)*97);console.log(`## ${mode} seed${seed}`);
    for(let n=1;n<=7;n++){const r=await cycle(g,mode);console.log(n,JSON.stringify(r))}
    console.log('err',g.errors.length);await g.close()}}
async function states(seeds=[1]){
  for(const target of(process.argv[3]||'notice,watch,stalk,chase,skid,crouch,reaim,pounce,play,pet,lost').split(','))for(const seed of seeds){const out={};
    for(const mode of(process.argv[4]||'cancel,up').split(',')){const g=await H.open({seed});await g.step(30);
      if(target==='stalk'||target==='skid'){const[x,y]=await grabPos(g);await g.down(x,y);for(let i=1;i<=6;i++){await g.move(x+10*i,y);await g.step(1)}await g.ev(t=>go(t),target);await g.step(8)} // この2つは入力だけでは届きにくいので状態を直接入れる
      else if(target==='pet'){const h=await g.ev(()=>project(cat.headW));await g.down(h[0],h[1]);await g.step(60)}
      else{const[x,y]=await grabPos(g);await g.down(x,y);let k=0,ok=false;
        for(;k<900&&!ok;k+=2){const[s,q]=await g.ev(()=>[ST,sT]);if(s===target&&q>.10){ok=true;break}
          const w=k/60;let X,Y;if(target==='chase'||target==='skid'){X=683+520*Math.sin(w*2.6);Y=760}else if(target==='lost'){const b=await g.ev(()=>project([BOX.c[0],.3,BOX.c[2]-.6]));X=k<60?x:b[0];Y=k<60?y:b[1]+LIFT}else if(target==='stalk'){X=1240+30*Math.sin(w*2);Y=640}else if(target==='reaim'){X=683+(s==='crouch'?(k%30<15?1:-1)*330:120*Math.sin(w*3));Y=800}else{X=x+90*Math.sin(w*3);Y=y}
          await g.move(X,Y);await g.step(2)}
        if(!ok){out[mode]='到達せず';await g.close();continue}}
      const b=await snap(g);if(mode==='cancel')await cancel(g);else await g.up();const c=await snap(g);await g.step(360);const z=await snap(g);
      out[mode]={b:b.st,c:c.st,down:c.down,pid:c.pid,pet:c.pet,hold:[b.hold,c.hold],fe0:b.spd,z:z.st,caught:z.caught-b.caught,nan:z.nan,log:(await logs(g,b.log)).map(l=>{const[q,r]=l.split(' ');return(q-b.t).toFixed(2)+' '+r}).join(' | ')};if(mode==='cancel')await g.up();await g.close()}
    console.log(target,'seed'+seed,out.up?'up と同一: '+(JSON.stringify(out.cancel)===JSON.stringify(out.up)):'',JSON.stringify(out.cancel));if(out.up&&JSON.stringify(out.cancel)!==JSON.stringify(out.up))console.log('   up:',JSON.stringify(out.up))}}
/* ---- 本物のタッチ ---- */
async function touchPage(seed){const g=await H.open({seed});const cdp=await g.page.context().newCDPSession(g.page);await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:true,maxTouchPoints:5});
  await g.ev(()=>{window.EV=[];for(const k of['pointerdown','pointercancel','pointerup','lostpointercapture'])window.addEventListener(k,e=>EV.push([+now.toFixed(2),k,e.pointerId,e.isTrusted,'pid='+pid,'down='+FE.down,'pet='+!!petP].join(' ')))});
  const pts=new Map();const send=async(type)=>{await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:[...pts].map(([id,[x,y]])=>({id,x,y,radiusX:id===2?40:12,radiusY:id===2?40:12}))});await g.ev(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))};
  g.pts=pts;g.tdown=async(id,x,y)=>{pts.set(id,[x,y]);await send('touchStart')};g.tmove=async(id,x,y)=>{pts.set(id,[x,y]);await send('touchMove')};const one=async(type,id)=>{const[x,y]=pts.get(id);pts.delete(id);await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:[{id,x,y}]});await g.ev(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))))}; // この Chromium では touchEnd/touchCancel に載せた点だけが終わる
  g.tup=id=>one('touchEnd',id);g.tcancel1=async id=>{const q=await g.ev(()=>pid);await g.ev(q=>{for(const t of['pointercancel','lostpointercapture'])document.getElementById('c').dispatchEvent(new PointerEvent(t,{pointerId:q,bubbles:true}))},q);await one('touchEnd',id)}; // CDP は1本だけの取り消しを出せないので合成
  g.tcancel=async()=>{pts.clear();await send('touchCancel')};
  return g}
async function touch(){
  if(!process.argv[3]){const g=await touchPage(1);await g.step(30);const[x,y]=await grabPos(g);await g.tdown(1,x,y);for(let i=1;i<=8;i++){await g.tmove(1,x-20*i,y);await g.step(1)}const b=await snap(g);await g.tcancel();const c=await snap(g);console.log('[本物の touchCancel]',JSON.stringify({b,c}));console.log((await g.ev(()=>EV)).join('\n'));await g.close()}
  for(const where of['床','猫'])for(const end of(where==='床'?['palmUp','palmCancel','finger1Up']:['palmUp','palmCancel'])){if(process.argv[3]&&!process.argv[3].split(',').includes(where+end))continue;const g=await touchPage(1);await g.step(30);const[x,y]=await grabPos(g);await g.tdown(1,x,y);
    let fx=x;const mv=async(n,dx)=>{for(let i=0;i<n;i++){fx+=dx;await g.tmove(1,fx,y);await g.step(1)}};
    await mv(16,-8);const b=await snap(g);const h=await g.ev(()=>project(cat.headW));const p=where==='猫'?[h[0],h[1]]:[1180,960];
    await g.tdown(2,...p);const d=await snap(g);let mx=0,L0=b.log;await mv(30,-4);const e=await snap(g);
    console.log(`[手のひら:${where} ${end}]`,'指x',Math.round(fx),'\n 直前',JSON.stringify(b),'\n 触れた瞬間',JSON.stringify(d),'\n 0.5秒後（1本目は動かし続け）',JSON.stringify(e));
    if(end==='palmUp')await g.tup(2);else if(end==='palmCancel')await g.tcancel1(2);else await g.tup(1);const u=await snap(g);if(end==='finger1Up')await g.step(30);else await mv(30,4);const v=await snap(g);console.log(' 手のひらが離れた',JSON.stringify(u),'\n さらに0.5秒 1本目を動かす',JSON.stringify(v),'\n LOG',(await logs(g,L0)).join(' | '));
    console.log((await g.ev(()=>EV)).join('\n'));await g.close()}
}
/* 往復の途中で毎回切れる→指の場所ですぐ押し直す（broken）と、切れない往復（whole）。指の軌跡は同じ */
async function shuttle(seeds=[1,2,3]){for(const seed of seeds)for(const mode of['whole','broken']){const g=await H.open({seed});await g.step(30);const A=[480,800],B=[900,800],t0=(await snap(g));let mx=[],fl=[];
    await g.down(...A);let held=true;
    for(let n=0;n<8;n++){const f=n%2?B:A,t=n%2?A:B,a=await snap(g);let peak=0,cutT=0;
      for(let i=1;i<=30;i++){const k=Math.min(1,i/20);await g.move(f[0]+(t[0]-f[0])*k,f[1]);
        if(mode==='broken'){if(i===10){await cancel(g);held=false;cutT=(await snap(g)).t}if(i===22){await g.up()}if(i===26){await g.down(...t);held=true}}
        await g.step(1);peak=Math.max(peak,await g.ev(()=>FE.spd))}
      const z=await snap(g),lg=await logs(g,a.log);fl.push(lg.filter(l=>/flick/.test(l)).length);mx.push([a.st+'>'+z.st,'peak'+peak.toFixed(1),z.pet?'なで誤爆':''].join(' '))}
    await g.up();const z=await snap(g);const lg=await logs(g,t0.log),c=k=>lg.filter(l=>l.includes(k)).length;console.log(`shuttle ${mode} seed${seed}`,'flick/片道',fl.join(','),'計:flick',c('flick@'),'reaim',c('>reaim'),'skid',c('>skid'),'pounce',c('>pounce'),'miss',c('>missed'),'play',c('>play'),'startle',c('>startle'),'pet',c('>pet'),'\n   ',mx.join(' / '));await g.close()}}
/* 同じ軌跡の1本指ドラッグを6回。palm=途中で手のひらが床に0.3秒触れる / none=触れない */
async function palmrep(){for(const mode of['none','palm']){const g=await touchPage(1);await g.step(30);const L0=(await snap(g)).log,out=[];
    for(let n=0;n<6;n++){const a=await snap(g);let fx=880;await g.tdown(1,fx,760);for(let i=1;i<=30;i++){fx-=12;if(i===12&&mode==='palm')await g.tdown(2,1200,940);await g.tmove(1,fx,760);if(i===28&&mode==='palm')await g.tup(2);await g.step(1)}
      const e=await snap(g);await g.tup(1);await g.step(50);const z=await snap(g),lg=await logs(g,a.log);out.push(`${n+1}: 指先と羽根のずれ${Math.round(Math.hypot(e.fx-fx,e.fy+LIFT-760))}px ${a.st}>${z.st} 飛${z.caught-a.caught} [${lg.map(l=>{const[q,r]=l.split(' ');return(q-a.t).toFixed(2)+' '+r}).join(' | ')}]`)}
    const lg=await logs(g,L0),c=k=>lg.filter(l=>l.includes(k)).length;console.log(`## ${mode} flick ${c('flick@')} skid ${c('>skid')} reaim ${c('>reaim')} chase ${c('>chase')} pounce ${c('>pounce')} play ${c('>play')}\n`+out.join('\n'));await g.close()}}
/* ---- 画像。黄=効いている指、赤=画面に付いているのに切れている指、青=手のひら ---- */
const grab=async(g,dots)=>Buffer.from((await g.page.evaluate(d=>{G.render();const c=document.getElementById('c'),o=document.createElement('canvas');o.width=c.width;o.height=c.height;const x=o.getContext('2d'),k=c.width/innerWidth;x.drawImage(c,0,0);for(const[X,Y,col,r]of d){x.beginPath();x.arc(X*k,Y*k,r*k,0,7);x.globalAlpha=.35;x.fillStyle=col;x.fill();x.globalAlpha=1;x.lineWidth=6*k;x.strokeStyle=col;x.stroke()}return o.toDataURL('image/jpeg',.85)},dots)).split(',')[1],'base64');
const Y='#ffd400',R='#ff2020',B='#2060ff';
async function img(){const pick=(process.argv[3]||'1,2,3').split(',');
  if(pick.includes('1')){const fr=[];for(const mode of['cancel','full']){const g=await H.open({seed:1});await g.step(30);const x=880,y=760,at={12:1,18:1,30:1,60:1,120:1};let fx=x;await g.down(x,y);for(let i=1;i<=120;i++){fx=x-Math.min(24,i)*18;await g.move(fx,y);await g.step(1);if(i===12&&mode==='cancel'){fr.push(await grab(g,[[fx,y,Y,26]]));await cancel(g)}else if(at[i])fr.push(await grab(g,[[fx,y,mode==='cancel'?R:Y,26]]));if(at[i])console.log(mode,i,JSON.stringify(await snap(g)))}await g.close()}H.sheet(fr,IMG+'K10_cut_vs_nocut.jpg',5,2000)}
  if(pick.includes('2')){const fr=[];const g=await H.open({seed:1});await g.step(30);for(let n=1;n<=7;n++){const x=880,y=760,a=await snap(g);let fx=x;await g.down(x,y);for(let i=1;i<=60;i++){fx=x-Math.min(24,i)*18;await g.move(fx,y);await g.step(1);if(i===12)await cancel(g);if((n===1||n===7)&&[12,30,60].includes(i))fr.push(await grab(g,[[fx,y,i===12?Y:R,26]]))}await g.up();await g.step(60);if(n===1||n===7)fr.push(await grab(g,[]));const lg=await logs(g,a.log);console.log(n,a.st,lg.map(l=>{const[q,r]=l.split(' ');return(q-a.t).toFixed(2)+' '+r}).join(' | '))}await g.close();H.sheet(fr,IMG+'K10_1st_vs_7th.jpg',4,1800)}
  if(pick.includes('3')){const fr=[];for(const where of['床','猫']){const g=await touchPage(1);await g.step(30);let[fx,y]=await grabPos(g);await g.tdown(1,fx,y);for(let i=0;i<20;i++){fx-=8;await g.tmove(1,fx,y);await g.step(1)}fr.push(await grab(g,[[fx,y,Y,26]]));const h=await g.ev(()=>project(cat.headW)),p=where==='猫'?[h[0]+20,h[1]+30]:[1200,930];await g.tdown(2,...p);
      for(let i=0;i<30;i++){fx-=8;await g.tmove(1,fx,y);await g.step(1);if(i===7||i===29)fr.push(await grab(g,[[fx,y,R,26],[...p,B,60]]))}await g.tup(2);for(let i=0;i<30;i++){fx+=8;await g.tmove(1,fx,y);await g.step(1)}fr.push(await grab(g,[[fx,y,R,26]]));console.log(where,JSON.stringify(await snap(g)));await g.close()}H.sheet(fr,IMG+'K10_palm.jpg',4,1800)}}
/* 離れた所を押し直して指は止めたまま：羽根が指に追いつくまでの秒数と、そこから一方向に引いたときの flick */
async function repress(){for(const dx of[0,60,120,250,420]){const g=await H.open({seed:1});await g.step(30);const Y=900,out=[];
  for(const drag of[0,1]){await g.ev(()=>{FE.demo=0;FE.next=1e9;FE.idle=0;FE.rest=[-1.0,.2,.8]});await g.step(80);await g.ev(()=>{FE.idle=0});const s=await snap(g),X=s.fx+dx;await g.down(X,s.fy+LIFT);const p=await snap(g);let k=0;
    if(!drag){for(;k<90;k++){await g.step(1);if(await g.ev(()=>{const a=project(FE.p),b=project(FE.t);return Math.hypot(a[0]-b[0],a[1]-b[1])<30}))break}out.push('追いつくまで'+((k+1)/60).toFixed(2)+'秒'+(p.pet?'(なで)':''))}
    else{let pk=0;for(let i=1;i<=30;i++){await g.move(Math.max(20,X-14*i),s.fy+LIFT);await g.step(1);pk=Math.max(pk,await g.ev(()=>FE.spd))}out.push('左へ一方向ドラッグ30コマ: 最大速さ'+pk.toFixed(1)+' flick='+((await logs(g,s.log)).filter(l=>/flick/.test(l)).map(l=>(l.split(' ')[0]-s.t).toFixed(2)+'秒').join(',')||'なし')+(p.pet?'(なで)':'')+' 猫'+s.st)}await g.up()}
  console.log('羽根から右へ',dx,'px の所を押す:',out.join(' / '));await g.close()}}
module.exports={H,IMG,cancel,snap,logs,grabPos,cycle,touchPage,LIFT};
if(require.main===module)(async()=>{const m=process.argv[2];if(m==='repeat')await repeat((process.argv[3]||'1,2,3').split(',').map(Number));if(m==='repress')await repress();if(m==='palmrep')await palmrep();if(m==='img')await img();if(m==='shuttle')await shuttle((process.argv[3]||'1,2,3').split(',').map(Number));if(m==='states')await states();if(m==='touch')await touch()})().catch(e=>{console.error(e);process.exit(1)});
