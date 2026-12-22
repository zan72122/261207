/* 見せ場の動画を1本撮る： node demo.js <出力.mp4> [一覧画像の頭]
 実マウスの操作（g.down / drag / move / step）だけで進める。状態は読むだけで、書き換えない。
 1) 箱に隠して左から出す：1・3・4回目 → 5回目は右から出して裏をかく
 2) 構えたら左へ逃がす：1・5回目 → 6回目は動かさずに裏をかく
 3) 小さく往復：覚えたあと → 途中でぴたっと止めて裏をかく */
const path=require('path'),H=require(path.join(__dirname,'../../tools/harness.js'));
(async()=>{const out=path.resolve(process.argv[2]||path.join(__dirname,'demo.mp4')),sh=process.argv[3],EV=+(process.env.EV||5);
 const g=await H.open({file:path.join(__dirname,'index.html'),seed:1,scale:+(process.env.SC||.5),shells:+(process.env.SH||10)}),films=[];
 const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
 const F=w=>g.ev(w=>{const q=project(w);return[Math.max(14,Math.min(innerWidth-14,q[0])),Math.max(14,Math.min(innerHeight-14,q[1]+lift()))]},w);
 const go=async(w,n)=>{const p=await F(w);if(!g.fin){await g.down(...p);await g.step(n)}else await g.drag(p[0],p[1],n)};
 const st=()=>g.ev(()=>({st:ST,sT,see:EYE_P.see,x:cat.px,z:cat.pz,hold:!!cat.hold}));
 const wait=async(f,max)=>{for(let i=0;i<max;i+=3){if(f(await st()))return true;await g.step(3)}return false};
 const cut=async(on,f)=>{if(on)g.rec(EV);await f();if(on){films.push(...g.frames);g.frames=null}};
 const free=['watch','stalk','crouch','chase','bat'];
 const say=async s=>console.log(s,await g.ev(()=>LOG.slice(-9).map(a=>a[1]).join(' ')));
 await g.step(60);
 /* 1) 箱 */
 for(let i=1;i<=5;i++){const R=[-.95,.17,.25];await go(R,20);await wait(s=>s.see&&!s.hold&&free.includes(s.st)&&s.x>-1.2,420);await g.step(8);
  await cut(i!==2,async()=>{await go([-1.72,.17,-1.14],14);await g.step(100);await go(i===5?R:[-2.45,.17,.12],8);await g.step([0,55,60,80,150,205][i])});await say('箱'+i)}
 /* 2) 構えたら逃がす */
 const lure=async()=>{const c=await st();return[cl(c.x+.95,-2.2,2.4),.17,cl(c.z+.70,-.4,1.35)]};
 for(let i=1;i<=6;i++){await wait(s=>!s.hold&&!['play','joy','fooled'].includes(s.st),420);let c=await st();if(c.x<-.7||c.x>.9){await go([c.x<0?.7:-.4,.3,.6],24);await wait(s=>Math.abs(s.x)<.75||s.hold,240);await wait(s=>!s.hold&&s.st!=='joy',420)}
  let P=await lure();await go(P,20);for(let k=0;k<50;k++){const s=await st();if(s.st==='crouch'&&s.sT<.5)break;await go([P[0]+(k&1?.10:-.10),P[1],P[2]],8)}
  await cut(i===1||i>=5,async()=>{await wait(s=>s.st==='pounce'||s.st==='crouch'&&s.sT>.75,90);const c=await st();if(i<6)await go([cl(c.x-.95,-2.4,2.4),.17,cl(c.z+.72,-.4,1.4)],8);await g.step([0,70,60,60,60,120,225][i])});await say('逃がす'+i)}
 /* 3) 往復 */
 const shake=async(n,k0=0)=>{for(let k=0;k<n;k++){await g.move(q[0]+38*Math.sin((k+k0)/60*Math.PI*5),q[1]);await g.step(1)}};let q;
 const front=async()=>{await wait(s=>!s.hold&&!['play','joy','fooled','pounce'].includes(s.st),420);const c=await st(),P=[cl(c.x,-1.2,1.2),.17,cl(c.z+.72,.3,1.25)];await go(P,20);q=await F(P)};
 await front();await shake(420);await front();await shake(300);await front();await shake(200);await say('往復');
 await front();await cut(true,async()=>{await shake(270)});await say('往復（覚えた）');
 await front();let k=0;for(;k<400;k+=4){const w=await g.ev(()=>ST==='wait'&&sD.n>2&&sD.t1>.05);if(w)break;await shake(4,k)}
 await cut(true,async()=>{await shake(28,k);await g.step(265)});await say('ぴたっ');
 console.log('コマ',films.length,'秒',(films.length*EV/60).toFixed(1),'エラー',g.errors.length,JSON.stringify(await g.ev(()=>G.MEM)));
 if(sh)for(let i=0;i*30<films.length;i++)H.sheet(films.slice(i*30,i*30+30),sh+i+'.jpg',6,2200);
 else H.video(films,out,60/EV);await g.close()})().catch(e=>{console.error(e);process.exit(1)});
