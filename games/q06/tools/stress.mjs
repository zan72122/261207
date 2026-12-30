// 壊れにくさの検査。5歳児のでたらめな操作(連打・引っぱり・途中で離す・2本指・回転)を本物の PointerEvent で送り、
// そのあとも最後まで遊べるか、例外・NaN・海に落ちた犬・資源の溜まりがないかを見る。
//   node tools/stress.mjs <html> <段階> <種>        … でたらめ操作 → 最後まで
//   node tools/stress.mjs <html> voyage             … 4島を通しで2航海し、GPU資源が増え続けないか
import { open } from './play.mjs';
const [, , html, mode = '0', seed = '1'] = process.argv, voyage = mode === 'voyage', g = await open(html, { hash: `#test&s=${voyage ? 0 : mode}${voyage ? '' : '&b=' + (20 + +seed)}` });
await g.p.evaluate(() => {
  const cv = document.querySelector('canvas'), G = __q06.G; window.bad = [];
  window.ev = (type, x, y, id = 1) => cv.dispatchEvent(new PointerEvent(type, { clientX: x, clientY: y, pointerId: id, isPrimary: id === 1, bubbles: true, cancelable: true }));
  window.tap = (x, y) => { ev('pointerdown', x, y); ev('pointerup', x, y); };
  window.sane = (at) => { const d = G.dog.pos, c = G.cam.position; if (![d.x, d.y, d.z, c.x, c.y, c.z].every(Number.isFinite)) bad.push('NaN ' + at); if (G.phase === 'play' && !G.busy && !G.aboard && G.T.edge(d.x, d.z) < 0.02 && Math.abs(d.x - G.lay.pier.x) > 0.6) bad.push(`犬が海 ${d.x.toFixed(2)},${d.z.toFixed(2)} ` + at); if (G.jobs.length > 60) bad.push('仕事が溜まる ' + G.jobs.length); };
  // 正しい場所だけを触って、この島を終える。返り値は、かかった時間(秒)
  window.finish = (limit = 200) => { const st = G.stage, v = G.voyage, t0 = G.t; while (G.t - t0 < limit) { __q06.step(12); sane('仕上げ'); if (G.phase === 'finale' || G.stage !== st || G.voyage !== v) return G.t - t0; if (G.phase === 'bottle') tap(600, 500); else if (G.phase === 'play' && !G.busy && G.hud.loose && !G.hud.loose.busy) { const s = G.target(), p = G.screen(s.x, s.y, s.z); tap(p.x, p.y); } } bad.push(`終わらない 段階${st} ${G.phase} busy=${G.busy} cur=${G.cur}`); return -1; };
});
const out = { mode, seed: +seed };
if (voyage) {
  const mem = []; out.secs = [];
  for (let v = 0; v < 2; v++) { for (let s = 0; s < 4; s++) { out.secs.push(Math.round(await g.p.evaluate(() => finish()))); await g.step(60); const m = await g.draw(); mem.push(`${m.geometries}/${m.textures}`); }
    await g.step(400); const f = await g.st(); if (f.phase !== 'finale') out.noFinale = f; await g.p.evaluate(() => tap(500, 400)); await g.step(400); if ((await g.st()).phase !== 'finale') out.skipped = true; /* びん以外を触っても終わらない */ await g.p.evaluate(() => { const G = __q06.G, b = G.bottle.position, q = G.screen(b.x, 0.3, b.z); tap(q.x, q.y); }); await g.step(260); const a = await g.st(); if (a.stage !== 0 || a.jewels) out.noAgain = a; }
  out.mem = mem.join(' ');
} else {
  const rnd = `let q=${seed}*7919+13; const R=()=>((q=Math.imul(q^q>>>15,2246822519)+0x9e3779b9|0),((q^q>>>13)>>>0)/4294967296);`;
  out.monkey = await g.p.evaluate(`(()=>{ ${rnd} const G=__q06.G; let n=0,cost=0; const t0=G.t, W=()=>innerWidth*R(), H=()=>innerHeight*R();
    while(G.t-t0<75 && G.stage===${mode}){ const k=R(); n++;
      if(k<.45) tap(W(),H()); else if(k<.55){ for(let i=0;i<6;i++){ tap(W(),H()); __q06.step(2);} }
      else if(k<.8){ const x=R()<.4?110:W(), y=R()<.4?130:H(), X=W(), Y=H(); ev('pointerdown',x,y); for(let i=1;i<=8;i++){ __q06.step(3); ev('pointermove',x+(X-x)*i/8,y+(Y-y)*i/8); if(i===5&&R()<.3) ev('pointerdown',W(),H(),2);} ev(R()<.25?'pointercancel':'pointerup',X,Y); ev('pointerup',X,Y,2); }
      else if(k<.9){ const s=G.spots[R()*G.spots.length|0], p=G.screen(s.x,s.y,s.z); tap(p.x,p.y); if(R()<.5) tap(p.x+R()*60,p.y); }
      else { const m=G.landmarks[R()*G.landmarks.length|0], p=G.screen(m.x,.5,m.z); tap(p.x,p.y); }
      const a=performance.now(), s=2+R()*40|0; __q06.step(s); cost+=(performance.now()-a)/s; sane('でたらめ'); }
    return { 操作: n, 段階: G.stage, 掘った: G.stats, 更新ms: +(cost/n).toFixed(2) }; })()`);
  await g.p.setViewportSize({ width: 834, height: 1194 }); await g.step(5); await g.draw(); await g.p.setViewportSize({ width: 1366, height: 1024 }); await g.step(5); await g.draw();
  out.finish = Math.round(await g.p.evaluate(() => finish()));
}
out.bad = await g.p.evaluate(() => [...new Set(bad)].slice(0, 8)); console.log(JSON.stringify({ ...out, errors: g.errors.slice(0, 4), requests: g.requests.filter((r) => !r.startsWith('file:') && !r.startsWith('data:') && !r.startsWith('blob:')).length })); await g.b.close();
