"""P1 衣装の組み立て: 裾の刺繍、パニエの裾飾り、ケープ、毛皮、冠、手灯り"""
import numpy as np, sc
from body import *
def dress_mesh(mb,X):
    G=upsample(X,2,2,True);G[-1]=G[0];S=Surf(G,True);S.wrap=True;sg=np.sign((S.N*(G-G.mean(0,keepdims=True))*[1,1,0]).sum(-1).mean());S.N=S.N*sg;print('スカート法線の向き',sg);a,b=G.shape[:2];j=np.linspace(0,1,b)
    mb.grid(G,'princess_dress',wrapu=True);nF=2*(a-1)*(b-1);v=np.repeat(((j[:-1]+j[1:])*.5)[None],a-1,0).reshape(-1);m=len(mb.R[-1]);vv=np.concatenate([v,v])[:m];mb.R[-1]=np.clip(.05+.95*vv**1.4,0,1).astype(np.float32) if m==nF else mb.R[-1]
    q=mb.F[-1]-(mb.n-a*b);vc=(q%b).mean(1)/(b-1)*SK_L;uc=(q//b);uc=np.where(np.ptp(uc,axis=1)>a//2,0,uc.mean(1))/(a-1);mb.M[-1][vc>SK_L-.150+.010*np.sin(2*np.pi*uc*17)]=mb._mat('princess_band')   # 裾の濃い帯(白い刺繍の地)
    mb.tube(G[:-1,-1],.0022,'princess_satin',n=6,closed=True)
    hv=SK_L;cw,ch=1.02,2.95;wu=lambda y:cw+(ch-cw)*np.clip(np.asarray(y)/hv,0,1)**.9;rng=np.random.default_rng(8);L=[];x=0.
    # 裾の帯: 大きな雪の結晶と小さな結晶、蔓草、点々
    W=ch
    n=17
    for i in range(n): c=A((i+.5)/n*W,hv-.078+.006*np.sin(i*2.1));r=.034+.007*(i%3==0);a0=rng.uniform(0,1);L+=[(x@np.array([[np.cos(a0),-np.sin(a0)],[np.sin(a0),np.cos(a0)]])+c) for x in flake(r,i)]
    for i in range(n): c=A((i+1.)/n*W,hv-.125+.012*np.sin(i*1.7));L+=[x+c for x in flake(.015+.004*(i%2),40+i)]
    for i in range(70): c=A(rng.uniform(0,1)*W,hv-.17-.36*rng.random()**1.4);L+=[x+c for x in flake(rng.uniform(.007,.015),90+i)]
    x=np.linspace(0,W,900);embroider(mb,S,lambda y:W+0*y,hv,L,rad=.00125)
    v1=[np.stack([x,hv-.030+.0060*np.sin(2*np.pi*x/W*34)],-1),np.stack([x,hv-.030-.0060*np.sin(2*np.pi*x/W*34)],-1),np.stack([x,0*x+hv-.014],-1),np.stack([x,0*x+hv-.0105],-1),np.stack([x,hv-.150+.010*np.sin(2*np.pi*x/W*17)],-1)];embroider(mb,S,lambda y:W+0*y,hv,v1,rad=.0014)
    cr=[]
    for i in range(68):
        cx=(i+.5)/68*W;s=1 if i%2 else -1;t=np.linspace(0,4.6,12);cr.append(np.stack([cx+.010*np.exp(-t*.28)*np.cos(t)*.8,hv-.150+s*(.006+.010*np.exp(-t*.28)*np.sin(t))],-1))
    embroider(mb,S,lambda y:W+0*y,hv,cr,rad=.0010)
    u=rng.random(1500);vv=1-rng.random(1500)**1.8*.72;P=S(u,vv,.0012);q=S(u,vv,.0);   # 縫い付けた小さな銀の玉
    for i in range(520): mb.sphere(P[i],.0013+.0008*rng.random(),'princess_silver',6,4)
    # パニエの裾(ひだ飾り)
    a=np.linspace(0,2*np.pi,721);z=np.linspace(0,1,9);C0=X[:,-1].mean(0);R0=np.linalg.norm(X[:,-1,:2]-C0[:2],axis=1);rr=np.minimum(np.interp(a,np.linspace(0,2*np.pi,len(R0)+1),np.r_[R0,R0[0]]),9);from scipy.ndimage import minimum_filter1d;rr=gaussian_filter1d(minimum_filter1d(rr,60,mode='wrap'),14,mode='wrap')-.026;hz=np.interp(a,np.linspace(0,2*np.pi,len(R0)+1),np.r_[X[:,-1,2],X[0,-1,2]]);hz=gaussian_filter1d(hz,14,mode='wrap')
    for k,(dr,dz,am) in enumerate(((0,.012,.006),(-.018,.004,.007))):
        V=np.stack([np.stack([C0[0]+(rr+dr+am*q*np.sin(a*(70+9*k)))*np.cos(a),C0[1]+(rr+dr+am*q*np.sin(a*(70+9*k)))*np.sin(a),hz+dz+.045-.070*q],-1) for q in z],1);gmin=.012-SLOPE*V[...,1];V[...,2]=np.maximum(V[...,2],gmin);mb.grid(V,'princess_dress_in',wrapu=True)
    return S
def skirt_table(X,z0=.02,dz=.0135,nz=70,nth=72):
    """スカート外形の (高さ, 方位)→半径 表。ケープの衝突に使う"""
    zc=z0+dz*np.arange(nz);G=upsample(X,1,3,True).reshape(-1,3);ax=np.zeros((nz,2));cz=np.array([np.r_[G[np.abs(G[:,2]-z)<.02][:,:2].mean(0)] if (np.abs(G[:,2]-z)<.02).any() else [0,0] for z in zc]);ax=gaussian_filter1d(cz,3,axis=0);k=np.clip(((G[:,2]-z0)/dz).round().astype(int),0,nz-1);d=G[:,:2]-ax[k];r=np.hypot(d[:,0],d[:,1]);t=((np.arctan2(d[:,1],d[:,0])/(2*np.pi)%1)*nth).astype(int)%nth;R=np.zeros((nz,nth));np.maximum.at(R,(k,t),r);R[zc>.80]=0
    from scipy.ndimage import maximum_filter;R=np.where(R==0,maximum_filter(R,(5,5),mode=('nearest','wrap')),R);R=maximum_filter(R,(1,3),mode=('nearest','wrap'));R=gaussian_filter(R,(.8,.8),mode=('nearest','wrap'))
    kt=int((.79-z0)/dz)   # 腰の上は胴へなだらかに絞る(段があるとケープの背に筋が出る)
    for k in range(kt+1,nz): q=np.clip((zc[k]-zc[kt])/.115,0,1);q=q*q*(3-2*q);R[k]=0 if zc[k]>.915 else R[kt]*(1-q)+.080*q;ax[k]=ax[kt]*(1-q)
    return z0,dz,ax,R
CP_L=.86
def cape(X,steps=280):
    a,b=232,84;Lt=CP_L;j=np.linspace(0,1,b);nt_=lambda:0
    op=np.interp(j,[0,.10,.30,1],[13,34,62,58]);opL=np.interp(j,[0,.10,.30,1],[13,40,90,84]);i=np.linspace(0,1,a)[:,None];th=np.radians((-90+opL)[None]*(1-i)+(270-op)[None]*i)   # 左前(姫の左 +X)→背中→右前
    rn=np.interp(j,[0,.05,.12,.25,.45,1],[.066,.098,.150,.225,.300,.440]);z=np.interp(j,[0,.05,.12,.25,.45,1],[1.022,1.018,.998,.925,.80,.360]);z=z-0*j;cy=.008+.02*j
    X0=np.stack([rn[None]*np.cos(th),cy[None]+rn[None]*np.sin(th)*np.interp(j,[0,.15,1],[.86,.92,1.])[None],np.broadcast_to(z,(a,b))],-1);k=30;w=1+.0*th;X0[...,:2]*=1+(.020*np.sin(th*17+1.3*np.sin(th*3))*j[None]**.7)[...,None]
    Lu=np.linalg.norm(np.roll(X0,-1,0)-X0,axis=-1)*1.0;Lu[-1]=Lu[-2];Lu=np.repeat(gaussian_filter1d(Lu.mean(0),3)[None],a,0);Lv=np.full((a,b),Lt/(b-1));W=np.ones((a,b));W[:,:2]=0
    cp=[np.r_[A(-.055,.008,1.000),.034,SHR+A(.0,0,-.002),.043],np.r_[A(.055,.008,1.000),.034,SHL+A(0,0,-.002),.043],np.r_[SHR,.045,ELR,.040],np.r_[SHL,.045,ELL_,.040],np.r_[ELR,.040,WRR,.036],np.r_[ELL_,.040,WRL,.036]]
    for zc,rx,ry in((.985,.110,.080),(.94,.113,.086),(.88,.103,.083),(.83,.096,.078)): cp.append(np.r_[A(-(rx-ry)*1.1,.0,zc),ry+.004,A((rx-ry)*1.1,.0,zc),ry+.004])
    jp=int(.372/CP_L*b);gd=ELL_+A(.046,.040,.010);pid=[];ptt=[]
    bk=nrm(A(-.62,.78,-.10));bi=nrm(A(-.95,.30,-.10));wd=float(Lu[0,jp])
    for di in range(0,13,2):   # 左の前端はひじの後ろへ払ってある。端から数列を後ろ向きに並べて留め、隣の布が腕の前へ被さらないようにする
        for dj in range(-1,2): pid.append(di*b+jp+dj);ptt.append(gd+(bk*(1-di/24)+bi*di/24)*wd*di*.93+A(0,-.0012*dj,-.0102*dj))
    kw=dict(wind=(.6,1.9,.10),drag=1.6,kbend=.35,thick=.0115,caps=np.array(cp),table=skirt_table(X),eps=.013,ground=(.03,0,-SLOPE),fr=.4)
    X1=sc.cloth(X0,W,Lu,Lv,False,steps,11,.010,pins=(pid,ptt),ramp=int(steps*.3),damp=.03,**kw)
    return X1
def cape_mesh(mb,Y):
    G=upsample(Y,2,2,False);S=Surf(G,False);S.wrap=False;c=G.mean((0,1));sg=1 if ((S.N*(G-A(0,.0,0))[...,:]*[1,1,0]).sum(-1).mean()>0) else -1;t=.0022
    out=G+S.N*sg*t*.5;inn=G-S.N*sg*t*.5
    a_=mb.n;mb.grid(out if sg>0 else out[::-1],'princess_cape',r=.5);inn=inn[::2,::2] if inn.shape[1]%2 else inn[::2];mb.grid(inn[::-1] if sg>0 else inn,'princess_cape_in',r=.5)
    g=lambda Q,s:gaussian_filter1d(Q,s,axis=0,mode='nearest')
    e1,e2,hem=g(G[0,2:],2),g(G[-1,2:],2),g(G[:,-1],2)
    fur_tube(mb,e1[::2],.0125,.0140,4000,seed=1,r=.00098);fur_tube(mb,e2[::2],.0125,.0140,4000,seed=2,r=.00098);fur_tube(mb,hem[::3],.0155,.0165,7600,seed=3,r=.00110)
    # 銀糸の縁どり刺繍(毛皮の内側)
    S.N=S.N*sg;W=2.6;L=[];rng=np.random.default_rng(4);al=lambda u0:None
    for d in(.040,.047): P=S(np.linspace(d/2.4,1-d/2.4,1400),np.full(1400,1-.052/CP_L-(d-.040)/CP_L),.0016);mb.tube(P[::2],.0010,'princess_gold',n=4)
    wu=lambda y:W+0*y
    for i in range(24): c=A((i+.5)/24*W,CP_L-.105+.004*np.sin(i));L+=[x+c for x in flake(.019+.004*(i%2),200+i)]
    for i in range(24): c=A((i+1.)/24*W,CP_L-.145);L+=[x+c for x in flake(.009,260+i)]
    t_=np.linspace(0,W,1200);L.append(np.stack([t_,CP_L-.128+.012*np.sin(t_/W*2*np.pi*24+np.pi*.5)],-1)[8:-8]);embroider(mb,S,wu,CP_L,L,mat='princess_gold',rad=.00085,off=.0018)
    # 襟: 首まわりの厚い毛皮と、背に垂れたフード
    q=np.linspace(np.radians(-90+20),np.radians(270-20),60);col=np.stack([.079*np.cos(q),.010+.070*np.sin(q),1.040+.012*np.sin(q)-.014*np.clip(-np.sin(q),0,1)],-1);fur_tube(mb,col,np.interp(np.linspace(0,1,60),[0,.12,.5,.88,1],[.015,.022,.027,.022,.015]),.0185,7200,seed=6,comb_along=.25,gravity=.35,r=.00100)
    q=np.linspace(-1,1,61);rim=spline(np.array([A(-.080,.030,1.030),A(-.098,.078,.996),A(-.070,.112,.944),A(0,.128,.918),A(.070,.112,.944),A(.098,.078,.996),A(.080,.030,1.030)]),61);v=np.linspace(0,1,14)[:,None]
    neck=np.stack([.060*q,.050+.022*(1-q*q),1.040+0*q],-1);HG=np.stack([neck*(1-t)+rim*t+A(0,.016,-.004)*np.sin(np.pi*t)+.0025*np.sin(9*q+4*t)[:,None]*A(0,1,.3)*np.sin(np.pi*t) for t in v[:,0]],1);mb.grid(HG,'princess_cape',r=.5);pouch=np.stack([rim+A(0,-.004,-.004)*k-A(0,.030,.012)*np.sin(k*np.pi*.5)+A(0,0,-.050)*np.sin(k*np.pi*.5)*(1-(q*q))[:,None] for k in v[:,0]],1);mb.grid(pouch,'princess_cape',r=.5)
    fur_tube(mb,rim,.0125,.0145,3300,seed=7,gravity=.6,r=.0010)
    # 留め具: 雪の結晶のブローチと鎖
    br=A(0,-.094,1.006)
    return br,(e1,e2)
def brooch(mb,o,br):
    M=trans(*br)@rotx(-12)@rotx(90);r=.0165
    for k in range(6):
        a=k*np.pi/3;d=A(np.cos(a),np.sin(a),0);mb.tube(xf(np.array([d*0,d*r]),M),.0013,'princess_silver',n=6)
        for q,l in((.55,.32),(.8,.22)):
            for s in(1,-1): e=A(np.cos(a+s*np.pi/3),np.sin(a+s*np.pi/3),0);mb.tube(xf(np.array([d*r*q,d*r*q+e*r*l]),M),.0009,'princess_silver',n=5)
        mb.sphere(xf(d*r,M),.0017,'princess_silver',8,6)
    g=MB();gem(g,trans(*xf(A(0,0,.0025),M))@rotx(78),.0062);o.special('brooch_gem','gem_ice',g)
    for s in(1,-1): mb.tube(catenary(br+A(s*.012,0,0),A(s*.050,-.052,1.026),.010,18),.0011,'princess_silver',n=5)
def gem(mb,M,r,h=.62,n=8,mat='snow'):
    """ブリリアント風の面取り宝石(平面法線)。局所 z が台座の反対側"""
    a=np.arange(n)*2*np.pi/n;t=np.stack([.58*r*np.cos(a),.58*r*np.sin(a),0*a+.34*r],-1);g1=np.stack([r*np.cos(a+np.pi/n),r*np.sin(a+np.pi/n),0*a+.05*r],-1);g2=g1*[1,1,0]-[0,0,.05*r];k=A(0,0,-h*r);T=[]
    for i in range(n):
        j=(i+1)%n;T+=[[A(0,0,.34*r),t[i],t[j]],[t[i],g1[i],t[j]],[g1[i-1],g1[i],t[i]],[g1[i],g2[i],g2[j]],[g1[i],g2[j],g1[j]],[g2[j],g2[i],k]]
    V=np.array(T).reshape(-1,3);F=np.arange(len(V)).reshape(-1,3);n_=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);c=V[F].mean(1);bad=(n_*c).sum(1)<0;F[bad]=F[bad][:,::-1];mb.raw(xf(V,M),F,mat,smooth=False,r=.5)
def tiara(mb,o):
    """冠: 頭頂前寄りに載る銀の冠。氷の結晶を模した尖塔と分散の強い宝石"""
    import hair;HM=H@FC.FL   # 局所(x,y=-f,z)
    C=trans(0,-.010,.0960)@rotx(8);R=A(.0535,.0570);a=np.linspace(0,2*np.pi,97)[:-1];ringp=lambda a,z,k=1.:np.stack([R[0]*k*np.cos(a),R[1]*k*np.sin(a),0*a+z],-1);M=HM@C
    def drop(P):   # 輪を髪の表面へ沿わせる
        return P
    for z,r in((-.0004,.0030),(.0106,.0024)): mb.tube(xf(ringp(a,z),M),r,'princess_crown',n=8,closed=True)
    ac=np.linspace(0,2*np.pi,97);pl=lambda k,z:ringp(ac,z,k);mb.grid(xf(np.stack([pl(1.012,0.),pl(1.012,.0105),pl(.988,.0105),pl(.988,0.)],0).reshape(-1,3),M).reshape(4,97,3)[::-1],'princess_crown',r=.5)   # 帯: 全景でも読めるよう、透かしでなく厚さ 2.6mm の板
    for i in range(48): t=a[i*2];mb.sphere(xf(ringp(A(t),.0053,1.018)[0],M),.0023,'princess_silver',8,6)
    gm=MB();lead=MB();N=11
    for i in range(N):
        t=-np.pi/2+(i-(N-1)/2)*.36;h=.0310*np.exp(-((i-(N-1)/2)/3.4)**2)+.0090;b=ringp(A(t),.009)[0];top=ringp(A(t),.009+h,1.+.10*h/.031)[0];o_=nrm(A(np.cos(t),np.sin(t),0));sd=A(-np.sin(t),np.cos(t),0);w=.0098
        for s in(1,-1):
            q=np.linspace(0,1,16)[:,None];P=b+sd*s*w*(1-q)**.8*(1+.25*np.sin(q*np.pi))+(top-b)*(q**1.15);mb.tube(xf(P,M),.00230*np.linspace(1.1,.75,16),'princess_crown',n=8)
            t2=np.linspace(0,4.4,18);e=np.exp(-t2*.30)[:,None];P=b+(top-b)*.24+sd*s*(.0040)+(sd*s*np.cos(t2)[:,None]+A(0,0,1)*np.sin(t2)[:,None])*e*.0036;mb.tube(xf(P,M),.0008,'princess_silver',n=5)
            for q0,l in((.62,.20),(.80,.14)): p0=b+(top-b)*q0;mb.tube(xf(np.array([p0,p0+sd*s*l*h*.72+(top-b)*l*.55]),M),.0009,'princess_silver',n=5)
        mb.tube(xf(np.array([b+(top-b)*.45,top+(top-b)*.10]),M),.0017,'princess_crown',n=8)
        q=np.linspace(0,.56,10);v=np.linspace(-1,1,7);G=np.array([[b+sd*x*w*(1-p)**.8*(1+.25*np.sin(p*np.pi))+(top-b)*p**1.15 for x in v] for p in q]);G=np.concatenate([G+o_*.0007,(G-o_*.0007)[::-1]]);nn=np.cross(G[1,0]-G[0,0],G[0,1]-G[0,0])@o_;G=G if nn>0 else G[:,::-1];mb.grid(xf(G.reshape(-1,3),M).reshape(G.shape),'princess_crown',r=.5)   # 山の下半分は厚さ 1.4mm の板
        rg=.0050*(.62+.38*h/.040);cg=b+(top-b)*.30+o_*.0032;Mg=M@frame(cg,sd,np.cross(o_,sd),o_);gem(gm,Mg,rg);mb.tube(xf(np.stack([rg*1.03*np.cos(a[::6]),rg*1.03*np.sin(a[::6]),0*a[::6]],-1),Mg),.0008,'princess_silver',n=5,closed=True)
        if h>.018:   # 先端の雫形の鉛ガラス
            ct=top+(top-b)*.10+A(0,0,.0034);Mt=M@trans(*ct);p=[(0,-.0052),(.0022,-.0022),(.0030,.0),(.0022,.0026),(0,.0066)];tmp=MB();tmp.lathe(p,6,'snow',Mt,smooth=False,caps=False);lead.add(tmp)
        else: mb.sphere(xf(top+A(0,0,.0012),M),.0017,'princess_silver',8,6)
    o.special('tiara_gem','gem_ice',gm);o.special('tiara_drop','lead_crystal',lead)
LANT=2.0   # 手灯りの強さの倍率(監査3回目で 1→2: 顔とあごへ暖かい光を届ける)
def lantern(mb,o):
    """手灯り: 六角の真鍮枠、薄い手吹き硝子(屋根も硝子で、光が上の顔へ届く)、蜜蝋の蝋燭と炎"""
    ax=FRR[:3,0];g=GRIP_P;q=np.linspace(-1,1,12)[:,None];mb.tube(g-ax*.004+ax*q*.026,np.interp(q[:,0],[-1,-.8,0,.8,1],[.0050,.0078,.0086,.0078,.0050]),'princess_wood',n=14)   # 木の握りは拳の幅に収め、両端から針金だけが出る
    c=g+A(0,.0,-.088);T=trans(*c)@rotz(18)   # c=傘の頂点
    for s in(1,-1): e=g+ax*s*.037;p=np.array([g+ax*s*.020,g+ax*s*.031,e+A(0,0,-.004),e+A(0,0,-.016)+ax*s*.003,c+ax*s*.034+A(0,0,.020),c+ax*s*.040+A(0,0,-.024)]);mb.tube(spline(p,26),.0014,'princess_brass',n=6)
    mb.lathe([(.0385,-.031),(.0445,-.030),(.0460,-.0285),(.0455,-.026),(.0425,-.0235),(.0400,-.0245)],6,'princess_brass',T,smooth=False,caps=False)   # 軒の枠
    mb.lathe([(.0125,-.0105),(.0165,-.0085),(.0150,-.006),(.0105,-.003),(.0105,.006),(.0125,.008),(.0060,.0125),(0,.0135)],6,'princess_brass',T,smooth=False);RF=[]   # 頂の冠
    for i in range(6):
        c0,c1=[A(np.cos(b),np.sin(b),0) for b in(i*np.pi/3,(i+1)*np.pi/3)];prof=((.0430,-.0245),(.0325,-.0140),(.0150,-.0070));mb.tube(xf(np.array([c0*r+A(0,0,z) for r,z in prof]),T),.0017,'princess_brass',n=6)
        for (r0,z0),(r1,z1) in zip(prof[:-1],prof[1:]): RF.append([c0*r0+A(0,0,z0),c1*r0+A(0,0,z0),c1*r1+A(0,0,z1),c0*r1+A(0,0,z1)])
    zt,zb=-.032,-.124
    for z,r,h in((zt,.0400,.005),(zb+.004,.0420,.006),(zb-.004,.0460,.005)): mb.lathe([(r*.80,z),(r,z),(r,z+h),(r*.80,z+h)],6,'princess_brass',T,smooth=False,caps=False)
    mb.lathe([(.0,zb-.010),(.036,zb-.010),(.046,zb-.004),(.046,zb),(0,zb+.001)],6,'princess_brass',T,smooth=False);P=MB();a=np.arange(6)*np.pi/3
    for i in range(6):
        p=A(.0385*np.cos(a[i]),.0385*np.sin(a[i]),0);mb.tube(xf(np.array([p+A(0,0,zb),p+A(0,0,zt+.003)]),T),.0019,'princess_brass',n=6)
        p2=A(.0385*np.cos(a[(i+1)%6]),.0385*np.sin(a[(i+1)%6]),0);m=(p+p2)/2
        for f in(.33,): zz=zt+(zb-zt)*f;mb.tube(xf(np.array([p+A(0,0,zz),p2+A(0,0,zz)]),T),.0010,'princess_brass',n=5)
        d=nrm(m);t=nrm(p2-p);w=np.linalg.norm(p2-p)/2-.0008;hh=(zt-zb)/2-.003;zc=(zt+zb)/2+.002;P.box((0,0,0),(2*w,2*hh,.0012),'snow',M=T@frame(m+A(0,0,zc),t,A(0,0,1),np.cross(t,A(0,0,1))))
    for Q in RF:   # 屋根の硝子(厚さ 1.2mm の台形板)
        Q=np.array(Q);n_=nrm(np.cross(Q[1]-Q[0],Q[3]-Q[0]));n_=n_*np.sign(n_[2]);mid=Q.mean(0);Q=mid+(Q-mid)*.965;V8=np.concatenate([Q-n_*.0006,Q+n_*.0006]);f4=[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)];F_=np.array([t for a_,b_,c_,d_ in f4 for t in((a_,b_,c_),(a_,c_,d_))])
        if np.dot(np.cross(V8[F_[2,1]]-V8[F_[2,0]],V8[F_[2,2]]-V8[F_[2,0]]),n_)<0: F_=F_[:,::-1]
        P.raw(xf(V8,T),F_,'snow',smooth=False)
    o.special('lantern_pane','princess_pane',P)
    mb.lathe([(.0125,zb),(.0125,zb+.040),(.0118,zb+.0425),(.0085,zb+.041),(0,zb+.040)],20,'princess_wax',T);mb.lathe([(.0165,zb),(.0175,zb+.004),(.0130,zb+.005)],20,'princess_brass',T,caps=False)
    for i,(a0,l) in enumerate(((.4,.018),(2.1,.011),(4.0,.024),(5.2,.009))): p=A(.0126*np.cos(a0),.0126*np.sin(a0),zb+.0415);mb.tube(xf(np.array([p,p-A(0,0,l*.6),p-A(0,0,l)]),T),A(.0014,.0016,.0022)*1.,'princess_wax',n=6)
    w0=xf(A(0,0,zb+.041),T);mb.tube(np.array([w0,w0+A(.0004,0,.004),w0+A(.0016,.0004,.0075)]),.0006,'princess_lash',n=5)
    fl=MB();fl.lathe([(0,0),(.0032,.0022),(.0048,.0060),(.0046,.0100),(.0030,.0160),(.0014,.0215),(0,.0265)],14,'snow',trans(*(w0+A(.0010,0,.0050)))@rotx(-4),caps=False);o.light(o.light_mesh(fl,spd='candle',L=900.*LANT));return w0
