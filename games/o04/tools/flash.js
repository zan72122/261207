/* 明滅の検査。 node tools/flash.js [fest|beach]  なし＝7個の連鎖、fest＝夜のおまつりで大すいかを割り、同じ所を毎秒10回連打して花火を上げつづける、beach＝雨・波・風・砂を連打し、実を落としつづける。
   1/60秒ごとに描き、画面を区画に分けて、明→暗→明の往復（相対輝度差0.1以上・暗い側0.8未満）を数える。
   目安（WCAG 2.3.1）：どの1秒間でも3回を超える明滅が、画面の1/4以上に広がらないこと */
const T = require('./shot.js');
(async () => { const { p, close } = await T.open({ w: 320, h: 240 }); const r = await p.evaluate(kind => {
  const c = document.getElementById('c'), k = document.createElement('canvas'); k.width = 32; k.height = 24; const x = k.getContext('2d', { willReadFrequently: true }), F = [];
  if (kind === 'fest') { O04.S.touched = true; for (let i = 0; i < 7; i++) O04.fruits[i].on = false; O04.S.count = 12; O04.festival(); O04.S.todT = 2; run(8); O04.fruits[7].G = O04.fruits[7].ripe = 1; O04.fruits[7].s.St = O04.size(O04.fruits[7], 1); run(1); O04.ignite(O04.fruits[7]); }
  else if (kind === 'beach') { O04.S.touched = true; for (let i = 0; i < 7; i++) grow(i, [[0,0,2],[0,2,0]][i%2], .9); run(1); }
  else { for (let i = 0; i < 7; i++) grow(i, [[1,0,0],[0,1,0],[0,0,1],[1,1,0],[1,0,1],[1,1,1],[0,1,1]][i], 1); run(.5); O04.ignite(O04.fruits[5]); }
  const lin = v => { v /= 255; return v <= .04045 ? v/12.92 : Math.pow((v+.055)/1.055, 2.4); };
  for (let n = 0; n < (kind ? 240 : 150); n++) { if (kind === 'beach') { /* 雲・海・空・砂を順に毎秒10回、実は1秒に1回落とす */ if (n % 6 === 0) { const q = [[45,45],[150,78],[250,12],[160,215]][n/6%4]; ptr('down', 3, ...q); ptr('up', 3, ...q); } if (n % 60 === 30) { const s = O04.fruits[n/60%7|0].s; s.shift(0, 1.5, 0); s.air = true; } } else if (kind && n % 6 === 0) { ptr('down', 3, 160, 60); ptr('up', 3, 160, 60); } O04.update(1/60); O04.draw(); x.drawImage(c, 0, 0, 32, 24); const d = x.getImageData(0, 0, 32, 24).data, L = []; for (let i = 0; i < 768; i++) L.push(.2126*lin(d[i*4]) + .7152*lin(d[i*4+1]) + .0722*lin(d[i*4+2])); F.push(L); }
  const flashes = Array.from({ length: 768 }, () => []); for (let i = 0; i < 768; i++) { let ext = F[0][i], dir = 0; for (let n = 1; n < F.length; n++) { const v = F[n][i]; if (dir >= 0 && v > ext) ext = v; else if (dir <= 0 && v < ext) ext = v; else if (Math.abs(v - ext) >= .1 && Math.min(v, ext) < .8) { flashes[i].push(n); dir = v > ext ? 1 : -1; ext = v; } } }
  let worst = 0; for (let s = 0; s + 60 <= F.length; s++) { let a = 0; for (const f of flashes) if (f.filter(n => n >= s && n < s + 60).length / 2 > 3) a++; worst = Math.max(worst, a / 768); }
  const mean = F.map(L => L.reduce((a, b) => a + b) / 768); return { worst, lo: Math.min(...mean), hi: Math.max(...mean), wash: Math.max(...F.map(L => L.filter(v => v > .92).length / 768)) }; }, process.argv[2] || '');
  console.log(`1秒に3回を超えて明滅した区画：最大で画面の ${(r.worst*100).toFixed(1)}%（目安 25%未満）\n画面全体の平均輝度の幅：${r.lo.toFixed(2)}〜${r.hi.toFixed(2)}\nほぼ白く飛んだ区画：最大で画面の ${(r.wash*100).toFixed(1)}%`); await close(); })();
