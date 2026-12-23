"""灯りの形の検査: 空の形・番号の範囲外・非数を数える。lightcheck.py town street ..."""
import pickle,sys,os,numpy as np;R=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
for n in sys.argv[1:] or ['town']:
    d=pickle.load(open(f'{R}/build/{n}.pkl','rb'));bad=[]
    def ck(t,l):
        if l.get('kind')=='sphere': return
        V=np.asarray(l['V']);F=np.asarray(l.get('F',[[0,1,2]]))
        if len(V)==0 or len(F)==0 or F.max()>=len(V) or not np.isfinite(V).all(): bad.append((t,l.get('spd'),V.shape,F.shape))
    for i,l in enumerate(d['lights']): ck(f'world{i}',l)
    for k,p in d['protos'].items(): [ck(k,l) for l in p['lights']]
    print(n,'灯り',len(d['lights']),'不良',len(bad),bad[:5])
