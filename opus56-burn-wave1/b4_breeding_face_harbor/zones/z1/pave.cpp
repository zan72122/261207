// pave.cpp — three intersecting height fields (setts, trodden snow, soft snow) carved by a hashed list of stamps (boots, ruts, paws, melt, shovelled banks)
#include "common.h"
namespace z1 {
Ground*G=nullptr;
static constexpr float HX=-10,HZ=-167,HC=.4f;static constexpr int HNX=42,HNZ=576;static constexpr float BZ=2;static constexpr int BN=116;
static float dseg(vec2 p,vec2 a,vec2 b){vec2 d=b-a,q=p-a;float t=sat(dot(q,d)/std::max(1e-9f,dot(d,d)));return length(q-d*t);}
void Ground::boot(vec2 p,vec2 d,int side,float L,float W,float dep,float rim,float e){float l=length(d);d=d*(1/std::max(l,1e-6f));st.push_back({0,p,p,d,L,W,dep,rim,e,L*.75f+.05f,side});}
void Ground::rut(vec2 a,vec2 b,float hw,float dep,float rim,float e){st.push_back({1,a,b,{},hw,hw,dep,rim,e,hw+.08f,0});}
void Ground::paw(vec2 p,vec2 d,float s,float dep){float l=length(d);d=d*(1/std::max(l,1e-6f));st.push_back({2,p,p,d,s,s,dep,.15f,.006f,s*1.2f+.03f,0});}
void Ground::melt(vec2 p,float r){st.push_back({3,p,p,{},r,r,0,0,0,r*1.25f,0});}
void Ground::mound(vec2 p,float r,float h){st.push_back({4,p,p,{},r,r,h,0,0,r*1.6f,0});}
int Ground::walk(const Path&P,float stride,float g,float L,float W,float dep,uint32_t seed,float jit,float e){Rng r(seed);int n=0;for(float s=stride*.4f;s<P.L;s+=stride*(1+r.f(-.07f,.07f)),n++){vec3 c=P.at(s),d=P.dir(s);vec2 f(d.x,d.z);float l=length(f);f=f*(1/std::max(l,1e-6f));vec2 rt(-f.y,f.x);int sd=n&1?1:-1;float yaw=sd*.12f+r.f(-.08f,.08f);vec2 q=f*std::cos(yaw)+rt*std::sin(yaw);vec2 p=vec2(c.x,c.z)+rt*(sd*g*.5f+r.f(-jit,jit))+f*r.f(-jit,jit);boot(p,q,sd,L,W,dep*r.f(.85f,1.15f),.25f,e);}return n;}
void Ground::finish(){hs.assign((size_t)HNX*HNZ,{});for(uint32_t k=0;k<st.size();k++){auto&s=st[k];float x0=std::min(s.a.x,s.b.x)-s.r,x1=std::max(s.a.x,s.b.x)+s.r,z0=std::min(s.a.y,s.b.y)-s.r,z1=std::max(s.a.y,s.b.y)+s.r;int i0=std::max(0,(int)((x0-HX)/HC)),i1=std::min(HNX-1,(int)((x1-HX)/HC)),j0=std::max(0,(int)((z0-HZ)/HC)),j1=std::min(HNZ-1,(int)((z1-HZ)/HC));for(int j=j0;j<=j1;j++)for(int i=i0;i<=i1;i++)hs[(size_t)j*HNX+i].push_back(k);}
  auto put=[&](std::vector<std::vector<uint32_t>>&b,float z0,float z1,uint32_t k){int a=std::max(0,(int)std::floor((z0-HZ)/BZ)),c=std::min(BN-1,(int)std::floor((z1-HZ)/BZ));for(int j=a;j<=c;j++)b[j].push_back(k);};
  bl.assign(BN,{});bb.assign(BN,{});bs.assign(BN,{});for(uint32_t k=0;k<lanes.size();k++){auto&l=lanes[k];put(bl,std::min(l.a.y,l.b.y)-l.hw*1.4f-.5f,std::max(l.a.y,l.b.y)+l.hw*1.4f+.5f,k);}
  for(uint32_t k=0;k<banks.size();k++){float a=1e9f,c=-1e9f;for(auto&p:banks[k].p){a=std::min(a,p.y);c=std::max(c,p.y);}put(bb,a-1.5f,c+1.5f,k);}for(uint32_t k=0;k<shel.size();k++){float r=length(vec2(shel[k].hx,shel[k].hz))+.5f;put(bs,shel[k].c.y-r,shel[k].c.y+r,k);}}
static int bz(float z){return std::max(0,std::min(BN-1,(int)std::floor((z-HZ)/BZ)));}
float Ground::traffic(float x,float z)const{float wob=.30f*noise(vec3(x*.8f,2,z*.8f))+.12f*noise(vec3(x*2.6f,5,z*2.6f));float t=0;for(auto k:bl[bz(z)]){auto&l=lanes[k];float d=dseg({x,z},l.a,l.b)+wob*std::min(1.f,l.hw*.7f);t=std::max(t,l.in*(1-smooth(l.hw*.70f,l.hw*1.10f+.12f,d)));}return t;}
GS Ground::eval(float x,float z,float cell)const{GS o;vec3 p(x,0,z);vec2 q(x,z);float t=traffic(x,z);
  float sh=0;for(auto k:bs[bz(z)]){auto&s=shel[k];vec2 d=q-s.c;float u=d.x*s.ca-d.y*s.sa,v=d.x*s.sa+d.y*s.ca;float a=std::max(std::fabs(u)-s.hx,std::fabs(v)-s.hz)+.10f*noise(p*3.1f);sh=std::max(sh,s.amt*(1-smooth(-.12f,.18f,a)));}t=std::max(t,sh);
  float r0=length(q),wo=1-smooth(.45f,1.5f,r0),tr=1e9f;if(trail.size()&&z<1&&z>-24)for(size_t i=0;i+1<trail.size();i++)tr=std::min(tr,dseg(q,trail[i],trail[i+1]));float wt=std::max(wo,1-smooth(.22f,.62f,tr+.08f*noise(p*2.3f)));
  // setts: identical cell pattern to Kit::cobble so that relief and colour line up
  float k=1-smooth(.05f,.11f,cell);Vor v=worley(vec3(x/.15f,0,z/.15f),.55f);o.stone=-.013f+.006f*noise(p*.45f)+k*(.017f*(smooth(0.f,.30f,v.f2-v.f1)-1)+.007f*(v.id.x-.5f))-.045f*wt;
  float n1=noise(p*.42f+vec3(7,0,3)),n2=noise(p*1.45f),n3=noise(p*4.6f);float fine=cell<.05f?.0050f*noise(p*11.f)+(cell<.02f?.0022f*noise(p*27.f):0):0;
  float wear=smooth(.32f,.88f,t)*sat(.56f+1.0f*n1+.45f*n2);o.trod=.006f+.009f*n2+.006f*n3+fine-.045f*wear-.05f*sh*sat(.75f+.5f*n2);o.trod=mix(o.trod,.0f+fine*.5f+.0035f*n3*smooth(.18f,.6f,r0),wt);
  // soft snow left at the sides + shovelled banks
  float bh=0;for(auto k2:bb[bz(z)]){auto&b=banks[k2];float d=1e9f;for(size_t i=0;i+1<b.p.size();i++)d=std::min(d,dseg(q,b.p[i],b.p[i+1]));d+=.10f*n2+.05f*n3;if(d<b.w*2.4f){float g=std::exp(-sqr(d/b.w)*1.25f);bh=std::max(bh,b.h*g*(1+.38f*noise(vec3(x*1.2f,b.seed,z*1.2f))+.16f*n3));}}
  if(bh>.012f){Vor c=worley(vec3(x*5.6f,3,z*5.6f),1);float amt=sat(bh/.16f);bh+=amt*(.060f*(sat(.95f-c.f1)-.42f)+(cell<.05f?.020f*(.6f-worley(vec3(x*15.f,9,z*15.f),1).f1):0));}
  float f=mix(.078f+.035f*noise(p*.33f+vec3(1,5,2))+.018f*n2,-.065f,smooth(.10f,.62f,t+.16f*n2+.09f*n3+.03f*noise(p*13.f)));f=mix(f,-.09f,std::max(sh,std::max(0.f,wt*1.05f-.05f)));o.fresh=f+.008f*n3*.5f+fine*.6f+std::max(0.f,bh-.01f);
  o.dirt=.05f+.52f*smooth(.25f,1.f,t)*(.62f+.55f*n1+.25f*n2)+.16f*sh;o.dirt=mix(o.dirt,.09f,wt*.85f);
  // stamps
  int i=(x-HX)/HC,j=(z-HZ)/HC;if(i>=0&&j>=0&&i<HNX&&j<HNZ){float dn=0,up=0,ml=0,mo=0;float th=sat((std::max(o.fresh,o.trod)-std::max(o.stone,-.02f)-.02f)/.07f);
    for(auto id:hs[(size_t)j*HNX+i]){auto&s=st[id];if(s.t<=2){float sd,dp=1;float e=std::max(s.e,cell*.55f);vec2 d=q-s.a;if(s.t==0){float u=dot(d,s.d),w=d.x*-s.d.y+d.y*s.d.x;w-=s.side*-.010f*(u/s.L);auto el=[](float a,float b){float k0=std::sqrt(a*a+b*b);return k0;};float a=(el((u-.20f*s.L)/(.31f*s.L),w/(.5f*s.W))-1)*.42f*s.W,b=(el((u+.345f*s.L)/(.160f*s.L),w/(.41f*s.W))-1)*.36f*s.W;float c=std::max(std::fabs(w)-.27f*s.W,std::max(u-.1f*s.L,-u-.34f*s.L));sd=smin(smin(a,b,.012f),c,.014f);dp=u<-.18f*s.L?1.12f:(c<0&&a>0&&b>0?.72f:.92f+.25f*smooth(.2f*s.L,.5f*s.L,u));}
        else if(s.t==1){sd=dseg(q,s.a,s.b)-s.W;}
        else{float u=dot(d,s.d)/s.L,w=(d.x*-s.d.y+d.y*s.d.x)/s.L;sd=length(vec2(u*1.15f+.18f,w*.9f))-.34f;for(int z2=-1;z2<=1;z2++)sd=std::min(sd,length(vec2(u-.42f+.14f*std::abs(z2),w-z2*.33f))-.17f);sd*=s.L;}
        float m=1-smooth(-e,e,sd);dn=std::max(dn,m*s.dep*dp*mix(1.f,2.7f,th));if(sd>-e){float rw=.013f+cell*.4f;up=std::max(up,s.rim*s.dep*mix(1.f,1.8f,th)*std::exp(-sqr((sd-rw)/rw)));}}
      else if(s.t==3){float d=length(q-s.a)/s.L+.12f*n3+.06f*n2;ml=std::max(ml,1-smooth(.75f,1.12f,d));}
      else{float d=length(q-s.a)/s.L+.10f*n3;mo=std::max(mo,s.dep*(1-smooth(.1f,1.25f,d)));}}
    float de=up*(1-sat(dn/.012f))-dn;o.trod+=de;o.fresh+=de;o.dirt+=.10f*sat(dn/.02f)*(1-th);if(mo>0)o.fresh=std::max(o.fresh,o.trod-.012f)+mo;if(ml>0){o.fresh=mix(o.fresh,-.09f,ml);o.trod=mix(o.trod,-.05f,ml);}}
  // granite kerb at the water's edge: snow lies on it, setts stop short of it
  float cp=smooth(4.80f,4.92f,x);if(cp>0){o.stone-=.4f*cp;o.trod-=.4f*cp;float pt=noise(vec3(x*1.3f,8,z*.9f))+.5f*noise(vec3(x*3.f,2,z*3.f));float lay=.052f+.045f*pt-.055f*t;if(bh>0)lay+=bh*.9f;float ed=smooth(5.60f,5.36f,x);o.fresh=mix(o.fresh,.048f+std::min(lay+.4f*(o.fresh-f)*0,lay)*std::sqrt(std::max(0.f,ed))-.05f*(1-ed),cp);}
  return o;}
// ---------------------------------------------------------------- tensor grids
static std::vector<float> graded(const std::vector<vec2>&k){/* (position, spacing) knots, spacing interpolated */std::vector<float> o;for(size_t i=0;i+1<k.size();i++){float a=k[i].x,b=k[i+1].x,sa=k[i].y,sb=k[i+1].y;std::vector<float> t{0};float x=0,L=b-a;while(x<L){x+=mix(sa,sb,sat(x/L));t.push_back(x);}for(size_t j=0;j+1<t.size();j++)o.push_back(a+t[j]*L/t.back());}o.push_back(k.back().x);return o;}
static void band(World&W,Bin&out,const std::vector<float>&X,const std::vector<float>&Z,const std::vector<float>*A,const std::vector<float>*B,int stoneMat){int nx=X.size(),nz=Z.size();std::vector<GS> g((size_t)nx*nz);auto cs=[&](const std::vector<float>&v,int i){int n=v.size();return (v[std::min(n-1,i+1)]-v[std::max(0,i-1)])/(std::min(n-1,i+1)-std::max(0,i-1));};
  pfor(nz,[&](size_t j){const std::vector<float>*C=j==0?A:(j==(size_t)nz-1?B:nullptr);if(C){std::vector<GS> r(C->size());for(size_t i=0;i<C->size();i++)r[i]=G->eval((*C)[i],Z[j],.075f);size_t q=0;for(int i=0;i<nx;i++){while(q+2<C->size()&&(*C)[q+1]<X[i])q++;float t=sat((X[i]-(*C)[q])/((*C)[q+1]-(*C)[q]));auto&a=r[q],&b=r[q+1];g[j*nx+i]={mix(a.stone,b.stone,t),mix(a.trod,b.trod,t),mix(a.fresh,b.fresh,t),mix(a.dirt,b.dirt,t)};}}else for(int i=0;i<nx;i++)g[j*nx+i]=G->eval(X[i],Z[j],(j==0||j==(size_t)nz-1)?.075f:std::max(cs(X,i),cs(Z,j)));});
  int mats[3]={stoneMat,W.K.snowTrod(),W.K.snow()};for(int L=0;L<3;L++){auto h=[&](size_t k){auto&s=g[k];return L==0?s.stone:(L==1?s.trod:s.fresh);};auto vis=[&](size_t k){auto&s=g[k];float o=L==0?std::max(s.trod,s.fresh):(L==1?std::max(s.stone,s.fresh):std::max(s.stone,s.trod));return h(k)>o-.006f;};Mesh m;std::vector<int> id((size_t)nx*nz,-1);
    auto V=[&](int i,int j){size_t k=(size_t)j*nx+i;if(id[k]<0){id[k]=m.P.size();int a=std::max(0,i-1),b=std::min(nx-1,i+1),c=std::max(0,j-1),d=std::min(nz-1,j+1);float gx=(h((size_t)j*nx+b)-h((size_t)j*nx+a))/(X[b]-X[a]),gz=(h((size_t)d*nx+i)-h((size_t)c*nx+i))/(Z[d]-Z[c]);m.P.push_back({X[i],h(k),Z[j]});m.N.push_back(normalize(vec3(-gx,1,-gz)));m.A.push_back(vec4(sat(g[k].dirt),0,0,0));}return (uint32_t)id[k];};
    for(int j=0;j+1<nz;j++)for(int i=0;i+1<nx;i++){size_t k=(size_t)j*nx+i;if(!(vis(k)||vis(k+1)||vis(k+nx)||vis(k+nx+1)))continue;if(h(k)<-.3f&&h(k+1)<-.3f)continue;uint32_t a=V(i,j),b=V(i+1,j),c=V(i+1,j+1),d=V(i,j+1);m.F.push_back({a,d,c});m.F.push_back({a,c,b});}
    out.add(mats[L],m);}}
void buildPaving(World&W){Bin b;int st=W.K.cobble({.47f,.022f,268},.15f,.20f);
  auto Xn=graded({{-9.3f,.056f},{-3.2f,.043f},{-.80f,.0150f},{.80f,.0150f},{3.0f,.040f},{5.56f,.040f}}),Xm=graded({{-9.3f,.084f},{5.3f,.084f},{5.56f,.045f}}),Xf_=graded({{-9.3f,.125f},{5.2f,.125f},{5.56f,.05f}}),Xs=graded({{-9.3f,.11f},{5.2f,.11f},{5.56f,.045f}});
  band(W,b,Xn,graded({{-13,.046f},{-3.4f,.0162f},{1.4f,.0150f},{5.2f,.033f},{8.0f,.052f},{13,.066f}}),&Xm,&Xs,st);printf("near %zu ",b.tris());
  band(W,b,Xm,graded({{-46,.115f},{-13,.080f}}),&Xf_,nullptr,st);printf("mid %zu ",b.tris());band(W,b,Xf_,graded({{-165.4f,.21f},{-90,.16f},{-46,.125f}}),nullptr,nullptr,st);band(W,b,Xs,graded({{13,.095f},{60.6f,.16f}}),nullptr,nullptr,st);
  printf("z1 paving: %zu tris, %zu stamps\n",b.tris(),G->st.size());W.addStatic(std::move(b));}
}
