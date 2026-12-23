"""港区画の材質。OKLCH。船腹の板は UV(長さ,胴回り) メートルで板筋が出る"""
import os,sys
from core.mats import siding, wood, paint, vplank
def hull(a,b,**k): return siding(a,b,**dict(dict(cw=6.5,ch=.21,off=.41,lap=.35,celld=.010,mortar=.014,jit=.45,rough=.38,f0=.05,dust=.04,stain=.28,nh=.0008),**k))
MATS=dict(
 harbor_hull_tar=hull((.25,.022,50),(.18,.018,45)), harbor_hull_cream=hull((.80,.055,88),(.73,.06,85)), harbor_hull_red=hull((.42,.13,28),(.35,.115,27)), harbor_hull_blue=hull((.41,.085,248),(.34,.075,250)),
 harbor_hull_green=hull((.42,.075,162),(.35,.065,165)), harbor_hull_white=hull((.87,.018,90),(.80,.022,85)), harbor_hull_ochre=hull((.68,.10,72),(.60,.095,68)), harbor_hull_oak=hull((.50,.065,62),(.40,.055,56)),
 harbor_hull_boot=hull((.40,.11,32),(.32,.09,30),ch=.5,stain=.4,rough=.5), harbor_iron_hull=dict(a=(.24,.02,255),b=(.19,.018,260),m=(.15,.02,280),cw=2.4,ch=.9,off=.5,mortar=.012,celld=.004,jit=.35,su=6,sv=6,ncol=.3,nh=.0006,rough=.35,f0=.06,stain=.3,dust=.04),
 harbor_deck=dict(a=(.60,.05,76),b=(.50,.05,70),m=(.22,.02,290),cw=5.,ch=.15,off=.43,mortar=.010,celld=.006,jit=.6,su=1.5,sv=24,ncol=.35,nh=.0006,rough=.6,stain=.2,dust=.7),
 harbor_spar=wood((.56,.085,64),(.46,.075,58),rough=.34,dust=.35), harbor_spar_white=paint((.86,.03,88)), harbor_rig=dict(a=(.24,.018,60),b=(.17,.014,55),rough=.7,su=20,sv=20,ncol=.5), harbor_line=dict(a=(.60,.05,76),b=(.48,.05,68),rough=.85,su=20,sv=20,ncol=.6,dust=.4),
 harbor_sail=dict(a=(.85,.038,86),b=(.74,.042,80),su=2.2,sv=16,ncol=.5,nh=.004,rough=.85,sheen=.1,stain=.25,dust=.3), harbor_sail_tan=dict(a=(.50,.10,42),b=(.40,.09,38),su=2.2,sv=16,ncol=.5,nh=.004,rough=.85,sheen=.1,stain=.25,dust=.3),
 harbor_floe=dict(a=(.90,.022,238),b=(.80,.035,235),snow=.7,rough=.7,su=1.1,sv=1.1,ncol=.6,nh=.012,glint=.6,stain=.12), harbor_rim=dict(a=(.93,.014,238),b=(.86,.025,236),snow=1,rough=.8,su=4,sv=4,ncol=.6,nh=.02,glint=.8,stain=.06),
 harbor_path=dict(a=(.72,.030,248),b=(.83,.022,244),rough=.75,su=1.4,sv=1.4,ncol=1.1,nh=.012,stain=.2,dust=.16),harbor_slush=dict(a=(.64,.032,250),b=(.77,.026,246),rough=.7,su=1.6,sv=1.6,ncol=1.2,nh=.012,stain=.25,dust=.10),harbor_step=dict(a=(.70,.040,248),b=(.60,.050,252),rough=.85,su=.6,sv=.6,ncol=.6,nh=.004),harbor_thin2=dict(a=(.60,.040,238),b=(.46,.046,243),rough=.38,f0=.03,su=1.3,sv=1.3,ncol=.9,nh=.004,stain=.35,dust=.5),harbor_floe2=dict(a=(.80,.028,236),b=(.66,.042,240),snow=.35,rough=.6,su=1.4,sv=1.4,ncol=.85,nh=.010,glint=.4,stain=.22,dust=.6),harbor_floe3=dict(a=(.66,.045,232),b=(.52,.055,236),rough=.30,f0=.035,su=1.6,sv=1.6,ncol=.9,nh=.006,stain=.25,dust=.45),
 harbor_thin=dict(a=(.42,.045,236),b=(.31,.045,242),rough=.22,f0=.03,su=.9,sv=.9,ncol=.9,nh=.003,stain=.45,dust=.24),
 harbor_wetstone=dict(a=(.40,.022,250),b=(.27,.022,262),m=(.18,.02,280),cw=1.35,ch=.55,off=.5,mortar=.016,jit=.9,celld=.012,su=6,sv=6,ncol=.45,nh=.004,rough=.35,f0=.05,stain=.45,dust=.12),
 harbor_weed=dict(a=(.30,.05,140),b=(.20,.035,150),su=5,sv=9,ncol=.9,nh=.01,rough=.35,f0=.05,stain=.3), harbor_block=dict(a=(.62,.02,78),b=(.44,.022,262),su=5,sv=5,ncol=.5,nh=.004,rough=.75,stain=.35,dust=.5),
 harbor_setts=dict(a=(.46,.022,265),b=(.33,.022,260),m=(.72,.02,250),cw=.24,ch=.17,off=.5,mortar=.034,jit=1.,celld=.02,su=14,sv=14,ncol=.35,nh=.002,rough=.36,f0=.05,warp=.02,stain=.25,dust=.45),
 harbor_net=dict(a=(.44,.06,60),b=(.30,.05,50),su=9,sv=9,ncol=.8,nh=.004,rough=.9,dust=.4), harbor_net_blue=dict(a=(.42,.06,220),b=(.32,.05,228),su=9,sv=9,ncol=.8,nh=.004,rough=.9,dust=.4),
 harbor_newwood=wood((.76,.075,76),(.66,.075,70),dust=.35), harbor_coal=dict(a=(.20,.015,270),b=(.14,.012,265),rough=.4,f0=.06,su=9,sv=9,ncol=.8,nh=.02,dust=.6), harbor_funnel=paint((.52,.15,32)), harbor_gilt=paint((.78,.125,86),rough=.25,f0=.45),
 harbor_duck=dict(a=(.36,.045,62),b=(.26,.035,55),su=30,sv=30,ncol=.7,rough=.7), harbor_duck_g=dict(a=(.34,.09,160),b=(.28,.08,175),rough=.3), harbor_gull=dict(a=(.90,.01,240),b=(.84,.014,245),rough=.7,su=20,sv=20), harbor_gullw=dict(a=(.62,.018,250),b=(.54,.02,255),rough=.7,su=20,sv=20), harbor_bill=paint((.72,.15,70)),
 harbor_flag_r=dict(a=(.50,.17,26),b=(.43,.15,25),su=3,sv=3,ncol=.4,rough=.8,sheen=.25), harbor_flag_w=dict(a=(.88,.025,88),b=(.82,.03,85),su=3,sv=3,ncol=.4,rough=.8,sheen=.25), harbor_flag_b=dict(a=(.42,.12,255),b=(.36,.11,258),su=3,sv=3,ncol=.4,rough=.8,sheen=.25), harbor_flag_y=dict(a=(.80,.14,88),b=(.74,.14,85),su=3,sv=3,ncol=.4,rough=.8,sheen=.25),
)
