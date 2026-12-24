"""待機・手を振る・歩行。毎フレームの骨の回転を式と逆運動学（IK）で作り、スカートと髪は遅れと脚の押し出しを計算して焼き込む。
回転は「親から見た回転」。Tポーズで全部ゼロ。右側は左側の式を鏡写しにして使う。"""
import numpy as np
from rig import *
FPS=30; D=np.radians; M=np.diag([-1.,1,1]); I3=np.eye(3)
def rx(a): a=D(a); c,s=np.cos(a),np.sin(a); return np.array([[1,0,0],[0,c,-s],[0,s,c]])
def ry(a): a=D(a); c,s=np.cos(a),np.sin(a); return np.array([[c,0,s],[0,1,0],[-s,0,c]])
def rz(a): a=D(a); c,s=np.cos(a),np.sin(a); return np.array([[c,-s,0],[s,c,0],[0,0,1]])
def nrm(v): return v/np.linalg.norm(v)
def mat_quat(R):
    from scipy.spatial.transform import Rotation as Ro
    return Ro.from_matrix(R).as_quat()
def part(R,t):
    """回転の t 倍（0.5 なら半分）"""
    from scipy.spatial.transform import Rotation as Ro
    return Ro.from_rotvec(Ro.from_matrix(R).as_rotvec()*t).as_matrix()
def ease(a,b,x): return float(smooth(a,b,x))
def frame(d,n): d=nrm(d); n=nrm(n-d*np.dot(n,d)); return np.stack([d,n,np.cross(d,n)],1)
class Pose:
    def __init__(s): s.R={n:I3 for n in NAMES}; s.t=np.zeros((len(NAMES),3)); s.away=dict(L=0.,R=0.)
    def set(s,n,R): s.R[n]=R
    def both(s,n,RL,RR=None): s.R[n+'_L']=RL; s.R[n+'_R']=M@(RL if RR is None else RR)@M
    def arr(s):
        for S in 'LR':                                                          # 補助の骨は、曲がりの半分
            for h,c in(('upperarm_half','upperarm'),('forearm_half','forearm'),('shin_half','shin')): s.R[f'{h}_{S}']=part(s.R[f'{c}_{S}'],.5)
        return np.array([s.R[n] for n in NAMES])
def fkp(p):
    R=p.arr(); n=len(NAMES); G=np.zeros((n,3,3)); X=np.zeros((n,3))
    for i in range(n):
        q=PAR[i]
        if q<0: G[i]=R[i]; X[i]=REST[i]+p.t[i]
        else: G[i]=G[q]@R[i]; X[i]=X[q]+G[q]@(REST[i]-REST[q]+p.t[i])
    return G,X
# ---------------------------------------------------------------- 腕と脚の部品
def arm_down(clav=9.5,abd=66,swing=3,elbow=16,hand=4,curl=14,twist=0):
    """左腕を体の横に下ろす。swing: 前が +、elbow: 前へ曲がる角度"""
    U=rx(-swing)@rz(-abd)@rx(twist); return dict(shoulder=rz(-clav),upperarm=U,forearm=rz(5)@ry(-elbow)@rx(-6),hand=rz(-hand)@ry(-3),fingers=rz(-curl),fingertips=rz(-curl*1.25),thumb=ry(-8)@rz(6))
def put_arm(p,a,S):
    for k,R in a.items(): p.set(f'{k}_{S}',R if S=='L' else M@R@M)
def leg_ik(p,S,ankle,F,toe=0.,pole=np.array([0,0,1.])):
    """足首の位置 ankle と足の向き F（世界）から、もも・すね・足の回転を決める"""
    i=lambda k:IX[f'{k}_{S}']; G,X=fkp(p); Gh=G[IX['hips']]; H=X[IX['hips']]+Gh@(REST[i('thigh')]-REST[IX['hips']])
    u1=REST[i('shin')]-REST[i('thigh')]; u2=REST[i('foot')]-REST[i('shin')]; L1,L2=np.linalg.norm(u1),np.linalg.norm(u2); d=ankle-H; r=np.linalg.norm(d); over=max(0,r-(L1+L2)*.9992); r2=min(r,(L1+L2)*.9992); a=(L1*L1-L2*L2+r2*r2)/(2*r2); h=np.sqrt(max(L1*L1-a*a,0)); e=d/r; q=nrm(pole-e*np.dot(pole,e)); K=H+e*a+q*h; A=H+e*r2
    ax=np.cross(q,e)*-1; ax=nrm(np.cross(e,q)); X0=np.array([-1.,0,0]) if ax[0]<0 else np.array([1.,0,0])
    Rt=frame(K-H,ax)@frame(u1,X0).T; Rs=frame(A-K,ax)@frame(u2,X0).T
    p.set(f'thigh_{S}',Gh.T@Rt); p.set(f'shin_{S}',Rt.T@Rs); p.set(f'foot_{S}',Rs.T@F); p.set(f'toe_{S}',rx(toe)); return over,np.degrees(np.arccos(np.clip(np.dot(nrm(K-H),nrm(A-K)),-1,1)))
FOOT=REST[IX['foot_L']]; TOE=REST[IX['toe_L']]; HEEL=np.array([FOOT[0],.0005,-.0335]); BALL=TOE.copy()   # 回転の中心：かかとは靴底の後ろの角、つま先側は指の付け根の関節そのもの
# ---------------------------------------------------------------- 待機（4 秒）
STANCE=.074; YAW=7.; IDLE_DROP=-.0030
def idle(t,T=4.):
    p=Pose(); w=2*np.pi*t/T; br=.5-.5*np.cos(w-.35*np.sin(w)); b0=.5-.5*np.cos(0.); sw=np.sin(w)                         # br: 呼吸 0→1→0、sw: 重心の左右
    p.t[0]=[.0125*sw,IDLE_DROP+.0022*br-.0012*(1-np.cos(2*w))*.5,.0022*np.sin(w+.8)]
    p.set('hips',rz(1.5*sw)@ry(1.6*np.sin(w+.5))@rx(.4*np.cos(w)))
    p.set('spine',rz(-1.3*sw)@rx(.8-1.1*br)); p.set('chest',rz(-1.1*sw)@ry(-1.2*np.sin(w+.3))@rx(-1.9*br)); p.t[IX['chest']]=[0,.0032*br,.0016*br]
    p.set('neck',rx(1.3*br-.4)@rz(.9*np.sin(w-.5))); p.set('head',ry(3.4*np.sin(w-.6))@rz(1.8*np.sin(w-.9))@rx(1.4*br-.6+1.0*np.sin(w-1.)))
    lag=.5-.5*np.cos(w-.45); aL=arm_down(clav=9.8-3.6*br,abd=66.5+3.0*br-1.6*lag+1.0*sw,swing=3+1.6*np.sin(w-.7),elbow=17+2.2*lag,hand=5+2*np.sin(w-1.1),curl=22+3*np.sin(w-1.4)); aR=arm_down(clav=9.8-3.6*br,abd=66.5+3.0*br-1.6*lag-1.0*sw,swing=3+1.6*np.sin(w-1.0),elbow=17+2.2*lag,hand=5+2*np.sin(w-1.4),curl=22+3*np.sin(w-1.7))
    put_arm(p,aL,'L'); put_arm(p,aR,'R'); info=[]
    for S,g in(('L',1),('R',-1)): F=ry(g*YAW); info.append(leg_ik(p,S,np.array([g*STANCE,FOOT[1],FOOT[2]+.002]),F,pole=ry(g*YAW)@np.array([0,0,1.])))
    return p,info
# ---------------------------------------------------------------- 手を振る（3 秒。待機の最初の姿から始まり、同じ姿に戻る）
def swing(t,a=.74,b=2.06,T=.66):
    """手の振り：-1＝頭のほう、+1＝外。上げ切った所（a 秒）も下ろし始め（b 秒）も内側の端で、間がちょうど 2 往復。どちらも速さ 0 で折り返し、下ろすときは次の外向きの振りと同じ向きに動き出すので、つかえずにつながる"""
    return -np.cos(2*np.pi*(np.clip(t,a,b)-a)/T)
def wave(t,T=3.):
    p,info=idle(0); up=ease(.05,.74,t)*(1-ease(2.02,2.94,t)); ant=ease(0,.18,t)*(1-ease(.18,.42,t)); osc=swing(t); o2=swing(t-.07); br=np.sin(2*np.pi*t/T); ob=osc*up
    # 体：上げた手の反対側へわずかに重心を移し、頭を手のほうへかしげる
    p.t[0]=p.t[0]+[.0105*up,.0016*up-.002*ant,0]; p.set('hips',p.R['hips']@rz(1.2*up)@ry(1.5*up)); p.set('spine',rz(-.6*up+.7*ob)@p.R['spine']); p.set('chest',rz(-1.8*up+.9*o2*up)@ry(2.5*up)@p.R['chest']@rx(-1.2*up)); p.set('neck',rz(1.6*up)@p.R['neck']); p.set('head',rz(4.2*up-1.4*o2*up)@ry(-3.5*up)@rx(-1.5*up)@p.R['head'])
    # 右腕（鏡写しの左腕として計算する）。Tポーズから見た向きで、上腕は横やや上・少し前、前腕は上へ
    a0=arm_down(clav=9.8,abd=66.5,swing=3+1.6*np.sin(-1.0),elbow=17+2.2*(.5-.5*np.cos(-.45)),hand=5+2*np.sin(-1.4),curl=22+3*np.sin(-1.7))
    raise_=dict(shoulder=rz(9.),upperarm=ry(-24)@rz(5+2.0*osc)@rx(-28),forearm=rz(74-23*osc)@ry(-10)@rx(-26),hand=rz(6-13*o2)@rx(-34),fingers=rz(-3-4*o2),fingertips=rz(-5),thumb=ry(10)@rz(4))
    from scipy.spatial.transform import Rotation as Ro, Slerp
    def mixr(A,B,u): return Slerp([0,1],Ro.from_matrix([A,B]))(u).as_matrix()
    late=lambda d:ease(.05+d,.74+d*.3,t)*(1-ease(2.02+d*.4,2.93+min(d,.05),t))                                                         # ひじから先を少し先に畳み、手は遅れて開く
    a={k:mixr(a0[k],raise_[k],dict(shoulder=late(0),upperarm=late(.02),forearm=late(-.03),hand=late(.10),fingers=late(.14),fingertips=late(.14),thumb=late(.14))[k]) for k in a0}; put_arm(p,a,'R'); p.away['R']=late(0)
    L=arm_down(clav=9.8-1.0*up,abd=66.5-5*up-.9*ob,swing=3+1.6*np.sin(-.7)-3*up,elbow=17+2.2*(.5-.5*np.cos(-.45))+7*up,hand=5+2*np.sin(-1.1)+3*up,curl=22+3*np.sin(-1.4)); put_arm(p,L,'L')
    for S,g in(('L',1),('R',-1)): F=ry(g*YAW); leg_ik(p,S,np.array([g*STANCE,FOOT[1],FOOT[2]+.002]),F,pole=ry(g*YAW)@np.array([0,0,1.]))
    return p,info
# ---------------------------------------------------------------- 歩行（1.2 秒、その場）
WK=dict(drop=-.0100,bob=.0070,low=.50,half=.166,stance=.60,width=.060,yaw=5.,strike=15.,off=-36.,lift=.034,zc=.012)
def foot_path(q):
    """q: その足が床に着いてからの位相 0..1。返り値：足首の位置（x なし）・足の傾き（つま先上げが +）・つま先の曲げ"""
    k=WK; v=2*k['half']/k['stance']; zf=lambda q:k['zc']+k['half']-v*q
    def planted(q,ph):
        r=rx(-ph); c=HEEL if ph>0 else BALL; a=c+r@(FOOT-c); return np.array([0,a[1],a[2]-FOOT[2]+zf(q)])
    def pitch(q):
        if q<k['stance']: return k['strike']*(1-ease(0,.115,q))+k['off']*float(np.clip((q-.33)/(k['stance']-.33),0,1))**1.9
        s=(q-k['stance'])/(1-k['stance']); a=k['off']; d=k['off']*1.9/(k['stance']-.33)*(1-k['stance'])                      # 離れる瞬間の速さを引き継ぐ
        h=lambda s,p0,m0,p1,m1:(2*s**3-3*s**2+1)*p0+(s**3-2*s**2+s)*m0+(3*s**2-2*s**3)*p1+(s**3-s**2)*m1
        return h(s,a,d*.62,k['strike'],0)
    ph=pitch(q)
    if q<k['stance']: a=planted(q,ph); return a,ph,max(0,-ph)
    s=(q-k['stance'])/(1-k['stance']); e=1e-4; A0=planted(k['stance'],k['off']); d0=(A0-planted(k['stance']-e,pitch(k['stance']-e)))/e*(1-k['stance']); A1=planted(0,k['strike']); d1=(planted(e,pitch(e))-A1)/e*(1-k['stance'])
    H=(2*s**3-3*s**2+1)*A0+(s**3-2*s**2+s)*d0+(3*s**2-2*s**3)*A1+(s**3-s**2)*d1; H[1]+=k['lift']*np.sin(np.pi*s)**2*(1.15-.3*s); return H,ph,-k['off']*(1-ease(.06,.55,s))
def walk(t,T=1.2):
    p=Pose(); f=(t/T)%1; w=2*np.pi*f; k=WK; c,s=np.cos,np.sin
    p.t[0]=[.0105*s(w-.30),k['drop']-k['bob']*c(2*(w-k['low'])),.003*c(2*w)]                                                              # 体の上下は 1 周で 2 回。両足が着いた直後が一番低い
    p.set('hips',rx(2.0)@ry(-6.0*c(w-.10))@rz(2.6*s(w-.15))); p.set('spine',ry(5.0*c(w-.18))@rz(-2.0*s(w-.2))@rx(.5+.8*c(2*w-.6))); p.set('chest',ry(6.2*c(w-.28))@rz(-1.6*s(w-.3))@rx(-.6+1.0*c(2*w-.9))); p.t[IX['chest']]=[0,.0012*s(2*w),0]
    p.set('neck',ry(-2.6*c(w-.32))@rx(-1.0-1.0*c(2*w-1.2))); p.set('head',ry(-2.4*c(w-.42))@rz(1.3*s(w-.5))@rx(-1.0-1.6*c(2*w-1.6)))
    for S,g,o in(('L',1,0.),('R',-1,np.pi)):
        a=-c(w-o-.22); fw=max(a,0); el=-c(w-o-.62); clv=1.4*c(2*w-1.0)
        put_arm(p,arm_down(clav=9.4+clv,abd=65.5-1.2*a,swing=-2+24*a,elbow=21+12*el,hand=4+7*(-c(w-o-1.1)),curl=25+4*el,twist=0),S)
        q=((f+o/(2*np.pi))%1); A,ph,toe=foot_path(q); A=A+[g*(k['width']+.012*np.sin(np.pi*np.clip((q-k['stance'])/(1-k['stance']),0,1))**2),0,0]; F=ry(g*k['yaw'])@rx(-ph); leg_ik(p,S,A,F,toe=-toe,pole=ry(g*k['yaw'])@np.array([0,0,1.]))
    return p,None
ANIMS=dict(idle=(idle,4.0,True),wave=(wave,3.0,False),walk=(walk,1.2,True))
# ---------------------------------------------------------------- スカートと髪（二次的な動き）
def capsules():
    """脚を太さの変わる棒で近似する：(骨, 始点, 終点, 半径1, 半径2)。半径は断面の実測から"""
    o=[]
    for S,g in(('L',1),('R',-1)):
        m=np.array([g,1,1]); q=lambda x,y,z:np.array([x,y,z])*m
        o+=[(f'thigh_{S}',q(.064,.505,.021),q(.0695,.460,.0244),.0635,.0565),(f'thigh_{S}',q(.0710,.445,.0253),REST[IX['shin_L']]*m,.0465,.0385),(f'shin_{S}',REST[IX['shin_L']]*m,q(.0842,.235,.0085),.0385,.0405)]
    return o
CAP=capsules()
def clearance(Pts,G,X):
    """点が脚からどれだけ離れているか（m）と、外へ押す向き"""
    best=np.full(len(Pts),9.)
    for b,a,c,ra,rc in CAP:
        i=IX[b]; A=X[i]+G[i]@(a-REST[i]); C=X[i]+G[i]@(c-REST[i]); d=C-A; t=np.clip(((Pts-A)@d)/(d@d),0,1); best=np.minimum(best,np.linalg.norm(Pts-(A+t[:,None]*d),axis=1)-(ra+(rc-ra)*t))
    return best
SK=['FL','SL','BL','BR','SR','FR']; AZ=np.radians([SK_AZ[n] for n in SK]); OUT=np.stack([np.sin(AZ),0*AZ,np.cos(AZ)],1); TAN=np.stack([np.cos(AZ),0*AZ,-np.sin(AZ)],1)
def axis_rot(a,ang):
    from scipy.spatial.transform import Rotation as Ro
    return Ro.from_rotvec(np.asarray(a)*ang).as_matrix()
def set_skirt(p,out,side,tilt):
    """out: 外へ開く角度（6 個、rad）、side: 横へ流れる角度、tilt: 全体の傾き（3x3）"""
    for k,n in enumerate(SK): p.set(f'skirt_{n}',axis_rot(TAN[k],-out[k])@axis_rot(OUT[k],side[k])@tilt)
def simulate(name,V,w_i,w_w,L,N):
    """1 本の動きを FPS で並べ、スカートと髪を足して返す"""
    fn,T,loop=ANIMS[name]; n=round(T*FPS); ts=np.arange(n+1)/FPS; P_=[fn(t if not(loop and k==n) else 0.)[0] for k,t in enumerate(ts)]
    r=V-SK_C; az=np.arctan2(r[:,0],r[:,2]); rad=np.stack([np.sin(az),0*az,np.cos(az)],1); inn=np.nonzero(np.isin(L,['skirt','hem'])&((N*rad).sum(1)<.1)&(V[:,1]<.60))[0]; inn=inn[::2]; Vi,ii,wi=V[inn],w_i[inn],w_w[inn]
    # 点の少ない縦長の三角形の途中も見張るため、内側の面を式で細かく並べた点も使う
    g=np.array([(a,y) for a in np.radians(np.arange(0,360,7.5)) for y in np.arange(.37,.61,.02)]); 
    F_=np.zeros((n+1,3)); per=lambda a:a[:-1]
    G0=[fkp(p) for p in P_]; hx=np.array([X[0] for G,X in G0]); hG=np.array([G[0] for G,X in G0])
    # --- 1) 脚が押す分：各コマで、内側の面が脚から 8 mm 離れるまで外へ開く
    MARGIN=.010; need=np.zeros((n+1,6)); wt=np.zeros((len(inn),6))
    for k,nm in enumerate(SK): wt[:,k]=((ii==IX[f'skirt_{nm}'])*wi).sum(1)/65535.
    lev=np.maximum(.695-Vi[:,1],.05)
    for f,p in enumerate(P_):
        out=need[f-1].copy()*.0 if f else np.zeros(6)
        for it in range(40):
            set_skirt(p,out,np.zeros(6),I3); G,X=fkp(p); Q=skin(Vi,ii,wi,G,X); c=clearance(Q,G,X)-MARGIN; bad=c<0
            if not bad.any(): break
            step=(np.minimum(-c,.02)/lev)[:,None]*wt/np.maximum(wt.max(1,keepdims=True),1e-3); out=np.minimum(out+step[bad].max(0)*.8,1.0)
        need[f]=out
    from scipy.ndimage import maximum_filter1d, gaussian_filter1d
    mode='wrap' if loop else 'nearest'; core=per(need) if loop else need; env=gaussian_filter1d(maximum_filter1d(core,7,axis=0,mode=mode),2.0,axis=0,mode=mode); env=np.r_[env,env[:1]] if loop else env
    # --- 2) 布の遅れ：骨盤の動き（平行移動の加速度・回転の速さ）でばねの付いた振り子を揺らす
    dt=1/FPS/8; cyc=5 if loop else 1; m=n*8; tt=np.arange(m*cyc+1)*dt; src=lambda a:np.stack([np.interp(tt%T if loop else tt,ts,a[:,i]) for i in range(a.shape[1])],1)
    def grad(a):
        q=np.r_[a[-3:-1],a,a[1:3]] if loop else np.r_[a[:1],a[:1],a,a[-1:],a[-1:]]; q=gaussian_filter1d(q,.8,axis=0,mode='nearest'); return (q[3:-1]-q[1:-3])*FPS/2
    from scipy.spatial.transform import Rotation as Ro
    rv=Ro.from_matrix(hG).as_rotvec(); vel=grad(hx); acc=grad(vel); 
    legs_=np.zeros((n+1,6))                                                                                                         # 脚の振れに布がついて動く分
    for f,(G,X) in enumerate(G0):
        for S in 'LR':
            i=IX[f'shin_{S}']; h=IX[f'thigh_{S}']; d=(X[i]-X[h])-(REST[i]-REST[h]); d=np.array([d[0],0,d[2]]); base=np.arctan2(*(lambda q:(q[0],q[2]))(X[i]-X[0]))
            for k in range(6): side=np.cos(AZ[k]-(D(28) if S=='L' else -D(28))) if abs(SK_AZ[SK[k]])<90 else np.cos(AZ[k]-(D(152) if S=='L' else -D(152))); legs_[f,k]+=max(0,d@OUT[k])*max(0,side)*1.0
    def spring(target,hz,z):
        w=2*np.pi*hz; x=target[0].copy(); v=np.zeros_like(x); out=np.zeros_like(target)
        for k in range(len(target)): v=v+dt*(w*w*(target[k]-x)-2*z*w*v); x=x+dt*v; out[k]=x
        return out[-(m+1):][::8] if loop else out[::8]
    A,Rv,Lg=src(acc),src(rv),src(legs_); wind=dict(idle=0.,wave=0.,walk=1.)[name]
    tilt=spring(np.stack([-A[:,2]*.020-Rv[:,0]*.55-D(1.6)*wind*0,A[:,0]*.030-Rv[:,2]*.55],1),1.7,.28); yaw=spring(-Rv[:,1:2]*.9,1.5,.25)+0; flare=spring(-A[:,1:2]*.030,2.4,.30); lg=spring(Lg*1.05,3.2,.55)
    back=np.array([-.3,.2,1.,1.,.2,-.3])*D(2.2)*wind
    for f,p in enumerate(P_):
        free=lg[f]+np.clip(flare[f],-.02,.12)+back; out=np.where(True,env[f]+np.log1p(np.exp((free-env[f])*60))/60,0)                # 押し出しの下限より内へは入らない（なめらかな最大値）
        out-=np.log(2)/60*(env[f]<1e-3)*(np.abs(free)<1e-9); side=np.full(6,yaw[f,0]*.55); set_skirt(p,out,side,rx(np.degrees(tilt[f,0]))@rz(np.degrees(tilt[f,1])))
    # --- 3) 髪：頭の傾きに対して垂れようとする分と、上下・左右の遅れ
    h=IX['head']; GX=[fkp(p) for p in P_]; hp=np.array([X[h]+G[h]@np.array([0,.05,-.03]) for G,X in GX]); hr=Ro.from_matrix(np.array([G[h] for G,X in GX])).as_rotvec(); ha=grad(grad(hp)); A,Rv=src(ha),src(hr); dv=src(grad(hr))
    sw=spring(np.stack([-Rv[:,0]*.75-A[:,2]*.022,-Rv[:,2]*.75+A[:,0]*.022,-dv[:,1]*.030],1),1.9,.24); bo=spring(-A[:,1:2]*.022,2.6,.28)
    for f,p in enumerate(P_):
        o=np.clip(bo[f,0],-.02,.14)
        for S,g in(('L',1),('R',-1)): p.set(f'hair_{S}',rx(np.degrees(sw[f,0]))@rz(np.degrees(sw[f,1]+g*o))@rx(np.degrees(np.clip(g*-sw[f,2],-.12,.12)))@rx(np.degrees(o*.6))@rx(5*p.away[S]+HAIR_BASE)@rz(g*(7*p.away[S]+HAIR_BASE)))
    if not loop:                                                                                                                    # 始まりと終わりは待機の最初の姿とそろえる
        ref=REF_IDLE0
        if ref is not None:
            for f,p in enumerate(P_):
                u=min(ease(0,.25,ts[f]),1-ease(T-.30,T,ts[f]))
                for b in NAMES:
                    if b.startswith(('skirt','hair')): p.R[b]=part(p.R[b]@ref[b].T,u)@ref[b]
    if loop: P_[-1]=P_[0]
    return ts,P_,need
REF_IDLE0=None; HAIR_BASE=.8
def all_anims(V,w_i,w_w,L,N):
    global REF_IDLE0; out={}
    for nm in('idle','wave','walk'):
        ts,P_,need=simulate(nm,V,w_i,w_w,L,N); out[nm]=(ts,P_); 
        if nm=='idle': REF_IDLE0=dict(P_[0].R)
        print(nm,len(ts),'コマ  スカートを押し出した角度の最大（度）',np.degrees(need.max(0)).round(1))
    return out
