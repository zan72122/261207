// what all.mjs asks of every idea
export default J => [
  ['idea2', 'ideas.mjs flowers', t => { const q = J(t, 'flowers'); return q.touched === 'ground' && q.afterAWalk > 20 && !q.off && !q.pix && q.muchWalking <= q.max && q.festival <= q.max && q.festival > 400 && !q.left && !q.visible && q.nextRound > 5; }, t => J(t, 'flowers').festival + ' flowers'],
  ['idea3', 'ideas.mjs dress', t => { const q = J(t, 'dress'); return q.n.length === 6 && q.n.every((v, i) => v > (i ? q.n[i - 1] : 0)) && q.spins >= 5 && q.most <= 3 && q.full > .98 && q.floating && q.left === 24 && q.pink < .01 && q.gone && !q.pix; }, t => 'dress ' + J(t, 'dress').n.at(-1)],
  ['idea4', 'ideas.mjs worlds', t => { const q = J(t, 'worlds'); return q.touched >= 6 && q.ran === q.touched && q.shut === q.touched && new Set(q.types).size === 5 && Math.max(...q.times) < 16 && !q.stillOpen && !q.busy && !q.sh && q.beams > 6 && !q.pix; }, t => J(t, 'worlds').ran + ' doors'],
  ['idea5', 'ideas.mjs whale', t => { const q = J(t, 'whale'); return q.taps.every(v => v === 'water') && q.started && q.in > 40 && q.shipsLit && q.slow === 1 && q.slow2 === 1 && q.oneFades && q.twoWait < 7 && q.leaps === 1 && !q.left.some(v => v) && !q.pix; }, t => 'whale seen ' + J(t, 'whale').in + ' frames'],
];
