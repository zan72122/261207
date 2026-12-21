// 再現可能な撮影: node tools/shoot.mjs script.json  /  node tools/shoot.mjs - '<json>'
// script: {w,h,pr,aa,steps:[{cam:[[x,y,z],[tx,ty,tz],fov]} | {adv:秒} | {js:"..."} | {shot:"path.png|jpg"} | {log:"式"}]}
import {createRequire} from 'module'; import fs from 'fs'; import path from 'path';
const require=createRequire(import.meta.url); const {chromium}=require('/opt/node22/lib/node_modules/playwright');
const s=JSON.parse(process.argv[2]=='-'?process.argv[3]:fs.readFileSync(process.argv[2],'utf8'));
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader','--allow-file-access-from-files']});
const w=s.w||1024,h=s.h||768,p=await b.newPage({viewport:{width:w,height:h}}); let err=0; const seen=new Set();
p.on('console',m=>{const t=m.text().slice(0,1500); if((m.type()=='error'||m.type()=='warning')&&!/GPU stall|fallback to software|swiftshader/i.test(t)){if(m.type()=='error')err++; if(!seen.has(t.slice(0,200))){seen.add(t.slice(0,200));console.log(m.type(),t)}}}); p.on('pageerror',e=>{err++;console.log('PAGEERR',e.message)}); p.on('request',r=>{if(!/^(file|data|blob):/.test(r.url())){err++;console.log('外部リクエスト',r.url())}});
const t0=Date.now(); await p.goto('file://'+path.resolve('dist/index.html')+`?shot=1&w=${w}&h=${h}&pr=${s.pr||1}&aa=${s.aa??4}${s.q||''}`);
await p.waitForFunction(()=>window.__game&&window.__game.dev.G.ready,null,{timeout:s.timeout||90000}); console.log('ready',Date.now()-t0,'ms');
for(const x of s.steps){ if(x.cam)await p.evaluate(c=>window.__game.dev.cam(...c),x.cam); if(x.adv)await p.evaluate(t=>{const n=Math.round(t*60);for(let i=0;i<n;i++)window.__game.dev.advance(1/60)},x.adv); if(x.js)await p.evaluate(x.js); if(x.log)console.log(JSON.stringify(await p.evaluate(x.log)));
 if(x.shot){const t=Date.now(); const u=await p.evaluate(j=>{const d=window.__game.dev;d.render();d.G.renderer.getContext().finish();return document.getElementById('c').toDataURL(j?'image/jpeg':'image/png',.93)},/jpe?g$/.test(x.shot)); fs.mkdirSync(path.dirname(x.shot),{recursive:true}); fs.writeFileSync(x.shot,Buffer.from(u.split(',')[1],'base64')); console.log(x.shot,Date.now()-t,'ms');}}
await b.close(); console.log('errors',err); process.exit(err?1:0);
