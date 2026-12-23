// ビューワーを headless Chromium で開いて各視点を撮影する(検証用)
// 使い方: node shoot.js <three のパッケージdir> <出力dir> [shot:w:h ...]   (環境変数 GLB, HAIR, ORBIT=1)
const http=require('http'),fs=require('fs'),path=require('path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..'), [three,out,...shots]=process.argv.slice(2);
(async()=>{
  const srv=http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p==='/')p='/index.html';
    const f=/^\/test(_hair\d)?\.glb$/.test(p)?process.env.GLB.replace(/\.glb$/,p.slice(5)):path.join(root,p); if(!f||!fs.existsSync(f)){r.statusCode=404;return r.end();}
    r.setHeader('Content-Type',p.endsWith('.html')?'text/html':'application/octet-stream');r.setHeader('Content-Length',fs.statSync(f).size);fs.createReadStream(f).pipe(r);}).listen(0);
  const port=srv.address().port;
  const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']});
  for(const s of shots){
    const [name,w,h]=s.split(':');
    const pg=await b.newPage({viewport:{width:+w,height:+h},deviceScaleFactor:1});
    pg.on('console',m=>{if(m.type()!=='log')console.log('console',m.type(),m.text().slice(0,900))});pg.on('pageerror',e=>console.log('pageerror',e.message));
    await pg.route('https://cdn.jsdelivr.net/npm/three@0.170.0/**',rt=>{const rel=rt.request().url().split('three@0.170.0/')[1];rt.fulfill({path:path.join(three,rel),contentType:'text/javascript'});});
    const t=Date.now();
    await pg.goto(`http://localhost:${port}/?capture=1&shot=${name}&dpr=1&hair=${process.env.HAIR||1}${process.env.EXTRA||""}${process.env.GLB?'&glb=test.glb':''}`);
    await pg.waitForFunction(()=>window.__frames>=2&&window.__hair,null,{timeout:600000,polling:1000});
    if(process.env.ORBIT){ await pg.mouse.move(w/2,h/2);await pg.mouse.down();await pg.mouse.move(w/2+Number(process.env.ORBIT),h/2,{steps:4});await pg.mouse.up();
      await pg.waitForTimeout(20000); }
    if(process.env.EVAL)console.log(await pg.evaluate(process.env.EVAL));
    await pg.screenshot({path:`${out}/v_${name}${process.env.ORBIT?'_orbit':''}.png`,timeout:600000});
    console.log(name,(Date.now()-t)/1000,'s');await pg.close();
  }
  await b.close();srv.close();
})();
