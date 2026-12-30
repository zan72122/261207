/* 聞き比べのページ（listen.html）の確かめ。
 *   tools/slot.sh node measure/listen.mjs [静止画の置き場所]  → results/listen.json
 * 自動再生は普通の決まり（触るまで音を出せない）のまま、指のタップで最後まで進める。人の耳で聞いた結果ではない */
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { pathToFileURL } from 'node:url'; import { ROOT, serve } from '../tools/lib.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const SHOTS = process.argv[2] || '/tmp/claude-0/s/034418429988/scratchpad/A16'; fs.mkdirSync(SHOTS, { recursive: true });
const srv = await serve(), b = await chromium.launch({ args: ['--autoplay-policy=document-user-activation-required'] }), errors = [], checks = [];
const check = (name, ok, got) => { checks.push({ name, ok: !!ok, got }); console.log(ok ? '○' : '×', name, got === undefined ? '' : JSON.stringify(got)); };
async function page(url, w, h, touch) {
  const c = await b.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch }), p = await c.newPage();
  p.on('pageerror', e => errors.push(String(e.stack || e))); p.on('console', m => m.type() === 'error' && errors.push(m.text()));
  await p.goto(url); p.press1 = s => touch ? p.tap(s) : p.click(s); p.shot = n => p.screenshot({ path: path.join(SHOTS, n + '.png') }); return p;
}
const ready = p => p.waitForFunction(() => { const a = document.querySelector('.ans'); return a && !a.classList.contains('wait'); }, null, { timeout: 20000 });

/** クイズを1回やる。pick(正解, 何問目) が答え。画面の中身が問題ごとに変わらないこと（手がかりなし）も見る */
async function quiz(p, pick, shot) {
  const want = [], faces = new Set(), loud = []; await p.press1(await p.$('#go') ? '#go' : '#re');
  for (let i = 0; i < 16; i++) {
    await ready(p); const q = await p.evaluate(() => { const { mat, deg, v } = Listen.quiz.list[Listen.quiz.i]; return { mat, deg, v }; });
    faces.add(await p.evaluate(() => document.querySelector('#quiz').innerHTML.replace(/<div class="steps">.*?<\/div>/, '').replace(/\d+ \/ 16/, '').replace(/ disabled=""/, '')));
    // 鳴り始めから少し待って、出口を通る音を何度か読む
    loud.push(await p.evaluate(async () => { let m = 0; for (let k = 0; k < 6; k++) { m = Math.max(m, Listen.now()); await new Promise(r => setTimeout(r, 25)); } return m; }));
    if (i === 2 && shot) await p.shot(shot);
    if (i === 5) { await p.press1('#again'); await p.waitForTimeout(80); }
    const a = pick(q.mat, i);
    if (i === 7) { await p.press1(`[data-ans=${q.mat === 'wood' ? 'drum' : 'wood'}]`); await ready(p); await p.press1('#back'); await ready(p); }   // 押しまちがえて、もどって直す
    want.push([q.mat, a]); await p.press1(`[data-ans=${a}]`);
  }
  await p.waitForSelector('.score');
  const got = await p.evaluate(() => ({ score: document.querySelector('.score').textContent, cells: [...document.querySelectorAll('#quiz table tr')].slice(1).map(r => [...r.querySelectorAll('td')].map(d => +d.textContent || 0)), miss: [...document.querySelectorAll('[data-miss]')].map(x => x.textContent), text: document.querySelector('#quiz textarea').value, mats: Listen.MATS, name: Listen.NAME, again: Listen.quiz.list[5].again }));
  // 正解数と表は、ページの計算を使わずに数え直す
  const ok = want.filter(([x, y]) => x === y).length, cells = got.mats.map(x => got.mats.map(y => want.filter(w => w[0] === x && w[1] === y).length));
  return { want, got, ok, faces: faces.size, loud, same: JSON.stringify(cells) === JSON.stringify(got.cells), score: got.score === `16問中 ${ok}問 正解（${Math.round(ok / 16 * 100)}%）`, twice: got.mats.every(m => want.filter(w => w[0] === m).length === 2) };
}

/* ---- iPad 横の大きさ・指 ---- */
let p = await page(srv.url + 'listen.html', 1194, 834, true); await p.shot('ipad-1-home');
check('触る前は音の口を作っていない', await p.evaluate(() => Listen.ctx === null));
const A = await quiz(p, m => m, 'ipad-2-quiz');
check('最初のタップで鳴らせるようになる', await p.evaluate(() => Listen.ctx.state) === 'running');
check('全問正解：16問中16問と出る', A.score && A.ok === 16 && A.same, A.got.score);
check('全問正解：まちがいの一覧が空', A.got.miss.length === 0 && A.got.text.includes('まちがい：なし'));
check('各素材2回ずつ', A.twice); check('問題ごとに画面の中身が変わらない（手がかりなし）', A.faces === 1, A.faces);
check('16問とも、出口に音が出ている', A.loud.every(v => v > .002), A.loud.map(v => +v.toFixed(3))); check('聞き直しの回数を数える', A.got.again === 1);
const orderA = A.want.map(w => w[0]).join();
const wrong = { glass: 'metal', water: 'rubber', beans: 'paper' }; let first = true;
const B = await quiz(p, m => m === 'wood' && first ? (first = false, 'drum') : wrong[m] || m); await p.shot('ipad-3-result');
check('わざと7問まちがえる：9問正解（56%）', B.score && B.ok === 9 && B.same, B.got.score);
check('まちがえた組み合わせが文字に出る', ['ガラス→金属 2回', '水→ゴム 2回', '豆→紙 2回', '木→太鼓 1回'].every(t => B.got.text.includes(t)) && B.got.miss.length === 7);
check('出題の順が毎回変わる', orderA !== B.want.map(w => w[0]).join());
await p.press1('[data-miss="0"]'); await p.waitForTimeout(150); check('まちがえた音を聞き直せる', await p.evaluate(() => Listen.now()) > .002);

await p.press1('[data-tab=mats]'); await p.shot('ipad-4-mats');
const mats = await p.evaluate(async () => { const r = {}; for (const b of document.querySelectorAll('[data-mat]')) { b.click(); let m = 0; for (let k = 0; k < 10; k++) { await new Promise(z => setTimeout(z, 25)); m = Math.max(m, Listen.now()); } (r[b.dataset.mat] ||= []).push(+m.toFixed(3)); } return r; });
check('素材8つ×3音が鳴る', Object.values(mats).flat().length === 24 && Object.values(mats).flat().every(v => v > .002), mats);

/* ---- 連打 ---- */
await p.press1('[data-tab=mash]'); await p.shot('ipad-5-mash');
check('聞く前は選べない・種明かしできない', await p.evaluate(() => [...document.querySelectorAll('[data-good],[data-bad],#open')].every(x => x.disabled)));
check('種明かしの前に方式の名前が出ない', await p.evaluate(() => !/抑制なし|plinkfx|この試行/.test(document.querySelector('#mash').innerHTML)));
const live = []; for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) { await p.press1(`[data-s="${i}"][data-k="${k}"]`); await p.waitForSelector(`[data-s="${i}"][data-k="${k}"].on`, { timeout: 30000 }); live.push(await p.evaluate(async () => { let m = 0; for (let n = 0; n < 10; n++) { await new Promise(z => setTimeout(z, 30)); m = Math.max(m, Listen.now()); } return +m.toFixed(3); })); }
check('9つとも、出口に音が出ている', live.every(v => v > .002), live);
const picks = await p.evaluate(() => Listen.mash.sc.map(s => s.order)); const chosen = [['touch', 'none'], ['plink', 'none'], ['touch', 'plink']];
for (let i = 0; i < 3; i++) { await p.press1(`[data-good="${i},${picks[i].indexOf(chosen[i][0])}"]`); await p.press1(`[data-bad="${i},${picks[i].indexOf(chosen[i][1])}"]`); }
await p.shot('ipad-6-picked'); await p.press1('#open'); await p.waitForTimeout(500); await p.shot('ipad-7-told');
const told = await p.evaluate(() => ({ tally: document.querySelector('.tally').textContent, who: [...document.querySelectorAll('[data-who]')].map(x => x.textContent), text: document.querySelector('#told textarea').value, way: Object.fromEntries(Object.entries(Listen.WAY).map(([k, v]) => [k, v.ja])) }));
check('種明かしの名前と数が合う', told.tally.includes('抑制なし 0回') && told.tally.includes('plinkfx 方式 1回') && told.tally.includes('この試行 2回') && told.who.join() === picks.flat().map(w => told.way[w]).join(), told.tally);
check('コピー用の文字に両方の結果が入る', told.text.includes('9問 正解') && told.text.includes('聞きやすい：この試行　聞きにくい：抑制なし')); console.log(told.text);
const mash = await p.evaluate(async () => { const out = []; for (const s of Listen.mash.sc) { const o = { scene: s.def.ja + '／' + s.def.sub, mat: s.mat, taps: s.taps.length }; for (const w of ['none', 'plink', 'touch']) { const b = await Listen.mashBuf(s, w); let pk = 0; for (let c = 0; c < 2; c++) for (const x of b.getChannelData(c)) pk = Math.max(pk, Math.abs(x)); o[w] = { rmsDb: +s.db[w].toFixed(1), peak: +pk.toFixed(3) }; } out.push(o); } return out; });
check('連打3種×3場面の書き出しが無音でない・割れていない', mash.every(m => ['none', 'plink', 'touch'].every(w => m[w].rmsDb > -50 && m[w].peak < 1)), mash);
check('触った数が約束の速さ', Math.abs(mash[0].taps - 30) <= 3 && Math.abs(mash[1].taps - 72) <= 6 && Math.abs(mash[2].taps - 48) <= 5, mash.map(m => m.taps));
/* 大きさをそろえた回も、最後まで進める */
await p.press1('[data-mix="1"]'); check('大きさをそろえた回だと分かる表示が出る', (await p.textContent('#mash .lead')).startsWith('音の大きさをそろえた回')); const live2 = [];
for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) { await p.press1(`[data-s="${i}"][data-k="${k}"]`); await p.waitForSelector(`[data-s="${i}"][data-k="${k}"].on`, { timeout: 30000 }); live2.push(await p.evaluate(async () => { let s = 0; const t = performance.now(); let n = 0; while (performance.now() - t < 2500) { await new Promise(z => setTimeout(z, 40)); s += Listen.rms() ** 2; n++; } return +(10 * Math.log10(s / n + 1e-12)).toFixed(1); })); }
const gaps = [0, 1, 2].map(i => +(Math.max(...live2.slice(3 * i, 3 * i + 3)) - Math.min(...live2.slice(3 * i, 3 * i + 3))).toFixed(1)); check('そろえた回は、実際の出口でも3つの大きさの差が2dB以内', gaps.every(g => g <= 2), { dB: live2, gaps });
for (let i = 0; i < 3; i++) await p.press1(`[data-good="${i},0"]`); await p.press1('#open'); await p.waitForTimeout(400);
const both = await p.inputValue('#told textarea'); check('2回ぶんの結果が、両方とも文字に残る', both.split('■ 連打の聞き比べ').length === 3 && both.includes('そろえた回'));
await p.press1('[data-mix=""]'); const mixed = await p.evaluate(() => [Listen.mash.open, Listen.mash.sc.map(s => s.order.join())]); check('まぜ直すと、また目隠しに戻る', !mixed[0] && await p.evaluate(() => [...document.querySelectorAll('[data-who]')].every(x => x.hidden)));
const evenly = await p.evaluate(async () => { const s = Listen.mash.sc[0]; for (const w of s.order) await Listen.mashBuf(s, w); return Listen.even(s); });
check('大きさをそろえると、3つの平均の大きさが同じになる', Math.max(...evenly) - Math.min(...evenly) < .1, evenly.map(v => +v.toFixed(2)));
const orders = new Set(await p.evaluate(() => { const l = []; for (let i = 0; i < 1; i++) l.push(...Listen.mash.sc.map(s => s.order.join())); return l; })); for (let i = 0; i < 4; i++) { await p.reload(); await p.press1('[data-tab=mash]'); for (const o of await p.evaluate(() => Listen.mash.sc.map(s => s.order.join()))) orders.add(o); } check('A・B・C の順が毎回変わる', orders.size >= 3, orders.size);
const wide = await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth); check('横にはみ出さない（iPad）', wide);

/* ---- PC の大きさ・マウス・ファイルを直接開く ---- */
p = await page(pathToFileURL(path.join(ROOT, 'listen.html')).href, 1440, 900, false); await p.shot('pc-1-home'); let nth = 0;
const D = await quiz(p, m => (nth++ % 4 ? m : m === 'metal' ? 'glass' : 'metal'), 'pc-2-quiz'); check('直接開いても、クイズが最後まで進む', D.score && D.same, D.got.score); await p.shot('pc-3-result');
await p.press1('[data-copy]'); await p.waitForTimeout(200); check('コピーのボタンが効く（PC・直接開く）', (await p.textContent('#quiz [data-copy]')) === 'コピーしました');
await p.press1('[data-tab=mats]'); await p.shot('pc-4-mats'); await p.press1('[data-tab=mash]'); await p.press1('[data-s="0"][data-k="0"]'); await p.waitForTimeout(700); await p.shot('pc-5-mash'); check('直接開いても、連打が鳴る', await p.evaluate(() => Listen.now()) > .002);
check('エラーなし', !errors.length, errors);
fs.writeFileSync(path.join(ROOT, 'results/listen.json'), JSON.stringify({ about: 'listen.html の自動の確かめ（Chromium）。人の耳で聞いた結果ではない', at: new Date().toISOString(), tableMark: await p.evaluate(() => Listen.VER), bytes: fs.statSync(path.join(ROOT, 'listen.html')).size, passed: checks.filter(c => c.ok).length, total: checks.length, checks, mash }, null, 1));
console.log(`${checks.filter(c => c.ok).length} / ${checks.length}`); await b.close(); srv.close();
