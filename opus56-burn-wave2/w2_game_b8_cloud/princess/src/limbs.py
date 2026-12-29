"""腕と手（素肌）、脚（淡い薔薇色のタイツと、丈の短いドロワーズ）、靴"""
import numpy as np
from common import *
import body as B, skeleton as K, sdf
from skeleton import arm_A
SKIN=(.868,.050,52)
def loft_table(tab,y):
    from scipy.interpolate import PchipInterpolator as PI
    tab=np.asarray(tab,float); i=np.argsort(tab[:,0]); tab=tab[i]; return [PI(tab[:,0],tab[:,k])(y) for k in range(1,tab.shape[1])]
def arms():
    nc,l=components(B.F,len(B.P0)); k=[i for i in range(nc) if B.P0[l==i,0].min()>.2][0]; F=B.F[(l==k)[B.F].all(1)]; P,F,(nail,fw)=compact(B.P0,F,[B.D['nails'],B.W[:,np.array(B.FCOL).ravel()]])
    # 指を軽く曲げた形へ：指先ほど下へ。親指は少し寄せる
    e=np.concatenate([F[:,[i,(i+1)%4]] for i in range(4)]); n=len(P); k_=e[:,0]*n+e[:,1]; r=e[:,1]*n+e[:,0]; o=e[~np.isin(k_,r)]; nx={b:a for a,b in o}; s=next(iter(nx)); L=[s]; c=nx[s]
    while c!=s: L.append(c); c=nx[c]
    L=np.array(L); X=P[L]; cen=X.mean(0); ph=np.arctan2(X[:,2]-cen[2],X[:,1]-cen[1]); m=len(L)
    # 手首から肩へ輪を並べる（x, y, z, 上下の半径, 前後の半径）
    tab=[(.100,.9185,.0143,.0270,.0270),(.140,.9190,.0145,.0272,.0270),(.185,.9200,.0148,.0255,.0258),(.235,.9212,.0150,.0228,.0235),(.268,.9218,.0148,.0216,.0228),(.300,.9225,.0152,.0220,.0236),(.335,.9230,.0150,.0210,.0228),(.370,.9235,.0145,.0182,.0202),(.405,.9238,.0140,.0152,.0178),(.425,.9240,.0138,.0136,.0172)]
    xs=np.r_[.418,.400,.375,.345,.318,.298,.284,.272,.258,.240,.210,.175,.140,.105]; cy,cz,ry,rz=loft_table(tab,xs); R=[]
    for i,x in enumerate(xs):
        E=np.stack([x+0*ph,cy[i]+ry[i]*np.cos(ph),cz[i]+rz[i]*np.sin(ph)],1); w=smooth(.375,.428,x); R.append(mix(E,X+[x-cen[0],0,0],w*.85))
    R=np.concatenate(R); nr=len(xs); id0=np.concatenate([L[None],n+np.arange(nr*m).reshape(nr,m)]); a=id0[:-1];b=np.roll(id0,-1,1)[:-1];c=np.roll(id0,-1,1)[1:];d=id0[1:]; G=np.stack([a,b,c,d],-1).reshape(-1,4)
    f0=F[(F==L[0]).any(1)&(F==L[1]).any(1)][0].tolist()
    if f0[(f0.index(L[0])+1)%4]==L[1]: G=G[:,::-1]
    P=np.r_[P,R]; F=np.r_[F,G]; nail=np.r_[nail,np.zeros(len(R))]; fw=np.r_[fw,np.zeros((len(R),15))]
    for _ in range(1): P,F,(nail,fw)=catmull_clark(P,F,[nail,fw])
    T=tris(F); P0=P.copy(); fw=np.clip(fw.reshape(-1,5,3),0,1); P=B.curl(P,fw); N=vnormals(P,T); V=arm_A(P); Nn=N@K.RZ.T; T=orient(V,T); N=vnormals(V,T)
    q=P0; red=.55*np.exp(-((q[:,0]-.545)/.016)**2)+.45*np.exp(-((q[:,0]-.497)/.010)**2)*(q[:,1]>.925)+.50*np.exp(-(((q[:,0]-.276)/.018)**2))*(q[:,2]<.0)+.10*fbm(q*60,2)
    palm=smooth(.2,-.8,(N@K.RZ)[:,1])*smooth(.43,.46,q[:,0])*.35; red=sat(red+palm); L_=.866-.040*red; C_=.050+.040*red; H_=52-20*red; nl=smooth(.35,.75,nail); L_=mix(L_,.865,nl);C_=mix(C_,.075,nl);H_=mix(H_,18,nl)
    A=two(V,T,oklch(L_,C_,H_),N); W=K.w_arm(np.r_[arm_A(P0),arm_A(P0)*[-1,1,1]],np.r_[fw,fw]); return A+(W,)
# ---------------- 脚
LEG=[(.590,.048,.016,.058,.062),(.555,.055,.018,.055,.059),(.50,.0600,.021,.0500,.0530),(.45,.0640,.0235,.0455,.0480),(.40,.0680,.0250,.0405,.0425),(.365,.0708,.0258,.0368,.0388),(.335,.0728,.0262,.0345,.0375),(.308,.0738,.0225,.0322,.0345),(.27,.0750,.0135,.0340,.0372),(.235,.0758,.0080,.0342,.0378),(.19,.0766,.0060,.0300,.0325),(.14,.0774,.0060,.0245,.0265),(.105,.0779,.0075,.0212,.0238),(.080,.0781,.0095,.0208,.0250),(.060,.0782,.0110,.0215,.0290)]
def legs():
    nc=22; ys=np.r_[.590,.555,.515,.470,.448,.440,.436,.425,.40,.375,.355,.335,.315,.295,.265,.235,.20,.165,.135,.110,.088,.070,.056]; cx,cz,rx,rz=loft_table(LEG,ys); a=np.arange(nc)/nc*2*np.pi; V=[]; blo=smooth(.436,.448,ys)
    for i,y in enumerate(ys): r=1+blo[i]*(.16+.035*np.cos(a*9))*(.55+.45*smooth(.6,.5,y)); fr=(.10*np.cos(a*7))*np.exp(-((y-.440)/.004)**2); V.append(np.stack([cx[i]+rx[i]*(r+fr)*np.sin(a),0*a+y,cz[i]+rz[i]*(r+fr)*np.cos(a)],1))
    # 足の甲：靴の中へ続ける
    V=np.concatenate(V); T=grid(len(ys),nc); T=orient(V,T); N=vnormals(V,T); y=V[:,1]; b=smooth(.434,.446,y); C=oklch(mix(.905,.93,b)-.01*np.cos(np.arctan2(V[:,0]-.07,V[:,2]))*0,mix(.026,.014,b),mix(20,60,b)); A=two(V,T,C,N); return A+(K.w_leg(A[0]),)
# ---------------- 靴（薔薇色のストラップシューズ）
def shoe_sdf(p):
    q=np.array(p); yy=q[...,1].copy(); q[...,1]=np.where(yy<.022,.022+(yy-.022)*.42,yy); f=lambda s:sdf.loft(q-np.array([.0785,0,0],np.float32),2,[(-.0305+s*.6,0,.034,.0045,.010),(-.0265,0,.036,.0135,.0200),(-.018,0,.038,.0212,.0270),(-.004,0,.039,.0248,.0290),(.020,0,.038,.0258,.0285),(.045,.0010,.034,.0278,.0255),(.070,.0016,.0285,.0290,.0215),(.090,.0016,.0245,.0275,.0180),(.106,.0012,.0215,.0232,.0150),(.118,.0006,.0195,.0165,.0115),(.1245-s*.6,0,.0185,.0050,.0050)],2.2)
    d=f(0); z=q[...,2]; top=.0560-.0170*smooth(-.025,.012,z)-.012*smooth(.010,.040,z)+.080*smooth(.043,.062,z); x=np.abs(q[...,0]-.0785); top=top+.010*smooth(.010,.026,x)*smooth(-.01,.04,z)*smooth(.07,.05,z)+.18*smooth(.040,.058,z)*0
    d=sdf.smax(d,q[...,1]-top,.003); return sdf.smax(d,.0085-yy,.002)
def shoes():
    V,T=sdf.mesh(shoe_sdf,(.045,.004,-.040),(.112,.070,.132),.0020); V=sdf.relax(shoe_sdf,V,T,2); N=vnormals(V,T); y,z=V[:,1],V[:,2]; e=np.exp(-((y-(.0560-.0170*smooth(-.025,.012,z)-.012*smooth(.010,.040,z)))/.0022)**2)*(z<.05)
    L=.70+.03*smooth(.03,.11,z)-.10*smooth(.022,.008,y); C=mix(.120,.10,e); C=oklch(L+.05*e,C,mix(6,60,0*e)); 
    # 靴底と小さなかかと
    from scipy.interpolate import CubicSpline
    k=np.array([(0,-.0325),(.0185,-.0250),(.0258,-.006),(.0255,.026),(.0290,.055),(.0312,.080),(.0270,.104),(.0150,.1220),(0,.1280),(-.0145,.1220),(-.0258,.104),(-.0292,.080),(-.0262,.055),(-.0238,.026),(-.0245,-.006),(-.0178,-.0250)]); k=np.r_[k,k[:1]]; t=np.r_[0,np.cumsum(np.linalg.norm(np.diff(k,axis=0),axis=1)**.5)]; n=30; O=CubicSpline(t,k,bc_type='periodic')(np.linspace(0,t[-1],n+1)[:-1]); bot=lambda z:.0062*smooth(.006,.016,z)*smooth(.052,.040,z); top=lambda z:mix(.0145,.0100,smooth(0,.04,z)); m0=np.stack([0*O[:,0],np.clip(O[:,1],-.004,.10)],1); R=[]
    for s,f in((.0,bot),(.93,bot),(1.0,lambda z:bot(z)+.0016),(1.0,lambda z:top(z)-.0010),(.97,top),(.55,top)): p=m0+(O-m0)*s; R.append(np.stack([p[:,0],f(p[:,1]),p[:,1]],-1))
    S=np.concatenate(R)+[.0785,0,0]; ST=orient(S,grid(6,n)); sc=np.broadcast_to(oklch(.52,.085,20),S.shape).copy()
    # 甲のストラップ：足首の前を渡る帯
    a=np.linspace(-1.75,1.75,15); cx,cz,rx,rz=loft_table(LEG,.062+0*a); w=np.array([-.0042,-.0030,.0030,.0042]); X=np.stack([np.stack([cx+(rx+.0012+(.0016 if 0<i<3 else 0))*np.sin(a)*1.03,.050+.012*np.cos(a)+q,cz+.001+(rz+.0015+(.0016 if 0<i<3 else 0))*np.cos(a)],1) for i,q in enumerate(w)]); Xv=X.reshape(-1,3); XT=grid(4,15,False); n0=np.cross(Xv[XT[0,1]]-Xv[XT[0,0]],Xv[XT[0,2]]-Xv[XT[0,0]]); XT=XT if n0@(Xv[XT[0,0]]-[.078,.05,.01])>0 else XT[:,::-1]; xc=np.broadcast_to(oklch(.66,.125,4),Xv.shape).copy()
    A=join([(V,T,C,N),(S,ST,sc,vnormals(S,ST)),(Xv,XT,xc,vnormals(Xv,XT))]); A=two(*A); return A+(K.w_leg(A[0]),)
