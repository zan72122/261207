// 付随: 「あとから選別」の難しい段は枚数が少なすぎて比が荒れるので、枚数を増やして土台を固める。 node base_big.mjs V1 a 12000 → base_big.json に追記
import { readFileSync, writeFileSync, existsSync } from 'node:fs'; import * as Q from './game.mjs';
const [id, m, n] = [process.argv[2], process.argv[3], +process.argv[4]], g = Q[id.toLowerCase()], r = Q.rng(558007 + 50000), F = new URL('./base_big.json', import.meta.url), seen = new Set(), ge = [0, 0, 0, 0, 0, 0], geAll = [0, 0, 0, 0, 0, 0], L = [0, 0, 0];
for (let i = 0; i < n; i++) { const b = (m === 'a' ? g.genA : g.genB)(r, 'SML'[i % 3]).board, q = g.chk(b); if (!q.ok || q.dead || q.len > 8) continue; const k = g.key(b); if (seen.has(k)) continue; seen.add(k); for (let t = 1; t <= 6; t++) if (q.len >= t) { geAll[t - 1]++; if (q.fork) ge[t - 1]++; } if (q.fork && q.len >= 3) L[i % 3]++; }
const all = existsSync(F) ? JSON.parse(readFileSync(F)) : {}; all[id + '_' + m] = { n, seed: 558007 + 50000, states: Q.W.states, ship: seen.size, safeGe: geAll, forkGe: ge, forkGe3SML: L, statesPerForkGe: ge.map(k => k ? Math.round(Q.W.states / k) : null) };
writeFileSync(F, JSON.stringify(all, null, 1)); console.log(id, m, JSON.stringify(all[id + '_' + m]));
