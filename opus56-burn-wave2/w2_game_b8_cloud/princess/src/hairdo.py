"""髪：頭を包む流れの面＋背中へ落ちる面＋その上に重ねる先細りの房＋肩の前へ垂れる房＋三つ編みの冠。
列（格子の縦線）を毛の流れに沿わせ、列ごとに明るさを変えて毛筋を作る。
返り値は (V,T,C,N,W,tip,strand)。tip: 毛先への度合い 0..1、strand: 房を横切る座標 0..1（描画側が細い筋を足すのに使える）"""
import numpy as np
from scipy.spatial import cKDTree
from scipy.interpolate import CubicSpline
from common import *
import body as B, skeleton as K
from body import D, head_pt, big
C0=head_pt([0,6.72,.24])
nc,_l=components(B.F,len(B.P0)); _h=np.array([np.abs(B.P0[_l==i,0]).min()<.02 for i in range(nc)])[_l]&(D['ears']<.05)&(B.Q[:,1]>5.75)
_v=B.P0[_h]-C0; _r=np.linalg.norm(_v,axis=1); _k=cKDTree(_v/_r[:,None])
def Rad(d):
    q,i=_k.query(d,k=10); w=1/(q+.03)**2; return (w*_r[i]).sum(-1)/w.sum(-1)
def di(lam,phi): l,p=np.radians(lam),np.radians(phi); return np.stack([np.sin(p)*np.cos(l),np.cos(p)*np.cos(l),np.sin(l)],-1)
def vol_(d): return .0125+.0120*sat(d[...,1])**3+.0070*sat(-d[...,2])
def Qd(*q): return norm(head_pt(np.array(q,float))-C0)
A_=lambda l,p: di(float(l),float(p))
# 代表の流れ：(u, 頭の上の向きの列, 落ちてからの点の列)。u=0 顔のふち … 1 後ろの真ん中
KEYS=[
 (.00,[Qd(0,7.03,1.25),Qd(.27,6.96,1.21),Qd(.51,6.80,1.05),Qd(.655,6.58,.85),Qd(.71,6.36,.66)],[(.0830,1.046,.0300),(.0885,1.008,.0040),(.0915,.968,-.0290),(.0900,.925,-.0540),(.0880,.855,-.0690),(.0845,.775,-.0760),(.0760,.705,-.0780)]),
 (.18,[Qd(0,7.54,.94),Qd(.28,7.43,.90),Qd(.54,7.17,.76),Qd(.72,6.82,.56),Qd(.80,6.46,.36)],[(.0920,1.046,.0040),(.0965,1.006,-.0190),(.0960,.962,-.0470),(.0920,.915,-.0650),(.0890,.845,-.0780),(.0850,.765,-.0840),(.0760,.685,-.0840)]),
 (.38,[A_(14,0),A_(9,30),A_(2,60),A_(-4,86),A_(-9,104)],[(.0915,1.042,-.0220),(.0935,1.002,-.0420),(.0900,.955,-.0660),(.0850,.905,-.0790),(.0800,.835,-.0880),(.0750,.755,-.0920),(.0660,.670,-.0900)]),
 (.60,[A_(-3,0),A_(-10,30),A_(-22,58),A_(-31,86),A_(-35,107)],[(.0740,1.036,-.0560),(.0730,.996,-.0720),(.0690,.950,-.0860),(.0640,.900,-.0940),(.0600,.830,-.1000),(.0560,.745,-.1020),(.0490,.655,-.0990)]),
 (.80,[A_(-15,0),A_(-28,30),A_(-44,54),A_(-54,86),A_(-55,118)],[(.0430,1.030,-.0760),(.0410,.990,-.0890),(.0380,.945,-.0990),(.0350,.895,-.1050),(.0330,.825,-.1090),(.0310,.740,-.1100),(.0270,.645,-.1060)]),
 (1.0,[A_(-24,0),A_(-42,0),A_(-62,0),A_(-82,0),Qd(0,6.28,-.75)],[(0,1.026,-.0860),(0,.986,-.0970),(0,.942,-.1060),(0,.892,-.1110),(0,.822,-.1150),(0,.738,-.1160),(0,.640,-.1110)])]
SM=.34
def base():
    q0=[]
    for u,ds,fl in KEYS:
        P=np.r_[[C0+d*(Rad(d[None])[0]+vol_(d)) for d in ds],np.array(fl,float)]; t=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1)**.5)]; f=CubicSpline(t,P); q=np.linspace(0,t[-1],600); c=f(q); l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(c,axis=0),axis=1))]; lm=np.interp(t[len(ds)-1],q,l); s=np.linspace(0,1,241)
        q0.append(np.stack([np.interp(np.where(s<SM,s/SM*lm,lm+(s-SM)/(1-SM)*(l[-1]-lm)),l,c[:,k]) for k in range(3)],-1))
    A=np.array(q0); uk=np.array([k[0] for k in KEYS]); A2=np.r_[A,(A[:-1]*[-1,1,1])[::-1]]; u2=np.r_[uk,2-uk[:-1][::-1]]; return CubicSpline(u2,A2),np.linspace(0,1,241)
KEYS=[(u,ds,[tuple(mix(np.array(p),big(p),smooth(.93,1.03,p[1]))) for p in fl]) for u,ds,fl in KEYS]
_spl,_ss=base()
def surf(u,s):
    """流れの面の中心の位置（u,s は同じ形の配列）"""
    u=np.asarray(u,float);s=np.asarray(s,float); uu,iu=np.unique(u.ravel(),return_inverse=True); G=_spl(uu); f=np.clip(s.ravel(),0,1.0)*240; i=np.minimum(f.astype(int),239); w=(f-i)[:,None]; P=G[iu.ravel(),i]*(1-w)+G[iu.ravel(),i+1]*w; ex=np.maximum(s.ravel()-1,0)[:,None]*240; P=P+(G[iu.ravel(),240]-G[iu.ravel(),238])/2*ex; return P.reshape(u.shape+(3,))
def rnd(i,s): x=np.sin(np.asarray(i)*127.1+s*74.7)*43758.5453; return x-np.floor(x)
def wave(U,Sg,amp=1.):
    """ゆるい波：落ちるほど大きく。房ごとに位相がずれる"""
    q=np.clip((Sg-SM)/(1-SM),0,1.1); ph=2*np.pi*(q*1.75+U*.62); a=.0118*smooth(.04,.50,q)*amp; return a*np.sin(ph),a*1.05*np.cos(ph)
def frame_uv(U,Sg):
    e=1e-3; P=surf(U,Sg); dU=surf(np.minimum(U+e,1),Sg)-surf(np.maximum(U-e,0),Sg); dS=surf(U,np.minimum(Sg+e,1))-surf(U,np.maximum(Sg-e,0)); T=norm(dS); N=norm(np.cross(dU,dS)); d=norm(P-C0); s=np.sign((N*d).sum(-1)); s[s==0]=1; fall=smooth(SM,SM+.2,Sg); o=norm(np.stack([P[...,0],0*Sg,P[...,2]+.02],-1)); N=norm(N*s[...,None]*(1-fall[...,None]*.6)+o*fall[...,None]*.6); return P,N,T,norm(np.cross(N,T))
COL=lambda x,sh=0.: np.stack([mix(.560,.850,x)-sh,mix(.108,.112,x),mix(55,74,x)],-1)
NCL=11
def color(U,Sg,b,seed,extra=0.):
    """根元は深く、毛先ほど明るい蜂蜜色。列ごとの毛筋、輪の形のつや"""
    fib=rnd(seed,1)-.5; f2=rnd(np.floor(np.asarray(seed)/3),2)-.5; x=.24+.50*smooth(.0,.95,Sg)+.30*fib+.18*f2+extra; hy=np.exp(-((Sg-(.115+.03*f2))/.045)**2)*.20+np.exp(-((Sg-(.56+.04*f2))/.05)**2)*.12+np.exp(-((Sg-(.80+.05*f2))/.05)**2)*.10; x=sat(x+hy*(.7+fib)); c=COL(x); c[...,0]-=.120*(1-b)**1.5*smooth(.02,.18,Sg)+.075*np.exp(-Sg/.035); c[...,0]=np.clip(c[...,0],.36,.88); return oklch(c[...,0],c[...,1],c[...,2])
def sheet(NR=27):
    # 列：房の境目（谷）に必ず列を置く
    ed=np.linspace(0,1,NCL+1); f=np.array([0,.16,.40,.62,.84]); u=np.r_[(ed[:-1,None]+f*np.diff(ed)[:,None]).ravel(),1.]; u=u**1.0; nu=len(u); s=np.r_[np.linspace(0,.06,4),np.linspace(.10,SM,8),np.linspace(SM+.05,1.,NR-12)]; U,Sg=np.meshgrid(u,s,indexing='ij'); cl=np.minimum(np.floor(U*NCL+1e-6),NCL-1); p=U*NCL-cl; b=np.sin(np.pi*np.clip(p,0,1)); b=np.maximum(b,0)**.7
    sh=1-(.05+.17*rnd(cl,5))*(1-0)-.10*(1-b)**1.2-.16*(1-np.clip(U/.09,0,1))**2; S2=np.where(Sg>SM,SM+(Sg-SM)*mix(1,(sh-SM)/(1-SM),smooth(SM,1,Sg)),Sg)
    # 谷は落ちるほど深く、毛先は房ごとに寄って細くなる
    q=np.clip((Sg-SM)/(1-SM),0,1); uc=(cl+.5)/NCL; taper=smooth(.55,1.,q)*.72; U2=mix(U,uc,taper*(U<1)*(U>0)); P,N,T,Bn=frame_uv(U2,S2); edge=np.sqrt(np.maximum(0,1-(1-np.clip(U/.07,0,1))**2)); part=np.exp(-(np.abs(P[...,0])/.0050)**1.5)*smooth(.30,.0,Sg)*(U<.95)
    d=norm(P-C0); Rs=Rad(d.reshape(-1,3)).reshape(U.shape); r=np.linalg.norm(P-C0,axis=-1); w=1-smooth(SM-.04,SM+.10,Sg); V=vol_(d); ro=np.maximum(Rs+V*(.08+.92*edge)-part*.0085+.0050*(b-.72)*smooth(.01,.12,Sg)*edge,Rs+.0012); Oh=C0+d*ro[...,None]
    wa,wb=wave(mix(U,uc,.6)+.04*rnd(cl,9),S2); Pw=P+N*wa[...,None]+Bn*(wb*smooth(1.,.86,U))[...,None]; tip=np.sqrt(np.maximum(0,1-np.clip((q-.5)/.5,0,1)**2)); th=.0090*(.12+.88*edge)*(.12+.88*tip); O_=Pw+N*(th+.0048*(b-.55)*(.3+.7*tip)*(.3+.7*edge))[...,None]; I_=Pw-N*(th*.8)[...,None]; O=Oh*w[...,None]+O_*(1-w[...,None]); Ih=C0+d*(Rs-.004)[...,None]; I=Ih*w[...,None]+I_*(1-w[...,None])
    for M in(O,I): M[:,0,0]=np.where(U[:,0]<.999,.0,0); M[-1,:,0]=0; M[1:-1,1:,0]=np.maximum(M[1:-1,1:,0],1e-5)
    st_=np.where(cl%2==0,p,1-p); nr=len(s); idx=np.broadcast_to(np.arange(nu)[:,None],U.shape); Co=color(U,Sg,b,idx+17)
    O=O.transpose(1,0,2);I=I.transpose(1,0,2); T0=grid(nr,nu,False); N0=vnormals(O.reshape(-1,3),T0); T0=T0 if (N0*(O.reshape(-1,3)-C0)).sum()>0 else T0[:,::-1]
    # 裏側：粗い格子（毛先と顔のふちで表とつながる位置に揃える）
    ju=np.r_[np.arange(0,nu-1,3),nu-1]; js=np.r_[np.arange(0,nr-1,2),nr-1]; Iv=I[np.ix_(js,ju)]; Iv[-1]=O[-1,ju]; Iv[:,0]=O[js,0]; T1=grid(len(js),len(ju),False); T1=T1[:,::-1] if np.sign((np.cross(Iv.reshape(-1,3)[T1[0,1]]-Iv.reshape(-1,3)[T1[0,0]],Iv.reshape(-1,3)[T1[0,2]]-Iv.reshape(-1,3)[T1[0,0]])@(Iv.reshape(-1,3)[T1[0,0]]-C0)))>0 else T1; sgI=S2.T[np.ix_(js,ju)]
    c0=COL(.18+.35*sgI,.10); Ci=oklch(np.clip(c0[...,0],.34,.9),c0[...,1],c0[...,2]-4); o=[]
    for V_,T_,C_,tp,su in((O.reshape(-1,3),T0,Co.transpose(1,0,2).reshape(-1,3),S2.T.ravel(),st_.T.ravel()),(Iv.reshape(-1,3),T1,Ci.reshape(-1,3),sgI.ravel(),st_.T[np.ix_(js,ju)].ravel())):
        # 鏡写しをつなぎ目なしで：x=0 の点の向きを揃える
        N_=vnormals(V_,T_); z=np.abs(V_[:,0])<1e-9; N_[z,0]=0; N_=norm(N_); M=np.array([-1.,1,1]); o.append((np.r_[V_,V_*M],np.r_[T_,T_[:,::-1]+len(V_)],np.r_[C_,C_],np.r_[N_,N_*M],np.r_[tp,tp],np.r_[su,su]))
    return o
def lock(path,wid,thk,nrm,seed,nseg=15,s0=0.,s1=1.,flat=.55,root=.35,tone=0.,twist=0.,tippow=1.):
    """先細りの房。断面は表が山形の 6 点。path:(n,3)、nrm: 外向き"""
    P=np.asarray(path,float); l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]; t=np.linspace(0,1,nseg+1); q=t*l[-1]; f=CubicSpline(l,P); P=f(q); T=norm(f(q,1)); N=CubicSpline(l,nrm)(q); N=norm(N-T*(N*T).sum(1,keepdims=True)); Bn=np.cross(N,T); a=twist*np.sin(t*7+seed); N,Bn=N*np.cos(a)[:,None]+Bn*np.sin(a)[:,None],Bn*np.cos(a)[:,None]-N*np.sin(a)[:,None]
    pr=mix(root,1,smooth(0,.30,t))*np.maximum(0,1-np.clip((t-.45)/.55,0,1)**(2.0*tippow))**.80; pr=np.maximum(pr,.02); X=np.array([-1.,-.74,-.40,-.02,.38,.74,1.,.20]); Y=np.array([.0,.58,.90,1.0,.88,.55,.0,-.40]); sd=(seed*9+np.arange(8)); w=pr*wid; h=thk*mix(root,1,smooth(0,.3,t))*np.maximum(.06,pr)
    V=(P[:,None]+Bn[:,None]*(X[None]*w[:,None])[...,None]+N[:,None]*(Y[None]*h[:,None])[...,None]).reshape(-1,3); T_=grid(nseg+1,8); T_=orient(V,T_); S=np.repeat(s0+(s1-s0)*t,8); b=np.tile([.45,.80,.95,1.,.95,.80,.45,.1],nseg+1); C=color(None,S,b,np.tile(sd,nseg+1)+30*np.repeat(0*t,8),tone); return V,T_,C,vnormals(V,T_),S,np.tile((np.array([.0,.13,.3,.49,.69,.87,1.,.6])),nseg+1)
def back_locks():
    """背中側に重ねる房。太さ・長さ・始まりをばらし、毛先を面より下へ伸ばす"""
    o=[]; rg=np.random.default_rng(12)
    for i,(u0,s0,s1,w,off,tn) in enumerate([(.07,.16,.96,.0165,.0040,.05),(.20,.22,1.02,.0200,.0052,-.02),(.33,.14,1.00,.0215,.0044,.07),(.46,.24,1.07,.0205,.0062,.0),(.59,.15,1.03,.0220,.0046,-.04),(.72,.23,1.09,.0205,.0064,.06),(.85,.16,1.05,.0210,.0048,.02),(.975,.26,1.03,.0190,.0075,.05)]):
        s=np.linspace(s0,s1,26); u=np.clip(u0+.022*np.sin(s*6+i*1.7)*smooth(.3,.6,s),0,.985); P,N,T,Bn=frame_uv(u,np.minimum(s,1.)); ex=np.maximum(s-1,0)[:,None]*.45; P=P-np.array([0,1.,0])*ex; q=np.clip((s-SM)/(1-SM),0,1.1); wa,wb=wave(u0+.12*rg.uniform(-1,1)+0*u,s,1.10); sk=smooth(s0,s0+.12,s); P=P+N*(wa+off*sk-.0035*(1-sk)+.0025*smooth(SM,SM+.2,s))[:,None]+Bn*wb[:,None]; P[:,0]=np.maximum(P[:,0],.0035); V=lock(P,w,.0074,N,i+3,nseg=20,s0=s0,s1=min(s1,1.),tone=tn,twist=.16,root=.05,tippow=1.35); o.append(V)
    return o
def front_locks():
    """こめかみの髪の下から出て、肩の前へ垂れる房（片側 3 本を撚るように重ねる）"""
    o=[]; H=np.array(K.HF)
    for i,(u0,a,b,w,th,ox,oz,tn,ph) in enumerate([(.050,0,1.0,.0165,.0092,0,0,.04,0.),(.030,0,.90,.0115,.0078,.0080,-.0024,.12,1.3),(.085,0,.80,.0110,.0072,-.0085,.0012,-.02,2.6)]):
        s=np.array([.13,.18,.235,.29]); Ps,Ns,_,_=frame_uv(u0+0*s,s); Ps=Ps-Ns*np.array([.0060,.0035,.0012,.0010])[:,None]; base=np.r_[Ps,[(.0815,1.030,.0535),(.0840,.990,.0590),(.0830,.948,.0690),(.0750,.900,.0815),(.0665,.850,.0900),(.0615,.800,.0915),(.0600,.752,.0895),(.0590,.715,.0870)]]
        nr=norm(np.stack([base[:,0]*.9,0*base[:,0]+.004,base[:,2]*.9+.01],1)); l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(base,axis=0),axis=1))]; f=CubicSpline(l,base); fn=CubicSpline(l,nr); t=np.linspace(a,b,28); P=f(t*l[-1]); N=norm(fn(t*l[-1])); T=norm(f(t*l[-1],1)); Bn=norm(np.cross(N,T)); g=smooth(.30,.62,t); wv=.0095*g; P=P+Bn*(wv*np.sin(t*11+ph)+ox*g)[:,None]+N*(wv*.55*np.cos(t*11+ph)+oz*g+.0010*i*g)[:,None]; o.append(lock(P,w,th,N,i*5+2,nseg=18,s0=.15,s1=1.,tone=tn,twist=.20,root=.05,tippow=1.25))
    return o
BR=np.array([[.20,7.62,.70],[.44,7.50,.50],[.64,7.30,.22],[.73,7.08,-.10],[.64,6.92,-.46],[.38,6.83,-.74],[.0,6.80,-.86]])
def braid(nk=17):
    """三つ編みの冠：3 本の束が互いをくぐる。左右から後ろの真ん中へ"""
    d=norm(head_pt(BR)-C0); f=CubicSpline(np.linspace(0,1,len(BR)),d,bc_type='natural'); t=np.linspace(0,1,400); dd=norm(f(t)); A=C0+dd*(Rad(dd)+vol_(dd)+.0020)[:,None]; l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(A,axis=0),axis=1))]; per=.0300; n=int(l[-1]/per*7.5); q=np.linspace(0,l[-1],n); at=lambda M:np.stack([np.interp(q,l,M[:,k]) for k in range(3)],1); c=at(A); T=norm(np.gradient(c,axis=0)); O=at(dd); N=norm(O-T*(O*T).sum(1,keepdims=True)); Bn=np.cross(T,N); sc=mix(.35,1,smooth(0,.05,q)); o=[]
    for k in range(3):
        w=2*np.pi*(q/per+k/3); P=c+Bn*(.0086*np.sin(w)*sc)[:,None]+N*(.0034*np.sin(2*w)*sc)[:,None]; Tk=norm(np.gradient(P,axis=0)); Nk=norm(N-Tk*(N*Tk).sum(1,keepdims=True)); Bk=np.cross(Tk,Nk); m=6; a=np.arange(m)/m*2*np.pi; r1=.0080*sc;r2=.0062*sc; V=(P[:,None]+Bk[:,None]*(np.cos(a)[None]*r1[:,None])[...,None]+Nk[:,None]*(np.sin(a)[None]*r2[:,None])[...,None]).reshape(-1,3); Tt=orient(V,grid(n,m)); hi=.5+.5*np.sin(2*w); sd=np.tile(np.arange(m)+k*6,n); x=sat(np.repeat(.28+.42*hi,m)+.30*(rnd(sd,3)-.5)+.12*np.tile(np.sin(a),n)); cc=COL(x,0); cc[:,0]-=np.repeat(.10*(1-hi)**2,m); o.append((V,Tt,oklch(cc[:,0],cc[:,1],cc[:,2]),vnormals(V,Tt),0*x+.3,np.tile(np.arange(m)/m,n)))
    return o
def cap():
    """頭皮の下地（すき間から肌が見えないように、髪の下に濃い色の薄い面を敷く）"""
    return []
def hair():
    o=[]; sh=sheet(); 
    for x in sh: o.append(x+(K.w_hair_back(x[0]),))
    M=np.array([-1.,1,1])
    def both(L,wf):
        for V,T,C,N,tp,st in L:
            o.append((V,T,C,N,tp,st,wf(V))); V2=V*M; o.append((V2,T[:,::-1],C,N*M,tp,st,wf(V2)))
    both(back_locks(),K.w_hair_back); both(front_locks(),K.w_hair_front)
    A=join(o); o=[]; both(braid(),K.rigid('head')); B_=join(o); q=lambda x:(x[0],x[1],x[2],x[3],x[6],x[4],x[5]); return q(A),q(B_)
