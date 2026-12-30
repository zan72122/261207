// node tools/test_game.mjs [node_modules のある所] [--quick]
// 描画なしの偽部品で遊びを最後まで通す試験と、でたらめに触る試験。道は本物の nav.js + assets/nav.bin を使う。
import { createRequire } from 'module'; import fs from 'fs'; import os from 'os'; import path from 'path'; import { fileURLToPath, pathToFileURL } from 'url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), args = process.argv.slice(2), quick = args.includes('--quick');
const nm = path.resolve(args.find(a => !a.startsWith('--')) || process.env.P08_WORK || '/tmp/claude-0/s/371705433663/scratchpad/work'), esbuild = createRequire(nm + '/x.js')('esbuild');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'p08t-'));
await esbuild.build({ stdin: { contents: `export { createGame } from './src/game.js'; export * as story from './src/story.js'; export { createNav } from './src/nav.js'; export { createRig } from './src/camera.js'; export { Bus, U } from './src/shared.js'; export * as THREE from 'three';`, resolveDir: root, loader: 'js' }, bundle: true, format: 'esm', platform: 'node', outfile: tmp + '/g.mjs', nodePaths: [nm + '/node_modules'], logLevel: 'error' });
const { createGame, story, createNav, createRig, Bus, U, THREE } = await import(pathToFileURL(tmp + '/g.mjs')); fs.rmSync(tmp, { recursive: true });
const anchors = JSON.parse(fs.readFileSync(root + '/assets/anchors.json')), nb = fs.readFileSync(root + '/assets/nav.bin'), nav = createNav(nb.buffer.slice(nb.byteOffset, nb.byteOffset + nb.length));

let fails = 0; const ok = (c, m) => { if (!c) { fails++; console.log('  NG  ' + m); } return c; }, say = m => console.log(m);
const mem = {}; globalThis.localStorage = { getItem: k => mem[k] ?? null, setItem: (k, v) => { mem[k] = String(v); }, removeItem: k => { delete mem[k]; } };
const complaints = []; const ce = console.error, cw = console.warn; console.error = (...a) => complaints.push(a.join(' ')); console.warn = (...a) => complaints.push(a.join(' '));
const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

/** 引数が数として壊れていないかも見る偽部品 */
function fake(mode) {
  const log = [], bad = [], rec = (o, n, f) => { o[n] = (...a) => { a.forEach(v => { if (typeof v === 'number' && !Number.isFinite(v) || v?.isVector3 && !Number.isFinite(v.x + v.y + v.z)) bad.push(n); }); log.push([n, ...a]); if (log.length > 4000) log.splice(0, 2000); return f?.(...a); }; };
  const chr = id => { const c = { id, root: { visible: true }, pos: new THREE.Vector3(), speed: 0, riding: false, held: null }; rec(c, 'setPos', (x, y, z) => { c.pos.set(x, y, z); }); for (const k of ['face', 'play', 'lookAt', 'setOrnaments']) rec(c, k); rec(c, 'hold', o => { c.held = o; }); c.headPos = v => v.set(c.pos.x, c.pos.y + 1.2, c.pos.z); return c; };
  const p = { princess: chr('princess'), residents: Object.fromEntries(Object.keys(story.RESIDENTS).map(k => [k, chr(k)])), nav };
  p.audio = {}; ['sfx', 'setLayers', 'stage'].forEach(k => rec(p.audio, k)); p.hud = {}; ['setDrops', 'setGifts', 'setBoats', 'hand'].forEach(k => rec(p.hud, k)); p.rig = { yaw: 0, busy: false }; ['focus', 'release', 'talk', 'snap'].forEach(k => rec(p.rig, k));
  p.world = {}; ['setLevel', 'ignite', 'instant'].forEach(k => rec(p.world, k)); p.water = {}; rec(p.water, 'ripple');
  if (mode === 'bare') return { p: { princess: p.princess, nav }, log, bad };
  let nd = 0; p.items = { toros: [], lantern: { setAmount() { } } }; rec(p.items, 'addDrops', l => l.map(() => nd++)); rec(p.items, 'parcel', id => ({ id })); ['chainPull', 'flyDrops', 'gift', 'bubble', 'target', 'trail', 'tapRing', 'toro'].forEach(k => rec(p.items, k)); rec(p.items, 'clearDrops', () => { nd = 0; });
  p.animals = { cats: [0, 1, 2].map(i => ({ pos: new THREE.Vector3(-26 + i * 3, 1.2, -3) })), gulls: [0, 1, 2, 3, 4, 5].map(i => ({ pos: new THREE.Vector3(-24 + i * 9, 1.6, 6) })) }; rec(p.animals, 'poke');
  if (mode !== 'noboats') {
    const f = { pos: new THREE.Vector3(29.6, .5, 18.6), sailing: false, at: 'town' }; let T = 0; rec(f, 'board'); rec(f, 'leave'); rec(f, 'sail', to => { f.sailing = true; f.to = to; T = 0; }); rec(f, 'place', w => { f.at = w; f.sailing = false; f.pos.set(w === 'town' ? 29.6 : 46, .5, w === 'town' ? 18.6 : 31); });
    p.boats = { boats: Array.from({ length: 8 }, (_, i) => ({ pos: new THREE.Vector3([-23.6, -16.4, 24.5, 31.8, -10, 4, 12, 20][i], 0, [14, 18, 12, 14, 8, 8, 8, 8][i]) })), ferry: f, bridge: {}, doors: {}, clock: {}, bell: {}, lens: {} }; rec(p.boats, 'sendHome'); rec(p.boats.bridge, 'lower'); rec(p.boats.doors, 'open'); rec(p.boats.doors, 'close'); rec(p.boats.clock, 'start'); rec(p.boats.bell, 'ring'); rec(p.boats.lens, 'on');
    p._tick = dt => { if (f.sailing) { T += dt; const k = Math.min(1, T / 9), a = f.to === 'island' ? [29.6, 18.6, 46, 31] : [46, 31, 29.6, 18.6]; f.pos.set(a[0] + (a[2] - a[0]) * k, .5, a[1] + (a[3] - a[1]) * k); if (k >= 1) { f.sailing = false; f.at = f.to; } } };
  }
  return { p, log, bad };
}
function make(mode, realRig) {
  const f = fake(mode), cam = new THREE.PerspectiveCamera(44, 1194 / 834, .12, 700), ctx = { anchors, bus: new Bus(), U, camera: cam, dom: { clientWidth: 1194, clientHeight: 834 } }, seen = {}; ctx.bus.on('*', (k) => { seen[k] = (seen[k] || 0) + 1; }); if (realRig) f.p.rig = createRig(ctx, nav); const vel = new THREE.Vector3(), was = new THREE.Vector3();
  const g = createGame(ctx, f.p), t = { g, f, cam, ctx, seen, time: 0, maxBusy: 0, view(yaw, pitch = .3, d = 6.2) { const p = f.p.princess.pos; cam.position.set(p.x + Math.sin(yaw) * Math.cos(pitch) * d, p.y + 1.1 + Math.sin(pitch) * d, p.z + Math.cos(yaw) * Math.cos(pitch) * d); cam.lookAt(p.x, p.y + 1.5, p.z); cam.updateMatrixWorld(); cam.matrixWorldInverse.copy(cam.matrixWorld).invert(); }, run(sec, dt = 1 / 30) { for (let k = Math.max(1, Math.round(sec / dt)); k > 0; k--) { f.p._tick?.(dt); g.update(dt); if (realRig) { const q = f.p.princess.pos; vel.copy(q).sub(was).divideScalar(dt); if (vel.length() > 10) vel.set(0, 0, 0); was.copy(q); f.p.rig.update(dt, q, vel); cam.matrixWorldInverse.copy(cam.matrixWorld).invert(); } t.time += dt; const b = t.g.busyRun?.() ?? 0; if (b > t.maxBusy) t.maxBusy = b; } } };
  return t;
}
/** いまの目標を、子どもがタップする形で渡す */
function tapGoal(t) {
  const st = t.g.state(), g = st.goal; if (!g) return; const T = k => t.g.targets().find(k);
  if (g.kind === 'gather') return t.g.tap({ kind: 'ground', x: g.at[0], y: g.at[1], z: g.at[2] }); if (g.kind === 'sail') return t.g.tap(T(q => q.kind === 'ferry') || { kind: 'ground', x: g.at[0], y: g.at[1], z: g.at[2] });
  if (g.kind === 'receive') return t.g.tap(T(q => q.kind === 'resident' && q.id === g.id) || { kind: 'ground', x: g.at[0], y: g.at[1], z: g.at[2] }); return t.g.tap(T(q => q.t?.house === g.id));
}
function finish(t, limit = 900, trace) {
  let last = '', since = 0; const from = t.time; while (!t.g.state().done && t.time - from < limit) { const s = t.g.state(); if (s.step !== last) { trace?.push([s.step, +(t.time - from).toFixed(1), s.drops, s.lights, s.boats, s.gifts]); last = s.step; since = t.time; } if (t.time - since > 200) return 'stuck at ' + s.step + ' pos ' + s.pos.map(v => v.toFixed(1)); tapGoal(t); t.run(2.5); } return t.g.state().done ? null : 'time limit at ' + t.g.state().step;
}

// ---------------------------------------------------------------- 1. 台本どおり
for (const mode of ['full', 'noboats', 'bare']) {
  const t = make(mode), tr = []; t.g.begin(1); const e = finish(t, 1500, tr), s = t.g.state();
  if (mode === 'full') { say('1. 台本どおり  手順 / 秒 / しずく / 灯り / 船 / 飾り'); tr.forEach(r => say('   ' + r.join('  '))); }
  t.run(12); const z = t.g.state(); say(`   [${mode}] ${e || '最後まで通った'}  ${(t.time / 60).toFixed(1)}分  連鎖 ${JSON.stringify(z.chains)}  最長の演出 ${t.maxBusy.toFixed(2)}秒`);
  ok(!e, mode + ': ' + e); ok(z.boats === 8, 'boats ' + z.boats); ok(z.gifts === 7, 'gifts ' + z.gifts); ok(z.lights === z.lightsMax, `lights ${z.lights}/${z.lightsMax}`); ok(z.stage === 4 && s.done, 'stage'); ok(t.maxBusy <= 4.05, 'busy ' + t.maxBusy); ok(!t.f.bad.length, 'NaN args: ' + [...new Set(t.f.bad)]); ok(s.errors === 0, 'part errors ' + s.errors);
  // 段階4：灯籠舟
  if (t.g.goStage) { t.g.goStage(4); for (let i = 0; i < 60; i++) { t.g.tap({ kind: 'water', x: 6 + (i % 10) * 1.6, z: 9 + (i / 10 | 0) * 1.7 }); t.run(1.4); } const q = t.g.state(); ok(q.toro === 40, 'toro ' + q.toro); ok(q.chains.toro >= 30, 'toro chain ' + q.chains.toro); ok(q.done, 'free time ended'); for (const c of story.CHAINS) ok((c === 'toro' ? q : z).chains[c] > 0, `chain ${c} never happened (${mode})`); }
}
// ---------------------------------------------------------------- 2. 画面の座標だけで遊ぶ（当たり判定を通す）
{
  const t = make('full', true); t.g.begin(1); let taps = 0, n = 0; const seq = []; while (!t.g.state().done && n++ < 1200) {
    const s = t.g.state(), G = t.g.guide, p = t.f.p.princess.pos; if (s.sailing || s.busy) { t.run(1); continue; } const g = s.goal; let aim = null, far = Math.hypot(g.at[0] - p.x, g.at[2] - p.z), yaw = Math.atan2(p.x - g.at[0], p.z - g.at[2]);
    if (far < 11 && Math.abs(g.at[1] - p.y) < 1.5 && g.kind !== 'gather') { const T = t.g.targets().find(q => g.kind === 'receive' ? q.kind === 'resident' && q.id === g.id : g.kind === 'sail' ? q.kind === 'ferry' : q.t?.id === 'door_' + g.id); if (T) aim = new THREE.Vector3(T.p.x, T.p.y + (T.up || 0), T.p.z); }
    if (!aim && G) { let L = 0; const q = G.points; for (let i = 1; i < q.length && L < 3 + (n * 2.3) % 7; i++) { L += q[i].distanceTo(q[i - 1]); aim = q[i].clone(); } if (aim) yaw = Math.atan2(p.x - aim.x, p.z - aim.z); }
    if (aim) { if (Math.hypot(aim.x - p.x, aim.z - p.z) < 1) yaw = t.lastYaw ?? 0; t.lastYaw = yaw; const aimS = aim.toArray().map(v => v.toFixed(1)).join(); const a0 = aim.clone(); for (const o of [n % 3 * .35 - .35, .4, -.4, .8, -.8, 1.3, -1.3, 1.9, -1.9, 2.6]) {      // 見えなければ見まわす（ドラッグ）
      t.f.p.rig.snap(p, yaw + o); t.cam.updateMatrixWorld(); t.cam.matrixWorldInverse.copy(t.cam.matrixWorld).invert(); const v = a0.clone().project(t.cam); if (Math.abs(v.x) > .95 || Math.abs(v.y) > .95 || v.z > 1) continue;
      const h = t.g.tap((v.x * .5 + .5) * 1194, (-v.y * .5 + .5) * 834); t.near = h?.kind === 'princess'; taps++; seq.push(s.step + ':' + (h?.kind || 'none') + (h?.x !== undefined ? '@' + h.x.toFixed(1) + ',' + h.z.toFixed(1) + (h.wall ? 'W' : '') : '') + ' aim ' + aimS); break; } } t.run(1.6);
  }
  const s = t.g.state(); say(`2. 画面の座標だけ  ${s.done ? '最後まで通った' : '止まった: ' + s.step + ' pos ' + s.pos.map(v => v.toFixed(1)) + ' ' + seq.slice(-6)}  タップ ${taps} 回  ${(t.time / 60).toFixed(1)}分`); ok(s.done, 'screen play stopped at ' + s.step);
}
// ---------------------------------------------------------------- 3. 何もしない
{
  const t = make('full'); t.g.begin(1); t.run(5); ok(t.g.guide?.strength < 1, 'guide should be faint before 6 s'); t.run(3); ok(t.g.guide?.strength === 1, 'guide should be strong after 6 s'); t.run(15); ok(t.f.log.some(l => l[0] === 'play' && l[1] === 'wonder'), 'no nudge after 20 s'); t.run(60); say('3. 何もしない 80 秒：案内が濃くなり、姫が目標のほうを向く'); ok(t.g.state().step === 'gather', 'moved by itself');
}
// ---------------------------------------------------------------- 4. 段階の始まりの再現と保存
for (let n = 1; n <= 4; n++) {
  const t = make('full'), a = t.g.goStage(n), want = story.STEPS.slice(0, story.STEPS.findIndex(q => q.stage === n)), gifts = want.filter(q => q.kind === 'deliver').length; t.run(1); const s = t.g.state(); ok(a.stage === n && s.stage === n, 'goStage ' + n); ok(s.gifts === gifts, `stage ${n} gifts ${s.gifts} want ${gifts}`); ok(t.g.savedStage() === n, 'saved ' + n);
  const e = finish(t); ok(!e, `from stage ${n}: ${e}`); say(`4. 段階${n}から  灯り ${s.lights} 船 ${s.boats} 飾り ${s.gifts} 手に ${s.carrying || 'なし'}  ${e || '最後まで通った'}`);
}
{ const t = make('full'); t.g.goStage(3); const u = make('full'); ok(u.g.savedStage() === 3, 'resume stage'); u.g.resume(); ok(u.g.state().stage === 3, 'resume'); u.g.reset(); ok(u.g.savedStage() === 0, 'reset'); mem.p08 = '{broken'; ok(make('full').g.savedStage() === 0, 'broken save'); delete mem.p08; }
// ---------------------------------------------------------------- 5. 目標を無視して、先に全部の家へ行く
{ const t = make('full'); t.g.begin(1); for (const id of ['bridge', 'granny', 'fisher']) { for (let k = 0; k < 5; k++) { t.g.tap(t.g.targets().find(q => q.t?.house === id)); t.run(8); } } const s = t.g.state(); const e = finish(t); ok(!e, 'out of order: ' + e); say(`5. 順番を外して西の3軒を先に灯す：手順 ${s.step}  → ${e || '最後まで通った'}`); }
// ---------------------------------------------------------------- 6. でたらめ
{
  const N = quick ? 4 : 20, K = quick ? 600 : 2000; let ex = 0, stuck = 0, far = 0, mb = 0; const kinds = {}, t0 = Date.now(), stages = {};
  for (let sd = 1; sd <= N; sd++) {
    const r = rng(sd * 7919), t = make(sd % 5 === 0 ? 'noboats' : 'full'), R = (a, b) => a + (b - a) * r(); try {
      t.g.begin(1); for (let i = 0; i < K; i++) {
        const q = r(); let h; if (q < .22) h = t.g.tap({ kind: 'ground', x: R(-40, 66), y: 1.2, z: R(-22, 36), wall: r() < .1 }); else if (q < .34) h = t.g.tap({ kind: 'water', x: R(-40, 66), y: 0, z: R(6, 40) }); else if (q < .62) { t.view(R(-3.1, 3.1), R(.08, .9)); h = t.g.tap(R(0, 1194), R(0, 834)); } else if (q < .86) { const l = t.g.targets(); h = t.g.tap(l[l.length * r() | 0]); } else if (q < .97) { tapGoal(t); h = { kind: 'goal' }; } else if (q < .975) { t.g.goStage(1 + 4 * r() | 0); h = { kind: 'goStage' }; } else h = { kind: 'wait' };
        if (h) kinds[h.kind] = (kinds[h.kind] || 0) + 1; const w = r(); t.run(w < .35 ? 1 / 30 : w < .8 ? R(.1, 1.2) : R(1.2, 6), r() < .1 ? .1 : 1 / 30); const s = t.g.state(); if (!s.pos.every(Number.isFinite) || s.drops < 0 || s.drops > 30 || s.boats > 8 || s.gifts > 7) throw new Error('state broken ' + JSON.stringify(s)); if (!s.sailing && !nav.walkable(s.pos[0], s.pos[2])) far++;
      } stages[t.g.state().stage] = (stages[t.g.state().stage] || 0) + 1;
      if (t.g.state().errors) throw new Error('part errors'); const e = finish(t, 1500); if (e) { stuck++; console.log('  seed ' + sd + ' ' + e); } if (t.f.bad.length) throw new Error('NaN to ' + t.f.bad[0]); mb = Math.max(mb, t.maxBusy);
    } catch (e) { ex++; console.log('  seed ' + sd + ' ' + e.stack); }
  }
  say(`6. でたらめ ${N}種 × ${K}回：例外 ${ex}  詰まり ${stuck}  歩けない所に立った ${far}  最長の演出 ${mb.toFixed(2)}秒  ${((Date.now() - t0) / 1000).toFixed(0)}秒\n   内訳 ${JSON.stringify(kinds)}  終わりの段階 ${JSON.stringify(stages)}`); ok(!ex, 'exceptions'); ok(!stuck, 'stuck'); ok(!far, 'left the walkable ground'); ok(mb <= 4.05, 'busy ' + mb);
}
// ---------------------------------------------------------------- 7. 置いたしずくは全部拾える所にあるか、件数は意味マップと合うか
{
  nav.setBridge(true); const reach = d => { const q = nav.nearest(d.x, d.z); return q && Math.hypot(q.x - d.x, q.z - d.z); }; const all = [...story.expandDrops().filter(d => !d.sea), ...story.WAKE.at.flatMap((_, i) => story.wakeDrops(i))], lost = all.filter(d => reach(d) > 1.0); ok(!lost.length, 'unreachable drops ' + JSON.stringify(lost.map(d => [d.line, +d.x.toFixed(1), +d.z.toFixed(1), +reach(d).toFixed(2)])));
  const noStand = [...story.TAPS].filter(q => { const a = q.at || [q.p[0], q.p[2]], n = nav.nearest(a[0], a[1]); return Math.hypot(n.x - a[0], n.z - a[1]) > 6; }); ok(!noStand.length, 'far things ' + noStand.map(q => q.id)); say(`7. しずく ${all.length} 粒は全部歩いて届く所にある。タップ対象 ${story.TAPS.length}＋戸口と看板 ${story.houseTargets(anchors).length}`);
  const f = root + '/semantic_map.json'; if (fs.existsSync(f)) { const m = JSON.parse(fs.readFileSync(f)), c = make('full').g.counts(), bare = new Set(m.partCounts || []); for (const [k, v] of Object.entries(m.counts)) if (!bare.has(k)) ok(c[k] === v, `意味マップ ${k}: ${v} / 実装 ${c[k]}`); for (const k in c) ok(k in m.counts, '意味マップに無い件数 ' + k); }
}
console.error = ce; console.warn = cw; if (complaints.length) { console.log('  部品からの苦情 ' + complaints.length + ': ' + [...new Set(complaints.map(c => c.slice(0, 200)))].slice(0, 5).join('\n   ')); fails++; }
console.log(fails ? `NG ${fails}` : 'OK 全部通った'); process.exit(fails ? 1 : 0);
