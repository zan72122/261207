// node run.cjs scenes/s02.cjs --file 改修版.html --out 出力先 [--shards 4]
// 場面を4プロセスで分担して撮影し、frames を合成して一覧画像(sheet)と動画(mp4)を作る
const fs = require('fs'), path = require('path'), { spawn, spawnSync } = require('child_process');
const A = process.argv.slice(2), opt = (k, d) => { const i = A.indexOf('--' + k); return i < 0 ? d : A[i + 1] };
const scene = path.resolve(A[0]), file = path.resolve(opt('file')), out = path.resolve(opt('out')), N = +opt('shards', 4), me = process.env.P3SHARD;
const S = require(scene);
(async () => {
  if (me !== undefined) {
    const { open } = require('./cap.cjs'); const g = await open({ ...S.opts, file, out: out, shard: +me, shards: N });
    try { await S.run(g) } catch (e) { g.log.errors.push('SCENE: ' + e.stack); console.error(e) }
    if (+me === 0) { const st = await g.state().catch(() => null); fs.writeFileSync(path.join(out, 'log.json'), JSON.stringify({ scene: path.basename(scene), errors: g.log.errors, net: g.log.net, frames: g.n, fps: g.fps, marks: g.marks || [], final: st, series: g.series })) }
    else if (g.log.errors.length) fs.writeFileSync(path.join(out, 'err' + me + '.txt'), g.log.errors.join('\n'));
    await g.browser.close(); return;
  }
  fs.rmSync(path.join(out, 'frames'), { recursive: true, force: true }); fs.mkdirSync(path.join(out, 'frames'), { recursive: true });
  const t0 = Date.now();
  const rc = await Promise.all([...Array(N).keys()].map(i => new Promise(r => { const p = spawn('timeout', ['-k', '5', '560', path.join(__dirname, 'slot.sh'), 'node', __filename, ...A], { env: { ...process.env, P3SHARD: String(i) }, stdio: 'inherit' }); p.on('exit', r) })));
  const fr = fs.readdirSync(path.join(out, 'frames')).filter(f => f.endsWith('.jpg')).sort(), fps = S.opts.fps || 10;
  if (fr.length) {
    const P = f => path.join(out, 'frames', f);
    const v = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(fps), '-i', P('f%04d.jpg'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '23', '-vf', 'pad=ceil(iw/2)*2:ceil(ih/2)*2', path.join(out, 'clip.mp4')]); if (v.status) console.error(String(v.stderr));
    const max = S.sheet?.n || 16, ev = Math.max(1, Math.ceil(fr.length / max)), L = fr.filter((_, i) => i % ev === 0); const args = []; for (const f of L) args.push('-label', ((+f.slice(1, 5)) / fps).toFixed(1) + 's', P(f));
    spawnSync('montage', [...args, '-tile', (S.sheet?.cols || 4) + 'x', '-geometry', (S.sheet?.tw || 460) + 'x+4+4', '-background', '#222', '-fill', 'white', '-quality', '85', path.join(out, 'sheet.jpg')]);
  }
  console.log(JSON.stringify({ scene: path.basename(scene), out, frames: fr.length, rc, sec: Math.round((Date.now() - t0) / 1000) }));
})();
