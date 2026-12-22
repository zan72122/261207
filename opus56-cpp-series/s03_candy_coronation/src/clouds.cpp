// clouds.cpp — cotton-candy clouds: blob heaps baked to a distance grid, wound sugar floss as shell-aligned noise, delta-tracked multiple scattering
#include "sweets.h"
extern const vec3 CASTLE_O;
namespace {
struct Grid{vec3 lo;float h=1;int nx=0,ny=0,nz=0;std::vector<float> d;
  float at(vec3 p)const{vec3 q=(p-lo)/h;if(q.x<0||q.y<0||q.z<0||q.x>=nx-1||q.y>=ny-1||q.z>=nz-1)return 1.f;int x=q.x,y=q.y,z=q.z;float u=q.x-x,v=q.y-y,w=q.z-z;const float*c=&d[((size_t)z*ny+y)*nx+x];size_t Y=nx,Z=(size_t)nx*ny;
    return mix(mix(mix(c[0],c[1],u),mix(c[Y],c[Y+1],u),v),mix(mix(c[Z],c[Z+1],u),mix(c[Z+Y],c[Z+Y+1],u),v),w);}};
struct Heap{std::vector<vec4> b;Rng r{77};
  void puff(vec3 c,float R,int lev,float flat=.8f){b.push_back(vec4(c,R));if(lev<=0)return;int n=lev>1?13:7;float rot=r.f(0,6.28f);for(int i=0;i<n;i++){float t=(i+.5f)/n;float y=mix(-.15f,.98f,t);float a=rot+i*2.39996f+r.f(-.3f,.3f);float q=std::sqrt(std::max(0.f,1-y*y));vec3 d(q*std::cos(a),y*flat,q*std::sin(a));float rr=R*r.f(.34f,.56f);puff(c+d*(R*r.f(.72f,.86f)),rr,lev-1,flat);}}};
Grid bake(const std::string&key,const std::vector<vec4>&B,vec3 lo,vec3 hi,float h,float amp,float k){Grid g;g.lo=lo;g.h=h;g.nx=(hi.x-lo.x)/h;g.ny=(hi.y-lo.y)/h;g.nz=(hi.z-lo.z)/h;std::string fn=gCache+"/"+key+(gDetail<.8f?"_lo.bin":"_hi.bin");g.d.assign((size_t)g.nx*g.ny*g.nz,1.f);
  if(FILE*f=fopen(fn.c_str(),"rb")){bool ok=fread(g.d.data(),4,g.d.size(),f)==g.d.size();fclose(f);if(ok)return g;}
  printf("bake %s %dx%dx%d, %zu blobs\n",key.c_str(),g.nx,g.ny,g.nz,B.size());const int C=12;int cx=(g.nx+C-1)/C,cy=(g.ny+C-1)/C,cz=(g.nz+C-1)/C;
  pfor((size_t)cx*cy*cz,[&](size_t ci){int bx=ci%cx,by=(ci/cx)%cy,bz=ci/cx/cy;vec3 c=lo+vec3(bx+.5f,by+.5f,bz+.5f)*(C*h);float rad=C*h*.87f;std::vector<vec4> n;for(auto&b:B)if(length(b.xyz()-c)-b.w<rad+1.6f*k+amp)n.push_back(b);if(n.empty())return;
    for(int z=bz*C;z<std::min(g.nz,(bz+1)*C);z++)for(int y=by*C;y<std::min(g.ny,(by+1)*C);y++)for(int x=bx*C;x<std::min(g.nx,(bx+1)*C);x++){vec3 p=lo+vec3(x,y,z)*h;float d=1;for(auto&b:n){float e=length(p-b.xyz())-b.w;d=smin(d,e,k);}
      if(d<amp*2.5f){float f=1/(amp*7);d+=amp*(1.15f*fbm(p*f,4,.52f)-.85f*(1-2.0f*sat(worley(p*(f*1.7f)).f1))*.6f);}g.d[((size_t)z*g.ny+y)*g.nx+x]=std::min(1.f,d);}});
  if(FILE*f=fopen(fn.c_str(),"wb")){fwrite(g.d.data(),4,g.d.size(),f);fclose(f);}return g;}
void cloud(World&w,const char*name,std::shared_ptr<Grid> g,float sig,float edge,float fl,float strand,float hs){Medium m;m.ior=1;m.sigS=sig;m.g=.55f;m.cloud=true;
  m.dens=[=](vec3 p){float d=g->at(p);if(d>strand*1.5f)return 0.f;if(d<-edge*5.f)return 1.f; // floss is wound in layers: noise stretched along the shells of the heap, broken into streaks
    vec3 q=p*(1/fl);float w1=noise(q*.42f),w2=noise(q*.42f+vec3(31,7,3));float a=d/fl*2.2f+1.9f*w1;vec3 t(q.x*.50f+w2*.8f,a*1.7f,q.z*.50f-w2*.8f);float s=noise(t)+.60f*noise(vec3(t.x*1.7f,a*4.3f+7,t.z*1.7f+q.y*.45f));float hair=1-std::fabs(noise(vec3(q.x*1.6f+q.y*.7f,a*7.5f+2.1f*w2,q.z*1.6f-q.y*.5f)))*2.6f;
    d+=strand*(1.15f*s-.42f*std::max(0.f,hair));float body=smooth(edge*.15f,-edge*.9f,d);return body*(.55f+.45f*smooth(0,-edge*4.f,d))*(1+.0f*hair);};
  m.alb=[](vec3 p){float t=.5f+.9f*fbm(p*.085f+vec3(3,0,7),2),u=.5f+.9f*fbm(p*.11f+vec3(13,5,1),2);static const vec3 a=oklch(.985f,.012f,5),b=oklch(.982f,.013f,312),c=oklch(.990f,.010f,70);vec3 q=mix(mix(b,a,smooth(.25f,.65f,t)),c,smooth(.55f,.95f,u)*.8f);return vmin(vec3(.9985f),vec3(1)-(vec3(1)-q)*.62f);};
  w.d[name]=w.s.medium(m);Material c;c.kind=MK::DIELECTRIC;c.medium=w.d[name];c.name=name;w.m[name]=w.s.mat(c);
  vec3 hi=g->lo+vec3(g->nx,g->ny,g->nz)*g->h;float mg=strand*1.5f+hs*.55f;Mesh b=cached(std::string(name)+"_hull5",[&]{SDF f=[&](vec3 p){float d=g->at(p)-mg;vec3 e=vmax(g->lo+vec3(hs*.5f)-p,p-hi+vec3(hs*.5f));return std::max(d,maxc(e));};return meshSDF(f,g->lo-vec3(hs),hi+vec3(hs),hs,1.9f,false);});w.s.add(b,w.M(name));}
}
void buildClouds(World&w){bool lo=gDetail<.8f;
  {Heap H;Rng r(5);auto P=[&](float x,float y,float z,float R,int l,float fl=.8f){H.puff({x,y,z},R,l,fl);};const vec3 O=CASTLE_O; // --- far field
    for(int i=0;i<15;i++){float a=(-1.05f+2.6f*i/14.f)*1.15f;float R=r.f(1.5f,2.3f);P(O.x+std::sin(a)*9.6f+r.f(-.6f,.6f),O.y-1.35f+r.f(-.35f,.3f),O.z+2.f+std::cos(a)*5.4f,R,2,.62f);}
    for(int i=0;i<13;i++)P(O.x-3.5f+i*1.25f+r.f(-.4f,.4f),O.y-.95f+r.f(-.3f,.35f)-.05f*i,O.z+6.6f-.16f*i+r.f(-.8f,.8f),r.f(1.35f,2.0f),2,.72f); // a full bank in front of the gate
    P(O.x,O.y-4.5f,O.z,7.5f,1,.5f);P(O.x-7,O.y-4,O.z-1,5.f,1,.5f);P(O.x+7,O.y-4,O.z-1,5.f,1,.5f);P(O.x-10.5f,O.y-1.f,O.z-3,3.4f,2);P(O.x+10.5f,O.y-1.4f,O.z-2.5f,2.8f,2);
    for(int i=0;i<30;i++){float z=mix(-14.f,-58.f,(i/5+r.f(.1f,.9f))/6.f);float hw=-z*.95f+8;float x=mix(-hw,hw,((i%5)+r.f(.1f,.9f))/5.f);float R=r.f(2.6f,4.6f)*(1+(-z)/90);P(x,-4.6f-R*.35f+z*.012f,z,R,1,.55f);} // cloud sea
    P(9.5f,-1.8f,-37.f,4.2f,2,.95f);P(14.5f,-.8f,-40.f,5.6f,2,1.05f);P(20.5f,-2.f,-38.f,4.6f,2,.9f);P(4.5f,-3.f,-39.f,3.2f,2,.8f);P(-31.f,-1.f,-44.f,6.0f,2,1.f);P(-24.f,-2.5f,-46.f,4.4f,2,.9f);P(13.f,4.0f,-42.f,3.4f,2,1.f);
    auto g=std::make_shared<Grid>(bake("cloudfar5",H.b,{-52,-11,-62},{44,14,-12.5f},lo?.42f:.21f,.62f,.55f));cloud(w,"cloudFar",g,2.6f,.30f,.62f,.40f,lo?1.3f:.9f);}
  {Heap H;Rng r(9); // --- floss lapping over the rim of the terrace
    for(int i=0;i<34;i++){float az=(-128.f+256.f*i/33.f)*PI/180;float R=r.f(.62f,1.05f);float rr=6.35f+r.f(-.12f,.75f);float up=r.f(-.62f,-.30f)+.45f*smooth(.8f,1.f,std::fabs(std::sin(az)))*r.f(.2f,1.f);H.puff(DAIS_C+vec3(rr*std::sin(az),up-DAIS_C.y,-rr*std::cos(az)),R,2,.75f);}
    for(int i=0;i<26;i++){float az=(-120.f+240.f*i/25.f)*PI/180;float R=r.f(1.3f,2.0f);float rr=8.6f+r.f(-.3f,1.4f);H.puff(DAIS_C+vec3(rr*std::sin(az),-1.75f+r.f(-.3f,.3f)+(.62f+.26f*std::sin(i*2.4f))*std::exp(-sqr((az*180/PI+27.f)/21.f))/* rises in front of the castle foot */-DAIS_C.y,-rr*std::cos(az)),R,1,.6f);}
    auto g=std::make_shared<Grid>(bake("cloudnear5",H.b,{-12.4f,-3.6f,-12.3f},{12.4f,1.9f,5.2f},lo?.115f:.058f,.17f,.16f));cloud(w,"cloudNear",g,9.f,.080f,.19f,.12f,lo?.38f:.26f);}
}
