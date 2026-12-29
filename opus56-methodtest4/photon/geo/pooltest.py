from kit import *; from layout import *
def quad(n,a,b,c,d): write_mesh(n,[a,b,c,d],[[0,1,2],[0,2,3]])
y=-DEPTH; quad('pt_floor.msh',(-PX,y,PZ),(PX,y,PZ),(PX,y,-PZ),(-PX,y,-PZ))
s=','.join(f'{v:.5f}' for v in SUN_DIR)
open(G+'/pt.txt','w').write(f"""mat floor diff lch=.9,.02,90 rough=.3 tex=3 ts=.021 sss={FOUNT[0]},{PX},{FOUNT[1]} sheenR={PZ}
mat water glass ior=1.3334 disp=.0031 prio=1 att=.80,.05,205 attd=2.2
sun dir={s} lch=.955,.052,78 e=11 r=.2665
sky zen=.60,.115,252 hor=.86,.045,75 gnd=.52,.05,110 glow=.86,.07,75 i=1.1
radius .0016
mesh pt_floor.msh floor
mesh water.msh water
cam top eye=0,4.2,1.0 at=0,0,.0 fov=34 w=1200 h=840
cam rings eye=.35,1.5,.75 at=.62,-.3,-.75 fov=38 w=1000 h=800
emit pool c=0,0,0 a={PX},0,0 b=0,0,{PZ}
""")
