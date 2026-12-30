// 指標の一覧と、差の測り方
import { readFileSync, existsSync } from 'node:fs';

// 主要指標（判定に使う）。low: 小さいほどよい（時間）
export const METRICS = {
  m09: [
    { k: 'climax', name: '山場の回数', kind: '段階' }, { k: 'born', name: '生まれた玉（ビンの粒）', kind: '溜まる物' }, { k: 'grown', name: '灯ったランタン', kind: '溜まる物' },
    { k: 'merges', name: '合体の回数', kind: '連鎖' }, { k: 'combo', name: '続けざまの合体の最長', kind: '連鎖' }, { k: 'firstClimax', name: '最初の山場まで（秒）', kind: '速さ', low: true },
  ],
  m01: [
    { k: 'steps', name: '済ませた段階の数', kind: '段階' }, { k: 'snowmen', name: '完成した雪だるま', kind: '段階' }, { k: 'animals', name: '踊りに来た動物の延べ数', kind: '溜まる物' }, { k: 'deco', name: '付けた飾りの延べ数', kind: '溜まる物' },
    { k: 'crowd', name: '一度に集まった動物の最大数', kind: '連鎖' }, { k: 'size', name: 'いちばん大きい雪だるまの背丈', kind: '仕上がり' }, { k: 'firstParty', name: '最初に全員そろうまで（秒）', kind: '速さ', low: true },
  ],
  c08: [{ k: 'pop', name: 'かぶが抜けるまで（秒）', kind: '段階', low: true }, { k: 'hits', name: '拍に合った回数', kind: '溜まる物' }, { k: 'best', name: '続けて拍に合った最長', kind: '連鎖' }],
};
export const BOT_NAMES = { idle: '放置型', mash: '連打型', curious: '好奇心型', shortest: '最短型', twin: 'ものまね型', late: '時刻ずらし型' };

export const load = f => existsSync(f) ? readFileSync(f, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l)) : [];
const sorted = a => [...a].sort((x, y) => x - y);
export const quant = (a, q) => { const s = sorted(a), i = (s.length - 1) * q, k = Math.floor(i); return s[k] + ((s[k + 1] ?? s[k]) - s[k]) * (i - k); };
export const median = a => quant(a, .5);
// 差の大きさ D：中央値どうしの差が、大きい方の何割か（0 = 同じ、1 = 片方がゼロ）
export const gap = (a, b) => { const x = median(a), y = median(b), m = Math.max(Math.abs(x), Math.abs(y)); return m < 1e-9 ? 0 : Math.abs(x - y) / m; };
// 差の確かさ δ（クリフのデルタ）：1回ずつ取り出して比べたとき、a が勝つ割合 − b が勝つ割合（−1〜1、0 = 五分五分、±1 = 毎回同じ側が勝つ）
export const delta = (a, b) => { let s = 0; for (const x of a) for (const y of b) s += Math.sign(x - y); return s / (a.length * b.length); };
export const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export const sample = (a, n, rnd) => { const p = [...a]; for (let i = 0; i < n; i++) { const j = i + (rnd() * (p.length - i) | 0); [p[i], p[j]] = [p[j], p[i]]; } return p.slice(0, n); };
