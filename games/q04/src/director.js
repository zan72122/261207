// 出来事の束から「いま起きてよいもの」を選ぶ係。純粋な計算だけ（乱数の種も状態に入れる）。
import { STORYLETS, BY_ID, STAGE_AT, TOTAL, HAND } from './storylets.js';

export function newState(seed = 1, seen = {}) {
  return { v: 1, seed: seed >>> 0, rnd: seed >>> 0, cured: 0, tags: ['bed:mint'], done: [], hand: [], event: null, eventAt: 0,
    eventAge: 0, now: null, finale: null, ended: false, seen: { ...seen }, log: [] };
}
// 保存データの確かめ：版ちがい・欠け・知らない出来事が混じっていたら使わない
export const valid = st => !!st && st.v === 1 && ['tags', 'done', 'hand', 'log'].every(k => Array.isArray(st[k])) && Number.isFinite(st.rnd) && Number.isFinite(st.cured)
  && [...st.done, ...st.hand, ...st.log.map(e => e && e.id), st.event, st.finale].every(x => x === null || !!BY_ID[x]) && st.log.every(e => e && BY_ID[e.id] && Array.isArray(e.gain)) && !!st.seen;
export function rand(st) { // mulberry32：状態に種を持つので、保存と再開で続きが変わらない
  let t = (st.rnd = (st.rnd + 0x6D2B79F5) >>> 0);
  t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export const stageOf = st => st.cured >= STAGE_AT[3] ? 4 : st.cured >= STAGE_AT[2] ? 3 : st.cured >= STAGE_AT[1] ? 2 : 1;
export const has = (st, tag) => st.tags.includes(tag);

// 前提条件の判定。win は「顔を出し始めてよい段階」にだけ使う
export function isOpen(st, s, rules = {}) {
  if (st.done.includes(s.id)) return false;
  if (s.kind === 'finale') { if (stageOf(st) < 4) return false; }
  else { const g = stageOf(st); if (g < s.win[0] || (g > s.win[1] && !rules.late)) return false; }
  if (s.min && st.cured < s.min) return false;
  if (s.max && st.cured > s.max && !rules.noMax) return false;
  if (s.all && !s.all.every(t => has(st, t))) return false;
  if (s.any && !s.any.some(t => has(st, t))) return false;
  if (rules.extra && !rules.extra(st, s)) return false;
  return true;
}
export function openList(st, kind, rules = {}) {
  const free = s => s.kind === kind && !st.hand.includes(s.id) && st.event !== s.id;
  const deck = rules.deck || STORYLETS;
  const list = deck.filter(s => free(s) && isOpen(st, s, rules));
  if (list.length || kind !== 'patient' || rules.noValve) return list;
  // 安全弁：候補が尽きたら、段階の窓の「おわり」だけを無視する（朝に来そびれた子が、おそくに来る）
  return deck.filter(s => free(s) && isOpen(st, s, { ...rules, late: true }));
}
export function weight(st, s) {
  let w = 1;
  if (s.soon) w *= 40;
  else if (s.all || s.any) w *= 2.6;                                   // 自分のしたことが呼んだ子は早めに来る
  else if (s.win && stageOf(st) > s.win[0]) w *= 0.4;             // 前の時間からの持ち越しは控えめ
  if (s.net) w *= s.kind === 'finale' ? 0.5 : 0.7;                // 受け皿は控えめ
  w *= Math.pow(0.42, Math.min(3, st.seen[s.id] || 0));           // 前に遊んだ回で見た出来事は控えめ
  return w;
}
function draw(st, list) {
  const ws = list.map(s => weight(st, s)); let r = rand(st) * ws.reduce((a, b) => a + b, 0);
  for (let i = 0; i < list.length; i++) { r -= ws[i]; if (r <= 0) return list[i]; }
  return list[list.length - 1];
}
// 空の出来事が去るとき：さわられないまま2人すぎた・時間帯が終わった・呼ばれる子がもう間に合わない
export const leaves = (st, rules = {}) => { const s = BY_ID[st.event]; return st.cured - st.eventAge >= 2 || stageOf(st) > s.win[1] || (!!s.max && st.cured > s.max && !rules.noMax); };
// 待合いを満たす。最後は残っている子だけで 9 人にそろうよう、補充を止める
export function fill(st, rules = {}) {
  const came = [];
  while (st.hand.length < HAND && st.cured + st.hand.length < TOTAL) {
    const list = openList(st, 'patient', rules); if (!list.length) break;
    const s = draw(st, list); st.hand.push(s.id); came.push(s.id);
  }
  // 空の出来事は一つずつ。さわられないまま2人すぎたら、ほかの出来事にゆずる
  let left = null;
  if (st.event && leaves(st, rules)) { left = st.event; st.event = null; st.eventAt = st.cured; }
  if (!st.event && stageOf(st) < 4 && st.hand.length) {
    const list = openList(st, 'event', rules).filter(s => s.id !== left);
    if (list.length) { const s = draw(st, list); st.event = s.id; st.eventAge = st.cured; came.push(s.id); }
  }
  if (stageOf(st) === 4 && !st.hand.length && !st.finale) {
    const list = openList(st, 'finale', rules);
    if (list.length) { st.finale = draw(st, list).id; st.event = null; came.push(st.finale); }
  }
  return { came, left };
}
// その出来事の前提のうち、自分のしたことが満たした札と、それを残した出来事（つながりの光と記録に使う）
export function causes(log, tags, id) {
  const s = BY_ID[id]; return [...(s.all || []), ...(s.any || [])].filter(t => tags.includes(t))
    .map(tag => ({ tag, by: (log.find(e => e.gain.includes(tag)) || {}).id })).filter(c => c.by);
}
export const options = st => st.finale ? [st.finale] : [...st.hand, ...(st.event ? [st.event] : [])];
export const isStuck = st => !st.ended && options(st).length === 0;

export function complete(st, id, pick = 0, t = 0) {
  const s = BY_ID[id];
  const waiting = options(st).filter(x => x !== id);
  const before = new Set(openList(st, 'patient').concat(openList(st, 'event')).map(x => x.id));
  const stage0 = stageOf(st);
  st.hand = st.hand.filter(x => x !== id); if (st.event === id) { st.event = null; st.eventAt = st.cured; }
  st.done.push(id);
  const gain = [...s.eff]; if (s.pick) gain.push(s.pick[pick] || s.pick[0]);
  for (const g of gain) if (!has(st, g)) st.tags.push(g);
  if (s.kind === 'patient') st.cured++;
  if (s.kind === 'finale') st.ended = true;
  const opened = openList(st, 'patient').concat(openList(st, 'event')).map(x => x.id).filter(x => !before.has(x));
  const res = { n: st.log.length + 1, id, stage: stage0, waiting, gain, opened, cured: st.cured, stageUp: stageOf(st) > stage0, t: Math.round(t) };
  st.log.push(res);
  return res;
}
