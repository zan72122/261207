"""street 区画の材質。L,C,H は OKLCH"""
_c=dict(su=14,sv=14,ncol=.4,nh=.0015,stain=.2)
MATS=dict(
 street_cob=dict(a=(.40,.022,268),b=(.27,.02,258),rough=.24,f0=.05,dust=.05,su=22,sv=22,ncol=.45,nh=.0016,stain=.25),
 street_cobtex=dict(a=(.42,.02,270),b=(.30,.022,262),m=(.62,.02,255),cw=.17,ch=.13,off=.5,mortar=.04,jit=1.,celld=.02,su=16,sv=16,ncol=.3,nh=.002,rough=.26,f0=.05,warp=.02,stain=.3,dust=.12),
 street_slush=dict(a=(.50,.02,262),b=(.68,.018,255),snow=.30,rough=.20,f0=.03,su=9,sv=9,ncol=.9,nh=.004,stain=.25),
 street_stone=dict(a=(.62,.016,78),b=(.44,.018,275),su=38,sv=38,ncol=1.,nh=.0022,rough=.74,stain=.42,dust=.42),
 street_kerb=dict(a=(.60,.016,75),b=(.46,.018,275),su=30,sv=30,ncol=.7,nh=.001,rough=.6,stain=.25,dust=.35),
 street_flag=dict(a=(.55,.018,265),b=(.42,.02,270),m=(.62,.018,255),cw=.62,ch=.46,off=.45,mortar=.025,jit=.9,celld=.008,su=10,sv=10,ncol=.4,nh=.0015,rough=.34,f0=.045,stain=.3,dust=.25),
 street_soot=dict(a=(.62,.012,265),b=(.42,.015,280),snow=.45,rough=.85,su=9,sv=9,ncol=.9,nh=.002,stain=.3),
 street_timber=dict(a=(.27,.03,50),b=(.19,.025,45),su=2.,sv=36,ncol=.5,nh=.001,rough=.6,stain=.2,dust=.2),
 street_wallpaper=dict(a=(.74,.07,75),b=(.66,.08,62),su=8,sv=8,ncol=.5,rough=.9,stain=.1), street_wallgreen=dict(a=(.58,.06,150),b=(.50,.06,155),su=8,sv=8,ncol=.5,rough=.9,stain=.1), street_wallred=dict(a=(.52,.11,30),b=(.45,.10,28),su=8,sv=8,ncol=.5,rough=.9,stain=.1), street_wallblue=dict(a=(.60,.05,240),b=(.52,.05,245),su=8,sv=8,ncol=.5,rough=.9,stain=.1),
 street_bread=dict(a=(.66,.115,68),b=(.48,.10,52),su=18,sv=18,ncol=.9,nh=.002,rough=.55,stain=.4), street_icing=dict(a=(.92,.02,60),b=(.86,.05,20),su=9,sv=9,ncol=.3,rough=.35), street_choc=dict(a=(.34,.05,45),b=(.26,.04,40),su=9,sv=9,ncol=.3,rough=.35),
 street_orange=dict(a=(.72,.16,58),b=(.66,.16,50),su=60,sv=60,ncol=.3,nh=.0008,rough=.4), street_apple=dict(a=(.50,.18,26),b=(.62,.13,95),su=6,sv=6,ncol=.9,rough=.25), street_cat=dict(a=(.36,.05,55),b=(.24,.03,50),su=30,sv=30,ncol=.8,nh=.001,rough=.8,sheen=.3),
 street_plankdeep=dict(a=(.34,.055,196),b=(.27,.05,200),m=(.18,.02,250),cw=3.4,ch=.16,off=.37,mortar=.012,jit=.55,celld=.012,lap=.9,su=1.2,sv=22,ncol=.30,nh=.0010,rough=.62,stain=.22,dust=.2), street_trimdeep=dict(a=(.40,.045,190),b=(.34,.04,195),su=2,sv=9,ncol=.3,nh=.0004,rough=.5,stain=.12,dust=.25),
 street_milk=dict(a=(.90,.018,225),b=(.80,.030,230),su=34,sv=34,ncol=.9,rough=.8), street_lead=dict(a=(.52,.016,262),b=(.42,.018,265),su=9,sv=9,ncol=.5,rough=.5,stain=.3), street_crust=dict(a=(.56,.115,55),b=(.42,.095,46),su=16,sv=16,ncol=.8,nh=.0015,rough=.42,stain=.3), street_crumb=dict(a=(.84,.065,82),b=(.78,.07,78),su=30,sv=30,ncol=.5,rough=.75), street_flour=dict(a=(.90,.03,85),b=(.70,.09,68),su=26,sv=26,ncol=1.1,rough=.8),
 street_skin=dict(a=(.80,.055,52),b=(.77,.06,48),su=6,sv=6,ncol=.2,rough=.5), street_blush=dict(a=(.66,.10,28),b=(.64,.10,28),su=6,sv=6,ncol=.2,rough=.5), street_catw=dict(a=(.88,.018,80),b=(.80,.02,75),su=30,sv=30,ncol=.6,nh=.001,rough=.8,sheen=.3), street_catb=dict(a=(.24,.02,285),b=(.18,.018,280),su=30,sv=30,ncol=.6,nh=.001,rough=.6,sheen=.4),
 street_wax=dict(a=(.88,.05,85),b=(.82,.06,80),rough=.4,sss=.3), street_foil=dict(a=(.80,.11,88),b=(.70,.10,80),metal=1,rough=.3,su=40,sv=40,ncol=.3,nh=.0004), street_purple=dict(a=(.40,.11,310),b=(.33,.10,312),su=60,sv=60,ncol=.3,rough=.8,sheen=.3), street_teal=dict(a=(.50,.08,200),b=(.42,.07,205),su=60,sv=60,ncol=.3,rough=.7,sheen=.2),
)
GLASS=dict(street_icemilk=dict(ior='ice',absorb='glacier',density=1.4,alpha=.12,wobble=.10,wobble_scale=16.), street_ice=dict(ior='ice',absorb='glacier',density=1.6,alpha=.012,wobble=.08,wobble_scale=14.), street_pane=dict(ior='crown',absorb='clear',alpha=0.))
