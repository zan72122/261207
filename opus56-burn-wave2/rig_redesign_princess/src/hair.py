"""髪：毛の流れに沿った1枚の厚みのある面（房をばらばらに置かない）。
u＝0 顔のふち … 1 後ろの真ん中、s＝0 分け目 … 1 毛先。溝・筋・色はすべて (u,s) の上で決めるので、流れが途切れない。
左右対称（中央分け）。三つ編みの冠だけ別の閉じた立体にして、和で1つにつなぐ。座標は仕上がりの m"""
import numpy as np
from scipy.spatial import cKDTree
from scipy.interpolate import PchipInterpolator, CubicSpline
from scipy.ndimage import gaussian_filter
from common import *
import body as B
from body import D, head_pt, head_inv
C0=head_pt([0,6.72,.24])
nc,_l=components(B.F,len(B.P0)); _h=np.array([np.abs(B.P0[_l==i,0]).min()<.02 for i in range(nc)])[_l]&(D['ears']<.05)&(B.Q[:,1]>5.75)
_v=B.P0[_h]-C0; _r=np.linalg.norm(_v,axis=1); _k=cKDTree(_v/_r[:,None])
def Rad(d):
    """頭の中心から向き d への、頭皮までの距離"""
    q,i=_k.query(d,k=8); w=1/(q+.02)**2; return (w*_r[i]).sum(-1)/w.sum(-1)
def di(lam,phi): l,p=np.radians(lam),np.radians(phi); return np.stack([np.sin(p)*np.cos(l),np.cos(p)*np.cos(l),np.sin(l)],-1)   # lam: 前+90 後-90, phi: 頭頂0 横90
def vol_(d): return .0120+.0135*sat(d[...,1])**3+.0050*sat(-d[...,2])                          # 頭頂と後ろをふっくらさせる
def on(lam,phi,off): d=di(np.array(lam,float),np.array(phi,float)); return C0+d*(Rad(d)+vol_(d)+np.array(off))[:,None]
def Qd(*q): return norm(head_pt(np.array(q,float))-C0)
A_=lambda l,p: di(float(l),float(p))
# 代表の流れ：(u, 頭の上の向きの列, 落ちてからの点の列)
KEYS=[
 (.00,[Qd(0,7.26,1.16),Qd(.24,7.18,1.15),Qd(.47,7.01,1.03),Qd(.625,6.74,.86),Qd(.69,6.47,.72)],[(.0770,1.052,.065),(.0805,1.026,.058),(.0830,1.003,.052),(.0785,.983,.053)]),
 (.18,[Qd(0,7.56,.92),Qd(.28,7.46,.88),Qd(.54,7.20,.74),Qd(.72,6.86,.58),Qd(.79,6.50,.44)],[(.0905,1.050,.032),(.0965,1.022,.021),(.0985,.996,.014),(.0930,.973,.013)]),
 (.38,[A_(14,0),A_(9,30),A_(2,60),A_(-4,86),A_(-7,103)],[(.0925,1.046,.002),(.0985,1.014,-.013),(.1005,.982,-.022),(.0940,.952,-.024)]),
 (.60,[A_(-3,0),A_(-10,30),A_(-22,58),A_(-31,86),A_(-34,107)],[(.0820,1.041,-.036),(.0890,1.006,-.053),(.0900,.968,-.062),(.0830,.930,-.062)]),
 (.80,[A_(-15,0),A_(-28,30),A_(-44,54),A_(-54,86),A_(-55,118)],[(.0510,1.036,-.066),(.0565,.999,-.085),(.0570,.957,-.092),(.0520,.914,-.089)]),
 (1.0,[A_(-24,0),A_(-42,0),A_(-62,0),A_(-82,0),Qd(0,6.28,-.75)],[(0,1.032,-.077),(0,.994,-.097),(0,.950,-.104),(0,.905,-.100)])]
SM=.50   # s のうち頭の上の割合
def sheet(nu,ns):
    s=np.linspace(0,1,ns); K=[]
    for u,ds,fl in KEYS:
        P=np.r_[[C0+d*(Rad(d[None])[0]+vol_(d)) for d in ds],np.array(fl,float)]; t=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1)**.5)]; f=CubicSpline(t,P); q=np.linspace(0,t[-1],600); c=f(q); l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(c,axis=0),axis=1))]; lm=np.interp(t[len(ds)-1],q,l)
        K.append(np.stack([np.interp(np.where(s<SM,s/SM*lm,lm+(s-SM)/(1-SM)*(l[-1]-lm)),l,c[:,k]) for k in range(3)],-1))
    K=np.array(K); uk=np.array([k[0] for k in KEYS]); K2=np.r_[K,(K[:-1]*[-1,1,1])[::-1]]; u2=np.r_[uk,2-uk[:-1][::-1]]; u=np.linspace(0,1,nu); P=CubicSpline(u2,K2)(u)      # 後ろの真ん中でなめらかに続くよう、反対側まで含めて補間する
    P[-1,:,0]=0; P[:,0,0]=0; return u,s,P
def clump(ph,seed,sharp=.55):
    """房のふくらみ。0＝溝、1＝背"""
    p=ph-np.floor(ph); return np.power(np.maximum(np.sin(np.pi*p),0),sharp),np.floor(ph)
def rnd(i,s): x=np.sin(i*127.1+s*74.7)*43758.5453; return x-np.floor(x)
NU,NS=430,300
def hair_sheet():
    u,s,P=sheet(NU,NS); U,Sg=np.meshgrid(u,s,indexing='ij'); fall=smooth(SM-.06,SM+.16,Sg)
    nz=lambda a,b,k: noise(np.stack([U*a+k*17.3,Sg*b+k*5.1,0*U+k*3.7],-1))
    W1=U+(.050*nz(3.6,1.1,1)+.018*nz(8.,1.3,4))*smooth(0,.2,U)*smooth(1,.9,U); b1,i1=clump(W1*7.0,1,.80); b2,i2=clump(W1*17+1.0*nz(5,1.0,2)+.35*rnd(i1,3),2,1.0); b3,_=clump(W1*50+1.3*nz(9,1.2,3),3,1.0); m2=smooth(-.35,.45,nz(9,1.5,11)); m3=smooth(-.3,.5,nz(14,1.8,12))
    # 毛先は房ごとに長さが違い、溝の所は短い → 先のとがった房
    ln=1-(.045+.10*rnd(i1,5)*smooth(0,.1,U))*.45-.100*(1-b1)**1.1-.030*(1-b2)-.10*(1-np.clip(U/.07,0,1))**2; st=SM+(np.maximum(Sg,SM)-SM)*1.0; s2=np.where(Sg>SM,SM+(Sg-SM)*(1+(ln-1)*smooth(SM,1,Sg)),Sg); X=np.empty(P.shape)
    for i in range(NU):
        for k in range(3): X[i,:,k]=np.interp(s2[i],s,P[i,:,k])
    P=X; d=norm(P-C0); r=np.linalg.norm(P-C0,axis=-1); Rs=Rad(d.reshape(-1,3)).reshape(r.shape); Rm=gaussian_filter(Rs,(16,12),mode='nearest'); V=vol_(d); w=1-smooth(SM-.05,SM+.12,Sg); edge=np.sqrt(np.maximum(0,1-(1-np.clip(U/.075,0,1))**2))                        # 顔のふちで丸く頭皮へ落ちる
    # 頭の上
    part=np.exp(-(np.abs(P[...,0])/.0055)**1.6)*smooth(0,.02,Sg*0+1); ro=Rm+V*(.10+.90*edge)-part*.0105*(.55+.45*smooth(.9,.4,U)); g1=.0030*(b1-.75)*smooth(.02,.16,Sg)*edge; g2=.0011*m2*(b2-.7)*smooth(.01,.08,Sg); g3=.00010*m3*(b3-.6)
    out_h=C0+d*(np.maximum(ro+g1+g2+g3,Rs+.0012))[...,None]; in_h=C0+d*(Rs-.0045)[...,None]
    # 落ちた所：中心の面に厚みとゆるい波を付ける
    dU=np.gradient(P,axis=0);dS=np.gradient(P,axis=1); N=np.cross(dS,dU); N=norm(N); sg=np.sign((N*d).sum(-1)); sg[sg==0]=1; N=N*sg[...,None]; N[-1,:,0]=0; N=norm(N); T=norm(dS); Bn=norm(np.cross(N,T))
    q=np.clip((Sg-SM)/(1-SM),0,1); wv=2*np.pi*(q*1.55+.45*U*3-.05)+1.2*nz(2.0,.6,7)+rnd(i1,9)*.9*0; am=mix(.0036,.0052,smooth(0,.3,U))*smooth(.12,.65,q); P2=P+N*(am*np.sin(wv))[...,None]+Bn*(am*.75*np.cos(wv)*smooth(1,.82,U)*smooth(0,.05,U))[...,None]
    tip=np.maximum(0,1-np.clip((q-.42)/.58,0,1)**1.9)**.85; th=.0085*(.10+.90*edge)*(.10+.90*tip); g=(.0058*(b1-.62)*(.45+.55*tip)+.0019*m2*(b2-.65)+.00022*m3*(b3-.6))*(.25+.75*edge)
    t_in=th-.0022*(b1-.6)*tip; t_out=np.maximum(th+g,.0016-t_in); out_f=P2+N*t_out[...,None]; in_f=P2-N*t_in[...,None]                  # いちばん薄い所でも 1.6 mm は残す
    O=out_h*w[...,None]+out_f*(1-w[...,None]); I=in_h*w[...,None]+in_f*(1-w[...,None])
    for M in(O,I): M[:,0,0]=0; M[-1,:,0]=0; M[1:-1,1:,0]=np.maximum(M[1:-1,1:,0],2e-5)
    # 色
    fib=noise(np.stack([W1*62,Sg*1.6,0*U+3],-1)); fb2=noise(np.stack([W1*26,Sg*1.1,0*U+9],-1)); x=.20+.55*smooth(.05,.95,Sg)+.10*(rnd(i2,4)-.5)*m2+.12*(rnd(i1,8)-.5)+.20*fib+.20*fb2; x=sat(x)
    L=mix(.535,.800,x); C=mix(.084,.104,x); Hh=mix(66,82,x); L=L-.095*(1-b1)**2.0*smooth(.03,.2,Sg)-.040*m2*(1-b2)**2-.010*m3*(1-b3); L=L-.10*part-.055*np.exp(-Sg/.05)
    lam=np.degrees(np.arcsin(np.clip(d[...,2],-1,1))); hy=O[...,1]; hl=np.exp(-((hy-1.150+.010*fb2-.014*U)/.0095)**2)*(.35+.65*sat(.5+fib))*(b2>.25)+.55*np.exp(-((hy-1.010-.008*fb2)/.011)**2)*fall*b1; L=L+.060*hl; Hh=Hh+3*hl
    Lo=oklch(np.clip(L,.33,.90),C,Hh); Li=oklch(np.clip(L-.17,.28,.70),C*.95,Hh-6)
    # 組み立て：外・内・ふち・毛先を閉じ、左右を x=0 の点でつなぐ
    n=NU*NS; id_=np.arange(n).reshape(NU,NS); a=id_[:-1,:-1];b=id_[1:,:-1];c=id_[1:,1:];e=id_[:-1,1:]; Fo=np.stack([a,b,c,e],-1).reshape(-1,4); Fi=Fo[:,::-1]+n
    r0=id_[0]; rt=id_[:,-1]; R1=np.stack([r0[:-1],r0[1:],r0[1:]+n,r0[:-1]+n],-1); R2=np.stack([rt[:-1],rt[1:],rt[1:]+n,rt[:-1]+n],-1)
    VV=np.r_[O.reshape(-1,3),I.reshape(-1,3)]; CC=np.r_[Lo.reshape(-1,3),Li.reshape(-1,3)]; F=np.r_[Fo,Fi,R1,R2]; m=len(VV); on0=VV[:,0]==0; mp=np.arange(m)+m; mp[on0]=np.nonzero(on0)[0]; VV=np.r_[VV,VV*[-1,1,1]]; CC=np.r_[CC,CC]; F=np.r_[F,mp[F][:,::-1]]
    T=tris(F)
    key=np.unique(T,return_inverse=True); T=key[1].reshape(-1,3); VV=VV[key[0]];CC=CC[key[0]]; T=T if (np.cross(VV[T[:,0]],VV[T[:,1]])*VV[T[:,2]]).sum()>0 else T[:,::-1]; return VV,T,CC,vnormals(VV,T)
# ---------------- 三つ編みの冠
BR=np.array([[.30,7.52,.62],[.50,7.42,.44],[.66,7.27,.18],[.72,7.09,-.12],[.62,6.94,-.46],[.38,6.84,-.72],[.0,6.80,-.82]])
def braid():
    from skimage.measure import marching_cubes
    d=norm(head_pt(BR)-C0); t0=np.linspace(0,1,len(BR)); f=CubicSpline(t0,d); t=np.linspace(0,1,600); dd=norm(f(t)); sc=mix(.42,1.0,smooth(0,.20,t)); A=C0+dd*(Rad(dd)+vol_(dd)+.0022*sc-.004*(1-smooth(0,.12,t)))[:,None]; l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(A,axis=0),axis=1))]; T=norm(np.gradient(A,axis=0)); O=dd; Nn=norm(O-T*(O*T).sum(1,keepdims=True)); Bn=np.cross(T,Nn)
    h=.0009; lo=np.array([-.012,1.085,-.125]); hi=np.array([.105,1.200,.085]); n=np.ceil((hi-lo)/h).astype(int); ax=[lo[k]+np.arange(n[k])*h for k in range(3)]; v1=np.full(tuple(n),.02,np.float32); v2=v1.copy(); ang=np.zeros(tuple(n),np.float32); idx=np.zeros(tuple(n),np.float32); step=.0062; at=lambda x,q:np.array([np.interp(x,l,q[:,k]) for k in range(3)]); pos=0.; k=0
    while pos<l[-1]+.004:
        z=np.interp(pos,l,sc); sd=1 if k%2 else -1; c=at(pos,A); tt=norm(at(pos,T));nn=norm(at(pos,Nn));bb=np.cross(tt,nn)
        ex=norm(tt*.78-bb*sd*.56-nn*.20); ez=norm(nn-ex*(nn@ex)); ey=np.cross(ez,ex); c=c+bb*sd*.0062*z+nn*.0006; R=np.array([.0140,.0066,.0078])*z
        a=np.maximum(((c-.017-lo)/h).astype(int),0);b=np.minimum(((c+.017-lo)/h).astype(int)+1,n); sl=tuple(slice(i,j) for i,j in zip(a,b)); G=np.stack(np.meshgrid(*[ax[i][sl[i]] for i in range(3)],indexing='ij'),-1)-c; x,y,w=G@ex/R[0],G@ey/R[1],G@ez/R[2]; th=np.arctan2(w,y); rr=np.sqrt((np.abs(x)**2.4)+(y*y+w*w)**1.2)**(1/1.2); dst=(rr-1-.050*np.cos(th*7+x*2.0)*sat(1-x*x))*R[1]
        o1,o2=v1[sl],v2[sl]; new=dst<o1; o2[:]=np.where(new,o1,np.minimum(o2,dst)); o1[:]=np.where(new,dst,o1); ang[sl]=np.where(new,th*3.2+x*1.2,ang[sl]); idx[sl]=np.where(new,k+.5*x,idx[sl]); pos+=step*(.55+.45*z); k+=1
    vol=v1.copy(); vol=np.where(np.abs(vol)<.02*h,.02*h,vol); vol[[0,-1]]=.02;vol[:,[0,-1]]=.02;vol[:,:,[0,-1]]=.02
    V,T,_,_=marching_cubes(vol,0,spacing=(h,)*3,allow_degenerate=False); g=np.round(V/h).astype(int); g=np.minimum(g,np.array(vol.shape)-1); cre=(v2-v1)[g[:,0],g[:,1],g[:,2]]; an=ang[g[:,0],g[:,1],g[:,2]]; ii=idx[g[:,0],g[:,1],g[:,2]]; V=V+lo; nc,ll=components(T,len(V)); kk=np.bincount(ll).argmax(); T=T[(ll[T]==kk).all(1)]; V,T,(cre,an,ii)=compact(V.astype(float),T,[cre,an,ii])
    if (np.cross(V[T[:,0]],V[T[:,1]])*V[T[:,2]]).sum()<0: T=T[:,::-1]
    M=lap(T,len(V)); V=V+.45*(M@V-V); V=V+.35*(M@V-V); N=vnormals(V,T); ao=np.exp(-np.maximum(cre,0)/.0011); ao=M@ao; st=noise(np.stack([an*2.6,ii*.5,0*an],-1)); x=sat(.56+.30*(rnd(np.round(ii),6)-.5)+.34*st); L=mix(.535,.800,x)-.17*ao
    C=oklch(np.clip(L,.33,.9),mix(.086,.104,x),mix(66,82,x)); M_=np.array([-1.,1,1]); from ornament import fused; return fused([(V,T,C,N),(V*M_,T[:,::-1],C,N*M_)])
def front(V):
    """額のまわりと頭の前は、間引きで優先して残す"""
    V=np.asarray(V); return 1+1.3*smooth(1.09,1.12,V[:,1])*smooth(-.01,.04,V[:,2])
def hair(): return [hair_sheet(),braid()]
def register(reg):
    import sys; reg('hair',sys.modules[__name__],hair,(23000,8000),wc=.55,imp=front,gw=.10)
