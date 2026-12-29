// node climax.js pre w h maxsec : 放置で走らせ、局面が変わるたびに状態と画面を残す
const {chromium}=require('playwright');(async()=>{const [,,pre,w,h,max,only]=process.argv;const want=only?only.split(','):null;const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:+w,height:+h}});let errs=0;
p.on('console',m=>{const t=m.text();if(/GL Driver|GPU stall/.test(t))return;if(m.type()==='error'){errs++;console.log('[c]',t.slice(0,900))}});p.on('pageerror',e=>{errs++;console.log('[e]',(e.stack||e.message).slice(0,900))});
await p.goto('http://127.0.0.1:8123/games/n08/index.html?hold');await p.waitForFunction('window.done',{timeout:150000});await p.evaluate('__game.G.st.pause=true');
let t=0,ph='',n=0,since=0;const shot=async k=>{await p.evaluate('__game.G.st.render()');await p.screenshot({path:`${pre}${k}.png`})};
while(t<+max){await p.evaluate(()=>__game.sim(.5));t+=.5;since+=.5;const s=await p.evaluate('__game.state()');if(s.phase!==ph){console.log(t,s.phase,'baked',s.baked,'stock',s.stock,'cust',s.customers,'loop',s.loop,'troph',s.trophies);ph=s.phase;since=0;n++}
 if(ph!=='free'&&(want?want.includes(ph+since):(since===1||since===3.5||since===7)))await shot(`${String(n).padStart(2,'0')}_${ph}_${since}`);if(s.loop>=1&&ph==='free'&&since===3){await shot('99_after');break}}
console.log(JSON.stringify(await p.evaluate('__game.state()')),'errors',errs);await b.close();process.exit(0)})();
