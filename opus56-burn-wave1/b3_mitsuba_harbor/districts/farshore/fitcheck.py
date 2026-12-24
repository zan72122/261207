"""先回りの点検。 fitcheck.py ships : 船の部品が舷(舷縁より上)・外板(下)の外へ2cm超出ていないかを5cmごとの断面で数える
fitcheck.py loose [名前の頭...] : 組立ファイルの複製元ごとに、溶接した部品の接触の網を作り、2mm以内でどこにも留まっていない部品の群れを数える"""
import sys,os,pickle;H_=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[H_,os.path.dirname(os.path.dirname(H_))]
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components as cc
def comps(V,F):
    _,iv=np.unique(np.round(V/2e-4).astype(np.int64),axis=0,return_inverse=True);G=iv.reshape(-1)[F];n=G.max()+1
    g=coo_matrix((np.ones(2*len(G)),(np.r_[G[:,0],G[:,1]],np.r_[G[:,1],G[:,2]])),shape=(n,n));k,lb=cc(g,False);l=lb[G[:,0]];u,l=np.unique(l,return_inverse=True);return len(u),l
def pt(p,T):
    a,b,c=T[:,0],T[:,1],T[:,2];ab,ac,ap=b-a,c-a,p-a;D=lambda x,y:(x*y).sum(-1);n=np.cross(ab,ac);nn=np.maximum(D(n,n),1e-20);w=D(np.cross(ab,ap),n)/nn;v=D(np.cross(ap,ac),n)/nn;ins=(w>=0)&(v>=0)&(w+v<=1);d=np.abs(D(ap,n))/np.sqrt(nn);o=np.where(ins,d,9.)
    for q,r in((a,b),(b,c),(c,a)): e=r-q;t=np.clip(D(p-q,e)/np.maximum(D(e,e),1e-20),0,1);o=np.minimum(o,np.linalg.norm(p-q-e*t[:,None],axis=-1))
    return o
def ee(p1,q1,p2,q2):
    D=lambda x,y:(x*y).sum(-1);d1,d2,r=q1-p1,q2-p2,p1-p2;a,e,f=np.maximum(D(d1,d1),1e-20),np.maximum(D(d2,d2),1e-20),D(d2,r);c,b=D(d1,r),D(d1,d2);dn=a*e-b*b;s=np.where(dn>1e-14,np.clip((b*f-c*e)/np.where(dn>1e-14,dn,1),0,1),0.);t=(b*s+f)/e;t2=np.clip(t,0,1);s=np.where(t!=t2,np.clip((b*t2-c)/a,0,1),s);return np.linalg.norm(p1+d1*s[:,None]-p2-d2*t2[:,None],axis=-1)
def hit(p,q,T):
    a,b,c=T[:,0],T[:,1],T[:,2];D=lambda x,y:(x*y).sum(-1);d=q-p;e1,e2=b-a,c-a;h=np.cross(d,e2);k=D(e1,h);ok=np.abs(k)>1e-14;i=1/np.where(ok,k,1);s=p-a;u=i*D(s,h);w=np.cross(s,e1);v=i*D(d,w);t=i*D(e2,w);return ok&(u>=0)&(v>=0)&(u+v<=1)&(t>=0)&(t<=1)
def tri(A,B):
    o=np.full(len(A),9.)
    for i in range(3):
        j=(i+1)%3;o=np.minimum(o,pt(A[:,i],B));o=np.minimum(o,pt(B[:,i],A));o[hit(A[:,i],A[:,j],B)|hit(B[:,i],B[:,j],A)]=0
        for k in range(3): o=np.minimum(o,ee(A[:,i],A[:,j],B[:,k],B[:,(k+1)%3]))
    return o
def dist(A,B,r):
    """三角形の群れどうしの最短距離(r より遠ければ r)"""
    la,ha,lb,hb=A.min(1)-r,A.max(1)+r,B.min(1),B.max(1);A=A[((la<=hb.max(0))&(ha>=lb.min(0))).all(1)];la,ha=A.min(1)-r,A.max(1)+r
    if not len(A): return r
    k=((lb<=ha.max(0))&(hb>=la.min(0))).all(1);B,lb,hb=B[k],lb[k],hb[k];best=r
    for s in range(0,len(A),256):
        i,j=np.nonzero(((la[s:s+256,None]<=hb[None])&(ha[s:s+256,None]>=lb[None])).all(-1))
        for q in range(0,len(i),40000): best=min(best,tri(A[s+i[q:q+40000]],B[j[q:q+40000]]).min())
        if best<=1e-4: break
    return best
def loose(m,extra=(),tol=.002,skip=('snow',),R=.6,stays=None):
    V=np.asarray(m['V'],float);F=np.asarray(m['F']);M=np.asarray(m['M']);M=M if len(M)==len(F) else M[F[:,0]];mats=np.array(m['mats']);k=~np.isin(M,[i for i,q in enumerate(mats) if any(s in q for s in skip)]);F,M=F[k],M[k];n,l=comps(V,F);o=np.argsort(l,kind='stable');cut=np.searchsorted(l[o],np.arange(n+1));T=[V[F[o[cut[i]:cut[i+1]]]] for i in range(n)];mt=[mats[M[o[cut[i]]]] for i in range(n)]
    for q in extra: T.append(q[1]);mt.append(q[0])
    n=len(T);lo=np.array([t.min((0,1)) for t in T]);hi=np.array([t.max((0,1)) for t in T]);p=np.arange(n)
    def f(i):
        while p[i]!=i: p[i]=p[p[i]];i=p[i]
        return i
    od=np.argsort(-np.prod(hi-lo+.05,axis=1))
    for a in range(n):
        i=od[a];c=od[a+1:];c=c[((lo[c]-tol<=hi[i])&(hi[c]+tol>=lo[i])).all(1)]
        for j in c:
            if f(i)!=f(j) and dist(T[j],T[i],tol*1.01)<=tol: p[f(j)]=f(i)
    r=np.array([f(i) for i in range(n)]);u,ct=np.unique(r,return_counts=True);area=[sum(len(T[i]) for i in np.where(r==q)[0]) for q in u];main=u[np.argmax([np.prod(hi[r==q].max(0)-lo[r==q].min(0)+.05) for q in u])];out=[]
    for q in u:
        if q==main: continue
        g=np.where(r==q)[0];A=np.concatenate([T[i] for i in g]);L,U=lo[g].min(0),hi[g].max(0);c=np.where((r!=q)&((lo-R<=U)&(hi+R>=L)).all(1))[0];d=R;w='-'
        for i in c:
            e=dist(A,T[i],d)
            if e<d: d,w=e,mt[i]
        if stays is not None: stays+=stay(A,[(T[i],mt[i]) for i in c],L,U,sorted({mt[i] for i in g}),w,d)
        out.append((sorted({mt[i] for i in g}),len(g),L.round(2).tolist(),U.round(2).tolist(),round(d*1000),w))
    return n,out
def near(p,T):
    """点 p に最も近い三角形群 T 上の点"""
    a,b,c=T[:,0],T[:,1],T[:,2];D=lambda x,y:(x*y).sum(-1);ab,ac,ap=b-a,c-a,p-a;n=np.cross(ab,ac);nn=np.maximum(D(n,n),1e-20);w=D(np.cross(ab,ap),n)/nn;v=D(np.cross(ap,ac),n)/nn;ok=(w>=0)&(v>=0)&(w+v<=1);q=a+ab*v[:,None]+ac*w[:,None];d=np.where(ok,np.linalg.norm(p-q,axis=-1),9.);j=d.argmin();best=(d[j],q[j])
    for x,y in((a,b),(b,c),(c,a)):
        e=y-x;t=np.clip(D(p-x,e)/np.maximum(D(e,e),1e-20),0,1);q=x+e*t[:,None];d=np.linalg.norm(p-q,axis=-1);j=d.argmin();best=(d[j],q[j]) if d[j]<best[0] else best
    return best
LOOSE_OK={'wood_light','wood_mid','wood_wet'}   # 積んだ薪・丸太
def stay(A,near_,L,U,mats,w,d):
    """留め金: 部品の群れの長い軸に沿って1〜4か所、一番近い留め先まで細い棒を渡す。置いてある物(人・薪・袋・墓・岩・樽のたが)は対象外"""
    S=set(mats);ext=U-L
    if L[2]<.12 or d<=.002 or S&{'fir','bark','stucco_pink','granite','farshore_wetrock','farshore_rut','rock','farshore_fish','hay'} or (S<=LOOSE_OK and w in LOOSE_OK|{'wood_dark','stone','rubble'}) or (S=={'iron'} and w=='wood_mid' and d<.0095) or S=={'sailcloth'}: return []
    ax=int(ext.argmax());k=1 if ext[ax]<.45 else 2 if ext[ax]<3 else 4;P=A.reshape(-1,3);P=np.concatenate([P,(A.mean(1))]);o=[];T=np.concatenate([q[0] for q in near_]) if near_ else None
    if T is None: return []
    if ax!=2 and k>1 or k==1: cs=[(i+.5)/k for i in range(k)]
    else: cs=[(i+.5)/k for i in range(k)]
    E=np.concatenate([A[:,[0,1]],A[:,[1,2]],A[:,[2,0]]])
    for c in cs:
        x=L[ax]+ext[ax]*c;q=E[((E[:,0,ax]-x)*(E[:,1,ax]-x)<0)];t=((x-q[:,0,ax])/(q[:,1,ax]-q[:,0,ax]))[:,None];Q=q[:,0]+(q[:,1]-q[:,0])*t if len(q) else P[np.argsort(np.abs(P[:,ax]-x))[:12]];Q=Q[:: max(1,len(Q)//24)];b=min((near(p,T)+(p,) for p in Q),key=lambda r:r[0])
        if b[0]<.9: u=(b[1]-b[2])/max(b[0],1e-6);o.append((*(b[2]-u*.006).round(4).tolist(),*(b[1]+u*.012).round(4).tolist()))
    return o
def add_stays(o,part):
    """build.py から呼ぶ: stays.json の留め金を複製元の形に足す(位置・灯り・乱数は触らない)"""
    import json
    f=os.path.join(H_,'stays.json')
    if not os.path.exists(f): return
    J=json.load(open(f));from core.mb import MB;n=0
    for k,v in o.d['protos'].items():
        S=J.get(f'{part}_{k}')
        if not S: continue
        m=MB(1);m.add(v['mesh']);[m.cyl(np.array(q[:3]),np.array(q[3:]),.010 if np.linalg.norm(np.subtract(q[3:],q[:3]))<.2 else .016,'iron',n=3,caps=False) for q in S];b=m.build();u_,iv=np.unique(b['F'],return_inverse=True);b['F']=iv.reshape(-1,3).astype(b['F'].dtype);b['V'],b['N'],b['UV']=b['V'][u_],b['N'][u_],b['UV'][u_];v['mesh']=b;n+=len(S)
    print(part,'留め金',n)
def ships():
    import harbor as HB,common as C
    from core.mb import MB
    rec=[];raw=MB.raw;hv={};hl=HB.hull
    def r2(s,V,F,mat,*a,**k):
        n0=sum(map(len,s.V));q=raw(s,V,F,mat,*a,**k);fr=sys._getframe(1);fn=[]
        while fr is not None and fr.f_code.co_name!='ships': fn.append(fr.f_code.co_name);fr=fr.f_back
        rec.append((id(s),mat if isinstance(mat,str) else mat[0],fn,fr.f_lineno if fr else 0,np.concatenate(s.V)[n0:].copy(),np.asarray(s.F[-1])-n0));return q
    def h2(m,*a,**k): V=hl(m,*a,**k);hv[id(m)]=(V,a,k);return V
    MB.raw=r2;HB.hull=h2;S=HB.ships();MB.raw=raw;bad=0
    for n,(m,L,_) in S.items():
        if id(m) not in hv: print(n,'(小舟: 上に載る物は座板・櫂・樽だけ)');continue
        V,a,k=hv[id(m)];Y=V[:,-1,1];rows={}
        def out(Q):
            y=Q[:,1];zr=np.interp(y,Y,V[:,-1,2]);z=np.minimum(Q[:,2],zr);t=np.linspace(0,1,len(V));o=np.empty(len(Q));i=np.clip(np.searchsorted(Y,y)-1,0,len(Y)-2);w=(y-Y[i])/(Y[i+1]-Y[i])
            for q in range(len(Q)):
                x0,x1=[np.interp(z[q],V[e,:,2],V[e,:,0]) for e in(i[q],i[q]+1)];o[q]=abs(Q[q,0])-(x0*(1-w[q])+x1*w[q]) if Y[0]-.02<=y[q]<=Y[-1]+.02 else 9.
            return o,Q[:,2]<zr-.02
        items=[(mt,fn,ln,P,F) for s,mt,fn,ln,P,F in rec if s==id(m)]+[('灯りの面 '+l['spd'],['L'],0,np.asarray(l['V'],float),np.asarray(l['F'])) for l in L]
        for mt,fn,ln,P,F in items:
            own='hull' in fn;T=P[F];Q=[P]
            zs=np.arange(np.floor(P[:,2].min()/.05),np.ceil(P[:,2].max()/.05)+1)*.05
            for z in zs:
                for a_,b_ in((0,1),(1,2),(2,0)): p,q=T[:,a_],T[:,b_];c=(p[:,2]-z)*(q[:,2]-z)<0;t=((z-p[c,2])/(q[c,2]-p[c,2]))[:,None];Q.append(p[c]+(q[c]-p[c])*t)
            Q=np.concatenate(Q);o,lw=out(Q);key=('船体:' if own else '')+(fn[-1] if fn else '')+' '+mt+f' @{ln}'
            for lab,c in(('下',lw),('上',~lw)):
                w=c&(o>.02)
                if w.any(): j=np.where(w)[0][np.argmax(np.where(o[w]>8,-1,o[w]))];r=rows.setdefault((key,lab),[0,-1,None]);r[0]+=1;(r.__setitem__(1,o[j]),r.__setitem__(2,Q[j].round(2).tolist())) if o[j]>r[1] else 0
        print('##',n,'部品',len(items))
        for (key,lab),r in rows.items(): print('   ',lab,key,'個',r[0],'最大%dcm'%round(r[1]*100) if r[1]<8 else '船首尾より先',r[2])
if __name__=='__main__':
    if sys.argv[1]=='ships': ships()
    else:
        d=pickle.load(open(os.path.join(H_,'../../build/farshore.pkl'),'rb'));P=d['protos'];I=d['inst'];nm=[q for q in sys.argv[2:] if '.json' not in q];J={}
        for k in P:
            if not k.startswith(tuple(nm)) or k[-3:] in('_sa','_sb','_sc','_sd'): continue
            ST=[];n,o=loose(P[k]['mesh'],R=.9,stays=ST);J[k]=ST;print('留め金',len(ST),end=' ');print('##',k,'棟',len(I[k]),'部品',n,'浮く群れ',len(o),flush=True)
            for r in o: print('   ',*r)
        import json;[json.dump(J,open(q,'w')) for q in sys.argv[2:] if q.endswith('.json')]
