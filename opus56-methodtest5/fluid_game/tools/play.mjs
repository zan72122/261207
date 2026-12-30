// plays the whole game with a finger only (taps and drags sent as pointer events) on a manual clock.
// usage: node tools/play.mjs [outDir] [shots]   -> prints a time line, checks each link of the chain, exits 1 on failure
import {open} from './lib.mjs'; import fs from 'fs';
const out=process.argv[2]||'work/play',shots=process.argv.includes('shots');fs.mkdirSync(out,{recursive:true});const[w,h]=[1194,834];
const {p,errs,ext,close}=await open('manual&dev&dpr='+(shots?1:.35),{w,h});
const st=()=>p.evaluate(()=>window.__game.state()),step=(s,d=0)=>p.evaluate(([s,d])=>window.__game.step(s,d),[s,d]),proj=q=>p.evaluate(q=>window.__game.project(q),q),pos=id=>p.evaluate(id=>window.__game.pos(id),id);
let fails=0;const log=[],t0=Date.now();const say=async(m,ok)=>{const s=await st();const l=`${ok===undefined?'   ':ok?'OK ':'NG '} T ${s.T.toFixed(1).padStart(6)}s  ${m}`;if(ok===false)fails++;console.log(l);log.push(l);return s;};
const shot=async n=>{if(!shots)return;await step(1/30,1);await p.screenshot({path:`${out}/${n}.png`});};
const onscreen=q=>q&&q[0]>12&&q[1]>12&&q[0]<w-12&&q[1]<h-12;
async function until(f,max,n=1){let s=await st();const a=s.T;while(!f(s)&&s.T-a<max)s=await step(n);return[f(s),s,s.T-a];}
async function idle(){await until(s=>!s.film&&!s.mio.moving&&s.mode!=='boat',25,.5);}
async function tapW(q){await step(1/30,1);const a=await proj(q);if(!onscreen(a))return null;const hit=await p.evaluate(a=>window.__game.hit(...a),a);await p.mouse.move(...a);await p.mouse.down();await step(1/15);await p.mouse.up();await step(1/15);return hit;}
// brings something into the picture by dragging the view and walking, like a player would
const G=a=>p.evaluate(a=>window.__game.hit(...a),a);
async function look(dir=1){for(const a of[[600,700],[250,700],[950,700],[600,250],[250,250],[950,250],[120,500],[1080,500],[600,500]]){const h=await G(a);if(h.obj&&/stone|sluice/.test(h.obj))continue;if(h.g&&h.g.inb&&(h.g.soft>.05||h.g.water>.03))continue;await p.mouse.move(...a);await p.mouse.down();const m=dir*(a[0]<600?26:-26);for(let k=1;k<=10;k++){await p.mouse.move(a[0]+k*m,a[1]);await step(1/30);}await p.mouse.up();await step(.5);return true;}return false;}
async function reach(q,near=4.5){let last=null;for(let i=0;i<16;i++){let s=await st();const d=Math.hypot(s.mio.x-q[0],s.mio.y-q[1]);await step(.05,1);const a=await proj(q);if(d<near&&onscreen(a))return true;let gone=false;if(d>=near*.8){for(const f of[.12,.3,.5,.7,.85]){const g=[q[0]+(s.mio.x-q[0])*f,q[1]+(s.mio.y-q[1])*f];g[2]=await p.evaluate(g=>window.__dev.G.nav.z(...g),g);const b=await proj(g);if(!onscreen(b))continue;const h=await G(b);if(h.obj||!h.g||!h.g.inb||h.g.water>.05||Math.hypot(h.g.x-g[0],h.g.y-g[1])>.6)continue;await tapW(g);await until(s=>!s.mio.moving,14,.5);await step(.5);const e=await st();if(Math.hypot(e.mio.x-s.mio.x,e.mio.y-s.mio.y)>.4){gone=true;break;}}}if(!gone)await look();}return false;}
async function tapId(id){const q=await pos(id);if(!q){await say('no '+id,false);return null;}await reach(q);const h=await tapW(await pos(id));return h;}
async function dragW(P,dur=1.2){await step(1/30,1);const a=await proj(P[0]);if(!onscreen(a))return false;await p.mouse.move(...a);await p.mouse.down();const n=Math.round(dur*30);for(let k=1;k<=n;k++){const u=k/n*(P.length-1),i=Math.min(P.length-2,Math.floor(u)),e=u-i;const q=await proj([0,1,2].map(j=>P[i][j]+(P[i+1][j]-P[i][j])*e));if(q)await p.mouse.move(...q);await step(1/30);}await p.mouse.up();await step(.1);return true;}
const dig=k=>p.evaluate(k=>window.__dev.G.digPath(k).map(q=>[q[0],q[1],window.__dev.W.ground(q[0],q[1])]),k);
try{
 await step(5);await say('start');await shot('01_start');
 for(const k of[0,1,2]){if(k)await until(s=>s.water.beds[0]>25,30);const P=await dig(k);await reach(P[1],6);const ok=await dragW(P,1.6);const s=await st();await say(`dig ${k} dug=${s.dug.toFixed(2)} N=${s.water.N}`,ok&&s.dug>0);await shot('02_dig'+k);const[r,,d]=await until(s=>s.water.beds[k]>25,25);await say(`water in bed ${k} after ${d.toFixed(0)}s`,r);if(k===0){await until(s=>s.bloom[0],14);await shot('03_bloom');}}
 {const[r,s,d]=await until(s=>s.bloom.every(Boolean),40);await say(`3 beds bloom after ${d.toFixed(0)}s butterflies=${s.butterflies}`,r);}
 {const[r,s,d]=await until(s=>s.stage===2&&!s.film,30);await say(`bud open, stage 2, drops ${s.drops}`,r);await shot('04_bud');}
 await tapW([11.4,2.2,2.5])||0;await idle();for(const q of[[11.5,2.2,2.4],[13.0,2.6,1.95]]){await reach(q,2.2);}await say('down the slope',(await st()).mio.x>10.8);
 {const q=(await st()).stones[2];await reach([...q.slice(0,2),2.3]);await shot('05_river');const ok=await dragW([[q[0],q[1],2.35],[(q[0]+14.75)/2,(q[1]+3.86)/2,2.3],[14.75,3.86,2.0]],1.4);await step(1.5);const s=await st();await say(`stone at ${s.stones[2]}`,ok&&Math.hypot(s.stones[2][0]-14.75,s.stones[2][1]-3.86)<.5);await shot('06_dam');}
 {const[r,s,d]=await until(s=>s.water.race>1.5,60);await say(`river level ${s.water.race.toFixed(2)} after ${d.toFixed(0)}s`,r);}
 {const[r,s,d]=await until(s=>s.spun,60);await say(`wheel ${s.water.wheelW.toFixed(2)} rad/s after ${d.toFixed(0)}s`,r);await step(1.5);await shot('07_wheel');}
 {const[r,s,d]=await until(s=>s.breads>=1,60);await say(`first bread after ${d.toFixed(0)}s`,r);}
 {const[r,s,d]=await until(s=>s.stage===3&&!s.film,60);await say(`gate lifted, stage 3 after ${d.toFixed(0)}s breads=${s.breads} ${s.animals}`,r);await shot('08_gate');}
 {const[r,s,d]=await until(s=>s.drops[3],90);await say(`5 breads + green drop after ${d.toFixed(0)}s ${s.animals}`,r);await shot('09_friends');}
 for(const q of[[19.6,4.55,2.0],[22.6,4.1,.5],[24.0,3.4,.4]])await reach(q,1.6);await say('at the lake',(await st()).mio.x>21.5);
 {const g=await pos('sluice');await reach(g,4);const ok=await dragW([g,[g[0],g[1],g[2]-.8]],.8);await step(.8);const s=await st();await say(`sluice ${s.gateT}`,ok&&s.gateT===1);await shot('10_sluice');}
 {const[r,s,d]=await until(s=>s.afloat,150);await say(`boat floats, lake ${s.lake.toFixed(3)} after ${d.toFixed(0)}s N=${s.water.N}`,r);}
 {const h=await tapId('boat');const[r,s,d]=await until(s=>s.isle&&s.mode==='walk',30);await say(`on the island after ${d.toFixed(0)}s hit=${h&&h.obj}`,r);await shot('11_isle');}
 for(const k of[0,1,2]){let r,s,d;for(let a=0;a<3;a++){await idle();await tapId('pot'+k);[r,s,d]=await until(s=>s.pots[k]>=1,16);if(r)break;}await say(`pot ${k} lit after ${d.toFixed(0)}s jug=${s.jug}`,r);}await shot('12_lamps');
 {const[r,s,d]=await until(s=>s.unicorn==='drink'||s.unicorn==='idle',160);await say(`unicorn drinks after ${d.toFixed(0)}s lake ${s.lake.toFixed(3)}`,r);await shot('13_unicorn');}
 {const[r,s,d]=await until(s=>s.finale,30);await say(`rainbow after ${d.toFixed(0)}s drops ${s.drops}`,r);await step(7);await shot('14_rainbow');await until(s=>!s.film,20);}
 {const h=await tapId('unicorn');const[r,s,d]=await until(s=>s.mode==='ride',40);await say(`riding after ${d.toFixed(0)}s hit=${h&&h.obj}`,r);await shot('15_ride');await tapId('unicorn');await step(1);await say('off again',(await st()).mode==='walk');}
}catch(e){console.log('EXC',e);fails++;}
console.log('errors',errs.length,errs.slice(0,5),'external requests',ext.length,'wall',((Date.now()-t0)/1000).toFixed(0)+'s');fs.writeFileSync(out+'/log.txt',log.join('\n')+`\nerrors ${errs.length} external ${ext.length}\n`);await close();process.exit(fails||errs.length?1:0);
