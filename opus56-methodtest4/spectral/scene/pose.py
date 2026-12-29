"""ポーズ: 右手(画面左側)を差し出し、手のひらで虹を受ける。視線は手のひらへ"""
import numpy as np
from geolib import nrm, rotm
def minrot(a,b):
    a=nrm(a);b=nrm(b);v=np.cross(a,b);c=a@b
    if c>1-1e-9: return np.eye(3)
    if c<-1+1e-9: return rotm([1,0,0],180)
    K=np.array([[0,-v[2],v[1]],[v[2],0,-v[0]],[-v[1],v[0],0]]);return np.eye(3)+K+K@K/(1+c)
class Poser:
    def __init__(s,b): s.b=b;s.W={}
    def J(s,bone,end='head'): return s.b.joint(s.b.bones[bone][end])
    def aim(s,bone,to_bone,target,twist=0,end='head'):
        d=s.J(to_bone,end)-s.J(bone);R=minrot(d,target);s.W[bone]=rotm(target,twist)@R;return s
    def world(s,bone,R): s.W[bone]=R;return s
    def solve(s,extra={}):
        """世界回転の指定 -> 親からの相対回転"""
        rot={};Wd={}
        def w(b):
            if b in Wd: return Wd[b]
            p=s.b.bones[b]['parent'];A=w(p) if p else np.eye(3)
            if b in s.W: rot[b]=A.T@s.W[b];Wd[b]=s.W[b]
            elif b in extra: rot[b]=extra[b];Wd[b]=A@extra[b]
            else: Wd[b]=A
            return Wd[b]
        for b in s.b.bones: w(b)
        return rot,Wd
def fingers(b,sd,curl,spread=0,thumb=(8,10,8)):
    """指の曲げ。curl: 4本指の (付け根,中,先) 角度"""
    r={};J=lambda n,e='head':b.joint(b.bones[n][e])
    k=J(f'finger2-1.{sd}');l=J(f'finger5-1.{sd}');w=J(f'wrist.{sd}');m=J(f'finger3-1.{sd}');pn=nrm(np.cross(k-l,m-w))*(1 if sd=='R' else -1)   # 左右で符号を合わせる。 手の甲/掌の法線
    # 指の曲がる向き: 指先が掌側へ。掌側 = 親指の付け根から判定
    for f in range(2,6):
        for j,a in enumerate(curl[f-2] if isinstance(curl[0],(tuple,list)) else curl):
            n=f'finger{f}-{j+1}.{sd}';d=nrm(J(n,'tail')-J(n));ax=nrm(np.cross(d,pn));r[n]=rotm(ax,a)
            if j==0 and spread: r[n]=r[n]@rotm(pn,spread*(f-3.5)/1.5)
    for j,a in enumerate(thumb):
        n=f'finger1-{j+1}.{sd}';d=nrm(J(n,'tail')-J(n));ax=nrm(np.cross(d,nrm(m-w)));r[n]=rotm(ax,a)
    return r,pn
def princess_pose(b):
    p=Poser(b)
    # 背骨: わずかに S 字、胸を開く
    ex={'spine04':rotm([1,0,0],-2),'spine02':rotm([0,1,0],-6)@rotm([0,0,1],-1.5),'spine01':rotm([1,0,0],1.5),'neck01':rotm([1,0,0],6)@rotm([0,1,0],-7),'neck02':rotm([0,1,0],-7)@rotm([1,0,0],3),'head':rotm([0,1,0],-16)@rotm([1,0,0],12)@rotm([0,0,1],5)}
    # 右腕(-x): 上腕は下げて少し前へ、前腕は前方・やや外側へ水平より少し上げる
    p.aim('upperarm01.R','lowerarm01.R',[-0.36,-0.86,0.34],twist=0)
    p.aim('lowerarm01.R','wrist.R',[-0.40,0.30,0.87],twist=0)
    p.aim('upperarm01.L','lowerarm01.L',[0.40,-0.91,-0.02],twist=0)
    p.aim('lowerarm01.L','wrist.L',[0.26,-0.83,0.49],twist=0)
    r1,_=fingers(b,'R',[(6,10,8),(9,14,10),(12,18,12),(14,20,14)],spread=5,thumb=(0,-4,-6))
    r2,_=fingers(b,'L',[(8,14,8),(12,20,12),(17,25,14),(22,28,16)],spread=-4,thumb=(4,8,8));ex.update(r1);ex.update(r2)
    ex['clavicle.R']=rotm([0,0,1],-3);return p,ex
def palm(b,V,sd):
    """掌の法線(掌側が正)。静止姿勢で指先がわずかに曲がる側を掌側とみなす"""
    R=b.V;f=lambda A,n,e='head':A[b.joints[b.bones[n+'.'+sd][e]]].mean(0)
    def nn(A): return nrm(np.cross(f(A,'finger2-1')-f(A,'finger5-1'),f(A,'finger3-1')-f(A,'wrist')))
    n=nn(R);tip=sum(f(R,f'finger{k}-3','tail')-f(R,f'finger{k}-1') for k in (2,3,4,5));return nn(V)*np.sign(tip@n)
def build(b,targets=(('R',(0.10,0.97,0.15)),('L',(-0.80,-0.42,-0.40)))):
    p,ex=princess_pose(b);rot,W=p.solve(ex);V=b.pose(rot)
    for sd,t in targets:
        n=palm(b,V,sd);ax=nrm(W[f'wrist.{sd}']@(p.J(f'finger3-1.{sd}')-p.J(f'wrist.{sd}')));t=np.array(t,float);t=nrm(t-ax*(t@ax));n=nrm(n-ax*(n@ax));ang=np.degrees(np.arctan2(np.cross(n,t)@ax,n@t));print('掌の回外',sd,round(float(ang),1))
        fa=nrm(W[f'lowerarm01.{sd}']@(p.J(f'wrist.{sd}')-p.J(f'lowerarm01.{sd}')));L=W[f'lowerarm01.{sd}'].copy()
        p.W[f'lowerarm01.{sd}']=rotm(fa,ang*0.22)@L;p.W[f'lowerarm02.{sd}']=rotm(fa,ang*0.66)@L;p.W[f'wrist.{sd}']=rotm(ax,ang*1.0)@W[f'wrist.{sd}']
    rot,W=p.solve(ex);return rot,W,p
