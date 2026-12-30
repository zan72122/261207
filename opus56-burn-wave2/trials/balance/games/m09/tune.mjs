// m09 の調整でだけ使う約束（core/tune.mjs が、あれば読む）。
export default {
  skip: ['jarCap'],                                                       // ビンの大きさは、玉や山場の進みに関わらない（読むのはビンの中だけ）。接続部の約束「粒300」とも食い違う
  int: ['handBlow', 'autoCap', 'lv4', 'lv5', 'jarCap'],                    // 個数なので整数
  valid: v => v.lv4 < v.lv5 && v.lv4 > 7 || '育つ段階の順番が崩れる（3段階目は7、4段階目 < 5段階目のはず）',
  // その遊び手には効かない数値（コードの読み。実測の裏づけは findings/10_tune/REPORT.md）：放置は一度も触らないので、触った後にだけ使う数値は効かない。連打は1秒以上手を止めない
  inert: (who, id, v) => who === 'idle' ? ['birdIdle', 'birdEvery', 'handBlow'].includes(id) : who === 'one' ? id === 'birdEvery' || id === 'birdIdle' && v >= 1 : false,
};
