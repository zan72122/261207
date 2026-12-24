// 元の main.cpp の場面構築をそのまま使い、renderScene を差し替えて場面を生のバイナリに書き出す。
#include "world.h"
#include <map>
#include <cstdio>
static FILE*F;
static void u32(uint32_t v){fwrite(&v,4,1,F);} static void f32(float v){fwrite(&v,4,1,F);} static void str(const std::string&s){u32(s.size());fwrite(s.data(),1,s.size(),F);}
template<class T> static void vec(const std::vector<T>&v){u32(v.size());if(v.size())fwrite(v.data(),sizeof(T),v.size(),F);}
struct Col{vec3 base;float rough,metal,alpha,sss;vec3 trans;};
static Col ev(const Material&m,const Hit&h){Surf s;s.n=h.ns;s.T=h.T;if(m.eval)m.eval(h,s);Col c{s.base,s.rough,s.metal,s.alpha,s.sss?1.f:0.f,s.trans};
  if(m.kind==MK::HAIR){float bn=s.hairBn;float d=5.969f-.215f*bn+2.532f*bn*bn-10.73f*std::pow(bn,3.f)+5.574f*std::pow(bn,4.f)+.245f*std::pow(bn,5.f);for(int k=0;k<3;k++)c.base[k]=std::exp(-std::sqrt(std::max(0.f,s.hairSigma[k]))*d);}
  return c;}
static Hit mk(vec3 p,vec3 po,vec3 n,vec2 uv,vec4 A,vec4 ia){Hit h;h.p=p;h.po=po;h.ng=h.ns=h.no=n;h.wo=n;h.uv=uv;h.A=A;h.ia=ia;h.T=vec3(0);h.pix=.0012f;h.t=2;return h;}
void renderScene(Scene&S,const Camera&,const RenderOpts&o){
  F=fopen((o.out+".scene").c_str(),"wb");
  u32(S.mats.size());for(auto&m:S.mats){str(m.name);u32((int)m.kind);vec3 sig(0);float ior=1.5f;if(m.medium>=0){sig=S.media[m.medium].sigA;ior=S.media[m.medium].ior;}fwrite(&sig,12,1,F);f32(ior);}
  // geos: top-level first, then object geos
  std::vector<std::shared_ptr<Geo>> gs;std::vector<int> owner;for(auto&g:S.geos){gs.push_back(g);owner.push_back(-1);}
  for(size_t i=0;i<S.objs.size();i++)for(auto&g:S.objs[i].g){gs.push_back(g);owner.push_back(i);}
  std::vector<int> first(S.objs.size(),-1);for(size_t i=0;i<S.insts.size();i++)if(first[S.insts[i].obj]<0)first[S.insts[i].obj]=i;
  u32(gs.size());
  for(size_t gi=0;gi<gs.size();gi++){Geo&g=*gs[gi];int own=owner[gi];const Instance*I=own>=0&&first[own]>=0?&S.insts[first[own]]:nullptr;vec4 ia=I?I->a:vec4();const Material&m=S.mats[g.mat];
    u32(g.type);u32(g.mat);u32(own+1);
    if(g.type==0){Mesh&M=g.mesh;if(M.N.size()!=M.P.size())M.normals();std::vector<Col> C(M.P.size(),Col{vec3(.5f),.5f,0,1,0,vec3(0)});std::vector<char> done(M.P.size(),0);
      std::vector<std::pair<uint32_t,int>> at(M.P.size(),{0,-1});for(size_t f=0;f<M.F.size();f++)for(int k=0;k<3;k++)at[M.F[f][k]]={(uint32_t)f,k};
      auto one=[&](size_t v){if(at[v].second<0)return;vec3 po=M.P[v],p=I?I->x.pt(po):po,n=M.N[v];if(I)n=normalize(I->x.nrm(n));
        Hit h=mk(p,po,n,M.UV.size()>v?M.UV[v]:vec2(),M.A.size()>v?M.A[v]:vec4(),ia);h.prim=at[v].first;h.bary=vec3(at[v].second==0,at[v].second==1,at[v].second==2);h.u=h.bary.y;h.v=h.bary.z;C[v]=ev(m,h);};
      if(m.name=="conjunctiva"||m.name=="skin"){for(size_t v=0;v<M.P.size();v++)one(v);} else pfor(M.P.size(),one,256);
      vec(M.P);vec(M.N);std::vector<vec2> uv=M.UV;uv.resize(M.P.size());vec(uv);vec(M.F);vec(C);}
    else if(g.type==1){Curves&c=g.cur;vec(c.P);vec(c.I);vec(c.A);std::vector<vec3> col(c.I.size(),vec3(.3f));
      pfor(c.I.size(),[&](size_t i){vec3 p=c.P[c.I[i]+1].xyz();if(I)p=I->x.pt(p);Hit h=mk(p,c.P[c.I[i]+1].xyz(),vec3(0,0,1),vec2(mix(c.A[i].x,c.A[i].y,.5f),.5f),c.A[i],ia);h.curve=true;h.T=normalize(c.P[c.I[i]+2].xyz()-c.P[c.I[i]+1].xyz());h.prim=i;col[i]=ev(m,h).base;},512);vec(col);}
    else {vec(g.sph.P);}
  }
  u32(S.insts.size());
  // per instance: object, 3x4, attribute, colour ratio against the first instance (leaf age, petal shade ...)
  std::vector<vec3> ratio(S.insts.size(),vec3(1));
  auto sample=[&](const Instance&I){Geo&g=*S.objs[I.obj].g[0];vec3 r(.5f);if(g.type!=0||g.mesh.F.empty())return r;size_t v=g.mesh.F[g.mesh.F.size()/2][0];const Material&m=S.mats[g.mat];if(m.kind!=MK::SURFACE)return vec3(.5f);
    vec3 po=g.mesh.P[v];Hit h=mk(I.x.pt(po),po,normalize(I.x.nrm(g.mesh.N[v])),vec2(.3f,.5f),vec4(),I.a);return ev(m,h).base;};
  for(size_t i=0;i<S.insts.size();i++){int ob=S.insts[i].obj;vec3 a=sample(S.insts[first[ob]]),b=sample(S.insts[i]);for(int k=0;k<3;k++)ratio[i][k]=clampf(b[k]/std::max(.01f,a[k]),.5f,1.8f);}
  for(size_t i=0;i<S.insts.size();i++){auto&I=S.insts[i];u32(I.obj);fwrite(&I.x,48,1,F);fwrite(&I.a,16,1,F);fwrite(&ratio[i],12,1,F);u32(length2(I.vel)>0?1:0);}
  fclose(F);
  // floor tile texture (the only pattern finer than the mesh)
  for(auto&m:S.mats)if(m.name=="encaustic tile"){const int W=1024,H=4096;std::vector<uint8_t> img(W*H*3);
    pfor(H,[&](size_t y){for(int x=0;x<W;x++){vec3 p(mix(-PATH_W-.10f,PATH_W+.10f,(x+.5f)/W),0,mix(NAVE_ZF,NAVE_ZB,(y+.5f)/H));Hit h=mk(p,p,vec3(0,1,0),vec2(),vec4(),vec4());h.pix=.0036f;Col c=ev(m,h);for(int k=0;k<3;k++)img[(y*W+x)*3+k]=uint8_t(lin2srgb(c.base[k])*255+.5f);}},8);
    FILE*t=fopen((o.out+".floor.ppm").c_str(),"wb");fprintf(t,"P6 %d %d 255\n",W,H);fwrite(img.data(),1,img.size(),t);fclose(t);}
}
void postProcess(const std::string&,float,float,const std::string&){}
