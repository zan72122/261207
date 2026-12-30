/* 容量：tools/slot.sh node measure/size.mjs <捨ててよい置き場>
 * 1 js/snd/*.js の大きさ（部品ごと） 2 同じ音を録音ファイルにした場合 3 先行試行の plinkfx 方式 4 調べた第三者の公開物（大きさだけ。実行しない）
 * 合格の線：音まわりの追加は gzip 後 15KB（15,360バイト）以内。
 * 数え方は先行試行（trials/audio/measure/size.mjs）と同じ：置いてあるファイルそのままを1つずつ gzip -9 して足す（つないでからではない）。 */
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { execFileSync } from 'node:child_process'; import { createRequire } from 'node:module'; import { open, ROOT } from '../tools/lib.mjs';
const TMP = process.argv[2] || '/tmp/claude-0/s/034418429988/scratchpad/A14/size', REFS = '/tmp/claude-0/s/034418429988/scratchpad/refs.git'; fs.rmSync(TMP, { recursive: true, force: true }); fs.mkdirSync(TMP, { recursive: true });
const gz = b => zlib.gzipSync(b, { level: 9 }).length, br = b => zlib.brotliCompressSync(b, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 11 } }).length;
const three = list => ({ '素': list.reduce((a, b) => a + b.length, 0), gzip: list.reduce((a, b) => a + gz(b), 0), brotli: list.reduce((a, b) => a + br(b), 0) }), read = f => fs.readFileSync(path.join(ROOT, 'js/snd', f));

/* 1 */
let ts = null; try { ts = createRequire('/opt/node22/lib/node_modules/')('typescript'); } catch (e) { /* 注釈を除いた時の値は参考なので、無くてもよい */ }
const bare = b => Buffer.from(ts.transpileModule(b.toString(), { compilerOptions: { removeComments: true, target: 'ES2022' } }).outputText.replace(/^\s+/gm, ''));
const ORDER = ['material.js', 'core.js', 'touch.js', 'band.js', 'cues.js', 'start.js'], KIND = { 'core.js': '仕組み', 'touch.js': '仕組み', 'start.js': '仕組み', 'material.js': 'このゲーム専用', 'band.js': 'このゲーム専用', 'cues.js': 'このゲーム専用' }, files = ORDER.filter(f => fs.existsSync(path.join(ROOT, 'js/snd', f)));
const parts = Object.fromEntries(files.map(f => [f, { '分け方': KIND[f], ...three([read(f)]), ...(ts && { '注釈を除いた gzip': gz(bare(read(f))) }) }])), of = k => three(files.filter(f => KIND[f] === k).map(read)), total = three(files.map(read));
const own = { '部品': parts, '仕組み（使い回せる）': of('仕組み'), 'このゲーム専用': of('このゲーム専用'), '合計（1つずつ gzip して足す。合否はこれ）': total, '別の数え方：つないでから': three([Buffer.concat(files.map(read))]), ...(ts && { '配る形（注釈を抜いて1つにまとめる）': three([Buffer.concat(files.map(f => bare(read(f))))]) }), '足りない部品': ORDER.filter(f => !files.includes(f)) };

/* 2 自分の音を書き出して、圧縮した音のファイルにする。残響と左右は鳴らす時に付けられるので、含めない */
const o = await open('preview.html'); await o.page.route('**/size.html', r => r.fulfill({ contentType: 'text/html', body: '<!doctype html><script src="js/snd/material.js"></script><script src="js/snd/core.js"></script>' })); await o.page.goto(o.url + 'size.html');
const list = await o.page.evaluate(async () => {
  const SR = 48000, out = [];
  for (const mat in MATERIAL) { const [lo, len, home] = MATERIAL[mat].walk; for (let d = lo; d < lo + len; d++) for (let take = 0; take < 3; take++) {
    const c = new OfflineAudioContext(1, SR * 5, SR); Snd.build(c, null, { wet: 0 }); const h = Snd.strike({ mat, t: 0, f: Snd.freq(d), deg: d, seed: take * 97 + d + 1 }), x = (await c.startRendering()).getChannelData(0);
    let pk = 0; for (const v of x) pk = Math.max(pk, Math.abs(v)); let n = Math.min(x.length, Math.ceil(h.end * SR)); while (n > 480 && Math.abs(x[n - 1]) < pk * .001) n--;           // 山から −60dB より下のしっぽは切る
    const i16 = new Int16Array(n); for (let i = 0; i < n; i++) i16[i] = x[i] * 32767 * Math.min(1, i / 8) * Math.min(1, (n - i) / 240); let s = ''; const u = new Uint8Array(i16.buffer); for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192));
    out.push({ mat, d, take, home: d === home, n, pcm: btoa(s) });
  } } return out; });
await o.close();
const FF = { 'Opus 48kbps': ['opus', '-c:a', 'libopus', '-b:a', '48k'], 'AAC 64kbps': ['m4a', '-c:a', 'aac', '-b:a', '64k', '-movflags', '+faststart'] };
const enc = (name, pcm, [ext, ...a]) => { const raw = path.join(TMP, name + '.pcm'), f = path.join(TMP, name + '.' + ext); fs.writeFileSync(raw, pcm); execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 's16le', '-ar', '48000', '-ac', '1', '-i', raw, '-map_metadata', '-1', ...a, f]); return fs.statSync(f).size; };
for (const s of list) { s.buf = Buffer.from(s.pcm, 'base64'); delete s.pcm; }
const sets = { '素材×音階の段×録り直し3つ': list, '素材×音階の段（録り直しなし）': list.filter(s => s.take === 0), '素材ごとに1つずつ（高さは再生の速さで変える）': list.filter(s => s.take === 0 && s.home) }, rec = {};
for (const k in sets) { const L = sets[k], sec = L.reduce((a, s) => a + s.n, 0) / 48000; rec[k] = { 'ファイルの数': L.length, '合計の秒': +sec.toFixed(1), 'ほどいた時のメモリ(MB)': +(sec * 48000 * 4 / 1048576).toFixed(1) }; for (const f in FF) rec[k][f] = L.reduce((a, s) => a + (s[f] ??= enc(s.mat + s.d + '_' + s.take, s.buf, FF[f])), 0); rec[k]['1つのファイルにつないだ Opus'] = enc('all' + L.length, Buffer.concat(L.map(s => s.buf)), FF['Opus 48kbps']); }

/* 3 */
const git = f => execFileSync('git', ['--git-dir=' + REFS, 'show', 'claude/festive-knuth-knl7xn:opus56-burn-wave2/trials/audio/o06/js/' + f], { maxBuffer: 1e8 }), P = f => three([git(f)]);
const plink = { 'snd/core.js（始まり・出口）': P('snd/core.js'), 'snd/sfx.js（焼く・鳴らす・連打の抑え）': P('snd/sfx.js'), '仕組みの合計': three([git('snd/core.js'), git('snd/sfx.js')]), 'sound.js（音の表と窓口）': P('sound.js'), 'BGM（compose.js と bgm.js）': three([git('snd/compose.js'), git('snd/bgm.js')]), '全部の合計': three(['snd/core.js', 'snd/sfx.js', 'snd/compose.js', 'snd/bgm.js', 'sound.js'].map(git)) };

/* 4 */
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]), code = (d, re) => walk(d).filter(f => re.test(f)).map(f => fs.readFileSync(f)), T = '/home/user/k33bz/timbre/', SS = '/home/user/jason-chao/sensory-sound/';
const third = { '注': '公開されているソースをそのまま gzip しただけ。実行も組み立てもしていない。sensory-sound は型つき（TypeScript）のまま', 'Timbre 共通の仕組み src/core（声を除く）': three(walk(T + 'src/core').filter(f => f.endsWith('.js') && !/speech|phonetics|voices/.test(f)).map(f => fs.readFileSync(f))), 'Timbre 音の表 src/sounds（360音）': three(code(T + 'src/sounds', /\.js$/)), 'Timbre 全部入りの1ファイル dist/timbre.html': three([fs.readFileSync(T + 'dist/timbre.html')]), 'Timbre 木と紙の組 src/themes/wood-and-paper.js': three([fs.readFileSync(T + 'src/themes/wood-and-paper.js')]), 'sensory-sound 全部 src/*.ts': three(code(SS + 'src', /\.ts$/)), 'sensory-sound 音の組み立て engine.ts': three([fs.readFileSync(SS + 'src/engine.ts')]) };

const out = { '測った時刻': new Date().toISOString(), '合格の線': 'gzip の合計 15360 バイト以内', '合否': own['足りない部品'].length ? '部品が足りない' : total.gzip <= 15360 ? '合格' : '不合格', '自作': own, '同じ音を録音ファイルにした場合（バイト）': rec, '先行試行の plinkfx 方式': plink, '第三者の公開物': third };
fs.writeFileSync(path.join(ROOT, 'results/size.json'), JSON.stringify(out, null, 1)); console.log(JSON.stringify(out, null, 1));
