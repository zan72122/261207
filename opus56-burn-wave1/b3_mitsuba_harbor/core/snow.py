"""積雪増幅器: 任意の立体に雪を降らせる。発生源(降雪)→粒の移動(安息角の崩れ)→痕跡(丸い縁の雪冠メッシュ)。
cap(mesh, depth, res)      上から見える面に雪冠を作って MB で返す(複製元に add する)
drift(...)                 地面の吹きだまり高さ格子(Out.ground_delta へ)
icicles(rng, a, b, ...)    軒先 a→b に氷柱の列(special 'icicle' 用 MB)
"""
import numpy as np
from . import native as nt
from .mb import MB, trans, smooth_normals_fast, nrm
from scipy.ndimage import gaussian_filter, map_coordinates
def cap(mesh,depth=.22,res=.07,min_nz=.45,tan_rep=1.5,seed=0,mat='snow_fine',cover=1.,max_z=None,min_z=None,exclude=(),wind=(0.,0.),edge=.16,min_area=.05,noise=.25,sub=None):
    """mesh: build済dict か MB。exclude: 雪を載せない材質名。wind: 風下へ厚くなる向き(強さ込み)。edge: 縁の丸みの幅m。戻り MB"""
    m=mesh.build() if hasattr(mesh,'build') else mesh;out=MB(seed);V,F=m['V'],m['F']
    if len(F)==0: return out
    x0,y0=V[:,0].min()-4*res,V[:,1].min()-4*res;nx=int((V[:,0].max()-x0)/res)+5;ny=int((V[:,1].max()-y0)/res)+5
    if nx*ny>6e6: raise ValueError(f'格子が大きすぎる {nx}x{ny}。res を上げる')
    Z,NZ,ID=nt.raster_top(V,F,x0,y0,res,nx,ny);hit=ID>=0;ok=hit&(NZ>=min_nz)
    if exclude: bad=np.isin(np.array(m['mats'],object)[m['M']],list(exclude));ok&=~(hit&bad[np.maximum(ID,0)])
    if max_z is not None: ok&=Z<max_z
    if min_z is not None: ok&=Z>min_z
    if not ok.any(): return out
    yy,xx=np.mgrid[0:ny,0:nx];P=np.stack([xx*res+x0,yy*res+y0],-1)
    # 降雪量: 遮蔽(周囲が高いと減る)と風の偏り
    hz=np.where(hit,Z,Z[ok].min());sky=np.clip(1-.8*np.clip(gaussian_filter(np.maximum(hz,Z[ok].min()),6)-hz,0,1.5)/1.5,.25,1)
    n=nt.fbm(P,1.1,4,seed=seed+3);S=depth*sky*(1+noise*n)*np.clip(cover*1.6+n-.4 if cover<1 else 1,0,1)
    if wind!=(0.,0.): gy,gx=np.gradient(gaussian_filter(hz,3),res);S*=np.clip(1-(gx*wind[0]+gy*wind[1]),.3,2.)
    B=np.where(ok,Z,np.where(hit,Z,-1e3)).astype(np.float32);S,moved=nt.snow_relax(B,ok,np.where(ok,S,0),res,tan_rep,40)
    # 縁: 段差でも切れるよう連結成分を高さで分ける
    J=np.zeros_like(ok);th=tan_rep*res*2.2
    for ax in(0,1):
        d=np.abs(np.diff(B,axis=ax))>max(th,.10);a=[slice(None)]*2;b=[slice(None)]*2;a[ax]=slice(0,-1);b[ax]=slice(1,None);J[tuple(a)]|=d;J[tuple(b)]|=d
    hi=ok&J;core=ok.copy();lower=np.zeros_like(ok)
    for ax in(0,1):
        for sg in(1,-1):
            r=np.roll(B,sg,ax);lower|=ok&(B<r-max(th,.10))   # 隣が高い側(壁際)は縁落ちさせない
    e=nt.edt(ok&~(hi&~lower))*res;e=np.where(ok,e,0);f=np.sqrt(np.clip(1-(1-np.clip(e/edge,0,1))**2,0,1));T=np.where(ok,S*f,0);T=np.where(ok,gaussian_filter(T,1.)*.7+T*.3,0)
    Bs=B.copy();Zs=np.where(ok,B+T,0)
    # 滑らかな輪郭: 厚み場 0.012m の等高線でマーチングスクエア
    lev=min(.012,depth*.08);Tn=gaussian_filter(np.where(ok,T,0),.6);return _surface(out,x0,y0,res,ok,Bs,Tn,lev,mat,J)
def _surface(out,x0,y0,res,ok,B,T,lev,mat,J):
    ny,nx=B.shape;I=np.full((ny,nx),-1,np.int64);k=ok&(T>lev);
    # セル対角線で三角化し、隣接高さの段差をまたぐ面は張らない。縁の頂点は下地へ落として厚みの側面を作る
    q=k[:-1,:-1]&k[:-1,1:]&k[1:,1:]&k[1:,:-1];z=np.where(k,B,np.nan);h=np.fmax.reduce([z[:-1,:-1],z[:-1,1:],z[1:,1:],z[1:,:-1]])-np.fmin.reduce([z[:-1,:-1],z[:-1,1:],z[1:,1:],z[1:,:-1]]);q&=np.nan_to_num(h,nan=9)<res*3.6
    if not q.any(): return out
    u=np.zeros_like(k);u[:-1,:-1]|=q;u[:-1,1:]|=q;u[1:,1:]|=q;u[1:,:-1]|=q;I[u]=np.arange(u.sum());ys,xs=np.nonzero(u);V=np.stack([x0+(xs+.5)*res,y0+(ys+.5)*res,B[u]+T[u]],-1)
    # 外周の頂点: 面が4枚未満
    c=np.zeros((ny,nx),int);c[:-1,:-1]+=q;c[:-1,1:]+=q;c[1:,1:]+=q;c[1:,:-1]+=q;bd=u&(c<4)
    # 外周を平均化して階段を消す
    W=V.copy();bi=I[bd];pos=np.full((ny+2,nx+2,2),0.);w=np.zeros((ny+2,nx+2));pos[1:-1,1:-1][bd]=V[bi][:,:2];w[1:-1,1:-1][bd]=1;ys,xs=np.nonzero(bd);acc=np.zeros((len(ys),2));ww=np.zeros(len(ys))
    for dy in range(-2,3):
        for dx in range(-2,3):
            Y,X=np.clip(ys+1+dy,0,ny+1),np.clip(xs+1+dx,0,nx+1);g=np.exp(-(dx*dx+dy*dy)/3.)*w[Y,X];acc+=pos[Y,X]*g[:,None];ww+=g
    W[bi,:2]=acc/ww[:,None];V=W
    a,b,c_,d=[I[:-1,:-1][q],I[:-1,1:][q],I[1:,1:][q],I[1:,:-1][q]];F=np.concatenate([np.stack([a,b,c_],-1),np.stack([a,c_,d],-1)])
    # 側面スカート: 外周辺を下地の少し下へ
    ed={};
    E=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);key=E.min(1)*(len(V)+1)+E.max(1);u2,ix,ct=np.unique(key,return_index=True,return_counts=True);be=E[ix[ct==1]]
    m=np.zeros(len(V),bool);m[be.ravel()]=True;bv=np.flatnonzero(m);mp=np.full(len(V),-1);mp[bv]=np.arange(len(bv))+len(V);iy,ix_=np.nonzero(u);base=B[iy[bv],ix_[bv]]-.015;cen=V[bv].copy();cen[:,2]=np.minimum(base,V[bv,2]-.01);V2=np.concatenate([V,cen]);F2=np.concatenate([F,np.stack([be[:,1],be[:,0],mp[be[:,0]]],-1),np.stack([be[:,1],mp[be[:,0]],mp[be[:,1]]],-1)])
    N=smooth_normals_fast(V2,F2);out.raw(V2,F2,mat,uv=V2[:,:2],N=N,r=.5);return out
def drift(x0,y0,nx,ny,res,obstacles,base=None,depth=.35,wind=(.7,-.7),reach=2.2,seed=0):
    """障害物(多角形リスト)の風下と壁際に吹きだまりを作る高さ格子。"""
    from skimage.draw import polygon2mask
    m=np.zeros((ny,nx),bool)
    for p in obstacles:
        p=np.asarray(p);q=(p[:,:2]-[x0,y0])/res;b0=np.maximum(np.floor(q.min(0)).astype(int),0);b1=np.minimum(np.ceil(q.max(0)).astype(int)+1,[nx,ny])
        if (b1<=b0).any(): continue
        m[b0[1]:b1[1],b0[0]:b1[0]]|=polygon2mask((b1[1]-b0[1],b1[0]-b0[0]),(q-b0)[:,::-1])
    d=nt.edt(~m)*res;yy,xx=np.mgrid[0:ny,0:nx];P=np.stack([xx*res+x0,yy*res+y0],-1);n=nt.fbm(P,1/1.7,4,seed=seed);w=nrm(np.array(wind,float));sh=map_coordinates(gaussian_filter(m.astype(np.float32),1.2/res),[yy-w[1]*1.4/res,xx-w[0]*1.4/res],order=1,mode='constant')
    z=depth*(np.exp(-(d/(reach*.35))**2)*(.55+.35*n)+sh*.9*np.exp(-d/reach));z[m]=depth*.6;return z.astype(np.float32)
def icicles(rng,a,b,step=.11,lmax=.55,rmax=.022,mb=None,skip=.25):
    """軒 a→b の氷柱列。長さは塊状ノイズで群れる。分散ガラス 'icicle' で描く"""
    mb=mb or MB(int(rng.integers(1<<30)));a=np.asarray(a,float);b=np.asarray(b,float);L=np.linalg.norm(b-a);n=max(1,int(L/step));ph=rng.uniform(0,99)
    for i in range(n):
        if rng.random()<skip: continue
        t=(i+rng.uniform(.1,.9))/n;g=nt.fbm(np.array([[t*L*1.3+ph,0]]),1.,3,seed=5)[0];l=lmax*np.clip(.45+.8*g,.08,1)*rng.uniform(.5,1);r=rmax*(l/lmax)**.5*rng.uniform(.7,1.2);p=a+(b-a)*t;k=7;z=np.linspace(0,1,k);rr=r*np.clip((1-z)**.75,.04,1)*(1+.16*np.sin(z*l*70+rng.uniform(0,6)));dx,dy=rng.normal(0,.012,2)*l
        mb.sweep(np.stack([p[0]+dx*z**2,p[1]+dy*z**2,p[2]-z*l],-1),[(np.cos(q),np.sin(q)) for q in np.linspace(0,2*np.pi,7,endpoint=False)],'snow',up=(1,0,0),scl=rr)
    return mb
