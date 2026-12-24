import sys
from PIL import Image
orig=dict(full='01_full',princess='02_princess',portrait='03_portrait',hands='04_hands',falls='05_falls',pool='06_pool',leap='07_leap',eyes='08_eyes')
S=sys.argv[4]; D=sys.argv[1]; out=sys.argv[2]
rows=[]
for n in sys.argv[3].split(','):
    a=Image.open(S+'/shots/%s.png'%orig[n]).convert('RGB'); b=Image.open(D+'/'+n+'.png').convert('RGB')
    H=500; a=a.resize((int(a.width*H/a.height),H))
    w=min(b.width,int(b.height*a.width/a.height)); b=b.crop(((b.width-w)//2,0,(b.width+w)//2,b.height)).resize((a.width,H))
    c=Image.new('RGB',(a.width*2+8,H),(255,255,255)); c.paste(a,(0,0)); c.paste(b,(a.width+8,0)); c.save(out+'/'+n+'.jpg',quality=86); rows.append(c)
