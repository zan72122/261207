"""横道の受け口: 主街路の家の間を抜けて裏の端(|u|=18)へ出る道の中心線。lanes.json はここから書き出す"""
import os,json,numpy as np
from core import terrain as T
SX=lambda y:float(T.street_x(y));ZS=lambda y:float(T.street_z(y))
W=2.6   # 踏み固めた道の幅
# (側, 街路側の y, 裏の端の y, 街路側の u)
DEF=[('E',24.75,30.7,6.2),('E',61.6,62.6,6.2),('E',92.8,93.2,6.2),('E',122.5,122.6,6.2),('E',151.3,150.8,6.2),('E',175.6,175.4,6.2),
     ('W',31.2,31.1,4.9),('W',62.2,62.6,6.2),('W',92.9,93.2,15.2),('W',122.5,122.4,6.2),('W',152.4,150.4,6.2),('W',175.8,175.6,6.2)]
def path(d,n=60):
    """中心線 (x,y,z)。家の奥行き(|u|<15)は直進し、裏庭で曲がって端へ"""
    sd=1 if d[0]=='E' else -1;y0,y1,u0=d[1:];ub=15. if u0<15 else u0;u=np.linspace(u0,18.,n);t=np.clip((u-ub)/(18.-ub+1e-6),0,1);t=t*t*(3-2*t) if abs(y1-y0)<3 else np.clip((u-14.6)/3.4,0,1);y=y0+(y1-y0)*t
    x=np.array([SX(b) for b in y])+sd*u;x=SX(y0)+sd*u if abs(y1-y0)>=3 else x;z0=ZS(y0)+.02;z1=float(T.height(x[-1],y[-1]));s=(u-u0)/(18.-u0);return np.stack([x,y,z0+(z1-z0)*s*s*(3-2*s) if abs(z1-z0)<1.2 else z0+(z1-z0)*s],-1)
def write():
    o=[]
    for d in DEF:
        P=path(d);o.append(dict(side=d[0],y=round(float(P[-1,1]),2),x=round(float(P[-1,0]),2),z=round(float(P[-1,2]),2),width=W,street=[round(float(v),2) for v in P[0]],path=[[round(float(v),2) for v in P[i]] for i in(0,20,40,59)]))
    f=os.path.join(os.path.dirname(os.path.abspath(__file__)),'lanes.json');json.dump(o,open(f,'w'),indent=0,ensure_ascii=False);return o
if __name__=='__main__': [print(q) for q in write()]
