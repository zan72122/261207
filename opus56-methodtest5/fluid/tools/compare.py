"""compare.py shotsDir outDir : lays out the same-camera pictures (stand-in water / computed water / the particles themselves) with captions"""
import sys,json,os; from PIL import Image,ImageDraw,ImageFont
s,o=sys.argv[1:3]; os.makedirs(o,exist_ok=True); F=os.popen('fc-match -f "%{file}" "sans:lang=ja"').read(); f=lambda k:ImageFont.truetype(F,k); w=json.load(open('dist/data/water.json')); t=json.load(open('dist/data/tracks.json'))
C=[('fake','代用：動く模様を貼った板（計算なし）'),('sph',f"粒子計算：{t['total_particles']:,} 個の粒子から作った水面"),('particles',f"計算に使った粒子そのもの（{t['shown_per_frame']:,} 個を抜き出して表示）")]
def sheet(view,times,out,cols=C,width=900):
    ims=[[Image.open(f'{s}/{view}_{k}_{i}.png').convert('RGB') for k,_ in cols] for i in range(len(times))]; W0,H0=ims[0][0].size; h=int(H0*width/W0); cap=44; g=6; S=Image.new('RGB',(len(cols)*(width+g)-g,cap+len(times)*(h+g)-g),(24,30,32)); d=ImageDraw.Draw(S)
    for j,(k,n) in enumerate(cols):
        d.text((j*(width+g)+12,9),n,font=f(22),fill=(236,240,232))
        for i,tt in enumerate(times):
            S.paste(ims[i][j].resize((width,h),Image.LANCZOS),(j*(width+g),cap+i*(h+g)))
            if len(times)>1: d.text((j*(width+g)+12,cap+i*(h+g)+8),f'{tt:.2f} 秒',font=f(20),fill=(255,255,255),stroke_width=2,stroke_fill=(20,30,30))
    S.save(f'{o}/{out}',quality=90); print(out,S.size)
plan=json.load(open(s+'/plan.json'))
for view,p in plan.items(): sheet(view,p['times'],p['out'],[c for c in C if c[0] in p['kinds']],p.get('width',900))
