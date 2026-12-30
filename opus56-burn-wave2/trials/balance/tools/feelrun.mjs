// 遊び心地を悪くした版を、バランスの測り方（core/balance.mjs の measure と同じ中身）で測って書き足す。
//  node tools/feelrun.mjs --v base,null,lag --seeds 31-34 [--who idle,one,childA,childB,childC] [--par 4] [--limit 分]
// 済んだ回は飛ばすので、途中で止めても同じ命令で続きから進む。
// measure は1回ごとにページを開き直すが、ここでは同じ版をまとめて、1枚のページを読み直しながら続けて測る（順番待ちの回数を減らすため。結果が measure と同じことは --check で確かめられる）
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, argv, openGame, closeBrowser, pool } from '../core/run.mjs';
import { loadBalance, seedList } from '../core/balance.mjs';
import FEEL from '../games/m09/feel.mjs';
const a = argv(), OUT = join(ROOT, a.out || 'results/feel-m09.jsonl'), t0 = Date.now(), key = (v, who, seed) => [v, who, seed].join('/'), old = new Map(existsSync(OUT) ? readFileSync(OUT, 'utf8').trim().split('\n').filter(Boolean).map(l => { const r = JSON.parse(l); return [key(r.v, r.who, r.seed), r]; }) : []);
const { game, B } = await loadBalance('m09'), secs = 180, late = () => Date.now() - t0 > (+a.limit || 9) * 60e3, groups = []; let n = 0, all = 0;
for (const s of String(a.seeds || '31-34').split('/')) for (const v of String(a.v || 'base').split(',')) { const F = FEEL.find(f => f.id === v); if (!F && v !== 'base') throw new Error('知らない版: ' + v); const jobs = seedList(s).flatMap(seed => String(a.who || 'idle,one,childA,childB,childC').split(',').map(who => ({ v, who, seed }))).filter(j => a.check || !old.has(key(v, j.who, j.seed))); all += jobs.length; for (let i = 0; i < jobs.length; i += +(a.batch || 5)) groups.push({ F, jobs: jobs.slice(i, i + +(a.batch || 5)) }); }
console.log('残り', all);
await pool(groups, +(a.par || 4), async g => { if (late()) return; const o = await openGame(game, { cfg: { seed: g.jobs[0].seed }, mutate: g.F && g.F.mutate, inject: [join(ROOT, 'core/ops.js'), join(ROOT, 'core/hands.js'), join(game.dir, 'play.js')] }); try {
  for (const [i, j] of g.jobs.entries()) { if (i) await o.page.goto('http://game.test/' + game.entry, { waitUntil: 'load' });
    const r = await o.page.evaluate(q => { window.__K.cfg.seed = q.seed; return window.__HANDS.session(q); }, { who: j.who, seed: j.seed, secs, goal: B.goal, busy: B.busy }); delete r.series; const row = Object.assign({ v: j.v }, r, { secs }, o.crash.length ? { crash: [...o.crash] } : {}); n++;
    if (a.check) { const q = old.get(key(j.v, j.who, j.seed)); console.log(key(j.v, j.who, j.seed), q ? JSON.stringify(q) === JSON.stringify(row) ? '前の記録と完全に同じ' : '前の記録と違う' : '前の記録が無い'); } else { appendFileSync(OUT, JSON.stringify(row) + '\n'); } }
  console.log(new Date().toISOString().slice(11, 19), n + '/' + all, g.jobs[0].v, Math.round((Date.now() - t0) / 1000) + '秒'); } catch (e) { console.log('失敗', g.jobs[0].v, String(e).slice(0, 200)); } finally { await o.close(); } });
console.log(late() ? '時間切れ。続きは同じ命令で' : '済み', n); await closeBrowser(); process.exit(0);
