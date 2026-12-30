const B='/home/user/261207/opus56-burn-wave2/trials/balance/';
const { loadGame, openGame, closeBrowser } = await import(B+'core/run.mjs');
const g=await loadGame('c74'); console.log(g.root);
let t=Date.now(); const o=await openGame(g,{cfg:{seed:1},inject:[B+'core/ops.js']}); console.log('open',Date.now()-t);
const r=await o.page.evaluate(async()=>{const K=__K,O=__OPS,A=__ADAPTER; const t0=K.real.now(); const ok=await K.boot(); const out={ok,s0:A.state(),v:A.view(),things:A.things().map(t=>A.find(t)),btn:['pause','sound','again'].map(t=>A.find(t))};
 const w=O.watcher(); const t1=K.real.now(); await O.play([{wait:7}],{watch:w}); out.ms7=K.real.now()-t1; out.s1=A.state(); await O.play([{tap:'plate'},{wait:10}],{watch:w}); out.s2=A.state(); out.runs=A.runs(); out.found=w.found; out.err=K.T.errors; out.f=A.feedback(); out.boot=t1-t0; return out;});
console.log(JSON.stringify(r,null,0)); console.log(o.net,o.crash); await o.close(); await closeBrowser(); process.exit(0);
