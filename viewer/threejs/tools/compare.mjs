// node compare.mjs — 左: 元の静止画 / 右: ビューワー の比較画像を ../compare/ に作る
import sharp from 'sharp'; import fs from 'fs'; import path from 'path';
const HERE = path.dirname(new URL(import.meta.url).pathname); const O = path.resolve(HERE, '../../../opus56-methodtest/threejs/shots'), V = path.resolve(HERE, '../.cache/shots'), OUT = path.resolve(HERE, '../compare'); fs.mkdirSync(OUT, { recursive: true });
const pairs = { full: '01_full', uni: '02_unicorn_and_princess', port: '03_princess_portrait', face: '04_princess_face', touch: '05_touch_melting', garden: '06_puddle_and_flowers', swan: '07_ice_swan', chand: '08_chandelier', body: '09_dress' };
for (const [k, n] of Object.entries(pairs)) {
  const H = 540; const a = await sharp(`${O}/${n}.png`).resize({ height: H }).toBuffer({ resolveWithObject: true });
  const b = await sharp(`${V}/${k}.png`).resize({ height: H }).toBuffer({ resolveWithObject: true });
  await sharp({ create: { width: a.info.width + b.info.width + 8, height: H, channels: 3, background: '#222' } }).composite([{ input: a.data, left: 0, top: 0 }, { input: b.data, left: a.info.width + 8, top: 0 }]).jpeg({ quality: 85 }).toFile(`${OUT}/${n}.jpg`);
}
