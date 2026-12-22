// pool.cpp — the water surface (rings from drips, waves from the plunge), the pale rippled bed and its pebbles
#include "world.h"
std::vector<vec4>& ripples(){static std::vector<vec4> v;return v;}
float waterH(float x,float z){float h=0;vec2 f(x-FALL_X,z-(FALL_Z+.35f));f.x*=.75f;float d=std::max(.2f,length(f)-1.2f);float w1=.45f;h+=.016f*std::exp(-d/2.4f)*std::sin(2*PI*d/w1+2.5f*noise({x*1.1f,0,z*1.1f}));h+=.0085f*std::exp(-d/5.f)*std::sin(2*PI*d/.27f+4*noise({x*1.7f,3,z*1.7f}));
  h+=.0042f*fbm({x*2.3f,1.5f,z*2.9f},3)+.0014f*noise({x*9.f,4,z*11.f})+.00045f*noise({x*24.f,7,z*27.f});h+=.012f*std::exp(-d/1.1f)*fbm({x*7.f,8,z*7.f},3);
  for(auto&c:ripples()){float r=length(vec2(x-c.x,z-c.y));if(r>c.z+.35f)continue;float R0=c.z,w=.026f+.022f*std::min(1.f,R0*2.5f);float env=std::exp(-sqr((r-R0)/(.040f+.16f*R0)))*smooth(R0+.10f,R0-.02f,r)+std::exp(-sqr((r-R0)/.03f));h+=c.w*std::cos((r-R0)*2*PI/w)*std::min(1.f,env)*std::min(1.f,r/.012f);}
  return h;}
float bedH(float x,float z){float b=-.62f-.30f*smooth(-1.f,-5.f,z)+.05f*fbm({x*.9f,2,z*.9f},3);b+=.36f*smooth(1.35f,.55f,length(vec2((x+2.3f),(z-1.05f)*.72f)))+.40f*smooth(1.5f,.6f,length(vec2((x-2.45f),(z+.55f)*.62f)));b+=.28f*smooth(1.6f,3.3f,z);
  float a=x*.75f+z*.65f+.35f*fbm({x*1.3f,5,z*1.3f},2);b+=.0085f*(1-std::fabs(std::sin(a*2*PI/.135f)))+.004f*noise({x*7.f,1,z*7.f});return b;}
float floorHeight(float x,float z){return waterH(x,z);}
static std::vector<float> axis(float lo,float a,float b,float hi,float fine,float grow){std::vector<float> v,l,r;for(float x=a;x<=b;x+=fine)v.push_back(x);float s=fine,x=a;while(x>lo){s=std::min(s*grow,.045f);x-=s;l.push_back(x);}s=fine;x=v.back();while(x<hi){s=std::min(s*grow,.045f);x+=s;r.push_back(x);}std::reverse(l.begin(),l.end());l.insert(l.end(),v.begin(),v.end());l.insert(l.end(),r.begin(),r.end());return l;}
static Mesh terrain(const std::vector<float>&X,const std::vector<float>&Z,float(*f)(float,float)){Mesh m;size_t U=X.size(),V=Z.size();m.P.resize(U*V);pfor(V,[&](size_t j){for(size_t i=0;i<U;i++)m.P[j*U+i]={X[i],f(X[i],Z[j]),Z[j]};});for(size_t j=0;j+1<V;j++)for(size_t i=0;i+1<U;i++){uint32_t a=j*U+i;m.quad(a,a+U,a+U+1,a+1);}m.normals();return m;}
void buildPool(World&w){Scene&S=w.s;float k=gDetail<.8f?2.2f:1.f;
  Mesh wm=terrain(axis(-11,-2.2f,2.4f,11,.0072f*k,1.05f),axis(-11.5f,-1.6f,2.9f,6.5f,.0072f*k,1.05f),waterH);S.add(wm,w.mWater);
  Material m;m.name="bed";m.eval=[](const Hit&h,Surf&s){vec3 p=h.p;float n=fbm(p*2.1f,4),g=fbm(p*60.f,3);vec3 c=mix(oklch(.80f,.045f,60),oklch(.92f,.028f,78),sat(.5f+.7f*n+.25f*g));c=mix(c,oklch(.86f,.050f,355),.35f*smooth(-.1f,.5f,fbm(p*1.2f+vec3(12),3)));s.base=c;s.rough=.7f;s.spec=.4f;s.n=bump(h.ns,p,std::max(.0008f,h.pix),[](vec3 q){return .0016f*fbm(q*90.f,3);});};w.mBed=S.mat(m);
  S.add(terrain(axis(-10,-2.2f,2.4f,10,.016f*k,1.06f),axis(-11,-1.6f,2.9f,6.5f,.016f*k,1.06f),bedH),w.mBed);
  // smooth pastel pebbles
  Material q;q.name="pebble";q.eval=[](const Hit&h,Surf&s){float j=h.ia.x;static const float H[7]={12,45,88,150,205,255,310};int k=(int)h.ia.y%7;vec3 c=oklch(.80f+.12f*j,.045f+.030f*h.ia.z,H[k]);float v=ridged(h.po*2.2f+vec3(j*30),3);c=mix(c,oklch(.93f,.018f,80),.55f*smooth(.45f,.62f,v));s.base=c*(1+.12f*noise(h.po*5.f));s.rough=.35f;s.spec=1;s.coat=.5f;};int mq=S.mat(q);
  std::vector<int> ob;for(int k2=0;k2<5;k2++){Mesh b=lathe({{1e-5f,-1},{.38f,-.93f},{.71f,-.71f},{.93f,-.38f},{1,0},{.93f,.38f},{.71f,.71f},{.38f,.93f},{1e-5f,1}},24);for(auto&p:b.P)p*=1+.22f*noise(p*1.1f+vec3(k2*9.f));b.normals();ob.push_back(S.object({Scene::G(b,mq)}));}
  Rng r(17);for(int i=0,n=0;i<60000&&n<1300;i++){float x=r.f(-3.4f,3.2f),z=r.f(-3.2f,2.7f);float cl=fbm({x*1.4f,17,z*1.4f},3);if(r.f()>smooth(-.05f,.45f,cl)+.04f)continue;n++;float sc=.009f+.030f*std::pow(r.f(),3.2f);S.inst(ob[r.i(5)],xfT({x,bedH(x,z)+sc*.15f,z})*xfR({0,1,0},r.f(0,6.28f))*xfR({1,0,0},r.f(-.3f,.3f))*xfS(vec3(sc*r.f(.8f,1.3f),sc*r.f(.45f,.7f),sc)),vec4(r.f(),r.i(7),r.f(),0));}
}
