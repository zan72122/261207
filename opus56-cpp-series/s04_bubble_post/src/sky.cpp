// sky.cpp — morning sky: OKLCH-authored gradient + ray-marched volumetric cumulus, baked once into a full upper-hemisphere map
#include "world.h"
vec3 gSunDir=normalize(vec3(-.68f,.40f,-.61f));
static vec3 skyBase(vec3 d){ // clear sky radiance
  static const vec3 zen=lightcol(.115f,252,.42f),mid=lightcol(.085f,243,.78f),hzS=lightcol(.060f,68,2.3f),hzA=lightcol(.040f,330,1.05f);
  float y=std::max(0.f,d.y);float c=dot(d,gSunDir);vec3 h(d.x,0,d.z);h=normalize(h);vec3 sh=normalize(vec3(gSunDir.x,0,gSunDir.z));float az=.5f+.5f*dot(h,sh);
  vec3 hz=mix(hzA,hzS,std::pow(az,2.2f));vec3 s=mix(hz,mid,1-std::exp(-y*5.5f));s=mix(s,zen,smooth(.22f,1.f,y));
  static const vec3 glow=lightcol(.075f,72,1.f);float a=std::acos(clampf(c,-1,1));s+=glow*(1.5f*std::exp(-a*7.f)+.55f*std::exp(-a*2.4f));return s;}
static float cloudDens(vec3 p){ // metres
  const float B=1000,T=2700;if(p.y<B||p.y>T)return 0;float h=(p.y-B)/(T-B);vec3 q=p*(1/2300.f);float cov=noise(vec3(q.x,0,q.z)+vec3(13.7f,4.2f,2.9f))+.45f*noise(vec3(q.x*2.3f,3,q.z*2.3f));
  float shape=cov*1.25f+.02f-1.05f*std::pow(h,1.25f)*(1-.5f*sat(cov));if(shape<-.45f)return 0;vec3 r=p*(1/420.f);float d=shape+.52f*noise(r)+.27f*noise(r*2.1f+vec3(4))+.15f*noise(r*4.3f+vec3(9))+.08f*noise(r*8.9f+vec3(2));
  d-=.55f*(1-smooth(0,.07f,h));return sat(d*3.2f);}
static vec4 cloudMarch(vec3 d,float jit){ // rgb radiance, a = transmittance
  const float B=1000,T=2700,EXT=.012f;if(d.y<.012f)return {0,0,0,1};float t0=B/d.y,t1=std::min(T/d.y,30000.f);if(t0>30000)return {0,0,0,1};t1=std::min(t1,t0+9000);
  int N=(int)clampf((t1-t0)/70.f,24,110);float dt=(t1-t0)/N;float c=dot(d,gSunDir);auto HG=[](float g,float c){return (1-g*g)/(4*PI*std::pow(1+g*g-2*g*c,1.5f));};float ph=.62f*HG(.72f,c)+.38f*HG(-.18f,c);
  static const vec3 sunC=lightcol(.050f,66,1.f),ambT=lightcol(.050f,250,1.f),ambB=lightcol(.040f,320,1.f);vec3 L(0);float Tr=1;
  for(int i=0;i<N&&Tr>.01f;i++){float t=t0+(i+jit)*dt;vec3 p=d*t;float de=cloudDens(p);if(de<=.002f)continue;float od=0,st=45;vec3 q=p;for(int k=0;k<6;k++){q+=gSunDir*st;od+=cloudDens(q)*st;st*=1.7f;}
    float s=de*EXT;float a=1-std::exp(-s*dt);float h=(p.y-B)/(T-B);
    // three octaves of attenuated/broadened scattering stand in for multiple scattering
    float sunT=0;float k=1;for(int o=0;o<3;o++){sunT+=k*std::exp(-od*EXT*k*.9f)*(o==0?ph:mix(ph,1/(4*PI),.45f*o));k*=.5f;}
    vec3 S=sunC*(sunT*34.f)+mix(ambB*.55f,ambT*1.15f,sat(h*1.6f+.1f));L+=S*(Tr*a);Tr*=1-a;}
  float far=t0;float aer=1-std::exp(-far/16000.f);vec3 A=skyBase(d);return vec4(mix(L,A*(1-Tr),aer),Tr);}
struct SkyMap{int W,H;std::vector<vec3> c;};static SkyMap gSky;
static vec3 dirOf(float u,float v){float az=(u-.5f)*2*PI,el=v*v*PI*.5f;return {std::sin(az)*std::cos(el),std::sin(el),-std::cos(az)*std::cos(el)};}
static vec3 skyLookup(vec3 d){if(d.y<0){d.y=0;d=normalize(d);}float u=std::atan2(d.x,-d.z)/(2*PI)+.5f,v=std::sqrt(std::asin(clampf(d.y,0,1))/(PI*.5f));float x=u*gSky.W-.5f,y=v*(gSky.H-1);int i=(int)std::floor(x),j=std::min(gSky.H-2,(int)y);float a=x-i,b=y-j;auto G=[&](int p,int q){p=(p%gSky.W+gSky.W)%gSky.W;return gSky.c[(size_t)q*gSky.W+p];};return mix(mix(G(i,j),G(i+1,j),a),mix(G(i,j+1),G(i+1,j+1),a),b);}
void buildSky(World&w){Scene&s=w.s;gSky.W=gDetail<.8f?2048:8192;gSky.H=gDetail<.8f?640:2048;std::string fn=gCache+"/sky2_"+std::to_string(gSky.W)+".bin";
  if(FILE*f=fopen(fn.c_str(),"rb")){gSky.c.resize((size_t)gSky.W*gSky.H);size_t n=fread(gSky.c.data(),12,gSky.c.size(),f);fclose(f);if(n!=gSky.c.size())gSky.c.clear();}
  if(gSky.c.empty()){printf("build sky\n");fflush(stdout);gSky.c.resize((size_t)gSky.W*gSky.H);pfor(gSky.H,[&](size_t j){for(int i=0;i<gSky.W;i++){vec3 d=dirOf((i+.5f)/gSky.W,j/float(gSky.H-1));vec4 c=cloudMarch(d,u2f(hashc(i,j)));gSky.c[j*gSky.W+i]=skyBase(d)*c.w+c.xyz();}});if(FILE*f=fopen(fn.c_str(),"wb")){fwrite(gSky.c.data(),12,gSky.c.size(),f);fclose(f);}}
  s.env=skyLookup;s.fogH=420;s.fogBeta=vec3(.00020f,.00027f,.00040f)*1.25f;
  s.fogCol=[](vec3 d){d.y=.02f+.25f*std::max(0.f,d.y);return skyBase(normalize(d))*.80f;};}
