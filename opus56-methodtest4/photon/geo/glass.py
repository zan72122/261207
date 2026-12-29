"""ガラスの噴水と器、その中の水、流れ落ちる水。すべて閉じた立体で、壁の厚みを持つ。"""
from kit import *; from layout import *
def prof(pts,n): return spline(np.array(pts,float),n)
def closed_lathe(outer,inner,n,mod=None,no=160,ni=140):
    """外側の線と内側の線（どちらも軸から縁へ）をつなぎ、縁を丸めた閉じた器"""
    o=prof(outer,no); i=prof(inner,ni)[::-1]; a,b=o[-1],i[0]; c=(a+b)/2; r=(a-b)/2; t=np.linspace(0,np.pi,14)[1:-1]; up=np.array([-r[1],r[0]]); up=up if up[1]>0 else -up; lip=c+np.cos(t)[:,None]*r+np.sin(t)[:,None]*up; p=np.concatenate([o,lip,i]); p[:,0]=np.maximum(p[:,0],0); P,I=lathe(p,n,mod,closed=False); P,I=weld_axis(P,I); return P,orient(P,I)
def solid(pts,n,mod=None,m=200):
    p=prof(pts,m); p[:,0]=np.maximum(p[:,0],0); p[0,0]=p[-1,0]=0; P,I=lathe(p,n,mod,closed=False); P,I=weld_axis(P,I); return P,orient(P,I)
def flutes(k,a,y0=-9,y1=9,soft=.02,tw=0.,sharp=1.):
    """縦溝。k 本、深さ a（半径比）、tw はねじり(rad/m)"""
    def f(T,r,y,K):
        w=np.clip((y-y0)/soft,0,1)*np.clip((y1-y)/soft,0,1); c=np.abs(np.cos(.5*k*(T+tw*y)))**sharp; return r*a*w*(c-.6),0*y
    return f
def add(name,parts,at=(0,0,0)):
    P,I=merge(parts); P=P+np.asarray(at,float); N=vnormals(P,I); write_mesh(name,P,I,N); print(name,len(I)); return P,I
def fountain():
    fx,fz=FOUNT; A=(fx,0,fz); y0=-DEPTH; g=[]
    g.append(solid([(0,y0),(.15,y0),(.205,y0+.004),(.212,y0+.018),(.196,y0+.036),(.15,y0+.05),(.105,y0+.072),(.074,y0+.115),(.062,y0+.15),(0,y0+.152)],384,flutes(16,.05,y0+.045,y0+.16)))
    g.append(solid([(0,y0+.13),(.058,y0+.132),(.049,y0+.18),(.046,-.10),(.052,.0),(.062,.05),(.082,.085),(.090,.112),(.082,.140),(.056,.165),(.046,.19),(.050,.225),(.064,.27),(.080,.315),(.088,.345),(0,.352)],384,flutes(12,.10,y0+.15,.075,.03)))
    R=BOWL1_R; Y=BOWL1_Y
    def scal(k,a,r0,r1,dy=0.): # 縁の波：外へ行くほど強い
        def f(T,r,y,K): w=smoothstep((r-r0)/(r1-r0)); c=np.cos(k*T-k*.35); return a*w*c,dy*w*c
        return f
    def comb(*fs):
        def f(T,r,y,K): d=[q(T,r,y,K) for q in fs]; return sum(x[0] for x in d),sum(x[1] for x in d)
        return f
    rib1=lambda T,r,y,K:(np.where(K<160,1,0)*.0042*(np.abs(np.cos(12*T))-.6)*smoothstep((r-.05)/.06)*smoothstep((R-.004-r)/.03),0*y)
    g.append(closed_lathe([(0,Y-.075),(.05,Y-.075),(.10,Y-.068),(.19,Y-.044),(.28,Y-.006),(.345,Y+.045),(.385,Y+.105),(R+.004,Y+.158)],[(0,Y-.045),(.09,Y-.044),(.18,Y-.026),(.27,Y+.008),(.335,Y+.055),(.374,Y+.109),(R-.007,Y+.158)],720,comb(scal(LIPS,-.012,.30,R,-.010),scal(LIPS*2,.006,.32,R,.004),rib1)))
    s0=Y-.055; tw=flutes(10,.13,Y+.0,BOWL2_Y-.10,.05,tw=9.)
    g.append(solid([(0,s0),(.060,s0),(.056,Y-.02),(.036,Y+.03),(.028,Y+.08),(.030,Y+.14),(.040,Y+.20),(.044,Y+.235),(.036,Y+.27),(.024,Y+.30),(.022,Y+.32),(.030,Y+.335),(.036,Y+.345),(0,Y+.35)],320,tw))
    R2=BOWL2_R; Y2=BOWL2_Y; rib2=lambda T,r,y,K:(np.where(K<160,1,0)*.0030*(np.abs(np.cos(9*T))-.6)*smoothstep((r-.03)/.04)*smoothstep((R2-.003-r)/.02),0*y)
    g.append(closed_lathe([(0,Y2-.072),(.03,Y2-.072),(.065,Y2-.062),(.12,Y2-.036),(.168,Y2+.004),(.200,Y2+.045),(R2+.003,Y2+.088)],[(0,Y2-.047),(.06,Y2-.044),(.112,Y2-.022),(.158,Y2+.012),(.190,Y2+.049),(R2-.006,Y2+.088)],560,comb(scal(LIPS,-.008,.15,R2,-.007),scal(LIPS*2,.004,.16,R2,.003),rib2)))
    y=Y2-.055; g.append(solid([(0,y),(.034,y),(.030,Y2-.01),(.019,Y2+.03),(.015,Y2+.07),(.022,Y2+.10),(.026,Y2+.112),(.020,Y2+.126),(.017,Y2+.136),(.030,Y2+.165),(.044,Y2+.20),(.046,Y2+.228),(.036,Y2+.262),(.020,Y2+.30),(.008,Y2+.335),(0,Y2+.352)],320,flutes(8,.16,Y2+.135,Y2+.33,.04,tw=14.)))
    add('fountain.msh',g,A)
    # 金の輪
    q=[]
    for yy,r,t in ((y0+.157,.060,.0075),(.183,.0495,.0065),(.350,.074,.008),(Y+.322,.0245,.005),(Y2+.131,.0195,.0045)):
        a=np.linspace(0,2*np.pi,160,endpoint=False); b=np.linspace(0,2*np.pi,24,endpoint=False); T,B=np.meshgrid(a,b,indexing='ij'); rr=r+t*np.cos(B); P=np.stack([rr*np.cos(T),yy+t*np.sin(B),rr*np.sin(T)],-1).reshape(-1,3); I=grid_faces(160,24,True,True); q.append((P,orient(P,I)))
    add('gold_rings.msh',q,A)
    # 鉢の水：縁の少し下まで。面には同心の細波
    w=[]; rng=np.random.default_rng(3)
    for R_,lev,top,am,stemr in ((R,Y+.143,[(0,Y-.05),(.09,Y-.049),(.18,Y-.031),(.27,Y+.003),(.337,Y+.05),(.377,Y+.105)],.0011,.03),(R2,Y2+.077,[(0,Y2-.052),(.06,Y2-.049),(.113,Y2-.027),(.160,Y2+.008),(.193,Y2+.046)],.0008,.02)):
        rs=np.linspace(0,1,150)[::-1]; rmax=R_-.010; body=prof(top,90); body=body[body[:,1]<lev-.004]; n=512; T=np.linspace(0,2*np.pi,n,endpoint=False)
        P=[];hs=[(R_*.93*np.cos(a),R_*.93*np.sin(a)) for a in rng.uniform(0,6.28,3)]
        for (r,yy) in body: P.append(np.stack([r*np.cos(T),np.full(n,yy),r*np.sin(T)],1))
        P.append(np.stack([rmax*np.cos(T),np.full(n,lev),rmax*np.sin(T)],1))
        for s in rs:
            r=s*rmax; X,Z=r*np.cos(T),r*np.sin(T); h=lev+am*np.cos(r*2*np.pi/.030)*np.exp(-r/.10)
            for i,(a,b) in enumerate(hs): d=np.hypot(X-a,Z-b); h=h+am*.55*np.cos(d*2*np.pi/(.026+.004*i)+i)*np.exp(-d/.12)
            h=h+.0011*np.exp(-np.maximum(rmax-r,0)/.0027); P.append(np.stack([X,h,Z],1))
        m=len(P); P=np.stack(P,1).reshape(-1,3); I=grid_faces(n,m,True,False); P,I=weld_axis(P,I); w.append((P,orient(P,I)))
    # 落ちる筋
    def fall(p0,v0,yend,seed,r0=.0028,broke=.55):
        r=np.random.default_rng(seed); H=p0[1]-yend; T=np.sqrt(2*H/9.81); t=np.linspace(0,T*1.02,700); d=nrm(np.array([v0[0],0,v0[1]])); vh=np.hypot(*v0); p=p0+d*(vh*t)[:,None]; p[:,1]=p0[1]-4.905*t*t; v=np.hypot(vh,9.81*t); s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))]; rad=r0*np.sqrt((vh+.25)/(v+.25)); p[:,0]+=.0012*np.sin(s*37+seed)*s/s[-1]; p[:,2]+=.0012*np.cos(s*31+seed*2)*s/s[-1]
        tb=int(len(t)*broke); lam=.021; g=np.exp((s-s[tb])/.045); wob=1+np.clip(.62*g,0,.62)*np.cos(2*np.pi*s/lam); k=p[:tb]; out=[tube(k,(rad*wob)[:tb]*np.clip((tb-np.arange(tb))/8,.05,1),20)]
        # 玉の列
        a=s[tb]+.006
        while a<s[-1]:
            j=np.searchsorted(s,a); j=min(j,len(t)-1); rr=rad[j]*(1.55+.35*r.random()); P,I=sphere(rr,24,14); e=.16*np.cos(a*90+r.random()*2); P=P*np.array([1-e/2,1+e,1-e/2]); out.append((P+p[j]+r.normal(0,.0007,3),I)); a+=lam*(1+.12*r.normal())*(1+.5*(j-tb)/len(t))
        return out
    fr=[];ang=[2*np.pi*i/LIPS+.35 for i in range(LIPS)]
    for i,a in enumerate(ang):
        c,s=np.cos(a),np.sin(a); fr+=fall(np.array([(R-.008)*c,Y+.1475,(R-.008)*s]),(.24*c,.24*s),-.004,i+1)
        b=a+np.pi/LIPS*0; fr+=fall(np.array([(R2-.008)*np.cos(b),Y2+.081,(R2-.008)*np.sin(b)]),(.15*np.cos(b),.15*np.sin(b)),Y+.139,i+20,.0022,.8)
    add('bowlwater.msh',w,A); add('streams.msh',fr,A)
def smoothstep(x): x=np.clip(x,0,1); return x*x*(3-2*x)
# ---- 縁石に置く器
VY=RIM_Y+.0002
def cutbowl(at):
    """切子の鉢：斜め格子の角錐を外側に刻む"""
    n=1440; no=420; H=.098
    def cut(T,r,y,K):
        o=K<no; u=T*24/(2*np.pi); v=(y-.012)/.0165; a=(u+v)%1; b=(u-v)%1; d=np.minimum(np.minimum(a,1-a),np.minimum(b,1-b))*2; w=smoothstep((y-.020)/.004)*smoothstep((H-.022-y)/.003); star=np.abs(np.sin(12*T))*smoothstep((.020-y)/.003)*smoothstep((r-.012)/.008); rim=smoothstep((y-(H-.012))/.012); return np.where(o,-.0042*w*(1-d)-.0022*star*0,0)+.0035*rim*np.cos(24*T)*0,.0030*rim*(np.abs(np.cos(12*T))-.5)
    P,I=closed_lathe([(0,.0),(.036,.0),(.041,.0015),(.044,.006),(.050,.013),(.066,.027),(.080,.047),(.089,.070),(.0945,H)],[(0,.0125),(.030,.0125),(.044,.017),(.060,.030),(.073,.049),(.0825,.072),(.0885,H)],n,cut,no,240); add('cutbowl.msh',[(P,I)],at)
    lev=.063; b=prof([(0,.0117),(.030,.0117),(.0446,.0163),(.0606,.0293),(.0737,.0485),(.0800,.0615)],80); b=b[b[:,1]<lev]; r=np.linspace(.0803,0,120); top=np.stack([r,lev+.0007*np.cos(r*2*np.pi/.016)*np.exp(-r/.05)+.0010*np.exp(-(.0803-r)/.0022)],1); p=np.concatenate([b,top]); p[0,0]=p[-1,0]=0; P,I=lathe(p,512,closed=False); P,I=weld_axis(P,I); add('cutbowl_water.msh',[(P,orient(P,I))],at)
def goblet(at):
    """脚つき杯：面取りの脚、うっすら縦の光学模様、薔薇水"""
    n=960; no=420; f=flutes(8,.20,.018,.078,.010,sharp=.6)
    def md(T,r,y,K):
        a,b=f(T,r,y,K); o=K<no; w=smoothstep((y-.088)/.02)*smoothstep((.165-y)/.03); return np.where(o,a+.0011*w*np.cos(14*T),0),0*y
    P,I=closed_lathe([(0,.0004),(.030,.0004),(.0345,.0010),(.0350,.0026),(.030,.0046),(.018,.0078),(.0098,.014),(.0062,.026),(.0052,.044),(.0056,.058),(.0088,.067),(.0108,.0725),(.0088,.078),(.0066,.083),(.0125,.0905),(.0245,.102),(.0335,.121),(.0370,.145),(.0362,.172),(.0335,.198)],[(0,.0935),(.0100,.0950),(.0215,.1045),(.0308,.1225),(.0346,.145),(.0341,.172),(.0318,.198)],n,md,no,200); add('goblet.msh',[(P,I)],at)
    lev=.152; b=prof([(0,.0929),(.0102,.0944),(.0219,.1039),(.0313,.1220),(.0349,.1452),(.0350,.151)],90); b=b[b[:,1]<lev]; r=np.linspace(.0350,0,80); top=np.stack([r,lev+.0009*np.exp(-(.0350-r)/.0022)],1); p=np.concatenate([b,top]); p[0,0]=p[-1,0]=0; P,I=lathe(p,480,closed=False); P,I=weld_axis(P,I); add('goblet_wine.msh',[(P,orient(P,I))],at)
def ball(at):
    """手吹きの硝子玉の花器：玉の中に水と一輪"""
    n=720; no=360
    P,I=closed_lathe([(0,0),(.022,0),(.031,.0015),(.047,.013),(.058,.034),(.0595,.055),(.052,.077),(.037,.093),(.0225,.102),(.0165,.112),(.0165,.128),(.0215,.143),(.0275,.150)],[(0,.0095),(.018,.0100),(.030,.0125),(.0435,.021),(.0535,.038),(.0555,.055),(.0485,.075),(.034,.0895),(.0195,.0990),(.0135,.111),(.0135,.128),(.0185,.1425),(.0247,.1505)],n,None,no,240); add('vase.msh',[(P,I)],at)
    lev=.082; b=prof([(0,.0088),(.018,.0093),(.0304,.0118),(.0440,.0203),(.0540,.0378),(.0560,.055),(.0491,.0752),(.0432,.0815)],110); b=b[b[:,1]<lev]; r=np.linspace(.0428,0,80); top=np.stack([r,lev+.0009*np.exp(-(.0428-r)/.0022)],1); p=np.concatenate([b,top]); p[0,0]=p[-1,0]=0; P,I=lathe(p,480,closed=False); P,I=weld_axis(P,I); add('vase_water.msh',[(P,orient(P,I))],at)
def egg(at):
    """多面に磨いた水晶の卵。平らな面ごとに虹が一つずつ飛ぶ"""
    from scipy.spatial import ConvexHull; Q=[]
    for y,r,n,o in ((0,.0085,8,0),(.0065,.0180,8,.5),(.0190,.0275,16,0),(.0330,.0285,16,.5),(.0465,.0215,16,0),(.0560,.0120,8,.5),(.0600,.0060,8,0)): a=(np.arange(n)+o)*2*np.pi/n; Q.append(np.stack([r*np.cos(a),np.full(n,y),r*np.sin(a)],1))
    P=np.concatenate(Q); I=ConvexHull(P).simplices; c=P.mean(0); t=P[I]; f=np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]); I=np.where((((t.mean(1)-c)*f).sum(1)<0)[:,None],I[:,[0,2,1]],I); P=P[I].reshape(-1,3); write_mesh('egg.msh',P+np.array(at),np.arange(len(P)).reshape(-1,3))
V_EGG=(-.795,VY,1.585); V_BOWL=(-.98,VY,1.47); V_GOB=(-.66,VY,1.52); V_VASE=(-1.30,VY,1.50)
if __name__=='__main__':
    import sys; w=sys.argv[1:] or ['fountain','vessels']
    if 'fountain' in w: fountain()
    if 'vessels' in w: cutbowl(V_BOWL); goblet(V_GOB); ball(V_VASE); egg(V_EGG)
