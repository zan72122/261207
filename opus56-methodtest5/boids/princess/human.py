"""姫の体：CC0 の基準人体（MakeHuman / MPFB2）に、顔立ちの台本と立ち姿を与える。
   長さはメートル。体の座標は +z が正面、+x が本人の左。出力：姿勢ずみの頂点・安静座標・骨・表情の変形量・距離場"""
import sys,os,json,gzip,shutil;sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','geo'))
from kit import *
MH=os.path.join(os.path.dirname(os.path.abspath(__file__)),'mh');SRC=os.environ.get('MH_SRC')  # 開発時だけ：anny/data の場所。使った物だけ mh/ へ写す
def mh(name,src):
    f=os.path.join(MH,name)
    if not os.path.exists(f):
        if not SRC:raise FileNotFoundError(name)
        os.makedirs(os.path.dirname(f),exist_ok=True);s=os.path.join(SRC,src)
        if s.endswith('.target') or (s.endswith(('.obj','.json')) and f.endswith('.gz')):gzip.open(f,'wb',9).write(open(s,'rb').read())
        else:shutil.copyfile(s,f)
    return gzip.open(f,'rt') if f.endswith('.gz') else open(f)
def load_obj():
    V=[];F=[];G=[];g=''
    for l in mh('base.obj.gz','mpfb2/3dobjs/base.obj'):
        if l.startswith('v '):V.append([float(x) for x in l.split()[1:4]])
        elif l.startswith('g '):g=l.split()[1]
        elif l.startswith('f '):F.append([int(x.split('/')[0])-1 for x in l.split()[1:]]);G.append(g)
    return np.array(V)*.1,np.array(F),np.array(G)
def tgt(name):
    f=mh('targets/'+name.replace('/','__')+'.target.gz','mpfb2/targets/'+name+'.target.gz') if not name.startswith('unit:') else mh('targets/unit__'+name[5:]+'.target.gz','faceunits01/targets/faceunits/'+name[5:]+'.target');i=[];d=[]
    for l in f:
        a=l.split()
        if len(a)==4 and l[0]!='#':i.append(int(a[0]));d.append([float(x) for x in a[1:]])
    return np.array(i,int),np.array(d).reshape(-1,3)*.1
def add(V,L):
    for k,w in L.items():
        for s in('lr' if '#' in k else 'x'):i,d=tgt(k.replace('#',s));V[i]+=d*w
BODY={'macrodetails/caucasian-female-young':.66,'macrodetails/asian-female-young':.34,'macrodetails/universal-female-young-averagemuscle-averageweight':.40,'macrodetails/universal-female-young-averagemuscle-minweight':.60,
 'macrodetails/proportions/female-young-averagemuscle-averageweight-idealproportions':.75,'macrodetails/height/female-young-averagemuscle-averageweight-maxheight':.14,'breast/female-young-averagemuscle-averageweight-averagecup-maxfirmness':.8,'breast/nipple-point-decr':1,'breast/nipple-size-decr':1,
 'neck/neck-scale-horiz-decr':.75,'neck/neck-scale-vert-incr':.16,'neck/neck-scale-depth-decr':.50,'torso/measure-waist-circ-decr':.12,'torso/measure-shoulder-dist-decr':.15,
 'hands/#-hand-fingers-diameter-decr':.30,'hands/#-hand-fingers-length-incr':.22,'arms/#-upperarm-fat-decr':.2}
FACE={'head/head-age-decr':.10,'head/head-oval':.42,'head/head-invertedtriangular':.22,'head/head-scale-horiz-decr':.10,'head/head-back-scale-depth-incr':.12,'head/head-fat-decr':.06,
 'forehead/forehead-scale-vert-decr':.24,'forehead/forehead-nubian-incr':.15,'forehead/forehead-temple-incr':.25,
 'eyes/#-eye-scale-incr':.72,'eyes/#-eye-corner2-up':.34,'eyes/#-eye-height2-incr':.34,'eyes/#-eye-height3-incr':.12,'eyes/#-eye-trans-out':.04,'eyes/#-eye-bag-decr':.6,'eyes/#-eye-trans-down':.12,'eyes/#-eye-eyefold-up':.28,
 'eyebrows/eyebrows-trans-up':.22,'eyebrows/eyebrows-angle-up':.12,'eyebrows/eyebrows-trans-backward':.35,
 'nose/nose-scale-horiz-decr':.38,'nose/nose-nostrils-width-decr':.38,'nose/nose-point-width-decr':.34,'nose/nose-point-up':.30,'nose/nose-curve-concave':.18,'nose/nose-scale-vert-decr':.24,'nose/nose-width2-decr':.22,'nose/nose-hump-decr':.3,'nose/nose-base-up':.12,'nose/nose-volume-decr':.12,
 'mouth/mouth-upperlip-volume-incr':.26,'mouth/mouth-lowerlip-volume-incr':.34,'mouth/mouth-upperlip-height-incr':.22,'mouth/mouth-lowerlip-height-incr':.24,'mouth/mouth-cupidsbow-incr':.45,'mouth/mouth-angles-up':.35,'mouth/mouth-scale-horiz-incr':.16,'mouth/mouth-trans-up':.12,'mouth/mouth-philtrum-volume-incr':.1,
 'chin/chin-width-decr':.62,'chin/chin-height-decr':.26,'chin/chin-triangle':.30,'chin/chin-prominent-incr':.12,'chin/chin-bones-decr':.45,'chin/chin-jaw-drop-decr':.22,
 'cheek/#-cheek-bones-incr':.34,'cheek/#-cheek-volume-incr':.10,'cheek/#-cheek-trans-up':.28,'ears/#-ear-scale-decr':.35,'ears/#-ear-wing-decr':.6,'ears/#-ear-flap-decr':.2}
UC='expression/units/caucasian/'
REST={UC+'mouth-corner-puller':.30,UC+'mouth-compression':.10,UC+'eyebrows-left-inner-up':.28,UC+'eyebrows-right-inner-up':.24,'unit:cheekSquintLeft':.16,'unit:cheekSquintRight':.14}
MORPH={'blink':{'unit:eyeBlinkLeft':1.08,'unit:eyeBlinkRight':1.08},'smile':{'unit:mouthSmileLeft':.62,'unit:mouthSmileRight':.62,'unit:cheekSquintLeft':.60,'unit:cheekSquintRight':.60,'unit:eyeSquintLeft':.45,'unit:eyeSquintRight':.45},'up':{'unit:eyeLookUpLeft':1.,'unit:eyeLookUpRight':1.}}
ASYM=[([.034,1.5655,.125],[.020,.010,.05],[0,.0010,0]),([-.040,1.562,.120],[.020,.009,.05],[.0002,-.0004,0]),([-.0245,1.4855,.125],[.012,.011,.04],[-.0004,.0010,.0002]),([0,1.508,.155],[.013,.016,.03],[.0005,0,0]),([-.006,1.45,.125],[.034,.018,.06],[-.0008,0,0]),([-.046,1.5,.1],[.022,.020,.05],[-.0004,.0003,.0008])]
# ---- 細分（カトマル・クラーク）。列に並べた属性を一度に ----
def subdivide(A,F):
    """A:(n,k) 属性、F:(m,4)。形も重みも変形量も同じ式で細かくする"""
    n=len(A);E=np.sort(np.stack([F,np.roll(F,-1,1)],-1).reshape(-1,2),1);U,inv,cnt=np.unique(E,axis=0,return_inverse=True,return_counts=True);inv=inv.reshape(-1);ne=len(U);nf=len(F);fp=A[F].mean(1);fe=inv.reshape(-1,4)
    es=np.zeros((ne,A.shape[1]));np.add.at(es,inv,np.repeat(fp,4,0));mid=(A[U[:,0]]+A[U[:,1]])/2;ep=np.where((cnt==2)[:,None],(mid*2+es)/4,mid)
    val=np.bincount(F.ravel(),minlength=n).astype(float);fs=np.zeros_like(A);np.add.at(fs,F.ravel(),np.repeat(fp,4,0));ms=np.zeros_like(A);np.add.at(ms,U[:,0],mid);np.add.at(ms,U[:,1],mid)
    b=cnt!=2;bn=np.zeros(n,bool);bn[U[b].ravel()]=1;bs=np.zeros_like(A);np.add.at(bs,U[b][:,0],mid[b]);np.add.at(bs,U[b][:,1],mid[b]);bc=np.bincount(U[b].ravel(),minlength=n)
    m=np.maximum(val,1)[:,None];o=(fs/m+2*ms/m+(m-3)*A)/m;o[val==0]=A[val==0];k=bn&(bc==2);o[k]=(bs[k]+2*A[k])/4;k=bn&(bc!=2);o[k]=A[k]
    Q=np.stack([F,n+fe,np.repeat(n+ne+np.arange(nf)[:,None],4,1),n+np.roll(fe,1,1)],-1).reshape(-1,4);return np.concatenate([o,ep,fp]),Q
# ---- 四元数と骨 ----
def qm(a,b):
    ax,ay,az,aw=np.moveaxis(np.asarray(a,float),-1,0);bx,by,bz,bw=np.moveaxis(np.asarray(b,float),-1,0);return np.stack([aw*bx+ax*bw+ay*bz-az*by,aw*by-ax*bz+ay*bw+az*bx,aw*bz+ax*by-ay*bx+az*bw,aw*bw-ax*bx-ay*by-az*bz],-1)
qc=lambda q:np.asarray(q)*[-1,-1,-1,1]
def qax(a,ang):a=nrm(np.asarray(a,float));return np.r_[a*np.sin(ang/2),np.cos(ang/2)]
def qfrom(a,b):a=nrm(np.asarray(a,float));b=nrm(np.asarray(b,float));q=np.r_[np.cross(a,b),1+a@b];return q/np.linalg.norm(q)
def qrot(q,v):v=np.asarray(v,float);u=np.asarray(q)[...,:3];w=np.asarray(q)[...,3:];t=2*np.cross(u,v);return v+w*t+np.cross(u,t)
def qmat(M):
    from scipy.spatial.transform import Rotation as Rt;return Rt.from_matrix(M).as_quat()
D2=np.pi/180
class Rig:
    def __init__(s,V,Fg):
        r=json.load(mh('rig.json.gz','mpfb2/rigs/standard/rig.default.json'));s.b=r.get('bones',r);w=json.load(mh('weights.json.gz','mpfb2/rigs/standard/weights.default.json'))['weights']
        def pt(e):
            if e['strategy']=='CUBE':return V[np.unique(Fg[e['cube_name']])].mean(0)
            return V[e.get('vertex_indices') or [e['vertex_index']]].mean(0)
        s.names=[];done=set()
        def visit(n):
            if n in done:return
            if s.b[n]['parent']:visit(s.b[n]['parent'])
            done.add(n);s.names.append(n)
        for n in s.b:visit(n)
        s.head={n:pt(s.b[n]['head']) for n in s.names};s.tail={n:pt(s.b[n]['tail']) for n in s.names};s.q={n:np.array([0,0,0,1.]) for n in s.names};s.W=np.zeros((len(V),len(s.names)))
        for j,n in enumerate(s.names):
            for i,x in w.get(n,[]):s.W[i,j]=x
        k=s.W.sum(1)==0;s.W[k,0]=1;s.W/=s.W.sum(1,keepdims=True)
    def dir(s,n):return nrm(s.tail[n]-s.head[n])
    def solve(s):
        s.G={}
        for n in s.names:
            p=s.b[n]['parent'];q=s.q[n];h=s.head[n]
            if p:Q,t=s.G[p];s.G[n]=(qm(Q,q),qrot(Q,h)+t-qrot(qm(Q,q),h))
            else:s.G[n]=(q,h-qrot(q,h))
    def pt(s,n,tail=False):s.solve();Q,t=s.G[n];return qrot(Q,s.tail[n] if tail else s.head[n])+t
    def rot(s,n,ax,deg):s.q[n]=qm(s.q[n],qax(ax,deg*D2))
    def aim(s,n,d,twist=0.):s.solve();P=s.G[s.b[n]['parent']][0];c=qrot(P,s.dir(n));s.q[n]=qm(qc(P),qm(qax(d,twist*D2),qm(qfrom(c,d),P)))
    def orient(s,n,d,up,rd,ru):
        fr=lambda z,y:(lambda z,y:np.stack([np.cross(y,z),y,z],1))(nrm(z),nrm(y-z*(y@z/(z@z))));s.solve();G=qmat(fr(np.asarray(d,float),np.asarray(up,float))@fr(rd,ru).T);s.q[n]=qm(qc(s.G[s.b[n]['parent']][0]),G)
    def skin(s,V):# 二重四元数：腕をひねっても細らない
        s.solve();Q=np.array([s.G[n][0] for n in s.names]);t=np.array([s.G[n][1] for n in s.names]);E=.5*qm(np.c_[t,np.zeros(len(t))],Q);W=s.W;j0=np.argmax(W,1);sg=np.sign(np.einsum('ik,jk->ij',Q[j0],Q));sg[sg==0]=1;w=W*sg;r=w@Q;d=w@E;l=np.linalg.norm(r,axis=1,keepdims=True);r/=l;d/=l
        return qrot(r,V)+2*qm(d,qc(r))[:,:3],r
def pose(R):
    """立ち姿：重心は右脚、胸をひらき、左腕を前上へ。人差し指が止まり木"""
    X,Y,Z=np.eye(3);H=R.head
    R.rot('root',Z,-1.0);R.rot('spine05',Z,2.2);R.rot('spine04',X,-2.5);R.rot('spine03',X,-3);R.rot('spine03',Y,3);R.rot('spine02',Y,4);R.rot('spine02',X,-2);R.rot('spine01',Z,-2.4)
    R.rot('neck01',X,2);R.rot('neck01',Y,4);R.rot('neck02',Y,4);R.rot('head',Y,7);R.rot('head',X,-7);R.rot('head',Z,-4)
    R.rot('clavicle.L',Z,8);R.rot('clavicle.L',Y,-9);R.rot('clavicle.R',Z,1);R.rot('clavicle.R',Y,-4)
    # 脚：右に重心、左足を半歩前へ
    R.rot('upperleg01.L',X,-13);R.rot('upperleg01.L',Z,2);R.rot('lowerleg01.L',X,13);R.rot('upperleg01.R',X,2)
    def hand(s):
        a,b,c,w=H['finger2-1.'+s],H['finger5-1.'+s],R.tail['finger3-3.'+s],H['wrist.'+s];d=nrm(H['finger3-1.'+s]-w);n=nrm(np.cross(b-a,c-a));n=-n if n[1]<0 else n;return d,nrm(n-d*(n@d))
    def flex(s,f,k,deg,spread=0):
        n=hand(s)[1];b=f'finger{f}-{k}.{s}';d=R.dir(b)
        if f==1:n=nrm(np.array([.15 if s=='L' else -.15,.75,-.6]))
        R.rot(b,-nrm(np.cross(d,n)),deg)
        if spread:R.rot(b,n,spread*(1 if s=='L' else -1))
    def arm(s,W,pole,hd,hn,tw0,tw1,share=.6):
        rd,rn=hand(s);S=R.pt('upperarm01.'+s);l1=np.linalg.norm(H['lowerarm01.'+s]-H['upperarm01.'+s]);l2=np.linalg.norm(H['wrist.'+s]-H['lowerarm01.'+s]);v=W-S;L=min(np.linalg.norm(v),(l1+l2)*.995);u=nrm(v);p=np.asarray(pole,float);p=nrm(p-u*(p@u));a=(l1*l1-l2*l2+L*L)/(2*L);h=np.sqrt(max(0,l1*l1-a*a));E=S+u*a+p*h;Wc=S+u*L
        for b in('upperarm02.','lowerarm02.'):R.q[b+s]=np.array([0,0,0,1.])
        R.aim('upperarm01.'+s,E-S,tw0);R.rot('upperarm02.'+s,R.dir('upperarm02.'+s),tw1);R.aim('lowerarm01.'+s,Wc-R.pt('lowerarm01.'+s));R.orient('wrist.'+s,hd,hn,rd,rn);q=R.q['wrist.'+s];ax=R.dir('lowerarm02.'+s);t=2*np.arctan2(q[:3]@ax,q[3]);t=(t+np.pi)%(2*np.pi)-np.pi;R.q['lowerarm02.'+s]=qax(ax,t*share);R.orient('wrist.'+s,hd,hn,rd,rn);return t/D2,np.linalg.norm(v)/(l1+l2)
    # 左手：人差し指をまっすぐ、ほかはやわらかく折る
    for f,(a,b,c) in{2:(4,10,8),3:(17,20,12),4:(33,40,24),5:(20,34,18)}.items():flex('L',f,1,a,[0,0,3,3,-2,-10][f]);flex('L',f,2,b);flex('L',f,3,c)
    flex('L',1,1,8);flex('L',1,2,14);flex('L',1,3,12)
    print('左腕',arm('L',np.array([.335,1.440,.372]),[.6,-1.,-.1],[.06,.16,1.],[-.10,1.,-.16],-6,-12))
    # 右腕：低く後ろへひらき、指先に風を通す
    for f,(a,b,c) in{2:(6,14,8),3:(14,20,12),4:(20,24,14),5:(12,20,12)}.items():flex('R',f,1,a,[0,0,7,1,-4,-11][f]);flex('R',f,2,b);flex('R',f,3,c)
    flex('R',1,1,4);flex('R',1,2,10);flex('R',1,3,8)
    print('右腕',arm('R',np.array([-.365,1.005,-.055]),[-.5,-.2,-1.],[-.62,-.66,.32],[-.62,.74,.10],14,8));R.solve()
GROUP=['root','spine','chest','neck','head','clavL','uarmL','farmL','handL','clavR','uarmR','farmR','handR']
PIV=dict(root='root',spine='spine03',chest='spine01',neck='neck01',head='head',clavL='clavicle.L',uarmL='upperarm01.L',farmL='lowerarm01.L',handL='wrist.L',clavR='clavicle.R',uarmR='upperarm01.R',farmR='lowerarm01.R',handR='wrist.R')
PAR=dict(root=None,spine='root',chest='spine',neck='chest',head='neck',clavL='chest',uarmL='clavL',farmL='uarmL',handL='farmL',clavR='chest',uarmR='clavR',farmR='uarmR',handR='farmR')
def group(n):
    s=n[-1]
    if n.startswith(('metacarpal','finger','wrist')):return 'hand'+s
    if n.startswith('lowerarm'):return 'farm'+s
    if n.startswith('upperarm'):return 'uarm'+s
    if n.startswith(('clavicle','shoulder')):return 'clav'+s
    if n.startswith('neck'):return 'neck'
    if n in('spine03','spine02'):return 'spine'
    if n.startswith(('spine01','breast')):return 'chest'
    if n.startswith(('root','spine','pelvis','upperleg','lowerleg','foot','toe')):return 'root'
    return 'head'
def build():
    V,F,G=load_obj();add(V,BODY);add(V,FACE);add(V,REST);Fg={g:F[G==g] for g in np.unique(G)};V[:,1]-=V[np.unique(Fg['body']),1].min()
    # 目をひと回り大きく。鼻筋では 0 に消える
    eye={}
    for s in 'lr':
        e=V[np.unique(Fg[f'helper-{s}-eye'])];c=(e.max(0)+e.min(0))/2;d=np.linalg.norm((V-c)*[1,1,.8],axis=1);w=1-ss(.017,.040,d);V+=(V-c)*(.07*w)[:,None]
    ml=mouthline(V,Fg);x=np.abs(V[:,0]);s_=V[:,1]-ml(x);w=np.exp(-(s_/.0042)**2)*(1-ss(.0215,.027,x))*(V[:,2]>.12)*(x<.027)*(np.abs(s_)<.012);V[:,1]-=np.sign(s_)*.00085*w*(.55+.45*ss(0,.012,x))
    M={}
    for m,L in MORPH.items():U=np.zeros_like(V);add(U,L);M[m]=U
    R=Rig(V,Fg);pose(R);P,rq=R.skin(V);d=np.zeros_like(V)
    for c,r,v in ASYM:d+=np.exp(-(((V-c)/r)**2).sum(1))[:,None]*np.array(v)*(V[:,1]>1.40)[:,None]
    P+=qrot(rq,d);M={m:qrot(rq,u) for m,u in M.items()};GW=np.zeros((len(V),len(GROUP)))
    for j,n in enumerate(R.names):GW[:,GROUP.index(group(n))]+=R.W[:,j]
    return dict(V=V,P=P,F=F,G=G,Fg=Fg,R=R,M=M,GW=GW,rq=rq,ml=ml)
def mouthline(V,Fg):
    """唇の合わせ目（安静座標）：正面から見た上唇と下唇の境。x の二次式で近似"""
    b=V[:13380];up=tgt('mouth/mouth-upperlip-volume-incr');lo=tgt('mouth/mouth-lowerlip-volume-incr')
    def c(t):i,d=t;k=i<13380;i=i[k];w=np.linalg.norm(d[k],axis=1);return b[i],w
    pu,wu=c(up);pl,wl=c(lo);k=(np.abs(pu[:,0])<.004)&(wu>wu.max()*.25);l=(np.abs(pl[:,0])<.004)&(wl>wl.max()*.25);y0=(pu[k,1].min()+pl[l,1].max())/2;return lambda x,y0=y0:y0+9.*np.asarray(x)**2
def part(B,sel,lv):
    """面を選び、細分して属性ごとに返す"""
    F=B['F'][sel];u,i=np.unique(F,return_inverse=True);F=i.reshape(-1,4);k=list(B['M']);A=np.concatenate([B['P'][u],B['V'][u],B['GW'][u]]+[B['M'][m][u] for m in k],1)
    for _ in range(lv):A,F=subdivide(A,F)
    g=len(GROUP);return dict(P=A[:,:3],R=A[:,3:6],W=A[:,6:6+g],M={m:A[:,6+g+3*j:9+g+3*j] for j,m in enumerate(k)},F=quad2tri(F))
def sdf(P,F,h=.0075,pad=.06):
    """体の距離場（外が正）。髪と布の当たりに使う"""
    from scipy.spatial import cKDTree;N=normals(P,F);lo=P.min(0)-pad;n=np.ceil((P.max(0)+pad-lo)/h).astype(int)+1;g=np.stack(np.meshgrid(*[lo[k]+h*np.arange(n[k]) for k in range(3)],indexing='ij'),-1).reshape(-1,3);t=cKDTree(P);d,i=t.query(g,k=1,workers=-1,distance_upper_bound=.12);D=np.full(len(g),.12);k=np.isfinite(d);v=g[k]-P[i[k]];s=np.einsum('ij,ij->i',v,N[i[k]]);D[k]=np.where(s<0,-1,1)*np.where(d[k]<.02,np.abs(s)*.6+d[k]*.4,d[k]);return dict(D=D.reshape(n).astype(np.float32),lo=lo,h=h)
if __name__=='__main__':
    import time;t=time.time();B=build();P=B['P'];R=B['R'];print('背',B['V'][np.unique(B['Fg']['body']),1].max().round(3),'秒',round(time.time()-t,1));print('唇の合わせ目',float(B['ml'](0)))
    for n in('head','neck01','eye.L','eye.R','finger2-1.L','finger2-2.L','wrist.L','wrist.R','upperarm01.L','upperarm01.R','spine05','foot.L','foot.R'):print(n,R.pt(n).round(4),R.head[n].round(4))
