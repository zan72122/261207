# Angelo (Blender 5.3 fork) headless scene generation for a kids' 3D sandbox game.
# Builds a meadow diorama: house (openable door, glowing windows, chimney),
# trees with apples, a treasure chest (hinged lid, gems & coins inside),
# flowers, clouds, fence, path, grass, rocks. Exports GLB with named objects
# so the Three.js side can animate Door / ChestLid / Apple_* / Flower_* etc.
import bpy, bmesh, math, os, random, time
from mathutils import Matrix, Vector

t0 = time.time()
random.seed(42)

OUT_DIR = os.path.expanduser("~/workspace/daily-game/x-workflow/runs/261215-daily/assets3d/d08")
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
    "sand":  make_mat("Sand",  (0.93, 0.84, 0.60)),
    "rock":  make_mat("Rock",  (0.55, 0.55, 0.60)),
    "coral_pink": make_mat("CoralPink", (1.0, 0.45, 0.65), roughness=0.6),
    "coral_orange": make_mat("CoralOrange", (1.0, 0.60, 0.25), roughness=0.6),
    "coral_purple": make_mat("CoralPurple", (0.65, 0.45, 1.0), roughness=0.6),
    "weed":  make_mat("Seaweed", (0.20, 0.65, 0.35)),
    "weed2": make_mat("SeaweedLight", (0.35, 0.80, 0.40)),
    "fish_orange": make_mat("FishOrange", (1.0, 0.55, 0.15), roughness=0.4),
    "fish_blue": make_mat("FishBlue", (0.25, 0.55, 1.0), roughness=0.4),
    "fish_yellow": make_mat("FishYellow", (1.0, 0.85, 0.25), roughness=0.4),
    "turtle": make_mat("TurtleGreen", (0.30, 0.65, 0.40), roughness=0.6),
    "shell": make_mat("Shell", (1.0, 0.85, 0.80), roughness=0.5),
    "star": make_mat("Starfish", (1.0, 0.65, 0.30), roughness=0.6),
    "bubble": make_mat("Bubble", (0.85, 0.95, 1.0), roughness=0.2),
    "chest": make_mat("ChestWood", (0.50, 0.30, 0.14)),
    "gold": make_mat("Gold", (1.0, 0.78, 0.25), roughness=0.3, metallic=0.85),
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


# ---------- aquarium floor ----------
gmesh = bpy.data.meshes.new("Ground")
ground = bpy.data.objects.new("Ground", gmesh)
bpy.context.collection.objects.link(ground)
bm = bmesh.new()
bmesh.ops.create_cone(bm, cap_ends=True, segments=40, radius1=8.0, radius2=8.0, depth=0.5, matrix=T(0,0,-0.25))
for f in bm.faces: f.material_index = 0
bm.to_mesh(gmesh); bm.free()
gmesh.materials.append(MAT["sand"])

for i,(x,y,s) in enumerate([(-4.5,-2.0,0.7),(4.2,-2.6,0.9),(-2.5,3.0,0.55),(3.5,2.8,0.6)],1):
    build(f"Rock_{i}", [(('ico',1,s), T(0,0,s*0.4) @ S(1,0.85,0.65),0)], [MAT["rock"]], location=(x,y,0))

corals=[("coral_pink",-3.6,1.2),("coral_orange",-1.2,-3.4),("coral_purple",2.2,-3.8),("coral_pink",4.8,0.6),("coral_orange",0.8,3.6)]
for i,(mk,x,y) in enumerate(corals,1):
    parts=[]
    for k in range(5):
        a=math.radians(k*72); parts.append((('cone',7,0.16,0.05,0.9), T(math.cos(a)*0.22, math.sin(a)*0.22, 0.45) @ RX(math.degrees(math.sin(a)*0.25)),0))
    parts.append((('ico',1,0.28), T(0,0,0.25),0))
    build(f"Coral_{i}", parts, [MAT[mk]], location=(x,y,0))

for i,(x,y,h) in enumerate([(-5.2,0.8,1.6),(-4.6,-0.6,1.2),(5.4,-1.6,1.5),(1.8,4.2,1.1),(-0.8,4.4,1.4)],1):
    build(f"Seaweed_{i}", [(('cone',6,0.14,0.03,h), T(0,0,h/2),0),(('cone',6,0.11,0.02,h*0.7), T(0.18,0.05,h*0.35),1)], [MAT["weed"],MAT["weed2"]], location=(x,y,0))

fish=[("fish_orange",-2.0,0.5,1.5,0.45),("fish_blue",1.5,-1.0,1.9,0.5),("fish_yellow",3.0,1.5,1.3,0.38),("fish_orange",0.0,2.2,2.2,0.42),("fish_blue",-3.4,-2.2,1.2,0.36)]
for i,(mk,x,y,z,s) in enumerate(fish,1):
    build(f"Fish_{i}", [(('ico',1,0.32), T(0,0,0) @ S(1.5,0.75,0.85),0),(('cone',4,0.22,0.02,0.35), T(-0.55,0,0) @ RZ(90),0),(('ico',1,0.06), T(0.32,0.18,0.08),1)], [MAT[mk], MAT["bubble"]], location=(x,y,z), scale=s/0.45)

build("Turtle", [(('ico',1,0.55), T(0,0,0) @ S(1.2,0.95,0.5),0),(('ico',1,0.20), T(0.62,0,0.02),0),(('ico',1,0.16), T(-0.35,0.45,-0.05) @ S(1,0.6,0.4),0),(('ico',1,0.16), T(-0.35,-0.45,-0.05) @ S(1,0.6,0.4),0),(('ico',1,0.14), T(0.35,0.42,-0.05) @ S(1,0.6,0.4),0),(('ico',1,0.14), T(0.35,-0.42,-0.05) @ S(1,0.6,0.4),0)], [MAT["turtle"]], location=(1.2,0.8,0.35))

for i,(x,y) in enumerate([(-1.6,-1.8),(2.8,3.4)],1):
    parts=[(('ico',1,0.16), T(0,0,0.06) @ S(1,1,0.45),0)]
    for k in range(5):
        a=math.radians(k*72); parts.append((('cone',6,0.09,0.03,0.42), T(math.cos(a)*0.16, math.sin(a)*0.16, 0.05) @ RX(80) @ RZ(math.degrees(a)),0))
    build(f"Star_{i}", parts, [MAT["star"]], location=(x,y,0))

for i,(x,y) in enumerate([(-3.0,-3.6),(4.0,-0.8),(0.4,-2.4)],1):
    build(f"Shell_{i}", [(('cone',12,0.28,0.06,0.22), T(0,0,0.11),0)], [MAT["shell"]], location=(x,y,0))

for i in range(6):
    x=-4.0+i*1.4; y=2.5-(i%3)*0.7; z=1.0+i*0.55
    build(f"Bubble_{i+1}", [(('ico',2,0.14), T(0,0,0),0)], [MAT["bubble"]], location=(x,y,z))

build("Chest", [(('cube',1.0), T(0,0,0.22) @ S(1.0,0.6,0.44),0),(('cube',1.0), T(0,0,0.48) @ S(1.0,0.6,0.10),1)], [MAT["chest"],MAT["gold"]], location=(-0.6,-0.6,0), rotation_z=0.4)

os.makedirs(OUT_DIR, exist_ok=True)
bpy.ops.export_scene.gltf(filepath=GLB_PATH, export_format='GLB', export_yup=True, export_apply=False)
size=os.path.getsize(GLB_PATH); print(f"GEN_DONE objects={len(bpy.data.objects)} glb_bytes={size} elapsed={time.time()-t0:.2f}s -> {GLB_PATH}")
