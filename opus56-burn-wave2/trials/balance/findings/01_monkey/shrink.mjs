// 記録（runs.jsonl）の中の1回を、短い再現手順にする。
//   node findings/01_monkey/shrink.mjs --kind crowd --seed 1 --id 新5 --name hero-vanish
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, loadGame, closeBrowser, argv } from '../../core/run.mjs';
import { make, shrink } from './gen.mjs';
const a = argv(), game = await loadGame('m09'), sec = +a.sec || 110, m = make(a.kind, +a.seed, sec), ids = { 新1: '新1 指が残っているあいだ、つかんだ玉は離れない', 新3: '新3 溶けこみの相手が、本当にいる', 新4: '新4 溶けこみは5秒以内に終わる', 新5: '新5 山場の玉は、ほどけるまで描かれている', 新8: '新8 つかんだ玉は、指の下にある', 新9: '新9 玉の大きさは、決まった大きさの2倍をこえない', 新10: '新10 触った花は、もとの大きさへもどる', 新11: '新11 どの玉も、見える範囲から遠くへ飛び出さない', 外: '玉が画面の外に取り残されない', 一瞬1: '一瞬1 溶けこみ途中の玉が、ぱっと消えない', 一瞬3: '一瞬3 ストローを触ったら、2秒以内に玉が出る' };
const r = await shrink(game, ids[a.id] || a.id, { ops: m.ops, sec, seed: +a.seed }, { log: s => console.log(s) }); const out = Object.assign({ id: r.id, found_by: `自動（gen.mjs の ${a.kind}、種 ${a.seed}）`, original_ops: m.ops.length }, r);
writeFileSync(join(ROOT, 'findings/01_monkey', `repro-${a.name}.json`), JSON.stringify(out, null, 1)); console.log(r.lost ? '最初の1回で再現しない' : `${m.ops.length}手 → ${r.ops.length}手（${r.tries}回）`, JSON.stringify(r.ops), r.detail); await closeBrowser(); process.exit(0);
