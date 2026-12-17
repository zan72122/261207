'use strict';
// ============================================================
//  BG : ホールと舞台（静止部分は事前に1枚へ描く）
//  INST : 楽器
// ============================================================
const BG = (() => {
  const { circ, ell, rrect, fs, mix, shade } = ART;
  const B = {};
  const GOLD = '#f2c14e', GOLD_D = '#b8862b', GOLD_L = '#ffe39a';
  const RED = '#d0324b', RED_D = '#931c33', RED_L = '#ee6077';
  B.STAGE = { x0: 220, x1: 980, top: 58, lip: 640 };

  function drape(g, x0, x1, y0, y1, folds, col, dark, light, gatherAt) {
    // 縦ひだのカーテン
    const w = (x1 - x0) / folds;
    for (let i = 0; i < folds; i++) {
      const a = x0 + i * w, b = a + w;
      const gr = g.createLinearGradient(a, 0, b, 0);
      gr.addColorStop(0, dark); gr.addColorStop(0.45, light); gr.addColorStop(0.7, col); gr.addColorStop(1, dark);
      g.fillStyle = gr;
      g.beginPath();
      if (gatherAt) {
        // 結び目（gatherAt=y）で細くなる
        const cx = gatherAt.x, gy = gatherAt.y, k = gatherAt.k;
        const na = cx + (a - cx) * k, nb = cx + (b - cx) * k;
        g.moveTo(a, y0); g.lineTo(b, y0);
        g.quadraticCurveTo(b, gy - 60, nb, gy);
        g.quadraticCurveTo(b + (b - cx) * 0.05, gy + 80, b + (b - cx) * 0.08, y1);
        g.lineTo(a + (a - cx) * 0.08, y1);
        g.quadraticCurveTo(a + (a - cx) * 0.05, gy + 80, na, gy);
        g.quadraticCurveTo(a, gy - 60, a, y0);
      } else {
        g.rect(a, y0, w + 0.5, y1 - y0);
      }
      g.fill();
    }
  }

  B.draw = (g) => {
    // ホールの壁（はみ出し部分も塗る）
    let gr = g.createLinearGradient(0, -200, 0, H + 200);
    gr.addColorStop(0, '#4c1430'); gr.addColorStop(0.5, '#6e2346'); gr.addColorStop(1, '#3a0e24');
    g.fillStyle = gr; g.fillRect(-800, -400, W + 1600, H + 800);
    // 壁のもよう
    g.globalAlpha = 0.18;
    for (let x = -780; x < W + 800; x += 46) {
      for (let y = -380; y < H + 400; y += 46) {
        const ox = ((y / 46) | 0) % 2 ? 23 : 0;
        g.beginPath(); g.moveTo(x + ox, y - 8); g.lineTo(x + ox + 7, y); g.lineTo(x + ox, y + 8); g.lineTo(x + ox - 7, y); g.closePath();
        g.fillStyle = GOLD_L; g.fill();
      }
    }
    g.globalAlpha = 1;
    // 天井の金の帯
    g.fillStyle = GOLD_D; g.fillRect(-800, -400, W + 1600, 400 + 14);
    gr = g.createLinearGradient(0, -400, 0, 14); gr.addColorStop(0, '#3a0f22'); gr.addColorStop(1, '#5a1832');
    g.fillStyle = gr; g.fillRect(-800, -400, W + 1600, 400 + 8);

    // ---- ボックス席（左右） ----
    for (const side of [-1, 1]) {
      const bx = side < 0 ? 18 : W - 18 - 174;
      for (const [y0, y1] of [[140, 318], [372, 548]]) {
        // わく
        rrect(g, bx - 10, y0 - 14, 194, y1 - y0 + 30, 16); fs(g, '#f6e7c8', OL, 2.5);
        // なか
        g.beginPath(); g.moveTo(bx, y1); g.lineTo(bx, y0 + 40); g.quadraticCurveTo(bx + 87, y0 - 18, bx + 174, y0 + 40);
        g.lineTo(bx + 174, y1); g.closePath();
        gr = g.createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, '#2c0816'); gr.addColorStop(1, '#5a1630');
        fs(g, gr, OL, 2);
        // 小さなカーテン
        g.save(); g.clip();
        drape(g, bx - 4, bx + 40, y0 - 10, y1, 3, RED, RED_D, RED_L, { x: bx - 4, y: y0 + 90, k: 0.3 });
        drape(g, bx + 134, bx + 178, y0 - 10, y1, 3, RED, RED_D, RED_L, { x: bx + 178, y: y0 + 90, k: 0.3 });
        g.restore();
        // 金のふち
        g.beginPath(); g.moveTo(bx, y1); g.lineTo(bx, y0 + 40); g.quadraticCurveTo(bx + 87, y0 - 18, bx + 174, y0 + 40); g.lineTo(bx + 174, y1);
        g.lineWidth = 5; g.strokeStyle = GOLD; g.stroke(); g.lineWidth = 1.5; g.strokeStyle = OL; g.stroke();
        // ランプ
        circ(g, bx + 87, y0 + 4, 7); fs(g, '#fff3b0', OL, 1.5);
      }
    }

    // ---- 舞台の奥 ----
    const S = B.STAGE;
    gr = g.createLinearGradient(0, S.top, 0, 500);
    gr.addColorStop(0, '#2a1d4a'); gr.addColorStop(1, '#3d2a5e');
    g.fillStyle = gr; g.fillRect(S.x0, S.top, S.x1 - S.x0, 500 - S.top);
    // 奥のかべ板
    g.fillStyle = '#4a3468'; g.fillRect(S.x0, 300, S.x1 - S.x0, 200);
    g.strokeStyle = 'rgba(0,0,0,0.18)'; g.lineWidth = 2;
    for (let x = S.x0 + 40; x < S.x1; x += 76) { g.beginPath(); g.moveTo(x, 300); g.lineTo(x, 500); g.stroke(); }
    // パイプオルガン
    const pipes = 15;
    for (let i = 0; i < pipes; i++) {
      const c = (i - (pipes - 1) / 2) / ((pipes - 1) / 2);
      const px = 600 + c * 135;
      const top = 92 + c * c * 64 + (i % 2) * 12;
      const pw = 13;
      gr = g.createLinearGradient(px - pw, 0, px + pw, 0);
      gr.addColorStop(0, '#8f7fb8'); gr.addColorStop(0.4, '#e6dcf7'); gr.addColorStop(1, '#9b8cc4');
      rrect(g, px - pw / 2 - 1, top, pw + 2, 304 - top, 5); fs(g, gr, OL, 1.5);
      g.beginPath(); g.moveTo(px - pw / 2, 270); g.lineTo(px, 260); g.lineTo(px + pw / 2, 270); g.closePath(); fs(g, '#4a3a6a');
    }
    rrect(g, 448, 296, 304, 24, 6); fs(g, '#6a4a3a', OL, 2);
    g.fillStyle = GOLD; g.fillRect(452, 300, 296, 4);
    // 段（うしろ）
    rrect(g, 258, 346, 684, 12, 3); fs(g, '#b07a4c', OL, 1.5);
    g.fillStyle = '#7a4a30'; g.fillRect(259, 358, 682, 26); g.strokeStyle = OL; g.strokeRect(259, 358, 682, 26);
    // 段（まんなか）
    rrect(g, 238, 426, 724, 12, 3); fs(g, '#c08756', OL, 1.5);
    g.fillStyle = '#835034'; g.fillRect(239, 438, 722, 24); g.strokeStyle = OL; g.strokeRect(239, 438, 722, 24);
    // 床
    g.beginPath(); g.moveTo(S.x0, 462); g.lineTo(S.x1, 462); g.lineTo(S.x1 + 22, S.lip); g.lineTo(S.x0 - 22, S.lip); g.closePath();
    gr = g.createLinearGradient(0, 462, 0, S.lip); gr.addColorStop(0, '#c58a52'); gr.addColorStop(1, '#e0a868');
    g.fillStyle = gr; g.fill();
    g.save(); g.clip();
    g.strokeStyle = 'rgba(120,70,30,0.35)'; g.lineWidth = 1.5;
    for (let i = -14; i <= 14; i++) {
      g.beginPath(); g.moveTo(600 + i * 30, 462); g.lineTo(600 + i * 62, S.lip); g.stroke();
    }
    for (const y of [505, 556, 606]) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.globalAlpha = 0.4; g.stroke(); g.globalAlpha = 1; }
    g.restore();
    // 舞台のへり
    g.beginPath(); g.moveTo(S.x0 - 22, S.lip); g.lineTo(S.x1 + 22, S.lip); g.lineTo(S.x1 + 26, S.lip + 26); g.lineTo(S.x0 - 26, S.lip + 26); g.closePath();
    fs(g, '#5c3220', OL, 2);
    g.fillStyle = GOLD; g.fillRect(S.x0 - 24, S.lip + 2, S.x1 - S.x0 + 48, 4);
    // フットライト
    for (let x = S.x0 + 10; x <= S.x1 - 10; x += 52) {
      const lg = g.createRadialGradient(x, S.lip, 2, x, S.lip, 34);
      lg.addColorStop(0, 'rgba(255,240,190,0.5)'); lg.addColorStop(1, 'rgba(255,240,190,0)');
      g.fillStyle = lg; g.fillRect(x - 34, S.lip - 34, 68, 40);
      g.beginPath(); g.arc(x, S.lip + 2, 7, Math.PI, 0); fs(g, '#fff6c8', OL, 1.4);
    }

    // ---- 客席（いちばん遠い列のかげ） ----
    gr = g.createLinearGradient(0, S.lip + 26, 0, H + 200);
    gr.addColorStop(0, '#2a0b18'); gr.addColorStop(1, '#14040b');
    g.fillStyle = gr; g.fillRect(-800, S.lip + 26, W + 1600, H + 400);
    for (let x = -30; x < W + 40; x += 34) {
      circ(g, x + ((x / 34) % 2 ? 6 : 0), 684, 13); fs(g, '#3d1224');
    }
    for (let x = -40; x < W + 60; x += 68) { rrect(g, x, 690, 62, 30, 10); fs(g, '#5e1426', '#2a0712', 1.5); }

    // ---- 額縁（プロセニアム） ----
    B.frame(g);
  };

  // 額縁・上幕・袖幕（メインの幕の上にも重ねる）
  B.frame = (g) => {
    const S = B.STAGE;
    // 袖幕
    drape(g, S.x0 - 4, S.x0 + 52, S.top, S.lip, 3, RED, RED_D, RED_L, { x: S.x0 - 4, y: 360, k: 0.35 });
    drape(g, S.x1 - 52, S.x1 + 4, S.top, S.lip, 3, RED, RED_D, RED_L, { x: S.x1 + 4, y: 360, k: 0.35 });
    for (const [x, d] of [[S.x0 + 14, 1], [S.x1 - 14, -1]]) {
      ell(g, x, 360, 14, 9, 0.3 * d); fs(g, GOLD, OL, 2);
      g.beginPath(); g.moveTo(x, 368); g.lineTo(x - 4 * d, 400); g.lineWidth = 3; g.strokeStyle = GOLD_D; g.stroke();
      ell(g, x - 4 * d, 406, 6, 9); fs(g, GOLD, OL, 1.5);
    }
    // 上幕（ほたて形）
    const n = 9, w = (S.x1 - S.x0) / n;
    for (let i = 0; i < n; i++) {
      const a = S.x0 + i * w;
      const gr = g.createLinearGradient(0, S.top, 0, 122);
      gr.addColorStop(0, RED_D); gr.addColorStop(0.6, RED); gr.addColorStop(1, RED_L);
      g.beginPath(); g.moveTo(a, S.top); g.lineTo(a + w, S.top); g.lineTo(a + w, 96);
      g.quadraticCurveTo(a + w / 2, 132, a, 96); g.closePath(); fs(g, gr, OL, 1.5);
      g.beginPath(); g.moveTo(a + w, 96); g.quadraticCurveTo(a + w / 2, 132, a, 96);
      g.lineWidth = 5; g.strokeStyle = GOLD; g.stroke();
      // ふさ
      ell(g, a + w, 98, 5, 8); fs(g, GOLD, OL, 1.2);
    }
    // 金の額縁
    g.lineJoin = 'round';
    g.beginPath();
    g.rect(S.x0 - 30, 22, S.x1 - S.x0 + 60, S.lip - 22 + 4);
    g.moveTo(S.x0, S.top); g.lineTo(S.x0, S.lip); g.lineTo(S.x1, S.lip); g.lineTo(S.x1, S.top); g.closePath();
    const gr2 = g.createLinearGradient(0, 22, 0, S.lip);
    gr2.addColorStop(0, GOLD_L); gr2.addColorStop(0.5, GOLD); gr2.addColorStop(1, GOLD_D);
    g.fillStyle = gr2; g.fill('evenodd');
    g.lineWidth = 2.5; g.strokeStyle = OL; g.stroke();
    // もよう玉
    for (let x = S.x0 - 15; x <= S.x1 + 15; x += 30) { circ(g, x, 40, 4); fs(g, GOLD_L, GOLD_D, 1); }
    for (let y = 70; y <= S.lip - 10; y += 30) { circ(g, S.x0 - 15, y, 4); fs(g, GOLD_L, GOLD_D, 1); circ(g, S.x1 + 15, y, 4); fs(g, GOLD_L, GOLD_D, 1); }
    // てっぺんの竪琴
    g.save(); g.translate(600, 26);
    g.beginPath(); g.moveTo(-26, -6); g.bezierCurveTo(-30, 30, -10, 34, 0, 34); g.bezierCurveTo(10, 34, 30, 30, 26, -6);
    g.lineWidth = 9; g.strokeStyle = OL; g.lineCap = 'round'; g.stroke(); g.lineWidth = 5.5; g.strokeStyle = GOLD; g.stroke();
    g.beginPath(); g.moveTo(-24, -4); g.lineTo(24, -4); g.lineWidth = 5; g.strokeStyle = OL; g.stroke(); g.lineWidth = 3; g.strokeStyle = GOLD; g.stroke();
    for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(i * 7, -2); g.lineTo(i * 5, 30); g.lineWidth = 1.5; g.strokeStyle = '#fff3c0'; g.stroke(); }
    g.restore();
  };

  // メインの幕（タイトル） open: 0=しまっている 1=全開
  B.mainCurtain = (g, open, t) => {
    const S = B.STAGE;
    const cw = (S.x1 - S.x0) / 2;
    for (const side of [-1, 1]) {
      const wcur = Math.max(30, cw * (1 - open * 0.92));
      const x0 = side < 0 ? S.x0 : S.x1 - wcur;
      const x1 = side < 0 ? S.x0 + wcur : S.x1;
      const folds = 7;
      const fw = (x1 - x0) / folds;
      for (let i = 0; i < folds; i++) {
        const a = x0 + i * fw, b = a + fw;
        const gr = g.createLinearGradient(a, 0, b, 0);
        gr.addColorStop(0, RED_D); gr.addColorStop(0.45, RED_L); gr.addColorStop(0.7, RED); gr.addColorStop(1, RED_D);
        g.fillStyle = gr;
        const sway = Math.sin(t * 1.5 + i) * 2 * (open > 0 && open < 1 ? 3 : 1);
        g.beginPath(); g.moveTo(a, S.top); g.lineTo(b + 0.6, S.top);
        g.lineTo(b + 0.6 + sway, S.lip); g.lineTo(a + sway, S.lip); g.closePath(); g.fill();
      }
      // すそ金
      g.fillStyle = GOLD; g.fillRect(x0, S.lip - 14, x1 - x0, 8);
    }
  };
  return B;
})();

const INST = (() => {
  const { circ, ell, rrect, fs, limb } = ART;
  const I = {};
  const WOOD = '#c8742f', WOOD_D = '#8a4a1e', BRASS = '#f3c33b', BRASS_D = '#b8862b', BRASS_L = '#fff0a0';

  I.violin = (g, x, y, k, rot) => {
    g.save(); g.translate(x, y); g.rotate(rot);
    g.beginPath();
    g.ellipse(-8 * k, 0, 9 * k, 8 * k, 0, 0, TAU);
    fs(g, WOOD, OL, 1.6);
    g.beginPath(); g.ellipse(6 * k, 0, 7.5 * k, 6.5 * k, 0, 0, TAU); fs(g, WOOD, OL, 1.6);
    g.fillStyle = WOOD; g.fillRect(-4 * k, -4.6 * k, 8 * k, 9.2 * k);
    // 指板
    rrect(g, -3 * k, -1.5 * k, 32 * k, 3 * k, 1.2 * k); fs(g, '#2a1a20');
    circ(g, 31 * k, 0, 2.8 * k); fs(g, WOOD_D, OL, 1.2);
    // f字孔とこま
    g.strokeStyle = '#4a2410'; g.lineWidth = 1.2;
    g.beginPath(); g.moveTo(-6 * k, -4 * k); g.lineTo(-2 * k, -4 * k); g.moveTo(-6 * k, 4 * k); g.lineTo(-2 * k, 4 * k); g.stroke();
    g.fillStyle = '#f0d8a8'; g.fillRect(-9 * k, -3 * k, 1.6 * k, 6 * k);
    g.restore();
  };
  I.bow = (g, x1, y1, x2, y2, k) => {
    g.lineCap = 'round';
    g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineWidth = 3.6 * k + 1.5; g.strokeStyle = OL; g.stroke();
    g.lineWidth = 2.2 * k; g.strokeStyle = '#7a4320'; g.stroke();
    const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1;
    const nx = -dy / L * 3 * k, ny = dx / L * 3 * k;
    g.beginPath(); g.moveTo(x1 + nx, y1 + ny); g.lineTo(x2 + nx * 0.4, y2 + ny * 0.4); g.lineWidth = 1.4; g.strokeStyle = '#fffbe8'; g.stroke();
  };
  I.cello = (g, x, y, k, rot, big) => {
    const s = big ? 1.35 : 1;
    g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
    // エンドピン
    g.beginPath(); g.moveTo(0, 28 * k); g.lineTo(0, 46 * k); g.lineWidth = 2.5; g.strokeStyle = '#555'; g.stroke();
    ell(g, 0, 10 * k, 21 * k, 19 * k); fs(g, WOOD, OL, 2);
    ell(g, 0, -15 * k, 17 * k, 14 * k); fs(g, WOOD, OL, 2);
    g.fillStyle = WOOD; g.fillRect(-12 * k, -8 * k, 24 * k, 14 * k);
    // くびれ
    for (const sd of [-1, 1]) { ell(g, sd * 17 * k, -1 * k, 5 * k, 6 * k); fs(g, '#00000000'); }
    // つや
    ell(g, -8 * k, -18 * k, 5 * k, 7 * k, 0.4); fs(g, 'rgba(255,220,170,0.35)');
    // 指板
    rrect(g, -2.6 * k, -62 * k, 5.2 * k, 58 * k, 2 * k); fs(g, '#2a1a20');
    circ(g, 0, -64 * k, 4 * k); fs(g, '#8a4a1e', OL, 1.4);
    // f字孔
    g.strokeStyle = '#4a2410'; g.lineWidth = 1.6;
    for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd * 8 * k, -2 * k); g.quadraticCurveTo(sd * 10 * k, 4 * k, sd * 8 * k, 10 * k); g.stroke(); }
    g.fillStyle = '#f0d8a8'; g.fillRect(-7 * k, 5 * k, 14 * k, 2.4 * k);
    // 弦
    g.strokeStyle = 'rgba(255,255,255,0.6)'; g.lineWidth = 0.7;
    for (let i = -1.5; i <= 1.5; i++) { g.beginPath(); g.moveTo(i * 1.2 * k, -60 * k); g.lineTo(i * 1.6 * k, 22 * k); g.stroke(); }
    g.restore();
  };
  I.flute = (g, x1, y1, x2, y2, k) => {
    g.lineCap = 'round';
    g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.lineWidth = 5 * k + 3; g.strokeStyle = OL; g.stroke();
    g.lineWidth = 5 * k; g.strokeStyle = '#dfe6f0'; g.stroke();
    for (let i = 0.25; i < 0.95; i += 0.12) { circ(g, x1 + (x2 - x1) * i, y1 + (y2 - y1) * i, 1.6 * k); fs(g, '#8a96a8'); }
  };
  I.trumpet = (g, x, y, k, ang, dir) => {
    g.save(); g.translate(x, y); g.rotate(ang); g.scale(dir, 1);
    g.lineCap = 'round';
    g.beginPath(); g.moveTo(0, 0); g.lineTo(34 * k, 0); g.lineWidth = 4.5 * k + 3; g.strokeStyle = OL; g.stroke();
    g.lineWidth = 4.5 * k; g.strokeStyle = BRASS; g.stroke();
    g.beginPath(); g.moveTo(8 * k, 7 * k); g.lineTo(30 * k, 7 * k); g.lineWidth = 4 * k + 3; g.strokeStyle = OL; g.stroke();
    g.lineWidth = 4 * k; g.strokeStyle = BRASS_D; g.stroke();
    for (let i = 0; i < 3; i++) { rrect(g, 12 * k + i * 5.5 * k, -5 * k, 4 * k, 15 * k, 1.5 * k); fs(g, BRASS, OL, 1.2); circ(g, 14 * k + i * 5.5 * k, -6 * k, 2.2 * k); fs(g, BRASS_L, OL, 1); }
    // ベル
    g.beginPath(); g.moveTo(32 * k, -2.5 * k); g.quadraticCurveTo(42 * k, -3 * k, 48 * k, -11 * k); g.lineTo(48 * k, 11 * k);
    g.quadraticCurveTo(42 * k, 3 * k, 32 * k, 2.5 * k); g.closePath(); fs(g, BRASS, OL, 1.6);
    ell(g, 48 * k, 0, 3.5 * k, 11 * k); fs(g, BRASS_D, OL, 1.6);
    rrect(g, -3 * k, -2 * k, 5 * k, 4 * k, 1); fs(g, '#d8d8d8', OL, 1);
    g.restore();
  };
  I.horn = (g, cx, cy, k, rot) => {
    g.save(); g.translate(cx, cy); g.rotate(rot || 0);
    circ(g, 0, 0, 17 * k); g.lineWidth = 6 * k + 3; g.strokeStyle = OL; g.stroke(); g.lineWidth = 6 * k; g.strokeStyle = BRASS; g.stroke();
    circ(g, 0, 0, 9 * k); g.lineWidth = 3 * k + 2; g.strokeStyle = OL; g.stroke(); g.lineWidth = 3 * k; g.strokeStyle = BRASS_D; g.stroke();
    g.beginPath(); g.moveTo(12 * k, 10 * k); g.quadraticCurveTo(22 * k, 20 * k, 30 * k, 18 * k); g.lineTo(34 * k, 30 * k);
    g.quadraticCurveTo(20 * k, 30 * k, 10 * k, 16 * k); g.closePath(); fs(g, BRASS, OL, 1.6);
    ell(g, 32 * k, 24 * k, 4 * k, 7 * k, -0.4); fs(g, BRASS_D, OL, 1.4);
    g.restore();
  };
  I.tuba = (g, x, y, k, wob) => {
    g.save(); g.translate(x, y); g.rotate(wob || 0);
    rrect(g, -12 * k, -26 * k, 24 * k, 52 * k, 10 * k); fs(g, BRASS, OL, 2);
    g.beginPath(); g.moveTo(-12 * k, 10 * k); g.quadraticCurveTo(0, 40 * k, 12 * k, 10 * k); g.lineWidth = 5 * k; g.strokeStyle = BRASS_D; g.stroke();
    // ベル（上）
    g.beginPath(); g.moveTo(-8 * k, -24 * k); g.quadraticCurveTo(-10 * k, -46 * k, -24 * k, -58 * k); g.lineTo(26 * k, -58 * k);
    g.quadraticCurveTo(10 * k, -46 * k, 8 * k, -24 * k); g.closePath(); fs(g, BRASS, OL, 2);
    ell(g, 1 * k, -58 * k, 25 * k, 6 * k); fs(g, BRASS_D, OL, 2);
    ell(g, 1 * k, -58 * k, 19 * k, 3.5 * k); fs(g, '#6a4a1a');
    // ピストン
    for (let i = 0; i < 3; i++) { rrect(g, -20 * k, -10 * k + i * 7 * k, 9 * k, 5 * k, 2); fs(g, BRASS_L, OL, 1); }
    ell(g, -5 * k, -6 * k, 3 * k, 12 * k, 0.2); fs(g, 'rgba(255,255,230,0.55)');
    g.restore();
  };
  I.timpani = (g, x, y, k, vib) => {
    vib = vib || 0;
    // 脚
    g.strokeStyle = OL; g.lineWidth = 3;
    for (const s of [-1, 1]) { g.beginPath(); g.moveTo(x + s * 14 * k, y + 20 * k); g.lineTo(x + s * 19 * k, y + 30 * k); g.stroke(); }
    g.beginPath(); g.moveTo(x - 26 * k, y); g.bezierCurveTo(x - 26 * k, y + 30 * k, x + 26 * k, y + 30 * k, x + 26 * k, y); g.closePath();
    const gr = g.createLinearGradient(x - 26 * k, 0, x + 26 * k, 0);
    gr.addColorStop(0, '#9a4f22'); gr.addColorStop(0.35, '#f2a36a'); gr.addColorStop(1, '#8a4018');
    fs(g, gr, OL, 2);
    ell(g, x, y, 27 * k, 7 * k + vib); fs(g, '#fff4dc', OL, 2);
    g.fillStyle = '#c9a24a'; g.fillRect(x - 27 * k, y - 1, 54 * k, 3);
  };
  I.stick = (g, hx, hy, tx, ty, k) => {
    g.lineCap = 'round';
    g.beginPath(); g.moveTo(hx, hy); g.lineTo(tx, ty); g.lineWidth = 2.6 * k + 2; g.strokeStyle = OL; g.stroke();
    g.lineWidth = 2.6 * k; g.strokeStyle = '#e8d2a8'; g.stroke();
    circ(g, tx, ty, 4.2 * k); fs(g, '#f5f0f0', OL, 1.4);
  };
  // シンバル face: 0=横向き(細い) 1=正面
  I.cymbal = (g, x, y, R, rot, face, glint) => {
    g.save(); g.translate(x, y); g.rotate(rot);
    const rx = Math.max(R * 0.16, R * face), ry = R;
    ell(g, 0, 0, rx, ry);
    const gr = g.createRadialGradient(-rx * 0.3, -ry * 0.3, 1, 0, 0, Math.max(rx, ry));
    gr.addColorStop(0, '#fff6c0'); gr.addColorStop(0.5, '#f4c848'); gr.addColorStop(1, '#c48a20');
    fs(g, gr, OL, 2);
    ell(g, 0, 0, rx * 0.7, ry * 0.7); g.lineWidth = 1; g.strokeStyle = 'rgba(140,90,20,0.5)'; g.stroke();
    ell(g, 0, 0, rx * 0.4, ry * 0.4); g.stroke();
    ell(g, 0, 0, Math.max(2, rx * 0.22), ry * 0.22); fs(g, '#e8b030', OL, 1.2);
    if (glint) { g.globalAlpha = glint; A_star(g, -rx * 0.3, -ry * 0.45, R * 0.35); g.globalAlpha = 1; }
    g.restore();
  };
  function A_star(g, x, y, s) {
    g.beginPath(); g.moveTo(x, y - s); g.quadraticCurveTo(x, y, x + s, y); g.quadraticCurveTo(x, y, x, y + s); g.quadraticCurveTo(x, y, x - s, y); g.quadraticCurveTo(x, y, x, y - s);
    g.fillStyle = '#ffffff'; g.fill();
  }
  I.glint = A_star;
  I.triangle = (g, x, y, s, rot) => {
    g.save(); g.translate(x, y); g.rotate(rot);
    g.beginPath(); g.moveTo(0, -6); g.lineTo(0, 0); g.lineWidth = 1.2; g.strokeStyle = '#ccc'; g.stroke();
    g.beginPath(); g.moveTo(-3, 2); g.lineTo(-14 * s, 26 * s); g.lineTo(14 * s, 26 * s); g.lineTo(3, 2);
    g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 4.2; g.strokeStyle = OL; g.stroke(); g.lineWidth = 2.4; g.strokeStyle = '#e8eef8'; g.stroke();
    g.restore();
  };
  return I;
})();
