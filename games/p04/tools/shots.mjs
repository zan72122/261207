// 納品用の静止画（1366×1024、2倍の細かさ）   node tools/shots.mjs [番号の並び 例 0123] [出力先]
import { open } from './shoot.mjs'; import fs from 'fs'; import { fileURLToPath } from 'url';
const T = n => Array.from({ length: 8 }, (_, i) => i < n), L = a => Array.from({ length: 8 }, (_, i) => a.includes(i)), FREE = { day: 2, phase: 'free', got: T(8), lit: T(8), cons: 3, tree: 3, free: true };
const out = process.argv[3] || fileURLToPath(new URL('../shots/', import.meta.url)); fs.mkdirSync(out, { recursive: true });
// go: ページ内で進める。look: [位置, 向き, 仰角, 画角]、ex: 露出、hud: 画面の印を残すか
const SHOTS = [
  { n: '01_day_plateau', save: { ...FREE, day: 0, phase: 'collect', got: T(2), lit: T(0), cons: 0, tree: 1, free: false }, tod: 0, ex: .9, p: [2.2, 8.6, 335, 'idle'], look: [[-.9, 1.55, 13.2], 9, 2.5, 50], owl: [.95, 9.3] },
  { n: '02_lantern_night', save: { ...FREE, day: 1, phase: 'light', got: T(6), lit: L([3, 1, 2, 0]), cons: 1, tree: 1, free: false }, tod: 1, ex: 2.7, p: [-9.4, 9.7, 40, 'cheer'], look: [[-7.2, 1.15, 12.9], -34, 1, 42], lit: 5 },
  { n: '03_observatory_inside', save: FREE, tod: 1, ex: 2.6, p: [.55, -14.6, 200, 'up'], look: [[-1.9, 1.75, -12.3], 34, 1, 60] },
  { n: '04_scope_constellation', save: { ...FREE, day: 1, phase: 'scope', got: T(6), lit: L([3, 1, 2, 0, 4, 5]), cons: 1, tree: 1, free: false }, scope: true },
  { n: '05_wish_third_night', save: { ...FREE, day: 2, phase: 'wish', got: T(8), lit: T(8), cons: 3, tree: 2, free: false }, wish: true },
  { n: '06_star_tree_night', save: FREE, tod: 1, ex: 2.7, p: [-1.5, 4.7, 165, 'up'], look: [[-3.4, 1.15, 9.0], 19, 8, 52], owl: [-.4, 4.9] },
  { n: '07_hill_seat_day', save: FREE, seat: 0 },
  { n: '08_dusk', save: { ...FREE, day: 1, phase: 'turn', got: T(6), lit: L([3, 1, 2]), cons: 1, tree: 1, free: false }, tod: .46, ex: 1.45, p: [5.2, 4.2, 130, 'idle'], look: [[7.7, 1.6, 7.4], -33, 3, 50] },
];
for (const i of [...(process.argv[2] || SHOTS.map((_, i) => i).join(''))].map(Number)) {
  const s = SHOTS[i]; const o = await open('shot&dpr=2', { w: 1366, h: 1024, dpr: 2, save: JSON.stringify(s.save) });
  await o.p.evaluate(async s => { const A = __app, g = A.game; const sim = async (n, u) => { for (let t = 0; t < n; t += 1 / 30) { A.step(1 / 30, false); await 0; await 0; if (u && u()) break; } }; await sim(1.5);
    if (s.scope) { A.doAct(A.objs.find(o => o.id === 'scope')); await sim(25, () => g.scope && !g.busy); await sim(1.5); const C = g.scope.C, V = A.THREE.Vector3; for (let k = 0; k < 40 && g.scope && C && C.lit.filter(Boolean).length < C.lit.length; k++) { const j = C.lit.findIndex(v => !v), v = new V(); C.stars[j].getWorldPosition(v).project(A.camera); A.tap((v.x * .5 + .5) * innerWidth, (.5 - v.y * .5) * innerHeight); await sim(.45); if (C.lit.filter(Boolean).length === C.lit.length) break; } await sim(1.9); A.step(1 / 60); return; }
    if (s.wish) { await sim(40, () => A.met && A.met.on && A.met.t > .35); const v = A.met.p.clone().project(A.camera); A.tap((v.x * .5 + .5) * innerWidth, (.5 - v.y * .5) * innerHeight); await sim(5.05); await sim(.24); document.querySelectorAll('body>*:not(canvas)').forEach(e => e.style.display = 'none'); A.step(1 / 60); return; }
    if (s.seat !== undefined) { const q = A.objs.filter(o => o.id === 'seat')[s.seat], p = q.pos(); A.hime.pos.set(p.x - 1.4, A.world.height(p.x - 1.4, p.z + 1), p.z + 1); A.cam.first = true; A.doAct(q); await sim(20, () => g.sit); await sim(3.4); document.querySelectorAll('body>*:not(canvas)').forEach(e => e.style.display = 'none'); A.step(1 / 60); return; }
    A.place(...s.p, 60); if (s.owl) { const w = A.world, y = w.height(...s.owl); A.owl.pos.set(s.owl[0], y, s.owl[1]); A.owl.t = 1; A.owl.to?.copy(A.owl.pos); } A.setTimeOfDay(s.tod); g.tod = s.tod; g.shut = s.tod > .7 ? 1 : s.tod > .4 ? .35 : 0; for (let i = 0; i < 8; i++) A.L.lamp[i] = s.tod > .35 && (g.lit[i] || i === s.lit) ? (s.lamp ?? 1) : 0; A.syncLamps(); A.nature.open.set([...A.L.lamp]); if (s.owl) for (let i = 0; i < 90; i++) A.owl.rig.update(A.owl.pos.x, A.owl.pos.y, A.owl.pos.z, 1 / 20); A.look(...s.look); document.querySelectorAll('body>*:not(canvas)').forEach(e => e.style.display = 'none'); A.nature.lod(A.camera.position, 1); A.draw(undefined, s.tod, s.ex); }, s);
  await o.p.screenshot({ path: `${out}/${s.n}.jpg`, type: 'jpeg', quality: 92 }); console.log(s.n, o.logs.filter(l => !/GPU stall/.test(l)).slice(0, 2)); await o.close();
}
