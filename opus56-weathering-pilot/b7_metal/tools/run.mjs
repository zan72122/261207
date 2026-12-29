// run.mjs HTML [--jobs=f.json] [--eval=js|@file] [--n= --w= --h= --q= --t=] — 撮影と検査。同じ警告は件数だけ出す。--jobs の各要素: {out,cam|v,on(0/1),y(層の番号の和),n,w,h,t}
import {createRequire} from 'module';import fs from 'fs';import path from 'path';import {execSync} from 'child_process';
const {chromium}=createRequire(execSync('npm root -g').toString().trim()+'/')('playwright');const html=process.argv[2],a=Object.fromEntries(process.argv.slice(3).map(s=>{let i=s.indexOf('=');return[s.slice(2,i),s.slice(i+1)]}));
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-gpu-watchdog','--js-flags=--max-old-space-size=6000']});const p=await b.newPage(),log={};let bad=0;
p.on('console',m=>{let t=m.text().replace(/0x[0-9a-f]+/g,'');if(/GPU stall|GL_CLOSE_PATH/.test(t)||!t.trim())return;log[t]=(log[t]||0)+1;if(log[t]==1)console.log('[page]',t.slice(0,1800))});p.on('pageerror',e=>{bad=1;console.log('[error]',e.message.slice(0,600),(e.stack||'').split('\n').slice(1,4).join(' | ').slice(0,400))});
let T=Date.now();await p.goto('file://'+path.resolve(html)+(a.d?'?d='+a.d:'')+'#shot',{timeout:600000});if(!await p.evaluate('!!window.app')){console.log('app なし');await b.close();process.exit(1)}
await p.evaluate('document.querySelector("canvas").getContext("webgl2").getParameter(7936)');console.log('load',Date.now()-T,'ms');
if(a.eval)console.log(JSON.stringify(await p.evaluate(a.eval[0]=='@'?fs.readFileSync(a.eval.slice(1),'utf8'):a.eval)));
let sz='';const num=(j,k,d)=>+(j[k]??a[k]??d);
for(const j of a.jobs?JSON.parse(fs.readFileSync(a.jobs)):[]){const w=num(j,'w',800),h=num(j,'h',600),q=num(j,'q',.5),n=num(j,'n',6),t0=Date.now();if(sz!=[w,h,q]+''){await p.evaluate(`app.size(${w},${h},${q})`);sz=[w,h,q]+''}
  if(j.y!=null)await p.evaluate(`app.wear.bake(${j.y})`);if(j.on!=null)await p.evaluate(`app.on(${j.on})`);await p.evaluate(j.cam?`app.cam(${JSON.stringify(j.cam)})`:`app.view(${j.v||0})`);await p.evaluate(`app.haze&&app.haze(0);${a.raw?"":"app.seed&&app.seed();"}app.t(${num(j,'t',.9)})`);
  for(let i=0;i<n;i++){const d=await p.evaluate(`app.frame(1e9,${num(j,'fresh',2)});${i==n-1?"document.querySelector('canvas').toDataURL('image/png')":'1'}`);if(i==n-1)fs.writeFileSync(j.out,Buffer.from(d.split(',')[1],'base64'))}
  console.log(path.basename(j.out),((Date.now()-t0)/1e3).toFixed(1)+'s',n,'spp')}
for(const k in log)if(log[k]>1)console.log('[page] ×'+log[k],k.slice(0,90));await b.close();process.exit(bad);
