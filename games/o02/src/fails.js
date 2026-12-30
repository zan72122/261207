// 失敗の設計値。ゲーム本体・検査（tools/fails.mjs）・METHOD2.md が、同じこの表を読む。
// がっかり度 = 惜しさ + とつぜんさ + なくなった感じ（それぞれ 0〜3）
// 時刻は「失敗が起きた瞬間」からの秒。f=はじめて、a=2回目から（null は省く拍）
export const FAIL = {
  slip: { name: 'すべって割れる', group: '割れる', oshi: 2, totsu: 2, gone: 3, safe: 0.4, laugh: 3.6, len: 6, again: 6, guide: 1.5, hush: 1.75, sound: '沈黙 → ぱりん → ぺちゃ → まばたき2回 → ぷるん＋全員の笑い', next: 'めんどりが次を産む。割れた所に、はね返す子が残る' },
  crumble: { name: 'ぶつけて、ぽろぽろ', group: '割れる', oshi: 2, totsu: 1, gone: 2, safe: 0.4, laugh: 3.6, len: 6, again: 6, guide: 1.5, hush: 2.2, sound: '沈黙 → 小さなひび → まばたき2回 → ひゅう → ぷるん＋全員の笑い', next: 'スプーンに残った子が、自分で草へとびおりる' },
  sheep: { name: 'ひつじに あずけた', group: '行き先ちがい', oshi: 2, totsu: 1, gone: 1, safe: 0.5, laugh: 6, len: 7.6, again: 3.6, guide: 7, hush: 1.5, sound: 'もふっ → 沈黙 → こんこん → かえる音 → 沈黙 → 高い「めぇ」→ 低い「めぇ」→ 笑い', next: 'ひつじが寝床のほうを向き、次のたまごが はねて光る',
    beat: { land: [0.42, 0.42], notice: [1.0, null], huh: [1.5, null], sit: [2.0, 0.55], k1: [2.7, 0.9], k2: [3.1, 1.15], k3: [3.4, null], out: [3.8, 1.5], ma: [4.5, null], punch: [5.1, 2.1], laugh: [5.9, 2.5], end: [7.2, 3.4] } },
  stone: { name: 'あつい石に おいた', group: '行き先ちがい', oshi: 2, totsu: 2, gone: 1, safe: 0.4, laugh: 3.2, len: 4.4, again: 2.4, guide: 3.9, hush: 1.6, sound: 'じゅっ → 沈黙 → ぽんっ（足）→「あちちち」→ おいかけっこの音楽', next: 'たまごが走って逃げる。つかまえること自体が次の遊び。つかまえなくても、9秒で自分から寝床へ帰る',
    beat: { land: [0.36, 0.36], notice: [0.9, null], ma: [1.6, null], legs: [2.0, 0.6], dance: [2.4, 0.9], laugh: [2.9, 1.3], run: [3.9, 1.9] } },
  pond: { name: '池に うかべた', group: '行き先ちがい', oshi: 2, totsu: 1, gone: 2, safe: 0.5, laugh: 5.3, len: 7.4, again: 3.6, guide: 6.8, hush: 1.6, sound: 'ちゃぷ → 沈黙 → 水のゆりかご → かえる音 → 沈黙 →「ぽっぽー」→ 笑い', next: '船が巣の側の岸を回り、次のたまごが はねて光る',
    beat: { land: [0.44, 0.44], notice: [1.0, null], rock: [1.4, 0.6], k1: [2.3, 0.95], k2: [2.8, null], out: [3.3, 1.4], ma: [4.0, null], punch: [4.6, 2.1], laugh: [5.2, 2.5], end: [7.0, 3.4] } },
  hen: { name: 'うんだ人に かえした', group: '行き先ちがい', oshi: 3, totsu: 0, gone: 1, safe: 0.5, laugh: 5.2, len: 6.4, again: 3.6, guide: 5.6, hush: 1.4, sound: 'ぽてっ → 沈黙 → ふんばる太鼓 → ぽん・ぽん・ぽん → びっくり → 笑い', next: '増えたたまごが、巣へ向かう道に1列に並んで はねる',
    beat: { land: [0.42, 0.42], ma: [0.9, null], notice: [1.3, 0.6], sit: [1.9, 1.0], stop: [3.2, null], pop: [3.5, 1.9], count: [4.5, null], laugh: [5.1, 2.7], end: [6.0, 3.3] } },
  joke: { name: 'にせものを 運んだ', group: '運ぶものちがい', oshi: 3, totsu: 3, gone: 2, safe: 2.0, laugh: 3.4, len: 5.6, again: 4.2, guide: 5, hush: 1.8, sound: '成功の音 → 急に止まる → くすくす →「ばあ！」→ 全員の悲鳴 → 笑い', next: '巣のすきとおった たまごがもう一度光り、本物が寝床で はねる。いたずらっ子は巣のそばに残り、次のたまごをはね返す',
    beat: { land: [0.36, 0.36], stop: [0.9, 0.7], giggle: [1.15, 0.9], ma: [1.75, 1.3], boo: [2.4, 1.8], end: [5.2, 4.0] } },
};
export const sad = (k) => FAIL[k].oshi + FAIL[k].totsu + FAIL[k].gone;
