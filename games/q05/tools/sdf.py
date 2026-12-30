"""小さなSDFモデラー。滑らかな結合で継ぎ目のない形を作り、
頂点色・骨の重み（部品との距離から自動）・AO を焼き込んで量子化バイナリへ書き出す。"""
import numpy as np, json
from skimage import measure
import fast_simplification

F = np.float32

def hexc(h):
    h = h.lstrip('#'); return np.array([int(h[i:i+2], 16) / 255 for i in (0, 2, 4)], F)

def rot(rx=0, ry=0, rz=0):
    rx, ry, rz = np.radians([rx, ry, rz]); c, s = np.cos, np.sin
    X = np.array([[1,0,0],[0,c(rx),-s(rx)],[0,s(rx),c(rx)]]); Y = np.array([[c(ry),0,s(ry)],[0,1,0],[-s(ry),0,c(ry)]])
    Z = np.array([[c(rz),-s(rz),0],[s(rz),c(rz),0],[0,0,1]])
    return (Z @ Y @ X).astype(F)

class Model:
    def __init__(s, name): s.name=name; s.ops=[]; s.bones=['root']; s.pivots={'root':(0,0,0)}; s.parent={'root':None}; s.paint=None; s.disp=None; s.marks={}
    def bone(s, name, pivot, parent='root'):
        s.bones.append(name); s.pivots[name]=tuple(pivot); s.parent[name]=parent; return name
    def _add(s, fn, col, bone, k, op, kc, kb): s.ops.append((fn, hexc(col) if isinstance(col,str) else col, s.bones.index(bone), k, op, kc, kb)); return s
    # ---- 形
    def ell(s, c, r, col, bone='root', k=.05, op='u', R=None, kc=.015, kb=None, mx=False):
        c=np.array(c,F); r=np.array(r,F)
        def f(p):
            q=p.copy()
            if mx: q[:,0]=np.abs(q[:,0])
            q=q-c
            if R is not None: q=q@R
            k0=np.linalg.norm(q/r,axis=1); k1=np.linalg.norm(q/(r*r),axis=1)+1e-9
            return k0*(k0-1)/k1
        return s._add(f,col,bone,k,op,kc,kb)
    def cone(s, a, b, ra, rb, col, bone='root', k=.05, op='u', kc=.015, kb=None, mx=False):
        a=np.array(a,F); b=np.array(b,F); ba=b-a; L2=float(ba@ba)+1e-12
        def f(p):
            q=p
            if mx: q=p.copy(); q[:,0]=np.abs(q[:,0])
            t=np.clip(((q-a)@ba)/L2,0,1); t=t.astype(F)
            return np.linalg.norm(q-a-t[:,None]*ba,axis=1)-(ra+(rb-ra)*t)
        return s._add(f,col,bone,k,op,kc,kb)
    def tube(s, pts, rad, col, bone='root', k=.05, op='u', kc=.015, kb=None, n=14, mx=False, sq=None, bones=None):
        """Catmull-Rom の管。rad は値か関数 r(t)。bones を渡すと弧長に沿って骨を割り当てる"""
        P=np.array(pts,F); m=len(P); PP=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]])
        ts=np.linspace(0,m-1-1e-4,n); C=[]
        for t in ts:
            i=int(t); u=t-i; a,b,c,d=PP[i],PP[i+1],PP[i+2],PP[i+3]
            C.append(.5*((2*b)+(-a+c)*u+(2*a-5*b+4*c-d)*u*u+(-a+3*b-3*c+d)*u**3))
        C=np.array(C,F); rr=[(rad(t) if callable(rad) else rad) for t in np.linspace(0,1,n)]
        if bones:
            nb=len(bones)
            for i in range(nb):
                lo=int(i*(n-1)/nb); hi=int((i+1)*(n-1)/nb)
                s._add(s._chain(C[lo:hi+1],rr[lo:hi+1],mx,sq),col,bones[i],k if i==0 else .002,op,kc,kb or .08)
            return s
        return s._add(s._chain(C,rr,mx,sq),col,bone,k,op,kc,kb)
    def _chain(s,C,rr,mx,sq):
        def f(p):
            q=p
            if mx: q=p.copy(); q[:,0]=np.abs(q[:,0])
            d=np.full(len(p),1e9,F)
            for i in range(len(C)-1):
                a=C[i]; ba=C[i+1]-a; t=np.clip(((q-a)@ba)/(ba@ba+1e-12),0,1)
                e=q-a-t[:,None]*ba
                if sq is not None: e=e*np.array(sq,F)
                d=np.minimum(d,np.linalg.norm(e,axis=1)-(rr[i]+(rr[i+1]-rr[i])*t))
            return d.astype(F)
        return f
    def fn(s, f, col, bone='root', k=.05, op='u', kc=.015, kb=None): return s._add(f,col,bone,k,op,kc,kb)
    # ---- 評価
    def dist(s, p):
        d=np.full(len(p),1e3,F)
        for f,_,_,k,op,_,_ in s.ops:
            if op=='p': continue
            e=f(p).astype(F)
            if op=='u': h=np.clip(.5+.5*(e-d)/k,0,1); d=e+(d-e)*h-k*h*(1-h)
            elif op=='s': h=np.clip(.5-.5*(d+e)/k,0,1); d=d+(-e-d)*h+k*h*(1-h)
        if s.disp is not None: d=d-s.disp(p)
        return d
    def attrs(s, p):
        d=np.full(len(p),1e3,F); col=np.zeros((len(p),3),F); W=np.zeros((len(p),len(s.bones)),F)
        for f,c,b,k,op,kc,kb in s.ops:
            e=f(p).astype(F)
            if op=='s':
                h=np.clip(.5-.5*(d+e)/max(kc,1e-4),0,1)[:,None]
                if c is not None and np.any(c>=0): col=col+(c-col)*h
                hh=np.clip(.5-.5*(d+e)/k,0,1); d=d+(-e-d)*hh+k*hh*(1-hh); continue
            if op=='p':  # 塗りだけ
                h=np.clip(.5-.5*e/max(kc,1e-4),0,1)[:,None]; col=col+(c-col)*h; continue
            hc=np.clip(.5+.5*(e-d)/max(kc,1e-4),0,1)[:,None]; col=c+(col-c)*hc
            kbb=kb or max(k,.06); hb=np.clip(.5+.5*(e-d)/kbb,0,1)[:,None]; o=np.zeros((1,len(s.bones)),F); o[0,b]=1; W=o+(W-o)*hb
            h=np.clip(.5+.5*(e-d)/k,0,1); d=e+(d-e)*h-k*h*(1-h)
        return col,W
    def grad(s,p,e=2e-3):
        g=np.empty_like(p)
        for i in range(3):
            o=np.zeros(3,F); o[i]=e; g[:,i]=s.dist(p+o)-s.dist(p-o)
        return g/(np.linalg.norm(g,axis=1,keepdims=True)+1e-12)
    # ---- 網目
    def mesh(s, lo, hi, res, target, ao=40, aoR=None, floor=None):
        lo=np.array(lo,F); hi=np.array(hi,F); h=float(max(hi-lo))/res; n=np.ceil((hi-lo)/h).astype(int)+1
        B=8; nb=np.ceil(n/B).astype(int); n=nb*B; V=np.full(n,1.,F)
        bi=np.stack(np.meshgrid(*[np.arange(x) for x in nb],indexing='ij'),-1).reshape(-1,3)
        cen=lo+(bi*B+(B-1)/2)*h; dc=s.dist(cen.astype(F)); R=h*B*.87+.02+(.08 if s.disp is not None else 0)
        act=np.abs(dc)<R*1.6; sub=np.stack(np.meshgrid(*[np.arange(B)]*3,indexing='ij'),-1).reshape(-1,3)
        for idx in np.where(~act)[0]:
            i,j,k=bi[idx]*B; V[i:i+B,j:j+B,k:k+B]=np.sign(dc[idx])
        A=np.where(act)[0]
        for c in range(0,len(A),1500):
            ids=A[c:c+1500]; pts=(lo+((bi[ids]*B)[:,None,:]+sub[None])*h).reshape(-1,3).astype(F); dd=s.dist(pts).reshape(len(ids),B,B,B)
            for m,idx in enumerate(ids):
                i,j,k=bi[idx]*B; V[i:i+B,j:j+B,k:k+B]=dd[m]
        v,f,_,_=measure.marching_cubes(V,0,spacing=(h,h,h)); v=(v+lo).astype(F); f=f[:,::-1]
        if len(f)>target: v,f=fast_simplification.simplify(v,f.astype(np.int32),target_count=target,agg=4)
        v=v.astype(F)
        for _ in range(2): g=s.grad(v); v=v-g*np.clip(s.dist(v),-h,h)[:,None]
        nrm=s.grad(v,1.5e-3); fn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]])
        if (np.sum(fn*nrm[f[:,0]],1)>0).mean()<.5: f=f[:,::-1]
        fn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]); f=f[np.linalg.norm(fn,axis=1)>1e-12]
        col,W=s.attrs(v)
        if s.paint: col=s.paint(v,nrm,col)
        nrm=np.nan_to_num(nrm); a=s.ao(v,nrm,ao,aoR or float(max(hi-lo))*.35,floor)
        print(f'{s.name}: v={len(v)} f={len(f)} bones={len(s.bones)}',flush=True)
        return dict(name=s.name,v=v,n=nrm,f=f,c=np.clip(col,0,1),ao=a,W=W,bones=s.bones,pivots=s.pivots,parent=s.parent,marks=s.marks)
    def ao(s,v,n,N,R,floor):
        rng=np.random.default_rng(1); acc=np.zeros(len(v),F)
        i=np.arange(N)+.5; ph=i*2.399963; r=np.sqrt(i/N); z=np.sqrt(1-i/N)
        t=np.where(np.abs(n[:,:1])>.8,np.array([[0,1,0]],F),np.array([[1,0,0]],F)); t=np.cross(n,t); t/=np.linalg.norm(t,axis=1,keepdims=True)+1e-9; b=np.cross(n,t)
        for q in range(N):
            d=(r[q]*np.cos(ph[q]))*t+(r[q]*np.sin(ph[q]))*b+z[q]*n; d=d.astype(F); vis=np.ones(len(v),F)
            for st in np.geomspace(R*.04,R,7):
                p=(v+n*R*.008+d*st).astype(F); dd=s.dist(p)
                if floor is not None: dd=np.minimum(dd,p[:,1]-floor)
                vis=np.minimum(vis,np.clip(dd/(st*.28)+.35,0,1))
            acc+=vis
        return acc/N

def pack(models, path):
    head=[]; blob=bytearray()
    def put(a):
        while len(blob)%4: blob.append(0)
        o=len(blob); blob.extend(a.tobytes()); return o
    for m in models:
        v=m['v']; lo=v.min(0); hi=v.max(0); sc=(hi-lo)/2+1e-9; ce=(hi+lo)/2
        q=np.round((v-ce)/sc*32767).astype(np.int16); q=np.hstack([q,np.zeros((len(v),1),np.int16)])
        n=np.hstack([np.round(m['n']*127).astype(np.int8),np.zeros((len(v),1),np.int8)])
        c=np.round(np.hstack([m['c'],m['ao'][:,None]])*255).astype(np.uint8)
        e=dict(name=m['name'],nv=len(v),ni=int(m['f'].size),ce=[round(float(x),5) for x in ce],sc=[round(float(x),5) for x in sc],p=put(q),n=put(n),c=put(c))
        idx=m['f'].reshape(-1); e['i32']=bool(len(v)>65535); e['i']=put(idx.astype(np.uint32 if e['i32'] else np.uint16))
        if len(m['bones'])>1:
            W=m['W']; o=np.argsort(-W,1)[:,:4]; w=np.take_along_axis(W,o,1)
            if w.shape[1]<4: pad=4-w.shape[1]; w=np.hstack([w,np.zeros((len(w),pad),F)]); o=np.hstack([o,np.zeros((len(o),pad),int)])
            w=w/w.sum(1,keepdims=True); wq=np.round(w*255).astype(int); wq[:,0]+=255-wq.sum(1)
            e['si']=put(o.astype(np.uint8)); e['sw']=put(wq.astype(np.uint8))
            e['bones']=[[b,(m['bones'].index(m['parent'][b]) if m['parent'][b] else -1),[round(float(x),4) for x in m['pivots'][b]]] for b in m['bones']]
        if m['marks']: e['marks']=m['marks']
        head.append(e)
    open(path+'.json','w').write(json.dumps(head,separators=(',',':'))); open(path+'.bin','wb').write(blob); print(path,len(blob)//1024,'KB')
