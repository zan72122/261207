// 意味マップを作る：場面の全部の構造物について「触ると何が起き、何につながるか」を、ゲームと同じ規則（src/game/rules.js）から書き出し、
// 生成側の一覧と件数を照合する。使い方：node tools/semantics.mjs <objs.json> <出力 semantics.json> [暮らしの一覧 life.json]
import { readFileSync, writeFileSync } from 'node:fs'; import { rule, VERB, WHO, gainOf, GREEN, STONE } from '../src/game/rules.js';
const [, , src, out, life] = process.argv, O = JSON.parse(readFileSync(src, 'utf8')), L = Array.isArray(O) ? O : O.objs; const err = [];
const kids = new Map(); L.forEach((o) => { if (o.of != null) { const k = o.of; if (!kids.has(k)) kids.set(k, []); kids.get(k).push(o); } });
const FX = '水脈：砂に湿った筋ができて泉へ水が走り、水かさが増える';
const chainText = (o, r) => r.chain.filter((c) => { if (!c.who.startsWith('kid')) return c.who !== 'parent' || o.of != null; const root = o.of ?? o.i, t = c.who.split(':')[1]; return (kids.get(root) || []).some((k) => k.t === t && k !== o); }).map((c) => `${c.who}→${c.verb}×${c.n}`);
// 暮らしの続き：どの物に続きがあるかは、動いているゲームから取り出した一覧（tools/life_map.mjs が書く）を使う
const LIFE = {
  rest: { 起きる事: '姫がそばへ歩き、腰かけて（クッションではひざを折って）ひと休みする。別の所に触れると、立って従う', chain: '子ぎつね→となりに座る／視点→姿の前へ寄り、指で回せる' },
  tea: { 起きる事: 'お茶の輪の空いた席にひざを折って座る。急須でつぎ、両手でひと口ずつ飲み、なつめやしをつまむ。もう一度触れると、すぐに飲む', chain: '相席の人→お辞儀を返す／茶わんの湯気→飲むと減る／持って来たなつめやし→皿に足す' },
  stars: { 起きる事: '敷物のクッションに座って、泉と空を見る。夜は空に触れると、姫が星座を指さして見上げる', chain: '星座→一周ごとに1つ増えた分まで、順に見せる' },
  dates: { 起きる事: '木がしなって実が落ち、姫が拾って手のひらにのせて歩く（3つまで）', chain: '子ぎつね→落ちた実をひとつ食べる／子ぎつねに触れる→手から分ける／らくだに触れる→手のひらから食べさせる／姫に触れる→自分で食べる／お茶の席→皿に足す' },
  ferry: { 起きる事: '泉が満ちた夜だけ、渡し舟が姫のいる岸まで迎えに来る。乗って板に座り、触った水面の先へ渡る', chain: '船頭→櫂をこぐ／子ぎつね→となりに乗る／水が引く前→必ず岸へ着けて降ろし、港へ帰る' },
  ride: { 起きる事: '若いらくだが姫を待ち、ひざを折って横すわりで乗せる。触った所へのしのし歩き、もう一度触れるとひざを折って降ろす。実を持っていれば、手のひらから食べる', chain: '首の鈴→歩みに合わせて鳴る／砂→足あとが残る／満ちた夜にだれも乗っていない→自分で岸へ行って水を飲み、水が引くと帰る' },
};
const act = new Map(), LM = life ? JSON.parse(readFileSync(life, 'utf8')) : {}; for (const k in LM) for (const i of LM[k]) act.set(i, k);
const structures = [], scatter = new Map(); let nS = 0; const far = (o) => Math.max(Math.abs(o.p[0]), Math.abs(o.p[2])) > 62;
for (const o of L) { const r = rule(o.t, o.k, o.s, o.mv ? o.mv[0] || o.mv.kind || '' : ''); if (!VERB[r.verb]) err.push([o.id, r.verb]); const ch = chainText(o, r); if (!ch.length && o.t !== 'scatter') ch.push('spring→vein×1');
  const e = { on_touch: r.verb, 起きる事: VERB[r.verb], sound: r.snd, chain: ch, water: +gainOf(r, far(o)).toFixed(3) }; if (o.k === 'fennec') Object.assign(e, { 起きる事: 'ぴょんと跳ねて鳴く。生きて動く相棒で、なつめやしを持っていれば手から食べる。ふだんは姫のそばに座り、しばらく触られないと次の水源へ先に走って砂を掘って教える。花が開くと走り回る', sound: 'yip' });
  const lf = act.get(o.i); if (lf) { if (o.t === 'scatter') err.push([o.id, '散らし物に暮らし']); e.life = { act: lf, ...LIFE[lf] }; }
  if (o.t === 'scatter') { nS++; const k = scatter.get(o.k); if (k) { k.count++; k.ids[1] = o.i; } else scatter.set(o.k, { kind: o.k, group: GREEN(o.k) ? '草' : STONE(o.k) ? '石' : '敷物・床・跡', count: 1, ids: [o.i, o.i], ...e }); } else structures.push({ i: o.i, id: o.id, type: o.t, kind: o.k, part_of: o.of ?? null, pos: o.p.map((v) => +v.toFixed(2)), ...e }); }
// 物の一覧に入らない、場面の主役たち
const fixed = [
  { id: 'hero.princess', type: 'character', on_touch: 'wave / twirl / joy', 起きる事: '触るたびに、手を振る→くるりと回る→両手を上げて喜ぶ、の順。なつめやしを持っていれば、ひとつ食べる。すわっている時は、手を振るか喜ぶ', sound: 'laugh / munch', chain: [{ 相手: '花（開いている時）', 起きる事: '足もとから花びらが舞う' }] },
  { id: 'water.moon_spring', type: 'water', on_touch: 'ripple', 起きる事: '波紋としずく。渡し舟に乗っている時は、触った水面へ舟が向かう。満水の夜に触ると、そこから砂の花の輪が広がる（山場の合図）', sound: 'water', chain: [{ 相手: '砂の花', 起きる事: '輪が届いた順に開く' }, { 相手: '町と都の灯り', 起きる事: '泉に近い順に、都まで一斉にともる' }] },
  { id: 'water.west_stream', type: 'water', on_touch: 'ripple', 起きる事: '波紋としずく', sound: 'water', chain: [{ 相手: '泉', 起きる事: '水かさが少し増える' }] },
  { id: 'water.west_sink', type: 'water', on_touch: 'ripple', 起きる事: '波紋としずく（水が届いている時）。乾いている時は砂地として歩ける', sound: 'water / walk', chain: [{ 相手: '泉', 起きる事: '水かさが少し増える' }] },
  ...[0, 1, 2, 3, 4, 5].map((i) => ({ id: `water.spring_boil_${i}`, type: 'water', on_touch: 'ripple', 起きる事: '波紋としずく。水の底の湧き口', sound: 'water', chain: [{ 相手: '泉', 起きる事: '水かさが少し増える' }] })),
];
const world = [
  { id: 'world.moon', on_touch: 'moon', 起きる事: '澄んだ鐘の音。水面に波紋が続く。満水の時は花の輪が始まる' }, { id: 'world.sand', on_touch: 'walk', 起きる事: '砂が舞い、姫がそこへ歩く。近くの草が揺れ、わずかに水がにじむ' },
  { id: 'world.flowers', on_touch: 'flower', 起きる事: '花びらが舞い、弦が1音鳴る。続けて触ると音が上っていく。まわりの花も揺れる', count: 26000 }, { id: 'world.sky', on_touch: 'sky', 起きる事: '昼は鳩が飛び立ち、夜は星の音がする。敷物に座っていれば、姫が星座を指さして見上げる' }, { id: 'world.constellations', on_touch: 'sky', 起きる事: '一周するたびに1つずつ増える（8つ）', count: 8 } ];
const parts = structures.filter((s) => s.part_of).length, sumS = [...scatter.values()].reduce((a, b) => a + b.count, 0), total = structures.length + sumS, check = { 生成側の一覧: L.length, 意味マップの合計: total, 構造物: structures.length, うち部品: parts, 散らし物の種類: scatter.size, 散らし物の個数: sumS, 主役: fixed.length, 一致: total === L.length && !err.length };
const dup = new Set(structures.map((s) => s.id)).size !== structures.length; check.番号の重なり = dup; const by = {}; for (const s of structures) by[s.type] = (by[s.type] || 0) + 1; check.種類ごと = by;
if (life) { const a = {}, b = {}; for (const k in LM) a[k] = LM[k].length; for (const s of structures) if (s.life) b[s.life.act] = (b[s.life.act] || 0) + 1; check.暮らし = { ゲームの判定: a, 意味マップ: b, 合計: Object.values(b).reduce((x, y) => x + y, 0), 一致: JSON.stringify(Object.entries(a).sort()) === JSON.stringify(Object.entries(b).sort()) }; if (!check.暮らし.一致) err.push(['暮らし', a, b]); check.一致 = check.一致 && check.暮らし.一致; }
const line = (a) => a.map((x) => JSON.stringify(x)).join(',\n'); writeFileSync(out, `{"version":3,"axes":"x=東 y=上 z=南、原点＝泉の中心、満水面 y=0（m）","verbs":${JSON.stringify(VERB)},"who":${JSON.stringify({ ...WHO, spring: "泉（水脈）" })},"chain_format":"相手→起きる事×何個まで（verbs と who の表を引く）","common_chain":${JSON.stringify([FX, '姫：近くの物ならそばまで歩き、手をのばす。遠い物なら、そちらを向く', '時刻：水かさが増えるほど、夕方から夜へ進む'])},"check":${JSON.stringify(check)},\n"fixed":[\n${line(fixed)}\n],\n"world":[\n${line(world)}\n],\n"scatter":[\n${line([...scatter.values()])}\n],\n"structures":[\n${line(structures)}\n]}\n`);
console.log(check, err.slice(0, 5)); if (!check.一致 || dup) process.exit(1);
