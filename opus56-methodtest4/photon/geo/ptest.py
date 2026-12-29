"""姫だけの下見場面（本番と同じ太陽・空）。"""
from kit import *; from layout import *; import scene
d=np.load(ROOT+'/work/cache/eyes.npz'); E=(d['cl']+d['cr'])/2; h=np.load(ROOT+'/work/cache/head.npz')['H'][:3,:3]; f=h@[0,0,1.]; u=h@[0,1.,0]; r=h@[1.,0,0]
at=E-.040*u-.02*f; v=scene.v; L=scene.person_lines(); has=lambda f:os.path.exists(os.path.join(G,f))
open(G+'/ptest.txt','w').write(f"""sun dir={v(SUN_DIR)} lch=.955,.055,76 e=11 r=.2665 cs=3
sky zen=.60,.115,253 hor=.87,.045,72 gnd=.50,.055,112 glow=.86,.075,74 i=1.05
radius .0014
mat marble diff lch=.90,.022,78 rough=.34 tex=1 ts=1.6 bump=.10 bumpS=220
mat wat diff lch=.70,.08,200 rough=.2
mesh rim.msh marble
mesh pt_wat.msh wat
{L}
cam face eye={v(at+f*1.25-r*.10)} at={v(at)} fov=13.5 w=900 h=1100
cam q eye={v(at+f*.95-r*.9)} at={v(at)} fov=13.5 w=900 h=1100
cam side eye={v(at-r*1.3+f*.1)} at={v(at-f*.05)} fov=14 w=900 h=1100
cam eye eye={v(E+f*.5-r*.05)} at={v(E+f*.02)} fov=11 w=1200 h=500
cam bust eye={v(at+np.array([-.75,.12,1.9]))} at={v(at+np.array([-.02,-.16,-.06]))} fov=20 w=1000 h=1100
cam full eye=.10,1.15,2.6 at=.72,.36,-1.22 fov=24 w=1300 h=1100
cam back eye=2.6,1.5,-3.6 at=.72,.36,-1.22 fov=22 w=1000 h=1000
cam hand eye=.30,.50,-.10 at=.76,.06,-1.03 fov=16 w=1000 h=800
""")
