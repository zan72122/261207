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
