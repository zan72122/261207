# ほる
import numpy as np
from sdf import *
from common import *
def mole():
    bones=[('root',-1,(0,.24,0)),('head',0,(0,.55,.02)),('nose',1,(0,.64,.30)),('armL',0,(.23,.47,.05)),('armR',0,(-.23,.47,.05)),('handL',3,(.35,.37,.15)),('handR',4,(-.35,.37,.15)),('legL',0,(.13,.14,.0)),('legR',0,(-.13,.14,.0)),('tail',0,(0,.2,-.27))]
    F='#5b3a2b';Pk='#f0a398';Cl='#fbe6cf'
    ps=[P(ell((0,.34,-.03),(.285,.30,.28)),'root',F,1,.05),P(ell((0,.52,.02),(.235,.22,.225)),'root',F,1,.12),
        P(ell((0,.665,.07),(.222,.20,.215)),'head',F,1,.10),
        P(ell((0,.60,.17),(.155,.12,.14)),'head',F,.75,.07),
        P(cap((0,.625,.24),(0,.625,.365),.098,.062),'nose','#6d4635',.55,.07),
        P(ell((0,.638,.435),(.050,.041,.037)),'nose',Pk,0,.02)]
    def limb(s,t):
        r=[P(cap((s*.20,.47,.05),(s*.33,.385,.14),.088,.07),'arm'+t,F,.8,.07)]
        R=rot(18,s*20,s*-14)
        c=V(s*.375,.345,.185);r.append(P(ell(c,(.088,.082,.044),R),'hand'+t,Pk,0,.035))
        for i in range(5):
            a=(i-2)*.42+s*.35;u=R@V(np.sin(a)*1.0,-np.cos(a)*.35+.0,0);dirv=R@V(np.sin(a),-np.cos(a),.25);dirv/=np.linalg.norm(dirv)
            b=c+dirv*.066;e=c+dirv*.118;r.append(P(cap(b,e,.026,.021),'hand'+t,Pk,0,.018))
            r.append(P(cap(e+dirv*.008,e+dirv*.036+R@V(0,0,.008),.0165,.007),'hand'+t,Cl,0,.006))
        r.append(P(ell((s*.125,.115,.02),(.105,.10,.12)),'leg'+t,F,.8,.06))
        r.append(P(ell((s*.135,.043,.105),(.066,.040,.105)),'leg'+t,Pk,0,.03))
        for i in range(4):
            x=s*.135+(i-1.5)*.031;r.append(P(cap((x,.036,.185),(x+(i-1.5)*.004,.030,.222),.021,.016),'leg'+t,Pk,0,.015))
        r.append(P(ell((s*.155,.80,-.005),(.045,.045,.028)),'head','#7a5040',.35,.025))
        return r
    ps+=both(limb)
    ps.append(P(chain([(0,.20,-.28),(0,.19,-.35),(0,.225,-.42)],[.036,.028,.018]),'tail','#c98a78',.12,.04))
    # 口：鼻の下のくぼみ
    ps.append(P(tor((0,.600,.335),.052,.0085,rot(18,0,0)),'nose',F,sub=True,k=.012))
    def paint(v,n,c,f,_):
        bel=sst(.23,.11,np.hypot(v[:,0]*1.0,(v[:,1]-.34)*.72))*sst(.08,.2,v[:,2])*(v[:,1]<.56)*(np.abs(v[:,0])<.27)
        c=mix(c,lin('#e9cfa9'),bel*(f>.5));
        mz=sst(.14,.05,np.hypot(v[:,0],v[:,1]-.585))*sst(.2,.27,v[:,2])*(f>.2);c=mix(c,lin('#d9b48f'),mz*.75)
        ck=sst(.075,.03,np.hypot(np.abs(v[:,0])-.135,v[:,1]-.60))*sst(.1,.18,v[:,2])*(f>.2);c=mix(c,lin('#e58d7c'),ck*.55)
        ey=sst(.075,.04,np.hypot(np.abs(v[:,0])-.092,v[:,1]-.71))*sst(.1,.2,v[:,2]);f=f*(1-.75*ey);c=mix(c,lin('#7a5140'),ey*.5)
        in_=sst(.03,.015,np.hypot(np.abs(v[:,0])-.155,v[:,1]-.80))*(v[:,2]>.0);c=mix(c,lin('#d99385'),in_*.7)
        c=c*(1+.10*nz(v,23,1)[:,None]*(f>.2)[:,None]);return c,f
    m=mesh(ps,bones,.0135,lo=(-.55,-.02,-.47),hi=(.55,.9,.52),paint=paint,tris=10500);m['mat']=np.where(m['fur']>.05,0,1)
    # ヘルメット・ランプ・えりまき（硬い物と布）
    R=rot(-13,0,0);c=(0,.735,.035);Y='#e8a92e'
    hp=[P(shell(c,.232,.011,.020,R),'head',Y,0,.01),P(tor(V(*c)+R@V(0,.020,.012),.238,.017,R,.55),'head',Y,0,.02),
        P(cap(V(*c)+R@V(0,.215,-.09),V(*c)+R@V(0,.222,.06),.020),'head','#d8952a',0,.03),
        P(cap(V(*c)+R@V(0,.115,.205),V(*c)+R@V(0,.12,.272),.056,.060),'head','#8f8a86',0,.02),P(tor(V(*c)+R@V(0,.12,.280),.053,.013,R@rot(90,0,0)),'head','#b9b1a6',0,.012),
        P(cap(V(*c)+R@V(0,.12,.262),V(*c)+R@V(0,.12,.279),.044),'head','#fff3cf',0,.002)]
    def hpaint(v,n,c2,f,_):
        q=(v-V(*c))@R;lens=(q[:,2]>.262)&(np.hypot(q[:,0],q[:,1]-.12)<.0475);c2=np.where(lens[:,None],lin('#fff1c8'),c2);return c2,f*0
    h=mesh(hp,bones,.0095,lo=(-.32,.62,-.30),hi=(.32,1.05,.40),paint=hpaint,tris=6000);q=(h['v']-V(*c))@R
    h['mat']=np.where((q[:,2]>.262)&(np.hypot(q[:,0],q[:,1]-.12)<.0475),4,np.where((h['col'][:,2]>.45),3,2))
    S='#c8443a';sp=[P(tor((0,.492,.03),.205,.040,rot(7,0,0),1.15),'root',S,0,.03),P(ell((.085,.468,.228),(.050,.042,.036)),'root',S,0,.025),P(cap((.095,.44,.235),(.150,.33,.262),.027,.040),'root',S,0,.02),P(cap((.075,.44,.24),(.070,.335,.268),.026,.036),'root',S,0,.02)]
    def spaint(v,n,c2,f,_):
        w=np.sin(np.arctan2(v[:,0],v[:,2]-.03)*16);c2=mix(c2,lin('#f0d9b4'),(w>.72)*.0);return c2,f*0
    s=mesh(sp,bones,.012,lo=(-.32,.26,-.28),hi=(.32,.6,.36),paint=spaint,tris=3000);s['mat']=np.full(len(s['v']),5)
    j=join([m,h,s]);j['mat']=np.concatenate([m['mat'],h['mat'],s['mat']]);pack(j,bones,'mole')
mole()
