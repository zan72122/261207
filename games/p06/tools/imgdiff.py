# 比較画像の差。全部品(merged)を正解とみなし、平均絶対差・SSIM・目立つ差の画素の割合を出す
import sys,json,os; import numpy as np; from PIL import Image; from skimage.metrics import structural_similarity as ssim
D=os.path.join(os.path.dirname(__file__),'../bench/'); V=['plaza','west','east']; out={}
L=lambda m,v:np.asarray(Image.open(D+f'{m}_{v}.png').convert('RGB')).astype(float)/255
for m in sys.argv[1:]:
    r=[]
    for v in V:
        a,b=L('merged',v),L(m,v); d=np.abs(a-b).max(2); r.append([round(float(np.abs(a-b).mean()*255),2),round(float(ssim(a,b,channel_axis=2,data_range=1)),4),round(float((d>24/255).mean()*100),2)])
    out[m]=dict(zip(V,r)); print(m,out[m])
json.dump(out,open(D+'imgdiff.json','w'))
