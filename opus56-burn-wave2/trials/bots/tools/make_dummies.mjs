// わざと操作の効きを変えたダミー版を、原本から作る。使い方: node tools/make_dummies.mjs
// 原本との違いは、下に書いた差し込みだけ。差し込み先が1か所に決まらなければ止まる。
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), src = g => readFileSync(join(ROOT, `games/${g}/index.html`), 'utf8');
const put = (s, mark, make) => { const n = s.split(mark).length - 1; if (n !== 1) throw new Error(`差し込み先が ${n} か所ある: ${mark}`); return s.replace(mark, () => make(mark)); };
const title = (s, t) => s.replace(/<title>(.*?)<\/title>/, (_, a) => `<title>${a}（ダミー：${t}）</title>`);
const write = (f, s) => { if (!existsSync(f) || readFileSync(f, 'utf8') !== s) writeFileSync(f, s); }; // 中身が同じなら触らない
const list = {}, save = (id, game, label, s) => { mkdirSync(join(ROOT, 'dummies', id), { recursive: true }); write(join(ROOT, 'dummies', id, 'index.html'), s); list[id] = { game, label, file: `dummies/${id}/index.html` }; };

// 指の入力を、ゲームに届く前にすべて捨てる
const BLOCK = `<script>/* ダミー版：操作を無効にする。指の入力はゲームに一切届かない */
for (const k of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'lostpointercapture', 'touchstart', 'touchmove', 'touchend', 'mousedown', 'mousemove', 'mouseup', 'click', 'keydown']) window.addEventListener(k, e => e.stopImmediatePropagation(), true);
</script>`;

// 1. 操作無効：m09 はもともと放っておいても進むので、これで「動画の再生」と同じになる
save('m09-dead', 'm09', '操作無効', title(put(src('m09'), '<head>', m => m + '\n' + BLOCK), '操作無効'));
save('m01-dead', 'm01', '操作無効', title(put(src('m01'), '<head>', m => m + '\n' + BLOCK), '操作無効'));

// 2. 反応だけ：触れば光る・鳴る・はずむ。けれど、玉の動き・数・風・合体など結果につながる値は、触る前に戻す
//    ?eff=0.25 のように付けると、触った回のうちその割合だけ本物どおりに効く（効きの強さを段階的に変えて、判定の境目を調べる）
const COSMETIC = `// ── ダミー版：反応だけ ──
{
  const EFF = +(new URLSearchParams(location.search).get('eff') || 0), real = { down, move, up, advance }, works = new Map();
  const keep = f => { // f を実行し、結果につながる値だけを元に戻す（光の輪・火花・音・はずみ・動物のしぐさは残る）
    const s = {}; for (const k of ['idle', 'touched', 'guided', 'emitQ', 'holdBlow', 'aimT', 'birdPeck']) s[k] = S[k];
    const B = S.B.map(b => [b, b.vx, b.vy, b.vr, b.grab]), u = S.wind.u.slice(), v = S.wind.v.slice(); S.guided = 99; f(); Object.assign(S, s);
    for (const [b, vx, vy, vr, grab] of B) { b.vx = vx; b.vy = vy; b.vr = vr; b.grab = grab; } S.wind.u.set(u); S.wind.v.set(v);
  };
  down = (id, x, y) => { const ok = Math.random() < EFF; works.set(id, ok); if (ok) return real.down(id, x, y); keep(() => real.down(id, x, y)); PTR.get(id).k = 'fx'; };
  move = (id, x, y) => { if (works.get(id)) return real.move(id, x, y); keep(() => real.move(id, x, y)); };
  up = id => { if (works.get(id)) return real.up(id); keep(() => real.up(id)); };
  advance = dt => { const off = [...PTR].filter(([id]) => !works.get(id)); for (const [id] of off) PTR.delete(id); real.advance(dt); for (const [id, q] of off) PTR.set(id, q); };
}
`;
const cos = title(put(src('m09'), 'setTimeout(boot, 30);', m => COSMETIC + m), '反応だけ'); save('m09-cosmetic', 'm09', '反応だけ', cos);
for (const e of [10, 25, 50, 75, 100]) list[`m09-eff${e}`] = { game: 'm09', label: `効き${e}%`, file: 'dummies/m09-cosmetic/index.html', query: `?eff=${e / 100}` };

// 3. どこでも同じ：画面のどこを叩いても、ストローから玉が1つ出るだけ。場所も、なぞりも、つかみも関係ない
const ANYTAP = `// ── ダミー版：どこでも同じ ──
{
  down = (id, x, y) => { audioInit(); const w = rayAt(x, y, .55); PTR.set(id, { k: 'fx', x, y, sx: x, sy: y, wx: w[0], wy: w[1], t0: S.t, lamp: {} }); S.touched = true; S.idle = 0; blow(1, 'hand'); ringOf(w[0], w[1], .75, 16, .46, .042, .85); fire('puff', { x: w[0] }); };
  move = () => { }; up = id => { PTR.delete(id); };
}
`;
save('m09-anytap', 'm09', 'どこでも同じ', title(put(src('m09'), 'setTimeout(boot, 30);', m => ANYTAP + m), 'どこでも同じ'));

// 4. 自動進行：入力は届かず、雪玉も飾りもひとりでに進んで、最後の踊りまで勝手に行く
const AUTO = `var apZ = 3, apD = 1, apT = 0;
  function autopilot(dt) { // ダミー版：自動進行
    G.idle = 0;
    if (G.stage === "roll" && ball) { let tx = 0, tz = -1.5; if (!G.ready) { tx = apD * 5.5; tz = apZ; if (Math.abs(ball.p.x - tx) < 1) { apD = -apD; apZ = 2.4 + Math.random() * 3.4; } } ball.goal = HOME.clone().set(tx, 0, tz); ball.goalT = 0.1; }
    if (G.stage === "deco") { apT -= dt; if (apT <= 0) { apT = 0.45; const t = tray.find((t2) => t2.st === "tray"); if (t) fly(t); } }
    if (G.stage === "party" && seed && seed.t > 4) startCycle();
  }
  function tick(dt) {
    autopilot(dt);`;
save('m01-auto', 'm01', '自動進行', title(put(put(src('m01'), '<head>', m => m + '\n' + BLOCK), 'function tick(dt) {', () => AUTO), '自動進行'));

// 5. 一本道：いま進めるための物を押すと決まった一歩が進み、ほかの場所では何も起きない。進む順も、できあがりも毎回同じ（紙芝居をめくるのと同じ）
const STORY = `var apI = 0, apD = 1, apGo = 0, apOn = false;
  window.__story = (down, x, y) => { // ダミー版：一本道
    apOn = false; if (!down) return; const w = window.__game, near = (p, r = 0) => p && Math.hypot(p.x - x, p.y - y) < Math.max(60, p.ppu * r * 1.2);
    if (G.stage === "roll" && ball && near(w.at(ball.p.x, ball.r, ball.p.z), ball.r)) { apOn = true; apGo = 2.5; }
    else if (G.stage === "deco" && tray.some((t) => t.st === "tray" && near(w.item(t.it.id)))) fly(tray.find((t) => t.st === "tray"));
    else if (G.stage === "party" && seed && ball && near(w.at(ball.p.x, (ball.y || 0) + ball.r * 0.5, ball.p.z), ball.r)) startCycle();
  };
  function tick(dt) {
    if (apGo > 0 && G.stage === "roll" && ball) { if (!apOn) apGo -= dt; let tx = 0, tz = -1.5; if (!G.ready) { tx = apD * 5.5; tz = 2.4 + (apI % 3) * 1.2; if (Math.abs(ball.p.x - tx) < 1) { apD = -apD; apI++; } } ball.goal = HOME.clone().set(tx, 0, tz); ball.goalT = 0.1; }`;
const BLOCK2 = BLOCK.replace('e => e.stopImmediatePropagation()', "e => { e.stopImmediatePropagation(); if (k === 'pointerdown' || k === 'pointerup') window.__story?.(k === 'pointerdown', e.clientX, e.clientY); }").replace('操作を無効にする。指の入力はゲームに一切届かない', '一本道。指の入力は「いま進めるための物を押したか」だけに使う');
save('m01-story', 'm01', '一本道', title(put(put(src('m01'), '<head>', m => m + '\n' + BLOCK2), 'function tick(dt) {', () => STORY), '一本道'));
list['m01-story'].more = ['dummies/m01-story/bot.js']; write(join(ROOT, 'dummies/m01-story/bot.js'), `// 一本道版の最短型：いま進めるための物だけを叩きつづける（ほかは m01 と同じ）
window.__ADAPTER.shortest = function* (c, tap) {
  for (;;) {
    const g = window.__game, s = g.G.stage, b = g.ball, q = s === 'deco' && g.state().tray.find(q => q.st === 'tray'), p = s === 'roll' && b ? g.at(b.p.x, b.r, b.p.z) : q ? g.item(q.id) : s === 'party' && g.state().seed && b ? g.at(b.p.x, (b.y || 0) + b.r * .5, b.p.z) : null;
    if (p && p.x > 5 && p.y > 5 && p.x < c.W - 5 && p.y < c.H - 5) yield* tap(p.x, p.y); else yield null;
  }
};
`);

// 6. 拍なし：c08 の拍の判定を外し、いつ叩いても「合った」ことにする。数えるのは1拍に最初の1回だけという待ち時間は残る。直すのは js/game.js だけで、ほかは原本を読む
save('c08-nobeat', 'c08', '拍なし', title(src('c08').replace(/src="js\/(?!game)/g, 'src="../../games/c08/js/'), '拍なし'));
mkdirSync(join(ROOT, 'dummies/c08-nobeat/js'), { recursive: true }); write(join(ROOT, 'dummies/c08-nobeat/js/game.js'), put(readFileSync(join(ROOT, 'games/c08/js/game.js'), 'utf8'), "q: ae <= 0.11 ? 'perfect' : ae <= 0.21 ? 'good' : 'off'", () => "q: 'perfect'"));

write(join(ROOT, 'dummies/list.json'), JSON.stringify(list, null, 1)); console.log(Object.entries(list).map(([k, v]) => `${k.padEnd(14)} ${v.label}`).join('\n'));
