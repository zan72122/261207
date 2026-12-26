// カメラの検査：node study/drag.mjs <html> <出力先>   人の近くでどう回しても、寄っても、体やドレスの中へ入らないことを実際のマウス操作で確かめる
import {createRequire} from 'module';const require=createRequire(import.meta.url);const {chromium}=require('playwright');import fs from 'fs';
const [html,out]=process.argv.slice(2);const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:480,height:300}});p.on('pageerror',e=>console.log('[err]',e.message));
await p.goto('file://'+html,{timeout:120000});await p.waitForFunction('window.__view&&window.__view.ready',null,{timeout:120000});await p.mouse.move(240,150);await p.mouse.down();await p.mouse.up();
let bad=0,n=0;const R=y=>y>1.75?0:y>1?.30:.30+(1-y)*.92;
for(const v of['プリンセス','表情','全景','バラのアーチ']){await p.evaluate(v=>{const w=window.__view;w.setCam(w.VIEWS[v]);},v);
 for(const [dx,dy,z] of[[0,-140,0],[0,-140,0],[200,0,-600],[200,60,-900],[200,-120,-900],[-200,140,300],[180,-140,-1200],[180,0,0],[180,0,0]]){await p.mouse.move(240,150);await p.mouse.down();await p.mouse.move(240+dx/2,150+dy/2);await p.mouse.move(240+dx,150+dy);await p.mouse.up();if(z)await p.mouse.wheel(0,z);await p.waitForTimeout(150);
  const e=await p.evaluate(()=>window.__view.cam.e.slice()),r=Math.hypot(e[0]-1.4,e[2]);n++;if(r<R(e[1])-.01||e[1]<.15){bad++;console.log('中に入った',v,e.map(x=>x.toFixed(2)));}}
 fs.writeFileSync(`${out}/drag_${v}.png`,await p.screenshot());}
console.log(`操作 ${n} 回、体の中へ入った回数 ${bad}`);await b.close();
