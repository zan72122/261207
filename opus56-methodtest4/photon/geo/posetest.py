"""姿勢の下見：粗い体だけを細分して粘土で。"""
from person import *
V,r=posed(); Vw,A=r.skin(); _,F,b,reg=base(); F=F[b]; f,u,v,rg=compact(F,Vw,reg); X=np.concatenate([v,rg],1)
for _ in range(2): X,f=catmull(X,f)
I=tris(f); N=vnormals(X[:,:3],I); lip=ss(.42,.6,X[:,3])[:,None]; write_mesh('pt_body.msh',X[:,:3],I,N,np.where((X[:,1]>r.pos('neck01')[1])[:,None]|(X[:,3:4]>.3)&False,oklch(.80,.062,42)*(1-lip)+oklch(.66,.11,18)*lip,np.broadcast_to(oklch(.72,.05,250),(len(X),3))),np.zeros(len(X)))
for k in ('upperarm01.R','lowerarm01.R','wrist.R','upperarm01.L','wrist.L','upperleg01.R','upperleg01.L','foot.R','foot.L','head'): print(k,np.round(r.pos(k),3))
print('膝',np.round(r.pos('lowerleg01.R'),3),np.round(r.pos('lowerleg01.L'),3))
open(G+'/posetest.txt','w').write(f"""mat skin skin rough=.42 vcol=1 lch=.99,.001,60 spec=.9
mat marble diff lch=.90,.022,78 rough=.34
mat wat diff lch=.70,.08,200 rough=.2
sun dir=-.55,.62,.75 lch=.96,.04,75 e=5.5 r=3
sky zen=.72,.06,250 hor=.86,.03,80 gnd=.60,.03,60 glow=.86,.03,74 i=1.0
mesh pt_body.msh skin
mesh rim.msh marble
mesh pt_wat.msh wat
cam a eye=.05,1.3,3.2 at=.72,.35,-1.25 fov=22 w=640 h=560
cam b eye=-1.6,.9,-.2 at=.72,.35,-1.25 fov=26 w=640 h=560
cam c eye=2.9,1.4,.6 at=.72,.35,-1.25 fov=26 w=640 h=560
cam f eye=-.25,.80,.55 at=.80,.68,-1.05 fov=14 w=640 h=560
cam d eye=.86,3.4,-1.2 at=.72,.0,-1.21 fov=26 w=640 h=560
cam h eye=.25,.42,.0 at=.72,.10,-1.05 fov=22 w=640 h=560
""")
P=np.array([[-PX,0,-PZ],[PX,0,-PZ],[PX,0,PZ],[-PX,0,PZ]]); write_mesh('pt_wat.msh',P,np.array([[0,2,1],[0,3,2]]))
