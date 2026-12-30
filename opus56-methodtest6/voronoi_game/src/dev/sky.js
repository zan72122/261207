// 空の見本。?k=valley|waterside|cave &v=start,up,sun,back,left,right（並べて1枚に）&stage=1 で本物の段階の景色を置いて見る
import * as THREE from 'three';
import { stand, LIGHT, applyLight } from './stand.js';
import { createSky } from '../gfx/sky.js';
import { oklch, mul } from '../gfx/color.js';
const q = new URLSearchParams(location.search), kind = q.get('k') || 'valley', views = (q.get('v') || 'start').split(',');
const ctx = stand(), rm = []; ctx.scene.traverse((o) => { if (o.renderOrder === -10) rm.push(o); }); rm.forEach((o) => ctx.scene.remove(o));
if (q.get('stage')) { ctx.noSky = true; const S = kind === 'waterside' ? await import('../gfx/stage2.js') : await import('../gfx/stage1.js'), st = S.createStage(ctx); ctx.scene.remove(ctx.floor); ctx.scene.add(st.group); ctx.st = st; applyLight(ctx.pipe, st.light); for (let i = 0; i < 20; i++) st.update(0.05, 3 + i * 0.05); }
if (q.get('nofloor')) ctx.scene.remove(ctx.floor);
if (kind === 'waterside' && !ctx.st) applyLight(ctx.pipe, { ...LIGHT.valley, sun: [-0.5, 0.6, -0.62], sunCol: mul(oklch(0.93, 0.072, 76), 7.4), amb: [mul(oklch(0.74, 0.03, 235), 0.72), mul(oklch(0.78, 0.045, 85), 0.72), mul(oklch(0.85, 0.045, 240), 0.98), mul(oklch(0.62, 0.035, 110), 0.52), mul(oklch(0.76, 0.028, 240), 0.72), mul(oklch(0.82, 0.055, 82), 0.8)], fogCol: oklch(0.87, 0.028, 220), fogSun: mul(oklch(0.95, 0.065, 85), 1.35), ex: 0.88 });
const t0 = performance.now(), sky = createSky(ctx, { kind, seed: +(q.get('s') || (kind === 'waterside' ? 22 : 11)) }); ctx.pipe.r.getContext().finish(); const ms = performance.now() - t0;
ctx.scene.add(sky.group); if (q.get('env') || ctx.st) ctx.env(0, 1.6, 1); sky.update(0.016, +(q.get('t') || 5));
const V = { start: [0, -0.066, -1, 50], level: [0, 0.12, -1, 50], up: [-0.1, 0.75, -1, 55], sun: [-0.52, 0.5, -0.6, 55], back: [0.2, 0.18, 1, 50], left: [-1, 0.15, 0, 50], right: [1, 0.15, -0.1, 50], zenith: [0.05, 1, -0.05, 80], ridge: [0.15, 0.12, -1, 22], ridgeb: [0.3, 0.12, 1, 22], cloud: [0.4, 0.42, -1, 25], cloudb: [0.3, 0.42, 1, 25] };
const cv = document.querySelector('canvas'), W = innerWidth, H = innerHeight, out = document.createElement('canvas'), n = views.length, cols = n > 1 ? 2 : 1, rows = Math.ceil(n / cols); out.width = W; out.height = H; const g = out.getContext('2d');
ctx.pipe.resize(W / cols, H / rows); let st;
views.forEach((v, i) => { const d = V[v], z = v === 'start' ? 8.2 : 6; const y = 1.55 + (ctx.st ? Math.max(ctx.st.ground.h(0, z), 0) : 0); ctx.look(0, y, z, d[0], y + d[1], z + d[2], d[3]); ctx.frame(1); st = { ...ctx.pipe.stats }; g.drawImage(cv, (i % cols) * (W / cols), Math.floor(i / cols) * (H / rows), W / cols, H / rows); });
let tri = 0, calls = 0; sky.group.traverse((o) => { if (o.isMesh) { calls++; tri += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; } });
window.__info = { bakeMs: Math.round(ms), tri, calls, items: sky.semantics().map((x) => x.id), all: st };
out.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh'; document.body.appendChild(out); ctx.done();
