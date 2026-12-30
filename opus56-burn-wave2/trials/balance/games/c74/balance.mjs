// c74 の、振ってよい数値と、判定の線（線は lines.json。測る前に決めた）。
import { readFileSync } from 'node:fs';
const three = (L, k) => L.map(v => +(v * k).toFixed(3)).join(','), HOLD = [1.2, 1.08, .96], TRACK = [1.88, 1.56, 1.37]; // 1・2・3段階目の値を、いっしょに同じ倍率で振る
export default {
  goal: 'wins', busy: null, progress: ['plays', 'wins', 'caughts', 'dodged', 'starsGot', 'broke'],
  params: [
    { id: 'hold', label: '影が止まってから箸が閉じるまでの秒数（逃げる制限時間）', kind: '制限時間', base: '1.2,1.08,.96', find: 'HOLD=[{v}]', values: [.5, .75, 1.5, 2].map(k => three(HOLD, k)), times: [.5, .75, 1.5, 2] },
    { id: 'track', label: '影が追いかけてくる秒数（短いほど攻撃が続けて来る）', kind: '出現頻度', base: '1.88,1.56,1.37', find: 'TRACK=[{v}]', values: [.5, 2].map(k => three(TRACK, k)), times: [.5, 2] },
    { id: 'crumbs', label: '空振り1回で飛び散る粒の数', kind: '得点の伸び', base: 6, find: 'CRUMBS={v},', values: [3, 12] },
    { id: 'cost', label: '星1つになる粒の数', kind: '得点の伸び', base: 12, find: 'COST={v};', values: [6, 24] },
    { id: 'grab', label: '箸に当たる広さ', kind: '当たりの広さ', base: .98, find: 'GRAB={v},', values: [.49, 1.96] },
    { id: 'attacks', label: '箸1膳が攻撃する回数（勝つまでの長さ）', kind: 'クリア条件', base: 3, find: 'ATTACKS={v},', values: [2, 6] },
  ],
  lines: JSON.parse(readFileSync(new URL('./lines.json', import.meta.url))).lines,
};
