// semantics.json を生成コードから書き出し、構造物リスト・実体（配置）・意味マップの件数一致を自分で数えて確かめる
import fs from 'node:fs';
import { World } from '../src/world/world.js';
import { PRINCESS } from '../src/world/terrain.js';
const out = process.argv[2] || 'semantics.json', seed = +(process.argv[3] || 1), w = new World(seed).build(), y = w.T.heightAt(PRINCESS.x, PRINCESS.z), r2 = (v) => Math.round(v * 100) / 100;
const sem = w.sem.map((e) => { const o = { id: e.id, type: e.type, label: e.label, zone: e.zone, position: e.position, bounds: e.bounds, yaw: e.yaw, movable: e.movable, interact: e.interact, collision: e.collision }; if (!o.label) delete o.label; return o; });
const generated = [...w.structures, 'princess'], placed = new Set(w.instances.filter((i) => i.sid).map((i) => i.sid)); placed.add('princess'); // 姫は src/princess が描く
sem.push({ id: 'princess', type: 'character', label: '姫', zone: 'hilltop', position: [PRINCESS.x, r2(y + 0.88), PRINCESS.z], bounds: [1.1, 1.76, 1.3], yaw: 1.012, movable: null, interact: { point: [r2(PRINCESS.x + 0.6), r2(y + 1.35), r2(PRINCESS.z - 0.02)], name: 'greet' }, collision: { shape: 'cylinder', center: [PRINCESS.x, r2(y + 0.88), PRINCESS.z], size: [0.7, 1.76, 0.7], yaw: 0 } });
const ids = new Set(sem.map((e) => e.id)), bad = []; if (ids.size !== sem.length) bad.push('ID重複'); for (const g of generated) { if (!ids.has(g)) bad.push('意味マップに無い: ' + g); if (!placed.has(g)) bad.push('実体が無い: ' + g); } for (const p of placed) if (!ids.has(p)) bad.push('構造物登録の無い実体: ' + p);
for (const e of sem) if (![...e.position, ...e.bounds, ...e.collision.center, ...e.collision.size].every(Number.isFinite) || !['box', 'cylinder'].includes(e.collision.shape)) bad.push('数値か形が不正: ' + e.id);
fs.writeFileSync(out, '[\n' + sem.map((e) => JSON.stringify(e)).join(',\n') + '\n]\n'); const by = {}; for (const e of sem) by[e.type] = (by[e.type] || 0) + 1;
console.log(`seed ${seed} 構造物リスト ${generated.length} 件／実体のID ${placed.size} 件／semantics.json ${sem.length} 件 → ${bad.length ? '不一致' : '一致'}`); console.log(JSON.stringify(by), '可動', sem.filter((e) => e.movable).length, '反応点', sem.filter((e) => e.interact).length); if (bad.length) { console.log(bad.slice(0, 20).join('\n')); process.exit(1); }
