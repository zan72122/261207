"""型を1つだけ並べて形を見る: one.py 出力 カメラ(ox,oy,oz:tx,ty,tz:fov) 型 型 ...  (build/town_houses.pkl から。TOWN_NEW=1 なら今のソースで作り直す)"""
import sys,os,subprocess;D=os.path.dirname(os.path.abspath(__file__));sys.path[:0]=[D,os.path.dirname(os.path.dirname(D))]
import pickle,numpy as np,houses as HS
from core import out as O
from core.mb import *
N=sys.argv[3:];new=os.environ.get('TOWN_NEW');P={n:HS.make(n,HS.styles()[n],.11) for n in N} if new else {n:pickle.load(open(O.BUILD+'/town_houses.pkl','rb'))['h'][n] for n in N}
o=O.Out('town_view_t');x=0
for n in N: h=P[n];o.proto(n,h['mesh'],h['lights']);w=h['size']['w']/2+2;x+=w;o.place(n,trans(x,0,0));x+=w;print(n,h['size'],len(h['mesh']['F']),'x=',x-w)
o.save();a,b,f=sys.argv[2].split(':');W=os.path.dirname(os.path.dirname(D));subprocess.run([sys.executable,D+'/preview.py','--only','town_view_t','--o='+a,'--t='+b,'--fov',f,'--res','1280x640','--out',W+'/wip/town/'+sys.argv[1]],timeout=80);os.remove(O.BUILD+'/town_view_t.pkl')
