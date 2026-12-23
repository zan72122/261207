"""QUOTA.md の数を build/street.pkl の複製から数える"""
import sys;sys.path.insert(0,__import__("os").path.dirname(__import__("os").path.dirname(__import__("os").path.dirname(__import__("os").path.abspath(__file__)))))
import numpy as np;from collections import Counter
from core import out as O, terrain as T
d=O.load('street')
def cat(n):
    if n[:2]=='h_': return '家'
    if n in('pier','pierball','bay','fence') or n.startswith('gatepost'): return '構造'
    if n.startswith('folk'): return '人'
    if n.startswith(('chunk','clod','crumb')): return '落雪塊'
    if n.rstrip('0123456789') in('lamp','lampb','keylamp','arch','stall','cart','well','ftree','bench','shed','laundry','snowman','scope','swan','hoist','kama','gate','sledload','bare','bush','fir'): return '中物'
    return '小物'
for s,a,b,w in (('S1',-8.7,44.1,-1),('S2',-8,24.7,1),('S3W',44.1,70,-1),('S3E',24.7,70,1),('S4',70,140,0),('S5',140,230,0),('S6',-60,-8.7,0)):
    c=Counter();k={}
    for n,I in d['inst'].items():
        for M,_,_ in I:
            y=M[1,3];u=M[0,3]-float(T.street_x(y))
            if a<=y<b and (w==0 or u*w>0) and not(abs(u)>14.3 and n[:2]!='h_'): c[cat(n)]+=1;k.setdefault(cat(n),Counter())[n]+=1
    print(s,dict(c));print('   中',dict(k.get('中物',{})),'\n   小',dict(k.get('小物',{})),'\n   家',list(k.get('家',{})))
