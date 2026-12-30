'use strict';
// 音の土台：AudioContext を1つだけ持ち、始め方・止め方・最後の出口をまとめる。ゲームによらず使い回せる。
//   Core.arm()       … 聞き耳を立てる。操作があるまで AudioContext は作らない
//   Core.ready()     … 鳴らせる時だけ ctx を返す
//   Core.build(ctx)  … 配線だけを作る（音量測定の OfflineAudioContext 用）
const Core = (() => {
  // ブラウザが「人の操作」と認めるもの。指の場合は、触れた時ではなく離した時（pointerup / touchend）に認められる
  const EVENTS = ['pointerdown', 'pointerup', 'mousedown', 'touchend', 'click', 'keydown'];
  let ctx = null, armed = false, sleeping = false, was = '';
  const bus = {}, onBuild = [], onRun = [], opt = { tone: 5200, room: 2.2, roomGain: .4 };

  function build(c) {
    ctx = c; const out = ctx.createGain(), lp = ctx.createBiquadFilter(), lim = ctx.createWaveShaper();
    lp.type = 'lowpass'; lp.frequency.value = opt.tone; lp.Q.value = .3;
    lim.curve = Float32Array.from({ length: 1025 }, (_, i) => { const x = i / 512 - 1, a = Math.abs(x); return Math.sign(x) * (a < .5 ? a : .5 + .4 * Math.tanh((a - .5) / .4)); }); // 安全弁：−6dB を超えた所だけ丸める。圧縮器（DynamicsCompressor）は自動で音量を持ち上げるので使わない
    out.connect(lp); lp.connect(lim); lim.connect(ctx.destination); bus.out = out;
    const rev = ctx.createConvolver(), rg = ctx.createGain(), n = ctx.sampleRate * opt.room | 0, b = ctx.createBuffer(2, n, ctx.sampleRate); let s = 5; // 雪にくるまれた部屋
    for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); let y = 0; for (let i = 0; i < n; i++) { const t = i / n; s = (s * 16807) % 2147483647; y += (s / 1073741823.5 - 1 - y) * (.55 - .47 * t); d[i] = y * (1 - t) ** 3.4 * Math.min(1, i / 700); } }
    rev.buffer = b; rg.gain.value = opt.roomGain; rev.connect(rg); rg.connect(out); bus.rev = rev;
    for (const f of onBuild) f(ctx);
  }
  function poke(e) { // 操作のたびに呼ばれる。もう鳴っていれば何もしない
    if (sleeping || (e && e.type === 'pointerdown' && e.pointerType === 'touch' && !(navigator.userActivation && navigator.userActivation.isActive))) return; // 指が触れただけでは、まだ許されないことがある（iOS）
    if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return; try { const c = new C({ latencyHint: 'interactive' }); c.onstatechange = changed; build(c); } catch (e) { ctx = null; return; } }
    if (ctx.state !== 'running') ctx.resume().then(changed, () => {}); // 'suspended' も、iOS の 'interrupted'（電話など）もここで起こす
  }
  function changed() { if (ctx.state === was) return; was = ctx.state; if (was === 'running') for (const f of onRun) f(); }
  return {
    bus, opt, build, poke,
    get ctx() { return ctx; },
    ready: () => ctx && (ctx.state === 'running' || ctx.startRendering) ? ctx : null,
    onBuild(f) { onBuild.push(f); if (ctx) f(ctx); }, onRun(f) { onRun.push(f); },
    arm() { if (armed) return; armed = true; for (const n of EVENTS) document.addEventListener(n, poke, { capture: true, passive: true }); }, // 外さない：中断のあと、次のタップで戻るため
    sleep() { sleeping = true; if (ctx && ctx.state === 'running') ctx.suspend().catch(() => {}); }, // 画面が隠れた
    wake() { sleeping = false; if (ctx && ctx.state !== 'running') ctx.resume().then(changed, () => {}); } // 戻れなければ、次の操作で poke が起こす
  };
})();
