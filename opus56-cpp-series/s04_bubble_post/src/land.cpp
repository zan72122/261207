// land.cpp — the flower valley: height field all the way round the camera (the bubbles mirror what is behind it too), river, far mountains
#include "world.h"
float riverX(float z){float t=std::max(0.f,-z);return 5.5f+(4.f+.055f*std::min(t,420.f))*std::sin(t*.036f-.55f)+.05f*std::min(t,300.f);}
static float segD(vec2 p,vec2 a,vec2 b,float&t){vec2 e=b-a,q=p-a;t=sat(dot(q,e)/dot(e,e));vec2 r=q-e*t;return std::sqrt(dot(r,r));}
static float shoulder(float x,float z){ // the near ridge: from behind the camera to the post-master's knoll and on along the left slope
  static const float P[][4]={{7,17,1.3f,6},{-.8f,3.4f,.42f,2.2f},{-3.25f,-5.6f,.62f,1.6f},{-15,-15,1.2f,3},{-46,-24,5,6}};float h=-1e9f;for(int i=0;i<4;i++){float t;float d=segD({x,z},{P[i][0],P[i][1]},{P[i+1][0],P[i+1][1]},t);t=t*t*(3-2*t);float e=std::max(0.f,d-mix(P[i][3],P[i+1][3],t));float q=e<4?.075f*e*e:.075f*16+.6f*(e-4);h=std::max(h,mix(P[i][2],P[i+1][2],t)-q);}return h;}
constexpr float landCastleY=10.f; // level pad under the castle
float landH(float x,float z){float t=-z,xr=riverX(z),d=std::fabs(x-xr),W=9+.045f*std::max(0.f,std::min(t,600.f));float a=std::max(0.f,d-W);float side=x<xr?1.f:1.25f;
  float hill=(34+12*noise({x/190,1,z/190}))*side*(1-std::exp(-std::pow(a/82.f,1.35f)));float R=std::sqrt(x*x+z*z);
  float und=smooth(0,60,a)*(5.5f*noise({x/46,5,z/46})+1.6f*noise({x/17,9,z/17}))+.10f*noise({x/2.6f,2,z/2.6f})*smooth(4,20,R);
  float h=-7.2f+hill+und-.9f*std::exp(-sqr(d/(2.6f+.012f*std::min(std::max(t,0.f),400.f))));
  float back=.8f+.055f*std::max(0.f,z-14)+4.f*smooth(20,90,z)*noise({x/40,3,z/40})+13*smooth(40,190,z);if(z>6)h=mix(h,std::max(h,back),smooth(6,20,z));
  {float cd=length(vec2(x-CASTLE.x,(z-CASTLE.z)*.8f));h+=13*std::exp(-sqr(cd/46.f));h=mix(h,std::max(h,landCastleY),1-smooth(18,34,cd));}
  h=smax(h,shoulder(x,z)+.09f*noise({x*.55f,2,z*.55f}),1.6f);
  if(R>420){float m=smooth(420,1500,R);float rd=0,am=.5f;vec3 q(x/1250+3.1f,0,z/1250+1.7f);for(int i=0;i<7;i++){float n=1-std::fabs(noise(q))*1.9f;rd+=am*n*n;q=q*2.07f+vec3(5.3f,1.1f,2.7f);am*=.47f;}float az=std::atan2(x-40,-z);float mask=.62f+.38f*std::cos(az*2.f+.5f);h+=m*(470*rd*std::sqrt(rd)*mask-40);}
  return h;}
vec3 landN(float x,float z,float e){return normalize(vec3(landH(x-e,z)-landH(x+e,z),2*e,landH(x,z-e)-landH(x,z+e)));}
vec3 floraColour(int c,float j){switch(c){case 0:return oklch(.76f,.135f,352+8*j);case 1:return oklch(.93f,.030f,350);case 2:return oklch(.60f,.190f,352+6*j);case 3:return oklch(.68f,.125f,258+8*j);case 4:return oklch(.66f,.195f,36+8*j);case 5:return oklch(.86f,.150f,95);case 6:return oklch(.60f,.135f,302+8*j);default:return oklch(.94f,.022f,95);}}
FloraMix floraAt(float x,float z){FloraMix f{0,0,0,0};float R=length(vec2(x,z-6)),xr=riverX(z);float d=std::fabs(x-xr);float wet=2.4f+.012f*std::max(0.f,-z);float dn=smooth(wet,wet+2.5f,d);
  if(R<13){float n=noise({x*.34f+4,1,z*.34f})+.3f*noise({x*1.1f,6,z*1.1f}),m=noise({x*.7f,8,z*.7f});f.cls=n<-.30f?3:(n<-.10f?7:(n<.24f?0:(n<.42f?2:4)));f.cls2=m<-.2f?1:(m<.05f?7:(m<.3f?6:5));f.mix2=.45f;f.dens=dn*(.70f+.40f*smooth(-.4f,.3f,noise({x*.55f,3,z*.55f})));return f;}
  // a patchwork of meadows: each cell one species, green seams between; the slope across the river is planted in stripes (Biei / Furano style)
  static const int fam[4][4]={{0,1,2,0},{6,3,6,1},{5,4,7,5},{7,0,1,3}};
  if(x>xr+16&&z<-26&&z>-215&&std::fabs(noise({x/70,5,z/70}))<.62f){int k=(int)std::floor(x/5.f);static const int st[]={6,6,1,0,2,8,5,5,4,8,7,3};int c=st[((k%12)+12)%12];float edge=smooth(16,21,x-xr)*smooth(-26,-34,z)*smooth(-215,-200,z);if(c==8){f.cls=7;f.cls2=7;f.dens=.03f;}else{f.cls=f.cls2=c;f.dens=dn*edge;}f.mix2=0;return f;}
  vec3 wp(x/34+.35f*noise({x/21,2,z/21}),1.7f,z/58+.35f*noise({x/25,7,z/25}));Vor v=worley(wp);float reg=noise({x/120+3,4,z/160})+.25f*(v.id.x-.5f);int rg=reg<-.16f?1:(reg<.10f?0:(reg<.28f?3:2));f.cls=fam[rg][std::min(3,(int)(v.id.y*4))];f.cls2=fam[rg][std::min(3,(int)(v.id.z*4))];f.mix2=.22f;
  dn*=smooth(.03f,.13f,v.f2-v.f1);
  f.dens=dn*mix(.55f,1.f,smooth(-.35f,.05f,noise({x/23+9,4,z/37})));float h=landH(x,z);f.dens*=1-smooth(26,40,h);return f;}
void buildLand(World&w){Scene&S=w.s;const vec3 C(0,0,5.f);int NA=gDetail<.8f?1100:2600,NR=gDetail<.8f?560:1300;float r0=.25f,r1=7000;
  Mesh m;m.P.resize((size_t)NA*(NR+1));pfor(NR+1,[&](size_t j){float r=r0*std::pow(r1/r0,j/float(NR));for(int i=0;i<NA;i++){float a=2*PI*i/NA;/* denser towards -z */a+=.55f*std::sin(a);float x=C.x+r*std::sin(a),z=C.z-r*std::cos(a);m.P[j*NA+i]={x,landH(x,z),z};}},8);
  for(int j=0;j<NR;j++)for(int i=0;i<NA;i++){uint32_t a=j*NA+i,b=j*NA+(i+1)%NA;m.quad(a,b,b+NA,a+NA);}{uint32_t c=m.P.size();m.P.push_back({C.x,landH(C.x,C.z),C.z});for(int i=0;i<NA;i++)m.F.push_back({c,(uint32_t)((i+1)%NA),(uint32_t)i});}m.normals();if(m.N[0].y<0){for(auto&f:m.F)std::swap(f[1],f[2]);for(auto&n:m.N)n=-n;}
  Material g;g.name="land";g.eval=[](const Hit&h,Surf&s){vec3 p=h.p;float R=length(vec2(p.x,p.z-5));float n1=fbm(p*.9f,3),n2=fbm(p*.045f,4);float sl=h.ns.y;
    vec3 c=mix(oklch(.50f,.112f,136),oklch(.66f,.125f,118),sat(.45f+.55f*n2+.25f*n1));c=mix(c,oklch(.40f,.075f,95),.35f*smooth(.1f,.6f,fbm(p*3.1f,3))*(1-smooth(10,60,R)));
    if(R>55&&p.y<44){FloraMix f=floraAt(p.x,p.z);float sp=noise(vec3(p.x*1.7f,0,p.z*1.7f));int cl=(.5f+.5f*sp)<f.mix2?f.cls2:f.cls;float cov=f.dens*smooth(55,130,R)*(.50f+.22f*noise(vec3(p.x*.8f,3,p.z*.8f)));c=mix(c,floraColour(cl,.5f)*.92f,sat(cov));}
    float fo=smooth(30,60,p.y+26*noise({p.x/70,3,p.z/70}))*(1-smooth(150,230,p.y+60*noise({p.x/120,3,p.z/120})));c=mix(c,oklch(.40f,.072f,150),fo*.85f*smooth(110,300,R));
    float ro=smooth(.86f,.70f,sl+.10f*n2)*smooth(60,200,p.y);vec3 rock=mix(oklch(.50f,.030f,280),oklch(.64f,.035f,60),sat(.5f+n2+.4f*fbm(p*.02f,3)));c=mix(c,rock,sat(ro+smooth(190,270,p.y+50*n2)));
    float sn=smooth(230,330,p.y+70*fbm(p*.012f,4))*smooth(.50f,.72f,sl);c=mix(c,oklch(.955f,.014f,255),sn);
    s.base=c;s.rough=.8f;s.spec=.3f;if(R<60)s.n=bump(h.ns,p,std::max(.004f,h.pix),[&](vec3 q){return .02f*fbm(q*6.f,3);});else if(p.y>30)s.n=bump(h.ns,p,std::max(.4f,h.pix),[&](vec3 q){return (p.y>120?3.2f:1.6f)*fbm(q*(1/9.f),3);});};S.add(m,S.mat(g));
  // river: a ribbon of nearly opaque water with real ripples in its normal field
  Mesh r;int NZ=1500;for(int j=0;j<=NZ;j++){float t=j/float(NZ);float z=mix(24.f,-640.f,std::pow(t,1.6f));float x=riverX(z),W=6+.03f*std::max(0.f,-z);for(int i=0;i<=6;i++)r.P.push_back({x+W*(i/3.f-1),-7.62f,z});}for(int j=0;j<NZ;j++)for(int i=0;i<6;i++){uint32_t a=j*7+i;r.quad(a,a+1,a+8,a+7);}r.normals();if(r.N[0].y<0){for(auto&f:r.F)std::swap(f[1],f[2]);for(auto&n:r.N)n=-n;}
  Material wa;wa.name="river";wa.eval=[](const Hit&h,Surf&s){vec3 p=h.p;s.base=mix(oklch(.42f,.075f,205),oklch(.60f,.085f,190),sat(.5f+fbm(p*.4f,3)));s.rough=.05f+.4f*smooth(.02f,.3f,h.pix);s.spec=1;s.ior=1.33f;float k=1-smooth(.02f,.25f,h.pix);s.n=bump(h.ns,p,std::max(.01f,h.pix),[&](vec3 q){return .010f*noise(vec3(q.x*2.2f,0,q.z*1.2f))+.006f*k*noise(vec3(q.x*6.f,4,q.z*3.5f));});};S.add(r,S.mat(wa));}
