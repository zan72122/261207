"""npz/json を 1つのバイナリ(deflate)に詰め、画像は 1 枚ずつ WebP で置く。 pack.py <outdir> <assets/>
 shapes.bin … geo: 量子化した頂点属性 / json: そのまま    <名前>.webp … 画像"""
import sys,os,json,zlib,io,glob,numpy as np
from PIL import Image
D,DEST=sys.argv[1],sys.argv[2]
blobs=[];head={'geo':{},'img':{},'json':{}};off=0
def put(a):
    global off
    b=a if isinstance(a,bytes) else np.ascontiguousarray(a).tobytes(); pad=(-len(b))%4; o=off; blobs.append(b+b'\0'*pad); off+=len(b)+pad; return [o,len(b)]
def img(name,b): open(f'{DEST}/{name}.webp','wb').write(b); head['img'][name]=len(b)
def webp(im,q=88,lossless=False):
    f=io.BytesIO(); Image.fromarray(im).save(f,'WEBP',quality=q,method=6,lossless=lossless); return f.getvalue()
def geo(name,z,extra=()):
    v=z['v'];lo=v.min(0);hi=v.max(0);s=float((hi-lo).max())/65535
    g={'o':[float(x) for x in lo],'s':s,'n':len(v),'a':{}}
    g['a']['position']=put(np.round((v-lo)/s).astype(np.uint16))
    g['a']['normal']=put(np.round(np.clip(z['n'],-1,1)*127).astype(np.int8))
    if 'uv' in z: g['a']['uv']=put(np.round(np.clip(z['uv'],0,1)*65535).astype(np.uint16))
    if 'uv1' in z: g['a']['uv1']=put(np.round(np.clip(z['uv1'],0,1)*65535).astype(np.uint16))
    if 'ao' in z: g['a']['ao']=put(np.round(np.clip(z['ao'],0,1)*255).astype(np.uint8))
    for k in('col','extra','si','sw'):
        if k in z: g['a'][k]=put(z[k].astype(np.uint8))
    i=z['i'].astype(np.uint32).reshape(-1); g['i']=put(i.astype(np.uint16) if len(v)<65536 else i); g['i32']=len(v)>=65536; g['ni']=len(i)
    head['geo'][name]=g
# --- fruits：色・法線・ざらつき（4x3 マス）
names='apple orange peach pear cherry lemon grape banana strawberry pineapple watermelon melon'.split()
C=512; col=np.zeros((C*3,C*4,3),np.uint8); nm=col.copy(); rg=np.zeros((C*3,C*4),np.uint8)
for k,n in enumerate(names):
    z=dict(np.load(f'{D}/fruits/{n}.npz')); cx,cy=k%4,k//4; at=(slice(cy*C,cy*C+C),slice(cx*C,cx*C+C)); col[at]=z['mk']; nm[at]=z['nm']; rg[at]=z['rg'][...,0]; z['uv']=(z['uv']+np.array([cx,cy]))/np.array([4,3]); geo('fruit_'+n,z)
img('fruit_c',webp(col,90)); img('fruit_n',webp(nm,86)); img('fruit_r',webp(np.array(Image.fromarray(rg).resize((1024,768),Image.BOX).convert('RGB')),80))
# --- animals (4x4 cells of 512)
an=[os.path.basename(f)[:-4] for f in sorted(glob.glob(f'{D}/animals/*.npz'))]
if an:
    C=512; mk=np.zeros((C*4,C*4,3),np.uint8); meta={}
    for k,n in enumerate(an):
        z=dict(np.load(f'{D}/animals/{n}.npz')); cx,cy=k%4,k//4; mk[cy*C:cy*C+C,cx*C:cx*C+C]=z['mk']; z['uv']=(z['uv']+np.array([cx,cy]))/4; meta[n]=json.loads(str(z['meta'])); geo('animal_'+n,z)
    img('animal_m',webp(mk,90)); head['json']['animals']=meta
for f in sorted(glob.glob(f'{D}/geo/*.npz')): geo(os.path.basename(f)[:-4],dict(np.load(f)))
for f in sorted(glob.glob(f'{D}/img/*')): img(os.path.basename(f).rsplit('.',1)[0],open(f,'rb').read())
for f in sorted(glob.glob(f'{D}/json/*.json')): head['json'][os.path.basename(f)[:-5]]=json.load(open(f))
h=json.dumps(head,separators=(',',':')).encode(); h+=b' '*((-len(h))%4)
raw=np.uint32(len(h)).tobytes()+h+b''.join(blobs); c=zlib.compressobj(9,zlib.DEFLATED,-15); z=c.compress(raw)+c.flush()
open(DEST+'/shapes.bin','wb').write(z); print('raw',len(raw),'deflated',len(z),'images',sum(head['img'].values()),head['img'])
