# 衣装：生成りのブラウス（ひだ寄せの襟ぐりと、風をはらむ袖）、藍の編み上げ胴着、矢車菊の青のスカート、ひなげし色の帯
from cloth import *;from multiprocessing import get_context
YAW=np.radians(-104)
def w2m(v):x,y,z=v;return np.array([x*np.cos(YAW)-z*np.sin(YAW),y,x*np.sin(YAW)+z*np.cos(YAW)])
WD=w2m(nrm(np.array([.90,0,-.44])))
Pb=B['P'][:13380];Vb=B['V'][:13380];Fb4=B['F'][B['G']=='body']
CS=part(B,B['G']=='body',1);SD=sdf(CS['P'],CS['F']);log('体の距離場',SD['D'].shape)
af=B['GW'][B['F']].mean(1);tor=(B['G']=='body')&(af[:,[7,8,11,12]].sum(1)<.02)&(af[:,4]<.3);TS=part(B,tor,1);TT=trimesh.Trimesh(TS['P'],TS['F'],process=False);TR=trimesh.Trimesh(TS['R'],TS['F'],process=False);TNP=normals(TS['P'],TS['F']);_fw=TS['W'][TS['F']].mean(1)[:,[6,10]].sum(1);TB_=np.where(_fw<.45)[0];TB=trimesh.Trimesh(TS['R'],TS['F'][TB_],process=False) # TB=腕を除いた胴
def cast(M,o,d):
    t=M.ray.intersects_first(o,d);loc=np.full((len(o),3),np.nan);bc=np.zeros((len(o),3));k=t>=0;tr=M.triangles[t[k]];n=np.cross(tr[:,1]-tr[:,0],tr[:,2]-tr[:,0]);s=np.einsum('ij,ij->i',tr[:,0]-o[k],n)/np.einsum('ij,ij->i',d[k],n);loc[k]=o[k]+d[k]*s[:,None];bc[k]=trimesh.triangles.points_to_barycentric(tr,loc[k]);return t,loc,bc
def ringat(y,n,off,cx=0.,cz=.045,yf=None):
    """安静の体の輪切り → 姿勢の体へ。θ=0 が正面、+x（本人の左）まわり"""
    a=np.arange(n)/n*2*np.pi;yy=y(a) if callable(y) else np.full(n,y);d=np.stack([np.sin(a),0*a,np.cos(a)],1);o=np.stack([np.full(n,cx),yy,np.full(n,cz)],1);
    def at(M,ids,tors):
        t,loc,bc=cast(M,o+d*.6,-d);ok=(t>=0)&((np.linalg.norm(loc-o,axis=1)>.085)|(np.abs(np.sin(a))<.6)) if tors else np.ones(n,bool);t=np.maximum(t,0);f=TS['F'][ids[t] if tors else t];Q=np.concatenate([np.einsum('ijk,ij->ik',A,bc) for A in(TS['P'][f],TNP[f],TS['W'][f])],1)
        if not ok.all():k=np.where(ok)[0];Q=np.stack([np.interp(np.arange(n),k,Q[k,c],period=n) for c in range(Q.shape[1])],1) # 腕の付け根の穴に抜けた所は両隣から補う
        return Q
    # 胸より下では、下ろした腕に当たらないよう胴だけを撃つ。上へ行くほど、腕を含む輪へなめらかに移る
    k=ss(1.232,1.305,yy)[:,None];Q=at(TB,TB_,True)*(1-k)+at(TR,None,False)*k if k.min()<1 else at(TR,None,False);P,N,W=Q[:,:3],nrm(Q[:,3:6]),Q[:,6:];return P+N*off,N,W
def smoothring(P,k):
    for _ in range(k):P=.5*P+.25*(np.roll(P,1,0)+np.roll(P,-1,0))
    return P
def jobs(f,args):
    with get_context('fork').Pool(min(4,len(args))) as p:return p.starmap(f,args)
# ---- 形の下ごしらえ ----
def mk_skirt():
    nu,nv=264,80;top,N,_=ringat(1.052,nu,.010);top=smoothring(top,4);r0=np.linalg.norm(np.diff(np.r_[top,top[:1]],axis=0),axis=1).sum();v=np.linspace(0,1,nv);Ls=1.075;C0,C1=r0*1.55,4.9;lu=(C0+(C1-C0)*v)/nu;lv=np.full(nv-1,Ls/(nv-1));a=np.arange(nu)/nu*2*np.pi;c=top.mean(0);X=[]
    for j in range(nv):
        t=v[j];R=.105+.50*t**.85;fo=(.004+.050*t)*np.cos(a*22+1.3*np.sin(a*3))*min(1,t*6);d=np.stack([np.sin(a),0*a,np.cos(a)],1);q=c*[1,0,1]+[0,c[1]-.98*Ls*t,0]+d*(R+fo)[:,None];q[:,1]+=(top[:,1]-c[1])*(1-t)**3;X.append(q*min(1,t*14)+top*(1-min(1,t*14)))
    X=np.array(X).reshape(-1,3);C,L,A_,T_=gridcloth(nu,nv,lu,lv,True,(0.,3e-6,3e-4));ar=np.repeat(lu*np.r_[lv[0]/2,lv[1:]*.5+lv[:-1]*.5,lv[-1]/2],nu);pin=np.arange(nu*2);X[nu:2*nu]=top+np.array([0,-lv[0]*.96,0])+N*.003
    return X,pin,C,L,A_,T_,ar,(nu,nv)
def armring(s,b,t,rad,n,zup):
    """腕の骨 b の途中 t に、腕を囲む輪"""
    p0,p1=R.pt(b+s),R.pt(b+s,True);ax=nrm(p1-p0);c=p0+(p1-p0)*t;x=nrm(zup-ax*(zup@ax));y=np.cross(ax,x);a=np.arange(n)/n*2*np.pi;return c+(x*np.cos(a)[:,None]+y*np.sin(a)[:,None])*rad,c,ax
def mk_sleeve(s):
    """袖：肩先の輪から前腕のカフスまで。長さも幅も余らせ、風と重さでたるませる"""
    nu,nv=132,58;S0=R.pt('upperarm01.'+s);E=R.pt('lowerarm01.'+s);Wr=R.pt('wrist.'+s);sg=1 if s=='L' else -1;up=np.array([0,1.,0]);key=[S0+nrm(E-S0)*.040,S0+(E-S0)*.5,E,E+(Wr-E)*.45,E+(Wr-E)*.885];from scipy.interpolate import CubicSpline;kk=np.r_[0,np.cumsum(np.linalg.norm(np.diff(key,axis=0),axis=1))];cs=CubicSpline(kk/kk[-1],key);v=np.linspace(0,1,nv);ax=nrm(cs(v,1));cen=cs(v);x=np.zeros_like(cen);x[0]=nrm(up-ax[0]*(up@ax[0]))
    for j in range(1,nv):q=x[j-1]-ax[j]*(x[j-1]@ax[j]);x[j]=nrm(q)
    y=np.cross(ax,x);a=np.arange(nu)/nu*2*np.pi;r=.056*(1-v)+.030*v+.018*np.sin(np.pi*v)**.8+.014*np.exp(-((v-.11)/.07)**2)+.030*np.exp(-((v-.80)/.15)**2);r[0]=.060;r[-1]=.029
    # 襟ぐり側は肩先から脇へ斜めに切る
    X=[];
    for j in range(nv):
        fo=(.010*np.sin(np.pi*v[j])+.002)*np.cos(a*17+.6*j*.1);X.append(cen[j]+(x[j]*np.cos(a)[:,None]+y[j]*np.sin(a)[:,None])*(r[j]+fo*(0<j<nv-1))[:,None])
    X=np.array(X);
    # 上端・下端を腕の面へ
    for j,o in((0,.0030),(nv-1,.0045)):
        for it in range(24):
            for i in range(nu):
                p=X[j,i];d=sd(SD['D'],SD['lo'],SD['h'],*p)-o;e=.004;g=np.array([sd(SD['D'],SD['lo'],SD['h'],p[0]+e,p[1],p[2])-sd(SD['D'],SD['lo'],SD['h'],p[0]-e,p[1],p[2]),sd(SD['D'],SD['lo'],SD['h'],p[0],p[1]+e,p[2])-sd(SD['D'],SD['lo'],SD['h'],p[0],p[1]-e,p[2]),sd(SD['D'],SD['lo'],SD['h'],p[0],p[1],p[2]+e)-sd(SD['D'],SD['lo'],SD['h'],p[0],p[1],p[2]-e)]);g=g-ax[j]*(g@ax[j]);l=np.linalg.norm(g);X[j,i]=p-(g/l*np.clip(d,-.006,.006) if l>1e-9 else 0)
        X[j]=smoothring(X[j],3)
    w=np.interp(v,[0,.06,.25,.50,.70,.84,.93,1],[.34,.38,.40,.41,.47,.50,.42,.24]);lu=w*1.0/nu;Ls=kk[-1]*1.13;lv=np.full(nv-1,Ls/(nv-1));C,L,A_,T_=gridcloth(nu,nv,lu,lv,True,(0.,3e-6,2.2e-4));ar=np.repeat(lu*np.r_[lv[0]/2,lv[1:]*.5+lv[:-1]*.5,lv[-1]/2],nu);pin=np.r_[np.arange(nu),np.arange(nu*(nv-1),nu*nv)];return X.reshape(-1,3),pin,C,L,A_,T_,ar,(nu,nv)
NECK=lambda a:1.318+.020*np.abs(np.sin(a))**2-.030*np.cos(a)-.010*np.cos(2*a)
CTOP=lambda a:1.226-.024*np.exp(-((np.abs(np.angle(np.exp(1j*a)))-1.70)/.62)**2)-.012*np.exp(-(np.angle(np.exp(1j*a))/.30)**2)
def fitring(P,ax,off,it=24,sm=2):
    """輪の各点を、軸に垂直な面の中で、体の面から off の所へ寄せる"""
    P=P.copy();o=np.broadcast_to(off,len(P));f=lambda p:sd(SD['D'],SD['lo'],SD['h'],*p);E=np.eye(3)*.004
    for _ in range(it):
        for i,p in enumerate(P):
            g=np.array([f(p+E[k])-f(p-E[k]) for k in range(3)]);g=g-ax*(g@ax);l=np.linalg.norm(g)
            if l>1e-9:P[i]=p-g/l*np.clip(f(p)-o[i],-.006,.006)
    return smoothring(P,sm)
def mk_chemise():
    """胸元のブラウス（動かない）：襟ぐりの絞りから放射するひだが、胸の上を渡って胴着の内側へ入る。
    胴着の縁より上で、もう胴着の厚みの内側に収める（食い込み防止）。胸の谷に落ちないよう、輪切りごとに凸包で布を張る。ひだは一本ずつ、襟から下へ・胴着から上へ伸びて途中で消える"""
    from scipy.ndimage import gaussian_filter1d as gf;nu,nv=480,56;rng=np.random.default_rng(21);a=np.arange(nu)/nu*2*np.pi;v=np.linspace(0,1,nv);yb=lambda a:CTOP(a)-.024;Q=[];NN=[]
    for t in v:
        p,N,_=ringat(NECK(a)*(1-t)+yb(a)*t,nu,0.);p=smoothring(p,6);c=p.mean(0);q=p[:,[0,2]]-c[[0,2]];th=np.linspace(0,2*np.pi,720,endpoint=False);D=np.stack([np.cos(th),np.sin(th)],1);h=(q@D.T).max(0);r=np.linalg.norm(q,axis=1);u=q/r[:,None];cs=u@D.T;R_=np.where(cs>.15,h[None]/np.maximum(cs,.15),9.).min(1);k=.62*ss(.05,.30,t)*(1-ss(.40,.80,t));rr=r+(R_-r)*k;p=p.copy();p[:,[0,2]]=c[[0,2]]+u*rr[:,None];Q.append(p);NN.append(N)
    Q=np.array(Q);Q=gf(Q,1.2,axis=0,mode='nearest');Q=gf(Q,2.,axis=1,mode='wrap');T1=np.roll(Q,-1,1)-np.roll(Q,1,1);T2=np.gradient(Q,axis=0);N=nrm(np.cross(T1,T2));N*=np.sign((N*np.array(NN)).sum((0,1)).sum());s_=np.linalg.norm(T1,axis=2)/2;L=np.cumsum(s_,1)-s_[:,:1];per=s_.sum(1);x=L/per[:,None] # x=輪に沿う割合
    h=np.zeros((nv,nu));V=v[:,None];wr=lambda d:(d+.5)%1-.5
    for n,A,w0,up in((104,.0030,.0040,0),(92,.0024,.0042,1)):
        for i in range(n):
            x0=(i+.5+rng.normal()*.28)/n;l=.22+.78*rng.random()**1.2;tt=1-V if up else V;dr=rng.normal()*.010;w=w0*(1+1.6*tt)*(.75+.6*rng.random());d=wr(x-x0-dr*tt)*per[:,None]/w;am=A*(.55+.9*rng.random())*ss(-.02,.05,tt)*(1-ss(l*.45,l,tt));h+=am*np.exp(-np.abs(d)**1.6)
    for i in range(30): # 大きくゆるい張り
        x0=rng.random();d=wr(x-x0-rng.normal()*.05*V)*per[:,None]/(.012+.012*rng.random());h+=.0032*rng.random()*np.exp(-d*d)*np.sin(np.pi*np.clip(V*1.05,0,1))**.7
    # 上げた腕の脇（θ≒±80°）から胸へ放射する引きじわ
    for sg in(1,-1):
        for i in range(7):
            x0=sg*(.222-.004*i);sl=-sg*(.020+.036*i);d=wr(x-x0-sl*(V-.16))*per[:,None]/(.0055+.0030*rng.random());h+=.0046*(.7+.6*rng.random())*np.exp(-d*d)*ss(.08,.24,V)*(1-ss(.50+.06*i,.86,V))
    h-=gf(h,26,axis=1,mode='wrap')*.75;bl=.0045+.0105*np.sin(np.pi*np.clip((V-.02)/.90,0,1))**.9*ss(0,.5,V)+.0025*np.exp(-((V-.66)/.13)**2);bl=bl*(1-ss(.46,.95,V))+.0030*ss(.46,.95,V);w=ss(.60,.80,V);to=(bl+h)*(1-w)+(.0032+np.clip(h,-.002,.0035)*.45)*w;X=Q+N*to[...,None];top,N0,_=ringat(NECK,nu,.0045);X[0]=smoothring(top,10);return X
def mk_tail(k):
    """帯の端：腰の後ろから風下へ"""
    nu,nv=7,64;w=.050;Ls=[.98,.80][k];p,N,_=ringat(1.058,64,.020);c=p[[36,40][k]];n=N[[36,40][k]];sd_=nrm(np.cross([0,1.,0],n));v=np.linspace(0,1,nv);X=[]
    for j in range(nv):X.append(c+n*(.02+.10*v[j])+np.array([0,-.55*Ls*v[j],0])+WD*(.8*Ls*v[j])+np.outer(np.linspace(-.5,.5,nu),np.array([sd_[0],0,sd_[2]])*w*(.45+.55*min(1,v[j]*8))+np.array([0,.35,0])*w*min(1,v[j]*5)))
    X=np.array(X).reshape(-1,3);lu=np.full(nv,w/(nu-1));lv=np.full(nv-1,Ls/(nv-1));C,L,A_,T_=gridcloth(nu,nv,lu,lv,False,(0.,1e-6,1.5e-4));return X,np.arange(nu*2),C,L,A_,T_,np.full(nu*nv,w*Ls/(nu*nv)),(nu,nv)
def do(name):
    if name=='skirt':X,pin,C,L,A_,T_,ar,sh=mk_skirt();ex=np.arange(len(X));O=simulate(X,pin,C,L,A_,T_,ar,SD,WD*2.35,1.,dens=.22,settle=7.,sub=12,thick=.012,off=.007,rep=.0085,ex=ex,cn=1.5)
    elif name.startswith('sleeve'):X,pin,C,L,A_,T_,ar,sh=mk_sleeve(name[-1]);O=simulate(X,pin,C,L,A_,T_,ar,SD,WD*2.5,1.,dens=.10,settle=5.,sub=12,off=.0045,rep=.005,cn=1.3)
    elif name=='chemise':X=mk_chemise();return name,X[None].astype(np.float32),X.astype(np.float32)
    else:X,pin,C,L,A_,T_,ar,sh=mk_tail(int(name[-1]));O=simulate(X,pin,C,L,A_,T_,ar,SD,WD*2.9,1.1,dens=.17,settle=5.,sub=12,off=.010,cn=1.4)
    return name,O.reshape(len(O),sh[1],sh[0],3).astype(np.float32),X.reshape(sh[1],sh[0],3)
if __name__=='__main__':
    names=['skirt','sleeveL','sleeveR','chemise','tail0','tail1'];cf='work/cloth.npz'
    if '--cloth' in sys.argv or not os.path.exists(cf):
        import time as _t;t_=_t.time();pick=[n for n in names if n in os.environ.get('CLOTH_ONLY',','.join(names)).split(',')];CL=dict(np.load(cf)) if len(pick)<len(names) else {};CL.update({n:o for n,o,_ in jobs(do,[(n,) for n in pick])});np.savez(cf,**CL);log('布の計算',round(_t.time()-t_,1),'秒')
    else:CL=dict(np.load(cf))
    for k,o in CL.items():log(k,o.shape,'範囲',o.min((0,1,2)).round(2),o.max((0,1,2)).round(2),'動き(cm)',round(float(np.linalg.norm(o-o.mean(0),axis=-1).mean()*100),2))
