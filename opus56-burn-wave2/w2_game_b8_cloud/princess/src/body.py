"""素体の頭・首・両手を Tポーズの位置に置く（骨の重みは MakeHuman CC0 のもの）。頭は 1.42 倍。"""
import numpy as np
from pathlib import Path
from common import *
D=np.load(Path(__file__).resolve().parent.parent/'data/body.npz'); HEAD=1.42
names=[str(x) for x in D['bone_names']]; ix={n:i for i,n in enumerate(names)}; par=[ix.get(str(p),-1) for p in D['bone_parent']]
bh=D['bone_head'].astype(float); bt=D['bone_tail'].astype(float); Q=D['P'].astype(float); F=D['F']
W=D['W'].astype(float); W/=np.maximum(W.sum(1,keepdims=True),1e-9)
def frame(d,s): d=norm(d); s=norm(np.asarray(s,float)-d*np.dot(s,d)); return np.stack([d,s,np.cross(d,s)],1)
def rot(ax,deg):
    ax=norm(np.array(ax,float)); a=np.radians(deg); K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]); return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
def slerp(A,B,t):
    from scipy.spatial.transform import Rotation as R, Slerp
    return Slerp([0,1],R.from_matrix([A,B]))(t).as_matrix()
def tpose():
    glob={}
    for s,g in(('.L',1),('.R',-1)):
        X=np.array([g,0,0.]);Z=np.array([0,0,1.]);sh,el,wr=bh[ix['upperarm01'+s]],bh[ix['lowerarm01'+s]],bh[ix['wrist'+s]]
        u=norm(el-sh);f=norm(wr-el)
        glob['clavicle'+s]=rot([0,0,1],g*4); glob['shoulder01'+s]=rot([0,0,1],g*16)
        A=frame(X,Z)@frame(u,f-u*np.dot(f,u)).T; glob['upperarm01'+s]=A; glob['upperarm02'+s]=A
        B=frame(X,Z)@frame(f,-(u-f*np.dot(f,u))).T
        fd=norm((bh[ix['finger3-1'+s]]+bh[ix['finger4-1'+s]])/2-wr); n=norm(np.cross(bh[ix['finger2-1'+s]]-wr,bh[ix['finger5-1'+s]]-wr))
        d1=norm(bh[ix['finger3-2'+s]]-bh[ix['finger3-1'+s]]);d2=norm(bt[ix['finger3-3'+s]]-bh[ix['finger3-3'+s]])
        if np.dot(d2-d1,n)<0: n=-n                                  # n = 掌の向き
        H=frame(X,[0,-1,0])@frame(fd,n).T
        glob['lowerarm01'+s]=slerp(B,H,.18); glob['lowerarm02'+s]=slerp(B,H,.62); glob['wrist'+s]=H
        for k in range(2,6):                                         # 指は軽く伸ばし、少しだけ開く
            base=norm(bh[ix[f'finger{k}-2{s}']]-bh[ix[f'finger{k}-1{s}']]); splay=[0,0,7,1.5,-4,-10][k]
            for j in(1,2,3):
                a=bh[ix[f'finger{k}-{j}{s}']]; b=bh[ix[f'finger{k}-{j+1}{s}']] if j<3 else bt[ix[f'finger{k}-3{s}']]
                drop=[0,5,11,16][j]; tgt=np.array([g*np.cos(np.radians(drop)),-np.sin(np.radians(drop)),0]); tgt=rot([0,1,0],-g*splay)@tgt
                nn=n-norm(b-a)*np.dot(n,norm(b-a)); down=np.array([0,-1,0.]); glob[f'finger{k}-{j}{s}']=frame(tgt,down)@frame(b-a,nn).T
        hip,kn,an=bh[ix['upperleg01'+s]],bh[ix['lowerleg01'+s]],bh[ix['foot'+s]]
        tk=np.array([g*1.12-hip[0],kn[1]-hip[1],.20]);ta=np.array([g*.10,an[1]-kn[1],-.16])
        def mn(a,b): a,b=norm(a),norm(b); v=np.cross(a,b); return rot(v,np.degrees(np.arcsin(np.linalg.norm(v)))) if np.linalg.norm(v)>1e-6 else np.eye(3)
        L=mn(kn-hip,tk); glob['upperleg01'+s]=L;glob['upperleg02'+s]=L; M=mn(an-kn,ta); glob['lowerleg01'+s]=M;glob['lowerleg02'+s]=M
        t=bh[ix['toe3-1'+s]]-an; yaw=np.degrees(np.arctan2(t[0],t[2])); glob['foot'+s]=rot([0,1,0],-yaw+g*4)
        for n2 in names:
            if n2.startswith('toe') and n2.endswith(s): glob[n2]=glob['foot'+s]
    order=[];seen=set()
    def add(i):
        if i in seen: return
        if par[i]>=0: add(par[i])
        seen.add(i);order.append(i)
    for i in range(len(names)): add(i)
    R=np.zeros((len(names),3,3));T=np.zeros((len(names),3));jh=np.zeros((len(names),3))
    head=ix['head']
    for i in order:
        p=par[i]; pr=R[p] if p>=0 else np.eye(3); pt=T[p] if p>=0 else np.zeros(3)
        r=glob.get(names[i],pr if p!=head else pr); 
        nh=pr@bh[i]+pt
        if i==head: r=np.eye(3)*HEAD
        elif p>=0 and names[p].startswith('neck'): r=pr
        R[i]=r;T[i]=nh-r@bh[i];jh[i]=nh
    A=np.einsum('vb,bij->vij',W,R);t=W@T; P=np.einsum('vij,vj->vi',A,Q)+t
    jt=np.array([R[i]@bt[i]+T[i] for i in range(len(names))])
    return P,jh,jt,R,T
P0,jh,jt,R0,T0=tpose()
_y0=-8.17335   # 足の裏の高さ（dm）
def toW(p): return (np.asarray(p)-np.array([0,_y0,0]))*S
P0=toW(P0); JH={n:toW(jh[i]) for i,n in enumerate(names)}; JT={n:toW(jt[i]) for i,n in enumerate(names)}
_h=ix['head']
def head_pt(q): """素体の頭まわりの座標（dm）-> 仕上がりの座標（m）"""; return toW(np.asarray(q)@R0[_h].T+T0[_h])
def head_inv(p): return (np.asarray(p)/S+np.array([0,_y0,0])-T0[_h])/HEAD

JHD=JH['head']; HK=HEAD/1.32
def big(p):
    """姉妹作の頭（1.32 倍）で決めた位置を、今の頭の大きさへ移す"""
    return JHD+(np.asarray(p,float)-JHD)*HK
def small(p): return JHD+(np.asarray(p,float)-JHD)/HK

# ---- 指を軽く丸める（骨ごとの重みで曲げるので裂けない）
CURL={2:(9,13,9),3:(13,17,11),4:(15,19,12),5:(16,20,12)}
FCOL=[[ix[f'finger{k}-{j}.L'] for j in(1,2,3)] for k in range(1,6)]
def _curlM(k):
    M=np.eye(4); o=[]
    for j,a in enumerate(CURL[k]):
        c=JH[f'finger{k}-{j+1}.L']; R=np.eye(4); t=-np.radians(a); R[:2,:2]=[[np.cos(t),-np.sin(t)],[np.sin(t),np.cos(t)]]; T=np.eye(4);T[:3,3]=c; Ti=np.eye(4);Ti[:3,3]=-c; M=M@T@R@Ti; o.append(M.copy())
    return o
def curl(P,fw):
    """P: Tポーズの左手、fw: (n,5,3) 指ごと・節ごとの重み"""
    O=np.array(P,float); Ph=np.c_[P,np.ones(len(P))]
    for k in range(2,6):
        for j,M in enumerate(_curlM(k)): O+=fw[:,k-1,j][:,None]*((Ph@M.T)[:,:3]-P)
    return O
def finger_joint(k,j):
    p=JH[f'finger{k}-{j}.L']; return p if j==1 or k==1 else (_curlM(k)[j-2]@np.r_[p,1])[:3]
