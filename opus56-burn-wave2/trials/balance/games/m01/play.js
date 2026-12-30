// m01 の「見えている物」と「目的」。遊び手（core/hands.js）が使う。
(() => {
  const A = () => window.__ADAPTER;
  window.__PLAY = {
    one: 'ball', // 単調な遊び手が連打する物
    // 目につく物と、手の出やすさ
    options: rnd => {
      const v = A().seen(), R = () => [.12 + .76 * rnd(), .4 + .5 * rnd()], o = [{ id: '動物', pull: 1.6, tap: 'animal', sec: .12 }, { id: '木', pull: .7, tap: 'tree', sec: .12 }, { id: '茂み', pull: .5, tap: 'bush', sec: .12 }, { id: 'ランタン', pull: .5, tap: 'lamp', sec: .12 }, { id: '雪をタップ', pull: 1, tap: 'snow', sec: .12 }, { id: '雪をなぞる', pull: 1.3, drag: [R(), R()], sec: .8 }];
      if (v.stage === 'roll' && v.ball) o.push({ id: '雪玉をころがす', pull: 3, drag: [v.ball, R(), R()], sec: 2 }, { id: '雪玉をタップ', pull: 1.2, tap: 'ball', sec: .12 });
      if (v.stage === 'roll' && v.ready && v.home) o.push({ id: '雪玉を輪へ', pull: 1.2, drag: [v.ball, v.home], sec: 1.2 }); // 準備ができると、輪と影が光って誘う
      if (v.stage === 'deco') o.push({ id: '飾りをタップ', pull: 3.5, tap: 'item', sec: .12 }, { id: '飾りを運ぶ', pull: 1.5, drag: ['item', 'man'], sec: 1 });
      if (v.phase) o.push({ id: '雪だるま', pull: 1.6, tap: 'man', sec: .12 }); if (v.phase === 2) o.push({ id: '着せ替え', pull: 1, tap: 'worn', sec: .12 });
      if (v.seed && v.ball) o.push({ id: '新しい雪玉', pull: 2.4, drag: [v.ball, R()], sec: 1 });
      return o;
    },
    // 目的に向かう手：雪玉を育てて輪へ運び、飾りを付け、踊りが終わったら新しい雪玉を引く
    plan: rnd => {
      const v = A().seen(), y = .5 + .35 * rnd();
      if (v.stage === 'roll' && v.ball) { if (v.ready && v.home && rnd() < .15 + .85 * v.big * v.big) return { id: '輪へ運ぶ', drag: [v.ball, v.home], sec: 1.4 }; const l = v.ball.x > innerWidth / 2; return { id: '育てる', drag: [v.ball, [l ? .2 : .8, y], [l ? .8 : .2, Math.min(.9, y + .12)]], sec: 2.4 }; }
      if (v.stage === 'deco') return { id: '飾りを付ける', tap: 'item', sec: .1 };
      if (v.seed && v.ball) return { id: '作り直す', drag: [v.ball, [.3 + .4 * rnd(), .75]], sec: 1 };
      return null; // 目をさます・集まるあいだは、見ているか、目につく物を触る
    },
  };
})();
