// 核の検証。(1) 個体数を変えた計測 (2) ルール有無の同カメラ比較
import{bundle,serve,open,grab}from'./dev.mjs';import fs from'node:fs';
const what=process.argv[2]||'all';await bundle('src/dev.js','work/dev');fs.writeFileSync('work/dev/index.html','<!doctype html><meta charset=utf-8><body style="margin:0"><canvas></canvas><script type=module src=app.js></script>');const s=await serve('work/dev');fs.mkdirSync('work/core',{recursive:true});
if(what!=='rules'){
  const{b,p}=await open(s.url+'?w=1280&h=720');await p.waitForFunction('window.D&&D.ready');
  const rows=await p.evaluate(async()=>{const R=[];const{F,B,eng}=D;const gl=eng.r.getContext();const px=new Uint8Array(4);const fin=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);
    for(const n of[500,1000,2000,4000,8000,16000]){F.reset(n,7);D.run(n>8000?8:12);D.look([-8,4,34],[4,20,-36],50);D.draw();fin();let sim=0,pack=0,k=0;const t0=performance.now();while(performance.now()-t0<3000||k<6){let a=performance.now();D.run(D.DT);sim+=performance.now()-a;a=performance.now();B.update();pack+=performance.now()-a;eng.r.info.reset();eng.frame();fin();k++}const ms=(performance.now()-t0)/k;const i=eng.r.info.render;R.push({n,fps:1000/ms,ms,sim:sim/k,pack:pack/k,lod:B.drawn.slice(),birdTri:B.triangles(),allTri:i.triangles,shTri:B.shadowTriangles(),calls:i.calls,frames:k})}return R});
  fs.writeFileSync('work/core/bench.json',JSON.stringify(rows,null,1));for(const r of rows)console.log(r.n,'羽 fps',r.fps.toFixed(1),'一枚',r.ms.toFixed(1),'ms 群れ',r.sim.toFixed(2),'詰め',r.pack.toFixed(2),'鳥の三角',r.birdTri,'影の鳥の三角',r.shTri,'段',r.lod.join('/'));await b.close()}
if(what!=='bench'){
  const C=[['all',{}],['nosep',{W_SEP:0}],['noali',{W_ALI:0}],['nocoh',{W_COH:0}],['basic',{W_EXTRA:0}],['none',{W_SEP:0,W_ALI:0,W_COH:0}],['noair',{W_AIR:0}]];const out={};
  await Promise.all([0,1].map(async w=>{const{b,p}=await open(s.url+'?w=1280&h=720');await p.waitForFunction('window.D&&D.ready');for(let i=w;i<C.length;i+=2){const[k,o]=C[i];out[k]=await p.evaluate(async o=>{const{F}=D;F.reset(6000,7);D.run(20);F.set(o);D.run(8);D.look([-9,3,38],[-6,21,-40],50);D.draw();const s=F.stats();return s},o);await grab(p,`work/core/${k}.png`)}await b.close()}));
  fs.writeFileSync('work/core/rules.json',JSON.stringify(out,null,1));for(const k in out)console.log(k,Object.entries(out[k]).map(([a,b])=>a+' '+b.toFixed(2)).join('  '))}
s.close();
