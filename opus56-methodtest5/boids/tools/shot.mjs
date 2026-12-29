// 開発用の撮影： node tools/shot.mjs 出力の頭 幅 高さ 写真の枚数 助走秒 視点名...   視点は views.json
import fs from'node:fs';import{bundle,serve,open,grab}from'./dev.mjs';
const[out,W,H,N,run,...names]=process.argv.slice(2);const V=JSON.parse(fs.readFileSync('tools/views.json'));await bundle('src/dev2.js','work/www2');fs.writeFileSync('work/www2/index.html','<!doctype html><meta charset=utf-8><style>body{margin:0}</style><canvas></canvas><script type=module src=app.js></script>');
const s=await serve('work/www2');const{b,p}=await open(s.url+`?w=${W}&h=${H}&aa=${+N?1:4}`,{w:+W,h:+H});await p.waitForFunction(()=>window.S,{timeout:300000});let t=Date.now();await p.evaluate(r=>{S.F.reset(6000,7);S.run(r)},+run);console.log('助走',Date.now()-t,'ms');
for(const n of names){const v=V[n];t=Date.now();await p.evaluate(v=>S.look(v.p,v.t,v.fov),v);if(+N)for(let i=0;i<+N;i+=4)await p.evaluate(([i,n,v])=>{S.W.photo=true;S.update();return S.eng.photo(Math.min(n,i+4),{k0:i,ap:v.ap||0,fd:v.fd||8,shutter:v.sh||0})},[i,+N,v]);else await p.evaluate(()=>S.draw());
  await grab(p,`${out}_${n}.jpg`,'jpg');console.log(n,Date.now()-t,'ms',JSON.stringify(await p.evaluate(()=>({tri:S.eng.r.info.render.triangles,calls:S.eng.r.info.render.calls}))))}
await b.close();s.close();
