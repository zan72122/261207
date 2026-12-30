import * as THREE from 'three';
import { Pipeline } from './gl/pipeline.js';
import { loadAll } from './game/world.js';
import { Game } from './game/game.js';
import { G } from './gl/shared.js';
const q = new URLSearchParams(location.search), cv = document.getElementById('c'); const manual = q.has('manual');
const pipe = new Pipeline(cv, { keep: manual, msaa: +(q.get('msaa') ?? 4), scale: +(q.get('scale') ?? 1.25) }); const fit = () => pipe.resize(innerWidth, innerHeight, devicePixelRatio || 1); fit(); addEventListener('resize', fit); addEventListener('orientationchange', () => setTimeout(fit, 250));
for (const e of ['gesturestart', 'gesturechange', 'dblclick', 'contextmenu']) document.addEventListener(e, x => x.preventDefault(), { passive: false });
// 裏に回したあとなどに描画が失われたら、読みこみ直して続きから（進みは保存してある）。短い間にくり返す時はやめる
cv.addEventListener('webglcontextlost', e => { e.preventDefault(); let k = []; try { k = JSON.parse(sessionStorage.getItem('p01re') || '[]').filter(t => Date.now() - t < 60000); if (k.length < 3) { k.push(Date.now()); sessionStorage.setItem('p01re', JSON.stringify(k)); } else return; } catch { return; } const go = () => location.reload(); document.hidden ? document.addEventListener('visibilitychange', go, { once: true }) : setTimeout(go, 400); });
const T0 = performance.now(); const lw = document.getElementById('lw'), ld = document.getElementById('load');
const A = await loadAll(k => lw.setAttribute('y', String(84 - 70 * k))); const g = new Game(A, pipe, q); window.__game = g; g.G = G; { const t = performance.now(); if (!q.has('nowarm')) pipe.warm(); g.warmMs = performance.now() - t; } g.loadMs = performance.now() - T0;
let last = performance.now(); const loop = t => { if (manual) return; requestAnimationFrame(loop); const dt = Math.min(.05, Math.max(.001, (t - last) / 1000)); g.frame(dt, t - last); last = t; }; if (!manual) requestAnimationFrame(loop); else g.frame(1 / 60, 16);
document.documentElement.dataset.ready = '1'; ld.classList.add('out'); setTimeout(() => ld.remove(), 1000);
