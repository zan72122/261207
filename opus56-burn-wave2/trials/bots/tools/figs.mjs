// 図を描いて PNG にする。図1・図2は検証の測定、図3は種 1〜5 の測定（基準決め＋追加）を使う
// 使い方: node tools/figs.mjs（既定の記録から figs/ へ）。--data --base --extra --out で変えられる
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import { join, isAbsolute } from 'node:path';
import { ROOT } from './run.mjs';
import { load, median } from './stats.mjs';
import { group, judge, metricsOf, short, TH } from './judge.mjs';
import { RULES, totals, isReal } from './rules.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const o = Object.fromEntries(process.argv.slice(2).join(' ').split('--').filter(Boolean).map(s => s.trim().split(/\s+/)));
const at = f => isAbsolute(f) ? f : join(ROOT, f), R = load(at(o.data || 'results/valid.jsonl')), B0 = load(at(o.base || 'results/calib.jsonl')), X = load(at(o.extra || 'results/extra.jsonl')), out = at(o.out || 'figs'); mkdirSync(out, { recursive: true });
const C = { ink: '#191919', sub: '#666666', grid: '#e7e7e7', real: '#257de0', fake: '#f47230' };
const T = (x, y, s, { size = 15, fill = C.sub, a = 'start', w = 400 } = {}) => `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="${a}" font-weight="${w}">${s}</text>`;
const L = (x1, y1, x2, y2, c = C.grid, w = 1, dash = '') => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
const dot = (x, y, c, r = 5) => `<circle cx="${x}" cy="${y}" r="${r + 2}" fill="#fff"/><circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
const svg = (w, h, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="IPAPGothic, 'Hiragino Sans', 'Noto Sans JP', sans-serif"><rect width="${w}" height="${h}" fill="#fff"/>${body}</svg>`;
const names = { m09: 'm09 しゃぼんだま', m01: 'm01 ゆきだるま', 'm09-cosmetic': '反応だけ', 'm09-anytap': 'どこでも同じ', 'm01-auto': '自動進行', 'm09-dead': 'm09 操作無効', 'm01-dead': 'm01 操作無効' };
const figs = {}, G = group(R);

// 図1：ボットごとの結果。1点 = 1回ぶんの遊び、縦棒 = 中央値
{
  const cols = [['m09', [['climax', '段階：山場の回数'], ['grown', '溜まる物：灯ったランタン'], ['combo', '連鎖：続けざまの合体の最長']]], ['m01', [['steps', '段階：済ませた段階の数'], ['animals', '溜まる物：踊りに来た動物'], ['crowd', '連鎖：一度に集まった動物の最大']]]];
  const bots = ['idle', 'mash', 'curious', 'shortest', 'twin'], lab = { idle: '放置型', mash: '連打型', curious: '好奇心型', shortest: '最短型', twin: 'ものまね型（照合用）' }, x0 = 168, pw = 236, gapX = 48, rh = 32; let y = 40, b = T(20, 28, '1点＝180秒の遊び1回、縦棒＝中央値', { size: 14 });
  for (const [g, ms] of cols) {
    b += T(20, y + 30, names[g], { size: 19, fill: C.ink, w: 700 });
    ms.forEach(([k, title], i) => {
      const X0 = x0 + i * (pw + gapX), top = y + 76, vals = bots.map(z => G[g][z].map(r => r[k])), max = Math.max(...vals.flat()), step = [1, 2, 5, 10, 20, 50, 100, 200, 250, 500, 1000].find(s => max / s <= 4), end = Math.ceil(max / step) * step, sx = v => X0 + v / end * pw;
      b += T(X0, y + 60, title, { fill: C.ink }); for (let v = 0; v <= end; v += step) b += L(sx(v), top - 6, sx(v), top + rh * 5 - 4) + T(sx(v), top + rh * 5 + 14, v.toLocaleString('en-US'), { size: 13, a: 'middle' });
      bots.forEach((z, j) => { const cy = top + rh * j + rh / 2 - 4, seen = {}; if (!i) b += T(x0 - 16, cy + 5, lab[z], { a: 'end', fill: C.ink, size: 14 }); for (const v of vals[j]) { const c = Math.round(sx(v) / 7), n = seen[c] = (seen[c] || 0) + 1, off = (n % 2 ? 1 : -1) * Math.floor(n / 2) * 2.2; b += `<circle cx="${sx(v)}" cy="${cy + Math.max(-9, Math.min(9, off))}" r="4" fill="${C.real}" fill-opacity=".45"/>`; } const m = sx(median(vals[j])); b += `<rect x="${m - 1.5}" y="${cy - 13}" width="3" height="26" rx="1.5" fill="${C.ink}"/>`; });
    }); y += 76 + rh * 5 + 34;
  }
  figs.raw = svg(1000, y + 6, b);
}

// 図2：どの比較を使うと、本物とダミーを分けられるか
{
  const builds = Object.keys(names), ids = ['im', 'ia', 'mc', 'four', 'st', 'full'], x0 = 330, pw = 610, rh = 74, top = 84, sx = v => x0 + v * pw; let b = dot(332, 30, C.real) + T(344, 35, '本物（公開版の2本）', { fill: C.ink }) + dot(512, 30, C.fake) + T(524, 35, 'ダミー（5本）', { fill: C.ink });
  for (let v = 0; v <= 1; v += .2) b += L(sx(v), top - 12, sx(v), top + rh * ids.length) + T(sx(v), top + rh * ids.length + 20, v.toFixed(1), { size: 13, a: 'middle' });
  b += T(sx(.5), top + rh * ids.length + 44, '総合点（0＝何をしても同じ、1＝まったく違う）', { size: 14, a: 'middle' }) + L(sx(TH.ok), top - 12, sx(TH.ok), top + rh * ids.length, C.sub, 1.5, '6 4') + T(sx(TH.ok) + 6, top - 16, `合格の線 ${TH.ok}`, { size: 13 }) + L(sx(TH.ng), top - 12, sx(TH.ng), top + rh * ids.length, C.sub, 1.5, '6 4') + T(sx(TH.ng) - 6, top - 16, `疑いの線 ${TH.ng}`, { size: 13, a: 'end' });
  ids.forEach((id, i) => {
    const y = top + rh * i, t = totals(G, id, builds); if (i) b += L(20, y, sx(1), y); const nm = RULES[id].name; b += T(20, y + rh / 2 + 5, nm, { fill: C.ink, w: id === 'full' ? 700 : 400 });
    const F = builds.filter(z => !isReal(z) && t[z]), zero = F.filter(z => t[z].total < .02), rest = F.filter(z => t[z].total >= .02);
    if (zero.length) b += dot(sx(0), y + 52, C.fake) + T(sx(0) + 11, y + 57, `ダミー${zero.length}本`, { size: 13 }); rest.forEach(z => { b += dot(sx(t[z].total), y + 52, C.fake) + T(sx(t[z].total) + 11, y + 57, names[z], { size: 13 }); });
    for (const z of builds.filter(isReal)) { const v = t[z].total, right = v > .9 || v > .07 && v < TH.ng; b += dot(sx(v), y + 24, C.real) + T(sx(v) + (right ? -11 : 11), y + 29, z, { size: 13, a: right ? 'end' : 'start' }); }
  });
  figs.rules = svg(980, top + rh * ids.length + 58, b);
}

// 図3：操作の効きを弱めていくと、点はどう下がるか
if (X.length) {
  const E = group(X.filter(r => r.rate === 4)), base = group(B0.filter(r => r.seed <= 5)), pts = [0, 10, 25, 50, 75, 100].map(e => { const B = e === 0 ? base['m09-cosmetic'] : e === 100 ? base.m09 : { ...E['m09-eff' + e], idle: base.m09.idle }; return B && B.mash && B.curious && B.shortest && B.twin ? [e, judge(B, metricsOf('m09'))] : null; }).filter(Boolean);
  const x0 = 70, pw = 760, top = 50, ph = 300, sx = v => x0 + v / 100 * pw, sy = v => top + ph - v / .8 * ph; let b = '';
  for (let v = 0; v <= .81; v += .2) b += L(x0, sy(v), x0 + pw, sy(v)) + T(x0 - 10, sy(v) + 5, v.toFixed(1), { size: 13, a: 'end' }); for (const e of [0, 10, 25, 50, 75, 100]) b += T(sx(e), top + ph + 24, e + '%', { size: 13, a: 'middle' });
  b += T(x0 + pw / 2, top + ph + 50, '触った回のうち、本物どおりに効く割合', { size: 14, a: 'middle' }) + T(20, 26, '点', { size: 14 }) + L(x0, sy(TH.ok), x0 + pw, sy(TH.ok), C.sub, 1.5, '6 4') + T(x0 + pw + 8, sy(TH.ok) + 5, `合格の線 ${TH.ok}`, { size: 13 }) + L(x0, sy(TH.ng), x0 + pw, sy(TH.ng), C.sub, 1.5, '6 4') + T(x0 + pw + 8, sy(TH.ng) + 5, `疑いの線 ${TH.ng}`, { size: 13 });
  for (const [k, c, n] of [['touch', C.real, '触る点'], ['pick', C.fake, '選ぶ点']]) { b += `<polyline fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" points="${pts.map(([e, J]) => sx(e) + ',' + sy(J[k])).join(' ')}"/>` + pts.map(([e, J]) => dot(sx(e), sy(J[k]), c)).join(''); const J = pts.at(-1)[1]; b += T(x0 + pw + 14, sy(J[k]) + 5, n, { size: 14, fill: C.ink }); }
  figs.eff = svg(960, top + ph + 66, b); console.log(pts.map(([e, J]) => `${e}% 触る${J.touch.toFixed(2)} 選ぶ${J.pick.toFixed(2)} ${J.verdict}`).join(' / '));
}

const br = await chromium.launch(), page = await br.newPage({ deviceScaleFactor: 2 });
for (const [k, s] of Object.entries(figs)) { const [, w, h] = s.match(/width="(\d+)" height="(\d+)"/); await page.setViewportSize({ width: +w, height: +h }); await page.setContent(`<style>body{margin:0}</style>${s}`); await page.screenshot({ path: `${out}/${k}.png` }); console.log(`${out}/${k}.png ${w}×${h}`); }
await br.close();
