// はじめの画面（題名を消した状態）と運んでいる途中
export default async (g) => { await g.ev(() => document.querySelector('#title').remove()); await g.step(120); await g.shot('start'); await g.ev(() => drag(0, 1.2, 0.4, 1.4, false)); await g.shot('carry'); };
