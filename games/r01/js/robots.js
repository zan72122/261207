'use strict';
// 2台のロボットの部品と形。react は部品がはまったときの反応の種類（game.js で実行）。

const ARM1 = { S: [146, -205], L1: 105, L2: 95 };
// 2関節アームの逆運動学（ひじが上になる解）
function ik(arm, tx, ty) {
  const sx = arm.S[0], sy = arm.S[1], L1 = arm.L1, L2 = arm.L2;
  let dx = tx - sx, dy = ty - sy, d = Math.hypot(dx, dy);
  const mx = L1 + L2 - 0.5, mn = Math.abs(L1 - L2) + 2;
  if (d > mx) { dx *= mx / d; dy *= mx / d; d = mx; }
  if (d < mn) { dx *= mn / d; dy *= mn / d; d = mn; }
  const a = Math.atan2(dy, dx);
  const b = Math.acos(Math.max(-1, Math.min(1, (L1 * L1 + d * d - L2 * L2) / (2 * L1 * d))));
  const sh = a - b, ex = sx + L1 * Math.cos(sh), ey = sy + L1 * Math.sin(sh);
  return { sh, el: Math.atan2(sy + dy - ey, sx + dx - ex) - sh };
}
function wristPos(arm, st) {
  const sx = arm.S[0], sy = arm.S[1], fa = st.sh + st.el;
  const ex = sx + arm.L1 * Math.cos(st.sh), ey = sy + arm.L1 * Math.sin(st.sh);
  return [ex + arm.L2 * Math.cos(fa), ey + arm.L2 * Math.sin(fa), ex, ey];
}
const ARM_REST = ik(ARM1, 231, -135);

// ---------------- ロボット1：青いローバー（車輪＋アーム） ----------------
// 受け口に重なる穴は開けない
function holesSkip(c, x0, x1, y, step, r, skip) {
  for (let x = x0; x <= x1 + 0.1; x += step) {
    if (skip.some(([a, b]) => x + r + 2 > a && x - r - 2 < b)) continue;
    holes(c, x, x, y, step, r);
  }
}
function drawFrame1(c) {
  for (const bx of [-115, 115]) {
    fillRR(c, bx - 14, -98, 28, 42, 5, LG(c, 'alu', bx - 14, 0, bx + 14, 0), '#7b848e', 1.5);
    circ(c, bx, -60, 9); c.fillStyle = '#8d96a0'; c.fill();
    circ(c, bx, -60, 4); c.fillStyle = '#3d434a'; c.fill();
  }
  fillRR(c, -174, -134, 348, 40, 6, LG(c, 'alu', 0, -134, 0, -94), '#78818b', 2);
  c.fillStyle = 'rgba(255,255,255,0.7)'; c.fillRect(-168, -131, 336, 2);
  holesSkip(c, -148, 148, -113, 24.6, 5.2, [[-170, -150], [-104, -90], [33, 57], [93, 117]]);
  screw(c, -164, -113, 4); screw(c, 164, -113, 4);
}
function eye1(c, st, x, y) {
  c.save(); c.translate(x, y);
  circ(c, 0, 0, 21); c.fillStyle = RG(c, 'hub', 0, 0, 2, 21, -6, -6); c.fill();
  c.strokeStyle = '#59616b'; c.lineWidth = 1.2; c.stroke();
  circ(c, 0, 0, 16); c.fillStyle = '#0b0f16'; c.fill();
  const on = st.eyes || 0;
  if (on > 0) {
    glow(c, 0, 0, 34, 'rgba(80,220,255,A)', 0.45 * on);
    circ(c, 0, 0, 12); c.fillStyle = 'rgba(70,215,255,' + on + ')'; c.fill();
    circ(c, 0, 0, 6); c.fillStyle = 'rgba(225,252,255,' + on + ')'; c.fill();
  } else {
    circ(c, 0, 0, 10); c.fillStyle = '#1e2a3b'; c.fill();
  }
  const bl = st.blink == null ? 1 : st.blink;
  if (bl < 1) { c.save(); circ(c, 0, 0, 17); c.clip(); c.fillStyle = '#1a2230'; c.fillRect(-17, -17, 34, 34 * (1 - bl)); c.restore(); }
  circ(c, -6, -7, 3.6); c.fillStyle = 'rgba(255,255,255,0.85)'; c.fill();
  c.restore();
}
function drawBody1(c, st) {
  fillRR(c, 12, -302, 130, 174, 18, LG(c, 'blue', 0, -302, 0, -128), '#163d86', 2);
  rrect(c, 12, -302, 130, 174, 18); c.fillStyle = LG(c, 'shadeX', 12, 0, 142, 0); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(28, -299, 98, 3);
  fillRR(c, 24, -289, 108, 76, 16, LG(c, 'visor', 0, -289, 0, -213), '#070a0f', 2);
  eye1(c, st, 53, -251); eye1(c, st, 103, -251);
  c.beginPath(); c.moveTo(34, -224); c.lineTo(60, -284); c.strokeStyle = 'rgba(255,255,255,0.10)'; c.lineWidth = 7; c.stroke();
  for (let i = 0; i < 4; i++) fillRR(c, 46, -201 + i * 8, 64, 4, 2, '#13357a');
  c.beginPath(); c.moveTo(16, -166); c.lineTo(138, -166); c.strokeStyle = 'rgba(8,30,75,0.55)'; c.lineWidth = 1.5; c.stroke();
  for (const [x, y] of [[22, -292], [132, -292], [22, -158], [132, -158], [22, -176], [132, -176]]) rivet(c, x, y, 2.6, '#9fb8e6');
  circ(c, 114, -147, 4); c.fillStyle = st.power ? (Math.sin(st.t * 6) > 0 ? '#ff6b5a' : '#7a2a22') : '#5a2420'; c.fill();
  circ(c, 100, -147, 4); c.fillStyle = st.power ? '#7dff8e' : '#2f5a37'; c.fill();
  fillRR(c, 64, -308, 26, 8, 2, '#24282e');
  drawBeacon(c, st, 77, -306, 'domeO', 'rgba(255,170,60,A)');
}
function drawArm1(c, st) {
  const [sx, sy] = ARM1.S, fa = st.sh + st.el;
  const [wx, wy, ex, ey] = wristPos(ARM1, st);
  // 支柱と足（足の裏がギザギザ）
  fillRR(c, 140, -206, 14, 66, 3, LG(c, 'alu', 140, 0, 154, 0), '#78818b', 1.3);
  fillRR(c, 128, -145, 38, 11, 3, LG(c, 'alu', 0, -145, 0, -134), '#78818b', 1.3);
  screw(c, 134, -139.5, 3); screw(c, 160, -139.5, 3);
  fillRR(c, 124, -226, 44, 36, 4, LG(c, 'servo', 0, -226, 0, -190), '#142d70', 1.5);
  fillRR(c, 118, -214, 56, 8, 2, '#2a55c4', '#142d70', 1);
  c.save(); c.translate(sx, sy); c.rotate(st.sh);
  fillRR(c, -13, -12, ARM1.L1 + 26, 24, 11, LG(c, 'alu', 0, -12, 0, 12), '#78818b', 1.5);
  holes(c, 22, 82, 0, 20, 3.4);
  c.restore();
  c.save(); c.translate(ex, ey); c.rotate(fa);
  fillRR(c, -11, -10, ARM1.L2 + 20, 20, 9, LG(c, 'alu', 0, -10, 0, 10), '#78818b', 1.5);
  holes(c, 22, 72, 0, 25, 3);
  c.restore();
  c.save(); c.translate(ex, ey);
  circ(c, 0, 0, 15); c.fillStyle = LG(c, 'servo', 0, -15, 0, 15); c.fill(); c.strokeStyle = '#142d70'; c.lineWidth = 1.5; c.stroke();
  c.restore();
  screw(c, sx, sy, 6); screw(c, ex, ey, 5);
  // グリッパー（いつも下向き）
  c.save(); c.translate(wx, wy);
  const half = 26 + (st.claw || 0) * 14;
  fillRR(c, -10, -22, 20, 16, 3, LG(c, 'servo', 0, -22, 0, -6), '#142d70', 1);
  fillRR(c, -half - 6, -8, half * 2 + 12, 16, 4, LG(c, 'steel', 0, -8, 0, 8), '#262b31', 1.3);
  for (const s of [-1, 1]) {
    const fx = s * half;
    fillRR(c, fx - 4, 4, 8, 52, 3, LG(c, 'alu', -4, 0, 4, 0), '#6f7882', 1.2);
    c.beginPath(); c.moveTo(fx, 50); c.lineTo(fx - s * 9, 58); c.lineTo(fx, 58); c.closePath(); c.fillStyle = '#8b949e'; c.fill();
    fillRR(c, fx - s * 6 - 2, 18, 4, 30, 2, '#2a2a2a');
  }
  screw(c, 0, 0, 3.5);
  c.restore();
}

// ---------------- ロボット2：黄色いリフター（キャタピラ＋フォーク） ----------------
const TR = { xa: -128, xb: 88, cy: -50, R: 46, Ri: 35 };
function stadium(c, R) {
  c.beginPath(); c.arc(TR.xb, TR.cy, R, -Math.PI / 2, Math.PI / 2); c.arc(TR.xa, TR.cy, R, Math.PI / 2, Math.PI * 1.5); c.closePath();
}
function trackPt(s) {
  const L = TR.xb - TR.xa, R = TR.R, A = Math.PI * R;
  if (s < L) return [TR.xa + s, TR.cy - R, 0];
  s -= L; if (s < A) { const a = -Math.PI / 2 + s / R; return [TR.xb + R * Math.cos(a), TR.cy + R * Math.sin(a), a + Math.PI / 2]; }
  s -= A; if (s < L) return [TR.xb - s, TR.cy + R, Math.PI];
  s -= L; const a = Math.PI / 2 + s / R; return [TR.xa + R * Math.cos(a), TR.cy + R * Math.sin(a), a + Math.PI / 2];
}
function drawFrame2(c) {
  fillRR(c, -184, -152, 340, 40, 5, LG(c, 'steel', 0, -152, 0, -112), '#2b3037', 2);
  c.fillStyle = 'rgba(255,255,255,0.4)'; c.fillRect(-178, -149, 328, 2);
  holesSkip(c, -160, 140, -131, 25, 5, [[-177, -161], [-111, -95], [120, 148], [-81, -47], [9, 43]]);
  screw(c, -174, -131, 4); screw(c, 147, -131, 4);
}
function drawTrack(c, st) {
  stadium(c, TR.R); c.fillStyle = '#272727'; c.fill();
  stadium(c, TR.Ri); c.fillStyle = '#151515'; c.fill();
  const L = TR.xb - TR.xa, per = 2 * L + 2 * Math.PI * TR.R, sp = 19;
  const off = (((st.track || 0) % sp) + sp) % sp;
  c.fillStyle = '#3e3e3e';
  for (let s = off; s < per; s += sp) {
    const p = trackPt(s);
    c.save(); c.translate(p[0], p[1]); c.rotate(p[2]); c.fillRect(-4.5, -4, 9, 8); c.restore();
  }
  fillRR(c, TR.xa, TR.cy - 13, L, 26, 8, LG(c, 'steel', 0, TR.cy - 13, 0, TR.cy + 13), '#23272d', 1.5);
  for (const x of [TR.xa, TR.xb]) {
    c.save(); c.translate(x, TR.cy); c.rotate((st.track || 0) / 34);
    c.fillStyle = '#c98a00';
    for (let i = 0; i < 12; i++) { c.rotate(Math.PI / 6); c.fillRect(-5, -36, 10, 8); }
    circ(c, 0, 0, 30); c.fillStyle = RG(c, 'hubY', 0, 0, 2, 30, -9, -9); c.fill();
    c.strokeStyle = '#9a6900'; c.lineWidth = 1.5; c.stroke();
    for (let i = 0; i < 5; i++) { c.rotate(Math.PI * 2 / 5); circ(c, 0, -17, 5.5); c.fillStyle = '#5c4300'; c.fill(); }
    circ(c, 0, 0, 7); c.fillStyle = '#3a3f46'; c.fill();
    c.restore();
  }
  for (const x of [-56, 16]) {
    c.save(); c.translate(x, TR.cy + 14); c.rotate((st.track || 0) / 20);
    circ(c, 0, 0, 20); c.fillStyle = RG(c, 'hub', 0, 0, 2, 20, -6, -6); c.fill();
    c.strokeStyle = '#59616b'; c.lineWidth = 1.2; c.stroke();
    c.fillStyle = '#59616b'; c.fillRect(-2, -15, 4, 30); circ(c, 0, 0, 5); c.fill();
    c.restore();
  }
  // 車体へつなぐ支柱（上のキノコ形スタッドを鍵穴に入れる）
  for (const x of [-73, 17]) {
    fillRR(c, x - 8, -112, 16, 52, 3, LG(c, 'steel', x - 8, 0, x + 8, 0), '#23272d', 1.4);
    screw(c, x, -70, 3.2);
  }
}
function eye2(c, st, x, y) {
  c.save(); c.translate(x, y);
  fillRR(c, -15, -17, 30, 34, 9, '#1b2530', '#0b1118', 2);
  const on = st.eyes || 0;
  if (on > 0) {
    glow(c, 0, 0, 36, 'rgba(255,236,170,A)', 0.5 * on);
    fillRR(c, -11, -13, 22, 26, 7, 'rgba(255,246,214,' + on + ')');
    fillRR(c, -5, -7, 10, 14, 4, 'rgba(255,255,255,' + on + ')');
  } else fillRR(c, -11, -13, 22, 26, 7, '#2b3a49');
  const bl = st.blink == null ? 1 : st.blink;
  if (bl < 1) { c.save(); rrect(c, -13, -15, 26, 30, 8); c.clip(); c.fillStyle = '#1b2530'; c.fillRect(-15, -17, 30, 34 * (1 - bl)); c.restore(); }
  c.restore();
}
function drawCab(c, st) {
  fillRR(c, 12, -294, 128, 146, 16, LG(c, 'yellow', 0, -294, 0, -148), '#9c6500', 2);
  rrect(c, 12, -294, 128, 146, 16); c.fillStyle = LG(c, 'shadeX', 12, 0, 140, 0); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.45)'; c.fillRect(28, -291, 96, 3);
  fillRR(c, 24, -282, 104, 66, 12, LG(c, 'glass', 0, -282, 0, -216), '#35597a', 2);
  eye2(c, st, 54, -249); eye2(c, st, 100, -249);
  c.save(); rrect(c, 24, -282, 104, 66, 12); c.clip();
  c.beginPath(); c.moveTo(30, -214); c.lineTo(66, -286); c.lineTo(80, -286); c.lineTo(44, -214); c.closePath();
  c.fillStyle = 'rgba(255,255,255,0.22)'; c.fill(); c.restore();
  // 黄黒しま
  c.save(); c.beginPath(); c.rect(14, -182, 124, 18); c.clip();
  c.fillStyle = '#ffcf1f'; c.fillRect(14, -182, 124, 18); c.fillStyle = '#22252a';
  for (let x = 0; x < 150; x += 20) { c.beginPath(); c.moveTo(x, -182); c.lineTo(x + 10, -182); c.lineTo(x - 8, -164); c.lineTo(x - 18, -164); c.closePath(); c.fill(); }
  c.restore();
  for (let i = 0; i < 3; i++) fillRR(c, 40 + i * 26, -205, 18, 12, 3, '#a86d00');
  for (const [x, y] of [[22, -284], [130, -284], [22, -158], [130, -158]]) rivet(c, x, y, 2.6, '#ffe48a');
  fillRR(c, 128, -238, 20, 12, 3, LG(c, 'steel', 0, -238, 0, -226), '#2b3037', 1);
  drawBeacon(c, st, 76, -298, 'domeG', 'rgba(110,255,120,A)');
}
function drawLift(c, st) {
  fillRR(c, 144, -350, 26, 344, 4, LG(c, 'steel', 144, 0, 170, 0), '#262b31', 1.6);
  fillRR(c, 151, -344, 12, 332, 3, '#3c434b');
  for (const y of [-350, -258, -150, -20]) fillRR(c, 141, y, 32, 9, 2, '#5d6670', '#2b3037', 1);
  // 油圧シリンダー
  const f = Math.min(st.fork, 150);
  fillRR(c, 153, -150 - f, 8, 124 + f, 3, LG(c, 'chrome', 153, 0, 161, 0));
  fillRR(c, 151, -40, 12, 30, 3, LG(c, 'steel', 151, 0, 163, 0), '#262b31', 1);
  c.save(); c.translate(0, -6 - st.fork);
  for (const x of [164, 176]) fillRR(c, x, -128, 6, 60, 2, '#4b525b');
  fillRR(c, 160, -132, 26, 8, 2, '#4b525b');
  fillRR(c, 160, -74, 24, 68, 3, LG(c, 'steel', 160, 0, 184, 0), '#20252a', 1.5);
  fillRR(c, 176, -68, 12, 68, 3, LG(c, 'steel', 176, 0, 188, 0), '#20252a', 1.2);
  rrect(c, 176, -13, 126, 13, 3); c.fillStyle = LG(c, 'steel', 0, -13, 0, 0); c.fill(); c.strokeStyle = '#20252a'; c.lineWidth = 1.2; c.stroke();
  c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(180, -12, 118, 2);
  screw(c, 170, -60, 3.5); screw(c, 170, -20, 3.5);
  c.restore();
}

const BAY_R = bayAt(-115, -60, 3), BAY_F = bayAt(115, -60, 4);
const same = polys => ({ plug: polys, sock: polys });
const ROBOTS = [
  {
    id: 'rover', kind: 'arm', paint: '#2f6fd6',
    st0: { sh: ARM_REST.sh, el: ARM_REST.el, claw: 0.4, fork: 0 },
    parts: [
      { id: 'frame', z: 3, needs: [], react: 'clank', draw: (c, st) => drawFrame1(c, st) },
      withJoint({ id: 'wheelR', z: 6, needs: ['frame'], react: 'spin', draw: (c, st) => drawWheel(c, st, -115, -60, 60, 'hub', BAY_R, 'lockR') },
        { pulse: [-115, -60], twist: { key: 'lockR', ang: Math.PI / 3 }, shapes: [{ host: 'frame', bay: { cx: -115, cy: -60, poly: BAY_R.poly }, plug: BAY_R.at, sock: BAY_R.at }] }),
      withJoint({ id: 'wheelF', z: 6, needs: ['frame'], react: 'spin', draw: (c, st) => drawWheel(c, st, 115, -60, 60, 'hub', BAY_F, 'lockF') },
        { pulse: [115, -60], twist: { key: 'lockF', ang: Math.PI / 4 }, shapes: [{ host: 'frame', bay: { cx: 115, cy: -60, poly: BAY_F.poly }, plug: BAY_F.at, sock: BAY_F.at }] }),
      withJoint({ id: 'motor', z: 4, needs: ['frame'], react: 'motor', draw: (c, st) => drawMotor(c, st, 0, 0) },
        { mat: '#c9d0d8', dir: [0, 1], shapes: [Object.assign({ host: 'frame' }, same([JS.claw(-160, -134, -1), JS.claw(-100, -134, 1)]))] }),
      withJoint({ id: 'battery', z: 4.5, needs: ['frame'], react: 'battery', draw: (c, st) => drawBattery(c, st, 0, 0) },
        { mat: '#2a2d31', dir: [0, 1], shapes: [Object.assign({ host: 'frame' }, same([JS.dove(-26, -134, 18, 34, 12)]))] }),
      withJoint({ id: 'cable', z: 7, needs: ['motor', 'battery'], react: 'power', draw: (c, st) => drawCable(c, st, [-60, -180, -66, -250, -150, -256, -150, -187]) },
        { mat: '#e9e6da', dir: [0, 1], shapes: [Object.assign({ host: 'battery' }, same([JS.pins(-60, -175)])), Object.assign({ host: 'motor' }, same([JS.pins(-150, -182)]))] }),
      withJoint({ id: 'arm', z: 8, needs: ['frame'], react: 'arm', draw: (c, st) => drawArm1(c, st) },
        { mat: '#c9d0d8', dir: [0, 1], shapes: [Object.assign({ host: 'frame' }, same([JS.saw(130, -134, 6, 6, 8)]))] }),
      withJoint({ id: 'body', z: 4.2, needs: ['wheelR', 'wheelF', 'cable', 'arm'], final: true, draw: (c, st) => drawBody1(c, st) },
        { mat: '#2f63c8', dir: [0, 1], shapes: [Object.assign({ host: 'frame' }, same([JS.jig(45, -134, 5.5, 10, 14), JS.jig(105, -134, 5.5, 10, 14)]))] }),
    ],
  },
  {
    id: 'lifter', kind: 'fork', paint: '#f2b705',
    st0: { sh: 0, el: 0, claw: 0, fork: 24 },
    parts: [
      { id: 'frame', z: 3, needs: [], react: 'clank', draw: (c, st) => drawFrame2(c, st) },
      withJoint({ id: 'track', z: 6, needs: ['frame'], react: 'track', draw: (c, st) => drawTrack(c, st) },
        { mat: '#6c7580', dir: [0, -1], pre: [12, 0], preMode: 'lock', shapes: [{ host: 'frame', plug: [JS.stud(-73, -112), JS.stud(17, -112)], sock: [JS.keyhole(-73, -112, 12), JS.keyhole(17, -112, 12)] }] }),
      withJoint({ id: 'motor', z: 4, needs: ['frame'], react: 'motor', draw: (c, st) => drawMotor(c, st, -6, -20) },
        { mat: '#c9d0d8', dir: [0, 1], shapes: [Object.assign({ host: 'frame' }, same([JS.claw(-166, -152, -1), JS.claw(-106, -152, 1)]))] }),
      withJoint({ id: 'battery', z: 4.5, needs: ['frame'], react: 'battery', draw: (c, st) => drawBattery(c, st, -12, -20) },
        { mat: '#2a2d31', dir: [0, 1], shapes: [Object.assign({ host: 'frame' }, same([JS.dove(-38, -152, 18, 34, 12)]))] }),
      withJoint({ id: 'cable', z: 7, needs: ['motor', 'battery'], react: 'power', draw: (c, st) => drawCable(c, st, [-72, -200, -78, -270, -156, -276, -156, -207]) },
        { mat: '#e9e6da', dir: [0, 1], shapes: [Object.assign({ host: 'battery' }, same([JS.pins(-72, -195)])), Object.assign({ host: 'motor' }, same([JS.pins(-156, -202)]))] }),
      withJoint({ id: 'lift', z: 8, needs: ['frame'], react: 'lift', draw: (c, st) => drawLift(c, st) },
        { mat: '#5d6670', dir: [-1, 0], pre: [30, 0], preMode: 'push', shapes: [Object.assign({ host: 'frame' }, same([JS.arrowL(146, -128)]))] }),
      withJoint({ id: 'body', z: 4.2, needs: ['track', 'cable', 'lift'], final: true, draw: (c, st) => drawCab(c, st) },
        { mat: '#e09e00', dir: [0, 1], shapes: [Object.assign({ host: 'frame' }, same(JS.comb(-152, [[20, 32], [44, 50], [62, 82], [96, 104], [116, 128]], 10)))] }),
    ],
  },
];

// 部品の外形（バウンディングボックス）を実際に描いて自動計測する
function measureParts() {
  const cv = document.createElement('canvas'); cv.width = 900; cv.height = 700;
  const c = cv.getContext('2d', { willReadFrequently: true });
  for (const R of ROBOTS) {
    const st = newState(R);
    for (const p of R.parts) {
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 900, 700);
      c.setTransform(1, 0, 0, 1, 450, 600); p.draw(c, st);
      const d = c.getImageData(0, 0, 900, 700).data;
      let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (let y = 0; y < 700; y += 2) for (let x = 0; x < 900; x += 2) {
        if (d[(y * 900 + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      }
      p.bb = [x0 - 452, y0 - 602, x1 - 448, y1 - 598];
      p.cx = (p.bb[0] + p.bb[2]) / 2; p.cy = (p.bb[1] + p.bb[3]) / 2;
      p.m = Math.sqrt((p.bb[2] - p.bb[0]) * (p.bb[3] - p.bb[1]));
    }
    const all = R.parts.reduce((a, p) => [Math.min(a[0], p.bb[0]), Math.min(a[1], p.bb[1]), Math.max(a[2], p.bb[2]), Math.max(a[3], p.bb[3])], [1e9, 1e9, -1e9, -1e9]);
    R.bb = all;
    const ms = R.parts.filter(p => !p.final).map(p => p.m), lo = Math.min(...ms), hi = Math.max(...ms);
    for (const p of R.parts) p.k = p.final ? 1 : 0.18 + 0.57 * (p.m - lo) / (hi - lo);
  }
}
function newState(R) {
  return Object.assign({ t: 0, wheel: 0, track: 0, shake: 0, power: false, shine: 0, flow: 0, eyes: 0, blink: 1, beacon: 0, beaconOn: false, spin: 0 }, R.st0);
}
