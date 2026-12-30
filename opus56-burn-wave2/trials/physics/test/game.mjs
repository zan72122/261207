// 遊びの規則の試験（Node だけ）。 tools/slot.sh node test/game.mjs [試験名の一部] → results/game.json
import { Game, STAGE_AT, FULL, FRIEND_R } from '../src/game.js';
import { rng } from './util.mjs';
import { writeFileSync } from 'fs';
const only = process.argv[2] || '', out = {}, bad = []; let T0 = performance.now();
const need = (ok, msg) => { if (!ok && bad.length < 40) bad.push(msg); return ok; };
const cloudY = g => 853 + 235 * g.total;             // 統合者のカメラと同じ高さ
const mean = a => a.length ? +(a.reduce((p, q) => p + q, 0) / a.length).toFixed(2) : 0;

// 毎歩の不変条件（NaN・範囲外・上限超過・取り残し・生まれた時の重なり）を見張る
function watch(g, name) {
  const w = g.world, add = w.add.bind(w), S = { births: 0, overlap: 0, out: 0 };
  w.add = (sh, x, y, r, o) => {
    S.births++; if (Math.abs(x) + r > 620.01 || y < r - 0.01) S.out++;
    for (let k = 0; k < w.n; k++) { const j = w.list[k]; if (Math.hypot(w.x[j] - x, w.y[j] - y) < r + w.r[j]) { S.overlap++; break; } }
    return add(sh, x, y, r, o);
  };
  S.check = () => {
    let n = 0;
    for (let k = 0; k < w.n; k++) {
      const i = w.list[k]; if (i !== g.friend) n++;
      if (!Number.isFinite(w.x[i] + w.y[i] + w.a[i] + w.vx[i] + w.vy[i] + w.w[i] + g.lit[i] + g.eye[i] + g.scale[i] + g.ao[i] + g.squash[i])) return need(false, `${name}: NaN 歩${g.steps}`);
      if (g.lit[i] < 0 || g.lit[i] > 1.001 || g.eye[i] < 0 || g.eye[i] > 1 || g.scale[i] < 0 || g.scale[i] > 1.001 || g.ao[i] < 0 || g.ao[i] > 1) return need(false, `${name}: 見た目の値が範囲外 歩${g.steps}`);
      if (Math.abs(w.x[i]) > 640 || (w.y[i] < -30 && g.floor === 0) || w.y[i] > 3000) S.far = (S.far || 0) + 1;
    }
    need(n === g.count, `${name}: 個数の数え違い ${n}/${g.count} 歩${g.steps}`); need(g.count <= FULL, `${name}: 上限超過 ${g.count}`);
    need(g.stage >= 0 && g.stage <= 3 && g.p >= 0 && g.p <= 1 && g.total <= 1 && g.floor >= 0 && g.floor <= 1, `${name}: 段階の値が範囲外`);
  };
  return S;
}
function play(g, steps, act, on, S) { for (let s = 0; s < steps; s++) { g.cloud.y = cloudY(g); if (act && act(s) === false) return s; g.step(); if (on) for (const e of g.events) on(e, s); g.events.length = 0; if (S && s % 5 === 0) S.check(); } return steps; }
// 触れ合う同じ色の塊の大きさ（＝いまタップした時の連鎖の長さ）
function clusters(g) {
  const w = g.world, seen = new Set(), o = [];
  for (let k = 0; k < w.n; k++) { const i = w.list[k]; if (seen.has(i) || g.kind[i] > 2) continue; const q = [i]; seen.add(i); for (let h = 0; h < q.length; h++) { const a = q[h]; w.within(w.x[a], w.y[a], w.r[a] + 5, j => { if (!seen.has(j) && g.kind[j] < 3 && g.color[j] === g.color[a]) { seen.add(j); q.push(j); } }); } o.push(q.length); }
  const n = o.reduce((a, b) => a + b, 0); return { タップ1回の平均: +(o.reduce((a, b) => a + b * b, 0) / n).toFixed(1), 最大: Math.max(...o), 四つ以上になる割合: +(o.filter(a => a >= 4).reduce((a, b) => a + b, 0) / n).toFixed(2) };
}
const asleep = g => +(1 - g.world.stats.awake / Math.max(1, g.world.n)).toFixed(2);
const tests = {
  '1.放置と押し続け: 各段階までの秒数'() {
    const r = {}, ways = { 放置: () => {}, 止めた指で押し続ける: g => g.pour(0, true, 900), ゆっくりなぞり続ける: (g, s) => g.pour(450 * Math.sin(s / 90), true, 900), 大きく速くなぞり続ける: (g, s) => g.pour(500 * Math.sin(s / 14), true, 900), 隅を押し続ける: g => g.pour(-520, true, 900) };
    for (const [name, f] of Object.entries(ways)) {
      const g = new Game({ seed: 11 }), S = watch(g, name), t = {}, sl = {}, cl = {}, pk = {};
      play(g, 60 * 340, s => { f(g, s); return g.phase === 'play' ? true : false; }, (e, s) => { if (e.type === 'stage') { const k = '段階' + e.to; t[k] = +(s / 60).toFixed(1); sl[k] = asleep(g); cl[k] = clusters(g); pk[k] = Math.round(Math.max(...g._raw)); } if (e.type === 'finale') { t.満杯 = +(s / 60).toFixed(1); sl.満杯 = asleep(g); cl.満杯 = clusters(g); pk.満杯 = Math.round(Math.max(...g._raw)); } }, S);
      need(g.count === FULL, `${name}: 600 に届かない ${g.count}`); need(!S.overlap && !S.out, `${name}: 生まれた時の重なり ${S.overlap}`);
      r[name] = { 秒: t, 眠り率: sl, 山のてっぺんpx: pk, 塊: cl };
    }
    const still = r.止めた指で押し続ける.秒; // なぞる方が、止めた指より少なくならないこと（5歳児は空を大きくなぞる）
    for (const n of ['ゆっくりなぞり続ける', '大きく速くなぞり続ける']) { const q = r[n].秒; for (const k of ['段階1', '段階2', '段階3', '満杯']) need(q[k] <= still[k] + 0.5, `${n}: 止めた指より遅い ${k} ${q[k]}/${still[k]}`); need(q.段階1 >= 13 && q.段階1 <= 18.5, `${n}: 段階1まで ${q.段階1}秒`); need(q.満杯 >= 93 && q.満杯 <= 117, `${n}: 満杯まで ${q.満杯}秒`); }
    return r;
  },
  '2.子どもらしい遊び方（降らせる・つつく・まぜる）'() {
    const ch = [], hk = [], secs = []; let bonus = 0, hatched = 0, eggs = 0, pops = 0, pen = 0, ov = 0; const st = [];
    for (let seed = 1; seed <= 4; seed++) {
      const R = rng(seed * 91), g = new Game({ seed }), S = watch(g, '遊び'), w = g.world; let px = 0; const t = {};
      play(g, 60 * 220, s => {
        if (g.phase !== 'play') return false; const c = s % 420;
        if (c === 0) px = (R() - 0.5) * 900; if (c < 130) g.pour(px, true, 900); else if (c === 130) g.pour(px, false, 900);
        if (c >= 150 && c < 340 && c % 45 === 15 && w.n > 1) { const i = w.list[R() * w.n | 0]; g.tap(w.x[i] + R() * 30 - 15, w.y[i] + R() * 30 - 15); }
        if (c >= 350 && c < 400) g.stir(-200 + (c - 350) * 8, 60 + g.level * 0.4, 8, 1);
        if (s % 600 === 599) pen = Math.max(pen, w.maxPenetration().max);
      }, (e, s) => { if (e.type === 'chainEnd') ch.push(e.n); if (e.type === 'bonus') bonus += e.n; if (e.type === 'hatch') { hk.push(e.k); hatched += e.n; eggs++; } if (e.type === 'friendPop') pops++; if (e.type === 'stage') t[e.to] = s / 60; if (e.type === 'finale') t.full = s / 60; }, S);
      secs.push(t); ov += S.overlap + S.out;
    }
    need(!ov, `遊び: 生まれた時の重なり・はみ出し ${ov}`); const b = [0, 0, 0, 0, 0]; for (const n of ch) b[n < 2 ? 0 : n < 4 ? 1 : n < 9 ? 2 : n < 20 ? 3 : 4]++;
    need(Math.max(...ch) <= 80, '連鎖の上限超過');
    return { 秒の平均: { 段階1: mean(secs.map(t => t[1])), 段階2: mean(secs.map(t => t[2])), 段階3: mean(secs.map(t => t[3])), 満杯: mean(secs.map(t => t.full)) }, 連鎖: { 回数: ch.length, 平均: mean(ch), 最大: Math.max(...ch), '分布 1/2-3/4-8/9-19/20+': b.join('/') }, 'おまけの星(1周平均)': Math.round(bonus / 4), たまご: { '割れた数(1周平均)': mean([eggs / 4]), 出た数の平均: +(hatched / eggs).toFixed(1), 誘爆の最大段: Math.max(...hk), 誘爆した割合: +(hk.filter(k => k > 0).length / hk.length).toFixed(2) }, 'おともだちの出直し(1周平均)': +(pops / 4).toFixed(1), 最大めり込みpx: +pen.toFixed(1) };
  },
  '2b.普通の遊び方（間に休みあり）: 満杯までの秒数'() {
    const secs = []; for (let seed = 1; seed <= 3; seed++) {
      const R = rng(seed * 57), g = new Game({ seed: 30 + seed }), w = g.world; let px = 0, full = 0;
      play(g, 60 * 260, s => {
        if (g.phase !== 'play') return false; const c = s % 780; // 13秒で一巡: 2秒降らせ(なぞる)→休み→3回つつく→休み→まぜる→眺める
        if (c === 0) px = (R() - 0.5) * 700; if (c < 120) g.pour(px + 180 * Math.sin(c / 15), true, 900); else if (c === 120) g.pour(px, false, 900);
        if ((c === 200 || c === 270 || c === 340) && w.n > 1) { const i = w.list[R() * w.n | 0]; g.tap(w.x[i], w.y[i]); }
        if (c >= 460 && c < 510) g.stir(-200 + (c - 460) * 8, 60 + g.level * 0.4, 8, 1);
      }, (e, s) => { if (e.type === 'finale') full = s / 60; }); secs.push(+full.toFixed(0));
    }
    const m = mean(secs); need(m >= 100 && m <= 165, `普通の遊びで満杯まで ${m}秒`); return { 満杯まで: secs, 平均: m };
  },
  '3.誘爆: たまごを密に置いた時'() {
    const g = new Game({ seed: 4 }), S = watch(g, '誘爆'); play(g, 1500, () => { g._eggIn = Math.min(g._eggIn, 3); g.pour(120 * Math.sin(g.steps / 40), true, 900); }, null, S); play(g, 200);
    const w = g.world, L = [...w.list.slice(0, w.n)].filter(i => g.kind[i] === 3), before = L.length, n0 = g.count, hk = []; let first = 0, last = 0, m = 0; g.tap(w.x[L[before >> 1]], w.y[L[before >> 1]]);
    play(g, 900, () => { let sp = 0; for (let k = 0; k < w.n; k++) sp = Math.max(sp, Math.hypot(w.vx[w.list[k]], w.vy[w.list[k]])); m = Math.max(m, sp); }, (e, s) => { if (e.type === 'hatch') { if (!hk.length) first = s; last = s; hk.push(e.k); } }, S);
    need(hk.length > 3, '誘爆が続かない'); need(!S.overlap && !S.out, `誘爆: 重なり ${S.overlap}`); return { 置いたたまご: before, 割れた数: hk.length, 最大段: Math.max(...hk), 続いた歩数: last - first, 個数: `${n0}→${g.count}`, 最高速度: +m.toFixed(1), 終了時の眠り率: asleep(g) };
  },
  '4.段階0→3→祝い→栓→再開を2周'() {
    const g = new Game({ seed: 7 }), S = watch(g, '2周'), seq = [], t = {}; let at = 0;
    play(g, 60 * 420, s => { g.pour(430 * Math.sin(s / 70), g.phase === 'play', 900); if (g.phase === 'plug' && g.loops === 0 && g.phaseT === 60) need(g.pull(), 'pull が効かない'); if (g.phase !== 'play' && g.phase !== 'plug') need(!g.pull(), '栓でない時に抜けた'); return g.loops < 2 || g.phase !== 'play'; },
      (e, s) => { if (['stage', 'finale', 'plugReady', 'drain', 'rest', 'loop'].includes(e.type)) { seq.push(e.type + (e.to ?? e.friend ?? '')); if (e.type === 'drain') at = s; if (e.type === 'rest') { const d = t['流れ切る秒' + g.loops] = +((s - at) / 60).toFixed(1); need(d <= 6, `流れ切るまで ${d}秒`); need(g.world.n === 0, `取り残し ${g.world.n}`); } if (e.type === 'loop') need(g.friend >= 0 && g.count === 0 && g.stage === 0 && g.world.n === 1, '再開時の状態'); } }, S);
    const want = 'stage1,stage2,stage3,finale,plugReady,drain,rest,loop1,stage1,stage2,stage3,finale,plugReady,drain,rest,loop2'; need(seq.join() === want, '順番: ' + seq.join()); need(g.done.join() === '0,1' && g.friendKind === 2, 'done: ' + g.done);
    return { 順番: seq.join(' '), 月に残った子: g.done.join(), ...t };
  },
  '5.めちゃくちゃな連打 1万歩（他の眠り方式は2千歩）'() {
    const r = {};
    for (const mode of [0, 1, 2]) {
      const g = new Game({ seed: 21 + mode, sleepMode: mode }), S = watch(g, '連打' + mode), R = rng(5 + mode); let taps = 0, pen = 0, ev = 0, v = 0; if (mode !== 2) g.spawn(250);
      play(g, mode === 2 ? 10000 : 2000, s => {
        const q = R(), x = (R() - 0.5) * 1500, y = R() * 1300 - 50; if (q < 0.35) { g.tap(x, y * 0.8); taps++; } else if (q < 0.7) g.stir(x, y * 0.7, (R() - 0.5) * 200, (R() - 0.5) * 200); else if (q < 0.85) g.pour(x, true, y); else if (q < 0.97) g.pour(x, false, y); else if (q < 0.972) g.pull(); else if (q < 0.973) g.pour(NaN, true, NaN);
        if (s % 1000 === 999) pen = Math.max(pen, g.world.maxPenetration().max);
      }, e => { ev++; if (!Number.isFinite(e.x + e.y)) need(false, '出来事の座標が NaN: ' + e.type); }, S);
      const stuck = [...g.world.list.slice(0, g.world.n)].filter(i => g._egg[i] > 40).length; need(!stuck, '割れかけのまま止まったたまご'); need(!S.overlap && !S.out, `連打${mode}: 生まれた時の重なり ${S.overlap}/${S.births}`); need(!S.far, `連打${mode}: 水槽の外 ${S.far}`);
      r[['眠りなし', 'Matter式', '補強版'][mode]] = { タップ: taps, 生まれた数: S.births, 周回: g.loops, 終わりの個数: g.count, 出来事: ev, 最大めり込みpx: +pen.toFixed(1) };
    }
    return r;
  },
  '6.同じ種と同じ操作なら同じ結果'() {
    const run = () => { const g = new Game({ seed: 99 }), R = rng(3); let h = 0; play(g, 2500, s => { if (s % 7 === 0) g.tap((R() - 0.5) * 1200, R() * 500); if (s % 90 === 0) g.pour((R() - 0.5) * 1000, s % 180 === 0, 900); }, e => { h = (Math.imul(h, 31) + (e.x * 1000 | 0) + e.type.length) | 0; }); for (let k = 0; k < g.world.n; k++) h = (Math.imul(h, 31) + (g.world.x[g.world.list[k]] * 1e6 | 0)) | 0; return h + ':' + g.count; };
    const a = run(), b = run(); need(a === b, `再現しない ${a} ${b}`); return { 一致: a === b, 値: a };
  },
  '7.番号の使い回し・大きなタップ・おともだち'() {
    const g = new Game({ seed: 8 }), S = watch(g, '使い回し'), w = g.world; play(g, 1800, s => g.pour(300 * Math.sin(s / 50), true, 900), null, S); let stale = 0;
    const add = w.add; w.add = (...a) => { const i = add(...a); if (i >= 0 && (g._egg[i] || g._mark[i])) stale++; return i; }; let cov = 0, mc = 0;
    play(g, 3000, s => { if (s % 11 === 0) { const i = w.list[(s * 7) % w.n]; g.tap(w.x[i], w.y[i]); } if (g.friend >= 0) { const f = g.friend, top = g.surfaceAt(w.x[f]); cov = top > w.y[f] + FRIEND_R + 5 ? cov + 1 : 0; mc = Math.max(mc, cov); g.pour(w.x[f], true, 900); } }, null, S);
    need(!stale, '古い演出の残り ' + stale); need(mc < 240, `おともだちが埋もれ続けた ${mc}歩`); return { 生まれた数: S.births, 埋もれ続けた最長の秒: +(mc / 60).toFixed(1), 個数: g.count };
  },
};
for (const [name, f] of Object.entries(tests)) { if (only && !name.includes(only)) continue; const t = performance.now(), n = bad.length; let r; try { r = f(); } catch (e) { need(false, name + ': ' + e.stack.split('\n').slice(0, 3).join(' ')); } out[name] = r; console.log(`${bad.length === n ? 'OK ' : 'NG '} ${name} (${((performance.now() - t) / 1000).toFixed(1)}秒)\n   ${JSON.stringify(r)}`); }
if (!only) writeFileSync(new URL('../results/game.json', import.meta.url), JSON.stringify({ 合格: !bad.length, 誤り: bad, 段階の境: STAGE_AT, 結果: out }, null, 1));
console.log(bad.length ? 'NG\n' + bad.join('\n') : `ALL OK ${((performance.now() - T0) / 1000).toFixed(1)}秒`); process.exit(bad.length ? 1 : 0);
