/* 音の始まりと中断。iPad は、指を離した時にだけ音を許す（くわしくは DESIGN.md） */
var Start = (() => {
  'use strict';
  const KEEP = 600, ms = {}, clock = () => performance.now(), none = () => {};
  let ctx = null, opt = {}, armed = false, asleep = false, begun = false, fails = 0, kept = null, t0 = 0, watching = false;
  const running = () => !!ctx && ctx.state === 'running' && !asleep;

  function make() {
    const C = window.AudioContext || window.webkitAudioContext; if (!C || fails > 2) return;
    try { navigator.audioSession.type = 'playback'; } catch (e) { }   // 消音の設定でも鳴らす
    let c = null; const a = clock();
    try {
      c = new C({ latencyHint: 'interactive' }); const b = clock(); Snd.build(c, null, opt);
      ms.context = b - a; ms.build = clock() - b; ctx = c; c.onstatechange = changed;
    } catch (e) { fails++; if (c) c.close().catch(none); }
  }
  function kick() { ctx.resume().then(changed, none); }
  function halt() { return ctx.suspend().catch(none); }

  function poke(e) {
    if (asleep) { if (document.hidden) return; asleep = false; }
    if (e.type === 'pointerdown') {
      if (kept && clock() - kept.at > KEEP) kept = null;   // 前に触った時の音は、もう鳴らさない
      if (e.pointerType !== 'mouse' && !(navigator.userActivation && navigator.userActivation.isActive)) return;
    }
    if (running()) return watch();
    if (kept) kept.at = clock();   // 長押しは、離した時から数える
    t0 = clock(); if (!ctx) make(); if (ctx) kick();
  }
  // running のまま時計が止まっていたら、入れ直す
  function watch() {
    if (watching) return; watching = true; const c = ctx.currentTime;
    setTimeout(() => { watching = false; if (running() && ctx.currentTime === c) halt().then(() => asleep || kick()); }, 250);
  }
  function changed() {
    if (ctx.state !== 'running') return; if (asleep) return halt();
    if (!begun) { begun = true; ms.unlock = clock() - t0; if (opt.onReady) opt.onReady(ctx); }
    const k = kept; kept = null; if (k && clock() - k.at < KEEP) Touch.tap(k.mat, k.o);
  }
  function sleep() { asleep = true; kept = null; if (ctx && ctx.state === 'running') halt(); }
  function wake() { if (document.hidden) return; asleep = false; if (ctx && ctx.state !== 'running') kick(); }

  return {
    ms, sleep, wake,
    arm(o = {}) {
      opt = o; if (armed) return; armed = true; const on = (w, n, f) => w.addEventListener(n, f, { capture: true, passive: true });
      for (const n of ['pointerdown', 'pointerup', 'touchend', 'mousedown', 'click', 'keydown']) on(window, n, poke);
      on(document, 'visibilitychange', () => document.hidden ? sleep() : wake()); on(window, 'pagehide', sleep); on(window, 'pageshow', wake);
    },
    get ready() { return running(); }, get ctx() { return ctx; },
    tap(mat, o = {}) { if (running()) return Touch.tap(mat, o); kept = { mat, o: { ...o, now: undefined }, at: clock() }; return null; },
    // 止まっている間は捨てる。ためると、戻った時に一斉に鳴る
    cue(name, ...a) { return running() && window.Cue && Cue[name] ? Cue[name](...a) : null; },
  };
})();
