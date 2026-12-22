// post.cpp — bloom, AgX-style tone curve, OKLCH grade (no pure white/black/neutral grey), PNG writer, colour audit
#include "scene.h"
#include <zlib.h>
static float envf(const char*n,float d){const char*v=getenv(n);return v?atof(v):d;}
static bool readRaw(const std::string&fn,int&w,int&h,std::vector<vec3>&c){FILE*f=fopen(fn.c_str(),"rb");if(!f)return false;if(fread(&w,4,1,f)!=1||fread(&h,4,1,f)!=1){fclose(f);return false;}c.resize((size_t)w*h);size_t n=fread(c.data(),12,c.size(),f);fclose(f);return n==c.size();}
static void writePNG(const std::string&fn,int w,int h,const std::vector<uint8_t>&rgb){
  std::vector<uint8_t> raw;raw.reserve((size_t)(w*3+1)*h);for(int y=0;y<h;y++){raw.push_back(y?2:0);for(int x=0;x<w*3;x++){int v=rgb[(size_t)y*w*3+x];if(y)v-=rgb[(size_t)(y-1)*w*3+x];raw.push_back((uint8_t)v);}}
  uLongf cl=compressBound(raw.size());std::vector<uint8_t> z(cl);compress2(z.data(),&cl,raw.data(),raw.size(),6);FILE*f=fopen(fn.c_str(),"wb");auto be=[](uint32_t v){return std::array<uint8_t,4>{uint8_t(v>>24),uint8_t(v>>16),uint8_t(v>>8),uint8_t(v)};};
  auto chunk=[&](const char*t,const uint8_t*d,uint32_t n){auto L=be(n);fwrite(L.data(),1,4,f);fwrite(t,1,4,f);if(n)fwrite(d,1,n,f);uint32_t c=crc32(0,(const uint8_t*)t,4);if(n)c=crc32(c,d,n);auto C=be(c);fwrite(C.data(),1,4,f);};
  const uint8_t sig[8]={137,80,78,71,13,10,26,10};fwrite(sig,1,8,f);uint8_t hd[13];auto a=be(w),b=be(h);memcpy(hd,a.data(),4);memcpy(hd+4,b.data(),4);hd[8]=8;hd[9]=2;hd[10]=hd[11]=hd[12]=0;chunk("IHDR",hd,13);chunk("IDAT",z.data(),cl);chunk("IEND",nullptr,0);fclose(f);}
static void blur(std::vector<vec3>&a,int w,int h,float s){int r=std::max(1,int(s*2.5f));std::vector<float> k(2*r+1);float t=0;for(int i=-r;i<=r;i++)t+=k[i+r]=gauss(i,s);for(auto&x:k)x/=t;std::vector<vec3> b(a.size());
  pfor(h,[&](size_t y){for(int x=0;x<w;x++){vec3 c(0);for(int i=-r;i<=r;i++)c+=a[y*w+std::clamp(x+i,0,w-1)]*k[i+r];b[y*w+x]=c;}});pfor(h,[&](size_t y){for(int x=0;x<w;x++){vec3 c(0);for(int i=-r;i<=r;i++)c+=b[(size_t)std::clamp((int)y+i,0,h-1)*w+x]*k[i+r];a[y*w+x]=c;}});}
static void addBloom(std::vector<vec3>&c,int w,int h,float amt){if(amt<=0)return;std::vector<vec3> acc(c.size());float wt[5]={.34f,.26f,.18f,.13f,.09f};float base=std::max(w,h)/1600.f;
  for(int l=0;l<5;l++){int f=1<<(l+1);int W=std::max(1,w/f),H=std::max(1,h/f);std::vector<vec3> d((size_t)W*H);pfor(H,[&](size_t y){for(int x=0;x<W;x++){vec3 s(0);int n=0;for(int j=0;j<f;j+=std::max(1,f/4))for(int i=0;i<f;i+=std::max(1,f/4)){vec3 q=c[(size_t)std::min(h-1,(int)y*f+j)*w+std::min(w-1,x*f+i)];float m=maxc(q);if(m>40)q*=40/m;s+=q;n++;}d[y*W+x]=s/float(n);}});
    blur(d,W,H,2.2f*std::max(.6f,base));pfor(h,[&](size_t y){for(int x=0;x<w;x++){float u=(x+.5f)/f-.5f,v=(y+.5f)/f-.5f;int i=std::floor(u),j=std::floor(v);float a=u-i,b=v-j;auto G=[&](int p,int q){return d[(size_t)std::clamp(q,0,H-1)*W+std::clamp(p,0,W-1)];};acc[y*w+x]+=mix(mix(G(i,j),G(i+1,j),a),mix(G(i,j+1),G(i+1,j+1),a),b)*wt[l];}});}
  for(size_t i=0;i<c.size();i++)c[i]=c[i]*(1-amt)+acc[i]*amt;}
static const float gCon=envf("CON",1.82f),gSat=envf("SAT",1.36f);
// diffraction glint of very bright points: four slim arms (recursive filters along the image axes) plus two faint diagonals
static void addGlint(std::vector<vec3>&c,int w,int h,float ex,float amt){if(amt<=0)return;std::vector<vec3> b(c.size()),acc(c.size());pfor(c.size(),[&](size_t i){vec3 v=c[i]*ex;float m=maxc(v);float k=smooth(5.f,16.f,m);b[i]=m>0?v*(k*std::min(m,14.f)/m/ex):vec3(0);},4096);
  float len=std::max(w,h)*.0105f;auto run=[&](int dx,int dy,float a,float g){int n=std::max(w,h);(void)n;auto line=[&](int x,int y){vec3 s(0);while(x>=0&&y>=0&&x<w&&y<h){size_t i=(size_t)y*w+x;acc[i]+=s*g;s=(s+b[i])*a;x+=dx;y+=dy;}};
    if(dy==0)pfor(h,[&](size_t y){line(dx>0?0:w-1,y);});else if(dx==0)pfor(w,[&](size_t x){line(x,dy>0?0:h-1);},32);else{for(int x=0;x<w;x++)line(x,dy>0?0:h-1);for(int y=(dy>0?1:0);y<(dy>0?h:h-1);y++)line(dx>0?0:w-1,y);}};
  for(int e=0;e<2;e++){float L=e?len*.38f:len,a=std::exp(-1.f/L),g=amt*(e?1.1f:.55f)/L*4.f;for(int s=-1;s<=1;s+=2){run(s,0,a,g);run(0,s,a,g);}}
  {float L=len*.30f,a=std::exp(-1.f/L),g=amt*.35f/L*4.f;for(int s=-1;s<=1;s+=2)for(int t=-1;t<=1;t+=2)run(s,t,a,g);}
  for(size_t i=0;i<c.size();i++)c[i]+=acc[i];}
static vec3 agx(vec3 c){c=vmax(c,vec3(1e-8f));vec3 v(.842479062253094f*c.x+.0784335999999992f*c.y+.0792237451477643f*c.z,.0423282422610123f*c.x+.878468636469772f*c.y+.0791661274605434f*c.z,.0423756549057051f*c.x+.0784336f*c.y+.879142973793104f*c.z);
  auto T=[](float x){x=(clampf(std::log2(std::max(x,1e-10f)),-12.47393f,4.026069f)+12.47393f)/16.5f;float x2=x*x,x4=x2*x2;return 15.5f*x4*x2-40.14f*x4*x+31.96f*x4-6.868f*x2*x+.4298f*x2+.1191f*x-.00232f;};
  v={T(v.x),T(v.y),T(v.z)};v=vmax(v,vec3(0));v={std::pow(v.x,gCon),std::pow(v.y,gCon),std::pow(v.z,gCon)};float l=lum(v);v=mix(vec3(l),v,gSat);
  vec3 o(1.19687900512017f*v.x-.0980208811401368f*v.y-.0990297440797205f*v.z,-.0528968517574562f*v.x+1.15190312990417f*v.y-.0989611768448433f*v.z,-.0529716355144438f*v.x-.0980434501171241f*v.y+1.15107367264116f*v.z);
  o=vmax(o,vec3(0));return {std::pow(o.x,2.2f),std::pow(o.y,2.2f),std::pow(o.z,2.2f)};}
void postProcess(const std::string&base,float ex,float bloom,const std::string&png){int w,h;std::vector<vec3> c;if(!readRaw(base+".raw",w,h,c)){printf("no raw\n");return;}addGlint(c,w,h,ex,envf("GLINT",.045f));addBloom(c,w,h,bloom);std::vector<uint8_t> o(c.size()*3);
  pfor(h,[&](size_t y){for(int x=0;x<w;x++){size_t i=y*w+x;vec3 r=agx(c[i]*ex);vec3 lab=lin2oklab(r);float L=lab.x,C=std::sqrt(lab.y*lab.y+lab.z*lab.z),H=std::atan2(lab.z,lab.y);
      // grade: floor/ceiling tinted, never neutral. shadows lean blue-violet, highlights keep hue
      {static const float K=envf("SHK",1.7f),P=.58f;L=sat(L);if(L>P)L=P+(1-P)*std::min(1.f,(1-std::exp(-K*(L-P)/(1-P)))/(1-std::exp(-K*.95f)));}L=.115f+.868f*L;float sh=1-smooth(.12f,.42f,L);vec2 tint(std::cos(285*PI/180),std::sin(285*PI/180));vec2 cool(std::cos(225*PI/180),std::sin(225*PI/180));vec2 ab(C*std::cos(H),C*std::sin(H));ab=ab+tint*(.022f*sh);float c1=length(ab);float mn=.0075f;if(c1<mn){vec2 d=c1>1e-4f?ab*(1/c1):cool;d=d*.4f+cool*.6f;float dl=length(d);ab=d*(mn/std::max(dl,1e-3f));}
      vec3 q=oklab2lin({L,ab.x,ab.y});float k=1;for(int t=0;t<20&&(maxc(q)>1||minc(q)<0);t++){k*=.93f;q=oklab2lin({L,ab.x*k,ab.y*k});}
      uint32_t hh=hashc(x*31u+7,y*17u+3);for(int k2=0;k2<3;k2++){float d=(u2f(hash32(hh+k2))-.5f);o[i*3+k2]=(uint8_t)clampf(std::floor(lin2srgb(q[k2])*255+.5f+d*.7f),3,253);}}});
  writePNG(png,w,h,o);}
void auditColors(const std::string&base,float ex,float bloom){postProcess(base,ex,bloom,"/tmp/_audit.png");}
