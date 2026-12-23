"""造作の平場と道(監査1回目の対応)。斜面を切って平らな敷地を作り、切土・盛土の法面で自然の斜面へ戻す。道は中心線の高さで横断面を平らに切る。
relief.height() が最後に apply() を呼ぶので、地形の網目・家・人・木立のすべてが同じ高さを見る。"""
import numpy as np
P_=lambda a,r:(float(.35+r*np.sin(np.radians(a))),float(-5.3+r*np.cos(np.radians(a))))
# 冬村の家: (種類, 方位, 距離, 向き(正面-Yの回転。18で主カメラ正面), 幅, 奥行, 壁, 灯る窓の割合)
VILLAGE=[('gable',-19.90,1489,52,6.4,8.6,'plank_red',.55),('long',-19.12,1494,14,14.5,6.8,'plank_ochre',.5),('ell',-17.86,1493,-6,12.5,6.6,'plank_white',.6),('barn',-17.02,1494,58,8.6,13.,'vplank_red',0.),('gable',-16.28,1490,-22,6.8,8.2,'plank_green',.5),
 ('stab',-20.05,1436,-20,4.6,5.2,'vplank_tar',0.),('gable',-18.72,1426,158,6.6,8.8,'plank_red',.6),('long',-17.92,1428,196,13.,6.4,'vplank_grey',.35),('chapel',-17.05,1430,96,5.8,10.,'plank_white',1.),('hip',-16.35,1433,205,8.6,8.6,'plank_cream',.5),('stab',-15.72,1486,40,4.2,4.8,'vplank_ochre',0.),
 ('stab',-19.55,1527,-32,4.8,5.8,'vplank_grey',0.),('stab',-17.42,1529,30,4.4,5.,'vplank_tar',0.),('gable',-18.60,1541,-14,5.2,6.2,'plank_red',1.)]   # 下の行=村の上の斜面: 干し草の納屋・穀倉・夏小屋
MILL=(-15.05,1481,20);PLAZA=(-18.98,1459,8.5);XTREE=(-18.45,1481,5.)
LANE=[(-20.7,1452),(-20.1,1460),(-19.5,1467),(-19.0,1466),(-18.4,1457),(-17.85,1461),(-17.3,1458),(-16.7,1462),(-16.1,1460),(-15.6,1463),(-15.22,1468),(-15.09,1474.5)]
DOWN=[(-18.5,1457),(-18.95,1438),(-18.35,1412),(-18.95,1388),(-18.2,1362),(-18.8,1334),(-18.1,1304),(-18.45,1280),(-18.55,1271)]   # 1255m より手前は遠岸の家
ZIG=[(230,1064),(150,1081),(74,1093),(46,1105),(80,1115),(118,1118),(170,1122),(205,1136),(120,1158),(45,1180),(120,1207),(205,1228),(120,1250),(60,1272),(115,1296),(185,1312),(150,1334)]
_P=None;_L=None
def build():
    """平場と道の高さを、造作前の地形から決める"""
    global _P,_L
    import relief as RL
    from core.mb import spline
    from scipy.ndimage import gaussian_filter1d
    H0=lambda x,y:RL.height(np.atleast_1d(np.asarray(x,float)),np.atleast_1d(np.asarray(y,float)),False,sites=0)
    pads=[]
    for k,a,r,yaw,w,d,_,_ in VILLAGE: x,y=P_(a,r);ex=dict(long=2.2,gable=3.6,barn=4.6).get(k,2.4);pads.append((x,y,yaw,w/2+ex,d/2+dict(ell=6.2,chapel=4.4).get(k,2.9)))
    x,y=P_(*MILL[:2]);pads.append((x,y,MILL[2],8.,8.5));x,y=P_(*PLAZA[:2]);pads.append((x,y,18,PLAZA[2],PLAZA[2]));x,y=P_(*XTREE[:2]);pads.append((x,y,18,4.6,4.6))
    for (tx,ty),yaw,hw,hd in((RL.turn(1330,4700),10,8.,10.),(RL.turn(-395,3985),-20,7.,9.),((905.,1935.),14,7.,9.),(RL.turn(-600,2950),0,9.,9.)): pads.append((float(tx),float(ty),yaw,hw,hd))
    hill=range(len(VILLAGE)-3,len(VILLAGE));_P=[(*p,float(H0(p[0],p[1])[0]),1.25 if i in hill else .62) for i,p in enumerate(pads)]   # 急な斜面の敷地は盛土も急に(緩いと村まで届いて崖になる)
    _L={}
    for nm,pts,hw,sg in(('lane',[P_(*q) for q in LANE],1.35,5),('down',[P_(*q) for q in DOWN],1.15,5),('zig',ZIG,1.7,7)):
        c=spline(np.array(pts,float),800);s=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(c,axis=0).T))]);t=np.arange(0,s[-1],1.2);c=np.stack([np.interp(t,s,c[:,k]) for k in(0,1)],-1);z=pad(c[:,0],c[:,1],H0(c[:,0],c[:,1]));z=gaussian_filter1d(z,sg,mode='nearest');_L[nm]=(np.column_stack([c,z]),hw)
def pads_(): 
    if _P is None: build()
    return _P
def line(n):
    if _L is None: build()
    return _L[n]
def pad(x,y,h):
    for px,py,yaw,hw,hd,z,fs in _P:
        k=np.flatnonzero((np.abs(x-px)<34)&(np.abs(y-py)<34))
        if not len(k): continue
        c,s=np.cos(np.radians(yaw)),np.sin(np.radians(yaw));u=np.abs((x[k]-px)*c+(y[k]-py)*s)-hw+1.5;v=np.abs(-(x[k]-px)*s+(y[k]-py)*c)-hd+1.5;d=np.maximum(np.hypot(np.maximum(u,0),np.maximum(v,0))+np.minimum(np.maximum(u,v),0)-1.5,0);h[k]=np.clip(h[k],z-d*fs,z+d*max(.95,fs))
    return h
def apply(x,y,h,level=2):
    pads_();h=pad(x,y,h)
    if level<2: return h
    from scipy.spatial import cKDTree
    for n,(C,hw) in _L.items():
        k=np.flatnonzero((x>C[:,0].min()-9)&(x<C[:,0].max()+9)&(y>C[:,1].min()-9)&(y<C[:,1].max()+9))
        if not len(k): continue
        d,i=cKDTree(C[:,:2]).query(np.stack([x[k],y[k]],-1));h[k]=np.where(d<9,np.minimum(h[k],C[i,2]-.42+np.maximum(d-hw-.9,0)*1.15),h[k])
    return h
