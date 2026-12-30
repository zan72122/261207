// 譜面の検査：耳の代わりに、歌としておかしい所を数で見つける。60曲 × 強さ0〜4 × 12周
//   node measure/theory.mjs                     今の compose.js を測り、results/theory.json の「後」を書き直す（「前」は残す）
//   node measure/theory.mjs --before 古い版.js   古い版も測り直して「前」に入れる
//   node measure/theory.mjs --try 試し版.js      保存せずに要点だけ出す
import { readFileSync, existsSync } from 'fs'; import vm from 'vm';
import { ROOT, save, mean, q, med } from './lib.mjs';

const SEEDS = 60, PASSES = 12, arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const load = f => { const c = vm.createContext({}); c.globalThis = c; vm.runInContext(readFileSync(f, 'utf8'), c, { filename: f }); return c.Compose; };
const mod = (a, n) => ((a % n) + n) % n, r3 = v => Math.round(v * 1000) / 1000, r2 = v => Math.round(v * 100) / 100, pct = (a, b) => b ? r3(a / b) : 0;
const SCALE = [0, 2, 4, 5, 7, 9, 11], TUNED = p => p !== 'drum' && p !== 'shake';
const clashOf = d => { d = Math.abs(d); return d === 0 ? '' : d % 12 === 1 ? 'm2' : d % 12 === 11 ? 'M7' : ''; }; // 短2度（短9度も）／長7度

// 歌（主旋律）だけの検査。C＝作曲部品
function tuneStats(C, P) {
  const L = P.line, pc = x => mod(C.semi(x.d), 12), on = (x, c) => C.CHORD[c].includes(pc(x)), o = {};
  const strong = L.filter(x => x.t % 8 === 0), weak = L.filter(x => x.t % 8 === 4 && x.n >= 4);
  o.strong = [strong.filter(x => on(x, P.chords[x.t >> 4])).length, strong.length];
  const rub = x => C.CHORD[P.chords[x.t >> 4]].some(q => mod(pc(x) - q, 12) === 1 || mod(q - pc(x), 12) === 1); // 和音の音と半音でぶつかる旋律の音
  o.weakRub = [weak.filter(rub).length, weak.length];
  const last = b => L.filter(x => x.t < (b + 1) * 16).at(-1);
  o.tonicEnd = [[7, 15].filter(b => mod(last(b).d, 5) === 0 && P.chords[b] === 0).length, 2];
  o.vStop = [[3, 11].filter(b => P.chords[b] === 4 && on(last(b), 4)).length, 2];
  o.stepIn = [[7, 15].filter(b => { const i = L.indexOf(last(b)); return Math.abs(L[i].d - L[i - 1].d) <= 2; }).length, 2];
  let near = 0, big = 0, back = 0, run4in = 0, sameIn = 1, leap = 0, leapCut = 0, inner = 0, cut = 0, oct = 0, same = 1, run4 = 0, run3 = 0;
  for (let i = 1; i < L.length; i++) {
    const j = Math.abs(C.semi(L[i].d) - C.semi(L[i - 1].d)), edge = (L[i].t >> 6) !== (L[i - 1].t >> 6); // 4小節の切れ目は息つぎなので、別に数える
    if (edge) { cut++; if (j > 7) leapCut++; } else { inner++; if (j > 7) leap++; } if (j > 12) oct++;
    if (!edge) { const v = L[i].d - L[i - 1].d; if (Math.abs(v) <= 1) near++; const w = L[i + 1]; if (Math.abs(v) >= 2 && w && w.t >> 6 === L[i].t >> 6) { big++; if (Math.sign(w.d - L[i].d) !== Math.sign(v)) back++; } }
    sameIn = !edge && L[i].d === L[i - 1].d ? sameIn + 1 : 1; if (sameIn === 4) run4in++;
    if (L[i].d === L[i - 1].d) { same++; if (same === 3) run3++; if (same === 4) run4++; } else same = 1;
  }
  o.leap = [leap, inner]; o.leapCut = [leapCut, cut]; o.leapOct = [oct, L.length - 1]; o.run3 = run3; o.run4 = run4; o.run4in = run4in; o.near = [near, inner]; o.back = [back, big];
  const m = L.map(x => P.tonic + C.semi(x.d)), A = L.filter(x => x.t < 128), B = L.filter(x => x.t >= 128), av = l => mean(l.map(x => C.semi(x.d)));
  o.lo = Math.min(...m); o.hi = Math.max(...m); o.width = o.hi - o.lo;
  o.widthA = Math.max(...A.map(x => C.semi(x.d))) - Math.min(...A.map(x => C.semi(x.d)));
  o.perBar = L.length / 16; o.maxBar = Math.max(...Array.from({ length: 16 }, (_, b) => L.filter(x => x.t >> 4 === b).length));
  o.bUp = av(B) - av(A); o.bDense = (B.length - A.length) / 8; o.bPeak = [Math.max(...B.map(x => x.d)) > Math.max(...A.map(x => x.d)) ? 1 : 0, 1];
  // 続き（3・4小節目）の刻みと、主題（1・2小節目）の刻み：音の出る位置の重なり（0〜1）
  const slots = (b, n = 1) => new Set(L.filter(x => x.t >= b * 16 && x.t < (b + n) * 16).map(x => x.t - b * 16)), jac = (a, b) => { let k = 0; for (const v of a) if (b.has(v)) k++; return k / (a.size + b.size - k); };
  const th = new Set(P.theme.filter(x => x.t < 16).map(x => x.t));
  o.rhythm = mean([0, 4, 8, 12].map(b => jac(slots(b + 2), th))); o.rhythm2 = mean([0, 4, 8, 12].map(b => jac(slots(b + 2, 2), new Set(P.theme.map(x => x.t)))));
  o.shape = [[0, 4].filter(b => { const h = L.filter(x => x.t >> 4 === b), k = P.theme.filter(x => x.t < 16); return h.length === k.length && h.every((x, i) => i === 0 || Math.sign(x.d - h[i - 1].d) === Math.sign(k[i].d - k[i - 1].d)); }).length, 2]; // A の頭が主題と同じ上がり下がり
  return o;
}

// 全部のパートを重ねた検査：拍の頭で鳴っている音どうし
function mixStats(P, acc) {
  const ev = P.ev.filter(e => TUNED(e.p)), lead = P.line;
  for (const e of ev) { acc.notes++; if (!SCALE.includes(mod(e.m - P.key, 12))) { acc.out++; acc.outBy[e.p] = (acc.outBy[e.p] || 0) + 1; } }
  for (let T = 0; T < 256; T += 4) {
    const on = ev.filter(e => e.t <= T + .9 && e.t + e.n > T + .95 && !(e.t > T + .2)); let hit = '', low = 0; const seen = new Set();
    for (let i = 0; i < on.length; i++) {
      if (on[i].m < 48) low++;
      for (let j = i + 1; j < on.length; j++) {
        const a = on[i], b = on[j], name = [a.lead ? '旋律' : a.p, b.lead ? '旋律' : b.p].sort().join('×'), c = clashOf(a.m - b.m); acc.pair[name] ??= { both: 0, m2: 0, M7: 0 };
        if (!seen.has(name)) { seen.add(name); acc.pair[name].both++; }
        if (c) { if (!seen.has(name + c)) { seen.add(name + c); acc.pair[name][c]++; } if (c === 'm2' || !hit) hit = c; }
        if (Math.max(a.m, b.m) < 48 && Math.abs(a.m - b.m) < 7 && a.m !== b.m) seen.add('low');
      }
    }
    acc.beats++; if (hit === 'm2') acc.m2++; if (hit) acc.any++; if (T % 8 === 0) { acc.sBeats++; if (hit === 'm2') acc.sM2++; } if (seen.has('low')) acc.lowTight++; if (low > 1) acc.lowMany++;
    const l = on.find(e => e.lead); if (l) { acc.lead++; if (on.some(e => e.p === 'acc' && e.m >= l.m)) acc.accOver++; if (on.some(e => (e.p === 'oca' || e.p === 'vln') && !e.lead && e.m > l.m)) acc.windOver++; }
  }
}

// 1小節あたりの音の数。動物が集まる順は毎回ちがう（うさぎは必ずいる）
function crowdStats(C) {
  const out = {};
  for (const k of [1, 2, 3, 5, 9]) {
    const all = [], tuned = [], slots = [], hush = [], poly = [], thick = [];
    for (let s = 1; s <= SEEDS; s++) for (const n of [1, 4, 7, 10]) {
      const r = C.rng(777, s, n), rest = C.PARTS.filter(p => p !== 'mari'); for (let i = rest.length - 1; i > 0; i--) { const j = r() * (i + 1) | 0; [rest[i], rest[j]] = [rest[j], rest[i]]; }
      const ev = C.song(s, 2).pass(n, { here: new Set(['mari', ...rest.slice(0, k - 1)]) }).ev;
      all.push(ev.length / 16); tuned.push(ev.filter(e => TUNED(e.p)).length / 16);
      const at = new Set(ev.map(e => Math.round(e.t))), l = [...at].sort((a, b) => a - b); slots.push(at.size / 16); hush.push(Math.max(...l.map((t, i) => (l[i + 1] ?? 256) - t)));
      const snd = ev.filter(e => TUNED(e.p)); let mx = 0, sum = 0; for (let T = 0; T < 256; T += 4) { const c = snd.filter(e => e.t <= T + .3 && e.t + e.n > T + .5).length; sum += c; mx = Math.max(mx, c); } poly.push(sum / 64); thick.push(mx);
    }
    out[k + '匹'] = { '1小節の音の数（全部）': r2(mean(all)), '少ない方5%': r2(q(all, .05)), '多い方5%': r2(q(all, .95)), 'うち音程のある音': r2(mean(tuned)), '1小節で音の出る位置の数（16が上限）': r2(mean(slots)), 'いちばん長い無音の間（16分音符）': q(hush, .95), '拍の頭で重なる音程の平均': r2(mean(poly)), '重なりの最大': Math.max(...thick) };
  }
  return out;
}

// 変奏の強さの約束が守られているか（強さ0は毎周まったく同じ、強さ1は主題と伴奏の型が動かない）
function promise(C) {
  let l0 = 0, th = 0, stay = 0, redo = 0, over = 0; const moved = new Set(), J = JSON.stringify, key = (P, p) => J(P.ev.filter(e => e.p === p && !e.lead).map(e => [Math.round(e.t), e.m, e.n]).sort());
  for (let s = 1; s <= SEEDS; s++) for (const lv of [0, 1, 4]) {
    const S = C.song(s, lv), S2 = C.song(s, lv); let a;
    for (let n = 0; n < PASSES; n++) {
      const P = S.pass(n); if (J(P) !== J(S2.pass(n))) redo++;
      for (const e of P.ev) if (TUNED(e.p) && (e.t + .2) % 16 + e.n > 16.7) over++;
      if (a) { if (lv === 0 && J(P.ev) !== J(a.ev)) l0++; if (lv === 4 && J(P.theme) === J(a.theme)) stay++; if (lv === 1) { const t = l => J(l.filter(x => x.t % 64 < 32)); if (t(P.line) !== t(a.line)) th++; for (const p of C.PARTS) if (key(P, p) !== key(a, p)) moved.add(p); } }
      a = P;
    }
  }
  return { '強さ0なのに前の周とちがった周（660のうち）': l0, '強さ1で主題が動いた周（660のうち）': th, '強さ1で動く伴奏': [...moved], '強さ4で主題が動かなかった周（660のうち）': stay, '同じ種でちがう譜面になった周': redo, '小節線をこえて次の和音に残る音（1周あたり）': r2(over / (3 * SEEDS * PASSES)) };
}

const FIXES = [
  '旋律の幅：最大21半音（たいてい19）→ 14半音（ド〜1オクターブ上のレ）。A はド〜ド、B は1段高くレまで上がる',
  '主題を和音に合わせる所を作り直し：弱拍の長い音が和音と半音でぶつかる段（IV と ii の上のミ、V と iii の上のド）を避ける。乱数は使わず、続きが変わっても主題は同じ',
  '句の中の5度を超える跳びをなくした。跳んだあとは逆向きに戻りやすくした',
  'B の対比：主題を高い側へ寄せ、続きに長い音の刻みをまぜた',
  '低音の経過音を調の中の音にした（iii と vi の上などで調の外の音が出ていた）。「long」の低音が自分の飾りと重ならないようにした',
  'ハープの小節最後の音が、次の小節の和音まで残っていたのを短くした',
  'ふくろうの合いの手を3拍目から始め、小節の中で終わるようにした',
  'アコーディオンの置き方は、旋律の下に収まるものを選びやすくした',
  '強さ0でも、ふくろうの長い音だけ1周おきに変わっていたのを止めた（変奏の測定の基準が動いていた）',
  '強さ4の主題の変化は、歌いにくくなる変え方を引き直す。何も変わらない周もなくした'
];

function measure(file) {
  const C = load(file), out = { 強さ: {} }, t0 = performance.now(), pairs = {};
  for (let lv = 0; lv <= 4; lv++) {
    const T = [], acc = { notes: 0, out: 0, outBy: {}, beats: 0, sBeats: 0, sM2: 0, m2: 0, any: 0, lowTight: 0, lowMany: 0, lead: 0, accOver: 0, windOver: 0, pair: {} };
    for (let s = 1; s <= SEEDS; s++) { const S = C.song(s, lv); for (let n = 0; n < PASSES; n++) { const P = S.pass(n); T.push(tuneStats(C, P)); mixStats(P, acc); } }
    const rate = k => pct(T.reduce((a, o) => a + o[k][0], 0), T.reduce((a, o) => a + o[k][1], 0)), av = k => r2(mean(T.map(o => o[k])));
    out.強さ[lv] = {
      '強拍の旋律が和音の音': rate('strong'), '弱拍の長い音が和音と半音でぶつかる': rate('weakRub'), '8小節目が主音で終わる': rate('tonicEnd'), '主音へ近くから入る（2段以内）': rate('stepIn'), '4小節目がVの音で止まる': rate('vStop'),
      '5度を超える跳び（句の中）': rate('leap'), '5度を超える跳び（息つぎの切れ目）': rate('leapCut'), '1オクターブを超える跳び': rate('leapOct'), 'となりの段か同じ音へ進む': rate('near'), '跳んだあと、逆へ戻るか止まる': rate('back'), '同じ音が4回以上続く（1周あたり）': r3(mean(T.map(o => o.run4))), 'うち句の中（1周あたり）': r3(mean(T.map(o => o.run4in))), '同じ音が3回続く（1周あたり）': r3(mean(T.map(o => o.run3))),
      '音域の幅（半音・まん中）': med(T.map(o => o.width)), '音域の幅（広い方5%）': q(T.map(o => o.width), .95), '幅が16半音以内の周': pct(T.filter(o => o.width <= 16).length, T.length), 'Aだけの幅（半音・平均）': av('widthA'), 'いちばん低い音': Math.min(...T.map(o => o.lo)), 'いちばん高い音': Math.max(...T.map(o => o.hi)), '高い音のまん中': med(T.map(o => o.hi)),
      '旋律の音の数（1小節）': av('perBar'), 'いちばん細かい小節の音の数（平均）': av('maxBar'), 'いちばん細かい小節（最大）': Math.max(...T.map(o => o.maxBar)),
      '続きの刻みの似かた（主題の頭と）': av('rhythm'), '続き2小節の刻みの似かた（主題2小節と）': av('rhythm2'), 'Aの頭が主題と同じ上がり下がり': rate('shape'),
      'BはAより何半音高いか（平均）': av('bUp'), 'Bの方が高い周': pct(T.filter(o => o.bUp > .5).length, T.length), 'Bの頂点がAより上': rate('bPeak'), 'Bの音の数の差（1小節）': r2(mean(T.map(o => Math.abs(o.bDense)))),
      '調の外の音': pct(acc.out, acc.notes), '調の外の音の内訳': acc.outBy,
      '拍の頭で短2度・短9度がある': pct(acc.m2, acc.beats), 'うち強拍': pct(acc.sM2, acc.sBeats), '拍の頭で短2度か長7度がある': pct(acc.any, acc.beats), 'C3より下で5度より狭い重なり': pct(acc.lowTight, acc.beats), 'C3より下で2音以上': pct(acc.lowMany, acc.beats),
      '和音が旋律と同じか上に来る': pct(acc.accOver, acc.lead), '笛・弦の伴奏が旋律より上': pct(acc.windOver, acc.lead)
    };
    for (const k in acc.pair) { const p = pairs[k] ??= { both: 0, m2: 0, M7: 0 }; for (const f in p) p[f] += acc.pair[k][f]; }
  }
  out['パートの組ごとのぶつかり（強さ0〜4の合計。両方が鳴る拍のうち）'] = Object.fromEntries(Object.entries(pairs).filter(([, p]) => p.m2 + p.M7).sort((a, b) => (b[1].m2 + b[1].M7) - (a[1].m2 + a[1].M7)).map(([k, p]) => [k, { 短2度: pct(p.m2, p.both), 長7度: pct(p.M7, p.both), 回数: p.m2 + p.M7 }]));
  out.約束 = promise(C); out['動物の数ごと（強さ2）'] = crowdStats(C); out.秒 = r2((performance.now() - t0) / 1000);
  return out;
}

const view = o => { const k = Object.keys(o.強さ[2]).filter(k => k !== '調の外の音の内訳'); for (const f of k) console.log([0, 1, 2, 3, 4].map(l => String(o.強さ[l][f]).padStart(7)).join(' '), ' ', f); console.log(JSON.stringify(o.強さ[2]['調の外の音の内訳'])); for (const [a, b] of Object.entries(o).filter(([k]) => /組ごと|動物/.test(k))) { console.log(a); for (const f in b) console.log(' ', f, Object.values(b[f]).join('  ')); } console.log(JSON.stringify(o.約束), o.秒 + '秒'); };

const tryFile = arg('--try');
if (tryFile) view(measure(tryFile));
else {
  const path = ROOT + 'results/theory.json', old = existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : {}, b = arg('--before');
  const res = { 説明: '60曲 × 強さ0〜4 × 12周の譜面の検査（音は鳴らしていない）。割合は0〜1', 直した点: FIXES, 前: b ? measure(b) : old.前, 後: measure(ROOT + 'game/js/compose.js') };
  save('theory.json', res); view(res.後);
}
