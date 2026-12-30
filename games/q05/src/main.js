import { Pipeline, makeTiles } from './gfx.js'; import { Game } from './game.js'; import { Audio } from './audio.js'; import { reseed } from './util.js'; import { Smooth, LEVELS } from './quality.js';
const cv = document.createElement('canvas'); document.body.append(cv); const Q = new URLSearchParams(location.search);
makeTiles(); const pipe = new Pipeline(cv), snd = new Audio(); if (Q.has('seed')) reseed(+Q.get('seed')); const G = new Game(pipe, snd); G.canvas = cv; { const W = G.W, skin = []; W.A.traverse(o => { if (o.isSkinnedMesh) skin.push(o); }); pipe.cull(skin, W.tm, [...W.poolMesh, ...W.falls]); }
const cap = +(window.__dpr || Q.get('dpr') || 1.6); let dpr = Math.min(window.devicePixelRatio || 1, cap); if (window.__dpr) dpr = window.__dpr; const dpr0 = dpr;
const fit = () => { const w = innerWidth, h = innerHeight; G.cam.aspect = w / h; pipe.size(w, h, dpr); G.tickCam(0, !G.fitted); G.fitted = 1; }; addEventListener('resize', fit); addEventListener('orientationchange', () => setTimeout(fit, 200)); fit();
cv.addEventListener('pointerdown', e => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch { } G.down(e.pointerId, e.clientX, e.clientY); });
cv.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !e.buttons) return; G.move(e.pointerId, e.clientX, e.clientY); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) cv.addEventListener(n, e => G.up(e.pointerId));
for (const n of ['touchstart', 'touchmove', 'gesturestart', 'contextmenu', 'dblclick']) document.addEventListener(n, e => e.preventDefault(), { passive: false });
document.addEventListener('visibilitychange', () => { last = 0; sm.wake(); if (snd.c) document.hidden ? snd.c.suspend() : snd.c.resume(); });
cv.addEventListener('webglcontextlost', e => e.preventDefault()); cv.addEventListener('webglcontextrestored', () => location.reload());
let last = 0, manual = Q.has('manual'), level = 0; const sm = new Smooth();
/** 画質の段階を切り替える（0＝最高。水の計算は変えない）。描く直前に呼ぶ：画面の大きさを変えると一瞬白く消えるため */
function tune(l) { level = l; const q = LEVELS[l]; pipe.tune(q, G.W.light); const d = Math.max(Math.min(.9, dpr0), dpr0 * q.scale); if (d !== dpr) { dpr = d; fit(); } }
if (Q.has('q')) tune(Math.min(LEVELS.length - 1, +Q.get('q') || 0));
function frame(t) { requestAnimationFrame(frame); if (manual) return; if (!last) { last = t; return; } const r = sm.frame(t - last); last = t; for (let i = 0; i < r.steps; i++) G.step(); if (r.draw) { if (r.level !== level && !Q.has('q')) tune(r.level); G.render(); } }
window.__game = { G, state: () => G.state(), manual: v => { manual = v; last = 0; }, step: (k = 1) => { for (let i = 0; i < k; i++) G.step(); }, render: () => G.render(), get dpr() { return dpr; }, get level() { return level; }, tune, smooth: sm };
requestAnimationFrame(frame); window.ready = 1;
