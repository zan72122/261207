# 数値の書き換え用: ed.py ファイル <<< "旧 ==> 新" を行ごとに
import sys
f=sys.argv[1];s=open(f).read()
for ln in sys.stdin.read().split('\n@@\n'):
    if '==>' not in ln: continue
    a,b=ln.split('==>');a=a.strip('\n ');b=b.strip('\n ')
    if a not in s: print('見つからない:',a[:80]);continue
    s=s.replace(a,b)
open(f,'w').write(s)
