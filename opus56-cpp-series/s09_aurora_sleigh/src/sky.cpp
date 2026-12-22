// sky.cpp — aurora as a true volume: electron-flux footprint (2D curves with folds and rays) x altitude emission profile,
// integrated along every view ray through 92..380 km and stored as a direction map; plus stars, Milky Way and night gradient.
// Idea after Lawlor & Genetti 2011 (footprint + deposition function); curves, colours and integrator are our own.
#include "world.h"
#include <sys/stat.h>
float gStarSigma=.00055f;            // angular radius of a star image (rad), set from the pixel size of the shot
float gAuroraAz=215*PI/180;          // azimuth the composition is designed around (direction in which the wide camera looks)
namespace {
constexpr float CELL=.25f; constexpr int GU=8000,GV=7600,BL=32; constexpr float U0=-1000,V0=-450; // km
struct Footprint{ int bu=GU/BL,bv=GV/BL; std::vector<float> f; std::vector<uint8_t> occ;
  Footprint():f((size_t)GU*GV,0),occ((size_t)bu*bv,0){}
  void splat(float u,float v,float a,float s){int r=std::ceil(3*s/CELL);int ci=(u-U0)/CELL,cj=(v-V0)/CELL;for(int j=std::max(0,cj-r);j<=std::min(GV-1,cj+r);j++)for(int i=std::max(0,ci-r);i<=std::min(GU-1,ci+r);i++){float du=U0+(i+.5f)*CELL-u,dv=V0+(j+.5f)*CELL-v;f[(size_t)j*GU+i]+=a*std::exp(-.5f*(du*du+dv*dv)/(s*s));}}
  void finish(){for(int j=0;j<GV;j++)for(int i=0;i<GU;i++)if(f[(size_t)j*GU+i]>1e-4f)occ[(size_t)(j/BL)*bu+i/BL]=1;auto o=occ;for(int j=0;j<bv;j++)for(int i=0;i<bu;i++)if(o[(size_t)j*bu+i])for(int b=-1;b<=1;b++)for(int a=-1;a<=1;a++){int x=i+a,y=j+b;if(x>=0&&y>=0&&x<bu&&y<bv)occ[(size_t)y*bu+x]=1;}}
  float at(float u,float v)const{float x=(u-U0)/CELL-.5f,y=(v-V0)/CELL-.5f;if(x<0||y<0||x>=GU-1||y>=GV-1)return 0;int i=x,j=y;float a=x-i,b=y-j;const float*p=&f[(size_t)j*GU+i];return mix(mix(p[0],p[1],a),mix(p[GU],p[GU+1],a),b);}
  bool empty(float u,float v)const{int i=(u-U0)/CELL/BL,j=(v-V0)/CELL/BL;return i<0||j<0||i>=bu||j>=bv||!occ[(size_t)j*bu+i];} };
struct Ribbon{ std::vector<vec3> key; /* U, V in km ; z = brightness */ float fold,foldL,thick,bright,rayK; uint32_t seed; };
void drawRibbon(Footprint&F,const Ribbon&R){
  float L=0;vec3 q=catmull(R.key,0);for(int i=1;i<=400;i++){vec3 p=catmull(R.key,i/400.f);L+=length(vec3(p.x-q.x,p.y-q.y,0));q=p;}
  const float ds=.16f;int n=L/ds;vec3 sd(R.seed*7.31f,R.seed*3.17f,R.seed*1.73f);
  float s=0;vec3 prev=catmull(R.key,0);
  for(int i=0;i<n;i++){float t=i/float(n-1);vec3 c=catmull(R.key,t),c2=catmull(R.key,std::min(1.f,t+1e-3f)),c1=catmull(R.key,std::max(0.f,t-1e-3f));vec2 T(c2.x-c1.x,c2.y-c1.y);float l=length(T);T=T*(1/std::max(l,1e-6f));vec2 N(-T.y,T.x);s+=length(vec3(c.x-prev.x,c.y-prev.y,0));prev=c;
    float ends=smooth(0,.06f,t)*smooth(1,.92f,t);
    // drapery: folds of several wavelengths; along-curve displacement makes the pleats overhang like cloth
    float w1=noise(vec3(s/R.foldL,0,0)+sd),w2=noise(vec3(s/(R.foldL*.37f),5,0)+sd),w3=noise(vec3(s/(R.foldL*.12f),9,0)+sd);
    float g1=noise(vec3(s/R.foldL+.31f,0,3)+sd),g2=noise(vec3(s/(R.foldL*.37f)+.27f,5,3)+sd),g3=noise(vec3(s/(R.foldL*.12f)+.3f,9,4)+sd);
    float off=R.fold*(w1+.55f*w2+.20f*w3),al=R.fold*(.8f*g1+.66f*g2+.22f*g3);
    float u=c.x+N.x*off+T.x*al,v=c.y+N.y*off+T.y*al;
    // rays: bundles of field-aligned beams, sharpened noise at 3 scales
    float b0=.55f+.75f*fbm(vec3(s/70.f,1,0)+sd,2);float r1=noise(vec3(s/7.5f,2,0)+sd),r2=noise(vec3(s/2.4f,3,0)+sd),r3=noise(vec3(s/.9f,4,0)+sd);
    float ray=std::exp(R.rayK*(r1+.75f*r2+.45f*r3)-.18f*R.rayK*R.rayK);float a=R.bright*c.z*ends*std::max(.10f,b0)*ray;
    F.splat(u,v,a*ds/R.thick,R.thick*(.75f+.5f*u2f(hash32(i/6+R.seed*991))));
    if(i%24==0)F.splat(u,v,R.bright*c.z*ends*std::max(.1f,b0)*ds*24*.0100f/ R.thick,R.thick*9.f);} // diffuse veil around the arc
}
// emission colour versus altitude (km). Everything authored in OKLCH: rose nitrogen fringe, green-teal oxygen body, blue-violet sunlit rays, rose top
vec3 profile(float h){static const vec3 green=lightcol(.170f,163,1.f),teal=lightcol(.120f,190,1.f),violet=lightcol(.150f,296,1.f),rose=lightcol(.160f,335,1.f);
  float z=(h-109.f)/7.5f;float ch=std::exp(1-z-std::exp(-z));float tail=h>105?std::exp(-(h-105)/34.f)*smooth(103,116,h):0;float hi=smooth(118,165,h)*std::exp(-std::max(0.f,h-165)/48.f),top=smooth(170,235,h)*std::exp(-std::max(0.f,h-235)/60.f);
  return green*(1.0f*ch+.34f*tail)+teal*(.30f*tail*smooth(112,135,h))+violet*(.165f*hi)+rose*(.075f*top);}
vec3 fringeProfile(float h){static const vec3 f=lightcol(.150f,352,1.f);return f*(.50f*std::exp(-sqr((h-98.f)/4.6f)));} // nitrogen: only where the flux is energetic
struct DirMap{ int W=0,H=0;float az0=0,span=2*PI;std::vector<vec3> m; static float elOf(float v){return .5f*PI*std::pow(v,1.6f);} static float vOf(float e){return std::pow(std::max(0.f,e)*2*INVPI,.625f);}
  bool get(float az,float el,vec3&o)const{float a=az-az0;a-=2*PI*std::floor((a+PI)/(2*PI));float u=(a/span+.5f)*W-.5f,v=vOf(el)*H-.5f;bool full=span>6.2f;if(!full&&(u<1||u>=W-2))return false;v=clampf(v,0,H-1.001f);int i=std::floor(u),j=v;float fa=u-i,fb=v-j;auto G=[&](int x,int y){if(full)x=(x%W+W)%W;return m[(size_t)y*W+x];};o=mix(mix(G(i,j),G(i+1,j),fa),mix(G(i,j+1),G(i+1,j+1),fa),fb);return true;} };
DirMap hi,lo;
void integrate(const Footprint&F,DirMap&D,int W,int H,float az0,float span){D.W=W;D.H=H;D.az0=az0;D.span=span;D.m.assign((size_t)W*H,vec3(0));std::vector<vec3> prof(3000);std::vector<vec3> pf(3000);for(int i=0;i<3000;i++){prof[i]=profile(90+i*.1f);pf[i]=fringeProfile(90+i*.1f);}double fs=0,fn=0;for(size_t i=0;i<F.f.size();i+=7)if(F.f[i]>.02f){fs+=F.f[i];fn++;}const float fm=fs/std::max(1.,fn);
  const vec2 tilt(.10f,-.16f); // the field lines lean: rays converge towards the magnetic zenith
  pfor((size_t)H,[&](size_t j){float el=std::max(.012f,DirMap::elOf((j+.5f)/H));float ct=1/std::tan(el),is=1/std::sin(el);for(int i=0;i<W;i++){float a=((i+.5f)/W-.5f)*span+az0-gAuroraAz;vec2 d(std::sin(a)*ct,std::cos(a)*ct);vec2 dq(d.x-tilt.x,d.y-tilt.y);float sp=std::max(.3f,length(dq));float dh=std::min(1.2f,.30f/sp),skip=std::min(6.f,BL*CELL*.7f/sp);vec3 s(0);float h=90+dh*u2f(hashc(i,j));while(h<385){float u=d.x*h-tilt.x*(h-100),v=d.y*h-tilt.y*(h-100);if(F.empty(u,v)){h+=skip;continue;}float f=F.at(u,v);if(f>0){float gust=.10f+1.5f*smooth(-.18f,.42f,noise(vec3(u*.016f,v*.016f,5.f))+.45f*noise(vec3(u*.055f,v*.055f,9.f)));/* the energetic edge comes and goes along the arc */int k=std::min(2999,int((h-90)*10));s+=(prof[k]+pf[k]*(smooth(.8f*fm,4.5f*fm,f)*gust))*(f*dh);}h+=dh;}
      D.m[j*W+i]=s*(is*.032f);}},1);}
bool loadMap(const std::string&fn,DirMap&D){FILE*f=fopen(fn.c_str(),"rb");if(!f)return false;bool ok=fread(&D.W,4,1,f)==1&&fread(&D.H,4,1,f)==1&&fread(&D.az0,4,1,f)==1&&fread(&D.span,4,1,f)==1;if(ok){D.m.resize((size_t)D.W*D.H);ok=fread(D.m.data(),12,D.m.size(),f)==D.m.size();}fclose(f);return ok;}
void saveMap(const std::string&fn,const DirMap&D){FILE*f=fopen(fn.c_str(),"wb");if(!f)return;fwrite(&D.W,4,1,f);fwrite(&D.H,4,1,f);fwrite(&D.az0,4,1,f);fwrite(&D.span,4,1,f);fwrite(D.m.data(),12,D.m.size(),f);fclose(f);}
vec3 stars(vec3 d){ // three populations on a jittered spherical lattice; flux-conserving round image
  vec3 L(0);const float K[3]={26,70,190};const float P[3]={.30f,.42f,.55f};const float A[3]={.62f,.050f,.010f};float sg=gStarSigma;
  for(int l=0;l<3;l++){vec3 p=d*K[l];int x=std::floor(p.x),y=std::floor(p.y),z=std::floor(p.z);for(int c=-1;c<=1;c++)for(int b=-1;b<=1;b++)for(int a=-1;a<=1;a++){vec3 h=hash3(x+a+l*977,y+b,z+c);vec3 g=vec3(x+a+.5f,y+b+.5f,z+c+.5f);float r=length(g);if(std::fabs(r-K[l])>.55f)continue;uint32_t id=hashc(hashc(x+a+l*977,y+b),z+c);if(u2f(id)>P[l]*.8f)continue;vec3 e=normalize(g+(h-.5f)*.85f);float t2=std::max(0.f,2*(1-dot(e,d)));float m=std::pow(u2f(hash32(id+5)),3.2f)*2.4f+.16f;float s=sg*(l==0?1.25f:1.f);if(t2>sqr(s*14))continue;float f=std::exp(-.5f*t2/(s*s));if(l==0)f+=.012f*std::exp(-std::sqrt(t2)/(s*3.2f));
        float tc=u2f(hash32(id+9));vec3 col=tc<.55f?lightcol(.045f,255,1.f):(tc<.85f?lightcol(.022f,95,1.f):lightcol(.075f,62,1.f));L+=col*(A[l]*m*f*(2.6e-6f/(sg*sg)));}}
  return L;}
vec3 base(vec3 d){float e=std::max(0.f,d.y);static const vec3 zen=oklch(.135f,.050f,276),mid=oklch(.185f,.060f,262),hor=oklch(.265f,.062f,218);vec3 c=mix(hor,mid,smooth(0,.20f,e));c=mix(c,zen,smooth(.15f,.75f,e));
  // Milky Way: faint dusty band tilted across the sky
  static const vec3 pole=normalize(vec3(.42f,.55f,-.72f));float b=dot(d,pole);float w=std::exp(-sqr((b+.05f*fbm(d*3.f,3))/.13f));if(w>.01f){float cl=sat(.45f+.8f*fbm(d*6.f+vec3(3),4)),dust=smooth(-.05f,.35f,fbm(d*8.f+vec3(9),4)+.35f*std::exp(-sqr(b/.035f)));c+=mix(lightcol(.03f,262,1.f),lightcol(.045f,330,1.f),.5f+.5f*noise(d*4.f))*(.018f*w*cl*(1-.75f*dust));}
  return c;}
vec3 auroraAt(vec3 d){float az=std::atan2(d.z,d.x),el=std::asin(clampf(d.y,0,1));vec3 o(0);if(!hi.get(az,el,o))lo.get(az,el,o);return o;}
}
vec3 skySmooth(vec3 d){if(d.y<0)d=normalize(vec3(d.x,std::max(.004f,-d.y),d.z));vec3 a=auroraAt(d);float air=std::exp(-.050f/(d.y+.035f));return base(d)+a*air;}
vec3 skyFull(vec3 d){bool dn=d.y<0;if(dn)d=normalize(vec3(d.x,std::max(.004f,-d.y),d.z));vec3 a=auroraAt(d);float air=std::exp(-.050f/(d.y+.035f));float veil=1/(1+3.5f*lum(a));return (base(d)+a*air+stars(d)*(air*veil))*(dn?.5f:1.f);}
void buildSky(World&w){
  std::string key=gCache+"/auroraC_"+(gDetail<.8f?"lo":"hi");
  if(!(loadMap(key+"_a.bin",hi)&&loadMap(key+"_b.bin",lo))){printf("aurora: footprint...");fflush(stdout);Footprint F;
    // main ribbon: enters low over the left shore, swings towards us, curls back over the right mountains (U right, V away; km)
    drawRibbon(F,{{{-900,1150,.35f},{-640,900,.7f},{-400,640,1.f},{-170,470,1.15f},{40,400,1.1f},{230,410,1.2f},{350,520,1.25f},{330,660,.85f},{190,745,.50f},{40,820,.42f},{60,960,.3f}},40,150,1.15f,1.35f,.95f,3});
    drawRibbon(F,{{{-520,1150,.5f},{-300,980,.8f},{-60,930,.9f},{200,1000,.8f},{520,960,.9f},{760,800,.8f},{900,560,.5f}},30,190,1.5f,.70f,.85f,8}); // far arc on the horizon
    drawRibbon(F,{{{-700,300,.4f},{-430,190,.8f},{-180,150,1.f},{60,170,.9f},{260,120,1.f},{480,-40,.8f},{640,-260,.4f}},26,120,1.3f,.85f,.8f,15}); // overhead band (light source, vertical shot)
    drawRibbon(F,{{{-500,-120,.4f},{-200,-210,.8f},{120,-170,.7f},{420,-300,.4f}},30,140,1.6f,.5f,.7f,21}); // behind the camera: soft fill
    F.finish();printf(" integrate...");fflush(stdout);bool q=gDetail<.8f;integrate(F,hi,q?2400:6144,q?640:1400,gAuroraAz,2.3f);integrate(F,lo,q?900:2048,q?240:512,gAuroraAz,2*PI);saveMap(key+"_a.bin",hi);saveMap(key+"_b.bin",lo);printf(" done\n");}
  w.s.env=skyFull;{float g=env01("EG",2.f);w.s.envSmooth=[g](vec3 d){return skySmooth(d)*g;};}}
