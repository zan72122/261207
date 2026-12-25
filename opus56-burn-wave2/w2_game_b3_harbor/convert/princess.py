"""姫・手灯り・子ぎつねを GLB にする。顔の前側は削らない。ディザで塗り分けた肌は頂点の連続した色に戻す。髪と毛は管の並びから作り直す"""
from common import *
import json, time, sys, rt, mats as MT, meshoptimizer as mo
from glb import Glb
from scipy.sparse import coo_matrix, diags
from core import okl
# 配布版は simplifyWithAttributes の引数の型を宣言していない(float が渡せない)ので、ここで宣言する
import ctypes as ct
from meshoptimizer import simplifier as _S
_f=_S.lib.meshopt_simplifyWithAttributes;_u,_fl,_b,_z=ct.POINTER(ct.c_uint),ct.POINTER(ct.c_float),ct.POINTER(ct.c_ubyte),ct.c_size_t
_f.argtypes=[_u,_u,_z,_fl,_z,_z,_fl,_z,_fl,_z,_b,_z,ct.c_float,ct.c_uint,_fl];_f.restype=_z
OUT=sys.argv[1] if len(sys.argv)>1 else ROOT+'/dist';t0=time.time();P=load('princess');Z0=float(T.street_z(0.));W0=np.array([.62,0,Z0]);rng=np.random.default_rng(5);log=lambda *a:print(f'[{time.time()-t0:5.1f}]',*a,flush=True)
CL=dict(skin=0,eye=1,hair=2,fur=3,dress=4,cape=5,metal=6,leather=7,gem=8,flame=9,foxfur=10,lash=11)
def cls(n):
    n=n.replace('princess_','')
    for a,b in(('skin','skin'),('lip','skin'),('lidline','skin'),('nail','skin'),('caruncle','skin'),('fox_pink','skin'),('iris','eye'),('pupil','eye'),('sclera','eye'),('catch','eye'),('fox_eye','eye'),('hair','hair'),('furbase','fur'),('fur','fur'),('fox_dark','leather'),('fox','foxfur'),('dress','dress'),('band','dress'),('satin','dress'),('ribbon','dress'),('cape','cape'),('crown','metal'),('silver','metal'),('thread','metal'),('gold','metal'),('brass','metal'),('brow','lash'),('lash','lash')):
        if n.startswith(a): return CL[b]
    return CL['leather']
def lab(c): # 線形 sRGB → OKLab
    A=np.array([[.4122214708,.5363325363,.0514459929],[.2119034982,.6806995451,.1073969566],[.0883024619,.2817188376,.6299787005]]);B=np.array([[.2104542553,.7936177850,-.0040720468],[1.9779984951,-2.4285922050,.4505937099],[.0259040371,.7827717662,-.8086757660]]);return np.cbrt(np.maximum(c@A.T,0))@B.T
def unlab(L):
    B=np.linalg.inv(np.array([[.2104542553,.7936177850,-.0040720468],[1.9779984951,-2.4285922050,.4505937099],[.0259040371,.7827717662,-.8086757660]]));A=np.linalg.inv(np.array([[.4122214708,.5363325363,.0514459929],[.2119034982,.6806995451,.1073969566],[.0883024619,.2817188376,.6299787005]]));return np.maximum((L@B.T)**3@A.T,0)
CA=np.array([lab(np.array(okl.lch(*MT.MATS[n]['a']))) for n in MT.NAMES]);CB=np.array([lab(np.array(okl.lch(*(MT.MATS[n].get('b') or MT.MATS[n]['a'])))) for n in MT.NAMES]);MI=MT.IDS
# ---- 全体の遮蔽用の場面(硝子は除く)
ALL=[(m['V'],m['F']) for k,m in P['meshes'].items() if k!='snow'];sc=rt.scene(ALL)
def dirs(N,k):
    d=nrm(rng.normal(size=(len(N)*k,3)));n=np.repeat(N,k,0);d=nrm(d+n*1.0001);return d
def seen(C,N,k=40,both=False,off=2e-4):
    v=np.zeros(len(C),bool)
    for _ in range(k//8):
        i=np.flatnonzero(~v)
        if not len(i): break
        d=dirs(N[i],8);d*=np.where(rng.random(len(d))<.5,1,-1)[:,None] if both else 1;b=rt.blocked(sc,np.repeat(C[i],8,0)+d*off,d,np.full(len(d),1.2));v[i]=~b.reshape(-1,8).all(1)
    return v
def ao(V,N,k=48,off=6e-4,far=.9):
    A=np.zeros(len(V));B=np.zeros((len(V),3))
    for _ in range(k//16): d=dirs(N,16);b=~rt.blocked(sc,np.repeat(V+N*off,16,0),d,np.full(len(d),far));A+=b.reshape(-1,16).sum(1);B+=(d*b[:,None]).reshape(-1,16,3).sum(1)
    return A/k,nrm(B+N*1e-3*k)
def group(m,names):  # 材質の集まりを、位置で溶接した1枚にする
    k=np.isin(m['M'],[i for i,n in enumerate(m['mats']) if n in names]);F=m['F'][k].astype(int);mt=np.array([MI[n] for n in m['mats']])[m['M'][k]];R=np.asarray(m['R'])[k];c=F.ravel();_,wi,w=np.unique(hash_rows(np.round(m['V'][c]*2e5)),return_index=True,return_inverse=True);w=w.ravel();V=m['V'][c[wi]];N=np.zeros_like(V,float);np.add.at(N,w,m['N'][c]);g=w.reshape(-1,3);ok=(g[:,0]!=g[:,1])&(g[:,1]!=g[:,2])&(g[:,0]!=g[:,2]);return V.astype(np.float32),nrm(N),m['UV'][c[wi]],g[ok],mt[ok],R[ok]
def vcol(nv,V,F,mt,R,rings):   # 面の色 → 頂点の連続した色
    a=np.linalg.norm(np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]),axis=1)+1e-14;L=CA[mt]*(1-R[:,None]*.6)+CB[mt]*(R[:,None]*.6);C=np.zeros((nv,3));W=np.zeros(nv)
    for j in range(3): np.add.at(C,F[:,j],L*a[:,None]);np.add.at(W,F[:,j],a)
    C/=W[:,None]
    if rings: i=np.r_[F[:,0],F[:,1],F[:,2]];j=np.r_[F[:,1],F[:,2],F[:,0]];A_=coo_matrix((np.ones(2*len(i)),(np.r_[i,j],np.r_[j,i])),shape=(nv,nv)).tocsr();D=diags(1/np.maximum(np.asarray(A_.sum(1)).ravel(),1));[C:=.4*C+.6*(D@(A_@C)) for _ in range(rings)]
    return C
def cullF(V,N,F,k=40,both=False,ring=True):
    c=V[F].mean(1);fn=nrm(np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]));fn*=np.sign((fn*N[F].sum(1)).sum(1,keepdims=True)+1e-9);v=seen(c,fn,k,both)
    if ring: q=np.zeros(len(V),bool);q[F[v].ravel()]=True;v=q[F].any(1)
    return v
OUTP=[]
def emit(name,V,N,F,C,cl,tan=None,t=None,r=None,A=None,B=None,off=6e-4):
    if A is None:
        A,B=ao(V,N,off=off)
        if np.ndim(cl)==0 and cl in(CL['dress'],CL['cape']):   # 布は表裏のある1枚。外へ開けている側を表とする
            A2,B2=ao(V,-N,off=off);e=np.r_[F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]];d=A2-A
            for _ in range(6): s_=np.zeros(len(V));c_=np.zeros(len(V));q=d*(1);[np.add.at(s_,e[:,a],np.where((N[e[:,a]]*N[e[:,1-a]]).sum(1)>0,1,-1)*q[e[:,1-a]]) for a in(0,1)];[np.add.at(c_,e[:,a],1) for a in(0,1)];d=.5*d+.5*s_/np.maximum(c_,1)
            f=d>0;N=np.where(f[:,None],-N,N);A=np.where(f,A2,A);B=np.where(f[:,None],B2,B);print(name,'裏返した点',round(float(f.mean()),3),'遮蔽の平均',round(float(A.mean()),3))
    n=len(V);OUTP.append(dict(name=name,V=V,N=N,F=F,C=C,cl=np.broadcast_to(cl,n),T=np.zeros((n,3)) if tan is None else tan,t=np.ones(n) if t is None else t,r=np.full(n,.5) if r is None else r,A=A,B=B));log(name,len(F))
def smooth_part(name,m,names,e,rings=0,lock=None,wn=.3,cull=True,both=False,cl=None,cw=0.):
    V,N,UV,F,mt,R=group(m,names)
    if not len(F): return
    C=vcol(len(V),V,F,mt,R,rings);n0=len(F)
    if cull: F=F[cullF(V,N,F,both=both)]
    if e>0:
        at=np.c_[N*wn,C*cw].astype(np.float32);d=np.zeros(F.size,np.uint32);lk=(lock(V-W0) if lock else np.zeros(len(V),bool)).astype(np.uint8);fl=lk[F].any(1);keep=F[fl];G_=F[~fl];b=np.zeros(len(V),bool);b[keep.ravel()]=True;n=mo.simplify_with_attributes(d,np.ascontiguousarray(G_.astype(np.uint32).ravel()),np.ascontiguousarray(V.astype(np.float32)),np.ascontiguousarray(at),np.ones(6,np.float32)*e,vertex_lock=np.ascontiguousarray(b.astype(np.uint8)),target_index_count=0,target_error=e,options=mo.SIMPLIFY_ERROR_ABSOLUTE);F=np.concatenate([keep,d[:n].reshape(-1,3).astype(int)])
    u,i=np.unique(F,return_inverse=True);F=i.reshape(-1,3);c=cl if cl is not None else cls(names[0]);log(name,'元',n0,end='') if 0 else None;emit(name,V[u],N[u],F,C[u],c,r=np.full(len(u),.5))
def hard_part(name,m,names,e,cull=True):   # 角のある金物: 元の法線を使う
    k=np.isin(m['M'],[i for i,n in enumerate(m['mats']) if n in names])
    if not k.any(): return
    q=dict(V=m['V'],N=m['N'],UV=m['UV'],F=m['F'][k],M=m['M'][k],R=np.zeros(k.sum()));s=simp(q,e,prune=False)
    F=s['F'];V,N=s['V'].astype(float),nrm(s['N'])
    if cull: F=F[cullF(V,N,F,ring=False)]
    u,i=np.unique(F,return_inverse=True);F=i.reshape(-1,3);mt=np.array([MI[n] for n in m['mats']])[s['m'][u]];nm=np.array(m['mats'])[s['m'][u]];emit(name,V[u],N[u],F,CA[mt]*.7+CB[mt]*.3,np.array([cls(n) for n in nm]))
def tubes_of(m,names,sides=3):   # 番号のつながりから管を1本ずつ取り出す(k 輪 × sides)
    k=np.isin(m['M'],[i for i,n in enumerate(m['mats']) if n in names]);F=m['F'][k].astype(int);nv=len(m['V']);from_=coo_matrix((np.ones(2*len(F)),(np.r_[F[:,0],F[:,1]],np.r_[F[:,1],F[:,2]])),shape=(nv,nv))
    from scipy.sparse.csgraph import connected_components as cc
    _,lb=cc(from_,directed=False);l=lb[F[:,0]];u,i,n=np.unique(l,return_inverse=True,return_counts=True);vu=np.unique(F);lv=np.searchsorted(u,lb[vu]);a=np.full(len(u),nv);b=np.zeros(len(u),int);np.minimum.at(a,lv,vu);np.maximum.at(b,lv,vu);cnt=np.bincount(lv,minlength=len(u));R=np.zeros(len(u));R[i]=np.asarray(m['R'])[k];mt=np.zeros(len(u),int);mt[i]=np.array([MI[q] for q in m['mats']])[m['M'][k]];return a,b-a+1,cnt,n,R,mt
def rebuild(name,m,names,k2,keep,cl,thick=1.,rmin=0.,off=.002,tiplen=1.):
    a,span,cnt,n,R,mt=tubes_of(m,names);tot=len(a);W=[]
    for s in(3,4):   # 3角の管と4角の管
        ok=(span==cnt)&(cnt%s==0)&(n==2*s*(cnt//s-1));
        for kk in np.unique(cnt[ok]//s):
            i=np.flatnonzero(ok&(cnt==kk*s));idx=a[i][:,None]+np.arange(kk*s)[None];V=m['V'][idx].reshape(len(i),kk,s,3).astype(float);N=m['N'][idx].reshape(len(i),kk,s,3).mean(2);c=V.mean(2);r=np.linalg.norm(V-c[:,:,None],axis=-1).mean(2);vis=np.zeros(len(i))
            for j in range(0,kk,max(1,kk//6)): vis+=seen(c[:,j],nrm(N[:,j]),16,off=r.max()*2.2+3e-4)
            vis/=len(range(0,kk,max(1,kk//6)));h=rng.random(len(i));g=(vis>.12)&(h<(keep(c-W0) if callable(keep) else keep));i=i[g];c,r,N=c[g],r[g],N[g];kn=min(kk,k2(kk) if callable(k2) else k2);t=np.linspace(0,kk-1,kn);f=np.minimum(t.astype(int),kk-2);w=(t-f)[None,:,None];lerp=lambda q:q[:,f]*(1-w)+q[:,f+1]*w;W.append((lerp(c),(lerp(r[...,None])[...,0]*thick).clip(rmin,None),lerp(N),R[i],mt[i]))
    nt=0;Vs=[];Ns=[];Fs=[];Ts=[];ts=[];Rs=[];Cs=[];off_=0
    for c,r,N,rr,mm in W:
        n,k=c.shape[:2]
        if not n: continue
        nt+=n;Tn=nrm(np.gradient(c,axis=1));X=np.cross(Tn,nrm(N));bad=np.linalg.norm(X,axis=-1)<.05;X[bad]=np.cross(Tn[bad],[.3,.1,1.]);X=nrm(X);Y=np.cross(X,Tn);q=np.array([-np.pi/6,np.pi/2,np.pi*7/6]);ring=c[:,:-1,None]+(X[:,:-1,None]*np.cos(q)[None,None,:,None]+Y[:,:-1,None]*np.sin(q)[None,None,:,None])*r[:,:-1,None,None];rn=nrm(X[:,:-1,None]*np.cos(q)[None,None,:,None]*.55+Y[:,:-1,None]*np.sin(q)[None,None,:,None]*.55+nrm(N)[:,:-1,None]*.8)
        tip=c[:,-1:]+(c[:,-1:]-c[:,-2:-1])*0;V=np.concatenate([ring.reshape(n,-1,3),tip],1);NN=np.concatenate([rn.reshape(n,-1,3),nrm(N[:,-1:])],1);nv=V.shape[1];tt=np.concatenate([np.repeat(np.linspace(0,1,k)[:-1],3),[1.]]);TT=np.concatenate([np.repeat(Tn[:,:-1],3,1),Tn[:,-1:]],1);f=[]
        for j in range(k-2):
            for s in range(3): A_,B_=j*3+s,j*3+(s+1)%3;f+=[(A_,B_,B_+3),(A_,B_+3,A_+3)]
        j=(k-2)*3;f+=[(j+s,j+(s+1)%3,nv-1) for s in range(3)];f=np.array(f);p=V[0];
        if np.einsum('ij,ij->i',np.cross(p[f[:3,1]]-p[f[:3,0]],p[f[:3,2]]-p[f[:3,0]]),rn[0,0,[0,1,2]]-nrm(N[0,0])).sum()<0: f=f[:,::-1]
        Fs.append((f[None]+np.arange(n)[:,None,None]*nv).reshape(-1,3)+off_);off_+=n*nv;Vs.append(V.reshape(-1,3));Ns.append(NN.reshape(-1,3));Ts.append(TT.reshape(-1,3));ts.append(np.tile(tt,n));Rs.append(np.repeat(rr,nv));L=CA[mm]*(1-rr[:,None])+CB[mm]*rr[:,None];Cs.append(np.repeat(L,nv,0))
    log(name,'本数',tot,'→',nt);emit(name,np.concatenate(Vs),np.concatenate(Ns),np.concatenate(Fs),np.concatenate(Cs),cl,np.concatenate(Ts),np.concatenate(ts),np.concatenate(Rs),off=off);return a,span,cnt,n
M=P['meshes'];h=M['head'];S_=lambda m,*p:[n for n in m['mats'] if any(n.startswith('princess_'+q) for q in p)]
face=lambda p:(p[:,1]<-.045)&(p[:,2]>1.075)&(p[:,2]<1.268)   # 顔の前側(額から顎まで): 削らない
smooth_part('face',h,S_(h,'skin','lip','lidline','caruncle'),.00025,2,face,cw=2.)
smooth_part('eyes',h,S_(h,'iris','pupil','sclera'),0,0,cl=CL['eye'])
hard_part('lashes',h,S_(h,'lash','brow'),.00011,cull=False)
m=M['hands'];smooth_part('hands',m,S_(m,'skin','nail'),.00018,2,cw=2.);smooth_part('sleeves',m,['princess_dress'],.0003);smooth_part('boots',m,['princess_leather','princess_sole'],.0006,cl=CL['leather']);smooth_part('cufffur',m,['princess_furbase'],.0010);rebuild('cuffhair',m,['princess_fur'],3,.32,CL['fur'],2.0);hard_part('handtrim',m,['princess_ribbon','princess_thread','princess_silver'],.00025)
m=M['hair'];smooth_part('hairbase',m,['princess_hair_d'],.0008,cl=CL['hair']);rebuild('hair',m,['princess_hair'],lambda k:max(4,int(np.ceil(k*.34))),lambda c:np.where((c[:,:,2].mean(1)>1.02)&(c[:,:,1].mean(1)<-.02),.80,.50),CL['hair'],1.32,.00014);hard_part('hairbow',m,['princess_ribbon'],.0004)
m=M['dress'];smooth_part('dress',m,['princess_dress'],.00035,wn=.5);smooth_part('band',m,['princess_band'],.0004);smooth_part('satin',m,['princess_satin'],.0004);smooth_part('lining',m,['princess_dress_in'],.0012);hard_part('embroidery',m,['princess_thread'],.00032);hard_part('sequins',m,['princess_silver'],.0006)
m=M['cape'];smooth_part('cape',m,['princess_cape'],.0005,cl=CL['cape']);smooth_part('capelining',m,['princess_cape_in'],.0008,cl=CL['cape']);smooth_part('furbase',m,['princess_furbase'],.0010);rebuild('capefur',m,['princess_fur'],3,.29,CL['fur'],2.1);hard_part('capegold',m,['princess_gold','princess_silver'],.00035)
m=M['props'];q=m['V']-W0;lan=(q[:,0]<-.105)&(q[:,1]<-.17)&(q[:,2]<.90);lf=lan[m['F']].all(1);sub=lambda k:dict(m,F=m['F'][k],M=m['M'][k],R=np.asarray(m['R'])[k]);print('灯籠の面',int(lf.sum()),'/',len(lf),'高さ',q[lan].min(0).round(3),q[lan].max(0).round(3));hard_part('crown',sub(~lf),m['mats'],.00012);hard_part('lantern',sub(lf),m['mats'],.0001,cull=False)
for k,(g,mm) in P['special'].items():
    f=mm['F'].astype(int);nm=k if k!='lantern_pane' else 'lanternpane';c=np.array({'gem_ice':(.82,.055,250),'lead_crystal':(.86,.05,262),'princess_pane':(.66,.03,240)}[g]);V=mm['V'].astype(float);emit('lantern_'+nm if 'pane' in nm else nm,V,nrm(mm['N']),f,np.tile(lab(np.array(okl.lch(*c))),(len(V),1)),CL['gem'],A=np.ones(len(V)),B=nrm(mm['N']))
l=P['lights'][0];V=l['V'].astype(float);cc_=V.mean(0);emit('lantern_flame',V,nrm(V-cc_),l['F'].astype(int),np.tile(lab(np.array(okl.lch(.93,.11,84))),(len(V),1)),CL['flame'],t=(V[:,2]-V[:,2].min())/np.ptp(V[:,2]),A=np.ones(len(V)),B=nrm(V-cc_))
m=M['fox'];sc=rt.scene([(m['V'],m['F'])]);a,span,cnt,n=rebuild('fox_fur',m,['princess_fox','princess_fox_tan'],3,.25,CL['foxfur'],2.2,off=.003)
# 毛でない狐の体(管に数えられなかった部分)
ti=np.zeros(len(m['V']),bool);ok=np.zeros(len(a),bool)
for s in(3,4): ok|=(span==cnt)&(cnt%s==0)&(n==2*s*(cnt//s-1))&(n<=60)
for i in np.flatnonzero(ok): ti[a[i]:a[i]+span[i]]=True
bf=~ti[m['F']].any(1);mm=dict(m,F=m['F'][bf],M=m['M'][bf],R=np.asarray(m['R'])[bf]);smooth_part('fox_body',mm,['princess_fox','princess_fox_tan'],.0008,1,cl=CL['foxfur'],cw=1.);hard_part('fox_parts',mm,[x for x in m['mats'] if x not in('princess_fox','princess_fox_tan')],.0003)
# ---- 節ごとにまとめて書き出す: 本体 / 灯籠 / 子ぎつね
FO=np.array([.017,2.15,float(m['V'][:,2].min())+.002]);LO=np.array([.4636,-.2437,34.84]);G=Glb();info={}
for nd,org,sel in(('body',W0,lambda n:not n.startswith(('lantern','fox'))),('lantern',LO,lambda n:n.startswith('lantern')),('fox',FO,lambda n:n.startswith('fox'))):
    Q=[o for o in OUTP if sel(o['name'])];of=np.cumsum([0]+[len(o['V']) for o in Q]);J=lambda k:np.concatenate([o[k] for o in Q]);F=np.concatenate([o['F']+a for o,a in zip(Q,of)]);C=np.clip(unlab(J('C')),0,1);C=np.where(C<=.0031308,12.92*C,1.055*np.maximum(C,1e-9)**(1/2.4)-.055);u8=lambda x:np.round(np.clip(x,0,1)*255).astype(np.uint8);i8=lambda x:np.round(np.clip(x,-1,1)*127).astype(np.int8)
    G.mesh(nd,J('V')-org,F,dict(NORMAL=(np.round(nrm(J('N'))*32767).astype(np.int16),True),COLOR_0=(np.c_[u8(C),u8(J('A'))],True),_T=(np.c_[i8(J('T')),i8(J('t'))],True),_B=(np.c_[i8(J('B')),i8(J('r')*2-1)],True),_K=(np.c_[J('cl'),np.zeros((len(C),3))].astype(np.uint8),False)));info[nd]=dict(tri=len(F),org=org.tolist())
os.makedirs(OUT,exist_ok=True);sz=G.save(OUT+'/princess.glb');print({k:v['tri'] for k,v in info.items()},'合計',G.tris,'GLB',round(sz/1e6,2),'MB 炎',(V.shape and cc_.round(3).tolist()));json.dump(dict(parts={o['name']:len(o['F']) for o in OUTP},nodes=info,flame=cc_.tolist()),open(f'{WORK}/princess.json','w'))
