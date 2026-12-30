// 失敗の設計値。ゲーム本体・検査（tools/fails.mjs）・METHOD2.md が、同じこの表を読む。
// がっかり度 = 惜しさ oshi + とつぜんさ totsu + なくなった感じ gone（それぞれ 0〜3）
// 秒はすべて「失敗が起きた瞬間」から数える。[はじめて, 2回目から]。null は省く拍
// punch=オチ（がっかりが終わる瞬間） laugh=みんなが笑う guide=次への誘い cam=カメラが全景に戻る hush=音楽を消す長さ
export const FAIL = {
  slip: { name: 'すべって割れる', group: '割れる', oshi: 2, totsu: 2, gone: 3, hush: 1.75, punch: [2.2, 2.2], laugh: [2.2, 2.2], guide: [3.5, 3.5], cam: [4.3, 4.3], sound: '沈黙 → ぱりん → ぺちゃ → まばたき2回 → ぷるん → 全員の笑い', next: 'たまごがはねて光り、巣の空きが脈うつ。割れた所に、はね返す子が残る' },
  crumble: { name: 'ぶつけて、ぽろぽろ', group: '割れる', oshi: 2, totsu: 1, gone: 2, hush: 2.2, punch: [2.5, 2.5], laugh: [2.5, 2.5], guide: [3.8, 3.8], cam: [4.5, 4.5], sound: '沈黙 → 小さなひび → まばたき2回 → ひゅう → ぷるん → 全員の笑い', next: 'スプーンに残った子が自分で草へとびおりる。そのあと、たまごがはねて光る' },
  sheep: { name: 'ひつじに あずけた', group: '行き先ちがい', oshi: 2, totsu: 1, gone: 1, hush: 1.5, punch: [5.1, 2.1], laugh: [6.0, 2.6], guide: [7.3, 3.5], cam: [6.9, 3.3], sound: 'もふっ → 沈黙 → こんこん → かえる音 → 沈黙 → 高い「めぇ」→ 低い「めぇ」→ 笑い', next: '次のたまごがはねて光り、巣の空きが脈うつ',
    beat: { land: [0.42, 0.42], notice: [1.0, null], huh: [1.5, null], sit: [2.0, 0.55], k1: [2.7, 0.9], k2: [3.1, 1.15], k3: [3.4, null], out: [3.8, 1.5], ma: [4.5, null], punch: [5.1, 2.1], laugh: [5.9, 2.5], end: [7.2, 3.4] } },
  stone: { name: 'あつい石に おいた', group: '行き先ちがい', oshi: 2, totsu: 2, gone: 1, hush: 1.6, punch: [2.0, 0.6], laugh: [3.1, 1.4], guide: [4.1, 2.0], cam: [4.4, 2.4], sound: 'じゅっ → 沈黙 → ぽんっ（足）→「あちちち」→ 笑い → おいかけっこの音楽', next: 'たまごが走って逃げる。つかまえること自体が次の遊び。つかまえなくても、10秒で自分から寝床へ帰る',
    beat: { land: [0.36, 0.36], notice: [0.9, null], ma: [1.6, null], punch: [2.0, 0.6], dance: [2.4, 0.9], laugh: [2.9, 1.3], run: [3.9, 1.9] } },
  pond: { name: '池に うかべた', group: '行き先ちがい', oshi: 2, totsu: 1, gone: 2, hush: 1.6, punch: [4.6, 2.1], laugh: [5.3, 2.6], guide: [6.9, 3.5], cam: [6.4, 3.3], sound: 'ちゃぷ → 沈黙 → 水のゆりかご → かえる音 → 沈黙 →「ぽっぽー」→ 笑い', next: '次のたまごがはねて光り、巣の空きが脈うつ。船は池に残る',
    beat: { land: [0.44, 0.44], notice: [1.0, null], rock: [1.4, 0.6], k1: [2.3, 0.95], k2: [2.8, null], out: [3.3, 1.4], ma: [4.0, null], punch: [4.6, 2.1], laugh: [5.2, 2.5], end: [6.8, 3.4] } },
  hen: { name: 'うんだ人に かえした', group: '行き先ちがい', oshi: 3, totsu: 0, gone: 1, hush: 1.4, punch: [3.5, 1.9], laugh: [5.1, 2.7], guide: [6.0, 3.3], cam: [5.5, 3.1], sound: 'ぽてっ → 沈黙 → ふんばる太鼓 → ぽん・ぽん・ぽん → びっくり → 笑い', next: '増えたたまごが、巣へ向かう道に並んで1つずつはねる',
    beat: { land: [0.42, 0.42], ma: [0.9, null], notice: [1.3, 0.6], sit: [1.9, 1.0], stop: [3.2, null], punch: [3.5, 1.9], count: [4.5, null], laugh: [5.1, 2.7], end: [6.0, 3.3] } },
  joke: { name: 'にせものを 運んだ', group: '運ぶものちがい', oshi: 3, totsu: 3, gone: 2, hush: 1.8, punch: [2.4, 1.8], laugh: [4.3, 3.7], guide: [5.4, 4.3], cam: [5.0, 4.0], sound: '成功の音 → 急に止まる → くすくす →「ばあ！」→ 全員の悲鳴 → 笑い', next: '巣の空きが脈うち、本物が寝床ではねる。いたずらっ子は巣のそばに残り、次のたまごをはね返す',
    beat: { land: [0.36, 0.36], stop: [0.9, 0.7], giggle: [1.15, 0.9], ma: [1.75, 1.3], punch: [2.4, 1.8], end: [5.3, 4.2] } },
};
export const sad = (k) => FAIL[k].oshi + FAIL[k].totsu + FAIL[k].gone;
