// 全部の測定を順番にやり直し、成否と所要時間の一覧を出す
//   node measure/all.mjs                 … 一覧だけ（何も走らせない）
//   node measure/all.mjs theory size     … 名前を選んで走らせる
//   node measure/all.mjs --run           … 全部走らせる。-v を付けると、それぞれの出力もそのまま流す
// results/*.json は上書きされる。1つが止まっても、次へ進む。1つでも止まったら 1 で終わる。
// 「静」の印は、時間や本物の音の時計を測るもの。ほかの重い仕事を止めてから走らせる（環境変数 DITTY_LOCK=ファイル があれば、flock で順番を待つ）。
import { readFileSync, readdirSync, existsSync, statSync, mkdtempSync, rmSync } from 'fs'; import { spawn, spawnSync } from 'child_process'; import { createRequire } from 'module'; import { tmpdir } from 'os'; import { join } from 'path'; import { ROOT } from './lib.mjs';

const times = (n, f) => Array.from({ length: n }, (_, i) => f(i)), B = 'ブラウザ', F = 'ffmpeg', W = 'WebKit';
// min＝目安の分（4コアの機械を1人で使う時。混んでいると2〜4倍かかる）。steps＝順番に走らせる引数。until＝出力にこの言葉が出るまでくり返す（最大 max 回）
const LIST = [
  { name: 'bundle', min: 3, need: [B], what: '1枚版 game/ongakukai.html を作り直し、いろいろな開き方と、もとの版との一致を確かめる', steps: [['tricky'], ['open'], ['same'], ['live']] },
  { name: 'theory', min: 1, need: [], what: '譜面の検査。60曲×強さ5段階×12周で、歌としておかしい所を数える', steps: [[]] },
  { name: 'tone', min: 1, need: [], what: '音色の検査。全部の波形の高さ・継ぎ目・雑音・音量', steps: [[]] },
  { name: 'variation', min: 4, need: [], what: '問い1。変奏は何周目まで「同じ曲の続き」か（24曲×32周×強さ5段階）', steps: [[]] },
  { name: 'novelty', min: 5, need: [B], what: '問い1の裏側。くり返しに聞こえないか。周ごとにどれだけ新しいか', steps: [['render', '0/2'], ['render', '1/2'], ['check'], []] },
  { name: 'size', min: 3, need: [B, F], what: '問い2。プログラムの大きさと、同じ音楽を音声ファイルで持つ時の大きさ', steps: [[]], until: /"残り": 0\b/, max: 8 },
  { name: 'time', min: 2, need: [B], quiet: 1, what: '問い2。1周の作曲と、最初の音までの時間（3回の中央値）', steps: [['--restart'], [], []] },
  { name: 'voices', min: 12, need: [B, F], quiet: 1, what: '問い3。動物の数・連打と、同時発音数・処理時間・音の大きさ', steps: ['count', ...times(3, i => 'taps' + i), ...times(3, i => 'real' + i), ...times(3, i => 'cost' + i), 'limit', ...times(3, i => 'cap' + i), ...times(3, i => 'osc' + i), 'rt1', 'rt4', 'rt9', 'rt94', ...times(3, i => 'loud' + i), 'sum'].map(x => [x]) },
  { name: 'mix', min: 6, need: [B], what: 'さわった音と主旋律が、合奏にうもれないか。匹数で厚みが増えるか', steps: [['check'], ...['1', '3', '5', '7', '9', 'F'].flatMap(c => times(4, s => ['rec', c, String(s)])), ['sum']] },
  { name: 'unlock', min: 1, need: [B], quiet: 1, what: '音の始まり・中断・裏に回った時・重い描画への強さ', steps: [[]] },
  { name: 'sync', min: 4, need: [B], quiet: 1, what: 'さわる→鳴る→動く の遅れと、拍と動きのずれ', steps: [['tap'], ['play'], ['scene'], ['pose']] },
  { name: 'play', min: 2, need: [B], what: '遊び方11種類の自動操作で、進み方と行き止まりを調べる', steps: [[]] },
  { name: 'touch', min: 3, need: [B], what: '本物の指の入力で、当たり・複数の指・画面の大きさを調べる', steps: [[]] },
  { name: 'perf', min: 6, need: [B], what: '描画の仕事の量・引っかかり・メモリ・30分遊んだ時の安定', steps: [[]] },
  { name: 'see', min: 5, need: [B], what: '4季節×5場面の見やすさ（色と明るさの差、色の見え方のちがい）', steps: [...times(4, s => ['measure', String(s)]), ['sum']] },
  { name: 'compat', min: 2, need: [B], what: 'iPad の Safari に無い書き方がないか。canvas の合計。古い版のまね', steps: [[], ['--canvas'], ['--old=13.4']] },
  { name: 'webkit', min: 4, need: [B, W], quiet: 1, what: 'Safari と同じ系統の WebKit で動かし、Chromium とくらべる', steps: [[]] },
  { name: 'shots', min: 1, need: [B], out: null, what: '場面ごとの静止画を shots/ に撮る', steps: [[]] },
  { name: 'check', min: 0.1, need: [], out: null, what: 'TRIAL.md の数字と results/ の突き合わせ。測った時の音楽が今と同じか', steps: [[]] },
];
const HELPER = ['all', 'browser', 'lib', 'open', 'icon', 'preview']; // 測定ではないもの：共通部品と、絵を作る・見る道具

const args = process.argv.slice(2), verbose = args.includes('-v'), all = args.includes('--run'), names = args.filter(a => !a.startsWith('-')), bad = names.filter(n => !LIST.some(j => j.name === n)); if (bad.length) { console.log('無い名前：' + bad.join('、') + '。あるのは ' + LIST.map(j => j.name).join(' ')); process.exit(1); }
const wide = s => [...s].reduce((n, c) => n + (/[\u2E80-\uFFEF－]/.test(c) ? 2 : 1), 0), pad = (s, n) => s + ' '.repeat(Math.max(0, n - wide(s))), out = j => j.out === null ? null : join(ROOT, 'results', j.name + '.json'), mtime = f => f && existsSync(f) ? statSync(f).mtimeMs : 0, clock = s => s < 60 ? `${s.toFixed(0)}秒` : `${s / 60 | 0}分${String(Math.round(s % 60)).padStart(2, '0')}秒`, about = m => m < 1 ? '数秒' : m + '分', script = j => join(ROOT, 'measure', j.name + '.mjs');
const works = (c, a) => { const r = spawnSync(c, a, { stdio: 'ignore' }); return !r.error; }, lacks = n => n === B ? (() => { try { createRequire(import.meta.url).resolve('playwright'); return false; } catch { return true; } })() : n === F ? !works('ffmpeg', ['-version']) : !works('WebKitWebDriver', ['--version']);

function show() {
  console.log(`${pad('名前', 11)}${pad('目安', 7)}${pad('静', 4)}${pad('要る物', 18)}何を確かめるか`); for (const j of LIST) console.log(`${pad(j.name, 11)}${pad(about(j.min), 7)}${pad(j.quiet ? '静' : '', 4)}${pad(j.need.join('・') || 'Node だけ', 18)}${j.what}${existsSync(script(j)) ? '' : '（道具がまだ無い）'}`);
  const other = readdirSync(join(ROOT, 'measure')).filter(f => f.endsWith('.mjs')).map(f => f.slice(0, -4)).filter(n => !HELPER.includes(n) && !LIST.some(j => j.name === n)); if (other.length) console.log('この表に無い道具：' + other.join('、'));
  console.log(`\n全部で約${Math.round(LIST.reduce((a, j) => a + j.min, 0))}分。全部走らせる：node measure/all.mjs --run ／ 一部だけ：node measure/all.mjs theory check\nブラウザ＝Playwright の Chromium。results/*.json は上書きされる`);
}
// 結果の JSON に書いてある合否を数える（"16/16" の形、合格・不合格、true・false のどれでも）
function verdict(f) {
  let o; try { o = JSON.parse(readFileSync(f, 'utf8')); } catch { return '結果を読めない'; } if (typeof o.passed === 'string') return '合格 ' + o.passed; if (typeof o.pass === 'number' && o.total) return `合格 ${o.pass}/${o.total}`; let y = 0, n = 0;
  const count = v => { if (v === true || v === '合格') y++; else if (v === false || v === '不合格') n++; else if (typeof v === 'string' && /^\d+\/\d+$/.test(v)) { const [a, b] = v.split('/').map(Number); y += a; n += b - a; } else if (v && typeof v === 'object') Object.values(v).forEach(count); };
  (function go(v) { if (v && typeof v === 'object') for (const k in v) /^(before|前|直す前)$/.test(k) ? 0 : /^(pass|合否|合格の数)$/.test(k) ? count(v[k]) : go(v[k]); })(o); return y + n ? `合格 ${y}/${y + n}` : '合否の欄なし';
}
let child = null; const tmp = names.length || all ? mkdtempSync(join(tmpdir(), 'ditty-all-')) : '', clean = () => { if (tmp) rmSync(tmp, { recursive: true, force: true }); }; for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => { child && child.kill('SIGTERM'); clean(); process.exit(130); });
function run(j, a) { // 途中の置き場所は、今回だけのものにする。前の測定の残りと混ざらない
  const cmd = [process.execPath, script(j), ...a, ...(j.name === 'webkit' ? ['--tmp', join(tmp, 'webkit')] : [])], lock = j.quiet && process.env.DITTY_LOCK; if (lock) cmd.unshift('flock', lock);
  return new Promise(ok => { let text = ''; const env = { ...process.env, DITTY_TMP: tmp, MIX_TMP: join(tmp, 'mix') + '/', SEE_TMP: join(tmp, 'see') + '/', VOICES_TMP: join(tmp, 'voices'), NOVELTY_CACHE: join(tmp, 'novelty') + '/' }; child = spawn(cmd[0], cmd.slice(1), { cwd: ROOT, env, stdio: ['ignore', 'pipe', 'pipe'] }); const stop = setTimeout(() => { text += '\n20分で終わらないので止めた'; child.kill('SIGTERM'); }, 20 * 60e3);
    for (const s of [child.stdout, child.stderr]) s.on('data', d => { text += d; if (verbose) process.stdout.write(d); }); child.on('error', e => { text += e.message; }); child.on('close', code => { clearTimeout(stop); child = null; ok({ code, text }); }); });
}

if (!names.length && !all) show(); else {
  const rows = [], T = Date.now(), todo = names.length ? LIST.filter(j => names.includes(j.name)) : LIST; console.log(`${todo.length}個を走らせる。目安は約${Math.ceil(todo.reduce((a, j) => a + j.min, 0))}分`);
  for (const [i, j] of todo.entries()) {
    const no = !existsSync(script(j)) ? ['道具がまだ無い'] : j.need.filter(lacks).map(n => n + ' が無い'); if (no.length) { rows.push([j, 'とばした', 0, no.join('、')]); console.log(`[${i + 1}/${todo.length}] ${j.name}：とばした（${no.join('、')}）`); continue; }
    const t = Date.now(), old = mtime(out(j)); let fail = '', plan = j.steps.slice(), n = 0; if (out(j)) console.log(`[${i + 1}/${todo.length}] ${j.name}：${j.what}（目安 ${about(j.min)}）`);
    while (plan.length && !fail) { const a = plan.shift(), t1 = Date.now(), r = await run(j, a); n++; if (j.steps.length > 1 || j.until) console.log(`    ${a.join(' ') || n + '回目'} … ${clock((Date.now() - t1) / 1000)}`); if (r.code) { fail = `「${[j.name + '.mjs', ...a].join(' ')}」が ${r.code ?? '途中'} で止まった`; if (!verbose || j.name === 'check') console.log(r.text.trim().split('\n').slice(j.name === 'check' ? 0 : -8).map(l => '    ' + l.slice(0, 300)).join('\n')); } else if (j.until && !j.until.test(r.text)) n < j.max ? plan.push(a) : fail = `${j.max}回くり返しても終わらない`; }
    if (!fail && out(j) && mtime(out(j)) <= old) fail = `results/${j.name}.json が書かれていない`; rows.push([j, !fail ? 'できた' : j.name === 'check' ? 'ずれあり' : '止まった', (Date.now() - t) / 1000, fail && j.name === 'check' ? '上の「否」の行を見る' : fail || (out(j) ? verdict(out(j)) : '')]); console.log(`    ${!fail ? 'できた' : j.name === 'check' ? 'ずれあり' : '止まった：' + fail}（${clock((Date.now() - t) / 1000)}）`);
  }
  clean(); console.log(`\n${pad('名前', 11)}${pad('成否', 10)}${pad('時間', 11)}${pad('目安', 7)}結果`); for (const [j, s, sec, note] of rows) console.log(`${pad(j.name, 11)}${pad(s, 10)}${pad(sec ? clock(sec) : '－', 11)}${pad(about(j.min), 7)}${note}`); const ng = rows.filter(r => /止まった|ずれあり/.test(r[1])).length, skip = rows.filter(r => r[1] === 'とばした').length;
  console.log(`\nできた ${rows.length - ng - skip}、止まった・ずれ ${ng}、とばした ${skip}、全体 ${clock((Date.now() - T) / 1000)}。合格の数は、それぞれの道具が JSON に書いたもの`); process.exitCode = ng ? 1 : 0;
}
