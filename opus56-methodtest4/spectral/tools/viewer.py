#!/usr/bin/env python3
"""dist/ のビューワー(静的 HTML)を作る。 viewer.py --src out/final --out dist"""
import os,re,sys,json,html,argparse,shutil,numpy as np
from PIL import Image
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');os.chdir(R)
p=argparse.ArgumentParser();p.add_argument('--src',default='out/final');p.add_argument('--out',default='dist');a=p.parse_args()
J=json.load(open('shots.json'));os.makedirs(a.out+'/img',exist_ok=True);E=html.escape
def inc(n): t=open('src/spectral_data.inc').read();return np.array([float(x.rstrip('f')) for x in re.search(r'float %s\[SPD_N\]=\{([^}]*)\}'%n,t).group(1).split(',')])
def jpg(c,m,q=93):
    s=f'{a.src}/{c}_{m}.png';d=f'{a.out}/img/{c}_{m}.jpg'
    if os.path.exists(s): Image.open(s).convert('RGB').save(d,quality=q,subsampling=0,optimize=True)
    return os.path.exists(d)
have={(c,m):jpg(c,m) for c in J if c[0]!='_' for m in ('spec','rgb','nodisp')}
size=lambda c:Image.open(f'{a.out}/img/{c}_spec.jpg').size
CMP=[('main','部屋の全景','プリズムから姫の手のひらへ伸びる光に注目。スペクトル計算では一枚の虹の幕になり、RGB では赤・緑・青の三本の筋に割れる。壁の帯も三つに分かれる。髪や肌の色合いも少し変わる。髪の色素の吸収と蝋燭の光は波長に沿ってなだらかに変わる量で、三点だけで代表させると掛け算の答えがずれるため。'),
 ('wall','壁に落ちた分光帯','スペクトル計算では赤から紫まで切れ目のない帯になる。RGB の3波長だけを追うと、赤・緑・青の三つの四角が離れて落ちる。間の色(橙・黄・青緑)は、計算していない波長なので現れない。「分散なし」では白い四角が一つになる。上端の細い虹と下端の白い線は、プリズムの中で余分に反射して出てきた光(副像)で、実物のプリズムにも出る。左の紫の細い筋は、姫の指の間をすり抜けて壁まで届いた光。'),
 ('film','石けん膜の干渉縞','膜は上が薄く下が厚い。上から灰白→黄→赤紫→青と進み、厚くなるほど色が淡く、桃色と淡緑だけになって最後は白へ溶けるのが実物の順序(ニュートンの色順)。RGB 版は厚い所でも原色の縞が同じ濃さで繰り返される。'),
 ('dia','ダイヤモンドのファイア','面ごとの細い色のきらめきは、波長で少しずつ違う屈折角から生まれる。3波長でも色は出るので差は小さいが、きらめきの色が赤・緑・青とその重なりに限られる。「分散なし」に切り替えると、虹色のきらめきが消え、まわりの物や照明の色を映した反射だけが残る。'),
 ('prism','プリズムを出る光','出口付近はまだ各波長が重なって白く、離れるほど虹にほどける。壁へ向かう筋と姫の手へ向かう筋の二本が、奥行きをずらして重なっているため、この角度では虹の途中にもう一度青が見え、赤と黄はくすむ。この近さでは3波長でもそれらしく見える。差が開くのは先へ進んでからで、壁の比較に出る。「分散なし」では白い光が曲がるだけで、虹は生まれない。'),
 ('oil','水に浮く油膜','黒い皿の水面に張った油膜が、天窓とシャンデリアを映す。色は油と水の屈折率、膜厚の分布、見る角度だけで決まり、模様の色はどこにも塗っていない。膜が薄いので RGB 版との差は小さい。'),
 ('gems','宝石の盆','色石の色は吸収スペクトルと石の中を通った距離から出る。小粒のダイヤは分散だけで色づく。ルビーは 550 nm 付近を吸い、600 nm から先を通す。その変わり目を 611 nm の一点だけで代表させる RGB 版では、赤が沈んで赤紫に寄る。布の紺も、照明の色との掛け算を三点で済ませるために紫へずれる。'),
 ('bubble','シャボン玉','薄い球の表と裏の二面が、部屋の窓を映して干渉色に染める。RGB 版との差は小さく、窓の映り込みの色に出る。')]
def slider(c,t,d):
    w,h=size(c);opt=[('rgb','RGB 3波長'),('nodisp','分散なし(一般的な RGB)')];opt=[o for o in opt if have[(c,o[0])]]
    if not opt: return ''
    b=''.join(f'<button type="button" data-m="{m}" aria-pressed="{"true" if i==0 else "false"}">{n}</button>' for i,(m,n) in enumerate(opt)) if len(opt)>1 else ''
    return f'''<section class="cmp" id="cmp-{c}"><h3>{t}</h3><p>{d}</p><div class="ba" style="aspect-ratio:{w}/{h}" data-c="{c}"><img class="b" src="img/{c}_{opt[0][0]}.jpg" alt="{t}、{opt[0][1]}で描いた版" loading="lazy"><img class="s" src="img/{c}_spec.jpg" alt="{t}、スペクトル計算で描いた版" loading="lazy"><i class="bar"></i><span class="tag l">スペクトル</span><span class="tag r">{opt[0][1]}</span><input type="range" min="0" max="100" value="50" aria-label="{t}の比較位置"></div><div class="sw">{b}</div></section>'''
# ---- 図1: 反射率と RGB の3点 ----
L=np.arange(360,831.);S=slice(20,401,2);lam=L[S];n=inc('N_WATER')[S]
def refl(d): r=((1-n)/(1+n))**2;de=2*np.pi*n*d/lam;F=4*r/(1-r)**2;q=F*np.sin(de)**2;return q/(1+q)*100
def chart(series,x0,x1,y0,y1,xt,yt,xl,yl,unit,w=520,h=300,dots=None,desc=''):
    ml,mr,mt,mb=52,16,32,42;X=lambda v:ml+(v-x0)/(x1-x0)*(w-ml-mr);Y=lambda v:h-mb-(v-y0)/(y1-y0)*(h-mt-mb);o=[f'<svg viewBox="0 0 {w} {h}" role="img" aria-label="{E(desc)}">']
    for v in yt: o.append(f'<line class="g" x1="{ml}" x2="{w-mr}" y1="{Y(v):.1f}" y2="{Y(v):.1f}"/><text class="t" x="{ml-8}" y="{Y(v)+4:.1f}" text-anchor="end">{v:g}</text>')
    for v in xt: o.append(f'<text class="t" x="{X(v):.1f}" y="{h-mb+18}" text-anchor="middle">{v:g}</text>')
    o.append(f'<text class="t" x="{(ml+w-mr)/2}" y="{h-6}" text-anchor="middle">{xl}</text><text class="t" x="{ml-40}" y="{mt-16}" text-anchor="start">{yl}</text>')
    for x,y in series: o.append('<path class="ln" d="M'+'L'.join(f'{X(u):.1f},{Y(v):.1f}' for u,v in zip(x,y))+'"/>')
    if dots: o+= [f'<circle class="dt" cx="{X(u):.1f}" cy="{Y(v):.1f}" r="5"/>' for u,v in zip(*dots)]
    x,y=series[0];o.append(f'<line class="ch" y1="{mt}" y2="{h-mb}" x1="0" x2="0"/><circle class="hv" r="4.5"/></svg>');k=max(1,len(x)//200)
    dat=json.dumps({'x':[round(float(v),2) for v in x[::k]],'y':[round(float(v),3) for v in y[::k]],'m':[x0,x1,y0,y1,ml,mr,mt,mb,w,h],'u':unit},ensure_ascii=False)
    return f"<div class='viz' data-v='{dat}'>{''.join(o)}<div class='tip' hidden></div></div>"
rgbl=np.array([465.,549.,611.]);F1=''
for d,t in ((250,'薄い膜(250 nm)'),(1100,'厚い膜(1100 nm)')):
    y=refl(d);F1+=f'<figure><figcaption>{t}</figcaption>'+chart([(lam,y)],380,760,0,10,(400,500,600,700),(0,4,8),'波長 [nm]','反射率 [%]',['nm','%'],dots=(rgbl,np.interp(rgbl,lam,y)),desc=f'{t}の反射率。RGB版が見ているのは3点だけ')+'</figure>'
T1='<table><thead><tr><th>波長</th><th>250 nm の膜</th><th>1100 nm の膜</th></tr></thead><tbody>'+''.join(f'<tr><td>{int(v)} nm</td><td>{np.interp(v,lam,refl(250)):.2f} %</td><td>{np.interp(v,lam,refl(1100)):.2f} %</td></tr>' for v in (400,440,465,500,549,580,611,650,700,750))+'</tbody></table>'
ver=open('out/verify.txt').read() if os.path.exists('out/verify.txt') else (open(a.out+'/verify.txt').read() if os.path.exists(a.out+'/verify.txt') else '')
pt=[tuple(map(float,m)) for m in re.findall(r'^\s+(-?[\d.]+)\s+(\d{3})\s+(-?[\d.]+)\s+-?[\d.]+\s+[\d.]+$',ver,re.M)];F2=T2=''
if pt:
    open(a.out+'/verify.txt','w').write(ver);q=np.array(pt)
    F2='<figure class="wide"><figcaption>プリズムから1m先の壁での位置</figcaption>'+chart([(q[:,1],q[:,2])],430,650,-100,20,(440,480,520,560,600,640),(-100,-60,-20,20),'波長 [nm]','位置 [mm]',['nm','mm'],w=760,dots=(q[:,1],q[:,0]),desc='解析解の曲線と、レンダリング結果から読んだ点')+'</figure>'
    T2='<table><thead><tr><th>波長</th><th>解析解</th><th>描画結果</th></tr></thead><tbody>'+''.join(f'<tr><td>{int(l)} nm</td><td>{t:.2f} mm</td><td>{m:.2f} mm</td></tr>' for m,l,t in pt)+'</tbody></table>'
if os.path.exists('out/film_check.png'): Image.open('out/film_check.png').convert('RGB').save(a.out+'/img/film_check.png')
# ---- 実物の写真 ----
REF=[('prism_wall','wall','(0.28,0.22,0.62,0.85)','プリズムの虹と壁','Pittigrilli','CC BY-SA 4.0','https://commons.wikimedia.org/wiki/File:Light_spectrum_on_a_white_wall_caused_by_sunlight_going_through_prism_and_handmade_lampshade.jpg'),
 ('bubble_lamp','bubble','(0.2,0.12,0.8,0.88)','シャボン玉','Pksois23','CC BY-SA 4.0','https://commons.wikimedia.org/wiki/File:Thin_Film_Interference_Soap_Bubble.jpg'),
 ('brillanten','dia','(0.12,0.15,0.9,0.85)','ブリリアントカット','Mario Sarto','CC BY-SA 3.0','https://commons.wikimedia.org/wiki/File:Brillanten.jpg'),
 ('diesel','oil','(0.1,0.1,0.9,0.95)','油膜の虹','John (User:Guinnog)','CC BY-SA 2.5','https://commons.wikimedia.org/wiki/File:Dieselrainbow.jpg')]
rows=''
for rf,c,cr,t,au,li,u in REF:
    if not have.get((c,'spec')) or not os.path.exists(f'reference/{rf}.jpg'): continue
    i=Image.open(f'reference/{rf}.jpg').convert('RGB');i.thumbnail((900,900));i.save(f'{a.out}/img/ref_{rf}.jpg',quality=88);x=eval(cr);j=Image.open(f'{a.out}/img/{c}_spec.jpg');j=j.crop((int(x[0]*j.width),int(x[1]*j.height),int(x[2]*j.width),int(x[3]*j.height)));j.thumbnail((900,900));j.save(f'{a.out}/img/crop_{c}.jpg',quality=92,subsampling=0)
    rows+=f'<div class="ref"><figure><img src="img/ref_{rf}.jpg" alt="{t}の実物写真" loading="lazy"><figcaption>実物: {t}<small><a href="{u}">{au}</a> / {li}(縮小)</small></figcaption></figure><figure><img src="img/crop_{c}.jpg" alt="{t}に対応する本作の部分" loading="lazy"><figcaption>本作<small>レンダリング</small></figcaption></figure></div>'
CAP={'face':'肌はメラニンとヘモグロビンの吸収スペクトルから、髪はメラニン量から色を出している。','dress':'差し出した手が虹を受け、指の影が壁の帯の青紫側に落ちる。'}
gal=''.join(f'<a href="img/{c}_spec.jpg" class="g-{c}"><img src="img/{c}_spec.jpg" alt="{E(J[c]["title"])}" loading="lazy"><span>{E(J[c]["title"])}</span></a>' for c in ('face','dress','dia','gems','prism','wall','film','oil','bubble') if have.get((c,'spec')))
H=f'''<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>プリズムと宝石の小部屋とプリンセス — スペクトラルレンダリング</title><style>
:root{{color-scheme:dark;--bg:oklch(0.19 0.030 285);--panel:oklch(0.235 0.036 285);--line:oklch(0.37 0.040 285);--ink:oklch(0.94 0.014 80);--mut:oklch(0.77 0.026 80);--gold:oklch(0.82 0.095 82);--s1:#3987e5;--s2:#d95926;--m:"Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif;--g:"Hiragino Sans","Yu Gothic UI","Noto Sans JP",sans-serif}}
*{{box-sizing:border-box}}body{{margin:0;background:var(--bg);color:var(--ink);font:400 16px/1.85 var(--g)}}main{{max-width:1180px;margin:0 auto;padding:0 20px 96px}}img{{display:block;width:100%;height:auto}}a{{color:var(--gold)}}
header{{max-width:1500px;margin:0 auto}}h1{{font:600 clamp(1.7rem,4.4vw,2.9rem)/1.35 var(--m);margin:36px 0 10px;text-wrap:balance}}h2{{font:600 clamp(1.35rem,3vw,1.9rem)/1.45 var(--m);margin:88px 0 10px;text-wrap:balance}}h3{{font:600 1.18rem/1.5 var(--m);margin:0 0 4px;color:var(--gold)}}p{{max-width:44em;margin:0 0 16px;text-wrap:pretty}}.lead{{color:var(--mut)}}
.cmp{{margin:44px 0 0}}.ba{{position:relative;overflow:hidden;background:var(--panel);--x:50%}}.ba img{{position:absolute;inset:0;width:100%;height:100%}}.ba .s{{clip-path:inset(0 calc(100% - var(--x)) 0 0)}}.ba .bar{{position:absolute;top:0;bottom:0;left:var(--x);width:2px;margin-left:-1px;background:var(--ink)}}.ba .bar::after{{content:"";position:absolute;top:50%;left:50%;width:34px;height:34px;margin:-17px;border:2px solid var(--ink);border-radius:50%;background:oklch(0.19 0.03 285/.55)}}.ba input{{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:ew-resize;touch-action:pan-y}}.ba input:focus-visible~*,.ba:focus-within{{outline:2px solid var(--gold);outline-offset:3px}}
.tag{{position:absolute;bottom:12px;padding:3px 11px;background:oklch(0.19 0.03 285/.82);font-size:.8rem;pointer-events:none}}.tag.l{{left:12px}}.tag.r{{right:12px}}.sw{{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap}}.sw button{{font:inherit;font-size:.85rem;color:var(--ink);background:none;border:1px solid var(--line);padding:5px 14px;min-height:40px;cursor:pointer}}.sw button[aria-pressed=true]{{border-color:var(--gold);color:var(--gold)}}
.figs{{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,400px),1fr));gap:20px;margin-top:20px}}figure{{margin:0}}.figs figure{{background:var(--panel);padding:14px 14px 8px}}.figs figcaption{{font-size:.92rem;margin-bottom:6px}}.wide{{grid-column:1/-1}}.viz{{position:relative}}.viz svg{{display:block;width:100%;height:auto}}.g{{stroke:var(--line);stroke-width:1}}.t{{fill:var(--mut);font:12px var(--g)}}.ln{{fill:none;stroke:var(--s1);stroke-width:2;stroke-linejoin:round}}.dt{{fill:var(--s2);stroke:var(--panel);stroke-width:2}}.ch{{stroke:var(--mut);opacity:0}}.hv{{fill:var(--s1);stroke:var(--panel);stroke-width:2;opacity:0}}.viz.on .ch,.viz.on .hv{{opacity:1}}.tip{{position:absolute;top:8px;padding:4px 10px;background:var(--bg);border:1px solid var(--line);font-size:.82rem;pointer-events:none;white-space:nowrap;font-variant-numeric:tabular-nums}}
.key{{display:flex;gap:20px;flex-wrap:wrap;font-size:.86rem;color:var(--mut);margin-top:12px}}.key i{{display:inline-block;vertical-align:middle;margin-right:8px}}.key .a{{width:22px;height:2px;background:var(--s1)}}.key .b{{width:10px;height:10px;border-radius:50%;background:var(--s2)}}details{{margin-top:12px;font-size:.9rem}}summary{{cursor:pointer;color:var(--mut)}}.scroll{{overflow-x:auto}}table{{border-collapse:collapse;margin-top:10px;font-variant-numeric:tabular-nums}}th,td{{text-align:right;padding:4px 16px 4px 0;border-bottom:1px solid var(--line);font-weight:400}}th{{color:var(--mut)}}
.strips{{display:grid;grid-template-columns:auto 1fr;gap:3px 14px;align-items:center;font-size:.86rem;margin-top:16px}}.strips b{{font-weight:400;color:var(--mut)}}.strips div{{height:46px;background-size:100% auto}}
.ref{{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:22px;align-items:end}}.ref img{{height:clamp(180px,34vw,400px);object-fit:cover}}figcaption small{{display:block;color:var(--mut);font-size:.78rem}}
.gal{{columns:3 300px;column-gap:14px;margin-top:20px}}.gal a{{display:block;break-inside:avoid;margin-bottom:14px;color:var(--mut);text-decoration:none;font-size:.86rem}}.gal span{{display:block;padding-top:4px}}
@media(max-width:600px){{.tag{{font-size:.72rem;padding:2px 8px}}}}
</style></head><body><header><a href="img/main_spec.jpg"><img src="img/main_spec.jpg" alt="鎧戸の穴から入った日光がプリズムで虹にほどけ、姫の手のひらと壁の布に落ちている小部屋"></a></header><main>
<h1>プリズムと宝石の小部屋とプリンセス</h1><p class="lead">鎧戸の板に開けた三つの細い穴から日光が入る。二筋は机の上のガラスのプリズムが虹にほどき、一つを姫が手のひらで受け、もう一つは壁の布まで届く。残る一筋は盆のダイヤモンドに当たる。この部屋の虹、宝石のきらめき、シャボン玉と油膜の色は、絵の具として塗った色ではない。380〜760 nm の波長ごとに屈折と干渉を計算した結果として出ている。</p>
<h2>同じ場面を RGB だけで計算すると</h2><p>左がスペクトル計算、右が RGB 近似。場面・カメラ・照明・現像はすべて同じ。RGB 版は、赤 611 nm・緑 549 nm・青 465 nm の三波長だけを追う。「分散なし」は屈折率を一つの値で済ませる、一般的な RGB レンダラーの描き方。</p>
{''.join(slider(*c) for c in CMP if have[(c[0],'spec')])}
<h2>三点では、波打つ曲線は読めない</h2><p>石けん膜の反射率は波長に対して波打ち、膜が厚いほど細かくなる。目はこの曲線全体をならして受け取るので、厚い膜は白に近づく。RGB 計算が見ているのは三つの点だけなので、たまたま山に当たれば強い色、谷なら無色になり、実物には無い原色の縞が続く。</p>
<div class="figs">{F1}</div><div class="key"><span><i class="a"></i>反射率(スペクトル計算が使う全波長)</span><span><i class="b"></i>RGB 版が見る三点</span></div><details><summary>数値で見る</summary><div class="scroll">{T1}</div></details>
{'<h2>理論値との照合</h2><p>レンダラーとは別に書いた解析計算(厳密な光線追跡、薄膜の特性行列法)と比べた。</p><div class="figs">'+F2+'</div><div class="key"><span><i class="a"></i>スネルの法則と SF11 の屈折率からの解析解</span><span><i class="b"></i>描画結果から読んだ位置</span></div><details><summary>数値で見る</summary><div class="scroll">'+T2+'</div></details>' if F2 else ''}
<div id="strip"></div>
<h2>実物の写真と並べる</h2><p>色の順序、幅、鮮やかさの出方を見るための資料。構図は合わせていない。</p>{rows}
<h2>すべての絵</h2><div class="gal">{gal}</div>
<p class="lead" style="margin-top:56px">作り方、数値、近似している所、確かめていない所は <a href="../METHOD.md">METHOD.md</a> に書いた。</p></main><script>
document.querySelectorAll('.ba').forEach(b=>{{const i=b.querySelector('input');i.addEventListener('input',()=>b.style.setProperty('--x',i.value+'%'));const s=b.parentNode.querySelectorAll('.sw button');s.forEach(k=>k.onclick=()=>{{s.forEach(q=>q.setAttribute('aria-pressed',q===k));const m=b.querySelector('.b');m.src=`img/${{b.dataset.c}}_${{k.dataset.m}}.jpg`;m.alt=k.textContent+'で描いた版';b.querySelector('.tag.r').textContent=k.textContent}})}});
document.querySelectorAll('.viz').forEach(v=>{{const d=JSON.parse(v.dataset.v),[x0,x1,y0,y1,l,r,t,b,w,h]=d.m,s=v.querySelector('svg'),c=v.querySelector('.ch'),o=v.querySelector('.hv'),p=v.querySelector('.tip');const mv=e=>{{const q=s.getBoundingClientRect(),x=x0+((e.clientX-q.left)/q.width*w-l)/(w-l-r)*(x1-x0);let k=0;d.x.forEach((u,i)=>{{if(Math.abs(u-x)<Math.abs(d.x[k]-x))k=i}});const X=l+(d.x[k]-x0)/(x1-x0)*(w-l-r),Y=h-b-(d.y[k]-y0)/(y1-y0)*(h-t-b);c.setAttribute('x1',X);c.setAttribute('x2',X);o.setAttribute('cx',X);o.setAttribute('cy',Y);p.hidden=false;p.textContent=`${{d.x[k]}} ${{d.u[0]}}  ${{d.y[k].toFixed(2)}} ${{d.u[1]}}`;const f=X/w*q.width;p.style.left=(f>q.width*.6?f-p.offsetWidth-10:f+10)+'px';v.classList.add('on')}};v.addEventListener('pointermove',mv);v.addEventListener('pointerdown',mv);v.addEventListener('pointerleave',()=>{{v.classList.remove('on');p.hidden=true}})}});
</script></body></html>'''
if os.path.exists(a.out+'/img/film_check.png'):
    w,h=Image.open(a.out+'/img/film_check.png').size;im=Image.open(a.out+'/img/film_check.png');s='';y=0
    names=['石けん膜 理論','石けん膜 描画','石けん膜 RGB版','油膜 理論','油膜 描画','油膜 RGB版'];u=54*2
    for k,nm in enumerate(names): im.crop((0,y+8,w,y+u-8)).save(a.out+f'/img/strip{k}.png');s+=f'<b>{nm}</b><img src="img/strip{k}.png" alt="{nm}の色帯" style="height:44px">';y+=u+(32 if k==2 else 0)
    os.remove(a.out+'/img/film_check.png');H=H.replace('<div id="strip"></div>',f'<h3 style="margin-top:36px">膜厚 0〜1500 nm の色</h3><p>30°の角度で白い空(D65)を映したときの色。左端が膜厚ゼロ。理論は特性行列法による別実装。</p><div class="strips">{s}</div>')
open(a.out+'/index.html','w').write(H);print(a.out+'/index.html',{k[0]+':'+k[1] for k,v in have.items() if v}.__len__(),'枚')
