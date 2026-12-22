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
// ------------------------------------------------------------ 3 プリンセス（骨格の係数）
float gBase;   // カーネルを足す前の滑らかな下地
// fitHead: 楕円体 5 個の smooth-min ＋ 盛り削りカーネル（1-|q|²)³ を正中 26・左右対 60 個。頭部局所座標[m]、x=0 で左右対称
const vec4 Headc[26]=vec4[](vec4(-.03176,.0399,.99952,-.03093),vec4(-.0631,-.12544,.97608,-.21741),vec4(-.09168,-.12236,.8362,-.54842),vec4(-.02248,.04089,.86466,.50235),vec4(-.11168,-.02647,.60495,.79626),vec4(.01545,-.15542,-.18522,.9827),vec4(-.01314,-.14672,.99995,-.00986),vec4(.06759,-.14156,.78085,-.62472),vec4(-.09755,.02332,.80986,.58663),vec4(-.06211,.03781,.91615,.40084),vec4(.11315,-.08977,-.12474,-.99219),vec4(.11074,-.05298,.99256,.12173),vec4(.08869,-.00799,.64717,.76235),vec4(-.06471,.03466,.97263,.23237),vec4(-.07953,.02757,.99913,.04167),vec4(.08746,-.12262,.5063,.86236),vec4(-.09689,-.04837,.96418,-.26524),vec4(-.11961,-.04202,.60722,.79453),vec4(.07231,-.14244,.64744,.76212),vec4(-.01802,-.1415,.9763,.21644),vec4(.08428,-.14549,.9607,.2776),vec4(-.1009,-.00035,.78088,.62468),vec4(.02695,-.16389,.98977,.14267),vec4(-.02088,.02464,-.45016,-.89295),vec4(.10415,-.14779,.72067,.69328),vec4(.0741,-.1508,.90848,.41794));
const vec4 Headd[26]=vec4[](vec4(54.6,58.2,13.0,.00812),vec4(4.1,10.6,13.9,-.01253),vec4(18.6,20.9,9.4,-.00422),vec4(26.3,32.5,14.9,.01388),vec4(13.3,25.4,21.4,-.01563),vec4(22.4,5.0,18.9,-.00439),vec4(3.1,78.6,12.0,-.00099),vec4(27.7,8.2,12.2,-.00252),vec4(23.2,23.5,17.4,.01287),vec4(31.9,27.4,16.8,.01458),vec4(11.0,19.8,27.7,-.00225),vec4(14.9,5.3,29.7,-.00277),vec4(15.5,26.0,7.5,-.00198),vec4(39.1,78.0,35.7,-.00567),vec4(40.9,70.9,53.6,-.00487),vec4(6.5,81.2,25.3,.00089),vec4(24.4,37.4,52.2,.00458),vec4(33.3,46.3,36.7,.00455),vec4(11.9,95.2,7.7,.00094),vec4(29.3,41.8,34.2,.00204),vec4(82.8,17.7,19.7,.00145),vec4(44.1,59.7,14.2,-.00369),vec4(51.7,37.6,27.3,.00191),vec4(122.5,53.5,82.5,.00258),vec4(145.1,144.1,108.1,.00032),vec4(235.0,301.9,264.5,.00101));
const vec3 Headm[60]=vec3[](vec3(.04299,-.13034,-.11072),vec3(.01629,-.00867,.02782),vec3(.06928,-.13477,-.13312),vec3(.0467,-.09423,-.04863),vec3(.05518,-.00391,.02453),vec3(.0452,.01186,-.00833),vec3(.01804,-.00291,-.00989),vec3(.05009,-.14178,-.08916),vec3(.06778,-.14631,-.11736),vec3(.05253,-.14635,-.14075),vec3(.00897,.00025,.00831),vec3(.01368,-.00298,-.0175),vec3(.02474,-.00512,-.01364),vec3(.03523,-.00541,.01158),vec3(.02634,.00842,-.00987),vec3(.01424,.00634,-.00588),vec3(.01503,-.00471,.01964),vec3(.02668,.00584,-.17345),vec3(.02861,.0504,-.15278),vec3(.06699,-.00332,-.11644),vec3(.02708,-.05867,-.01542),vec3(.06608,.05093,-.08519),vec3(.06768,.04207,-.07021),vec3(.04038,.10204,-.09963),vec3(.07053,.01498,-.10258),vec3(.06472,.03561,-.08557),vec3(.03203,.06761,.00669),vec3(.06194,.06755,-.06131),vec3(.03735,.09027,-.13708),vec3(.06072,-.03465,-.05672),vec3(.00002,-.02995,-.04178),vec3(.02748,.00809,.01466),vec3(.02324,.00282,.01278),vec3(.03184,-.00857,.00243),vec3(.01006,.00233,.00561),vec3(.02378,.01077,.00216),vec3(.05047,-.02619,-.13228),vec3(.01178,-.03381,.02902),vec3(.0267,-.00589,.01176),vec3(.00883,-.07879,.01698),vec3(.03868,-.00608,.01552),vec3(.01669,-.00003,.00341),vec3(.02779,.0005,-.00027),vec3(.01126,.00548,.01248),vec3(.00528,-.03636,.02675),vec3(.01507,-.00482,.01034),vec3(.05822,-.05959,-.04768),vec3(.01292,-.03358,-.12242),vec3(.04439,-.06473,-.03651),vec3(.01057,.01956,.01118),vec3(.02956,-.06005,-.01145),vec3(.02995,.00539,.0157),vec3(.03564,.0112,.01294),vec3(.02532,.01285,.00702),vec3(.0245,.00248,.01356),vec3(.01516,.01636,.00893),vec3(.00905,-.00488,.00419),vec3(.01049,-.0038,.00424),vec3(.03539,-.00696,-.00643),vec3(.01519,-.0032,.00949));
const vec2 Headr[60]=vec2[](vec2(.88451,.46652),vec2(-.72025,.69371),vec2(.85812,.51345),vec2(.78538,-.61902),vec2(.92263,.38569),vec2(.99473,.1025),vec2(-.45808,.88891),vec2(.95689,.29047),vec2(.37355,-.92761),vec2(.87381,.48626),vec2(.30782,.95144),vec2(.99972,.02347),vec2(.94004,-.34106),vec2(.27264,.96212),vec2(.99771,.06768),vec2(.99947,.03259),vec2(.29669,.95497),vec2(.99083,-.13511),vec2(.94641,.32298),vec2(-.17999,.98367),vec2(.94006,-.341),vec2(.86949,.49396),vec2(.9386,.345),vec2(.9581,-.28645),vec2(-.6145,-.78891),vec2(.9474,.32006),vec2(.49295,-.87006),vec2(.91902,.39421),vec2(.99874,-.05011),vec2(-.42107,.90703),vec2(1.,-.00202),vec2(.95538,-.29538),vec2(.11314,-.99358),vec2(.7826,-.62253),vec2(.99913,-.04172),vec2(-.82535,-.56463),vec2(-.4512,-.89242),vec2(.88699,.46179),vec2(.9938,.11121),vec2(.94102,-.33836),vec2(-.31076,.95049),vec2(.93373,-.35798),vec2(.75689,-.65355),vec2(-.2018,.97943),vec2(.97271,.23203),vec2(.95604,-.29323),vec2(.66812,-.74405),vec2(.99825,.05921),vec2(.90138,.43304),vec2(.95662,.29133),vec2(.47223,.88147),vec2(.99525,-.0974),vec2(-.06865,.99764),vec2(.99859,.05305),vec2(.98752,.1575),vec2(.99685,.07929),vec2(.60456,-.79656),vec2(.85401,.52025),vec2(.98302,-.1835),vec2(.57502,.81814));
const vec4 Headn[60]=vec4[](vec4(14.1,18.2,27.2,.00933),vec4(26.3,32.8,25.4,-.00697),vec4(11.5,22.6,16.8,.01523),vec4(33.3,23.3,21.4,-.00497),vec4(8.5,24.0,16.1,-.00562),vec4(5.9,32.2,25.9,-.00246),vec4(22.0,30.2,26.0,-.01157),vec4(12.1,26.4,21.7,.00773),vec4(33.3,4.2,3.6,.01019),vec4(7.0,13.6,22.5,.01296),vec4(35.5,59.2,48.6,-.0055),vec4(49.3,15.6,60.8,-.0053),vec4(39.7,22.7,39.5,-.00844),vec4(55.7,26.4,29.6,-.00317),vec4(42.8,16.2,42.7,-.00785),vec4(26.3,30.2,45.0,-.00755),vec4(41.4,52.7,37.9,-.0051),vec4(22.4,15.0,16.6,-.00281),vec4(43.1,25.5,23.3,-.00281),vec4(13.8,21.5,15.7,.0041),vec4(55.3,55.2,45.4,-.00621),vec4(6.2,18.4,38.1,-.00107),vec4(15.8,30.6,4.0,-.00088),vec4(13.3,38.7,54.0,.00174),vec4(23.3,28.2,34.5,-.00283),vec4(4.9,25.9,20.8,-.00153),vec4(24.2,17.9,16.8,.00235),vec4(5.8,22.9,25.7,-.00149),vec4(44.4,8.6,10.1,.00155),vec4(18.3,30.2,9.1,.00251),vec4(18.5,10.1,16.5,-.0188),vec4(50.8,93.2,56.5,-.00363),vec4(104.4,54.9,102.5,.00317),vec4(80.2,39.8,89.2,.00267),vec4(128.2,27.2,132.1,-.00258),vec4(51.2,36.4,80.4,-.00426),vec4(29.7,17.5,23.4,.00512),vec4(107.1,81.1,85.3,.00325),vec4(56.5,79.7,51.3,.00437),vec4(25.4,76.7,85.9,-.00148),vec4(156.9,76.9,72.9,.00173),vec4(103.8,104.1,104.4,.00331),vec4(76.3,39.6,80.6,-.00431),vec4(44.1,115.0,127.0,.00126),vec4(145.5,121.1,118.0,-.00239),vec4(53.1,110.6,155.8,.00147),vec4(11.9,37.2,31.7,.00313),vec4(41.0,25.8,35.7,-.00227),vec4(44.0,13.5,39.3,.00273),vec4(159.4,240.3,172.0,.00018),vec4(112.3,107.6,52.0,-.00299),vec4(80.2,253.2,83.8,.00138),vec4(55.0,24.8,42.0,.00238),vec4(197.9,121.7,279.9,.00085),vec4(78.4,194.1,195.4,-.00176),vec4(222.5,259.4,185.1,-.0005),vec4(86.0,242.4,211.0,-.00109),vec4(164.4,48.9,126.6,-.00199),vec4(86.3,27.8,88.4,-.00305),vec4(218.0,73.5,213.5,-.00155));
float fitHead(vec3 p){ vec3 a=vec3(abs(p.x),p.yz); float d,e; 
  e=ell(a-vec3(0.,.02079,-.06734),vec3(.07068,.09448,.09232)); d=e;
  e=ell(a-vec3(0.,-.01965,-.04142),vec3(.0561,.07932,.05567)); d=smin(d,e,.02);
  e=ell(a-vec3(0.,-.07179,-.03121),vec3(.03399,.04478,.04207)); d=smin(d,e,.02);
  e=ell(a-vec3(0.,-.083,-.08847),vec3(.04116,.1152,.044)); d=smin(d,e,.02);
  e=ell(a-vec3(.01783,-.01853,-.01352),vec3(.03781,.0605,.03241)); d=smin(d,e,.02);
  gBase=d; if(d>.045) return d-.012; if(d<-.03) return d; float s=0.;
  for(int i=0;i<26;i++){ vec4 c=Headc[i],k=Headd[i]; vec2 u=a.yz-c.xy; vec3 q=vec3(a.x,c.z*u.x+c.w*u.y,-c.w*u.x+c.z*u.y)*k.xyz; float w=max(1.-dot(q,q),0.); s+=k.w*w*w*w; }
  for(int i=0;i<60;i++){ vec3 c=Headm[i]; vec2 r=Headr[i]; vec4 k=Headn[i]; vec3 u=a-c; vec3 q=vec3(r.x*u.x+r.y*u.y,-r.y*u.x+r.x*u.y,u.z)*k.xyz; float w=max(1.-dot(q,q),0.); s+=k.w*w*w*w;
    u.x=-a.x-c.x; q=vec3(r.x*u.x+r.y*u.y,-r.y*u.x+r.x*u.y,u.z)*k.xyz; w=max(1.-dot(q,q),0.); s+=k.w*w*w*w; }
  return d-s; }
// fitBust: 楕円体 5 個の smooth-min ＋ 盛り削りカーネル（1-|q|²)³ を正中 14・左右対 34 個。頭部局所座標[m]、x=0 で左右対称
const vec4 Bustc[14]=vec4[](vec4(-.42299,-.11243,.99808,.06187),vec4(-.38361,-.11585,.98114,.19332),vec4(-.32236,-.15445,.76719,.64142),vec4(-.14497,-.0369,.42965,-.90299),vec4(-.30618,.04665,-.43706,.89943),vec4(-.41533,.04245,.59353,-.80481),vec4(-.17613,-.16725,.76462,.64448),vec4(-.28051,-.17285,.95093,-.3094),vec4(-.12078,-.10643,.93473,-.35536),vec4(-.23901,-.16435,.91539,.40257),vec4(-.23013,-.00404,.85494,-.51873),vec4(-.18199,-.04288,.99988,-.01549),vec4(-.25362,.01357,.31725,.94834),vec4(-.12564,-.03704,.99924,.03903));
const vec4 Bustd[14]=vec4[](vec4(12.8,17.1,3.6,-.00755),vec4(17.7,11.5,9.7,-.0133),vec4(8.8,6.2,8.8,-.01396),vec4(17.2,21.8,7.6,.00769),vec4(54.4,18.6,8.5,-.0028),vec4(29.6,5.9,15.5,-.00504),vec4(12.5,15.4,6.9,.00254),vec4(20.1,6.7,10.7,-.00391),vec4(11.1,36.7,24.1,.00819),vec4(87.1,6.2,22.8,-.00174),vec4(25.3,30.0,4.2,-.00176),vec4(26.9,11.0,32.4,-.00545),vec4(70.2,16.6,24.6,-.00118),vec4(5.8,40.4,53.9,.00419));
const vec3 Bustm[34]=vec3[](vec3(.15276,-.31291,-.06285),vec3(.14364,-.29001,-.06051),vec3(.07805,-.1688,-.16155),vec3(.12474,-.32174,-.07281),vec3(.01767,-.43681,-.16582),vec3(.14759,-.29949,-.12808),vec3(.01748,-.10637,-.06307),vec3(.06801,-.37271,.03701),vec3(.03325,-.18641,-.04124),vec3(.07895,-.2623,-.00282),vec3(.08282,-.2943,.03811),vec3(.01967,-.38296,.0518),vec3(.09825,-.3121,.03957),vec3(.16413,-.17135,-.09464),vec3(.13441,-.27896,-.08358),vec3(.02548,-.31555,.03547),vec3(.03503,-.18243,-.18299),vec3(.10322,-.16046,-.14013),vec3(.08329,-.45059,-.10565),vec3(.11835,-.36254,-.11682),vec3(.10313,-.31838,.04412),vec3(.13322,-.31018,-.12982),vec3(.10944,-.3633,.04725),vec3(.06047,-.1432,-.13023),vec3(.12884,-.36028,-.06491),vec3(.12448,-.25463,-.15383),vec3(.15944,-.1656,-.12616),vec3(.11512,-.34919,-.01596),vec3(.08737,-.44222,.00638),vec3(.15472,-.27347,-.12795),vec3(.14227,-.27496,-.1055),vec3(.15397,-.28982,-.06438),vec3(.1388,-.27678,-.13755),vec3(.12601,-.25288,-.01685));
const vec2 Bustr[34]=vec2[](vec2(.04919,.99879),vec2(.6907,.72314),vec2(.96223,-.27222),vec2(.8992,.43753),vec2(.55009,.83511),vec2(-.95852,.28504),vec2(.89338,.4493),vec2(-.55304,-.83315),vec2(.972,.23496),vec2(.94673,.32202),vec2(.71935,-.69465),vec2(.96705,.2546),vec2(.68032,-.73291),vec2(.9704,.24149),vec2(.89619,-.44368),vec2(.99224,.12437),vec2(.96145,.27497),vec2(.99536,.09626),vec2(.99963,.02716),vec2(.2307,-.97302),vec2(.95918,-.2828),vec2(.79062,-.61231),vec2(.99389,-.11039),vec2(.64622,.76315),vec2(-.23211,.97269),vec2(.74474,.66736),vec2(.99628,.08613),vec2(.99974,.0226),vec2(.18961,-.98186),vec2(.99293,.11871),vec2(.77492,.63206),vec2(.95779,.28746),vec2(.73684,.67607),vec2(.90935,-.41603));
const vec4 Bustn[34]=vec4[](vec4(9.2,13.4,6.7,-.01866),vec4(23.4,11.0,17.1,-.01162),vec4(11.9,5.1,8.2,.02067),vec4(15.6,6.2,16.3,-.01554),vec4(5.5,16.4,6.7,-.00603),vec4(10.9,8.6,9.3,-.01686),vec4(15.0,16.3,17.6,.01754),vec4(21.8,10.2,9.8,-.0044),vec4(11.5,27.4,20.8,.0052),vec4(10.2,16.3,12.7,.00719),vec4(12.2,20.6,18.7,-.00997),vec4(19.5,11.5,5.9,-.00667),vec4(33.1,26.4,29.7,.00343),vec4(23.7,15.4,34.9,-.00395),vec4(30.5,6.5,29.2,-.00721),vec4(57.7,35.7,21.0,-.00542),vec4(22.4,13.3,8.0,.00484),vec4(7.0,25.7,25.0,.00433),vec4(14.7,26.9,4.2,.00538),vec4(5.6,36.9,29.6,-.00302),vec4(66.8,54.9,54.4,.00523),vec4(28.8,25.8,27.2,.00547),vec4(11.4,50.1,8.8,-.00546),vec4(27.0,17.2,24.0,.00441),vec4(17.4,28.0,21.4,.005),vec4(44.3,14.9,12.8,-.00241),vec4(50.9,17.3,18.6,-.00281),vec4(4.0,48.6,26.0,-.00348),vec4(28.3,104.6,95.0,.00103),vec4(49.1,20.1,22.2,.0044),vec4(40.1,24.9,30.0,-.00639),vec4(56.3,23.4,5.6,-.00492),vec4(58.4,31.1,44.6,.00256),vec4(103.4,15.6,34.4,.00179));
float fitBust(vec3 p){ vec3 a=vec3(abs(p.x),p.yz); float d,e; 
  e=ell(a-vec3(0.,-.21524,-.10044),vec3(.07652,.10629,.05109)); d=e;
  e=ell(a-vec3(0.,-.28919,-.07999),vec3(.18461,.11189,.09065)); d=smin(d,e,.03);
  e=ell(a-vec3(0.,-.39239,-.05471),vec3(.11885,.13549,.09494)); d=smin(d,e,.03);
  e=ell(a-vec3(.07876,-.31375,-.00582),vec3(.04986,.0423,.05262)); d=smin(d,e,.03);
  e=ell(a-vec3(.12708,-.23527,-.1003),vec3(.10067,.07348,.05957)); d=smin(d,e,.03);
  gBase=d; if(d>.045) return d-.012; if(d<-.03) return d; float s=0.;
  for(int i=0;i<14;i++){ vec4 c=Bustc[i],k=Bustd[i]; vec2 u=a.yz-c.xy; vec3 q=vec3(a.x,c.z*u.x+c.w*u.y,-c.w*u.x+c.z*u.y)*k.xyz; float w=max(1.-dot(q,q),0.); s+=k.w*w*w*w; }
  for(int i=0;i<34;i++){ vec3 c=Bustm[i]; vec2 r=Bustr[i]; vec4 k=Bustn[i]; vec3 u=a-c; vec3 q=vec3(r.x*u.x+r.y*u.y,-r.y*u.x+r.x*u.y,u.z)*k.xyz; float w=max(1.-dot(q,q),0.); s+=k.w*w*w*w;
    u.x=-a.x-c.x; q=vec3(r.x*u.x+r.y*u.y,-r.y*u.x+r.x*u.y,u.z)*k.xyz; w=max(1.-dot(q,q),0.); s+=k.w*w*w*w; }
  return d-s; }
// ---- 身体の置き方（世界→身体→頭） ----
const vec3 BO=vec3(.20,1.50,-1.05);                       // 両目の中点の世界座標
const vec3 BF=vec3(-.6157,0,.7880),BL=vec3(.7880,0,.6157);     // 前・左
vec3 toBody(vec3 p){ p-=BO; return vec3(dot(p,BL),p.y,dot(p,BF)); }
vec3 fromBodyV(vec3 v){ return v.x*BL+vec3(0,v.y,0)+v.z*BF; }
const vec3 NP=vec3(0,-.075,-.068);                         // 首の付け根（頭の回転中心）
// 頭の向き: 触れている手の方へ少し振り、うなずき、かしげる
const float HY=-.05,HX=.05,HZ=.08;
mat3 headM(){ float a=HY,b=HX,c=HZ; mat3 Y=mat3(cos(a),0,-sin(a),0,1,0,sin(a),0,cos(a)),X=mat3(1,0,0,0,cos(b),sin(b),0,-sin(b),cos(b)),Z=mat3(cos(c),sin(c),0,-sin(c),cos(c),0,0,0,1); return Y*X*Z; }
vec3 toHead(vec3 b){ return (b-NP)*headM()+NP; }           // v*M = transpose(M)*v
vec3 fromHeadV(vec3 v){ return headM()*v; }

const int SNOW=1,PANEL=2,SKIN=3,EYE=4,LASH=5,HAIR=6,CLOTH=7,PETAL=8,LEAF=9,GOLD=10,FLAME=11,GEM=12,STAMEN=13,SHEER=14,PEARL=15,NAIL=16,CARVED=17;
const vec3 EC=vec3(.0268,.0002,.0008); const float ER=.0140;   // 眼球の中心と半径
const vec3 GAZE=vec3(-.20,-.050,1.);                           // 視線（頭部座標、正規化前）

// まぶたの縁: 正面から見た曲線 y(t)。t: 0=目頭 1=目尻（幅 25.6mm＝顔幅の約1/4.9）
const float LX0=.0137,LX1=.0397;
float lidT(float x){ return (x-LX0)/(LX1-LX0); }
float lidUp(float t){ t=sat(t); return mix(-.0021,.0011,t)+.0053*pow(max(4.*t*(1.-t),0.),.64)*(1.+.24*(.45-t)); }
float lidLo(float t){ t=sat(t); return mix(-.0021,.0011,t)-.0047*pow(max(4.*t*(1.-t),0.),.80)*(1.+.36*(t-.5)); }
float crease(float t){ t=sat(t); return lidUp(t)+mix(.0010,.0031,smoothstep(0.,.42,t))-.0007*smoothstep(.72,1.,t); }
float lidZ(float x,float y){ float dx=x-EC.x,dy=y-EC.y; return EC.z+sqrt(max((ER+.0020)*(ER+.0020)-dx*dx-dy*dy,3.6e-5)); }

float mouthY(float x){ float a=abs(x); return -.0610-.0009*exp(-a*a/1.6e-5)+.0036*smoothstep(.007,.0215,a); }
// 唇の赤い部分（正面投影の2D、負が内側）
float lipMask(vec3 q){ float a=abs(q.x); float w=sat(1.-a/.0212),c=.0036*smoothstep(.007,.0215,a); float up=-.0610+c+.0098*pow(w,.80)+.0009*exp(-pow((a-.0042)/.0028,2.))-.0014*exp(-pow(a/.0020,2.));
  float lo=-.0610+c-.0112*pow(sat(1.-a*a/4.5e-4),.80); return max(max(q.y-up,lo-q.y),a-.0212); }

float gLid;   // まぶた縁からの距離（化粧の色分けに使う）
float skinHead(vec3 q){
  vec3 a=vec3(abs(q.x),q.yz);
  float d=smax(fitHead(vec3(q.x*(1.+.060*smoothstep(-.010,-.075,q.y)),q.yz)),-.118-q.y,.030); gLid=1.;
  if(d>.02) return d;
  // 唇: 骨格側の厚みに、上唇の3つの丘と下唇の2つの丘を重ね、口の線を引く
  if(q.z>0.&&q.y<-.038&&q.y>-.085){
    float lm=lipMask(q),my=q.y-mouthY(q.x),fade=smoothstep(.0225,.0170,a.x);
    d-=.0012*exp(-(pow(a.x/.0042,2.)+pow((q.y+.0545)/.0036,2.))) + .0007*exp(-(pow((a.x-.0085)/.0060,2.)+pow((q.y+.0562)/.0036,2.)));   // 上唇
    d-=.0021*exp(-(pow((a.x-.0050)/.0085,2.)+pow((q.y+.0672)/.0046,2.)));                                                          // 下唇
    d+=.0018*exp(-(pow(a.x/.012,2.)+pow((q.y+.0785)/.0036,2.)))*.6;                                                                 // 下唇の下のくぼみ
    d-=.0011*exp(-pow(my/.0034,2.))*fade;                                                                                          // 口の線の周りを埋めてから
    d+=(.0026*exp(-pow(my/.00060,2.))+.0010*exp(-pow(my/.0016,2.)))*fade;                                                          // 細く引く
    d+=.0008*exp(-(pow((a.x-.0212)/.0020,2.)+pow((q.y+.0580)/.0022,2.)));                                                          // 口角
    d+=.0006*exp(-(pow(a.x/.0024,2.)+pow((q.y+.0452)/.0045,2.)));                                                                  // 人中
    d-=.00028*smoothstep(.0006,-.0006,lm);                                                                                        // 唇の縁
    d+=.000045*sin(q.x*4300.+2.5*sin(q.x*800.)+q.y*300.)*smoothstep(0.,-.0025,lm);                                                 // 縦じわ
  }
  // 鼻孔と小鼻の溝
  if(q.z>.012&&q.y<-.02&&q.y>-.045){
    vec3 n=a-vec3(.0056,-.0372,.0290); n.xy=n.xy*rot2(-.5); d=smax(d,-ell(n,vec3(.0036,.0022,.0052)),.0022);
  }
  // 目: 眼球を包むまぶた → 二重の溝と涙袋 → 開口を引き算
  vec3 e=a-EC; float r=length(e);
  if(r<.031&&e.z>-.004){
    float t=lidT(a.x),u=lidUp(t),l=lidLo(t),c=crease(t); float on=smoothstep(.030,.021,r)*smoothstep(-.12,.14,t)*smoothstep(1.20,.92,t);
    d=smin(d,ell(a-vec3(.0168,.0088,.0105),vec3(.0085,.0060,.0060)),.0070);           // 目頭の上のくぼみを埋める
    d=smin(d,r-(ER+.0015),.0040);
    float v=a.y-c; d+=on*(.00115*exp(-pow(v/.00062,2.))-.00040*exp(-pow((v-.0016)/.0013,2.)));   // 二重の溝と、その上の張り
    d-=on*.00045*exp(-pow((a.y-l+.0030)/.0016,2.))*smoothstep(.05,.35,t);                        // 涙袋
    d-=.0009*exp(-(pow((a.x-.0265)/.0105,2.)+pow((a.y+.0118)/.0036,2.)));                         // 下まぶたと頬のつながり
    float o=min(u-a.y,a.y-l); o=min(o,min(a.x-LX0,LX1-a.x)*1.8); o=min(o,a.z-.0030); gLid=-o; d=smax(d,o,.0009);
  }
  return d;
}
// 眼球: 白目＋角膜のふくらみ＋涙丘。虹彩と瞳は材質側で屈折させて奥に描く
float eyeball(vec3 q){ vec3 a=vec3(abs(q.x),q.yz); vec3 e=q-vec3(q.x<0.?-EC.x:EC.x,EC.yz); if(length(e)>.03) return length(e)-ER-.002;
  vec3 g=normalize(GAZE); float d=length(e)-ER; d=smin(d,length(e-g*.0060)-.0089,.0012);
  d=smin(d,ell(a-vec3(.0150,-.0016,.0068),vec3(.0030,.0024,.0034)),.0018); return d; }
// まつ毛: 縁を等間隔に区切り、近い数本だけを曲線として評価する（領域反復）
float lashes(vec3 q){
  vec3 a=vec3(abs(q.x),q.yz),e=a-EC; float r=length(e); if(r>.034) return r-.030; if(e.z<-.002) return .004;
  float d=.004; const float NU=64.,NL=34.;
  { float bi=lidT(a.x)*NU;                                                              // 上まつ毛: 目尻ほど長く外へ流れる
    for(int k=-5;k<=4;k++){ float i=floor(bi)+float(k); if(i<4.||i>NU) continue; float h=h11(i*1.7+3.),h2=h11(i*3.1+9.),ti=(i+.5*(h-.5))/NU;
      vec3 R=vec3(mix(LX0,LX1,ti),lidUp(ti)+.0003,0.); R.z=lidZ(R.x,R.y)-.0003; vec3 N=normalize(R-EC);
      float L=mix(.0046,.0100,smoothstep(.02,.70,ti))*(1.-.22*smoothstep(.92,1.,ti))*(.78+.30*h2); float fan=(ti-.40)*1.15+.22*(h-.5);
      vec3 o=normalize(vec3(N.x*.55+fan,-.10,N.z)); vec3 P1=R+o*L*.60,P2=R+o*L*.95+vec3(fan*.15*L,L*(.52+.14*h),0.);
      vec2 z=bez(a,R,P1,P2); d=min(d,z.x-mix(.000085,.000012,z.y*z.y)); } }
  { float bi=lidT(a.x)*NL;                                                              // 下まつ毛: 短く、まばら
    for(int k=-2;k<=2;k++){ float i=floor(bi)+float(k); if(i<8.||i>NL-1.) continue; float h=h11(i*2.3+31.),h2=h11(i*4.7+1.),ti=(i+.6*(h-.5))/NL;
      vec3 R=vec3(mix(LX0,LX1,ti),lidLo(ti)-.0008,0.); R.z=lidZ(R.x,R.y)-.0003; vec3 N=normalize(R-EC); float L=mix(.0018,.0038,smoothstep(.1,.8,ti))*(.65+.45*h2);
      vec3 o=normalize(vec3(N.x*.6+(ti-.42)*1.0+.35*(h-.5),-.62,N.z)); vec2 z=bez(a,R,R+o*L*.6,R+o*L*.95+vec3(0,L*.02,L*.15)); d=min(d,z.x-mix(.000040,.000008,z.y)); } }
  return d;
}
// 眉: 皮膚からの距離そのものを高さの座標に使い、皮膚に沿って毛を寝かせる
float browLine(float x){ return .0212+.0056*smoothstep(.008,.034,x)-.0085*smoothstep(.032,.052,x); }
float brows(vec3 q,float ds){
  vec3 a=vec3(abs(q.x),q.yz); if(ds>.004||a.x<.008||a.x>.060||a.y<.010||a.y>.036||q.z<-.03) return max(ds,.002);
  float d=.002; const float P=.00044; float u=(a.x-.0110)/P;
  for(int j=0;j<4;j++) for(int k=-8;k<=0;k++){ float i=floor(u)+float(k); if(i<0.||i>80.) continue; float h=h21(vec2(i,float(j)+7.)),h2=h21(vec2(i+31.,float(j))); float x0=.0110+(i+h*.9)*P,s=i/80.; if(h2<.25+.25*smoothstep(.6,1.,s)+.35*smoothstep(.12,.0,s)) continue;
      float half_=mix(.0025,.0009,smoothstep(.30,1.,s))*smoothstep(-.10,.14,s); float v=(float(j)-1.5)/1.6+.6*(h2-.6);
      float y0=browLine(x0)+v*half_; float L=mix(.0034,.0046,h)*mix(1.,.62,s); float up=mix(1.6,.10,smoothstep(0.,.28,s))-.62*smoothstep(.50,1.,s)-.40*v;
      vec2 dir=normalize(vec2(1.,up)); vec2 w=a.xy-vec2(x0,y0); float c=clamp(dot(w,dir),0.,L); float lat=length(w-dir*c); float ht=ds-.00035*sin(PI*c/L)-.00004;
      d=min(d,length(vec2(lat,ht))-mix(.000042,.000010,c/L)); }
  return d;
}

// ---- 髪 ----  束の断面を細かい格子に区切り、1マス1本の毛を立てる（領域反復）。毛は実際の立体
// q2: 束の断面座標[m] R: 束の半径 s: 流れ方向の長さ g: 毛の間隔 seed: 束の番号
float gRoot=.6,gStr=0.; float gTip=0.;   // 毛先へ向かう割合: 外側の毛から1本ずつ終わる
float strands(vec2 q2,float R,float R0,float s,float g,float seed,float fr){
  float env=length(q2)-R; if(env>.004) return env-.0015;
  vec2 n=q2/max(R,1e-4)*R0;                 // 毛先で束ごと細くなる
  vec2 id=floor(n/g),f=n-(id+.5)*g; float h=h21(id+seed*17.3),h2=h21(id.yx+seed*5.1+3.); gStr=h;
  f+=g*.26*vec2(sin(s*mix(30.,90.,h)+h2*40.),cos(s*mix(25.,80.,h2)+h*40.));
  float keep=length((id+.5)*g)/R0*(1.-.5*gTip)+fr*(h-.5)+gTip*(.85+1.3*h2);
  float k=R/R0; if(keep>1.) return max(env,max(g*k*.35,uStrand*1.05));
  return (length(f)-g*.40)*k*.75;
}
struct Hr{ float d; vec3 t; float m; };
Hr gH;
void hmin(float d,vec3 t,float m){ if(d<gH.d){ gH.d=d; gH.t=t; gH.m=floor(m)+.98*gStr; } }   // 整数部=束 小数部=その毛の個性
// 縦に流れる波打つ束: 中心線を高さ y の関数で与える
void lockY(vec3 p,vec2 c0,vec2 c1,vec2 c2,float y0,float y1,float r0,float amp,float ph,float seed,float g){
  float t=(y0-p.y)/(y0-y1); if(t<-.10||t>1.06){ return; } float tt=sat(t);
  vec2 c=mix(mix(c0,c1,tt),mix(c1,c2,tt),tt); vec2 dc=2.*mix(c1-c0,c2-c1,tt)/(y0-y1);
  float w=38.+6.*h11(seed), A=amp*smoothstep(.08,.6,tt); float s=y0-p.y;
  vec2 wv=A*vec2(sin(s*w+ph),cos(s*w+ph)*.7); c+=wv; dc+=A*w*vec2(cos(s*w+ph),-sin(s*w+ph)*.7);
  float r=r0*mix(gRoot,1.,smoothstep(0.,.30,tt))*(1.-.50*smoothstep(.55,1.,tt))+.0004; r*=sqrt(max(1.-pow(min(t,0.)/.10,2.),.0));
  vec2 q=p.xz-c; float cs=1./sqrt(1.+dot(dc,dc)); 
  if(length(q)*cs>r+.03){ hmin(length(q)*cs-r-.002,vec3(0,1,0),0.); return; }
  // 扁平なリボン状の断面＋ねじれ
  float tw=ph+s*9.; vec2 k=q*rot2(tw); k*=vec2(.80,1.32); 
  gTip=smoothstep(.60,1.03,t); hmin(max(strands(k,r,r0,s,g,seed,.26)*cs*.80,(t-1.02)*(y0-y1)),normalize(vec3(-dc.x,1.,-dc.y)),seed); gTip=0.;
}
void lockB(vec3 p,vec3 A,vec3 B,vec3 C,float r0,float seed,float g){
  vec2 z=bez(p,A,B,C); if(z.x>r0+.03){ hmin(z.x-r0-.002,vec3(0,1,0),0.); return; }
  vec3 T=bezT(z.y,A,B,C); vec3 X=normalize(cross(T,vec3(.31,.2,.93))),Y=cross(T,X); vec3 o=p-mix(mix(A,B,z.y),mix(B,C,z.y),z.y);
  float r=r0*smoothstep(-.15,.25,z.y)*(1.-.88*smoothstep(.55,1.,z.y))+.0003; vec2 q=vec2(dot(o,X),dot(o,Y))*rot2(seed+z.y*3.);
  hmin(strands(q*vec2(.85,1.2),r,r0,z.y*length(C-A),min(g,r0*.22),seed,.55)*.8,T,seed);
}
const vec3 SC=vec3(0,.022,-.066);                         // 頭髪の流れの基準（頭蓋の中心）
float hairZone(vec3 q){ float a=abs(q.x); vec3 n=normalize(vec3(0,.62,-.78)); float h=dot(q-vec3(0,.058,.020),n); h+=.013*smoothstep(.018,.060,a)-.0035*exp(-pow((a-.036)/.013,2.)); h+=.030*smoothstep(.035,-.030,q.y)*smoothstep(.045,.066,a);
  return min(h,(q.y+.115)+max(0.,(-.02-q.z))*0.); }
void hairHead(vec3 q){                                    // 頭部座標
  float g=uStrand; float base=fitHead(q); float bs=gBase;
  // 1) 頭皮に沿う髪: 額の生え際から後頭部の結び目へ、極座標の経線に沿って流す
  float z=hairZone(q)-.0014*vn(q*vec3(70.,70.,30.)+3.); 
  if(bs<.03&&z>-.02){
    vec3 v=q-SC; vec3 ax=normalize(vec3(0,.10,-1.)); vec3 X=vec3(1,0,0),Y=cross(ax,X); vec2 c=vec2(dot(v,X),dot(v,Y)); float rho=length(c),lat=dot(v,ax);
    float az=atan(c.x,c.y); az+=.18*lat/.08*sign(c.x)*smoothstep(0.,.03,abs(c.x))*.35;
    float cl=az*26.; float ci=floor(cl),cf=fract(cl)-.5;    // くし目の束
    float th=.0009*smoothstep(-.004,.003,z)+.0096*smoothstep(.002,.036,z)+.0035*smoothstep(.02,.06,z);
    th+=.0016*(vn(vec3(az*9.,lat*14.,1.))+.6*sin(PI*cf)*0.)-.0011*smoothstep(.25,.5,abs(cf))*smoothstep(.0,.03,z)*(.5+.5*sin(ci*2.3+lat*25.));
    float dep=bs-th;                                         // 髪の表面からの深さ
    float R=max(rho,.02),u=az*.080/g+.4*sin(lat*60.+ci)+ .6*vn1(lat*90.+ci*7.); float w=dep/(g*.9);
    float iu=floor(u),iw=floor(w); float h=h21(vec2(iu,iw)); vec2 f=vec2((fract(u)-.5)*g*R/.080,(fract(w)-.5)*g*.9); f+=g*.22*vec2(sin(lat*70.+h*40.),cos(lat*55.+h*30.));
    float hz=h21(vec2(iu,iw+3.)); z-=.0170*pow(hz,1.4)*smoothstep(.034,.004,z);                                        // 生え際: 1本ずつ始まりが違い、
    float root=smoothstep(-.001,.013,z);                                                                                // 根元は産毛のように細く、まばら
    float st=(length(f)-g*mix(.17,.41,root))*.7; float env=dep; float d=env>g?env*.7:(h>(iw>=0.?.35:mix(.62,1.1,root))?max(env,g*.2):st);
    vec3 tg=normalize(ax-v*dot(v,ax)/max(dot(v,v),1e-5));
    d=max(d,-z*.8-.0005); if(bs<-.02) d=max(d,-(bs+.02)); gStr=h; hmin(d,tg,ci);
  }
  // 2) 三つ編みの冠: 3本の束が正弦で互い違いにくぐる
  { vec3 v=q-vec3(0,.036,-.044); v.yz=v.yz*rot2(-.50); vec2 c=v.xy*vec2(1.02,.98); float R=.0865,rr=length(c); float w=v.z,h=rr-R; 
    if(max(abs(w),abs(h))<.03&&c.y>-.045){ float ph=atan(c.x,c.y)*R; float k=2.*PI/.064; float th=mix(1.,.62,smoothstep(-.0,-.045,c.y));
      for(int i=0;i<3;i++){ float a=ph*k+float(i)*2.0944; float wl=.0074*sin(a)*th,hl=.0030*cos(2.*a)*th; vec2 o=vec2(w-wl,h-hl); vec2 dd=vec2(.0074*cos(a),-.0060*sin(2.*a))*k; float cs=1./sqrt(1.+dot(dd,dd)*.8);
        float r=.0066*th; vec2 u=o*rot2(a*.5); hmin(strands(u*vec2(.86,1.20),r,.0066,ph,g*.9,float(i)+40.,.25)*max(cs,.35)*.8,normalize(vec3(c.y/rr,-c.x/rr,dd.x)),float(i)+40.); } } 
    else hmin(max(max(abs(w),abs(h))-.016,.006),vec3(1,0,0),0.); }
  // 3) 顔まわりの後れ毛（窓の側だけ。反対側は後ろへ流した髪をそのまま見せる）
  float g2=g*.9;
  for(int j=1;j<2;j++){ float m=j==0?1.:-1.; vec3 a=vec3(q.x*m,q.yz); float e=float(j)*.004,k0=j==0?.0060:0.,kr=.52; if(j==1) for(int k=0;k<1;k++){} float d0=gH.d; gRoot=.10;
    lockY(a,vec2(.046,-.010-k0*1.8),vec2(.0870-k0,.013-e-k0*2.4),vec2(.0700,.004),.048,-.142+e,.0025*kr,.0046,1.+m,51.+m,g2); lockY(a,vec2(.049,-.016),vec2(.0885-k0,-.004-k0),vec2(.0745,-.012+e),.040,-.112-e*2.,.0019*kr,.0040,3.6+m,57.+m,g2);
    lockY(a,vec2(.044,-.006-k0*1.8),vec2(.0840-k0*.6,.021-k0*2.2),vec2(.0720,.014),.060,-.075+e*3.,.0013,.0032,5.1+m*2.,61.+m,g2);
    gRoot=.6; if(gH.d<d0&&m<0.) gH.t.x=-gH.t.x; }
  { gRoot=.35; lockY(q,vec2(.060,-.052),vec2(.0800,-.030),vec2(.0640,-.018),-.012,-.215,.0068,.0035,.6,44.,g2); lockY(q,vec2(.056,-.056),vec2(.0800,-.040),vec2(.0600,-.034),-.020,-.200,.0062,.0035,2.4,45.,g2); gRoot=.6; }   // 耳の前へ落ちる房
}
void hairLong(vec3 b){                                    // 身体座標: 背中と肩に落ちる長い髪
  float g=uStrand*1.1;
  for(int i=0;i<9;i++){ float f=float(i)/8.-.5,h=h11(float(i)+2.); float x=f*.135; float zb=-.150-.018*cos(f*3.)+.012*h;
    lockY(b,vec2(x*.72,-.122+.010*h),vec2(x*1.55,-.205-.02*h),vec2(x*2.2,-.195+.02*h),.026-.05*abs(f),-.60-.09*h,.031,.015,h*6.3+f*9.,float(i)+1.,g); }
  lockY(b,vec2(.052,-.095),vec2(.142,.010),vec2(.110,.066),-.015,-.50,.0235,.012,1.3,20.,g);
  lockY(b,vec2(.054,-.078),vec2(.112,-.030),vec2(.078,.082),-.02,-.545,.0215,.013,3.1,21.,g);
  lockY(b,vec2(.048,-.112),vec2(.138,-.165),vec2(.150,-.200),-.01,-.52,.0220,.012,5.0,22.,g);
  lockY(b,vec2(-.052,-.085),vec2(-.112,-.020),vec2(-.090,.080),-.02,-.44,.0170,.012,.4,23.,g);
}

// ---- 腕と手 ----
vec4 wsm(vec4 a,vec4 b){ return a.x<b.x?a:b; }
// 手の座標: 原点=手首 +y=指先 +x=親指側 +z=手の甲
float finger(vec3 p,vec3 a,vec3 dir,vec3 nrm,vec3 L,vec3 c,vec4 r,inout float nail){
  vec3 d0=dir*cos(c.x)-nrm*sin(c.x),n0=nrm*cos(c.x)+dir*sin(c.x); vec3 A=a+d0*L.x;
  vec3 d1=d0*cos(c.y)-n0*sin(c.y),n1=n0*cos(c.y)+d0*sin(c.y); vec3 B=A+d1*L.y;
  vec3 d2=d1*cos(c.z)-n1*sin(c.z),n2=n1*cos(c.z)+d1*sin(c.z); vec3 C=B+d2*L.z;
  float d=rcone(p,a,A,r.x,r.y); d=smin(d,rcone(p,A,B,r.y*1.03,r.z),.0045); d=smin(d,rcone(p,B,C,r.z*1.02,r.w),.0040);
  d=smin(d,length(p-A-n0*.0010)-r.y*.98,.003);                                             // 関節のふくらみ
  d+=.00035*exp(-dot2(p-A-n0*r.y)/6e-6)+.00030*exp(-dot2(p-B-n1*r.z)/5e-6);               // 関節のしわ
  vec3 q=p-(C-d2*.0022+n2*(r.w*.62)); vec3 s=cross(d2,n2); q=vec3(dot(q,s),dot(q,d2),dot(q,n2)); q.z+=q.x*q.x*60.;
  nail=min(nail,ell(q,vec3(r.w*.80,.0066,.0016))); return d;
}
vec2 hand(vec3 p,vec4 curl,vec3 th){     // curl: 人差し指〜小指の曲げ
  if(length(p-vec3(0,.085,0))>.16) return vec2(length(p-vec3(0,.085,0))-.12,1.);
  float n=1.; vec3 U=vec3(0,1,0),Z=vec3(0,0,1);
  float d=ell(p-vec3(.002,.052,.000),vec3(.0345,.046,.0125)); d=smin(d,rcone(p,vec3(.018,.030,-.002),vec3(.0225,.083,.0005),.0115,.0092),.012); d=smin(d,rcone(p,vec3(-.018,.022,-.003),vec3(-.0270,.072,-.001),.0110,.0082),.014);
  d=smin(d,rcone(p*vec3(.92,1,1.14),vec3(0,-.010,0),vec3(0,.026,0),.0138,.0166),.018);
  float f=finger(p,vec3(.0225,.086,0),normalize(vec3(.10,1,0)),Z,vec3(.0405,.0240,.0185),vec3(curl.x,curl.x*1.1+.10,curl.x*.6+.06),vec4(.0088,.0077,.0068,.0054),n);
  f=min(f,finger(p,vec3(.0050,.0905,.0008),normalize(vec3(.015,1,0)),Z,vec3(.0440,.0275,.0195),vec3(curl.y,curl.y*1.1+.10,curl.y*.6+.06),vec4(.0090,.0079,.0069,.0055),n));
  f=min(f,finger(p,vec3(-.0125,.0865,.0002),normalize(vec3(-.055,1,0)),Z,vec3(.0410,.0255,.0190),vec3(curl.z,curl.z*1.1+.10,curl.z*.6+.06),vec4(.0085,.0074,.0065,.0052),n));
  f=min(f,finger(p,vec3(-.0280,.0755,-.0012),normalize(vec3(-.15,1,0)),Z,vec3(.0325,.0190,.0165),vec3(curl.w,curl.w*1.1+.10,curl.w*.6+.06),vec4(.0074,.0064,.0056,.0046),n));
  d=smin(d,f,.0075);
  float t=finger(p,vec3(.0205,.024,-.006),normalize(vec3(th.x,1.,-th.y)),normalize(vec3(.75,-.1,.66)),vec3(.0400,.0300,.0225),vec3(th.z,.18,.12),vec4(.0125,.0098,.0084,.0062),n);
  d=smin(d,t,.013); d=smin(d,ell(p-vec3(.018,.038,-.008),vec3(.013,.026,.011)),.012);
  d+=.0012*exp(-pow((p.y-.090)/.006,2.))*0.;
  return vec2(d,n);
}
const vec3 RS=vec3(-.1430,-.2260,-.0930),RE=vec3(-.3290,-.3041,.0216),RW=vec3(-.4508,-.1828,.1456);
const vec3 LS=vec3(.1430,-.2360,-.0930),LE=vec3(.2090,-.4300,-.1000),LW=vec3(.2100,-.5800,.0520);
float armBone(vec3 b,vec3 S,vec3 E,vec3 W){                // 上腕→ひじの丸み→前腕。骨の折れ目をそのまま見せない
  vec3 A=mix(S,E,.84),B=mix(E,W,.18); vec2 u=seg(b,S,A),f=seg(b,B,W),k=bez(b,A,E,B); float y=mix(.18,1.,f.y);
  float d=u.x-mix(.0365,.0262,smoothstep(0.,1.,u.y)), g=f.x-(mix(.0245,.0158,smoothstep(.05,1.,y))+.0032*exp(-pow((y-.27)/.17,2.))), m=k.x-mix(.0262,.0268,k.y)-.0012*exp(-pow((k.y-.5)/.2,2.));
  return smin(smin(d,m,.002),g,.002); }
mat3 frame(vec3 y,vec3 z){ y=normalize(y); vec3 x=normalize(cross(y,z)); return mat3(x,y,cross(x,y)); }
vec2 armR(vec3 b){ float d=armBone(b,RS,RE,RW);
  mat3 M=frame(vec3(-.7296,.6184,.2920),vec3(.7138,.6777,.1769)); vec3 h=(b-RW)*M; vec2 H=hand(h,vec4(.16,.12,.14,.20),vec3(.75,.35,.10)); return vec2(smin(d,H.x,.020),H.y); }
vec2 armL(vec3 b){ float d=armBone(b,LS,LE,LW);
  mat3 M=frame(vec3(-.12,-.85,.42),vec3(.85,-.05,.25)); vec3 h=(b-LW)*M; vec2 H=hand(h,vec4(.30,.36,.42,.50),vec3(.70,.55,.12)); return vec2(smin(d,H.x,.020),H.y); }

float gNail;
float bust(vec3 b){ return smax(smax(smax(fitBust(b),b.y+.085,.03),-.292-b.y,.012),abs(b.x)-.138,.045); }   // 首・肩・胸元だけ。衣の下に肌は作らない
float skinBody(vec3 b,vec3 q){                              // 皮膚全体（頭＋首＋胸＋腕）を一つにつなぐ
  float d=skinHead(q); float lid=gLid;
  float c=bust(b); d=smin(d,c,.022);
  vec2 r=armR(b),l=armL(b); gNail=min(r.y,l.y); d=smin(d,min(r.x,l.x),.030); gLid=lid; return d; }

// ---- 衣装 ----  花びらを伏せて重ねたドレス
vec2 bez2(vec2 p,vec2 A,vec2 B,vec2 C){ vec2 a=B-A,b=A-2.*B+C,d=A-p; float t=0.,m=1e9; for(int i=0;i<3;i++){ float s=.15+.35*float(i); vec2 e=d+s*(2.*a+s*b); float q=dot(e,e); if(q<m){m=q;t=s;} }
  for(int i=0;i<2;i++){ vec2 e=d+t*(2.*a+t*b),v=2.*(a+t*b); t=sat(t-dot(e,v)/max(dot(v,v),1e-9)); } return vec2(length(d+t*(2.*a+t*b)),t); }
// 布の花びら: q.x=横 u=(外,上)。側面の曲線 C→T に沿う薄い面。縁はわずかに波打つ
vec3 clothPetal(float x,vec2 u,vec2 C,vec2 T,float W,float seed){ float e0=x/W; u-=vec2(.55,.35)*x*x/W*.42; u.x-=.0022*sin(x*150.+seed*9.)*e0*e0; vec2 z=bez2(u,vec2(0),C,T); float w=W*pow(max(sin(PI*pow(z.y,.62)*.966+.10),0.),.55);
  float d=length(vec2(max(abs(x)-w,0.),max(z.x-.0006,0.)))-.0005; return vec3(d,z.y,x/max(w,1e-3)); }
float skirtR(float v){ return .1035+.362*pow(max(v,0.)+.002,.84); }
void dressMin(inout float D,float d,int id,vec3 q,float m){ if(d<D){ D=d; gId=id; gQ=q; gM=m; } }
void dress(vec3 b,inout float D){
  // 胴着: 楕円体2つの滑らかな胴。上端をハート形に切り、縫い目・蔓草の刺繍・真珠の縁取り
  if(b.y<-.24&&b.y>-.56&&length(b.xz-vec2(0,-.08))<.22){ float th=atan(b.x,b.z+.085); float c=ell(b-vec3(0,-.338,-.058),vec3(.1330,.098,.0990)); c=smin(c,ell(b-vec3(0,-.455,-.085),vec3(.1050,.125,.0800)),.050);
    float top=-.290-.016*exp(-pow(b.x/.020,2.))+.010*exp(-pow((abs(b.x)-.052)/.030,2.))+.018*smoothstep(.08,.14,abs(b.x)); float c0=c; c=smax(abs(c+.004)-.0040,b.y-top,.004); c=max(c,-.54-b.y);
    float bz=.0; { float sx=abs(th)-.55; bz+=.0009*exp(-pow(sx/.012,2.))-.0; vec2 u=vec2(abs(th)*.105,b.y+.44); float vine=abs(u.x-.030-.016*sin(u.y*62.)-.05*u.y); bz-=.0011*smoothstep(.0016,.0004,vine); vec2 lf=vec2(u.x-.030-.05*u.y,mod(u.y,.0253)-.0127); lf.x-=.013*(mod(floor(u.y/.0253),2.)*2.-1.)*.9; lf*=rot2(.7*(mod(floor(u.y/.0253),2.)*2.-1.)); bz-=.0011*smoothstep(.0012,.0,length(lf*vec2(1.,.42))-.0032); }
    c+=bz; dressMin(D,c*.8,CLOTH,vec3(bz<-.0004?1.:0.,b.y,th),1.);
    float hi=th*36.,ti=floor(hi)+.5; float ed=length(vec3((hi-ti)/36.*.112,b.y-top-.0005,c0-.0002))-.00255; dressMin(D,ed*.8,PEARL,b,0.); }
  // スカート: 腰で寄せた襞が裾へ広がる。山は丸く谷は深い
  float v=-.440-b.y; vec2 xz=b.xz-vec2(0,-.085-.06*sat(v)); float r0=length(xz);
  if(v>-.02&&r0-skirtR(v)<.14){ float a=atan(xz.x,xz.y),sx=mix(1.27,1.05,smoothstep(0.,.55,v)),r=length(xz*vec2(1.,sx)),R=skirtR(v); float slope=1./sqrt(1.+pow(.30/pow(v+.05,.16),2.));
    float ph=a*9.+.9*sin(a*2.+.7)+.55*sin(a*5.+1.9)+.25*sin(v*4.+a*3.); float sp=sin(ph); float f=sqrt(sp*sp+.035)-.60+.22*sin(a*31.+2.*sin(a*4.)+v*2.)+.10*sin(a*67.); float A=.0045+.040*smoothstep(.0,.9,v);
    float dph=9.+1.8*cos(a*2.+.7)+2.75*cos(a*5.+1.9)+.75*cos(v*4.+a*3.), fa=sp*cos(ph)/sqrt(sp*sp+.035)*dph+.22*cos(a*31.+2.*sin(a*4.)+v*2.)*(31.+8.*cos(a*4.))+6.7*cos(a*67.);   // 襞の傾き
    float gr=A*fa/max(r,.08),d=(r-R-A*f+.014)*slope/sqrt(1.+gr*gr); d*=d>.02?.48:.62; d=max(d,-v); float hem=1.035+.010*sin(a*9.*2.+1.)-.0; d=max(d,(v-hem)*.8); dressMin(D,d,CLOTH,vec3(a,v,f),2.);
    // 上掛け: 伏せた花のように三重に重なる大きな花びら
    for(int l=0;l<3;l++){ float N=6.,fl=float(l),L=.33+.215*fl,o=fl*.37; float ia=floor((a-o)/(2.*PI)*N+.5); for(int k=0;k<2;k++){ float i=ia+(k==0?0.:sign(a-o-ia*2.*PI/N)); float da=a-o-i*2.*PI/N; da-=2.*PI*floor(da/(2.*PI)+.5); float hs=h11(i+7.*fl+2.); float Li=L*(.94+.12*hs);
        float t=sat(v/Li); float Rr=R+(.034-.0095*fl)*(.12+.88*smoothstep(0.,.22,v))+.030*t*t*t+.004*sin(t*9.+hs*6.); float la=da*Rr; float w=(PI/N)*Rr*1.22*pow(max(sin(PI*pow(t*.5+.5,1.55)*1.0),0.),.52); w*=1.+.03*sin(t*31.+hs*20.);
        float e=max(abs(la)-w,(v-Li)*.9),q=la/max(w,.02); float rr=(r-Rr-.022*q*q*t+.012*t*(1.-q*q)*cos(q*5.+hs*3.)*.6-(k==0?0.:.004))*slope; float dd=length(vec2(max(e,0.),max(abs(rr)-.0009,0.)))-.0007; dressMin(D,max(dd*.58,-v),SHEER,vec3(q,t,hs),3.+fl); } } }
  else if(v>-.3) dressMin(D,max((r0-skirtR(max(v,0.))-.10)*.7,.02),CLOTH,vec3(0),2.);
  // 肩の花びらの襟: 二重。根元は水平に張り出し、先は柔らかく垂れる
  { vec3 k=b-vec3(0,-.262,-.090); float a=atan(k.x/1.30,k.z/.86),el=length(k.xz/vec2(1.30,.86)); 
    if(k.y<.05&&k.y>-.15&&el<.21&&el>.055) for(int l=0;l<2;l++){ float fl=float(l),N=11.; float o=fl*.5; float ia=floor(a/(2.*PI)*N+.5-o); for(int s=0;s<2;s++){ float i=ia+o+(s==0?0.:sign(a-(ia+o)*2.*PI/N)); float hs=h11(i*3.+fl*5.+40.); float ai=(i+.18*(hs-.5))*2.*PI/N; 
        vec2 dir=vec2(sin(ai)*1.30,cos(ai)*.86); vec3 P=vec3(dir.x*(.104+.004*fl),.012-.016*fl,dir.y*(.104+.004*fl)); vec3 nn=normalize(vec3(sin(ai)/1.30,0,cos(ai)/.86)); vec3 x=normalize(cross(vec3(0,1,0),nn)); vec3 q=k-P; float sz=(.94+.18*hs)*(1.+.12*fl); vec2 u=vec2(dot(q,nn),q.y+dot(q,x)*(hs-.5)*.5); float lx=dot(q,x);
        vec3 c=clothPetal(lx,u,vec2(.034,.010)*sz,vec2(.046+.004*fl,-.058-.012*fl)*sz,.0455*sz,hs); dressMin(D,c.x*.72,PETAL,vec3(c.z,c.y,hs),1.); } } 
    else if(el<.4) D=min(D,max(max(el-.20,.05-el),max(k.y-.04,-.14-k.y))+.012); }
  // 腰の帯と飾り
  { vec3 k=b-vec3(0,-.442,-.085); float r=length(k.xz/vec2(1.,.80)); float a=atan(k.x,k.z/.8); float d=length(vec2((r-.1085)*.88,k.y*.62))-.0062-.0011*sin(a*52.+k.y*420.)*sin(a*52.-k.y*420.); dressMin(D,d*.8,GOLD,k,1.); }
}
// ------------------------------------------------------------ 4 氷の彫刻
// ユニコーンの置き場所: 原点=台座の上面、+x=頭の向き
const vec3 UO=vec3(-1.05,.44,-1.50); const float US=.78, UY=.314;
vec3 toUni(vec3 p){ p-=UO; float c=cos(UY),s=sin(UY); return vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z)/US; }
vec3 fromUni(vec3 u){ u*=US; float c=cos(UY),s=sin(UY); return UO+vec3(c*u.x-s*u.z,u.y,s*u.x+c*u.z); }
float gMelt;   // 0=彫りたての氷 1=溶けて水になりかけ
float gFrost;  // 彫り跡の白い霜
float gHorn;   // 角だけは霜のない澄んだ青い氷
float gHd=1e3,gLash;   // 閉じたまぶたの線に入る青
// 溶け具合: 触れた鼻先から、喉→胸→前脚→台座の右手前へ伝う道すじへの近さ
float meltField(vec3 u){
  float d=seg(u,vec3(.99,1.20,.02),vec3(.80,.98,.04)).x-.07; d=min(d,seg(u,vec3(.80,.98,.04),vec3(.56,.55,.12)).x-.06); d=min(d,seg(u,vec3(.56,.55,.12),vec3(.70,.05,.28)).x-.13);
  d=min(d,seg(u,vec3(.70,.05,.28),vec3(.75,-.6,.45)).x-.24); d=min(d,seg(u,vec3(-1.05,.2,.30),vec3(-.95,-.3,.55)).x-.16);
  return smoothstep(.20,-.04,d+.05*vn(u*5.)); }
float uniHead(vec3 h,out float fr){                       // 頭部: a=額から鼻先 b=顔の表側 z=左右
  fr=0.; gLash=0.; vec3 m=vec3(h.xy,abs(h.z));
  float d=ell(h-vec3(.085,-.005,0),vec3(.145,.108,.092));
  d=smin(d,ell(m-vec3(.150,-.082,.030),vec3(.128,.112,.052)),.05);
  d=smin(d,rcone(h*vec3(1,1,1.12),vec3(.14,.022,0),vec3(.47,-.006,0),.072,.047),.05);
  d=smin(d,ell(m-vec3(.500,-.022,.014),vec3(.076,.058,.044)),.045);
  d=smin(d,rcone(h,vec3(.24,-.082,0),vec3(.455,-.066,0),.046,.026),.050);                    // 下あごの線
  d=smin(d,ell(h-vec3(.468,-.078,0),vec3(.052,.030,.034)),.022);
  d=smin(d,rcone(m,vec3(.17,.055,.055),vec3(.36,.012,.040),.022,.012),.03);              // 頬から鼻への稜線
  d+=.010*exp(-pow((h.y+.056+.10*(h.x-.50))/.0045,2.))*smoothstep(.405,.440,h.x);         // 口
  d=smax(d,-ell((m-vec3(.540,.006,.043)),vec3(.020,.012,.014)),.010);                    // 鼻孔
  d-=.004*exp(-dot2((m-vec3(.525,.018,.046))/vec3(.03,.012,.02)));
  gLash=max(.8*exp(-pow((h.y+.056+.10*(h.x-.50))/.0060,2.))*smoothstep(.405,.440,h.x),smoothstep(1.25,.85,length((m-vec3(.540,.006,.043))/vec3(.020,.012,.020))));   // 口と鼻孔の奥は青く沈む
  vec3 e=m-vec3(.150,.024,.078); e.xy=e.xy*rot2(-.10);
  // 触れられて安らいだ、閉じた目: まぶたのふくらみ、三日月形の線、下へ流れるまつ毛
  d=smax(d,-ell(e-vec3(.002,.020,.016),vec3(.040,.012,.018)),.022); d=smin(d,ell(e-vec3(0,-.002,-.004),vec3(.034,.026,.026)),.014);
  { float yl=-.0125+11.*e.x*e.x-.10*e.x, v=e.y-yl, on=smoothstep(.037,.028,abs(e.x))*step(0.,e.z+.02); d+=on*.0075*exp(-pow(v/.0030,2.)); gLash=max(gLash,on*exp(-pow(v/.0044,2.))); d-=on*.0022*exp(-pow((v-.0055)/.0035,2.)); 
    float P=.0086,sx=e.x+v*(e.x*9.),t=(fract(sx/P+.5)-.5)*P; float ln=.0150; float lw=mix(.0021,.0008,sat(-v/ln)); float c=smoothstep(lw*1.6,lw*.4,abs(t))*smoothstep(-ln,-ln+.004,v)*smoothstep(.0005,-.0012,v); d-=on*c*.0030; gLash=max(gLash,on*c); }
  // 耳: 先のとがった葉を凹ませる
  vec3 r=m-vec3(-.015,.090,.052); r.xy=r.xy*rot2(.30); r.yz=r.yz*rot2(-.22); float t=sat(r.y/.150); float w=.036*pow(sin(PI*pow(t,.65)*.97+.05),.75); float ea=length(vec3(r.x,min(r.y,0.)+max(r.y-.150,0.),r.z*1.25))-w; ea=smax(ea,-(length(vec3(r.x-.022,max(r.y-.12,0.),r.z*1.1-.006))-w*.88),.008); d=smin(d,ea*.7,.018);
  return d; }
float tailG(vec3 o,vec3 T,float sg,vec3 D){ vec3 S=normalize(cross(T,vec3(.25,.0,1.))),N=cross(S,T); float an=atan(dot(o,S),dot(o,N))+.5*sin(sg*3.4+.6); return (.011*sin(an*7.+1.3*sin(sg*5.))+.005*sin(an*17.+2.*sin(sg*4.)))*smoothstep(0.,.25,sg)*(1.-smoothstep(.0,.65,dot(normalize(o+1e-5),normalize(D)))); }   // 尾の毛の流れ（曲がりの内側では彫りを消す）
float unicorn(vec3 u){                                    // 台座の上の模型座標
  float me=gMelt; vec3 m=vec3(u.xy,abs(u.z));
  float d=ell(u-vec3(-.25,.355,0),vec3(.62,.315,.285)); d=smin(d,ell(u-vec3(.30,.440,0),vec3(.30,.350,.245)),.16); d=smin(d,ell(u-vec3(-.78,.375,0),vec3(.36,.350,.300)),.16);
  d=smin(d,ell(u-vec3(.10,.700,0),vec3(.26,.085,.085)),.14);
  d=smin(d,ell(m-vec3(.34,.42,.150),vec3(.17,.23,.105)),.09);                             // 肩
  // 首: 側面が薄く、たてがみ側が弓なり
  { vec3 q=u*vec3(1,1,1.55); vec2 z=bez(q,vec3(.30,.60,0),vec3(.42,1.08,0),vec3(.735,1.325,0)); d=smin(d,(z.x-mix(.250,.125,smoothstep(0.,.95,z.y)))/1.30,.10); }
  // 脚: 手前の前脚は前へ投げ出し、他は折りたたむ
  float L=rcone(u,vec3(.40,.30,.17),vec3(.60,.27,.235),.105,.066); L=smin(L,rcone(u,vec3(.60,.27,.235),vec3(.86,.215,.225),.062,.044),.03); L=smin(L,ell(u-vec3(.865,.215,.225),vec3(.052,.046,.043)),.02);
  L=smin(L,rcone(u,vec3(.87,.205,.225),vec3(1.075,.060,.215),.036,.029),.02); L=smin(L,length(u-vec3(1.085,.058,.215))-.036,.02); { vec3 k=u-vec3(1.09,.050,.215); k.xy=k.xy*rot2(-.22); float hf=smax(length(vec2(k.y*1.05,k.z))-mix(.030,.042,sat(k.x/.070)),abs(k.x+.55*k.y-.036)-.040,.030); L=smin(L,hf,.016); L+=.0025*exp(-pow((k.x-.002)/.006,2.)); }
  float F=rcone(u,vec3(.38,.26,-.17),vec3(.70,.10,-.20),.095,.055); F=smin(F,rcone(u,vec3(.70,.10,-.20),vec3(.40,.055,-.14),.046,.034),.02);
  float H=ell(u-vec3(-.72,.30,.250),vec3(.250,.250,.105)); H=smin(H,rcone(u,vec3(-.52,.24,.31),vec3(-.90,.090,.36),.092,.052),.06); H=smin(H,rcone(u,vec3(-.90,.085,.365),vec3(-.56,.050,.420),.048,.033),.03); H=smin(H,rcone(u,vec3(-.54,.048,.425),vec3(-.45,.036,.43),.034,.040),.02);
  d=smin(d,L,.05); d=smin(d,F,.05); d=smin(d,H,.05);
  { float zs=smoothstep(.08,.20,m.z); d+=zs*(.020*exp(-dot2((m-vec3(-.47,.42,.27))/vec3(.075,.16,.10)))+.016*exp(-dot2((m-vec3(.16,.40,.25))/vec3(.040,.17,.09)))-.010*exp(-dot2((m-vec3(.30,.56,.20))/vec3(.10,.09,.08)))+.0010*sin(m.x*46.+m.y*9.)*exp(-dot2((m-vec3(-.12,.38,.28))/vec3(.20,.13,.12)))); }   // 脇腹のくぼみ・肘の後ろ・肩・あばら
  gFrost=0.; gHd=1e3; gLash=0.;
  // 頭
  vec3 P=vec3(.735,1.335,0); vec2 ax=vec2(.743,-.669); vec3 w=u-P; vec3 h=vec3(dot(w.xy,ax),dot(w.xy,vec2(.669,.743)),u.z);
  float bh=length(h-vec3(.25,0,0))-.36; if(bh<.10){ float fr; float hd=uniHead(h,fr); gHd=hd; d=smin(d,hd,.045); }
  // 角: 螺旋の溝
  { vec3 c=h-vec3(.075,.085,0); vec3 A=normalize(vec3(-.12,1.,0)); float s=dot(c,A); vec3 o=c-A*s; float an=atan(o.z,dot(o,vec3(A.y,-A.x,0))); float R=mix(.0290,.0035,sat(s/.50)); 
    float hr=length(o)-R-.0035*abs(sin(an*1.+s*78.))*sat(R*60.); hr=max(hr*.75,max(-s-.02,s-.50)); gHorn=smoothstep(.010,.0,hr-d)*smoothstep(.012,.105,s); d=smin(d,hr,.010); }
  // たてがみ: うねる房を重ね、溶けるほど溝が浅くなる
  if(seg(u,vec3(-.02,.62,0),vec3(.66,1.32,0)).x-.34<d+.06){ float M=1e3; float gr=0.; for(int i=0;i<10;i++){ float f=float(i)/9.; float hs=h11(float(i)*3.7+1.); vec3 C=mix(mix(vec3(.02,.80,.0),vec3(.27,1.24,.0),f),vec3(.70,1.43,0.),f*f); 
        float side=(i%4==3)?-1.:1.; float ln=mix(.60,.36,f)*(.85+.3*hs); vec3 B=C+vec3(-.05-.05*hs,.045,.105*side); vec3 E=C+vec3(-.13+.09*(hs-.5),-ln,(.185+.03*hs)*side);
        if(seg(u,C,E).x-.17>min(M,d+.06)) continue; vec2 z=bez(u,C,B+vec3(.0,-.12,.06*side),E); vec3 on=mix(mix(C,B+vec3(.0,-.12,.06*side),z.y),mix(B+vec3(.0,-.12,.06*side),E,z.y),z.y); float r=.060*(1.-.80*z.y*z.y)*(.35+.65*smoothstep(-.1,.25,z.y)); vec3 o=u-on; vec3 T=bezT(z.y,C,B+vec3(.0,-.12,.06*side),E),Sd=normalize(cross(T,vec3(.2,.1,side))); o-=Sd*.020*sin(z.y*8.+hs*6.)*smoothstep(.1,.5,z.y); float la=dot(o,Sd); 
        float l=length(vec2(la*.82,length(o-Sd*la)*1.15))-r; float wv=la*mix(150.,240.,z.y)+hs*6.; l-=.0060*(1.-.85*me)*sin(wv)*smoothstep(.0,.2,z.y)*(1.-.5*z.y); if(l<M){ M=l; gr=cos(wv); } } 
      float k=mix(.018,.055,me); d=smin(d,M*.75,k); gFrost=max(gFrost,smoothstep(.02,.0,M-d)*smoothstep(.2,-.7,gr)*(1.-me)); }
  // 前髪
  { vec2 z=bez(h,vec3(-.03,.125,.0),vec3(.09,.150,.035),vec3(.185,.080,.062)); float l=z.x-.026*(1.-.8*z.y); l-=.003*sin(dot(h,vec3(20.,60.,120.))); d=smin(d,l*.8,.014); }
  // 尾: 背から台座の縁を越えて流れ落ち、先は水になる
  if(ell(u-vec3(-1.18,.06,.38),vec3(.36,.72,.44))<d+.10){ vec3 A=vec3(-1.08,.50,.02),B=vec3(-1.42,.62,.20),C=vec3(-1.22,.10,.46),D=vec3(-1.10,-.18,.62),E=vec3(-1.0,-.52,.60); vec2 z=bez(u,A,B,C),y=bez(u,C,2.*C-mix(B,C,.55)-vec3(0.,0.,-.0),E); 
    float l=z.x-mix(.050,.105,smoothstep(0.,.8,z.y)); float l2=y.x-mix(.105,.045,y.y); vec3 K=2.*C-mix(B,C,.55); float g=mix(tailG(u-mix(mix(A,B,z.y),mix(B,C,z.y),z.y),bezT(z.y,A,B,C),z.y,A-2.*B+C),tailG(u-mix(mix(C,K,y.y),mix(K,E,y.y),y.y),bezT(y.y,C,K,E),1.+y.y,C-2.*K+E),smoothstep(.05,-.05,l2-l))*(1.-.7*me); d=smin(d,(smin(l,l2,.03)-g)*.75,mix(.04,.09,me)); }
  return d*US; }
// 台座: 原画と同じ三層。上=雪氷の岩肌が溶けて糖衣のように垂れる／中=青く澄んだ氷塊／下=薄い敷板
// 溶けた側では垂れた筋が床まで届き、水たまりと smooth-min で一続きになる
float drip(vec3 q,float s,float P,float seed,float me,float lim){          // q.x=縁に沿う座標 q.y=高さ(縁=0) q.z=縁からの出
  float i=floor(s/P),d=1e3; for(int k=0;k<2;k++){ float j=i+(fract(s/P)>.5?float(k):-float(k)); float h=h11(j*1.7+seed),h2=h11(j*3.3+seed+9.); float L=mix(.035+.26*h*h,.50,smoothstep(.45,.80,me+.35*(h2-.5))); float sc=(j+.5+.5*(h2-.5))*P; if(abs(sc)>lim) continue; float x=s-sc; float t=sat(-q.y/L); float r=mix(.026,.0125,smoothstep(0.,.45,t))+.006*exp(-pow((t-.96)/.06,2.)); r*=.75+.5*h2; d=min(d,length(vec3(x+.006*sin(q.y*30.+h*9.),q.y+t*L,q.z-.004*sin(q.y*21.+h2*6.)))-r); } return d; }
float gPed; // 0=上の雪氷 1=澄んだ氷
float pedestal(vec3 u){ vec3 c=u-vec3(-.14,0,.02); float me=gMelt; vec2 e=vec2(1.04,.47);
  float fs=(u.x+.8*u.z)*9.5+1.7*vn(u*vec3(2.3,1.2,2.3)+7.)+2.2*u.y,fl=abs(sin(fs)); fl=sqrt(fl*fl+.02)*.75+.25*abs(sin(fs*2.3+1.)); vec3 q=c-vec3(0,-.10,0); float top=box(q,vec3(e.x-.07,.055,e.y-.07))-.075; if(top<.12) top+=(.045*vn(vec3(u.x*2.7,u.y*1.5,u.z*2.7+4.))+.046*(.62-fl)*smoothstep(.10,-.08,c.y)+.007*vn(vec3(u.x*.8+u.z*.6,u.y*.3,u.z*.8-u.x*.6)*17.))*(1.-.45*me);
  vec2 k=abs(c.xz)-e; float edge=max(k.x,k.y); 
  if(edge>-.15&&edge<.32&&u.y<.25){ float dz=drip(vec3(0,u.y+.115,k.y+.012),c.x,.088,c.z>0.?3.:41.,me,e.x-.045),dx=drip(vec3(0,u.y+.115,k.x+.012),c.z,.083,c.x>0.?17.:71.,me,e.y-.045); top=smin(top,min(dz,dx)+.4*smoothstep(.18,.32,edge)+.4*smoothstep(.10,.25,u.y),.040); }
  vec3 b=c-vec3(0,-.33,0); float blk=box(b,vec3(e.x-.055,.175,e.y-.055))-.006; if(blk<.05) blk+=.0035*vn(vec3(u.x*6.,u.y*2.,u.z*6.))+.0012*vn(vec3(u.x*30.,u.y*5.,u.z*30.)); float slab=box(c-vec3(-.03,-.525,.0),vec3(1.12,.042,.62))-.006;
  float lo=min(blk,slab); float bl=ell(u-vec3(.74,-.70,.42),vec3(.50,.205,.36)); bl+=.012*vn(u*vec3(7.,2.,7.)); lo=smin(lo,bl,mix(.03,.14,me)); vec2 z=sminM(top,lo,.022); gPed=z.y; return z.x*US*.86; }
// 落ちる水滴: 触れた鼻先の真下に並ぶ、表面張力で丸くなった粒
float drops(vec3 p){ vec3 q=p-vec3(-.274,0,-1.248); if(q.y>1.17||length(q.xz)>.12) return max(length(q.xz)-.03,q.y-1.15); float P=.165,y=q.y+.035,i=floor(y/P); float h=h11(i+2.); vec3 c=vec3(q.x-.004*(h-.5),y-(i+.5)*P,q.z); c.y*=mix(.75,.95,h); float r=.0060+.0035*h; float d=length(c)-r; if(i>5.) d=min(d,rcone(q,vec3(0,1.175,0),vec3(0,1.128,0),.012,.0052)); return min(max(d,-.5),.06); }

// 白鳥: 台の上に浮かぶ姿。+x=向き
const vec3 WO=vec3(1.32,.58,-1.75); const float WS=.98;
vec3 toSwan(vec3 p){ p-=WO; float a=2.70; float c=cos(a),s=sin(a); return vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z)/WS; }
float gQuill;   // 羽根の境目と軸に残る白い彫り跡
float swan(vec3 u){ gQuill=0.; vec3 m=vec3(u.xy,abs(u.z));
  float d=ell(u-vec3(-.02,.120,0),vec3(.330,.140,.175)); d=smin(d,ell(u-vec3(.20,.150,0),vec3(.150,.135,.125)),.08);
  { vec3 q=u-vec3(-.34,.21,0); q.xy=q.xy*rot2(.50); float t=length(vec3(q.x,q.y*2.6,q.z*1.0))-.135; d=smin(d,t*.55,.06); }   // 尾羽
  vec2 a=bez(u,vec3(.25,.19,0),vec3(.50,.30,0),vec3(.385,.50,0)),b=bez(u,vec3(.385,.50,0),vec3(.270,.70,0),vec3(.420,.735,0));
  d=smin(d,a.x-mix(.082,.044,smoothstep(0.,.9,a.y)),.05); d=smin(d,b.x-mix(.044,.038,b.y),.012);
  d=smin(d,ell(u-vec3(.452,.728,0),vec3(.066,.041,.037)),.02); { vec3 q=u-vec3(.500,.716,0); q.xy=q.xy*rot2(.36); float s=sat(q.x/.095); float bk=length(vec3(q.x-.095*s,q.y*1.25,q.z*.95))-mix(.024,.012,s); d=smin(d,bk*.8,.008); }
  d=smin(d,length(m-vec3(.478,.738,.030))-.0085,.004); d=smin(d,length(u-vec3(.502,.744,0))-.013,.012);
  // 翼: 肩を要にした扇。羽根の中心角ごとに長さを変え、反りと重なりを高さの場で彫る（3段）
  float W=1e3; { vec3 q=m-vec3(.150,.150,.112); vec3 nn=normalize(vec3(.10,-.34,1.)); vec3 ex=normalize(vec3(-1.,0.,.10)),ey=cross(nn,ex); ex=cross(ey,nn); vec2 g=vec2(dot(q,ex),dot(q,ey)); if(ey.y<0.) g.y=-g.y; float hh=dot(q,nn); float r=length(g); 
    if(r<.82&&abs(hh)<.34){ hh-=.30*r-.50*r*r; float th=atan(g.y,g.x)+1.25*r-.05;                                   // 0=後ろ π/2=上。先ほど後ろへ反る
      for(int j=0;j<3;j++){ float fj=float(j),N=8.,t0=.38+.10*fj,t1=2.25; float a=(th-t0)/(t1-t0)*N,i0=clamp(floor(a),0.,N-1.); for(int k=0;k<2;k++){ float i=i0; if(k==1){ i+=a-i0-.5>0.?1.:-1.; if(i<0.||i>N-1.) continue; } float f=a-i-.5; float u=(i+.5)/N; float L=mix(.50,.70,sin(PI*min(u*1.05+.15,1.)))*mix(1.,.55,u*u)*(fj<.5?1.:(fj<1.5?.66:.40));
        float w2=2.*abs(f); float tip=L*(1.-.13*pow(min(abs(w2-.15*sign(f)),1.6),2.4)); float e=max((r-tip)*.85,(w2-1.10)*r*(t1-t0)/N*.45); float sh=hh-.010*fj-.0150*(1.-min(w2*w2,1.1))*smoothstep(.10,.30,r)-.010*clamp(f,-.6,.6)*smoothstep(.10,.30,r)+.0060*exp(-pow(f/.08,2.))*smoothstep(.12,.25,r); 
        float wd=length(vec2(max(e+.004,0.),max(abs(sh)-mix(.013,.006,r/L),0.)))-.0045; if(wd<W) gQuill=(1.10*smoothstep(.50,.98,w2)+.8*smoothstep(.12,.02,abs(f))+.5*smoothstep(-.05,-.005,r-tip))*smoothstep(.10,.24,r); W=smin(W,wd,.005); } }
      W=smin(W,ell(m-vec3(.120,.165,.118),vec3(.120,.085,.050))*.9,.050); } else W=max(r-.72,.03); }
  gQuill*=smoothstep(.02,.004,W*.62-d); d=smin(d,W*.62,.022); return d*WS; }
// ------------------------------------------------------------ 5 氷の広間（z に 3m ごとの繰り返し）
const float XC=3.05,XW=4.75,BAY=3.0,Z0=-.50,ZB=-9.2,ZF=6.6;   // 列柱・外壁・柱間・窓の中心・奥の壁・手前の壁
const float WW=.80,WS0=2.75,WSILL=.55;                          // 窓: 半幅・起拱点・腰壁
float bayZ(float z){ return z-Z0-BAY*floor((z-Z0)/BAY+.5); }     // 窓を中心とする柱間座標（柱は±1.5）
// 窓の桟（2D）: 雪の結晶の円花窓＋小尖頭アーチ＋原画の組紐。戻り値=帯の芯からの距離−半幅、ov=前後の重なり
float flake(vec2 p,float r){ float a=atan(p.x,p.y); a=abs(mod(a+PI/6.,PI/3.)-PI/6.); vec2 q=length(p)*vec2(sin(a),cos(a))/r; float d=max(abs(q.x),q.y-.94); for(int i=0;i<3;i++){ float y=.30+.21*float(i),L=(i==1?.27:.19); vec2 k=q-vec2(0,y); float h=clamp(dot(k,vec2(.80,.60)),0.,L); d=min(d,length(k-vec2(.80,.60)*h)); } d=min(d,abs(max(q.x*.866+q.y*.5,q.y)-.17)); return d*r; }
float band(float y,float p,float A){ return A*cos(y*p); }
float tracery(vec2 p,float S,out float ov){ ov=0.; vec2 a=vec2(abs(p.x),p.y); float d;
  if(S>1.){ d=abs(length(p-vec2(0,4.03))-.80)-.052; d=min(d,abs(length(p-vec2(0,4.03))-.655)-.018); if(length(p-vec2(0,4.03))<.66) d=min(d,flake(p-vec2(0,4.03),.64)-.021);
    vec2 l=vec2(abs(a.x-1.05),p.y); d=min(d,abs(arch2(l,.92,2.08,.62))-.042); d=min(d,abs(length(a-vec2(1.05,2.88))-.235)-.026); d=min(d,abs(length(a-vec2(1.50,3.42))-.27)-.028); d=min(d,max(a.x-.048,p.y-3.25)); d=min(d,flake(a-vec2(1.05,2.88),.22)-.012);
    float x=a.x-1.05,w=.46*sin((p.y-.42)*1.72); if(p.y<2.62){ float s1=abs(x-w)*.80-.024,s2=abs(x+w)*.80-.024; float m=min(s1,s2); if(m<d){ d=m; ov=(s1<s2?1.:-1.)*cos((p.y-.42)*.86*2.); } } d=min(d,max(abs(x)-.0,p.y-0.)*0.+1e3); }
  else { d=abs(length(p-vec2(0,3.22))-.315)-.026; if(length(p-vec2(0,3.22))<.31) d=min(d,flake(p-vec2(0,3.22),.30)-.013); d=min(d,abs(arch2(vec2(abs(a.x-.395),p.y),.365,2.30,.55))-.024); d=min(d,max(a.x-.026,p.y-2.92)); d=min(d,abs(p.y-1.62)-.020); 
    float x=a.x-.395,w=.19*sin((p.y-1.62)*4.4); if(p.y<2.55&&p.y>1.62){ float s1=abs(x-w)*.78-.012,s2=abs(x+w)*.78-.012; float m=min(s1,s2); if(m<d){ d=m; ov=(s1<s2?1.:-1.)*cos((p.y-1.62)*4.4); } } }
  return d; }
float hallSnow(vec3 p,out int id,out float m){
  id=SNOW; m=0.; float z=bayZ(p.z),ax=abs(p.x);
  // 部屋の「中空」を組み合わせ、その裏返しを雪の躯体とする
  float nave=arch2(p.xy,2.72,3.35,.62), aisle=arch2(vec2(ax-3.95,p.y),.84,3.55,.45), arc=max(min(arch2(vec2(z,p.y),1.27,2.80,.45),p.y-2.80),abs(ax-3.0)-.9);
  float win=max(arch2(vec2(z,p.y),WW,WS0,.62),max(WSILL-p.y,abs(ax-XW)-.34));
  float in_=min(min(nave,aisle),min(arc,win)); float body=-in_; float dz=max(ZB-p.z,p.z-ZF); body=min(body,-dz);
  float bk=max(max(arch2(p.xy,2.15,2.7,.55),.34-p.y),abs(p.z-ZB)-.35); body=max(body,min(bk,1e3)>0.?-1e3:body); if(bk<0.) body=max(body,-bk); 
  float d=body;
  // 横断アーチの肋と窓枠（雪氷の彫り物）
  float zc=abs(z)-1.5; float rib=max(abs(arch2(p.xy,2.72,3.35,.62)+.10)-.12,abs(zc)-.15); rib=max(rib,3.25-p.y); rib-=.012*sin(length(p.xy-vec2(0,3.35))*0.); 
  float fr=max(abs(arch2(vec2(z,p.y),WW,WS0,.62)-.075)-.07,abs(ax-4.76)-.09); fr=max(fr,WSILL-.05-p.y); fr=min(fr,max(abs(arch2(vec2(z,p.y),WW,WS0,.62)-.075)-.028,abs(ax-4.72)-.10));
  float av=arch2(vec2(z,p.y),1.27,2.80,.45); float afr=max(abs(av-.075)-.07,abs(ax-2.72)-.07); afr=min(afr,max(abs(av-.05)-.03,abs(ax-2.72)-.10)); afr=max(afr,2.80-p.y);
  float bf=min(max(abs(arch2(p.xy,2.15,2.7,.55)-.14)-.13,p.z-ZB-.20),max(abs(arch2(p.xy,2.15,2.7,.55)-.14)-.045,p.z-ZB-.27));
  float sill=box(vec3(ax-4.70,p.y-.50,z),vec3(.16,.045,.95))-.01; float base=max(ax-9.,0.);
  float o=smin(min(min(rib,fr),min(afr,bf)),sill,.02); d=smin(d,o,.035);
  if(d<.08) d-=.0085*vn(p*vec3(3.1,3.7,3.1))+.0026*vn(p*13.)+.0009*vn(p*41.);           // 手で押し固めた雪肌
  // 窓の桟
  if(ax>4.2){ float ov; float k=tracery(vec2(z,p.y),.8,ov); vec2 e=vec2(k,abs(ax-4.62-.022*ov)-.032); float t=length(max(e,0.))+min(max(e.x,e.y),0.)-.010; t=max(t,arch2(vec2(z,p.y),WW,WS0,.62)-.03); if(t<d){ d=t; id=CARVED; } }
  if(p.z<ZB+1.){ float ov; float k=tracery(p.xy,2.,ov); vec2 e=vec2(k,abs(p.z-ZB-.15-.045*ov)-.060); float t=length(max(e,0.))+min(max(e.x,e.y),0.)-.016; t=max(t,arch2(p.xy,2.15,2.7,.55)); if(t<d){ d=t; id=CARVED; } 
    t=box(p-vec3(0,.16,ZB+.02),vec3(2.7,.20,.42))-.02; if(t<d){ d=t; id=SNOW; } }
  return d; }
// つらら: 列柱のアーチの下端に、長さの不揃いな円錐を並べる
float icicles(vec3 p){ float z=bayZ(p.z),ax=abs(p.x)-2.72; if(abs(ax)>.30||p.y<2.5||abs(z)>1.35||p.z<ZB+1.||p.z>ZF-1.) return max(max(abs(ax)-.12,2.75-p.y),.12); const float P=.075; float i=floor(p.z/P); float d=.12; 
  for(int k=0;k<2;k++){ float j=i+(fract(p.z/P)>.5?float(k):-float(k)); float zc=(j+.5)*P,h=h11(j*1.3+(p.x>0.?50.:0.)),h2=h11(j*2.9+7.); float zz=bayZ(zc+.4*P*(h2-.5)); if(abs(zz)>1.22) continue; float c=.45*1.27,R=1.27+c; float top=2.80+sqrt(max(R*R-(abs(zz)+c)*(abs(zz)+c),0.)); float L=.05+.30*h*h*h; vec3 q=vec3(ax-.05*(h2-.5),p.y-top-.01,z-zz); float t=sat(-q.y/L); float r=.016*(1.-t*.92)*(.6+.6*h); r+=.0014*sin(q.y*95.)*(1.-t); float e=length(vec3(q.x,q.y+t*L,q.z))-r; d=min(d,e); }
  return d*.9; }
// 床の雪: 熊手の目（原画の広間の床）＋水の通り道をえぐる
float streamX(float z){ return -.10+.30*sin(z*1.25+.25)+.10*sin(z*2.9+1.); }
float streamD(vec2 q){ float w=.17+.05*sin(q.y*3.1)+.03*sin(q.y*7.7+q.x*4.); float s=abs(q.x-streamX(q.y))*.88-w; s=max(s,-.55-q.y); float pd=length((q-vec2(-.30,-.62))*vec2(.84,1.12))-.50-.05*sin(atan(q.y+.62,q.x+.30)*5.+1.); pd=smin(pd,length(q-vec2(-.31,-1.20))-.12,.20); s=smin(s,pd,.28);
  float p2=length((q-vec2(.30,2.35))*vec2(.62,1.))-.40; s=smin(s,p2,.35); float p3=length((q-vec2(-1.75,.70))*vec2(.85,1.))-.42; s=smin(s,p3,.30); return s; }   // 水際からの距離（負が水）
float gShore;
float floorSnow(vec3 p){ gShore=1e3; float d=p.y; if(d>.42) return d-.39; vec2 q=p.xz; float s=1.; if(abs(q.x)<3.2&&q.y>-2.&&q.y<4.8) s=streamD(q); gShore=s; if(d>.10) return d-.05;   // 岸までの距離は花の背丈の上まで必ず求める
  float a=.55*sin(q.x*.55+1.)+.35*sin(q.y*.8); float rk=sin((q.y*cos(a*.45)+q.x*sin(a*.45)+.10*sin(q.x*1.7))*2.*PI/.052); float far=smoothstep(.10,.55,s);
  float h=.0045*rk*far*(.6+.5*vn2(q*2.3))+.012*vn2(q*1.7)+.004*vn2(q*9.)*(.4+.6*(1.-far)); h+=.030*exp(-pow((s-.10)/.09,2.))*(.7+.5*vn2(q*4.)); h-=.075*smoothstep(.035,-.12,s);
  return (d-h)*.80; }
// 氷の柱: 切り出した角柱を積み、面取りと柱頭の繰形をつける（誘電体）
float gCore;    // 角柱の芯に閉じ込められた白い気泡の筋
float gJoint;   // 継ぎ目と台・柱頭に積もる霜
float columns(vec3 p){ gJoint=0.; gCore=0.; float z=abs(bayZ(p.z))-1.5,x=abs(p.x)-2.98; vec3 q=vec3(x,p.y,z); if(p.z<ZB+.3||p.z>ZF-.3) return 1.; float b=max(abs(x),abs(z)); if(b>.75) return b-.55; 
  float d=box(q-vec3(0,1.35,0),vec3(.165,1.35,.165)); d=max(d,(abs(x)+abs(z)-.280)*.7071); d-=.006; float j=abs(fract((p.y-.42)/.58)-.5)*.58; d+=.009*smoothstep(.016,.0,.29-j); 
  float cap=min(box(q-vec3(0,2.70,0),vec3(.250,.050,.250)),min(box(q-vec3(0,2.60,0),vec3(.205,.035,.205)),box(q-vec3(0,2.52,0),vec3(.180,.022,.180))))-.010; float bs=min(box(q-vec3(0,.10,0),vec3(.260,.11,.260)),box(q-vec3(0,.27,0),vec3(.210,.045,.210)))-.012;
  float ds=d; d=smin(d,min(cap,bs),.022); if(d<.05){ vec3 k=q+vec3(0,0,floor(p.z/3.)*3.7+step(0.,p.x)*9.); d+=.0070*vn(vec3(k.x*6.,k.y*1.5,k.z*6.))+.0016*vn(vec3(k.xz*24.,k.y*3.)); float n=vn(vec3(k.xz*9.,k.y*6.)),n2=vn(k*31.); float jd=.29-j; gJoint=1.25*smoothstep(.026,.008,jd+.008*n2)*step(.35,p.y)*step(p.y,2.5)+.55*smoothstep(.10,.55,n+.35*n2)*smoothstep(.55,.10,jd)*.5; gJoint=max(gJoint,.75*smoothstep(.20,.06,p.y+.05*n)); gJoint=max(gJoint,.5*smoothstep(2.60,2.74,p.y+.02*n2));
    if(d<0.){ vec2 cc=q.xz+.035*vec2(vn(vec3(k.y*2.1,1.,2.)),vn(vec3(k.y*2.1,7.,3.))); gCore=16.*exp(-dot(cc,cc)/(.0022+.0016*n))*smoothstep(-.35,.45,vn(vec3(k.xz*8.,k.y*2.3+floor((p.y-.42)/.58)*5.)))+3.*smoothstep(.35,.8,vn(vec3(k.x*22.,k.y*2.,k.z*22.))); } }
  return d; }
// 氷のシャンデリア: 二重の輪、S字の腕、涙形の結晶（極座標の繰り返し）
const vec3 CO=vec3(0.,3.55,-2.60);
float crystal(vec3 p,float r,float h){ p.y+=h; float a=atan(p.x,p.z); a=abs(mod(a+PI/6.,PI/3.)-PI/6.); float q=length(p.xz)*cos(a); float d=max((q+.42*(p.y-h*.35)-r*.98)*.92,(q-.16*(p.y+h)-0.)*.98); return max(d,(q+p.y*.9-h)*.74); }
float chandelier(vec3 p,out float fl,out float gd){ fl=1e3; gd=1e3; vec3 q=p-CO; float rr=length(q.xz); float bd=max(rr-1.05,max(q.y-3.,-q.y-.65)); if(bd>.15) return bd; 
  float d=1e3; gd=max(rr-.012,-q.y+.60); 
  for(int k=0;k<2;k++){ float R=k==0?.86:.50,y0=k==0?0.:.42,N=k==0?12.:8.; float an=atan(q.x,q.z),sc=2.*PI/N,i=floor(an/sc+.5),a=an-i*sc; vec3 l=vec3(rr*sin(a),q.y-y0,rr*cos(a)-R); 
    d=min(d,length(vec2(length(vec2(l.x*0.+rr-R,l.y))-.024,0.))); vec3 s=vec3(abs(l.x),l.yz);
    float ar=bez(l,vec3(0,.02,-R*.92),vec3(0,-.34,-R*.35),vec3(0,.05,.055)).x-.015; d=smin(d,ar,.02);
    d=smin(d,length(vec2(length(l.xz-vec2(0,.055)),0.)-0.)*0.+box(l-vec3(0,.075,.055),vec3(.030,.008,.030))-.008,.015); d=min(d,rcone(l,vec3(0,.085,.055),vec3(0,.175,.055),.017,.015)); vec3 f=l-vec3(0,.222,.055); f.y*=.55; fl=min(fl,(length(f+vec3(0,0,0)*f.y)-.0165-.010*0.)*.9);
    d=min(d,crystal(l-vec3(0,-.05,0),.034,.075)); float hx=rr*sc*.5; vec3 g=vec3(rr*(abs(a)-sc*.5),l.y,rr-R); d=min(d,crystal(g-vec3(0,-.03,0),.022,.052)); 
    float ca=-.02-.16*(1.-pow(a/(sc*.5),2.)); vec3 b=vec3(l.x-.036*floor(l.x/.036+.5),l.y-ca-.05,l.z*1.-.0); d=min(d,length(b*vec3(1.,.9,1.))-.0125); d=min(d,crystal(l-vec3(0,-.17,.0),.026,.070)); }
  vec3 c=q-vec3(0,.02,0); d=min(d,crystal(c-vec3(0,-.10,0),.085,.21)); d=smin(d,length(c-vec3(0,.05,0))-.07,.04); d=smin(d,length(c-vec3(0,.42,0))-.055,.04); d=smin(d,rcone(c,vec3(0,.05,0),vec3(0,.62,0),.028,.020),.03);
  return d*.9; }
// ------------------------------------------------------------ 6 水と花
// 花びら1輪: N枚を極座標で繰り返す。C,T=側面から見た曲線の制御点と先端 W=幅 pt=先のとがり
vec3 corolla(vec3 q,float N,float ph,vec2 C,vec2 T,float W,float pt,float th,float seed){
  float a=atan(q.x,q.z)+ph,sc=2.*PI/N,i=floor(a/sc+.5); a-=i*sc; float r=length(q.xz); float hs=h11(mod(i+N,N)*3.3+seed*19.7+ph); vec2 u=vec2(r*cos(a),q.y); float x=r*sin(a);
  vec2 T2=T*(.92+.16*hs); u.y-=x*x/max(W,1e-4)*.35; vec2 z=bez2(u,vec2(.0015,0.),C,T2); float t=z.y; float w=W*pow(max(sin(PI*pow(t,.80+.25*pt)*(.90+.09*pt)+.10),0.),.62);
  float ax=max(abs(x)-w,0.);
  if(pt<.4){ w=W*pow(sat(sin(PI*.60*pow(t,.85))),.70); float ww=max(w,1e-4),xn=abs(x)/ww,e=.42,k=(t-1.+e)/e; if(pt<0.) k+=.20*exp(-9.*xn*xn);   // 丸い花びら。桜草は先に切れ込み
    ax=k>0.?max(pow(pow(xn,2.3)+pow(k,2.3),.435)-1.,0.)*min(ww,e*length(T2)):max(abs(x)-w,0.); }
  float d=length(vec2(ax,max(z.x-th,0.)))-th*.6; return vec3(d,t,x/max(w,1e-4)); }
// 種類 0アネモネ 1クロッカス 2チューリップ 3スノードロップ 4プリムラ
float gPetT,gPetX;
float flowerHead(vec3 q,int ty,float R,float seed,out int part){
  part=0; float d; vec3 a,b; float op=.55+.45*h11(seed*7.1);
  if(ty==0){ a=corolla(q,7.,0.,vec2(.55,.02)*R,vec2(1.,.34-.18*op)*R,.36*R,.2,.00045,seed); b=corolla(q-vec3(0,.05*R,0),7.,.45,vec2(.50,.10)*R,vec2(.84,.46-.18*op)*R,.33*R,.2,.00045,seed+1.); }
  else if(ty==1){ a=corolla(q,3.,0.,vec2(.95,.35)*R,vec2(.62+.35*op,1.75)*R,.46*R,.7,.00045,seed); b=corolla(q-vec3(0,.03*R,0),3.,1.047,vec2(.86,.35)*R,vec2(.50+.3*op,1.68)*R,.44*R,.7,.00045,seed+1.); }
  else if(ty==2){ a=corolla(q,3.,0.,vec2(1.28,.25)*R,vec2(.62+.20*op,1.75)*R,.72*R,.55,.0006,seed); b=corolla(q-vec3(0,.02*R,0),3.,1.047,vec2(1.12,.25)*R,vec2(.52+.2*op,1.72)*R,.68*R,.55,.0006,seed+1.); }
  else if(ty==3){ q.y=-q.y; a=corolla(q,3.,0.,vec2(.65,.5)*R,vec2(.78,1.55)*R,.34*R,.5,.0005,seed); b=corolla(q,3.,1.047,vec2(.34,.35)*R,vec2(.30,.80)*R,.24*R,.2,.0005,seed+1.); float bl=ell(q-vec3(0,-.12*R,0),vec3(.17,.24,.17)*R); if(bl<min(a.x,b.x)){ part=2; gPetT=0.;gPetX=0.; return bl; } }
  else { a=corolla(q,5.,0.,vec2(.55,.10)*R,vec2(1.,.14)*R,.46*R,-.5,.0005,seed); b=a; }
  if(b.x<a.x){ a=b; } d=a.x; gPetT=a.y; gPetX=a.z;
  if(ty!=3){ float an=atan(q.x,q.z),sc=2.*PI/11.; float an2=an-sc*floor(an/sc+.5); float r=length(q.xz); float sh=(ty==0)?.20:(ty==4?.10:.30); vec3 s=vec3(r*sin(an2),q.y-.0,r*cos(an2)); float st=rcone(s,vec3(0),vec3(0,(ty==0||ty==4?.14:.75)*R,sh*R*.75),.0004,.0009+.018*R); float dm=ell(q-vec3(0,.05*R,0),vec3(.14,.10,.14)*R); st=min(st,dm); if(st<d){ d=st; part=1; gPetT=0.; } }
  return d; }
struct Fl{ float dO,dI; int id; vec3 q; float m; };
Fl flora(vec3 p,float shore){
  Fl f; f.dO=1e3; f.dI=1e3; f.id=LEAF; f.q=vec3(0); f.m=0.;
  if(shore>.80||shore<-.14){ f.dO=max(shore-.77,-.11-shore); f.dO=max(f.dO,.03); return f; } if(p.y>.41){ f.dO=p.y-.38; return f; }
  f.dO=.024; const float C=.100;
  for(int k=0;k<18;k++){ int k9=k%9; float ly=float(k/9); vec2 b=floor(p.xz/C+ly*.5)-1.; vec2 id=b+vec2(k9%3,k9/3)-ly*.5+ly*vec2(0,64.); vec2 r=h22(id+3.7),r2=h22(id*1.7+91.3); vec2 c=(id-ly*vec2(0,64.)+.5+.62*(r-.5))*C; vec3 o=vec3(p.x-c.x,p.y,p.z-c.y); float lo=dot(o.xz,o.xz); if(lo>.0150) continue; { vec2 cu=toUni(vec3(c.x,0,c.y)).xz-vec2(-.17,.02); if(max(abs(cu.x)-1.13,abs(cu.y)-.63)<0.||length(c-vec2(.289,-1.164))<.515) continue; } float s=streamD(c); float dens=smoothstep(.010,.040,s)*exp(-max(s-.18,0.)/.24); if(h21(id+.77)>dens||s>.67) continue;
    float gr=smoothstep(.85,.15,s+.25*r2.x); float ice=smoothstep(1.04,.10,length((c-vec2(-.62,-.80))*vec2(.8,1.))+.36*(r2.y-.5));
    float cl=vn2(id*.31+4.)*1.3+.45*(r.x-.5); int ty=cl<-.45?1:(cl<-.28?3:(cl<.18?0:(cl<.42?4:2))); float H=(ty==4?.055:(ty==3?.115:(ty==1?.075:(ty==2?.200:.150))))*(.75+.55*r2.x)*(.55+.45*gr)*(1.15-.40*ly); float R=(ty==0?.032:(ty==1?.0185:(ty==2?.0215:(ty==3?.0150:.0185))))*(.85+.35*r2.y)*(.65+.35*gr)*1.62;
    { float lb=max(sqrt(lo)-.24*H-R*1.3-.004,p.y-H-R*1.9-.004); if(lb>.010){ if(ice>.5) f.dI=min(f.dI,lb); else f.dO=min(f.dO,lb); continue; } } vec3 top=vec3((r.x-.5)*.35*H,H,(r.y-.42)*.40*H); vec3 mid=vec3(-top.x*.25,H*.62,-top.z*.2); float hd=1e3; int part=0; vec3 nn=normalize(vec3((r.x-.5)*.8,1.,.30+.5*(r2.x-.2))); vec3 hx=normalize(cross(nn,vec3(.0,.3,1.))),hz=cross(hx,nn); vec3 stemEnd=top; if(ty==3){ stemEnd=top+vec3(.018,-.006,.004); }
    vec3 h=o-stemEnd; float d; float stem=bez(o,vec3(0,-.01,0),mid,top).x-.0014-.0004; if(ty==3) stem=min(stem,bez(o,top-vec3(.0,.004,0),top+vec3(.012,.012,.002),stemEnd).x-.0009);
    int mid_=LEAF; vec3 mq=vec3(o.y/H,0,r.x); float mm=0.; d=stem;
    if(dot(h,h)<.0085){ vec3 hq=ty==3?h:vec3(dot(h,hx),dot(h,nn),dot(h,hz)); hd=flowerHead(hq,ty,R,r.x*37.+r.y,part)*.85; if(hd<d){ d=hd; mid_=part==1?STAMEN:(part==2?LEAF:PETAL); mq=vec3(gPetX,gPetT,h21(id+5.)); mm=10.+float(ty)+.9*smoothstep(.12,.50,ice); } } else d=min(d,length(h)-.070);
    { vec3 l=corolla(o,3.,r2.x*6.,vec2(.12,.45)*H,vec2(.46,.55+.2*r2.y)*H,ty==4?.011:.0050,.8,.0005,r.y); l.x*=.8; if(l.x<d){ d=l.x; mid_=LEAF; mq=vec3(l.y,l.z,r.y); mm=1.; } }
    if(ice>.5){ f.dI=min(f.dI,d-.0012); } else if(d<f.dO){ f.dO=d; f.id=mid_; f.q=mq; f.m=mm; } }
  // 若草
  float gd=smoothstep(.0,.05,shore)*exp(-max(shore-.05,0.)/.13)*.9; if(p.y<.085&&gd>.02){ const float G=.021; vec2 gg=p.xz/G,bb=floor(gg-.5); for(int k=0;k<4;k++){ vec2 id=bb+vec2(k&1,k>>1); vec2 r=h22(id+11.),r2=h22(id+77.); vec2 c=(id+.5+.8*(r-.5))*G; float s=shore; if(h21(id+.3)>gd) continue; float H=(.022+.050*r2.x*r2.x)*smoothstep(.45,.05,s); vec3 o=vec3(p.x-c.x,p.y,p.z-c.y); vec2 l=(r2-.5)*1.3; vec2 z=bez(o,vec3(0,-.01,0),vec3(l.x*.15*H,H*.7,l.y*.15*H),vec3(l.x*H,H,l.y*H)); float d=(z.x-mix(.0011,.0002,z.y))*.85; if(d<f.dO){ f.dO=d; f.id=LEAF; f.q=vec3(z.y,0,r.x); f.m=2.; } } }
  return f; }
float gWet;
float water(vec3 p,float shore){ float w=max(p.y+.0135,shore-.07); if(p.y>.11) return max(p.y+.0135,shore-.07); vec2 q=p.xz; float r=0.; { float l=length(q-vec2(-.274,-1.248)); r+=.00042*sin(l*120.)*exp(-l*3.); l=length(q-vec2(-.52,-.72)); r+=.00036*sin(l*130.+1.)*exp(-l*5.); l=length(q-vec2(.10,.35)); r+=.00030*sin(l*120.)*exp(-l*5.); }
  r+=.00045*vn2(q*vec2(13.,7.)+3.)+.00010*vn2(q*37.); return max(p.y+.0135-r,shore-.07); }
// 髪飾り: 正面は氷の結晶の宝冠、両脇は三つ編みに咲いた花（氷と春の出会い）
void crown(vec3 q,inout float gD){
  vec3 v=q-vec3(0,.036,-.044); v.yz=v.yz*rot2(-.50); vec2 c=v.xy*vec2(1.02,.98); const float R=.0865; float rr=length(c),a=atan(c.x,c.y),aa=abs(a),h0=rr-R;
  if(h0<-.03||h0>.06||abs(v.z)>.045||aa>2.05){ dressMin(gD,max(max(max(-.022-h0,h0-.045),abs(v.z)-.030),max((aa-1.95)*rr,.004)),GOLD,q,2.); return; }
  if(aa<1.15){ vec3 k=vec3(0,h0-.0040,v.z-.0120); float w=length(k.yz-vec2(.0006*sin(a*90.),0))-.0010; float sc=.0062*abs(sin(PI*a/.140)); w=min(w,length(k.yz-vec2(sc+.0004,0))*.8-.00055); dressMin(gD,max(w,(aa-1.06)*rr),GOLD,k,2.);
    const float P=.140; float i=clamp(floor(a/P+.5),-7.,7.); k.x=(a-i*P)*rr; float hh=mix(.0270,.0085,pow(abs(i)/7.,.85))*(mod(i,2.)<.5?1.:.62),s=.0013+.105*hh; k.y-=.0012; float t=k.y/hh; float an=atan(k.x,k.z); an=abs(mod(an+PI/6.,PI/3.)-PI/6.); float hx=length(k.xz)*cos(an); float wd=s*(t<.38?mix(.30,1.,t/.38):(1.-t)/.62);
    float g=max((hx-wd)*.93,max(-k.y,k.y-hh)); dressMin(gD,g*.95,GEM,k,0.); dressMin(gD,length(k-vec3(0,-.0005,.0018))-.0019,PEARL,k,0.); dressMin(gD,length(vec3((a-(floor(a/P)+.5)*P)*rr,k.y+.0010,k.z-.0006))-.0012,PEARL,k,0.); }
  { const float P=.232; float u=(aa-1.12)/P,j0=clamp(floor(u+.5),0.,3.); for(int s=0;s<2;s++){ float j=j0; if(s==1){ j+=u>j0?1.:-1.; if(j<0.||j>3.) continue; } float hs=h11(j*3.1+(a>0.?1.:8.)),hr=h11(j*5.7+(a>0.?3.:6.)); float RR=mix(.0155,.0105,hr)*(j<.5?.85:1.02); 
      vec3 k=vec3((aa-1.12-j*P)*rr,h0-.0045,v.z-.006-.010*(hs-.5)); vec3 n=normalize(vec3(.35*(hs-.5),.62,.70)),x=normalize(cross(n,vec3(0,-.70,.62))),z=cross(x,n); vec3 l=vec3(dot(k,x),dot(k,n)-.0050-.0042*mod(j,2.),dot(k,z)); int part; int ty=hr<.55?0:4; float d=flowerHead(l,ty,RR,hs*31.+j,part)*.85; if(d<gD){ gD=d; gId=part==1?STAMEN:(part==2?LEAF:PETAL); gQ=vec3(gPetX,gPetT,hs); gM=10.+float(ty); }
      vec3 lf=corolla(l+vec3(0,.0030+.0042*mod(j,2.),0),3.,hr*6.,vec2(.6,.1)*RR,vec2(1.45,.10)*RR,.30*RR,.7,.0004,hs); dressMin(gD,lf.x*.8,LEAF,vec3(lf.y,lf.z,hr),1.); } }
}
// ------------------------------------------------------------ 7 世界の合成
const int O_HALL=1,O_CHAN=2,O_UNI=4,O_SWAN=8,O_HEAD=16,O_HAIR=32,O_BODY=64,O_FLORA=128,O_COL=256;
int gMask; bool gSkinOnly;       // 今の光線が触れうる物だけを評価する
float gO,gI,gCloud,gAb=1.,kAb=1.,kFr=0.,gStep=1e3,gHand=1e3,gInk=0.;               // 不透明体と、氷・水（誘電体）の距離。氷と水は smooth-min で一つの体になる
void oMin(float d,int id,vec3 q,float m){ if(d<gO){ gO=d; gId=id; gQ=q; gM=m; } }
void iMin(float d,float cl,float wet){ if(d<gI){ gI=d; gCloud=cl; gWet=wet; gAb=kAb; gFrost=kFr; } }
void map(vec3 p){
  gO=1e3; gI=1e3; gId=0; gM=0.; gCloud=0.; gWet=0.; gFrost=0.; gAb=1.; kAb=1.; kFr=0.; gStep=1e3; gHand=1e3; gInk=0.; gQ=vec3(0);
  // ---- プリンセス
  if((gMask&(O_HEAD|O_HAIR|O_BODY))!=0||gSkinOnly){
    vec3 b=toBody(p); vec3 q=toHead(b); float hb=length(q-vec3(0,.005,-.055)); 
    float bb=length(b-vec3(0,-.75,-.1))-.95;
    if(gSkinOnly||(gMask&(O_BODY|O_HEAD))!=0){
      if(min(bb,hb-.17)<.10){
        float sk=1e3; float dH=hb>.19?hb-.165:skinHead(q); float lid=gLid;
        float c=length(b-vec3(0,-.29,-.08))-.21; if(c<.03) c=bust(b); sk=smin(dH,c,.022);
        float ra=min(seg(b,RS,RE).x,seg(b,RE,RW+vec3(-.07,.06,.03)).x)-.10; if(ra<.03){ vec2 r=armR(b); gNail=r.y; ra=r.x; gHand=ra; } else gNail=1.; float la=min(seg(b,LS,LE).x,seg(b,LE,LW+vec3(-.01,-.08,.05)).x)-.11; if(la<.03){ vec2 l=armL(b); gNail=min(gNail,l.y); la=l.x; }
        sk=smin(sk,min(ra,la),.028); oMin(sk*.85,SKIN,q,lid);
        if(!gSkinOnly){ if(gNail<gO+.0004){ oMin(min(gNail,gO),NAIL,q,0.); }
          if(hb<.19){ vec3 e=vec3(abs(q.x),q.yz)-EC; if(length(e)<.045){ oMin(eyeball(q),EYE,q,0.); oMin(lashes(q)*.75,LASH,q,0.); } oMin(brows(q,sk)*.7,LASH,q,1.); crown(q,gO); }
          dress(b,gO); }
      } else oMin(max(min(bb,hb-.17),.05),SKIN,q,0.);
    }
    if((gMask&O_HAIR)!=0&&!gSkinOnly){
      float lb=max(length((b-vec3(.02,-.29,-.09))*vec3(1,.62,1))-.235,0.); float h2=min(hb-.17,lb);
      if(h2<.05){ gH.d=1e3; gH.t=vec3(0,1,0); gH.m=0.; if(hb<.20){ hairHead(q); gH.t=fromHeadV(gH.t); } else gH.d=hb-.165; float hd=gH.d; if(lb<.03) hairLong(b); else gH.d=min(gH.d,lb);
        if(gH.d<gO){ gO=gH.d; gId=HAIR; gT=fromBodyV(gH.t); gM=gH.m; gQ=q; } }
      else oMin(h2,HAIR,q,0.); }
    if(gSkinOnly) return;
  }
  float shore=1e3,fI=1e3;
  if((gMask&O_HALL)!=0){
    int id; float m; float h=hallSnow(p,id,m); oMin(h*.80,id,p,m);
    float fs=floorSnow(p); shore=gShore; oMin(fs,SNOW,p,2.);
    float ax=abs(p.x); oMin(XW+.20-ax,PANEL,p,p.x<0.?1.:2.); oMin(p.z-ZB+.14,PANEL,p,3.); oMin(ZF-p.z,PANEL,p,4.);
  }
  if((gMask&O_FLORA)!=0&&shore<2.){ Fl f=flora(p,shore); if(f.dO<gO){ gO=f.dO; gId=f.id; gQ=f.q; gM=f.m; } fI=f.dI; }
  if((gMask&O_COL)!=0){ kAb=.85; float c=columns(p); kFr=gJoint; iMin(c,.35+gCore,.55); if(c<0.) gStep=.035; kFr=0.; iMin(icicles(p),.2,.9); }
  if((gMask&O_CHAN)!=0){ float fl,gd; float c=chandelier(p,fl,gd); kAb=.28; iMin(c,.15,.85); oMin(fl,FLAME,p,0.); oMin(gd,GOLD,p,0.); }
  if((gMask&O_SWAN)!=0){ kAb=.55; vec3 u=toSwan(p); float b=length(u-vec3(.05,.35,0))-.62; if(b<.08){ float s=swan(u); gMelt=.2; kFr=.05+1.15*gQuill; if(s<gI) gInk=smoothstep(.0125,.0075,length(vec3(u.xy,abs(u.z))-vec3(.478,.738,.030))); iMin(s,2.0,.62); kFr=0.; } else iMin(b,1.,0.);
    vec3 k=p-WO; float pl=box(k-vec3(0,-.29,0),vec3(.27,.25,.22))-.02; if(pl<.1) pl+=.010*vn(k*vec3(9.,3.,9.)); pl=smin(pl,box(k-vec3(0,-.56,0),vec3(.33,.05,.28))-.015,.03); if(pl<gI){ float a=gI; kFr=.5*smoothstep(.02,-.02,k.y+.52+.03*vn(k*20.))+.25*smoothstep(-.06,-.02,k.y); iMin(smin(a,pl,.05),.6,.4); } else gI=smin(gI,pl,.05); }
  if((gMask&O_UNI)!=0){ kAb=.85; kFr=0.; vec3 u=toUni(p); float b=min(length((u-vec3(-.05,.62,.05))*vec3(.82,.86,1.25))-1.22,box(u-vec3(-.05,-.32,.15),vec3(1.32,.44,.80))); 
    if(b<.10){ gMelt=meltField(u); float d=unicorn(u)*.85; float fr=gFrost,hn=gHorn,ink=gLash*smoothstep(.012,.002,abs(gHd-d/.85/US));
      if(gHand<.08) d=smax(d,(.0030-gHand)*.85,.016);   // 触れた手の形に、氷のほうが溶けて窪む
      float pd=pedestal(u); vec2 z=sminM(d,pd,mix(.05,.15,gMelt)); float cl=mix(mix(9.,mix(5.,.7,gPed),z.y),1.0,gMelt*.92);
      { float dry=smoothstep(.62,.12,gMelt); kFr=mix(mix(1.25,1.6,fr),mix(.95,.06,gPed),z.y)*dry*(1.-hn); } kAb=mix(mix(.85,1.7,gPed*z.y),7.,hn); cl=mix(cl,.6,hn); if(z.x<gI) gInk=ink; iMin(z.x,cl,mix(.25,1.,gMelt)); kFr=0.; iMin(drops(p),.05,1.); }
    else iMin(b*.8,1.,0.); }
  if((gMask&O_FLORA)!=0&&shore<1.5){ float w=water(p,shore); vec2 z=sminM(gI,w,.055); if(z.x<gI-1e-6){ gCloud=mix(gCloud,.15,z.y); gWet=mix(gWet,1.,z.y); gAb=mix(gAb,.42,z.y); gFrost*=1.-z.y; } gI=z.x; }
  if(fI<1.){ vec2 z=sminM(gI,fI,.012); if(z.y>.5){ gCloud=2.; gWet=.5; gAb=.5; gFrost=.38; } gI=z.x; }   // 水から立ち上がる氷の花
}
// ------------------------------------------------------------ 8 光と材質（色はすべて OKLCH で定義）
#ifdef PASS_TRACE
const vec3 SUND=vec3(-.9806,.1866,.0600);                  // 朝の低い太陽（高度約10.5度）。左の窓から差す
#define SUNC (lch(.93,.080,74.)*11.)
#define AMB  (lch(.86,.045,215.)*.72)
vec3 brick(vec2 q,vec2 sz,out float v,out float seam){ q/=sz; float r=floor(q.y); q.x+=.5*mod(r,2.)+.13*sin(r*2.7); vec2 id=vec2(floor(q.x),r),f=q-id; vec2 e=min(f,1.-f)*sz; seam=smoothstep(.0,.014,min(e.x,e.y)); v=h21(id+.5); return vec3(f,0); }
// 光る氷煉瓦（原画2点に共通する、外光が透ける壁）
vec3 panelE(vec3 p,float w){
  float v,s; vec2 q=w<2.5?p.zy:p.xy; brick(q,w<2.5?vec2(.52,.27):vec2(.66,.30),v,s); float cl=vn(vec3(q*3.1,w*7.))*.10+vn(vec3(q*vec2(11.,23.),w))*.06; float a=(.80+.26*v+cl)*mix(.72,1.,s);
  if(w<1.5) return lch(.95,.045,82.)*a*4.8; if(w<2.5) return lch(.88,.065,222.)*a*2.1; if(w<3.5) return mix(lch(.86,.060,222.),lch(.95,.030,200.),smoothstep(.2,5.,p.y))*a*2.3; return lch(.92,.026,235.)*a*1.6; }
bool inWin(vec3 p,float w){ if(w<2.5) return p.y>WSILL&&p.z>ZB&&p.z<ZF&&arch2(vec2(bayZ(p.z),p.y),WW,WS0,.62)<0.; if(w<3.5) return p.y>.34&&arch2(p.xy,2.15,2.7,.55)<0.; return arch2(p.xy,2.72,3.35,.62)<0.; }
// 太陽が窓を通るか。通るなら窓までの距離と、氷煉瓦を通った色
bool sunWin(vec3 p,vec3 d,out float tm,out vec3 c){ if(uStudio>.5){ tm=4.; c=vec3(1.); return true; } tm=(-XW-.18-p.x)/d.x; vec3 q=p+d*tm; if(tm<=0.||!inWin(q,1.)) return false; float v,s; brick(q.zy,vec2(.52,.27),v,s); c=vec3(1)*(.55+.45*v)*mix(.35,1.,s); return true; }

struct Mat{ vec3 alb; float rough,f0,trans,metal; vec3 emi; vec3 sheen; };
vec3 petalCol(float ty,float r,float t,float x){
  vec3 a,b; if(ty<.5){ a=r<.4?lch(.93,.035,350.):(r<.75?lch(.78,.13,355.):lch(.84,.10,20.)); b=lch(.96,.02,95.); a=mix(b,a,smoothstep(.0,.45,t)); }
  else if(ty<1.5){ a=r<.65?lch(.66,.16,305.):lch(.88,.15,92.); a=mix(a*lch(.80,.08,300.),a,smoothstep(0.,.5,t)); a*=.86+.14*cos(x*9.); }
  else if(ty<2.5){ a=r<.5?lch(.76,.15,18.):lch(.87,.10,55.); a=mix(lch(.90,.13,95.),a,smoothstep(.02,.30,t)); a=mix(a,lch(.93,.06,60.),smoothstep(.75,1.,abs(x))*.35); }
  else if(ty<3.5){ a=lch(.965,.015,110.); a=mix(a,lch(.70,.14,140.),smoothstep(.10,0.,t)*.7); }
  else { a=r<.5?lch(.94,.09,102.):lch(.80,.12,345.); a=mix(lch(.88,.16,90.),a,smoothstep(.12,.42,t)); }
  return a; }
Mat material(int id,vec3 q,float m,vec3 p,vec3 n){
  Mat M; M.alb=lch(.95,.012,215.); M.rough=.75; M.f0=.02; M.trans=0.; M.metal=0.; M.emi=vec3(0); M.sheen=vec3(0);
  if(id==SNOW){ M.alb=mix(lch(.965,.010,220.),lch(.935,.022,205.),.5+.5*vn(p*2.1)); if(m<1.5) M.emi=lch(.84,.045,212.)*.02*smoothstep(-.5,2.,p.y); if(m>1.5){ float s=gShore; vec2 wq=p.xz*13.+1.5*vec2(vn2(p.xz*7.),vn2(p.xz*7.+5.)); vec3 wet=lch(.90,.045,196.)*(.72+.75*pow(1.-abs(vn2(wq)),7.)+.45*pow(1.-abs(vn2(wq*1.9+7.)),8.)); M.alb=mix(wet,M.alb,smoothstep(-.02,.10,s)); vec3 moss=mix(lch(.52,.10,130.),lch(.66,.13,122.),.5+.5*vn(p*vec3(31.,1.,31.))); float g=smoothstep(.035,.075,s)*smoothstep(.26,.09,s+.09*vn(p*vec3(9.,1.,9.))); M.alb=mix(M.alb,moss,g*.85); M.rough=mix(.45,.8,smoothstep(0.,.1,s)); } }
  else if(id==CARVED){ M.alb=lch(.93,.030,205.); M.rough=.30; M.f0=.03; M.trans=.25; }
  else if(id==SKIN){ M.rough=.42; M.f0=.028; }
  else if(id==NAIL){ M.alb=lch(.80,.065,20.); M.rough=.16; M.f0=.05; }
  else if(id==EYE){ M.alb=lch(.90,.012,60.); M.rough=.05; M.f0=.060; }
  else if(id==LASH){ M.alb=m>.5?lch(.57,.070,58.):lch(.22,.030,42.); M.rough=.45; M.f0=.04; }
  else if(id==HAIR){ M.alb=lch(.62,.105,58.); }
  else if(id==CLOTH){ if(m<1.5) M.alb=q.x>.5?lch(.88,.085,85.):lch(.84,.085,6.); else { float v=q.y; M.alb=mix(lch(.90,.055,10.),lch(.95,.030,75.),smoothstep(.1,.7,v)); M.alb=mix(M.alb,lch(.90,.070,135.),smoothstep(.72,1.02,v)); } M.rough=.62; M.trans=.18; M.sheen=lch(.95,.04,20.)*.25; }
  else if(id==SHEER){ float t=q.y; M.alb=mix(lch(.80,.115,5.),lch(.93,.055,15.),smoothstep(0.,.95,t)); M.alb*=.93+.07*cos(q.x*22.+t*3.); M.rough=.45; M.trans=.38; M.f0=.035; M.sheen=vec3(.12); }
  else if(id==PETAL){ if(m<9.){ M.alb=mix(lch(.80,.125,5.),lch(.95,.035,30.),smoothstep(.05,.95,q.y)); M.alb*=.95+.05*cos(q.x*14.); } else { M.alb=petalCol(floor(m-10.),q.z,q.y,q.x); float z=fract(m-10.)/.9; M.alb=mix(M.alb,lch(.92,.035,225.),.80*z*smoothstep(-.3,.7,z+.7*q.y-.35)); }   // 氷から本物へ: 縁ほど遅くまで凍っている
     M.rough=.5; M.trans=.42; M.f0=.03; }
  else if(id==LEAF){ M.alb=mix(lch(.60,.13,135.),lch(.76,.16,122.),sat(q.x)*.7+.3*q.z); M.rough=.42; M.trans=.38; M.f0=.035; }
  else if(id==STAMEN){ M.alb=lch(.84,.165,88.); M.rough=.6; M.trans=.1; }
  else if(id==GOLD){ M.alb=lch(.84,.095,82.); M.rough=.24; M.metal=1.; }
  else if(id==GEM){ M.alb=lch(.93,.040,215.); M.rough=.10; M.f0=.09; M.trans=.55; }
  else if(id==PEARL){ M.alb=lch(.93,.022,60.); M.rough=.22; M.f0=.06; }
  else if(id==FLAME){ M.emi=lch(.92,.085,75.)*16.; }
  return M; }

// 肌の下地の色（化粧込み）。q=頭部座標
vec3 skinCol(vec3 q,vec3 p,float lid){
  vec3 c=lch(.845,.054,38.); float ax=abs(q.x); vec3 a=vec3(ax,q.yz);
  c=mix(c,lch(.79,.085,28.),.55*exp(-(pow((ax-.040)/.017,2.)+pow((q.y+.031)/.013,2.)))*step(-.01,q.z));     // 頬の血色
  c=mix(c,lch(.80,.075,32.),.35*exp(-dot2((a-vec3(0,-.029,.038))/vec3(.009,.008,.012))));                     // 鼻先
  c=mix(c,lch(.80,.065,35.),.25*exp(-pow((q.y+.092)/.010,2.))*step(0.,q.z)*exp(-ax*ax/2e-4));
  c=mix(c,lch(.70,.072,54.),.50*smoothstep(-.0050,.0090,hairZone(q)));                                       // 生え際: 産毛の影で肌から髪へ移る
  c*=1.+.030*vn(p*160.)+.025*vn(p*47.);                                                                        // ごく弱いむら
  c*=1.-.055*smoothstep(.25,.70,vn(p*1150.));                                                                  // 毛穴の陰
  { float fk=exp(-(pow((ax-.022)/.030,2.)+pow((q.y+.022)/.017,2.)))*step(.0,q.z); c=mix(c,lch(.70,.080,48.),.30*fk*smoothstep(.50,.78,vn(p*vec3(690.,720.,690.)+3.))); }   // 鼻と頬の薄いそばかす
  if(q.z>0.&&q.y<-.04&&q.y>-.085){ float lm=lipMask(q); vec3 lip=mix(lch(.735,.090,20.),lch(.665,.108,18.),smoothstep(-.0005,-.0035,lm)); c=mix(c,lip,smoothstep(.0012,-.0016,lm)*.93); c=mix(c,lch(.42,.10,20.),.55*exp(-pow((q.y-mouthY(q.x))/.0008,2.))*smoothstep(.0225,.018,ax)); }
  vec3 e=a-EC; if(length(e)<.034&&e.z>-.004){ float t=lidT(ax),u=lidUp(t),l=lidLo(t),y=q.y; float in_=smoothstep(-.10,.15,t)*smoothstep(1.25,.95,t);
    c=mix(c,lch(.69,.066,28.),.50*in_*smoothstep(.0062,.0,y-u)*step(-.0006,y-u));                                                   // まぶたの影色
    c=mix(c,lch(.30,.040,38.),.82*smoothstep(.0,.35,t)*exp(-pow((y-u)/.00055,2.))*step(-.02,t)*smoothstep(1.06,1.0,t));              // まつ毛の際
    c=mix(c,lch(.75,.085,22.),.55*smoothstep(.0011,.0002,abs(y-l))*step(0.,t)*step(t,1.)); }
  return c; }
// 虹彩: 角膜で屈折した視線が奥の虹彩面に当たる点の色
vec3 irisCol(vec2 u,out float isIris){ float r=length(u)/.00640,a=atan(u.y,u.x); isIris=smoothstep(1.05,.96,r);
  float f=.5+.5*vn(vec3(cos(a)*9.,sin(a)*9.,r*1.3)),f2=.5+.5*vn(vec3(cos(a)*24.,sin(a)*24.,r*2.5+5.)),f3=.5+.5*vn(vec3(cos(a)*3.,sin(a)*3.,r*5.)); float fib=f*.55+.45*f2;
  vec3 c=mix(lch(.34,.045,185.),lch(.60,.062,160.),fib); c=mix(c,lch(.58,.070,88.),smoothstep(.66,.40,r+.22*(fib-.5))*.60); c=mix(c,lch(.72,.060,110.),smoothstep(.62,.95,fib)*.45*smoothstep(1.,.6,r));   // 春の芽の緑に、瞳のまわりだけ琥珀
  c*=mix(1.,.20,smoothstep(.72,1.0,r+.05*(f3-.5))); c*=.72+.45*f3; float pup=smoothstep(.415,.46,r+.02*(f-.5)); return mix(lch(.09,.015,60.),c,pup); }

vec3 onb(vec3 n,vec3 v){ float s=n.z<0.?-1.:1.; float a=-1./(s+n.z),b=n.x*n.y*a; return v.x*vec3(1.+s*n.x*n.x*a,s*b,-s*n.x)+v.y*vec3(b,s+n.y*n.y*a,-n.y)+v.z*n; }
vec3 cosDir(vec3 n){ vec2 u=rnd2(); float r=sqrt(u.x),a=2.*PI*u.y; return normalize(onb(n,vec3(r*cos(a),r*sin(a),sqrt(max(1.-u.x,0.))))); }
vec3 sphDir(){ vec2 u=rnd2(); float z=1.-2.*u.x,r=sqrt(max(1.-z*z,0.)),a=2.*PI*u.y; return vec3(r*cos(a),r*sin(a),z); }
vec3 gauss3(){ vec2 u=rnd2(),w=rnd2(); float r=sqrt(-2.*log(max(u.x,1e-7))),s=sqrt(-2.*log(max(w.x,1e-7))); return vec3(r*cos(2.*PI*u.y),r*sin(2.*PI*u.y),s*cos(2.*PI*w.y)); }
float ggxD(float nh,float a){ float a2=a*a,d=nh*nh*(a2-1.)+1.; return a2/(PI*d*d); }
float smithV(float nl,float nv,float a){ float a2=a*a; return .5/(nl*sqrt(nv*nv*(1.-a2)+a2)+nv*sqrt(nl*nl*(1.-a2)+a2)+1e-6); }
vec3 schlick(vec3 f0,float c){ return f0+(1.-f0)*pow(sat(1.-c),5.); }
float frD(float c,float eta){ float g2=eta*eta-1.+c*c; if(g2<0.) return 1.; float g=sqrt(g2),A=(g-c)/(g+c),B=(c*(g+c)-1.)/(c*(g-c)+1.); return .5*A*A*(1.+B*B); }
vec3 bsdfCos(Mat M,vec3 n,vec3 v,vec3 l,bool specOK){
  float nl=dot(n,l),nv=max(dot(n,v),.06); if(nl<=0.) return M.alb*M.trans*(1.-M.metal)/PI*(-nl)*.9; vec3 f0=mix(vec3(M.f0),M.alb,M.metal); vec3 h=normalize(l+v); vec3 F=schlick(f0,dot(l,h)); vec3 r=(1.-F)*(1.-M.metal)*M.alb*(1.-M.trans)/PI*nl; r+=M.sheen*pow(1.-dot(l,h),4.)*nl*.35;
  if(specOK){ float a=M.rough*M.rough; r+=F*ggxD(dot(n,h),a)*smithV(nl,nv,a)*nl; } return r; }
// 髪: 反射R・透過TT・内部反射TRT の3葉＋多重散乱の近似
float gM1(float x,float b){ return exp(-.5*x*x/(b*b))/(b*2.5066); }
vec3 hairF(vec3 col,vec3 T,vec3 v,vec3 l,float jit){
  float si=clamp(dot(l,T),-1.,1.),so=clamp(dot(v,T),-1.,1.),ci=sqrt(1.-si*si),co=sqrt(1.-so*so); float cp=dot(l-si*T,v-so*T)/max(ci*co,1e-3); float x=asin(si)+asin(so)+jit*.10;
  vec3 r=vec3(.075)*gM1(x+.12,.13)*.25*sqrt(sat(.5+.5*cp)); vec3 c1=sqrt(col); r+=c1*.85*gM1(x-.06,.16)*exp(-2.6*(1.+cp))*.42; r+=col*c1*.62*gM1(x-.18,.22)*exp(-2.0*(1.-cp))*.24; r+=col*(.46/PI)*(.62+.38*cp)*ci*.8; return r*ci; }
#endif
// ------------------------------------------------------------ 9 経路追跡の状態機械
// map() の呼び出しは1か所だけ。行進・法線・影・皮下/氷中の散乱を、画素ごとに「状態」として回す
#ifdef PASS_TRACE
layout(location=0) out vec4 o0; layout(location=1) out vec4 o1; layout(location=2) out vec4 o2;
const int MARCH=0,NRM=1,SHAD=2; const int AIR=0,ICE=1,FLESH=2;
const vec3 TE[4]=vec3[](vec3(1,-1,-1),vec3(-1,-1,1),vec3(-1,1,-1),vec3(1,1,1));
int cull(vec3 o,vec3 d,float tm){                         // 光線が触れうる物の一覧（外接球）
  int m=0; const vec4 S[9]=vec4[](vec4(0.,3.95,-2.60,1.35),vec4(-1.02,.88,-1.47,1.46),vec4(1.32,.72,-1.75,1.0),vec4(.185,1.50,-1.03,.25),vec4(.20,1.17,-1.08,.66),vec4(.16,.78,-1.10,1.05),vec4(0,0,0,0),vec4(0,0,0,0),vec4(0,0,0,0));
  const int B[6]=int[](O_CHAN,O_UNI,O_SWAN,O_HEAD,O_HAIR,O_BODY);
  for(int i=0;i<6;i++){ vec3 e=S[i].xyz-o; float b=clamp(dot(e,d),0.,tm); if(dot2(e-d*b)<S[i].w*S[i].w) m|=B[i]; }
  float y0=o.y,y1=o.y+d.y*tm; if(min(y0,y1)<.41) m|=O_FLORA; m|=O_COL|O_HALL; return m&int(uObj); }
vec3 envStudio(vec3 d){ return mix(lch(.62,.03,230.),lch(.88,.03,215.),.5+.5*d.y)*.55+lch(.95,.03,80.)*2.2*smoothstep(.80,.95,dot(d,normalize(vec3(-.75,.45,.55))))+lch(.90,.04,220.)*1.2*smoothstep(.75,.95,dot(d,normalize(vec3(.8,.3,-.5)))); }
void main(){
  vec2 fc=gl_FragCoord.xy-.5+uOfs; gRng=uint(fc.x)*1973u+uint(fc.y)*9277u+uint(uSeed)*26699u+1u; pcg(); gRng^=uint(fc.x+fc.y*uRes.x)*668265263u; pcg();
  vec3 F=normalize(uCamT-uCamP),R=normalize(cross(F,vec3(sin(uRoll),cos(uRoll),0))),U=cross(R,F); float tf=tan(uFov*PI/360.); float pix=2.*tf/uRes.y;
  vec3 sL=vec3(0),sA=vec3(0),sN=vec3(0); float sD=0.; int n=0,its=0;
  vec3 ro,rd,thr,L,A0,N0; float t,tfree,od,tau,tlen; float fd=30.; int depth,ev,med,steps; bool spec,auxd,fogd; vec3 sssA=vec3(0);
  vec3 hp,hn,hq,hT; int hid; float hm,hcl,hwet,hfr,hink=0.,hsh,hdst=0.; bool hd; int nk=0; float heps=1e-4;
  vec3 sp,sd,sC; float st,sm,sfree; int smask,mask=0,after=0;  vec3 nro,nrd,nth; int nmed; bool nspec; float nfree; bool ndone=false;
  int state=MARCH; bool start=true; const float FAR=30.;
  for(int it=0;it<6000;it++){
    if(start){ if(n>=uSpp) break;
      vec2 j=rnd2(); j=.5+.95*sign(j-.5)*(1.-sqrt(max(1.-abs(2.*j-1.),0.))); vec2 u=((fc+j)*2.-uRes)/uRes.y*tf; vec3 d=F+u.x*R+u.y*U; vec2 l=rnd2(); float r=sqrt(l.x)*uAper; vec3 of=(R*cos(2.*PI*l.y)+U*sin(2.*PI*l.y))*r;
      ro=uCamP+of; rd=normalize(uCamP+d*uFocus-ro); t=0.; tfree=0.; thr=vec3(1); L=vec3(0); depth=0; ev=0; med=AIR; steps=0; spec=true; auxd=false; fogd=false; A0=vec3(.5); N0=vec3(0); tlen=0.; mask=cull(ro,rd,FAR); state=MARCH; start=false; tau=1e9; od=0.; }
    its++;
    vec3 p=state==MARCH?ro+rd*t:(state==SHAD?sp+sd*st:hp+TE[nk]*heps);
    gMask=state==SHAD?smask:mask; gSkinOnly=(med==FLESH&&state!=SHAD); if(state==NRM) gMask=hd?(mask&(O_UNI|O_SWAN|O_CHAN|O_COL|O_FLORA|O_HALL)):mask;
    map(p);
    bool shade=false,finish=false;
    if(state==MARCH){
      steps++; float dO=gO,dI=gI; 
      if(med==FLESH){ float d=max(-dO,0.),stp=max(d,2e-5); 
        if(tau<stp){ t+=tau; ro=ro+rd*t; t=0.; rd=sphDir(); tfree=0.; thr*=sssA; ev++; tau=-log(max(rnd(),1e-6))*.00060; if(ev>90||max(thr.x,max(thr.y,thr.z))<.02) finish=true; }
        else { t+=stp; tau-=stp; if(t<tfree){ if(dO>-3e-5) t+=6e-5; } else if(dO>-1.5e-5){ hp=ro+rd*t; hd=false; hid=SKIN; hq=gQ; hm=gM; hT=vec3(0); nk=0; hn=vec3(0); heps=1.6e-4; state=NRM; gSkinOnly=false; } }
      } else {
        float e=depth==0&&ev==0?clamp(t*pix*.35,2.5e-5,2e-3):clamp((tlen+t)*2.2e-4,1.2e-4,1.5e-3); float d; bool ins=med==ICE; float dd=ins?-dI:dI; d=min(dO,dd); if(dO<=dd&&gId==LASH) e=min(e,1.2e-4);        // 遠目でも、まつ毛と眉を太らせない
        if(t<tfree){ t+=max(abs(d),1.5e-4); }
        else if(d<e||steps>420){
          hp=ro+rd*t; hd=dd<dO; hid=gId; hq=gQ; hm=gM; hT=gT; hcl=gCloud; hwet=gWet; hfr=gFrost; hink=gInk; hsh=gShore; hdst=dO; nk=0; hn=vec3(0);
          heps=hid==HAIR&&!hd?4e-5:(hid==SKIN||hid==EYE||hid==LASH||hid==NAIL?1.3e-4:clamp((tlen+t)*pix*.7,1.5e-4,1.5e-3)); if(depth>0) heps=max(heps,2e-4); state=NRM;
          if(ins){ vec3 ab=vec3(1.75,.42,.26); thr*=exp(-ab*0.); }
        } else { float stp=max(d*.93,4e-5); if(ins){ stp=min(stp,gStep); float ss=gCloud*.58;               // 前方へ偏る散乱を、同じ広がりになる等方散乱に置き換える（回数が減る）
          float w=ss*stp; if(od+w>tau){ stp=max((tau-od)/ss,0.); t+=stp; tlen+=0.; thr*=exp(-lch(.0,.0,0.)-vec3(2.9,.62,.36)*gAb*mix(1.,.45,gWet)*stp); hp=ro+rd*t; hid=-1; hn=rd; shade=true; } else { od+=w; t+=stp; thr*=exp(-vec3(2.9,.62,.36)*gAb*mix(1.,.45,gWet)*stp); } } else t+=stp; }
        if(!shade&&state==MARCH&&t>FAR){ if(uStudio>.5){ vec3 c=thr*envStudio(rd); L+=depth==0?c:min(c,vec3(8)); } else L+=thr*AMB; if(!auxd){ A0=vec3(.7); N0=vec3(0); auxd=true; } finish=true; }
        if(uMode==4&&state==NRM){ L=vec3(float(its)/300.); finish=true; }
        // 朝日の光条: カメラからの最初の区間で1点だけ霧の散乱を拾う
        if(state==NRM&&!fogd&&uStudio<.5){ fogd=true; if(med==AIR){ float tl=min(t,9.),tt=rnd()*tl; vec3 q=ro+rd*tt; float tm; vec3 c; float sg=.018; L+=thr*AMB*(1.-exp(-t*sg))*.30; float tr=exp(-t*sg); vec3 ds=normalize(SUND+.010*gauss3()); if(sunWin(q,ds,tm,c)){ float cs=dot(rd,ds),g=.35; float ph=(1.-g*g)/(4.*PI*pow(1.+g*g-2.*g*cs,1.5)); sp=q; sd=ds; st=.01; sm=tm; sfree=0.; sC=thr*SUNC*c*ph*sg*tl*2.6; smask=cull(sp,sd,sm); state=SHAD; after=NRM; } thr*=tr; } }
      }
    } else if(state==NRM){
      hn+=TE[nk]*(hd?gI:gO); nk++; if(nk==4){ hn=normalize(hn+1e-12); shade=true; }
    } else {                                              // 影: 氷と水は薄く色づけて通す
      float d=min(gO,abs(gI)); float e=2.2e-4;
      if(st<sfree){ st+=max(abs(d),2e-4); }
      else if(gO<e&&gId==HAIR){ sC*=vec3(.60,.47,.33); st+=max(uStrand*.9,6e-4); }         // 明るい髪は光を透かす: 1本ごとに色づきながら弱まる
      else if(gO<e&&!(gId==PANEL)){ sC=vec3(0); st=1e9; }
      else { float stp=max(d*.95,gI<0.?.0022:6e-4); stp=max(stp,st*2e-4); if(gId==PANEL&&gO<.02) stp=max(stp,.03); if(gI<0.) sC*=exp(-(vec3(1.55,.40,.24)*.8*gAb+min(gCloud,6.)*.16)*stp)*(abs(gI)<.004?.985:1.); st+=stp; }
      if(st>=sm||max(sC.x,max(sC.y,sC.z))<1e-3){ L+=ev==0&&depth==0?min(sC,vec3(60)):min(sC,vec3(5)); state=after; if(after==MARCH){ if(ndone) finish=true; else { ro=nro; rd=nrd; thr=nth; med=nmed; spec=nspec; tfree=nfree; tlen+=t; t=0.; steps=0; mask=cull(ro,rd,FAR); od=0.; tau=med==ICE?-log(max(rnd(),1e-6)):(med==FLESH?-log(max(rnd(),1e-6))*.00060:1e9); } } }
    }
    if(shade){ if(!auxd) fd=t; float lift=3e-4+1.25*clamp((tlen+t)*2.2e-4,1.2e-4,1.5e-3);     // 次の光線は、当たり判定の幅より必ず外から出す（狭いと自分の面に当たり直してまだらに暗くなる）
      bool nee=false; float hj_=h11(hm*91.7+3.); Mat M; vec3 v=-rd,n=hn; vec3 np=hp; int mode=0; nmed=med; ndone=false; nfree=0.; nspec=false; nth=thr; vec3 neeT=thr; float neeO=1.; vec3 albA=vec3(.9);
      if(hid==-1){                                        // 氷の中の散乱（内側から光る理由）
        nee=true; mode=2; nrd=sphDir(); nro=hp; ev++; spec=false; if(ev>24){ ndone=true; L+=thr*AMB; } 
      } else if(med==FLESH){                              // 皮膚から出る
        med=AIR; nmed=AIR; mode=1; M.alb=vec3(1); M.rough=1.; M.f0=0.; M.trans=0.; M.metal=0.; M.sheen=vec3(0); M.emi=vec3(0); nee=true; neeT=thr; nrd=cosDir(n); nro=hp+n*lift; nth=thr*vec3(1.20,.98,.84); depth++; ev++;   // 氷の広間の照り返しは青い。肌の陰が灰色に沈まないよう、間接光だけ温める（演出）
      } else if(hd){                                      // 氷・水の境界
        bool ins=med==ICE; vec3 nn=ins?-n:n; if(dot(nn,rd)>0.) nn=normalize(nn-1.02*dot(nn,rd)*rd); 
        if(!auxd){ auxd=true; A0=mix(mix(lch(.80,.06,210.),lch(.94,.03,205.),sat(hfr)),lch(.50,.075,228.),.8*hink); N0=n; }
        if(uMode>0&&hwet<9.){ L=uMode==1?vec3(max(dot(n,normalize(vec3(-.75,.55,.55))),0.)*.80+.18*max(dot(n,normalize(vec3(.8,.2,.4))),0.)+.10+.05*n.y)*mix(vec3(.75,.80,.85),vec3(.95,.97,1.),hfr):(uMode==2?vec3(hcl*.1,hwet,hfr):n*.5+.5); ndone=true; }
        else {
        float fro=ins?0.:max(min(hfr*.60+.05*(1.-hwet),.94),.85*hink); 
        if(rnd()<fro){ mode=1; M.alb=mix(lch(.925,.018,215.),lch(.46,.075,230.),.85*hink); M.rough=.55; M.f0=.02; M.trans=.14; M.metal=0.; M.sheen=vec3(0); M.emi=vec3(0); nee=true; depth++; ev++; bool tr=rnd()<M.trans; nrd=cosDir(tr?-n:n); nro=hp+(tr?-n:n)*(lift+2e-4); nmed=tr?ICE:AIR; nth=thr*M.alb; neeO=1.; }
        else { float rg=mix(.055,.004,hwet); vec3 mn=normalize(nn+rg*gauss3()+(1.-hwet)*.030*vec3(vn(hp*40.),vn(hp*40.+9.),vn(hp*40.+19.))); if(dot(mn,rd)>-1e-3) mn=nn; float eta=ins?1./1.31:1.31; float Fr=frD(-dot(mn,rd),eta); 
          if(rnd()<Fr){ nrd=reflect(rd,mn); if(dot(nrd,nn)<0.) nrd=reflect(nrd,nn); nro=hp+nn*(lift+1e-4); } else { nrd=refract(rd,mn,1./eta); if(dot(nrd,nn)>0.) nrd=reflect(nrd,nn); nro=hp-nn*(lift+1e-4); nmed=ins?AIR:ICE; } nrd=normalize(nrd); if(!ins&&depth==0&&ev<3&&med==AIR){ nee=true; mode=4; } nspec=spec; ev++; if(ev>22){ ndone=true; L+=nth*AMB; } } }
      } else if(hid==PANEL){ if(!auxd){ auxd=true; A0=vec3(.9); N0=n; } if(inWin(hp,hm)){ vec3 e=panelE(hp,hm); if(depth==0&&ev==0||spec){ vec3 c=thr*e; if(hm<1.5&&dot(rd,SUND)>.9990) c+=thr*SUNC*28.; L+=ev==0?c:min(c,vec3(9)); } } ndone=true; }
      else {
        gShore=hsh; M=material(hid,hq,hm,hp,n); float spL=1.; vec3 nG=n; if(dot(n,v)<0.){ n=normalize(n+1.02*(-dot(n,v))*v); }
        bool walk=false; vec3 sc=vec3(0);
        if(hid==SKIN){ sc=skinCol(hq,hp,hm); float lip=hq.z>0.&&hq.y<-.04&&hq.y>-.085?smoothstep(.0006,-.0006,lipMask(hq)):0.; float tz=hq.z>0.?exp(-pow(hq.x/.016,2.))*smoothstep(-.050,.0,hq.y):0.; M.rough=mix(mix(.46,.37,tz),.27,lip); M.rough+=.05*vn(hp*420.); M.alb=sc; vec3 g=vec3(vn(hp*1150.),vn(hp*1150.+7.),vn(hp*1150.+13.)); n=normalize(n+g*.085*(1.-lip*.6)); M.f0=mix(.034,.040,lip); walk=true; }
        else if(hid==EYE){ vec3 e=hq-vec3(hq.x<0.?-EC.x:EC.x,EC.yz),g=normalize(GAZE); float cg=dot(normalize(e),g); vec3 a=abs(hq)-EC; 
          if(cg>.86){ vec3 vh=(vec3(dot(rd,BL),rd.y,dot(rd,BF)))*headM(); vec3 nh=(vec3(dot(n,BL),n.y,dot(n,BF)))*headM(); vec3 r=refract(vh,nh,1./1.336); float zI=.01160; float k=(zI-dot(e,g))/min(dot(r,g),-1e-3); vec3 q=e+r*max(k,0.); vec3 X=normalize(cross(vec3(0,1,0),g)),Y=cross(g,X); vec2 u=vec2(dot(q,X),dot(q,Y)); float ir; vec3 ic=irisCol(u,ir); vec3 scl=lch(.90,.012,60.); M.alb=mix(scl,ic,ir); vec3 ng=normalize(g*1.-(X*u.x+Y*u.y)/.0063*.42*ir); neeO=ir; hT=fromBodyV(fromHeadV(ng)); }
          else { float vein=smoothstep(.80,.98,1.-abs(vn(vec3(hq.xy*vec2(420.,900.),2.)))); M.alb=mix(lch(.885,.016,60.),lch(.80,.055,28.),.10*vein+.40*smoothstep(.0095,.0135,abs(e.x))); M.alb=mix(M.alb,lch(.72,.085,24.),smoothstep(-.0098,-.0112,e.x*sign(hq.x))); neeO=0.; }
          M.trans=0.; }
        if(!auxd){ auxd=true; A0=hid==SKIN?sc:M.alb; N0=n; if(hid==HAIR) A0=M.alb; }
        if(uMode>0){ if(uMode==1){ float a=max(dot(n,normalize(vec3(-.75,.55,.55))),0.)*.85+.20*max(dot(n,normalize(vec3(.8,.2,.4))),0.)+.10+.05*n.y; L=vec3(a)*mix(vec3(.75),A0,.0); if(hid==HAIR) L=A0*(.15+1.1*sqrt(max(1.-pow(dot(hT,normalize(vec3(-.6,.6,.8))),2.),0.))*a); if(hid==LASH) L=vec3(.03); if(hid==EYE) L=M.alb; } else L=uMode==2?A0:n*.5+.5; ndone=true; }
        else {
          L+=thr*M.emi*(hid==SNOW||spec?1.:0.);
          if(hid==HAIR){ mode=3; nee=true; vec3 T=normalize(hT); float hj=fract(hm); M.alb=mix(lch(.70,.074,58.),lch(.77,.078,68.),h11(floor(hm)*7.7))*(.62+.72*hj)*(floor(hm)>49.?.84:1.);
            if(length(hq-vec3(0,.02,-.03))<.14&&floor(hm)<49.) M.alb=mix(M.alb,lch(.86,.062,56.),.72*smoothstep(.013,-.001,hairZone(hq))*smoothstep(-.080,-.050,hq.y)*smoothstep(.93,.75,abs(hT.y)));   // 生え際の産毛は細く明るい
            if(depth==0) A0=M.alb; hT=T; nrd=sphDir(); nth=thr*min(hairF(M.alb,T,v,nrd,0.)*4.*PI,vec3(1.1)); nro=hp; nfree=7e-4; depth++; ev++; }
          else { mode=1; nee=true; depth++; ev++; float nv=max(dot(n,v),.001); vec3 f0=mix(vec3(M.f0),M.alb,M.metal); vec3 Fv=schlick(f0,nv); float pf=clamp(max(Fv.x,max(Fv.y,Fv.z)),.04,1.); if(M.metal>.5) pf=1.; if(hid==SNOW) pf=.02;
            if(rnd()<pf){ float a=M.rough*M.rough; vec2 u=rnd2(); float c=sqrt((1.-u.x)/(1.+(a*a-1.)*u.x)),s=sqrt(max(1.-c*c,0.)); vec3 h=onb(n,vec3(s*cos(2.*PI*u.y),s*sin(2.*PI*u.y),c)); nrd=reflect(rd,h); if(dot(nrd,nG)<=0.) nrd=reflect(nrd,nG); nth=thr*schlick(f0,max(dot(v,h),0.))/pf*(hid==SNOW?.0:1.); nro=hp+nG*lift; nspec=M.rough<.25; }
            else { nth=thr*(1.-Fv)/(1.-pf); if(walk&&depth<=2&&uStrand<.0012){ nmed=FLESH; nrd=cosDir(-nG); nro=hp-nG*(max(hdst,0.)/.85+5e-5); nfree=3.5e-4; sssA=1.-exp(-5.09406*sc+2.61188*sc*sc-4.31805*sc*sc*sc); M.alb=vec3(0); }
              else { bool tr=rnd()<M.trans; nrd=cosDir(tr?-n:n); if(hid==EYE&&neeO>0.) nrd=cosDir(hT); nro=hp+(tr?-nG:nG)*lift; nfree=tr?(hid==CLOTH?.006:.0022):0.; nth*=M.alb; } } }
        }
      }
      // 光源の標本: 太陽と窓12面から、寄与の見積もりに比例して一つ選ぶ
      sC=vec3(0); sm=0.;
      if(nee&&!ndone){ float tm; vec3 wc; vec3 ds=normalize(SUND+(uStudio>.5?.10:.012)*gauss3()); bool sv=sunWin(hp,ds,tm,wc); if(sv&&mode==1&&dot(n,ds)<0.&&M.trans<=0.&&neeO<=0.) sv=false; float ps=sv?(uStudio>.5||mode==4?1.:.55):0.; vec3 ld; float pk=1.; vec3 Le; bool ok=false;
        if(rnd()<ps){ ld=ds; Le=SUNC*wc*(uStudio>.5?.30:1.)/ps; sm=tm; ok=true; }
        else if(uStudio<.5&&mode!=4){ float w[12]; float W=0.; for(int k=0;k<12;k++){ vec3 c; float a; if(k<10){ float z=Z0+BAY*(float(k%5)-2.); c=vec3(k<5?-XW:XW,1.9,z); a=(k<5?22.:5.); } else { c=k==10?vec3(0,2.4,ZB):vec3(0,2.4,ZF); a=k==10?36.:28.; } vec3 e=c-hp; float d2=dot(e,e)+1.5; float cl=k<10?abs(e.x):abs(e.z); float cs=1.; if(mode==1){ float x=dot(n,e)/sqrt(d2); cs=max(x,M.trans*-x)+.12; } w[k]=a*cl*cs/(d2*sqrt(d2)); W+=w[k]; }
          float x=rnd()*W; int k=0; for(int i=0;i<11;i++){ if(x>w[i]){ x-=w[i]; k=i+1; } else break; } pk=w[k]/W; vec2 u=rnd2(); vec3 q; float ar,wh; if(k<10){ float z=Z0+BAY*(float(k%5)-2.); q=vec3(k<5?-(XW+.16):(XW+.16),mix(WSILL,3.95,u.x),z+(u.y*2.-1.)*WW); ar=(3.95-WSILL)*2.*WW; wh=k<5?1.:2.; } else { q=vec3((u.y*2.-1.)*(k==10?2.15:2.72),u.x*(k==10?4.7:6.),k==10?ZB-.08:ZF-.03); ar=k==10?4.3*4.7:5.44*6.; wh=k==10?3.:4.; }
          if(inWin(q,wh)){ vec3 e=q-hp; float d2=dot(e,e),dl=sqrt(d2); ld=e/dl; float cl=k<10?abs(ld.x):abs(ld.z); Le=panelE(q,wh)*cl*ar/(max(d2,.4)*pk*(1.-ps)); sm=dl-.02; ok=true; } }
        if(ok){ vec3 f; if(mode==2) f=vec3(1./(4.*PI)); else if(mode==4){ vec3 h=normalize(ld+v); float nl=dot(n,ld),nv=max(dot(n,v),.05),a=mix(.075,.030,hwet); f=nl>0.?vec3(frD(dot(ld,h),1.31)*ggxD(dot(n,h),a)*smithV(nl,nv,a)*nl*(1.-min(hfr*.6,.9))):vec3(0); }   // 濡れた面にのる朝日のきらめき
          else if(mode==3) f=hairF(M.alb,hT,v,ld,hj_-.5); else if(hid==EYE&&!hd){ f=bsdfCos(M,n,v,ld,false); f=mix(f,M.alb/PI*max(dot(hT,ld),0.)*1.5,neeO); vec3 h=normalize(ld+v); float nl=dot(n,ld); if(nl>0.) f+=.13*ggxD(dot(n,h),.066)*smithV(nl,max(dot(n,v),.05),.066)*nl; } else f=bsdfCos(M,n,v,ld,M.rough>=.25);
          sC=neeT*f*Le; sp=hp; if(mode==1) sp+=(dot(n,ld)>0.?n:-n)*4e-4; sd=ld; st=0.; sfree=mode==3?7e-4:(mode==1&&dot(n,ld)<0.?(hid==CLOTH?.006:.0022):0.); } }
      if(!ndone){ if(depth>=(uStudio>.5?4:5)){ ndone=true; L+=nth*AMB*.8; } float q=max(nth.x,max(nth.y,nth.z)); if(ev>5&&nmed!=FLESH){ float pr=clamp(q*1.1,.08,1.); if(rnd()>pr) ndone=true; else nth/=pr; } if(q<1e-3) ndone=true; }
      if(max(sC.x,max(sC.y,sC.z))>1e-4){ smask=cull(sp,sd,sm); state=SHAD; after=MARCH; }
      else if(ndone) finish=true;
      else { state=MARCH; ro=nro; rd=nrd; thr=nth; med=nmed; spec=nspec; tfree=nfree; tlen+=t; t=0.; steps=0; od=0.; mask=cull(ro,rd,FAR); tau=med==ICE?-log(max(rnd(),1e-6)):(med==FLESH?-log(max(rnd(),1e-6))*.00060:1e9); }
    }
    if(finish){ if(any(isnan(L))||any(isinf(L))) L=vec3(0); sL+=min(L,vec3(40)); sA+=A0; sN+=N0; sD+=min(fd,30.); fd=30.; n++; start=true; }
  }
  o0=vec4(sL,float(max(n,1))); o1=vec4(sA,sD); o2=vec4(sN,0.);
}
#endif
// ------------------------------------------------------------ 10 後処理
#ifdef PASS_RAW
uniform sampler2D tCol; layout(location=0) out vec4 o; void main(){ o=vec4(pow(max(texelFetch(tCol,ivec2(gl_FragCoord.xy),0).rgb,0.),vec3(1./2.2)),1); }
#endif
#ifdef PASS_DENOISE
// à-trous 型の双方向フィルタ。下地色・法線・奥行きの近い画素だけを混ぜる（下地色で割ってから平滑化）
uniform sampler2D tCol,tAlb,tNrm,tRaw; layout(location=0) out vec4 o;
float lum(vec3 c){ return dot(c,vec3(.25,.6,.15)); }
void main(){ ivec2 c=ivec2(gl_FragCoord.xy),S=textureSize(tCol,0); vec4 a=texelFetch(tAlb,c,0); vec3 n=texelFetch(tNrm,c,0).xyz; vec3 cc=texelFetch(tCol,c,0).rgb; float spp=max(texelFetch(tRaw,c,0).a,1.); vec3 ac=a.rgb+.03;
  float m=0.,m2=0.,mx=0.; for(int y=-2;y<=2;y++) for(int x=-2;x<=2;x++){ if(x==0&&y==0) continue; float l=log(1.+4.*lum(texelFetch(tCol,clamp(c+ivec2(x,y),ivec2(0),S-1),0).rgb/(texelFetch(tAlb,clamp(c+ivec2(x,y),ivec2(0),S-1),0).rgb+.03))); m+=l; m2+=l*l; if(max(abs(x),abs(y))<2) mx=max(mx,l); } m/=24.; float sd=sqrt(max(m2/24.-m*m,0.));
  float l0=log(1.+4.*lum(cc/ac)); float lim=max(m+2.2*sd,min(mx,m+4.*sd)); if(uStep==1&&l0>lim){ cc*=(exp(lim)-1.)/(exp(l0)-1.); l0=lim; }          // 孤立した輝点を周囲並みに抑える
  float q0=clamp((log2(spp)-3.)/5.,0.,1.); float sg=mix(3.0,1.3,q0)*sd/float(uStep==1?1:(uStep==2?1.5:2.2))+.05/sqrt(spp)+.004; float wn=mix(5.,14.,q0),wa=mix(120.,400.,q0);
  vec3 s=vec3(0),s2=vec3(0); float w=0.,w2=0.;
  for(int y=-2;y<=2;y++) for(int x=-2;x<=2;x++){ ivec2 q=clamp(c+ivec2(x,y)*uStep,ivec2(0),S-1); vec4 b=texelFetch(tAlb,q,0); vec3 m_=texelFetch(tNrm,q,0).xyz; vec3 k=(x==0&&y==0?cc:texelFetch(tCol,q,0).rgb)/(b.rgb+.03); vec3 da=b.rgb-a.rgb,dn=m_-n; float dz=abs(b.a-a.a)/(a.a*.02+.004); float lk=min(log(1.+4.*lum(k)),lim+sd); float dl=(lk-l0)/sg;
    vec3 kk=k*(exp(lk)-1.)/max(4.*lum(k),1e-5); float g=exp(-.5*float(x*x+y*y)/1.8-dot(da,da)*wa-dot(dn,dn)*wn-dz*dz*.25-dl*dl*.5); s+=g*kk; w+=g;
    g=exp(-.5*float(x*x+y*y)/.8-dot(da,da)*wa*.10-dot(dn,dn)*wn*.10-dl*dl*.18); s2+=g*kk; w2+=g; }
  if(uStep==1){ float t=smoothstep(1.4,3.2,w); s=mix(s2/w2,s/w,t); w=1.; }                                             // 輪郭の画素は似た仲間が居ないので、ゆるい基準で隣とならす
  o=vec4(s/w*ac,1); }
#endif
#ifdef PASS_FINAL
uniform sampler2D tCol; layout(location=0) out vec4 o;
vec3 aces(vec3 c){ c=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777)*c; c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081); return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.); }
void main(){ vec2 S=vec2(textureSize(tCol,0)); vec2 uv=gl_FragCoord.xy/S; vec3 c=texelFetch(tCol,ivec2(gl_FragCoord.xy),0).rgb;
  vec3 b=vec3(0); float w=0.; for(int i=1;i<96;i++){ float r=pow(float(i)/96.,1.6)*.075*uRes.y,a=float(i)*2.39996; float g=1./(1.+r*r/(uRes.y*uRes.y*1.5e-4)); vec2 q=(gl_FragCoord.xy+r*vec2(cos(a),sin(a)))/S; b+=g*min(textureLod(tCol,q,0.).rgb,vec3(14.)); w+=g; }
  c=mix(c,b/w,.075); c*=uExp*.92; { float l=dot(c,vec3(.25,.6,.15))+1e-5; c=max(mix(vec3(l),c,1.18),0.); c*=pow(l/.50,.27); } vec2 v=(gl_FragCoord.xy+uOfs)/uRes-.5; c*=1.-.35*dot(v,v); c=aces(c); c=max(c,lch(.13,.03,265.)*.55); c=min(c,lch(.992,.008,90.)); o=vec4(mix(c*12.92,1.055*pow(max(c,1e-5),vec3(1./2.4))-.055,step(.0031308,c)),1); }
#endif
