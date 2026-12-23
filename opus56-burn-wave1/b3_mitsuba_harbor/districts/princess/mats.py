"""姫区画の材質。肌・虹彩などは「面ごとの乱数R(0..1)」を色の連続変化に使う: BSDF は a,b を .5+.55*(R-.5) で混ぜるので、R=0→c0, R=1→c1 になるよう a,b を外挿して定義する"""
import numpy as np
def _ab(c0,c1):
    lab=lambda c:np.array([c[0],c[1]*np.cos(np.radians(c[2])),c[1]*np.sin(np.radians(c[2]))]);p,q=lab(c0),lab(c1);k=.225/.55;a,b=p-k*(q-p),q+k*(q-p)
    f=lambda l:(float(np.clip(l[0],.08,.97)),float(np.hypot(l[1],l[2])),float(np.degrees(np.arctan2(l[2],l[1]))%360));return dict(a=f(a),b=f(b))
def ramp(c0,c1,**k): return dict(_ab(c0,c1),ncol=0.,stain=0.,nh=0.,su=1.,sv=1.,**k)
SKIN0=(.865,.043,62);SKIN1=(.70,.125,27);SKIN_L=(.80,.072,44)
MATS=dict(
 princess_skin=ramp(SKIN0,SKIN1,rough=.50,f0=.030,sss=.42),
 princess_lip=ramp(SKIN_L,(.585,.140,18),rough=.34,f0=.034,sss=.35),
 princess_lidline=ramp(SKIN_L,(.34,.055,40),rough=.5,f0=.03,sss=.2),
 princess_iris=ramp((.16,.035,255),(.72,.085,232),rough=.05,f0=.035), princess_pupil=dict(a=(.10,.012,280),b=(.11,.012,280),rough=.05,f0=.035,ncol=0,stain=0),
 princess_sclera=ramp((.905,.012,85),(.74,.060,25),rough=.09,f0=.035,sss=.25), princess_caruncle=dict(a=(.70,.095,22),b=(.66,.10,20),rough=.15,f0=.04,sss=.4,ncol=0,stain=0),
 princess_brow=dict(a=(.50,.060,65),b=(.42,.055,60),rough=.55,ncol=.2,stain=0,su=2,sv=2), princess_lash=dict(a=(.26,.035,50),b=(.21,.03,45),rough=.45,ncol=.2,stain=0,su=2,sv=2),
 princess_nail=ramp((.86,.045,50),(.76,.085,25),rough=.22,f0=.04,sss=.35),
 princess_hair=dict(a=(.83,.085,84),b=(.66,.085,73),rough=.36,f0=.05,su=9.,sv=2600.,ncol=.55,nh=.00009,stain=.10,sheen=.12), princess_hair_d=dict(a=(.62,.075,72),b=(.50,.07,66),rough=.5,f0=.045,su=9.,sv=900.,ncol=.6,nh=.0001,stain=.1),
 princess_dress=dict(a=(.83,.038,232),b=(.76,.045,236),rough=.52,f0=.05,su=420,sv=420,ncol=.22,nh=.00005,sheen=.45,stain=.04), princess_dress_in=dict(a=(.80,.025,240),b=(.72,.03,245),rough=.8,su=300,sv=300,ncol=.2,nh=.00005,sheen=.2,stain=.05),
 princess_satin=dict(a=(.74,.060,240),b=(.66,.065,244),rough=.34,f0=.06,su=500,sv=60,ncol=.2,nh=.00004,sheen=.3,stain=.03),
 princess_silver=dict(a=(.90,.012,250),b=(.82,.014,250),metal=1,rough=.24,su=60,sv=60,ncol=.3,stain=.05), princess_thread=dict(a=(.93,.014,240),b=(.84,.018,242),metal=.55,rough=.34,su=900,sv=900,ncol=.4,stain=0), princess_gold=dict(a=(.82,.12,88),b=(.74,.115,80),metal=1,rough=.26,su=60,sv=60,ncol=.3,stain=.05),
 princess_cape=dict(a=(.375,.135,14),b=(.315,.120,10),rough=.78,f0=.03,su=240,sv=240,ncol=.25,nh=.00008,sheen=.55,stain=.08), princess_cape_in=dict(a=(.60,.085,20),b=(.53,.085,18),rough=.42,f0=.05,su=300,sv=300,ncol=.2,nh=.00004,sheen=.3,stain=.05),
 princess_fur=dict(a=(.93,.018,80),b=(.84,.028,75),rough=.7,f0=.04,su=40,sv=40,ncol=.3,stain=.05,sheen=.3,sss=.3), princess_furbase=dict(a=(.84,.025,78),b=(.76,.03,72),rough=.9,su=300,sv=300,ncol=.5,nh=.0004,stain=.1,sss=.3),
 princess_leather=dict(a=(.42,.060,45),b=(.33,.055,40),rough=.40,f0=.045,su=120,sv=120,ncol=.4,nh=.00010,stain=.15), princess_sole=dict(a=(.26,.03,50),b=(.20,.025,45),rough=.7,su=80,sv=80,ncol=.4,nh=.0002,dust=.2), princess_ribbon=dict(a=(.42,.145,16),b=(.36,.13,12),rough=.30,f0=.055,su=700,sv=40,ncol=.2,nh=.00003,sheen=.3,stain=0),
 princess_brass=dict(a=(.78,.115,86),b=(.66,.105,78),metal=1,rough=.30,su=70,sv=70,ncol=.5,stain=.2), princess_wood=dict(a=(.46,.07,55),b=(.36,.06,50),rough=.4,su=20,sv=500,ncol=.6,nh=.00008,stain=.1), princess_wax=dict(a=(.90,.05,85),b=(.86,.06,80),rough=.45,sss=.5,ncol=.2),
 princess_fox=dict(a=(.94,.016,85),b=(.85,.024,78),rough=.75,f0=.035,su=30,sv=30,ncol=.35,stain=.05,sheen=.25,sss=.3), princess_fox_g=dict(a=(.80,.022,75),b=(.70,.026,70),rough=.8,su=60,sv=60,ncol=.4,stain=.08,sss=.3), princess_fox_dark=dict(a=(.20,.018,50),b=(.15,.015,45),rough=.28,f0=.05,su=300,sv=300,ncol=.4,nh=.0001,stain=0), princess_fox_pink=dict(a=(.80,.06,28),b=(.74,.07,25),rough=.7,sss=.4,ncol=.3), princess_fox_eye=dict(a=(.17,.03,55),b=(.14,.025,50),rough=.05,f0=.04,ncol=0,stain=0),
 princess_snow_press=dict(a=(.93,.013,242),b=(.89,.017,248),snow=.94,rough=.62,su=34,sv=34,ncol=.35,nh=.0009,glint=.6,stain=.03),
)
GLASS=dict(princess_pane=dict(ior='crown',absorb='clear',alpha=0.,wobble=.02,wobble_scale=40.), princess_frost=dict(ior='crown',absorb='clear',alpha=.18))
