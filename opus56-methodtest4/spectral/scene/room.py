"""部屋・机・プリズム・小物。すべて立体メッシュ。色は OKLCH 宣言"""
import numpy as np
from geolib import *
import gems
SUN_EL=50.0; Z0=-0.29; PR=np.array([-0.75,0.905,Z0])     # プリズム中心
SUND=np.array([np.cos(np.radians(SUN_EL)),-np.sin(np.radians(SUN_EL)),0.0])
rs=np.random.default_rng(5)
def noise(h,w,beta=1.6,seed=0,ax=1,ay=1):
    """周期 1/f^beta ノイズ [0,1]"""
    r=np.random.default_rng(seed);f=np.hypot(np.fft.fftfreq(h)[:,None]*h*ay,np.fft.fftfreq(w)[None]*w*ax);f[0,0]=1;s=np.fft.ifft2(np.fft.fft2(r.normal(size=(h,w)))/f**beta*(f>0)).real;s=(s-s.mean())/s.std();return np.clip(0.5+s*0.2,0,1)
def ss(a,b,x): t=np.clip((x-a)/(b-a),0,1);return t*t*(3-2*t)
def tex_wood(name,base,n=1024,planks=6,seed=1,dark=0.55,herring=False):
    y,x=np.mgrid[0:n,0:n]/n;L0,C0,H0=base;pid=np.floor(x*planks);r=np.random.default_rng(seed).uniform(size=(planks,4));p=r[pid.astype(int)];w=noise(n,n,1.7,seed,6,0.7)-0.5;g=noise(n,n,1.0,seed+1,40,1.2);ring=0.5+0.5*np.sin((x*planks*9+w*7+p[...,0]*30)*2*np.pi*0.7)
    L=L0*(0.86+0.22*p[...,1])*(1-0.16*ring*(0.5+g))*(0.94+0.12*g);seam=np.minimum(np.mod(x*planks,1),1-np.mod(x*planks,1));L=L*(1-dark*np.exp(-(seam/0.012)**2));write_img(oklch(L,C0*(0.9+0.2*p[...,2]),H0+6*(p[...,3]-.5)),name);write_img(np.clip(0.5+0.35*(g-0.5)-0.45*np.exp(-(seam/0.012)**2)+0.05*ring,0,1),name+'_b');return f'data/{name}.tex',f'data/{name}_b.tex'
def tex_parquet(name,n=1536):
    """ヘリンボーンの床"""
    y,x=np.mgrid[0:n,0:n]/n;k=8;u=(x+y)*k/1;v=(x-y)*k/1
    W=4 # 板の長さ:幅
    i=np.floor(u);j=np.floor(v);s=np.mod(i-j,2*W);hor=s<W
    # 簡易: 市松の寄木(4枚1組)
    cu=np.floor(x*k);cv=np.floor(y*k);fu=x*k-cu;fv=y*k-cv;o=np.mod(cu+cv,2)==0;a=np.where(o,fu,fv);b=np.where(o,fv,fu);st=np.floor(a*5);r=np.random.default_rng(3).uniform(size=(k,k,5,3));p=r[cu.astype(int),cv.astype(int),np.clip(st,0,4).astype(int)]
    g1=noise(n,n,1.0,7,30,1);g2=noise(n,n,1.0,8,1,30);g=np.where(o,g1,g2);L=(0.40+0.09*p[...,0])*(0.86+0.28*g);e=np.minimum(np.mod(a*5,1),1-np.mod(a*5,1))/5;e2=np.minimum(b,1-b);gap=np.exp(-(np.minimum(e,e2)/0.004)**2)
    write_img(oklch(L*(1-0.6*gap),0.072+0.012*p[...,1],52+8*p[...,2]),name);write_img(np.clip(0.6+0.15*(g-.5)-0.5*gap,0,1),name+'_b');return f'data/{name}.tex',f'data/{name}_b.tex'
def tex_damask(name,n=1024,a=(0.40,0.055,255),b=(0.47,0.060,250)):
    """壁布: 左右対称の唐草。色差は控えめ(分光の帯を受けるスクリーンにもなる)"""
    y,x=np.mgrid[0:n,0:n]/n;k=3;X=np.mod(x*k,1)-.5;Y=np.mod(y*k+0.5*np.mod(np.floor(x*k),2),1)-.5;X=np.abs(X);r=np.hypot(X,Y*0.8);th=np.arctan2(Y,X)
    m=np.exp(-((r-0.10-0.05*np.cos(5*th))/0.022)**2)+np.exp(-((r-0.27-0.07*np.cos(3*th+1.0)-0.03*np.cos(9*th))/0.020)**2)+np.exp(-((np.hypot(X-0.33,Y-0.30)-0.07)/0.02)**2)+np.exp(-((np.hypot(X-0.36,Y+0.28)-0.05)/0.018)**2)+(r<0.05)
    m=np.clip(m,0,1);t=0.5+0.5*np.sin(y*n*np.pi/2.0);nn=noise(n,n,1.2,4);L=a[0]+(b[0]-a[0])*m+0.02*(nn-.5);write_img(oklch(L,a[1]+(b[1]-a[1])*m,a[2]+(b[2]-a[2])*m),name);write_img(np.clip(0.4+0.35*m+0.06*t,0,1),name+'_b');return f'data/{name}.tex',f'data/{name}_b.tex'
def tex_rug(name,n=1024):
    y,x=np.mgrid[0:n,0:n]/n*2-1;r=np.hypot(x,y);th=np.arctan2(y,x);base=np.zeros((n,n,3));c=lambda *q:oklch(*q);A=c(0.33,0.10,350);B=c(0.42,0.075,262);G=c(0.70,0.09,85);I=c(0.82,0.035,80)
    img=np.broadcast_to(A,(n,n,3)).copy();med=0.34+0.05*np.cos(8*th)+0.02*np.cos(16*th);img[r<med]=B;img[np.abs(r-med)<0.012]=G;pet=np.abs(np.sin(6*th))*0.20+0.06;img[r<pet]=I;img[r<pet*0.62]=A;img[r<0.05]=G
    fl=(np.sin(x*38)*np.sin(y*38)>0.72)&(r>0.42);img[fl]=G;fl2=(np.sin(x*38+1.6)*np.sin(y*38+1.6)>0.80)&(r>0.42);img[fl2]=I
    for lo,hi,cc in ((0.80,0.985,B),(0.815,0.825,G),(0.955,0.965,G)): img[(r>lo)&(r<hi)]=cc
    bb=(np.abs(np.sin(24*th))*0.05+0.865>r)&(r>0.865-0.03);img[bb]=I;img[r>0.985]=G
    nn=noise(n,n,0.6,9)[...,None];img=np.clip(img*(0.80+0.4*nn),0,1);write_img(img,name);write_img(noise(n,n,0.35,10),name+'_b');return f'data/{name}.tex',f'data/{name}_b.tex'
def panel(p0,p1,y0,y1,uvs=1.0,off=0.0):
    """p0->p1 (xz) の鉛直壁。室内側を向く(左手側が内側)"""
    a=np.array([p0[0],0,p0[1]],float);b=np.array([p1[0],0,p1[1]],float);L=np.linalg.norm(b-a);n=nrm(np.cross(b-a,[0,1,0]));P=np.array([a+[0,y0,0],b+[0,y0,0],b+[0,y1,0],a+[0,y1,0]])+n*off;return Mesh(P,[[0,1,2],[0,2,3]],None,np.array([[0,y0],[L,y0],[L,y1],[0,y1]])*uvs)
def extrude_path(prof,p0,p1):
    """断面 prof[(奥行,高さ)] を p0->p1 に沿って押し出す(モールディング)"""
    a=np.array([p0[0],0,p0[1]],float);b=np.array([p1[0],0,p1[1]],float);n=nrm(np.cross(b-a,[0,1,0]));q=np.array(prof,float);A=a+n*q[:,:1]+np.array([0,1,0])*q[:,1:];B=b+n*q[:,:1]+np.array([0,1,0])*q[:,1:];k=len(q);P=np.concatenate([A,B]);F=[]
    for i in range(k-1): F+=[[i,i+k,i+k+1],[i,i+k+1,i+1]]
    m=Mesh(P,F);c=np.cross(P[F[0][1]]-P[F[0][0]],P[F[0][2]]-P[F[0][0]]);return m
def rounded_box(c,h,r,n=5):
    """面取り箱: 球を各隅へ引き伸ばす"""
    g=sphere([0,0,0],1.0,4*n,2*n);s=np.sign(np.where(np.abs(g.P)<1e-6,0,g.P));P=np.array(c)+s*(np.array(h)-r)+g.P*r;return Mesh(P,g.F,g.N)
def candle_flame(c,h=0.034,r=0.0062,lean=0):
    pr=spline([(0.0005,0),(r*0.75,h*0.10),(r,h*0.28),(r*0.72,h*0.55),(r*0.30,h*0.82),(0.0003,h)],26);m=lathe(pr,20);y=m.P[:,1]/h;m.P[:,0]+=lean*y**2*h;br=np.clip(0.16+1.5*ss(0.10,0.40,y)*(1-0.55*ss(0.7,1.0,y)),0,2);m.C=np.stack([br]*3,1);return m.xf(t=c)
def candle(s,name,c,h,r=0.011,lean=0.0,wick=True):
    seed=abs(hash(name))%1000;q=np.random.default_rng(sum(map(ord,name)));pr=spline([(r*1.02,0),(r,h*0.3),(r*0.985,h*0.9),(r*1.0,h-0.0015),(r*0.80,h+0.0005),(r*0.45,h-0.0025),(0.0006,h-0.003)],60);m=lathe(pr,48);
    # 蝋だれ
    th=np.arctan2(m.P[:,2],m.P[:,0]);y=m.P[:,1]/h
    for _ in range(6): a0=q.uniform(-np.pi,np.pi);ln=q.uniform(0.12,0.55);w=q.uniform(.13,.24);d=np.exp(-(np.angle(np.exp(1j*(th-a0)))/w)**2)*ss(1-ln,1-ln+0.05,y)*(y<0.999);m.P[:,[0,2]]*=(1+0.13*d)[:,None]
    s.mesh(name+'_wax',m.smooth().xf(t=c),'wax');s.mesh(name+'_wick',tube([[0,h-0.003,0],[0.0003,h+0.004,0],[0.0012+lean*.01,h+0.008,0]],0.0006,6).xf(t=c),'wick');s.mesh(name+'_flame',candle_flame([0,h+0.0045,0],lean=lean).xf(t=c),'flame',flat=False)
def materials(s):
    m=s.mat
    t,b=tex_damask('damask');m('wall',type='princ',tex=t,bump=b,bumph=0.0008,rough=0.62,f0=0.035)
    m('screen',type='princ',lch=(0.90,0.018,85),rough=0.8,f0=0.02)
    t,b=tex_wood('woodpanel',(0.46,0.07,48),planks=4,seed=3);m('panel',type='princ',tex=t,bump=b,bumph=0.0006,rough=0.36,f0=0.045)
    t,b=tex_wood('woodtable',(0.40,0.085,40),planks=5,seed=8,dark=0.25);m('table',type='princ',tex=t,bump=b,bumph=0.00012,rough=0.20,f0=0.045)
    t,b=tex_parquet('parquet');m('floor',type='princ',tex=t,bump=b,bumph=0.0006,rough=0.30,f0=0.045)
    t,b=tex_rug('rug');m('rug',type='princ',tex=t,bump=b,bumph=0.0012,rough=0.9,f0=0.0,sheen=0.25,sheenlch=(0.75,0.05,20),sheenr=0.4)
    m('ceil',type='princ',lch=(0.55,0.03,75),rough=0.8,f0=0.02);m('stone',type='princ',lch=(0.72,0.022,80),rough=0.7,f0=0.03)
    m('brass',type='cond',n='n_brass',k='k_brass',rough=0.24);m('goldp',type='cond',n='n_au',k='k_au',rough=0.16);m('silver',type='cond',n='n_ag',k='k_ag',rough=0.14);m('mirror',type='cond',n='n_ag',k='k_ag',rough=0.0)
    m('prism',type='diel',n='sf11',caster=1)
    for i,(n,ior,ab,sc) in enumerate([('diamond','diamond',None,0),('sapphire','corundum','a_sapphire',0.85),('ruby','corundum','a_ruby',0.75),('emerald','beryl','a_emerald',0.55),('amethyst','quartz','a_amethyst',0.65),('aqua','beryl','a_aqua',0.55),('topaz','spinel','a_topaz',0.4)]): m(n,type='diel',n=ior,caster=2+i,**({'abs':ab,'absscale':sc} if ab else {}))
    m('crystal',type='diel',n='bk7',caster=10)
    m('velvet',type='princ',lch=(0.26,0.085,290),rough=0.9,f0=0,sheen=0.55,sheenlch=(0.62,0.12,292),sheenr=0.32);m('curtain',type='princ',lch=(0.34,0.105,12),rough=0.9,f0=0,sheen=0.45,sheenlch=(0.6,0.12,15),sheenr=0.35)
    m('wax',type='sss',lch=(0.93,0.035,85),mfp=0.0022,rough=0.42,f0=0.035);m('wick',type='princ',lch=(0.16,0.01,50),rough=0.9,f0=0);m('flame',type='emit',emit='flame',lum=1500,photon=1,vcol=1)
    m('film',type='shell',film='water');m('oilwater',type='filmw',film='oil',n='water',abs='a_aqua',absscale=0.01);m('obsidian',type='princ',lch=(0.17,0.012,285),rough=0.14,f0=0.05);m('paper',type='princ',lch=(0.88,0.03,85),rough=0.8,f0=0.02)
    for k,q in enumerate([(0.38,0.09,25),(0.36,0.07,255),(0.42,0.07,150),(0.45,0.08,75),(0.34,0.08,320)]): m(f'book{k}',type='princ',lch=q,rough=0.5,f0=0.04)
def bubble(s,name,c,r,seed,t0=250,t1=620,top=60):
    """シャボン玉: 膜厚[nm]は上が薄く下が厚い(排液) + 渦の流れ"""
    q=np.random.default_rng(seed);m=sphere([0,0,0],1.0,220,110);P=m.P;W=P.copy()
    for k in range(4): a=nrm(q.normal(size=3));f=q.uniform(1.5,4.0)*(1+0.6*k);ph=q.uniform(0,6.28);W=W+0.22/(1+0.5*k)*np.cross(a,P)*np.sin(f*(W@nrm(q.normal(size=3)))+ph)[:,None]
    y=(1-W[:,1])/2;n=sum(np.sin(q.uniform(3,9)*(W@nrm(q.normal(size=3)))*1.0+q.uniform(0,6.28))/(k+1.5) for k in range(5));d=top+(t0-top)*ss(0,0.10,y)+(t1-t0)*np.clip(y,0,1)**0.9+48*n*ss(0.02,0.25,y);m.C=np.stack([np.clip(d,12,1400)]*3,1);s.mesh(name,m.xf(scale=[r*1.0,r*0.985,r*1.0],t=c),'film')
def oil_dish(s,c,r):
    """黒曜石の浅鉢に張った水 + 香油の薄膜(膜厚の等高線が色の縞になる)"""
    pr=spline([(0.004,0.0),(r*0.42,0.0),(r*0.50,0.006),(r*0.62,0.016),(r*0.98,0.034),(r*1.03,0.040),(r*1.0,0.043),(r*0.95,0.040),(r*0.60,0.022),(r*0.30,0.0145),(0.0005,0.013)],120);s.mesh('dish',lathe(pr,120).xf(t=c),'obsidian')
    n=360;y,x=np.mgrid[0:n+1,0:n+1]/n*2-1;q=np.random.default_rng(4);R=r*0.915;hw=0.0355
    def f(U,V): a=2*np.pi*U;return np.stack([R*V*np.cos(a),np.full_like(U,hw)+0.0009*ss(0.93,1,V),-R*V*np.sin(a)],-1)
    m=grid(480,240,f);X=m.P[:,[0,2]]/R;W=X.copy()
    for k in range(6): cc=q.uniform(-.7,.7,2);D=W-cc;rr=np.hypot(D[:,0],D[:,1]);a=q.uniform(-1,1)*2.6*np.exp(-(rr/0.42)**2);W=cc+np.stack([D[:,0]*np.cos(a)-D[:,1]*np.sin(a),D[:,0]*np.sin(a)+D[:,1]*np.cos(a)],1)
    rr=np.hypot(W[:,0]-0.12,W[:,1]+0.08);d=620*np.exp(-(rr/0.52)**2)+150+90*np.sin(5*W[:,0]+3*np.sin(3*W[:,1]))+50*np.sin(9*W[:,1]+2*W[:,0]);rim=np.hypot(X[:,0],X[:,1]);d=d*(1-ss(0.86,0.99,rim)*0.9)
    if m.N[:,1].mean()<0: m.F=m.F[:,::-1];m.N=-m.N
    m.C=np.stack([np.clip(d,5,1300)]*3,1);s.mesh('oil',m.xf(t=c),'oilwater')
def prism_rig(s):
    """SF11 正三角プリズムを真鍮の軛で支える。頂点は下向き(基底が上)で屈折光は上へ跳ねる"""
    side=0.060;L=0.125;ang=-16.0;r=side/np.sqrt(3);a=np.radians([270,30,150]);ch=0.0011   # 稜線の面取り
    Q=[]
    for t in a:
        for d in (-1,1): u=np.array([np.cos(t),np.sin(t)]);v=np.array([-u[1],u[0]]);Q.append(u*(r-ch)+v*d*ch*0.75)
    Q=np.array(Q);P=np.concatenate([np.column_stack([Q*0.985,np.full(6,-L/2)]),np.column_stack([Q,np.full(6,-L/2+0.0009)]),np.column_stack([Q,np.full(6,L/2-0.0009)]),np.column_stack([Q*0.985,np.full(6,L/2)])]);m=hull(P);M=rotm([0,0,1],ang);s.mesh('prism',m.xf(M=M,t=PR),'prism',flat=True)
    B=[];yb=0.755;zc=PR[2]
    base=lathe(spline([(0.0005,0.0),(0.052,0.0),(0.054,0.004),(0.050,0.009),(0.034,0.013),(0.016,0.020),(0.010,0.030),(0.0085,0.045),(0.011,0.050),(0.011,0.055),(0.0075,0.060),(0.007,0.072)],70),64).xf(t=[PR[0],yb,zc]);B.append(base)
    hz=L/2+0.010;yk=yb+0.070;arc=[[PR[0],PR[1]+0.004,zc-hz]]
    pts=spline([[PR[0],PR[1]+0.012,zc-hz],[PR[0],PR[1]-0.03,zc-hz],[PR[0],yk+0.012,zc-hz*0.80],[PR[0],yk,zc-hz*0.3],[PR[0],yk,zc+hz*0.3],[PR[0],yk+0.012,zc+hz*0.80],[PR[0],PR[1]-0.03,zc+hz],[PR[0],PR[1]+0.012,zc+hz]],90);B.append(tube(pts,0.0042,14))
    for sg in (-1,1):
        cap=lathe([(0.0004,0),(0.016,0),(0.017,0.0015),(0.017,0.004),(0.0145,0.0055),(0.007,0.0065),(0.007,0.016),(0.0105,0.017),(0.0105,0.024),(0.0085,0.0255),(0.0004,0.0258)],48);R=rotm([1,0,0],90*sg);cap=cap.split(35);B.append(cap.xf(M=R,t=[PR[0],PR[1],zc+sg*(L/2+0.0006)]))
    for i,b in enumerate(B): s.mesh(f'rig{i}',b,'brass')
def gem_tray(s,c):
    """ビロードのクッション盆と宝石。面積の配置と沈み込みは手置き"""
    w,d=0.150,0.105;G=[('diamond',(-0.070,0.012),0.0125,'br',0,{}),('sapphire',(-0.018,0.030),0.0115,'ov',20,{}),('ruby',(0.034,0.018),0.0100,'cu',10,{}),('emerald',(0.012,-0.030),0.0125,'st',-18,{}),('amethyst',(-0.045,-0.040),0.0095,'br',30,{}),('aqua',(0.078,-0.022),0.0115,'st',25,{}),('topaz',(0.085,0.040),0.0088,'ov',-35,{})]
    def f(U,V):
        x=(U*2-1);z=(V*2-1);h=0.020*(1-np.abs(x)**5)*(1-np.abs(z)**5)+0.0006*np.sin(9*x+4*z);X=x*w*0.95;Z=z*d*0.95
        for n,p,r,k,rt,_ in G: q=np.hypot(X-p[0],Z-p[1]);h=h-0.0045*np.exp(-(q/(r*1.0))**2)+0.0008*np.exp(-((q-r*1.7)/(r*0.7))**2)
        return np.stack([X,h,Z],-1)
    m=grid(200,140,f)
    if m.N[:,1].mean()<0: m.F=m.F[:,::-1];m.N=-m.N
    c=np.array(c,float);s.mesh('cushion',m.xf(t=c+[0,0.010,0]),'velvet');P=[]
    for t in np.linspace(0,2*np.pi,161): x=np.cos(t);z=np.sin(t);k=(np.abs(x)**8+np.abs(z)**8)**(-1/8);P.append([x*k*w,0.016,z*k*d])
    s.mesh('tray_rim',tube(P,0.0055,14,cap=False).xf(t=c),'goldp');s.mesh('tray_base',rounded_box(c+[0,0.006,0],[w,0.006,d],0.004),'goldp')
    info={}
    for n,p,r,k,rt,_ in G:
        g={'br':lambda:gems.brilliant(),'ov':lambda:gems.brilliant(sx=1.0,sy=0.78,table=0.56),'cu':lambda:gems.brilliant(table=0.58,sx=1.0,sy=0.92,ng=16),'st':lambda:gems.step()}[k]();lo=g.P[:,1].min()*r
        tilt=rotm([1,0,0],rs.uniform(6,16))@rotm([0,0,1],rs.uniform(-9,9))@rotm([0,1,0],rt);y=c[1]+0.010+0.0205-0.0045-lo*0.80;q=np.array([c[0]+p[0],y,c[2]+p[1]]);s.mesh('gem_'+n,g.xf(M=tilt,scale=[r]*3,t=q),n,flat=True);info[n]=(q,r)
    return info
def build(s):
    materials(s);I={}
    H=3.25;pts=[(-2.15,3.6),(-2.15,0.75),(-1.55,-2.05),(1.45,-2.05),(2.30,0.75),(2.30,3.6)]   # 台形平面の塔部屋
    wains=0.92
    s.mesh('floor',Mesh([[-3,0,-3],[3,0,-3],[3,0,4],[-3,0,4]],[[0,2,1],[0,3,2]],None,np.array([[-3,-3],[3,-3],[3,4],[-3,4]])*0.62),'floor',flat=True);s.mesh('ceil',Mesh([[-3,H,-3],[3,H,-3],[3,H,4],[-3,H,4]],[[0,1,2],[0,2,3]]),'ceil',flat=True)
    walls=[];pan=[];mol=[]
    segs=list(zip(pts[:-1],pts[1:]))
    for k,(a,b) in enumerate(segs):
        a,b=a,b;walls.append(panel(a,b,wains,H,0.9));L=np.hypot(b[0]-a[0],b[1]-a[1]);pan.append(panel(a,b,0,wains,1.0))
        for pr in ([(0,0),(0.022,0),(0.022,0.13),(0.016,0.145),(0.010,0.150),(0,0.160)],[(0,wains-0.03),(0.012,wains-0.03),(0.016,wains-0.012),(0.030,wains-0.004),(0.034,wains+0.008),(0.028,wains+0.020),(0,wains+0.024)],[(0,H-0.14),(0.015,H-0.14),(0.022,H-0.11),(0.050,H-0.055),(0.080,H-0.040),(0.085,H-0.012),(0.085,H)]): mol.append(extrude_path(pr,a,b).flat())
        n=max(1,int(round(L/0.52)));A=np.array(a);B=np.array(b)
        for i in range(n): # 鏡板の額縁
            u0=(i+0.12)/n;u1=(i+0.88)/n;p0=A+(B-A)*u0;p1=A+(B-A)*u1;nn=nrm(np.cross([B[0]-A[0],0,B[1]-A[1]],[0,1,0]));y0,y1=0.24,0.80;q=[]
            for (pp,yy) in ((p0,y0),(p1,y0),(p1,y1),(p0,y1),(p0,y0)): q.append([pp[0]+nn[0]*0.004,yy,pp[1]+nn[2]*0.004])
            for e0,e1 in zip(q[:-1],q[1:]): mol.append(tube(np.array([e0,e1]),0.009,8,cap=True).flat())
    s.mesh('walls',join(walls).flat(),'wall',flat=True);s.mesh('wains',join(pan).flat(),'panel',flat=True)
    for m in mol: m.UV=None
    j=join(mol);j.UV=np.stack([j.P[:,0]*0.7+j.P[:,2]*0.7,j.P[:,1]*2],1);s.mesh('mold',j,'panel',flat=True)
    rg=grid(96,1,lambda U,V:np.stack([0.30+1.55*V*np.cos(2*np.pi*U),np.full_like(U,0.012),-0.35-1.35*V*np.sin(2*np.pi*U)],-1));a=2*np.pi*rg.UV[:,0];v=rg.UV[:,1];rg.UV=np.stack([0.5+0.499*v*np.cos(a),0.5+0.499*v*np.sin(a)],1);s.mesh('rug',rg,'rug')
    # 机
    tc=np.array([-0.62,0,0.06]);top=lathe([(0.0005,0.755),(0.600,0.755),(0.612,0.750),(0.618,0.742),(0.612,0.733),(0.596,0.727),(0.590,0.718),(0.0005,0.718)][::-1],160);top.UV=top.P[:,[0,2]]*0.8+0.5
    if (top.N[:,1]*(top.P[:,1]-0.737)).mean()<0: top.F=top.F[:,::-1];top.N=-top.N
    s.mesh('table_top',top.split(30).xf(t=tc),'table');leg=lathe(spline([(0.028,0.05),(0.034,0.09),(0.026,0.14),(0.040,0.24),(0.058,0.36),(0.050,0.46),(0.030,0.54),(0.036,0.60),(0.070,0.68),(0.12,0.722)],90),48);leg.UV=leg.UV*[1,1.5];s.mesh('table_leg',leg.xf(t=tc),'table')
    for k in range(3): a=np.radians(90+120*k);u=np.array([np.cos(a),0,np.sin(a)]);t=tube([tc+[0,0.16,0]+u*0.02,tc+[0,0.17,0]+u*0.12,tc+[0,0.10,0]+u*0.26,tc+[0,0.035,0]+u*0.36,tc+[0,0.028,0]+u*0.42],[0.028,0.026,0.022,0.020,0.024],14);s.mesh(f'table_foot{k}',t,'table')
    prism_rig(s);I['gems']=gem_tray(s,[-0.50,0.755,0.36]);oil_dish(s,[-0.13,0.755,0.22],0.085)
    # 燭台
    def candelabra(n,c,arms,h):
        c=np.array(c,float);s.mesh(n+'_b',lathe(spline([(0.0005,0),(0.062,0),(0.064,0.006),(0.050,0.014),(0.020,0.026),(0.012,0.045),(0.018,0.060),(0.010,0.075),(0.008,h*0.55),(0.016,h*0.60),(0.008,h*0.66),(0.007,h*0.92),(0.013,h),(0.019,h+0.008),(0.0125,h+0.012),(0.0115,h+0.012),(0.0115,h+0.002),(0.0005,h+0.002)],150),48).xf(t=c),'brass');candle(s,n+'_c0',c+[0,h+0.002,0],0.13)
        for k in range(arms):
            a=2*np.pi*(k+0.25)/arms;u=np.array([np.cos(a),0,np.sin(a)]);R=0.105;e=c+u*R+[0,h*0.86,0];s.mesh(f'{n}_a{k}',tube(spline([c+[0,h*0.60,0],c+u*R*0.45+[0,h*0.50,0],c+u*R*0.95+[0,h*0.62,0],e],40),0.0040,12),'brass');s.mesh(f'{n}_p{k}',lathe(spline([(0.0005,-0.006),(0.007,-0.004),(0.022,0.004),(0.023,0.006),(0.013,0.005),(0.0125,0.018),(0.0115,0.018),(0.0115,0.004),(0.0005,0.004)],60),36).xf(t=e),'brass');candle(s,f'{n}_c{k+1}',e+[0,0.004,0],0.095+0.02*np.sin(3*k+1),lean=0.05*np.sin(5*k))
    candelabra('cb1',[-1.02,0.755,0.10],3,0.26);candelabra('cb2',[1.18,0.93,-1.80],3,0.24)
    # 奥の飾り棚(右奥) と本
    s.mesh('side_top',rounded_box([1.0,0.905,-1.80],[0.48,0.022,0.20],0.010),'table');s.mesh('side_body',rounded_box([1.0,0.46,-1.80],[0.44,0.43,0.17],0.010),'panel');bx=0.62;r=np.random.default_rng(8)
    for k in range(7): w=r.uniform(.016,.034);hh=r.uniform(.17,.24);s.mesh(f'bk{k}',rounded_box([bx+w,0.927+hh/2,-1.84],[w*0.96,hh/2,0.075],0.004),f'book{k%5}');bx+=2*w
    # 鏡(奥壁中央左)
    mc=np.array([-0.55,1.72,-2.035]);s.mesh('mirror',grid(96,1,lambda U,V:np.stack([0.36*V*np.cos(2*np.pi*U),0.50*V*np.sin(2*np.pi*U),np.zeros_like(U)],-1)).xf(t=mc+[0,0,0.012]),'mirror');t=np.linspace(0,2*np.pi,181);s.mesh('mirror_f',tube(np.stack([0.385*np.cos(t),0.525*np.sin(t),0*t+0.012],1),0.028,18,cap=False).xf(t=mc),'goldp')
    for k in range(40): a=2*np.pi*k/40;s.mesh(f'mf{k}',sphere(mc+[0.425*np.cos(a),0.565*np.sin(a),0.016],0.013 if k%2 else 0.019,14,8),'goldp')
    # 左の鎧戸(閉じた窓): スリットから陽が差す
    a,b=np.array(pts[1]),np.array(pts[2]);u=nrm(np.array([b[0]-a[0],0,b[1]-a[1]]));nn=nrm(np.cross(u,[0,1,0]));o=np.array([a[0],0,a[1]]);Lw=np.linalg.norm(b-a)
    tz=lambda z:(a[1]-z)/(a[1]-b[1])*Lw; apx=lambda z:a[0]+(b[0]-a[0])*(a[1]-z)/(a[1]-b[1])
    sh=[];wc=tz(Z0+0.30);
    for i in range(-2,3): sh.append((o+u*(wc+i*0.17)+nn*0.018,0.08))
    Rw=np.stack([u,[0,1,0],np.cross(u,[0,1,0])],1)
    for i,(c,w) in enumerate(sh): m=rounded_box([0,0,0],[w,0.88,0.016],0.006);m.UV=np.stack([m.P[:,0]*2,m.P[:,1]],1);s.mesh(f'shut{i}',m.xf(M=Rw,t=c+[0,2.05,0]),'panel')
    # 太陽の開口: 絵として板の表面(室内側)に置く
    def ap(name,target,hw,hz,E,frac):
        x=apx(target[2])+0.055;t=(target[0]-x)/SUND[0];c=np.array(target)-SUND*t;v=np.cross(SUND,[0,0,1.]);s.raw(f"aperture {name} c={','.join('%.6f'%q for q in c)} u={','.join('%.6f'%q for q in v*hw)} v=0,0,{hz} E={E} spd=sun frac={frac} glint=0.02");I[name]=c
        q=np.array([[-1,-1],[1,-1],[1,1],[-1,1.]]);P=np.array([c+v*hw*a_+np.array([0,0,1])*hz*b_-SUND*0.004 for a_,b_ in q]);s.mesh('hole_'+name,Mesh(P,[[0,1,2],[0,2,3]]).flat(),'hole',flat=True);fr=np.vstack([P*1.0,P[:1]]);s.mesh('holef_'+name,tube(np.array([c+(p-c)*1.12 for p in fr])-SUND*0.004,0.006,8,cap=False),'brass')
    s.mat('hole',type='emit',emit='sun',lum=60)
    ap('sunA',PR+np.array([-0.0195*np.cos(np.radians(-16)),0.004,0]),0.0085,0.048,5200,3);d=I['gems']['diamond'][0];ap('sunB',d,0.016,0.018,2600,2)
    s.raw(f"sundir sun d={','.join('%.6f'%q for q in SUND)}")
    # シャボン玉
    for k,(c,r) in enumerate([((-0.12,1.86,-0.10),0.062),((0.20,2.12,-0.55),0.045),((1.28,1.86,-0.30),0.070),((1.02,1.30,0.42),0.048),((-0.42,1.45,0.30),0.030),((-1.15,1.75,-0.75),0.055)]): bubble(s,f'bub{k}',c,r,30+k,t0=[220,300,180,260,340,240][k],t1=[640,780,560,700,860,620][k])
    # 画面外の光: 暖色の大窓(カーテン越しの夕日) と 寒色の天空光
    s.mat('key',type='emit',emit='curtain',lum=6.5);s.mat('skyl',type='emit',emit='sky',lum=2.0);s.mat('skyb',type='emit',emit='sky',lum=2.6)
    def quad(c,to,w,h): 
        z=nrm(np.array(to,float)-np.array(c));x=nrm(np.cross([0,1,0],z));y=np.cross(z,x);c=np.array(c,float);return Mesh([c-x*w-y*h,c+x*w-y*h,c+x*w+y*h,c-x*w+y*h],[[0,1,2],[0,2,3]])
    s.mesh('L_key',quad([-1.75,2.35,2.35],[0.5,1.2,-0.4],0.42,0.62),'key',flat=True);s.mesh('L_sky',quad([2.15,2.0,2.4],[0.4,1.1,-0.4],0.55,0.75),'skyl',flat=True);s.mesh('L_top',quad([0.4,3.18,-1.35],[0.45,0,-0.9],0.45,0.30),'skyb',flat=True)
    for i,n in enumerate(['prism','diamond','sapphire','ruby','emerald','amethyst','aqua','topaz']):
        if n=='prism': c,r=PR,0.075
        else: c,r=I['gems'][n]; r=r*1.05
        s.raw(f"caster {1+i} s={c[0]:.5f},{c[1]:.5f},{c[2]:.5f},{r:.5f}")
    return I
