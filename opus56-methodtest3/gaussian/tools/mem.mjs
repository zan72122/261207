// メモリの実測：本番 HTML を開き、描画が落ち着いた後の各プロセスの常駐量（PSS）を読む。 node tools/mem.mjs html
import {createRequire} from 'module';const require=createRequire(import.meta.url);const {chromium}=require('playwright');import fs from 'fs';import path from 'path';
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const cdp=await b.newBrowserCDPSession();const read=async()=>{const o={};for(const p of (await cdp.send('SystemInfo.getProcessInfo')).processInfo){try{const s=fs.readFileSync(`/proc/${p.id}/smaps_rollup`,'utf8');o[p.type]=(o[p.type]||0)+(+/Pss:\s+(\d+)/.exec(s)[1])/1024;}catch(e){}}return o;};
const p=await b.newPage({viewport:{width:640,height:400}});await p.goto('about:blank');const a=await read();
await p.goto('file://'+path.resolve(process.argv[2])+'?n=100&mo=0&auto=0');await p.waitForFunction(()=>window.__gs&&window.__gs.stat&&window.__gs.stat.n>0,null,{timeout:60000}).catch(()=>{});await p.waitForTimeout(15000);const c=await read();
for(const k in c)console.log(k,Math.round(a[k]||0),'→',Math.round(c[k]),'MB');await b.close();
