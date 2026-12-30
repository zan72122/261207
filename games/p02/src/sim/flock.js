// 鳥の群れ（Boids）。ゲーム本体と計測ページ（bench/）が同じこのファイルを使う。
// three.js には依存しない。位置と速度は SoA の Float32Array。
//
// 近傍探索は 2 通り：
//   'hash'  … 空間ハッシュ（毎フレーム計数ソートで作り直し、27 セルを見る）
//   'brute' … 総当たり（比較用）
//
// 個体の状態：
//   ROAM      … 自由飛行。群れの力 + 自分の群れの錨への弱い引力
//   APPROACH  … 到着位置へ向かう。近づくほど群れの力を弱め、到着の力を強める
//   LANDED    … 到着位置に止まっている。力の計算からもハッシュからも外れる（ゲームの設計）

export const ROAM = 0, APPROACH = 1, LANDED = 2;

export class Flock {
  constructor(cap, opt = {}) {
    this.cap = cap;
    this.n = 0;
    this.cell = opt.cell ?? 1.0;          // = 知覚半径。セルの一辺もこれ
    this.sepR = opt.sepR ?? 0.42;         // これより近いと離れる
    this.maxSpeed = opt.maxSpeed ?? 5.2;
    this.minSpeed = opt.minSpeed ?? 2.2;
    this.maxForce = opt.maxForce ?? 14;
    this.wSep = opt.wSep ?? 9;
    this.wAli = opt.wAli ?? 1.6;
    this.wCoh = opt.wCoh ?? 1.0;
    this.wGoal = opt.wGoal ?? 2.4;
    this.search = opt.search ?? 'hash';
    this.neighborCap = opt.neighborCap ?? 0; // 0 = 上限なし
    this.landing = opt.landing ?? true;      // false なら到着しても力の計算に残る（計測用）
    this.landR = opt.landR ?? 0.09;

    const f = () => new Float32Array(cap);
    this.px = f(); this.py = f(); this.pz = f();
    this.vx = f(); this.vy = f(); this.vz = f();
    this.ax = f(); this.ay = f(); this.az = f();
    this.tx = f(); this.ty = f(); this.tz = f(); // 目標
    this.loose = f();                             // 目標からこの距離までは引っぱらない（自由飛行の錨）
    this.state = new Uint8Array(cap);
    this.group = new Uint8Array(cap);
    this.timer = f();                             // 状態に入ってからの秒

    // ハッシュ表。個体数の 2 倍以上の 2 のべき
    let b = 256; while (b < cap * 2) b <<= 1;
    this.mask = b - 1;
    this.start = new Int32Array(b + 1);
    this.slotOf = new Int32Array(cap);
    this.cx = new Int32Array(cap); this.cy = new Int32Array(cap); this.cz = new Int32Array(cap);
    // 並べ替えた写し（セル順に連続して読めるように）
    this.sx = f(); this.sy = f(); this.sz = f();
    this.sux = f(); this.suy = f(); this.suz = f();
    this.scx = new Int32Array(cap); this.scy = new Int32Array(cap); this.scz = new Int32Array(cap);
    this.sid = new Int32Array(cap);
    this.seen = new Int32Array(27);

    this.pairs = 0;     // 直近のステップで距離を調べた組の数
    this.active = 0;    // 直近のステップで力を計算した個体の数
    this.onLand = null; // (i) => void
  }

  add(x, y, z, group = 0) {
    if (this.n >= this.cap) return -1;
    const i = this.n++;
    this.px[i] = x; this.py[i] = y; this.pz[i] = z;
    const a = i * 2.399963;
    this.vx[i] = Math.cos(a) * 3; this.vy[i] = 0; this.vz[i] = Math.sin(a) * 3;
    this.state[i] = ROAM; this.group[i] = group; this.timer[i] = 0; this.loose[i] = 6;
    this.tx[i] = x; this.ty[i] = y; this.tz[i] = z;
    return i;
  }
  roam(i, x, y, z, loose) {
    this.tx[i] = x; this.ty[i] = y; this.tz[i] = z; this.loose[i] = loose;
    if (this.state[i] !== ROAM) { this.state[i] = ROAM; this.timer[i] = 0; }
  }
  goTo(i, x, y, z) {
    this.tx[i] = x; this.ty[i] = y; this.tz[i] = z; this.loose[i] = 0;
    this.state[i] = APPROACH; this.timer[i] = 0;
  }
  takeOff(i, ux, uy, uz) {
    this.vx[i] = ux; this.vy[i] = uy; this.vz[i] = uz;
    this.state[i] = ROAM; this.timer[i] = 0;
  }

  step(dt) {
    const h = dt > 0.05 ? 0.05 : dt;
    if (this.search === 'brute') this._forcesBrute(); else { this._build(); this._forcesHash(); }
    this._integrate(h);
  }

  // ---- 空間ハッシュを作る。O(N) ------------------------------------------------------------
  _build() {
    const { n, mask, start, slotOf, cx, cy, cz, px, py, pz, state } = this;
    const inv = 1 / this.cell;
    start.fill(0);
    let m = 0;
    for (let i = 0; i < n; i++) {
      if (state[i] === LANDED) { slotOf[i] = -1; continue; }
      const x = Math.floor(px[i] * inv), y = Math.floor(py[i] * inv), z = Math.floor(pz[i] * inv);
      cx[i] = x; cy[i] = y; cz[i] = z;
      const s = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)) & mask;
      slotOf[i] = s; start[s + 1]++; m++;
    }
    for (let s = 0; s <= mask; s++) start[s + 1] += start[s];
    const { sx, sy, sz, sux, suy, suz, scx, scy, scz, sid, vx, vy, vz } = this;
    // start を書き込み位置として使い、最後に 1 つずらして戻す
    for (let i = 0; i < n; i++) {
      const s = slotOf[i]; if (s < 0) continue;
      const k = start[s]++;
      sx[k] = px[i]; sy[k] = py[i]; sz[k] = pz[i];
      sux[k] = vx[i]; suy[k] = vy[i]; suz[k] = vz[i];
      scx[k] = cx[i]; scy[k] = cy[i]; scz[k] = cz[i];
      sid[k] = i;
    }
    for (let s = mask; s > 0; s--) start[s] = start[s - 1];
    start[0] = 0;
    this.active = m;
  }

  _forcesHash() {
    const { active, mask, start, sx, sy, sz, sux, suy, suz, scx, scy, scz, sid, ax, ay, az, seen } = this;
    const R2 = this.cell * this.cell, S2 = this.sepR * this.sepR, invS = 1 / this.sepR;
    const { wSep, wAli, wCoh } = this;
    const cap = this.neighborCap || 1e9;
    let pairs = 0;
    for (let k = 0; k < active; k++) {
      const x = sx[k], y = sy[k], z = sz[k], X = scx[k], Y = scy[k], Z = scz[k];
      let nn = 0, sepx = 0, sepy = 0, sepz = 0, mvx = 0, mvy = 0, mvz = 0, mx = 0, my = 0, mz = 0;
      let q = 0;
      search:
      for (let c = 0; c < 27; c++) {
        // 自分のセルから見る（上限つきのとき近い順に近づけるため）
        const o = ORDER[c];
        const X2 = X + OX[o], Y2 = Y + OY[o], Z2 = Z + OZ[o];
        const s = (Math.imul(X2, 73856093) ^ Math.imul(Y2, 19349663) ^ Math.imul(Z2, 83492791)) & mask;
        const e = start[s + 1];
        let j = start[s];
        if (j === e) continue;
        // 別のセルが同じ表の位置に落ちることがあるので、セル座標で確かめる
        for (; j < e; j++) {
          pairs++;
          if (scx[j] !== X2 || scy[j] !== Y2 || scz[j] !== Z2 || j === k) continue;
          const dx = sx[j] - x, dy = sy[j] - y, dz = sz[j] - z;
          const d2 = dx * dx + dy * dy + dz * dz;
          if (d2 >= R2) continue;
          nn++;
          mvx += sux[j]; mvy += suy[j]; mvz += suz[j];
          mx += dx; my += dy; mz += dz;
          if (d2 < S2) {
            const d = Math.sqrt(d2) + 1e-4, w = (1 - d * invS) / d;
            sepx -= dx * w; sepy -= dy * w; sepz -= dz * w;
          }
          if (++q >= cap) break search;
        }
      }
      const i = sid[k];
      if (nn > 0) {
        const r = 1 / nn;
        ax[i] = sepx * wSep + (mvx * r - sux[k]) * wAli + mx * r * wCoh;
        ay[i] = sepy * wSep + (mvy * r - suy[k]) * wAli + my * r * wCoh;
        az[i] = sepz * wSep + (mvz * r - suz[k]) * wAli + mz * r * wCoh;
      } else { ax[i] = 0; ay[i] = 0; az[i] = 0; }
    }
    this.pairs = pairs;
  }

  _forcesBrute() {
    const { n, px, py, pz, vx, vy, vz, ax, ay, az, state } = this;
    const R2 = this.cell * this.cell, S2 = this.sepR * this.sepR, invS = 1 / this.sepR;
    const { wSep, wAli, wCoh } = this;
    let pairs = 0, active = 0;
    for (let i = 0; i < n; i++) {
      if (state[i] === LANDED) continue;
      active++;
      const x = px[i], y = py[i], z = pz[i];
      let nn = 0, sepx = 0, sepy = 0, sepz = 0, mvx = 0, mvy = 0, mvz = 0, mx = 0, my = 0, mz = 0;
      for (let j = 0; j < n; j++) {
        if (j === i || state[j] === LANDED) continue;
        pairs++;
        const dx = px[j] - x, dy = py[j] - y, dz = pz[j] - z;
        const d2 = dx * dx + dy * dy + dz * dz;
        if (d2 >= R2) continue;
        nn++;
        mvx += vx[j]; mvy += vy[j]; mvz += vz[j];
        mx += dx; my += dy; mz += dz;
        if (d2 < S2) {
          const d = Math.sqrt(d2) + 1e-4, w = (1 - d * invS) / d;
          sepx -= dx * w; sepy -= dy * w; sepz -= dz * w;
        }
      }
      if (nn > 0) {
        const r = 1 / nn;
        ax[i] = sepx * wSep + (mvx * r - vx[i]) * wAli + mx * r * wCoh;
        ay[i] = sepy * wSep + (mvy * r - vy[i]) * wAli + my * r * wCoh;
        az[i] = sepz * wSep + (mvz * r - vz[i]) * wAli + mz * r * wCoh;
      } else { ax[i] = 0; ay[i] = 0; az[i] = 0; }
    }
    this.pairs = pairs; this.active = active;
  }

  _integrate(h) {
    const { n, px, py, pz, vx, vy, vz, ax, ay, az, tx, ty, tz, state, loose, timer } = this;
    const { maxSpeed, minSpeed, maxForce, wGoal, landing, landR } = this;
    for (let i = 0; i < n; i++) {
      timer[i] += h;
      const st = state[i];
      if (st === LANDED) continue;
      const gx = tx[i] - px[i], gy = ty[i] - py[i], gz = tz[i] - pz[i];
      const d = Math.sqrt(gx * gx + gy * gy + gz * gz) + 1e-5;
      let fx, fy, fz, vmax = maxSpeed, vmin = minSpeed;
      if (st === APPROACH) {
        // 到着：近づくほど遅く、群れの力より到着の力を優先
        const near = d < 3 ? d / 3 : 1;
        const want = maxSpeed * Math.max(0.10, Math.sqrt(near));
        const k = want / d, soc = 0.15 + 0.85 * near;
        const stiff = 3.2 + (1 - near) * 7;
        fx = ax[i] * soc + (gx * k - vx[i]) * stiff;
        fy = ay[i] * soc + (gy * k - vy[i]) * stiff;
        fz = az[i] * soc + (gz * k - vz[i]) * stiff;
        vmin = 0;
        if (d < landR && landing) {
          state[i] = LANDED; timer[i] = 0;
          px[i] = tx[i]; py[i] = ty[i]; pz[i] = tz[i];
          vx[i] *= 0.01; vy[i] = 0; vz[i] *= 0.01;
          if (this.onLand) this.onLand(i);
          continue;
        }
      } else {
        const over = d - loose[i];
        const g = over > 0 ? wGoal * Math.min(1.8, over * 0.35) / d : 0;
        fx = ax[i] + gx * g; fy = ay[i] + gy * g * 1.5; fz = az[i] + gz * g;
        // 錨のまわりをゆるく回る
        const w = 0.55 * wGoal / (Math.sqrt(gx * gx + gz * gz) + 0.5);
        fx += -gz * w; fz += gx * w;
        fy -= vy[i] * 0.5;
      }
      const f2 = fx * fx + fy * fy + fz * fz;
      const mf = st === APPROACH ? maxForce * 2.5 : maxForce;
      if (f2 > mf * mf) { const s = mf / Math.sqrt(f2); fx *= s; fy *= s; fz *= s; }
      let ux = vx[i] + fx * h, uy = vy[i] + fy * h, uz = vz[i] + fz * h;
      const sp = Math.sqrt(ux * ux + uy * uy + uz * uz) + 1e-6;
      const c = sp > vmax ? vmax / sp : sp < vmin ? vmin / sp : 1;
      ux *= c; uy *= c; uz *= c;
      vx[i] = ux; vy[i] = uy; vz[i] = uz;
      px[i] += ux * h; py[i] += uy * h; pz[i] += uz * h;
    }
  }
}

const OX = new Int32Array(27), OY = new Int32Array(27), OZ = new Int32Array(27);
{ let k = 0; for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) { OX[k] = x; OY[k] = y; OZ[k] = z; k++; } }
const ORDER = Int32Array.from([...Array(27).keys()].sort((a, b) =>
  (Math.abs(OX[a]) + Math.abs(OY[a]) + Math.abs(OZ[a])) - (Math.abs(OX[b]) + Math.abs(OY[b]) + Math.abs(OZ[b]))));

// ---- 到着位置 -----------------------------------------------------------------------------------

// ひまわり配置。count 羽が gap メートル間隔でちょうど収まる円盤を、中心 hole を空けて敷く。
// どこでも密度が 1/(0.866*gap^2) で頭打ちになる、というのがこの設計の要点。
export function sunflower(count, gap, hole = 0) {
  const out = new Float32Array(count * 2), c = gap * 0.93 / Math.sqrt(Math.PI);
  const k0 = (hole / c) * (hole / c);
  for (let k = 0; k < count; k++) {
    const r = c * Math.sqrt(k0 + k + 0.5), a = k * 2.399963229728653;
    out[k * 2] = Math.cos(a) * r; out[k * 2 + 1] = Math.sin(a) * r;
  }
  return out;
}
