"""足を置く高さの地図（5 cm きざみ）。上から見た面の高さ h5.npz を、広い面（床・段・縁石）と細い物（鎖・玉・小さな貝）に分け、1 cm の整数にして短くたたむ → $W2TMP/glb/foot.json"""
import os, json, base64; import numpy as np; from scipy.ndimage import minimum_filter, maximum_filter, median_filter
TMP = os.environ.get('W2TMP', '/tmp/claude-0/s/082130935698/scratchpad/w2'); q = np.load(f'{TMP}/h5.npz'); y = np.where(q['y'] < -50, -9., q['y']).astype(float); xs, zs = q['xs'], q['zs']; D = np.array([[0, 1, 0], [1, 1, 1], [0, 1, 0]], bool)
lo = median_filter(y, footprint=D); op = maximum_filter(minimum_filter(lo, footprint=D), footprint=D); thin = np.clip(y - op, 0, 9)
h = np.clip(np.round((op + 1.0) / .01), 0, 199).astype(np.uint8); h[op < -.95] = 0; t = np.clip(np.round(thin / .04), 0, 15).astype(np.uint8); t[thin < .07] = 0
def pack(a):      # 縦の差分 → （0 の連なり, 値）の可変長
    a = a.astype(int); d = np.diff(a, axis=1, prepend=0).ravel(); o = bytearray(); z = 0
    def vi(v):
        while v > 127: o.append(v & 127 | 128); v >>= 7
        o.append(v)
    for v in d:
        if v == 0: z += 1
        else: vi(z); z = 0; vi(v * 2 if v > 0 else -v * 2 - 1)
    vi(z); return bytes(o)
# 旧版で姫が行けた範囲＋1 m だけを残す（ほかは 0＝床なし）
N = np.load(f'{TMP}/reach.npz')['ok']; from scipy.ndimage import binary_dilation; m = binary_dilation(N, iterations=5); ix = np.clip(np.round((xs - xs[0]) / .2).astype(int), 0, m.shape[0] - 1); iz = np.clip(np.round((zs - zs[0]) / .2).astype(int), 0, m.shape[1] - 1); m = m[np.ix_(ix, iz)]; t[~m] = 0
# 平らな所の 1 cm のちらつきをならして縮める
s = median_filter(h, size=3); h = np.where(np.abs(h.astype(int) - s) <= 1, s, h).astype(int); r = np.round(h / 2) * 2; flat = maximum_filter(h, 5) - minimum_filter(h, 5) <= 1; h = np.where(flat, h, r).clip(0, 199).astype(np.uint8); h[~m] = 0; A, B = pack(h), pack(t); json.dump(dict(x0=float(xs[0]), z0=float(zs[0]), st=.05, nx=len(xs), nz=len(zs), h=base64.b64encode(A).decode(), t=base64.b64encode(B).decode()), open(f'{TMP}/glb/foot.json', 'w')); print(h.shape, len(A), len(B), '細い物', (t > 0).mean().round(3), '段', (h[:, 1:].astype(int) - h[:, :-1]).__abs__().__gt__(10).mean().round(4))
