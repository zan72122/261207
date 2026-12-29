# 題名ロゴを作って index.html に埋め込む（書体ファイルは配らず、使う8文字の輪郭だけをSVGにする）
# 書体: Mochiy Pop One (SIL Open Font License 1.1) https://github.com/fontdasu/Mochiypop
# 使い方: python3 tools/title.py MochiyPopOne-Regular.ttf
import sys, re, os
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
F = TTFont(sys.argv[1]); G = F.getGlyphSet(); M = F.getBestCmap(); U = F['head'].unitsPerEm
# 8文字＝8つの音。色は音の色と同じ
T = [('も', '#ff6a4d'), ('り', '#ffa23a'), ('の', '#f2b90f'), ('お', '#6cc93a'), ('と', '#22bfb4'), ('あ', '#3aa6ee'), ('つ', '#a27cf0'), ('め', '#ff7fbf')]
out = []
for i, (c, col) in enumerate(T):
    g = G[M[ord(c)]]; b = BoundsPen(G); g.draw(b); x0, y0, x1, y1 = b.bounds; k = 100 / U; m = 13
    p = SVGPathPen(G, ntos=lambda v: ('%.1f' % v).rstrip('0').rstrip('.')); g.draw(TransformPen(p, (k, 0, 0, -k, -x0 * k + m, 88 * 1 + m - 0)))
    w = (x1 - x0) * k + 2 * m; d = p.getCommands()
    out.append(f'<b style="--i:{i};width:{w/100:.3f}em"><svg viewBox="0 0 {w:.1f} 126"><path class="o" d="{d}"/><path fill="{col}" d="{d}"/></svg></b>')
html = '<!--TITLE--><h1 id="t" aria-label="もりの おとあつめ"><span>' + ''.join(out[:3]) + '</span><span>' + ''.join(out[3:]) + '</span></h1><!--/TITLE-->'
p = os.path.join(os.path.dirname(__file__), '..', 'index.html'); s = open(p, encoding='utf8').read()
s = re.sub(r'<!--TITLE-->(.*<!--/TITLE-->)?', lambda _: html, s, flags=re.S); open(p, 'w', encoding='utf8').write(s); print(len(html), 'bytes')
