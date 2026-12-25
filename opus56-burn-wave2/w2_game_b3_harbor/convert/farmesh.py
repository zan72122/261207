"""遠景の粗い形状: 遠岸の地形・家・城・木・沖の船と山。色はパノラマから投影するので、ここでは形と、2つの視点から見えるかどうかだけを持たせる"""
from common import *
import time, sys, json, rt, meshoptimizer as mo, mats as MT
from glb import Glb
from pano import VIEW
OUT=sys.argv[1] if len(sys.argv)>1 else ROOT+'/dist';t0=time.time();fs=load('farshore');mt=load('mountains');Z=get('ground_zones.pkl');log=lambda *a:print(f'[{time.time()-t0:5.1f}]',*a,flush=True);AL=np.array([np.array(t['a'])*.5+np.array(t['b'])*.5 for t in MT.table()]);rng=np.random.default_rng(1)
def weld(m,col=None):
    V=np.asarray(m['V'],np.float32);F=np.asarray(m['F']).astype(np.int64);_,wi,w=np.unique(hash_rows(np.round(V*200)),return_index=True,return_inverse=True);w=w.ravel();g=w[F];ok=(g[:,0]!=g[:,1])&(g[:,1]!=g[:,2])&(g[:,0]!=g[:,2]);c=AL[np.array([MT.IDS.get(n,0) for n in m['mats']])[np.asarray(m['M'])]][ok];C=np.zeros((len(wi),3));n=np.zeros(len(wi));g=g[ok]
    for j in range(3): np.add.at(C,g[:,j],c);np.add.at(n,g[:,j],1)
    return V[wi],g,C/np.maximum(n,1)[:,None]
def red(m,tri,err,sloppy=False):
    V,F,C=weld(m)
    if not len(F): return V[:0],F,C[:0]
    d=np.zeros(F.size,np.uint32);n=mo.simplify(d,np.ascontiguousarray(F.astype(np.uint32).ravel()),np.ascontiguousarray(V),target_index_count=tri*3,target_error=err,options=mo.SIMPLIFY_ERROR_ABSOLUTE|mo.SIMPLIFY_PRUNE);o=d[:n].reshape(-1,3)
    if sloppy and len(o)>tri*1.6:
        d=np.zeros(F.size,np.uint32);n=mo.simplify_sloppy(d,np.ascontiguousarray(F.astype(np.uint32).ravel()),np.ascontiguousarray(V),target_index_count=tri*3,target_error=1.);o=d[:n].reshape(-1,3) if n else o
    u,i=np.unique(o,return_inverse=True);return V[u],i.reshape(-1,3),C[u]
P=[];cnt={}
def add(V,F,C,tag):
    if len(F): P.append((V.astype(np.float32),F,C));cnt[tag]=cnt.get(tag,0)+len(F)
def cone(e,s=5):   # 針葉樹: 5角錐
    a=np.arange(s)*2*np.pi/s;r=(e[1]-e[0])[:2].mean()*.40;lo,hi=e;b=lo[2]+.12*(hi[2]-lo[2]);V=np.r_[np.c_[np.cos(a)*r,np.sin(a)*r,np.full(s,b)],[[0,0,hi[2]]]];F=np.array([(i,(i+1)%s,s) for i in range(s)]);return V,F,np.tile([.16,.22,.26],(s+1,1))
RULE=[('town_fir|castle_cfir|sea_fir',None),('_s[a-d]$|town_bare|clutter|_lamp|folk|trail|boulder|rockw|stack|_rack|lighthouse|floe|buoy|row[12]$|steamer_moor|fire',0),('^castle_castle$',(6500,.35)),('^castle_crag$',(1500,1.2)),('^landmarks_(church|chapel|hall|court|plaza|cape)',(420,.5)),('^harbor_(schooner|bark|steamer)$|sea_sailing',(260,.35)),('^harbor_(tug|cutter|trawler|barge)$|sea_yard',(110,.35)),('^sea_(isle|skerry)',(160,3.)),('^harbor_pier|quay|east|crane',(260,.6)),('town_roads',0),('^town_|boathouse|sea_ih',(34,.55))]
import re
def rule(n):
    for a,b in RULE:
        if re.search(a,n): return b
    return (120,1.)
for n,pr in fs['protos'].items():
    r=rule(n);I=fs['inst'].get(n,[])
    if r==0 or not I: continue
    m=pr['mesh']
    q=cone((m['V'].min(0),m['V'].max(0))) if r is None else red(m,*r,sloppy=r[0]<200)
    for M,_,_ in I: add(xf(q[0],M),q[1] if np.linalg.det(np.asarray(M)[:3,:3])>0 else q[1][:,::-1],q[2],n.split('_')[0]+('_fir' if r is None else ''))
for n,m in fs['meshes'].items():
    r=rule(n)
    if r: add(*red(m,*r),'fs_'+n)
MR=dict(front_snow=(9000,4.),front_rock=(3500,8.),around_snow=(4500,10.),around_rock=(1500,14.),viaduct=(1300,.8),monastery=(500,1.),hamlet=(1500,.6),summit=(1200,6.),west_snow=(200,1.),outskirts=(700,.8),train=(150,.4))
for n,m in mt['meshes'].items():
    r=MR.get(n) or ((260,3.) if n.startswith('isle') else None)
    if r: add(*red(m,*r),'mt_'+n)
for i,(k,r) in {2:(lambda c:c[:,1]>=463,(9000,1.0)),3:(lambda c:~((c[:,1]<462)&(np.abs(c[:,0])<692)&(c[:,1]>-412)),(5500,3.))}.items():
    z=Z[i];F=z['F'].astype(int);c=z['V'][F].mean(1);j=k(c)&(z['V'][F][:,:,2].max(1)>-.6);add(*red(dict(z,F=F[j],M=z['M'][j]),*r),f'ground{i}')
of=np.cumsum([0]+[len(p[0]) for p in P]);V=np.concatenate([p[0] for p in P]);F=np.concatenate([p[1]+a for p,a in zip(P,of)]);C=np.concatenate([p[2] for p in P]);log('三角',len(F),cnt)
# 面の向きをそろえた法線(頂点は面ごとに分けない)、見えるか、空の見え方
n=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]).astype(float);N=np.zeros((len(V),3));[np.add.at(N,F[:,j],n) for j in range(3)];N=nrm(N);sc=rt.scene([(V,F)]);D=np.linalg.norm(V-np.array(VIEW['a']),axis=1);vis={}
for v,o in VIEW.items():
    o=np.array(o);w=np.zeros(len(V))
    for j in range(5): p=V+rng.normal(0,1,V.shape)*(D*.0004)[:,None]*(j>0);d=o-p;l=np.linalg.norm(d,axis=1);d/=l[:,None];w+=~rt.blocked(sc,p+d*(l*.0025+.4)[:,None],d,l*.99)
    vis[v]=w/5
ao=np.zeros(len(V));N2=N*np.where(N[:,2:]<-.1,-1,1)
for j in range(16): d=nrm(N2+nrm(rng.normal(size=V.shape))*.98);ao+=~rt.blocked(sc,V+N2*(D*.001+.3)[:,None],d,np.full(len(V),3000.))
ao/=16;log('見える割合',{k:round(float(w.mean()),3) for k,w in vis.items()},'どちらからも見えない',round(float(((vis['a']<.1)&(vis['b']<.1)).mean()),3))
# どちらの視点からも、姫の歩く範囲からも見えない面は捨てる
W=walk_points();W=W[rng.integers(0,len(W),400)]+[0,0,2.];seen=np.zeros(len(F),bool);c=V[F].mean(1)
for j in range(24): i=np.flatnonzero(~seen);o=W[rng.integers(0,400,len(i))];u=rng.dirichlet([1,1,1],len(i));p=(V[F[i]]*u[:,:,None]).sum(1);d=o-p;l=np.linalg.norm(d,axis=1);d/=l[:,None];seen[i]=~rt.blocked(sc,p+d*(l*.002+.3)[:,None],d,l*.99)
F=F[seen];u,i=np.unique(F,return_inverse=True);F=i.reshape(-1,3);V,N,C,ao=V[u],N[u],C[u],ao[u];vis={k:w[u] for k,w in vis.items()};log('見える三角',len(F),'頂点',len(V))
G=Glb();c=V[F].mean(1);az=np.degrees(np.arctan2(c[:,0],c[:,1]-60));k=np.floor((az+180)/45).astype(int)*2+(np.linalg.norm(c[:,:2]-[0,60],axis=1)>1500);sg=lambda c:np.where(c<=.0031308,12.92*c,1.055*np.maximum(c,1e-9)**(1/2.4)-.055)
for q in np.unique(k): f=F[k==q];uu,i=np.unique(f,return_inverse=True);G.mesh(f'far_{q}',V[uu],i.reshape(-1,3),dict(_N=(np.round(N[uu]*32).astype(np.int8),False),COLOR_0=(np.round(np.clip(np.c_[sg(C[uu]),ao[uu]],0,1)*255).astype(np.uint8),True),_S=(np.round(np.c_[vis['a'][uu],vis['b'][uu]]*255).astype(np.uint8),True)))
sz=G.save(OUT+'/far.glb');log('far.glb',round(sz/1e6,2),'MB 三角',G.tris)
