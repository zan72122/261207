"""ムクドリ（Sturnus vulgaris）。前 +z、上 +y、左右は x の符号。単位 m。翼開長 39 cm・全長 21 cm。
   4 段の細かさ：0=羽を一枚ずつ / 1=縁の刻みだけ残す / 2=数面の翼 / 3=遠景。どれも閉じた胴と厚みのある翼を持つ立体で、絵を貼った板ではない。
   頂点の属性: P 位置, N 法線, J=(上腕,前腕,手,尾) の重み, U=(羽の根→先, 羽の幅方向, 羽の番号, 材の番号)"""
import sys,os;sys.path.insert(0,os.path.dirname(__file__));from kit import *
BODY,WING,TAIL,BEAK,EYE,LEG,COVERT=range(7)
S=np.array([.0165,.0105,.030]);E=np.array([.0400,.0125,.0080]);W=np.array([.0740,.0125,.0400]);H=np.array([.1020,.0120,.0335]) # 肩・肘・手首・手の先
# ---- 胴：横から見た中心線と、縦横の太さ ----
Z =np.array([-.062,-.056,-.045,-.030,-.012,.006,.022,.036,.048,.058,.067,.075,.081,.0850])
YC=np.array([.0045,.0040,.0025,.0005,-.0015,-.0022,-.0015,.0008,.0036,.0062,.0080,.0086,.0084,.0082])
RX=np.array([.0078,.0094,.0120,.0160,.0202,.0226,.0222,.0190,.0147,.0122,.0124,.0108,.0072,.0036]) # 胸で張り、首でくびれ、頭でまた少しふくらむ
RY=np.array([.0036,.0056,.0098,.0148,.0190,.0212,.0208,.0182,.0148,.0128,.0128,.0109,.0070,.0032])
from scipy.interpolate import PchipInterpolator as PI
def body(m,nz,nk,lod):
    t=np.linspace(0,1,nz);z=np.interp(t,np.linspace(0,1,len(Z)),Z) if lod<2 else np.interp(t,np.linspace(0,1,len(Z)),Z);yc=PI(Z,YC)(z);rx=PI(Z,RX)(z);ry=PI(Z,RY)(z);a=np.arange(nk)/nk*2*np.pi
    A,T=np.meshgrid(a,t);sx=np.sin(A);cy=np.cos(A);X=sx*np.abs(sx)**-.08*rx[:,None] if lod==9 else sx*rx[:,None];Y=cy*ry[:,None]*np.where(cy<0,1.04,.96)+yc[:,None]
    P=np.stack([X,Y,np.tile(z[:,None],(1,nk))],-1).reshape(-1,3);F=grid(nk,nz,True)
    for e,s in((0,1),(nz-1,-1)):# 端をふさぐ
        b=len(P);P=np.concatenate([P,[[0,yc[e],z[e]-.002*s]]]);i=np.arange(nk);f=np.stack([np.full(nk,b),e*nk+(i+1)%nk,e*nk+i],1);F=np.concatenate([F,f if s==1 else f[:,::-1]])
    N=normals(P,F);c=np.stack([0*P[:,0],np.interp(P[:,2],Z,YC),P[:,2]],1);
    if ((P-c)*N).sum()<0:F=F[:,::-1];N=-N
    u=(P[:,2]-Z[0])/(Z[-1]-Z[0]);v=np.arctan2(P[:,0],P[:,1]-np.interp(P[:,2],Z,YC))/np.pi;m.add(P,F,N=N,U=np.stack([u,v,0*u,0*u+BODY],1))
def beak(m,lod):
    n=[7,4,2,2][lod];k=[10,6,4,3][lod];t=np.linspace(0,1,n);zz=.0815+t*.0265
    for up in((1,-1) if lod==0 else (0,)):
        r=np.maximum(.0041*(1-t)**.8,.00025);yc=.0080-.0030*t+(up*.0004 if up else 0);a=np.arange(k)/k*2*np.pi;A,T=np.meshgrid(a,t);R=r[:,None];hy=np.where(np.cos(A)*up<0,.18,.72) if up else .85;P=np.stack([np.sin(A)*R*.82,np.cos(A)*R*hy+yc[:,None],np.tile(zz[:,None],(1,k))-(.0006*(up==-1))],-1).reshape(-1,3);F=grid(k,n,True);N=normals(P,F)
        if (N[:,0]*P[:,0]).sum()<0:F=F[:,::-1];N=-N
        m.add(P,F,N=N,U=np.stack([np.repeat(t,k),0*P[:,0],0*P[:,0],0*P[:,0]+BEAK],1))
    if lod<2:
        for s in(-1,1):
            P,F,N=ball(.0025,[14,6][lod],[9,5][lod]);m.add(P*[.62,1,1]+[s*.0108,.0100,.0725],F,N=N,U=[0,s,0,EYE])
def feather(m,root,tip,w,side_n,J,num,mat,seg=8,camb=.10,tipw=.35,asym=.34,bend=0.,lift=0.,z2=None):
    """羽一枚：羽軸に沿って反り、左右の弁の幅が違う薄い殻。side_n は面の向き（上）"""
    d=tip-root;L=np.linalg.norm(d);d=d/L;n=nrm(side_n-d*np.dot(side_n,d));b=np.cross(n,d);t=np.linspace(0,1,seg+1);tk=.70 if num<9 and mat==WING else .80 if mat==WING else .62;prof=ss(-.10,.22,t)*np.sqrt(np.maximum(1-(np.clip((t-tk)/(1-tk),0,1))**(2.2 if tk>.62 else 2.),0)) if tk>.62 else ss(-.10,.22,t)*(1-(np.clip((t-tk)/(1-tk),0,1))**2.2);prof=np.maximum(prof,.02);prof[-1]=.30 if tk>.75 else .14 if tk>.65 else .05
    if (mat==WING and num>=9) or mat==TAIL:prof=ss(-.10,.22,t)*np.where(t>.86,np.sqrt(np.maximum(1-((t-.86)/.14)**2*.72,0)),1.) # 次列・尾は先が四角く、縁がなめらかにつながる
    x=np.array([-1.,-.45,0,.45,1.]) if seg>=6 else np.array([-1.,0,1.]);wl=np.where(x<0,asym*2,(1-asym)*2)*w*.5
    P=root+d*(t*L)[:,None,None].reshape(-1,1,1)+b*(x*wl)[None,:,None]*prof[:,None,None]+n*(-camb*w*(x**2)[None,:,None]*prof[:,None,None]+(lift*L*t**1.0+bend*L*t**2)[:,None,None])+n*(.02*w*(1-np.abs(x)))[None,:,None]
    k=len(x);U=np.stack([np.repeat(t,k),np.tile(x,seg+1),np.full(k*(seg+1),num),np.full(k*(seg+1),mat)],1);F=grid(k,seg+1);Pf=P.reshape(-1,3);N=normals(Pf,F)
    if (N@n).sum()<0:F=F[:,::-1];N=-N
    m.add(Pf,F,N=N,U=U,J=np.tile(np.asarray(J,float),(len(Pf),1)))
def remiges():
    """風切羽の根と先（右の翼を広げた形）。P1..P9 初列、S1..S9 次列、T1..T3 三列"""
    L=[]
    for i in range(9):# 初列：i=0 が内側。外ほど翼の先へ向く
        q=i/8;r=W+(H-W)*q**.9+np.array([0,-.0004*i,-.002]);ang=np.radians(np.interp(q,[0,.25,.5,.75,1],[86,75,62,49,38.5]));ln=np.interp(q,[0,.3,.6,.85,1],[.0545,.0640,.0810,.0980,.1035]);tip=r+np.array([np.cos(ang),0.,-np.sin(ang)])*ln;L.append((r,tip,.0165-.0035*q,(0,0,1,0),i))
    for i in range(9):# 次列：手首→肘
        q=i/8;r=W+(E-W)*q*.93+np.array([0,.0002*i,-.003]);ang=np.radians(np.interp(q,[0,1],[84,97]));ln=np.interp(q,[0,1],[.0530,.0475]);tip=r+np.array([np.cos(ang),0.,-np.sin(ang)])*ln;L.append((r,tip,.0168,(0,1,0,0),9+i))
    for i in range(3):
        q=i/2;r=E+(S-E)*(.15+.6*q)+np.array([0,.0015+.0004*i,-.004]);ang=np.radians(99+4*i);ln=.047-.005*i;tip=r+np.array([np.cos(ang),0.,-np.sin(ang)])*ln;L.append((r,tip,.0165,(.8,.2,0,0),18+i))
    return L
RG=remiges();UPN=np.array([0,1.,0])
def flipx(m,build):
    for s in(1,-1):
        t=Mesh(**m.dims);build(t);V,F=t.done()
        if s<0:V['P'][:,0]*=-1;V['N'][:,0]*=-1;F=F[:,::-1]
        P=V.pop('P');m.add(P,F,**V)
def arm(m,n,k):
    """腕の前縁：肩→肘→手首→手 を覆う、前が厚く後ろが薄い翼型の殻。先は一番外の初列に沿わせる（離すと小羽が親指のように突き出す）"""
    pts=np.array([S+[-.006,-.002,-.002],S+[.004,0,.004],[.040,.0125,.0330],W+[-.012,0,.0025],W+[.004,0,.0045],H+[-.006,0,.0035],H+[.012,-.0003,-.0058],H+[.030,-.0010,-.0205]]);t0=np.linspace(0,1,len(pts));t=np.linspace(0,1,n);le=np.stack([PI(t0,pts[:,q])(t) for q in range(3)],1)
    ch=np.interp(t,[0,.2,.45,.6,.75,1],[.040,.034,.024,.019,.013,.003]);th=np.interp(t,[0,.3,.6,1],[.0085,.0060,.0042,.0009])
    prof=[(0,0),(.06,.55),(.22,1.),(.5,.75),(1.,.10),(1.,-.02),(.5,-.22),(.2,-.45),(.05,-.35)];prof=np.array(prof) if k==9 else np.array([(0,0),(.25,1.),(1.,.05),(.3,-.45)]);k=len(prof)
    P=(le[:,None]+np.array([0,0,-1.])*(prof[:,0]*ch[:,None])[...,None]+UPN*(prof[:,1]*th[:,None])[...,None]).reshape(-1,3);F=grid(k,n,True);N=normals(P,F);c=np.repeat(le-np.array([0,0,1])*ch[:,None]*.4,k,0)
    if ((P-c)*N).sum()<0:F=F[:,::-1];N=-N
    x=np.repeat(le[:,0],k);wh=ss(W[0]-.007,W[0]+.007,x);wu=1-ss(E[0]-.010,E[0]+.008,x);J=np.stack([wu,1-wu-wh,wh,0*x],1);m.add(P,F,N=N,J=J,U=np.stack([np.tile(prof[:,0],n),np.repeat(t,k),0*x,0*x+COVERT],1))
def wing0(m):
    for r,tip,w,J,num in RG:feather(m,r,tip,w,UPN,J,num,WING,seg=9,camb=.14,asym=(.26 if num<9 else .40),bend=-.05 if num<9 else -.08)
    # 肩羽：翼の付け根と胴のすき間を埋める
    for i in range(6):q=i/5;r=S+np.array([.006-.018*q,.0040+.0010*q,.004-.004*q]);feather(m,r,np.array([.0235-.0185*q,.0085,-.030-.008*q]),.0150,UPN,(1-.5*q,0,0,0),90+i,COVERT,seg=6,camb=.18,asym=.5)
    # 雨覆：大・中・小の三列が風切の根を覆う
    for row,(fr,wd,up,n) in enumerate([(.46,.0125,.0016,20),(.30,.0115,.0030,17),(.19,.0105,.0044,14)]):
        for i in range(n):
            q=i/(n-1)*17.6;a=int(np.floor(q));b=min(a+1,17);f=q-a;order=[8-k for k in range(9)]+list(range(9,18));A=RG[order[a]];B=RG[order[b]];r=A[0]*(1-f)+B[0]*f;tp=A[1]*(1-f)+B[1]*f;d=tp-r;L=np.linalg.norm(d);J=np.array(A[3])*(1-f)+np.array(B[3])*f
            # 前縁へ寄せて根を置く
            root=r+np.array([0,up,.009+.0035*row]);tipc=root+d/L*(L*fr+.009+.0035*row);feather(m,root,tipc,wd,UPN,J,30+row*20+i,COVERT,seg=6,camb=.20,asym=.46,bend=-.05,lift=.0)
    arm(m,17,9)
def wing_plate(m,cols,rows,thick):
    """羽先をつないだ一枚の翼。後ろの縁に羽先の刻みを残す"""
    O=[RG[i] for i in(8,7,6,5,4,3,2,1,0)]+[RG[i] for i in range(9,21)];O=[(r,t,J) for r,t,w,J,n in O]+[(S+[-.004,.0025,-.002],np.array([.0155,.0070,-.034]),(1,0,0,0)),(S+[-.012,.0010,-.004],np.array([.0060,.0060,-.040]),(.55,0,0,0))];n=len(O);P=[];U=[];J=[]
    for q in np.linspace(0,n-1,cols):
        a=int(min(np.floor(q),n-2));f=q-a;A,B=O[a],O[a+1];r=A[0]*(1-f)+B[0]*f;t=A[1]*(1-f)+B[1]*f;j=np.array(A[2])*(1-f)+np.array(B[2])*f;fr=1-(.040*np.sin(np.pi*f)**1.5 if cols>30 else 0);r=r+np.array([0,.001,.006*(1-ss(2,8,q)*0)])
        for k,v in enumerate(np.linspace(0,1,rows)):P.append(r+(t-r)*v*fr+UPN*(.0035*np.sin(np.pi*min(v*1.4,1))*(1-v)-.004*v*v));U.append([v,0,q,WING]);J.append(j)
    P=np.array(P);F=grid(rows,cols);N=normals(P,F)
    if N[:,1].sum()<0:F=F[:,::-1];N=-N
    b=len(P);m.add(P,F,N=N,U=U,J=J)
def tail(m,lod):
    if lod==0:
        for i in range(12):
            q=(i-5.5)/5.5;r=np.array([q*.0062,.0040+.0010*(1-abs(q)),-.050]);a=q*.20;tip=r+np.array([np.sin(a),-.02,-np.cos(a)])*(.0660-.003*(1-abs(q)));feather(m,r,tip,.0125,UPN,(0,0,0,1),q,TAIL,seg=8,camb=.10,asym=.5 if abs(q)<.1 else (.36 if q<0 else .64))
        # 尾の付け根の覆い
        for i in range(7):
            q=(i-3)/3;
            for s in(1,-1):r=np.array([q*.006,.0040+s*.0040,-.040]);tip=r+np.array([q*.004,-s*.0030,-.036]);feather(m,r,tip,.0115,UPN*s,(0,0,0,1),q,COVERT,seg=6,camb=.2,asym=.5)
        return
    n=[0,9,3,2][lod];rows=[0,4,2,2][lod];P=[];U=[]
    for q in np.linspace(-1,1,n):
        for v in np.linspace(0,1,rows):a=q*.20;P.append(np.array([q*.0080,.0036,-.046])+np.array([np.sin(a)*1.05,-.02,-np.cos(a)])*.0710*v+np.array([0,.001*(1-abs(q)),0]));U.append([v,q,q,TAIL])
    P=np.array(P);F=grid(rows,n);N=normals(P,F)
    if N[:,1].sum()<0:F=F[:,::-1];N=-N
    m.add(P,F,N=N,U=U,J=(0,0,0,1))
def legs(m):# 飛ぶ時は腹に引き寄せた足
    for s in(-1,1):
        L=np.array([[s*.007,-.0165,-.022],[s*.0075,-.0195,-.034],[s*.007,-.0125,-.052]]);P,F,N=tube(L,[.0014,.0012,.0010],5);m.add(P,F,N=N,U=[0,0,0,LEG])
        for q in(-1,0,1):P,F,N=tube(np.array([L[-1],L[-1]+[q*.003,.0010,-.010],L[-1]+[q*.004,-.0005,-.016]]),[.0008,.0007,.0003],4);m.add(P,F,N=N,U=[0,0,0,LEG])
def bird(lod):
    m=Mesh(P=3,N=3,J=4,U=4)
    body(m,*[(38,30),(20,14),(8,6),(4,4)][lod],lod);beak(m,lod);tail(m,lod)
    if lod==0:flipx(m,wing0) # 飛ぶ時は脚を腹の羽にしまう
    if lod==1:flipx(m,lambda t:(wing_plate(t,41,4,0),arm(t,9,4)))
    if lod==2:flipx(m,lambda t:(wing_plate(t,7,3,0),arm(t,4,4)))
    if lod==3:flipx(m,lambda t:wing_plate(t,4,2,0))
    return m.done()
if __name__=='__main__':
    out=sys.argv[1] if len(sys.argv)>1 else 'work/bird.bin';A={};tri=[]
    for l in range(4):
        V,F=bird(l);tri.append(len(F));A[f'p{l}']=(V['P'],'f4');A[f'n{l}']=(np.concatenate([np.round(V['N']*127),0*V['N'][:,:1]],1),'i1');A[f'j{l}']=(np.round(V['J']*255),'u1');A[f'u{l}']=(V['U'],'f4');A[f'i{l}']=(F.reshape(-1),'u2')
        print('段',l,'頂点',len(V['P']),'三角',len(F),'幅',np.ptp(V['P'][:,0]).round(3),'長さ',np.ptp(V['P'][:,2]).round(3))
    print(round(save(out,A,dict(tri=tri,joints=dict(S=S.tolist(),E=E.tolist(),W=W.tolist(),H=H.tolist())))/1e3),'KB')
