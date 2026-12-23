"""共通材質表。色はすべて OKLCH (L, C, H)。区画固有の材質は districts/<名>/mats.py に MATS={...} で追加(名前は区画接頭辞つき)。
項目: a,b=2色(部品乱数・ノイズ・セル乱数で混ざる) m=目地色 rough f0 metal snow(1=雪) dust(上向き面の雪まぶし0..1) sheen sss
 cw,ch=セル(板幅/石/瓦)寸法m off=段ごとのずれ mortar=目地幅m jit=セルごとの色むら celld=目地の深さm swap=1で縦横入替 lap=下見板の重なり
 su,sv=ノイズ周波数(1/m) ncol=ノイズの色への効き nh=ノイズの凹凸m stain=大きな汚れ warp=石目の歪みm glint=雪の煌めき"""
D=dict(a=(.5,.02,60),b=None,m=(.3,.02,280),rough=.7,f0=.04,metal=0,snow=0,cw=0,ch=0,off=0,mortar=.01,jit=.5,celld=0,swap=0,su=3,sv=3,ncol=.25,nh=0,dust=0,sheen=0,sss=0,lap=0,stain=.12,glint=0,warp=0)
def siding(a,b,**k): return dict(dict(a=a,b=b,m=(.22,.02,290),cw=3.4,ch=.16,off=.37,mortar=.012,jit=.55,celld=.012,lap=.9,su=1.2,sv=22,ncol=.30,nh=.0010,rough=.62,stain=.22,dust=.25),**k)
def vplank(a,b,**k): return dict(dict(a=a,b=b,m=(.20,.02,290),cw=4.2,ch=.19,off=.41,mortar=.012,jit=.6,celld=.010,swap=1,su=1.1,sv=20,ncol=.32,nh=.0010,rough=.65,stain=.22,dust=.25),**k)
def wood(a,b,**k): return dict(dict(a=a,b=b,su=1.6,sv=34,ncol=.5,nh=.0008,rough=.58,stain=.18,dust=.3),**k)
def paint(a,b=None,**k): return dict(dict(a=a,b=b or (max(a[0]-.05,.05),a[1],a[2]),su=2,sv=9,ncol=.3,nh=.0004,rough=.48,stain=.12,dust=.35),**k)
MATS=dict(
 snow=dict(a=(.95,.01,240),b=(.93,.015,250),snow=1,rough=.8,su=2.2,sv=2.2,ncol=.3,nh=.008,glint=1.,stain=.03),
 snow_fine=dict(a=(.95,.01,240),b=(.93,.015,250),snow=1,rough=.8,su=26,sv=26,ncol=.35,nh=.0018,glint=1.,stain=.02),
 snow_packed=dict(a=(.88,.015,250),b=(.80,.02,255),snow=.72,rough=.55,su=7,sv=7,ncol=.6,nh=.006,glint=.6,stain=.10),
 snow_far=dict(a=(.95,.01,240),b=(.93,.015,250),snow=1,rough=.85,su=.12,sv=.12,ncol=.35,nh=.05,stain=.05),
 slush=dict(a=(.58,.02,260),b=(.72,.02,255),snow=.35,rough=.25,su=5,sv=5,ncol=.8,nh=.004,stain=.2),
 plank_red=siding((.42,.125,28),(.36,.11,27)), plank_ochre=siding((.70,.115,78),(.63,.11,74)), plank_white=siding((.86,.018,85),(.78,.022,80)), plank_blue=siding((.48,.065,245),(.42,.06,248)),
 plank_green=siding((.45,.06,158),(.38,.055,160)), plank_teal=siding((.52,.065,205),(.45,.06,208)), plank_rose=siding((.68,.075,20),(.62,.075,22)), plank_cream=siding((.86,.05,92),(.80,.055,88)), plank_brown=siding((.40,.05,55),(.32,.045,50)), plank_violet=siding((.50,.06,300),(.44,.055,302)),
 vplank_red=vplank((.40,.12,27),(.33,.105,26)), vplank_tar=vplank((.24,.02,60),(.17,.018,55)), vplank_grey=vplank((.52,.018,80),(.42,.02,70)), vplank_ochre=vplank((.66,.11,75),(.58,.10,72)),
 stucco_cream=dict(a=(.84,.045,85),b=(.77,.05,80),su=5,sv=5,ncol=.4,nh=.003,rough=.85,stain=.3,dust=.25), stucco_ochre=dict(a=(.72,.10,75),b=(.65,.10,72),su=5,sv=5,ncol=.4,nh=.003,rough=.85,stain=.3,dust=.25),
 stucco_pink=dict(a=(.76,.055,30),b=(.70,.06,32),su=5,sv=5,ncol=.4,nh=.003,rough=.85,stain=.3,dust=.25), stucco_blue=dict(a=(.66,.045,245),b=(.60,.05,248),su=5,sv=5,ncol=.4,nh=.003,rough=.85,stain=.3,dust=.25),
 brick=dict(a=(.46,.095,38),b=(.36,.08,32),m=(.62,.02,75),cw=.24,ch=.075,off=.5,mortar=.011,jit=.9,celld=.005,su=30,sv=30,ncol=.25,nh=.0008,rough=.8,stain=.28,dust=.3),
 stone=dict(a=(.52,.018,75),b=(.38,.022,265),m=(.66,.018,80),cw=.62,ch=.34,off=.43,mortar=.022,jit=1.,celld=.018,su=7,sv=7,ncol=.4,nh=.004,rough=.82,warp=.03,stain=.28,dust=.45),
 rubble=dict(a=(.50,.02,70),b=(.34,.02,270),m=(.26,.02,285),cw=.45,ch=.30,off=.37,mortar=.05,jit=1.,celld=.05,su=5,sv=5,ncol=.45,nh=.008,rough=.85,warp=.10,stain=.3,dust=.6),
 ashlar=dict(a=(.66,.02,82),b=(.56,.02,78),m=(.44,.02,280),cw=.9,ch=.42,off=.5,mortar=.012,jit=.7,celld=.008,su=8,sv=8,ncol=.3,nh=.002,rough=.78,stain=.25,dust=.4),
 cobble=dict(a=(.42,.02,270),b=(.30,.022,262),m=(.70,.02,255),cw=.17,ch=.13,off=.5,mortar=.03,jit=1.,celld=.022,su=16,sv=16,ncol=.3,nh=.002,rough=.38,f0=.05,warp=.02,stain=.15,dust=.4),
 granite=dict(a=(.60,.014,70),b=(.46,.016,280),su=45,sv=45,ncol=.9,nh=.0008,rough=.62,stain=.2,dust=.5), rock=dict(a=(.42,.018,280),b=(.27,.02,270),su=.7,sv=1.4,ncol=.8,nh=.10,rough=.85,stain=.35,dust=.8), rock_dark=dict(a=(.30,.02,275),b=(.20,.018,265),su=1.2,sv=2.2,ncol=.8,nh=.05,rough=.6,stain=.35,dust=.75),
 slate=dict(a=(.36,.025,270),b=(.27,.025,265),m=(.16,.02,285),cw=.28,ch=.20,off=.5,mortar=.008,jit=.9,celld=.008,lap=.8,su=8,sv=8,ncol=.3,nh=.001,rough=.55,stain=.2,dust=.6),
 shingle=dict(a=(.38,.045,55),b=(.27,.035,45),m=(.15,.02,285),cw=.16,ch=.22,off=.47,mortar=.008,jit=1.,celld=.012,lap=.9,su=3,sv=30,ncol=.35,nh=.001,rough=.75,stain=.3,dust=.6),
 rooftile=dict(a=(.48,.11,38),b=(.38,.09,33),m=(.2,.03,300),cw=.22,ch=.28,off=.5,mortar=.018,jit=.9,celld=.03,lap=.7,su=6,sv=6,ncol=.3,nh=.002,rough=.7,stain=.25,dust=.6),
 trim_white=paint((.90,.012,90)), trim_cream=paint((.85,.045,90)), trim_dark=paint((.28,.03,250)), trim_green=paint((.38,.06,160)), trim_red=paint((.42,.13,27)), trim_blue=paint((.40,.07,250)), door_red=paint((.40,.14,25),rough=.35), door_blue=paint((.38,.09,255),rough=.35), door_green=paint((.36,.07,160),rough=.35), gold_paint=paint((.76,.13,85),rough=.32,f0=.3),
 wood_dark=wood((.32,.04,50),(.22,.03,45)), wood_mid=wood((.48,.06,60),(.37,.05,55)), wood_light=wood((.68,.07,72),(.58,.07,66)), wood_wet=wood((.27,.03,50),(.19,.025,45),rough=.32), timber_tar=wood((.20,.015,60),(.14,.012,55),rough=.45), bark=dict(a=(.34,.03,55),b=(.22,.025,45),su=5,sv=26,ncol=.9,nh=.012,rough=.9,dust=.5),
 iron=dict(a=(.30,.012,270),b=(.24,.012,265),rough=.45,f0=.12,su=30,sv=30,ncol=.4,nh=.0004,dust=.45), steel=dict(a=(.62,.012,255),b=(.55,.012,250),metal=1,rough=.35,su=20,sv=20,ncol=.3,stain=.1), brass=dict(a=(.78,.12,88),b=(.68,.11,80),metal=1,rough=.28,su=20,sv=20,ncol=.4,stain=.15), copper_green=dict(a=(.66,.065,175),b=(.55,.06,180),rough=.6,f0=.06,su=4,sv=9,ncol=.8,stain=.25,dust=.6), rust=dict(a=(.42,.09,45),b=(.30,.07,38),rough=.85,su=9,sv=9,ncol=.9,nh=.002,stain=.3,dust=.4), silver=dict(a=(.88,.01,250),b=(.80,.012,255),metal=1,rough=.2,su=9,sv=9,ncol=.2), gold=dict(a=(.82,.135,88),b=(.75,.13,82),metal=1,rough=.2,su=9,sv=9,ncol=.2,stain=.05),
 pane_dark=dict(a=(.16,.025,255),b=(.22,.03,250),rough=.08,f0=.06,su=1,sv=1,ncol=.4,stain=0), curtain=dict(a=(.82,.05,75),b=(.72,.07,60),su=40,sv=3,ncol=.5,nh=.002,rough=.9,sheen=.2,stain=0), curtain_red=dict(a=(.46,.14,25),b=(.38,.12,22),su=40,sv=3,ncol=.5,nh=.002,rough=.9,sheen=.2,stain=0),
 rope=dict(a=(.62,.05,75),b=(.48,.05,65),su=60,sv=60,ncol=.7,nh=.002,rough=.9), sailcloth=dict(a=(.84,.03,85),b=(.76,.035,80),su=3,sv=30,ncol=.4,nh=.001,rough=.85,sheen=.1,stain=.2,dust=.3), canvas_red=dict(a=(.48,.14,27),b=(.40,.12,25),su=4,sv=30,ncol=.4,nh=.001,rough=.85,stain=.2,dust=.5), canvas_green=dict(a=(.46,.08,155),b=(.38,.07,158),su=4,sv=30,ncol=.4,nh=.001,rough=.85,stain=.2,dust=.5),
 hull_black=paint((.22,.02,265),rough=.4), hull_red=paint((.38,.12,28),rough=.45), hull_white=paint((.88,.015,90),rough=.4), hull_blue=paint((.40,.08,250),rough=.4), hull_green=paint((.40,.07,165),rough=.4),
 fir=dict(a=(.30,.045,155),b=(.21,.035,165),su=30,sv=30,ncol=.9,nh=.006,rough=.8,dust=.75,stain=.2), fir_far=dict(a=(.29,.035,165),b=(.22,.03,180),su=3,sv=3,ncol=.9,nh=.03,rough=.9,dust=.8,stain=.2),
 leaf_red=dict(a=(.45,.16,25),b=(.35,.13,22),su=20,sv=20,ncol=.5,rough=.5), berry=dict(a=(.48,.19,25),b=(.42,.17,22),rough=.25,su=9,sv=9), hay=dict(a=(.74,.09,85),b=(.62,.08,78),su=4,sv=60,ncol=.8,nh=.004,rough=.9), cloth_red=dict(a=(.45,.15,25),b=(.38,.13,22),su=60,sv=60,ncol=.3,nh=.0005,rough=.85,sheen=.3), cloth_blue=dict(a=(.42,.09,258),b=(.35,.08,262),su=60,sv=60,ncol=.3,nh=.0005,rough=.85,sheen=.3), cloth_cream=dict(a=(.85,.04,85),b=(.78,.045,80),su=60,sv=60,ncol=.3,nh=.0005,rough=.85,sheen=.3),
)
# 誘電体(GlassBSDF)。A,B は spd.IOR
GLASS=dict(
 ice=dict(ior='ice',absorb='ice',density=1.,alpha=.0), ice_rough=dict(ior='ice',absorb='glacier',density=1.,alpha=.10), icicle=dict(ior='ice',absorb='ice',density=1.,alpha=.015,dispersive=False,wobble=.10,wobble_scale=22.),
 ice_block=dict(ior='ice',absorb='glacier',density=2.5,alpha=.03,wobble=.12,wobble_scale=9.), crown=dict(ior='crown',absorb='clear',alpha=0.), lead_crystal=dict(ior='flint',absorb='none',alpha=0.), gem_ice=dict(ior='diamond',absorb='none',alpha=0.),
 glass_red=dict(ior='crown',absorb='ruby'), glass_green=dict(ior='crown',absorb='bottle'), glass_blue=dict(ior='crown',absorb='cobalt'), glass_amber=dict(ior='crown',absorb='amber'), frosted=dict(ior='crown',absorb='clear',alpha=.25))
