// 触ると何が起き、何へつながるか。ゲーム本体と意味マップ（tools/semantics.mjs）が同じこの表を読む
export const has = (k, ...w) => w.some((q) => k.includes(q));
// 水源：触ると水が勢いよく出る物（近くの8つほどで泉がいっぱいになる）
export const BIG = new Set(['jar', 'moonstone', 'well', 'trough', 'shaduf', 'shadoof', 'bath', 'moon_tower', 'yard', 'noria', 'noria_frame', 'aqueduct', 'sluice', 'sluice_s', 'gatehouse', 'castellum', 'cascade', 'divider', 'basin', 'washsteps', 'wheel', 'cistern', 'stall_jars', 'wellhouse', 'fountain', 'pond', 'garden', 'stonebridge', 'w_leak', 'spill']);
export const GAIN = { big: 0.172, bigFar: 0.07, water: 0.05, thing: 0.03, bit: 0.015, again: 0.004 };
// 動き方の言葉 → 何が起きるか（意味マップに書く文）
export const VERB = {
  open: '戸がゆっくり開き、しばらくして静かに閉まる', home: '家がわずかに身じろぎし、砂がさらりと落ちて戸が開く', light: 'ランプに火が入り、まわりの砂と壁が暖かく照る', glow: '窓に灯りがともる', sway: '幹や葉がしなって揺れ、葉ずれの音がする', bow: 'ふり向いてお辞儀をし、うれしそうに小さく跳ねる', hop: 'ぴょんと小さく跳ねる', rock: 'ことこと揺れて止まる', beast: 'ゆったり体を揺らして鳴く', gush: '水が勢いよくわき出し、しぶきが上がる', splash: '水面に波紋が広がり、しずくが跳ねる', spin: '羽根や車がゆっくり回りだす', bell: '塔がわずかに身じろぎし、鐘の音がひとつ鳴る', lanterns: '橋のつけ根から先へ、足音のような響きが渡る', stall: '日よけがふわりと揺れ、品物が軽く弾む', seep: 'わずかに身じろぎし、すき間から砂がこぼれて水がにじむ', flap: '布がふわりとふくらんで、ゆれて戻る', boat: '舟がゆらりと傾いて揺れる（泉が涸れている間は砂に座り、水が来ると起き上がって浮かぶ）', flock: '鳩がいっせいに飛び立ち、輪をかいて戻る' };
// 連鎖の相手：[だれに, 何が起きる, 何個まで, 始まるまで秒, 間隔秒, 届く半径m]
const C = (who, verb, n, dl, gap, r = 0) => ({ who, verb, n, dl, gap, r });
export const WHO = { 'kid:door': 'その家の戸', 'kid:window': 'その建物の窓', 'kid:lamp': 'その建物の灯り', parent: 'その建物', 'near:lamp': '近くのランプ', 'near:window': '近くの窓', 'near:character': '近くの人や動物', 'near:tree': '近くの木', 'near:green': '近くの草', 'near:prop': '近くの道具', 'near:stone': '近くの石', 'near:house': '近くの家', 'near:shop': '近くの店', 'near:tower': '近くの塔', 'near:any': 'いちばん近い建物や道具', birds: '鳩の群れ' };
export const GREEN = (k) => has(k, 'grass', 'reed', 'bush', 'tuft', 'crop', 'sprout', 'shrub', 'flower', 'rose', 'weed', 'frond');
export const STONE = (k) => has(k, 'stone', 'peb', 'rock', 'rubble', 'crag', 'shell', 'cairn');
// t 種類, k 名まえ, s 大きさ, mv 動く部品の動き方（あれば）
export function rule(t, k, s, mv = '') {
  const big = BIG.has(k), h = s[1];
  if (t === 'door') { if (k.startsWith('sluice')) return R('gush', 'water', 1, [C('near:any', 'seep', 1, 0.5, 0.1, 30), C('near:green', 'sway', 5, 0.8, 0.12, 14)]); return R('open', 'door', 0, [C('parent', 'home', 1, 0.1, 0), C('kid:window', 'glow', 6, 0.5, 0.18), C('kid:lamp', 'light', 2, 0.7, 0.2), C('near:character', 'bow', 1, 0.9, 0.3, 14)]); }
  if (t === 'window') return R('glow', 'bell', 0, [C('kid:window', 'glow', 8, 0.18, 0.14), C('kid:lamp', 'light', 2, 0.8, 0.2), C('near:window', 'glow', 5, 0.7, 0.2, 40)]);
  if (t === 'lamp') return R('light', 'lamp', 0, [C('near:lamp', 'light', 5, 0.35, 0.28, 60), C('near:window', 'glow', 3, 0.9, 0.2, 30)]);
  if (t === 'character') { const an = has(k, 'camel', 'donkey'), wat = has(k, 'heron', 'duck'), sm = !has(k, 'lambboy') && has(k, 'sheep', 'lamb', 'dog', 'fennec', 'goat', 'cat'), bd = /^bird|dove/.test(k); if (bd) return R('flock', 'birds', 0, [C('near:tree', 'sway', 2, 0.6, 0.3, 40), C('near:character', 'bow', 2, 0.9, 0.3, 40)]); return R(an ? 'beast' : wat || sm ? 'hop' : 'bow', an ? 'camel' : sm ? 'baa' : wat ? 'chirp' : 'hello', 0, [C('near:character', 'bow', 3, 0.45, 0.3, 26), C('near:lamp', 'light', 1, 0.9, 0.2, 40)]); }
  if (t === 'tree') return R('sway', 'leaves', 0, [C('near:tree', 'sway', 4, 0.35, 0.22, 26), C('near:green', 'sway', 8, 0.25, 0.08, 9), C('birds', 'flock', 1, 0.3, 0)]);
  if (t === 'water') return R(big || h > 1.4 ? 'gush' : 'splash', 'water', big || h > 1.4, [C('near:green', 'sway', 6, 0.5, 0.1, 14), C('near:character', 'bow', 1, 0.9, 0.2, 30)]);
  if (big) return R(mv === 'spin' || k === 'wheel' ? 'spin' : 'gush', 'water', big, [C('kid:window', 'glow', 6, 0.5, 0.16), C('kid:lamp', 'light', 3, 0.7, 0.2), C('near:green', 'sway', 6, 0.5, 0.1, 14), C('near:character', 'bow', 2, 1.0, 0.25, 22)]);
  if (t === 'tower') return R('bell', 'tower', 0, [C('kid:window', 'glow', 10, 0.2, 0.14), C('kid:door', 'open', 1, 0.6, 0), C('kid:lamp', 'light', 3, 0.8, 0.2), C('birds', 'flock', 1, 0.25, 0), C('near:tower', 'bell', 2, 1.0, 0.6, 400)]);
  if (t === 'house') return R('home', 'door', 0, [C('kid:door', 'open', 2, 0.15, 0.2), C('kid:window', 'glow', 8, 0.5, 0.16), C('kid:lamp', 'light', 2, 0.7, 0.2), C('near:house', 'home', 2, 1.1, 0.35, 60)]);
  if (t === 'shop') return R('stall', 'stall', 0, [C('kid:lamp', 'light', 3, 0.4, 0.2), C('near:prop', 'rock', 4, 0.25, 0.14, 7), C('near:character', 'bow', 2, 0.6, 0.25, 12), C('near:shop', 'stall', 1, 1.0, 0.3, 40)]);
  if (t === 'bridge') return R('lanterns', 'steps', 0, [C('kid:lamp', 'light', 8, 0.15, 0.2), C('near:lamp', 'light', 5, 0.3, 0.25, 80), C('near:character', 'bow', 2, 0.9, 0.3, 40)]);
  if (t === 'building') return R(has(k, 'tent', 'arbor', 'pavilion') ? 'flap' : 'seep', has(k, 'tent') ? 'cloth' : 'sand', 0, [C('kid:door', 'open', 2, 0.2, 0.2), C('kid:window', 'glow', 8, 0.4, 0.16), C('kid:lamp', 'light', 5, 0.6, 0.2), C('near:stone', 'hop', 4, 0.3, 0.12, 16), C('near:lamp', 'light', 2, 0.8, 0.3, 60)]);
  if (t === 'prop') { if (k.includes('dovecote')) return R('flock', 'birds', 0, [C('near:tree', 'sway', 2, 0.6, 0.3, 40)]); if (k.includes('boat') || k === 'ship') return R('boat', 'wood', 0, [C('kid:lamp', 'light', 2, 0.4, 0.2), C('near:prop', 'rock', 3, 0.4, 0.2, 12), C('near:green', 'sway', 6, 0.5, 0.1, 12)]); const cl = has(k, 'laundry', 'flag', 'shade', 'awn', 'bunting', 'streamer', 'sail'), pl = has(k, 'plant'), sp = mv === 'spin' || has(k, 'rotor'); return R(sp ? 'spin' : cl ? 'flap' : pl ? 'sway' : 'rock', sp ? 'wood' : cl ? 'cloth' : pl ? 'leaves' : has(k, 'jar', 'pot') ? 'pot' : 'wood', 0, [C('kid:lamp', 'light', 1, 0.4, 0.2), C('near:prop', 'rock', 4, 0.2, 0.13, 7), C('near:character', 'bow', 1, 0.7, 0.2, 14)]); }
  // 散らし物
  const g = GREEN(k), st = STONE(k); return R(k.startsWith('dove') || k.startsWith('bird') ? 'flock' : g ? 'sway' : big ? 'gush' : st ? 'hop' : 'seep', g ? 'grass' : st ? 'stone' : 'sand', big, g ? [C('near:green', 'sway', 14, 0.06, 0.05, 7), C('near:tree', 'sway', 1, 0.6, 0.2, 12)] : [C('near:stone', 'hop', 6, 0.08, 0.07, 6), C('near:any', 'seep', 1, 0.4, 0.1, 30)], !big);
}
const R = (verb, snd, big, chain, bit = false) => ({ verb, snd, big: !!big, chain, bit });
export const gainOf = (r, far) => (r.big ? (far ? GAIN.bigFar : GAIN.big) : r.snd === 'water' ? GAIN.water : r.bit ? GAIN.bit : GAIN.thing);
