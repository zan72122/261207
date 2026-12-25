"""距離に応じて構造物を軽くし、世界座標の部品へ展開する。戻り: WORK/red_<区画>.npz (V,N,UV,F,mat,r,obj,no) と集計
誤差 = 0.0022 x (姫が歩ける場所からの距離)。大きい一点物の面は升目に切って升ごとの距離で軽くする(切れ目の縁は動かさない)"""
from common import *
import mats as MT, sys, time
from multiprocessing import Pool
WALK=walk_points();S=get('structs.pkl');IDX={e['id']:i for i,e in enumerate(S)}
GROUND={'road_a0','road_a1','road_a2','road_a3','road_a4','road_a5','road_a6','road_a7','road_b0','road_b1w','road_b1c','road_b1e','road_b2w','road_b2c','road_b2e','road_b3w','road_b3c','road_b3e','road_s6','cob19','cob20','cob21','bank'}   # 街路の路面: ground.py が真上から測って作り直す
DROP={'street.worldpins','street.exbase','farshore.sea_minor_light','street.litter','street.crumb0','street.crumb1','street.crumb2','street.crumb3','street.crumb4'}
LOCK=('retain','plaza','walls','plots','plaza_snow','plaza_walls','roads','stairs','furrows','trods','pave','wall','westshore','trails','haul','sledruts')
HERO=dict(ship1=.055,ship2=.09,lighthouse_tower=.07,lighthouse_keeper=.09,church=.026,packet=.035,treadcrane=.03,lighthouse_mole=.12)   # 主役級は距離によらず細かく
CONI=('fir_','pine_','xtree_','cfir','fir4','sea_fir')
def near_set(e):
    n=e['dist'];k=e['name']
    if e['id'].split('#')[0] in DROP or n in('mountains','snowfall','princess'): return False
    if n=='farshore': return k.startswith('lighthouse_')
    return True
def cone_tree(m,sides,tiers,mats):
    """モミ・マツの遠景用: 元の形から高さごとの半径を測り、雪をのせた段々の円錐に置き換える"""
    V=np.asarray(m['V']);z0,z1=V[:,2].min(),V[:,2].max();h=z1-z0;c=V[V[:,2]>z1-h*.3].mean(0) if h>0 else V.mean(0);r=np.hypot(V[:,0]-c[0],V[:,1]-c[1]);lo=z0+.12*h;P=[];F=[];M=[];n=0;ang=np.arange(sides)*2*np.pi/sides
    zs=lo+(z1-lo)*(1-(1-np.arange(tiers+1)/tiers)**1.15)
    for t in range(tiers):
        k=(V[:,2]>=zs[t]-h*.02)&(V[:,2]<=zs[t]+h*.09);R=max(np.percentile(r[k],88) if k.any() else 0,.03*h*(1-t/tiers)+.02);top=min(zs[t]+(zs[1]-zs[0])*1.75,z1) if t<tiers-1 else z1;a=ang+t*.7
        ring=np.c_[c[0]+R*np.cos(a),c[1]+R*np.sin(a),np.full(sides,zs[t])];mid=np.c_[c[0]+R*.55*np.cos(a+.2),c[1]+R*.55*np.sin(a+.2),np.full(sides,zs[t]+(top-zs[t])*.42)];ap=[[c[0],c[1],top]]
        b=n;P+=[ring,mid,ap];n+=2*sides+1
        for i in range(sides):
            j=(i+1)%sides;F+=[(b+i,b+j,b+sides+i),(b+j,b+sides+j,b+sides+i),(b+sides+i,b+sides+j,b+2*sides)];M+=[mats[0],mats[0],mats[1] if (i+t)%3 else mats[0]]
    V2=np.concatenate(P).astype(np.float32);F=np.array(F);fn=nrm(np.cross(V2[F[:,1]]-V2[F[:,0]],V2[F[:,2]]-V2[F[:,0]]));A=V2[F].reshape(-1,3);N=np.repeat(fn,3,0);o=nrm(A-np.array([c[0],c[1],0])*1-np.c_[0*A[:,0],0*A[:,1],A[:,2]]);N=nrm(N+.6*o)
    return dict(V=A,N=N,UV=np.c_[np.arctan2(A[:,1]-c[1],A[:,0]-c[0]),A[:,2]].astype(np.float32),F=np.arange(len(A)).reshape(-1,3),m=np.repeat(M,3),r=np.full(len(A),128))
def rule(e,D,size):
    """(誤差, 三角形の上限, 方式)"""
    k=e['name']
    if k in HERO: return HERO[k],0,''
    er=K_ERR*cam_d(D);er=min(er,.045*size)
    if any(t in k for t in CONI) and D>26: return er,0,'cone'
    if k.startswith('grove'): return er,0,'none'
    if k.startswith('firbr'): return max(er,.03),70 if k<'firbr_2' else 24,''
    if k.startswith(('bare','fbare')): return min(er,.05),0 if D<120 else 60,'' if D<150 else 'none'
    if k.startswith('folk') or k.startswith('haul'): return max(min(er,.06),.014),0,''
    C=dict(bush0=600,bush1=1200,fir4=1500,pfir=1000,pfir2=1300,wood2=1500,wood=1500,crateo=900,cratea=900,crateb=900,doorwreath=700,applebarrel=600,sacks=700,barrels=1900,ftree=26000,bay=2000,h_bakery=26000,barrel=260,barrel2=260,lamp=2000,lampb=2000,pier=500,icef=70,nets=600,laundry=600,stall0=1500,stall1=1500,stall2=1500,crates=1150,cart=1500,bollard=250,tug=6000,fish3=5000,fish0=1500,fish1=2500,plaza_snow=0)
    if k in C and C[k]: return er,int(C[k]*min(1.,(9./max(cam_d(D),9.))**.5)),''
    if 'lamp' in k and size<6: return min(er,.05),0,''
    return er,0,''
CAGE={'keylamp','lamp','lampb'}   # 火屋が細い鉄の枠だけでできた街灯
def caged(k,m,lights,er,cap):
    """灯りのまわりの細い枠は細かく、柱や腕はふつうの粗さで軽くする(つながった部分ごとに分けるので継ぎ目は出ない)"""
    V=np.asarray(m['V'],float);F=np.asarray(m['F']).astype(np.int64);c=np.mean([np.asarray(l['V']).mean(0) if l['kind']=='mesh' else l['c'] for l in lights],0);lb=comps(V,F);n=lb.max()+1;fc=V[F].mean(1);w=np.bincount(lb,minlength=n);g=np.stack([np.bincount(lb,fc[:,a],n)/w for a in range(3)],1);b=(np.abs(g-c)<[.35,.35,.40]).all(1)[lb];O=[]
    for q,e in((b,min(er,.0045)),(~b,er)):
        sub=dict(m,F=F[q],M=np.asarray(m['M'])[q],R=np.asarray(m['R'])[q]);x=simp(sub,e)
        if x is not None and q is not b and cap and len(x['F'])>cap: x=simp(sub,1.,cnt=cap)
        if x is not None: O.append(x)
    off=np.cumsum([0]+[len(o['V']) for o in O]);return dict({a:np.concatenate([o[a] for o in O]) for a in('V','N','UV','m','r')},F=np.concatenate([o['F']+a for o,a in zip(O,off)]))
def do_proto(a):
    n,k,jobs=a;p=PK['protos'][k];m=p['mesh'];ids=[MT.IDS[q] for q in m['mats']] if len(m['F']) else [];cache={};O=[]
    size=float(np.linalg.norm(m['V'].max(0)-m['V'].min(0))) if len(m['V']) else 1.
    for i,M,D in jobs:
        e=S[i];er,cap,mode=rule(e,D,size)
        if mode=='none': continue
        l=level(er);key=(l,cap,mode,D>140)
        if key not in cache:
            q=None
            if len(m['F']):
                if mode=='cone': q=cone_tree(m,5 if D<140 else 4,5 if D<80 else 4 if D<140 else 3,(MT.IDS['fir'],MT.IDS['snow_fine']))
                else:
                    if k in CAGE and D<60: q=caged(k,m,p['lights'],lev_err(l),cap)
                    else: q=simp(m,lev_err(l))
                    if k not in CAGE and cap and q is not None and len(q['F'])>cap: q=simp(m,1.,cnt=cap)
                if q is not None and mode!='cone': q['m']=np.array(ids)[q['m']]
            G=[q] if q is not None else []
            for g,sm in p['special'].items():
                if g=='icicle' and D>45: continue
                if len(sm['F']):
                    s=simp(dict(sm,M=np.zeros(len(sm['F']),int),R=np.full(len(sm['F']),.5)),lev_err(l)*(2.2 if g=='icicle' else 1.),cnt=0)
                    if s is not None: s['m'][:]=MT.IDS[g];G.append(s)
            cache[key]=G
        for q in cache[key]:
            R=M[:3,:3];V=q['V']@R.T+M[:3,3];N=nrm(q['N']@np.linalg.inv(R));F=q['F'] if np.linalg.det(R)>0 else q['F'][:,::-1];O.append((V.astype(np.float32),N.astype(np.float32),q['UV']*float(np.cbrt(abs(np.linalg.det(R)))),F,q['m'],q['r'],i))
    return pack(O)
def pack(O):
    if not O: return None
    off=np.cumsum([0]+[len(o[0]) for o in O]);return dict(V=np.concatenate([o[0] for o in O]),N=np.concatenate([o[1] for o in O]),UV=np.concatenate([o[2] for o in O]).astype(np.float32),F=np.concatenate([o[3]+a for o,a in zip(O,off)]).astype(np.int64),mat=np.concatenate([np.asarray(o[4]) for o in O]).astype(np.uint16),r=np.concatenate([o[5] for o in O]).astype(np.uint8),obj=np.concatenate([np.full(len(o[0]),o[6]) for o in O]).astype(np.uint32))
def tiles(m,i,ids,name,sp=None,emin=0.):
    """一点物の面を升目に分けて軽くする"""
    V=np.asarray(m['V'],float);F=np.asarray(m['F']).astype(np.int64)
    if not len(F): return None
    if name in('floes','thinice'):   # つながった板ごとに升目を決める(板を途中で切らない)
        from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components as cc
        _,w=np.unique(hash_rows(np.round(V*1e3)),return_inverse=True);G=w.ravel()[F];n=int(G.max())+1;_,lab=cc(coo_matrix((np.ones(2*len(F)),(np.r_[G[:,0],G[:,1]],np.r_[G[:,1],G[:,2]])),shape=(n,n)),directed=False);lb=lab[G[:,0]];cn=np.bincount(lb);c=np.stack([np.bincount(lb,V[F].mean(1)[:,a])/np.maximum(cn,1) for a in range(3)],1)[lb]
    else: c=V[F].mean(1)
    O=[];lock=any(name.startswith(t) or name==t for t in LOCK) or sp=='ground'
    big=np.ptp(V,axis=0)[:2].max()>30
    if big: g1=np.floor(c[:,:2]/24.).astype(int)
    else: g1=np.zeros((len(c),2),int)
    u,inv=np.unique(g1,axis=0,return_inverse=True);inv=inv.ravel()
    for t in range(len(u)):
        k=inv==t;f=F[k];lo,hi=V[f].reshape(-1,3).min(0),V[f].reshape(-1,3).max(0);D=box_dist(lo,hi,WALK);e=max(K_ERR*cam_d(D),emin)
        if name in('thinice','floes'): e*=4.0   # 平らな氷の板は輪郭だけ。少し粗くても見えない
        if name in('festoon','strings','eavewire','lines'): e=min(e,.05)
        q=simp(dict(V=V,N=m['N'],UV=m['UV'],F=f,M=m['M'][k],R=m['R'][k] if not (lock or name in('floes','thinice')) else np.full(k.sum(),.5)),e,lock=lock and big)
        if q is not None: O.append((q['V'],q['N'],q['UV'],q['F'],np.array(ids)[q['m']],q['r'],i))
    return pack(O)
def do_mesh(a):
    n,k,i=a;m=PK['meshes'][k];return tiles(m,i,[MT.IDS[q] for q in m['mats']],k)
def run(n):
    global PK
    t=time.time();PK=load(n);J={};MJ=[]
    for i,e in enumerate(S):
        if e['dist']!=n or not near_set(e): continue
        if e['kind']=='inst': J.setdefault(e['name'],[]).append((i,e['M'],box_dist(e['lo'],e['hi'],WALK)))
        elif e['kind']=='mesh' and e['name'] not in GROUND and e['tris']: MJ.append((n,e['name'],i))
    with Pool(4) as p: R=p.map(do_proto,[(n,k,v) for k,v in J.items()],chunksize=1)+p.map(do_mesh,MJ,chunksize=1)
    for k,(g,m) in PK['special'].items():
        if g.startswith('water'): continue
        R.append(tiles(dict(m,M=np.zeros(len(m['F']),int),R=np.full(len(m['F']),.5)),IDX[f'{n}.{k}'],[MT.IDS[g]],k))
    R=[r for r in R if r is not None];off=np.cumsum([0]+[len(r['V']) for r in R]);o={k:np.concatenate([r[k] for r in R]) for k in('V','N','UV','mat','r','obj')};o['F']=np.concatenate([r['F']+a for r,a in zip(R,off)]).astype(np.uint32)
    np.savez(f'{WORK}/red_{n}.npz',**o);tri=np.bincount(o['obj'][o['F'][:,0]],minlength=len(S))
    from collections import defaultdict
    c=defaultdict(int);cn=defaultdict(int)
    for i in np.flatnonzero(tri): c[S[i]['name']]+=tri[i];cn[S[i]['name']]+=1
    print(n,'三角',len(o['F']),'頂点',len(o['V']),round(time.time()-t,1),'秒');print('  ',sorted([(int(v),k,cn[k]) for k,v in c.items()],reverse=True)[:int(os.environ.get('TOP','45'))],flush=True)
if __name__=='__main__':
    for n in (sys.argv[1:] or ['street','town','harbor','farshore']): run(n)
