// props.cpp — shells, starfish and pearls left by the sea
#include "world.h"
Mesh scallop(int nu,int nv,int ribs){Mesh m=gridMesh(nu,nv,[=](float u,float v){float a=u*2-1,an=a*1.22f;float rb=std::cos(a*ribs*PI);float R=1+.030f*rb-.10f*std::pow(std::fabs(a),3.f);float r=std::pow(std::max(v,.002f),.92f)*R;float dome=.42f*std::sqrt(v)*(1-.80f*v*v)*std::cos(an*.82f);float rel=.030f*rb*smooth(0,.25f,v)*(1-.15f*v);float ear=smooth(.28f,.05f,v)*smooth(.75f,1.f,std::fabs(a));return vec3(std::sin(an)*r+ear*.13f*(a<0?-1:1),dome+rel,std::cos(an)*r);});return m;}
// spiral shell: a tube growing exponentially around its axis (axis = +z, apex away from the opening)
static Mesh whorl(float turns,float grow,float drop,int nu,int nv){Mesh m;float b=std::log(grow);auto C=[&](float t){float q=std::exp(b*(t-turns));return vec3(.52f*q*std::cos(2*PI*t),.52f*q*std::sin(2*PI*t),-drop*(q-1));};m=gridMesh(nu,nv,[&](float u,float v){float t=u*turns;float q=std::exp(b*(t-turns));vec3 c=C(t);float a=2*PI*v;vec3 er(std::cos(2*PI*t),std::sin(2*PI*t),0);float lip=smooth(.965f,1.f,u);float r=.56f*q*(1+.05f*std::cos(a*7+std::sin(t*9))*smooth(.2f,.6f,u))*(1+.035f*std::pow(std::max(0.f,std::sin(2*PI*t*9)),6.f))*(1+.12f*lip);return c+er*(r*std::cos(a))+vec3(0,0,1)*(r*1.18f*std::sin(a));});return m;}
void buildProps(World&w){Scene&S=w.s;const bool lo=gDetail<.8f;Rng r(612);
  // ---- starfish: five tapering arms joined by soft webs; rows of granules, pale margin and tips ----
  auto armD=[](vec3 p,int k){static const float len[5]={1.f,.93f,1.04f,.96f,1.02f},ben[5]={.10f,-.14f,.07f,.16f,-.08f};float a=2*PI*k/5+.12f*std::sin(k*3.1f);vec3 d(std::sin(a),0,std::cos(a)),x(d.z,0,-d.x);float u=dot(p,d),v=dot(p,x);v-=ben[k]*std::max(0.f,u)*std::max(0.f,u);float h=sat(u/len[k]);float rad=mix(.245f,.060f,std::pow(h,.80f));vec3 q(v,p.y/.60f,u-h*len[k]);return (length(q)-rad)*.60f;};
  SDF star=[=](vec3 p){float d=1e9f;for(int k=0;k<5;k++)d=smin(d,armD(p,k),.13f);return smax(d,-p.y-.05f,.05f);};
  Mesh st=cached("star1",[&]{Mesh m=meshSDF(star,{-1.2f,-.12f,-1.2f},{1.2f,.26f,1.2f},lo?.022f:.010f);m.normals();for(size_t i=0;i<m.P.size();i++){vec3 p=m.P[i];if(p.y<-.02f)continue;Vor v=worley(p*17.f,.75f);float up=smooth(-.02f,.08f,p.y);m.P[i]+=m.N[i]*(.015f*up*(1-smooth(.10f,.42f,v.f1))-.004f);}m.normals();return m;});
  Material sm;sm.name="starfish";sm.eval=[](const Hit&h,Surf&s){vec3 p=h.po;float r=length(vec2(p.x,p.z));Vor v=worley(p*17.f,.75f);float dot_=1-smooth(.12f,.34f,v.f1);float n=fbm(p*5.f,3);vec3 c=mix(oklch(.60f,.165f,36),oklch(.70f,.150f,48),sat(.5f+.8f*n));c=mix(c,oklch(.88f,.060f,62),.62f*dot_*smooth(-.02f,.06f,p.y));c=mix(c,oklch(.90f,.045f,60),smooth(.86f,1.05f,r)*.85f);c=mix(c,oklch(.84f,.070f,55),.55f*smooth(.06f,-.01f,p.y));s.base=c;s.rough=.42f;s.spec=1;s.coat=.75f;s.coatRough=.14f;s.coatIor=1.34f;s.trans=c*.10f;};int mStar=S.mat(sm);w.mStar=mStar;
  int oStar=S.object({Scene::G(st,mStar)});
  Mesh sc=scallop(lo?140:420,lo?40:120,17);int oSc=S.object({Scene::G(sc,w.mShell)});Mesh wh=whorl(6.2f,1.62f,1.75f,lo?700:1600,lo?72:128);int oWh=S.object({Scene::G(wh,w.mWhorl)});
  // every prop is lowered until it touches the bed, then sunk by `sink`
  auto place=[&](int o,const Mesh&m,float x,float z,float s,float yaw,float tilt,float roll,float sink,vec4 a){Xf R=xfT(vec3(x,0,z))*xfR({0,1,0},yaw*PI/180)*xfR({1,0,0},tilt*PI/180)*xfR({0,0,1},roll*PI/180)*xfS(s);float gap=1e9f;for(auto&p:m.P){vec3 q=R.pt(p);gap=std::min(gap,q.y-sandH(q.x,q.z));}S.inst(o,xfT(vec3(0,-gap-sink,0))*R,a);};
  place(oStar,st,-1.03f,1.60f,.074f,20,3,-2,.0015f,vec4(.4f,0,0,0));
  place(oStar,st,.34f,1.335f,.040f,-31,-4,3,.0010f,vec4(.7f,0,0,0));
  // the hero still life at the edge of the swash: an open scallop with a pearl, one lying dome-up, a spiral shell
  place(oSc,sc,-.300f,1.215f,.050f,22,-3,4,.0030f,vec4(.15f,.3f,0,0));   // dome up, fan towards us
  place(oSc,sc,-.225f,1.345f,.040f,20,196,3,.0030f,vec4(.75f,.8f,0,0));      // turned over: a dish
  place(oStar,st,-.425f,1.300f,.034f,14,3,-4,.0010f,vec4(.2f,0,0,0));place(oSc,sc,-.505f,1.225f,.026f,-38,2,0,.0020f,vec4(.65f,.6f,0,0));
  place(oWh,wh,-.352f,1.340f,.0185f,118,4,20,.0025f,vec4(.55f,.2f,0,0));
  place(oSc,sc,.655f,1.50f,.026f,70,2,0,.002f,vec4(.9f,.1f,0,0));place(oSc,sc,-.86f,1.93f,.024f,200,3,0,.002f,vec4(.25f,.9f,0,0));place(oWh,wh,.50f,1.62f,.013f,-35,6,0,.002f,vec4(.3f,.7f,0,0));
  Spheres pe;auto P=[&](float x,float z,float R,float lift=0){pe.P.push_back(vec4(x,sandH(x,z)+R*.86f+lift,z,R));};P(-.231f,1.327f,.0068f,.0050f);P(-.318f,1.378f,.0052f);P(-.306f,1.385f,.0034f);P(-.352f,1.412f,.0043f);P(-.272f,1.402f,.0040f);P(-.263f,1.398f,.0028f);P(-.196f,1.372f,.0036f);P(-.388f,1.362f,.0030f);P(-.292f,1.448f,.0032f);P(-.468f,1.372f,.0033f);S.add(pe,w.mPearl);
  // broken shell grit strewn along the last tide line
  {Mesh ch=gridMesh(5,5,[](float u,float v){float x=u*2-1,z=v*2-1;return vec3(x*(1-.3f*z*z),.35f*(1-x*x*.7f-z*z*.4f),z*(1-.35f*x*x));});int oc=S.object({Scene::G(ch,w.mShell)});int n=0;for(int k=0;k<9000&&n<420;k++){float x=r.f(-2.2f,2.2f),z=r.f(.95f,2.6f);if(waterDepth(x,z)>0)continue;float d=noise(vec3(x*2.1f,3,z*4.3f))+.6f*noise(vec3(x*9,5,z*9));if(r.f()>sat(d*1.1f-.10f))continue;float s=.0011f*std::pow(r.f(.03f,1.f),-.45f);S.inst(oc,xfT(vec3(x,sandH(x,z)-.1f*s,z))*xfR({0,1,0},r.f(0,6.28f))*xfR({1,0,0},r.f(-.5f,.5f)+(r.f()<.4f?PI:0))*xfS(s),vec4(r.f(),r.f(),0,0));n++;}}
}
