// いとのおんがく堂 — 張った糸を引っぱって離すと、ふるえて音になる
(() => {
  // 糸の色（左＝長く太く低い → 右＝短く細く高い）
  const COL = ['#f2655f', '#fb9440', '#ffd545', '#9ade58', '#4fbaf6', '#b392f7', '#ff93c4'];
  const NOTE = [196, 261.63, 293.66, 329.63, 392, 440, 523.25];
  const PI = Math.PI, TAU = PI * 2;
  const rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const mix = (a, b, t) => { const p = rgb(a), q = rgb(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const rgba = (h, a) => { const p = rgb(h); return `rgba(${p[0]},${p[1]},${p[2]},${a})`; };
  const ell = (g, x, y, rx, ry, rot = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, TAU); g.fill(); };
  const lin = (g, x0, y0, x1, y1, ...st) => { const c = g.createLinearGradient(x0, y0, x1, y1); st.forEach((s, i) => c.addColorStop(i / (st.length - 1), s)); return c; };
  const rad = (g, x0, y0, r0, x1, y1, r1, ...st) => { const c = g.createRadialGradient(x0, y0, r0, x1, y1, r1); st.forEach((s, i) => c.addColorStop(i / (st.length - 1), s)); return c; };

  TOYBOX.room({
    id: '16', slug: 'gen', accent: '#7fcfa8',

    create(api) {
      const { W, H, BLEED, clamp, lerp, smooth, sfx } = api;
      const N = 7, K = 24, M = 7, BUDS = 8;
      const SX = i => 318 + i * 124;                       // 糸の横位置
      const boxY = x => 716 + 13 * (1 - ((x - 691) / 459) ** 2); // 共鳴箱の上面
      const THICK = [11.5, 10.5, 9.5, 8.6, 7.6, 6.8, 6];
      const PIV = { x: 120, y: 380 };                      // 枝のしなりの支点

      /* ---------- 枝（たて琴の首）の形 ---------- */
      const spine = (() => {
        const p = [[60, 520], [104, 420], [170, 318], [275, 250], [410, 236], [560, 262], [700, 306], [840, 362], [970, 424], [1070, 480], [1150, 532], [1204, 596], [1202, 660], [1158, 684], [1126, 656], [1138, 622], [1162, 626]];
        const out = [];
        for (let i = 0; i < p.length - 1; i++) {
          const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
          for (let k = 0; k < 10; k++) {
            const t = k / 10, t2 = t * t, t3 = t2 * t;
            const f = j => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3);
            out.push({ x: f(0), y: f(1) });
          }
        }
        const n = out.length;
        out.forEach((q, i) => {
          const a = out[Math.max(0, i - 1)], b = out[Math.min(n - 1, i + 1)], l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
          q.nx = (b.y - a.y) / l; q.ny = -(b.x - a.x) / l;   // 進む向きの左＝上側
          const u = i / (n - 1);
          q.h = u < 0.2 ? lerp(62, 37, smooth(u / 0.2)) : lerp(37, 9, ((u - 0.2) / 0.8) ** 1.1);
          q.h += Math.sin(i * 0.5) * 1.4 * (1 - u);
        });
        return out;
      })();
      const onSpine = x => { for (let i = 8; i < spine.length - 1; i++) if (spine[i].x <= x && spine[i + 1].x > x) { const u = (x - spine[i].x) / (spine[i + 1].x - spine[i].x), a = spine[i], b = spine[i + 1]; return { x, y: lerp(a.y, b.y, u), h: lerp(a.h, b.h, u), nx: lerp(a.nx, b.nx, u), ny: lerp(a.ny, b.ny, u) }; } return spine[40]; };
      const TOP = [], BOT = [];
      for (let i = 0; i < N; i++) { const s = onSpine(SX(i)); TOP.push(s.y + s.h * 0.72); BOT.push(boxY(SX(i))); }
      const BUDP = [];
      for (let k = 0; k < BUDS; k++) { const s = onSpine(254 + k * 124); BUDP.push({ x: s.x + s.nx * (s.h + 27) , y: s.y + s.ny * (s.h + 27), bx: s.x + s.nx * (s.h - 5), by: s.y + s.ny * (s.h - 5) }); }
      const ANI_Y = i => 984 - Math.abs(i - 3) * 3;
      const ANI_S = [1.1, 1.0, 1.02, 1.0, 0.95, 0.95, 0.9];

      /* ---------- 焼き絵 ---------- */
      let seed = 77;
      const R = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + (b - a) * (seed / 2147483647); };
      // 光が左上から当たる葉のかたまり
      const foliage = (g, x, y, rx, ry, n, dark, mid, light) => {
        const pts = []; for (let i = 0; i < n; i++) { const a = R(0, TAU), d = Math.sqrt(R()); pts.push([Math.cos(a) * d, Math.sin(a) * d]); }
        for (let pass = 0; pass < 3; pass++) {
          for (const [u, v] of pts) {
            const r = Math.min(rx, ry) * [0.44, 0.33, 0.19][pass] * R(0.8, 1.25), px = x + u * rx - pass * r * 0.24, py = y + v * ry - pass * r * 0.34;
            if (pass === 2 && u * 0.7 + v > 0.35) continue;
            g.fillStyle = [dark, mid, light][pass]; g.globalAlpha = [1, 0.75, 0.6][pass];
            for (let q = 0; q < 4; q++) ell(g, px + R(-r, r) * 0.7, py + R(-r, r) * 0.6, r * R(0.45, 0.8), r * R(0.25, 0.42), R(-0.9, 0.6));
            if (pass < 2) ell(g, px, py, r * 0.9, r * 0.78);
          }
        }
        g.globalAlpha = 1;
      };
      const leafShape = (g, x, y, l, w, rot, c0, c1) => {
        g.save(); g.translate(x, y); g.rotate(rot);
        g.fillStyle = lin(g, 0, -w, 0, w, c0, c1); g.beginPath(); g.moveTo(0, 0); g.bezierCurveTo(l * 0.25, -w * 1.25, l * 0.75, -w, l, 0); g.bezierCurveTo(l * 0.75, w, l * 0.25, w * 1.25, 0, 0); g.fill();
        g.strokeStyle = 'rgba(255,255,235,.35)'; g.lineWidth = Math.max(1, w * 0.09); g.beginPath(); g.moveTo(l * 0.06, 0); g.quadraticCurveTo(l * 0.5, -w * 0.12, l * 0.92, 0); g.stroke();
        g.restore();
      };
      const archPath = (g, a) => { g.beginPath(); g.moveTo(690 - a[0], a[2]); g.ellipse(690, a[2], a[0], a[1], 0, PI, TAU); g.closePath(); };

      const bg = api.layer(BLEED.w, BLEED.h, g => {
        g.translate(-BLEED.x, -BLEED.y);
        const X0 = BLEED.x, X1 = BLEED.x + BLEED.w, Y0 = BLEED.y, Y1 = BLEED.y + BLEED.h;
        // 朝もやの空と光
        g.fillStyle = lin(g, 0, Y0, 0, 900, '#fdf7d9', '#d9f2de', '#a4dcc3'); g.fillRect(X0, Y0, BLEED.w, BLEED.h);
        g.fillStyle = rad(g, 210, -40, 20, 210, -40, 900, 'rgba(255,248,205,.95)', 'rgba(255,240,180,.35)', 'rgba(255,240,190,0)'); g.fillRect(X0, Y0, BLEED.w, BLEED.h);
        // 遠い木立
        for (let L = 0; L < 3; L++) {
          const c = ['#c3e8d2', '#9fd6bd', '#77bd9f'][L], c2 = ['#d5f0dd', '#b5e2c9', '#90cfb1'][L];
          for (let x = X0 - 20 + L * 40; x < X1 + 40; x += R(70, 130) + L * 26) {
            const w = R(14, 24) + L * 9;
            g.fillStyle = lin(g, x - w, 0, x + w, 0, c2, c, c); g.beginPath(); g.moveTo(x - w * 0.6, Y0); g.quadraticCurveTo(x - w * 0.4, 500, x - w * 1.1, 860); g.lineTo(x + w * 1.1, 860); g.quadraticCurveTo(x + w * 0.4, 500, x + w * 0.6, Y0); g.fill();
          }
          for (let x = X0; x < X1 + 80; x += 105) foliage(g, x + R(-30, 30), 20 + L * 6 + R(-30, 40) + (x > 1000 || x < 200 ? 60 : 0), 90, 62, 8, c, c2, ['#e6f8e6', '#cdeed6', '#aee0c2'][L]);
          for (let x = X0; x < X1 + 80; x += 120) foliage(g, x + R(-30, 30), 790 - L * -14 + R(-30, 20), 95, 60, 8, c, c2, ['#e6f8e6', '#cdeed6', '#aee0c2'][L]);
          g.fillStyle = 'rgba(244,252,226,.22)'; g.fillRect(X0, Y0, BLEED.w, BLEED.h);
        }
        // 音楽堂の落とす影
        g.save(); g.translate(735, 812); g.fillStyle = rad(g, 0, 0, 200, 0, 0, 720, 'rgba(38,96,80,.5)', 'rgba(38,96,80,.38)', 'rgba(38,96,80,0)'); g.scale(1, 1.08); g.beginPath(); g.ellipse(0, 0, 720, 720, 0, PI, TAU); g.fill(); g.restore();

        // 貝がらの形の木のお堂
        const A = [[612, 742, 812], [556, 684, 808], [540, 666, 804], [508, 630, 796], [497, 618, 793], [468, 584, 785], [458, 574, 782]];
        archPath(g, A[0]); g.fillStyle = lin(g, 150, 150, 1250, 800, '#ffe2a0', '#f2bd68', '#c98842', '#a96c33'); g.fill();
        // 縁の板の継ぎ目
        for (let a = 0; a <= 26; a++) {
          const q = PI + (a / 26) * PI, c = Math.cos(q), s = Math.sin(q), c2 = Math.cos(q + PI / 26), s2 = Math.sin(q + PI / 26);
          g.fillStyle = R() < 0.5 ? `rgba(255,240,196,${R(0.03, 0.16)})` : `rgba(130,74,28,${R(0.02, 0.12)})`;
          if (a < 26) { g.beginPath(); g.moveTo(690 + c * 612, 812 + s * 742); g.lineTo(690 + c2 * 612, 812 + s2 * 742); g.lineTo(690 + c2 * 556, 808 + s2 * 684); g.lineTo(690 + c * 556, 808 + s * 684); g.fill(); }
          g.strokeStyle = 'rgba(120,66,24,.34)'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(690 + c * 611, 812 + s * 741); g.lineTo(690 + c * 557, 808 + s * 685); g.stroke();
          g.strokeStyle = 'rgba(255,244,208,.5)'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(692 + c * 611, 813 + s * 741); g.lineTo(692 + c * 557, 809 + s * 685); g.stroke();
        }
        g.lineWidth = 7; g.strokeStyle = lin(g, 150, 100, 1200, 700, 'rgba(255,250,222,.95)', 'rgba(255,236,186,.4)', 'rgba(255,226,170,.12)'); g.beginPath(); g.ellipse(690, 812, 607, 737, 0, PI, TAU); g.stroke();
        // 内側へ下がっていく段
        const fills = [null, ['#4f9c85', '#74bfa3', '#8fd4b4'], ['#b87f3d', '#e2ad5f', '#f3c679'], ['#418a75', '#5ea993', '#7cc4a6'], ['#a87236', '#cf9a51', '#e6b469'], ['#36786a', '#4c9482', '#64ad97'], ['#2c6a5d', '#377b6b', '#4a9180']];
        for (let k = 1; k < 7; k++) {
          archPath(g, A[k]); g.fillStyle = lin(g, 260, 150, 1180, 800, ...fills[k]); g.fill();
          g.save(); archPath(g, A[k]); g.clip(); // 段の影（左上のふちが落とす）
          for (let j = 0; j < 7; j++) { g.strokeStyle = `rgba(16,52,44,${k % 2 ? 0.075 : 0.05})`; g.lineWidth = 8 + j * 9; g.beginPath(); g.ellipse(694, A[k][2] + 4, A[k][0] + 1, A[k][1] + 1, 0, PI, TAU); g.stroke(); }
          g.restore();
          if (k === 1 || k === 3 || k === 5) for (let a = 1; a < 30; a++) {
            const q = PI + (a / 30) * PI, c = Math.cos(q), s = Math.sin(q), o = A[k], n = A[k + 1];
            g.strokeStyle = 'rgba(20,66,56,.22)'; g.lineWidth = 2; g.beginPath(); g.moveTo(690 + c * o[0], o[2] + s * o[1]); g.lineTo(690 + c * n[0], n[2] + s * n[1]); g.stroke();
          }
        }
        // 奥の壁: たて板
        g.save(); archPath(g, A[6]); g.clip();
        for (let x = 226, k = 0; x < 1160; x += 52, k++) {
          g.fillStyle = k % 2 ? 'rgba(255,255,255,.028)' : 'rgba(6,40,34,.05)'; g.fillRect(x, 150, 52, 660);
          g.strokeStyle = 'rgba(10,46,40,.28)'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(x, 150); g.lineTo(x, 800); g.stroke();
          g.strokeStyle = 'rgba(180,240,215,.11)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x + 2.4, 150); g.lineTo(x + 2.4, 800); g.stroke();
          for (let q = 0; q < 3; q++) { const y = R(220, 760), xx = x + R(10, 42); g.strokeStyle = 'rgba(12,54,46,.10)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(xx, y); g.bezierCurveTo(xx + R(-6, 6), y + 50, xx + R(-6, 6), y + 90, xx + R(-3, 3), y + 150); g.stroke(); }
        }
        g.fillStyle = rad(g, 720, 760, 40, 720, 720, 520, 'rgba(255,226,150,.34)', 'rgba(255,226,150,.10)', 'rgba(255,226,150,0)'); g.fillRect(150, 100, 1100, 720);
        g.fillStyle = lin(g, 240, 200, 900, 640, 'rgba(14,52,46,.36)', 'rgba(14,52,46,.05)', 'rgba(14,52,46,0)'); g.fillRect(150, 100, 1100, 720);
        g.restore();
        // 舞台のゆか
        g.save(); archPath(g, [556, 684, 812]); g.clip();
        g.fillStyle = lin(g, 0, 744, 0, 814, '#b97f3f', '#e9b566', '#f8cf85'); g.beginPath(); g.moveTo(236, 746); g.lineTo(1146, 746); g.lineTo(1300, 816); g.lineTo(80, 816); g.fill();
        for (let k = -14; k <= 14; k++) { g.strokeStyle = 'rgba(122,70,26,.28)'; g.lineWidth = 2; g.beginPath(); g.moveTo(690 + k * 34, 746); g.lineTo(690 + k * 45, 816); g.stroke(); }
        g.fillStyle = lin(g, 0, 742, 0, 772, 'rgba(70,40,16,.42)', 'rgba(70,40,16,0)'); g.fillRect(80, 742, 1220, 30);
        g.restore();

        // 地面
        const ground = (y, a, c0, c1) => { g.fillStyle = lin(g, 0, y - 20, 0, Y1, c0, c1); g.beginPath(); g.moveTo(X0, Y1); g.lineTo(X0, y + 10); for (let x = X0; x <= X1; x += 40) g.lineTo(x, y + Math.sin(x * 0.006 + a) * 12 + Math.sin(x * 0.017 + a) * 4); g.lineTo(X1, Y1); g.fill(); };
        ground(838, 0.6, '#a8dfa6', '#5cae84');
        // 舞台の前板
        g.fillStyle = 'rgba(34,88,66,.32)'; ell(g, 706, 872, 660, 22);
        const bx = 62, bw = 1262;
        g.fillStyle = lin(g, 0, 806, 0, 872, '#ffdc96', '#e8b062', '#b77a3b'); g.beginPath(); g.moveTo(bx, 812); g.quadraticCurveTo(bx, 804, bx + 10, 804); g.lineTo(bx + bw - 10, 804); g.quadraticCurveTo(bx + bw, 804, bx + bw, 812); g.lineTo(bx + bw - 14, 866); g.quadraticCurveTo(bx + bw - 16, 873, bx + bw - 26, 873); g.lineTo(bx + 26, 873); g.quadraticCurveTo(bx + 16, 873, bx + 14, 866); g.fill();
        g.fillStyle = 'rgba(255,248,218,.7)'; g.fillRect(bx + 8, 805, bw - 16, 5);
        for (let k = 0; k < 24; k++) { const y = R(816, 868), x = R(bx + 20, bx + bw - 260); g.strokeStyle = `rgba(130,74,28,${R(0.08, 0.2)})`; g.lineWidth = R(1, 2.4); g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + 60, y + R(-4, 4), x + 150, y + R(-4, 4), x + R(170, 250), y); g.stroke(); }
        for (let k = 0; k < 21; k++) { const x = bx + 34 + k * 59.7; g.fillStyle = lin(g, 0, 812, 0, 842, '#8bd6b5', '#5cb294'); g.beginPath(); g.moveTo(x - 27, 813); g.quadraticCurveTo(x, 868, x + 27, 813); g.fill(); g.fillStyle = 'rgba(255,255,240,.55)'; ell(g, x, 825, 4.5, 4.5); }

        // 共鳴箱（糸の下がつながる木の箱）
        g.fillStyle = 'rgba(82,46,16,.36)'; ell(g, 706, 803, 478, 14);
        const boxShape = () => { g.beginPath(); g.moveTo(228, 716); g.quadraticCurveTo(691, 742, 1154, 716); g.bezierCurveTo(1158, 756, 1138, 798, 1096, 801); g.quadraticCurveTo(691, 812, 286, 801); g.bezierCurveTo(244, 798, 224, 756, 228, 716); g.closePath(); };
        boxShape(); g.fillStyle = lin(g, 250, 700, 1120, 830, '#ffd58a', '#eeac58', '#cd8439', '#a9662b'); g.fill();
        g.save(); boxShape(); g.clip();
        for (let k = 0; k < 30; k++) { const y = R(734, 804); g.strokeStyle = R() < 0.6 ? `rgba(122,62,18,${R(0.07, 0.2)})` : 'rgba(255,236,186,.2)'; g.lineWidth = R(1, 3); g.beginPath(); g.moveTo(220, y - 8); g.bezierCurveTo(480, y + R(-2, 12), 900, y + R(-2, 12), 1160, y - 8); g.stroke(); }
        g.fillStyle = lin(g, 0, 762, 0, 808, 'rgba(110,54,16,0)', 'rgba(96,46,14,.42)'); g.fillRect(200, 760, 980, 60);
        g.restore();
        g.strokeStyle = lin(g, 228, 0, 1154, 0, '#fff0c4', '#ffdf9e', '#e6ab5d'); g.lineWidth = 13; g.lineCap = 'round'; g.beginPath(); g.moveTo(232, 717); g.quadraticCurveTo(691, 743, 1150, 717); g.stroke();
        g.strokeStyle = 'rgba(126,68,22,.34)'; g.lineWidth = 3; g.beginPath(); g.moveTo(234, 725); g.quadraticCurveTo(691, 751, 1148, 725); g.stroke();
        for (let i = 0; i < N; i++) { // 音の出る丸い穴
          const x = SX(i), y = boxY(x) + 42;
          g.fillStyle = 'rgba(255,240,200,.75)'; ell(g, x, y + 1.5, 25, 23); g.fillStyle = '#74c3a2'; ell(g, x, y, 23, 21); g.fillStyle = '#4d2c12'; ell(g, x, y, 17, 15.5);
          g.fillStyle = 'rgba(160,96,44,.65)'; g.beginPath(); g.ellipse(x, y + 1, 16, 14.5, 0, 0.1, PI - 0.1); g.ellipse(x, y - 3, 16, 13, 0, PI - 0.1, 0.1, true); g.fill();
        }

        // 左の大きな木（たて琴の柱）
        const trunk = () => { g.beginPath(); g.moveTo(8, Y0); g.bezierCurveTo(30, 200, 34, 420, 22, 640); g.bezierCurveTo(14, 780, -14, 860, -84, 912); g.quadraticCurveTo(60, 940, 236, 908); g.bezierCurveTo(182, 850, 172, 770, 172, 640); g.bezierCurveTo(172, 420, 166, 200, 178, Y0); g.closePath(); };
        g.fillStyle = 'rgba(30,84,60,.34)'; ell(g, 118, 912, 210, 26);
        trunk(); g.fillStyle = lin(g, 0, 0, 200, 40, '#d6a263', '#c48a4a', '#9a6632', '#7a4d26'); g.fill();
        g.save(); trunk(); g.clip();
        for (let k = 0; k < 46; k++) { const x = R(0, 180), y = R(Y0, 760); g.strokeStyle = R() < 0.6 ? `rgba(92,52,20,${R(0.14, 0.34)})` : `rgba(255,224,166,${R(0.1, 0.3)})`; g.lineWidth = R(1.5, 5); g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + R(-10, 10), y + 50, x + R(-10, 10), y + 100, x + R(-14, 14), y + R(120, 210)); g.stroke(); }
        for (let k = 0; k < 40; k++) { const y = R(560, 905), x = R(-70, 60) * (y > 800 ? 1 : 0.4) + 26; g.fillStyle = R() < 0.5 ? 'rgba(120,196,132,.55)' : 'rgba(156,220,146,.5)'; ell(g, x, y, R(7, 20), R(5, 11), R(-0.4, 0.4)); }
        g.restore();
        // 木のほこら（小さなドア）
        g.fillStyle = '#5b3617'; g.beginPath(); g.ellipse(100, 690, 31, 40, 0, PI, TAU); g.lineTo(131, 728); g.lineTo(69, 728); g.fill();
        g.fillStyle = lin(g, 72, 0, 128, 0, '#a5e2c6', '#66ba9a'); g.beginPath(); g.ellipse(100, 692, 25, 34, 0, PI, TAU); g.lineTo(125, 728); g.lineTo(75, 728); g.fill();
        g.fillStyle = '#ffd97e'; ell(g, 116, 706, 3.6, 3.6); g.fillStyle = 'rgba(255,240,180,.95)'; ell(g, 100, 688, 9, 9); g.strokeStyle = '#66ba9a'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(91, 688); g.lineTo(109, 688); g.moveTo(100, 679); g.lineTo(100, 697); g.stroke();

        // 手前の草地
        ground(890, 2.2, '#93d596', '#3f9470');
        const tuft = (x, y, s, c) => { g.fillStyle = c; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(x + k * 5 * s - 4 * s, y); g.quadraticCurveTo(x + k * 7 * s, y - 16 * s, x + k * 12 * s + R(-3, 3), y - R(20, 34) * s); g.quadraticCurveTo(x + k * 8 * s + 4 * s, y - 12 * s, x + k * 5 * s + 4 * s, y); g.fill(); } };
        for (let k = 0; k < 130; k++) { const y = R(886, 1070), x = R(X0, X1); tuft(x, y, R(0.6, 1.1), ['rgba(176,232,150,.55)', 'rgba(74,160,112,.42)', 'rgba(130,208,138,.5)'][k % 3]); }
        // ころんの切り株の台
        g.fillStyle = 'rgba(24,80,56,.4)'; ell(g, 1270, 952, 102, 20);
        g.fillStyle = lin(g, 1180, 0, 1340, 0, '#d9a564', '#b87d40', '#855427'); g.beginPath(); g.moveTo(1188, 884); g.bezierCurveTo(1190, 920, 1184, 936, 1168, 952); g.quadraticCurveTo(1260, 970, 1352, 952); g.bezierCurveTo(1336, 936, 1330, 920, 1332, 884); g.fill();
        for (let k = 0; k < 12; k++) { const x = R(1192, 1326); g.strokeStyle = 'rgba(92,52,20,.3)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, 900); g.quadraticCurveTo(x + R(-5, 5), 925, x + (x - 1260) * 0.12, 948); g.stroke(); }
        g.fillStyle = lin(g, 1188, 870, 1332, 900, '#ffe8b4', '#e9bb74'); ell(g, 1260, 884, 73, 21);
        for (let k = 1; k < 4; k++) { g.strokeStyle = 'rgba(170,108,48,.36)'; g.lineWidth = 2; g.beginPath(); g.ellipse(1260, 884, k * 17, k * 4.8, 0, 0, TAU); g.stroke(); }
        // きのこ・石
        const shroom = (x, y, s, c) => { g.fillStyle = 'rgba(20,70,50,.35)'; ell(g, x + 4 * s, y, 22 * s, 6 * s); g.fillStyle = lin(g, x - 9 * s, 0, x + 9 * s, 0, '#fffaf0', '#dfcfae'); g.beginPath(); g.moveTo(x - 7 * s, y - 28 * s); g.quadraticCurveTo(x - 9 * s, y - 8 * s, x - 11 * s, y); g.quadraticCurveTo(x, y + 5 * s, x + 11 * s, y); g.quadraticCurveTo(x + 9 * s, y - 8 * s, x + 7 * s, y - 28 * s); g.fill(); g.fillStyle = rad(g, x - 10 * s, y - 46 * s, 2, x, y - 30 * s, 34 * s, mix(c, '#ffffff', 0.5), c, mix(c, '#7a3a20', 0.3)); g.beginPath(); g.moveTo(x - 28 * s, y - 24 * s); g.bezierCurveTo(x - 28 * s, y - 62 * s, x + 28 * s, y - 62 * s, x + 28 * s, y - 24 * s); g.quadraticCurveTo(x, y - 14 * s, x - 28 * s, y - 24 * s); g.fill(); g.fillStyle = 'rgba(255,255,245,.85)'; ell(g, x - 9 * s, y - 42 * s, 5 * s, 4 * s); ell(g, x + 9 * s, y - 34 * s, 4 * s, 3 * s); ell(g, x - 1 * s, y - 28 * s, 3 * s, 2 * s); };
        shroom(196, 936, 1.1, '#f0a24a'); shroom(228, 950, 0.7, '#f3bb62'); shroom(-120, 950, 1.3, '#f0a24a'); shroom(1450, 960, 1.4, '#f0a24a');
        // 頭上の葉
        foliage(g, -90, -10, 210, 110, 26, '#4d9f80', '#6fbf97', '#a6e0b0');
        foliage(g, 130, -44, 190, 60, 20, '#4d9f80', '#6fbf97', '#b4e8b6');
        foliage(g, 1500, 10, 190, 140, 26, '#5aab8a', '#7dc9a2', '#b8eabc');
        for (let k = 0; k < 90; k++) { const m = k % 3, x = m ? R(-230, 330) : R(1330, 1600), y = m ? R(-50, 92 - Math.max(0, x - 40) * 0.16) : R(-50, 130); leafShape(g, x, y, R(26, 44), R(8, 13), R(0.2, 1.5), ['#c2eeb4', '#a4dfa8', '#8fd3a4'][k % 3 + 0], ['#6fbf90', '#5db08a', '#4ea184'][(k >> 1) % 3]); }
        // 朝の光のかすみ
        g.fillStyle = rad(g, 120, -60, 30, 120, -60, 760, 'rgba(255,246,196,.45)', 'rgba(255,240,180,.14)', 'rgba(255,240,180,0)'); g.fillRect(X0, Y0, BLEED.w, BLEED.h);
      });

      // 枝（しなるので別の絵）
      const BR = { x: 20, y: 120, w: 1220, h: 620 };
      const branch = api.layer(BR.w, BR.h, g => {
        g.translate(-BR.x, -BR.y);
        const strip = (a, b) => { g.beginPath(); spine.forEach((p, i) => { const x = p.x + p.nx * p.h * a, y = p.y + p.ny * p.h * a; i ? g.lineTo(x, y) : g.moveTo(x, y); }); for (let i = spine.length - 1; i >= 0; i--) { const p = spine[i]; g.lineTo(p.x + p.nx * p.h * b, p.y + p.ny * p.h * b); } const e = spine[spine.length - 1]; g.closePath(); };
        const e = spine[spine.length - 1];
        g.save(); g.translate(8, 14); g.fillStyle = 'rgba(12,44,38,.12)'; for (let k = 0; k < 3; k++) { g.translate(1, 3); strip(1, -1); g.fill(); } g.restore();
        g.fillStyle = '#b07638'; ell(g, e.x, e.y, 15, 15);
        const sh = ['#ffe3a4', '#f9d088', '#eebb6d', '#dea458', '#cc8f48', '#b87b3a', '#a2682f', '#8b5627', '#7a4a22'];
        strip(1, -1); g.fillStyle = '#c98c46'; g.fill();
        for (let k = 0; k < 9; k++) { strip(1 - k * 0.222, -1); g.fillStyle = sh[k]; g.fill(); }
        g.fillStyle = rad(g, e.x - 5, e.y - 6, 1, e.x, e.y, 17, '#ffe9b6', '#e3a957', '#b87b3a'); ell(g, e.x, e.y, 16, 16);
        // 木目
        for (let k = 0; k < 26; k++) { const a = R(-0.85, 0.8), i0 = Math.floor(R(4, 110)), n = Math.floor(R(8, 26)); g.strokeStyle = a > 0.2 ? 'rgba(160,98,40,.3)' : 'rgba(84,46,18,.26)'; g.lineWidth = R(1.2, 3); g.lineCap = 'round'; g.beginPath(); for (let i = i0; i < Math.min(spine.length - 14, i0 + n); i++) { const p = spine[i], o = a + Math.sin(i * 0.3 + k) * 0.05; g.lineTo(p.x + p.nx * p.h * o, p.y + p.ny * p.h * o); } g.stroke(); }
        // 幹とのつなぎ目をなじませる苔
        for (let k = 0; k < 60; k++) { const i = Math.floor(R(5, 34)), p = spine[i], o = R(0.55, 1.05); g.fillStyle = ['rgba(108,186,124,.8)', 'rgba(150,218,140,.75)', 'rgba(80,158,112,.7)'][k % 3]; ell(g, p.x + p.nx * p.h * o, p.y + p.ny * p.h * o, R(5, 14), R(4, 8), Math.atan2(p.nx, -p.ny) + R(-0.3, 0.3)); }
        g.save(); g.globalCompositeOperation = 'destination-out'; g.fillStyle = lin(g, 58, 536, 146, 372, 'rgba(0,0,0,1)', 'rgba(0,0,0,.94)', 'rgba(0,0,0,.6)', 'rgba(0,0,0,.18)', 'rgba(0,0,0,0)'); g.fillRect(BR.x, BR.y, 240, BR.h); g.restore();
        // 小さな葉
        for (const [i, d] of [[30, -1], [47, 1], [59, -1], [71, 1], [84, -1], [97, 1], [105, 1]]) { const p = spine[i], x = p.x + p.nx * p.h * 0.95, y = p.y + p.ny * p.h * 0.95; for (let k = 0; k < 3; k++) leafShape(g, x, y, R(26, 38), R(8, 11), -PI / 2 + d * (0.35 + k * 0.5) + R(-0.1, 0.1), '#bdeea6', '#58ad80'); }
        // 糸をまきつけた所
        for (let i = 0; i < N; i++) { const p = onSpine(SX(i)), w = THICK[i]; for (let k = -1; k <= 1; k++) for (const [c, lw, o] of [[mix(COL[i], '#5a2438', 0.35), w, 0], [COL[i], w * 0.72, -1], [mix(COL[i], '#ffffff', 0.6), w * 0.25, -2.4]]) { g.strokeStyle = c; g.lineWidth = lw; g.lineCap = 'round'; const tx = -p.ny, ty = p.nx, ox = k * w * 0.95 * tx + o, oy = k * w * 0.95 * ty; g.beginPath(); g.moveTo(p.x + p.nx * p.h * 1.02 + ox, p.y + p.ny * p.h * 1.02 + oy); g.quadraticCurveTo(p.x + ox + 7, p.y + oy, p.x - p.nx * p.h * 0.95 + ox, p.y - p.ny * p.h * 0.95 + oy); g.stroke(); } }
      });

      // 光の筋・光の玉・しずく・玉・葉の席・花びら
      const shaft = api.layer(340, 1000, g => { g.fillStyle = lin(g, 0, 0, 0, 1000, 'rgba(255,246,196,.85)', 'rgba(255,244,190,.32)', 'rgba(255,244,190,0)'); for (let k = 0; k < 12; k++) { g.globalAlpha = 0.1; const w = 16 + k * 7; g.beginPath(); g.moveTo(170 - w * 0.6, 0); g.lineTo(170 + w * 0.6, 0); g.lineTo(170 + w * 1.8, 1000); g.lineTo(170 - w * 1.8, 1000); g.fill(); } }, 0.4);
      const glow = api.layer(128, 128, g => { g.fillStyle = rad(g, 64, 64, 2, 64, 64, 64, 'rgba(255,255,240,1)', 'rgba(255,248,206,.45)', 'rgba(255,240,180,.12)', 'rgba(255,240,180,0)'); g.fillRect(0, 0, 128, 128); }, 1);
      const glowC = COL.map(c => api.layer(96, 96, g => { g.fillStyle = rad(g, 48, 48, 1, 48, 48, 48, rgba(mix(c, '#ffffff', 0.75), 1), rgba(mix(c, '#ffffff', 0.25), 0.75), rgba(c, 0.22), rgba(c, 0)); g.fillRect(0, 0, 96, 96); }, 1));
      const dropS = api.layer(32, 32, g => { g.fillStyle = rad(g, 12, 11, 1, 16, 16, 14, 'rgba(255,255,255,.95)', 'rgba(206,244,250,.75)', 'rgba(140,212,226,.75)'); ell(g, 16, 16, 13, 13); g.fillStyle = '#fff'; ell(g, 11, 10, 4, 3, -0.5); g.fillStyle = 'rgba(255,255,255,.6)'; ell(g, 20, 21, 4, 2.4, -0.6); }, 1.5);
      const beadS = COL.map(c => api.layer(44, 44, g => { g.fillStyle = rad(g, 15, 13, 1, 22, 22, 21, '#fffdf2', mix(c, '#ffffff', 0.35), c, mix(c, '#6a2c3c', 0.42)); ell(g, 22, 22, 19, 17.5); g.fillStyle = 'rgba(255,255,255,.85)'; ell(g, 14, 13, 5, 3.4, -0.6); g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 2; g.beginPath(); g.ellipse(22, 22, 18, 6, 0, 0.2, PI - 0.2); g.stroke(); }, 1.5));
      const seat = COL.map((c, i) => api.layer(170, 64, g => {
        const a = mix('#a8e59c', c, 0.12), b = mix('#4aa27a', c, 0.1);
        g.fillStyle = lin(g, 10, 6, 150, 60, a, mix(a, b, 0.5), b); g.beginPath(); g.moveTo(4, 34); g.bezierCurveTo(26, 0, 118, -2, 166, 28); g.bezierCurveTo(132, 66, 38, 72, 4, 34); g.fill();
        g.strokeStyle = 'rgba(240,255,220,.6)'; g.lineWidth = 2.4; g.beginPath(); g.moveTo(10, 34); g.quadraticCurveTo(80, 26, 160, 29); g.stroke(); g.lineWidth = 1.4;
        for (let k = 0; k < 5; k++) { const x = 32 + k * 24; g.beginPath(); g.moveTo(x, 32); g.quadraticCurveTo(x + 10, 22, x + 22, 14); g.moveTo(x, 32); g.quadraticCurveTo(x + 10, 42, x + 20, 52); g.stroke(); }
      }));
      const PET = [[7, 1], [6, 1.15], [9, 0.8], [5, 1.35], [6, 1.05], [5, 1.3], [8, 0.9]];
      const petal = COL.map((c, i) => api.layer(48, 72, g => {
        const w = 17 * PET[i][1]; g.fillStyle = lin(g, 0, 72, 0, 2, mix(c, '#fff3b0', 0.55), c, mix(c, '#ffffff', 0.5));
        g.beginPath(); g.moveTo(24, 71); g.bezierCurveTo(24 - w * 0.8, 54, 24 - w * 1.35, 12, 24 - w * 0.2, 3); g.quadraticCurveTo(24, i % 2 ? 8 : 0, 24 + w * 0.2, 3); g.bezierCurveTo(24 + w * 1.35, 12, 24 + w * 0.8, 54, 24, 71); g.fill();
        g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 1.6; for (const d of [-0.35, 0, 0.35]) { g.beginPath(); g.moveTo(24, 64); g.quadraticCurveTo(24 + d * w, 40, 24 + d * w * 1.3, 18); g.stroke(); }
        g.strokeStyle = rgba(mix(c, '#7a2f4a', 0.4), 0.28); g.lineWidth = 2.4; g.beginPath(); g.moveTo(25, 71); g.bezierCurveTo(24 + w * 0.8, 54, 24 + w * 1.3, 14, 24 + w * 0.3, 4); g.stroke();
      }));
      const heart = api.layer(40, 40, g => { g.fillStyle = rad(g, 14, 13, 1, 20, 20, 19, '#fffbd8', '#ffd967', '#e59b37'); ell(g, 20, 20, 18, 18); g.fillStyle = 'rgba(190,110,30,.45)'; for (let k = 0; k < 14; k++) { const a = k * 2.4, d = Math.sqrt(k / 14) * 13; ell(g, 20 + Math.cos(a) * d, 20 + Math.sin(a) * d, 1.7, 1.7); } });
      const budS = api.layer(44, 56, g => { g.fillStyle = lin(g, 6, 10, 38, 50, '#d9f7c4', '#9bdc9c', '#5bb084'); g.beginPath(); g.moveTo(22, 2); g.bezierCurveTo(44, 18, 42, 50, 22, 54); g.bezierCurveTo(2, 50, 0, 18, 22, 2); g.fill(); g.strokeStyle = 'rgba(60,140,100,.45)'; g.lineWidth = 2; g.beginPath(); g.moveTo(22, 5); g.quadraticCurveTo(28, 30, 22, 53); g.stroke(); g.fillStyle = 'rgba(255,255,240,.6)'; ell(g, 14, 22, 3.4, 9, 0.2); });
      const leafP = api.layer(40, 20, g => leafShape(g, 1, 10, 38, 8, 0, '#c8f0a4', '#6cbd84'));
      const nearLeaf = api.layer(460, 330, g => { // 右上から垂れる手前の枝葉
        g.strokeStyle = '#8a5a2c'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(470, 20); g.bezierCurveTo(340, 40, 220, 80, 90, 210); g.stroke(); g.strokeStyle = 'rgba(240,196,126,.6)'; g.lineWidth = 3; g.beginPath(); g.moveTo(470, 17); g.bezierCurveTo(340, 37, 220, 77, 90, 207); g.stroke();
        for (let k = 0; k < 17; k++) { const u = k / 16, x = lerp(455, 92, u), y = 20 + 190 * u ** 1.55 + 6; for (const d of [-1, 1]) leafShape(g, x, y, R(66, 96) * (1 - u * 0.25), R(17, 23), PI * 0.78 + d * R(0.7, 1.1), d < 0 ? '#c5f0ad' : '#93d79c', d < 0 ? '#5fb586' : '#3f9674'); }
      });
      const fore = api.layer(BLEED.w, 130, g => { // いちばん手前の草
        g.translate(-BLEED.x, 0);
        for (let L = 0; L < 2; L++) for (let x = BLEED.x; x < BLEED.x + BLEED.w; x += L ? 15 : 11) { const mid = x > 230 && x < 1150, h = R(26, 58) * (mid ? 0.5 : 1.25) * (L ? 0.8 : 1), b = R(-14, 14); g.fillStyle = L ? ['#4ea37c', '#5cb287', '#459671'][Math.floor(R(0, 3))] : ['#3a8a6a', '#348163'][Math.floor(R(0, 2))]; g.beginPath(); g.moveTo(x - 9, 132); g.quadraticCurveTo(x - 4 + b * 0.3, 100 - h * 0.5, x + b, 78 - h + (L ? 10 : 0)); g.quadraticCurveTo(x + 7 + b * 0.3, 100 - h * 0.4, x + 10, 132); g.fill(); }
        g.fillStyle = lin(g, 0, 60, 0, 130, 'rgba(38,120,90,0)', 'rgba(38,110,86,.9)'); g.fillRect(BLEED.x, 60, BLEED.w, 70);
      });

      /* ---------- 動物たち（糸と同じ色、低い音ほど大きい） ---------- */
      const cream = '#fff3dc';
      const mk = (w, h, ox, oy, paint) => ({ c: api.layer(w, h, g => { g.translate(ox, oy); paint(g); }), w, h, ox, oy });
      const put = (g, s) => g.drawImage(s.c, -s.ox, -s.oy, s.w, s.h);
      const ANI = COL.map((c0, i) => {
        const c = [mix(c0, '#c98a5a', 0.3), mix(c0, '#d08a4a', 0.12), mix(c0, '#f0b450', 0.3), mix(c0, '#58b070', 0.2), c0, mix(c0, '#ffffff', 0.12), mix(c0, '#ffffff', 0.12)][i];
        const li = mix(c, '#ffffff', 0.5), dk = mix(c, '#6b3440', 0.32), ball = (g, x, y, rx, ry, rot) => { g.fillStyle = rad(g, x - rx * 0.4, y - ry * 0.5, rx * 0.08, x, y, Math.max(rx, ry) * 1.12, li, c, c, dk); ell(g, x, y, rx, ry, rot || 0); };
        const body = mk(130, 110, 65, 92, g => {
          if (i === 4) { ball(g, 0, -38, 42, 42); g.fillStyle = cream; ell(g, 0, -26, 27, 26); g.fillStyle = '#f2a24a'; ell(g, -13, 3, 11, 5); ell(g, 13, 3, 11, 5); return; }
          ball(g, -21, 0, 17, 10); ball(g, 21, 0, 17, 10); ball(g, 0, -36, 39, 40); g.fillStyle = i === 3 ? '#f1fbd2' : cream; ell(g, 0, -28, 25, 26); g.fillStyle = 'rgba(255,255,255,.35)'; ell(g, -8, -40, 9, 7);
          g.fillStyle = rgba(mix(c, '#ffffff', 0.6), 0.9); if (i !== 3) { ell(g, -23, 1, 8, 5); ell(g, 23, 1, 8, 5); }
        });
        const back = i === 1 ? mk(130, 200, 30, 180, g => { // りすのしっぽ（背中からくるんと立つ）
          const tail = () => { g.beginPath(); g.moveTo(-6, -2); g.bezierCurveTo(52, 14, 92, -30, 74, -84); g.bezierCurveTo(98, -124, 74, -172, 34, -168); g.bezierCurveTo(4, -164, -2, -132, 20, -122); g.bezierCurveTo(44, -112, 34, -84, 30, -62); g.bezierCurveTo(24, -40, 6, -36, -6, -34); g.closePath(); };
          tail(); g.fillStyle = rad(g, 30, -140, 6, 44, -84, 104, mix(c, '#ffffff', 0.4), mix(c, '#ffffff', 0.15), c, dk); g.fill(); g.save(); tail(); g.clip();
          g.lineCap = 'round'; for (let k = 0; k < 16; k++) { const u = k / 15, x = lerp(20, 78, Math.sin(u * PI)) - u * 8, y = -10 - u * 150; g.strokeStyle = k % 2 ? 'rgba(255,240,214,.5)' : rgba(dk, 0.25); g.lineWidth = 5; g.beginPath(); g.moveTo(x - 26, y + 12); g.quadraticCurveTo(x, y + 4, x + 24, y - 16); g.stroke(); }
          g.restore();
        }) : null;
        const ear = i === 5 ? mk(44, 96, 22, 90, g => { ball(g, 0, -42, 14, 44); g.fillStyle = '#ffd3e2'; ell(g, 0, -42, 7, 32); }) : null;
        const head = mk(150, 152, 75, 90, g => {
          if (i === 0) for (const d of [-1, 1]) { ball(g, d * 33, -31, 16, 16); g.fillStyle = mix(c, '#ffe2c4', 0.62); ell(g, d * 33, -29, 9, 9); }
          if (i === 1) for (const d of [-1, 1]) { g.fillStyle = dk; for (const q of [-0.3, 0, 0.3]) { g.save(); g.translate(d * 28, -44); g.rotate(d * 0.25 + q); ell(g, 0, -12, 3.2, 11); g.restore(); } ball(g, d * 27, -33, 13, 16, d * 0.3); g.fillStyle = '#ffdcc0'; ell(g, d * 27, -31, 7, 10, d * 0.3); }
          if (i === 2) { for (let k = 0; k < 14; k++) { const a = k / 14 * TAU; g.fillStyle = rad(g, Math.cos(a) * 42 - 6, Math.sin(a) * 38 - 8, 2, Math.cos(a) * 42, Math.sin(a) * 38, 18, '#ffc27a', '#ee9440', '#cc702c'); ell(g, Math.cos(a) * 42, Math.sin(a) * 38, 16, 16); } for (const d of [-1, 1]) ball(g, d * 29, -31, 11, 11); }
          if (i === 6) for (const d of [-1, 1]) { g.fillStyle = lin(g, d * 30, -46, d * 26, -10, li, c, dk); g.beginPath(); g.moveTo(d * 10, -34); g.quadraticCurveTo(d * 26, -56, d * 46, -44); g.quadraticCurveTo(d * 48, -22, d * 36, -10); g.fill(); g.fillStyle = '#ffd6e4'; g.beginPath(); g.moveTo(d * 21, -34); g.quadraticCurveTo(d * 30, -46, d * 41, -39); g.quadraticCurveTo(d * 41, -26, d * 34, -18); g.fill(); }
          if (i === 4) { for (const d of [-1, 0, 1]) { g.fillStyle = lin(g, 0, -66, 0, -30, li, c); g.save(); g.translate(0, -34); g.rotate(d * 0.5 - 0.1); ell(g, 0, -13, 6.5, 17); g.restore(); } ball(g, 0, 0, 43, 40); g.fillStyle = 'rgba(255,248,232,.92)'; ell(g, -16, 6, 20, 20); ell(g, 16, 6, 20, 20); }
          else if (i === 3) { for (const d of [-1, 1]) ball(g, d * 25, -30, 17, 17); ball(g, 0, 2, 51, 36); g.fillStyle = 'rgba(244,253,214,.75)'; ell(g, 0, 20, 36, 15); g.fillStyle = '#fffef4'; for (const d of [-1, 1]) ell(g, d * 25, -31, 12.5, 12.5); }
          else {
            ball(g, 0, 0, [46, 45, 38, 0, 0, 41, 42][i], [39, 37, 35, 0, 0, 38, 37][i]);
            g.fillStyle = cream; if (i === 0) ell(g, 0, 14, 19, 15); if (i === 1) { ell(g, -13, 13, 19, 16); ell(g, 13, 13, 19, 16); } if (i === 2) { ell(g, -9, 12, 12, 10); ell(g, 9, 12, 12, 10); } if (i === 5) { ell(g, -8, 13, 11, 9); ell(g, 8, 13, 11, 9); }
            if (i === 0) { g.fillStyle = 'rgba(255,240,216,.4)'; ell(g, 0, -20, 10, 7); }
            if (i === 1) { g.fillStyle = rgba(mix(c, '#7a3f1c', 0.62), 0.75); g.beginPath(); g.moveTo(-5, -37); g.quadraticCurveTo(0, -4, 5, -37); g.fill(); for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * 11, -36); g.quadraticCurveTo(d * 10, -14, d * 19, -33); g.fill(); } }
          }
          g.fillStyle = 'rgba(255,120,120,.36)'; for (const d of [-1, 1]) ell(g, d * (i === 3 ? 37 : 29), i === 3 ? 6 : 10, 8.5, 6);
          g.fillStyle = '#5a3230';
          if (i === 0) ell(g, 0, 6, 7, 5); if (i === 1) ell(g, 0, 4, 4.6, 3.4); if (i === 2) ell(g, 0, 4, 6, 4.2); if (i === 5) { g.fillStyle = '#e8799e'; ell(g, 0, 5, 5, 3.6); }
          if (i === 6) { g.fillStyle = rad(g, -4, 4, 1, 0, 9, 17, '#ffd9e6', '#ff9fc0', '#ec7ba4'); ell(g, 0, 9, 15, 11); g.fillStyle = '#b8486f'; ell(g, -5, 9, 2.4, 3.6); ell(g, 5, 9, 2.4, 3.6); }
        });
        return { body, back, ear, head, c, li, dk };
      });
      const EYE = [[16, -8], [16, -6], [14, -5], [25, -31], [16, -3], [16, -6], [17, -6]], MOUTH = [18, 14, 15, 12, 10, 16, 25];

      /* ---------- 状態 ---------- */
      const F = [2.5, 3.0, 3.6, 4.3, 5.1, 6.0, 7.0];     // 目に見えるふるえの速さ
      const LIFE = [1.8, 1.68, 1.56, 1.44, 1.32, 1.2, 1.08];
      const strs = [], SIN = [], GH = 4;
      for (let n = 1; n <= M; n++) { const a = new Float64Array(K + 1); for (let k = 0; k <= K; k++) a[k] = Math.sin(n * PI * k / K); SIN.push(a); }
      for (let i = 0; i < N; i++) {
        const o = { q: new Float64Array(M), v: new Float64Array(M), C: [], S: [], D: [], gc: [], gs: [], m: 0, E: 0, last: -9, glint: 2, bu: 0.93, bv: 0, dew: [] };
        for (let n = 1; n <= M; n++) { const w = TAU * F[i] * n; if (F[i] * n < 27) o.m = n; o.C.push(Math.cos(w / 60)); o.S.push(Math.sin(w / 60)); o.D.push(Math.exp(-(1 / LIFE[i]) * (1 + 0.32 * (n * n - 1) * 0.6) / 60)); }
        for (let j = 1; j <= GH; j++) { const c = [], s = []; for (let n = 1; n <= M; n++) { const a = TAU * F[i] * n * j / 100; c.push(Math.cos(a)); s.push(Math.sin(a)); } o.gc.push(c); o.gs.push(s); }
        const nd = i < 3 ? 3 : 2; for (let k = 0; k < nd; k++) o.dew.push({ u: 0.2 + (k + R(0.1, 0.8)) * 0.6 / nd, g: R(0.6, 1), r: R(5.5, 8.5) });
        strs.push(o);
      }
      const an = COL.map((c, i) => ({ y: 0, v: 0, sq: 0, sv: 0, sing: 0, ph: i * 1.3, bl: 1 + R(0, 3), lx: 0, ly: -0.6, joy: 0, look: 0 }));
      const bud = []; for (let k = 0; k < BUDS; k++) bud.push({ c: -1, fill: 0, fv: 0, open: 0, ov: 0, tgt: 0, leaf: 1 });
      const MEADOW = [[44, 958, 26, 4], [104, 934, 21, 2], [150, 984, 25, 6], [226, 996, 19, 0], [1152, 992, 22, 5], [1196, 978, 18, 2], [1344, 984, 27, 0], [20, 1008, 20, 5], [-70, 962, 30, 1], [-150, 985, 26, 6], [1420, 1002, 27, 4], [1500, 978, 30, 3], [1100, 1006, 16, 1], [264, 1010, 15, 4]].map(p => ({ x: p[0], y: p[1], r: p[2], c: p[3], open: 0, ov: 0, base: 0 }));
      const flies = [], drops = [], petals = [], rings = [], orbs = [], leaves = [], evs = [], motes = [];
      for (let k = 0; k < 22; k++) motes.push({ x: R(0, W), y: R(80, 880), s: R(3, 8), p: R(0, 6), v: R(6, 18) });
      let t = 0, mode = 'play', mt = 0, plucks = 0, sung = 0, songs = 0, tune = [], songK = 0, next = 0, sinceP = 9;
      let held = -1, hx = 0, hd = 0, hu = 0.5, hy = 0, creak = null, tense = 0, strum = false, sched = 0, ptr = null;
      let bend = 0, bendV = 0, wave = 0, waveT = 0, lightF = 0, bj = 0, btilt = 0, focus = { x: 690, y: 480 }, invite = 3.2, missT = 0, holeG = new Float64Array(N);
      const addFly = c => { if (flies.length < 5) flies.push({ x: 690 + api.range(-200, 200), y: 330, vx: 0, vy: -60, c, w: api.range(3, 5), p: api.range(0, 6), at: null, sit: 0, flap: 0 }); };
      flies.push({ x: 1020, y: 250, vx: 0, vy: 0, c: 2, w: 3, p: 1, at: null, sit: 0, flap: 0 });

      const bx = (x, y) => x - (y - PIV.y) * bend, by = (x, y) => y + (x - PIV.x) * bend;
      const topY = i => by(SX(i), TOP[i]), topX = i => bx(SX(i), TOP[i]);
      const disp = (i, u) => { const s = strs[i]; if (i === held) return hd * (u < hu ? u / hu : (1 - u) / (1 - hu)); let d = 0; for (let n = 0; n < s.m; n++) d += s.q[n] * Math.sin((n + 1) * PI * u); return d + soft(i, u, 0); };
      const soft = (i, u, back) => Math.sin(PI * u) * (1.3 * Math.sin(t * 1.1 + i * 0.9) + wave * 46 * Math.sin((waveT - back) * 7.4 - i * 0.62)) + wave * 13 * Math.sin(2 * PI * u) * Math.sin((waveT - back) * 11 - i * 0.4);
      const at = (i, u) => { const y0 = topY(i); return [lerp(topX(i), SX(i), u) + disp(i, u), lerp(y0, BOT[i], u)]; };

      /* ---------- 音 ---------- */
      const voiceStr = (i, s, u, delay, thin) => {
        const f = NOTE[i], v = 0.05 + 0.19 * s, len = (2.3 - i * 0.16) * (0.65 + 0.35 * s);
        sfx.tone({ f: f * (1 + 0.012 * s), to: f, dur: len, type: 'triangle', vol: v, delay, attack: 0.004 });
        sfx.tone({ f: f * 2, dur: len * 0.45, type: 'sine', vol: v * (0.12 + 0.4 * Math.abs(Math.sin(2 * PI * u))), delay, attack: 0.003 });
        if (!thin) { sfx.tone({ f: f * 3, dur: 0.28, type: 'sine', vol: v * 0.34 * Math.abs(Math.sin(3 * PI * u)), delay }); sfx.noise({ f: f * 3.2, dur: 0.035, kind: 'bandpass', q: 1.4, vol: 0.05 + 0.05 * s, delay }); }
      };
      const voiceAni = (i, vol) => { const f = NOTE[i] * (i < 2 ? 2 : 1); sfx.tone({ f: f * 0.93, to: f, dur: 0.1, type: 'sine', vol: vol * 0.5, attack: 0.02 }); sfx.tone({ f, to: f * 1.004, dur: 0.42, type: 'triangle', vol, attack: 0.05, delay: 0.04 }); };

      /* ---------- できごと ---------- */
      const ring = (x, y, c, r1, dur, a) => { if (rings.length < 28) rings.push({ x, y, c, r1, d: dur, t: 0, a }); };
      const cue = (i, s, sing) => { const a = an[i]; if (a.y < 14) a.v = Math.max(a.v, 150 + 230 * s); a.sv -= 2.2 * s; a.sing = Math.max(a.sing, sing ? 0.42 : 0.2 + 0.55 * s); a.joy = Math.max(a.joy, 0.4 + s); };
      const petalAt = (x, y, c, up, n) => { for (let k = 0; k < n && petals.length < 90; k++) petals.push({ x: x + api.range(-16, 16), y: y + api.range(-12, 12), vx: api.range(-90, 110), vy: -api.range(0.2, 1) * up, c, a: api.range(0, 6), w: api.range(-2.6, 2.6), s: api.range(0.32, 0.55), t: 0 }); };
      const shed = () => { bud.forEach((b, k) => { if (b.c >= 0 && b.tgt > 0) { petalAt(bx(BUDP[k].x, BUDP[k].y), by(BUDP[k].x, BUDP[k].y), b.c, 120, 5); } b.c = -1; b.tgt = 0; b.open = 0; b.ov = 0; b.fill = 0; b.fv = 0; b.leaf = 0; }); tune = []; };

      // 糸をはじく: 三角に引いた形を、ふるえ方ごとに分けて重ねる
      const pluck = (i, u, h, opt = {}) => {
        const s = strs[i], S = clamp(Math.abs(h) / 135, 0.1, 1); u = clamp(u, 0.1, 0.9);
        for (let n = 1; n <= s.m; n++) s.q[n - 1] = clamp(s.q[n - 1] * 0.5 + 2 * h / (n * n * PI * PI * u * (1 - u)) * Math.sin(n * PI * u), -170, 170);
        s.last = t; s.glint = 0; const p = at(i, u), x = SX(i), k = S ** 0.8;
        // 玉がすべり上がる。強いほど高く
        s.bv = Math.min(s.bv, 0) - Math.sqrt(2 * 900 / (BOT[i] - TOP[i])) * 1.02 * S; if (s.bu > 0.9) s.bu = 0.9;
        for (const d of s.dew) if (d.g > 0.35 && S > 0.2) { const q = at(i, d.u); if (drops.length < 70) { drops.push({ x: q[0], y: q[1], vx: Math.sign(h) * -api.range(40, 260) * S + api.range(-60, 60), vy: -api.range(80, 330) * S, r: d.r * d.g, t: 0 }); if (S > 0.6) drops.push({ x: q[0], y: q[1], vx: api.range(-170, 170), vy: -api.range(120, 360) * S, r: d.r * 0.55, t: 0 }); } d.g = 0; }
        ring(p[0], p[1], i, 60 + 130 * S, 0.75, 0.75); if (S > 0.35) evs.push({ t: 0.13, k: 'ring', i, x: p[0], y: p[1], r: 90 + 150 * S });
        holeG[i] = Math.max(holeG[i], 0.4 + 0.6 * S); bendV += 0.05 * S; focus.x = x; focus.y = p[1];
        voiceStr(i, k, u, 0, opt.thin); evs.push({ t: 0.12, k: 'cue', i, s: S, sing: opt.sing });
        for (const f of flies) if (f.at && f.at.s === i) { f.at = null; f.sit = 0; f.vy = -260; f.vx = Math.sign(h) * -160; }
        if (S > 0.75 && leaves.length < 14) for (let q = 0; q < 2; q++) leaves.push({ x: x + api.range(-60, 80), y: topY(i) - 30, vx: api.range(-30, 60), vy: -40, a: api.range(0, 6), t: 0 });
        if (opt.own) return;
        plucks++; sinceP = 0; bj = Math.max(bj, 0.35 + 0.65 * S);
        if (mode === 'rest') { shed(); mode = 'play'; }
        if (mode === 'play' && tune.length < BUDS) {
          const last = tune[tune.length - 1]; tune.push({ i, s: Math.max(0.35, S), u, at: t, gap: last ? t - last.at : 0.4 });
          orbs.push({ x0: p[0], y0: p[1], k: tune.length - 1, c: i, t: 0, d: 0.62 }); if (tune.length === BUDS) { mode = 'ready'; mt = 0; }
        }
      };
      const release = () => {
        if (held < 0) return; const i = held, h = Math.abs(hd) < 16 ? (hd < 0 ? -16 : 16) : hd, u = hu; held = -1; tense = 0;
        if (creak) { creak.stop(); creak = null; }
        pluck(i, u, h);
      };
      const inHarp = (x, y) => { let b = -1, bd = 74; for (let i = 0; i < N; i++) { const d = Math.abs(x - SX(i)); if (d < bd && y > TOP[i] - 34 && y < BOT[i] + 34) { bd = d; b = i; } } return b; };
      const crossing = p => { // 指が糸をまたいだら、またいだ順に鳴らす
        const dx = p.x - p.px; if (Math.abs(dx) < 0.01) return; const list = [];
        for (let i = 0; i < N; i++) { if (i === held) continue; const x = SX(i); if ((p.px < x) !== (p.x < x)) { const y = lerp(p.py, p.y, (x - p.px) / dx); if (y > TOP[i] - 24 && y < BOT[i] + 24) list.push([i, (y - TOP[i]) / (BOT[i] - TOP[i])]); } }
        if (dx < 0) list.reverse();
        for (const [i, u] of list) {
          if (evs.some(e => e.k === 'strum' && e.i === i)) continue;
          sched = Math.max(sched, t) + (sched > t - 0.02 ? 0.05 : 0);
          evs.push({ t: Math.max(0, sched - t), k: 'strum', i, u, h: Math.sign(dx) * clamp(26 + Math.abs(p.vx) * 0.045, 30, 105) });
        }
      };
      const miss = (x, y) => {
        missT = 1; focus.x = x; focus.y = y; let hit = -1;
        for (let i = 0; i < N; i++) if (Math.abs(x - SX(i)) < 62 && y > ANI_Y(i) - 160 && y < 1060) hit = i;
        if (hit >= 0) { cue(hit, 0.35, true); voiceAni(hit, 0.08); const s = strs[hit]; if (hit !== held) s.q[0] += 9; s.glint = 0; ring(SX(hit), ANI_Y(hit) - 84, hit, 90, 0.6, 0.6); return; }
        for (let k = 0; k < BUDS; k++) { const p = BUDP[k]; if (Math.hypot(x - p.x, y - p.y) < 62) { bud[k].ov += 2.5; bud[k].fv += 5; } }
        for (const m of MEADOW) if (Math.hypot(x - m.x, y - m.y) < 70) { m.ov += 6; m.base = Math.max(m.base, 0.5); }
        const c = Math.floor(clamp((x - 256) / 124, 0, 6)); ring(x, y, c, 70, 0.6, 0.5);
        for (let k = 0; k < 3 && leaves.length < 14; k++) leaves.push({ x: x + api.range(-14, 14), y: y + api.range(-10, 10), vx: api.range(-70, 70), vy: -api.range(40, 130), a: api.range(0, 6), t: 0 });
        for (const s of strs) if (s !== strs[held]) s.q[0] += api.range(2, 5) * Math.exp(-Math.abs(x - SX(strs.indexOf(s))) / 300);
        sfx.tone({ f: NOTE[c] * 2, dur: 0.16, vol: 0.05 }); sfx.noise({ f: 2400, to: 1200, dur: 0.12, vol: 0.03 });
      };

      const spring = (o, p, v, tgt, k, d, dt) => { o[v] += ((tgt - o[p]) * k - o[v] * d) * dt; o[p] += o[v] * dt; };

      const update = dt => {
        t += dt; mt += dt; sinceP += dt; missT = Math.max(0, missT - dt * 2);
        for (let k = evs.length - 1; k >= 0; k--) evs[k].t -= dt;
        const due = evs.filter(e => e.t <= 0); if (due.length) { for (const e of due) evs.splice(evs.indexOf(e), 1); due.sort((a, b) => a.t - b.t); }
        for (const e of due) {
          if (e.k === 'cue') cue(e.i, e.s, e.sing);
          else if (e.k === 'ring') ring(e.x, e.y, e.i, e.r, 0.9, 0.5);
          else if (e.k === 'strum' && e.i !== held) pluck(e.i, e.u, e.h, { thin: true });
          else if (e.k === 'all') { pluck(e.i, 0.38, 62 * (e.i % 2 ? 1 : 1), { own: true, thin: true, sing: true }); ring(SX(e.i), 470, e.i, 260, 1.2, 0.6); }
        }
        // つまんでいる糸
        if (held >= 0) {
          const L = BOT[held] - TOP[held], dx = hx - SX(held), a = Math.abs(dx), g = a <= 110 ? a : 110 + 80 * (1 - Math.exp(-(a - 110) / 80));
          const want = Math.sign(dx || 1) * Math.max(9, g), was = hd; hd = lerp(hd, want, 0.5); hu = lerp(hu, clamp((hy - TOP[held]) / L, 0.12, 0.88), 0.5);
          tense = clamp(Math.abs(hd) / 150, 0, 1); if (creak) creak.set({ f: 260 + 620 * tense, vol: clamp(Math.abs(hd - was) * 0.006, 0, 0.035) + tense * 0.004 });
          const s = strs[held]; for (let n = 0; n < M; n++) { s.q[n] *= 0.7; s.v[n] *= 0.7; }
          an[held].joy = Math.max(an[held].joy, 0.2);
        }
        const btg = held >= 0 ? tense * 0.009 : 0; bendV += ((btg - bend) * 170 - bendV * 7) * dt; bend = clamp(bend + bendV * dt, -0.02, 0.02);
        // 糸のふるえ
        for (let i = 0; i < N; i++) {
          const s = strs[i]; let e = 0;
          for (let n = 0; n < s.m; n++) { const q = s.q[n], v = s.v[n], d = s.D[n] * (1 - 0.018 * s.E); s.q[n] = (q * s.C[n] + v * s.S[n]) * d; s.v[n] = (v * s.C[n] - q * s.S[n]) * d; e += q * q + v * v; }
          s.E = clamp(Math.sqrt(e) / 95, 0, 1); s.glint += dt; holeG[i] = Math.max(s.E * 0.8, holeG[i] - dt * 1.6);
          const L = BOT[i] - TOP[i]; s.bv += 900 / L * dt; s.bu += s.bv * dt;
          if (s.bu > 0.93) { s.bu = 0.93; if (s.bv > 0.5) sfx.tone({ f: NOTE[i] * 4, dur: 0.06, vol: 0.025 }); s.bv = s.bv > 0.25 ? -s.bv * 0.36 : 0; }
          if (s.bu < 0.075) { s.bu = 0.075; if (s.bv < -0.35) { sfx.tone({ f: NOTE[i] * 4, dur: 0.22, vol: 0.06 }); ring(topX(i), topY(i) + 20, i, 46, 0.4, 0.7); bendV -= 0.02; if (leaves.length < 14) leaves.push({ x: SX(i) + 14, y: topY(i) - 40, vx: api.range(-20, 50), vy: -60, a: api.range(0, 6), t: 0 }); } s.bv = Math.abs(s.bv) * 0.3; }
          for (const d of s.dew) if (s.E < 0.05) d.g = Math.min(1, d.g + dt * 0.16);
        }
        // 放っておくと、糸がきらりと光り、同じ色の動物が見上げてぴょこんとする
        if (sinceP > 4 && held < 0 && (invite -= dt) < 0) { invite = api.range(2.6, 4.2); const i = Math.floor(api.rand() * N); strs[i].glint = 0; strs[i].q[0] += 5; an[i].v = 150; an[i].look = 1.6; }

        // 歌の進行
        if (mode === 'ready' && (sinceP > 0.6 || mt > 2.2) && !orbs.length && (held < 0 || mt > 1.8)) { mode = 'sing'; mt = 0; songK = 0; next = 0.35; for (const a of an) a.look = 0; }
        if (mode === 'sing') {
          if (mt >= next && songK < BUDS) {
            const n = tune[songK]; bud[songK].tgt = 1; bud[songK].ov += 5; if (n.i !== held) pluck(n.i, n.u, 40 + 45 * n.s, { own: true, thin: true, sing: true }); else cue(n.i, 0.6, true);
            voiceAni(n.i, 0.16); cue(n.i, 0.75, true); btilt = songK % 2 ? 0.16 : -0.16; bj = Math.max(bj, 0.5);
            const q = BUDP[songK]; ring(q.x, q.y, n.i, 80, 0.6, 0.8); petalAt(q.x, q.y, n.i, 60, 1);
            songK++; const g = tune[songK]; next = mt + (g ? clamp(g.gap * 0.62, 0.17, 0.4) : 0.55);
          }
          if (songK >= BUDS && mt >= next) {
            mode = 'bloom'; mt = 0; songs++; sung += BUDS; waveT = 0;
            for (let i = 0; i < N; i++) evs.push({ t: i * 0.055, k: 'all', i });
            [0, 2, 4, 6].forEach((i, k) => sfx.tone({ f: NOTE[i] * (i ? 2 : 1), dur: 2.6, type: 'sine', vol: 0.07, attack: 0.25, delay: 0.4 + k * 0.05 }));
            bud.forEach((b, k) => petalAt(BUDP[k].x, BUDP[k].y, b.c, 330, 6)); addFly(tune[0].i); for (const a of an) a.joy = 3; bj = 3.6;
            MEADOW.forEach((m, k) => { if (k < songs * 3) m.base = 0.8; });
            api.spark(690, 330);
          }
        }
        if (mode === 'bloom') { if (mt > 0.9 && mt < 2.6 && Math.floor(mt * 5) !== Math.floor((mt - dt) * 5)) { const k = Math.floor(mt * 5) % N; cue(k, 0.6, true); cue((k + 3) % N, 0.5, true); ring(SX(k), 450, k, 230, 1, 0.45); } if (mt > 3.4) { mode = 'rest'; mt = 0; } }
        if (mode === 'rest' && mt > 6) { shed(); mode = 'play'; sfx.noise({ f: 1500, to: 700, dur: 0.5, vol: 0.025, attack: 0.15 }); }
        const inB = mode === 'bloom'; waveT += dt; wave += ((inB && mt < 2.7 ? 1 : 0) - wave) * dt * (inB ? 5 : 1.6); if (wave < 0.002) wave = 0;
        lightF += ((inB ? 1 : mode === 'sing' ? 0.35 : 0) - lightF) * dt * 3;

        // 花・動物
        bud.forEach((b, k) => { spring(b, 'open', 'ov', b.tgt * (inB ? 1.12 + 0.07 * Math.sin(t * 9 - k * 0.7) : 1), 130, 11, dt); spring(b, 'fill', 'fv', b.c >= 0 ? 1 : 0, 180, 11, dt); b.leaf = Math.min(1, b.leaf + dt * 0.8); });
        MEADOW.forEach((m, k) => spring(m, 'open', 'ov', inB && mt > k * 0.06 ? 1.1 : Math.max(m.base, mode === 'rest' ? 0.85 : 0), 60, 9, dt));
        const F2 = ptr || focus, singer = mode === 'sing' && songK > 0 ? SX(tune[songK - 1].i) : null;
        an.forEach((a, i) => {
          if (a.v !== 0 || a.y > 0) { a.y += a.v * dt; a.v -= 1500 * dt; if (a.y <= 0) { a.sv += clamp(-a.v * 0.012, 0, 4); a.y = 0; a.v = 0; } }
          spring(a, 'sq', 'sv', i === held ? 0.03 + tense * 0.15 : 0, 260, 12, dt); a.sing = Math.max(0, a.sing - dt); a.joy = Math.max(0, a.joy - dt); a.look = Math.max(0, a.look - dt);
          a.ph += dt * TAU * (0.75 + i * 0.13); a.bl -= dt; if (a.bl < -0.13) a.bl = api.range(1.8, 4.6);
          let lx = Math.sin(t * 0.43 + i * 1.9) * 0.4, ly = -0.5;
          if (ptr || sinceP < 3 || missT > 0) { lx = (F2.x - SX(i)) / 260; ly = (F2.y - 880) / 260; } if (singer !== null && singer !== SX(i)) { lx = (singer - SX(i)) / 160; ly = -0.1; } if (a.look > 0) { lx = 0; ly = -1; } if (inB) { lx = 0; ly = -0.8; }
          a.lx = lerp(a.lx, clamp(lx, -1, 1), 0.12); a.ly = lerp(a.ly, clamp(ly, -1, 1), 0.12);
        });
        bj = Math.max(0, bj - dt); btilt *= 0.94;

        // 小さな粒たち
        for (let k = orbs.length - 1; k >= 0; k--) { const o = orbs[k]; o.t += dt; if (o.t >= o.d) { const b = bud[o.k]; if (mode !== 'rest') { b.c = o.c; b.fv += 9; ring(BUDP[o.k].x, BUDP[o.k].y, o.c, 54, 0.45, 0.9); sfx.tone({ f: NOTE[o.c] * 2, dur: 0.18, vol: 0.05 }); } orbs.splice(k, 1); } }
        for (let k = rings.length - 1; k >= 0; k--) { rings[k].t += dt; if (rings[k].t > rings[k].d) rings.splice(k, 1); }
        for (let k = drops.length - 1; k >= 0; k--) { const d = drops[k]; d.t += dt; d.vy += 900 * dt; d.x += d.vx * dt; d.y += d.vy * dt; const fl = d.x > 228 && d.x < 1154 && d.y < 735 ? boxY(d.x) - 4 : 930; if (d.vy > 0 && d.y > fl) { if (d.r > 3.6 && drops.length < 80) for (const q of [-1, 1]) drops.push({ x: d.x, y: fl - 1, vx: q * api.range(30, 90), vy: -api.range(90, 170), r: d.r * 0.38, t: 0 }); drops.splice(k, 1); } else if (d.t > 3) drops.splice(k, 1); }
        for (let k = petals.length - 1; k >= 0; k--) { const p = petals[k]; p.t += dt; p.vx += (34 + Math.sin(t * 1.3 + p.a) * 60 - p.vx) * dt * 1.6; p.vy += ((inB ? 34 : 78) - p.vy) * dt * 1.8; p.x += p.vx * dt; p.y += p.vy * dt; p.a += p.w * dt; if (p.y > 1050 || p.t > 9) petals.splice(k, 1); }
        for (let k = leaves.length - 1; k >= 0; k--) { const p = leaves[k]; p.t += dt; p.vx += (24 * Math.sin(p.t * 3.2 + p.a) * 2 - p.vx) * dt * 2; p.vy += (92 - p.vy) * dt * 2; p.x += p.vx * dt; p.y += p.vy * dt; if (p.y > 1000 || p.t > 7) leaves.splice(k, 1); }
        for (const m of motes) { m.x += (m.v + 10 * Math.sin(t * 0.5 + m.p)) * dt; m.y += Math.sin(t * 0.7 + m.p * 2) * 9 * dt - 4 * dt; if (m.x > W + 60) m.x = -60; if (m.y < 40) m.y = 860; }
        for (const f of flies) {
          if (f.at) { // 花や糸にとまる
            const q = f.at.f !== undefined ? BUDP[f.at.f] : f.at.s !== undefined ? { x: at(f.at.s, 0.3)[0], y: at(f.at.s, 0.3)[1] } : { x: SX(f.at.a), y: ANI_Y(f.at.a) - 128 * ANI_S[f.at.a] - an[f.at.a].y };
            const dx = q.x - f.x, dy = q.y - 10 - f.y, d = Math.hypot(dx, dy);
            if (d < 9) { f.x += dx * 0.4; f.y += dy * 0.4; f.vx = f.vy = 0; f.sit += dt; f.flap = 2.4; if (f.sit > f.w) { f.at = null; f.w = api.range(2.5, 5); f.sit = 0; f.vy = -120; f.vx = api.range(-90, 90); } }
            else { const sp = Math.min(150, 40 + d); f.vx = lerp(f.vx, dx / d * sp + Math.sin(t * 5 + f.p) * 50, 0.08); f.vy = lerp(f.vy, dy / d * sp + Math.cos(t * 6.3 + f.p) * 60, 0.08); f.flap = 15; f.x += f.vx * dt; f.y += f.vy * dt; }
          } else {
            f.sit += dt; f.flap = 16; f.vx = lerp(f.vx, Math.cos(t * 0.8 + f.p) * 110 + (760 - f.x) * 0.12, 0.05); f.vy = lerp(f.vy, Math.sin(t * 1.3 + f.p * 2) * 70 + Math.sin(t * 7 + f.p) * 60 + (330 - f.y) * 0.3, 0.05); f.x += f.vx * dt; f.y += f.vy * dt;
            if (f.sit > f.w) { f.sit = 0; const r = api.rand(); let i = Math.floor(api.rand() * N); f.at = r < 0.4 ? { f: Math.floor(api.rand() * BUDS) } : r < 0.75 && strs[i].E < 0.03 && i !== held ? { s: i } : { a: i }; f.w = api.range(2.5, 5); }
          }
        }
      };

      /* ---------- 絵 ---------- */
      const PX = new Float64Array(K + 1), PY = new Float64Array(K + 1);
      const shape = (i, gh) => {
        const s = strs[i], x0 = topX(i), y0 = topY(i), x1 = SX(i), y1 = BOT[i], back = gh / 100;
        for (let k = 0; k <= K; k++) { const u = k / K; PX[k] = lerp(x0, x1, u) + soft(i, u, back); PY[k] = lerp(y0, y1, u); }
        for (let n = 0; n < s.m; n++) { const q = gh ? s.q[n] * s.gc[gh - 1][n] - s.v[n] * s.gs[gh - 1][n] : s.q[n]; if (Math.abs(q) > 0.05) { const T = SIN[n]; for (let k = 1; k < K; k++) PX[k] += q * T[k]; } }
      };
      let stp = 1;
      const trace = (g, ox, oy) => { g.beginPath(); g.moveTo(PX[0] + ox, PY[0] + oy); for (let k = stp; k <= K; k += stp) g.lineTo(PX[k] + ox, PY[k] + oy); };
      const traceHeld = (g, ox, oy) => {
        const i = held, x0 = topX(i) + ox, y0 = topY(i) + oy, x1 = SX(i) + ox, y1 = BOT[i] + oy, j = tense > 0.6 ? Math.sin(t * 95) * (tense - 0.6) * 4 : 0, cx = lerp(x0, x1, hu) + hd + j, cy = lerp(y0, y1, hu);
        const a = 24 / Math.max(60, Math.hypot(cx - x0, cy - y0)), b = 24 / Math.max(60, Math.hypot(cx - x1, cy - y1));
        g.beginPath(); g.moveTo(x0, y0); g.lineTo(lerp(cx, x0, a), lerp(cy, y0, a)); g.quadraticCurveTo(cx + Math.sign(hd) * 5, cy, lerp(cx, x1, b), lerp(cy, y1, b)); g.lineTo(x1, y1); return [cx, cy];
      };
      const cRing = COL.map(c => mix(c, '#ffffff', 0.4)); const cDark = COL.map(c => mix(c, '#5a2438', 0.42)), cLight = COL.map(c => mix(c, '#ffffff', 0.72));
      const drawString = (g, i) => {
        const s = strs[i], w = THICK[i], H0 = i === held, tr = H0 ? traceHeld : trace;
        if (!H0) { shape(i, 0); stp = s.E < 0.015 && wave < 0.03 ? 6 : s.E < 0.2 ? 2 : 1; }
        g.lineCap = g.lineJoin = 'round';
        g.globalAlpha = 0.2; g.strokeStyle = '#082c26'; g.lineWidth = w + 3; tr(g, 15, 9); g.stroke();
        if (!H0) { // ふるえの残像
          const amp = Math.max(s.E * 95, wave * 40);
          if (amp > 3) {
            g.strokeStyle = COL[i]; g.lineWidth = w;
            const s0 = stp; stp = 2; for (let j = GH; j > 0; j--) { shape(i, j); g.globalAlpha = 0.46 - j * 0.085; trace(g, 0, 0); g.stroke(); }
            stp = s0; shape(i, 0);
          }
        }
        const hot = H0 ? 1 : clamp(1 - s.glint * 1.4, 0, 1);
        if (hot > 0) { g.globalAlpha = 0.2 * hot; g.strokeStyle = '#fffbe0'; g.lineWidth = w + 17; tr(g, 0, 0); g.stroke(); }
        g.globalAlpha = 1; g.strokeStyle = cDark[i]; g.lineWidth = w; tr(g, 0, 0); g.stroke();
        g.strokeStyle = COL[i]; g.lineWidth = w * 0.76; tr(g, -w * 0.1, 0); g.stroke();
        g.setLineDash([2.5, w * 0.62]); g.lineCap = 'butt'; g.globalAlpha = 0.3; g.strokeStyle = cDark[i]; g.lineWidth = w * 0.8; tr(g, 0, 0); g.stroke(); g.setLineDash([]); g.lineCap = 'round';
        g.globalAlpha = 0.9; g.strokeStyle = cLight[i]; g.lineWidth = Math.max(1.5, w * 0.22); const c = tr(g, -w * 0.24, 0); g.stroke(); g.globalAlpha = 1;
        // 放置のときの光の粒
        if (!H0 && s.glint < 1.1) { const p = at(i, s.glint / 1.1); g.globalAlpha = Math.sin(clamp(s.glint / 1.1, 0, 1) * PI); g.drawImage(glow, p[0] - 34, p[1] - 34, 68, 68); g.globalAlpha = 1; }
        for (const d of s.dew) if (d.g > 0.05) { const p = at(i, d.u), r = d.r * d.g * 1.25; g.drawImage(dropS, p[0] - r, p[1] - r * 0.7, r * 2, r * 2.2); }
        const b = at(i, s.bu), r = 14 + w * 0.42; g.drawImage(beadS[i], b[0] - r, b[1] - r, r * 2, r * 2);
        const q = 10 + w * 0.3; g.drawImage(beadS[i], SX(i) - q, BOT[i] - q * 0.8, q * 2, q * 1.7);
        if (H0 && c) { g.globalAlpha = 0.75; g.drawImage(glowC[i], c[0] - 62, c[1] - 62, 124, 124); g.globalAlpha = 0.9 - 0.3 * tense; g.strokeStyle = '#fffdf0'; g.lineWidth = 4; g.beginPath(); g.arc(c[0], c[1], 46 + 10 * tense, 0, TAU); g.stroke(); g.globalAlpha = 1; }
      };
      // 花: つぼみ(0) → 開く(1)。花びらが扇のように回りながら広がる
      const flower = (g, x, y, r, c, open, rot, fill) => {
        const n = PET[c][0], o = clamp(open, 0, 1.3), sp = clamp(o, 0, 1), len = r * (0.96 + 0.18 * o) * fill, wd = r * (0.5 + 0.2 * o) * fill, off = (1 - sp) * r * 0.14, st = lerp(0.12, 1, sp) * TAU / n;
        g.save(); g.translate(x, y); g.rotate(rot); let was = 0;
        for (let L = 0; L < (o > 0.3 ? 2 : 1); L++) {
          const k2 = L ? 0.66 : 1;
          for (let k = n - 1; k >= 0; k--) { const a = ((k % 2 ? (k + 1) / 2 : -k / 2) + L * 0.5) * st; g.rotate(a - was); was = a; g.drawImage(petal[c], -wd * k2 / 2, off - len * k2, wd * k2, len * k2); }
        }
        if (o > 0.35) { const h = r * 0.27 * smooth((o - 0.35) / 0.5); g.drawImage(heart, -h, -h, h * 2, h * 2); }
        g.restore();
      };
      const critter = (g, i) => {
        const a = an[i], A = ANI[i], s = ANI_S[i], x = SX(i), y = ANI_Y(i), E = strs[i].E, br = Math.sin(t * 2.1 + i * 1.1) * 0.012, up = clamp(a.joy * 1.4, 0, 1) * (a.sing > 0 || a.joy > 0.5 ? 1 : 0.3);
        const sw = Math.sin(a.ph) * (0.02 + 0.15 * Math.max(E, wave * 0.7)), sq = clamp(a.sq, -0.22, 0.22) + br, open = clamp(a.sing * 7, 0, 1) * (0.8 + 0.2 * Math.sin(t * 26));
        g.save(); g.translate(x, y); g.globalAlpha = 0.34 * (1 - a.y / 160); g.fillStyle = '#14513f'; ell(g, 6, 14, 64 * s, 13); g.globalAlpha = 1;
        g.save(); g.translate(0, 8); g.scale(1 + sq * 0.4, 1 + sq * 1.4 + a.y * 0.002); g.drawImage(seat[i], -84, -30, 168, 62); g.restore();
        g.translate(0, -a.y); g.scale(s * (1 + sq), s * (1 - sq)); g.rotate(sw * 0.5);
        if (A.back) { g.save(); g.translate(16, -2); g.rotate(-sw * 0.9 + Math.sin(t * 1.5) * 0.03); put(g, A.back); g.restore(); }
        put(g, A.body);
        const arm = lerp(0.5, -0.85, up) + Math.sin(t * 13 + i) * 0.2 * up, al = 1 + 0.35 * up; // 手・つばさ
        for (const d of [-1, 1]) { g.save(); g.translate(d * (i === 4 ? 37 : 31), -50); g.scale(d, 1); g.rotate(arm); g.scale(al, 1); g.fillStyle = i === 4 ? A.dk : A.c; if (i === 4) ell(g, 15, 6, 23, 12, 0.3); else ell(g, 13, 6, 17, 9.5, 0.25); g.fillStyle = A.li; g.globalAlpha = 0.5; if (i === 4) ell(g, 13, 2, 15, 5, 0.3); else ell(g, 12, 3, 11, 4, 0.25); g.globalAlpha = 1; g.restore(); }
        if (i === 3) { const p = 1 + open * 0.55; g.fillStyle = rad(g, -7, -62, 2, 0, -52, 30 * p, '#fdfff0', '#dff3a8', '#b4de84'); ell(g, 0, -52, 23 * p, 15 * p); }
        g.translate(0, -88); g.rotate(sw); g.translate(a.lx * 2, a.ly * 2);
        if (A.ear) for (const d of [-1, 1]) { g.save(); g.translate(d * 15, -30); g.rotate(d * (0.14 + 0.2 * Math.abs(sw) * 4) - sw * 1.6 + (d > 0 ? 0.1 * Math.sin(t * 0.9) : 0)); put(g, A.ear); g.restore(); }
        put(g, A.head);
        const ex = EYE[i][0], ey = EYE[i][1] + a.ly * 3.5, ox = a.lx * 4.5; g.fillStyle = g.strokeStyle = '#4a2c2a'; g.lineWidth = 3.4; g.lineCap = 'round';
        for (const d of [-1, 1]) {
          const px = d * ex + ox;
          if (a.bl < 0 && a.joy < 0.5) { g.beginPath(); g.moveTo(px - 5, ey); g.quadraticCurveTo(px, ey + 3, px + 5, ey); g.stroke(); }
          else if (a.joy > 0.55) { g.beginPath(); g.arc(px, ey + 3, 6.4, PI * 1.1, PI * 1.9); g.stroke(); }
          else { ell(g, px, ey, 5.2, 6.6); g.fillStyle = '#fff'; ell(g, px - 1.7, ey - 2.4, 2.1, 2.3); g.fillStyle = '#4a2c2a'; }
        }
        const my = MOUTH[i], mx = ox * 0.55, yy = my + a.ly * 2;
        if (i === 4) { g.fillStyle = '#f3a13c'; g.beginPath(); g.moveTo(mx - 11, yy - 4); g.quadraticCurveTo(mx, yy - 15, mx + 11, yy - 4); g.quadraticCurveTo(mx, yy + 4, mx - 11, yy - 4); g.fill(); g.fillStyle = '#d97f2c'; g.beginPath(); g.moveTo(mx - 8, yy - 2); g.quadraticCurveTo(mx, yy + 8 + open * 15, mx + 8, yy - 2); g.quadraticCurveTo(mx, yy + 2, mx - 8, yy - 2); g.fill(); }
        else if (open > 0.05) { g.fillStyle = '#9b3f4c'; ell(g, mx, yy + 4 * open, (i === 3 ? 16 : 8.5) * (0.6 + 0.4 * open), 10 * open); g.fillStyle = '#ff9aa2'; ell(g, mx, yy + 8.5 * open, (i === 3 ? 9 : 5), 4 * open); }
        else { g.lineWidth = 2.8; g.beginPath(); if (i === 3) { g.moveTo(mx - 20, yy - 3); g.quadraticCurveTo(mx, yy + 11, mx + 20, yy - 3); } else { g.moveTo(mx - 7, yy); g.quadraticCurveTo(mx - 3.5, yy + 5, mx, yy + 0.5); g.quadraticCurveTo(mx + 3.5, yy + 5, mx + 7, yy); } g.stroke(); }
        if (i === 1) { g.fillStyle = '#fffdf4'; g.fillRect(mx - 3.4, yy + 1.5, 6.8, 5.5); }
        g.restore();
      };

      const draw = g => {
        g.drawImage(bg, BLEED.x, BLEED.y, BLEED.w, BLEED.h);
        // 朝の光の筋
        g.save(); g.globalCompositeOperation = 'lighter';
        for (let k = 0; k < 3; k++) { g.save(); g.translate(90 + k * 215, -70); g.rotate(-0.5 + k * 0.05 + Math.sin(t * 0.22 + k * 1.7) * 0.025); g.globalAlpha = (0.21 + 0.1 * Math.sin(t * 0.5 + k * 2.1)) * (1 + lightF * 0.9); g.drawImage(shaft, -170, 0, 340, 1000); g.restore(); }
        if (lightF > 0.01) { g.globalAlpha = 0.3 * lightF; g.drawImage(glow, 160, 60, 1060, 1000); }
        for (let i = 0; i < N; i++) if (holeG[i] > 0.02) { const x = SX(i), y = BOT[i] + 42, r = 46 + 26 * holeG[i]; g.globalAlpha = Math.min(1, holeG[i]); g.drawImage(glowC[i], x - r, y - r, r * 2, r * 2); }
        g.restore();
        // ごほうび: 糸のあいだに光のカーテン
        if (wave > 0.02) for (let i = 0; i < N - 1; i++) {
          if (i === held || i + 1 === held) continue;
          shape(i, 0); g.beginPath(); g.moveTo(PX[0], PY[0]); for (let k = 2; k <= K; k += 2) g.lineTo(PX[k], PY[k]); shape(i + 1, 0); for (let k = K; k >= 0; k -= 2) g.lineTo(PX[k], PY[k]); g.closePath();
          const c = g.createLinearGradient(SX(i), 0, SX(i + 1), 0); c.addColorStop(0, rgba(COL[i], 0.8)); c.addColorStop(0.5, rgba(mix(COL[i], COL[i + 1], 0.5), 0.3 + 0.2 * Math.sin(waveT * 5 - i))); c.addColorStop(1, rgba(COL[i + 1], 0.8)); g.globalAlpha = wave * 0.8; g.fillStyle = c; g.fill(); g.globalAlpha = 1;
        }
        // 音の輪
        for (const r of rings) { const u = r.t / r.d, e = 1 - (1 - u) ** 2.4; g.globalAlpha = r.a * (1 - u) ** 1.4; g.strokeStyle = cRing[r.c]; g.lineWidth = 3 + 7 * (1 - u); g.beginPath(); g.arc(r.x, r.y, 12 + r.r1 * e, 0, TAU); g.stroke(); }
        g.globalAlpha = 1;
        for (let i = 0; i < N; i++) if (i !== held) drawString(g, i);
        if (held >= 0) drawString(g, held);
        // 枝と花
        g.save(); g.translate(PIV.x, PIV.y); g.rotate(bend); g.translate(-PIV.x, -PIV.y); g.drawImage(branch, BR.x, BR.y, BR.w, BR.h);
        for (let k = 0; k < BUDS; k++) {
          const b = bud[k], p = BUDP[k], rot = Math.sin(t * 1.2 + k * 1.1) * 0.06 + (p.x - p.bx) * 0.006;
          g.strokeStyle = '#5fae74'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(p.bx, p.by); g.quadraticCurveTo(p.bx - 4, (p.by + p.y) / 2, p.x, p.y); g.stroke();
          const f = clamp(b.fill, 0, 1.4);
          if (b.c < 0 || f < 0.98) { const s = (0.35 + 0.65 * smooth(b.leaf)) * (1 - clamp(f, 0, 1) * 0.4); g.save(); g.translate(p.x, p.y + 6); g.rotate(rot); g.scale(s, s); g.drawImage(budS, -19, -46, 38, 50); g.restore(); }
          if (b.c >= 0 && f > 0.02) {
            const q = clamp(b.open, 0, 1);
            g.globalAlpha = 0.55 * Math.min(1, f) * (0.7 + 0.3 * Math.sin(t * 3 + k)); g.drawImage(glowC[b.c], p.x - 54 - 26 * q, p.y - 66 - 14 * q, 108 + 52 * q, 108 + 52 * q); g.globalAlpha = 1;
            flower(g, p.x, p.y - 2 - 6 * q, 54 + 6 * q, b.c, b.open, rot, f);
            if (q < 0.5) { g.fillStyle = '#63b47c'; g.globalAlpha = 1 - q * 2; for (const d of [-1, 1, 0]) ell(g, p.x + d * 8, p.y + 2 - Math.abs(d) * 2, 5.5, 10, d * 0.6); g.globalAlpha = 1; }
          }
        }
        g.restore();
        // 光の玉（鳴らした音が花へ飛ぶ）
        for (const o of orbs) for (let j = 4; j >= 0; j--) { const u = clamp(o.t / o.d - j * 0.045, 0, 1), e = u * u * (3 - 2 * u), p = BUDP[o.k], mx = (o.x0 + p.x) / 2 + 60, my = Math.min(o.y0, p.y) - 90, a = (1 - e) * (1 - e), b = 2 * e * (1 - e), c = e * e, r = 34 - j * 5; g.globalAlpha = 1 - j * 0.18; g.drawImage(glowC[o.c], a * o.x0 + b * mx + c * p.x - r, a * o.y0 + b * my + c * p.y - r, r * 2, r * 2); }
        g.globalAlpha = 1;

        api.buddy(g, { x: 1258, y: 884 - (bj > 1 ? Math.abs(Math.sin(t * 8)) * 16 : 0), s: 1.24, lookX: clamp(((ptr || focus).x - 1258) / 400, -1, 1), lookY: clamp(((ptr || focus).y - 800) / 300, -1, 1), joy: clamp(bj * 1.5, 0, 1), blink: bj < 0.4 && t % 3.7 < 0.13, tilt: btilt + Math.sin(t * 1.6) * 0.015 });
        for (const m of MEADOW) { // 野の花
          g.strokeStyle = '#4fa277'; g.lineWidth = 4; g.lineCap = 'round'; const sx = Math.sin(t * 1.1 + m.x) * 3, h = m.r * 1.5; g.beginPath(); g.moveTo(m.x, m.y + 20); g.quadraticCurveTo(m.x, m.y - h * 0.4, m.x + sx, m.y - h); g.stroke();
          flower(g, m.x + sx, m.y - h, m.r * 1.25, m.c, m.open, sx * 0.03, 0.8 + 0.2 * clamp(m.open, 0, 1));
        }
        for (let i = 0; i < N; i++) critter(g, i);
        g.drawImage(fore, BLEED.x, 958, BLEED.w, 130);

        for (const p of leaves) { g.save(); g.translate(p.x, p.y); g.rotate(p.a + Math.sin(p.t * 3.2 + p.a) * 0.7); g.scale(1, 0.5 + 0.5 * Math.cos(p.t * 4)); g.globalAlpha = clamp((7 - p.t) * 1.5, 0, 1); g.drawImage(leafP, -17, -8, 34, 17); g.restore(); }
        for (const p of petals) { g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(p.t * 2.3 + p.a))); g.globalAlpha = clamp((9 - p.t), 0, 1) * clamp(p.t * 8, 0, 1); g.drawImage(petal[p.c], -24 * p.s, -36 * p.s, 48 * p.s, 72 * p.s); g.restore(); }
        for (const d of drops) g.drawImage(dropS, d.x - d.r, d.y - d.r, d.r * 2, d.r * 2);
        for (const f of flies) { const k = 0.25 + 0.75 * Math.abs(Math.sin(t * f.flap + f.p)); g.save(); g.translate(f.x, f.y); g.rotate(clamp(f.vx * 0.003, -0.4, 0.4)); for (const d of [-1, 1]) { g.save(); g.scale(d * k, 1); g.fillStyle = COL[f.c]; ell(g, 12, -9, 13, 10, -0.6); g.fillStyle = cLight[f.c]; ell(g, 10, 6, 9, 7.5, 0.5); ell(g, 14, -10, 5, 4, -0.6); g.restore(); } g.fillStyle = '#7a4a32'; ell(g, 0, -2, 2.8, 10); g.restore(); }
        g.save(); g.globalCompositeOperation = 'lighter'; for (const m of motes) { const r = m.s * (2 + lightF * 1.4); g.globalAlpha = (0.32 + 0.28 * Math.sin(t * 1.4 + m.p * 3)) * (1 + lightF * 0.6); g.drawImage(glow, m.x - r, m.y - r, r * 2, r * 2); } g.restore();
        g.save(); g.translate(1420, -30); g.rotate(Math.sin(t * 0.7) * 0.022 + Math.sin(t * 1.9) * 0.008); g.drawImage(nearLeaf, -400, -40, 460, 330); g.restore();
      };

      return {
        update, draw,
        down(p) {
          ptr = { x: p.x, y: p.y }; strum = false; const i = inHarp(p.x, p.y);
          if (i < 0) { miss(p.x, p.y); strum = true; return; }
          const u = clamp((p.y - TOP[i]) / (BOT[i] - TOP[i]), 0.12, 0.88), d0 = clamp(disp(i, u), -60, 60);
          held = i; hx = p.x; hy = p.y; hu = u; hd = lerp(d0, clamp(p.x - SX(i), -74, 74), 0.5); strs[i].glint = 0; focus.x = p.x; focus.y = p.y;
          for (const f of flies) if (f.at && f.at.s === i) { f.at = null; f.sit = 0; f.vy = -220; }
          sfx.noise({ f: 700, to: 1100, dur: 0.05, vol: 0.05, q: 2 }); creak = sfx.hold({ type: 'noise', kind: 'bandpass', q: 9, f: 260, vol: 0 });
        },
        move(p) {
          if (ptr) { ptr.x = p.x; ptr.y = p.y; } focus.x = p.x; focus.y = p.y;
          if (held >= 0) {
            hx = p.x; hy = p.y; const a = Math.abs(p.x - SX(held));
            // 勢いよく隣まで行くか、うんと遠くまで引くと、糸は指からすべって鳴る → そのまま順になぞれる
            if ((a > 116 && Math.abs(p.vx) > 780) || a > 262) { hd = Math.sign(p.x - SX(held)) * Math.max(Math.abs(hd), Math.min(150, a * 0.75)); release(); sched = t; strum = true; }
          }
          crossing(p);
        },
        up(p) { ptr = null; strum = false; if (held >= 0) { hx = p.x; hy = p.y; release(); } },
        hint() {
          if (mode === 'ready' || mode === 'sing' || mode === 'bloom') return null;
          const i = [2, 4, 5, 3, 1, 0, 4, 6][(mode === 'rest' ? 0 : tune.length) % 8], y = lerp(TOP[i], BOT[i], 0.5), d = i === 0 || i === 3 || i === 4 ? 1 : -1;
          return { path: [[SX(i), y], [SX(i) + d * 104, y + 14]], ms: 820 };
        },
        state() { return { t: +t.toFixed(2), mode, held, pull: Math.round(held >= 0 ? hd : 0), plucks, tune: tune.map(n => n.i), songs, ring: strs.map(s => +s.E.toFixed(2)), bead: strs.map(s => +s.bu.toFixed(2)), light: +lightF.toFixed(2), fly: flies.length }; },
        dispose() { if (creak) creak.stop(); },
      };
    },

    // 小窓: 色ちがいの糸が順にふるえて、音の輪が出る
    thumb(g, t) {
      g.fillStyle = lin(g, 0, 0, 0, 210, '#58ab93', '#2f7364'); g.fillRect(0, 0, 300, 210);
      const T = t * 1.6, id = [0, 1, 2, 4, 6], X = i => 58 + i * 46, top = i => 30 + i * 17, age = i => ((T - i * 0.8) % 4 + 4) % 4;
      g.lineCap = 'round';
      for (let i = 0; i < 5; i++) { const a = age(i); if (a < 1.3) { g.globalAlpha = 0.95 * (1 - a / 1.3); g.strokeStyle = mix(COL[id[i]], '#ffffff', 0.35); g.lineWidth = 7 - a * 3; g.beginPath(); g.arc(X(i), 112 + i * 6, 12 + a * 66, 0, TAU); g.stroke(); } }
      for (let i = 0; i < 5; i++) {
        const a = age(i), A = 32 * Math.exp(-a * 1.2); g.strokeStyle = COL[id[i]]; g.lineWidth = 11 - i * 1.1;
        for (let j = 2; j >= 0; j--) { const d = A * Math.cos(a * 17 - j * 1.1); g.globalAlpha = j ? 0.4 : 1; g.beginPath(); g.moveTo(X(i), top(i)); g.quadraticCurveTo(X(i) + d * 2, (top(i) + 168) / 2, X(i), 168); g.stroke(); }
      }
      for (const [c, w, d] of [['#b0733a', 27, 0], ['#f6cb80', 14, -5]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(-14, 96 + d); g.bezierCurveTo(18, 20 + d, 60, 28 + d, 120, 48 + d); g.bezierCurveTo(191, 72 + d, 231, 88 + d, 280, 126 + d); g.stroke(); }
      g.fillStyle = lin(g, 0, 160, 0, 210, '#ffd890', '#c98440'); g.beginPath(); g.moveTo(14, 164); g.quadraticCurveTo(150, 178, 286, 164); g.quadraticCurveTo(286, 206, 250, 210); g.lineTo(50, 210); g.quadraticCurveTo(14, 206, 14, 164); g.fill();
      for (let i = 0; i < 5; i++) { // 糸の足もとの玉と、枝の花
        g.fillStyle = COL[id[i]]; ell(g, X(i), 170, 9, 7); if (i === 0 || i === 4) continue;
        const r = 9 + 7 * Math.exp(-age(i) * 0.8), x = X(i) + 20, y = 22 + i * 16; g.beginPath(); for (let k = 0; k < 5; k++) { const q = k * TAU / 5 + t * 0.4, px = x + Math.cos(q) * r, py = y + Math.sin(q) * r; g.moveTo(px + r * 0.8, py); g.arc(px, py, r * 0.8, 0, TAU); } g.fill(); g.fillStyle = '#ffe08a'; ell(g, x, y, r * 0.6, r * 0.6);
      }
    },
  });
})();
