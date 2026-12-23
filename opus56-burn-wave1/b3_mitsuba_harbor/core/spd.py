"""分光データ(360..830nm, 5nm刻み 95点)。出典と近似の範囲は METHOD.md に記載。"""
import numpy as np
W=np.arange(360,831,5.);N=len(W)
def _y():
    # CIE1931 y(λ) の Wyman et al. 2013 多葉近似
    g=lambda x,m,a,b:np.exp(-.5*((x-m)*np.where(x<m,a,b))**2);return .821*g(W,568.8,.0213,.0247)+.286*g(W,530.9,.0613,.0322)
Y=_y()
def planck(T): l=W*1e-9;return 1/(l**5*(np.exp(1.4387769e-2/(l*T))-1))
def norm(s): return s/((s*Y).sum()/Y.sum())   # 視感効率で重み付けした平均=1 → L がそのまま輝度の相対値
def _g(m,s): return np.exp(-.5*((W-m)/s)**2)
LIGHT=dict(
 candle=norm(planck(1880)), oil=norm(planck(2050)), gas=norm(planck(2940)/planck(2940)[39]+.275*_g(548,42)),   # ガスマントル灯: 2940K の白熱+マントルの緑の発光帯(幅は手合わせ)
  window=norm(planck(2450)), window_dim=norm(planck(2150)), tungsten=norm(planck(2750)), hearth=norm(planck(1650)),
 lantern_red=norm(planck(2100)*(1/(1+np.exp(-(W-600)/9.)))+1e-3*planck(2100)), lantern_green=norm(planck(2600)*_g(520,28)+1e-3*planck(2600)), lantern_blue=norm(planck(2900)*_g(462,30)+2e-2*planck(2900)),
 sodium=norm(_g(589.3,3.)+.012), arc=norm(planck(5200)), moon=norm(planck(4150)), lighthouse=norm(planck(3300)), paper_pink=norm(planck(2400)*(1/(1+np.exp(-(W-575)/16.))+.10)),
 stained_blue=norm(planck(2500)*(_g(455,32)+.06)), stained_gold=norm(planck(2300)*(1/(1+np.exp(-(W-540)/12.))+.02)))
# 氷・水の虚部屈折率(対数補間用の節点)。Warren&Brandt 2008(氷) / Pope&Fry 1997・Kou 1993(水) の代表値を記憶から起こした近似(未照合)
_iw=[360,390,420,450,500,550,600,650,700,750,800,830];_ik=[2.0e-11,2.0e-11,3.5e-11,9.2e-11,5.9e-10,2.29e-9,5.73e-9,1.3e-8,2.9e-8,5.9e-8,1.34e-7,1.6e-7]
_ww=[360,400,420,440,480,500,550,600,650,700,750,800,830];_wa=[.0114,.0066,.0045,.0064,.0127,.0204,.0565,.222,.34,.624,2.47,1.96,2.9]
K_ICE=np.exp(np.interp(W,_iw,np.log(_ik)));A_ICE=4*np.pi*K_ICE/(W*1e-9);A_WATER=np.exp(np.interp(W,_ww,np.log(_wa)))
# 積雪アルベド: 光学粒径 r=0.55mm(ざらめ寄り)の漸近近似 exp(-b sqrt(α r)) と微量の煤
SNOW=np.exp(-6.4*np.sqrt((A_ICE+.004)*.55e-3)-.012)*.985
# 湾内水の拡散反射率 R≈.33 b_b/(a+b_b)(黄色物質つき)
_bb=.0019*(500/W)**.9+.004;_a=A_WATER+.12*np.exp(-.014*(W-440));WATER_BODY=.33*_bb/(_a+_bb)*.9
ABSORB=dict(none=np.zeros(N), ice=A_ICE, water=A_WATER,
 glacier=A_ICE*6+.15*np.exp(-.012*(W-400)),
 bottle=60*(1-_g(525,45))+8, amber=90/(1+np.exp((W-560)/18.))+2, ruby=140/(1+np.exp((W-605)/8.))+1.5, cobalt=70*(1-_g(455,38))+3, clear=.3+.4*_g(380,20))
IOR=dict(ice=(1.3018,.00335), water=(1.3240,.00310), crown=(1.5046,.00420), flint=(1.6032,.01265), crystal=(1.5820,.01060), diamond=(2.3818,.01210))
