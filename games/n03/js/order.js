'use strict';
// ───────────────────────── 22. ちゅうもんの 段階支援 ─────────────────────────
// 1回目のミス → 目で見るヒント ／ 指のずれ → 吸いつく範囲を ひろげる ／ 2回つづけて つまずいたら → えらぶ数を へらす
// 補助なしで 3回つづけて できたら → 次から むずかしく ／ さわっていない時間は、失敗に数えない
const LV = [ // むずかしさ：えらぶ物、えらぶ数、似た物をまぜるか
  { steps: ['top'], n: 3 }, { steps: ['cloud', 'top'], n: 3 }, { steps: ['cloud', 'top'], n: 4 }, { steps: ['cloud', 'top'], n: 4, near: 1 }, { steps: ['cloud', 'top', 'top2'], n: 4, near: 1 }, { steps: ['cloud', 'top', 'top2'], n: 5, near: 1 },
];
const Sup = {
  off: params.get('sup') === '0', lv: 0, streak: 0, ease: 0, snap: 0, row: 0, as: false, clean: true, used: false, log: [],
  n: { order: 0, done: 0, demo: 0, later: 0, give: 0, miss: 0, offset: 0, hint: 0, snap: 0, snapUse: 0, reduce: 0, up: 0, call: 0, cancel: 0 },
  rec(k, o) { this.n[k]++; this.log.push({ t: +time.toFixed(1), k, lv: Ord.on && Ord.gift ? Ord.gift.lv : this.lv, step: Ord.i, n: Ord.live().length, ...o }); if (this.log.length > 600) this.log.shift(); if (logBox) showLog(); },
  range() { return this.off ? 1 : 1 + .35 * this.snap; }, // 吸いつく範囲の倍率（1 → 1.35 → 1.7 → 2.05）
  open(cut) { this.rec('order'); this.as = cut; this.clean = true; this.used = false; this.row = 0; },
  stumble(kind) { // つまずき：ちがう物をわたした（miss）／とどかなかった（offset）
    this.rec(kind); this.row++; this.clean = false; if (this.off) return;
    if (kind === 'miss' && !Ord.hint) { Ord.hint = 1; this.as = true; this.rec('hint'); }
    if (kind === 'offset' && this.snap < 3) { this.snap++; this.as = true; this.rec('snap', { range: this.range() }); }
    if (this.row >= 2) { this.row = 0; if (Ord.cut()) { this.ease = Math.min(2, this.ease + 1); this.as = true; this.rec('reduce'); } }
  },
  right(over) { this.row = 0; if (over) { this.used = true; this.as = true; this.rec('snapUse'); } }, // ひろげた範囲の おかげで とどいた
  finish(byHand) { // byHand：ぜんぶ 見本の手が わたした回。成功にも 失敗にも 数えない
    if (byHand) { this.rec('demo'); return; } this.rec('done', { as: this.as }); if (this.off) return;
    if (this.clean) { if (this.ease) this.ease--; if (this.snap && !this.used) this.snap--; }
    if (this.as) this.streak = 0; else if (++this.streak >= 3) { this.streak = 0; if (this.lv < LV.length - 1) { this.lv++; this.rec('up'); } }
    saveShelf();
  },
  save() { const { lv, streak, ease, snap, n } = this; return { lv, streak, ease, snap, n }; },
  load(d) { if (!d || typeof d !== 'object') return; const I = (v, m) => clamp(Math.floor(+v) || 0, 0, m); this.lv = I(d.lv, LV.length - 1); this.streak = I(d.streak, 2); this.ease = I(d.ease, 2); this.snap = I(d.snap, 3); if (d.n && typeof d.n === 'object') for (const k in this.n) this.n[k] = I(d.n[k], 1e6); },
};
let logBox = null; // 大人が発動の回数を見るための板。アドレスに ?log を付けたときだけ出る
function showLog() { const L = { order: '受けた注文', done: '子どもが完成', demo: '見本の手が完成', later: 'あとで', miss: 'ミス', offset: '指のずれ', hint: '支援1 ヒント', snap: '支援2 吸着を拡大', snapUse: '　拡大で届いた', reduce: '支援3 数を減らす', up: '次から難しく', call: '無操作の声かけ' }; logBox.textContent = Object.keys(L).map((k) => L[k] + '：' + Sup.n[k]).join('\n') + `\n難しさ：${Sup.lv + 1}/${LV.length}　連続：${Sup.streak}　範囲：×${Sup.range().toFixed(2)}`; }
if (params.has('log')) { logBox = document.createElement('pre'); logBox.id = 'log'; logBox.style.cssText = 'position:fixed;left:8px;top:8px;margin:0;padding:8px 10px;font:12px/1.5 sans-serif;color:#4a3f6b;background:rgba(255,255,255,.8);border-radius:10px;pointer-events:none;z-index:9'; document.body.appendChild(logBox); }

// ───────────────────────── 23. ちゅうもんの 窓口 ─────────────────────────
// お客のふきだし雲に カップケーキが うかぶ → さわると 窓口がひらく → おなじ物を えらんで わたす
const OD = 8, oc = () => clamp(Math.min(H * .17, W * .125), 64, 176); // 窓口は お盆と同じく カメラの前に うかぶ
const NEAR_HUE = [[0, 1], [0, 5], [1, 2], [2, 6], [3, 4], [4, 5], [1, 6]], NEAR_TOP = [['strawberry', 'raspberry', 'cherry', 'heart'], ['blueberry', 'grape', 'candy'], ['orange', 'kiwi', 'donut', 'cookie'], ['star', 'moon', 'banana', 'flower'], ['peach', 'macaron', 'ribbon', 'lollipop', 'gummy']];
const nearHue = (a, b) => NEAR_HUE.some((p) => p.includes(a) && p.includes(b)), nearTop = (a, b) => NEAR_TOP.some((g) => g.includes(DECOS[a].id) && g.includes(DECOS[b].id));
const topPool = () => [...open].filter((k) => !['cream', 'candle'].includes(DECOS[k].id));
let ordG = null, veil = null, counter = null, bubble = null, ringG = null, haloG = null, askB = null, oPuff = null, cupF = null, swF = null, oPlate = null; const oDish = [], oCloud = [], puffs = [];
const Ord = {
  on: false, st: 'off', t: 0, a: 0, q: null, i: 0, hint: 0, opts: [], made: {}, mine: false, hand: false, busy: 0, idle: 0, wait: 1.6, bub: new Spring(0, 120, 8), plate: new Spring(0, 170, 8), tilt: 0, partS: 1,
  px: (n) => (n === 'plate' ? { x: W * .54, y: H * .535 } : n === 'bubble' ? { x: W * .54, y: H * .225 } : n === 'guest' ? { x: W * .25, y: H * .42 } : { x: W * .86, y: H * .36 }),
  live() { return this.opts.filter((o) => o.st !== 'cut'); },
  steps() { return LV[this.gift.lv].steps; }, want() { return this.gift[this.steps()[this.i]]; }, // gift：いま つくっている注文
  cut() { // えらぶ数を へらす（ちがう物は ケーキへ とんでいく）
    const l = this.live(); if (l.length <= 2) return false; const bad = l.filter((o) => !o.ok), n = Math.min(l.length - 2, 2); shuffle(bad).slice(0, n).forEach((o, k) => { o.st = 'cut'; o.t = -.35 - k * .16; o.fx = o.x; o.fy = o.y; }); this.busy = Math.max(this.busy, .8); return true;
  },
};
function makeOrder() { const lv = Sup.lv, p = topPool(), top = pick(p); let t2 = pick(p); for (let i = 0; i < 20 && t2 === top; i++) t2 = pick(p); return { lv, cloud: Math.floor(rnd() * 7), top, top2: LV[lv].steps.includes('top2') ? t2 : -1 }; }
function wrongs(kind, v, n, near) { // まちがいの えらび物。はじめのうちは 似ていない物だけ
  const all = kind === 'cloud' ? [0, 1, 2, 3, 4, 5, 6] : topPool(), sim = kind === 'cloud' ? nearHue : nearTop, o = Ord.gift, L = shuffle(all.filter((k) => k !== v && !(kind !== 'cloud' && (k === o.top || k === o.top2) && k !== v)));
  const a = L.filter((k) => sim(k, v)), b = L.filter((k) => !sim(k, v)), out = near ? [...a.slice(0, 2)] : []; for (const k of [...b, ...a]) { if (out.length >= n) break; if (!out.includes(k) && (near || !out.some((q) => sim(q, k)) || b.length < n + 2)) out.push(k); } for (const k of L) { if (out.length >= n) break; if (!out.includes(k)) out.push(k); } return out.slice(0, n);
}
function newStep() {
  const O = Ord, o = O.gift, L = LV[o.lv], s = O.steps()[O.i], kind = s === 'cloud' ? 'cloud' : 'top', v = o[s], n = clamp(L.n - Sup.ease, 2, 5); O.hint = 0; O.opts = O.opts.filter((q) => q.st === 'cut'); const vs = shuffle([v, ...wrongs(kind, v, n - 1, L.near)]);
  vs.forEach((k, j) => O.opts.push({ kind, v: k, ok: k === v, j, st: 'on', s: new Spring(0, 130, 8), d: .12 + j * .09, x: 0, y: 0, hop: 0, hv: 0, t: 0, m: j })); O.busy = .3; O.set = 0;
}
function openOrder(q) {
  const O = Ord, g = Game; if (O.on || O.a > .25 || g.phase !== 'make' || q.st !== 'sit' || !q.order) return; for (const p of pointers.values()) if (p.mode === 'star') return; for (const [id, p] of [...pointers]) if (p.mode !== 'none') pUp(id); // ほかの指が持っている物は、いつものように置いてから
  O.on = true; O.st = 'in'; O.t = 0; O.backT = 0; O.q = q; O.gift = q.order; O.i = 0; O.hint = 0; O.mine = false; O.hand = false; O.idle = 0; O.opts = []; O.bub.x = 0; O.plate.x = 0; const o = q.order, L = LV[o.lv]; O.made = { cloud: L.steps.includes('cloud') ? -1 : o.cloud, top: -1, top2: -1, sw: L.steps.includes('cloud') ? 0 : 1, ts: 0, t2: 0 }; Sup.open(clamp(L.n - Sup.ease, 2, 5) < L.n && !Sup.off); Snd.ask(); q.a.jump(2.4); q.a.setMood('joy', 1); q.bob.v += 2; Snd.voice(q.a.voice[0], q.a.voice[1], .8);
}
function closeOrder() { const O = Ord; O.on = false; O.st = 'out'; O.t = 0; for (const p of pointers.values()) if (p.mode === 'ord') p.o = null; }
function laterOrder() { Sup.rec('later'); const q = Ord.q; closeOrder(); Ord.wait = 3; Snd.pop(2); if (q) { q.cheer = .8; q.a.setMood('happy', 1); } } // あとで：注文は ふきだしのまま のこる
function askNext() { // いま いちばん見えやすい子が、ふきだし雲を だす（いちどに ひとりだけ）
  const g = Game, L = g.guests.filter((q) => q.st === 'sit' && !q.cup && !q.order && q.gift === null); if (!L.length) return; let b = null, bc = 1e9; for (const q of L) { const p = askPos(q, V3()); let c = rnd() * .3; for (const o of g.guests) if (o !== q) c += Math.max(0, 1.35 - Math.hypot(o.p.x - p.x, o.p.y + .8 - p.y)) * 3; const top = baseY(g.layers.length), w = 1.9 - (p.y / Math.max(3, top)) * .8; if (p.y < top + .5) c += Math.max(0, w + .5 - Math.abs(p.x - CAKE.x)) * 3; if (c < bc) { bc = c; b = q; } }
  b.order = makeOrder(); b.askT = 0; b.askS = new Spring(0, 110, 8); Snd.ask(); b.a.setMood('joy', 1); b.cheer = .9; b.bob.v += 1.5;
}
const askOf = () => Game.guests.find((q) => q.order && q !== (Ord.on ? Ord.q : null)) || null;
function askPos(q, out) { const s = Math.sign(q.slot.x - CAKE.x), d = Math.abs(q.slot.x) < 3 ? s * 1.22 : -s * 1.2; const m = .78 * zf(); return out.set(clamp(q.p.x + d, viewR.x0 + m, viewR.x1 - m), Math.min(q.p.y + 1.45, viewR.y1 - m - .12), q.p.z + 1.25); } // 画面の はしで 切れないように

// カップケーキ：紙のカップ → 雲のクリーム → かざり
function buildOrder() {
  const N = 96, K = 7, P = [[0, 0], [.33, 0], [.355, .05], [.45, .40], [.465, .43], [.435, .42], [.38, .34]], pos = [], col = [], idx = []; // ひだのある紙カップ
  for (let a = 0; a < N; a++) { const th = a / N * TAU, w = Math.cos(th * 16), c = hex(w > 0 ? 0xff9db8 : 0xfffaf4); for (let k = 0; k < K; k++) { const r = P[k][0] * (k > 1 ? 1 + .035 * w : 1), q = k > 4 ? hex(0xffe9c8) : c; pos.push(Math.sin(th) * r, P[k][1], Math.cos(th) * r); col.push(q.r, q.g, q.b); } }
  for (let a = 0; a < N; a++) for (let k = 0; k < K - 1; k++) { const p = a * K + k, q = ((a + 1) % N) * K + k; idx.push(p, q, p + 1, p + 1, q, q + 1); } const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); cg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); cg.setIndex(idx); cg.computeVertexNormals(); const lid = tinted(new THREE.CircleGeometry(.39, 28).rotateX(-Math.PI / 2).translate(0, .345, 0), 0xffe9c8);
  cupF = new Inst([merge([cg, lid])], new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .7, envMapIntensity: .7 }), 20, actors);
  const M = 72, J = 40, sp = [], sc = [], si = []; for (let a = 0; a < M; a++) for (let j = 0; j <= J; j++) { const u = j / J, th = a / M * TAU, r = .49 * Math.pow(1 - u, .58) * (.80 + .24 * Math.pow(Math.abs(Math.sin(Math.PI * (u * 3.1 - a / M))), .6)) * (j === 0 ? .9 : 1), dip = Math.pow(Math.abs(Math.sin(Math.PI * (u * 3.1 - a / M))), .5); sp.push(Math.sin(th) * r, u * .66, Math.cos(th) * r); const s = lerp(.86, 1.02, dip); sc.push(s, s * .985, s); } // ねじりながら しぼった 雲のクリーム
  for (let a = 0; a < M; a++) for (let j = 0; j < J; j++) { const p = a * (J + 1) + j, q = ((a + 1) % M) * (J + 1) + j; si.push(p, q, p + 1, p + 1, q, q + 1); } const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3)); sg.setAttribute('color', new THREE.Float32BufferAttribute(sc, 3)); sg.setIndex(si); sg.computeVertexNormals();
  swF = new Inst([sg], new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .55, envMapIntensity: .8 }), 20, actors); swF.im[0].setColorAt(0, HUES[0]);
  // 窓口：もやの とばり・カウンター・ふきだし雲
  ordG = new THREE.Group(); ordG.visible = false; camera.add(ordG); const vt = canvasTex(cv(256, 256, (g) => { const q = g.createRadialGradient(112, 120, 20, 112, 120, 190); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.55, 'rgba(255,255,255,.92)'); q.addColorStop(1, 'rgba(255,255,255,.35)'); g.fillStyle = q; g.fillRect(0, 0, 256, 256); })); veil = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: vt, transparent: true, opacity: 0, depthWrite: false, fog: false, toneMapped: false })); veil.material.color = pal.fog; veil.renderOrder = 4; ordG.add(veil);
  counter = trayCloud.clone(); ordG.add(counter); const cm = (o) => cloudMat({ near: 900, far: 999, bq: '2.2', ...o }); bubble = new THREE.Mesh(candyGeos[0], cm()); ordG.add(bubble); const pg = tinted(_eyeG, 0xffffff); for (let i = 0; i < 2; i++) { const m = new THREE.Mesh(pg, bubble.material); puffs.push(m); ordG.add(m); }
  for (let i = 0; i < 5; i++) { const d = mesh(dishes[i].geometry, matGlaze, false); oDish.push(d); ordG.add(d); const c = new THREE.Mesh(candyGeos[i % candyGeos.length], cm({ cand: 1, tint: HUES[0] })); oCloud.push(c); ordG.add(c); } oPlate = mesh(dishes[0].geometry, matGlaze, false); ordG.add(oPlate); oPuff = new THREE.Mesh(rideGeos[0], cm()); ordG.add(oPuff);
  ringG = new THREE.Mesh(new THREE.TorusGeometry(1, .026, 10, 72), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false, fog: false, toneMapped: false })); ringG.renderOrder = 6; ordG.add(ringG); haloG = new THREE.Mesh(new THREE.TorusGeometry(1, .06, 12, 60), new THREE.MeshStandardMaterial({ color: 0xffd23f, emissive: 0xffb52e, emissiveIntensity: .5, roughness: .3, transparent: true, opacity: 0, depthWrite: false })); haloG.renderOrder = 6; ordG.add(haloG);
  askB = new THREE.Mesh(candyGeos[0], cloudMat({ near: 90, far: 260, amt: .2, bq: '2.2' })); askB.visible = false; actors.add(askB);
}
const DISH_HUE = HUES.map((c) => new THREE.Color(c.r ** 1.7, c.g ** 1.7, c.b ** 1.7)); // お皿の雲は、クリームと見くらべやすいように すこし濃く
const _cm = new THREE.Matrix4(), _cs = new THREE.Matrix4(), _cc = new THREE.Color();
function drawCup(M, c) { // c = {cloud, top, top2, sw, ts, t2}
  cupF.add(0, M); if (c.cloud >= 0 && c.sw > .02) { _cs.compose(_a.set(0, .335, 0), _q.set(0, 0, 0, 1), _s.set(c.sw, c.sw * (c.sy ?? 1), c.sw)); swF.add(0, _cs.premultiply(M), _cc.copy(HUES[c.cloud])); }
  const put = (k, ts, x, y, z, r) => { if (k < 0 || !(ts > .02)) return; const D = DECOS[k], s = D.s * 1.42 * ts; _cs.compose(_a.set(x, y + (D.up ? 0 : s * .44), z), _q.setFromEuler(_eu.set(r ? .5 : .06, 0, r || 0)), _s.set(s, s, s)); field.add(k, _cs.premultiply(M)); }; put(c.top, c.ts, c.top2 >= 0 ? .06 : 0, .335 + .52 * Math.min(1, c.sw || 1), 0, 0); put(c.top2, (c.t2 ?? 1) * .72, -.27, .50, .36, .22);
}
const full = (o, e = {}) => ({ cloud: o.cloud, top: o.top, top2: o.top2, sw: 1, ts: 1, t2: 1, ...e });
const oK = () => 2 * OD * Math.tan(camera.fov * Math.PI / 360) / H; // 1画素の長さ
function oL(x, y, z, out) { const k = oK() * (OD - z) / OD; return out.set((x - W / 2) * k, -(y - H / 2) * k, -OD + z); } // 画面の場所 → カメラから見た場所
const oW = (x, y, z = 0) => oL(x, y, z, V3()).applyMatrix4(camera.matrixWorld);
function guestSpot(out) { const p = Ord.px('guest'); return out.copy(oW(p.x, H * .70 + (1 - Ord.a) * 0, -.35)); }

// ── さわる ──
function optHit(x, y) { let b = null, bd = 9; const n = Ord.live().length, r = Math.min(oc() * .66, (Ord.sp || oc()) * .5); for (const o of Ord.opts) { if (o.st !== 'on') continue; const d = Math.hypot(o.x - x, (o.y - y) * .92) / r; if (d < bd) { bd = d; b = o; } } return { o: b, d: bd, n }; }
const oBase = () => oc() * .98; // お皿の、もとの吸いつく範囲
function giveDist(x, y) { const c = oBase(), p = Ord.px('plate'), g = Ord.px('guest'); return Math.min(Math.hypot(x - p.x, y - p.y) / c, Math.hypot(x - g.x, (y - g.y) * .75) / (c * 1.15), Math.hypot(x - Ord.px('bubble').x, y - Ord.px('bubble').y) / (c * 1.1)); } // お皿・お客・ふきだしの絵、どこで放しても とどく
function again() { const q = Ord.q; Ord.bub.v += 4; Ord.partV = 1; q.a.setMood('happy', .8); q.bob.v += 1.6; Snd.voice(q.a.voice[0], q.a.voice[1], .6); } // もういちど、ほしい物を見せる
function ordZone(x, y) { // 窓口で さわった物の名前
  const O = Ord, h = optHit(x, y); if (h.o && h.d <= 1) return { kind: 'odish', o: h.o, over: false }; const c = oc(), b = O.px('bubble'), p = O.px('plate'), g = O.px('guest'), k = O.px('back');
  if (Math.hypot((x - b.x) * .8, y - b.y) < c * .95) return { kind: 'obubble' }; if (Math.hypot(x - p.x, y - p.y) < c * .85) return { kind: 'oplate' }; if (Math.hypot(x - g.x, (y - g.y) * .8) < c * 1.25) return { kind: 'oguest' }; if (h.o && h.d < Sup.range()) return { kind: 'odish', o: h.o, over: true }; if (h.o && h.d < 1.9) return { kind: 'onear', o: h.o }; if (x > W * .72 && y < H * .66) return { kind: 'oback' }; return { kind: 'omist' };
}
function ordDown(p) {
  const O = Ord, h = ordZone(p.x, p.y), demo = p.id === 'demo'; p.mode = 'ord'; O.idle = demo ? O.idle : 0; O.tk = h.kind;
  if (h.kind === 'odish' && O.st === 'pick' && O.busy <= 0) { p.o = h.o; p.over = h.over; h.o.st = 'hold'; h.o.s.v += 3; Snd.pop(h.o.j); return; }
  if (h.kind === 'onear' && O.st === 'pick' && O.busy <= 0 && !demo) { h.o.s.v += 5; h.o.hv = 3; Snd.boing(); if (pointers.size === 1) { p.near = 1; p.t0 = time; } return; } // おしい所に さわった（数えるのは 指をはなした時。のせたままの手のひらは 数えない）
  if (h.kind === 'obubble' || h.kind === 'oguest') { again(); return; } if (h.kind === 'oplate') { O.plate.v += 4; O.ringT = 1.2; Snd.glass(2); fx.burst(oW(p.x, p.y, .6), 6, { types: [1], v: .7, size: .5, g: 0 }); return; }
  if (h.kind === 'oback' && O.st === 'pick' && O.t > .8 && O.busy <= 0) { if (O.backT > 0) { p.back = 1; Snd.pop(0); return; } if (demo) return; O.backT = 5; Game.layers.forEach((l) => (l.sq.v += 5 * Math.exp(-(Game.layers.length - 1 - l.i) * .2))); fx.burst(oW(p.x, p.y, .4), 10, { types: [1, 2], v: 1.2, size: .7, g: 0 }); Snd.glass(4); return; } /* 1回目は ケーキが とばりの向こうで はずんで見える。もう1回で もどる */ fx.burst(oW(p.x, p.y, .4), 7, { types: [0, 1], v: .8, size: .55, g: 0 }); Snd.poof();
}
function ordMove(p) { if (p.back && p.far > 40) p.back = 0; const o = p.o; if (!o || o.st !== 'hold') return; if (p.far > 14) { o.drag = 1; o.tx = p.x; o.ty = p.y - oc() * .16; } Ord.idle = 0; }
function ordUp(p) {
  const O = Ord, o = p.o, demo = p.id === 'demo'; if (p.near) { if (!p.cancel && !pointers.size && (time - p.t0 < .7 || p.far > 60) && O.st === 'pick' && O.busy <= 0) Sup.stumble('offset'); return; } if (p.back) { if (O.on && O.st === 'pick' && O.busy <= 0) laterOrder(); return; } if (!o || o.st !== 'hold') return; p.o = null; const back = () => { o.st = 'on'; o.drag = 0; o.s.v += 3; }; if (!O.opts.includes(o)) return; if (!O.on || O.st !== 'pick' || O.busy > 0) { back(); return; } // べつの指が 先にわたしていたら、もどすだけ
  if (p.cancel) { back(); return; } if (!o.drag || p.far < oc() * .62) { offer(o, p.over, demo); return; } if (Math.hypot(p.x - o.hx, p.y - o.hy) < oc() * .8) { back(); Snd.pop(0); if (!demo) Sup.rec('cancel'); return; } // 気がついて 元のお皿へ もどした // タップ（指が すこし すべっても タップ）
  const d = giveDist(p.x, p.y); if (d < Sup.range()) { offer(o, p.over || d > 1, demo); return; } back(); Snd.boing(); if (demo) return; if (d < 2.6 && (o.hy - p.y) > (o.hy - O.px('plate').y) * .3) { O.ringT = 1.6; Sup.stumble('offset'); } else Sup.rec('cancel');
}
function offer(o, over, demo) { const O = Ord; o.st = 'give'; o.t = 0; o.fx = o.x; o.fy = o.y; o.drag = 0; O.busy = 9; if (demo) O.hand = true; else { O.mine = true; Sup.rec('give', { ok: o.ok ? 1 : 0 }); } if (o.ok) { if (!demo) Sup.right(over); else if (O.mine) Sup.as = true; } else o.bad = 1; Snd.pop(3); }
function handOver(o) { // お皿に のった
  const O = Ord, q = O.q, pp = O.px('plate'), at = oW(pp.x, pp.y - oc() * .35, .7); O.plate.v += 6;
  if (o.ok) { const s = O.steps()[O.i]; O.made[s] = o.v; O.made[s === 'cloud' ? 'sv' : s === 'top' ? 'tv' : 't2v'] = 1; if (s === 'cloud') { O.made.sw = .3; O.sw = new Spring(.3, 150, 9); } else O.pt = { s, k: new Spring(.4, 200, 10) }; o.st = 'gone'; Snd.yes(O.i); fx.burst(at, 12, { types: [1, 1, 2], v: 1.2, size: .7, g: .2, colors: [0xffffff, 0xfff0a8, 0xff9ec4] }); q.a.setMood('joy', 1); q.bob.v += 2; q.cheer = .5; O.hint = 0; O.st = 'fill'; O.t = 0; O.busy = 9; return; }
  o.st = 'hopoff'; o.t = 0; O.tilt = 1; q.a.setMood('smile'); Snd.boing(); again(); fx.burst(at, 5, { types: [0], v: .9, size: .6, g: .3 }); // ちがう物は、ぴょんと はねて 大きなケーキや ボウルへ
}
function toCakeOrBowl(o) { // ちがった物も むだにならない：飾りは大きなケーキへ、雲はボウルへ
  const g = Game, w = oW(o.x, o.y, .5); if (o.kind === 'top') { const s = autoSpot(); if (s) addDeco(o.v, s, w, oc() * oK() * .7); else fx.burst(w, 8, { types: [1], v: 1 }); return; } const c = new Candy(o.v, BOWL.x, BOWL.y + 3, w); c.s.x = .6; if (g.q.length < QMAX - 1) { c.st = 'bowl'; c.bt = 0; c.bd = .85; c.from = w.clone(); } else { const s = findSpot(.6 * zf(), null); c.hx = s.x; c.hy = s.y; } g.clouds.push(c);
}
function doneOrder() { // できた！ お客に わたして、おれいに 島の雲を ひとちぎり もらう
  const O = Ord, q = O.q, o = O.gift; O.st = 'thanks'; O.t = 0; O.gave = 0; if (O.hand) Sup.as = true; Sup.finish(O.hand && !O.mine); q.a.setMood('joy', 3); q.a.jump(3); later(.55, () => { q.a.jump(2.2); q.bob.v += 1.5; }); q.cheer = 1.6; Snd.thanks(); baker.cheer = 1.4; baker.a.setMood('joy', 2); baker.hs.v += 4; const p = O.px('plate'); fx.burst(oW(p.x, p.y - oc() * .3, .8), 16, { types: [2, 1, 3], v: 1.7, size: .8, g: .4, colors: [0xff9ec4, 0xffe08a, 0xffffff, 0xbfe0ff] }); later(.5, () => { if (Game.phase === 'make') hello(q, 4); }); O.cupT = 0; O.gift = o;
}
function islandCloud(q) { const k = ISLES.indexOf(q.isl), s = findSpot(.6 * zf(), null), from = V3(q.p.x, q.p.y, q.p.z), c = new Candy(ISL_HUE[k], s.x, s.y, from, 3 + k); c.s.x = .25; c.v.set(rr(-1, 1), 3.4, -2); Game.clouds.push(c); fx.burst(from, 12, { types: [0, 0, 1], v: 1.3, size: .9, colors: [HUES[ISL_HUE[k]], 0xffffff], g: 0 }); Snd.poof(); Snd.notice(k); q.isl.gl = 1; q.ride && (q.bob.v -= 3); }

// ── まいコマ ──
function updateOrder(dt, time) {
  const O = Ord, g = Game, c = oc(), k = oK(); O.a = damp(O.a, O.on ? 1 : 0, O.on ? 4.2 : 5, dt); if (!O.on && O.a < .012) O.a = 0; const A = O.a, cw = camera.matrixWorld;
  // 遠くの席の ふきだし雲
  swF.im[0].material.color.setRGB(1 + .5 * pal.night, 1 + .66 * pal.night, 1); // 夜の むらさきの光で クリームの色が かわって見えないように
  const w = askOf(); if (!w && !O.on && g.phase === 'make' && g.guests.some((q) => q.st === 'sit' && !q.cup && q.gift === null)) { O.wait -= dt; if (O.wait <= 0) { askNext(); O.wait = 4; } } if (g.phase !== 'make') { if (O.on) closeOrder(); for (const q of g.guests) if (q.order) q.order = null; }
  askB.visible = !!(w && w.st === 'sit' && A < .5); if (askB.visible) { w.askT += dt; const s = Math.max(.001, w.askS.step(1, dt)) * zf() * .92 * (1 - A * 2), p = askPos(w, V3()), hop = Math.abs(Math.sin(w.askT * 2.4)) * .05 * (Math.sin(w.askT * .8) > 0 ? 1 : .2); p.y += hop; askB.position.copy(p); askB.scale.set(.80 * s, .88 * s, .42 * s); _cm.compose(_c.set(p.x, p.y - .46 * s, p.z + .34 * s), _q.setFromEuler(_eu.set(.12, Math.sin(time * 1.1) * .3, 0)), _s.set(.66 * s, .66 * s, .66 * s)); drawCup(_cm, full(w.order)); for (let i = 0; i < 2; i++) { const u = .25 + i * .3; if (rnd() < dt * 5) fx.add(V3(lerp(w.p.x, p.x, u), lerp(w.p.y + 1.1, p.y - .2, u), p.z - .2), V3(0, .15, 0), { type: 0, size: .16 + i * .08, life: .6, g: 0, a: .9 }); } }
  ordG.visible = A > .004; if (!ordG.visible) { if (!O.on && O.q) { O.q = null; O.opts = []; } return; }
  if (O.busy > 5 && O.st === 'pick' && !O.opts.some((p) => p.st === 'give' || p.st === 'hopoff')) O.busy = 0;
  O.t += dt; O.busy = O.busy > 5 ? O.busy : Math.max(0, O.busy - dt); O.ringT = Math.max(0, (O.ringT ?? 0) - dt); O.backT = Math.max(0, (O.backT ?? 0) - dt); O.tilt = damp(O.tilt, 0, 1.6, dt); const q = O.q, o = q.order || O.gift, sink = (1 - A) * H * .42, pos = V3();
  if (O.st === 'in' && O.t > .75) { O.st = 'pick'; O.t = 0; newStep(); }
  if (O.st === 'fill' && O.t > .62) { O.i++; if (O.i >= O.steps().length) { O.i--; doneOrder(); } else { O.st = 'pick'; O.t = 0; newStep(); } }
  if (O.st === 'thanks') { O.cupT = Math.min(1, O.cupT + dt / .75); if (O.cupT >= 1 && !q.cup) { q.cup = full(O.gift); q.order = null; q.bob.v += 2; } if (O.t > 1.15 && !O.gave) { O.gave = 1; islandCloud(q); } if (O.t > 2.1) { closeOrder(); O.wait = rr(3.5, 5); g.idle = Math.min(g.idle, 1); } }
  if (O.st === 'pick' && !pointers.size) { O.idle += dt; if (O.idle > 5) { O.idle = 0; Sup.rec('call'); again(); } } // さわっていないときは、声をかけるだけ
  // とばり・カウンター
  const vz = 10.6, vk = 2 * vz * Math.tan(camera.fov * Math.PI / 360); veil.position.set(0, 0, -vz); veil.scale.set(vk * W / H * 1.02, vk * 1.02, 1); O.peek = damp(O.peek ?? 0, O.backT > 0 ? 1 : 0, 6, dt); veil.material.opacity = A * (.66 - .24 * O.peek); const n = O.live().length || LV[o ? o.lv : 0].n, sp = O.sp = Math.min(c * 1.42, W * .86 / Math.max(n, 3)), wide = damp(O.wide || sp * n, sp * n, 6, dt); O.wide = wide; oL(W * .5, H - c * .80 + sink, 0, pos); counter.position.copy(pos); counter.scale.set(Math.max(wide, c * 3.4) * k / 5.4, c * k * 1.16, c * k * 1.1);
  // えらぶ物
  let j = 0; oDish.forEach((d) => (d.visible = false)); oCloud.forEach((d) => (d.visible = false)); O.opts = O.opts.filter((p) => p.st !== 'gone' && p.st !== 'end');
  for (const p of O.opts) {
    if (p.st === 'hold' && ![...pointers.values()].some((f) => f.o === p)) { p.st = 'on'; p.drag = 0; } // 指をはなした知らせが 届かなかったとき
    if (p.st !== 'cut') { const hx = W * .5 + (j - (n - 1) / 2) * sp, hy = H - c * .80; j++; p.hx = O.set || p.hx === undefined || p.d > 0 ? hx : damp(p.hx, hx, 7, dt); p.hy = hy; } if (p.d > 0) { p.d -= dt; p.x = p.hx; p.y = p.hy; if (p.d <= 0) Snd.pop(p.j); continue; }
    if (p.hv || p.hop) { p.hop += p.hv * dt; p.hv -= 20 * dt; if (p.hop <= 0) { p.hop = 0; p.hv = 0; } } const s = Math.max(.001, p.s.step(1, dt)); let z = .25, sz = 1, rot = Math.sin(time * .9 + p.j) * .25;
    if (p.st === 'on' || p.st === 'hold') { const tx = p.drag ? p.tx : p.hx, ty = p.drag ? p.ty : p.hy, r = p.drag ? 26 : 12; p.x = damp(p.x, tx, r, dt); p.y = damp(p.y, ty, r, dt); if (p.drag) { z = .9; sz = 1.12; if (rnd() < dt * 12) fx.add(oW(p.x, p.y, .7), V3(0, -.1, 0), { type: 1, size: .12, life: .5, color: 0xfff0a8, g: 0 }); } if (O.hint && p.ok && p.st === 'on') { p.hintT = (p.hintT ?? .3) - dt; if (p.hintT <= 0) { p.hintT = 1.5; p.hv = 2.6; hintTrail(p); } } }
    else if (p.st === 'give') { p.t += dt / .36; const u = Math.min(1, p.t), e = sstep(0, 1, u), t = O.px('plate'); p.x = lerp(p.fx, t.x, e); p.y = lerp(p.fy, t.y - c * .62, e) - Math.sin(u * Math.PI) * c * .55; z = .8; rot = (1 - u) * 3; if (u >= 1) handOver(p); }
    else if (p.st === 'hopoff') { p.t += dt / .55; const u = p.t, t = O.px('plate'); z = 1; p.x = t.x + u * c * 1.3; p.y = t.y - c * .62 - Math.sin(Math.min(1, u) * Math.PI) * c * .9 + u * c * .1; rot = u * 5; if (u >= 1) { toCakeOrBowl(p); p.st = 'on'; p.bad = 0; p.x = p.hx; p.y = p.hy; p.s.x = 0; p.s.v = 2; O.busy = .15; Sup.stumble('miss'); } }
    else if (p.st === 'cut') { p.t += dt / .5; if (p.t > 0) { const u = p.t; z = .7; p.y = p.fy - Math.sin(Math.min(1, u) * Math.PI * .75) * c * 1.5; p.x = p.fx + u * c * .7; rot = u * 6; if (u >= 1) { toCakeOrBowl(p); p.st = 'end'; continue; } } }
    const y = p.y - p.hop * c + (p.drag ? 0 : sink), D = p.kind === 'top' ? DECOS[p.v] : null; if (D) { const S = c * k * (D.up ? .84 : .80) * s * sz; oL(p.x, y - (D.up ? -.30 : .04) * c, z, pos); _m4.compose(pos, _q.setFromEuler(_eu.set(.16, rot, 0)), _s.set(S, S, S)).premultiply(cw); field.add(p.v, _m4); if (D.flame) { _M2.copy(_m4).multiply(_M4F); _M2.decompose(_P2, _Q2, _S2); flames.add(_P2, _S2.x, time); } }
    else { const m = oCloud[p.m]; m.visible = true; oL(p.x, y, z, m.position); m.scale.setScalar(c * k * .60 * s * sz); m.rotation.set(0, 0, Math.sin(time * 1.4 + p.j) * .05); m.material.uniforms.tc.value.copy(DISH_HUE[p.v]); m.material.uniforms.gl.value = p.drag ? .3 : 0; }
    if (p.st !== 'cut') { const d = oDish[p.m]; d.visible = true; oL(p.hx, p.hy + sink + c * .38, .1, d.position); d.scale.setScalar(c * k * 1.12 * Math.min(1, s)); d.rotation.x = .16; if (O.hint && p.ok) { haloG.position.copy(d.position); haloG.position.y += c * k * .06; haloG.rotation.x = -Math.PI / 2 + .3; haloG.scale.setScalar(c * k * (.60 + .03 * Math.sin(time * 5))); O.halo = 1; } }
  }
  O.set = 0; haloG.material.opacity = damp(haloG.material.opacity, O.hint && O.st === 'pick' ? 1 : 0, 6, dt); haloG.visible = haloG.material.opacity > .02;
  // つくっているカップケーキ（お皿）
  const pp = O.px('plate'), pl = O.plate.step(A, dt), py = pp.y + sink * .8; oL(pp.x, py + c * .42, 0, oPlate.position); oPlate.scale.setScalar(c * k * 1.75 * Math.max(.001, A)); oPlate.rotation.x = .2; oL(pp.x, py + c * .86, -.1, oPuff.position); oPuff.position.y += Math.sin(time * 1.3) * .012; oPuff.scale.set(c * k * .86 * Math.max(.001, A), c * k * .62 * Math.max(.001, A), c * k * .7); const Md = O.made; if (O.sw) { Md.sw = O.sw.step(1, dt); Md.sy = 1 + (1 - Md.sw) * .8; } if (O.pt) { const v = O.pt.k.step(1, dt); Md[O.pt.s === 'top' ? 'ts' : 't2'] = v; }
  if (!(O.st === 'thanks' || O.st === 'out') || (O.st === 'thanks' && O.cupT < 1)) { const S = c * k * 1.24 * Math.max(.001, pl); oL(pp.x, py + c * .44, .28, pos); if (O.st === 'thanks') { const u = sstep(0, 1, O.cupT), P = paw(q, V3()), a = V3().copy(pos).applyMatrix4(cw); a.lerp(P, u); a.y += Math.sin(u * Math.PI) * .7; const s2 = lerp(S, cupS(q), u); _cm.compose(a, _q.setFromEuler(_eu.set(0, u * TAU, 0)), _s.set(s2, s2, s2)); } else _cm.compose(pos, _q.setFromEuler(_eu.set(.16, Math.sin(time * .8) * .12, 0)), _s.set(S * (2 - pl), S * pl, S * (2 - pl))).premultiply(cw); drawCup(_cm, Md); }
  { const R = Sup.range(), show = (O.st === 'pick' && (O.ringT > 0 || O.opts.some((p) => p.drag))) ? 1 : 0; O.R = damp(O.R ?? 1, R, 5, dt); ringG.material.opacity = damp(ringG.material.opacity, show * .95, 7, dt); ringG.visible = ringG.material.opacity > .02; oL(pp.x, pp.y, .05, ringG.position); ringG.scale.setScalar(oBase() * k * O.R * (1 + .02 * Math.sin(time * 4))); }
  // ふきだし雲：ほしい物
  const bp = O.px('bubble'), b = Math.max(.001, O.bub.step(O.st === 'thanks' || !O.on ? 0 : 1, dt)); bubble.visible = b > .02; oL(bp.x, bp.y, -.2, bubble.position); bubble.scale.set(c * k * 1.62 * b, c * k * 1.62 * b, c * k * .7 * b); bubble.position.y += Math.sin(time * 1.6) * .02; const gp = O.px('guest'); puffs.forEach((m, i) => { const u = .52 + i * .24; m.visible = bubble.visible; oL(lerp(gp.x, bp.x, u), lerp(gp.y - c * 1.1, bp.y + c * .25, u) + Math.sin(time * 2 + i) * 3, -.1, m.position); m.scale.setScalar(c * k * (.10 + i * .05) * b); });
  if (bubble.visible && o) { O.partV = damp(O.partV ?? 0, 0, 1.1, dt); const st = O.on ? O.steps()[O.i] : 'top', W1 = (O.hint ? .26 : .07) + O.partV * .16, pu = 1 + W1 * (.5 + .5 * Math.sin(time * (O.hint ? 5.5 : 3.2))), e = {}; if (O.st === 'pick' || O.st === 'in') e[st === 'cloud' ? 'sw' : st === 'top' ? 'ts' : 't2'] = st === 'cloud' ? 1 + (pu - 1) * .6 : pu; const S = c * k * 1.10 * b; oL(bp.x, bp.y + c * .62, .42, pos); _cm.compose(pos, _q.setFromEuler(_eu.set(.14, Math.sin(time * .9) * .22, 0)), _s.set(S, S, S)).premultiply(cw); drawCup(_cm, full(o, e)); }
}
function hintTrail(p) { const b = Ord.px('bubble'), n = 11; for (let i = 0; i < n; i++) later(i * .045, () => { if (!Ord.on || !Ord.hint) return; const u = i / (n - 1), x = lerp(b.x, p.hx, sstep(0, 1, u)), y = lerp(b.y + oc() * .5, p.hy - oc() * .3, u); fx.add(oW(x, y, 1), V3(0, -.05, 0), { type: 1, size: .2 + .1 * Math.sin(u * Math.PI), life: .8, color: pick([0xffd45e, 0xffe89a, 0xffffff]), g: 0 }); }); later(.55, () => { if (Ord.on && Ord.hint) Snd.note(7, .03); }); }
// お客の手もと（ひざの上の カップケーキ）
const cupS = (q) => .50 * (q.ok ?? 1) * (q.grow.x ?? 1);
function paw(q, out) { q.a.pawLocal(1, out).multiplyScalar(q.ok ?? 1).applyEuler(q.a.root.rotation).add(q.a.pos); out.y -= .10 * (q.ok ?? 1); out.z += .16; return out; }
function drawGuestCup(q, time) { if (!q.cup || q.eat > 0) return; const s = cupS(q); paw(q, _c); _cm.compose(_c, _q.setFromEuler(_eu.set(.1, Math.sin(time * 1.3 + q.ph) * .2, 0)), _s.set(s, s, s)); drawCup(_cm, q.cup); }
function planOrderDemo(S, at) { // 見本の手：ただしい物を お皿まで はこんで見せる
  const O = Ord, o = O.opts.find((p) => p.ok && p.st === 'on'); if (O.st !== 'pick' || O.busy > 0 || !o || o.d > 0) return false; const b = O.px('bubble'); at(() => ({ x: b.x + oc() * .2, y: b.y + oc() * .5 }), .7, 0, 0); at(() => ({ x: o.hx, y: o.hy }), .8, 0); at(() => ({ x: o.hx, y: o.hy - 4 }), .2, 1); at(() => O.px('plate'), .85, 1); at(() => ({ x: O.px('plate').x + 10, y: O.px('plate').y + 14 }), .25, 0); return true;
}
