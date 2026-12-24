#!/usr/bin/env python
"""納品8画角を render/final.json の設定で順に本番描画し、現像して shots/ へ出す。途中保存つきなので、止めても同じコマンドで続きから始まる。
 render/final.py [--only 01_full,...] [--deadline 2026-12-24T03:00Z] [--round 0.5]   --round: 各画角を目標 spp の何割ずつ回すか(締切に強い)"""
import argparse,os,sys,json,subprocess,time,datetime as D,numpy as np
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));PY=sys.executable;ap=argparse.ArgumentParser();A=ap.add_argument
A('--only',default='');A('--deadline',default='');A('--round',type=float,default=.5);A('--nodev',action='store_true');A('--upto',type=float,default=1.,help='目標 spp の何割まで描いたら止めるか(先に全画角の下見を出す用)');a=ap.parse_args();S=json.load(open(R+'/render/final.json'))
if a.only: S=[next(s for s in S if s['name']==n) for n in a.only.split(',')]   # 書いた順に描く
end=D.datetime.fromisoformat(a.deadline.replace('Z','+00:00')).timestamp() if a.deadline else 1e18;T={}
def spp(n):
    f=f'{R}/cache/shot_{n}.npz';return int(np.load(f)['spp']) if os.path.exists(f) else 0
f=a.round
while f<a.upto+a.round-1e-6:
    for s in S:
        tgt=int(np.ceil(s['spp']*min(f,a.upto)/8)*8);left=end-time.time()
        if spp(s['name'])>=tgt: continue
        if left<240: print('締切が近いので打ち切り',s['name']);continue
        c=[PY,'-W','ignore','-u','render/shoot.py','--shot',s['shot'],'--name',s['name'],'--res',s['res'],'--spp',str(tgt),'--depth',str(s.get('depth',7)),'--chunk',str(s.get('chunk',8)),'--budget',str(min(left-120,s.get('budget',7200)))]
        for k in('hide','air','extra','disp','clamp','lanes'):
            if s.get(k): c+=['--'+k,str(s[k])]
        t=time.time()
        for n in range(5):   # メモリ不足などで落ちたら途中保存から続ける
            c[c.index('--budget')+1]=str(max(60,min(end-time.time()-120,s.get('budget',7200))));rc=subprocess.run(c,cwd=R).returncode
            if rc==0: break   # 完了、または時間切れで自分から中断
            print(f"!! {s['name']} 終了符号 {rc}、{spp(s['name'])}/{tgt}spp から再開 ({n+1}回目)",flush=True);time.sleep(20)
        T[s['name']]=T.get(s['name'],0)+time.time()-t;json.dump(T,open(R+f'/docs/final_time_{os.getpid()}.json','w'),indent=1)
        if not a.nodev: subprocess.run([PY,'render/develop.py',s['name']]+s.get('dev','').split(),cwd=R)
    f+=a.round
print('完了',{s['name']:spp(s['name']) for s in S},T)
