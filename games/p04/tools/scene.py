#!/usr/bin/env python3
"""静物シーンの造形。座標は y が上、x が東、z が南（m）。
出力 work/scene.npz（部品の結合メッシュ＋ライトマップUV）と、焼き付け器への入力 work/scene.bin"""
import sys,os,json,time
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from geo import *
W=os.environ.get('P04_WORK','/tmp/claude-0/s/536156171213/scratchpad/work'); os.makedirs(W,exist_ok=True)
MAT={m['name']:m for m in json.load(open(os.path.dirname(os.path.abspath(__file__))+'/materials.json'))}; LY={k:v['id'] for k,v in MAT.items()}
T0=time.time()
PARTS=[]   # 部品の一覧
def add(p,region,**k):
    q=dict(p); ext=np.ptp(p['V'],axis=0).max();
    if ext<.30 and 'dens' not in k and not region.startswith('mv'): k['dens']=.6
    q['region']=region; q.setdefault('state',0); q.setdefault('dens',1.0); q.setdefault('two',0); q.setdefault('trans',0.0); q.update(k); PARTS.append(q); return q
# ================= 配置（実行側と共有） =================
O=np.array([0,-17.0]); FLOOR=0.6; RI,RO=4.6,5.1; WALLTOP=4.0; DOME_Y=4.25; DR=5.15
HILL=np.array([17.5,2.5]); GROT=np.array([-19.0,-5.5]); GAZ=np.array([-12.5,9.5]); GATE=np.array([0,17.0]); ARM=np.array([4.7,-2.6])
LAMPS=[(-4.6,5.4),(3.0,-8.9),(-2.5,-15.2),(6.6,3.4),(-18.6,-6.3),(-10.3,7.6),(2.0,14.4),(15.7,5.3)]
def dist(x,z,c): return np.hypot(x-c[0],z-c[1])
def seg_d(x,z,a,b):
    a=np.array(a,float);b=np.array(b,float);d=b-a; t=np.clip(((x-a[0])*d[0]+(z-a[1])*d[1])/(d@d),0,1); return np.hypot(x-a[0]-d[0]*t,z-a[1]-d[1]*t)
PATHS=[[(0,18),(0.35,13),(0,7.3)],[(0,-7.3),(0,-9.9)],[(-7,2.2),(-9.2,5.2),(-11.2,7.9)],[(-7.2,-1.6),(-11,-3.2),(-15.2,-4.9)],[(7.2,1.2),(10.5,2.6),(13.6,2.9),(16.2,3.4)]]
def path_d(x,z): return np.min([seg_d(x,z,p[i],p[i+1]) for p in PATHS for i in range(len(p)-1)],0)
def ground(x,z):
    x=np.asarray(x,float); z=np.asarray(z,float); r=np.hypot(x,z); P=np.stack([x,np.zeros_like(x),z],-1)
    h=0.55*fbm(P*0.075+3.1,3)+0.05*fbm(P*0.55,2)+0.35
    h=h*ss(7.6,14,r)                                         # 広場は平ら
    dh=dist(x,z,HILL); h=h+2.5*np.exp(-(np.maximum(dh-1.6,0)/4.4)**2)*ss(8,11.5,x)   # 丘
    k=1-ss(7.0,10.5,dist(x,z,O)); h=h*(1-k)+0.0*k; h=np.where(True,h,h)
    k=1-ss(3.0,5.6,dist(x,z,GAZ)); h=h*(1-k)+0.12*k
    k=1-ss(3.4,6.4,dist(x,z,GROT)); h=h*(1-k)+0.06*k
    pd=path_d(x,z); k=(1-ss(0.6,2.2,pd))*0.6; h=h*(1-k)+(h*0.82-0.02)*k
    a=np.arctan2(z,x); ed=29.2+1.6*perlin(np.stack([cos(a)*2.2,sin(a)*2.2,0*a],-1))+0.7*perlin(np.stack([cos(a)*7,sin(a)*7,0*a+4],-1))
    e=np.maximum(r-ed,0); h=h+0.35*np.exp(-((r-ed+1.2)/1.6)**2)*(0.5+perlin(P*0.4))      # 縁の盛り上がり
    rock=ridged(np.stack([x*0.35,r*0.5,z*0.35],-1),4)
    return h-e*(1.9+0.55*rock)-0.06*e*e
def gy(x,z): return float(ground(np.array([x]),np.array([z]))[0])
# ================= 地形 =================
def terrain():
    n=241; R=34.0; g=np.linspace(-R,R,n); X,Z=np.meshgrid(g,g,indexing='xy'); r=np.hypot(X,Z); H=ground(X,Z)+.024*(1-ss(7.75,8.0,r))   # 広場の石の目地：砂を上面近くまで詰める
    V=np.stack([X,H,Z],-1).reshape(-1,3); i=np.arange(n*n).reshape(n,n); a,b,c,d=i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]
    F=np.concatenate([np.stack([a,c,b],-1).reshape(-1,3),np.stack([a,d,c],-1).reshape(-1,3)])
    F=F[(r.ravel()[F].min(1)<R)]
    # 石畳・水盤・基壇の下は隠れるので穴をあける
    cen=V[F].mean(1); F=F[~((np.hypot(cen[:,0]-O[0],cen[:,2]-O[1])<5.0))]
    fn=fnorm(V,F); N=np.zeros_like(V); 
    for k in range(3): np.add.at(N,F[:,k],fn)
    N=nrm(N)
    x,z=V[:,0],V[:,2]; P=V*np.array([1,0,1]); pd=path_d(x,z); nz=fbm(P*0.9,3); slope=1-N[:,1]
    grav=(1-ss(0.55,1.25,pd+0.35*nz)); r1=np.hypot(x,z)
    cob=(1-ss(8.0,8.9,r1+0.35*nz))*ss(7.55,7.75,r1); grav=np.maximum(grav,1-ss(7.55,7.75,r1)); cob=np.maximum(cob,1-ss(6.4,7.3,dist(x,z,O)+0.3*nz)); cob=np.maximum(cob,1-ss(2.7,3.2,dist(x,z,GAZ)+0.25*nz))
    grav=np.maximum(grav,(1-ss(2.2,3.4,dist(x,z,GROT)+0.5*nz))*0.9); grav=np.maximum(grav,(1-ss(1.2,2.6,dist(x,z,HILL+np.array([-1.6,2.0]))+0.6*nz))*0.55)
    rock=np.maximum(ss(0.26,0.5,slope+0.1*nz),ss(28.2,30.0,r1+1.2*nz)); 
    w=np.stack([np.ones_like(x),grav,cob,rock],1); w[:,2]*=1-rock*0; w[:,1]*=1-w[:,2]; w[:,0]=np.clip(1-w[:,1]-w[:,2],0,1); w[:,:3]*=(1-rock)[:,None]; w/=w.sum(1,keepdims=True)
    cols=np.array([MAT[k]['mean'] for k in('meadow','gravel','cobble','rock')]); alb=w@cols
    u2=np.stack([(V[:,0]+R)/(2*R),(V[:,2]+R)/(2*R)],1)
    np.savez(W+'/terrain.npz',V=V,N=N,F=F,W=w,UV2=u2,alb=alb,R=R)
    print('terrain',len(V),len(F))
    return V,N,F,alb,u2
# ================= 石の共通 =================
def mortar(Q,Nn,w0,w1,hz,C=(.50,.47,.44)):
    """開口の輪郭 Q(xy) と外向き Nn に沿う目地の帯。w0..w1 の厚み、z=±hz。開口側と表裏の三面"""
    Q=np.asarray(Q,float);Nn=np.asarray(Nn,float); m=len(Q); a=Q+Nn*w0; b=Q+Nn*w1; L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(Q,axis=0),axis=1))]; P=[]
    for p0,z0,p1,z1,nn in((a,-hz,a,hz,np.c_[-Nn,np.zeros(m)]),(a,hz,b,hz,np.tile([0,0,1.],(m,1))),(a,-hz,b,-hz,np.tile([0,0,-1.],(m,1)))):
        V=np.r_[np.c_[p0,np.full(m,z0)],np.c_[p1,np.full(m,z1)]]; N=np.r_[nn,nn]; i=np.arange(m-1); F=np.r_[np.stack([i,i+1,i+m+1],1),np.stack([i,i+m+1,i+m],1)]; fl=(fnorm(V,F)*N[F].sum(1)).sum(1)<0; F[fl]=F[fl][:,::-1]
        P.append(part(V,F,N,np.c_[np.r_[L,L],np.r_[np.zeros(m),np.full(m,.3)]],C,LY['ashlar']))
    return merge(P)
def arch_path(r,ys,yb,ky=1.,n=25):
    t=np.linspace(0,pi,n); Q=np.stack([r*cos(t),ys+ky*r*sin(t)],1); Nn=nrm(np.stack([cos(t),sin(t)/ky],1)); return np.r_[[[r,yb]],Q,[[-r,yb]]],np.r_[[[1.,0]],Nn,[[-1.,0]]]
STONE=[(1.02,1.0,.97),(.90,.93,.98),(1.10,1.04,.96),(.96,.90,.84),(.84,.88,.95),(1.06,1.03,1.01)]
def stone(j=.09): return tint(STONE[rng.integers(len(STONE))],j,.02)
def ring_stone(r0,r1,a0,a1,y0,y1,b=.02,layer=LY['flag'],C=None,flat=.004,jit=.006):
    n=max(2,int(np.ceil((a1-a0)*r1/.45))+1); o=[(r1*sin(a),r1*cos(a)) for a in np.linspace(a0,a1,n)]; i=[(r0*sin(a),r0*cos(a)) for a in np.linspace(a1,a0,n)] if r0>.01 else [(0,0)]
    P=np.array(o+i); P=P+rng.uniform(-jit,jit,P.shape); return prism(P,y0,y1,b,layer,stone() if C is None else C,flat=flat)
# ================= 広場 =================
def plaza():
    r=1.72; k=0
    while r<7.7:
        w=[.52,.62,.46,.70,.56,.50,.66][k%7]; r1=r+w
        n=int(round(2*pi*(r+w/2)/(.62+.22*((k*5)%3)/2))); a=rng.uniform(0,1); ws=1+rng.uniform(-.22,.22,n); ws=np.r_[0,np.cumsum(ws)]/ws.sum()*2*pi+a
        for i in range(n):
            g=.012/ (r+w/2); y=.045+rng.uniform(-.010,.010); inl=1.8<r+w/2<4.6; y=.0530 if inl else y   # 方位の星をはめこむ輪は、石の上面を平らにそろえる
            add(ring_stone(r+.006,r1-.006,ws[i]+g,ws[i+1]-g,-.12,y,.018,flat=0. if inl else .004),'plaza')
        r=r1; k+=1
    # 真鍮の八方位の星：泉から八方へのびる光の筋。稜線のある真鍮を、暗い石の縁取りごと床にはめこむ
    for i in range(16): prism([(0,0),(1,0),(0,1)],0,.1,.002)   # 乱数の並びを保つ（ほかの石の並びを変えない）
    slate=(.34,.37,.47)
    def flat(P,y,C,layer,dens=.8):   # 平らな一枚（まん中の点から扇に張る）
        P=np.array(P,float); c=P.mean(0); V=np.c_[np.r_[P[:,0],c[0]],np.full(len(P)+1,y),np.r_[P[:,1],c[1]]]; n=len(P); F=np.array([[n,k,(k+1)%n] for k in range(n)]); F=F if fnorm(V,F)[0][1]>0 else F[:,::-1]; add(part(V,F,np.tile([0,1.,0],(n+1,1)),V[:,[0,2]],C,layer),'plaza',dens=dens)
    def band(q0,q1,y,C,layer):
        a=np.linspace(0,2*pi,145); V=np.concatenate([np.stack([k*sin(a),0*a+y,k*cos(a)],1) for k in(q0,q1)]); i=np.arange(144); F=np.r_[np.stack([i,i+145,i+146],1),np.stack([i,i+146,i+1],1)]; F=F if fnorm(V,F)[0][1]>0 else F[:,::-1]; add(part(V,F,np.tile([0,1.,0],(290,1)),V[:,[0,2]],C,layer),'plaza',dens=.8)
    for q in(2.52,3.98): band(q-.045,q+.085,.0550,slate,LY['flag']); band(q,q+.040,.0582,(1,.97,.90),LY['brass'])   # 星を結ぶ輪
    for i in range(8):
        a=i*pi/4; d=np.array([sin(a),cos(a)]); q=np.array([d[1],-d[0]]); r0,rm,r1,w,hh=(1.69,2.18,3.90,.185,.0205) if i%2==0 else (1.69,2.06,3.20,.125,.0165); y=.0588
        at=lambda r,t: d*r+q*t; m=.045; flat([at(r0,-w*.45-m),at(rm,-w-m),at(r1+m*4.2,0),at(rm,w+m),at(r0,w*.45+m)],.0566,slate,LY['flag'])
        P=[at(r0,-w*.45),at(rm,-w),at(r1,0),at(rm,w),at(r0,w*.45)]; T=np.array([[p[0],y,p[1]] for p in P]); B=T-[0,.012,0]; c=np.array([*at(rm,0)]); c=np.array([c[0],y+hh,c[1]]); e=np.array([*at(r0,0)]); e=np.array([e[0],y+hh*.75,e[1]])
        tri=[[T[0],T[1],e],[T[1],c,e],[T[1],T[2],c],[T[2],T[3],c],[T[3],e,c],[T[3],T[4],e]]
        for k in range(4): tri+=[[T[k],B[k],B[k+1]],[T[k],B[k+1],T[k+1]]]
        V=np.array(tri).reshape(-1,3); F=np.arange(len(V)).reshape(-1,3); up=np.r_[np.tile([0,1.,0],(6,1)),np.repeat([[*(at(1,s*.5)-at(1,0)),] for s in(-1,-1,1,1)],2,0)[:,[0,0,1]]*[1,0,1]] ; fn=fnorm(V,F); bad=(fn*up).sum(1)<0; F[bad]=F[bad][:,::-1]; fn=nrm(fnorm(V,F)); N=np.zeros_like(V); N[F.ravel()]=np.repeat(fn,3,0)
        add(part(V,F,N,V[:,[0,2]]+V[:,[1,1]],(1,.97,.90),LY['brass']),'plaza',dens=1.2)
    # 泉の水盤
    add(lathe([(1.70,-.05),(1.70,.10),(1.62,.13),(1.56,.16),(1.53,.34),(1.56,.38),(1.62,.41),(1.64,.45),(1.62,.49),(1.56,.505),(1.34,.505),(1.30,.49),(1.29,.45),(1.28,.10),(1.0,.05),(0.0,.05)],72,LY['flag'],(1.08,1.06,1.03),crease=32),'plaza',dens=1.3)
    for i in range(24):   # 縁石のつなぎ目
        a=i*2*pi/24; add(xf(box((.018,.014,.30),.004,LY['flag'],(.5,.5,.52)),ry(a),(sin(a)*1.45,.502,cos(a)*1.45)),'plaza',dens=.5)
    # 泉の中の小さな島（星の木が芽吹く土）
    v,f=ico(3); d=1+.10*fbm(v*2.1,3); v=v*d[:,None]*np.array([.42,.30,.42]); add(part(v+np.array([0,.28,0]),f,None,None,(.9,.92,.9),LY['rock'],crease=60),'plaza',tri=1)
    # 天球儀の石台
    A=(ARM[0],.04,ARM[1]); add(xf(lathe([(.62,0),(.62,.12),(.56,.15),(.52,.18),(.50,.24),(.36,.32),(.33,.40),(.33,.72),(.37,.78),(.46,.82),(.48,.86),(.48,.92),(.45,.945),(0,.945)],40,LY['ashlar'],(1.04,1.02,1.0)),None,A),'plaza',dens=1.4)
def flagpath(poly,wid,n0,region,seed):
    r=np.random.default_rng(seed); pts=np.array(poly,float); L=np.r_[0,np.cumsum(np.hypot(*np.diff(pts,axis=0).T))]; total=L[-1]; s=.2
    while s<total:
        c=np.array([np.interp(s,L,pts[:,0]),np.interp(s,L,pts[:,1])]); c2=np.array([np.interp(min(s+.1,total),L,pts[:,0]),np.interp(min(s+.1,total),L,pts[:,1])]); t=nrm(c2-c+1e-6); q=np.array([t[1],-t[0]])
        m=r.integers(1,3) if wid<1.1 else r.integers(2,4); ws=1+r.uniform(-.3,.3,m); ws=np.r_[0,np.cumsum(ws)]/ws.sum()*wid-wid/2; dl=r.uniform(.42,.66)
        for i in range(m):
            cc=c+q*(ws[i]+ws[i+1])/2+t*r.uniform(-.05,.05); k=r.integers(5,8); an=np.sort(np.linspace(0,2*pi,k,endpoint=False)+r.uniform(-.25,.25,k)); hw=(ws[i+1]-ws[i])/2-.035; hl=dl/2-.02
            pp=np.stack([np.sign(cos(an))*np.abs(cos(an))**.55*hw,np.sign(sin(an))*np.abs(sin(an))**.55*hl],1); pw=cc+pp[:,:1]*q+pp[:,1:]*t; y=gy(*cc)
            p=prism(pw-cc,-.10,.024+r.uniform(-.007,.007),.014,LY['flag'],stone(),flat=.006); e=.12; nx=(gy(cc[0]+e,cc[1])-gy(cc[0]-e,cc[1]))/(2*e); nzz=(gy(cc[0],cc[1]+e)-gy(cc[0],cc[1]-e))/(2*e)
            p=xf(p,None,(cc[0],y,cc[1])); p['V'][:,1]+=nx*(p['V'][:,0]-cc[0])+nzz*(p['V'][:,2]-cc[1]); add(p,region)
        s+=dl
# ================= 天文台 =================
DOOR=dict(a=0.0,w=1.8,h=1.72,sill=0.0); WINS=[dict(a=1.02,w=1.2,h=1.15,sill=.95),dict(a=-1.02,w=1.2,h=1.15,sill=.95),dict(a=2.72,w=1.0,h=1.1,sill=1.05),dict(a=-2.72,w=1.0,h=1.1,sill=1.05)]
OPEN=[DOOR]+WINS
def halfw(o,y,grow=0):   # 床からの高さ y での開口の半幅（上は半円アーチ）
    r=o['w']/2+grow; y0=o['sill']; y1=o['sill']+o['h']
    if y<y0-grow: return 0
    if y<=y1: return r
    d=y-y1; return float(np.sqrt(max(r*r-d*d,0)))
def obs():
    c=(O[0],0,O[1]); at=lambda p,**k: add(xf(p,None,(O[0],0,O[1])),k.pop('region','obs_ext'),**k)
    # 基壇と段
    at(lathe([(6.5,-.4),(6.5,.42),(6.46,.46),(6.52,.47),(6.55,.50),(6.55,.56),(6.52,.59),(6.48,.60),(5.0,.60)],96,LY['flag'],(1.02,1.0,.98)),dens=.9)
    n=44
    for i in range(n):
        a0,a1=2*pi*i/n+.004,2*pi*(i+1)/n-.004; at(ring_stone(5.12,5.80,a0,a1,.5,.615+rng.uniform(-.004,.004),.012)); 
    for i in range(52):
        a0,a1=2*pi*i/52+.004,2*pi*(i+1)/52-.004; at(ring_stone(5.82,6.60,a0,a1,.5,.62+rng.uniform(-.004,.004),.018))
    for s in range(4):
        w=2.9+.5*s; z=-10.32+.34*s; y=.60-.15*(s+1)+.15*0
        x=-w/2
        while x<w/2-.01:
            l=min(rng.uniform(.7,1.05),w/2-x); l=w/2-x if w/2-x-l<.4 else l
            add(xf(box((l-.008,.17,.40),.018,LY['flag'],stone()),None,(x+l/2,y-.02+rng.uniform(-.004,.004)-.02,z)),'obs_ext'); x+=l
    for sx in(-1,1):   # 段の両脇の袖石と鉢
        add(xf(box((.42,.62,1.5),.03,LY['ashlar'],stone()),None,(sx*2.42,.30,-9.95)),'obs_ext'); add(xf(box((.52,.10,1.6),.02,LY['flag'],stone()),None,(sx*2.42,.655,-9.95)),'obs_ext')
    # 芯の壁（目地の色）と室内のしっくい：開口に合わせて格子を割る
    def shell(R,y0,y1,layer,C,out,region,g,dens=1):
        A1=1.86; A0=A1-2*pi; aa=set(np.round(np.linspace(A0,A1,97),6))      # はじまりとおわりは書棚の裏
        op=[dict(o,a=A0+(o['a']-A0)%(2*pi)) for o in OPEN]
        for o in op:
            for t in np.linspace(-1,1,13): aa.add(round(o['a']+t*(o['w']/2+g)/R,6))
        aa=np.array(sorted(aa)); col=[]
        for i in range(len(aa)-1):
            spans=[(y0,y0,y1,y1)]
            for o in op:
                d0,d1=abs(aa[i]-o['a'])*R,abs(aa[i+1]-o['a'])*R; r=o['w']/2+g
                if max(d0,d1)<=r+1e-4:
                    top=FLOOR+o['sill']+o['h']; t0=top+np.sqrt(max(r*r-d0*d0,0)); t1=top+np.sqrt(max(r*r-d1*d1,0)); q=FLOOR+o['sill']-g; spans=[(t0,t1,y1,y1)]+([(y0,y0,q,q)] if q>y0+.02 else [])
            col.append(spans)
        # 縦の辺ごとに、両どなりの使う高さをまとめる（すき間のないつながり）
        base=np.linspace(y0,y1,9); E=[]
        for i in range(len(aa)):
            y=[]
            for c_,e in((i-1,1),(i,0)):
                if 0<=c_<len(col): y+=[v for sp in col[c_] for v in(sp[0+e],sp[2+e])]
            y=sorted(y); E.append(np.array([v for k,v in enumerate(y) if k==0 or v-y[k-1]>1e-6]))
        V=[];F=[];UV=[]; ix={}
        def vid(i,y):
            k=(i,round(float(y),5))
            if k not in ix: ix[k]=len(V); a=aa[i]; V.append([R*sin(a),y,R*cos(a)]); UV.append([a*R,y])
            return ix[k]
        for i,spans in enumerate(col):
            for p0,p1,u0,u1 in spans:
                def side(k,p,u): q=np.unique(np.round(np.r_[E[k],base],5)); q=q[(q>p+1e-4)&(q<u-1e-4)]; q=[v for v in q if min(abs(E[k]-v))<2e-5 or min(abs(E[k]-v))>.05]; return [vid(i if k==i else i+1,y) for y in [p,*q,u]],[p,*q,u]
                l,ly=side(i,p0,u0); h,hy=side(i+1,p1,u1); m=n=0; fl=lambda v,a,b:(v-a)/max(b-a,1e-6)
                while m<len(l)-1 or n<len(h)-1:
                    if n==len(h)-1 or (m<len(l)-1 and fl(ly[m+1],p0,u0)<=fl(hy[n+1],p1,u1)): f=[l[m],h[n],l[m+1]]; m+=1
                    else: f=[l[m],h[n],h[n+1]]; n+=1
                    if len(set(f))==3: F.append(f if out else f[::-1])
        V=np.array(V);F=np.array(F); N=nrm(V*np.array([1,0,1]))*(1 if out else -1); V+=np.array([O[0],0,O[1]]); add(part(V,F,N,UV,C,layer),region,dens=dens)
    shell(RO-.045,.55,WALLTOP,LY['ashlar'],(.50,.47,.44),True,'obs_ext',.05)
    shell(RI,FLOOR,WALLTOP+.25,LY['plaster'],(1.0,.97,.92),False,'obs_int',.0,1.25)
    # 切石を一個ずつ
    ch=.34; y=FLOOR+.02; k=0
    while y<WALLTOP-.05:
        h=ch*(1+[0,.06,-.05,.03][k%4]); y1=min(y+h,WALLTOP); ym=(y+y1)/2-FLOOR
        cuts=[]
        for o in OPEN:
            w=max(halfw(o,yy,.17) for yy in np.linspace(y-FLOOR,y1-FLOOR,5)); 
            if w>0: cuts.append((o['a']-w/RO,o['a']+w/RO))
        a=-pi+(k%2)*.055; end=a+2*pi
        cuts=sorted([(c0+2*pi*m,c1+2*pi*m) for c0,c1 in cuts for m in(-1,0,1)])
        while a<end-1e-3:
            inside=[c for c in cuts if c[0]-1e-6<=a<c[1]-1e-6]
            if inside: a=inside[0][1]; continue
            b=a+rng.uniform(.42,.74)/RO; nx=[c[0] for c in cuts if a<c[0]<b+.02]
            if nx: b=nx[0]
            if end-b<.05: b=end
            if (b-a)*RO>.06:
                # 正面だけの面取り石
                bb=.014; g=.006; dp=RO+rng.uniform(-.004,.010); A=np.linspace(a+g/RO,b-g/RO,4); V=[];N=[];UV=[]; off=rng.uniform(0,6,2); a_in=np.clip(A,A[0]+bb/RO,A[-1]-bb/RO)
                yl,yh=y+g,y1-g
                def put(an,yy,r,n): V.append([r*sin(an),yy,r*cos(an)]); N.append(n); UV.append([an*RO+off[0],yy+off[1]])
                bul=lambda i:.006*sin(pi*i/3)
                for yy in(yl+bb,yh-bb):
                    for i in range(4): put(a_in[i],yy,dp+bul(i),[sin(a_in[i]),0,cos(a_in[i])])
                F=[]
                for i in range(3): F+=[[i,i+1,i+5],[i,i+5,i+4]]
                # 縁
                ring=[(0,0,-1),(1,0,-1),(2,0,-1),(3,0,-1),(3,1,0),(7,2,0),(7,3,1),(6,3,1),(5,3,1),(4,3,1),(4,4,2),(0,5,2)]
                def edge(idx,an,yy,no):   # 外側の縁の頂点
                    b0=len(V); put(an,yy,dp-bb,no); put(an,yy,RO-.05,no); return b0
                lo=[edge(i,A[i],yl,[0,-1,0]) for i in range(4)]; hi=[edge(i+4,A[i],yh,[0,1,0]) for i in range(4)]
                for i in range(3):
                    F+=[[i,lo[i],lo[i+1]],[i,lo[i+1],i+1],[lo[i],lo[i]+1,lo[i+1]+1],[lo[i],lo[i+1]+1,lo[i+1]]]
                    F+=[[i+4,hi[i+1],hi[i]],[i+4,i+5,hi[i+1]],[hi[i],hi[i+1]+1,hi[i]+1],[hi[i],hi[i+1],hi[i+1]+1]]
                for s,i0 in((-1,0),(1,3)):
                    no=[s*cos(A[i0]),0,-s*sin(A[i0])]; l=edge(0,A[i0],yl,no); u=edge(0,A[i0],yh,no)
                    q=[[i0,u,l],[i0,i0+4,u],[l,u,u+1],[l,u+1,l+1]]; F+=q if s<0 else [t[::-1] for t in q]
                V=np.array(V)+np.array([O[0],0,O[1]]); add(part(V,F,N,UV,stone(.10),LY['ashlar']),'obs_ext')
            a=b
        y=y1; k+=1
    # 開口の迫石・だき石（内外を貫く）
    for oi,o in enumerate(OPEN):
        r=o['w']/2; th=.19; yb=FLOOR+o['sill']; ys=yb+o['h']; R3=ry(o['a']); 
        def seat(p,reg='obs_ext',**k): add(xf(xf(p,None,(0,0,0)),R3,(O[0],0,O[1])),reg,**k)
        depth=RO+.05-(RI-.03); zc=(RO+.05+RI-.03)/2
        nv=9 if r>.6 else 7
        for i in range(nv):
            a0,a1=pi*i/nv+.012,pi*(i+1)/nv-.012; pr=[(r*cos(a0),r*sin(a0)),((r+th)*cos(a0),(r+th)*sin(a0)),((r+th)*cos((a0+a1)/2),(r+th)*sin((a0+a1)/2)),((r+th)*cos(a1),(r+th)*sin(a1)),(r*cos(a1),r*sin(a1)),(r*cos((a0+a1)/2),r*sin((a0+a1)/2))]
            p=prism(pr,-depth/2,depth/2+(.02 if i==nv//2 else 0),.015,LY['ashlar'],tint((1.12,1.08,1.02),.06),bottom=True); 
            V=p['V'].copy();N=p['N'].copy(); p['V']=np.stack([V[:,0],V[:,2],V[:,1]],1); p['N']=np.stack([N[:,0],N[:,2],N[:,1]],1); p['F']=p['F'][:,::-1]; seat(xf(p,None,(0,ys,zc)))
        hh=o['h']; m=max(2,int(round(hh/.36)))
        for sx in(-1,1):
            for j in range(m):
                w=th if j%2 else th+.07; seat(xf(box((w,hh/m-.008,depth),.014,LY['ashlar'],tint((1.12,1.08,1.02),.06)),None,(sx*(r+w/2),yb+(j+.5)*hh/m,zc)))
        seat(xf(mortar(*arch_path(r,ys,yb),.016,th-.012,depth/2-.022),None,(0,0,zc)),dens=.5)
        if o['sill']>0:
            seat(xf(box((o['w']+.34,.11,depth+.12),.02,LY['flag'],stone()),None,(0,yb-.055,zc+.02)))
            # 窓枠と桟（木）
            zf=RO-.17
            for x0 in(-r+.03,0,r-.03): seat(xf(box((.05,hh+(.86*r if x0==0 else .12),.055),.008,LY['oak'],(.8,.75,.7),1),None,(x0,yb+(hh+(.86*r if x0==0 else .12))/2,zf)),'obs_ext')
            for yy in(.03,hh*.5,hh): seat(xf(box((o['w'],.045,.05),.008,LY['oak'],(.8,.75,.7),0),None,(0,yb+yy,zf)),'obs_ext')
            a=np.linspace(0,pi,15); seat(tube(np.stack([(r-.03)*cos(a),ys+(r-.03)*sin(a),0*a+zf],1),.030,6,LY['oak'],(.8,.75,.7)),'obs_ext')
        else:
            seat(xf(box((o['w']+.1,.05,depth+.25),.012,LY['flag'],stone()),None,(0,FLOOR+.012,zc)))
            # 開いたままの扉（木の板、真鍮の帯）
            for sx in(-1,1):
                for b in range(4):
                    bw=r/4; hd=hh+np.sqrt(max(r*r-((b+.5)*bw)**2,0))-.06; q=xf(box((bw-.006,hd,.055),.008,LY['oak'],tint((.72,.66,.62),.08),1),None,(-(r-(b+.5)*bw)+r/2-r/2,hd/2,0)); q=xf(q,None,(0,0,0)); 
                    q=xf(q,ry(sx*(pi/2+.42)*1.0) if sx>0 else ry(-(pi/2+.42)),None)
                    seat(xf(q,None,(sx*(r+.02),FLOOR+.03,RI-.02)),'obs_int') if False else None
    # 床
    v=[];nR=40; add(xf(lathe([(4.62,FLOOR-.02),(4.62,FLOOR+.004),(0,FLOOR+.004)],80,LY['floor'],(1,1,1)),None,(O[0],0,O[1])),'obs_int',dens=1.2); PARTS[-1]['UV']=PARTS[-1]['V'][:,[0,2]]
    at(lathe([(4.60,FLOOR),(4.52,FLOOR+.0),(4.52,FLOOR+.16),(4.545,FLOOR+.19),(4.60,FLOOR+.20)][::-1],96,LY['oak'],(.8,.75,.72)),region='obs_int') if False else None
    # 幅木：扉だけ切る
    a=np.linspace(.26,2*pi-.26,90); prof=[(4.52,.0),(4.52,.15),(4.55,.185),(4.60,.19)]
    V=[];UV=[]
    for r_,y_ in prof: V.append(np.stack([r_*sin(a),np.full(90,FLOOR+y_),r_*cos(a)],1)); UV.append(np.stack([a*4.5,np.full(90,y_)],1))
    F=[]
    for j in range(3): b=j*90+np.arange(89); F.append(np.stack([b,b+91,b+1,b,b+90,b+91],1).reshape(-1,3))
    add(xf(part(np.concatenate(V),np.concatenate(F),None,np.concatenate(UV),(.7,.65,.6),LY['oak']),None,(O[0],0,O[1])),'obs_int')
    # 軒蛇腹と歯飾り
    at(lathe([(RO+.01,3.72),(RO+.06,3.74),(RO+.06,3.80),(RO+.10,3.82),(RO+.12,3.97),(RO+.20,4.00),(RO+.26,4.06),(RO+.27,4.13),(RO+.24,4.17),(RO+.12,4.19),(RO-.1,4.20)],112,LY['ashlar'],(1.08,1.05,1.0)))
    for i in range(72): a=i*2*pi/72; at(xf(box((.17,.11,.10),.01,LY['ashlar'],tint((1.05,1.03,1.0),.05)),ry(a),((RO+.13)*sin(a),3.895,(RO+.13)*cos(a))),dens=.7)
    at(lathe([(RO+.06,.60),(RO+.06,.80),(RO+.03,.84),(RO,.86)],112,LY['ashlar'],(.94,.94,.96))) if False else None
    dome(); interior()
SLW=.78; SLB=-.55  # 開口の半幅と、天頂を越える量
def dome():
    c=np.array([O[0],DOME_Y,O[1]])
    def capshell(R,out,layer,C,region,uvmode,dens=1,seam=False):
        nu,nv=144,26; V=[];UV=[];F=[]
        for j in range(nv+1):
            t=(pi/2)*j/nv
            for i in range(nu+1): p=2*pi*i/nu; V.append([R*cos(t)*sin(p),R*sin(t),R*cos(t)*cos(p)]); UV.append([p,t])
        for j in range(nv):
            for i in range(nu): a=j*(nu+1)+i; F+=[[a,a+1,a+nu+2],[a,a+nu+2,a+nu+1]]
        import bpy,bmesh
        V=np.array(V);F=np.array(F); bm=bmesh.new(); vs=[bm.verts.new(v) for v in V]; bm.verts.ensure_lookup_table()
        for f in F:
            if len({tuple(np.round(V[i],6)) for i in f})==3: bm.faces.new([vs[i] for i in f])
        bmesh.ops.remove_doubles(bm,verts=bm.verts[:],dist=1e-5)
        for co,no in(((SLW,0,0),(1,0,0)),((-SLW,0,0),(1,0,0)),((0,0,SLB),(0,0,1)),((0,.12,0),(0,1,0))): bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=co,plane_no=no,dist=1e-5)
        dl=[f for f in bm.faces if abs(f.calc_center_median().x)<SLW and f.calc_center_median().z>SLB and f.calc_center_median().y>.12]; bmesh.ops.delete(bm,geom=dl,context='FACES')
        bmesh.ops.triangulate(bm,faces=bm.faces[:]); bm.verts.ensure_lookup_table(); bm.verts.index_update(); V=np.array([v.co[:] for v in bm.verts]); F=np.array([[v.index for v in f.verts] for f in bm.faces]); bm.free()
        N=nrm(V)
        cen=V[F].mean(1); fl=((fnorm(V,F)*cen).sum(1)<0); F[fl]=F[fl][:,::-1]
        if not out: F=F[:,::-1]; N=-N
        # uv は面ごと（舟形の境で割る）
        V2=V[F.ravel()]; N2=N[F.ravel()]; cen=V[F].mean(1); phi=np.arctan2(V2[:,0],V2[:,2]); pc=np.repeat(np.arctan2(cen[:,0],cen[:,2]),3); phi=pc+(phi-pc+pi)%(2*pi)-pi; th=np.arcsin(np.clip(V2[:,1]/R,-1,1)); near=np.hypot(V2[:,0],V2[:,2])<1e-3; phi[near]=pc[near]
        if uvmode=='gore':
            G=12; w=2*pi/G; k=np.floor(pc/w+.5); d=np.abs(phi-k*w); u=np.clip(d/(w/2),0,1)*cos(th); u=np.minimum(u,cos(th)); u=.004+.488*np.clip(u,0,1); u+=np.where(k.astype(int)%2==0,0,.5); v=1-np.clip(th/1.38,0,.998); v=1-v; UV2=np.stack([u,v],1)
        else: UV2=np.stack([phi*R*.8,th*R],1)
        add(xf(part(V2,np.arange(len(V2)).reshape(-1,3),N2,UV2,C,layer),None,c),region,dens=dens)
    capshell(DR,True,LY['copper'],(1,1,1),'obs_ext','m',.7); capshell(DR-.14,False,LY['dome'],(1,1,1),'obs_int','gore',.8)
    ok=lambda P:not(abs(P[0])<SLW+.03 and P[2]>SLB-.03)
    for i in range(28):   # 立ちはぜ
        p=2*pi*(i+.5)/28; run=[]
        for t in np.linspace(.02,pi/2-.10,22):
            P=np.array([DR*cos(t)*sin(p),DR*sin(t),DR*cos(t)*cos(p)])
            if ok(P): run.append(P*1.004)
            else: break
        if len(run)>2: add(xf(tube(run,.022,5,LY['copper'],(.92,.95,.95)),None,c),'obs_ext',dens=.6)
    for t in(.42,.86):
        run=[];th=np.linspace(0,2*pi,121)
        for p in th:
            P=np.array([DR*cos(t)*sin(p),DR*sin(t),DR*cos(t)*cos(p)]); 
            if ok(P): run.append(P*1.004)
            elif len(run)>2: add(xf(tube(run,.018,5,LY['copper'],(.92,.95,.95)),None,c),'obs_ext',dens=.6); run=[]
            else: run=[]
        if len(run)>2: add(xf(tube(run,.018,5,LY['copper'],(.92,.95,.95)),None,c),'obs_ext',dens=.6)
    add(xf(lathe([(DR+.02,-.10),(DR+.06,-.08),(DR+.06,.10),(DR+.03,.13),(DR-.02,.14)],112,LY['copper'],(.85,.86,.85)),None,c),'obs_ext')
    add(xf(lathe([(DR-.14,.13),(DR-.20,.12),(DR-.20,-.04),(DR-.12,-.06),(DR-.02,-.06)],96,LY['oak'],(.75,.7,.66)),None,c),'obs_int')
    # 開口の縁の枠（弧）と、扉を滑らせる横の軌条
    for sx in(-1,1):
        R=np.sqrt(DR**2-SLW**2); t=np.linspace(.03,pi/2+.12,26); P=np.stack([np.full(26,sx*(SLW+.02)),R*sin(t),R*cos(t)],1); add(xf(tube(P*1.006,.05,6,LY['copper'],(.8,.82,.82)),None,c),'obs_ext'); P2=P*.968; P2[:,0]=sx*(SLW+.01); add(xf(tube(P2,.045,6,LY['oak'],(.75,.7,.66)),None,c),'obs_int')
    for sx in(-1,1):     # 側板
        G=[]
        for q in(DR-.17,DR+.035): R=np.sqrt(q*q-SLW**2); t=np.linspace(np.arcsin(.10/R),pi-np.arccos(-SLB/R),30); G.append(np.stack([np.full(30,sx*SLW),R*sin(t),R*cos(t)],1))
        V=np.r_[G[0],G[1]]; i=np.arange(29); F=np.r_[np.stack([i,i+1,i+31],1),np.stack([i,i+31,i+30],1)]; N=np.tile([-sx,0,0.],(60,1)); 
        if (fnorm(V,F)*N[F].sum(1)).sum()<0: F=F[:,::-1]
        u=np.linspace(0,DR*1.8,30); add(xf(part(V,F,N,np.r_[np.c_[u,0*u],np.c_[u,0*u+.2]],(.62,.58,.55),LY['oak']),None,c),'obs_int',dens=.8)
    x=np.linspace(-SLW,SLW,9); V=np.concatenate([np.stack([x,np.sqrt(q*q-SLB**2-x*x),0*x+SLB],1) for q in(DR-.17,DR+.035)]); i=np.arange(8); F=np.r_[np.stack([i,i+1,i+10],1),np.stack([i,i+10,i+9],1)]; N=np.tile([0,0,1.],(18,1)); F=F[:,::-1] if (fnorm(V,F)*N[F].sum(1)).sum()<0 else F
    add(xf(part(V,F,N,V[:,:2]-[0,5],(.62,.58,.55),LY['oak']),None,c),'obs_int',dens=.8)
    yb=np.sqrt(DR**2-SLB**2); add(xf(tube([[-2.0,yb+.06,SLB-.04],[2.0,yb+.06,SLB-.04]],.04,6,LY['copper'],(.8,.82,.82)),None,c),'obs_ext')
    # 頂の飾り（風見は動く部品）
    q=np.array([0,sin(1.68),cos(1.68)])*DR; add(xf(lathe([(.20,-.05),(.20,.03),(.10,.09),(.05,.14),(.045,.42),(.03,.46),(0,.47)],16,LY['brass'],(.9,.9,.9)),None,c+np.array([0,DR*.985,-.85])),'obs_ext')
    # 扉（閉=昼 state1 / 開=夜 state2）。同じ形・同じUVを二つの位置で焼く
    for sx in(-1,1):
        nu,nv=5,30; V=[];UV=[];F=[]
        R=DR+.10
        for j in range(nv+1):
            t=-.0+(pi/2+.13)*j/nv
            for i in range(nu+1):
                x=sx*(i/nu)*(SLW+.06); rr=np.sqrt(R*R-x*x); V.append([x,rr*sin(t),rr*cos(t)]); UV.append([x,t*R])
        for j in range(nv):
            for i in range(nu): a=j*(nu+1)+i; F+=[[a,a+1,a+nu+2],[a,a+nu+2,a+nu+1]]
        V=np.array(V);F=np.array(F); N=nrm(V); fl=(fnorm(V,F)*N[F].sum(1)).sum(1)<0; F[fl]=F[fl][:,::-1]
        V=np.r_[V,V-N*.05]; F=np.r_[F,F[:,::-1]+len(N)]; UV=np.r_[UV,UV]; N=np.r_[N,-N]
        p=part(V,F,N,UV,(.95,.98,.97),LY['copper']); ribs=[]
        for t in np.linspace(.12,pi/2,8):
            x=np.linspace(0.02,SLW+.04,7)*sx; rr=np.sqrt(R*R-x*x); ribs.append(tube(np.stack([x,rr*sin(t),rr*cos(t)],1)*1.003,.020,5,LY['copper'],(.85,.88,.88)))
        x=sx*(SLW+.05); t=np.linspace(0,pi/2+.12,26); rr=np.sqrt(R*R-x*x); ribs.append(tube(np.stack([0*t+x,rr*sin(t),rr*cos(t)],1),.030,5,LY['copper'],(.85,.88,.88)))
        ribs.append(tube(np.stack([0*t+sx*.012,R*sin(t),R*cos(t)],1),.024,5,LY['copper'],(.8,.82,.82)))
        add(xf(merge([p]+ribs),None,c),'shutter%s'%('R' if sx>0 else 'L'),shift=(sx*(SLW+.10),-.10,0),dens=.7)
def interior():
    c=(O[0],FLOOR,O[1]); at=lambda p,**k: add(xf(p,None,c),'obs_int',**k)
    # 望遠鏡の石の台
    at(lathe([(.72,0),(.72,.10),(.66,.13),(.60,.15),(.50,.22),(.46,.28),(.44,.86),(.50,.92),(.56,.95),(.56,1.02),(.53,1.05),(0,1.05)],8,LY['ashlar'],(1.05,1.02,1.0),crease=20),dens=1.4)
    # 絨毯（望遠鏡の手前）
    s=2.6/2; g=9; X,Z=np.meshgrid(np.linspace(-s,s,g),np.linspace(-s,s,g)); V=np.stack([X,0*X+.018,Z],-1).reshape(-1,3); i=np.arange(g*g).reshape(g,g); a,b,cc,d=i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]; F=np.concatenate([np.stack([a,cc,b],-1).reshape(-1,3),np.stack([a,d,cc],-1).reshape(-1,3)])
    # 端を床へ落とす
    e=np.maximum(np.abs(V[:,0]),np.abs(V[:,2]))>s-.01; V[e,1]=.007; uv=np.stack([(V[:,0]+s)/(2*s)*(964/1024)+3/1024,(V[:,2]+s)/(2*s)*(1010/1024)+7/1024],1)
    at(xf(part(V,F,np.tile([0,1.,0],(len(V),1)),uv,(1,1,1),LY['carpet']),None,(0,0,2.55)),dens=1.0)
    # 壁ぞいの書棚（奥の左右）
    BK=[(.42,.10,.10),(.10,.18,.34),(.12,.28,.20),(.48,.30,.12),(.30,.12,.26),(.52,.44,.30),(.14,.30,.36),(.36,.20,.12)]
    for sgn,am in((-1,-1.86),(1,1.86)):
        for k in range(3):
            a=am+(k-1)*.262; R=ry(a); base=np.array([(RI-.24)*sin(a),0,(RI-.24)*cos(a)]); bw=1.12; bh=2.05; dp=.34; rot=ry(a+pi)
            q=lambda p,**kk: at(xf(p,rot,base),**kk)
            for sx in(-1,1): q(xf(box((.04,bh,dp),.008,LY['oak'],tint((.72,.66,.62),.06),1),None,(sx*(bw/2-.02),bh/2,0)))
            q(xf(box((bw,.05,dp+.05),.012,LY['oak'],(.72,.66,.62),0),None,(0,bh+.02,.01))); q(xf(box((bw,.10,dp),.008,LY['oak'],(.66,.6,.56),0),None,(0,.05,0)))
            q(xf(box((bw-.06,bh-.1,.02),.003,LY['oak'],(.5,.46,.44),1),None,(0,bh/2,-dp/2+.02)),dens=.6)
            for s_ in range(4):
                yy=.10+s_*.485
                if s_>0: q(xf(box((bw-.06,.03,dp-.03),.006,LY['oak'],tint((.74,.68,.64),.05),0),None,(0,yy,0)))
                x=-bw/2+.06; lim=bw/2-.07
                if s_==2 and k==1: lim=-.12
                while x<lim:
                    w=rng.uniform(.028,.062); h=rng.uniform(.25,.38); d=rng.uniform(.18,.24)
                    if x+w>lim: break
                    if rng.random()<.07: x+=rng.uniform(.05,.12); continue
                    col=np.array(BK[rng.integers(len(BK))])*rng.uniform(.8,1.3)
                    b=box((w-.003,h,d),.007,LY['cloth'],col/.533); t=rng.uniform(-.02,.05) if rng.random()<.2 else 0
                    q(xf(b,rz(-t),(x+w/2,yy+.015+h/2,.03+rng.uniform(-.015,.015))),dens=.7)
                    q(xf(box((w-.002,.012,d*.5),.002,LY['brass'],(1,1,1)),None,(x+w/2,yy+.015+h*.8,.03+d*.26)),dens=.35)
                    x+=w
                if s_==2 and k==1:  # 小物：巻いた星図
                    for m in range(5): q(xf(tube([[0,0,-.13],[0,0,.13]],.035,9,LY['cloth'],np.array([.78,.68,.50])/.533),None,(.06+(m%3)*.075+(.037 if m>2 else 0),yy+.055+(.062 if m>2 else 0),.02)),dens=.7)
    # 机と腰かけ
    a=pi; R=ry(a+pi); b=np.array([(RI-.62)*sin(a),0,(RI-.62)*cos(a)]); q=lambda p,**kk: at(xf(p,R,b),**kk)
    q(xf(box((1.35,.05,.66),.014,LY['oak'],(.86,.78,.72),0),None,(0,.70,0)),dens=1.4); q(xf(box((1.22,.12,.56),.01,LY['oak'],(.72,.66,.6),0),None,(0,.62,0)))
    for sx in(-1,1):
        for sz in(-1,1): q(xf(lathe([(.035,0),(.045,.03),(.028,.07),(.040,.16),(.026,.24),(.034,.42),(.045,.52),(.045,.60)],10,LY['oak'],(.78,.7,.64)),None,(sx*.58,0,sz*.25)))
    q(xf(box((.50,.012,.36),.003,LY['cloth'],np.array([.80,.72,.55])/.533),ry(.18),(-.10,.733,.04)),dens=1.2); q(xf(box((.34,.010,.26),.003,LY['cloth'],np.array([.20,.27,.46])/.533),ry(-.3),(-.05,.744,.06)))
    q(xf(tube([[-.2,0,0],[.2,0,0]],.028,10,LY['cloth'],np.array([.78,.68,.5])/.533),ry(.5),(-.45,.755,-.16)))
    for i,(x,z,h,cc) in enumerate([(.42,-.18,.05,(.42,.1,.1)),(.43,-.17,.04,(.12,.28,.2)),(.41,-.18,.045,(.12,.2,.36))]): q(xf(box((.26,h,.19),.008,LY['cloth'],np.array(cc)/.533),ry(.12*i-.1),(x,.725+.025+i*.046,z)))
    # 壁の梁受けと梁（丸屋根の輪の下）
    for i in range(8):
        a=i*pi/4+pi/8; at(xf(box((.14,.42,.20),.02,LY['oak'],(.7,.65,.6),1),ry(a),((RI-.10)*sin(a),WALLTOP-FLOOR-.05,(RI-.10)*cos(a))))
# ================= 岩屋 =================
def boulder(seed,sub=4,flat=9,rough=.16,strat=0):
    r=np.random.default_rng(seed); v,f=ico(sub); s=r.uniform(.8,1.2,3); q=v*1.0
    for _ in range(flat):
        n=nrm(r.standard_normal(3)); d=r.uniform(.62,.88); k=q@n-d; q=q-np.maximum(k,0)[:,None]*n*.93
    q=q*s; o=seed*3.7; n=fbm(q*1.3+o,4)*rough+ridged(q*2.4+o,3)*rough*.28; q=q+nrm(q)*n[:,None]
    return q,f
def grotto():
    from skimage import measure
    h=.105; lo=np.array([-5.6,-.7,-4.6]); hi=np.array([5.4,5.2,4.8]); n=((hi-lo)/h).astype(int); g=[lo[i]+h*np.arange(n[i]) for i in range(3)]; P=np.stack(np.meshgrid(*g,indexing='ij'),-1)
    def ell(c,r): q=(P-np.array(c))/np.array(r); l=np.linalg.norm(q,axis=-1); return (l-1)*min(r)
    def smin(a,b,k): h_=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h_)+a*h_-k*h_*(1-h_)
    s=ell((0,.6,0),(4.1,3.4,3.7)); 
    for c,r in[((-2.4,.4,2.0),(2.2,2.3,1.9)),((-2.2,.6,-2.0),(2.5,2.9,2.0)),((1.4,.2,2.9),(1.9,1.6,1.3)),((1.6,.4,-2.7),(2.0,2.0,1.5)),((-.4,2.9,-.8),(2.0,1.5,1.7)),((3.7,-.1,2.3),(1.2,1.1,1.1)),((3.9,-.1,-2.0),(1.3,1.4,1.1))]: s=smin(s,ell(c,r),.45)
    nz=fbm(P*.55+7,3)*.42+ridged(P*np.array([.7,1.6,.7])+2,2)*.15
    s=s+nz*.8
    inn=smin(ell((-.55,.75,0),(2.35,2.15,2.15)),ell((2.8,.45,.35),(3.4,2.15,1.42)),.5)     # 広間と入口（東向き）
    inn=smin(inn,ell((-.9,3.2,-.35),(1.30,2.6,1.12)),.35)                                      # 天窓
    s=np.maximum(s,-(inn+nz*.22+(ridged(P*np.array([.9,1.9,.9])+5,2)-.5)*.22))
    v,f,_,_=measure.marching_cubes(s,0,spacing=(h,)*3); v=v+lo; f=f[:,::-1]
    v,f=simplify(v,f,24000,4); fn=fnorm(v,f)
    # 向きを密度の勾配で合わせる
    from scipy.interpolate import RegularGridInterpolator as RG
    I=RG(g,s,bounds_error=False,fill_value=9); c=v[f].mean(1); u=nrm(fn); fl=I(c+u*.06)<I(c-u*.06)
    if fl.mean()>.5: f=f[:,::-1]
    base=np.array([GROT[0],.06,GROT[1]]); c=v[f].mean(1)
    keep=(c[:,1]+.06)>-.35; f=f[keep]; p=part(v,f,None,None,(1,1,1),LY['rock'],crease=70); p['C']=np.clip(.94+.14*fbm(p['V']*.8,3),.6,1.3)[:,None]*np.where((p['V'][:,1:2]<.5),np.array([[.86,.90,.86]]),np.array([[1,1,1]])); add(xf(p,None,base),'grotto',tri=1,dens=.95)
    for i,(x,z,s_) in enumerate([(4.6,1.9,.5),(4.9,-1.7,.62),(5.4,-2.4,.4),(-1.2,-1.75,.32),(.6,1.45,.26)]): rock_at(GROT[0]+x,GROT[1]+z,s_,60+i,'grotto')
_B={}
def rock_at(x,z,s,seed,region,sink=.28,y=None,tris=420,tintc=None):
    k=seed%9
    if k not in _B: v,f=boulder(k+1); _B[k]=simplify(v,f,1500)
    v,f=_B[k]; t=int(np.clip(tris*s/.6,120,900)); v,f=simplify(v,f,t); r=np.random.default_rng(seed+77); R=ry(r.uniform(0,6.28))@rx(r.uniform(-.3,.3)); sc=s*r.uniform(.85,1.15,3)*np.array([1,.8,1])
    p=part((v*sc)@R.T,f,None,None,tint((1,1,1),.12,.03,r) if tintc is None else tintc,LY['rock'],crease=52); add(xf(p,None,(x,(gy(x,z) if y is None else y)+s*(.62-sink*1.3),z)),region,tri=1,dens=(.62 if s>.35 else .5)*(.72 if region=='perim' else 1))
# ================= あずまや =================
def gazebo():
    y0=.12; c=np.array([GAZ[0],y0,GAZ[1]]); at=lambda p,**k: add(xf(p,None,c),'gazebo',**k)
    for k,(r0,r1,n) in enumerate([(0,.55,1),(.56,1.25,9),(1.26,1.98,15),(1.99,2.75,22)]):
        if n==1: at(prism([(r1*sin(a),r1*cos(a)) for a in np.linspace(0,2*pi,17)[:-1]],-.1,.05,.02,LY['flag'],stone())); continue
        for i in range(n): at(ring_stone(r0+.005,r1-.005,2*pi*i/n+.006+k*.1,2*pi*(i+1)/n-.006+k*.1,-.1,.05+rng.uniform(-.005,.005),.016))
    H=2.45
    for i in range(6):
        a=i*pi/3+pi/6; p=(2.25*sin(a),.05,2.25*cos(a)); at(xf(box((.44,.16,.44),.02,LY['ashlar'],(1.08,1.06,1.03)),ry(a),(p[0],.13,p[2])))
        prof=[(.19,.20),(.20,.23),(.18,.27),(.15,.30),(.145,.34)]+[(.145-.022*(j/8)**1.6,.34+j*(H-.62)/8) for j in range(1,9)]+[(.15,H-.25),(.16,H-.22),(.13,H-.19),(.19,H-.10),(.21,H-.08)]
        at(xf(lathe(prof,18,LY['ashlar'],(1.1,1.08,1.05)),None,(p[0],0,p[2])),dens=1.2); at(xf(box((.44,.09,.44),.015,LY['ashlar'],(1.08,1.06,1.03)),ry(a),(p[0],H-.03,p[2])))
        b=a+pi/6; at(xf(box((2.36,.15,.17),.015,LY['oak'],(.78,.72,.68),0),ry(b),(2.25*cos(pi/6)*sin(b),H+.09,2.25*cos(pi/6)*cos(b))))
    # 赤い布の天蓋：たるみと波形の縁
    nu,nv=96,16; V=[];UV=[];F=[]; R=2.72
    for j in range(nv+1):
        t=j/nv; 
        for i in range(nu+1):
            p=2*pi*i/nu; sc=abs(sin(3*(p-0)))**.7; r=.06+(R-.06)*t; y=H+1.28-1.10*t**.72-.10*sin(pi*t)*(1-.6*sc)
            y+=-.10*(1-sc)*0; r*=1-.05*sc*t
            if j==nv: y-=0
            V.append([r*sin(p),y,r*cos(p)]); UV.append([p*1.6,t*3])
    # 垂れ縁
    for i in range(nu+1): p=2*pi*i/nu; sc=abs(sin(3*p))**.7; q=V[nv*(nu+1)+i]; V.append([q[0]*1.012,q[1]-.16-.10*abs(sin(12*p)),q[2]*1.012]); UV.append([p*1.6,3.25])
    for j in range(nv+1):
        for i in range(nu): a=j*(nu+1)+i; F+=[[a,a+nu+2,a+1],[a,a+nu+1,a+nu+2]]
    red=np.array([.55,.085,.075])/.533; cream=np.array([.80,.66,.46])/.533
    C=np.array([red if (int(np.floor((i%nu)/8))%2==0) else cream for j in range(nv+2) for i in range(nu+1)])
    # 縞は面ごとに塗り分ける
    V=np.array(V);UV=np.array(UV); F=np.array(F); fc=np.array([red if (f.min()%(nu+1))//8%2==0 else cream for f in F]); p=part(V,F,None,UV,(1,1,1),LY['cloth'],crease=80)
    idx=p['F'].ravel(); pp=part(p['V'][idx],np.arange(len(idx)).reshape(-1,3),p['N'][idx],p['UV'][idx],np.repeat(fc[:len(p['F'])],3,0),LY['cloth'])
    if pp['N'][:,1].mean()<0: pp['F']=pp['F'][:,::-1]; pp['N']=-pp['N']
    up=pp; dn=dict(pp); dn=xf(dn,None,(0,-.012,0)); dn['F']=dn['F'][:,::-1]; dn['N']=-dn['N']
    at(up,trans=.45,two=1,dens=.8); at(dn,trans=.45,two=1,dens=.8)
    at(xf(lathe([(.09,0),(.10,.05),(.05,.10),(.045,.20),(.09,.27),(.07,.35),(.0,.44)],14,LY['brass']),None,(0,H+1.24,0)))
    # 長椅子とクッション
    for a in(pi,):
        R_=ry(a+pi); b=np.array([1.62*sin(a),0,1.62*cos(a)]); q=lambda p,**k: at(xf(p,R_,b),**k)
        for j in range(3): q(xf(box((1.7,.05,.135),.014,LY['oak'],tint((.9,.82,.76),.06),0),None,(0,.46,-.15+j*.15)))
        for sx in(-1,1): q(xf(box((.12,.40,.42),.02,LY['ashlar'],stone()),None,(sx*.62,.24,0)))
    # 花壇の縁石
    for i in range(34):
        a=2*pi*i/34; 
        if abs((a-2.05+pi)%(2*pi)-pi)<.42: continue
        r=3.55+rng.uniform(-.04,.04); x,z=GAZ[0]+r*sin(a),GAZ[1]+r*cos(a); add(xf(box((.52,.26,.20),.05,LY['rock'],stone(.12)),ry(a+rng.uniform(-.08,.08)),(x,gy(x,z)+.05,z)),'gazebo',dens=.7)
# ================= 丘：老木・長椅子・立石 =================
LEAVES=[]
def tree(x,z,seed=5):
    r=np.random.default_rng(seed); y=gy(x,z)-.12; tips=[]; segs=[]
    def grow(p,d,L,R,lev,wind):
        n=7 if lev==0 else 6; pts=[p.copy()]; q=p.copy(); dd=d.copy(); rad=[R]
        for i in range(n): dd=nrm(dd+r.standard_normal(3)*(.10 if lev==0 else .20)+np.array([.05,.06 if lev<2 else .02,-.02])*wind); q=q+dd*L/n; pts.append(q.copy()); rad.append(R*(1-(.38 if lev==0 else .72)*(i+1)/n))
        segs.append((np.array(pts),np.array(rad),lev))
        if lev>=2: tips.extend(pts[2:]); 
        if lev<3:
            k=[6,5,4][lev]
            for j in range(k):
                t=(.45+.55*(j+.7)/k) if lev==0 else (.25+.75*(j+.6)/k); i=int(min(t*n,n-1)); b=pts[i]+(pts[i+1]-pts[i])*(t*n-i); a=j*2.399+r.uniform(-.4,.4); side=nrm(np.array([cos(a),r.uniform(.10,.60),sin(a)])); nd=nrm(dd*.40+side*.95); grow(b,nd,L*r.uniform(.58,.74),rad[i]*r.uniform(.5,.62),lev+1,wind)
    grow(np.array([x,y,z]),nrm(np.array([.12,1,-.05])),2.1,.27,0,1.0)
    for P,R,lev in segs:
        if lev==0: # 根張り
            nr=14; 
            t=tube(P,R,nr,LY['bark'],(1,1,1),False); an=np.arctan2(t['V'][:,2]-z,t['V'][:,0]-x); h=t['V'][:,1]-y; fl=np.exp(-h*3.2)*(.16+.12*np.cos(an*4+1)); d=t['V']-np.array([x,0,z]); d[:,1]=0; t['V']=t['V']+nrm(d)*fl[:,None]; add(t,'hill',dens=1.0)
        else: add(tube(P,R,[14,8,6,4][lev],LY['bark'],(1,1,1),False),'hill',dens=[1,.8,.4,.25][lev])
    tips=np.array(tips); cen=tips.mean(0); cen[1]-=.5
    for t in tips:
        for _ in range(9):
            p=t+r.standard_normal(3)*np.array([.20,.15,.20]); n=nrm(nrm(p-cen)*.9+r.standard_normal(3)*.55+np.array([0,.25,0])); LEAVES.append((p,n,r.uniform(.070,.115),r.uniform(0,6.28),0,r.uniform(.75,1.2)))
def hill():
    tx,tz=HILL[0]+.9,HILL[1]-1.3; tree(tx,tz)
    # 石の長椅子（西の空を向く）
    x,z=HILL[0]-1.2,HILL[1]-.4; y=gy(x,z); R=ry(-pi/2)
    add(xf(box((1.7,.13,.50),.03,LY['flag'],stone()),R,(x,y+.44,z)),'hill',dens=1.2)
    for s in(-1,1): add(xf(box((.22,.44,.42),.03,LY['ashlar'],stone()),R,(x,y+.18,z+s*.58)),'hill')
    for i in range(16): a=r_=i*2.4; rr=2.6+.9*((i*7)%5)/5; rock_at(HILL[0]+rr*cos(a)+.4,HILL[1]+rr*sin(a)*.9-.5,.10+.10*((i*3)%4)/3,200+i,'hill')
# 立石（音が鳴る）：五つ。触るとわずかに揺れるので動く部品にする → 実行側。ここでは根元の小石だけ
MENHIR=[(21.6,-1.9,1.35),(22.6,-.2,1.2),(22.9,1.6,1.05),(22.4,3.4,.92),(21.3,4.9,.80)]
def menhir_base():
    for i,(x,z,h) in enumerate(MENHIR):
        for j in range(4): a=j*1.7+i; rock_at(x+.36*cos(a),z+.36*sin(a),.09+.03*(j%3),300+i*5+j,'hill')
# ================= 門と石積み =================
def drywall(pts,h,region,seed,th=.42):
    r=np.random.default_rng(seed); pts=np.array(pts,float); L=np.r_[0,np.cumsum(np.hypot(*np.diff(pts,axis=0).T))]
    row=0;y=0
    while y<h:
        s=r.uniform(0,.2); hh=r.uniform(.15,.21)
        while s<L[-1]:
            l=r.uniform(.24,.50); m=min(s+l/2,L[-1]); x=np.interp(m,L,pts[:,0]); z=np.interp(m,L,pts[:,1]); x2=np.interp(min(m+.1,L[-1]),L,pts[:,0]); z2=np.interp(min(m+.1,L[-1]),L,pts[:,1]); x1=np.interp(max(m-.1,0),L,pts[:,0]); z1=np.interp(max(m-.1,0),L,pts[:,1]); a=np.arctan2(-(z2-z1),x2-x1)
            v,f=_blk(r.integers(6)); fade=1-.10*row*.0
            p=part(v*np.array([l*.52,hh*.56,th*.52*(1-.05*row)]),f,None,None,tint(STONE[r.integers(6)],.13,.03,r),LY['rock'],crease=50); add(xf(p,ry(a+r.uniform(-.05,.05)),(x,gy(x,z)+y+hh/2-.05+r.uniform(-.01,.01),z)),region,tri=1,dens=.6); s+=l*.97
        y+=hh*.93; row+=1
_K={}
def _blk(k):
    k=int(k)
    if k not in _K:
        v,f=ico(3); q=np.sign(v)*np.abs(v)**.42; q=q/np.abs(q).max(0); q=q+nrm(q)*(fbm(q*1.6+k*5,3)*.13)[:,None]; _K[k]=simplify(q,f,76)
    return _K[k]
def gate():
    gx=1.75
    for sx in(-1,1):
        x=sx*gx; z=GATE[1]; y=gy(x,z)
        add(xf(box((.80,.24,.80),.03,LY['flag'],stone()),None,(x,y+.08,z)),'gate')
        for j in range(5): add(xf(box((.60-.01*(j%2),.40,.60-.01*((j+1)%2)),.025,LY['ashlar'],stone(.08)),ry(rng.uniform(-.015,.015)),(x,y+.20+.40*(j+.5),z)),'gate')
        add(xf(box((.76,.11,.76),.03,LY['flag'],stone()),None,(x,y+2.255,z)),'gate')
    y=gy(0,GATE[1])
    n=11; r=gx-.30; t=.34
    for i in range(n):
        a0,a1=pi*i/n+.01,pi*(i+1)/n-.01; f=lambda a,rr:(rr*cos(a),rr*sin(a)*.78); m=(a0+a1)/2; e=.07 if i==n//2 else 0
        p=prism([f(a0,r),f(a0,r+t+e),f(m,r+t+e+.01),f(a1,r+t+e),f(a1,r),f(m,r)],-.27-e,.27+e,.02,LY['ashlar'],stone(.08),bottom=True); V,N=p['V'],p['N']; p['V']=np.stack([V[:,0],V[:,2],V[:,1]],1); p['N']=np.stack([N[:,0],N[:,2],N[:,1]],1); p['F']=p['F'][:,::-1]; add(xf(p,None,(0,y+2.30,GATE[1])),'gate')
    q,nn=arch_path(r,0,-.02,.78); add(xf(mortar(q,nn,.03,t-.03,.24),None,(0,y+2.30,GATE[1])),'gate',dens=.5)
    # 迫頭の真鍮の星
    st=[]
    for i in range(10): a=pi/2+i*pi/5; q=.20 if i%2==0 else .088; st.append((q*cos(a),q*sin(a)))
    p=upright(prism([(1.15*a,1.15*b) for a,b in st],-.045,.045,.022,LY['brass'],(1,.95,.85),bottom=True)); add(xf(p,None,(0,y+2.30+(r+t+.07)*.78+.185,GATE[1])),'gate',dens=1.4)      # 迫頭の上に立つ真鍮の星
    drywall([(2.15,17.1),(4.6,17.4),(7.6,17.0),(10.2,16.0)],.72,'gate',1); drywall([(-2.15,17.1),(-4.8,17.5),(-7.6,17.4)],.72,'gate',2)
def perimeter():
    r=np.random.default_rng(12)
    for i in range(64):   # 縁の岩
        a=2*pi*i/64+r.uniform(-.04,.04); rr=27.3+r.uniform(-.7,1.6); x,z=rr*cos(a),rr*sin(a); s=r.uniform(.45,1.25)*(1.25 if i%5==0 else 1); rock_at(x,z,s,400+i,"perim",tris=250)
        if r.random()<.6: rock_at(x+r.uniform(-1.2,1.2),z+r.uniform(-1.2,1.2),r.uniform(.18,.4),500+i,'perim')
    for x,z,s in [(-7.5,-13.2,.8),(-8.4,-12.4,.45),(8.6,-12.0,.62),(9.6,-13.2,1.0),(10.4,-12.2,.4),(12.6,-6.8,.7),(13.3,-7.6,.42),(-6.8,14.4,.55),(6.6,11.6,.62),(7.4,12.2,.34),(-20.5,4.2,.9),(-21.5,3.2,.5),(12.2,12.6,.85),(13.1,13.3,.45),(-2.6,-25.3,.9),(4.6,-24.8,.7),(-12.6,-15.8,1.1),(-13.8,-15.0,.6),(18.4,-10.6,1.0),(19.4,-9.6,.5),(9.5,7.6,.4)]: rock_at(x,z,s,int(600+x*3+z),'perim')
    drywall([(-24.6,8.4),(-23.4,11.0),(-21.4,13.8),(-18.8,16.8)],.62,'perim',5); drywall([(15.8,20.2),(18.6,17.8),(20.8,15.0)],.62,'perim',6)
# ================= 小道具（焼き付ける。mv_ で始まるものは少しだけ動く） =================
PIV={}
def star2(R,r,n=5,a0=pi/2): return [((R if i%2==0 else r)*cos(a0+i*pi/n),(R if i%2==0 else r)*sin(a0+i*pi/n)) for i in range(2*n)]
def upright(p):   # xz の多角柱を xy 面へ立てる
    q=dict(p); V,N=p['V'],p['N']; q['V']=np.stack([V[:,0],V[:,2],V[:,1]],1); q['N']=np.stack([N[:,0],N[:,2],N[:,1]],1); q['F']=p['F'][:,::-1]; return q
def lantern(x,z,y,region,i):
    at=lambda p,**k: add(xf(p,None,(x,y,z)),region,**k); br=(.62,.56,.50)
    at(lathe([(.21,-.10),(.21,.07),(.18,.10),(.16,.11),(.14,.19),(.10,.23),(.07,.24),(0,.24)],8,LY['ashlar'],(1.02,1,.98),crease=20),dens=1.3)
    at(lathe([(.060,.23),(.062,.27),(.040,.30),(.030,.34),(.026,.60),(.034,.63),(.044,.66),(.034,.69),(.026,.72),(.024,1.02),(.040,1.06),(.030,1.09),(.060,1.13),(.125,1.165),(.150,1.18),(.152,1.20),(.13,1.215),(0,1.215)],14,LY['brass'],br),dens=1.2)
    for k in range(6):
        a=k*pi/3; t=np.linspace(-1,1,9); r=.135+.035*(1-t*t); P=np.stack([r*cos(a),1.385+t*.175,r*sin(a)],1); at(tube(P,.0075,5,LY['brass'],br,False),dens=.8)
    at(xf(torus(.172,.007,24,5,layer=LY['brass'],C=br),None,(0,1.385,0)),dens=.6)
    at(lathe([(.150,1.545),(.175,1.555),(.178,1.57),(.15,1.60),(.105,1.635),(.075,1.68),(.045,1.70),(.018,1.72),(.014,1.76),(0,1.765)],18,LY['brass'],br),dens=1.2)
    st=upright(prism(star2(.066,.029),-.012,.012,.004,LY['brass'],(1,.95,.85),bottom=True)); at(xf(st,None,(0,1.815,0)))
def props():
    for i,(x,z) in enumerate(LAMPS): lantern(x,z,FLOOR+.004 if i==2 else gy(x,z)+(.05 if i in(0,3) else .02),['plaza','obs_ext','obs_int','plaza','grotto','gazebo','gate','hill'][i],i)
    # 立石
    for i,(x,z,h) in enumerate(MENHIR):
        v,f=boulder(40+i,4,7,.10); v=v/np.abs(v).max(0); t=(v[:,1]+1)/2; w=1.02-.34*t; v=np.stack([v[:,0]*.30*w*(h/1.1)**.4,t*h*1.12,v[:,2]*.20*w*(h/1.1)**.4],1); v,f=simplify(v,f,900); a=np.arctan2(HILL[0]-x,HILL[1]-z); y=gy(x,z)-.12
        p=part(v,f,None,None,tint((1,1,1),.08),LY['rock'],crease=55); add(xf(p,ry(a),(x,y,z)),f'mv_men{i}',tri=1,dens=1.2); PIV[f'mv_men{i}']=[x,y,z]
    # 鐘：柱と腕木は固定、鐘だけ揺れる
    x,z=-3.9,-9.2; y=gy(x,z); at=lambda p,r='obs_ext',**k: add(xf(p,None,(x,y,z)),r,**k)
    at(xf(box((.36,.22,.36),.03,LY['flag'],stone()),None,(0,.05,0))); at(xf(box((.12,1.95,.12),.015,LY['oak'],(.8,.72,.66),1),None,(0,1.0,0)),dens=1.2); at(xf(box((.62,.09,.10),.012,LY['oak'],(.8,.72,.66),0),None,(.24,1.86,0))); at(tube([[.04,1.48,0],[.16,1.62,0],[.30,1.80,0]],.028,7,LY['oak'],(.76,.68,.62)))
    at(xf(box((.72,.035,.26),.01,LY['copper'],(.8,.85,.84)),rz(.0),(.22,1.94,0)))
    bz=(.80,.70,.60); by=1.80; bell=lathe([(.150,-.315),(.156,-.305),(.146,-.285),(.118,-.22),(.098,-.15),(.090,-.09),(.074,-.055),(.030,-.040),(.022,-.02),(.022,.0),(0,.01)],24,LY['brass'],bz); inn=lathe([(0,-.06),(.07,-.075),(.088,-.15),(.108,-.22),(.136,-.29),(.150,-.315)],24,LY['brass'],(.4,.36,.32)); clap=xf(sphere(.030,2,layer=LY['brass'],C=(.5,.45,.4)),None,(0,-.30,0)); rope=tube([[0,-.31,0],[.004,-.45,0],[-.004,-.62,.004],[0,-.78,0]],.009,6,LY['cloth'],(1.1,.95,.7)); knot=xf(sphere(.022,2,layer=LY['cloth'],C=(.9,.3,.25)),None,(0,-.79,0))
    add(xf(merge([bell,inn,clap]),None,(x+.42,y+by,z)),'mv_bell',dens=1.5); add(xf(merge([rope,knot]),None,(x+.42,y+by,z)),'mv_bell',dens=.8); PIV['mv_bell']=[x+.42,y+by,z]
    # 手桶（伏せてある。中に星）
    x,z=4.9,-9.3; y=gy(x,z); st_=[]
    for k in range(14):
        a0,a1=2*pi*k/14+.008,2*pi*(k+1)/14-.008; p=lathe([(.255,0),(.262,.006),(.215,.36),(.205,.366),(.19,.366)],3,LY['oak'],tint((.95,.86,.76),.12),a0,a1); st_.append(p)
    st_+= [lathe([(.262,.05),(.268,.055),(.263,.095),(.255,.10)],36,LY['brass'],(.42,.40,.40)),lathe([(.236,.25),(.241,.255),(.236,.29),(.228,.295)],36,LY['brass'],(.42,.40,.40)),lathe([(.20,.345),(.0,.345)],28,LY['oak'],(.8,.72,.64)),lathe([(0,.33),(.19,.33),(.235,.0)][::-1][::-1],28,LY['oak'],(.5,.45,.4))]
    for q in st_: add(xf(q,None,(x,y+.03,z)),'mv_bucket')
    PIV['mv_bucket']=[x+.25,y+.03,z]
    # 宝箱：胴は固定、ふたは蝶番で開く
    a=.50; c=np.array([O[0]+(RI-.46)*sin(a),FLOOR,O[1]+(RI-.46)*cos(a)]); R=ry(a+pi); w,h,d=.86,.40,.50
    a2=lambda p,r='obs_int',**k: add(xf(p,R,c),r,**k)
    for k in range(3): a2(xf(box((w,h/3-.004,d),.012,LY['oak'],tint((.80,.68,.60),.07),0),None,(0,.05+h/3*(k+.5),0)),dens=1.1)
    for sx in(-1,0,1): a2(xf(box((.05,h+.02,d+.016),.004,LY['brass'],(.7,.62,.55)),None,(sx*.36,.05+h/2,0)))
    for sx in(-1,1):
        for sz in(-1,1): a2(xf(sphere(.035,2,layer=LY['brass'],C=(.6,.55,.5)),None,(sx*(w/2-.05),.03,sz*(d/2-.05))))
    a2(xf(box((w-.08,.01,d-.08),.002,LY['cloth'],np.array([.10,.13,.30])/.533),None,(0,.05+h*.72,0))) 
    piv=np.array([0,.05+h+.004,-d/2]); L=[]; nb=7
    for k in range(nb):
        t0,t1=pi*k/nb+.012,pi*(k+1)/nb-.012; rr=d/2; f=lambda t,q:(q*cos(t),q*.62*sin(t)); pr=[f(t0,rr-.03),f(t0,rr),f((t0+t1)/2,rr),f(t1,rr),f(t1,rr-.03)]
        p=prism(pr,-w/2,w/2,.006,LY['oak'],tint((.80,.68,.60),.08)); V,N=p['V'],p['N']; p['V']=np.stack([V[:,1],V[:,2],V[:,0]],1); p['N']=np.stack([N[:,1],N[:,2],N[:,0]],1); fn=fnorm(p['V'],p['F']); fl=(fn*p['N'][p['F']].sum(1)).sum(1)<0; p['F'][fl]=p['F'][fl][:,::-1]; p['UV']=p['UV'][:,::-1]; L.append(p)
    for sx in(-1,1): 
        p=prism([(d/2*cos(t)*.96,d/2*.62*sin(t)*.96) for t in np.linspace(0,pi,13)],0,.02,.004,LY['oak'],(.7,.6,.52)); V,N=p['V'],p['N']; p['V']=np.stack([V[:,1]*sx+sx*(w/2-.02),V[:,2],V[:,0]],1); p['N']=np.stack([N[:,1]*sx,N[:,2],N[:,0]],1); fn=fnorm(p['V'],p['F']); fl=(fn*p['N'][p['F']].sum(1)).sum(1)<0; p['F'][fl]=p['F'][fl][:,::-1]; L.append(p)
    bands=[]
    for sx in(-1,0,1): t=np.linspace(0,pi,15); bands.append(tube(np.stack([0*t+sx*.36,(d/2+.003)*.62*sin(t),(d/2+.003)*cos(t)],1),.016,6,LY['brass'],(.7,.62,.55)))
    st=upright(prism(star2(.055,.024),0,.02,.005,LY['brass'])); bands.append(xf(st,None,(0,.02,d/2+.005)))
    for q in L+bands: add(xf(xf(q,None,(0,.05+h+.004,0)),R,c),'mv_chest')
    PIV['mv_chest']=(R@piv+c).tolist(); PIV['chest_axis']=(R@np.array([1,0,0])).tolist(); PIV['chest']=(c+np.array([0,.35,0])).tolist()
    # 籠（あずまや。布の下に星）
    x,z=GAZ[0]+1.62*sin(pi)+.0,GAZ[1]+1.62*cos(pi); y=.12+.485; L=[]; r0,r1,hh=.15,.20,.20
    for j in range(9):
        yy=hh*j/8; rr=r0+(r1-r0)*(yy/hh)**.8; n=40; t=np.linspace(0,2*pi,n+1); w_=.007*np.sign(sin(10*t+j*pi))*np.abs(sin(10*t+j*pi))**.6; L.append(tube(np.stack([(rr+w_)*cos(t),0*t+yy+.012,(rr+w_)*sin(t)],1),.0125,5,LY['oak'],tint((1.25,1.12,.92),.10),False))
    t=np.linspace(0,pi,17); L.append(tube(np.stack([.20*cos(t),.20+.20*sin(t),0*t],1),.012,6,LY['oak'],(1.2,1.05,.85))); L.append(lathe([(.15,.02),(0,.02)],20,LY['oak'],(1,.9,.8)))
    for q in L: add(xf(q,None,(x-.45,y,z)),'gazebo',dens=.7)
    PIV['basket']=[x-.45,y+.2,z]; PIV['bench']=[x+.35,y,z]
    # 鉢植え
    for (px,pz,py,sc) in [(-2.42,-9.75,.705,1),(2.42,-9.75,.705,1),(-1.9,7.9,None,1.25),(GAZ[0]+1.9,GAZ[1]+1.4,.17,1.05),(-6.0,-3.9,.045,1.2),(-5.4,-4.7,.045,.9),(6.3,-1.2,.045,1.1)]:
        yy=gy(px,pz) if py is None else py; add(xf(lathe([(.12,0),(.135,.02),(.155,.12),(.185,.24),(.205,.245),(.21,.29),(.195,.30),(.175,.295),(.165,.25),(0,.245)],22,LY['ashlar'],(1.05,.62,.46)),None,(px,yy,pz),sc),'plaza' if pz>-6 and pz<8.5 and px<8 and px>-8 else ('gazebo' if pz>8 else 'obs_ext'),dens=1.2); PIV.setdefault('pots',[]).append([px,yy+.25*sc,pz,sc])
    # 切り株の腰かけ（小道の脇）
    x,z=2.9,10.2; y=gy(x,z); v=[]; add(xf(lathe([(.34,-.1),(.30,.03),(.26,.14),(.255,.33),(.24,.35)],20,LY['bark']),None,(x,y,z)),'gate',dens=1.1); add(xf(lathe([(.24,.35),(.12,.356),(0,.356)],20,LY['oak'],(1.3,1.2,1.0)),None,(x,y,z)),'gate',dens=1.1)
    telescope()
def telescope():
    """真鍮の屈折望遠鏡。南の開口へ仰角48度"""
    PV=np.array([O[0],FLOOR+1.80,O[1]]); el=np.radians(48); d=np.array([0,sin(el),cos(el)]); X=np.array([1.,0,0]); Y=np.cross(d,X); M=np.stack([X,d,Y],1)  # ローカル y=筒の軸
    if np.linalg.det(M)<0: M=np.stack([X,d,-Y],1)
    br=(1,1,1); dk=(.52,.47,.42); navy=np.array([.055,.085,.19])/.533
    T=[lathe([(.150,-.62),(.150,1.38)],36,LY['cloth'],navy,crease=20)]
    T[0]['matte']=1
    for y0,r in((-.62,.150),(-.15,.150),(.42,.150),(.98,.150)): T.append(xf(lathe([(r,-.035),(r+.014,-.03),(r+.017,0),(r+.014,.03),(r,.035)],36,LY['brass'],br),None,(0,y0,0)))
    T.append(lathe([(.150,1.36),(.172,1.38),(.176,1.42),(.176,1.66),(.184,1.67),(.186,1.70),(.178,1.71),(.160,1.70),(.158,1.45),(.0,1.44)],36,LY['brass'],br))
    T.append(lathe([(0,1.50),(.156,1.50)][::-1],28,LY['brass'],(.10,.14,.20)))
    T.append(lathe([(0,-1.27),(.030,-1.27),(.040,-1.255),(.040,-1.20),(.030,-1.18),(.030,-1.10),(.046,-1.09),(.046,-.98),(.060,-.97),(.060,-.84),(.082,-.82),(.082,-.78),(.110,-.74),(.146,-.66),(.150,-.62)],30,LY['brass'],br))
    for sx in(-1,1): T.append(xf(torus(.055,.008,24,6,layer=LY['brass'],C=br),rz(pi/2),(sx*.11,-.90,0))); T.append(xf(tube([[0,0,0],[.11*sx,0,0]],.010,6,LY['brass'],br),None,(0,-.90,0)))
    # 案内望遠鏡
    T.append(xf(lathe([(0,-.80),(.018,-.80),(.022,-.74),(.022,-.60),(.030,-.58),(.030,.05),(.040,.07),(.040,.22),(.034,.22),(.032,.10),(0,.10)],18,LY['brass'],br),None,(.10,.0,.175)))
    for yy in(-.5,-.05): T.append(xf(box((.05,.03,.10),.005,LY['brass'],dk),None,(.07,yy,.13)))
    for q in T: add(xf(q,M,PV),'mv_scope',dens=1.3)
    # 架台：極軸と赤緯軸、つり合いおもり
    c=(O[0],FLOOR,O[1]); at=lambda p,**k: add(xf(p,None,c),'obs_int',**k)
    at(lathe([(.30,1.05),(.31,1.08),(.24,1.12),(.17,1.18),(.14,1.30),(.13,1.46),(.17,1.50),(.17,1.54),(0,1.54)],24,LY['brass'],dk),dens=1.2)
    at(tube([[0,1.50,.10],[0,1.72,-.12]],.085,16,LY['brass'],dk)); at(tube([[.0,1.62,-.02],[.0,1.80,0]],.07,14,LY['brass'],dk))
    at(tube([[-.16,1.80,0],[.62,1.80,0]],.040,12,LY['brass'],br)); at(xf(lathe([(.04,-.07),(.13,-.065),(.14,-.05),(.14,.05),(.13,.065),(.04,.07)],22,LY['brass'],dk),rz(pi/2),(.52,1.80,0))); at(xf(lathe([(.04,-.03),(.09,-.025),(.09,.025),(.04,.03)],20,LY['brass'],br),rz(pi/2),(.66,1.80,0)))
    at(xf(torus(.20,.012,36,6,layer=LY['brass'],C=br),rz(pi/2),(-.20,1.80,0)))
    for k in range(6): a=k*pi/3; at(tube([[-.20,1.80,0],[-.20,1.80+.2*sin(a),.2*cos(a)]],.007,5,LY['brass'],br))
    PIV['mv_scope']=PV.tolist(); PIV['eyepiece']=(PV-d*1.27).tolist()
    # 踏み台
    for k in range(2):
        w=.62-.04*k; at(xf(box((w,.045,.28),.012,LY['oak'],tint((.95,.86,.78),.05),0),None,(0,.13+.14*k,-1.62+.24*k*0-(.0 if k==0 else -.0)+(-.26 if k==0 else 0)))) if False else None
SHRUB=[]; SPRIG=[]
def shrubs():
    """高原のヒース。根もとから扇のように広がる小枝の束（1枚の板に、茎・細い葉・釣り鐘の花を描く）"""
    r=np.random.default_rng(31); spots=[(-5.6,-14.2),(-6.3,-15.1),(5.9,-13.6),(6.6,-14.6),(7.2,-15.4),(-8.6,-10.3),(9.4,-9.2),(10.2,-8.6),(-9.6,-7.6),(-14.4,-1.0),(-15.0,.0),(-13.8,-8.6),(-14.6,-9.4),(-16.1,-10.7),(3.4,12.2),(4.3,12.9),(-3.6,13.4),(-4.5,12.6),(5.6,15.4),(-5.9,15.6),(8.6,14.8),(9.8,9.6),(10.7,10.3),(13.2,8.4),(14.2,-2.6),(13.1,-3.4),(20.2,8.2),(21.2,7.4),(23.4,-4.2),(-17.6,7.2),(-18.4,8.4),(-17.0,12.6),(-22.6,-1.4),(-23.2,-.2),(-9.2,15.9),(16.2,12.4),(17.2,13.2),(11.4,-14.8),(12.4,-15.6),(-10.8,-18.6),(-11.8,-17.8),(9.2,-19.6),(-22.6,-12.6),(22.4,-12.0),(-1.6,-24.0),(24.0,9.0),(-4.0,21.6),(4.8,21.0),(-12.0,20.6),(10.8,19.8)]
    for k,(x,z) in enumerate(spots):
        s=r.uniform(.40,.62); col=1 if k%3 else 2; lean=r.uniform(-.15,.15,2)
        for j in range(int(145*s/.5)):
            t=r.uniform(0,2*pi); e=r.random()**.62; rad=e*s*.64; lay=r.random(); S=r.uniform(.105,.150)*(1-.18*e)*(.62 if lay<.30 else 1.)      # 外へ行くほど低く、寝かせる
            bx,bz=x+rad*cos(t)+lean[0]*.2,z+rad*sin(t)+lean[1]*.2; ax=nrm(np.array([cos(t)*(.18+.95*e**1.5),1.05-.45*e,sin(t)*(.18+.95*e**1.5)])+r.standard_normal(3)*.13); h=(0 if lay<.30 else s*.60*(1-e**2.2)*r.uniform(.45,1.))
            P=np.array([bx,gy(bx,bz)-.03+h,bz])+ax*S; f=nrm(np.cross(ax,nrm(r.standard_normal(3)))); dome=nrm(np.array([cos(t)*e*1.1,.75,sin(t)*e*1.1])+r.standard_normal(3)*.12)
            SHRUB.append((P,dome,S,0.,3 if lay<.30 or r.random()<.16 else col,r.uniform(.82,1.18))); SPRIG.append((ax,f))
if __name__=='__main__':
    ter=terrain(); plaza(); flagpath(PATHS[0],1.5,0,'gate',21); flagpath(PATHS[1],1.7,0,'obs_ext',22); flagpath(PATHS[2],1.0,0,'gazebo',23); flagpath(PATHS[3],1.0,0,'grotto',24); flagpath(PATHS[4],1.0,0,'hill',25); print('plaza/path',round(time.time()-T0,1))
    obs(); print('obs',round(time.time()-T0,1)); grotto(); print('grotto',round(time.time()-T0,1)); gazebo(); hill(); menhir_base(); gate(); perimeter(); props(); shrubs(); print('all',round(time.time()-T0,1))
    # 結合
    Vs=[];Ns=[];Us=[];Cs=[];Fs=[];pid=[];o=0; meta=[]
    for i,p in enumerate(PARTS): Vs.append(p['V']);Ns.append(nrm(p['N']));Us.append(p['UV']);Cs.append(p['C']);Fs.append(p['F']+o);pid.append(np.full(len(p['V']),i));o+=len(p['V']); meta.append(dict(region=p['region'],layer=int(p['layer']),dens=float(p['dens']),two=int(p['two']),trans=float(p['trans']),shift=p.get('shift'),tri=int(p.get('tri',0))))
    V=np.concatenate(Vs);F=np.concatenate(Fs); from collections import Counter
    print('parts',len(PARTS),'verts',len(V),'tris',len(F)); cnt=Counter()
    for p in PARTS: cnt[p['region']]+=len(p['F'])
    print(dict(cnt)); area=np.linalg.norm(fnorm(V,F),axis=1).sum()/2; print('area',round(area),'leaves',len(LEAVES),'shrub',len(SHRUB))
    np.savez(W+'/parts.npz',V=V,N=np.concatenate(Ns),UV=np.concatenate(Us),C=np.concatenate(Cs),F=F,pid=np.concatenate(pid),nf=np.array([len(p['F']) for p in PARTS]))
    json.dump(meta,open(W+'/parts.json','w'))
    lf=LEAVES+SHRUB; np.savez(W+'/leaves.npz',P=np.array([l[0] for l in lf]),N=np.array([l[1] for l in lf]),S=np.array([l[2] for l in lf]),A=np.array([l[3] for l in lf]),K=np.array([l[4] for l in lf]),T=np.array([l[5] for l in lf]),ntree=len(LEAVES),AX=np.array([q[0] for q in SPRIG]),AY=np.array([q[1] for q in SPRIG]))
    # 実行側と共有する配置
    json.dump(dict(O=O.tolist(),FLOOR=FLOOR,RI=RI,RO=RO,DOME_Y=DOME_Y,DR=DR,HILL=HILL.tolist(),GROT=GROT.tolist(),GAZ=GAZ.tolist(),GATE=GATE.tolist(),ARM=ARM.tolist(),LAMPS=[[x,(FLOOR if i==2 else gy(x,z)),z] for i,(x,z) in enumerate(LAMPS)],MENHIR=[[x,gy(x,z),z,h] for x,z,h in MENHIR],SHIFT=SLW+.10,PIV=PIV),open(W+'/layout.json','w'),indent=1,default=float)
