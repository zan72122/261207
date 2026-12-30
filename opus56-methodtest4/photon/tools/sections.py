"""work/exp の実測を、ビューワーの節（図・表・文）へ直す"""
import sys,os,json; H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H); from experiments import X,J; from PIL import Image; import numpy as np; from post import unlab
S=[]; pc=lambda v:f'{v*100:.1f}%' if v is not None else '—'
def cut(a,b,box=None,s=1):
    im=Image.open(f'{X}/{a}').convert('RGB'); im=im.crop(box) if box else im; im=im.resize((int(im.width*s),int(im.height*s)),Image.LANCZOS) if s!=1 else im; im.save(f'{X}/{b}'); return b
def tint(a,b): # 検算の図は白黒の強さなので、暗い青紫から温かい淡色への帯に置き換える（純黒・灰を使わない）
    y=np.asarray(Image.open(f'{X}/{a}').convert('L'))/255.; L=.20+.74*y; h=np.deg2rad(285+(80+360-285)*np.clip(y*1.6,0,1)); c=.045+.02*np.sin(np.pi*y); m=np.clip(unlab(np.stack([L,c*np.cos(h),c*np.sin(h)],-1)),.002,.98)
    Image.fromarray((np.where(m<=.0031308,12.92*m,1.055*m**(1/2.4)-.055)*255+.5).astype(np.uint8)).save(f'{X}/{b}'); return b
q=J('equal')
if q:
    p,b,n=q['eq_photon'],q['eq_brute'],q['eq_nee']
    S.append(dict(title='同じ時間で比べる',text=f"同じカメラ・同じ計算機で、どれも約 {round(p['sec'],-1):.0f} 秒ずつ描いた生の画（粒均しなし）。総当たりの経路追跡は、水を抜けた線が視半径 0.27° の太陽に偶然当たるのを待つため、集光は散った点にしかならない。誤差は、別の乱数で作った5億本の基準画と集光の層を比べた、画素ごとの差の二乗平均の平方根を、平均の明るさで割った値。",
      figs=[dict(f='eq_photon.png',t='フォトンマッピング',c=f"放ったフォトンは {p['emitted']/1e4:.0f} 万本。集光の誤差 {pc(p['rmse'])}"),dict(f='eq_brute.png',t='総当たりの経路追跡',c=f"1画素 {b['spp']} 本。集光の誤差は平均の明るさの {b['rmse']:.0f} 倍"),dict(f='eq_nee.png',t='フォトン無し',c='水ごしの太陽を落とした、ふつうの経路追跡。')]))
c=J('count')
if c: S.append(dict(title='フォトンの数',text='放つ数を4倍ずつ増やした生の画（粒均しなし）。数を64倍にすると誤差は約4分の1になる。納品画は1枚に1億2千万〜2億9千万本を使った。',n=2,figs=[dict(f=f"n{r['M']}.png",t=f"{r['M']}00 万本",c=f"誤差 {pc(r['rmse'])}（8×8画素の平均で {pc(r['rmse8'])}）") for r in c]))
c=J('radius')
if c: S.append(dict(title='集める半径',text='同じ1600万本で、密度推定の半径だけを変えた。狭いと粒が立ち、広いと縁の虹と細い筋が溶ける。採用は1倍（泉の底で1巡目の中央値 1.9 mm）。',n=2,figs=[dict(f=f"r{r['k'] if r['k']!=1 else 1}.png",t=f"半径 {r['k']} 倍"+('（採用）' if r['k']==1 else ''),c=f"誤差 {pc(r['rmse'])}（8×8画素の平均で {pc(r['rmse8'])}）") for r in c]))
c=J('check')
if c: S.append(dict(title='明るさの検算',text='小さな場面で太陽を大きくし、総当たりの線でも太陽に当たる条件にして、集光の総量を突き合わせた。それぞれ左がフォトン、右が総当たり。太陽の半径は水面で 2°、ガラス球で 5°。色は強さを表す帯。',n=2,figs=[dict(f=tint(f'{k}.png',f'{k}_t.png'),t={'test_ball2':'ガラス球','test_water':'波の水面'}[k],c='フォトン÷総当たり（赤・緑・青）＝'+' / '.join(f'{float(x):.4f}' for x in v.split('[')[1].split(']')[0].split())) for k,v in c.items()]))
json.dump(S,open(X+'/sections.json','w'),ensure_ascii=False,indent=1); print('節',len(S))
