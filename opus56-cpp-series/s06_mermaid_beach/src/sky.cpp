// sky.cpp — sunset sky: OKLCH-authored gradient + ray-marched cloud decks (single scattering towards the low sun), baked to a table
#include "world.h"
const vec3 SUN_DIR=normalize(vec3(-.105f,.088f,-1.f));
static vec3 lchL(float C,float H,float Y){vec3 c=oklch(.75f,C,H);return c*(Y/lum(c));}
// clear-sky radiance. e = elevation (0..1 of 90 deg), g = angle from the sun (rad)
static vec3 clearSky(vec3 d){float el=std::asin(clampf(d.y,0,1));float g=std::acos(clampf(dot(d,SUN_DIR),-1,1));float az=std::fabs(std::atan2(d.x,-d.z)-std::atan2(SUN_DIR.x,-SUN_DIR.z));if(az>PI)az=2*PI-az;
  float side=smooth(.15f,2.6f,az); // 0 sunward .. 1 anti-solar
  // vertical hue ramp, sunward: gold -> apricot -> rose -> lilac -> periwinkle; anti-solar: slate-violet shadow band, pink belt, blue
  auto ramp=[&](const float K[][4],int n,float x){int i=0;while(i<n-2&&x>K[i+1][0])i++;float t=smooth(0,1,sat((x-K[i][0])/(K[i+1][0]-K[i][0])));float h0=K[i][2],h1=K[i+1][2];vec3 a=lchL(K[i][1],h0,K[i][3]),b=lchL(K[i+1][1],h1,K[i+1][3]);vec3 A=lin2oklab(a),B=lin2oklab(b);return vmax(oklab2lin(mix(A,B,t)),vec3(1e-4f));};
  static const float S[][4]={{0,.145f,60,1.00f},{.030f,.142f,55,.88f},{.060f,.120f,38,.62f},{.092f,.098f,10,.45f},{.125f,.086f,334,.36f},{.170f,.084f,304,.29f},{.30f,.090f,280,.23f},{1.0f,.085f,268,.175f},{1.58f,.085f,262,.15f}};
  static const float A[][4]={{0,.060f,284,.46f},{.07f,.066f,300,.56f},{.17f,.066f,340,.62f},{.32f,.060f,305,.55f},{.55f,.070f,282,.46f},{1.0f,.085f,270,.34f},{1.58f,.088f,264,.26f}};
  vec3 c=mix(ramp(S,9,el),ramp(A,7,el),side);
  // aureole: forward scattering round the sun, flattened along the horizon by haze
  float gh=std::sqrt(sqr(az*.62f)+sqr((el-std::asin(SUN_DIR.y))*1.15f));c+=lchL(.125f,74,4.2f)*std::exp(-gh/.052f)+lchL(.138f,58,.62f)*std::exp(-gh/.15f)+lchL(.11f,80,26.f)*std::exp(-g/.026f);
  return c;}
struct Deck{float y0,y1,cov,den;vec3 sc;float rot;int oct;float seed,pat,puff;};
static float cloudDens(const Deck&D,vec3 p,float far=0){float h=(p.y-D.y0)/(D.y1-D.y0);if(h<0||h>1)return 0;float cr=std::cos(D.rot),sr=std::sin(D.rot);vec3 o(p.x*cr-p.z*sr,p.y,p.x*sr+p.z*cr);
  float patch=fbm(vec3(o.x*.6f,0,o.z)*.00009f+vec3(D.seed*2.3f),3);float cov=D.cov+D.pat*patch;if(cov<-.75f)return 0;
  vec3 q=vec3(o.x*D.sc.x,p.y*D.sc.y,o.z*D.sc.z)+vec3(D.seed);vec3 w(fbm(q*.6f+vec3(3),2),0,fbm(q*.6f+vec3(8),2));float base=fbm(q+w*.8f,std::max(2,D.oct-(int)(far*3.99f)),.53f)*(1-.25f*far);
  if(D.puff>0){Vor v=worley(q*1.35f+w*.5f,.9f);base=mix(base,.62f-1.35f*v.f1+.55f*base,D.puff*(1-.85f*far));} // altocumulus: rounded cells in rows
  float top=smooth(0,.18f,h)*smooth(1,.35f,h);return sat((base+cov)*2.4f)*top*D.den;}
// soft low bars over the horizon, a broken field of small puffs, high streaks of cirrus
static const Deck DK[3]={{1300,1750,-.46f,.0046f,{.00020f,.0016f,.00060f},.10f,6,11.3f,.55f,0},{3300,3750,-.36f,.0040f,{.00105f,.0020f,.00150f},-.38f,5,4.7f,.85f,.80f},{8200,8800,-.34f,.00060f,{.00040f,.0010f,.00007f},.62f,6,27.1f,.55f,0}};
static vec3 skyRay(vec3 d,uint32_t seed){vec3 c=clearSky(d);if(d.y<=.004f)return c;vec3 bg=c;float Tr=1;vec3 acc(0);float cg=dot(d,SUN_DIR);float ga=std::acos(clampf(cg,-1,1));float ph=.55f*(1-.36f)/std::pow(1+.36f-1.2f*cg,1.5f)+.30f+1.1f*std::exp(-ga/.12f);
  for(const Deck&K:DK){const int N=20;float t0=K.y0/d.y,t1=K.y1/d.y;if(t0>150000)continue;t1=std::min(t1,t0+26000);float dt=(t1-t0)/N;float jt=u2f(hash32(seed+=77));for(int k=0;k<N&&Tr>.02f;k++){float t=t0+dt*(k+jt);vec3 p=d*t;float df=smooth(16000,60000,t);float rho=cloudDens(K,p,df);if(rho<=1e-6f)continue;float a=1-std::exp(-rho*dt);
      float od=0;for(int q=1;q<=4;q++)od+=cloudDens(K,p+vec3(SUN_DIR.x,.02f,SUN_DIR.z)*(110.f*q*q),df)*110.f*(2*q-1);float lit=.86f*std::exp(-od*.60f)+.14f*std::exp(-od*.12f);float h=(p.y-K.y0)/(K.y1-K.y0);
      float far=smooth(9000,95000,t);vec3 sunC=mix(lchL(.125f,56,1.05f),lchL(.120f,14,.72f),smooth(.10f,.75f,ga));vec3 amb=mix(lchL(.066f,290,.150f),lchL(.064f,318,.20f),1-h);
      vec3 e=sunC*(lit*ph*(1.20f-.45f*h))+amb;e=mix(e,bg*.95f,far*.80f);acc+=e*(a*Tr);Tr*=1-a;}}
  return bg*Tr+acc;}
void buildSky(World&w){Scene&s=w.s;const bool lo=gDetail<.8f;const int W=lo?1024:2048,H=lo?320:640,WW=lo?1700:4200,WH=lo?520:1250;Mesh cache;std::string key="sky14";
  size_t n0=(size_t)W*H,n1=(size_t)WW*WH;if(!(loadCache(key,cache)&&cache.P.size()==n0+n1)){printf("bake sky...\n");fflush(stdout);cache=Mesh();cache.P.resize(n0+n1);
    pfor(H,[&](size_t j){for(int i=0;i<W;i++)cache.P[j*W+i]=skyRay(SkyMap::dir((i+.5f)/W,j/float(H-1)),hashc(i*7+1,j*13+5));});
    pfor(WH,[&](size_t j){for(int i=0;i<WW;i++){vec3 c(0);const int A=lo?1:3;for(int k=0;k<A;k++){vec2 o=lo?vec2(.5f,0):vec2(fract(.5f+k*.7549f),fract(.5f+k*.5698f)-.5f);float az=((i+o.x)/WW*2-1)*SkyMap::WA,el=std::max(0.f,(j+o.y)/float(WH-1))*SkyMap::WE;c+=skyRay({std::sin(az)*std::cos(el),std::sin(el),-std::cos(az)*std::cos(el)},hashc(i*7+3+k*1013,j*13+9));}cache.P[n0+j*WW+i]=c/float(A);}});
    saveCache(key,cache);}
  s.sky.w=W;s.sky.h=H;s.sky.px.assign(cache.P.begin(),cache.P.begin()+n0);s.sky.ww=WW;s.sky.wh=WH;s.sky.win.assign(cache.P.begin()+n0,cache.P.end());
  s.sky.gain=getenv("SKY")?atof(getenv("SKY")):.45f;s.sky.build();
  // haze over the horizon hides the sea/sky seam; below the horizon (only seen through refraction / at grid edges) return dim sea radiance
  const SkyMap*M=&s.sky;s.env=[M](vec3 d){if(d.y>=0)return M->eval(d);vec3 h=M->eval(normalize(vec3(d.x,.012f,d.z)));return mix(h*.8f,vec3(oklch(.40f,.05f,250)*.5f),smooth(0,-.10f,d.y));};
  s.aerial=1/1500.f;s.aerialCol=[M](vec3 d){return M->eval(normalize(vec3(d.x,.010f,d.z)))*.92f;};
  s.sun.dir=SUN_DIR;}
