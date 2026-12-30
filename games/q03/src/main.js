import * as THREE from 'three';
import b64 from '../.cache/baked.bin';
import { loadBaked } from './core/baked.js';
import { Game } from './game/game.js';
import { thumbs } from './game/thumbs.js';
const $ = id => document.getElementById(id), DEV = /dev/.test(location.hash);
addEventListener('contextmenu', e => e.preventDefault()); for (const e of ['gesturestart', 'touchmove', 'dblclick']) document.addEventListener(e, e2 => e2.preventDefault(), { passive: false });
(async () => {
  await loadBaked(b64); const cv = $('c'), r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: DEV }); r.toneMapping = THREE.NeutralToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.info.autoReset = true;
  let q = Math.min(devicePixelRatio || 1, 1.75); r.setPixelRatio(q); await new Promise(f => setTimeout(f, 0)); const g = new Game(r); const pics = thumbs(r, g.scene.environment);
  const size = () => { const w = innerWidth, h = innerHeight; r.setPixelRatio(q); r.setSize(w, h, false); g.resize(w, h); }; size(); addEventListener('resize', size);
  // 着がえの泡
  const box = $('wear'); pics.forEach((p, i) => { const b = document.createElement('div'); b.className = 'bub' + (i ? '' : ' on'); b.append(p); box.append(b); const press = e => { e.preventDefault(); e.stopPropagation(); g.sound.unlock(); g.idle = 0; g.dress(i); [...box.children].forEach((c, k) => c.classList.toggle('on', k === i)); b.classList.remove('hop'); void b.offsetWidth; b.classList.add('hop'); }; b.addEventListener('pointerdown', press); });
  // もういちど：押しつづけると輪が満ちて、満ちたら最初から。短くふれただけなら、輪が少し満ちて戻る（まちがって押しても消えない）
  const ag = $('again'), ring = $('ring'), HOLD = .9; let press = null, fill = 0, going = false;
  ag.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); g.sound.unlock(); press = e.pointerId; });
  for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (e.pointerId === press) press = null; });
  const again = dt => { if (press !== null && !going) fill = Math.min(1, fill + dt / HOLD); else if (fill > 0) fill = Math.max(0, fill - dt * 1.6); ring.style.strokeDashoffset = 239 * (1 - fill); if (fill < 1 || going) return; going = true; const f = $('fade'); f.classList.add('on'); g.sound.wave(0); setTimeout(() => { g.reset(true); g.ended = g.partied = false; ag.classList.remove('on'); f.classList.remove('on'); going = false; press = null; }, 700); };
  let id = null; cv.addEventListener('pointerdown', e => { if (id !== null && g.input.down) { g.down(e.clientX, e.clientY); id = e.pointerId; return; } id = e.pointerId; g.down(e.clientX, e.clientY); }); addEventListener('pointermove', e => { if (e.pointerId === id) g.move(e.clientX, e.clientY); }); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { if (e.pointerId === id) { g.up(); id = null; g.sound.unlock(); } }); addEventListener('blur', () => { g.up(); id = null; });
  const hand = $('hand'); let hk = null; const hints = () => { const k = g.hint(); if (k !== hk) { hk = k; hand.setAttribute('class', k || ''); } if (k) { const p = g.screen(g.hero.pose.wp[2]); if (k === 'drag') { const L = g.across(); hand.style.setProperty('--x', L[0] * 52 + 'px'); hand.style.setProperty('--y', L[1] * 52 + 'px'); hand.style.left = clampX(p[0] + 10) + 'px'; hand.style.top = p[1] + 10 + 'px'; } else { hand.style.left = clampX(p[0] + 34) + 'px'; hand.style.top = p[1] + 46 + 'px'; } } }, clampX = x => Math.max(60, Math.min(innerWidth - 90, x)); let ended = false;
  const tick = dt => { g.update(dt); hints(); again(dt); if (g.ended && !ended) $('again').classList.add('on'); ended = !!g.ended; };
  // 解像度の自動調整：続けて遅いときだけ一段下げる。下げても速くならなければ（省電力で30こま固定など）戻して、そのままにする。余裕が続けば一段戻す
  const Q0 = q; let slow = 0, good = 0, from = 0, locked = false, ups = 0; const judge = f => { if (locked) return; if (from && slow === 0) { if (f > from * .92) { q = Math.min(Q0, q / .86); size(); locked = true; return; } from = 0; } if (f > .0205 && q > 1) { good = 0; if (++slow > 1) { from = f; q = Math.max(1, q * .86); slow = 0; size(); } } else { slow = 0; if (f < .0175 && q < Q0 && ups < 6) { if (++good > 12) { good = 0; ups++; q = Math.min(Q0, q / .86); size(); } } else good = 0; } };
  let last = 0, n = 0, acc = 0; const loop = now => { requestAnimationFrame(loop); const real = Math.min(.25, (now - last) / 1000 || 0); last = now; if (document.hidden || g.pause) return; const dt = Math.min(1 / 24, real || 1 / 60); tick(dt); g.render(); acc += real; if (++n === 45) { judge(acc / 45); n = 0; acc = 0; } };
  tick(1 / 60); g.warm(); g.render(); $('fade').classList.remove('on'); if (DEV) { window.__q03 = { g, r, THREE, tick, size, judge, q: () => q, setQ: v => { q = v; size(); } }; g.pause = /pause/.test(location.hash); } requestAnimationFrame(loop); window.__ready = true;
})().catch(e => { window.__err = String(e && e.stack || e); console.error(e); });
