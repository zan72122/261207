// わざと壊した版の一覧（m09 しゃぼんだま）。スモークテスト自身を検査するための物。原本は書き換えず、読み込むときだけ差し替える。
// edits … [原本の文字列, 置きかえた文字列]。原本の文字列は、ちょうど1回だけ現れること（ちがえば止まる）
// guess … 実行する前に書いた予想。見つけるはずの検査の名前（errors = エラーだけを見る検査）。空なら「どれも見つけない」という予想
export const mutants = [
  // ① 例外で落ちる
  { id: 'crash-cat', cat: '① 例外', title: 'ネコをさわったときだけ例外', edits: [["const h = animalHead(A); sparkle(", "if (A.id === 'cat') A.purr.t = 1; const h = animalHead(A); sparkle("]], guess: ['live', 'script', 'monkey', 'map', 'errors'], why: '動物は6つの「いつも触れる物」に入っているので、ほぼ全部の検査が触る' },
  { id: 'crash-climax2', cat: '① 例外', title: '2回目の山場で、玉が昇る瞬間に例外', edits: [["fire('rise'); for (const q of S.B)", "fire('rise'); if (S.climaxes > 1) c.prev.world = c.world; for (const q of S.B)"]], guess: ['soak'], why: '2回目の山場は2分ほど後。長時間の検査しか、そこまで行かない' },
  { id: 'crash-swallowed', cat: '① 例外', title: 'つかんでいる玉が、より大きい玉に溶けこむと例外（離すまで固まる）', edits: [["if (b.into) { const g = b.grab || q.g;", "if (b.into) { b.into.tail.push(b.id); const g = b.grab || q.g;"]], guess: ['script', 'monkey', 'soak'], why: '玉を長くつかむ操作があれば、いずれ起きる' },
  { id: 'crash-jarfull', cat: '① 例外', title: 'ビンが300粒でいっぱいになった瞬間に例外', edits: [["S.pearls -= JAR.cap; S.jars++;", "S.pearls -= JAR.cap; S.jars++; SCN.slots[S.jars - 1].lid.open = 0;"]], guess: ['lost', 'soak'], why: '300粒には1〜2分かかる。「ビンが300粒になった瞬間」の場面と、長時間だけが届く' },
  // ② 無反応
  { id: 'dead-jar', cat: '② 無反応', title: 'ビンをさわっても何も起きない', edits: [["else if (h.k === 'jar') { S.jarHop = 1; for (let i = 0; i < 4; i++) fire('chime', { i: i * 2, x: -2.5 }); }", "else if (h.k === 'jar') { }"]], guess: ['script', 'map'], why: 'ビンの返事を名指しで確かめている' },
  { id: 'dead-drag', cat: '② 無反応', title: 'なぞっても効かない（押す・離すは効く）', edits: [["if (!PTR.has(e.pointerId)) return; e.preventDefault(); const l", "if (!PTR.has(e.pointerId) || e.pointerType === 'touch') return; e.preventDefault(); const l"]], guess: ['script'], why: '「玉をつかんで集める」の合体の数がふえなくなるはず' },
  { id: 'dead-wind', cat: '② 無反応', title: '空をなぞっても風が起きない（ほかのなぞりは効く）', edits: [["if (v > .0005) windPush(w[0], Y, dx * 2.9, dy * 2.9, 1.0, 1);", ""]], guess: [], why: '「空をドラッグ」は「何もしない回と違えばよい」という条件。押した瞬間の小さな風だけで合格してしまうはず' },
  { id: 'dead-after-climax', cat: '② 無反応', title: '1回目の山場が終わったあと、入力がすべて効かない', edits: [["S.rainbowHold = 26; fire('after'); }", "S.rainbowHold = 26; fire('after'); S.lock = 1; }"], ["audioInit(); S.idle0 = S.idle;", "if (S.lock) return; audioInit(); S.idle0 = S.idle;"]], guess: ['map'], why: '山場の後に「返事」を確かめているのは、返事の地図の「夕やけの庭」だけ。長時間の検査は返事を見ていない' },
  { id: 'offset-event', cat: '② 無反応', title: '指の位置が10%ずれて届く（受け取り口の側のずれ）', edits: [["down(e.pointerId, e.clientX, e.clientY); });", "down(e.pointerId, e.clientX * 1.1, e.clientY * 1.1); });"], ["else move(e.pointerId, e.clientX, e.clientY); });", "else move(e.pointerId, e.clientX * 1.1, e.clientY * 1.1); });"]], guess: ['script'], why: '小さい物（小鳥・ランタン・玉）をさわる項目が落ちるはず' },
  { id: 'offset-pick', cat: '② 無反応', title: '当たり判定が10%ずれる（判定の関数そのもののずれ）', edits: [["const p = [x, y], u = R.ch / 834, zf", "x *= 1.1; y *= 1.1; const p = [x, y], u = R.ch / 834, zf"]], guess: ['screens'], why: '接続部も同じ判定の関数で「さわれる場所」を探すので、ずれたまま話が合ってしまう。大きさの検査だけが、いくつか「画面に無い」と言うかもしれない' },
  // ③ 止まる
  { id: 'stop-after-hide', cat: '③ 止まる', title: '別アプリへ切りかえて戻ると、ゲームが止まったまま', edits: [["for (const k of [...PTR.keys()]) up(k); last = 0; });", "for (const k of [...PTR.keys()]) up(k); if (document.hidden) paused = true; last = 0; });"]], guess: [], why: '切りかえる操作はあるが、「戻ったあと時間が進むか」を確かめる約束が無い' },
  { id: 'stop-slow-frame', cat: '③ 止まる', title: '1コマが0.4秒をこえて遅れると、ループが止まる', edits: [["requestAnimationFrame(loop); if (paused) return; const raw", "if (last && now - last > 400) return; requestAnimationFrame(loop); if (paused) return; const raw"]], guess: ['live'], why: '仮想の時計は遅れない。本物の時計で動かす検査だけが気づく' },
  { id: 'climax-forever', cat: '③ 止まる', title: '山場が終わらない（庭に小さい玉があるあいだ）', edits: [["if (t > CL.end) { S.rest = 10;", "if (t > CL.end && !S.B.some(q => q.m === 1)) { S.rest = 10;"]], guess: ['soak'], why: '山場の終わりは開始から75秒ほど。決められた操作列は、そこまで行かない' },
  // ④ 数の破綻
  { id: 'count-double', cat: '④ 数', title: '生まれた玉を二重に数える', edits: [["S.born++; fire('born', { n: S.born, x: tip[0] });", "S.born += 2; fire('born', { n: S.born, x: tip[0] });"]], guess: ['script', 'monkey', 'lost', 'soak'], why: '「玉1個につき粒1つ」の約束が、すぐ破れる' },
  { id: 'lamps-reset', cat: '④ 数', title: '山場が終わると、灯したランタンが全部消える', edits: [["if (t > CL.end) { S.rest = 10;", "if (t > CL.end) { if (S.lampOn) S.lampOn.fill(0); S.rest = 10;"]], guess: ['soak'], why: '山場の終わりまで行くのは長時間だけ' },
  { id: 'jars-forgotten', cat: '④ 数', title: '描画の消失で読み直すと、ためたビンの数が0にもどる', edits: [["S.jars = k.jars; S.lamps = k.lamps;", "S.lamps = k.lamps;"]], guess: [], why: '落とす場面のどれも、その時点でビンが1つもたまっていない。0が0にもどるので気づけないはず' },
  { id: 'nan-wind', cat: '④ 数', title: '左へなぞると風の数が NaN になり、庭じゅうへ広がる', edits: [["w.u[k] = clamp(w.u[k] + dx * f, -2.6, 2.6);", "w.u[k] = clamp(Math.pow(w.u[k] + dx * f, .98), -2.6, 2.6);"]], guess: ['live', 'script', 'monkey', 'soak'], why: '持ち物すべてから NaN を探している。本物の音では、NaN を音量に渡した所で例外も出るはず' },
  { id: 'lamp-dark', cat: '④ 数', title: '山場のあいだに届いた光では、ランタンが灯らない', edits: [["S.lampOn[p.lamp]++;", "if (!S.climax) S.lampOn[p.lamp]++;"]], guess: ['script', 'map', 'soak'], why: '「育った玉1つにつきランタン1つ」の約束。操作列のうち山場の3項目が、光の届くところまで行く' },
  // ⑤ 指の管理
  { id: 'blow-forever', cat: '⑤ 指', title: 'ストローから指を離しても、吹き続ける', edits: [["if (q.k === 'straw') S.holdBlow = false;", ""]], guess: ['script', 'monkey', 'soak'], why: '「指を離したらストローも止まる」の約束' },
  { id: 'cancel-ignored', cat: '⑤ 指', title: 'OS に指を取りあげられたとき、離したことにならない', edits: [["for (const k of ['pointerup', 'pointercancel', 'lostpointercapture'])", "for (const k of ['pointerup'])"]], guess: ['script', 'monkey'], why: '取りあげる操作を、名指しでもでたらめでも入れている' },
  { id: 'second-ignored', cat: '⑤ 指', title: '2本目の指が、いつも無視される', edits: [["audioInit(); S.idle0 = S.idle;", "if (PTR.size) return; audioInit(); S.idle0 = S.idle;"]], guess: [], why: '2本指の項目は「合計の玉の数」しか見ていない。1本目のストローだけで足りてしまうはず' },
  { id: 'second-up-clears', cat: '⑤ 指', title: '2本目を離すと、1本目も忘れてしまう', edits: [["PTR.delete(id); if (q.k === 'straw')", "PTR.clear(); if (q.k === 'straw')"]], guess: ['script', 'monkey'], why: '1本目がストローなら吹き続け、玉ならつかまれたままになる' },
  // ⑥ 画面
  { id: 'narrow-cut', cat: '⑥ 画面', title: '縦に細長い画面だけ、左右が画面の外に出る', edits: [["th = Math.max(.3057, .437 / asp)", "th = asp < .6 ? .3057 : Math.max(.3057, .437 / asp)"]], guess: ['screens'], why: 'iPad の3分の1表示と iPhone 縦で、ストローやビンが画面から消える' },
  // ⑦ 見た目・音だけ（見つからないはずの物）
  { id: 'mute-blow', cat: '⑦ 見た目・音', title: '玉を吹く音だけが鳴らない', edits: [["case 'blow': if (gate('blow', .05)) breath(t, .42, .085, 700, 1250, -2); break;", "case 'blow': break;"]], guess: [], why: '音そのものは、どの検査も聞いていない' },
  { id: 'bubbles-invisible', cat: '⑦ 見た目・音', title: 'シャボン玉が1つも描かれない（動きと当たりは正常）', edits: [["drawBubbles(); drawMotes();", "drawMotes();"]], guess: [], why: '画面が一色でなければ合格になる。庭は描かれているので気づけないはず。遊びとしては最悪の壊れ方' },
  { id: 'colors-swapped', cat: '⑦ 見た目・音', title: '画面の赤と青が入れかわる', edits: [["-.5)/200.; oC=vec4(c,1.); }`;", "-.5)/200.; oC=vec4(c.bgr,1.); }`;"]], guess: [], why: '色の正しさは、どの検査も見ていない' },
  // ⑧ 静かな数値のずれ
  { id: 'blow-seven', cat: '⑧ 数値のずれ', title: 'ストロー1回で、9個のはずの玉が7個', edits: [["blow(9, 'hand')", "blow(7, 'hand')"]], guess: [], why: '項目の名前は「玉が9個」だが、合格の線は「何もしない回より6個以上」。7個では落ちないかもしれない' },
];
export const mutateWith = m => (text, file) => { if (file !== 'index.html') return text; for (const [from, to] of m.edits) { const n = text.split(from).length - 1; if (n !== 1) throw new Error(`「${m.id}」の置きかえ場所が ${n} 個ある（1個のはず）: ${from.slice(0, 80)}`); text = text.replace(from, () => to); } return text; };

// ── 目印：原本のまま動かしたとき、「その版なら、ここで動きが変わる」場所を通ったかどうかを記録する ──
// 仮想の時計・そろえた種では、目印を通らなかった操作列の結果は、壊した版でも原本とまったく同じになる。だから、その組は動かさずに「見つけない」と言える。
// 目印を置かない版（always: true）は、どの操作列でも通る。only: ['live'] は、絵や音だけの版で、描画も音も止めた検査では違いが出ようがない。
const P = id => `window.__K&&window.__K.note('probe:${id}','')`;
export const probes = [
  ["const h = animalHead(A); sparkle(", `if(A.id==='cat')${P('crash-cat')}; const h = animalHead(A); sparkle(`],
  ["fire('rise'); for (const q of S.B)", `fire('rise'); if(S.climaxes>1)${P('crash-climax2')}; for (const q of S.B)`],
  ["if (b.into) { const g = b.grab || q.g;", `if (b.into) { ${P('crash-swallowed')}; const g = b.grab || q.g;`],
  ["S.pearls -= JAR.cap; S.jars++;", `${P('crash-jarfull')}; S.pearls -= JAR.cap; S.jars++;`],
  ["else if (h.k === 'jar') { S.jarHop = 1;", `else if (h.k === 'jar') { ${P('dead-jar')}; S.jarHop = 1;`],
  ["if (!PTR.has(e.pointerId)) return; e.preventDefault(); const l", `if (!PTR.has(e.pointerId)) return; ${P('dead-drag')}; e.preventDefault(); const l`],
  ["if (v > .0005) windPush(", `if (v > .0005) ${P('dead-wind')}; if (v > .0005) windPush(`],
  ["if (t > CL.end) { S.rest = 10;", `if (t > CL.end) { ${P('climax-forever')}; ${P('lamps-reset')}; S.ended = 1; S.rest = 10;`],
  ["audioInit(); S.idle0 = S.idle;", `if(S.ended)${P('dead-after-climax')}; if(PTR.size)${P('second-ignored')}; audioInit(); S.idle0 = S.idle;`],
  ["for (const k of [...PTR.keys()]) up(k); last = 0; });", `if(document.hidden)${P('stop-after-hide')}; for (const k of [...PTR.keys()]) up(k); last = 0; });`],
  ["requestAnimationFrame(loop); if (paused) return; const raw", `if (last && now - last > 400) ${P('stop-slow-frame')}; requestAnimationFrame(loop); if (paused) return; const raw`],
  ["S.jars = k.jars; S.lamps = k.lamps;", `if(k.jars)${P('jars-forgotten')}; S.jars = k.jars; S.lamps = k.lamps;`],
  ["w.u[k] = clamp(w.u[k] + dx * f, -2.6, 2.6);", `if(w.u[k] + dx * f < 0)${P('nan-wind')}; w.u[k] = clamp(w.u[k] + dx * f, -2.6, 2.6);`],
  ["S.lampOn[p.lamp]++;", `if(S.climax)${P('lamp-dark')}; S.lampOn[p.lamp]++;`],
  ["PTR.delete(id); if (q.k === 'straw') S.holdBlow = false;", `PTR.delete(id); if(PTR.size)${P('second-up-clears')}; if(q.k==='straw'&&S.holdBlow)${P('blow-forever')}; if (q.k === 'straw') S.holdBlow = false;`],
  ["cv.addEventListener(k, e => { up(e.pointerId);", `cv.addEventListener(k, e => { if(k==='pointercancel'&&PTR.has(e.pointerId))${P('cancel-ignored')}; up(e.pointerId);`],
  ["th = Math.max(.3057, .437 / asp)", `th = (asp<.6&&${P('narrow-cut')}, Math.max(.3057, .437 / asp))`],
  ["S.touched = true; blow(9, 'hand')", `${P('blow-seven')}; S.touched = true; blow(9, 'hand')`],
];
export const mutateProbe = mutateWith({ id: '目印', edits: probes });
const flags = { 'offset-event': { always: true }, 'offset-pick': { always: true }, 'count-double': { always: true }, 'mute-blow': { only: ['live'] }, 'bubbles-invisible': { only: ['live'] }, 'colors-swapped': { only: ['live'] } }; for (const m of mutants) Object.assign(m, flags[m.id]);
// 短い時間で確かめるときに、版ごとに回す操作列（--pick）。原本で目印を通る項目から、いちばん見つけやすいはずの物を手で選んだ。書いていない版は、決められた操作列では壊した場所まで届かない（山場の終わり・2回目の山場・300粒・読み直しの後）
export const pick = { 'crash-cat': 'タップ: cat', 'crash-swallowed': '集める', 'dead-jar': 'ビンをタップ', 'dead-drag': '集める|右上へ|空をドラッグ', 'dead-wind': '空をドラッグ', 'offset-event': 'ランタンをタップ|タップ: bird|玉をタップ|ビンをタップ|ストローをタップ', 'offset-pick': 'ランタンをタップ|タップ: bird|玉をタップ|ビンをタップ|ストローをタップ', 'stop-after-hide': '別アプリ', 'count-double': 'ストローをタップ', 'nan-wind': '空をドラッグ', 'lamp-dark': '山場の玉|山場のあいだ', 'blow-forever': '3秒長押し', 'cancel-ignored': '取りあげ', 'second-ignored': '2本指', 'second-up-clears': '2本指', 'blow-seven': 'ストローをタップ|3秒長押し|連打|起動しおわる前' };
