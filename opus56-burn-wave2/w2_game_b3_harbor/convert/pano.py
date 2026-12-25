"""遠景(遠岸と山)を B3 の積分器そのもので全周パノラマに描く。空の光の層と、灯りの層を分けて残す。
  pano.py VIEW W H SPP TILE TILES   → WORK/pano_VIEW_TILE.npz      (1回 90 秒以内に収まるよう縦の帯に分ける)
投影: 方位 -75°..75°(北=0,東=+) に横幅の 80%、残り 210° に 20%。仰角 -13°..+25°"""
from common import *
import sys, time
VIEW={'a':(0.,-2.,float(T.street_z(-2.))+2.2),'b':(-14.,214.,6.2)};AZ=75.;UW=.8;E0,E1=-13.,25.
def az_of(u): return np.where(u<.1,-75.-(.1-u)/.1*105.,np.where(u>.9,75.+(u-.9)/.1*105.,(u-.5)/UW*2*AZ))   # 度
def u_of(a): return np.where(a<-75,.1-(-75-a)/105*.1,np.where(a>75,.9+(a-75)/105*.1,.5+a/(2*AZ)*UW))
if __name__=='__main__':
    v,W,H,SPP,TI,TN=sys.argv[1],*map(int,sys.argv[2:7]);t0=time.time()
    import mitsuba as mi;mi.set_variant('llvm_ad_spectral')
    import drjit as dr
    from core import assemble as AS, integ, out as OO
    keep=OO.load
    def ld(n):   # 近くの街や港は外し、遠岸の灯台まわり(ゲームでは立体で置く)も外す。元のファイルには触れない
        d=keep(n)
        if n=='farshore':
            k=lambda q:not q.startswith('lighthouse');d['inst']={a:b for a,b in d['inst'].items() if k(a)};d['meshes']={a:b for a,b in d['meshes'].items() if k(a)};d['lights']=[l for l in d['lights'] if not (-215<np.mean(l['V'][:,0] if l['kind']=='mesh' else l['c'][0])<-110 and 400<np.mean(l['V'][:,1] if l['kind']=='mesh' else l['c'][1])<560)]
        return d
    AS.O.load=ld;s=AS.Asm(['farshore','mountains'],quality=.5,fine=False);print('組立',round(time.time()-t0,1),flush=True)
    class Sen:
        def sample_ray(q,t,w,uv,ap,active=True):
            u,vv=uv.x,uv.y;a=dr.select(u<.1,-75-(.1-u)/.1*105,dr.select(u>.9,75+(u-.9)/.1*105,(u-.5)/UW*2*AZ))*(dr.pi/180);e=(E1+(E0-E1)*vv)*(dr.pi/180);d=mi.Vector3f(dr.sin(a)*dr.cos(e),dr.cos(a)*dr.cos(e),dr.sin(e));wav,ww=mi.sample_rgb_spectrum(mi.sample_shifted(w));r=mi.Ray3f(mi.Point3f(*VIEW[v]),d,0.,wav);return r,ww
    for TI in (range(TN) if TI<0 else [TI]):   # TILE=-1 で全部の帯を順に(描き終えた帯は飛ばすので、途中で止まっても続きから)
        f=f'{WORK}/pano_{v}_{TI}.npz'
        if os.path.exists(f): continue
        x0,x1=W*TI//TN,W*(TI+1)//TN;o=integ.render(s.scene,Sen(),2*AZ/UW,W,H,SPP,max_depth=4,clamp=20.,seed=TI+17,crop=(x0,0,x1,H),lanes=3_000_000,groups=s.groups)
        np.savez(f+'.tmp.npz',env=o['env'].astype(np.float16),lamp=np.stack([o[f'g{k}'] for k in(1,2,3,4)]).astype(np.float16),alb=o['alb'].astype(np.float16),nrm=o['nrm'].astype(np.float16),depth=o['depth']);os.replace(f+'.tmp.npz',f);print(v,TI,(x1-x0,H),'spp',o['spp'],round(time.time()-t0,1),'秒',flush=True)
