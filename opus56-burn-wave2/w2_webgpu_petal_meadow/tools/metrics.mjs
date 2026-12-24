// .tmp/final/*.log（撮影時の記録）と画角の幾何から shots/metrics.json と METHOD 用の表を作る
import fs from 'node:fs';
import { World } from '../src/world/world.js';
import { SHOTS } from '../src/shots.js';
const w = new World(1).build(), T = w.T, names = { '1_wide': 'wide', '2_empty': 'empty', '3_princess': 'princess', '4_face': 'face', '5_mid': 'mid', '6_far': 'far', '7_top': 'top', '8_detail': 'detail' }, out = {};
const ray = (e, d) => { let t = 0.2; for (let i = 0; i < 4000; i++) { const p = [e[0] + d[0] * t, e[1] + d[1] * t, e[2] + d[2] * t], g = p[1] - T.heightAt(p[0], p[2]); if (g < 0.02) return t; t += Math.max(0.03, g * 0.35); if (t > 9000) return null; } return null; };
for (const [n, k] of Object.entries(names)) {
  const f = `.tmp/final/${n}.log`; if (!fs.existsSync(f)) continue; const L = fs.readFileSync(f, 'utf8').split('\n'), J = L.filter((l) => l.startsWith('{')).map((l) => JSON.parse(l)), st = J.find((j) => j.草花個体 != null) || {}, ms = J.find((j) => j.全体ms != null) || {}, err = L.find((l) => l.startsWith('エラー数')) || '';
  const c = SHOTS[k](w), [W, H] = st.解像度 || [1600, 900], tan = Math.tan((c.fov * Math.PI) / 360), f3 = c.target.map((v, i) => v - c.eye[i]), l = Math.hypot(...f3), F = f3.map((v) => v / l), R = (() => { const a = [-F[2], 0, F[0]], q = Math.hypot(...a) || 1; return a.map((v) => v / q); })(), U = [R[1] * F[2] - R[2] * F[1], R[2] * F[0] - R[0] * F[2], R[0] * F[1] - R[1] * F[0]];
  const at = (y) => { const d = F.map((v, i) => v + U[i] * y * tan), q = Math.hypot(...d), t = ray(c.eye, d.map((v) => v / q)); return t ? (t * 2 * tan) / H : null; }, mm = (m) => (m == null ? '空' : m < 0.01 ? (m * 1000).toFixed(2) + ' mm' : m < 1 ? (m * 100).toFixed(1) + ' cm' : m.toFixed(2) + ' m');
  const sub = k === 'princess' || k === 'face' || k === 'wide' ? Math.hypot(c.eye[0], c.eye[1] - T.heightAt(0, -9) - 1.5, c.eye[2] + 9) : null;
  out[n] = { 画角: k, 解像度: [W, H], 視野角: c.fov, 視点: c.eye.map((v) => +v.toFixed(2)), 画素実寸: { 下端: mm(at(-0.95)), 中央: mm(at(0)), 上寄り: mm(at(0.5)), ...(sub ? { 姫: mm((sub * 2 * tan) / H) } : {}) }, 性能: ms, 草花個体: st.草花個体, 静的個体_可視: st.静的個体_可視, 花びら: st.花びら, 描画インスタンス合計: (st.草花個体 || 0) + (st.静的個体_可視 || 0) + (st.花びら || 0), 草花三角形: st.草花三角形, 静的三角形: st.静的三角形, 風速: st.風速, 時刻: st.時刻, エラー: err };
}
fs.writeFileSync('shots/metrics.json', JSON.stringify(out, null, 1)); console.log('| 画角 | 解像度 | フレーム ms（CPUソフトウェア描画） | 草花個体 | 立体部品 | 花びら | 合計 | 1画素の実寸（下端／中央／上寄り） |\n|---|---|---|---|---|---|---|---|');
for (const [n, o] of Object.entries(out)) console.log(`| ${n} | ${o.解像度.join('×')} | ${o.性能.全体ms} | ${o.草花個体?.toLocaleString()} | ${o.静的個体_可視?.toLocaleString()} | ${o.花びら?.toLocaleString()} | ${o.描画インスタンス合計.toLocaleString()} | ${Object.entries(o.画素実寸).map(([k, v]) => (k === '姫' ? '姫 ' : '') + v).join('／')} |`);
