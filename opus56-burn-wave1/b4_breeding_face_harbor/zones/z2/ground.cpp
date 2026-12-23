// ground.cpp — yard/lane ground west of the house fronts: paving, wall drifts, trodden trails, shovelled piles
#include "z2.h"
namespace z2 {
static float segD(vec2 p,vec2 a,vec2 b){vec2 d=b-a,q=p-a;float t=sat(dot(q,d)/std::max(1e-6f,dot(d,d)));return length(q-d*t);}
float Ground::base(float x,float z)const{ // terrain has a 1.9 m bank at x=-27.5: the yards sit below it, the back lane is levelled on top of it
  float e=smooth(-166,-157,z)*smooth(61,53,z);float y=(1.15f+.12f*noise(vec3(0,3,z*.05f)))*smooth(-14.8f,-22.5f,x);y=mix(y,1.88f,smooth(-25.7f,-27.25f,x))*e;if(x<-26.5f){float T=W->T.h(x,z);if(x<-29.8f)y=mix(1.88f*e,T+.10f,smooth(-29.8f,-31.2f,x));y=std::max(y,T+.09f);}return y;}
float Ground::trail(float x,float z)const{float k=0;for(auto&t:trails)for(size_t i=0;i+1<t.p.size();i++){vec2 a=t.p[i],b=t.p[i+1];float m=t.w+.6f;if(x<std::min(a.x,b.x)-m||x>std::max(a.x,b.x)+m||z<std::min(a.y,b.y)-m||z>std::max(a.y,b.y)+m)continue;float d=segD({x,z},a,b);k=std::max(k,1-smooth(t.w*.5f-.15f,t.w*.5f+.22f,d+.12f*noise(vec3(x*2.3f,1,z*2.3f))));}return k;}
float Ground::h(float x,float z)const{ // snow surface
  float b=base(x,z);float tr=0,bank=0,rut=0;for(auto&t:trails)for(size_t i=0;i+1<t.p.size();i++){vec2 a=t.p[i],c=t.p[i+1];float m=t.w+.9f;if(x<std::min(a.x,c.x)-m||x>std::max(a.x,c.x)+m||z<std::min(a.y,c.y)-m||z>std::max(a.y,c.y)+m)continue;float d=segD({x,z},a,c)+.10f*noise(vec3(x*2.1f,1,z*2.1f));float k=1-smooth(t.w*.5f-.15f,t.w*.5f+.22f,d);tr=std::max(tr,k);bank=std::max(bank,std::exp(-sqr((d-t.w*.5f-.33f)/.22f)));if(t.w>2.4f)rut=std::max(rut,std::max(std::exp(-sqr((d-.70f)/.13f)),0.f)*k);}
  float near=1e9f;for(auto&r:houses){if(std::fabs(x-r.cx)>r.hx+r.hz+2||std::fabs(z-r.cz)>r.hx+r.hz+2)continue;near=std::min(near,rectDist(r,x,z));}
  float d=.17f+.07f*noise(vec3(x*.55f,2,z*.55f))+.030f*noise(vec3(x*1.9f,5,z*1.9f));if(near<3)d+=.26f*std::exp(-std::max(0.f,near)/.42f)*(1+.5f*noise(vec3(x*1.3f,8,z*1.3f)));d+=.13f*bank*(1-tr)*(1+.6f*noise(vec3(x*1.7f,4,z*1.7f)));d=mix(d,.035f+.018f*noise(vec3(x*3.3f,6,z*3.3f)),tr)-.030f*rut;
  for(auto&p:piles){float dx=x-p[0],dz=z-p[1],q=std::sqrt(dx*dx+dz*dz)/p[2];if(q<1)d+=p[3]*std::pow(1-q*q,1.3f)*(1+.35f*noise(vec3(x*2.6f,9,z*2.6f)));}
  for(auto&c:cuts)if(x>c[0]&&x<c[2]&&z>c[1]&&z<c[3])return std::min(b+d,-.6f);
  if(x>-14.8f){ // paved strip and passages: thin snow with bare cobbles where people walk
    float thin=d-.17f-.055f+.07f*noise(vec3(x*.9f,12,z*.9f));d=mix(thin,d,smooth(-13.6f,-14.8f,x));}
  return b+d;}
void Ground::emit(World&Wd){W=&Wd;const float x0=-35.6f,x1=-9.f,z0=-165.f,z1=60.f,c=.28f;int nx=std::round((x1-x0)/c),nz=std::round((z1-z0)/c);float cx=(x1-x0)/nx,cz=(z1-z0)/nz;std::vector<float> H((size_t)(nx+1)*(nz+1));std::vector<float> D(H.size());std::vector<uint8_t> in(H.size(),0);
  pfor(nz+1,[&](size_t j){for(int i=0;i<=nx;i++){float x=x0+i*cx,z=z0+j*cz;size_t k=j*(nx+1)+i;bool deep=false;for(auto&r:houses)if(rectDist(r,x,z)<-.45f){deep=true;break;}in[k]=deep;if(deep){H[k]=base(x,z);D[k]=0;continue;}H[k]=h(x,z);if(x<-32.f){float T=W->T.h(x,z),lane=0;vec2 w(0,1e9f);if(way){w=way(x,z);lane=smooth(1.1f,.3f,w.y);}H[k]=mix(H[k],T+.012f,smooth(-33.2f,-35.3f,x)*(1-lane));/* the yard ground runs out level with the hillside, and under the lanes that arrive there */if(lane>0)H[k]=mix(H[k],w.x-.14f,lane*smooth(-33.3f,-34.7f,x));}if(i==0)H[k]=W->T.h(x,z)-.3f;D[k]=trail(x,z);}});
  Mesh sn,tr,pv;std::vector<int> ia(H.size(),-1),ib(H.size(),-1);auto V=[&](Mesh&m,std::vector<int>&id,size_t k,bool t){int&q=id[k];if(q<0){q=m.P.size();m.P.push_back({x0+(k%(nx+1))*cx,H[k],z0+(k/(nx+1))*cz});size_t i=k%(nx+1),j=k/(nx+1);size_t l=i?k-1:k,r=i<(size_t)nx?k+1:k,u=j?k-(nx+1):k,d=j<(size_t)nz?k+(nx+1):k;m.N.push_back(normalize(vec3(-(H[r]-H[l])/((r-l)*cx),1,-(H[d]-H[u])/(((d-u)/(nx+1))*cz))));if(t)m.A.push_back(vec4(D[k]*(.42f+.22f*noise(vec3(m.P.back().x*.9f,3,m.P.back().z*.9f))),0,0,0));}return (uint32_t)q;};
  for(int j=0;j<nz;j++)for(int i=0;i<nx;i++){size_t a=(size_t)j*(nx+1)+i,b=a+1,d=a+nx+2,e=a+nx+1;if(in[a]&&in[b]&&in[d]&&in[e])continue;bool t=D[a]+D[b]+D[d]+D[e]>.02f;Mesh&m=t?tr:sn;auto&id=t?ib:ia;m.quad(V(m,id,a,t),V(m,id,e,t),V(m,id,d,t),V(m,id,b,t));}
  Wd.S.add(std::move(sn),Wd.K.snow());Wd.S.add(std::move(tr),Wd.K.snowTrod());
  int px=(int)((x1+15.2f)/.6f);for(int j=0;j<=nz;j+=2)(void)j;pv=gridMesh(px,(int)((z1-z0)/.9f),[&](float u,float v){float x=mix(-15.2f,x1,u),z=mix(z0,z1,v);return vec3(x,base(x,z)+.004f,z);});for(auto&f:pv.F)std::swap(f[1],f[2]);pv.normals();for(auto&u:pv.UV)u=vec2(0,0);Wd.S.add(std::move(pv),Wd.K.cobble({.46f,.022f,262},.17f,.30f));}
}
