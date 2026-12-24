"""F6 遠岸の港: 岸壁、桟橋、船(複製元7種)、起重機、荷、漁師の舟屋。"""
from common import *
from props import *
import time
def deckpoly(V,inset=.0,dz=0.): R=V[:,-1];L_=R*[-1,1,1];return np.concatenate([R,L_[::-1]])*[1-inset,1,1]+[0,0,dz]
def hull(m,L,B,Hh,mat,sheer=.5,transom=.6,keel=1.2,rub='wood_light',deck='wood_mid',bul=.7,boot='hull_red'):
    """船体: 外板(喫水下は別色)・舷牆・甲板・舷縁"""
    V=hull_grid(L,B,Hh,sheer,n=25,k=9,transom=transom,keel=keel,bow_rake=.07);R=V;Lf=V*[-1,1,1];full=np.concatenate([Lf[:,::-1],R[:,1:]],1);z=full[...,2]
    m.grid(full[:,::-1],mat);m.poly(full[0][::-1],mat);rim=V[:,-1]
    dk=np.stack([np.stack([-(rim[:,0]*.95),rim[:,1],rim[:,2]-bul],-1),np.stack([rim[:,0]*.95,rim[:,1],rim[:,2]-bul],-1)],1);m.grid(dk[:,::-1][:, ::-1] if False else dk.transpose(1,0,2)[::1].transpose(1,0,2)[:, ::-1][:, ::-1],deck,smooth=False)
    inn=np.stack([np.stack([rim[:,0]*.96,rim[:,1],rim[:,2]-bul],-1),np.stack([rim[:,0]*.96,rim[:,1],rim[:,2]],-1)],1);m.grid(inn,rub);i2=inn*[-1,1,1];m.grid(i2[:,::-1],rub)
    rr=np.concatenate([rim,(rim*[-1,1,1])[::-1]]);m.tube(rr,.07+.002*L,rub,n=6)
    st=V[:,-3]*[1.012,1,1];m.tube(st,.035+.0015*L,'gold_paint' if 'black' in mat or 'green' in mat else rub,n=5);m.tube(st*[-1,1,1],.035+.0015*L,'gold_paint' if 'black' in mat or 'green' in mat else rub,n=5)
    return V
def xhull(V,y,z):
    """外板の y,z における半幅"""
    return float(np.interp(y,V[:,0,1],[np.interp(z,V[i,:,2],V[i,:,0]) for i in range(len(V))]))
def zdeck(V,y,bul=.7): return float(np.interp(y,V[:,-1,1],V[:,-1,2]))-bul
def xrim(V,y): return float(np.interp(y,V[:,-1,1],V[:,-1,0]))
def cabin(m,L_,g,c,sz,mat='plank_white',roof='wood_dark',nwin=3,spd='window',L=17,port=False):
    x,y,z=c;w,d,h=sz;m.box((x,y,z+h/2),(w,d,h),mat);m.box((x,y,z+h+.05),(w+.35,d+.35,.10),roof);m.sphere((x,y,z+h+.09),(w*.52,d*.52,.16),'snow_fine',10,6)
    for s in(-1,1):
        for i in range(nwin):
            yy=y-d/2+d*(i+.5)/nwin;zz=z+h*.60;a=(.34,.42) if not port else (.3,.3);xx=x+s*(w/2+.03);q=[(xx,yy-a[0]/2*s,zz-a[1]/2),(xx,yy+a[0]/2*s,zz-a[1]/2),(xx,yy+a[0]/2*s,zz+a[1]/2),(xx,yy-a[0]/2*s,zz+a[1]/2)];L_.append(LQ(*q,spd=spd,L=L,p=.8,group=g));m.box((xx-s*.035,yy,zz),(.03,a[0]+.12,a[1]+.12),'trim_dark')
    for s in(-1,1): q=[(x-s*w*.25,y+s*(d/2+.03),z+h*.45),(x+s*w*.25,y+s*(d/2+.03),z+h*.45),(x+s*w*.25,y+s*(d/2+.03),z+h*.78),(x-s*w*.25,y+s*(d/2+.03),z+h*.78)];L_.append(LQ(q[1],q[0],q[3],q[2],spd=spd,L=L,p=.8,group=g))
def mast(m,V,y,h,r,bul=.7,rig=True,gaff=0.,aft=1.,sq=0,flag=None,rake=.02):
    z=zdeck(V,y,bul);top=np.array([0,y-h*rake,z+h]);b=np.array([0,y,z-.3]);m.cyl(b,b+(top-b)*.72,r,'wood_light',r1=r*.8,n=8);m.cyl(b+(top-b)*.68+[0,.0,0],top,r*.62,'wood_light',r1=r*.3,n=7);hd=b+(top-b)*.72
    if rig:
        x=xrim(V,y)
        for s in(-1,1):
            ft=lambda k:np.array([s*xrim(V,y+k*.8),y+k*.8,float(np.interp(y+k*.8,V[:,-1,1],V[:,-1,2]))])   # 静索の足は、その場所の舷縁に留める
            for k in(-1,0,1): m.cyl(ft(k),hd,.022,'rope',n=3,caps=False)
            for q in np.arange(.12,.9,.11): p=lambda k:ft(k)*(1-q)+hd*q;m.cyl(p(-1),p(1),.012,'rope',n=3,caps=False)
    if gaff>0:   # 帆桁・畳んだ帆(雪が載る)
        yb=y-gaff*aft;zb=z+1.9;m.cyl((0,y,zb),(0,yb,zb+.25),.085,'wood_light',n=6);yg=y-gaff*.72;zg=z+3.0;m.cyl((0,y,zg-.2),(0,yg,zg+.45),.07,'wood_light',n=6);t=np.linspace(0,1,11);P_=np.stack([.05*np.sin(t*20),y-gaff*aft*(.04+.9*t),zb+.28+.22*t+.05*np.sin(t*31)],-1);m.tube(P_,.10+.17*np.sin(np.pi*np.clip(t*.9+.08,0,1))**.6,'sailcloth',n=8);m.tube(P_+[0,0,.16],.05+.12*np.sin(np.pi*np.clip(t*.9+.08,0,1))**.6,'snow_fine',n=7);[m.tube([(.30*np.cos(a),P_[i][1],P_[i][2]+.28*np.sin(a)) for a in np.linspace(0,6.28,8)[:-1]],.018,'rope',n=4,closed=True) for i in range(1,10,2)];m.cyl((0,yb,zb+.25),top,.012,'rope',n=3)
    for i in range(sq):  # 横帆の桁
        zz=z+h*(.40+.52*i/max(sq,1));w=h*(.30-.055*i);yy=y+r*1.4-h*rake*(zz-z)/h;m.cyl((-w,yy,zz),(w,yy,zz),.09-.012*i,'wood_light',n=6);t=np.linspace(-.93,.93,13);P_=np.stack([w*t,yy+.10+0*t,zz+.14+.03*np.sin(t*25)],-1);m.tube(P_,.07+.11*(1-np.abs(t)**3),'sailcloth',n=7);m.tube(P_+[0,0,.11],.03+.09*(1-np.abs(t)**3),'snow_fine',n=6)
        for s in(-1,1): m.cyl((s*w,yy,zz),(0,yy,z+h*(.40+.52*(i+1)/max(sq,1))),.012,'rope',n=3,caps=False);m.cyl((s*w,yy,zz),(s*.3,y-4.,z+2.2),.010,'rope',n=3,caps=False)
    if flag: A=trans(*top);U,Q=np.meshgrid(np.linspace(0,1,8),np.linspace(0,1,4),indexing='ij');W_=np.stack([.15*np.sin(U*7)*U,-1.7*U,-Q*.8-.15*U],-1);m.grid(W_,flag,M=A);m.grid(W_[::-1]+[.012,0,0],flag,M=A)
    return top,hd
def masthead(m,L_,p,spd='oil',L=420,r=.11,g=900): L_.append(LM(ball(p,r),spd=spd,L=L,group=g));m.lathe([(r*1.25,r*.8),(.03,r*1.9)],6,'iron',M=trans(*p));m.lathe([(r*.9,-r*1.3),(r*1.1,-r*.95)],6,'iron',M=trans(*p))
def ships():
    o={}
    # 1: 二本檣の縦帆船
    m=MB(1);L=[];V=hull(m,23.,6.0,1.9,'hull_black',.55,.62);cabin(m,L,1,(0,-6.,zdeck(V,-6)),(2.8,4.2,1.7));cabin(m,L,2,(0,1.0,zdeck(V,1.)),(2.2,2.4,.9),nwin=2);a,h1_=mast(m,V,4.2,17,.17,gaff=5.6,flag='farshore_flag');b,h2_=mast(m,V,-2.8,18.5,.18,gaff=7.5);bz=float(V[-1,-1,2]);bo=np.array([0,V[-1,-1,1]-.4,bz]);bt=bo+[0,5.2,1.5];m.cyl(bo-[0,1.5,.4],bt,.12,'wood_light',r1=.06,n=7);[m.cyl(bt,q,.016,'rope',n=3) for q in(a,h1_)];m.cyl(a,b,.014,'rope',n=3);m.cyl(b,(0,-11.,bz),.014,'rope',n=3);[m.tube(catenary(h1_+[0,.2,0],bt,1.1,14)[1:-3]+[0,.1,0],.10,'sailcloth',n=6)];masthead(m,L,(0,-10.6,zdeck(V,-10.6)+2.6));m.cyl((0,-10.6,zdeck(V,-10.6)),(0,-10.6,zdeck(V,-10.6)+2.5),.04,'iron',n=5);masthead(m,L,h1_+[0,.25,-1.],g=901);[barrel(m,trans(.8*s,2.8+i*.7,zdeck(V,3))) for s in(-1,1) for i in range(2)];boat(m,trans(0,-1.6,zdeck(V,-1.6)+1.1),L=3.4,mat='hull_white',oars=False);stern(m,L,V,'ASTRID',2,1.2,mats=('plank_cream','trim_cream'),bul=0.7);o['schooner']=(m,L,.16)
    # 2: 三本檣の横帆船
    m=MB(2);L=[];V=hull(m,38.,8.6,3.0,'hull_green',.9,.70,1.6);cabin(m,L,1,(0,-13.,zdeck(V,-13)),(5.0,6.,2.2),nwin=5);cabin(m,L,2,(0,3.,zdeck(V,3)),(3.6,5.,1.9),nwin=4)
    T_=[mast(m,V,y,h,.24,gaff=g,sq=q,flag=f) for y,h,g,q,f in((11.5,26,0,4,None),(0,29,0,4,'farshore_flag_blue'),(-9.5,23,7.,2,'farshore_flag'))];bz=float(V[-1,-1,2]);bo=np.array([0,V[-1,-1,1]-.6,bz]);bt=bo+[0,8.,2.6];m.cyl(bo-[0,2,.6],bt,.18,'wood_light',r1=.08,n=7);[m.cyl(bt-[0,q,.32*q],T_[0][i],.02,'rope',n=3) for q,i in((0,0),(2.5,1),(4.5,1))];[m.cyl(T_[i][0],T_[i+1][1],.018,'rope',n=3) for i in(0,1)];m.cyl(T_[2][0],(0,-18.6,bz),.018,'rope',n=3)
    [masthead(m,L,p,g=910+i) for i,p in enumerate(((0,-18.2,zdeck(V,-18)+3.4),T_[0][1]+[0,.35,-1.],T_[1][1]+[0,.35,-1.]))];m.cyl((0,-18.2,zdeck(V,-18)),(0,-18.2,zdeck(V,-18)+3.3),.05,'iron',n=5);[boat(m,trans(s*1.9,-6.,zdeck(V,-6)+1.6),L=4.6,mat='hull_white',oars=False) for s in(-1,1)];[m.box((s*1.9,-6.+e,zdeck(V,-6.+e)+.82),(.34,.16,1.72),'wood_dark') for s in(-1,1) for e in(-1.1,.9)];stern(m,L,V,'NORDLYS',5,1.6,mats=('plank_cream','trim_cream'),bul=0.7);o['bark']=(m,L,.2)
    # 3: 曳船
    m=MB(3);L=[];V=hull(m,17.,5.2,1.7,'hull_red',.6,.75,1.2);z=zdeck(V,0);cabin(m,L,1,(0,-1.,z),(3.0,6.6,2.1),'plank_cream',nwin=5);cabin(m,L,2,(0,1.6,z+2.15),(2.3,2.0,2.0),'plank_brown',nwin=2,L=20);m.lathe([(.62,0),(.60,2.9),(.68,3.0),(.68,3.4),(.60,3.4)],16,'timber_tar',M=trans(0,-1.6,z+2.1)@rotx(4));m.lathe([(.635,1.7),(.630,2.4)],16,'trim_red',M=trans(0,-1.6,z+2.1)@rotx(4),caps=False);t,hd=mast(m,V,4.2,8.5,.10,rig=False);masthead(m,L,hd+[0,.2,.6],spd='gas',L=480);masthead(m,L,(1.28,2.4,z+3.2),'lantern_green',220,.09,903);masthead(m,L,(-1.28,2.4,z+3.2),'lantern_red',200,.09,904);[m.lathe([(.42,-.12),(.55,0),(.42,.12),(.28,0),(.42,-.12)],12,'timber_tar',M=trans(s*(xrim(V,y)+.12),y,1.35)@roty(90),caps=False) for s in(-1,1) for y in(-5,-2,1,4)];[m.tube([(s*1.4,-6.3+.25*k,z+.08+.09*k) for k in range(1)]+[(s*1.4+.5*np.cos(a),-6.3+.5*np.sin(a),z+.12) for a in np.linspace(0,12,30)],.05,'rope',n=5) for s in(-1,1)];stern(m,L,V,'THOR',0,1.2,bul=0.7);o['tug']=(m,L,.14)
    # 4: 漁船
    m=MB(4);L=[];V=hull(m,11.5,3.7,1.2,'hull_blue',.45,.66,.8,bul=.5);z=zdeck(V,-2.6,.5);cabin(m,L,1,(0,-2.7,z),(1.7,2.1,1.7),nwin=2);t,hd=mast(m,V,.9,9.,.11,bul=.5,gaff=3.9);masthead(m,L,hd+[0,.2,0]);[barrel(m,trans(.55*s,2.1+.6*i,zdeck(V,2.3,.5))@scale(.8)) for s in(-1,1) for i in range(2)];m.sphere((0,-.6,z+.25),(.9,.8,.4),'farshore_net',10,6);stern(m,L,V,'LISE',0,0.8,bul=0.5);o['cutter']=(m,L,.12)
    m=MB(5);L=[];V=hull(m,13.,4.2,1.25,'hull_white',.5,.62,.9,bul=.5);z=zdeck(V,-3,.5);cabin(m,L,1,(0,-3.2,z),(2.0,2.6,1.8),'plank_red',nwin=3);t,hd=mast(m,V,2.2,8.,.10,bul=.5,gaff=0);m.cyl((0,2.2,z+1.),(0,-1.4,z+5.2),.07,'wood_light',n=6);m.cyl((0,-1.4,z+5.2),t,.012,'rope',n=3);m.grid(np.stack([np.stack([np.full(8,-.9),np.linspace(-1.4,1.6,8),z+.6+.2*np.sin(np.arange(8)*2.)],-1),np.stack([np.full(8,.0),np.linspace(-1.4,1.6,8),z+2.3+.2*np.cos(np.arange(8)*2.)],-1),np.stack([np.full(8,.9),np.linspace(-1.4,1.6,8),z+.6+.2*np.sin(np.arange(8)*1.7)],-1)],0),'farshore_net');masthead(m,L,hd+[0,.2,.4]);stern(m,L,V,'FREYA',0,0.9,bul=0.5);o['trawler']=(m,L,.12)
    # 5: 荷足り船(材木)
    m=MB(6);L=[];V=hull(m,19.,5.6,1.2,'timber_tar',.3,.85,.9,bul=.35);z=zdeck(V,0,.35);cabin(m,L,1,(0,-7.,z),(2.6,2.6,1.6),'plank_green',nwin=2);rg=np.random.default_rng(3);[m.cyl((-1.7+.42*i+.2*(k%2),-4.6+rg.uniform(-.2,.2),z+.22+.36*k),(-1.7+.42*i+.2*(k%2),5.4+rg.uniform(-.3,.3),z+.22+.36*k),.2,P(rg,['wood_light','wood_mid']),n=7) for k in range(4) for i in range(9-k)];masthead(m,L,(0,-8.4,z+2.5));m.cyl((0,-8.4,z),(0,-8.4,z+2.4),.04,'iron',n=5);stern(m,L,V,'VERA',0,.9,bul=.35);o['barge']=(m,L,.16)
    # 6: 汽船
    m=MB(7);L=[];V=hull(m,54.,9.6,4.2,'hull_black',1.0,.72,2.2,bul=1.);z=zdeck(V,0,1.);cabin(m,L,1,(0,-3.,z),(6.8,24.,2.5),nwin=15,L=17);cabin(m,L,2,(0,-2.,z+2.6),(5.8,17.,2.3),nwin=11,L=17);cabin(m,L,3,(0,5.4,z+5.),(5.6,3.4,2.3),'plank_brown',nwin=2,L=20)
    for y in(-7.,.5): m.lathe([(1.12,0),(1.08,6.2),(1.2,6.3),(1.2,7.),(1.05,7.)],20,'timber_tar',M=trans(0,y,z+4.9)@rotx(5));m.lathe([(1.13,3.6),(1.12,5.)],20,'trim_red',M=trans(0,y,z+4.9)@rotx(5),caps=False)
    for y,h in((17.,17),(-19.,16)): t,hd=mast(m,V,y,h,.20,bul=1.,rig=True);masthead(m,L,hd+[0,.3,0],spd='gas',L=480,g=905+int(y));[m.cyl(hd,(s*2.2,y-np.sign(y)*7.,z+4.),.07,'wood_light',n=5) for s in(-1,1)]
    def rails(P_,h=1.,mat='trim_white'):
        P_=np.asarray(P_,float);[m.tube(P_+[0,0,q],.03,mat,n=4,closed=True) for q in(h,h*.55)];pp,_=resample(np.concatenate([P_,P_[:1]]),1.5);[m.cyl(q,q+[0,0,h],.028,mat,n=4,caps=False) for q in pp[:-1]]
    for (w_,d_,yc,zz) in((7.0,24.2,-3.,z+2.66),(6.0,17.2,-2.,z+5.06),(5.7,3.6,5.4,z+7.4)): rails([(-w_/2,yc-d_/2,zz),(w_/2,yc-d_/2,zz),(w_/2,yc+d_/2,zz),(-w_/2,yc+d_/2,zz)])
    for s in(-1,1):
        rm_=np.array([[s*xrim(V,y)*.97,y,zdeck(V,y,0.)] for y in np.linspace(-25,24,24)]);[m.tube(rm_+[0,0,q],.03,'trim_white',n=4) for q in(.45,.9)];[m.cyl(q,q+[0,0,.9],.03,'trim_white',n=4,caps=False) for q in rm_]
        for y in(-13.2,-5.,2.6,7.4): m.box((s*3.44,y,z+1.12),(.08,.95,1.95),'door_red');m.box((s*3.46,y,z+1.12),(.05,1.2,2.15),'wood_dark')   # 戸口
        for y in(-9.,-4.2,3.2): m.lathe([(.28,0),(.28,1.1),(.34,1.2)],10,'trim_white',M=trans(s*2.2,y,z+5.0));m.sphere((s*2.2,y+.18,z+6.35),(.42,.36,.42),'hull_red',9,6)   # 通風筒
        for y in(-15.,-9.,-3.,3.,9.): masthead(m,L,(s*3.75,y,z+2.35),spd='oil',L=300,r=.10,g=960+int(y)+(30 if s>0 else 0));m.cyl((s*3.4,y,z+2.5),(s*3.75,y,z+2.5),.02,'iron',n=4)
        for y in(12.,20.,-18.): m.box((s*1.4,y,z+.5),(1.6,1.8,1.),'wood_mid',bevel=.05);m.box((s*1.4,y,z+1.03),(1.7,1.9,.08),'canvas_green')
    from core.folk import folk
    for q,(x_,y_,z_,ps,yw) in enumerate(((-3.7,13.,z,'stand',90),(3.9,10.,z,'carry',-90),(4.0,-17.,z,'stand',-90),(2.7,-8.5,z+5.0,'stand',-90),(-2.7,-1.,z+5.0,'walk',0),(1.6,5.,z+7.4,'stand',200),(3.9,15.,z,'child',-90))): m.add(folk(np.random.default_rng(930+q),ps),trans(x_,y_,z_)@rotz(yw))
    for s in(-1,1):
        for i in range(17): y=-20+i*2.5;x=xhull(V,y,2.55);k=np.arange(8)*np.pi/4;q=np.stack([np.full(8,s*(x+.07)),y+.19*np.cos(k)*s,2.55+.19*np.sin(k)],-1);L.append(LM(MB().poly(q,'x'),spd='window',L=18,p=.8,group=20+i))
        for i in range(4): boat(m,trans(s*2.7,-7+i*4.4,z+5.5),L=3.8,mat='hull_white',oars=False);[m.tube([(s*2.2,-7+i*4.4+e,z+4.9),(s*2.4,-7+i*4.4+e,z+6.8),(s*3.2,-7+i*4.4+e,z+7.)],.05,'trim_white',n=5) for e in(-1.2,1.2)]
    cat=catenary((0,17,z+16.5),(0,-19,z+15.5),2.2,25);m.tube(cat,.014,'iron',n=3);g=MB();[g.sphere(q-[0,0,.12],.085,'x',5,3) for q in cat[1:-1]];L.append(LM(g,spd='oil',L=360,group=950));stern(m,L,V,'SOLVEIG',4,2.2,mats=('plank_cream','trim_cream'),bul=1.0);o['steamer']=(m,L,.23)
    m=MB(8);boat(m,I4(),L=4.6,mat='hull_white');o['row1']=(m,[],.08);m=MB(9);boat(m,I4(),L=5.2,mat='hull_green');[barrel(m,trans(0,.4+.6*i,.2)@scale(.7)) for i in range(2)];o['row2']=(m,[],.08)
    return o
def crane():
    m=MB(12);L=[]
    for sx in(-1,1):
        for sy in(-1,1): m.box((sx*2.1,sy*2.1,2.6),(.34,.34,5.4),'timber_tar')
        m.box((sx*2.1,0,4.9),(.34,4.6,.36),'timber_tar');m.cyl((sx*2.1,-2.1,.3),(sx*2.1,2.1,4.7),.08,'iron',n=5)
    m.box((0,0,5.35),(5.,5.,.35),'wood_dark');m.lathe([(1.7,5.5),(1.7,5.8)],18,'iron');h=5.8;m.box((0,.8,h+1.5),(3.,3.6,3.),'vplank_red');[G.slab(m,np.array([(-1.8,-1.2,h+2.9),(0,-1.2,h+4.2),(0,2.9,h+4.2),(-1.8,2.9,h+2.9)] if s<0 else [(0,-1.2,h+4.2),(1.8,-1.2,h+2.9),(1.8,2.9,h+2.9),(0,2.9,h+4.2)]),.12,'slate') for s in(-1,1)]
    for s in(-1,1): L.append(LQ(*[(s*1.53,.8-.5*s,h+1.4),(s*1.53,.8+.5*s,h+1.4),(s*1.53,.8+.5*s,h+2.3),(s*1.53,.8-.5*s,h+2.3)],spd='window',L=18,group=1))
    L.append(LQ((-.6,-1.02,h+1.4),(.6,-1.02,h+1.4),(.6,-1.02,h+2.3),(-.6,-1.02,h+2.3),spd='window',L=18,group=1));a=np.array([0,-1.,h+.6]);b=np.array([0,-11.5,h+11.5]);n=11;sd=np.array([[-.55,-.35],[.55,-.35],[.55,.35],[-.55,.35]]);d=nrm(b-a);u=np.array([1.,0,0]);v=np.cross(d,u)
    P_=[[a+(b-a)*i/n+u*q[0]*(1-.7*i/n)+v*q[1]*(1-.7*i/n) for q in sd] for i in range(n+1)]
    for i in range(n):
        for k in range(4): m.cyl(P_[i][k],P_[i+1][k],.075,'iron',n=5,caps=False);m.cyl(P_[i][k],P_[i+1][(k+1)%4],.04,'iron',n=4,caps=False);m.cyl(P_[i][k],P_[i][(k+1)%4],.04,'iron',n=4,caps=False)
    m.cyl(b,b-[0,0,9.5],.03,'iron',n=4);m.lathe([(.05,0),(.22,.2),(.22,.5),(.05,.7)],8,'iron',M=trans(0,-11.5,h+1.3));m.box((0,-11.5,h+.6),(1.6,1.3,1.1),'wood_light');[m.cyl((s*.7,-11.5,h+1.15),(0,-11.5,h+1.6),.02,'rope',n=3) for s in(-1,1)];m.cyl(b,(0,1.2,h+4.6),.03,'iron',n=4);m.cyl((0,1.2,h+4.),(0,1.2,h+5.),.12,'iron',n=6)
    for s in(-1,1): m.lathe([(.05,.0),(.05,.05),(.22,-.12)][::-1],8,'iron',M=trans(s*1.9,-2.4,5.1))
    L.append(LM(ball((0,-2.45,4.95),.12),spd='arc',L=420,group=2));return m,L
def stacks(i):
    rg=np.random.default_rng(400+i);m=MB(i);k=i%5
    if k==0: [crate(m,trans((a-1.5)*.86,(b-1)*.8,.72*c)@rotz(rg.normal(0,4)),s=.8) for a in range(4) for b in range(3) for c in range(rg.integers(1,4))]
    elif k==1: [m.cyl((-2.2+rg.uniform(-.1,.1),(a-2.5)*.42+.2*(c%2),.2+.36*c),(2.2,(a-2.5)*.42+.2*(c%2),.2+.36*c),.2,P(rg,['wood_light','wood_mid']),n=7) for c in range(4) for a in range(6-c)]
    elif k==2: [barrel(m,trans((a-2)*.66,(b-1)*.66,.86*c)) for a in range(5) for b in range(3) for c in range(1+(rg.random()<.5))]
    elif k==3: m.box((0,0,.9),(3.4,2.2,1.8),'canvas_green',bevel=.35);[m.box((x,0,.92),(.05,2.3,1.86),'rope') for x in(-1,0,1)]
    else: [m.box(((a-1.5)*.8,(b-.5)*.9,.25+.4*c),(.75,.55,.36),'sailcloth',bevel=.12) for a in range(4) for b in range(2) for c in range(3-(a%2))]
    return snowed(m,.18,.10,seed=i,exclude=('rope',))
def rack():
    """干し棚: 三角の丸太組に干した魚の列"""
    m=MB(33);L=9.
    for y in np.arange(-L/2,L/2+.1,L/4):
        for s in(-1,1): m.cyl((s*1.5,y,-.3),(-s*.12,y,3.2),.055,'wood_dark',n=5)
    for z,w in((3.0,0.),(2.1,.45),(1.2,.86)):
        for s in((-1,1) if w else (1,)):
            m.cyl((s*w,-L/2-.3,z),(s*w,L/2+.3,z),.045,'wood_mid',n=5);[m.lathe([(.0,-.52),(.07,-.42),(.055,-.10),(.0,0)],5,'farshore_fish',M=trans(s*w+.05,y,z)@rotz(y*70)) for y in np.arange(-L/2,L/2,.21)]
    return snowed(m,.08,.09,seed=2,min_nz=.25)
def boathouse(i):
    """水上の舟屋: 杭の上の赤い小屋、下に舟"""
    rg=np.random.default_rng(700+i);h=G.house(rg,w=5.4+i*.5,d=8.,floors=1,fh=(2.8,),wall=['vplank_red','vplank_ochre','vplank_tar'][i],axis='y',pitch=50,dormers=(1,0,2)[i],chim=i%2,lit=.8,snow=0,trim='trim_white',base='wood_wet',roof='shingle',extra=extras(['nets','ladder'],rg));m=MB(i);b=h['mesh'];m.add(b,trans(0,0,1.5))
    f=MB(i+5)
    for l in(b,):   # 基礎箱(水中まで伸びる)は杭に見せるため手前へ桟橋を張る
        pass
    w=6.4+i*.5;m.box((0,-1.4,1.62),(w,3.0,.16),'wood_mid')
    for x in np.linspace(-w/2+.2,w/2-.2,4): m.cyl((x,-2.6,-4),(x,-2.6,2.5),.13,'wood_wet',n=7);m.cyl((x,-.3,-4),(x,-.3,1.6),.13,'wood_wet',n=7)
    m.box((0,-2.62,2.4),(w,.07,.09),'wood_mid');L=[dict(l,V=l['V']+np.array([0,0,1.5],np.float32)) for l in lights_filter(h['lights'])];b=m.build();cap=S.cap(b,depth=.22,res=.13,seed=i,min_z=.8);cap,*cp=split_cap(cap,'y',5.4+i*.5,8.,.22,60+i);f=MB();f.add(b);f.add(cap);return (plain_roof(f.build()),*cp),L
def pier(o,x,y0,L,yaw,wide,k,rng):
    """桟橋: 杭列+桁+板+灯り+荷+雪の踏み跡。原点=岸、-Y へ伸びる。"""
    m=MB(k);z=2.05;m.box((0,-L/2,z-.10),(wide,L,.20),'wood_mid');[m.box((s*(wide/2-.15),-L/2,z-.40),(.3,L,.4),'wood_wet') for s in(-1,1)];LL=[]
    for y in np.arange(1.5,L,3.6):
        for s in(-1,0,1): m.cyl((s*(wide/2-.25),-y,-6),(s*(wide/2-.25),-y,z+(.55 if s and int(y/3.6)%2 else -.2)),.17,'wood_wet',n=7);m.sphere((s*(wide/2-.25),-y,z+.55),(.2,.2,.1),'snow_fine',7,4) if s and int(y/3.6)%2 else None
        m.box((0,-y,z-.55),(wide,.28,.3),'wood_wet');m.cyl((-wide/2+.25,-y,-1.),(wide/2-.25,-y,z-.6),.07,'wood_wet',n=5)
    u=np.arange(0,L,.55)
    for a,b in((-wide/2+.1,-.55),(.55,wide/2-.1)):   # 両脇に掻き寄せた雪、中央は踏み跡
        w=np.linspace(a,b,7);X,Y=np.meshgrid(w,-u,indexing='ij');Z=z+.24*np.sin(np.pi*np.clip((X-a)/(b-a),0,1))**.6*(1+.5*nt.fbm(np.stack([X+k*9,Y],-1),1/1.9,4,seed=k));m.grid(np.stack([X,Y,Z],-1)[:,::-1],'snow_fine')
    m.box((0,-L/2,z+.02),(1.15,L,.05),'snow_packed')
    lm,ll=lamp_post(3.4,L=430,r=.12);b=lm.build()
    for i,y in enumerate(np.arange(5,L,13.)): s=1 if i%2 else -1;A=trans(s*(wide/2-.45),-y,z);m.add(b,A);LL+=[dict(l,V=xf(l['V'],A),group=i+1) for l in ll]
    [m.lathe([(.16,0),(.13,.32),(.22,.42),(0,.5)],8,'iron',M=trans(s*(wide/2-.3),-y,z)) for y in np.arange(3,L,8.) for s in(-1,1)]
    o.proto(f'pier{k}',m,LL);M=trans(x,y0,0)@rotz(yaw);o.place(f'pier{k}',M,seed=k);return M
def east(o,QL):
    """東岸(道と水際の間)の雪原: 各桟橋から道への踏み跡、舟を引いた溝、吹きだまり、網干し・薪・柵・焚き火。岸壁の端は石段と崩れ石で自然の岸へ"""
    from scipy.spatial import cKDTree
    from core.folk import folk
    rg=np.random.default_rng(515);ys=np.arange(392,662,1.);cx=np.array([200+.5*np.argmax(T.coast_dist(np.arange(200,360,.5),np.full(320,y))>0) for y in ys]);from scipy.ndimage import gaussian_filter1d;cx=gaussian_filter1d(cx,3.);C_=np.stack([cx,ys],-1);t,n=tangents(C_);n=n*np.where(n[:,:1]>0,1,-1)
    at=lambda y,d:np.array([np.interp(y,ys,cx),y])+np.array([np.interp(y,ys,n[:,0]),np.interp(y,ys,n[:,1])])*d
    J=[(553,'j'),(534,'j'),(496,'j'),(439,'j'),(420,'j'),(542,'h'),(505,'h'),(434,'h'),(415,'h')];RD=25.6;GA=np.array([438.6, 478.9, 513.6, 534.5, 558.8, 565.1, 598.6, 619.0, 629.9, 637.5, 646.3]);L_=[]   # GA=道沿いの低い塀(town)の切れ目: 踏み跡はそこへ通す
    curve=lambda p,q,b:np.stack([(1-u)**2*np.asarray(p)+2*u*(1-u)*((np.asarray(p)+q)/2+np.array([0,b]))+u*u*np.asarray(q) for u in np.linspace(0,1,30)])
    TR_=lambda y:11+2.2*np.sin(y*.09)+1.2*np.sin(y*.23);BT=[(y,dy,TR_(y+dy)+2.9) for y,dy in((548,8),(520,-6),(500,5),(470,-7),(452,5),(427,-6),(590,7),(612,-5))]   # 引き上げた舟は岸沿いの道より上手に置く
    foot=[curve(at(y,2.),at(float(GA[np.abs(GA-y+rg.uniform(-5,5)).argmin()]),RD),rg.uniform(-6,6)) for y,k in J]+[np.stack([at(y,11+2.2*np.sin(y*.09)+1.2*np.sin(y*.23)) for y in np.arange(398,652,3.)])]
    drag=[curve(at(y,1.5),at(y+dy,d),dy*.4) for y,dy,d in BT]
    DD=np.arange(3.2,25.9,.62);SS=np.arange(395,656,.72);Y0,D0=np.meshgrid(SS,DD,indexing='ij');X=np.interp(Y0,ys,cx)+np.interp(Y0,ys,n[:,0])*D0;Y=Y0+np.interp(Y0,ys,n[:,1])*D0;P_=np.stack([X,Y],-1);q=P_.reshape(-1,2)
    d2=lambda c:cKDTree(np.concatenate([resample(np.asarray(k),.4)[0] for k in c])).query(q)[0].reshape(X.shape)
    f_=d2(foot);g_=d2(drag);e=np.clip(np.minimum((D0-3.2)/2.5,(25.8-D0)/2.2),0,1)*np.clip(np.minimum(Y0-395,655-Y0)/6.,0,1);quay=np.clip((Y0-568)/5.,0,1)*np.clip((10.5-D0)/2.,0,1);und=.30+.34*nt.fbm(P_,1/13.,4,seed=52)+.13*nt.fbm(P_,1/3.2,3,seed=53)
    nz=nt.fbm(P_,1/.9,3,seed=54);Z=T.height(X,Y)+e*(1-quay)*np.maximum(und,.10);Z=Z-e*(1-quay)*(.24+.09*np.sign(nz))*np.exp(-(f_/.62)**4)+e*.10*np.exp(-((f_-1.05)/.35)**2)*(1-quay)-e*(.20*np.exp(-(g_/.75)**4)-.10*np.exp(-((g_-1.15)/.3)**2))*(1-quay);Z=np.where(e<=0,Z-.35,Z)-.6*quay
    kt=cKDTree(q);Zr=Z.ravel();zt=lambda p:(lambda r:(Zr[r[1]]/(r[0]+.1)).sum(1)/(1/(r[0]+.1)).sum(1))(kt.query(p,k=4))
    m=MB(520)
    for i,k in enumerate(foot): trail(m,k,zt,w=.42 if i<len(J) else 1.0,seed=i,ruts=i==len(J),lift=.10)   # 桟橋→道の踏み跡 / 岸に沿う荷橇の轍
    for i,k in enumerate(drag): trail(m,k,zt,w=.55,mat='farshore_road',seed=40+i,berm=.20,lift=.08)
    m.grid(np.stack([X,Y,Z],-1)[:,::-1],'snow_fine');zz=lambda p:float(H(np.array([p[0]]),np.array([p[1]]))[0])+.12
    # 柵(道側の境): 数区画
    for y0,y1,d in((402,428,22.),(451,470,20.),(508,530,23.),(598,628,20.)):
        for y in np.arange(y0,y1,2.2):
            a,b=at(y,d+.6*np.sin(y)),at(y+2.2,d+.6*np.sin(y+2.2));m.box((0,0,.45),(.13,.13,1.5),'wood_mid',M=trans(*a,zz(a)));[m.cyl((*a,zz(a)+h),(*b,zz(b)+h),.045,'wood_mid',n=5) for h in(.55,1.0)];m.cyl((*a,zz(a)+1.07),(*b,zz(b)+1.07),.05,'snow_fine',n=5)
    # 網干し: 支柱に渡した綱へ掛けた漁網
    for y,d in((412,18.),(488,17.5),(561,17.),(604,17.5),(633,17.5)):
        a=at(y,d);b=at(y+7.5,d+rg.uniform(-1,1));u_=nrm(b-a);[m.cyl((*(a+(b-a)*w_),zz(a)-.4),(*(a+(b-a)*w_),zz(a)+2.5),.075,'wood_dark',n=6) for w_ in(0,.5,1)];tt=np.linspace(0,1,15);top=np.stack([a[0]+(b-a)[0]*tt,a[1]+(b-a)[1]*tt,zz(a)+2.35-.35*np.abs(np.sin(tt*2*np.pi))],-1);m.tube(top,.03,'rope',n=5);nr=np.array([-u_[1],u_[0],0.])
        for pn in range(5):   # 綱から束ねて垂らした網: 1枚ずつ間を空け、裾は波形
            w0=np.linspace(pn/5+.012,(pn+1)/5-.012-.05*(pn%2),9);tp=np.stack([np.interp(w0,tt,top[:,q]) for q in range(3)],-1);sc_=np.linspace(0,np.pi,9);dp=(1.05+.35*rg.random())*(.62+.38*np.abs(np.sin(sc_+pn)));G_=np.stack([tp+nr*(.05+.16*h*np.sin(w0*60+pn))[:,None]+u_[0]*0-np.array([0,0,1.])*(h*dp)[:,None] for h in(0.,.35,.7,1.)],1);G_[:,:,:2]+=(np.stack([np.interp(.5,[0,1],[tp[0,q],tp[-1,q]])*np.ones(9) for q in(0,1)],-1)[:,None]-G_[:,:,:2])*np.array([0,.10,.22,.14])[None,:,None];m.grid(G_,'farshore_net');m.grid(G_[:,::-1]-[0,0,.012],'farshore_net')
    o.mesh('east',m)
    # 薪の山・荷・干し棚・引き上げた舟
    for i in range(20): y=rg.uniform(400,648);d=rg.uniform(13,24);p=at(y,d);(o.place(f'stack{rg.integers(10)}',trans(*p,zz(p)-.12)@rotz(rg.uniform(0,360))@scale(rg.uniform(.7,1.)),seed=1) if min(np.hypot(*(np.concatenate(foot)-p).T))>2.6 else None)
    for y,d,w_ in((424,18.5,70),(474,18.,75),(574,17.5,68),(642,17.5,80)): p=at(y,d);o.place('rack',trans(*p,zz(p)-.1)@rotz(w_-90))
    for (y,dy,d),k in zip(BT,range(8)): p=at(y+dy,d+1.8);o.place(f'row{1+k%2}',trans(*p,zz(p)+.02)@rotz(np.degrees(np.arctan2(*n[int(np.clip(y-392,0,len(n)-1))][::-1]))-90)@roty(11 if k%2 else -10),seed=k)
    # 焚き火を囲む漁師と、桟橋へ通う人
    F_=[]
    for y,d in((465,16.),(583,10.8)):
        p=at(y,d);z=zz(p);m2=MB(530+int(y));[m2.cyl((p[0]+.55*np.cos(a),p[1]+.55*np.sin(a),z),(p[0]-.1*np.cos(a),p[1]-.1*np.sin(a),z+.8),.07,'timber_tar',n=6) for a in np.arange(7)*.9];m2.lathe([(.8,-.1),(.85,.16),(.66,.2),(.62,.0)],12,'rubble',M=trans(*p,z),caps=False);o.mesh(f'fire{int(y)}',m2);g=MB();[g.lathe([(0,.15),(.15,.3),(.13,.55),(.05,.9),(0,1.1)],6,'x',M=trans(p[0]+.2*np.cos(k),p[1]+.2*np.sin(k),z)) for k in(0,2.1,4.2)];o.light(dict(LM(g,spd='hearth',L=26,group=0),p=1.))
        for k in range(5): a=k*1.25+rg.normal(0,.15);r=rg.uniform(1.7,2.2);o.place(f'folk{[1,3,4,8,1][k]}',trans(p[0]+r*np.cos(a),p[1]+r*np.sin(a),z)@rotz(np.degrees(a)-90))
    for f0 in foot[:5]: p=f0[rg.integers(8,24)];q_=f0[-1]-f0[0];o.place(f'folk{[0,2,5,7][rg.integers(4)]}',trans(*p,zz(p)-.05)@rotz(np.degrees(np.arctan2(q_[1],q_[0]))+rg.choice([90,-90])))
    # 岸壁の端(289,564): 石段で浜へ下り、角は崩れ石と雪で埋める
    a,nn,tt,s=max(QL,key=lambda v:len(v[0]));i=int(np.argmin(a[:,1]+np.where(a[:,0]<250,1e3,0)));sg=-1 if tt[i,1]>0 else 1;tv=tt[i]*sg;m=MB(540);yaw=np.degrees(np.arctan2(tv[1],tv[0]))
    for k in range(7): m.box((.25+.42*k,0,.95-.17*k-.75),(.46,3.2,2.6),'granite',M=trans(*(a[i]+nn[i]*2.3),0)@rotz(yaw)@trans(0,0,0),bevel=.02);m.box((.27+.42*k,0,.95-.17*k+.58),(.36,2.6,.07),'snow_packed',M=trans(*(a[i]+nn[i]*2.3),0)@rotz(yaw),bevel=.02)
    m.box((.15,2.05,1.3),(3.6,.5,3.2),'ashlar',M=trans(*(a[i]+nn[i]*2.3),0)@rotz(yaw));o.mesh('quayend',snowed(m,.18,.14,seed=6))
    # 切り口の段は斜めの吹きだまりで埋め、縁を不揃いにする(監査E3-06)
    v=np.linspace(-3.4,8.5,40);w=np.linspace(3.7,15.,36);VV,WW=np.meshgrid(v,w);XY=a[i]+tv*VV[...,None]+nn[i]*WW[...,None];XY=XY.reshape(-1,2);g0=H(XY[:,0],XY[:,1]).reshape(VV.shape);nz=nt.fbm(np.stack([VV,WW],-1).reshape(-1,2),1/3.5,3,seed=61).reshape(VV.shape);tp=2.42+.10*nz;L_=1.4+2.6*np.clip(.5+1.2*nz,0,1);ZZ=np.where(VV<.3,tp+.10*(1-np.clip(-VV/2.2,0,2)),g0+(tp+.10-g0)*(1-ss(.0,1.,(VV-.3)/L_)));ed_=np.minimum.reduce([(VV+3.4)/1.6,(8.5-VV)/1.6,(WW-3.7)/.7,(15.-WW)/2.2])+.5*nz;ZZ=np.maximum(ZZ,g0+.02)-.75*(1-ss(0.,1.,ed_));md=MB(541);md.grid(np.concatenate([XY.reshape(*VV.shape,2),ZZ[...,None]],-1),'snow_fine');md=md.build()
    if md['N'] is not None and np.mean(md['N'][:,2])<0: md2=MB(541);md2.grid(np.concatenate([XY.reshape(*VV.shape,2),ZZ[...,None]],-1)[:,::-1],'snow_fine');md=md2.build()
    print('岸壁の端 地面',g0.min().round(2),g0.max().round(2),'吹きだまり',ZZ.min().round(2),ZZ.max().round(2));o.mesh('quayend_drift',md)
    for k in range(40): p=a[i]+tv*rg.uniform(-.6,8.5)+nn[i]*(rg.uniform(-1.6,.6) if k<26 else rg.uniform(4.6,7.5));o.place(f'rock{"w" if k%3==0 and k<26 else ""}{rg.integers(6)}',trans(*p,max(float(h1(*p)),-.5)+rg.uniform(-.1,.5)*(k<26))@rotz(rg.uniform(0,360))@rotx(rg.uniform(-14,14))@scale(rg.uniform(.55,1.3)))
    print('東岸 踏み跡',len(foot),'端',a[i].round(1),flush=True)
def build(o):
    from core.folk import folk
    t0=time.time();rng=np.random.default_rng(66);LEN={}
    for n,(m,L,d) in ships().items():
        f=snowed(m,d,.20 if n in('steamer','bark') else .11,seed=3,min_nz=.5,exclude=('rope','iron','gold_paint','farshore_flag','farshore_flag_blue','trim_dark'));o.proto(n,f,L);LEN[n]=len(f['F'])
    print('船',LEN,round(time.time()-t0,1),flush=True)
    m,L=crane();o.proto('crane',snowed(m,.18,.11,exclude=('rope','iron')),L);[o.proto(f'stack{i}',stacks(i)) for i in range(10)];o.proto('rack',rack())
    for i in range(3): m,L=boathouse(i);o.proto(f'boathouse{i}',m[0],L);cap_protos(o,f'boathouse{i}',m[1:])
    rs_=np.random.default_rng(778)
    for i in range(10): o.proto(f'folk{i}',folk(np.random.default_rng(900+i),['walk','stand','carry','walk','stand'][i%5],1.55+.04*(i%5)))
    # 岸壁
    q=road_lines(1.0,xr=(-150,330),yr=(560,1130));qm=MB(4);QL=[]
    for p in q:
        p,s=resample(p,1.6);t,n=tangents(p);k=len(p);a=p-n*1.4;z=np.full((k,1),2.28);sec=[(0,-3.),(0,1.95),(-.16,2.0),(-.16,2.30),(.62,2.30),(5.2,2.30)];V=np.stack([np.concatenate([a+n*c,np.full((k,1),zz)],1) for c,zz in sec],1);qm.grid(V[:,:4],'ashlar',smooth=False);qm.grid(V[:,3:5],'granite',smooth=False);W=n[:,None]*np.linspace(.62,5.6,10)[None,:,None]+a[:,None];h=2.31+.12*np.clip(nt.fbm(W,1/3.,4,seed=8)+.45,0,1);qm.grid(np.concatenate([W,h[...,None]],-1),'farshore_road');QL.append((a,n,t,s))
        for i in range(4,k-3,5): A=trans(*(a[i]+n[i]*.35),2.3);qm.lathe([(.20,0),(.15,.35),(.27,.48),(.24,.58),(0,.62)],8,'iron',M=A)
        for i in range(8,k-3,22): qm.box((0,-.12,-1.2),(1.,.2,6.6),'wood_wet',M=trans(*a[i],1.)@rotz(np.degrees(np.arctan2(t[i,1],t[i,0]))))
        h=.16*np.clip(1+nt.fbm(a,1/2.,3,seed=9),0,2);V=np.stack([np.concatenate([a-n*.18,np.full((k,1),2.29)],1),np.concatenate([a-n*.05,(2.30+h)[:,None]],1),np.concatenate([a+n*.35,(2.31+h)[:,None]],1),np.concatenate([a+n*.62,np.full((k,1),2.30)],1)],1);qm.grid(V,'snow_fine')
    o.mesh('quay',qm)
    # 桟橋と係留
    def moor(n,M,x,y,yaw,z=0.): o.place(n,M@trans(x,y,z)@rotz(yaw)@roty(rng.normal(0,1.2)),seed=int(rng.integers(1e6)))
    def coast_y(x): y=np.arange(560,900,.5);return float(y[np.argmax(T.coast_dist(np.full(len(y),float(x)),y)>.2)])
    PI=[(-100,58,4,4.6),(-60,76,-3,5.2),(-22,50,2,4.2),(16,72,-4,5.2),(58,56,3,4.6),(104,66,-6,5.),(150,50,-14,4.4)]
    for k,(x,L,yaw,w) in enumerate(PI):
        M=pier(o,x,coast_y(x)+1.5,L,yaw,w,k,rng);y=9.;side=[y,y]
        for s in(0,1):
            y=8.+3*s;sg=1 if s else -1
            while y<L-4:
                n=str(rng.choice(['schooner','cutter','trawler','barge','tug','row1','row2'],p=[.25,.2,.17,.1,.1,.1,.08]));l,b=dict(schooner=(23,6),cutter=(11.5,3.7),trawler=(13,4.2),barge=(19,5.6),tug=(17,5.2),row1=(4.6,1.7),row2=(5.2,1.9))[n]
                if y+l>L+7: y+=4;continue
                moor(n,M,sg*(w/2+b/2+.5),-(y+l/2),rng.choice([0,180])+rng.normal(0,2));y+=l+rng.uniform(1.2,4)
        for i in range(5): o.place(f'stack{rng.integers(10)}',M@trans(rng.choice([-1,1])*(w/2-1.0),-rng.uniform(6,L-3),2.1)@rotz(90+rng.normal(0,6))@scale(.55),seed=1)
        for i in range(4): o.place(f'folk{rng.integers(10)}',M@trans(rng.uniform(-.5,.5),-rng.uniform(3,L-2),2.12)@rotz(rng.choice([0,180])+rng.normal(0,20)))
    # 岸壁に横付けの大船・起重機・荷
    a,n,t,s=max(QL,key=lambda v:len(v[0]))
    at=lambda x:int(np.argmin(np.abs(a[:,0]-x)+np.where(a[:,1]<700,50,0)))
    def quayM(i,off): return trans(*(a[i]+n[i]*off),0)@rotz(np.degrees(np.arctan2(t[i,1],t[i,0])))
    e=[i for i in range(len(a)) if a[i,0]>240 and 585<a[i,1]<660]
    if e:
        i=e[len(e)//2];hv=ships()['steamer'][0].build()['V'];hv=hv[(hv[:,2]>1.2)&(hv[:,2]<4.6)];k_=np.argsort(np.arctan2(hv[:,1],hv[:,0]));best=None
        for off in np.arange(-6.,-20.,-.25):
            for ya in np.arange(-6,6.1,1.):
                M=quayM(i,off)@rotz(-90+ya);w_=xf(hv[::7],M)[:,:2];j_=np.hypot(*(a[None]-w_[:,None]).transpose(2,0,1)).argmin(1);g_=-((w_-a[j_])*n[j_]).sum(1).max()
                if best is None or g_>best[0]: best=(g_,off,ya,M)
            if best[0]>=1.5: break
        print('汽船と岸壁のすき間 %.2fm (沖へ %.2f, 向き %+.0f°)'%best[:3],flush=True);M=np.array([[-0.9757812, 0.2187487, 0.0, 275.0056763], [-0.2187487, -0.9757812, 0.0, 624.1261597], [0.0, 0.0, 1.0, 0.0], [0.0, 0.0, 0.0, 1.0]]);o.place('steamer',M,seed=11);mm=MB(77);iv=np.linalg.inv(M)
        for y in(-19.,-9.,1.,11.,19.):   # 防舷材(丸太束)とその吊り綱: 船腹と岸壁の間
            sd=1 if (n[i]@M[:2,0])>0 else -1;p0=xf(np.array([sd*4.75,y,0.]),M)[:2];j_=int(np.hypot(*(a-p0).T).argmin());q=a[j_]-n[j_]*.42;mm.cyl((*q,-.4),(*q,2.1),.34,'wood_wet',n=9);mm.cyl((*q,2.1),(*(a[j_]+n[j_]*.35),2.6),.03,'rope',n=4)
        for y,dy in((23.,9.),(21.,-7.),(-23.,-9.),(-21.,7.)):   # もやい綱
            p0=xf(np.array([sd*2.6,y,5.1]),M);t_=xf(np.array([sd*6.,y+dy,0.]),M)[:2];j_=int(np.hypot(*(a-t_).T).argmin());q=a[j_]+n[j_]*.7;mm.tube(catenary(p0,np.array([*q,2.75]),.7,14),.05,'rope',n=5);mm.lathe([(.22,-.1),(.17,.4),(.3,.55),(.26,.68),(0,.72)],9,'iron',M=trans(*q,2.3))
        p0=xf(np.array([sd*4.6,-3.,4.3]),M);j_=int(np.hypot(*(a-p0[:2]).T).argmin());q=np.array([*(a[j_]+n[j_]*2.4),2.45]);d_=q-p0;mm.sweep(np.stack([p0,q]),[(-.55,-.05),(.55,-.05),(.55,.05),(-.55,.05)],'wood_light',smooth=False)
        for s_ in(-1,1):
            nn_=nrm(np.array([-d_[1],d_[0],0.]))*.55*s_;[mm.cyl(p0+d_*f_+nn_,p0+d_*f_+nn_+[0,0,1.],.03,'iron',n=4) for f_ in np.linspace(0,1,6)];mm.cyl(p0+nn_+[0,0,1.],q+nn_+[0,0,1.],.025,'rope',n=4)
        o.mesh('steamer_moor',snowed(mm,.08,.14,seed=4,exclude=('rope','iron')))
    o.place('bark',trans(-138,716,0)@rotz(68),seed=12);o.place('steamer',trans(-181,672,0)@rotz(-80),seed=17);o.place('bark',trans(196,664,0)@rotz(128),seed=13)
    for j,x in enumerate((-82,-40,36,84,128)): o.place('crane',quayM(at(x),3.1)@trans(0,0,2.3)@rotz(rng.uniform(-35,35)),seed=j)
    for i in range(6,len(a)-6,4):
        if rng.random()<.62: o.place(f'stack{rng.integers(10)}',quayM(i,rng.uniform(2.,3.6))@trans(0,0,2.34)@rotz(rng.choice([0,90])+rng.normal(0,8))@scale(rng.uniform(.8,1.1)))
        if rng.random()<.55: o.place(f'folk{rng.integers(10)}',quayM(i,rng.uniform(1.5,6))@trans(rng.uniform(-2,2),0,2.36)@rotz(rng.uniform(0,360)))
    # 沖がかりと小舟(湾内 y>560)
    for n_,x,y,yaw in(('schooner',-150,612,40),('cutter',-96,642,-60),('trawler',-34,628,110),('schooner',62,622,70),('cutter',120,602,20),('tug',10,652,-80),('cutter',-230,640,140),('trawler',170,560,-30),('schooner',-250,742,100),('barge',206,612,150)): o.place(n_,trans(x,y,0)@rotz(yaw)@roty(rng.normal(0,1.5)),seed=int(rng.integers(1e6)))
    for i in range(26): x,y=rng.uniform(-300,240),rng.uniform(590,735);(o.place(f'row{1+i%2}',trans(x,y,-.05)@rotz(rng.uniform(0,360))) if float(T.coast_dist(x,y))<-14 else None)
    # 西の岬の舟屋と干し棚
    for p in road_lines(1.2,xr=(-420,-118),yr=(700,1010)):
        p,s=resample(p,1.);t,n=tangents(p);u=6.
        while u<s[-1]-6:
            i=int(u)
            if i<len(p) and rng.random()<.62: k=int(rng.integers(3));M_=trans(*(p[i]-n[i]*2.6),0)@rotz(np.degrees(np.arctan2(n[i,1],n[i,0]))-90+rng.normal(0,5))@trans(0,0,-.1);o.place(f'boathouse{k}',M_,seed=int(rng.integers(1e6)));caps(o,f'boathouse{k}',M_,rs_,.34);(o.place(str(rng.choice(['cutter','row1','row2','trawler'])),trans(*(p[i]-n[i]*(12+rng.uniform(0,3))),0)@rotz(rng.uniform(0,360)),seed=int(rng.integers(1e6))) if rng.random()<.7 else None);u+=rng.uniform(8.5,15)
            else: u+=rng.uniform(5,12)
    # 岬の岩浜: 波打ち際に岩と打ち上げ氷
    import lighthouse as LH
    for i,(a_,b_) in enumerate(LH.rocks()): o.proto(f'rock{i}',b_);o.proto(f'rockw{i}',dict(a_,mats=['farshore_wetrock']))
    nr=0
    for p in T.iso_road(.8,step=1.5,xr=(-640,-116),yr=(700,1260)):
        n1=nrm(np.gradient(p,axis=0));n1=np.stack([-n1[:,1],n1[:,0]],-1)
        G_=nt.fbm(p,1/28.,3,seed=44);i=np.repeat(np.arange(len(p)),3);i=i[rng.random(len(i))<.62+.5*G_[i]];q=p[i]+n1[i]*rng.normal(0,2.4,(len(i),1));dd=T.coast_dist(q[:,0],q[:,1]);zz=np.maximum(T.height(q[:,0],q[:,1]),-.7);sc=rng.uniform(.45,1.3,len(i))*(1+1.4*np.maximum(G_[i],0));nr+=len(i)
        for k in range(len(i)): o.place(f'rock{"w" if dd[k]<.8 and rng.random()<.6 else ""}{rng.integers(6)}',trans(q[k,0],q[k,1],zz[k]+.12*sc[k])@rotz(rng.uniform(0,360))@rotx(rng.uniform(-14,14))@scale(sc[k]))
    print('岩浜',nr)
    for i in range(9):
        x=rng.uniform(-330,-190);y=coast_y(x)+rng.uniform(9,16);d=float(T.coast_dist(x,y))
        if 8<d<30: o.place('rack',trans(x,y,h1(x,y))@rotz(rng.uniform(-30,30)))
    east(o,QL)
    print('港',round(time.time()-t0,1),flush=True)
