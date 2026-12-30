// 測定の土台。ゲームより先にページへ差し込む（ゲームのファイルは書き換えない）。
//  1. 時計を仮想にする：1コマ = 1/60秒。待ち時間なしで次のコマへ進める
//  2. 乱数の種をそろえる：同じ種なら毎回まったく同じ展開になる
//  3. 描画命令と音を止める：計算だけを速く進める（撮影のときだけ描画を戻す）
//  4. ボットの指を、本物と同じ pointerdown / move / up としてゲームに届ける
(() => {
  const real = { setTimeout: window.setTimeout.bind(window), now: performance.now.bind(performance) };
  const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const cfg = window.__BOT_CFG || { gameSeed: 1, botSeed: 1 };
  const errors = [];
  const guard = (f, ...a) => { try { return f(...a); } catch (e) { errors.push(String(e && e.stack || e).slice(0, 400)); } };

  // ---- 乱数 ----
  Math.random = mulberry(cfg.gameSeed * 7919 + 17);

  // ---- 仮想の時計 ----
  const STEP = 1000 / 60, clock = { n: 0, now: 0, raf: [], timers: [], id: 1 }, epoch = 1.8e12;
  window.requestAnimationFrame = f => { const id = clock.id++; clock.raf.push([id, f]); return id; };
  window.cancelAnimationFrame = id => { clock.raf = clock.raf.filter(q => q[0] !== id); };
  const timer = (f, ms, every, a) => { const id = clock.id++, w = Math.max(0, +ms || 0); clock.timers.push({ id, at: clock.now + w, every: every ? Math.max(1, w) : 0, f, a }); return id; };
  window.setTimeout = (f, ms, ...a) => timer(f, ms, false, a);
  window.setInterval = (f, ms, ...a) => timer(f, ms, true, a);
  window.clearTimeout = window.clearInterval = id => { clock.timers = clock.timers.filter(t => t.id !== id); };
  performance.now = () => clock.now; Date.now = () => epoch + clock.now;
  async function frame() {
    clock.n++; clock.now = clock.n * STEP;
    for (;;) {
      let k = -1; for (let i = 0; i < clock.timers.length; i++) if (clock.timers[i].at <= clock.now && (k < 0 || clock.timers[i].at < clock.timers[k].at)) k = i;
      if (k < 0) break; const t = clock.timers[k]; if (t.every) t.at += t.every; else clock.timers.splice(k, 1); if (typeof t.f === 'function') guard(t.f, ...t.a); await null;
    }
    const q = clock.raf; clock.raf = []; for (const [, f] of q) guard(f, clock.now);
    await null;
  }

  // ---- 描画と音を止める ----
  const DRAW = ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced', 'clear', 'blitFramebuffer', 'generateMipmap'], gls = [];
  const getContext = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (type, o) { const gl = getContext.call(this, type, o); if (gl && /webgl/.test(type) && !gls.includes(gl)) { gls.push(gl); if (!cfg.photo) hush(gl); } return gl; };
  const mute = (gl, on) => { for (const k of DRAW) if (on) gl[k] = () => {}; else delete gl[k]; };
  // 測定の回は、描画の窓口をはじめから空にする：値を返さない命令は何もせず、確かめの問い合わせには「問題なし」と答える
  const hush = gl => {
    for (const k in gl) { let f; try { f = gl[k]; } catch (_) { continue; } if (typeof f === 'function' && !/^(get|is|check|create|fence|client|read)/.test(k)) gl[k] = () => {}; }
    gl.getProgramParameter = (p, n) => n === gl.LINK_STATUS || n === gl.VALIDATE_STATUS ? true : 0; gl.getShaderParameter = () => true; gl.getShaderInfoLog = gl.getProgramInfoLog = () => ''; gl.checkFramebufferStatus = () => gl.FRAMEBUFFER_COMPLETE; gl.getError = () => 0;
  };
  window.AudioContext = undefined; window.webkitAudioContext = undefined;

  // ---- 指 ----
  const hand = { down: false, x: 0, y: 0, el: null, id: 10, taps: 0, held: 0, path: 0 };
  function send(type, x, y) {
    if (type === 'pointerdown') { hand.id++; hand.el = document.elementFromPoint(x, y) || document.body; }
    hand.el.dispatchEvent(new PointerEvent(type, { pointerId: hand.id, pointerType: 'touch', isPrimary: true, clientX: x, clientY: y, screenX: x, screenY: y, button: type === 'pointermove' ? -1 : 0, buttons: type === 'pointerup' ? 0 : 1, pressure: type === 'pointerup' ? 0 : .5, width: 32, height: 32, bubbles: true, cancelable: true, composed: true }));
  }
  function applyHand(c) { // c = {x, y} なら押している、null なら離している
    if (c) {
      const x = Math.min(innerWidth - 1, Math.max(0, Math.round(c.x))), y = Math.min(innerHeight - 1, Math.max(0, Math.round(c.y)));
      if (!hand.down) { hand.down = true; hand.x = x; hand.y = y; hand.taps++; send('pointerdown', x, y); }
      else if (x !== hand.x || y !== hand.y) { hand.path += Math.hypot(x - hand.x, y - hand.y); hand.x = x; hand.y = y; send('pointermove', x, y); }
      hand.held++; return [x, y];
    }
    if (hand.down) { hand.down = false; send('pointerup', hand.x, hand.y); }
    return 0;
  }

  // 最終状態の指紋。1つでも値が違えば別の文字列になる
  const hash = o => { const s = JSON.stringify(o); let a = 0x811c9dc5, b = 0x1000193; for (let i = 0; i < s.length; i++) { a = Math.imul(a ^ s.charCodeAt(i), 16777619); b = Math.imul(b + s.charCodeAt(i), 2654435761) ^ (b >>> 13); } return (a >>> 0).toString(16).padStart(8, '0') + (b >>> 0).toString(16).padStart(8, '0'); };

  // ---- 1回ぶんの遊び ----
  async function boot(game) {
    for (let i = 0; !game.ready(); i++) { if (i > 60000) throw new Error('ゲームが始まらない ' + errors.join(' | ')); await frame(); if (i % 4 === 0) await new Promise(r => real.setTimeout(r, 0)); }
    if (cfg.photo) for (const gl of gls) mute(gl, true); // 撮影の回は、起動時の下ごしらえ（雲の絵など）だけは描いておく
  }
  async function run() {
    const game = window.__ADAPTER, t0 = real.now(); await boot(game); game.start(cfg, mulberry); const t1 = real.now();
    const ctx = { rnd: mulberry(cfg.botSeed * 104729 + 3), W: innerWidth, H: innerHeight, period: Math.round(60 / (cfg.rate || 4)), press: 5, game, log: cfg.log, hand };
    const bot = window.__BOTS[cfg.bot](ctx), series = [], log = cfg.keepLog ? [] : null, N = Math.round(cfg.secs * 60);
    for (let f = 1; f <= N; f++) {
      const c = bot.next().value || null, p = applyHand(c); if (log) log.push(p);
      await frame(); game.onFrame(f / 60); if (f % 60 === 0) series.push(game.metrics());
      if (f % 3600 === 0) await new Promise(r => real.setTimeout(r, 0));
    }
    return { metrics: game.metrics(), print: hash(game.print()), series, hand: { taps: hand.taps, held: +(hand.held / 60).toFixed(1), path: Math.round(hand.path) }, touched: game.touched || null, log, errors, ms: { boot: Math.round(t1 - t0), play: Math.round(real.now() - t1) } };
  }
  async function shot(q = .9) { // いまの画面を1枚描いて画像にする（cfg.photo の回だけ）
    for (const gl of gls) mute(gl, false); await frame(); await frame(); const u = document.querySelector('canvas').toDataURL('image/jpeg', q); for (const gl of gls) mute(gl, true); return u;
  }
  window.__HARNESS = { run, shot, frame, boot, clock, hand, applyHand, errors, mulberry, cfg };
})();
