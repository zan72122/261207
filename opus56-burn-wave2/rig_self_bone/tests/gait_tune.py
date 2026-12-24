"""歩行の数値の当たりを付ける：着地・直後・片足立ちのひざの曲がり（Tポーズとの差、度）と、脚が届かない量"""
import sys; sys.path.insert(0,'src'); import anim, numpy as np; from anim import *
def run():
    o=[]; ov=0
    for f in range(37):
        t=f/30; p,_=walk(t); 
        import builtins
        R=p.R['shin_L']; o.append(np.degrees(np.arccos(np.clip((np.trace(R)-1)/2,-1,1))))
        G,X=fkp(p); q=(f/36)%1; A,ph,toe=foot_path(q); ov=max(ov,abs(X[IX['foot_L']][1]-A[1])*1000)
    return np.array(o),ov
for half in(.150,.158,.166):
    for drop in(-.004,-.007,-.010):
        for bob in(.007,.009): 
            WK.update(half=half,drop=drop,bob=bob); o,ov=run(); print(half,drop,bob,'着地',o[0].round(),'直後の最大',o[1:9].max().round(),'片足立ちの最小',o[8:16].min().round(),'蹴り出し',o[21].round(),'運ぶ途中の最大',o.max().round(),'届かない mm',round(ov,1))
