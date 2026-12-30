// 統合前の仮のページ：いまの src/main.js をその場で束ねる。まだ無い素材だけ、仮の部品で埋める。遊びの進行・道・カメラ・指・画面の絵は本物。
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url'; import { createRequire } from 'module';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), WORK = process.env.P08_WORK || '/tmp/claude-0/s/371705433663/scratchpad/work';
const DOM = q => `const l=document.createElement('link');l.rel='stylesheet';l.href='hud.css';document.head.append(l);document.body.innerHTML='<canvas id="c"></canvas><div id="hud"></div>';history.replaceState(null,'','/__dev?${q}');`;
// 住人の形がまだ無いときは、姫の形を借りて立たせる
const PACK = `import { loadPack as L } from '${ROOT}/src/meshpack.js'; export const loadPack = async u => { if (!u.includes('residents')) return L(u); const p = await L('assets/princess.bin'); return { meta: p.meta, names: [], has: () => true, get: () => p.get(p.names[0]) }; };`;
// 町の形がまだ無いときは、歩ける面の表から高さの模型を作る
const WORLD = `import * as THREE from 'three'; import { U, NG, G } from '${ROOT}/src/shared.js'; import { loadNav } from '${ROOT}/src/nav.js';
export async function createWorld(ctx) {
  const nav = await loadNav('assets/nav.bin'), t = new THREE.DataArrayTexture(new Uint8Array(48).fill(150), 1, 1, 12); t.needsUpdate = true; const n = new THREE.DataArrayTexture(new Uint8Array(Array.from({ length: 12 }, () => [128, 128, 150, 255]).flat()), 1, 1, 12); n.needsUpdate = true; U.uAlb.value = t; U.uNrm.value = n;
  const s = .5, P = [], I = [], C = []; const X0 = -39, Z0 = -29.5, nx = 220, nz = 150; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = X0 + i * s, z = Z0 + j * s, h = Math.max(nav.occluder(x, z), -.4), w = nav.walkable(x, z); P.push(x, h, z); const k = h < .3 ? [.01, .02, .05] : w ? [.05, .07, .12] : [.10, .10, .14]; C.push(...k); }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1; I.push(a, c, b, b, c, c + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals();
  const root = new THREE.Group(); root.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true })));
  const L = (ctx.anchors.lamps || []).map(l => { const m = new THREE.Mesh(new THREE.SphereGeometry(.14, 6, 5), new THREE.MeshBasicMaterial({ color: new THREE.Color(4, 2.2, .9) })); m.position.fromArray(l.p); m.visible = false; root.add(m); return { m, g: l.g }; }); const id = g => typeof g === 'string' ? G[g] : g;
  const set = (g, v) => { g = id(g); U.uGL.value[g] = v; U.uGT.value[g] = v ? 1e4 : -1; L.forEach(l => { if (l.g === g) l.m.visible = v > 0; }); };
  return { root, chunks: [], update() {}, setLevel: set, instant: g => set(g, 1), ignite: g => set(g, 1), duration: () => 3, groups: G };
}`;
export async function bundle(out, q) {
  const esbuild = createRequire(WORK + '/x.js')('esbuild'), has = f => fs.existsSync(ROOT + '/assets/' + f), fake = {}; if (!has('world.bin') || !has('lmA.jpg') || process.env.PT_PLAIN) fake['./world.js'] = WORLD; if (!has('residents.bin')) fake['./meshpack.js'] = PACK;
  await esbuild.build({ stdin: { contents: `import 'pt:dom'; import '${ROOT}/src/main.js';`, resolveDir: ROOT, loader: 'js' }, bundle: true, format: 'iife', outfile: out, nodePaths: [WORK + '/node_modules'], logLevel: 'error', plugins: [{ name: 'pt', setup(b) { b.onResolve({ filter: /^pt:dom$/ }, () => ({ path: 'dom', namespace: 'pt', sideEffects: true })); b.onResolve({ filter: /^\.\// }, a => a.importer.endsWith('/src/main.js') && fake[a.path] ? { path: a.path, namespace: 'pt' } : null); b.onLoad({ filter: /.*/, namespace: 'pt' }, a => ({ contents: a.path === 'dom' ? DOM(q) : fake[a.path], resolveDir: ROOT, loader: 'js' })); } }] });
  console.log('仮のページ:', Object.keys(fake).length ? '仮の部品 ' + Object.keys(fake).join(' ') : 'すべて本物の部品'); return out;
}
