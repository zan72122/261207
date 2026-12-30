/* 描く細かさの自動調整の検査。requestAnimationFrame を偽の時計で動かし、いろいろな重さの端末で、細かさがどう動くかを見る。 node tools/fit.js
   1コマの時間は「細かさの2乗に比例する描画時間」で決める */
const { chromium } = require('playwright'),T=require('./shot.js');
(async()=>{
const CASES={
 'いつも速い':(t,d)=>16.7,
 '1秒だけ重い（連鎖など）が3回':(t,d)=>((t>5000&&t<6200)||(t>12000&&t<13200)||(t>19000&&t<20200))?26:16.7,
 '省電力で30回/秒固定':(t,d)=>33.4,
 'GPUが重い・なめらか(24ms@1.75)':(t,d)=>Math.max(16.7,24*(d/1.75)**2),
 'GPUが重い・画面同期で16.7の倍数(26ms@1.75)':(t,d)=>Math.ceil(26*(d/1.75)**2/16.7)*16.7,
 'GPUが重い・画面同期(20ms@1.75)':(t,d)=>Math.ceil(20*(d/1.75)**2/16.7)*16.7,
 '重い連鎖が2.5秒つづく':(t,d)=>(t>5000&&t<7500)?28:16.7};
await Promise.all(Object.entries(CASES).map(async([n,f],i)=>{await new Promise(r=>setTimeout(r,(i/3|0)*6000));const s=await T.serve(),b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const c=await b.newContext({viewport:{width:400,height:280},deviceScaleFactor:2}),p=await c.newPage();await p.addInitScript(()=>{window.__q=[];window.requestAnimationFrame=f=>{__q.push(f);return 1}});await p.goto(`http://localhost:${s.address().port}/`);await p.waitForFunction(()=>window.O04);
 const r=await p.evaluate(fs=>{const f=eval(fs);O04.draw=()=>{};let t=1000,last=0,out=[];const g=O04.g;while(t<32000){const q=window.__q;window.__q=[];for(const h of q)h(t);if(O04.S.dpr!==last){last=O04.S.dpr;out.push((t/1000).toFixed(1)+'秒 ×'+last.toFixed(2))}t+=f(t,O04.S.dpr)}return out.join(' → ')+' ／最後の1コマ '+f(t,O04.S.dpr).toFixed(1)+'ms'},f.toString());console.log(n,'：',r);await b.close();s.close()}));})();
