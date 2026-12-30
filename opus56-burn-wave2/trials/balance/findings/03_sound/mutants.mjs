// m09 をわざと壊した版（音だけ）。読み込みのときに文字を差し替える。原本は変えない。
// expect … 見つけてほしい破綻の名前（この言葉を含む発見があれば「検出」）
const swap = (...pairs) => (text, file) => { if (file !== 'index.html') return text; for (const [a, b] of pairs) { const n = text.split(a).length - 1; if (n !== 1) throw new Error(`差し替える場所が ${n} 個ある: ${a.slice(0, 60)}`); text = text.replace(a, () => b); } return text; };
const HIDE = 'document.hidden ? AU.ctx.suspend() : AU.ctx.resume()', LATE = 'if (AU.beat < now - 1) AU.beat = now + .05;';
export default [
  { id: 'nostop', name: '音源の stop を忘れる', expect: '止め忘れ', mutate: swap([' s.start(t); s.stop(t + at + (o.hold || 0) + dur * 1.6);', ' s.start(t);']) },
  { id: 'freq0', name: '音の高さのはじめを 0 にする', expect: '0 からの指数変化', mutate: swap(['s.frequency.setValueAtTime(f, t);', 's.frequency.setValueAtTime(0, t);']) },
  { id: 'ramp0', name: '音の高さの行き先を 0 にする', expect: '例外', mutate: swap(['s.frequency.exponentialRampToValueAtTime(o.to,', 's.frequency.exponentialRampToValueAtTime(0,']) },
  { id: 'noresume', name: '音の装置を起こす命令（resume）を忘れる', expect: '準備が始まらない', mutate: swap(["if (AU.ctx.state !== 'running') AU.ctx.resume().catch(() => { }); return;", 'return;'], ['if (c.resume) c.resume().catch(() => { });', '']) },
  { id: 'loud20', name: 'ひとつずつの音を 20 倍にする', expect: '割れる|大きすぎる', mutate: swap(['o = o || {}; g *= AU.m == null ? 1 : AU.m;', 'o = o || {}; g *= 20 * (AU.m == null ? 1 : AU.m);']) },
  { id: 'initfail', name: '音の準備の途中で例外', expect: '例外', mutate: swap(['  AU.on = true; AU.beat', '  AU.missing.gain.value = 1; AU.on = true; AU.beat']) },
  { id: 'nosuspend', name: '別アプリへ行くとき、音を止め忘れる', expect: '画面を閉じても鳴り続ける', mutate: swap([HIDE, 'document.hidden || AU.ctx.resume()']) },
  { id: 'noback', name: '別アプリからもどるとき、音を起こし忘れる', expect: '触るまで音が止まったまま', mutate: swap([HIDE, 'document.hidden && AU.ctx.suspend()']) },
  { id: 'catchup', name: '閉じていた間の曲を、もどってから全部鳴らす', expect: 'まとめて鳴る|過ぎた時刻', mutate: swap([HIDE, 'document.hidden || AU.ctx.resume()'], [LATE, '']) },
  { id: 'devices', name: '触るたびに音の装置を作る', expect: '作りすぎ', mutate: swap(["if (AU.ctx) { if (AU.ctx.state !== 'running') AU.ctx.resume().catch(() => { }); return; }", '']) },
  { id: 'mute', name: '玉を触ったときの返事の音を忘れる', expect: '返事が無い', mutate: swap(["case 'touch': marimba(note(e.i || 6), t, .035, e.x); break;", "case 'touch': break;"]) },
  { id: 'snap', name: '余韻の途中で音源を止める', expect: '途中で切れる', mutate: swap(['s.stop(t + at + (o.hold || 0) + dur * 1.6)', 's.stop(t + at + (o.hold || 0) + dur * .08)']) },
  { id: 'noduck', name: '重なるほど小さくする処理を、逆にする', expect: '連打で極端に大きく|割れる|大きすぎる', mutate: swap(['AU.m = 1.15 / (1 + AU.ld * .085)', 'AU.m = 1.15 * (1 + AU.ld * .5)']) },
];
