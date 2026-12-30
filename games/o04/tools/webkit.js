/* Safari と同じ系統のエンジン（WebKitGTK）で本当に動くかの検査。 Xvfb と webkit2gtk-driver が要る。
   apt-get install -y webkit2gtk-driver && xvfb-run -a node tools/webkit.js [出力png] [操作する秒] */
const T = require('./shot.js'), { spawn } = require('child_process'), fs = require('fs'), PORT = 4500 + process.pid % 400, OUT = process.argv[2], SEC = +process.argv[3] || 25;
const call = async (m, p, b) => { const r = await fetch(`http://127.0.0.1:${PORT}${p}`, { method: m, body: b === undefined ? undefined : JSON.stringify(b), headers: { 'content-type': 'application/json' } }), j = await r.json(); if (j.value && j.value.error) throw new Error(m + ' ' + p + ' ' + JSON.stringify(j.value).slice(0, 400)); return j.value; };
const wait = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const s = await T.serve(), d = spawn('WebKitWebDriver', ['--port=' + PORT], { stdio: ['ignore', 'inherit', 'inherit'], env: { ...process.env, LIBGL_ALWAYS_SOFTWARE: '1', LP_NATIVE_VECTOR_WIDTH: '128', GALLIUM_OVERRIDE_CPU_CAPS: 'sse4.1' /* 仮想マシンのCPUにない命令で llvmpipe が落ちるのを避ける */ } }); let id;
  try {
    for (let i = 0; i < 40; i++) { try { await call('GET', '/status'); break; } catch (e) { await wait(150); } }
    id = (await call('POST', '/session', { capabilities: { alwaysMatch: { 'webkitgtk:browserOptions': { binary: '/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser', args: ['--automation'] } } } })).sessionId; const S = '/session/' + id, js = (f, ...a) => call('POST', S + '/execute/sync', { script: `return (${f}).apply(null, arguments)`, args: a });
    await call('POST', S + '/window/rect', { width: 1194, height: 900 }).catch(() => {}); await call('POST', S + '/url', { url: `http://localhost:${s.address().port}/index.html?keep` }); await wait(1500);
    console.log(await js(() => { const c = document.createElement('canvas').getContext('webgl2'), e = c && c.getExtension('WEBGL_debug_renderer_info'); return [navigator.userAgent, 'WebGL2 ' + !!c, c && e ? c.getParameter(e.UNMASKED_RENDERER_WEBGL) : '', '起動 ' + !!window.O04, innerWidth + '×' + innerHeight].join('\n'); }));
    const boot = await js(() => { if (!window.O04) return null; window.errs = []; addEventListener('error', e => errs.push(e.message)); return { フレーム: O04.S.frames, GLエラー: O04.g.gl.getError() }; }); console.log(JSON.stringify(boot)); if (!boot) throw new Error('起動しない');
    /* 本物の入力（ドライバーが OS 側から入れるポインター）でつつく・ひっぱる */
    const end = Date.now() + SEC*1000; let n = 0, kind = 'touch';
    while (Date.now() < end) { const q = await js(k => { const l = O04.fruits.filter(f => f.on); if (!l.length) return [innerWidth/2, innerHeight/2]; const p = O04.g.project(l[k % l.length].s.m); return [p[0], p[1]]; }, n >> 2), mv = n % 3 === 2, a = [{ type: 'pointerMove', duration: 0, x: q[0]|0, y: q[1]|0 }, { type: 'pointerDown', button: 0 }, { type: 'pause', duration: 60 }]; if (mv) a.push({ type: 'pointerMove', duration: 250, x: q[0] + 90 | 0, y: q[1] - 50 | 0 }); a.push({ type: 'pointerUp', button: 0 });
      try { await call('POST', S + '/actions', { actions: [{ type: 'pointer', id: 'f', parameters: { pointerType: kind }, actions: a }] }); n++; } catch (e) { if (kind === 'touch') { console.log('（このドライバーは touch を入れられないので mouse で）'); kind = 'mouse'; } else throw e; } }
    console.log('操作', n, '回（' + kind + '）', JSON.stringify(await js(() => ({ フレーム: O04.S.frames, 触れた: !!O04.S.touched, 育ち: O04.fruits.slice(0,7).map(f => +f.G.toFixed(2)), 割れた: O04.S.split, 残った指: O04.ptrs.size, NaN: O04.fruits.some(f => f.on && !isFinite(f.s.m[0])), 音: SND.ac && SND.ac.state, GLエラー: O04.g.gl.getError(), エラー: errs }))));
    const shot = async k => { if (OUT) { await wait(120); fs.writeFileSync(OUT.replace('.png', k + '.png'), Buffer.from(await call('GET', S + '/screenshot'), 'base64')); } }; await shot('1');
    /* 山場と夜のおまつりは時間を手で進めて見る。ついでに計算時間も測る（描画は含まない） */
    console.log('計算時間', JSON.stringify(await js(() => { O04.manual = true; const T = [], u = n => { const l = []; for (let i = 0; i < n; i++) { const a = performance.now(); O04.update(1/60); l.push(performance.now() - a); } T.push([l.reduce((a, b) => a + b)/n, Math.max(...l)].map(v => +v.toFixed(1))); }; window.U = n => { for (let i = 0; i < n; i++) O04.update(1/60); };
      U(300); O04.fruits.slice(0,7).forEach((f, i) => { if (!f.on) O04.sprout(f, 0); f.mix = [[1,0,0],[0,1,0],[0,0,1],[1,1,0],[1,0,1],[1,1,1],[0,1,1]][i]; f.G = 1; f.ripe = f.seen = true; f.s.St = O04.size(f, 1); }); U(60); u(120); O04.ignite(O04.fruits[5]); u(62); O04.draw(); return { '静か 平均・最大ms': T[0], '7連鎖 平均・最大ms': T[1], グミ: O04.gums.length, GLエラー: O04.g.gl.getError() }; }))); await shot('2');
    console.log('おまつり', JSON.stringify(await js(() => { U(240); O04.S.count = 12; O04.S.pend = true; O04.festival(); U(600); const a = O04.fruits[7].on, f = O04.fruits[7]; f.G = 1; f.ripe = true; f.s.St = O04.size(f, 1); U(90); O04.ignite(f); U(190); O04.draw(); return { 大すいか: a, 場面: O04.S.fest, グミ: O04.gums.length, GLエラー: O04.g.gl.getError(), エラー: errs }; }))); await shot('3');
  } catch (e) { console.error('NG', e.message); process.exitCode = 1; }
  if (id) await call('DELETE', '/session/' + id).catch(() => {}); d.kill(); s.close();
})();
