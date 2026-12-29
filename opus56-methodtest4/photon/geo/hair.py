"""髪・眉・睫毛・産毛。導きの毛を梳いて留め、先を重力で垂らし、束と波を付けて本数を増やす。"""
from cloth import *
rng=np.random.default_rng(11)
d_=np.load(C_+'/head.npz'); HP,HN,HI,HM,E=d_['P'],d_['N'],d_['I'],d_['H'],d_['E']; h2w=lambda q:np.asarray(q)@HM[:3,:3].T+HM[:3,3]
def scalp(n):
    p=(HP-E)*1e3; m=hairline(p)>-3; t=HI[m[HI].all(1)]; a,b,c=HP[t[:,0]],HP[t[:,1]],HP[t[:,2]]; w=np.linalg.norm(np.cross(b-a,c-a),axis=1); cm=((a+b+c)/3-E)*1e3; hl=hairline(cm); nx=HN[t[:,0]]; ear=d_['ear'][t[:,0]]; w=w*np.where(hl>9,1,.15+.85*ss(-2,9,hl))*(ear<.2); i=rng.choice(len(t),n,p=w/w.sum()); u=rng.random((n,2)); f=u.sum(1)>1; u[f]=1-u[f]; q=a[i]+(b[i]-a[i])*u[:,:1]+(c[i]-a[i])*u[:,1:]; return q,nrm(HN[t[i,0]])
PART=6.
def head_sdf():
    return sdf(HP,HN,E+np.array([-.14,-.17,-.24]),E+np.array([.14,.17,.07]),h=.0035,far=.09)
G_=np.array([56.,-66.,-84.])   # 三つ編みの始まり（左耳の後ろ下、mm）
LB=.40; LAM=.108; NB=100
def cat(P,n):
    """(N,k,3) の通り道を弦長で滑らかに n 点へ"""
    k=P.shape[1]; d=np.maximum(np.linalg.norm(np.diff(P,axis=1),axis=2),1e-6)**.5; T=np.concatenate([np.zeros((len(P),1)),np.cumsum(d,1)],1); u=np.linspace(0,1,n)[None]*T[:,-1:]; j=np.clip((u[...,None]>=T[:,None,:]).sum(-1)-1,0,k-2); ar=np.arange(len(P))[:,None]; Tn=np.zeros_like(P); h=np.diff(T,axis=1)[...,None]; dl=np.diff(P,axis=1)/h; Tn[:,1:-1]=(dl[:,:-1]*h[:,1:]+dl[:,1:]*h[:,:-1])/(h[:,1:]+h[:,:-1]); Tn[:,0]=dl[:,0]; Tn[:,-1]=dl[:,-1]; H=h[ar,j]; t=((u-T[ar,j])[...,None])/H; p0,p1,m0,m1=P[ar,j],P[ar,j+1],Tn[ar,j]*H,Tn[ar,j+1]*H; return (2*t**3-3*t**2+1)*p0+(t**3-2*t**2+t)*m0+(-2*t**3+3*t**2)*p1+(t**3-t**2)*m1
class Field:
    def __init__(s,S):
        from scipy.ndimage import map_coordinates as mc; s.mc=mc; s.D,s.lo,s.h=S; s.g=[gg for gg in np.gradient(s.D,s.h)]
    def c(s,q): return [(q[...,k]-s.lo[k])/s.h for k in range(3)]
    def d(s,q): return s.mc(s.D,s.c(q),order=1,mode='nearest')
    def n(s,q): return nrm(np.stack([s.mc(g,s.c(q),order=1,mode='nearest') for g in s.g],-1))
def combed(r,nr,F,rg,m=44):
    """根元から左耳の後ろへ、頭に沿って梳いた通り道。上の毛ほど外側に重なる"""
    p=(r-E)*1e3; N=len(p); x,y,z=p.T; sd=np.where(x>PART*ss(-110,-30,z),1,-1); a=ss(-55,100,y); j=rg.normal(0,1,(N,4)); lerp=lambda u,v,t:u+(v-u)*t
    W1=np.stack([sd*79.,lerp(-30,30,a)+3*j[:,0],lerp(-72,-66,a)-8*ss(0,60,z*-1)],1); bk=ss(-62,-112,z)[:,None]; W2=np.stack([-38+6*j[:,1],lerp(-58,-14,a)+4*j[:,2],np.full(N,-172.)],1); W3=np.stack([22+0*x,lerp(-66,-38,a)+3*j[:,2],np.full(N,-160.)],1); g=G_+np.stack([5*j[:,0],8*(a-.5)*2+2*j[:,1],4*j[:,2]],1)
    nxt=np.where((sd>0)[:,None],g,W2); mid=p*.5+nxt*.5+np.array([0,0,-6]); W1=W1*(1-bk)+mid*bk; L=np.stack([p,W1,(W1+g)/2+np.array([4,0,-4]),g*.7+W1*.3,g],1); R=np.stack([p,W1,W2,W3,g],1); C=np.where((sd>0)[:,None,None],L,R); X=cat(C*1e-3+E,m); t=np.linspace(0,1,m)[None]
    hh=(.0020+.0150*a[:,None]*ss(.02,.34,t)+.0022*(j[:,3:]+1.2)*ss(0,.25,t)+.003*ss(.75,1,t)); top=ss(60,100,y)[:,None]; hh=hh+top*.0070*np.exp(-((t-.20)/.16)**2)
    pz=(X-E)*1e3; crown=ss(40,85,pz[...,1])*ss(-38,-75,pz[...,2])*(1-ss(-140,-175,pz[...,2])); hh=hh+.013*crown*a[:,None]
    for it in range(9): # 高さをそろえつつ、道のりをなめらかに
        d=F.d(X); X=X+F.n(X)*np.clip(hh-d,-.010,.010)[...,None]*np.where(t<.02,0,.9)[...,None]
        if it<8: X[:,1:-1]=X[:,1:-1]*.4+.3*(X[:,:-2]+X[:,2:])
    X[:,0]=r-nr*.0004; X,lk=locks(X,p,sd,F,t[0],rg); return X,a,sd,lk
def locks(X,p,sd,F,t,rg,n=560):
    """梳いた毛を細い房へ寄せる。房の芯は盛り上がり、房の境は沈んで櫛目になる"""
    f=np.c_[p,sd*60.]; c=f[rg.choice(len(f),n,replace=False)]
    for _ in range(4): l=KD(c).query(f)[1]; k=np.bincount(l,minlength=n); c=np.where((k>0)[:,None],np.stack([np.bincount(l,f[:,q],n) for q in range(4)],1)/np.maximum(k,1)[:,None],c)
    l=KD(c).query(f)[1]; k=np.maximum(np.bincount(l,minlength=n),1); M=X.shape[1]; G=np.zeros((n,M,3))
    for q in range(3):
        for i in range(M): G[:,i,q]=np.bincount(l,X[:,i,q],n)/k
    D=X-G[l]; Nn=F.n(G)[l]; hgt=(D*Nn).sum(-1,keepdims=True); La=D-Nn*hgt; r2=(La**2).sum(-1); R2=np.stack([np.bincount(l,r2[:,i],n)/k for i in range(M)],1)[l]*2+1e-10
    e=ss(.03,.22,t)[None]; z=np.clip(r2/R2,0,1.6); amp=np.minimum(np.sqrt(R2)*.42,.0021); up=rg.normal(0,.00055,n)[l][:,None]
    return G[l]+La*(1-.30*e)[...,None]+Nn*(hgt*(1-.55*e[...,None])+((amp*(.8-z)+up)*e)[...,None]),l
def rope(B):
    """三つ編みの芯：重みのある一本の縄として垂らす"""
    c=G_*1e-3+E; q=h2w(np.stack([c+np.array(v)*1e-3 for v in ([0,0,0],[6,-13,6],[11,-26,16],[13,-38,30])])); M=80; L=LB+.10; t=np.linspace(0,L,M); l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(q,axis=0),axis=1))]; X=np.stack([np.interp(t,l,q[:,k]) for k in range(3)],1); o=t>l[-1]; fw=HM[:3,:3]@np.array([.25,-.1,.95]); X[o]=q[-1]+(t[o]-l[-1])[:,None]*nrm(fw+[0,-.45,0]); im=np.where(o,1.,0)
    tp=np.load(C_+'/top.npz'); sl=np.load(C_+'/sleeves.npy'); lo_,hi_=(.42,.10,-1.72),(1.25,.98,-.75); k=B.P[:,1]>.05; S1=sdf(B.P[k],B.N[k],lo_,hi_,h=.009,far=.05); P,I=merge([put('',tp['X'][::2,::2]),put('',sl[0][::2,::2])]); S2=sdf(P,vnormals(P,I),lo_,hi_,h=.009,far=.04); X=np.repeat(X[None],4,0); im=np.repeat(im[None],4,0); Y=simulate(X,im,np.full((4,M),-1.),np.full((4,M-1),L/(M-1)),[S1,S2],2.0,dt=1/1500,th=.004,thb=.0225,mu=.3,damp=.996,closed=False,rim=False,stiff=(1e-10,1,2e-7,1)); return gf(Y[0],1.2,axis=0),(S1,S2)
def plait(C,s,k,u,v,tail):
    """芯 C(s) に沿う三つ編みの k 番目の束の中の毛 (u,v は束の断面の位置)"""
    s0=np.linspace(0,1,len(C)); c=np.stack([np.interp(s,s0,C[:,i]) for i in range(3)],-1); T=nrm(np.gradient(C,axis=0)); fr=HM[:3,:3]@np.array([.75,.0,.66]); n=nrm(np.cross(T,fr)); b=nrm(np.cross(n,T)); n=np.stack([np.interp(s,s0,gf(n[:,i],3)) for i in range(3)],-1); b=np.stack([np.interp(s,s0,gf(b[:,i],3)) for i in range(3)],-1); l=s*(LB+.10); e=ss(0,.035,l); tie=LB; q=np.clip(l/tie,0,1); w=(1-.42*q**1.4)*(1-.62*ss(tie-.035,tie,l)); th=2*np.pi*l/(LAM*(1-.12*q))+k*2*np.pi/3; af=ss(tie,tie+.03,l); A=.0215*w*(1-af); Bz=.0105*w*(1-af); la=A*np.sin(th); de=Bz*np.sin(2*th); sl=np.arctan2(np.cos(th)*A*2*np.pi/LAM,1.); r=.0138*w*(1-af)+.0066*af*(1+1.0*ss(tie,tie+.045,l)-1.15*ss(tie+.045,tie+.10,l)); tw=th*.5+1.1*np.sin(th*.5+k); cu=u*np.cos(tw)-v*np.sin(tw); cv=u*np.sin(tw)+v*np.cos(tw); return c+n*((la+cu*r*np.cos(sl)*1.12)*e)[...,None]+b*((de+cv*r*.92)*e)[...,None],l
def build(N=46000):
    B=Body(); F=Field(head_sdf()); C,(S1,S2)=rope(B); np.savez(C_+'/rope.npz',C=C); r,nr=scalp(N); X,a,sd,lk=combed(r,nr,F,rng); m1=X.shape[1]; W=h2w(X); g=h2w((G_*1e-3+E)[None])[0]
    ang=np.arctan2(W[:,-1,1]-g[1],(W[:,-1]-g)@(HM[:3,:3]@[0,0,1.])); k=((np.where(sd>0,0,1)+(a>.62)*1+rng.integers(0,2,N)*0+(rng.random(N)<.12))%3); rr=np.sqrt(rng.random(N))*1.0; ph=rng.uniform(0,2*np.pi,N); clump=rng.integers(0,26,N); ca=clump*2.4; cr=np.sqrt((clump+.5)/26); u=.62*rr*np.cos(ph)*.55+cr*np.cos(ca)*.78; v=.62*rr*np.sin(ph)*.55+cr*np.sin(ca)*.78; ln=1-.17*rng.random(N)**.75; s=np.linspace(0,1,NB)[None]*ln[:,None]; Pb,l=plait(C,s,k[:,None],u[:,None],v[:,None],0)
    j=10; w=ss(0,1,(np.arange(NB)/14.))[None,:,None]; # 梳いた先を編み始めへなじませる
    T_=nrm(W[:,-1]-W[:,-4]); ext=W[:,-1:]+T_[:,None]*l[...,None]*.5; Pb=ext*(1-w)+Pb*w; X=np.concatenate([W,Pb[:,2:]],1); X[:,m1-8:m1+16]=gf(X,2.2,axis=1)[:,m1-8:m1+16]
    m=X.shape[1]; S=np.concatenate([np.zeros((N,1)),np.cumsum(np.linalg.norm(np.diff(X,axis=1),axis=2),1)],1); sc=rng.normal(0,1,(N,3))[:,None]; X=X+sc*(.00055*ss(.01,.06,S))[...,None]
    wv=np.stack([gf(rng.normal(0,1,(N,m)),8,axis=1)*3.3 for _ in range(3)],-1); fl=rng.random((N,1)); amp=.00035+.0022*(fl<.10)+.0050*(fl<.022); X=X+wv*(amp*ss(.015,.10,S))[...,None]; ti=np.linspace(0,1,m); rad=.000046*rng.uniform(.8,1.2,N)[:,None]*(1-.75*ti[None]**9); hair=np.concatenate([X,rad[...,None]],-1)
    np.savez(C_+'/hairsdf.npz',**{f'{n}{i}':q for n,S_ in (('a',S1),('b',S2)) for i,q in enumerate(S_)}); L_=1+rng.normal(0,.13,600)[lk]+rng.normal(0,.09,N); W_=rng.normal(0,.045,600)[lk]+rng.normal(0,.03,N); col=np.clip(np.stack([L_*(1+W_*.2),L_*(1-W_),L_*(1-2.2*W_)],1),.55,1.5); return hair,col
def tendrils(B=None):
    """顔まわりの後れ毛。小さな束を垂らし、ゆるい巻きを付ける"""
    d=np.load(C_+'/hairsdf.npz'); S1,S2=[(d[n+'0'],d[n+'1'],float(d[n+'2'])) for n in 'ab']; p=(HP-E)*1e3; hl=hairline(p); out=[]
    spec=[(1,58,.150,.0062),(1,67,.215,.0095),(-1,57,.150,.0068),(-1,66,.235,.0100),(-1,71,.120,.0060)]; M=90; roots=[]
    for sd,th,L,am in spec: a=np.degrees(np.arctan2(p[:,0]*sd,p[:,2]+78)); i=np.argmin(np.abs(a-th)*1.5+np.abs(hl-8)); roots.append(i)
    Y=np.zeros((len(spec),M,3)); im=np.ones((len(spec),M)); sg=np.zeros((len(spec),M-1))
    for q,(sd,th,L,am) in enumerate(spec): n0=HN[roots[q]]; t=np.linspace(0,L,M); w0=h2w(HP[roots[q]]+n0*.003); o=HM[:3,:3]@nrm(n0+np.array([0,.25,.1])); dn=np.array([0,-1.,0]); Y[q]=w0+o*(.010*(1-np.exp(-t/.012)))[:,None]+dn*(np.maximum(t-.010,0))[:,None]; im[q,:4]=0; sg[q]=L/(M-1)
    hS=head_world(); Y=simulate(Y,im,np.full((len(spec),M),-1.),sg,[S1,S2],1.2,dt=1/1500,th=.003,thb=.0065,mu=.3,damp=.994,closed=False,rim=False,stiff=(1e-10,1,2e-6,1))
    for q,(sd,th,L,am) in enumerate(spec):
        n=int(30+30*rng.random()); m=72; t=np.linspace(0,1,m); C=np.stack([np.interp(t,np.linspace(0,1,M),Y[q][:,c]) for c in range(3)],1); T=nrm(np.gradient(C,axis=0)); a=nrm(np.cross(T,HM[:3,:3]@[0,0,1.])); b=np.cross(T,a); s=t*L; h=1 if sd>0 else -1; dp=p-p[roots[q]]; c=np.where((p[:,0]*sd>0)&(np.abs(hl-7)<6)&(dp[:,1]>-4)&(dp[:,1]<30)&(np.abs(dp[:,2])<26))[0]; ri=rng.choice(c,n); w0=h2w(HP[ri]); wl=.062+.022*rng.random(); ph=rng.normal(0,.28,n)[:,None]+rng.uniform(0,6); g=am*ss(.02,.12,s)*(.55+.65*t)*rng.normal(1,.10,n)[:,None]; A=ph+2*np.pi*s/wl; X=C[None]+a*(np.cos(A)*g)[...,None]+b*(np.sin(A)*g*h)[...,None]; X=X-(np.cos(ph)*g)[...,None]*0+(w0[:,None]-X[:,:1])*np.exp(-(s/.034)**2)[None,:,None]; X=X+rng.normal(0,.0014,(n,3))[:,None]*(ss(.01,.05,s)*(.6+1.1*t))[None,:,None]+np.stack([gf(rng.normal(0,1,(n,m)),8,axis=1)*3 for _ in range(3)],-1)*(.0016*ss(.01,.08,s))[None,:,None]; ct=rng.uniform(.78,1,n); qf=t[None]*ct[:,None]*(m-1); f=np.minimum(qf.astype(int),m-2); u=(qf-f)[...,None]; ar=np.arange(n)[:,None]; X=X[ar,f]*(1-u)+X[ar,f+1]*u; r_=np.broadcast_to(.000044*(1-.7*t**3)*(.25+.75*ss(.002,.028,s)),(n,m)); out.append(np.concatenate([X,r_[...,None]],-1))
    return np.concatenate(out)
def head_world(): return None
def brows():
    """眉：弧に沿って寝た短い毛"""
    p=(HP-E)*1e3; fm=(p[:,2]>-25)&(p[:,1]>-5)&(p[:,1]<45); kd=KD(p[fm][:,:2]); Pf,Nf=HP[fm],HN[fm]; out=[]
    for sx in (1,-1):
        n=560; t=rng.random(n)**.9; w=np.interp(t,[0,.12,.55,1],[2.6,3.6,2.9,.7]); v=rng.uniform(-1,1,n); cx=np.interp(t,[0,.35,.68,1],[12.5,25,38.5,51.]); cy=np.interp(t,[0,.35,.68,1],[18.0,21.8,23.8,18.6]); cy=np.interp(t,np.linspace(0,1,9),gf(np.interp(np.linspace(0,1,9),[0,.35,.68,1],[18.,21.8,23.8,18.6]),.6)); ang=np.radians(np.interp(t,[0,.15,.6,1],[62,30,2,-28])-v*16+rng.normal(0,7,n)); l=np.interp(t,[0,.2,.7,1],[5.0,7.2,6.8,4.4])*rng.uniform(.75,1.15,n); m=9; s=np.linspace(0,1,m); X=np.zeros((n,m,4))
        for k in range(m):
            a=ang-np.radians(22)*s[k]; x=cx+np.cos(ang-.2*s[k])*l*s[k]; y=cy+v*w+np.sin(a)*l*s[k]; i=kd.query(np.stack([sx*x,y],1))[1]; X[:,k,:3]=Pf[i]+Nf[i]*(.00012+.0009*np.sin(s[k]*2.6)[None]*rng.uniform(.6,1.2,(n,1)))
        X[...,:3]=gf(X[...,:3],1.0,axis=1); X[...,3]=.000034*(1-.75*s**2); out.append(X)
    X=np.concatenate(out); X[...,:3]=h2w(X[...,:3]); return X
def lashes():
    out=[]
    for sd,sx in (('l',1),('r',-1)):
        L=d_['lid'+sd]; c=d_['c'+sd]; nb=len(L); 
        for up,n,ln in ((1,210,9.6),(0,90,4.6)):
            for k in range(n):
                t=(k+rng.uniform(.1,.9))/n; a=(t*.90+.05)*np.pi*(1 if up else -1); f=(a+np.pi)/(2*np.pi)*nb-.5; i=int(np.floor(f))%nb; p=L[i]*(1-f%1)+L[(i+1)%nb]*(f%1); o=(p-c)*[1,1,0]; o=nrm(o); outer=1-t if up else 1-t   # t=0 が外側
                lo_=ln*1e-3*(.52+.60*np.sin(np.pi*min(1,t*.62+.36)) if up else .8)*rng.uniform(.82,1.1); fan=np.array([sx*(.75*(1-t)-.42*t),0,0]); d0=nrm(np.array([0,-.30 if up else -.35,1.])+fan*.8+np.array([0,o[1]*.25,0])+rng.normal(0,.05,3)); d1=nrm(np.array([0,.95 if up else -.55,.55])+fan*.9); m=8; s=np.linspace(0,1,m); q=[p+np.array([0,0,.0002])]
                for j in range(1,m): q.append(q[-1]+nrm(d0*(1-s[j])**1.2+d1*s[j]**.9)*lo_/(m-1))
                out.append(np.c_[np.array(q),(.000078 if up else .000048)*(1-.80*s**1.5)])
    X=np.stack(out); X[...,:3]=h2w(X[...,:3]); return X
if __name__=='__main__':
    t=time.time(); what=sys.argv[1:] or ['hair','loose','face']
    if 'hair' in what: X,col=build(); write_curves('hair.crv',X,col); print('髪',X.shape,'%.1fs'%(time.time()-t))
    if 'loose' in what: X=tendrils(); q=rng.normal(0,1,(len(X),2)); write_curves('loose.crv',X,np.stack([.72+.10*q[:,0],.60+.08*q[:,0]-.03*q[:,1],.52+.07*q[:,0]-.05*q[:,1]],1).clip(.36,1.1)); print('後れ毛',X.shape,'%.1fs'%(time.time()-t))
    if 'face' in what: write_curves('brows.crv',brows()); write_curves('lashes.crv',lashes()); print('眉・睫毛 %.1fs'%(time.time()-t))
