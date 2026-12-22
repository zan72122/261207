# 使い方: python3 collect.py <検証の出力フォルダ>  代表画面と検証JSONを shots/ と checks/ に集める
import sys, os, glob, shutil
from PIL import Image
src=sys.argv[1]; root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.makedirs(root+'/shots',exist_ok=True); os.makedirs(root+'/checks',exist_ok=True)
for j in sorted(glob.glob(src+'/*.json')):
    g=os.path.basename(j)[:-5]; shutil.copy(j,f'{root}/checks/{g}.json')
    W=Image.new('RGB',(1366,1024),(60,50,80))
    for i,n in enumerate(['1366-1-start','1366-3-tap','1366-6-play','1366-7-monkey']):
        im=Image.open(f'{src}/{g}-{n}.png').convert('RGB').resize((683,512)); W.paste(im,((i%2)*683,(i//2)*512))
    W.save(f'{root}/shots/{g}.jpg',quality=85); print(g)
