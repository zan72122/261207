'use strict';
// 花の仕事：小さな花・すずらんの灯り・しずむきのこ・つるの飾り。
// 絵は resize() のあと1回だけ描いて使い回し、毎コマは置く・回す・伸ばすだけ。1つ1つが {y, draw(g)} を持つ「物」になっている。
globalThis.Flora = (() => {
  const { TAU, clamp, lerp, ease, back, rng, cv, hex, rgb, mix, col, shade, blob, ell, glow } = U;
  const MAX = 150, MAXBELL = 14, MAXPETAL = 240, KINDS = 5, COLORS = ['#ff9db0', '#ffb060', '#ffd45e', '#ffe9a8', '#a6e36a', '#ff8f5a', '#8fc8ff', '#ff7a6a', '#d0a6ff'];
  const GREEN = '#5c9a62', flowers = [], bells = [], mush = [], gone = [], petals = [], list = [], R = rng(2024);
  let T = 0, B = 0, hop = 0, bloomK = 0, bloomTo = 0, crowded = false, res = 1.3, serial = 0, sweepX = null, sweepT = -9, art = {}, warm = 0;
  const depth = y => clamp(lerp(.7, 1.1, (y - 600) / 330), .62, 1.18);

  // ---- 先に描いておく絵 ----
  function part(w, h, ox, oy, draw) { const c = cv(w * res, h * res), g = c.getContext('2d'); g.scale(res, res); g.translate(ox, oy); g.lineCap = g.lineJoin = 'round'; draw(g); return { c, w, h, ox, oy }; }
  const get = (key, make) => art[key] || (art[key] = make());
  const put = (g, p) => g.drawImage(p.c, -p.ox, -p.oy, p.w, p.h);
  // いまのパスを、上が明るく下が影の絵の具で塗る
  function paint(g, base, y0, y1, line = 1.5, up = .38, dn = -.3) { const q = g.createLinearGradient(0, y0, 0, y1); q.addColorStop(0, col(shade(base, up))); q.addColorStop(.5, col(base)); q.addColorStop(1, col(shade(base, dn))); g.fillStyle = q; g.fill(); if (line) { g.strokeStyle = col(shade(base, -.52), .7); g.lineWidth = line; g.stroke(); } }
  // 花びら1枚。中心から上へ r0→r1、幅 w、point で先をとがらせる
  function petal(g, a, r0, r1, w, c, point, line = 1.3) { g.save(); g.rotate(a); g.beginPath(); g.moveTo(0, -r0); const m = r0 + (r1 - r0) * .35; if (point) { g.bezierCurveTo(-w * 1.5, -m, -w * .75, -r1 * .82, 0, -r1); g.bezierCurveTo(w * .75, -r1 * .82, w * 1.5, -m, 0, -r0); } else { g.bezierCurveTo(-w * 1.05, -m, -w * 1.5, -r1, 0, -r1); g.bezierCurveTo(w * 1.5, -r1, w * 1.05, -m, 0, -r0); } const q = g.createLinearGradient(0, -r0, 0, -r1); q.addColorStop(0, col(shade(c, -.2))); q.addColorStop(.5, col(c)); q.addColorStop(1, col(shade(c, .42))); g.fillStyle = q; g.fill(); g.strokeStyle = col(shade(c, -.5), .55); g.lineWidth = line; g.stroke(); g.restore(); }
  const isGold = c => { const q = hex(c); return q[0] > 225 && q[1] > 165 && q[2] < 180; };
  function heart(g, x, y, r, c) { ell(g, x, y, r, r * .9); paint(g, isGold(c) ? '#e98a48' : '#ffd25a', y - r, y + r, 1.2); g.fillStyle = 'rgba(255,255,255,.55)'; ell(g, x - r * .3, y - r * .35, r * .32, r * .22); g.fill(); }
  // 花の頭。(0,0) は茎の先。kind：0 まるい花びら 1 チューリップ 2 星形 3 ぽんぽん 4 ひなぎく
  function head(g, kind, c) {
    const r = rng(kind * 7 + 3);
    if (kind === 1) { for (const s of [-1, 1]) { blob(g, [[s * 2, 2], [s * 12, -6], [s * 14, -18], [s * 11, -31], [s * 4, -22], [0, -12]]); paint(g, shade2(c, -.1), -31, 3); } blob(g, [[0, 3], [9, -4], [9, -16], [0, -29], [-9, -16], [-9, -4]]); paint(g, c, -29, 4); g.strokeStyle = col(shade(c, .6), .75); g.lineWidth = 2; g.beginPath(); g.moveTo(-4, -8); g.quadraticCurveTo(-5, -15, -2, -21); g.stroke(); return; }
    g.translate(0, -6); g.scale(1, .93);
    if (kind === 0) { for (let i = 0; i < 6; i++) petal(g, i * TAU / 6 + .15, 1, 17, 6.6, c); heart(g, 0, 0, 5.6, c); }
    if (kind === 2) { for (let i = 0; i < 5; i++) petal(g, i * TAU / 5, 0, 19.5, 8.2, c, true); g.strokeStyle = col(shade(c, .7), .8); g.lineWidth = 1.5; for (let i = 0; i < 5; i++) { const a = i * TAU / 5; g.beginPath(); g.moveTo(Math.sin(a) * 5, -Math.cos(a) * 5); g.lineTo(Math.sin(a) * 12, -Math.cos(a) * 12); g.stroke(); } heart(g, 0, 0, 4, c); }
    if (kind === 3) { for (const [n, rr, w, k] of [[13, 17, 3.6, -.2], [11, 13.4, 3.6, -.02], [8, 9.4, 3.4, .2], [5, 5.6, 3, .42]]) for (let i = 0; i < n; i++) petal(g, i * TAU / n + rr + r() * .1, 0, rr, w, shade2(c, k), false, 1); }
    if (kind === 4) { const p = shade2(c, .5); for (let i = 0; i < 12; i++) petal(g, i * TAU / 12, 2, 17.5, 2.9, p, false, 1.1); g.globalAlpha = .55; for (let i = 0; i < 12; i++) { const a = i * TAU / 12; g.strokeStyle = c; g.lineWidth = 2.6; g.beginPath(); g.moveTo(Math.sin(a) * 6, -Math.cos(a) * 6); g.lineTo(Math.sin(a) * 11, -Math.cos(a) * 11); g.stroke(); } g.globalAlpha = 1; heart(g, 0, 0, 6.4, c); }
  }
  const shade2 = (h, k) => '#' + shade(h, k).map(v => clamp(v | 0, 0, 255).toString(16).padStart(2, '0')).join('');
  const shadow = (g, x, y, rx, ry, a) => { g.save(); g.translate(x, y); g.scale(rx, ry); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, `rgba(44,24,78,${a})`); q.addColorStop(.5, `rgba(44,24,78,${a * .62})`); q.addColorStop(1, 'rgba(44,24,78,0)'); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); };
  // 灯った時の色：くすませずに、少し明るく鮮やかに
  const vivid = h => { const k = hex(h), m = (k[0] + k[1] + k[2]) / 3; return '#' + k.map(v => clamp(m + (v - m) * 1.25 + 26 | 0, 0, 255).toString(16).padStart(2, '0')).join(''); };
  const halo = (g, x, y, r, c, a) => { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, col(shade(c, .6), a)); q.addColorStop(.35, col(shade(c, .25), a * .55)); q.addColorStop(1, col(c, 0)); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); };
  // 後ろに足す光のにじみ。芯を白くしないので、重なっても色が残る
  const aura = c => get('a' + c, () => part(64, 64, 32, 32, g => { const k = hex(c), q = g.createRadialGradient(0, 0, 0, 0, 0, 32), d = mix(k, k.map(v => v * v / 255), .6); q.addColorStop(0, rgb(d, .8)); q.addColorStop(.4, rgb(d, .42)); q.addColorStop(.75, rgb(d, .1)); q.addColorStop(1, rgb(d, 0)); g.fillStyle = q; g.fillRect(-32, -32, 64, 64); }));
  const headArt = (k, c) => get('h' + k + c, () => part(48, 54, 24, 36, g => head(g, k, c)));
  const litArt = (k, c) => get('l' + k + c, () => part(48, 54, 24, 36, g => { g.save(); head(g, k, vivid(c)); g.restore(); g.globalCompositeOperation = 'source-atop'; const y = k === 1 ? -14 : -6, q = g.createRadialGradient(0, y, 0, 0, y, 23), w = mix(hex(vivid(c)), [255, 255, 255], .7); q.addColorStop(0, rgb(w, .5)); q.addColorStop(.45, rgb(w, .26)); q.addColorStop(1, col(vivid(c), .25)); g.fillStyle = q; g.fillRect(-24, -36, 48, 54); }));
  // 茎と葉。先は (TIP[v], -STEM[v])
  const STEM = [27, 33, 30], TIP = [2, -2, 1];
  const leaf = (g, x, y, a, l, w, c = GREEN) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-w, -l * .3, -w * .8, -l * .75, 0, -l); g.bezierCurveTo(w * .8, -l * .75, w, -l * .3, 0, 0); paint(g, c, -l, 0, 1.2, .3, -.3); g.strokeStyle = col(shade(c, .45), .6); g.lineWidth = 1; g.beginPath(); g.moveTo(0, -l * .12); g.lineTo(0, -l * .8); g.stroke(); g.restore(); };
  const stemArt = v => get('s' + v, () => part(52, 50, 26, 42, g => { const h = STEM[v], t = TIP[v]; shadow(g, 0, 1, 20, 6.4, .5); g.strokeStyle = col(shade(GREEN, -.5)); g.lineWidth = 4.4; const s = () => { g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-t * 3, -h * .5, t, -h); g.stroke(); }; s(); g.strokeStyle = col(shade(GREEN, .12)); g.lineWidth = 2.5; s(); leaf(g, 0, -2, [-.95, .85, -1.05][v], [19, 21, 17][v], 4.6); leaf(g, 0, -4, [.8, -1, .7][v], [15, 16, 19][v], 4); }));
  const seedArt = c => get('d' + c, () => part(44, 44, 22, 22, g => { halo(g, 0, 0, 21, c, .7); blob(g, [[0, -7], [4.6, 0], [3.4, 5], [0, 6.4], [-3.4, 5], [-4.6, 0]]); paint(g, shade2(c, -.12), -7, 7, 1.2); }));
  const petalArt = c => get('p' + c, () => part(18, 14, 9, 7, g => { g.beginPath(); g.moveTo(-7, 0); g.bezierCurveTo(-3, -6.5, 6, -6, 6.6, 0); g.bezierCurveTo(6, 6, -3, 6.5, -7, 0); paint(g, shade2(c, .15), -6, 6, .9); }));

  // ---- 舞う花びら（数に上限。使い終わった物を使い回す） ----
  function fling(x, y, color, n, up = 60, wind = 0) { for (let i = 0; i < n; i++) { let p = null; for (let j = 0; j < petals.length; j++) if (petals[j].life <= 0) { p = petals[j]; break; } if (!p) { if (petals.length >= MAXPETAL) return; petals.push(p = {}); } p.x = x + (R() - .5) * 14; p.y = y + (R() - .5) * 10; p.vx = (R() - .5) * 90 + wind; p.vy = -up * (.6 + R() * .9); p.a = R() * TAU; p.va = (R() - .5) * 6; p.ph = R() * TAU; p.s = .7 + R() * .5; p.life = p.max = 1.3 + R() * 1.1; p.art = petalArt(color); } }
  const air = { y: 5000, draw(g) { for (let i = 0; i < petals.length; i++) { const p = petals[i]; if (p.life <= 0) continue; g.save(); g.globalAlpha = Math.min(1, p.life * 2.2); g.translate(p.x, p.y); g.rotate(p.a); g.scale(p.s, p.s * (.35 + .65 * Math.abs(Math.cos(T * 4 + p.ph)))); put(g, p.art); g.restore(); } } };

  // ---- 小さな花 ----
  const LIFE = .85; // 種が落ちる → 芽が出る → 咲く、までの秒
  class Flower {
    constructor(x, y, color, size) { this.x = x; this.y = y; this.color = color; this.size = this.s = size; this.kind = (serial * 2 + (R() * 2 | 0)) % KINDS; this.v = serial++ % 3; this.flip = R() < .5 ? -1 : 1; this.ph = R() * TAU; this.w = .9 + R() * .22; this.age = 0; this.bend = 0; this.bv = 0; this.lit = 0; this.puff = 0; this.last = -9; this.out = -1; this.dim = 1; }
    get h() { return (STEM[this.v] + 8) * depth(this.y) * this.s * this.w; }
    update(dt) { this.age += dt; this.bv += (-this.bend * 95 - this.bv * 6.5) * dt; this.bend += this.bv * dt; if (this.lit > 0) this.lit = Math.max(0, this.lit - dt * 1.25); if (this.puff > 0) this.puff = Math.max(0, this.puff - dt * 1.7); if (this.s !== this.size) this.s = Math.abs(this.size - this.s) < .004 ? this.size : this.s + (this.size - this.s) * Math.min(1, dt * 9); }
    draw(g) {
      const a = this.age, k = depth(this.y) * this.s * this.w; let up = 1, op = 1;
      if (a < LIFE) { if (a < .2) { const u = a / .2; g.save(); g.translate(this.x, this.y - 78 * (1 - u * u) * k - 4); g.rotate(u * 3 * this.flip); put(g, seedArt(this.color)); g.restore(); return; } up = back((a - .2) / .32); op = a < .42 ? 0 : back((a - .42) / (LIFE - .42)); }
      let fade = 1; if (this.out >= 0) { fade = 1 - this.out; op *= fade; up *= .4 + .6 * fade; }
      const on = Math.max(this.lit, bloomK * (.12 + .42 * hop)), big = k * (1 + this.puff * .35 * Math.abs(Math.sin(this.puff * 6)) + bloomK * (.07 + .11 * hop));
      g.save(); g.translate(this.x, this.y); if (fade < 1) g.globalAlpha = fade; g.rotate(Math.sin(T * 1.15 + this.x * .009 + this.ph * .15) * .055 + Math.sin(B * Math.PI + this.ph) * .035 + this.bend); g.scale(big * this.flip, big * up); put(g, stemArt(this.v));
      if (op > .01) { const h = STEM[this.v]; g.translate(TIP[this.v], -h); g.rotate(this.bend * .7); g.scale(op, op / Math.max(.3, up) * (1 + hop * .05)); if (this.lit > .02) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = this.lit * fade * .6 * Math.max(.35, this.dim); g.drawImage(aura(this.color).c, -38, -46, 76, 76); g.globalCompositeOperation = 'source-over'; g.globalAlpha = fade; } if (on < .77 || fade < 1) put(g, headArt(this.kind, this.color)); if (on > .02) { g.globalAlpha = Math.min(1, on * 1.3) * fade; put(g, litArt(this.kind, this.color)); } }
      g.restore();
    }
    poke(vel = 1) { this.lit = 1; this.puff = 1; this.bv += (R() < .5 ? -1 : 1) * 3.4 * vel; }
  }
  // まわりの花の数に応じて、1本ぶんの光を弱める（密集しても、足した光の合計がほぼ一定で、白く飛ばない）
  function crowd() { crowded = false; for (let i = 0; i < flowers.length; i++) { const f = flowers[i]; let n = 0; for (let j = 0; j < flowers.length; j++) { const q = flowers[j], d = Math.hypot(q.x - f.x, (q.y - f.y) * 1.6); if (j !== i && d < 90) n += 1 - d / 90; } f.dim = 1 / (1 + n * .9); } }
  // 山場の光は、花ごとではなく地面に置く（動物より奥に描くので、足もとや楽器にかぶらない）
  function pools(g) { if (bloomK < .02) return; const a = bloomK * (.4 + .6 * hop); g.save(); g.globalCompositeOperation = 'lighter'; for (let i = 0; i < flowers.length; i++) { const f = flowers[i]; if (f.age < LIFE) continue; const w = 50 * depth(f.y) * f.s; g.globalAlpha = a * f.dim * .8; g.drawImage(aura(f.color).c, f.x - w, f.y - 14 - w * .62, w * 2, w * 1.24); } g.restore(); }
  function plant(x, y, color, size = 1) {
    if (flowers.length >= MAX) { let f = null, bd = 1e9; const half = MAX * .6; for (let i = 0; i < half; i++) { const q = flowers[i], d = Math.hypot(q.x - x, q.y - y) + (q.size - 1) * 400; if (d < bd) { bd = d; f = q; } } f.size = Math.min(1.3, f.size + .1 * size); f.lit = f.puff = 1; fling(f.x, f.y - f.h, f.color, 2); return f; }
    // ぴったり重なる時は、少しだけ横へずらす
    for (let n = 0; n < 7; n++) { let ok = true; for (let i = 0; i < flowers.length; i++) { const q = flowers[i]; if (Math.abs(q.x - x) < 17 && Math.abs(q.y - y) < 11) { ok = false; break; } } if (ok) break; x += Math.cos(n * 2.4 + 1) * 21; y = clamp(y + Math.sin(n * 2.4 + 1) * 11, 560, 985); }
    const f = new Flower(x, y, color, size); flowers.push(f); crowded = true; return f;
  }

  // ---- すずらんの灯り ----
  const LIT = [0, 0, 0], HANG = [[3, -68], [21, -66], [36, -53]]; // 3つの鈴がぶら下がる所
  const bellStem = () => get('bs', () => part(92, 92, 40, 82, g => { shadow(g, -2, 1, 36, 9, .55); leaf(g, -5, 0, -.62, 47, 10.5, '#4f9468'); const s = () => { g.beginPath(); g.moveTo(-5, 0); g.bezierCurveTo(-19, -32, -14, -66, 5, -71); g.bezierCurveTo(20, -75, 32, -68, 37, -56); g.stroke(); }; g.strokeStyle = col(shade(GREEN, -.52)); g.lineWidth = 5.4; s(); g.strokeStyle = col(shade(GREEN, .2)); g.lineWidth = 3.1; s(); leaf(g, -3, 1, .5, 36, 9, '#5ba673'); }));
  // 鈴の花ひとつ。(0,0) はつけ根
  const cup = (g, c, lit) => { g.strokeStyle = col(shade(GREEN, -.2)); g.lineWidth = 2.2; g.beginPath(); g.moveTo(0, -1); g.lineTo(0, 5); g.stroke(); const b = lit ? shade2(vivid(c), .55) : shade2(c, .38), y = 4; ell(g, 0, y + 20, 3.3, 3.3); paint(g, lit ? '#fff2b8' : shade2(c, -.1), y + 17, y + 23, 1); g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(-9, y, -10.5, y + 8, -10.5, y + 13); g.quadraticCurveTo(-11.5, y + 17, -14, y + 19); g.quadraticCurveTo(-9, y + 21.5, -5, y + 17.5); g.quadraticCurveTo(0, y + 22.5, 5, y + 17.5); g.quadraticCurveTo(9, y + 21.5, 14, y + 19); g.quadraticCurveTo(11.5, y + 17, 10.5, y + 13); g.bezierCurveTo(10.5, y + 8, 9, y, 0, y); const q = g.createLinearGradient(0, y, 0, y + 21); q.addColorStop(0, col(shade(b, lit ? .3 : .25))); q.addColorStop(.55, col(b)); q.addColorStop(1, lit ? '#fffbe2' : col(c)); g.fillStyle = q; g.fill(); g.strokeStyle = col(shade(c, -.5), lit ? .45 : .7); g.lineWidth = 1.4; g.stroke(); g.fillStyle = 'rgba(255,255,255,.7)'; ell(g, -4.6, y + 8, 1.9, 4.4, .2); g.fill(); };
  const cupArt = (c, lit) => get('b' + c + lit, () => part(34, 34, 17, 3, g => cup(g, c, lit)));
  class Bell {
    constructor(x, y, color) { this.x = x; this.y = y; this.color = color; this.grow = 0; this.hit = 0; this.age = 0; this.rang = 9; this.vel = 1; this.side = x > 60 ? -1 : 1; this.ph = R() * TAU; this.out = -1; }
    update(dt) { this.age += dt; this.grow = clamp(this.age / .9); this.rang += dt; if (this.hit > 0) this.hit = Math.max(0, this.hit - dt * .85); }
    draw(g) {
      const k = lerp(.86, 1.12, clamp((this.y - 600) / 330)), up = back(this.grow * 1.35), fade = this.out >= 0 ? 1 - this.out : 1, L = aura(this.color).c, r = this.rang; if (up <= .01) return;
      g.save(); g.translate(this.x, this.y); g.scale(k, k); g.globalCompositeOperation = 'lighter'; const on = Math.max(this.hit, bloomK * hop * .4); g.globalAlpha = (.3 + .7 * on) * this.grow * fade; g.drawImage(L, -78, -20, 156, 44); g.globalCompositeOperation = 'source-over'; g.globalAlpha = fade;
      g.rotate(Math.sin(T * .9 + this.ph) * .03 + Math.sin(r * 9) * Math.exp(-r * 3) * .1); g.scale(this.side * (.5 + .5 * up) * fade, up * (.4 + .6 * fade)); g.translate(-9, 0);
      g.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { const q = r - i * .1, o = clamp((this.grow - .4 - i * .14) / .32); LIT[i] = clamp(Math.max(q > 0 ? Math.exp(-q * 1.5) * Math.min(1, q * 14) * 1.15 : 0, bloomK * hop, .3 + .12 * Math.sin(T * 1.7 + i * 1.3 + this.ph))); g.globalAlpha = Math.min(LIT[i], q > 0 && q < 2 ? 1 : .5) * .7 * o * fade; g.drawImage(L, HANG[i][0] - 46, HANG[i][1] - 30, 92, 92); } g.globalCompositeOperation = 'source-over'; g.globalAlpha = fade; put(g, bellStem());
      for (let i = 0; i < 3; i++) {
        const o = back((this.grow - .4 - i * .14) / .32); if (o <= .02) continue; const q = r - i * .1, ring = q > 0 ? Math.exp(-q * 2.1) * this.vel : 0, lit = LIT[i];
        g.save(); g.translate(HANG[i][0], HANG[i][1]); g.rotate(Math.sin(T * 1.6 + i + this.ph) * .07 + Math.sin(q * 17) * ring * .5 + Math.sin(B * Math.PI + i) * .04); const z = o * (1 + ring * .14); g.scale(z, z); if (lit < .98) put(g, cupArt(this.color, 0)); g.globalAlpha = lit * fade; put(g, cupArt(this.color, 1)); if (lit > .4) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = (lit - .4) * fade; g.drawImage(glow(this.color), -15, 7, 30, 30); } g.restore();
        if (q > 0 && q < .75) { const u = q / .75; g.save(); g.globalAlpha = (1 - u) * .8 * Math.min(1, this.vel); g.strokeStyle = col(shade(this.color, .35)); g.lineWidth = 2.6 * (1 - u) + .5; ell(g, HANG[i][0], HANG[i][1] + 16, 14 + 21 * (1 - (1 - u) ** 2)); g.stroke(); g.restore(); }
      }
      g.restore();
    }
    poke(vel = 1) { this.hit = 1; this.rang = 0; this.vel = clamp(.5 + vel * .5, .5, 1.2); }
  }
  function bell(x, y, color) { while (bells.length >= MAXBELL) removeBell(bells[0]); const b = new Bell(x, y, color); bells.push(b); return b; }
  function removeBell(b) { const i = bells.indexOf(b); if (i < 0) return; bells.splice(i, 1); b.out = 0; b.wait = 0; gone.push(b); fling(b.x, b.y - 55, b.color, 5); }

  // ---- しずむきのこ ----
  const stalk = () => get('ms', () => part(66, 60, 33, 48, g => { shadow(g, 0, 2, 33, 10, .6); blob(g, [[-11, -42], [11, -42], [13, -20], [19, -3], [8, 4], [-8, 4], [-19, -3], [-13, -20]]); paint(g, '#fbe9d2', -44, 6, 2, .4, -.26); g.strokeStyle = 'rgba(190,140,130,.35)'; g.lineWidth = 1.6; for (const x of [-6, 1, 7]) { g.beginPath(); g.moveTo(x, -30); g.quadraticCurveTo(x * 1.1, -16, x * 1.5, -4); g.stroke(); } }));
  const cap = c => get('mc' + c, () => part(104, 74, 52, 58, g => {
    ell(g, 0, 1, 37, 10.5); paint(g, '#ffe6c4', -9, 12, 1.8, -.12, .25); g.strokeStyle = 'rgba(196,130,120,.5)'; g.lineWidth = 1.4; for (let i = -6; i <= 6; i++) { g.beginPath(); g.moveTo(i * 2.2, 2); g.lineTo(i * 5.6, 10.5 - i * i * .16); g.stroke(); }
    const dome = () => { g.beginPath(); g.moveTo(-45, -3); g.bezierCurveTo(-49, -32, -26, -53, 0, -53); g.bezierCurveTo(26, -53, 49, -32, 45, -3); g.bezierCurveTo(42, 7, 24, 4, 0, 4); g.bezierCurveTo(-24, 4, -42, 7, -45, -3); }; dome(); g.fillStyle = c; g.fill(); g.strokeStyle = col(shade(c, -.55), .85); g.lineWidth = 3.4; g.stroke(); g.save(); dome(); g.clip();
    let q = g.createRadialGradient(-15, -40, 2, -4, -26, 56); q.addColorStop(0, col(shade(c, .55), .95)); q.addColorStop(.42, col(c, 0)); q.addColorStop(1, col(shade(c, -.45), .85)); g.fillStyle = q; g.fillRect(-52, -58, 104, 70);
    const r = rng(8); for (let i = 0; i < 90; i++) { g.fillStyle = col(shade(c, r() < .5 ? .3 : -.2), .16); ell(g, (r() - .5) * 92, -55 + r() * 60, 3 + r() * 5, 2 + r() * 2, r()); g.fill(); }
    for (const [x, y, a, b] of [[-22, -27, 8.5, 7.5], [4, -38, 10, 8], [27, -24, 7.5, 8], [3, -13, 8, 6.4], [-37, -9, 5, 5.5], [37, -5, 5, 5], [-15, -47, 4.4, 3], [22, -43, 4.4, 3.4], [-15, -5, 4, 3]]) { g.fillStyle = col(shade(c, -.4), .3); ell(g, x + 1, y + 2, a, b); g.fill(); g.fillStyle = '#fff6e6'; ell(g, x, y, a, b); g.fill(); } g.restore(); g.fillStyle = 'rgba(255,255,255,.5)'; ell(g, -26, -41, 8, 3.4, -.7); g.fill();
  }));
  const tuft = () => get('mt', () => part(76, 26, 38, 21, g => { const r = rng(4); for (let i = 0; i < 17; i++) { const x = -29 + i * 3.6 + r() * 3, l = 7 + r() * 9 * (Math.abs(x) / 32 + .3); g.strokeStyle = col(shade(GREEN, r() * .5 - .3)); g.lineWidth = 2.4; g.beginPath(); g.moveTo(x, 3); g.quadraticCurveTo(x, 3 - l * .6, x + (r() - .5) * 9, 3 - l); g.stroke(); } }));
  class Mush {
    constructor(x, y, color, size) { this.x = x; this.y = y; this.color = color; this.size = size; this.sink = 0; this.v = 0; this.hit = 0; this.ph = x; }
    update(dt) { for (let n = 0; n < 2; n++) { this.v += (-this.sink * 185 - this.v * 4.8) * dt / 2; this.sink = clamp(this.sink + this.v * dt / 2, -.24, .62); } if (this.hit > 0) this.hit = Math.max(0, this.hit - dt * 1.3); }
    draw(g) {
      const k = this.size, s = this.sink, br = hop * .025; g.save(); g.translate(this.x, this.y); g.scale(k, k); g.save(); g.scale(1 + s * .5, 1 - s * .85 + br); put(g, stalk()); g.restore();
      g.save(); g.translate(0, -36 * (1 - s * .95 + br)); g.rotate(Math.sin(B * Math.PI + this.ph) * .035 * (1 - Math.min(1, Math.abs(s) * 3))); g.scale(1 + s * .42 - br * .5, 1 - s * .6 + br); put(g, cap(this.color)); const on = Math.max(this.hit, bloomK * hop * .7); if (on > .02) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = on * .34; g.drawImage(glow(this.color), -95, -112, 190, 180); } g.restore(); put(g, tuft()); g.restore();
    }
    poke(vel = 1) { this.v += 9.6 * clamp(vel, .3, 1.3); this.hit = 1; fling(this.x, this.y - 60 * this.size, this.color, 3, 110); }
  }
  mush.push(new Mush(-382, 614, '#ee6460', .86), new Mush(384, 604, '#a57ae2', .84), new Mush(306, 958, '#ffbe48', 1));

  // ---- つるの飾り。ふだんは控えめ、光の玉（pulse）が通った所だけ強く光る ----
  const bulbArt = c => get('u' + c, () => part(14, 16, 7, 9, g => { ell(g, 0, -4.4, 2, 2); g.fillStyle = col(shade(GREEN, -.35)); g.fill(); blob(g, [[0, -4.6], [3.9, -.4], [2.8, 3.8], [0, 5], [-2.8, 3.8], [-3.9, -.4]]); paint(g, shade2(c, -.05), -5, 5, 1); g.fillStyle = 'rgba(255,255,255,.7)'; ell(g, -1.3, -.9, 1, 1.5); g.fill(); }));
  const ballArt = c => get('o' + c, () => part(80, 80, 40, 40, g => { halo(g, 0, 0, 39, c, .95); const q = g.createRadialGradient(0, 0, 0, 0, 0, 14); q.addColorStop(0, '#ffffff'); q.addColorStop(.5, '#fffdf0'); q.addColorStop(.72, col(shade(c, .5), .9)); q.addColorStop(1, col(c, 0)); g.fillStyle = q; g.fillRect(-14, -14, 28, 28); }));
  const after = []; for (let i = 0; i < 25; i++) after.push({ ax: 0, by: 0, p: -1, t: 0, d: 1 }); // 玉の向き（逆に走る時は d=-1）と、着いたあとの尾の消え残り
  let CX = 0, CY = 0, QX = 0, QY = 0;
  const curve = e => { const dx = e.bx - e.ax, dy = e.by - e.ay, d = Math.hypot(dx, dy); CX = (e.ax + e.bx) / 2 + dy * .06; CY = Math.min(1010, (e.ay + e.by) / 2 + 22 + d * .13); return d; };
  const at = (e, u) => { const a = (1 - u) * (1 - u), b = 2 * u * (1 - u), c = u * u; QX = a * e.ax + b * CX + c * e.bx; QY = a * e.ay + b * CY + c * e.by + Math.sin(u * 13) * 3.2; };
  function links(g, L, t, beat) {
    pools(g); const N = Math.min(25, L.length); if (!N) return; const bob = Math.abs(Math.sin(beat * Math.PI)); g.save(); g.lineCap = 'round';
    // つる（影 → 本体）を、1本のパスにまとめて
    g.beginPath(); for (let i = 0; i < N; i++) { const e = L[i]; curve(e); at(e, 0); g.moveTo(QX, QY); for (let j = 1; j <= 18; j++) { at(e, j / 18); g.lineTo(QX, QY); } } g.save(); g.translate(1, 3); g.strokeStyle = 'rgba(40,22,76,.24)'; g.lineWidth = 3.4; g.stroke(); g.restore(); g.strokeStyle = 'rgba(66,112,78,.92)'; g.lineWidth = 2.3; g.stroke();
    // 葉
    g.beginPath(); for (let i = 0; i < N; i++) { const e = L[i], d = curve(e), n = clamp(Math.round(d / 30), 6, 14); for (let j = 0; j < n; j++) { at(e, (j + .2) / n); const s = j % 2 ? 1 : -1, a = s * .8 + (j * 1.7 % 1 - .5) * .7 - 1.57, z = 4.6 * depth(QY), x = QX + Math.cos(a) * z, y = QY + Math.sin(a) * z; g.moveTo(x + z * Math.cos(a), y + z * Math.sin(a)); g.ellipse(x, y, z, z * .46, a, 0, TAU); } } g.fillStyle = '#6fae72'; g.fill();
    // 豆電球
    for (let i = 0; i < N; i++) {
      const e = L[i], d = curve(e), n = clamp(Math.round(d / 32), 10, 14), A = bulbArt(e.color), G = glow(e.color), O = ballArt(e.color), m = after[i]; let p = e.pulse; if (m.ax !== e.ax || m.by !== e.by) { m.ax = e.ax; m.by = e.by; m.p = -1; }
      if (p != null) { if (m.p < 0) m.d = p > .5 ? -1 : 1; else if (p !== m.p) m.d = p > m.p ? 1 : -1; m.p = p; m.t = t; } else if (m.p >= 0 && (m.d > 0 ? m.p > .55 : m.p < .45) && t - m.t < .7) p = m.p + m.d * (t - m.t) * 1.9; else m.p = -1; const run = p != null, D = m.d;
      for (let j = 0; j < n; j++) { const u = (j + .5) / n; at(e, u); const z = depth(QY) * .92, y = QY + 5 * z; g.globalAlpha = .9; g.drawImage(A.c, QX - 7 * z, y - 9 * z, 14 * z, 16 * z); let on = .13 + .1 * bob * ((j + i) % 2); if (run) { const q = (p - u) * D; on = Math.max(on, q >= 0 ? Math.exp(-q * 3.6) : Math.exp(q * 22)); } const w = (13 + 15 * on) * z; g.globalAlpha = Math.min(1, on * 1.1); if (on > .25) { g.drawImage(O.c, QX - w * .8, y - w * .8, w * 1.6, w * 1.6); } g.globalCompositeOperation = 'lighter'; g.drawImage(G, QX - w, y - w, w * 2, w * 2); g.globalCompositeOperation = 'source-over'; }
      // 走る光の玉と、短い尾
      if (run && p <= 1 && p >= 0) { for (let j = 5; j >= 0; j--) { const u = p - j * .035 * D; if (u < 0 || u > 1) continue; at(e, u); const w = (j ? 21 - j * 3 : 40) * depth(QY); g.globalAlpha = j ? .85 - j * .14 : 1; g.drawImage(O.c, QX - w, QY - 6 - w, w * 2, w * 2); } }
    }
    g.restore();
  }

  // ---- さわる・なでる・消す ----
  function hit(x, y) {
    let best = null, bd = 1e9; for (const b of bells) { if (b.grow < .5) continue; const k = lerp(.86, 1.12, clamp((b.y - 600) / 330)), cx = b.x + 6 * b.side, dx = Math.abs(x - cx) / (44 * k), dy = Math.abs(y - (b.y - 40 * k)) / (54 * k), d = Math.hypot(dx, dy); if (d < 1 && d < bd) { bd = d; best = b; } } if (best) return { type: 'bell', x: best.x, y: best.y, o: best };
    for (const m of mush) { const d = Math.hypot((x - m.x) / (54 * m.size), (y - (m.y - 44 * m.size)) / (58 * m.size)); if (d < 1 && d < bd) { bd = d; best = m; } } if (best) return { type: 'mush', x: best.x, y: best.y, o: best };
    bd = 34; for (const f of flowers) { if (f.age < .4) continue; const d = Math.hypot(x - f.x, (y - f.y + f.h * .75) * .9); if (d < bd) { bd = d; best = f; } } return best ? { type: 'flower', x: best.x, y: best.y, o: best } : null;
  }
  function poke(h, vel = 1) { const o = h && (h.o || h); if (!o || !o.poke) return; o.poke(vel); if (o instanceof Flower) fling(o.x, o.y - o.h, o.color, 3); }
  function sweep(x, y) { let n = 0; const dir = sweepX !== null && T - sweepT < .25 && Math.abs(x - sweepX) > .5 ? Math.sign(x - sweepX) : 0; sweepX = x; sweepT = T; for (let i = 0; i < flowers.length; i++) { const f = flowers[i]; if (f.age < LIFE || T - f.last < .4) continue; const dx = f.x - x, dy = f.y - f.h * .6 - y; if (dx * dx + dy * dy > 2025) continue; f.last = T; f.lit = 1; f.bv += (dir || Math.sign(dx) || 1) * 5.2; fling(f.x, f.y - f.h, f.color, 2, 60, dir * 50); n++; } return n; }
  function clear(keep = 0) { let left = flowers.length - Math.max(0, keep); for (let i = flowers.length - 1; i >= 0 && left > 0; i--) if (R() < left / (i + 1)) { const f = flowers[i]; f.out = 0; f.wait = R() * .7; gone.push(f); flowers[i] = null; left--; } let n = 0; for (let i = 0; i < flowers.length; i++) if (flowers[i]) flowers[n++] = flowers[i]; flowers.length = n; crowded = true; }

  function update(dt, t, beat) {
    T = t; B = beat; hop = Math.abs(Math.sin(beat * Math.PI)); if (bloomK < bloomTo) bloomK = Math.min(bloomTo, bloomK + dt * 3); else if (bloomK > bloomTo) bloomK = Math.max(bloomTo, bloomK - dt); if (crowded) crowd(); // 山場の光は、上がる時は速く、消える時は1秒ほどかけて
    if (warm < COLORS.length * KINDS * 2) { const c = COLORS[warm / KINDS / 2 | 0], k = (warm >> 1) % KINDS; warm & 1 ? litArt(k, c) : headArt(k, c); if (!((warm >> 1) % KINDS)) { petalArt(c); seedArt(c); bulbArt(c); ballArt(c); cupArt(c, warm & 1); } warm++; } // 絵を1コマに1枚ずつ先に用意
    for (let i = 0; i < flowers.length; i++) flowers[i].update(dt); for (let i = 0; i < bells.length; i++) bells[i].update(dt); for (let i = 0; i < mush.length; i++) mush[i].update(dt);
    let n = 0; for (let i = 0; i < gone.length; i++) { const o = gone[i]; o.update(dt); if (o.wait > 0) { o.wait -= dt; if (o.wait <= 0) fling(o.x, o.y - o.h, o.color, 2, 130, 40); } else o.out += dt * 2.2; if (o.out < 1) gone[n++] = o; } gone.length = n;
    for (let i = 0; i < petals.length; i++) { const p = petals[i]; if (p.life <= 0) continue; p.life -= dt; p.vy += 95 * dt; if (p.vy > 42) p.vy = 42; p.vx *= 1 - dt * 1.1; p.x += (p.vx + Math.sin(T * 2.4 + p.ph) * 26) * dt; p.y += p.vy * dt; p.a += p.va * dt; }
  }
  function items() { let n = 0; for (let i = 0; i < flowers.length; i++) list[n++] = flowers[i]; for (let i = 0; i < bells.length; i++) list[n++] = bells[i]; for (let i = 0; i < mush.length; i++) list[n++] = mush[i]; for (let i = 0; i < gone.length; i++) list[n++] = gone[i]; for (let i = 0; i < petals.length; i++) if (petals[i].life > 0) { list[n++] = air; break; } list.length = n; return list; }
  // 画面の大きさが変わったら、絵を描き直す（花そのものは残る）
  function resize() { res = (World.S || 1) * 1.25; for (const k in art) art[k].c.width = art[k].c.height = 1; art = {}; warm = 0; for (const p of petals) p.life = 0; }
  return { resize, update, plant, flowers, bell, bells, removeBell, mush, items, links, hit, poke, sweep, bloom(k) { bloomTo = clamp(k); }, clear, MAX, MAXBELL };
})();
