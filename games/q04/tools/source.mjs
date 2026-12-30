// 「毎回ちがう」はどこから来るのか：くじ（抽選）だけ・子どもの選び方だけ・両方、を切り分ける。あわせて、条件を持たない並べ方（直線・ただのくじ引き）と比べる
import fs from 'node:fs'; import * as D from '../src/director.js'; import { STORYLETS, BY_ID } from '../src/storylets.js';
const rng = s => () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), s | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const jac = (a, b) => { const B = new Set(b), i = a.filter(x => B.has(x)).length; return i / (new Set([...a, ...b]).size); };
export const tau = (a, b) => { const c = a.filter(x => b.includes(x)); let k = 0, n = 0; for (let i = 0; i < c.length; i++) for (let j = i + 1; j < c.length; j++) { n++; k += Math.sign(b.indexOf(c[j]) - b.indexOf(c[i])); } return n ? k / n : null; };
function play(seed, choose) { const st = D.newState(seed); for (;;) { D.fill(st); const o = D.options(st); if (!o.length) return null; const id = choose(o, st); D.complete(st, id, choose([0, 1], st, true)); if (st.ended) return st.log.map(e => e.id); } }
const byRand = s => { const r = rng(s); return o => o[Math.floor(r() * o.length)]; };           // その場その場で気まぐれに選ぶ子
const byTaste = s => { const r = rng(s), like = Object.fromEntries(STORYLETS.map(x => [x.id, r()])), p = r() < .5 ? 0 : 1; return (o, st, seedPick) => seedPick ? p : [...o].sort((a, b) => like[b] - like[a])[0]; }; // 好みが決まっていて、いつも同じ基準で選ぶ子
const N = 3000, out = {}; const mean = L => L.reduce((a, b) => a + b, 0) / L.length;
function pair(name, f) { const J = [], T = [], same = []; for (let i = 0; i < N; i++) { const [a, b] = f(i); J.push(jac(a, b)); const t = tau(a, b); if (t !== null) T.push(t); same.push(a.join() === b.join() ? 1 : 0); } out[name] = { J: +mean(J).toFixed(3), tau: +mean(T).toFixed(3), same: +mean(same).toFixed(4) }; }
pair('くじだけ変わる（好みが同じ子が、もう一度遊ぶ）', i => [play(i * 2 + 1, byTaste(i + 9e5)), play(i * 2 + 2, byTaste(i + 9e5))]);
pair('選び方だけ変わる（くじの種は同じ）', i => [play(i + 1, byRand(i * 2 + 7e5)), play(i + 1, byRand(i * 2 + 7e5 + 1))]);
pair('両方変わる（実際の遊び）', i => [play(i * 2 + 1, byRand(i * 2 + 5e5)), play(i * 2 + 2, byRand(i * 2 + 5e5 + 1))]);
// 対照：条件を見ずに、同じ枚数をただ混ぜて並べる
const shuffle = (L, r) => { L = [...L]; for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; };
const P = STORYLETS.filter(s => s.kind === 'patient').map(s => s.id), E = STORYLETS.filter(s => s.kind === 'event').map(s => s.id), F = STORYLETS.filter(s => s.kind === 'finale').map(s => s.id);
const lot = s => { const r = rng(s); return [...shuffle([...shuffle(P, r).slice(0, 9), ...shuffle(E, r).slice(0, 2 + (r() < .4 ? 1 : 0))], r), F[Math.floor(r() * 3)]]; };
pair('対照：ただのくじ引き（条件なし）', i => [lot(i * 2 + 1), lot(i * 2 + 2)]);
// 「わけもなく起きた」出来事の割合（前提の札がそろっていないのに登場した数）
const why = seq => { const tags = new Set(['bed:mint']); let bad = 0, need = 0; for (const id of seq) { const s = BY_ID[id]; if (s.all || s.any) { need++; if (!((s.all || []).every(t => tags.has(t)) && (!s.any || s.any.some(t => tags.has(t))))) bad++; } s.eff.forEach(t => tags.add(t)); if (s.pick) tags.add(s.pick[0]); } return [bad, need]; };
const cnt = f => { let b = 0, n = 0; for (let i = 1; i <= N; i++) { const [x, y] = f(i); b += x; n += y; } return +(b / n).toFixed(3); };
out.causeless = { 'Storylet の束': 0, 'ただのくじ引き': cnt(i => why(lot(i))) }; { let b = 0; for (let i = 1; i <= N; i++) { const st = D.newState(i), c = byRand(i + 3e5); for (;;) { D.fill(st); const o = D.options(st), id = c(o), s = BY_ID[id]; if (s.all && !s.all.every(t => D.has(st, t))) b++; if (s.any && !s.any.some(t => D.has(st, t))) b++; D.complete(st, id, c([0, 1])); if (st.ended) break; } } out.causeless['Storylet の束'] = b; }
if (process.argv[1].endsWith('source.mjs')) { fs.writeFileSync('logs/source.json', JSON.stringify(out, null, 1)); console.log(JSON.stringify(out, null, 1)); }
