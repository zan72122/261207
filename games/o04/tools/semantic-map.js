/* 意味マップの検査と書き出し。 node tools/semantic-map.js [write]
   ①表と実装（O04.reg）の種類が1対1か ②全部を実際に触って、動き・音・粒のうち二つ以上が返るか ③しぐさ・溜まるものが働くか ④画面のどこを触っても返事があるか */
const T = require('./shot.js'), fs = require('fs'), path = require('path'), { THINGS, GESTURES, STORES } = require('./semantics.js');
(async () => {
  const bad = [], ok = (c, m) => { if (!c) bad.push(m); return c; };
  const prep = async (w = 597, h = 417) => { const o = await T.open({ w, h }); await o.p.evaluate(() => { O04.S.touched = true; document.getElementById('t')?.remove(); window.snd = 0; for (const k of Object.keys(SND)) { if (typeof SND[k] !== 'function' || ['start','tick','set','stretch'].includes(k)) continue; const f = SND[k]; SND[k] = (...a) => { snd++; return f.apply(SND, a); }; }
    window.move = () => { const B = O04.B, S = O04.S; let e = 0; for (const f of O04.fruits) if (f.on) { for (let i = 0; i < f.s.v.length; i += 7) e += Math.abs(f.s.v[i]); e += f.s.contacts.length; } const m = { fruit: e > 1, gum: O04.gums.some(b => !b.home && Math.hypot(...b.v) > 1), half: O04.halves.some(h => Math.abs(h.kv||0) > 1), orn: O04.orns.some(o => o.sw > .4), rope: Math.abs(S.rv||0) > .2, sun: O04.flowers.some(f => f.nod > .3), leaf: O04.g.gust[2] > .3 && O04.g.gust[3] < 9, flower: B.flora.some(f => Math.abs(f.w) > 2), sea: !!B.wave, cloud: B.rain > 0, sky: B.wind > .3, sand: O04.sandN > 0, night: O04.parts.length > 5 }; m.giant = m.fruit; return m; };
    const G = O04.g, a = G.groove.bind(G), b = G.stamp.bind(G); O04.sandN = 0; G.groove = (...q) => { O04.sandN++; a(...q); }; G.stamp = (...q) => { O04.sandN++; b(...q); };
    window.calm = () => { for (const p of [...O04.ptrs.keys()]) ptr('up', p, 0, 0); O04.B.wave = null; O04.B.wind = 0; O04.B.rain = 0; O04.sandN = 0; O04.parts.length = 0; O04.g.gust[2] = 0; O04.S.rv = 0; for (const f of O04.flowers) f.nod = 0; for (const f of O04.B.flora) f.w = 0; for (const b of O04.gums) { b.v = [0,0,0]; b.life = 1e9; } for (const o of O04.orns) o.sw = 0; for (const h of O04.halves) h.kv = 0; snd = 0; };
    window.find = (k, w = innerWidth, h = innerHeight) => { for (let r = 0; r < 4; r++) for (let y = 3 + r*2; y < h; y += 8) for (let x = 3 + r*2; x < w; x += 8) if (O04.pick(x, y).k === k) return [x, y]; return null; }; }); return o; };
  const jobs = [];
  /* ①② */
  jobs.push((async () => { const o = await prep(), { p } = o, R = {}; const keys = await p.evaluate(() => Object.keys(O04.reg)); const A = Object.keys(THINGS);
    ok(keys.length === A.length && A.every(k => keys.includes(k)), `種類が合わない 表${A.length} 実装${keys.length}: ${keys.filter(k => !A.includes(k)).concat(A.filter(k => !keys.includes(k)))}`);
    const probe = async (k, set) => { const r = await p.evaluate(([k]) => { calm(); const q = find(k); if (!q) return { miss: 1 }; calm(); snd = 0; ptr('down', 1, ...q); const s0 = snd, n0 = O04.parts.length; run(.05); const r = { at: q.map(Math.round), move: !!move()[k], snd: s0 > 0 || snd > 0, part: n0 > 0 || O04.parts.length > 0 }; ptr('up', 1, 0, 0); return r; }, [k]); R[k] = r; if (ok(!r.miss, `${THINGS[k].name}：画面に見つからない`)) ok(r.move + r.snd + r.part >= 2, `${THINGS[k].name}：返事が二つに足りない ${JSON.stringify(r)}`); };
    await p.evaluate(() => run(1)); for (const k of ['rope', 'sun', 'leaf', 'sand', 'sea', 'cloud', 'sky', 'fruit']) await probe(k);
    await p.evaluate(() => { calm(); for (const i of [0,3,4]) grow(i, [i===0?3:0, i===3?3:0, i===4?3:0], 1); run(.3); O04.fruits[3].C = .99; O04.work(O04.fruits[3], .5, 0); run(3.2); }); for (const k of ['gum', 'orn', 'flower']) await probe(k);
    await p.evaluate(() => { calm(); let n = 0; while (!O04.S.fest && n++ < 12) { for (let i = 0; i < 7; i++) if (O04.fruits[i].on) grow(i, [1,1,1], 1); run(.1); const f = O04.fruits.find(f => f.on); if (f) O04.ignite(f); run(4); } run(6); }); await probe('giant');
    await p.evaluate(() => { calm(); const f = O04.fruits[7]; f.G = 1; O04.ignite(f); run(4); }); await probe('night'); await probe('half'); o.R = R; exports.R = R; ok(!o.log.some(l => /^ERR|error:/.test(l)), o.log.filter(l => /^ERR|error:/.test(l)).join()); await o.close(); return R; })());
  /* ③ */
  jobs.push((async () => { const o = await prep(), { p } = o; const r = await p.evaluate(() => { run(1); const F = O04.fruits, B = O04.B, q = {}, mix = f => { const m = f.mix, k = m.indexOf(Math.max(...m)); return k; }; const zero = i => { F[i].mix = [0,0,0]; F[i].G = .3; F[i].s.St = O04.size(F[i], .3); };
      zero(0); for (let i = 0; i < 4; i++) tap(0); q.tap = mix(F[0]) === 0 && F[0].G > .5; zero(1); drag(1, 1, .75, 0, .3, 1.2); ptr('up', 1, 0, 0); q.pull = mix(F[1]) === 1 && !F[1].up; zero(2); ptr('down', 1, ...at(2)); run(1.5); ptr('up', 1, 0, 0); q.press = mix(F[2]) === 2; run(1);
      zero(5); F[5].mix = [0,0,2]; run(1); const z0 = F[5].s.hz, x0 = F[5].s.hx; drag(5, 1, .4, -2.2, .5, .3); q.lift = F[5].s.fy > .5 && F[5].up; const d0 = O04.sandN; ptr('up', 1, 0, 0); run(2.4); q.drop = F[5].s.fy === 0 && O04.sandN > d0 && Math.hypot(F[5].s.hx - x0, F[5].s.hz - z0) > .1;
      const s = find('sand', innerWidth, innerHeight), n0 = O04.sandN; ptr('down', 2, ...s); for (let i = 0; i < 12; i++) { ptr('move', 2, s[0] + i*4, s[1] + 2); run(1/60); } ptr('up', 2, 0, 0); q.draw = O04.sandN - n0 > 6;
      grow(4, [0,0,3], 1); run(.2); q.ripe = O04.flowers.some(f => f.T === 1) || (O04.work(F[3], 1, 0), O04.flowers.some(f => f.T === 1)); O04.ignite(F[4]); run(6); q.split = O04.orns.length > 0; q.flora = B.flora.length > 0; q.dents = B.dents.length > 0; return q; });
    for (const k in GESTURES) ok(r[k], `しぐさ「${GESTURES[k].name}」が働かない`); for (const k in STORES) ok(r[k], `溜まるもの「${STORES[k].name}」が増えない`); await o.close(); return r; })());
  /* ④ */
  const scan = async (name, set) => { const o = await prep(), { p } = o; const r = await p.evaluate(set => { run(1); if (set) { if (set > 1) O04.S.count = 11; for (let i = 0; i < 7; i++) grow(i, [1,1,1], 1); run(.1); O04.ignite(O04.fruits[0]); run(set > 1 ? 14 : 4); if (set > 2) { O04.fruits[7].G = 1; O04.ignite(O04.fruits[7]); run(3.5); } }
      let n = 0, sil = [], kinds = {}; const t0 = O04.S.t; for (let y = 8; y < innerHeight; y += 17) for (let x = 8; x < innerWidth; x += 17) { calm(); O04.S.fwT = -9; O04.B.rain = 0; for (const f of O04.fruits) { if (f.i < 7) f.G = Math.min(f.G, .3); f.C = 0; } const k = O04.pick(x, y).k; ptr('down', 1, x, y); const a = (snd > 0) + (O04.parts.length > 0) + !!move()[k]; ptr('up', 1, x, y); n++; kinds[k] = (kinds[k]||0) + 1; if (a < 2) sil.push([x, y, k]); } return { n, sil: sil.length, ex: sil.slice(0, 5), kinds, fest: O04.S.fest }; }, set); ok(!r.sil, `${name}：返事のない所 ${r.sil}/${r.n} ${JSON.stringify(r.ex)}`); await o.close(); return [name, r]; };
  const [R, Q, ...S] = await Promise.all([...jobs, scan('昼の畑', 0), scan('一斉に割れたあと', 1), scan('大すいか', 2), scan('夜の花火', 3)]);
  const n = (o, g) => Object.values(o).filter(x => !g || x.gen === g).length, cnt = o => `${n(o)}（第1弾 ${n(o,1)} ＋ 第2次 ${n(o,2)}）`;
  console.log('触れるもの', cnt(THINGS), ' しぐさ', cnt(GESTURES), ' 溜まるもの', cnt(STORES)); for (const [k, r] of S) console.log(k, '返事なし', r.sil, '/', r.n, JSON.stringify(r.kinds)); for (const k in R) console.log(THINGS[k].name, JSON.stringify(R[k])); console.log(bad.length ? '★ ' + bad.join('\n★ ') : '問題なし');
  if (process.argv[2] === 'write' && !bad.length) { const rows = Object.entries(THINGS).map(([k, t], i) => `| ${i+1} | ${t.name} | ${t.kind} | ${t.gen === 1 ? '第1弾' : '第2次'} | ${t.real} | ${t.mean} | ${t.reply} | ${t.next} | \`${k}\` |`).join('\n');
    fs.writeFileSync(path.join(__dirname, '..', 'SEMANTIC_MAP.md'), `# SEMANTIC_MAP — 触れるものと、その意味

<!-- このファイルは tools/semantics.js の表から作っている。直す時は表を直し、\`node tools/semantic-map.js write\` を実行する -->

この世界で触れるものを全部ならべ、「なぜここにあるか」「触ると何が返るか」「何につながるか」を書いた表。
世界の決まりは [WORLDVIEW.md](WORLDVIEW.md)、足した理由は [EXPANSION2.md](EXPANSION2.md)。

## 件数（実装と一致。検査で確認ずみ）

| | 第1弾 | 第2次で追加 | いま |
|---|---|---|---|
| 触れるもの | ${n(THINGS,1)} | ${n(THINGS,2)} | **${n(THINGS)}** |
| しぐさ | ${n(GESTURES,1)} | ${n(GESTURES,2)} | **${n(GESTURES)}** |
| 溜まるもの | ${n(STORES,1)} | ${n(STORES,2)} | **${n(STORES)}** |

第1弾には意味マップがなかったので、第1弾の件数は、完成版（コミット \`f7fdd96\`）のコードを読んで数えた。

## 触れるもの（${n(THINGS)}）

| # | もの | 分類 | 加わった弾 | 現実の理屈 | この世界での意味 | 触ると返ること | つながる先 | 実装の名前 |
|---|---|---|---|---|---|---|---|---|
${rows}

## しぐさ（${n(GESTURES)}）

操作はタップとドラッグだけ。その強さ・長さ・向きの違いで、${n(GESTURES)}通りに分かれる。

| しぐさ | 加わった弾 | 実の色・形 | 起きること |
|---|---|---|---|
${Object.values(GESTURES).map(g => `| ${g.name} | ${g.gen === 1 ? '第1弾' : '第2次'} | ${g.out} | ${g.does} |`).join('\n')}

## 溜まるもの（${n(STORES)}）

| 溜まるもの | 加わった弾 | 何で見えるか |
|---|---|---|
${Object.values(STORES).map(g => `| ${g.name} | ${g.gen === 1 ? '第1弾' : '第2次'} | ${g.shown} |`).join('\n')}

## つながり

\`\`\`
雲 ─雨→ 重くなる ┐
おす ────→ 重い ─┼→ 落とす → 深いくぼみ・となりがはねる・ひび → 一斉に割れる
ひっぱる ─→ 軽い ─┘         └→ 軽ければ、弾む・波に浮く・風でゆれる
一斉に割れる → 断面 → ロープ（12個で夜 → 大すいか → 花火 → 朝）
            → グミ → くぼみに集まる・波が運ぶ → 次の実のえさ
            → 種   → すいかの花（残る） → 次の実が少し大きく生まれる
海 ─波→ くぼみと線をならす → また落とす・またかく
\`\`\`

## 検査（\`node tools/semantic-map.js\`）

1. この表の種類と、実装の表（\`js/game.js\` の \`REG\`）が1対1で同じか
2. ${n(THINGS)}種を実際に触って、動き・音・粒のうち二つ以上が返るか
3. ${n(GESTURES)}つのしぐさと、${n(STORES)}つの溜まるものが、実際に働くか
4. 画面を 35×25 の格子で総当たりに触って、返事のない所がないか

| 場面 | 触った点 | 返事のない点 |
|---|---|---|
| 第1弾の昼の畑（拡充前の実測。返事が一つもない点だけを数えた） | 875 | 280（32.0%） |
${S.map(([k, r]) => `| ${k} | ${r.n} | ${r.sil} |`).join('\n')}
`); console.log('SEMANTIC_MAP.md を書いた'); }
  process.exit(bad.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
