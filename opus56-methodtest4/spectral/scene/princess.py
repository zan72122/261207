"""姫: 顔・体・目・まつ毛・眉。髪は hair.py、衣装は dress.py"""
import numpy as np
from geolib import *
from body import *
C='expression/units/caucasian/'
FACE=[('macrodetails/caucasian-female-young',0.62),('macrodetails/asian-female-young',0.38),
 ('macrodetails/universal-female-young-averagemuscle-averageweight',0.72),('macrodetails/universal-female-young-averagemuscle-minweight',0.28),
 ('macrodetails/proportions/female-young-averagemuscle-averageweight-idealproportions',0.8),
 ('macrodetails/height/female-young-averagemuscle-averageweight-maxheight',0.12),
 ('head/head-oval',0.45),('head/head-age-decr',0.30),('head/head-scale-horiz-decr',0.10),('head/head-fat-decr',0.10),
 ('chin/chin-width-decr',0.45),('chin/chin-triangle',0.25),('chin/chin-prominent-incr',0.05),('chin/chin-height-decr',0.25),('chin/chin-bones-decr',0.5),('chin/chin-jaw-drop-decr',0.2),
 ('forehead/forehead-temple-incr',0.15),
 ('nose/nose-scale-horiz-decr',0.45),('nose/nose-volume-decr',0.55),('nose/nose-point-width-decr',0.30),('nose/nose-point-up',0.30),('nose/nose-width2-decr',0.4),('nose/nose-width3-decr',0.12),('nose/nose-curve-concave',0.25),('nose/nose-flaring-decr',0.15),('nose/nose-scale-depth-decr',0.15),('nose/nose-scale-vert-decr',0.15),('nose/nose-hump-decr',0.3),
 ('mouth/mouth-upperlip-volume-incr',0.45),('mouth/mouth-lowerlip-volume-incr',0.55),('mouth/mouth-cupidsbow-incr',0.35),('mouth/mouth-scale-horiz-decr',0.20),('mouth/mouth-angles-up',0.35),('mouth/mouth-philtrum-volume-incr',0.1),
 ('neck/neck-scale-horiz-decr',0.45),('neck/neck-scale-depth-decr',0.35),('neck/neck-scale-vert-incr',0.25),
 (C+'eye-left-slit',0.30),(C+'eye-right-slit',0.30),(C+'mouth-corner-puller',0.42),(C+'mouth-part-later',0.0),(C+'eyebrows-left-inner-up',0.12),(C+'eyebrows-right-inner-up',0.12)]
for sd in 'lr':
    FACE+=[(f'eyes/{sd}-eye-scale-incr',0.62),(f'eyes/{sd}-eye-height2-incr',0.18),(f'eyes/{sd}-eye-height1-incr',0.15),(f'eyes/{sd}-eye-height3-incr',0.25),(f'eyes/{sd}-eye-corner2-up',0.35),(f'eyes/{sd}-eye-bag-decr',0.6),(f'eyes/{sd}-eye-trans-out',0.10),(f'eyes/{sd}-eye-eyefold-up',0.0),(f'cheek/{sd}-cheek-volume-incr',0.18),(f'cheek/{sd}-cheek-bones-incr',0.12),(f'ears/{sd}-ear-scale-decr',0.45),(f'ears/{sd}-ear-wing-decr',0.5)]
FACE=[(p,w) for p,w in FACE if w]
FACE_REF=list(FACE)      # 唇の色を塗る位置の基準形(形を変えても、塗りは同じ頂点に付いて動く)
# 口: 体積モーフだけだと唇が上下とも1cm近く前へ丸く出る(横顔で下唇が鼻先と顎を結ぶ線より前)。奥へ引き、高さも抑える
_M='mouth/mouth-';_d=dict(FACE);_d.update({_M+'upperlip-volume-incr':0.05,_M+'lowerlip-volume-incr':0.10,_M+'scale-depth-decr':0.42,_M+'upperlip-height-decr':0.30,_M+'lowerlip-height-decr':0.35,_M+'scale-horiz-decr':0.50,_M+'cupidsbow-incr':0.55,_M+'angles-up':0.45,C+'mouth-corner-puller':0.36});FACE=list(_d.items())
def tris(F): return np.concatenate([F[:,[0,1,2]],F[:,[0,2,3]]])
def quadmesh(P,F,UV=None,C=None):
    """四角形 -> 三角形。UV はコーナー毎(F,4,2)なら頂点を複製せず近似的に頂点UVへ畳む"""
    m=Mesh(P,tris(F),None,None,C)
    if UV is not None:
        u=np.zeros((len(P),2));u[F.ravel()]=UV.reshape(-1,2);m.UV=u
    return m.smooth()
def masks(n):
    m={}
    m['lip']=np.maximum(mag('mouth/mouth-upperlip-volume-incr',n),mag('mouth/mouth-lowerlip-volume-incr',n))
    m['cheek']=np.maximum(mag('cheek/l-cheek-volume-incr',n),mag('cheek/r-cheek-volume-incr',n))
    m['nose']=mag('nose/nose-point-width-incr',n); m['ear']=np.maximum(mag('ears/l-ear-scale-incr',n),mag('ears/r-ear-scale-incr',n))
    m['lid']=np.maximum(mag('eyes/l-eye-height2-incr',n),mag('eyes/r-eye-height2-incr',n)); m['chin']=mag('chin/chin-prominent-incr',n)
    return m
def skin_attr(b,smile=0):
    """頂点属性: x=メラニン体積率, y=血液体積率, z=予備"""
    n=len(b.V);m=masks(n);mel=np.full(n,0.0105);bl=np.full(n,0.0150)
    bl+=0.018*m['cheek']**1.3+0.010*m['nose']+0.012*m['ear']+0.006*m['chin']+0.005*m['lid']; 
    lp=0.0
    # 指先・関節は血色を少し上げる
    for k in range(1,6):
        for sd in 'LR':
            for w,s in (('-3',0.010),('-2',0.004)):
                nme=f'finger{k}{w}.{sd}'
                if nme in b.w: a=np.array(b.w[nme]);bl[a[:,0].astype(int)]+=s*a[:,1]
    # 肌むら: 数mm〜2cm の濃淡(毛細血管とメラニンの局所差)。唇は艶を出すため粗さ係数を下げる
    q=np.random.default_rng(9);R=b.V;f=lambda s0,k:sum(np.sin(R@(q.normal(size=3)*2*np.pi/s0)+q.uniform(0,6.28)) for _ in range(k))/np.sqrt(k/2);face=np.clip((R[:,1]-1.25)/0.1,0,1);bl=bl*(1+face*(0.055*f(0.011,9)+0.05*f(0.026,7))*(1-lp)+0.05*lp*f(0.006,8));mel=mel*(1+face*0.055*f(0.013,9))
    from hair import scalp_mask,ss as _s
    sc=_s(0.003,0.010,scalp_mask(R))*(R[:,1]>1.56);mel=mel+0.030*sc;bl=bl+0.010*sc      # 髪の生えた地肌は毛根の影で暗い
    ro=1-0.50*lp-0.16*m['nose']*(1-lp)-0.10*m['lid']*(1-lp)
    return np.stack([mel,bl,ro],1)
def lips(A,Rr):
    """唇の色を、細分後の細かい頂点へ塗る。A: 頂点属性(メラニン, 血液, 粗さ係数)、Rr: 同じ頂点の基準形での位置"""
    mel,bl,ro=A[:,0].copy(),A[:,1].copy(),A[:,2].copy();X=np.abs(Rr[:,0])*1e3;Y=Rr[:,1]*1e3-1500;Z=Rr[:,2]*1e3;st=lambda e,w:(lambda t:t*t*(3-2*t))(np.clip(e/w+0.5,0,1))
    up=np.interp(X,[0,3,6.6,11,15,19,22.5,24.6],[8.4,9.4,10.8,10.3,9.3,7.5,5.4,4.0]);dn=np.interp(X,[0,6,12,16,20,23,24.6],[-12.4,-11.8,-9.6,-6.6,-2.4,1.4,3.0]);reg=(Z>112)&(X<27)&(np.abs(Y)<20)
    lp=st(up-Y,1.7)*st(Y-dn,2.0)*st(24.8-X,1.6)*reg;mid=np.exp(-((Y+0.3-0.16*np.maximum(X-8,0))/3.2)**2)      # mid: 上下の唇が合わさる線の近く
    q=np.random.default_rng(4);f=sum(np.sin(X*k+q.uniform(0,6.28)+0.3*Y) for k in (1.1,1.7,2.3))/3
    b1=0.098+0.034*mid+0.012*(Y>0)+0.008*f;bl=bl*(1-lp)+b1*lp;mel=mel*(1-lp)+(0.012+0.004*mid)*lp
    inn=reg*(X<23.5)*st(up-0.8-Y,1.6)*st(Y-dn-0.8,1.6)*np.clip((131.6-0.08*np.maximum(X-18,0)-Z)/2.0,0,1);dk=inn*0.9;bl=bl*(1-dk)+0.17*dk;mel=mel*(1-dk)+0.040*dk      # 口の中は暗い粘膜
    ro=ro*(1-lp)+0.66*lp;return np.column_stack([mel,bl,ro])
def eyeball(c,gaze,R,iris=(0.5,0.12,265),seed=1):
    """眼球: 強膜 / 角膜(実体の透明固体) / 虹彩(円盤メッシュ, 頂点色)"""
    rng=np.random.default_rng(seed);z=nrm(gaze);x=nrm(np.cross([0,1,0],z));y=np.cross(z,x);M=np.stack([x,y,z],1);out=[]
    tl=np.radians(27.5);ri=R*np.sin(tl);zl=R*np.cos(tl)
    # 強膜(縁は半透明に見せるため虹彩縁に向けて暗い青みへ)
    def fs(U,V):
        th=tl*0.96+(np.pi-tl*0.96)*V;a=2*np.pi*U;return np.stack([R*np.sin(th)*np.cos(a),R*np.sin(th)*np.sin(a),R*np.cos(th)],-1)
    m=grid(96,64,fs,flip=False);th=np.arccos(np.clip(m.P[:,2]/R,-1,1));a=np.arctan2(m.P[:,1],m.P[:,0]);k=np.clip((th-tl*0.96)/(tl*0.22),0,1);k=k*k*(3-2*k)
    side=np.clip((th-tl*1.25)/0.7,0,1)*np.abs(np.cos(a));base=oklch(0.86-0.06*side,0.012+0.03*side,60-25*side);lim=oklch(0.46,0.035,265);m.C=lim+(base-lim)*k[:,None]; out.append(('sclera',m))
    if np.einsum('ij,ij->i',m.N,m.P).mean()<0: m.F=m.F[:,::-1];m.N=-m.N
    # 角膜: 縁から前へ膨らむキャップ + 眼球内に沈む背面 (閉じた固体)
    Rc=R*0.64;zc=zl-np.sqrt(max(1e-9,Rc**2-(ri*1.02)**2));tc=np.arcsin(ri*1.02/Rc)
    pf=[(Rc*np.sin(t),zc+Rc*np.cos(t)) for t in np.linspace(0,tc,24)];pb=[(ri*1.02*np.cos(t),zl-R*0.42*np.sin(t)) for t in np.linspace(0,np.pi/2,14)[1:]]
    pr=np.array(pf+pb);kk=len(pr)-1
    def fc(U,V):
        t=V*kk;r=np.interp(t,np.arange(kk+1),pr[:,0]);h=np.interp(t,np.arange(kk+1),pr[:,1]);a=2*np.pi*U;return np.stack([r*np.cos(a),r*np.sin(a),h],-1)
    m=grid(72,kk,fc);ctr=np.array([0,0,zl]); 
    if np.einsum('ij,ij->i',m.N,m.P-ctr).mean()<0: m.F=m.F[:,::-1];m.N=-m.N
    out.append(('cornea',m))
    # 虹彩: 放射状の繊維を頂点色+起伏で
    nu,nv=360,40;rp=ri*0.36;zi=zl-R*0.035;ph=rng.uniform(0,2*np.pi,24);fr=rng.integers(18,95,24);am=rng.uniform(.3,1,24)
    def fi(U,V): 
        a=2*np.pi*U;r=rp+(ri*1.0-rp)*V;h=0.00012*np.sin(V*np.pi*3)+sum(0.000018*A*np.sin(F*a+p+3*V) for A,F,p in zip(am,fr,ph))*np.sin(np.pi*V);return np.stack([r*np.cos(a),r*np.sin(a),zi-R*0.05*(1-V)+h],-1)
    m=grid(nu,nv,fi);a=m.UV[:,0]*2*np.pi;v=m.UV[:,1];f=sum(A*np.sin(F*a+p+2.5*np.sin(3*v+p)) for A,F,p in zip(am,fr,ph))/np.sqrt((am**2).sum()/2);f=np.clip(0.5+0.28*f,0,1)
    L0,C0,H0=iris;L=L0*(0.72+0.62*f*(0.55+0.45*np.sin(np.pi*v)));edge=np.clip((v-0.80)/0.2,0,1);L=L*(1-0.72*edge**1.4);inner=np.exp(-((v-0.10)/0.16)**2);H=H0+(75-H0)*inner*0.0;Cc=np.full_like(L,C0)*(1-0.4*edge)
    col=oklch(np.clip(L,0.05,0.9),Cc,H);amb=oklch(np.clip(L*1.05,0.05,.9),0.09,72);m.C=col*(1-inner[:,None]*0.55)+amb*inner[:,None]*0.55
    if m.N[:,2].mean()<0: m.F=m.F[:,::-1];m.N=-m.N
    out.append(('iris',m))
    out.append(('pupil',grid(48,4,lambda U,V:np.stack([rp*1.08*V*np.cos(2*np.pi*U),rp*1.08*V*np.sin(2*np.pi*U),np.full_like(U,zi-R*0.075)],-1))))
    return [(n,m.xf(M=M,t=c)) for n,m in out]
def strip_columns(F):
    """睫毛ヘルパー帯(13列x5段の格子)を 列=根元→毛先 の頂点番号へほどく"""
    from collections import Counter,defaultdict
    vc=Counter(F.ravel().tolist());ec=Counter(tuple(sorted(map(int,x))) for f in F for x in zip(f,np.roll(f,-1)));nb=defaultdict(set);bn=defaultdict(set)
    for (i,j),c in ec.items():
        nb[i].add(j);nb[j].add(i)
        if c==1: bn[i].add(j);bn[j].add(i)
    st=[v for v,c in vc.items() if c==1][0];loop=[st];prev=None;cur=st
    while True:
        n=[x for x in bn[cur] if x!=prev][0];
        if n==st: break
        loop.append(n);prev,cur=cur,n
    cor=[i for i,v in enumerate(loop) if vc[v]==1]+[len(loop)];sides=[loop[cor[k]:cor[k+1]+1] if k<3 else loop[cor[3]:]+[loop[0]] for k in range(4)];sides=sorted(sides,key=len)[-2:]
    return sides,nb
def lashes(b,V,rng,lens=(0.0102,0.0046),num=(175,80)):
    """MakeHuman 付属の睫毛ヘルパー帯を案内に、1本ずつ曲線を生やす"""
    st=[]
    for sd in 'lr':
        ec=b.center(f'helper-{sd}-eye',V)
        for (row,nl,ln) in (('2',num[0],lens[0]),('1',num[1],lens[1])):
            sides,nb=strip_columns(b.G[f'helper-{sd}-eyelashes-{row}'][0]);sides.sort(key=lambda q:np.linalg.norm(V[q]-ec,axis=1).mean());root=sides[0];lv=[list(root)];used=set(root)
            for _ in range(4):
                nx=[]
                for v in lv[-1]:
                    c=[x for x in nb[v] if x not in used];nx.append(c[0] if len(c)==1 else (min(c,key=lambda x:np.linalg.norm(V[x]-V[v])) if c else v))
                used|=set(nx);lv.append(nx)
            G=V[np.array(lv)]                       # (5段,13列,3)
            if abs(G[0,0,0])>abs(G[0,-1,0]): G=G[:,::-1]   # 列は目頭→目尻
            cols=np.stack([spline(G[k],200) for k in range(5)]) # (5,200,3)
            for k in range(nl):
                t=(k+rng.uniform(0.1,0.9))/nl;t=0.05+0.95*t;i=int(t*199);c=cols[:,i];r=c[0];o=t;L=ln*(0.55+0.6*np.sin(np.pi*np.clip(o*0.72+0.12,0,1)))*rng.uniform(0.72,1.05);clump=np.round(t*nl/3.2)/nl*3.2
                out=np.sign(r[0]-0.0*ec[0]);up=1 if row=='2' else -1;f=nrm(c[2]-c[0]);side=np.array([out,0,0])*(0.75*(o-0.35))+np.array([np.sign(r[0]),0,0])*(clump-t)*2.5
                d=nrm(f*0.55+np.array([0,-0.10*up,1.0])*0.75+side);e=nrm(np.array([0,up,0.25])+side*0.9);s=np.linspace(0,1,9)[:,None];p=r+L*(d*(s-0.33*s**2)+e*(0.72 if up>0 else 0.45)*s**2.1)+rng.normal(0,0.03,3)*L*s**2;st.append(p)
    return st
def brows(b,V,rng,facef):
    st=[]
    for sg in (-1,1):
        e=b.center('helper-l-eye' if sg>0 else 'helper-r-eye',V)
        ctr=spline(np.array([[sg*0.0125,e[1]+0.0170],[sg*0.022,e[1]+0.0205],[sg*0.034,e[1]+0.0242],[sg*0.045,e[1]+0.0232],[sg*0.0555,e[1]+0.0165]]),200);ctr=np.column_stack([ctr,np.zeros(200)])
        for k in range(360):
            t=rng.beta(1.05,1.15);i=int(t*199);w=0.0030*np.clip(t/0.10,0.35,1)*(1-0.62*np.clip((t-0.42)/0.58,0,1)**1.1);off=rng.uniform(-1,1);p=ctr[i]+np.array([0,off*w,0]);tan=nrm(ctr[min(199,i+3)]-ctr[max(0,i-3)])
            up=np.array([0,1.0,0]);ang=(0.95-1.0*min(1,t/0.45))*0.9-off*0.28;d=tan*np.cos(ang)+up*np.sin(ang);L=0.0074*(0.7+0.4*np.sin(np.pi*min(1,t*1.1)))*rng.uniform(.55,1.1)*(1-0.35*max(0,t-0.75)/0.25);s=np.linspace(0,1,6)
            q=p[None]+np.outer(s,d)*L+np.outer(s**2,tan-d)*L*0.35;P=facef(q);n=0.0002+0.0012*np.sin(np.pi*np.clip(s,0,1))*0.6;P[:,2]+=n;st.append(P)
    return st
class FaceSurf:
    """顔前面を (x,y)->z で引く補間器"""
    def __init__(s,P,zmin):
        from scipy.interpolate import LinearNDInterpolator
        q=P[P[:,2]>zmin];s.f=LinearNDInterpolator(q[:,:2],q[:,2])
    def __call__(s,xy): xy=np.asarray(xy)[...,:2];z=s.f(xy);z=np.where(np.isnan(z),np.nanmean(z) if np.isfinite(z).any() else 0,z);return np.concatenate([xy,z[...,None]],-1)
def skin_material(s): s.mat('skin',type='skin',vcol=1,rough=0.50,f0=0.030,pore=0.16,epi=0.006,sat=0.78,musscale=1.0)
def eye_materials(s):
    s.mat('sclera',type='princ',vcol=1,rough=0.16,f0=0.035);s.mat('cornea',type='diel',clear=1);s.L[-1]+=' ';s.mat('iris',type='princ',vcol=1,rough=0.6,f0=0.02);s.mat('pupil',type='princ',lch=(0.10,0.02,290),rough=0.5,f0=0.0)
    s.mat('lash',type='hair',eum=7.5,phe=0.3,bm=0.3,bn=0.35);s.mat('brow',type='hair',eum=0.60,phe=0.4,bm=0.35,bn=0.4)
def build_head_preview(s):
    b=Body(FACE);V=b.V;F,FT=b.G['body'];A=skin_attr(b);P,Fq,UV,A2=subdivide(V,F,b.T,FT,A,2);m=quadmesh(P,Fq,UV,A2);skin_material(s);eye_materials(s);s.mesh('pf_body',m,'skin')
    rng=np.random.default_rng(3);fs=FaceSurf(P[(P[:,1]>1.3)],b.center('helper-l-eye')[2]-0.03);s.curves('pf_brow',brows(b,V,rng,fs),'brow',0.00005,0.3);s.curves('pf_lash',lashes(b,V,rng),'lash',0.00006,0.25)
    for sd in 'lr':
        i=np.unique(b.G[f'helper-{sd}-eye'][0]);q=V[i];c=(q.min(0)+q.max(0))/2;R=(np.ptp(q[:,0])+np.ptp(q[:,1]))/4;print('eye',sd,c,R)
        for n,mm in eyeball(c,[0.02 if sd=='r' else -0.02,-0.01,1],R*1.0,seed=5): s.mesh(f'pf_{sd}_{n}',mm,n)
    e=(b.center('helper-l-eye')+b.center('helper-r-eye'))/2;print('eyes',e,'height',P[:,1].max())
    s.mat('bg',type='princ',lch=(0.32,0.03,285),f0=0);s.mesh('pf_bg',box([-3,-0.1,-1.6],[3,3,-1.5]),'bg',flat=True)
    s.mat('key',type='emit',emit='curtain',lum=9);s.mat('fill',type='emit',emit='sky',lum=1.6);s.mat('rim',type='emit',emit='sky',lum=6)
    def quad(c,to,w,h): 
        z=nrm(np.array(to)-np.array(c));x=nrm(np.cross([0,1,0],z));y=np.cross(z,x);c=np.array(c);return Mesh([c-x*w-y*h,c+x*w-y*h,c+x*w+y*h,c-x*w+y*h],[[0,1,2],[0,2,3]])
    h=e+np.array([0,0,0]);s.mesh('pf_key',quad(h+[-1.0,0.7,1.2],h,0.4,0.4),'key',flat=True);s.mesh('pf_fill',quad(h+[1.6,0.1,1.0],h,0.8,0.8),'fill',flat=True);s.mesh('pf_rim',quad(h+[0.9,0.7,-1.0],h,0.25,0.4),'rim',flat=True)
    c=h+np.array([0,-0.02,0.0]);f=lambda v:','.join('%.5f'%x for x in v)
    s.raw(f'camera front p={f(c+[0,0.0,1.1])} at={f(c)} fov=17 w=480 h=560');s.raw(f'camera q p={f(c+[-0.62,0.02,0.9])} at={f(c+[0,0,0.03])} fov=17 w=480 h=560');s.raw(f'camera side p={f(c+[-1.1,0.0,0.1])} at={f(c+[0,0,0.03])} fov=17 w=480 h=560')
    s.raw(f'camera eye p={f(b.center("helper-l-eye")+[0,0.0,0.35])} at={f(b.center("helper-l-eye"))} fov=11 w=560 h=400')
