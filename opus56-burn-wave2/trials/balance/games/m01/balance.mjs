// m01 の、振ってよい数値と、判定の線。
export default {
  goal: 'parties', busy: 'inShow', progress: ['snow', 'decor'], // 目的 … 動物が全員そろって踊る。途中の進み … 集めた雪（半径の合計）、付けた飾り
  params: [
    { id: 'growBody', label: '体の雪玉が、1m 転がすごとに育つ量', base: .0305, find: 'G.phase ? 0.0245 : {v})', values: [.015, .022, .045, .06] },
    { id: 'growHead', label: '頭の雪玉が、1m 転がすごとに育つ量', base: .0245, find: 'const g = ds * (G.phase ? {v} :', values: [.012, .018, .036, .05] },
    { id: 'minBody', label: '体にできる最小の半径', base: .8, find: 'var MINB = {v};', values: [.5, .65, 1, 1.2] },
    { id: 'maxBody', label: '体の最大の半径', base: 1.62, find: 'var MAXB = {v};', values: [1.3, 1.45, 1.8] },
    { id: 'dwell', label: '輪の中に止まって、体になるまでの秒数', base: .55, find: 'if (G.dwell > {v}) seat();', values: [.2, 1, 2] },
    { id: 'pickR', label: '飾りを指で拾える半径（画面の幅に対する割合）', base: .085, find: 'let b = null, bd = W * {v};', values: [.04, .06, .12] },
    { id: 'joinLast', label: '動物が来る間隔の、最後の秒数', base: 1.25, find: 'joinT = mix(2.1, {v}, sat(G.joined / 9));', values: [.6, 2.1, 3] },
    { id: 'seedWait', label: '踊りのあと、新しい雪玉が来るまでの秒数', base: 7, find: 'if (G.t > {v} && !seed)', values: [3, 12, 20] },
    { id: 'hintWait', label: '手袋のお手本が出るまでの、触っていない秒数（はじめ）', base: 1.6, find: 'G.amount > 0.06 ? 5 : {v})', values: [0, 4, 10] },
  ],
  lines: [],
};
