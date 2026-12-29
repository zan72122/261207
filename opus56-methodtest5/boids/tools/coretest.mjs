import{bundle,serve,open,grab}from'./dev.mjs';import fs from'node:fs';
await bundle('src/dev.js','work/dev');fs.writeFileSync('work/dev/index.html','<!doctype html><meta charset=utf-8><body style="margin:0"><canvas></canvas><script type=module src=app.js></script>');const s=await serve('work/dev');const{b,p}=await open(s.url+'?w=1280&h=720');await p.waitForFunction('window.D&&D.ready',{timeout:60000});
console.log(await p.evaluate(()=>{F=D.F;F.reset(4000,7);D.run(22);const s=F.stats();return JSON.stringify(s)}));
await p.evaluate(()=>{D.look([-6,3,16],[4,22,-36],50);D.draw()});await grab(p,'work/c1.png');
await p.evaluate(()=>{const F=D.F;let k=0,bd=1e9;let sx=0,sy=0,sz=0;for(let i=0;i<F.n;i++){sx+=F.x[i];sy+=F.y[i];sz+=F.z[i]}sx/=F.n;sy/=F.n;sz/=F.n;for(let i=0;i<F.n;i++){const d=Math.hypot(F.x[i]-sx,F.y[i]-sy,F.z[i]-sz);if(d<bd){bd=d;k=i}}const q=[F.x[k],F.y[k],F.z[k]];D.look([q[0]+1.2,q[1]-.3,q[2]+1.8],q,40);D.draw()});await grab(p,'work/c2.png');
console.log(await p.evaluate(()=>D.B.drawn.join()+' tri '+D.B.triangles()+' '+JSON.stringify(D.eng.r.info.render)));
await b.close();s.close();
