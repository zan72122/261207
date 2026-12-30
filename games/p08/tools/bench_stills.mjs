// node tools/bench_stills.mjs [--built] [--entry fake.js] [--dir bench] [--w 1194 --h 834 --dpr 1] [--views quay,plaza] [--only modes,hybrid,dynamic,bake,probe]
// Same moment, same camera, one setting changed at a time. Writes comparison sheets and stills.json (differences from the reference picture).
import fs from 'fs'; import path from 'path'; import { args, open, savePng, ROOT } from './bench_lib.mjs';
const o = args(), dir = path.resolve(ROOT, o.dir || 'bench'), w = +(o.w || 1194), h = +(o.h || 834), S = await open(o, { w, h, dpr: +(o.dpr || 1) }), only = (o.only || 'modes,hybrid,dynamic,bake,probe').split(','), views = o.views ? o.views.split(',') : ['quay', 'plaza'];
const file = dir + '/stills.json', res = fs.existsSync(file) && o.only ? JSON.parse(fs.readFileSync(file)) : { rows: [] }, t0 = Date.now(), say = m => console.log(((Date.now() - t0) / 1000).toFixed(0) + 's', m);
try {
  await S.pg.evaluate(`window.__bench.prepare(${+(o.stage || 4)})`);
  await S.pg.evaluate(async () => { const B = window.B = await import('/src/bench.js'), { E, win } = window.__bench; B.rig = null; window.rig = B.makeRig(E, win); window.bake = B.bakeUniforms(E); window.shotOf = (v, id, lv = 0) => { const k = (window.memo ||= new Map()), key = [v, id, lv].join('|'); if (!k.has(key)) k.set(key, B.still(rig, v, B.condById(id), { bakeLevel: lv, bake })); return k.get(key); }; window.L = c => c.__l ||= B.lum(c);
    window.url = (c, q) => c.toDataURL(q ? 'image/jpeg' : 'image/png', q); window.fmt = d => `縁の差 ${d.edgeMAE.toFixed(1)}　SSIM ${d.ssimCrop.toFixed(3)}`; });
  res.meta = { canvas: await S.pg.evaluate('[rig.gl.drawingBufferWidth,rig.gl.drawingBufferHeight]'), source: o.entry ? 'stand-in scene (tool check only)' : o.built ? 'game.js' : 'src/main.js（本番の町）', bakeMaps: await S.pg.evaluate('bake.map(u=>[u.value.image.width,u.value.image.height])'), made: new Date().toISOString(), luminance: '0-255, display values', edge: 'shadow outline +-2 px', ssim: '7x7 window on luminance' };
  const put = (name, q) => S.pg.evaluate(([q]) => url(window.out, q), [q]).then(u => savePng(`${dir}/${name}`, u)), keep = rows => { for (const r of rows) { res.rows = res.rows.filter(x => !(x.view === r.view && x.set === r.set && x.id === r.id)); res.rows.push(r); } fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(file, JSON.stringify(res, null, 1)); };
  for (const v of views) {
    if (only.includes('modes')) {
      say(v + ' modes'); const r = await S.pg.evaluate(v => { const ids = ['A', 'B', 'C', 'D', 'E', 'F'], c = ids.map(i => shotOf(v, i)), W = c[0].width, H = c[0].height, again = B.still(rig, v, B.condById('C'));
        window.out = B.sheet(ids.map((id, i) => ({ img: c[i], rect: [0, 0, W, H], cap: `${id}　${B.condById(id).label}` })), { cols: 3, zoom: 560 / W, title: B.VIEWS[v].label + '：影の方式' });
        const ref = L(c[2]), noise = L(again); let mx = 0; for (let i = 0; i < ref.length; i++) mx = Math.max(mx, Math.abs(ref[i] - noise[i]));
        const m = B.maskOf(L(c[0]), L(shotOf(v, 'E@2048'))), e = B.edgeOf(m, W, H), rows = ids.map((id, i) => ({ view: v, set: 'modes', id, ref: 'E@2048', ...B.diffStats(L(c[i]), L(shotOf(v, 'E@2048')), W, H, m, e, [0, 0, W, H]) })); rows.push({ view: v, set: 'modes', id: 'repeat C', ref: 'C', max: mx }); return rows; }, v); await put(`modes_${v}.jpg`, .92); keep(r);
      for (const id of ['C', 'E']) { await S.pg.evaluate(([v, id]) => { window.out = shotOf(v, id); }, [v, id]); await put(`full_${v}_${id}.jpg`, .92); }
    }
    for (const [set, base, lit, name] of [['hybrid', 'C', 'B', '混成：動く物の影の解像度'], ['dynamic', 'E', 'A', '全部動的：影の解像度']]) if (only.includes(set)) {
      say(v + ' ' + set); const r = await S.pg.evaluate(([v, set, base, lit, name]) => { const rs = [2048, 1024, 512, 256, 128], id = r => r === 1024 ? base : base + '@' + r, c = rs.map(r => shotOf(v, id(r))), W = c[0].width, H = c[0].height, ref = L(c[0]), m = B.maskOf(L(shotOf(v, lit)), ref), e = B.edgeOf(m, W, H), rect = B.bestWindow(set === 'hybrid' ? m : e, W, H, 260, 190), bakeRef = L(shotOf(v, 'C@2048'));
        const d = c.map(x => B.diffStats(L(x), ref, W, H, m, e, rect)), vb = c.map(x => B.diffStats(L(x), bakeRef, W, H, m, e, rect));
        window.out = B.sheet([...c.map((img, i) => ({ img, rect, cap: rs[i] + (i ? '' : '（基準）'), sub: i ? fmt(d[i]) : `影の縁 ${d[0].edgePx} px` })), ...c.map((x, i) => ({ img: B.heat(L(x), ref, W, H), rect, cap: i ? '基準との差 ×6' : '' }))], { cols: 5, zoom: 1.5, title: `${B.VIEWS[v].label}：${name}` });
        return rs.map((r, i) => ({ view: v, set, id: String(r), ref: base + '@2048', rect, ...d[i], ...(set === 'dynamic' ? { vsBakeEdgeMAE: vb[i].edgeMAE, vsBakeSSIM: vb[i].ssimCrop } : {}) })); }, [v, set, base, lit, name]); await put(`res_${set}_${v}.png`); keep(r);
      if (set === 'dynamic') { await S.pg.evaluate(([v, rect]) => { const a = shotOf(v, 'C'), b = shotOf(v, 'E'), W = a.width, H = a.height; window.out = B.sheet([{ img: a, rect, cap: '混成（町はベイク）' }, { img: b, rect, cap: '全部動的 1024' }, { img: B.heat(L(a), L(b), W, H), rect, cap: '差 ×6' }], { zoom: 2, title: `${B.VIEWS[v].label}：同じ場所の影の縁` }); }, [v, r[0].rect]); await put(`edge_${v}.png`); }
    }
    if (only.includes('bake') && await S.pg.evaluate('bake.length')) {
      say(v + ' bake'); const r = await S.pg.evaluate(v => { const ls = [0, 1, 2, 3], c = ls.map(l => shotOf(v, 'C', l)), W = c[0].width, H = c[0].height, ref = L(c[0]), m = B.maskOf(L(shotOf(v, 'A')), L(shotOf(v, 'B'))), e = B.edgeOf(m, W, H), rect = B.bestWindow(e, W, H, 300, 220), d = c.map(x => B.diffStats(L(x), ref, W, H, m, e, rect));
        window.out = B.sheet([...c.map((img, i) => ({ img, rect, cap: i ? `1/${1 << i}` : '1/1（基準）', sub: i ? fmt(d[i]) : '' })), ...c.map((x, i) => ({ img: B.heat(L(x), ref, W, H), rect, cap: i ? '基準との差 ×6' : '' }))], { cols: 4, zoom: 1.5, title: B.VIEWS[v].label + '：ベイクの解像度' }); return ls.map((l, i) => ({ view: v, set: 'bake', id: '1/' + (1 << l), ref: '1/1', rect, ...d[i] })); }, v); await put(`bake_${v}.png`); keep(r);
    }
    await S.pg.evaluate('memo.clear()');
  }
  // the town's shadow on something that moves: hybrid reads it from a coarse probe, dynamic from the map
  if (only.includes('probe')) {
    say('probe'); const r = await S.pg.evaluate(async line => { const [a, b] = line, N = 12, V = B.VIEWS.__probe = { princess: [...a, 0], fov: 30, label: '' }, cells = [], rows = [], body = window.__bench.E.parts.princess.root;
      for (let i = 0; i < N; i++) { const t = i / (N - 1), p = a.map((q, k) => q + (b[k] - q) * t); V.princess = [...p, .35]; V.cam = [p[0] + 1.2, p[1] + 1.4, p[2] + 3.4]; V.look = [p[0], p[1] + .72, p[2]]; const c = B.still(rig, '__probe', B.condById('C@2048')), d = B.still(rig, '__probe', B.condById('E@2048')); body.traverse(q => { q.layers.mask = 0; }); const e = B.still(rig, '__probe', B.condById('B')); body.traverse(q => { q.layers.mask = 1; });
        const W = c.width, H = c.height, f = B.still(rig, '__probe', B.condById('B')), m = B.maskOf(B.lum(e), B.lum(f), 4), s = B.diffStats(B.lum(c), B.lum(d), W, H, m, m, [0, 0, W, H]); rows.push({ view: 'probe', set: 'probe', id: String(i), pos: p.map(x => +x.toFixed(2)), bodyMAE: s.shadowMAE, bodyPx: s.shadowPx }); const r = [Math.round(W / 2 - H * .3), Math.round(H * .04), Math.round(H * .6), Math.round(H * .92)]; cells.push([{ img: c, rect: r, cap: `混成 ${i + 1}` }, { img: d, rect: r, cap: `全部動的 ${i + 1}`, sub: `体の差 ${s.shadowMAE.toFixed(1)}` }]); }
      const pick = cells.filter((_, i) => i % 2 === 0); window.out = B.sheet([...pick.map(c => c[0]), ...pick.map(c => c[1])], { cols: pick.length, zoom: 260 / pick[0][0].rect[2], title: '町の影のふちを歩く姫：上＝粗い格子から読む混成、下＝影の地図から読む全部動的' }); return rows; }, o.line ? JSON.parse(o.line) : [[-16, 1.2, 1.5], [-11, 1.2, 1.5]]); await put('probe_walk.jpg', .92); keep(r);
  }
  for (const r of res.rows) console.log(r.view, r.set.padEnd(8), String(r.id).padEnd(9), r.edgeMAE !== undefined ? `edge ${r.edgeMAE.toFixed(2)} (${r.edgePx}px) shadow ${r.shadowMAE.toFixed(2)} full ${r.fullMAE.toFixed(3)} ssim ${r.ssimCrop.toFixed(4)}` + (r.vsBakeEdgeMAE !== undefined ? ` | vs bake edge ${r.vsBakeEdgeMAE.toFixed(2)} ssim ${r.vsBakeSSIM.toFixed(4)}` : '') : JSON.stringify({ max: r.max, body: r.bodyMAE, pos: r.pos }));
} finally { await S.close(); }
process.exit(0);
