# Angelo headless scene for 261216 d08: small station platform + train (3D slot)
import bpy, bmesh, math, os, random, time
from mathutils import Matrix
t0=time.time(); random.seed(16)
OUT_DIR=os.path.expanduser("~/workspace/daily-game/x-workflow/runs/261216-daily/assets3d/d08")
GLB_PATH=os.path.join(OUT_DIR,"scene.glb")
bpy.ops.wm.read_factory_settings(use_empty=True)
def _l(c): return c/12.92 if c<=0.04045 else ((c+0.055)/1.055)**2.4
def make_mat(name,color,roughness=0.85,metallic=0.0,emission=None,es=0.0):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes["Principled BSDF"]
    lin=tuple(_l(c) for c in color); b.inputs["Base Color"].default_value=(*lin,1.0)
    b.inputs["Roughness"].default_value=roughness; b.inputs["Metallic"].default_value=metallic
    if emission is not None:
        el=tuple(_l(c) for c in emission)
        for k in ("Emission Color","Emission"):
            if k in b.inputs: b.inputs[k].default_value=(*el,1.0); break
        b.inputs["Emission Strength"].default_value=es
    return m
MAT={
 "platform":make_mat("Platform",(0.82,0.78,0.72)), "grass":make_mat("Grass",(0.45,0.75,0.38)),
 "rail":make_mat("Rail",(0.6,0.62,0.65),roughness=0.35,metallic=0.8), "wood":make_mat("Wood",(0.55,0.36,0.18)),
 "train_red":make_mat("TrainRed",(0.92,0.25,0.22),roughness=0.35), "train_cream":make_mat("TrainCream",(1.0,0.92,0.75),roughness=0.4),
 "train_blue":make_mat("TrainBlue",(0.25,0.5,0.95),roughness=0.35), "window":make_mat("Window",(0.65,0.88,1.0),roughness=0.15,emission=(0.65,0.88,1.0),es=0.4),
 "door":make_mat("Door",(1.0,0.75,0.25),roughness=0.4), "black":make_mat("Wheel",(0.15,0.15,0.17),roughness=0.5),
 "roof":make_mat("Roof",(0.35,0.45,0.6)), "leaf":make_mat("Leaf",(0.25,0.65,0.3)), "trunk":make_mat("Trunk",(0.45,0.3,0.16)),
 "cloud":make_mat("Cloud",(1.0,1.0,1.0),roughness=1.0), "flower":make_mat("Flower",(1.0,0.5,0.7),roughness=0.6),
 "signal":make_mat("SignalGreen",(0.2,0.95,0.4),emission=(0.2,0.95,0.4),es=1.2), "cat":make_mat("Cat",(1.0,0.6,0.25),roughness=0.7),
}
def T(x,y,z): return Matrix.Translation((x,y,z))
def S(sx,sy,sz): return Matrix.Diagonal((sx,sy,sz,1.0))
def RZ(d): return Matrix.Rotation(math.radians(d),4,'Z')
def RX(d): return Matrix.Rotation(math.radians(d),4,'X')
def build(name,parts,mats,location=(0,0,0),rz=0.0):
    mesh=bpy.data.meshes.new(name); obj=bpy.data.objects.new(name,mesh); bpy.context.collection.objects.link(obj)
    bm=bmesh.new()
    for kind,matrix,mi in parts:
        k=kind[0]
        if k=='cube': ret=bmesh.ops.create_cube(bm,size=kind[1],matrix=matrix)
        elif k=='cone': ret=bmesh.ops.create_cone(bm,cap_ends=True,segments=kind[1],radius1=kind[2],radius2=kind[3],depth=kind[4],matrix=matrix)
        elif k=='ico': ret=bmesh.ops.create_icosphere(bm,subdivisions=kind[1],radius=kind[2],matrix=matrix)
        else: raise ValueError(k)
        nf=set()
        for v in ret['verts']: nf.update(v.link_faces)
        for f in nf: f.material_index=mi
    bm.to_mesh(mesh); bm.free()
    for m in mats: mesh.materials.append(m)
    obj.location=location
    if rz: obj.rotation_euler=(0,0,rz)
    return obj
# ground: grass base + platform slab
build("Ground",[(('cube',1.0),T(0,0,-0.25)@S(18,11,0.5),0)], [MAT["grass"]])
build("Platform",[(('cube',1.0),T(0,1.9,0.25)@S(15,3.4,0.5),0)], [MAT["platform"]])
build("Track",[(('cube',1.0),T(0,-1.6,0.06)@S(16,1.6,0.12),0),(('cube',1.0),T(0,-1.15,0.16)@S(16,0.12,0.08),1),(('cube',1.0),T(0,-2.05,0.16)@S(16,0.12,0.08),1)], [MAT["wood"],MAT["rail"]])
# station roof shelter
build("Roof",[(('cube',1.0),T(0,0,2.6)@S(6.5,2.6,0.18),0),(('cube',1.0),T(-3.0,-0.9,1.3)@S(0.18,0.18,2.6),1),(('cube',1.0),T(3.0,-0.9,1.3)@S(0.18,0.18,2.6),1)], [MAT["roof"],MAT["black"]], location=(-3.5,2.6,0))
build("Bench",[(('cube',1.0),T(0,0,0.55)@S(2.2,0.5,0.1),0),(('cube',1.0),T(0,0.22,0.95)@S(2.2,0.1,0.7),0)], [MAT["wood"]], location=(1.8,2.9,0))
build("Signal",[(('cube',1.0),T(0,0,1.1)@S(0.14,0.14,2.2),0),(('ico',1,0.22),T(0,0,2.35),1)], [MAT["black"],MAT["signal"]], location=(5.6,0.6,0))
# train: engine + 2 cars on track (y=-1.6), doors as separate nodes with hinge origin at edge approx
build("TrainEngine",[(('cube',1.0),T(0,0,0.95)@S(2.6,1.5,1.5),0),(('cube',1.0),T(0,0,1.95)@S(2.7,1.6,0.3),1),(('ico',1,0.42),T(-0.8,-0.55,0.35),2),(('ico',1,0.42),T(0.8,-0.55,0.35),2),(('cube',1.0),T(0.45,0.78,1.15)@S(0.9,0.06,0.6),3)], [MAT["train_red"],MAT["roof"],MAT["black"],MAT["window"]], location=(-4.6,-1.6,0))
build("TrainCar1",[(('cube',1.0),T(0,0,0.95)@S(2.6,1.5,1.5),0),(('cube',1.0),T(0,0,1.95)@S(2.7,1.6,0.3),1),(('ico',1,0.42),T(-0.8,-0.55,0.35),2),(('ico',1,0.42),T(0.8,-0.55,0.35),2),(('cube',1.0),T(-0.6,0.78,1.15)@S(0.7,0.06,0.6),3),(('cube',1.0),T(0.6,0.78,1.15)@S(0.7,0.06,0.6),3)], [MAT["train_blue"],MAT["roof"],MAT["black"],MAT["window"]], location=(-1.7,-1.6,0))
build("TrainCar2",[(('cube',1.0),T(0,0,0.95)@S(2.6,1.5,1.5),0),(('cube',1.0),T(0,0,1.95)@S(2.7,1.6,0.3),1),(('ico',1,0.42),T(-0.8,-0.55,0.35),2),(('ico',1,0.42),T(0.8,-0.55,0.35),2),(('cube',1.0),T(-0.6,0.78,1.15)@S(0.7,0.06,0.6),3),(('cube',1.0),T(0.6,0.78,1.15)@S(0.7,0.06,0.6),3)], [MAT["train_cream"],MAT["roof"],MAT["black"],MAT["window"]], location=(1.2,-1.6,0))
for i,(x,parent) in enumerate([(-4.6,"e"),(-1.7,"1"),(1.2,"2")],1):
    build(f"Door_{i}",[(('cube',1.0),T(0,0,0.85)@S(0.75,0.08,1.35),0)], [MAT["door"]], location=(x, -0.78, 0))
# trees, flowers, clouds, cat on bench
for i,(x,y,s) in enumerate([(-6.8,3.6,1.0),(6.9,3.4,1.15),(4.9,4.2,0.85)],1):
    build(f"Tree_{i}",[(('cube',1.0),T(0,0,0.7)@S(0.35,0.35,1.4),0),(('ico',1,1.05),T(0,0,2.0),1)], [MAT["trunk"],MAT["leaf"]], location=(x,y,0))
for i in range(5):
    build(f"Flower_{i+1}",[(('cone',6,0.05,0.02,0.5),T(0,0,0.25),0),(('ico',1,0.16),T(0,0,0.55),1)], [MAT["leaf"],MAT["flower"]], location=(-6.5+i*1.3,4.6-(i%2)*0.5,0))
for i,(x,y,z,s) in enumerate([(-4, -3,4.2,1.2),(0.5,-3.5,4.8,1.5),(5,-2.8,4.4,1.0)],1):
    build(f"Cloud_{i}",[(('ico',1,0.7),T(0,0,0)@S(1.4,0.9,0.6),0),(('ico',1,0.5),T(0.7,0.1,0.1),0)], [MAT["cloud"]], location=(x,y,z))
build("Cat",[(('ico',1,0.28),T(0,0,0.25)@S(1.1,0.8,0.8),0),(('ico',1,0.18),T(0.28,0,0.5),0),(('cone',5,0.07,0.01,0.18),T(0.22,0.1,0.68),0),(('cone',5,0.07,0.01,0.18),T(0.22,-0.1,0.68),0)], [MAT["cat"]], location=(1.8,2.9,0.6))
build("Bird_1",[(('ico',1,0.18),T(0,0,0)@S(1.3,0.8,0.7),0),(('cone',4,0.16,0.02,0.5),T(-0.35,0.3,0.05)@RZ(50),0)], [MAT["window"]], location=(-1.5,-3.0,3.6))
build("Bird_2",[(('ico',1,0.15),T(0,0,0)@S(1.3,0.8,0.7),0),(('cone',4,0.13,0.02,0.4),T(-0.3,0.25,0.05)@RZ(50),0)], [MAT["window"]], location=(2.8,-3.4,4.0))
os.makedirs(OUT_DIR,exist_ok=True)
bpy.ops.export_scene.gltf(filepath=GLB_PATH,export_format='GLB',export_yup=True,export_apply=False)
print(f"GEN_DONE objects={len(bpy.data.objects)} glb_bytes={os.path.getsize(GLB_PATH)} elapsed={time.time()-t0:.2f}s -> {GLB_PATH}")
