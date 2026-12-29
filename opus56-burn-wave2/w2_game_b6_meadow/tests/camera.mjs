// すり抜け：見回し・平行移動・拡大縮小をでたらめに混ぜて動かし、目が地面・幹・枝・樹冠・小物に入らないかを毎コマ調べる
import { open, report, SEED } from './lib.mjs'; const R = report('すり抜け'), { b, p, errs } = await open();
const r = await p.evaluate(`(()=>{${SEED(+(process.argv[2] || 3))}const a=window.__game,c=a.cam,I=a.input,W=a.W;a.cam.matrices(480,360);a.intro=1;a.game.auto=true;let n=0,bad=0,worst=9,gmin=9,near=9,jump=0,prev=null;const ev=[];
 const spots=[[0,3],[0,-4],[3,2],[-3,-2],...a.game.obst.map(o=>[o.x,o.z]),[20,10],[-30,20],[5,45],[-50,0]];
 for(let k=0;k<420;k++){const s=spots[k%spots.length];if(k%3===0){c.pan=[s[0]-a.rig.p[0],s[1]-a.rig.p[2]];a.panHold=a.time+99}const f=Math.random();const zt=k%5===0?.2:k%5===1?4:Math.exp((Math.random()-.5)*2.4);c.tdist=Math.min(135,Math.max(1.25,c.tdist*zt));for(let i=0;i<14;i++){I.orbit((Math.random()-.4)*60,(Math.random()-.5)*50);if(f<.4)I.pan((Math.random()-.5)*50,(Math.random()-.5)*50);a.step(1/30);const e=c.eye,m=c.free(e),g=e[1]-W.H(e[0],e[2]);n++;gmin=Math.min(gmin,g);if(m<worst){worst=m}if(m<-0.06){bad++;if(ev.length<4)ev.push([+m.toFixed(2),...e.map(v=>+v.toFixed(1)),+c.dist.toFixed(1)])}}}
 return{n,bad,worst,gmin,ev}})()`);
await b.close(); R.note(`${r.n} 通りの視点、地面からの最小の高さ ${r.gmin.toFixed(2)} m、当たりの余白の最小 ${r.worst.toFixed(2)} m ${JSON.stringify(r.ev)}`); R.ok(r.gmin > 0.25, '地面に潜らない'); R.ok(r.bad === 0, `幹・枝・樹冠・小物に入った視点 ${r.bad}`); R.end(errs);
