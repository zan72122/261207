'use strict';
// Shared helpers: maths, seeded noise, finishes, rounded solids and the
// small canvas textures that give the room its wood, tile and cloth grain.
const T = THREE,
  PI = Math.PI,
  TAU = PI * 2,
  sin = Math.sin,
  cos = Math.cos;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a, b, t) => a + (b - a) * t;
const smooth = (t) => clamp(t) ** 2 * (3 - 2 * clamp(t));
const damp = (a, b, k, dt) => mix(a, b, 1 - Math.exp(-k * dt));
const V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);

let seed = 283;
function rand() {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
}
const rr = (a, b) => a + (b - a) * rand();

function put(parent, o, x = 0, y = 0, z = 0) {
  parent.add(o);
  o.position.set(x, y, z);
  return o;
}
const group = (p, x, y, z) => put(p, new T.Group(), x, y, z);

function std(color, rough = 0.6, metal = 0, extra = {}) {
  const M = 'sheen' in extra || 'sheenColor' in extra ? T.MeshPhysicalMaterial : T.MeshStandardMaterial;
  return new M({ color, roughness: rough, metalness: metal, ...extra });
}
function phys(color, rough = 0.4, extra = {}) {
  return new T.MeshPhysicalMaterial({ color, roughness: rough, metalness: 0, ...extra });
}
function mesh(p, geo, m, x = 0, y = 0, z = 0, shadow = true) {
  const o = new T.Mesh(geo, m);
  o.castShadow = shadow;
  o.receiveShadow = true;
  return put(p, o, x, y, z);
}

// Rounded rectangle extruded with a soft bevel on every edge, centred.
const rbCache = {};
function rbox(w, h, d, r = 0.02, seg = 3) {
  const k = [w, h, d, r, seg].map((n) => n.toFixed(4)).join();
  if (rbCache[k]) return rbCache[k];
  r = Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4, d / 2 - 1e-4);
  const iw = w - 2 * r,
    ih = h - 2 * r,
    cr = Math.min(r * 0.9, iw / 2, ih / 2) + 1e-5;
  const s = new T.Shape();
  const x0 = -iw / 2,
    y0 = -ih / 2;
  s.moveTo(x0 + cr, y0);
  s.lineTo(x0 + iw - cr, y0);
  s.quadraticCurveTo(x0 + iw, y0, x0 + iw, y0 + cr);
  s.lineTo(x0 + iw, y0 + ih - cr);
  s.quadraticCurveTo(x0 + iw, y0 + ih, x0 + iw - cr, y0 + ih);
  s.lineTo(x0 + cr, y0 + ih);
  s.quadraticCurveTo(x0, y0 + ih, x0, y0 + ih - cr);
  s.lineTo(x0, y0 + cr);
  s.quadraticCurveTo(x0, y0, x0 + cr, y0);
  const g = new T.ExtrudeGeometry(s, {
    depth: Math.max(d - 2 * r, 1e-4),
    bevelEnabled: true,
    bevelThickness: r,
    bevelSize: r,
    bevelSegments: seg,
    curveSegments: 5,
  });
  g.translate(0, 0, -(d - 2 * r) / 2);
  g.computeVertexNormals();
  return (rbCache[k] = g);
}

function lathe(pts, seg = 28) {
  return new T.LatheGeometry(
    pts.map((p) => new T.Vector2(p[0], p[1])),
    seg
  );
}
// Smooth lathe: Catmull-Rom through the profile points.
function slathe(pts, seg = 28, n = 40) {
  const c = new T.SplineCurve(pts.map((p) => new T.Vector2(p[0], p[1])));
  return new T.LatheGeometry(c.getPoints(n), seg);
}
function tube(pts, r = 0.02, n = 40, rs = 10, closed = false) {
  const c = new T.CatmullRomCurve3(pts.map((p) => V3(...p)), closed);
  return new T.TubeGeometry(c, n, r, rs, closed);
}
const sphere = (r, w = 24, h = 16) => new T.SphereGeometry(r, w, h);
const cyl = (rt, rb, h, s = 24, open = false) => new T.CylinderGeometry(rt, rb, h, s, 1, open);

// ---- canvas textures ------------------------------------------------------
function canvas(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  draw(c.getContext('2d'), w, h);
  return c;
}
function tex(c, rx = 1, ry = 1, color = true) {
  const t = new T.CanvasTexture(c);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.repeat.set(rx, ry);
  t.anisotropy = 8;
  if (color) t.colorSpace = T.SRGBColorSpace;
  return t;
}
function speckle(g, w, h, n, a, dark = true) {
  for (let i = 0; i < n; i++) {
    g.fillStyle = dark ? `rgba(60,40,20,${a * rand()})` : `rgba(255,255,255,${a * rand()})`;
    g.fillRect(rand() * w, rand() * h, 1 + rand() * 2, 1 + rand() * 2);
  }
}

function woodCanvas(bump = false) {
  return canvas(1024, 1024, (g, w, h) => {
    const rows = 8;
    const ph = h / rows;
    for (let r = 0; r < rows; r++) {
      let x = -rand() * 400;
      while (x < w) {
        const len = 380 + rand() * 420;
        const base = bump ? 128 : 0;
        if (bump) g.fillStyle = `rgb(${base},${base},${base})`;
        else {
          const l = 62 + rand() * 9,
            hue = 30 + rand() * 6;
          g.fillStyle = `hsl(${hue},${40 + rand() * 12}%,${l}%)`;
        }
        g.fillRect(x, r * ph, len, ph);
        // grain
        for (let k = 0; k < 26; k++) {
          const yy = r * ph + rand() * ph;
          g.strokeStyle = bump
            ? `rgba(90,90,90,${0.25 + rand() * 0.3})`
            : `rgba(${110 + rand() * 30},${70 + rand() * 20},${35},${0.08 + rand() * 0.12})`;
          g.lineWidth = 0.6 + rand() * 1.6;
          g.beginPath();
          g.moveTo(x, yy);
          const amp = 2 + rand() * 5;
          for (let s = 0; s <= 12; s++) g.lineTo(x + (len * s) / 12, yy + sin(s * 0.9 + k) * amp * rand());
          g.stroke();
        }
        if (!bump && rand() < 0.35) {
          // a soft knot
          const kx = x + rand() * len,
            ky = r * ph + ph * (0.3 + rand() * 0.4);
          const gr = g.createRadialGradient(kx, ky, 1, kx, ky, 14);
          gr.addColorStop(0, 'rgba(110,62,30,0.45)');
          gr.addColorStop(1, 'rgba(110,62,30,0)');
          g.fillStyle = gr;
          g.fillRect(kx - 16, ky - 10, 32, 20);
        }
        // seams
        g.fillStyle = bump ? 'rgb(40,40,40)' : 'rgba(70,40,20,0.55)';
        g.fillRect(x, r * ph, 2, ph);
        x += len;
      }
      g.fillStyle = bump ? 'rgb(30,30,30)' : 'rgba(70,40,20,0.6)';
      g.fillRect(0, r * ph, w, 2);
    }
    if (!bump) speckle(g, w, h, 5000, 0.12);
  });
}

function tileCanvas(bump = false) {
  return canvas(512, 512, (g, w, h) => {
    const tw = 128,
      th = 64;
    g.fillStyle = bump ? 'rgb(40,40,40)' : '#d9d5cc';
    g.fillRect(0, 0, w, h);
    for (let r = 0; r < h / th; r++)
      for (let c = -1; c < w / tw + 1; c++) {
        const x = c * tw + (r % 2) * tw * 0.5,
          y = r * th;
        if (bump) {
          const gr = g.createLinearGradient(x, y, x, y + th);
          gr.addColorStop(0, 'rgb(230,230,230)');
          gr.addColorStop(0.5, 'rgb(215,215,215)');
          gr.addColorStop(1, 'rgb(190,190,190)');
          g.fillStyle = gr;
        } else {
          const l = 95 + rand() * 2.5;
          g.fillStyle = `hsl(${40 + rand() * 10},${18 + rand() * 8}%,${l}%)`;
        }
        g.beginPath();
        g.roundRect(x + 3, y + 3, tw - 6, th - 6, 5);
        g.fill();
      }
    if (!bump) speckle(g, w, h, 900, 0.05);
  });
}

function rugCanvas() {
  return canvas(1024, 512, (g, w, h) => {
    const cols = ['#f4e3c6', '#e9b8a4', '#f4e3c6', '#a9c9c0', '#f4e3c6', '#f0cf7a'];
    const band = h / 18;
    for (let i = 0; i < 18; i++) {
      g.fillStyle = cols[i % cols.length];
      g.fillRect(0, i * band, w, band);
    }
    // weave
    for (let y = 0; y < h; y += 4)
      for (let x = 0; x < w; x += 6) {
        g.fillStyle = `rgba(${(x + y) % 12 ? 255 : 90},${(x + y) % 12 ? 255 : 70},${(x + y) % 12 ? 255 : 50},0.07)`;
        g.fillRect(x + ((y / 4) % 2) * 3, y, 3, 2);
      }
    speckle(g, w, h, 4000, 0.1);
    speckle(g, w, h, 2000, 0.12, false);
  });
}

function drumCanvas() {
  return canvas(512, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, 0);
    for (let i = 0; i <= 10; i++) gr.addColorStop(i / 10, i % 2 ? '#c9ccd0' : '#e2e5e8');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    for (let y = 8; y < h; y += 16)
      for (let x = 8 + (y % 32 ? 8 : 0); x < w; x += 16) {
        const r = g.createRadialGradient(x, y, 0.5, x, y, 4);
        r.addColorStop(0, 'rgba(20,22,26,1)');
        r.addColorStop(0.7, 'rgba(40,42,46,0.9)');
        r.addColorStop(1, 'rgba(160,160,165,0)');
        g.fillStyle = r;
        g.beginPath();
        g.arc(x, y, 4.5, 0, TAU);
        g.fill();
      }
  });
}

function skyCanvas() {
  return canvas(512, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#8fc7ef');
    gr.addColorStop(0.62, '#cfe8f7');
    gr.addColorStop(1, '#f6f1e2');
    g.fillStyle = gr;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9; i++) {
      const cx = rand() * w,
        cy = 60 + rand() * 220;
      for (let k = 0; k < 7; k++) {
        const x = cx + (k - 3) * 22 + rand() * 10,
          y = cy + rand() * 14 - (k % 3) * 6,
          r = 20 + rand() * 26;
        const rg = g.createRadialGradient(x, y, 2, x, y, r);
        rg.addColorStop(0, 'rgba(255,255,255,0.85)');
        rg.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = rg;
        g.fillRect(x - r, y - r, r * 2, r * 2);
      }
    }
    // distant rooftops and a tree line
    g.fillStyle = 'rgba(120,150,130,0.9)';
    g.beginPath();
    g.moveTo(0, h);
    for (let x = 0; x <= w; x += 16) g.lineTo(x, h * 0.8 - 18 * Math.abs(sin(x * 0.03)) - 10 * rand());
    g.lineTo(w, h);
    g.fill();
    for (let i = 0; i < 6; i++) {
      g.fillStyle = ['#d9b8a0', '#c6cfd6', '#e6dcc6'][i % 3];
      const x = i * 90 + rand() * 30,
        bw = 50 + rand() * 30,
        bh = 30 + rand() * 50;
      g.fillRect(x, h * 0.86 - bh, bw, bh + 80);
      g.fillStyle = '#9b6b5a';
      g.beginPath();
      g.moveTo(x - 6, h * 0.86 - bh);
      g.lineTo(x + bw / 2, h * 0.86 - bh - 22);
      g.lineTo(x + bw + 6, h * 0.86 - bh);
      g.fill();
    }
  });
}

function fabricCanvas(base, line) {
  return canvas(256, 256, (g, w, h) => {
    g.fillStyle = base;
    g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2) {
      g.fillStyle = `rgba(0,0,0,${0.03 + 0.03 * (y % 4 === 0)})`;
      g.fillRect(0, y, w, 1);
    }
    for (let x = 0; x < w; x += 2) {
      g.fillStyle = `rgba(255,255,255,${0.03 * (x % 4 === 0)})`;
      g.fillRect(x, 0, 1, h);
    }
    if (line) {
      g.strokeStyle = line;
      g.lineWidth = 6;
      for (let y = 24; y < h; y += 64) {
        g.beginPath();
        g.moveTo(0, y);
        g.lineTo(w, y);
        g.stroke();
      }
    }
  });
}

// A pictogram sticker: a rubber toy behind a red "no" circle. No letters.
function stickerCanvas() {
  return canvas(256, 256, (g, w, h) => {
    g.fillStyle = '#fffdf6';
    g.beginPath();
    g.arc(128, 128, 124, 0, TAU);
    g.fill();
    g.fillStyle = '#ffcf33';
    g.beginPath();
    g.ellipse(120, 160, 62, 40, 0, 0, TAU);
    g.fill();
    g.beginPath();
    g.arc(150, 100, 32, 0, TAU);
    g.fill();
    g.fillStyle = '#ff8a1f';
    g.beginPath();
    g.moveTo(176, 98);
    g.lineTo(206, 106);
    g.lineTo(178, 114);
    g.fill();
    g.fillStyle = '#2b2b2b';
    g.beginPath();
    g.arc(156, 92, 6, 0, TAU);
    g.fill();
    g.strokeStyle = '#e23b3b';
    g.lineWidth = 22;
    g.beginPath();
    g.arc(128, 128, 104, 0, TAU);
    g.stroke();
    g.beginPath();
    g.moveTo(54, 54);
    g.lineTo(202, 202);
    g.stroke();
  });
}

// Soft radial blob used for contact shadows.
let shadowTex = null;
function contactShadow(p, w, d, opacity = 0.45, y = 0.002) {
  if (!shadowTex)
    shadowTex = tex(
      canvas(128, 128, (g) => {
        const r = g.createRadialGradient(64, 64, 4, 64, 64, 62);
        r.addColorStop(0, 'rgba(0,0,0,1)');
        r.addColorStop(0.5, 'rgba(0,0,0,0.55)');
        r.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = r;
        g.fillRect(0, 0, 128, 128);
      }),
      1,
      1,
      false
    );
  const m = new T.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity, depthWrite: false, color: 0x2a1c10 });
  const o = new T.Mesh(new T.PlaneGeometry(w, d), m);
  o.rotation.x = -PI / 2;
  o.renderOrder = 1;
  return put(p, o, 0, y, 0);
}

// Environment for reflections: a warm room with a bright window panel.
function makeEnvironment(renderer) {
  const s = new T.Scene();
  const room = new T.Mesh(new T.BoxGeometry(12, 7, 12), new T.MeshBasicMaterial({ color: 0x8a7e72, side: T.BackSide }));
  room.position.y = 2.5;
  s.add(room);
  const floor = new T.Mesh(new T.PlaneGeometry(12, 12), new T.MeshBasicMaterial({ color: 0x5c4634 }));
  floor.rotation.x = -PI / 2;
  floor.position.y = -0.99;
  s.add(floor);
  const panel = (c, w, h, x, y, z, ry = 0, rx = 0) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: c, side: T.DoubleSide }));
    m.position.set(x, y, z);
    m.rotation.set(rx, ry, 0);
    s.add(m);
  };
  panel(0xfff6e6, 3.6, 2.4, 1.5, 2.2, -5.9);
  panel(0xeaf5ff, 2.5, 2.0, 5.9, 2.4, 0.5, -PI / 2);
  panel(0xffeed8, 5, 5, 0, 5.9, 0, 0, PI / 2);
  panel(0xffffff, 1.2, 1.2, -3, 3.5, 3, PI / 3);
  const pm = new T.PMREMGenerator(renderer);
  const rt = pm.fromScene(s, 0.035);
  pm.dispose();
  return rt.texture;
}

// Tiny parts do not need to draw into the shadow map: fewer draw calls.
function trimShadows(root, min = 0.03) {
  const sc = new T.Vector3();
  root.traverse((o) => {
    if (!o.isMesh || o.isInstancedMesh || !o.castShadow) return;
    if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
    o.getWorldScale(sc);
    if (o.geometry.boundingSphere.radius * Math.max(sc.x, sc.y, sc.z) < min) o.castShadow = false;
  });
}
