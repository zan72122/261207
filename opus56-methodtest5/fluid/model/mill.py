"""water wheel, flume trestle and mill house. Each function returns list of (mesh, palette name, seed) boards."""
import numpy as np
from geo import *; from layout import *
def seg_ring(r0,r1,z0,z1,a0,a1,k=6):
    a=np.linspace(a0,a1,k); v=[];
    for r,z in ((r0,z0),(r1,z0),(r1,z1),(r0,z1)): v.append(np.stack([r*np.cos(a),r*np.sin(a),np.full(k,z)],1))
    v=np.concatenate(v); f=[]
    for s in range(4):
        for i in range(k-1): a_=s*k+i;b=((s+1)%4)*k+i; f+=[[a_,a_+1,b+1],[a_,b+1,b]]
    f+=[[0,k,2*k],[0,2*k,3*k],[k-1,3*k-1,2*k-1],[k-1,4*k-1,3*k-1]]
    f=np.array(f); v3=v[f].reshape(-1,3); f=np.arange(len(v3)).reshape(-1,3); m=M(v3,f)
    n=np.cross(m['v'][1::3]-m['v'][0::3],m['v'][2::3]-m['v'][0::3]); c=m['v'].mean(0); s=((m['v'][0::3]-c)*n).sum(1).sum()
    if s<0: m['f']=m['f'][:,::-1]
    return m
def plank(p0,p1,w,t,up,seed,wob=.004,bev=.006,div=4):
    p0=np.asarray(p0,float);p1=np.asarray(p1,float);d=p1-p0;L=np.linalg.norm(d);R=rot_to(d,up); return boxm((p0+p1)/2,(t/2,w/2,L/2),R,bev if bev>=1 else .3,(1,1,div),seed,wob)
def wheel():
    w=WHEEL;R,Ri,W,th,n=w['R'],w['Ri'],w['W'],w['th'],w['n'];o=[];hw=W/2;r=np.random.default_rng(3)
    for s in (-1,1):
        for layer in range(1):
            for i in range(10):
                a0=2*np.pi*(i+.012)/10;a1=2*np.pi*(i+.988)/10; z=s*(hw+th*.55); o.append((seg_ring(Ri-.075,R+.018,z-th*.5,z+th*.5,a0,a1,9),'wood',r.integers(999)))
                a0+=np.pi/10;a1+=np.pi/10; z=s*(hw+th*1.35); o.append((seg_ring(R-.10,R+.022,z-th*.32,z+th*.32,a0,a1,9),'woodDark',r.integers(999))); 
    m=2*n
    for i in range(m):
        a0=2*np.pi*(i+.02)/m;a1=2*np.pi*(i+.98)/m;o.append((seg_ring(Ri-th,Ri,-hw,hw,a0,a1,3),'wood',r.integers(999)))
    for i in range(n):
        a=2*np.pi*i/n;da=w['tilt']*2*np.pi/n;rm=Ri+(R-Ri)*.45; p=lambda rr,aa:np.array([rr*np.cos(aa),rr*np.sin(aa),0]); z=np.array([0,0,hw])
        for q0,q1 in ((p(Ri-.01,a),p(rm+.01,a)),(p(rm,a),p(R,a-da))):
            d=q1-q0;L=np.linalg.norm(d);d/=L;nr=np.cross([0,0,1],d); Rm=np.stack([d,nr,[0,0,1]],1); o.append((boxm((q0+q1)/2,(L/2,th*.42,hw),Rm,.3,(1,1,3),int(r.integers(99)),.003),'wood',r.integers(999)))
    for s in (-1,1):
        for i in range(4):
            a=np.pi*i/4+.13; d=np.array([np.cos(a),np.sin(a),0]); z=s*(hw+th*.55); e=np.array([-d[1],d[0],0]);
            for off in (-.085,.085): o.append((plank(-d*(Ri+.02)+e*off+[0,0,z+s*.028*(i%2)],d*(Ri+.02)+e*off+[0,0,z+s*.028*(i%2)],.085,.05,[0,0,1],int(r.integers(99)),.004,.3,6),'woodDark',r.integers(999)))
    o.append((tube([[0,0,-hw-.42],[0,0,hw+.55]],.095,10),'woodDark',5))
    for z in (-hw-.36,-hw-.1,hw+.1,hw+.30): o.append((tube([[0,0,z-.02],[0,0,z+.02]],.104,20),'iron',6))
    return o
def L2W(c): return np.stack([WA,WT,[0,0,1]],1),np.asarray(c,float)
def place(m,c): R,c=L2W(c); return M(m['v']@R.T+c,m['f'])
def flume():
    """boards of the trough; same floor and sides as the collision shape in world.py"""
    c=WHEEL['c']; o=[]; r=np.random.default_rng(5); y0,y1=.32,2.75; fw=.21; sl=.035; ln=y1-y0; mid=(y0+y1)/2; f=lambda y:FLUME_Z-WHEEL['c'][2]+(y-mid)*np.sin(sl)
    for i in range(3):
        a=(i-1)*.165; o.append((plank([a,y0,f(y0)-.03],[a,y1,f(y1)-.03],.16,.055,[0,0,1],i,.004,.3,10),'wood',i))
    for s in (-1,1):
        for k in range(2): o.append((plank([s*(fw+.028),y0-.0,f(y0)+.005+.118*k],[s*(fw+.028),y1,f(y1)+.005+.118*k],.116,.05,[1,0,0],7+k+s,.005,.3,10),'wood',10+k+s))
    for y in (.55,1.15,1.8,2.5):
        o.append((plank([-fw-.12,y,f(y)-.085],[fw+.12,y,f(y)-.085],.07,.07,[0,0,1],int(y*10),.003),'woodDark',20))
        for s in (-1,1): o.append((plank([s*(fw+.085),y,f(y)-.11],[s*(fw+.085),y,f(y)+.26],.06,.06,[1,0,0],int(y*20)+s,.003),'woodDark',21))
        o.append((plank([-fw-.13,y,f(y)+.245],[fw+.13,y,f(y)+.245],.055,.05,[0,0,1],int(y*30),.003),'woodDark',22))
    zg=-1.75
    for y in (1.62,):
        for s in (-1,1): o.append((plank([s*(fw+.02),y,f(y)-.12],[s*(fw+.26),y+.02,zg],.10,.10,[1,0,0],31+s,.006,.3,6),'woodDark',31+s))
        o.append((plank([-fw-.17,y+.01,f(y)-.165],[fw+.21,y+.01,f(y)-.165],.13,.10,[0,0,1],37,.005),'woodDark',37)); o.append((plank([-(fw+.05),y+.06,f(y)-.45],[fw+.2,y+.06,-.75],.075,.04,[0,1,0],35,.004),'woodDark',35)); o.append((plank([-(fw+.18),y-.05,-.72],[fw+.18,y-.05,-.72],.08,.05,[0,1,0],36,.004),'woodDark',36))
    return [(place(m,c),p,s) for m,p,s in o]
def house():
    c=WHEEL['c'].copy(); c[2]=0; o=[]; r=np.random.default_rng(9); u0,u1=.84,3.25; t0,t1=-1.55,1.65; zb,zs,zw=.05,1.18,2.62
    # rubble stone base: individual stones on four faces
    core=boxm(((u0+u1)/2,(t0+t1)/2,(zb+zs)/2),((u1-u0)/2-.05,(t1-t0)/2-.05,(zs-zb)/2),None,.05); o.append((core,'mortar',0))
    def course(p,ax,L,nout):
        z=zb-.05
        while z<zs-.02:
            h=min(r.uniform(.13,.22),zs-z); x=-.02
            while x<L:
                w=min(r.uniform(.16,.42),L-x+.03); q=np.array(p,float)+np.array(ax)*(x+w/2)+[0,0,z+h/2]; m=rock((0,0,0),(w/2*1.02,.085,h/2*1.02),int(r.integers(1e6)),2,.85,6,.05,0,rz=0,tilt=.03,smooth=.05,cut=(.82,.98)); R=np.stack([ax,-np.array(nout),[0,0,1]],1).astype(float); o.append((M(m['v']@R.T+q,m['f'] if np.linalg.det(R)>0 else m['f'][:,::-1]),'stoneWall',int(r.integers(999)))); x+=w
            z+=h
    course((u0,t0,0),(0,1,0),t1-t0,(-1,0,0)); course((u1,t0,0),(0,1,0),t1-t0,(1,0,0)); course((u0,t0,0),(1,0,0),u1-u0,(0,-1,0)); course((u0,t1,0),(1,0,0),u1-u0,(0,1,0))
    # plaster + timber frame
    ridge=4.05; um=(u0+u1)/2; o.append((boxm((um,(t0+t1)/2,(zs+zw)/2),((u1-u0)/2-.02,(t1-t0)/2-.02,(zw-zs)/2),None,.05,(22,28,14),4,.012),'plaster',1))
    for t in (t0+.02,t1-.02): # gable triangles as thin prisms
        A,B_,C_=np.array([u0+.02,t,zw]),np.array([u1-.02,t,zw]),np.array([um,t,ridge-.10]); n=18; id={}; v=[]; f=[]
        for a in range(n+1):
            for b in range(n+1-a): id[a,b]=len(v); v.append(A+(B_-A)*a/n+(C_-A)*b/n)
        for a in range(n):
            for b in range(n-a):
                f.append([id[a,b],id[a+1,b],id[a,b+1]])
                if a+b<n-1: f.append([id[a+1,b],id[a+1,b+1],id[a,b+1]])
        v=np.array(v)+[0,-.02 if t<0 else .02,0]; f=np.array(f); o.append((M(v,f if t<0 else f[:,::-1]),'plaster',2))
    def beam(a,b,w=.13,t=.11,up=(0,0,1),s=0): o.append((plank(a,b,w,t,up,s,.008,.25,6),'woodDark',s))
    for u,nx in ((u0,-1),(u1,1)):
        for t in np.linspace(t0+.05,t1-.05,5): beam([u,t,zs],[u,t,zw],.13,.10,(1,0,0),int(t*50)+99)
        for z in (zs+.05,zw-.05,(zs+zw)/2+.12): beam([u,t0-.05,z],[u,t1+.05,z],.12,.11,(1,0,0),int(z*77))
        beam([u,t0+.1,zs+.1],[u,t0+.78,zw-.1],.10,.085,(1,0,0),5); beam([u,t1-.1,zs+.1],[u,t1-.78,zw-.1],.10,.085,(1,0,0),6)
    for t in (t0,t1):
        for u in np.linspace(u0+.05,u1-.05,5): beam([u,t,zs],[u,t,zw],.13,.10,(0,1,0),int(u*60))
        for z in (zs+.05,zw-.05,(zs+zw)/2+.12): beam([u0-.05,t,z],[u1+.05,t,z],.12,.11,(0,1,0),int(z*79))
        beam([um,t,zw],[um,t,ridge-.12],.12,.10,(0,1,0),8); beam([u0+.1,t,zw+.05],[um,t,ridge-.55],.1,.09,(0,1,0),9); beam([u1-.1,t,zw+.05],[um,t,ridge-.55],.1,.09,(0,1,0),10)
    # window facing the front gable, warm light inside, shutters and flower box
    for (cu,ct,n,wd) in ((um-.02,t0,(0,-1,0),.62),(u0,.85,(-1,0,0),.46)):
        n=np.array(n,float); ax=np.cross([0,0,1],n); p=np.array([cu,ct,1.98]); R=np.stack([ax,-n,[0,0,1]],1); bx=lambda q,h,pn,s=0:o.append((boxm(p+R@np.array(q),h,R,.2),pn,s))
        gx,gz=np.meshgrid(np.linspace(-wd/2,wd/2,15),np.linspace(-.31,.31,15),indexing='ij'); id=np.arange(225).reshape(15,15); q4=np.stack([id[:-1,:-1],id[1:,:-1],id[1:,1:],id[:-1,1:]],-1).reshape(-1,4); T2=lambda q:np.concatenate([q[:,[0,1,2]],q[:,[0,2,3]]]); put=lambda v,f,pn,s=0:o.append((M(p+np.asarray(v)@R.T,f),pn,s))
        put(np.stack([gx,0*gx-.0615,gz],-1).reshape(-1,3),T2(q4),'glow')
        for s in (-1,1): # linen curtains, tied back, lit from the room
            u=np.linspace(0,1,25); w=np.linspace(0,1,14); U,Wv=np.meshgrid(u,w,indexing='ij'); wdt=np.interp(Wv,[0,.45,1],[.12,.075,.15]); X=s*(wd/2-U*wdt); Yv=-.0705-.006*np.cos(U*2*np.pi*4); id=np.arange(25*14).reshape(25,14); q5=np.stack([id[:-1,:-1],id[1:,:-1],id[1:,1:],id[:-1,1:]],-1).reshape(-1,4); q5=q5 if s<0 else q5[:,::-1]; put(np.stack([X,Yv,-.31+.62*Wv],-1).reshape(-1,3),T2(q5),'curtain',s+2)
        for x,h,r_,k in ((-.05,.13,.034,0),(.045,.09,.040,1),(.11,.16,.020,2)): # jug, bowl and bottle on the sill
            z=np.linspace(0,1,9); rr=r_*np.array([[.55,.9,1.,1.,.85,.62,.55,.62,.70],[.45,.7,.86,.95,1.,1.,.98,.96,.96],[.9,1.,1.,1.,.9,.55,.36,.34,.38]][k]); m=tube(np.stack([0*z+x,0*z,-.285+h*z],1),rr,10); v=np.array(m['v']); v[:,1]=v[:,1]*.18-.0705; put(v,m['f'],'woodDark',30+k)

        for s in (-1,1): bx((s*wd/2,-.085,0),(.032,.045,.34),'woodDark',s+3); bx((0,-.085,s*.32),(wd/2+.05,.05,.035),'woodDark',s+6)
        bx((0,-.08,0),(.016,.022,.30),'woodDark',11); bx((0,-.08,.02),(wd/2,.022,.014),'woodDark',12)
        for s in (-1,1):
            for k in range(3): bx((s*(wd/2+.10+.085*k),-.075,0),(.040,.015,.33),'shutter',13+k)
            for z in (-.2,.2): bx((s*(wd/2+.185),-.10,z),(.125,.012,.025),'shutter',17)
        bx((0,-.20,-.43),(wd/2+.10,.085,.075),'wood',18)
    # roof: rows of wooden shingles over a closed deck
    ov=.34; sl=np.array([um-(u0-ov),0,ridge-(zw-.20)]); 
    for s in (-1,1):
        e=np.array([um+s*(um-u0+ov),0,zw-.20]); top=np.array([um,0,ridge]); d=e-top; L=np.linalg.norm(d); d/=L; nn=np.array([s*abs(d[2]),0,abs(d[0])]); nn/=np.linalg.norm(nn); ty=np.array([0,1.,0]); R=np.stack([d,ty,nn],1); 
        if np.linalg.det(R)<0: R[:,1]*=-1
        o.append((boxm(top+d*L/2-nn*.05+[0,(t0+t1)/2,0],(L/2,(t1-t0)/2+ov,.03),R,.2),'woodDark',40))
        rows=15; 
        for i in range(rows+1):
            x=L-(i*L/rows); y=t0-ov
            while y<t1+ov:
                w=r.uniform(.09,.17); h=L/rows*1.75; q=top+d*(x-h/2+.05+r.uniform(-.02,.02))+[0,y+w/2,0]+nn*(.028+r.uniform(0,.008)); 
                if x-h/2>-.05: RR=R@rotm([0,1,0],-.075*(1 if np.linalg.det(R)>0 else 1))@rotm([0,0,1],r.normal()*.03); o.append((boxm(q,(h/2,w/2-.004,.011),RR,.3,(2,1,1),int(r.integers(9999)),.004),'shingle',int(r.integers(999))))
                y+=w
    for y in np.arange(t0-ov,t1+ov,.36): o.append((tube(np.array([[um,y-.01,ridge+.035],[um,y+.38,ridge+.04]]),.075,8),'wood',int(y*9)+60))
    for s in (-1,1):
        for t in (t0-ov-.01,t1+ov+.01): a=np.array([um,t,ridge-.02]);b=np.array([um+s*(um-u0+ov+.05),t,zw-.24]); o.append((plank(a,b,.16,.045,[0,1,0],int(t*9)+s,.006,.3,6),'woodDark',50))
    # axle bearing post between wheel and wall, and an outer bearing frame
    return [(place(m,c),p,s) for m,p,s in o]
def bearing():
    c=WHEEL['c']; a=-(WHEEL['W']/2+.30); o=[]
    for s in (-1,1): o.append((plank([a,s*.13,-.02],[a,s*.52,-1.55],.12,.11,[1,0,0],s+3,.006,.3,6),'woodDark',s+70))
    o.append((plank([a,-.32,-.125],[a,.32,-.125],.14,.13,[0,0,1],5,.006),'woodDark',72)); o.append((plank([a-.01,-.42,-.95],[a-.01,.42,-.95],.09,.06,[0,0,1],6,.006),'woodDark',73))
    return [(place(m,c),p,s) for m,p,s in o]
