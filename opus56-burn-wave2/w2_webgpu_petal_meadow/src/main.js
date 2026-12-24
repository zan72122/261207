import { World } from './world/world.js';
import { Renderer } from './core/renderer.js';
import { SHOTS, shotCam } from './shots.js';
import { PRINCESS } from './world/terrain.js';
import { loadPrincess } from './princess/princess.js';
import { controls } from './controls.js';
const q = new URLSearchParams(location.search), canvas = document.getElementById('c'), msg = document.getElementById('m'), logs = [];
async function main() {
  const seed = +(q.get('seed') || 1), only = q.get('zones') ? q.get('zones').split(',') : null, headless = q.has('headless');
  const t0 = performance.now(); await new Promise((r) => setTimeout(r, 30)); const w = new World(seed, only).build(); logs.push(['世界生成', Math.round(performance.now() - t0)]);
  if (headless) { canvas.width = +(q.get('w') || 960); canvas.height = +(q.get('h') || 540); canvas.style.width = canvas.width + 'px'; canvas.style.height = canvas.height + 'px'; }
  else { const s = Math.min(devicePixelRatio || 1, 1.5); canvas.width = Math.round(innerWidth * s); canvas.height = Math.round(innerHeight * s); }
  const r = await Renderer.create(canvas, { quality: q.get('q') || 'high' }); const ov = {}; for (const k of ['scale', 'dens', 'petals', 'msaa', 'drift0']) if (q.has(k)) ov[k] = +q.get(k); Object.assign(r.q, ov); if (!headless || q.get('sky') === 'map') r.q.skyW = 3072; /* 実時間表示では空を細かい全天図へ焼き、重い時はそれを引く */ if (q.get('sky') === '0' || q.get('sky') === 'map') r.skyHi = false;
  r.prPos = [PRINCESS.x, w.T.heightAt(PRINCESS.x, PRINCESS.z), PRINCESS.z]; if (q.get('princess') !== '0') r.princess = await loadPrincess(); await r.init(w, (k, t) => logs.push([k, Math.round(t)]));
  const app = { r, w, logs, shots: SHOTS, cam: (c) => r.setCam(typeof c === 'string' ? shotCam(w, c) : c), sim: async (sec, dt = 1 / 20) => { const n = Math.round(sec / dt); for (let i = 0; i < n; i++) { r.step(dt); if (i % 24 === 23) await r.d.queue.onSubmittedWorkDone(); } await r.d.queue.onSubmittedWorkDone(); }, frame: async () => { r.render(); await r.d.queue.onSubmittedWorkDone(); }, stats: () => r.stats(), measure: () => r.measure(), errors: () => r.errors };
  window.__app = app; r.setCam(shotCam(w, 'wide')); msg.remove();
  if (!headless) controls(app, canvas); window.__ready = true;
}
main().catch((e) => { msg.textContent = '表示できません：' + e.message; console.error(e.stack || e); window.__fail = String(e.stack || e); });
