/* JS 側の負荷（描画命令を出すところまで。GPU の時間は含まない） */
const T = require('./shot.js');
(async () => { const { p, close } = await T.open({ w: 400, h: 300 }); console.log(await p.evaluate(() => { const O = O04, t = f => { const a = performance.now(); f(); return performance.now() - a; }, avg = (n, f) => { const l = []; for (let i = 0; i < n; i++) l.push(t(f)); l.sort((a, b) => a - b); return `中央 ${l[n>>1].toFixed(2)}ms / 95% ${l[n*.95|0].toFixed(2)}ms / 最大 ${l[n-1].toFixed(2)}ms`; }, o = [];
  run(4); o.push('だれも触っていない   ' + avg(200, () => O.update(1/60))); ptr('down', 1, ...at(5)); ptr('down', 2, ...at(4)); o.push('2本指で押している     ' + avg(200, () => O.update(1/60))); ptr('up', 1, 0, 0); ptr('up', 2, 0, 0);
  for (let i = 0; i < 7; i++) grow(i, [1,1,0], 1); O.ignite(O.fruits[5]); o.push('7個の連鎖（2.5秒）   ' + avg(150, () => O.update(1/60))); o.push('グミ ' + O.gums.length + '個'); return o.join('\n'); })); await close(); })();
