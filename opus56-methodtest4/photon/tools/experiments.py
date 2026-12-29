"""実測の実験をまとめて回す：python3 tools/experiments.py [equal|count|radius|check|sections] → work/exp/
equal  同じ時間での比較（フォトンあり／総当たり／フォトン無し）
count  フォトン数と誤差、radius 半径の倍率と誤差（基準は別の乱数の多数フォトン）
check  総当たりとの明るさの検算（ガラス球・波の水面）
sections  結果をビューワー用の節（sections.json）にまとめる"""
import sys,os,json,subprocess,numpy as np; H=os.path.dirname(os.path.abspath(__file__)); R=os.path.dirname(H); sys.path.insert(0,H); X=R+'/work/exp'; os.makedirs(X,exist_ok=True)
from pfm import load; import post; W='w_pool=.3 w_nearfloor=.5 w_cut=0 w_gob=0 w_vase=0 w_egg=0'.split(); CROP='crop=960,200,1680,740'
def run(o,*a,scene='scene',cam='floor',crop=CROP):
    c=[R+'/work/bin/hikari',f'{R}/work/geo/{scene}.txt','cam='+cam,f'out={X}/{o}',*a]+([crop] if crop else []); p=subprocess.run(c,capture_output=True,text=True); assert p.returncode==0,p.stderr[-500:]; print(o,p.stderr.strip().split('\n')[-1],flush=True); return json.load(open(f'{X}/{o}_info.json'))
def png(o,f,layers='ABC',ev=-1.15,dn=False): x=post.comp(f'{X}/{o}',layers,dn); post.save(post.tone(x,ev,.0,con=1.14,vig=0),f'{X}/{f}')
def err(o,ref,k=1):
    a,b=load(f'{X}/{o}_C.pfm'),load(f'{X}/{ref}_C.pfm')
    if k>1: h,w=(np.array(a.shape[:2])//k)*k; a,b=[q[:h,:w].reshape(h//k,k,w//k,k,3).mean((1,3)) for q in (a,b)]
    return float(np.sqrt(((a-b)**2).mean())/b.mean()),float((a.mean()-b.mean())/b.mean())
def J(n,v=None):
    f=f'{X}/{n}.json'
    if v is None: return json.load(open(f)) if os.path.exists(f) else None
    json.dump(v,open(f,'w'),ensure_ascii=False,indent=1); print(json.dumps(v,ensure_ascii=False))
def ref():
    if not os.path.exists(X+'/ref_info.json'): run('ref','passes=100','p0=500','photons=5000000','spp=3',*W)
def equal(T=120):
    ref(); r={}
    for n,a in (('eq_photon',['photons=2500000','spp=3',*W]),('eq_brute',['mode=brute','spp=16','clamp=1e9']),('eq_nee',['mode=nee','spp=16'])):
        i=run(n,f'time={T}','passes=100000',*a); e=err(n,'ref') if n!='eq_nee' else (None,None); e8=err(n,'ref',8) if n!='eq_nee' else (None,None); r[n]=dict(sec=i['t_photon']+i['t_build']+i['t_render'],spp=i['spp'],emitted=i['photons_emitted'],rmse=e[0],bias=e[1],rmse8=e8[0]); png(n,n+'.png')
    J('equal',r)
def count():
    ref(); r=[]
    for m in (1,4,16,64): i=run(f'n{m}',f'passes={m}','photons=1000000','spp=%d'%max(2,64//m),*W); r.append(dict(M=m,rmse=err(f'n{m}','ref')[0],rmse8=err(f'n{m}','ref',8)[0],bias=err(f'n{m}','ref')[1],sec=i['t_photon'])); png(f'n{m}',f'n{m}.png')
    J('count',r)
def radius():
    ref(); r=[]
    for k in (.35,1,3,8): run(f'r{k}','passes=8','photons=2000000','spp=8',f'rscale={k}',f'kpen={.75*k}',*W); r.append(dict(k=k,rmse=err(f'r{k}','ref')[0],rmse8=err(f'r{k}','ref',8)[0],bias=err(f'r{k}','ref')[1])); png(f'r{k}',f'r{k}.png')
    J('radius',r)
def check():
    r={}
    for s,c in (('test_ball2',None),('test_water',None)):
        extra=['sunr=2.0'] if s=='test_water' else []
        if not os.path.exists(f'{R}/work/geo/{s}.txt'): continue
        run(s+'_p','passes=64','photons=2000000','spp=8',*extra,scene=s,cam='a',crop=None); run(s+'_b','mode=brute','passes=8','spp=200','clamp=1e9',*extra,scene=s,cam='a',crop=None); o=subprocess.run([sys.executable,H+'/validate.py',f'{X}/{s}_p',f'{X}/{s}_b',f'{X}/{s}.png'],capture_output=True,text=True).stdout; print(o); r[s]=o
    J('check',r)
if __name__=='__main__':
    for w in sys.argv[1:] or ['equal','count','radius','check']: globals()[w]()
