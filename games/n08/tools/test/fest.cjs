// node fest.js pre w h "phase+sec,..." maxsec : 12匹そろった状態をすぐに作り、山場だけを放置で走らせる
const {chromium}=require('playwright');(async()=>{const [,,pre,w,h,only,max,url]=process.argv;const want=only.split(',');const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:+w,height:+h}});let errs=0;
p.on('console',m=>{const t=m.text();if(/GL Driver|GPU stall/.test(t))return;if(m.type()==='error'){errs++;console.log('[c]',t.slice(0,900))}});p.on('pageerror',e=>{errs++;console.log('[e]',(e.stack||e.message).slice(0,900))});
await p.goto(url||'http://127.0.0.1:8123/games/n08/index.html?hold');await p.waitForFunction('window.done',{timeout:150000});await p.evaluate('__game.G.st.pause=true');
await p.evaluate(async()=>{const g=__game;await g.sim(3);g.fn.quick();await g.sim(.5)});
let t=0,ph='',since=0;const W0=Date.now();while(t<+max){await p.evaluate(()=>__game.sim(.5,1/40));t+=.5;since+=.5;const s=await p.evaluate('__game.state()');if(s.phase!==ph){console.log(t,s.phase,'live',s.live,'pile',s.pile,'big',s.big,'scoop',s.scoop,'fed',s.fed,'ms',Date.now()-W0);ph=s.phase;since=0}
 if(want.includes(ph+since)){await p.evaluate('__game.G.st.render()');await p.screenshot({path:`${pre}${ph}_${since}.png`});if(want.at(-1)===ph+since)break}}
console.log(JSON.stringify(await p.evaluate('__game.state()')),'errors',errs);await b.close();process.exit(0)})();
