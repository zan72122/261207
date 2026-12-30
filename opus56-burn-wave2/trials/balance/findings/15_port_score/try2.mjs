const B='/home/user/261207/opus56-burn-wave2/trials/balance/';
const { measure } = await import(B+'core/balance.mjs'); const { closeBrowser } = await import(B+'core/run.mjs');
const t=Date.now(); const rows=await measure('c74',process.argv[2].split(',').map(who=>({who,seed:101})),{secs:+(process.argv[3]||60),par:2});
for(const r of rows){ if(r.failed){console.log(r.failed);continue;} console.log(r.who,'acts',r.acts,JSON.stringify(r.count),'\n  runs',r.end&&r.end.runs.map(q=>(q.win?'W':'L')+q.dodged+'/'+q.stars+'/'+q.sec).join(' '),'broken',JSON.stringify(r.broken),JSON.stringify(r.errors),r.crash||''); }
console.log((Date.now()-t)/1000); await closeBrowser(); process.exit(0);
