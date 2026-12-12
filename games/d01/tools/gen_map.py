# d01「ちずの かたちあわせ」 map asset generator.
#
# Inputs (directory given as argv[1]):
#   ne50.geojson            Natural Earth 1:50m admin-0 countries (public domain)
#   earth-blue-marble.jpg   NASA Blue Marble (public domain), as shipped in the three-globe npm package
#   earth-water.png         water mask (255 = water) from the same package
#   earth-topology.png      elevation (8-bit) from the same package
# Outputs (written into games/d01/):
#   assets/sea.jpg   ocean + fixed islands + Antarctica + the empty "lagoon" slots
#   assets/land.jpg  land texture (relief + bevel) that the pieces are cut from at runtime
#   js/data.js       projection constants, piece outlines, creature positions, helper points
#
# Projection: Gall stereographic, Pacific-centred (154E) like Japanese school maps.
# Logical design frame = 1194 x 834 (iPad Pro 11" landscape in CSS px), image has bleed around it.

import json, math, os, sys, random
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
from shapely.geometry import shape, Polygon, MultiPolygon, Point
from shapely.ops import unary_union
from shapely import affinity

SRC = sys.argv[1]
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
random.seed(7)
np.random.seed(7)

K = 274.85
LON0 = 154.0
W0, H0 = 1494, 1040
CX, CY = 747.0, 520.0
G = 1 + math.sqrt(2) / 2
YC = K * G * math.tan(math.radians(84) / 2) - 417.0
SS = 2  # pixels per logical unit in the images
FRAME = (150, 103, 1344, 937)  # design frame in logical coords


def proj(lon, lat):
    x = CX + K * math.radians(lon - LON0) / math.sqrt(2)
    y = CY - (K * G * math.tan(math.radians(lat) / 2) - YC)
    return x, y


def proj_geom(geom, dlon=0.0):
    def ring(coords):
        return [proj(x + dlon, y) for x, y in coords]
    polys = geom.geoms if isinstance(geom, MultiPolygon) else [geom]
    out = []
    for p in polys:
        out.append(Polygon(ring(p.exterior.coords), [ring(i.coords) for i in p.interiors]))
    return MultiPolygon(out) if len(out) > 1 else out[0]


# ---------------------------------------------------------------- geometry
feats = json.load(open(os.path.join(SRC, 'ne50.geojson')))['features']


def classify(cont, admin, lon, lat):
    if cont == 'Antarctica':
        return 'antarctica'
    if admin == 'France' and -60 < lon < -50 and 0 < lat < 7:
        return 'samerica'  # French Guiana
    if cont in ('Asia', 'Europe'):
        return 'eurasia'
    if cont == 'Africa':
        return 'africa'
    if cont == 'North America':
        return 'namerica'
    if cont == 'South America':
        return 'samerica'
    if cont == 'Oceania':
        return 'australia' if admin == 'Australia' else 'oceania'
    return 'other'


parts = {}
for f in feats:
    pr = f['properties']
    geom = shape(f['geometry'])
    for p in (geom.geoms if isinstance(geom, MultiPolygon) else [geom]):
        rp = p.representative_point()
        g = classify(pr['CONTINENT'], pr['ADMIN'], rp.x, rp.y)
        if g == 'eurasia' and rp.x < -100:
            p = affinity.translate(p, 360)  # Chukotka east of 180
        if g == 'namerica' and rp.x > 100:
            p = affinity.translate(p, -360)  # Aleutians west of 180
        parts.setdefault(g, []).append(p)

unions = {}
for g, ps in parts.items():
    u = unary_union([p.buffer(0) for p in ps])
    unions[g] = list(u.geoms) if isinstance(u, MultiPolygon) else [u]

PIECE_DEF = {
    'australia': dict(extra=[(146.6, -42.0)], r=0.30),
    'africa': dict(extra=[], r=0.35),
    'samerica': dict(extra=[(-68.5, -54.0)], r=0.30),
    'namerica': dict(extra=[], r=0.35),
    'eurasia': dict(extra=[(-1.5, 52.5), (-8.0, 53.3), (138.5, 36.2), (142.8, 43.4), (131.0, 32.6), (133.4, 33.7)], r=0.35),
}
PIECE_ORDER = ['australia', 'africa', 'samerica', 'namerica', 'eurasia']
SHIFT = {'australia': 0, 'africa': 0, 'eurasia': 0, 'samerica': 360, 'namerica': 360}

piece_geo = {}   # lon/lat (unshifted) smoothed geometry
used = set()
for name in PIECE_ORDER:
    d = PIECE_DEF[name]
    polys = unions[name]
    main = max(polys, key=lambda p: p.area)
    chosen = [main]
    for (lx, ly) in d['extra']:
        pt = Point(lx, ly)
        hit = [p for p in polys if p.contains(pt)]
        if not hit:
            hit = [min(polys, key=lambda p: p.distance(pt))]
            print('WARN extra not contained', name, lx, ly)
        chosen.append(hit[0])
    smoothed = []
    for p in chosen:
        used.add(id(p))
        r = d['r'] if p is main else 0.12
        q = Polygon(p.exterior).buffer(r, join_style=1).buffer(-r, join_style=1)
        q = q.simplify(0.06 if p is main else 0.03)
        if isinstance(q, MultiPolygon):
            q = max(q.geoms, key=lambda a: a.area)
        smoothed.append(Polygon(q.exterior))
    piece_geo[name] = unary_union(smoothed)

static_left, static_right = [], []
for g, polys in unions.items():
    if g == 'antarctica':
        continue
    for p in polys:
        if id(p) in used or p.area < 0.01:
            continue
        rx = p.representative_point().x
        if g in ('namerica', 'samerica') or rx < -26:
            static_right.append(p)
        else:
            static_left.append(p)
antarctica = unions['antarctica']

# ---------------------------------------------------------------- raster helpers
IW, IH = W0 * SS, H0 * SS
AA = 2  # supersampling for masks


def raster(geoms_proj):
    im = Image.new('L', (IW * AA, IH * AA), 0)
    dr = ImageDraw.Draw(im)
    for g in geoms_proj:
        for p in (g.geoms if isinstance(g, MultiPolygon) else [g]):
            dr.polygon([(x * SS * AA, y * SS * AA) for x, y in p.exterior.coords], fill=255)
            for i in p.interiors:
                dr.polygon([(x * SS * AA, y * SS * AA) for x, y in i.coords], fill=0)
    im = im.resize((IW, IH), Image.BOX)
    return np.asarray(im, dtype=np.float32) / 255.0


piece_proj = {n: proj_geom(piece_geo[n], SHIFT[n]) for n in PIECE_ORDER}
piece_mask = {n: raster([piece_proj[n]]) for n in PIECE_ORDER}
holes = np.clip(sum(piece_mask.values()), 0, 1)

st = [proj_geom(p, 0) for p in static_left] + [proj_geom(p, 360) for p in static_right]
ant = []
for p in antarctica:
    for off in (-360, 0, 360):
        ant.append(proj_geom(p, off))
static_mask = raster(st)
ant_mask = raster(ant)
# rows beyond the south pole are ice too
pole_y = int(math.ceil(proj(0, -89.999)[1] * SS))
ant_mask[pole_y:, :] = 1.0
print('masks done')

# ---------------------------------------------------------------- sampling the textures
ys, xs = np.mgrid[0:IH, 0:IW].astype(np.float32)
lx = (xs + 0.5) / SS
ly = (ys + 0.5) / SS
lonp = LON0 + np.degrees(math.sqrt(2) * (lx - CX) / K)
t = ((CY - ly) + YC) / (K * G)
lat = np.degrees(2 * np.arctan(np.clip(t, -1, 1)))
del xs, ys


def sample(img, order=1):
    h, w = img.shape[:2]
    u = (((lonp + 180.0) % 360.0) / 360.0) * w - 0.5
    v = ((90.0 - lat) / 180.0) * h - 0.5
    v = np.clip(v, 0, h - 1)
    if img.ndim == 2:
        return ndimage.map_coordinates(img, [v, u], order=order, mode='grid-wrap')
    return np.stack([ndimage.map_coordinates(img[..., c], [v, u], order=order, mode='grid-wrap') for c in range(img.shape[2])], -1)


bm = np.asarray(Image.open(os.path.join(SRC, 'earth-blue-marble.jpg')).convert('RGB'), dtype=np.float32)
col = sample(bm)
del bm
wat = np.asarray(Image.open(os.path.join(SRC, 'earth-water.png')).convert('L'), dtype=np.float32) / 255.0
water = sample(wat) > 0.5
topo = np.asarray(Image.open(os.path.join(SRC, 'earth-topology.png')).convert('L'), dtype=np.float32)
topo = ndimage.gaussian_filter(topo, 1.2)
elev = sample(topo)
del topo
print('sampled')

# Antarctica: Natural Earth stops at the grounding line in places while the image shows
# the ice shelves; take the union so the coast follows the white ice.
_bl = col.mean(-1)
_sat = col.max(-1) - col.min(-1)
ice_bm = (lat < -60) & (_bl > 150) & (_sat < 70)
_ant = (ant_mask > 0.5) | ice_bm
_ant = ndimage.binary_closing(_ant, iterations=3)
_ant = ndimage.binary_opening(_ant, iterations=3)
_lab, _n = ndimage.label(_ant)
if _n > 1:
    _sizes = ndimage.sum(_ant, _lab, range(1, _n + 1))
    _ant = np.isin(_lab, 1 + np.where(_sizes > 400)[0])
ant_mask = np.clip(ndimage.gaussian_filter(_ant.astype(np.float32), 0.8) * 1.4 - 0.2, 0, 1)
ant_mask[pole_y:, :] = 1.0
static_all = np.clip(static_mask + ant_mask, 0, 1)
del _bl, _sat, ice_bm, _ant, _lab


def nearest_fill(img, valid, step=2):
    """fill invalid pixels with nearest valid colour (computed at reduced res)."""
    sv = valid[::step, ::step]
    idx = ndimage.distance_transform_edt(~sv, return_distances=False, return_indices=True)
    small = img[::step, ::step][idx[0], idx[1]]
    big = np.repeat(np.repeat(small, step, 0), step, 1)[:img.shape[0], :img.shape[1]]
    out = img.copy()
    out[~valid] = big[~valid]
    return out


def smoothstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


# ---------------------------------------------------------------- ocean
lum = col @ np.array([0.25, 0.35, 0.40], dtype=np.float32)
ocean_valid = water & (static_all < 0.02)
ocean_src = nearest_fill(col, ocean_valid)
olum = ocean_src @ np.array([0.25, 0.35, 0.40], dtype=np.float32)
s = smoothstep(18, 120, olum)
deep = np.array([24, 112, 182], np.float32)
mid = np.array([44, 150, 205], np.float32)
shal = np.array([105, 205, 222], np.float32)
s3 = s[..., None]
pal = np.where(s3 < 0.5, deep + (mid - deep) * (s3 / 0.5), mid + (shal - mid) * ((s3 - 0.5) / 0.5))
detail = olum - ndimage.gaussian_filter(olum, 6)
sea = pal + detail[..., None] * np.array([0.5, 0.7, 0.8], np.float32)
# gentle brightening toward the top-left (sun side) for a lit look
sun = np.clip(1.0 - (lx / W0) * 0.08 - (ly / H0) * 0.06, 0.9, 1.05)
sea *= sun[..., None]
del pal, detail, ocean_src

# ---------------------------------------------------------------- land texture
land_valid_static = static_all > 0.5
any_land = np.clip(static_all + holes, 0, 1)
inner = ndimage.distance_transform_edt(any_land > 0.5) > 4  # far from coast: keep lakes
land_valid = (any_land > 0.5) & ((~water) | inner)
# Antarctica: the shelves are ice even where the water mask says sea
icy = ant_mask > 0.5
bluish = (col[..., 2] > col[..., 0] + 25)
col[icy & bluish] = np.array([232, 240, 248], np.float32)
land_valid |= icy
land = nearest_fill(col, land_valid)
del col
# grade: brighter, a touch warmer, a bit more saturated
land = 255.0 * np.power(np.clip(land / 255.0, 0, 1), 0.78)
g = land.mean(-1, keepdims=True)
land = g + (land - g) * 1.18
land *= np.array([1.04, 1.02, 0.97], np.float32)
# inland water (lakes, Caspian) uses the sea palette
lake = (any_land > 0.5) & water & inner & (ant_mask < 0.5)
land[lake] = np.array([60, 150, 200], np.float32)
# relief shading from elevation, light from upper-left
e = ndimage.gaussian_filter(elev, 1.0)
gy, gx = np.gradient(e)
zf = 0.55
nx, ny, nz = -gx * zf, -gy * zf, np.ones_like(e)
nl = np.sqrt(nx * nx + ny * ny + nz * nz)
L = np.array([-0.55, -0.65, 0.52]); L = L / np.linalg.norm(L)
shade = (nx * L[0] + ny * L[1] + nz * L[2]) / nl
flat = L[2]
polar = np.clip((np.abs(lat) - 55) / 15, 0, 1)
hs = 0.75 * (1 - 0.65 * polar)
land *= (1.0 + hs * (shade - flat))[..., None]
del gx, gy, nx, ny, nz, nl, shade, e


def bevel(mask, width=3.0, strength=0.42):
    b = ndimage.gaussian_filter(mask, width)
    gy, gx = np.gradient(b)
    lit = (-gx * -0.7 + -gy * -0.7)  # positive on edges facing the light (upper-left)
    lit = lit / (np.abs(lit).max() + 1e-6)
    return np.clip(lit * strength * 2.2, -strength, strength) * (mask > 0.01)


# static land onto sea, with soft shadow + bevel + light foam
st_b = bevel(static_all, 2.4, 0.26)
st_land = land * (1 + st_b[..., None] * 0.9)
shadow = ndimage.shift(ndimage.gaussian_filter(static_all, 3.0), (5, 4), order=1)
sea *= (1 - 0.28 * shadow * (1 - static_all))[..., None]
foam = np.clip(ndimage.gaussian_filter(static_all, 1.6) * 2.0 - static_all * 2.0, 0, 1)
sea += foam[..., None] * np.array([90, 70, 50], np.float32) * 0.55

# Antarctica ice gets a cooler, brighter grade
ice_tint = np.array([0.97, 1.0, 1.05], np.float32)
st_land = np.where(ant_mask[..., None] > 0.5, np.clip(st_land * ice_tint * 1.04, 0, 255), st_land)

# empty slots: a bright sandy lagoon with depth at the rim
noise = ndimage.gaussian_filter(np.random.rand(IH // 4, IW // 4).astype(np.float32), 2.2)
noise = np.repeat(np.repeat(noise, 4, 0), 4, 1)[:IH, :IW]
noise = (noise - noise.mean()) / (noise.std() + 1e-6)
fine = ndimage.gaussian_filter(np.random.rand(IH, IW).astype(np.float32), 1.0)
fine = (fine - fine.mean()) / (fine.std() + 1e-6)
inside_d = ndimage.distance_transform_edt(holes > 0.5)
depth = 1 - np.exp(-inside_d / 22.0)  # 0 at rim -> 1 deep inside
lag_rim = np.array([52, 160, 200], np.float32)
lag_mid = np.array([150, 220, 210], np.float32)
lagoon = lag_rim + (lag_mid - lag_rim) * depth[..., None]
# soft sand ripples under clear water
warp = ndimage.gaussian_filter(np.random.rand((IH + 7) // 8, (IW + 7) // 8).astype(np.float32), 3)
warp = np.repeat(np.repeat(warp, 8, 0), 8, 1)[:IH, :IW]
warp = (warp - warp.mean()) / (warp.std() + 1e-6)
rip = np.sin((lx * 0.55 + ly * 0.25) + warp * 2.2)
lagoon += (noise * 2.5 + fine * 1.5 + rip * 3.0)[..., None]
# inner shadow on the lit side (rim casts shadow into the basin)
hole_sh = ndimage.shift(ndimage.gaussian_filter(1 - holes, 5.0), (7, 6), order=1, cval=1.0)
lagoon *= (1 - 0.38 * hole_sh * holes)[..., None]
hb = bevel(1 - holes, 2.0, 0.3)  # the sea rim around the slot catches light
sea *= (1 + 0.35 * np.clip(hb, -1, 1) * (1 - holes))[..., None]

out = sea * (1 - holes[..., None]) + lagoon * holes[..., None]
out = out * (1 - static_all[..., None]) + st_land * static_all[..., None]
Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).save(os.path.join(OUT, 'assets/sea.jpg'), quality=84, optimize=True, progressive=True)
print('sea.jpg written')
del sea, lagoon, out

# land texture for pieces, with a per-piece bevel baked in
lt = land.copy()
for n in PIECE_ORDER:
    m = piece_mask[n]
    b = bevel(m, 2.6, 0.38)
    lt = lt * (1 + (b * 0.95)[..., None] * (m[..., None] > 0.01))
far = ndimage.distance_transform_edt(holes < 0.01) > 14
lt[far] = np.array([120, 120, 90], np.float32)
ys_, xs_ = np.where(holes > 0.01)
x0, x1 = max(xs_.min() - 16, 0), min(xs_.max() + 16, IW)
y0, y1 = max(ys_.min() - 16, 0), min(ys_.max() + 16, IH)
x0 -= x0 % 2; y0 -= y0 % 2
Image.fromarray(np.clip(lt[y0:y1, x0:x1], 0, 255).astype(np.uint8)).save(os.path.join(OUT, 'assets/land.jpg'), quality=86, optimize=True, progressive=True)
print('land.jpg written', x1 - x0, y1 - y0)

# ---------------------------------------------------------------- data.js
def rings_of(g):
    out = []
    for p in (g.geoms if isinstance(g, MultiPolygon) else [g]):
        out.append([[round(x, 1), round(y, 1)] for x, y in p.exterior.coords[:-1]])
    return out


# creatures: (img, lon, lat, size, kind)
CREATURES = {
    'australia': [
        ('kangaroo', 133.0, -27.5, 54, 'hop'),
        ('koala', 150.0, -25.5, 42, 'tree'),
        ('ewe', 143.0, -32.5, 42, 'walk'),
        ('blossom', 118.5, -30.5, 30, 'flower'),
        ('mango', 132.0, -13.8, 32, 'food'),
    ],
    'africa': [
        ('camel', 6.0, 23.0, 62, 'walk'),
        ('watermelon', -6.0, 11.5, 42, 'food'),
        ('giraffe', 37.5, 3.5, 74, 'sway'),
        ('zebra', 31.5, -8.5, 56, 'walk'),
        ('elephant', 22.5, -20.0, 66, 'walk'),
    ],
    'samerica': [
        ('parrot', -62.0, -2.5, 48, 'flap'),
        ('sloth', -55.0, -10.5, 48, 'swing'),
        ('llama', -68.0, -19.0, 56, 'walk'),
        ('pineapple', -52.0, -22.5, 42, 'food'),
    ],
    'namerica': [
        ('eagle', -150.0, 64.0, 52, 'soar'),
        ('polar_bear', -94.0, 62.0, 44, 'peek'),
        ('beaver', -78.0, 52.0, 44, 'walk'),
        ('bison', -103.0, 44.0, 60, 'walk'),
        ('sunflower', -88.0, 40.0, 40, 'flower'),
        ('ear_of_corn', -102.5, 22.0, 42, 'food'),
        ('maple_leaf', -67.0, 47.5, 32, 'leaf'),
    ],
    'eurasia': [
        ('tulip', 6.5, 51.8, 36, 'flower'),
        ('cow', 22.0, 46.0, 52, 'walk'),
        ('deer', 28.0, 63.0, 56, 'walk'),
        ('tiger', 79.0, 22.0, 60, 'walk'),
        ('two-hump_camel', 100.0, 44.0, 62, 'walk'),
        ('panda', 103.5, 30.5, 44, 'bamboo'),
        ('cherry_blossom', 138.0, 36.5, 30, 'sakura'),
        ('rice_ball', 142.8, 43.3, 30, 'food'),
    ],
}

data = {
    'K': K, 'LON0': LON0, 'CX': CX, 'CY': CY, 'YC': YC, 'G': G,
    'W0': W0, 'H0': H0, 'FRAME': FRAME,
    'landImg': {'x': x0 / SS, 'y': y0 / SS, 'w': (x1 - x0) / SS, 'h': (y1 - y0) / SS},
    'pieces': [],
}
for n in PIECE_ORDER:
    g = piece_proj[n]
    bx0, by0, bx1, by1 = g.bounds
    shift = SHIFT[n]
    cr = []
    for (img, lon, la, size, kind) in CREATURES[n]:
        x, y = proj(lon + shift, la)
        inside = g.contains(Point(x, y))
        if not inside:
            print('WARN creature outside', n, img, round(x), round(y), round(g.distance(Point(x, y)), 1))
        cr.append({'img': img, 'x': round(x, 1), 'y': round(y, 1), 's': size, 'kind': kind})
    data['pieces'].append({
        'id': n,
        'rings': rings_of(g),
        'bbox': [round(bx0, 1), round(by0, 1), round(bx1, 1), round(by1, 1)],
        'area': round(g.area, 1),
        'creatures': cr,
    })
    print(n, 'bbox', [round(v) for v in g.bounds], 'pts', sum(len(r) for r in rings_of(g)))

# twinkle points on the open sea within the frame
sea_ok = (static_all < 0.05) & (holes < 0.05)
sea_ok = ndimage.binary_erosion(sea_ok, iterations=10)
cand = np.argwhere(sea_ok[::4, ::4]) * 4
fx0, fy0, fx1, fy1 = FRAME
pts = []
random.shuffle(cand := cand.tolist())
for yy, xx in cand:
    x, y = xx / SS, yy / SS
    if fx0 - 40 <= x <= fx1 + 40 and fy0 - 30 <= y <= fy1 + 30:
        pts.append([round(x), round(y)])
    if len(pts) >= 420:
        break
data['seaPts'] = pts

# a coarse sea/land grid (8 logical px cells) for wakes, boats, splashes
cell = 8
gw, gh = W0 // cell, H0 // cell
sm = (static_all > 0.5)
grid = []
for gy_ in range(gh):
    row = []
    for gx_ in range(gw):
        yy, xx = int((gy_ + 0.5) * cell * SS), int((gx_ + 0.5) * cell * SS)
        v = '0'
        if ant_mask[yy, xx] > 0.5:
            v = '3'
        elif sm[yy, xx]:
            v = '1'
        elif holes[yy, xx] > 0.5:
            v = '2'
        row.append(v)
    grid.append(''.join(row))
data['grid'] = {'cell': cell, 'w': gw, 'h': gh, 'rows': grid}

# penguin / seal spots on the ice (lon, lat) -> check they sit on Antarctica
ice_spots = []
for lon, la in [(72, -72.0), (100, -72.0), (126, -71.6), (148, -72.8), (112, -73.5), (160, -76.0)]:
    x, y = proj(lon, la)
    ok = ant_mask[int(y * SS), int(x * SS)] > 0.5
    if not ok:
        print('WARN ice spot not on ice', lon, la)
    ice_spots.append([round(x, 1), round(y, 1)])
data['ice'] = ice_spots

with open(os.path.join(OUT, 'js/data.js'), 'w') as f:
    f.write('// generated by tools/gen_map.py — do not edit by hand\n')
    f.write('window.D01 = ' + json.dumps(data, separators=(',', ':')) + ';\n')
print('data.js written')
