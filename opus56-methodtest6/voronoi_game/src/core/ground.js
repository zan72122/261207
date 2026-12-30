// 地面。高さの関数を格子に写し取り、見た目の網目と物理が「まったく同じ面」を使う
export function makeGround(fn, half = 18, n = 180) {
  const m = n + 1, H = new Float32Array(m * m), s = (half * 2) / n;
  for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) H[j * m + i] = fn(-half + i * s, -half + j * s);
  const h = (x, z) => {
    let u = (x + half) / s, v = (z + half) / s;
    u = u < 0 ? 0 : u > n - 1e-3 ? n - 1e-3 : u; v = v < 0 ? 0 : v > n - 1e-3 ? n - 1e-3 : v;
    const i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * m + i, p = H[k], q = H[k + 1], r = H[k + m], t = H[k + m + 1];
    return a + b < 1 ? p + (q - p) * a + (r - p) * b : t + (r - t) * (1 - a) + (q - t) * (1 - b);
  };
  const nrm = (x, z, o) => {
    const e = s, dx = h(x + e, z) - h(x - e, z), dz = h(x, z + e) - h(x, z - e), l = Math.sqrt(dx * dx + 4 * e * e + dz * dz);
    o[0] = -dx / l; o[1] = (2 * e) / l; o[2] = -dz / l; return o;
  };
  // 網目（position, normal, index）
  const mesh = () => {
    const p = new Float32Array(m * m * 3), N = new Float32Array(m * m * 3), I = new Uint32Array(n * n * 6), o = [0, 0, 0];
    for (let j = 0, k = 0; j < m; j++) for (let i = 0; i < m; i++, k += 3) { const x = -half + i * s, z = -half + j * s; p[k] = x; p[k + 1] = H[j * m + i]; p[k + 2] = z; nrm(x, z, o); N[k] = o[0]; N[k + 1] = o[1]; N[k + 2] = o[2]; }
    for (let j = 0, k = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * m + i; I[k++] = a; I[k++] = a + m; I[k++] = a + 1; I[k++] = a + 1; I[k++] = a + m; I[k++] = a + m + 1; }
    return { p, n: N, i: I };
  };
  return { h, n: nrm, mesh, H, m, half, s };
}
