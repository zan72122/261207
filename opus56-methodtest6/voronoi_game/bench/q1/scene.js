// 割った瞬間の全部と、転がっている間のフレーム時間。本番と同じ描画の土台・岩の材質・物理を使う
import * as THREE from 'three';
import { stand } from '../../src/dev/stand.js';
import { rockMaterial, rockDepth, setOct, LAYERS } from '../../src/gfx/minerals.js';
import { xfData, allocRows, releaseRows, MAXF } from '../../src/gfx/shared.js';
import { octTable } from '../../src/core/rockshape.js';
import { rng } from '../../src/core/rng.js';
import { oklch } from '../../src/gfx/color.js';
import { rock, cut, stat, round, CAVITY } from './lib.js';

const now = () => performance.now();
const LOOK = { kind: 0, a: oklch(0.74, 0.07, 68), b: oklch(0.62, 0.065, 52), c: oklch(0.82, 0.05, 82) };
const ms = (a) => stat(a);

export class Scene {
  constructor() {
    this.ctx = stand(); this.gl = this.ctx.pipe.r.getContext(); this.live = []; this.layer = 0; this.mats = [];
    this.ctx.look(0, 2.4, 6.2, 0, 0.3, 0, 48); this.ctx.env();
    // 材質（シェーダー）は読み込み中に用意が済んでいる前提。最初に1つ割って描き、翻訳を終わらせる
    this.add(this.spawn(cut(0, 10), 0, 0, 0)); this.draw(); this.sync(); this.clear();
  }
  // 転送用の入れ物（BufferGeometry）
  geometry(f) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(f.position, 3)); g.setAttribute('normal', new THREE.BufferAttribute(f.normal, 4, true));
    g.setAttribute('aEdge', new THREE.BufferAttribute(f.edge, 1)); g.setAttribute('aId', new THREE.BufferAttribute(f.id, 4)); g.setIndex(new THREE.BufferAttribute(f.index, 1));
    return g;
  }
  mesh(g, i) {
    const s = rock(i), m = rockMaterial(LOOK), u = m.uniforms, layer = this.layer++ % LAYERS;
    setOct(layer, octTable(s)); u.uLayer.value = layer; u.uPal.value = i % 4; u.uRad.value = 0.6; u.uSc.value.set(...s.sc); u.uOff.value.set(i * 0.137, i * 0.291, i * 0.53);
    const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.userData.depth = rockDepth(u); return o;
  }
  // 破片を剛体として置き、たたいた勢いを与える
  bodies(f, x, z, seed) {
    const W = this.ctx.world, base = allocRows(f.frags.length), r = rng(seed + 1), out = [];
    f.frags.forEach((q, k) => {
      if (!q) return;
      const [a, b, c] = q.com, l = Math.hypot(a, b, c) || 1, v = 1.1 + r() * 1.3;
      out.push(W.add({ x: x + a, y: 0.52 + b, z: z + c, vx: (a / l) * v, vy: 1.6 + r() * 1.4 + (b / l) * 0.6, vz: (c / l) * v + 0.4, wx: r.gauss() * 5, wy: r.gauss() * 4, wz: r.gauss() * 5, m: Math.max(0.02, q.vol * 6), r: q.r, rmax: q.rmax, hull: q.hull, I: q.I, row: base + k, com: q.com }));
    });
    return { base, n: f.frags.length, out };
  }
  spawn(f, i, x, z) { const g = this.geometry(f), mesh = this.mesh(g, i), b = this.bodies(f, x, z, i); mesh.material.uniforms.uBase.value = b.base; return { mesh, b, g }; }
  add(o) { this.ctx.scene.add(o.mesh); this.ctx.pipe.cast(o.mesh, o.mesh.userData.depth); this.live.push(o); this.rows(); return o; }
  clear() {
    for (const o of this.live) { this.ctx.pipe.uncast(o.mesh); this.ctx.scene.remove(o.mesh); o.mesh.material.dispose(); o.mesh.userData.depth.dispose(); o.g.dispose(); releaseRows(o.b.base, o.b.n); for (const b of o.b.out) this.ctx.world.remove(b); }
    this.live = [];
  }
  rows() {
    const G = this.ctx.ground;
    for (const o of this.live) for (const b of o.b.out) {
      const k = b.row * 16, d = xfData; d[k] = b.x; d[k + 1] = b.y; d[k + 2] = b.z; d[k + 3] = 1; d[k + 4] = b.qx; d[k + 5] = b.qy; d[k + 6] = b.qz; d[k + 7] = b.qw;
      d[k + 8] = b.com[0]; d[k + 9] = b.com[1]; d[k + 10] = b.com[2]; d[k + 11] = 0.001; const h = G.h(b.x, b.z); d[k + 12] = b.y - b.r - h; d[k + 13] = b.rmax; d[k + 14] = 1; d[k + 15] = h;
    }
  }
  draw(t = 0) { this.ctx.frame(t); }
  // 描き終わりを待つ。finish はブラウザによっては待たないので、1画素読み戻す
  sync() { const g = this.gl; g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, this.px ||= new Uint8Array(4)); }

  // 3) 割った瞬間：生成 → 入れ物 → 剛体と行 → 最初の描画（転送こみ） → 2枚目の描画
  burst(counts, reps = 10, { cavity = CAVITY } = {}) {
    const out = [];
    for (const n of counts) {
      const A = { gen: [], geo: [], body: [], first: [], next: [], up: [], upcall: [], block: [] }; let bytes = 0;
      for (let i = 0; i < 6; i++) cut(i, n, cavity, 4, 5);
      for (let i = 0; i < reps; i++) {
        const id = i % 32; rock(id); octTable(rock(id));
        // 割れる前の岩を1枚描いた状態から始める。材質は割れる前から同じ物を使うので、用意は時間に入れない
        const old = this.add(this.spawn(cut((id + 7) % 32, 10, cavity, 4, 9), id, 0, 0)); this.draw(); this.sync();
        let up = 0; const bd = this.gl.bufferData; this.gl.bufferData = (...a) => { const q = now(); bd.apply(this.gl, a); up += now() - q; };
        const t0 = now(), f = cut(id, n, cavity, 4, i), t1 = now(), g = this.geometry(f), t2 = now();
        this.ctx.pipe.uncast(old.mesh); this.ctx.scene.remove(old.mesh); releaseRows(old.b.base, old.b.n); for (const b of old.b.out) this.ctx.world.remove(b);
        const b = this.bodies(f, 0, 0, id), m = new THREE.Mesh(g, old.mesh.material); m.frustumCulled = false; m.userData.depth = old.mesh.userData.depth; m.material.uniforms.uBase.value = b.base;
        this.live = []; const o = this.add({ mesh: m, b, g }), t3 = now();
        this.draw(); const t4 = now(); this.sync(); const t5 = now(); this.gl.bufferData = bd;
        this.draw(); const t6 = now(); this.sync(); const t7 = now();
        old.g.dispose(); bytes = f.position.byteLength + f.normal.byteLength + f.edge.byteLength + f.id.byteLength + f.index.byteLength;
        A.gen.push(t1 - t0); A.geo.push(t2 - t1); A.body.push(t3 - t2); A.first.push(t4 - t3); A.next.push(t6 - t5); A.up.push(Math.max(0, t5 - t3 - (t7 - t5))); A.upcall.push(up); A.block.push(t4 - t0);
        this.clear();
      }
      out.push({ n, bytes, gen: ms(A.gen), geometry: ms(A.geo), bodies: ms(A.body), firstDrawCpu: ms(A.first), nextDrawCpu: ms(A.next), uploadCall: ms(A.upcall), uploadAll: ms(A.up), totalCpu: ms(A.block) });
    }
    return out;
  }

  // 4) 転がっている間。groups = [[岩の数, 破片の数], ...]
  frames(groups, { steps = 90, every = 3, finish = false } = {}) {
    const out = [], P = this.ctx.pipe;
    for (const [k, n] of groups) {
      for (let i = 0; i < k; i++) { const a = i * 2.4, d = k > 1 ? 0.75 * Math.sqrt(i) : 0; this.add(this.spawn(cut(i, n, CAVITY, 4, 1), i, Math.cos(a) * d, Math.sin(a) * d)); }
      this.draw(); this.sync(); this.draw(); this.sync();
      const ph = [], ro = [], dr = [], fi = [], W = this.ctx.world, pairs = [], con = [];
      for (let s = 0; s < steps; s++) {
        for (const o of this.live) for (const b of o.b.out) b.asleep = false; // 全部が動いている、いちばん重い状態
        const a = now(); W.step(1 / 60); const b = now(); this.rows(); const c = now(); ph.push(b - a); ro.push(c - b); pairs.push(W.pairs); con.push(W.contacts);
        if (s % every === 0) { const e = now(); this.draw(s / 60); const g = now(); this.sync(); dr.push(g - e); fi.push(now() - e); }
      }
      const pieces = W.bodies.length;
      out.push({ rocks: k, n, pieces, physics: ms(ph), rows: ms(ro), draw: ms(dr), cpu: round(ms(ph).med + ms(ro).med + ms(dr).med), cpuP95: round(ms(ph).p95 + ms(ro).p95 + ms(dr).p95), ...(finish ? { drawAll: ms(fi) } : {}), calls: P.stats.calls, tris: P.stats.tris, pairs: Math.round(stat(pairs).mean), contacts: Math.round(stat(con).mean) });
      this.clear();
    }
    return out;
  }

  // 5) さわる → 割れた絵が出るまで。次の1回のさわりを待つ
  armTap(i, n) {
    this.draw(); this.sync();
    this.tap = new Promise((res) => {
      addEventListener('pointerdown', (e) => {
        const t0 = now(), f = cut(i % 32, n, CAVITY, 4, i), o = this.spawn(f, i % 32, 0, 0); this.add(o); const t1 = now();
        requestAnimationFrame(() => { const t2 = now(); this.draw(); const t3 = now(); this.sync(); const t4 = now(); requestAnimationFrame(() => { res({ wait: round(t0 - e.timeStamp), work: round(t1 - t0), toFrame: round(t2 - t1), draw: round(t3 - t2), gpu: round(t4 - t3), total: round(t3 - e.timeStamp), totalGpu: round(t4 - e.timeStamp) }); this.clear(); }); });
      }, { once: true });
    });
  }

  // 裏方スレッド：主スレッドが実際に止まる時間（受け取り＋入れ物＋剛体＋最初の描画の増えた分）と、頼んでから届くまで
  async viaWorker(src, counts, reps = 8) {
    const w = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' }))), ask = (m) => new Promise((r) => { w.onmessage = (e) => { const t = now(), d = e.data; r([d, now() - t]); }; w.postMessage(m); });
    await ask({ prep: 12 }); const out = [];
    for (const n of counts) {
      const R = [], B = [], G = [];
      for (let i = 0; i < reps + 2; i++) {
        const a = now(), [d, open] = await ask({ i: i % 12, n, salt: i }), b = now(), o = this.spawn(d.f, i % 12, 0, 0); this.add(o); const c = now(); this.draw(); this.sync(); this.clear();
        if (i > 1) { R.push(b - a); B.push(open + c - b); G.push(d.ms); }
      }
      out.push({ n, roundTrip: ms(R), gen: ms(G), mainBusy: ms(B) });
    }
    w.terminate(); return out;
  }
}
