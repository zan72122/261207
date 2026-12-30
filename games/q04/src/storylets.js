// 出来事（Storylet）の束。ここには「何が前提で、何が残るか」だけを書く。
// 描画・音・操作のことは一切書かない（tools/sim.mjs がこのまま読んで全状態を調べる）。
//
// kind : patient = 患者が来る / event = 空や風の出来事 / finale = しめくくり
// win  : 顔を出し始めてよい段階 [はじめ, おわり]（1=あさ 2=ゆうがた 3=よる）
//        ※「顔を出したあと」は段階が進んでも消えない。待っている子を置き去りにしない規則。
// all  : すべて必要な札   any : どれか一つあればよい札
// soon : 直前の出来事にすぐ続いてほしい子（抽選の重みだけ。前提ではない）
// min/max : 治した人数がこの範囲のときだけ現れる（空の出来事）。max は「呼ばれる子が、まだ間に合うか」で決める
// net  : 前提なしの受け皿（ほかに候補がないとき必ず残る）
// eff  : 終わると状態に加わる札
// pick : 子どもが選ぶ分かれ道。選んだ方だけが状態に加わる
// 札の種類  friend:なかま  gift:おくりもの  bed:薬草の畑  flag:空もよう
export const STORYLETS = [
  // ---- あさ：前提なしで来る6組 ----
  { id: 'usagi_mimi',   kind: 'patient', cast: 'usagi',  win: [1, 2], ja: 'みみが しょんぼり うさぎ',
    care: ['listen', 'herb'], eff: ['friend:usagi', 'gift:clover'] },
  { id: 'risu_hoppe',   kind: 'patient', cast: 'risu',   win: [1, 2], ja: 'ほっぺが ぱんぱん りす',
    care: ['listen', 'cheeks'], eff: ['friend:risu', 'gift:donguri'], pick: ['bed:kami', 'bed:bell'] },
  { id: 'kuma_onaka',   kind: 'patient', cast: 'kuma',   win: [1, 2], ja: 'おなか ぐうぐう くま',
    care: ['listen', 'grind', 'rub'], eff: ['friend:kuma', 'gift:honey'] },
  { id: 'shika_ashi',   kind: 'patient', cast: 'shika',  win: [1, 2], ja: 'あしが とぼとぼ こじか',
    care: ['listen', 'wrap'], eff: ['friend:shika', 'gift:suzu'] },
  { id: 'hitsuji_moko', kind: 'patient', cast: 'hitsuji', win: [1, 2], ja: 'もこもこ からまり ひつじ',
    care: ['comb', 'listen'], eff: ['friend:hitsuji', 'gift:keito'] },
  { id: 'ahiru_kushami', kind: 'patient', cast: 'ahiru', win: [1, 2], ja: 'くしゃみが とまらない あひる',
    care: ['listen', 'sneeze', 'herb'], eff: ['friend:ahiru', 'gift:kai'] },
  // ---- 前の出来事が呼ぶ子 ----
  { id: 'hari_happa',   kind: 'patient', cast: 'hari',   win: [1, 3], ja: 'はっぱだらけ はりねずみ',
    all: ['flag:windy'], care: ['pluck', 'listen'], eff: ['friend:hari', 'gift:momiji'] },
  { id: 'kaeru_shakkuri', kind: 'patient', cast: 'kaeru', win: [2, 3], ja: 'しゃっくり かえる',
    all: ['flag:rained'], care: ['listen', 'bubbles', 'herb'], eff: ['friend:kaeru', 'gift:shizuku'] },
  { id: 'kitsune_koe',  kind: 'patient', cast: 'kitsune', win: [2, 3], ja: 'こえが でない きつね',
    all: ['gift:honey'], care: ['listen', 'honey'], eff: ['friend:kitsune', 'gift:fue'] },
  { id: 'fukurou_nemu', kind: 'patient', cast: 'fukurou', win: [2, 3], ja: 'ねむれない ふくろう',
    all: ['bed:bell'], care: ['listen', 'grind', 'blanket'], eff: ['friend:fukurou', 'gift:hane'] },
  { id: 'usako_samui',  kind: 'patient', cast: 'usako',  win: [2, 3], ja: 'さむがり ちびうさぎ',
    all: ['friend:usagi'], any: ['bed:kami', 'gift:keito'], care: ['listen', 'blanket', 'rub'], eff: ['friend:usako', 'gift:tebukuro'] },
  { id: 'risuko_shippo', kind: 'patient', cast: 'risuko', win: [2, 3], ja: 'しっぽ くるくる ちびりす',
    all: ['friend:risu', 'gift:momiji'], care: ['pluck', 'wrap'], eff: ['friend:risuko', 'gift:ribbon'] },
  // ---- 前提なし（受け皿） ----
  { id: 'tanuki_taiko', kind: 'patient', cast: 'tanuki', win: [2, 3], ja: 'たべすぎ たぬき', net: true,
    care: ['listen', 'taiko', 'rub'], eff: ['friend:tanuki', 'gift:taiko'] },
  { id: 'hotaru_hikari', kind: 'patient', cast: 'hotaru', win: [3, 3], ja: 'ひかりの よわい ほたる', net: true,
    care: ['glow'], eff: ['friend:hotaru', 'gift:lantern'] },
  // ---- よる：積み重ねが呼ぶ子 ----
  { id: 'hoshinoko',    kind: 'patient', cast: 'hoshi',  win: [3, 3], ja: 'おちてきた ほしのこ',
    all: ['flag:starfall'], soon: true, care: ['listen', 'wrap', 'rub'], eff: ['friend:hoshi', 'gift:hoshi'] },
  { id: 'koguma_yoru',  kind: 'patient', cast: 'koguma', win: [3, 3], ja: 'よるが こわい こぐま',
    all: ['friend:kuma'], any: ['gift:suzu', 'gift:fue', 'gift:taiko'],
    care: ['listen', 'lullaby', 'blanket'], eff: ['friend:koguma', 'gift:yume'] },

  // ---- 空と風（さわらなくても先へ進める） ----
  { id: 'kaze', kind: 'event', win: [1, 2], ja: 'かぜの いたずら', min: 1, eff: ['flag:windy'] },
  { id: 'ame',  kind: 'event', win: [1, 2], ja: 'にわかあめ',     min: 2, eff: ['flag:rained'] },
  { id: 'niji', kind: 'event', win: [1, 2], ja: 'にじ',           min: 2, all: ['flag:rained'], eff: ['flag:rainbow'] },
  { id: 'nagareboshi', kind: 'event', win: [2, 3], ja: 'ながれぼし', min: 5, max: 6, soon: true, eff: ['flag:starfall'] },

  // ---- しめくくり ----
  { id: 'fin_ki',    kind: 'finale', cast: 'ki',    ja: 'おおきな きの おじいさん', net: true, eff: [] },
  { id: 'fin_nushi', kind: 'finale', cast: 'nushi', ja: 'もりの ぬしの つの', all: ['friend:shika', 'gift:suzu'], eff: [] },
  { id: 'fin_tsuki', kind: 'finale', cast: 'tsuki', ja: 'おつきさまの くしゃみ', all: ['gift:hoshi'], eff: [] },
];
export const BY_ID = Object.fromEntries(STORYLETS.map(s => [s.id, s]));

// 3人なおすごとに、あさ → ゆうがた → よる → しめくくり
export const STAGE_AT = [0, 3, 6, 9];
export const TOTAL = 9;
export const HAND = 2;
