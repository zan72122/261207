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
  for(int j=1;j<2;j++){ float m=j==0?1.:-1.; vec3 a=vec3(q.x*m,q.yz); float e=float(j)*.004,k0=j==0?.0060:0.,kr=j==0?.52:1.; if(j==1) for(int k=0;k<1;k++){} float d0=gH.d; gRoot=.10;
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
