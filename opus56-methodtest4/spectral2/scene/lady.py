"""姫: 第1題材の姫(体・顔・髪・衣装・装身具)をそのまま呼び、数値と差し替え関数だけを渡す"""
from common import *
import types,make_princess,pose,hair,jewel,gems,dress,princess
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter1d as g1
ss=hair.ss
# ---------- ポーズ: 右の掌を上に向け、オパールを光に差し出す(部屋の座標) ----------
pose.WR=rotm([0,1,0],-14.0);pose.WT=np.array([0.60,0.0,-0.52])
pose.HAND=dict(knuckle=(0.150,1.165,-0.235),up=(-0.80,0.16,0.42),palm=(-0.10,0.97,0.16));pose.ABD=20
_f,_b=pose.fingers,pose.build
CURL=[(-6,-4,-2),(-3,0,0),(1,4,2),(5,8,4)];THUMB=(0,4,6)
def _fing(b,sd,curl,spread=0,thumb=(8,10,8),abd=0): return _f(b,sd,CURL,spread=-3,thumb=THUMB,abd=pose.ABD) if sd=='R' else _f(b,sd,curl,spread=spread,thumb=thumb,abd=abd)
pose.fingers=_fing
_B={}
pose.build=lambda b,targets=None:_B.update(b=b) or _b(b,targets=(('R',tuple(pose.WR.T@np.array(pose.HAND['palm']))),('L',(-0.80,-0.42,-0.40))))
# ---------- 肩の前の髪: 太さ・波・長さの違う房に分け、房と房のあいだに隙間を作る ----------
LK=dict(len=0.47,n=17,s=[0,.07,.14,.21,.28,.35,.46],x=[0,0,.006,.014,.014,.010,.004],z=[0,.010,.026,.045,.056,.060,.060],A=[1,.92,.84,.82,.82,.80,.70],B=[1,1.05,1.12,1.15,1.12,1.05,.90],tw=[0,8,20,34,46,54,58],g=[0,.05,.14,.24,.34,.48,.86],w=[0,.002,.006,.010,.013,.014,.013])
def front_lock(S,fwd,earY,tree,CP,CN,rng):
    K,n,_=S.shape;idx=np.where(fwd)[0];Q=S[:,idx];y0=earY+0.082-0.070*rng.random(len(idx));below=Q[...,1]<y0;k0=np.where(below.any(0),below.argmax(0),K-1);ok=k0<K-20;idx,Q,k0=idx[ok],Q[:,ok],k0[ok];m=len(idx);J=np.arange(m)
    p0=Q[k0,J];cx,cz=np.median(p0[:,0]),np.median(p0[:,2]);A0=1.9*p0[:,2].std();B0=1.9*p0[:,0].std();sq=lambda x:1.25*np.tanh(x/1.25);a=sq((p0[:,2]-cz)/A0);b=sq((p0[:,0]-cx)/B0)
    # 房の中心: 断面の中でなるべく離れた点を選ぶ。太さは房ごとに変える
    X_=np.column_stack([a,b*.8]);c=[int(rng.integers(m))]
    for _ in range(LK['n']-1): q=rng.choice(m,200,replace=False);d=cKDTree(X_[c]).query(X_[q])[0]*rng.uniform(.6,1.4,200);c.append(int(q[d.argmax()]))
    wt=rng.uniform(.75,1.35,LK['n']);D_=np.linalg.norm((X_+rng.normal(0,.02,X_.shape))[:,None]-X_[c][None],axis=2)/wt;l=D_.argmin(1);ac=np.array([a[l==k].mean() if (l==k).any() else 0 for k in range(LK['n'])]);bc=np.array([b[l==k].mean() if (l==k).any() else 0 for k in range(LK['n'])])
    seg=np.linalg.norm(np.diff(Q,axis=0),axis=2);al=np.concatenate([np.zeros((1,m)),np.cumsum(seg,0)]);s_=np.maximum(al-al[k0,J],0)
    Tl=LK['len']*rng.uniform(.74,1.06,LK['n']);T=Tl[l]*(1-.13*rng.random(m)**2);s_=s_*(T/np.maximum(s_[-1],1e-3))[None];u=s_/T[None]
    f=lambda k:np.interp(s_,LK['s'],LK[k]);A=A0*f('A');B=B0*f('B');ph=-np.radians(f('tw'));g=np.maximum(f('g'),.95*ss(.80,1.0,u));lam=rng.uniform(.148,.172,LK['n'])[l];p1=(1.0*ac+.6*bc+rng.normal(0,.45,LK['n']))[l];am=f('w')*rng.uniform(.7,1.25,LK['n'])[l];spin=2*np.pi*s_/lam*rng.uniform(.10,.34,LK['n'])[l]
    da,db=(a-ac[l])*(1-g),(b-bc[l])*(1-g);dA=da*A*np.cos(spin)-db*B*np.sin(spin);dB=da*A*np.sin(spin)+db*B*np.cos(spin);sprd=1+.10*ss(.10,.30,s_);AA=ac[l]*A*sprd+dA;BB=bc[l]*B*sprd+dB
    w1=2*np.pi*s_/lam+p1;X=cx+f('x')+AA*np.sin(ph)+BB*np.cos(ph)+am*np.sin(w1);Z=cz+f('z')+AA*np.cos(ph)-BB*np.sin(ph)+.55*am*np.cos(w1);e0=1-ss(0,.17,s_);X=X+(p0[:,0]-X[k0,J])*e0;Z=Z+(p0[:,2]-Z[k0,J])*e0
    ds=np.diff(s_,axis=0);dy=-np.sqrt(np.maximum(ds**2-np.diff(X,axis=0)**2-np.diff(Z,axis=0)**2,(.35*ds)**2));Y=np.concatenate([np.zeros((1,m)),np.cumsum(dy,0)]);Y=p0[:,1]+Y-Y[k0,J];N=np.stack([X,Y,Z],-1);D=np.zeros((K,m,3))
    for k in range(K): dist,i=tree.query(N[k],k=4,workers=4);q=CP[i].mean(1);nq=nrm(CN[i].sum(1));sd=((N[k]-q)*nq).sum(1);D[k]=nq*np.where(dist[:,0]<.06,np.maximum(.003+np.maximum(BB[k]+1.1*B[k],0)*.75*ss(.0,.30,s_[k])-sd,0),0)[:,None]
    N=N+g1(D,10.0,axis=0,mode='nearest');t=np.clip(s_/.150,0,1);t=(t*t*(3-2*t))*(np.arange(K)[:,None]>=k0[None]);S=S.copy();S[:,idx]=Q*(1-t[...,None])+N*t[...,None];return S,(idx,a,b,t,s_)
hair.front_lock=front_lock
_groom=hair.groom
def groom(info,coll,**k):
    """髪の仕上げ: 分け目を左右の毛で狭める、頭頂に細い毛束の起伏を付ける、耳の高さの折れをならす"""
    S=_groom(info,coll,**k);Hm=info['b'].M['head'];Rh=Hm[:3,:3];q=np.random.default_rng(31);fw=info['hair_fwd'];rt=(S[:,0]-Hm[:3,3])@Rh;h=np.linalg.norm(np.diff(S,axis=1),axis=2).mean(1)[:,None];arc=np.arange(S.shape[1])[None]*h;hc=Rh@np.array([0,1.592,.018])+Hm[:3,3];cap=lambda a,b,c,d:(ss(a,b,arc)*(1-ss(c,d,arc)))[...,None]
    # 毛束: 近い根元どうしを代表の1本へ寄せ、束ごとに高さを変える
    sd=np.where(rt[:,0]>.012,1.,-1.);c=q.choice(len(S),620,replace=False);K=np.column_stack([rt+q.normal(0,.0012,rt.shape),sd*.05]);i=cKDTree(np.column_stack([rt[c],sd[c]*.05])).query(K)[1];S=S+(S[c][i]-S)*cap(.02,.07,.16,.26)*.42;S=S+nrm(S-hc)*(np.clip(q.normal(0,.0013,620),-.0016,.0030)[i])[:,None,None]*cap(.015,.06,.18,.30)
    # 折れ: 房へ移る高さだけ、毛に沿ってならす
    G=g1(S,8.0,axis=1,mode='nearest');y=S[...,1]-(Rh@np.array([0,1.545,.02])+Hm[:3,3])[1];w=(ss(-.17,-.06,y)*(1-ss(.08,.12,y))*fw[:,None]*ss(.03,.07,arc))[...,None];S=S+(G-S)*w
    # 分け目: すぐ脇の毛の写しを、根元だけ分け目の線へ寄せる
    xp=.012+.003*np.sin(rt[:,2]*70);d=np.abs(rt[:,0]-xp);m=np.where((d<.016)&(rt[:,1]>1.612))[0];m=q.choice(m,7000,p=(lambda v:v/v.sum())(1+1.5*(rt[m,2]>.085)));sh=(-sd[m]*(d[m]-q.uniform(.0004,.0030,len(m))))[:,None]*Rh[:,0][None];e=(1-ss(.0,.045,arc[m]))[...,None];N=S[m]+sh[:,None]*e-nrm(S[m]-hc)*e*.0005;N=N+q.normal(0,.0006,(len(m),1,3))*(1-e)
    print('分け目に足した毛',len(m));info['hair_fwd']=np.r_[fw,fw[m]];return np.concatenate([S,N])
hair.groom=groom
# ---------- 肌: 血色・色素のむら、うすいそばかす、頬の赤み、掌のしわ(細分後の頂点に塗る) ----------
_lips=princess.lips
def _noise(R,s0,seed,k=14): q=np.random.default_rng(seed);return sum(np.sin(R@(nrm(q.normal(size=3))*2*np.pi/(s0*q.uniform(.7,1.4)))+q.uniform(0,6.28)) for _ in range(k))/np.sqrt(k/2)
def lips(A,Rr):
    A=np.array(A,float);X=Rr[:,0]*1e3;Y=Rr[:,1]*1e3-1500;Z=Rr[:,2]*1e3;ax=np.abs(X);face=ss(-60,-30,Y)*ss(40,70,Z);up=ss(-420,-330,Y)
    A[:,1]*=1+face*(.13*_noise(Rr,.0042,1)+.11*_noise(Rr,.011,2))+(1-face)*(.10*_noise(Rr,.007,3)+.09*_noise(Rr,.022,4));A[:,0]*=1+.13*_noise(Rr,.006,5)+.08*_noise(Rr,.019,6)
    A[:,1]+=face*(.0085*np.exp(-((ax-37)/13)**2-((Y-34)/12)**2)+.006*np.exp(-(X/9)**2-((Y-31)/7)**2)*(Z>120)+.0035*np.exp(-(X/12)**2-((Y+27)/8)**2))
    q=np.random.default_rng(21);c=[];
    while len(c)<230:
        p=q.normal(size=2)*[24,9]+[0,43]
        if abs(p[0])<58: c.append(p)
    c=np.array(c);k=np.where((face>.5)&(Z>75)&(Y>8)&(Y<75))[0];d,i=cKDTree(c).query(np.column_stack([X[k],Y[k]]));rr=q.uniform(.45,.95,len(c));A[k,0]+=(q.uniform(.004,.014,len(c)))[i]*np.exp(-(d/rr[i])**2)
    A[:,2]*=1-face*(.12*np.exp(-(X/16)**2)*ss(20,34,Y)+.05*np.exp(-((ax-37)/13)**2-((Y-44)/9)**2))+.05*_noise(Rr,.009,7)
    b=_B['b'];J=lambda n,e='head':b.V[b.joints[b.bones[n+'.R'][e]]].mean(0);k2,k5,w=J('finger2-1'),J('finger5-1'),J('wrist');u=nrm((k2+k5)/2-w);v=nrm((k2-k5)-u*((k2-k5)@u));n=np.cross(u,v);n=n*np.sign(-n[1]);L=np.linalg.norm((k2+k5)/2-w);Wd=(k2-k5)@v;D=Rr-w;h=D@n;m=np.where((np.linalg.norm(Rr-J('finger3-1'),axis=1)<.13)&(Rr[:,0]*k2[0]>0))[0]
    P2=np.column_stack([D[m]@u/L,((Rr[m]-k5)@v)/Wd]);pal=h[m]>-.004;cr=np.zeros(len(m))
    for pts,wd,st in (([(.74,-.22),(.80,.05),(.88,.35),(1.00,.66)],.75,1),([(.80,1.10),(.77,.80),(.68,.45),(.55,.10)],.70,.9),([(.80,1.12),(.70,.84),(.53,.62),(.33,.50),(.10,.46)],.85,1.),([(.42,.05),(.52,.22),(.60,.30)],.5,.45),([(-.01,-.2),(.0,.4),(-.01,1.0)],.7,.7)):
        s_=spline([(a,b_,0) for a,b_ in pts],200)[:,:2]*[L*1e3,Wd*1e3];d=cKDTree(s_).query(P2*[L*1e3,Wd*1e3])[0];cr=np.maximum(cr,st*np.exp(-(d/wd)**2)*pal)
    for f in range(2,6):
        for j in (1,2,3): p0=J(f'finger{f}-{j}');dr=nrm(J(f'finger{f}-{j}','tail')-p0);q_=Rr[m]-p0-(dr*(.010 if j==1 else 0));t=q_@dr;rad=np.linalg.norm(q_-t[:,None]*dr,axis=1);cr=np.maximum(cr,.8*np.exp(-(t*1e3/.65)**2)*(rad<.0125)*((q_@n)>.001))
    A[m,1]+=.040*cr;A[m,0]+=.010*cr;pb=pal*ss(.0,.012,h[m]+.006);A[m,1]+=.006*pb*(1+.35*_noise(Rr[m],.006,9));O=_lips(A,Rr);lp=(O[:,2]<.9*A[:,2])&(Y>-20)&(Y<20);O[lp,2]*=.80;return O
princess.lips=lips
# ---------- 装身具: カット石 → オパールのカボションと真珠 ----------
def drop_pearl(*a): return lathe(spline([(.0005,1.9),(.10,1.75),(.30,1.35),(.72,.72),(1.0,.0),(.88,-.52),(.50,-.88),(.0005,-1.0)],60),48)
jewel.gems=types.SimpleNamespace(brilliant=lambda **k:cabochon(1.0*k['sx'],1.0,.52) if k.get('sx')==.80 else gems.brilliant(**k),rose_drop=drop_pearl)
SceneW2.MAT.update(satin=dict(type='princ',lch=(.66,.062,200),rough=.46,ry=.26,f0=.07,spec=(.97,.014,190),sheen=.16,sheenlch=(.88,.03,195),weave=1,weavescale=420),
 satin2=dict(type='princ',tex='data/velvet_t.tex',bump='data/velvet_t_b.tex',bumph=.00008,rough=.85,f0=.012,sheen=.42,sheenlch=(.66,.095,200),sheenr=.32),sash=dict(type='princ',lch=(.80,.036,82),rough=.46,ry=.28,f0=.06,spec=(.96,.02,85),sheen=.15,sheenlch=(.9,.03,85)),
 pearl=dict(type='nacre',lch=(.815,.020,85),dnm=385,rough=.18,nrough=.40,jit=.055,nlay=140,dvar=.030,gs=.005),sapj=dict(type='opal',lch=(.18,.022,265),dnm=286,rough=.055,tilt=.30,dvar=.10,gs=.0024,sub=.25,dep=.0002,mos=.13,mub=.006,rods=.35,lam=.0002,lamt=.03))
SKIP=('j_neck_',)
class LadyW:
    """メッシュの書き出しに割り込む: 首飾りは作り直すので捨て、丸い石は面取りを消してなめらかな法線に戻す"""
    def __init__(s,w): s.w=w
    def __getattr__(s,k): return getattr(s.w,k)
    def curves(s,n,st,mat,radius,taper=.35):
        if n=='p_lash':      # まつ毛: 3〜5本ずつ先が寄る束、長さのばらつき
            q=np.random.default_rng(6);o=[];i=0
            while i<len(st):
                g=[np.asarray(a,float) for a in st[i:i+int(q.integers(3,6))]];i+=len(g);tip=np.mean([a[-1] for a in g],0)
                for a in g: t=np.linspace(0,1,len(a))[:,None];a=a[0]+(a-a[0])*q.uniform(.70,1.08);o.append(a+(tip-a[-1])*t**2*q.uniform(.35,.70) if np.linalg.norm(tip-a[-1])<.004 else a)
            st=o;radius=.000058
        s.w.curves(n,st,mat,radius,taper)
    def mesh(s,n,m,mat,flat=False):
        if n.startswith(SKIP): return
        if mat=='sapj': u,i=np.unique(np.round(m.P,6),axis=0,return_inverse=True);F=i.ravel()[m.F];F=F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2])];m=Mesh(u,F).smooth();flat=False;mat='pearl' if n=='j_ear_sapj' else mat
        if mat=='sclera':    # 目頭と目尻の結膜: 眼球とまぶたの間が眼窩の奥まで抜けて黒く見えるので、横長の肉色の面で塞ぐ
            P=m.P;x=np.linalg.lstsq(np.column_stack([2*P,np.ones(len(P))]),(P**2).sum(1),rcond=None)[0];c=x[:3];R=np.sqrt(x[3]+c@c);g=nrm(P[m.UV[:,1]<1e-6].mean(0)-c);h=nrm(np.cross([0,1,0],g));q=sphere([0,0,0],1.,96,72);u=q.P[q.F].mean(1);q.F=q.F[(np.abs(u[:,0])>.40)|(u[:,2]<0)];t=np.clip((np.abs(q.P[:,0])*1.36-.62)/.56,0,1)[:,None]**1.6
            q.P=c-g*.03*R+(q.P*[1.36,1.,.92])@np.stack([h,np.cross(g,h),g])*R;q=q.smooth();q.C=oklch(.855,.016,58)*(1-t)+oklch(.70,.070,28)*t;s.w.mesh(n.replace('sclera','conj'),q,mat)
        s.w.mesh(n,m,mat,flat)
def necklace(s,info,put):
    """真珠3連とオパールの垂れ飾り"""
    from vault import strand,spheres,DN
    S,Rk=info['skinP'],info['skinR'];Nn=Mesh(S,info['skinF']).smooth().N;m=(Rk[:,1]>1.24)&(np.abs(Rk[:,0])<.15)&(np.linalg.norm(Nn,axis=1)>.5);sf=jewel.Surf(S[m],Nn[m],Rk[m],-.012,.07);a=np.linspace(-np.pi,np.pi,1441);PP=[];RR=[]
    for f,bk,r in ((1.350,1.402,.0036),(1.330,1.396,.0040),(1.306,1.390,.0046)):
        y=bk+(f-bk)*(.5+.5*np.cos(a))**2.2;Q,N=sf(a,y,r*1.02);Q=np.stack([np.convolve(np.r_[Q[-42:-1,k],Q[:,k],Q[1:42,k]],np.ones(83)/83,'valid') for k in range(3)],1);C,R=strand(Q,r,1.01,.02,int(f*1e4));PP.append(C);RR.append(R)
    s.mesh('j_pstr',put(spheres(np.concatenate(PP),np.concatenate(RR),40,24,seed=5,dnm=DN['p_white'])),'p_white');K=jewel.Kit();q,n=sf([0.0],1.306-.0165,.0040);n0=nrm(n[0]+[0,.10,0]);K.stone('sapj',cabochon(.80,1.0,.52),q[0],n0,.0112,lift=.42,prong=0);M=jewel.fr(n0);t=np.linspace(0,2*np.pi,33)
    for k in range(18): b=2*np.pi*k/18;K.gold.append(sphere(q[0]+n0*.003+M[:,0]*np.cos(b)*.0106+M[:,2]*np.sin(b)*.0128,.00135,12,8))
    K.gold.append(tube(np.array([q[0]+[0,.0165,.0045],q[0]+[0,.0125,.0040]]),.0011,8));K.flush(s,put,'jn');info['pendant']=info['w'](q[0])
def palm_opal(s,info):
    """掌のオパール: 掌の皮膚に平面を当てはめ、その向きに寝かせて、柔らかい皮膚へ最大 1.5 mm だけ沈める"""
    S=info['w'](info['skinP']);N=Mesh(info['skinP'],info['skinF']).smooth().N@pose.WR.T;c=info['palm'];n=nrm(np.array(pose.HAND['palm']));u=nrm(np.array(pose.HAND['up']));u=nrm(u-n*(u@n));c0=c-u*.030
    for _ in range(4):
        v=np.cross(n,u);k=(np.linalg.norm(S-c0,axis=1)<.045)&(N@n>.35);T=S[k]-c0;a,b,h=T@u,T@v,T@n;m=(np.abs(a)<.026)&(np.abs(b)<.020);m&=h<np.median(h[m])+.010;q=np.linalg.lstsq(np.column_stack([a[m],b[m],np.ones(m.sum())]),h[m],rcond=None)[0];n=nrm(n-u*q[0]-v*q[1]);u=nrm(u-n*(u@n));c0=c0+n*(((T[m]@n).mean())-0)
    v=np.cross(n,u);r=.0235;M=np.stack([nrm(u*.92+v*.38),n,np.cross(nrm(u*.92+v*.38),n)],1);g=cabochon(1.0,.76,.50,base=.20);V=g.P*r@M.T;k=(np.linalg.norm(S-c0,axis=1)<.06)&(N@n>.1);T=S[k]-c0;tr_=cKDTree(np.column_stack([T@u,T@v]));lo=V[g.P[:,1]<.02];d,i=tr_.query(np.column_stack([lo@u,lo@v]),k=3);H=(T@n)[i].mean(1);H=H[d[:,0]<.003];lh=(lo@n)[d[:,0]<.003];lift=np.max(H-lh)-.0015;t=c0+n*lift;gap=lh+lift-H;print('掌の向き',np.round(n,2),'石と皮膚のすきま(mm) 最小 %.1f 中央 %.1f'%(gap.min()*1e3,np.median(gap)*1e3))
    ax=nrm(np.array([-.30,.80,.52]));s.mesh('hand_op',axisC(g.xf(scale=[r]*3).xf(M=M,t=t),ax),'o_hand');return t
def build(s,I,q,nh):
    import ornament;ornament.velvet('velvet_t',(.33,.070,206))
    w=LadyW(s);P=make_princess.build(w,(pose.WR,pose.WT),skirt='lo',hair=nh);put=lambda m:m.xf(M=pose.WR,t=pose.WT);necklace(w,P,put);I['hand']=palm_opal(s,P);return P
