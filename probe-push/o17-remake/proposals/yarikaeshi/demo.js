/* 見せ場の動画（45秒以内）: node demo.js <出力.mp4> [norec]
 実マウス操作（down/drag/move/up/step）だけで進める。状態は読むだけで、書き換えない。
 1) 箱のうらへ かくして左から出す ×2 → 子猫がおぼえる → 3回目は出口でまちぶせ → つかまえた羽根をくわえて、箱のうらから左へ ひょこっ → 指でつかまえる
 2) かまえたら左へ にがす ×2 → やりかえし：指が近づくと左へ ひらり → 追いかけてタップでつかまえる */
const H=require('/home/user/261207/probe-push/o17-remake/tools/harness.js'),path=require('path');
(async()=>{const out=process.argv[2],norec=process.argv[3]==='norec';
 const g=await H.open({file:path.join(__dirname,'index.html'),seed:2,scale:.42,shells:9});
 const cl=(v,a,b)=>Math.max(a,Math.min(b,v));
 const F=w=>g.ev(w=>{const q=project(w);return[Math.max(12,Math.min(innerWidth-12,q[0])),Math.max(12,Math.min(innerHeight-12,q[1]+lift()))]},w);
 const go=async(w,n)=>{const p=await F(w);if(!g.fin){await g.down(...p);await g.step(n)}else await g.drag(p[0],p[1],n)};
 const st=()=>g.ev(()=>({st:ST,sT,ph:sD.ph,pt:sD.pt,n:sD.n,see:EYE_P.see,x:cat.px,z:cat.pz,now,pay:paying(),fe:project(FE.p),s:sD.s}));
 const wait=async(f,max)=>{for(let i=0;i<max;i+=3){const s=await st();if(f(s))return true;await g.step(3)}return false};
 const mark=async t=>console.log(t,JSON.stringify(await g.ev(()=>[+now.toFixed(1),ST,MEM.hide[0].n,MEM.dodge.n,MEM.shut.n])));
 await g.step(30);if(!norec)g.rec(6);
 // --- 1) かくして左から出す
 const R=[-1.0,.17,.25];
 for(let i=0;i<3;i++){await go(R,16);await wait(s=>s.pay||s.see&&['watch','crouch','stalk','bat'].includes(s.st)&&s.sT>.3,90);if((await st()).pay)break;
  await go([-1.72,.17,-1.14],12);await g.step(i<2?62:78);if((await st()).pay)break;await go([-2.4,.17,.12],8);await g.step(i<2?46:40);await mark('hide'+(i+1));if((await st()).pay)break}
 await wait(s=>s.pay,150);await mark('pay');await g.up();
 await wait(s=>s.st==='mHide'&&s.ph===3&&s.pt>.75,420);
 let s=await st();await g.down(s.fe[0]+230,s.fe[1]+120);await g.step(4); // 近くを押して…
 for(let i=0;i<90;i++){s=await st();if(!s.pay)break;const a=g.fin,k=.16;await g.move(a[0]+(s.fe[0]-a[0])*k,a[1]+(s.fe[1]-a[1])*k);await g.step(1)}
 await mark('caught1');await g.step(130);
 // --- 2) かまえたら左へ にがす
 for(let i=0;i<3;i++){let c=await st();const P=s=>[cl(c.x+.95*s,-2.5,2.5),.17,cl(c.z+.7,-.5,1.4)];await go(P(1),14);
  for(let k=0;k<40;k++){c=await st();if(c.pay||c.st==='crouch'||c.st==='pounce')break;const p=P(1);await go([p[0]+(k&1?.13:-.13),p[1],p[2]],7)}
  if((await st()).pay)break;await wait(s=>s.pay||s.st==='pounce'||s.st==='crouch'&&s.sT>.8,100);if((await st()).pay)break;c=await st();await go(P(-1),8);await g.step(60);await mark('dodge'+(i+1));if((await st()).pay)break;await wait(s=>s.pay||['joy','watch'].includes(s.st),200)}
 await wait(s=>s.pay,200);await mark('pay2');await g.up();
 await wait(s=>s.st==='mDodge'&&s.ph===1&&s.n===0&&s.pt>.5,200);
 s=await st();await g.down(s.fe[0]+330,s.fe[1]+90);await g.step(5);
 for(let i=0;i<22;i++){s=await st();const a=g.fin;await g.move(a[0]+(s.fe[0]-a[0])*.10,a[1]+(s.fe[1]-a[1])*.10);await g.step(1)} // 近づくと ひらり
 await g.step(14);await g.up();await wait(s=>s.st!=='mDodge'||s.ph===1&&s.n>=1&&s.pt>.55,200);s=await st();if(s.pay){await g.down(s.fe[0],s.fe[1]);await g.step(6)} // もう一度タップ → つかまえた
 await mark('caught2');await g.step(150);await g.up();
 console.log('秒',(await st()).now.toFixed(1),'errors',g.errors.length);console.log((await g.log(200)).filter(x=>!/act:|flick/.test(x)).join(' | '));
 if(!norec)await g.save(path.resolve(out));await g.close()})().catch(e=>{console.error(e);process.exit(1)});
