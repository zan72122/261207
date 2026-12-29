/* ============================================================
   部品 38  ChalkBoard  ─ 絵の記録板（汎用：数を「描いた絵の量」で見せる）
     const b = new PARTS.ChalkBoard({ w, h, cols, rows, shapes:{ 名前:[[x,z],…] } }); b.add('cat') … チョークで 1 つ描き足す
     いっぱいになると、うすく残した上から別の色のチョークで描き重ねる
   ============================================================ */
PARTS.ChalkBoard = class {
  constructor({ w = .9, h = .75, cols = 7, rows = 5, shapes = {}, frame = [.66, .095, 60], board = [.40, .045, 175] } = {}) {
    this.group = new THREE.Group(); Object.assign(this, { cols, rows, shapes, count: 0 }); const c = this.cv = document.createElement('canvas'); c.width = 768; c.height = Math.round(768 * h / w); const x = this.x = c.getContext('2d'); const bc = PARTS.oklch(...board); this.bg = '#' + bc.getHexString(); x.fillStyle = this.bg; x.fillRect(0, 0, c.width, c.height); const R = this.R = PARTS.rng(9); for (let i = 0; i < 90; i++) { x.strokeStyle = `rgba(235,240,225,${.012 + R() * .02})`; x.lineWidth = 14 + R() * 40; x.beginPath(); const a = R() * c.width, b = R() * c.height; x.moveTo(a, b); x.quadraticCurveTo(a + R() * 200 - 100, b + R() * 90 - 45, a + R() * 360 - 180, b + R() * 60 - 30); x.stroke(); }
    const t = this.tex = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const m = PARTS.solid({ color: new THREE.Color(1, 1, 1), rough: .95, map: t }), p = new THREE.Mesh(new THREE.PlaneGeometry(w, h), m); p.position.z = .012; p.receiveShadow = true; this.group.add(p);
    const fm = PARTS.solid({ color: PARTS.oklch(...frame), rough: .5 }), F = (W, H, X, Y) => { const o = new THREE.Mesh(PARTS.roundBox(W, H, .05, .014, 3), fm); o.position.set(X, Y, .01); o.castShadow = o.receiveShadow = true; this.group.add(o); }; F(w + .09, .05, 0, h / 2 + .02); F(w + .09, .05, 0, -h / 2 - .02); F(.05, h + .09, -w / 2 - .02, 0); F(.05, h + .09, w / 2 + .02, 0); this.chalk = [[245, 240, 222], [255, 214, 120], [255, 176, 170], [170, 222, 238]]; this.anim = [];
  }
  cell(i) { const n = this.cols * this.rows; i %= n; const cw = (this.cv.width - 50) / this.cols, ch = (this.cv.height - 40) / this.rows; return [25 + (i % this.cols + .5) * cw, 20 + (Math.floor(i / this.cols) + .5) * ch, Math.min(cw, ch) * .40]; }
  add(name) { const n = this.cols * this.rows; if (this.count && this.count % n === 0) { const x = this.x; x.globalAlpha = .72; x.fillStyle = this.bg; x.fillRect(0, 0, this.cv.width, this.cv.height); x.globalAlpha = 1; } this.anim.push({ name, i: this.count, k: 0 }); return this.count++; }
  update(dt) {
    if (!this.anim.length) return; const x = this.x; for (const a of this.anim) { const P = this.shapes[a.name], n = P.length, [cx, cy, s] = this.cell(a.i), k0 = Math.floor(a.k * n); a.k = Math.min(1, a.k + dt * 1.7); const k1 = Math.floor(a.k * n), c = this.chalk[Math.floor(a.i / (this.cols * this.rows)) % 4]; for (let j = k0; j < k1; j++) { const p = P[j % n], q = P[(j + 1) % n]; for (let r = 0; r < 3; r++) { x.strokeStyle = `rgba(${c},${.35 + this.R() * .4})`; x.lineWidth = 2.2 + this.R() * 2.6; x.beginPath(); x.moveTo(cx + p[0] * s + this.R() * 2 - 1, cy + p[1] * s + this.R() * 2 - 1); x.lineTo(cx + q[0] * s + this.R() * 2 - 1, cy + q[1] * s + this.R() * 2 - 1); x.stroke(); } } } this.anim = this.anim.filter(a => a.k < 1); this.tex.needsUpdate = true;
  }
};
