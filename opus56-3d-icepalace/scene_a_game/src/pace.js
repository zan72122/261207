// 画質の自動調整: 1コマの時間が画面の更新間隔に張り付いているかを見て、描く細かさを上げ下げする
// 重ければすぐ下げる。余裕が続けば一段だけ試す。重かった段は覚えて、しばらくは試さない（40秒→80秒→…最長5分）
export const LEVELS = [.55, .63, .72, .82, .92, 1.04, 1.16];
export function buildPace(LV = LEVELS, start = 4) {
  const Q = { lv: start, start, T: 16.67, B: 16.67, ms: 0, late: 0, LV, get res() { return LV[Q.lv]; }, ups: 0, downs: 0 }, bad = new Map(), STD = [8.333, 11.11, 16.667]; let t = 0, w = [], sum = 0, rest = 1200, good = 0, hv = 0, trial = 0, slow = 0, from = null, easy = 0;
  const shut = L => { for (const [k, b] of bad) if (k <= L && b.until > t) return true; return false; }, mark = L => { const b = bad.get(L) || { n: 0 }; b.n++; b.until = t + Math.min(300, 40 * 2 ** (b.n - 1)); b.at = t; bad.set(L, b); };
  const go = (L, settle) => { L = Math.max(0, Math.min(LV.length - 1, L)); w = []; sum = 0; hv = 0; good = 0; rest = settle; if (L === Q.lv) return false; Q[L > Q.lv ? 'ups' : 'downs']++; Q.lv = L; return true; };
  Q.bad = bad; /* 画面を離れて戻った時・向きが変わった時は、測り直す */ Q.reset = (s = 800) => { w = []; sum = 0; hv = 0; good = 0; rest = Math.max(rest, s); };
  /* ms=前のコマからの時間、calm=いま動きの少ない場面か。細かさを変える時だけ true */
  Q.push = (ms, calm = true) => { t += ms / 1000; /* 一度きりの長い引っかかりは数えない。続くなら本当に遅い */ if (ms >= 150) { if (++slow < 4) return false; ms = 150; } else slow = 0; if (rest > 0) { rest -= ms; return false; } w.push(ms); sum += ms; if (sum < (trial > 0 ? 350 : 800) || w.length < 8) return false;
    const n = w.length, a = sum / n, s = w.sort((p, q) => p - q), lo = s[n * .15 | 0], B0 = Q.B, late = s.filter(x => x > B0 * 1.35).length / n, sec = sum / 1000; w = []; sum = 0; Q.ms = a; Q.late = late;
    for (const h of STD) if (Math.abs(lo - h) < h * .1 && h < Q.T * .95) Q.T = h; /* 更新間隔: いちばん短い張り付き */
    /* 下げても速くならなかった機械（省電力で30コマに抑えられている時など）が、速さを取り戻した */ if (Q.B > 17 && a < Q.B * .8) { if (++easy > 1) { Q.B = 16.67; easy = 0; } } else easy = 0;
    if (trial > 0) { trial -= sec; if (a > B0 * 1.2 || late > .15) { mark(Q.lv); trial = 0; return go(Q.lv - 1, 300); } if (trial > 0) return false; hv = 0; }
    const b1 = a > B0 * 1.5, b2 = a > B0 * 1.12 || late > .10, b3 = late > .033; if (b1 || b2 || b3) { good = 0; hv += b1 ? 6 : b2 ? 3 : 2; if (hv < 6) return false; hv = 0;
      if (!from) from = { lv: Q.lv, a }; if (Q.lv > 0) { mark(Q.lv); return go(Q.lv - (a > B0 * 2.6 ? 3 : a > B0 * 1.6 ? 2 : 1), 300); }
      /* いちばん粗くしても速くならない: 原因は細かさではないので、きれいさを戻す */ if (from.lv > 0 && a > from.a * .92 && a < 55) { Q.B = a * 1.02; bad.clear(); const L = from.lv; from = null; return go(L, 600); } return false; }
    hv = 0; from = null; const b = bad.get(Q.lv); if (b && t - b.at > 60 && t > b.until) bad.delete(Q.lv);
    if (a > B0 * 1.05 || late > .025 || Q.lv >= LV.length - 1 || Q.B > 17 && Q.lv >= start || shut(Q.lv + 1)) { good = 0; return false; }
    /* 120Hzの画面では1コマの時間から余裕が分かる。上げると足りなくなりそうなら、上げない */ const r = (LV[Q.lv + 1] / LV[Q.lv]) ** 2; if (Q.T < 12 && a < B0 * .95 && a * r > B0 * .97) { good = 0; return false; }
    good += sec; const need = a < B0 * .65 ? 2.4 : Q.lv < start ? 4 : 8; if (good < need || !calm && good < need * 3) return false; trial = 2; return go(Q.lv + 1, 250); };
  return Q;
}
