/* 共通操作（どの版にも同じ指の動きを与える）。猫の位置は戻さず、子どもが続けて遊ぶ形。
 node common_ops.js <index.html> <hide|dodge|shuttle|near|still> [seed=1] [出力mp4] [録画する回: 例 1,4,5,6（既定 全部）]
  hide   : 羽根を箱の右前で見せる→箱の裏に隠す(1.5秒)→左から出す を5回。6回目だけ右から出す（裏をかく）
  dodge  : 猫の右前でゆらす→お尻をふって構えたら左へ逃がす を5回。6回目だけ動かさない（裏をかく）
  shuttle: 猫の正面で小さく左右に往復 9秒→右へさっと逃がす を3回。4回目は往復の途中でぴたっと止める（裏をかく）
  near   : 画面の手前で遊ぶ（近くで構えた時の写り方を見る。仕上げ用）
  still  : 逃がすを4回覚えさせてから、ほとんど動かさない（空振りが続きすぎないかを見る。仕上げ用）
 出力: 各回の状態の流れ・捕獲数。録画は 12fps（recEvery=5）。録画なしなら1操作 数十秒以内。 */
const H=require('./harness.js');
(async()=>{const[,,file,op,seed='1',out,reps]=process.argv,sel=reps?reps.split(',').map(Number):null;
 const g=await H.open({file:require('path').resolve(file),seed:+seed});if(process.env.MEAS)await require('./measure_hook.js')(g);if(process.env.HZ)await g.ev(hz=>{const s=G.step;G.step=(n,dt=1/60)=>{const k=hz/60;if(k>=1)s(n*k,dt/k);else{G.__a=(G.__a||0)+n*k;const m=Math.floor(G.__a+1e-6);G.__a-=m;s(m,dt/k)}}},+process.env.HZ); // HZ=120 / 30: 更新間隔を変える
 const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
 const F=w=>g.ev(w=>{const q=project(w);return[Math.max(12,Math.min(innerWidth-12,q[0])),Math.max(12,Math.min(innerHeight-12,q[1]+lift()))]},w);
 const go=async(w,n)=>{const p=await F(w);if(!g.fin){await g.down(...p);await g.step(n)}else await g.drag(p[0],p[1],n)};
 const st=()=>g.ev(()=>({st:ST,sT,see:EYE_P.see,x:cat.px,z:cat.pz}));
 const wait=async(f,max)=>{for(let i=0;i<max;i+=4){const s=await st();if(f(s))return true;await g.step(4)}return false};
 const N=op==='shuttle'?4:op==='near'?6:op==='still'?8:6,films=[];
 for(let i=1;i<=N;i++){const l0=await g.ev(()=>LOG.length?LOG[LOG.length-1][0]:0),c0=await g.ev(()=>caught);const on=out&&(!sel||sel.includes(i));if(on)g.rec(+(process.env.REC||5));
  const twist=i===N&&op!=='near'&&op!=='still';
  if(op==='hide'){const R=[-1.0,.17,.2];await go(R,24);await wait(s=>s.see&&['watch','stalk','crouch','chase','bat'].includes(s.st)&&s.x>-1,300);await g.step(20);
   await go([-1.72,.17,-1.14],14);await g.step(90);await go(twist?R:[-2.45,.17,.12],8);await g.step(100)}
  if(op==='dodge'){const pos=async s=>{const c=await st();return[cl(c.x+.95*s,-2.6,2.6),.17,cl(c.z+.72,-.6,1.5)]};const c0_=await st();if(c0_.x<-.5){ /* 左へ寄りすぎたら右へ誘って戻す */await go([.9,.3,.6],20);for(let k=0;k<30&&(await st()).x<-.3;k++)await go([.9+(k&1?.25:-.1),.3,.6],12)}let P=await pos(1);await go(P,24);
   for(let k=0;k<40;k++){const s=await st();if(s.st==='crouch'||s.st==='pounce')break;await go([P[0]+(k&1?.14:-.14),P[1],P[2]],8)}
   await wait(s=>s.st==='pounce'||s.st==='crouch'&&s.sT>.75,120);
   if(!twist)await go(await pos(-1),8);await g.step(150)}
  if(op==='shuttle'){let c=await st();const P=[cl(c.x,-2,2),.17,cl(c.z+.85,-.4,1.5)];await go(P,24);const q=await F(P);const n=twist?200:540;
   for(let k=0;k<n;k++){await g.move(q[0]+38*Math.sin(k/60*Math.PI*2*2.5),q[1]);await g.step(1)}
   if(!twist)await go([cl(P[0]+1.5,-2.8,2.8),.17,P[2]],10);await g.step(twist?200:80)}
  if(op==='near'){const s=i&1?1:-1,P=[s*.75,.17,2.0];await go(P,24);for(let k=0;k<40;k++){const q=await st();if(q.st==='crouch'||q.st==='pounce'||q.st==='perch')break;await go([P[0]+(k&1?.12:-.12),P[1],P[2]],8)}
   if(i===3||i===6){const q=await F(P);for(let k=0;k<330;k++){await g.move(q[0]+42*Math.sin(k/60*Math.PI*5),q[1]);await g.step(1)}}else await g.step(50);await go([-s*.9,.17,1.8],8);await g.step(120)}
  if(op==='still'){const c=await st();const P=[cl(c.x+.95,-2.6,2.6),.17,cl(c.z+.72,-.6,1.5)];if(i<=4){if(c.x<-.5){await go([.9,.3,.6],20);for(let k=0;k<30&&(await st()).x<-.3;k++)await go([.9+(k&1?.25:-.1),.3,.6],12)}await go(P,24);for(let k=0;k<40;k++){const s=await st();if(s.st==='crouch'||s.st==='pounce')break;await go([P[0]+(k&1?.14:-.14),P[1],P[2]],8)}await wait(s=>s.st==='pounce'||s.st==='crouch'&&s.sT>.75,120);const e=await st();await go([cl(e.x-.95,-2.6,2.6),.17,cl(e.z+.72,-.6,1.5)],8);await g.step(150)}
   else for(let k=0;k<60;k++){await go([P[0]+(k&1?.05:-.05),P[1],P[2]],10)}}
  const r=await g.ev(([l0,c0])=>({流れ:LOG.filter(a=>a[0]>l0&&a[1].includes('>')).map(a=>a[1].split('>')[1]).join('>'),捕獲:caught-c0,猫:[cat.px,cat.pz].map(v=>+v.toFixed(2)).join()}),[l0,c0]);
  console.log(i+'回目'+(twist?'(裏をかく)':''),JSON.stringify(r));if(on){films.push(...g.frames);g.frames=null}}
 if(out)H.video(films,require("path").resolve(out),60/(+(process.env.REC||5)));if(process.env.MEAS)console.log('計測',JSON.stringify(await require('./measure_hook.js').read(g)));console.log('errors',g.errors.length,g.errors.slice(0,3));await g.close()})().catch(e=>{console.error(e);process.exit(1)});
