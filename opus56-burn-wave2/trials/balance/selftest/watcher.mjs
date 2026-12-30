// 見張り役（core/ops.js の watcher）だけを、ブラウザなしで確かめる。10秒のあいだ、持ち物の中に NaN を入れたままにして、見つけるかを見る。
//   node selftest/watcher.mjs   → 見つければ終了コード 0、見つけなければ 1
import { readFileSync } from 'node:fs';
const root = { S: { B: [{ x: 1 }] } }, st = { t: 0, n: 0 }; globalThis.window = globalThis;
const K = globalThis.__K = { T: { frames: 0 }, hand: {}, frame: async () => { K.T.frames++; }, rest: async () => { }, mulberry: () => () => .5, badNumbers: (o, n) => Number.isFinite(root.S.B[0].x) ? [] : ['.S.B[].x = NaN'] };
globalThis.__ADAPTER = { state: () => Object.assign({}, st), roots: () => root, rules: [], counters: [] };
(0, eval)(readFileSync(new URL('../core/ops.js', import.meta.url), 'utf8')); const O = globalThis.__OPS;
const trial = async f => { K.T.frames = 0; root.S.B[0].x = 1; st.n = 0; f(); const w = O.watcher(); await O.play([{ wait: 10 }], { watch: w }); return w.found.map(q => q.id); };
const deep = await trial(() => { root.S.B[0].x = NaN; }), shallow = await trial(() => { st.n = NaN; });
console.log('持ち物の中（玉の位置）の NaN を10秒:', deep.length ? deep : '見つけない'); console.log('状態の一覧に出る数の NaN を10秒:', shallow.length ? shallow : '見つけない'); process.exit(deep.length ? 0 : 1);
