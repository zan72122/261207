"""元の world.frag を読み、評価用シェーダー(距離場)を組み立てる。元ファイルは読むだけ。"""
import os, re, subprocess, json
import moderngl, numpy as np

REF = os.environ.get("SDF_REF", "origin/claude/fervent-mendel-b254py")
def original():
    return subprocess.check_output(["git", "show", f"{REF}:opus56-methodtest2/sdf/world.frag"], cwd=os.path.dirname(os.path.abspath(__file__))).decode()

def shots(src):
    return json.loads(re.search(r"/\*SHOTS(.*?)SHOTS\*/", src, re.S).group(1))

# 抽出用の変更: 格子より薄いもの(花びら・葉・草・布・まつ毛)は厚みを足し、
# 髪は1本ずつの毛ではなく「筋の入った房」にする
def patched(src):
    def sub(a, b):
        nonlocal src
        assert src.count(a) == 1, a
        src = src.replace(a, b)
    i = src.index("float strands(vec2 q2,"); j = src.index("struct Hr{")
    src = src[:i] + """float strands(vec2 q2,float R,float R0,float s,float g,float seed,float fr){
  float env=length(q2)-R; if(env>.004) return env-.0015;
  float a=atan(q2.y,q2.x); float n=floor(R0/.0022)+4.; float u=a/6.2831853*n+.9*sin(s*38.+seed*7.);
  gStr=h11(floor(u+.5)+seed*17.3);
  float k=clamp(R/R0,0.,1.);
  return (env+.00055*abs(sin(3.14159265*u))*k - gTip*.0004)*.9 + gTip*gTip*R*.35;
}
""" + src[j:]
    # 頭皮の髪も同じく1本ずつの毛を「筋の入った面」に置き換える
    i = src.index("float st=(length(f)-g*mix(.17,.41,root))*.7;"); j = src.index("vec3 tg=normalize(ax-v*dot(v,ax)", i)
    src = src[:i] + "float d=dep*.8+.00035*abs(sin(3.14159*u*.35)); h=h11(floor(u*.35)+ci*7.); " + src[j:]
    return src

def program(ctx, src, main, outs=1):
    """PASS_* を定義せず(=関数だけ)、末尾に main を足した評価用プログラム"""
    head, rest = src.split("\n", 1)
    vs = "#version 450\nvoid main(){gl_Position=vec4(vec2((gl_VertexID&1)*4-1,(gl_VertexID>>1)*4-1),0,1);}"
    return ctx.program(vertex_shader=vs, fragment_shader=head + "\n" + rest + "\n" + main)
