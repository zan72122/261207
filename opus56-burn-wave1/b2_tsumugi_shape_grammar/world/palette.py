"""配色と物質：全て OKLCH。頂点色に掛かるので、白い物質の色は [1,1,1] にして実体の側で色を決める。"""
from kit import lcl, lch, light
W = [1, 1, 1]
MATS = dict(
 # ---- 真珠・貝（nacre=干渉の強さ、film=膜厚μm）
 pearl=dict(col=W, rough=.34, rough2=.12, mix2=.45, f0=.055, nacre=.55, film=.40, film_f=.55, film_v=.22, sheen=[.05, .045, .06]),          # 建築の真珠肌（大きな物。むらは約2m）
 pearl_s=dict(col=W, rough=.26, rough2=.09, mix2=.5, f0=.07, nacre=.75, film=.42, film_f=9, film_v=.20, sheen=[.07, .06, .08]),             # 小さな真珠・玉（むらは約10cm）
 nacre=dict(col=W, rough=.30, rough2=.08, mix2=.55, f0=.095, nacre=1.0, film=.46, film_f=2.2, film_v=.30),                                   # 貝の内側：干渉色が強い
 tile=dict(col=W, rough=.30, rough2=.10, mix2=.5, f0=.07, nacre=.8, film=.44, film_f=1.4, film_v=.28),                                      # 螺鈿の床
 chalk=dict(col=W, rough=.72, f0=.025),                                                                                                   # 貝殻の外側・風化した石灰
 # ---- 地と石
 sand=dict(col=W, rough=.80, f0=.02, glint=.03, glint_size=.0012), rock=dict(col=W, rough=.78, f0=.03),
 # ---- 金属
 gold=dict(kind='metal', col=lcl(.80, .105, 82), rough=.30), rosegold=dict(kind='metal', col=lcl(.80, .075, 40), rough=.30), silverp=dict(kind='metal', col=lcl(.88, .030, 250), rough=.28),
 # ---- 生き物（色は頂点で）
 coral=dict(col=W, rough=.62, f0=.03, sheen=[.06, .05, .06]), soft=dict(col=W, rough=.55, f0=.03, trans=.35, trans_col=lcl(.93, .05, 40), sheen=[.08, .07, .08]),        # soft=イソギンチャク・海綿など透ける肉
 weed=dict(col=W, rough=.42, f0=.035, trans=.45, trans_col=lcl(.92, .09, 125)), fish=dict(col=W, rough=.30, rough2=.12, mix2=.4, f0=.09, nacre=.5, film=.36, film_f=30, film_v=.2),
 jelly=dict(col=W, rough=.25, f0=.05, trans=.75, trans_col=lcl(.95, .04, 320)),
 # ---- 透明
 glass=dict(kind='glass', ior=1.12, rough=.02, sig_a=[.9, .28, .20]), aqua=dict(kind='glass', ior=1.18, rough=.03, sig_a=[2.2, .35, .28], disp=.02), bubble=dict(kind='glass', ior=1.0 / 1.333, rough=.0, sig_a=[0, 0, 0]),   # 水中の泡：外が水・中が空気
 # ---- 光る物（emit は頂点色に掛かる。cam=目に直接見えるだけで照らさない＝粒が出ない）
 window=dict(col=[.02, .02, .02], f0=.04, rough=.2, emit=light(.90, .085, 72, 3.2), emit_cam=True), windowc=dict(col=[.02, .02, .02], f0=.04, rough=.2, emit=light(.90, .070, 190, 2.4), emit_cam=True), lamp=dict(col=[.05, .05, .05], f0=.04, emit=light(.94, .070, 74, 9.0), emit_cam=True), glow=dict(col=[.1, .1, .1], f0=.03, emit=light(.86, .11, 200, 2.0), emit_cam=True),
)
# 建築の真珠肌の基準色 (L, C, h)。区画ごとに寄せを変えると遠目にも街区が読める
IVORY, ROSE, AQUA, LILAC, CHAMP, PEACH = (.905, .028, 72), (.880, .048, 12), (.880, .045, 200), (.865, .045, 300), (.890, .045, 84), (.885, .052, 45)
SAND, ROCK, MOSS = (.840, .036, 48), (.520, .045, 262), (.560, .080, 165)
CORALS = [(.700, .165, 25), (.720, .150, 8), (.660, .170, 350), (.760, .130, 55), (.620, .150, 325), (.780, .120, 90), (.640, .120, 295), (.700, .110, 190), (.780, .090, 350), (.600, .130, 270)]
WEEDS = [(.560, .110, 140), (.480, .100, 155), (.620, .120, 122), (.520, .090, 110), (.460, .080, 185)]
