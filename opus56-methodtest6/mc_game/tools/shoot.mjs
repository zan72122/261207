// 入口の js を束ねて、ヘッドレスの Chromium で動かし、window.__shots に並んだ場面を撮る。
//   node tools/shoot.mjs tests/xxx.js [出力フォルダ=work/shots/xxx] [--only 名前,名前] [--size 1194x834] [--q '{"a":1}']
// 入口の約束：window.__shots = {名前: async()=>{…絵を描き終える…}}、準備ができたら window.__ready=true。
// window.__report に入れた物は JSON で標準出力に出る。
import {build} from 'esbuild';import http from 'http';import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';import {createRequire} from 'module';import {acquire} from './slot.mjs';
const root=path.join(path.dirname(fileURLToPath(import.meta.url)),'..'),req=createRequire(import.meta.url);let pw;try{pw=req('playwright')}catch{pw=(await import('/opt/node22/lib/node_modules/playwright/index.mjs').catch(()=>null))||req(fs.existsSync('/usr/lib/node_modules/playwright')?'/usr/lib/node_modules/playwright':'playwright')}
const a=process.argv.slice(2),opt=k=>{const i=a.indexOf(k);return i>=0?a.splice(i,2)[1]:null};const only=opt('--only')?.split(','),size=(opt('--size')||'1194x834').split('x').map(Number),q=opt('--q')||'{}';
const entry=path.resolve(a[0]),name=path.basename(entry,'.js'),out=path.resolve(a[1]||path.join(root,'work/shots',name));fs.mkdirSync(out,{recursive:true});
const js=(await build({entryPoints:[entry],bundle:true,format:'esm',write:false,logLevel:'error',absWorkingDir:root,nodePaths:[path.join(root,'node_modules')]})).outputFiles[0].text;
const T={'.webp':'image/webp','.json':'application/json','.js':'text/javascript','.png':'image/png'};
const srv=http.createServer((r,s)=>{const u=decodeURIComponent(r.url.split('?')[0]);if(u==='/')return s.setHeader('content-type','text/html'),s.end(`<!doctype html><meta charset=utf8><style>body{margin:0;overflow:hidden;background:#234}</style><script>window.__q=${q};window.__size=[${size}]</script><script type=module src=/__e.js></script>`);if(u==='/__e.js')return s.setHeader('content-type','text/javascript'),s.end(js);
  const f=path.join(root,path.normalize(u));if(!f.startsWith(root)||!fs.existsSync(f)||fs.statSync(f).isDirectory())return s.statusCode=404,s.end();s.setHeader('content-type',T[path.extname(f)]||'application/octet-stream');s.end(fs.readFileSync(f))});
await new Promise(r=>srv.listen(0,r));const drop=await acquire();const b=await pw.chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});let bad=0;
try{const p=await b.newPage({viewport:{width:size[0],height:size[1]},deviceScaleFactor:1});p.on('console',m=>{const t=m.text();if(/GPU stall due to ReadPixels/.test(t))return;if(m.type()==='error'||/THREE|WebGL|shader/i.test(t)){bad++;if(bad<14)console.log('['+m.type()+']',t.slice(0,1800))}else console.log('[log]',t.slice(0,600))});p.on('pageerror',e=>{bad++;console.log('[pageerror]',String(e.stack).slice(0,1500))});
  await p.goto(`http://127.0.0.1:${srv.address().port}/`);await p.waitForFunction('window.__ready===true',null,{timeout:90000});
  for(const k of only||await p.evaluate('Object.keys(window.__shots||{})')){const t=Date.now();await p.evaluate(k=>window.__shots[k](),k);await p.screenshot({path:path.join(out,k+'.png'),timeout:60000});console.log('撮影',path.relative(root,path.join(out,k+'.png')),((Date.now()-t)/1000).toFixed(1)+'s')}
  const r=await p.evaluate('window.__report?JSON.stringify(window.__report,null,1):null');if(r)console.log(r)}catch(e){bad++;console.log('失敗',String(e).slice(0,800))}
await b.close();srv.close();drop();process.exit(bad?1:0);
