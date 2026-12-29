/* 山場の明滅の検査。7個の連鎖を1/60秒ごとに描き、画面を区画に分けて、明→暗→明の往復（相対輝度差0.1以上・暗い側0.8未満）を数える。
   目安（WCAG 2.3.1）：どの1秒間でも3回を超える明滅が、画面の1/4以上に広がらないこと */
const T = require('./shot.js');
(async () => { const { p, close } = await T.open({ w: 320, h: 240 }); const r = await p.evaluate(kind => {
  const c = document.getElementById('c'), k = document.createElement('canvas'); k.width = 32; k.height = 24; const x = k.getContext('2d', { willReadFrequently: true }), F = [];
  for (let i = 0; i < 7; i++) grow(i, [[1,0,0],[0,1,0],[0,0,1],[1,1,0],[1,0,1],[1,1,1],[0,1,1]][i], 1); run(.5); O04.ignite(O04.fruits[5]);
  const lin = v => { v /= 255; return v <= .04045 ? v/12.92 : Math.pow((v+.055)/1.055, 2.4); };
  for (let n = 0; n < 150; n++) { O04.update(1/60); O04.draw(); x.drawImage(c, 0, 0, 32, 24); const d = x.getImageData(0, 0, 32, 24).data, L = []; for (let i = 0; i < 768; i++) L.push(.2126*lin(d[i*4]) + .7152*lin(d[i*4+1]) + .0722*lin(d[i*4+2])); F.push(L); }
  const flashes = Array.from({ length: 768 }, () => []); for (let i = 0; i < 768; i++) { let ext = F[0][i], dir = 0; for (let n = 1; n < F.length; n++) { const v = F[n][i]; if (dir >= 0 && v > ext) ext = v; else if (dir <= 0 && v < ext) ext = v; else if (Math.abs(v - ext) >= .1 && Math.min(v, ext) < .8) { flashes[i].push(n); dir = v > ext ? 1 : -1; ext = v; } } }
  let worst = 0; for (let s = 0; s + 60 <= F.length; s++) { let a = 0; for (const f of flashes) if (f.filter(n => n >= s && n < s + 60).length / 2 > 3) a++; worst = Math.max(worst, a / 768); }
  const mean = F.map(L => L.reduce((a, b) => a + b) / 768); return { worst, lo: Math.min(...mean), hi: Math.max(...mean), wash: Math.max(...F.map(L => L.filter(v => v > .92).length / 768)) }; });
  console.log(`1秒に3回を超えて明滅した区画：最大で画面の ${(r.worst*100).toFixed(1)}%（目安 25%未満）\n画面全体の平均輝度の幅：${r.lo.toFixed(2)}〜${r.hi.toFixed(2)}\nほぼ白く飛んだ区画：最大で画面の ${(r.wash*100).toFixed(1)}%`); await close(); })();
