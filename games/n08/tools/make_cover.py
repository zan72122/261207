"""shoot_cover.cjs が撮った絵を assets/cover.webp と assets/loading.webp にする。 make_cover.py <作業フォルダ> <assets>"""
import sys,numpy as np
from PIL import Image
S,D=sys.argv[1]+'/',sys.argv[2]+'/'
b,w=[np.array(Image.open(S+f'load_{k}.png').convert('RGB')).astype(float) for k in 'bw']; a=np.clip(1-(w-b).mean(-1)/255,0,1); c=np.clip(b/np.maximum(a,.02)[...,None],0,255) # 黒地と白地の差から透明度を出す
Image.fromarray(np.dstack([c,a*255]).astype(np.uint8)).save(D+'loading.webp',quality=86,method=6); Image.open(S+'cover.png').convert('RGB').save(D+'cover.webp',quality=74,method=6)
