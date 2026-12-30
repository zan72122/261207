# METHOD.md 1章の図。results/sweep_*.json から figs/q1_area_dead.png と figs/q1_lost.png を描く
# 使い方: python3 tools/fig_q1.py [30x22 の結果ファイル]   たて線は95%の幅（標準誤差 × 1.96）。細かい値は本文の表にある
import cairo, json, os, sys
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); S = 2; W, H = 900, 445
INK, SUB, GRID, BG = '#191919', '#666666', '#e4e4e2', '#ffffff'
BOARDS = [('22x17', '22×17 ゆうぐれ', .40, '#257de0'), ('26x20', '26×20 つきよ', .42, '#f47230'), ('30x22', '30×22 よあけまえ', .44, '#00b894')]
D = {}
for k, *_ in BOARDS:
    f = sys.argv[1] if k == '30x22' and len(sys.argv) > 1 else f'{R}/results/sweep_{k}.json'
    J = json.load(open(f)); D[k] = {(r['p'], r['iters']): {**r, 'deadSe': r.get('deadSe', r['deadSd'] / J['boards'] ** .5)} for r in J['rows']}

def rgb(c, h): c.set_source_rgb(*[int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)])
def text(c, x, y, s, size=12, col=INK, al=0):
    c.select_font_face('IPAPGothic'); c.set_font_size(size); e = c.text_extents(s); rgb(c, col); c.move_to(x - e.x_advance * al, y); c.show_text(s)
def dot(c, x, y, r, col): c.new_path(); c.arc(x, y, r, 0, 7); rgb(c, col); c.fill()
def panel(c, x0, title, sub, xs, xf, xlab, ymax, ystep, yf, series, ends):
    L, T, w, h = x0 + 40, 92, 300, 270; X = lambda v: L + (v - xs[0]) / (xs[-1] - xs[0]) * w; Y = lambda v: T + h - v / ymax * h
    text(c, x0, 58, title, 15); text(c, x0, 77, sub, 11.5, SUB); v = 0
    while v <= ymax + 1e-9:
        rgb(c, GRID); c.set_line_width(1); c.move_to(L, round(Y(v)) + .5); c.line_to(L + w, round(Y(v)) + .5); c.stroke(); text(c, L - 8, Y(v) + 4, yf(v), 11.5, SUB, 1); v += ystep
    for q in xs: text(c, X(q), T + h + 19, xf(q), 11.5, SUB, .5)
    text(c, L + w / 2, T + h + 39, xlab, 11.5, SUB, .5)
    for col, pts, pick in series:   # 線 → 白いふち → 誤差 → 点
        rgb(c, col); c.set_line_width(2); c.set_line_join(cairo.LINE_JOIN_ROUND)
        for i, (a, b, s) in enumerate(pts): (c.line_to if i else c.move_to)(X(a), Y(b))
        c.stroke()
        for a, b, s in pts:
            r = 6.5 if a == pick else 3; dot(c, X(a), Y(b), r + 1.5, BG); rgb(c, col); c.set_line_width(1.5); c.move_to(X(a), Y(b - 1.96 * s)); c.line_to(X(a), Y(b + 1.96 * s)); c.stroke(); dot(c, X(a), Y(b), r, col)
    lab = [[Y(pts[-1][1]), n] for (_, pts, _), n in zip(series, ends)][::-1]; lab = sorted(lab) if max(lab)[0] - min(lab)[0] > 9 else lab; y = [q[0] for q in lab]   # 右はしの名前。重なるときは引き出し線
    for i in range(1, len(y)): y[i] = max(y[i], y[i - 1] + 16)
    m = sum(y) / len(y) - sum(q[0] for q in lab) / len(y); y = [v - m for v in y]
    for (a, n), b in zip(lab, y): rgb(c, '#b5b5b2'); c.set_line_width(1); c.move_to(L + w + 6, a); c.line_to(L + w + 16, b); c.stroke(); text(c, L + w + 19, b + 4, n, 11.5)
def fig(name, head, panels):
    s = cairo.ImageSurface(cairo.FORMAT_RGB24, W * S, H * S); c = cairo.Context(s); c.scale(S, S); rgb(c, BG); c.paint(); text(c, 24, 28, head, 12.5, SUB); x = 24
    for n, _, col in [(b[1], 0, b[3]) for b in BOARDS]: dot(c, x + 4, H - 14, 4, col); text(c, x + 13, H - 10, n, 11.5); x += 135
    dot(c, x + 12, H - 14, 6.5, SUB); text(c, x + 25, H - 10, '大きい丸 = ゲームで使う設定     たて線 = 95%の幅', 11.5)
    for x0, a in zip((24, 470), panels): panel(c, x0, *a)
    os.makedirs(f'{R}/figs', exist_ok=True); s.write_to_png(f'{R}/figs/{name}.png')
PX, IX = [.28, .32, .36, .40, .44, .48, .52, .56], [1, 2, 3, 4, 5, 6, 8]; ALLP = [round(.28 + i * .02, 2) for i in range(15)]; ends = [b[0].replace('x', '×') for b in BOARDS]
byP = lambda k, se: [(col, [(p, D[n][p, 5][k], D[n][p, 5].get(se, 0)) for p in ALLP if (p, 5) in D[n]], pick) for n, _, pick, col in BOARDS]
byI = lambda k, se: [(col, [(i, D[n][pick, i][k], D[n][pick, i].get(se, 0)) for i in IX], 5) for n, _, pick, col in BOARDS]
pf, dens = lambda p: f'{p:.2f}'[1:], '初期密度（反復5回）'
fig('q1_area_dead', '初期密度と、広さ・行き止まり', [('広さ', 'いちばん広いかたまりが盤面に占める割合', PX, pf, dens, .8, .2, lambda v: f'{v * 100:.0f}%', byP('main', 'mainSe'), ends),
    ('行き止まりの数', 'もどるのに3マス以上かかる袋小路（1盤面の平均）', PX, pf, dens, 2.5, .5, lambda v: f'{v:.1f}', byP('dead', 'deadSe'), ends)])
fig('q1_lost', '迷い倍率（中央値）= 地図を覚えない歩き手の歩数 ÷ 近道の歩数', [('初期密度を変えたとき', '反復は5回', PX, pf, '初期密度', 4, 1, lambda v: f'{v:.0f}', byP('lost', 'lostSe'), ends),
    ('反復回数を変えたとき', '密度は段階ごとの値（.40・.42・.44）', IX, str, '反復回数', 7, 1, lambda v: f'{v:.0f}', byI('lost', 'lostSe'), ends)])
