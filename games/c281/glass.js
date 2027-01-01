'use strict';
// Window panes: one transparent quad each, with a lazily created canvas that
// keeps every egg, paint splash, drip and crack. Breaking cuts the quad into
// radial shards that fall under gravity and stay where they land.
const GLASS = {
  tint: 0x8aaab0,
  DRIP_RUN: 2, // eggs on one pane before its drips run off onto the pane below
  FILM_AT: 2, // paint hits before a pane is sealed by a paint film
};

function glassMaterial(tex) {
  const m = new T.MeshStandardMaterial({
    color: GLASS.tint, roughness: 0.035, metalness: 0, transparent: true, opacity: 0.08,
    side: T.DoubleSide, depthWrite: false, envMapIntensity: 1.0, map: tex || null, premultipliedAlpha: true,
  });
  m.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <map_fragment>', `float mkA = 0.0;
#ifdef USE_MAP
  vec4 mk = texture2D( map, vMapUv );
  mkA = mk.a;
  diffuseColor.rgb = mix( diffuseColor.rgb, mk.rgb, mk.a );
  diffuseColor.a = mix( diffuseColor.a, 1.0, mk.a );
#endif`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix( roughness, 0.38, mkA );')
      .replace('#include <opaque_fragment>', `
float fres = pow( 1.0 - clamp( abs( dot( normalize( normal ), normalize( vViewPosition ) ) ), 0.0, 1.0 ), 3.0 );
float outside = gl_FrontFacing ? 1.0 : 0.0;
float aOut = clamp( diffuseColor.a + outside * 0.3 * ( 1.0 - mkA ) + fres * 0.3 * ( 1.0 - mkA ), 0.0, 1.0 );
vec3 dif = ( totalDiffuse + totalEmissiveRadiance ) * mix( 1.0, 0.28, outside * ( 1.0 - mkA ) );
vec3 col = dif * aOut + totalSpecular * mix( 0.5 + fres * 0.7 + outside * 0.6, 0.5, mkA );
gl_FragColor = vec4( col, aOut );`)
      .replace('#include <premultiplied_alpha_fragment>', '');
  };
  m.customProgramCacheKey = () => (tex ? 'glassMk' : 'glass');
  return m;
}
const CLEAN_GLASS = glassMaterial(null);

function hashStr(s) { let h = 2166136261; for (const ch of s) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return Math.abs(h) + 11; }

// ---------- drawing on glass ----------
function blobPath(g, r, n, rng, spike = 0) {
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU;
    let rr = r * rng.range(0.72, 1.12);
    if (spike && rng() < spike) rr *= rng.range(1.25, 1.7);
    pts.push([Math.cos(a) * rr, Math.sin(a) * rr]);
  }
  g.beginPath();
  for (let i = 0; i < n; i++) {
    const p = pts[i], q = pts[(i + 1) % n];
    const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
    if (i === 0) g.moveTo(mx, my); else g.quadraticCurveTo(p[0], p[1], mx, my);
  }
  const p = pts[0], q = pts[1];
  g.quadraticCurveTo(p[0], p[1], (p[0] + q[0]) / 2, (p[1] + q[1]) / 2);
  g.closePath();
}

function drawEgg(g, x, y, r, rng) {
  g.save(); g.translate(x, y); g.rotate(rng() * TAU);
  // albumen
  g.fillStyle = 'rgba(250,238,196,0.8)';
  blobPath(g, r, 16, rng, 0.25); g.fill();
  g.fillStyle = 'rgba(255,255,244,0.5)';
  g.save(); g.scale(0.7, 0.62); blobPath(g, r * 0.9, 12, rng); g.fill(); g.restore();
  g.strokeStyle = 'rgba(176,150,90,0.75)'; g.lineWidth = Math.max(1.5, r * 0.05);
  blobPath(g, r * 1.02, 16, rng, 0.2); g.stroke();
  // yolk
  const yx = rng.range(-0.2, 0.2) * r, yy = rng.range(-0.2, 0.2) * r, yr = r * rng.range(0.36, 0.44);
  const gr = g.createRadialGradient(yx - yr * 0.3, yy - yr * 0.35, yr * 0.1, yx, yy, yr);
  gr.addColorStop(0, '#ffd34a'); gr.addColorStop(0.55, '#ff9f0a'); gr.addColorStop(1, '#d9730a');
  g.fillStyle = gr; g.beginPath(); g.ellipse(yx, yy, yr * 1.12, yr * 0.92, rng() * PI, 0, TAU); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.85)';
  g.beginPath(); g.ellipse(yx - yr * 0.35, yy - yr * 0.4, yr * 0.28, yr * 0.14, -0.6, 0, TAU); g.fill();
  // shell bits
  for (let i = 0; i < 5; i++) {
    const a = rng() * TAU, d = r * rng.range(0.35, 1.05), s = r * rng.range(0.07, 0.15);
    g.save(); g.translate(Math.cos(a) * d, Math.sin(a) * d); g.rotate(rng() * TAU);
    g.fillStyle = '#f2e5cc'; g.strokeStyle = '#c7ad86'; g.lineWidth = Math.max(0.8, s * 0.18);
    g.beginPath(); g.moveTo(-s, -s * 0.4); g.lineTo(s * 0.7, -s * 0.8); g.lineTo(s, s * 0.5); g.lineTo(-s * 0.4, s * 0.8); g.closePath();
    g.fill(); g.stroke(); g.restore();
  }
  // droplets
  g.fillStyle = 'rgba(246,240,210,0.6)';
  for (let i = 0; i < 9; i++) {
    const a = rng() * TAU, d = r * rng.range(1.1, 1.6), s = r * rng.range(0.03, 0.08);
    g.beginPath(); g.arc(Math.cos(a) * d, Math.sin(a) * d, s, 0, TAU); g.fill();
  }
  g.restore();
}

function drawPaint(g, x, y, r, color, rng) {
  const c = new T.Color(color);
  const css = (k, a = 1) => `rgba(${Math.round(clamp(c.r * k) * 255)},${Math.round(clamp(c.g * k) * 255)},${Math.round(clamp(c.b * k) * 255)},${a})`;
  g.save(); g.translate(x, y); g.rotate(rng() * TAU);
  // streaks thrown outwards
  for (let i = 0; i < 11; i++) {
    const a = rng() * TAU, d0 = r * 0.6, d1 = r * rng.range(1.2, 1.9), wv = r * rng.range(0.05, 0.12);
    g.strokeStyle = css(0.95); g.lineCap = 'round'; g.lineWidth = wv;
    g.beginPath(); g.moveTo(Math.cos(a) * d0, Math.sin(a) * d0); g.lineTo(Math.cos(a) * d1, Math.sin(a) * d1); g.stroke();
    g.fillStyle = css(0.95);
    g.beginPath(); g.arc(Math.cos(a) * d1, Math.sin(a) * d1, wv * 1.1, 0, TAU); g.fill();
  }
  g.fillStyle = css(0.9); blobPath(g, r, 22, rng, 0.35); g.fill();
  const gr = g.createRadialGradient(-r * 0.2, -r * 0.25, r * 0.05, 0, 0, r);
  gr.addColorStop(0, css(1.35, 0.9)); gr.addColorStop(0.6, css(1.0, 0.0)); gr.addColorStop(1, css(0.8, 0));
  g.fillStyle = gr; blobPath(g, r * 0.86, 18, rng); g.fill();
  g.strokeStyle = css(0.72, 0.8); g.lineWidth = Math.max(1, r * 0.03); blobPath(g, r * 0.98, 22, rng, 0.3); g.stroke();
  for (let i = 0; i < 14; i++) {
    const a = rng() * TAU, d = r * rng.range(1.0, 2.1), s = r * rng.range(0.025, 0.08);
    g.fillStyle = css(0.92);
    g.beginPath(); g.arc(Math.cos(a) * d, Math.sin(a) * d, s, 0, TAU); g.fill();
  }
  g.restore();
}

function drawCrack(g, x, y, r, rng, heavy = false) {
  g.save(); g.translate(x, y);
  const arms = heavy ? 14 : 6 + Math.floor(rng() * 3);
  const ends = [];
  for (let i = 0; i < arms; i++) {
    let a = (i / arms) * TAU + rng.range(-0.3, 0.3), px = 0, py = 0;
    const len = r * rng.range(0.5, 1.15) * (heavy ? 1.5 : 1);
    const segs = 5;
    g.beginPath(); g.moveTo(0, 0);
    for (let s = 1; s <= segs; s++) {
      a += rng.range(-0.35, 0.35);
      px += Math.cos(a) * len / segs; py += Math.sin(a) * len / segs;
      g.lineTo(px, py);
    }
    ends.push([px, py]);
    g.strokeStyle = 'rgba(40,50,60,0.35)'; g.lineWidth = Math.max(1.2, r * 0.03); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.92)'; g.lineWidth = Math.max(0.8, r * 0.016); g.stroke();
  }
  const rings = heavy ? 3 : 1;
  for (let k = 1; k <= rings; k++) {
    g.beginPath();
    for (let i = 0; i <= arms; i++) {
      const a = (i / arms) * TAU, rr = r * (0.22 + 0.28 * k) * rng.range(0.8, 1.15);
      const px = Math.cos(a) * rr, py = Math.sin(a) * rr;
      if (i === 0) g.moveTo(px, py); else g.lineTo(px, py);
    }
    g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = Math.max(0.7, r * 0.012); g.stroke();
  }
  g.fillStyle = 'rgba(255,255,255,0.9)'; g.beginPath(); g.arc(0, 0, r * 0.06, 0, TAU); g.fill();
  g.restore();
}

function drawFog(g, W, H, rng) {
  g.clearRect(0, 0, W, H);
  const gr = g.createLinearGradient(0, 0, 0, H);
  gr.addColorStop(0, 'rgba(205,214,224,0.36)'); gr.addColorStop(1, 'rgba(222,228,236,0.56)');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  // runs of condensation cleared by rolling drops
  g.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 5; i++) {
    const x = rng() * W, y0 = rng() * H * 0.6, y1 = y0 + rng.range(0.15, 0.5) * H, w = rng.range(1.5, 3.5);
    g.strokeStyle = 'rgba(0,0,0,0.45)'; g.lineWidth = w; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x, y0);
    g.bezierCurveTo(x + rng.range(-3, 3), (y0 + y1) / 2, x + rng.range(-3, 3), y1 - 4, x + rng.range(-2, 2), y1); g.stroke();
  }
  g.globalCompositeOperation = 'source-over';
  for (let i = 0; i < 260; i++) {
    const x = rng() * W, y = rng() * H, s = rng.range(0.6, 2.4) * (y > H * 0.7 ? 1.4 : 1);
    g.fillStyle = 'rgba(255,255,255,0.5)'; g.beginPath(); g.arc(x, y, s, 0, TAU); g.fill();
    g.fillStyle = 'rgba(120,135,150,0.25)'; g.beginPath(); g.arc(x + s * 0.3, y + s * 0.35, s * 0.6, 0, TAU); g.fill();
  }
}

// ---------- pane ----------
class Pane {
  constructor(win, row, col, w, h, pos) {
    this.win = win; this.row = row; this.col = col; this.w = w; this.h = h;
    this.id = win.id + '-' + row + col;
    this.strength = win.strength; this.group = win.group;
    this.egg = 0; this.paint = 0; this.colors = []; this.cracks = 0;
    this.film = false; this.held = false; this.broken = false;
    this.occupied = false; this.curtained = false;
    this.spots = []; this.drips = [];
    this.pos = pos.clone();
    this.mesh = new T.Mesh(Pane.geo(w, h), CLEAN_GLASS);
    this.mesh.position.copy(pos);
    this.mesh.renderOrder = 3;
    this.mesh.userData.pane = this;
    this.rng = seeded(hashStr(this.id));
    if (win.fog) { this.fog = true; this.ensure(); drawFog(this.g, this.cv.width, this.cv.height, this.rng); this.tex.needsUpdate = true; }
  }
  static geo(w, h) { return new T.PlaneGeometry(w, h); }
  ensure() {
    if (this.cv) return;
    const d = Math.min(230, 384 / Math.max(this.w, this.h));
    this.dens = d;
    this.cv = canvas(Math.round(this.w * d), Math.round(this.h * d));
    this.g = this.cv.getContext('2d');
    this.tex = new T.CanvasTexture(this.cv);
    this.tex.colorSpace = T.SRGBColorSpace; this.tex.anisotropy = 4;
    this.mat = glassMaterial(this.tex);
    this.mesh.material = this.mat;
  }
  get slick() { return this.egg >= 1; }
  marks() { return this.broken ? 0 : this.egg + this.paint + this.cracks; }
  px(u, v) { return [u * this.cv.width, (1 - v) * this.cv.height]; }
  wipeFog(x, y, r) {
    if (!this.fog) return;
    const g = this.g;
    g.save(); g.globalCompositeOperation = 'destination-out';
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, 'rgba(0,0,0,0.8)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.restore();
  }
  hitEgg(u, v) {
    this.ensure();
    const [x, y] = this.px(u, v), r = 0.13 * this.dens;
    this.wipeFog(x, y, r * 1.5);
    drawEgg(this.g, x, y, r, this.rng);
    this.egg += 1;
    this.spots.push([x, y]);
    const run = this.egg >= GLASS.DRIP_RUN;
    this.addDrip(x + this.rng.range(-0.3, 0.3) * r, y + r * 0.3, run, 'egg');
    if (this.rng() < 0.7) this.addDrip(x + this.rng.range(-0.6, 0.6) * r, y + r * 0.2, run, 'egg');
    // once a second egg lands, older drips are released too
    if (run) for (const d of this.drips) d.run = true;
    this.tex.needsUpdate = true;
  }
  hitPaint(u, v, color) {
    this.ensure();
    const [x, y] = this.px(u, v), r = 0.2 * this.dens * (0.9 + 0.2 * this.rng());
    this.wipeFog(x, y, r * 1.3);
    const seed = Math.floor(this.rng() * 1e6) + 1;
    drawPaint(this.g, x, y, r, color, seeded(seed));
    this.paint += 1; this.colors.push(color);
    (this.splats || (this.splats = [])).push([x, y, r, color, seed]);
    this.addDrip(x + this.rng.range(-0.4, 0.4) * r, y + r * 0.6, false, color);
    let sealed = false;
    if (!this.film && this.paint >= GLASS.FILM_AT) { this.seal(); sealed = true; }
    this.tex.needsUpdate = true;
    return sealed;
  }
  seal() {
    // paint film: a continuous opaque coat under the splashes
    this.film = true;
    const g = this.g, W = this.cv.width, H = this.cv.height;
    const a = new T.Color(this.colors[this.colors.length - 1]), b = new T.Color(this.colors[this.colors.length - 2] || this.colors[0]);
    const m = a.clone().lerp(b, 0.35);
    g.save(); g.globalCompositeOperation = 'destination-over';
    for (let i = 0; i < 26; i++) {
      const k = 0.85 + this.rng() * 0.3;
      g.strokeStyle = `rgba(${Math.round(clamp(m.r * k) * 255)},${Math.round(clamp(m.g * k) * 255)},${Math.round(clamp(m.b * k) * 255)},0.95)`;
      g.lineWidth = H * this.rng.range(0.08, 0.16);
      const y = (i / 26) * H * 1.1;
      g.beginPath(); g.moveTo(-10, y); g.bezierCurveTo(W * 0.3, y + this.rng.range(-8, 8), W * 0.7, y + this.rng.range(-8, 8), W + 10, y + this.rng.range(-6, 6)); g.stroke();
    }
    g.fillStyle = `rgba(${Math.round(m.r * 255)},${Math.round(m.g * 255)},${Math.round(m.b * 255)},1)`;
    g.fillRect(0, 0, W, H);
    g.restore();
    if (this.fog) {
      // paint covers the condensation: lay the coat over it and repaint the splashes on top
      g.save(); g.globalAlpha = 0.9; g.fillStyle = `rgb(${Math.round(m.r * 255)},${Math.round(m.g * 255)},${Math.round(m.b * 255)})`; g.fillRect(0, 0, W, H); g.restore();
      for (const [x, y, r, c, sd] of this.splats) drawPaint(g, x, y, r, c, seeded(sd));
    }
    for (let i = 0; i < 4; i++) this.addDrip(this.rng() * W, H * this.rng.range(0.55, 0.8), false, this.colors[this.colors.length - 1]);
  }
  crack(u, v, heavy = false) {
    this.ensure();
    const [x, y] = this.px(u, v);
    drawCrack(this.g, x, y, (heavy ? 0.3 : 0.2) * this.dens, this.rng, heavy);
    this.cracks += 1;
    this.tex.needsUpdate = true;
  }
  smear(u, v0, v1) {
    // a round tool sliding down egg leaves a wiped streak
    this.ensure();
    const [x, y0] = this.px(u, v0), [, y1] = this.px(u, v1);
    const g = this.g, w = 0.07 * this.dens;
    g.save();
    g.strokeStyle = 'rgba(250,236,190,0.55)'; g.lineWidth = w * 1.6; g.lineCap = 'round';
    g.beginPath(); g.moveTo(x, y0); g.lineTo(x + 2, y1); g.stroke();
    g.strokeStyle = 'rgba(255,200,60,0.55)'; g.lineWidth = w * 0.5;
    g.beginPath(); g.moveTo(x - w * 0.3, y0); g.lineTo(x - w * 0.3 + 2, y1); g.stroke();
    g.restore();
    this.tex.needsUpdate = true;
  }
  addDrip(x, y, run, kind) {
    const H = this.cv.height;
    const egg = kind === 'egg';
    const speed = (egg ? 0.13 : 0.06) * H * (this.fog ? 1.8 : 1) * this.rng.range(0.7, 1.3);
    this.drips.push({
      x, y, run, kind, speed, r: (egg ? 0.0095 : 0.0075) * this.dens * this.rng.range(0.8, 1.3),
      stop: Math.min(H - 2, y + H * this.rng.range(0.12, 0.3)),
    });
  }
  receiveDrip(u, source) {
    // a drip arrives over the top edge from the pane above
    this.ensure();
    const [x] = this.px(u, 1);
    const g = this.g, r = 0.03 * this.dens;
    g.fillStyle = 'rgba(250,228,160,0.8)';
    g.beginPath(); g.ellipse(x, 2, r * 1.4, r, 0, 0, TAU); g.fill();
    this.egg += 1;
    this.spots.push([x, 4]);
    const run = this.egg >= GLASS.DRIP_RUN;
    this.addDrip(x, 4, run, 'egg');
    if (run) for (const d of this.drips) d.run = true;
    this.tex.needsUpdate = true;
    Pane.log && Pane.log({ type: 'drip', from: source && source.id, to: this.id, egg: this.egg });
  }
  shakeLoose() {
    // the noise of a break makes every egg on this pane slide off
    if (this.broken || this.egg < 1) return false;
    const s = this.spots[this.spots.length - 1] || [this.cv.width / 2, this.cv.height / 3];
    this.drips.push({ x: s[0], y: s[1], run: true, kind: 'egg', speed: 0.5 * this.cv.height, r: 0.012 * this.dens, stop: this.cv.height });
    for (const d of this.drips) { d.run = true; d.speed = Math.max(d.speed, 0.35 * this.cv.height); }
    return true;
  }
  update(dt) {
    if (!this.drips.length || this.broken) return;
    const g = this.g, H = this.cv.height;
    for (let i = this.drips.length - 1; i >= 0; i--) {
      const d = this.drips[i];
      const y0 = d.y;
      d.y += d.speed * dt;
      d.x += Math.sin(d.y * 0.15) * 0.08;
      const yEnd = d.run ? H + 1 : d.stop;
      const y1 = Math.min(d.y, yEnd);
      if (d.kind === 'egg') {
        g.strokeStyle = 'rgba(246,220,150,0.7)'; g.lineWidth = d.r * 2;
        g.lineCap = 'round'; g.beginPath(); g.moveTo(d.x, y0); g.lineTo(d.x, y1); g.stroke();
        g.strokeStyle = 'rgba(255,170,20,0.55)'; g.lineWidth = d.r * 0.9;
        g.beginPath(); g.moveTo(d.x - d.r * 0.2, y0); g.lineTo(d.x - d.r * 0.2, y1); g.stroke();
      } else {
        g.strokeStyle = '#' + new T.Color(d.kind).getHexString(); g.lineWidth = d.r * 2; g.lineCap = 'round';
        g.beginPath(); g.moveTo(d.x, y0); g.lineTo(d.x, y1); g.stroke();
      }
      if (d.y >= yEnd) {
        if (!d.run) {
          g.fillStyle = d.kind === 'egg' ? 'rgba(248,226,160,0.75)' : '#' + new T.Color(d.kind).getHexString();
          g.beginPath(); g.arc(d.x, d.stop, d.r * 1.5, 0, TAU); g.fill();
        } else if (d.kind === 'egg' && this.below && !this.below.broken) {
          this.below.receiveDrip(d.x / this.cv.width, this);
        }
        this.drips.splice(i, 1);
      }
    }
    this.tex.needsUpdate = true;
  }
  settle() { let n = 0; while (this.drips.length && n++ < 400) this.update(0.1); }
}

// ---------- shatter ----------
function clipPoly(poly, hw, hh) {
  const edges = [[1, 0, hw], [-1, 0, hw], [0, 1, hh], [0, -1, hh]];
  let out = poly;
  for (const [nx, ny, d] of edges) {
    const inp = out; out = [];
    for (let i = 0; i < inp.length; i++) {
      const a = inp[i], b = inp[(i + 1) % inp.length];
      const da = a[0] * nx + a[1] * ny - d, db = b[0] * nx + b[1] * ny - d;
      if (da <= 0) out.push(a);
      if ((da <= 0) !== (db <= 0)) {
        const t = da / (da - db);
        out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
      }
    }
    if (!out.length) return out;
  }
  return out;
}
function polyArea(p) { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; }

Pane.prototype.shatter = function (u, v, power) {
  const w = this.w, h = this.h, hw = w / 2, hh = h / 2;
  const cx = (u - 0.5) * w, cy = (v - 0.5) * h;
  const rng = this.rng;
  const rays = Math.round(clamp(7 + power * 1.4, 8, 14));
  const D = Math.hypot(w, h);
  const radii = [0, 0.045, 0.12, 0.25, 0.46, 1.3].map((r) => r * D);
  const ang = [];
  for (let i = 0; i < rays; i++) ang.push(((i + rng.range(-0.3, 0.3)) / rays) * TAU);
  const V = ang.map((a) => radii.map((r, j) => {
    const aa = a + (j ? rng.range(-0.12, 0.12) : 0), rr = r * (j ? rng.range(0.85, 1.15) : 0);
    return [cx + Math.cos(aa) * rr, cy + Math.sin(aa) * rr];
  }));
  const cells = [];
  for (let i = 0; i < rays; i++) {
    const i2 = (i + 1) % rays;
    for (let j = 0; j < radii.length - 1; j++) {
      const poly = j === 0 ? [[cx, cy], V[i][1], V[i2][1]] : [V[i][j], V[i][j + 1], V[i2][j + 1], V[i2][j]];
      let c = clipPoly(poly.map((p) => p.slice()), hw, hh);
      if (c.length < 3) continue;
      if (polyArea(c) < 0) c = c.reverse();
      const area = Math.abs(polyArea(c));
      if (area < 0.0004) continue;
      const edge = c.some((p) => Math.abs(p[0]) > hw - 1e-4 || Math.abs(p[1]) > hh - 1e-4);
      cells.push({ poly: c, ring: j, edge, area });
    }
  }
  const shards = [];
  for (const cell of cells) {
    let mx = 0, my = 0;
    for (const p of cell.poly) { mx += p[0]; my += p[1]; }
    mx /= cell.poly.length; my /= cell.poly.length;
    const shape = new T.Shape(cell.poly.map((p) => new T.Vector2(p[0] - mx, p[1] - my)));
    const geo = new T.ExtrudeGeometry(shape, { depth: 0.006, bevelEnabled: false });
    const P = geo.attributes.position, U = geo.attributes.uv;
    for (let k = 0; k < P.count; k++) U.setXY(k, (P.getX(k) + mx) / w + 0.5, (P.getY(k) + my) / h + 0.5);
    geo.translate(0, 0, -0.003);
    if (!this.shardMat) { this.shardMat = glassMaterial(this.tex || null); this.shardMat.side = T.FrontSide; }
    const mesh = new T.Mesh(geo, this.shardMat);
    mesh.position.set(this.pos.x + mx, this.pos.y + my, this.pos.z);
    mesh.renderOrder = 3;
    const stays = cell.edge && cell.ring >= 3 && rng() < 0.62;
    shards.push({ mesh, stays, local: [mx, my], area: cell.area, dist: Math.hypot(mx - cx, my - cy) });
  }
  this.broken = true;
  this.mesh.visible = false;
  this.drips.length = 0;
  return shards;
};

// ---------- decals for splashes that miss the glass ----------
const DECAL = {};
function decalTex(kind) {
  if (DECAL[kind]) return DECAL[kind];
  const rng = seeded(kind === 'egg' ? 41 : 97);
  return (DECAL[kind] = canvasTex(128, 128, (g) => {
    if (kind === 'egg') drawEgg(g, 64, 64, 30, rng);
    else drawPaint(g, 64, 64, 26, 0xffffff, rng);
  }, { repeat: false }));
}
function decalMat(kind, color) {
  return finish('decal' + kind + color, () => new T.MeshStandardMaterial({
    map: decalTex(kind), color: kind === 'egg' ? 0xffffff : color, transparent: true, depthWrite: false,
    polygonOffset: true, polygonOffsetFactor: -4, roughness: kind === 'egg' ? 0.25 : 0.45,
  }));
}
const DECAL_GEO = new T.PlaneGeometry(1, 1);
function makeDecal(point, normal, kind, color, size) {
  const m = new T.Mesh(DECAL_GEO, decalMat(kind, color));
  m.position.copy(point).addScaledVector(normal, 0.006);
  m.lookAt(point.clone().add(normal));
  m.rotateZ(Math.random() * TAU);
  m.scale.setScalar(size);
  m.renderOrder = 4;
  return m;
}
