"""光を焼いた背景をつくる道具箱（m08 の gen_room.py から、題材によらない部分だけを切り出したもの）
   使い方: from bake_kit import *  →  box/lathe/tube/ball/quad/push/plant/sack で物を置く
           bake_all(mats, build_lights)  … build_lights() は {層の名:(光の一覧, 太陽の間接光を足すか, 空の色と強さ)} を返す
   出力: geo/room_*.npz（uv1=光の貼り場所） img/lm_*.webp json/room.json"""
import sys,os,json,time,numpy as np, bpy, bmesh
from mathutils import Matrix,Vector
sys.path.insert(0,os.path.dirname(__file__)); from sdf import oklch,to_srgb
OUT=sys.argv[1]; SPP=int(sys.argv[2]) if len(sys.argv)>2 else 64; LM=int(sys.argv[3]) if len(sys.argv)>3 else 1024
for d in('geo','img','json','tmp'): os.makedirs(f'{OUT}/{d}',exist_ok=True)
t0=time.time(); rg=np.random.default_rng(3); bpy.ops.wm.read_factory_settings(use_empty=True)
PARTS=[] # (material, v, f(tri), n, uv, color, weight)
def bm_out(bm,mat,col,M=None,uvs='box',scale=1.0,weight=1.0,grain=None,rough=0.6,metal=0.0,var=0.05):
    if M is not None: bm.transform(M)
    bmesh.ops.triangulate(bm,faces=bm.faces[:]); bm.verts.ensure_lookup_table(); bm.verts.index_update()
    v=np.array([p.co[:] for p in bm.verts],dtype=np.float64); f=np.array([[q.index for q in fc.verts] for fc in bm.faces],dtype=np.int64); bm.free()
    push(v,f,mat,col,uvs,scale,weight,grain,rough,metal,var)
def push(v,f,mat,col,uvs='box',scale=1.0,weight=1.0,grain=None,rough=0.6,metal=0.0,var=0.05,orient=False):
    if orient:
        q=v-v.mean(0); vol=np.einsum('ij,ij->i',q[f[:,0]],np.cross(q[f[:,1]],q[f[:,2]])).sum(); f=f if vol>0 else f[:,::-1]
    a,b,c=v[f[:,0]],v[f[:,1]],v[f[:,2]]; fn=np.cross(b-a,c-a); n=np.zeros_like(v)
    for i in range(3): np.add.at(n,f[:,i],fn)
    n/=np.maximum(np.linalg.norm(n,axis=1)[:,None],1e-12); L=np.maximum(np.linalg.norm(fn,axis=1)[:,None],1e-12); fu=fn/L
    # box 投影の uv：面ごとに頂点を分ける
    ax=np.argmax(np.abs(fu),axis=1); ext=v.max(0)-v.min(0); long=int(np.argmax(ext)) if grain is None else grain; off=rg.random(2)*7
    if uvs=='own': V2,F2,N2,UV=v,f,n,np.zeros((len(v),2))
    else:
        key={};V2=[];N2=[];UV=[];F2=[]
        for t in range(len(f)):
            o=[]; axes=[i for i in range(3) if i!=ax[t]]; ua=long if long in axes else axes[0]; va=[i for i in axes if i!=ua][0]
            for q in f[t]:
                k=(q,ax[t]); 
                if k not in key: key[k]=len(V2); V2.append(v[q]); N2.append(n[q]); UV.append((v[q][ua]*scale+off[0],v[q][va]*scale+off[1]))
                o.append(key[k])
            F2.append(o)
        V2,F2,N2,UV=map(np.array,(V2,F2,N2,UV))
    c=np.array(col)*(1+(rg.random()-.5)*2*var); PARTS.append(dict(mat=mat,v=V2,f=F2,n=N2,uv=UV,col=np.tile(np.clip(c,0,1),(len(V2),1)),w=weight,r=rough,m=metal))
def box(x0,x1,y0,y1,z0,z1,mat,col,bev=0.012,seg=2,M=None,**k):
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); s=(x1-x0,y1-y0,z1-z0); bm.transform(Matrix.Translation(((x0+x1)/2,(y0+y1)/2,(z0+z1)/2))@Matrix.Diagonal((*s,1)))
    if bev: bmesh.ops.bevel(bm,geom=bm.edges[:],offset=min(bev,min(s)*0.45),segments=seg,profile=0.5,affect='EDGES')
    bm_out(bm,mat,col,M,**k)
def lathe(prof,mat,col,c=(0,0,0),n=32,M=None,**k):
    p=np.array(prof,float); a=np.arange(n)*2*np.pi/n; v=np.concatenate([np.stack([np.sin(a)*r+c[0],np.full(n,y)+c[1],np.cos(a)*r+c[2]],-1) for r,y in p]); f=[]
    for i in range(len(p)-1):
        for j in range(n): q=(j+1)%n; f+= [[i*n+j,i*n+q,(i+1)*n+q],[i*n+j,(i+1)*n+q,(i+1)*n+j]]
    if M is not None: M=np.array(M); v=v@M[:3,:3].T+M[:3,3]
    push(v,np.array(f),mat,col,orient=True,**k)
def tube(pts,r,mat,col,n=12,**k):
    pts=np.array(pts,float); rr=np.full(len(pts),r) if np.isscalar(r) else np.array(r); V=[];F=[]
    for i,p in enumerate(pts):
        d=pts[min(i+1,len(pts)-1)]-pts[max(i-1,0)]; d/=np.linalg.norm(d); u=np.cross(d,[0,1,0] if abs(d[1])<.9 else [1,0,0]); u/=np.linalg.norm(u); w=np.cross(d,u)
        for j in range(n): a=j*2*np.pi/n; V.append(p+(u*np.cos(a)+w*np.sin(a))*rr[i])
    for i in range(len(pts)-1):
        for j in range(n): q=(j+1)%n; F+=[[i*n+j,(i+1)*n+q,i*n+q],[i*n+j,(i+1)*n+j,(i+1)*n+q]]
    push(np.array(V),np.array(F),mat,col,orient=True,**k)
def ball(c,r,mat,col,n=24,**k):
    r=(r,)*3 if np.isscalar(r) else r; a=np.linspace(0,np.pi,n//2+1); prof=[(max(np.sin(t),1e-4),-np.cos(t)) for t in a]; M=Matrix.Translation(c)@Matrix.Diagonal((*r,1)); lathe(prof,mat,col,n=n,M=M,**k)
def quad(p,mat,col,**k): push(np.array(p,float),np.array([[0,1,2],[0,2,3]]),mat,col,**k)
C=lambda *a:oklch(*a)
json_={}
terra=C(.66,.12,42); leaf=C(.70,.13,140); leaf2=C(.78,.14,128)
def plant(c,s,seed):
    r2=np.random.default_rng(seed); lathe([(.001,.0),(.105,.0),(.135,.21),(.150,.215),(.150,.25),(.125,.25),(.12,.20),(.001,.20)],'paint',C(.70,.115,40),c=c,n=28,rough=.8,M=Matrix.Translation(c)@Matrix.Scale(s,4)@Matrix.Translation((-c[0],-c[1],-c[2])))
    for i in range(15):
        a0=i*2.4; h=.30+.32*r2.random(); o=.10+.16*r2.random(); b=np.array(c)+np.array([0,.2*s,0]); tip=b+np.array([np.sin(a0)*o,h,np.cos(a0)*o])*s; mid=b+np.array([np.sin(a0)*o*.3,h*.62,np.cos(a0)*o*.3])*s; T=np.linspace(0,1,7)[:,None]; pts=(1-T)**2*b+2*T*(1-T)*mid+T*T*tip; tube(pts,.007*s,'paint',leaf,n=6)
        d=tip-mid; d/=np.linalg.norm(d); M=Matrix.Translation(tip)@Vector((0,1,0)).rotation_difference(Vector(d)).to_matrix().to_4x4(); ball((0,0,0),1,'paint',leaf,n=10) if 0 else None
        v=[];F=[]; m=9
        for t in np.linspace(0,1,m): w=np.sin(np.pi*min(1,t*.98+.02))**.8*.052*s; y=(t-.25)*.21*s; v+=[[-w,y,.012*s*np.cos(t*3)],[0,y,-.012*s+.012*s*np.cos(t*3)],[w,y,.012*s*np.cos(t*3)]]
        for j in range(m-1): F+=[[3*j,3*j+1,3*j+4],[3*j,3*j+4,3*j+3],[3*j+1,3*j+2,3*j+5],[3*j+1,3*j+5,3*j+4]]
        v=np.array(v); MM=np.array(M); v=v@MM[:3,:3].T+MM[:3,3]; F=np.array(F); fn=np.cross(v[F[:,1]]-v[F[:,0]],v[F[:,2]]-v[F[:,0]]); vn=np.zeros_like(v); [np.add.at(vn,F[:,k],fn) for k in range(3)]; vn/=np.linalg.norm(vn,axis=1,keepdims=True)+1e-9; push(v+vn*.004*s,F,'paint',leaf if i%2 else leaf2,rough=.45,var=.10); push(v-vn*.004*s,F[:,::-1],'paint',leaf if i%2 else leaf2,rough=.45,var=.10)
def sack(c,s,col,seed): 
    M=Matrix.Translation(c)@Matrix.Scale(s,4); lathe([(.001,0),(.17,.0),(.215,.05),(.225,.18),(.205,.33),(.15,.42),(.085,.455),(.075,.475),(.12,.53),(.11,.54),(.05,.49),(.001,.485)],'paint',col,M=M,n=30,rough=.95); tube([[np.sin(q)*.084*s+c[0],.463*s+c[1],np.cos(q)*.084*s+c[2]] for q in np.linspace(0,2*np.pi,20)],.014*s,'paint',terra,n=8)
def basket(c,rr,h,col): 
    for i in range(6): t=i/5; tube([[c[0]+np.sin(q)*(rr*(.82+.2*t)),c[1]+.03+h*t,c[2]+np.cos(q)*(rr*(.82+.2*t))] for q in np.linspace(0,2*np.pi,30)],h/9,'paint',np.array(col)*(0.92 if i%2 else 1.04),n=8,rough=.8)
    lathe([(0.001,.02),(rr*.8,.02),(rr*.8,.05)],'paint',np.array(col)*.7,c=c,n=24,rough=.9)
def light(kind,name,loc,to=None,col=(1,1,1),e=10,size=(1,1),ang=0.01):
    L=bpy.data.lights.new(name,kind); L.color=[float(x) for x in col]; L.energy=e
    if kind=='AREA': L.shape='RECTANGLE'; L.size,L.size_y=size
    if kind=='POINT': L.shadow_soft_size=size
    if kind=='SUN': L.angle=ang
    o=bpy.data.objects.new(name,L); p=Vector((loc[0],-loc[2],loc[1])); o.location=p
    if to is not None: d=Vector((to[0],-to[2],to[1]))-p; o.rotation_euler=d.to_track_quat('-Z','Y').to_euler()
    bpy.context.scene.collection.objects.link(o); return o
norm=lambda c:np.array(c)/max(c)
allL=[]
def bake_all(mats,build,tex=(),proxies=None):
    global allL
    # ---- まとめて光用 uv を作る
    import xatlas
    V=[];Fq=[];o=0;own=[]
    for k,p in enumerate(PARTS): V.append(p['v']);Fq.append(p['f']+o);o+=len(p['v']);own.append(np.full(len(p['v']),k))
    AV=np.concatenate(V).astype(np.float32);AF=np.concatenate(Fq).astype(np.uint32);AN=np.concatenate([p['n'] for p in PARTS]).astype(np.float32);AU=np.concatenate([p['uv'] for p in PARTS]);AC=np.concatenate([p['col'] for p in PARTS]);own=np.concatenate(own)
    # 光の細かさ：部品ごとの重みで拡大し、部品同士が混ざらないよう離してから展開
    at=xatlas.Atlas()
    for p in PARTS: q=(p['v']-p['v'].mean(0))*p['w']; at.add_mesh(q.astype(np.float32),p['f'].astype(np.uint32),p['n'].astype(np.float32))
    co=xatlas.ChartOptions(); co.max_iterations=2; co.max_cost=3.0; po=xatlas.PackOptions(); po.padding=2; po.resolution=LM; po.bilinear=True; at.generate(co,po); vm=[];idx=[];uv=[];base=0;o2=0
    for k,p in enumerate(PARTS): m_,i_,u_=at[k]; vm.append(m_+base); idx.append(i_+o2); uv.append(u_); base+=len(p['v']); o2+=len(m_)
    vm=np.concatenate(vm);idx=np.concatenate(idx).astype(np.int64);uv=np.concatenate(uv); print('atlas',at.width,at.height,'charts',at.chart_count,'util',round(float(at.utilization),3),'verts',len(vm),'tris',len(idx),round(time.time()-t0,1),flush=True)
    AV,AN,AU,AC,own=AV[vm],AN[vm],AU[vm],AC[vm],own[vm]
    # xatlas が LM より大きくなったら縦横それぞれ 0..1 に収めてあるので、そのまま使う
    rough=np.array([p['r'] for p in PARTS]); metal=np.array([p['m'] for p in PARTS]); mk=np.array([mats.index(p['mat']) for p in PARTS])
    for mi,mn in enumerate(mats):
        f=idx[mk[own[idx[:,0]]]==mi]; u,inv=np.unique(f,return_inverse=True); f2=inv.reshape(-1,3); uu=AU[u]; 
        if mn in tex: uu=uu-np.floor(uu.min(0)); json_[mn+'_uvs']=float(np.ceil(uu.max())); uu=uu/json_[mn+'_uvs']
        np.savez(f'{OUT}/geo/room_{mn}.npz',v=AV[u].astype(np.float32),n=AN[u].astype(np.float32),uv=uu.astype(np.float32),uv1=uv[u],i=f2.astype(np.uint32),extra=np.stack([(np.clip(rough[own[u]],0,1)*255),metal[own[u]]*255,0*u,0*u],-1).astype(np.uint8),col=(np.clip(to_srgb(AC[u]),0,1)*255+.5).astype(np.uint8)); print(mn,len(u),len(f2))
    json.dump(json_,open(f'{OUT}/json/room.json','w'))
    if SPP==0: return
    # ---- Cycles
    def b(v): v=np.asarray(v); return np.stack([v[...,0],-v[...,2],v[...,1]],-1)
    obs=[]
    def mkobj(name,ix):
        u,inv=np.unique(ix,return_inverse=True); ix2=inv.reshape(-1,3); me=bpy.data.meshes.new(name); me.from_pydata(b(AV[u]).tolist(),[],ix2.tolist()); me.update(); ob=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(ob); li=ix.reshape(-1)
        ul=me.uv_layers.new(name='lm'); ul.data.foreach_set('uv',np.stack([uv[li,0],1-uv[li,1]],-1).astype(np.float32).ravel()); ut=me.uv_layers.new(name='tex'); ut.data.foreach_set('uv',np.stack([AU[li,0],1-AU[li,1]],-1).astype(np.float32).ravel())
        ca=me.color_attributes.new('col','FLOAT_COLOR','CORNER'); ca.data.foreach_set('color',np.concatenate([AC[li],np.ones((len(li),1))],-1).astype(np.float32).ravel()); me.normals_split_custom_set(b(AN[li]).tolist()); me.uv_layers['lm'].active=True; obs.append((ob,me,ix)); return ob
    mkobj('room',idx)
    imgs={}
    target=bpy.data.images.new('bake',LM,LM,float_buffer=True,alpha=False); target.colorspace_settings.name='Non-Color'
    for mn in mats:
        m=bpy.data.materials.new(mn); m.use_nodes=True; nt=m.node_tree; bs=nt.nodes['Principled BSDF']; bs.inputs['Roughness'].default_value=.8; bs.inputs['Specular IOR Level'].default_value=0.0
        vc=nt.nodes.new('ShaderNodeVertexColor'); vc.layer_name='col'; out=vc.outputs['Color']
        if mn!='paint':
            im=nt.nodes.new('ShaderNodeTexImage'); im.image=bpy.data.images.load(f'{OUT}/img/{mn}.webp'); uvn=nt.nodes.new('ShaderNodeUVMap'); uvn.uv_map='tex'; nt.links.new(uvn.outputs[0],im.inputs[0]); mx=nt.nodes.new('ShaderNodeMix'); mx.data_type='RGBA'; mx.blend_type='MULTIPLY'; mx.inputs['Factor'].default_value=1; cs=[i for i in mx.inputs if i.type=='RGBA']; nt.links.new(vc.outputs[0],cs[0]); nt.links.new(im.outputs[0],cs[1]); out=[o for o in mx.outputs if o.type=='RGBA'][0]
        nt.links.new(out,bs.inputs['Base Color']); tn=nt.nodes.new('ShaderNodeTexImage'); tn.image=target; nt.nodes.active=tn
        for _,me,_ in obs: me.materials.append(m)
    for _,me,ix in obs: me.polygons.foreach_set('material_index',mk[own[ix[:,0]]].astype(np.int32)); me.update()
    def solid(name,col,em=None,es=0):
        m=bpy.data.materials.new(name); m.use_nodes=True; bs=m.node_tree.nodes['Principled BSDF']; bs.inputs['Base Color'].default_value=(*[float(x) for x in col],1); bs.inputs['Specular IOR Level'].default_value=0
        if em is not None: bs.inputs['Emission Color'].default_value=(*[float(x) for x in em],1); bs.inputs['Emission Strength'].default_value=es
        return m
    def cube(c,s,ry,mat):
        bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); M=Matrix.Translation(c)@Matrix.Rotation(ry,4,'Y')@Matrix.Diagonal((*s,1)); v=[M@p.co for p in bm.verts]; f=[[q.index for q in fc.verts] for fc in bm.faces]; bm.free(); me=bpy.data.meshes.new('c'); me.from_pydata([(p.x,-p.z,p.y) for p in v],[],f); o=bpy.data.objects.new('c',me); me.materials.append(mat); bpy.context.scene.collection.objects.link(o); return o
    prox=proxies(cube,solid) if proxies else []
    sun,LA=build(); LL=[sun]+[o for v in LA.values() for o in v[0]]
    sc=bpy.context.scene; bpy.context.preferences.addons.get('cycles') or bpy.ops.preferences.addon_enable(module='cycles'); sc.render.engine='CYCLES'; cy=sc.cycles; cy.device='CPU'; cy.samples=SPP; cy.max_bounces=6; cy.diffuse_bounces=5; cy.use_denoising=False; cy.sample_clamp_indirect=6; sc.render.bake.margin=6; sc.render.bake.use_clear=True
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; bg=w.node_tree.nodes['Background']; bg.inputs[1].default_value=0
    bpy.context.view_layer.objects.active=obs[0][0]; [o.select_set(True) for o,_,_ in obs]; 
    def bake(on,filt,sky=None):
        for o in LL: o.hide_render=o not in on
        bg.inputs[1].default_value=0 if sky is None else sky[1]
        if sky is not None: bg.inputs[0].default_value=(*[float(x) for x in sky[0]],1)
        t=time.time(); bpy.ops.object.bake(type='DIFFUSE',pass_filter=filt); a=np.empty(LM*LM*4,dtype=np.float32); target.pixels.foreach_get(a); a=a.reshape(LM,LM,4)[::-1,:,:3].copy(); print('bake',[o.name for o in on][:2],filt,round(time.time()-t,1),'max',a.max(),'mean',a.mean(),flush=True); return a
    import oidn
    def denoise(a):
        a=np.ascontiguousarray(a.astype(np.float32)); r=np.zeros_like(a); d=oidn.NewDevice(); oidn.CommitDevice(d); f=oidn.NewFilter(d,'RTLightmap'); oidn.SetSharedFilterImage(f,'color',a,oidn.FORMAT_FLOAT3,a.shape[1],a.shape[0]); oidn.SetSharedFilterImage(f,'output',r,oidn.FORMAT_FLOAT3,a.shape[1],a.shape[0]); oidn.CommitFilter(f); oidn.ExecuteFilter(f); e=oidn.GetDeviceError(d); 
        if e and e[0]: print('oidn',e)
        return r
    from PIL import Image
    raw={}
    for k,(ls,withsun,sky,px) in LA.items():
        for o in prox: o.hide_render=not px
        raw[k]=bake(ls,{'DIRECT','INDIRECT'},sky)
        if withsun: raw[k]=raw[k]+bake([sun],{'INDIRECT'})
    scl={}
    for k,a in raw.items():
        try: a=denoise(a)
        except Exception as e: print('denoise failed',repr(e))
        s=float(np.percentile(a,99.7))*1.15; scl[k]=s; e=np.sqrt(np.clip(a/s,0,1)); Image.fromarray((e*255+rg.random(e.shape)).clip(0,255).astype(np.uint8)).save(f'{OUT}/img/lm_{k}.webp','WEBP',quality=90,method=6)
    json_['lm']=scl; json.dump(json_,open(f'{OUT}/json/room.json','w')); print(scl,'total',round(time.time()-t0,1))

