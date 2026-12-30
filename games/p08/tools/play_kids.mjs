// 3人の子どもの遊びかた。A 素直な子 ／ B 気ままな子 ／ C あわてる子
const T0 = Date.now();

/** 目標を追って最後まで。手順が変わるたびに画像を残す */
async function follow(h, { limit, followOnce, until = s => s.done, stuck = 150, each, shotSteps = true, think }) {
  let last = '', since = 0, n = 0; const stucks = []; for (;;) {
    const s = await h.state(), t = await h.ev(() => window.__pt.t); if (s.step !== last) { console.log(`  ${s.step}  ゲーム内${t.toFixed(0)}秒  実時間${((Date.now() - T0) / 1000).toFixed(0)}秒`); last = s.step; since = t; if (shotSteps && !s.busy) { await h.run(.8); await h.shot('手順_' + s.step); } } if (until(s)) return { ok: true, stucks };
    if (t - since > stuck) { const l = await h.look(); stucks.push({ step: s.step, t, pos: s.pos, goal: s.goal, seen: l.goalSeen, trail: l.trail.length }); await h.shot('詰まり_' + s.step); since = t; if (stucks.length > 2) return { ok: false, stucks }; await h.drag(400); }
    if (t > limit) return { ok: false, stucks, why: '時間切れ' }; if (each) await each(++n); await followOnce(h, { think });
  }
}
/** 画面の中で水面（または空）に当たる所を探す */
const findKind = (h, kind, max = 12) => h.ev(([kind, max]) => { const g = window.__p08.parts.game, o = []; for (let y = innerHeight - 40; y > 30; y -= 34) for (let x = 40; x < innerWidth - 30; x += 46) { const e = document.elementFromPoint(x, y); if (e?.id !== 'c') continue; const k = g.pick(x, y); if (k?.kind === kind) o.push([x, y, k.x ?? 0, k.z ?? 0]); } const n = Math.max(1, o.length / max | 0); return o.filter((_, i) => i % n === 0); }, [kind, max]);
/** 見えている水面をさわって灯籠舟を流す */
async function festival(h, want = 40) {
  let guard = 0, dry = 0, firstToro = null; const t0 = await h.ev(() => window.__pt.t); await h.shot('段階4_始まり'); while (guard++ < 140) {
    const s = await h.state(); if (s.toro >= want) break; const w = await findKind(h, 'water', 30); if (!w.length) { dry++; await h.drag(420); await h.run(.6); if (dry % 3 === 0) { const l = await h.look(); await h.tap(h.page.viewportSize().width * (.3 + .4 * h.rnd()), h.page.viewportSize().height * .62, '水を探して歩く'); await h.run(8, '!s.walking'); } continue; }
    const p = w[h.rnd() * w.length | 0], hit = await h.tap(p[0], p[1], '水面'); firstToro ??= hit.kind === 'water' ? await h.ev(() => window.__pt.t) - t0 : null; await h.run(.8 + h.rnd()); if (guard === 6 || guard === 20 || guard === 44) await h.shot('灯籠舟_' + guard);
  }
  const s = await h.state(); await h.run(4); await h.shot('段階4_灯籠舟' + s.toro); return { toro: s.toro, toroChain: s.chains.toro, tapsUsed: guard, noWaterViews: dry, firstToro, seconds: await h.ev(() => window.__pt.t) - t0 };
}

export async function A(h, o) {
  await h.start('題名'); await h.run(2.2); await h.shot('手の案内'); const r = await follow(h, o); const tDone = await h.ev(() => window.__pt.t); let f = null; if (r.ok) f = await festival(h); return { reached: r.ok, stucks: r.stucks, secondsToStage4: tDone, festival: f };
}

export async function B(h, o) {
  await h.start('題名'); await h.run(1.5); const { rnd } = h, did = {}, t = () => h.ev(() => window.__pt.t), W = h.page.viewportSize(); let last = '', since = 0, now = 0, worst = 0, worstStep = ''; const lens = {};
  const go = async (k, p) => { did[k] = (did[k] || 0) + 1; await h.tap(p.x, p.y, '気まま:' + k); await h.run(.4 + rnd() * 3.5, rnd() < .5 ? '!s.walking&&!s.busy' : ''); };
  while (now < o.limit) {
    const s = await h.state(); now = await t(); if (s.step !== last) { if (last) { lens[last] = now - since; } last = s.step; since = now; if (/deliver|sail|light_/.test(s.step)) await h.shot('手順_' + s.step); } if (s.done) break; if (now - since > worst) { worst = now - since; worstStep = s.step; }
    const r = rnd(), any = async f => { const l = await h.ev(f => window.__pt.things(f), f); return l.length ? l[rnd() * l.length | 0] : null; };
    if (r < .26) await o.followOnce(h, { patience: 3 + rnd() * 10 });
    else if (r < .34) { const p = await any('cat'); if (p) await go('ねこ', p); } else if (r < .42) { const w = await findKind(h, 'water', 6); if (w.length) { const p = w[rnd() * w.length | 0]; await go('水', { x: p[0], y: p[1] }); } }
    else if (r < .50) { const p = await any('barrel') || await any('wood'); if (p) await go('樽', p); } else if (r < .58) { const p = await any('house'); if (p) await go('家', p); } else if (r < .62) { const w = await findKind(h, 'sky', 4); if (w.length) await go('空', { x: w[0][0], y: w[0][1] }); }
    else if (r < .70) { const p = await any(); if (p) await go('いろいろ', p); } else if (r < .74) await go('姫', (await h.look()).me); else if (r < .84) await go('でたらめ', { x: rnd() * W.width, y: rnd() * W.height });
    else if (r < .95) { await h.drag((rnd() - .5) * 900, (rnd() - .5) * 420, { n: 4 + rnd() * 8 | 0 }); await h.run(.3 + rnd() * 2); did.ドラッグ = (did.ドラッグ || 0) + 1; } else { await h.run(6 + rnd() * 20); did.放置 = (did.放置 || 0) + 1; }
  }
  const s = await h.state(); if (last) lens[last] ??= now - since; let f = null; if (s.done) f = await festival(h, 12); return { reached: s.done, secondsToStage4: now, did, stepSeconds: lens, longestStep: [worstStep, worst], festival: f };
}

export async function C(h, o) {
  const { ev, rnd } = h, W = h.page.viewportSize(), ck = [], ok = (name, pass, note = '') => { ck.push({ name, pass: !!pass, note: String(note) }); console.log((pass ? '  OK  ' : '  NG  ') + name + (note !== '' ? '  ' + note : '')); }, stateOf = () => h.state(), G = f => ev(f);
  // 1. 題名で連打、2本指
  await ev(() => { window.__pt.run(1); }); const b = await h.button('.go'); await h.touch('touchStart', [[b.x - 200, b.y - 300], [b.x + 200, b.y - 280]]); await h.touch('touchEnd', []); for (let i = 0; i < 5; i++) await h.page.touchscreen.tap(b.x + i, b.y); let s = await G(() => { window.__pt.run(1); return window.__pt.s; }); ok('題名の丸を5連打しても、ふつうに始まる', await G(() => document.getElementById('hud').classList.contains('on')) && s.stage === 1 && s.step === 'gather', s.step);
  // 2. 連打
  const p0 = s.pos; for (let i = 0; i < 30; i++) { await h.tap(W.width * (.2 + .6 * rnd()), W.height * (.45 + .45 * rnd()), '連打', true); if (i % 3 === 2) await h.run(.12, '', false); } s = await h.run(6, '!s.walking', false); ok('30連打のあとも姫が動き、止まらない', Math.hypot(s.pos[0] - p0[0], s.pos[2] - p0[2]) > .5 || s.step !== 'gather', `${s.step} (${s.pos.map(v => v.toFixed(1))})`);
  // 3. 2本指でつまむ
  const y0 = await G(() => window.__p08.parts.rig.yaw); await h.touch('touchStart', [[400, 420], [760, 430]]); for (let i = 1; i < 12; i++) { await h.touch('touchMove', [[400 - i * 14, 420], [760 + i * 14, 430]]); await h.run(1 / 30, '', false); } await h.touch('touchEnd', []); const z = await G(() => ({ s: visualViewport.scale, x: scrollX, y: scrollY })); ok('2本指でつまんでも画面が拡大・移動しない', z.s === 1 && !z.x && !z.y, JSON.stringify(z)); await h.run(1); let hit = await h.tap(W.width * .5, W.height * .6, '2本指のあと', true); ok('2本指のあと、1本指のタップが届く', hit.kind, hit.kind);
  // 4. 手のひらを置いたまま、べつの指でさわる
  await h.touch('touchStart', [[60, 700, 0]]); await h.wait(850); await h.run(.5, '', false); await ev(() => { window.__pt.hit = null; }); await h.touch('touchStart', [[60, 700, 0], [600, 520, 1]]); await h.wait(60); await h.touch('touchEnd', [[60, 700, 0]]); hit = await G(() => window.__pt.hit); await h.touch('touchEnd', []); ok('画面に手を置いたままでも、もう片方の指のタップが届く', hit?.kind, hit?.kind || 'なし'); await h.run(1.5, '', false);
  // 5. ドラッグしたまま画面の外へ
  await h.drag(500, 0, { from: [900, 380], lift: false }); await h.touch('touchCancel', []); await h.run(.5); hit = await h.tap(W.width * .5, W.height * .62, '画面外から戻る', true); const active = await G(() => window.__p08.parts.rig.held); ok('指が画面の外へ出て消えても、つぎのタップが届く', hit.kind && !active, `${hit.kind} 握ったまま=${active}`);
  await h.drag(500, 0, { from: [900, 380] }); const yA = await G(() => window.__p08.parts.rig.yaw); await h.run(2, '', false); const yB = await G(() => window.__p08.parts.rig.yaw); ok('指を離したあと、画面が回り続けない', Math.abs(Math.atan2(Math.sin(yB - yA), Math.cos(yB - yA))) < 1.2, (yB - yA).toFixed(2));
  // 6. 音のボタン
  const n0 = h.lost, m = await h.button('.mute'); await ev(() => { const a = window.__p08.parts.audio, f = a.setVolume; window.__vol = []; if (f) a.setVolume = v => { window.__vol.push(v); return f.call(a, v); }; window.__pt.hit = null; }); await h.page.touchscreen.tap(m.x, m.y); const v1 = await G(() => [window.__vol.slice(), document.querySelector('.mute .w').style.opacity, window.__pt.hit]); await h.page.touchscreen.tap(m.x, m.y); const v2 = await G(() => window.__vol); ok('音のボタン：切る→入れる。姫は動かない', v1[1] === '0' && v1[2] === null && v2.length === 2, JSON.stringify(v2)); ok('音のボタンの大きさ 44pt 以上', Math.min(m.w, m.h) >= 44, `${m.w}×${m.h}`);
  // 7. 画面の回転
  await h.page.setViewportSize({ width: W.height, height: W.width }); await h.wait(250); let turn = await G(() => getComputedStyle(document.querySelector('.turn')).display); await h.shot('縦向き'); await ev(() => { window.__pt.hit = null; }); await h.page.touchscreen.tap(400, 600); const thru = await G(() => window.__pt.hit); ok('縦向きにすると「横にして」の絵が出て、下の画面はさわれない', turn !== 'none' && !thru, turn); await h.page.setViewportSize(W); await h.wait(250); await h.run(.5); const asp = await G(() => window.__p08.camera.aspect); turn = await G(() => getComputedStyle(document.querySelector('.turn')).display); hit = await h.tap(W.width * .5, W.height * .6, '回転のあと', true); ok('横に戻すと絵が消え、比率が戻り、タップが届く', turn === 'none' && Math.abs(asp - W.width / W.height) < .01 && hit.kind, `${asp.toFixed(3)} ${hit.kind}`); await h.shot('回転のあと');
  // 8. 電話などで中断（blur）
  await h.touch('touchStart', [[500, 400]]); await ev(() => { window.dispatchEvent(new Event('blur')); }); await h.touch('touchEnd', []); hit = await h.tap(W.width * .5, W.height * .6, '中断のあと', true); ok('さわっている最中に中断されても、つぎのタップが届く', hit.kind, hit.kind);
  // 9. 演出の最中のタップをまぜながら段階2の途中まで
  const mash = async () => { if (rnd() < .5) for (let i = 0; i < 6; i++) { await h.tap(W.width * rnd(), W.height * (.25 + .7 * rnd()), '演出中の連打', true); await h.run(.15, '', false); } };
  let r = await follow(h, { ...o, until: s => s.stage >= 2 && s.gifts >= 4, each: mash, shotSteps: false, think: .2 }); s = await stateOf(); ok('連打をまぜても段階2の途中（飾り4）まで進む', r.ok, s.step); const before = s; await h.shot('再読み込みの前');
  // 10. 途中で再読み込み
  const rep1 = await h.report(); await h.page.reload(); await h.ready(); await h.wait(600); const pair = await h.button('.again'); await h.shot('再読み込みの題名'); ok('再読み込み：題名に「つづき」と「はじめから」が出る', pair, pair ? `${pair.w}×${pair.h}` : 'なし'); await h.start(); await h.run(1.5); s = await stateOf(); await h.shot('再読み込みのあと'); ok('再読み込み：同じ段階から始まる', s.stage === before.stage, `前 ${before.step} 飾り${before.gifts} 船${before.boats} 灯り${before.lights} → 後 ${s.step} 飾り${s.gifts} 船${s.boats} 灯り${s.lights}`); ok('再読み込み：灯した灯り・船・飾りが減らない（決まり5）', s.gifts >= before.gifts && s.boats >= before.boats && s.lights >= before.lights, `飾り ${before.gifts}→${s.gifts} 船 ${before.boats}→${s.boats} 灯り ${before.lights}→${s.lights}`);
  // 11. つづきから最後まで。舟の上でも連打
  r = await follow(h, { ...o, each: mash, shotSteps: false, think: .2, limit: 2400 }); s = await stateOf(); ok('連打をまぜても最後まで進む', r.ok, s.step); let f = null; if (r.ok) f = await festival(h, 40);
  // 12. 灯籠舟の上限を超えて連打
  if (r.ok) { const w = await findKind(h, 'water', 20); for (const p of w) { await h.tap(p[0], p[1], '上限のあと', true); await h.run(.2, '', false); } s = await stateOf(); ok('灯籠舟は40でとまり、壊れない', s.toro === 40 && !s.errors, s.toro); }
  // 13. 最後まで遊んだあとの再読み込みと「はじめから」
  await h.page.reload(); await h.ready(); await h.wait(300); await h.start(); await h.run(1); s = await stateOf(); ok('最後まで遊んだあとの「つづき」は段階4', s.stage === 4, s.step); await h.page.reload(); await h.ready(); await h.wait(300); const ag = await h.button('.again'); if (ag) { await h.page.touchscreen.tap(ag.x, ag.y); await h.run(1); s = await stateOf(); } ok('「はじめから」は段階1、飾り・船は0', s.stage === 1 && !s.gifts && !s.boats, `${s.step} 飾り${s.gifts} 船${s.boats}`);
  return { reached: r.ok, stucks: r.stucks, checks: ck, beforeReload: rep1, festival: f };
}
