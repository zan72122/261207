// D08専用の追加撮影（1回・25枚）：同じ世界・同じ瞬間で「濡れ／緑／花／雪／建物」を1つずつ消した絵を撮り、差＝その要素が画面を変えた分
const { open } = require('/home/user/261207/opus56-burn-wave1/p3_remake_o28/tools/cap.cjs');
const file = '/home/user/261207/opus56-burn-wave1/p3_remake_o28/original/index.html', O = __dirname;
(async () => {
  const g = await open({ file, out: O + '/split', seed: 18, scale: 1, fps: 2 });
  await g.step(1);
  await g.ev(() => { simField(0); window.__b = { B: B.slice(), GR: GR.slice(), W: W.slice(), S: S.slice(), lv: Object.fromEntries(Object.keys(SITE).map(k => [k, SITE[k].lv])) } });
  const shot = async n => { await g.ev(() => __game.render()); await g.shot(n) };
  await shot('0_full');
  for (let i = 0; i < 6; i++) { const c = await g.cloud(1); await g.tap(c.px, c.py, .5); await g.step(1) }
  await g.ev(() => { const d = document.getElementById('__dot'); if (d) d.remove(); hand.style.visibility = 'hidden' });
  const V = async tag => {
    await g.ev(() => simField(0)); await shot(tag + '_full');
    for (const k of ['W', 'GR', 'B', 'S']) { await g.ev(k => { const a = { W, GR, B, S }[k]; window.__k = a.slice(); a.set(__b[k]); if (k === 'B') { window.__bf = BF.slice(); BF.set(__b.B) } simField(0) }, k); await shot(tag + '_no' + k); await g.ev(k => { const a = { W, GR, B, S }[k]; if (k === 'B') BF.set(__bf); a.set(__k); simField(0) }, k) }
    await g.ev(() => { window.__lv = {}; window.__n = folks.length; for (const k in SITE) { __lv[k] = SITE[k].lv; if (SITE[k].lv !== __b.lv[k]) { SITE[k].lv = __b.lv[k]; rebuildSite(SITE[k]) } } }); await shot(tag + '_noHouse');
    await g.ev(() => { for (const k in SITE) if (SITE[k].lv !== __lv[k]) { SITE[k].lv = __lv[k]; rebuildSite(SITE[k]) } rebuildH(); rebuildLamps() });
  };
  await V('1just'); await g.step(5); await V('2_5s'); await g.step(10); await V('3_15s'); await g.step(15); await V('4_30s');
  console.log(JSON.stringify({ err: g.log.errors, st: await g.ev(() => ({ up: upgrades, folks: folks.length })) })); await g.browser.close();
})().catch(e => { console.error(e); process.exit(1) });
