// 遊びの通し：1) 触らず自動の手本だけ 2) 蝶と花びらと畑を順に触る子 3) でたらめに触る子。どれも止まらず一周するか
import { open, report, SEED } from './lib.mjs'; const R = report('遊び'), mode = process.argv[2] || 'demo', seed = +(process.argv[3] || 7), { b, p, errs } = await open();
const r = await p.evaluate(`(()=>{${SEED(seed)}const a=window.__game,G=a.game,L=[];let t=0,nan=0,stall=0,last=0,prog='',taps=0;const dt=1/30,mode='${mode}',idle0=mode==='demo';
 while(t<420&&G.round<1){a.step(dt);t+=dt;if(!isFinite(G.rig.p[0]+a.cam.eye[1]))nan++;const s=G.phase+G.opened+'|'+G.stock+'|'+G.F.map(f=>f.fill).join();if(s!==prog){prog=s;last=t}stall=Math.max(stall,t-last);
  if(mode==='follow'&&G.phase==='play'&&!G.goal&&!G.act&&!G.pourF&&Math.random()<dt*0.8){const q=G.advise();if(q){a.input.touch();q.w?G.chase(q.w):G.walk(q.x+(Math.random()-.5)*4,q.z+(Math.random()-.5)*4);taps++}}
  if(mode==='random'&&Math.random()<dt*0.45){a.input.moved=false;a.cam.matrices(480,360);a.input.touch();a.input.tap(30+Math.random()*420,60+Math.random()*290);taps++;if(Math.random()<.3)a.cam.tyaw+=Math.random()*2-1}
 }return{t,round:G.round,nan,stall,taps,opened:G.opened,log:G.log.filter(e=>/hush|tree-bloom|storm|again/.test(e[1])).map(e=>(+e[0]).toFixed(0)+'秒:'+e[1])}})()`);
await b.close(); R.note(`${mode} 乱数${seed}：${r.log.join(' → ')}／触れた回数 ${r.taps}／最長の停滞 ${r.stall.toFixed(0)} 秒`);
R.ok(r.nan === 0, `数値の異常 ${r.nan}`); if (mode === 'random') { R.ok(r.round === 1, `でたらめに触っても一周できる（${r.t.toFixed(0)} 秒、開いた畑 ${r.opened}）`); R.ok(r.t < 300, `でたらめに触っても5分以内（${r.t.toFixed(0)} 秒）`); R.ok(r.stall < 45, '45秒以上なにも進まない時間がない'); } else { R.ok(r.round === 1, `一周して蕾へ戻り、また始まる（${r.t.toFixed(0)} 秒）`); R.ok(r.t > 120 && r.t < 300, '1回の遊びが2〜5分'); } R.end(errs);
