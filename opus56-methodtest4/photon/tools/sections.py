"""work/exp の実測を、ビューワーの節（図・表・文）へ直す"""
import sys,os,json; H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H); from experiments import X,J; from PIL import Image
S=[]; pc=lambda v:f'{v*100:.1f}%' if v is not None else '—'
def cut(a,b,box=None,s=1):
    im=Image.open(f'{X}/{a}').convert('RGB'); im=im.crop(box) if box else im; im=im.resize((int(im.width*s),int(im.height*s)),Image.LANCZOS) if s!=1 else im; im.save(f'{X}/{b}'); return b
q=J('equal')
if q:
    p,b,n=q['eq_photon'],q['eq_brute'],q['eq_nee']
    S.append(dict(title='同じ時間で比べる',text=f"同じカメラ・同じ計算機で、どれも約 {p['sec']:.0f} 秒ずつ描いた生の画（粒均しなし）。総当たりの経路追跡は、水を抜けた線が視半径 0.27° の太陽に偶然当たるのを待つため、集光は散った点にしかならない。",
      figs=[dict(f='eq_photon.png',t='フォトンマッピング',c=f"放出 {p['emitted']/1e6:.0f} 百万。集光の誤差 {pc(p['rmse'])}"),dict(f='eq_brute.png',t='総当たりの経路追跡',c=f"1画素 {b['spp']} 本。集光の誤差 {pc(b['rmse'])}"),dict(f='eq_nee.png',t='フォトン無し',c='水ごしの太陽を落とした、ふつうの経路追跡。')]))
c=J('count')
if c: S.append(dict(title='フォトンの数',text='放つ数を4倍ずつ増やし、別の乱数で作った5億本の基準画と比べた。誤差は集光の層だけ、画素ごとの二乗平均を明るさの平均で割った値。',n=4,figs=[dict(f=f"n{r['M']}.png",t=f"{r['M']} 百万",c=f"誤差 {pc(r['rmse'])}（8画素平均で {pc(r['rmse8'])}）") for r in c]))
c=J('radius')
if c: S.append(dict(title='集める半径',text='同じ1600万本で、密度推定の半径だけを変えた。狭いと粒が立ち、広いと縁の虹と細い筋が溶ける。採用は1倍。',n=4,figs=[dict(f=f"r{r['k'] if r['k']!=1 else 1}.png",t=f"半径 {r['k']} 倍"+('（採用）' if r['k']==1 else ''),c=f"誤差 {pc(r['rmse'])}（8画素平均で {pc(r['rmse8'])}）") for r in c]))
c=J('check')
if c: S.append(dict(title='明るさの検算',text='小さな場面で太陽を大きくし、総当たりでも収束する条件で突き合わせた。左がフォトン、右が総当たり。水面の太陽は半径 2°、ガラス球は 5°。',n=2,figs=[dict(f=f'{k}.png',t={'test_ball2':'ガラス球','test_water':'波の水面'}[k],c=v.split('\n')[0].replace('photon/brute (RGB):','フォトン÷総当たり（赤緑青）')) for k,v in c.items()]))
json.dump(S,open(X+'/sections.json','w'),ensure_ascii=False,indent=1); print('節',len(S))
