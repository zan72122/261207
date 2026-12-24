"""export_scene.cpp が書いた生データを読む。"""
import numpy as np, struct
COL = np.dtype([('base', '<f4', 3), ('rough', '<f4'), ('metal', '<f4'), ('alpha', '<f4'), ('sss', '<f4'), ('trans', '<f4', 3)])
INST = np.dtype([('light', '<f4', 2), ('obj', '<u4'), ('x', '<f4', (4, 3)), ('a', '<f4', 4), ('tint', '<f4', 3), ('moving', '<u4')])
def load(path):
    f = open(path, 'rb')
    u = lambda: struct.unpack('<I', f.read(4))[0]
    def arr(dtype, shape=()):
        n = u(); c = int(np.prod(shape, dtype=int))
        return np.fromfile(f, dtype, n * c).reshape((n,) + shape)
    sun = np.frombuffer(f.read(12), '<f4')
    mats = []
    for _ in range(u()):
        name = f.read(u()).decode(); kind = u(); sig = np.frombuffer(f.read(12), '<f4'); ior = struct.unpack('<f', f.read(4))[0]
        mats.append(dict(name=name, kind=kind, sig=sig, ior=ior))
    geos = []
    for _ in range(u()):
        t, m, own = u(), u(), u() - 1
        g = dict(type=t, mat=m, obj=own)
        if t == 0: g.update(P=arr('<f4', (3,)), N=arr('<f4', (3,)), UV=arr('<f4', (2,)), F=arr('<u4', (3,)), C=arr(COL), L=arr('<f4', (2,)))
        elif t == 1: g.update(P=arr('<f4', (4,)), I=arr('<u4'), A=arr('<f4', (4,)), L=arr('<f4', (2,)), col=arr('<f4', (3,)))
        else: g.update(P=arr('<f4', (4,)))
        geos.append(g)
    n = u(); insts = np.fromfile(f, INST, n)
    return mats, geos, insts, sun
