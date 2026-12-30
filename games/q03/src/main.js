import * as THREE from 'three';
import b64 from '../.cache/baked.bin';
import { loadBaked } from './core/baked.js';
import { Game } from './game/game.js';
import { thumbs } from './game/thumbs.js';
const $ = id => document.getElementById(id), DEV = /dev/.test(location.hash);
addEventListener('contextmenu', e => e.preventDefault()); for (const e of ['gesturestart', 'touchmove', 'dblclick']) document.addEventListener(e, e2 => e2.preventDefault(), { passive: false });
(async () => {
  await loadBaked(b64); const cv = $('c'), r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: DEV }); r.toneMapping = THREE.NeutralToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.info.autoReset = true;
  let q = Math.min(devicePixelRatio || 1, 1.75); const MAXQ = Math.min(devicePixelRatio || 1, 2); r.setPixelRatio(q); await new Promise(f => setTimeout(f, 0)); const g = new Game(r); const pics = thumbs(r, g.scene.environment);
  const size = () => { const w = innerWidth, h = innerHeight; r.setPixelRatio(q); r.setSize(w, h, false); g.resize(w, h); }; size(); addEventListener('resize', size);
  // 着がえの泡
  const box = $('wear'); pics.forEach((p, i) => { const b = document.createElement('div'); b.className = 'bub' + (i ? '' : ' on'); b.append(p); box.append(b); const press = e => { e.preventDefault(); e.stopPropagation(); g.sound.unlock(); g.idle = 0; g.dress(i); [...box.children].forEach((c, k) => c.classList.toggle('on', k === i)); b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop'); }; b.addEventListener('pointerdown', press); });
  $('again').addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); const f = $('fade'); f.classList.add('on'); g.sound.wave(0); setTimeout(() => { g.reset(true); g.ended = g.partied = false; $('again').classList.remove('on'); f.classList.remove('on'); }, 700); });
  let id = null; cv.addEventListener('pointerdown', e => { if (id !== null && g.input.down) { g.down(e.clientX, e.clientY); id = e.pointerId; return; } id = e.pointerId; g.down(e.clientX, e.clientY); }); addEventListener('pointermove', e => { if (e.pointerId === id) g.move(e.clientX, e.clientY); }); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (e.pointerId === id) { g.up(); id = null; g.sound.unlock(); } }); addEventListener('blur', () => { g.up(); id = null; });
  const hand = $('hand'); let hk = null; const hints = () => { const k = g.hint(); if (k !== hk) { hk = k; hand.setAttribute('class', k || ''); } if (k) { const p = g.screen(g.hero.pose.wp[2]); if (k === 'drag') { const L = g.across(); hand.style.setProperty('--x', L[0] * 52 + 'px'); hand.style.setProperty('--y', L[1] * 52 + 'px'); hand.style.left = clampX(p[0] + 10) + 'px'; hand.style.top = p[1] + 10 + 'px'; } else { hand.style.left = clampX(p[0] + 34) + 'px'; hand.style.top = p[1] + 46 + 'px'; } } }, clampX = x => Math.max(60, Math.min(innerWidth - 90, x)); let ended = false;
  const tick = dt => { g.update(dt); hints(); if (g.ended && !ended) $('again').classList.add('on'); ended = !!g.ended; };
  // 解像度の自動調整：続けて遅いときだけ下げる
  let last = 0, slow = 0, n = 0, acc = 0; const loop = now => { requestAnimationFrame(loop); const real = Math.min(.25, (now - last) / 1000 || 0); last = now; if (document.hidden || g.pause) return; const dt = Math.min(1 / 24, real || 1 / 60); tick(dt); g.render(); acc += real; if (++n === 45) { const f = acc / 45; if (f > .0205 && q > 1) { if (++slow > 1) { q = Math.max(1, q * .86); slow = 0; size(); } } else { slow = 0; } n = 0; acc = 0; } };
  tick(1 / 60); g.render(); $('fade').classList.remove('on'); if (DEV) { window.__q03 = { g, r, THREE, tick, size, setQ: v => { q = v; size(); } }; g.pause = /pause/.test(location.hash); } requestAnimationFrame(loop); window.__ready = true;
})().catch(e => { window.__err = String(e && e.stack || e); console.error(e); });
