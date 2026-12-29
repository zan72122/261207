"""姫の組み立て：肌・目・睫毛・眉・髪・ドレス・冠を、骨つきの一つのメッシュにして assets/princess.bin へ書く。
   使い方: ANNY=<anny/data のある所> python3 princess/make.py assets/princess.bin   （出力はコミット済み。普段の build では走らせない）"""
import sys,json,struct,os;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from base import *
import trimesh
rng=np.random.default_rng(7)
nrm=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-12)
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def lch(L,C,h):
    h=np.radians(h);a=C*np.cos(h);b=C*np.sin(h);l=(L+.3963377774*a+.2158037573*b)**3;m=(L-.1055613458*a-.0638541728*b)**3;s=(L-.0894841775*a-1.291485548*b)**3
    return np.clip(np.stack([4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s],-1),0,1)
SKIN,EYE,LASH,HAIR,CLOTH,PETAL,GOLD,GEM,MOUTH,BROW,SHEER,SILKW=range(12)
B=build();V,idx,names=B['V'],B['idx'],B['names'];bones=B['bones'];nB=len(names)
bi=lambda n:names.index(n)
def bone(name,parent,head,tail):names.append(name);bones.append(dict(name=name,parent=bi(parent) if isinstance(parent,str) else parent,head=np.array(head,float),tail=np.array(tail,float)));return len(names)-1
class Out:
    def __init__(s):s.P=[];s.N=[];s.UV=[];s.C=[];s.T=[];s.J=[];s.W=[];s.M=[];s.F=[];s.n=0;s.mo={m:[] for m,_ in MORPH};s.parts={}
    def add(s,name,P,F,mat,N=None,UV=None,C=None,T=None,W=None,mo=None,twist=0):
        P=np.asarray(P,float);F=np.asarray(F,int);n=len(P)
        if N is None:
            m=trimesh.Trimesh(P,F,process=False);N=np.zeros((n,3));fn=np.cross(P[F[:,1]]-P[F[:,0]],P[F[:,2]]-P[F[:,0]])
            for k in range(3):np.add.at(N,F[:,k],fn)
        s.P.append(P);s.N.append(nrm(N));s.UV.append(np.zeros((n,2)) if UV is None else np.asarray(UV,float));C=np.ones((n,4)) if C is None else np.asarray(C,float)
        if C.ndim==1:C=np.tile(C,(n,1))
        if C.shape[1]==3:C=np.concatenate([C,np.ones((n,1))],1)
        s.C.append(C);s.T.append(np.tile([0.,1.,0.],(n,1)) if T is None else nrm(np.asarray(T,float)));
        W=np.asarray(W,float);
        if W.ndim==1:W=np.tile(W,(n,1))
        s.J.append((W.shape[1],W));s.M.append(np.full(n,mat));s.F.append(F+s.n);
        for m in s.mo:
            d=None if mo is None else mo.get(m)
            if d is not None:
                k=np.where(np.abs(d).sum(1)>2e-5)[0]
                if len(k):s.mo[m].append((k+s.n,d[k]))
        s.parts[name]=(s.n,s.n+n);s.n+=n
O=Out()
def one(b):w=np.zeros(len(names));w[bi(b) if isinstance(b,str) else b]=1;return w
def tri(Q):Q=np.asarray(Q);return np.concatenate([Q[:,[0,1,2]],Q[:,[0,2,3]]])
def grid(nu,nv,wrap=False):# nu 列（wrap で閉じる）×nv 行
    f=[];m=nu if wrap else nu-1
    for j in range(nv-1):
        for i in range(m):a=j*nu+i;b=j*nu+(i+1)%nu;f.append([a,b,b+nu,a+nu])
    return tri(f)
# ================= 体 =================
Fb=np.array([f for f,g in zip(B['F'],B['G']) if g=='body']);nb=13380;body=trimesh.Trimesh(V[:nb],tri(Fb),process=False)
W0=B['W'][:nb]
# 見える肌だけ残す：頭・首・肩・胸元・腕・手
keepv=(V[:nb,1]>1.135)|(W0[:,[i for i,x in enumerate(names) if any(k in x for k in('arm','hand','index','middle','ring','pinky','thumb'))]].sum(1)>.3)
Fk=Fb[keepv[Fb].all(1)];used=np.unique(Fk);re=-np.ones(nb,int);re[used]=np.arange(len(used));Fk=re[Fk]
M1,F1=cc_matrix(Fk,len(used));Vs=M1@V[used];Ws=M1@W0[used];mo={m:M1@d[used] for m,d in B['U'].items()}
def field(name,sc=1.):
    i,d=tgt(MP+'targets/'+name+'.target.gz');o=np.zeros(nb+6000);o[i]=np.linalg.norm(d,axis=1);return M1@o[:nb][used]
lipU=field('mouth/mouth-upperlip-volume-incr');lipL=field('mouth/mouth-lowerlip-volume-incr')
lip=np.clip(np.maximum(lipU/lipU.max(),lipL/lipL.max())*2.0,0,1)
# 口角：唇の色を、口の切れ目の端まで細く届かせる
_q=lip>.55;_x=np.abs(Vs[_q,0]).max();_c=Vs[_q][np.abs(Vs[_q,0])>_x-.0025].mean(0);_e=((np.abs(Vs[:,0])-(_x+.0022))/.0068)**2+((Vs[:,1]-(_c[1]+.0012))/.0030)**2+((Vs[:,2]-_c[2])/.014)**2
lip=np.maximum(lip,np.where(Vs[:,2]>_c[2]-.02,np.clip(1.25-_e*.75,0,1)*.57,0));print('口角',_x,_c)
print('肌',len(Vs),'頂点',len(F1)*2,'三角')
O.add('skin',Vs,tri(F1),SKIN,C=np.stack([lip,lipU/(lipU.max()+1e-9),np.zeros(len(Vs)),np.ones(len(Vs))],1),W=np.pad(Ws,((0,0),(0,len(names)-Ws.shape[1]))),mo=mo)
skinN=O.N[0];head=trimesh.Trimesh(Vs,tri(F1),process=False)
# 表面へ貼る物（眉など）の結び付け：最も近い三角形の重心座標で、骨の重みと表情を写す
def bind(P):
    from trimesh.proximity import closest_point
    c,d,t=closest_point(head,P);f=head.faces[t];bc=trimesh.triangles.points_to_barycentric(head.triangles[t],c);bc=np.clip(bc,0,1);bc/=bc.sum(1,keepdims=True)
    mix=lambda A:(A[f]*bc[:,:,None]).sum(1);return c,nrm(mix(skinN)),mix(Ws),{m:mix(x) for m,x in mo.items()}
# ================= 目 =================
eyes=[]
for s in 'lr':
    e=V[idx(f'helper-{s}-eye')];c=(e.max(0)+e.min(0))/2;r=(e[:,1].max()-e[:,1].min())/2;c=c-np.array([0,0,.0012]);r+=.0012;eyes.append((c,r));bone('eye_'+s,'head',c,c+[0,0,r])
    nu,nv=28,20;P=[];UV=[]
    for j in range(nv):
        th=np.pi*.62*(j/(nv-1))**1.0
        for i in range(nu):
            ph=2*np.pi*i/nu;d=np.array([np.sin(th)*np.cos(ph),np.sin(th)*np.sin(ph),np.cos(th)]);q=r*(1+.055*np.exp(-(th/.42)**4));P.append(c+d*q);UV.append([d[0],d[1]])
    O.add('eye_'+s,P,grid(nu,nv,True),EYE,UV=UV,W=one('eye_'+s),C=[c[0]*0+(1 if s=='l' else 0),0,0,1])
C0,R0=eyes[0];print('目の中心',C0,'半径',R0)
# ================= 口の中 =================
for nme,c in(('helper-upper-teeth',[.93,.90,.84]),('helper-lower-teeth',[.92,.88,.82]),('helper-tongue',[.80,.34,.34])):
    I=idx(nme);re=-np.ones(len(V),int);re[I]=np.arange(len(I));f=np.array([[re[v] for v in q] for q,g in zip(B['F'],B['G']) if g==nme])
    O.add(nme,V[I],tri(f),MOUTH,C=c+[1],W=one('head'),mo={m:d[I] for m,d in B['U'].items()})
# ================= 睫毛（一本ずつ） =================
def rim(c,r,sg,up,n=40):# 瞼の縁：正面から見て、目玉が皮膚に隠れ始める所を角度ごとに探す（形にも表情にも付いてくる結び付けを返す）
    th=np.linspace(np.radians(-6),np.radians(186),n) if up else np.linspace(np.radians(-8),np.radians(-172),n);rh=np.arange(.003,.030,.00012);out=[];bnd=[]
    for t in th:
        p=c+np.stack([sg*np.cos(t)*rh,np.sin(t)*rh,np.full(len(rh),.06)],1);tr=head.ray.intersects_first(p,np.tile([0,0,-1.],(len(p),1)));f=head.faces[np.maximum(tr,0)];fn=head.face_normals[np.maximum(tr,0)];z=p[:,2]-np.einsum('ij,ij->i',p-Vs[f[:,0]],fn)/np.where(np.abs(fn[:,2])<1e-5,1e-5,fn[:,2]);ze=c[2]+np.sqrt(np.maximum(r*r-rh**2,0));ok=(tr>=0)&((z>ze-.0002)|(rh>r*.98));k=int(np.argmax(ok)) if ok.any() else len(rh)-1;k=min(k+2,len(rh)-1)
        q=np.array([p[k,0],p[k,1],z[k]]);bc=np.clip(trimesh.triangles.points_to_barycentric(head.triangles[tr[k]][None],q[None]),0,1)[0];bc/=bc.sum();out.append(q);bnd.append((f[k],bc))
    out=np.array(out);out=np.stack([np.convolve(np.pad(out[:,k],2,mode='edge'),np.ones(5)/5,'valid') for k in range(3)],1)
    U={m:np.array([(x[f]*bc[:,None]).sum(0) for f,bc in bnd]) for m,x in mo.items()};U={m:np.stack([np.convolve(np.pad(x[:,k],2,mode='edge'),np.ones(5)/5,'valid') for k in range(3)],1) for m,x in U.items()};return out,U
def crv(P,t):# 折れ線を弧長でなめらかに引く
    from scipy.interpolate import CubicSpline
    d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(P[:,:3],axis=0),axis=1))];return CubicSpline(d/d[-1],P)(t)
for s,off in(('l',0),('r',125)):
    c,r=eyes[0 if s=='l' else 1];sg=1 if s=='l' else -1
    for up in(1,0):
        R,LU=rim(c,r,sg,up);n=46 if up else 18;P=[];f=[];C=[];src=[];uv=[];ac=[];tip=[];ts=(np.arange(n)+.5)/n;ts=np.clip(ts+rng.uniform(-.3,.3,n)/n,0,1);
        D0=np.r_[0,np.cumsum(np.linalg.norm(np.diff(R,axis=0),axis=1))];D0/=D0[-1];ip=lambda A,t:np.array([np.interp(t,D0,A[:,k]) for k in range(3)])
        from scipy.interpolate import CubicSpline
        cs=CubicSpline(D0,R)
        # 縁の線（細いアイライン）
        m=30;tt=np.linspace(0,1,m);base=cs(tt);o=nrm(base-c);a0=len(P)
        for q in range(m):
            w=(.00075 if up else .00022)*(.35+.65*np.sin(np.pi*min(1,.15+.9*(1-tt[q]))));b0=base[q]+o[q]*.0002;P+=[b0-np.array([0,1,0])*(.0002),b0+(np.array([0,1.,0]) if up else np.array([0,-1.,0]))*w+o[q]*.0005];src+=[tt[q]]*2;tip+=[0,0];C+=[[0,1,0,1]]*2;uv+=[[0,0],[1,0]];ac+=[[0,1 if up else -1,0]]*2
            if q:k=a0+q*2;f+=[[k-2,k-1,k+1],[k-2,k+1,k]]
        for q in range(n):
            t=ts[q];b0=cs(t);o=nrm(b0-c);side=(1-t);# t=0 が目尻
            L=(.0058*(.40+.72*np.exp(-((t-.18)/.30)**2)) if up else .0022*(.5+.6*np.exp(-((t-.25)/.35)**2)))*rng.uniform(.85,1.1);fan=np.array([sg*(.75-1.25*t),0,0]);cl=.35*np.sin(q*2.1)
            d=nrm(np.array([0,.30,0])*(1 if up else -1)+o*np.array([1,.5,1.])*.95+fan*.55+np.array([sg*cl*.10,0,0]));up1=np.array([0,1.,0])*(1 if up else -1);w=.00024 if up else .00016;sdv=nrm(np.cross(d,o));sdv=np.array([1.,0,0]) if np.linalg.norm(sdv)<.1 else sdv;a=len(P);K=5
            for k in range(K+1):
                x=k/K;p=b0+d*L*x+up1*L*.62*x*x;ww=w*(1-x)**.7*(1 if k else 1.2)
                P+=[p-sdv*ww,p+sdv*ww];src+=[t,t];tip+=[x*L,x*L];C+=[[1,1,0,1]]*2;uv+=[[0,x],[1,x]];ac+=[sdv]*2
                if k:e=a+k*2;f+=[[e-2,e-1,e+1],[e-2,e+1,e]]
        P=np.array(P);tip=np.array(tip);src=np.array(src);mm={}
        for m_,U_ in LU.items():
            d=np.stack([np.interp(src,D0,U_[:,k]) for k in range(3)],1)
            if up and m_=='blink'+s.upper():d[:,1]-=tip*1.25;d[:,2]+=tip*.10
            if up and m_=='lookD':d[:,1]-=tip*.55
            mm[m_]=d
        O.add(f'lash_{s}{up}',P,f,LASH,N=nrm(P-c),UV=uv,C=C,T=np.array(ac,float),W=one('head'),mo=mm)
# ================= 眉 =================
for s,sg in(('l',1),('r',-1)):
    c,r=eyes[0 if s=='l' else 1];n=26;P=[];UV=[]
    for j in range(3):
        for i in range(n):
            t=i/(n-1);x=c[0]*sg*-1*0+(c[0]-sg*.0165)+sg*.0455*t;y=c[1]+.0268+.0034*np.sin(np.pi*min(t/.58,1)*.5)-.0092*ss(.52,1.,t);w=.0052*(1-.66*t)*ss(-.12,.18,t)+.0004;P.append([x,y+(j-1)*w,c[2]+.05]);UV.append([t,j/2])
    # 眉は額の面へ落として貼る
    P=np.array(P);loc,ir,_=head.ray.intersects_location(P,np.tile([0,0,-1.],(len(P),1)),multiple_hits=False);Q=P.copy();Q[ir]=loc;cl,nn,ww,mm=bind(Q);O.add('brow_'+s,cl+nn*.0007,grid(n,3),BROW,N=nn,UV=UV,W=np.pad(ww,((0,0),(0,len(names)-ww.shape[1]))),T=np.tile([sg,.25,0],(len(P),1)),mo=mm)
for f_ in(['dress.py'] if '--nodress' not in sys.argv else [])+(['hair.py'] if '--nohair' not in sys.argv else []):exec(compile(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),f_)).read(),f_,'exec'))
# ================= 書き出し =================
nj=len(names);P=np.concatenate(O.P);N=np.concatenate(O.N);UV=np.concatenate(O.UV);C=np.concatenate(O.C);T=np.concatenate(O.T);M=np.concatenate(O.M);F=np.concatenate(O.F)
J=np.zeros((len(P),4),np.uint8);W=np.zeros((len(P),4),np.uint8);a=0
for k,w in O.J:
    n=len(w);w=np.pad(w,((0,0),(0,nj-k)));o=np.argsort(-w,1)[:,:4];q=np.take_along_axis(w,o,1);q/=np.maximum(q.sum(1,keepdims=True),1e-9);z=np.round(q*255);z[:,0]+=255-z.sum(1);J[a:a+n]=o;W[a:a+n]=z;a+=n
# かげり（遮蔽）：静止姿勢のまま、まわりの空の見え方を光線で測る
if '--noao' not in sys.argv:
    solid=np.isin(M[F[:,0]],[SKIN,CLOTH,HAIR,GOLD,SILKW]);mesh=trimesh.Trimesh(P,F[solid],process=False);ns=48;i=np.arange(ns)+.5;ph=i*2.399963;z=1-i/ns;rr=np.sqrt(1-z*z);L=np.stack([rr*np.cos(ph),rr*np.sin(ph),z],1);up=np.where(np.abs(N[:,2:3])<.9,[[0,0,1.]],[[1.,0,0]]);X=nrm(np.cross(up,N));Y=np.cross(N,X);ao=np.zeros(len(P))
    for l in L:
        d=X*l[0]+Y*l[1]+N*l[2];o=P+N*.0025+d*.002;t=mesh.ray.intersects_first(o,d);h=t>=0;ds=np.full(len(P),9.);
        if h.any():
            f=mesh.triangles[t[h]];nn=mesh.face_normals[t[h]];ds[h]=np.einsum('ij,ij->i',f[:,0]-o[h],nn)/np.where(np.abs(np.einsum('ij,ij->i',d[h],nn))<1e-6,1e-6,np.einsum('ij,ij->i',d[h],nn))
        ao+=np.clip(ds/.22,0,1)
    ao/=ns;ao=np.clip(ao*1.08,0,1)
    # 動く肩や腕のくぼみに、静止姿勢の濃い影を焼きつけない（傷のように見えるため）
    lo=np.where(M==SKIN,.80*(1-ss(1.40,1.48,P[:,1])),0);ao=lo+(1-lo)*ao;C[:,3]*=ao
face=dict(eyeL=list(eyes[0][0]),eyeR=list(eyes[1][0]),eyeR0=float(R0),mouth=list(V[idx('helper-upper-teeth')].mean(0)))
def lipc():k=O.parts['skin'];q=O.P[0];m=lip>.6;return list(q[m].mean(0))+list(q[m].max(0)-q[m].min(0))
face['lip']=lipc();nose=O.P[0][np.argmax(np.where((np.abs(O.P[0][:,0])<.01)&(O.P[0][:,1]>1.45)&(O.P[0][:,1]<1.53),O.P[0][:,2],-9))];face['nose']=list(nose)
buf=[];off=0;h=dict(n=len(P),nf=len(F),bones=[dict(name=b['name'],parent=b['parent'],head=[round(float(x),5) for x in b['head']],tail=[round(float(x),5) for x in b['tail']]) for b in bones],face={k:np.round(v,5).tolist() for k,v in face.items()},parts=O.parts,buf={},morph={})
def put(name,a):
    global off;b=a.tobytes();h['buf'][name]=[off,len(b)];b+=b'\0'*((4-len(b)%4)%4);buf.append(b);off+=len(b)
F0=F[:len(O.F[0])]
def vn_(Q):fn=np.cross(Q[F0[:,1]]-Q[F0[:,0]],Q[F0[:,2]]-Q[F0[:,0]]);n=np.zeros((O.parts['skin'][1],3));[np.add.at(n,F0[:,k],fn) for k in range(3)];return nrm(n)
n0_=vn_(P[:O.parts['skin'][1]]);MN={}
for m,l in O.mo.items():
    Q=P[:O.parts['skin'][1]].copy()
    if l:Q[l[0][0]]+=l[0][1]
    d=vn_(Q)-n0_;k=np.where(np.abs(d).max(1)>.02)[0];MN[m]=(k,d[k])
put('pos',P.astype('<f4'));q8=lambda a:np.clip(np.round(a*127),-127,127).astype('i1');put('nrm',np.concatenate([q8(N),np.zeros((len(P),1),'i1')],1));put('tan',np.concatenate([q8(T),np.zeros((len(P),1),'i1')],1));put('uv',UV.astype('<f4'));put('col',np.clip(np.round(C*255),0,255).astype('u1'));put('jnt',J);put('wgt',W);put('mat',M.astype('u1'));order=np.argsort(np.isin(M[F[:,0]],[LASH,BROW,HAIR]),kind='stable');put('idx',F[order].astype('<u4'))
for m,l in O.mo.items():
    if l:put('mi_'+m,np.concatenate([x[0] for x in l]).astype('<u4'));put('md_'+m,np.concatenate([x[1] for x in l]).astype('<f4'));put('ni_'+m,MN[m][0].astype('<u4'));put('nd_'+m,np.clip(np.round(MN[m][1]*127),-127,127).astype('i1'));h['morph'][m]=int(sum(len(x[0]) for x in l))
j=json.dumps(h,separators=(',',':')).encode();j+=b' '*((4-len(j)%4)%4);open(sys.argv[1],'wb').write(struct.pack('<II',0x534e5250,len(j))+j+b''.join(buf));print('頂点',len(P),'三角',len(F),'骨',nj,'大きさ',round((off+len(j))/1e6,2),'MB',h['morph'])
for k,(a,b) in O.parts.items():pass
