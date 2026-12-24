"""export_scene.cpp が書いた .scene を読む。"""
import numpy as np

def load(path):
    f = open(path, 'rb', buffering=0)
    u32 = lambda: int(np.frombuffer(f.read(4), np.uint32)[0])
    def arr(dt, k):
        n = u32()
        a = np.fromfile(f, dt, n * k)
        return a.reshape(n, k) if k > 1 else a
    items = []
    for _ in range(u32()):
        it = dict(type=u32()); it['mat'] = f.read(u32()).decode(); it['kind'] = u32(); it['obj'] = u32()
        if it['type'] == 0:
            it.update(P=arr(np.float32, 3), N=arr(np.float32, 3), UV=arr(np.float32, 2), A=arr(np.float32, 4), F=arr(np.uint32, 3), C=arr(np.uint32, 1), thick=arr(np.float32, 1))
        elif it['type'] == 1:
            it.update(P=arr(np.float32, 4), I=arr(np.uint32, 1), A=arr(np.float32, 4), C=arr(np.uint32, 1))
        else:
            it.update(P=arr(np.float32, 4), C=arr(np.uint32, 1))
        items.append(it)
    n = u32()
    inst = np.fromfile(f, np.dtype([('obj', '<u4'), ('x', '<f4', (4, 3)), ('a', '<f4', 4)]), n)
    sun = np.fromfile(f, np.float32, 3)
    return items, inst, sun
