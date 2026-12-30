// 指の役を決める：タップ／カメラ（回す・ずらす・つまむ）／物をつかむ。
// DOM も3Dもゲームも知らない。受け口 h と時計 now を渡して使う。
//
// h.pick(x, y)        触れた瞬間に、そこにある物を返す（タップで使う）。hit が真なら物、偽なら地面など
// h.grabbable(x, y)   触れた瞬間に、つかめる物を返す。なければ null
// h.tap(物)           タップが決まった
// h.orbit / h.pan(dx, dy)、h.pinch(倍率, dx, dy)   カメラ
// h.grab(物, x, y) → 真なら成立、h.carry(x, y)、h.drop(理由)   物をつかむ・運ぶ・離す。理由が 'tap' なら、すぐあとに h.tap が来る

// h.size() → [幅, 高さ]   画面の大きさ（省くと、画面の端を特別扱いしない）

export const DEFAULTS = {
  slop: { touch: 24, pen: 12, mouse: 5 }, // これより離れたらドラッグ（CSSピクセル）
  rest: 2000,       // これより長く止まっている指は「置いた手」。タップにも、つまむ相手にもしない（ミリ秒）
  restEdge: 500,    // 画面の端では、これだけで「置いた手」とみなす（ミリ秒）
  edge: 0.1,        // 端とみなす幅。画面の短い辺に対する割合
  recent: 400,      // 置いた手は、直前のこの間に動いた量だけで見る。長く触れているうちに少しずつずれても、動かしたとはみなさない（ミリ秒）
  partner: 0.45,    // もう1本の指が、閾値のこの割合より動いていれば、つまむ相手とみなす
  together: 160,    // これより短い間に、
  near: 200,        // これより近くに触れた指は、同じ手のひとまとまりのタップ（ミリ秒、CSSピクセル）
  flick: 500,       // 物をつかんでも、閾値の2倍より動かさず、触れてからこれより早く離したら、タップとして扱う（ミリ秒）
  settle: 250,      // つまんだあと、残りの指の動きを無視する間。指は同時には離れない（ミリ秒）
  stale: 4000,      // 次の指が触れたとき、役を持ったままこれより長く動きのない指は、もう離れたとみなす（ミリ秒）
};

export class Gesture {
  constructor(h, opt = {}, now = () => performance.now()) {
    this.h = h; this.now = now;
    this.opt = { ...DEFAULTS, ...opt, slop: { ...DEFAULTS.slop, ...(opt.slop || {}) } };
    this.f = new Map(); // 触れている指。触れた順に並ぶ
    this.mode = 'idle'; // idle / wait / orbit / pan / pinch / grab
    this.own = [];      // いまの役を持つ指
    this.last = null;   // いちばん新しい「ひとまとまり」
  }

  slopOf(f) { return this.opt.slop[f.type] ?? this.opt.slop.touch; }
  restOf(f) { return f.edge ? this.opt.restEdge : this.opt.rest; }

  // つかんでいるが、まだ「すべったタップ」かもしれない
  flicky(f = this.own[0]) { return this.mode === 'grab' && this.now() - f.t <= this.opt.flick && f.far <= this.slopOf(f) * 2; }
  // 置いた手になった指の出発点を、少し前の位置へ進める
  ease(f, t) { const l = f.trail; while (l.length > 1 && l[1][0] <= t - this.opt.recent) l.shift(); if (!f.moved && t - f.t > this.restOf(f)) { f.x0 = l[0][1]; f.y0 = l[0][2]; } }

  atEdge(x, y) { const z = this.h.size && this.h.size(); if (!z) return false; const m = this.opt.edge * Math.min(z[0], z[1]); return Math.min(x, y, z[0] - x, z[1] - y) < m; }

  // primary：ほかに触れている指がない、とブラウザーが言っている
  down(id, x, y, { type = 'touch', pan = false, primary = false } = {}) {
    const t = this.now();
    // 離した知らせが届かなかった指の記録を片づける。役を持ったまま長く動きのない指も外す（カメラを止めたままにしない）
    for (const o of [...this.f.values()]) if (o.id === id || (primary && o.type === type) || (this.own.includes(o) && t - o.seen > this.opt.stale)) this.cancel(o.id, 'lost');
    const f = { id, type, pan, t, seen: t, x, y, x0: x, y0: y, sx: x, sy: y, trail: [[t, x, y]], far: 0, calm: 0, edge: type === 'touch' && this.atEdge(x, y), moved: false, mute: false, group: null };
    if (this.mode === 'idle' || this.mode === 'wait') {
      const g = this.last;
      if (!g || t - g.t >= this.opt.together || Math.hypot(x - g.x, y - g.y) > this.opt.near) this.last = { t, x, y, done: false, first: null };
      f.group = this.last; // 先の指がもう離れていても、ほぼ同時に近くへ触れたなら同じまとまり
      f.what = this.h.pick(x, y); f.thing = pan ? null : this.h.grabbable(x, y);
      if (!f.group.first || (!f.group.first.hit && f.what && f.what.hit)) f.group.first = f.what; // まとまりの中では、物に触れた指を優先
      this.mode = 'wait';
    } else f.mute = true; // ドラッグの途中に触れた指はタップにしない
    this.f.set(id, f);
  }

  move(id, x, y) {
    const f = this.f.get(id); if (!f || f.dead) return;
    f.seen = this.now(); f.far = Math.max(f.far, Math.hypot(x - f.sx, y - f.sy));
    const dx = x - f.x, dy = y - f.y, m = this.mode;
    if (m === 'pinch' && this.own.includes(f)) {
      const o = this.own[0] === f ? this.own[1] : this.own[0], a = Math.hypot(f.x - o.x, f.y - o.y); f.x = x; f.y = y;
      const b = Math.hypot(x - o.x, y - o.y); this.h.pinch(a > 8 && b > 8 ? a / b : 1, dx / 2, dy / 2); return;
    }
    f.x = x; f.y = y; if (f.seen < f.calm) return this.origin(f);
    if (this.own[0] === f) { if (m === 'grab') this.h.carry(x, y); else if (m === 'pan') this.h.pan(dx, dy); else this.h.orbit(dx, dy); return; }
    if (!f.moved) { f.trail.push([f.seen, x, y]); this.ease(f, f.seen); f.moved = Math.hypot(x - f.x0, y - f.y0) > this.slopOf(f) || f.far > this.slopOf(f) * 2; /* ゆっくりでも、触れた所から大きく離れたら動かしている */ }
    if (!f.moved) return;
    if (m === 'wait') this.decide(f);
    else if (m === 'orbit') this.pinch(this.own[0], f); // 回している途中で、別の指もはっきり動いた
  }

  // 待ちの間に、指 f が閾値を超えた。役を決める
  decide(f) {
    let o = null; for (const q of this.f.values()) if (q !== f && !q.dead) { this.ease(q, this.now()); o = q; } // いちばん後に触れた、ほかの指
    // 触れた時刻が近いか、相手も動いているなら、2本で1つの操作。相手が前から止まっているなら、置いた手
    if (o && (Math.abs(f.t - o.t) < this.restOf(o) || Math.hypot(o.x - o.x0, o.y - o.y0) > this.slopOf(o) * this.opt.partner)) return this.pinch(f, o);
    for (const q of this.f.values()) if (q !== f) this.rest(q);
    if (f.pan) this.mode = 'pan';
    else if (f.thing && this.h.grab(f.thing, f.x0, f.y0)) { this.mode = 'grab'; this.own = [f]; this.h.carry(f.x, f.y); return; }
    else this.mode = 'orbit';
    this.own = [f]; const dx = f.x - f.x0, dy = f.y - f.y0; // 決まるまでに動いた分も足す
    if (this.mode === 'pan') this.h.pan(dx, dy); else this.h.orbit(dx, dy);
  }

  pinch(f, o) {
    this.mode = 'pinch'; const own = this.own.includes(f); this.own = [f, o];
    for (const q of this.f.values()) if (q !== f && q !== o) this.rest(q);
    const ax = own ? f.x : f.x0, ay = own ? f.y : f.y0; // すでに回していた指の分は、足し直さない
    const a = Math.hypot(ax - o.x0, ay - o.y0), b = Math.hypot(f.x - o.x, f.y - o.y);
    this.h.pinch(a > 8 && b > 8 ? a / b : 1, (f.x - ax + o.x - o.x0) / 2, (f.y - ay + o.y - o.y0) / 2);
  }

  // 指を「ここから数え直し・タップにはしない」に戻す
  origin(f) { f.x0 = f.sx = f.x; f.y0 = f.sy = f.y; f.far = 0; f.trail = [[this.now(), f.x, f.y]]; }
  rest(f) { this.origin(f); f.moved = false; f.mute = true; f.thing = null; }

  up(id, x, y) {
    const f = this.f.get(id); if (!f) return;
    if (x !== undefined && (x !== f.x || y !== f.y)) this.move(id, x, y); // 離した位置までの動きも数える
    this.f.delete(id); const held = this.now() - f.t;
    if (this.mode === 'wait' && !f.moved && !f.mute && held <= this.restOf(f) && !f.group.done) {
      f.group.done = true; for (const o of this.f.values()) if (f.t - o.t >= this.opt.restEdge) o.mute = true; // 先に触れていた指は、置いた手だった
      this.leave(f, 'up'); this.h.tap(f.group.first); return;
    }
    if (this.own[0] === f && this.flicky(f)) { this.leave(f, 'tap'); this.h.tap(f.group.first); return; } // すべったタップ
    this.leave(f, 'up');
  }

  cancel(id, why = 'cancel') { const f = this.f.get(id); if (!f) return; this.f.delete(id); this.leave(f, why); }
  reset(why = 'reset') { for (const id of [...this.f.keys()]) this.cancel(id, why); }

  // 物のほうがなくなった。残った指は、離れるまで何もしない（急にカメラが回り出さないように）
  gone() { if (this.mode !== 'grab') return; const f = this.own[0]; f.dead = true; this.leave(f, 'gone'); }

  // ただ1つの出口。どの理由で役が終わっても、ここを通る
  leave(f, why) {
    if (this.own.includes(f)) {
      const m = this.mode; this.own = []; this.mode = 'wait';
      for (const q of this.f.values()) { this.rest(q); if (m === 'pinch') q.calm = this.now() + this.opt.settle; }
      if (m === 'grab') this.h.drop(why);
    }
    if (!this.f.size) this.mode = 'idle';
  }
}
