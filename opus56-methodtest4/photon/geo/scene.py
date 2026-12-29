"""場面の台本：物質・光・カメラを書き出す。色はすべて OKLCH。"""
from kit import *; from layout import *; import sys,glass
def v(a): return ','.join(f'{x:.5f}' for x in a)
def person_lines():
    has=lambda f:os.path.exists(os.path.join(G,f)); L=[]; a=L.append
    a("mat skin skin rough=.40 vcol=1 lch=.99,.001,60 ior=1.42 spec=.85 tex=8 ts=1 bump=.45 bumpS=2600 sss=.00155,.00072,.00045 sheen=.86,.03,50 sw=.10 sheenR=.4")
    a("mat sclera diff vcol=1 lch=.99,.001,80 rough=.18"); a("mat iris diff vcol=1 lch=.99,.001,80 rough=.35"); a("mat cornea glass ior=1.376 disp=.0031 prio=4 att=.95,.01,200 attd=1")
    def m(f,k,c='mesh'):
        if has(f): a(f'{c} {f} {k}')
    m('body.msh','skin'); m('eye_sclera.msh','sclera'); m('eye_iris.msh','iris'); m('eye_cornea.msh','cornea')
    a("mat silk diff lch=.715,.138,22 rough=.36 spec=1.3 sheen=.93,.05,62 sw=.28 sheenR=.32 trans=.74,.16,24 tw=.10 tex=6 ts=1 bump=.12 bumpS=1500")
    a("mat sash diff lch=.640,.150,18 rough=.33 spec=1.4 sheen=.93,.05,62 sw=.3 sheenR=.3 tex=6 ts=1 bump=.12 bumpS=1500"); a("mat chiffon diff lch=.835,.085,20 rough=.5 spec=.6 sheen=.95,.04,66 sw=.35 sheenR=.35 trans=.84,.10,22 tw=.45 opac=.78")
    m('skirt.msh','silk'); m('bodice.msh','silk'); m('sleeves.msh','chiffon'); m('sash.msh','sash')
    a("mat hair hair lch=.52,.085,52 sheenR=.24 rough=.32 var=.16"); a("mat brow hair lch=.40,.060,50 sheenR=.35 rough=.4 var=.1"); a("mat lash hair lch=.22,.030,40 sheenR=.3 rough=.35")
    m('hair.crv','hair','curve'); m('loose.crv','hair','curve'); m('brows.crv','brow','curve'); m('lashes.crv','lash','curve')
    d=np.load(ROOT+'/work/cache/eyes.npz')
    for s in 'lr': a(f"emit eye{s} c={v(d['c'+s])} r=.0165 w=.015")
    return '\n'.join(L)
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
    a("mat leaf diff lch=.475,.100,132 rough=.34 spec=1. tex=5 var=.35 trans=.62,.165,120 tw=.34"); a("mat hedge diff lch=.455,.095,134 rough=.40 spec=.9 tex=5 var=.4 trans=.60,.16,122 tw=.30 flat=1"); a("mat cypress diff lch=.385,.066,142 rough=.55 spec=.6 tex=5 var=.4 trans=.50,.10,128 tw=.18 flat=1"); a("mat treeleaf diff lch=.50,.088,130 rough=.45 spec=.7 tex=5 var=.45 trans=.62,.14,118 tw=.32 flat=1"); a("mat grass diff lch=.53,.115,128 rough=.5 spec=.5 tex=5 var=.3 trans=.66,.17,118 tw=.35 flat=1")
    a("mat petal diff vcol=1 lch=.985,.004,60 rough=.5 spec=.5 sheen=.95,.03,60 sw=.12 trans=.90,.06,50 tw=.38"); a("mat stem diff lch=.50,.075,110 rough=.5"); a("mat hcore diff lch=.27,.045,140 rough=.9 spec=.2"); a("mat hills diff lch=.52,.070,140 rough=.95 spec=.1")
    pl=ROOT+'/work/cache/plants.txt'
    if os.path.exists(pl): a(open(pl).read()); m('rose_stem.msh','stem'); m('vase_stem.msh','stem'); m('hedge_core.msh','hcore'); m('cyp_core.msh','hcore'); m('hills.msh','hills')
    if has('ground.msh'): m('ground.msh','lawn')
    else: m('ground0.msh','lawn')
    a(person_lines()); a(extra)
    a("cam wide eye=.05,1.62,4.75 at=.08,.42,-1.0 fov=37 w=2400 h=1500"); a("cam floor eye=.30,1.45,.95 at=.52,-.25,-.62 fov=36 w=2000 h=1400"); a(f"cam vessel eye=-.32,.62,2.42 at=-.86,.12,1.36 fov=26 w=2000 h=1400"); a(f"cam fount eye=-.1,.95,1.9 at={FOUNT[0]},.52,{FOUNT[1]} fov=38 w=1600 h=2000")
    q=np.load(ROOT+'/work/cache/eyes.npz'); Ec=(q['cl']+q['cr'])/2; h=np.load(ROOT+'/work/cache/head.npz')['H'][:3,:3]; hf,hr,hu=h@[0,0,1.],h@[1.,0,0],h@[0,1.,0]
    c=Ec-.030*hu-.02*hf; a(f"cam face eye={v(c+hf*1.05-hr*.34+hu*.02)} at={v(c)} fov=17 w=1800 h=2100"); a(f"cam bust eye={v(np.array([.02,.86,.62]))} at={v(Ec+[-.05,-.17,.0])} fov=26 w=1800 h=2200")
    e=lambda n,c,r,w,**k:a(f"emit {n} c={v(c)} r={r} w={w}")
    a(f"emit pool c=0,0,0 a={PX},0,0 b=0,0,{PZ} w=.62"); e('fount1',(FOUNT[0],.05,FOUNT[1]),.30,.03); e('fount2',(FOUNT[0],.45,FOUNT[1]),.44,.10); e('fount3',(FOUNT[0],.95,FOUNT[1]),.30,.05)
    b=glass.V_BOWL; e('cut',(b[0],b[1]+.05,b[2]),.105,.09); b=glass.V_GOB; e('gob',(b[0],b[1]+.1,b[2]),.108,.07); b=glass.V_VASE; e('vase',(b[0],b[1]+.075,b[2]),.095,.05)
    open(f'{G}/{name}.txt','w').write('\n'.join(L)+'\n')
if __name__=='__main__': build()
