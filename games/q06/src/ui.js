// 地図まわり。目印の絵は、島に置いた立体そのものを撮って淡彩の挿絵に直す。だから絵と実物が必ず同じ形になる。
import * as THREE from 'three';
import { ok, clamp, lerp, smooth, ease, noise2, fbm, rand, Geo, sph, cap, ell, TAU, mixc } from './kit.js';
import { makeLandmark } from './landmarks.js';
import { SHELLS, castMesh, Chest } from './cast.js';
import { layout, CW, CH } from './world.js';

const css = (c, a = 1) => { const f = (x) => Math.round(255 * clamp(x <= 0.0031308 ? x * 12.92 : 1.055 * Math.pow(x, 1 / 2.4) - 0.055)); return `rgba(${f(c.r)},${f(c.g)},${f(c.b)},${a})`; };
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const PAPER = ok(0.925, 0.055, 84), PAPER_D = ok(0.8, 0.085, 74), INK = ok(0.36, 0.06, 45);

// 立体 → 挿絵。明るさを段に分け、外側に墨の線を足す。
export class Icons {
  constructor(renderer) {
    this.r = renderer; this.size = 288; this.cache = {}; this.rt = new THREE.WebGLRenderTarget(this.size, this.size, { samples: 4 });
    this.scene = new THREE.Scene(); const s = new THREE.DirectionalLight(0xffffff, 2.6); s.position.set(-3, 6, 5); this.scene.add(s, new THREE.HemisphereLight(0xffffff, ok(0.8, 0.05, 70), 1.7)); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 30);
  }
  // span: 絵の一辺が島の何ユニットか
  shoot(key, obj, span, { elev = 0.62, yaw = 0, cy = 0.5, ink = true, N = this.size } = {}) {
    if (this.cache[key]) return this.cache[key];
    const r = this.r, cam = this.cam, rt = N === this.size ? this.rt : new THREE.WebGLRenderTarget(N, N, { samples: 4 }), w = N / this.size, near8 = [[2, 0], [-2, 0], [0, 2], [0, -2]].map((q) => q.map((v) => Math.round(v * w))); cam.left = -span / 2; cam.right = span / 2; cam.top = span / 2; cam.bottom = -span / 2; cam.updateProjectionMatrix();
    cam.position.set(Math.sin(yaw) * 10 * Math.cos(elev), cy + 10 * Math.sin(elev), Math.cos(yaw) * 10 * Math.cos(elev)); cam.lookAt(0, cy, 0);
    this.scene.add(obj); const old = r.getRenderTarget(), cc = r.getClearColor(new THREE.Color()), ca = r.getClearAlpha(), sh = r.shadowMap.enabled; r.shadowMap.enabled = false; r.setRenderTarget(rt); r.setClearColor(0, 0); r.clear(); r.render(this.scene, cam);
    const px = new Uint8Array(N * N * 4); r.readRenderTargetPixels(rt, 0, 0, N, N, px); if (rt !== this.rt) rt.dispose(); r.setRenderTarget(old); r.setClearColor(cc, ca); r.shadowMap.enabled = sh; this.scene.remove(obj);
    const c = canvas(N, N), g = c.getContext('2d'), im = g.createImageData(N, N), d = im.data, A = (x, y) => (x < 0 || y < 0 || x >= N || y >= N ? 0 : px[((N - 1 - y) * N + x) * 4 + 3]);
    const enc = (v) => { v /= 255; return v <= 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055; };
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const s = ((N - 1 - y) * N + x) * 4, q = (y * N + x) * 4, a = px[s + 3] / 255;
      if (a > 0.02) {
        let R = enc(px[s]), G = enc(px[s + 1]), B = enc(px[s + 2]); const l = R * 0.35 + G * 0.5 + B * 0.15, n = noise2(x * 0.08 / w, y * 0.08 / w) * 0.1 + noise2(x * 0.4 / w, y * 0.4 / w) * 0.05, st = (Math.floor((l + n) * 5) + 0.5) / 5, k = lerp(1, st / Math.max(l, 0.05), 0.5) * 1.06;
        R = lerp(l, R, 1.02) * k + 0.05; G = lerp(l, G, 1.02) * k + 0.035; B = lerp(l, B, 1.02) * k; let e = 0; for (const [i, j] of near8) e = Math.max(e, 255 - A(x + i, y + j)); const o = ink ? smooth(60, 200, e) * 0.75 : 0;
        d[q] = 255 * clamp(lerp(R, 0.3, o)); d[q + 1] = 255 * clamp(lerp(G, 0.19, o)); d[q + 2] = 255 * clamp(lerp(B, 0.12, o)); d[q + 3] = 255 * a;
      } else if (ink) { let e = 0; for (const [i, j] of near8) e = Math.max(e, A(x + i, y + j)); d[q] = 76; d[q + 1] = 48; d[q + 2] = 31; d[q + 3] = e * 0.85; }
    }
    g.putImageData(im, 0, 0); return r.getContext().isContextLost() ? c : (this.cache[key] = c); // 描画が取り上げられている間の空の絵は覚えない
  }
  landmark(type) { if (this.cache[type]) return this.cache[type]; const l = makeLandmark(type), hi = l.h; const b = this.shoot(type, l.group, 2.45, { cy: Math.min(0.85, 0.12 + hi * 0.36) }); return b; }
  conch() { const o = castMesh(SHELLS[2]()); o.rotation.set(0.25, 0.3, -0.5); return this.shoot('conch', o, 0.62, { cy: 0, elev: 0.25 }); }
  hand() {
    const W = ok(0.97, 0.015, 80), R = ok(0.62, 0.2, 25), m = [0.6, 0, 0.12], g = new Geo().sdf([ell(0, 0, 0, 0.25, 0.25, 0.14, W, { m }), cap(-0.12, 0.12, 0, -0.13, 0.62, 0.03, 0.098, 0.088, W, { k: 0.05, m }), cap(0.03, 0.17, 0.04, 0.04, 0.25, 0.1, 0.092, 0.085, W, { k: 0.04, m }), cap(0.15, 0.12, 0.04, 0.17, 0.19, 0.09, 0.085, 0.078, W, { k: 0.04, m }), cap(-0.2, -0.06, 0.03, -0.3, 0.12, 0.09, 0.08, 0.07, W, { k: 0.05, m }), cap(0, -0.2, 0, 0, -0.4, 0, 0.17, 0.2, R, { k: 0.03, m })], 0.03, 0.1);
    return this.shoot('hand', castMesh(g), 1.35, { cy: 0.1, elev: 0.1, N: 512 });
  }
  chest() { const c = new Chest(0); return this.shoot('chest', c.root, 1.35, { cy: 0.36, elev: 0.5 }); }
}

// ---- 地図を描く。中心(cx, cz)から s ピクセル/ユニット ------------------------------------------
function paintMap(g, w, h, cx, cz, s, B, only) {
  const { T, theme, landmarks, icons } = B, lo = Math.max(2, Math.round(w / 170)), W = Math.ceil(w / lo), H = Math.ceil(h / lo), c = canvas(W, H), q = c.getContext('2d'), im = q.createImageData(W, H), d = im.data;
  const night = theme.stars > 0.5, sea = mixc(theme.mid, theme.shallow, night ? 0.3 : 0.55), foam = mixc(sea, theme.foam, 0.7), sand = night ? ok(0.8, 0.055, 286) : theme.name === 'sunset' ? ok(0.88, 0.07, 58) : mixc(mixc(theme.sandA, PAPER, 0.42), ok(0.94, 0.06, 84), 0.25), gr = night ? ok(0.66, 0.095, 178) : theme.name === 'sunset' ? ok(0.79, 0.12, 82) : mixc(theme.grassA, PAPER, 0.3);
  const lin = (x) => (x <= 0.0031308 ? x * 12.92 : 1.055 * Math.pow(x, 1 / 2.4) - 0.055);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const x = cx + (i * lo - w / 2) / s, z = cz + (j * lo - h / 2) / s, e = T.edge(x, z), n = fbm(x * 1.3 + 5, z * 1.3, 3), f = noise2(i * 0.9, j * 0.9); let col;
    if (e < 0) col = mixc(mixc(sea, PAPER, 0.05 + n * 0.22), foam, e > -0.9 ? smooth(0.55, 0.85, Math.sin(-e * 11 + n * 1.4)) * 0.8 : 0); else { const g0 = smooth(0.38, 0.56, B.grass(x, z) + (n - 0.5) * 0.45); col = mixc(sand, gr, g0 * (0.8 + n * 0.3)); }
    if (Math.abs(e) < 0.055) col = mixc(col, INK, 0.75 * (1 - Math.abs(e) / 0.055)); col.multiplyScalar(0.94 + f * 0.1); const k = (j * W + i) * 4; d[k] = 255 * lin(col.r); d[k + 1] = 255 * lin(col.g); d[k + 2] = 255 * lin(col.b); d[k + 3] = 255;
  }
  q.putImageData(im, 0, 0); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, W, H, 0, 0, W * lo, H * lo);
  const X = (x) => (x - cx) * s + w / 2, Y = (z) => (z - cz) * s + h / 2;
  for (const m of landmarks.slice().sort((a, b) => a.z - b.z)) { if (only && !only(m)) continue; const ic = icons.landmark(m.type), S = 2.45 * s * 0.92, y0 = Math.min(0.85, 0.12 + m.h * 0.36); g.fillStyle = css(INK, 0.16); g.beginPath(); g.ellipse(X(m.x) + 0.1 * s, Y(m.z) + 0.03 * s, 0.56 * s, 0.26 * s, 0, 0, TAU); g.fill(); g.drawImage(ic, X(m.x) - S / 2, Y(m.z) - S / 2 - y0 * Math.cos(0.62) * s * 0.92, S, S); }
}
// 手描きの × 印
function cross(g, x, y, R, col, edge) { const r = rand(4); for (const [c, w] of [[edge, R * 0.62], [col, R * 0.4]]) { g.strokeStyle = c; g.lineCap = 'round'; g.lineWidth = w; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x - R * s, y - R * 0.86); g.quadraticCurveTo(x + (r() - 0.5) * R * 0.3, y + (r() - 0.5) * R * 0.2, x + R * s * 0.96, y + R * 0.9); g.stroke(); } } }
// 切れ端ごとに一番大きなかたまりだけを残し、離れた小さな粒は、となりの切れ端に入れる
function tidy(ids, w, h) {
  const seen = new Uint8Array(w * h), st = new Int32Array(w * h), best = {}; const parts = [];
  for (let a = 0; a < w * h; a++) { if (seen[a]) continue; const id = ids[a], P = []; let n = 0, side = id; st[n++] = a; seen[a] = 1; while (n) { const q = st[--n], x = q % w; P.push(q); for (const [r, k] of [[q - 1, x > 0], [q + 1, x < w - 1], [q - w, q >= w], [q + w, q < w * (h - 1)]]) { if (!k) continue; if (ids[r] !== id) side = ids[r]; else if (!seen[r]) { seen[r] = 1; st[n++] = r; } } } parts.push({ id, P, side }); if (!best[id] || best[id].P.length < P.length) best[id] = parts.at(-1); }
  for (const p of parts) if (best[p.id] !== p) for (const q of p.P) ids[q] = p.side;
}
// 破れた紙の輪郭
function torn(g, cx, cy, rx, ry, seed, n = 90, amp = 0.05, pow = 5) { g.beginPath(); for (let i = 0; i < n; i++) { const a = i / n * TAU, c = Math.cos(a), s = Math.sin(a), k = Math.pow(Math.pow(Math.abs(c), pow) + Math.pow(Math.abs(s), pow), -1 / pow) * (1 - amp + amp * 2 * (noise2(i * 0.33 + seed, seed * 3.1) * 0.7 + noise2(i * 1.3 + seed, 9) * 0.3) - amp * 0.4); g.lineTo(cx + c * rx * k, cy + s * ry * k); } g.closePath(); }
function paperGrain(g, w, h, a = 0.08) { const r = rand(w); g.globalAlpha = a; for (let i = 0; i < w * h / 900; i++) { g.fillStyle = r() > 0.5 ? css(PAPER_D) : css(PAPER); g.fillRect(r() * w, r() * h, 1 + r() * 5, 1); } g.globalAlpha = 1; }

const P_VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }';
const DOT = 0.31; // 音の丸の大きさ(札の幅に対して)
export class Hud {
  constructor(icons) { this.icons = icons; this.scene = new THREE.Scene(); this.cam = new THREE.OrthographicCamera(0, 1, 0, -1, -100, 100); this.tex = []; this.resize(1194, 834); }
  resize(w, h) { this.w = w; this.h = h; this.u = Math.min(w / 1194, h / 834); Object.assign(this.cam, { left: 0, right: w, top: 0, bottom: -h }); this.cam.updateProjectionMatrix(); if (this.map) this.place(); }
  plane(cv, w, h, order) { const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; this.tex.push(t); const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false, toneMapped: false })); m.scale.set(w, h, 1); m.renderOrder = order; m.userData.t = t; m.userData.c = cv; this.scene.add(m); return m; }
  clear() { this.tex.forEach((t) => t.dispose()); this.tex = []; this.scene.traverse((o) => { if (o.isMesh && !o.userData.keep) { o.geometry.dispose(); o.material.dispose(); } }); this.scene.clear(); this.loose = this.away = null; for (const c of [this.full, this.sheet, ...(this.cards || []).map((q) => q?.c)]) if (c) c.width = c.height = 0; this.cards = []; }
  // 段階の地図を用意する。切れ端は「掘る場所」を中心に分け、合わせると1枚になる。
  slide(k) { this.hide = k; this.map.position.y = -(this.h - 8 * this.u - this.mapH / 2) - k * 440 * this.u; } // 地図を下へしまう(0=出ている 1=画面の外)
  begin(B) { this.hide = 0; const G0 = B.T.splat.filter((_, i) => i % 4 === 0), T0 = B.T; B.grass = (x, z) => { const [u, v] = T0.idx(x, z), i = u | 0, j = v | 0, a = u - i, b = v - j, q = j * T0.nx + i; return lerp(lerp(G0[q], G0[q + 1], a), lerp(G0[q + T0.nx], G0[q + T0.nx + 1], a), b); };
    this.clear(); this.resetMask(); this.B = B; const L = layout(B.st), W = 840, ew = L.a * 2 + 1.7, eh = L.b * 2 + 1.7, H = Math.round(W * eh / ew), s = W / ew; this.mw = W; this.mh = H; this.ms = s; this.n = B.chain.length; this.got = [];
    this.full = canvas(W, H); paintMap(this.full.getContext('2d'), W, H, 0, 0, s, B); { const g = this.full.getContext('2d'); this.compass(g, W - 78, 78, 46); }
    const pad = 46; this.pad = pad; this.sheet = canvas(W + pad * 2, H + pad * 2); this.draw();
    this.map = this.plane(this.sheet, 1, 1, 10); this.map.rotation.z = 0.018;
    const glow = canvas(256, 256), g = glow.getContext('2d'), rg = g.createRadialGradient(128, 128, 10, 128, 128, 128); rg.addColorStop(0, 'rgba(255,246,205,1)'); rg.addColorStop(0.35, 'rgba(255,226,140,.6)'); rg.addColorStop(1, 'rgba(255,214,110,0)'); g.fillStyle = rg; g.fillRect(0, 0, 256, 256);
    this.halo = this.plane(glow, 10, 10, 9); this.halo.material.opacity = 0; this.flash = this.plane(glow, 10, 10, 12); this.flash.material.opacity = 0; this.flash.material.blending = THREE.AdditiveBlending; { const r = canvas(192, 192), q = r.getContext('2d'); for (const [w, c] of [[30, css(PAPER, 0.9)], [20, css(ok(0.62, 0.17, 45))], [11, css(ok(0.88, 0.17, 88))]]) { q.lineWidth = w; q.strokeStyle = c; q.beginPath(); q.arc(96, 96, 74, 0, TAU); q.stroke(); } this.glint = this.plane(r, 10, 10, 22); } this.glint.material.opacity = 0;
    this.hand = this.plane(this.icons.hand(), 130, 130, 30); this.hand.visible = false; this.place();
  }
  compass(g, x, y, r) { g.save(); g.translate(x, y); g.strokeStyle = css(INK, 0.6); g.lineWidth = 3; g.beginPath(); g.arc(0, 0, r * 0.62, 0, TAU); g.stroke(); for (let i = 0; i < 8; i++) { g.rotate(TAU / 8); const R = i % 2 ? r : r * 0.62; g.fillStyle = i % 2 ? css(ok(0.62, 0.18, 28), 0.85) : css(INK, 0.6); g.beginPath(); g.moveTo(0, -R); g.lineTo(r * 0.14, -r * 0.14); g.lineTo(-r * 0.14, -r * 0.14); g.fill(); } g.restore(); }
  px(q) { return [this.mw / 2 + q.x * this.ms, this.mh / 2 + q.z * this.ms]; }
  // どの切れ端に入るか。境目をゆらして破れ目にする。
  owner(x, y) { let b = 0, bd = 1e9; const nx = (noise2(x * 0.017, y * 0.017) - 0.5) * 60 + (noise2(x * 0.06, y * 0.06) - 0.5) * 17, ny = (noise2(x * 0.017 + 40, y * 0.017) - 0.5) * 60 + (noise2(x * 0.06 + 9, y * 0.06) - 0.5) * 17; this.B.chain.forEach((s, i) => { const [a, c] = this.px(this.B.spots[s]), d = Math.hypot(a - x - nx, c - y - ny); if (d < bd) { bd = d; b = i; } }); return b; }
  // 紙・抜き型・影つきの切れ端を作り置く。重いので、島を用意する時に1回だけ
  cut() {
    const W = this.sheet.width, H = this.sheet.height, p = this.pad; this.base = canvas(W, H); const g = this.base.getContext('2d');
    g.save(); g.shadowColor = 'rgba(40,30,70,.5)'; g.shadowBlur = 20; g.shadowOffsetY = 9; g.shadowOffsetX = 3; torn(g, W / 2, H / 2, W / 2 - 24, H / 2 - 24, 7, 220, 0.022, 9); g.fillStyle = css(PAPER_D); g.fill(); g.restore();
    g.save(); torn(g, W / 2, H / 2, W / 2 - 24, H / 2 - 24, 7, 220, 0.022, 9); g.clip(); const l = g.createRadialGradient(W / 2, H / 2, H * 0.2, W / 2, H / 2, W * 0.62); l.addColorStop(0, css(ok(0.87, 0.065, 80))); l.addColorStop(1, css(ok(0.72, 0.09, 66))); g.fillStyle = l; g.fillRect(0, 0, W, H); paperGrain(g, W, H, 0.35);
    { // 切れ端ごとの抜き型
      const s = 2, w = Math.ceil(this.mw / s), h = Math.ceil(this.mh / s), ids = new Uint8Array(w * h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) ids[j * w + i] = this.owner(i * s, j * s); tidy(ids, w, h);
      this.mask = this.B.chain.map((_, k) => { const c = canvas(w, h), q = c.getContext('2d'), im = q.createImageData(w, h); for (let i = 0; i < w * h; i++) im.data[i * 4 + 3] = ids[i] === k ? 255 : 0; q.putImageData(im, 0, 0); return c; });
    }
    this.B.chain.forEach((_, i) => { g.save(); g.globalAlpha = 0.5; g.shadowColor = css(INK, 0.9); g.shadowBlur = 5; const t = canvas(this.mw, this.mh), q = t.getContext('2d'); q.drawImage(this.mask[i], 0, 0, this.mw, this.mh); q.globalCompositeOperation = 'source-in'; q.fillStyle = css(mixc(ok(0.78, 0.085, 70), ok(0.84, 0.075, 80), i % 2)); q.fillRect(0, 0, t.width, t.height); g.drawImage(t, p, p); t.width = t.height = 0; g.restore(); });
    g.restore();
    this.pieces = this.mask.map((m) => { const c = canvas(this.mw, this.mh), q = c.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(m, 0, 0, this.mw, this.mh); q.globalCompositeOperation = 'source-in'; q.drawImage(this.full, 0, 0); const o = canvas(W, H), h = o.getContext('2d'); h.shadowColor = 'rgba(70,40,20,.75)'; h.shadowBlur = 7; h.shadowOffsetY = 2; h.drawImage(c, p, p); c.width = c.height = 0; return o; });
  }
  draw() {
    const g = this.sheet.getContext('2d'), W = this.sheet.width, H = this.sheet.height, p = this.pad; if (!this.mask) this.cut(); g.clearRect(0, 0, W, H); g.drawImage(this.base, 0, 0); g.save(); torn(g, W / 2, H / 2, W / 2 - 24, H / 2 - 24, 7, 220, 0.022, 9); g.clip();
    // まだ何も分からない地図の真ん中に、犬の足形を1つ。答えの場所とは関係のない飾り
    if (!this.got.length) { g.save(); g.translate(W / 2, H / 2); g.rotate(-0.18); g.scale(2.3, 2.3); g.fillStyle = css(INK, 0.15); for (const [x, y, a, b] of [[0, 12, 24, 18], [-26, -12, 9, 13], [-9, -26, 10, 14], [9, -26, 10, 14], [26, -12, 9, 13]]) { g.beginPath(); g.ellipse(x, y, a, b, 0, 0, TAU); g.fill(); } g.restore(); }
    for (const i of this.got) g.drawImage(this.pieces[i], 0, 0);
    // 掘った順の道すじ
    const ord = this.got.slice().sort((a, b) => a - b); g.save(); g.translate(p, p); g.setLineDash([4, 17]); g.lineCap = 'round'; g.lineWidth = 9; g.strokeStyle = css(ok(0.55, 0.19, 28), 0.9); for (let k = 1; k < ord.length; k++) if (ord[k] === ord[k - 1] + 1) { const [a, b] = this.px(this.B.spots[this.B.chain[ord[k - 1]]]), [c, d] = this.px(this.B.spots[this.B.chain[ord[k]]]); g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo((a + c) / 2 + (d - b) * 0.16, (b + d) / 2 - (c - a) * 0.16, c, d); g.stroke(); } g.setLineDash([]);
    for (const i of ord) { const [x, y] = this.px(this.B.spots[this.B.chain[i]]); i === this.n - 1 ? cross(g, x, y, 25, css(ok(0.85, 0.16, 88)), css(ok(0.5, 0.13, 50))) : cross(g, x, y, 18, css(ok(0.6, 0.21, 27)), css(PAPER, 0.85)); } g.restore();
    const e = g.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, W * 0.6); e.addColorStop(0, 'rgba(120,70,30,0)'); e.addColorStop(1, 'rgba(120,70,30,.33)'); g.fillStyle = e; g.fillRect(0, 0, W, H); g.restore();
    if (this.map) this.map.userData.t.needsUpdate = true;
  }
  place() { const u = this.u, w = 316 * u, h = w * this.sheet.height / this.sheet.width; this.mapW = w; this.mapH = h; this.map.scale.set(w, h, 1); this.map.position.set(6 * u + w / 2, -(this.h - 8 * u - h / 2) - this.hide * 440 * u, 0); this.slot = { x: 8 * u + 143 * u, y: Math.min(8 * u + 143 * u, this.h - h - 140 * u), s: 290 * u }; if (this.loose && !this.loose.busy) { this.loose.x = this.slot.x; this.loose.y = this.slot.y; } }
  spotOnMap(i) { const [x, y] = this.px(this.B.spots[this.B.chain[i]]), k = this.mapW / this.sheet.width; return { x: this.map.position.x + (x + this.pad - this.sheet.width / 2) * k, y: -this.map.position.y + (y + this.pad - this.sheet.height / 2) * k }; }
  // 手がかり i の切れ端を作る。絵なら周囲の地図と×、音なら巻き貝と、聞こえる数だけの丸。
  prepare() { for (let i = 0; i < this.n; i++) this.card(i); this.icons.chest(); this.icons.conch(); }
  card(i) {
    if (this.cards[i]) return this.cards[i]; const B = this.B, N = 560, c = canvas(N, N), g = c.getContext('2d'), clue = B.clues[i], sp = B.spots[B.chain[i]], last = i === this.n - 1, seed = 11 + i * 7;
    g.save(); g.shadowColor = 'rgba(40,30,70,.55)'; g.shadowBlur = 24; g.shadowOffsetY = 11; torn(g, N / 2, N / 2, N / 2 - 34, N / 2 - 34, seed, 150, 0.035); g.fillStyle = css(PAPER); g.fill(); g.restore();
    g.save(); torn(g, N / 2, N / 2, N / 2 - 34, N / 2 - 34, seed, 150, 0.035); g.clip(); const dots = [], marks = [];
    if (clue.kind === 'p') {
      const seenH = (d) => Math.max(0.9, ...B.landmarks.filter((m) => Math.max(Math.abs(m.c - sp.c), Math.abs(m.r - sp.r)) === 1 && d(m)).map((m) => sp.z - m.z + m.h * 0.78 + 0.28)), up = seenH(() => true), dn = Math.max(0.9, ...B.landmarks.filter((m) => Math.max(Math.abs(m.c - sp.c), Math.abs(m.r - sp.r)) === 1).map((m) => m.z - sp.z + 0.5)), s = N * 0.84 / clamp(up + dn, 4.3, 5.6), off = clamp((up - dn) / 2, 0, 0.9), near = new Set(clue.seen.map((o) => `${B.spots[B.chain[i]].c + o.dc},${B.spots[B.chain[i]].r + o.dr}`)); paintMap(g, N, N, sp.x, sp.z - off, s, B, (m) => near.has(m.c + ',' + m.r) || (Math.abs(m.x - sp.x) * s < N * 0.4 && m.z - sp.z + off - m.h * 0.45 > -N * 0.42 / s && m.z - sp.z + off - m.h * 0.72 < N * 0.38 / s)); const y = N / 2 + off * s; for (const m of B.landmarks) if (near.has(m.c + ',' + m.r)) marks.push({ c: m.c, r: m.r, x: (m.x - sp.x) * s / N, y: ((m.z - sp.z + off) * s - m.h * s * 0.36) / N });
      if (last) { const ic = this.icons.chest(); g.globalAlpha = 1; cross(g, N / 2, y, 36, css(ok(0.6, 0.22, 27)), css(PAPER, 0.92)); g.drawImage(ic, N / 2 - 48, y - 118, 96, 96); } else cross(g, N / 2, y, 36, css(ok(0.6, 0.22, 27)), css(PAPER, 0.92));
    } else {
      const l = g.createRadialGradient(N / 2, N / 2, 20, N / 2, N / 2, N * 0.6); l.addColorStop(0, css(ok(0.95, 0.04, 88))); l.addColorStop(1, css(ok(0.82, 0.07, 285))); g.fillStyle = l; g.fillRect(0, 0, N, N); paperGrain(g, N, N, 0.3); g.lineCap = 'round';
      // 声の主の丸は、×から見た本当の向きに置く(絵の札と同じ読み方ができる)。ほら貝は空いている所へ
      const cy = N * 0.535, DX = N * 0.283, DY = N * 0.272, at = clue.heard.map((ty) => { const m = B.landmarks.filter((o) => o.type === ty && Math.max(Math.abs(o.c - sp.c), Math.abs(o.r - sp.r)) === 1).sort((a, b) => Math.abs(a.c - sp.c) + Math.abs(a.r - sp.r) - Math.abs(b.c - sp.c) - Math.abs(b.r - sp.r))[0]; return [m.c - sp.c, m.r - sp.r]; });
      const room = (x, y) => Math.min(9, ...at.map(([a, b]) => Math.hypot(a - x, b - y))), free = (L) => L.map((q, i) => [q, Math.min(1.45, room(...q)) - i * 0.01]).sort((a, b) => b[1] - a[1])[0][0], [hx, hy] = free([[0, -1], [-1, -1], [1, -1], [0, 1], [-1, 1], [1, 1], [-1, 0], [1, 0]]), sx = N / 2 + hx * DX, sy = cy + hy * DY;
      g.setLineDash([3, 17]); g.lineWidth = 8; g.strokeStyle = css(INK, 0.45); for (const [a, b] of at) { const d = Math.hypot(a * DX, b * DY), ux = a * DX / d, uy = b * DY / d; g.beginPath(); g.moveTo(N / 2 + ux * 48, cy + uy * 48); g.lineTo(N / 2 + ux * (d - 84), cy + uy * (d - 84)); g.stroke(); } g.setLineDash([]);
      for (let k = 0; k < 2; k++) for (const s of [-1, 1]) { g.strokeStyle = css(ok(0.55, 0.13, 300), 0.85 - k * 0.25); g.lineWidth = 10 - k * 2; g.beginPath(); g.arc(sx - s * 3, sy, 58 + k * 21, s > 0 ? -0.55 : Math.PI - 0.55, s > 0 ? 0.55 : Math.PI + 0.55); g.stroke(); }
      g.drawImage(this.icons.conch(), sx - 72, sy - 72, 144, 144); cross(g, N / 2, cy, 33, css(ok(0.6, 0.22, 27)), css(PAPER, 0.95));
      if (last) { at.push([hx, hy]); const [x, y] = free([[0, -1], [0, 1], [-1, 0], [1, 0]]); g.drawImage(this.icons.chest(), N / 2 + x * 96 - 42, cy + y * 88 - 44, 84, 84); at.pop(); }
      clue.heard.forEach((type, k) => dots.push({ type, x: (N / 2 + at[k][0] * DX) / N - 0.5, y: (cy + at[k][1] * DY) / N - 0.5, pop: 0 }));
    }
    const e = g.createRadialGradient(N / 2, N / 2, N * 0.3, N / 2, N / 2, N * 0.56); e.addColorStop(0, 'rgba(120,70,30,0)'); e.addColorStop(1, 'rgba(110,60,25,.42)'); g.fillStyle = e; g.fillRect(0, 0, N, N); torn(g, N / 2, N / 2, N / 2 - 36, N / 2 - 36, seed, 150, 0.035); g.strokeStyle = css(ok(0.55, 0.1, 55), 0.8); g.lineWidth = 5; g.stroke(); g.restore();
    return (this.cards[i] = { c, dots, marks, N, clue });
  }
  makeLoose(i) {
    if (this.loose) this.dropLoose(); const { c, N, clue, marks, dots: D } = this.card(i), dots = D.map((q) => ({ ...q }));
    const m = this.plane(c, 1, 1, 20); for (const q of dots) { q.m = this.plane(canvas(192, 192), DOT, DOT, 21); m.add(q.m); this.bubble(q, null); } this.loose = { m, i, x: this.slot.x, y: this.slot.y, s: 1, rot: -0.03, wob: 0, busy: false, dots, marks, N, clue }; return this.loose;
  }
  // 音の玉。鳴らす前は紙の色、鳴ると声の色に灯り、聞き終わると声の主の絵になって残る
  bubble(q, color, pic) { const g = q.m.userData.c.getContext('2d'); g.setTransform(1.5, 0, 0, 1.5, 0, 0); g.clearRect(0, 0, 128, 128); g.beginPath(); g.arc(64, 64, 52, 0, TAU); const f = g.createRadialGradient(48, 42, 4, 64, 64, 56), b = color || ok(0.86, 0.05, 80); f.addColorStop(0, css(mixc(b, ok(1, 0, 0), 0.65))); f.addColorStop(0.55, css(b)); f.addColorStop(1, css(mixc(b, INK, 0.22))); g.fillStyle = f; g.fill(); g.strokeStyle = css(INK, 0.85); g.lineWidth = 7; g.stroke(); if (pic) { g.fillStyle = css(mixc(b, ok(0.98, 0.02, 90), 0.8)); g.fill(); g.save(); g.clip(); g.drawImage(this.icons.landmark(q.type), -13, -16, 154, 154); g.restore(); g.strokeStyle = css(INK, 0.9); g.lineWidth = 11; g.stroke(); g.strokeStyle = css(b); g.lineWidth = 6; g.stroke(); q.m.userData.t.needsUpdate = true; return; } g.fillStyle = css(INK, color ? 0.95 : 0.5); g.strokeStyle = g.fillStyle; g.save(); g.translate(56, 82); g.rotate(-0.35); g.beginPath(); g.ellipse(0, 0, 15, 11, 0, 0, TAU); g.fill(); g.restore(); g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(68, 79); g.lineTo(68, 36); g.quadraticCurveTo(74, 50, 87, 55); g.stroke(); q.m.userData.t.needsUpdate = true; }
  lightDot(k, color, pic) { const q = this.loose?.dots[k]; if (q) { this.bubble(q, color, pic); q.pop = 1; } }
  // 札の中の目印を光らせる(島の同じ目印と、いっしょに光らせて結びつける)
  shine(m) { const L = this.loose, q = L && !L.busy && L.marks.find((o) => o.c === m.c && o.r === m.r); if (!q) return; const z = this.slot.s; this.glint.position.set(L.x + q.x * z, -(L.y + q.y * z), 0); this.glint.userData.k = 1; }
  dropLoose(L = this.loose) { const m = L?.m; if (m) { for (const q of L.dots) { q.m.userData.t.dispose(); q.m.geometry.dispose(); q.m.material.dispose(); } this.scene.remove(m); m.userData.t.dispose(); m.geometry.dispose(); m.material.dispose(); } if (L === this.loose) this.loose = null; if (L === this.away) this.away = null; }
  // 順番より先に見つけた切れ端。穴から地図へ飛んでいく
  *flyCard(i, x, y, tween) { const m = this.plane(this.card(i).c, 1, 1, 23), u = this.u, a = this.spotOnMap(i), cx = clamp(x, 420 * u, this.w - 160 * u), cy = Math.max(150 * u, y - 130 * u), put = (X, Y, s, r) => { const z = this.slot.s * s; m.scale.set(z, z, 1); m.position.set(X, -Y, 0); m.rotation.z = r; }; put(x, y, 0.05, 0); yield* tween(0.45, (k) => { const e = ease.back(k); put(lerp(x, cx, e), lerp(y, cy, e), lerp(0.05, 0.8, e), (1 - k) * 3); }); yield 0.35; yield* tween(0.5, (k) => { const e = ease.io(k); put(lerp(cx, a.x, e), lerp(cy, a.y, e) - Math.sin(k * Math.PI) * 60 * u, lerp(0.8, 0.2, e), Math.sin(k * Math.PI) * 0.3); }); this.scene.remove(m); m.userData.t.dispose(); m.geometry.dispose(); m.material.dispose(); }
  // 描画が戻った時に、絵を撮り直す
  repaint() { if (!this.B) return; this.icons.cache = {}; this.cards = []; paintMap(this.full.getContext('2d'), this.mw, this.mh, 0, 0, this.ms, this.B); this.compass(this.full.getContext('2d'), this.mw - 78, 78, 46); this.resetMask(); this.draw(); this.prepare(); const L = this.loose; if (L) { const g = L.m.userData.c.getContext('2d'); g.clearRect(0, 0, L.N, L.N); g.drawImage(this.card(L.i).c, 0, 0); L.m.userData.t.needsUpdate = true; } }
  settle(i) { if (!this.got.includes(i)) this.got.push(i); this.draw(); const p = this.spotOnMap(i); this.flash.position.set(p.x, -p.y, 0); this.flash.userData.k = 1; }
  hitLoose(x, y) { const L = this.loose; return L && !L.busy && Math.max(Math.abs(x - L.x), Math.abs(y - L.y)) < this.slot.s * 0.47; }
  hitMap(x, y) { return Math.abs(x - this.map.position.x) < this.mapW / 2 && Math.abs(y + this.map.position.y) < this.mapH / 2; }
  update(dt, t) {
    if (this.away) { const A = this.away, z = this.slot.s * A.s; A.m.scale.set(z, z, 1); A.m.position.set(A.x, -A.y, 0); A.m.rotation.z = A.rot; }
    const L = this.loose; if (L) { for (const q of L.dots) { q.pop = Math.max(0, q.pop - dt * 1.6); q.m.position.set(q.x, -q.y, 0); q.m.scale.setScalar(DOT * (1 + Math.sin(q.pop * Math.PI) * 0.35)); } L.wob = Math.max(0, L.wob - dt * 1.3); const z = this.slot.s * L.s * (1 + Math.sin(L.wob * 18) * L.wob * 0.09); L.m.scale.set(z, z, 1); L.m.position.set(L.x, -(L.y + (L.busy ? 0 : Math.sin(t * 1.6) * 3 * this.u)), 0); L.m.rotation.z = L.rot + (L.busy ? 0 : Math.sin(t * 1.1) * 0.012); this.halo.position.set(L.x, -L.y, 0); this.halo.scale.setScalar(z * 1.45); this.halo.material.opacity = L.busy ? 0 : 0.42 + Math.sin(t * 2.4) * 0.12; } else if (this.halo) this.halo.material.opacity = 0;
    if (this.flash) { const k = (this.flash.userData.k = Math.max(0, (this.flash.userData.k || 0) - dt * 1.2)); this.flash.material.opacity = k; this.flash.scale.setScalar((0.6 + (1 - k)) * 230 * this.u); }
    if (this.glint) { const k = (this.glint.userData.k = Math.max(0, (this.glint.userData.k || 0) - dt * 1.15)); this.glint.material.opacity = Math.min(1, k * 2.2); this.glint.scale.setScalar((1.02 + Math.pow(k, 5) * 0.7) * 104 * this.u); }
    if (this.map) this.map.rotation.z = 0.018 + Math.sin(t * 0.9) * 0.004 + (this.shake || 0) * Math.sin(t * 40) * 0.03; this.shake = Math.max(0, (this.shake || 0) - dt);
  }
  resetMask() { for (const c of [this.base, ...(this.mask || []), ...(this.pieces || [])]) if (c) c.width = c.height = 0; /* 端末の画用紙の上限に近づかないよう、すぐ手放す */ this.mask = this.pieces = this.base = null; }
}
