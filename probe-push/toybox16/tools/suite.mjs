// 部屋1つ分の動作検査。check-room.mjs（部品単体）と verify.mjs（統合版）が同じものを使う。
// 考え方: 同じ種・同じコマ数で「触らない部屋」と「触った部屋」を並べ、差が出た分だけを操作の効果と数える。
export async function suite(page, id) {
  return page.evaluate(async id => {
    const T = TOYBOX.test, S = JSON.stringify, out = { id, tests: [], info: {}, shots: {} };
    const ok = (name, pass, detail = '') => out.tests.push({ name, pass: !!pass, detail: String(detail) });
    const breathe = () => new Promise(r => setTimeout(r, 0));
    const err0 = TOYBOX.errors.length, SEED = 4242;
    const finite = o => { let good = true; const w = v => { if (typeof v === 'number') { if (!Number.isFinite(v)) good = false; } else if (v && typeof v === 'object') Object.values(v).forEach(w); }; w(o); return good && !/null/.test(S(o, (k, v) => typeof v === 'number' && !Number.isFinite(v) ? null : v === null ? 'none' : v)); };
    const bad = h => !h ? 'なし' : h.path.some(q => q[0] < 0 || q[0] > 1366 || q[1] < 0 || q[1] > 1024) ? '画面外' : (h.path[0][0] < 150 && h.path[0][1] < 150) ? '左上のもどるボタンの上' : h.ms > 4000 ? '長すぎ' : '';

    // 1. 決定性: 同じ種なら同じ結果
    { const a = T.make(id, 9), b = T.make(id, 9); T.step(a, 240); T.px(a); T.step(b, 240); ok('同じ種なら同じ動き', S(T.state(a)) === S(T.state(b))); T.kill(a); T.kill(b); }
    await breathe();

    // 2. 放置でも動く
    { const a = T.make(id, SEED); let t = 0; const res = [];
      for (const at of [2, 15, 60]) { T.step(a, Math.round((at - t) * 60)); const p = T.px(a), s = S(T.state(a)); T.step(a, 60); t = at + 1; res.push({ at, d: T.pdiff(p, T.px(a)), s: s !== S(T.state(a)) }); await breathe(); }
      ok('放置でも絵が動く (2/15/60秒)', res.every(r => r.d > 0.0004), res.map(r => `${r.at}s:${(r.d * 100).toFixed(2)}%`).join(' '));
      ok('放置でも state が進む', res.every(r => r.s)); ok('放置だけでは灯りがつかない', T.sparks(a) === 0, T.sparks(a)); out.info.idle = res; T.kill(a); }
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
        ok('1回の操作で絵が変わる', d > 0.0015, (d * 100).toFixed(2) + '%'); ok('1回の操作で state が変わる', S(T.state(a)) !== S(T.state(b)), S(T.state(b)).slice(0, 200));
        out.shots.after1 = T.shot(b); out.info.first = { diff: d };
      }
      // 4. ごほうび: hint を最大24回くり返すまでに spark
      let k = 1, badHint = 0, shotPay = false; const kinds = new Set(); if (h0) kinds.add(h0.path.length > 1 ? 'drag' : 'tap');
      while (k < 24 && T.sparks(b) === 0 && !T.dead(b)) { const h = T.hint(b); if (h && bad(h)) badHint++; if (h) { kinds.add(h.path.length > 1 ? 'drag' : 'tap'); T.gesture(b, h); k++; if (k === 4) out.shots.play = T.shot(b); T.step(b, 40); } else { T.step(b, 90); k += .5; } if (T.sparks(b) && !shotPay) { shotPay = true; T.step(b, 40); out.shots.payoff = T.shot(b); } await breathe(); }
      for (let q = 0; q < 12 && !T.sparks(b); q++) T.step(b, 60);
      if (!shotPay) { T.step(b, 40); out.shots.payoff = T.shot(b); }
      ok('お手本のくり返しで spark（ごほうび）', T.sparks(b) > 0, `${Math.ceil(k)} 回`); ok('途中の hint() も正しい', badHint === 0, badHint); out.info.toSpark = Math.ceil(k); out.info.kinds = [...kinds];
      // 5. ごほうびの後も続く
      T.step(b, 60 * 14); const c0 = T.sparks(b); let j = 0; while (j < 26 && T.sparks(b) === c0 && !T.dead(b)) { const h = T.hint(b); if (h) { T.gesture(b, h); T.step(b, 40); } else T.step(b, 90); j++; await breathe(); }
      for (let q = 0; q < 12 && T.sparks(b) === c0; q++) T.step(b, 60);
      ok('ごほうびの後もまた遊べる（2回目の spark）', T.sparks(b) > c0, `${j} 回`); out.info.ops = T.ops(b); out.shots.later = T.shot(b); out.info.layerMP = +(T.layerPixels(b) / 1e6).toFixed(1); T.kill(a); T.kill(b); }
    await breathe();

    // 6. めちゃくちゃに触っても壊れない・詰まらない
    { const run = async () => { const h = T.make(id, SEED + 1); let s = 12345; const r = () => (s = (s * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
        for (let i = 0; i < 260 && !T.dead(h); i++) { const m = r(), x = r() * 1366, y = 150 + r() * 874; if (m < .45) T.gesture(h, { path: [[x, y]], ms: 30 + r() * 200 }); else { const p = [[x, y]]; for (let q = 0; q < 1 + r() * 4; q++) p.push([r() * 1366 - 40, r() * 1024]); T.gesture(h, { path: p, ms: 120 + r() * 900 }); } T.step(h, Math.floor(r() * 12)); if (i % 40 === 0) await breathe(); }
        return h; };
      const a = await run(), b = await run(); out.shots.fuzz = T.shot(a);
      const st = T.state(a); ok('でたらめ操作260回で例外なし', !T.dead(a)); ok('state に NaN/無限大がない', st && finite(st), S(st || {}).slice(0, 160));
      T.step(a, 900); T.step(b, 900); ok('でたらめ後の再現性', S(T.state(a)) === S(T.state(b)));
      let moved = 0, tries = 0; while (tries < 6 && !moved && !T.dead(b)) { const h = T.hint(b); if (h) { const n = T.gesture(b, h); T.step(a, n); } T.step(a, 45); T.step(b, 45); if (S(T.state(a)) !== S(T.state(b)) && T.diff(a, b) > 0.0008) moved = 1; tries++; }
      ok('でたらめの後も hint で遊べる（詰まらない）', moved, `${tries} 回目`); T.kill(a); T.kill(b); }
    await breathe();

    // 7. おもちゃ箱の小窓
    { const g = c => c.getContext('2d').getImageData(0, 0, c.width, c.height).data; const p = [0, .5, 1, 1.5, 2].map(t => T.thumb(id, t + 3)); const ds = p.slice(1).map((c, i) => T.pdiff(g(p[i]), g(c)));
      ok('小窓 thumb が動く', Math.max(...ds) > 0.003, ds.map(v => (v * 100).toFixed(1) + '%').join(' ')); out.shots.thumb = p[1].toDataURL('image/png'); }
    ok('1コマの描画命令 ≤ 6000', out.info.ops.ops <= 6000, `${out.info.ops.ops} 命令 / ${out.info.ops.ms.toFixed(1)}ms(CPU描画)`);
    ok('焼き込みキャンバス合計 ≤ 14MP', out.info.layerMP <= 14, out.info.layerMP + 'MP');
    const errs = TOYBOX.errors.slice(err0); ok('エラーなし', errs.length === 0, errs.slice(0, 4).join('\n'));
    out.pass = out.tests.every(t => t.pass); return out;
  }, id);
}
