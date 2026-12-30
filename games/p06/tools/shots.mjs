// 納品用の静止画を撮る。実際に遊びを進めて、その瞬間を iPad Pro 11 と同じ 2388x1668 で書き出す
// node tools/shots.mjs [番号...]   例: node tools/shots.mjs 1 2
import {createRequire} from 'module'; import fs from 'fs'; import {serve} from './serve.mjs'; const {chromium}=createRequire('/')('playwright');
const OUT=new URL('../shots/',import.meta.url).pathname; fs.mkdirSync(OUT,{recursive:true});
// [名前, 起動の条件, 段, 秒, 撮る直前の操作(省略可)]
const S=[
 ['01_waking_tower','','wake',6.2],
 ['02_water_runs','','flow',5.0],
 ['03_first_bread','step=oven','loaf',1.2],
 ['04_town_table','step=table&s=.42','party',22.6],
 ['05_flower_plaza','step=free&s=.95','free',3,"G.warp(-3.5,40.6,2.60);G.cp=-.06;for(let i=0;i<90;i++)G.step_(1/30);"],
 ['06_sunset_together','step=timetree&s=.4','sunset',12.2],
 ['07_lamp_street','step=glasslamp&s=.09','lamp',4.6],
 ['08_hourglass_turns','step=bell&s=.09','flip',6.2],
 ['09_night_plaza','step=free&s=.03','free',3,"G.warp(2,47,3.1);G.cp=-.02;for(let i=0;i<120;i++)G.step_(1/30);"],
 ['10_town_from_above','step=free&s=.95','free',3,"for(let i=0;i<60;i++)G.step_(1/30); g.U.uFogD.value*=.55; g.cam.position.set(36,33,60);g.cam.lookAt(-1,9,6);g.cam.updateMatrixWorld();"],
];
const pick=process.argv.slice(2).map(Number),list=pick.length?S.filter((_,i)=>pick.includes(i+1)):S; const s=await serve(); const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
for(const[name,q,step,sec,pre]of list){ const t=Date.now(),p=await b.newPage({viewport:{width:1194,height:834},deviceScaleFactor:2}); p.on('pageerror',e=>console.log('ERR',e.message)); await p.goto(`http://127.0.0.1:${s.port}/?manual=1&dpr=2&${q}`); await p.waitForFunction('window.__game&&__game.ready||window.__err',null,{timeout:90000});
 const r=await p.evaluate(([step,sec,pre])=>{ document.getElementById('hud').style.transition='none'; const g=__game,G=g.game; g.budget=99; let last=-9,st=G.step,t0=G.t,n=0; while(n++<30*400){ G.step_(1/30); if(G.step!==st){ st=G.step; t0=G.t; } if(st===step&&G.t-t0>=sec)break; if(!G.cine&&!G.h.path&&G.t-last>2.2&&st!=='free'){ const x=G.next(); if(x){ G.poke(x); last=G.t; } } } if(pre)new Function('g','G',pre)(g,G); g.draw(.5); g.draw(.5); return [st,+(G.t-t0).toFixed(1),+G.S.toFixed(2)]; },[step,sec,pre]);
 await p.waitForTimeout(900); await p.screenshot({path:`${OUT}${name}.jpg`,type:'jpeg',quality:92}); await p.close(); console.log(name,JSON.stringify(r),((Date.now()-t)/1000).toFixed(0)+'秒',(fs.statSync(`${OUT}${name}.jpg`).size/1024|0)+'KB'); }
await b.close(); s.s.close();
