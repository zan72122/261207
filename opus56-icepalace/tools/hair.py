"""髪: 頭皮から毛束を伸ばして生成（分け目→後ろへ流れ→肩・背へ落ちる→大きな波）＋編み込み＋細毛＋ティアラと髪花"""
import sys; sys.path.insert(0,'tools')
from mh import normals; from clay_lib import tri; import numpy as np, pickle
from scipy.spatial import cKDTree
rng=np.random.default_rng(11); D=pickle.load(open('build/skin.pkl','rb')); Y,N,Q=D['Y'],D['N'],D['quads']
C=np.array([0,1.478,.018]); PART=.010
# 衝突用の体表（素体の全身＋細分頭部）
bq=D['baseQ']; bc=D['base'][bq].mean(1); bn=np.cross(D['base'][bq[:,2]]-D['base'][bq[:,0]],D['base'][bq[:,3]]-D['base'][bq[:,1]]); bn/=np.linalg.norm(bn,axis=1,keepdims=True)+1e-12
hd=Y[:,1]>1.36; PT=np.vstack([Y[hd],bc[bc[:,1]<1.38]]); PN=np.vstack([N[hd],bn[bc[:,1]<1.38]]); T=cKDTree(PT)
def sd(p,k=5):
    d,i=T.query(p,k=k); w=1/(d+2e-3)**2; w/=w.sum(-1,keepdims=True); n=(PN[i]*w[...,None]).sum(-2); n/=np.linalg.norm(n,axis=-1,keepdims=True); return (((p[...,None,:]-PT[i])*PN[i]).sum(-1)*w).sum(-1),n
def ang(p): d=p-C; return np.degrees(np.arctan2(d[...,0],d[...,2])),np.degrees(np.arcsin(np.clip(d[...,1]/np.linalg.norm(d,axis=-1),-1,1)))
HX=[0,18,38,56,70,82,96,112,135,180]; HY=[41,41,37,27,10,-6,-8,-24,-40,-44]
def hairline(az): return np.interp(np.abs(az),HX,HY)
def scalp(p): a,e=ang(p); return e-hairline(a)
hq=Q[(Y[Q].mean(1)[:,1]>1.36)]; sv=scalp(Y); out={}
def mesh_acc(): return dict(p=[],n=[],t=[],i=[],a=[],b=[],nv=0)
def put(m,p,n,t,q,a,b):
    m['p'].append(p);m['n'].append(n);m['t'].append(t);m['i'].append(q+m['nv']);m['a'].append(a);m['b'].append(b);m['nv']+=len(p)
def fin(m): return {k:np.vstack(m[k]) for k in ('p','n','t','a','b')}|{'i':tri(np.vstack(m['i'])) if m['i'][0].shape[1]==4 else np.vstack(m['i'])}
def flow(p,n):
    """頭皮上の流れ: 分け目から左右へ、額際は後ろへ流す"""
    a,e=ang(p); s=np.where(p[...,0]>PART,1.,-1.); fr=np.clip(np.cos(np.radians(a)),0,1)*np.clip((e-5)/40,0,1); top=np.clip((e-45)/35,0,1)
    ca=np.cos(np.radians(a)); sw=np.clip((ca+.55)/1.0,0,1)**1.3; d=np.stack([s*sw*(.55+.55*top*np.clip(1-np.abs(p[...,0]-PART)/.05,0,1)+.25*fr),-.75+.70*fr+.1*top,-.62-.65*fr],-1); d-=n*(d*n).sum(-1,keepdims=True); return d/np.linalg.norm(d,axis=-1,keepdims=True)
# --- 下地のキャップ（地肌が透けないための層。髪と同じ流れの接線）
f=hq[(sv[hq].max(1)>-1.0)]; u=np.unique(f); mp=-np.ones(len(Y),int); mp[u]=np.arange(len(u)); w=np.clip((sv[u]+1)/7,0,1); cp=Y[u]+N[u]*(.0006+.0042*w)[:,None]; m=mesh_acc(); t=flow(Y[u],N[u]); az=ang(Y[u])[0]
put(m,cp,N[u],t,mp[f],np.column_stack([(az+180)/360,np.zeros(len(u)),np.full(len(u),.5),(az*.9)%1]),np.column_stack([w,np.full(len(u),.25)])); out['hcap']=fin(m)
# --- 毛根（ポアソン的に選ぶ）
cand=np.where((sv>1.5)&(Y[:,1]>1.36))[0]; rng.shuffle(cand)
def poisson(r,seed=0,cond=None):
    g=[];tr=[]
    for i in cand:
        if cond is not None and not cond(Y[i]): continue
        rr=r*(1.0 if sv[i]>9 else .72)
        if tr and np.min(np.linalg.norm(np.array(tr)-Y[i],axis=1))<rr: continue
        g.append(i);tr.append(Y[i])
    return np.array(g)
def grow(i,length,lay,ds=.0145,front=False,amp=.013,wl=.135,jit=0.,phase=0.):
    n=int(length/ds)+1; p=Y[i]+N[i]*.002; d=flow(Y[i][None],N[i][None])[0]; d=d+N[i]*.35; d/=np.linalg.norm(d); P=[p.copy()];NN=[N[i].copy()]; s0=1. if p[0]>PART else -1.; off=0; az0,el0=ang(Y[i])
    for k in range(1,n):
        s,nn=sd(p); a,e=ang(p); onhead=p[1]>1.415 and s<.05
        if onhead: f=flow(p[None],nn[None])[0]; des=f+np.array([0,-.10,0])
        else:
            des=np.array([0,-1.,0]); r=np.array([p[0],0,p[2]+.02])
            if front: des+=np.array([s0*.10,0,.30 if p[1]>1.30 else .02])
            else: des+=np.array([(-.22*p[0]/.06 if abs(az0)>100 else s0*.05*(1 if abs(p[0])<.10 else -.8)),0,-.26 if p[1]>1.33 else -.03])
        d=d*.72+des/np.linalg.norm(des)*.28; d+=rng.normal(0,jit,3); d/=np.linalg.norm(d); p=p+d*ds
        mind=(.004+lay)*min(1,k*ds/.03+.2)+(0 if p[1]>1.40 else .010); s,nn=sd(p)
        if s<mind: p=p+nn*(mind-s)*.85; d=d-nn*min(0,(d*nn).sum()); d/=np.linalg.norm(d)
        P.append(p.copy());NN.append(nn)
    P=np.array(P);NN=np.array(NN); L=np.arange(n)*ds; t=np.gradient(P,axis=0); t/=np.linalg.norm(t,axis=1,keepdims=True); NN-=t*(NN*t).sum(1,keepdims=True)
    for _ in range(6): NN[1:-1]=(NN[:-2]+NN[1:-1]*2+NN[2:])/4
    NN/=np.linalg.norm(NN,axis=1,keepdims=True); B=np.cross(t,NN); free=np.clip((1.43-P[:,1])/.16,0,1); A=amp*free*(1-.25*np.clip((L-.35)/.4,0,1)); ph=L/wl*2*np.pi+phase; P=P+B*(A*np.sin(ph))[:,None]+NN*(A*.75*(np.cos(ph)+.35))[:,None]
    t=np.gradient(P,axis=0); t/=np.linalg.norm(t,axis=1,keepdims=True); NN-=t*(NN*t).sum(1,keepdims=True); NN/=np.linalg.norm(NN,axis=1,keepdims=True); return P,NN,t,L,free,az0
def tube(m,P,NN,t,w,h,sides,a,b,lump=0,rnd=0):
    n=len(P);B=np.cross(t,NN);an=np.arange(sides)*2*np.pi/sides; c,s=np.cos(an),np.sin(an); rr=1+lump*np.sin(an*3+rnd*20)[None]*np.linspace(.3,1,n)[:,None]
    V=P[:,None]+B[:,None]*(c[None]*w[:,None]*rr)[...,None]+NN[:,None]*(s[None]*h[:,None]*rr)[...,None]; nn=B[:,None]*(c[None]/np.maximum(w,1e-5)[:,None])[...,None]+NN[:,None]*(s[None]/np.maximum(h,1e-5)[:,None])[...,None]; nn/=np.linalg.norm(nn,axis=-1,keepdims=True)
    i=np.arange((n-1)*sides).reshape(n-1,sides); j=np.roll(i,-1,1); q=np.stack([i,j,j+sides,i+sides],-1).reshape(-1,4)
    aa=np.repeat(a[:,None],sides,1).copy(); aa[...,3]=(np.arange(sides)/sides)[None]; put(m,V.reshape(-1,3),nn.reshape(-1,3),np.repeat(t[:,None],sides,1).reshape(-1,3),q,aa.reshape(-1,4),np.repeat(b[:,None],sides,1).reshape(-1,2))
L_=mesh_acc();F_=mesh_acc(); guides=[]
def lock(i,length,lay,wd,front=False,amp=.013,sides=8,strands=6,phase=0,wl=.135):
    P,NN,t,L,free,az=grow(i,length,lay,front=front,amp=amp,phase=phase,wl=wl); n=len(P); u=L/L[-1]; k=np.interp(u,[0,.06,.35,.75,.93,1],[.35,.75,1.,.92,.48,.04]); r=rng.random()
    keep=np.arange(n); a=np.column_stack([np.full(n,(az+180)/360),free*np.clip(L/.55,0,1),np.full(n,r),np.zeros(n)]); b=np.column_stack([np.clip(L/.09,0,1),u])
    tube(L_,P[keep],NN[keep],t[keep],(wd*k)[keep],(wd*.42*k)[keep],sides,a[keep],b[keep],.13,r); guides.append((P,NN,t,k*wd,a,b))
    B=np.cross(t,NN)
    for _ in range(strands):
        th=rng.uniform(-.25,np.pi+.25); g=rng.uniform(.82,1.22); tw=rng.uniform(-1.2,1.2); an=th+tw*u; ex=1+.55*rng.random()*np.clip((u-.45)/.55,0,1)**1.5; kk=np.maximum(k,.16)
        S=P+B*(np.cos(an)*wd*kk*g*ex)[:,None]+NN*(np.sin(an)*wd*.42*kk*g*ex)[:,None]; S+=np.cumsum(rng.normal(0,.00022,S.shape),0); e=np.unique(np.concatenate([np.arange(0,n,2),[n-1]])); tt=np.gradient(S,axis=0); tt/=np.linalg.norm(tt,axis=1,keepdims=True); rad=.00042*(1-u**3*.85); aa=a.copy(); aa[:,2]=rng.random(); tube(F_,S[e],NN[e],tt[e],rad[e],rad[e],3,aa[e],b[e])
# 下層（首すじ〜背中の量感）→ 中層 → 表層
def az_(i): return ang(Y[i])
G=poisson(.0128)
for i in G:
    a,e=az_(i); aa=abs(a); low=e<12; lay=.003+.010*np.clip((e+20)/90,0,1)+rng.uniform(0,.004)
    if aa<62 and e<62: ln=rng.uniform(.50,.60)
    elif aa<100: ln=rng.uniform(.46,.60)
    else: ln=rng.uniform(.50,.62) if not low else rng.uniform(.40,.54)
    lock(i,ln,lay,rng.uniform(.0088,.0125),phase=a*.035+e*.02+rng.normal(0,.35),amp=rng.uniform(.010,.016))
# 顔まわりの後れ毛（こめかみから前へ、胸元まで）
for s in (1,-1):
    for (a0,e0,ln,wd,lay) in [(66,16,.40,.0100,.012),(74,8,.43,.0120,.010),(80,2,.40,.0110,.008),(58,26,.36,.0065,.016),(86,-2,.44,.0125,.007)]:
        a0=np.radians(a0*s);e0=np.radians(e0); dr=np.array([np.sin(a0)*np.cos(e0),np.sin(e0),np.cos(a0)*np.cos(e0)]); dd=(Y-C)/np.linalg.norm(Y-C,axis=1,keepdims=True); i=np.argmax(dd@dr); lock(i,ln,lay,wd,front=True,amp=.015,phase=rng.uniform(0,.8)+(0 if s>0 else 2.2),wl=.125,strands=8)
print('locks',len(guides),'lock v',L_['nv'],'strand v',F_['nv'])
# --- 編み込みの冠（3本編み）
def headpt(a,e,off):
    a=np.radians(a);e=np.radians(e); dr=np.stack([np.sin(a)*np.cos(e),np.sin(e),np.cos(a)*np.cos(e)],-1); r=np.full(a.shape,.05)
    for _ in range(40): s,_n=sd(C+dr*r[:,None]); r=r+(off-s)*.7
    return C+dr*r[:,None]
A=np.linspace(-180,180,400); el=np.interp(np.abs(A),[0,30,60,95,140,180],[57,53,42,27,17,13]); cen=headpt(A,el,np.full(len(A),.0165)); 
for _ in range(12): cen[1:-1]=(cen[:-2]+cen[1:-1]*2+cen[2:])/4
t=np.gradient(cen,axis=0); t/=np.linalg.norm(t,axis=1,keepdims=True); nn=sd(cen)[1]; nn-=t*(nn*t).sum(1,keepdims=True); nn/=np.linalg.norm(nn,axis=1,keepdims=True); bb=np.cross(t,nn); s=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(cen,axis=0),axis=1))]); 
pickle.dump(dict(cen=cen.copy(),nn=nn.copy(),t=t.copy(),A=A,bb=bb.copy()),open('build/braid.pkl','wb'))
for k in range(3):
    ph=s/.034*2*np.pi+k*2*np.pi/3; P=cen+bb*(.0088*np.sin(ph))[:,None]+nn*(.0040*np.sin(2*ph))[:,None]; tt=np.gradient(P,axis=0); tt/=np.linalg.norm(tt,axis=1,keepdims=True); n2=nn-tt*(nn*tt).sum(1,keepdims=True); n2/=np.linalg.norm(n2,axis=1,keepdims=True); wv=np.full(len(P),.0066)*(1+.12*np.sin(ph*2))
    a=np.column_stack([(A+180)/360,np.zeros(len(P)),np.full(len(P),.3+.2*k),np.zeros(len(P))]); b=np.column_stack([np.full(len(P),.75),np.full(len(P),.3)]); tube(L_,P,n2,tt,wv,wv*.78,10,a,b,.10,k*.3)
    for _ in range(14): th=rng.uniform(-.3,np.pi+.3); S=P+np.cross(tt,n2)*(np.cos(th)*wv*1.03)[:,None]+n2*(np.sin(th)*wv*.82)[:,None]; S+=np.cumsum(rng.normal(0,.00009,S.shape),0); e=np.arange(0,len(P),2); rad=np.full(len(e),.00036); aa=a.copy();aa[:,2]=rng.random(); tube(F_,S[e],n2[e],tt[e],rad,rad,3,aa[e],b[e])
out['hlock']=fin(L_); 
# --- 産毛・はね毛
for _ in range(420):
    i=cand[rng.integers(len(cand))]; a,e=az_(i); P,NN,t,L,free,az=grow(i,rng.uniform(.05,.16) if rng.random()<.6 else rng.uniform(.3,.55),rng.uniform(.012,.022),jit=.05,amp=.018,phase=rng.uniform(0,6)); u=L/L[-1]; rad=.00026*(1-u**2*.8); a=np.column_stack([np.full(len(P),(az+180)/360),free*np.clip(L/.55,0,1),np.full(len(P),rng.random()),np.zeros(len(P))]); b=np.column_stack([np.clip(L/.09,0,1),u]); e=np.unique(np.concatenate([np.arange(0,len(P),2),[len(P)-1]])); tube(F_,P[e],NN[e],t[e],rad[e],rad[e],3,a[e],b[e])
out['hfine']=fin(F_)
for k,v in out.items(): print(k,'v',len(v['p']),'tri',len(v['i']))
pickle.dump(out,open('build/hair.pkl','wb'))
