"""export_scene.cpp が書いた生バイナリを読む。"""
import struct, numpy as np
def load(path):
    f = np.memmap(path, np.uint8, 'r'); o = 0
    def take(dt, n):
        nonlocal o
        a = np.frombuffer(f, dt, n, o); o += a.nbytes; return a
    u32 = lambda: int(take('<u4', 1)[0])
    def vec(dt, k): n = u32(); return take(dt, n * k).reshape(n, k)
    eye = take('<f4', 6).reshape(2, 3); sun = take('<f4', 3)
    mats = []
    for _ in range(u32()):
        name = take('u1', u32()).tobytes().decode(); mats.append(dict(name=name, kind=u32(), thin=u32()))
    geos = []
    for _ in range(u32()):
        g = dict(type=u32(), mat=u32(), obj=u32() - 1)
        if g['type'] == 0:
            g['P'] = vec('<f4', 3); g['N'] = vec('<f4', 3); g['F'] = vec('<u4', 3); c = vec('<f4', 9)
            g['col'], g['rough'], g['metal'], g['alpha'], g['emit'] = c[:, :3], c[:, 3], c[:, 4], c[:, 5], c[:, 6:9]
        elif g['type'] == 1:
            g['P'] = vec('<f4', 4); g['I'] = vec('<u4', 1)[:, 0]; g['col'] = vec('<f4', 3)
        else:
            g['P'] = vec('<f4', 4); g['col'] = vec('<f4', 3)
        geos.append(g)
    n = u32(); rec = take(np.dtype([('obj', '<u4'), ('x', '<f4', (4, 3)), ('col', '<f4', 3)]), n)
    return dict(eye=eye, sun=sun, mats=mats, geos=geos, inst=rec)
