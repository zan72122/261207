// 格子布の PBD。X: Float64Array(nu*nv*3)、行 j=丈方向、列 i=周方向
export function sim({ nu, nv, closed, X, lu, lv, pin, collide, steps, iters, g = 9.8, damp = .97, bend = .1, shear = .3, press = 0, fr = .3, dt = 1 / 60, wind = null, onStep }) {
  const P = Float64Array.from(X), N = nu * nv, W = new Uint8Array(N); for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) W[j * nu + i] = pin(i, j) ? 0 : 1;
  const out = [0, 0, 0, 0]; const UM = closed ? nu : nu - 1; const wrap = closed ? (i) => i >= nu ? i - nu : i : (i) => i;
  const con = (a, b, L, k) => { const wa = W[a], wb = W[b]; if (!(wa + wb)) return; a *= 3; b *= 3; const x = X[b] - X[a], y = X[b + 1] - X[a + 1], z = X[b + 2] - X[a + 2]; const l = Math.sqrt(x * x + y * y + z * z) || 1e-9; const f = (l - L) / l * k / (wa + wb); if (wa) { X[a] += x * f; X[a + 1] += y * f; X[a + 2] += z * f; } if (wb) { X[b] -= x * f; X[b + 1] -= y * f; X[b + 2] -= z * f; } };
  const conMin = (a, b, L, k) => { const wa = W[a], wb = W[b]; if (!(wa + wb)) return; a *= 3; b *= 3; const x = X[b] - X[a], y = X[b + 1] - X[a + 1], z = X[b + 2] - X[a + 2]; const l = Math.sqrt(x * x + y * y + z * z) || 1e-9; if (l >= L) return; const f = (l - L) / l * k / (wa + wb); if (wa) { X[a] += x * f; X[a + 1] += y * f; X[a + 2] += z * f; } if (wb) { X[b] -= x * f; X[b + 1] -= y * f; X[b + 2] -= z * f; } };
  for (let s = 0; s < steps; s++) {
    for (let n = 0; n < N; n++) { if (!W[n]) continue; const k = n * 3; for (let c = 0; c < 3; c++) { const v = (X[k + c] - P[k + c]) * damp; P[k + c] = X[k + c]; X[k + c] += Math.max(-.02, Math.min(.02, v)); } X[k + 1] -= g * dt * dt; }
    if (press) for (let j = 0; j < nv - 1; j++) for (let i = 0; i < UM; i++) { const a = (j * nu + i) * 3, b = (j * nu + wrap(i + 1)) * 3, c = ((j + 1) * nu + i) * 3; const ux = X[b] - X[a], uy = X[b + 1] - X[a + 1], uz = X[b + 2] - X[a + 2], vx = X[c] - X[a], vy = X[c + 1] - X[a + 1], vz = X[c + 2] - X[a + 2]; let x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx; const l = Math.hypot(x, y, z) || 1; const f = press * dt * dt / l; for (const k of [a, b, c]) if (W[k / 3]) { X[k] += x * f; X[k + 1] += y * f; X[k + 2] += z * f; } }
    for (let it = 0; it < iters; it++) {
      for (let j = 0; j < nv; j++) { const L = lu(j), r = j * nu; for (let i = 0; i < UM; i++) con(r + i, r + wrap(i + 1), L, .95); if (it % 2 === 0) for (let i = 0; i < (closed ? nu : nu - 2); i++) conMin(r + i, r + wrap(i + 2), L * 2 * .93, bend); }
      for (let j = 0; j < nv - 1; j++) { const r = j * nu; for (let i = 0; i < nu; i++) con(r + i, r + nu + i, lv(i, j), .95); if (it % 2 === 0 && j < nv - 2) for (let i = 0; i < nu; i++) conMin(r + i, r + 2 * nu + i, lv(i, j) * 2 * .96, bend); }
      if (shear) for (let j = 0; j < nv - 1; j++) { const r = j * nu, a = (lu(j) + lu(j + 1)) / 2; for (let i = 0; i < UM; i++) { const l = lv(i, j), D = Math.sqrt(a * a + l * l); con(r + i, r + nu + wrap(i + 1), D, shear); con(r + wrap(i + 1), r + nu + i, D, shear); } }
      for (let n = 0; n < N; n++) { if (!W[n]) continue; const k = n * 3; if (collide(X[k], X[k + 1], X[k + 2], out, n)) { const e = out[3]; X[k] += out[0] * e; X[k + 1] += out[1] * e; X[k + 2] += out[2] * e; if (it === iters - 1) { for (let c = 0; c < 3; c++) P[k + c] += (X[k + c] - P[k + c]) * fr; } } }
    }
    onStep && onStep(s, X);
  }
  return X;
}
const cr = (a, b, c, d, t) => b + .5 * t * (c - a + t * (2 * a - 5 * b + 4 * c - d + t * (3 * (b - c) + d - a)));
export function upsample(X, nu, nv, closed, nu2, nv2) { const Y = new Float64Array(nu2 * nv2 * 3); const I = (i) => closed ? (i + nu) % nu : Math.max(0, Math.min(nu - 1, i)), J = (j) => Math.max(0, Math.min(nv - 1, j)); for (let j = 0; j < nv2; j++) for (let i = 0; i < nu2; i++) { const fu = closed ? i / nu2 * nu : i / (nu2 - 1) * (nu - 1), fv = j / (nv2 - 1) * (nv - 1); const iu = Math.floor(fu), iv = Math.min(nv - 2, Math.floor(fv)), tu = fu - iu, tv = fv - iv; for (let c = 0; c < 3; c++) { const r = []; for (let b = -1; b <= 2; b++) { const o = J(iv + b) * nu; r.push(cr(X[(o + I(iu - 1)) * 3 + c], X[(o + I(iu)) * 3 + c], X[(o + I(iu + 1)) * 3 + c], X[(o + I(iu + 2)) * 3 + c], tu)); } Y[(j * nu2 + i) * 3 + c] = cr(r[0], r[1], r[2], r[3], tv); } } return Y; }
// 格子 → メッシュ(法線・接線(丈方向)・uv[m])
export function gridMesh(X, nu, nv, closed, luF, lvM, flip = false) {
  const cu = closed ? nu + 1 : nu; const n = cu * nv, pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), tan = new Float32Array(n * 3), uv = new Float32Array(n * 2); const at = (i, j, c) => X[((Math.max(0, Math.min(nv - 1, j))) * nu + (closed ? (i + nu) % nu : Math.max(0, Math.min(nu - 1, i)))) * 3 + c];
  for (let j = 0; j < nv; j++) for (let i = 0; i < cu; i++) { const k = j * cu + i; const du = [0, 1, 2].map(c => at(i + 1, j, c) - at(i - 1, j, c)), dv = [0, 1, 2].map(c => at(i, j + 1, c) - at(i, j - 1, c)); let x = du[1] * dv[2] - du[2] * dv[1], y = du[2] * dv[0] - du[0] * dv[2], z = du[0] * dv[1] - du[1] * dv[0]; let l = (flip ? -1 : 1) / (Math.hypot(x, y, z) || 1); nor[k * 3] = x * l; nor[k * 3 + 1] = y * l; nor[k * 3 + 2] = z * l; l = 1 / (Math.hypot(...dv) || 1); for (let c = 0; c < 3; c++) { pos[k * 3 + c] = at(i, j, c); tan[k * 3 + c] = dv[c] * l; } uv[k * 2] = i * luF; uv[k * 2 + 1] = j * lvM; }
  const idx = new Uint32Array((cu - 1) * (nv - 1) * 6); let q = 0; for (let j = 0; j < nv - 1; j++) for (let i = 0; i < cu - 1; i++) { const a = j * cu + i, b = a + 1, c = a + cu, d = c + 1; if (flip) idx.set([a, b, c, b, d, c], q); else idx.set([a, c, b, b, c, d].reverse(), q); q += 6; }
  return { pos, nor, tan, uv, idx, nu: cu, nv };
}
