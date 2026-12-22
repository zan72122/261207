// sky.cpp — sky dome computed once: clear-air gradient + ray-marched broken rain clouds lit by the low sun (no image files)
#include "world.h"
static float dens(vec3 p,bool fine){ // p in km ; layer 1.0..2.7
  float hy=(p.y-1.0f)/1.7f;if(hy<0||hy>1)return 0;vec3 q=p*vec3(.52f,.75f,.52f)+vec3(3.1f,0,8.6f);
  float base=fbm(q,3,.5f);float prof=smooth(0,.12f,hy)*smooth(1.f,.35f,hy);static const float CV=getenv("CV")?atof(getenv("CV")):-.37f;float d=base+CV+.27f*prof-.32f*hy;
  if(d<-.30f)return 0;d+=.30f*fbm(p*vec3(1.9f,2.3f,1.9f)+vec3(9),fine?4:2,.55f);return sat(d*2.6f)*prof;}
static vec3 clearSky(vec3 d){float y=std::max(0.f,d.y);float c=dot(d,SUNDIR);
  vec3 zen=oklch(.55f,.130f,254)*1.15f,mid=oklch(.76f,.110f,234)*1.30f,hor=oklch(.88f,.070f,42)*1.50f,anti=oklch(.80f,.066f,330)*1.35f;
  vec3 h=mix(anti,hor,smooth(-.6f,.75f,c));vec3 s=mix(h,mid,smooth(.03f,.17f,y));s=mix(s,zen,smooth(.16f,.70f,y));
  float g=std::max(0.f,c);s+=lightcol(.075f,72,1.f)*(.75f*std::pow(g,12.f)+2.6f*std::pow(g,90.f)+16.f*std::pow(g,900.f));return s;}
void buildSky(Scene&S){int W=gDetail<.8f?1024:2560,H=W/2;S.envW=W;S.envH=H;S.envMap.assign((size_t)W*H,vec3(0));
  std::string fn=gCache+"/sky8_"+std::to_string(W)+(getenv("CV")?std::string("_")+getenv("CV"):"")+(getenv("SC")?std::string("_")+getenv("SC"):"")+".bin";if(FILE*f=fopen(fn.c_str(),"rb")){size_t n=fread(S.envMap.data(),12,S.envMap.size(),f);fclose(f);if(n==S.envMap.size()){Scene*q=&S;S.env=[q](vec3 d){return skyColor(*q,d);};return;}}
  const vec3 sunC=lightcol(.085f,48,(getenv("SC")?atof(getenv("SC")):5.2f)),ambT=oklch(.74f,.080f,288)*1.18f,ambB=oklch(.64f,.095f,322)*.95f;
  pfor(H,[&](size_t j){for(int i=0;i<W;i++){float th=(j+.5f)/H*PI,ph=(i+.5f)/W*2*PI;vec3 d(std::sin(th)*std::cos(ph),std::cos(th),std::sin(th)*std::sin(ph));vec3 c;
      if(d.y<0){vec3 g=mix(oklch(.55f,.030f,290)*.55f,oklch(.70f,.045f,70)*.8f,smooth(-.3f,.8f,dot(d,SUNDIR)));c=mix(clearSky({d.x,0,d.z})*.8f,g,smooth(0,-.06f,d.y));}
      else{c=clearSky(d);float dy=std::max(d.y,.018f);float t0=1.0f/dy,t1=std::min(2.7f/dy,60.f);if(t0<55){const int N=56;float dt=(t1-t0)/N;vec3 L(0);float T=1;float cs=dot(d,SUNDIR);auto hg=[](float g,float c){return (1-g*g)/(4*PI*std::pow(1+g*g-2*g*c,1.5f));};float phf=.72f*hg(.62f,cs)+.28f*hg(-.22f,cs)+.02f;float tav=0,wa=0;Rng jr(j*W+i);float jt=jr.f();
          for(int k=0;k<N&&T>.01f;k++){float t=t0+(k+jt)*dt;vec3 p=d*t+vec3(0,.0f,0);float ds=dens(p,true);if(ds<=.003f)continue;float od=0;for(int q=1;q<=6;q++){float s=.05f*q*q*.5f;od+=dens(p+SUNDIR*s,false)*.05f*(q);}
            float ext=ds*7.f*dt;float be=std::exp(-od*7.f),be2=.45f*std::exp(-od*1.7f);float pw=1-std::exp(-ds*9.f);float hy=(p.y-1)/1.7f;vec3 li=sunC*((be+be2*.55f)*phf*(.35f+.65f*pw)*3.4f)+mix(ambB,ambT,sat(hy*1.4f))*.62f;float a=1-std::exp(-ext);L+=li*(T*a);tav+=t*T*a;wa+=T*a;T*=1-a;}
          if(wa>0){tav/=wa;float fog=1-std::exp(-tav*.030f);L=mix(L,clearSky(normalize(vec3(d.x,std::max(.02f,d.y*.6f),d.z)))*wa,fog);}c=c*T+L;}}
      S.envMap[j*W+i]=c;}});
  if(FILE*f=fopen(fn.c_str(),"wb")){fwrite(S.envMap.data(),12,S.envMap.size(),f);fclose(f);}
  Scene*q=&S;S.env=[q](vec3 d){return skyColor(*q,d);};}
vec3 skyColor(const Scene&S,vec3 d){float v=std::acos(clampf(d.y,-1,1))/PI*S.envH-.5f,ph=std::atan2(d.z,d.x);if(ph<0)ph+=2*PI;float u=ph/(2*PI)*S.envW-.5f;int i=(int)std::floor(u),j=(int)std::floor(v);float a=u-i,b=v-j;auto G=[&](int x,int y){return S.envMap[(size_t)std::clamp(y,0,S.envH-1)*S.envW+((x%S.envW)+S.envW)%S.envW];};return mix(mix(G(i,j),G(i+1,j),a),mix(G(i,j+1),G(i+1,j+1),a),b);}
