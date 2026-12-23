// 自由操作と撮影。使い方: ./play <html> <出力フォルダ> '<手順JSON>' [幅x高さ] [dpr]
// 手順の例: [{"adv":2},{"shot":"a"},{"tap":[500,400]},{"drag":[[100,300],[600,300]],"ms":800},{"auto":5},{"state":1},{"targets":1},{"wait":1000},{"eval":"1+1"},{"film":6,"fps":4,"name":"walk"},{"sheet":"all"}]
//  adv=時間を秒で進める / auto=おすすめ操作をn回 / film=n秒ぶんを連続撮影して一覧画像 / sheet=それまでのshotを1枚に並べる / real=trueで実時間進行へ
import fs from 'fs'; import { launch, open, sheet, sleep } from './lib.mjs';
const [html, out, js, size = '1024x768', dpr = '1'] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true }); const [w, h] = size.split('x').map(Number);
const b = await launch(); const P = await open(b, html, { w, h, dpr: +dpr }); if (!await P.ready()) { console.log('window.__game が無い', P.log); process.exit(1); }
await P.pause(true); let real = false; const step = s => real ? sleep(s * 1000) : P.adv(s); const shots = []; let k = 0; const steps = JSON.parse(fs.existsSync(js) ? fs.readFileSync(js, 'utf8') : js);
for (const s of steps) {
  if (s.adv) await P.adv(s.adv); if (s.wait) await sleep(s.wait); if (s.real !== undefined) { real = s.real; await P.pause(!real); }
  if (s.tap) await P.tap(s.tap[0], s.tap[1], step); if (s.drag) await P.drag(s.drag, s.ms || 600, step);
  if (s.auto) for (let i = 0; i < s.auto; i++) { const t = (await P.targets())[0]; if (t) await P.act(t, step); await step(s.gap || 0.35); }
  if (s.eval) console.log('eval:', JSON.stringify(await P.ev(s.eval)));
  if (s.shot) { const f = `${out}/${s.shot}.jpg`; await P.settle(); await P.shot(f, 88); shots.push(f); console.log('shot:', f); }
  if (s.film) { const fps = s.fps || 4, fs2 = []; for (let i = 0; i < Math.min(60, s.film * fps); i++) { await step(1 / fps); const f = `${out}/_f${i}.jpg`; await P.shot(f); fs2.push(f); } const o = `${out}/${s.name || 'film' + k++}.jpg`; sheet(fs2, o, 4, 480); fs2.forEach(f => fs.unlinkSync(f)); console.log('film:', o); }
  if (s.sheet) { sheet(shots, `${out}/${s.sheet}.jpg`); console.log('sheet:', `${out}/${s.sheet}.jpg`); }
  if (s.state) console.log('state:', JSON.stringify(await P.state())); if (s.targets) console.log('targets:', JSON.stringify(await P.targets()));
}
console.log('errors:', JSON.stringify(P.log.errors.slice(0, 5)), 'external:', P.log.external.length); await b.close();
