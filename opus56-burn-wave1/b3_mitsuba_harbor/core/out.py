"""区画の出力形式。districts/<名>/build.py が Out に積んで save() → build/<名>.pkl
灯り: L は輝度(相対 cd/m^2。目安: 窓 9-24 / 店先 18-34 / 提灯・行灯 80-250 / 街灯の火屋 300-900 / 空 0.3-1.5), spd は spd.LIGHT の名前"""
import pickle, os, numpy as np
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));BUILD=os.environ.get('HARBOR_BUILD') or ROOT+'/build'   # HARBOR_BUILD: 凍結した場面のフォルダから描く時に指定
def quad_mesh(a,b,c,d): return np.array([a,b,c,d],np.float32),np.array([[0,1,2],[0,2,3]],np.uint32)
class Out:
    def __init__(s,name): s.name=name;s.d=dict(name=name,meshes={},protos={},inst={},lights=[],special={},raw={},cuts=[],delta=[],stats={})
    def mesh(s,name,m):
        """ワールド座標の不透明メッシュ(MB か build 済み dict)"""
        s.d['meshes'][name]=m.build() if hasattr(m,'build') else m
    def proto(s,name,m,lights=(),special=None):
        """複製元。lights: light_quad/light_mesh/light_sphere の戻り値のリスト(ローカル座標)。special: {材質名(GLASS): mesh}"""
        s.d['protos'][name]=dict(mesh=m.build() if hasattr(m,'build') else m,lights=list(lights),special={k:(v.build() if hasattr(v,'build') else v) for k,v in (special or {}).items()});s.d['inst'].setdefault(name,[])
    def place(s,name,M,seed=0,lit=1.):
        """複製。lit: 灯りの点く確率への倍率(0で消灯)"""
        s.d['inst'][name].append((np.asarray(M,np.float32),int(seed),float(lit)))
    @staticmethod
    def light_quad(a,b,c,d,spd='window',L=15.,p=1.,group=0):
        """a→b→c→d 反時計回りに見える側が発光面。p: 点灯確率, group: 同じ group は一緒に点く"""
        V,F=quad_mesh(a,b,c,d);return dict(kind='mesh',V=V,F=F,spd=spd,L=float(L),p=p,group=group)
    @staticmethod
    def light_mesh(m,spd='oil',L=150.,p=1.,group=0):
        m=m.build() if hasattr(m,'build') else m;return dict(kind='mesh',V=m['V'],F=m['F'],spd=spd,L=float(L),p=p,group=group)
    @staticmethod
    def light_sphere(c,r,spd='gas',L=500.,p=1.,group=0): return dict(kind='sphere',c=np.asarray(c,np.float32),r=float(r),spd=spd,L=float(L),p=p,group=group)
    def light(s,l): s.d['lights'].append(l)
    def special(s,name,glass,m):
        """ワールド座標の誘電体/水。glass: mats.GLASS の名前 か 'water'"""
        s.d['special'][name]=(glass,m.build() if hasattr(m,'build') else m)
    def raw(s,name,d): s.d['raw'][name]=d   # 生の Mitsuba 辞書(髪の曲線など)
    def cut(s,poly,dz=-.6): s.d['cuts'].append((np.asarray(poly,np.float32),float(dz)))   # 地面をこの多角形内で dz 下げる(自前の路面・岸壁を敷く所)
    def ground_delta(s,x0,y0,res,dz): s.d['delta'].append(dict(x0=x0,y0=y0,res=res,dz=np.asarray(dz,np.float32)))   # 雪面への加算高さ格子(吹きだまり・足跡・道)
    def check(s):
        """面・材質・乱数・法線の数と非有限値の検査。不整合の一覧を返す(空なら良い)"""
        bad=[]
        for n,m in list(s.d['meshes'].items())+[(k,p['mesh']) for k,p in s.d['protos'].items()]:
            F,M,R,V,N=(m.get(k) for k in('F','M','R','V','N'))
            if not(len(F)==len(M)==len(R)): bad.append((n,'面/材質/乱数の数',len(F),len(M),len(R)))
            if len(F) and int(F.max())>=len(V): bad.append((n,'添字が頂点数を超える'))
            if N is not None and len(N)!=len(V): bad.append((n,'法線の数',len(V),len(N)))
            if not np.isfinite(V).all() or (N is not None and not np.isfinite(N).all()): bad.append((n,'非有限値'))
        return bad
    def save(s):
        ok=lambda l:l['kind']!='mesh' or len(l['F'])>0   # 面の無い灯りは組立を止めるので除く
        n=len(s.d['lights'])+sum(len(p['lights']) for p in s.d['protos'].values())
        s.d['lights']=[l for l in s.d['lights'] if ok(l)]
        for p in s.d['protos'].values(): p['lights']=[l for l in p['lights'] if ok(l)]
        n-=len(s.d['lights'])+sum(len(p['lights']) for p in s.d['protos'].values())
        if n: print(s.name,'空の灯りを除いた:',n)
        b=s.check()
        if b: raise ValueError(f'{s.name}: 形状データの不整合 {b[:8]} (前の pkl は残した)')
        os.makedirs(BUILD,exist_ok=True);t=sum(len(m['F']) for m in s.d['meshes'].values());p=sum(len(q['mesh']['F']) for q in s.d['protos'].values());i=sum(len(v) for v in s.d['inst'].values());v=sum(len(s.d['protos'][k]['mesh']['F'])*len(q) for k,q in s.d['inst'].items())
        s.d['stats']=dict(world_tris=t,proto_tris=p,protos=len(s.d['protos']),instances=i,instanced_tris=v,lights=len(s.d['lights']));f=f'{BUILD}/{s.name}.pkl'
        with open(f+'.tmp','wb') as h: pickle.dump(s.d,h,4)
        os.replace(f+'.tmp',f);print(s.name,s.d['stats'],f'{os.path.getsize(f)/1e6:.1f}MB')
def load(name):
    with open(f'{BUILD}/{name}.pkl','rb') as h: return pickle.load(h)
