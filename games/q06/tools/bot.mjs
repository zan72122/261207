// 手がかりだけで遊ぶボット。正解(chain)は読まない。
// 読むのは、画面に出ている切れ端の中身(描かれた目印と向き/鳴る音)と、島に見えている目印・砂山の位置だけ。
// 位置から「となり」と向きを自分で求め、候補がちょうど1つの時だけタップする。
//   node tools/bot.mjs <html> <段階> <盤面番号,...>   … 1段階だけ
//   node tools/bot.mjs <html> all                     … 各段階5枚を通して遊び、data/bot.json に記録する
import { execFile } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { open } from './play.mjs';
const [, , html, stage = '0', boards = '0'] = process.argv; const out = [];
if (stage === 'all') { // 2段階ずつ同時に動かす
  const one = (s) => new Promise((ok, ng) => execFile(process.execPath, [fileURLToPath(import.meta.url), html, String(s), [10, 57, 101, 149, 188].map((b) => b + s).join(',')], (e, t) => e ? ng(e) : ok(JSON.parse(t))));
  const r = [...await Promise.all([0, 1].map(one)), ...await Promise.all([2, 3].map(one))], all = r.flatMap((x) => x.out), errors = r.flatMap((x) => x.errors);
  writeFileSync(new URL('../data/bot.json', import.meta.url), JSON.stringify(all, null, 1)); console.log(all.map((o) => `${o.stage}-${o.board} ${o.ok ? '完走' : '止まった'} 候補${o.candidates} 空振り${o.wrong}`).join('\n')); console.log('例外', errors.length, errors.slice(0, 3)); process.exit(all.every((o) => o.ok) && !errors.length ? 0 : 1);
}
const g = await open(html, { hash: `#test&s=${stage}&b=${boards.split(',')[0]}` });
for (const [n, b] of boards.split(',').entries()) {
  if (n) await g.p.evaluate(([s, b]) => { const G = __q06.G; G.force = +b; G.jobs = []; G.busy = false; G.stats = { digs: 0, wrong: 0, free: 0 }; G.jewels.reset(); G.start(+s); }, [stage, b]);
  await g.p.evaluate(() => { __q06.G.stats = { digs: 0, wrong: 0, free: 0 }; }); await g.until('bottle'); await g.tap(640, 560); const guesses = []; let ok = false;
  for (let turn = 0; turn < 9; turn++) {
    for (let i = 0; i < 90; i++) { await g.step(20); const s = await g.p.evaluate(() => { const G = __q06.G, L = G.hud.loose; return G.phase !== 'play' && G.phase !== 'busy' ? 'end' : L && !L.busy && !G.busy && G.phase === 'play' ? 'ready' : ''; }); if (s) { ok = s === 'end'; break; } }
    if (ok) break;
    const see = await g.p.evaluate(() => { const G = __q06.G, L = G.hud.loose, c = L.clue; return { clue: c.kind === 's' ? { heard: L.dots.map((d) => d.type) } : { seen: c.seen.map((o) => ({ type: o.type, a: Math.atan2(o.dr, o.dc) })) }, marks: G.landmarks.map((m) => ({ type: m.type, x: m.group.position.x, z: m.group.position.z })), spots: G.spots.filter((s) => !s.dug).map((s) => ({ ...G.screen(s.x, s.y, s.z), wx: s.x, wz: s.z })) }; });
    const cand = see.spots.filter((s) => { const near = see.marks.filter((m) => Math.abs(m.x - s.wx) < 2.2 && Math.abs(m.z - s.wz) < 2.1).map((m) => ({ type: m.type, a: Math.atan2((m.z - s.wz) / 1.42, (m.x - s.wx) / 1.5) }));
      if (see.clue.heard) return see.clue.heard.every((t) => near.some((m) => m.type === t));
      const fit = (k, used) => k === see.clue.seen.length || near.some((m, i) => { const w = see.clue.seen[k]; if (used.includes(i) || m.type !== w.type) return false; let d = Math.abs(m.a - w.a); d = Math.min(d, 2 * Math.PI - d); return d < 1.12 && fit(k + 1, [...used, i]); }); return fit(0, []); });
    guesses.push(cand.length); if (cand.length !== 1) break; await g.tap(cand[0].x, cand[0].y); await g.step(30);
  }
  const st = await g.st(); out.push({ stage: +stage, board: +b, ok, candidates: guesses.join(''), digs: st.stats.digs, wrong: st.stats.wrong });
}
console.log(JSON.stringify({ out, errors: g.errors })); await g.b.close();
