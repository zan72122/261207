// 本番 HTML を file:// で開いて、読み込み・画角・操作・調整を実際に触る
import {createRequire} from 'module';const require=createRequire(import.meta.url);const {chromium}=require('playwright');import path from 'path';
const [html,outDir,q='n=8&mo=0&auto=0',size='760x480']=process.argv.slice(2);const [w,h]=size.split('x').map(Number);
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--allow-file-access-from-files']});const p=await b.newPage({viewport:{width:w,height:h}});const er=[];p.on('pageerror',e=>er.push(e.message));p.on('console',m=>{if(m.type()==='error')er.push(m.text());});
const t0=Date.now();await p.goto('file://'+path.resolve(html)+'?'+q);await p.waitForFunction(()=>window.__gs&&__gs.ready,null,{timeout:80000});console.log('表示まで',Date.now()-t0,'ms');
const st=()=>p.evaluate(()=>{const s=__gs.stat,c=__gs.cur;return JSON.stringify({n:s.n,描画参照:s.ix,sort:+s.sort.toFixed(0),展開:+s.ung.toFixed(0),解読:+s.dec.toFixed(0),y:+c.y.toFixed(3),p:+c.p.toFixed(3),d:+c.d.toFixed(3)});});
await p.waitForTimeout(1500);console.log(await st());await p.screenshot({path:outDir+'/e0.png'});
await p.mouse.move(w*.5,h*.5);await p.mouse.down();await p.mouse.move(w*.7,h*.45,{steps:4});await p.mouse.up();await p.waitForTimeout(1500);console.log('回す',await st());
await p.mouse.wheel(0,-500);await p.waitForTimeout(1200);console.log('寄る',await st());
await p.mouse.move(w*.5,h*.4);await p.mouse.down();await p.mouse.move(w*.5,h*.98,{steps:3});await p.mouse.up();await p.waitForTimeout(1000);console.log('見上げ/見下ろし',await st());
await p.click('#bset');await p.waitForTimeout(900);await p.screenshot({path:outDir+'/e1.png'});await p.keyboard.press('4');await p.waitForTimeout(4000);console.log('4 キー',await st());await p.screenshot({path:outDir+'/e2.png'});
console.log('誤り',er.length?er:'なし');await b.close();
