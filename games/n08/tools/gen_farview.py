"""遠くの風景（果樹園の丘・風車・家）を朝・夕・夜の 3 つの光でレンダリングする。 gen_farview.py <out> [spp] [幅]
   ゲームのカメラから見て、横 21.5 × 縦 4.8 の板（14.5 先）にちょうど重なる画角。空は透明。"""
import sys,os,time,io,numpy as np,bpy,bmesh
from mathutils import Matrix,Vector
sys.path.insert(0,os.path.dirname(__file__)); from sdf import oklch
from PIL import Image
OUT=sys.argv[1]; SPP=int(sys.argv[2]) if len(sys.argv)>2 else 48; W=int(sys.argv[3]) if len(sys.argv)>3 else 2560; os.makedirs(OUT+'/img',exist_ok=True); t0=time.time()
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; rg=np.random.default_rng(11); CY=2.62; C=lambda *a:(*[float(x) for x in oklch(*a)],1)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def H(x,d): # 地面の高さ。手前は谷、奥へ丘が重なる
    h=-2.6+1.9*ss(14,30,d)*(.6+.4*np.sin(x*.10+.6)); h=h+3.0*np.exp(-((d-44-5*np.sin(x*.05))/9)**2)*(.55+.45*np.sin(x*.085+2.2)); h=h+6.2*np.exp(-((d-78-8*np.sin(x*.03+1))/16)**2)*(.6+.4*np.sin(x*.052+.4)); h=h+15*np.exp(-((d-150)/30)**2)*(.55+.32*np.sin(x*.026+2.0)+.13*np.sin(x*.071)); return h+.10*np.sin(x*.7+d*.3)
def mat(name,col,rand=0,emit=None,attr=False,warm=None):
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; n.clear(); out=n.new('ShaderNodeOutputMaterial'); b=n.new('ShaderNodeBsdfDiffuse'); b.inputs[0].default_value=col; src=None
    if attr: a=n.new('ShaderNodeAttribute'); a.attribute_name='col'; src=a.outputs['Color']
    if rand: # 物ごとの色のゆらぎと、上向きの面を明るく
        o=n.new('ShaderNodeObjectInfo'); r=n.new('ShaderNodeMix'); r.data_type='RGBA'; r.inputs[6].default_value=col; r.inputs[7].default_value=warm; l.new(o.outputs['Random'],r.inputs[0]); src=r.outputs[2]
    if src: l.new(src,b.inputs[0])
    hz=n.new('ShaderNodeEmission'); hz.name='haze'; cd=n.new('ShaderNodeCameraData'); mr=n.new('ShaderNodeMapRange'); mr.inputs[1].default_value=22; mr.inputs[2].default_value=175; mr.inputs[4].default_value=.86; pw=n.new('ShaderNodeMath'); pw.operation='POWER'; pw.inputs[1].default_value=.72; l.new(cd.outputs['View Z Depth'],mr.inputs[0]); l.new(mr.outputs[0],pw.inputs[0]); mx=n.new('ShaderNodeMixShader'); l.new(pw.outputs[0],mx.inputs[0]); s=b.outputs[0]
    if emit is not None: e=n.new('ShaderNodeEmission'); e.name='glow'; e.inputs[0].default_value=emit; ad=n.new('ShaderNodeAddShader'); l.new(s,ad.inputs[0]); l.new(e.outputs[0],ad.inputs[1]); s=ad.outputs[0]
    l.new(s,mx.inputs[1]); l.new(hz.outputs[0],mx.inputs[2]); l.new(mx.outputs[0],out.inputs[0]); return m
def obj(name,me,m,loc=(0,0,0),s=1,rot=0):
    o=bpy.data.objects.new(name,me); o.location=(loc[0],loc[2],loc[1]); o.scale=(s,s,s) if np.isscalar(s) else (s[0],s[2],s[1]); o.rotation_euler=(0,0,rot); sc.collection.objects.link(o)
    if m and not me.materials: me.materials.append(m)
    return o
# 地面：畑のしま、草地、くねる道
nx,nd=520,420; xs=np.linspace(-1,1,nx); ds=14+ (190-14)*np.linspace(0,1,nd)**1.7; X=xs[None,:]*(ds[:,None]*.95+6); D=np.repeat(ds[:,None],nx,1); Z=H(X,D); V=np.stack([X,D,Z],-1).reshape(-1,3); i=np.arange((nd-1)*(nx-1)); r,c=i//(nx-1),i%(nx-1); a=r*nx+c; F=np.stack([a,a+1,a+nx+1,a+nx],1)
g1,g2,g3=[np.array(C(*q)[:3]) for q in((.70,.150,132),(.78,.150,122),(.62,.130,142))]; n1=.5+.5*np.sin(X*.21+np.sin(D*.13)*1.7); col=g1+(g2-g1)*n1[...,None]; n2=ss(.2,.9,np.sin(D*.17+X*.06)); col=col+(g3-col)*(n2*.6)[...,None]
fld=ss(.55,.62,np.sin(X*.075+1.1)*np.sin(D*.11+.4))*(D<100); st=.5+.5*np.sin((X*.8+D*.35)*2.6); fc=np.array(C(.86,.12,98)[:3])*st[...,None]+np.array(C(.74,.14,118)[:3])*(1-st[...,None]); col=col+(fc-col)*(fld*.85)[...,None]
px=3.8+4.2*np.sin(D*.085+.3)+(D-14)*.05; pw=np.abs(X-px); pm=ss(.75,.5,pw)*(D<72); col=col+(np.array(C(.88,.06,82)[:3])-col)*pm[...,None]
me=bpy.data.meshes.new('ground'); me.from_pydata(V.tolist(),[],F.tolist()); me.polygons.foreach_set('use_smooth',[True]*len(F)); at=me.color_attributes.new('col','FLOAT_COLOR','POINT'); at.data.foreach_set('color',np.concatenate([col.reshape(-1,3),np.ones((nx*nd,1))],1).astype(np.float32).ravel()); obj('ground',me,mat('ground',(1,1,1,1),attr=True))
# 木：もこもこの玉を寄せたもの 3 種
def tree_mesh(k):
    bm=bmesh.new(); R=np.random.default_rng(k)
    for i in range(7): a=i*2.4; q=0 if i==0 else .42; M=Matrix.Translation((np.sin(a)*q,np.cos(a)*q,.95+.09*i+(.25 if i==0 else 0)))@Matrix.Scale(.62-.045*i if i else .72,4); bmesh.ops.create_icosphere(bm,subdivisions=4,radius=1,matrix=M)
    for v in bm.verts:
        p=np.array(v.co); w=.060*np.sin(p[0]*17+k)*np.sin(p[1]*19)*np.sin(p[2]*18+k)+.03*np.sin(p[0]*37)*np.sin(p[1]*33+k)*np.sin(p[2]*35); v.co+=v.normal*float(w) if v.normal.length else Vector()
    m=bpy.data.meshes.new(f'tree{k}'); bm.to_mesh(m); bm.free(); m.polygons.foreach_set('use_smooth',[True]*len(m.polygons)); return m
T=[tree_mesh(k) for k in range(3)]; bm=bmesh.new(); bmesh.ops.create_cone(bm,segments=10,radius1=.12,radius2=.08,depth=1,matrix=Matrix.Translation((0,0,.4))); tk=bpy.data.meshes.new('trunk'); bm.to_mesh(tk); bm.free(); bark=mat('bark',C(.50,.06,50))
bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=2,radius=1); fr=bpy.data.meshes.new('fruit'); bm.to_mesh(fr); bm.free()
greens=mat('leafA',C(.60,.150,138),1,warm=C(.76,.160,124)); pinks=mat('leafB',C(.80,.090,8),1,warm=C(.90,.055,20)); warm=mat('leafC',C(.72,.150,62),1,warm=C(.84,.145,92)); frm=[mat('f0',C(.62,.20,26)),mat('f1',C(.76,.17,58)),mat('f2',C(.88,.15,98))]
TM=[[m.copy() for m in T] for _ in range(3)]
for L,mm in zip(TM,(greens,pinks,warm)):
    for m in L: m.materials.append(mm)
used=[]
def tree(x,d,s,kind=0,fruit=None):
    y=float(H(x,d)); obj('t',TM[kind][rg.integers(3)],None,(x,y,d),s*rg.uniform(.9,1.1),rg.uniform(0,6.28)); obj('k',tk,bark,(x,y,d),s); used.append((x,d))
    if fruit is not None:
        for _ in range(10): a=rg.uniform(-1.3,1.3)+np.pi; e=rg.uniform(-.5,.7); obj('f',FM[fruit],None,(x+np.sin(a)*np.cos(e)*.98*s,y+(1.15+np.sin(e)*.75)*s,d+np.cos(a)*np.cos(e)*.98*s),.10*s)
FM=[fr.copy() for _ in range(3)]
for m,q in zip(FM,frm): m.materials.append(q)
for row in range(5): # 果樹園：きれいな列
    for j in range(9): x=-3.5+j*2.7+row*.6; d=29+row*4.0+.05*x; (abs(x-(3.8+4.2*np.sin(d*.085+.3)+(d-14)*.05))>1.5) and tree(x,d,1.0,0,row%3)
for j in range(8): tree(-27+j*2.7,33+(j%2)*1.0,1.05,0,1)
for j in range(7): tree(24+j*2.6,36+(j%3),1.1,1 if j%2 else 0)
for _ in range(330): # 奥の丘に、ふんわり散らす
    d=rg.uniform(48,125); x=rg.uniform(-1,1)*(d*.8+4); f=np.sin(x*.075+1.1)*np.sin(d*.11+.4)
    if f>.45 or np.sin(x*.16+d*.09)<-.1 or abs(x-(3.8+4.2*np.sin(d*.085+.3)+(d-14)*.05))<2: continue
    tree(x,d,rg.uniform(1.1,2.0),int(rg.choice([0,0,0,0,1,2])))
# 家と風車
wall=mat('wall',C(.95,.02,85)); roof=mat('roof',C(.66,.15,32)); roof2=mat('roof2',C(.62,.09,235)); wood=mat('wood',C(.58,.07,55)); win=mat('win',C(.45,.04,240),emit=C(.86,.13,75)); sail=mat('sail',C(.97,.015,85))
def poly(vs,fs,m,loc,s=1,rot=0): q=bpy.data.meshes.new('p'); q.from_pydata([(v[0],v[2],v[1]) for v in vs],[],fs); bmm=bmesh.new(); bmm.from_mesh(q); bmesh.ops.recalc_face_normals(bmm,faces=bmm.faces); bmm.to_mesh(q); bmm.free(); return obj('p',q,m,loc,s,rot)
def cube(x0,x1,y0,y1,z0,z1,m,loc,s=1,rot=0): return poly([(x0,y0,z0),(x1,y0,z0),(x1,y1,z0),(x0,y1,z0),(x0,y0,z1),(x1,y0,z1),(x1,y1,z1),(x0,y1,z1)],[(0,1,2,3),(4,5,6,7),(0,1,5,4),(2,3,7,6),(1,2,6,5),(0,3,7,4)],m,loc,s,rot)
def house(x,d,s,rf,rot=0):
    p=(x,float(H(x,d))-.1,d); cube(-1.2,1.2,0,1.3,-.8,.8,wall,p,s,rot); poly([(-1.4,1.25,-1),(1.4,1.25,-1),(1.4,1.25,1),(-1.4,1.25,1),(-1.4,2.2,0),(1.4,2.2,0)],[(0,1,5,4),(2,3,4,5),(0,3,4),(1,2,5),(0,1,2,3)],rf,p,s,rot); cube(.55,.85,1.6,2.45,-.1,.2,wall,p,s,rot)
    for a in(-.75,.35): cube(a,a+.42,.45,.95,-.86,-.79,win,p,s,rot)
    cube(-.2,.2,0,.85,-.85,-.79,wood,p,s,rot)
house(12.5,46,1.35,roof,.25); house(17.2,49,1.1,roof2,-.2); house(-15,52,1.4,roof,-.1); house(1.5,66,1.4,roof2,.1)
wx,wd=8.2,52.; wy=float(H(wx,wd))-.2; bm=bmesh.new(); bmesh.ops.create_cone(bm,segments=20,radius1=1.35,radius2=.85,depth=4.4,matrix=Matrix.Translation((0,0,2.2))); q=bpy.data.meshes.new('mill'); bm.to_mesh(q); bm.free(); q.polygons.foreach_set('use_smooth',[True]*len(q.polygons)); obj('mill',q,wall,(wx,wy,wd),1.25)
bm=bmesh.new(); bmesh.ops.create_cone(bm,segments=20,radius1=1.05,radius2=.02,depth=1.2,matrix=Matrix.Translation((0,0,5.0))); q=bpy.data.meshes.new('cap'); bm.to_mesh(q); bm.free(); obj('cap',q,roof,(wx,wy,wd),1.25); cube(-.28,.28,2.2,2.9,-1.2,-1.02,win,(wx,wy,wd),1.25); cube(-.35,.35,0,1.2,-1.38,-1.2,wood,(wx,wy,wd),1.25)
if '--sail' in sys.argv: # ふだんは羽なし：羽はゲーム側で回す
    pass
print('MILL hub',wx,wy+4.35*1.25,wd-1.25*1.25)
# カメラ・光
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); co.location=(0,0,CY); co.rotation_euler=(np.pi/2,0,0); cam.sensor_width=36; cam.lens=36*14.5/21.5; cam.clip_end=500; Hh=int(round(W*4.8/21.5/2)*2); cam.shift_y=(1.8-CY)/21.5; sc.camera=co
sc.render.engine='CYCLES'; cy=sc.cycles; cy.samples=SPP; cy.use_denoising=False; cy.max_bounces=4; cy.diffuse_bounces=3; cy.use_adaptive_sampling=True; sc.render.threads_mode='FIXED'; sc.render.threads=int(os.environ.get('THREADS','3')); sc.render.resolution_x=W; sc.render.resolution_y=Hh; sc.render.film_transparent=True; sc.view_settings.view_transform='Standard'
try: cy.use_denoising=True; cy.denoiser='OPENIMAGEDENOISE'
except Exception as e: print('no denoise',e)
wo=bpy.data.worlds.new('w'); sc.world=wo; wo.use_nodes=True; bg=wo.node_tree.nodes['Background']; sd=bpy.data.lights.new('s','SUN'); so=bpy.data.objects.new('s',sd); sc.collection.objects.link(so); sd.angle=.05
LOOK=dict(day=((-2.4,4.6,3.2),C(.96,.05,85),3.3,C(.86,.06,235),.95,C(.90,.045,218),.92,0),eve=((3.2,1.5,-3.6),C(.80,.15,50),4.2,C(.74,.085,320),.85,C(.80,.105,40),.86,1.2),night=((-2.0,3.6,1.6),C(.80,.06,260),.42,C(.42,.09,280),.42,C(.42,.095,288),.42,3.2))
for name,(p,sc_,si,wc,wi,hc,hi,wn) in LOOK.items():
    if len(sys.argv)>4 and name not in sys.argv[4].split(','): continue
    so.rotation_euler=Vector((-p[0],p[2],-p[1])).to_track_quat('-Z','Y').to_euler(); sd.color=sc_[:3]; sd.energy=si; bg.inputs[0].default_value=wc; bg.inputs[1].default_value=wi
    for m in bpy.data.materials:
        if m.use_nodes and 'haze' in m.node_tree.nodes: h=m.node_tree.nodes['haze']; h.inputs[0].default_value=hc; h.inputs[1].default_value=hi
        if m.use_nodes and 'glow' in m.node_tree.nodes: m.node_tree.nodes['glow'].inputs[1].default_value=wn
    sc.render.filepath=f'{OUT}/tmp/far_{name}.png'; sc.render.image_settings.color_mode='RGBA'; bpy.ops.render.render(write_still=True); im=np.array(Image.open(sc.render.filepath)).astype(np.uint8); al=im[...,3]>200; top=np.where(al.any(0),al.argmax(0),im.shape[0]-1) # 透明な所の色を、すぐ下の色で埋める（ふちが黒くならないように）
    for x in range(im.shape[1]): im[:top[x],x,:3]=im[min(top[x]+1,im.shape[0]-1),x,:3]
    Image.fromarray(im).save(f'{OUT}/img/far_{name}.webp',quality=84,method=6,alpha_quality=88); print(name,os.path.getsize(f'{OUT}/img/far_{name}.webp')//1000,'KB',round(time.time()-t0,1),flush=True)
