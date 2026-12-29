"""肌・目・まつ毛・眉。安静座標で描き、三角形の重心座標で立ち姿へ写す"""
from human import *;import trimesh
class Surf:
    """肌の面へ落とす道具：安静座標で探し、姿勢・骨の重み・表情を同じ重心座標で写す"""
    def __init__(s,S):s.S=S;s.T=trimesh.Trimesh(S['R'],S['F'],process=False);s.NR=normals(S['R'],S['F']);s.NP=normals(S['P'],S['F'])
    def front(s,xy):
        xy=np.asarray(xy,float);o=np.c_[xy,np.full(len(xy),.4)];t=s.T.ray.intersects_first(o,np.tile([0,0,-1.],(len(o),1)));ok=t>=0;f=s.S['F'][np.maximum(t,0)];a,b,c=[s.S['R'][f[:,k]] for k in range(3)];d=(b[:,1]-c[:,1])*(a[:,0]-c[:,0])+(c[:,0]-b[:,0])*(a[:,1]-c[:,1]);d=np.where(np.abs(d)<1e-14,1e-14,d);u=((b[:,1]-c[:,1])*(xy[:,0]-c[:,0])+(c[:,0]-b[:,0])*(xy[:,1]-c[:,1]))/d;v=((c[:,1]-a[:,1])*(xy[:,0]-c[:,0])+(a[:,0]-c[:,0])*(xy[:,1]-c[:,1]))/d;return ok,f,np.stack([u,v,1-u-v],1)
    def near(s,p):
        from trimesh.proximity import closest_point;c,d,t=closest_point(s.T,p);f=s.S['F'][t];return f,np.clip(trimesh.triangles.points_to_barycentric(s.T.triangles[t],c),0,1),d
    def mix(s,A,f,b):return np.einsum('ijk,ij->ik',A[f],b)
    def frame(s,f,b):
        """安静→姿勢の回転（法線と接線から）"""
        def fr(P,N):n=nrm(s.mix(N,f,b));e=P[f[:,1]]-P[f[:,0]];x=nrm(e-n*(e*n).sum(1,keepdims=True));return np.stack([x,np.cross(n,x),n],-1)
        return fr(s.S['P'],s.NP)@np.swapaxes(fr(s.S['R'],s.NR),1,2)
class Fuzz:
    """細い毛：三角柱の筒。中心線・断面の向き・太さを頂点に持つ"""
    def __init__(s):s.c=[];s.o=[];s.t=[];s.w=[];s.k=[];s.f=[];s.W=[];s.m=[];s.n=0
    def add(s,L,r,kind,W,mo=None,sides=3):# L:(毛,点,3)  r:(毛,) 太さ  W:(毛,骨)
        n,m,_=L.shape;T=nrm(np.gradient(L,axis=1));A=nrm(np.cross(T,[.31,.85,.42]));Bt=np.cross(T,A);a=np.arange(sides)/sides*2*np.pi;O=A[:,:,None]*np.cos(a)[None,None,:,None]+Bt[:,:,None]*np.sin(a)[None,None,:,None];t=np.linspace(0,1,m);tp=np.sqrt(np.maximum(1-t**2.2,.02));rd=np.random.default_rng(len(s.c)+3).random(n)
        s.c.append(np.repeat(L[:,:,None],sides,2).reshape(-1,3));s.o.append(O.reshape(-1,3));s.t.append(np.repeat(T[:,:,None],sides,2).reshape(-1,3));w=np.repeat((r[:,None]*tp[None])[:,:,None],sides,2);s.w.append(w.ravel());s.k.append(np.stack([np.full(w.size,kind),np.repeat(np.tile(t,(n,1))[:,:,None],sides,2).ravel(),np.repeat(rd,m*sides)],1));s.W.append(np.repeat(W,m*sides,0));s.m.append(np.zeros((w.size,3)) if mo is None else np.repeat(mo.reshape(n,-1,3) if mo.ndim==3 else np.repeat(mo[:,None],m,1),sides,1).reshape(-1,3))
        g=grid(sides,m,True);s.f.append((g[None]+np.arange(n)[:,None,None]*m*sides).reshape(-1,3)+s.n);s.n+=w.size
    def done(s):c=lambda x:np.concatenate(x);return dict(P=c(s.c),O=c(s.o),T=c(s.t),w=c(s.w),k=c(s.k),W=c(s.W),M=c(s.m),F=c(s.f))
def brows(S,B,Z,rng):
    ex,ey=.0292,B['eyeR'][0][1];pts=np.array([[.0105,.0142],[.018,.0172],[.027,.0205],[.0365,.0226],[.0445,.0206],[.0535,.0150]])+[0,ey];from scipy.interpolate import CubicSpline;t=np.linspace(0,1,6);cs=CubicSpline(t,pts);ct=cs.derivative()
    for sg in(1,-1):
        n=430;u=rng.random(n)**.92*1.0;k=(u<.62)|(rng.random(n)>ss(.62,1.03,u)*.82);k&=(u>.10)|(rng.random(n)>.45);u=u[k];n=len(u);c=cs(u);T=nrm(ct(u));w=.0027*ss(-.10,.16,u)*(1-.80*ss(.45,1,u))+.00035;v=rng.random(n)+rng.random(n)-1;p=c+np.stack([-T[:,1],T[:,0]],1)*(v*w*1.25)[:,None];p[:,0]*=sg;ok,f,b=S.front(p);f,b,u,v,T=f[ok],b[ok],u[ok],v[ok],T[ok];n=len(u)
        p0=S.mix(S.S['P'],f,b);N=nrm(S.mix(S.NP,f,b));Q=S.frame(f,b);up=(1-ss(.02,.34,u))*1.25-ss(.5,1,u)*.25-v*.45;d=nrm(np.stack([T[:,0]*sg,T[:,1]+up,0*u],1))+rng.normal(0,.10,(n,3))*[1,1,0];d=np.einsum('nij,nj->ni',Q,d);d=nrm(d-N*(d*N).sum(1,keepdims=True));dn=np.einsum('nij,j->ni',Q,np.array([0,-1.,0]));L=(.0046+.0028*ss(0,.3,u)-.0034*ss(.62,1,u))*(.75+.4*rng.random(n));a=np.linspace(0,1,5)
        C=p0[:,None]+d[:,None]*(L[:,None]*a)[:,:,None]+N[:,None]*(.00012+.0006*np.sin(a*2.2))[None,:,None]+dn[:,None]*((L*.20*ss(.1,.5,u))[:,None]*a*a)[:,:,None];Z.add(C,.000078*(.8+.45*rng.random(n)),0,S.mix(S.S['W'],f,b),S.mix(S.S['M']['blink'],f,b)*.6)
def lashes(B,Z,rng):
    hq=B['R'].G['head'][0]
    for s,sg,ci in(('l',1,0),('r',-1,1)):
        c=B['eyeR'][ci]
        for w,upper in((1,False),(2,True)):
            i=np.unique(B['Fg'][f'helper-{s}-eyelashes-{w}']);p=B['V'][i];d=np.linalg.norm(p-c,axis=1);i=i[d<=np.median(d)];i=i[np.argsort(B['V'][i,0]*sg)];p=B['V'][i];keep=np.r_[True,np.diff(p[:,0]*sg)>.0009];i=i[keep];p=B['V'][i].copy();m=B['M']['blink'][i].copy()
            for _ in range(3 if upper else 12):
                for a in(p,m):a[1:-1]=.5*a[1:-1]+.25*(a[:-2]+a[2:])
            from scipy.interpolate import CubicSpline;l=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p,axis=0),axis=1))];l/=l[-1];cs=CubicSpline(l,p);cm=CubicSpline(l,m);NC=56 if upper else 17;L=[];MO=[];RW=[]
            for q in range(NC):
                uc=np.clip((q+.5+rng.normal()*.28)/NC,.05,.985);Lc=.60+.56*rng.random() if upper else .55+.6*rng.random();cc=rng.normal()*.18;fc=rng.normal()*.16;n=3+int(rng.random()*4) if upper else 1+int(rng.random()*2.4)
                for k in range(n):
                    u=np.clip(uc+((k/(n-1)-.5) if n>1 else 0)*.78/NC+rng.normal()*.06/NC,.05,.985);p0=cs(u);p0[1]+=(rng.random()-.5)*(.0005 if upper else .0003);o=nrm(p0-c);ln=(.0040+.0048*ss(.08,.84,u)-.0012*ss(.93,1,u) if upper else .0018+.0014*ss(.2,.8,u))*Lc*(.70+.38*rng.random());fan=(u-.40)*2.0+(uc-u)*7+fc;e=nrm(np.array([sg*fan+o[0]*.25,-.12 if upper else -.50,1.]));curl=1.05+.35*rng.random()+cc if upper else -.22+cc;x=p0+o*.0003;P=[];K=8
                    for j in range(K):P.append(x.copy());a=j/(K-1);e[1]+=curl/K*(1.1-.3*a);e=nrm(e);x=x+e*ln/(K-1)
                    P=np.array(P);md=np.tile(cm(u),(K,1));t=np.linspace(0,1,K)[:,None]
                    if upper:md=md+qrot(hq,np.concatenate([0*t,-t*ln*1.35,t*ln*.10],1))  # 閉じると下を向く
                    L.append(P);MO.append(md);RW.append(1 if upper else .7)
            L=np.array(L);H=B['R'].head['head'];Lp=qrot(hq,L.reshape(-1,3))+B['R'].G['head'][1];W=np.zeros((len(L),len(GROUP)));W[:,4]=1;Z.add(Lp.reshape(L.shape),np.array(RW)*.000066,1,W,np.array(MO))
def nails(S,B):
    """塗り分け：x 血色 y 爪 z 薄さ（光が透ける） w 関節のしわ"""
    R=B['R'];p=S['R'];n=normals(S['R'],S['F']);o=np.zeros((len(p),4));g=lambda d,r:np.exp(-(d/r)**2)
    for s in 'LR':
        a,b,c=R.head['finger2-1.'+s],R.head['finger5-1.'+s],R.tail['finger3-3.'+s];dd0=nrm(np.cross(b-a,c-a));dd0=-dd0 if dd0[1]<0 else dd0
        for f in range(1,6):
            j=[R.head[f'finger{f}-{k}.{s}'] for k in(1,2,3)]+[R.tail[f'finger{f}-3.{s}']];dt=np.linalg.norm(p-j[3],axis=1);o[:,0]=np.maximum(o[:,0],g(dt,.014)*.9)
            for q in j[:3]:o[:,0]=np.maximum(o[:,0],g(np.linalg.norm(p-q,axis=1),.011)*.55)
            for q0,q1 in((j[0],j[1]),(j[1],j[2]),(j[2],j[3])):
                v=q1-q0;t=np.clip(((p-q0)@v)/(v@v),0,1);o[:,2]=np.maximum(o[:,2],g(np.linalg.norm(p-q0-t[:,None]*v,axis=1),.012))
            d=nrm(j[3]-j[2]);dd=nrm(np.array([-.35 if s=='L' else .35,.55,.75])) if f==1 else dd0;dd=nrm(dd-d*(dd@d));e=p-j[3];al=-(e@d);sd=e+al[:,None]*d;lat=np.linalg.norm(sd-(sd@dd)[:,None]*dd,axis=1);k=(al>-.006)&(al<.0125)&(n@dd>.45)&(lat<.0065)&(dt<.03);o[k,1]=1
            for q,dq,kk in((j[1],nrm(j[2]-j[0]),1.),(j[2],nrm(j[3]-j[1]),.8)):
                e=p-q;al=e@dq;rad=np.linalg.norm(e-al[:,None]*dq,axis=1);h=(np.abs(al)<.012)&(rad<.0125);w=kk*(np.exp(-((al-.0014)/.0005)**2)+np.exp(-((al+.0014)/.0005)**2)+.8*np.exp(-(al/.0005)**2))*h;o[:,3]=np.maximum(o[:,3],w)
        ear=np.array([.076 if s=='L' else -.076,B['eyeR'][0][1]-.018,.012]);o[:,2]=np.maximum(o[:,2],np.exp(-(((p-ear)/[.012,.036,.026])**2).sum(1))*(np.abs(p[:,0])>.066))
    k=np.exp(-(((np.abs(p)-[.0125,B['noseR'][1]-.004,B['noseR'][2]-.016])/[.008,.008,.012])**2).sum(1));o[:,2]=np.maximum(o[:,2],k*.6);return o

def browmask(S,B):
    """眉の下地：毛の間に見える淡い影。安静座標の曲線からの遠さで決める"""
    from scipy.interpolate import CubicSpline;ey=B['eyeR'][0][1];pts=np.array([[.0105,.0142],[.018,.0172],[.027,.0205],[.0365,.0226],[.0445,.0206],[.0535,.0150]])+[0,ey];t=np.linspace(0,1,90);c=CubicSpline(np.linspace(0,1,6),pts)(t);w=.0030*ss(-.10,.16,t)*(1-.72*ss(.45,1,t))+.0005;p=S['R'];o=np.zeros(len(p));k=np.where((p[:,2]>.04)&(np.abs(p[:,1]-ey-.018)<.016))[0]
    d=np.linalg.norm(np.stack([np.abs(p[k,0]),p[k,1]],1)[:,None]-c[None],axis=2)/w[None];o[k]=(np.exp(-(d.min(1)/1.05)**2)*np.interp(d.argmin(1)/89,[0,.12,.7,1],[.45,.9,.9,.5]));return o
