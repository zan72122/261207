// 確認画像を撮る。 node shoot.mjs 出力先 仕事.json   仕事 = [{name, az, el, t:[x,y,z], h, lod?, dbg?, hide?, run?:"JS（V と rig を使って骨を動かす）", w?, hpx?, follow?}]
import {createRequire} from 'module';import http from 'http';import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const require=createRequire(import.meta.url),{chromium}=require('playwright'),root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const mt={'.html':'text/html','.js':'text/javascript'};const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();}else{r.writeHead(200,{'content-type':mt[path.extname(f)]||'application/octet-stream'});r.end(d);}});});await new Promise(r=>srv.listen(0,r));
const out=process.argv[2],jobs=JSON.parse(fs.readFileSync(process.argv[3],'utf8'));fs.mkdirSync(out,{recursive:true});
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const by={};for(const j of jobs)(by[(j.w||700)+'x'+(j.hpx||900)]??=[]).push(j);
for(const k in by){const[w,h]=k.split('x').map(Number),pg=await b.newPage({viewport:{width:w,height:h}});pg.on('console',m=>console.log(m.type(),m.text()));pg.on('pageerror',e=>console.log('ERR',e.message));await pg.goto(`http://localhost:${srv.address().port}/tests/viewer.html`);await pg.waitForFunction('window.ready',null,{timeout:60000});
 for(const j of by[k]){const d=await pg.evaluate(async j=>{const V=window.V,S=V.S;S.lod=j.lod||0;S.dbg=j.dbg||0;S.hide=j.hide||[];S.pal=V.rest;S.gy=0;let o=[0,0,0];if(j.sun){const l=Math.hypot(...j.sun);S.sun=j.sun.map(x=>x/l);}if(j.run){const r=await(new(Object.getPrototypeOf(async function(){}).constructor)('V','j',j.run))(V,j);if(r)o=r;}if(j.sim){const q=V.sim(j.sim);o=q;S.gy=q[1];}V.view(j.az||0,j.el||0,[j.t[0]+o[0],j.t[1]+o[1],j.t[2]+o[2]],j.h);V.draw();return document.getElementById('c').toDataURL('image/png');},j);fs.writeFileSync(path.join(out,j.name+'.png'),Buffer.from(d.split(',')[1],'base64'));}
 await pg.close();}
await b.close();srv.close();
