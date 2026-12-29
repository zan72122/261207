// 題名の文字を輪郭線にして index.html に埋め込む（Mochiy Pop One / SIL OFL 1.1）
import opentype from 'opentype.js'; import { readFileSync } from 'fs';
export function title(font) {
  const f = opentype.parse(readFileSync(font).buffer), L = ['たまごを', 'わらないで'], out = []; let i = 0; const s = 150;
  L.forEach((w, r) => { const adv = [...w].map((c) => (f.charToGlyph(c).advanceWidth / f.unitsPerEm) * s * 0.96), tot = adv.reduce((a, b) => a + b); let x = 500 - tot / 2 + (r ? 14 : -14); [...w].forEach((c, k) => { const d = f.getPath(c, -adv[k] / 2, 54, s).toPathData(0); const cx = Math.round(x + adv[k] / 2), cy = Math.round(100 + r * 150 + (k % 2 ? 7 : -7)), rot = [-6, 5, -3, 6, -5][(k + r) % 5]; out.push(`<g transform="translate(${cx} ${cy}) rotate(${rot})"><g class="l" style="--i:${i}"><path id="g${i}" d="${d}"/><g class="h a"><use href="#g${i}" class="o"/><use href="#g${i}"/></g><g class="h b"><use href="#g${i}" class="o"/><use href="#g${i}"/></g></g></g>`.replace(`<path id="g${i}" d="${d}"/>`, '')); out.defs = (out.defs || '') + `<path id="g${i}" d="${d}"/>`; i++; x += adv[k]; }); });
  const z = (y) => Array.from({ length: 9 }, (_, k) => `${-100 + k * 25},${y + (k % 2 ? 13 : -13)}`).join(' ');
  return `<svg id="title" viewBox="0 0 1000 340" role="img" aria-label="たまごを わらないで"><defs>${out.defs}<clipPath id="ca"><polygon points="-120,-130 120,-130 120,6 ${z(6).split(' ').reverse().join(' ')} -120,6"/></clipPath><clipPath id="cb"><polygon points="-120,130 120,130 120,6 ${z(6).split(' ').reverse().join(' ')} -120,6"/></clipPath></defs>${out.join('')}</svg>`;
}
