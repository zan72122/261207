/* 見せ場の動画を1本作る: node demo.js <出力.mp4> [一覧.jpg]
 実マウス操作（down/drag/move/up/step）だけで進め、状態は読むだけ。待ち時間の長い所は録画を止めてつなぐ。約29秒
 描画が重い時は PART=1 / 2 / 3 を付けると、同じ操作のまま その節（かくす / にがす / ふりふり）だけを録画する（1回の実行が短くなる） */
const H=require('/home/user/261207/probe-push/o17-remake/tools/harness.js'),path=require('path');
(async()=>{const[,,out='demo.mp4',sheetOut]=process.argv,EV=+(process.env.EV||6),films=[];const g=await H.open({file:path.join(__dirname,'index.html'),seed:+(process.env.SEED||1),shells:8});
 const PART=+(process.env.PART||0);let cur=1;const on=()=>{if(!g.frames&&(!PART||PART===cur))g.rec(EV)},off=()=>{if(g.frames){films.push(...g.frames);g.frames=null}};
 const F=w=>g.ev(w=>{const q=project(w);return[Math.max(12,Math.min(innerWidth-12,q[0])),Math.max(12,Math.min(innerHeight-12,q[1]+lift()))]},w);
 const go=async(w,n)=>{const p=await F(w);if(!g.fin){await g.down(...p);await g.step(n)}else await g.drag(p[0],p[1],n)};
 const st=()=>g.ev(()=>({st:ST,sT,see:EYE_P.see,x:cat.px,z:cat.pz,m:MIND.mode,k:MIND.th&&MIND.th.k,lv:MIND.th?MIND.th.lv:0,mt:MIND.t,w:sD.w||0}));
 const wait=async(f,max=600)=>{for(let i=0;i<max;i+=3){if(f(await st()))return true;await g.step(3)}return false};
 const free=['watch','stalk','crouch','chase','bat'];
 /* 1) 箱にかくして、いつも左から出す */
 const R=[-1.0,.17,.25],B=[-1.72,.17,-1.14],L=[-2.40,.17,.15];
 await g.step(40);
 for(let i=1;i<=4;i++){if(i<3)on();else off();await go(R,20);if(i>=3)await wait(s=>free.includes(s.st)&&s.see,420);on();await g.step(i<3?26:34);await go(B,14);await wait(s=>s.st==='guard'&&s.w>(i===4?1.5:.5)||i<3&&s.st==='lost'&&s.mt>.9&&(i>1?s.m==='think':1),i<3?110:200);
  if(i<4){await go(L,8);await g.step(i<3?66:20);if(i===3){await wait(s=>s.m==='none',160);await g.step(60)}}
  else{/* 裏をかいて右から */await go(R,8);await wait(s=>s.st==='gotcha'&&s.sT===undefined,60);await g.step(50)}}
 off();cur=2;
 /* 2) 構えたら左へ逃がす */
 const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),side=async s=>{const c=await st();return[cl(c.x+.95*s,-2.6,2.6),.17,cl(c.z+.66,-.3,1.35)]};
 const lure=async()=>{for(let k=0;k<30&&(await st()).x<-.2;k++)await go([1.0+(k&1?.2:-.2),.3,.75],12);let P=await side(1);await go(P,20);for(let k=0;k<60;k++){const s=await st();if(s.st==='crouch'||s.st==='pounce')break;await go([P[0]+(k&1?.13:-.13),P[1],P[2]],8)}};
 const dl=()=>g.ev(()=>{const b=best('dodge',0);return b?b.lv:0});
 for(let i=1,hit=0;i<=8;i++){off();await lure();const lv=await dl();if(lv)on();
  if(hit){await wait(s=>s.st==='gotcha',260);await g.step(86);break} // さいごは うごかさない
  await g.step(lv>=2?56:34);await go(await side(-1),8);if(lv>=2){hit=await wait(s=>s.st==='play',110);await g.step(60)}else await g.step(lv?34:10);
  off();await wait(s=>['watch','stalk','chase'].includes(s.st),560)}
 off();cur=3;
 /* 3) 小さく ふりふり */
 const shake=async(q,n,f)=>{for(let k=0;k<n;k++){await g.move(q[0]+38*Math.sin(k/60*Math.PI*5),q[1]);await g.step(1);if(k%6===0&&f&&f(await st()))return true}return false};
 await wait(s=>free.includes(s.st),400);let c=await st();let P=[cl(c.x,-1.4,1.6),.17,cl(c.z+.85,-.3,1.35)];await go(P,16);let q=await F(P);
 await shake(q,900,s=>s.st==='perch'&&s.w>1.7);on();await shake(q,260,s=>s.st==='play');await shake(q,70);off();await shake(q,500,s=>s.st==='perch'&&s.w>.4);on();await shake(q,55);/* ぴたっと止める */await g.step(150);off();
 if(sheetOut)H.sheet(films.filter((_,i)=>i%6===0),path.resolve(sheetOut),8,2400);
 H.video(films,path.resolve(out),60/EV);console.log('秒',(films.length*EV/60).toFixed(1),'MEM',await g.ev(()=>JSON.stringify(MEM)),'errors',g.errors.length);await g.close()})().catch(e=>{console.error(e);process.exit(1)});
