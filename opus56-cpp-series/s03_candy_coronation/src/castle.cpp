// castle.cpp — the pulled- and blown-sugar castle on its cotton-candy cloud
#include "sweets.h"
extern const vec3 CASTLE_O; const vec3 CASTLE_O(-14.6f,-.6f,-29.f);
namespace {
struct Kit{World&w;Xf X;int win,winB,ball,star,gum;bool lo;};
// swirled roof: six ridges spiralling up a flared cone
Mesh roof(float R,float H,int lobes,float turns,bool lo){int nu=lo?72:180,nv=lo?50:140;Mesh m=gridMesh(nu,nv,[&](float u,float v){float a=2*PI*u;float r=R*(std::pow(1-v,1.18f)+.16f*std::exp(-v*11));float c=std::pow(std::fabs(std::cos((a-2*PI*turns*v)*lobes*.5f)),.7f);r*=.80f+.24f*c;return vec3(r*std::cos(a),H*v,-r*std::sin(a));},true);return m;}
// icing running off an eave of radius R: thickness T, max length hi
Mesh eave(float R,float hi,float slope,uint32_t seed,bool lo){DripRow D;D.N=std::max(8,(int)(2*PI*R/.30f));D.pitch=2*PI*R/D.N;D.lo=hi*.25f;D.hi=hi;D.w=.070f;D.base=.04f;D.seed=seed;int nu=D.N*(lo?10:22),nv=26;float T=.045f;
  std::vector<float> L(nu);for(int i=0;i<nu;i++){float s=i/float(nu)*2*PI*R;float y=0;for(float a=0;a<hi*1.3f;a+=.008f)if(D.d(s,a)<0)y=a;L[i]=std::max(.03f,y);}
  return gridMesh(nu,nv,[&](float u,float v){int i=(int)(u*nu+.5f)%nu;float a=2*PI*u;float l=L[i];float r,y;if(v<.35f){float t=v/.35f;r=mix(R*.70f,R+T*.4f,t);y=slope*(R-r)+T*std::sin(std::min(1.f,t*1.4f)*PI*.5f);}else{float t=(v-.35f)/.65f;float ang=t*PI*.98f;y=-l*sat(t*1.25f)+(t>.8f?0:0);y=mix(T,-l,smooth(0,1,std::min(1.f,t*1.22f)));r=R+T*(.45f+.55f*std::sin(std::min(1.f,t*1.05f)*PI*.75f))*(t>.86f?std::sqrt(std::max(0.f,1-sqr((t-.86f)/.14f))):1)-.02f;(void)ang;}return vec3(r*std::cos(a),y,-r*std::sin(a));},true);}
void put(Kit&k,Mesh m,const char*mat,vec3 at,float rot=0){Mesh a;a.append(m,k.X*xfT(at)*xfR({0,1,0},rot));k.w.s.add(a,k.w.M(mat));}
Mesh latheS(const std::vector<vec2>&k,int n,int seg){std::vector<vec3> q;for(auto&a:k)q.push_back({a.x,a.y,0});std::vector<vec2> r;for(int i=0;i<=n;i++){vec3 c=catmull(q,i/float(n));r.push_back({std::max(1e-4f,c.x),c.y});}return lathe(r,seg);}
// one tower standing at c: radius r, wall height h, roof height rh
void tower(Kit&k,vec3 c,float r,float h,float rh,const char*body,const char*rf,int style,uint32_t seed){Scene&S=k.w.s;int seg=k.lo?48:128;
  if(style==1){put(k,rope({{0,0,0},{0,h*.33f,0},{0,h*.66f,0},{0,h,0}},r,9,h/(r*7.5f),.16f,k.lo?60:220,k.lo?72:216),body,c);}
  else{Mesh m=gridMesh(seg*2,k.lo?24:90,[&](float u,float v){float a=2*PI*u;float fl=.965f+.035f*std::pow(std::fabs(std::cos(a*(style==2?6:8))),.6f);float R=r*(1.06f-.10f*v+.10f*std::exp(-v*h/ .35f))*fl;return vec3(R*std::cos(a),h*v,-R*std::sin(a));},true);put(k,m,body,c);}
  // corbelled gallery in icing
  float g=r*1.16f;put(k,lathe({{r*.92f,-.42f*r},{r*1.0f,-.30f*r},{g,-.10f*r},{g*1.03f,0},{g*1.03f,.10f*r},{g*.98f,.14f*r},{1e-3f,.14f*r}},seg),"cream",c+vec3(0,h,0));
  int nb=std::max(8,(int)(2*PI*g/(.24f+.10f*r)));for(int i=0;i<nb;i++){float a=2*PI*i/nb;S.inst(k.gum,k.X*xfT(c+vec3(g*.97f*std::cos(a),h+.13f*r,g*.97f*std::sin(a)))*xfS(.085f+.045f*r),vec4(fract(i*.37f+seed*.21f),0,0,0));}
  if(rh>0){float y=h+.16f*r;put(k,latheS({{r*.80f,0},{r*.80f,.30f*r},{r*.86f,.42f*r}},8,seg),body,c+vec3(0,y,0));y+=.36f*r;float R=r*1.10f;put(k,roof(R,rh,6,.85f,k.lo),rf,c+vec3(0,y,0),seed);put(k,eave(R*1.02f,.42f*r+.22f,.10f,seed,k.lo),"cream",c+vec3(0,y+.02f,0),seed);
    S.inst(k.ball,k.X*xfT(c+vec3(0,y+rh*.985f,0))*xfS(.085f+.05f*r));S.inst(k.star,k.X*xfT(c+vec3(0,y+rh+.30f+.10f*r,0))*xfR({0,1,0},.35f)*xfS(.20f+.10f*r));}
  // lancet windows
  float ys=r*2.0f;int row=0;for(float y=h-r*1.55f;y>1.0f&&row<4;y-=ys*1.15f,row++){int n=style==1?4:6;for(int i=0;i<n;i++){float a=2*PI*(i+.5f*(row&1)+.25f)/n;vec3 d(std::sin(a),0,std::cos(a));if(dot(d,vec3(.40f,0,.92f))<-.25f)continue;float s=.40f*r+.16f;S.inst(h01(seed*31+row*7+i,3)<.72f?k.win:k.winB,k.X*xfT(c+d*(r*.985f)+vec3(0,y,0))*xfR({0,1,0},a)*xfS(s));}}
}
void wall(Kit&k,vec3 a,vec3 b,float h,float th,const char*mat,int arches){vec3 d=b-a;float L=length(vec2(d.x,d.z));float ang=std::atan2(-d.z,d.x);vec3 c=(a+b)*.5f;Scene&S=k.w.s;Mesh m=boxMesh({0,h*.5f,0},{L*.5f,h*.5f,th*.5f},.06f);put(k,m,mat,c,ang);put(k,boxMesh({0,h+.06f,0},{L*.5f,.10f,th*.5f+.09f},.06f),"cream",c,ang);
  int n=std::max(3,(int)(L/.34f));for(int i=0;i<=n;i++){vec3 q=mix(a,b,i/float(n));S.inst(k.gum,k.X*xfT(q+vec3(0,h+.15f,0)+vec3(-std::sin(ang),0,-std::cos(ang))*-(th*.5f))*xfS(.125f),vec4(fract(i*.41f),0,0,0));}
  for(int i=0;i<arches;i++){vec3 q=mix(a,b,(i+.5f)/arches);vec3 nrm=normalize(vec3(-(b.z-a.z),0,b.x-a.x));if(nrm.z<0)nrm=-nrm;S.inst(k.win,k.X*xfT(q+nrm*(th*.5f)+vec3(0,h*.52f,0))*xfR({0,1,0},std::atan2(nrm.x,nrm.z))*xfS(.62f));}}
}
void buildCastle(World&w){Scene&S=w.s;bool lo=gDetail<.8f;const vec3 O=CASTLE_O;Xf X=xfT(O)*xfR({0,1,0},envF("CA",.38f))*xfS(envF("CS",1.06f));
  // lancet window: icing frame + glowing amber pane
  auto outline=[](float x,float y){x=std::fabs(x);float R=.62f;float d=y<.30f?std::max(x-.30f,-.80f-y):length(vec2(x+R-.30f,y-.30f))-R;return d;};
  SDF fr=[&](vec3 p){float o=outline(p.x,p.y);float d=length(vec2(o,p.z-.03f))-.060f;d=smin(d,std::max(std::max(std::fabs(p.x)-.018f,o),std::fabs(p.z-.02f)-.03f),.03f);for(float y:{-.35f,.10f})d=smin(d,std::max(std::max(std::fabs(p.y-y)-.018f,o),std::fabs(p.z-.02f)-.03f),.03f);d=smin(d,sdBox(p-vec3(0,-.86f,.05f),{.42f,.055f,.10f},.03f),.02f);return d*.85f;};
  Mesh fm=cached("lancet2",[&]{return meshSDF(fr,{-.55f,-1.f,-.10f},{.55f,1.05f,.20f},lo?.03f:.016f,1.4f);});Mesh pane=gridMesh(12,24,[&](float u,float v){float y=mix(-.80f,.80f,v);float R=.62f;float hw=y<.30f?.30f:std::max(0.f,std::sqrt(std::max(0.f,R*R-sqr(y-.30f)))-R+.30f);return vec3((2*u-1)*hw,y,.02f);});
  SDF st=[](vec3 p){float a=std::atan2(p.x,p.y),r=length(vec2(p.x,p.y));float s=2*PI/5;a=std::fabs(a-s*std::floor(a/s+.5f));vec2 q(r*std::sin(a),r*std::cos(a));vec2 A(0,1),B(.42f*std::sin(PI/5),.42f*std::cos(PI/5));vec2 e=B-A,n(e.y,-e.x);float l=std::sqrt(n.x*n.x+n.y*n.y);float d=((q.x-A.x)*-n.x+(q.y-A.y)*-n.y)/l;d=-d;d=std::fabs(d)*(((q.x-A.x)*(B.y-A.y)-(q.y-A.y)*(B.x-A.x))>0?-1:1);return smax(d,std::fabs(p.z)-.20f*(1-.7f*sat(r)),.12f)*.7f;};
  Mesh sm=cached("star2",[&]{return meshSDF(st,{-1.1f,-1.1f,-.35f},{1.1f,1.1f,.35f},.03f,1.6f);});
  Kit k{w,X,S.object({Scene::G(fm,w.M("cream")),Scene::G(pane,w.M("paneLit"))}),S.object({Scene::G(fm,w.M("cream")),Scene::G(pane,w.M("paneDim"))}),S.object({Scene::G(icoSphere(24),w.M("arch_honey"))}),S.object({Scene::G(sm,w.M("gold"))}),S.object({Scene::G(icoSphere(14),w.M("gumdrop"))}),lo};
  auto T=[&](float x,float z,float r,float h,float rh,const char*b,const char*rf,int st,int sd,float y=0){tower(k,{x,y,z},r,h,rh,b,rf,st,sd);};
  T(0,0,1.35f,7.6f,4.3f,"arch_rose","arch_bekko",0,1);          // great keep
  T(-1.75f,.55f,.72f,7.0f,2.9f,"arch_clear","arch_cherry",1,2);T(1.80f,.60f,.66f,6.1f,2.7f,"arch_honey","arch_rose",1,3);T(.55f,1.55f,.50f,8.3f,2.3f,"arch_mint","arch_rose",2,4);T(-.75f,-1.3f,.55f,9.6f,2.6f,"arch_soda","arch_grape",2,5);
  T(-3.35f,1.0f,.92f,4.7f,2.9f,"arch_orange","arch_rose",0,6);T(3.45f,1.10f,.88f,4.3f,2.8f,"arch_rose","arch_mint",0,7);T(2.75f,-.7f,.52f,7.2f,2.3f,"arch_lemon","arch_soda",1,8);T(-2.85f,-.9f,.50f,6.7f,2.2f,"arch_rose","arch_bekko",1,9);
  T(-1.35f,2.7f,.68f,3.1f,1.9f,"arch_honey","arch_grape",0,10);T(1.35f,2.7f,.68f,3.1f,1.9f,"arch_honey","arch_grape",0,11);T(-4.75f,2.3f,.60f,3.2f,1.9f,"arch_soda","arch_cherry",1,12);T(4.90f,2.2f,.58f,2.9f,1.8f,"arch_lemon","arch_cherry",1,13);T(-5.9f,.6f,.44f,4.6f,1.8f,"arch_clear","arch_rose",2,14);T(6.0f,.4f,.42f,4.1f,1.7f,"arch_mint","arch_bekko",2,15);
  wall(k,{-1.35f,0,2.8f},{1.35f,0,2.8f},2.5f,.55f,"arch_rose",0);wall(k,{-3.35f,0,1.2f},{-1.35f,0,2.7f},2.6f,.5f,"arch_clear",2);wall(k,{1.35f,0,2.7f},{3.45f,0,1.2f},2.6f,.5f,"arch_clear",2);wall(k,{-4.75f,0,2.3f},{-3.35f,0,1.1f},2.0f,.4f,"arch_honey",1);wall(k,{3.45f,0,1.1f},{4.90f,0,2.2f},2.0f,.4f,"arch_honey",1);wall(k,{-5.9f,0,.6f},{-4.75f,0,2.3f},1.8f,.35f,"arch_rose",1);wall(k,{4.90f,0,2.2f},{6.0f,0,.4f},1.8f,.35f,"arch_rose",1);
  // gate: chocolate door under an icing arch
  {Mesh door=gridMesh(20,30,[&](float u,float v){float y=1.7f*v;float hw=y<1.0f?.62f:.62f*std::sqrt(std::max(0.f,1-sqr((y-1.0f)/.70f)));return vec3((2*u-1)*hw,y,.0f);});put(k,door,"chocDark",{0,.0f,3.10f});std::vector<vec3> P;for(int i=0;i<=24;i++){float t=i/24.f;if(t<.25f)P.push_back({-.68f,t*4,0});else if(t>.75f)P.push_back({.68f,(1-t)*4,0});else{float a=PI*(1-(t-.25f)*2);P.push_back({.68f*std::cos(a),1.0f+.76f*std::sin(a),0});}}put(k,rope(P,.11f,3,9,.2f,160,24,false,9),"stickRed",{0,0,3.12f});}
  // soft light inside the keep so that the sugar glows from within
  S.pts.push_back({X.pt({-.6f,4.2f,3.4f}),.05f,lightcol(.060f,62,envF("CKI",26.f))});}
