// 5歳児のように遊ぶ自動試験
//   node tools/play.mjs                … 種1つ・実時間50秒まで（1分以内）で、3段階を通して遊び、results/play.json に書く。本番は --seeds 5 --wall 900
//   node tools/play.mjs --idle         … 何もしない3分間。世界が動き続けるかを見る（同じ json の idle に書く。--idle 60 で秒数、--stage 1 で段階2）
//   指定：--seeds 5 / --seed 3（1つだけ） / --max 900（1段階の上限・ゲーム内の秒） / --fake / --query / --file / --size
// 遊び方：(ア)見えている岩をずれありでタップ (イ)でたらめな所 (ウ)待つ (エ)なぞって見まわす (オ)1秒に8回の連打 (カ)2本指で同時
import fs from 'node:fs'; import path from 'node:path';
import { ROOT, args, isMain, openGame, checkApi } from './semantics.mjs';
import { rng } from '../src/core/rng.js';

// ゲームのページの中で動く助手。時間は step だけで進め、進めるあいだの最大・異常をすべて拾う
export const installBot = (page) => page.evaluate(() => {
  const g = window.__game, B = (window.__bot = { T: 0, ups: 0, maxBodies: 0, chain: 0, nan: new Set(), out: new Set(), shrink: new Set(), stepMax: 0, stepSum: 0, steps: 0, last: null }), up = window.addEventListener('pointerup', (e) => { if (e.isTrusted) B.ups++; }, true), yieldNow = () => new Promise((r) => { const c = new MessageChannel(); c.port1.onmessage = r; c.port2.postMessage(0); });
  const scan = (o, p, d = 0) => { if (typeof o === 'number') { if (!Number.isFinite(o)) B.nan.add(p.replace(/\d+/g, '#')); } else if (o && typeof o === 'object' && d < 5) for (const k in o) scan(o[k], p + '.' + k, d + 1); };
  B.look = () => {
    const s = g.state(), l = B.last; scan(s, 'state');
    B.maxBodies = Math.max(B.maxBodies, s.bodies); B.chain = Math.max(B.chain, s.chain.best || 0, s.chain.now || 0);
    for (const r of s.rocks) if (r.state !== 'open' && Math.hypot(r.x, r.z) > 11.5) B.out.add(`段階${s.stage + 1} 岩${r.id}`);
    if (Math.hypot(s.camera.x, s.camera.z) > 13) B.out.add(`段階${s.stage + 1} カメラ`);
    if (l) { if (s.birds < l.birds) B.shrink.add('鳥が減った'); if (s.stage === l.stage && s.loop === l.loop) { if (s.tiles.placed < l.tiles.placed) B.shrink.add('敷石が減った'); if (s.gems.set < l.gems.set) B.shrink.add('窓の宝石が減った'); if (l.gateOpen && !s.gateOpen) B.shrink.add('門がまた閉じた'); } }
    return (B.last = s);
  };
  B.one = (n) => { const t = performance.now(); g.step(1 / 60, n); const d = (performance.now() - t) / n; B.stepMax = Math.max(B.stepMax, d); B.stepSum += d * n; B.steps += n; B.T += n / 60; };
  B.run = async (n) => { for (let i = 0; i < n; i += 10) { B.one(Math.min(10, n - i)); B.look(); await yieldNow(); } return B.snap(); };
  B.gate = () => { const l = g.semantics(), i = l.find((q) => q.interact === 'tap' && /gate|door/.test(q.type)) || l.find((q) => q.type === 'gate') || l.find((q) => /door/.test(q.type)); if (!i) return null; const m = i.bounds[0].map((v, k) => (v + i.bounds[1][k]) / 2), p = g.project(m[0], Math.min(m[1], i.bounds[0][1] + 1.4), m[2]); return { px: p[0], py: p[1], vis: !!p[2] }; };
  B.snap = () => {
    const s = B.look(), W = innerWidth, H = innerHeight;
    const rocks = s.rocks.filter((r) => r.state !== 'open').map((r) => { const p = g.project(r.x, r.y, r.z), q = g.project(r.x, r.y + r.r, r.z); return { id: r.id, size: r.size, px: p[0], py: p[1], pr: Math.abs(q[1] - p[1]), vis: !!p[2] && p[0] > 8 && p[0] < W - 8 && p[1] > 8 && p[1] < H - 8, d: Math.hypot(r.x - s.camera.x, r.z - s.camera.z) }; });
    return { T: B.T, stage: s.stage, loop: s.loop, gateOpen: s.gateOpen, tiles: s.tiles, gems: s.gems, birds: s.birds, chain: s.chain, bodies: s.bodies, opened: s.rocks.filter((r) => r.state === 'open').length, rocks, gate: s.gateOpen ? B.gate() : null, errors: s.errors.length, W, H };
  };
  const rockKey = (s) => s.rocks.map((r) => `${r.id}${r.state}${r.hp}`).join() + s.stage;
  // 1回タップして、景色が変わるまでのコマ数を数える
  B.tapWatch = async (x, y, draw) => {
    const a = g.state(), k = rockKey(a), t0 = performance.now(), l0 = a.lastTap?.t0; await g.tap(x, y); let hit = 0, wall = 0, worst = 0, shown = 0;
    for (let i = 1; i <= 45; i++) { const t = performance.now(); B.one(1); worst = Math.max(worst, performance.now() - t); await yieldNow(); const s = B.look(); if (rockKey(s) !== k) { hit = i; wall = performance.now() - t0; break; } }
    // 裏方スレッドで割る作りのときは、時間を早回しすると計算が間に合わない。実時間を少し渡してから、もう一度だけ見る
    let late = false; if (!hit) { await new Promise((r) => setTimeout(r, 120)); for (let i = 46; i <= 60; i++) { B.one(1); await yieldNow(); if (rockKey(B.look()) !== k) { hit = i; late = true; wall = performance.now() - t0; break; } } }
    if (draw && hit) { g.render(); shown = performance.now() - t0; }
    const l = g.state().lastTap; return { hit, late, wall, worst, shown, last: l && l.t0 !== l0 ? { ...l } : null, snap: B.snap() };
  };
  B.tapGo = async (x, y, n) => { await g.tap(x, y); return B.run(n); };
  B.dragGo = async (a, b, c, d, ms) => { await g.drag(a, b, c, d, ms); return B.run(Math.round(ms * 0.06)); };
  B.report = () => ({ T: B.T, maxBodies: B.maxBodies, chain: B.chain, nan: [...B.nan], out: [...B.out], shrink: [...B.shrink], stepAvg: B.stepSum / Math.max(1, B.steps), stepMax: B.stepMax, errors: g.state().errors.map(String).slice(0, 20) });
  // 小さな絵に写して、画素が動いているかを見る
  const cv = document.createElement('canvas'); cv.width = 160; cv.height = 120; const cx = cv.getContext('2d', { willReadFrequently: true }), game = document.querySelector('canvas');
  B.pixels = () => { g.render(); cx.drawImage(game, 0, 0, 160, 120); return cx.getImageData(0, 0, 160, 120).data; };
  B.motion = async (sec) => { const a = B.pixels().slice(); await B.run(Math.round(sec * 60)); const b = B.pixels(); let n = 0, lum = 0; for (let i = 0; i < a.length; i += 4) { if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 6) n++; lum += b[i] + b[i + 1] + b[i + 2]; } return { moved: n / (a.length / 4), lum: lum / (a.length * 0.75) / 255 }; };
  // 動く物（鳥・玉・宝石）の位置のしるし
  B.sign = () => { const s = B.look(); return JSON.stringify([g.semantics().filter((i) => i.movable).map((i) => [i.id, ...i.position.map((v) => Math.round(v * 200))]), s.tiles.placed, s.gems, s.bodies]); };
});

const pct = (a, p) => (a.length ? [...a].sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * p))] : null), r1 = (v, k = 1) => (v === null || v === undefined || !Number.isFinite(v) ? null : Math.round(v * 10 ** k) / 10 ** k);

export async function playOne(seed, o) {
  const G = await openGame(o), { page } = G, r = rng(seed * 977 + 5), ev = (f, a) => page.evaluate(f, a), W0 = Date.now();
  const out = { seed, ok: false, reached: '', stages: [], stalls: [], reaction: {}, problems: [] };
  try {
    const api = await checkApi(page); out.problems.push(...api.map((s) => '窓口: ' + s)); await installBot(page);
    const cdp = await page.context().newCDPSession(page), touch = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], id) => ({ x, y, id })) });
    await G.goStage(0); let s = await ev(() => window.__bot.snap()); const loop0 = s.loop, wait = (sec) => ev((n) => window.__bot.run(n), Math.max(1, Math.round(sec * 60)));
    const frames = [], shown = [], fract = [], hitch = [], wallHit = []; let aimed = 0, missed = 0, late = 0, realTouch = 0, deaf = 0, two = 0, twoDeaf = 0; const lastT0 = () => ev(() => window.__bot.ups);
    const begin = () => ({ stage: s.stage, t0: s.T, taps: 0, acts: { aim: 0, random: 0, wait: 0, drag: 0, mash: 0, two: 0, gate: 0 }, chainBest: 0, maxBodies: 0, gateAt: null });
    let dir = r() < 0.5 ? 1 : -1, cur = begin(), grow = '', growT = s.T, helped = 0;
    const px = (v, m) => Math.max(4, Math.min(m - 4, v));
    while (s.loop === loop0) {
      const seen = s.rocks.filter((k) => k.vis && k.pr > 6), k = seen.length ? (r() < 0.7 ? seen.sort((a, b) => a.d - b.d)[Math.min(seen.length - 1, r.int(3))] : r.pick(seen)) : null; let u = r(); if (!k) u = 0.5 + u * 0.36; // 岩が見えないときは、見まわす・さわる・待つ
      if (s.gateOpen && s.gate?.vis && r() < 0.5) { cur.acts.gate++; cur.taps++; s = await ev(([x, y]) => window.__bot.tapGo(x, y, 60), [px(s.gate.px + r.gauss() * 25, s.W), px(s.gate.py + r.gauss() * 25, s.H)]); }
      else if (u < 0.5 && k) { // (ア) だいたいの所。半径の半分ほど＋指のぶれ12pxのずれ
        const x = px(k.px + r.gauss() * (k.pr * 0.4 + 12), s.W), y = px(k.py + r.gauss() * (k.pr * 0.4 + 12), s.H), draw = aimed % 12 === 0;
        const q = await ev(([x, y, d]) => window.__bot.tapWatch(x, y, d), [x, y, draw]); s = q.snap; cur.acts.aim++; cur.taps++; aimed++;
        if (q.hit) { if (q.late) late++; else frames.push(q.hit); hitch.push(q.worst); wallHit.push(q.wall); if (q.shown) shown.push(q.shown); if (Number.isFinite(q.last?.fractureMs)) fract.push(q.last.fractureMs); } else missed++;
        s = await wait(r.range(0.3, 1.4));
      } else if (u < 0.63) { cur.acts.random++; cur.taps++; const p = [r.range(10, s.W - 10), r.range(10, s.H - 10)]; if (r() < 0.4) { realTouch++; const l = await lastT0(); await touch('touchStart', [p]); await touch('touchEnd', []); s = await wait(0.7); if ((await lastT0()) === l) deaf++; } else s = await ev(([x, y]) => window.__bot.tapGo(x, y, 40), p); } // (イ) ときどき本物のタッチの道で
      else if (u < 0.72) { cur.acts.wait++; s = await wait(r.range(1, 5)); } // (ウ)
      else if (u < 0.86 || !k) { cur.acts.drag++; if (r() < (k ? 0.5 : 0.12)) dir = -dir; const x = (0.5 - dir * r.range(0, 0.35)) * s.W, y = r.range(0.3, 0.8) * s.H; s = await ev((a) => window.__bot.dragGo(...a), [x, y, px(x + dir * r.range(0.1, 0.55) * s.W, s.W), px(y + r.range(-0.12, 0.12) * s.H, s.H), r.range(150, 700)]); s = await wait(0.3); } // (エ)
      else if (u < 0.94) { cur.acts.mash++; const n = 8 + r.int(9); for (let i = 0; i < n; i++) { cur.taps++; s = await ev((a) => window.__bot.tapGo(...a), [px(k.px + r.gauss() * 30, s.W), px(k.py + r.gauss() * 30, s.H), 7 + (i & 1)]); if (s.stage !== cur.stage || s.loop !== loop0) break; } } // (オ) 0.125秒ごと
      else { cur.acts.two++; cur.taps += 2; realTouch += 2; const l = await lastT0(), p = [[px(k.px + r.gauss() * 20, s.W), px(k.py + r.gauss() * 20, s.H)], [r.range(20, s.W - 20), r.range(20, s.H - 20)]]; await touch('touchStart', p); const mv = r() < 0.4; if (mv) await touch('touchMove', p.map(([x, y]) => [px(x + r.range(-60, 60), s.W), px(y + r.range(-60, 60), s.H)])); await touch('touchEnd', []); s = await wait(0.8); if (!mv) { two++; if ((await lastT0()) === l) twoDeaf++; } } // (カ)
      cur.chainBest = Math.max(cur.chainBest, s.chain.best || 0, s.chain.now || 0); cur.maxBodies = Math.max(cur.maxBodies, s.bodies); if (s.gateOpen && s.stage === cur.stage && cur.gateAt === null) cur.gateAt = r1(s.T - cur.t0);
      const key = [s.stage, s.loop, s.tiles.placed, s.gems.set, s.birds, s.gateOpen, s.opened].join(); if (key !== grow) { grow = key; growT = s.T; helped = 0; }
      if (s.stage !== cur.stage || s.loop !== loop0) { const { t0, ...e } = cur; out.stages.push({ ...e, clearSec: r1(s.T - t0) }); cur = begin(); }
      else if (s.T - growT > 60) { // 行き詰まり。記録して、続きを見るために手助けする
        if (!helped) out.stalls.push({ stage: s.stage + 1, t: r1(s.T - cur.t0), rocksLeft: s.rocks.length, rocksVisible: seen.length, tiles: s.tiles, gems: s.gems, gateOpen: s.gateOpen, bodies: s.bodies });
        if (++helped > 6) { out.problems.push(`段階${s.stage + 1} で手助けしても進まない`); break; }
        s = await ev(async () => { const g = window.__game, q = g.state(); if (q.gateOpen) g.tapGate(); else { const k = q.rocks.find((r) => r.state !== 'open'); if (k) g.tapRock(k.id); } return window.__bot.run(180); });
      }
      if (s.T - cur.t0 > +(o.max || 900)) { out.problems.push(`段階${s.stage + 1} が ${o.max || 900} 秒たっても終わらない`); break; }
      if (Date.now() - W0 > +(o.wall || 50) * 1000) { out.cut = true; out.problems.push(`実時間 ${o.wall || 50} 秒で打ち切り（最後まで見るなら --wall 900）`); break; }
    }
    const b = await ev(() => window.__bot.report()), limit = +(o.maxBodies || 1023);
    Object.assign(out, { reached: s.loop !== loop0 ? '次の朝へもどった' : `段階${s.stage + 1} の途中`, totalSec: r1(b.T), taps: out.stages.reduce((a, q) => a + q.taps, 0), chainBest: b.chain, maxBodies: b.maxBodies, birds: s.birds, realTouches: realTouch, realTouchDeaf: deaf, twoFinger: two, twoFingerDeaf: twoDeaf, aimed, aimedNoReaction: missed, aimedLate: late,
      reaction: { framesMedian: pct(frames, 0.5), framesP95: pct(frames, 0.95), framesMax: pct(frames, 1), secMedian: r1((pct(frames, 0.5) || 0) / 60, 3), note: '岩のひび・開きが state に出るまでのコマ数（1コマ=1/60秒）', firstDrawMsHere: r1(pct(shown, 0.5)), wallMsMedian: r1(pct(wallHit, 0.5), 2), worstStepMsMedian: r1(pct(hitch, 0.5), 2), worstStepMsMax: r1(pct(hitch, 1), 2), fractureMsMedian: r1(pct(fract, 0.5), 2), fractureMsMax: r1(pct(fract, 1), 2) },
      stepMs: { avg: r1(b.stepAvg, 3), max: r1(b.stepMax, 2) }, wallSec: r1((Date.now() - W0) / 1000) });
    const P = out.problems; if (s.loop === loop0 && !out.cut) P.push('次の朝までもどれなかった'); if (out.stalls.length) P.push(`行き詰まり ${out.stalls.length} 回`); if (b.nan.length) P.push('数でない値: ' + b.nan.join('、')); if (b.out.length) P.push('遊び場の外: ' + b.out.join('、')); P.push(...b.shrink, ...b.errors.map((e) => 'state().errors: ' + e));
    if (b.maxBodies > limit) P.push(`動く物 ${b.maxBodies} 個が上限 ${limit} を超えた`); if (!b.chain) P.push('連鎖が一度も起きない'); if (deaf > 2 && deaf > (realTouch - two) * 0.3) P.push(`本物のタッチ ${realTouch} 回のうち ${deaf} 回がゲームに届かない`); if (two > 2 && twoDeaf > two / 2) P.push(`2本指で同時にさわると届かない ${twoDeaf}/${two}`); if (aimed > 20 && missed / aimed > 0.3) P.push(`岩をねらったタップの ${Math.round((missed / aimed) * 100)}% が 0.75 秒たっても無反応`);
  } catch (e) { out.problems.push('試験が止まった: ' + String(e.message).split('\n')[0]); }
  out.problems.push(...new Set(G.log.errors.map((e) => 'エラー: ' + e)), ...G.log.external.map((e) => '外への通信: ' + e)); out.ok = !out.problems.length; await G.close(); return out;
}

export async function idle(o) {
  const G = await openGame(o), { page } = G, sec = +(o.idle === true ? 180 : o.idle), out = { ok: false, stage: +(o.stage || 0), sec, problems: [], motion: [] };
  try {
    await installBot(page); await G.goStage(+(o.stage || 0)); const a = await page.evaluate(() => window.__bot.snap()); let sign = '', still = 0, worst = 0;
    for (let t = 0; t < sec; t++) {
      if (t % 30 === 0) { const m = await page.evaluate(() => window.__bot.motion(1)); out.motion.push({ t, moved: r1(m.moved * 100, 2), lum: r1(m.lum, 3) }); } else await page.evaluate(() => window.__bot.run(60));
      const q = await page.evaluate(() => window.__bot.sign()); still = q === sign ? still + 1 : 0; sign = q; worst = Math.max(worst, still);
    }
    const s = await page.evaluate(() => window.__bot.snap()), b = await page.evaluate(() => window.__bot.report());
    Object.assign(out, { longestStillSec: worst, before: { tiles: a.tiles, gems: a.gems, opened: a.opened, birds: a.birds }, after: { tiles: s.tiles, gems: s.gems, opened: s.opened, birds: s.birds }, maxBodies: b.maxBodies, stepMs: { avg: r1(b.stepAvg, 3), max: r1(b.stepMax, 2) } });
    const P = out.problems; if (worst > 10) P.push(`動く物（movable）が ${worst} 秒のあいだ止まっていた`); for (const m of out.motion) { if (m.moved < 0.05) P.push(`${m.t} 秒の画面が1秒たっても変わらない（動いた画素 ${m.moved}%）`); if (m.lum < 0.08 || m.lum > 0.97) P.push(`${m.t} 秒の画面の明るさが異常 ${m.lum}`); }
    if (b.nan.length) P.push('数でない値: ' + b.nan.join('、')); if (b.out.length) P.push('遊び場の外: ' + b.out.join('、')); P.push(...b.shrink, ...b.errors.map((e) => 'state().errors: ' + e));
  } catch (e) { out.problems.push('試験が止まった: ' + String(e.message).split('\n')[0]); }
  out.problems.push(...new Set(G.log.errors.map((e) => 'エラー: ' + e)), ...G.log.external.map((e) => '外への通信: ' + e)); out.ok = !out.problems.length; await G.close(); return out;
}

if (isMain(import.meta)) {
  const o = args(), F = path.resolve(ROOT, o.out || (o.fake ? '.tmp/tools/play.fake.json' : 'results/play.json')), old = fs.existsSync(F) ? JSON.parse(fs.readFileSync(F, 'utf8')) : {}; let ok;
  const save = (d) => { fs.mkdirSync(path.dirname(F), { recursive: true }); fs.writeFileSync(F, JSON.stringify(d, null, 1) + '\n'); };
  if (o.idle) { const d = await idle(o); ok = d.ok; save({ ...old, [d.stage ? `idle_stage${d.stage + 1}` : 'idle']: d }); console.log(`何もしない ${d.sec} 秒：${ok ? '合格' : '不合格'} 止まっていた最長 ${d.longestStillSec} 秒、1秒で動いた画素 ${d.motion.map((m) => m.moved + '%').join(' ')}\n  前 ${JSON.stringify(d.before)}\n  後 ${JSON.stringify(d.after)}`); d.problems.forEach((p) => console.log('  不合格 ' + p)); }
  else {
    const seeds = o.seed ? [+o.seed] : Array.from({ length: +(o.seeds || 1) }, (_, i) => i + 1), runs = [];
    for (const n of seeds) {
      const d = await playOne(n, o); runs.push(d); const c = d.reaction;
      console.log(`種${n} ${d.ok ? '合格' : d.cut && d.problems.length === 1 ? '時間切れ（ここまでは問題なし）' : '不合格'} ${d.reached} 計${d.totalSec}秒 タップ${d.taps} | ${d.stages.map((s) => `段階${s.stage + 1} ${s.clearSec}秒/${s.taps}回/連鎖${s.chainBest}/門${s.gateAt}秒`).join(' | ')} | 行き詰まり${d.stalls.length} 最多の動く物${d.maxBodies} 反応 中央${c.framesMedian}・95%${c.framesP95}・最長${c.framesMax}コマ 割る計算 中央${c.fractureMsMedian}・最長${c.fractureMsMax}ms | 実時間${d.wallSec}秒`);
      d.stalls.forEach((s) => console.log('  行き詰まり ' + JSON.stringify(s))); d.problems.forEach((p) => console.log('  不合格 ' + p));
      const st = [0, 1, 2].map((k) => { const l = runs.flatMap((q) => q.stages.filter((s) => s.stage === k)); return { stage: k + 1, clearSecMedian: pct(l.map((s) => s.clearSec), 0.5), clearSecMin: pct(l.map((s) => s.clearSec), 0), clearSecMax: pct(l.map((s) => s.clearSec), 1), tapsMedian: pct(l.map((s) => s.taps), 0.5) }; });
      save({ ...old, source: o.fake ? '仮のゲーム' : 'dist/index.html', summary: { ok: runs.every((q) => q.ok), seeds: runs.length, passed: runs.filter((q) => q.ok).length, stages: st, chainBest: Math.max(...runs.map((q) => q.chainBest || 0)), stalls: runs.reduce((a, q) => a + q.stalls.length, 0), maxBodies: Math.max(...runs.map((q) => q.maxBodies || 0)) }, runs });
    }
    ok = runs.every((q) => q.ok);
  }
  console.log(`${path.relative(ROOT, F)} に書いた`); process.exit(ok ? 0 : 1);
}
