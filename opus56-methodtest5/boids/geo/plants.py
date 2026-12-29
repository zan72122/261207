"""草・花・木の形と置き場所。どれも立体の網で、カメラへ向く板は使わない。
   U=(根から先へ 0..1, 幅方向, 個体内の番号, 材) 材: 0 葉 1 穂 2 茎 3 花びら 4 花芯 5 樹冠 6 幹"""
import sys,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from kit import *;import land
from scipy.spatial import cKDTree
rng=np.random.default_rng(21);LEAF,SEED,STEM,PETAL,CORE,CROWN,TRUNK,STONE,DRY=range(9)
def blade(m,base,az,h,w,bend,seg,num,mat=LEAF,curl=0.,fold=.35):
    """反った葉一枚。中央が谷折りの V 断面"""
    t=np.linspace(0,1,seg+1);d=np.array([np.cos(az),0,np.sin(az)]);s=np.array([-np.sin(az),0,np.cos(az)]);ang=bend*t**1.25;dy=np.cumsum(np.r_[0,np.cos((ang[1:]+ang[:-1])/2)])/seg*h;dr=np.cumsum(np.r_[0,np.sin((ang[1:]+ang[:-1])/2)])/seg*h;P=[];U=[];wd=w*(1-t**2.2)*(.55+.45*ss(0,.25,t))+w*.03
    cols=(-1,0,1) if seg>=4 else (-1,1)
    for i in range(seg+1):
        c=base+d*dr[i]+np.array([0,dy[i],0]);nn=np.array([-np.cos(ang[i])*d[0],np.sin(ang[i]),-np.cos(ang[i])*d[2]]);ss_=s*np.cos(curl*t[i])+d*np.sin(curl*t[i])
        for k in cols:P.append(c+ss_*k*wd[i]*.5+nn*(abs(k)*fold*wd[i]*.5));U.append([t[i],k,num,mat])
    F=grid(len(cols),seg+1);P=np.array(P);N=normals(P,F);N=nrm(N+np.repeat(np.array([[0,.35,0]]),len(P),0));m.add(P,F,N=N,U=U)
def stalk(m,base,az,h,bend,r,num,seg=5,k=3):
    t=np.linspace(0,1,seg+1);d=np.array([np.cos(az),0,np.sin(az)]);L=base+np.stack([d[0]*bend*h*t**2,h*t,d[2]*bend*h*t**2],1);P,F,N=tube(L,np.linspace(r,r*.6,seg+1),k,up=(1,0,.2),cap=False);m.add(P,F,N=N,U=np.stack([np.repeat(t,k)*.98,0*P[:,0],0*P[:,0]+num,0*P[:,0]+STEM],1));return L[-1],nrm(L[-1]-L[-2])
def tuft(n,h,w,rad,seg,seed):
    r=np.random.default_rng(seed);m=Mesh(P=3,N=3,U=4)
    for i in range(n):a=r.uniform(0,6.283);q=rad*np.sqrt(r.random());hh=h*r.uniform(.55,1.15);blade(m,np.array([np.cos(a)*q,-.03,np.sin(a)*q]),a+r.uniform(-1.2,1.2),hh,w*r.uniform(.7,1.2),r.uniform(.35,1.35),seg,i,curl=r.uniform(-.8,.8))
    return m.done()
def seedgrass(seed,n=4,k=3,hi=True):
    r=np.random.default_rng(seed);m=Mesh(P=3,N=3,U=4)
    for i in range(n):
        a=r.uniform(0,6.283);q=.05*np.sqrt(r.random());h=r.uniform(.48,.78);top,d=stalk(m,np.array([np.cos(a)*q,-.03,np.sin(a)*q]),r.uniform(0,6.28),h,r.uniform(.08,.22),.0012,i,5 if hi else 3)
        L=r.uniform(.07,.12);nn=16 if hi else 5
        for j in range(nn):# 小穂：細い紡錘を軸に互い違いに
            t=j/(nn-1);c=top+d*L*(t-.12);aa=j*2.4;o=nrm(np.array([np.cos(aa),.9,np.sin(aa)]));e=c+o*(.017*(1-.55*t))*(1 if hi else 2.0);s=np.cross(o,[.3,.2,.9]);s=nrm(s);w=.0023*(1 if hi else 2.3);mid=(c+e)/2
            P=np.array([c,mid+s*w,mid+np.cross(o,s)*w,mid-s*w,mid-np.cross(o,s)*w,e]);F=np.array([[0,2,1],[0,3,2],[0,4,3],[0,1,4],[5,1,2],[5,2,3],[5,3,4],[5,4,1]]);m.add(P,F,U=[.97,0,i,SEED])
        for b in range(2):blade(m,np.array([np.cos(a)*q,-.02,np.sin(a)*q]),r.uniform(0,6.28),h*r.uniform(.35,.55),.006,r.uniform(.6,1.4),4 if hi else 2,i)
    return m.done()
def petal(m,c,ax,out,L,w,cup,num,seg=3,cols=3,notch=0.,mat=PETAL,ruf=0.):
    """花びら：外へ開き、縁が起きる"""
    s=np.cross(ax,out);P=[];U=[]
    for i in range(seg+1):
        t=i/seg;a=cup*t;wd=w*np.sin(np.pi*min(1,.12+.80*t))**.7
        for k in np.linspace(-1,1,cols):P.append(c+out*L*(np.sin(1.57-a*.5)*t)+ax*L*(np.sin(a)*.6*t+.10*k*k*w/L*2+ruf*np.sin(k*5+num*2+t*4)*t)+s*k*wd*.5-out*notch*L*(1-abs(k))*(t>.99));U.append([.98,k,t,mat])
    F=grid(cols,seg+1);m.add(P,F,U=np.array(U))
def flower(kind,seed,hi=True):
    r=np.random.default_rng(seed);m=Mesh(P=3,N=3,U=4);n=[3,2,3,5][kind]
    for i in range(n):
        a=r.uniform(0,6.283);q=.09*np.sqrt(r.random());b=np.array([np.cos(a)*q,-.03,np.sin(a)*q]);h=r.uniform(*[(.24,.42),(.30,.50),(.32,.52),(.30,.42)][kind]);top,d=stalk(m,b,r.uniform(0,6.28),h,r.uniform(.05,.20),.0021 if hi else .0030,i,5 if hi else 2);ax=nrm(d+np.array([-.45,.25,-.25])*r.uniform(.2,1.)) if kind<3 else d;X=nrm(np.cross(ax,[.2,.3,1.]));Y=np.cross(ax,X)
        if kind==0:# 白いマーガレット
            k=17 if hi else 8
            for j in range(k):t=j/k*6.283+r.uniform(-.06,.06);petal(m,top,ax,X*np.cos(t)+Y*np.sin(t),.0235*r.uniform(.9,1.08),.0075*(1 if hi else 2),r.uniform(-.25,.25),j,2 if hi else 1,3 if hi else 2)
            P,F,N=ball(1,9 if hi else 5,5 if hi else 4);M=np.stack([X,ax,Y],1);m.add((P*[.0085,.0050,.0085])@M.T+top+ax*.0015,F,N=N@M.T,U=[.98,0,0,CORE])
        elif kind==1:# ひなげし
            for j in range(4 if hi else 4):t=j/4*6.283+.2*(j%2);petal(m,top,ax,X*np.cos(t)+Y*np.sin(t),.038*(1.06 if j%2 else .96),.056,.95+.25*(j%2),j,4 if hi else 2,7 if hi else 3,ruf=.05)
            P,F,N=ball(1,8 if hi else 4,5 if hi else 3);M=np.stack([X,ax,Y],1);m.add((P*[.0065,.0080,.0065])@M.T+top+ax*.006,F,N=N@M.T,U=[.98,1,0,CORE])
        elif kind==2:# 矢車菊
            for j in range(9 if hi else 6):t=j/(9 if hi else 6)*6.283;petal(m,top+ax*.010,ax,X*np.cos(t)+Y*np.sin(t),.020,.013,.75,j,2 if hi else 1,3 if hi else 2,notch=.25,ruf=.1)
            P,F,N=ball(1,7 if hi else 4,5 if hi else 3);M=np.stack([X,ax,Y],1);m.add((P*[.0052,.0085,.0052])@M.T+top+ax*.002,F,N=N@M.T,U=[.96,0,0,STEM])
        else:# ラベンダー
            for j in range(20 if hi else 5):t=j/(19 if hi else 4);c=top+d*(.075*(t-.35));aa=j*2.4;o=nrm(X*np.cos(aa)+Y*np.sin(aa)+d*.7);w=.0058*(1.05-.5*t)*(1 if hi else 2.1);P,F,N=ball(1,5 if hi else 3,4 if hi else 3);m.add(P*w*[1,1.25,1]+c+o*w*.9,F,N=N,U=[.98,t,j,PETAL])
        for z in range(2 if kind<3 else 3):blade(m,b+[0,.01,0],r.uniform(0,6.28),h*r.uniform(.35,.6),.007,r.uniform(.5,1.2),3 if hi else 1,i)
    return m.done()
def crown(kind,seed,lod):
    """樹冠：暗い芯のかたまり（影の中の奥行き）＋表面に散らした葉のふさ。葉は中央で折れた四角錐状の殻で、向きはばらばら。
       lod 0=近い(葉 1500) 1=中(420) 2=遠い(70, 葉を大きく) 3=地平の点景(芯だけ)"""
    import trimesh;from numpy.random import default_rng;r=default_rng(seed);m=Mesh(P=3,N=3,U=4);n=[13,11,6,4][lod] if kind==0 else [9,8,4,2][lod];S=[];mid=np.array([0,4.3 if kind==0 else 5.,0]);top=(6.9 if kind==0 else 9.6)
    for i in range(n):
        if kind==0:a=i*2.4+r.uniform(-.3,.3);q=np.sqrt((i+.5)/n);c=np.array([np.cos(a)*q*2.35,3.9+1.75*(1-q*q)+r.uniform(-.75,.55),np.sin(a)*q*2.35]);s=r.uniform(.95,1.55)*[1,1,1.25,1.5][lod]*np.array([1,.80,1])
        else:t=i/(n-1);c=np.array([r.uniform(-.22,.22),1.5+6.9*t,r.uniform(-.22,.22)]);s=np.array([1,[1.35,1.35,2.,3.][lod],1])*(.98*np.sin(np.pi*(.16+.76*t))**.8+.10)
        S.append((c,s))
    U=lambda P,sh:np.c_[np.clip((P[:,1]-1.4)/(top-1.4),0,1),sh,np.zeros(len(P)),np.full(len(P),CROWN)]
    for i,(c,s) in enumerate(S):# 芯
        b=trimesh.creation.icosphere(subdivisions=1 if lod==0 else 0);V=np.array(b.vertices);d=[.80,.80,.92,1.][lod]*(1+.10*np.sin(V@np.array([3.1,5.2,4.4])+i));P=V*d[:,None]*s+c;m.add(P,np.array(b.faces),N=nrm(V/s),U=U(P,np.full(len(P),[.30,.34,.55,.80][lod])))
    K=[1500,420,70,0][lod];sz=[.21,.40,.86,1][lod];w=np.array([(s[0]*s[1]) for c,s in S]);pick=r.choice(n,K*3,p=w/w.sum());k=0
    for i in pick:
        c,s=S[i];o=nrm(r.normal(size=3));p=c+o*s*r.uniform(.80,1.10)
        if any(j!=i and (((p-cc)/ss_)**2).sum()<.70 for j,(cc,ss_) in enumerate(S)):continue
        if o[1]<-.55 and r.random()<.6:continue
        N=nrm(o/s);X=nrm(np.cross(N+r.normal(size=3)*.75,r.normal(size=3)));Y=nrm(np.cross(N,X)+N*r.uniform(-.25,.75));Z=np.cross(X,Y);Z*=np.sign(Z@N) or 1;h=sz*r.uniform(.65,1.35)*(1 if kind==0 else .85)
        L=np.array([-Y*.55,X*.46-Z*.14,Y*.62-Z*.08,-X*.46-Z*.14])*h;L[1]+=Y*h*r.uniform(-.1,.2);L[3]+=Y*h*r.uniform(-.1,.2)
        P=p+L;out=np.clip(np.linalg.norm((p-mid)*[1,.8 if kind==0 else .3,1])/(3.3 if kind==0 else 1.6),0,1);m.add(P,np.array([[0,1,2],[0,2,3]]),N=nrm(N*.8+Z*.55+r.normal(size=3)*.16),U=U(P,np.full(4,.55+.45*out))+np.array([0,0,r.random(),0]));k+=1
        if k>=K:break
    tr=[[0,-.4,0],[.10,1.4,.05],[.02,2.8,-.04],[0,4.2,0]] if kind==0 else [[0,-.4,0],[.03,1.2,.02],[0,2.6,0]]
    P,F,N=tube(tr,[.27,.18,.14,.08][:len(tr)],[8,5,3,3][lod]);m.add(P,F,N=N,U=[0,1,0,TRUNK])
    if kind==0 and lod<2:
        for j in range(4):a=j*1.57+.4;P,F,N=tube([[.05,1.7+.2*j,0],[np.cos(a)*.75,2.7+.15*j,np.sin(a)*.75],[np.cos(a)*1.6,3.6,np.sin(a)*1.6]],[.10,.07,.03],4 if lod==0 else 3);m.add(P,F,N=N,U=[0,1,0,TRUNK])
    return m.done()
# ---- 置き場所 ----
def stone(seed,nu,nv):
    """小石：角を少し残した、いびつで平たい玉"""
    r=np.random.default_rng(seed);P,F,N=ball(1,nu,nv);D=nrm(P);h=np.ones(len(P))
    for _ in range(7):a=nrm(r.normal(size=3));c=r.uniform(.62,.92);h=np.minimum(h,c/np.maximum(D@a,1e-3)) # 平らに欠けた面
    P=D*h[:,None]*[1.,.62,.80]+[0,.22,0];m=Mesh(P=3,N=3,U=4);n=normals(P,F);n=n if (n*D).sum()>0 else -n;m.add(P,F,N=n,U=np.stack([.6+.4*D[:,1],D[:,0],0*h+seed,0*h+STONE],1));return m.done()
def litter(seed):
    """枯れ葉と折れた茎：地面に寝た細い葉"""
    r=np.random.default_rng(seed);m=Mesh(P=3,N=3,U=4)
    for i in range(6):a=r.uniform(0,6.283);q=.07*np.sqrt(r.random());blade(m,np.array([np.cos(a)*q,.004,np.sin(a)*q]),r.uniform(0,6.283),r.uniform(.05,.13),r.uniform(.003,.006),r.uniform(1.45,1.62),2,i,DRY)
    return m.done()
def along(n,smax,lat,seed,pw=1.6):
    """道に沿った撒き方。姫の足もとから離れるほどまばら。lat は横のずれを返す式"""
    q=np.random.default_rng(seed);T=land.PATH;r=np.hypot(T[:,0],T[:,1]);k=r<smax;T=T[k];r=r[k];w=1/(2.5+r)**pw;w/=w.sum();i=q.choice(len(T)-1,n,p=w[:-1]/w[:-1].sum());f=q.random(n)[:,None];p=T[i]*(1-f)+T[i+1]*f;ok=np.linalg.norm(T[i+1]-T[i],axis=1)<1.;t=nrm(T[i+1]-T[i]+1e-9);l=lat(q,n)*np.where(q.random(n)<.5,1,-1);x=p[:,0]-t[:,1]*l;z=p[:,1]+t[:,0]*l
    for mx,mz,s,_ in land.MILLS:ok&=np.hypot(x-mx,z-mz)>3.9
    x,z=x[ok],z[ok];return x,land.H(x,z),z,land.dist(land._tp,x,z),q
def place(n,r0,r1,pw,cond=None,seed=0,mind=0.):
    """中心から外へ薄くなる撒き方。道・風車の足もとは避ける"""
    q=np.random.default_rng(seed);u=q.random(n);r=(r0**pw+(r1**pw-r0**pw)*u)**(1/pw);a=q.uniform(0,6.2831853,n);x=np.sin(a)*r;z=-np.cos(a)*r;dp=land.dist(land._tp,x,z);k=(dp>(.60+.60*q.random(n)**1.6))&(dp>mind)
    for mx,mz,s,_ in land.MILLS:k&=np.hypot(x-mx,z-mz)>3.75
    if cond is not None:k&=cond(x,z,q.random(n))
    x,z=x[k],z[k];y=land.H(x,z);return x,y,z,dp[k],q
def inst(x,y,z,s,hue,q):return np.stack([x,y,z,q.uniform(0,6.283,len(x)),s,hue,q.random(len(x)),0*x],1)
def chunks(I,rings):
    """扇 12 × 輪で束ね、束の中は順不同（先頭から何割か描けば均等に間引ける）"""
    r=np.hypot(I[:,0],I[:,2]);a=np.arctan2(I[:,0],-I[:,2])%(2*np.pi);s=(a/(2*np.pi)*12).astype(int)%12;g=np.searchsorted(rings,r)*12+s;o=np.argsort(g+np.random.default_rng(1).random(len(I))*.99,kind='stable');I=I[o];g=g[o];C=[]
    for k in np.unique(g):i=np.where(g==k)[0];p=I[i,:3];c=(p.min(0)+p.max(0))/2;C.append([int(i[0]),len(i)]+[round(float(v),2) for v in c]+[round(float(np.linalg.norm(p-c,axis=1).max()+1),2)])
    return I,C
if __name__=='__main__':
    A={};info={}
    def mesh(name,VF):V,F=VF;A[name+'_p']=(V['P'],'f4');A[name+'_n']=(np.round(np.c_[V['N'],0*V['N'][:,:1]]*127),'i1');A[name+'_u']=(V['U'],'f4');A[name+'_i']=(F.ravel(),'u2');info[name]=len(F)
    mesh('g0',tuft(10,.34,.0068,.075,4,1));mesh('g1',tuft(9,.36,.012,.15,2,2));mesh('g2',tuft(7,.40,.030,.34,1,3));mesh('s0',seedgrass(4));mesh('s1',seedgrass(5,3,3,False))
    for k in range(4):mesh(f'f{k}',flower(k,10+k));mesh(f'f{k}l',flower(k,10+k,False))
    for k in(0,1):mesh(f't{k}',crown(k,30+k,0));mesh(f't{k}l',crown(k,30+k,1));mesh(f't{k}f',crown(k,30+k,2));mesh(f't{k}d',crown(k,30+k,3))
    dry=lambda x,z:land.fbm(x/9,z/9,4,3);clump=lambda x,z,s:land.fbm(x/s+5,z/s+1,3,5)
    ed=lambda dp:.30+.70*ss(.55,2.5,dp)
    def put(name,n,r0,r1,pw,sc,rings,seed,cond=None,hue=dry,mind=0.):
        x,y,z,dp,q=place(n,r0,r1,pw,cond,seed,mind);I=inst(x,y,z,sc*q.uniform(.72,1.25,len(x))*ed(dp)*(.80+.42*clump(x,z,14.)),hue(x,z),q);I,C=chunks(I,rings);A['i_'+name]=(I,'f4');info['c_'+name]=C;print(name,len(I))
    put('g0',26000,0,16,1.45,1.,[6,11],1);put('g1',52000,8,48,1.35,1.12,[16,28],2);put('g2',64000,38,150,1.30,1.35,[60,90,120],3)
    put('s0',2600,0,16,1.6,1.,[8],4,lambda x,z,u:clump(x,z,7.)>.42+.25*u,mind=1.5);put('s1',9000,12,60,1.4,1.1,[24,40],5,lambda x,z,u:clump(x,z,7.)>.42+.25*u)
    for k,(a,b,th) in enumerate([(2600,9000,.50),(1500,7000,.53),(1300,5200,.52),(900,4200,.55)]):
        c=lambda x,z,u,k=k,th=th:land.fbm(x/5.5+k*17,z/5.5-k*11,3,k)>th-.05+.14*u
        put(f'f{k}',a,.6,15,1.5,1.,[7],40+k,c,lambda x,z:np.random.default_rng(k).random(len(x)),mind=1.45);put(f'f{k}l',b,11,75,1.35,1.12,[24,45],50+k,c,lambda x,z:np.random.default_rng(k).random(len(x)),mind=1.45)
    # ---- 道：小石・枯れ草・縁と真ん中の短い草 ----
    mesh('r0',stone(3,9,7));mesh('r1',stone(4,5,4));mesh('d0',litter(5))
    def lay(name,n,smax,lat,sc,rings,seed,hue,pw=1.6):
        x,y,z,dp,q=along(n,smax,lat,seed,pw);I=inst(x,y,z,sc(q,len(x),dp),hue(q,len(x)),q);I,C=chunks(I,rings);A['i_'+name]=(I,'f4');info['c_'+name]=C;print(name,len(I))
    def latr(q,n):u=q.random(n);return np.where(u<.50,q.normal(.98,.17,n),np.where(u<.72,q.normal(0,.13,n),q.uniform(0,1.1,n)))
    rnd=lambda q,n:q.random(n);lay('ps',5200,17,latr,lambda q,n,dp:np.minimum(.0055*np.exp(q.normal(0,.55,n))*(1+.5*(dp>.8)),.034),[6],61,rnd);lay('pl',3600,70,latr,lambda q,n,dp:np.minimum(.017*np.exp(q.normal(0,.45,n)),.06),[24,45],62,rnd,1.1)
    lay('pd',5200,26,lambda q,n:np.where(q.random(n)<.75,q.normal(1.05,.30,n),q.normal(0,.22,n)),lambda q,n,dp:q.uniform(.6,1.25,n),[7,14],63,rnd)
    mid=lambda q,n:np.where(q.random(n)<.70,np.abs(q.normal(.98,.20,n)),q.normal(0,.10,n))
    lay('eg',9000,19,mid,lambda q,n,dp:np.where(dp<.4,q.uniform(.13,.34,n),q.uniform(.20,.52,n)*(.75+.5*ss(.7,1.4,dp))),[6,12],64,rnd);lay('el',9000,75,mid,lambda q,n,dp:np.where(dp<.4,q.uniform(.16,.36,n),q.uniform(.25,.60,n)*(.75+.5*ss(.7,1.4,dp))),[24,45],65,rnd,1.1)
    print({k:v for k,v in info.items() if not k.startswith('c_')},round(save('work/plants.bin',A,info)/1e6,2),'MB')
