"""build/*.pkl を集めて Mitsuba シーンを組む。"""
import numpy as np, os, sys, time, importlib.util, glob
from . import mats as BM, spd, bsdfs as BS, out as O, ground, okl, terrain as T
ROOT=O.ROOT;DISTRICTS=['princess','street','town','harbor','farshore','mountains']
GROUPS=['key','lamp','window','far']   # 光源群(空は別扱い): 主役まわり / 街の灯具 / 窓と店先 / 港・遠岸・山
def all_mats(names=DISTRICTS):
    M=dict(BM.MATS);G=dict(BM.GLASS)
    for n in names:
        f=f'{ROOT}/districts/{n}/mats.py'
        if os.path.exists(f):
            s=importlib.util.spec_from_file_location(f'mats_{n}',f);m=importlib.util.module_from_spec(s);s.loader.exec_module(m);M.update(getattr(m,'MATS',{}));G.update(getattr(m,'GLASS',{}))
    return M,G
def table(M):
    import mitsuba as mi
    ids={k:i for i,k in enumerate(M)};t=np.zeros((len(M),BS.NF),np.float32)
    def coef(c): return np.array(mi.srgb_model_fetch(mi.ScalarColor3f([float(v) for v in okl.lch(*c)])))
    for k,i in ids.items():
        d=dict(BM.D);u=set(M[k])-set(d)
        if u: raise ValueError(f'材質 {k} に未知の項目 {u}')
        d.update(M[k]);d['b']=d['b'] or d['a']
        for p,q in (('a','a'),('b','b'),('m','m')): t[i,[BS.IDX[p+str(j)] for j in range(3)]]=coef(d[q])
        for f in ('rough','f0','metal','snow','cw','ch','off','mortar','jit','celld','swap','su','sv','ncol','nh','dust','sheen','sss','lap','stain','glint','warp'): t[i,BS.IDX[f]]=float(d[f])
    return ids,t
def cell(d):
    # 灯りをまとめる升目の大きさ(m)。12m 以内はまとめない
    return np.select([d<12,d<70,d<200,d<420],[0.,4.,12.,24.],56.)
def split_light(l,span=3.):
    """幅が span(m) を超える発光メッシュを、頂点でつながった部分ごとに見て、距離に応じた升目ごとに分ける。カメラから70m以内にかかる物だけ(遠い灯りは分けても選び方がほぼ変わらず、読み込みが7倍かかる)"""
    if l['kind']=='sphere' or np.ptp(l['V'],axis=0).max()<=span or np.hypot(l['V'][:,0],l['V'][:,1]).min()>70: return [l]
    from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components as cc
    V=np.asarray(l['V']);F=np.asarray(l['F']);_,u=np.unique(np.round(V,4),axis=0,return_inverse=True);u=u.ravel();G=u[F];n=int(u.max())+1
    _,lab=cc(coo_matrix((np.ones(2*len(F)),(np.r_[G[:,0],G[:,1]],np.r_[G[:,1],G[:,2]])),shape=(n,n)),directed=False);fl=lab[G[:,0]]
    A=V[F].mean(1);m=int(fl.max())+1;w=np.bincount(fl,minlength=m);C=np.stack([np.bincount(fl,A[:,k],m) for k in range(3)],1)/np.maximum(w,1)[:,None];g=cell(np.hypot(C[:,0],C[:,1]));q=np.floor(C/np.where(g>0,g,1.)[:,None]).astype(np.int64);q[g==0]=np.stack([np.flatnonzero(g==0)+10**7]*3,1)
    fl=np.unique(np.c_[q,g],axis=0,return_inverse=True)[1].ravel()[fl];o=np.argsort(fl,kind='stable');out=[]
    for ix in np.split(o,np.flatnonzero(np.diff(fl[o]))+1):
        k,iv=np.unique(F[ix],return_inverse=True);out.append(dict(l,V=V[k],F=iv.reshape(-1,3)))
    return out
class Asm:
    def __init__(s,names,ground_on=True,sky=None,quality=1.,fine=True,lights=True,visible=None,water=True,verbose=True,figure=True,disp=False):
        s.disp=disp   # False: 屈折の向きだけ全波長共通にする(遠・中景。波長分散は1画素より小さく、低標本では色むらになる)。吸収・反射率は波長ごとのまま
        # figure=False: 姫と連れ(と手灯り)だけを外し、足跡つきの雪面は残す
        import mitsuba as mi, drjit as dr
        s.mi=mi;t0=time.time();s.names=[n for n in names if os.path.exists(f'{O.BUILD}/{n}.pkl')];M,G=all_mats();s.G=G
        s.ids,tab=table(M);BS.HarborBSDF.TABLE=tab;BS.register();s.bsdf=mi.load_dict({'type':'harbor'});s.gl={};s.em={};s.sc={'type':'scene','emitter_tree':True};s.bag={};s.nl=0;s.tris=0;s.vt=0
        data=[O.load(n) for n in s.names]
        for d in data:
            if d['name']=='princess' and not figure: d.update(meshes={k:m for k,m in d['meshes'].items() if k=='snow'},special={},raw={},protos={},inst={},lights=[])
        cuts=[c for d in data for c in d['cuts']];del_=[c for d in data for c in d['delta']]
        if ground_on:
            for i,g in enumerate(ground.build(cuts,del_,fine,quality)): s.sc[f'ground{i}']=s.shape(f'ground{i}',g)
        s.dark=mi.load_dict({'type':'diffuse','reflectance':{'type':'rgb','value':[.02,.02,.025]}})
        for d in data: s.district(d,lights,visible)
        if water and not any(sp[0]=='water' for d in data for sp in d['special'].values()):
            q=dict(V=np.array([[-9000,-3000,0],[2000,-3000,0],[2000,9000,0],[-9000,9000,0]],np.float32),N=np.tile([[0,0,1.]],(4,1)).astype(np.float32),UV=np.zeros((4,2),np.float32),F=np.array([[0,1,2],[0,2,3]],np.uint32),M=np.zeros(2,np.int32),R=np.zeros(2,np.float32),mats=['snow']);s.sc['water']=s.shape('water',q,s.glass('water'))
        s.flush();s.sky(sky);s.n=len(s.sc);t1=time.time();s.scene=mi.load_dict(s.sc);s.groups=s.group_table()
        if verbose: print(f'[組立] 区画={s.names} 形状={s.n} 灯り={s.nl} 固有三角={s.tris/1e6:.2f}M 複製込み={s.vt/1e6:.1f}M 準備{t1-t0:.1f}s 読込{time.time()-t1:.1f}s',flush=True)
    def group_table(s):
        import drjit as dr
        mi=s.mi;q={}
        for sh in s.scene.shapes():
            if sh.is_emitter(): q[id(sh.emitter())]=GROUPS.index(sh.id().split('|')[0])+1 if '|' in sh.id() else 0
        ids=np.array(dr.reinterpret_array(mi.UInt32,s.scene.emitters_dr()));em=s.scene.emitters();t=np.zeros(int(ids.max())+1,np.uint32)
        for k,e in zip(ids,em): t[k]=q.get(id(e),0)
        s.gcount=np.bincount(t[ids],minlength=5).tolist();return mi.UInt32(t),len(GROUPS)
    def shape(s,name,m,bsdf=None,emitter=None):
        mi=s.mi;p=mi.Properties();p['bsdf']=bsdf or s.bsdf
        if emitter is not None: p['emitter']=emitter
        p.set_id(name);me=mi.Mesh(p);V,N,UV,F=[np.ascontiguousarray(m[k]) for k in ('V','N','UV','F')]
        me.from_fields(mi.TensorXu(F.astype(np.uint32)),mi.TensorXf(V.astype(np.float32)),mi.TensorXf(N.astype(np.float32)),mi.TensorXf(UV.astype(np.float32)))
        if bsdf is None and emitter is None:
            lut=np.array([s.ids[q] for q in m['mats']],np.float32);me.add_attribute('face_data',mi.TensorXf(np.stack([lut[m['M']],m['R'],np.zeros(len(F),np.float32)],-1).astype(np.float32)))
        s.tris+=len(F);return me
    def glass(s,n):
        if n not in s.gl:
            if n.startswith('water'): s.gl[n]=s.mi.load_dict({'type':'harbor_water'})
            else:
                g=dict(s.G[n]);io=g.pop('ior');A,B=spd.IOR[io];g['dispersive']=s.disp and io!='ice' and g.get('dispersive',True)   # 氷の虹は弱く、低標本では色の濁りにしか見えない(docs/ice_dispersion_noise.jpg)。水晶・鉛硝子だけで計算
                s.gl[n]=s.mi.load_dict(dict(type='harbor_glass',A=A,B=B,**g))
        return s.gl[n]
    def emitter(s,spdn,L):
        # 輝度を8%刻みに量子化して発光スペクトルの種類を抑える
        q=round(np.log(max(L,1e-3))/.08);k=(spdn,q)
        if k not in s.em:
            v=spd.LIGHT[spdn]*np.exp(q*.08);s.em[k]=s.mi.load_dict({'type':'regular','wavelength_min':360.,'wavelength_max':830.,'values':','.join(f'{x:.6g}' for x in v)})
        return s.mi.load_dict({'type':'area','radiance':s.em[k]})
    def add_light(s,name,l,M=None):
        from .mb import xf;M=np.eye(4) if M is None else np.asarray(M,float);s.nl+=1;c0=xf((l['c'][None] if l['kind']=='sphere' else l['V'].mean(0)[None]),M)[0];G='key' if np.hypot(c0[0]-.6,c0[1])<7.5 else 'far' if name.split('_')[0] in('harbor','farshore','mountains') else 'window' if l['L']<60 else 'lamp';name=G+'|'+name
        if l['kind']=='sphere':
            sc=float(np.cbrt(abs(np.linalg.det(M[:3,:3]))));c=xf(l['c'][None],M)[0];s.sc[name]={'type':'sphere','center':[float(x) for x in c],'radius':l['r']*sc,'bsdf':s.dark,'emitter':s.emitter(l['spd'],l['L'])}
        else:
            V=xf(l['V'],M);F=l['F'];F=F[:,::-1] if np.linalg.det(M[:3,:3])<0 else F
            # 遠い灯りは近所同士で1つの発光メッシュへまとめ、形状数(=組立時間)を抑える
            c=V.mean(0);d=np.hypot(c[0],c[1]);g=float(cell(d));nn=np.cross(V[F[0,1]]-V[F[0,0]],V[F[0,2]]-V[F[0,0]]);nn=nn/(np.linalg.norm(nn)+1e-12)
            ax=int(np.abs(nn).argmax());key=(name,) if g==0 else (G+'|',l['spd'],round(np.log(l['L'])/(.5 if g<20 else .7)),ax,int(nn[ax]>0),int(c[0]//g),int(c[1]//g),int(c[2]//g));s.bag.setdefault(key,[]).append((V,F,l['spd'],l['L']))
    def flush(s):
        for i,(k,v) in enumerate(s.bag.items()):
            o=0;VV=[];FF=[];A=[]
            for V,F,_,L in v: VV.append(V);FF.append(F+o);o+=len(V);A.append(np.linalg.norm(np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]),axis=1).sum()*L)
            V=np.concatenate(VV);F=np.concatenate(FF);ar=np.linalg.norm(np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]),axis=1).sum();l=dict(spd=v[0][2],L=sum(A)/max(ar,1e-9));name=f"{k[0].split('|')[0]}|em{i}"
            m=s.mi;p=m.Properties();p['bsdf']=s.dark;p['emitter']=s.emitter(l['spd'],l['L']);p.set_id(name);p['face_normals']=True;me=m.Mesh(p);me.from_fields(m.TensorXu(np.ascontiguousarray(F.astype(np.uint32))),m.TensorXf(V.astype(np.float32)));s.sc[name]=me
    def district(s,d,lights,visible):
        n=d['name'];mi=s.mi
        for k,m in d['meshes'].items():
            if len(m['F']): s.sc[f'{n}_{k}']=s.shape(f'{n}_{k}',m);s.vt+=len(m['F'])
        for k,(g,m) in d['special'].items(): s.sc[f'{n}_sp_{k}']=s.shape(f'{n}_sp_{k}',m,s.glass(g));s.vt+=len(m['F'])
        for k,r in d['raw'].items(): s.sc[f'{n}_raw_{k}']=r
        for pn,pr in d['protos'].items():
            I=d['inst'].get(pn,[])
            if not I: continue
            g={'type':'shapegroup'}
            if len(pr['mesh']['F']): g['m']=s.shape(f'{n}_{pn}',pr['mesh'])
            for gn,gm in pr['special'].items(): g['g_'+gn]=s.shape(f'{n}_{pn}_{gn}',gm,s.glass(gn))
            if len(g)==1: continue
            gid=f'{n}_{pn}_grp';s.sc[gid]=g;tr=len(pr['mesh']['F'])
            for i,(M,seed,lit) in enumerate(I):
                s.sc[f'{n}_{pn}_{i}']={'type':'instance','sg':{'type':'ref','id':gid},'to_world':mi.ScalarTransform4f(M.astype(float).tolist())};s.vt+=tr
                if lights and pr['lights'] and lit>0:
                    r=np.random.default_rng(seed*7919+13);on={};acc={}
                    for l in pr['lights']:
                        gk=l['group'] or id(l)
                        if gk not in on: on[gk]=r.random()<l['p']*lit
                        if not on[gk]: r.random();continue
                        L=l['L']*(.72+.56*r.random())
                        if l['kind']=='sphere': s.add_light(f'{n}_{pn}_{i}_s{len(acc)}_{s.nl}',dict(l,L=l['L']),M);continue
                        V,F=l['V'],l['F'];nn=np.cross(V[F[0,1]]-V[F[0,0]],V[F[0,2]]-V[F[0,0]]);nn=nn/(np.linalg.norm(nn)+1e-12)
                        acc.setdefault((l['spd'],round(np.log(L)/.35),*np.round(nn*1.4).astype(int)),[]).append((V,F,L))
                    for (sp,*_),v in acc.items():
                        o=0;VV=[];FF=[]
                        for V,F,L in v: VV.append(V);FF.append(F+o);o+=len(V)
                        s.add_light(f'{n}_{pn}_{i}_e{s.nl}',dict(kind='mesh',V=np.concatenate(VV),F=np.concatenate(FF),spd=sp,L=float(np.mean([x[2] for x in v]))),M)
        for i,l in enumerate(d['lights']):
            if not lights: continue
            # 広い範囲に散った灯りを1つの発光メッシュにすると、光源の選び分け(エミッターツリー)がそばの小さな灯りを選ばなくなる(姫の手灯りが消えた。D33)。つながった部分ごとに分けて登録する
            for j,q in enumerate(split_light(l)): s.add_light(f'{n}_light{i}_{j}',q)
    def sky(s,sky):
        mi=s.mi;f=ROOT+'/build/sky.npy'
        if sky is None and os.path.exists(f): sky=np.load(f)
        if sky is None:   # 仮の空: 左(北西)水平線に残照、天頂は濃紺
            h,w=256,512;el=np.pi/2-(np.arange(h)+.5)/h*np.pi;az=(np.arange(w)+.5)/w*2*np.pi;E,A=np.meshgrid(el,az,indexing='ij');dx,dy=np.sin(A),np.cos(A);g=np.exp(-np.clip(E,0,None)/.10)*np.clip(.5+.5*(dx*np.sin(np.radians(-30))+dy*np.cos(np.radians(-30))),0,1)**5
            base=np.exp(-np.clip(E,0,None)/.5)[...,None]*np.array([.16,.27,.52])+np.array([.035,.075,.20]);sky=(base+g[...,None]*np.array([1.9,.85,.45]))*np.where(E>-.02,1,.15)[...,None]*.8
        # sky[行,列]: 行=天頂→天底、列=方位角 0..360(北=0、東=90)
        sky=np.asarray(sky,np.float32);s.sky_arr=sky
        # Mitsuba envmap: Y上、u=atan2(x,-z)/2π。Z上へ回し、列を対応させる
        s.sc['env']={'type':'envmap','bitmap':mi.Bitmap(np.ascontiguousarray(sky)),'to_world':mi.ScalarTransform4f().rotate([1,0,0],90)}
    def air(s,k=1.,sig=1/16000.,H=700.):
        """空気遠近(監査通過後の仕上げ)。空気光は空の同方位・仰角2〜9度の平均放射輝度"""
        import mitsuba as mi;a=s.sky_arr;h,w=a.shape[:2];r0,r1=int(h*(90-9)/180),int(h*(90-2)/180);q=a[r0:r1].mean(0);b=np.stack([q[np.arange(int(w*(i-.5)/72),int(w*(i+1.5)/72)+1)%w].mean(0) for i in range(72)]);b=(np.roll(b,1,0)+2*b+np.roll(b,-1,0))/4
        return dict(sig=sig*k,H=H,z0=0.,hor=mi.Float((b*.85).astype(np.float32).ravel()))
    def sensor(s,o,t,fov,w,h,up=(0,0,1)):
        mi=s.mi;return mi.load_dict({'type':'perspective','fov':float(fov),'fov_axis':'x','near_clip':.02,'far_clip':3e4,'to_world':mi.ScalarTransform4f().look_at(origin=[float(x) for x in o],target=[float(x) for x in t],up=[float(x) for x in up]),'film':{'type':'hdrfilm','width':w,'height':h,'rfilter':{'type':'box'}}})
