"""姫区画の材質。肌・唇・まぶたの縁・虹彩などの連続した色は、OKLab で等間隔に刻んだ材質の段(LV)へ面ごとに誤差拡散風のディザで割り当てる(頂点色が分光モードで使えないため)"""
import numpy as np
LV=dict(princess_skin=22,princess_lip=16,princess_lidline=16,princess_iris=20,princess_sclera=10,princess_nail=8)
def ramp(c0,c1,**k): return (c0,c1,k)
def _mix(c0,c1,t):
    lab=lambda c:np.array([c[0],c[1]*np.cos(np.radians(c[2])),c[1]*np.sin(np.radians(c[2]))]);l=lab(c0)*(1-t)+lab(c1)*t;return (float(l[0]),float(np.hypot(l[1],l[2])),float(np.degrees(np.arctan2(l[2],l[1]))%360))
SKIN0=(.865,.043,62);SKIN1=(.70,.125,27);SKIN_L=(.80,.072,44)
MATS=dict(
 princess_skin=ramp(SKIN0,SKIN1,rough=.50,f0=.030,sss=.42),
 princess_lip=ramp(SKIN_L,(.60,.125,20),rough=.34,f0=.034,sss=.35),
 princess_lidline=ramp(SKIN_L,(.34,.055,40),rough=.5,f0=.03,sss=.2),
 princess_iris=ramp((.17,.045,255),(.68,.105,236),rough=.05,f0=.035), princess_pupil=dict(a=(.10,.012,280),b=(.11,.012,280),rough=.05,f0=.035,ncol=0,stain=0),
 princess_sclera=ramp((.905,.012,85),(.74,.060,25),rough=.09,f0=.035,sss=.25), princess_caruncle=dict(a=(.70,.095,22),b=(.66,.10,20),rough=.15,f0=.04,sss=.4,ncol=0,stain=0),
 princess_brow=dict(a=(.65,.068,70),b=(.56,.066,66),rough=.55,ncol=.2,stain=0,su=2,sv=2), princess_lash=dict(a=(.26,.035,50),b=(.21,.03,45),rough=.45,ncol=.2,stain=0,su=2,sv=2),
 princess_nail=ramp((.86,.045,50),(.76,.085,25),rough=.22,f0=.04,sss=.35),
 princess_hair=dict(a=(.92,.066,94),b=(.79,.076,86),rough=.36,f0=.05,su=9.,sv=2600.,ncol=.55,nh=.00009,stain=.10,sheen=.12), princess_hair_d=dict(a=(.83,.070,91),b=(.71,.074,84),rough=.5,f0=.045,su=9.,sv=900.,ncol=.6,nh=.0001,stain=.1),
 princess_band=dict(a=(.68,.082,243),b=(.61,.090,246),rough=.40,f0=.055,su=420,sv=420,ncol=.22,nh=.00005,sheen=.4,stain=.03), princess_dress=dict(a=(.88,.040,228),b=(.68,.088,238),rough=.52,f0=.05,su=420,sv=420,ncol=.22,nh=.00005,sheen=.45,stain=.04), princess_dress_in=dict(a=(.80,.025,240),b=(.72,.03,245),rough=.8,su=300,sv=300,ncol=.2,nh=.00005,sheen=.2,stain=.05),
 princess_satin=dict(a=(.74,.060,240),b=(.66,.065,244),rough=.34,f0=.06,su=500,sv=60,ncol=.2,nh=.00004,sheen=.3,stain=.03),
 princess_catch=dict(a=(.975,.030,80),b=(.970,.032,80),rough=.35,f0=.05,ncol=0,stain=0),
 princess_crown=dict(a=(.975,.012,235),b=(.955,.014,240),metal=.30,rough=.30,f0=.08,su=60,sv=60,ncol=.2,stain=.02), princess_fox_tan=dict(a=(.80,.050,68),b=(.71,.060,62),rough=.75,f0=.035,su=30,sv=30,ncol=.35,stain=.05,sheen=.2,sss=.4),
 princess_silver=dict(a=(.90,.012,250),b=(.82,.014,250),metal=1,rough=.24,su=60,sv=60,ncol=.3,stain=.05), princess_thread=dict(a=(.97,.012,235),b=(.92,.014,240),metal=.25,rough=.34,su=900,sv=900,ncol=.4,stain=0), princess_gold=dict(a=(.82,.12,88),b=(.74,.115,80),metal=1,rough=.26,su=60,sv=60,ncol=.3,stain=.05),
 princess_cape=dict(a=(.375,.135,14),b=(.315,.120,10),rough=.78,f0=.03,su=240,sv=240,ncol=.25,nh=.00008,sheen=.55,stain=.08), princess_cape_in=dict(a=(.60,.085,20),b=(.53,.085,18),rough=.42,f0=.05,su=300,sv=300,ncol=.2,nh=.00004,sheen=.3,stain=.05),
 princess_fur=dict(a=(.965,.016,228),b=(.915,.018,235),rough=.7,f0=.04,su=40,sv=40,ncol=.3,stain=.02,sheen=.3,sss=.5), princess_furbase=dict(a=(.945,.016,230),b=(.90,.018,238),rough=.9,su=300,sv=300,ncol=.5,nh=.0004,stain=.1,sss=.3),
 princess_leather=dict(a=(.42,.060,45),b=(.33,.055,40),rough=.40,f0=.045,su=120,sv=120,ncol=.4,nh=.00010,stain=.15), princess_sole=dict(a=(.26,.03,50),b=(.20,.025,45),rough=.7,su=80,sv=80,ncol=.4,nh=.0002,dust=.2), princess_ribbon=dict(a=(.42,.145,16),b=(.36,.13,12),rough=.30,f0=.055,su=700,sv=40,ncol=.2,nh=.00003,sheen=.3,stain=0),
 princess_brass=dict(a=(.78,.115,86),b=(.66,.105,78),metal=1,rough=.30,su=70,sv=70,ncol=.5,stain=.2), princess_wood=dict(a=(.46,.07,55),b=(.36,.06,50),rough=.4,su=20,sv=500,ncol=.6,nh=.00008,stain=.1), princess_wax=dict(a=(.90,.05,85),b=(.86,.06,80),rough=.45,sss=.5,ncol=.2),
 princess_fox=dict(a=(.970,.014,228),b=(.925,.017,236),rough=.75,f0=.035,su=30,sv=30,ncol=.35,stain=.05,sheen=.25,sss=.5), princess_fox_g=dict(a=(.80,.022,75),b=(.70,.026,70),rough=.8,su=60,sv=60,ncol=.4,stain=.08,sss=.3), princess_fox_dark=dict(a=(.20,.018,50),b=(.15,.015,45),rough=.28,f0=.05,su=300,sv=300,ncol=.4,nh=.0001,stain=0), princess_fox_pink=dict(a=(.80,.06,28),b=(.74,.07,25),rough=.7,sss=.4,ncol=.3), princess_fox_eye=dict(a=(.17,.03,55),b=(.14,.025,50),rough=.05,f0=.04,ncol=0,stain=0),
 princess_grain=dict(a=(.97,.012,232),b=(.94,.014,238),rough=.16,f0=.045,sss=.45,ncol=.2,su=200,sv=200,stain=0),
 princess_snow_press=dict(a=(.93,.013,242),b=(.89,.017,248),snow=.94,rough=.62,su=34,sv=34,ncol=.35,nh=.0009,glint=.6,stain=.03),
)
for _n,_k in LV.items():
    _c0,_c1,_o=MATS.pop(_n)
    _c=_mix(_c0,_c1,.3);MATS[_n]=dict(dict(a=_c,b=_c,ncol=0.,stain=0.,nh=0.),**_o)   # 単色の別名
    for _i in range(_k): _c=_mix(_c0,_c1,_i/(_k-1));MATS[f'{_n}{_i:02d}']=dict(dict(a=_c,b=_c,ncol=0.,stain=0.,nh=0.,su=1.,sv=1.,jit=0.),**_o)
# 締まった雪・風が削って出た古い雪(粒が粗く、吸収が増えてやや暗く青い。表面は固くなめらか)。t=1/8..1 の8段
for _i in range(8):
    _t=(_i+1)/8;MATS[f'princess_firn{_i}']=dict(a=(.660-.10*max(_t-.5,0)*2,.056,252),b=(.615-.10*max(_t-.5,0)*2,.060,255),snow=1-.88*_t,rough=.42,f0=.034,su=30,sv=30,ncol=.35,nh=.0013*(1-.5*_t),glint=1.-.4*_t,stain=.02)
MATS['princess_cob']=dict(a=(.37,.026,268),b=(.25,.024,258),rough=.36,f0=.04,dust=0,su=22,sv=22,ncol=.45,nh=.0016,stain=.22)   # 轍の底の丸石(street_cob に合わせた自前の材質)
GLASS=dict(princess_pane=dict(ior='crown',absorb='clear',alpha=0.,dispersive=False,wobble=.02,wobble_scale=40.), princess_frost=dict(ior='crown',absorb='clear',alpha=.18))
