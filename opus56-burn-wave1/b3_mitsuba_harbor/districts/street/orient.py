"""透明な物の面の向き: 塊ごとに面を外向きへそろえ、開いた縁を閉じる。形・位置・数は不変。python orient.py [pkl] で点検だけ"""
import sys,os,pickle,numpy as np
from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components
def weld(g):
    V,iv=np.unique(np.asarray(g['V'],float).round(6),axis=0,return_inverse=True);F=iv.ravel()[np.asarray(g['F'],np.int64)];ok=(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,2]!=F[:,0]);return V,F,ok
def comps(V,F): E=np.concatenate([F[:,[0,1]],F[:,[1,2]]]);return np.unique(connected_components(coo_matrix((np.ones(len(E)),(E[:,0],E[:,1])),(len(V),)*2))[1][F[:,0]],return_inverse=True)[1]
def edges(F):
    d={}
    for i,f in enumerate(F):
        for a,b in((f[0],f[1]),(f[1],f[2]),(f[2],f[0])): d.setdefault((min(a,b),max(a,b)),[]).append((i,1 if a<b else -1))
    return d
def vol(V,F): T=V[F]-V[F].mean((0,1));return float(np.einsum('ij,ij->i',T[:,0],np.cross(T[:,1],T[:,2])).sum()/6)
def check(g):
    """(塊, 向きの食い違う塊, 開いた塊, 3面以上が集まる辺のある塊, 体積が負の塊)"""
    V,F,ok=weld(g);F=F[ok];c=comps(V,F);r=[0]*5
    for k in range(c.max()+1):
        f=F[c==k];e=edges(f).values();r[0]+=1;r[1]+=any(len(q)==2 and q[0][1]==q[1][1] for q in e);r[2]+=any(len(q)==1 for q in e);r[3]+=any(len(q)>2 for q in e);r[4]+=vol(V,f)<=0
    return tuple(r)
def fix(g):
    """塊ごとに、辺を共有する面の向きをそろえ、体積が正になる向きを選ぶ。開いた輪は輪の重心へ三角でふさぐ。向きを変えた面と足した面だけ法線を作り直す"""
    g=g.build() if hasattr(g,'build') else g;V,F,ok=weld(g);idx=np.flatnonzero(ok);F=F[ok];c=comps(V,F);flip=np.zeros(len(g['F']),bool);add=[]
    for k in range(c.max()+1):
        I=np.flatnonzero(c==k);f=F[I];d=edges(f);nb=[[] for _ in I]
        for q in d.values():
            if len(q)==2: nb[q[0][0]].append((q[1][0],-q[0][1]*q[1][1]));nb[q[1][0]].append((q[0][0],-q[0][1]*q[1][1]))
        s=np.zeros(len(I),int)
        for r in range(len(I)):
            if s[r]: continue
            s[r]=1;st=[r]
            while st:
                i=st.pop()
                for j,w in nb[i]:
                    if not s[j]: s[j]=s[i]*w;st.append(j)
        h=f.copy();h[s<0]=h[s<0][:,::-1]
        new=[];nx={}
        for q in edges(h).items():
            if len(q[1])==1: a,b=q[0] if q[1][0][1]>0 else q[0][::-1];nx[b]=a   # ふたは逆向きにたどる
        while nx:
            a=next(iter(nx));L=[a]
            while L[-1] in nx: 
                n=nx.pop(L[-1])
                if n==a: break
                L.append(n)
            if len(L)>2: m=V[L].mean(0);new+=[(V[L[i]],V[L[(i+1)%len(L)]],m) for i in range(len(L))]
        T=np.concatenate([V[h]]+([np.array(new)] if new else []));t=T-T.mean((0,1));neg=np.einsum('ij,ij->i',t[:,0],np.cross(t[:,1],t[:,2])).sum()<0
        flip[idx[I]]=(s<0)^neg;add+=[q[::-1] if neg else q for q in new]
    V0=np.asarray(g['V'],float);F0=np.asarray(g['F'],np.int64);b=np.flatnonzero(flip);a=np.flatnonzero(~flip);m={k:np.asarray(v) if k!='mats' else v for k,v in g.items()}
    # 平らな面の結晶なので、向きを変えた面は頂点を分けて面の法線を付ける
    P=[V0];N=[np.asarray(g['N'],float)];U=[np.asarray(g['UV'],float)];Fn=F0.copy();n=len(V0);M=[m['M']];R=[m['R']]
    if len(b): q=V0[F0[b][:,::-1]];nn=np.cross(q[:,1]-q[:,0],q[:,2]-q[:,0]);nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-30;P.append(q.reshape(-1,3));N.append(np.repeat(nn,3,0));U.append(U[0][F0[b][:,::-1]].reshape(-1,2));Fn[b]=np.arange(3*len(b)).reshape(-1,3)+n;n+=3*len(b)
    if add: q=np.array(add);nn=np.cross(q[:,1]-q[:,0],q[:,2]-q[:,0]);nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-30;P.append(q.reshape(-1,3));N.append(np.repeat(nn,3,0));U.append(q.reshape(-1,3)[:,:2]);Fn=np.concatenate([Fn,np.arange(3*len(q)).reshape(-1,3)+n]);M.append(np.full(len(q),m['M'][0],m['M'].dtype));R.append(np.full(len(q),m['R'][0],m['R'].dtype))
    cat=lambda L,k:np.concatenate(L).astype(np.asarray(g[k]).dtype);o=dict(g,V=cat(P,'V'),N=cat(N,'N'),UV=cat(U,'UV'),F=Fn.astype(np.asarray(g['F']).dtype),M=cat(M,'M'),R=cat(R,'R'))
    return o,int(flip.sum()),len(add)
if __name__=='__main__':
    d=pickle.load(open(sys.argv[1] if len(sys.argv)>1 else 'build/street.pkl','rb'))
    print('(塊, 向きの食い違い, 開いた塊, 3面以上の辺, 裏返し)')
    for n,g in d['special'].items(): print('世界',n,g[0],check(g[1]))
    for n,p in d['protos'].items():
        for k,g in p['special'].items():
            if k!='icicle': print(n,k,check(g))
            else:
                r=check(g)
                if any(r[1:]): print(n,k,r)
