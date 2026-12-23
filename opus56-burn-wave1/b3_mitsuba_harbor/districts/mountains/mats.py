"""山の区画の材質。UV: 雪=水平メートル、岩=(走向方向, 標高)メートル"""
MATS=dict(
 mountains_snow=dict(a=(.95,.012,240),b=(.92,.02,252),snow=1,rough=.85,su=.035,sv=.05,ncol=.5,nh=.35,stain=.05),
 mountains_debris=dict(a=(.90,.018,245),b=(.80,.022,255),snow=.9,rough=.8,su=.25,sv=.25,ncol=.8,nh=.30,stain=.10),
 mountains_rock=dict(a=(.52,.030,285),b=(.27,.030,272),su=.06,sv=.26,ncol=.95,nh=1.5,rough=.88,stain=.35,dust=.50),
 mountains_rock2=dict(a=(.56,.045,55),b=(.30,.032,320),su=.06,sv=.30,ncol=.95,nh=1.3,rough=.88,stain=.35,dust=.48),
 mountains_fir=dict(a=(.31,.042,160),b=(.22,.036,178),su=1.2,sv=1.2,ncol=.9,nh=.05,rough=.9,dust=.42,stain=.2),
 mountains_fir_snow=dict(a=(.33,.035,170),b=(.23,.03,190),su=1.2,sv=1.2,ncol=.9,nh=.05,rough=.9,dust=.62,stain=.2),
 mountains_ice=dict(a=(.90,.034,225),b=(.68,.075,233),su=.14,sv=.03,ncol=.8,nh=.4,rough=.35,f0=.03,dust=.62,stain=.1),
 mountains_steam=dict(a=(.985,.005,245),b=(.975,.006,250),su=.8,sv=.8,ncol=.3,stain=0,rough=.95,f0=.02),
 mountains_path=dict(a=(.60,.034,262),b=(.44,.036,266),snow=.12,su=.9,sv=.9,ncol=.9,nh=.03,rough=.7,stain=.2),
 mountains_ski=dict(a=(.78,.026,256),b=(.70,.028,260),snow=.5,su=.5,sv=.5,ncol=.6,nh=.02,rough=.7),
 mountains_track=dict(a=(.66,.03,258),b=(.56,.03,262),snow=.4,su=.5,sv=2.,ncol=.6,nh=.02,rough=.6,stain=.15),
)
for _n,_d in(('t1',.58),('t2',.67),('t3',.78),('near',.62)): MATS['mountains_fir_'+_n]=dict(MATS['mountains_fir'],dust=_d,su=2.,sv=2.)
for _n in('mountains_rock','mountains_rock2'): MATS[_n+'_edge']=dict(MATS[_n],dust=.80)
from core.mats import MATS as _B
MATS['mountains_block']=dict(_B['ashlar'],cw=2.1,ch=.95,mortar=.10)   # 遠目に読める大きな切石
def _spd():
    # 月光: 暗所視と青い夜の色順応を含めた見かけの色として 7600K の分光を登録(mitsuba 側の spd 表へ追記)
    try:
        from core import spd;spd.LIGHT.setdefault('mountains_moon',spd.norm(spd.planck(7600)))
    except Exception: pass
_spd()
