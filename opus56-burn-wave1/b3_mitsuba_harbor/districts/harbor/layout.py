"""湾の配置表。(複製元, x, y, 向き度[0=東], 灯) と、氷・波紋が避ける船の輪郭"""
import numpy as np
SHIP1=(-23.,346.,220.);SHIP2=(-197.,405.,-28.)   # 町の屋根越しに主カメラから船体まで見える窓(visib.py で計測: y≈345 では x -40..-8)に置く
LB={'ship1':(40.,9.8),'ship2':(27.,6.9),'packet':(38.,7.),'tug':(18.,5.2),'fish0':(11.,2.9),'fish1':(14.,4.2),'fish2':(21.,5.4),'fish3':(17.,4.7),'fish3s':(17.,4.7),'fish4':(8.2,2.7),'barge0':(16.,4.8),'barge1':(16.,4.8),'lampboat':(5.6,1.8),'row0':(4.3,1.5),'row1':(4.3,1.5),'row2':(4.3,1.5),'buoy0':(1.5,1.5),'buoy1':(2.1,2.1),'buoy2':(2.1,2.1),'dolphin':(2.4,2.4),'candle':(.6,.6),'lograft':(30.,7.4),'weir':(4.,4.)}
LAMPBOAT=(-151.,416.,103.)   # full/far 両カメラで見える窓の中、灯台の島の手前
BOATS=[('ship1',*SHIP1),('ship2',*SHIP2),('packet',-160.,374.,158.),('tug',-46.,446.,170.),('barge1',-14.,440.,171.),('lampboat',*LAMPBOAT),
 ('fish0',-36.,512.,18.),('fish0',58.,362.,-24.),('fish0',-206.,312.,62.),('fish0',-64.,566.,200.),('fish0',-122.,430.,-35.),('fish0',-24.6,268.,96.),
 ('fish1',-26.2,296.,-84.),('fish1',-118.,272.,204.),('fish1',26.,500.,172.),('fish1',-238.,560.,20.),('fish1',152.,560.,150.),('fish1',-146.,328.,28.),
 ('fish2',-232.,330.,40.),('fish2',92.,548.,195.),('fish2',86.,330.,250.),('fish2',30.,600.,15.),
 ('fish3',-6.8,300.,94.),('fish3s',-240.,470.,-38.),('fish3s',-30.,566.,12.),('fish3',128.,432.,215.),('fish3s',44.,440.,160.),('fish3',-206.,366.,30.),
 ('fish4',-92.,256.,75.),('fish4',-7.6,272.,90.),('fish4',-150.,284.,160.),('fish4',-70.,470.,-20.),('fish4',70.,470.,40.),('fish4',-258.,372.,50.),('fish4',-22.4,240.,92.),('fish4',-116.,395.,-60.),
 ('barge0',52.,209.4,0.),('barge1',74.,209.4,180.),('tug',26.,212.4,4.),
 ('row0',-36.5,212.,170.),('row1',-9.9,228.,90.),('row2',10.5,208.,8.),('row0',-68.,212.5,185.),('row1',22.,276.,40.),('row2',-84.,300.,190.),('row0',-9.6,247.,84.),('row2',-18.2,222.,92.),('row0',-180.,268.,20.),('row1',-20.,320.,130.),('row2',-128.,350.,70.),
 ('buoy0',-62.,330.,0.),('buoy0',22.,330.,0.),('buoy0',-100.,372.,0.),('buoy0',44.,410.,0.),('buoy0',-168.,408.,0.),('buoy0',-46.,398.,0.),
 ('buoy1',-134.,437.,0.),('buoy2',-108.,446.,0.),('buoy1',-92.,404.,0.),('buoy2',-54.,416.,0.),('buoy1',-20.,398.,0.),('buoy2',52.,328.,0.),('buoy1',-56.,498.,0.),('buoy2',-10.,520.,0.),('buoy1',-222.,398.,0.),
 ('lograft',112.,268.,38.),('weir',-216.,268.,64.),('weir',-262.,430.,-20.),('fish0',142.,352.,100.),('fish4',118.,392.,-15.),
 ('dolphin',*(np.array(SHIP1[:2])+np.array([[np.cos(np.radians(SHIP1[2])),-np.sin(np.radians(SHIP1[2]))],[np.sin(np.radians(SHIP1[2])),np.cos(np.radians(SHIP1[2]))]])@np.array([27.,-9.])),0.),('dolphin',*(np.array(SHIP1[:2])+np.array([[np.cos(np.radians(SHIP1[2])),-np.sin(np.radians(SHIP1[2]))],[np.sin(np.radians(SHIP1[2])),np.cos(np.radians(SHIP1[2]))]])@np.array([-28.,-8.])),30.),('dolphin',-44.,250.,10.),('dolphin',60.,232.,0.),('dolphin',-80.,232.,40.),('dolphin',14.,250.,0.)]
DOLPH=[b[1:3] for b in BOATS if b[0]=='dolphin'][:2]
# 灯籠舟の航跡(岸壁の石段→灯台へ)
WAKE=np.array([(-64.,209.),(-70.,226.),(-81.,250.),(-91.,276.),(-101.,302.),(-112.5,331.),(-124.,362.),(-138.,390.),(-149.,411.)])
# 桟橋: 取付部 と 船に沿う頭部(中心線, 幅)
a=np.radians(SHIP1[2]);D1=np.array([np.cos(a),np.sin(a)]);N1=np.array([np.sin(a)*-1,np.cos(a)]);N1=N1 if N1[1]<0 else -N1   # N1: 船から見て岸側
HEAD_C=np.array(SHIP1[:2])+N1*(4.9+.7+2.6);PIER_HEAD=(HEAD_C+D1*17.,HEAD_C-D1*23.,5.2);PIER_ARM=(np.array([-13.,204.6]),HEAD_C-D1*3.,4.6)
def rect(x,y,yaw,L,B,m=0.):
    t=np.radians(yaw);c,s=np.cos(t),np.sin(t);q=np.array([(-L/2-m,-B/2-m),(L/2-m*0-B*.6,-B/2-m),(L/2+m,0),(L/2-B*.6,B/2+m),(-L/2-m,B/2+m)]);return np.stack([x+q[:,0]*c-q[:,1]*s,y+q[:,0]*s+q[:,1]*c],-1)
def strip(a,b,w): a,b=np.asarray(a,float),np.asarray(b,float);d=(b-a)/np.linalg.norm(b-a);n=np.array([-d[1],d[0]])*w/2;return np.array([a+n,a-n,b-n,b+n])[::-1]
def coast(n=400,x0=-250.,x1=225.):
    from core import terrain as T
    C=T.COAST;i=np.flatnonzero((C[:,0]>=-260)&(C[:,1]<400)&(C[:,0]<=230));return C[i]
# 西の漁港の桟橋(始点・向き・長さ・幅)。coast の法線方向
def west_piers():
    from core import terrain as T
    out=[]
    for x,y,L,w in((-104.,199.5,26.,2.6),(-126.,196.,34.,2.8),(-149.,190.5,22.,2.4),(-172.,181.,38.,3.),(-196.,172.,24.,2.4),(-220.,162.,32.,2.8)):
        g=np.array([T.coast_dist(x+2,y)-T.coast_dist(x-2,y),T.coast_dist(x,y+2)-T.coast_dist(x,y-2)]);g/=np.linalg.norm(g);d=float(T.coast_dist(x,y));p=np.array([x,y])-g*(d-3.);out.append((p,p-g*(L+3.),w))
    return out
