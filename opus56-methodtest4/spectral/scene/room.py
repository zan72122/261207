"""部屋・机・プリズム・小物。すべて立体メッシュ。色は OKLCH 宣言"""
import numpy as np
from geolib import *
import gems
SUN_EL=50.0; Z0=-0.193; PR=np.array([-0.75,0.905,-0.2460])     # プリズム中心
ZB=-0.3305                                # 奥の細い光(姫の手が受ける)の中心。手前の光は Z0 を通って壁へ抜ける
SUND=np.array([np.cos(np.radians(SUN_EL)),-np.sin(np.radians(SUN_EL)),0.0])
rs=np.random.default_rng(5)
from ornament import ss,noise
import ornament as orn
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
    g=sphere([0,0,0],1.0,4*n,2*n);s=np.sign(np.where(np.abs(g.P)<1e-6,0,g.P));P=np.array(c)+s*(np.array(h)-r)+g.P*r;return Mesh(P,g.F,g.N,np.stack([(P[:,0]+P[:,2])*0.9+0.13,P[:,1]*0.9],1))
def candle_flame(c,h=0.034,r=0.0062,lean=0,dim=1.0):
    pr=spline([(0.0005,0),(r*0.75,h*0.10),(r,h*0.28),(r*0.72,h*0.55),(r*0.30,h*0.82),(0.0003,h)],26);m=lathe(pr,20);y=m.P[:,1]/h;m.P[:,0]+=lean*y**2*h;br=np.clip(0.16+1.5*ss(0.10,0.40,y)*(1-0.55*ss(0.7,1.0,y)),0,2);m.C=np.stack([br*dim]*3,1);return m.xf(t=c)
def candle(s,name,c,h,r=0.011,lean=0.0,wick=True,dim=1.0):
    seed=abs(hash(name))%1000;q=np.random.default_rng(sum(map(ord,name)));pr=spline([(r*1.02,0),(r,h*0.3),(r*0.985,h*0.9),(r*1.0,h-0.0015),(r*0.80,h+0.0005),(r*0.45,h-0.0025),(0.0006,h-0.003)],60);m=lathe(pr,48);
    # 蝋だれ
    th=np.arctan2(m.P[:,2],m.P[:,0]);y=m.P[:,1]/h
    for _ in range(6): a0=q.uniform(-np.pi,np.pi);ln=q.uniform(0.12,0.55);w=q.uniform(.13,.24);d=np.exp(-(np.angle(np.exp(1j*(th-a0)))/w)**2)*ss(1-ln,1-ln+0.05,y)*(y<0.999);m.P[:,[0,2]]*=(1+0.13*d)[:,None]
    s.mesh(name+'_wax',m.smooth().xf(t=c),'wax');s.mesh(name+'_wick',tube([[0,h-0.003,0],[0.0003,h+0.004,0],[0.0012+lean*.01,h+0.008,0]],0.0006,6).xf(t=c),'wick');s.mesh(name+'_flame',candle_flame([0,h+0.0045,0],lean=lean,dim=dim).xf(t=c),'flame',flat=False)
def materials(s):
    m=s.mat
    t,b=orn.damask('damask',(0.345,0.072,264),(0.44,0.080,258));m('wall',type='princ',tex=t,bump=b,bumph=0.0006,rough=0.52,f0=0.040,sheen=0.10,sheenlch=(0.7,0.05,250),sheenr=0.4)
    m('screen',type='princ',lch=(0.70,0.016,85),rough=0.8,f0=0.02)
    t,b=orn.wood('woodpanel',(0.345,0.046,58),planks=4,seed=3);m('panel',type='princ',tex=t,bump=b,bumph=0.0006,rough=0.36,f0=0.045)
    t,b=orn.tabletop('tabletop');m('table',type='princ',tex=t,bump=b,bumph=0.00012,rough=0.20,f0=0.045)
    t,b=orn.herring('parquet');m('floor',type='princ',tex=t,bump=b,bumph=0.0006,rough=0.30,f0=0.045)
    t,b=orn.rug('rug');m('rug',type='princ',tex=t,bump=b,bumph=0.0012,rough=0.9,f0=0.0,sheen=0.25,sheenlch=(0.75,0.05,20),sheenr=0.4)
    t,b=orn.wood('woodleg',(0.30,0.055,46),planks=1,seed=12);m('leg',type='princ',tex=t,bump=b,bumph=0.0001,rough=0.24,f0=0.045);m('ceil',type='princ',lch=(0.55,0.03,75),rough=0.8,f0=0.02);m('stone',type='princ',lch=(0.72,0.022,80),rough=0.7,f0=0.03)
    m('brass',type='cond',n='n_brass',k='k_brass',rough=0.24);m('goldp',type='cond',n='n_au',k='k_au',rough=0.16);m('silver',type='cond',n='n_ag',k='k_ag',rough=0.14);m('mirror',type='cond',n='n_ag',k='k_ag',rough=0.0)
    m('prism',type='diel',n='sf11',caster=1)
    for i,(n,ior,ab,sc) in enumerate([('diamond','diamond',None,0),('sapphire','corundum','a_sapphire',0.85),('ruby','corundum','a_ruby',0.75),('emerald','beryl','a_emerald',0.55),('amethyst','quartz','a_amethyst',0.65),('aqua','beryl','a_aqua',0.55),('topaz','spinel','a_topaz',0.4)]): m(n,type='diel',n=ior,caster=2+i,**({'abs':ab,'absscale':sc} if ab else {}))
    m('crystal',type='diel',n='bk7',caster=10)
    t,b=orn.velvet('velvet',(0.20,0.070,288));m('velvet',type='princ',tex=t,bump=b,bumph=0.00006,rough=0.9,f0=0,sheen=0.30,sheenlch=(0.45,0.10,290),sheenr=0.30);m('curtain',type='princ',lch=(0.34,0.105,12),rough=0.9,f0=0,sheen=0.45,sheenlch=(0.6,0.12,15),sheenr=0.35)
    m('wax',type='sss',lch=(0.93,0.035,85),mfp=0.0022,rough=0.42,f0=0.035);m('wick',type='princ',lch=(0.16,0.01,50),rough=0.9,f0=0);m('flame',type='emit',emit='flame',lum=1500,photon=1,vcol=1)
    m('film',type='shell',film='water');m('oilwater',type='filmw',film='oil',n='water',abs='a_aqua',absscale=0.01);m('obsidian',type='princ',lch=(0.17,0.012,285),rough=0.14,f0=0.05);m('paper',type='princ',lch=(0.88,0.03,85),rough=0.8,f0=0.02)
    for k,q in enumerate([(0.38,0.09,25),(0.36,0.07,255),(0.42,0.07,150),(0.45,0.08,75),(0.34,0.08,320)]): m(f'book{k}',type='princ',lch=q,rough=0.5,f0=0.04)
def bubble(s,name,c,r,seed,t0=250,t1=620,top=60):
    """シャボン玉: 膜厚[nm]は上が薄く下が厚い(排液) + 渦の流れ"""
    q=np.random.default_rng(seed);m=sphere([0,0,0],1.0,220,110);P=m.P;W=P.copy()
    for k in range(4): a=nrm(q.normal(size=3));f=q.uniform(1.5,4.0)*(1+0.6*k);ph=q.uniform(0,6.28);W=W+0.22/(1+0.5*k)*np.cross(a,P)*np.sin(f*(W@nrm(q.normal(size=3)))+ph)[:,None]
    y=(1-W[:,1])/2;n=sum(np.sin(q.uniform(3,9)*(W@nrm(q.normal(size=3)))*1.0+q.uniform(0,6.28))/(k+1.5) for k in range(5));d=top+(t0-top)*ss(0,0.10,y)+(t1-t0)*np.clip(y,0,1)**0.9+48*n*ss(0.02,0.25,y);m.C=np.stack([np.clip(d,12,1400)]*3,1);s.mesh(name,m.xf(scale=[r*1.0,r*0.985,r*1.0],t=c),'film')
def drape(s,n,put,R,top,y0,tie=0.35,sides=(-1,1),w0=0.34,mat='curtain'):
    """襞を寄せ、途中を金の輪でたくし上げたカーテン。put は壁局所座標(横,高さ,手前)->部屋"""
    for sg in sides:
        def dr(U,V):
            y=top-(top+y0-0.03)*V;gt=np.exp(-((y-tie)/0.42)**2);wd=w0*(1-0.58*gt)+0.05;x=sg*(R+0.11+(U*(wd-0.0))+0.05*gt);z=0.078+0.030*np.sin(2*np.pi*U*7+0.6*np.sin(3*V+sg))*(1-0.35*gt)+0.010*np.sin(2*np.pi*U*3+5*V);return np.stack([x,y,z],-1)
        s.mesh(f'{n}_cur{sg+1}',put(grid(170,70,dr)),mat);cx=R+0.11+0.05+(w0*0.42+0.05)/2;s.mesh(f'{n}_tie{sg+1}',put(tube(np.array([[sg*(cx+(w0*0.21+0.045)*np.cos(a)),tie+0.012*np.sin(a),0.078+0.047*np.sin(a)] for a in np.linspace(0,2*np.pi,41)]),0.008,8,cap=False)),'goldp')
    s.mesh(n+'_rod',put(join([tube([[-R-w0-0.14,top+0.01,0.078],[R+w0+0.14,top+0.01,0.078]],0.012,14)]+[sphere([sg*(R+w0+0.16),top+0.01,0.078],0.024,20,12) for sg in (-1,1)])),'goldp')
def chandelier(s,c,arms=8,R=0.27):
    """真鍮の腕木 + 鉛ガラス(SF10)のカット飾り。房飾りはすべて実形状で分散する"""
    c=np.array(c,float);s.mat('lead',type='diel',n='sf10',clear=1);B=[];G=[];dr=gems.rose_drop(8).flat();bead=gems.rose_drop(6).flat();q=np.random.default_rng(17)
    B.append(lathe(spline([(0.0005,-0.16),(0.010,-0.155),(0.014,-0.140),(0.008,-0.125),(0.022,-0.100),(0.034,-0.070),(0.020,-0.040),(0.010,-0.020),(0.012,0.05),(0.026,0.09),(0.030,0.12),(0.012,0.16),(0.008,0.30),(0.012,0.33),(0.006,0.36),(0.005,1.2)],160),40).xf(t=c))
    def drop(p,l,w): G.append(dr.xf(M=rotm([0,1,0],q.uniform(0,45)),scale=[w,l*0.40,w],t=np.asarray(p)-[0,l*0.70+0.004,0]));B.append(tube([p,np.asarray(p)-[0,0.006,0]],0.0006,5))
    for k in range(arms):
        a=2*np.pi*(k+0.35)/arms;u=np.array([np.cos(a),0,np.sin(a)]);e=c+u*R+[0,0.03,0];B.append(tube(spline([c+u*0.022+[0,-0.07,0],c+u*R*0.40+[0,-0.125,0],c+u*R*0.86+[0,-0.085,0],e],44),0.0046,12));B.append(lathe(spline([(0.0005,-0.010),(0.008,-0.008),(0.026,0.002),(0.030,0.006),(0.028,0.007),(0.013,0.004),(0.0125,0.020),(0.0112,0.020),(0.0112,0.004),(0.0005,0.004)],70),36).xf(t=e));candle(s,f'ch_c{k}',e+[0,0.004,0],0.085+0.012*np.sin(5*k),r=0.0098,lean=0.05*np.sin(3*k),dim=0.28)
        v=np.array([-u[2],0,u[0]])
        for j in range(6): b=2*np.pi*j/6;drop(e+u*0.027*np.cos(b)+v*0.027*np.sin(b)+[0,0.001,0],0.040,0.0062)
        drop(c+u*R*0.40+[0,-0.128,0],0.052,0.0075)
        # 腕の間の数珠(懸垂線)
        a2=2*np.pi*(k+1.35)/arms;e2=c+np.array([np.cos(a2),0,np.sin(a2)])*R+[0,0.03,0];t=np.linspace(0,1,17)[1:-1];S=(e+(e2-e)*t[:,None])-np.outer(0.075*(1-(2*t-1)**2),[0,1,0]);
        for p in S: G.append(bead.xf(M=rotm([0,1,0],q.uniform(0,60)),scale=[0.0052,0.0040,0.0052],t=p-[0,0.001,0]))
        a3=a+np.pi/arms;u3=np.array([np.cos(a3),0,np.sin(a3)]);drop(c+u3*0.075+[0,-0.105,0],0.060,0.0080)
    ball=gems.brilliant(table=0.45,crown=48,pav=50,ng=16);G.append(ball.flat().xf(scale=[0.026]*3,t=c+[0,-0.192,0]));s.mesh('ch_brass',join([Mesh(b.P,b.F,b.N) for b in B]),'brass');s.mesh('ch_glass',join([Mesh(g.P,g.F) for g in G]),'lead',flat=True)
def oil_dish(s,c,r):
    """黒曜石の浅鉢に張った水 + 香油の薄膜(膜厚の等高線が色の縞になる)"""
    pr=spline([(0.004,0.0),(r*0.42,0.0),(r*0.50,0.006),(r*0.62,0.016),(r*0.98,0.034),(r*1.03,0.040),(r*1.0,0.043),(r*0.95,0.040),(r*0.60,0.022),(r*0.30,0.0145),(0.0005,0.013)],120);s.mesh('dish',lathe(pr,120).xf(t=c),'obsidian')
    n=360;y,x=np.mgrid[0:n+1,0:n+1]/n*2-1;q=np.random.default_rng(4);R=r*0.915;hw=0.0355
    def f(U,V): a=2*np.pi*U;return np.stack([R*V*np.cos(a),np.full_like(U,hw)+0.0009*ss(0.93,1,V),-R*V*np.sin(a)],-1)
    m=grid(480,240,f);X=m.P[:,[0,2]]/R;W=X.copy()
    for k in range(6): cc=q.uniform(-.7,.7,2);D=W-cc;rr=np.hypot(D[:,0],D[:,1]);a=q.uniform(-1,1)*2.6*np.exp(-(rr/0.42)**2);W=cc+np.stack([D[:,0]*np.cos(a)-D[:,1]*np.sin(a),D[:,0]*np.sin(a)+D[:,1]*np.cos(a)],1)
    rr=np.hypot(W[:,0]-0.12,W[:,1]+0.08);d=300*np.exp(-(rr/0.50)**2)+205+85*np.sin(5*W[:,0]+3*np.sin(3*W[:,1]))+34*np.sin(11*W[:,1]+2*W[:,0]);rim=np.hypot(X[:,0],X[:,1]);d=d*(1-ss(0.86,0.99,rim)*0.9)
    if m.N[:,1].mean()<0: m.F=m.F[:,::-1];m.N=-m.N
    m.C=np.stack([np.clip(d,5,1300)]*3,1);s.mesh('oil',m.xf(t=c),'oilwater')
def film_loop(s,I,c=(-0.165,0.945,0.02),R=0.056,cam=(0.12,1.42,3.45),win=(-1.95,1.86,1.55)):
    """真鍮の輪に張った石けん膜。重力で排液し、上端は数十nm(黒い膜)、下へ向かって楔状に厚くなる"""
    c=np.array(c,float);z=nrm(nrm(np.array(cam)-c)+nrm(np.array(win)-c));x=nrm(np.cross([0,1,0],z));y=np.cross(z,x);M=np.stack([x,y,z],1);I['film']=c;I['filmn']=z;q=np.random.default_rng(12)
    m=grid(360,200,lambda U,V:np.stack([R*V*np.cos(2*np.pi*U),R*V*np.sin(2*np.pi*U),0*U],-1));X=m.P[:,0]/R;Y=m.P[:,1]/R;r=np.hypot(X,Y);W=np.stack([X,Y],1)
    for k in range(7): a0=q.uniform(-np.pi,0.2);cc=np.array([np.cos(a0),np.sin(a0)])*q.uniform(.55,.95);D=W-cc;rr=np.hypot(D[:,0],D[:,1]);an=q.uniform(-1,1)*2.2*np.exp(-(rr/0.20)**2);W=cc+np.stack([D[:,0]*np.cos(an)-D[:,1]*np.sin(an),D[:,0]*np.sin(an)+D[:,1]*np.cos(an)],1)
    h=np.clip((1-W[:,1])/2,0,1);d=8+1180*h**1.45+30*np.sin(9*W[:,0]+2*np.sin(4*W[:,1]))*h+60*ss(0.90,1.0,r)*h;m.C=np.stack([np.clip(d,6,1500)]*3,1);s.mesh('loopfilm',m.xf(M=M,t=c),'film')
    rt=0.0021;B=[grid(160,16,lambda U,V:np.stack([(R+0.0012+rt*np.cos(2*np.pi*V))*np.cos(2*np.pi*U),(R+0.0012+rt*np.cos(2*np.pi*V))*np.sin(2*np.pi*U),rt*np.sin(2*np.pi*V)],-1)).xf(M=M,t=c)];p=c-y*(R+0.002);B+=[tube(np.linspace([p[0],p[1],p[2]],[p[0],0.768,p[2]],16),0.0026,14),sphere(p-y*0.003,0.0048,18,12),lathe(spline([(0.0005,0),(0.036,0),(0.037,0.003),(0.030,0.007),(0.014,0.010),(0.006,0.016),(0.004,0.024),(0.0036,0.03)],50),48).xf(t=[p[0],0.755,p[2]])]
    s.mesh('loopring',join([Mesh(b.P,b.F,b.N) for b in B]),'brass')
def prism_rig(s):
    """SF11 正三角プリズムを真鍮の軛で支える。頂点は下向き(基底が上)で屈折光は上へ跳ねる"""
    side=0.060;L=0.220;ang=-16.0;r=side/np.sqrt(3);a=np.radians([270,30,150]);ch=0.0011   # 稜線の面取り
    Q=[]
    for t in a:
        for d in (-1,1): u=np.array([np.cos(t),np.sin(t)]);v=np.array([-u[1],u[0]]);Q.append(u*(r-ch)+v*d*ch*0.75)
    Q=np.array(Q)
    # 底面(上の面)だけ 3°傾ける。二等辺のままだと「中で3回反射して分散が打ち消された白い副像」が虹の緑の帯に重なる。虹の光路(隣の2面)は底面に触れないので変わらない
    b=np.radians(-3.0);pm=(Q[3]+Q[4])/2;bd=np.array([[np.cos(b),-np.sin(b)],[np.sin(b),np.cos(b)]])@(Q[4]-Q[3])
    cut=lambda o,e:o+e*np.linalg.solve(np.column_stack([e,-bd]),pm-o)[0]
    Q[3],Q[4]=cut(Q[2],Q[3]-Q[2]),cut(Q[5],Q[4]-Q[5])
    P=np.concatenate([np.column_stack([Q*0.985,np.full(6,-L/2)]),np.column_stack([Q,np.full(6,-L/2+0.0009)]),np.column_stack([Q,np.full(6,L/2-0.0009)]),np.column_stack([Q*0.985,np.full(6,L/2)])]);m=hull(P);M=rotm([0,0,1],ang);s.mesh('prism',m.xf(M=M,t=PR),'prism',flat=True)
    B=[];yb=0.755;zc=PR[2]
    base=lathe(spline([(0.0005,0.0),(0.052,0.0),(0.054,0.004),(0.050,0.009),(0.034,0.013),(0.016,0.020),(0.010,0.030),(0.0085,0.045),(0.011,0.050),(0.011,0.055),(0.0075,0.060),(0.007,0.072)],70),64).xf(t=[PR[0],yb,zc]);B.append(base)
    hz=L/2+0.010;yk=yb+0.070;arc=[[PR[0],PR[1]+0.004,zc-hz]]
    pts=spline([[PR[0],PR[1]+0.012,zc-hz],[PR[0],PR[1]-0.03,zc-hz],[PR[0],yk+0.012,zc-hz*0.80],[PR[0],yk,zc-hz*0.3],[PR[0],yk,zc+hz*0.3],[PR[0],yk+0.012,zc+hz*0.80],[PR[0],PR[1]-0.03,zc+hz],[PR[0],PR[1]+0.012,zc+hz]],90);B.append(tube(pts,0.0042,14))
    for sg in (-1,1):
        cap=lathe([(0.0004,0),(0.0085,0),(0.0092,0.0008),(0.0092,0.003),(0.0070,0.0042),(0.0042,0.005),(0.0042,0.016),(0.0080,0.017),(0.0080,0.022),(0.0065,0.0235),(0.0004,0.024)],48);R=rotm([1,0,0],90*sg);cap=cap.split(35);B.append(cap.xf(M=R,t=[PR[0],PR[1],zc+sg*(L/2+0.0006)]))
    for i,b in enumerate(B): s.mesh(f'rig{i}',b,'brass')
def gem_tray(s,c):
    """ビロードのクッション盆と宝石。大粒7石は手置き、小粒のダイヤ(メレ)と真珠を散らす"""
    w,d=0.150,0.105;G=[('diamond',(-0.062,0.030),0.0130,'br',0,{}),('sapphire',(-0.026,0.044),0.0120,'ov',20,{}),('ruby',(0.010,0.030),0.0105,'cu',10,{}),('emerald',(-0.022,0.004),0.0125,'st',-24,{}),('amethyst',(-0.062,-0.014),0.0100,'br',30,{}),('aqua',(0.036,0.000),0.0120,'st',25,{}),('topaz',(0.031,0.060),0.0095,'ov',-35,{})]
    q=np.random.default_rng(6);ME=[];tries=0
    while len(ME)<44 and tries<9000:
        tries+=1;r=q.choice([0.0019,0.0024,0.0031],p=[.5,.35,.15]);p=np.array([q.normal(-0.014,0.046),q.normal(0.038,0.030)])
        if abs(p[0])>0.128 or abs(p[1])>0.083: continue
        if all(np.hypot(*(p-np.array(g[1])))>g[2]+r*1.6 for g in G) and all(np.hypot(*(p-m[0]))>(r+m[1])*1.25 for m in ME): ME.append((p,r))
    t=np.linspace(0,1,64);pc=spline([(0.130,-0.075,0),(0.085,-0.060,0),(0.060,-0.028,0),(0.088,-0.010,0),(0.118,-0.022,0),(0.112,-0.050,0),(0.070,-0.070,0),(0.020,-0.050,0),(-0.02,-0.066,0),(-0.075,-0.060,0),(-0.128,-0.074,0)],1200)[:,:2];L=np.r_[0,np.cumsum(np.hypot(*np.diff(pc,axis=0).T))];pr=0.0033;PL=np.stack([np.interp(np.arange(pr,L[-1],2*pr*1.02),L,pc[:,k]) for k in (0,1)],1)
    def H(X,Z):
        x=X/(w*0.95);z=Z/(d*0.95);h=0.020*(1-np.abs(x)**5)*(1-np.abs(z)**5)+0.0006*np.sin(9*x+4*z)
        for n,p,r,k,rt,_ in G: e=np.hypot(X-p[0],Z-p[1]);h=h-0.0045*np.exp(-(e/r)**2)+0.0008*np.exp(-((e-r*1.7)/(r*0.7))**2)
        for p,r in ME: e=np.hypot(X-p[0],Z-p[1]);h=h-0.0010*np.exp(-(e/(r*1.2))**2)
        return h
    c=np.array(c,float);GX,GZ=1501,1101;xs=np.linspace(-1,1,GX)*w*0.95;zs=np.linspace(-1,1,GZ)*d*0.95;HF=H(*np.meshgrid(xs,zs));GAP=0.00018
    from scipy.ndimage import distance_transform_edt
    def rest(v,p,sink,mx=0):
        """石を布に置く: 石の下面と布の間隔の最小値が -sink になる高さまで下ろし、触れる所の布を石の形に隙間 GAP を残してくぼませる。返り値は石の中心の高さ"""
        t=v[:,[0,1,2]];n=nrm(np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]));q=(n*t[:,0]).sum(1);n,q=(n*np.where(q<0,-1,1)[:,None],np.abs(q));k=n[:,1]<-1e-3;n,q=n[k],q[k];R=np.abs(t).max()+(0.0020 if mx else 0.0006)
        i0,i1=np.searchsorted(xs,[p[0]-R,p[0]+R]);j0,j1=np.searchsorted(zs,[p[1]-R,p[1]+R]);X,Z=np.meshgrid(xs[i0:i1]-p[0],zs[j0:j1]-p[1]);n,j=np.unique(np.round(np.column_stack([n,q]),6),axis=0),0;q=n[:,3];n=n[:,:3]
        low=np.max([((qq)-nn[0]*X-nn[2]*Z)/nn[1] for nn,qq in zip(n,q)],0);lowg=np.max([((qq+GAP)-nn[0]*X-nn[2]*Z)/nn[1] for nn,qq in zip(n,q)],0);S=HF[j0:j1,i0:i1]
        ins=low<0.0;y=(S-low)[ins].max()-sink
        # 石の真下だけを石の形にくぼませ、その外は 1.2 mm かけて元の面へ丸く戻す(平らな壁が残ると、日光に背を向けて黒い欠けに見える)
        nu=nrm(np.cross(t[:,1]-t[:,0],t[:,2]-t[:,0]));qu=(nu*t[:,0]).sum(1);nu,qu=(nu*np.where(qu<0,-1,1)[:,None],np.abs(qu));k=nu[:,1]>1e-3;top=np.min([(b_-a_[0]*X-a_[2]*Z)/a_[1] for a_,b_ in zip(nu[k],qu[k])],0)
        ds=distance_transform_edt(~(top>=low-2e-5),sampling=(zs[1]-zs[0],xs[1]-xs[0]));u=np.clip(1-ds/0.0012,0,1);C=S-(S-np.minimum(S,y+lowg))*u*u*(3-2*u);dx,dz=xs[1]-xs[0],zs[1]-zs[0]
        for _ in range(24 if mx else 0):   # 壁の傾きの上限。周りの布を下げる向きにだけ直すので、石には触れない
            for ax,h_ in ((0,dz),(1,dx)):
                for sg in (1,-1):
                    r_=np.roll(C,sg,ax)+mx*h_;b_=[slice(None)]*2;b_[ax]=0 if sg>0 else -1;r_[tuple(b_)]=9;C=np.minimum(C,r_)
        HF[j0:j1,i0:i1]=np.minimum(S,C);return y
    br=gems.brilliant(ng=32).flat();bt=br.P[br.F];M=[]
    info={}
    for n,p,r,k,rt,_ in G:      # 大粒: 尖った底が布に沈み、布がそれに沿ってくぼむ
        g={'br':lambda:gems.brilliant(),'ov':lambda:gems.brilliant(sx=1.0,sy=0.78,table=0.56),'cu':lambda:gems.brilliant(table=0.58,sx=1.0,sy=0.92,ng=16),'st':lambda:gems.step()}[k]()
        tx,tz=rs.uniform(8,16),rs.uniform(-9,9)
        if n=='diamond': tx,tz,rt=10.0,-8.0,30.0      # 主反射が姫に当たらない向き
        tilt=rotm([1,0,0],tx)@rotm([0,0,1],tz)@rotm([0,1,0],rt);v=(g.P[g.F]*r)@tilt.T;y=rest(v,p,0.0052*r/0.0125);q_=c+[p[0],0.010+y,p[1]];s.mesh('gem_'+n,g.xf(M=tilt,scale=[r]*3,t=q_),n,flat=True);info[n]=(q_,r)
    for k,(p,r) in enumerate(ME):      # 小粒: 半分強は底を毛足に沈めて上を向き、残りは底の斜面とガードルで布に寝る(軸の傾き約41度)
        if q.random()<0.58: tl=rotm([1,0,0],q.uniform(-9,9))@rotm([0,0,1],q.uniform(-9,9))@rotm([0,1,0],q.uniform(0,90));sk=0.42*r
        else: a=q.uniform(-1.25,1.25);tl=rotm([np.cos(a),0,np.sin(a)],q.uniform(37,41))@rotm([0,1,0],q.uniform(0,90));sk=0.07*r
        y=rest((bt*r)@tl.T,p,sk,0.55);M.append(br.xf(M=tl,scale=[r]*3,t=c+[p[0],0.010+y,p[1]]))
    m=grid(GX-1,GZ-1,lambda U,V:np.stack([(U*2-1)*w*0.95,HF[np.rint(V*(GZ-1)).astype(int),np.rint(U*(GX-1)).astype(int)],(V*2-1)*d*0.95],-1))
    if m.N[:,1].mean()<0: m.F=m.F[:,::-1];m.N=-m.N
    s.mesh('cushion',m.xf(t=c+[0,0.010,0]),'velvet');P=[]
    for t in np.linspace(0,2*np.pi,161): x=np.cos(t);z=np.sin(t);k=(np.abs(x)**8+np.abs(z)**8)**(-1/8);P.append([x*k*w,0.016,z*k*d])
    s.mesh('tray_rim',tube(P,0.0055,14,cap=False).xf(t=c),'goldp');s.mesh('tray_base',rounded_box(c+[0,0.006,0],[w,0.006,d],0.004),'goldp')
    s.mat('melee',type='diel',n='diamond');s.mesh('melee',join([Mesh(a.P,a.F) for a in M]),'melee',flat=True);s.mat('pearlp',type='princ',lch=(0.82,0.022,72),rough=0.075,f0=0.17,sheen=0.12,sheenlch=(0.9,0.04,330));s.mesh('pearls',join([sphere(c+[p[0],0.010+H(p[0],p[1])+pr*0.80,p[1]],pr,22,14) for p in PL]),'pearlp')
    return info
def build(s):
    materials(s);I={}
    H=3.25;pts=[(-1.95,3.6),(-1.95,0.75),(-1.40,-2.05),(1.25,-2.05),(1.95,0.75),(1.95,3.6),(-1.95,3.6)]   # 台形平面の塔部屋
    wains=0.92
    s.mesh('floor',Mesh([[-3,0,-3],[3,0,-3],[3,0,4],[-3,0,4]],[[0,2,1],[0,3,2]],None,np.array([[-6,0],[0,6],[7,-1],[1,-7]])/np.sqrt(2)*0.56),'floor',flat=True);s.mesh('ceil',Mesh([[-3,H,-3],[3,H,-3],[3,H,4],[-3,H,4]],[[0,1,2],[0,2,3]]),'ceil',flat=True)
    walls=[];pan=[];mol=[]
    segs=list(zip(pts[:-1],pts[1:]))
    for k,(a,b) in enumerate(segs):
        a,b=a,b;walls.append(panel(a,b,wains,H,np.array([1/0.42,1/0.63])));L=np.hypot(b[0]-a[0],b[1]-a[1]);pan.append(panel(a,b,0,wains,1.0))
        for pr in ([(0,0),(0.022,0),(0.022,0.13),(0.016,0.145),(0.010,0.150),(0,0.160)],[(0,wains-0.03),(0.012,wains-0.03),(0.016,wains-0.012),(0.030,wains-0.004),(0.034,wains+0.008),(0.028,wains+0.020),(0,wains+0.024)],[(0,H-0.14),(0.015,H-0.14),(0.022,H-0.11),(0.050,H-0.055),(0.080,H-0.040),(0.085,H-0.012),(0.085,H)]): mol.append(extrude_path(pr,a,b).flat())
        n=max(1,int(round(L/0.52)));A=np.array(a);B=np.array(b)
        for i in range(n): # 鏡板の額縁
            u0=(i+0.12)/n;u1=(i+0.88)/n;p0=A+(B-A)*u0;p1=A+(B-A)*u1;nn=nrm(np.cross([B[0]-A[0],0,B[1]-A[1]],[0,1,0]));y0,y1=0.24,0.80;q=[]
            for (pp,yy) in ((p0,y0),(p1,y0),(p1,y1),(p0,y1),(p0,y0)): q.append([pp[0]+nn[0]*0.004,yy,pp[1]+nn[2]*0.004])
            for e0,e1 in zip(q[:-1],q[1:]): mol.append(tube(np.array([e0,e1]),0.009,8,cap=True).flat())
    s.mesh('walls',join(walls).flat(),'wall',flat=True);s.mesh('wains',join(pan).flat(),'panel',flat=True)
    for m in mol: m.UV=None
    j=join(mol);j.UV=np.stack([j.P[:,0]*0.7+j.P[:,2]*0.7,j.P[:,1]*2],1);s.mesh('mold',j,'panel',flat=True)
    rg=grid(96,1,lambda U,V:np.stack([0.30+1.30*V*np.cos(2*np.pi*U),np.full_like(U,0.012),-0.35-1.30*V*np.sin(2*np.pi*U)],-1));a=2*np.pi*rg.UV[:,0];v=rg.UV[:,1];rg.UV=np.stack([0.5+0.499*v*np.cos(a),0.5+0.499*v*np.sin(a)],1);s.mesh('rug',rg,'rug')
    # 机
    tc=np.array([-0.62,0,0.06]);top=lathe([(0.0005,0.755),(0.600,0.755),(0.612,0.750),(0.618,0.742),(0.612,0.733),(0.596,0.727),(0.590,0.718),(0.0005,0.718)][::-1],160);top.UV=top.P[:,[0,2]]/0.618*0.5+0.5
    if (top.N[:,1]*(top.P[:,1]-0.737)).mean()<0: top.F=top.F[:,::-1];top.N=-top.N
    s.mesh('table_top',top.split(30).xf(t=tc),'table');leg=lathe(spline([(0.028,0.05),(0.034,0.09),(0.026,0.14),(0.040,0.24),(0.058,0.36),(0.050,0.46),(0.030,0.54),(0.036,0.60),(0.070,0.68),(0.12,0.722)],90),48);leg.UV=leg.UV*[1,1.5];s.mesh('table_leg',leg.xf(t=tc),'leg')
    for k in range(3): a=np.radians(90+120*k);u=np.array([np.cos(a),0,np.sin(a)]);t=tube([tc+[0,0.16,0]+u*0.02,tc+[0,0.17,0]+u*0.12,tc+[0,0.10,0]+u*0.26,tc+[0,0.035,0]+u*0.36,tc+[0,0.028,0]+u*0.42],[0.028,0.026,0.022,0.020,0.024],14);s.mesh(f'table_foot{k}',t,'leg')
    prism_rig(s);I['gems']=gem_tray(s,[-0.50,0.755,0.36]);I['dish']=np.array([-0.205,0.755,0.285]);oil_dish(s,I['dish'],0.085);film_loop(s,I)
    # 燭台
    def candelabra(n,c,arms,h):
        c=np.array(c,float);s.mesh(n+'_b',lathe(spline([(0.0005,0),(0.062,0),(0.064,0.006),(0.050,0.014),(0.020,0.026),(0.012,0.045),(0.018,0.060),(0.010,0.075),(0.008,h*0.55),(0.016,h*0.60),(0.008,h*0.66),(0.007,h*0.92),(0.013,h),(0.019,h+0.008),(0.0125,h+0.012),(0.0115,h+0.012),(0.0115,h+0.002),(0.0005,h+0.002)],150),48).xf(t=c),'brass');candle(s,n+'_c0',c+[0,h+0.002,0],0.13)
        for k in range(arms):
            a=2*np.pi*(k+0.25)/arms;u=np.array([np.cos(a),0,np.sin(a)]);R=0.105;e=c+u*R+[0,h*0.86,0];s.mesh(f'{n}_a{k}',tube(spline([c+[0,h*0.60,0],c+u*R*0.45+[0,h*0.50,0],c+u*R*0.95+[0,h*0.62,0],e],40),0.0040,12),'brass');s.mesh(f'{n}_p{k}',lathe(spline([(0.0005,-0.006),(0.007,-0.004),(0.022,0.004),(0.023,0.006),(0.013,0.005),(0.0125,0.018),(0.0115,0.018),(0.0115,0.004),(0.0005,0.004)],60),36).xf(t=e),'brass');candle(s,f'{n}_c{k+1}',e+[0,0.004,0],0.095+0.02*np.sin(3*k+1),lean=0.05*np.sin(5*k))
    candelabra('cb1',[-1.02,0.755,0.10],3,0.26);candelabra('cb2',[1.08,0.93,-1.78],3,0.24)
    chandelier(s,[0.36,2.24,-0.95])
    # 奥の飾り棚(右奥) と本
    s.mesh('side_top',rounded_box([0.84,0.905,-1.82],[0.42,0.022,0.21],0.010),'leg');s.mesh('side_body',rounded_box([0.84,0.46,-1.82],[0.38,0.43,0.18],0.010),'panel');bx=0.47;r=np.random.default_rng(8)
    for k in range(7): w=r.uniform(.016,.034);hh=r.uniform(.17,.24);s.mesh(f'bk{k}',rounded_box([bx+w,0.927+hh/2,-1.84],[w*0.96,hh/2,0.075],0.004),f'book{(1,2,4,3,1,0,2)[k]}');bx+=2*w
    # 鏡(奥壁中央左)
    mc=np.array([-0.55,1.72,-2.035]);s.mesh('mirror',grid(96,1,lambda U,V:np.stack([0.36*V*np.cos(2*np.pi*U),0.50*V*np.sin(2*np.pi*U),np.zeros_like(U)],-1)).xf(t=mc+[0,0,0.012]),'mirror');t=np.linspace(0,2*np.pi,181);s.mesh('mirror_f',tube(np.stack([0.385*np.cos(t),0.525*np.sin(t),0*t+0.012],1),0.028,18,cap=False).xf(t=mc),'goldp')
    for k in range(40): a=2*np.pi*k/40;s.mesh(f'mf{k}',sphere(mc+[0.425*np.cos(a),0.565*np.sin(a),0.016],0.013 if k%2 else 0.019,14,8),'goldp')
    # 左の鎧戸(閉じた窓): スリットから陽が差す
    a,b=np.array(pts[1]),np.array(pts[2]);u=nrm(np.array([b[0]-a[0],0,b[1]-a[1]]));nn=nrm(np.cross(u,[0,1,0]));o=np.array([a[0],0,a[1]]);Lw=np.linalg.norm(b-a)
    tz=lambda z:(a[1]-z)/(a[1]-b[1])*Lw; apx=lambda z:a[0]+(b[0]-a[0])*(a[1]-z)/(a[1]-b[1])
    Rw=np.stack([u,[0,1,0],np.cross(u,[0,1,0])],1);Wm=Rw.copy();Wm[:,2]=nn;wc=tz(Z0)+0.02;yc=2.02;hh=0.86;W0=o+u*wc
    loc=lambda m:Mesh(m.P@Wm.T+W0+[0,yc,0],m.F,None if m.N is None else m.N@Wm.T,m.UV)
    sl=[];fm=[]
    for sg in (-1,1):
        cx=sg*0.235
        for (cc,hw) in (([cx-0.20,0,0.020],[0.028,hh,0.014]),([cx+0.20,0,0.020],[0.028,hh,0.014]),([cx,hh-0.03,0.020],[0.20,0.032,0.0135]),([cx,-hh+0.03,0.020],[0.20,0.032,0.0135]),([cx,0,0.020],[0.20,0.028,0.0135])): fm.append(rounded_box(cc,hw,0.004))
        for k in range(38):
            y=-hh+0.075+k*(2*hh-0.15)/37
            if abs(y)<0.045: continue
            sl.append(rounded_box([0,0,0],[0.174,0.0225,0.0035],0.0022,3).xf(M=rotm([1,0,0],-52),t=[cx,y,0.021]))
    for sg in (-1,1): fm.append(rounded_box([sg*0.50,0.0,0.02],[0.045,hh+0.10,0.030],0.010))
    fm+= [rounded_box([0,hh+0.055,0.02],[0.56,0.050,0.034],0.010),rounded_box([0,hh+0.115,0.03],[0.60,0.018,0.050],0.008),rounded_box([0,-hh-0.055,0.03],[0.57,0.028,0.055],0.010)]
    j=join([Mesh(q.P,q.F,q.N) for q in fm+sl]);j.UV=np.stack([j.P[:,0]*1.2,j.P[:,1]*0.9],1);s.mesh('shutter',loc(j),'panel');g=Mesh([[-0.45,-hh+.05,0.003],[0.45,-hh+.05,0.003],[0.45,hh-.05,0.003],[-0.45,hh-.05,0.003]],[[0,1,2],[0,2,3]]);drape(s,'shut',lambda m:loc(Mesh(m.P,m.F[:,::-1] if np.linalg.det(Wm)<0 else m.F,m.N,m.UV)),0.50,hh+0.20,yc,tie=-0.72,sides=(-1,1),w0=0.27);s.mat('leak',type='emit',emit='sun',lum=1.6);s.mesh('shut_glow',loc(g).flat(),'leak',flat=True)
    # 太陽の開口: 絵として板の表面(室内側)に置く
    def ap(name,target,hw,hz,E,frac,haze=1):
        x=apx(target[2])+0.060;t=(target[0]-x)/SUND[0];c=np.array(target)-SUND*t;v=np.cross(SUND,[0,0,1.]);s.raw(f"aperture {name} c={','.join('%.6f'%q for q in c)} u={','.join('%.6f'%q for q in v*hw)} v=0,0,{hz} E={E} spd=sun frac={frac} glint=0.02 haze={haze}");I[name]=c
        q=np.array([[-1,-1],[1,-1],[1,1],[-1,1.]]);P=np.array([c+v*hw*a_+np.array([0,0,1])*hz*b_-SUND*0.004 for a_,b_ in q]);s.mesh('hole_'+name,Mesh(P,[[0,1,2],[0,2,3]]).flat(),'hole',flat=True);fr=np.vstack([P*1.0,P[:1]]);s.mesh('holef_'+name,tube(np.array([c+(p-c)*1.12 for p in fr])-SUND*0.004,0.006,8,cap=False),'brass')
    s.mat('hole',type='emit',emit='sun',lum=60)
    cp=np.array([PR[0]-0.0195*np.cos(np.radians(-16)),PR[1]+0.004,0]);ap('sunA',cp+[0,0,Z0],0.0080,0.045,300,3,haze=0.36);ap('sunH',cp+[0,0,ZB],0.0080,0.0115,300,1,haze=2.2);d=I['gems']['diamond'][0];ap('sunB',d+[0,0,0.0068],0.0125,0.0078,190,2,haze=0.5)
    s.raw(f"sundir sun d={','.join('%.6f'%q for q in SUND)}")
    # シャボン玉
    for k,(c,r) in enumerate([((-0.12,1.86,-0.10),0.062),((0.20,2.12,-0.55),0.045),((1.28,1.86,-0.30),0.070),((1.02,1.30,0.42),0.048),((-0.42,1.45,0.30),0.030),((-1.15,1.75,-0.75),0.055)]): bubble(s,f'bub{k}',c,r,30+k,t0=[220,300,180,260,340,240][k],t1=[640,780,560,700,860,620][k])
    # 窓: 実際の桟・額縁・カーテンを持つ面光源。鏡・泡・油膜・石にはこの形が写る
    s.mat('key',type='emit',emit='curtain',lum=28,vcol=1);s.mat('skyl',type='emit',emit='sky',lum=4.2,vcol=1);s.mat('dusk',type='emit',emit='sky',lum=0.4,vcol=1);s.mat('skyb',type='emit',emit='sky',lum=2.6)
    def window(n,p0,p1,ctr,w,y0,h,mat,nx=3,ny=5,cur=True,g=(1.15,0.85)):
        a=np.array([p0[0],0,p0[1]],float);b=np.array([p1[0],0,p1[1]],float);u=nrm(b-a);nn=nrm(np.cross(u,[0,1,0]));o=a+u*ctr+np.array([0,y0,0]);R=w/2;h1=h-R;M=np.stack([u,[0,1,0],nn],1);put=lambda m:Mesh(m.P@M.T+o,m.F[:,::-1] if np.linalg.det(M)<0 else m.F,None if m.N is None else m.N@M.T,m.UV,m.C)
        def pane(U,V): x=(U*2-1)*R*0.985;t=h1+np.sqrt(np.maximum(0,R*R-x*x));return np.stack([x,V*t,np.full_like(x,0.004)],-1)
        m=grid(18,24,pane);y=m.P[:,1]/h;m.C=np.repeat((g[0]+(g[1]-g[0])*y)[:,None],3,1);m.N=None;q=put(m);f=np.cross(q.P[q.F[:,1]]-q.P[q.F[:,0]],q.P[q.F[:,2]]-q.P[q.F[:,0]])@nn
        if f.sum()<0: q.F=q.F[:,::-1]
        s.mesh(n+'_glass',q,mat,flat=True);B=[]
        for i in range(1,nx): x=-R+w*i/nx;t=h1+np.sqrt(R*R-x*x);B.append(rounded_box([x,t/2,0.022],[0.014,t/2,0.018],0.005))
        for k in range(1,ny+1): B.append(rounded_box([0,h1*k/ny,0.020],[R,0.012 if k<ny else 0.022,0.016],0.005))
        t=np.linspace(0,np.pi,49);arc=lambda r,z:np.vstack([[r,0,z],np.stack([r*np.cos(t),h1+r*np.sin(t),0*t+z],1),[-r,0,z]]);B+=[tube(arc(R+0.015,0.018),0.026,12),tube(arc(R+0.055,0.014),0.018,10),rounded_box([0,-0.03,0.045],[R+0.10,0.030,0.065],0.010)]
        j=join([Mesh(q.P,q.F,q.N) for q in B]);j.UV=np.stack([j.P[:,0],j.P[:,1]],1);s.mesh(n+'_frame',put(j),'panel')
        if cur:
            drape(s,n,put,R,h+0.14,y0)
    P=pts;window('wk',P[0],P[1],2.05,0.88,0.98,1.76,'key');window('ws',P[4],P[5],1.45,1.00,0.80,2.05,'skyl');window('wf',P[5],P[6],2.95,1.00,0.80,2.05,'dusk')
    def quad(c,to,w,h): 
        z=nrm(np.array(to,float)-np.array(c));x=nrm(np.cross([0,1,0],z));y=np.cross(z,x);c=np.array(c,float);return Mesh([c-x*w-y*h,c+x*w-y*h,c+x*w+y*h,c-x*w+y*h],[[0,1,2],[0,2,3]])
    s.mesh('L_top',quad([0.4,3.18,-1.35],[0.45,0,-0.9],0.45,0.30),'skyb',flat=True);s.mesh('L_topf',join([rounded_box([0.4+dx,3.165,-1.35],[0.012,0.012,0.36],0.004) for dx in (-0.46,-0.155,0.155,0.46)]+[rounded_box([0.4,3.165,-1.35+dz],[0.47,0.012,0.012],0.004) for dz in (-0.33,0,0.33)]),'panel')
    # 分光を受ける象牙色の絹張り額(右壁)
    a,b=np.array(pts[3]),np.array(pts[4]);u=nrm(np.array([b[0]-a[0],0,b[1]-a[1]]));nn=nrm(np.cross(u,[0,1,0]));t=(Z0-a[1])/(b[1]-a[1]);c=np.array([a[0]+(b[0]-a[0])*t,1.80,Z0])+nn*0.012;hw,hv=0.36,0.50;q=lambda x,y,z=0:c+u*x+np.array([0,y,0])+nn*z
    s.mesh('silk',Mesh([q(-hw,-hv),q(hw,-hv),q(hw,hv),q(-hw,hv)],[[0,1,2],[0,2,3]],None,np.array([[0,0],[1,0],[1,1.4],[0,1.4]])).flat(),'screen',flat=True);r=np.array([q(-hw,-hv),q(hw,-hv),q(hw,hv),q(-hw,hv),q(-hw,-hv)]);fr=[]
    for d,z,rr in ((0.022,0.014,0.020),(0.048,0.006,0.012),(0.002,0.008,0.006)):
        e=np.array([q(-hw-d,-hv-d,z),q(hw+d,-hv-d,z),q(hw+d,hv+d,z),q(-hw-d,hv+d,z),q(-hw-d,-hv-d,z)]);fr+=[tube([e[i],e[i+1]],rr,12) for i in range(4)]
    s.mesh('silk_f',join(fr),'goldp');I['silk']=c
    for i,n in enumerate(['prism','diamond','sapphire','ruby','emerald','amethyst','aqua','topaz']):
        if n=='prism': c,r=PR,0.118
        else: c,r=I['gems'][n]; r=r*1.05
        s.raw(f"caster {1+i} s={c[0]:.5f},{c[1]:.5f},{c[2]:.5f},{r:.5f}")
    return I
