#!/usr/bin/env node
// お手本に雑な触りを混ぜる割合を変えて、ごほうびの回数を数える
//   timeout 280 node tools/noise.mjs NN[,NN] [割合=0,.15,.4] [操作数=60]
import fs from 'node:fs'; import { pathToFileURL } from 'node:url';
import path from 'node:path'; import { open } from './browser.mjs'; import { lintRoom } from './lint.mjs'; import { assemble } from './build.mjs'; const R=path.resolve(path.dirname(new URL(import.meta.url).pathname),'..')+'/';
const ids=process.argv[2].split(','), ps=(process.argv[3]||'0,.15,.4').split(',').map(Number), N=+(process.argv[4]||60);
const b=await open(300);
for(const id of ids){ const f=fs.readdirSync(R+'rooms').find(x=>x.startsWith('room-'+id)); const h=`${R}.check/${id}/noise.html`; fs.writeFileSync(h,assemble([lintRoom(R+'rooms/'+f)]));
 const p=await b.newPage({viewport:{width:700,height:500}}); p.setDefaultTimeout(280000); await p.goto(pathToFileURL(h).href+'#manual');
 for(const q of ps){ const m=await p.evaluate(async({id,q,N})=>{const T=TOYBOX.test,h=T.make(id,77);let s=5;const r=()=>(s=(Math.imul(s,1103515245)+12345)&0x7fffffff)/0x7fffffff;T.step(h,60);let nohint=0,log=[];for(let n=0;n<N;n++){const g=T.hint(h);if(!g)nohint++;if(g&&r()>=q)T.gesture(h,g);else if(r()<.5)T.gesture(h,{path:[[r()*1366,150+r()*870]],ms:90});else T.gesture(h,{path:[[r()*1366,150+r()*870],[r()*1366,150+r()*870]],ms:500});T.step(h,45);if(n%10==9)await new Promise(q=>setTimeout(q,0));}
  return {sp:T.sparks(h),at:T.sparkAt(h).map(v=>Math.round(v/60)),sec:Math.round(T.steps(h)/60),nohint,st:JSON.stringify(T.state(h)).slice(0,500)}},{id,q,N}); console.log(id,'雑',q,JSON.stringify(m)); }
 await p.close(); }
await b.close();
