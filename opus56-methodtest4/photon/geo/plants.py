"""庭：薔薇・葉・生垣・糸杉・遠い木立・芝・水に浮く花びら。数を持つ物はすべて複製で置く。"""
from kit import *; from layout import *; import arch
rng=np.random.default_rng(29); ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((np.asarray(x,float)-a)/(b-a),0,1))
def patch(P): # (nu,nv,3)
    n,m=P.shape[:2]; return P.reshape(-1,3),grid_faces(n,m)
def petal(W,L,cup,curl,ruf=0,sd=0,nu=13,nv=13):
    """一枚の花びら。根元が原点、+Y へ伸び、+Z が外側"""
    u=np.linspace(-1,1,nu)[:,None]; v=np.linspace(0,1,nv)[None]; w=W*(np.sin(np.clip(v*.93+.045,0,1)**.62*np.pi)**.62*.92+.10*(1-v)); tip=1-.10*np.abs(u)**2.2+.035*np.exp(-(u/.22)**2)*-1; y=L*v*tip; x=w*u; an=cup*u*u; z=-W*an*.9*np.sin(np.pi*np.clip(v*.8+.1,0,1))+L*curl*ss(.55,1,v)*(v-.55)*(1+.8*u*u)+ruf*np.sin(u*5+sd)*ss(.5,1,v)*W; y=y-L*curl*.35*ss(.7,1,v)*(1+.6*u*u)*(v-.6); return np.stack([np.broadcast_to(x,(nu,nv)),np.broadcast_to(y,(nu,nv)),np.broadcast_to(z,(nu,nv))],-1)
def rose(R=.032,n=34,open_=1.,sd=0):
    r=np.random.default_rng(sd); P=[];C=[]
    for i in range(n):
        t=i/(n-1); a=i*2.39996+r.normal(0,.10); rad=R*(.05+.40*t**1.15); tilt=np.radians((4+ 74*t**1.7)*open_+r.normal(0,3)); L=R*(.86+.34*t)*(1-.22*t*t); W=R*(.30+.52*t**.8); q=petal(W,L,.95-.55*t,(.05+.75*t**1.5)*open_,.05+.06*t,r.uniform(0,6)); 
        q=q.reshape(-1,3); q[:,2]+=0; X=rot([1,0,0],np.degrees(tilt)); q=q@X.T; q=q+[0,R*.12*(1-t)+R*.02,rad]; q=q@rot([0,1,0],np.degrees(a)).T; P.append((q,grid_faces(13,13))); v=np.tile(np.linspace(0,1,13),13); C.append(np.stack([v,np.full(169,t)],1))
    # 萼と茎
    for k in range(5): q=petal(R*.11,R*.62,.3,.5,0,0,7,9).reshape(-1,3)@rot([1,0,0],112).T@rot([0,1,0],72*k).T; P.append((q-[0,R*.03,0],grid_faces(7,9))); C.append(np.full((63,2),-1.))
    p,i=lathe(np.stack([np.array([0,.12,.15,.11,.03,.03])*R,np.array([.1,.04,-.08,-.2,-.26,-.8])*R],1),12,closed=False); p,i=weld_axis(p,i); P.append((p,i)); C.append(np.full((len(p),2),-1.)); p,i=merge(P); return p,i,np.concatenate(C)
def rose_col(C,base,deep,edge):
    v,t=C.T; k=np.clip(.75*(1-v)+.35*(1-t),0,1)[:,None]; e=ss(.82,1,v)[:,None]*.35; c=oklch(*base)*(1-k)+oklch(*deep)*k; c=c*(1-e)+oklch(*edge)*e; g=(v<0)[:,None]; return np.where(g,oklch(.55,.10,128),c)
def leaf(L=.03,W=.011,fold=.35,droop=.3,nu=7,nv=11,ser=.06):
    u=np.linspace(-1,1,nu)[:,None]; v=np.linspace(0,1,nv)[None]; w=W*np.sin(np.pi*v**.78)**.85*(1+ser*np.where(np.arange(nv)%2,1,-1)[None]*(np.abs(u)>.9)); x=u*w; z=-L*droop*v*v+fold*np.abs(x)-0.02*W*np.cos(v*28)*np.abs(u); vein=1-.55*np.exp(-(u/.10)**2)-.18*(np.cos(v*30-np.abs(u)*5)>.75); return np.stack([np.broadcast_to(x,(nu,nv)),np.broadcast_to(z,(nu,nv)),np.broadcast_to(L*v,(nu,nv))],-1),np.clip(np.broadcast_to(vein,(nu,nv)),0,1)
def rose_spray(sd):
    r=np.random.default_rng(sd); P=[];A=[]; n=5+2*(sd%2); S=.075
    for k in range(n): # 羽状複葉
        t=1 if k==n-1 else (k//2+1)/(n//2+1); s=0 if k==n-1 else (1 if k%2 else -1); q,a=leaf(.034*(.8+.3*t)*r.uniform(.9,1.1),.0115*(.85+.25*t),.32,.30+.2*r.random()); q=q.reshape(-1,3)@rot([0,0,1],r.normal(0,14)).T@rot([0,1,0],s*62).T; P.append((q+[0,.004-.018*t*t,S*t],grid_faces(7,11))); A.append(a.ravel())
    p,i=tube(np.stack([0*np.linspace(0,1,5),.004-.018*np.linspace(0,1,5)**2,S*np.linspace(0,1,5)],1),.0007,5); P.append((p,i)); A.append(np.full(len(p),.4)); p,i=merge(P); return p,i,np.concatenate(A)
def box_spray(sd,n=26,L=.017,S=.07):
    r=np.random.default_rng(sd); P=[];A=[]
    for k in range(n): t=(k+1)/n; q,a=leaf(L*r.uniform(.8,1.1),L*.30,.25,.2,5,6,0); q=q.reshape(-1,3)@rot([1,0,0],-r.uniform(5,40)).T@rot([0,1,0],r.uniform(38,75)*(1 if k%2 else -1)).T@rot([0,0,1],k*137.5).T; P.append((q+[0,0,S*t],grid_faces(5,6))); A.append(a.ravel())
    p,i=merge(P); return p,i,np.concatenate(A)
def cypress_spray(sd,n=70,S=.22):
    r=np.random.default_rng(sd); P=[];A=[]
    for k in range(n): t=r.random(); a=r.uniform(0,6.28); L=.055*(1.1-.5*t); w=.0045; d=nrm([np.cos(a)*.55,np.sin(a)*.55,1]); s=nrm(np.cross(d,r.normal(0,1,3))); b=np.array([0,0,S*t]); q=np.stack([b-s*w,b+s*w,b+d*L*.6+s*w*1.2,b+d*L*.6-s*w*1.2,b+d*L]); P.append((q,np.array([[0,1,2],[0,2,3],[3,2,4]]))); A.append(np.full(5,r.uniform(.3,1)))
    p,i=merge(P); return p,i,np.concatenate(A)
def frame(z,up,roll,s,p):
    """+Z を z に向ける変換列"""
    z=nrm(z); x=nrm(np.cross(up,z)); y=np.cross(z,x); c,q=np.cos(roll)[:,None],np.sin(roll)[:,None]; X=x*c+y*q; Y=-x*q+y*c; return np.concatenate([np.stack([X,Y,z],2)*np.asarray(s)[:,None,None],p[:,:,None]],2)
def frameY(y,roll,s,p):
    M=frame(y,np.tile([.31,.2,.93],(len(p),1)),roll,s,p); R=M[:,:,:3]; return np.concatenate([np.stack([R[:,:,1],R[:,:,2],R[:,:,0]],2),M[:,:,3:]],2)
def rnd(n,s=1.): return rng.normal(0,s,(n,3))
LINES=[]
def inst(mesh,mat,name,M): write_inst(name,M); LINES.append(f'inst {mesh} {mat} {name}')
def build():
    # 部品
    for k in range(3): p,i,a=rose_spray(k); write_mesh(f'spray{k}.msh',p,i,vnormals(p,i),None,a)
    for k in range(2): p,i,a=box_spray(k); write_mesh(f'box{k}.msh',p,i,None,None,a); p,i,a=cypress_spray(k); write_mesh(f'cyp{k}.msh',p,i,None,None,a); p,i,a=box_spray(10+k,22,.045,.20); write_mesh(f'big{k}.msh',p,i,None,None,a)
    kinds=dict(a=((.93,.040,85),(.88,.095,78),(.95,.028,70)),b=((.88,.065,42),(.80,.110,38),(.93,.040,60)))
    for q,(k,cs) in enumerate(kinds.items()):
        for o,(op,n) in enumerate(((1.,36),(.74,30),(.36,20))): p,i,c=rose(.036-.006*o,n,op,sd=q*7+o); write_mesh(f'rose_{k}{o}.msh',p,i,vnormals(p,i),rose_col(c,*cs))
    # 回廊の柱と迫縁を這う薔薇
    x0,x1=arch.LX[0],arch.LX[1]; cx=(x0+x1)/2; ys=arch.LF+arch.SP; zf=arch.LZ; stems=[]
    base=[(x0-.42,PAVE_Y,zf+.52),(x0-.34,.1,zf+.30),(x0-.24,.7,zf+.12),(x0-.16,1.3,zf+.10),(x0-.12,1.75,zf+.09)]
    for j in range(5):
        a=np.linspace(np.pi*.97,np.pi*(.55-.10*j),7); R=.90+.07*j+.03*np.sin(np.arange(7)*2+j); o=[(cx+r*np.cos(t),ys+r*np.sin(t),zf+.09+.02*np.sin(3*t+j)) for r,t in zip(R,a)]; stems.append(spline(np.array(base)+rng.normal(0,.035,(5,3))+[.05*j-.1,0,0],40).tolist()+spline(np.array(o),60).tolist())
    for j in range(5): b=np.array([(x0-.45+.03*j,PAVE_Y,zf+.5),(x0-.52-.05*j,.5+.1*j,zf+.22),(x0-.42+.02*j,1.2+.12*j,zf+.10),(x0-.38-.12*(j%3),1.9+.16*j,zf+.09),(x0-.25+.25*(j%2),2.5+.08*j,zf+.09)]); stems.append(spline(b+rng.normal(0,.02,b.shape),80).tolist())
    T=[tube(np.array(s),np.linspace(.0085,.0028,len(s)),7) for s in stems]; p,i=merge(T); write_mesh('rose_stem.msh',p,i,vnormals(p,i))
    A=np.concatenate([np.array(s)[4:] for s in stems]); D=np.concatenate([np.gradient(np.array(s),axis=0)[4:] for s in stems])
    def foliage(A,n,sp,out,sz,tag,mat='leaf'):
        k=rng.integers(0,len(A),n); q=A[k]+rnd(n)*sp; z=nrm(np.asarray(out)*np.ones((n,3))+rnd(n,.55)+[0,.15,0]); up=nrm(np.array([0,1,.4])+rnd(n,.35)); M=frame(z,up,rng.normal(0,.5,n),rng.uniform(*sz,n),q); 
        for h in range(3): inst(f'spray{h}.msh',mat,f'{tag}{h}.inst',M[h::3])
        return k
    foliage(A,5200,np.array([.065,.075,.035]),[0,0,.8],(.75,1.35),'cl')
    n=120; k=rng.integers(20,len(A),n); q=A[k]+rnd(n)*[.07,.08,.02]+[0,0,.075]; M=frameY(nrm(np.array([-.25,.30,1.])+rnd(n,.35)),rng.uniform(0,6.28,n),rng.uniform(.8,1.35,n),q); o=rng.choice(3,n,p=[.55,.28,.17])
    for h in range(3): inst(f'rose_a{h}.msh','petal',f'cla{h}.inst',M[o==h])
    # 生垣と、その前の薔薇の植え込み
    def hedge(x0,x1,z0,z1,h,n,tag):
        ar=np.array([(x1-x0)*(z1-z0),(x1-x0)*h,(z1-z0)*h,(z1-z0)*h]); f=rng.choice(4,n,p=ar/ar.sum()); u,v=rng.random((2,n)); q=np.select([(f==0)[:,None],(f==1)[:,None],(f==2)[:,None],(f==3)[:,None]],[np.stack([x0+u*(x1-x0),0*u+h,z0+v*(z1-z0)],1),np.stack([x0+u*(x1-x0),v*h,0*u+z1],1),np.stack([0*u+x1,u*h,z0+v*(z1-z0)],1),np.stack([0*u+x0,u*h,z0+v*(z1-z0)],1)]); nn=np.array([[0,1,0],[0,0,1],[1,0,0],[-1,0,0.]])[f]; q=q-nn*(.045+.03*rng.random((n,1)))+[0,PAVE_Y,0]; M=frame(nrm(nn+rnd(n,.42)),nrm(rnd(n)),rng.uniform(0,6,n),rng.uniform(.8,1.3,n),q); [inst(f'box{h}.msh','hedge',f'{tag}{h}.inst',M[h::2]) for h in range(2)]
        a,b=np.array([x0+.05,PAVE_Y,z0+.05]),np.array([x1-.05,PAVE_Y+h-.05,z1-.05]); w=arch.B(); w.box(a,b); return w
    w=[hedge(-7.6,-.55,-5.9,-5.1,.98,62000,'hg'),hedge(-2.55,-2.0,-3.35,-2.8,.62,6500,'hs'),hedge(-7.6,-3.4,-3.9,-3.45,.46,26000,'hl')]; P=[];I=[];c=0
    for b in w:
        for p,i in zip(b.P,b.I): P.append(p);I.append(np.asarray(i));
    p=np.concatenate(P); i=np.concatenate([np.asarray(x)-(0) for x in I]); 
    off=0; J=[]
    for b in w: J+= [np.asarray(x)+off for x in b.I]; off+=b.n
    write_mesh('hedge_core.msh',p,np.concatenate(J))
    bp=[(-1.05,-3.05,.62),(-.35,-3.15,.55),(-3.35,-3.1,.55),(-4.2,-3.0,.62),(-5.2,-3.1,.6),(-1.65,-3.4,.5)]; A=[]; Q=[]
    for (x,z,h) in bp:
        m=520; d=nrm(rnd(m)*[1,.75,1]+[0,.45,0]); r=h*(.55+.45*rng.random(m)**.5); q=np.array([x,PAVE_Y+h*.42,z])+d*r[:,None]*[.72,.85,.62]; q=q[q[:,1]>PAVE_Y+.03]; A.append(q); d=nrm(rnd(26)*[1,.6,1]+[-.1,.55,.45]); Q.append((np.array([x,PAVE_Y+h*.42,z])+d*h*[.74,.88,.66],d))
    A=np.concatenate(A); n=len(A); c=np.concatenate([np.tile([x,PAVE_Y+.2,z],(1,1)) for x,z,_ in bp]); from scipy.spatial import cKDTree as KD; nn=nrm(A-c[KD(c).query(A)[1]]); M=frame(nrm(nn+rnd(n,.4)),nrm(np.array([0,1,.3])+rnd(n,.3)),rng.normal(0,.5,n),rng.uniform(.95,1.6,n),A); [inst(f'spray{h}.msh','leaf',f'bs{h}.inst',M[h::3]) for h in range(3)]
    q=np.concatenate([a for a,_ in Q]); d=np.concatenate([b for _,b in Q]); n=len(q); M=frameY(nrm(d+rnd(n,.25)),rng.uniform(0,6.28,n),rng.uniform(.9,1.45,n),q); o=rng.choice(3,n,p=[.6,.25,.15]); [inst(f'rose_b{h}.msh','petal',f'bsb{h}.inst',M[o==h]) for h in range(3)]
    # 糸杉
    trunk=[]
    for j,(x,z,h,r) in enumerate(((-2.05,-8.4,6.6,.52),(-3.75,-9.6,7.6,.58),(-5.6,-9.2,6.9,.56),(-.55,-10.2,7.4,.58),(-7.6,-11.,8.2,.62))):
        n=9000; t=rng.random(n)**.82; prof=np.interp(t,[0,.06,.25,.6,.9,1],[.55,.85,1,.74,.27,.03]); a=rng.uniform(0,6.28,n); rr=r*prof*(1+.10*np.sin(a*3+t*9)+.07*np.sin(a*7+t*23))*(.80+.22*rng.random(n)); q=np.stack([x+rr*np.cos(a),PAVE_Y+.15+t*h,z+rr*np.sin(a)],1); d=nrm(np.stack([np.cos(a)*.45,np.ones(n)*1.,np.sin(a)*.45],1)+rnd(n,.18)); M=frame(d,nrm(rnd(n)),rng.uniform(0,6,n),rng.uniform(.8,1.35,n),q); [inst(f'cyp{k}.msh','cypress',f'cy{j}_{k}.inst',M[k::2]) for k in range(2)]; s=np.linspace(0,1,24); p,i=lathe(np.stack([r*.72*np.interp(s,[0,.06,.25,.6,.9,1],[.3,.8,1,.74,.27,.0]),PAVE_Y+.1+s*h],1),20,closed=False); trunk.append((p+[x,0,z],i))
    p,i=merge(trunk); write_mesh('cyp_core.msh',p,i,vnormals(p,i))
    # 遠い木立
    M=[]
    for (x,z,r,h) in ((-9.5,-19,2.6,4.6),(-5.2,-23,3.1,5.4),(-1.2,-21,2.4,4.4),(-13.5,-24,3.4,6.),(2.4,-27,3.2,5.6),(-8.,-30,3.8,6.4),(-3.,-33,4.,6.8),(6.5,-25,3.,5.2),(-18,-29,4.,6.8)):
        for b in range(11):
            c=np.array([x,h*.62,z])+rng.normal(0,.42,3)*[r,r*.62,r]; rb=r*rng.uniform(.32,.52); n=1500; d=nrm(rnd(n)); q=c+d*rb*(.78+.25*rng.random((n,1))); q=q[q[:,1]>.2]; d=nrm(q-c); n=len(q); M.append(frame(nrm(d+rnd(n,.6)),nrm(rnd(n)),rng.uniform(0,6,n),rng.uniform(1.6,2.6,n),q))
    M=np.concatenate(M); [inst(f'big{h}.msh','treeleaf',f'tr{h}.inst',M[h::2]) for h in range(2)]
    hx=np.linspace(-70,70,240); hz=np.linspace(-68,-34,40); X,Z=np.meshgrid(hx,hz,indexing='ij'); H=ss(-34,-62,Z)*(5.2+2.4*np.sin(X*.07+1)+1.3*np.sin(X*.17+Z*.05)+.5*np.sin(X*.6+Z*.3)+.25*np.sin(X*1.7)*np.cos(Z*1.1)); p=np.stack([X,H+PAVE_Y-.05,Z],-1).reshape(-1,3); i=grid_faces(240,40); N=vnormals(p,i); i=i if N[:,1].sum()>0 else i[:,[0,2,1]]; write_mesh('hills.msh',p,i,vnormals(p,i))
    # 芝：短い葉の敷物を並べる
    P=[]; n=1500; q=rng.random((n,2))*.5-.25
    for k in range(n): a=rng.uniform(0,6.28); L=rng.uniform(.022,.05); w=.0014; d=np.array([np.cos(a),0,np.sin(a)]); s=np.array([-np.sin(a),0,np.cos(a)]); b=np.array([q[k,0],0,q[k,1]]); le=rng.uniform(.1,.8); P.append((np.stack([b-s*w,b+s*w,b+[0,L*.55,0]+d*L*le*.3+s*w*.8,b+[0,L*.55,0]+d*L*le*.3-s*w*.8,b+[0,L*.92,0]+d*L*le]),np.array([[0,1,2],[0,2,3],[3,2,4]])))
    p,i=merge(P); write_mesh('turf.msh',p,i,None,None,np.repeat(rng.uniform(.2,1,n),5)); gx=np.arange(-8.2,.1,.46); gz=np.arange(-7.6,-2.4,.46); g=np.stack(np.meshgrid(gx,gz),-1).reshape(-1,2); g=np.concatenate([g,np.stack(np.meshgrid(np.arange(-14,-9,.46),np.arange(-7.6,8,.46)),-1).reshape(-1,2)*0+[-60,-60]]) ; g=g[g[:,0]>-20]; n=len(g); M=np.zeros((n,3,4)); a=rng.integers(0,4,n)*np.pi/2; M[:,0,0]=np.cos(a);M[:,0,2]=np.sin(a);M[:,1,1]=rng.uniform(.8,1.1,n);M[:,2,0]=-np.sin(a);M[:,2,2]=np.cos(a);M[:,0,3]=g[:,0];M[:,1,3]=PAVE_Y-.03;M[:,2,3]=g[:,1]; inst('turf.msh','grass','turf.inst',M)
    # 水に浮く花びら
    d=np.load(ROOT+'/work/geo/water.npz'); H=d['H']
    for k in range(2): q=petal(.0135,.027,.55,.35,.05,k); q=np.stack([q[...,0],q[...,2]*-.75+.0012,q[...,1]-.013],-1); q[...,1]-=q[...,1].min(); p,i=patch(q); v=np.tile(np.linspace(0,1,13),13); col=oklch(.90,.06,40)*v[:,None]+oklch(.88,.11,75)*(1-v[:,None]); write_mesh(f'fpetal{k}.msh',p,i,vnormals(p,i),col)
    c=np.array([(1.12,-.35),(.25,.45),(-.15,-.55),(1.3,.55),(.62,.80),(-1.25,.72)]); n=30; j=rng.choice(6,n,p=[.28,.22,.16,.14,.12,.08]); q=c[j]+rng.normal(0,.17,(n,2)); q=np.clip(q,[-PX+.06,-PZ+.06],[PX-.06,PZ-.06]); nx,nz=H.shape; hh=H[np.clip(((q[:,0]+PX)/(2*PX)*nx).astype(int),0,nx-1),np.clip(((q[:,1]+PZ)/(2*PZ)*nz).astype(int),0,nz-1)]; a=rng.uniform(0,6.28,n); M=np.zeros((n,3,4)); M[:,0,0]=np.cos(a);M[:,0,2]=np.sin(a);M[:,1,1]=1;M[:,2,0]=-np.sin(a);M[:,2,2]=np.cos(a); M[:,:,:3]*=rng.uniform(.8,1.25,n)[:,None,None]; M[:,0,3]=q[:,0];M[:,1,3]=hh+.0004;M[:,2,3]=q[:,1]; [inst(f'fpetal{h}.msh','petal',f'fp{h}.inst',M[h::2]) for h in range(2)]
    # 縁石に落ちた花びら
    q=np.concatenate([np.stack([rng.uniform(.1,1.5,9),rng.uniform(1.26,1.60,9)],1),np.stack([rng.uniform(-.5,.0,5),rng.uniform(-1.6,-1.26,5)],1)]); n=len(q); a=rng.uniform(0,6.28,n); M=np.zeros((n,3,4)); M[:,0,0]=np.cos(a);M[:,0,2]=np.sin(a);M[:,1,1]=1;M[:,2,0]=-np.sin(a);M[:,2,2]=np.cos(a);M[:,0,3]=q[:,0];M[:,1,3]=RIM_Y+.0007;M[:,2,3]=q[:,1]; inst('fpetal0.msh','petal','fpr.inst',M)
    # 花器の一輪
    import glass; b=glass.V_VASE; st=spline(np.array([[b[0]-.012,b[1]+.018,b[2]+.006],[b[0]+.004,b[1]+.09,b[2]],[b[0]+.012,b[1]+.17,b[2]+.004],[b[0]+.030,b[1]+.235,b[2]+.016]]),30); t=nrm(st[-1]-st[-2]); p,i=tube(st,.0021,10); write_mesh('vase_stem.msh',p,i,vnormals(p,i)); inst('rose_b0.msh','petal','vr.inst',frameY(t[None]+[[.18,0,.35]],np.array([.4]),np.array([1.08]),(st[-1]+t*.026)[None])); z=np.array([[-.8,.35,.3],[.8,.25,.45]]); inst('spray0.msh','leaf','vl.inst',frame(z,np.tile([0,1,0.],(2,1)),np.zeros(2),np.array([1.,.9]),st[[19,23]]))
    open(ROOT+'/work/cache/plants.txt','w').write('\n'.join(LINES))
if __name__=='__main__': import time; t=time.time(); build(); print('庭 %.1fs'%(time.time()-t))
