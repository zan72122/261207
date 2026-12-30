"""world.pkl -> bake input, and bake output -> assets/world.bin(.gz) + lmA/lmB.
pack_world.py prep <workdir> [--atlas 2048]
pack_world.py pack <workdir> [--out DIR] [--lmdiv 1|2|4|8]     lmdiv re-packs the finished light map at a lower density (for METHOD.md)
pack_world.py view <workdir>                                    tone-maps the baker's preview renders"""
import numpy as np, sys, os, math, pickle, json, gzip, time
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from geo import MEAN, TS, norm
import meshpack
from PIL import Image
HERE=os.path.dirname(os.path.abspath(__file__)); arg=lambda k,d:sys.argv[sys.argv.index(k)+1] if k in sys.argv else d
CMD,WD=sys.argv[1],sys.argv[2]; BD=WD+'/dev/bake'; IN=BD+'/in'; OUT=BD+'/out'; os.makedirs(IN,exist_ok=True); os.makedirs(OUT,exist_ok=True)
NG=20; MEAN=np.array(MEAN); PR=(-40.,-30.,.5,.5,232,156)
def wr(n,a,t): np.ascontiguousarray(np.asarray(a),dtype=t).tofile(IN+'/'+n)
def region(c):
    x,y,z=c
    if x<-50 and z>-13 : return 'bg_headw'
    if x>76: return 'bg_heade' if z>-30 else 'bg_east'
    if x>42 and z>12: return 'island'
    if z>6.6: return 'pier_w' if x<5 else 'pier_e'
    if x<-1.0: return 'quay_w' if z>-14.6 and x>-40 else 'bg_west'
    if z<-30.2: return 'bg_east'
    if z<-14.32 : return 'upper' if x<37 else 'bg_east'
    if x>37: return 'bg_east'
    return 'quay_e' if x>22.4 else 'plaza'
NEAR=('quay_w','pier_w','plaza','quay_e','upper','pier_e','island')
# ------------------------------------------------------------ light-map layout (texel centres sit on the patch border)
def skyline(sz,A):
    sk=[(0,0,A)]; pos=[None]*len(sz)
    for k in sorted(range(len(sz)),key=lambda i:(-sz[i][1],-sz[i][0])):
        w,h=sz[k]; best=None
        for i in range(len(sk)):
            x=sk[i][0]
            if x+w>A: break
            y=0;r=w;j=i;waste=0
            while r>0: y=max(y,sk[j][1]); r-=sk[j][2]; j+=1
            if y+h>A: continue
            r=w;j=i
            while r>0: q=min(r,sk[j][2]); waste+=q*(y-sk[j][1]); r-=sk[j][2]; j+=1
            s=(y+h,waste,x)
            if best is None or s<best[0]: best=(s,x,y)
        if best is None: return None
        _,x,y=best; pos[k]=(x,y); ns=[]
        for a,b,c in sk:
            if a+c<=x or a>=x+w: ns.append((a,b,c)); continue
            if a<x: ns.append((a,b,x-a))
            if a+c>x+w: ns.append((x+w,b,a+c-x-w))
        ns.append((x,y+h,w)); ns.sort(); sk=[]
        for s in ns:
            if sk and sk[-1][1]==s[1]: sk[-1]=(sk[-1][0],s[1],sk[-1][2]+s[2])
            else: sk.append(s)
    return pos
def layout(L,A,gut=2,floor_k=1.6,wall_k=2.1):
    def at(s):
        out=[]
        for p in L:
            d=p['dens']*(floor_k if p['floor'] else wall_k)*s; a,b=max(2,round(p['w']*d)+1),max(2,round(p['h']*d)+1); out.append((a,b,0) if a>=b else (b,a,1))
        return out
    lo,hi,best=.05,2.,None
    for _ in range(13):
        s=(lo+hi)/2; z=at(s); pos=skyline([(a+2*gut,b+2*gut) for a,b,_ in z],A) if sum((a+4)*(b+4) for a,b,_ in z)<A*A else None
        if pos is None: hi=s
        else: lo=s; best=(s,z,pos)
    s,z,pos=best
    for p,(a,b,r),(x,y) in zip(L,z,pos): p.update(nx=a,ny=b,rot=r,ax=x+gut,ay=y+gut)
    fill=sum(a*b for a,b,_ in z)/A/A; print('atlas',A,'scale %.3f floor %.1f px/m, fill %.2f'%(s,24*floor_k*s,fill)); return s
def lmuv(p,q):
    u,v=q[:,0]/p['w']*1.,q[:,1]/p['h']; a,b=(v,u) if p['rot'] else (u,v); return np.stack([p['ax']+a*(p['nx']-1)+.5,p['ay']+b*(p['ny']-1)+.5],1)
# ------------------------------------------------------------ patches
def rect(p): return len(p['q'])==4 and abs(np.ptp(p['q'][:,0])-p['w'])<1e-6 and abs(np.ptp(p['q'][:,1])-p['h'])<1e-6 and len(set(map(tuple,np.round(p['q'],4))))==4 and len(p['f'])==2
def patches(W):
    lp=np.array([l[0] for l in W['LAMPS']]);pw=np.array([l[1] for l in W['LAMPS']],float);lg=np.array([int(l[2]) for l in W['LAMPS']]);lr=np.array([l[3] for l in W['LAMPS']],float);ld=np.array([l[4] for l in W['LAMPS']],float)
    def drop(p):
        a,b=np.meshgrid(np.linspace(0,1,9),np.linspace(0,1,9)); P=p['o']+a.ravel()[:,None]*p['w']*p['eu']+b.ravel()[:,None]*p['h']*p['ev']; v=lp[None]-P[:,None]; d=np.linalg.norm(v,axis=2); c=np.clip((v@p['n'])/d,0,1); w=np.clip(1-(d/lr)**4,0,1)**2
        dc=np.where(np.abs(ld).sum(1)>.5,np.clip(-(v*ld).sum(2)/d,0,1),1); e=pw*c*w/(d*d+.25)*dc; E=np.stack([e[:,lg==g].sum(1) for g in range(NG)],1); s=E.mean(0)+.3*E.max(0); k=np.argsort(-s)[3:]; return E[:,k].sum(1).max()
    out=[]
    def put(p,lv=0):
        p['floor']=p['n'][1]>.9; d=drop(p); p['drop0']=d; r=rect(p)
        if r and d>.02 and max(p['w'],p['h'])>2.6 and lv<4:
            uv0=p['uv'][np.argmin(p['q'].sum(1))]; ts=TS[p['lay']]; ax=0 if p['w']>=p['h'] else 1
            for k in(0,1):
                c=dict(p); L=p['w'] if ax==0 else p['h']; off=np.array([L/2*k,0]) if ax==0 else np.array([0,L/2*k]); c['o']=p['o']+off[0]*p['eu']+off[1]*p['ev']; c['w' if ax==0 else 'h']=L/2; c['q']=np.array([(0,0),(c['w'],0),(c['w'],c['h']),(0,c['h'])],float); c['f']=np.array([(0,1,2),(0,2,3)]); c['uv']=uv0+(c['q']+off)/ts; put(c,lv+1)
        else: p=dict(p); p['rect']=r; out.append(p)
    for p in W['LM']: put(dict(p))
    # corners of neighbouring floor cells are inserted into the edges, so no cell has a T-junction
    cor=np.concatenate([p['o']+p['q'][:,:1]*p['eu']+p['q'][:,1:]*p['ev'] for p in out if p['floor'] and p['rect']]); add=0
    for p in out:
        if not(p['floor'] and p['rect']): continue
        d=cor-p['o']; m=np.abs(d@p['n'])<1e-3; u,v=(d@p['eu'])[m],(d@p['ev'])[m]; w,h=p['w'],p['h']; e=1e-3; pts=[]
        for a,b in zip(u,v):
            if -e<a<w+e and -e<b<h+e and (min(abs(a),abs(a-w))<e or min(abs(b),abs(b-h))<e): pts.append((round(min(max(a,0),w),4) if min(abs(a),abs(a-w))>e else (0. if abs(a)<e else w),round(min(max(b,0),h),4) if min(abs(b),abs(b-h))>e else (0. if abs(b)<e else h)))
        pts=sorted(set(pts),key=lambda t:math.atan2(t[1]/h-.5,t[0]/w-.5))
        if len(pts)>4: uv0=p['uv'][np.argmin(p['q'].sum(1))]; q=np.array([(w/2,h/2)]+pts); n=len(pts); p['q']=q; p['f']=np.array([(0,1+i,1+(i+1)%n) for i in range(n)]); p['uv']=uv0+q/TS[p['lay']]; add+=1
    print('patches',len(W['LM']),'->',len(out),'| cells with stitched edges',add,'| max unshadowed dropped E %.3f'%max(p['drop0'] for p in out)); return out
def wind(P,N,F):
    fn=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]]); s=(fn*(N[F[:,0]]+N[F[:,1]]+N[F[:,2]])).sum(1)<0; F=F.copy(); F[s]=F[s][:,::-1]; return F[np.linalg.norm(fn,axis=1)>2e-8]
def ground():
    x0,z0,dx,dz,nx,nz=PR; X,Z=np.meshgrid(x0+(np.arange(nx)+.5)*dx,z0+(np.arange(nz)+.5)*dz); return X,Z
def heights(W):
    X,Z=ground(); H=np.zeros_like(X); q=lambda a,b,c,d:(X>=a)&(X<=c)&(Z>=b)&(Z<=d)
    H[q(-40,-40,-5,6)]=1.2; H[q(-1,-14.3,36,6)]=1.2; H[q(-1,-40,36,-14.3)]=4.4
    r=np.hypot(X-58,Z-32); H=np.where(r<11,np.interp(r,[0,6.4,8.5,11],[2.55,2.55,1.7,.1]),H)
    for w in W['WALK']:
        a,b,c,d,y0,y1,k=w; m=q(a-.4,b-.4,c+.4,d+.4); t=np.clip((Z-b)/(d-b),0,1) if k=='z' else np.clip((X-a)/(c-a),0,1) if k=='x' else 0*X; h=y0+(y1-y0)*t; new=m&(q(a,b,c,d)|(H<h-.2)); H[new]=h[new]
    return H
if CMD=='prep':
    A=int(arg('--atlas',2048)); W=pickle.load(open(WD+'/world.pkl','rb')); S,L,B=W['ST'],W['LF'],W['BU']; P=patches(W); s=layout(P,A); sf=S['F']=wind(S['P'],S['N'],S['F'])
    alb=lambda a:np.minimum(MEAN[a['C'][:,3].astype(int)][:,None]*a['C'][:,:3],.9)
    wr('atlas.i32',[A],np.int32); wr('stP.f32',S['P'],np.float32); wr('stN.f32',S['N'],np.float32); wr('stA.f32',alb(S),np.float32); wr('stF.i32',sf,np.int32); wr('stO.i32',S['O'],np.int32)
    wr('lfP.f32',L['P'],np.float32); wr('lfN.f32',L['N'],np.float32); wr('lfA.f32',alb(L),np.float32); wr('lfF.i32',L['F'],np.int32); wr('lfO.i32',L['O'],np.int32)
    for k,n in(('c','glC'),('u','glU'),('v','glV')): wr(n+'.f32',np.array([g[k] for g in W['GL']]),np.float32)
    wr('buP.f32',B['P'],np.float32); wr('buF.i32',B['F'],np.int32); wr('lamps.f32',[[*l[0],*l[4],l[1],l[3],l[2]] for l in W['LAMPS']],np.float32)
    T=[];TI=[];PF=[];PI=[]
    for i,p in enumerate(P):
        X=p['o']+p['q'][:,:1]*p['eu']+p['q'][:,1:]*p['ev']; f=wind(X,np.tile(p['n'],(len(X),1)),p['f']); p['f']=f; T.append(X[f].reshape(-1,3)); TI+=[i]*len(f)
        a,b=(p['ev']*p['h'],p['eu']*p['w']) if p['rot'] else (p['eu']*p['w'],p['ev']*p['h']); PF.append(np.concatenate([p['o'],a/(p['nx']-1),b/(p['ny']-1),p['n'],np.minimum(MEAN[p['lay']]*p['tint'],.9)])); PI.append([p['nx'],p['ny'],p['ax'],p['ay'],int(p['floor']),int(not p['rect'])])
    wr('lmT.f32',np.concatenate(T),np.float32); wr('lmTI.i32',TI,np.int32); wr('lmF.f32',PF,np.float32); wr('lmI.i32',PI,np.int32); wr('probeH.f32',heights(W),np.float32); wr('probeR.f32',PR,np.float32)
    wr('cams.f32',[-20,2.7,30.5,-19.5,3.4,0,52, 13.5,3.0,5.2,13.0,3.6,-14,62, 6.5,6.1,-17.6,17,2.2,6,60, 46.0,3.4,25.5,60,6.0,33.5,58, -22.5,2.6,3.5,-27,3.4,-6,62, 3.0,2.8,-3.0,20,2.4,-9,62],np.float32)
    q=np.random.default_rng(1); E=[]
    for a,b,c,d,y0,y1,k in W['WALK']:
        for _ in range(max(3,int((c-a)*(d-b)/6))):
            x,z=q.uniform(a+.3,max(c-.3,a+.31)),q.uniform(b+.3,max(d-.3,b+.31)); t=(z-b)/(d-b) if k=='z' else (x-a)/(c-a) if k=='x' else 0; E.append((x,y0+(y1-y0)*t+q.uniform(1.2,3.0),z))
    wr('eyes.f32',E,np.float32)
    pickle.dump(dict(P=P,atlas=A,scale=s),open(BD+'/patches.pkl','wb'))
# ------------------------------------------------------------ pack
def quant(P,sc): o=np.round((P.min(0)+P.max(0))/2); q=np.round((P-o)/sc); assert np.abs(q).max()<32767,('range',P.min(0),P.max(0)); return q.astype(np.int16),o
def n8(N): return np.concatenate([np.round(N*127),np.zeros((len(N),1))],1).astype(np.int8)
def c8(C): return np.concatenate([np.round(np.sqrt(np.clip(C[:,:3]/4,0,1))*255),np.full((len(C),1),255)],1).astype(np.uint8)
def u16(uv): q=np.round(uv*2048); assert np.abs(q).max()<32767,np.abs(uv).max(); return q.astype(np.int16)
def weld(at,F):
    n=len(at['position']); raw=np.concatenate([np.ascontiguousarray(a).view(np.uint8).reshape(n,-1) for a in at.values()],1); v=raw.view(np.dtype((np.void,raw.shape[1]))).ravel(); _,first,inv=np.unique(v,return_index=True,return_inverse=True); F=first[inv.ravel()][F]
    F=F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2])]; p=np.asarray(at['position'])[:,:3].astype(np.float64); F=F[np.linalg.norm(np.cross(p[F[:,1]]-p[F[:,0]],p[F[:,2]]-p[F[:,0]]),axis=1)>0]
    used=np.full(n,-1); fl=F.ravel(); u,i=np.unique(fl,return_index=True); order=u[np.argsort(i)]; used[order]=np.arange(len(order)); return {k:a[order] for k,a in at.items()},used[F]
def tent(n,m):
    t=np.arange(m)*(n-1)/(m-1); w=max(1.,(n-1)/(m-1)); a=np.clip(1-np.abs(np.arange(n)[None]-t[:,None])/w,0,None); return a/a.sum(1,keepdims=True)
def main_pack():
    out=arg('--out',HERE+'/../assets'); os.makedirs(out,exist_ok=True); div=int(arg('--lmdiv',1)); W=pickle.load(open(WD+'/world.pkl','rb')); K=pickle.load(open(BD+'/patches.pkl','rb')); P,A=K['P'],K['atlas']; rd=lambda n,t,s=(-1,):np.fromfile(OUT+'/'+n,t).reshape(s); t0=time.time()
    IA,IB=rd('A.u8',np.uint8,(A,A,3)),rd('B.u8',np.uint8,(A,A,3)); pG=rd('pG.i32',np.int32,(-1,3)); scale=K['scale']
    if div>1:
        old=[dict(p) for p in P]; A2=A//div; scale=layout(P,A2,1); NA=np.zeros((A2,A2,3),np.uint8); NB=NA.copy()
        for o,p in zip(old,P):
            for s,d in((IA,NA),(IB,NB)):
                a=s[o['ay']:o['ay']+o['ny'],o['ax']:o['ax']+o['nx']].astype(float); a=np.transpose(a,(1,0,2)) if o['rot']!=p['rot'] else a; b=np.einsum('ij,jkc,lk->ilc',tent(a.shape[0],p['ny']),a,tent(a.shape[1],p['nx']),optimize=True); d[p['ay']-1:p['ay']+p['ny']+1,p['ax']-1:p['ax']+p['nx']+1]=np.round(np.pad(b,((1,1),(1,1),(0,0)),'edge'))
        IA,IB,A=NA,NB,A2
    qt=[[max(1,round(v*q)) for v in [16,11,10,16,24,40,51,61,12,12,14,19,26,58,60,55,14,13,16,24,40,57,69,56,14,17,22,29,51,87,80,62,18,22,37,56,68,109,103,77,24,35,55,64,81,104,113,92,49,64,78,87,103,121,120,101,72,92,95,98,112,100,103,99]] for q in(.16,.16)]
    for n,I in(('lmA',IA),('lmB',IB)): Image.fromarray(I).save(f'{out}/{n}.jpg',qtables=qt,subsampling=0,optimize=True)
    S,L,B=W['ST'],W['LF'],W['BU']; F=wind(S['P'],S['N'],S['F']); meshes=[]; stat={}; no=int(S['O'].max())+1
    cen=np.stack([(np.bincount(S['O'],S['P'][:,k],no)/np.maximum(np.bincount(S['O'],minlength=no),1)) for k in range(3)],1); oreg=np.array([region(c) for c in cen]); oG=rd('oG.i32',np.int32,(-1,3)); vA,vB=rd('stA.u8',np.uint8,(-1,4)),rd('stB.u8',np.uint8,(-1,4)); preg=np.array([region(p['o']+p['eu']*p['w']/2+p['ev']*p['h']/2) for p in P])
    lo=int(L['O'].max())+1; lc=np.stack([np.bincount(L['O'],L['P'][:,k],lo)/np.maximum(np.bincount(L['O'],minlength=lo),1) for k in range(3)],1); lreg=np.array([region(c) for c in lc]); lG=rd('lG.i32',np.int32,(-1,3)); fA,fB=rd('lfA.u8',np.uint8,(-1,4)),rd('lfB.u8',np.uint8,(-1,4))
    regs=sorted(set(oreg)|set(preg)); fr=oreg[S['O'][F[:,0]]]
    for r in regs:
        sc=.001 if r in NEAR else .002; stat[r]={}
        k=[i for i in range(len(P)) if preg[i]==r]
        if k:
            X=[];U=[];C=[];N=[];G=[];M=[];I=[];b=0
            for i in k:
                p=P[i]; q=p['q']; x=p['o']+q[:,:1]*p['eu']+q[:,1:]*p['ev']; X.append(x); uv=p['uv']-np.round((p['uv'].min(0)+p['uv'].max(0))/2); U.append(uv); n=len(q); C.append(np.tile(np.append(p['tint'],p['lay']),(n,1))); N.append(np.tile(p['n'],(n,1))); G.append(np.tile([*pG[i],0],(n,1))); M.append(lmuv(p,q)/A); I.append(p['f']+b); b+=n
            X,C=np.concatenate(X),np.concatenate(C); q,o=quant(X,sc); at=dict(position=np.column_stack([q,C[:,3].astype(np.int16)]),normal8=n8(np.concatenate(N)),uv=u16(np.concatenate(U)),color8=c8(C),grp=np.concatenate(G).astype(np.uint8),lm=np.round(np.concatenate(M)*65535).astype(np.uint16)); at,I=weld(at,np.concatenate(I))
            meshes.append(dict(name='lm_'+r,attrs=at,index=I,extra=dict(org=o.tolist(),scale=sc,min=X.min(0).round(3).tolist(),max=X.max(0).round(3).tolist(),region=r))); stat[r]['lm']=[len(at['uv']),len(I)]
        f=F[fr==r]
        if len(f):
            u,inv=np.unique(f,return_inverse=True); f=inv.reshape(-1,3); X=S['P'][u]; q,o=quant(X,sc); C=S['C'][u]; flag=np.where(S['X'][u,0]>.5,S['X'][u,1]+1,0); uv=S['UV'][u].copy(); ob=S['O'][u]
            c0=np.full((no,2),1e9);c1=-c0; np.minimum.at(c0,ob,uv); np.maximum.at(c1,ob,uv); uv-=np.round((c0+c1)/2)[ob]
            at=dict(position=np.column_stack([q,C[:,3].astype(np.int16)]),normal8=n8(S['N'][u]),uv=u16(uv),color8=c8(C),grp=np.column_stack([oG[ob],flag]).astype(np.uint8),bakeA=vA[u],bakeB=vB[u]); at,I=weld(at,f)
            meshes.append(dict(name='vl_'+r,attrs=at,index=I,extra=dict(org=o.tolist(),scale=sc,min=X.min(0).round(3).tolist(),max=X.max(0).round(3).tolist(),region=r))); stat[r]['vl']=[len(at['uv']),len(I)]
        m=lreg[L['O']]==r
        if m.any():
            idx=np.full(len(m),-1); idx[m]=np.arange(m.sum()); f=L['F'][m[L['F'][:,0]]]; X=L['P'][m]; at=dict(position=X.astype(np.float32),normal8=n8(L['N'][m]),uv=u16(L['UV'][m]),color8=c8(L['C'][m]),sway=L['X'][m][:,0].astype(np.float32),grp=np.column_stack([lG[L['O'][m]],0*L['O'][m]]).astype(np.uint8),bakeA=fA[m],bakeB=fB[m])
            meshes.append(dict(name='leaf_'+r,attrs=at,index=idx[f],extra=dict(min=X.min(0).round(3).tolist(),max=X.max(0).round(3).tolist(),region=r))); stat[r]['leaf']=[int(m.sum()),len(f)]
    g=W['GL']; c,u,v=[np.array([q[k] for q in g]) for k in('c','u','v')]; e=np.array([(-1,-1),(1,-1),(1,1),(-1,1)],float); X=(c[:,None]+e[None,:,:1]*u[:,None]+e[None,:,1:]*v[:,None]).reshape(-1,3); r4=lambda a:np.repeat(a,4,0); n=len(g); I=np.arange(n)[:,None]*4
    meshes.append(dict(name='glass',attrs=dict(position=X.astype(np.float32),normal8=n8(r4(norm(np.cross(u,v)))),uv=np.tile(e,(n,1)).astype(np.float32),gx=r4(np.array([(q['g'],q['seed'],q['w'],q['h']) for q in g])).astype(np.float32),order=r4(np.array([[q['order']] for q in g],float)).astype(np.float32),tan=r4(norm(u)).astype(np.float32)),index=np.concatenate([I+[0,1,2],I+[0,2,3]],1).reshape(-1,3)))
    bf=wind(B['P'],B['N'],B['F']); x=B['X'].copy(); x[:,3]=0; meshes.append(dict(name='bulb',attrs=dict(position=B['P'].astype(np.float32),normal8=n8(B['N']),gx=x.astype(np.float32)),index=bf))
    meshes.append(dict(name='probe',attrs=dict(rgba=rd('probe.u8',np.uint8,(-1,4))),index=None))
    fpx=[(p['nx']-1)/(p['h'] if p['rot'] else p['w']) for p in P if p['floor']]; wpx=[(p['nx']-1)/(p['h'] if p['rot'] else p['w']) for p in P if not p['floor']]
    ly=dict(size=A,files=['lmA.jpg','lmB.jpg'],A='r moon visibility (no N.L), g sqrt(sky irradiance, 1 = open sky, a bare vertical wall is about .5), b sqrt(moon bounce irradiance, moon E=1)',B='sqrt(E/6) of groups grp.xyz',floorPxPerM=[round(min(fpx),1),round(max(fpx),1)],wallPxPerM=[round(min(wpx),1),round(max(wpx),1)])
    meta=dict(probe=dict(mesh='probe',x0=PR[0],z0=PR[1],w=PR[4]*PR[2],h=PR[5]*PR[3],nx=PR[4],nz=PR[5],heights=[.3,1.,1.7]),lightmap=ly,uvScale=1/2048,color='tint = 4*c*c',regions=regs,near=list(NEAR),groups=W['G'])
    path=out+'/world.bin'; meshpack.save(path,meshes,meta,norm=('color8','normal8','lm','bakeA','bakeB')); raw=open(path,'rb').read(); gz=gzip.compress(raw,9,mtime=0); open(path+'.gz','wb').write(gz)
    vt=sum(len(m['attrs'].get('position',[])) for m in meshes); tt=sum(len(np.asarray(m['index']).reshape(-1,3)) for m in meshes if m.get('index') is not None); by=dict(world_bin=len(raw),world_bin_gz=len(gz),lmA=os.path.getsize(out+'/lmA.jpg'),lmB=os.path.getsize(out+'/lmB.jpg')); gpu=dict(vertex_index_buffers=len(raw),lightmaps_rgba8=2*A*A*4,probe_rgba8=PR[4]*PR[5]*4); gpu['total']=sum(gpu.values())
    st=json.load(open(OUT+'/stats.json')); pd=rd('pD.f32',np.float32,(-1,2)); fl=np.array([p['floor'] for p in P])
    info=dict(bake=st,lightmap=dict(size=A,floor_px_per_m=ly['floorPxPerM'],wall_px_per_m=ly['wallPxPerM'],patches=len(P),patches_source=len(W['LM'])),geometry=dict(vertices=vt,triangles=tt,objects=no,static_vertices_source=len(S['P']),static_triangles_source=len(S['F']),lamps=len(W['LAMPS']),windows=len(g)),files_bytes=by,gpu_bytes_estimate=gpu,folded_group_energy=dict(floor_max_E=round(float(pd[fl,0].max()),4),floor_mean_E=round(float(pd[fl,1].mean()),5)),meshes=stat)
    json.dump(info,open(out+'/bake.json','w'),indent=1); print('gz %.2fMB  A %.2fMB  B %.2fMB  verts %d tris %d draws %d  pack %.1fs'%(len(gz)/1e6,by['lmA']/1e6,by['lmB']/1e6,vt,tt,len(meshes)-1,time.time()-t0)); print({k:v for k,v in stat.items()}); print('folded',info['folded_group_energy'])
if CMD=='pack': main_pack()
def view():
    for i,n in enumerate(('1_pier','2_plaza','3_upper','4_island','5_west','6_plaza_w')):
        f=OUT+f'/prev{i}.f32'
        if not os.path.exists(f): continue
        c=np.fromfile(f,np.float32).reshape(500,800,3)*float(arg('--exp',1.9)); c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14); Image.fromarray((np.clip(c,0,1)**(1/2.2)*255).astype(np.uint8)).save(BD+f'/{n}.png')
    for n in('A','B'):
        a=np.fromfile(OUT+f'/{n}.u8',np.uint8); s=int(round((len(a)/3)**.5)); Image.fromarray(a.reshape(s,s,3)).resize((1024,1024),Image.BOX).save(BD+f'/lm{n}_small.png')
if CMD=='view': view()
