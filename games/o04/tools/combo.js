/* 手ざわりの組み合わせ実験。変形量 D × 戻り速度 R × 落下速度 V × 着地の沈み込み K の16通りと、ゲームの実際の3段階をコマ撮りにする。
   node tools/combo.js <出力フォルダ> [並びの種]   → A.png〜S.png（どの設定かは書かない）と key.json（答え） */
const T = require('./shot.js'), fs = require('fs'), { measure: drop } = require('./weight.js'), { measure: press } = require('./feel.js');
const LV = { D: [{ sink1: .10, sink2: .10, squash: .80 }, { sink1: .22, sink2: .25, squash: 1.9 }], R: [{ bodyHz: 2.8, localHz: 4.7 }, { bodyHz: 6.2, localHz: 10.4 }], V: [{ fallG: [10,10], fallV: [5.5,5.5] }, { fallG: [31,31], fallV: [42,42] }], K: [{ sink: .12, dent: .15 }, { sink: .36, dent: 1 }] };
const CACHE = require('path').join(process.argv[2], 'solve.json'), SOL = fs.existsSync(CACHE) ? JSON.parse(fs.readFileSync(CACHE)) : {};
const list = []; for (let i = 0; i < 16; i++) { const b = [i>>3&1, i>>2&1, i>>1&1, i&1], { sink, dent, ...f } = { ...LV.D[b[0]], ...LV.R[b[1]], ...LV.V[b[2]], ...LV.K[b[3]] }; let lo = .02, hi = .75; if (SOL[i]) lo = hi = SOL[i]; else for (let k = 0; k < 8; k++) { const m = (lo+hi)/2; f.landSink = [m, m]; if (drop(.5, f).W2 < sink) lo = m; else hi = m; } // 落下速度を変えても、沈む深さが同じになるように合わせる
  f.landSink = [(lo+hi)/2, (lo+hi)/2]; SOL[i] = f.landSink[0];
  list.push({ name: 'DRVK'.split('').map((k, j) => k + '−＋'[b[j]]).join(' '), b, W: .5, feel: f, dent }); }
for (const [n, W] of [['ゲームの軽い実', 0], ['ゲームの中くらい', .5], ['ゲームの重い実', 1]]) list.push({ name: n, W, feel: {}, dent: null });
for (const c of list) { const d = drop(c.W, c.feel), p = press(c.feel); c.m = { 押し沈み: p.F3b, 見えるつぶれ: p.F7, 返りms: p.F4a, ゆれHz: p.F4c, 落下s: d.W1, 着地の沈み: d.W2, 沈みきりms: d.W3, はね: d.W4 }; for (const k in c.m) c.m[k] = +c.m[k].toFixed(3); }
(async () => {
  const dir = process.argv[2]; fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(CACHE, JSON.stringify(SOL)); let s = +(process.argv[3] || 7) * 7919 % 2147483647; const R = () => (s = s * 16807 % 2147483647) / 2147483647, ord = list.map((_, i) => i); for (let i = ord.length - 1; i > 0; i--) { const j = R()*(i+1)|0; [ord[i], ord[j]] = [ord[j], ord[i]]; }
  const key = {}; ord.forEach((n, i) => { key['ABCDEFGHIJKLMNOPQRS'[i]] = list[n]; }); const codes = Object.keys(key);
  await Promise.all([0,1,2].map(async w => { for (let j = w; j < codes.length; j += 3) { const c = key[codes[j]], o = await T.open({ w: 800, h: 560 }), { p } = o;
    await p.evaluate(c => { document.getElementById('t')?.remove(); O04.S.touched = true; O04.H.cool = 1e9; /* お手本の手を出さない */ run(.3); const F = O04.fruits, f = F[5], s = f.s; for (const q of F) if (q.on && q !== f) { q.on = false; q.back = 1e9; } const m0 = { ...SOFT.FEEL }; Object.assign(SOFT.FEEL, c.feel); f.kind = 0; f.seed = 7; f.G = .8;
      const lock = () => { f.mix = [1,.12,.12]; f.G = .8; f.C = 0; f.ripe = false; f.s.W = c.W; s.St = 1; f.glow = .1; f.pop = 0; f.gT = 0; f.seen = true; f.ghost = true; /* 育ち・ひび・平たくなる変化を止め、手ざわりだけを比べる */ }; lock(); s.reset(1); s.hx = f.sx = 0; s.hz = f.sz = 1.6; s.place(); const dent = O04.B.dent; if (c.dent !== null) O04.B.dent = (x, z, r, d) => dent(x, z, r, c.dent * Math.min(1, d*3));
      window.go = t => { for (let i = 0; i < Math.round(t*240); i++) { O04.update(1/240); lock(); O04.S.idle = 0; O04.parts = O04.parts; } }; go(1.5);
      const out = window.cv2 = document.createElement('canvas'); out.width = 16*112 + 30; out.height = 2*176 + 26; const x = out.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, out.width, out.height); x.font = 'bold 20px sans-serif'; const src = document.getElementById('c'), q = O04.g.project([0, 0, 1.6]);
      window.cell = (i, r) => { O04.draw(); const w = 168, h = 264; x.drawImage(src, q[0] - w/2, q[1] - h + 42, w, h, 28 + i*112, r*180 + 2, 110, 172); }; x.fillStyle = '#333'; x.fillText('1', 6, 90); x.fillText('2', 6, 270);
      const a = at(5, 0, -.28); cell(0, 0); let h = O04.pick(...a).h, k = s.grab(h.i, O04.g.ray(...a)); for (let i = 1; i < 16; i++) { go(1/15); if (i === 6) { cell(i, 0); s.release(k); continue; } cell(i, 0); }
      go(1.5); s.shift(0, 1.5, 0); s.fv = [0,0,0]; s.air = true; cell(0, 1); for (let i = 1; i < 16; i++) { go(1/15); cell(i, 1); } }, c);
    fs.writeFileSync(`${dir}/${codes[j]}.png`, Buffer.from((await p.evaluate(() => cv2.toDataURL('image/png'))).split(',')[1], 'base64')); if (o.log.some(l => /^ERR|error:/.test(l))) console.log(o.log.join('\n')); await o.close(); } }));
  fs.writeFileSync(`${dir}/key.json`, JSON.stringify(key, null, 1)); console.log(codes.map(k => k + ' ' + key[k].name + ' ' + JSON.stringify(key[k].m)).join('\n'));
})();
