// forest.cpp — growth grammar for snow-laden spruces, groves as sheared instances, density field, blue-noise planting
#include "z6.h"
namespace z6 {
// a spruce: whorls of drooping, serrated branch fans (spine + two feathered sides) around a thin dark core. ~1.5k..2.6k triangles
static void spruce(Bin&b,World&W,Rng&r,vec3 o,float h,float R,float snow,int whorls,int nb,int fo){Mesh m;float lean=r.f(-.03f,.03f),lz=r.f(-.03f,.03f);auto axis=[&](float y){return o+vec3(lean*y,y,lz*y);};float y0=h*r.f(.05f,.14f);
  auto rad=[&](float u){return R*(std::pow(std::max(0.f,1-u),.80f)*.97f+.03f)*(1-.25f*smooth(.25f,0,u));};
  {const int S=6;uint32_t q=m.P.size();float us[4]={0,.35f,.7f,.96f};for(int k=0;k<4;k++)for(int i=0;i<S;i++){float a=2*PI*i/S+k*.4f;float rr=rad(us[k])*mix(.46f,.16f,us[k]);m.P.push_back(axis(y0*.8f+(h-y0*.8f)*us[k])+vec3(rr*std::cos(a),0,rr*std::sin(a)));m.A.push_back(vec4(.02f,0,0,0));}for(int k=0;k<3;k++)for(int i=0;i<S;i++){int i1=(i+1)%S;m.quad(q+k*S+i,q+(k+1)*S+i,q+(k+1)*S+i1,q+k*S+i1);}}
  float side=r.f(0,6.283f);
  for(int k=0;k<whorls;k++){float u=(k+r.f(.1f,.7f))/whorls;float y=y0+(h*.985f-y0)*(1-std::pow(1-u,1.22f));u=(y-y0)/(h-y0);float L0=rad(u);int n=std::max(4,(int)std::round(nb*(1-.40f*u)));float ph=r.f(0,6.283f);for(int i=0;i<n;i++){if(r.f()<.05f)continue;float a=ph+2*PI*(i+r.f(-.30f,.30f))/n;float L=L0*r.f(.66f,1.25f)*(1+.10f*std::cos(a-side))+.10f;float up=mix(-.40f,.75f,smooth(.10f,1.f,u))+r.f(-.14f,.14f);float sag=(.26f+.28f*snow)*(1-.6f*u);vec3 d(std::cos(a),0,std::sin(a)),s(-d.z,0,d.x);uint32_t q=m.P.size();const int S=4;float sn=snow*(r.f()<.24f?r.f(.15f,.5f):r.f(.7f,1.25f));float w0=L*r.f(.20f,.32f)+.07f;static const float T[S+1]={.06f,.33f,.58f,.82f,1.05f},Wd[S+1]={.35f,1.05f,.72f,.70f,.04f};for(int t=0;t<=S;t++){float v=T[t];vec3 c=axis(y)+d*(L*v)+vec3(0,L*(up*v-sag*v*v+(v>.7f?.22f*(v-.7f):0)),0);float w=w0*Wd[t];float dr=w*r.f(.75f,1.35f);m.P.push_back(c-s*w-vec3(0,dr,0)+d*(w*.55f));m.P.push_back(c+vec3(0,.03f*L*sn,0));m.P.push_back(c+s*w-vec3(0,dr*r.f(.8f,1.2f),0)+d*(w*.55f));float e=t==0?.3f:1.f;m.A.push_back(vec4(sat(sn*.22f*r.f(.2f,1.8f))*e,0,0,0));m.A.push_back(vec4(sat(sn*.95f)*e,0,0,0));m.A.push_back(vec4(sat(sn*.22f*r.f(.2f,1.8f))*e,0,0,0));}
      for(int t=0;t<S;t++)for(int j=0;j<2;j++){uint32_t A=q+t*3+j;m.F.push_back({A,A+1,A+4});m.F.push_back({A,A+4,A+3});}}}
  {uint32_t q=m.P.size();vec3 tp=axis(h);for(int i=0;i<4;i++){float a=i*PI/2;m.P.push_back(tp+vec3(.10f*std::cos(a),-.7f,.10f*std::sin(a)));m.A.push_back(vec4(snow*.6f,0,0,0));}m.P.push_back(tp+vec3(0,.5f,0));m.A.push_back(vec4(snow*.7f,0,0,0));for(uint32_t i=0;i<4;i++)m.F.push_back({q+i,q+4,q+(i+1)%4});}
  m.normals();b.add(fo,m);b.add(W.K.bark(),cyl(o-vec3(0,2.6f,0),axis(h*.3f),h*.013f+.06f,h*.010f+.03f,5,false));}
static void hangTree(Bin&b,World&W,Rng&r,vec3 o,float h){ // dead snag: broken trunk with stubs
  int bk=W.K.bark({.42f,.02f,65});vec3 d=normalize(vec3(r.f(-.1f,.1f),1,r.f(-.1f,.1f)));b.add(bk,cyl(o-vec3(0,1.5f,0),o+d*h,.045f*h*.35f+.09f,.05f,6,true));for(int i=0;i<9;i++){float t=r.f(.3f,.95f),a=r.f(0,6.28f);vec3 e(std::cos(a),r.f(-.2f,.5f),std::sin(a));b.add(bk,cyl(o+d*(h*t),o+d*(h*t)+e*(h*.13f*r.f(.4f,1.2f)*(1.1f-t)),.035f,.012f,4,false));}b.add(W.K.snow(),ball(o+d*h,{.12f,.09f,.12f},6));}
static void stump(Bin&b,World&W,Rng&r,vec3 o){float R=r.f(.22f,.48f),h=r.f(.45f,.95f);b.add(W.K.bark(),cyl(o-vec3(0,1.4f,0),o+vec3(0,h,0),R*1.15f,R,8,false));b.add(W.K.wood({.70f,.07f,70},0),cyl(o+vec3(0,h-.02f,0),o+vec3(0,h,0),R,R,8));b.add(W.K.snow(),ball(o+vec3(r.f(-.06f,.06f),h,0),{R*1.02f,.20f,R*1.02f},8));}
void buildVegetationProtos(World&W){Kit&K=W.K;int fo[4]={K.foliage({.33f,.055f,158}),K.foliage({.30f,.050f,150}),K.foliage({.36f,.052f,142}),K.foliage({.32f,.045f,172})};
  auto grove=[&](int seed,int n,float R,float h0,float h1,float snow,int wh,int nb,float bareShare,bool ring=false){Rng r(seed*7717+5);Bin b;std::vector<vec2> pt;int tries=0;float md=R*1.55f/std::sqrt((float)n);while((int)pt.size()<n&&tries++<4000){vec2 p(r.f(-R,R),r.f(-R,R));if(length(p)>R)continue;bool ok=true;for(auto&q:pt)if(length(q-p)<md*(tries>2500?.6f:1)){ok=false;break;}if(ok)pt.push_back(p);}
    for(size_t i=0;i<pt.size();i++){vec3 o(pt[i].x,0,pt[i].y);float h=r.f(h0,h1)*(1-.12f*length(pt[i])/R);if(r.f()<bareShare){Bin t=makeBareTree(W,seed*17+i%3,h*.72f,2,.75f);b.merge(t,xfT(o)*xfR({0,1,0},r.f(0,6.28f)));}else if(r.f()<.025f)hangTree(b,W,r,o,h*.6f);else spruce(b,W,r,o,h,h*r.f(.135f,.20f),snow*r.f(.75f,1.15f),wh,nb,fo[(seed+(r.f()<.25f))%4]);}(void)ring;return W.object(b);};
  for(int i=0;i<16;i++)K6.dense.push_back(grove(100+i,11,11.5f,i%4==0?18:14,i%4==0?28:23,.58f+.12f*(i%3),19,8,.04f));
  for(int i=0;i<10;i++)K6.sparse.push_back(grove(200+i,5,10.f,7,17,.68f,18,8,.05f));
  for(int i=0;i<12;i++)K6.steep.push_back(grove(300+i,4,5.2f,10,21,.62f,19,8,.03f));
  for(int i=0;i<8;i++)K6.mixed.push_back(grove(400+i,8,10.5f,10,20,.6f,18,8,.48f));
  for(int i=0;i<6;i++)K6.bare.push_back(grove(500+i,4,8.5f,11,19,.7f,12,7,1.f));
  for(int i=0;i<6;i++)K6.young.push_back(grove(600+i,12,7.5f,2.2f,6.5f,.8f,10,6,.10f));
  for(int i=0;i<18;i++){Rng r(700+i);Bin b;float h=r.f(9,24);spruce(b,W,r,{0,0,0},h,h*r.f(.14f,.22f),.55f+.25f*(i%3)*.5f,23,9,fo[i%4]);K6.single.push_back(W.object(b));}
  for(int i=0;i<4;i++){Rng r(800+i);Bin b;hangTree(b,W,r,{0,0,0},r.f(7,13));if(i>1)hangTree(b,W,r,{2.5f,0,1.5f},r.f(4,8));K6.snag.push_back(W.object(b));}
  for(int i=0;i<5;i++){Rng r(850+i);Bin b;for(int k=0;k<9;k++)stump(b,W,r,{r.f(-7,7),0,r.f(-7,7)});for(int k=0;k<3;k++){float a=r.f(0,3.14f);vec3 c(r.f(-6,6),.16f,r.f(-6,6)),d(std::cos(a),0,std::sin(a));float L=r.f(2,4.5f);b.add(K.bark(),cyl(c-d*L,c+d*L,.20f,.16f,7));b.add(K.snow(),ball(c+vec3(0,.12f,0),{.14f+std::fabs(d.x)*L*.96f,.12f,.14f+std::fabs(d.z)*L*.96f},8));}K6.stump.push_back(W.object(b));}
  for(int i=0;i<4;i++){Rng r(870+i);Bin b;int bk=K.bark(),cut=K.wood({.72f,.075f,72},.05f);int rows=i==3?3:5;for(int j=0;j<rows;j++)for(int k=0;k<rows+2-j;k++){float x=(k-(rows+1-j)*.5f)*.48f+r.f(-.03f,.03f),y=.22f+j*.41f,L=3+r.f(-.25f,.25f),R=r.f(.19f,.25f);b.add(bk,cyl({x,y,-L},{x,y,L},R,R*.93f,8,false));b.add(cut,cyl({x,y,L-.02f},{x,y,L},R*.97f,R*.97f,8));b.add(cut,cyl({x,y,-L+.02f},{x,y,-L},R*.9f,R*.9f,8));}addSnow(W,b,{.cell=.14f,.thick=.24f,.edge=.3f,.seed=i});K6.logs.push_back(W.object(b));}
  for(int i=0;i<5;i++)K6.edge.push_back(grove(900+i,7,6.5f,4,13,.72f,14,7,.22f));
}
// 1 inside the forest, 0 on open ground. elevation, slope, avalanche gullies, meadows, clear-cuts
static float gully(const World&W,float x,float z,float R){float c=W.T.h(x,z),s=0;for(int k=0;k<8;k++){float a=k*PI/4;s+=W.T.h(x+R*std::cos(a),z+R*std::sin(a));}return s/8-c;} // >0 in a hollow
float forestDensity(const World&W,float x,float z,float&elev,float&slope){float s=Terrain::shore(x,z);elev=gy(W,x,z);slope=gslope(W,x,z,7);if(s<14||elev<SEA+1.5f)return 0;float d=1;
  float n1=noise(vec3(x*.0042f,2.5f,z*.0042f)),n2=noise(vec3(x*.013f,7.5f,z*.013f)),n3=noise(vec3(x*.035f,1.5f,z*.035f));
  float line=790+120*n1+70*n2+30*n3;d*=1-smooth(line-190,line+40,elev);                         // ragged tree line
  d*=1-smooth(56,71,slope+7*n3);d*=mix(1.f,.72f,smooth(38,50,slope));
  float g=gully(W,x,z,26);if(elev>170&&slope>22)d*=1-.92f*smooth(1.6f+1.2f*n2,5.f+1.2f*n2,g);    // avalanche tracks
  if(elev<330){float mead=smooth(.05f,.24f,n1*.75f+n2*.38f);d*=1-.92f*mead*(1-smooth(20,30,slope));}
  d*=1-smooth(.30f,.52f,noise(vec3(x*.0075f+9,4.5f,z*.0075f)+vec3(0,0,.3f*n3)))*.9f*smooth(120,200,elev)*(1-smooth(480,620,elev)); // clear-cut parcels / wind-throw
  d*=.80f+.35f*n3;return sat(d);}
// zones of the others stay empty; soft hand-over at the borders
static float border(float x,float z){float k=1;auto box=[&](float x0,float z0,float x1,float z1,float soft){float dx=std::max(std::max(x0-x,x-x1),0.f),dz=std::max(std::max(z0-z,z-z1),0.f);float l=std::sqrt(dx*dx+dz*dz);bool in=x>x0&&x<x1&&z>z0&&z<z1;k*=in?0:smooth(1,soft,l);};
  box(-120,-165,6,60,42);box(-200,-520,166,-165,60);box(165,-520,900,300,40);box(-34,59,6,232,10);return k;}
void forests(World&W){struct Pt{vec2 p;float d,e,s;};size_t trees=0;auto cnt=[&](const std::vector<int>*q){return q==&K6.dense?11:q==&K6.sparse?5:q==&K6.steep?4:q==&K6.mixed?8:q==&K6.edge?7:1;};
  auto plant=[&](float x0,float z0,float x1,float z1,float step,int seed,float keep){ // groves on a blue-noise lattice; type and size follow the density field
    std::vector<vec2> raw;{int nx=(x1-x0)/step,nz=(z1-z0)/step;raw.reserve((size_t)nx*nz);for(int j=0;j<nz;j++)for(int i=0;i<nx;i++){uint32_t h=hashc(i*733+seed,j*9176+seed*31);raw.push_back({x0+(i+(j&1)*.5f+.12f+.76f*u2f(h))*step,z0+(j+.12f+.76f*u2f(hash32(h)))*step});}}
    std::vector<Pt> v(raw.size());pfor(raw.size(),[&](size_t i){float x=raw[i].x,z=raw[i].y;Pt q{raw[i],0,0,0};float o=occ.at(x,z);if(o<.5f){q.d=forestDensity(W,x,z,q.e,q.s)*border(x,z);q.d*=1-open_.at(x,z);}v[i]=q;},64);
    Rng r(seed*31+7);size_t n=0;for(auto&q:v){float k=r.f(),t=r.f(),yaw=r.f(0,6.283f),sc=r.f(.82f,1.18f);float a1=r.f(-1,1),a2=r.f(-1,1);if(q.d<.03f||k>q.d*keep*1.5f)continue;float hi=smooth(300,800,q.e);float pa=noise(vec3(q.p.x*.009f,21.5f,q.p.y*.009f)),pb=noise(vec3(q.p.x*.017f+7,3.5f,q.p.y*.017f));sc*=mix(1.f,.62f,hi)*(1+.30f*pa);a1=a1*.6f+pb*1.1f;a2=a2*.6f+pa*.8f;if(q.e<120&&q.p.y>-520)sc*=.86f;vec4 ia(a1*.75f,a2*.6f,-.22f+.30f*hi+.12f*a2,t);const std::vector<int>*set;float R;
      bool clear=true;for(int c=0;c<6&&clear;c++){float a=c*PI/3;if(occ.at(q.p.x+8*std::cos(a),q.p.y+8*std::sin(a))>.5f)clear=false;}
      if(q.s>33||!clear){set=&K6.steep;R=5;if(!clear)sc*=.72f;}else if(q.d<.34f){set=t<.45f?&K6.sparse:(t<.62f?&K6.young:(t<.80f?&K6.edge:(q.e<190?&K6.bare:&K6.sparse)));R=8;}else if(q.e<150&&t<.20f){set=&K6.mixed;R=10;}else {set=&K6.dense;R=10;}
      int o=(*set)[r.i(set->size())];W.place(o,shearOn(W,q.p.x,q.p.y,yaw,sc,R*sc),ia);n++;trees+=cnt(set);
      if(q.s>33&&q.d>.35f&&t<.75f){float X=q.p.x+r.f(-7,7),Z=q.p.y+r.f(-7,7);if(occ.at(X,Z)<.3f){W.place(K6.steep[r.i(K6.steep.size())],shearOn(W,X,Z,yaw*2,sc*.9f,5),ia);n++;trees+=4;}}}
    return n;};
  size_t a=plant(-1500,-2020,2500,-1500,17.5f,3,1.0f)+plant(-1000,-3000,2050,-2020,12.5f,13,1.4f)+plant(-1500,-3000,-1000,-2020,18.f,14,1.f),b=plant(-1500,-1500,1500,-520,16.5f,4,1.0f),c=plant(-1500,-520,-118,1700,16.5f,5,.95f)+plant(-1700,1700,-250,3300,22.f,15,.95f),e=plant(-120,58,10,1200,14,6,.8f),f=plant(1300,-1500,4200,-60,22,7,.9f)+plant(900,-60,3400,3000,27,17,.9f)+plant(-250,1150,900,3200,27,18,.9f),g=plant(165,-900,1500,-500,16,8,.9f);
  // lone trees: thin out the forest edge, climb above the tree line, stand in fields
  size_t s=0;Rng r(991);auto lone=[&](float x0,float z0,float x1,float z1,int n){std::vector<Pt> v(n);std::vector<vec2> p(n);for(auto&q:p)q={r.f(x0,x1),r.f(z0,z1)};pfor(n,[&](size_t i){float x=p[i].x,z=p[i].y;Pt q{p[i],0,0,0};if(occ.at(x,z)<.2f){q.d=forestDensity(W,x,z,q.e,q.s)*border(x,z);float ln=870+130*noise(vec3(x*.006f,3,z*.006f));if(q.e>SEA+4&&q.d<.25f)q.d=std::max(q.d,.16f*border(x,z)*(1-smooth(ln-60,ln+60,q.e))*(1-smooth(48,62,q.s)))*(1-.93f*open_.at(x,z));}v[i]=q;},64);
    for(auto&q:v){float k=r.f(),t=r.f(),yaw=r.f(0,6.283f);if(q.d<=0||k>q.d*1.1f)continue;float hi=smooth(350,860,q.e);float sc=r.f(.45f,1.05f)*mix(1.f,.45f,hi);const std::vector<int>&set=t<.06f?K6.snag:(t<.80f||q.e>260?K6.single:K6.bare);if(&set==&K6.bare&&q.s>25)continue;W.place(set[r.i(set.size())],onGround(W,q.p.x,q.p.y,yaw,&set==&K6.bare?.7f:sc,.25f+.4f*(q.s>30)),vec4(r.f(-.8f,.8f),r.f(-.6f,.6f),-.12f+.35f*hi,t));s++;}};
  lone(-1500,-3600,2500,-520,90000);lone(-1500,-520,-118,1500,24000);lone(-1500,1500,-250,3200,9000);lone(1300,-1500,4000,-60,16000);lone(900,-60,3400,3000,12000);lone(-120,60,10,900,1600);
  printf("  z6 forest: groves N-far %zu N-near %zu W %zu S %zu NE %zu Ncoast %zu, lone %zu, trees in all %zu\n",a,b,c,e,f,g,s,trees+s);}
}
