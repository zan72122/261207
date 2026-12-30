// ブラウザ（tools/shoot.mjs と同じ Chromium）での計測。1 条件ごとに新しいページを開く。計測のあいだは機械を独り占めにし、1 回 80 秒以内で区切る。
//   node bench/mc_chromium.mjs [--reps 3] [--part cpu,chunk,skin,frame,throttle,light]   → bench/results/mc_<part>.json
import {build} from 'esbuild';import http from 'http';import fs from 'fs';import os from 'os';import path from 'path';import {fileURLToPath} from 'url';import {createRequire} from 'module';import {acquire} from '../tools/slot.mjs';
const root=path.join(path.dirname(fileURLToPath(import.meta.url)),'..'),RES=path.join(root,'bench/results'),req=createRequire(import.meta.url);let pw;try{pw=req('playwright')}catch{pw=await import('/opt/node22/lib/node_modules/playwright/index.mjs')}pw=pw.chromium?pw:pw.default;
const a=process.argv.slice(2),opt=(k,d)=>{const i=a.indexOf(k);return i>=0?a[i+1]:d},reps=+opt('--reps',3),parts=opt('--part','cpu,chunk,skin,frame,throttle,light').split(',');
const GAP=+(process.env.MC_GAP||4000),NS=[32,48,64,96,128],P={cpu:[],chunk:[],skin:[],frame:[],throttle:[],light:[]};
for(const n of NS)for(const mode of['part','all','whole'])P.cpu.push({n,mode,kind:'tight',stride:mode==='part'?1:n<96?7:21,limit:mode==='part'?1e9:2500});
for(const n of[48,64,96])for(const chunk of[8,16,32])P.chunk.push({n,mode:'part',chunk,kind:'tight',digs:48});
for(const n of[48,64,96])for(const[skin,chunk]of[['prod',16],['calc',16],['none',16],['prod',8]])P.skin.push({n,mode:'part',skin,chunk,kind:'tight',digs:48});P.skin.push({n:128,mode:'part',skin:'prod',chunk:8,kind:'tight',digs:48});
for(const n of NS)for(const mode of['part','whole'])P.frame.push({n,mode,kind:'raf',limit:4000});P.frame.unshift({n:64,mode:'part',kind:'raf',dig:false,limit:3000});
for(const rate of[1,2,4])for(const n of[32,48,64,96])P.throttle.push({n,mode:'part',rate,kind:'tight',digs:32,warm:6});for(const rate of[2,4])for(const n of[48,64])P.throttle.push({n,mode:'whole',rate,kind:'tight',digs:16,warm:6,stride:21});
for(const rate of[2,4])for(const n of[48,64,96])P.throttle.push({n,mode:'part',rate,kind:'raf',limit:3000});
P.light.push({n:64,mode:'part',kind:'light'});
// 本番の設定が変わったら、環境変数 MC_SKIN（prod／calc／none）と MC_CHUNK（8／16／32）で合わせる
const SKIN=process.env.MC_SKIN||'prod',CHUNK=+(process.env.MC_CHUNK||16);for(const k in P)for(const c of P[k]){c.skin??=SKIN;c.chunk??=CHUNK}
const js=(await build({entryPoints:[path.join(root,'bench/mc_page.js')],bundle:true,format:'esm',write:false,logLevel:'error',absWorkingDir:root})).outputFiles[0].text;
const srv=http.createServer((r,s)=>{const u=decodeURIComponent(r.url.split('?')[0]);s.setHeader('Cross-Origin-Opener-Policy','same-origin');s.setHeader('Cross-Origin-Embedder-Policy','require-corp'); // 時計の刻みを 5 µs にする
  if(u==='/')return s.setHeader('content-type','text/html'),s.end('<!doctype html><meta charset=utf8><body style="margin:0"><script type=module src=/e.js></script>');if(u==='/e.js')return s.setHeader('content-type','text/javascript'),s.end(js);
  const f=path.join(root,path.normalize(u));if(!f.startsWith(path.join(root,'work/bench'))||!fs.existsSync(f))return s.statusCode=404,s.end();s.end(fs.readFileSync(f))});await new Promise(r=>srv.listen(0,'127.0.0.1',r));const url=`http://127.0.0.1:${srv.address().port}/`;
const launch=()=>pw.chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});let ver='';
async function one(b,c){const x=await b.newContext({viewport:{width:300,height:200}}),p=await x.newPage();p.on('pageerror',e=>console.log('[pageerror]',String(e)));await p.goto(url);await p.waitForFunction('window.__ready===true');
  if(c.rate>1){const s=await x.newCDPSession(p);await s.send('Emulation.setCPUThrottlingRate',{rate:c.rate})}const r=await p.evaluate(c=>window.mcCase(c),c);await x.close();return r}
const steal=()=>+fs.readFileSync('/proc/stat','utf8').split('\n')[0].trim().split(/\s+/)[8];
for(const part of parts){const rows=[],q=[];for(let rep=0;rep<reps;rep++)for(const c of P[part])q.push({rep,c});let drop=null,b=null,t=0,slot=0;const segs=[];
  const open=async()=>{drop=await acquire(true);t=Date.now();segs.push({load0:os.loadavg()[0],steal0:steal()});b=await launch();ver=b.version()},close=async()=>{await b.close();drop();const s=segs.at(-1);s.sec=(Date.now()-t)/1000;s.load1=os.loadavg()[0];s.steal=steal()-s.steal0;delete s.steal0;console.log(part,'区切り',++slot,s.sec.toFixed(0)+'s','負荷',s.load0.toFixed(1),'→',s.load1.toFixed(1),'steal',s.steal);await new Promise(r=>setTimeout(r,GAP))}; // ほかの人に順番をゆずる
  let worst=10;for(const{rep,c}of q){if(drop&&(Date.now()-t)/1000+worst>82){await close();drop=null}if(!drop)await open();const u=Date.now(),r=await one(b,c);worst=Math.max(worst,(Date.now()-u)/1000);rows.push({rep,...c,seg:slot,...r})}
  await close();fs.writeFileSync(path.join(RES,`mc_${part}.json`),JSON.stringify({kind:part,env:{skin:SKIN,chunk:CHUNK,browser:ver,gl:'SwiftShader（ソフトウェア描画）',cpu:os.cpus()[0].model,cores:os.cpus().length,date:new Date().toISOString()},segs,rows},null,1));
  for(const r of rows.filter(r=>r.rep===0))console.log(' ',part,r.n,r.mode,r.chunk||16,r.skin||'',r.rate?'x'+r.rate:'',r.kind==='light'?JSON.stringify(r.open)+JSON.stringify(r.step):r.total?`計 ${r.total.med}/${r.total.p95}/${r.total.max} (密度 ${r.dens.med} 網 ${r.mesh.med} 転送 ${r.up.med}) 区画 ${r.built.med} 三角 ${r.tris.med}`:'',r.gap?`間隔 ${r.gap.med}/${r.gap.p95} fps ${r.fps} busy ${r.busy.med} 描画指示 ${r.draw.med}`:'','calib',r.calib.join('/'),r.glError||'')}
srv.close();process.exit(0);
