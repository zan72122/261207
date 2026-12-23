"""解剖領域（唇・瞼・耳・爪…）を、基準メッシュの頂点重みとして一度だけ取り出す。以後は幾何の属性としてだけ使う。"""
from witness import *
from PIL import Image
def build():
    vt, F, FT, G, g = [], [], [], [], ''
    for l in open(W + '/3dobjs/base.obj'):
        if l[:3] == 'vt ': vt.append([float(x) for x in l.split()[1:3]])
        elif l[:2] == 'g ': g = l.split()[1]
        elif l[:2] == 'f ': q = [x.split('/') for x in l.split()[1:5]]; F.append([int(x[0]) - 1 for x in q]); FT.append([int(x[1]) - 1 for x in q]); G.append(g)
    vt = np.array(vt); F = np.array(F); FT = np.array(FT); G = np.array(G); m = G == 'body'; out = {}
    for n in ('lips', 'eyelids', 'ears', 'face', 'fingernails', 'inside-mouth'):
        im = np.asarray(Image.open(W + f'/textures/mpfb_{n}.jpg').convert('L'), float) / 255; h, w = im.shape; uv = vt[FT[m]]; s = im[np.clip(((1 - uv[..., 1]) * h).astype(int), 0, h - 1), np.clip((uv[..., 0] * w).astype(int), 0, w - 1)]
        a = np.zeros(19158); c = np.zeros(19158); np.add.at(a, F[m], s); np.add.at(c, F[m], 1); out[n] = a / np.maximum(c, 1); print(n, im.shape, (out[n] > .5).sum())
    np.savez(os.path.join(CACHE, 'regions.npz'), **out)
if __name__ == '__main__': build()
