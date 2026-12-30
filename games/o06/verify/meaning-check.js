// 意味マップと実装の突き合わせ。node verify/meaning-check.js [--write]
// 実装から「起きること・さわれるもの・立体」を機械的に数え、verify/meaning.js の表と、両方向で一致するか調べる。片方にしかないものがあれば失敗。
const fs = require('fs'), path = require('path'), cp = require('child_process'), root = path.join(__dirname, '..'), T = require('./meaning.js'), { sandbox } = require('./sim.js'); let ng = 0;
const uniq = a => [...new Set(a)].sort(), eq = (name, code, table) => { const x = code.filter(k => !table.includes(k)), y = table.filter(k => !code.includes(k)); if (x.length || y.length) ng++; console.log((x.length || y.length ? '×' : '○'), name, '実装', code.length, '/ 表', table.length, x.length ? '表にない:' + x : '', y.length ? '実装にない:' + y : ''); };
const events = (src) => uniq([...[...src.matchAll(/\bev\('([a-zA-Z]+)'/g)].map(m => m[1]), ...[...src.matchAll(/(?:o\.push|o = )\(\['([a-z]+)'/g)].map(m => m[1]).filter(k => k !== 'ice' && k !== 'echo')]); // 指揮者の ice・echo は、iceSong・echo の合図として出る
const src = fs.readFileSync(path.join(root, 'js/game.js'), 'utf8'), dup = T.map(t => t.key).filter((k, i, a) => a.indexOf(k) !== i); if (dup.length) { ng++; console.log('× 重なった項目', dup); }
// 1. できごとの名前（ソースから全部）
const evs = events(src), tev = T.flatMap(t => t.ev); eq('できごと', evs, uniq(tev)); if (tev.length !== uniq(tev).length) { ng++; console.log('× 二つの項目が同じできごとを持つ'); }
// 2. さわったときの受けとられ方と、できごとが本当に起きるか（一晩ずつ、実際に遊んで数える）
const touched = {}, seen = {}; let { S, W } = sandbox();
function kindOf(r, P, before) { if (r === 'pet') return P.animal.sp; if (r === 'moon' || r === 'crystal' || r === 'asleep') return r; if (r === 'lamp') { const l = P.lamp; return P.fresh ? (l.tree ? (l.tree.kind === 'bare' ? 'bare' : 'tree') : l.kind === 1 ? 'ice' : 'snow') : before.get(l) ? 'lamp' + l.kind : 'ember'; } if (r === 'tree') return P.tap; const e = S.log.slice(before.n).map(q => q[2]); return r === 'sky' ? (e.includes('ripple') ? 'aurora' : 'sky') : 'snow'; }
for (const [sd, calm] of [[11, 0], [28, 0], [45, 1], [62, 1]]) { // 前の二晩はせわしなく、あとの二晩はゆっくり遊ぶ
  ({ S, W } = sandbox()); let log = null, n = 0; const take = () => { if (S.log !== log) { log = S.log; n = 0; } for (; n < log.length; n++) seen[log[n][2]] = (seen[log[n][2]] || 0) + 1; }; // 夜がかわると記録は新しくなる
  S.resize(1194, 834, 1); S.newNight(0, sd); S.fade = 0; let r0 = sd; const r = () => (r0 = (r0 * 16807) % 2147483647) / 2147483647; let next = calm ? 14 : .8;
  if (!calm) for (const t of W.props.filter(p => p.kind[0] === 'f' && p.tag !== 'momo').slice(0, 1)) { // 三種の灯ろうは、運まかせにせず名ざしでさわる
    const tap = (x, y) => { const b = new Map(S.lamps.map(l => [l, l.lit])); b.n = S.log.length; const res = S.down('p', x, y), k = kindOf(res, S.pointers.get('p'), b); touched[k] = (touched[k] || 0) + 1; S.up('p'); take(); };
    tap(...S.proj(t.x - .3, t.y + S.treeH(t) * .35, t.z + .6)); for (let i = 0; i < 150; i++) S.update(1 / 30); const l = S.lamps.find(l => l.tree === t); if (l) tap(...S.proj(l.x, l.gy + l.h, l.z)); next = S.t + 1; }
  while (S.t < (calm ? 420 : 260) && S.night === 0) { S.update(1 / 30); take(); if (S.t < next) continue; next = S.t + (S.phase === 'play' ? 1.1 : .8) * (calm ? (S.lamps.length === 5 && S.t < 100 ? 22 : 7) : 1); let x = 1194 * r(), y = 834 * r(); const f = r();
    if (S.phase === 'play' && f < .4) { const d = S.cells.filter(c => c.l < .3); if (d.length) { const c = d[Math.floor(r() * d.length)]; x = c.sx; y = c.sy; } } else if (f < .62) { const F = S.animals.filter(a => a.found), a = F[Math.floor(r() * F.length)]; if (a) [x, y] = S.proj(a.x, a.y + .3, a.z); } else if (f < .68) { const t = r() < .4 ? W.props.find(p => p.kind === 'bare') : W.props[Math.floor(r() * W.props.length)]; [x, y] = S.proj(t.x, t.y + 1, t.z); } else if (f < .74) { const m = S.moonPos(); [x, y] = S.skyProj(m.az, m.el); } else if (f < .80 && S.lamps.length) { const k = Math.floor(r() * 3), G = S.lamps.filter(l => l.kind === k), l = (G.length ? G : S.lamps)[Math.floor(r() * (G.length || S.lamps.length))]; [x, y] = S.proj(l.x, l.gy + .4, l.z); } else if (f < .86 && S.phase === 'play') { const p = W.pond; [x, y] = S.proj(p.x - 1.4 * W.flip, 0, p.z + .6); } else if (f < .90) { const l = S.lamps.find(l => !l.lit); if (l) [x, y] = S.proj(l.x, l.gy + .3, l.z); }
    const b = new Map(S.lamps.map(l => [l, l.lit])); b.n = S.log.length; const res = S.down('p', x, y), P = S.pointers.get('p'); let k = kindOf(res, P, b); if (res === 'tree') k = W.props.some(p => p.kind === 'bare' && Math.hypot(S.proj(p.x, p.y + 1, p.z)[0] - x) < 60) ? 'bare' : 'tree'; touched[k] = (touched[k] || 0) + 1;
    const other = S.lamps.find(l => P && l !== P.lamp && l.kind === 0); if (res === 'lamp' && other && r() < .35) { const q = S.proj(other.x, other.gy, other.z); for (let i = 1; i <= 20; i++) { S.move('p', x + (q[0] - x) * i / 20, y + (q[1] - y) * i / 20); S.update(1 / 30); } } else if (r() < .3) { for (let i = 0; i < 8; i++) { S.move('p', x + (r() - .5) * i * 60, y + (r() - .5) * i * 40); S.update(1 / 30); } } S.up('p'); }
  take();
}
eq('さわれるもの', Object.keys(touched).sort(), uniq(T.flatMap(t => t.touch || []))); console.log('   さわった回数', JSON.stringify(touched)); const never = evs.filter(k => !seen[k]); if (never.length) { ng++; console.log('× 4晩で一度も起きないできごと', never); } else console.log('○ できごとは4晩ですべて実際に起きた', JSON.stringify(seen));
// 3. 立体、たまるもの、そのほか
eq('立体', [...W.meshList].sort(), uniq(T.flatMap(t => t.mesh || []))); eq('動物の種類', uniq(S.animals.map(a => a.sp)), T.filter(t => (t.mesh || []).includes(t.key) && (t.touch || []).includes(t.key) && !/^lamp|^bare/.test(t.key)).map(t => t.key).sort());
for (const t of T) { if (t.seen && !(t.seen in S)) { ng++; console.log('× 実装にない', t.key, t.seen); } if (t.code && !fs.readFileSync(path.join(root, t.code[0]), 'utf8').includes(t.code[1])) { ng++; console.log('× 実装にない', t.key, t.code); } if (!(t.touch || t.ev.length || t.mesh || t.seen || t.code)) { ng++; console.log('× 実装との結びつきがない', t.key); } if (!t.law || !t.mean || !t.act) { ng++; console.log('× 書きもれ', t.key); } }
// 4. 第1次・第2次の区別（第1次のソースが履歴にあれば、そこから数えて確かめる）
try { const old = events(cp.execFileSync('git', ['show', 'cc4a87ec:games/o06/js/game.js'], { cwd: root, encoding: 'utf8', maxBuffer: 1 << 24, stdio: ['ignore', 'pipe', 'ignore'] })); eq('第1次のできごと', old, uniq(T.filter(t => t.gen === 1).flatMap(t => t.ev))); eq('第2次で増えたできごと', evs.filter(k => !old.includes(k)), uniq(T.filter(t => t.gen === 2).flatMap(t => t.ev))); } catch (e) { console.log('― 第1次のソースが手元にないので、第1次との比較は省略'); }
// 5. 件数と、SEMANTIC_MAP.md
const g1 = T.filter(t => t.gen === 1).length, g2 = T.length - g1, cats = uniq(T.map(t => t.cat)).length, N = c => T.filter(t => t.cat === c), HEAD = { さわる: 'さわるもの', 待つ: '待つと起きること', たまる: 'たまるもの', けしき: 'けしき', 場面: '場面' };
const md = `# 意味マップ — しずかな ゆきの よる

谷にあるもの・起きることを、一件ずつ「世界の中で何なのか」で書いた表。**全 ${T.length} 件**（第1次 ${g1} 件 ＋ 第2次 ${g2} 件）。

- 正本は \`verify/meaning.js\`。このファイルは \`node verify/meaning-check.js --write\` で作るので、手で直さない
- \`node verify/meaning-check.js\` は、実装から機械的に数えたもの（できごと ${evs.length} 種・さわれるもの ${uniq(T.flatMap(t => t.touch || [])).length} 種・立体 ${W.meshList.length} 種）と、この表を両方向で突き合わせる。片方にしかないものがあれば失敗する
- 「約束」は WORLDVIEW.md の番号。「第2次」の列の番号は、PROGRESS.md の拡充案の番号

| 分類 | 件数 | うち第2次 |
|---|---|---|
${Object.keys(HEAD).map(c => `| ${HEAD[c]} | ${N(c).length} | ${N(c).filter(t => t.gen === 2).length} |`).join('\n')}
| **合計** | **${T.length}** | **${g2}** |

第2次の 8 案との対応：案1・2・3・4・6・7 は各 1 件、案8 は 2 件（場面と、そのあいだのさわり方）、案5 は新しい件を増やさず、第1次の「風」を広げた。件数が案の数と同じ 8 になるのは偶然。

第1次からあり、第2次で中身を広げたもの：${T.filter(t => t.gen === 1 && t.idea).map(t => `${t.name}（案${t.idea}）`).join('、')}。
${Object.keys(HEAD).map(c => `
## ${HEAD[c]}（${N(c).length}件）

| 名前 | 世界の中の意味 | 起きること | つながる先 | 約束 | 第2次 | 実装 |
|---|---|---|---|---|---|---|
${N(c).map(t => `| ${t.name} | ${t.mean} | ${t.act} | ${t.next} | ${t.law} | ${t.gen === 2 ? '新・案' + t.idea : t.idea ? '拡・案' + t.idea : ''} | ${[...(t.touch || []).map(k => 'さわる:' + k), ...t.ev, ...(t.mesh || []).map(k => '立体:' + k), ...(t.seen ? ['S.' + t.seen] : []), ...(t.code ? [t.code[1]] : [])].map(k => '`' + k + '`').join(' ')} |`).join('\n')}`).join('\n')}
`;
const f = path.join(root, 'SEMANTIC_MAP.md'); if (process.argv.includes('--write')) fs.writeFileSync(f, md); if (!fs.existsSync(f) || fs.readFileSync(f, 'utf8') !== md) { ng++; console.log('× SEMANTIC_MAP.md が表と違う（--write で作り直す）'); } else console.log('○ SEMANTIC_MAP.md', T.length, '件 = 第1次', g1, '+ 第2次', g2);
console.log(ng ? `不一致 ${ng}` : 'すべて一致'); process.exit(ng ? 1 : 0);
