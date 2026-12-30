#!/usr/bin/env python3
"""姫：身長約1.15m。+z が前、x=左右（+x が姫の左手側）。"""
from figure import *
F=Fig(); rng=np.random.default_rng(4)
SK=V(.80,.545,.435); HAIR=V(.150,.066,.026); NAVY=V(.045,.062,.200); GOLD=V(.95,.64,.24); LEA=V(.150,.062,.028); CRM=V(.60,.535,.45)
SKIN,HR,EMB,LTH,GLD,EYE,CLO=1,2,3,4,5,6,7
HC=V(0,1.002,0)  # 頭の中心
# ---- 骨 ----
F.bone('root',None,(0,0,0)); F.bone('hips','root',(0,.555,0)); F.bone('spine','hips',(0,.62,0)); F.bone('chest','spine',(0,.71,0)); F.bone('neck','chest',(0,.855,-.010)); F.bone('head','neck',(0,.915,-.008)); F.bone('brow','head',HC+V(0,.045,.08))
A=np.radians(33); sh,el=.112,.150
for s,k in ((1,'L'),(-1,'R')):
    S=V(s*.102,.795,-.006); E=S+el*V(s*np.sin(A),-np.cos(A),0); W=E+.142*V(s*np.sin(A),-np.cos(A),.04); F.bone('arm'+k,'chest',S); F.bone('fore'+k,'arm'+k,E); F.bone('hand'+k,'fore'+k,W)
    F.bone('leg'+k,'hips',(s*.050,.530,0)); F.bone('shin'+k,'leg'+k,(s*.052,.300,.006)); F.bone('foot'+k,'shin'+k,(s*.053,.070,-.004))
    F.bone('eye'+k,'head',HC+V(s*.0362,-.004,.0538)); F.bone('lid'+k,'head',HC+V(s*.0362,-.004,.0538))
NS=8
for i in range(NS):
    a=i/NS*2*np.pi; d=V(np.sin(a),0,np.cos(a)); F.bone(f'sk{i}a','hips',V(0,.560,0)+d*.095); F.bone(f'sk{i}b',f'sk{i}a',V(0,.375,0)+d*.185)
for i,x in enumerate((-.105,0,.105)): F.bone(f'cp{i}','chest',(x,.790,-.070 if i==1 else -.045))
BR=[HC+V(0,-.052,-.112),HC+V(0,-.112,-.146),HC+V(0,-.190,-.166),HC+V(0,-.270,-.180),HC+V(0,-.345,-.189),HC+V(0,-.415,-.193)]
for i in range(5): F.bone(f'br{i}','head' if i==0 else f'br{i-1}',BR[i])
B=lambda n:V(*F.bones[F.ix[n]]['pos'])
# ---- 頭 ----
def skull(q): return smin(ell(q,(0,.030,-.010),(.0865,.0960,.0985)),ell(q,(0,-.034,.010),(.0725,.0735,.0775)),.045)
def face(p):
    q=p-HC; m=q.copy(); m[...,0]=np.abs(q[...,0]); d=skull(q)
    d=smin(d,sph(m,(0,-.0855,.0445),.0195),.034); d=smin(d,sph(m,(.0385,-.0400,.0485),.0295),.034)
    d=smin(d,cap(q,(0,.004,.0800),(0,-.024,.0905),.0045,.0062),.016); d=smin(d,sph(q,(0,-.0265,.0915),.0066),.012); d=smin(d,sph(m,(.0058,-.0285,.0858),.0040),.009)
    d=smin(d,ell(m,(.030,.020,.0720),(.026,.010,.014)),.016)                                  # 眉の丘
    # 口：上下の唇のふくらみと、笑った細い溝
    x=m[...,0]; my=-.0530+.0070*(x/.0185)**2; dz=q[...,2]-.074; w=np.clip(1-(x/.0175)**2,0,1)
    d=smin(d,cap(m,(0,-.0500,.0805),(.0125,-.0482,.0735),.0030,.0012),.0085); d=smin(d,cap(m,(0,-.0580,.0790),(.0100,-.0552,.0735),.0042,.0014),.0090)
    g=np.sqrt((q[...,1]-my)**2+(np.maximum(np.abs(dz-.006)-.016,0))**2+np.maximum(x-.0190,0)**2)-.0002; d=smax(d,-g-.0022,.0050)
    # 目の穴：まぶたの縁がやわらかく残る杏形
    ex=m[...,0]-.0368; ey=q[...,1]+.0030-.0022*(ex/.02); lid=np.where(ey>0,.0168,.0148); r=np.sqrt((ex/.0212)**2+(np.abs(ey)/lid)**2+1e-9); hole=(r-1)*.0150; hole=np.maximum(hole,.030-q[...,2]); d=smax(d,-hole,.0042)
    # 耳
    e=ell(rot(m,'y',-.30,(.0830,-.012,-.010)),(.0835,-.012,-.010),(.0065,.0205,.0135)); e=smax(e,-ell(m,(.0915,-.010,-.006),(.0055,.0130,.0080)),.004); d=smin(d,e,.006)
    n=cap(q,(0,-.070,-.020),(0,-.180,-.026),.0310,.0345); return smin(d,n,.022)
v,t,n=mesh(face,HC-V(.105,.185,.125),HC+V(.105,.140,.115),.0020,20000); q=v-HC; x=np.abs(q[:,0]); c=np.tile(SK,(len(v),1))
def tint(c,k,m): return c*(1-m[:,None])+np.asarray(k)*m[:,None]
bl=np.exp(-((x-.045)/.020)**2-((q[:,1]+.040)/.014)**2)*(q[:,2]>.02); c=tint(c,(.86,.36,.30),.26*bl)
c=tint(c,(.90,.42,.34),.10*np.exp(-(q[:,0]/.012)**2-((q[:,1]+.028)/.010)**2)*(q[:,2]>.08)); c=tint(c,(.90,.40,.32),.35*(np.abs(q[:,2]+.008)<.02)*(x>.085))
my=-.0530+.0070*(x/.0185)**2; lp=ss(1.12,.72,np.sqrt((x/.0196)**2+((q[:,1]+.0540-.0052*(x/.0185)**2)/.0078)**2))*(q[:,2]>.055); c=tint(c,(.80,.300,.265),.62*lp)
ex=x-.0368; ey=q[:,1]+.003-.0022*(ex/.02); r=np.sqrt((ex/.0212)**2+(ey/np.where(ey>0,.0172,.0150))**2); c=tint(c,(.72,.40,.33),.30*np.exp(-((r-1.02)/.14)**2)*(q[:,2]>.045))
nw=ss(-.075,-.112,q[:,1])*ss(.045,.0,q[:,2]); F.add(v,t,n,c,SKIN,{'head':1-nw,'neck':nw*ss(-.185,-.120,q[:,1]),'chest':nw*(1-ss(-.185,-.120,q[:,1]))})
# 口の線：頂点の色では荒れるので、笑った細い線を面に沿わせて置く
u=np.linspace(-1,1,25); X=.0182*u; Q=np.stack([X,-.0530+.0078*np.abs(u)**2.2,np.full(25,.105)],-1)+HC
for _ in range(20): Q[:,2]-=np.clip(face(Q),-.004,.02)*.8
q2=np.concatenate([Q[:1],Q,Q[-1:]]); Q[:,2]=np.maximum(Q[:,2],(q2[:-2,2]+q2[2:,2])/2)
wd=.00105*np.clip(1-np.abs(u)**5,.12,1)+.00025*np.exp(-((np.abs(u)-.93)/.05)**2); vv,tt,nn,uv,_=tube(Q+V(0,0,.0010),np.stack([X*6,X*0,np.full(25,.07)],-1),wd,.0013,6); F.add(vv,tt,nn,(.36,.085,.075),SKIN,'head',uv)
# ---- 目 ----
def globe(R,n=26,m=40):
    a=np.linspace(0,np.pi*.62,n); b=np.linspace(0,2*np.pi,m,endpoint=False); P=np.stack([np.outer(np.sin(a),np.sin(b)),np.outer(np.sin(a),np.cos(b)),np.outer(np.cos(a),np.ones(m))],-1); v,t,nn=grid(P,True); 
    if (nn*v).sum()<0: t=t[:,::-1]
    return v*R,t,v.copy(),v[:,:2].copy()
ER=.0268
for s,k in ((1,'L'),(-1,'R')):
    v,t,n,uv=globe(ER); F.add(v+B('eye'+k),t,n,(.9,.9,.9),EYE,'eye'+k,uv)
    # 上まぶた：目玉より少し大きい球の一部。縁に沿ってまつげ
    R=ER+.0011; al=np.linspace(-.05,1.55,12); be=np.linspace(-1.12,1.12,26); P=np.zeros((12,26,3))
    for i,aa in enumerate(al):
        for j,bb in enumerate(be): d=V(np.sin(bb)*np.cos(aa),np.sin(aa),np.cos(bb)*np.cos(aa)); P[i,j]=d*R
    P=P[:,:, :]; v,t,n=grid(P,False); n=v/R; t=t if (np.cross(v[t[0,1]]-v[t[0,0]],v[t[0,2]]-v[t[0,0]])@v[t[0,0]])>0 else t[:,::-1]; e=np.repeat(np.arange(12),26); c=np.where((e<1)[:,None],V(.10,.045,.03),SK*V(.98,.88,.86)); O=rot(v,'x',-.66)
    F.add(O+B('lid'+k),t,rot(n,'x',-.66),c,SKIN,'lid'+k)
    bb=np.linspace(-1.06,1.06,20); C=np.stack([np.sin(bb),np.full(20,-.035)+.02*np.cos(bb),np.cos(bb)],-1); C/=np.linalg.norm(C,axis=1,keepdims=True); N=C.copy(); C=C*(R+.0010); w=.0016*np.clip(1-(np.abs(bb)/1.12)**4,.1,1); vv,tt,nn,uv,_=tube(rot(C,'x',-.66),rot(N,'x',-.66),w*1.15,w,6); F.add(vv+B('lid'+k),tt,nn,(.030,.014,.012),HR,'lid'+k,uv)
    for j in range(8):
        b0=s*(.10+.125*j); L=.0040+.0062*(j/7)**1.1; p0=V(np.sin(b0),-.02,np.cos(b0))*(R+.0008); dr=V(np.sin(b0)*1.0+s*.35,-.30+.14*j/7*0,np.cos(b0)*.9); dr/=np.linalg.norm(dr); u=np.linspace(0,1,6)[:,None]; C=p0+dr*L*u+V(0,1,0)*L*.62*u**2; vv,tt,nn,uv,_=tube(rot(C,'x',-.66),np.tile(V(0,.3,1.),(6,1)),.00085*(1-u[:,0]*.92),.0006*(1-u[:,0]*.9),5); F.add(vv+B('lid'+k),tt,nn,(.030,.014,.012),HR,'lid'+k,uv)
    # 眉
    u=np.linspace(0,1,14); X=s*(.0165+.0330*u); Y=.0315+.0060*np.sin(u*2.2)-.0030*u**2; Q=np.stack([X,Y,np.full(14,.10)],-1)+HC
    for _ in range(12): Q[:,2]-=face(Q)*.9
    g=np.stack([X*.6,Y*.2,np.full(14,.07)],-1); wd=.0030*np.sin(np.clip(.22+u*.86,0,1)*np.pi)**.7+.0004; vv,tt,nn,uv,ta=tube(Q,g,wd,.0011,6); F.add(vv,tt,nn,HAIR*V(.75,.75,.8),HR,'brow',uv,ta)
# ---- 髪 ----
def scalp(q): return skull(q)
def grad(f,q,e=1e-3): g=np.stack([f(q+V(*(e if k==i else 0 for k in range(3))))-f(q-V(*(e if k==i else 0 for k in range(3)))) for i in range(3)],-1); return g/(np.linalg.norm(g,axis=1,keepdims=True)+1e-9)
def drape(P,L,n):
    """制御点を頭皮から L だけ離れた面へ落とした滑らかな線"""
    C=cr(P,n); l=cr(np.asarray(L,float),n)
    for _ in range(6): C=C-grad(scalp,C)*(scalp(C)-l)[:,None]
    for _ in range(2): C[1:-1]=.25*C[:-2]+.5*C[1:-1]+.25*C[2:]
    return C,grad(scalp,C)
def hairc(n,u): j=rng.uniform(.80,1.22); return HAIR*j*np.repeat(lerp(.86,1.16,u)[:,None],1,1)*V(1,1,1) if False else np.repeat((HAIR*j)[None]*lerp(.82,1.22,ss(.15,.75,u))[:,None],1,0)
hw=lambda y:None
def hcap(p):
    q=p-HC; m=q.copy(); m[...,0]=np.abs(q[...,0]); d=skull(q)-.0085; fy=.055+.030*np.clip(1-(q[...,0]/.075)**2,0,1); cut=(fy-q[...,1])*.8+ (q[...,2]-.0)*0; fr=np.where(q[...,2]>.018,cut,-(q[...,1]+.078)*.8*-1); fr=np.where(q[...,2]>.018,cut,(-.082-q[...,1])); b=ss(.030,.066,q[...,2]); cutb=(np.interp(q[...,2],[-.09,-.05,-.01,.03,.06],[-.080,-.074,-.052,-.030,-.010])-q[...,1])*.85; return smax(d,lerp(cutb,cut,b),.006)
v,t,n=mesh(hcap,HC-V(.11,.10,.13),HC+V(.11,.15,.12),.0034,3600); q=v-HC; tn=-np.stack([q[:,0]*.2,np.ones(len(q)),q[:,2]*.2+.02],-1); tn-=n*(tn*n).sum(1,keepdims=True); F.add(v,t,n,HAIR*.92,HR,'head',np.stack([np.arctan2(q[:,0],q[:,2])*4,q[:,1]*4],-1),tn/np.linalg.norm(tn,axis=1,keepdims=True))
def lock(P,L,W,H,n=20,k=8,c=1.,w='head',side=0):
    C,N=drape(P,L,n); u=np.linspace(0,1,n); wd=W*np.interp(u,[0,.07,.20,.55,.88,1],[.05,.55,.92,1,.62,.06]); th=H*np.interp(u,[0,.10,.22,.6,1],[.08,.6,1,.9,.1]); vv,tt,nn,uv,ta=tube(C+HC,N,wd,th,k); cc=(HAIR*c*rng.uniform(.86,1.18))[None]*lerp(.84,1.20,ss(.1,.7,uv[:,1]))[:,None]; F.add(vv,tt,nn,cc,HR,w,uv+rng.uniform(0,9),ta)
PX=.018 # 分け目
part=lambda z:V(PX*(1 if z>0 else 1-(-z/.11)),.13,z)
for s in (1,-1):                                    # 分け目からうなじへ流れる束
    for i in range(15):
        f=i/14; z0=lerp(.062,-.095,f); a=lerp(1.0,.12,f**1.2); p0=part(z0); m1=V(s*.090*a+PX*(1-a),.075-.012*f,z0*.62-.012); m2=V(s*.108*a,.005-.012*f,lerp(-.018,-.100,f)); m3=V(s*(.062*a+.010),-.048,lerp(-.082,-.108,f)); e=V(s*(.010+.012*a),-.066,-.114)
        lock([p0,m1,m2,m3,e],[.0085,.0125,.0135,.0125,.012],.0150+.003*np.sin(i*2.1),.0052,18,7,1.)
    for i in range(7):                               # 間を埋める細い束
        f=(i+.5)/7; z0=lerp(.05,-.09,f); a=lerp(1.0,.15,f); lock([part(z0)+V(s*.004,0,0),V(s*.086*a,.082,z0*.6-.01),V(s*.106*a,.012,lerp(-.02,-.10,f)),V(s*.060*a,-.046,lerp(-.085,-.112,f)),V(s*.012,-.064,-.115)],[.0115,.0165,.0175,.016,.014],.0052,.0030,22,6,1.18)
for s in (1,-1):
    for i in range(6):
        f=i/5; lock([V(s*lerp(.092,.060,f),lerp(.004,-.030,f),lerp(-.012,-.070,f)),V(s*lerp(.090,.052,f),lerp(-.030,-.055,f),lerp(-.045,-.085,f)),V(s*lerp(.060,.030,f),lerp(-.062,-.076,f),-.092),V(s*.010,-.066,-.112)],[.0105,.0125,.0125,.013],.0125,.0048,16,8,1.0)
for s in (1,-1):                                    # こめかみから耳をおおってうなじへ引く束
    for i in range(9):
        f=i/8; lock([V(s*lerp(.060,.074,f),lerp(.092,.060,f),lerp(.050,.062,f)),V(s*lerp(.088,.086,f),lerp(.050,.016,f),lerp(.022,.050,f)),V(s*lerp(.094,.090,f),lerp(.004,-.030,f),lerp(-.010,.014,f)),V(s*lerp(.084,.076,f),lerp(-.034,-.056,f),lerp(-.052,-.034,f)),V(s*lerp(.052,.044,f),lerp(-.056,-.070,f),-.090),V(s*.010,-.067,-.113)],[.0100,.0140,.0155,.0150,.0140,.013],.0135+.002*np.sin(i*2.3),.0050,24,8,1.0+.05*np.sin(i*1.9))
# 前髪：分け目から左右へ斜めに
for i in range(8):
    f=i/7; x1=lerp(-.004,-.074,f); lock([V(PX,.13,.052-.006*f),V(lerp(.006,-.040,f),.104,.082-.030*f),V(x1*1.02,lerp(.066,.060,f),.105),V(x1-.012-.006*f,lerp(.040,.012,f**1.1),.105-.030*f)],[.010,.0170,.0185,.0135],.0115+.003*np.sin(i*1.7),.0050,18,8,1.06)
for i in range(5):
    f=i/4; x1=lerp(.026,.076,f); lock([V(PX,.13,.054-.008*f),V(lerp(.026,.056,f),.104,.080-.028*f),V(x1,lerp(.068,.058,f),.105),V(x1+.012+.006*f,lerp(.044,.010,f),.105-.030*f)],[.010,.0165,.0180,.0135],.0112+.003*np.cos(i*2.7),.0050,18,8,1.06)
def free(P,W,H,wt,n=22,k=8,N=None,c=1.,tw=0.):
    C=cr(P,n); u=np.linspace(0,1,n); N=np.tile(V(*N),(n,1)) if N is not None else C-V(0,C[:,1].mean(),0)*V(0,1,0); wd=W*np.interp(u,[0,.08,.2,.5,.9,1],[.05,.55,.9,1,.5,.05]); th=H*np.interp(u,[0,.1,.22,.6,1],[.08,.6,1,.9,.1]); vv,tt,nn,uv,ta=tube(C+HC,N,wd,th,k); cc=(HAIR*c*rng.uniform(.9,1.15))[None]*lerp(.84,1.22,ss(.1,.8,uv[:,1]))[:,None]; F.add(vv,tt,nn,cc,HR,wt,uv+rng.uniform(0,9),ta)
for s in (1,-1):                                    # 顔の横の後れ毛
    free([V(s*.074,.045,.056),V(s*.087,.000,.050),V(s*.087,-.040,.045),V(s*.082,-.072,.049),V(s*.072,-.096,.058)],.0098,.0056,'head',N=(s,0,.45),c=1.08); free([V(s*.080,.040,.044),V(s*.092,-.010,.036),V(s*.091,-.048,.030),V(s*.084,-.086,.034)],.0086,.0054,'head',N=(s,0,.2),c=.98); free([V(s*.078,.05,.060),V(s*.0845,.010,.060),V(s*.0825,-.030,.058),V(s*.0740,-.070,.064)],.0040,.0028,'head',N=(s,0,.6),c=1.2)
# 三つ編み
n=150; C0=cr(BR,n)-HC; y=np.linspace(0,1,n); L=np.cumsum(np.r_[0,np.linalg.norm(np.diff(C0,axis=0),axis=1)]); L/=L[-1]
def brw(P,sc=1):
    u=np.clip((HC[1]-.052-P[:,1])/(.420-.052),0,.999)*5; W={}
    for i in range(5): W[f'br{i}']=np.clip(1-np.abs(u-(i+.45)),0,1)+(1e-3 if i==0 else 0)+(np.clip(u-4.45,0,1) if i==4 else 0)
    W['head']=np.clip(.45-u,0,1)*1.2; return W
for k in range(3):
    ph=y*2*np.pi*5.2+k*2*np.pi/3; R=np.interp(y,[0,.08,.5,1],[.75,1.05,1,.72]); C=C0+np.stack([.0148*R*np.sin(ph),0*ph,.0080*R*np.sin(2*ph)-.0],-1); N=np.tile(V(0,0,-1),(n,1))+np.stack([.55*np.sin(ph),0*ph,0*ph],-1)
    vv,tt,nn,uv,ta=tube(C+HC,N,.0150*R*np.interp(y,[0,.04],[.5,1]),.0105*R,9); cc=(HAIR*(1.0+.10*k))[None]*(1+.18*np.sin(uv[:,1]*40+k))[:,None]; uv=uv*V(1,3); F.add(vv,tt,nn,cc,HR,brw(vv),uv+k*3,ta)
E=C0[-1]
for i in range(9):
    a=i/9*6.28; r=.0095; p=E+V(r*np.cos(a),.004,r*np.sin(a)); free([p,p+V(.008*np.cos(a),-.022,.008*np.sin(a)),p+V(.007*np.cos(a),-.048,.007*np.sin(a)),p+V(-.004*np.cos(a),-.074-.008*np.sin(i*2.),-.003*np.sin(a))],.0072,.0056,'br4',12,6,N=(np.cos(a),0,np.sin(a)),c=1.1)
def torus(c,R,r,ax,n=28,k=10,sy=1.):
    a=np.arange(n)/n*2*np.pi; b=np.arange(k)/k*2*np.pi; X=V(*ax); X/=np.linalg.norm(X); U=np.cross(X,V(0,0,1) if abs(X[2])<.9 else V(1,0,0)); U/=np.linalg.norm(U); W=np.cross(X,U); d=np.cos(a)[:,None]*U+np.sin(a)[:,None]*W; P=V(*c)+d[:,None]*(R+r*np.cos(b))[None,:,None]+X*(r*sy*np.sin(b))[None,:,None]
    P=np.concatenate([P,P[:1]]); v,t,nn=grid(P,True); t=t[:,::-1] if vol(v,t)<0 else t; return v,t,vnorm(v,t)
def star(c,R,th,nrm,up=(0,1,0),n=5,inner=.46):
    """面取りした星形の金具"""
    Z=V(*nrm); Z/=np.linalg.norm(Z); Y=V(*up)-Z*(V(*up)@Z); Y/=np.linalg.norm(Y); X=np.cross(Y,Z); a=np.arange(2*n)*np.pi/n; r=np.where(np.arange(2*n)%2,R*inner,R); rim=np.stack([r*np.sin(a),r*np.cos(a)],-1); P=[];T=[]
    for zc,zr,f in ((th,th*.18,1),(-th*.6,th*.18,-1)):
        for i in range(2*n):
            j=(i+1)%(2*n); tri=[V(*c)+Z*zc,V(*c)+X*rim[i,0]+Y*rim[i,1]+Z*zr,V(*c)+X*rim[j,0]+Y*rim[j,1]+Z*zr]; tri=tri[::-1] if f>0 else tri; T.append([len(P),len(P)+1,len(P)+2]); P+=tri
    v=np.array(P); t=np.array(T); n_=vnorm(v,t); return v,t,n_
RIB=V(.16,.19,.50)
v,t,n=torus(E+HC+V(0,.004,0),.0110,.0052,(0,1,0),sy=1.5); F.add(v,t,n,RIB,CLO,'br4'); v,t,n=star(E+HC+V(0,.004,-.020),.0165,.0055,(0,0,-1)); F.add(v,t,n,GOLD,GLD,'br4')
v,t,n=torus(HC+BR[0]-HC+V(0,-.004,-.004),.0200,.0060,(0,.9,.45),sy=1.4); F.add(v,t,n,RIB,CLO,{'head':np.ones(len(v))*.7,'br0':np.ones(len(v))*.3})
# 星の髪飾り：分け目の横に大小
for s,(d,R) in {1:(V(.072,.070,.060),.0190),2:(V(.086,.047,.044),.0125),3:(V(.058,.093,.058),.0105)}.items():
    p=d[None].copy()
    for _ in range(8): p=p-grad(scalp,p)*(scalp(p)-.0265)[:,None]
    g=grad(scalp,p)[0]; v,t,n=star(p[0]+HC,R,R*.32,g,(.25*s-.4,1,0)); F.add(v,t,n,GOLD*V(1.05,1.05,1.1),GLD,'head')
# 後ろの大きな星飾り（うしろ姿の目印）
p=V(0,-.030,-.12)[None]
for _ in range(8): p=p-grad(scalp,p)*(scalp(p)-.0240)[:,None]
v,t,n=star(p[0]+HC,.0250,.0075,grad(scalp,p)[0]); F.add(v,t,n,GOLD,GLD,'head'); v,t,n=torus(p[0]+HC-grad(scalp,p)[0]*.004,.0255,.0022,grad(scalp,p)[0],36,8); F.add(v,t,n,GOLD*.9,GLD,'head')
# ---- 胴 ----
def torso(p):
    y=p[...,1]; rx=np.interp(y,[.55,.585,.615,.66,.72,.77,.80,.83,.86],[.094,.081,.0745,.079,.088,.090,.082,.055,.040]); rz=np.interp(y,[.55,.585,.615,.66,.72,.77,.80,.83,.86],[.078,.068,.0625,.066,.073,.070,.060,.046,.037]); zc=np.interp(y,[.55,.72,.86],[0,.002,-.014]); q=np.sqrt((p[...,0]/rx)**2+((p[...,2]-zc)/rz)**2); d=(q-1)*np.minimum(rx,rz); m=p.copy(); m[...,0]=np.abs(m[...,0]); d=smin(d,sph(m,(.094,.790,-.006),.034),.03); return np.maximum(np.maximum(d,y-.862),.55-y)
v,t,n=mesh(torso,(-.15,.54,-.12),(.15,.875,.12),.0042,5200); y=v[:,1]; F.add(v,t,n,NAVY*1.05,CLO,{'hips':ss(.625,.575,y),'spine':ss(.575,.625,y)*ss(.745,.665,y),'chest':ss(.665,.745,y)},np.stack([v[:,0]*6,y*6],-1))
# えり
a=np.linspace(0,2*np.pi,48,endpoint=False)
def ring(y,rx,rz,cz=0,a=a,f=None): r=1 if f is None else f; return np.stack([rx*r*np.sin(a),np.broadcast_to(y,a.shape),cz+rz*r*np.cos(a)],-1)
P=np.stack([ring(yy,r,r*.96,zc) for yy,r,zc in ((.838,.0520,-.014),(.858,.0460,-.016),(.880,.0425,-.018),(.8835,.0445,-.018),(.880,.0470,-.018),(.858,.0500,-.016))]); v,t,n,uv=gridUV(P,True); F.add(v,t,n,CRM,CLO,'neck' if False else {'chest':np.full(len(v),.6),'neck':np.full(len(v),.4)},uv*V(12,1))
# ---- 袖 ----
for s,k in ((1,'L'),(-1,'R')):
    S,E,W=B('arm'+k),B('fore'+k),B('hand'+k); C=cr([S+V(-s*.012,.010,0),lerp(S,E,.30),lerp(S,E,.75),E,lerp(E,W,.5),lerp(E,W,.94)],40); u=np.linspace(0,1,40); T=np.gradient(C,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True); X=np.cross(T,V(0,0,1)); X/=np.linalg.norm(X,axis=1,keepdims=True); Z=np.cross(X,T)
    r=np.interp(u,[0,.05,.14,.26,.34,.37,.42,.58,.75,.90,.96,1],[.026,.033,.0375,.0365,.0300,.0265,.0275,.0262,.0232,.0215,.0232,.0225]); a=np.linspace(0,2*np.pi,40,endpoint=False); pl=.0032*ss(.02,.12,u)*ss(.37,.24,u); wr=.0011*ss(.40,.5,u)*(1+np.sin(u*46))
    P=C[:,None]+(r[:,None]+pl[:,None]*np.cos(a*11)[None]+wr[:,None]*np.cos(a*2+u[:,None]*22))[...,None]*(np.sin(a)[None,:,None]*X[:,None]+np.cos(a)[None,:,None]*Z[:,None]); P=np.concatenate([P,(C[-1]+(P[-1]-C[-1])*.86)[None],(C[-3]+(P[-1]-C[-1])*.80)[None]]); v,t,n,uv=gridUV(P); 
    if ((n*(v-np.repeat(np.r_[C,C[-1:],C[-3:-2]],41,0))).sum()<0): t=t[:,::-1]; n=-n
    w=np.repeat(np.r_[u,1,1],41); c=np.where((w<.355)[:,None],NAVY*.92,NAVY*1.0)
    F.add(v,t,n,c,CLO,{'chest':ss(.10,.0,w)*.55,'arm'+k:ss(.62,.48,w),'fore'+k:ss(.48,.62,w)},uv*V(4,6))
    for uu,rr in ((.352,.0290),(.955,.0238)):
        i=int(uu*39); v,t,n=torus(C[i],rr,.0030,T[i],34,8,1.3); F.add(v,t,n,GOLD,GLD,'arm'+k if uu<.5 else 'fore'+k)
    # 手：軽くまるめた五本の指
    ax=(W-E)/np.linalg.norm(W-E); fwd=V(0,0,1); fwd=fwd-ax*(fwd@ax); fwd/=np.linalg.norm(fwd); inn=np.cross(ax,fwd)*s; inn=inn if inn[0]*s<0 else -inn
    at=lambda a,b,c:W+ax*a+fwd*b+inn*c
    def hand(p):
        d=cap(p,at(-.028,0,0),at(.004,0,0),.0145,.0150); 
        for f in (-.0085,0,.0085): d=smin(d,cap(p,at(.010,f,.001),at(.034,f*1.12,.002),.0112,.0098),.010)
        for f,L in ((.0150,.92),(.0052,1.04),(-.0048,1.0),(-.0142,.82)):
            j=[at(.036,f,.002),at(.036+.0185*L,f*1.08,.0050),at(.036+.0310*L,f*1.10,.0125),at(.036+.0370*L,f*1.10,.0205)]; e=poly(p,j,[.0064,.0060,.0055,.0046]); d=smin(d,e,.0045)
        th=poly(p,[at(.010,.0130,.004),at(.026,.0225,.010),at(.040,.0240,.0165)],[.0082,.0068,.0052]); return smin(d,th,.008)
    lo=np.minimum(W-V(.04,.09,.05),W+V(-.09,-.09,-.05)); hi=lo+V(.17,.13,.11); lo=W+V(-.075,-.10,-.05); hi=W+V(.075,.04,.055); v,t,n=mesh(hand,lo,hi,.0019,3600); tip=((v-W)@ax); c=tint(np.tile(SK,(len(v),1)),(.92,.45,.36),.35*ss(.055,.074,tip)); F.add(v,t,n,c,SKIN,{'hand'+k:ss(-.020,.004,tip),'fore'+k:1-ss(-.020,.004,tip)})
# ---- スカート ----
def skw(v,top=.56):
    a=np.arctan2(v[:,0],v[:,2])%(2*np.pi)/(2*np.pi)*NS; y=v[:,1]; h=ss(.600,.505,y); lo=ss(.44,.31,y); W={'hips':1-h}
    for i in range(NS): d=np.abs((a-i+NS/2)%NS-NS/2); g=np.clip(1-d,0,1); g=g*g*(3-2*g); W[f'sk{i}a']=h*g*(1-lo); W[f'sk{i}b']=h*g*lo
    return W
def addsk(v,t,n,c,m,uv):
    W=skw(v); K=list(W); M=np.stack([W[k] for k in K],1); F.add(v,t,n,c,m,W,uv)
NC=132; a=np.linspace(0,2*np.pi,NC,endpoint=False)
def skirt(y0,y1,r1,amp,nf,rows,off=0,ph=0.):
    y=np.linspace(0,1,rows); P=[]
    for u in y:
        yy=lerp(y0,y1,u); r=np.interp(yy,[.18,.24,.32,.40,.47,.53,.575,.612],[.268,.250,.217,.180,.146,.114,.088,.0765])*r1+off; f=np.cos(a*nf+ph+.8*np.sin(a*2+ph)+.5*np.sin(a*3)); f=np.sign(f)*np.abs(f)**.8; ff=f*.75+.25*np.cos(a*nf*2+1.+ph); am=amp*ss(.0,1.,u)**.85; drop=.010*np.cos(a)*u; P.append(np.stack([(r+am*ff)*np.sin(a),np.full(NC,yy)+drop-.004*ff*u,(r*.94+am*ff)*np.cos(a)],-1))
    return np.stack(P)
P=skirt(.612,.215,1.,.0175,15,30); v,t,n,uv=gridUV(P,False); 
if (n*(v*V(1,0,1))).sum()<0: t=t[:,::-1]; n=-n
addsk(v,t,n,V(1,1,1),EMB,np.stack([uv[:,0],.5*uv[:,1]],-1))
P2=np.stack([P[-1],P[-1]*V(.975,1,.975)+V(0,.004,0),P[-4]*V(.955,1,.955),P[-12]*V(.93,1,.93)]); v,t,n,uv=gridUV(P2); t=t if (n*(v*V(1,0,1))).sum()<0 else t[:,::-1]; n=n if (n*(v*V(1,0,1))).sum()<0 else -n; addsk(v,t,n,NAVY*.6,CLO,uv*V(20,2))   # 裏地
P=skirt(.42,.188,.880,.0110,19,12,ph=1.3); v,t,n,uv=gridUV(P); s_=(n*(v*V(1,0,1))).sum()<0; t=t[:,::-1] if s_ else t; n=-n if s_ else n; addsk(v,t,n,np.where((uv[:,1]>.88)[:,None],V(.58,.52,.46),V(.40,.40,.55)),CLO,uv*V(24,4))
P2=np.stack([P[-1],P[-1]*V(.97,1,.97)+V(0,.003,0),P[-6]*V(.93,1,.93)]); v,t,n,uv=gridUV(P2); s_=(n*(v*V(1,0,1))).sum()>0; t=t[:,::-1] if s_ else t; n=-n if s_ else n; addsk(v,t,n,V(.40,.38,.46),CLO,uv*V(24,2))
# 帯と後ろのリボン
P=np.stack([ring(yy,r,r*.845,.001,a) for yy,r in ((.594,.0800),(.590,.0850),(.596,.0850),(.618,.0815),(.632,.0805),(.636,.0785))]); v,t,n,uv=gridUV(P,True); s_=(n*(v*V(1,0,1))).sum()<0; t=t[:,::-1] if s_ else t; n=-n if s_ else n; SASH=V(.62,.42,.62)*V(.9,.72,.95); F.add(v,t,n,SASH,CLO,{'hips':np.full(len(v),.5),'spine':np.full(len(v),.5)},uv*V(14,1))
BK=V(0,.612,-.074)
def band(P,W,N,col,w,H=.0022,k=8,n=26,prof=None):
    C=cr(P,n); u=np.linspace(0,1,n); wd=W*(np.interp(u,*prof) if prof else 1); vv,tt,nn,uv,ta=tube(C,np.tile(V(*N),(n,1)) if np.ndim(N)==1 else cr(N,n),wd,H,k,.5); F.add(vv,tt,nn,col,CLO,w,uv*V(2,6),ta)
for s in (1,-1):
    band([BK+V(0,0,-.004),BK+V(s*.030,.016,-.020),BK+V(s*.064,.020,-.018),BK+V(s*.074,.002,-.010),BK+V(s*.050,-.012,-.008),BK+V(s*.012,-.004,-.004)],.0170,[(0,0,-1),(0,.1,-1),(s*.6,.3,-.6),(s*1.,0,.1),(0,.2,1.),(0,0,1)],SASH*1.05,'hips',prof=([0,.12,.4,.55,.88,1],[.35,.8,1.1,1.1,.8,.35]))
    band([BK+V(s*.004,-.004,-.004),BK+V(s*.020,-.050,-.034),BK+V(s*.034,-.110,-.066),BK+V(s*.040,-.170,-.098),BK+V(s*.052,-.215,-.122)],.0135,[(0,.3,-1),(0,.5,-1),(s*.1,.6,-1),(-s*.1,.6,-1),(0,.5,-1)],SASH,{'sk4a':0,'hips':0} if False else 'sk4a',prof=([0,.15,.6,1],[.5,.85,1.05,1.3]))
v,t,n=mesh(lambda p:ell(p,BK+V(0,0,-.008),(.0140,.0150,.0110)),BK-V(.03,.03,.03),BK+V(.03,.03,.03),.003,300); F.add(v,t,n,SASH*.95,CLO,'hips')
# ---- ケープ ----
rows,cols=20,120; ga=np.linspace(.34,2*np.pi-.34,cols); P=np.zeros((rows,cols,3))
for i in range(rows):
    u=i/(rows-1); bk=.5-.5*np.cos(ga); yy=lerp(.848,lerp(.690,.612,bk),u); rx=np.interp(u,[0,.10,.28,.50,1],[.049,.092,.158,.194,.228]); rz=np.interp(u,[0,.10,.28,.50,1],[.050,.069,.096,.116,.156]); f=np.cos(ga*13+.7*np.sin(ga*3)); am=.0105*ss(.22,1,u); sag=np.interp(u,[0,.12,.30,1],[0,.004,.0,0]); rxx=rx+am*f; rzz=rz+am*f; P[i]=np.stack([rxx*np.sin(ga),yy+sag+.018*np.abs(np.sin(ga))**3*np.interp(u,[0,.2,.5,1],[0,.5,.2,0]),-.014+rzz*np.cos(ga)],-1)
def cpw(v):
    x=v[:,0]; y=v[:,1]; h=ss(.800,.665,y)*.9; side=ss(.085,.155,np.abs(x)); W={'chest':1-h}; g=[ss(.02,-.09,x),1-ss(.02,-.09,x)-ss(-.02,.09,x),ss(-.02,.09,x)]
    for i in range(3): W[f'cp{i}']=h*np.clip(g[i],0,1)
    for s,k in ((1,'L'),(-1,'R')): W['arm'+k]=.55*side*(x*s>0)*ss(.83,.76,y); 
    return W
v,t,n=grid(P,False); s_=(n*(v*V(1,0,1))).sum()<0; t=t[:,::-1] if s_ else t; n=-n if s_ else n; uv=np.stack(np.meshgrid(np.linspace(0,1,cols),np.linspace(.5,.75,rows)),-1).reshape(-1,2); F.add(v,t,n,V(1,1,1),EMB,cpw(v),uv)
Pi=P*V(.985,1,.985)-V(0,.0025,0); v,t,n=grid(Pi,False); s_=(n*(v*V(1,0,1))).sum()>0; t=t[:,::-1] if s_ else t; n=-n if s_ else n; F.add(v,t,n,V(.30,.16,.30),CLO,cpw(v),uv*V(12,8))
edge=np.concatenate([P[:,0],P[-1,1:-1],P[::-1,-1]]); C=edge; N=C*V(1,0,1); N/=np.linalg.norm(N,axis=1,keepdims=True); vv,tt,nn,uv,ta=tube(C,N,.0034,.0034,6); F.add(vv,tt,nn,GOLD,GLD,cpw(vv))
v,t,n=star((0,.838,.0455),.0170,.0055,(0,.25,1)); F.add(v,t,n,GOLD,GLD,'chest'); 
for s in (1,-1): band([V(s*.016,.846,.036),V(s*.010,.842,.042),V(0,.839,.0440)],.0045,(0,.3,1),GOLD*.9,'chest',n=8)
# ---- 脚と長靴 ----
for s,k in ((1,'L'),(-1,'R')):
    H,Kn,An=B('leg'+k),B('shin'+k),B('foot'+k)
    leg=lambda p:smin(cap(p,H,Kn,.037,.0300),cap(p,Kn,An+V(0,.05,0),.0315,.026),.02); v,t,n=mesh(leg,H-V(.06,.42,.06),H+V(.06,.05,.06),.005,1500); y=v[:,1]; F.add(v,t,n,CRM*V(1.,.97,.98),CLO,{'leg'+k:ss(.275,.325,y),'shin'+k:1-ss(.275,.325,y)},np.stack([v[:,0]*20,y*20],-1))
    def boot(p):
        q=p-V(An[0],0,0); d=cap(q,(0,.200,-.002),(0,.085,-.004),.0385,.0325); d=smin(d,ell(q,(0,.044,.030),(.0335,.0350,.0640)),.030); d=smin(d,ell(q,(0,.048,-.010),(.0320,.0440,.0360)),.02); d=np.maximum(d,.016-q[...,1]); d=np.maximum(d,q[...,1]-.202); 
        for yy in (.105,.126,.147): d=d-.0012*np.exp(-((q[...,1]-yy)/.0045)**2)*0
        return d
    v,t,n=mesh(boot,(An[0]-.06,.005,-.07),(An[0]+.06,.215,.115),.0033,4200); y=v[:,1]; q=v-V(An[0],0,0); c=LEA*(1+.25*ss(.05,.0,np.abs(y-.075))*0+.35*ss(.085,.100,q[:,2]))[:,None]; crease=np.exp(-((y-.082-.012*np.sin(q[:,2]*60))/.004)**2); c=c*(1-.35*crease)[:,None]; w=ss(.105,.070,y); F.add(v,t,n,c,LTH,{'shin'+k:1-w,'foot'+k:w},np.stack([q[:,0]*8+q[:,2]*8,y*8],-1))
    sole=lambda p:np.maximum(ell(p-V(An[0],0,0),(0,.012,.028),(.0375,.030,.0695)),np.abs(p[...,1]-.0095)-.0092); so2=lambda p:smin(sole(p),np.maximum(ell(p-V(An[0],0,0),(0,.012,-.016),(.0350,.030,.0360)),np.abs(p[...,1]-.0095)-.0092),.01); v,t,n=mesh(so2,(An[0]-.05,-.004,-.065),(An[0]+.05,.026,.11),.0028,1100); F.add(v,t,n,LEA*.42,LTH,'foot'+k)
    v,t,n=torus((An[0],.200,-.002),.0375,.0062,(0,1,0),36,10,1.5); F.add(v,t,n,LEA*1.7,LTH,'shin'+k)
    for i,yy in enumerate((.098,.120,.142,.164)):      # 編み上げの紐と金具
        zf=.0325+.0065*(yy-.085)/.115+.000; 
        for d_ in (1,-1): band([V(An[0]-d_*.0135,yy-.008,zf-.0035),V(An[0],yy,zf+.0015),V(An[0]+d_*.0135,yy+.008,zf-.0035)],.0017,(0,0,1),V(.62,.50,.36),'shin'+k,H=.0012,k=6,n=8)
        for d_ in (1,-1): v,t,n=mesh(lambda p:sph(p,(An[0]+d_*.0150,yy+.008,zf-.0050),.0026),(An[0]+d_*.015-.005,yy+.003,zf-.011),(An[0]+d_*.015+.005,yy+.013,zf+.001),.0013,40); F.add(v,t,n,GOLD,GLD,'shin'+k)
F.save('princess.bin',dict(eye=ER,handAx=[[float(x) for x in (B('hand'+k)-B('fore'+k))] for k in 'LR']))
# ==== 刺繍の絵（上半分=スカート、その下=ケープ） ====
from PIL import Image,ImageDraw,ImageFilter
N=2048; col=Image.new('RGB',(N,N),(0,0,0)); G=Image.new('L',(N,N),0); g=ImageDraw.Draw(G); r=np.random.default_rng(11)
def st(x,y,R,n=5,inner=.42,rot_=0.,sy=1.):
    p=[(x+(R if i%2==0 else R*inner)*np.sin(i*np.pi/n+rot_),y-sy*(R if i%2==0 else R*inner)*np.cos(i*np.pi/n+rot_)) for i in range(2*n)]
    for dx in (-N,0,N): g.polygon([(a+dx,b) for a,b in p],fill=255)
def ln(pts,w):
    for dx in (-N,0,N): g.line([(a+dx,b) for a,b in pts],fill=255,width=w,joint='curve')
xs=np.arange(-20,N+40,4)
def border(y,w,amp=0,k=30): ln([(x,y+amp*np.cos(x/N*2*np.pi*k)) for x in xs],w)
SY=1024/ .5*.5 # スカートは縦0..1024が腰..裾
border(1004,9); border(988,4); border(905,4,16,30)
for i in range(30): st((i+.5)*N/30,944,19 if i%2 else 26,5 if i%2 else 4,.42 if i%2 else .30); st(i*N/30,900,7,4,.35)
for i in range(30): ln([((i+.0)*N/30+28*np.sin(b),975-24*np.cos(b)) for b in np.linspace(-1.5,1.5,14)],3)
for c0 in range(6):                                 # 星座の刺繍を裾から上へ
    x0=(c0+.5)*N/6; pts=[(x0+dx+r.uniform(-16,16),yy+r.uniform(-14,14)) for dx,yy in ((-90,840),(-30,770),(40,800),(20,700),(90,640),(60,560))]; ln(pts,2); 
    for (x,y),R in zip(pts,(15,10,13,17,10,13)): st(x,y,R,4 if R<12 else 5,.36)
for _ in range(230): y=1024*r.uniform(.12,.86)**.62; st(r.uniform(0,N),y,r.uniform(2.2,6.5),4,.32)
# ケープ y 1024..1536
border(1512,8); border(1497,3); 
for i in range(26): st((i+.5)*N/26,1466,15 if i%2 else 21,5,.42); 
border(1430,3,10,26)
cx=N/2; ph=np.linspace(0,2*np.pi,60); 
for pl in (([(cx+74*np.cos(b),1300+74*np.sin(b)) for b in ph]),): g.polygon(pl,fill=255)
g.polygon([(cx+34+66*np.cos(b),1286+66*np.sin(b)) for b in ph],fill=0); st(cx+44,1290,26,5,.42)
for i in range(16): b=i/16*2*np.pi; ln([(cx+(96)*np.cos(b),1300+96*np.sin(b)),(cx+(118 if i%2 else 134)*np.cos(b),1300+(118 if i%2 else 134)*np.sin(b))],4)
for _ in range(120): st(r.uniform(0,N),r.uniform(1090,1410),r.uniform(2.5,7),4,.32)
m=np.asarray(G.filter(ImageFilter.GaussianBlur(.8)).resize((1024,1024),Image.LANCZOS),float)/255
yy,xx=np.mgrid[0:1024,0:1024]/1024; base=np.zeros((1024,1024,3)); 
top=V(.030,.042,.170); hem=V(.105,.085,.330); k=ss(.0,.5,yy)[...,None]; base[:]=lerp(top,hem,k); cp=yy>.5; base[cp]=lerp(V(.020,.026,.105),V(.050,.046,.200),ss(.5,.75,yy[cp])[:,None]); nz=np.random.default_rng(3).normal(0,1,(1024,1024)); base*=(1+.05*nz)[...,None]
thread=.80+.35*np.sin(xx*1024*1.9+yy*1024*1.1); out=base*(1-m[...,None])+GOLD*np.clip(thread,.5,1.2)[...,None]*m[...,None]
enc=np.sqrt(np.clip(out/1.2,0,1))*255; Image.fromarray(np.concatenate([enc,(m*255)[...,None]],-1).clip(0,255).astype(np.uint8)).save(D+'princess.webp',quality=90,method=5,exact=True); print('princess.webp',os.path.getsize(D+'princess.webp')//1024,'KB')
