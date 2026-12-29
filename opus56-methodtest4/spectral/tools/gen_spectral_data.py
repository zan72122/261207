#!/usr/bin/env python3
"""実測・公的データから src/spectral_data.inc を生成する。
入力: colour-science(CIE 1931 2deg, 昼光軌跡), refractiveindex.info-database(CC0), MNE同梱の Prahl ヘモグロビン表
使い方: gen_spectral_data.py <refractiveindex database/data> <mne extinction_coef.mat> <out.inc>"""
import sys,re,numpy as np,warnings; warnings.filterwarnings('ignore')
import colour, scipy.io
DB,MNE,OUT=sys.argv[1:4]
L=np.arange(360,831,1.0)
out=['// 自動生成 (tools/gen_spectral_data.py)。360..830nm, 1nm刻み, 471点','#define SPD_N 471']
def arr(n,a,fmt='%.6g'):
    a=np.where(np.abs(a)<1e-30,0,a); out.append('static const float %s[SPD_N]={%s};'%(n,','.join(fmt%v+('f' if ('.' in fmt%v or 'e' in fmt%v) else '.f') for v in a)))
c=colour.MSDS_CMFS['CIE 1931 2 Degree Standard Observer']
X,Y,Z=c.values[:,0],c.values[:,1],c.values[:,2]
arr('CIE_X',X);arr('CIE_Y',Y);arr('CIE_Z',Z)
def ny(a): return a/np.sum(a*Y)     # Y=1 に正規化(測光値で強度指定)
def sd(s): s=s.copy().interpolate(colour.SpectralShape(360,830,1)) if s.shape.interval!=1 else s.copy(); s.align(colour.SpectralShape(360,830,1)); return s.values
def daylight(T):
    xy=colour.temperature.CCT_to_xy_CIE_D(T); return sd(colour.sd_CIE_illuminant_D_series(xy))
def planck(T,l=L):
    l=l*1e-9; return 1/(l**5*(np.exp(1.4387769e-2/(l*T))-1))
D65=daylight(6504*1.0); arr('SPD_D65',ny(D65))
arr('SPD_SKY',ny(daylight(9500)))
# 太陽: 5778K 黒体 x レイリー x エアロゾル(Angstrom) x オゾン(Chappuis帯ガウス近似)  エアマス m
def sun(m,beta=0.06):
    u=L/1000; ray=0.008735*u**-4.08; aer=beta*u**-1.3; oz=0.3*0.128*np.exp(-0.5*((L-603)/42)**2)
    return planck(5778)*np.exp(-m*(ray+aer+oz))
arr('SPD_SUN',ny(sun(1.8)));arr('SPD_SUNLOW',ny(sun(5.0,0.08)))
# 炎: 煤の放射率 ~ 1/lambda を掛けた黒体
arr('SPD_FLAME',ny(planck(1900)/L))
# 生成り麻のカーテン越しの夕日
lin=0.35+0.5/(1+np.exp(-(L-470)/45)); arr('SPD_CURTAIN',ny(sun(3.0)*lin))
# 参考: 3波長LED (METHOD のメタメリズム比較用)
g=lambda m,w:np.exp(-0.5*((L-m)/w)**2); arr('SPD_LED3',ny(1.0*g(455,9)+0.75*g(530,14)+0.95*g(625,9)))
# 屈折率表
def yml(p): return open(DB+'/'+p,encoding='utf-8').read()
def rows(t,n):   # n列の数値行だけを拾う
    r=[x.split() for x in t.splitlines()]; ok=lambda q: len(q)==n and all(re.fullmatch(r'[-+\d.eE]+',z) for z in q)
    a=np.array([[float(z) for z in q] for q in r if ok(q)]); return a[np.argsort(a[:,0])]
def nk(p):
    a=rows(yml(p),3); return np.interp(L,a[:,0]*1000,a[:,1]),np.interp(L,a[:,0]*1000,a[:,2])
for n,p in [('AU','main/Au/nk/Johnson.yml'),('AG','main/Ag/nk/Johnson.yml'),('BRASS','other/alloys/Cu-Zn/nk/Querry-Cu70Zn30.yml')]:
    a,b=nk(p); arr('N_'+n,a);arr('K_'+n,b); print(n,a[[90,190,290]],b[[90,190,290]])
def formula(p):
    t=yml(p); f=int(re.search(r'type: formula (\d)',t).group(1)); c=[float(x) for x in re.search(r'coefficients: ([^\n]+)',t).group(1).split()]
    u=L/1000
    if f in(1,2):
        n2=1+c[0]+sum(c[i]*u**2/(u**2-(c[i+1]**2 if f==1 else c[i+1])) for i in range(1,len(c)-1,2)); return np.sqrt(n2)
    if f==5: return c[0]+sum(c[i]*u**c[i+1] for i in range(1,len(c)-1,2))
    if f==3: return np.sqrt(c[0]+sum(c[i]*u**c[i+1] for i in range(1,len(c)-1,2)))
    raise ValueError((p,f))
def nonly(p):
    t=yml(p)
    if 'formula' in t: return formula(p)
    a=rows(t,2); return np.interp(L,a[:,0]*1000,a[:,1])
D={'DIAMOND':'main/C/nk/Peter.yml','CORUNDUM':'main/Al2O3/nk/Malitson-o.yml','WATER':'main/H2O/nk/Daimon-20.0C.yml','SF11':'specs/schott/optical/N-SF11.yml','SF10':'specs/schott/optical/N-SF10.yml','SF66':'specs/schott/optical/N-SF66.yml','BK7':'specs/schott/optical/N-BK7.yml','SPINEL':'main/MgAl2O4/nk/Tropf.yml'}
tab={}
for n,p in D.items(): tab[n]=formula(p)
for q in ['Jones','McGinty']:
    try: tab['OIL']=nonly('organic/C18H34O2 - oleic acid/nk/%s.yml'%q); print('oleic',q); break
    except Exception as e: print('oleic',q,e)
# ベリル(エメラルド): n_D=1.577, B-G分散0.014 からの Cauchy 係数(DBに無いため文献の代表値から作成)
u=L/1000; tab['BERYL']=1.5647+0.004285/u**2
tab['QUARTZ']=formula('main/SiO2/nk/Ghosh-o.yml')
for n,a in tab.items(): arr('N_'+n,a,'%.7g'); print(n,'nF %.4f nD %.4f nC %.4f'%(a[126],a[229],a[296]),'n400 %.4f n700 %.4f'%(a[40],a[340]))
# 吸収 [1/cm] : 文献の吸収帯中心・幅に基づくガウス和(濃度=1の相対値。実試料の実測ではない)
G=lambda m,w,h:h*np.exp(-4*np.log(2)*((L-m)/w)**2)
arr('ABS_RUBY',G(405,75,3.4)+G(552,88,3.0)+G(693,5,0.6)+G(330,60,4)+0.02)
arr('ABS_SAPPHIRE',G(580,120,2.5)+G(700,150,1.7)+G(388,16,1.0)+G(450,16,0.55)+G(840,200,0.8)+0.02)
arr('ABS_EMERALD',G(430,82,2.8)+G(602,112,2.6)+G(683,7,0.35)+G(340,60,2.5)+0.02)
arr('ABS_AMETHYST',G(545,120,1.5)+G(350,90,1.4)+G(945,200,0.4)+0.02)
arr('ABS_AQUA',G(830,300,0.85)+G(370,40,0.35)+0.012)
arr('ABS_TOPAZ',G(400,130,1.3)+G(330,90,2)+0.02)
# 皮膚: Prahl の HbO2/Hb モル吸光係数 -> 全血(150 g/L) の吸収係数 [1/cm]
e=scipy.io.loadmat(MNE)['extinct_coef']; f=lambda k:np.interp(L,e[:,0],e[:,k])*2.303*150/64500
hbo,hb=f(1),f(2); arr('MUA_HBO2',hbo);arr('MUA_HB',hb)
arr('MUA_MEL',6.6e11*L**-3.33)                       # Jacques メラノソーム [1/cm]
arr('MUA_BASE',0.244+85.3*np.exp(-(L-154)/66.2))      # Jacques 血液・メラニン無しの皮膚 [1/cm]
arr('MUS_SKIN',46.0*(L/500)**-1.421)                  # Jacques 2013 換算散乱係数 [1/cm]
# 髪: Jacques ユー/フェオメラニン (形状のみ。550nm=1)
arr('SH_EUMEL',(L/550)**-3.33);arr('SH_PHEO',(L/550)**-4.75)
open(OUT,'w').write('\n'.join(out)+'\n'); print('ok',len(out))
