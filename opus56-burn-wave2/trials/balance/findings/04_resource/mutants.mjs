// わざと壊した版で、core/resource.mjs が鳴るかを確かめる（原本は書き換えず、読み込みのときだけ差し替える）
// node findings/04_resource/mutants.mjs --only r01,r02 [--minutes 9]   結果は mutants.jsonl に1件ずつ書き足す
import { appendFileSync, readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { loadGame, closeBrowser, argv } from '../../core/run.mjs';
import { resource } from '../../core/resource.mjs';
const HERE = dirname(fileURLToPath(import.meta.url)), swap = (...pairs) => (t, f) => { if (f !== 'index.html') return t; for (const [a, b] of pairs) { const n = t.split(a).length - 1; if (n !== 1) throw new Error(`差し替える場所が ${n} 個: ${a}`); t = t.replace(a, () => b); } return t; };
// want … 名ざししてほしい異常の書き出し
export const MUTANTS = [
  { id: 'r01', name: '画面を変えたとき、画像（texture）を捨てない', parts: ['size', 'slow'], want: '捨て忘れ: 画像', mutate: swap(['for (const t of F.tex || []) gl.deleteTexture(t);', '']) },
  { id: 'r02', name: '画面を変えたとき、描く先の下地（renderbuffer）を捨てない', parts: ['size', 'slow'], want: '捨て忘れ: 描く先の下地', mutate: swap(['for (const r of F.rbs || []) gl.deleteRenderbuffer(r);', '']) },
  { id: 'r03', name: '指でなぞった跡を、消えたあとも配列から取り除かない（splice を消す）', parts: ['long'], player: 'trace', want: '増え続ける入れ物: TRAILS', mutate: swap(['{ if (T.done) TRAILS.splice(i, 1); continue; }', '{ continue; }']) },
  { id: 'r04', name: '出来事の控え evLog を、60件で切り詰めない', parts: ['long'], player: 'trace', want: '増え続ける入れ物: S.evLog', mutate: swap(['.concat(S.ev).slice(-60)', '.concat(S.ev)']) },
  { id: 'r05', name: '山場のたびに setInterval を積む', parts: ['long'], player: 'ace', want: '積もり続ける: くり返しタイマー', mutate: swap(['S.climaxes++; b.hero = true;', 'S.climaxes++; setInterval(() => { S.joy = S.joy; }, 500); b.hero = true;']) },
  { id: 'r06', name: '画面に触るたびに、イベントを登録し直す', parts: ['long'], player: 'trace', want: '積もり続ける: イベントの登録', mutate: swap(['function down(id, x, y) {', "function down(id, x, y) { window.addEventListener('blur', () => { S.gust = 0; });"]) },
  { id: 'r07', name: 'ほかのアプリからもどるたびに、くり返しの描画をもう1本始める', parts: ['hide'], want: '積もり続ける: 次のコマの予約', mutate: swap(['for (const k of [...PTR.keys()]) up(k); last = 0; });', 'for (const k of [...PTR.keys()]) up(k); last = 0; if (!document.hidden) requestAnimationFrame(loop); });']) },
  { id: 'r08', name: '関数の中に隠れた配列が増え続ける（外から名前で見えない）', parts: ['long'], player: 'ace', want: '増え続ける入れ物: 隠れた入れ物', mutate: swap(['const fire = (type, o) => { S.ev.push(', 'const fire = (() => { const log = []; return (type, o) => { log.push({ type, at: S.t }); fire0(type, o); }; })(), fire0 = (type, o) => { S.ev.push(']) },
  { id: 'r09', name: '遊んだ量に比例して、1コマの計算が少しずつ重くなる（配列は増えない）', parts: ['long'], player: 'ace', want: '長く遊ぶと重くなる', mutate: swap(['function windStep(dt) {', 'function windStep(dt) { let zz = 0; for (let i = 0; i < S.born * 60; i++) zz += Math.sqrt(i); S.zz = zz > 0 ? 1 : 0;']) },
  { id: 'r14', name: '遊んだ量に比例して、1コマの計算が重くなる（r09 の10倍）', parts: ['long'], player: 'ace', want: '長く遊ぶと重くなる', mutate: swap(['function windStep(dt) {', 'function windStep(dt) { let zz = 0; for (let i = 0; i < S.born * 600; i++) zz += Math.sqrt(i); S.zz = zz > 0 ? 1 : 0;']) },
  { id: 'r10', name: '庭に並べるビンを16本で止めない（17本目で場所の表がなくなる）', parts: ['long'], player: 'ace', minutes: 26, want: '例外', mutate: swap(['for (let i = 0; i < Math.min(16, S.jars); i++) { if (flying && i === S.jars % 16) continue; const sl', 'for (let i = 0; i < S.jars; i++) { if (flying && i === S.jars % 16) continue; const sl']) },
  { id: 'r11', name: '2周目のランタンを数えない（53個灯ったあとに約束が破れる）', parts: ['long'], player: 'ace', minutes: 16, want: '大きく育った玉1つにつき', mutate: swap(['S.lampOn[p.lamp]++;', 'S.lampOn[p.lamp] = 1;']) },
  { id: 'r12', name: '合体のたびに、点の置き場（buffer）を作り捨てる', parts: ['long'], player: 'ace', want: '捨て忘れ: 点の置き場', mutate: swap(['S.merges++; S.combo++;', 'if (S.merges % 10 === 0) gl.createBuffer(); S.merges++; S.combo++;']) },
  { id: 'r13', name: '時刻を、とても大きな値から始める（20時間つけっぱなしにした後と同じ）', parts: ['long'], player: 'ace', want: '時刻の値が大きくなり', mutate: swap(['  t: 0, W: 3.9,', '  t: 72000, W: 3.9,']) },
];
if (process.argv[1] && process.argv[1].endsWith('mutants.mjs')) {
  const a = argv(), only = a.only ? String(a.only).split(',') : MUTANTS.map(m => m.id), game = await loadGame('m09'), S = await import(pathToFileURL(join(game.dir, 'smoke.mjs'))), log = join(HERE, a.out || 'mutants.jsonl'), done = existsSync(log) && !a.again ? readFileSync(log, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l).id) : [];
  for (const m of MUTANTS) {
    if (!only.includes(m.id) || done.includes(m.id)) continue; const t0 = Date.now(), min = +a.minutes || m.minutes || 9, R = await resource(game, S, { parts: m.parts, players: m.player && [m.player], minutes: min, par: 2, open: { mutate: m.mutate } }), bad = R.flatMap(r => r.bad.map(b => ({ where: r.name, id: b.id, src: b.src, detail: String(b.detail).slice(0, 400) })));
    const rec = { id: m.id, name: m.name, parts: m.parts.join('+') + (m.player ? ':' + m.player : ''), minutes: m.parts.includes('long') ? min : 0, want: m.want, hit: bad.some(b => b.id.startsWith(m.want)), byWatchOnly: bad.some(b => b.src === 'watch'), bad, state: R.map(r => r.info && r.info.終わりの状態).filter(Boolean)[0], cost: R.map(r => r.info && r.info.一コマの計算ms).filter(Boolean)[0], took: Math.round((Date.now() - t0) / 1000) };
    appendFileSync(log, JSON.stringify(rec) + '\n'); console.log(`${rec.hit ? '○ 見つけた' : '× 見のがし'} ${m.id} ${m.name}（${rec.took}秒）`); for (const b of bad) console.log(`     [${b.src}] ${b.id} … ${b.detail.slice(0, 260)}`);
  } await closeBrowser(); process.exit(0);
}
