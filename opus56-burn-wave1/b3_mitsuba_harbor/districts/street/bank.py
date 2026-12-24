"""手前右の雪堤。過程: スコップで放る(歩道際の山の上) → 斜面を転がり落ち着く(大きい塊は上、小さい塊は裾へ) → 積もった高さが次の塊の受け皿になる → 新雪が上面だけを薄く覆う。
塊は丸みのある超楕円体＋凹凸の距離場を滑らかに合成し、1枚の網目にする(高さ格子の引き伸ばしで出る縦ひだを避ける)。雪玉の灯籠と、裾の砕けた粒もここで作る。座標は (u=x-街路中心, y, z'=z-街路の高さ)"""
import numpy as np
from scipy.ndimage import gaussian_filter,grey_closing,map_coordinates
from core.mb import *
from core import terrain as T, native as nt
import road as RD
Y0,Y1=-1.3,17.7
def rolled(r,H,ax,u,s,big,n=14):
    """高さ場 H の上を転がり、傾きが安息角より緩くなった所で止まる"""
    u0,y0,h=ax
    for _ in range(n):
        i,j=(u[1]-y0)/h,(u[0]-u0)/h;k=max(1.,s*.8/h);g=[map_coordinates(H,[[i+a],[j+b]],order=1,mode='nearest')[0] for a,b in((k,0),(-k,0),(0,k),(0,-k))];d=np.array([g[2]-g[3],g[0]-g[1]])/(2*k*h);m=np.hypot(*d)
        if m<(1.15 if big else .45)*r.uniform(.75,1.2): break
        u=u-d/m*s*r.uniform(.5,.9)+r.normal(0,.012,2)
    return u
def build(doors,keep,seed=5):
    """keep: [(u,y,半径,上限の高さ or None)] 街灯・氷の灯籠・そりなど。塊を寄せない"""
    r=np.random.default_rng(seed);h=.015;ua=np.arange(3.2,4.98,h);ya=np.arange(Y0-.1,Y1+.1,h);U,Y=np.meshgrid(ua,ya);B=RD.berm(U,Y,doors);G0=np.where(U>4.60,.125,.0);H=np.maximum(B,G0);ax=(ua[0],ya[0],h);L=[]
    kill=lambda u,y,s:any(np.hypot(u-a,y-b)<c+s*.75 for a,b,c,_ in keep)
    B0=B.copy()
    for n,(s0,s1),big in((520,(.075,.118),1),(1900,(.042,.076),2),(420,(.026,.050),14)):
        for y in r.permutation(np.linspace(Y0,Y1,n))+r.normal(0,.05,n):
            s=s0+(s1-s0)*r.random()**1.6;w=float(RD.berm(np.array([4.16]),np.array([y]),doors)[0]);sp=.17 if big<9 else .22
            if w<.05+.55*s: continue
            p=rolled(r,H,ax,np.array([r.uniform(3.74,4.52) if big<9 else 4.0+r.normal(0,sp),y]),s,big<9,big)
            if not 3.36<p[0]<4.74 or kill(*p,s): continue
            i0,j0=int((p[1]-ya[0])/h),int((p[0]-ua[0])/h)
            if big<9 and H[min(i0,len(ya)-1),j0]>max(B0[min(i0,len(ya)-1),j0]*1.12,.10)+(.085 if big<2 else .055): continue   # 塔のように積み上がる前に、よそへ転がったものとして捨てる
            R=int(s*1.1/h)+1;sl=(slice(max(i0-R,0),i0+R+1),slice(max(j0-R,0),j0+R+1));d=np.hypot(U[sl]-p[0],Y[sl]-p[1]);z=float(np.mean(H[sl][d<s*.7]))+s*(.44 if big<9 else .35);H[sl]=np.maximum(H[sl],np.where(d<s,z+.72*np.sqrt(np.clip(s*s-d*d,0,None)),-9));L.append((p[0],p[1],z,s))
    # 新雪: 谷を埋めて均した上面。山の背から離れるほど薄く、まだらに消える
    q=np.stack([U,Y],-1);n1=nt.fbm(q,1/.55,3,seed=61);C=gaussian_filter(H,5.)-.022;C=C-.40*(np.clip(np.abs(U-4.26)-.07,0,9)/.27)**2-.080*np.clip(-n1+.02,0,1)
    for a,b,c,zt in keep:
        if zt is None: continue
        e=np.clip(1-(np.hypot(U-a,Y-b)-c)/.10,0,1);e=e*e*(3-2*e);C=C*(1-e)+(zt+.006)*e;H=H*(1-e)+np.minimum(H,zt)*e;B=B*(1-e)+np.minimum(B,zt)*e
    out=[]
    cut=min((d for s_,d in doors if s_>0 and 5<d<11),key=lambda d:abs(d-8.4),default=8.4)
    for ya0,ya1,res in((Y0,cut,.0205),(cut,Y1,.032)): out.append(_mesh(L,B,C,ax,ya0,ya1,res,seed))
    m=MB(1)
    for V,F,M in out:
        V=V.copy();x=V[:,0]+T.street_x(V[:,1]);z=V[:,2]+T.street_z(V[:,1]);W=np.stack([x,V[:,1],z],-1);N=smooth_normals_fast(W,F)
        for k,n in enumerate(('snow_fine','snow')): m.raw(W,F[M==k],n,uv=np.stack([V[:,0]+V[:,2]*.6,V[:,1]],-1),N=N)
    return m
def _mesh(L,B,C,ax,y0,y1,res,seed):
    from skimage.measure import marching_cubes
    lo=np.array([3.30,y0-res,-.05]);n=np.array([int(1.52/res),int((y1-y0)/res)+3,int(.80/res)]);g=[lo[k]+res*np.arange(n[k]) for k in range(3)]
    S=lambda A:map_coordinates(A,np.stack(np.meshgrid((g[1]-ax[1])/ax[2],(g[0]-ax[0])/ax[2],indexing='ij')),order=1,mode='nearest').T
    b,c=S(B),S(C);Z=g[2][None,None];G=np.broadcast_to((Z-b[...,None])*.78,tuple(n)).astype(np.float32).copy();r=np.random.default_rng(seed+3)
    for i,(u,y,z,s) in enumerate(L):
        A=rot(nrm(r.normal(0,1,3)),r.uniform(0,70))[:3,:3]@rotz(r.uniform(0,360))[:3,:3];ra=s*np.array([1.14,.92,.80])*r.uniform(.92,1.08,3);R=s*1.55+.03;sl=[];ok=True
        for k,p in enumerate((u,y,z)):
            a,e=max(int((p-R-lo[k])/res),0),min(int((p+R-lo[k])/res)+2,n[k]);sl.append(slice(a,e));ok&=e>a
        if not ok: continue
        P=np.stack(np.meshgrid(*[g[k][sl[k]] for k in range(3)],indexing='ij'),-1)-[u,y,z];q=np.abs(P@A)/ra;d=((q**3.4).sum(-1)**(1/3.4)-1)*s*.86;W=(P@A).reshape(-1,3);d=d-(.25*s*nt.fbm(W/s*.85+i*3.7,1.,3,seed=seed)).reshape(d.shape)
        v=G[tuple(sl)];k=.016+.05*s;t=np.clip(.5+.5*(v-d)/k,0,1);G[tuple(sl)]=v*(1-t)+d*t-k*t*(1-t)
    P=np.stack(np.meshgrid(*g,indexing='ij'),-1).reshape(-1,3);nz=nt.fbm(P,1/.075,2,seed=seed+9).reshape(G.shape);G=G-.0065*nz*np.clip(1-np.abs(G)/.08,0,1)   # 面のざらつき(雪の粒の塊)
    d=(Z-c[...,None])*.85;k=.030;t=np.clip(.5+.5*(G-d)/k,0,1);top=t;G=G*(1-t)+d*t-k*t*(1-t)
    V,F,_,_=marching_cubes(np.ascontiguousarray(G,np.float32),0.,spacing=(res,)*3);F=F.astype(np.int64);nv=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);e=np.stack([map_coordinates(q_,(V/res).T,order=1,mode='nearest') for q_ in np.gradient(G,res)],-1)
    if np.einsum('ij,ij->i',nv,e[F].mean(1)).mean()<0: F=F[:,::-1]
    M=(map_coordinates(top,(V/res).T,order=1,mode='nearest')[F].mean(1)<.5).astype(int);V=V+lo;c_=V[F].mean(1);k=c_[:,2]>np.where(c_[:,0]>4.6,.095,-.030);return V,F[k],M[k]
def crumbs(seed):
    """裾に転がって止まった小さな雪玉と欠片"""
    m=MB(seed);r=np.random.default_rng(seed);a=np.linspace(-np.pi/2,np.pi/2,6);t=np.linspace(0,2*np.pi,9);S=np.stack([np.outer(np.cos(t),np.cos(a)),np.outer(np.sin(t),np.cos(a)),np.broadcast_to(np.sin(a),(9,6))],-1)
    for i in range(15): s=.007+.050*r.random()**3.2;c=np.array([r.normal(0,.17),r.normal(0,.20),s*(-.18 if i%2 else .30)]);n=nt.fbm((S+i*7.).reshape(-1,3),1.1,2,seed=seed).reshape(9,6);n[-1]=n[0];m.grid(c+(S*(1+.42*n)[...,None])@rot(nrm(r.normal(0,1,3)),r.uniform(0,180))[:3,:3].T*np.array([s*r.uniform(1.1,1.6),s,s*r.uniform(.42,.66)]),'snow_fine')
    return m
def snowlamp(LS):
    """雪玉を円すいに積んだ灯籠。下ほど大きい。すき間は雪で詰まり、灯りは正面中ほどの小さな焚き口1つからだけ見える(正面 = -Y)"""
    m=MB(3);r=np.random.default_rng(3);a=np.linspace(-np.pi/2,np.pi/2,9);t=np.linspace(0,2*np.pi,14);S=np.stack([np.outer(np.cos(t),np.cos(a)),np.outer(np.sin(t),np.cos(a)),np.broadcast_to(np.sin(a),(14,9))],-1);H=.60;Rz=lambda z:.262*(1-z/H)**.86+.018;z=.0
    def ball(c,b,i): f=nt.fbm((S*1.1+i*5.3).reshape(-1,3),1.3,3,seed=2).reshape(14,9);f[-1]=f[0];y=r.uniform(0,6.28);q=S*(1+.24*f)[...,None]*[b*1.08,b,b*.80];q=np.stack([q[...,0]*np.cos(y)-q[...,1]*np.sin(y),q[...,0]*np.sin(y)+q[...,1]*np.cos(y),q[...,2]],-1);m.grid(np.asarray(c)+q,'snow_fine')
    for k,b in enumerate((.100,.086,.074,.062,.050)):
        z+=b*(.62 if k==0 else .74);R=Rz(z);n=max(4,int(round(2*np.pi*R/(b*1.62))));ph=[.5,.0,.5,.3,.1][k]
        for i in range(n):
            q=2*np.pi*(i+ph)/n-np.pi/2;dq=abs((q+np.pi/2+np.pi)%(2*np.pi)-np.pi)
            if k==1 and dq<.24: continue   # 焚き口
            ball((R*np.cos(q),R*np.sin(q),z+r.normal(0,.008)),b*r.uniform(.72,1.20),i+k*31)
        z+=b*.74
    ball((.004,.0,z+.012),.062,99)
    # 玉の裏の詰め雪: 焚き口のまわりだけ開ける
    zz=np.linspace(-.02,H*.93,13);tt=np.linspace(0,2*np.pi,41)-np.pi/2-np.pi;V=np.stack([np.stack([(Rz(max(q,0))-.022)*np.cos(tt),(Rz(max(q,0))-.022)*np.sin(tt),0*tt+q],-1) for q in zz],1)
    zo=(.115,.235);A0=.27;lo=zz<=zo[0];hi=zz>=zo[1];d=np.abs((tt+np.pi/2+np.pi)%(2*np.pi)-np.pi);md=~lo&~hi
    i0,i1=np.flatnonzero(d>A0)[[0,-1]];w=np.flatnonzero(d<=A0)
    kl=np.flatnonzero(lo)[-1]+1;kh=np.flatnonzero(hi)[0]-1;m.grid(V[:,:kl+1],'snow_fine');m.grid(V[:,kh:],'snow_fine')
    L_=w[0]-1;R_=w[-1]+1
    if kh>kl: m.grid(V[:L_+1,kl:kh+1],'snow_fine');m.grid(V[R_:,kl:kh+1],'snow_fine')
    # 裾は新雪に埋まる
    th=np.linspace(0,2*np.pi,31);m.grid(np.stack([np.stack([rr*(1+.07*np.sin(th*3+1)+.04*np.sin(th*7))*np.cos(th),rr*(1+.07*np.sin(th*3+1)+.04*np.sin(th*7))*np.sin(th),0*th+h_],-1) for rr,h_ in((.46,-.045),(.42,.0),(.36,.022),(.29,.040),(.20,.050))],1),'snow_fine')
    m.lathe([(.034,0),(.034,.100),(.028,.107),(0,.103)],14,'street_wax',M=trans(0,0,.05));m.cyl((0,0,.150),(0,0,.166),.0025,'iron',n=5);return m,[LS((0,0,.176),.014,spd='oil',L=420.)]
