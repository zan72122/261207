// sky.cpp — sunset sky: OKLCH-authored gradient + ray-marched cloud decks (single scattering towards the low sun), baked to a table
#include "world.h"
const vec3 SUN_DIR=normalize(vec3(-.105f,.088f,-1.f));
static vec3 lchL(float C,float H,float Y){vec3 c=oklch(.75f,C,H);return c*(Y/lum(c));}
// clear-sky radiance. e = elevation (0..1 of 90 deg), g = angle from the sun (rad)
static vec3 clearSky(vec3 d){float el=std::asin(clampf(d.y,0,1));float g=std::acos(clampf(dot(d,SUN_DIR),-1,1));float az=std::fabs(std::atan2(d.x,-d.z)-std::atan2(SUN_DIR.x,-SUN_DIR.z));if(az>PI)az=2*PI-az;
  float side=smooth(.15f,2.6f,az); // 0 sunward .. 1 anti-solar
  // vertical hue ramp, sunward: gold -> apricot -> rose -> lilac -> periwinkle; anti-solar: slate-violet shadow band, pink belt, blue
  auto ramp=[&](const float K[][4],int n,float x){int i=0;while(i<n-2&&x>K[i+1][0])i++;float t=smooth(0,1,sat((x-K[i][0])/(K[i+1][0]-K[i][0])));float h0=K[i][2],h1=K[i+1][2];vec3 a=lchL(K[i][1],h0,K[i][3]),b=lchL(K[i+1][1],h1,K[i+1][3]);vec3 A=lin2oklab(a),B=lin2oklab(b);return vmax(oklab2lin(mix(A,B,t)),vec3(1e-4f));};
  static const float S[][4]={{0,.135f,62,1.30f},{.05f,.130f,58,1.22f},{.13f,.115f,42,.95f},{.24f,.095f,18,.70f},{.38f,.075f,345,.52f},{.60f,.070f,300,.40f},{1.0f,.075f,276,.30f},{1.58f,.080f,268,.24f}};
  static const float A[][4]={{0,.040f,300,.36f},{.07f,.050f,320,.42f},{.17f,.070f,358,.50f},{.32f,.055f,325,.44f},{.55f,.055f,290,.36f},{1.0f,.070f,274,.29f},{1.58f,.080f,268,.24f}};
  vec3 c=mix(ramp(S,8,el),ramp(A,7,el),side);
  // aureole: forward scattering round the sun, flattened along the horizon by haze
  float gh=std::sqrt(sqr(az*.62f)+sqr((el-std::asin(SUN_DIR.y))*1.15f));c+=lchL(.125f,72,5.2f)*std::exp(-gh/.085f)+lchL(.135f,60,1.35f)*std::exp(-gh/.30f)+lchL(.10f,82,16.f)*std::exp(-g/.022f);
  return c;}
struct Deck{float y0,y1,cov,den;vec3 sc,wind;int oct;float seed;};
static float cloudDens(const Deck&D,vec3 p){float h=(p.y-D.y0)/(D.y1-D.y0);if(h<0||h>1)return 0;vec3 q=vec3(p.x*D.sc.x,p.y*D.sc.y,p.z*D.sc.z)+vec3(D.seed);vec3 w(fbm(q*.6f+vec3(3),2),0,fbm(q*.6f+vec3(8),2));float base=fbm(q+w*.9f,D.oct,.52f);float patch=fbm(vec3(p.x,0,p.z)*.00011f+vec3(D.seed*2.3f),2);float env=smooth(0,.25f,h)*smooth(1,.45f,h);return sat((base+.75f*patch+D.cov)*2.2f)*env*D.den;}
void buildSky(World&w){Scene&s=w.s;const int W=gDetail<.8f?2048:4096,H=gDetail<.8f?640:1280;s.sky.w=W;s.sky.h=H;Mesh cache;std::string key="sky6";
  if(loadCache(key,cache)&&cache.P.size()==(size_t)W*H)s.sky.px=std::move(cache.P);else{printf("bake sky %dx%d...\n",W,H);fflush(stdout);s.sky.px.resize((size_t)W*H);
    // three decks (metres): soft altocumulus streets low over the horizon, a broken mid deck, high cirrus streaks
    static const Deck D[3]={{1500,2100,-.10f,.0040f,{.00026f,.0016f,.00075f},{0,0,0},6,11.3f},{3600,4100,-.13f,.0022f,{.00030f,.0016f,.00046f},{0,0,0},6,4.7f},{8200,8700,-.02f,.00055f,{.00016f,.0010f,.00006f},{0,0,0},6,27.1f}};
    pfor(H,[&](size_t j){for(int i=0;i<W;i++){vec3 d=SkyMap::dir((i+.5f)/W,j/float(H-1));vec3 c=clearSky(d);
        if(d.y>.004f){vec3 bg=c;float Tr=1;vec3 acc(0);float cg=dot(d,SUN_DIR);float ph=.55f*(1-.36f)/std::pow(1+.36f-1.2f*cg,1.5f)+.30f+.9f*std::exp(-std::acos(clampf(cg,-1,1))/.10f);
          for(const Deck&K:D){const int N=22;float t0=K.y0/d.y,t1=K.y1/d.y;if(t0>140000)continue;t1=std::min(t1,t0+26000);float dt=(t1-t0)/N;float jt=u2f(hashc(i*7+1,j*13+5));for(int k=0;k<N&&Tr>.02f;k++){float t=t0+dt*(k+jt);vec3 p=d*t;float rho=cloudDens(K,p);if(rho<=1e-6f)continue;float a=1-std::exp(-rho*dt);
              // light comes almost horizontally from the sun and slightly from below: march a few steps towards it
              float od=0;for(int q=1;q<=4;q++)od+=cloudDens(K,p+vec3(SUN_DIR.x,.02f,SUN_DIR.z)*(170.f*q*q))*170.f*(2*q-1);float lit=std::exp(-od*.55f);float h=(p.y-K.y0)/(K.y1-K.y0);
              float far=smooth(6000,70000,t);vec3 sunC=mix(lchL(.120f,52,1.55f),lchL(.130f,34,1.25f),smooth(.25f,1.3f,std::acos(clampf(cg,-1,1))));vec3 amb=mix(lchL(.060f,300,.30f),lchL(.055f,340,.34f),1-h);
              vec3 e=sunC*(lit*ph*(1.15f-.35f*h))+amb;e=mix(e,bg*.96f,far*.85f);acc+=e*(a*Tr);Tr*=1-a;}}
          c=bg*Tr+acc;}
        s.sky.px[j*W+i]=c;}});
    cache=Mesh();cache.P=s.sky.px;saveCache(key,cache);}
  s.sky.build();
  // haze over the horizon hides the sea/sky seam; below the horizon (only seen through refraction / at grid edges) return dim sea radiance
  const SkyMap*M=&s.sky;s.env=[M](vec3 d){if(d.y>=0)return M->eval(d);vec3 h=M->eval(normalize(vec3(d.x,.012f,d.z)));return mix(h*.8f,vec3(oklch(.40f,.05f,250)*.5f),smooth(0,-.10f,d.y));};
  s.aerial=1/1500.f;s.aerialCol=[M](vec3 d){return M->eval(normalize(vec3(d.x,.010f,d.z)))*.92f;};
  s.sun.dir=SUN_DIR;}
