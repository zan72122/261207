// iPad Safari で動くかを、机の上で調べる → results/compat.json
//   node measure/compat.mjs                 コードを走査し、使っている機能と、それが使える最初の iOS の版の表を作る（ブラウザ不要）
//   node measure/compat.mjs --canvas        canvas の画素数を、2つの iPad の大きさで実際に開いて数える（--canvas=11 / --canvas=12.9 で片方だけ）
//   node measure/compat.mjs --old=13.4      古い iOS に無い機能を Chromium から抜いて開く（--fix を足すと、下の FIX の置きかえを当ててから開く）
//   node measure/compat.mjs --bcd=<data.json>  表の版を、MDN の互換データ（npm @mdn/browser-compat-data の data.json）と照合する
//   node measure/compat.mjs --names          表に無い組み込みの名前を使っていないか、Chromium の持つ名前の全部と突き合わせる
// この機械には WebKit も実機も無い。--old は「無い機能を抜いた Chromium」であって、Safari そのものではない。
import { readFileSync, readdirSync, existsSync } from 'fs'; import { ROOT, save } from './lib.mjs';
const arg = k => { const a = process.argv.find(a => a === '--' + k || a.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) || true : null; }, OUT = ROOT + 'results/compat.json';
const BASE = 13.4, num = v => typeof v === 'number' ? v : parseFloat(v), DAY = { 13.4: '2020-03', 14: '2020-09', 14.5: '2021-04', 15.4: '2022-03', 16: '2022-09', 16.4: '2023-03', 18.2: '2024-12', 18.4: '2025-03' };

// ---- 必要な版の表 ----
// 出どころ：BCD＝MDN の互換データ 8.1.14（2026-12-17）の safari_ios。WebKit＝公開ソースの safari-609（iOS 13.4）〜7620 の枝で確認。記憶＝データに無く、覚えによる
// ふつうの名前は「まとまり|データの場所」: '名前:版 …'
const NAMES = {
  'Math|javascript.builtins.Math': 'PI:1 abs:1 acos:1 atan2:1 ceil:1 cos:1 exp:1 floor:1 hypot:8 imul:7 log:1 max:1 min:1 pow:1 random:1 round:1 sign:9 sin:1 sqrt:1 tanh:8',
  'Array|javascript.builtins.Array': 'concat:1 every:1 fill:8 filter:1 find:8 findIndex:8 flatMap:12 forEach:1 from:9 includes:9 indexOf:1 isArray:5 join:1 map:1 push:1 reduce:3.2 reverse:1 shift:1 slice:1 some:1 sort:1 splice:1',
  'Object|javascript.builtins.Object': 'assign:9 keys:5 values:10.3 fromEntries:12.2 hasOwn:15.4 groupBy:17.4', 'Map/Set|javascript.builtins.Map': 'clear:8 delete:8 get:8 has:8 set:8 size:8', 'Set|javascript.builtins.Set': 'add:8',
  'String|javascript.builtins.String': 'padStart:10 split:1 replaceAll:13.4 at:15.4', 'Number|javascript.builtins.Number': 'toFixed:1 toString:1', 'Promise|javascript.builtins.Promise': 'then:8 catch:8 any:14 withResolvers:17.4',
  'CanvasGradient|api.CanvasGradient': 'addColorStop:1',
  'Canvas 2D|api.CanvasRenderingContext2D': 'arc:1 beginPath:1 bezierCurveTo:1 clip:1 closePath:1 createLinearGradient:1 createRadialGradient:1 drawImage:1 ellipse:9 fillRect:1 fillStyle:1 getTransform:11.3 globalAlpha:1 globalCompositeOperation:1 imageSmoothingQuality:9.3 lineCap:1 lineJoin:1 lineTo:1 lineWidth:1 moveTo:1 quadraticCurveTo:1 rect:1 restore:1 rotate:1 roundRect:16 save:1 scale:1 setTransform:3.2 stroke:1 strokeStyle:1 transform:2 translate:1 createConicGradient:16.1 letterSpacing:18.4',
  'canvas|api.HTMLCanvasElement': 'getContext:1 width:1 height:1',
  'Web Audio|api.AudioContext': 'outputLatency:18.4 resume:9 suspend:9 getOutputTimestamp:14.5', 'Web Audio |api.BaseAudioContext': 'createBuffer:6 createBufferSource:6 createConvolver:6 createGain:7 createStereoPanner:14.5 createWaveShaper:6 currentTime:6 destination:6 sampleRate:6 state:9 createDynamicsCompressor:6 createPanner:6 audioWorklet:14.5 createConstantSource:14.5',
  'AudioBuffer|api.AudioBuffer': 'copyToChannel:14.5 copyFromChannel:14.5 duration:6 getChannelData:6', 'AudioBufferSourceNode|api.AudioBufferSourceNode': 'buffer:6 loop:6 loopEnd:7 loopStart:7 playbackRate:6 detune:14.5', 'AudioScheduledSourceNode|api.AudioScheduledSourceNode': 'start:7 stop:7', 'AudioNode|api.AudioNode': 'connect:6 disconnect:6',
  'AudioParam|api.AudioParam': 'cancelScheduledValues:6 setTargetAtTime:6 setValueAtTime:6 value:6 cancelAndHoldAtTime:14.5', 'GainNode|api.GainNode': 'gain:7', 'WaveShaperNode|api.WaveShaperNode': 'curve:6', 'ConvolverNode|api.ConvolverNode': 'normalize:6', 'OfflineAudioContext|api.OfflineAudioContext': 'startRendering:7',
  'Event|api.Event': 'preventDefault:1', 'EventTarget|api.EventTarget': 'addEventListener:1', 'Element|api.Element': 'setPointerCapture:13', 'MouseEvent|api.MouseEvent': 'clientX:1 clientY:1', 'PointerEvent|api.PointerEvent': 'pointerId:13 getCoalescedEvents:18.2',
  'Document|api.Document': 'createElement:1 getElementById:1 hidden:7', 'Performance|api.Performance': 'now:9', 'Location|api.Location': 'search:1',
};
// 名前だけでは決まらない物：[見出し, 版, 出どころ, さがす形, 見る所（code＝文字列とコメントを除く／raw＝コメントだけ除く／css／html）]
const PAT = [
  ['文法：??', 13.4, 'javascript.operators.nullish_coalescing', /\?\?(?!=)/g], ['文法：?.', 13.4, 'javascript.operators.optional_chaining', /\?\.(?!\d)/g],
  ['文法：||=', 14, 'javascript.operators.logical_or_assignment', /\|\|=/g], ['文法：&&=', 14, 'javascript.operators.logical_and_assignment', /&&=/g], ['文法：??=', 14, 'javascript.operators.nullish_coalescing_assignment', /\?\?=/g],
  ['文法：**', 10.3, 'javascript.operators.exponentiation', /\*\*/g], ['文法：引数なしの catch', 11.3, 'javascript.statements.try_catch.optional_catch_binding', /\bcatch\s*\{/g], ['文法：{ ...o }', 11.3, 'javascript.operators.spread.spread_in_object_literals', /[{,]\s*\.\.\.\w+[^\]()]*?\}/g],
  ['文法：async / await', 10.3, 'javascript.statements.async_function', /\basync\b/g], ['文法：function*', 10, 'javascript.statements.generator_function', /function\s*\*|\byield\b/g], ['文法：class', 10.3, 'javascript.statements.class', /\bclass\s+\w+/g], ['文法：#private', 14.5, 'javascript.classes.private_class_fields', /[.{;\s]#\w+/g], ['文法：static { }', 16.4, 'javascript.classes.static.initialization_blocks', /\bstatic\s*\{/g], ['文法：数の区切り 1_000', 13, 'javascript.grammar.numeric_separators', /\b\d+_\d/g], ['正規表現の後読み', 16.4, 'javascript.regular_expressions.lookbehind_assertion', /\(\?<[=!]/g, 'raw'],
  ['globalThis', 12.2, 'javascript.builtins.globalThis', /\bglobalThis\b/g], ['structuredClone', 15.4, 'api.structuredClone', /\bstructuredClone\b/g], ['配列の at()', 15.4, 'javascript.builtins.Array.at', /\.at\(/g], ['toSorted / toSpliced', 16, 'javascript.builtins.Array.toSorted', /\.to(Sorted|Spliced|Reversed)\(/g], ['findLast', 15.4, 'javascript.builtins.Array.findLast', /\.findLast(Index)?\(/g],
  ['AudioContext（接頭辞なし。13.4 は webkit 付き）', 14.5, 'api.AudioContext', /globalThis\.AudioContext|new AudioContext/g], ['latencyHint', 14.5, 'api.AudioContext.AudioContext.options_latencyHint_parameter', /latencyHint/g], ['OfflineAudioContext（接頭辞なし。測定だけが使う）', 14.5, 'api.OfflineAudioContext', /new OfflineAudioContext/g], ['OfflineAudioContext.startRendering の Promise（測定だけ）', 14.5, 'api.OfflineAudioContext.startRendering.returns_promise', /await c\.startRendering/g],
  ['同じ音に stop() を2回以上', 14.5, 'WebKit safari-609/610 の AudioScheduledSourceNode::stopLater は2回目に InvalidStateError。611 で直った', /\.s\.stop\(/g],
  ['connect() が相手の節を返す', 13.4, 'WebKit safari-609 の AudioNode.idl で確認', /\.connect\([^()]*\)\.connect\(/g],
  ['URLSearchParams', 10.3, 'api.URLSearchParams', /\bURLSearchParams\b/g], ['requestAnimationFrame', 7, 'api.Window.requestAnimationFrame', /\brequestAnimationFrame\b/g], ['devicePixelRatio', 2, 'api.Window.devicePixelRatio', /\bdevicePixelRatio\b/g], ['getContext の alpha:false（iOS は聞き流すだけ）', 999, 'api.HTMLCanvasElement.getContext.2d_context.options_alpha_parameter', /alpha:\s*false/g],
  ['ctx.filter', 999, 'api.CanvasRenderingContext2D.filter', /\bg\.filter\s*=/g], ['OffscreenCanvas', 16.4, 'api.OffscreenCanvas', /\bOffscreenCanvas\b/g], ['navigator.audioSession', 16.4, 'api.Navigator.audioSession', /\baudioSession\b/g], ['navigator.wakeLock', 16.4, 'api.WakeLock', /\bwakeLock\b/g], ['localStorage', 3.2, 'api.Window.localStorage', /\blocalStorage\b/g],
  ['pointerdown / move / up / cancel', 13, 'api.Element.pointerdown_event', /'pointer(down|move|up|cancel)'/g, 'raw'], ['lostpointercapture', 13, 'api.Element.lostpointercapture_event', /'lostpointercapture'/g, 'raw'], ['gesturestart（Safari だけ）', 2, 'api.Element.gesturestart_event', /'gesturestart'/g, 'raw'], ['visibilitychange（14.5 より前は、ページを離れる時に来ないことがある）', 14.5, 'api.Document.visibilitychange_event', /'visibilitychange'/g, 'raw'], ['pagehide', 4.2, 'api.Window.pagehide_event', /'pagehide'/g, 'raw'], ['contextmenu（iOS には来ない）', 999, 'api.Element.contextmenu_event', /'contextmenu'/g, 'raw'], ['addEventListener の passive', 10, 'api.EventTarget.addEventListener.options_parameter.options_passive_parameter', /passive:/g],
  ['CSS inset', 14.5, 'css.properties.inset', /[{;]\s*inset\s*:/g, 'css'], ['CSS touch-action:none', 13, 'css.properties.touch-action.none', /touch-action\s*:\s*none/g, 'css'], ['CSS overscroll-behavior', 16, 'css.properties.overscroll-behavior', /overscroll-behavior/g, 'css'], ['CSS -webkit-touch-callout', 2, 'css.properties.-webkit-touch-callout', /-webkit-touch-callout/g, 'css'], ['CSS -webkit-user-select', 3, 'css.properties.user-select', /-webkit-user-select/g, 'css'], ['CSS dvh / svh', 15.4, 'css.types.length.viewport_percentage_units_dynamic', /\d[dsl]v[hw]\b/g, 'css'], ['CSS env()', 11.3, 'css.types.env', /env\(/g, 'css'],
  ['meta viewport-fit=cover', 11, 'html.elements.meta.name.viewport.viewport-fit', /viewport-fit=cover/g, 'html'], ['meta apple-mobile-web-app-capable', 2.1, '記憶', /name="apple-mobile-web-app-capable"/g, 'html'], ['meta apple-mobile-web-app-title', 6, '記憶', /apple-mobile-web-app-title/g, 'html'], ['link apple-touch-icon', 1.1, '記憶', /rel="apple-touch-icon"/g, 'html'],
];
// 版が足りない時に、どうなるか（重い順）。ここに無い、13.4 より新しい機能は、動作への影響をまだ見ていない（要確認）
const EFFECT = {
  '文法：||=': ['止まる', 'music.js 全体が読めず Music が無くなり、game.js も main.js も動かない。真っ暗な画面のまま'],
  '同じ音に stop() を2回以上': ['止まる', '場面が進む時（clip）・同じ瞬間の連打（cut）・もう一度始める時（hush）に例外。tick や指の処理が途中で終わる'],
  createStereoPanner: ['止まる', '最初のタップの build() が例外。音が鳴らず、始まりの画面から進まない'], copyToChannel: ['止まる', '最初のタップの air()・bufferOf() が例外。音が鳴らず、始まりの画面から進まない'],
  roundRect: ['大きくこわれる', '焼く時に roundRect を使う動物が1匹も描かれない（うさぎもふくむ）。縦向きの絵も出ない'],
  outputLatency: ['少し変わる', '0 とみなす。絵が音より、出力の遅れの分だけ早くなる'], getCoalescedEvents: ['影響なし', '有無を見てから使い、どちらでも同じ動き'], 'AudioContext（接頭辞なし。13.4 は webkit 付き）': ['影響なし', 'webkitAudioContext に替わる'], latencyHint: ['影響なし', '聞き流される'],
  'OfflineAudioContext（接頭辞なし。測定だけが使う）': ['影響なし', 'Music.offline() は遊びの中では呼ばれない'], 'OfflineAudioContext.startRendering の Promise（測定だけ）': ['影響なし', '同上'], 'visibilitychange（14.5 より前は、ページを離れる時に来ないことがある）': ['影響なし', 'pagehide でも音を止めている'],
  'CSS inset': ['影響なし', '位置は auto のままで左上になり、幅と高さは 100% が効く'], 'CSS overscroll-behavior': ['影響なし', 'スクロールする中身が無く、touchmove も止めている'], 'getContext の alpha:false（iOS は聞き流すだけ）': ['影響なし', '背景を毎コマ全面に描くので、見た目は同じ'], 'contextmenu（iOS には来ない）': ['影響なし', '長押しのメニューは -webkit-touch-callout と touchstart の取り消しで止める'], 'ctx.filter': ['少し変わる', '効かない'],
};
// 置きかえ案。--old --fix で、この通りに当てて開く。from が見つからなければ「すでに直っているか、書き方が変わった」
const FIX = [
  ['music.js', /rooms\[R \+ '\/' \+ k\] \|\|= Tone\.room\(k, R\)/, "rooms[R + '/' + k] || (rooms[R + '/' + k] = Tone.room(k, R))", '||= をやめる'],
  ['music.js', /b\.copyToChannel\(w, 0\)/, 'b.getChannelData(0).set(w)', 'copyToChannel をやめる（1）'], ['music.js', /ir\.copyToChannel\(roomOf\(R, 0\), 0\); ir\.copyToChannel\(roomOf\(R, 1\), 1\)/, 'for (const k of [0, 1]) ir.getChannelData(k).set(roomOf(R, k))', 'copyToChannel をやめる（2）'],
  ['music.js', /pan = c\.createStereoPanner\(\)/, 'pan = c.createStereoPanner ? c.createStereoPanner() : Object.assign(c.createGain(), { pan: c.createGain().gain })', '左右の振り分けが無ければ、まん中で鳴らす'],
  ['music.js', /const \{ INST, SFX, SR, HEAD, HOLD \} = Tone/, 'const halt = (s, at) => { try { s.stop(at); } catch { } }; const { INST, SFX, SR, HEAD, HOLD } = Tone', 'stop の2回目を許す（1）'], ['music.js', /v\.s\.stop\(([^()]+)\)/g, 'halt(v.s, $1)', 'stop の2回目を許す（2）'],
  ['util.js', /'use strict';/, "'use strict';\nCanvasRenderingContext2D.prototype.roundRect ||  (CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) { r = Math.min(+(Array.isArray(r) ? r[0] : r) || 0, Math.abs(w) / 2, Math.abs(h) / 2); this.moveTo(x + r, y); this.arcTo(x + w, y, x + w, y + h, r); this.arcTo(x + w, y + h, x, y + h, r); this.arcTo(x, y + h, x, y, r); this.arcTo(x, y, x + w, y, r); this.closePath(); });", 'roundRect を補う'],
];
// Safari 特有の落とし穴。find はいまのコードの対応の在りか（見つからなければ null）
const PIT = [
  { id: '最初のタップと resume', find: { 触れた時: ['main.js', /'pointerdown', e => \{[^\n]*free\(\)/], 離した時: ['main.js', /'pointerup'\) free\(\)/], '予備 touchend・click': ['main.js', /\['touchend', 'click'\]/], resume: ['music.js', /ctx\.resume\(\)/], 'AudioContext を作れない時の逃げ道': ['main.js', /setTimeout\([^)]*Game\.begin/] } },
  { id: '消音（iPad Pro はコントロールセンター）', find: { 'audioSession の指定': ['music.js', /audioSession/] } },
  { id: '電話・Siri などの中断（state が interrupted）', find: { onstatechange: ['music.js', /ctx\.onstatechange = /], '時計が止まった時の立て直し': ['music.js', /function watch\(\)/] } },
  { id: '1枚の canvas の上限', find: { '主な canvas の画素に上限': ['main.js', /5\.7e6/] } },
  { id: '合計の canvas メモリ', find: { '場面の絵を1×1にして手放す': ['world.js', /c\.width = c\.height = 1/], '画面の大きさが変わった時も手放す': ['world.js', /function resize\([^\n]*width = /], '染め直した動物の古い絵を手放す': ['puppet.js', /function tint\([^\n]*width = /] } },
  { id: '大きい dpr', find: { 'dpr は2まで': ['main.js', /Math\.min\(2, devicePixelRatio/] } },
  { id: '二本指の拡大', find: { 'touch-action:none': ['index.html', /touch-action:none/], 'gesturestart を止める': ['main.js', /'gesturestart'/] } },
  { id: 'ダブルタップの拡大', find: { 'touch-action:none': ['index.html', /canvas\{[^}]*touch-action:none/], 'touchstart を止める': ['main.js', /'touchstart', 'touchmove'/] } },
  { id: '長押しのメニュー・虫めがね', find: { 'touch-callout': ['index.html', /-webkit-touch-callout:none/], 'user-select': ['index.html', /-webkit-user-select:none/] } },
  { id: '画面の端のスワイプ・ホームバー・4〜5本指', find: { '途中で切れた時に指を離す': ['main.js', /'pointercancel'/], '裏へ回った時に指を離す': ['main.js', /document\.hidden\) \{ Game\.releaseAll/] } },
  { id: 'pointercancel', find: { 'up と同じ扱い': ['main.js', /'pointercancel', 'lostpointercapture'/] } },
  { id: '30Hz（低電力モード）', find: { '時間の差で動かす': ['main.js', /Math\.min\(\.05, \(ms - last\) \/ 1000\)/], '音の予約は setInterval でも進む': ['main.js', /setInterval\(\(\) => Music\.tick\(\), 50\)/], '遅い時は先まで予約': ['music.js', /look = gap > look/] } },
  { id: '向きを変えた時の resize の順番', find: { '120ミリ秒まとめる': ['main.js', /setTimeout\(resize, 120\)/], '大きさが同じなら作り直さない': ['main.js', /=== *(lastW|pw|oldW)/], '縦の間は作り直さない': ['main.js', /if \(tall\) return;[^\n]*World\.resize/], '遅れて届く大きさの見直し': ['main.js', /visualViewport|ResizeObserver|orientationchange/] } },
  { id: '共有・ホーム画面に追加', find: { '全画面で開く': ['index.html', /apple-mobile-web-app-capable/], 'アイコン': ['index.html', /apple-touch-icon/], '名前': ['index.html', /apple-mobile-web-app-title/], '共有の絵 og:image': ['index.html', /og:image/], 'マニフェスト': ['index.html', /rel="manifest"/] } },
];
// 使っている名前のうち、組み込みと同じつづりだが、このゲームが自分で付けた名前（1つずつ見て確かめた）
const OWN = new Set('a b c d e f s r w x y x1 y1 x2 y2 ax ay fx fy at back blink blob body cap ch color count data db delay drop end face finish fixed flip head id items key kind last line links list load mid move next pad part put rate ready rel release resize root seed show side speed state stop turn type unlock update values wait when toString then log get pan part offset all first'.split(' '));

// ---- 走査：文字列とコメントを、行の数を変えずに空白へ ----
function split(src) {
  let code = '', raw = '', i = 0, prev = ''; const st = [], n = src.length, put = (c, keepCode, keepRaw) => { const b = c === '\n' ? '\n' : ' '; code += keepCode ? c : b; raw += keepRaw ? c : b; if (keepCode && !/\s/.test(c)) prev = c; };
  while (i < n) {
    const c = src[i], d = src[i + 1], top = st[st.length - 1];
    if (top === '`') { if (c === '\\') { put(c, 0, 1); put(d, 0, 1); i += 2; } else if (c === '`') { st.pop(); put(c, 1, 1); i++; } else if (c === '$' && d === '{') { st.push('{'); put(' ', 0, 1); put('{', 1, 1); i += 2; } else { put(c, 0, 1); i++; } continue; }
    if (c === '/' && d === '/') { while (i < n && src[i] !== '\n') put(src[i++], 0, 0); continue; } if (c === '/' && d === '*') { const e = src.indexOf('*/', i + 2) + 2 || n; while (i < e) put(src[i++], 0, 0); continue; }
    if (c === "'" || c === '"') { put(c, 1, 1); i++; while (i < n && src[i] !== c) { if (src[i] === '\\') put(src[i++], 0, 1); put(src[i++], 0, 1); } put(c, 1, 1); i++; continue; }
    if (c === '/' && /[(,=:[!&|?{};\n]/.test(prev || '\n')) { put(c, 1, 1); i++; let cls = false; while (i < n && (cls || src[i] !== '/')) { if (src[i] === '\\') put(src[i++], 0, 1); else if (src[i] === '[') cls = true; else if (src[i] === ']') cls = false; put(src[i++], 0, 1); } continue; }
    if (c === '`') st.push('`'); else if (c === '{') st.push('{'); else if (c === '}') st.pop(); put(c, 1, 1); i++;
  }
  return { code, raw };
}
const FILES = ['index.html', ...readdirSync(ROOT + 'game/js').filter(f => f.endsWith('.js')).map(f => 'js/' + f)], SRC = {}; for (const f of FILES) { const s = readFileSync(ROOT + 'game/' + f, 'utf8'); SRC[f.replace('js/', '')] = f.endsWith('.html') ? { html: s, css: s, all: s } : { ...split(s), all: s }; }
const lineAt = (s, i) => { let n = 1; for (let k = s.indexOf('\n'); k >= 0 && k < i; k = s.indexOf('\n', k + 1)) n++; return n; };
function hits(re, view = 'code') { const o = []; for (const f in SRC) { const s = SRC[f][view]; if (s) for (const m of s.matchAll(re)) o.push(f + ':' + lineAt(s, m.index)); } return o; }
const tally = a => { const m = new Map(); for (const x of a) m.set(x, (m.get(x) || 0) + 1); return [...m].map(([k, n]) => n > 1 ? k + '（' + n + '）' : k); };
function scan() {
  const rows = []; for (const k in NAMES) { const [g, p] = k.split('|'); for (const w of NAMES[k].split(' ')) { const [n, v] = w.split(':'), at = hits(new RegExp('\\.' + n + '\\b(?!\\s*:)|[{,]\\s*' + n + '\\s*[,}](?=[^;{]*\\}?\\s*=\\s*(?:Math|Tone)\\b)', 'g')); if (at.length && !(n === 'at')) rows.push({ name: n, group: g.trim(), min: num(v), source: 'BCD ' + p + '.' + n, count: at.length, at }); } }
  for (const [n, v, s, re, view] of PAT) { const at = hits(re, view); if (at.length) rows.push({ name: n, group: view === 'css' || view === 'html' ? 'CSS・HTML' : n.startsWith('文法') ? '文法' : 'その他', min: v, source: /^(WebKit|記憶)/.test(s) ? s : 'BCD ' + s, count: at.length, at }); }
  return rows.sort((a, b) => b.min - a.min);
}
const near = v => v === 999 ? 'なし（iOS は対応しない）' : v;
function report() {
  const rows = scan(), order = ['止まる', '大きくこわれる', '少し変わる', '要確認', '影響なし'], newer = rows.filter(r => r.min > BASE).map(r => { const [level, effect] = EFFECT[r.name] || ['要確認', '']; return { level, name: r.name, min: near(r.min), released: DAY[r.min], effect, source: r.source, count: r.count, at: tally(r.at) }; }).sort((a, b) => order.indexOf(a.level) - order.indexOf(b.level) || num(b.min) - num(a.min));
  const need = lv => Math.max(BASE, ...newer.filter(r => lv.includes(r.level) && typeof r.min === 'number').map(r => r.min));
  const pit = PIT.map(p => ({ id: p.id, code: Object.fromEntries(Object.entries(p.find).map(([k, [f, re]]) => { const s = SRC[f].all, m = s.match(re); return [k, m ? f + ':' + lineAt(s, m.index) : null]; })) }));
  return { minimum: { 止まらずに動く: need(['止まる']), 見た目もこわれない: need(['止まる', '大きくこわれる', '要確認']), 絵と音の遅れの補正まで効く: need(['止まる', '大きくこわれる', '要確認', '少し変わる']) }, fixesLeft: FIX.map(([f, re, , why]) => ({ why, at: hitsAll(f, re) })), newer, older: rows.filter(r => r.min <= BASE).map(r => ({ name: r.name, group: r.group, min: r.min, source: r.source, count: r.count, at: tally(r.at).slice(0, 6) })), pitfalls: pit };
}
const hitsAll = (f, re) => { const s = SRC[f].all, o = []; for (const m of s.matchAll(new RegExp(re.source, 'g'))) { if (f === 'util.js' && s.includes('prototype.roundRect')) break; o.push(f + ':' + lineAt(s, m.index)); } return o; };

// ---- 互換データとの照合（JSON を読むだけ）----
function check(file) {
  const d = JSON.parse(readFileSync(file, 'utf8')), get = p => { let n = d; for (const k of p.split('.')) n = n && n[k]; return n && n.__compat; }, first = p => { const c = get(p); if (!c) return null; let s = c.support.safari_ios; s = Array.isArray(s) ? s : [s]; const full = s.filter(x => !x.partial_implementation && !x.prefix && !x.flags && !x.version_removed)[0] || s.filter(x => !x.prefix && !x.flags)[0]; return !full || full.version_added === false ? 999 : num(String(full.version_added).replace('≤', '')); }, bad = [], miss = []; let n = 0;
  const one = (p, v) => { const f = first(p); if (f === null) miss.push(p); else { n++; if (f !== v) bad.push({ path: p, table: v, bcd: f }); } };
  for (const k in NAMES) for (const w of NAMES[k].split(' ')) { const [m, v] = w.split(':'); one(k.split('|')[1] + '.' + m, num(v)); } for (const [, v, s] of PAT) if (!/^(WebKit|記憶)/.test(s)) one(s, v); return { version: d.__meta.version, dataDate: d.__meta.timestamp.slice(0, 10), checked: n, different: bad, notInData: miss };
}

// ---- canvas の画素数を数える ----
function countCanvas() {
  const C = globalThis.__cv = { recs: [], raf: null }, W = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, 'width'), H = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, 'height'), map = new WeakMap(), reg = new FinalizationRegistry(r => { r.dead = true; }), rec = c => { let r = map.get(c); if (!r) { r = { w: 300, h: 150, used: false, dead: false, tag: '' }; map.set(c, r); C.recs.push(r); reg.register(c, r); } return r; };
  for (const [k, D, q] of [['width', W, 'w'], ['height', H, 'h']]) Object.defineProperty(HTMLCanvasElement.prototype, k, { ...D, set(v) { D.set.call(this, v); rec(this)[q] = D.get.call(this); } });
  const gc = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (...a) { const r = rec(this); if (!r.used) { r.used = true; r.w = W.get.call(this); r.h = H.get.call(this); const s = (new Error().stack || '').split('\n').slice(2, 7).map(l => (l.match(/(\w+)\.js:/) || [])[1]).filter(x => x && x !== 'util'); r.tag = s[0] === 'puppet' && s[1] ? (s.find(x => x.startsWith('animals')) || 'puppet').replace(/animals_.*/, 'puppet') : (s[0] || '?').replace(/animals_.*/, 'puppet'); } const g = gc.apply(this, a); if (this.id === 'c' && !Object.hasOwn(g, 'fill')) for (const n of ['drawImage', 'fill', 'stroke', 'fillRect']) g[n] = () => { }; return g; }; // 数えるだけなので、画面へは塗らない（部品の絵は本当に描く）
  const make = document.createElement; document.createElement = function (t, ...a) { const c = make.call(document, t, ...a); if (String(t).toLowerCase() === 'canvas') { const r = rec(c); r.made = true; } return c; };
  globalThis.requestAnimationFrame = f => { C.raf = f; return 1; }; // コマはこちらで送る
  C.frames = (n, ms = 16.7) => { for (let i = 0; i < n; i++) { C.now = (C.now || 1000) + ms; C.raf(C.now); } };
  C.sum = () => { const o = { live: 0, noGC: 0, n: 0, made: 0, big: [0, 0], by: {} }; for (const r of C.recs) { if (!r.used) continue; const a = r.w * r.h; o.made++; o.noGC += a; if (r.dead) continue; o.live += a; if (a > 1) o.n++; if (a > o.big[0] * o.big[1]) o.big = [r.w, r.h]; o.by[r.tag] = (o.by[r.tag] || 0) + a; } return o; };
}
async function canvas(which) {
  const { serve, chromium } = await import('./browser.mjs'), DEV = { 11: [1194, 834, 'iPad Pro 11（1194×834・dpr 2）'], 12.9: [1366, 1024, 'iPad Pro 12.9（1366×1024・dpr 2）'] }, out = {}, mb = a => +(a * 4 / 1048576).toFixed(1), srv = await serve(), browser = await chromium.launch();
  for (const k of which === true ? ['11', '12.9'] : [which]) {
    const [w, h, name] = DEV[k], ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 2, hasTouch: true }), page = await ctx.newPage(), errors = []; page.on('pageerror', e => errors.push(e.message)); await page.addInitScript(countCanvas); await page.goto(srv.url + '/game/index.html'); await page.waitForFunction(() => globalThis.__game && __cv.raf); const cdp = await ctx.newCDPSession(page), T = {};
    const at = async (label, f, a) => { const t0 = Date.now(); if (f) await page.evaluate(f, a); for (let i = 0; i < 2; i++) { await cdp.send('HeapProfiler.collectGarbage'); await page.evaluate(() => new Promise(r => setTimeout(r, 30))); } const s = await page.evaluate(() => __cv.sum()); T[label] = { liveMpx: +(s.live / 1e6).toFixed(2), liveMB: mb(s.live), neverCollectedMB: mb(s.noGC), canvases: s.n, made: s.made, biggest: s.big.join('×'), byModuleMB: Object.fromEntries(Object.entries(s.by).map(([k, v]) => [k, mb(v)]).sort((a, b) => b[1] - a[1])), wallMs: Date.now() - t0 }; process.stderr.write(name + ' ' + label + ' ' + T[label].liveMB + 'MB / ' + T[label].neverCollectedMB + 'MB\n'); };
    // 進み方：音は使わず、時間だけを進める。場面の絵は遊びと同じ show()（前の絵を残して重ねる）で替える
    await at('始まり（動物9匹を描き終えた時）', () => __cv.frames(14)); await at('夕方：遊び始め', () => { __game.Game.begin(); __cv.frames(6); for (let i = 0; i < 40; i++) { __game.Game.down(1, 0, 760); __game.Game.up(1); __game.step(.05, 6); } __cv.frames(3); });
    for (const [i, s] of [[1, '夜'], [2, '月夜'], [3, '大演奏会']]) await at(s + '：切り替わる途中（前の絵も残る）', i => { const { Game } = __game; Game.show(i); Game.G.scene = i; __game.step(.05, 4); __cv.frames(12); for (const p of Compose.PARTS) FX.setLit((i * 24 + Compose.PARTS.indexOf(p) * 3) % 112, Game.G.animals[p].color, 1); }, i), await at(s + '：落ち着いた後（次の絵の用意をふくむ）', () => { __game.step(.05, 90); __cv.frames(14); __game.step(.05, 200); __cv.frames(2); });
    await at('朝', () => { const { Game } = __game; Game.show(4); Game.G.scene = 4; __game.step(.05, 90); __cv.frames(14); __game.step(.05, 100); }); await page.setViewportSize({ width: h, height: w }); await page.waitForTimeout(700); await at('縦に回した時', () => __cv.frames(2)); await page.setViewportSize({ width: w, height: h }); await page.waitForTimeout(700); await at('横に戻した時', () => __cv.frames(12));
    const keys = Object.keys(T), top = keys.reduce((a, b) => T[a].liveMB >= T[b].liveMB ? a : b); out[name] = { peakLiveMB: T[top].liveMB, peakAt: top, biggest: T[keys[0]].biggest, steps: T, errors }; await ctx.close();
  } await browser.close(); srv.close(); return out;
}

// ---- 表のもれを探す：コードの .名前 のうち、ブラウザの組み込みと同じつづりで、表にも「自分で付けた名前」にも無い物 ----
async function names() {
  const { chromium } = await import('./browser.mjs'), b = await chromium.launch(), p = await b.newPage(), plat = await p.evaluate(() => { const o = {}, add = (n, w) => { if (typeof n === 'string') (Object.hasOwn(o, n) ? o[n] : (o[n] = [])).push(w); }; for (const g of Object.getOwnPropertyNames(window)) { add(g, 'window'); let v; try { v = window[g]; } catch { continue; } if (typeof v === 'function') { for (const k of Object.getOwnPropertyNames(v)) add(k, g); if (v.prototype) for (const k of Object.getOwnPropertyNames(v.prototype)) add(k, g); } else if (v && /^(Math|JSON|Reflect|Atomics|Intl|CSS)$/.test(g)) for (const k of Object.getOwnPropertyNames(v)) add(k, g); } return o; }); await b.close();
  const known = new Set([...Object.values(NAMES).flatMap(v => v.split(' ').map(w => w.split(':')[0])), ...OWN, 'length', 'body', 'onstatechange', 'onUnlock', 'webkitAudioContext', 'AudioContext', 'constructor', 'Object']), left = {}; let n = 0; for (const f in SRC) for (const m of (SRC[f].code || '').matchAll(/\.([A-Za-z_]\w*)|(?<![.\w])([A-Z]\w+)(?=\s*[(.])/g)) { const k = m[1] || m[2]; if (!Object.hasOwn(plat, k)) continue; n++; if (known.has(k) || PAT.some(q => (m[1] ? '.' + k + '(' : 'new ' + k).match(new RegExp(q[3].source)) || new RegExp(q[3].source).test(k))) continue; if (m[2] && /^(Math|Object|Array|Set|Map|String|Number|Promise|Float32Array|JSON|Date)$/.test(k)) continue; (left[k] ||= []).push(f + ':' + lineAt(SRC[f].code, m.index)); }
  return { platformNames: Object.keys(plat).length, usesChecked: n, unreviewed: Object.fromEntries(Object.entries(left).map(([k, v]) => [k, { owners: plat[k].slice(0, 4), at: tally(v).slice(0, 4) }])) };
}

// ---- 古い iOS に無い機能を抜いて開く ----
async function old(v, fix) {
  const { serve, chromium } = await import('./browser.mjs'), srv = await serve(), browser = await chromium.launch({ args: ['--autoplay-policy=document-user-activation-required'] }), ctx = await browser.newContext({ viewport: { width: 1194, height: 834 }, hasTouch: true }), page = await ctx.newPage(), errors = {}, applied = []; page.on('pageerror', e => { const k = e.message + ' @' + ((e.stack || '').match(/(\w+\.js):(\d+)/) || [''])[0]; errors[k] = (errors[k] || 0) + 1; });
  await page.route('**/js/*.js', r => { const f = r.request().url().split('/').pop(); let s = readFileSync(ROOT + 'game/js/' + f, 'utf8'); if (fix) for (const [g, re, to, why] of FIX) if (g === f && hitsAll(f, re).length) { s = s.replace(re, to); applied.push(why); } if (v < 14 && /(\|\||&&|\?\?)=/.test(split(s).code)) s = `throw new SyntaxError("${f}: Unexpected token '='");`; r.fulfill({ contentType: 'text/javascript', body: s }); });
  await page.addInitScript(v => {
    if (v < 18.4) delete AudioContext.prototype.outputLatency; if (v < 18.2) delete PointerEvent.prototype.getCoalescedEvents; if (v < 16) { delete CanvasRenderingContext2D.prototype.roundRect; delete Path2D.prototype.roundRect; } if (v < 15.4) { delete Array.prototype.at; delete globalThis.structuredClone; delete Object.hasOwn; }
    if (v < 14.5) { delete BaseAudioContext.prototype.createStereoPanner; delete AudioBuffer.prototype.copyToChannel; const A = AudioContext; delete globalThis.AudioContext; delete globalThis.OfflineAudioContext; globalThis.webkitAudioContext = A; const P = AudioScheduledSourceNode.prototype, stop = P.stop, done = new WeakSet(); P.stop = function (t) { if (done.has(this)) throw new DOMException('The object is in an invalid state.', 'InvalidStateError'); done.add(this); return stop.call(this, t); }; }
  }, v);
  await page.goto(srv.url + '/game/index.html'); await page.waitForTimeout(6000); const g = () => page.evaluate(() => typeof __game === 'undefined' ? null : { stage: __game.Game.G.stage, ready: Compose.PARTS.filter(p => Animals.ready(p)), audio: Music.ctx && Music.ctx.state, started: Music.started, starts: Music.stats.starts, t: +__game.Game.G.t.toFixed(1) }), first = await g();
  await page.touchscreen.tap(597, 700); await page.waitForTimeout(2500); await page.touchscreen.tap(597, 640); await page.waitForTimeout(1500); const tapped = await g(); let pushed = null; if (tapped && tapped.started) { pushed = await page.evaluate(async () => { const e = []; const t = (n, f) => { try { f(); } catch (x) { e.push(n + '：' + x.message); } }; for (const p of Compose.PARTS) Music.join(p, true); await new Promise(r => setTimeout(r, 1500)); t('場面を進める（Music.next）', () => Music.next({})); t('80回の連打', () => { for (let i = 0; i < 80; i++) Music.sing('vln', i); }); t('終わりのことば（Music.finish）', () => Music.finish()); await new Promise(r => setTimeout(r, 1500)); return { errors: e, passNo: Music.passNo, starts: Music.stats.starts }; }); }
  await browser.close(); srv.close(); return { removedFor: 'iOS ' + v, fix: fix ? applied : false, beforeTap: first, afterTap: tapped, pushed, pageErrors: errors };
}

// ---- 動かす。結果は、書く直前に読み直してから足す（同時に2つ動かしても消えないように）----
const add = {}, rep = report(); if (arg('bcd')) add.tableCheck = check(arg('bcd')); if (arg('names')) add.nameCheck = await names(); const cv = arg('canvas') ? await canvas(arg('canvas')) : null, OLD = arg('old') ? num(arg('old')) : 0, FIXED = !!arg('fix'), em = OLD ? await old(OLD, FIXED) : null;
const res = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : {}; Object.assign(res, { about: 'iPad Safari の互換性を机の上で調べた結果。実機と WebKit では確かめていない。min＝使える最初の iOS（iPadOS）の版、at＝ファイル:行（回数）', target: 'iPad Pro 2020（出荷時 iPadOS 13.4）〜 いまの版', table: 'MDN 互換データ @mdn/browser-compat-data 8.1.14（2026-12-17）、WebKit の公開ソース。「記憶」は未確認' }, rep, add);
if (cv) res.canvas = { ...res.canvas, ...cv }; if (em) res.emulated = { ...res.emulated, ['iOS ' + OLD + (FIXED ? '（置きかえ案を当てた）' : '（いまのコード）')]: em };
save('compat.json', res); console.log('必要な版', JSON.stringify(rep.minimum)); for (const r of rep.newer) console.log(r.level, '|', r.name, '|', r.min, '|', r.at.join(' ')); if (add.tableCheck) console.log('照合', JSON.stringify(add.tableCheck)); if (em) console.log(JSON.stringify(em, null, 1)); if (add.nameCheck) console.log('表に無い名前', JSON.stringify(add.nameCheck));
