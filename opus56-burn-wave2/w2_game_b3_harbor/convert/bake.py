"""光を頂点に焼く。空の見え方(遮蔽)、灯りの群ごとの直接光(影つき)と1回の照り返し、灯りの来る向き。
雪が落ちた後に現れる面は、雪冠を外した場面で測る。戻り WORK/baked.npz"""
from common import *
import rt, mats as MT, time, sys
from scipy.sparse import csr_matrix;from scipy.spatial import cKDTree
t0=time.time();log=lambda *a:print(f'[{time.time()-t0:5.1f}]',*a,flush=True);rng=np.random.default_rng(3)
Z=np.load(f'{WORK}/world.npz');A={k:Z[k] for k in Z.files};F=A.pop('F').astype(np.int64);WALK=walk_points();KW=cKDTree(WALK)
# --- 長い辺を割る(灯りの広がりを頂点で受けるため)
def subdivide(A,F,rounds=5):
    for _ in range(rounds):
        V=A['V'];E=np.sort(np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),1);h=E[:,0]*len(V)+E[:,1];u,inv=np.unique(h,return_inverse=True);inv=inv.ravel();a,b=u//len(V),u%len(V);L=np.linalg.norm(V[a]-V[b],axis=1);mid=(V[a]+V[b])/2;D=KW.query(mid)[0];lim=np.clip(.16*np.maximum(D-3,0),1.05,40.)
        P=V[F];hgt=np.linalg.norm(np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]),axis=1);hm=np.zeros(len(u));np.maximum.at(hm,inv,np.tile(hgt,3)/np.maximum(L[inv],1e-6))   # 細い棒や板の側面は割らない
        cut=(L>lim)&(hm>.3*lim)
        if not cut.any(): break
        nid=np.full(len(u),-1);nid[cut]=len(V)+np.arange(cut.sum());a,b=a[cut],b[cut]
        N2=nrm(A['N'][a]+A['N'][b]);new=dict(V=mid[cut].astype(np.float32),N=N2,UV=(A['UV'][a]+A['UV'][b])/2,mat=A['mat'][a],r=A['r'][a],obj=A['obj'][a],cap=A['cap'][a]);A={k:np.concatenate([A[k],new[k]]).astype(A[k].dtype) for k in A}
        n=len(F);m=nid[inv].reshape(3,n).T;c=(m>=0).sum(1);O=[F[c==0]]
        k=c==1;f,q=F[k],m[k];j=q.argmax(1);i=np.arange(len(f));p0,p1,p2=f[i,j],f[i,(j+1)%3],f[i,(j+2)%3];x=q[i,j];O+=[np.stack([p0,x,p2],1),np.stack([x,p1,p2],1)]
        k=c==2;f,q=F[k],m[k];j=q.argmin(1);i=np.arange(len(f));p0,p1,p2=f[i,j],f[i,(j+1)%3],f[i,(j+2)%3];x,y=q[i,(j+1)%3],q[i,(j+2)%3];O+=[np.stack([p0,p1,x],1),np.stack([p0,x,y],1),np.stack([y,x,p2],1)]
        k=c==3;f,q=F[k],m[k];O+=[np.stack([f[:,0],q[:,0],q[:,2]],1),np.stack([q[:,0],f[:,1],q[:,1]],1),np.stack([q[:,2],q[:,1],f[:,2]],1),np.stack([q[:,0],q[:,1],q[:,2]],1)];F=np.concatenate(O)
    return A,F
n0=len(F);A,F=subdivide(A,F);V=A['V'].astype(np.float32);N=nrm(A['N'].astype(np.float32));nv=len(V);cap=A['cap']>0;log('分割',n0,'→',len(F),'頂点',nv)
fc=cap[F].any(1);full=rt.scene([(V,F)]);bare=rt.scene([(V,F[~fc])]);ib=np.flatnonzero(~fc)
Dw=KW.query(V)[0];eps=(.006+.0012*Dw)[:,None]
def split(fn):
    for m,sc,ids in((cap,full,None),(~cap,bare,ib)):
        i=np.flatnonzero(m)
        if len(i): fn(i,sc,ids)
# --- 空の見え方と照り返しの当たり先
KR=int(os.environ.get('RAYS','30'));KB=10;ao=np.zeros(nv,np.float32);HR=[];HC=[]
def frame(n): s=np.where(n[:,2:]>=0,1,-1.);a=-1/(s+n[:,2:]);b=n[:,:1]*n[:,1:2]*a;return np.concatenate([1+s*n[:,:1]**2*a,s*b,-s*n[:,:1]],1),np.concatenate([b,s+n[:,1:2]**2*a,-n[:,1:2]],1)
def sky(i,sc,ids):
    t,b=frame(N[i]);O=V[i]+N[i]*eps[i];ph=rng.random(len(i))*2*np.pi
    for k in range(KR):
        r=np.sqrt((k+rng.random(len(i)))/KR);a=ph+k*2.399963;d=t*(r*np.cos(a))[:,None]+b*(r*np.sin(a))[:,None]+N[i]*np.sqrt(1-r*r)[:,None]
        if k%(KR//KB)==0 and len(HR)<2*KB:
            tt,_,pr=rt.hit(sc,O,d);ok=np.isfinite(tt);ao[i]+=(~ok)*(d[:,2]>-.08);j=np.flatnonzero(ok&(tt<60));f=F[ids[pr[j]] if ids is not None else pr[j]];HR.append(i[j]);HC.append(f[np.arange(len(j)),rng.integers(0,3,len(j))])
        else: ao[i]+=(~rt.blocked(sc,O,d,np.full(len(i),900.)))*(d[:,2]>-.08)
split(sky);ao/=KR;log('空',ao.mean().round(3))
# --- 灯りの群ごとの直接光。近い灯りは窓の向きごと、遠い灯りは升目ごとに束ねる
L=get('lights.pkl');I=L['I']@[.2126,.7152,.0722];g=np.where(L['D']<30,1.2,np.where(L['D']<90,4.,12.));q=np.round(L['n']*np.where(L['D']<90,1.,0.)[:,None]).astype(int);key=hash_rows(np.c_[L['slot'],np.floor(L['c']/g[:,None]).astype(int),q]);_,inv=np.unique(key,return_inverse=True);inv=inv.ravel();m=inv.max()+1;w=np.bincount(inv,I);CC=np.stack([np.bincount(inv,L['c'][:,k]*I) for k in range(3)],1)/w[:,None];CN=np.stack([np.bincount(inv,L['n'][:,k]*I) for k in range(3)],1)/w[:,None];CA=np.bincount(inv,L['area']);CS=np.zeros(m,int);CS[inv]=L['slot'];flat=np.linalg.norm(CN,axis=1)>.6;CN=nrm(CN)
log('灯りの束',m);KV=cKDTree(V);thr=.012;rows=[];cols=[];vals=[];dirv=np.zeros((nv,3),np.float32);tot=0
R=np.minimum(np.sqrt(w/thr),70.);order=np.argsort(CS)
buf=[];bn=0
def flush():
    global buf,bn,tot
    if not buf: return
    vi=np.concatenate([b[0] for b in buf]);ci=np.concatenate([b[1] for b in buf]);buf=[];bn=0;d=CC[ci]-V[vi];l2=(d*d).sum(1);l=np.sqrt(l2)+1e-6;d/=l[:,None];cs=(d*N[vi]).sum(1);cl=np.where(flat[ci],-(d*CN[ci]).sum(1),1.);e=w[ci]*np.clip(cs,0,None)*np.clip(cl,0,None)/(l2+CA[ci]*.35+.01);k=e>thr*.12;vi,ci,d,l,e=vi[k],ci[k],d[k],l[k],e[k];tot+=len(vi);vis=np.zeros(len(vi),bool);cp=cap[vi];O=V[vi]+N[vi]*eps[vi]
    # 灯りの本体や台に隠れないよう、灯り側は少し手前で止める
    tm=np.maximum(l-np.sqrt(CA[ci])*.8-.16,.01)
    for mm,sc in((cp,full),(~cp,bare)):
        if mm.any(): vis[mm]=~rt.blocked(sc,O[mm],d[mm],tm[mm])
    vi,ci,d,e=vi[vis],ci[vis],d[vis],e[vis];rows.append(vi.astype(np.int32));cols.append(CS[ci].astype(np.int16));vals.append(e.astype(np.float32))
    for a in range(3): dirv[:,a]+=np.bincount(vi,d[:,a]*e,nv)
for c in order:
    vi=np.array(KV.query_ball_point(CC[c],R[c],return_sorted=False),np.int64)
    if not len(vi): continue
    buf.append((vi,np.full(len(vi),c)));bn+=len(vi)
    if bn>12e6: flush()
flush();log('影の光線',tot);ns=len(L['slots'])
E=csr_matrix((np.concatenate(vals),(np.concatenate(rows),np.concatenate(cols))),shape=(nv,ns));E.sum_duplicates();log('直接光',E.nnz)
alb=np.array([max(np.mean(t['a']),.02)*.5+np.mean(t['b'])*.5 for t in MT.table()])[A['mat']];hr,hc=np.concatenate(HR),np.concatenate(HC);H=csr_matrix((np.full(len(hr),1./KB,np.float32)*alb[hc].astype(np.float32),(hr,hc)),shape=(nv,nv))
direct=np.asarray(E.sum(1)).ravel();B=H@E;ind=np.asarray(B.sum(1)).ravel();skyb=np.asarray(H@ao).ravel();T_=(E+B).tocsr();log('照り返し',T_.nnz,'直接',direct.mean().round(3),'間接',ind.mean().round(3))
# --- 上位3群を残す(残りは一番強い群へ足す)
rw=np.repeat(np.arange(nv),np.diff(T_.indptr));o=np.lexsort((-T_.data,rw));rw,cl,dt=rw[o],T_.indices[o],T_.data[o];rk=np.arange(len(rw))-T_.indptr[rw];GI=np.zeros((nv,3),np.uint8);GW=np.zeros((nv,3),np.float32)
for k in range(3): m=rk==k;GI[rw[m],k]=cl[m];GW[rw[m],k]=dt[m]
rest=np.bincount(rw[rk>=3],dt[rk>=3],nv);all_=np.maximum(direct+ind,1e-9);GW*=(1+rest/np.maximum(GW.sum(1),1e-9))[:,None];log('4番目以降の割合',(rest.sum()/dt.sum()).round(3))
dl=np.linalg.norm(dirv,axis=1);dn=dirv/(dl[:,None]+1e-9)*np.clip(dl/all_,0,1)[:,None]
np.savez(f'{WORK}/baked.npz',F=F.astype(np.uint32),ao=ao,skyb=skyb.astype(np.float32),gi=GI,gw=GW.astype(np.float32),dir=dn.astype(np.float32),Dw=Dw.astype(np.float32),**A);log('保存',len(F),nv)
