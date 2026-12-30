"""dist/ を組み立てる：img/＝最初に映す JPG と実験の図（WebP）、full/＝劣化なしの原画（WebP、あり・無し。拡大した時だけ読む）、index.html に数値を流し込む"""
import sys,os,json,html; from PIL import Image,ImageDraw,ImageFont
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); O=sys.argv[1] if len(sys.argv)>1 else R+'/work/out'; X=R+'/work/exp'; D=R+'/dist'; os.makedirs(D+'/img',exist_ok=True); os.makedirs(D+'/full',exist_ok=True)
SH=[('wide','全景','午後の日差しが水面を抜け、泉の底に光の網を張る。左の噴水は無垢のガラス、手前の縁石には切子の鉢・水晶の卵・薔薇水の杯・花器。'),
('lady','水辺の姫','左の人差し指が水面に触れ、そこから広がる輪が底に同心の光を描く。裾の先は水に沈み、金糸は一本ずつ立体。'),
('floor','泉の底','光の網、指先の輪、落ちてくる噴水の影と集光が一枚に重なる。明るい筋の縁には、波長ごとの屈折の差が虹として出る。'),
('vessel','ガラスの器','左から花器の水玉、切子の鉢の放射模様、水晶の卵の多面の光、杯の薔薇色の光。'),
('face','姫の顔','虹彩は角膜を通ったフォトンが照らし、瞳には水面のきらめきが映る。顔では集光は主役ではなく、あり・無しの差は小さい。'),
('bust','姫の半身','髪は約 4.6 万本、袖と裾は布の力学で落とした折り目。'),
('fount','ガラスの噴水','鉢の水とガラスを何度も抜けた光が、下の水面と底へ散る。'),
('hand','指先の輪','指が作る波の輪が、一つ一つ細いレンズになって底に光を集める。裾の先は水に沈み、金糸にも集光が落ちる。')]
data=[]; FULL=os.environ.get('FULL','1')=='1'
def jpg(a,b,q=93,w=None):
    im=Image.open(a).convert('RGB')
    if w: im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
    im.save(b,quality=q,subsampling=0 if q>90 else 2,optimize=True); return im.size
def full(a,b):
    im=Image.open(a).convert('RGB'); im.save(b,lossless=True,quality=75,method=4); assert im.tobytes()==Image.open(b).convert('RGB').tobytes(),b; return os.path.getsize(b)
def pair(k,n): # あり・無しを一枚に並べた比較画像（同じ場面・同じカメラ・同じ乱数）
    a,b=(Image.open(f'{O}/{k}{e}.png').convert('RGB') for e in ('','_off')); w=1400; h=round(a.height*w/a.width); im=Image.new('RGB',(w*2+12,h+64),(16,32,42)); d=ImageDraw.Draw(im); F=os.environ.get('FONT','/usr/share/fonts/opentype/ipafont-gothic/ipag.ttf')
    try: f=ImageFont.truetype(F,28)
    except OSError: f=None
    for x,i,t,e in ((0,a,f'{n}　フォトンあり','photon mapping'),(w+12,b,f'{n}　フォトン無し','without photons')): im.paste(i.resize((w,h),Image.LANCZOS),(x,64)); d.text((x+18,16),t if f else e,fill=(240,228,206),font=f)
    os.makedirs(D+'/compare',exist_ok=True); im.save(f'{D}/compare/{k}.jpg',quality=90,subsampling=0)
for k,n,c in SH:
    if not os.path.exists(f'{O}/{k}.png'): continue
    w,h=jpg(f'{O}/{k}.png',f'{D}/img/{k}.jpg'); jpg(f'{O}/{k}_off.png',f'{D}/img/{k}_off.jpg')
    if FULL: pair(k,n)
    if os.path.exists(f'{O}/{k}_c.png'): jpg(f'{O}/{k}_c.png',f'{D}/img/{k}_c.jpg')
    jpg(f'{O}/{k}.png',f'{D}/img/{k}_s.jpg',84,224); i=json.load(open(f'{O}/{k}_info.json')); g=dict(on=full(f'{O}/{k}.png',f'{D}/full/{k}.webp'),off=full(f'{O}/{k}_off.png',f'{D}/full/{k}_off.webp')) if FULL else {}; data.append(dict(id=k,org=g,name=n,cap=c,w=w,h=h,num=f"{w}×{h}　1画素 {i['spp']} 本　放ったフォトン {i['photons_emitted']/1e8:.2f} 億本　記録 {i['photons_stored']/1e8:.2f} 億件　放出 {i['t_photon']/60:.1f} 分　描画 {i['t_render']/60:.1f} 分"))
sec=''
if os.path.exists(X+'/sections.json'):
    for s in json.load(open(X+'/sections.json')):
        sec+=f"<section><h2>{html.escape(s['title'])}</h2><p>{html.escape(s['text'])}</p>"
        if s.get('figs'):
            sec+=f"<div class=\"row\" style=\"--n:{s.get('n',len(s['figs']))}\">"
            for f in s['figs']: full(f"{X}/{f['f']}",f"{D}/img/x_{f['f'][:-4]}.webp"); w,h=Image.open(f"{X}/{f['f']}").size; sec+=f"<figure><img data-src=\"img/x_{f['f'][:-4]}.webp\" width=\"{w}\" height=\"{h}\" alt=\"{html.escape(f['t'])}\"><figcaption><b>{html.escape(f['t'])}</b>{html.escape(f.get('c',''))}</figcaption></figure>"
            sec+='</div>'
        if s.get('table'): t=s['table']; sec+='<div class="tw"><table><tr>'+''.join(f'<th>{html.escape(x)}</th>' for x in t[0])+'</tr>'+''.join('<tr>'+''.join(f'<td>{html.escape(x)}</td>' for x in r)+'</tr>' for r in t[1:])+'</table></div>'
        sec+='</section>'
p=open(R+'/viewer/index.html').read().replace('/*DATA*/[]',json.dumps(data,ensure_ascii=False)).replace('<!--SECTIONS-->',sec); open(D+'/index.html','w').write(p); print('dist',len(data),'枚')
