// 問い2の前半：音楽の仕組み（compose / tone / music）の大きさと、同じ音楽を音声ファイルで持つ場合の大きさ。
// 使い方：node measure/size.mjs            … 1回は40秒ほどで切り上げる。「残り」が 0 になるまでくり返す（3つのファイルが変わっていれば、最初から録り直す）
//         node measure/size.mjs --long   … 9本のパートも8周ぶん録る（長い。付けなければ、1周ぶんからの見積もりを書く）
//         node measure/size.mjs --code     … プログラムの大きさだけ
// 音声の一時ファイルは DITTY_TMP（なければ OS の一時フォルダ）に作り、終わったら消す。1本測るごとに ditty-size-raw.json へ書きためるので、途中で止まっても続きから測れる。
import { readFileSync, writeFileSync, appendFileSync, statSync, mkdtempSync, rmSync, existsSync } from 'fs'; import { gzipSync, brotliCompressSync, constants as Z } from 'zlib'; import { createHash } from 'crypto'; import { execFileSync, execFile } from 'child_process'; import { tmpdir } from 'os'; import { join } from 'path'; import vm from 'vm';
import { ROOT, save } from './lib.mjs'; import { serve, chromium } from './browser.mjs';
const FILES = ['compose', 'tone', 'music'], ESBUILD = 'esbuild@0.28.2', CODE_ONLY = process.argv.includes('--code'), BUDGET = 40000;
const SEED = 1, LEVEL = 2, LAPS = 8, LINE_KB = 30, r1 = x => Math.round(x * 10) / 10, KB = b => r1(b / 1024);
const src = n => readFileSync(ROOT + `game/js/${n}.js`), sha = () => Object.fromEntries(FILES.map(n => [n + '.js', createHash('sha256').update(src(n)).digest('hex')])), sha0 = sha();
const STORE = join(process.env.DITTY_TMP || tmpdir(), 'ditty-size-raw.json'), T = mkdtempSync(join(process.env.DITTY_TMP || tmpdir(), 'ditty-size-'));

// ---- 1. プログラムの大きさ ----
const pack = b => ({ raw: b.length, gzip: gzipSync(b, { level: 9 }).length, brotli: brotliCompressSync(b, { params: { [Z.BROTLI_PARAM_QUALITY]: 11, [Z.BROTLI_PARAM_MODE]: Z.BROTLI_MODE_TEXT } }).length });
const sum = o => Object.values(o).reduce((a, x) => ({ raw: a.raw + x.raw, gzip: a.gzip + x.gzip, brotli: a.brotli + x.brotli }), { raw: 0, gzip: 0, brotli: 0 });
let how = `npx ${ESBUILD} --minify`; const min = {};
// 行の頭の空白・空行・行まるごとの注釈だけを除く、確実に安全な縮め方（esbuild が取れない時）
const simple = s => s.split('\n').map(l => l.trim()).filter(l => l && !l.startsWith('//')).join('\n');
for (const n of FILES) { try { if (how.startsWith('npx')) min[n] = execFileSync('npx', ['--yes', ESBUILD, '--minify', '--charset=utf8'], { input: src(n), cwd: T, stdio: ['pipe', 'pipe', 'ignore'], timeout: 40000 }); } catch { how = '簡単な縮め方（行頭の空白・空行・行まるごとの注釈を除くだけ。esbuild は取れなかった）'; } }
if (!how.startsWith('npx')) for (const n of FILES) min[n] = Buffer.from(simple(src(n).toString()));
// 縮めても同じ音楽になるか：別々の部屋で動かして、譜面と波形を比べる
const room = get => { const c = vm.createContext({ performance, console }); for (const n of ['compose', 'tone']) vm.runInContext(get(n).toString(), c); return c; };
const digest = c => vm.runInContext(`(() => { const s = []; for (let l = 0; l < 5; l++) for (const n of [0, 1, 7]) s.push(JSON.stringify(Compose.song(3, l).pass(n).ev)); const w = []; for (const t of Tone.tasks.slice(0, 20)) { let a = 0; for (const x of t.make()) a = Math.imul(a ^ x * 1e6 | 0, 16777619); w.push(a); } return s.join() + w.join(); })()`, c);
const same = digest(room(src)) === digest(room(n => min[n]));
const code = { files: Object.fromEntries(FILES.map(n => [n + '.js', { plain: pack(src(n)), min: pack(min[n]) }])), minifier: how, sameOutputAfterMinify: same };
code.total = { plain: sum(Object.fromEntries(FILES.map(n => [n, pack(src(n))]))), min: sum(Object.fromEntries(FILES.map(n => [n, pack(min[n])]))) };
code.oneFile = { plain: pack(Buffer.concat(FILES.map(src))), min: pack(Buffer.concat(FILES.map(n => min[n]))) }; // 3つを1つにつなげて配る場合

// ---- 2. 音声ファイルで持つ場合 ----
const run = (cmd, a) => new Promise((ok, ng) => execFile(cmd, a, { maxBuffer: 1 << 26 }, (e, so, se) => e ? ng(new Error(`${cmd}: ${e.signal || e.code} ${se.slice(-400)}`)) : ok(so)));
const FORMS = { opus64k: ['-c:a', 'libopus', '-b:a', '64k', 'opus'], opus96k: ['-c:a', 'libopus', '-b:a', '96k', 'opus'], aac128k: ['-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', 'm4a'], opus32kMono: ['-ac', '1', '-c:a', 'libopus', '-b:a', '32k', 'opus'] };
async function encode(wav, forms) { const o = {}; for (const f of forms) { const a = FORMS[f], out = wav.replace('.wav', `.${f}.${a.at(-1)}`); await run('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', '-i', wav, ...a.slice(0, -1), out]); o[f] = statSync(out).size; rmSync(out); } return o; }
// ページで録音し、16ビットにして少しずつ運ぶ。only＝そのパートだけを鳴らす（譜面と音量は9匹そろった時のまま）
async function record(b, url, name, passes, only) {
  const p = await b.newPage(); await p.goto(url + '/bare');
  const m = await p.evaluate(async ([seed, level, passes, only]) => {
    if (only) { const song = Compose.song; Compose.song = (...a) => { const s = song(...a), pass = s.pass; return { ...s, pass: (n, o) => { const r = pass(n, o); return { ...r, ev: r.ev.filter(e => e.p === only) }; } }; }; }
    const x = await Music.offline({ seed, level, passes }), [L, R] = x.channels, n = L.length, w = window.__pcm = new Int16Array(n * 2); let pk = 0; for (let i = 0; i < n; i++) { w[i * 2] = Math.max(-1, Math.min(1, L[i])) * 32767; w[i * 2 + 1] = Math.max(-1, Math.min(1, R[i])) * 32767; pk = Math.max(pk, Math.abs(L[i])); }
    return { seconds: x.total, rate: x.rate, bytes: w.byteLength, notes: x.mark.length, peak: pk };
  }, [SEED, LEVEL, passes, only]);
  const f = join(T, name + '.wav'), h = Buffer.alloc(44); h.write('RIFF', 0); h.writeUInt32LE(36 + m.bytes, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(m.rate, 24); h.writeUInt32LE(m.rate * 4, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(m.bytes, 40); writeFileSync(f, h);
  const STEP = 6e6; for (let at = 0; at < m.bytes; at += STEP) { const s = await p.evaluate(([at, n]) => { const u = new Uint8Array(window.__pcm.buffer, at, Math.min(n, window.__pcm.byteLength - at)); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode.apply(null, u.subarray(i, i + 32768)); return btoa(s); }, [at, STEP]); appendFileSync(f, Buffer.from(s, 'base64')); }
  await p.close(); if (m.peak < .01) throw new Error(name + ' が無音'); return { f, ...m };
}
const full = ['opus64k', 'opus96k', 'aac128k'], stem = [...full, 'opus32kMono'], one = [0], all = [...Array(LAPS).keys()];
async function audio(done) {
  const srv = await serve(), b = await chromium.launch(), p0 = await b.newPage(); await p0.goto(srv.url + '/bare'); const P = await p0.evaluate(() => Compose.PARTS); await p0.close();
  const want = [['mix1', one, null, full], ...P.map(x => ['stems1/' + x, one, x, stem]), ['mix8', all, null, full], ...(process.argv.includes('--long') ? P : []).map(x => ['stems8/' + x, all, x, stem])].filter(j => !done[j[0]]), end = Date.now() + BUDGET;
  const work = async () => { while (want.length && Date.now() < end) { const [name, passes, only, forms] = want.shift(), r = await record(b, srv.url, name.replace('/', '_'), passes, only); done[name] = { seconds: r1(r.seconds), notes: r.notes, wav16: statSync(r.f).size, ...await encode(r.f, forms) }; rmSync(r.f); if (JSON.stringify(sha()) !== JSON.stringify(sha0)) throw new Error('測っている間に compose / tone / music が書き換わった'); writeFileSync(STORE, JSON.stringify({ sha: sha0, files: done })); } };
  await Promise.all([work(), work()]); await b.close(); srv.close(); return { P, left: want.length };
}
const total = (files, k, P) => P.some(x => !files[k + '/' + x]) ? null : P.reduce((a, x) => { for (const f of ['wav16', ...stem]) a[f] = (a[f] || 0) + files[k + '/' + x][f]; return a; }, {});

const t0 = Date.now(), old = existsSync(STORE) ? JSON.parse(readFileSync(STORE)) : null, files = old && JSON.stringify(old.sha) === JSON.stringify(sha0) ? old.files : {}; let left = 0, au = null;
if (!CODE_ONLY) { const a = await audio(files); left = a.left; au = { sha256: sha0, source: { seed: SEED, level: LEVEL, animals: a.P.length, laps: { mix1: 1, mix8: LAPS, stems1: 1, stems8: LAPS }, tailSeconds: 1.5, encoder: (await run('ffmpeg', ['-version'])).split('\n')[0] }, left, files }; Object.assign(au, { stems1: total(files, 'stems1', a.P), stems8: total(files, 'stems8', a.P) }); }
rmSync(T, { recursive: true, force: true }); const unchanged = JSON.stringify(sha()) === JSON.stringify(sha0);
const g = code.total.plain.gzip, gm = code.total.min.gzip, ratio = b => Math.round(b / g);
const result = {
  question: '問い2（前半）：生成音楽の追加容量', measuredAt: new Date().toLocaleString('sv-SE', { timeZone: 'Asia/Tokyo' }) + ' JST', sha256: sha0, filesUnchangedDuringRun: unchanged,
  line: { gzipKB: LINE_KB, actualGzipKB: KB(g), minGzipKB: KB(gm), pass: g <= LINE_KB * 1024 },
  summary: files.mix1 && files.mix8 && au.stems1 && {
    note: 'KB は 1024 バイト。「倍」は、いま配っている形（縮めずに gzip）と比べた大きさ', codeKB: { raw: KB(code.total.plain.raw), gzip: KB(g), brotli: KB(code.total.plain.brotli), minRaw: KB(code.total.min.raw), minGzip: KB(gm), minBrotli: KB(code.total.min.brotli) },
    lap1: { seconds: files.mix1.seconds, opus64kKB: KB(files.mix1.opus64k), opus96kKB: KB(files.mix1.opus96k), aac128kKB: KB(files.mix1.aac128k), timesOpus64k: ratio(files.mix1.opus64k) },
    lap8: { seconds: files.mix8.seconds, opus64kKB: KB(files.mix8.opus64k), opus96kKB: KB(files.mix8.opus96k), aac128kKB: KB(files.mix8.aac128k), timesOpus64k: ratio(files.mix8.opus64k) },
    nineStems1: { opus32kMonoKB: KB(au.stems1.opus32kMono), opus64kKB: KB(au.stems1.opus64k), opus96kKB: KB(au.stems1.opus96k), aac128kKB: KB(au.stems1.aac128k), timesOpus32kMono: ratio(au.stems1.opus32kMono), timesOpus64k: ratio(au.stems1.opus64k) },
    nineStems8: au.stems8 && { opus32kMonoKB: KB(au.stems8.opus32kMono), opus64kKB: KB(au.stems8.opus64k), opus96kKB: KB(au.stems8.opus96k), aac128kKB: KB(au.stems8.aac128k), timesOpus32kMono: ratio(au.stems8.opus32kMono), timesOpus64k: ratio(au.stems8.opus64k) },
    nineStems8Estimate: au.stems8 ? undefined : (k => ({ how: '見積もり：9本×1周の実測に、まとめた録音の 8周÷1周 の比（Opus 64k）を掛けた', times: Math.round(k * 100) / 100, opus32kMonoKB: KB(au.stems1.opus32kMono * k), opus64kKB: KB(au.stems1.opus64k * k), aac128kKB: KB(au.stems1.aac128k * k), timesOpus64k: ratio(au.stems1.opus64k * k) }))(files.mix8.opus64k / files.mix1.opus64k)
  },
  code, audio: au,
  ditty: { version: '@simpllyf/ditty 0.6.0', minGzipKB: 17.5, minGzipFrom: '原典 README の記述「~17.5 KB min+gzip」（引用。こちらでは測っていない）', npmUnpackedBytes: 1044803, npmUnpackedFrom: 'npm の公開情報 dist.unpackedSize（型定義・ソースマップなど、遊ぶ人には届かないものを含む）', note: '原典は楽器約20種・音階約20種・7つの様式を持つ汎用の部品。こちらは1つのゲーム用なので、同じ働きの大きさ比べではない' },
  limits: ['音声ファイルは1曲ぶん。ゲームは音楽会ごとに別の種で別の曲を作るので、音声ファイルなら曲の数だけ倍になる', '9本のパートは、9匹そろった時の譜面をパートごとに録ったもの。動物が少ない時の代役（うさぎの左手、歌い手の交代）は含まないので、音声ファイル側に少し有利', 'Opus・AAC は可変の割り当てなので、曲が変われば数%動く', '合わせて鳴らす・切り替えるためのプログラムは、音声ファイル側の大きさに含めていない', 'gzip は level 9、brotli は 11。配信する側の設定で数%変わる'],
  tookSeconds: r1((Date.now() - t0) / 1000)
};
save('size.json', result); console.log(JSON.stringify({ line: result.line, summary: result.summary, same, unchanged: result.filesUnchangedDuringRun, 残り: left, took: result.tookSeconds }, null, 1));
