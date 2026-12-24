// 地形の陰影図を PGM 風に書き出して形を目視する（開発用）
import fs from 'node:fs'; import { World } from '../src/world/world.js';
const t0 = Date.now(); const w = new World(1); w.terrainOnly(); console.log('terrain', Date.now() - t0, 'ms');
const N = 700, ext = +process.argv[2] || 700, cx = +process.argv[3] || 0, cz = +process.argv[4] || -250, b = Buffer.alloc(N * N * 3); let lo = 1e9, hi = -1e9;
for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = cx + (i / N - 0.5) * 2 * ext, z = cz + (j / N - 0.5) * 2 * ext, h = w.T.heightAt(x, z), n = w.T.normalAt(x, z, 1.5); lo = Math.min(lo, h); hi = Math.max(hi, h); const l = Math.max(0.05, n[0] * 0.75 + n[1] * 0.45 - n[2] * 0.2), sh = ext < 1024 ? w.T.shelterAt(x, z) : 0, o = (j * N + i) * 3, iso = Math.abs((h / 5) % 1) < 0.06 ? 0.8 : 1; b[o] = 235 * l * iso; b[o + 1] = 235 * l * iso * (1 - 0.6 * sh); b[o + 2] = 235 * l * iso; }
fs.writeFileSync(process.argv[5], Buffer.concat([Buffer.from(`P6 ${N} ${N} 255\n`), b])); console.log('h', lo.toFixed(1), hi.toFixed(1), 'hill', w.T.heightAt(0, 0).toFixed(2), 'village', w.T.heightAt(20, -430).toFixed(1), 'tower', w.T.heightAt(150, -520).toFixed(1), 'hollow', w.T.heightAt(-58, -95).toFixed(1));
const f = (x, z) => w.T.flowAt(x, z, -1, -0.2).map((v) => v.toFixed(2)).join(','); console.log('flow top', f(0, 0), 'valley', f(0, -300), 'hollow', f(-58, -95));
