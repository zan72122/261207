import { Pipeline, makeTiles } from './gfx.js'; import { Game } from './game.js'; import { Audio } from './audio.js'; import { reseed } from './util.js';
const cv = document.createElement('canvas'); document.body.append(cv); const Q = new URLSearchParams(location.search);
makeTiles(); const pipe = new Pipeline(cv), snd = new Audio(); if (Q.has('seed')) reseed(+Q.get('seed')); const G = new Game(pipe, snd); G.canvas = cv;
const cap = +(window.__dpr || Q.get('dpr') || 1.6); let dpr = Math.min(window.devicePixelRatio || 1, cap); if (window.__dpr) dpr = window.__dpr;
const fit = () => { const w = innerWidth, h = innerHeight; G.cam.aspect = w / h; pipe.size(w, h, dpr); G.tickCam(0, !G.fitted); G.fitted = 1; }; addEventListener('resize', fit); addEventListener('orientationchange', () => setTimeout(fit, 200)); fit();
cv.addEventListener('pointerdown', e => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch { } G.down(e.pointerId, e.clientX, e.clientY); });
cv.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !e.buttons) return; G.move(e.pointerId, e.clientX, e.clientY); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(n, e => G.up(e.pointerId));
for (const n of ['touchstart', 'touchmove', 'gesturestart', 'contextmenu', 'dblclick']) document.addEventListener(n, e => e.preventDefault(), { passive: false });
document.addEventListener('visibilitychange', () => { last = 0; if (snd.c) document.hidden ? snd.c.suspend() : snd.c.resume(); });
cv.addEventListener('webglcontextlost', e => e.preventDefault()); cv.addEventListener('webglcontextrestored', () => location.reload());
let last = 0, acc = 0, slow = 0, n = 0, manual = Q.has('manual'); const ft = [];
function frame(t) { requestAnimationFrame(frame); if (manual) return; if (!last) { last = t; return; } const d = Math.min(.1, (t - last) / 1000); last = t; acc += d; if (acc < 1 / 60 - .002) return; let k = 0; while (acc >= 1 / 60 - .002 && k < 3) { G.step(); acc -= 1 / 60; k++; } if (acc > .05) acc = 0; G.render();
  // 重い端末では解像度だけを下げる（水の計算は変えない）
  ft.push(d); if (ft.length >= 50) { const a = ft.reduce((x, y) => x + y) / ft.length; ft.length = 0; if (a > .0205 && dpr > .9) { if (++slow > 1) { dpr = Math.max(.9, dpr * .86); slow = 0; fit(); } } else slow = 0; } }
window.__game = { G, state: () => G.state(), manual: v => { manual = v; last = 0; }, step: (k = 1) => { for (let i = 0; i < k; i++) G.step(); }, render: () => G.render(), get dpr() { return dpr; } };
requestAnimationFrame(frame); window.ready = 1;
