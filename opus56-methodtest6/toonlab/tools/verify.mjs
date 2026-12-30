// 再現性の検証。 node tools/verify.mjs [--quickjs <quickjs-emscripten のパス>] [--json 出力先] [--only レシピ名,..]
// --only でレシピを分けると、複数プロセスで同時に走らせて短く終えられる
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { bake, bakeRows, createRecipe, deriveMaps, PRESETS } from '../gen/index.js';
import { serve } from './serve.mjs';

const args = process.argv.slice(2);
const opt = (k) => (args.includes(k) ? args[args.indexOf(k) + 1] : null);
export const digest = (m) => { const h = createHash('sha256'); for (const k of ['albedo', 'normal', 'orm']) h.update(m[k]); return h.digest('hex').slice(0, 16); };
const SIZE = 256;

if (opt('--child')) { console.log(digest(bake(PRESETS[opt('--child')], { size: SIZE }))); process.exit(); }

const rows = [];
const ok = (name, preset, pass, note = '') => { rows.push({ name, preset, pass, note }); console.log(pass ? 'PASS' : 'FAIL', name, preset, note); };
const names = Object.keys(PRESETS).filter((n) => !opt('--only') || opt('--only').split(',').includes(n));
const ref = {};
for (const n of names) {
  ref[n] = digest(bake(PRESETS[n], { size: SIZE }));
  ok('同じプロセスで 2 回', n, digest(bake(PRESETS[n], { size: SIZE })) === ref[n], ref[n]);
  // 行を不均等に分けて計算し、つなぐ
  const height = new Float32Array(SIZE * SIZE), surface = new Float32Array(SIZE * SIZE * 5);
  const cuts = [0, 31, 100, 101, 230, SIZE];
  for (let i = 0; i + 1 < cuts.length; i += 1) { const r = bakeRows(PRESETS[n], SIZE, cuts[i], cuts[i + 1]); height.set(r.height, cuts[i] * SIZE); surface.set(r.surface, cuts[i] * SIZE * 5); }
  ok('5 分割して計算', n, digest(deriveMaps(PRESETS[n], SIZE, height, surface)) === ref[n]);
  ok('種を変えると別物', n, digest(bake({ ...PRESETS[n], seed: PRESETS[n].seed + 1 }, { size: SIZE })) !== ref[n]);
  ok('JSON を往復', n, digest(bake(JSON.parse(JSON.stringify(createRecipe(PRESETS[n]))), { size: SIZE })) === ref[n]);
}
for (const n of names) {
  ok('別プロセス', n, execFileSync(process.execPath, [fileURLToPath(import.meta.url), '--child', n]).toString().trim() === ref[n]);
}
// 継ぎ目：端をまたぐ段差が、内部の隣り合う画素の段差と同程度か
for (const n of names) {
  const m = bake(PRESETS[n], { size: 512 });
  const step = (a, b) => { let s = 0; for (let i = 0; i < 512; i += 1) for (let c = 0; c < 3; c += 1) s += Math.abs(m.albedo[a(i) + c] - m.albedo[b(i) + c]); return s / 1536; };
  let inX = 0, inY = 0;
  for (let k = 0; k < 511; k += 1) { inX = Math.max(inX, step((i) => (i * 512 + k) * 4, (i) => (i * 512 + k + 1) * 4)); inY = Math.max(inY, step((i) => (k * 512 + i) * 4, (i) => ((k + 1) * 512 + i) * 4)); }
  const sx = step((i) => (i * 512 + 511) * 4, (i) => i * 512 * 4), sy = step((i) => (511 * 512 + i) * 4, (i) => i * 4);
  ok('継ぎ目なし', n, sx <= inX && sy <= inY, `端 ${sx.toFixed(1)}/${sy.toFixed(1)} 内部の最大 ${inX.toFixed(1)}/${inY.toFixed(1)}`);
}
// 壊れた入力
const junk = createRecipe({ material: 'nope', seed: 'x', params: { rows: 1e9, gap: null, early: 'red', zzz: 1, ringWidth: NaN } });
ok('壊れた設定を補正', '-', junk.params.rows === 60 && junk.params.gap === 0.6 && junk.params.early === '#c99f68' && !('zzz' in junk.params) && junk.params.ringWidth === 3);

// Chromium（並列 4）
{
  const { chromium } = createRequire(import.meta.url)('playwright');
  const { server, url } = await serve();
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto(`${url}compare/blank.html`);
  const got = await page.evaluate(async ({ names, size }) => {
    const { BakePool, PRESETS } = await import('/gen/index.js');
    const pool = new BakePool(4);
    const out = {};
    for (const n of names) {
      const m = await pool.bake(PRESETS[n], { size });
      const all = new Uint8Array(m.albedo.length * 3);
      all.set(m.albedo); all.set(m.normal, m.albedo.length); all.set(m.orm, m.albedo.length * 2);
      out[n] = [...new Uint8Array(await crypto.subtle.digest('SHA-256', all))].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 16);
    }
    pool.dispose();
    return out;
  }, { names, size: SIZE });
  for (const n of names) ok('Chromium 4 並列 = Node', n, got[n] === ref[n]);
  await browser.close(); server.close();
}

// 別エンジン（QuickJS）。小さいサイズで比べる
if (opt('--quickjs')) {
  const { getQuickJS } = createRequire(import.meta.url)(opt('--quickjs'));
  const src = ['hash', 'dmath', 'noise', 'strokes', 'schema', 'wood', 'fabric', 'metal', 'bake'].map((f) => {
    const s = readFileSync(new URL(`../gen/${f}.js`, import.meta.url), 'utf8');
    const names = [...s.matchAll(/^export (?:const|function) (\w+)/gm)].map((m) => m[1]);
    return `const { ${names.join(', ')} } = (() => {\n${s.replace(/^import .*$/gm, '').replace(/^export /gm, '')}\nreturn { ${names.join(', ')} };\n})();`;
  }).join('\n');
  const vm = (await getQuickJS()).newContext();
  for (const n of names) {
    const size = 96;
    const m = bake(PRESETS[n], { size });
    let want = 2166136261;
    for (const k of ['albedo', 'normal', 'orm']) for (const b of m[k]) want = Math.imul(want ^ b, 16777619) >>> 0;
    const r = vm.evalCode(`{${src}
      const m = bake(${JSON.stringify(PRESETS[n])}, { size: ${size} });
      let h = 2166136261;
      for (const k of ['albedo', 'normal', 'orm']) for (const b of m[k]) h = Math.imul(h ^ b, 16777619) >>> 0;
      h }`);
    if (r.error) { ok('QuickJS = V8', n, false, JSON.stringify(vm.dump(r.error)).slice(0, 200)); r.error.dispose(); continue; }
    const got = vm.dump(r.value); r.value.dispose();
    ok('QuickJS = V8', n, got === want, `${got}`);
  }
}
const fail = rows.filter((r) => !r.pass).length;
console.log(`${rows.length - fail}/${rows.length} pass`);
if (opt('--json')) writeFileSync(opt('--json'), JSON.stringify(rows, null, 1));
process.exitCode = fail ? 1 : 0;
