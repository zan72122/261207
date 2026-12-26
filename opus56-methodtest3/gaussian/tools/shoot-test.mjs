// 撮影ボタンの検査：押すと 2 倍解像度の PNG が保存されること。 node tools/shoot-test.mjs html 出力.png 引数 幅x高
import {createRequire} from 'module';const require=createRequire(import.meta.url);const {chromium}=require('playwright');import path from 'path';
const [html,out,q='n=5&mo=0&auto=0',size='320x200']=process.argv.slice(2);const [w,h]=size.split('x').map(Number);
const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:w,height:h},acceptDownloads:true});const er=[];p.on('pageerror',e=>er.push(e.message));p.on('console',m=>m.type()==='error'&&er.push(m.text()));
await p.goto('file://'+path.resolve(html)+'?'+q);await p.waitForFunction(()=>window.__gs&&window.__gs.stat&&window.__gs.stat.n>0,null,{timeout:60000}).catch(()=>{});await p.waitForTimeout(3000);
const [d]=await Promise.all([p.waitForEvent('download',{timeout:80000}),p.evaluate(()=>document.getElementById('bshot').click())]);await d.saveAs(out);console.log('保存',d.suggestedFilename(),'誤り',er.join('|')||'なし');await b.close();
