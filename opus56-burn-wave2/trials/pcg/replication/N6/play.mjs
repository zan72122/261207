// 子どもの模型と救済。1回遊ばせる play() と、確率を1手ずつ送る exact() (別の書き方での確かめ)。
// 操作の数 ops = 打った手 (はね返された手・自動で戻された手も) + 自分で押したボタン。300 で打ち切り。
export const LIMIT = 300;
// 子: R でたらめ (ボタンも手の1つとして等確率で押す) / L 1手先だけ見る / K 気づかずに続ける / M 覚える (戻された手を同じ所で二度打たない)
//     N すぐ気づく (手詰まりに入った直後にボタンを押す。大人がとなりにいる場合の目安)
//     B 飽きる (K と同じだが、10手たっても終わらなければボタンを押す) / T 読める子 (手詰まりへ入らない) / H 半分だけ考える
// 救済 rem: 0 なし 1 最初から 2 1手戻す 3 自動で1手戻す 4 はね返す 6 手詰まりへ入る所は見せない 'd2' 2手おくれて入る前まで戻す 'dI' 動けなくなってから入る前まで戻す
export function play(g, child, rem, r, q = 0.5, out = {}) {
  const { next, dead, stuck, canStuck } = g, hist = [], tried = [new Set()]; let s = 0, ops = 0, undos = 0, undid = false, since = 0, live = 0, inDead = 0, rep = 0, wasted = 0, last = new Set();
  const button = rem === 1 || rem === 2;
  while (ops < LIMIT) {
    const M = next[s] || g.fill(s), btn = button && (rem === 1 ? s !== 0 : hist.length > 0), D = dead && dead[s];
    if (D && !canStuck[s] && !(child === 'R' && btn) && !((child === 'B' || child === 'N') && button) && rem !== 'd2') { out.inf = true; return pack(false); } // 永久に終わらない
    if ((rem === 'd2' || rem === 'dI') && D && (!M.length || inDead > (rem === 'd2' ? 2 : 1e9))) { s = live; inDead = 0; undos++; continue; }  // ゲームが入る前まで戻す (操作に数えない)
    let press = false, C = M;
    if (!M.length) { if (!btn) { out.stuck = true; return pack(false); } press = true; }
    else if (child === 'R') press = btn && r() < 1 / (M.length + 1);
    else if (child === 'L') { const win = M.includes(-1); if (win) C = [-1]; else { C = M.filter(t => !stuck?.[t]); if (!C.length) { C = M; press = btn; } else press = btn && rem === 2 && undid && r() < q; } }
    else if (child === 'M') { if (rem === 2) { C = M.filter(t => !tried[hist.length].has(t)); press = !C.length; if (press && !btn) { C = M; press = false; tried[0].clear(); } } else C = M.filter(t => !last.has(t)); }
    else if (child === 'T') { C = M.includes(-1) ? [-1] : M.filter(t => !dead?.[t]); }
    else if (child === 'H' && r() < 0.5) C = M.includes(-1) ? [-1] : M.filter(t => !dead?.[t]);
    else if (child === 'N') press = btn && D;
    else if (child === 'B' && since >= 10 && btn) press = true;
    else if (rem === 2 && btn && undid) press = r() < q;
    if (press) { ops++; undos++; undid = true; since = 0; if (D) wasted++; if (rem === 1) { s = 0; hist.length = 0; } else { tried.length = hist.length; const h = hist.pop(); tried[hist.length].add(s); s = h; } continue; }
    if (rem === 6) C = C.filter(t => t < 0 || !dead[t]);
    const t = C[Math.floor(r() * C.length)]; ops++; since++; undid = false;
    if (t < 0) return pack(true);
    if ((rem === 3 || rem === 4) && dead[t]) { undos++; if (last.has(t)) rep++; last.add(t); continue; }
    if (last.size) last = new Set();
    if (rem === 'd2' || rem === 'dI') { if (dead[t]) { if (!D) { live = s; inDead = 0; } inDead++; } }
    if (rem === 2) { hist.push(s); tried[hist.length] = new Set(); }
    if (dead?.[t]) wasted++;
    s = t;
  }
  return pack(false);
  function pack(ok) { out.ok = ok; out.ops = ops; out.undos = undos; out.rep = rep; out.wasted = wasted; return out; }
}
// 1手の選び方を確率で書いたもの。覚え書き (履歴) のいらない場合だけ
function choose(g, child, s, C0) {
  const M = g.next[s]; if (child === 'L') { if (M.includes(-1)) return [-1]; const c = M.filter(t => !g.stuck[t]); return c.length ? c : M; } return M;
}
// 救済 0・1・3(=4) の、300操作までの分布を厳密に送る。返り値 { win[k] = ちょうど k 操作で解ける確率, undos = 戻しの期待値(全体), ops = min(操作,300) の期待値 }
export function exact(g, child, rem) {
  let v = new Float64Array(g.N); v[0] = 1; const win = new Float64Array(LIMIT + 1); let undos = 0, lost = 0;
  for (let k = 1; k <= LIMIT; k++) { const u = new Float64Array(g.N);
    for (let s = 0; s < g.N; s++) { let p = v[s]; if (!p) continue; const M = g.next[s], btn = rem === 1 && s !== 0;
      if (!M.length) { if (btn) { u[0] += p; undos += p; } else lost += p; continue; }
      const C = choose(g, child, s);
      if (btn) { let pr = 0; if (child === 'R') pr = 1 / (M.length + 1); else if (child === 'L' && !M.includes(-1) && M.every(t => g.stuck[t])) pr = 1; u[0] += p * pr; undos += p * pr; p *= 1 - pr; if (!p) continue; }
      const e = p / C.length; for (const t of C) { if (t < 0) win[k] += e; else if (rem === 3 && g.dead[t]) { u[s] += e; undos += e; } else u[t] += e; } }
    v = u; }
  let ps = 0, m = 0; win.forEach((p, k) => { ps += p; m += p * k; }); let inDead = lost, alive = 0; for (let s = 0; s < g.N; s++) if (g.dead[s]) inDead += v[s]; else alive += v[s]; return { win, pSolve: ps, meanSolved: ps ? m / ps : null, undos, inDead, alive };
}
// 救済 2 (1手戻す) を、履歴ごと別の点とした木の上で厳密に送る。巡回のないルール (V1, V2) の小さい盤面だけ
export function exactUndo(g, child, q, cap = 4000) {
  const st = [0], par = [-1], kids = []; for (let i = 0; i < st.length; i++) { const o = []; kids.push(o); for (const t of g.next[st[i]]) { if (t < 0) o.push(-1); else { o.push(st.length); st.push(t); par.push(i); if (st.length > cap) return null; } } }
  const n = st.length; let v = [new Float64Array(n), new Float64Array(n)]; v[0][0] = 1; let ps = 0, m = 0, undos = 0;
  for (let k = 1; k <= LIMIT; k++) { const u = [new Float64Array(n), new Float64Array(n)];
    for (let j = 0; j < 2; j++) for (let i = 0; i < n; i++) { let p = v[j][i]; if (!p) continue; const K = kids[i], btn = i > 0; let pr = 0, C = K;
      if (!K.length) pr = 1; else if (child === 'R') pr = btn ? 1 / (K.length + 1) : 0;
      else { if (child === 'L') { if (K.includes(-1)) C = [-1]; else { const c = K.filter(t => kids[t].length); if (c.length) C = c; else if (btn) pr = 1; } } if (!pr && btn && j && !(child === 'L' && K.includes(-1))) pr = q; }
      if (pr) { u[1][par[i]] += p * pr; undos += p * pr; p *= 1 - pr; } if (p <= 0) continue;
      for (const t of C) if (t < 0) { ps += p / C.length; m += k * p / C.length; } else u[0][t] += p / C.length; }
    v = u; }
  return { pSolve: ps, meanSolved: m / ps, undos };
}
