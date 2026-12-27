// 下見: node tools/shot.mjs 場面.gsp 出力接頭辞 画角名[,画角名...] [幅x高] [--jpg]
import {createRequire} from 'module';const require=createRequire(import.meta.url);const {chromium}=require('playwright');import http from 'http';import fs from 'fs';import path from 'path';
const here=path.dirname(new URL(import.meta.url).pathname);const [scene,out,names,size='960x600',extra='{}']=process.argv.slice(2);
export const VIEWS=JSON.parse(fs.readFileSync(path.join(here,'views.json')));
const srv=http.createServer((q,r)=>{const u=q.url.split('?')[0];const f=u==='/scene.gsp'?scene:path.join(here,'../viewer',u==='/'?'dev.html':u);fs.readFile(f,(e,d)=>{if(e){r.statusCode=404;r.end();}else{if(f.endsWith('.html'))r.setHeader('content-type','text/html');r.end(d);}});});
await new Promise(r=>srv.listen(0,r));const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));p.on('console',m=>console.log(m.text()));
await p.goto(`http://localhost:${srv.address().port}/`);const info=await p.evaluate(()=>window.ready);console.log(`N=${info.n} mir=${info.mir} decode=${info.decode|0}ms`);
const [w,h]=size.split('x').map(Number);const ex=JSON.parse(extra);
for(const nm of names.split(',')){const v=VIEWS[nm]||JSON.parse(nm.replaceAll(';',','));const r=await p.evaluate(s=>window.shot(s),{...v,w,h,...ex});fs.writeFileSync(`${out}${VIEWS[nm]?nm:'x'}.png`,Buffer.from(r.url.split(',')[1],'base64'));console.log(`${nm.slice(0,20)} n=${r.n} sort=${r.sort|0}ms draw=${r.draw|0}ms`);}
await b.close();srv.close();
