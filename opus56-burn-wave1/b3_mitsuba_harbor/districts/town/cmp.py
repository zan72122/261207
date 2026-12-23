"""2つの town.pkl の差: cmp.py 旧.pkl  (家の移動・三角の多い順)"""
import pickle,sys,os,numpy as np
A=pickle.load(open(sys.argv[1],'rb'));B=pickle.load(open('build/town.pkl','rb'))
def H(d): return {(n,round(float(M[0,3]),1),round(float(M[1,3]),1)) for n in d['inst'] for M,*_ in d['inst'][n] if n[:3] in('cot','two','thr','fou','war','inn','row','cou','bar','cat','swe')}
a,b=H(A),H(B);print('同じ',len(a&b),'消えた',len(a-b),'増えた',len(b-a));near=lambda s:sorted(q for q in s if q[1]>-110 and q[1]<20 and 0<q[2]<200);print('手前で消えた',near(a-b));print('手前で増えた',near(b-a))
for d in(A,B):
    m={k:len(v['F']) for k,v in d['meshes'].items()};p={k:len(v['mesh']['F']) for k,v in d['protos'].items()};print(sum(m.values()),sum(p.values()),sorted(m.items(),key=lambda t:-t[1])[:9],sorted(p.items(),key=lambda t:-t[1])[:5])
