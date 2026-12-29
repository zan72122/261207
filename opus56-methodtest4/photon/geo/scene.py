"""場面の台本：物質・光・カメラを書き出す。色はすべて OKLCH。"""
from kit import *; from layout import *; import sys,glass
def v(a): return ','.join(f'{x:.5f}' for x in a)
def build(name='scene',extra=''):
    has=lambda f:os.path.exists(os.path.join(G,f)); L=[]; a=L.append
    a(f"sun dir={v(SUN_DIR)} lch=.955,.055,76 e=11 r=.2665 cs=3")
    a("sky zen=.60,.115,253 hor=.87,.045,72 gnd=.50,.055,112 glow=.86,.075,74 i=1.05")
    a("fog lch=.84,.045,250 i=.8 d=.0035"); a("radius .0014")
    a(f"mat mosaic diff lch=.9,.02,90 rough=.3 tex=3 ts=.021 sss={FOUNT[0]},{PX},{FOUNT[1]} sheenR={PZ}")
    a("mat marble diff lch=.90,.022,78 rough=.34 tex=1 ts=1.6 bump=.10 bumpS=220"); a("mat paving diff lch=.80,.040,74 rough=.55 tex=2 ts=.62 bump=.25 bumpS=90")
    a("mat plaster diff lch=.86,.050,68 rough=.9 spec=.4 tex=4 bump=.35 bumpS=34"); a("mat stone diff lch=.865,.030,76 rough=.62 tex=1 ts=1.1 bump=.22 bumpS=120")
    a("mat lawn diff lch=.55,.10,128 rough=.9 spec=.3 tex=7")
    a("mat water glass ior=1.3334 disp=.0031 prio=1 att=.80,.05,205 attd=2.4"); a("mat glass glass ior=1.523 disp=.0046 prio=6 att=.86,.035,195 attd=.45"); a("mat crystal glass ior=1.560 disp=.0064 prio=6 att=.90,.02,200 attd=.6"); a("mat rosewater glass ior=1.344 disp=.0032 prio=2 att=.70,.17,12 attd=.045")
    a("mat gold metal lch=.80,.115,84 rough=.22")
    def m(f,k):
        if has(f): a(f'mesh {f} {k}')
    m('basin.msh','mosaic');m('rim.msh','marble');m('paving.msh','paving');m('loggia_wall.msh','plaster');m('loggia_stone.msh','stone');m('water.msh','water')
    m('fountain.msh','glass');m('gold_rings.msh','gold');m('bowlwater.msh','water');m('streams.msh','water');m('cutbowl.msh','crystal');m('cutbowl_water.msh','water');m('goblet.msh','crystal');m('goblet_wine.msh','rosewater');m('vase.msh','glass');m('vase_water.msh','water')
    if has('ground.msh'): m('ground.msh','lawn')
    else: m('ground0.msh','lawn')
    a(extra)
    a("cam wide eye=.05,1.62,4.75 at=.08,.42,-1.0 fov=37 w=2400 h=1500"); a("cam floor eye=.30,1.45,.95 at=.52,-.25,-.62 fov=36 w=2000 h=1400"); a(f"cam vessel eye=-.32,.62,2.42 at=-.86,.12,1.36 fov=26 w=2000 h=1400"); a(f"cam fount eye=-.1,.95,1.9 at={FOUNT[0]},.52,{FOUNT[1]} fov=38 w=1600 h=2000")
    e=lambda n,c,r,w,**k:a(f"emit {n} c={v(c)} r={r} w={w}")
    a(f"emit pool c=0,0,0 a={PX},0,0 b=0,0,{PZ} w=.62"); e('fount1',(FOUNT[0],.05,FOUNT[1]),.30,.03); e('fount2',(FOUNT[0],.45,FOUNT[1]),.44,.10); e('fount3',(FOUNT[0],.95,FOUNT[1]),.30,.05)
    b=glass.V_BOWL; e('cut',(b[0],b[1]+.05,b[2]),.105,.09); b=glass.V_GOB; e('gob',(b[0],b[1]+.1,b[2]),.108,.07); b=glass.V_VASE; e('vase',(b[0],b[1]+.075,b[2]),.095,.05)
    open(f'{G}/{name}.txt','w').write('\n'.join(L)+'\n')
if __name__=='__main__': build()
