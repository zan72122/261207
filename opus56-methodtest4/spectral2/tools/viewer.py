#!/usr/bin/env python3
"""dist/ のビューワーを作る(HTML 1枚 + img/ の別ファイル)。 viewer.py --src out/final --out dist
受け手は iPad Pro 2020 の Safari: 指で動かす比較、Display P3 の画像を色域の広い画面にだけ渡す、見えている所だけ読み込む"""
import os,re,sys,json,html,argparse
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..');os.chdir(R);sys.path.insert(0,'tools')
import numpy as np,strips
from PIL import Image
p=argparse.ArgumentParser();p.add_argument('--src',default='out/final');p.add_argument('--out',default='dist');p.add_argument('--q',type=int,default=93);a=p.parse_args()
J=json.load(open('shots.json'));os.makedirs(a.out+'/img',exist_ok=True);E=html.escape
def jpg(n,m):
    ok=False
    for t in ('','_p3'):
        s=f'{a.src}/{n}_{m}{t}.png';d=f'{a.out}/img/{n}_{m}{t}.jpg'
        if os.path.exists(s): i=Image.open(s);i.convert('RGB').save(d,quality=a.q,subsampling=0,optimize=True,progressive=True,**({'icc_profile':i.info['icc_profile']} if 'icc_profile' in i.info else {}))
        if t=='': ok=os.path.exists(d)
    return ok
have={(c,m):jpg(c,m) for c in J if c[0]!='_' for m in ('spec','rgb')};size=lambda c:Image.open(f'{a.out}/img/{c}_spec.jpg').size
def pic(c,m,alt,cls='',eager=False):
    w,h=size(c);p3=f'<source media="(color-gamut: p3)" srcset="img/{c}_{m}_p3.jpg">' if os.path.exists(f'{a.out}/img/{c}_{m}_p3.jpg') else ''
    return f'<picture>{p3}<img {f"class={cls} " if cls else ""}src="img/{c}_{m}.jpg" width="{w}" height="{h}" alt="{E(alt)}" {"fetchpriority=high" if eager else "loading=lazy"} decoding="async" draggable="false"></picture>'
T=json.load(open('tools/viewer_text.json'))
def slider(c,t,d):
    w,h=size(c)
    return f'''<section class="cmp" id="cmp-{c}"><h3>{t}</h3><p>{d}</p><div class="ba" data-v="both" role="slider" tabindex="0" aria-label="{E(t)}: 左がスペクトル計算、右が RGB 3波長" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50" style="aspect-ratio:{w}/{h}">{pic(c,'rgb',t+'、RGB 3波長で描いた版','b')}{pic(c,'spec',t+'、スペクトル計算で描いた版','s')}<i class="bar"></i><span class="tag l">スペクトル</span><span class="tag r">RGB 3波長</span></div><div class="sw" role="group" aria-label="表示の切り替え"><button type="button" data-v="spec">スペクトルだけ</button><button type="button" data-v="both" aria-pressed="true">並べる</button><button type="button" data-v="rgb">RGB だけ</button></div></section>'''
# ---- 図: 反射率の曲線と、RGB が見る3点 ----
def chart(x,y,x0,x1,y1,xt,yt,desc,w=560,h=300,unit='%'):
    ml,mr,mt,mb=46,16,34,44;X=lambda v:ml+(v-x0)/(x1-x0)*(w-ml-mr);Y=lambda v:h-mb-v/y1*(h-mt-mb);o=[f'<svg viewBox="0 0 {w} {h}" role="img" aria-label="{E(desc)}">']
    for v in yt: o.append(f'<line class="g" x1="{ml}" x2="{w-mr}" y1="{Y(v):.1f}" y2="{Y(v):.1f}"/><text class="t" x="{ml-8}" y="{Y(v)+4:.1f}" text-anchor="end">{v:g}</text>')
    for v in xt: o.append(f'<text class="t" x="{X(v):.1f}" y="{h-mb+20}" text-anchor="middle">{v:g}</text>')
    o.append(f'<text class="t" x="{(ml+w-mr)/2}" y="{h-5}" text-anchor="middle">波長 [nm]</text><text class="t" x="6" y="{mt-16}">反射率 [%]</text><path class="ln" d="M'+'L'.join(f'{X(u):.1f},{Y(v):.1f}' for u,v in zip(x,y))+'"/>')
    o+= [f'<circle class="dt" cx="{X(u):.1f}" cy="{Y(np.interp(u,x,y)):.1f}" r="5.5"/>' for u in strips.REP];o.append(f'<line class="ch" y1="{mt}" y2="{h-mb}" x1="0" x2="0"/><circle class="hv" r="4.5"/></svg>');k=2
    return f"<div class='viz' data-v='{json.dumps(dict(x=[round(float(v),1) for v in x[::k]],y=[round(float(v),2) for v in y[::k]],m=[x0,x1,y1,ml,mr,mt,mb,w,h]))}'>{''.join(o)}<div class='tip' hidden></div></div>"
L=strips.L;o1=strips.opal(247,1.)*100;n1=strips.nacre(372,1.)*100
F1='<figure><figcaption>オパールの斑(直径 247 nm の球、だいだい色)</figcaption>'+chart(L,o1,380,760,8,(400,500,600,700),(0,2,4,6,8),'オパールの反射率。583 nm に幅の狭い山が1本だけあり、RGB の3点はどれも山から外れている')+'</figure><figure><figcaption>真珠層(板の厚さ 372 nm)</figcaption>'+chart(L,n1,380,760,80,(400,500,600,700),(0,20,40,60,80),'真珠層の反射率。青と赤に広い山があり、緑が谷になる')+'</figure>'
rows=lambda V:''.join(f'<tr><td>{int(v)} nm</td>'+''.join(f'<td>{np.interp(v,L,y):.2f} %</td>' for y in V)+'</tr>' for v in (400,440,465,500,549,570,583,600,611,650,700,750))
T1=f'<table><thead><tr><th>波長</th><th>オパール</th><th>真珠層</th></tr></thead><tbody>{rows((o1,n1))}</tbody></table>'
S=''
for i,(t,tk,u,rw) in enumerate(strips.strips()):
    S+=f'<div class="strip"><h4>{t}</h4>'
    for j,(n,c) in enumerate(rw): f=f'img/strip_{i}{j}.png';Image.fromarray((c*255+.5).astype(np.uint8)[None]).save(a.out+'/'+f);S+=f'<b>{n}</b><img src="{f}" alt="{t}: {n}で計算した色の帯">'
    S+='<b></b><div class="ax">'+''.join(f'<span style="left:{x*100:.1f}%">{v:g}</span>' for v,x in tk)+f'</div><b></b><small>{u}</small></div>'
# ---- 盆のまわりを回る連続カット ----
OB='';fr=sorted(f for f in (os.listdir(a.src) if os.path.isdir(a.src) else []) if re.fullmatch(r'orb\d+_spec\.png',f))
if len(fr)>8:
    for f in fr:
        for t in ('','_p3'):
            q=f'{a.src}/{f[:-4]}{t}.png'
            if os.path.exists(q): i=Image.open(q);i.convert('RGB').save(f'{a.out}/img/{f[:5]}{t}.jpg',quality=90,subsampling=0,optimize=True,progressive=True,**({'icc_profile':i.info['icc_profile']} if 'icc_profile' in i.info else {}))
    w,h=Image.open(f'{a.src}/{fr[0]}').size;p3=int(os.path.exists(f'{a.out}/img/{fr[0][:5]}_p3.jpg'));m=len(fr)//2
    OB=f'''<h2>見る角度を変えると、色が替わる</h2><p>{T["orbit"]}</p><div class="orb" data-n="{len(fr)}" data-p3="{p3}" role="slider" tabindex="0" aria-label="見る角度" aria-valuemin="0" aria-valuemax="{len(fr)-1}" aria-valuenow="{m}" style="aspect-ratio:{w}/{h}"><img src="img/{fr[m][:5]}.jpg" width="{w}" height="{h}" alt="盆のオパールを正面から見た絵" loading="lazy" draggable="false"></div><input class="rg" type="range" min="0" max="{len(fr)-1}" value="{m}" step="1" aria-label="見る角度">'''
# ---- 検算 ----
ver=''
for f in ('out/verify.txt',a.out+'/verify.txt'):
    if os.path.exists(f): ver=open(f).read();break
if ver: open(a.out+'/verify.txt','w').write(ver)
V=re.findall(r'^○ (.+?): (-?[\d.]+)( nm)? / 比較先 (-?[\d.]+)',ver,re.M);VT=''.join(f'<tr><td>{E(n)}</td><td>{float(x):.3f}{u}</td><td>{float(y):.3f}{u}</td></tr>' for n,x,u,y in V)
B=re.findall(r'^○ (\S+) cosθ=([\d.]+) 白い炉: 反射率 ([\d.]+)\(重点抽出\) ([\d.]+)',ver,re.M)
# ---- 実物の写真(ライセンスを確かめられたものだけ) ----
RF=''
for r in T.get('refs',[]):
    if not (os.path.exists(f'reference/{r["file"]}.jpg') and have.get((r['cut'],'spec'))): continue
    i=Image.open(f'reference/{r["file"]}.jpg').convert('RGB');i.thumbnail((1100,1100));i.save(f'{a.out}/img/ref_{r["file"]}.jpg',quality=90);j=Image.open(f'{a.out}/img/{r["cut"]}_spec.jpg');x=r['box'];j.crop((int(x[0]*j.width),int(x[1]*j.height),int(x[2]*j.width),int(x[3]*j.height))).save(f'{a.out}/img/crop_{r["file"]}.jpg',quality=93,subsampling=0)
    RF+=f'<div class="ref"><figure><img src="img/ref_{r["file"]}.jpg" alt="{E(r["t"])}の実物写真" loading="lazy"><figcaption>実物: {E(r["t"])}<small><a href="{r["url"]}">{E(r["by"])}</a> / {E(r["lic"])}(縮小)</small></figcaption></figure><figure><img src="img/crop_{r["file"]}.jpg" alt="本作の対応する部分" loading="lazy"><figcaption>本作<small>{E(r["note"])}</small></figcaption></figure></div>'
G=''.join(f'<figure><a href="img/{c}_spec.jpg" data-p3="img/{c}_spec_p3.jpg">{pic(c,"spec",J[c]["title"])}</a><figcaption>{E(J[c]["title"])}<small>{T["cap"].get(c,"")}</small></figcaption></figure>' for c in T['gallery'] if have.get((c,'spec')))
RU=''.join(f'<tr><td>{E(n)}</td><td>{E(u)}</td><td>{E(w)}</td></tr>' for n,u,w in T['reuse'])
CSS=open('tools/viewer.css').read();JS=open('tools/viewer.js').read()
H=f'''<!doctype html><html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>オパールと真珠の宝物庫とプリンセス</title><style>{CSS}</style></head><body><header>{pic('main','spec',T['hero_alt'],'',True)}</header><main>
<h1>オパールと真珠の宝物庫とプリンセス</h1><p class="lead">{T['lead']}</p>
<h2>同じ場面を RGB だけで計算すると</h2><p>{T['cmp_intro']}</p>{''.join(slider(c,t,d) for c,t,d in T['cmp'] if have.get((c,'rgb')) and have.get((c,'spec')))}
<h2>細い山は、三点では拾えない</h2><p>{T['why']}</p><div class="figs">{F1}</div><div class="key"><span><i class="a"></i>反射率(スペクトル計算が使う全波長)</span><span><i class="d"></i>RGB 版が見る三点(465・549・611 nm)</span></div><details><summary>数値で見る</summary><div class="scroll">{T1}</div></details>
<p class="mt">{T['strip']}</p><div class="strips">{S}</div>
{OB}
{f'<h2>別の解き方との照合</h2><p>{T["verify"]}</p><details open><summary>照合した値</summary><div class="scroll"><table class="lt"><thead><tr><th>項目</th><th>描画に使う表</th><th>別の解き方・文献</th></tr></thead><tbody>{VT}</tbody></table></div></details>' if VT else ''}
{f'<h2>実物の写真と並べる</h2><p>{T["ref"]}</p>{RF}' if RF else ''}
<h2>第1題材から使い回したもの</h2><p>{T['reuse_p']}</p><div class="scroll"><table class="lt"><thead><tr><th>部分</th><th>使い回し方</th><th>新しく書いた量</th></tr></thead><tbody>{RU}</tbody></table></div>
<h2>すべての絵</h2><p class="lead">画像に触れると原寸で開く。</p><div class="gal">{G}</div>
<p class="lead end">作り方、数値、近似している所、確かめていない所は <a href="../METHOD2.md">METHOD2.md</a> に書いた。</p></main><script>{JS}</script></body></html>'''
open(a.out+'/index.html','w').write(H);tot=sum(os.path.getsize(os.path.join(d,f)) for d,_,fs in os.walk(a.out) for f in fs);print(a.out+'/index.html',sum(have.values()),'枚  合計 %.1f MB'%(tot/1e6))
