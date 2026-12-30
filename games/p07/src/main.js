// 入口。読み込み → はじめの眺め → 遊び。画質は速さを見ながら自動で合わせる
import * as T from 'three';
import { makeWorld } from './engine/world.js';
import { blob } from './engine/assets.js';
import { U, clamp, ss } from './engine/common.js';
import { Game } from './game/game.js';
import { Sound } from './game/sound.js';
import { Input } from './game/input.js';
import { ENTRIES } from './semantics.js';
const $ = q => document.querySelector(q), Q = new URLSearchParams(location.search), cv = $('#c');
const petals = $('#petals'); for (let i = 0; i < 12; i++) { const e = document.createElement('i'); e.style.setProperty('--a', i * 30 + 'deg'); petals.append(e); }
let got = 0; const TOTAL = 43, tick = () => { got++; const k = clamp(got / TOTAL); [...petals.children].forEach((e, i) => e.classList.toggle('on', i < k * 12)); };
const snd = new Sound();
const go = async () => {
  const [w, PB, HB] = await Promise.all([makeWorld(cv, tick), blob('people').then(b => (tick(), b)), blob('herd').then(b => (tick(), b))]);
  const g = new Game(w, PB, HB, snd); const native = Math.min(devicePixelRatio || 1, 2); const q = w.q; q.dpr = Q.get('dpr') ? +Q.get('dpr') : Math.min(native, innerWidth * innerHeight > 9e5 ? 1.35 : 1.6); q.auto = !Q.get('dpr'); if (Q.get('ms')) q.ms = +Q.get('ms');
  const size = () => { w.resize(innerWidth, innerHeight, q.dpr); }; addEventListener('resize', size); size();
  // はじめの眺め：村を見下ろしてゆっくり回る
  const old = Game.saved(); $('#new').hidden = !old; const menu = { t: 0 }; let playing = false, last = 0, paused = false;
  const view = dt => { menu.t += dt; const a = 2.42 + Math.sin(menu.t * .05) * .22, c = w.cam, r = 31; c.position.set(Math.sin(a) * r - 6, 7.4 + Math.sin(menu.t * .07) * .8, Math.cos(a) * -r * .9 + 2); c.lookAt(-11, 6.2, -14); c.fov = 46; w.focus.set(0, 0, 4); U.uSee.value.w = 0; };
  const start = fresh => { snd.start(); if (playing) return; if (fresh) Game.clear(); else if (old) g.load(old); playing = g.started = true; g.idle = 6; document.body.classList.add('play'); g.time = Math.max(g.time, .01); const h = g.a; g.cam.look([w.cam.position.x, w.cam.position.y, w.cam.position.z], [-11, 6.2, -14], .4, { fov: 46 }); g.cam.shot.t = 1.1; g.after(() => { g.anim('wave', 1.6); g.say('yay'); }, 1500); g.after(() => g.cheep(), 3600); };
  // ボタンは指を離した時に効かせる。ひっぱった直後の最初のタップでは click が出ないことがあるため（click は予備）
  const press = (id, fn) => { const e = $(id); let on = false, t = -1e9; const go = () => { t = performance.now(); fn(e); }; e.addEventListener('pointerdown', () => { on = true; }); e.addEventListener('pointerup', q => { const r = e.getBoundingClientRect(); if (on && q.clientX > r.left - 20 && q.clientX < r.right + 20 && q.clientY > r.top - 20 && q.clientY < r.bottom + 20) go(); on = false; }); e.addEventListener('pointercancel', () => { on = false; }); e.addEventListener('click', () => { if (performance.now() - t > 700) go(); }); };
  press('#go', () => start(false)); // はじめから：まちがって消さないよう、押しつづけて輪が満ちたら始まる
  { const e = $('#new'); let t = 0; const off = () => { clearTimeout(t); e.classList.remove('hold'); }; e.addEventListener('pointerdown', q => { q.preventDefault(); off(); e.classList.add('hold'); t = setTimeout(() => { off(); start(true); }, 1100); }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) e.addEventListener(n, off); } press('#snd', e => { snd.start(); snd.set(!snd.on); e.classList.toggle('off', !snd.on); }); press('#bird', () => { if (playing) g.touch('guide'); });
  const inp = new Input(cv, { wake: () => snd.c?.resume?.(), down: (x, y) => playing ? g.down(x, y) : 'look', tap: (x, y) => playing ? g.tap(x, y) : start(false), start: p => playing && g.cam.shot?.soft && g.cam.release(), drag: (p, dx, dy) => playing && g.drag(p, dx, dy), end: p => playing && g.dragEnd(p) });
  document.addEventListener('visibilitychange', () => { paused = document.hidden; inp.clear(); snd.sleep(paused); if (paused && playing) g.save(); last = 0; }); addEventListener('pagehide', () => playing && g.save());
  // 画面（WebGL）を端末に取り上げられた時：記録を残し、戻ったら続きから読み直す
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); paused = true; if (playing) { g.save(); try { sessionStorage.setItem('p07-again', '1'); } catch {} } document.body.classList.remove('ready'); setTimeout(() => location.reload(), 600); });
  let again = false; try { again = sessionStorage.getItem('p07-again') === '1'; sessionStorage.removeItem('p07-again'); } catch {} if (again && old) start(false);
  // 画質の自動調整：重ければ解像度→草→細かさの順に下げ、余裕があれば戻す
  const F = { a: 16, n: 0, hold: 0 }; const tune = ms => { if (!q.auto) return; F.a += (Math.min(ms, 80) - F.a) * .04; if (++F.n < 90) return; if (F.hold-- > 0) return; const s = q.dpr; if (F.a > 21) { if (q.dpr > 1.0) q.dpr = Math.max(1, q.dpr - .12); else if (q.grass > .55) q.grass -= .2; else if (q.lod > .7) q.lod -= .12; else if (q.dpr > .8) q.dpr -= .1; F.hold = 70; F.low = (F.low || 0) + 1; } else if (F.a < 17.4 && (F.low || 0) < 4 && q.dpr < Math.min(native, 1.7)) { q.dpr = Math.min(q.dpr + .08, native, 1.7); F.hold = 240; } if (s !== q.dpr) size(); };
  const frame = dt => { g.update(dt); if (!playing) view(dt); w.update(dt); w.render(); };
  const loop = t => { requestAnimationFrame(loop); if (paused || window.__hold) return; const ms = last ? t - last : 16; if (ms < 12) return; last = t; /* 120Hz の画面でも 60 コマに */ frame(clamp(ms / 1000, .001, .05)); if (playing) tune(ms); };
  frame(.016); [...petals.children].forEach(e => e.classList.add('on')); document.body.classList.add('ready'); requestAnimationFrame(loop);
  window.__p07 = { g, w, U, T, ENTRIES, start, frame, state: () => g.state(), touch: (id, h) => g.touch(id, h), // 検査用：描かずに早送りする
    skip(sec, dt = 1 / 30) { for (let t = 0; t < sec; t += dt) g.update(dt); return g.state(); }, screen(p) { const v = new T.Vector3(...p).project(w.cam); return [(v.x * .5 + .5) * innerWidth, (.5 - v.y * .5) * innerHeight, v.z]; } };
};
go().catch(e => { console.error(e); document.body.classList.add('fail'); });
