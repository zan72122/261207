"""人体の土台：CC0 の基準人体（MakeHuman/MPFB2）を寸法の出発点に、顔立ちの台本・姿勢・細分を行う。
読み込みと二骨の逆運動学は第1ラウンド（opus56-methodtest/free）の仕組みを下敷きに書き直した。"""
import gzip,json; from kit import *
W=os.path.join(BODY,'mpfb2'); FU=os.path.join(BODY,'faceunits01/targets/faceunits')
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1))
def base():
    f=C_+'/base.npz'
    if not os.path.exists(f):
        V,VT,F,FT,Gr,g=[],[],[],[],[],''
        for l in open(W+'/3dobjs/base.obj'):
            if l[:2]=='v ': V.append([float(x) for x in l.split()[1:4]])
            elif l[:3]=='vt ': VT.append([float(x) for x in l.split()[1:3]])
            elif l[:2]=='g ': g=l.split()[1]
            elif l[:2]=='f ': q=[x.split('/') for x in l.split()[1:5]]; F.append([int(x[0])-1 for x in q]); FT.append([int(x[1])-1 for x in q]); Gr.append(g)
        V,VT,F,FT,Gr=map(np.array,(V,VT,F,FT,Gr)); m=Gr=='body'; from PIL import Image; reg=[]
        for n in ('lips','eyelids','ears','fingernails','inside-mouth'): # 部位は頂点の重みとしてだけ取り出す
            im=np.asarray(Image.open(W+f'/textures/mpfb_{n}.jpg').convert('L'),float)/255; h,w=im.shape; uv=VT[FT[m]]; s=im[np.clip(((1-uv[...,1])*h).astype(int),0,h-1),np.clip((uv[...,0]*w).astype(int),0,w-1)]; a=np.zeros(len(V)); c=np.zeros(len(V)); np.add.at(a,F[m],s); np.add.at(c,F[m],1); reg.append(a/np.maximum(c,1))
        np.savez(f,V=V,F=F,body=m,reg=np.stack(reg,1))
    d=np.load(f); return d['V'].copy(),d['F'],d['body'],d['reg']
_t={}
def target(p):
    if p not in _t:
        q=p if os.path.exists(p) else os.path.join(W,'targets',p+'.target.gz'); t=(gzip.open(q,'rt') if q.endswith('.gz') else open(q)).read().split('\n'); r=[l.split() for l in t if l and l[0]!='#']; _t[p]=(np.array([int(x[0]) for x in r],np.int64),np.array([[float(y) for y in x[1:4]] for x in r],float).reshape(-1,3))
    return _t[p]
def add(V,p,w):
    if w<0: p=p.replace('-incr','-TMP').replace('-decr','-incr').replace('-TMP','-decr') if 'cr' in p else p; w=-w
    if w: i,d=target(p); V[i]+=d*w
def unit(V,n,w):
    if w: i,d=target(os.path.join(FU,n+'.target')); V[i]+=d*w
_g=None
def grp(n):
    global _g
    if _g is None: _g=json.load(open(W+'/mesh_metadata/basemesh_vertex_groups.json'))
    return np.concatenate([np.arange(a,b+1) for a,b in _g[n]])
FACE={ # 顔立ちの台本。値を一つ変えれば一箇所だけ動く
 'eyes/@-eye-scale-incr':1.50,'eyes/@-eye-height2-incr':.42,'eyes/@-eye-height1-incr':.30,'eyes/@-eye-height3-incr':.42,'eyes/@-eye-corner1-up':.10,'eyes/@-eye-corner2-up':.16,'eyes/@-eye-eyefold-concave':.35,'eyes/@-eye-eyefold-up':.10,'eyes/@-eye-bag-decr':.6,'eyes/@-eye-trans-in':.10,
 'nose/nose-scale-horiz-decr':.62,'nose/nose-width3-decr':.34,'nose/nose-width2-decr':.30,'nose/nose-point-up':.26,'nose/nose-point-width-decr':.18,'nose/nose-volume-decr':.34,'nose/nose-scale-vert-decr':.20,'nose/nose-curve-concave':.16,'nose/nose-flaring-decr':.30,'nose/nose-hump-decr':.3,
 'mouth/mouth-upperlip-volume-incr':.04,'mouth/mouth-lowerlip-volume-decr':.12,'mouth/mouth-lowerlip-height-decr':.42,'mouth/mouth-upperlip-height-decr':.10,'mouth/mouth-trans-backward':.22,'mouth/mouth-cupidsbow-incr':.30,'mouth/mouth-scale-horiz-decr':.22,'mouth/mouth-angles-up':.50,'mouth/mouth-trans-up':.10,
 'chin/chin-width-decr':.62,'chin/chin-triangle':.12,'chin/chin-jaw-drop-decr':.22,'chin/chin-prominent-incr':.16,'chin/chin-height-decr':.08,'chin/chin-bones-decr':.30,
 'head/head-oval':.55,'head/head-scale-horiz-decr':.24,'head/head-fat-incr':.10,'head/head-age-decr':.10,
 'cheek/@-cheek-bones-incr':.22,'cheek/@-cheek-volume-incr':.08,'cheek/@-cheek-trans-up':.20,'cheek/@-cheek-inner-incr':.10,
 'eyebrows/eyebrows-trans-up':.18,'eyebrows/eyebrows-angle-up':.05,'eyebrows/eyebrows-trans-backward':.18,'forehead/forehead-trans-backward':.14,'forehead/forehead-scale-vert-decr':.30,
 'neck/neck-scale-horiz-decr':.26,'neck/neck-scale-depth-decr':.24,'neck/neck-scale-vert-incr':.06,'ears/@-ear-scale-decr':.35,'ears/@-ear-wing-decr':.45,
 'hands/@-hand-fingers-diameter-decr':.30,'hands/@-hand-fingers-length-incr':.34,'hands/@-hand-scale-decr':.04}
EXPR=dict(mouthSmileLeft=.43,mouthSmileRight=.39,cheekSquintLeft=.17,cheekSquintRight=.15,mouthDimpleLeft=.02,mouthDimpleRight=.02,mouthStretchLeft=.06,mouthStretchRight=.06,browInnerUp=.22,browOuterUpLeft=.12,browOuterUpRight=.12,eyeLookDownLeft=.40,eyeLookDownRight=.40,eyeBlinkLeft=.10,eyeBlinkRight=.10,eyeSquintLeft=.16,eyeSquintRight=.16,jawOpen=.012)
def shape(face=FACE,expr=EXPR):
    V,F,b,reg=base()
    for r,w in (('caucasian',.62),('asian',.38)): add(V,f'macrodetails/{r}-female-young',w)
    for k,w in (('averageweight',.5),('minweight',.5)): add(V,f'macrodetails/universal-female-young-averagemuscle-{k}',w); add(V,f'macrodetails/proportions/female-young-averagemuscle-{k}-idealproportions',w*.9)
    for k,w in face.items():
        for s in ('lr' if '@' in k else 'x'): add(V,k.replace('@',s),w)
    for k in ('nipple-point-decr','nipple-size-decr'): add(V,'breast/'+k,1.)
    for k,w in expr.items(): unit(V,k,w)
    V=V-np.array([0,V[:13380,1].min(),V[grp('joint-pelvis')].mean(0)[2]]); return V*.1
def rig(): return json.load(open(W+'/rigs/standard/rig.default.json')),json.load(open(W+'/rigs/standard/weights.default.json'))['weights']
def joints(V,B):
    def p(s):
        k=s['strategy']; return V[grp(s['cube_name'])].mean(0) if k=='CUBE' else V[s['vertex_index']] if k=='VERTEX' else V[s['vertex_indices']].mean(0)
    return {k:(p(b['head']),p(b['tail'])) for k,b in B.items()}
def align(a,b):
    a,b=nrm(a),nrm(b); v=np.cross(a,b); c=a@b
    if c<-.9999: return rot([1,0,0],180)
    K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]); return np.eye(3)+K+K@K/(1+c)
class Rig:
    """体の座標：+X 本人の左、+Y 上、+Z 前。root で世界へ置く。目標は世界座標で与える"""
    def __init__(s,V,root): s.V=V; s.B,s.w=rig(); s.J=joints(V,s.B); s.R={}; s.root=root; s.M={}
    def world(s,k):
        if not k: return s.root
        if k in s.M: return s.M[k]
        h=s.J[k][0]; r=s.R.get(k,np.eye(3)); L=np.eye(4); L[:3,:3]=r; L[:3,3]=h-r@h; s.M[k]=s.world(s.B[k]['parent'])@L; return s.M[k]
    def clear(s): s.M={}
    def set(s,k,r): s.R[k]=r; s.clear()
    def pos(s,k,e=0): return (s.world(k)@np.append(s.J[k][e],1))[:3]
    def limb(s,up,lo,end,target,pole,ut=.5):
        """二骨の逆運動学。up,lo は二分割骨の名、end は末端の骨"""
        S,E0,W0=s.J[up[0]][0],s.J[lo[0]][0],s.J[end][0]; P=s.world(s.B[up[0]]['parent']); Sw=(P@np.append(S,1))[:3]; T=np.asarray(target,float); la,lb=np.linalg.norm(E0-S),np.linalg.norm(W0-E0); d=T-Sw; D=np.linalg.norm(d); D2=min(D,(la+lb)*.997); d/=D; x=(la**2-lb**2+D2**2)/(2*D2); hh=np.sqrt(max(la**2-x**2,0)); q=np.asarray(pole,float); q=nrm(q-d*(q@d)); E=Sw+d*x+q*hh; T=Sw+d*D2
        Pr=P[:3,:3]; r0=align(E0-S,Pr.T@(E-Sw)); rn=nrm(r0@np.cross(E0-S,W0-E0)); wn=nrm(Pr.T@np.cross(E-Sw,T-E)); ax=nrm(Pr.T@(E-Sw)); tw=np.degrees(np.arctan2(np.cross(rn,wn)@ax,rn@wn)); s.set(up[0],rot(ax,tw*ut)@r0); Pq=s.world(up[0])[:3,:3]; s.set(up[1],rot(nrm(Pq.T@(E-Sw)),tw*(1-ut))); Pq=s.world(up[1])[:3,:3]; s.set(lo[0],align(W0-E0,Pq.T@(T-E))); return D/(la+lb),E,T
    def hand(s,sd,point,back,curl,spread,split=(.3,.5),cup=(0,0,0,0),thumb=(0,0,0)):
        lo=[f'lowerarm01.{sd}',f'lowerarm02.{sd}']; wr=f'wrist.{sd}'; J=s.J; Wr=J[wr][0]; f0=nrm(J[f'finger3-1.{sd}'][0]-Wr); n0=nrm(np.cross(J[f'finger2-1.{sd}'][0]-Wr,J[f'finger5-1.{sd}'][0]-Wr))*(1 if sd=='L' else -1); fr=lambda f,n:np.stack([nrm(f),nrm(np.cross(n,f)),nrm(np.cross(f,np.cross(n,f)))],1); Hw=fr(np.asarray(point,float),np.asarray(back,float))@fr(f0,n0).T
        loc=s.world(lo[0])[:3,:3].T@Hw; ax=nrm(Wr-J[lo[0]][0]); q=np.array([loc[2,1]-loc[1,2],loc[0,2]-loc[2,0],loc[1,0]-loc[0,1]]); w=np.sqrt(max(1+np.trace(loc),1e-9)); tw=2*np.degrees(np.arctan2(q@ax/w/2,w/2)); tw=(tw+180)%360-180; s.set(lo[0],s.R[lo[0]]@rot(ax,tw*split[0])); s.set(lo[1],rot(ax,tw*split[1])); s.set(wr,s.world(lo[1])[:3,:3].T@Hw)
        for f in range(1,6):
            d0=nrm(J[f'finger{f}-3.{sd}'][1]-J[f'finger{f}-1.{sd}'][0]); fx=nrm(np.cross(n0,d0)) if f>1 else nrm(np.cross(n0*.35+nrm(J[f'finger2-1.{sd}'][0]-J[f'finger5-1.{sd}'][0])*.9,d0))
            for k in range(3): s.set(f'finger{f}-{k+1}.{sd}',rot(fx,curl[f-1][k])@(rot(n0,spread[f-1]*(1 if sd=='L' else -1)) if k==0 else np.eye(3))@(rot(f0,thumb[0]*(1 if sd=='L' else -1)) if f==1 and k==0 else np.eye(3)))
            if f>1 and cup[f-2]: s.set(f'metacarpal{f-1}.{sd}',rot(nrm(np.cross(n0,f0)),cup[f-2]))   # 掌をくぼませる
        return tw
    def skin(s):
        n=len(s.V); A=np.zeros((n,4,4)); sw=np.zeros(n)
        for k,l in s.w.items():
            if not l or k not in s.B: continue
            a=np.array(l); i=a[:,0].astype(int); np.add.at(A,i,a[:,1,None,None]*s.world(k)); np.add.at(sw,i,a[:,1])
        z=sw<1e-6; A[z]=s.root; sw[z]=1; A/=sw[:,None,None]; return np.einsum('nij,nj->ni',A[:,:3,:3],s.V)+A[:,:3,3],A
def compact(F,*att): u,inv=np.unique(F,return_inverse=True); return (inv.reshape(F.shape),u)+tuple(a[u] for a in att)
def catmull(X,F):
    n=len(X); m=len(F); fc=X[F].mean(1); E=np.stack([F,np.roll(F,-1,1)],2).reshape(-1,2); Es=np.sort(E,1); u,inv,cnt=np.unique(Es[:,0].astype(np.int64)*n+Es[:,1],return_inverse=True,return_counts=True); u=np.stack([u//n,u%n],1); ne=len(u); fi=np.repeat(np.arange(m),4); mid=(X[u[:,0]]+X[u[:,1]])/2; fs=np.zeros((ne,X.shape[1])); np.add.at(fs,inv,fc[fi]); ep=np.where((cnt==2)[:,None],(X[u[:,0]]+X[u[:,1]]+fs)/4,mid)
    val=np.maximum(np.bincount(F.ravel(),minlength=n),1)[:,None]; Q=np.zeros_like(X); np.add.at(Q,F.ravel(),np.repeat(fc,4,0)); R=np.zeros_like(X); ev=np.maximum(np.bincount(u.ravel(),minlength=n),1)[:,None]; np.add.at(R,u.ravel(),np.repeat(mid,2,0)); vp=(Q/val+2*R/ev+(val-3)*X)/val
    b=cnt==1; bv=np.zeros(n,bool); bv[u[b].ravel()]=True; bm=np.zeros_like(X); np.add.at(bm,u[b].ravel(),np.repeat(mid[b],2,0)); vp[bv]=(bm[bv]/2+X[bv])/2
    ei=inv.reshape(m,4)+n; ci=np.arange(m)+n+ne; pi=np.roll(ei,1,1); return np.concatenate([vp,ep,fc]),np.concatenate([np.stack([F[:,k],ei[:,k],ci,pi[:,k]],1) for k in range(4)])
def tris(F): return np.concatenate([F[:,[0,1,2]],F[:,[0,2,3]]])
def refine(X,I,want,it=7):
    """辺の長さが want を超える所だけ割る（割れ目なし）"""
    for _ in range(it):
        n=len(X); k=len(I); E=np.concatenate([I[:,[0,1]],I[:,[1,2]],I[:,[2,0]]]); lo=E.min(1).astype(np.int64); hi=E.max(1).astype(np.int64); u,inv=np.unique(lo*n+hi,return_inverse=True); a,b=u//n,u%n; s=np.linalg.norm(X[a,:3]-X[b,:3],axis=1)>want((X[a]+X[b])/2)
        if s.sum()<50: break
        nid=np.full(len(u),-1,np.int64); nid[s]=n+np.arange(s.sum()); X=np.concatenate([X,(X[a[s]]+X[b[s]])/2]); e=nid[inv]; e0,e1,e2=e[:k],e[k:2*k],e[2*k:]; c=(e0>=0)*1+2*(e1>=0)+4*(e2>=0); v0,v1,v2=I.T; out=[I[c==0]]; T=lambda m,*t:out.append(np.stack([x[m] for x in t],1))
        m=c==1;T(m,v0,e0,v2);T(m,e0,v1,v2);m=c==2;T(m,v1,e1,v0);T(m,e1,v2,v0);m=c==4;T(m,v2,e2,v1);T(m,e2,v0,v1)
        for q,(A,B,C,x,y) in {3:(v0,v1,v2,e0,e1),6:(v1,v2,v0,e1,e2),5:(v2,v0,v1,e2,e0)}.items(): m=c==q;T(m,x,B,y);T(m,A,x,y);T(m,A,y,C)
        m=c==7;T(m,v0,e0,e2);T(m,v1,e1,e0);T(m,v2,e2,e1);T(m,e0,e1,e2);I=np.concatenate(out)
    return X,I
def eyeball(V,s): e=V[grp(f'helper-{s}-eye')]; x=np.linalg.lstsq(np.c_[2*e,np.ones(len(e))],(e**2).sum(1),rcond=None)[0]; return x[:3],np.sqrt(x[3]+(x[:3]**2).sum())
if __name__=='__main__':
    # 顔立ちの下見：正面を向いた頭だけを粘土で
    V=shape(); _,F,b,reg=base(); F=F[b]; f,u,v,r=compact(F,V,reg); X=np.concatenate([v,r],1)
    for _ in range(3): X,f=catmull(X,f)
    c,R=eyeball(V,'l'); c2,_=eyeball(V,'r'); m=X[:,1]>c[1]-.20; k=m[f].all(1); f,u,X=compact(f[k],X); I=tris(f); N=vnormals(X[:,:3],I); lip=ss(.42,.6,X[:,3])[:,None]; col=oklch(.80,.062,42)*(1-lip)+oklch(.66,.11,18)*lip; E=(c+c2)/2; write_mesh('fc_head.msh',X[:,:3]-E,I,N,np.broadcast_to(col,(len(X),3)),np.zeros(len(X)))
    P=[];
    for q in (c,c2): p,i=sphere(R*.995,64,32); P.append((p+q-E,i))
    p,i=merge(P); write_mesh('fc_eye.msh',p,i,vnormals(p,i)); ir=[]
    for q in (c,c2): p,i=sphere(.0062,48,24); p=p*[1,1,.3]; ir.append((p+q-E+[0,-.0012,R*.94],i))
    p,i=merge(ir); write_mesh('fc_iris.msh',p,i,vnormals(p,i)); print('眼球',c,R)
    open(G+'/fc.txt','w').write("""mat skin skin rough=.42 vcol=1 lch=.99,.001,60 spec=.9
mat eye diff lch=.93,.01,80 rough=.12
mat iris diff lch=.42,.06,200 rough=.1
sun dir=-.55,.62,.75 lch=.96,.04,75 e=5.5 r=3
sky zen=.72,.06,250 hor=.86,.03,80 gnd=.60,.03,60 glow=.86,.03,74 i=1.0
mesh fc_head.msh skin
mesh fc_eye.msh eye
mesh fc_iris.msh iris
cam f eye=0,-.035,1.3 at=0,-.035,0 fov=12.5 w=520 h=640
cam q eye=-.75,-.02,1.06 at=0,-.035,-.01 fov=12.5 w=520 h=640
cam s eye=-1.3,-.035,.0 at=0,-.035,-.03 fov=12.5 w=520 h=640
""")
