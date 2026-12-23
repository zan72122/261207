"""町の人の複製元(中景・遠景用、寄りは20m以上を想定)。冬の外套・帽子・襟巻の人物。足元が原点、正面は -Y。
folk(rng, pose='stand'|'walk'|'carry'|'skate'|'row'|'child', h=1.65) → build 済み mesh。約3千三角"""
import numpy as np
from .mb import *
def _limb(m,pts,rad,mat,n=8): m.sweep(spline(pts,7),[(np.cos(a),np.sin(a)) for a in np.linspace(0,2*np.pi,n+1)[:-1]],mat,scl=np.interp(np.linspace(0,1,7),np.linspace(0,1,len(rad)),rad),up=(1,0,.01))
def folk(rng,pose='stand',h=1.65,coat=None,hat=None):
    m=MB(int(rng.integers(1<<30)));pk=lambda s:s[int(rng.integers(len(s)))];fem=rng.random()<.5
    if pose=='child': h=min(h,1.15);pose=pk(['stand','walk'])
    coat=coat or pk(['cloth_red','cloth_blue','door_green','curtain_red','wood_dark','trim_blue','trim_dark','wood_mid','leaf_red','canvas_green']);s=h/1.65;st=dict(walk=.22,skate=.26).get(pose,.05)*rng.uniform(.8,1.15);sw=rng.choice([-1,1])
    hip=.86
    for k in(-1,1):
        f=k*sw*st;_limb(m,[(k*.085,0,hip),(k*.09,-f*(.22 if fem else .45)-.02,.50),(k*.09,-f*.85,.09)],[.080,.060,.048],'trim_dark' if not fem else 'wood_dark');m.sphere((k*.09,-f*.85-.05,.05),(.05,.12,.055),'timber_tar',8,6)
    long=.50 if not fem else .22
    prof=[(.0,long),(.215 if fem else .19,long),(.20 if fem else .185,long+.02),(.165,.95),(.155,1.05),(.185,1.25),(.175,1.36),(.09,1.44),(.06,1.47)];m.lathe(prof,14,coat,M=scale(1.12,.98,1),caps=False)
    m.lathe([(.158,.97),(.163,.99),(.163,1.03),(.158,1.05)],14,'wood_dark',M=scale(1.13,1.0,1),caps=False);m.tube([(.09*np.cos(a)*1.05,.085*np.sin(a),1.455+.012*np.sin(a*3)) for a in np.linspace(0,2*np.pi,11)[:-1]],.036,pk(['cloth_cream','cloth_red','gold_paint','cloth_blue']),n=6,closed=True)
    # 腕
    A={'stand':[((.20,0,1.34),(.27,.01,1.10),(.23,-.10,.90))]*2,'walk':[((.20,0,1.34),(.27,.10,1.10),(.25,.16*1,.92)),((.20,0,1.34),(.27,-.06,1.10),(.24,-.24,.96))],'skate':[((.20,0,1.34),(.38,.05,1.18),(.52,.0,1.05))]*2,'carry':[((.20,0,1.34),(.26,-.05,1.10),(.13,-.30,1.08))]*2,'row':[((.20,0,1.34),(.27,-.12,1.14),(.16,-.42,1.12))]*2}[pose]
    for k,a in zip((-sw,sw),A):
        q=[(p[0]*k,p[1],p[2]) for p in a];_limb(m,q,[.070,.056,.046],coat);m.sphere(q[0],.074,coat,8,6);m.sphere(q[-1],.045,pk(['cloth_cream','wood_dark','cloth_red']),7,5)
    m.cyl((0,0,1.44),(0,-.005,1.54),.05,'stucco_pink',n=8);m.sphere((0,-.012,1.60),(.082,.095,.112),'stucco_pink',12,9);m.sphere((0,-.108,1.592),(.013,.016,.02),'stucco_pink',6,4)
    hr=pk(['wood_dark','wood_mid','bark','hay','rust']);m.sphere((0,.018,1.625),(.092,.098,.108),hr,12,8)
    if fem and rng.random()<.5: m.sweep(spline([(.0,.09,1.60),(.02,.12,1.45),(.0,.12,1.25)],6),[(np.cos(a),np.sin(a)) for a in np.linspace(0,2*np.pi,7)[:-1]],hr,scl=np.linspace(.04,.015,6))
    hat=hat or pk(['bobble','brim','fur','hood']);hc=pk(['cloth_red','cloth_blue','door_green','cloth_cream','timber_tar','curtain_red'])
    if hat=='bobble': m.lathe([(.104,1.63),(.108,1.66),(.100,1.71),(.07,1.77),(.02,1.80)],12,hc,M=trans(0,.008,0));m.lathe([(.106,1.625),(.116,1.64),(.116,1.67),(.105,1.685)],12,'cloth_cream',M=trans(0,.008,0),caps=False);m.sphere((0,.008,1.815),.036,'cloth_cream',7,5)
    elif hat=='brim': m.lathe([(.17,1.665),(.172,1.675),(.10,1.685),(.092,1.78),(.02,1.795)],14,hc,M=trans(0,.005,0))
    elif hat=='fur': m.lathe([(.105,1.64),(.125,1.66),(.125,1.73),(.09,1.77),(.02,1.78)],12,pk(['bark','timber_tar','wood_mid']),M=trans(0,.008,0))
    else: m.sphere((0,.03,1.615),(.112,.112,.128),coat,12,8)
    if hat!='hood': m.sphere((0,.01,1.79),(.05,.05,.018),'snow_fine',7,4)
    m.sphere((.16,0,1.395),(.05,.05,.014),'snow_fine',7,4);m.sphere((-.16,0,1.395),(.05,.05,.014),'snow_fine',7,4)
    if pose=='carry':
        k=rng.integers(3)
        if k==0: m.box((0,-.36,1.10),(.34,.24,.22),'wood_light',bevel=.01)
        elif k==1: m.lathe([(.10,0),(.15,.16),(.14,.17)],10,'hay',M=trans(0,-.36,.98));[m.sphere((rng.uniform(-.07,.07),-.36+rng.uniform(-.07,.07),1.16),.045,pk(['berry','stucco_ochre']),6,4) for _ in range(6)]
        else: m.cyl((-.05,-.34,1.0),(.05,-.34,1.62),.05,'cloth_cream',n=8)
    b=m.build();b['V']=(b['V']*s).astype(np.float32);b['UV']=(b['UV']*s).astype(np.float32);return b
