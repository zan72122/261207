/* わたげの丘: 指をシュッとはらうと風がふき、わたげが運ばれる。
   風は粗い格子の流体（移流＋圧力投影）で解いているので、はらう向き・速さ・曲がり方で渦が変わる。 */
(() => {
  const TAU = Math.PI * 2;
  const PENTA = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5, 1567.98, 1760];

  TOYBOX.room({
    id: '07', slug: 'wataga', accent: '#8cc63f',

    create(api) {
      const { W, H, BLEED, clamp, lerp, smooth, rand, range, sfx } = api;
      const hyp = Math.hypot, sin = Math.sin, cos = Math.cos, abs = Math.abs, exp = Math.exp;

      /* ================= 地形 ================= */
      const ridge = x => 672 - 0.066 * x + 20 * sin(x * 0.0042 + 0.8);
      const midRidge = x => 520 + 26 * sin(x * 0.0046 + 2.2) - 20 * sin(x * 0.0019);
      const groundY = (x, d) => lerp(ridge(x), 1044, d);
      const depthS = d => 0.52 + 0.62 * d;
      const HOME = { x: 1158, y: 852, s: 1.34 };

      /* ================= 絵の部品（焼いておく）================= */
      function pappus(g, cx, cy, len, n, spread, lw, squash) {
        // 横から見た わたげの傘
        const ang = []; for (let i = 0; i < n; i++) ang.push(-Math.PI / 2 + (i / (n - 1) * 2 - 1) * spread + range(-0.03, 0.03));
        const lens = ang.map(a => len * (0.9 + 0.12 * rand()) * (1 - squash * abs(cos(a))));
        for (const [dx, dy, col, w] of [[lw * 0.8, lw * 1.3, 'rgba(70,116,140,.17)', lw * 1.3], [0, 0, 'rgba(255,255,255,.93)', lw]]) {
          g.strokeStyle = col; g.lineCap = 'round';
          for (let i = 0; i < n; i++) {
            const a = ang[i], L = lens[i], ex = cx + cos(a) * L, ey = cy + sin(a) * L, bend = cos(a) * L * 0.2;
            g.lineWidth = w; g.beginPath(); g.moveTo(cx + dx, cy + dy);
            g.quadraticCurveTo(cx + cos(a) * L * 0.5 + dx - bend * 0.2, cy + sin(a) * L * 0.5 + dy - abs(bend) * 0.7, ex + dx, ey + dy); g.stroke();
            g.lineWidth = w * 0.5; g.beginPath();
            for (const [u, q] of [[0.72, 0.7], [0.88, 0.9], [1, 0.6]]) {
              const mx = cx + (ex - cx) * u, my = cy + (ey - cy) * u - abs(bend) * 0.5 * (1 - u), l = len * 0.13 * q;
              g.moveTo(mx + dx, my + dy); g.lineTo(mx + cos(a + 0.75) * l + dx, my + sin(a + 0.75) * l + dy);
              g.moveTo(mx + dx, my + dy); g.lineTo(mx + cos(a - 0.75) * l + dx, my + sin(a - 0.75) * l + dy);
            }
            g.stroke();
          }
        }
      }
      // 正面から見た傘（頭についている1つぶ）
      const discPaint = (hi, sh) => g => {
        const c = 40, gl = g.createRadialGradient(c, c, 2, c, c, 36);
        gl.addColorStop(0, sh ? 'rgba(206,228,196,.26)' : 'rgba(255,255,255,.34)'); gl.addColorStop(0.7, sh ? 'rgba(206,228,200,.14)' : 'rgba(255,255,255,.16)'); gl.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = gl; g.fillRect(0, 0, 80, 80); g.lineCap = 'round';
        const n = 17;
        for (let i = 0; i < n; i++) {
          const a = i / n * TAU + range(-0.08, 0.08), L = 33 * range(0.86, 1.04), ex = c + cos(a) * L, ey = c + sin(a) * L, k = range(-4, 4);
          if (!sh) { g.strokeStyle = 'rgba(84,130,84,.16)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(c + 1, c + 1.6); g.lineTo(ex + 1, ey + 1.6); g.stroke(); }
          g.strokeStyle = hi; g.lineWidth = 1.25; g.beginPath(); g.moveTo(c, c); g.quadraticCurveTo(c + cos(a) * L * 0.5 - sin(a) * k, c + sin(a) * L * 0.5 + cos(a) * k, ex, ey); g.stroke();
          g.lineWidth = 0.75; g.beginPath();
          for (const u of [0.76, 0.95]) { const mx = c + cos(a) * L * u, my = c + sin(a) * L * u; for (const q of [-0.8, 0.8]) { g.moveTo(mx, my); g.lineTo(mx + cos(a + q) * 5, my + sin(a + q) * 5); } }
          g.stroke();
        }
      };
      const discF = api.layer(80, 80, discPaint('rgba(255,255,255,.97)', false), 2);
      const discB = api.layer(80, 80, discPaint('rgba(214,234,204,.70)', true), 1.5);
      const SEED = { w: 76, h: 104, jx: 38, jy: 46 };
      const seedImg = api.layer(SEED.w, SEED.h, g => {
        const gl = g.createRadialGradient(38, 28, 3, 38, 28, 36); gl.addColorStop(0, 'rgba(255,255,255,.42)'); gl.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = gl; g.fillRect(0, 0, 76, 70);
        g.strokeStyle = 'rgba(94,122,84,.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(39, 47); g.lineTo(39, 84); g.stroke();
        g.strokeStyle = '#f6f1da'; g.lineWidth = 2; g.beginPath(); g.moveTo(38, 46); g.lineTo(38, 84); g.stroke();
        pappus(g, 38, 46, 36, 13, 1.30, 1.55, 0.05);
        const s = g.createLinearGradient(33, 0, 43, 0); s.addColorStop(0, '#c98f4c'); s.addColorStop(1, '#8a5a2c');
        g.fillStyle = s; g.beginPath(); g.moveTo(38, 80); g.quadraticCurveTo(44, 90, 38, 101); g.quadraticCurveTo(32, 90, 38, 80); g.fill();
      }, 2);
      const UMB = { w: 320, h: 260, jx: 160, jy: 196, r: 140 };
      const umbImg = api.layer(UMB.w, UMB.h, g => {
        const gl = g.createRadialGradient(150, 110, 10, 160, 130, 150);
        gl.addColorStop(0, 'rgba(255,255,255,.85)'); gl.addColorStop(0.6, 'rgba(255,255,255,.42)'); gl.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = gl; g.fillRect(0, 0, 320, 260);
        pappus(g, 160, 196, 140, 33, 1.42, 2.6, 0.02);
        const c = g.createRadialGradient(156, 190, 1, 160, 196, 14); c.addColorStop(0, '#fffbe6'); c.addColorStop(1, '#d9cf9c');
        g.fillStyle = c; g.beginPath(); g.arc(160, 196, 9, 0, TAU); g.fill();
      }, 1.5);

      // 花の顔
      function dandelionFace(g, cx, cy, r, sq, fine) {
        g.save(); g.translate(cx, cy); g.scale(1, sq);
        if (!fine) { g.fillStyle = 'rgba(70,96,20,.25)'; g.beginPath(); g.ellipse(r * 0.05, r * 0.14, r * 0.98, r * 0.96, 0, 0, TAU); g.fill(); }
        const rings = fine ? [[1, 38, '#e8930c', '#ffc21a'], [0.88, 34, '#ee9f10', '#ffcd22'], [0.75, 30, '#f0a412', '#ffd630'], [0.61, 25, '#f2a812', '#ffdd3e'], [0.47, 19, '#f3a911', '#ffe354'], [0.33, 13, '#f0a310', '#ffe25a'], [0.2, 8, '#ec9a0e', '#ffd844']]
          : [[1, 17, '#e58f0c', '#ffca1e'], [0.74, 13, '#ee9e10', '#ffd932'], [0.48, 9, '#f0a312', '#ffe654'], [0.26, 5, '#ec9a0e', '#ffdc48']];
        for (const [k, n, dark, light] of rings) {
          const L = r * k, o = rand() * 6;
          for (let i = 0; i < n; i++) {
            const a = i / n * TAU + o + range(-0.05, 0.05), l = L * range(0.9, 1.05), wd = L * Math.PI / n * 1.12;
            g.save(); g.rotate(a);
            const gr = g.createLinearGradient(0, 0, l, 0); gr.addColorStop(0.2, dark); gr.addColorStop(0.92, light);
            g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(l * 0.62, -wd * 1.05, l * 0.97, -wd * 0.62); g.lineTo(l * 0.93, -wd * 0.2); g.lineTo(l, 0); g.lineTo(l * 0.93, wd * 0.2); g.lineTo(l * 0.97, wd * 0.62); g.quadraticCurveTo(l * 0.62, wd * 1.05, 0, 0); g.fill();
            g.strokeStyle = 'rgba(214,124,8,.30)'; g.lineWidth = r * 0.012 + 0.25; g.beginPath(); g.moveTo(l * 0.3, wd * 0.5); g.quadraticCurveTo(l * 0.62, wd * 0.98, l * 0.97, wd * 0.62); g.stroke();
            g.restore();
          }
        }
        const c = g.createRadialGradient(0, 0, 1, 0, 0, r * 0.5); c.addColorStop(0, 'rgba(238,140,10,.42)'); c.addColorStop(1, 'rgba(238,150,10,0)');
        g.fillStyle = c; g.beginPath(); g.arc(0, 0, r * 0.5, 0, TAU); g.fill();
        const hi = g.createRadialGradient(-r * 0.4, -r * 0.45, r * 0.05, -r * 0.3, -r * 0.35, r * 0.9); hi.addColorStop(0, 'rgba(255,255,225,.42)'); hi.addColorStop(1, 'rgba(255,255,225,0)');
        g.fillStyle = hi; g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
        g.restore();
      }
      function petalFace(g, cx, cy, r, sq, n, dark, light, core) {
        g.save(); g.translate(cx, cy); g.scale(1, sq);
        g.fillStyle = 'rgba(60,90,30,.22)'; g.beginPath(); g.arc(1.5, 3.5, r * 0.94, 0, TAU); g.fill();
        for (let i = 0; i < n; i++) {
          g.save(); g.rotate(i / n * TAU + 0.2);
          const gr = g.createLinearGradient(0, 0, r, 0); gr.addColorStop(0.1, dark); gr.addColorStop(0.75, light);
          g.fillStyle = gr; const w = r * Math.sin(Math.PI / n) * 1.18;
          g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(r * 0.4, -w * 1.1, r * 1.02, -w * 1.1, r, 0); g.bezierCurveTo(r * 1.02, w * 1.1, r * 0.4, w * 1.1, 0, 0); g.fill(); g.restore();
        }
        const c = g.createRadialGradient(-2, -2, 1, 0, 0, r * 0.32); c.addColorStop(0, '#fff2a0'); c.addColorStop(1, core);
        g.fillStyle = c; g.beginPath(); g.arc(0, 0, r * 0.3, 0, TAU); g.fill(); g.restore();
      }
      function stemOn(g, x, y0, y1, w) {
        const s = g.createLinearGradient(x - w, 0, x + w, 0); s.addColorStop(0, '#d3ee8c'); s.addColorStop(0.45, '#9fcf56'); s.addColorStop(1, '#4f8c2e');
        g.strokeStyle = s; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 1, y0); g.quadraticCurveTo(x + 3, (y0 + y1) / 2, x + 0.01, y1); g.stroke();
      }
      function leafPair(g) { for (const [a, l, c] of [[-2.5, 30, '#5d9e38'], [-0.62, 32, '#4e8e30'], [-2.0, 22, '#86c24a']]) { g.save(); g.translate(46, 116); g.rotate(a); g.fillStyle = c; g.beginPath(); g.moveTo(0, -2); g.quadraticCurveTo(l * 0.6, -8, l, 0); g.quadraticCurveTo(l * 0.6, 7, 0, 2); g.fill(); g.restore(); } }
      const FL = { w: 92, h: 122, ax: 46, ay: 118 };
      const flowerImg = [
        g => { leafPair(g); stemOn(g, 46, 117, 40, 6.4); dandelionFace(g, 46, 34, 32, 0.8); },
        g => { leafPair(g); stemOn(g, 46, 117, 40, 6); petalFace(g, 46, 34, 28, 0.86, 8, '#f07fa6', '#ffc4d8', '#eda21c'); },
        g => { leafPair(g); stemOn(g, 46, 117, 40, 6); petalFace(g, 46, 34, 28, 0.86, 11, '#e6ecdf', '#ffffff', '#f0ab1e'); },
        g => { leafPair(g); stemOn(g, 46, 117, 40, 6); petalFace(g, 46, 34, 26, 0.86, 6, '#9c86e0', '#d3c6fb', '#f0b93c'); },
      ].map(p => api.layer(FL.w, FL.h, p, 1.6));
      const miniImg = api.layer(FL.w, FL.h, g => {
        stemOn(g, 46, 117, 40, 6);
        const sh = g.createRadialGradient(48, 40, 6, 48, 40, 36); sh.addColorStop(0, 'rgba(50,96,40,.34)'); sh.addColorStop(1, 'rgba(50,96,40,0)'); g.fillStyle = sh; g.fillRect(0, 0, 92, 90);
        for (let i = 0; i < 15; i++) { const a = i * 2.399, r = 22 * Math.sqrt(i / 15); g.save(); g.translate(46 + cos(a) * r, 35 + sin(a) * r * 0.95); g.rotate(a); g.scale(1 - r / 40, 1); g.drawImage(discF, -13, -13, 26, 26); g.restore(); }
      }, 1.6);
      const bigFlower = api.layer(220, 220, g => dandelionFace(g, 110, 106, 96, 0.96, true), 1.25);
      const budImg = api.layer(80, 90, g => {
        for (let i = 0; i < 9; i++) { const a = (i / 8 * 2 - 1) * 0.42; g.save(); g.translate(40, 78); g.rotate(a); const q = g.createLinearGradient(0, -70, 0, 0); q.addColorStop(0, '#ffd93a'); q.addColorStop(1, '#eda216'); g.fillStyle = q; g.beginPath(); g.ellipse(0, -44, 6, 28, 0, 0, TAU); g.fill(); g.restore(); }
        for (let i = 0; i < 7; i++) { const a = (i / 6 * 2 - 1) * 0.62; g.save(); g.translate(40, 82); g.rotate(a); const q = g.createLinearGradient(-8, -30, 8, 0); q.addColorStop(0, '#b2da60'); q.addColorStop(1, '#5d9834'); g.fillStyle = q; g.beginPath(); g.moveTo(-8, 0); g.quadraticCurveTo(-9, -28, 0, -48); g.quadraticCurveTo(9, -28, 8, 0); g.fill(); g.restore(); }
      }, 1.5);
      const coreImg = api.layer(60, 60, g => {
        const c = g.createRadialGradient(24, 22, 2, 30, 30, 22); c.addColorStop(0, '#fbfbe4'); c.addColorStop(0.6, '#dfe8b0'); c.addColorStop(1, '#a5c06c');
        g.fillStyle = c; g.beginPath(); g.arc(30, 30, 19, 0, TAU); g.fill();
        g.fillStyle = 'rgba(150,140,80,.5)'; for (let i = 0; i < 26; i++) { const a = i * 2.399, r = 17 * Math.sqrt(i / 26); g.beginPath(); g.arc(30 + cos(a) * r, 30 + sin(a) * r, 1.4, 0, TAU); g.fill(); }
      }, 2);
      const haloImg = api.layer(200, 200, g => {
        const c = g.createRadialGradient(106, 110, 20, 105, 108, 84); c.addColorStop(0, 'rgba(38,92,48,.34)'); c.addColorStop(0.6, 'rgba(38,92,48,.20)'); c.addColorStop(1, 'rgba(38,88,38,0)');
        g.fillStyle = c; g.fillRect(0, 0, 200, 200);
        const w = g.createRadialGradient(92, 90, 8, 100, 100, 82); w.addColorStop(0, 'rgba(255,255,255,.42)'); w.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = w; g.fillRect(0, 0, 200, 200);
      }, 0.5);
      const softImg = api.layer(100, 100, g => { const c = g.createRadialGradient(50, 50, 2, 50, 50, 50); c.addColorStop(0, 'rgba(30,72,24,.55)'); c.addColorStop(1, 'rgba(30,72,24,0)'); g.fillStyle = c; g.fillRect(0, 0, 100, 100); }, 0.6);
      const glowImg = api.layer(100, 100, g => { const c = g.createRadialGradient(50, 50, 2, 50, 50, 50); c.addColorStop(0, 'rgba(255,246,190,.9)'); c.addColorStop(1, 'rgba(255,240,170,0)'); g.fillStyle = c; g.fillRect(0, 0, 100, 100); }, 0.6);
      const leafImg = api.layer(300, 120, g => {
        // たんぽぽの葉（地面に広がるギザギザの葉）
        for (const [a, l, W0, c0, c1] of [[-2.98, 138, 19, '#3f7d2a', '#6fb03e'], [-0.16, 138, 19, '#38742a', '#63a438'], [-2.66, 122, 19, '#4c8c30', '#8cc84c'], [-0.50, 122, 19, '#448430', '#7cba42'], [-2.22, 88, 16, '#5c9e38', '#a6d85a'], [-0.94, 88, 16, '#549634', '#96cc50'], [-1.72, 62, 13, '#6aac3e', '#b4e066']]) {
          g.save(); g.translate(150, 108); g.rotate(a);
          const up = [], n = 6, prof = u => Math.sin(Math.PI * Math.pow(u, 1.35) * 0.93 + 0.14) * W0;
          for (let i = 0; i < n; i++) { const u0 = (i + 0.35) / n, u1 = (i + 0.92) / n; up.push([l * u0, prof(u0) * 0.62], [l * (u1 - 0.10), prof(u1) * 1.05]); }
          const path = () => { g.beginPath(); g.moveTo(0, -2.5); for (let i = 0; i < up.length; i += 2) { g.quadraticCurveTo(up[i][0], -up[i][1] * 0.7, up[i + 1][0], -up[i + 1][1]); g.quadraticCurveTo(up[i + 1][0] + 5, -up[i + 1][1] * 0.8, up[i + 1][0] + 6, -up[i + 1][1] * 0.55); } g.quadraticCurveTo(l, -4, l * 1.02, 0); for (let i = up.length - 2; i >= 0; i -= 2) { g.lineTo(up[i + 1][0] + 6, up[i + 1][1] * 0.55); g.quadraticCurveTo(up[i + 1][0] + 5, up[i + 1][1] * 0.8, up[i + 1][0], up[i + 1][1]); g.quadraticCurveTo(up[i][0], up[i][1] * 0.7, i ? up[i - 1][0] + 6 : 0, i ? up[i - 1][1] * 0.55 : 2.5); } g.closePath(); };
          g.save(); g.translate(3, 5); g.fillStyle = 'rgba(28,70,22,.22)'; path(); g.fill(); g.restore();
          const q = g.createLinearGradient(0, -W0, 0, W0); q.addColorStop(0, c1); q.addColorStop(0.5, c1); q.addColorStop(0.52, c0); q.addColorStop(1, c0); g.fillStyle = q; path(); g.fill();
          const e = g.createLinearGradient(0, 0, l, 0); e.addColorStop(0, 'rgba(30,80,24,.35)'); e.addColorStop(0.35, 'rgba(30,80,24,0)'); g.fillStyle = e; path(); g.fill();
          g.strokeStyle = 'rgba(214,240,150,.38)'; g.lineWidth = 1.8; g.lineCap = 'round'; g.beginPath(); g.moveTo(10, 0); g.lineTo(l * 0.92, 0); g.stroke(); g.restore();
        }
      }, 1.4);

      // 草の束: 奥/中/手前 × 形3 × ふつう/風でひるがえった明るい色
      const TF = { w: 110, h: 84 };
      const TCOL = [[['#8fc54c', '#c3e577'], ['#a4d460', '#e2f5a4']], [['#6fae3a', '#aad95c'], ['#8ac44c', '#d3f08a']], [['#4d9130', '#8cc84a'], ['#6bac3e', '#bfe670']]];
      const tuftImg = TCOL.map(shades => [0, 1, 2].map(k => {
        const bl = []; const n = 6 + k; for (let i = 0; i < n; i++) { const u = (i + 0.5) / n * 2 - 1; bl.push([55 + u * 26 + range(-3, 3), u * range(10, 26) + range(-6, 6), range(38, 78) * (1 - abs(u) * 0.28), range(4, 6.6), rand()]); }
        bl.sort((a, b) => b[2] - a[2]);
        return shades.map(([c0, c1]) => api.layer(TF.w, TF.h, g => {
          for (const [x, lean, h, w, r] of bl) {
            const q = g.createLinearGradient(0, TF.h, 0, TF.h - h); q.addColorStop(0, c0); q.addColorStop(0.35, c0); q.addColorStop(1, c1);
            g.globalAlpha = 0.86 + r * 0.14; g.fillStyle = q; g.beginPath(); g.moveTo(x - w / 2, TF.h); g.quadraticCurveTo(x - w * 0.4 + lean * 0.2, TF.h - h * 0.55, x + lean, TF.h - h); g.quadraticCurveTo(x + w * 0.6 + lean * 0.3, TF.h - h * 0.5, x + w / 2, TF.h); g.fill();
          }
        }, 1.5));
      }));

      // 空・遠い丘・中の丘（動かないもの）
      const MILL = { x: 1012, base: 512, hub: 300, r: 122 };
      const LINE = { x0: 52, x1: 322, y: 372, base: 566 };
      const bg = api.layer(BLEED.w, BLEED.h, g => {
        g.translate(-BLEED.x, -BLEED.y);
        const s = g.createLinearGradient(0, -60, 0, 600); s.addColorStop(0, '#58b4ec'); s.addColorStop(0.5, '#93d6f6'); s.addColorStop(0.86, '#d2f0f6'); s.addColorStop(1, '#eafaf0');
        g.fillStyle = s; g.fillRect(BLEED.x, BLEED.y, BLEED.w, BLEED.h);
        const sun = g.createRadialGradient(-10, -40, 20, -10, -40, 760); sun.addColorStop(0, 'rgba(255,253,232,1)'); sun.addColorStop(0.16, 'rgba(255,253,236,.72)'); sun.addColorStop(0.45, 'rgba(250,254,250,.26)'); sun.addColorStop(1, 'rgba(240,252,255,0)');
        g.fillStyle = sun; g.fillRect(BLEED.x, BLEED.y, BLEED.w, 900);
        const hill = (f, c0, c1, y1) => { const q = g.createLinearGradient(0, y1 - 120, 0, y1 + 170); q.addColorStop(0, c0); q.addColorStop(1, c1); g.fillStyle = q; g.beginPath(); g.moveTo(BLEED.x, H + 60); for (let x = BLEED.x; x <= BLEED.x + BLEED.w; x += 20) g.lineTo(x, f(x)); g.lineTo(BLEED.x + BLEED.w, H + 60); g.fill(); };
        const tree = (x, y, r, c0, c1) => { g.fillStyle = 'rgba(60,110,70,.16)'; g.beginPath(); g.ellipse(x + r * 0.5, y, r * 1.2, r * 0.26, 0, 0, TAU); g.fill(); g.fillStyle = '#b08a5c'; g.fillRect(x - r * 0.09, y - r * 0.6, r * 0.18, r * 0.62); const q = g.createRadialGradient(x - r * 0.35, y - r * 1.55, r * 0.1, x, y - r * 1.15, r); q.addColorStop(0, c1); q.addColorStop(1, c0); g.fillStyle = q; g.beginPath(); g.arc(x, y - r * 1.15, r * 0.86, 0, TAU); g.arc(x - r * 0.5, y - r * 0.8, r * 0.52, 0, TAU); g.arc(x + r * 0.52, y - r * 0.82, r * 0.5, 0, TAU); g.fill(); };
        const f1 = x => 448 + 34 * sin(x * 0.0052 + 1) + 16 * sin(x * 0.011), f2 = x => 486 + 30 * sin(x * 0.0039 + 4.1);
        hill(f1, '#bfe6d6', '#a9dcc0', 430);
        for (let i = 0; i < 26; i++) { const x = BLEED.x + 40 + i * 72 + range(-22, 22); tree(x, f1(x) + 6, range(9, 16), '#8fcdb2', '#b9e6cd'); }
        hill(f2, '#b4e2a4', '#96d17f', 470);
        for (let i = 0; i < 15; i++) { const x = BLEED.x + 60 + i * 125 + range(-40, 40); tree(x, f2(x) + 8, range(17, 27), '#72b967', '#b2e08e'); }
        hill(midRidge, '#cdeb95', '#9bd077', 520);
        { const q = g.createLinearGradient(0, 540, 0, 720); q.addColorStop(0, 'rgba(226,246,214,0)'); q.addColorStop(1, 'rgba(226,246,214,.55)'); g.fillStyle = q; g.fillRect(BLEED.x, 540, BLEED.w, 200); }
        // 中の丘の草地の光と畑の筋
        for (let i = 0; i < 26; i++) { const x = range(BLEED.x, BLEED.x + BLEED.w), y = midRidge(x) + range(20, 120), r = range(70, 170), q = g.createRadialGradient(x, y, 4, x, y, r), li = i % 2; q.addColorStop(0, li ? 'rgba(238,252,170,.26)' : 'rgba(70,140,50,.14)'); q.addColorStop(1, 'rgba(120,180,80,0)'); g.save(); g.beginPath(); g.moveTo(BLEED.x, H); for (let u = BLEED.x; u <= BLEED.x + BLEED.w; u += 30) g.lineTo(u, midRidge(u) + 1); g.lineTo(BLEED.x + BLEED.w, H); g.clip(); g.translate(0, y); g.scale(1, 0.34); g.translate(0, -y); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); }
        for (let i = 0; i < 620; i++) { const x = range(BLEED.x, BLEED.x + BLEED.w), y = midRidge(x) + 2 + Math.pow(rand(), 1.4) * 170, h = range(4, 9) + (y - 500) * 0.03; g.strokeStyle = rand() < 0.5 ? 'rgba(238,252,190,.5)' : 'rgba(100,168,76,.26)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x, y - h * 0.6, x + range(-3, 4), y - h); g.stroke(); }
        tree(610, midRidge(610) + 10, 34, '#5fae4a', '#b6e47a'); tree(664, midRidge(664) + 14, 25, '#68b550', '#bfe985'); tree(1330, midRidge(1330) + 16, 40, '#5aa947', '#b0e076'); tree(-90, midRidge(-90) + 16, 44, '#5aa947', '#b0e076'); tree(1500, midRidge(1500) + 16, 36, '#5fae4a', '#b6e47a');
        // 風車の塔
        { const m = MILL; g.fillStyle = 'rgba(50,100,40,.24)'; g.beginPath(); g.ellipse(m.x + 34, m.base + 2, 92, 15, 0.03, 0, TAU); g.fill();
          const q = g.createLinearGradient(m.x - 46, 0, m.x + 48, 0); q.addColorStop(0, '#fffaf0'); q.addColorStop(0.45, '#fbecd2'); q.addColorStop(1, '#d9b88c');
          g.fillStyle = q; g.beginPath(); g.moveTo(m.x - 48, m.base); g.lineTo(m.x - 31, m.hub + 6); g.lineTo(m.x + 31, m.hub + 6); g.lineTo(m.x + 48, m.base); g.quadraticCurveTo(m.x, m.base + 13, m.x - 48, m.base); g.fill();
          g.fillStyle = 'rgba(190,140,90,.20)'; for (let i = 0; i < 16; i++) { const y = m.hub + 40 + (i % 8) * 21, hw = lerp(30, 46, (y - m.hub) / 212); g.fillRect(m.x + range(-hw + 4, hw - 22), y, range(11, 18), 7); }
          const rf = g.createLinearGradient(m.x - 44, 0, m.x + 44, 0); rf.addColorStop(0, '#ff9f7a'); rf.addColorStop(1, '#d2603f'); g.fillStyle = rf; g.beginPath(); g.moveTo(m.x - 43, m.hub + 14); g.quadraticCurveTo(m.x - 34, m.hub - 48, m.x, m.hub - 58); g.quadraticCurveTo(m.x + 34, m.hub - 48, m.x + 43, m.hub + 14); g.quadraticCurveTo(m.x, m.hub + 24, m.x - 43, m.hub + 14); g.fill();
          g.fillStyle = 'rgba(255,240,220,.35)'; g.beginPath(); g.ellipse(m.x - 17, m.hub - 22, 7, 20, 0.35, 0, TAU); g.fill();
          g.fillStyle = '#a56a3e'; g.beginPath(); g.moveTo(m.x - 15, m.base + 5); g.lineTo(m.x - 15, m.base - 30); g.arc(m.x, m.base - 30, 15, Math.PI, 0); g.lineTo(m.x + 15, m.base + 5); g.fill(); g.fillStyle = '#c98a55'; g.beginPath(); g.moveTo(m.x - 11, m.base + 5); g.lineTo(m.x - 11, m.base - 29); g.arc(m.x, m.base - 29, 11, Math.PI, 0); g.lineTo(m.x + 11, m.base + 5); g.fill(); g.fillStyle = '#ffe6a0'; g.beginPath(); g.arc(m.x + 6, m.base - 14, 2.4, 0, TAU); g.fill();
        }
        // ものほしの柱
        for (const x of [LINE.x0, LINE.x1]) {
          g.fillStyle = 'rgba(50,100,40,.24)'; g.beginPath(); g.ellipse(x + 20, LINE.base + 1, 34, 7, 0, 0, TAU); g.fill();
          const q = g.createLinearGradient(x - 6, 0, x + 6, 0); q.addColorStop(0, '#e9bd84'); q.addColorStop(1, '#a87443'); g.fillStyle = q; g.beginPath(); g.moveTo(x - 6, LINE.base); g.lineTo(x - 5, LINE.y - 14); g.arc(x, LINE.y - 14, 5, Math.PI, 0); g.lineTo(x + 6, LINE.base); g.quadraticCurveTo(x, LINE.base + 4, x - 6, LINE.base); g.fill();
        }
      });
      // 手前の大きな斜面
      const GY = 540;
      const ground = api.layer(BLEED.w, BLEED.y + BLEED.h - GY, g => {
        g.translate(-BLEED.x, -GY);
        g.beginPath(); g.moveTo(BLEED.x, H + 60); for (let x = BLEED.x; x <= BLEED.x + BLEED.w; x += 16) g.lineTo(x, ridge(x)); g.lineTo(BLEED.x + BLEED.w, H + 60); g.closePath();
        g.save(); g.clip();
        const q = g.createLinearGradient(20, 590, 80, 1084); q.addColorStop(0, '#b4df58'); q.addColorStop(0.24, '#98d14c'); q.addColorStop(0.62, '#74b63e'); q.addColorStop(1, '#4c9030');
        g.fillStyle = q; g.fillRect(BLEED.x, GY, BLEED.w, 600);
        for (let i = 0; i < 44; i++) { const x = range(BLEED.x, BLEED.x + BLEED.w), y = range(640, 1070), r = range(90, 260), l = i % 2, c = g.createRadialGradient(x, y, 4, x, y, r); c.addColorStop(0, l ? 'rgba(232,250,140,.22)' : 'rgba(44,110,36,.16)'); c.addColorStop(1, 'rgba(120,180,60,0)'); g.save(); g.translate(0, y); g.scale(1, 0.36); g.translate(0, -y); g.fillStyle = c; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); }
        g.lineCap = 'round';
        const pts = []; for (let i = 0; i < 2600; i++) { const x = range(BLEED.x, BLEED.x + BLEED.w), d = Math.pow(rand(), 0.8); pts.push([x, groundY(x, d), d]); } pts.sort((a, b) => a[1] - b[1]);
        for (const [x, y, d] of pts) { const h = (9 + 20 * d) * range(0.6, 1.2), u = rand(); g.strokeStyle = u < 0.42 ? `rgba(214,243,128,${0.5 - d * 0.16})` : u < 0.8 ? `rgba(62,130,40,${0.2 + d * 0.16})` : `rgba(150,208,80,.5)`; g.lineWidth = 1.4 + d * 2; g.beginPath(); g.moveTo(x, y + 3); g.quadraticCurveTo(x, y - h * 0.6, x + range(-0.4, 0.5) * h, y - h); g.stroke(); }
        g.restore();
        // 尾根は草でふちどる
        for (let i = 0; i < 900; i++) { const x = range(BLEED.x, BLEED.x + BLEED.w), h = range(5, 15), u = rand(); g.strokeStyle = u < 0.55 ? 'rgba(198,234,108,.9)' : u < 0.8 ? 'rgba(160,212,84,.9)' : 'rgba(232,250,164,.85)'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(x, ridge(x) + 4); g.quadraticCurveTo(x, ridge(x) - h * 0.5, x + range(-5, 6), ridge(x) - h); g.stroke(); }
      });
      // いちばん手前のぼけた草花（低い解像度で焼いてぼかす）
      const FRONT_Y = 900;
      const front = api.layer(BLEED.w, 184, g => {
        g.translate(-BLEED.x, -FRONT_Y);
        for (let i = 0; i < 150; i++) {
          const x = range(BLEED.x, BLEED.x + BLEED.w), e = clamp(abs(x - 660) / 760, 0, 1), h = 22 + 118 * e * e * range(0.6, 1.1) + range(0, 18), l = range(-24, 24), w = range(9, 17);
          g.fillStyle = ['rgba(58,122,36,.85)', 'rgba(82,150,46,.8)', 'rgba(118,182,62,.75)'][i % 3]; g.beginPath(); g.moveTo(x - w, 1090); g.quadraticCurveTo(x - w * 0.4, 1064 - h * 0.5, x + l, 1062 - h); g.quadraticCurveTo(x + w * 0.8, 1064 - h * 0.4, x + w, 1090); g.fill();
        }
      }, 0.2);
      const cloudImg = [0, 1, 2].map(k => api.layer(320, 170, g => {
        const b = [[66, 98, 34], [116, 78, 46], [176, 66, 54], [226, 86, 42], [264, 104, 28], [146, 104, 40], [200, 106, 38]].map(([x, y, r]) => [x + range(-9, 9), y + range(-4, 6), r * range(0.85, 1.08)]);
        for (const pass of [0, 1]) for (const [x, y, r] of b) { const c = g.createRadialGradient(x - r * 0.35, y - r * 0.45, r * 0.1, x, y, r); if (pass) { c.addColorStop(0, 'rgba(255,255,255,1)'); c.addColorStop(0.7, 'rgba(255,255,255,.75)'); c.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = c; } else g.fillStyle = 'rgba(196,224,240,.75)'; g.beginPath(); g.arc(x, y + (pass ? 0 : 6), r * (pass ? 1 : 0.96), 0, TAU); g.fill(); }
      }, 1));
      const rotorImg = api.layer(270, 270, g => {
        g.translate(135, 135);
        for (let i = 0; i < 4; i++) {
          g.save(); g.rotate(i * TAU / 4);
          g.fillStyle = 'rgba(80,60,40,.18)'; g.fillRect(8, -20, 26, -94);
          const c = g.createLinearGradient(4, 0, 34, 0); c.addColorStop(0, ['#ffb3a0', '#ffe08a', '#a7dcf2', '#fff3d6'][i]); c.addColorStop(1, ['#f58a74', '#f8c451', '#74bfe2', '#eed9a8'][i]);
          g.fillStyle = c; g.beginPath(); g.moveTo(3, -22); g.lineTo(33, -30); g.quadraticCurveTo(38, -72, 32, -119); g.lineTo(3, -119); g.fill();
          g.strokeStyle = 'rgba(150,100,60,.45)'; g.lineWidth = 2; for (let j = 0; j < 4; j++) { g.beginPath(); g.moveTo(2, -44 - j * 22); g.lineTo(35, -46 - j * 22); g.stroke(); }
          const p = g.createLinearGradient(-4, 0, 4, 0); p.addColorStop(0, '#d8a56e'); p.addColorStop(1, '#94633a'); g.fillStyle = p; g.beginPath(); g.moveTo(-4.5, 0); g.lineTo(-2.5, -124); g.lineTo(3, -124); g.lineTo(4.5, 0); g.fill(); g.restore();
        }
        const c = g.createRadialGradient(-4, -5, 1, 0, 0, 13); c.addColorStop(0, '#ffe2a8'); c.addColorStop(1, '#b77842'); g.fillStyle = c; g.beginPath(); g.arc(0, 0, 12, 0, TAU); g.fill();
      }, 1.5);
      const pinImg = api.layer(150, 150, g => {
        g.translate(75, 75); const cols = [['#ff9d8c', '#ee6f62'], ['#ffd964', '#f2b02c'], ['#8fd6f4', '#4fabd8'], ['#c9b4f6', '#9c80de']];
        for (let i = 0; i < 4; i++) { g.save(); g.rotate(i * TAU / 4); const q = g.createLinearGradient(0, 0, 40, -60); q.addColorStop(0, cols[i][1]); q.addColorStop(1, cols[i][0]); g.fillStyle = q; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-8, -34, 4, -64, 46, -60); g.bezierCurveTo(54, -40, 34, -14, 0, 0); g.fill(); g.fillStyle = 'rgba(255,255,255,.38)'; g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(-8, -34, 4, -64, 46, -60); g.bezierCurveTo(16, -52, 8, -30, 0, 0); g.fill(); g.restore(); }
        const c = g.createRadialGradient(-3, -3, 1, 0, 0, 9); c.addColorStop(0, '#fff'); c.addColorStop(1, '#f0c060'); g.fillStyle = c; g.beginPath(); g.arc(0, 0, 8, 0, TAU); g.fill();
      }, 1.5);

      /* ================= 風（粗い格子の流体）================= */
      const CS = 42, X0 = -168, Y0 = -96, NX = 42, NY = 29, NN = NX * NY;
      let U = new Float32Array(NN), V = new Float32Array(NN), U2 = new Float32Array(NN), V2 = new Float32Array(NN);
      const PR = new Float32Array(NN), DV = new Float32Array(NN), CU = new Float32Array(NN);
      let energy = 0, wx = 0, wy = 0, t = 0;
      function field(A, gx, gy) {
        gx = clamp(gx, 0, NX - 1.001); gy = clamp(gy, 0, NY - 1.001);
        const i = gx | 0, j = gy | 0, fx = gx - i, fy = gy - j, k = j * NX + i;
        return (A[k] * (1 - fx) + A[k + 1] * fx) * (1 - fy) + (A[k + NX] * (1 - fx) + A[k + NX + 1] * fx) * fy;
      }
      // 結果は wx, wy に入る。そよ風は式で足す
      function wind(x, y) {
        const a = 30 + 20 * sin(t * 0.62 + x * 0.0031) + 12 * sin(t * 1.37 - x * 0.006 + y * 0.004);
        wx = a; wy = 7 * sin(t * 0.9 + x * 0.005);
        if (energy > 0) { const gx = (x - X0) / CS, gy = (y - Y0) / CS; wx += field(U, gx, gy); wy += field(V, gx, gy); }
      }
      function inject(x, y, vx, vy, rad, amt) {
        const gx = (x - X0) / CS, gy = (y - Y0) / CS, gr = rad / CS * 1.7;
        const i0 = Math.max(1, Math.ceil(gx - gr)), i1 = Math.min(NX - 2, Math.floor(gx + gr)), j0 = Math.max(1, Math.ceil(gy - gr)), j1 = Math.min(NY - 2, Math.floor(gy + gr));
        const s2 = 2 * (rad / CS) * (rad / CS) * 0.5;
        for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
          const d = (i - gx) * (i - gx) + (j - gy) * (j - gy), w = exp(-d / s2) * amt, k = j * NX + i;
          U[k] += (vx - U[k]) * w; V[k] += (vy - V[k]) * w;
        }
        energy = Math.max(energy, 1);
      }
      function fluid(dt) {
        if (energy <= 0) return;
        const k0 = dt / CS, keep = exp(-dt * 0.85);
        // 渦を少し強める
        for (let j = 1; j < NY - 1; j++) for (let i = 1; i < NX - 1; i++) { const k = j * NX + i; CU[k] = (V[k + 1] - V[k - 1] - U[k + NX] + U[k - NX]) * 0.5; }
        for (let j = 2; j < NY - 2; j++) for (let i = 2; i < NX - 2; i++) {
          const k = j * NX + i, gx = (abs(CU[k + 1]) - abs(CU[k - 1])) * 0.5, gy = (abs(CU[k + NX]) - abs(CU[k - NX])) * 0.5, l = Math.sqrt(gx * gx + gy * gy) + 1e-3, c = CU[k] * 3.2 * dt;
          U[k] += gy / l * c; V[k] -= gx / l * c;
        }
        // 流れが流れを運ぶ
        for (let j = 1; j < NY - 1; j++) for (let i = 1; i < NX - 1; i++) { const k = j * NX + i, gx = i - U[k] * k0, gy = j - V[k] * k0; U2[k] = field(U, gx, gy) * keep; V2[k] = field(V, gx, gy) * keep; }
        let q = U; U = U2; U2 = q; q = V; V = V2; V2 = q;
        // 押された空気は回りこむ
        for (let j = 1; j < NY - 1; j++) for (let i = 1; i < NX - 1; i++) { const k = j * NX + i; DV[k] = (U[k + 1] - U[k - 1] + V[k + NX] - V[k - NX]) * 0.5; PR[k] *= 0.8; }
        for (let n = 0; n < 12; n++) {
          for (let j = 1; j < NY - 1; j++) for (let i = 1; i < NX - 1; i++) { const k = j * NX + i; PR[k] = (PR[k - 1] + PR[k + 1] + PR[k - NX] + PR[k + NX] - DV[k]) * 0.25; }
          for (let i = 0; i < NX; i++) { PR[i] = PR[i + NX]; PR[(NY - 1) * NX + i] = PR[(NY - 2) * NX + i]; }
          for (let j = 0; j < NY; j++) { PR[j * NX] = PR[j * NX + 1]; PR[j * NX + NX - 1] = PR[j * NX + NX - 2]; }
        }
        let e = 0;
        for (let j = 1; j < NY - 1; j++) for (let i = 1; i < NX - 1; i++) { const k = j * NX + i; U[k] -= (PR[k + 1] - PR[k - 1]) * 0.5; V[k] -= (PR[k + NX] - PR[k - NX]) * 0.5; const s = U[k] * U[k] + V[k] * V[k]; if (s > e) e = s; }
        for (let i = 0; i < NX; i++) { U[i] = V[i] = 0; const b = (NY - 1) * NX + i; U[b] = V[b] = 0; }
        for (let j = 0; j < NY; j++) { const a = j * NX, b = a + NX - 1; U[a] = V[a] = U[b] = V[b] = 0; }
        energy = Math.sqrt(e);
        if (energy < 1.5) { energy = 0; U.fill(0); V.fill(0); PR.fill(0); }
      }

      /* ================= 登場するもの ================= */
      const gusts = [], streaks = [], rings = [], seeds = [];
      const SEED_MAX = 190, NS = 32;

      // 大きなたんぽぽ
      const plants = [
        [236, 968, 212, 640, 82], [414, 922, 424, 556, 90], [628, 990, 610, 676, 78], [778, 930, 796, 540, 96], [986, 974, 972, 672, 82],
      ].map(([bx, by, hx, hy, r], n) => {
        const L = hyp(hx - bx, hy - by), p = { bx, by, L, r, rest: Math.atan2(hx - bx, by - hy), th: 0, tv: 0, hx, hy, sq: 0, sv: 0, phase: 0, pt: 0, n: NS, ws: 0, wx: 0, wy: 0, seeds: [], amb: 3 + n * 2.1, id: n };
        p.th = p.rest;
        for (let i = 0; i < NS; i++) {
          const z = 1 - (i + 0.5) / NS * 2, a = i * 2.39996 + n, q = Math.sqrt(1 - z * z);
          p.seeds.push({ nx: cos(a) * q, ny: sin(a) * q, nz: z, on: true, loose: 0, hold: 250 + rand() * 330, k: 1, ph: rand() * TAU, need: 0.05 + rand() * 0.1 });
        }
        p.seeds.sort((a, b) => a.nz - b.nz);
        return p;
      });
      const PH = { PUFF: 0, BARE: 1, BLOOM: 2, CLOSE: 3, GROW: 4 };

      // 小さな花の場所（重ならないように先に決めておく）
      const slots = [];
      for (let i = 0; i < 9000 && slots.length < 235; i++) {
        const x = range(-225, 1592), d = 0.03 + 0.9 * Math.pow(rand(), 0.85), y = groundY(x, d), s = depthS(d);
        if (abs(x - HOME.x) < 92 && y > HOME.y - 10 && y < HOME.y + 86) continue;
        let good = true; for (const q of slots) if (abs(q.x - x) < 80 && hyp(q.x - x, (q.y - y) * 1.7) < 66 * s) { good = false; break; }
        if (good) slots.push({ x, y, d, s: s * range(0.88, 1.12), phase: 0, pt: 0, life: 0, kind: 0, b: 0, bv: 0, hue: rand(), big: 1, seen: x > 24 && x < W - 24, res: false });
      }
      // 草の束
      const items = [];
      for (const [d, n] of [[0.0, 58], [0.07, 40], [0.17, 38], [0.3, 34], [0.45, 30], [0.62, 27], [0.8, 24], [0.96, 22]]) for (let i = 0; i < n; i++) {
        const x = BLEED.x + (i + range(0.1, 0.9)) / n * BLEED.w, dd = clamp(d + range(-0.025, 0.05), 0, 1), y = groundY(x, dd) + 4;
        if (abs(x - HOME.x) < 86 && y > HOME.y - 4 && y < HOME.y + 60) continue;
        items.push({ y, tuft: { x, y, s: (0.42 + 0.72 * dd) * range(0.8, 1.15), row: dd < 0.22 ? 0 : dd < 0.55 ? 1 : 2, k: Math.floor(rand() * 3), f: rand() < 0.5 ? -1 : 1, b: 0, bv: 0, ph: rand() * TAU } });
      }
      for (const s of slots) items.push({ y: s.y, slot: s });
      for (const p of plants) items.push({ y: p.by, plant: p });
      items.push({ y: HOME.y, home: true });
      items.sort((a, b) => a.y - b.y);

      const clouds = [[250, 120, 0.95, 0], [690, 92, 1.2, 1], [1150, 150, 0.9, 2], [1500, 96, 1.05, 0]].map(([x, y, s, k]) => ({ x, y, y0: y, s, k, vx: 0, vy: 0, sq: 0 }));
      const cloths = [
        { x: 78, w: 62, h: 104, a: '#ff9f8d', b: '#ffd9cd', kind: 0 }, { x: 153, w: 74, h: 88, a: '#fffaf0', b: '#7cc4ea', kind: 1 }, { x: 240, w: 58, h: 112, a: '#b9a5ee', b: '#fff6ff', kind: 2 },
      ].map(c => ({ ...c, an: [0, 0, 0, 0, 0], av: [0, 0, 0, 0, 0], ws: 0, ph: rand() * TAU }));
      const mill = { a: 0.3, v: 0.4, n: 0 };
      const pins = [{ x: 78, y: 772, base: 1004, a: 0, v: 1, s: 0.86, th: 0, tv: 0 }];
      const flies = [{ x: 560, y: 470, c: ['#ffb05c', '#ffd79a'] }, { x: 1080, y: 560, c: ['#8f9df2', '#c9d2ff'] }].map((f, i) => ({ ...f, vx: 0, vy: 0, tx: f.x, ty: f.y, w: 1, ph: i * 2, face: 1 }));
      const kor = { x: HOME.x, y: HOME.y, joy: 0, lx: -0.4, ly: -0.2, tilt: 0, tv: 0, hop: 0, hv: 0, blink: 2, um: 0, us: 0, usv: 0, ut: 0, utv: 0, vis: true };
      const finger = { on: false, x: 0, y: 0, vx: 0, vy: 0, acc: 0, moved: 0, still: 0, first: false };
      const NEED = 58;          // 傘が満ちるまでの わたげ
      let feast = null, blown = 0, landed = 0, feasts = 0, noteT = 0, noteI = 0, popT = 0, giftN = 0, breeze = 1.5, look = { x: 500, y: 500, w: 0 }, after = 0, due = 0, dueT = 0, dueN = 0;
      const windSnd = sfx.hold({ type: 'noise', f: 420, vol: 0, kind: 'bandpass', q: 0.7 });

      const plink = (i, vol, dur) => { if (noteT > 0) return; noteT = 0.07; sfx.tone({ f: PENTA[((i % PENTA.length) + PENTA.length) % PENTA.length], dur: dur || 0.35, type: 'sine', vol: vol || 0.06, attack: 0.012 }); };

      /* ================= できごと ================= */
      function addGust(x, y, vx, vy, life, rad) { if (gusts.length >= 9) gusts.shift(); gusts.push({ x, y, vx, vy, t: 0, life, rad }); }
      function addStreak(x, y, vx, vy, w, life, al) {
        if (streaks.length >= 24) { const i = streaks.findIndex(s => s.al < 0.5); streaks.splice(i >= 0 ? i : 0, 1); }
        streaks.push({ px: [x], py: [y], x, y, vx, vy, t: 0, life, w, al, curl: (vy < 0 ? -1 : 1) * (vx < 0 ? -1 : 1) * (rand() < 0.75 ? -1 : 1) * range(0.8, 1.25), tick: 0, ph: rand() * TAU });
      }
      function newSeed(x, y, vx, vy, rot, s, gift) {
        if (seeds.length >= SEED_MAX) return null;
        const q = { x, y, vx, vy, rot, rv: range(-2, 2), s, d: Math.pow(rand(), 0.8) * 0.9 + 0.03, age: 0, gift, slot: null, land: 0, ph: rand() * TAU, k: range(1.7, 4.4), dx: range(-46, 46), dy: range(-34, 30), gx: range(50, W - 50), up: range(0.6, 1.6), wait: range(0.5, 1.3) };
        seeds.push(q); return q;
      }
      // how: 0=風まかせ（3つに1つが傘へ） 1=かならず傘へ 2=傘へは行かず花になる
      function letGo(p, s, counted, how) {
        s.on = false; p.n--;
        const c = cos(p.th), n = sin(p.th), dx = s.nx * c - s.ny * n, dy = s.nx * n + s.ny * c, R = p.r * 0.8;
        let gift = false;
        if (counted) { blown++; gift = !feast && (how ? how === 1 : ++giftN % 3 === 0); if (gift) due = Math.max(0, due - 1); plink(noteI++ * 2 % 7 + (p.id % 3), 0.045, 0.3); }
        newSeed(p.hx + dx * R, p.hy + dy * R, p.wx * 0.35 + dx * 60, p.wy * 0.35 + dy * 60 - 30, Math.atan2(dy, dx) + Math.PI / 2, range(0.72, 1.04) * (p.r / 86), gift);
      }
      // 弱い払いの下支え: なでた長さの分だけ、近くの玉から数本ずつ ふわっと はなれる。
      // 強い風では自然に飛んだ分が先に due を埋めるので、ここはほとんど働かない。
      function gentle() {
        let best = null, bd = 1e9;
        for (const p of plants) if (p.phase === PH.PUFF && p.n > 0) { const d = hyp(p.hx - finger.x, p.hy - finger.y) - p.n * 2; if (d < bd) { bd = d; best = p; } }
        const how = ++dueN % 3 === 0 ? 2 : 1, side = finger.vx < 0 ? -1 : 1;
        if (!best) { const q = newSeed(finger.x + range(-40, 40), finger.y + range(-30, 30), side * range(40, 110), range(-90, -40), 0, range(0.7, 0.95), how === 1); if (q && how === 1) due = Math.max(0, due - 1); return; }
        const c = cos(best.th), n = sin(best.th); let top = null, tv = -1e9;
        for (const s of best.seeds) if (s.on) { const v = -(s.nx * n + s.ny * c) + (s.nx * c - s.ny * n) * side * 0.6 + s.nz * 0.5 + sin(s.ph) * 0.5; if (v > tv) { tv = v; top = s; } }
        if (top) { best.tv += side * 0.16; letGo(best, top, true, how); }
      }
      function bloomSlot(s, feastly) {
        if (s.phase !== 0 && !(feastly && (s.phase === 5 || s.phase === 4))) return;
        s.phase = 1; s.pt = 0; s.res = false; s.life = feastly ? range(9, 15) : range(9, 15);
        s.kind = feastly && s.hue > 0.6 ? (s.hue > 0.88 ? 3 : s.hue > 0.74 ? 1 : 2) : 0; s.big = feastly ? 1.22 : 1.08;
      }
      function startFeast() {
        feast = { t: 0, dir: -1, ox: 0, oy: 0, ovx: 0, ovy: 0, sp: false, gu: 0, sd: 0, mel: 0, x0: kor.x };
        feasts++; kor.usv += 7; landed = 0; due = 0;
        sfx.noise({ f: 300, to: 900, dur: 1.6, kind: 'bandpass', q: 0.6, vol: 0.12, attack: 0.5 });
        for (const f of [523.25, 659.25, 783.99]) sfx.tone({ f, dur: 1.2, type: 'triangle', vol: 0.06, attack: 0.05 });
      }
      function endFeast() {
        const [ux, uy] = umbTip();
        for (let i = 0; i < 16; i++) { const a = -Math.PI * (i + 0.5) / 16; newSeed(ux + cos(a) * 60, uy + sin(a) * 60, cos(a) * 190, sin(a) * 190, a + Math.PI / 2, range(0.8, 1.05), false); }
        feast = null; kor.um = 0; kor.usv -= 3; kor.x = HOME.x; kor.y = HOME.y; kor.hv = 90; kor.joy = 1.6; after = 1;
        sfx.tone({ f: 783.99, to: 1046.5, dur: 0.35, type: 'triangle', vol: 0.09 });
      }

      /* ================= ころんと傘 ================= */
      const umbR = () => (34 + 78 * smooth(kor.um / NEED)) * (1 + kor.us * 0.22);
      const korJoy = () => feast ? 1 : clamp(Math.max(0.34, kor.joy), 0, 1);
      function hand() { const a = 1.15 - korJoy() * 1.75, s = HOME.s; const hx = (38 + 27 * cos(a) - 4 * sin(a)) * s, hy = (-50 + 27 * sin(a) + 4 * cos(a)) * s, c = cos(kor.tilt), n = sin(kor.tilt); return [kor.x + hx * c - hy * n, kor.y - kor.hop + hx * n + hy * c]; }
      function umbTip() { const h = hand(), L = 112 + 34 * smooth(kor.um / NEED); return [h[0] + sin(kor.ut) * L, h[1] - cos(kor.ut) * L]; }

      /* ================= 1/60 秒 ================= */
      function update(dt) {
        t += dt; noteT -= dt; popT -= dt; after = Math.max(0, after - dt * 0.12);
        // --- 指が起こす風 ---
        if (finger.on) {
          finger.still += dt; if (finger.still > 0.09) { finger.vx *= 0.8; finger.vy *= 0.8; }
        }
        if (due >= 1 && !feast) { dueT += dt; if (dueT > 0.17) { dueT = 0; gentle(); } } else dueT = -0.12;
        for (let i = gusts.length - 1; i >= 0; i--) {
          const q = gusts[i]; q.t += dt; if (q.t > q.life) { gusts.splice(i, 1); continue; }
          const u = 1 - q.t / q.life; inject(q.x, q.y, q.vx, q.vy, q.rad, 0.2 * u);
          q.x += q.vx * dt * 0.85; q.y += q.vy * dt * 0.85; q.vx *= 0.988; q.vy *= 0.985;
          if (q.x < -120 || q.x > W + 120) q.t = q.life;
          if (q.y < 60 && q.vy < 0) q.vy *= 0.8; if (q.y > 940 && q.vy > 0) q.vy *= 0.7;
        }
        fluid(dt);
        windSnd.set({ vol: clamp((energy - 60) / 6500, 0, 0.12), f: clamp(300 + energy * 0.55, 300, 950) });

        // --- 風の筋 ---
        breeze -= dt; if (breeze <= 0) { breeze = range(1.6, 3); addStreak(range(-60, 700), range(170, 620), range(230, 320), range(-20, 20), 3.2, range(1.5, 2.2), 0.42); }
        for (let i = streaks.length - 1; i >= 0; i--) {
          const s = streaks[i]; s.t += dt; const u = s.t / s.life;
          if (u < 1) {
            wind(s.x, s.y); const k = 1 - exp(-dt * 2.4); s.vx += (wx * 1.15 - s.vx) * k * (s.al < 0.5 ? 0.2 : 1); s.vy += (wy * 1.15 - s.vy) * k;
            if (u > 0.55) { const a = s.curl * dt * lerp(2, 13, (u - 0.55) / 0.45), c = cos(a), n = sin(a), v = s.vx; s.vx = v * c - s.vy * n; s.vy = v * n + s.vy * c; }
            else { const a = cos(s.t * 9 + s.ph) * 2.1 * dt, c = cos(a), n = sin(a), v = s.vx; s.vx = v * c - s.vy * n; s.vy = v * n + s.vy * c; }
            const sp = hyp(s.vx, s.vy), mn = lerp(330, 170, u) * (s.al < 0.5 ? 0.75 : 1); if (sp < mn) { const q = mn / (sp + 1); s.vx *= q; s.vy *= q; }
            s.x += s.vx * dt; s.y += s.vy * dt; if (s.y < 24 && s.vy < 0) s.vy *= 0.8;
          }
          if (++s.tick % 2 === 0) { if (u < 1) { s.px.push(s.x); s.py.push(s.y); } if (s.px.length > 15 || u >= 1) { s.px.shift(); s.py.shift(); } }
          if (u >= 1 && s.px.length < 3) streaks.splice(i, 1);
        }
        for (let i = rings.length - 1; i >= 0; i--) if ((rings[i].t += dt) > 0.55) rings.splice(i, 1);

        // --- 大きなたんぽぽ ---
        for (const p of plants) {
          wind(p.hx, p.hy); p.wx = wx; p.wy = wy; const sp = p.ws = hyp(wx, wy);
          p.tv += (-(p.th - p.rest) * 30 - p.tv * 2.3 + clamp(wx, -1100, 1100) * 0.0135 + sin(t * 17 + p.id) * sp * 0.0012) * dt; p.th = clamp(p.th + p.tv * dt, -0.62, 0.62);
          if (abs(p.th) >= 0.62) p.tv *= -0.3;
          p.sv += (-p.sq * 120 - p.sv * 7 + clamp(wy, -900, 900) * 0.022) * dt; p.sq = clamp(p.sq + p.sv * dt, -0.25, 0.25);
          p.hx = p.bx + sin(p.th) * p.L * (1 - p.sq * 0.3); p.hy = p.by - cos(p.th) * p.L * (1 - p.sq * 0.3);
          p.pt += dt;
          if (p.phase === PH.PUFF) {
            const dx = wx / (sp + 1), dy = wy / (sp + 1), c = cos(p.th), n = sin(p.th);
            for (const s of p.seeds) if (s.on) {
              // 風上を向いた つぶ から先にはなれる
              const face = (s.nx * c - s.ny * n) * dx + (s.nx * n + s.ny * c) * dy, over = sp - s.hold - 270 * (1 + face);
              if (over > 0) s.loose += over * 0.0062 * dt; else s.loose = Math.max(0, s.loose - dt * 0.02);
              if (s.loose > s.need) letGo(p, s, true);
            }
            p.amb -= dt; if (p.amb <= 0) { p.amb = range(9, 15); if (p.n > NS * 0.55 && energy < 40) { const on = p.seeds.filter(s => s.on && s.ny < 0.4); if (on.length) letGo(p, on[Math.floor(rand() * on.length)], false); } }
            if (p.n <= 4) { for (const s of p.seeds) if (s.on) letGo(p, s, true); p.phase = PH.BARE; p.pt = 0; }
            else if (p.n < NS * 0.6 && p.pt > 16) { for (const s of p.seeds) if (!s.on) { s.on = true; s.loose = 0; s.k = -rand(); p.n++; } p.pt = 0; }
          } else if (p.phase === PH.BARE && p.pt > 0.9 + p.id * 0.13) { p.phase = PH.BLOOM; p.pt = 0; if (popT <= 0) { popT = 0.08; sfx.tone({ f: PENTA[p.id], to: PENTA[p.id + 2], dur: 0.22, type: 'triangle', vol: 0.08 }); } }
          else if (p.phase === PH.BLOOM && p.pt > 2.5) { p.phase = PH.CLOSE; p.pt = 0; }
          else if (p.phase === PH.CLOSE && p.pt > 0.75) { p.phase = PH.PUFF; p.pt = 0; p.n = NS; p.tv += 0.4; for (const s of p.seeds) { s.on = true; s.loose = 0; s.k = -rand() * 0.5; } sfx.noise({ f: 1400, to: 2600, dur: 0.3, kind: 'bandpass', q: 1.2, vol: 0.04, attack: 0.08 }); }
          for (const s of p.seeds) if (s.k < 1) s.k = Math.min(1, s.k + dt * 1.9);
        }

        // --- 草・小さな花 ---
        for (const it of items) {
          const q = it.tuft;
          if (q) { wind(q.x, q.y - 26 * q.s); q.bv += ((clamp(wx / 430, -1.15, 1.15) + sin(t * 1.9 + q.ph + q.x * 0.004) * 0.05 - q.b) * 78 - q.bv * 7.5) * dt; q.b += q.bv * dt; }
          const s = it.slot;
          if (s && s.phase) {
            wind(s.x, s.y - 60 * s.s); s.pt += dt; s.bv += ((clamp(wx / 900, -0.5, 0.5) + sin(t * 1.6 + s.hue * 9) * 0.04 - s.b) * 62 - s.bv * 5.5) * dt; s.b += s.bv * dt;
            if (s.phase === 1 && s.pt > 1) s.phase = 2;
            else if (s.phase === 2 && s.pt > s.life) { s.phase = s.kind === 0 && s.hue < 0.4 ? 3 : 5; s.pt = 0; }
            else if (s.phase === 3 && s.pt > 0.7) { s.phase = 4; s.pt = 0; }
            else if (s.phase === 4) {
              const sp = hyp(wx, wy);
              if (sp > 210 || s.pt > 24 + s.hue * 40) { const n = sp > 210 ? 3 : 1; for (let i = 0; i < n; i++) newSeed(s.x + range(-14, 14), s.y - 84 * s.s + range(-12, 12), wx * 0.4 + range(-40, 40), wy * 0.4 - range(20, 90), range(-0.8, 0.8), s.s * 0.8, n > 1 && i === 0 && !feast && s.hue < 0.13); if (n > 1) plink(noteI++ % 8, 0.035, 0.25); s.phase = 5; s.pt = 0.3; }
            } else if (s.phase === 5 && s.pt > 0.8) { s.phase = 0; s.b = s.bv = 0; }
          }
        }

        // --- 飛んでいるわたげ ---
        const [ux, uy] = umbTip(); let bloomed = 0; for (const s of slots) if (s.seen && s.phase && s.phase < 4) bloomed++;
        for (let i = seeds.length - 1; i >= 0; i--) {
          const s = seeds[i]; s.age += dt;
          if (s.land > 0) { s.land += dt; s.rot *= 0.9; if (s.land > 0.45) seeds.splice(i, 1); continue; }
          wind(s.x, s.y); const sp = hyp(wx, wy), calm = clamp(1 - sp / 420, 0, 1);
          let tx = wx + sin(s.age * 2.1 + s.ph) * (24 + sp * 0.12) + s.dx * (1 + sp * 0.002), ty = wy - sp * 0.2 * (s.y > 200 ? 1 : 0.2) + cos(s.age * 1.7 + s.ph) * (16 + sp * 0.12) + s.dy, k = s.k;
          if (!s.gift && calm > 0) tx += clamp((lerp(s.gx, s.x, 0.25) - s.x) * 0.55, -170, 170) * calm; // 風がやむと、思い思いの所へただよう
          ty += s.age < s.up ? -46 : lerp(0, s.y < 320 ? 190 : 140, calm) * clamp((s.age - s.up) / 1.4, 0, 1);
          if (s.gift && s.age > s.wait) {
            if (feast) s.gift = false;
            else { // 傘にあつまる
              const dx = ux + sin(s.ph) * 26 - s.x, dy = uy - 34 - 150 * smooth((abs(ux - s.x) - 40) / 260) - s.y, d = hyp(dx, dy) + 1, u = clamp((s.age - s.wait) / 1.6, 0, 1), v = Math.min(620, 160 + d * 1.5);
              tx = lerp(tx, dx / d * v - dy / d * v * 0.45 * (d > 120 ? 1 : 0), u); ty = lerp(ty, dy / d * v + dx / d * v * 0.28 * (d > 120 ? 1 : 0), u); k = lerp(k, 7, u);
              if (d < 46 || s.age > 9) { seeds.splice(i, 1); kor.um = Math.min(NEED, kor.um + 1); kor.usv += 2.6; kor.joy = Math.max(kor.joy, 0.5); plink(Math.floor(kor.um / NEED * 9), 0.08, 0.4); if (kor.um >= NEED) startFeast(); continue; }
            }
          } else if (s.age > s.up + 0.7) {
            const gy = groundY(s.x, s.d);
            if (!s.slot && gy - s.y < 190 && sp < 210 && (feast || bloomed < 46)) {
              let best = null, bd = 210; for (const q of slots) if (q.phase === 0 && !q.res && q.seen) { const d = hyp(q.x - s.x, (q.y - gy) * 1.2); if (d < bd) { bd = d; best = q; } }
              if (best) { s.slot = best; best.res = true; s.d = best.d; }
            }
            if (s.slot) { if (sp > 300) { s.slot.res = false; s.slot = null; } else tx += clamp((s.slot.x - s.x) * 1.6, -120, 120); }
            if (s.y >= gy - 34 * s.s) { s.y = gy - 34 * s.s; s.land = 0.001; if (s.slot) { if (s.slot.phase === 0) { bloomSlot(s.slot, false); bloomed++; } s.slot.res = false; s.slot = null; landed++; } else { let nb = null, nd = 120; for (const q of slots) if (q.phase > 0 && q.phase < 3) { const d = hyp(q.x - s.x, q.y - s.y); if (d < nd) { nd = d; nb = q; } } if (nb) nb.bv += range(-3, 3); } continue; }
          }
          { const R = feast ? 210 : 132, dx = s.x - kor.x, dy = s.y - kor.y + (feast ? 120 : 78), d = hyp(dx, dy); if (d < R) { const q = (R - d) * (feast ? 4 : 5) / (d + 1); tx += dx * q; ty += dy * q; } } // ころんのまわりは あける
          if (s.x < 40) tx += (40 - s.x) * 1.6; if (s.x > W - 40) tx -= (s.x - W + 40) * 1.6;
          if (s.y < 50) ty += (50 - s.y) * 3; if (s.y > 1000) ty -= 80;
          const e = 1 - exp(-dt * k); s.vx += (tx - s.vx) * e; s.vy += (ty - s.vy) * e; s.x += s.vx * dt; s.y += s.vy * dt;
          s.rv += ((clamp((wx - s.vx * 0.55) / 420, -1, 1) + sin(s.age * 2.1 + s.ph) * 0.22 - s.rot) * 20 - s.rv * 3.4) * dt; s.rot += s.rv * dt;
        }

        // --- 風車・かざぐるま・布・雲・ちょう ---
        wind(MILL.x, MILL.hub); mill.v += (clamp(wx * 0.0125 + (wx < 0 ? -1 : 1) * abs(wy) * 0.004, -11, 11) - mill.v) * dt * (abs(wx) > abs(mill.v) * 80 ? 1.6 : 0.5); mill.a += mill.v * dt;
        { const n = Math.floor(mill.a / (TAU / 4)); if (n !== mill.n) { mill.n = n; if (abs(mill.v) > 2.2) plink(3 + ((n % 4) + 4) % 4, 0.022 + Math.min(0.03, abs(mill.v) * 0.003), 0.22); } }
        for (const p of pins) { wind(p.x, p.y); const sg = wx < 0 ? -1 : 1; p.v += (sg * clamp(hyp(wx, wy) * 0.028, 0, 24) - p.v) * dt * 2.2; p.a += p.v * dt; p.tv += (-p.th * 60 - p.tv * 4 + clamp(wx, -900, 900) * 0.012) * dt; p.th += p.tv * dt; }
        for (const c of cloths) {
          wind(c.x + c.w / 2, LINE.y + 60); c.ws = lerp(c.ws, abs(wx) + abs(wy) * 0.5, 0.12); const tgt = clamp(wx / 420, -1.3, 1.3), fl = Math.min(1, c.ws / 420);
          for (let i = 0; i < 5; i++) { const g0 = i ? c.an[i - 1] * 1.05 : tgt; c.av[i] += ((g0 + sin(t * (3 + 11 * fl) - i * 1.25 + c.ph) * (0.03 + 0.26 * fl) - c.an[i]) * (120 - i * 9) - c.av[i] * 9) * dt; c.an[i] = clamp(c.an[i] + c.av[i] * dt, -1.42, 1.42); }
        }
        for (const c of clouds) { wind(clamp(c.x, 0, W), c.y); for (const o of clouds) if (o !== c) { let q = c.x - o.x; if (q > 1105) q -= 2210; else if (q < -1105) q += 2210; if (abs(q) < 430) c.vx += (q < 0 ? -1 : 1) * (430 - abs(q)) * 0.22 * dt; } c.vx += ((wx - 20) * 0.42 + 9 - c.vx) * dt * 1.6; c.vy += (wy * 0.16 - (c.y - c.y0) * 0.9 - c.vy) * dt * 2; c.x += c.vx * dt; c.y = clamp(c.y + c.vy * dt, 60, 280); c.sq = lerp(c.sq, clamp(abs(c.vx) / 420, 0, 0.35), 0.06); if (c.x > 1790) c.x -= 2210; if (c.x < -420) c.x += 2210; }
        for (const f of flies) {
          f.ph += dt * (f.fast ? 26 : 15); if (hyp(f.tx - f.x, f.ty - f.y) < 40 || rand() < 0.004) { f.tx = range(180, 1240); f.ty = range(430, 860); }
          wind(f.x, f.y); const d = hyp(f.tx - f.x, f.ty - f.y) + 1, sp = hyp(wx, wy); f.fast = sp > 160;
          f.vx += ((f.tx - f.x) / d * 70 + wx * 0.75 + sin(t * 2.3 + f.ph * 0.1) * 40 - f.vx) * dt * 2.6; f.vy += ((f.ty - f.y) / d * 60 + wy * 0.75 + cos(f.ph * 0.4) * 46 - f.vy) * dt * 3; f.x = clamp(f.x + f.vx * dt, -60, W + 60); f.y = clamp(f.y + f.vy * dt, 60, 950); if (abs(f.vx) > 20) f.face = lerp(f.face, f.vx < 0 ? -1 : 1, 0.1);
        }

        // --- ころん ---
        kor.blink -= dt; if (kor.blink < -0.13) kor.blink = range(2, 4.6);
        kor.joy = Math.max(0, kor.joy - dt * 0.55); look.w = Math.max(0, look.w - dt * 0.4);
        const lx = look.w > 0 ? look.x : flies[0].x, ly = look.w > 0 ? look.y : flies[0].y;
        kor.lx = lerp(kor.lx, clamp((lx - kor.x) / 320, -1, 1), 0.09); kor.ly = lerp(kor.ly, clamp((ly - kor.y + 90) / 300, -1, 1), 0.09);
        kor.usv += (-kor.us * 130 - kor.usv * 7) * dt; kor.us = clamp(kor.us + kor.usv * dt, -0.6, 0.9);
        wind(kor.x, kor.y - 190); const kwx = wx, kwy = wy;
        if (feast) {
          const f = feast, D = 9; f.t += dt; const u = clamp((f.t - 0.45) / (D - 0.45), 0, 1);
          const px = kor.x; const e = lerp(u, smooth(u), 0.72), M = 190, span = W + M * 2;
          let x = f.x0 + f.dir * span * e; if (x > W + M) x -= span; if (x < -M) x += span;
          const up = smooth(clamp((f.t - 0.45) / 1.5, 0, 1)) * (1 - smooth((u - 0.8) / 0.2));
          f.ovx += ((kwx - f.dir * 120) * 0.9 - f.ox * 3.4 - f.ovx * 2.2) * dt; f.ovy += (kwy * 0.9 - f.oy * 4 - f.ovy * 2.4) * dt; f.ox = clamp(f.ox + f.ovx * dt, -170, 170); f.oy = clamp(f.oy + f.ovy * dt, -90, 130);
          kor.x = x + f.ox * up; kor.y = lerp(HOME.y, 452 + 34 * sin(f.t * 1.75) + f.oy, up); kor.hop = f.t < 0.45 ? -7 * sin(f.t / 0.45 * Math.PI) : 0;
          const v = abs(kor.x - px) > 300 ? 0 : (kor.x - px) / dt;
          kor.tv += (-(kor.tilt + clamp(v / 1100, -0.3, 0.3)) * 26 - kor.tv * 3 + sin(f.t * 2.4) * 1.5 * up) * dt; kor.tilt += kor.tv * dt;
          kor.utv += ((f.dir * 0.12 * up + clamp(kwx / 2400, -0.25, 0.25) - kor.ut) * 40 - kor.utv * 5) * dt; kor.ut += kor.utv * dt;
          // 大風: 風上から次々に
          f.gu -= dt; if (f.t < 4.2 && f.gu <= 0) { f.gu = 0.3; const y = range(170, 640), v0 = f.dir * range(720, 900), x0 = f.dir > 0 ? -90 : W + 90; addGust(x0, y, v0, range(-120, 60), 1.5, 120); addStreak(x0 + f.dir * 60, y + range(-40, 40), v0 * 1.1, range(-60, 40), 6.5, range(1.2, 1.8), 0.85); }
          f.sd -= dt; while (f.t < 3 && f.sd <= 0) { f.sd += 0.055; newSeed(f.dir > 0 ? range(-90, 0) : range(W, W + 90), range(90, 700), f.dir * range(420, 760), range(-90, 30), f.dir * 0.4, range(0.6, 1.1), false); }
          // 花がひろがる波
          const front2 = (f.t - 0.75) * 830; for (const s of slots) if (abs(s.x - f.x0) + s.hue * 130 < front2 && (s.phase === 0 || s.phase >= 4) && f.t < 4) { bloomSlot(s, true); if (s.seen) plink(Math.floor((s.d + s.hue) * 5), 0.035, 0.3); }
          f.mel -= dt; if (f.mel <= 0 && f.t > 0.5 && f.t < 6.5) { const m = [0, 2, 4, 5, 4, 2, 3, 5, 7, 5, 4, 3, 2, 4, 5, 7, 8, 7, 5, 4], i = Math.floor((f.t - 0.5) / 0.3); f.mel = 0.3; sfx.tone({ f: PENTA[m[i % m.length]], dur: 0.7, type: 'triangle', vol: 0.085, attack: 0.02 }); if (i % 4 === 0) sfx.tone({ f: PENTA[m[i % m.length]] / 4, dur: 1.2, type: 'sine', vol: 0.1, attack: 0.03 }); }
          if (!f.sp && f.t > 1.35) { f.sp = true; api.spark(kor.x, kor.y - 90); }
          if (f.t >= D) endFeast();
        } else {
          kor.tv += ((clamp(kwx / 2600, -0.2, 0.2) + sin(t * 1.15) * 0.022 - kor.tilt) * 60 - kor.tv * 6) * dt; kor.tilt += kor.tv * dt;
          const pull = kor.um / NEED; kor.utv += ((clamp(kwx / 1050, -0.6, 0.6) - 0.16 + sin(t * 1.3) * 0.04 - kor.ut) * 34 - kor.utv * 4.2) * dt; kor.ut += kor.utv * dt;
          // 傘がふくらむほど、体が浮きそうになる
          if (kor.hop <= 0 && kor.hv <= 0 && hyp(kwx, kwy) > 150 && pull > 0.25) kor.hv = 60 + 170 * pull;
          kor.hv -= lerp(700, 330, pull) * dt; kor.hop += kor.hv * dt; if (kor.hop < 0) { kor.hop = 0; kor.hv = 0; }
        }
      }

      /* ================= 絵 ================= */
      let A = 1, B = 0, C = 0, D = 1, E = 0, F = 0;
      const tf = (g, a, b, c, d, e, f) => g.setTransform(A * a + C * b, B * a + D * b, A * c + C * d, B * c + D * d, A * e + C * f + E, B * e + D * f + F);
      const base = g => g.setTransform(A, B, C, D, E, F);

      const elastic = u => u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.pow(2, -9 * u) * cos(u * 13);
      function drawSlot(g, s) {
        let h = 1, im = flowerImg[s.kind], wd = 1;
        if (s.phase === 1) { h = elastic(s.pt); wd = lerp(0.3, 1, h); }
        else if (s.phase === 3) { if (s.pt < 0.35) { wd = 1 - s.pt / 0.35 * 0.75; } else { im = miniImg; wd = lerp(0.25, 1, elastic((s.pt - 0.35) / 0.35)); } }
        else if (s.phase === 4) im = miniImg;
        else if (s.phase === 5) { h = 1 - smooth(s.pt / 0.8); wd = lerp(0.4, 1, h); }
        if (h < 0.02) return;
        const k = s.s * 0.82 * s.big, b = clamp(s.b, -1, 1);
        tf(g, k * wd, 0, -b * k * h, k * h * (1 - 0.18 * b * b), s.x, s.y); g.drawImage(im, -FL.ax, -FL.ay, FL.w, FL.h);
      }
      function drawPlant(g, p) {
        const x = p.hx, y = p.hy, mx = p.bx + sin(p.th * 0.25 + p.rest * 0.3) * p.L * 0.55, my = p.by - p.L * 0.56;
        base(g); g.globalAlpha = 0.8; g.drawImage(softImg, p.bx - 110, p.by - 14, 260, 46); g.globalAlpha = 1;
        tf(g, 1, 0, -p.th * 0.25, 1, p.bx, p.by); g.drawImage(leafImg, -150, -106, 300, 120); base(g);
        g.lineCap = 'round';
        for (const [w, c, o] of [[15, '#6b9f3c', 0], [10, '#a5cf5e', -1.6], [3.4, 'rgba(236,250,186,.75)', -3.8]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(p.bx + o, p.by); g.quadraticCurveTo(mx + o, my, x + o, y); g.stroke(); }
        const R = p.r;
        if (p.phase === PH.BLOOM || p.phase === PH.CLOSE) {
          const op = p.phase === PH.BLOOM ? elastic(p.pt / 0.9) : 1 - smooth(p.pt / 0.4), cl = p.phase === PH.CLOSE ? smooth(p.pt / 0.35) * (1 - smooth((p.pt - 0.55) / 0.2)) : p.pt < 0.25 ? 1 - p.pt / 0.25 : 0;
          if (cl > 0.02) { tf(g, cos(p.th) * cl, sin(p.th) * cl, -sin(p.th) * cl, cos(p.th) * cl, x, y); g.drawImage(budImg, -40, -76, 80, 90); }
          if (op > 0.02) { const k = R / 100 * op, sh = clamp(p.wx / 2400, -0.25, 0.25); base(g); g.globalAlpha = 0.5 * op; g.drawImage(haloImg, x - R * 1.15, y - R * 1.1, R * 2.3, R * 2.3); g.globalAlpha = 1; tf(g, k * cos(p.th), k * sin(p.th), -k * sin(p.th) - sh * k, k * cos(p.th), x, y); g.drawImage(bigFlower, -110, -106, 220, 220); }
          base(g); return;
        }
        if (p.phase === PH.BARE) { const q = 1 - smooth((p.pt - 0.7) / 0.3) * 0.4; tf(g, q, 0, 0, q, x, y); g.drawImage(coreImg, -30, -30, 60, 60); base(g); return; }
        // わたげの玉
        g.globalAlpha = clamp(Math.pow(p.n / NS, 1.4) * 1.1, 0.04, 1); g.drawImage(haloImg, x - R * 1.32, y - R * 1.32, R * 2.64, R * 2.64); g.globalAlpha = 1;
        const c = cos(p.th), n = sin(p.th), sp = p.ws, lx = clamp(p.wx * 0.022, -17, 17), ly = clamp(p.wy * 0.022, -17, 17), sh = Math.min(3.2, sp / 170);
        const pos = s => { const dx = s.nx * c - s.ny * n, dy = s.nx * n + s.ny * c, k = Math.max(0, s.k < 1 ? elastic(s.k) : 1); s.dx = x + dx * R * 0.8 * k + lx * (0.4 + 0.6 * abs(s.nz)) + sin(t * 41 + s.ph) * sh; s.dy = y + dy * R * 0.8 * k + ly * (0.4 + 0.6 * abs(s.nz)) + cos(t * 37 + s.ph) * sh; s.da = Math.atan2(dy, dx); s.dk = k; };
        g.strokeStyle = 'rgba(248,250,226,.75)'; g.lineWidth = 1.8; g.beginPath();
        for (const s of p.seeds) if (s.on) { pos(s); g.moveTo(x, y); g.lineTo(s.dx, s.dy); } g.stroke();
        let core = false;
        for (const s of p.seeds) {
          if (!core && s.nz > 0) { core = true; tf(g, 0.82, 0, 0, 0.82, x, y); g.drawImage(coreImg, -30, -30, 60, 60); }
          if (!s.on || s.dk < 0.05) continue;
          const r = R * 0.0118 * s.dk * (1 + s.nz * 0.12), rk = r * (0.42 + 0.58 * abs(s.nz)), ca = cos(s.da), sa = sin(s.da);
          tf(g, ca * rk, sa * rk, -sa * r, ca * r, s.dx, s.dy); g.drawImage(s.nz < 0 ? discB : discF, -40, -40, 80, 80);
        }
        base(g);
      }
      function drawKoron(g) {
        const [hx, hy] = hand(), [ux, uy] = umbTip(), r = umbR(), a = kor.ut;
        if (!feast) { g.globalAlpha = 0.9 - Math.min(0.4, kor.hop * 0.01); g.drawImage(softImg, HOME.x - 74, HOME.y - 18, 172, 42); g.globalAlpha = 1; }
        // 傘（大きなわたげ1本）
        const k = r / UMB.r;
        if (feast || kor.um > 0) { g.globalAlpha = 0.5 * smooth(kor.um / NEED); g.drawImage(glowImg, ux - r * 1.7, uy - r * 1.9, r * 3.4, r * 3.0); g.globalAlpha = 1; }
        g.lineCap = 'round'; for (const [w, c, o] of [[7, 'rgba(96,120,70,.35)', 2], [5, '#f4eed2', 0]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(hx - sin(a) * 22 + o, hy + cos(a) * 22); g.quadraticCurveTo(lerp(hx, ux, 0.5) + kor.utv * 3 + o, lerp(hy, uy, 0.5), ux + o, uy); g.stroke(); }
        g.fillStyle = '#a56d38'; tf(g, cos(a), sin(a), -sin(a), cos(a), hx, hy); g.beginPath(); g.ellipse(0, 30, 6, 14, 0, 0, TAU); g.fill();
        const q = 1 + kor.us * 0.12; tf(g, cos(a) * k * q, sin(a) * k * q, -sin(a) * k, cos(a) * k, ux, uy); g.drawImage(umbImg, -UMB.jx, -UMB.jy, UMB.w, UMB.h); base(g);
        api.buddy(g, { x: kor.x, y: kor.y - kor.hop, s: HOME.s, lookX: kor.lx, lookY: kor.ly, joy: korJoy(), blink: kor.blink < 0, tilt: kor.tilt });
      }
      function drawCloth(g, c) {
        const nC = 8, sag = u => { const q = (c.x + u * c.w - LINE.x0) / (LINE.x1 - LINE.x0); return LINE.y + 15 * 4 * q * (1 - q); }, seg = c.h / 5, fl = Math.min(1, c.ws / 420);
        const col = [], rip = u => sin(u * 7.5 - t * (2.2 + 10 * fl) + c.ph);
        for (let i = 0; i <= nC; i++) { const u = i / nC; let x = c.x + u * c.w, y = sag(u); const pt = [x, y], rp = rip(u) * (3 + 9 * fl); for (let j = 0; j < 5; j++) { const a = c.an[j] + (u - 0.5) * 0.10 * sin(t * 3 + c.ph); x += sin(a) * seg; y += cos(a) * seg; pt.push(x + rp * 0.25 * (j + 1) / 5, y + rp * (j + 1) / 5); } col.push(pt); }
        for (let i = 0; i < nC; i++) {
          const a = col[i], b = col[i + 1], sl = rip((i + 0.5) / nC + 0.18), str = c.kind === 1 && i % 2;
          g.fillStyle = str ? c.b : c.a; g.beginPath(); g.moveTo(a[0], a[1]); for (let j = 1; j <= 5; j++) g.lineTo(a[j * 2], a[j * 2 + 1]); for (let j = 5; j >= 0; j--) g.lineTo(b[j * 2] + 0.7, b[j * 2 + 1]); g.fill();
          if (abs(sl) > 0.12) { g.fillStyle = sl > 0 ? `rgba(255,255,255,${0.30 * sl})` : `rgba(80,70,120,${-0.17 * sl})`; g.fill(); }
        }
        if (c.kind !== 1) { // 裾の帯・水玉
          g.fillStyle = c.b; g.beginPath();
          if (c.kind === 0) { for (let i = 0; i <= nC; i++) g.lineTo(lerp(col[i][8], col[i][10], 0.1), lerp(col[i][9], col[i][11], 0.1)); for (let i = nC; i >= 0; i--) g.lineTo(lerp(col[i][8], col[i][10], 0.62), lerp(col[i][9], col[i][11], 0.62)); }
          else for (const [i, j] of [[2, 1], [6, 1], [4, 2], [2, 3], [6, 3], [4, 4]]) { const q = col[i]; g.moveTo(q[j * 2] + 5.5, q[j * 2 + 1]); g.arc(q[j * 2], q[j * 2 + 1], 5.5, 0, TAU); }
          g.fill();
        }
        g.fillStyle = '#f6c35c'; for (const u of [0.1, 0.9]) g.fillRect(c.x + u * c.w - 3, sag(u) - 8, 6, 15);
      }
      function drawStreaks(g) {
        g.fillStyle = '#fff';
        for (const s of streaks) {
          const n = s.px.length; if (n < 3) continue; const x = s.px, y = s.py; g.globalAlpha = s.al;
          const L = [], Rr = [];
          for (let i = 0; i < n; i++) { const a = Math.max(0, i - 1), b = Math.min(n - 1, i + 1), dx = x[b] - x[a], dy = y[b] - y[a], d = hyp(dx, dy) + 0.01, u = i / (n - 1), w = s.w * Math.pow(sin(Math.PI * Math.pow(u, 1.25)), 0.8) * 0.5 + 0.25; L.push(x[i] - dy / d * w, y[i] + dx / d * w); Rr.push(x[i] + dy / d * w, y[i] - dx / d * w); }
          g.beginPath(); g.moveTo(L[0], L[1]);
          for (let i = 1; i < n - 1; i++) g.quadraticCurveTo(L[i * 2], L[i * 2 + 1], (L[i * 2] + L[i * 2 + 2]) / 2, (L[i * 2 + 1] + L[i * 2 + 3]) / 2);
          g.lineTo(x[n - 1], y[n - 1]);
          for (let i = n - 2; i > 0; i--) g.quadraticCurveTo(Rr[i * 2], Rr[i * 2 + 1], (Rr[i * 2] + Rr[i * 2 - 2]) / 2, (Rr[i * 2 + 1] + Rr[i * 2 - 1]) / 2);
          g.fill();
        }
        g.globalAlpha = 1;
      }
      function draw(g, view) {
        const m = g.getTransform(); A = m.a; B = m.b; C = m.c; D = m.d; E = m.e; F = m.f;
        const vx0 = view.x - 70, vx1 = view.x + view.w + 70;
        g.drawImage(bg, BLEED.x, BLEED.y, BLEED.w, BLEED.h);
        for (const c of clouds) { tf(g, c.s * (1 + c.sq), 0, 0, c.s * (1 - c.sq * 0.6), c.x, c.y); g.drawImage(cloudImg[c.k], -160, -85, 320, 170); }
        base(g);
        // 風車の羽
        tf(g, cos(mill.a), sin(mill.a), -sin(mill.a), cos(mill.a), MILL.x + 5, MILL.hub + 8); g.globalAlpha = 0.16; g.drawImage(rotorImg, -135, -135, 270, 270); g.globalAlpha = 1;
        tf(g, cos(mill.a), sin(mill.a), -sin(mill.a), cos(mill.a), MILL.x, MILL.hub); g.drawImage(rotorImg, -135, -135, 270, 270); base(g);
        // ものほし
        g.strokeStyle = '#fff4dc'; g.lineWidth = 3; g.beginPath(); g.moveTo(LINE.x0, LINE.y); g.quadraticCurveTo((LINE.x0 + LINE.x1) / 2, LINE.y + 30, LINE.x1, LINE.y); g.stroke();
        for (const c of cloths) drawCloth(g, c);
        g.drawImage(ground, BLEED.x, GY, BLEED.w, BLEED.y + BLEED.h - GY);
        // 雲の影がゆっくり通る
        g.globalAlpha = 0.24; for (const c of clouds) g.drawImage(softImg, c.x - 150, 720 + c.s * 40, 460, 150); g.globalAlpha = 1;
        for (const it of items) {
          const q = it.tuft;
          if (q) { if (q.x < vx0 || q.x > vx1) continue; const b = q.b; tf(g, q.s * q.f, 0, -b * q.s, q.s * (1 - Math.min(0.42, b * b * 0.3)), q.x, q.y); g.drawImage(tuftImg[q.row][q.k][abs(b) > 0.34 ? 1 : 0], -TF.w / 2, -TF.h, TF.w, TF.h); continue; }
          if (it.slot) { if (it.slot.phase && it.slot.x > vx0 && it.slot.x < vx1) drawSlot(g, it.slot); }
          else if (it.plant) drawPlant(g, it.plant);
          else if (!feast) { base(g); drawKoron(g); }
        }
        base(g);
        // かざぐるま
        for (const p of pins) {
          const hx = p.x + sin(p.th) * 200 * p.s, hy = p.y;
          g.lineCap = 'round'; for (const [w, c, o] of [[9, '#b88450', 0], [4, '#f0cb95', -1.6]]) { g.strokeStyle = c; g.lineWidth = w * p.s; g.beginPath(); g.moveTo(p.x + o, p.base); g.quadraticCurveTo(p.x + o, (p.base + hy) / 2, hx + o, hy); g.stroke(); }
          const k = p.s; tf(g, cos(p.a) * k, sin(p.a) * k, -sin(p.a) * k, cos(p.a) * k, hx, hy); g.drawImage(pinImg, -75, -75, 150, 150); base(g);
        }
        for (const f of flies) {
          const w = 0.25 + 0.75 * abs(sin(f.ph)); tf(g, f.face * 1.4, 0.16, -0.16, 1.4, f.x, f.y + sin(f.ph) * 3);
          g.fillStyle = f.c[1]; g.beginPath(); g.ellipse(-4, -13 * w - 2, 11, 13 * w, -0.5, 0, TAU); g.fill();
          g.fillStyle = f.c[0]; g.beginPath(); g.ellipse(7, -14 * w - 1, 11, 15 * w, 0.5, 0, TAU); g.ellipse(-8, -6 * w, 8, 8 * w, -0.8, 0, TAU); g.fill();
          g.fillStyle = '#7a5a48'; g.beginPath(); g.ellipse(1, 0, 11, 3, 0.1, 0, TAU); g.fill();
        }
        base(g);
        const drawSeeds = far => { for (const s of seeds) if ((s.s < 0.9) === far) { const k = s.s * (s.land ? 1 - smooth((s.land - 0.15) / 0.3) : 1); if (s.land) g.globalAlpha = clamp(1.6 - s.land * 3, 0, 1); const a = s.rot; tf(g, cos(a) * k, sin(a) * k, -sin(a) * k, cos(a) * k, s.x, s.y); g.drawImage(seedImg, -SEED.jx, -SEED.jy, SEED.w, SEED.h); if (s.land) g.globalAlpha = 1; } base(g); };
        drawSeeds(true);
        drawStreaks(g);
        drawSeeds(false);
        if (feast) drawKoron(g);
        for (const r of rings) { const u = r.t / 0.55; g.globalAlpha = (1 - u) * 0.85; g.strokeStyle = '#fff'; g.lineWidth = 7 * (1 - u) + 1; g.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + u * 1.1, q = 16 + 62 * smooth(u); g.moveTo(r.x + cos(a) * q, r.y + sin(a) * q); g.arc(r.x, r.y, q, a, a + 0.62); } g.stroke(); }
        g.globalAlpha = 1;
        g.drawImage(front, BLEED.x, FRONT_Y + 4 * sin(t * 0.7), BLEED.w, 184);
        if (feast) { g.globalAlpha = 0.34 * smooth(feast.t / 1.2) * (1 - smooth((feast.t - 7.5) / 1.5)); g.drawImage(glowImg, -900, -800, 2300, 1900); g.globalAlpha = 1; }
      }

      /* ================= 指 ================= */
      function touchPuffs(x0, y0, x1, y1, sp) {
        const dx = x1 - x0, dy = y1 - y0, l2 = dx * dx + dy * dy || 1;
        const near = (x, y) => { const u = clamp(((x - x0) * dx + (y - y0) * dy) / l2, 0, 1); return hyp(x0 + dx * u - x, y0 + dy * u - y); };
        for (const p of plants) {
          if (near(p.hx, p.hy) > p.r + 40) continue;
          p.tv += clamp(dx * 0.0035, -0.5, 0.5);
          if (p.phase !== PH.PUFF) continue;
          const c = cos(p.th), n = sin(p.th); let q = 0;
          for (const s of p.seeds) if (s.on && s.nz > -0.35 && near(p.hx + (s.nx * c - s.ny * n) * p.r * 0.8, p.hy + (s.nx * n + s.ny * c) * p.r * 0.8) < 30) { s.loose += 0.012 + Math.min(0.05, sp * 0.00004); if (s.loose > s.need && q < 4) { q++; letGo(p, s, true); } }
        }
      }
      function down(p) {
        finger.on = true; finger.x = p.x; finger.y = p.y; finger.vx = finger.vy = 0; finger.acc = 0; finger.moved = 0; finger.still = 0;
        look.x = p.x; look.y = p.y; look.w = 1;
        if (rings.length > 7) rings.shift(); rings.push({ x: p.x, y: p.y, t: 0 });
        // ふれた所で ぽふっ と小さな風
        for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) inject(p.x + a * 46, p.y + b * 46, a * 210, b * 210, 46, 0.7);
        for (const it of items) { const q = it.tuft || (it.slot && it.slot.phase ? it.slot : null); if (q && abs(q.x - p.x) < 110 && abs(q.y - 20 - p.y) < 90) q.bv += (q.x < p.x ? -1 : 1) * 7; }
        for (const q of plants) if (q.phase === PH.PUFF && hyp(q.hx - p.x, q.hy - p.y) < q.r + 26) { q.tv += q.hx < p.x ? -0.9 : 0.9; const on = q.seeds.filter(s => s.on && s.ny < 0.5); for (let i = 0; i < 2 && on.length > 4; i++) { const s = on.splice(Math.floor(rand() * on.length), 1)[0]; letGo(q, s, true); } }
        else if (hyp(q.hx - p.x, q.hy - p.y) < q.r + 26) { q.sv += 3; plink(q.id + 2, 0.07); }
        if (!feast && abs(p.x - kor.x) < 80 && p.y > kor.y - 170 && p.y < kor.y + 20) { kor.hv = 170; kor.joy = 1; plink(5, 0.09); }
        sfx.noise({ f: 700, to: 420, dur: 0.16, kind: 'bandpass', q: 0.8, vol: 0.07, attack: 0.01 });
      }
      function move(p) {
        const dx = p.x - p.px, dy = p.y - p.py, d = hyp(dx, dy); if (!feast) due = Math.min(8, due + d / 80); if (d < 0.5) return;
        finger.x = p.x; finger.y = p.y; finger.still = 0; look.x = p.x; look.y = p.y; look.w = 1;
        let vx = p.vx, vy = p.vy, sp = hyp(vx, vy); if (!(sp > 1)) return;
        // 向きは実際の動きに合わせ、強さは速さから
        const ux = dx / d, uy = dy / d, pow = Math.min(1080, sp * 0.8); finger.vx = ux * pow; finger.vy = uy * pow; finger.moved += d;
        const n = Math.min(24, Math.ceil(d / 34)); for (let i = 1; i <= n; i++) inject(lerp(p.px, p.x, i / n), lerp(p.py, p.y, i / n), ux * pow, uy * pow, 88, 0.62);
        touchPuffs(p.px, p.py, p.x, p.y, sp);
        finger.acc += d;
        const step = 105; let k = 0;
        while (finger.acc >= step && k < 8) {
          finger.acc -= step; k++; const u = 1 - clamp(finger.acc / d, 0, 1), x = lerp(p.px, p.x, u), y = lerp(p.py, p.y, u);
          { const pw = Math.max(pow, 130); addStreak(x - uy * range(-56, 56), y + ux * range(-56, 56), ux * pw * 1.15, uy * pw * 1.15, lerp(4, 8.5, pow / 1080), range(0.75, 1.35), lerp(0.55, 0.92, pow / 1080)); if (pow > 230) addGust(x, y, ux * pow, uy * pow, lerp(0.35, 1.15, pow / 1080), 96); }
        }
        if (finger.moved > 60 && noteT <= 0 && pow > 260) sfx.noise({ f: 380 + pow * 0.5, to: 300, dur: 0.4, kind: 'bandpass', q: 0.7, vol: 0.05, attack: 0.05 });
      }
      function up(p) {
        if (!finger.on) return; finger.on = false;
        if (!p.cancelled && finger.moved > 40 && finger.still < 0.08) {
          const pow = hyp(finger.vx, finger.vy);
          if (pow > 160) { addGust(finger.x, finger.y, finger.vx, finger.vy, lerp(0.5, 1.3, pow / 1080), 108); for (let i = 0; i < 2; i++) addStreak(finger.x + range(-20, 20), finger.y + range(-50, 50), finger.vx * 1.15, finger.vy * 1.15, lerp(4, 8.5, pow / 1080), range(1, 1.6), 0.9); }
        }
      }

      function hint() {
        if (feast && feast.t < 6.5) return null;
        let best = null, bs = 0;
        for (const p of plants) if (p.phase === PH.PUFF) { let n = 0; for (const s of p.seeds) if (s.on && s.k > 0.6) n++; const v = n + (abs(p.hx - 683) < 260 ? 2 : 0); if (n > 6 && v > bs) { bs = v; best = p; } }
        const x = best ? best.hx : 683, y = best ? best.hy : 640, d = x < 683 ? 1 : -1;
        if (!best && plants.some(p => p.phase !== PH.PUFF && p.phase !== PH.BARE)) { for (const s of slots) if (s.phase === 4 && s.seen && s.x > 260 && s.x < W - 260) return { path: [[s.x - 230, s.y - 70 * s.s], [s.x + 250, s.y - 70 * s.s - 30]].map(q => [Math.round(q[0]), Math.round(q[1])]), ms: 360 }; }
        const c = v => Math.round(clamp(v, 60, W - 60));
        return { path: [[c(x - d * 240), Math.round(y + 40)], [c(x), Math.round(y - 6)], [c(x + d * 350), Math.round(y - 74)]], ms: 380 };
      }
      function state() {
        let fl = 0, mini = 0; for (const s of slots) { if (s.phase > 0 && s.phase < 4) fl++; if (s.phase === 4) mini++; }
        return { t: +t.toFixed(2), wind: Math.round(energy), blown, landed, aloft: seeds.length, puffs: plants.map(p => p.phase === PH.PUFF ? p.n : -p.phase), flowers: fl, mini, umbrella: kor.um, due: +due.toFixed(2), flying: !!feast, feasts, mill: +mill.a.toFixed(2), koron: [Math.round(kor.x), Math.round(kor.y)] };
      }
      return { update, draw, down, move, up, hint, state, dispose() { windSnd.stop(); } };
    },

    /* ================= おもちゃ箱の小窓 ================= */
    thumb(g, t) {
      const s = g.createLinearGradient(0, 0, 0, 150); s.addColorStop(0, '#58b4ec'); s.addColorStop(1, '#c4ecf5'); g.fillStyle = s; g.fillRect(0, 0, 300, 210);
      const h = g.createLinearGradient(0, 130, 0, 210); h.addColorStop(0, '#b9e162'); h.addColorStop(1, '#5aa336'); g.fillStyle = h; g.beginPath(); g.moveTo(0, 162); g.quadraticCurveTo(150, 128, 300, 146); g.lineTo(300, 210); g.lineTo(0, 210); g.fill();
      const sw = Math.sin(t * 2.2) * 0.06 + 0.12, hx = 70 + sw * 60, hy = 90;
      const tuft = (x, y, r0, r, n, a0, a1, w) => { g.lineWidth = w; g.beginPath(); for (let i = 0; i < n; i++) { const a = a0 + (a1 - a0) * i / (n - 1), c = Math.cos(a), q = Math.sin(a); g.moveTo(x + c * r0, y + q * r0); g.lineTo(x + c * r, y + q * r); } g.stroke(); };
      // 風の筋（先がくるん）
      g.lineCap = 'round'; g.strokeStyle = 'rgba(255,255,255,.9)'; g.lineWidth = 5; g.beginPath();
      for (const [y, o] of [[34, 0], [128, 0.5]]) { const u = (t * 0.5 + o) % 1, x = 205 + u * 190; g.moveTo(x - 80, y + 5); g.bezierCurveTo(x - 50, y - 12, x - 20, y + 12, x + 12, y); g.bezierCurveTo(x + 36, y - 9, x + 34, y - 30, x + 20, y - 24); }
      g.stroke();
      g.strokeStyle = '#6fa83c'; g.lineWidth = 10; g.beginPath(); g.moveTo(62, 214); g.quadraticCurveTo(58, 150, hx, hy); g.stroke();
      const b = g.createRadialGradient(hx - 14, hy - 16, 4, hx, hy, 58); b.addColorStop(0, 'rgba(255,255,255,.95)'); b.addColorStop(0.7, 'rgba(244,252,240,.72)'); b.addColorStop(0.92, 'rgba(255,255,255,.34)'); b.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = b; g.beginPath(); g.arc(hx, hy, 58, 0, TAU); g.fill();
      g.strokeStyle = '#fff'; tuft(hx, hy, 12, 58, 27, sw, sw + TAU, 1.8); tuft(hx, hy, 44, 60, 53, sw + 0.12, sw + 0.12 + TAU, 1.6);
      g.fillStyle = '#c3d684'; g.beginPath(); g.arc(hx, hy, 10, 0, TAU); g.fill(); g.fillStyle = 'rgba(255,255,240,.8)'; g.beginPath(); g.arc(hx - 3, hy - 3, 4, 0, TAU); g.fill();
      for (let i = 0; i < 4; i++) {
        const u = (t * 0.24 + i * 0.25) % 1, x = lerp1(hx + 46, 335, u), y = 84 - 40 * Math.sin(u * 2.6 + i * 1.3) + 22 * u + Math.sin(t * 3 + i * 2) * 5;
        g.save(); g.translate(x, y); g.rotate(0.35 + Math.sin(t * 2.4 + i) * 0.25); g.strokeStyle = '#f7f0d2'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, 29); g.stroke();
        g.strokeStyle = '#fff'; tuft(0, 0, 0, 29, 11, -2.82, -0.32, 2.6); g.fillStyle = '#a56d38'; g.beginPath(); g.ellipse(0, 33, 3.8, 7.5, 0, 0, TAU); g.fill(); g.restore();
      }
    },
  });
  function lerp1(a, b, u) { return a + (b - a) * u; }
})();
