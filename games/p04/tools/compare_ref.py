#!/usr/bin/env python3
"""パストレースの参照画と実行時の絵を並べる。同じ露出・同じ階調曲線を通し、16画素角の平均の明るさで相関と差を出す"""
import numpy as np, sys; from PIL import Image, ImageDraw
S='/tmp/claude-0/s/536156171213/scratchpad/'; W=S+'work/'; LC=np.array([1.9,1.02,.38])
def tone(c,e):
    c=c*e*1.18; A=np.array([[.59719,.35458,.04823],[.07600,.90834,.01566],[.02840,.13383,.83777]]); B=np.array([[1.60475,-.53108,-.07367],[-.10208,1.10813,-.00605],[-.00327,-.07276,1.07602]]); c=c@A.T; c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081); c=c@B.T; l=(c@[.2126,.7152,.0722])[...,None]; c=l+(c-l)*1.06; return np.clip(c,0,1)**(1/2.2)
out=[]
for nm,ref,wh,e,night in(('ra','pl',(720,504),.9,0),('rb','pl',(720,504),2.7,1),('rc','in',(360,252),8.2*2.6,0),('rd','in',(360,252),2.6,1)):
    a=np.fromfile(W+f'ref_{ref}.f32',np.float32).reshape(wh[1],wh[0],9); c=a[...,3:6]+a[...,6:7]*LC if night else a[...,:3]; c=np.minimum(c,20); r=Image.fromarray((tone(c,e)*255).astype(np.uint8)).resize((720,504),Image.LANCZOS); g=Image.open(S+f's/{nm}.jpg').convert('RGB').resize((720,504),Image.LANCZOS); out.append((r,g))
    L=lambda i:((np.asarray(i)/255.)**2.2@[.2126,.7152,.0722])[:496,:].reshape(31,16,45,16).mean((1,3)); x,y=L(r),L(g); k=(x>.004)&(x<.8); print(nm,'相関(log)',round(float(np.corrcoef(np.log(x[k]+.004),np.log(y[k]+.004))[0,1]),3),'明るさの比 中央',round(float(np.median((y[k]+.004)/(x[k]+.004))),2),'使った枡',int(k.sum()))
im=Image.new('RGB',(1446,4*507),(255,255,255))
for i,(r,g) in enumerate(out): im.paste(r,(0,i*507)); im.paste(g,(726,i*507))
im.save(sys.argv[1],quality=88)
