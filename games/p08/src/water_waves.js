// Tileable wave slopes (RGBA half float with its own mip chain): r,g = slope x,z   b = slope^2   a = height.
// The mips keep the second moment, so the shader knows how much roughness was lost by minification.
import * as THREE from 'three';
function fft(re, im, n, off, st) {                       // in-place radix-2 (inverse), n = power of two
  for (let i = 1, j = 0; i < n; i++) { let b = n >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { const a = off + i * st, c = off + j * st; let t = re[a]; re[a] = re[c]; re[c] = t; t = im[a]; im[a] = im[c]; im[c] = t; } }
  for (let len = 2; len <= n; len <<= 1) { const h = len >> 1, w = 2 * Math.PI / len; for (let k = 0; k < h; k++) { const c = Math.cos(w * k), s = Math.sin(w * k); for (let i = k; i < n; i += len) { const a = off + i * st, b = a + h * st, x = re[b] * c - im[b] * s, y = re[b] * s + im[b] * c; re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y; } } }
}
function ifft2(re, im, n) { for (let i = 0; i < n; i++) fft(re, im, n, i * n, 1); for (let i = 0; i < n; i++) fft(re, im, n, i, n); return re; }
export function waveTexture(n = 256, seed = 7) {
  let s = seed >>> 0; const rnd = () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t ^= t + Math.imul(t ^ (t >>> 7), 61 | t); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const gs = () => Math.sqrt(-2 * Math.log(rnd() + 1e-9)) * Math.cos(6.2831853 * rnd()), N = n * n, A = () => new Float64Array(N);
  const xr = A(), xi = A(), zr = A(), zi = A(), hr = A(), hi = A();
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const kx = i < n / 2 ? i : i - n, kz = j < n / 2 ? j : j - n, k = Math.hypot(kx, kz); if (k < 2.5 || k > n * .30) continue;
    const c = kz / k, dir = .22 + .78 * c * c, lo = 1 - Math.exp(-((k / 4) ** 3)), am = lo * Math.exp(-((k / (n * .2)) ** 2)) * Math.sqrt(dir) * Math.pow(k, -2.12), a = gs() * am, b = gs() * am, q = j * n + i;
    hr[q] = a; hi[q] = b; xr[q] = -kx * b; xi[q] = kx * a; zr[q] = -kz * b; zi[q] = kz * a;
  }
  ifft2(hr, hi, n); ifft2(xr, xi, n); ifft2(zr, zi, n);
  let v = 0, hv = 0; for (let q = 0; q < N; q++) { v += xr[q] ** 2 + zr[q] ** 2; hv += hr[q] ** 2; } v = 1 / Math.sqrt(v / N); hv = 1 / Math.sqrt(hv / N);
  let lv = new Float32Array(N * 4); for (let q = 0; q < N; q++) { const h = hr[q] * hv, k = v * (1 + .32 * Math.max(-1.5, Math.min(2.2, h))), x = xr[q] * k, z = zr[q] * k; lv.set([x, z, x * x + z * z, h], q * 4); }   // crests are sharper than troughs
  const mips = [], half = a => { const o = new Uint16Array(a.length); for (let i = 0; i < a.length; i++) o[i] = THREE.DataUtils.toHalfFloat(a[i]); return o; };
  for (let m = n; ; m >>= 1) { mips.push({ data: half(lv), width: m, height: m }); if (m === 1) break; const h = m >> 1, o = new Float32Array(h * h * 4); for (let j = 0; j < h; j++) for (let i = 0; i < h; i++) for (let c = 0; c < 4; c++) o[(j * h + i) * 4 + c] = (lv[((2 * j) * m + 2 * i) * 4 + c] + lv[((2 * j) * m + 2 * i + 1) * 4 + c] + lv[((2 * j + 1) * m + 2 * i) * 4 + c] + lv[((2 * j + 1) * m + 2 * i + 1) * 4 + c]) * .25; lv = o; }
  const t = new THREE.DataTexture(mips[0].data, n, n, THREE.RGBAFormat, THREE.HalfFloatType); t.mipmaps = mips; t.generateMipmaps = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; t.needsUpdate = true; return t;
}
