# Angelo headless scene for 261218 d01: bus rear view + engine hatch (3D slot, scene seed @hattorihiroki_)
import bpy, bmesh, math, os, random, time
from mathutils import Matrix
t0=time.time(); random.seed(18)
OUT_DIR=os.path.expanduser("~/workspace/daily-game/x-workflow/runs/261218-daily/assets3d/d01")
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
 "ground":make_mat("Ground",(0.62,0.62,0.6)), "bus":make_mat("BusBody",(0.25,0.65,0.9),roughness=0.35,metallic=0.15),
 "bus2":make_mat("BusStripe",(1.0,0.85,0.25),roughness=0.4), "dark":make_mat("DarkMetal",(0.25,0.27,0.3),roughness=0.4,metallic=0.7),
 "engine":make_mat("EngineBlock",(0.55,0.58,0.62),roughness=0.35,metallic=0.8), "pipe":make_mat("Pipe",(0.8,0.5,0.25),roughness=0.3,metallic=0.8),
 "belt":make_mat("Belt",(0.12,0.12,0.14),roughness=0.9), "fan":make_mat("Fan",(0.9,0.9,0.92),roughness=0.3,metallic=0.6),
 "light":make_mat("RearLight",(1.0,0.25,0.2),roughness=0.25,emission=(1.0,0.2,0.15),es=0.7),
 "amber":make_mat("AmberLight",(1.0,0.6,0.15),roughness=0.25,emission=(1.0,0.55,0.1),es=0.7),
 "glass":make_mat("RearGlass",(0.3,0.45,0.6),roughness=0.15,metallic=0.3), "tire":make_mat("Tire",(0.1,0.1,0.11),roughness=0.95),
 "hub":make_mat("Hub",(0.85,0.86,0.88),roughness=0.3,metallic=0.8), "cone":make_mat("Cone",(1.0,0.45,0.15)),
 "box":make_mat("Toolbox",(0.9,0.3,0.25),roughness=0.5), "bucket":make_mat("Bucket",(0.3,0.7,0.95),roughness=0.5),
}
def T(x,y,z): return Matrix.Translation((x,y,z))
def S(sx,sy,sz): return Matrix.Diagonal((sx,sy,sz,1.0))
def RZ(d): return Matrix.Rotation(math.radians(d),4,'Z')
def RX(d): return Matrix.Rotation(math.radians(d),4,'X')
def build(name,parts,mats,location=(0,0,0)):
    mesh=bpy.data.meshes.new(name); obj=bpy.data.objects.new(name,mesh); bpy.context.collection.objects.link(obj)
    bm=bmesh.new()
    for kind,matrix,mi in parts:
        k=kind[0]
        if k=='cube': ret=bmesh.ops.create_cube(bm,size=kind[1],matrix=matrix)
        elif k=='cone': ret=bmesh.ops.create_cone(bm,cap_ends=True,segments=kind[1],radius1=kind[2],radius2=kind[3],depth=kind[4],matrix=matrix)
        elif k=='ico': ret=bmesh.ops.create_icosphere(bm,subdivisions=kind[1],radius=kind[2],matrix=matrix)
        elif k=='cyl': ret=bmesh.ops.create_cone(bm,cap_ends=True,segments=kind[1],radius1=kind[2],radius2=kind[2],depth=kind[3],matrix=matrix)
        else: raise ValueError(k)
        nf=set()
        for v in ret['verts']: nf.update(v.link_faces)
        for f in nf: f.material_index=mi
    bm.to_mesh(mesh); bm.free()
    for m in mats: mesh.materials.append(m)
    obj.location=location
    return obj
# ground (depot floor)
build("Ground",[(('cube',1.0),T(0,0,-0.25)@S(22,14,0.5),0)],[MAT["ground"]])
# bus body seen from behind: width 5.4, height 4.6, at y=+1.2 (front away), rear face toward camera at y~-0.6
build("BusBody",[
 (('cube',1.0),T(0,0,2.5)@S(5.4,3.6,5.0),0),
 (('cube',1.0),T(0,-1.83,3.9)@S(5.4,0.06,0.9),1),   # yellow stripe on rear
 (('cube',1.0),T(0,-1.84,4.55)@S(3.6,0.05,0.85),2), # rear glass
],[MAT["bus"],MAT["bus2"],MAT["glass"]],location=(0,1.2,0))
# engine hatch: origin at top hinge (z=3.1), panel hangs down covering engine bay; JS rotates around X at origin
build("EngineHatch",[
 (('cube',1.0),T(0,0,-0.95)@S(3.4,0.12,1.9),0),
 (('cube',1.0),T(0,-0.08,-0.95)@S(2.6,0.03,0.28),1), # vent slits band
 (('cube',1.0),T(0,-0.08,-1.55)@S(2.6,0.03,0.28),1),
],[MAT["bus"],MAT["dark"]],location=(0,-0.68,3.1))
# engine bay interior (revealed when hatch opens)
build("EngineBlock",[
 (('cube',1.0),T(0,0,0.75)@S(2.2,1.1,1.5),0),
 (('cube',1.0),T(-0.7,0,1.65)@S(0.5,0.7,0.3),1),
 (('cube',1.0),T(0.7,0,1.65)@S(0.5,0.7,0.3),1),
],[MAT["engine"],MAT["dark"]],location=(0,-0.35,0.55))
build("Fan",[(('cyl',16,0.62,0.18),RX(90)@T(0,0,0),0),
 (('cube',1.0),T(0,0,0)@S(1.15,0.16,0.05),0),
 (('cube',1.0),RZ(60)@T(0,0,0)@S(1.15,0.16,0.05),0),
 (('cube',1.0),RZ(120)@T(0,0,0)@S(1.15,0.16,0.05),0),
],[MAT["fan"]],location=(0,-0.95,1.55))
build("Pipes",[
 (('cyl',10,0.11,1.6),T(-1.25,0,0.8)@S(1,1,1),0),
 (('cyl',10,0.11,1.6),T(1.25,0,0.8)@S(1,1,1),0),
 (('cyl',10,0.09,2.4),RX(90)@T(0,0,1.62),0),
],[MAT["pipe"]],location=(0,-0.4,0.55))
build("Belt",[(('cyl',14,0.34,0.14),RX(90)@T(0,0,0),0)],[MAT["belt"]],location=(-0.75,-0.98,0.95))
build("Belt2",[(('cyl',14,0.26,0.14),RX(90)@T(0,0,0),0)],[MAT["belt"]],location=(0.75,-0.98,0.95))
# rear lights (blink targets)
for side,x in (("L",-2.35),("R",2.35)):
    build(f"RearLight_{side}",[(('cube',1.0),T(0,0,0)@S(0.55,0.1,0.8),0),(('cube',1.0),T(0,-0.01,0.52)@S(0.55,0.1,0.35),1)],[MAT["light"],MAT["amber"]],location=(x,-0.66,1.15))
# exhaust pipe (puff source)
build("Exhaust",[(('cyl',12,0.14,1.1),RX(90)@T(0,0,0),0)],[MAT["dark"]],location=(-1.9,-0.9,0.45))
# wheels (rear, partially visible)
for side,x in (("L",-2.15),("R",2.15)):
    build(f"Wheel_{side}",[(('cyl',18,0.85,0.5),RZ(90)@T(0,0,0),0),(('cyl',18,0.38,0.54),RZ(90)@T(0,0,0),1)],[MAT["tire"],MAT["hub"]],location=(x,1.0,0.85))
# depot props
build("Cone_1",[(('cone',12,0.32,0.05,0.75),T(0,0,0.37),0)],[MAT["cone"]],location=(-3.6,-1.8,0))
build("Cone_2",[(('cone',12,0.32,0.05,0.75),T(0,0,0.37),0)],[MAT["cone"]],location=(3.6,-1.8,0))
build("Toolbox",[(('cube',1.0),T(0,0,0.3)@S(1.1,0.6,0.6),0)],[MAT["box"]],location=(3.4,-0.6,0))
build("Bucket",[(('cyl',14,0.34,0.55),T(0,0,0.27),0)],[MAT["bucket"]],location=(-3.4,-0.6,0))
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=GLB_PATH,export_format='GLB')
tris=sum(len(o.data.polygons) for o in bpy.context.scene.objects if o.type=='MESH')
print("GLB_DONE",GLB_PATH,os.path.getsize(GLB_PATH),"objects",len(bpy.context.scene.objects),"polys",tris,"secs",round(time.time()-t0,2))
