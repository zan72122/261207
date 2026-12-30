// a child who only does what the white hand shows, and nothing else. no knowledge of the valley is used here.
// usage: node tools/hint.mjs [outDir] [shots]  -> time line; fails when no hand is shown for too long or the game does not reach the ride
import {open} from './lib.mjs'; import fs from 'fs';
const out=process.argv[2]||'work/hint',shots=process.argv.includes('shots');fs.mkdirSync(out,{recursive:true});const[w,h]=[1194,834];
const {p,errs,ext,close}=await open('manual&dev&dpr='+(shots?.8:.3),{w,h});const step=(s,d=0)=>p.evaluate(([s,d])=>window.__game.step(s,d),[s,d]),st=()=>p.evaluate(()=>window.__game.state());
let same=0,lastK='',fails=0,n=0,last=0,worst=0,key='',done={},evs=0;const t0=Date.now(),MAX=+(process.env.MAX||520);
const ms={bloom1:s=>s.bloom.some(Boolean),stage2:s=>s.stage>=2,stone:s=>s.stones.some(q=>Math.hypot(q[0]-14.75,q[1]-3.86)<.6),wheel:s=>s.spun,stage3:s=>s.stage>=3,friends:s=>s.drops[3],gate:s=>s.gateT>.5,boat:s=>s.afloat,isle:s=>s.isle,lamps:s=>s.lit===3,unicorn:s=>s.drops[6],rainbow:s=>s.finale,ride:s=>s.mode==='ride'};
const shot=async m=>{if(!shots)return;await step(1/30,1);await p.screenshot({path:`${out}/${m}.png`});};
let s=await step(3);
while(s.T<MAX){s=await step(.25);for(const k in ms)if(!done[k]&&ms[k](s)){done[k]=s.T;console.log(`OK  T ${s.T.toFixed(1).padStart(6)}s  ${k}`);await shot(k);last=s.T;}
 if(done.ride)break;if(done.rainbow&&!done.r2&&s.T-done.rainbow>9){done.r2=1;await shot("rainbow2");}if(s.film||s.mode==='boat'||s.mio.moving)last=Math.max(last,s.T-3);
 if(!s.hand){const g=s.T-last;if(g>worst)worst=g;if(g>25){fails++;console.log(`NG  T ${s.T.toFixed(1)}s  no hand for ${g.toFixed(0)}s goal=${s.goalKey} mio=${s.mio.x.toFixed(1)},${s.mio.y.toFixed(1)}`);await step(1/30,1);await p.screenshot({path:`${out}/nohand_${++n}.png`});last=s.T;if(fails>4)break;}continue;}
 // watch the hand for a moment, then copy it
 s=await step(1.2);if(!s.hand)continue;last=s.T;await step(1/30,1);s=await st();if(!s.hand)continue;same=s.goalKey===lastK?same+1:0;lastK=s.goalKey;if(same>9&&!s.goalKey.startsWith('play')){fails++;console.log('NG  the hand leads nowhere: '+s.goalKey);await p.screenshot({path:`${out}/stuck.png`});break;}const H=s.hand,P=H.pts;evs++;const hit=await p.evaluate(a=>window.__game.hit(...a),P[0]);
 if(H.drag){await p.mouse.move(...P[0]);await p.mouse.down();const N=36;for(let k=1;k<=N;k++){const u=k/N*(P.length-1),i=Math.min(P.length-2,Math.floor(u)),e=u-i;await p.mouse.move(P[i][0]+(P[i+1][0]-P[i][0])*e,P[i][1]+(P[i+1][1]-P[i][1])*e);await step(1/30);}await p.mouse.up();}
 else{await p.mouse.move(...P[0]);await p.mouse.down();await step(1/15);await p.mouse.up();}
 const a=await step(.5);console.log(`    T ${s.T.toFixed(1).padStart(6)}s  ${H.drag?'drag':'tap '} ${s.goalKey.padEnd(12)} at ${P[0].map(v=>Math.round(v))} hit=${hit.obj||'ground'} mio ${a.mio.x.toFixed(1)},${a.mio.y.toFixed(1)} N=${a.water.N}`);if(process.env.ALL)await shot('e'+String(evs).padStart(3,'0'));}
for(const k in ms)if(!done[k]){fails++;console.log('NG  never: '+k);}
console.log(`gestures ${evs}, longest time without a hand ${worst.toFixed(0)}s, errors ${errs.length} ${errs.slice(0,3)}, external ${ext.length}, wall ${((Date.now()-t0)/1e3).toFixed(0)}s`);await close();process.exit(fails||errs.length?1:0);
