# python3 tools/measure/compare.py 原作=_tmp/base2 A=_tmp/prop_final/A … ：log.json の数値と画素から、場面ごとの差を表にする
import json,sys,os,numpy as np
from PIL import Image
S=['s02','s03','s04','s05','s06','s07','s08','s10'];R=[a.split('=') for a in sys.argv[1:]]
def im(p):return np.asarray(Image.open(p).convert('RGB').resize((512,384) if '/s10/' not in p else (195,422))).astype(float)
for s in S:
    print('##',s);print('| 版 | 操作後の反応の遅れ(秒) | 落下中の粒 最大 | 空の変化画素% 最大 | 街の変化画素% 終わり | 濡れ/雪/花/星/緑 の増分 | 触った雲の数の変化 | 増築 | errors |');print('|---|---|---|---|---|---|---|---|---|')
    for n,d in R:
        p=f'{d}/{s}'
        if not os.path.exists(p+'/log.json'):print('|',n,'| - |');continue
        L=json.load(open(p+'/log.json'));q=L['series'];m=L['marks'][0]
        i0=next(i for i,x in enumerate(q) if x['t']>=m['t']-1e-6);b=q[max(0,i0)];af=q[i0+1:]
        hit=next((x['t']-m['t'] for x in af if (x['fall'] or 0)>=(b['fall'] or 0)+20),None)
        f0=im(f"{p}/frames/f{max(0,m['f']-1):04d}.jpg");h=f0.shape[0];sky=[];gr=0
        N=L['frames']
        for k in range(m['f'],N,2):
            g=np.abs(im(f"{p}/frames/f{k:04d}.jpg")-f0).max(2)>28;sky.append(g[:int(h*.45)].mean()*100)
        for k in range(max(m['f'],N-3),N):gr=max(gr,(np.abs(im(f"{p}/frames/f{k:04d}.jpg")-f0).max(2)>28)[int(h*.45):].mean()*100)
        e=q[-1];dl=lambda k:None if e.get(k) is None or b.get(k) is None else round(e[k]-b[k])
        print('|',n,'|',None if hit is None else round(hit,2),'|',max((x['fall'] or 0) for x in af),'|',round(max(sky),1),'|',round(gr,1),'|','/'.join(str(dl(k)) for k in['wet','snow','bloom','star','green']),'|',e['n']-b['n'],'|',e['up']-b['up'],'|',len(L['errors']),'|')
