"""部品を作り、間引き、和でつなぎ、1つの面として GLB に書き出す。
python build.py out.glb [部品名,…]   部品ごとの結果は .cache/ に置き、コードが変わった部品だけ作り直す"""
import scipy.sparse as sp, sys, time, hashlib, inspect, numpy as np, manifold3d as m3, meshoptimizer as mo
from pathlib import Path
from common import *
CACHE=Path(__file__).resolve().parent/'.cache'; CACHE.mkdir(exist_ok=True)
def check(V,T):
    e=np.concatenate([T[:,[i,(i+1)%3]] for i in range(3)]); k=e[:,0].astype(np.int64)*len(V)+e[:,1]; r=e[:,1].astype(np.int64)*len(V)+e[:,0]
    return dict(dup=len(k)-len(np.unique(k)),open=int((~np.isin(k,r)).sum()))
import ctypes; from meshoptimizer._loader import lib as _lib
_f=_lib.meshopt_simplifyWithAttributes; _P=ctypes.c_void_p;_Z=ctypes.c_size_t; _f.restype=_Z; _f.argtypes=[_P,_P,_Z,_P,_Z,_Z,_P,_Z,_P,_Z,_P,_Z,ctypes.c_float,ctypes.c_uint,_P]
def _simp(dst,I,P,A,w,target,lock,opt=0):
    lk=None if lock is None else lock.astype(np.uint8); return _f(dst.ctypes.data,I.ctypes.data,len(I),P.ctypes.data,len(P),12,A.ctypes.data,A.shape[1]*4,w.ctypes.data,len(w),None if lk is None else lk.ctypes.data,target,1.0,opt,None)
def simplify(V,T,C,N,target,wc=1.0,wn=.35,lock=None,even=0,imp=None,gw=None):
    """形・色・法線の誤差で間引く（meshoptimizer）。色は OKLab で比べる"""
    if len(T)<=target: return V,T,C,N
    c=V.mean(0);ext=np.ptp(V,axis=0).max(); lab=to_oklab(C); f=1 if imp is None else imp(V)[:,None]; A=np.concatenate([lab*f,N*f],1).astype(np.float32); w=np.array([wc]*3+[wn*.1]*3,np.float32); I=T.astype(np.uint32).ravel().copy(); dst=np.zeros_like(I)
    n=_simp(dst,I,((V-c)/ext).astype(np.float32).copy(order='C'),A.copy(order='C'),w,target*3,lock,even)
    T2=dst[:n].reshape(-1,3).astype(np.int64); u,i=np.unique(T2,return_inverse=True); return V[u],i.reshape(-1,3),C[u],N[u]
def repair(V,T,C,N):
    """間引きで 4 枚の三角形が 1 本の辺を共有した所を、点を分けて 2 枚ずつの面に戻す（形は変わらない・閉じたまま）"""
    T=T[(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,0]!=T[:,2])]
    while True:                                                  # 表と裏が重なった紙のような三角形は、組で消す
        k=np.sort(T,1); _,inv,ct=np.unique(k,axis=0,return_inverse=True,return_counts=True); inv=inv.ravel(); bad=np.nonzero(ct[inv]>1)[0]
        if len(bad)==0: break
        par=lambda t:(t[0]<t[1])^(t[1]<t[2])^(t[2]<t[0]); drop=set(); by={}
        for i in bad: by.setdefault(inv[i],[]).append(i)
        for l in by.values():
            p=[i for i in l if par(T[i])];q=[i for i in l if not par(T[i])]
            for x,y in zip(p,q): drop|={x,y}
        if not drop: break
        T=np.delete(T,sorted(drop),0)
    m=len(T); n=len(V); a=T.ravel(); b=T[:,[1,2,0]].ravel(); lo=np.minimum(a,b);hi=np.maximum(a,b); fwd=a<b; key=lo.astype(np.int64)*n+hi; o=np.lexsort((~fwd,key)); ks=key[o]; st=np.r_[0,np.nonzero(np.diff(ks))[0]+1,len(ks)]; tw=np.full(3*m,-1); ln=np.diff(st)
    two=st[:-1][ln==2]; tw[o[two]]=o[two+1];tw[o[two+1]]=o[two]
    for s,l in zip(st[:-1][ln!=2],ln[ln!=2]):
        h=o[s:s+l]; f=[x for x in h if fwd[x]]; r=[x for x in h if not fwd[x]]; p0,p1=V[lo[h[0]]],V[hi[h[0]]]; e=norm(p1-p0); u=norm(np.cross(e,[.3,.5,.81])); w=np.cross(e,u)
        ang={x:np.arctan2(*(lambda d:(d@w,d@u))(V[T[x//3,(x%3+2)%3]]-p0)) for x in h}
        while f and r:                                           # 表側どうしが向き合う隣を組にする
            x=f.pop(); y=min(r,key=lambda y:(ang[y]-ang[x])%(2*np.pi)); r.remove(y); tw[x]=y;tw[y]=x
    import scipy.sparse.csgraph as cg
    ok=tw>=0; nxt=np.arange(3*m)+1; nxt[2::3]-=3; i=np.nonzero(ok)[0]; r=np.r_[i,i]; c=np.r_[nxt[tw[i]],0*i+nxt[tw[i]]]      # 辺 a->b の始点の角 = 向かいの辺の終点の角
    nc,l=cg.connected_components(sp.coo_matrix((np.ones(len(i)),(i,nxt[tw[i]])),(3*m,3*m)),directed=False); u,first=np.unique(l,return_index=True); vi=a[first]; return V[vi],l.reshape(-1,3),C[vi],N[vi]
def to_man(V,T,C,N):
    m=m3.Manifold(m3.Mesh(vert_properties=np.concatenate([V,to_oklab(C),N],1).astype(np.float32),tri_verts=T.astype(np.uint32)))
    return m
def registry():
    import cloth
    R={}
    def reg(name,mod,fn,target,**k): R[name]=(mod,fn,target,k)
    reg('bodice',cloth,cloth.bodice,9000,even=16)
    reg('legs',cloth,cloth.legs,4000,even=16)
    reg('bloomers',cloth,cloth.bloomers,1800,even=64)
    reg('boots',cloth,cloth.boots,(4600,3600),even=64)
    reg('skirt',cloth,cloth.skirt,15000,wc=.6,even=64)
    reg('flakes',cloth,cloth.flakes,(6400,7600))
    for modn in('head','hair','fur','ornament'):
        try: mod=__import__(modn)
        except ModuleNotFoundError as e:
            if e.name!=modn: raise
            continue
        mod.register(reg)
    return R
def part(name,mod,fn,target,k):
    import common,sdf
    h=hashlib.md5((''.join(inspect.getsource(m) for m in(mod,common,sdf))+repr((target,sorted((a,b.__name__ if callable(b) else b) for a,b in k.items())))+inspect.getsource(simplify)+inspect.getsource(repair)).encode()).hexdigest()[:12]; f=CACHE/f'{name}_{h}.npz'
    if f.exists():
        z=np.load(f); return [tuple(z[f'{i}_{q}'] for q in 'VTCN') for i in range(int(z['n']))]
    t=time.time(); r=fn(); r=list(r) if isinstance(r[0],tuple) else [r]; tg=target if isinstance(target,tuple) else (target,)*len(r); out=[]
    for x,g in zip(r,tg):
        a=len(x[1]); y=repair(*simplify(*x,g,**k)); q=check(y[0],y[1]); out.append(y); print(f'  {name}: {a} -> {len(y[1])} tris  {q}')
    for old in CACHE.glob(name+'_*.npz'):
        if old.stem.rsplit('_',1)[0]==name: old.unlink()
    np.savez(f,n=len(out),**{f'{i}_{q}':v for i,y in enumerate(out) for q,v in zip('VTCN',y)}); print(f'  {name} {time.time()-t:.1f}s'); return out
def _job(n): return part(n,*registry()[n])
def union(parts):
    ms=[]; ids={}
    for n,y in parts:
        m=to_man(*y)
        if m.status()!=m3.Error.NoError: print('!! not manifold:',n,m.status()); continue
        if m.volume()<0: print('!! inside out',n)
        m=m.as_original(); ids[m.original_id()]=n; ms.append(m)
    u=m3.Manifold.batch_boolean(ms,m3.OpType.Add); return u,ids
def weld(u,ids,eps=.00025):
    """和の結果を、頂点を分けずに1枚へ。部品の境目は、並びで後の部品の側だけ eps 内側に細い帯を入れて色と陰影を切り替える"""
    import clean as cl
    g=u.to_mesh(); X=np.asarray(g.vert_properties,float); T=np.asarray(g.tri_verts).astype(np.int64); src=np.arange(len(X)); src[np.asarray(g.merge_from_vert).astype(int)]=np.asarray(g.merge_to_vert).astype(int)
    while True:
        s2=src[src]
        if (s2==src).all(): break
        src=s2
    order={i:k for k,i in enumerate(sorted(ids))}; own=np.zeros(len(T),int); ri=np.asarray(g.run_index)//3; ro=np.asarray(g.run_original_id)
    for i in range(len(ro)): own[ri[i]:ri[i+1]]=order.get(int(ro[i]),-1)
    pos=X[:,:3].copy(); pos[np.abs(pos[:,0])<2e-6,0]=0; keep=~(pos[T][:,:,0]==0).all(1); T=T[keep]; own=own[keep]; K=len(ids); W=src[T]          # 中央の切り口のふたを外す
    ky=W.ravel()*K+np.repeat(own,3); ku,ki=np.unique(ky,return_index=True); val=X[T.ravel()[ki],3:]                                  # (点, 部品) ごとの色と法線
    import head; ring=head.rho_of(pos).tolist()
    W,own,nd=cl.clean(pos,W,X[:,3:6],X[:,6:9],hmin=.00042,lmin=.00070,own=own,rounds=8,ring=ring); look=lambda v,o: val[np.searchsorted(ku,v*K+o)]
    ks=np.unique(W.ravel()*K+np.repeat(own,3)); kv,ko=ks//K,ks%K; nv=len(X); cnt=np.bincount(kv,minlength=nv); seam=cnt>1; first=np.full(nv,10**9); np.minimum.at(first,kv,ko); at0=np.zeros((nv,X.shape[1]-3)); uv=np.unique(kv); at0[uv]=look(uv,first[uv])
    need=seam[W]&(own[:,None]!=first[W]); key=W*K+own[:,None]; uk,inv=np.unique(key[need],return_inverse=True); base=uk//K; m=len(uk); tr,co=np.nonzero(need)
    fn=np.cross(pos[W[:,1]]-pos[W[:,0]],pos[W[:,2]]-pos[W[:,0]]); ed=np.stack([np.linalg.norm(pos[W[:,(i+1)%3]]-pos[W[:,(i+2)%3]],axis=1) for i in range(3)],1); hh=np.linalg.norm(fn,axis=1)[:,None]/np.maximum(ed,1e-12)
    ang=np.stack([np.arccos(np.clip((norm(pos[W[:,(i+1)%3]]-pos[W[:,i]])*norm(pos[W[:,(i+2)%3]]-pos[W[:,i]])).sum(1),-1,1)) for i in range(3)],1); d=np.zeros((m,3)); hgt=np.full(m,1e9)
    cen=pos[W].mean(1); np.add.at(d,inv,norm(cen[tr]-pos[W[tr,co]])*ang[tr,co][:,None]); np.minimum.at(hgt,inv,hh[tr,co]); d[pos[base,0]==0,0]=0; e=np.minimum(eps,.45*hgt); np_=pos[base]+norm(d)*e[:,None]
    W2=W.copy(); W2[tr,co]=nv+inv
    e0=np.concatenate([W[:,[i,(i+1)%3]] for i in range(3)]);e1=np.concatenate([W2[:,[i,(i+1)%3]] for i in range(3)]); kk=e0[:,0]*nv+e0[:,1]; so=np.argsort(kk); rk=e0[:,1]*nv+e0[:,0]; j=np.clip(np.searchsorted(kk[so],rk),0,len(so)-1); tw=so[j]; has=kk[tw]==rk
    q=np.nonzero(has&((e1[:,0]!=e1[tw,1])|(e1[:,1]!=e1[tw,0]))&((e1!=e0).any(1)))[0]; strips=[]
    for a1,b1,a0,b0 in zip(e1[q,0],e1[q,1],e0[q,0],e0[q,1]):
        if a1!=a0 and b1!=b0: strips+=[(b1,a1,a0),(b1,a0,b0)]
        elif a1!=a0: strips.append((b1,a1,a0))
        else: strips.append((b1,a1,b0))
    P=np.r_[pos,np_]; AT=np.r_[at0,look(base,uk%K)]; TT=np.r_[W2,np.array(strips,dtype=np.int64).reshape(-1,3)]; ow=np.r_[own,np.full(len(strips),-1)]; print('  境目の掃除',nd,'帯',len(strips))
    u2,i2=np.unique(TT,return_inverse=True); return P[u2],i2.reshape(-1,3),from_oklab(AT[u2,:3]),norm(AT[u2,3:6]),ow
WC={}   # 部品ごとの「色の見分けやすさ」の重み（全体の間引き用）
def smear(V,T,lab,h0=.00036,d0=.15):
    """色の段差が太い三角形に広がった所（にじみ）"""
    a,b,c=V[T[:,0]],V[T[:,1]],V[T[:,2]]; e=np.stack([np.linalg.norm(b-a,axis=1),np.linalg.norm(c-b,axis=1),np.linalg.norm(a-c,axis=1)],1); h=np.linalg.norm(np.cross(b-a,c-a),axis=1)/np.maximum(e.max(1),1e-12); d=np.max([np.abs(lab[T[:,i]]-lab[T[:,(i+1)%3]]).sum(1) for i in range(3)],0); return (h>h0)&(d>d0)
def global_simplify(V,T,C,N,w,target,wn=.012,free=None,keep=None):
    """つないだ後の全体の間引き。w は頂点ごとの色の重み。色がにじんだ所は、まわりの点を固定してやり直す。free: にじみを見ない頂点（顔や目のように、もともと色がなめらかに変わる所）"""
    from scipy.spatial import cKDTree
    L0=to_oklab(C); lab=L0*w[:,None]; A=np.concatenate([lab,N*np.minimum(w,.06)[:,None]/.06],1).astype(np.float32); c=V.mean(0); I=T.astype(np.uint32).ravel().copy(); lock=np.zeros(len(V),bool) if keep is None else keep.copy(); lock0=V[:,0]==0; m0=smear(V,T,L0); base=cKDTree(V[T[m0]].mean(1)) if m0.any() else None
    for it in range(9):
        dst=np.zeros_like(I); n=_simp(dst,I,(V-c).astype(np.float32).copy(order='C'),A.copy(order='C'),np.array([1,1,1,wn,wn,wn],np.float32),target*3,lock,64); T2=dst[:n].reshape(-1,3).astype(np.int64); m=smear(V,T2,L0)
        if free is not None: m&=~free[T2].all(1)
        if base is not None and m.any(): q=V[T2[m]].mean(1); k=np.nonzero(m)[0]; m[k[base.query(q)[0]<.0008]]=False
        if not m.any() or it==8: break
        P=V[T2[m]]; S=np.concatenate([P.reshape(-1,3),P.mean(1),(P+np.roll(P,1,1)).reshape(-1,3)/2]); d,_=cKDTree(S).query(V,distance_upper_bound=.0022); lock|=np.isfinite(d)
    print('  にじみ',int(m.sum()),'固定した点',int(lock.sum()),'回数',it+1); u,i=np.unique(T2,return_inverse=True); return V[u],i.reshape(-1,3),C[u],N[u]
def mirror(V,T,C,N):
    V=V.copy();N=N.copy(); on=V[:,0]==0; N[on,0]=0; N=norm(N); n=len(V); m=np.arange(n)+n; m[on]=np.nonzero(on)[0]; V2=np.r_[V,V*[-1,1,1]];C2=np.r_[C,C];N2=np.r_[N,N*[-1,1,1]]; T2=np.r_[T,m[T][:,::-1]]; u,i=np.unique(T2,return_inverse=True); return V2[u],i.reshape(-1,3),C2[u],N2[u]
def biggest(V,T,C,N):
    nc,l=components(T,len(V)); ct=np.bincount(l[T[:,0]],minlength=nc); k=ct.argmax(); vol=np.bincount(l[T[:,0]],weights=(np.cross(V[T[:,0]],V[T[:,1]])*V[T[:,2]]).sum(1),minlength=nc); [print('  内側の空洞を埋めた' if vol[i]<0 else '  !! つながっていない塊を外した',int(ct[i]),'枚 中心',V[l==i].mean(0).round(3)) for i in np.nonzero(ct>40)[0] if i!=k]; T=T[(l[T]==k).all(1)]; V,T,(C,N)=compact(V,T,[C,N]); return V,T,C,N
LIMIT=153400   # この後の掃除と折れ返り直しで 2% ほど減り、15 万の内側に収まる
def main():
    out=sys.argv[1]; only=sys.argv[2].split(',') if len(sys.argv)>2 and sys.argv[2]!='all' else None; t=time.time(); parts=[]
    R={n:v for n,v in registry().items() if not only or n in only}
    from concurrent.futures import ProcessPoolExecutor; import multiprocessing as mp
    with ProcessPoolExecutor(4,mp_context=mp.get_context('fork')) as ex: done=list(ex.map(_job,R))      # 部品は 4 つずつ同時に作る
    wt=[]
    for n,l in zip(R,done):
        for i,y in enumerate(l): parts.append((f'{n}{i or ""}',y)); k=R[n][3]; wt.append(k.get('gw') or k.get('wc',1.)*np.ptp(y[0],axis=0).max())
    u,ids=union(parts); u=u.trim_by_plane((1.,0,0),0.); V,T,C,N,ow=weld(u,ids); order=sorted(ids); wt=np.array(wt+[0.]); pw=np.zeros(len(V)); 
    for k in range(3): np.maximum.at(pw,T[:,k],wt[ow])
    import head,hair; pw=np.where(pw==.10,pw*hair.front(V),pw); pw=np.where(pw==R['skin'][3].get('gw',-1),pw*head.importance(V),pw) if 'skin' in R else pw
    soft=[i for i,(n,_) in enumerate(parts) if n in('skin','eyes','lashes','trims2') or n.startswith('hair')]; free=np.zeros(len(V),bool); free[T[np.isin(ow,soft)]]=True; free[T[ow<0]]=False      # 部品の境目の点は必ず見る
    n0=len(T); cnt=np.bincount(ow[ow>=0],minlength=len(ids)); print('half',n0,'strips',(ow<0).sum(),{ids[o]:int(c)*2 for o,c in zip(order,cnt)})
    if n0*2>LIMIT: ek=np.zeros(len(V),bool); ek[T[ow==next((k for k,o in enumerate(order) if ids[o]=='eyes'),-9)]]=True; ek&=head.iris(V); print('  動かさない瞳の点',int(ek.sum())); V,T,C,N=global_simplify(V,T,C,N,pw,LIMIT//2,free=free,keep=ek)
    import clean as cl; V,T,C,N=cl.clean(V,T,C,N); V,T,C,N=cl.unfold(V,T,C,N); V,T,C,N=cl.clean(V,T,C,N,rounds=6); V,T,C,N=mirror(V,T,C,N); V,T,C,N=repair(V,T,C,N); V,T,C,N=cl.untie(V,T,C,N); V,T,C,N=biggest(V,T,C,N); V=cl.apart(V,T)
    try:
        import finish; V,T,C,N=finish.apply(V,T,C,N)
    except ModuleNotFoundError as e:
        if e.name!='finish': raise
    print('final',len(V),'verts',len(T),'tris',check(V,T),'components',components(T,len(V))[0]); write_glb(out,V,N,C,T); print(round(Path(out).stat().st_size/1e6,2),'MB',round(time.time()-t,1),'s')
if __name__=='__main__': main()
