#!/usr/bin/env python3
"""止まっている飾り歯車だけを、取り出し直した組から移す（壁の光は焼き直さない）。usage: regear.py OLD_DIR NEW_DIR
OLD_DIR/geom2.bin のうち、近く（d<4.5）の動かない金属の歯車を、NEW_DIR/geom2.bin の同じ構造物の物と入れ替える"""
import sys, os, struct, collections
import numpy as np
old, new = sys.argv[1:3]
def read(d):
    names = [l.split('\t')[1] for l in open(d + '/sems.tsv')]; f = open(d + '/geom2.bin', 'rb'); n = struct.unpack('<i', f.read(4))[0]; out = []
    for _ in range(n):
        h = f.read(32); k = struct.unpack('<8i', h); de = f.read(8); body = f.read(80 * k[5] + 4 * k[6] + 24 * k[7]); out.append((k, struct.unpack('<2f', de), h + de + body))
    return names, out
A, P = read(old); B, Q = read(new); assert A == B, '構造物の並びが違う'
def pick(p): k, de, _ = p; return k[0] == 2 and k[2] < 0 and k[3] == 15 and de[0] < 4.5 and 0 <= k[1] < len(A)
sem = {p[0][1] for p in P if pick(p)} & {q[0][1] for q in Q if pick(q)}
keep = [p for p in P if not (pick(p) and p[0][1] in sem)]; add = [q for q in Q if pick(q) and q[0][1] in sem]; gone = [p for p in P if pick(p) and p[0][1] in sem]
t = lambda L: sum(p[0][6] // 3 for p in L); print(len(sem), '構造物', t(gone), '→', t(add), '三角形')
tmp = old + '/geom2.tmp'
with open(tmp, 'wb') as f:
    f.write(struct.pack('<i', len(keep) + len(add)))
    for p in keep + add: f.write(p[2])
os.replace(tmp, old + '/geom2.bin')
