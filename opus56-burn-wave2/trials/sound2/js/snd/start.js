/* 音の始まりと中断。iPad は、指が触れた時ではなく離した時に音を許す。だから、
 * 許されるまで AudioContext を作らず、待つ間の音は最後の1つだけ取っておく。
 * 聞き耳は外さない。電話などで止められても、次に触れば戻る */
var Start = (() => {
  'use strict';
  const KEEP = 600, EVENTS = ['pointerdown', 'pointerup', 'touchend', 'mousedown', 'click', 'keydown'], ms = {}, clock = () => performance.now();
  let ctx = null, opt = {}, armed = false, asleep = false, begun = false, fails = 0, kept = null, t0 = 0, watching = false;
  const running = () => !!ctx && ctx.state === 'running' && !asleep;

  function make() {
    const C = window.AudioContext || window.webkitAudioContext; if (!C || fails > 2) return;
    // 音が主役なので、消音の設定でも鳴らす。鳴らないと、壊れたように見える
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { }
    let c = null; const a = clock();
    try {
      c = new C({ latencyHint: 'interactive' }); const b = clock(); Snd.build(c, null, opt);
      ms.context = b - a; ms.build = clock() - b; ctx = c; c.onstatechange = changed;
    } catch (e) { fails++; try { c.close(); } catch (e2) { } }   // 音がなくても遊びは続ける
  }
  function kick() { try { const p = ctx.resume(); if (p) p.then(changed, () => {}); } catch (e) { } }

  function poke(e) {
    if (asleep) { if (document.hidden) return; asleep = false; }   // 「戻った」の知らせが来ないことがある
    if (kept && e.type === 'pointerdown' && clock() - kept.at > KEEP) kept = null;   // 前に触った時の音を、いま鳴らさない
    if (e.type === 'pointerdown' && e.pointerType !== 'mouse' && !(navigator.userActivation && navigator.userActivation.isActive)) return;
    if (running()) return watch();
    if (kept) kept.at = clock();   // 長押しは、離した時から数える
    t0 = clock(); if (!ctx) make(); if (!ctx) return;
    if (ctx.state === 'running') changed(); else kick();
  }
  // iPad では、running のまま時計が止まることがある。その時は入れ直す
  function watch() {
    if (watching) return; watching = true; const c = ctx.currentTime;
    setTimeout(() => { watching = false; if (running() && ctx.currentTime === c) { ms.stuck = (ms.stuck || 0) + 1; ctx.suspend().then(() => { if (!asleep) kick(); }, () => {}); } }, 250);
  }
  function changed() {
    if (!ctx || ctx.state !== 'running') return;
    if (asleep) { ctx.suspend().catch(() => {}); return; }   // 起こす途中で隠れた
    if (!begun) { begun = true; ms.unlock = clock() - t0; if (opt.onReady) opt.onReady(ctx); }
    const k = kept; kept = null; if (k && clock() - k.at < KEEP) Touch.tap(k.mat, k.o);
  }
  function sleep() { asleep = true; kept = null; if (ctx && ctx.state === 'running') ctx.suspend().catch(() => {}); }
  function wake() { asleep = false; if (ctx && ctx.state !== 'running') kick(); }

  return {
    ms, sleep, wake,
    arm(o = {}) {
      opt = o; if (armed) return; armed = true;
      for (const n of EVENTS) window.addEventListener(n, poke, { capture: true, passive: true });
      document.addEventListener('visibilitychange', () => document.hidden ? sleep() : wake());
      window.addEventListener('pagehide', sleep); window.addEventListener('pageshow', () => { if (!document.hidden) wake(); });
    },
    get ready() { return running(); }, get ctx() { return ctx; },
    tap(mat, o = {}) { if (running()) return Touch.tap(mat, o); kept = { mat, o: { ...o, now: undefined }, at: clock() }; return null; },
    // 出来事の音。止まっている間は捨てる。ためると、戻った時に一斉に鳴る
    cue(name, ...a) { return running() && window.Cue && Cue[name] ? Cue[name](...a) : null; },
  };
})();
