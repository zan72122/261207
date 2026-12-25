"""カメラが行ける場所のどこからも見えない面を捨てる。雪冠あり・なしの両方で見て、どちらかで見える面は残す。
カメラの場所 = 姫の立つ所から半径 2〜9.5m・仰角 2〜62度で、姫(高さ1.2m)が見通せる所"""
from common import *
import rt, mats as MT, time, sys
t0=time.time();rng=np.random.default_rng(1);S=get('structs.pkl');P=[]
for n in('street','town','harbor','farshore'): z=np.load(f'{WORK}/red_{n}.npz');P.append({k:z[k] for k in z.files})
g=get('street_ground.pkl');nv=len(g['V']);P.append(dict(V=g['V'],N=g['N'],UV=g['UV'],F=g['F'],mat=np.full(nv,MT.IDS['snow']),r=np.full(nv,128),obj=np.full(nv,65535)));g=get('ground_rest.pkl');P.append(dict(g,obj=np.full(len(g['V']),65534)))
off=np.cumsum([0]+[len(p['V']) for p in P]);A={k:np.concatenate([p[k] for p in P]) for k in('V','N','UV','mat','r','obj')};F=np.concatenate([p['F'].astype(np.int64)+a for p,a in zip(P,off)])
V=A['V'].astype(np.float32);snow=np.isin(A['mat'],list(MT.SNOWY))[F[:,0]]&(A['obj'][F[:,0]]<65534)
name=np.array([e['name'] for e in S]+['ground','ground']);ob=A['obj'][F[:,0]].astype(np.int64);ob=np.where(ob>=65534,len(S)+ob-65534,ob);nm=name[ob]
# 雪だるま・道ばたの雪かたまりは雪が本体なので雪冠に数えない
own=np.array([any(k.startswith(t) for t in('snowman','chunk','crumb','plaza_snow','roads','trods','stairs','plots','floes','thinice','pave','sledruts','furrows','westshore','trails','haul','lane','coping_','lighthouse_mound','lighthouse_floe','snowlamp','kama','plaza')) and k!='plaza_walls' for k in name]);snow&=~own[ob]
c=V[F].mean(1);n=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);ar=np.linalg.norm(n,axis=1);n=n/(ar[:,None]+1e-20);ok=ar>1e-9
print('三角',len(F),'雪冠',int(snow.sum()),'つぶれ',int((~ok).sum()),round(time.time()-t0,1),flush=True)
full=rt.scene([(V,F[ok])]);bare=rt.scene([(V,F[ok&~snow])]);W=walk_points();wk=np.load(f'{WORK}/walk.npy') if os.path.exists(f'{WORK}/walk.npy') else None   # 2回目からは、実際に歩ける升も使う
if wk is not None: j=np.argwhere(np.isfinite(wk));j=j[rng.integers(0,len(j),900)];W=np.r_[W,np.c_[-50+(j[:,1]+.5)*.25,-10+(j[:,0]+.5)*.25,wk[j[:,0],j[:,1]]+1.6]]
K=9000;w=W[rng.integers(0,len(W),K*3)]+rng.normal(0,.6,(K*3,3))*[1,1,0];w[:,2]-=.3
r=rng.uniform(2,9.5,len(w))**1.;az=rng.uniform(0,2*np.pi,len(w));el=np.radians(rng.uniform(2,62,len(w)));d=np.stack([np.cos(el)*np.cos(az),np.cos(el)*np.sin(az),np.sin(el)],-1);v=~rt.blocked(bare,w,d,r+.3);C=(w+d*r[:,None])[v][:K];print('カメラ位置',len(C),flush=True)
heroes=np.isin(nm,['ship1','lighthouse_tower']);vis=np.zeros(len(F),bool);vis[heroes]=True;dd=np.full(len(F),1e9,np.float32)
from scipy.spatial import cKDTree
TC=cKDTree(C)
def shoot(sc,i,j):
    """三角形 i の上の1点からカメラ j が見えたら vis に印"""
    u=rng.random((len(i),2));f=u.sum(1)>1;u[f]=1-u[f];p=V[F[i,0]]*(1-u.sum(1))[:,None]+V[F[i,1]]*u[:,:1]+V[F[i,2]]*u[:,1:];D=C[j]-p;L=np.linalg.norm(D,axis=1);D/=L[:,None];s=np.sign((n[i]*D).sum(1));b=rt.blocked(sc,p+n[i]*(s*(.003+L*2e-5))[:,None],D,L-.01);vis[i[~b]]=True
def test(sc,todo,m):
    """todo の三角形を m 個のカメラへ向けて試す"""
    for k in range(m):
        i=np.flatnonzero(todo&~vis)
        if len(i): shoot(sc,i,rng.integers(0,len(C),len(i)))
def test_near(sc,todo,m,near):
    """少しの場所からしか見えない面の取りこぼしを防ぐ: 近くのカメラだけで試す(12m 以内にカメラのある面)"""
    i=np.flatnonzero(todo&~vis);d,q=TC.query(c[i],k=near,workers=4);k=(d[:,0]<12)&(np.sqrt(ar[i]/2)>float(os.environ.get('NEAR_MIN','.027'))*np.maximum(d[:,0],1.5));print('近くで見直す面',int(k.sum()));i,q=i[k],q[k]   # 見かけの大きさが約1.4度に満たない面は、抜けても気づかないので見直さない
    for _ in range(m):
        k=~vis[i];i,q=i[k],q[k]
        if len(i): shoot(sc,i,q[np.arange(len(i)),rng.integers(0,near,len(i))])
T=int(os.environ.get('TRY','60'))
pav=np.isin(nm,['pave','plaza','ground']);test(full,ok&snow,T//2);test(bare,ok&~snow,T);test_near(full,ok&snow,8,32);test_near(bare,ok&~snow,14,32);test_near(bare,ok&~snow&pav,24,90);a=int((vis&snow).sum());print('残る 雪冠',a,'その他',int((vis&~snow).sum()),round(time.time()-t0,1),flush=True)
# 隣も見える面なら残す(抜けた小さな面の穴を防ぐ): 頂点を共有する面の過半が見えるなら戻す
cnt=np.zeros(len(V),np.int32);np.add.at(cnt,F[vis].ravel(),1);tot=np.zeros(len(V),np.int32);np.add.at(tot,F[ok].ravel(),1);back=ok&~vis&(((cnt[F]/np.maximum(tot[F],1)).min(1)>.3));print('戻した面',int(back.sum()));vis|=back
F=F[vis&ok];kind=snow[vis&ok];u,i=np.unique(F,return_inverse=True);o={k:A[k][u] for k in A};o['F']=i.reshape(-1,3).astype(np.uint32);sn=np.zeros(len(u),np.uint8);sn[o['F'][kind].ravel()]=1;o['cap']=sn;np.savez(f'{WORK}/world.npz',**o);np.save(f'{WORK}/cams.npy',C)
t=np.bincount(ob[vis&ok],minlength=len(name));import collections;q=collections.Counter();[q.update({name[i]:int(t[i])}) for i in np.flatnonzero(t)];dn=np.array([e['dist'] for e in S]+['ground','ground']);print('合計',len(o['F']),'頂点',len(u),{k:int(t[dn==k].sum()) for k in np.unique(dn) if t[dn==k].sum()});print(q.most_common(60),round(time.time()-t0,1))
