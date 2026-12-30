// 組み立て（統合者）: 時間の進行、指の操作、出来事→粒子と音、手本の手、検証フック。
import { Game } from './game.js';
import { View } from './view.js';
import { Particles } from './particles.js';
import { makeFx } from './fx.js';
import { Sound } from './audio.js';

const rng = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const Q = new URLSearchParams(location.search), seed = +(Q.get('seed') || 0) || (Date.now() % 1e6 + 1);
const canvas = document.getElementById('c'), load = document.getElementById('load');
const R = rng(seed ^ 0x51ED), P = new Particles({ cap: 6000, R }), fx = makeFx(P, R), snd = new Sound();
let g = new Game({ seed, sleepMode: +(Q.get('sleep') ?? 2) });
const view = new View(canvas, rng(7), { preserve: Q.has('shot'), preserveDrawingBuffer: Q.has('shot') });
const input = { look: null, idle: 0, pull: 0 }, touches = new Map(), seen = { pour: false, tap: false, egg: false, stir: false };
let frozen = false, ready = false, finaleT = 0, pourHold = 0, hintKind = '', hintAge = 0, lookObj = { x: 0, y: 0 };
const perf = { step: 0, fx: 0, draw: 0, steps: 0, frames: 0, dt: 0 };

function resize() { view.resize(innerWidth, innerHeight, Math.min(2, devicePixelRatio || 1)); if (ready && frozen) view.render(g, P, 1); }
const pan = x => Math.max(-0.8, Math.min(0.8, x / 700)), so = {};
const play = (name, x, k = 0, v = 1) => { so.k = k; so.pan = pan(x); so.v = v; snd.play(name, so); };

// ---- 1歩
function tick() {
  let t0 = performance.now();
  if (pourHold > 0 && --pourHold === 0 && !pouringTouch()) g.pour(g.cloud.x, false, 0);
  g.step(); for (const e of g.events) react(e); g.events.length = 0;
  let t1 = performance.now(); perf.step += t1 - t0;
  if (g.cloud.pouring && view.tick % 4 === 0) { fx.pour(g.cloud.x, g.cloud.y - 40, view.tick / 72 % 6 | 0); play('pour', g.cloud.x, 0, 0.6); }
  if (g.phase === 'finale') { finaleT += 1 / 60; fx.finale(finaleT); } else finaleT = 0;
  if (g.floor > 0.3 && g.count > 0) fx.drain(0, 1000);
  V.x0 = -view.vw / 2 / view.cam.s; V.x1 = -V.x0; V.y0 = -64; V.y1 = view.top; fx.ambient(g.stage, V);
  P.step(); input.idle++; hints();
  view.step(g, input); perf.fx += performance.now() - t1; perf.steps++;
}
const V = { x0: 0, x1: 0, y0: 0, y1: 0 };

function react(e) {
  const { x, y } = e, c = g.cloud;
  switch (e.type) {
    case 'land': if (e.v > 5) fx.land(x, y, e.v, e.color); play('land', x, e.color, Math.min(1, e.v / 16)); break;
    case 'wake': fx.wake(x, y, e.color, 0); break;
    case 'light': fx.wake(x, y, e.color, e.k); fx.wisp(x, y, e.color, c.x, c.y); play('chain', x, e.k); break;
    case 'chainEnd': fx.chainEnd(x, y, e.n); if (e.n >= 4) play('chainEnd', x, e.n); break;
    case 'crack': play('crack', x); break;
    case 'hatch': fx.hatch(x, y, e.color); play('hatch', x, e.k); break;
    case 'bonus': fx.bonus(c.x, c.y - 40); play('bonus', c.x, e.n); break;
    case 'stage': fx.stage(e.to, -620, 620, g.level); play('stage', 0, e.to); snd.music(e.to); break;
    case 'finale': play('finale', 0); snd.music('finale'); break;
    case 'plugReady': snd.music('rest'); break;
    case 'drain': play('plug', 0); play('drain', 0); hide(); break;
    case 'loop': snd.music(0); play('friend', 0, e.friend); seen.egg = seen.stir = false; break;
    case 'friendPop': fx.friendPop(x, y); play('friend', x, g.friendKind); play('pop', x); break;
    case 'friendTap': fx.wake(x, y, 0, 3); play('friend', x, g.friendKind); break;
    case 'friendLand': play('friend', x, g.friendKind, 0.5); break;
    case 'stir': fx.stir(x, y, e.vx || 0, e.vy || 0); play('stir', x, 0, 0.5); break;
  }
}

// ---- 手本の手（文字の代わり）。しばらく触らない時だけ、まだ試していない遊びを1つ見せる
function show(kind, x, y, x2, y2) { if (hintKind !== kind) { hintKind = kind; hintAge = 0; view.hint.show(kind, x, y, x2, y2); } }
function hide() { if (hintKind) { hintKind = ''; view.hint.hide(); } }
function hints() {
  if (hintKind && ++hintAge > 420) { hide(); input.idle = 0; return; }
  if (g.phase === 'plug') { if (input.idle > 60 && !touches.size) show('pull', 0, -13, 0, -60); return; }
  if (g.phase !== 'play') { hide(); return; }
  if (hintKind || touches.size) return;
  if (!seen.pour) { if (input.idle > 150) show('pour', -260, view.top - 330, 260, view.top - 330); return; }
  if (input.idle < 330) return;
  const w = g.world; let egg = -1, best = -1;
  for (let k = 0; k < w.n; k++) { const i = w.list[k]; if (i === g.friend) continue; if (g.kind[i] === 3 && w.y[i] > 20 && Math.abs(w.vy[i]) < 1) egg = i; if (w.asleep[i] && g.ao[i] < 0.3 && (best < 0 || w.y[i] > w.y[best])) best = i; }
  if (!seen.egg && egg >= 0) show('tap', w.x[egg], w.y[egg]);
  else if (!seen.tap && best >= 0) show('tap', w.x[best], w.y[best]);
  else if (!seen.stir && g.count > 60) show('stir', 120, Math.max(60, g.level * 0.6));
  else input.idle = 0;
}

// ---- 指
const pouringTouch = () => { for (const t of touches.values()) if (t.mode === 'pour') return true; return false; };
function down(id, px, py) {
  snd.unlock(); const [x, y] = view.toWorld(px, py), t = { mode: '', x, y, px, py, moved: 0 }; touches.set(id, t); input.idle = 0; hide(); look(x, y); fx.touch(x, y);
  if (g.phase === 'plug') { if (Math.hypot(x, y + 10) < 130) { t.mode = 'pull'; return; } }
  if (g.phase !== 'play' && g.phase !== 'finale' && g.phase !== 'plug') return;
  if (g.isPile(x, y)) { t.mode = 'pile'; const e = nearestEgg(x, y); if (e) seen.egg = true; else seen.tap = true; g.tap(x, y); }
  else { t.mode = 'pour'; pourHold = 24; g.pour(x, true, y); }
}
function nearestEgg(x, y) { const i = g.world.pick(x, y, 40); return i >= 0 && g.kind[i] === 3; }
function move(id, px, py) {
  const t = touches.get(id); if (!t) return; const [x, y] = view.toWorld(px, py), dx = x - t.x, dy = y - t.y; t.x = x; t.y = y; t.moved += Math.hypot(dx, dy); input.idle = 0; look(x, y);
  if (t.mode === 'pour') { if (t.moved > 60) seen.pour = true; g.pour(x, true, y); }
  else if (t.mode === 'pile' && t.moved > 10) { seen.stir = seen.stir || t.moved > 150; g.stir(x, y, dx, dy); }
  else if (t.mode === 'pull') { input.pull = Math.max(0, Math.min(1, (t.py - 0 - py) / -90)); if (input.pull >= 0.75) { t.mode = ''; g.pull(); } }
}
function up(id) {
  const t = touches.get(id); if (!t) return; touches.delete(id); if (!touches.size) input.look = null;
  if (t.mode === 'pour') { seen.pour = true; if (pourHold <= 0 && !pouringTouch()) g.pour(t.x, false, t.y); }
  if (t.mode === 'pull') { if (t.moved < 14) g.pull(); input.pull = 0; }   // 引かずに押すだけでも抜ける
}
function look(x, y) { lookObj.x = x; lookObj.y = y; input.look = lookObj; }
canvas.addEventListener('pointerdown', e => { e.preventDefault(); if (ready) down(e.pointerId, e.clientX, e.clientY); });
addEventListener('pointermove', e => { if (touches.has(e.pointerId)) move(e.pointerId, e.clientX, e.clientY); });
for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => up(e.pointerId));
for (const n of ['touchstart', 'touchmove', 'gesturestart', 'contextmenu', 'dblclick']) document.addEventListener(n, e => e.preventDefault(), { passive: false });
addEventListener('resize', resize);
document.addEventListener('visibilitychange', () => { last = 0; if (document.hidden) { for (const id of [...touches.keys()]) up(id); } });

// ---- 時間
let last = 0, acc = 0; const DT = 1000 / 60, ss = {};
function frame(now) {
  requestAnimationFrame(frame); if (!ready || frozen) { last = 0; return; }
  const dt = last ? Math.min(100, now - last) : DT; last = now; acc += dt; perf.dt += dt; let n = 0;
  while (acc >= DT - 0.5 && n < 3) { tick(); acc -= DT; n++; } if (n === 3) acc = 0;
  render(Math.max(0, Math.min(1, acc / DT)));
  ss.pouring = g.cloud.pouring; ss.chaining = g.chaining; ss.excite = g.excite; snd.step(ss);
}
function render(al) { const t = performance.now(); if (!view.draw.lost) view.render(g, P, g.phase === 'drain' || acc ? al : 1); perf.draw += performance.now() - t; perf.frames++; }

(async () => {
  resize(); await view.load(p => { if (load) load.style.setProperty('--p', p); });
  view.step(g, input); ready = true; if (load) { load.classList.add('done'); setTimeout(() => load.remove(), 900); }
  snd.music(0); requestAnimationFrame(frame);
})();

// ---- 検証フック
window.__game = {
  get g() { return g; }, view, P, fx, snd, perf, input, get ready() { return ready; },
  state: () => ({ ready, phase: g.phase, stage: g.stage, count: g.count, p: g.p, total: g.total, level: g.level, awake: g.world.stats.awake, bodies: g.world.n, particles: P.count, loops: g.loops, done: [...g.done], chaining: !!g.chaining, floor: g.floor, cloud: { ...g.cloud }, friend: g.friend, hint: hintKind, tick: view.tick }),
  step(n = 1) { for (let i = 0; i < n; i++) tick(); }, draw: () => view.render(g, P, 1), freeze(v) { frozen = v; last = 0; },
  tap: (x, y) => g.tap(x, y), pour: (x, on) => g.pour(x, on, 900), stir: (...a) => g.stir(...a), pull: () => g.pull(),
  goStage(k) { const need = [0, 110, 260, 430, 600][k]; let lim = 24000; g.pour(0, true, 900); while (g.count < need && g.phase === 'play' && lim-- > 0) { g.pour(Math.sin(lim * 0.008) * 480, true, 900); tick(); } g.pour(0, false, 0); },
  spawn(n) { const to = g.count + n; let lim = 12000; g.pour(0, true, 900); while (g.count < to && g.phase === 'play' && lim-- > 0) { g.pour(Math.sin(lim * 0.008) * 480, true, 900); tick(); } g.pour(0, false, 0); },
  sleepMode(m) { const w = g.world; w.wakeAll(); w.sleepMode = m; },
  screen: (x, y) => { const c = view.cam; return [view.vw / 2 + (x - c.x) * c.s, view.vh / 2 - (y - c.y) * c.s]; },
};
