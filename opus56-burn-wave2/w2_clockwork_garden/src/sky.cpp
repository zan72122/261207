// sky.cpp — a clear garden morning: warm rim towards the sun, aqua horizon opposite, ray-marched cumulus and a thin high veil (all procedural, OKLCH)
#include "world.h"
#include "sky.h"
#include <unistd.h>
static const int SW=4096,SH=1100;static std::vector<vec3> sky;static const float E0=-5.f*PI/180;
static vec3 clearSky(vec3 d,vec3 sun){float el=std::max(-1.f,std::asin(clampf(d.y,-1,1))*180/PI);vec3 a=normalize(vec3(d.x,0,d.z)),b=normalize(vec3(sun.x,0,sun.z));float t=.5f+.5f*dot(a,b);
  auto grad=[&](std::initializer_list<std::array<float,5>> k){float pe=-90;vec3 pc(0),p(0);bool first=true;for(auto&q:k){vec3 c=oklch(q[1],q[2],q[3])*q[4];if(first){p=c;first=false;}else if(el<=q[0])return mix(pc,c,smooth(pe,q[0],el));pe=q[0];pc=c;p=c;}return p;};
  vec3 anti=grad({{-2,.86f,.045f,75,.95f},{3,.88f,.050f,80,.98f},{8,.88f,.030f,232,1.02f},{15,.83f,.062f,240,1.05f},{28,.76f,.092f,246,1.04f},{50,.68f,.118f,251,1.0f},{90,.60f,.125f,253,.94f}});
  vec3 solar=grad({{-2,.92f,.080f,78,1.25f},{5,.93f,.075f,80,1.30f},{14,.90f,.040f,80,1.15f},{26,.84f,.048f,240,1.10f},{50,.71f,.100f,250,1.0f},{90,.60f,.125f,253,.94f}});
  vec3 c=mix(anti,solar,smooth(.35f,1.f,t));float g=std::acos(clampf(dot(d,sun),-1,1));c+=lightcol(.085f,82,1)*(1.1f*std::exp(-g*7.f)+.16f*std::exp(-g*2.2f));return c;}
// cumulus: a flat condensation level, towers whose height follows a slow coverage field, eroded by billows (round outside, sharp creases) down to a few metres
static float cover(vec3 p){vec3 q(p.x*.00044f,0,p.z*.00044f);return (noise(q+vec3(4,1,9))*.72f+noise(q*2.3f+vec3(1,6,2))*.46f-.035f)*1.6f;}
static float billow(vec3 p,int oct){float a=.5f,s=0,n=0;for(int i=0;i<oct;i++){s+=a*std::min(1.f,1.7f*std::fabs(noise(p)));n+=a;a*=.52f;p=vec3(p.x*.8f-p.z*.6f,p.y,p.x*.6f+p.z*.8f)*2.07f+vec3(3.1f,1.7f,5.3f);}return s/n;}
static float dens(vec3 p,int oct=7){float fh=(p.y-1500)/1900;if(fh<0||fh>1)return 0;float top=sat(cover(p));if(top<=0)return 0;top=std::sqrt(top)*.86f;/* domes, not cones */float bs=.075f*(.5f+.5f*noise(vec3(p.x*.0016f,2,p.z*.0016f)))+.055f*std::fabs(noise(vec3(p.x*.0052f,5,p.z*.0052f)));/* scalloped base */float prof=smooth(bs,bs+.045f,fh)*sat((top-fh)*2.4f);if(prof<=0)return 0;vec3 r=p*.00125f;float w=noise(r*.6f);r=r+vec3(w*.7f,w*.3f,-w*.5f);float n=billow(r,oct);float dd=prof*1.05f-(1-n)*.98f*(.55f+.45f*fh)+.06f;return sat(dd*(5.f+4.f*fh));}
static vec3 skyRaw(vec3 d,vec3 sun,int N=64,float jit=-1){vec3 c=clearSky(d,sun);if(d.y<.010f)return c;vec3 amb=clearSky(normalize(vec3(d.x*.3f,.9f,d.z*.3f)),sun);vec3 sl=lightcol(.045f,82,1)*2.3f;float co=dot(d,sun);const float R=6.36e6f;auto dist=[&](float h){float b=R*d.y;return -b+std::sqrt(b*b+2*R*h+h*h);};
  {/* high veil */float t=dist(8200);vec3 q=vec3(d.x*t,8200,d.z*t)*.00011f;float w=noise(q*1.2f+vec3(9,4,2));float n=fbm(vec3(q.x*.8f+w*1.3f,1,q.z*3.1f+w),7,.55f);float a=sat((n+.02f)*1.1f)*.30f*smooth(.03f,.25f,d.y);c=mix(c,sl*.36f+amb*.35f,a);}
  float t0=dist(1500),t1=std::min(dist(3400),60000.f);if(t0<60000){float T=1;vec3 L(0);float j=jit>=0?jit:u2f(hashc(uint32_t((d.x+2)*8e5f),uint32_t((d.z+2)*8e5f)));float fine=std::max(28.f,t0*(N>100?.0032f:.012f)),big=fine*3;
    vec3 am0=mix(oklch(.78f,.048f,255),amb*1.05f,.25f)*.74f,am1=amb*.72f,gr=oklch(.80f,.050f,95)*.10f;
    for(float t=t0+j*fine;t<t1&&T>.01f;){vec3 p=d*t;p.y=1500+(p.y+t*t*(1-d.y*d.y)/(2*R)-1500);float fh=(p.y-1500)/1900;{float cv=sat(cover(p));if(std::sqrt(cv)*.86f<fh){t+=big;continue;}}float dt=fine;t+=dt;float D=dens(p,N>100?7:4);if(D<=0)continue;float s=0;for(int k=1;k<=5;k++)s+=dens(p+sun*(float)(k*k*24),k<3?5:3)*(k*2-1);
      float ls=std::exp(-s*.52f)*.78f+.24f*std::exp(-s*.12f);float pw=1-.50f*std::exp(-D*2.5f);float ph=.66f+1.5f*std::pow(sat(.5f+.5f*co),9.f);fh=sat(fh);float up=dens(p+vec3(0,90,0),3)+dens(p+vec3(0,260,0),3)*1.6f+dens(p+vec3(0,620,0),3)*2.2f;float opn=std::exp(-up*.34f);/* sky light sifts down through the cloud: thin places glow, only the cores stay dim */vec3 am=mix(am0+gr,am1,sat(fh*1.6f))*(.80f+.62f*opn);float a=1-std::exp(-D*dt*.013f);L+=(sl*(ls*pw*ph)+am)*(T*a);T*=1-a;}
    float haze=std::exp(-t0/30000.f);float A=1-T;vec3 col=A>1e-4f?L/A:vec3(0);col=mix(clearSky(d,sun),col,haze);c=c*(1-A)+col*A;}
  return c;}
#ifdef SKY_TEST
vec3 skyTest(vec3 d,vec3 sun,float j){return skyRaw(d,sun,170,j);}
#endif
void buildSky(World&W,vec3 sun){std::string fn=gCache+"/sky_g8.bin";sky.resize((size_t)SW*SH);bool ok=false;if(FILE*f=fopen(fn.c_str(),"rb")){ok=fread(sky.data(),12,sky.size(),f)==sky.size();fclose(f);}
  if(!ok){pfor(SH,[&](size_t j){float el=E0+(PI*.5f-E0)*(j+.5f)/SH;for(int i=0;i<SW;i++){float a=2*PI*(i+.5f)/SW;vec3 d(std::cos(el)*std::cos(a),std::sin(el),std::cos(el)*std::sin(a));sky[j*SW+i]=skyRaw(d,sun);}});std::string tmp=fn+std::to_string((long)getpid());if(FILE*f=fopen(tmp.c_str(),"wb")){fwrite(sky.data(),12,sky.size(),f);fclose(f);rename(tmp.c_str(),fn.c_str());}}
  // the northern quarter that the delivery cameras see is kept at 0.03 degrees per texel, marched with 170 steps and filtered over the jitter pattern
  static std::vector<vec3> hi;const int HW=3700,HH=1120;const float HA=-145.5f*PI/180,HE=-1.2f*PI/180,HD=.03f*PI/180;hi.resize((size_t)HW*HH);fn=gCache+"/skyhi_g8.bin";ok=false;if(FILE*f=fopen(fn.c_str(),"rb")){ok=fread(hi.data(),12,hi.size(),f)==hi.size();fclose(f);}
  if(!ok){std::vector<vec3> raw(hi.size());pfor(HH,[&](size_t j){float el=HE+(j+.5f)*HD;for(int i=0;i<HW;i++){float a=HA+(i+.5f)*HD;vec3 d(std::cos(el)*std::cos(a),std::sin(el),std::cos(el)*std::sin(a));float ign=52.9829189f*std::fmod(.06711056f*i+.00583715f*(float)j,1.f);raw[j*HW+i]=skyRaw(d,sun,170,ign-std::floor(ign));}});
    pfor(HH,[&](size_t j){for(int i=0;i<HW;i++){vec3 c(0);float w=0;for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){int u=std::clamp(i+x,0,HW-1),v=std::clamp((int)j+y,0,HH-1);float k=(3-std::abs(x))*(3-std::abs(y));c+=raw[(size_t)v*HW+u]*k;w+=k;}hi[j*HW+i]=c/w;}});
    std::string tmp=fn+std::to_string((long)getpid());if(FILE*f=fopen(tmp.c_str(),"wb")){fwrite(hi.data(),12,hi.size(),f);fclose(f);rename(tmp.c_str(),fn.c_str());}}
  auto look=[=](vec3 d){float a=std::atan2(d.z,d.x)/(2*PI);float el=std::asin(clampf(d.y,-1,1));{float u=(a*2*PI-HA)/HD-.5f,v=(el-HE)/HD-.5f;if(u>0&&v>0&&u<HW-1.001f&&v<HH-1.001f){int i=u,j=v;float p=u-i,q=v-j;auto G=[&](int x,int y){return hi[(size_t)y*HW+x];};return mix(mix(G(i,j),G(i+1,j),p),mix(G(i,j+1),G(i+1,j+1),p),q);}}if(a<0)a+=1;float u=a*SW-.5f,v=clampf((el-E0)/(PI*.5f-E0)*SH-.5f,0,SH-1.001f);int i=std::floor(u),j=v;float p=u-i,q=v-j;auto G=[&](int x,int y){return sky[(size_t)y*SW+((x+SW)%SW)];};return mix(mix(G(i,j),G(i+1,j),p),mix(G(i,j+1),G(i+1,j+1),p),q);};
  W.S.env=[=](vec3 d){return look(d);};W.S.envSmooth=[=](vec3 d){vec3 c=look(d);return c*vec3(.90f,.99f,1.12f);};}
