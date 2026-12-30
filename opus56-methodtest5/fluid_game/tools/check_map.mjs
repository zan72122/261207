// checks the semantic map against the running game: every item is brought into the picture, touched with a real pointer, and must answer as listed
// usage: node tools/check_map.mjs   (exit 1 when anything differs)
import {open} from './lib.mjs'; import fs from 'fs';
const map=JSON.parse(fs.readFileSync('semantic_map.json')),src=fs.readFileSync('web/src/game.js','utf8');const {p,errs,close}=await open('manual&dev&dpr=.35',{w:1194,h:834});
const served=await p.evaluate(()=>window.__game.map);let bad=0;const R=[];const say=(id,ok,m='')=>{if(!ok)bad++;R.push(`${ok?'OK':'NG'} ${id.padEnd(12)} ${m}`);console.log(R[R.length-1]);};
say('same file',JSON.stringify(served)===JSON.stringify(map),`${map.items.length} items`);
// 1. every act has code, every act in the code is listed
const acts=new Set(map.items.flatMap(i=>i.gestures.map(g=>g.act)));const code=await p.evaluate(()=>{const G=window.__dev.G;return{A:Object.keys(G.A_),D:[...new Set(Object.keys(G.D_).map(k=>k.replace(/[01]$/,'')))]};});const all=new Set([...code.A,...code.D]);
for(const a of acts)if(!all.has(a))say('act '+a,false,'listed but no code');for(const a of all)if(!acts.has(a))say('act '+a,false,'in the code but not listed');say('acts',true,`${acts.size} listed, ${all.size} in code`);
// 2. every state name exists
const get=(o,k)=>k.split('.').reduce((a,b)=>a===undefined||a===null?undefined:a[b],o);const s0=await p.evaluate(()=>window.__game.state());for(const i of map.items)for(const k of i.state)if(get(s0,k)===undefined)say('state '+i.id,false,k);
// 3. set the valley to its last state, so that everything is there to be touched
await p.evaluate(async()=>{const G=window.__dev.G,W=window.__dev.W,g=window.__game;await g.step(1,0);G.C.stop();const line=(a,b)=>{for(let i=0;i<=20;i++)W.dig(a[0]+(b[0]-a[0])*i/20,a[1]+(b[1]-a[1])*i/20,.34,1);};for(const k of[0,1,2]){const P=G.digPath(k);line(P[0],P[1]);line(P[1],P[2]);await g.step(3,0);}});
const until=async(f,m)=>{for(let i=0;i<m;i++){const s=await p.evaluate(()=>window.__game.step(1,0));if(f(s))return s;}return null;};
await until(s=>s.stage===2&&!s.film,40);await p.evaluate(()=>{const G=window.__dev.G,s=G.stones[2];s.x=14.75;s.y=3.86;G.sendStone(s,true);});await until(s=>s.stage>=3&&!s.film,120);await until(s=>s.breads>=5&&s.animals.every(a=>a==='seat'),90);await p.evaluate(()=>window.__dev.G.setGate(1));await until(s=>s.afloat,120);await until(s=>s.unicorn==='idle'||s.unicorn==='drink',160);await until(s=>!s.film,20);
const snap=()=>p.evaluate(()=>{const G=window.__dev.G,s=window.__game.state();return{s,L:G.fx.L.length};});
const view=async(q,far=6)=>{for(const az of[-90,-60,-120,-30,-150,60,120]){const a=await p.evaluate(([q,az,far])=>{const G=window.__dev.G,C=G.C;C.stop();G.idle=0;const E=window.__dev.E;window.__game.view([az,30,far,...q]);return window.__game.project(q);},[q,az,far]);if(!a)continue;const h=await p.evaluate(a=>window.__game.hit(...a),a);R.h=h;if(h.obj===view.id||(!view.id&&!h.obj))return a;}return null;};
const tap=async a=>{await p.mouse.move(...a);await p.mouse.down();await p.mouse.up();};
const drag=async(a,b)=>{await p.mouse.move(...a);await p.mouse.down();for(let k=1;k<=12;k++){await p.mouse.move(a[0]+(b[0]-a[0])*k/12,a[1]+(b[1]-a[1])*k/12);}};
for(const i of map.items){for(const g of i.gestures){
  await p.evaluate(()=>{const G=window.__dev.G;if(G.mode==='ride')G.dismount();G.path=null;G.busy=null;G.P.set('idle');});
  if(i.hud){const b=await p.locator(i.hud).boundingBox(),a=[b.x+b.width/2,b.y+b.height/2];if(g.on==='hold'){await p.mouse.move(...a);await p.mouse.down();await p.waitForTimeout(300);await p.mouse.up();const m0=(await snap()).s.morning;await p.mouse.down();await p.waitForTimeout(1900);await p.mouse.up();const m1=(await snap()).s;say(i.id,m1.morning===m0+1&&m1.stage===1,`short touch keeps, long press starts anew (${m0} -> ${m1.morning})`);continue;}
   const x=await snap();await tap(a);await p.evaluate(()=>window.__game.step(.2,0));const y=await snap();const k=i.state[0];say(i.id,y.s.taps[i.id]===x.s.taps[i.id]+1,`${k}: ${JSON.stringify(get(x.s,k))} -> ${JSON.stringify(get(y.s,k))}`);if(i.id==='hud_sound')await tap(a);continue;}
  if(i.id==='drop')await p.evaluate(()=>{const G=window.__dev.G;G.st.drops[3]=0;G.dropFx[3]=null;G.earn(3,[17,3.2,3.2]);G.dropFx[3].t=-60;});
  if(i.id==='rainbow')await p.evaluate(()=>{const G=window.__dev.G;if(!G.st.finale){G.st.finale=true;G.finale();}G.C.stop();G.rain=1;});
  if(i.id==='water'&&g.on==='tap')await p.evaluate(()=>{const G=window.__dev.G;G.st.jug=0;G.P.pos.set(5.2,6.6,G.W.ground(5.2,6.6));});
  const spots={ground:[16,2.6,2.0],scenery:[16,2.6,2.0],sand:[7.2,4.6,3.45],water:[4.9,7.65,3.25]};let q=spots[i.id]||await p.evaluate(id=>window.__game.pos(id),i.id);if(!q){say(i.id,false,'not there');continue;}
  view.id=spots[i.id]?null:i.id;let a=await view(q,i.id==='rainbow'?14:i.id==='mio'?5:6);if(!a){say(i.id+' '+g.on,false,'could not be picked, got '+JSON.stringify(R.h));continue;}
  const x=await snap();if(g.on==='tap'){await tap(a);await p.evaluate(()=>window.__game.step(.1,0));const y=await snap();let ok=y.s.taps[i.id]>x.s.taps[i.id],m=`taps ${x.s.taps[i.id]} -> ${y.s.taps[i.id]}, particles of light ${x.L} -> ${y.L}`;
    if(i.id==='ground'){const z=await p.evaluate(()=>window.__game.step(1.5,0));ok=ok&&Math.hypot(z.mio.x-x.s.mio.x,z.mio.y-x.s.mio.y)>.3;m+=`, Mio walked ${Math.hypot(z.mio.x-x.s.mio.x,z.mio.y-x.s.mio.y).toFixed(1)} m`;}
    if(i.id==='water'){const z=await p.evaluate(()=>window.__game.step(5,0));ok=ok&&z.jug>0;m+=`, jug ${x.s.jug} -> ${z.jug}`;}
    if(i.id==='sluice'){ok=ok&&y.s.gateT!==x.s.gateT;m+=`, gate ${x.s.gateT} -> ${y.s.gateT}`;await p.evaluate(()=>window.__dev.G.setGate(1));}
    if(i.id==='boat'){const z=await p.evaluate(()=>window.__game.step(9,0));ok=ok&&(z.mode==='boat'||z.isle);m+=`, isle ${x.s.isle} -> ${z.isle}`;}
    if(i.id.startsWith('pot')){const z=await until(s=>s.pots[+i.id[3]]>=1,40);ok=ok&&!!z;m+=`, lamp ${x.s.pots[+i.id[3]]} -> ${z?z.pots[+i.id[3]]:'?'}`;}
    if(i.id==='unicorn'){const z=await until(s=>s.mode==='ride',45);ok=ok&&!!z;m+=`, riding ${!!z}`;}
    if(i.id==='drop'){const z=await p.evaluate(()=>window.__game.step(2,0));ok=ok&&z.drops[3]===1;m+=`, drop ${x.s.drops[3]} -> ${z.drops[3]}`;}
    say(i.id+' tap',ok,m);}
  else{const to=i.id==='sluice'?[a[0],a[1]-130]:[a[0]+120,a[1]+20];await drag(a,to);await p.evaluate(()=>window.__game.step(.2,0));const mid=await snap();await p.mouse.move(...to);await p.mouse.up();await p.evaluate(()=>window.__game.step(1,0));const y=await snap();let ok=false,m='';for(const k of i.state){const u=JSON.stringify(get(x.s,k)),v=JSON.stringify(get(y.s,k));if(u!==v||u!==JSON.stringify(get(mid.s,k))){ok=true;}m+=`${k}: ${u} -> ${v}  `;}say(i.id+' drag',ok,m);if(i.id==='sluice')await p.evaluate(()=>window.__dev.G.setGate(1));}
 }}
say('page errors',errs.length===0,JSON.stringify(errs.slice(0,3)));fs.mkdirSync('work',{recursive:true});fs.writeFileSync('work/check_map.txt',R.join('\n')+'\n');console.log(bad?`${bad} differences`:'map and game agree');await close();process.exit(bad?1:0);
