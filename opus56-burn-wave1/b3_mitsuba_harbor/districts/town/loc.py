"""市庁舎の局所座標で、範囲内の材質ごとの三角形と範囲を出す: loc.py x0,x1,y0,y1,dz0,dz1 (z は棟から)"""
import pickle,numpy as np,sys
B='/home/user/261207/opus56-burn-wave1/b3_mitsuba_harbor/build/';h=pickle.load(open(B+'town_heroes.pkl','rb'))['p']['townhall'];s=h['size'];print({k:s[k] for k in('w','d','H','ridge')},[np.asarray(p)[:3,3].round(2).tolist() for p in h.get('pots',[])])
a=[float(v) for v in sys.argv[1].split(',')];m=h['mesh'];C=m['V'][m['F']].mean(1);r=s['ridge'];k=(C[:,0]>a[0])&(C[:,0]<a[1])&(C[:,1]>a[2])&(C[:,1]<a[3])&(C[:,2]>r+a[4])&(C[:,2]<r+a[5])
for q in np.unique(m['M'][k]): c=C[k][m['M'][k]==q];print(m['mats'][q],len(c),c.min(0).round(2),c.max(0).round(2))
