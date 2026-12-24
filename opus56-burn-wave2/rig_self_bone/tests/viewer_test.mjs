// viewer.html を普通に開き、3 つのボタンを押して動きが切り替わることと、コンソールのエラー・警告が 0 件であることを確かめる
import { open } from './shoot.mjs'; import fs from 'fs';
for (const [W, H, n] of [[1280, 800, 'pc'], [390, 844, 'phone'], [844, 390, 'phone_yoko']]) {
  const s = await open({ W, H, DPR: 1, query: '' }), { pg } = s, r = [];
  const st = () => pg.evaluate(() => { const v = viewer, o = {}; for (const k in v.actions) o[k] = +v.actions[k].getEffectiveWeight().toFixed(2) * v.actions[k].isRunning(); const h = v.scene.getObjectByName('hand_R'), p = h.getWorldPosition(new v.THREE.Vector3()); return { w: o, on: [...document.querySelectorAll('nav [aria-pressed=true]')].map(b => b.dataset.anim), hand: p.toArray().map(x => +x.toFixed(3)), t: +v.mixer.time.toFixed(2) }; });
  for (const a of ['idle', 'wave', 'walk', 'idle']) { await pg.click(`button[data-anim=${a}]`); await pg.waitForTimeout(1300); const x = await st(); await pg.waitForTimeout(400); const y = await st(); const d = Math.hypot(...x.hand.map((v, i) => v - y.hand[i])); r.push(a); console.log(n, a, JSON.stringify(y), '0.4秒での右手の動き', (d * 1000).toFixed(1) + 'mm', y.on.join() === a && y.w[a] === 1 && d > 0 ? 'OK' : '!! NG'); if (process.argv[2]) await pg.screenshot({ path: `${process.argv[2]}/${n}_${a}.png` }); }
  await pg.click('#bones'); await pg.waitForTimeout(300); console.log(n, '骨の表示', await pg.evaluate(() => viewer.helper.visible)); if (process.argv[2]) await pg.screenshot({ path: `${process.argv[2]}/${n}_bones.png` });
  { const drv = s.log.filter(x => x.includes('GPU stall due to ReadPixels')), rest = s.log.filter(x => !drv.includes(x)); console.log(n, 'エラー・警告', rest.length, '件', rest.join(' | '), '（ほかに、撮影で画面を読み戻したときの描画ドライバーの性能メモ', drv.length, '件）'); }; await s.close();
}
{ const s = await open({ query: '?shot' }); const n = await s.pg.evaluate(async () => { const r = await fetch('nothing.glb'); return r.status; }); await s.close(); console.log('（確認用サーバーの 404 応答', n, '）'); }
