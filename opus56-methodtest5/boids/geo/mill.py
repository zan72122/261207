"""風車：ラ・マンチャ型の塔風車。白い石灰塗りの円筒、藍の腰帯、黒い板葺きの円錐帽、格子の四枚羽根に帆布、尾の梁。
   単位 m。足もと原点、羽根は +z 側。出力 mill.bin：塔（動かない）と羽根（軸まわりに回る）を近景・遠景の 2 段で"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from kit import *
import trimesh
PLASTER,STONE,WOOD,CANVAS,SHINGLE,DOOR,IRON,BLUE,GLASS,ROPE=range(10)
rng=np.random.default_rng(4)
TH=7.4;R0,R1=3.15,2.82;AXIS=np.array([0,8.35,0]);TILT=np.radians(9) # 塔の高さ、半径、軸の高さと上向き
Rt=lambda y:R0+(R1-R0)*np.clip(y/TH,0,1)**.8+.10*ss(.9,.0,y)
def nz(a,y,s=0):return (np.sin(a*7+y*1.9+s)*.5+np.sin(a*13-y*2.7+s*2)*.3+np.sin(a*29+y*6.1+s)*.2)
def tower(m,hi):
    # 窓と扉の所は壁を奥へ押し込む：角と高さの目盛りを枠に合わせて二重に置く
    holes=[(0.,.0,2.25,.62,.55)]+[(np.pi*2*k/8+.39,5.95,6.45,.21,.42) for k in range(8)]+[(1.35,3.4,4.0,.22,.40),(-2.2,2.9,3.5,.22,.40)] # 角度, 下, 上, 半幅(m), 奥行
    na=300 if hi else 48;ny=120 if hi else 14;A=list(np.linspace(0,2*np.pi,na,endpoint=False));Y=list(np.linspace(0,TH,ny))
    if hi:
        for a,y0,y1,w,d in holes:
            h=w/3.;
            for s in(-1,1):A+=[(a+s*h-1e-3)%(2*np.pi),(a+s*h+1e-3)%(2*np.pi)]
            Y+=[y1-.003,y1+.003]+([y0-.003,y0+.003] if y0>0 else [])
    A=np.unique(np.round(A,5));Y=np.unique(np.round(Y,4));G,Yy=np.meshgrid(A,Y);r=Rt(Yy);bump=(.022*nz(G,Yy)+.014*nz(G*2.3,Yy*2.1,3.)) if hi else 0*r;dep=0*r;mat=np.full(r.shape,PLASTER,float)
    chip=ss(.62,.9,nz(G*1.3,Yy*1.1,1.7)*.5+.5+ss(1.1,.0,Yy)*.55)*(Yy<1.5) # 裾は塗りがはげて石が見える
    if hi:
        r=r+bump
        for a,y0,y1,w,d in holes:
            da=np.abs((G-a+np.pi)%(2*np.pi)-np.pi);h=w/3.;arch=y1-(da/h)**2*.16*(y0==0);ins=(da<h)&(Yy<arch+.001)&(Yy>=y0-.001);dep=np.where(ins,d,dep)
        r=r-dep
    P=np.stack([np.sin(G)*r,Yy-.25*(Yy<.01),np.cos(G)*r],-1).reshape(-1,3);F=grid(len(A),len(Y),True);N=normals(P,F)
    if (N*P*[1,0,1]).sum()<0:F=F[:,::-1];N=-N
    band=(Yy<.95).astype(float);u=np.stack([G*3.,Yy,chip,dep],-1).reshape(-1,4);m.add(P,F,N=N,U=u,M=np.where(dep>0,GLASS*0+PLASTER,PLASTER).reshape(-1,1))
    # 軒の蛇腹と、足もとの石積み
    pr=np.array([(R1+.02,TH-.32),(R1+.10,TH-.28),(R1+.12,TH-.12),(R1+.24,TH-.06),(R1+.26,TH+.05),(R1-.2,TH+.06)]);P,F=lathe(pr,96 if hi else 32);N=normals(P,F);
    if (N*P*[1,0,1]).sum()<0:F=F[:,::-1];N=-N
    m.add(P,F,N=N,U=np.c_[np.arctan2(P[:,0],P[:,2])*3,P[:,1],0*P[:,0],0*P[:,0]],M=PLASTER)
    if not hi:return
    for ring in range(3):
        n=int(2*np.pi*3.45/.48);y=.02+ring*.21
        for k in range(n):
            a=(k+.5*(ring%2)+rng.uniform(-.1,.1))/n*2*np.pi
            if abs((a+np.pi)%(2*np.pi)-np.pi)<.27:continue
            r=Rt(y)+.06-.03*ring;c=np.array([np.sin(a)*r,y,np.cos(a)*r]);P,F,N=ball(1.,10,7);j=1+.13*np.sin(P*[5,4,6]+k*2.1).sum(1);P=np.sign(P)*np.abs(P)**.72*j[:,None]*[rng.uniform(.19,.26),rng.uniform(.10,.13),.17];q=np.array([[np.cos(a),0,np.sin(a)],[0,1,0],[-np.sin(a),0,np.cos(a)]]);P=P@q.T+c;m.add(P,F,U=[k*.37+ring,0,0,0],M=STONE)
    # 踏み石
    for k,(w,h,d) in enumerate([(1.0,.16,.42),(.8,.32,.30)]):P,F,N=box([0,h/2-.02,3.45+.30-k*.22+.12],[w*.5+.15,h/2+.05,d]);P=P+.012*np.sin(P*[9,7,11]+k);m.add(P,F,U=[k*.7,0,0,0],M=STONE)
    # 窓：木枠と十字の桟、暗い奥
    for a,y0,y1,w,d in holes:
        q=np.array([[np.cos(a),0,np.sin(a)],[0,1,0],[-np.sin(a),0,np.cos(a)]]);yc=(y0+y1)/2;r=Rt(yc)-d
        if y0==0:# 扉：縦板と金具
            for k in range(6):
                x=(k-2.5)*.205;top=y1-.03-(abs(x)/w)**2*.16;P,F,N=box([x,top/2,0],[.098,top/2,.035]);P[:,2]+=.006*np.sin(k*3.);m.add(P@q.T+[np.sin(a)*(r+.10),0,np.cos(a)*(r+.10)],F,N=N@q.T,U=np.c_[P[:,0]*1.+k,P[:,1],0*P[:,0],0*P[:,0]],M=DOOR)
            for y in(.42,1.62):P,F,N=box([-.08,y,.05],[.46,.035,.012]);m.add(P@q.T+[np.sin(a)*(r+.10),0,np.cos(a)*(r+.10)],F,N=N@q.T,M=IRON)
            P,F,N=ball(.045,12,8);m.add((P+[.42,1.05,.08])@q.T+[np.sin(a)*(r+.10),0,np.cos(a)*(r+.10)],F,N=N@q.T,M=IRON)
            continue
        P,F,N=box([0,yc,.015],[w,(y1-y0)/2,.01]);m.add(P@q.T+[np.sin(a)*r,0,np.cos(a)*r],F,N=N@q.T,M=GLASS)
        for b in([0,yc,.03,.018,(y1-y0)/2,.02],[0,yc,.03,w,.018,.02],[-w+.025,yc,.03,.025,(y1-y0)/2,.03],[w-.025,yc,.03,.025,(y1-y0)/2,.03],[0,y0+.025,.03,w,.025,.03],[0,y1-.025,.03,w,.025,.03]):
            P,F,N=box(b[:3],b[3:]);m.add(P@q.T+[np.sin(a)*(r+.02),0,np.cos(a)*(r+.02)],F,N=N@q.T,U=np.c_[P,0*P[:,0]],M=WOOD)
        P,F,N=box([0,y0-.02,d+.02],[w+.06,.03,.07]);m.add(P@q.T+[np.sin(a)*r,0,np.cos(a)*r],F,N=N@q.T,M=STONE,U=[a,0,0,0])
def cap(m,hi):
    # 板葺き：段ごとに少しずつ張り出す円錐
    rows=16 if hi else 5;H0_,Hc=TH+.02,3.35;prev=None;nk=54 if hi else 24
    for k in range(rows):
        y0=k/rows;y1=(k+1.35)/rows;r=lambda t:(R1+.42)*(1-np.clip(t,0,1))**.93+.05;n=max(8,int(nk*(1-y0*.72)))
        if hi:
            for i in range(n):# 板を一枚ずつ
                a=(i+.5*(k%2)+rng.uniform(-.06,.06))/n*2*np.pi;w=np.pi/n*.97;lift=.022+rng.uniform(0,.014);pts=[];jt=rng.uniform(-.025,.02)
                for t,o in((y0,lift),(min(y1,1),.004)):
                    for s in(-1,0,1):aa=a+s*w;rr=r(t)+o+(.006 if s==0 else 0);pts.append([np.sin(aa)*rr,H0_+Hc*t+(jt if t==y0 else 0),np.cos(aa)*rr])
                pts=np.array(pts);low=pts[:3]-np.array([np.sin(a),0,np.cos(a)])*.03;P=np.concatenate([pts,low]);F=np.array([[0,1,4],[0,4,3],[1,2,5],[1,5,4],[6,7,1],[6,1,0],[7,8,2],[7,2,1]]);N=normals(P,F);
                if (N[:6]@np.array([np.sin(a),.8,np.cos(a)])).sum()<0:F=F[:,::-1]
                m.add(P,F,U=np.tile([k+i*.137,i,y0,rng.random()],(9,1)),M=SHINGLE)
    pr=np.array([((R1+.40)*(1-t)**.93+.04,H0_+Hc*t) for t in np.linspace(0,1,10)]);P,F=lathe(pr,64 if hi else 28);N=normals(P,F)
    if N[:,1].sum()<0:F=F[:,::-1];N=-N
    m.add(P-[0,.02,0] if hi else P,F,N=N,U=np.c_[np.arctan2(P[:,0],P[:,2])*8,P[:,1]*5,0*P[:,0]+.5,0*P[:,0]+.5],M=SHINGLE)
    P,F,N=ball(.16,14,10);m.add(P+[0,H0_+Hc+.10,0],F,N=N,M=IRON);P,F,N=tube([[0,H0_+Hc,0],[0,H0_+Hc+.75,0]],[.035,.02],8);m.add(P,F,N=N,M=IRON)
    if hi:# 風見
        P,F,N=box([0,H0_+Hc+.62,.12],[.012,.10,.26]);m.add(P,F,N=N,M=IRON)
    # 軸の出る屋根窓
    z=R1*.55
    for s in(-1,1):P,F,N=box([0,0,0],[.62,.035,1.05]);c,q=np.cos(.72),np.sin(.72);R=np.array([[c,-s*q*-1,0],[s*q*-1,c,0],[0,0,1]]);m.add(P@R.T+[s*.40,AXIS[1]+.62,z+.55],F,N=N@R.T,U=np.c_[P*3,0*P[:,0]+.3],M=SHINGLE)
    P,F,N=box([0,AXIS[1]-.05,z+.30],[.55,.62,.95]);m.add(P,F,N=N,U=np.c_[P*2.,0*P[:,0]],M=WOOD)
    # 尾の梁：帽の後ろから地面へ。引き綱と杭
    k=12 if hi else 5
    for a0,b0,r0 in(([0,TH+1.05,-1.9],[0,.55,-9.6],.13),([-.95,TH+.35,-2.6],[-.05,2.6,-7.55],.085),([.95,TH+.35,-2.6],[.05,2.6,-7.55],.085)):
        L=np.linspace(a0,b0,9);L[:,1]-=.12*np.sin(np.linspace(0,np.pi,9));P,F,N=tube(L,np.linspace(r0,r0*.75,9),k);m.add(P,F,N=N,U=np.c_[P[:,2]*1.,P[:,0]*3,P[:,1],0*P[:,0]],M=WOOD)
    P,F,N=tube([[0,-.4,-9.75],[0,1.15,-9.75]],[.11,.10],k);m.add(P,F,N=N,U=np.c_[P[:,1],P[:,0]*4,0*P[:,0],0*P[:,0]],M=WOOD)
    if hi:
        for y in(.55,.62,.69,.76):a=np.linspace(0,2*np.pi,20);P,F,N=tube(np.stack([np.cos(a)*.15,0*a+y,np.sin(a)*.15-9.72],1),.022,6,cap=False);m.add(P,F,N=N,M=ROPE)
RL=7.55 # 羽根の長さ
def sails(m,hi):
    """軸＋四枚。局所座標：回る軸は +z、原点が軸の中心"""
    P,F,N=tube([[0,0,-1.2],[0,0,.95]],[.24,.20],16 if hi else 6);m.add(P,F,N=N,U=np.c_[P[:,2],P[:,:2]*3,0*P[:,0]],M=WOOD)
    for z in(.38,.80):
        a=np.linspace(0,2*np.pi,26 if hi else 8);P,F,N=tube(np.stack([np.cos(a)*.235,np.sin(a)*.235,0*a+z],1),.02,6,cap=False);m.add(P,F,N=N,M=IRON)
    for b in range(4):
        th=b*np.pi/2;zc=.50 if b%2==0 else .68;q=np.array([[np.cos(th),-np.sin(th),0],[np.sin(th),np.cos(th),0],[0,0,1]])
        def put(P,F,N,U,M):m.add(P@q.T,F,N=N@q.T,U=U,M=M)
        wood=lambda P:np.c_[P[:,1],P[:,0]*4,P[:,2]*4,0*P[:,0]+b*.3]
        P,F,N=box([0,RL/2,zc],[.085,RL/2,.075]);P[:,0]*=1-.45*P[:,1]/RL;put(P,F,N,wood(P),WOOD)
        xa,xb=-.34,1.52;y0,y1=1.15,RL-.12;tw=lambda y:np.radians(np.interp(y,[y0,y1],[20,7])) # ねじれ
        def pt(x,y,z=0.):t=tw(y);return np.array([x*np.cos(t)+z*np.sin(t),y,zc+.10+x*np.sin(t)*-1+z*np.cos(t)])
        n=23 if hi else 8;bars=np.linspace(y0,y1,n);kk=5 if hi else 4
        for y in bars:P,F,N=tube([pt(xa,y),pt((xa+xb)/2,y),pt(xb,y)],.024,kk);put(P,F,N,wood(P),WOOD)
        for x in((xa,.06,.42,.79,1.16,xb) if hi else (xa,.6,xb)):P,F,N=tube([pt(x,y,.03) for y in np.linspace(y0,y1,8)],.022 if x not in(xa,xb) else .030,kk);put(P,F,N,wood(P),WOOD)
        # 帆布：格子の上に張り、外側の端は少したわむ。先の方は巻き上げて残す
        fr=[.80,.80,.62,.80][b];ys=np.linspace(y0+.05,y0+(y1-y0)*fr,30 if hi else 8);xs=np.linspace(.04,xb-.02,13 if hi else 4);G,Yy=np.meshgrid(xs,ys);u=(G-xs[0])/(xs[-1]-xs[0]);v=(Yy-ys[0])/(ys[-1]-ys[0]);sag=.055*np.sin(np.pi*u)*(.6+.4*np.sin(Yy*2.1+b))+.035*np.sin(Yy*np.pi*2/ (y1-y0)*5.5)*np.sin(np.pi*u)+.05*u*np.sin(v*9+b*2)*(v>.8)
        P=np.array([pt(a,c,.075+s) for a,c,s in zip(G.ravel(),Yy.ravel(),sag.ravel())]);F=grid(len(xs),len(ys));N=normals(P,F)
        if N[:,2].sum()<0:F=F[:,::-1];N=-N
        U=np.stack([u.ravel(),Yy.ravel(),v.ravel(),0*u.ravel()+b],1);put(P,F,N,U,CANVAS);P2=P-N*.006;put(P2,F[:,::-1],-N,U,CANVAS)
        # 巻いた帆の筒
        L=np.array([pt(x,ys[-1]+.05+.015*np.sin(x*9+b),.13) for x in np.linspace(.0,xb,12)]);P,F,N=tube(L,.075+.014*np.sin(np.arange(12)*2.3),9 if hi else 5);put(P,F,N,np.c_[P[:,0],P[:,1],0*P[:,0]+.9,0*P[:,0]+b],CANVAS)
        if hi:
            for y in np.linspace(ys[0]+.2,ys[-1]-.2,9):# 結び綱
                for x in(xb,.05):a=np.linspace(0,2*np.pi,10);c=pt(x,y,.05);P,F,N=tube(np.stack([c[0]+np.cos(a)*.05,0*a+c[1],c[2]+np.sin(a)*.06],1),.009,5,cap=False);put(P,F,N,[0,0,0,0],ROPE)
def ao(P,N,meshes,n=40,R=5.,eps=.012):
    V=np.concatenate([p for p,f in meshes]);o=0;F=[]
    for p,f in meshes:F.append(f+o);o+=len(p)
    mesh=trimesh.Trimesh(V,np.concatenate(F),process=False);from trimesh.ray.ray_pyembree import RayMeshIntersector as I;ri=I(mesh);i=np.arange(n)+.5;ph=i*2.399963;z=np.sqrt(1-i/n);rr=np.sqrt(1-z*z);L=np.stack([rr*np.cos(ph),rr*np.sin(ph),z],1);up=np.where(np.abs(N[:,2:3])<.9,[[0,0,1.]],[[1.,0,0]]);X=nrm(np.cross(up,N));Y=np.cross(N,X);a=np.zeros(len(P))
    for l in L:
        d=X*l[0]+Y*l[1]+N*l[2];h=ri.intersects_first(P+N*eps,d);hit=h>=0;w=np.ones(len(P))
        if hit.any():t=mesh.triangles[h[hit]];nn=mesh.face_normals[h[hit]];de=np.einsum('ij,ij->i',d[hit],nn);dist=np.einsum('ij,ij->i',t[:,0]-(P[hit]+N[hit]*eps),nn)/np.where(np.abs(de)<1e-6,1e-6,de);w[hit]=np.clip(np.abs(dist)/R,0,1)**.7
        a+=w
    return a/n
if __name__=='__main__':
    A={};info={}
    for l,hi in((0,True),(1,False)):
        a=Mesh(P=3,N=3,U=4,M=1);tower(a,hi);cap(a,hi);b=Mesh(P=3,N=3,U=4,M=1);sails(b,hi);Va,Fa=a.done();Vb,Fb=b.done()
        gp=np.array([[-30,-.02,-30],[30,-.02,-30],[30,-.02,30],[-30,-.02,30]],float);gf=np.array([[0,2,1],[0,3,2]]);Va['A']=ao(Va['P'],Va['N'],[(Va['P'],Fa),(gp,gf)],40 if hi else 20);Vb['A']=ao(Vb['P'],Vb['N'],[(Vb['P'],Fb)],32 if hi else 16,2.)
        for k,V,F in(('t',Va,Fa),('s',Vb,Fb)):A[f'{k}p{l}']=(V['P'],'f4');A[f'{k}n{l}']=(np.round(np.c_[V['N'],V['A']]*127),'i1');A[f'{k}u{l}']=(V['U'],'f4');A[f'{k}m{l}']=(V['M'],'u1');A[f'{k}i{l}']=(F.ravel(),'u4');print(k,l,len(V['P']),len(F))
    print(round(save('work/mill.bin',A,dict(axis=AXIS.tolist(),tilt=float(TILT),zoff=R1*.55+1.45,R=RL))/1e6,2),'MB')
