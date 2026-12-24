// 開いた後に画面を回しても、全身と振った手が収まり、ボタンに隠れないことを確かめる
import { open } from './shoot.mjs';
const s = await open({ W: 844, H: 390, query: '' }), { pg } = s;
for (const [w, h] of [[844, 390], [390, 844], [844, 390], [1280, 800], [768, 1024], [360, 640]]) {
  await pg.setViewportSize({ width: w, height: h }); await pg.waitForTimeout(250);
  for (const [an, t] of [['wave', 1.07], ['walk', 0], ['idle', 1]]) {
    const r = await pg.evaluate(([an, t]) => { const v = viewer, T = v.THREE; v.seek(an, t); v.scene.updateMatrixWorld(true); const p = new T.Vector3(); let a = [9, 9, -9, -9]; const n = v.mesh.geometry.attributes.position.count; for (let i = 0; i < n; i += 7) { v.mesh.getVertexPosition(i, p); p.applyMatrix4(v.mesh.matrixWorld).project(v.camera); a = [Math.min(a[0], p.x), Math.min(a[1], p.y), Math.max(a[2], p.x), Math.max(a[3], p.y)]; } const W = innerWidth, H = innerHeight, b = [(a[0] + 1) / 2 * W, (1 - a[3]) / 2 * H, (a[2] + 1) / 2 * W, (1 - a[1]) / 2 * H], q = document.querySelector('nav').getBoundingClientRect(); return { b: b.map(Math.round), in: b[0] >= 0 && b[1] >= 0 && b[2] <= W && b[3] <= H, hit: b[0] < q.right && b[2] > q.left && b[1] < q.bottom && b[3] > q.top }; }, [an, t]);
    console.log(`${w}x${h}`, an, r.b.join(','), '体の高さ', Math.round((r.b[3] - r.b[1]) / h * 100) + '%', r.in && !r.hit ? 'OK' : '!! NG');
  }
}
console.log('エラー', s.log.filter(x => !x.includes('GPU stall')).length); if (process.argv[2]) await pg.screenshot({ path: process.argv[2] }); await s.close();
