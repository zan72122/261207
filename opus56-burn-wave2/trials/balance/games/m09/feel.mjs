// m09 の「遊び心地を悪くした版」。読み込みのときだけコードを差し替える（原本は書き換えない）。
// humanSense は「人ならこう感じるはず」という作り手側の推測とその根拠。実際に人に遊んでもらった評価ではない。
//  kind: 'feel' … 遊び心地だけを悪くした版（機械が気づくかを試す） 'control' … 機械が気づくはずの版 'null' … 遊びは原本と同じで、乱数だけを1つずらした版（測定の揺れを知るため）
//  drawOnly: true … 絵か音の出口だけを変えた版（遊びの計算は原本と1つも変わらないはず）
const rep = (t, from, to) => { const n = t.split(from).length - 1; if (n !== 1) throw new Error(`差し替える場所が ${n} 個ある（1個のはず）: ${from.slice(0, 80)}`); return t.replace(from, () => to); };
const on = (...pairs) => (t, f) => f === 'index.html' ? pairs.reduce((s, [a, b]) => rep(s, a, b), t) : t;

export default [
  { id: 'null', kind: 'null', label: '遊びは同じ（乱数を1つ余分に引くだけ）', humanSense: '原本と区別がつかないはず。規則も見た目も同じで、玉の出る向きなどの偶然だけが変わる',
    mutate: on(['  S.t += dt; S.idle += dt;', '  S.t += dt; S.idle += dt; if (!S.z13 && S.t > 1) { S.z13 = 1; S.rnd(); }']) },

  { id: 'lag', kind: 'feel', label: '指への反応が0.5秒おくれる', humanSense: '触っても何も起きないと感じて、もう一度触る。0.1秒をこえるおくれは「自分がやった」という感じを弱めると広く言われ、0.5秒はその5倍',
    mutate: on(
      ["down(e.pointerId, e.clientX, e.clientY); });", "const a13 = [e.pointerId, e.clientX, e.clientY]; setTimeout(() => down(...a13), 500); });"],
      ["cv.addEventListener('pointermove', e => { if (!PTR.has(e.pointerId)) return; e.preventDefault(); const l = e.getCoalescedEvents ? e.getCoalescedEvents() : []; if (l.length > 1) for (const k of l) move(e.pointerId, k.clientX, k.clientY); else move(e.pointerId, e.clientX, e.clientY); });",
        "cv.addEventListener('pointermove', e => { e.preventDefault(); const a13 = [e.pointerId, e.clientX, e.clientY]; setTimeout(() => move(...a13), 500); });"],
      ["cv.addEventListener(k, e => { up(e.pointerId);", "cv.addEventListener(k, e => { const i13 = e.pointerId; setTimeout(() => up(i13), 500);"]) },

  { id: 'mute', kind: 'feel', drawOnly: true, label: '触っても光らず鳴らない（出口で消える。内部の記録は「返事をした」ままで、結果の数も同じ）', humanSense: '触った手ごたえがなく、効いたのか分からない。この作品の手ごたえは光の輪・音・玉のはずみが主で、それが消える（動物のはねる動きと、玉が出ることは残る）',
    mutate: on(
      ["const fire = (type, o) => { S.ev.push(Object.assign({ type }, o));", "const fire = (type, o) => { S.ev.push(Object.assign({ type, mute: S.by13 }, o));"],
      ["S.P.push(p); return p; }", "p.mute = S.by13; S.P.push(p); return p; }"],
      ["function sfx(e, t) {", "function sfx(e, t) { if (e.mute) return;"],
      ["  for (const p of S.P) { const u = p.t / p.life, a = smooth(0, .06, u)", "  for (const p of S.P) { if (p.mute) continue; const u = p.t / p.life, a = smooth(0, .06, u)"],
      ["function down(id, x, y) {\n", "function down(id, x, y) { S.by13 = true; try { down13(id, x, y); } finally { S.by13 = false; } }\nfunction down13(id, x, y) {\n"],
      ["const b = h.b; b.vst += 3.4; b.vr += .9 * b.r / .3; b.glow = Math.max(b.glow, .8);", "const b = h.b; b.vr += .9 * b.r / .3; b.hush13 = S.t;"],
      ["if (d < 1.5) { o.vst += 1.1 * (1 - d / 1.5); o.vx", "if (d < 1.5) { o.vx"],
      ["const b = S.climax.b; b.vst += 2; b.ax = V.norm([x - R.cw / 2, R.ch / 2 - y, 50]); b.glow = 1.2;", "const b = S.climax.b;"],
      ["BD[o + 2] = b.z; BD[o + 3] = b.r;", "BD[o + 2] = b.z; BD[o + 3] = b.hush13 != null && S.t - b.hush13 < .9 ? b.rt : b.r;"]) },

  { id: 'black', kind: 'feel', drawOnly: true, label: '画面が真っ暗', humanSense: '何も見えないので、遊べない。だれが見ても分かる',
    mutate: on(["c=pow(clamp(c,0.,1.),vec3(1./2.2));", "c=pow(clamp(c,0.,1.),vec3(1./2.2)); c*=0.;"]) },

  { id: 'tiny', kind: 'feel', drawOnly: true, label: '玉が目に見えないほど小さい（計算の上の大きさと数は同じ）', humanSense: '主役のしゃぼん玉が見えない庭になる。大きく育つことも、山場の玉も見えず、題名の遊びが無くなる',
    mutate: on(["BD[o + 3] = b.r; if (e && e.rs) {", "BD[o + 3] = b.r * .05; if (e && e.rs) {"], ["BD[o + 7] = Math.max(.004, e.rs * (1 - smooth(.72, 1, e.mt))); }", "BD[o + 7] = .004; }"]) },

  { id: 'pop', kind: 'feel', drawOnly: true, label: '合体の途中の絵が無い（消えて、いきなり大きくなる）', humanSense: '玉が溶けあう気持ちよさが、この作品の中心。途中が無いと、玉が消えて別の玉が突然ふくらんだように見え、くっつけた実感が無い',
    mutate: on(["BD[o + 3] = b.r; if (e && e.rs) {", "BD[o + 3] = b.hero || b.age < 1.2 ? b.r : radiusOf(b.m) * (b.m === 1 ? b.k : 1); if (false) {"], ["BD[o + 11] = b.st + .018", "BD[o + 11] = 0 * b.st + .018"]) },

  { id: 'silent', kind: 'feel', drawOnly: true, label: '音がまったく無い', humanSense: '手ごたえの半分と、庭の音楽が無くなる。音を切って遊ぶ場面もあるので、壊れて見えるほどではないが、音ありと比べれば味気ない',
    mutate: on(["function audioInit() {\n", "function audioInit() { return;\n"]) },

  { id: 'strawShift', kind: 'feel', drawOnly: true, label: 'ストローの当たり判定は同じ場所、絵だけが右へずれている', humanSense: 'ストローに触っても玉が出ず、何も無い所に触ると玉が出る。いちばん大事な道具が、触っても効かない物に見える',
    mutate: on(["SM_.set(root, 0); SM_.set(top, 16); return SM_; }", "const m13 = M4.tr(2.3, 0, 0); SM_.set(M4.mul(m13, root), 0); SM_.set(M4.mul(m13, top), 16); return SM_; }"], ["{ x: tp[0] + hint * .72, y: tp[1]", "{ x: tp[0] + 2.3 + hint * .72, y: tp[1]"]) },

  { id: 'reverse', kind: 'feel', label: 'なぞった向きと逆に動く（つかんだ玉も、風も）', humanSense: '右へ引くと左へ逃げる。思った所へ玉を運べず、くっつけたい玉にわざわざ反対へ引かないと届かない',
    mutate: on(["wx: w[0], wy: w[1], t0: S.t,", "wx: w[0], wy: w[1], ox: w[0], oy: w[1], t0: S.t,"], ["b.grab = { x: clamp(w[0], -S.W + .1, S.W - .1), y: clamp(w[1], .9, S.yHi) };", "b.grab = { x: clamp(2 * q.ox - w[0], -S.W + .1, S.W - .1), y: clamp(2 * q.oy - w[1], .9, S.yHi) };"], ["windPush(w[0], Y, dx * 2.9, dy * 2.9, 1.0, 1);", "windPush(w[0], Y, -dx * 2.9, -dy * 2.9, 1.0, 1);"]) },

  { id: 'longClimax', kind: 'feel', label: '山場がとても長い（4倍。約19秒が74秒になる）', humanSense: '同じながめが1分以上つづき、そのあいだ玉は育たない。最初の数秒の感動のあと、待たされていると感じる',
    mutate: on(["c.t += dt * (S.climaxes > 1", "c.t += .25 * dt * (S.climaxes > 1"]) },

  { id: 'sameClimax', kind: 'feel', drawOnly: true, label: '山場の中身と空の色が、毎回同じ', humanSense: '2回目・3回目に新しい物が出ない。1回目の驚きは同じだが、くり返す楽しみが減る（1回だけ遊ぶ子は気づかない）',
    mutate: on(["world: S.climaxes % 4", "world: 0"], ["const ph = S.phase, i = Math.floor(ph) % 4", "const ph = 0, i = Math.floor(ph) % 4"], ["t = S.t, ph = S.phase % 4, night", "t = S.t, ph = 0, night"]) },

  { id: 'fast2', kind: 'feel', label: '動きが2倍速', humanSense: '玉がせかせか動き、つかみにくい。ゆったりした庭という作品の持ち味と合わない',
    mutate: on(["resize(cv); advance(dt); render(dt);", "resize(cv); advance(dt * 2); render(dt);"]) },

  { id: 'shake', kind: 'feel', drawOnly: true, label: '触るたびに画面が大きくゆれる', humanSense: '1回触るたびに画面の1割ほど揺れが0.6秒つづく。目が回り、ねらった物も見えにくい。小さい子向けでは不快に感じるはず',
    mutate: on(["  set(0, R.VP);", "  { const s13 = S.sh13 != null ? Math.max(0, 1 - (S.t - S.sh13) / .6) : 0; set(0, s13 > 0 ? M4.mul(M4.tr(.22 * s13 * Math.sin(S.t * 47), .22 * s13 * Math.cos(S.t * 59), 0), R.VP) : R.VP); }"], ["function down(id, x, y) {\n", "function down(id, x, y) { S.sh13 = S.t;\n"]) },

  { id: 'far', kind: 'control', label: '山場が遠い（要る量 56→160、4段階目 22→40）', humanSense: 'いくら遊んでも、なかなか山場が来ない。難しすぎる側',
    mutate: on(['const LV_M = [0, 1, 2, 7, 22, 56];', 'const LV_M = [0, 1, 2, 7, 40, 160];']) },
  { id: 'near', kind: 'control', label: '山場が近い（要る量 56→28、4段階目 22→14、山場のあとの休み 10→0秒）', humanSense: '何もしなくてもすぐ山場になり、続けて何度も来る。簡単すぎる側',
    mutate: on(['const LV_M = [0, 1, 2, 7, 22, 56];', 'const LV_M = [0, 1, 2, 7, 14, 28];'], ['S.rest = 10; for', 'S.rest = 0; for']) },
  { id: 'noReply', kind: 'control', label: '触っても返事をしない（返事の処理そのものが無い）', humanSense: 'mute と同じく手ごたえが無い。こちらは返事の記録も残らないので、スモークテストは気づくはず',
    mutate: on(
      ["const fire = (type, o) => {", "const fire = (type, o) => { if (S.by13) return;"],
      ["S.P.push(p); return p; }", "if (S.by13) return null; S.P.push(p); return p; }"],
      ["function down(id, x, y) {\n", "function down(id, x, y) { S.by13 = true; try { down13(id, x, y); } finally { S.by13 = false; } }\nfunction down13(id, x, y) {\n"],
      ["{ S.jarHop = 1; for", "{ for"], ["{ S.lampHit[h.i] = .6; if", "{ if"], ["else if (h.k === 'animal') pokeAnimal(h.a);", "else if (h.k === 'animal') ;"],
      ["const b = h.b; b.vst += 3.4; b.vr += .9 * b.r / .3; b.glow = Math.max(b.glow, .8);", "const b = h.b;"],
      ["if (d < 1.5) { o.vst += 1.1 * (1 - d / 1.5); o.vx", "if (d < 1.5) { o.vx"],
      ["const b = S.climax.b; b.vst += 2; b.ax = V.norm([x - R.cw / 2, R.ch / 2 - y, 50]); b.glow = 1.2;", "const b = S.climax.b;"]) },
];

// 手ざわりの測定器（tools/feelcheck.mjs）が使う、このゲームだけの決めごと
export const touches = [ // 触る相手。op の書き方は core/ops.js
  { name: 'ストローをタップ', op: { tap: 'straw', sec: .08 } },
  { name: '空をタップ', op: { tap: [.62, .22], sec: .08 } },
  { name: '玉をつかんで運ぶ', op: { drag: ['bubble:2', [.72, .3], [.72, .3], [.72, .3]], sec: .9 } }, // 0.3秒で運び、そのまま持っている,
];
export const peakPlan = { busy: 'inClimax', prime: [{ tap: 'straw' }], ops: [{ tap: 'straw', sec: .08, gap: .17 }] };
