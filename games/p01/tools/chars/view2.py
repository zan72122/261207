import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, creatures as K
from PIL import Image
# 簡易な見た目確認（ソフトウェア描画：点群ではなく面のZバッファ）
def draw(d, yaw, pitch, W=420):
    R = K.rotX(pitch)@K.rotY(yaw); V = d['V']@R.T; N = d['N']@R.T; s = W*.46/np.abs(V[:, :2]).max(); P = V*s+W/2; T = d['T']; im = np.full((W, W, 3), .55); zb = np.full((W, W), -1e9); l = np.array([.4, .75, .55]); l /= np.linalg.norm(l); sh = np.clip(N@l*.5+.5, 0, 1)[:, None]*d['C'][:, :3]*1.25
    for t in T:
        p = P[t]; x0, y0 = np.floor(p[:, :2].min(0)).astype(int); x1, y1 = np.ceil(p[:, :2].max(0)).astype(int); a = (p[1, 0]-p[0, 0])*(p[2, 1]-p[0, 1])-(p[2, 0]-p[0, 0])*(p[1, 1]-p[0, 1])
        if abs(a) < 1e-9: continue
        X, Y = np.meshgrid(np.arange(max(x0, 0), min(x1+1, W)), np.arange(max(y0, 0), min(y1+1, W))); b = ((X-p[0, 0])*(p[2, 1]-p[0, 1])-(p[2, 0]-p[0, 0])*(Y-p[0, 1]))/a; c = ((p[1, 0]-p[0, 0])*(Y-p[0, 1])-(X-p[0, 0])*(p[1, 1]-p[0, 1]))/a; w = 1-b-c; m = (b >= -.01) & (c >= -.01) & (w >= -.01); z = w*p[0, 2]+b*p[1, 2]+c*p[2, 2]; m &= z > zb[Y, X]; yy, xx = Y[m], X[m]; zb[yy, xx] = z[m]; im[yy, xx] = (w[..., None]*sh[t[0]]+b[..., None]*sh[t[1]]+c[..., None]*sh[t[2]])[m]
    return (np.clip(im[::-1], 0, 1)**(1/2.2)*255).astype(np.uint8)
D = K.all_(); rows = []
for k, d in D.items(): print(k, len(d['T'])); rows.append(np.concatenate([draw(d, .6, .25), draw(d, 1.57 if k != 'poco' else 0, .1)], 0))
Image.fromarray(np.concatenate(rows, 1)).save(sys.argv[1])
