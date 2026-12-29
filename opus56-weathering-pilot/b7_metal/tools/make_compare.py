# make_compare.py — shots/ の対から dist/compare.html を作り、対の一致（金属以外の画素の差）と色の点検を測る
import html,glob,os,re;import numpy as np;from PIL import Image
T=[('01_front','正面','南の文字盤。金の輪が曇り、上半分から雨筋が垂れる。'),
('02_hands','針の接写','塗膜が角で剥げ、鋼と赤錆が出る。中央の玉は曇って光り方が不ぞろいになる。'),
('03_numerals','数字と目盛りの接写','目盛りの根元に緑青が溜まり、箔が剥げた所は下地の赤茶が出る。レビューの最低点（60点）はこの寄り。'),
('04_bell','鐘','赤銅から、酸化した青銅へ。肩から緑青の雨筋が落ちる。'),
('05_spire','風見と頂部の玉','玉の合わせ目に汚れ、風見の板に煤の筋。'),
('06_lamp','壁の灯具','屋根の塗膜に錆の筋と、薄い埃。'),
('07_weak_east_shade','最も弱い角度：日陰の文字盤','直射の無い東面。金の反射が鈍るので、傷みが汚れに見えやすい。'),
('08_wide','全景','作品の1番の画角。ここでは金属は小さく、変化はほとんど読めない。')]
os.makedirs('dist/shots',exist_ok=True);out=[];log=['前後の対の点検（実測、1600×1200）']
for n,t,c in T:
    b,a=[Image.open(f'shots/{k}_{n}.png').convert('RGB') for k in('before','after')];w,h=a.size
    for k,i in(('before',b),('after',a)):i.save(f'dist/shots/{k}_{n}.webp',quality=88,method=5)
    B,A=np.asarray(b).astype(int),np.asarray(a).astype(int);d=abs(A-B).max(2);q=lambda I:f'純白{(I.min(2)==255).sum()} 純黒{(I.max(2)==0).sum()} R=G=B{((I.max(2)==I.min(2)).mean()*100):.3f}%'
    log.append(f'{n}: 差が8を超える画素 {(d>8).mean()*100:.1f}%  中央値の差 {np.median(d):.0f}  Before {q(B)}  After {q(A)}')
    out.append(f'<h2>{t}</h2><p>{html.escape(c)}</p><div class="cmp"><img src="shots/after_{n}.webp" width="{w}" height="{h}" alt="{t} ウェザリング後"><div class="b"><img src="shots/before_{n}.webp" width="{w}" height="{h}" alt="{t} 原版"></div><i></i><span class="l">原版</span><span class="r">ウェザリング後</span><input type="range" min="0" max="100" value="50" step="0.2" aria-label="{t}の比較位置"></div>')
lim=''
if os.path.exists('METHOD.md'):
    m=re.search(r'## 既知の制限\n(.*?)(?=\n## |\Z)',open('METHOD.md').read(),re.S)
    if m:lim='<h2>既知の制限</h2><ul class="lim">'+''.join('<li>'+re.sub(r'`([^`]*)`',r'\1',html.escape(l[2:]).replace('**',''))+'</li>' for l in m[1].strip().split('\n') if l.startswith('- '))+'</ul>'
open('dist/compare.html','w').write(open('viewer/compare.html').read().replace('<!--SHOTS-->','\n'.join(out)).replace('<!--LIMITS-->',lim));open('data/shots.txt','w').write('\n'.join(log)+'\n');print('\n'.join(log))
