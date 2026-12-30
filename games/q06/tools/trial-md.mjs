// TRIAL.md の {{表:見出し}} を data/trial-tables.md の実測の表で埋める。数字を手で写さないための道具。
//   node tools/trial-md.mjs   (tools/TRIAL.template.md → TRIAL.md)
import { readFileSync, writeFileSync } from 'node:fs';
const R = (p) => readFileSync(new URL(p, import.meta.url), 'utf8'), t = R('../data/trial-tables.md'), J = JSON.parse(R('../data/trial.json'));
const sec = Object.fromEntries(t.split(/^### /m).slice(1).map((s) => { const k = s.indexOf('\n'); return [s.slice(0, k).trim(), s.slice(k).trim()]; }));
const sum = (m, k) => J.stages.reduce((a, s) => a + s.raw[m][k], 0), pc = (x, d = 1) => (x * 100).toFixed(d) + '%';
const V = { 計測: t.split('\n')[0], ...Object.fromEntries(['reverse', 'random', 'nocheck'].map((m) => [m, `${sum(m, 'solvable')}/800`])), ...Object.fromEntries(['reverse', 'random', 'nocheck'].map((m) => [m + '%', pc(sum(m, 'solvable') / 800)])) };
J.stages.forEach((s, i) => { const a = s.cost.random, b = s.cost.reverse; V['倍率' + (i + 1)] = (a.ms / b.ms).toFixed(1); V['乱ms' + (i + 1)] = (a.ms / a.accepted).toFixed(2); V['逆ms' + (i + 1)] = (b.ms / b.accepted).toFixed(3); V['乱試行' + (i + 1)] = Math.round(a.cost.boards / a.accepted); V['逆試行' + (i + 1)] = (b.cost.boards / b.accepted).toFixed(1); V['乱可' + (i + 1)] = s.raw.random.solvable; V['厳乱' + (i + 1)] = pc(s.raw.random.strict / 200, 0); V['厳乱採' + (i + 1)] = pc(s.raw.random.strict / 200); });
const miss = []; const md = R('./TRIAL.template.md').replace(/\{\{表:(.+?)\}\}/g, (_, k) => { const h = Object.keys(sec).find((s) => s.startsWith(k)); if (!h) miss.push(k); return sec[h] || ''; }).replace(/\{\{(.+?)\}\}/g, (_, k) => { if (!(k in V)) miss.push(k); return V[k]; });
if (miss.length) { console.error('埋まらない:', miss); process.exit(1); } writeFileSync(new URL('../TRIAL.md', import.meta.url), md); console.log('TRIAL.md', md.length, '字');
