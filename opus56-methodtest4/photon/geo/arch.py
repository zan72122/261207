"""泉の石組み・石畳・回廊。角は面取りし、石は一枚ずつ分ける。"""
from kit import *; from layout import *
def arc(c,r,a0,a1,n): a=np.radians(np.linspace(a0,a1,n)); return np.stack([c[0]+r*np.cos(a),c[1]+r*np.sin(a)],1)
def pnorm(p):
    d=np.gradient(p,axis=0); return nrm(np.stack([d[:,1],-d[:,0]],1))
class B: # 部品を溜める
    def __init__(s): s.P=[];s.N=[];s.I=[];s.n=0
    def add(s,P,N,I): P=np.asarray(P,float).reshape(-1,3); s.P.append(P); s.N.append(np.asarray(N,float).reshape(-1,3)); s.I.append(np.asarray(I)+s.n); s.n+=len(P)
    def strip(s,prof,nr,A,Bp,out,up=(0,1,0),bev=.004,cap=True):
        """断面 prof(外向き距離, 高さ) を A→B へ押し出す。両端は bev だけ面取り"""
        A,Bp=np.asarray(A,float),np.asarray(Bp,float); L=np.linalg.norm(Bp-A); t=(Bp-A)/L; out=np.asarray(out,float); up=np.asarray(up,float); m=len(prof); c=prof.mean(0)
        rows=[]; nn=[]
        for d,k in ((0,1),(bev*.3,.35),(bev,0),(L-bev,0),(L-bev*.3,.35),(L,1)):
            q=prof-nr*bev*k; rows.append(A+t*d+q[:,:1]*out+q[:,1:]*up); e=nr[:,:1]*out+nr[:,1:]*up; ts=t*(-1 if d<L/2 else 1); nn.append(nrm(e*(1-.7*k)+ts*k*.9))
        P=np.stack(rows); N=np.stack(nn); I=grid_faces(6,m); a=P.reshape(-1,3)[I]; g=np.cross(a[:,1]-a[:,0],a[:,2]-a[:,0]); 
        if np.einsum('ij,ij->',g,N.reshape(-1,3)[I[:,0]])<0: I=I[:,[0,2,1]]
        s.add(P,N,I)
        if cap:
            for r,sg in ((rows[0],-1),(rows[-1],1)):
                ce=r.mean(0); Q=np.concatenate([r,[ce]]); j=np.arange(m-1); s.add(Q,np.tile(t*sg,(m+1,1)),np.stack([j,j+1,np.full(m-1,m)],1))
    def box(s,a,b,bev=.006):
        a,b=np.asarray(a,float),np.asarray(b,float)
        for ax in range(3):
            u,v=(ax+1)%3,(ax+2)%3
            for sg in (0,1):
                n=np.zeros(3); n[ax]=1 if sg else -1; w=[]
                k=[(0,bev,.75),(bev,0,0),(1,0,0),(2,bev,.75)]
                U=np.array([a[u],a[u]+bev,b[u]-bev,b[u]]); V=np.array([a[v],a[v]+bev,b[v]-bev,b[v]]); D=(b[ax] if sg else a[ax]); P=np.zeros((4,4,3)); N=np.zeros((4,4,3))
                for i in range(4):
                    for j in range(4):
                        ed=(i in(0,3))+(j in(0,3)); P[i,j,u]=U[i];P[i,j,v]=V[j];P[i,j,ax]=D-(1 if sg else -1)*bev*.42*(ed>0)*(1 if ed==1 else 1.6); q=n.copy(); q[u]+=(-.6 if i==0 else .6 if i==3 else 0); q[v]+=(-.6 if j==0 else .6 if j==3 else 0); N[i,j]=q
                I=grid_faces(4,4); I=I if sg else I[:,[0,2,1]]; s.add(P,nrm(N),I)
    def write(s,name): P=np.concatenate(s.P);N=nrm(np.concatenate(s.N));I=np.concatenate(s.I); write_mesh(name,P,I,N); print(name,len(I))
def basin():
    y0,yt=-DEPTH,RIM_Y; b=B()
    # 内壁と底（モザイク）
    def quad(a,bb,c,d,n): b.add([a,bb,c,d],np.tile(n,(4,1)),[[0,1,2],[0,2,3]])
    X,Z=PX,PZ; quad((-X,y0,Z),(X,y0,Z),(X,y0,-Z),(-X,y0,-Z),(0,1,0))
    for (p,q,n) in (((-X,Z),(-X,-Z),(1,0,0)),((X,-Z),(X,Z),(-1,0,0)),((-X,-Z),(X,-Z),(0,0,1)),((X,Z),(-X,Z),(0,0,-1))): quad((p[0],y0,p[1]),(q[0],y0,q[1]),(q[0],.055,q[1]),(p[0],.055,p[1]),n)
    b.write('basin.msh'); b=B()
    # 縁石：内側へ 25mm せり出す丸い鼻、上は平ら、外は繰形
    r=.026; pr=np.concatenate([[(.0,.048),(-.012,.048)],arc((-.012+.0,yt-r),r,270,90,18)[:, :],[(.02,yt),(RIM_W/2,yt+.0004),(RIM_W-.03,yt)],arc((RIM_W-.012,yt-r),r,90,-90,18),[(RIM_W-.02,yt-2*r-.0002),(RIM_W-.024,yt-2*r-.014),(RIM_W-.05,yt-2*r-.030),(RIM_W-.052,yt-2*r-.044)]]); d=np.gradient(pr,axis=0); nr=nrm(np.stack([-d[:,1],d[:,0]],1))
    def side(A,Bb,out,L0,L1,n):
        A=np.array(A,float);Bb=np.array(Bb,float);L=np.linalg.norm(Bb-A);t=(Bb-A)/L; e=np.linspace(0,L,n+1)
        for i in range(n): b.strip(pr,nr,A+t*(e[i]+.0012),A+t*(e[i+1]-.0012),out,cap=False)
    c=RIM_W
    side((-X,0,Z),(X,0,Z),(0,0,1),0,0,5); side((X,0,-Z),(-X,0,-Z),(0,0,-1),0,0,5); side((-X,0,-Z),(-X,0,Z),(-1,0,0),0,0,4); side((X,0,Z),(X,0,-Z),(1,0,0),0,0,4)
    # 隅：断面を 90 度回す
    for (cx,cz,a0) in ((X,Z,0),(-X,Z,90),(-X,-Z,180),(X,-Z,270)):
        k=24; a=np.radians(np.linspace(a0,a0+90,k)); q=np.maximum(pr[:,0],.0)*0+pr[:,0]
        # 内角は直角のまま、外だけ四角く：対角へ伸ばした留め継ぎ
        P=[];N=[]
        for ang in a:
            u=np.array([np.cos(ang),np.sin(ang)]); s=1/max(abs(u[0]),abs(u[1])); f=(np.abs(u*s))
            sx,sz=np.sign(np.cos(np.radians(a0+45))),np.sign(np.sin(np.radians(a0+45)))
            o=pr[:,:1]; pos=np.stack([cx+sx*np.where(o[:,0]>0,o[:,0]*f[0],o[:,0]),pr[:,1],cz+sz*np.where(o[:,0]>0,o[:,0]*f[1],o[:,0])],1); mj=f[0]>f[1]+1e-6; hd=np.array([sx,0,0]) if mj else (np.array([0,0,sz]) if f[1]>f[0]+1e-6 else nrm(np.array([sx,0,sz]))); P.append(pos); N.append(nr[:,:1]*hd+nr[:,1:]*np.array([0,1,0]))
        P=np.stack(P);N=np.stack(N);I=grid_faces(k,len(pr)); g=P.reshape(-1,3)[I]; fn=np.cross(g[:,1]-g[:,0],g[:,2]-g[:,0]); I=I if np.einsum('ij,ij->',fn,N.reshape(-1,3)[I[:,0]])>0 else I[:,[0,2,1]]; b.add(P,N,I)
    # 外壁：縦に割った石と足元の繰形
    o0=RIM_W-.052; yb=PAVE_Y
    pw=np.array([(o0,.034),(o0,.02),(o0,yb+.075),(o0+.004,yb+.066),(o0+.022,yb+.058),(o0+.030,yb+.045),(o0+.030,yb-.01)]); dd=np.gradient(pw,axis=0); nw=nrm(np.stack([-dd[:,1],dd[:,0]],1))
    XX,ZZ=X,Z
    def wall(A,Bb,out,n,ext):
        A=np.array(A,float);Bb=np.array(Bb,float);L=np.linalg.norm(Bb-A);t=(Bb-A)/L;A=A-t*ext;L+=2*ext;e=np.linspace(0,L,n+1)
        for i in range(n): b.strip(pw,nw,A+t*(e[i]+.0008),A+t*(e[i+1]-.0008),out,cap=False,bev=.003)
    wall((-X,0,Z),(X,0,Z),(0,0,1),7,o0); wall((X,0,-Z),(-X,0,-Z),(0,0,-1),7,o0); wall((-X,0,-Z),(-X,0,Z),(-1,0,0),5,o0); wall((X,0,Z),(X,0,-Z),(1,0,0),5,o0)
    b.write('rim.msh')
    b=B(); y=PAVE_Y; h=.30
    for (x0,x1,z0,z1) in ((-9,9,Z+h,9),(-9,9,-2.4,-Z-h),(-9,-X-h,-Z-h,Z+h),(X+h,9,-Z-h,Z+h)): b.add([(x0,y,z1),(x1,y,z1),(x1,y,z0),(x0,y,z0)],np.tile((0,1,0),(4,1)),[[0,1,2],[0,2,3]])
    b.write('paving.msh')
    b=B(); y=PAVE_Y-.03; q=70
    for (x0,x1,z0,z1) in ((-q,q,Z+h,q),(-q,q,-q,-Z-h),(-q,-X-h,-Z-h,Z+h),(X+h,q,-Z-h,Z+h)): b.add([(x0,y,z1),(x1,y,z1),(x1,y,z0),(x0,y,z0)],np.tile((0,1,0),(4,1)),[[0,1,2],[0,2,3]])
    b.write('ground0.msh')
# ---- 回廊
LX=[.35,2.15,3.95,5.75]; LZ=-2.45; LW=-4.0; LF=PAVE_Y+.14; SP=1.52; TOP=3.3
def loggia():
    w=B(); s=B(); ar=.74; th=.30
    zf,zb=LZ,LZ-th
    for i in range(3):
        cx=(LX[i]+LX[i+1])/2; hw=(LX[i+1]-LX[i])/2; ys=LF+SP
        a=np.linspace(np.pi,0,65); ax=np.concatenate([[cx-hw],cx+ar*np.cos(a),[cx+hw]]); ay=np.concatenate([[ys],ys+ar*np.sin(a),[ys]]); n=len(ax)
        for z,nz in ((zf,1),(zb,-1)):
            P=np.stack([np.stack([ax,ay,np.full(n,z)],1),np.stack([ax,np.full(n,TOP),np.full(n,z)],1)],1); I=grid_faces(n,2); I=I[:,[0,2,1]] if nz<0 else I; g=P.reshape(-1,3)[I]; f=np.cross(g[:,1]-g[:,0],g[:,2]-g[:,0]); I=I if f[:,2].sum()*nz>0 else I[:,[0,2,1]]; w.add(P,np.tile((0,0,nz),(2*n,1)),I)
        P=np.stack([np.stack([ax,ay,np.full(n,zf)],1),np.stack([ax,ay,np.full(n,zb)],1)],1); nn=np.stack([cx-ax,np.where(np.abs(ax-cx)<ar+.001,ys-ay,-1),0*ax],1); nn[0]=nn[-1]=(0,-1,0); nn[1]=(1,0,0); nn[-2]=(-1,0,0); N=np.repeat(nrm(nn)[:,None],2,1); I=grid_faces(n,2); g=P.reshape(-1,3)[I]; f=np.cross(g[:,1]-g[:,0],g[:,2]-g[:,0]); I=np.where((np.einsum('ij,ij->i',f,N.reshape(-1,3)[I[:,0]])<0)[:,None],I[:,[0,2,1]],I); w.add(P,N,I)
        # 迫縁：前面に付く繰形の半輪
        pf=np.array([(0,0),(0,.035),(.012,.045),(.03,.045),(.04,.035),(.055,.032),(.085,.032),(.10,.045),(.125,.045),(.135,.03),(.14,0)]); T=np.linspace(0,np.pi,97); d=np.gradient(pf,axis=0); nf=nrm(np.stack([-d[:,1],d[:,0]],1)); R=ar+pf[:,0]; P=np.stack([cx+R[None]*np.cos(T)[:,None],ys+R[None]*np.sin(T)[:,None],np.broadcast_to(zf+pf[:,1],(97,len(pf)))],-1); N=np.stack([nf[None,:,0]*np.cos(T)[:,None],nf[None,:,0]*np.sin(T)[:,None],np.broadcast_to(nf[:,1],(97,len(pf)))],-1); I=grid_faces(97,len(pf)); g=P.reshape(-1,3)[I]; f=np.cross(g[:,1]-g[:,0],g[:,2]-g[:,0]); 
        if np.einsum('ij,ij->',f,N.reshape(-1,3)[I[:,0]])<0: I=I[:,[0,2,1]]
        if (N[...,2].sum()<0): N=-N; I=I[:,[0,2,1]]
        s.add(P,N,I)
    # 円柱
    r=.105
    for x in LX:
        z=(zf+zb)/2; y0=LF; ys=LF+SP
        pf=np.concatenate([[(.0,y0+.10),(.150,y0+.10)],arc((.150,y0+.122),.022,-90,90,12),[(.138,y0+.146),(.128,y0+.152)],arc((.128,y0+.166),.013,-90,90,9),[(.112,y0+.182),(r,y0+.20)],np.stack([r*(1-.10*np.linspace(0,1,24)**1.8),np.linspace(y0+.21,ys-.245,24)],1),[(.098,ys-.24)],arc((.100,ys-.228),.010,-90,90,8),[(.096,ys-.215),(.098,ys-.19),(.108,ys-.13),(.128,ys-.085),(.152,ys-.066),(0,ys-.066)]]); P,I=lathe(pf,96,closed=False); P,I=weld_axis(P,I); I=orient(P,I); P=P+np.array([x,0,z]); s.add(P,vnormals(P,I),I)
        # 柱頭の葉
        for k in range(16):
            a=2*np.pi*(k+.5*(k%2))/16; v=np.linspace(0,1,14); u=np.linspace(-1,1,9); V,U=np.meshgrid(v,u,indexing='ij'); up=k%2; h0=ys-.215+.0*up; hh=.10+.045*up; wid=.030*(1-.55*V**2.2)*(1+.10*np.cos(V*18)); rr=.099+.012*V+.040*V**5-.010*(U**2); yy=h0+hh*(V-.16*np.clip(V-.86,0,1)*6*V); aa=a+U*wid/np.maximum(rr,.05); Q=np.stack([x+rr*np.cos(aa),yy,z+rr*np.sin(aa)],-1).reshape(-1,3); I=grid_faces(14,9); n=vnormals(Q,I); o=Q-np.array([x,0,z]); o[:,1]=0
            if np.einsum('ij,ij->',n,o)<0: I=I[:,[0,2,1]]; n=-n
            s.add(Q,n,I)
        s.box((x-.165,y0,z-.165),(x+.165,y0+.101,z+.165)); s.box((x-.165,ys-.067,z-.165),(x+.165,ys,z+.165))
    # 奥の壁・床・天井・左の妻壁
    x0,x1=LX[0]-.20,LX[-1]+.3
    def rect(b,p,u,v,n,nu=2,nv=2): b.add([p,np.add(p,u),np.add(np.add(p,u),v),np.add(p,v)],np.tile(n,(4,1)),[[0,1,2],[0,2,3]] if np.dot(np.cross(u,v),n)>0 else [[0,2,1],[0,3,2]])
    rect(w,(x0,LF,LW),(x1-x0,0,0),(0,TOP-LF,0),(0,0,1)); rect(w,(x0,TOP-.35,LW),(x1-x0,0,0),(0,0,zf-LW),(0,-1,0)); rect(w,(x0-.0,LF,LW),(0,0,zb-LW),(0,TOP-LF,0),(1,0,0)); rect(w,(x0-.25,PAVE_Y,LW),(0,0,zf-LW+.0),(0,TOP-PAVE_Y,0),(-1,0,0)); rect(w,(x0-.25,LF,zf),(.25+LX[0]-(LX[0]-.20)-.0,0,0),(0,TOP-LF,0),(0,0,1))
    rect(w,(x0-.25,TOP,LW),(x1-x0+.25,0,0),(0,0,zf-LW),(0,1,0)); rect(w,(LX[0]-.45,LF,zb),(.45-.0,0,0),(0,TOP-LF,0),(0,0,-1)); 
    s.box((x0-.32,PAVE_Y-.02,LW),(x1,LF,zf+.42),.012); s.box((x0-.32,PAVE_Y-.02,zf+.40),(x1,PAVE_Y+.07,zf+.74),.012)   # 床と踏み段
    s.box((x0-.33,TOP-.22,zf-.02),(x1,TOP-.12,zf+.07),.01); s.box((x0-.37,TOP-.12,zf-.02),(x1,TOP+.02,zf+.13),.014)
    # 腰の帯と奥壁の額縁
    s.box((x0,LF+.92,LW),(x1,LF+.965,LW+.025),.006); s.box((x0,LF,LW),(x1,LF+.14,LW+.03),.008)
    w.write('loggia_wall.msh'); s.write('loggia_stone.msh')
if __name__=='__main__': basin(); loggia()
