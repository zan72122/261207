"""比較画像を作る：同じカメラの絵を並べ、条件と実測値を日本語で添える"""
import json,sys;from PIL import Image,ImageDraw,ImageFont
f=lambda s:ImageFont.truetype('/usr/share/fonts/opentype/ipafont-gothic/ipag.ttf',s)
def sheet(out,items,cols,tw=960,th=540,cap=86):
    r=(len(items)+cols-1)//cols;W=Image.new('RGB',(cols*tw+(cols+1)*14,r*(th+cap)+14),(238,233,226));d=ImageDraw.Draw(W)
    for i,(p,t,s) in enumerate(items):
        x=14+(i%cols)*(tw+14);y=14+(i//cols)*(th+cap);W.paste(Image.open(p).convert('RGB').resize((tw,th),Image.LANCZOS),(x,y));d.text((x+4,y+th+8),t,font=f(26),fill=(52,42,66));d.text((x+4,y+th+42),s,font=f(20),fill=(96,84,108))
    W.save(out,quality=92)
if __name__=='__main__':# 数の意味：隣とのずれ＝近い 7 羽との進む向きの差（度）。小さいほど周りとそろう。群れ全体の向きは輪を描くと打ち消し合うので使わない
    from math import acos,degrees
    R=json.load(open('pdca/rules.json'));N=dict(all='全部のルール',nosep='分離なし',noali='整列なし',nocoh='結合なし',basic='基本の三つだけ（追加ルールなし）',none='基本の三つなし（追加ルールだけ）')
    st=lambda r:f"最近接 {r['nnd']:.2f} m　0.4 m 未満 {r['tooClose']*100:.0f}%　隣との向きのずれ {degrees(acos(min(1,r['localAlign']))):.1f}°　広がり {r['spread']:.0f} m　群れの数 {r['groups']:.0f}"
    sheet('shots/compare_rules.jpg',[(f'work/rules/{k}.jpg',N[k],st(R[k])) for k in N],2)
