// 共通部品（ページ側）。ゲームより先に差し込む。ゲームのファイルは書き換えない。
//  1. 時計を仮想にする … 1コマ = 1/60秒。待たずに次のコマへ進められる（cfg.clock==='real' なら本物の時計のまま）
//  2. 乱数の種をそろえる … 同じ種・同じ操作なら、毎回まったく同じ結果になる
//  3. 描画命令を空にする … 計算だけを速く進める（cfg.gl==='real' なら描く）
//  4. 指 … 複数の指を、本物と同じ PointerEvent としてゲームへ届ける
//  5. 異常を集める … 例外・console.error・未処理の Promise・WebGL エラーを、起きた段階の名前つきで残す
(() => {
  const cfg = Object.assign({ seed: 1, clock: 'virtual', gl: 'off', audio: 'off' }, window.__CFG);
  const real = { setTimeout: window.setTimeout.bind(window), now: performance.now.bind(performance), raf: window.requestAnimationFrame.bind(window) };
  const mulberry = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  // ── 異常の記録 ──
  const T = { phase: 'load', errors: [], frames: 0 };
  const note = (kind, msg) => { msg = String(msg).slice(0, 500); const last = T.errors.find(e => e.kind === kind && e.msg === msg && e.phase === T.phase); if (last) { last.n++; return; } if (T.errors.length < 200) T.errors.push({ phase: T.phase, kind, msg, frame: T.frames, n: 1 }); };
  addEventListener('error', e => note('例外', e.error && e.error.stack || e.message), true);
  addEventListener('unhandledrejection', e => note('未処理のPromise', e.reason && e.reason.stack || e.reason));
  const ce = console.error.bind(console); console.error = (...a) => { note('console.error', a.map(x => x && x.stack || x).join(' ')); ce(...a); };
  const guard = (f, ...a) => { try { return f(...a); } catch (e) { note('例外', e && e.stack || e); } };

  // ── 乱数と時計 ──
  Math.random = mulberry(cfg.seed * 7919 + 17);
  const STEP = 1000 / 60, clk = { now: 0, raf: [], timers: [], id: 1 };
  if (cfg.clock === 'virtual') {
    window.requestAnimationFrame = f => { clk.raf.push([clk.id, f]); return clk.id++; };
    window.cancelAnimationFrame = id => { clk.raf = clk.raf.filter(q => q[0] !== id); };
    const timer = (f, ms, rep, a) => { const w = Math.max(0, +ms || 0); clk.timers.push({ id: clk.id, at: clk.now + w, rep: rep ? Math.max(1, w) : 0, f, a }); return clk.id++; };
    window.setTimeout = (f, ms, ...a) => timer(f, ms, false, a); window.setInterval = (f, ms, ...a) => timer(f, ms, true, a);
    window.clearTimeout = window.clearInterval = id => { clk.timers = clk.timers.filter(t => t.id !== id); };
    performance.now = () => clk.now; const epoch = 1.8e12; Date.now = () => epoch + clk.now;
  } else { const raf = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = f => raf(t => { T.frames++; f(t); }); }
  async function frame() { // 仮想の時計を1コマ進める
    T.frames++; clk.now += STEP;
    for (;;) { let k = -1; clk.timers.forEach((t, i) => { if (t.at <= clk.now && (k < 0 || t.at < clk.timers[k].at)) k = i; }); if (k < 0) break; const t = clk.timers[k]; if (t.rep) t.at += t.rep; else clk.timers.splice(k, 1); guard(t.f, ...t.a); await null; }
    const q = clk.raf; clk.raf = []; for (const [, f] of q) guard(f, clk.now); await null;
  }

  // ── 描画と音 ──
  const gls = [], getContext = HTMLCanvasElement.prototype.getContext;
  const hush = gl => {
    for (const k in gl) { let f; try { f = gl[k]; } catch (_) { continue; } if (typeof f === 'function' && !/^(get|is|check|create|fence|client|read)/.test(k)) gl[k] = () => { }; }
    gl.getProgramParameter = (p, n) => n === gl.LINK_STATUS || n === gl.VALIDATE_STATUS ? true : 0; gl.getShaderParameter = () => true; gl.getShaderInfoLog = gl.getProgramInfoLog = () => ''; gl.checkFramebufferStatus = () => gl.FRAMEBUFFER_COMPLETE; gl.getError = () => 0;
  };
  HTMLCanvasElement.prototype.getContext = function (type, o) {
    if (/webgl/.test(type) && cfg.gl === 'real') o = Object.assign({}, o, { preserveDrawingBuffer: true }); // 画面を読み取れるようにする
    const gl = getContext.call(this, type, o); if (gl && /webgl/.test(type) && !gls.includes(gl)) { gls.push(gl); if (cfg.gl === 'off') hush(gl); } return gl;
  };
  if (cfg.audio === 'off') window.AudioContext = window.webkitAudioContext = undefined;

  // ── 指（何本でも） ──
  const F = new Map(); let pid = 100; const hand = { taps: 0, held: 0, down: F };
  const ev = (type, f) => { const o = { pointerId: f.pid, pointerType: 'touch', isPrimary: f.primary, clientX: f.x, clientY: f.y, screenX: f.x, screenY: f.y, button: type === 'pointermove' ? -1 : 0, buttons: /up|cancel/.test(type) ? 0 : 1, pressure: /up|cancel/.test(type) ? 0 : .5, width: 32, height: 32, bubbles: true, cancelable: true, composed: true }; f.el.dispatchEvent(new PointerEvent(type, o)); };
  const cx = x => Math.min(innerWidth - 1, Math.max(0, Math.round(x))), cy = y => Math.min(innerHeight - 1, Math.max(0, Math.round(y)));
  hand.press = (id, x, y) => { x = cx(x); y = cy(y); if (F.has(id)) return hand.move(id, x, y); const f = { pid: pid++, primary: F.size === 0, x, y, el: document.elementFromPoint(x, y) || document.body }; F.set(id, f); hand.taps++; ev('pointerdown', f); };
  hand.move = (id, x, y) => { const f = F.get(id); if (!f) return; x = cx(x); y = cy(y); if (x === f.x && y === f.y) return; f.x = x; f.y = y; ev('pointermove', f); };
  hand.lift = (id, how = 'pointerup') => { const f = F.get(id); if (!f) return; F.delete(id); ev(how, f); if (how === 'pointerup') { ev('lostpointercapture', f); } };
  hand.liftAll = how => { for (const id of [...F.keys()]) hand.lift(id, how); };

  // ── 画面の読み取り（gl: real のときだけ） ──
  const cap = document.createElement('canvas');
  function pixels(w = 96) { const c = document.querySelector('canvas'); if (!c || !c.width) return null; const h = Math.round(w * innerHeight / innerWidth); cap.width = w; cap.height = h; const g = getContext.call(cap, '2d', { willReadFrequently: true }); g.drawImage(c, 0, 0, w, h); return g.getImageData(0, 0, w, h).data; }

  // ── 数値の健康診断：NaN・無限大を、持ち物すべてから探す ──
  function badNumbers(root, name, out = [], seen = new Set(), depth = 0) {
    if (out.length > 5 || depth > 6) return out;
    if (typeof root === 'number') { if (!Number.isFinite(root)) out.push(name + ' = ' + root); return out; }
    if (!root || typeof root !== 'object' || seen.has(root)) return out; seen.add(root);
    if (ArrayBuffer.isView(root)) { for (let i = 0; i < root.length; i++) if (!Number.isFinite(root[i])) { out.push(`${name}[${i}] = ${root[i]}`); break; } return out; }
    if (root instanceof Node || (typeof WebGLObject !== 'undefined' && root instanceof WebGLObject)) return out;
    for (const k of Object.keys(root)) badNumbers(root[k], Array.isArray(root) ? `${name}[]` + '' : `${name}.${k}`, out, seen, depth + 1); return out;
  }
  const hash = o => { const s = JSON.stringify(o); let a = 0x811c9dc5, b = 0x1000193; for (let i = 0; i < s.length; i++) { a = Math.imul(a ^ s.charCodeAt(i), 16777619); b = Math.imul(b + s.charCodeAt(i), 2654435761) ^ (b >>> 13); } return (a >>> 0).toString(16).padStart(8, '0') + (b >>> 0).toString(16).padStart(8, '0'); };

  // ── 起動 ──
  async function boot(limitSec = 60) {
    const A = window.__ADAPTER; if (!A) throw new Error('接続部がない'); const t0 = real.now();
    for (let i = 0; !guard(A.ready); i++) { if (T.frames > limitSec * 60 || real.now() - t0 > 120e3) return false; if (cfg.clock === 'virtual') { await frame(); if (i % 8 === 0) await new Promise(r => real.setTimeout(r, 0)); } else await new Promise(r => real.setTimeout(r, 50)); }
    if (A.begin) A.begin({ seed: cfg.seed, mulberry }); return true;
  }
  const rest = () => new Promise(r => real.setTimeout(r, 0));
  window.__K = { cfg, T, real, mulberry, frame, rest, boot, hand, pixels, badNumbers, hash, note, guard, gls, clk };
})();
