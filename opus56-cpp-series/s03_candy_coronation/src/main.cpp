// main.cpp — scene assembly, lighting, shot list, CLI
#include "world.h"
#include "human.h"
#include <sys/stat.h>
vec3 palmPoint();
struct Shot{Camera c;const char*desc;};
static std::map<std::string,Shot> shots(){std::map<std::string,Shot> m;const vec3 P=PRINCESS_POS;auto C=[](vec3 p,vec3 a,float fov,int w,int h,float ap,float ex=.60f){Camera c;c.pos=p;c.at=a;c.fov=fov;c.w=w;c.h=h;c.aperture=ap;c.focus=length(a-p);c.exposure=ex;return c;};
  m["full"]={C({envF("CX",.95f),envF("CY",1.30f),envF("CZ",5.35f)},{envF("AX",-.34f),envF("AY",1.46f),-.5f},envF("CF",37.f),2240,1260,.005f,.55f),"全景：戴冠式"};
  m["princess"]={C(P+vec3(.30f,1.34f,3.6f),P+vec3(.0f,1.075f,0),23.0f,1440,1800,.008f,.56f),"プリンセス寄り"};
  m["portrait"]={C(P+vec3(.24f,1.60f,1.75f),P+vec3(.02f,1.545f,.06f),16.5f,1440,1800,.005f,.60f),"顔の寄り"};
  m["crown"]={C(P,P,10.3f,1800,1350,.0042f),"溶ける冠の寄り"};
  m["palm"]={C(P,P,10.5f,1500,1500,.0042f),"掌に落ちる飴"};
  m["sweets"]={C({envF("CX",-.52f),envF("CY",.78f),envF("CZ",2.50f)},{envF("AX",-2.29f),envF("AY",.47f),envF("AZ",.36f)},envF("CF",29.f),1800,1200,.0068f,.55f),"グミの近衛"};m["sweets"].c.focus=2.55f; // sharp from the red guard to the lemon one
  m["cake"]={C({1.25f,.62f,3.0f},{1.02f,.37f,1.0f},26.f,1800,1200,.008f,.56f),"ガナッシュの壇"};
  m["dress"]={C(P+vec3(-.2f,1.2f,3.6f),P+vec3(0,.80f,0),32,1000,1200,0),"dress test"};
  for(const char*n:{"headF","head34","headR","headP","headL"})m[n]=m["portrait"];
  return m;}
static void aim(Scene&s,vec3 c,vec3 t,float hw,float hh,vec3 L,float spread){vec3 d=normalize(t-c),u=normalize(cross(vec3(0,1,0),d)),v=cross(d,u);s.quad(c,u*hw,v*hh,L,false,spread);} // emits toward t
static void lights(World&w,const std::string&look){Scene&s=w.s;auto E=envF;const vec3 F=PRINCESS_POS+vec3(0,1.50f,0);
  if(look=="studio"){ // neutral beauty light for face / hair / dress development
    s.sun.E=vec3(0);aim(s,F+vec3(1.5f,1.1f,2.2f),F,.62f,.62f,lightcol(.022f,68,E("KI",26.f)),1);aim(s,F+vec3(-2.2f,.2f,2.2f),F,1.1f,1.1f,lightcol(.028f,285,E("FI",2.6f)),1);aim(s,F+vec3(-1.5f,1.2f,-1.9f),F,.5f,.8f,lightcol(.045f,62,E("RI",22.f)),1);
    s.env=[](vec3 d){return mix(lightcol(.02f,300,.22f),lightcol(.02f,270,.55f),smooth(-.6f,.9f,d.y));};s.haze=0;
  }else{
    s.sun.dir=normalize(vec3(-E("SX",.60f),E("SY",.36f),-E("SZ",.74f)));s.sun.sinA=.014f;s.sun.cosA=std::sqrt(1-s.sun.sinA*s.sun.sinA);s.sun.E=lightcol(.075f,60,E("SI",20.f));
    aim(s,vec3(E("KX",3.3f),E("KY",3.7f),E("KZ",3.4f)),F,E("KS",.85f),E("KS",.85f),lightcol(E("KC",.020f),62,E("KI",50.f)),.5f);
    aim(s,F+vec3(E("OX",.75f),E("OY",.62f),E("OZ",2.7f)),F,.26f,.36f,lightcol(.018f,70,E("OI",9.f)),.8f); // eye light
    aim(s,vec3(-3.6f,2.2f,4.2f),F,1.4f,1.2f,lightcol(.045f,310,E("FI",2.4f)),.8f);
    s.env=[](vec3 d){float y=d.y;static const float eb=envF("EB",.62f);vec3 zen=lightcol(.085f,284,.34f*eb),mid=lightcol(.090f,318,.62f*eb),low=lightcol(.095f,345,1.05f*eb),hor=lightcol(.075f,18,1.55f*eb),gr=lightcol(.055f,330,.50f*eb);
      vec3 c=mix(hor,low,smooth(.0f,.13f,y));c=mix(c,mid,smooth(.10f,.34f,y));c=mix(c,zen,smooth(.28f,.80f,y));c=mix(gr,c,smooth(-.12f,.02f,y));static const vec3 sd=normalize(vec3(-.60f,.30f,-.74f));float g=std::max(0.f,dot(d,sd));c+=lightcol(.085f,38,1.f)*(.55f*std::pow(g,18.f)+4.f*std::pow(g,120.f));
      {float el=std::max(.05f,y);vec3 q(d.x/el*.9f,d.z/el*.9f,1);float f=fbm(vec3(q.x*.8f+q.y*.3f,q.y*2.1f,3)+vec3(.8f*noise(q*.7f)),4);float k=smooth(-.15f,.75f,f)*smooth(.10f,.26f,y)*(1-smooth(.45f,.85f,y));c=mix(c,lightcol(.070f,335,1.00f*eb),.32f*k);} // high wisps
      return c;};
    s.haze=E("HZ",.004f);s.hazeCol=oklch(.95f,.03f,50);}
  for(auto&q:s.quads){vec3 c=F;if(dot(c-q.c,q.n)<0){q.n=-q.n;std::swap(q.u,q.v);}}
}
int main(int argc,char**argv){std::string shot="full",parts="all",mode="render",look="scene";RenderOpts o;float ex=-1;for(int i=1;i<argc;i++){std::string a=argv[i];auto nx=[&]{if(i+1>=argc){printf("%s needs a value\n",a.c_str());exit(1);}return std::string(argv[++i]);};
    if(a=="--shot")shot=nx();else if(a=="--parts")parts=nx();else if(a=="--look")look=nx();else if(a=="--spp")o.spp=atoi(nx().c_str());else if(a=="--scale")o.scale=atof(nx().c_str());else if(a=="--out")o.out=nx();else if(a=="--crop"){o.cx0=atof(nx().c_str());o.cy0=atof(nx().c_str());o.cx1=atof(nx().c_str());o.cy1=atof(nx().c_str());}
    else if(a=="--detail")gDetail=atof(nx().c_str());else if(a=="--exposure")ex=atof(nx().c_str());else if(a=="--time")o.timeLimit=atof(nx().c_str());else if(a=="--photons")o.photons=atof(nx().c_str());else if(a=="--photonr")o.photonR=atof(nx().c_str());else if(a=="--adaptive")o.adaptive=atof(nx().c_str());else if(a=="--cache")gCache=nx();else if(a=="--post")mode="post";else if(a=="--bloom")o.bloom=atof(nx().c_str());else if(a=="--depth")o.maxDepth=atoi(nx().c_str());else if(a=="--data")gData=nx();else if(a=="--nodenoise")o.denoise=false;else if(a=="--clamp")o.clamp=atof(nx().c_str());
    else {printf("unknown %s\n",a.c_str());return 1;}}
  mkdir(gCache.c_str(),0755);auto sh=shots();if(!sh.count(shot)){printf("no shot\n");return 1;}Camera c=sh[shot].c;if(ex>0)c.exposure=ex;
  if(shot.rfind("head",0)==0){Human&H=princess().H;Xf hd=H.world*H.B[H.b("head")].G;vec3 cen=(princess().eyeC[0]+princess().eyeC[1])*.5f;vec3 f=normalize(hd.vec({0,0,1})),u=normalize(hd.vec({0,1,0})),r=normalize(hd.vec({1,0,0}));cen=cen-u*envF("HD",.022f)+f*(-.01f);float a=shot=="headF"?0:(shot=="headP"?90:(shot=="headL"?-38:(shot=="headR"?60:32)));a*=PI/180;c.at=cen;c.pos=cen+(f*std::cos(a)+r*std::sin(a))*1.6f+u*envF("HU",0);c.up=u;c.fov=envF("HF",10.5f);c.w=900;c.h=1000;c.aperture=0;c.focus=1;if(ex<=0)c.exposure=.62f;}
  if(shot=="crown"){setenv("GAZE","1",0);setenv("GX",".40",0);setenv("GY",".03",0);}
  if(shot=="portrait"){setenv("GAZE","1",0);setenv("GX",".285",0);setenv("GY","-.015",0);} // she meets the viewer's eyes in the close portrait
  if(shot=="portrait"||shot=="crown"){Human&H=princess().H;Xf hd=H.world*H.B[H.b("head")].G;vec3 cen=(princess().eyeC[0]+princess().eyeC[1])*.5f;vec3 f=hd.vec({0,0,1}),r=hd.vec({1,0,0});f=normalize(vec3(f.x,0,f.z));r=normalize(vec3(r.x,0,r.z));bool po=shot=="portrait";float a=envF("PA",po?16.f:22.f)*PI/180;c.at=cen+vec3(0,envF("PV",po?.012f:.140f),0)+r*envF("PH",po?.026f:.020f);vec3 d=f*std::cos(a)+r*std::sin(a);c.pos=cen+d*(po?1.9f:1.25f)+vec3(0,envF("PU",po?-.03f:.05f),0);c.focus=length(cen+f*(po?.02f:.08f)-c.pos);if(ex<=0)c.exposure=.60f;}
  if(shot=="palm"){princess();vec3 t=palmPoint()+vec3(envF("PH",.004f),envF("PV",.034f),0);c.at=t;c.pos=t+normalize(vec3(envF("PX",-.55f),envF("PU",1.15f),1.f))*1.10f;c.focus=length(palmPoint()+vec3(0,.01f,.0f)-c.pos);}
  if(mode=="post"){postProcess(o.out,c.exposure,o.bloom,o.out+".png");return 0;}
  World w;buildMaterials(w);auto has=[&](const char*p){return parts=="all"||parts.find(p)!=std::string::npos;};
  if(has("palace"))buildPalace(w);if(has("candy"))buildCandy(w);if(has("castle"))buildCastle(w);if(has("clouds"))buildClouds(w);if(has("chand"))buildChandelier(w);
  if(has("prin")||has("face")||has("hair")||has("dress")||has("crown"))buildPrincess(w,parts);
  if(o.photons>0){Xf X=princess().H.world*princess().H.B[princess().H.b("head")].G;vec3 cr=(princess().eyeC[0]+princess().eyeC[1])*.5f+normalize(X.vec({0,1,0}))*.12f;w.s.causticTargets={{cr,.21f},{palmPoint()+vec3(0,.05f,0),.09f}};if(shot=="full"||shot=="sweets")for(vec3 g:{vec3(2.02f,.3f,1.42f),vec3(-2.42f,.3f,1.02f),vec3(-3.02f,.3f,.05f),vec3(2.98f,.3f,.08f)})w.s.causticTargets.push_back({g,.40f});}
  // a small strip box over the hand gives the syrup its crisp window highlight; and lifts the shaded palm a little
  if(shot=="palm"){vec3 t=palmPoint();aim(w.s,t+vec3(envF("SBX",-.10f),.92f,envF("SBZ",.30f)),t,envF("SBW",.10f),.045f,lightcol(.020f,72,envF("SBI",60.f)),.8f);aim(w.s,t+vec3(-.42f,.80f,.02f),t,.03f,.12f,lightcol(.030f,64,envF("SBJ",40.f)),.8f);}
  lights(w,look);renderScene(w.s,c,o);return 0;}
