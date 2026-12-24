"""ドレス: ボディス（素体の体表から張り出し＋平滑）・襟ぐりの縁飾り・パフ袖・腰のサッシュ・金糸の蔓・花びらの重ね・ネックレス・ティアラ・髪花・布の初期形"""
import sys,json,subprocess; sys.path.insert(0,'tools')
from mh import *; from clay_lib import tri,sphere; import pickle
from scipy.spatial import cKDTree
rng=np.random.default_rng(5); D=pickle.load(open('build/skin.pkl','rb')); bones=D['bones']; J=D['J']; Jt=D['Jt']; X=D['base']; q=D['baseQ']; Wm=D['baseW']; out={}
bi=bones.index; hd=bi('head')
def acc(): return dict(p=[],n=[],i=[],ji=[],jw=[],a=[],nv=0)
def put(m,p,n,f,ji,jw,a):
    k=len(p)
    if np.ndim(ji)==2 and len(ji)==1 and k>1: ji=np.repeat(ji,k,0); jw=np.repeat(jw,k,0)
    if np.ndim(ji)==0: ji=np.tile([ji,0,0,0],(k,1)); jw=np.tile([1.,0,0,0],(k,1))
    f=tri(f) if f.shape[1]==4 else f; c_f=(np.cross(p[f[:,1]]-p[f[:,0]],p[f[:,2]]-p[f[:,0]])*n[f].sum(1)).sum(1)<0; f=np.where(c_f[:,None],f[:,[0,2,1]],f)
    m['p'].append(p);m['n'].append(n);m['i'].append(tri(f)+m['nv'] if f.shape[1]==4 else f+m['nv']);m['ji'].append(ji);m['jw'].append(jw);m['a'].append(np.broadcast_to(a,(k,4)).copy());m['nv']+=k
def fin(m): return {k:np.vstack(m[k]) for k in ('p','n','i','ji','jw','a')}
def tnorm(p,t):
    n=np.zeros_like(p); fn=np.cross(p[t[:,1]]-p[t[:,0]],p[t[:,2]]-p[t[:,0]]); [np.add.at(n,t[:,k],fn) for k in range(3)]; return n/(np.linalg.norm(n,axis=1,keepdims=True)+1e-12)
def top4(w): j=np.argsort(-w,1)[:,:4]; v=np.take_along_axis(w,j,1); return j,v/v.sum(1,keepdims=True)
WY=J['spine_01'][1]+.075; print('waist y',WY)
armi=[k for k,b in enumerate(bones) if b.split('_')[0] in('upperarm','lowerarm','hand','thumb','index','middle','ring','pinky')]
arm=Wm[:,armi].sum(1); tq=q[(X[q].mean(1)[:,1]>WY-.12)&(X[q].mean(1)[:,1]<1.36)&(arm[q].mean(1)<.35)]
S1,Q1=cc_operator(tq,len(X)); u,Qb=compact(Q1,S1.shape[0]); S=S1[u]; B=S@X; WB=S@Wm
# コルセットの型: 各高さの断面を凸包で包み（布は凹みに沿わない）、縦に均した滑らかな胴
AX=np.array([0,-.004]); NT_,NY_=192,76; ys=np.linspace(WY-.06,1.30,NY_); ths=np.arange(NT_)/NT_*2*np.pi-np.pi; R=np.zeros((NY_,NT_))
from scipy.spatial import ConvexHull
for r,y in enumerate(ys):
    k=np.abs(B[:,1]-y)<.012; pt=B[k][:,[0,2]]-AX; h=pt[ConvexHull(pt).vertices]; h=np.vstack([h,h[:1]]); 
    for j,a_ in enumerate(ths):
        d=np.array([np.sin(a_),np.cos(a_)]); best=0
        for e in range(len(h)-1):
            p0,p1=h[e],h[e+1]; dn=d[0]*(p0[1]-p1[1])-d[1]*(p0[0]-p1[0]); 
            if abs(dn)<1e-12: continue
            t_=(p0[0]*(p0[1]-p1[1])-p0[1]*(p0[0]-p1[0]))/dn; w_=(d[0]*p0[1]-d[1]*p0[0])/dn
            if t_>0 and -1e-6<=w_<=1+1e-6: best=max(best,t_)
        R[r,j]=best
from scipy.ndimage import gaussian_filter1d as gf
fr=np.clip(np.cos(ths),0,1)**1.5
Rs=gf(gf(R,3.6,axis=0,mode='nearest'),2.2,axis=1,mode='wrap'); lin=Rs[14][None]+(Rs[-14]-Rs[14])[None]*np.linspace(0,1,NY_)[:,None]; bump=np.maximum(Rs-lin,0); Rs=Rs-bump*(.38*fr+.62*np.clip(-np.cos(ths)*1.25,0,1)**1.2)[None]  # 胸元は控えめでなめらかな一枚の曲面に
R2=np.maximum(Rs,0)+.0065; P=np.stack([AX[0]+np.sin(ths)[None]*R2,np.repeat(ys[:,None],NT_,1),AX[1]+np.cos(ths)[None]*R2],-1).reshape(-1,3); i=np.arange(NT_*NY_).reshape(NY_,NT_); Q=np.stack([i[:-1],np.roll(i,-1,1)[:-1],np.roll(i,-1,1)[1:],i[1:]],-1).reshape(-1,4)
d_,i_=cKDTree(B).query(P,k=6); w_=1/(d_+.004)**2; w_/=w_.sum(1,keepdims=True); W=(WB[i_]*w_[...,None]).sum(1); W[:,armi]=0; W/=W.sum(1,keepdims=True); t=tri(Q)
def neck(x,z):
    a_=np.abs(np.arctan2(x,z+.004)); return np.interp(a_,[0,.10,.30,.55,.85,1.25,1.6,2.2,2.7,np.pi],[1.214,1.221,1.243,1.247,1.243,1.240,1.238,1.228,1.220,1.217])
def clip(p,t,attrs,f):
    p=list(p); at=[list(a) for a in attrs]; f=list(f); cut={}; o=[]
    def cp(a,b):
        k=(min(a,b),max(a,b))
        if k not in cut:
            s=f[a]/(f[a]-f[b]); cut[k]=len(p); p.append(p[a]+(p[b]-p[a])*s); [x.append(x[a]+(x[b]-x[a])*s) for x in at]; f.append(0.)
        return cut[k]
    bd=[]
    for T in t:
        s=[f[v]>0 for v in T]; k=sum(s)
        if k==3: o.append(T)
        elif k==1: i=s.index(True); a,b,c_=T[i],T[(i+1)%3],T[(i+2)%3]; x,y=cp(a,b),cp(a,c_); o.append([a,x,y]); bd.append((x,y))
        elif k==2: i=s.index(False); a,b,c_=T[i],T[(i+1)%3],T[(i+2)%3]; x,y=cp(a,b),cp(a,c_); o+= [[x,b,c_],[x,c_,y]]; bd.append((y,x))
    return np.array(p),np.array(o),[np.array(x) for x in at],bd
def loops(bd):
    nx=dict(bd); L=[]
    while nx:
        a=next(iter(nx)); l=[a]; b=nx.pop(a)
        while b in nx: l.append(b); b=nx.pop(b)
        l.append(b); L.append(l)
    return sorted(L,key=lambda l:-len(l))
p,t1,(w1,),bd=clip(P,t,[W],neck(P[:,0],P[:,2])-P[:,1]); p2,t2,(w2,),bd2=clip(p,t1,[w1],p[:,1]-(WY-.052))
us=np.unique(t2); mp=-np.ones(len(p2),int); mp[us]=np.arange(len(us)); bp=p2[us]; bt=mp[t2]; bn=tnorm(bp,bt); ji,jw=top4(w2[us]); m=acc(); th=np.arctan2(bp[:,0],bp[:,2]); put(m,bp,bn,bt,ji,jw,np.column_stack([(th+np.pi)/2/np.pi,(bp[:,1]-WY)/.36,np.zeros(len(bp)),np.zeros(len(bp))])); out['bodice']=fin(m); print('bodice',len(bp))
Y_=D['Y']; aw=(np.isin(D['ji'],armi)*D['jw']).sum(1); cov=(aw<.5)&(Y_[:,1]<neck(Y_[:,0],Y_[:,2])-.012); dq=D['quads']; vis=~cov[dq].all(1); DV=dict(D); DV['quads']=dq[vis]; pickle.dump(DV,open('build/skin_vis.pkl','wb')); print('visible skin quads',vis.sum(),'/',len(dq))
G=acc(); F=acc() # G: 金・宝石  F: 布の小物（袖・サッシュ・花）
def frame(path,ref=None,closed=False):
    t=np.gradient(path,axis=0) if not closed else (np.roll(path,-1,0)-np.roll(path,1,0)); t/=np.linalg.norm(t,axis=1,keepdims=True)+1e-12; r=np.array([0,1,.01]) if ref is None else ref; a=r-t*(t*r).sum(1,keepdims=True); a/=np.linalg.norm(a,axis=1,keepdims=True)+1e-9; return t,a,np.cross(t,a)
def sweep(m,path,rad,ji,jw,attr,sides=7,closed=False,ref=None,flat=1.,tw=0):
    t,a,b=frame(path,ref,closed); n=len(path); an=np.arange(sides)*2*np.pi/sides; rad=np.broadcast_to(rad,(n,)); s=np.linspace(0,tw,n); ca=np.cos(an[None]+s[:,None]); sa=np.sin(an[None]+s[:,None])
    V=path[:,None]+a[:,None]*(ca*rad[:,None])[...,None]+b[:,None]*(sa*rad[:,None]*flat)[...,None]; nn=a[:,None]*ca[...,None]*flat+b[:,None]*sa[...,None]; nn/=np.linalg.norm(nn,axis=-1,keepdims=True)
    k=n if closed else n-1; i=np.arange(n*sides).reshape(n,sides); j=np.roll(i,-1,1); i2=np.roll(i,-1,0); j2=np.roll(j,-1,0); f=np.stack([i,i2,j2,j],-1)[:k].reshape(-1,4)
    if np.ndim(ji)>0: ji=np.repeat(ji,sides,0); jw=np.repeat(jw,sides,0)
    put(m,V.reshape(-1,3),nn.reshape(-1,3),f,ji,jw,attr)
def resample(path,n,closed):
    p=np.vstack([path,path[:1]]) if closed else path; s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]; u=np.linspace(0,s[-1],n+1)[:-1] if closed else np.linspace(0,s[-1],n); return np.stack([np.interp(u,s,p[:,k]) for k in range(3)],1)
def smoothp(p,k,closed):
    for _ in range(k): p=(np.roll(p,1,0)+2*p+np.roll(p,-1,0))/4 if closed else np.vstack([p[:1],(p[:-2]+2*p[1:-1]+p[2:])/4,p[-1:]])
    return p
def wt(P,src=p2,w=w2): d,i=cKDTree(src).query(P); return top4(w[i])
tw,ta=cKDTree(bp),None
def surf(P,off):
    d,i=tw.query(P,k=6); w=1/(d+1e-3)**2; w/=w.sum(1,keepdims=True); nn=(bn[i]*w[...,None]).sum(1); nn/=np.linalg.norm(nn,axis=1,keepdims=True); s=((P[:,None]-bp[i])*bn[i]).sum(-1); s=(s*w).sum(1); return P-nn*(s-off)[:,None],nn
# 襟ぐり: 撚り紐＋小粒の飾り＋フリル
for l in loops(bd)[:1]:
    e=smoothp(resample(p[np.array(l)],260,True),3,True); jj=wt(e); 
    for k in range(2): ph=np.arange(260)/260*2*np.pi*52+k*np.pi; t_,a_,b_=frame(e,closed=True); sweep(G,e+a_*(.0016*np.cos(ph))[:,None]+b_*(.0016*np.sin(ph))[:,None],.0019,*jj,[0,.3+.2*k,0,0],6,True)
    # レースの波縁（薄い立体）
    n=960; e2=smoothp(resample(p[np.array(l)],n,True),3,True); ps,nn=surf(e2,.001); t_,_,_=frame(e2,closed=True); up=np.array([0,1.,0]); R=4; rows=[]; nr=[]; s=np.arange(n)/n*2*np.pi*58; ff=np.ones(n)
    for s_ in 'lr': # 袖の中へ入る所では低くして、袖から角が突き出ないように
        a0=J[f'upperarm_{s_}']; ax=J[f'lowerarm_{s_}']-a0; ax/=np.linalg.norm(ax); t__=(e2-a0)@ax; d__=np.linalg.norm(e2-a0-t__[:,None]*ax,axis=1); ff=np.minimum(ff,np.clip((d__-np.interp((t__+.052)/.18,[0,.08,.22,.42],[.030,.060,.0835,.0915])+.001)/.030,.05,1))
    for r in range(R): v=r/(R-1); rows.append(e2+up*(.0125*v*(ff*(.74+.26*np.abs(np.sin(s/2))**.55))[:,None])+nn*((.002+(.0021*v*v*np.cos(s)+.0036*v*v+.0012*v*np.sin(s*.31))*ff)[:,None])); 
    V=np.vstack(rows); i=np.arange(R*n).reshape(R,n); f=np.stack([i[:-1],np.roll(i,-1,1)[:-1],np.roll(i,-1,1)[1:],i[1:]],-1).reshape(-1,4); jl=wt(np.tile(e2,(R,1))); put(F,V,tnorm(V,tri(f)),f,*jl,np.column_stack([np.tile(s/2/np.pi%1,R),np.repeat(np.linspace(0,1,R),n),np.full(R*n,3.),np.zeros(R*n)]))
    # 襟ぐりの内側: 縁から肌までを、共布の薄い見返しでふさぐ（横から見ても、すき間や服の裏が見えない慎みのある襟もとにする）
    n=320; e3=smoothp(resample(p[np.array(l)],n,True),3,True); ps3,n3_=surf(e3,-.0010); ps3=ps3-np.array([0,.0010,0]); dk,ik=cKDTree(D['Y']).query(ps3,k=8); wk=1/(dk+2e-3)**2; wk/=wk.sum(1,keepdims=True); q3=(D['Y'][ik]*wk[...,None]).sum(1); nq3=(D['N'][ik]*wk[...,None]).sum(1); nq3/=np.linalg.norm(nq3,axis=1,keepdims=True); q3=smoothp(q3,6,True)-nq3*.0035; j0,w0_=wt(ps3); j1,w1_=D['ji'][ik[:,0]],D['jw'][ik[:,0]]; R=6; rows=[]; 
    for r in range(R): v=r/(R-1); rows.append(ps3+(q3-ps3)*v-np.array([0,1.,0])*.0030*np.sin(np.pi*v))
    V=np.vstack(rows); i=np.arange(R*n).reshape(R,n); f=np.stack([i[:-1],i[1:],np.roll(i,-1,1)[1:],np.roll(i,-1,1)[:-1]],-1).reshape(-1,4); nv=tnorm(V,tri(f)); nv=nv*np.sign(nv[:,1:2]+1e-9); jl=(np.vstack([j0 if r<4 else j1 for r in range(R)]),np.vstack([w0_ if r<4 else w1_ for r in range(R)])); put(F,V,nv,f,*jl,np.column_stack([np.tile(np.arange(n)/n*29,R),np.full(R*n,.5),np.full(R*n,3.),np.zeros(R*n)]))
    print('襟の見返し 幅 mm',np.round(np.percentile(np.linalg.norm(q3-ps3,axis=1)*1000,[5,50,95,100]),1))
# 金糸の蔓（中央から左右へ、ボディスの面に沿う）＋小花
def onb(x,y): # 正面側の体表へ投影
    pts=np.column_stack([x,y,np.full(len(x),.30)]); fr=bn[:,2]>.0; T=cKDTree(bp[fr][:,:2]); d,i=T.query(pts[:,:2],k=4); w=1/(d+5e-4); w/=w.sum(1,keepdims=True); return (bp[fr][i]*w[...,None]).sum(1),(bn[fr][i]*w[...,None]).sum(1)
def petalflower(m,c,nr,r,npet,attr,ji,jw,cup=.35,rot=0,core=True):
    nr=nr/np.linalg.norm(nr); a=np.cross(nr,[.1,1,.2]); a/=np.linalg.norm(a); b=np.cross(nr,a)
    for k in range(npet):
        an=rot+k*2*np.pi/npet; d=a*np.cos(an)+b*np.sin(an); e=np.cross(nr,d); U,V=np.meshgrid(np.linspace(0,1,7),np.linspace(-1,1,7),indexing='ij'); w=.56*np.sin(np.pi*np.clip(U*.86+.07,0,1))**.75*(2.2/npet+.18); PP=c+(d[None,None]*(U*r)[...,None]+e[None,None]*(V*w*r)[...,None]+nr[None,None]*(r*(cup*U**1.6+.16*V**2*np.sin(np.pi*U)-.10*np.maximum(0,U-.8)*5*.4+.012*(k%2)))[...,None]); i=np.arange(49).reshape(7,7); f=np.stack([i[:-1,:-1],i[1:,:-1],i[1:,1:],i[:-1,1:]],-1).reshape(-1,4); PP=PP.reshape(-1,3); at=np.column_stack([U.ravel(),V.ravel()*.5+.5,np.full(49,attr[2]),np.full(49,attr[3])]); put(m,PP,tnorm(PP,tri(f)),f,ji,jw,at)
    if core: s,sf=sphere(c+nr*r*.10,r*.20,8,6); put(G,s,(s-c-nr*r*.10)/(r*.2),sf,ji,jw,[0,.8,0,0])
for s in (1,-1):
    for k,(x0,y0,amp,L_,cur) in enumerate([(.004,WY+.02,.020,.235,1.),(.010,WY+.10,.016,.150,1.25),(.018,WY+.03,.014,.150,1.6)]):
        u=np.linspace(0,1,70); y=y0+L_*u; x=s*(x0+.075*cur*u**1.2+amp*np.sin(u*9+k)); ok=y<neck(x,np.full(70,.1))-.008; x,y=x[ok],y[ok]; pt,nn=onb(x,y); pt=smoothp(pt,4,False)+nn*.0012; jj=wt(pt); sweep(G,pt,.00115*(1-.5*np.linspace(0,1,len(pt))),*jj,[0,.5,0,0],5); petalflower(G,pt[-1]+nn[-1]*.0006,nn[-1],.0060,5,[0,.6,0,0],jj[0][-1:],jj[1][-1:],.2) # 蔓の先は小花で終える（糸の切れ端に見せない）
        for c_ in range(5,len(pt)-3,9): # 渦と葉
            d=(pt[c_+2]-pt[c_-2]); d/=np.linalg.norm(d); e=np.cross(nn[c_],d)*(1 if (c_//9)%2 else -1); h=np.linspace(0,1,16); sp_=pt[c_]+d*(.012*np.sin(h*4.2))[:,None]+e*(.013*(1-np.cos(h*4.2))*.62*(1-.25*h))[:,None]; sp_,_=surf(sp_,.0014); sweep(G,sp_,.0008*(1-.6*h),*wt(sp_),[0,.5,0,0],5)
            for z in (.35,): petalflower(G,sp_[-1],nn[c_],.0052,5,[0,.6,0,0],wt(sp_[-1:])[0],wt(sp_[-1:])[1],.2)
# --- パフ袖（肩から上腕。ギャザーの立体ひだ）
for s_ in 'lr':
    a0=J[f'upperarm_{s_}']; a1=J[f'lowerarm_{s_}']; ax=a1-a0; L_=np.linalg.norm(ax); ax/=L_; sg=np.sign(a0[0]); up=np.array([0,1.,0]); e1=up-ax*(ax@up); e1/=np.linalg.norm(e1); e2=np.cross(ax,e1); nu,nv_=200,30; U=np.arange(nu)/nu*2*np.pi; V=np.linspace(0,1,nv_)
    st=-.052; Ls=.180; prof=np.interp(V,[0,.08,.20,.32,.46,.64,.80,.93,1],[.030,.050,.0630,.0800,.0915,.0890,.073,.053,.0465]); prof=np.convolve(np.pad(prof,2,'edge'),np.ones(5)/5,'valid'); prof[-1]=.0455; prof[0]=.026
    gath=np.sin(U*17+1.1*np.sin(U*3))[None]*(.0052*np.exp(-((V-.20)/.17)**2)+.0068*np.exp(-((V-.98)/.30)**2))[:,None]+np.sin(U*7+1.7)[None]*(.0042*np.sin(np.pi*V))[:,None]; gath*=np.clip((1-V)/.10,0,1)[:,None]
    R=prof[:,None]+gath; topb=(.012*np.sin(np.pi*V)[:,None]*np.clip(np.cos(U),0,1)[None]); R=R+topb
    P_=a0+ax*(st+Ls*V)[:,None,None]+(e1[None,None]*(np.cos(U)[None]*R*1.0)[...,None]+e2[None,None]*(np.sin(U)[None]*R*.96)[...,None]); 
    # 袖ぐり: 袖が肌とボディスから最後に出てくる線を求め、袖をそこから始めて、くるみの細い縁どりを回す（布が肌へ刺さった生の切り口に見せない）
    hv=np.linspace(0,.45,90); at_=lambda M,vq:np.stack([[np.interp(vq,V,M[:,k,c]) for k in range(nu)] for c in range(3)],-1).transpose(1,0,2)
    W3=at_(P_,hv); Q_=W3.reshape(-1,3); q_,nq_=surf(Q_,0.); hgt=((Q_-q_)*nq_).sum(1).reshape(90,nu); inb=W3[...,1]<neck(W3[...,0],W3[...,2]); low_=hgt<.0012+.0030*inb; k0=np.array([(np.where(low_[:,k])[0].max()+1 if low_[:,k].any() else 0) for k in range(nu)]).clip(0,89); v0=hv[k0]
    for _ in range(26): v0=(np.roll(v0,1)+2*v0+np.roll(v0,-1))/4
    P_=np.stack([np.stack([np.interp(v0[k]+(1-v0[k])*V,V,P_[:,k,c]) for c in range(3)],-1) for k in range(nu)],1); g_w=np.exp(-.5*(np.arange(-24,25)/8.)**2); g_w/=g_w.sum(); lp=np.stack([np.convolve(np.pad(P_[0][:,c],24,'wrap'),g_w,'valid') for c in range(3)],-1); cu_=np.clip((np.cos(U)+.70)/1.30,0,1); ci_=np.abs(np.sin(U))**1.6*cu_**2*(3-2*cu_); lq=lp-ax*(.022*ci_)[:,None]; ql,nl_=surf(lq,0.); inl=ql[:,1]<neck(ql[:,0],ql[:,2]); of_=np.clip(((lq-ql)*nl_).sum(1),.0016+.0034*inl,.0034+.0026*inl); of_=np.convolve(np.pad(of_,24,'wrap'),g_w,'valid'); wp_=np.clip(ci_/.45,0,1)[:,None]; lp=lp*(1-wp_)+(ql+nl_*of_[:,None])*wp_ # 袖ぐりの縫い目は平らな輪切りではなく、胸と背中の側で内へ深くえぐれた曲線（腕を上げたとき、筒の切り口に見えない）
    for _ in range(40): lp=(np.roll(lp,1,0)+2*lp+np.roll(lp,-1,0))/4
    sv_=np.clip(V/.24,0,1); P_=P_+(lp-P_[0])[None]*(1-sv_**2*(3-2*sv_))[:,None,None]; jl_=None # 縫い目はなめらかな一本の線。ギャザーは縫い目のすぐ先から立ち上がる（縁どりが数珠玉に見えない）
    i=np.arange(nu*nv_).reshape(nv_,nu); f=np.stack([i[:-1],np.roll(i,-1,1)[:-1],np.roll(i,-1,1)[1:],i[1:]],-1).reshape(-1,4); f=f[:,::-1] if np.cross(P_[0,1]-P_[0,0],P_[1,0]-P_[0,0])@(P_[0,0]-a0-ax*st)>0 else f; V_=P_.reshape(-1,3)
    sm3_=lambda x:(lambda t:t*t*(3-2*t))(np.clip(x,0,1)); w0_=w2[cKDTree(p2).query(lp)[1]] # 付け根は縁どりと同じ重み（胴に縫いつく）、先へ行くほど上腕に従う
    for _ in range(150): w0_=(np.roll(w0_,1,0)+2*w0_+np.roll(w0_,-1,0))/4
    w0_/=w0_.sum(1,keepdims=True); wa_=np.zeros(len(bones)); wa_[bi(f'upperarm_{s_}')]=1; bl=sm3_(V/.62)[:,None,None]; w=(w0_[None]*(1-bl)+wa_[None,None]*bl).reshape(-1,len(bones)); n_=tnorm(V_,tri(f)); 
    if ((V_-(a0+ax*(st+Ls*.5)))*n_).sum(1).mean()<0: f=f[:,::-1]; n_=-n_
    sweep(F,lp,.0024,*top4(w0_),[0,.35,1.,0],8,True)
    put(F,V_,n_,f,*top4(w),np.column_stack([np.tile(U/2/np.pi,nv_),np.repeat(V,nu),np.full(len(V_),1.),np.zeros(len(V_))]))
    # 袖口の帯＋小フリル
    c_=a0+ax*(st+Ls*1.0); w1_=np.zeros((1,len(bones))); w1_[0,bi(f'upperarm_{s_}')]=1; jj=top4(w1_); ring=c_+(e1[None]*np.cos(U)[:,None]+e2[None]*np.sin(U)[:,None])*.0475; sweep(F,ring[::2],.0042,*[np.repeat(z,100,0) for z in jj],[0,.5,2.,0],8,True,ref=np.repeat(ax[None],100,0),flat=.45)
    for z_ in (.0045,): sweep(G,ring[::2]+ax*z_,.0011,*[np.repeat(z,100,0) for z in jj],[0,.5,0,0],5,True)
    rows=[]; R=9; U0,nu0=U,nu; nu=540; U=np.linspace(0,2*np.pi,nu,endpoint=False); th_=U*15+.80*np.sin(U*4+1.); wv=np.sin(th_); wv2=np.cos(th_) # ひだは丸い山と、ゆらぐ間隔。山を広く・途中を狭くして、布の輪がふくらんだ形にする（正弦のままだと紙のギザギザに見える）
    for r in range(R): v=r/(R-1); u_=U-.050*v*wv2*wv; rows.append(c_+ax*(.004+(.0215+.0016*np.sin(U*7+.4)-.0014*wv*wv)*v)[:,None]+(e1[None]*np.cos(u_)[:,None]+e2[None]*np.sin(u_)[:,None])*(.0465+.0050*v+.0056*v**1.15*wv*(1+.30*np.sin(U*3+2.)))[:,None])
    V_=np.vstack(rows); i=np.arange(R*nu).reshape(R,nu); f=np.stack([i[:-1],np.roll(i,-1,1)[:-1],np.roll(i,-1,1)[1:],i[1:]],-1).reshape(-1,4); put(F,V_,tnorm(V_,tri(f)),f,*jj,np.column_stack([np.tile(U*15/2/np.pi%1,R),np.repeat(np.linspace(0,1,R),nu),np.full(len(V_),3.),np.zeros(len(V_))])); U,nu=U0,nu0
    petalflower(F,c_+e1*.052*.35+np.array([sg*.0,0,1.])*.050*.94+ax*.0,np.array([sg*.25,.1,1.]),.0125,5,[0,0,4.,.2],*jj)
# --- 腰: 帯と花束飾り
an_=np.arange(240)/240*2*np.pi; 
def ring(y,off):
    a0=np.arctan2(bp[:,0]-AX[0],bp[:,2]-AX[1]); r0=np.hypot(bp[:,0]-AX[0],bp[:,2]-AX[1]); T=cKDTree(np.column_stack([np.cos(a0)*.1,np.sin(a0)*.1,bp[:,1]])); d,i=T.query(np.column_stack([np.cos(an_)*.1,np.sin(an_)*.1,np.broadcast_to(y,(240,))]),k=6); w=1/(d+1e-3)**2; r=(r0[i]*w).sum(1)/w.sum(1)+off; return np.column_stack([AX[0]+np.sin(an_)*r,np.broadcast_to(y,(240,)),AX[1]+np.cos(an_)*r])
dip=-.004-.012*np.exp(-(((an_+np.pi)%(2*np.pi)-np.pi)/.8)**2); e=ring(WY+dip,.0); cen=e.mean(0)*[1,0,1]; jw_=np.zeros((240,len(bones))); jw_[:,bi('spine_01')]=1; jb=top4(jw_); upr=np.repeat([[0,1.,0]],240,0)
s3_=lambda x:(lambda t:t*t*(3-2*t))(np.clip(x,0,1)); ns_=41; RV=[] # 帯: 1枚の布を寄せたひだ（斜めに流れて重なる折り目を高さの起伏で作る）
for s in np.linspace(0,1,ns_):
    ph=4.2*s+.30*np.sin(an_*2+.6)+.13*np.sin(an_*5+s*4+1.)+.06*np.sin(an_*11+s*9); fp=ph%1.; fold=np.where(fp<.72,s3_(fp/.72)**.8,s3_((1-fp)/.28)); eg=np.sqrt(np.clip(s/.07,0,1)); fl=np.clip((s-.70)/.30,0,1)**1.6; RV.append(ring(WY+dip+.0285-.0515*s,.0030+(.0044+.0040*fold*(1-.7*fl)+.0022*s)*eg+.0030*s*s+.0080*fl)) # 下の縁は外へ開いて、スカートのギャザーの上にかぶさる
RV=np.array(RV); V_=RV.reshape(-1,3); i=np.arange(ns_*240).reshape(ns_,240); f=np.stack([i[:-1],np.roll(i,-1,1)[:-1],np.roll(i,-1,1)[1:],i[1:]],-1).reshape(-1,4); tn_=tnorm(V_,tri(f)); 
if (tn_*(V_-V_.mean(0))*[1,0,1]).sum()<0: f=f[:,::-1]; tn_=tnorm(V_,tri(f))
def rw(V,k): # 帯の動き: 上側は胴の布と同じ骨の重み、下側はスカートの付け根と同じ。腰をひねっても帯の上に中がのぞくすき間が開かない
    d,i=cKDTree(bp).query(V,k=6); w=1/(d+2e-3)**2; w/=w.sum(1,keepdims=True); A=(w2[us][i]*w[...,None]).sum(1); k=np.broadcast_to(k,len(V))[:,None]; return top4(A*(1-k)+np.tile(jw_,(len(V)//240,1))*k)
sb=rw(V_,np.repeat(s3_((np.linspace(0,1,ns_)-.30)/.70),240)); put(F,V_,tn_,f,*sb,[0,.5,2.,0])
RB=RV[-1]+np.array([0,-.0006,0]); sweep(F,RB,.0032,*rw(RB,1.),[0,.5,2.,0],10,True) # 縁は布をくるんだ丸い玉縁
for dy in (.0290,): g_=ring(WY+dip+dy,.0040); sweep(G,g_,.0013,*rw(g_,0.),[0,.5,0,0],6,True)
waist=ring(WY+dip-.022,.0028); e=ring(WY+dip,.0080); k0_=int(np.argmin(np.abs(an_-.98))); f0=e[k0_]; ft=e[(k0_+3)%240]-e[(k0_-3)%240]; ft[1]=0; ft/=np.linalg.norm(ft); fn_=np.cross(ft,[0,1.,0]); FW=lambda v: ft*v[0]+np.array([0,1.,0])*v[1]+fn_*v[2] # 花束は左の腰骨の上（前で重ねた手に隠れない所）。接線・上・外向きの枠で置く
jo=(jb[0][:1],jb[1][:1])
for dx,dy,r_,np_,tn in [(0,.004,.026,6,.0),(.034,-.004,.019,5,.35),(-.031,-.002,.020,5,.7),(.019,-.007,.0135,5,.5),(-.014,.029,.014,5,.9),(-.050,.006,.013,5,.2)]:
    c_=f0+FW([dx,dy,.012-abs(dx)*.42]); petalflower(F,c_,FW([dx*9,dy*6+.15,1.]),r_,np_,[0,0,4.,tn],*jo,.42,rng.random()*2); petalflower(F,c_+FW([0,0,r_*.10]),FW([dx*9,dy*6+.15,1.]),r_*.62,np_,[0,0,4.,tn+.05],*jo,.75,.5+rng.random())
for dx,dy,an in [(.055,.006,.2),(-.068,.0,2.9),(.034,-.014,-.35),(.022,.026,.9)]: # 葉（帯の下端より下には出さない: 広がるスカートに埋もれて、切れ端に見える）
    U,V=np.meshgrid(np.linspace(0,1,9),np.linspace(-1,1,5),indexing='ij'); d=FW([np.cos(an),np.sin(an),0]); e_=FW([-np.sin(an),np.cos(an),0]); w_=.0085*np.sin(np.pi*np.clip(U*.95+.03,0,1))**.8; pp=f0+FW([dx*.72,dy*.7,.012-abs(dx)*.42])+d*(U*.034)[...,None]+e_*(V*w_)[...,None]+fn_*(.006*U-.018*U**2+.004*np.abs(V))[...,None]; i=np.arange(45).reshape(9,5); fa=np.stack([i[:-1,:-1],i[1:,:-1],i[1:,1:],i[:-1,1:]],-1).reshape(-1,4); pp=pp.reshape(-1,3); put(F,pp,tnorm(pp,tri(fa)),fa,*jo,np.column_stack([U.ravel(),V.ravel()*.5+.5,np.full(45,5.),np.zeros(45)]))
s1,f1=sphere(np.zeros(3),1.,28,20); z=s1[:,2]; w_=np.interp(z,[-1,-.6,0,.5,.85,1],[.62,.72,.80,1.,.80,.55]); SH_=acc(); pp=np.column_stack([s1[:,0]*.037*w_,.036+np.where(s1[:,1]>0,s1[:,1]*np.interp(z,[-1,-.2,.4,1],[.050,.040,.026,.016]),s1[:,1]*.034),z*.115]); put(SH_,pp,tnorm(pp,tri(f1) if f1.shape[1]==4 else f1),f1,0,None,[0,.5,2.,0]); out['shoe']=fin(SH_) # サテンの靴（片足・裾から爪先が覗く）
# --- 首飾り（細い金鎖＋しずく形の宝石）
sk=cKDTree(D['Y']); SN=D['N']; skw=(D['ji'],D['jw'])
def skin_pt(P_,off):
    d,i=sk.query(P_,k=5); w=1/(d+1e-3)**2; w/=w.sum(1,keepdims=True); nn=(SN[i]*w[...,None]).sum(1); nn/=np.linalg.norm(nn,axis=1,keepdims=True); s=(((P_[:,None]-D['Y'][i])*SN[i]).sum(-1)*w).sum(1); return P_-nn*(s-off)[:,None],nn,i[:,0]
an=np.linspace(-np.pi,np.pi,161)[:-1]; nb=J['neck_01']; Pn=np.stack([.066*np.sin(an),nb[1]+.004-.040*np.clip(np.cos(an),0,1)**2.2+.012*np.clip(-np.cos(an),0,1),nb[2]+.004+.060*np.cos(an)],1)
for _ in range(6): Pn,nn,ii=skin_pt(Pn,.0007); Pn=smoothp(Pn,3,True)
jj=(D['ji'][ii],D['jw'][ii]); LN=130; Pl=resample(Pn,LN,True); Pl,nl,il=skin_pt(Pl,.0017); tl=np.roll(Pl,-1,0)-np.roll(Pl,1,0); tl/=np.linalg.norm(tl,axis=1,keepdims=True); pit=np.linalg.norm(np.roll(Pl,-1,0)-Pl,axis=1).mean()
for k in range(LN): # 本物の小豆鎖: 長円の輪を一つおきに傾けて、隣の輪の中へ通す
    b_=np.cross(tl[k],nl[k]); b_/=np.linalg.norm(b_); n_=np.cross(b_,tl[k]); q_=(1 if k%2 else -1)*.72; s_=b_*np.cos(q_)+n_*np.sin(q_); h_=np.arange(12)*np.pi/6; hx=np.cos(h_); hx=np.sign(hx)*np.abs(hx)**.80
    sweep(G,Pl[k]+tl[k]*(hx*(pit*.5+.00085))[:,None]+s_*(np.sin(h_)*.00135)[:,None],.00052,np.repeat(D['ji'][il[k:k+1]],12,0),np.repeat(D['jw'][il[k:k+1]],12,0),[0,.5,0,0],5,True,ref=np.cross(tl[k],s_))
def gem(m,c,n_,r,el,ji,jw,tone):
    n_=n_/np.linalg.norm(n_); a=np.cross([0,1.,.01],n_); a/=np.linalg.norm(a); b=np.cross(n_,a); an=np.arange(8)*np.pi/4; ring=lambda R,z:c+(a[None]*np.cos(an)[:,None]*R+b[None]*np.sin(an)[:,None]*R*el)+n_*z; P_=np.vstack([ring(r*.55,r*.55),ring(r,r*.18),ring(r*.9,-r*.1),[c+n_*r*.58],[c-n_*r*.70]]); f=[] # 裏側もとがった底まで作る（後ろ姿で、縁の輪だけに見えないように）
    for k in range(8): j=(k+1)%8; f+=[[24,k,j,j],[k,8+k,8+j,j],[8+k,16+k,16+j,8+j],[16+k,25,16+j,16+j]]
    f=tri(np.array(f)); V_=P_[f].reshape(-1,3); fn=np.repeat(np.cross(V_[1::3]-V_[0::3],V_[2::3]-V_[0::3]),3,0); fn/=np.linalg.norm(fn,axis=1,keepdims=True)+1e-12; fl=(fn*(V_-c)).sum(1).mean()<0; put(m,V_,-fn if fl else fn,np.arange(len(V_)).reshape(-1,3)[:,::-1] if fl else np.arange(len(V_)).reshape(-1,3),ji,jw,np.stack([.5+.42*((V_-c)@a)/r,.5+.42*((V_-c)@b)/(r*el),np.ones(len(V_)),np.full(len(V_),tone)],1)) # xy: 石の中での位置（カットの面を描くため）
k0=int(np.argmin(np.abs(an))); pc=Pn[k0]; jn=(jj[0][k0:k0+1],jj[1][k0:k0+1]); ng0=nn[k0]/np.linalg.norm(nn[k0]); tg_=np.array([0,-1.,0]); tg_=tg_-ng0*(tg_@ng0); tg_/=np.linalg.norm(tg_); gc_=pc+tg_*.0135+ng0*.0016; pg_,ng_,_=skin_pt(gc_[None],.0052); gc_=gc_+ng0*max(0,((pg_[0]-gc_)@ng0)) # 丸カンの真下、肌の傾きに沿って下げる（肌の法線の向きへ動かすと、石だけ前へ外れて浮く）
tl_=gc_-pc; Ll=np.linalg.norm(tl_); tl_/=Ll; ng1=ng0-tl_*(ng0@tl_); ng1/=np.linalg.norm(ng1); gem(G,gc_,ng1,.0056,1.42,*jn,.0); Lr=(Ll-.0056*1.42*.90)/2+.0010 # 留め輪: 鎖から石の頭まで、斜めから見ても必ずつながる長さにする
a_=np.linspace(0,2*np.pi,17)[:-1]; sweep(G,pc+np.stack([.0006*np.sin(a_),0*a_,0*a_],1)+tl_[None]*(Lr-.0006-Lr*np.cos(a_))[:,None]+ng1[None]*(.0016*np.sin(a_))[:,None],.00060,np.repeat(jn[0],16,0),np.repeat(jn[1],16,0),[0,.5,0,0],5,True) # 丸カン: 鎖と宝石をつなぐ
for dk,r_ in [(7,.0030),(-7,.0030),(13,.0024),(-13,.0024)]: pg_,ng_,_=skin_pt((Pn[k0+dk]+np.array([0,-.0050-.35*r_,0]))[None],r_*.75); gem(G,pg_[0],ng_[0],r_,1.1,*jn,.35); sweep(G,Pn[k0+dk]+nn[k0+dk]*.0012+np.stack([.0004*np.sin(a_),-.0017+.0021*np.cos(a_),.0012*np.sin(a_)],1),.00045,np.repeat(jn[0],16,0),np.repeat(jn[1],16,0),[0,.5,0,0],5,True) # 小さな丸カンで鎖に下げる
   
# --- 髪花とティアラ
br=pickle.load(open('build/braid.pkl','rb')); 
for a,r_,tn in [(-62,.0165,.0),(-78,.0125,.7),(-49,.0115,.35),(66,.0150,.35),(80,.0115,.0),(54,.0105,.8),(-93,.0110,.25),(-106,.0096,.75),(95,.0112,.7),(107,.0092,.1)]: # 両端の小花は、編み終わりを留めて隠す
    k=np.argmin(np.abs(br['A']-a)); of_=np.interp(abs(a),[84,92,106],[.0085,.0100,.0150]); c_=br['cen'][k]+br['nn'][k]*of_; petalflower(F,c_,br['nn'][k]+np.array([0,.15,.1]),r_,5,[0,0,4.,tn],hd,None,.40,rng.random()*2); petalflower(F,c_+br['nn'][k]*r_*.1,br['nn'][k],r_*.55,5,[0,0,4.,tn+.05],hd,None,.8,.6)
    for q_ in (-1,1):
        U,V=np.meshgrid(np.linspace(0,1,7),np.linspace(-1,1,5),indexing='ij'); d=br['t'][k]*q_*.8+br['bb'][k]*.5*(1 if k%2 else -1); d/=np.linalg.norm(d); e_=np.cross(br['nn'][k],d); pp=c_+d*(r_*.72+U*.0125)[...,None]+e_*(V*.0044*np.sin(np.pi*np.clip(U*.95+.03,0,1))**.8)[...,None]+br['nn'][k]*(.0004+.0046*np.sin(np.pi*U*.62)+.0014*np.abs(V))[...,None]; i=np.arange(35).reshape(7,5); fa=np.stack([i[:-1,:-1],i[1:,:-1],i[1:,1:],i[:-1,1:]],-1).reshape(-1,4); pp=pp.reshape(-1,3); put(F,pp,tnorm(pp,tri(fa)),fa,hd,None,np.column_stack([U.ravel(),V.ravel()*.5+.5,np.full(35,5.),np.zeros(35)]))
sel=np.abs(br['A'])<44; base=resample(br['cen'][sel]+br['nn'][sel]*.004+np.array([0,-.0025,.0095]),90,False); base=smoothp(base,6,False); upv=np.array([0,.93,.24]); jh=lambda n:(np.tile([hd,0,0,0],(n,1)),np.tile([1.,0,0,0],(n,1)))
sweep(G,base+upv*.0050,.0016,*jh(90),[0,.5,0,0],7); sweep(G,base+upv*.0082,.0008,*jh(90),[0,.5,0,0],6)
for k,(w_,h_) in enumerate([(.062,.040),(.062,.024),(.062,.014)]):
    for s in ((0,) if k==0 else (1,-1)):
        c_u=.5+s*(.155 if k==1 else .30); u=np.linspace(c_u-.085,c_u+.085,48); s_=np.linspace(-1,1,48); hh=h_*(1-np.abs(s_)**1.7)*(1+.25*np.exp(-(s_/.18)**2)); uu=np.clip(u*1.,0,1)*89; b_=np.stack([np.interp(uu,np.arange(90),base[:,j]) for j in range(3)],1); pt=b_+upv*(hh+.004)[:,None]; sweep(G,pt,.0011,*jh(48),[0,.5,0,0],6)
        i0=int(c_u*89); tx=base[min(89,i0+3)]-base[max(0,i0-3)]; tx/=np.linalg.norm(tx); H_=h_*.62; th=np.linspace(0,2*np.pi,40) # 内側: 台輪から生えて台輪へ戻る、しずく形の輪を3枚。どの線も必ず金具につながる（宙で切れる端を作らない）
        for tl,hs,rx in ((0.,1.,.0088),(.72,.70,.0058),(-.72,.70,.0058)):
            o_=np.array([np.interp(c_u*89+np.sign(tl)*2.2*(h_/.040)**.5,np.arange(90),base[:,q]) for q in range(3)])+upv*.0052; m_=(h_/.040)**.55; X_=rx*m_*np.sin(th)*np.sin(th/2)*1.15; Y_=H_*hs*(1-np.cos(th))/2; ct,st=np.cos(tl),np.sin(tl); sweep(G,o_+tx*(X_*ct+Y_*st)[:,None]+upv*(Y_*ct-X_*st)[:,None],.00075,*jh(40),[0,.5,0,0],5)
        c_=b_[24]+upv*(.004+hh[24]+.0045); gem(G,c_,np.array([c_[0]*4,.15,1.]),.0058 if k==0 else .0040 if k==1 else .0030,1.5,hd,None,.0 if k==0 else .35); gem(G,b_[24]+upv*(.0052+H_*.62)+np.array([0,0,.0008]),np.array([c_[0]*4,.15,1.]),.0040 if k==0 else .0026,1.25,hd,None,.7)
out['gold']=fin(G); out['trim']=fin(F); print('gold',len(out['gold']['p']),'trim',len(out['trim']['p']))
# --- スカートの布（初期形は実行時と同じWASMで落ち着かせる）
C_,R_=128,30; H=float(waist[:,1].mean()); Ltot=H-.004+.045; rv=Ltot/(R_-1); wp=smoothp(resample(waist,C_,True),2,True); th=np.arctan2(wp[:,0]-cen[0],wp[:,2]-cen[2]); o=np.argsort(th); wp=wp[o]; th=th[o]; th=np.linspace(-np.pi,np.pi,C_+1)[:-1]+np.pi/C_; 
wa=np.unwrap(np.arctan2(wp[:,0]-cen[0],wp[:,2]-cen[2])); wp=np.stack([np.interp(th,np.r_[wa-2*np.pi,wa,wa+2*np.pi],np.r_[wp[:,k]]*1 if False else np.r_[wp[:,k],wp[:,k],wp[:,k]]) for k in range(3)],1); w0=np.linalg.norm(np.roll(wp,-1,0)-wp,axis=1).sum(); v=np.arange(R_)/(R_-1); circ=w0*1.0+(3.25-w0)*v**.72; rw=circ/C_; r0=np.linalg.norm((wp-cen)[:,[0,2]],axis=1).mean(); cone=[float(cen[0]),float(cen[2]),float(r0*.92),.47,float(H),0.,.95]
init=[]; ph=14
for r in range(R_):
    t_=v[r]; rb=cone[2]+(cone[3]-cone[2])*np.sqrt(t_)*(.55+.45*t_)+.01; need=circ[r]/(2*np.pi*rb); a_=0.
    if need>1: # 正弦のひだで余り布を吸収
        lo_,hi_=0,.12
        for _ in range(30): a_=(lo_+hi_)/2; g=np.linspace(0,2*np.pi,2000); L=np.hypot(rb+a_*np.sin(ph*g),a_*ph*np.cos(ph*g)).mean()*2*np.pi; lo_,hi_=(a_,hi_) if L<circ[r] else (lo_,a_)
    rr=rb+a_+a_*np.sin(ph*th+.6*np.sin(th*3)); P_=np.stack([cen[0]+np.sin(th)*rr,np.full(C_,max(.008,H-Ltot*t_*.985)),cen[2]+np.cos(th)*rr*.97],1); init.append(wp if r==0 else P_*1.0 if r>2 else wp*(1-r/3)+P_*(r/3))
init=np.vstack(init); json.dump(dict(C=C_,R=R_,rv=rv,rw=rw.tolist(),pin=wp.ravel().tolist(),cone=cone,init=init.ravel().tolist()),open('build/cloth_in.json','w')); print(subprocess.run(['node','tools/settle.mjs'],capture_output=True,text=True))
cl=np.fromfile('build/cloth_out.f4','f4').reshape(-1,3); out['cloth']=dict(x=cl,pin=wp,rw=rw[:,None],par=np.array([[C_,R_,rv,H]+cone]).T)
# --- 花びらの重ね（布の (u,v,張り出し) 座標で持ち、布に追従）。瓦のように右の縁が必ず隣の左の縁の上に来る傾きを付け、内側の縁が突き抜けないようにする
from scipy.spatial import cKDTree
PV=[];PA=[];PI=[];nv=0; NR,NC=54,33
for ly,(n_,L_,wd,off,ph_) in enumerate([(8,.66,.43,.009,.0),(8,.47,.38,.021,.5)]):
    # 輪郭の幅。先は丸く、かすかにとがる
    wf=lambda V: np.interp(V,[0,.12,.35,.6],[1.06,1.07,1.05,1.])*np.maximum(1-np.clip((V-.55)/.45,0,1)**1.8,0)**.70*wd/n_*(1.55 if ly==0 else 1.45)
    for k in range(n_):
        a=(k+ph_+.5)/n_; Lk=L_*(1+.07*np.sin(k*2.3))
        # 段は輪郭の長さで等間隔（先の丸みが角張らない）。縁までの距離も実寸で測って持たせる（金の縁の幅が先でも変わらない）
        Vd=np.linspace(0,1,4001); mv=lambda V:(.004+V*Lk)*Ltot; mu_=lambda V,U:U*wf(V)*(1-.10*V)*np.interp((.004+V*Lk),np.linspace(0,1,len(circ)),circ)
        X_=mu_(Vd,1.); Y_=mv(Vd); al=np.r_[0,np.cumsum(np.hypot(np.diff(X_),np.diff(Y_)))]; al=al/al[-1]*.62+Vd*.38; Vs=np.interp(np.linspace(0,1,NR),al,Vd); Vs[-1]=1.
        Us=np.linspace(-1,1,NC); Us=Us*(1.18-.18*Us**2); U,V=np.meshgrid(Us,Vs); w_=wf(V)
        T_=cKDTree(np.vstack([np.c_[X_,Y_],np.c_[-X_,Y_]])); ed_=T_.query(np.c_[mu_(V,U).ravel(),mv(V).ravel()])[0].reshape(V.shape); ed_[:,[0,-1]]=0; ed_[-1]=0; ed_=np.minimum(ed_,.03)
        vv=.004+V*Lk; uu=a+U*w_*(1-.10*V); of=off*(.52+.48*s3_(V/.20))+(.0105,.0265)[ly]*s3_(V/.30)*(1-(.80,.62)[ly]*s3_((V-.62)/.38))+.0098*U*(.36+.64*s3_(V/.30))+.0012+(.004,.007)[ly]*V+.008*V*(U**2)*(1-V)+.004*np.cos(U*5)*V; rk=rng.random()
        PV.append(np.stack([uu%1,vv,of],-1).reshape(-1,3)); PA.append(np.stack([U*.5+.5,V,np.full_like(U,ly+rk*.9),ed_],-1).reshape(-1,4)); i=np.arange(NR*NC).reshape(NR,NC); PI.append(tri(np.stack([i[:-1,:-1],i[1:,:-1],i[1:,1:],i[:-1,1:]],-1).reshape(-1,4))+nv); nv+=NR*NC
out['petal']=dict(uv=np.vstack(PV),a=np.vstack(PA),i=np.vstack(PI)); print('petal',nv); pickle.dump(out,open('build/dress.pkl','wb'))
