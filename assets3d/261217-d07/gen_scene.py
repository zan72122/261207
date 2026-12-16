# Angelo headless scene for 261217 d07: laundry pole + distant apartments (3D slot, forced perspective)
import bpy, bmesh, math, os, random, time
from mathutils import Matrix
t0=time.time(); random.seed(17)
OUT_DIR=os.path.expanduser("~/workspace/daily-game/x-workflow/runs/261217-daily/assets3d/d07")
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
 "ground":make_mat("Ground",(0.55,0.72,0.45)), "balcony":make_mat("Balcony",(0.85,0.82,0.78)),
 "pole":make_mat("Pole",(0.65,0.67,0.7),roughness=0.35,metallic=0.7), "apt1":make_mat("AptCream",(0.95,0.9,0.8)),
 "apt2":make_mat("AptPink",(0.95,0.75,0.75)), "apt3":make_mat("AptBlue",(0.7,0.82,0.95)),
 "window":make_mat("WindowLit",(1.0,0.85,0.45),roughness=0.3,emission=(1.0,0.8,0.35),es=0.9),
 "windowdark":make_mat("WindowDark",(0.35,0.45,0.6),roughness=0.3),
 "shirt":make_mat("Shirt",(1.0,1.0,1.0)), "towel":make_mat("Towel",(0.45,0.75,1.0)), "sock":make_mat("Sock",(1.0,0.55,0.6)),
 "pin":make_mat("Clothespin",(1.0,0.8,0.2),roughness=0.5), "cloud":make_mat("Cloud",(1.0,1.0,1.0),roughness=1.0),
 "sun":make_mat("Sun",(1.0,0.85,0.3),emission=(1.0,0.8,0.25),es=1.0), "tree":make_mat("Leaf",(0.3,0.65,0.32)), "trunk":make_mat("Trunk",(0.45,0.3,0.16)),
}
def T(x,y,z): return Matrix.Translation((x,y,z))
def S(sx,sy,sz): return Matrix.Diagonal((sx,sy,sz,1.0))
def RZ(d): return Matrix.Rotation(math.radians(d),4,'Z')
def build(name,parts,mats,location=(0,0,0)):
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
    return obj
build("Ground",[(('cube',1.0),T(0,0,-0.25)@S(20,12,0.5),0)],[MAT["ground"]])
build("Balcony",[(('cube',1.0),T(0,0,0.15)@S(9,3.2,0.3),0),(('cube',1.0),T(0,1.55,0.8)@S(9,0.12,1.3),1)],[MAT["balcony"],MAT["pole"]],location=(0,2.8,0))
# laundry pole: two posts + horizontal pole (animation target: pins slide along it)
build("LaundryPole",[(('cube',1.0),T(-3.6,0,1.1)@S(0.12,0.12,2.2),0),(('cube',1.0),T(3.6,0,1.1)@S(0.12,0.12,2.2),0),(('cube',1.0),T(0,0,2.25)@S(7.6,0.1,0.1),0)],[MAT["pole"]],location=(0,1.6,0))
for i,(mat,x) in enumerate([(MAT["shirt"],-2.4),(MAT["towel"],-0.8),(MAT["sock"],0.9),(MAT["shirt"],2.5)],1):
    build(f"Laundry_{i}",[(('cube',1.0),T(0,0,-0.55)@S(1.1,0.06,1.1),0)],[mat],location=(x,1.6,2.25))
    build(f"Clothespin_{i}",[(('cube',1.0),T(0,0,0.12)@S(0.16,0.22,0.35),0)],[MAT["pin"]],location=(x,1.6,2.25))
# distant apartments (forced-perspective targets: JS hangs them on the pole at apparent size)
for i,(mat,x,y,h) in enumerate([(MAT["apt1"],-5.5,-3.5,4.2),(MAT["apt2"],0.2,-4.2,5.2),(MAT["apt3"],5.6,-3.5,3.6)],1):
    parts=[(('cube',1.0),T(0,0,h/2)@S(2.6,1.2,h),0)]
    for r in range(3):
        for c in range(2):
            parts.append((('cube',1.0),T(-0.65+c*1.3,0.63,1.0+r*1.25)@S(0.7,0.05,0.8),1 if (r+c+i)%2==0 else 2))
    build(f"Apartment_{i}",parts,[mat,MAT["window"],MAT["windowdark"]],location=(x,y,0))
for i,(x,y) in enumerate([(-7.5,1.5),(7.6,1.0)],1):
    build(f"Tree_{i}",[(('cube',1.0),T(0,0,0.7)@S(0.35,0.35,1.4),0),(('ico',1,1.05),T(0,0,2.0),1)],[MAT["trunk"],MAT["tree"]],location=(x,y,0))
for i,(x,y,z,s) in enumerate([(-4,-2,5.2,1.2),(3,-2.5,5.8,1.5)],1):
    build(f"Cloud_{i}",[(('ico',1,0.7),T(0,0,0)@S(1.4,0.9,0.6),0),(('ico',1,0.5),T(0.7,0.1,0.1),0)],[MAT["cloud"]],location=(x,y,z))
build("Sun",[(('ico',1,0.8),T(0,0,0),0)],[MAT["sun"]],location=(7.5,-3,5.5))
os.makedirs(OUT_DIR,exist_ok=True)
bpy.ops.export_scene.gltf(filepath=GLB_PATH,export_format='GLB',export_yup=True,export_apply=False)
print(f"GEN_DONE objects={len(bpy.data.objects)} glb_bytes={os.path.getsize(GLB_PATH)} elapsed={time.time()-t0:.2f}s -> {GLB_PATH}")
