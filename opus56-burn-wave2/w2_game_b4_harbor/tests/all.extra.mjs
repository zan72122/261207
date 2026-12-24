// what all.mjs asks of every idea
export default J => [
  ['idea2', 'ideas.mjs flowers', t => { const q = J(t, 'flowers'); return q.touched === 'ground' && q.afterAWalk > 20 && !q.off && !q.pix && q.muchWalking <= q.max && q.festival <= q.max && q.festival > 400 && !q.left && !q.visible && q.nextRound > 5; }, t => J(t, 'flowers').festival + ' flowers'],
];
