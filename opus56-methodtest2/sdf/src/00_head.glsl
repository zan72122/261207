#version 450
// ============================================================================
//  氷の宮殿と春のプリンセス ― 世界全体を1枚のGLSLで描く（SDFレイマーチング＋経路追跡）
//  形はすべて符号付き距離関数。頂点・三角形・テクスチャは一つも無い。
//  0 設定 / 1 乱数・色・雑音 / 2 SDF部品 / 3 プリンセス / 4 氷の彫刻 / 5 広間 / 6 水と花
//  7 世界の合成 map() / 8 光と材質 / 9 経路追跡の状態機械 / 10 後処理
// ============================================================================
/*SHOTS
{
 "_": {"uCamP": [0.48, 1.6, 3.7], "uCamT": [0.10, 1.49, -1.6], "uFov": 50, "uRoll": 0, "uAper": 0.002, "uFocus": 4.8, "uExp": 1.04, "uObj": 65535, "uStudio": 0, "uStrand": 0.0016, "uBright": 1.0},
 "hall": {},
 "face": {"uCamP": [-0.9111, 1.4182, -0.7272], "uCamT": [0.1916, 1.4843, -1.0531], "uFov": 15, "uRoll": -0.0404, "uAper": 0.0, "uFocus": 1.15, "uObj": 112, "uStudio": 1, "uStrand": 0.0008},
 "facefront": {"uCamP": [-0.5597, 1.4239, -0.1845], "uCamT": [0.1916, 1.4843, -1.0531], "uFov": 15, "uRoll": -0.08, "uAper": 0.0, "uFocus": 1.15, "uObj": 112, "uStudio": 1, "uStrand": 0.0008},
 "faceside": {"uCamP": [1.0543, 1.5881, -0.2998], "uCamT": [0.2049, 1.4823, -1.0682], "uFov": 15, "uRoll": -0.0516, "uAper": 0.0, "uFocus": 1.15, "uObj": 112, "uStudio": 1, "uStrand": 0.0008},
 "eye": {"uCamP": [-0.3907, 1.4841, -0.2329], "uCamT": [0.2102, 1.5024, -1.0358], "uFov": 3.6, "uRoll": -0.0834, "uAper": 0.0, "uFocus": 1.15, "uObj": 112, "uStudio": 1, "uStrand": 0.0008},
 "body": {"uCamP": [-0.6, 1.3, 2.6], "uCamT": [0.1, 0.85, -1.05], "uFov": 28, "uAper": 0.0, "uFocus": 3.2, "uObj": 112, "uStudio": 1, "uStrand": 0.0016},
 "unicorn": {"uCamP": [-0.35, 1.25, 2.3], "uCamT": [-0.69, 0.88, -1.45], "uFov": 36, "uAper": 0.003, "uFocus": 3.7, "uExp": 1.08, "uStrand": 0.0010},
 "portrait": {"uCamP": [-0.1, 1.5, 0.58], "uCamT": [-0.02, 1.375, -1.08], "uFov": 25, "uAper": 0.0045, "uFocus": 1.66, "uStrand": 0.0007, "uExp": 1.08},
 "closeup": {"uCamP": [-0.16, 1.505, 0.10], "uCamT": [0.165, 1.468, -1.05], "uFov": 17.5, "uAper": 0.007, "uFocus": 1.19, "uStrand": 0.0006, "uExp": 0.98},
 "melt": {"uCamP": [0.20, 0.62, 0.50], "uCamT": [-0.55, 0.10, -0.95], "uFov": 36.0, "uAper": 0.004, "uFocus": 1.45, "uExp": 1.02},
 "swan": {"uCamP": [0.55, 1.25, 0.55], "uCamT": [1.29, 0.925, -1.75], "uFov": 26.5, "uAper": 0.004, "uFocus": 2.4, "uExp": 1.10},
 "face2": {"uCamP": [0.0205, 1.5172, 0.0853], "uCamT": [0.1916, 1.4843, -1.0531], "uFov": 15, "uRoll": -0.0943, "uAper": 0.0, "uFocus": 1.15, "uObj": 112, "uStudio": 1, "uStrand": 0.0008},
 "eyes": {"uCamP": [-0.6854, 1.4437, -0.4244], "uCamT": [0.1835, 1.4998, -1.0458], "uFov": 7, "uRoll": -0.0661, "uAper": 0.0, "uFocus": 1.15, "uObj": 112, "uStudio": 1, "uStrand": 0.0008},
 "lips": {"uCamP": [-0.6817, 1.4039, -0.4238], "uCamT": [0.1886, 1.446, -1.045], "uFov": 6.5, "uRoll": -0.066, "uAper": 0.0, "uFocus": 1.15, "uObj": 112, "uStudio": 1, "uStrand": 0.0008},
 "nose": {"uCamP": [-0.4725, 1.1949, -0.2566], "uCamT": [0.1872, 1.4609, -1.0453], "uFov": 6.5, "uRoll": -0.0825, "uAper": 0.0, "uFocus": 1.15, "uObj": 112, "uStudio": 1, "uStrand": 0.0008}
}
SHOTS*/
precision highp float;
uniform vec2 uRes, uOfs; uniform int uSeed, uSpp, uMode, uStep;
uniform vec3 uCamP, uCamT; uniform float uFov, uRoll, uAper, uFocus, uExp, uStrand, uBright, uObj, uStudio;
const float PI=3.14159265;

// ------------------------------------------------------------ 1 乱数・色・雑音
uint gRng;
uint pcg(){ gRng=gRng*747796405u+2891336453u; uint w=((gRng>>((gRng>>28u)+4u))^gRng)*277803737u; return (w>>22u)^w; }
float rnd(){ return float(pcg()>>8u)*(1./16777216.); }
vec2 rnd2(){ return vec2(rnd(),rnd()); }
// OKLCH → 線形sRGB（Björn Ottosson の行列）。色は必ずここを通して定義する
vec3 lch(float L,float C,float h){
  h*=PI/180.; float a=C*cos(h),b=C*sin(h);
  float l=L+.3963377774*a+.2158037573*b, m=L-.1055613458*a-.0638541728*b, s=L-.0894841775*a-1.2914855480*b;
  l*=l*l; m*=m*m; s*=s*s;
  return max(vec3(4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.7076147010*s),vec3(0.));
}
float h11(float p){ p=fract(p*.1031); p*=p+33.33; p*=p+p; return fract(p); }
float h21(vec2 p){ vec3 q=fract(vec3(p.xyx)*.1031); q+=dot(q,q.yzx+33.33); return fract((q.x+q.y)*q.z); }
vec2 h22(vec2 p){ vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973)); q+=dot(q,q.yzx+33.33); return fract((q.xx+q.yz)*q.zy); }
float h31(vec3 p){ p=fract(p*.1031); p+=dot(p,p.zyx+31.32); return fract((p.x+p.y)*p.z); }
float vn(vec3 p){ vec3 i=floor(p),f=p-i; f=f*f*(3.-2.*f);
  return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z)*2.-1.; }
float vn2(vec2 p){ vec2 i=floor(p),f=p-i; f=f*f*(3.-2.*f); return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y)*2.-1.; }
float vn1(float x){ float i=floor(x),f=x-i; f=f*f*(3.-2.*f); return mix(h11(i),h11(i+1.),f)*2.-1.; }

// ------------------------------------------------------------ 2 SDF部品
float sat(float x){ return clamp(x,0.,1.); }
float dot2(vec3 v){ return dot(v,v); }
mat2 rot2(float a){ float c=cos(a),s=sin(a); return mat2(c,-s,s,c); }   // v*rot2(a): 反時計回りに a
float ell(vec3 p,vec3 r){ vec3 q=p/r; float k0=length(q),k1=length(q/r); return k0*(k0-1.)/max(k1,1e-6); }
float smin(float a,float b,float k){ float h=max(k-abs(a-b),0.)/k; return min(a,b)-h*h*k*.25; }
float smax(float a,float b,float k){ return -smin(-a,-b,k); }
vec2 sminM(float a,float b,float k){ float h=.5+.5*clamp((a-b)/k,-1.,1.); float e=max(k-abs(a-b),0.)/k; return vec2(min(a,b)-e*e*k*.25,h); } // y:0=a側 1=b側
float box(vec3 p,vec3 b){ vec3 q=abs(p)-b; return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.); }
float box2(vec2 p,vec2 b){ vec2 q=abs(p)-b; return length(max(q,0.))+min(max(q.x,q.y),0.); }
float rcone(vec3 p,vec3 a,vec3 b,float ra,float rb){ vec3 pa=p-a,ba=b-a; float h=sat(dot(pa,ba)/dot(ba,ba)); return length(pa-ba*h)-mix(ra,rb,h); }
vec2 seg(vec3 p,vec3 a,vec3 b){ vec3 pa=p-a,ba=b-a; float h=sat(dot(pa,ba)/dot(ba,ba)); return vec2(length(pa-ba*h),h); }
// 二次ベジェ曲線への距離（粗く3点→ガウス・ニュートン2回）。x=距離 y=曲線の媒介変数
vec2 bez(vec3 p,vec3 A,vec3 B,vec3 C){
  vec3 a=B-A,b=A-2.*B+C,d=A-p; float t=0.,m=1e9;
  for(int i=0;i<3;i++){ float s=.12+.38*float(i); vec3 e=d+s*(2.*a+s*b); float q=dot(e,e); if(q<m){m=q;t=s;} }
  for(int i=0;i<3;i++){ vec3 e=d+t*(2.*a+t*b),v=2.*(a+t*b); t=sat(t-dot(e,v)/dot(v,v)); }
  return vec2(length(d+t*(2.*a+t*b)),t);
}
vec3 bezT(float t,vec3 A,vec3 B,vec3 C){ return normalize((B-A)+t*(A-2.*B+C)); }
// 尖頭アーチの2D距離（内側が負）。w=半幅 ys=起拱点 k=とがり（円の中心を反対側へ k*w ずらす）
float arch2(vec2 p,float w,float ys,float k){ p.x=abs(p.x); if(p.y<ys) return p.x-w; float c=k*w,R=w+c; return length(vec2(p.x+c,p.y-ys))-R; }

// 命中時の材質情報（map が一番近い形のものを書き込む）
int gId; vec3 gQ; vec3 gT; float gM;
