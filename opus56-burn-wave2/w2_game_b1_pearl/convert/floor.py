# floor.py OUT_DIR — the floor of the hall as the B1 rules lay it (tiles, medallion, side bands), with the channels of the game cut into it.
# Writes floor.txt (triangles for the converter) and paths.json (centre lines, joints and stations for the game). Real relief: the channels are 10 cm deep, with gilt rims.
import sys, json, math
import numpy as np
import shapely
from shapely.geometry import Polygon, LineString, Point, MultiPolygon, box
from shapely.ops import unary_union
from shapely import affinity
OUT = sys.argv[1]
Y = .022; C = (0., -3.2); R = 3.3                      # top of the floor, centre and radius of the medallion (hall.sg: Floor, Medallion)
RING = .9075 * R; HW, DEP, RIM = .148, .100, .036       # ring channel lies in the rose band of the medallion (r .86-.955 R); half width, depth, width of the gilt rim
LX, Z0, Z1 = 5.25, -11.9, 9.6                          # side channels lie in the aqua bands of the original (x = +-5.25)
def bez(p, n=48):
    p = [np.array(q, float) for q in p]; t = np.linspace(0, 1, n)[:, None]; return (1 - t) ** 3 * p[0] + 3 * (1 - t) ** 2 * t * p[1] + 3 * (1 - t) * t * t * p[2] + t ** 3 * p[3]
on = lambda a, r=RING: (C[0] + r * math.sin(math.radians(a)), C[1] + r * math.cos(math.radians(a)))  # angle from +z (the visitor) towards +x
paths = {}
A1, A2 = 48., 132.
for s, n in ((1, 'e'), (-1, 'w')):
    paths['lane_' + n] = np.array([(s * LX, z) for z in np.linspace(Z1, Z0, 90)])
    paths['front_' + n] = bez([(s * LX, 3.6), (s * LX, 1.7), (s * 3.7, .25), on(s * A1)])
    paths['back_' + n] = bez([(s * LX, -9.8), (s * LX, -8.1), (s * 3.45, -7.0), on(s * A2)])
paths['ring'] = np.array([on(a) for a in np.linspace(0, 360, 289)])
RAD = [22.5 + 45 * k for k in range(8)]; R1 = 1.13
for k, a in enumerate(RAD): paths[f'spoke_{k}'] = np.array([on(a, r) for r in np.linspace(RING, R1, 24)])
lines = [LineString(p) for p in paths.values()]; net = unary_union(lines)
reg = lambda w: net.buffer(w, quad_segs=10).simplify(.0012)
prof = [(HW, 0.), (.140, .022), (.118, .058), (.080, .086), (.040, .097), (0.012, DEP)]  # half width -> depth
levels = [(reg(w), d) for w, d in prof]; hole = levels[0][0]; rim = reg(HW + RIM).difference(hole)
# ---- the original drawing, topmost first; every piece is cut by what lies above it, so that nothing shimmers
pieces = []; taken = [reg(HW + RIM)]
def lay(name, tid, poly, y=Y):
    global taken
    q = poly.difference(taken_u[0]); taken_u[0] = taken_u[0].union(poly)
    if q.area > 1e-5: pieces.append((name, tid, q, y))
taken_u = [reg(HW + RIM)]; disc = lambda r: Point(C).buffer(r, quad_segs=96); ann = lambda a, b: disc(b).difference(disc(a)); at = lambda p, a: affinity.translate(affinity.rotate(p, -a, origin=(0, 0)), *C)
def egg(k):
    u = [.330, .300, .145][k] * R * .42; v = [.161, .150, .088][k] * R; a = np.radians(np.arange(144) * 2.5); return Polygon(np.c_[u * np.sin(a) * (1 - .28 * np.cos(a)), R * .69 - v * np.cos(a)]).simplify(.0015)
nid = 1
def tid():
    global nid; nid += 1; return nid - 1
names = {}
def reg_id(kind, c): i = tid(); names[i] = (kind, c); return i
lay('floor_c', 0, disc(1.0)) if 0 else None
star = reg_id('medallion_star', (0, 1.6)); 
lay('gold', reg_id('medallion_ring', (0, R * .98)), ann(R * .965, R))
g2 = reg_id('medallion_ring', (0, R * .85)); lay('gold', g2, ann(R * .845, R * .86)); lay('gold', reg_id('medallion_ring', (0, R * .5)), ann(R * .50, R * .515))
band = reg_id('medallion_band', (0, R * .955)); lay('floor_b', band, ann(R * .955, R * .965)); lay('floor_b', band, ann(R * .86, R * .955))
for i in range(16):
    e = reg_id('medallion_petal', on(22.5 * i, R * .69)); e = i and e or e
    for k, m in ((2, 'pearl_pink'), (1, 'floor_c' if i % 2 == 0 else 'floor_b'), (0, 'gold')): lay(m, e, at(egg(k), -22.5 * i) if 0 else affinity.translate(affinity.rotate(egg(k), -22.5 * i, origin=(0, 0)), *C))
for i in range(8):
    e = reg_id('medallion_ray', on(45 * i, R * .36))
    for m, p in (('floor_c', [(-.02, .23), (0, .49), (.02, .23)]), ('floor_b', [(.035, .23), (.10, .40), (.075, .225)]), ('floor_b', [(-.035, .23), (-.075, .225), (-.10, .40)])): lay(m, e, affinity.translate(affinity.rotate(Polygon([(x * R, z * R) for x, z in p]), -45 * i, origin=(0, 0)), *C))
for k in range(16):  # the white ground of the medallion, a field for every petal so that each answers on its own
    a0, a1 = 22.5 * k - 11.25, 22.5 * k + 11.25; w = Polygon([C] + [on(a, R * 1.1) for a in np.linspace(a0, a1, 7)]).buffer(1e-6); lay('floor_a', reg_id('medallion_field', on(22.5 * k, R * .8)), w.intersection(disc(R)))
for s in (1, -1):
    for z in range(23):  # side bands: rims in gold, the aqua ground that the channel leaves over
        c = (s * 5.25, 10.5 - z - .5); i = reg_id('side_band', c); b = lambda x, w: box(s * x - w / 2, 10.5 - z - 1, s * x + w / 2, 10.5 - z); lay('gold', i, b(5.55, .10)); lay('gold', i, b(4.95, .10)); lay('floor_c', i, b(5.25, .34))
for i in range(12):
    for j in range(20):
        c = (-6.6 + 1.2 * i, -11.4 + 1.2 * j); m = (i + j) % 2; t = box(c[0] - .591, c[1] - .591, c[0] + .591, c[1] + .591)
        if t.within(disc(R)): continue
        e = reg_id('floor_tile', c)
        if m: lay('floor_b', e, affinity.rotate(box(c[0] - .18, c[1] - .18, c[0] + .18, c[1] + .18), 45))
        else:
            for sx in (-1, 1):
                for sz in (-1, 1): lay('floor_c', e, box(c[0] + sx * .5 - .06, c[1] + sz * .5 - .06, c[0] + sx * .5 + .06, c[1] + sz * .5 + .06))
        lay('floor_a' if m == 0 else 'floor_d', e, t)
g = reg_id('floor_joint', (0, 5)); lay('joint', g, box(-7.2, -12, 7.2, 12), Y - .012)
mg = [reg_id('floor_edge', (s * 8.3, z)) for s in (1, -1) for z in (6, 0, -6, -12)]
k = 0
for s in (1, -1):
    for z in (12.55, 6.1, -.35, -6.8):
        lay('floor_a', mg[k], box(min(s * 7.2, s * 9.34), z - 6.45, max(s * 7.2, s * 9.34), z), .001); k += 1
for z0, z1 in ((-14.94, -12.0), (12.0, 12.56)):
    e = reg_id('floor_edge', (0, (z0 + z1) / 2)); lay('floor_a', e, box(-9.34, z0, 9.34, z1), .001)
# ---- triangles
out = []; tris = 0
def polys(g): return [g] if isinstance(g, Polygon) else [q for q in getattr(g, 'geoms', []) for q in polys(q)] if not isinstance(g, Polygon) else []
def emit(mat, i, P, T, N=None): out.append((mat, i, P, T))
def cdt(p):
    r = []
    for t in shapely.constrained_delaunay_triangles(p).geoms:
        c = np.array(t.exterior.coords)[:3]
        if abs((c[1, 0] - c[0, 0]) * (c[2, 1] - c[0, 1]) - (c[1, 1] - c[0, 1]) * (c[2, 0] - c[0, 0])) < 1e-9: continue
        r.append(c)
    return r
def flat(mat, i, geom, y):
    P, T = [], []
    for p in polys(geom):
        if p.area < 2e-6: continue
        for c in cdt(p):
            if (c[1, 0] - c[0, 0]) * (c[2, 1] - c[0, 1]) - (c[1, 1] - c[0, 1]) * (c[2, 0] - c[0, 0]) > 0: c = c[::-1]  # up is +y with x right, z towards the visitor
            T.append(len(P)); P += [(x, y, z) for x, z in c]
    if P: emit(mat, i, np.array(P), None)
for m, i, q, y in pieces: flat(m, i, q.simplify(.0006), y)
# the rim: a gilt band, 6 mm proud of the floor, cut in metre-long pieces so that each piece is a thing of its own
grooves = {}
def chan(c): # which channel a point belongs to
    p = Point(c); d = [l.distance(p) for l in lines]; return int(np.argmin(d))
def relief(mat, a, b, ya, yb):  # the band between two outlines; the height follows the outline a corner lies on
    for p in polys(a.difference(b)):
        ea = a.boundary
        for c in cdt(p):
            pts = [Point(q) for q in c]; h = [ya if ea.distance(q) < 1e-6 else yb for q in pts]; g = c.mean(0); key = chan(g); n = list(paths)[key]
            if (c[1, 0] - c[0, 0]) * (c[2, 1] - c[0, 1]) - (c[1, 1] - c[0, 1]) * (c[2, 0] - c[0, 0]) > 0: c = c[::-1]; h = h[::-1]
            if n.startswith('lane'): sub = int((Z1 - g[1]) // 1.55)
            elif n == 'ring': sub = int((math.degrees(math.atan2(g[0] - C[0], g[1] - C[1])) % 360) // 22.5)
            elif n.startswith('spoke'): sub = 0
            else: sub = int(LineString(paths[n]).project(Point(g), normalized=True) * 3.999)
            grooves.setdefault((mat, n, sub), []).extend([(c[q][0], h[q], c[q][1]) for q in range(3)])
o = reg(HW + RIM); m1 = reg(HW + RIM - .007); m2 = reg(HW + .007)
relief('gold', o, m1, Y, Y + .006); relief('gold', m1, m2, Y + .006, Y + .0061); relief('gold', m2, hole, Y + .006, Y - .003)
last = (hole, 0.003)
for q, d in levels[1:]: relief('channel', last[0], q, Y - last[1], Y - d); last = (q, d)
for p in polys(last[0]):
    for c in cdt(p):
        g = c.mean(0); n = list(paths)[chan(g)]
        if (c[1, 0] - c[0, 0]) * (c[2, 1] - c[0, 1]) - (c[1, 1] - c[0, 1]) * (c[2, 0] - c[0, 0]) > 0: c = c[::-1]
        sub = int((Z1 - g[1]) // 1.55) if n.startswith('lane') else int((math.degrees(math.atan2(g[0] - C[0], g[1] - C[1])) % 360) // 22.5) if n == 'ring' else 0 if n.startswith('spoke') else int(LineString(paths[n]).project(Point(g), normalized=True) * 3.999)
        grooves.setdefault(('channel', n, sub), []).extend([(x, Y - DEP, z) for x, z in c])
gid = {}
for (mat, n, sub), P in sorted(grooves.items(), key=lambda q: (q[0][1], q[0][2], q[0][0])):
    if (n, sub) not in gid: c = np.mean(P, 0); gid[(n, sub)] = reg_id('pearl_channel', (float(c[0]), float(c[2])))
    emit(mat, gid[(n, sub)], np.array(P), None)
used = {i for _, i, _, _ in out}
with open(OUT + '/floor.txt', 'w') as f:
    f.write(f'{len(out)}\n')
    for m, i, P, _ in out: tris += len(P) // 3; f.write(f'{m} {i} {len(P)}\n' + ''.join(f'{x:.5f} {y:.5f} {z:.5f}\n' for x, y, z in P))
json.dump({'Y': Y, 'C': C, 'ring': RING, 'hw': HW, 'depth': DEP, 'rim': RIM, 'spokes': RAD, 'spokeEnd': R1, 'join': [A1, A2], 'paths': {k: np.round(v, 4).tolist() for k, v in paths.items()}, 'things': {str(i): {'type': names[i][0], 'at': [round(float(names[i][1][0]), 3), round(float(names[i][1][1]), 3)]} for i in sorted(used)}}, open(OUT + '/paths.json', 'w'))
open(OUT + '/net.txt', 'w').write(f'{len(paths)}\n' + ''.join(f'{len(v)}\n' + ''.join(f'{x:.4f} {z:.4f}\n' for x, z in v) for v in paths.values()))
from collections import Counter
print(tris, 'triangles;', len(used), 'things', Counter(names[i][0] for i in used))
