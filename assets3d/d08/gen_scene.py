# Angelo (Blender 5.3 fork) headless scene generation for a kids' 3D sandbox game.
# Builds a meadow diorama: house (openable door, glowing windows, chimney),
# trees with apples, a treasure chest (hinged lid, gems & coins inside),
# flowers, clouds, fence, path, grass, rocks. Exports GLB with named objects
# so the Three.js side can animate Door / ChestLid / Mikan_* / Flower_* etc.
import bpy, bmesh, math, os, random, time
from mathutils import Matrix, Vector

t0 = time.time()
random.seed(42)

OUT_DIR = os.path.expanduser("~/workspace/daily-game/x-workflow/runs/261212-daily/assets3d/d08")
GLB_PATH = os.path.join(OUT_DIR, "scene.glb")

bpy.ops.wm.read_factory_settings(use_empty=True)

# ---------- materials ----------
def _srgb_to_lin(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4

def make_mat(name, color, roughness=0.85, metallic=0.0, emission=None, emission_strength=0.0):
    # `color` is given as sRGB (as a human picks it); bpy expects linear values,
    # otherwise the GLB -> three.js render comes out washed out.
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes["Principled BSDF"]
    lin = tuple(_srgb_to_lin(c) for c in color)
    bsdf.inputs["Base Color"].default_value = (*lin, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metallic
    if emission is not None:
        elin = tuple(_srgb_to_lin(c) for c in emission)
        for key in ("Emission Color", "Emission"):
            if key in bsdf.inputs:
                bsdf.inputs[key].default_value = (*elin, 1.0)
                break
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    return m

MAT = {
    "grass":  make_mat("Grass",  (0.36, 0.72, 0.30)),
    "dirt":   make_mat("Dirt",   (0.45, 0.32, 0.20)),
    "path":   make_mat("Path",   (0.92, 0.84, 0.64)),
    "cream":  make_mat("HouseWall", (0.98, 0.93, 0.80)),
    "roof":   make_mat("Roof",   (0.85, 0.30, 0.25)),
    "stone":  make_mat("Stone",  (0.55, 0.52, 0.50)),
    "window": make_mat("WindowGlow", (1.0, 0.85, 0.45), emission=(1.0, 0.75, 0.30), emission_strength=1.2),
    "door":   make_mat("DoorWood", (0.55, 0.32, 0.16)),
    "bark":   make_mat("Bark",   (0.42, 0.28, 0.16)),
    "leaf":   make_mat("Leaf",   (0.22, 0.62, 0.25)),
    "leaf2":  make_mat("LeafLight", (0.35, 0.75, 0.30)),
    "apple":  make_mat("Mikan",  (1.0, 0.55, 0.08), roughness=0.35),
    "wood":   make_mat("ChestWood", (0.50, 0.30, 0.14)),
    "wood2":  make_mat("ChestWoodDark", (0.36, 0.20, 0.09)),
    "gold":   make_mat("Gold",   (1.0, 0.78, 0.25), roughness=0.3, metallic=0.85),
    "white":  make_mat("FenceWhite", (0.96, 0.96, 0.94)),
    "cloud":  make_mat("Cloud",  (1.0, 1.0, 1.0), roughness=1.0),
    "stem":   make_mat("Stem",   (0.25, 0.60, 0.25)),
    "center": make_mat("FlowerCenter", (1.0, 0.80, 0.20)),
    "petal_pink":   make_mat("PetalPink",   (1.0, 0.55, 0.75)),
    "petal_white":  make_mat("PetalWhite",  (1.0, 0.98, 0.95)),
    "petal_orange": make_mat("PetalOrange", (1.0, 0.60, 0.25)),
    "petal_purple": make_mat("PetalPurple", (0.70, 0.50, 1.0)),
    "rock":   make_mat("Rock",   (0.60, 0.60, 0.62)),
    "ruby":    make_mat("Ruby",    (1.0, 0.10, 0.25), roughness=0.2, emission=(1.0, 0.05, 0.15), emission_strength=0.7),
    "emerald": make_mat("Emerald", (0.10, 0.95, 0.40), roughness=0.2, emission=(0.05, 0.8, 0.25), emission_strength=0.7),
    "sapphire":make_mat("Sapphire",(0.20, 0.40, 1.0),  roughness=0.2, emission=(0.10, 0.25, 1.0), emission_strength=0.7),
}

# ---------- bmesh builder ----------
def T(x, y, z):
    return Matrix.Translation((x, y, z))

def S(sx, sy, sz):
    return Matrix.Diagonal((sx, sy, sz, 1.0))

def RZ(deg):
    return Matrix.Rotation(math.radians(deg), 4, 'Z')

def RX(deg):
    return Matrix.Rotation(math.radians(deg), 4, 'X')

def build(name, parts, mats, location=(0, 0, 0), rotation_z=0.0, scale=1.0):
    """parts: list of (kind_tuple, matrix, material_index). Origin = object origin."""
    mesh = bpy.data.meshes.new(name)
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    bm = bmesh.new()
    for kind, matrix, mi in parts:
        k = kind[0]
        if k == 'cube':
            ret = bmesh.ops.create_cube(bm, size=kind[1], matrix=matrix)
        elif k == 'cone':
            ret = bmesh.ops.create_cone(bm, cap_ends=True, segments=kind[1], radius1=kind[2],
                                        radius2=kind[3], depth=kind[4], matrix=matrix)
        elif k == 'ico':
            ret = bmesh.ops.create_icosphere(bm, subdivisions=kind[1], radius=kind[2], matrix=matrix)
        elif k == 'uvsphere':
            ret = bmesh.ops.create_uvsphere(bm, segments=kind[1], ring_count=kind[2], radius=kind[3], matrix=matrix)
        else:
            raise ValueError(k)
        # NOTE: bm.faces ordering is NOT append-only; slicing [before:] mis-assigns
        # materials. Use the verts returned by the op and walk their link_faces.
        new_faces = set()
        for v in ret['verts']:
            new_faces.update(v.link_faces)
        for f in new_faces:
            f.material_index = mi
    bm.to_mesh(mesh)
    bm.free()
    for m in mats:
        mesh.materials.append(m)
    obj.location = location
    if rotation_z:
        obj.rotation_euler = (0, 0, rotation_z)
    if scale != 1.0:
        obj.scale = (scale, scale, scale)
    return obj

# ---------- ground disc (top = grass, side/bottom = dirt) ----------
gmesh = bpy.data.meshes.new("Ground")
ground = bpy.data.objects.new("Ground", gmesh)
bpy.context.collection.objects.link(ground)
bm = bmesh.new()
bmesh.ops.create_cone(bm, cap_ends=True, segments=48, radius1=9.0, radius2=9.0, depth=0.6,
                      matrix=T(0, 0, -0.3))
for f in bm.faces:
    f.material_index = 1 if f.normal.z > 0.9 else 0
bm.to_mesh(gmesh)
bm.free()
gmesh.materials.append(MAT["dirt"])
gmesh.materials.append(MAT["grass"])

# ---------- path (front edge -> house door) ----------
build("Path", [
    (('cube', 1.0), T(0.0, -4.6, 0.03) @ S(1.4, 2.6, 0.06), 0),
    (('cube', 1.0), T(0.15, -2.6, 0.03) @ RZ(4) @ S(1.3, 1.8, 0.06), 0),
    (('cube', 1.0), T(0.0, -1.15, 0.03) @ S(1.3, 1.3, 0.06), 0),
], [MAT["path"]])

# ---------- house ----------
HX, HY = 0.0, 2.6
build("HouseBody", [
    (('cube', 1.0), T(0, 0, 0.95) @ S(2.8, 2.3, 1.9), 0),          # walls
    (('cube', 1.0), T(0, 0, 0.08) @ S(3.1, 2.6, 0.16), 1),          # foundation
], [MAT["cream"], MAT["stone"]], location=(HX, HY, 0))
build("HouseRoof", [
    (('cone', 4, 2.45, 0.05, 1.35), T(0, 0, 2.55) @ RZ(45), 0),   # pyramid roof
    (('cube', 1.0), T(0.75, 0.35, 2.75) @ S(0.42, 0.42, 0.95), 1), # chimney
], [MAT["roof"], MAT["stone"]], location=(HX, HY, 0))
build("HouseWindows", [
    (('cube', 1.0), T(-0.78, -1.16, 1.15) @ S(0.55, 0.06, 0.6), 0),
    (('cube', 1.0), T(0.78, -1.16, 1.15) @ S(0.55, 0.06, 0.6), 0),
    (('cube', 1.0), T(-1.41, 0.3, 1.2) @ S(0.06, 0.55, 0.6), 0),
    (('cube', 1.0), T(1.41, 0.3, 1.2) @ S(0.06, 0.55, 0.6), 0),
], [MAT["window"]], location=(HX, HY, 0))
# Door: origin at hinge (left vertical edge, ground level). Geometry spans x 0..0.68, z 0..1.2.
build("Door", [
    (('cube', 1.0), T(0.34, 0, 0.60) @ S(0.68, 0.08, 1.20), 0),
    (('ico', 1, 0.055), T(0.56, -0.07, 0.62), 1),                  # knob
], [MAT["door"], MAT["gold"]], location=(HX - 0.34, HY - 1.17, 0.02))

# ---------- trees + apples ----------
TREES = [((-3.7, 1.9, 0), 1.0), ((4.1, 1.5, 0), 1.25), ((-4.3, -1.9, 0), 0.9)]
MIKAN_OFFS = [(0.55, -0.38, 1.55), (-0.58, -0.35, 1.30), (0.02, -0.72, 1.45), (-0.18, -0.55, 1.78)]
for i, (pos, sc) in enumerate(TREES, 1):
    leaf = MAT["leaf"] if i % 2 else MAT["leaf2"]
    build(f"Tree_{i}", [
        (('cone', 10, 0.17, 0.11, 0.95), T(0, 0, 0.48), 0),
        (('ico', 1, 0.80), T(0, 0, 1.55), 1),
        (('ico', 1, 0.58), T(0.42, 0.08, 1.22), 1),
        (('ico', 1, 0.52), T(-0.40, -0.05, 1.28), 1),
        (('ico', 1, 0.45), T(0.05, 0.30, 1.80), 1),
    ], [MAT["bark"], leaf], location=pos, scale=sc)
    for j, off in enumerate(MIKAN_OFFS, 1):
        apos = (pos[0] + off[0] * sc, pos[1] + off[1] * sc, off[2] * sc)
        build(f"Mikan_{i}_{j}", [(('ico', 2, 0.11), T(0, 0, 0), 0)], [MAT["apple"]], location=apos)

# ---------- treasure chest ----------
CX, CY, CROT = 2.5, -2.7, -0.45
CR = Matrix.Rotation(CROT, 4, 'Z')
def chest_world(lx, ly, lz):
    v = CR @ Vector((lx, ly, lz)) + Vector((CX, CY, 0))
    return (v.x, v.y, v.z)

build("ChestBase", [
    (('cube', 1.0), T(0, 0, 0.23) @ S(1.15, 0.68, 0.46), 0),
    (('cube', 1.0), T(-0.36, 0, 0.23) @ S(0.13, 0.72, 0.48), 1),
    (('cube', 1.0), T(0.36, 0, 0.23) @ S(0.13, 0.72, 0.48), 1),
    (('cube', 1.0), T(0, 0, 0.05) @ S(1.22, 0.74, 0.10), 2),
    (('cube', 1.0), T(0, -0.36, 0.30) @ S(0.20, 0.05, 0.24), 1),   # lock plate (front)
], [MAT["wood"], MAT["gold"], MAT["wood2"]], location=(CX, CY, 0), rotation_z=CROT)
# Lid: origin at hinge (back top edge of base). Geometry spans y -0.68..0, z 0..0.17.
build("ChestLid", [
    (('cube', 1.0), T(0, -0.34, 0.085) @ S(1.15, 0.68, 0.17), 0),
    (('cube', 1.0), T(0, -0.34, 0.19) @ S(0.14, 0.68, 0.05), 1),
], [MAT["wood"], MAT["gold"]], location=chest_world(0, 0.34, 0.46), rotation_z=CROT)
# Treasures inside
TREASURES = [("Gem_1", "ruby", (-0.32, 0.0, 0.40)), ("Gem_2", "emerald", (0.02, 0.06, 0.44)),
             ("Gem_3", "sapphire", (0.34, -0.02, 0.40)), ("Coin_1", None, (-0.15, -0.08, 0.47)),
             ("Coin_2", None, (0.18, 0.10, 0.47)), ("Coin_3", None, (0.0, -0.14, 0.47))]
for name, mat_key, off in TREASURES:
    if mat_key:
        build(name, [(('ico', 1, 0.115), T(0, 0, 0), 0)], [MAT[mat_key]], location=chest_world(*off), rotation_z=CROT)
    else:
        build(name, [(('cone', 18, 0.095, 0.095, 0.035), T(0, 0, 0), 0)], [MAT["gold"]], location=chest_world(*off), rotation_z=CROT)

# ---------- flowers (origin at ground) ----------
FLOWERS = [((-1.9, -3.6, 0), "petal_pink", 1.15), ((-0.7, -4.1, 0), "petal_white", 1.0),
           ((0.8, -3.9, 0), "petal_orange", 1.25), ((4.5, -1.1, 0), "petal_purple", 1.0),
           ((-4.8, -0.4, 0), "petal_pink", 0.9), ((1.7, -4.5, 0), "petal_white", 1.1),
           ((-2.9, -4.6, 0), "petal_orange", 1.0), ((5.3, -3.4, 0), "petal_purple", 1.15)]
for i, (pos, petal, sc) in enumerate(FLOWERS, 1):
    parts = [(('cone', 7, 0.035, 0.025, 0.52), T(0, 0, 0.26), 0),
             (('ico', 1, 0.085), T(0, 0, 0.56), 2)]
    for k in range(6):
        a = math.radians(k * 60)
        parts.append((('ico', 1, 0.095), T(math.cos(a) * 0.14, math.sin(a) * 0.14, 0.53) @ S(1, 1, 0.5), 1))
    build(f"Flower_{i}", parts, [MAT["stem"], MAT[petal], MAT["center"]], location=pos, scale=sc)

# ---------- clouds ----------
CLOUDS = [((-4.2, 3.6, 5.4), 1.2), ((3.6, 4.6, 6.1), 1.45), ((0.6, -4.8, 5.7), 1.0)]
for i, (pos, sc) in enumerate(CLOUDS, 1):
    build(f"Cloud_{i}", [
        (('ico', 1, 0.62), T(0, 0, 0) @ S(1.25, 0.9, 0.55), 0),
        (('ico', 1, 0.48), T(0.55, 0.08, 0.06) @ S(1.2, 0.9, 0.55), 0),
        (('ico', 1, 0.44), T(-0.55, -0.05, 0.03) @ S(1.2, 0.9, 0.55), 0),
    ], [MAT["cloud"]], location=pos, scale=sc)

# ---------- fence ----------
fence_parts = []
for k in range(5):
    fence_parts.append((('cube', 1.0), T(-4.9 + k * 0.85, -4.55, 0.33) @ S(0.11, 0.07, 0.66), 0))
fence_parts.append((('cube', 1.0), T(-3.2, -4.55, 0.48) @ S(3.6, 0.06, 0.10), 0))
fence_parts.append((('cube', 1.0), T(-3.2, -4.55, 0.22) @ S(3.6, 0.06, 0.10), 0))
build("Fence", fence_parts, [MAT["white"]])

# ---------- grass tufts + rocks ----------
grass_parts, rock_parts = [], []
for _ in range(60):
    a = random.uniform(0, math.tau)
    r = 1.6 + random.random() * 6.9
    x, y = math.cos(a) * r, math.sin(a) * r
    if abs(x) < 1.1 and -5.6 < y < 0.4:
        continue  # keep the path clear
    if abs(x - HX) < 2.0 and abs(y - HY) < 1.8:
        continue
    h = random.uniform(0.22, 0.4)
    grass_parts.append((('cone', 5, 0.075, 0.01, h), T(x, y, h / 2), 0))
build("Grass", grass_parts, [MAT["leaf2"]])
for (x, y, s) in [(-5.6, 2.8, 0.34), (5.8, -0.6, 0.28), (-1.4, 4.6, 0.22), (6.1, 3.3, 0.4)]:
    rock_parts.append((('ico', 1, s), T(x, y, s * 0.5) @ S(1, 0.85, 0.65), 0))
build("Rocks", rock_parts, [MAT["rock"]])

# ---------- export ----------
os.makedirs(OUT_DIR, exist_ok=True)
bpy.ops.export_scene.gltf(filepath=GLB_PATH, export_format='GLB', export_yup=True, export_apply=False)
size = os.path.getsize(GLB_PATH)
n_obj = len(bpy.data.objects)
print(f"GEN_DONE objects={n_obj} glb_bytes={size} elapsed={time.time() - t0:.2f}s -> {GLB_PATH}")
