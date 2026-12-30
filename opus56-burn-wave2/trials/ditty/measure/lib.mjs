// 測定の共通部品
import { readFileSync, writeFileSync, mkdirSync } from 'fs'; import { fileURLToPath } from 'url'; import vm from 'vm';
export const ROOT = fileURLToPath(new URL('..', import.meta.url));
export function loadMusic(...names) { for (const n of names.length ? names : ['compose', 'tone']) vm.runInThisContext(readFileSync(ROOT + `game/js/${n}.js`, 'utf8'), { filename: n + '.js' }); return globalThis; }
export const save = (name, o) => { mkdirSync(ROOT + 'results', { recursive: true }); writeFileSync(ROOT + 'results/' + name, JSON.stringify(o, null, 1) + '\n'); };
export const sorted = a => a.slice().sort((x, y) => x - y);
export const med = a => { const s = sorted(a), n = s.length; return n % 2 ? s[n >> 1] : (s[n / 2 - 1] + s[n / 2]) / 2; };
export const q = (a, p) => { const s = sorted(a); return s[Math.min(s.length - 1, s.length * p | 0)]; };
export const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
