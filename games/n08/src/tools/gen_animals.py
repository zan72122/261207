"""15 plush animals. One body plan, per-species functions. Output: skinned low-poly mesh + region mask texture.
mask: (R,G) bilinear picks one of 4 palette colours A(0,0) B(1,0) C(0,1) P(1,1);  B channel = dark line."""
import sys,os,json,numpy as np,time
from multiprocessing import Pool
from sdf import *
OUT=sys.argv[1]; os.makedirs(OUT+'/animals',exist_ok=True)
A_,B_,C_,P_=(0,0),(1,0),(0,1),(1,1)
BONES=['body','head','armL','armR','legL','legR','earL','earR','tail']
class Build:
    def __init__(s,P): s.P=P; s.d=np.full(len(P),9.0,dtype=F); s.r=np.zeros(len(P),dtype=F); s.g=s.r.copy(); s.k=s.r.copy(); s.b={}
    def add(s,bone,d,k=0.02,col=A_,hard=True):
        w=smixw(d,s.d,max(k,0.004)); s.d=smin(s.d,d,k) if k>0 else np.minimum(s.d,d); 
        w=ss(0.35,0.65,w) if hard else w
        s.r=s.r*(1-w)+col[0]*w; s.g=s.g*(1-w)+col[1]*w; s.k=s.k*(1-w); s.b[bone]=np.minimum(s.b.get(bone,9.0),d); return s
    def paint(s,w,col): s.r=s.r*(1-w)+col[0]*w; s.g=s.g*(1-w)+col[1]*w; return s
    def line(s,w): s.k=np.maximum(s.k,w); return s
    def dent(s,w): s.d=s.d+w; return s
def body(b,h=0.53,rx=0.235,ry=0.275,rz=0.215,arm=A_,leg=A_,foot=None,belly=B_,bw=0.75,armr=0.070,armlen=1.0,by=0.33):
    P=b.P; b.add('body',ellipsoid(P,(0,by,0),(rx,ry,rz)),0.0)
    if belly: 
        e=np.sqrt((P[:,0]/(rx*bw))**2+((P[:,1]-by+0.02)/(ry*0.80))**2); b.paint((1-ss(0.94,1.0,e))*(P[:,2]>0.02),belly)
    for s,n in((-1,'L'),(1,'R')):
        b.add('leg'+n,smin(ellipsoid(P,(s*0.115,0.075,0.01),(0.092,0.10,0.095)),ellipsoid(P,(s*0.125,0.050,0.075),(0.080,0.052,0.10)),0.04),0.035,leg)
        if foot: b.paint((1-ss(-0.01,0.004,ellipsoid(P,(s*0.125,0.045,0.095),(0.088,0.06,0.10)))),foot)
        b.add('arm'+n,cone(P,(s*(rx-0.055),0.475,0.03),(s*(rx+0.055*armlen),0.475-0.185*armlen,0.075),armr*0.95,armr*1.05),0.022,arm)
    return b
def head(b,c=(0,0.76,0.02),r=(0.315,0.265,0.265),col=A_): b.add('head',ellipsoid(b.P,c,r),0.012,col); return b
def ear2(b,fn,k=0.02,col=A_):
    for s,n in((-1,'L'),(1,'R')): b.add('ear'+n,fn(s),k,col)
    return b
def paint_d(b,d,col,e=0.006): return b.paint(1-ss(-e,e,d),col)
def mouth(b,x,y,w=0.052,r=0.0062,kind='w',sm=1.0):
    P=b.P; X=P[:,0]-x; Y=P[:,1]-y; front=P[:,2]>0.05
    if kind=='w': d=np.minimum(np.abs(np.hypot(X-w*0.5,Y)-w*0.5)+9*(Y>0),np.abs(np.hypot(X+w*0.5,Y)-w*0.5)+9*(Y>0))
    else: R0=w/np.sin(np.radians(58)); yc=y+R0*0.55; Yc=P[:,1]-yc; a=np.degrees(np.arctan2(np.abs(X),-Yc)); d=np.abs(np.hypot(X,Yc)-R0)+9*(a>58)
    return b.line((1-ss(r*0.55,r*1.15,d))*front)
def nose(b,y,z,r=(0.030,0.021,0.02),dark=True,col=P_):
    d=ellipsoid(b.P,(0,y,z),r); b.add('head',d,0.004,col); 
    if dark: b.line(1-ss(-0.001,0.004,d))
    return b

def rabbit(P):
    b=body(Build(P)); head(b); b.add('tail',sphere(P,(0,0.22,-0.225),0.078),0.015,B_)
    ear2(b,lambda s:ellipsoid_r(P,(s*0.125,1.16,-0.01),(0.074,0.205,0.050),R(('z',-s*9))),0.025)
    for s in(-1,1): 
        q=(P-V(s*0.125,1.17,0))@R(('z',-s*9)); b.paint((1-ss(0.9,1.02,np.sqrt((q[:,0]/0.043)**2+(q[:,1]/0.155)**2)))*(q[:,2]>0.0),P_)
        b.add('head',ellipsoid(P,(s*0.050,0.69,0.255),(0.072,0.056,0.045)),0.03,B_)
    nose(b,0.735,0.292,(0.026,0.018,0.016),False,P_); mouth(b,0,0.704,0.056); return b
def cat(P):
    b=body(Build(P)); head(b,r=(0.325,0.255,0.26)); b.add('tail',poly(P,[tuple(p) for p in np.vstack([bez((0,0.16,-0.18),(0.10,0.10,-0.42),(0.17,0.40,-0.36),8),bez((0.17,0.40,-0.36),(0.2,0.52,-0.33),(0.13,0.56,-0.32),4)[1:]])],np.full(11,0.045)),0.02)
    b.paint(ss(0.47,0.49,P[:,1])*(P[:,2]<-0.25),C_)
    ear2(b,lambda s:cone(P,(s*0.18,0.93,0.0),(s*0.235,1.085,-0.005),0.105,0.028),0.03)
    for s in(-1,1):
        q=(P-V(s*0.212,1.00,0))@R(('z',-s*20)); tri=np.maximum(np.abs(q[:,0])*1.9+q[:,1]*0.92-0.066,-q[:,1]-0.055); b.paint((1-ss(-0.004,0.006,tri))*(P[:,2]>0.02),P_)
        for i in range(2): 
            yy=0.745-0.055*i; b.paint((1-ss(0.010,0.017,np.abs(P[:,1]-yy-(np.abs(P[:,0])-0.27)*(-0.25+0.5*i)*-1)))*ss(0.235,0.255,s*P[:,0]),C_)
        b.add('head',ellipsoid(P,(s*0.050,0.690,0.250),(0.070,0.054,0.045)),0.03,B_)
    for x,l in((-0.075,0.075),(0,0.12),(0.075,0.075)): b.paint((1-ss(0.013,0.021,np.abs(P[:,0]-x)))*ss(1.0-l,1.015-l,P[:,1])*(P[:,2]>-0.12),C_)
    nose(b,0.733,0.285,(0.024,0.016,0.016),False,P_); mouth(b,0,0.704,0.056); return b
def pig(P):
    b=body(Build(P),rx=0.255,ry=0.27,belly=None,foot=C_); head(b,r=(0.32,0.265,0.26))
    ear2(b,lambda s:ellipsoid_r(P,(s*0.205,0.985,0.065),(0.088,0.090,0.034),R(('x',38),('z',-s*28))),0.022,A_)
    for s in(-1,1): q=(P-V(s*0.205,0.985,0.065))@R(('x',38),('z',-s*28)); b.paint((1-ss(0.8,1.0,np.sqrt((q[:,0]/0.058)**2+(q[:,1]/0.058)**2)))*(q[:,2]>0.0)*(q[:,2]<0.042),P_)
    q=(P-V(0,0.725,0.275)); sn=np.maximum(np.sqrt((q[:,0]/1.25)**2+q[:,1]**2)-0.066,np.abs(q[:,2])-0.045+0.02); sn=np.sqrt(np.maximum(np.sqrt((q[:,0]/1.25)**2+q[:,1]**2)-0.05,0)**2+np.maximum(np.abs(q[:,2])-0.026,0)**2)-0.018
    b.add('head',sn,0.012,C_)
    for s in(-1,1): b.line((1-ss(0.85,1.1,np.sqrt(((P[:,0]-s*0.030)/0.0125)**2+((P[:,1]-0.725)/0.020)**2)))*(P[:,2]>0.2))
    t=np.linspace(0,2*np.pi*1.4,18); b.add('tail',poly(P,[(np.sin(a)*0.045,0.24+np.cos(a)*0.045,-0.215-i*0.0055) for i,a in enumerate(t)],np.full(18,0.018)),0.01)
    mouth(b,0,0.610,0.055,kind='s'); return b
def frog(P):
    b=body(Build(P),rx=0.25,ry=0.265,foot=None); head(b,c=(0,0.72,0.02),r=(0.345,0.235,0.27))
    ear2(b,lambda s:sphere(P,(s*0.185,0.925,0.075),0.108),0.03)
    low=1-ss(0.655,0.665,P[:,1]+0.35*P[:,0]**2*-1); b.paint(low*ss(0.0,0.02,P[:,2])*(P[:,1]>0.5)*(ellipsoid(P,(0,0.72,0.02),(0.345,0.235,0.27))<0.012),B_)
    for s in(-1,1):
        for i in(-1,0,1): b.add('leg'+('L' if s<0 else 'R'),sphere(P,(s*0.125+i*0.055,0.035,0.165-abs(i)*0.02),0.034),0.02)
    X=P[:,0];yy=0.668+1.1*X**2; b.line((1-ss(0.0035,0.0075,np.abs(P[:,1]-yy)))*(1-ss(0.175,0.182,np.abs(X)))*(P[:,2]>0.05)); return b
def dog(P):
    b=body(Build(P)); head(b,r=(0.32,0.26,0.262)); t=np.linspace(-0.6,4.2,12); b.add('tail',poly(P,[(0.02,0.30+np.sin(a-1.2)*0.075,-0.27-np.cos(a-1.2)*0.075*-1) for a in t],np.linspace(0.055,0.045,12)),0.02,A_)
    b.paint((P[:,2]<-0.30)*1.0,B_)
    ear2(b,lambda s:cone(P,(s*0.185,0.93,0.005),(s*0.235,1.055,0.0),0.098,0.045),0.03)
    for s in(-1,1):
        q=(P-V(s*0.215,0.99,0))@R(('z',-s*18)); b.paint((1-ss(0.85,1.05,np.sqrt((q[:,0]/0.052)**2+(q[:,1]/0.066)**2)))*(P[:,2]>0.03),P_)
        b.paint((1-ss(0.92,1.02,np.sqrt(((P[:,0]-s*0.155)/0.150)**2+((P[:,1]-0.640)/0.125)**2)))*(P[:,2]>0.0),B_)
        b.paint((1-ss(0.85,1.1,np.sqrt(((P[:,0]-s*0.100)/0.030)**2+((P[:,1]-0.878)/0.019)**2)))*(P[:,2]>0.0),B_)
    b.add('head',ellipsoid(P,(0,0.700,0.245),(0.098,0.070,0.075)),0.045,B_); nose(b,0.738,0.312,(0.033,0.023,0.02)); mouth(b,0,0.695,0.060); return b
def bear(P):
    b=body(Build(P)); head(b,r=(0.325,0.27,0.265)); b.add('tail',sphere(P,(0,0.21,-0.215),0.055),0.015)
    ear2(b,lambda s:ellipsoid(P,(s*0.225,0.985,0.0),(0.098,0.098,0.060)),0.025)
    for s in(-1,1): b.paint((1-ss(0.85,1.02,np.hypot(P[:,0]-s*0.225,P[:,1]-0.988)/0.060))*(P[:,2]>0.02),P_)
    b.add('head',ellipsoid(P,(0,0.690,0.245),(0.112,0.082,0.075)),0.03,B_); nose(b,0.733,0.308,(0.036,0.025,0.02)); mouth(b,0,0.688,0.062); return b
def panda(P):
    b=body(Build(P),arm=C_,leg=C_,belly=None); 
    b.paint(ss(0.425,0.440,P[:,1])*(1-ss(0.56,0.58,P[:,1])),C_); head(b,r=(0.335,0.272,0.268)); b.add('tail',sphere(P,(0,0.21,-0.215),0.052),0.015)
    ear2(b,lambda s:ellipsoid(P,(s*0.235,0.985,0.0),(0.098,0.098,0.060)),0.022,C_)
    for s in(-1,1): q=(P-V(s*0.128,0.772,0.2))@R(('z',s*28)); b.paint((1-ss(0.93,1.03,np.sqrt((q[:,0]/0.064)**2+(q[:,1]/0.082)**2)))*(P[:,2]>0.05),C_)
    b.add('head',ellipsoid(P,(0,0.685,0.252),(0.088,0.064,0.055)),0.03,A_); nose(b,0.722,0.304,(0.030,0.021,0.018)); mouth(b,0,0.683,0.054); return b
def sheep(P):
    b=Build(P); rg=np.random.default_rng(3); d=ellipsoid(P,(0,0.34,0),(0.22,0.25,0.20)); n=64
    for i in range(n):
        y=1-2*(i+0.5)/n; a=i*2.39996; r=np.sqrt(1-y*y); d=smin(d,sphere(P,(np.cos(a)*r*0.222,0.345+y*0.24,np.sin(a)*r*0.205),0.062),0.016)
    b.add('body',d,0.0)
    for s,n_ in((-1,'L'),(1,'R')):
        b.add('leg'+n_,smin(ellipsoid(P,(s*0.105,0.070,0.02),(0.075,0.095,0.075)),ellipsoid(P,(s*0.110,0.045,0.07),(0.068,0.046,0.08)),0.03),0.012,C_)
        b.add('arm'+n_,cone(P,(s*0.19,0.465,0.04),(s*0.295,0.300,0.09),0.060,0.062),0.012,C_)
    head(b,c=(0,0.745,0.055),r=(0.262,0.245,0.235),col=C_); w=None; n=46
    for i in range(n):
        y=1-1.45*(i+0.5)/n; a=i*2.39996; r=np.sqrt(max(0,1-y*y)); z=np.sin(a)*r
        if z>0.45-0.05*0 and y<0.62: continue
        e=sphere(P,(np.cos(a)*r*0.262,0.775+y*0.235,0.0+z*0.235),0.082); w=e if w is None else smin(w,e,0.016)
    b.add('head',w,0.012,A_); ear2(b,lambda s:ellipsoid_r(P,(s*0.315,0.755,0.075),(0.098,0.042,0.050),R(('z',-s*22))),0.012,C_)
    for s in(-1,1): q=(P-V(s*0.32,0.755,0.1))@R(('z',-s*22)); b.paint((1-ss(0.8,1.0,np.sqrt((q[:,0]/0.066)**2+(q[:,1]/0.022)**2)))*(P[:,2]>0.09),P_)
    b.add('tail',sphere(P,(0,0.26,-0.245),0.062),0.015); b.add('head',ellipsoid(P,(0,0.685,0.250),(0.080,0.056,0.050)),0.035,C_); nose(b,0.708,0.299,(0.021,0.014,0.012),False,P_); mouth(b,0,0.684,0.048); return b
def penguin(P):
    b=Build(P); b.add('body',smin(ellipsoid(P,(0,0.33,0),(0.255,0.31,0.23)),ellipsoid(P,(0,0.20,0),(0.24,0.17,0.21)),0.05),0.0)
    b.paint((1-ss(0.95,1.0,np.sqrt((P[:,0]/0.195)**2+((P[:,1]-0.29)/0.255)**2)))*(P[:,2]>0.02),B_)
    head(b,c=(0,0.755,0.015),r=(0.31,0.27,0.265))
    for s in(-1,1): b.paint((1-ss(0.95,1.02,np.sqrt(((P[:,0]-s*0.090)/0.130)**2+((P[:,1]-0.735)/0.150)**2)))*(P[:,2]>0.02),B_)
    b.paint((1-ss(0.95,1.02,np.sqrt((P[:,0]/0.185)**2+((P[:,1]-0.655)/0.095)**2)))*(P[:,2]>0.02),B_)
    for s,n in((-1,'L'),(1,'R')):
        b.add('leg'+n,ellipsoid(P,(s*0.105,0.032,0.10),(0.082,0.036,0.115)),0.01,C_); b.add('arm'+n,ellipsoid_r(P,(s*0.285,0.375,0.02),(0.036,0.150,0.075),R(('z',s*20))),0.02,A_)
        b.add('ear'+n,sphere(P,(s*0.02,1.03,-0.02),0.022),0.02,A_)
    b.add('head',cone(P,(0,1.01,0.0),(0.02,1.075,-0.03),0.024,0.012),0.02,A_); b.add('tail',cone(P,(0,0.10,-0.20),(0,0.07,-0.29),0.05,0.02),0.02)
    bk=ellipsoid(P,(0,0.715,0.275),(0.062,0.032,0.055)); b.add('head',bk,0.006,C_); b.line((1-ss(0.002,0.0055,np.abs(P[:,1]-0.708-0.8*P[:,0]**2)))*(1-ss(-0.002,0.004,bk-0.002))); return b
def fox(P):
    b=body(Build(P),arm=A_,leg=C_); 
    for s in(-1,1): b.paint(1-ss(-0.01,0.0,sphere(P,(s*0.295,0.285,0.08),0.095)),C_)
    head(b,r=(0.325,0.245,0.255)); tl=cone(P,(0.0,0.18,-0.20),(0.16,0.36,-0.42),0.055,0.125); tl=smin(tl,cone(P,(0.16,0.36,-0.42),(0.20,0.60,-0.40),0.125,0.03),0.06); b.add('tail',tl,0.02,A_); b.paint(ss(0.47,0.49,P[:,1]+0.02*np.sin(P[:,0]*90))*(P[:,2]<-0.26),B_)
    ear2(b,lambda s:cone(P,(s*0.180,0.925,0.0),(s*0.255,1.125,-0.01),0.108,0.020),0.028)
    for s in(-1,1):
        q=(P-V(s*0.218,1.005,0))@R(('z',-s*20)); tri=np.maximum(np.abs(q[:,0])*1.9+q[:,1]*0.85-0.070,-q[:,1]-0.06); b.paint((1-ss(-0.004,0.006,tri))*(P[:,2]>0.02),P_); b.paint(ss(1.050,1.062,P[:,1]),C_)
        b.paint((1-ss(0.93,1.03,np.sqrt(((P[:,0]-s*0.195)/0.165)**2+((P[:,1]-0.625)/0.120)**2)))*(P[:,2]>-0.04)*(P[:,1]>0.5),B_)
    b.add('head',cone(P,(0,0.690,0.215),(0,0.695,0.325),0.080,0.030),0.05,B_); nose(b,0.712,0.352,(0.027,0.021,0.019)); mouth(b,0,0.668,0.046); return b
def elephant(P):
    b=body(Build(P),rx=0.265,ry=0.28,rz=0.235,belly=None,foot=None,armr=0.078); head(b,r=(0.30,0.27,0.265))
    ear2(b,lambda s:smin(ellipsoid_r(P,(s*0.370,0.800,-0.030),(0.190,0.205,0.040),R(('y',-s*-18))),ellipsoid_r(P,(s*0.345,0.700,-0.030),(0.125,0.135,0.036),R(('y',-s*-18))),0.05),0.03)
    for s in(-1,1): b.paint((1-ss(0.92,1.02,np.sqrt(((P[:,0]-s*0.385)/0.130)**2+((P[:,1]-0.775)/0.150)**2)))*(P[:,2]>-0.05)*(np.abs(P[:,0])>0.27),P_)
    pts=np.vstack([bez((0,0.735,0.215),(0,0.68,0.42),(0.0,0.49,0.385),9),bez((0,0.49,0.385),(0.0,0.42,0.37),(0.0,0.415,0.445),5)[1:]]); tr=poly(P,[tuple(p) for p in pts],np.linspace(0.088,0.046,len(pts)))
    ar=np.cos((P[:,1]*70)); b.add('head',tr+0.0028*ar*ss(0.30,0.34,P[:,2]),0.05,A_); b.add('tail',cone(P,(0,0.3,-0.22),(0.03,0.13,-0.30),0.018,0.014),0.015); b.add('tail',sphere(P,(0.03,0.12,-0.30),0.028),0.01,C_)
    for s,n in((-1,'L'),(1,'R')):
        for i in(-1,0,1): b.paint(1-ss(0.75,1.0,np.sqrt(((P[:,0]-s*0.125-i*0.045)/0.018)**2+((P[:,1]-0.035)/0.020)**2)*1.0+9*(P[:,2]<0.1)),B_)
    x=0.108; 
    for s in(-1,1): b.line((1-ss(0.0035,0.0072,np.abs(np.hypot(P[:,0]-s*0.120,P[:,1]-0.655)-0.032)))*(P[:,1]<0.650)*(P[:,2]>0.1))
    return b
def lion(P):
    b=body(Build(P)); m=None; n=13
    for i in range(n):
        a=i*2*np.pi/n; e=ellipsoid(P,(np.sin(a)*0.300,0.765+np.cos(a)*0.275,-0.015),(0.118,0.118,0.115)); m=e if m is None else smin(m,e,0.018)
    m=smin(m,ellipsoid(P,(0,0.765,-0.09),(0.34,0.31,0.19)),0.03); b.add('head',m,0.01,C_); head(b,c=(0,0.755,0.045),r=(0.275,0.245,0.242))
    ear2(b,lambda s:ellipsoid(P,(s*0.215,1.02,0.045),(0.076,0.076,0.050)),0.018)
    for s in(-1,1): b.paint((1-ss(0.85,1.02,np.hypot(P[:,0]-s*0.215,P[:,1]-1.022)/0.045))*(P[:,2]>0.065),P_)
    b.add('tail',poly(P,[tuple(p) for p in bez((0,0.17,-0.19),(0.12,0.10,-0.42),(0.21,0.40,-0.40),9)],np.full(9,0.030)),0.015); b.add('tail',ellipsoid(P,(0.21,0.45,-0.40),(0.062,0.080,0.062)),0.015,C_)
    b.add('head',ellipsoid(P,(0,0.690,0.250),(0.108,0.075,0.062)),0.03,B_); nose(b,0.732,0.302,(0.035,0.024,0.02),True); mouth(b,0,0.687,0.060); return b
def giraffe(P):
    b=body(Build(P),foot=None,belly=B_); N=0.36
    b.add('body',cone(P,(0,0.50,0.0),(0,0.86,0.03),0.115,0.098),0.05,A_)
    w=worley(P*V(1,1,1),6.5,5); spots=(1-ss(0.36,0.42,w)); b.paint(spots*(b.r<0.5),C_)
    H=0.36; head(b,c=(0,0.755+H,0.055),r=(0.262,0.225,0.235)); 
    q=P-V(0,H,0); b2=ellipsoid(P,(0,0.69+H,0.235),(0.150,0.100,0.120)); b.add('head',b2,0.05,B_)
    ear2(b,lambda s:ellipsoid_r(P,(s*0.300,0.845+H,0.0),(0.105,0.048,0.036),R(('z',s*18))),0.02)
    for s in(-1,1): 
        qq=(P-V(s*0.31,0.848+H,0.03))@R(('z',s*18)); b.paint((1-ss(0.8,1.0,np.sqrt((qq[:,0]/0.068)**2+(qq[:,1]/0.026)**2)))*(P[:,2]>0.008),P_)
        b.add('head',cone(P,(s*0.095,0.94+H,0.03),(s*0.110,1.065+H,0.02),0.028,0.022),0.02,A_); b.add('head',sphere(P,(s*0.111,1.080+H,0.018),0.040),0.008,C_)
        b.line((1-ss(0.7,1.05,np.sqrt(((P[:,0]-s*0.050)/0.012)**2+((P[:,1]-0.735-H)/0.010)**2)))*(P[:,2]>0.2))
    b.add('tail',cone(P,(0,0.3,-0.2),(0.03,0.14,-0.30),0.018,0.014),0.015); b.add('tail',ellipsoid(P,(0.03,0.12,-0.30),(0.03,0.045,0.03)),0.01,C_)
    X=P[:,0]; b.line((1-ss(0.0035,0.0072,np.abs(P[:,1]-0.652-H-3.2*X**2)))*(1-ss(0.072,0.078,np.abs(X)))*(P[:,2]>0.1)); return b
def unicorn(P):
    b=body(Build(P),belly=None,foot=C_); head(b,c=(0,0.765,0.01),r=(0.285,0.255,0.25)); b.add('head',ellipsoid(P,(0,0.675,0.215),(0.140,0.098,0.110)),0.05,B_)
    ear2(b,lambda s:cone(P,(s*0.180,0.95,-0.01),(s*0.215,1.090,-0.01),0.060,0.016),0.025)
    for s in(-1,1): q=(P-V(s*0.200,1.01,0))@R(('z',-s*14)); b.paint((1-ss(0.8,1.0,np.sqrt((q[:,0]/0.028)**2+(q[:,1]/0.055)**2)))*(P[:,2]>0.02),B_)
    a=np.arctan2(P[:,0],P[:,2]-0.09); tw=0.0045*np.sin(a*2+P[:,1]*62*1.6); b.add('head',cone(P,(0,0.985,0.085),(0,1.265,0.120),0.050,0.008)+tw,0.008,P_)
    m=None
    for (x,y,z,r) in [(0.03,1.015,0.02,0.082),(-0.075,0.985,0.115,0.072),(-0.145,0.925,0.165,0.062),(0.055,0.995,-0.10,0.095),(0.07,0.90,-0.20,0.105),(0.09,0.77,-0.245,0.105),(0.10,0.64,-0.235,0.092),(0.12,0.53,-0.215,0.070)]:
        e=ellipsoid(P,(x,y,z),(r*0.95,r*1.12,r*0.95)); m=e if m is None else smin(m,e,0.02)
    b.add('head',m,0.008,C_)
    tl=None
    for (x,y,z,r) in [(0,0.24,-0.23,0.055),(0.06,0.27,-0.31,0.080),(0.12,0.20,-0.37,0.085),(0.15,0.10,-0.40,0.062)]:
        e=sphere(P,(x,y,z),r); tl=e if tl is None else smin(tl,e,0.02)
    b.add('tail',tl,0.01,C_)
    for s in(-1,1): b.line((1-ss(0.7,1.05,np.sqrt(((P[:,0]-s*0.048)/0.011)**2+((P[:,1]-0.715)/0.009)**2)))*(P[:,2]>0.2))
    mouth(b,0,0.650,0.055,kind='s'); return b
def dragon(P):
    b=body(Build(P),belly=B_,bw=0.72,foot=None); b.paint((np.abs(((P[:,1]*15)%1)-0.5)>0.44)*1.0*(b.r>0.5)*(b.g<0.5)*0.0,C_); head(b,r=(0.315,0.262,0.262)); b.add('head',ellipsoid(P,(0,0.685,0.225),(0.150,0.092,0.105)),0.05,A_)
    tl=cone(P,(0,0.17,-0.17),(0.10,0.09,-0.38),0.115,0.065); tl=smin(tl,cone(P,(0.10,0.09,-0.38),(0.27,0.16,-0.46),0.065,0.025),0.04); b.add('tail',tl,0.03,A_); b.add('tail',ellipsoid(P,(0.30,0.20,-0.47),(0.045,0.055,0.030)),0.006,C_)
    for s in(-1,1): b.add('head',cone(P,(s*0.155,0.96,-0.02),(s*0.215,1.120,-0.06),0.048,0.016),0.014,C_); b.line((1-ss(0.7,1.05,np.sqrt(((P[:,0]-s*0.045)/0.011)**2+((P[:,1]-0.722)/0.009)**2)))*(P[:,2]>0.2))
    ear2(b,lambda s:np.maximum(ellipsoid_r(P,(s*0.330,0.52,-0.175),(0.190,0.125,0.022),R(('z',s*32),('y',s*18))),-ellipsoid(P,(s*0.41,0.40,-0.2),(0.075,0.085,0.2))),0.012,P_)
    for i,(y,z,r) in enumerate([(1.025,0.03,0.042),(1.005,-0.085,0.048),(0.92,-0.19,0.050),(0.79,-0.255,0.045)]): b.add('head',ellipsoid(P,(0,y,z),(r*0.55,r,r)),0.006,C_)
    for i,(y,z) in enumerate([(0.45,-0.205),(0.33,-0.225)]): b.add('body',ellipsoid(P,(0,y,z),(0.024,0.042,0.042)),0.006,C_)
    mouth(b,0,0.655,0.075,kind='s'); return b
S=dict(rabbit=rabbit,cat=cat,pig=pig,frog=frog,dog=dog,bear=bear,panda=panda,sheep=sheep,penguin=penguin,fox=fox,elephant=elephant,lion=lion,giraffe=giraffe,unicorn=unicorn,dragon=dragon)
EYE={k:(0.125,0.782,0.040) for k in S}; EYE.update(frog=(0.185,0.940,0.052),panda=(0.122,0.780,0.036),sheep=(0.112,0.768,0.036),penguin=(0.118,0.778,0.038),lion=(0.110,0.785,0.037),giraffe=(0.130,0.792+0.36,0.037),fox=(0.130,0.775,0.037),elephant=(0.130,0.795,0.036),unicorn=(0.135,0.800,0.040),pig=(0.135,0.795,0.036),cat=(0.130,0.785,0.041))
MOUTH={k:0.668 for k in S}; MOUTH.update(pig=0.605,frog=0.650,penguin=0.690,giraffe=0.655+0.36,unicorn=0.632,dragon=0.632,elephant=0.60)
def cast(fn,o,d,t=1.0):
    p=V(*o)[None]; d=V(*d); s=0.0
    for _ in range(80):
        h=float(fn(p+d*s)[0]); s+=h*0.8
        if h<5e-4 or s>3: break
    return (p+d*s)[0]
def make(name):
    t0=time.time(); f=S[name]; res=512; G=0.36 if name=='giraffe' else 0.0; fn=lambda P:f(P).d; tall=1.5+G
    v,idx=mesh(fn,(-0.62,-0.03,-0.66),(0.62,tall,0.56),0.0125,8400)
    hc=V(0,0.76+G,0.05); 
    def warp(v): 
        w=(1+0.75*ss(0.5+G,0.62+G,v[:,1])); return (v-hc)*w[:,None]
    import xatlas
    vm,it,uv,at=unwrap(warp(v),idx,res,3); v2=v[vm]; pos,cov=raster(v2,it,uv,res); P=project(fn,pos[cov]); b=f(P); im=np.zeros((res,res,3),dtype=F); im[cov]=np.stack([b.r,b.g,np.clip(b.k,0,1)],-1); im=dilate(im,cov)
    vn=normal(fn,v2,4e-3); va=ao(fn,v2,vn,(0.03,0.07,0.14,0.26)); bb=f(v2); W=np.stack([np.exp(-np.maximum(bb.b.get(n,np.full(len(v2),9.0)),0)/0.013) if n in bb.b else np.zeros(len(v2)) for n in BONES],-1)
    # ears/arms: soften the attachment
    W=W/np.maximum(W.sum(-1,keepdims=True),1e-9); o=np.argsort(-W,-1)[:,:4]; w=np.take_along_axis(W,o,-1); w/=w.sum(-1,keepdims=True); w8=np.round(w*255).astype(int); w8[:,0]+=255-w8.sum(-1)
    ex,ey,er=EYE[name]; e=cast(fn,(ex,ey,1.2),(0,0,-1)); en=normal(fn,e[None],4e-3)[0]; m=cast(fn,(0,MOUTH[name],1.2),(0,0,-1)) if name!='elephant' else cast(fn,(0.0,0.60,0.30),(0,0,-1)); mn=normal(fn,m[None],6e-3)[0]
    bl=cast(fn,(0.205 if name not in('frog',) else 0.25,MOUTH[name]+0.045 if name not in('frog','elephant','pig') else 0.70,1.2),(0,0,-1)); top=cast(fn,(0.0,2.2,0.0),(0,-1,0)) if name not in('unicorn','dragon') else V(0,1.02+G,0)
    meta=dict(eye=[*e.tolist(),*en.tolist(),er],mouth=[*m.tolist(),*mn.tolist()],blush=bl.tolist(),top=top.tolist(),neck=0.53+G,g=G,h=float(v2[:,1].max()))
    np.savez(f'{OUT}/animals/{name}.npz',v=v2,n=vn,uv=uv,i=it,ao=va,si=o.astype(np.uint8),sw=np.clip(w8,0,255).astype(np.uint8),mk=(np.clip(im,0,1)*255+0.5).astype(np.uint8),meta=json.dumps(meta))
    print(name,len(v2),len(it),v2.min(0).round(2),v2.max(0).round(2),round(time.time()-t0,1),flush=True)
if __name__=='__main__':
    names=sys.argv[2:] or list(S)
    with Pool(4) as p: p.map(make,names,chunksize=1)
