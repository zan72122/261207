"""検算用：ガラス球＋波打つ水槽。太陽を大きくして、総当たりの経路追跡と明るさを比べる"""
from kit import *
P,I=sphere(.05,200,100,(0,.0501,0)); write_mesh('t_ball.msh',P,I,nrm(P-np.array([0,.0501,0])))
def plane(n,a,b,c,d,nn=(0,1,0)): write_mesh(n,[a,b,c,d],[[0,1,2],[0,2,3]],np.tile(nn,(4,1)))
plane('t_floor.msh',(-1,0,1),(1,0,1),(1,0,-1),(-1,0,-1))
n=300; x=np.linspace(-.5,.5,n); X,Z=np.meshgrid(x,x,indexing='ij'); k=2*np.pi/.09; H=.25+.0012*(np.sin(k*X)+np.sin(k*(.5*X+.86*Z))+np.sin(k*(.5*X-.86*Z)+1)); gx,gz=np.gradient(H,x,x); I=grid_faces(n,n)[:,[0,2,1]]; write_mesh('t_water.msh',np.stack([X,H,Z],-1).reshape(-1,3),I,nrm(np.stack([-gx,np.ones_like(H),-gz],-1)).reshape(-1,3))
base="""mat white diff lch=.85,.02,80 rough=.9 spec=0
mat glass glass ior=1.52 disp={d} prio=5
mat water glass ior=1.333 disp={dw} prio=1
sun dir=.5,.8,.2 lch=.97,.02,85 e=10 r=2.0
sky zen=.6,.1,250 hor=.8,.04,80 gnd=.5,.04,110 glow=.5,.05,75 i=.0001
radius .002
"""
for d,s in ((0,''),(.0045,'_d')):
    b=base.format(d=d,dw=.0031 if d else 0)
    open(G+f'/test_ball{s}.txt','w').write(b+"mesh t_floor.msh white\nmesh t_ball.msh glass\ncam a eye=0,.55,.3 at=-.03,0,-.01 fov=30 w=360 h=360\nemit ball c=0,.0501,0 r=.052\n")
    open(G+f'/test_water{s}.txt','w').write(b+"mesh t_floor.msh white\nmesh t_water.msh water\ncam a eye=0,.9,.25 at=-.05,0,0 fov=22 w=360 h=360\nemit w c=0,.25,0 a=.5,0,0 b=0,0,.5\n")
# 球の検算（本採用）：太陽の半径 5°、上手から見る
b=base.format(d=0,dw=0).replace('r=2.0','r=5.0'); open(G+'/test_ball2.txt','w').write(b+"mesh t_floor.msh white\nmesh t_ball.msh glass\ncam a eye=-.35,.35,.05 at=-.03,0,-.01 fov=30 w=360 h=360\nemit ball c=0,.0501,0 r=.052\n")
