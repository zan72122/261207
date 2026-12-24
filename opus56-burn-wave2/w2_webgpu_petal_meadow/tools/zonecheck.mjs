// 区画の自己検査：ZONES=<id> node tools/zonecheck.mjs。例外・件数・三角形・浮き/埋まり・構造物IDの対応を調べる
import { World } from '../src/world/world.js';
const t0 = Date.now(), w = new World(+(process.argv[2] || 1)).build(), bad = []; console.log('生成', Date.now() - t0, 'ms（地形', w.tTerrain, 'ms）');
for (const [z, s] of Object.entries(w.zoneStats)) console.log(z.padEnd(10), JSON.stringify(s));
const used = new Map(), L = w.kit.list; for (const i of w.instances) used.set(i.prefab, (used.get(i.prefab) || 0) + 1);
const rows = [...used].map(([p, n]) => ({ n: L[p].name, inst: n, t: L[p].lods.map((m) => m.I.length / 3) })).sort((a, b) => b.inst * b.t[Math.min(2, b.t.length - 1)] - a.inst * a.t[Math.min(2, a.t.length - 1)]);
console.log('遠景LODの重い部品 上位12：'); for (const r of rows.slice(0, 12)) console.log('  ', r.n.padEnd(26), String(r.inst).padStart(6), 'LOD三角形', r.t.join('/'), '遠計', r.inst * r.t[r.t.length - 1]);
for (const r of rows) if (r.t[0] > 30000 && !r.n.startsWith('tree_')) bad.push(`部品 ${r.n} の近LODが ${r.t[0]} 三角形（上限3万）`);
let fl = 0, bu = 0; const ex = []; for (const i of w.instances) { if (i.zone === 'shared') continue; const p = L[i.prefab], g = w.T.heightAt(i.pos[0], i.pos[2]), lo = i.pos[1] + p.lo[1] * i.scale[1], hi = i.pos[1] + p.hi[1] * i.scale[1]; if (hi < g - 0.05) { bu++; if (ex.length < 6) ex.push(`埋没 ${p.name} ${i.pos.map((v) => v.toFixed(1))}`); } if (!i.sid && lo > g + 0.6) fl++; }
console.log('完全に地中:', bu, ' 所属なしで地面から0.6m以上浮く個体:', fl, '（枝・吊り物なら可）'); ex.forEach((e) => console.log('  ', e));
const sids = new Set(w.instances.map((i) => i.sid).filter(Boolean)), sem = new Set(w.sem.map((s) => s.id)); const a = [...sids].filter((s) => !sem.has(s)), b = [...sem].filter((s) => !sids.has(s)); if (a.length) bad.push('意味マップに無いID: ' + a.slice(0, 8)); if (b.length) bad.push('実体に対応しない構造物: ' + b.slice(0, 8));
{ const by = {}; for (const i of w.instances) { const b = (by[i.zone] ||= { 個体: 0, 遠LOD三角形: 0, 部品: new Set() }); b.個体++; const p = L[i.prefab]; b.遠LOD三角形 += p.lods[p.lods.length - 1].I.length / 3; b.部品.add(i.prefab); } for (const [z, b] of Object.entries(by)) if (z !== 'shared') { const own = [...b.部品].filter((k) => L[k].name.startsWith(z + '_')).reduce((s, k) => s + L[k].lods.reduce((q, m) => q + m.P.length / 3, 0), 0); console.log(`予算 ${z}: 個体 ${b.個体}/7000  遠LOD三角形 ${b.遠LOD三角形}/120000  固有頂点(${z}_*) ${own}/450000`); } }
const ty = {}; for (const s of w.sem) ty[s.type] = (ty[s.type] || 0) + 1; console.log('構造物', w.structures.length, '意味マップ', w.sem.length, '実体のID', sids.size, JSON.stringify(ty)); console.log('個体総数', w.instances.length, '部品数', L.length, '頂点', L.reduce((s, p) => s + p.lods.reduce((q, m) => q + m.P.length / 3, 0), 0));
console.log(bad.length ? 'NG\n' + bad.join('\n') : 'OK'); process.exit(bad.length ? 1 : 0);
