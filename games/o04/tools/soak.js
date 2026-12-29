/* 耐久：でたらめな複数指操作を早回しで続け、破綻・詰まり・漏れを探す。 node tools/soak.js [種] [実時間の秒] */
const T = require('./shot.js'), seed = +process.argv[2] || 1, WALL = +process.argv[3] || 45;
(async () => { const { p, log, close } = await T.open({ w: 320, h: 240 }); const r = await p.evaluate(([seed, WALL]) => {
  let s = seed * 7919 + 1; const R = () => (s = (s * 16807) % 2147483647) / 2147483647, gl = O04.g.gl, live = { b: 0, v: 0 }, out = { 作った数: 0, 分: 0, おまつり: 0, 最大連鎖: 0, 問題: [] }; for (const [c, d, k] of [['createBuffer','deleteBuffer','b'],['createVertexArray','deleteVertexArray','v']]) { const a = gl[c].bind(gl), z = gl[d].bind(gl); gl[c] = () => { live[k]++; out.作った数++; return a(); }; gl[d] = x => { live[k]--; z(x); }; }
  const S = O04.S, held = new Map(), end = performance.now() + WALL*1000; let pf = 0, empty = 0, n = 0, base = null, mx = 0;
  while (performance.now() < end && out.問題.length < 5) { n++; const W = innerWidth, H = innerHeight;
    for (let id = 1; id <= 3; id++) { const h = held.get(id); if (!h) { if (R() < .06) { const a = O04.fruits[R()*8|0], q = a.on && R() < .8 ? O04.g.project(a.s.m) : [R()*W, R()*H]; held.set(id, { x: q[0], y: q[1], t: 2 + R()*R()*60, vx: (R()-.5)*(R() < .5 ? 0 : 14), vy: (R()-.5)*(R() < .5 ? 0 : 14) }); ptr('down', id, q[0], q[1]); } } else { h.x += h.vx; h.y += h.vy; if (h.vx) ptr('move', id, h.x, h.y); if (--h.t < 0) { ptr(R() < .1 ? 'cancel' : 'up', id, h.x, h.y); held.delete(id); } } }
    if (n % 900 === 0) window.dispatchEvent(new Event(R() < .5 ? 'resize' : 'blur')); O04.update(1/60); if (n % 60 === 0) O04.draw();
    if (S.fest === 1 && pf !== 1) out.おまつり++; pf = S.fest; if (S.chain) out.最大連鎖 = Math.max(out.最大連鎖, S.chain.n); mx = Math.max(mx, O04.gums.length);
    for (const f of O04.fruits) if (f.on && !(isFinite(f.s.m[0]) && isFinite(f.s.energy) && Math.abs(f.s.m[0]) < 9 && f.s.S < 4)) { out.問題.push(`実${f.i}が破綻 ${f.s.m} S=${f.s.S} t=${S.t.toFixed(1)}`); f.on = false; }
    empty = O04.fruits.some(f => f.on) || S.chain ? 0 : empty + 1; if (empty === 60*16) out.問題.push('16秒以上、実がない t=' + S.t.toFixed(1)); if (O04.orns.length > 12) out.問題.push('かざり過多');
  }
  out.分 = +(n/3600).toFixed(1); out.割れた = S.split; out.グミ最大 = mx; out.残りバッファ = live.b; out.残りVAO = live.v; out.いまの場面 = ['昼','集まる','大すいか'][S.fest] + ' ロープ' + O04.orns.length; out.いまの断面 = O04.halves.length + O04.orns.length; return out; }, [seed, WALL]);
  console.log(JSON.stringify(r), log.filter(l => !/ReadPixels|GPU stall/.test(l)).slice(0, 5).join('\n')); await close(); })();
