// 部屋1つ分の動作検査。check-room.mjs（部品単体）と verify.mjs（統合版）が同じものを使う。
// 考え方: 同じ種・同じコマ数で「触らない部屋」と「触った部屋」を並べ、差が出た分だけを操作の効果と数える。
export async function suite(page, id) {
  return page.evaluate(async id => {
    const T = TOYBOX.test, S = JSON.stringify, out = { id, tests: [], info: {}, shots: {} };
    const ok = (name, pass, detail = '') => out.tests.push({ name, pass: !!pass, detail: String(detail) });
    const breathe = () => new Promise(r => setTimeout(r, 0));
    const err0 = TOYBOX.errors.length, SEED = 4242;
    const finite = o => { let good = true; const w = v => { if (typeof v === 'number') { if (!Number.isFinite(v)) good = false; } else if (v && typeof v === 'object') Object.values(v).forEach(w); }; w(o); return good; };
    const bad = h => !h ? 'なし' : h.path.some(q => q[0] < 0 || q[0] > 1366 || q[1] < 0 || q[1] > 1024) ? '画面外' : (h.path[0][0] < 150 && h.path[0][1] < 150) ? '左上のもどるボタンの上' : h.ms > 4000 ? '長すぎ' : '';
    const lcg = s => () => (s = (Math.imul(s, 1103515245) + 12345) & 0x7fffffff) / 0x7fffffff;

    // 1. 決定性: 同じ種なら同じ結果
    { const a = T.make(id, 9), b = T.make(id, 9); T.step(a, 240); T.px(a); T.step(b, 240); ok('同じ種なら同じ動き', S(T.state(a)) === S(T.state(b))); T.kill(a); T.kill(b); }
    await breathe();

    // 2. 放置でも動く（3分）。放置でたまり続けるものがない
    { const a = T.make(id, SEED); let t = 0; const res = [], n0 = T.layerCount(a);
      for (const at of [2, 15, 60, 180]) { T.step(a, Math.round((at - t) * 60)); const p = T.px(a), s = S(T.state(a)); T.step(a, 60); t = at + 1; res.push({ at, d: T.pdiff(p, T.px(a)), s: s !== S(T.state(a)) }); await breathe(); }
      ok('放置でも絵が動く (2/15/60/180秒)', res.every(r => r.d > 0.0006), res.map(r => `${r.at}s:${(r.d * 100).toFixed(2)}%`).join(' '));
      ok('放置でも state が進む', res.every(r => r.s)); ok('放置だけではごほうびが起きない', T.sparks(a) === 0, T.sparks(a));
      ok('放置3分で値が壊れず、キャンバスも増え続けない', finite(T.state(a)) && T.layerCount(a) <= n0 + 12, `${n0}→${T.layerCount(a)}枚`); out.info.idle = res; T.kill(a); }
    await breathe();

    // 3. お手本どおりに触ると変わる（対照: 触らない部屋）
    { const a = T.make(id, SEED), b = T.make(id, SEED); T.step(a, 150); T.step(b, 150);
      out.shots.idle = T.shot(a);
      const h0 = T.hint(b); ok('最初の hint() が正しい', !bad(h0), bad(h0) || S(h0).slice(0, 160));
      if (h0) {
        let quick = 0, seen = false;
        const n = T.gesture(b, h0, c => { T.step(a, 1); if (!seen && (c === 6 || c === 12)) { const d = T.diff(a, b); if (d > 0.0002) { quick = c; seen = true; } } if (c === 24) out.shots.touch = T.shot(b); });
        if (n < 12 && !seen) { T.step(a, 12 - n); T.step(b, 12 - n); if (T.diff(a, b) > 0.0002) { seen = true; quick = 12; } }
        ok('触って0.2秒以内に絵が反応', seen, quick ? quick + 'コマ' : '差なし');
        T.step(a, 45); T.step(b, 45); const d = T.diff(a, b);
        ok('1回の操作で絵が変わる', d > 0.002, (d * 100).toFixed(2) + '%'); ok('1回の操作で state が変わる', S(T.state(a)) !== S(T.state(b)), S(T.state(b)).slice(0, 200));
        out.shots.after1 = T.shot(b); out.info.first = { diff: d };
      }
      // 4. ごほうび: hint を最大24回くり返すまでに spark
      let k = 1, real = 1, badHint = 0, shotPay = false, nulls = 0, maxNull = 0; const kinds = new Set(); if (h0) kinds.add(h0.path.length > 1 ? 'drag' : 'tap');
      while (k < 24 && T.sparks(b) === 0 && !T.dead(b)) { const h = T.hint(b); if (h && bad(h)) badHint++; if (h) { nulls = 0; kinds.add(h.path.length > 1 ? 'drag' : 'tap'); T.gesture(b, h); k++; real++; if (real === 4) out.shots.play = T.shot(b); T.step(b, 40); } else { T.step(b, 90); maxNull = Math.max(maxNull, ++nulls); k += .4; } if (T.sparks(b) && !shotPay) { shotPay = true; T.step(b, 40); out.shots.payoff = T.shot(b); } await breathe(); }
      for (let q = 0; q < 12 && !T.sparks(b); q++) T.step(b, 60);
      if (!shotPay) { T.step(b, 40); out.shots.payoff = T.shot(b); }
      const sec = T.sparkAt(b)[0] / 60; ok('お手本のくり返しで spark（ごほうび）', T.sparks(b) > 0, `操作${real}回・${sec.toFixed(0)}秒`); ok('途中の hint() も正しい', badHint === 0, badHint); out.info.toSpark = real; out.info.sec = sec; out.info.kinds = [...kinds];
      // 5. ごほうびの後も続く
      for (let q = 0; q < 14; q++) { if (T.hint(b)) nulls = 0; else maxNull = Math.max(maxNull, ++nulls / 1.5); T.step(b, 60); }
      ok('hint が出ない時間は10秒以内', maxNull * 1.5 <= 10.5, `最長 約${(maxNull * 1.5).toFixed(0)}秒`);
      const c0 = T.sparks(b); let j = 0; while (j < 26 && T.sparks(b) === c0 && !T.dead(b)) { const h = T.hint(b); if (h) { T.gesture(b, h); T.step(b, 40); } else T.step(b, 90); j++; await breathe(); }
      for (let q = 0; q < 12 && T.sparks(b) === c0; q++) T.step(b, 60);
      ok('ごほうびの後もまた遊べる（2回目の spark）', T.sparks(b) > c0, `${j} 回`); out.info.ops = T.ops(b); out.shots.later = T.shot(b); out.info.layerMP = +(T.layerPixels(b) / 1e6).toFixed(1); T.kill(a); T.kill(b); }
    await breathe();

    // 6. 雑な指（5歳の模擬）: 始点が最大40pxずれ、ふるえ、ゆっくり、途中でためらう
    { const r = lcg(777), h = T.make(id, SEED + 3); T.step(h, 120); let n = 0;
      while (n < 34 && !T.sparks(h) && !T.dead(h)) { const q = T.hint(h); if (!q) { T.step(h, 90); n += .4; continue; } const ox = (r() - .5) * 56, oy = (r() - .5) * 56, P = q.path.map(p => [p[0] + ox + (r() - .5) * 36, p[1] + oy + (r() - .5) * 36]); if (P.length === 1 && r() < .5) P.push([P[0][0] + (r() - .5) * 24, P[0][1] + (r() - .5) * 24]); T.gesture(h, { path: P, ms: q.ms * (1.2 + r() * 1.4) }); T.step(h, 50 + Math.floor(r() * 90)); n++; await breathe(); }
      for (let q = 0; q < 12 && !T.sparks(h); q++) T.step(h, 60);
      ok('雑な指でもごほうびに届く（34回以内）', T.sparks(h) > 0, `${Math.ceil(n)} 回`); out.info.sloppy = Math.ceil(n); T.kill(h); }
    await breathe();

    // 7. どこを触っても小さな反応がある（12か所をタップ。対照: 触らない部屋）
    { const spots = []; for (let i = 0; i < 12; i++) spots.push([[200, 470, 740, 1010, 1260, 100][i % 6] + (i > 5 ? 60 : 0), i < 6 ? 250 : 830]); let hit = 0; const miss = [];
      for (const s of spots) { const a = T.make(id, SEED + 5), b = T.make(id, SEED + 5); T.step(a, 60); T.step(b, 60); T.gesture(b, { path: [s], ms: 90 }); T.step(a, 8); T.step(b, 1); if (T.diff(a, b) > 0.00012) hit++; else miss.push(s.join(',')); T.kill(a); T.kill(b); await breathe(); }
      ok('どこを触っても0.15秒以内に反応（12か所中11以上）', hit >= 11, `${hit}/12${miss.length ? ' 無反応: ' + miss.join(' ') : ''}`); }

    // 8. めちゃくちゃに触っても壊れない・詰まらない
    { const run = async () => { const h = T.make(id, SEED + 1); const r = lcg(12345);
        for (let i = 0; i < 260 && !T.dead(h); i++) { const m = r(), x = r() * 1366, y = 150 + r() * 874; if (m < .45) T.gesture(h, { path: [[x, y]], ms: 30 + r() * 200 }); else { const p = [[x, y]]; for (let q = 0; q < 1 + r() * 4; q++) p.push([r() * 1366 - 40, r() * 1024]); T.gesture(h, { path: p, ms: 120 + r() * 900 }); } if (i % 23 === 7) { T.feed(h, 'down', x, y); T.step(h, 3); T.feed(h, 'up', x, y, true); } T.step(h, Math.floor(r() * 12)); if (i % 40 === 0) await breathe(); }
        return h; };
      const a = await run(), b = await run(); out.shots.fuzz = T.shot(a);
      const st = T.state(a); ok('でたらめ操作260回で例外なし', !T.dead(a)); ok('state に NaN/無限大がない', st && finite(st), S(st || {}).slice(0, 160));
      T.step(a, 900); T.step(b, 900); ok('でたらめ後の再現性', S(T.state(a)) === S(T.state(b)));
      let moved = 0, tries = 0; while (tries < 8 && !moved && !T.dead(b)) { const h = T.hint(b); if (h) { const n = T.gesture(b, h); T.step(a, n); } T.step(a, 45); T.step(b, 45); if (S(T.state(a)) !== S(T.state(b)) && T.diff(a, b) > 0.0008) moved = 1; tries++; }
      ok('でたらめの後も hint で遊べる（詰まらない）', moved, `${tries} 回目`); out.info.layerMP = Math.max(out.info.layerMP, +(T.layerPixels(a) / 1e6).toFixed(1)); T.kill(a); T.kill(b); }
    await breathe();

    // 9. おうちの小窓とおみやげ
    { const g = c => c.getContext('2d').getImageData(0, 0, c.width, c.height).data; const p = [0, .5, 1, 1.5, 2].map(t => T.thumb(id, t + 3)); const ds = p.slice(1).map((c, i) => T.pdiff(g(p[i]), g(c)));
      ok('小窓 thumb が動く', Math.max(...ds) > 0.004, ds.map(v => (v * 100).toFixed(1) + '%').join(' '));
      const f = T.gift(id, 1), d = g(f); let n = 0, edge = 0; for (let y = 0; y < f.height; y++) for (let x = 0; x < f.width; x++) if (d[(y * f.width + x) * 4 + 3] > 90) { n++; if (x < 4 || x >= f.width - 4 || y < 4) edge++; } const cov = n / (f.width * f.height);
      ok('おみやげ gift が描かれ、枠からはみ出さない', cov > .1 && edge < 6, `占める割合${(cov * 100).toFixed(0)}%`);
      const c = document.createElement('canvas'); c.width = 900; c.height = 420; const q = c.getContext('2d'); q.fillStyle = '#a5db7a'; q.fillRect(0, 0, 900, 420); q.drawImage(p[1], 0, 0, 600, 420); q.drawImage(f, 610, 70, 280, 280); out.shots.thumb = c.toDataURL('image/png'); }
    ok('1コマの描画命令 ≤ 6000', out.info.ops.ops <= 6000, `${out.info.ops.ops} 命令 / ${out.info.ops.ms.toFixed(1)}ms(CPU描画)`);
    ok('焼き込みキャンバス合計 ≤ 16MP', out.info.layerMP <= 16, out.info.layerMP + 'MP');
    const errs = TOYBOX.errors.slice(err0); ok('エラーなし', errs.length === 0, errs.slice(0, 4).join('\n'));
    out.pass = out.tests.every(t => t.pass); return out;
  }, id);
}
// 塗りの重さ: 遊んでいる最中の1コマで画面何枚分を塗るか（iPad のGPU負荷の目安）
export async function fillRate(page, id) {
  return page.evaluate(id => {
    const P = CanvasRenderingContext2D.prototype, C = { a: 0, get: 0, put: 0 }, keep = {}, scr = 1366 * 1024;
    const det = c => { const m = c.getTransform(); return Math.abs(m.a * m.d - m.b * m.c); };
    const w = (n, f) => { const o = keep[n] = P[n]; P[n] = function (...a) { f.call(this, a); return o.apply(this, a); }; };
    w('drawImage', function (a) { const i = a.length === 9 ? 7 : 3, W = a.length === 3 ? a[0].width : a[i], H = a.length === 3 ? a[0].height : a[i + 1]; C.a += Math.min(Math.abs(W * H) * det(this), this.canvas.width * this.canvas.height) / scr; });
    w('fillRect', function (a) { C.a += Math.min(Math.abs(a[2] * a[3]) * det(this), this.canvas.width * this.canvas.height) / scr; });
    w('getImageData', function (a) { C.get += a[2] * a[3]; }); w('putImageData', function (a) { C.put += a[0].width * a[0].height; });
    const T = TOYBOX.test, h = T.make(id, 77), q = document.createElement('canvas').getContext('2d'); q.canvas.width = 1366; q.canvas.height = 1024; T.step(h, 100); let n = 0, mx = 0, sum = 0, mt = 0; C.get = C.put = 0;
    const one = () => { const t0 = performance.now(); T.step(h, 1); mt = Math.max(mt, performance.now() - t0); C.a = 0; T.drawOn(h, q); n++; sum += C.a; mx = Math.max(mx, C.a); };
    for (let k = 0; k < 5; k++) { const g = T.hint(h); if (g) { g.ms = Math.min(g.ms, 500); T.gestureWith(h, g, one); } for (let i = 0; i < 12; i++) one(); } T.kill(h); for (const k in keep) P[k] = keep[k];
    return { avg: sum / n, max: mx, get: C.get / n, put: C.put / n };
  }, id);
}
