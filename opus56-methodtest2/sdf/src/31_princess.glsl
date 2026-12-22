// ---- 身体の置き方（世界→身体→頭） ----
const vec3 BO=vec3(.20,1.50,-1.05);                       // 両目の中点の世界座標
const vec3 BF=vec3(-.766,0,.643),BL=vec3(.643,0,.766);     // 前・左
vec3 toBody(vec3 p){ p-=BO; return vec3(dot(p,BL),p.y,dot(p,BF)); }
vec3 fromBodyV(vec3 v){ return v.x*BL+vec3(0,v.y,0)+v.z*BF; }
const vec3 NP=vec3(0,-.075,-.068);                         // 首の付け根（頭の回転中心）
// 頭の向き: 触れている手の方へ少し振り、うなずき、かしげる
const float HY=-.16,HX=.05,HZ=.07;
mat3 headM(){ float a=HY,b=HX,c=HZ; mat3 Y=mat3(cos(a),0,-sin(a),0,1,0,sin(a),0,cos(a)),X=mat3(1,0,0,0,cos(b),sin(b),0,-sin(b),cos(b)),Z=mat3(cos(c),sin(c),0,-sin(c),cos(c),0,0,0,1); return Y*X*Z; }
vec3 toHead(vec3 b){ return (b-NP)*headM()+NP; }           // v*M = transpose(M)*v
vec3 fromHeadV(vec3 v){ return headM()*v; }

const int SNOW=1,PANEL=2,SKIN=3,EYE=4,LASH=5,HAIR=6,CLOTH=7,PETAL=8,LEAF=9,GOLD=10,FLAME=11,GEM=12,STAMEN=13,SHEER=14,PEARL=15,NAIL=16,CARVED=17;
const vec3 EC=vec3(.0268,.0002,-.0014); const float ER=.0140;  // 眼球の中心と半径
const vec3 GAZE=vec3(-.20,-.045,1.);                           // 視線（頭部座標、正規化前）

// まぶたの縁: 眼球を中心とする角度座標（a=方位 b=仰角）。t: 0=目頭 1=目尻
const float LA0=-1.10,LA1=1.02;
float lidUp(float t){ t=sat(t); return mix(-.055,.075,t)+.465*pow(max(4.*t*(1.-t),0.),.62)*(1.+.20*(.46-t)); }
float lidLo(float t){ t=sat(t); return mix(-.055,.075,t)-.375*pow(max(4.*t*(1.-t),0.),.72)*(1.+.35*(t-.5)); }
float crease(float t){ t=sat(t); return lidUp(t)+mix(.10,.235,smoothstep(0.,.45,t))-.05*smoothstep(.75,1.,t); }

float mouthY(float x){ float a=abs(x); return -.0612+.0011*exp(-a*a/3.2e-5)*-1.+.0030*smoothstep(.006,.021,a); }
// 唇の赤い部分（正面投影の2D、負が内側）
float lipMask(vec3 q){ float a=abs(q.x); float w=sat(1.-a/.0222); float up=-.0612+.0030*smoothstep(.006,.021,a)+(.0104*pow(w,.75))+.0012*exp(-pow((a-.0045)/.0030,2.))-.0016*exp(-pow(a/.0022,2.));
  float lo=-.0612+.0030*smoothstep(.006,.021,a)-.0118*pow(w,.62); return max(q.y-up,lo-q.y); }

float gLid;   // まぶた縁からの距離（化粧の色分けに使う）
float skinHead(vec3 q){
  float s=q.x<0.?-1.:1.; vec3 a=vec3(abs(q.x),q.yz);
  float d=fitHead(q); gLid=1.;
  if(d>.02) return d;
  // 唇: 上唇は中央と左右の3つ、下唇は左右2つのふくらみを smooth-min で重ねる
  if(q.z>0.&&q.y<-.035&&q.y>-.085){
    vec3 m=a-vec3(0,-.0612,0);
    float L=ell(m-vec3(.0,.0052,.0238),vec3(.0068,.0050,.0060)); L=smin(L,ell(m-vec3(.0085,.0044,.0215),vec3(.0105,.0044,.0062)),.004);
    L=smin(L,ell(m-vec3(.0052,-.0056,.0212),vec3(.0120,.0056,.0066)),.0006);
    d=smin(d,L,.0045);
    float my=q.y-mouthY(q.x); float fade=smoothstep(.0235,.0195,a.x);
    d+=.0030*fade*exp(-pow(my/.00085,2.));                                  // 口の線
    d+=.0011*exp(-(pow((a.x-.0222)/.0026,2.)+pow((q.y+.0578)/.0026,2.)));   // 口角のくぼみ
    d+=.0007*exp(-(pow(a.x/.0026,2.)+pow((q.y+.0455)/.0045,2.)));           // 人中
    float lm=lipMask(q); d-=.00035*smoothstep(.0008,-.0008,lm);              // 唇の縁の立ち上がり
    d+=.00010*sin(q.x*5200.+2.*sin(q.x*900.))*smoothstep(0.,-.003,lm);       // 縦じわ
  }
  // 鼻孔と小鼻の溝
  if(q.z>.012&&q.y<-.02&&q.y>-.045){
    vec3 n=a-vec3(.0056,-.0372,.0290); n.xy=n.xy*rot2(-.5); d=smax(d,-ell(n,vec3(.0036,.0022,.0052)),.0022);
  }
  // 目: 眼球を包むまぶた → 開口を引き算 → 二重の溝
  vec3 e=a-EC; float r=length(e);
  if(r<.030&&e.z>-.006){
    float az=atan(e.x,e.z),b=asin(clamp(e.y/max(r,1e-5),-1.,1.)),t=(az-LA0)/(LA1-LA0);
    float shell=r-(ER+.0017);
    d=smin(d,shell,.0050);
    float u=lidUp(t),l=lidLo(t),c=crease(t); float on=smoothstep(-.10,.12,t)*smoothstep(1.16,.93,t);
    d+=on*(.00105*exp(-pow((b-c)/.036,2.)) -.00045*exp(-pow((b-c-.085)/.07,2.)) -.00035*exp(-pow((b-(u+c)*.5)/.07,2.)));
    d-=.0006*smoothstep(0.,.3,t)*smoothstep(1.,.7,t)*exp(-pow((b-(l-.20))/.085,2.));   // 涙袋
    float o=min(u-b,b-l)*r; float ends=min(t,1.-t)*(LA1-LA0)*r; o=min(o,ends+.0012);    // 開口（内側が正）
    gLid=-o; d=smax(d,o,.0009);
    d=max(d,-(r-ER+.0006));
  }
  return d;
}
// 眼球: 白目＋角膜のふくらみ。虹彩と瞳は材質側で屈折させて奥に描く
float eyeball(vec3 q){ vec3 a=vec3(abs(q.x),q.yz)-EC; if(length(a)>.03) return length(a)-ER;
  vec3 e=q-vec3(q.x<0.?-EC.x:EC.x,EC.yz); vec3 g=normalize(GAZE); float d=length(e)-ER+.0002; d=smin(d,length(e-g*.0060)-.0088,.0012);
  return smin(d,ell(a-vec3(-.0122,-.0012,.0068),vec3(.0022,.0018,.0022)),.0012); }          // 涙丘

// まつ毛: 縁の媒介変数 t を等間隔に区切り、近い数本だけを曲線として評価する（領域反復）
float lashes(vec3 q){
  vec3 a=vec3(abs(q.x),q.yz),e=a-EC; float r=length(e); if(r>.034) return r-.027; if(e.z<-.004) return .004;
  float d=.004; float az=atan(e.x,e.z);
  const float NU=54.,NL=40.;
  { float t=(az-LA0)/(LA1-LA0); float bi=(t*.90-.02*0.)*NU;
    for(int k=-3;k<=3;k++){ float i=floor(bi)+float(k); if(i<3.||i>NU-1.) continue; float h=h11(i*1.7+3.),h2=h11(i*3.1+9.); float ti=(i+.35*(h-.5))/NU; ti=ti/.90*.90; float A=mix(LA0,LA1,ti);
      float B=lidUp(ti)+.012; vec3 N=vec3(sin(A)*cos(B),sin(B),cos(A)*cos(B)); vec3 R=N*(ER+.0012);
      float L=mix(.0052,.0096,smoothstep(.0,.72,ti))*(1.-.30*smoothstep(.93,1.,ti))*(.80+.28*h2);
      vec3 fan=vec3(1,0,0)*((ti-.36)*1.05+.16*(h-.5)); vec3 out_=normalize(N*vec3(.8,.0,1.)+fan*.9+vec3(0,-.10,0));
      vec3 P1=R+out_*L*.55+vec3(0,-.0003,0), P2=R+out_*L*.92+vec3(0,L*(.50+.12*h),0);
      vec2 z=bez(e,R,P1,P2); d=min(d,z.x-mix(.000105,.000018,z.y*z.y)); } }
  { float t=(az-LA0)/(LA1-LA0); float bi=t*NL;
    for(int k=-1;k<=1;k++){ float i=floor(bi)+float(k); if(i<6.||i>NL-2.) continue; float h=h11(i*2.3+31.),h2=h11(i*4.7+1.); float ti=(i+.5*(h-.5))/NL,A=mix(LA0,LA1,ti);
      float B=lidLo(ti)-.045; vec3 N=vec3(sin(A)*cos(B),sin(B),cos(A)*cos(B)); vec3 R=N*(ER+.0012); float L=mix(.0022,.0042,smoothstep(.1,.8,ti))*(.7+.4*h2);
      vec3 o=normalize(N*vec3(.8,.3,1.)+vec3((ti-.40)*1.0+.3*(h-.5),-.55,0)); vec2 z=bez(e,R,R+o*L*.6,R+o*L*.95+vec3(0,-L*.02,L*.12)); d=min(d,z.x-mix(.00006,.000012,z.y)); } }
  return d;
}
// 眉: 皮膚からの距離そのものを高さの座標に使い、皮膚に沿って毛を寝かせる
float browLine(float x){ return .0205+.0066*smoothstep(.008,.036,x)-.0062*smoothstep(.035,.056,x); }
float brows(vec3 q,float ds){
  vec3 a=vec3(abs(q.x),q.yz); if(ds>.004||a.x<.008||a.x>.058||a.y<.010||a.y>.036||q.z<-.03) return max(ds,.002);
  float d=.002; const float P=.00062;
  float u=(a.x-.0105)/P;
  for(int j=0;j<4;j++) for(int k=-3;k<=0;k++){ float i=floor(u)+float(k); if(i<0.||i>68.) continue; float h=h21(vec2(i,float(j)+7.)),h2=h21(vec2(i+31.,float(j))); float x0=.0105+(i+h*.9)*P,s=i/68.;
      float half_=mix(.0030,.0013,smoothstep(.35,1.,s))*smoothstep(-.12,.10,s); float v=(float(j)-1.5)/1.6+.5*(h2-.5);
      float y0=browLine(x0)+v*half_; float L=mix(.0052,.0062,h2)*mix(1.,.8,s); float up=mix(1.25,.05,smoothstep(0.,.30,s))-.35*smoothstep(.45,1.,s)-.35*v;
      vec2 dir=normalize(vec2(1.,up)); vec2 w=a.xy-vec2(x0,y0); float c=clamp(dot(w,dir),0.,L); float lat=length(w-dir*c); float ht=ds-.00045*sin(PI*c/L)-.00005;
      d=min(d,length(vec2(lat,ht))-mix(.000085,.00002,c/L)); }
  return d;
}

// ---- 髪 ----  束の断面を細かい格子に区切り、1マス1本の毛を立てる（領域反復）。毛は実際の立体
// q2: 束の断面座標[m] R: 束の半径 s: 流れ方向の長さ g: 毛の間隔 seed: 束の番号
float strands(vec2 q2,float R,float s,float g,float seed,float fr){
  float env=length(q2)-R; if(env>.004) return env-.0015;
  float R0=.03; vec2 n=q2/max(R,1e-4)*R0;                 // 毛先で束ごと細くなる
  vec2 id=floor(n/g),f=n-(id+.5)*g; float h=h21(id+seed*17.3),h2=h21(id.yx+seed*5.1+3.);
  f+=g*.26*vec2(sin(s*mix(30.,90.,h)+h2*40.),cos(s*mix(25.,80.,h2)+h*40.));
  float keep=length((id+.5)*g)/R0+fr*(h-.5);
  float k=R/R0; if(keep>1.) return max(env,g*k*.35);
  return (length(f)-g*.40)*k*.75;
}
struct Hr{ float d; vec3 t; float m; };
Hr gH;
void hmin(float d,vec3 t,float m){ if(d<gH.d){ gH.d=d; gH.t=t; gH.m=m; } }
// 縦に流れる波打つ束: 中心線を高さ y の関数で与える
void lockY(vec3 p,vec2 c0,vec2 c1,vec2 c2,float y0,float y1,float r0,float amp,float ph,float seed,float g){
  float t=(y0-p.y)/(y0-y1); if(t<-.12||t>1.08){ return; } float tt=sat(t);
  vec2 c=mix(mix(c0,c1,tt),mix(c1,c2,tt),tt); vec2 dc=2.*mix(c1-c0,c2-c1,tt)/(y0-y1);
  float w=38.+6.*h11(seed), A=amp*smoothstep(.08,.6,tt); float s=y0-p.y;
  vec2 wv=A*vec2(sin(s*w+ph),cos(s*w+ph)*.7); c+=wv; dc+=A*w*vec2(cos(s*w+ph),-sin(s*w+ph)*.7);
  float r=r0*(.55+.45*smoothstep(0.,.25,tt))*(1.-.80*smoothstep(.62,1.,tt))+.0004; r*=smoothstep(-.12,.02,t);
  vec2 q=p.xz-c; float cs=1./sqrt(1.+dot(dc,dc)); 
  if(length(q)*cs>r+.03){ hmin(length(q)*cs-r-.002,vec3(0,1,0),0.); return; }
  // 扁平なリボン状の断面＋ねじれ
  float tw=ph+s*9.; vec2 k=q*rot2(tw); k*=vec2(.80,1.32); 
  hmin(max(strands(k,r,s,g,seed,.42)*cs*.80,(t-1.02)*(y0-y1)),normalize(vec3(-dc.x,1.,-dc.y)),seed);
}
void lockB(vec3 p,vec3 A,vec3 B,vec3 C,float r0,float seed,float g){
  vec2 z=bez(p,A,B,C); if(z.x>r0+.03){ hmin(z.x-r0-.002,vec3(0,1,0),0.); return; }
  vec3 T=bezT(z.y,A,B,C); vec3 X=normalize(cross(T,vec3(.31,.2,.93))),Y=cross(T,X); vec3 o=p-mix(mix(A,B,z.y),mix(B,C,z.y),z.y);
  float r=r0*smoothstep(-.15,.25,z.y)*(1.-.88*smoothstep(.55,1.,z.y))+.0003; vec2 q=vec2(dot(o,X),dot(o,Y))*rot2(seed+z.y*3.);
  hmin(strands(q*vec2(.8,1.3),r,z.y*length(C-A),g,seed,.45)*.8,T,seed);
}
const vec3 SC=vec3(0,.022,-.066);                         // 頭髪の流れの基準（頭蓋の中心）
float hairZone(vec3 q){ float a=abs(q.x); vec3 n=normalize(vec3(0,.62,-.78)); float h=dot(q-vec3(0,.058,.020),n); h-=.010*smoothstep(.0,.045,a)*smoothstep(.09,.045,a); h=smin(h,.080-(q.z+.02)*0.+q.y*0.,.02);
  return min(h,(q.y+.115)+max(0.,(-.02-q.z))*0.); }
void hairHead(vec3 q){                                    // 頭部座標
  float g=uStrand; float base=fitHead(q); float bs=gBase;
  // 1) 頭皮に沿う髪: 額の生え際から後頭部の結び目へ、極座標の経線に沿って流す
  float z=hairZone(q); 
  if(bs<.03&&z>-.02){
    vec3 v=q-SC; vec3 ax=normalize(vec3(0,.10,-1.)); vec3 X=vec3(1,0,0),Y=cross(ax,X); vec2 c=vec2(dot(v,X),dot(v,Y)); float rho=length(c),lat=dot(v,ax);
    float az=atan(c.x,c.y); az+=.18*lat/.08*sign(c.x)*smoothstep(0.,.03,abs(c.x))*.35;
    float cl=az*26.; float ci=floor(cl),cf=fract(cl)-.5;    // くし目の束
    float th=.0105*smoothstep(-.001,.022,z)+.0035*smoothstep(.02,.06,z);
    th+=.0016*(vn(vec3(az*9.,lat*14.,1.))+.6*sin(PI*cf)*0.)-.0016*smoothstep(.30,.5,abs(cf))*smoothstep(.0,.02,z);
    float dep=bs-th;                                         // 髪の表面からの深さ
    float R=max(rho,.02),u=az*.080/g+.4*sin(lat*60.+ci)+ .6*vn1(lat*90.+ci*7.); float w=dep/(g*.9);
    float iu=floor(u),iw=floor(w); float h=h21(vec2(iu,iw)); vec2 f=vec2((fract(u)-.5)*g*R/.080,(fract(w)-.5)*g*.9); f+=g*.22*vec2(sin(lat*70.+h*40.),cos(lat*55.+h*30.));
    float st=(length(f)-g*.41)*.7; float env=dep; float d=env>g?env*.7:(iw>=0.&&h>.35?max(env,g*.2):st);
    vec3 tg=normalize(ax-v*dot(v,ax)/max(dot(v,v),1e-5));
    d=max(d,-z*.8-.0005); if(bs<-.02) d=max(d,-(bs+.02)); hmin(d,tg,ci);
  }
  // 2) 三つ編みの冠: 3本の束が正弦で互い違いにくぐる
  { vec3 v=q-vec3(0,.040,-.040); v.yz=v.yz*rot2(-.52); vec2 c=v.xy*vec2(1.,.98); float R=.0885,rr=length(c); float w=v.z,h=rr-R; 
    if(max(abs(w),abs(h))<.03&&c.y>-.045){ float ph=atan(c.x,c.y)*R; float k=2.*PI/.046; float th=mix(1.,.62,smoothstep(-.0,-.045,c.y));
      for(int i=0;i<3;i++){ float a=ph*k+float(i)*2.0944; float wl=.0082*sin(a)*th,hl=.0042*cos(2.*a)*th; vec2 o=vec2(w-wl,h-hl); vec2 dd=vec2(.0082*cos(a),-.0084*sin(2.*a))*k; float cs=1./sqrt(1.+dot(dd,dd)*.8);
        float r=.0072*th; vec2 u=o*rot2(ph*40.+float(i)); hmin(strands(u*vec2(.92,1.12),r,ph,g*.9,float(i)+40.,.25)*max(cs,.35)*.8,normalize(vec3(c.y/rr,-c.x/rr,dd.x)),float(i)+40.); } } 
    else hmin(max(max(abs(w),abs(h))-.016,.006),vec3(1,0,0),0.); }
  // 3) 顔まわりの後れ毛
  float g2=g*.9;
  lockB(q,vec3(.050,.050,.006),vec3(.078,.010,.020),vec3(.0665,-.050,.012),.0042,51.,g2); lockB(q,vec3(.0665,-.050,.012),vec3(.056,-.088,.004),vec3(.072,-.118,.010),.0034,51.5,g2);
  lockB(q,vec3(-.050,.050,.006),vec3(-.080,.012,.018),vec3(-.0665,-.046,.014),.0040,53.,g2); lockB(q,vec3(-.0665,-.046,.014),vec3(-.054,-.082,.006),vec3(-.070,-.110,.012),.0032,53.5,g2);
  lockB(q,vec3(.020,.069,.018),vec3(.062,.062,.040),vec3(.0700,.004,.018),.0030,54.,g2);
  lockB(q,vec3(-.012,.069,.018),vec3(-.056,.064,.040),vec3(-.0690,.010,.018),.0026,55.,g2);
}
void hairLong(vec3 b){                                    // 身体座標: 背中と肩に落ちる長い髪
  float g=uStrand*1.1;
  for(int i=0;i<9;i++){ float f=float(i)/8.-.5,h=h11(float(i)+2.); float x=f*.135; float zb=-.150-.018*cos(f*3.)+.012*h;
    lockY(b,vec2(x,zb),vec2(x*1.9,-.205-.02*h),vec2(x*2.3,-.190+.02*h),.045-.05*abs(f),-.60-.09*h,.030,.013,h*6.3+f*9.,float(i)+1.,g); }
  lockY(b,vec2(.064,-.095),vec2(.125,-.085),vec2(.112,.062),.0,-.50,.0235,.012,1.3,20.,g);
  lockY(b,vec2(.070,-.070),vec2(.112,-.030),vec2(.078,.082),-.01,-.545,.0215,.013,3.1,21.,g);
  lockY(b,vec2(.060,-.115),vec2(.150,-.110),vec2(.140,.030),.0,-.47,.0200,.012,5.0,22.,g);
  lockY(b,vec2(-.068,-.080),vec2(-.108,-.050),vec2(-.092,.060),-.01,-.40,.0170,.012,.4,23.,g);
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
  d=smin(d,rcone(p,vec3(0,-.03,0),vec3(0,.022,0),.0215,.0190),.022);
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
const vec3 RS=vec3(-.1480,-.2220,-.0950),RE=vec3(-.2700,-.3080,.0950),RW=vec3(-.3920,-.1800,.2230);
const vec3 LS=vec3(.1480,-.2220,-.0950),LE=vec3(.1950,-.4350,-.0850),LW=vec3(.1900,-.5700,.0800);
mat3 frame(vec3 y,vec3 z){ y=normalize(y); vec3 x=normalize(cross(y,z)); return mat3(x,y,cross(x,y)); }
vec2 armR(vec3 b){ float d=rcone(b,RS,RE,.0400,.0315); d=smin(d,rcone(b,RE,RW,.0325,.0195),.03);
  mat3 M=frame(vec3(-.40,.62,.42),vec3(.55,.55,-.20)); vec3 h=(b-RW)*M; vec2 H=hand(h,vec4(.16,.12,.14,.20),vec3(.75,.35,.10)); return vec2(smin(d,H.x,.012),H.y); }
vec2 armL(vec3 b){ float d=rcone(b,LS,LE,.0400,.0315); d=smin(d,rcone(b,LE,LW,.0325,.0195),.03);
  mat3 M=frame(vec3(-.12,-.85,.42),vec3(.85,-.05,.25)); vec3 h=(b-LW)*M; vec2 H=hand(h,vec4(.30,.36,.42,.50),vec3(.70,.55,.12)); return vec2(smin(d,H.x,.012),H.y); }

float gNail;
float skinBody(vec3 b,vec3 q){                              // 皮膚全体（頭＋首＋胸＋腕）を一つにつなぐ
  float d=skinHead(q); float lid=gLid;
  float c=fitBust(b); d=smin(d,max(c,b.y+.105),.022);
  vec2 r=armR(b),l=armL(b); gNail=min(r.y,l.y); d=smin(d,min(r.x,l.x),.030); gLid=lid; return d; }

// ---- 衣装 ----  花びらを伏せて重ねたドレス
float petalSheet(vec3 p,float L,float W,float cup,float th){   // 根元が原点、+yへ伸びる花びら。zに反る
  float t=sat(p.y/L); float w=W*pow(sin(PI*pow(t,.72)*.985+.02),.65); float zc=cup*(t*t-.25*t)*L - p.x*p.x*.9/W*.5;
  vec2 e=vec2(max(abs(p.x)-w,0.),max(max(-p.y,p.y-L),0.)); return length(vec3(e,max(abs(p.z-zc)-th,0.)))-th*.5; }
float skirtR(float v){ return .105+.10*smoothstep(0.,.16,v)+.31*pow(max(v,0.),1.15); }
void dressMin(inout float D,float d,int id,vec3 q,float m){ if(d<D){ D=d; gId=id; gQ=q; gM=m; } }
void dress(vec3 b,inout float D){
  // 胴着: 胸の形を外へ3.5mmふくらませ、上端をハート形に切る
  float th=atan(b.x,b.z+.075); float c=1.; 
  if(b.y<-.20&&b.y>-.52){ c=fitBust(b)-.0045; float top=-.292+.020*cos(th*2.)*0.-.018*exp(-pow(b.x/.022,2.))+.012*exp(-pow((abs(b.x)-.055)/.035,2.)); 
    float w=ell(b-vec3(0,-.445,-.085),vec3(.108,.12,.080)); c=smin(c,w-.004,.05); c=smax(c,b.y-top,.006); c=max(c,-.52-b.y);
    c-=.0006*smoothstep(.2,.8,sin(b.x*420.)*sin((b.y+th*.05)*420.)); dressMin(D,c*.9,CLOTH,b,1.); }
  // スカート: 腰から広がる円錐に、不揃いな襞
  float v=-.440-b.y; vec2 xz=b.xz-vec2(0,-.085-.05*sat(v)); 
  if(v>-.03){ float a=atan(xz.x,xz.y),r=length(xz*vec2(1.,1.06)); float R=skirtR(v); 
    if(r-R<.10){ float A=.030*smoothstep(.05,.75,v)+.004; float f=sin(a*11.+1.3*sin(a*2.+.5)+v*.8)+.45*sin(a*19.+2.*sin(a*3.)+1.7)+.22*sin(a*37.+v*3.); 
      float d=(abs(r-R-A*f*.62+.02)-.0022)*.62; d=max(d,-v-.01); d=max(d,v-1.045-.012*sin(a*7.)); dressMin(D,d,CLOTH,vec3(a,v,r-R-A*f*.62),2.);
      // 上掛け: 腰から垂れる7枚の大きな花びら
      float n=7.,ia=floor(a/(2.*PI)*n+.5); for(int k=-1;k<=1;k+=1){ float i=ia+float(k)*.0+ (k==0?0.:float(k)*.5); float a0=i*2.*PI/n; float lay=(k==0)?0.:1.; if(k==1) continue; float da=a-a0; da-=2.*PI*floor(da/(2.*PI)+.5);
        float L=mix(.60,.78,lay); float t=sat(v/L); float w=.30*pow(sin(PI*pow(t,.62)*.98+.03),.6)*(1.+.15*lay); float Rr=R+.010+.016*(1.-lay)+.035*t*t+.010*sin(da*9.+i)*t; float la=da*Rr; 
        float e=max(abs(la)-w,v-L); float rr=r-Rr+.020*pow(abs(la)/max(w,.02),2.)*t; float dd=length(vec2(max(e,0.),max(abs(rr)-.0011,0.)))-.0009; dressMin(D,max(dd*.60,-v),SHEER,vec3(la/max(w,.01),t,i),3.+lay); }
    } else dressMin(D,(r-R-.055)*.62,CLOTH,vec3(0),2.); }
  // 肩の花びらの襟: 二重
  { vec3 k=b-vec3(0,-.262,-.090); float a=atan(k.x,k.z),el=length(k.xz/vec2(1.30,.86)); float N=15.; 
    if(abs(k.y)<.12&&el<.26) for(int l=0;l<2;l++){ float o=float(l)*.5; float i=floor(a/(2.*PI)*N+.5-o)+o; float a0=i*2.*PI/N; for(int s=-1;s<=1;s+=2){ float ai=a0+(s<0?0.:sign(a-a0)*2.*PI/N); 
        vec2 dir=vec2(sin(ai)*1.30,cos(ai)*.86); vec3 P=vec3(dir.x*.118,.018-.012*float(l),dir.y*.118-.0); vec3 nn=normalize(vec3(sin(ai)/1.30,0,cos(ai)/.86)); vec3 x=normalize(cross(vec3(0,1,0),nn)); vec3 o3=k-P; vec3 q=vec3(dot(o3,x),0,0); 
        float tl=-.62-.12*float(l); vec3 yy=normalize(nn*(.52+.18*float(l))+vec3(0,tl,0)),zz=cross(x,yy); q=vec3(dot(o3,x),dot(o3,yy),dot(o3,zz)); 
        float L=.078+.014*float(l)+.008*h11(ai*7.+3.); dressMin(D,petalSheet(q,L,.030,-.35,.0008)*.7,PETAL,vec3(q.x/.03,q.y/L,h11(i+20.*o)),1.); } } }
  // 腰の帯と飾り
  { vec3 k=b-vec3(0,-.442,-.085); float r=length(k.xz/vec2(1.,.80)); float d=length(vec2((r-.112)*.85,k.y))-.0065; float a=atan(k.x,k.z); d-=.0015*sin(a*60.+k.y*400.); dressMin(D,d*.8,GOLD,k,1.); }
}
// 宝冠: 金の輪と、中央ほど高い氷の結晶、花
void crown(vec3 q,inout float D,inout float I){
  vec3 v=q-vec3(0,.034,-.030); v.yz=v.yz*rot2(-.34); float R=.0905; float rr=length(v.xy),h=rr-R; if(abs(h)>.06||abs(v.z)>.03||v.y<-.01) { D=min(D,max(max(abs(h)-.045,abs(v.z)-.015),.008)); return; }
}
