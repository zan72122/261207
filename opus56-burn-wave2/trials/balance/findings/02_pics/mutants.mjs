// わざと壊した版（読み込みのときだけ差し替える）と、検出の表づくり。
//   node findings/02_pics/mutants.mjs [--ids original,p01,…] [--seed 1] [--out findings/02_pics/mutants.jsonl] [--save 画像の置き場]
import { appendFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROOT, loadGame, closeBrowser, argv } from '../../core/run.mjs';
import { pics } from '../../core/pics.mjs';
const one = (t, a, b) => { const n = t.split(a).length - 1; if (n !== 1) throw new Error(`差し替えの場所が ${n} 個: ${a.slice(0, 60)}`); return t.replace(a, () => b); };
const M = (id, name, fn, only) => ({ id, name, only, mutate: (t, f) => f === 'index.html' ? fn(t) : t });
const LIST = [
  M('original', '原本', t => t),
  M('p01', '玉のシェーダーが、ふちで数でない値（NaN）を出す（作者の守りも外す）', t => one(t, 'if(!(dot(c,vec3(1.))<1e5))c=vec3(.4)*A;', 'c*=pow(.93-e,.1);')),
  M('p02', '庭の置き物のシェーダーが、一部で NaN を出す（あとの段の守りで、画面ではほぼ隠れる）', t => one(t, '  vec3 c=shade(vP,N,alb,ao,m,sh);\n#ifdef PEARL', '  vec3 c=shade(vP,N,alb,ao,m,sh); c*=mix(1.,pow(N.x+.9,.3),.05);\n#ifdef PEARL')),
  M('p03', '合成の抜け：ぼけと庭を合わせる段を描かない', t => one(t, "bindT(7, F.dof.t); gl.uniform2fv(u.uFocus, R.focus); tri();", 'bindT(7, F.dof.t); gl.uniform2fv(u.uFocus, R.focus);')),
  M('p04', '合成の抜け：光のにじみを広げる段を描かない', t => one(t, 'gl.uniform4f(u.uRes, 1 / s.w, 1 / s.h, .85, 0); tri(); }', 'gl.uniform4f(u.uRes, 1 / s.w, 1 / s.h, .85, 0); }')),
  M('p05', '47コマに1回だけ、庭を描く前の clear が抜ける', t => one(t, 'gl.clearColor(.5, .6, .7, 1); gl.clear(gl.DEPTH_BUFFER_BIT | gl.COLOR_BUFFER_BIT);', 'gl.clearColor(.5, .6, .7, 1); if ((R.fr || 0) % 47 !== 46) gl.clear(gl.DEPTH_BUFFER_BIT | gl.COLOR_BUFFER_BIT);')),
  M('p06', '47コマに1回だけ、最後の合成が抜けて黒くなる', t => one(t, 'gl.uniform4f(u.uG, .12, .42, 0, 0); tri();', 'gl.uniform4f(u.uG, .12, .42, 0, 0); if ((R.fr || 0) % 47 === 46) { gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); } else tri();')),
  M('p07', '最後の合成が、画面の下半分しか描かない', t => one(t, "gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, R.w, R.h);", "gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, R.w, R.h >> 1);")),
  M('p08', '画面の右はしに6画素の描き残し', t => one(t, "gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, R.w, R.h);", "gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, R.w - 6, R.h);")),
  M('p09', '大きさが変わったとき、描画先を作り直さない', t => one(t, 'cv.width = w; cv.height = h; const F = R.fb;', 'cv.width = w; cv.height = h; if (!force) return; const F = R.fb;')),
  M('p10', '玉のシェーダーが、いま描いている絵そのものを読む（してはいけない組み合わせ）', t => one(t, 'bindT(5, F.a.t); drawBubbles();', 'bindT(5, F.hdr.t); drawBubbles();')),
  M('p11', '玉がまるごと描かれない', t => one(t, 'bindT(5, F.a.t); drawBubbles(); ', 'bindT(5, F.a.t); ')),
  M('p12', '夜だけ、明るさの調整が10倍になる', t => one(t, '...m3(pal.cs, K), pal.ex]', '...m3(pal.cs, K), S.phase > 1.5 ? pal.ex * 10 : pal.ex]'), '庭,時刻'),
];
export default LIST;
if (process.argv[1] && resolve(process.argv[1]) === resolve(new URL(import.meta.url).pathname)) {
  const a = argv(), all = LIST, ids = a.ids ? String(a.ids).split(',') : all.map(m => m.id), out = resolve(ROOT, a.out || 'findings/02_pics/mutants.jsonl'), game = await loadGame('m09'), share = {}, cur = {}; mkdirSync(dirname(out), { recursive: true });
  for (const id of ids) { const m = all.find(q => q.id === id), t = Date.now(); cur.m = m; try { const R = await pics(game, {}, { par: 1, seed: a.seed ? +a.seed : 1, share, only: String(a.only || m.only || '庭,417,遊んで').split(','), save: a.save && resolve(a.save, id), open: { mutate: (x, f) => cur.m.mutate(x, f) } }); const bad = R.flatMap(r => r.bad.map(b => ({ scene: r.name, ...b }))); appendFileSync(out, JSON.stringify({ id, name: m.name, seed: a.seed ? +a.seed : 1, sec: Math.round((Date.now() - t) / 1000), scenes: R.map(r => r.name), bad, info: R.map(r => ({ name: r.name, ...r.info })) }) + '\n'); console.log(`${id} ${m.name} … ${bad.length} 件（${Math.round((Date.now() - t) / 1000)}秒）`); for (const b of bad) console.log(`   ${b.scene}: ${b.id} … ${b.detail}`); } catch (e) { console.log(`${id} 道具の問題: ${e}`); if (share.o) { await share.o.close(); share.o = null; } } }
  if (share.o) await share.o.close(); await closeBrowser(); process.exit(0);
}
