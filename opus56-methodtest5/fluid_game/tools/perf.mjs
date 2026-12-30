// measures the running game in real time (not on the manual clock): solver step, surface, rules, triangles, draw calls, and whether the water keeps up with the clock
import {open} from './lib.mjs'; import os from 'os';
const dpr=process.argv[2]||'.25';const {p,errs,close}=await open('dev&dpr='+dpr+'&aa=0',{w:1194,h:834});const rows=[];
await p.evaluate(()=>{const G=window.__dev.G,u=G.update.bind(G);window.__u=[];G.update=(d,t)=>{const a=performance.now();u(d,t);window.__u.push(performance.now()-a);};});
const meas=async(name)=>{const a=await p.evaluate(()=>{window.__u.length=0;return{T:window.__dev.W.S.T,n:performance.now(),f:window.__dev.W.frames};});await p.waitForTimeout(6000);const r=await p.evaluate(a=>{const W=window.__dev.W,S=W.S,u=window.__u.slice().sort((x,y)=>x-y),i=window.__game.perf();return{N:S.N,loose:S.loose,step:S.step,surf:S.surf,rate:(S.T-a.T)/((performance.now()-a.n)/1000),upd:u[u.length>>1]||0,updMax:u[u.length-1]||0,frames:u.length,tris:i.tris,calls:i.calls,iters:S.iters,err:S.err};},a);rows.push({name,...r});console.log(name.padEnd(28),`N ${r.N} step ${r.step.toFixed(2)} ms surface ${r.surf.toFixed(2)} ms x${r.rate.toFixed(2)} passes ${r.iters} | rules ${r.upd.toFixed(2)} ms (max ${r.updMax.toFixed(1)}) | ${(r.tris/1e3).toFixed(0)}k tris ${r.calls} calls | ${r.frames} pictures`);};
const go=js=>p.evaluate(js),wait=async(f,m)=>{for(let i=0;i<m;i++){if(await p.evaluate(f))return true;await p.waitForTimeout(1000);}return false;};
console.log('cpu',os.cpus()[0].model,'x',os.cpus().length,'load',os.loadavg()[0].toFixed(2));
await p.waitForTimeout(5000);await meas('1 start');
await go(()=>{const G=window.__dev.G,W=window.__dev.W;window.line=(a,b)=>{for(let i=0;i<=20;i++)W.dig(a[0]+(b[0]-a[0])*i/20,a[1]+(b[1]-a[1])*i/20,.34,1);};for(const k of[0,1,2]){const P=G.digPath(k);line(P[0],P[1]);line(P[1],P[2]);}});
await wait(()=>window.__game.state().stage===2,60);await meas('2 three beds, brook');
await go(()=>{const G=window.__dev.G,s=G.stones[2];s.x=14.75;s.y=3.86;G.sendStone(s,true);G.P.pos.set(13.6,2.6,2);});await wait(()=>window.__game.state().spun,90);await p.waitForTimeout(5000);await meas('3 dam and wheel');
await wait(()=>window.__game.state().stage===3,90);await go(()=>{const G=window.__dev.G;G.setGate(1);G.P.pos.set(24,3.6,.4);});await wait(()=>window.__game.state().lakeFull,150);await p.waitForTimeout(4000);await meas('4 lake full');
console.log(JSON.stringify(rows));console.log('errors',errs.length,errs[0]||'');await close();
