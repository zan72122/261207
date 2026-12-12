# Angelo (Blender 5.3 fork) headless scene generation for a kids' 3D sandbox game.
# Builds a seaside lighthouse cove diorama: lighthouse (lamp + beam), dock,
# boats, buoys, shells, starfish, clouds, rocks. Exports GLB with named objects
# so the Three.js side can animate Lamp / LightBeam / Boat_* / Buoy_* etc.
import bpy, bmesh, math, os, random, time
from mathutils import Matrix, Vector

t0 = time.time()
random.seed(42)

OUT_DIR = os.path.expanduser("~/workspace/daily-game/x-workflow/runs/261213-daily/assets3d/d08")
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
    "sand":   make_mat("Sand",   (0.96, 0.87, 0.62)),
    "sea":    make_mat("Sea",    (0.15, 0.55, 0.85), roughness=0.35),
    "sea2":   make_mat("SeaLight",(0.35, 0.75, 0.95), roughness=0.35),
    "red":    make_mat("LighthouseRed", (0.90, 0.25, 0.22)),
    "lamp":   make_mat("LampGlow", (1.0, 0.90, 0.45), emission=(1.0, 0.80, 0.30), emission_strength=1.6),
    "beam":   make_mat("BeamGlow", (1.0, 0.92, 0.55), emission=(1.0, 0.85, 0.35), emission_strength=0.9),
    "sail":   make_mat("SailWhite", (0.99, 0.97, 0.92)),
    "shellpink": make_mat("ShellPink", (1.0, 0.70, 0.75), roughness=0.4),
    "starfish":  make_mat("StarfishOrange", (1.0, 0.55, 0.20), roughness=0.6),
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


# ---------- ground disc (top = sand, side/bottom = dirt) ----------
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
gmesh.materials.append(MAT["sand"])

# ---------- sea (front apron, animated on the JS side by node name) ----------
build("Sea", [
    (('cube', 1.0), T(0, 0, 0) @ S(17.0, 4.6, 0.10), 0),
    (('cube', 1.0), T(-3.0, 1.6, 0.02) @ S(6.0, 0.5, 0.12), 1),
    (('cube', 1.0), T(3.5, 0.6, 0.02) @ S(5.0, 0.45, 0.12), 1),
], [MAT["sea"], MAT["sea2"]], location=(0, -7.6, 0.06))

# ---------- dock ----------
build("Dock", [
    (('cube', 1.0), T(0, 0, 0.28) @ S(1.5, 4.2, 0.14), 0),
    (('cube', 1.0), T(-0.6, -1.8, 0.10) @ S(0.16, 0.16, 0.36), 1),
    (('cube', 1.0), T(0.6, -1.8, 0.10) @ S(0.16, 0.16, 0.36), 1),
    (('cube', 1.0), T(-0.6, 1.6, 0.10) @ S(0.16, 0.16, 0.36), 1),
    (('cube', 1.0), T(0.6, 1.6, 0.10) @ S(0.16, 0.16, 0.36), 1),
], [MAT["wood"], MAT["wood2"]], location=(2.8, -4.6, 0))

# ---------- lighthouse (back-left on the sand) ----------
LX, LY = -3.4, 2.8
build("LighthouseBody", [
    (('cone', 20, 1.05, 0.82, 1.15), T(0, 0, 0.58), 0),
    (('cone', 20, 0.82, 0.66, 1.05), T(0, 0, 1.68), 1),
    (('cone', 20, 0.66, 0.54, 1.05), T(0, 0, 2.70), 0),
    (('cone', 20, 0.78, 0.78, 0.16), T(0, 0, 3.30), 2),
    (('cube', 1.0), T(0, -0.78, 0.55) @ S(0.55, 0.08, 1.05), 3),
], [MAT["white"], MAT["red"], MAT["stone"], MAT["door"]], location=(LX, LY, 0))
build("LighthouseRoof", [
    (('cone', 16, 0.78, 0.05, 0.85), T(0, 0, 4.15), 0),
], [MAT["red"]], location=(LX, LY, 0))
# Lamp: own node so JS can pulse / spin its glow.
build("Lamp", [
    (('ico', 2, 0.34), T(0, 0, 0), 0),
], [MAT["lamp"]], location=(LX, LY, 3.62))
# LightBeam: origin at the lamp; geometry extends towards -Y (out to sea, front).
build("LightBeam", [
    (('cone', 14, 0.12, 1.05, 3.6), T(0, -1.8, 0) @ RX(-90), 0),
], [MAT["beam"]], location=(LX, LY, 3.62))

# ---------- boats ----------
BOATS = [((-0.6, -6.9, 0.18), 1.0, "red"), ((4.9, -6.2, 0.18), 0.8, "gold"), ((-4.6, -6.0, 0.18), 0.7, "emerald")]
for i, (pos, sc, accent) in enumerate(BOATS, 1):
    build(f"Boat_{i}", [
        (('cube', 1.0), T(0, 0, 0.16) @ S(1.35, 0.55, 0.32), 0),
        (('cone', 4, 0.39, 0.02, 0.55), T(0.88, 0, 0.16) @ RZ(45), 0),
        (('cone', 7, 0.035, 0.025, 1.05), T(-0.05, 0, 0.80), 1),
        (('cube', 1.0), T(0.16, 0.02, 0.92) @ S(0.55, 0.04, 0.72), 2),
    ], [MAT[accent] if accent in MAT else MAT["wood"], MAT["bark"], MAT["sail"]], location=pos, scale=sc)

# ---------- buoys ----------
for i, pos in enumerate([(-2.2, -7.9, 0.22), (1.6, -8.4, 0.22)], 1):
    build(f"Buoy_{i}", [
        (('ico', 1, 0.30), T(0, 0, 0) @ S(1, 1, 0.8), 0),
        (('cone', 10, 0.16, 0.02, 0.34), T(0, 0, 0.32), 1),
    ], [MAT["red"], MAT["white"]], location=pos)

# ---------- shells + starfish on the sand ----------
SHELLS = [(-1.2, -3.4, 0), (0.9, -2.6, 0), (-3.1, -1.6, 0), (4.2, -3.2, 0), (1.9, -1.2, 0)]
for i, pos in enumerate(SHELLS, 1):
    build(f"Shell_{i}", [
        (('ico', 1, 0.17), T(0, 0, 0.05) @ S(1, 0.85, 0.5), 0),
    ], [MAT["shellpink"] if i % 2 else MAT["white"]], location=pos)
for i, pos in enumerate([(-2.0, -4.5, 0), (5.4, -2.0, 0)], 1):
    parts = []
    for k in range(5):
        a = math.radians(k * 72)
        parts.append((('cone', 6, 0.10, 0.02, 0.42), T(math.cos(a) * 0.17, math.sin(a) * 0.17, 0.05) @ RX(90) @ RZ(0), 0))
    parts.append((('ico', 1, 0.13), T(0, 0, 0.06) @ S(1, 1, 0.5), 0))
    build(f"Starfish_{i}", parts, [MAT["starfish"]], location=pos)

# ---------- pine trees (back edge) ----------
TREES = [((4.3, 2.6, 0), 1.1), ((6.0, 0.6, 0), 0.9), ((-5.8, 0.8, 0), 1.0)]
for i, (pos, sc) in enumerate(TREES, 1):
    build(f"Tree_{i}", [
        (('cone', 10, 0.16, 0.10, 0.9), T(0, 0, 0.45), 0),
        (('cone', 12, 0.95, 0.05, 1.5), T(0, 0, 1.55), 1),
        (('cone', 12, 0.70, 0.05, 1.2), T(0, 0, 2.35), 1),
    ], [MAT["bark"], MAT["leaf"]], location=pos, scale=sc)

# ---------- clouds ----------
CLOUDS = [((-4.2, 3.6, 5.6), 1.2), ((3.6, 4.6, 6.3), 1.45), ((0.6, -4.8, 5.9), 1.0)]
for i, (pos, sc) in enumerate(CLOUDS, 1):
    build(f"Cloud_{i}", [
        (('ico', 1, 0.62), T(0, 0, 0) @ S(1.25, 0.9, 0.55), 0),
        (('ico', 1, 0.48), T(0.55, 0.08, 0.06) @ S(1.2, 0.9, 0.55), 0),
        (('ico', 1, 0.44), T(-0.55, -0.05, 0.03) @ S(1.2, 0.9, 0.55), 0),
    ], [MAT["cloud"]], location=pos, scale=sc)

# ---------- rocks + seaweed tufts ----------
rock_parts = []
for (x, y, s) in [(-6.2, -3.4, 0.36), (6.4, -4.2, 0.30), (-1.6, 4.8, 0.24), (6.2, 3.6, 0.42)]:
    rock_parts.append((('ico', 1, s), T(x, y, s * 0.5) @ S(1, 0.85, 0.65), 0))
build("Rocks", rock_parts, [MAT["rock"]])
weed_parts = []
for _ in range(36):
    x = random.uniform(-7.5, 7.5); y = random.uniform(-5.2, -3.6)
    h = random.uniform(0.22, 0.42)
    weed_parts.append((('cone', 5, 0.07, 0.01, h), T(x, y, h / 2), 0))
build("Seaweed", weed_parts, [MAT["leaf2"]])

# ---------- export ----------
os.makedirs(OUT_DIR, exist_ok=True)
bpy.ops.export_scene.gltf(filepath=GLB_PATH, export_format='GLB', export_yup=True, export_apply=False)
size = os.path.getsize(GLB_PATH)
n_obj = len(bpy.data.objects)
print(f"GEN_DONE objects={n_obj} glb_bytes={size} elapsed={time.time() - t0:.2f}s -> {GLB_PATH}")
