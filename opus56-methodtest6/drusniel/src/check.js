// Things that must hold whatever a recipe says. check.html?part=surfaces&of=0/2 | check.html?part=houses
import * as THREE from 'three';
import { SurfaceBaker } from './surface/baker.js';
import { PRESETS, resolveSurface } from './surface/recipes.js';
import { roofLattice, boardLattice } from './parts/lattice.js';
import { hash3, imod } from './core/hash.js';
import { assemble, surfaceSet, yard } from './house.js';
import { HOUSES } from './houses.js';
import { bakeSky } from './scene/light.js';

const q = new URLSearchParams(location.search), rows = [], ok = (name, pass, note = '') => { rows.push({ name, pass: !!pass, note }); }; const renderer = new THREE.WebGLRenderer(), gl = renderer.getContext();
const bytes = (tex, n) => { const fb = gl.createFramebuffer(), px = new Uint8Array(n * n * 4); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, renderer.properties.get(tex).__webglTexture, 0); gl.readPixels(0, 0, n, n, gl.RGBA, gl.UNSIGNED_BYTE, px); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(fb); renderer.state.reset(); return px; };
const same = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);

if ((q.get('part') || 'surfaces') === 'surfaces') {
  const [k, of] = (q.get('of') || '0/1').split('/').map(Number), n = 256, baker = new SurfaceBaker(renderer), names = Object.keys(PRESETS).filter((_, i) => i % of === k); let first = null; const tried = new Set();
  for (const name of names) {
    const s = resolveSurface(name), m = baker.bake(name, { size: n }), px = Object.fromEntries(['color', 'normal', 'arm', 'masks'].map((c) => [c, bytes(m[c], n)])); first ??= px.color;
    // Baked from half a tile further on, the map must be the same map, rolled by half: then its edges meet, in every pass.
    const h = n / 2, rolled = (what) => { const o = baker.bake(what, { size: n, origin: [0.5, 0.5] }); let off = 0; for (const c of ['color', 'normal', 'arm']) { const a = what === name ? px[c] : bytes(baker.bake(what, { size: n })[c], n), b = bytes(o[c], n); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const p = (y * n + x) * 4, r = (((y + h) % n) * n + (x + h) % n) * 4; if (Math.max(Math.abs(b[p] - a[r]), Math.abs(b[p + 1] - a[r + 1]), Math.abs(b[p + 2] - a[r + 2])) > 4) off++; } } o.dispose(); return off / (3 * n * n); };
    const off = rolled(name); ok(`継ぎ目 ${name}`, off < 0.005, `半枚ずらして焼いた差のある画素 ${(off * 100).toFixed(2)}%`);
    if (s.family !== 'plaster' && !tried.has(s.family)) { tried.add(s.family); const broken = rolled({ ...PRESETS[name], shape: { ...PRESETS[name].shape, columns: s.shape.columns + 0.5 } }); ok(`継ぎ目の検査が効くか ${s.family}`, broken > 0.05, `わざと割り切れない枚数にすると ${(broken * 100).toFixed(1)}% が食い違う`); }
    let hit = 0, all = 0; const see = (u, v, own) => { all++; const g = px.masks[((Math.floor(((v % 1) + 1) % 1 * n)) * n + Math.floor(((u % 1) + 1) % 1 * n)) * 4 + 2]; if (Math.abs(g - own * 255) <= 1.6) hit++; };
    if (s.family === 'roof') { const L = roofLattice(s); for (let r = 0; r < L.R; r++) for (let i = 0; i < L.C; i++) { const t = L.unit(i, r); see((t.a + t.b) / 2 / L.C, (r + t.slip + 0.55) / L.R, t.own); } }
    if (s.family === 'board') { const L = boardLattice(s); for (let i = 0; i < L.C; i++) for (let j = 0; j < 8; j++) { const u = (L.edge(i) + L.edge(i + 1)) / 2 / L.C, v = (j + 0.5) / 8, own = hash3(imod(i, L.C), 0, 1, s.seed)[2]; L.across ? see(v, u, own) : see(u, v, own); } }
    if (all) ok(`割付の一致 ${name}`, hit / all >= 0.98, `${hit}/${all}`); m.dispose(); }
  const again = baker.bake(names[0], { size: n }); ok('再現性（他の素材を挟んで同じ値）', same(first, bytes(again.color, n)), names[0]);
  let threw = false; try { resolveSurface({ family: 'roof', seed: 1, tileMetres: 1, shape: { colums: 3 } }); } catch { threw = true; } ok('知らないパラメータは止まる', threw);
} else {
  for (const [name, house] of Object.entries(HOUSES)) for (const lod of ['near', 'middle', 'far']) {
    const set = surfaceSet(house.surfaces), b = assemble(house, { lod, set }); let bad = 0, longN = 0; const back = {};
    for (const [slot, s] of Object.entries(b.slots)) { for (const a of [s.pos, s.nor, s.uv, s.col]) for (const v of a) if (!Number.isFinite(v)) bad++; for (let i = 0; i < s.nor.length; i += 3) if (Math.abs(Math.hypot(s.nor[i], s.nor[i + 1], s.nor[i + 2]) - 1) > 0.02) longN++;
      let area = 0, wrong = 0; const P = (i) => new THREE.Vector3(s.pos[i * 3], s.pos[i * 3 + 1], s.pos[i * 3 + 2]), N = (i) => new THREE.Vector3(s.nor[i * 3], s.nor[i * 3 + 1], s.nor[i * 3 + 2]); for (let i = 0; i < s.idx.length; i += 3) { const [A, B, C] = [s.idx[i], s.idx[i + 1], s.idx[i + 2]], a = P(A), c = P(B).sub(a).cross(P(C).sub(a)), ar = c.length(); area += ar; if (c.dot(N(A).add(N(B)).add(N(C))) < 0) wrong += ar; } if (slot !== 'plain' && slot !== 'glass' && wrong / area > 0.01) back[slot] = +(wrong / area).toFixed(3); }
    ok(`形 ${name}/${lod}`, !bad && !longN && !Object.keys(back).length, `三角形 ${b.triangles} 不正値 ${bad} 法線の長さ ${longN} 裏向きの面積比 ${JSON.stringify(back)}`);
    if (lod === 'middle') { const c = assemble(house, { lod, set }); ok(`再現性 ${name}`, Object.keys(b.slots).every((s) => same(b.slots[s].pos, c.slots[s].pos) && same(b.slots[s].idx, c.slots[s].idx))); }
  }
  const b = assemble(HOUSES.cottage, { lod: 'middle' }), set = surfaceSet(); yard(b, set.resolved, { house: HOUSES.cottage, grass: 0 }); const g = b.geometries(); bakeSky(renderer, g); const at = (slot, test) => { const p = g[slot].attributes.position.array, s = g[slot].attributes.sky.array; let t = 0, n = 0; for (let i = 0; i < s.length; i++) if (test(p[i * 3], p[i * 3 + 1], p[i * 3 + 2])) { t += s[i]; n++; } return t / n; };
  const open = at('ground', (x, y, z) => Math.hypot(x, z) > 7.5 && Math.hypot(x, z) < 8.8), roof = at('tile', (x, y) => y > 4.5), eaves = at('plaster', (x, y, z) => y > 2.9 && Math.abs(z) > 2.4), wall = at('plaster', (x, y, z) => y > 1.4 && y < 2.2 && Math.abs(z) > 2.4); ok('空の見え方', open > 0.88 && roof > 0.9 && eaves < wall, `開けた地面 ${open.toFixed(2)} 屋根 ${roof.toFixed(2)} 壁 ${wall.toFixed(2)} 軒下 ${eaves.toFixed(2)}`);
}
const failed = rows.filter((r) => !r.pass); document.getElementById('o').textContent = rows.map((r) => `${r.pass ? 'OK ' : 'NG '} ${r.name}  ${r.note}`).join('\n'); window.info = { total: rows.length, failed: failed.length, failures: failed, rows: rows.map((r) => `${r.pass ? 'OK' : 'NG'} ${r.name} ${r.note}`) }; window.done = true;
