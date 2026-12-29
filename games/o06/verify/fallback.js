// 半精度の描画先が使えない端末の予備経路：node verify/fallback.js [none|half] [保存先.png]
const { open } = require('./lib.js');
(async () => { const mode = process.argv[2] || 'none', out = process.argv[3];
  const init = `(()=>{const g=WebGL2RenderingContext.prototype.getExtension;WebGL2RenderingContext.prototype.getExtension=function(n){if(n==='EXT_color_buffer_float')return null;if(n==='EXT_color_buffer_half_float'&&'${mode}'==='none')return null;return g.call(this,n)};})()`;
  const o = await open({ q: '?seed=11&scale=.5', w: 1194, h: 834, dpr: 1, init });
  await o.pg.waitForFunction(() => window.__game && __game.ready(), null, { timeout: 60000 }); const r = await o.pg.evaluate(async () => { const S = Game; for (let i = 0; i < 8; i++) { const d = S.cells.filter(c => c.l < .3); if (d.length) __game.tap(d[(i*7)%d.length].sx, d[(i*7)%d.length].sy); __game.step(3); } __game.draw(); const gl = document.getElementById('c').getContext('webgl2'); return { err: gl.getError(), lamps: S.lamps.length }; });
  if (out) await o.pg.screenshot({ path: out, timeout: 60000 });
  console.log(mode, JSON.stringify(r), JSON.stringify(o.errs)); await o.close(); })();
