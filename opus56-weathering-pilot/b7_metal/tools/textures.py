# 焼いた3枚組の点検: 写しの保存（WebP）、画像で配った場合の容量、純白・純黒・無彩色の画素数、各画素の色
import os,json,numpy as np;from PIL import Image,features
Image.MAX_IMAGE_PIXELS=None;os.makedirs('textures',exist_ok=True);out=[]
def say(*a):
    s=' '.join(map(str,a));print(s);out.append(s)
say('焼いた3枚組（実測）');tot={}
fm=[('AVIF',dict(quality=60)),('WEBP',dict(quality=80))] if features.check('avif') else [('WEBP',dict(quality=80))]
for n in ['albedo','normal','roughness']:
    im=Image.open(f'work/tex/{n}.png').convert('RGB');im=im.convert('L') if n=='roughness' else im;im.save(f'textures/{n}.webp',quality=80,method=4);s=[]
    for f,o in fm:
        p=f'work/tex/{n}.{f.lower()}';im.save(p,f,**o);z=os.path.getsize(p);tot[f]=tot.get(f,0)+z;s.append(f'{f} {z}')
    say(n,im.size,'PNG',os.path.getsize(f'work/tex/{n}.png'),*s)
say('画像で配った場合の合計:',*[f'{k} {v} バイト（base64 で {-(-v//3)*4}）' for k,v in tot.items()])
a=np.asarray(Image.open('work/tex/albedo.png').convert('RGB')).reshape(-1,3).astype(int);bg=np.array([np.bincount(a[:,i]).argmax() for i in range(3)]);m=(abs(a-bg).max(1)>1);c=a[m];mx,mn=c.max(1),c.min(1)
say(f'albedo の使用画素 {m.sum()}（全体の{m.mean()*100:.1f}%） 純白 {(mn==255).sum()} 純黒 {(mx==0).sum()} R=G=B の画素 {(mx==mn).sum()}（{(mx==mn).mean()*100:.4f}%）')
open('data/textures.txt','w').write('\n'.join(out)+'\n')
