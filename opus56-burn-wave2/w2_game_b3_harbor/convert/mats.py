"""B3 の材質表 → 画面側の材質表。OKLCH の色を線形 sRGB に直し、模様の数値はそのまま渡す。灯りの分光は CIE1931 で線形 sRGB の色にする"""
from common import *
import json
from core import spd, okl
def _load():
    import importlib.util
    from core import mats as BM
    M=dict(BM.MATS);G=dict(BM.GLASS)
    for n in DISTRICTS:
        f=f'{B3}/districts/{n}/mats.py'
        if os.path.exists(f):
            s=importlib.util.spec_from_file_location(f'mats_{n}',f);m=importlib.util.module_from_spec(s);s.loader.exec_module(m);M.update(getattr(m,'MATS',{}));G.update(getattr(m,'GLASS',{}))
    return M,G,BM.D
MATS,GLASS,D0=_load();NAMES=list(MATS)
GL=['icicle','street_ice','street_icemilk','lead_crystal','ice','street_pane','ice_block','princess_pane','princess_frost','gem_ice']   # 氷とガラス(反射と透け色で近似)
EXTRA=GL+['lampglow']
IDS={k:i for i,k in enumerate(NAMES+EXTRA)}
PAR=['rough','f0','metal','snow','cw','ch','off','mortar','jit','celld','swap','su','sv','ncol','nh','dust','sheen','sss','lap','stain','glint','warp']
def table():
    T_=[]
    for k in NAMES:
        d=dict(D0);d.update(MATS[k]);d['b']=d['b'] or d['a'];T_.append(dict(name=k,a=[float(x) for x in okl.lch(*d['a'])],b=[float(x) for x in okl.lch(*d['b'])],m=[float(x) for x in okl.lch(*d['m'])],**{p:float(d[p]) for p in PAR}))
    ICE=dict(icicle=(.80,.035,235),street_ice=(.78,.045,230),street_icemilk=(.86,.03,235),lead_crystal=(.80,.05,265),ice=(.78,.045,230),street_pane=(.55,.02,240),ice_block=(.72,.06,225),princess_pane=(.6,.02,240),princess_frost=(.85,.02,235),gem_ice=(.82,.05,250),lampglow=(.7,.05,80))
    for k in EXTRA: c=[float(x) for x in okl.lch(*ICE[k])];d=dict(D0);d.update(rough=.08,f0=.05 if k!='gem_ice' else .17,su=9,sv=9,nh=.004,stain=0,ncol=.2);T_.append(dict(name=k,a=c,b=c,m=c,**{p:float(d[p]) for p in PAR}))
    return T_
def _xyz():   # Wyman et al. 2013 の近似
    W=spd.W;g=lambda m,a,b:np.exp(-.5*((W-m)*np.where(W<m,a,b))**2)
    x=.362*g(442.,.0624,.0374)+1.056*g(599.8,.0264,.0323)-.065*g(501.1,.0490,.0382);y=.821*g(568.8,.0213,.0247)+.286*g(530.9,.0613,.0322);z=1.217*g(437.,.0845,.0278)+.681*g(459.,.0385,.0725);return np.stack([x,y,z],-1)
def spd_rgb(name):
    X=_xyz();c=(spd.LIGHT[name][:,None]*X).sum(0)/X[:,1].sum();M=np.array([[3.2406,-1.5372,-.4986],[-.9689,1.8758,.0415],[.0557,-.2040,1.0570]]);r=M@c;return np.maximum(r,.002)
SPD={}
def light_rgb(n):
    n=str(n)
    if n not in SPD:
        try: SPD[n]=spd_rgb(n)
        except KeyError: SPD[n]=spd_rgb('window')
    return SPD[n]
SNOWY={i for k,i in IDS.items() if k in('snow','snow_fine','street_soot') }
if __name__=='__main__':
    T_=table();print(len(NAMES),len(T_));json.dump(dict(table=T_,par=PAR),open(f'{WORK}/mats.json','w'));print({n:spd_rgb(n).round(2).tolist() for n in('candle','oil','window','tungsten','gas','lighthouse','lantern_red','lantern_green','moon')})
