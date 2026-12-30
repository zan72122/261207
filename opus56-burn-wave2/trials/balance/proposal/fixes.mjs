// m09 への反映案（直しの一覧）。原本の「ちょうど1か所」に当たる文字列だけを差し替える。原本そのものは書き換えない。
// 差分を作る： node proposal/fixes.mjs   → proposal/m09-fix.patch（原本 → 直した版）
// 確かめる：   node proposal/check.mjs    → 原本と直した版に、同じスモークテストを当ててくらべる
import { readFile, writeFile, mkdtemp } from 'node:fs/promises'; import { join, dirname } from 'node:path'; import { fileURLToPath } from 'node:url'; import { execFileSync } from 'node:child_process'; import { tmpdir } from 'node:os';
const here = dirname(fileURLToPath(import.meta.url));
export const fixes = [
  { id: 'boot-tap', what: '起動しおわる前のタップで例外が出る', find: `cv.addEventListener('pointerdown', e => { e.preventDefault(); try {`, to: `cv.addEventListener('pointerdown', e => { e.preventDefault(); if (!R.fr) return; try {` },
  { id: 'keep-lamp', what: '描画が止められたとき、ランタンへ飛んでいる光が失われる', find: `on: S.lampOn ? [...S.lampOn] : null,`, to: `on: S.P.reduce((o, p) => { if (p.kind === 2) o[p.lamp]++; return o; }, S.lampOn ? [...S.lampOn] : Array(NL).fill(0)),` },
  { id: 'keep-sky', what: '山場の最中に描画が止められると、空の時刻が進まない', find: `phase: Math.round(S.phaseT),`, to: `phase: S.climaxes,` },
  { id: 'keep-jar', what: 'ビンが300粒になった瞬間に描画が止められると、粒が減る', find: `pearls: Math.min(JAR.cap - 1, S.pearls + S.pearlQ.length), jars: S.jars,`, to: `pearls: (S.pearls + S.pearlQ.length) % JAR.cap, jars: S.jars + Math.floor((S.pearls + S.pearlQ.length) / JAR.cap),` },
  { id: 'keep-flower', what: '山場の最中に描画が止められると、咲くはずの花が失われる', find: `e.preventDefault(); try { sessionStorage.setItem(KEEP,`, to: `e.preventDefault(); try { if (S.climax) { if (!S.climax.seeds) pickSeeds(S.climax); for (const f of S.climax.seeds) S.flowers[f].goal = 1; } sessionStorage.setItem(KEEP,` },
  { id: 'audio-pile', what: '音だけが止められているあいだの返事の音がたまり、もどった瞬間にまとめて鳴る', find: `  for (const e of S.ev) sfx(e, now); `, to: `  if (c.state === 'running') AU.ran = true; if (c.state === 'running' || !AU.ran) for (const e of S.ev) sfx(e, now); // 一度鳴ったあとに止められているあいだの音は捨てる` },
  { id: 'merge-twice', what: '玉が同じコマに2つの相手へ溶けこみ、もういない玉を溶かし続ける', find: `const c = B[j]; if (c.dead || c.into || a.dead || c.leave`, to: `const c = B[j]; if (c.dead || c.into || a.dead || a.into || c.leave` },
  { id: 'hero-eaten', what: '山場の玉が、より重いつかんだ玉に飲みこまれて描かれなくなる', find: `A = a.m >= c.m ? a : c, C = A === a ? c : a, s =`, to: `A = a.hero ? a : c.hero ? c : a.m >= c.m ? a : c, C = A === a ? c : a, s =` },
];
export const apply = (src, ids) => { for (const f of fixes) { if (ids && !ids.includes(f.id)) continue; const n = src.split(f.find).length - 1; if (n !== 1) throw new Error(`${f.id}: 当たった数が ${n}`); src = src.replace(f.find, () => f.to); } return src; };
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const src = await readFile(join(here, '../games/m09/game/index.html'), 'utf8'), dir = await mkdtemp(join(tmpdir(), 'm09-')), A = join(dir, 'a.html'), B = join(dir, 'b.html'); await writeFile(A, src); await writeFile(B, apply(src));
  let out = ''; try { execFileSync('diff', ['-u', '--label', 'a/games/m09/index.html', '--label', 'b/games/m09/index.html', A, B]); } catch (e) { out = e.stdout.toString(); } await writeFile(join(here, 'm09-fix.patch'), out); console.log(`${fixes.length} 件を差し替え、${out.split('\n').length} 行の差分を書いた`);
}
