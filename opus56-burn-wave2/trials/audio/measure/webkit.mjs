// Safari と同じ WebKit で、音の始まり方と実際に出た音を確かめる：node measure/webkit.mjs [録音の置き場所]
// 用意：Xvfb（DISPLAY=:77）、pulseaudio（pactl unload-module module-suspend-on-idle で休ませない）、WebKitWebDriver --port=4777 を先に動かしておく。音は pulseaudio の出口を録って確かめる。
// 指の入力は WebKitGTK のドライバーでは出せないので、ここではマウスのクリックで見る（指の順番は unlock.mjs の「iOS の規則」で見る）。
import { serve, save } from './lib.mjs'; import { spawn } from 'child_process'; import fs from 'fs';
const srv = await serve(), W = 'http://127.0.0.1:4777', all = {}, wait = ms => new Promise(r => setTimeout(r, ms));
const rq = async (m, p, b) => { const j = await (await fetch(W + p, { method: m, body: b && JSON.stringify(b) })).json(); if (j.value && j.value.error) throw new Error(p + ' ' + j.value.message); return j.value; };
for (const v of ['o06', 'base']) {
  const s = await rq('POST', '/session', { capabilities: { alwaysMatch: { 'webkitgtk:browserOptions': { binary: '/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser', args: ['--automation'] } } } }), P = '/session/' + s.sessionId, js = c => rq('POST', P + '/execute/sync', { script: c, args: [] });
  const click = (x, y) => rq('POST', P + '/actions', { actions: [{ type: 'pointer', id: 'm', parameters: { pointerType: 'mouse' }, actions: [{ type: 'pointerMove', duration: 0, x, y }, { type: 'pointerDown', button: 0 }, { type: 'pause', duration: 80 }, { type: 'pointerUp', button: 0 }] }] });
  try {
    await rq('POST', P + '/url', { url: `${srv.url}/${v}/index.html?seed=11&scale=.15` }); for (let i = 0; i < 40 && !(await js('return !!(window.__game && __game.ready())')); i++) await wait(500);
    const r = { WebKit: s.capabilities.browserVersion }; await js('window.__err = []; addEventListener("error", e => __err.push(e.message)); window.__probe = new AudioContext(); __probe.resume(); Render.draw = () => {};'); await wait(800);
    r['操作なしで始めようとした時（制限が効いている印）'] = await js('return __probe.state'); r['操作の前にゲームが AudioContext を作ったか'] = await js('return !!Sound.ctx'); if (v === 'o06') r['裏方（Worker）で焼けた音'] = await js('return Object.keys(Sfx.bank).filter(n => Sfx.bank[n].takes.length).length + "/" + Object.keys(Sfx.bank).length');
    const pcm = [], rec = spawn('parec', ['-d', '@DEFAULT_MONITOR@', '--format=s16le', '--rate=48000', '--channels=1', '--latency-msec=20']); rec.stdout.on('data', d => pcm.push([Date.now(), d])); await wait(1500);
    const spot = await js('const c = Game.cells.filter(c => Math.abs(c.sx - innerWidth / 2) < 150 && c.sy > innerHeight * .6)[0]; return [Math.round(c.sx), Math.round(c.sy)];'), T = Date.now(); await click(...spot); await wait(5000);
    r['クリックのあとの状態'] = await js('return Sound.ctx.state'); r['音の時計が進んだ秒'] = +(await js('return Sound.ctx.currentTime')).toFixed(1);
    const lv = (a, b) => { let s = 0, n = 0; for (const [t, d] of pcm) if (t >= T + a && t < T + b) for (let i = 0; i + 1 < d.length; i += 2) { s += (d.readInt16LE(i) / 32768) ** 2; n++; } return n ? Math.round(10 * Math.log10(s / n + 1e-10)) : null; }; r['クリックの前に出ていた音(dB)'] = lv(-1200, -100); r['クリックのあとに出た音(dB)'] = lv(200, 3000);
    await js('Object.defineProperty(document, "hidden", { configurable: true, get: () => true }); document.dispatchEvent(new Event("visibilitychange"));'); await wait(700); r['隠れた時'] = await js('return Sound.ctx.state'); const q = Date.now() - T; await wait(700); r['隠れている間に出た音(dB)'] = lv(q, q + 600);
    await js('Object.defineProperty(document, "hidden", { configurable: true, get: () => false }); document.dispatchEvent(new Event("visibilitychange"));'); await wait(500); r['戻った時'] = await js('return Sound.ctx.state'); await click(spot[0] + 60, spot[1]); await wait(400); r['戻って1回クリック'] = await js('return Sound.ctx.state'); r['エラー'] = await js('return __err');
    rec.kill(); if (process.argv[2]) fs.writeFileSync(`${process.argv[2]}/webkit-${v}.s16`, Buffer.concat(pcm.map(p => p[1]))); all[v === 'o06' ? '改良版' : '元の版'] = r;
  } finally { await rq('DELETE', P).catch(() => {}); }
}
console.log(JSON.stringify(all, null, 1)); save('unlock-webkit.json', all); srv.close(); process.exit();
