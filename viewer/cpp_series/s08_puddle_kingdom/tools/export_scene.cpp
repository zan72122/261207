// 元の場面構築コードをそのまま実行し、材質の eval を頂点ごとに呼んで、場面を生のバイナリに書き出す(描画はしない)。
#include "world.h"
#include "human.h"
#include <map>
#include <sys/stat.h>
static FILE*F;
static void u32(uint32_t v){fwrite(&v,4,1,F);} static void str(const std::string&s){u32(s.size());fwrite(s.data(),1,s.size(),F);}
template<class T> static void vec(const std::vector<T>&v){u32(v.size());if(v.size())fwrite(v.data(),sizeof(T),v.size(),F);}
struct Col{vec3 base;float rough,metal,alpha;vec3 emit;};
static const vec3 EYE_CAM(.02f,.50f,4.95f); // 視点依存の色(水面の虹・真珠)は全景カメラから見た値にする
static Col ev(const Material&m,const Hit&h){Surf s;s.n=h.ns;s.T=h.T;if(m.eval)m.eval(h,s);Col c{s.base+s.trans*.45f,s.rough,s.metal,s.alpha,s.emit};
  if(m.kind==MK::HAIR){float bn=s.hairBn;float d=5.969f-.215f*bn+2.532f*bn*bn-10.73f*std::pow(bn,3.f)+5.574f*std::pow(bn,4.f)+.245f*std::pow(bn,5.f);for(int k=0;k<3;k++)c.base[k]=std::exp(-std::sqrt(std::max(0.f,s.hairSigma[k]))*d);}
  if(m.name=="puddle"){c.base=s.film;c.alpha=s.filmA;c.rough=0;}
  return c;}
static Hit mk(vec3 p,vec3 po,vec3 n,vec2 uv,vec4 A,vec4 ia){Hit h;h.p=p;h.po=po;h.ng=h.ns=h.no=n;h.wo=normalize(EYE_CAM-p);h.uv=uv;h.A=A;h.ia=ia;h.T=vec3(1,0,0);h.pix=.0012f;h.t=2;return h;}
int main(int argc,char**argv){setvbuf(stdout,nullptr,_IOLBF,0);if(argc<4){puts("usage: export <data dir> <cache dir> <out file>");return 1;}gData=argv[1];gCache=argv[2];mkdir(gCache.c_str(),0755);
  World w;buildMaterials(w);buildStreet(w);buildWater(w);buildKingdom(w);buildPrincess(w,0);buildFlora(w);buildSky(w.s);
  Scene&S=w.s;Princess&P=princess();F=fopen(argv[3],"wb");
  fwrite(&P.eyeC[0],12,1,F);fwrite(&P.eyeC[1],12,1,F);vec3 sd=SUNDIR;fwrite(&sd,12,1,F);
  u32(S.mats.size());for(auto&m:S.mats){str(m.name);u32((int)m.kind);u32(m.thin);}
  std::vector<std::shared_ptr<Geo>> gs;std::vector<int> owner;for(auto&g:S.geos){gs.push_back(g);owner.push_back(-1);}
  for(size_t i=0;i<S.objs.size();i++)for(auto&g:S.objs[i].g){gs.push_back(g);owner.push_back(i);}
  std::vector<int> first(S.objs.size(),-1);for(size_t i=0;i<S.insts.size();i++)if(first[S.insts[i].obj]<0)first[S.insts[i].obj]=i;
  u32(gs.size());
  for(size_t gi=0;gi<gs.size();gi++){Geo&g=*gs[gi];int own=owner[gi];const Instance*I=own>=0&&first[own]>=0?&S.insts[first[own]]:nullptr;vec4 ia=I?I->a:vec4();const Material&m=S.mats[g.mat];
    u32(g.type);u32(g.mat);u32(own+1);
    if(g.type==0){Mesh&M=g.mesh;if(M.N.size()!=M.P.size())M.normals();std::vector<Col> C(M.P.size(),Col{vec3(.5f),.5f,0,1,vec3(0)});
      std::vector<std::pair<uint32_t,int>> at(M.P.size(),{0,-1});for(size_t f=0;f<M.F.size();f++)for(int k=0;k<3;k++)at[M.F[f][k]]={(uint32_t)f,k};
      auto one=[&](size_t v){if(at[v].second<0)return;vec3 po=M.P[v],p=I?I->x.pt(po):po,n=M.N[v];if(I)n=normalize(I->x.nrm(n));
        Hit h=mk(p,po,n,M.UV.size()>v?M.UV[v]:vec2(),M.A.size()>v?M.A[v]:vec4(),ia);h.prim=at[v].first;h.bary=vec3(at[v].second==0,at[v].second==1,at[v].second==2);h.u=h.bary.y;h.v=h.bary.z;C[v]=ev(m,h);};
      if(m.name=="skin"){for(size_t v=0;v<M.P.size();v++)one(v);} else pfor(M.P.size(),one,256);
      vec(M.P);vec(M.N);vec(M.F);vec(C);}
    else if(g.type==1){Curves&c=g.cur;vec(c.P);vec(c.I);std::vector<vec3> col(c.I.size(),vec3(.3f));
      pfor(c.I.size(),[&](size_t i){vec3 p=c.P[c.I[i]+1].xyz();Hit h=mk(p,p,vec3(0,0,1),vec2(mix(c.A[i].x,c.A[i].y,.5f),.5f),c.A[i],ia);h.curve=true;h.T=normalize(c.P[c.I[i]+2].xyz()-p);h.prim=i;col[i]=ev(m,h).base;},512);vec(col);}
    else {vec(g.sph.P);std::vector<vec3> col;for(auto&s:g.sph.P){vec3 p=s.xyz();if(I)p=I->x.pt(p);col.push_back(ev(m,mk(p,s.xyz(),vec3(0,1,0),vec2(),vec4(),ia)).base);}vec(col);}
  }
  // instances: object, 3x4 transform, colour (ratio against the first instance; absolute for roof tiles)
  u32(S.insts.size());
  for(size_t i=0;i<S.insts.size();i++){auto&I=S.insts[i];Geo&g=*S.objs[I.obj].g[0];vec3 col(1);
    if(g.type==0&&!g.mesh.F.empty()){const Material&m=S.mats[g.mat];if(m.kind==MK::SURFACE){size_t v=g.mesh.F[g.mesh.F.size()/2][0];vec3 po=g.mesh.P[v],n=g.mesh.N[v];
        auto at=[&](const Instance&J){return ev(m,mk(J.x.pt(po),po,normalize(J.x.nrm(n)),g.mesh.UV.size()>v?g.mesh.UV[v]:vec2(.3f,.5f),g.mesh.A.size()>v?g.mesh.A[v]:vec4(),J.a)).base;};
        vec3 b=at(I);if(m.name=="kroof")col=b;else{vec3 a=at(S.insts[first[I.obj]]);for(int k=0;k<3;k++)col[k]=clampf(b[k]/std::max(.01f,a[k]),.3f,3.f);}}}
    u32(I.obj);fwrite(&I.x,48,1,F);fwrite(&col,12,1,F);}
  fclose(F);
  // sky (linear, clipped) for the background and the environment light
  {const int W=1024,H=512;FILE*t=fopen((std::string(argv[3])+".sky.ppm").c_str(),"wb");fprintf(t,"P6 %d %d 255\n",W,H);
    for(int j=0;j<H;j++)for(int i=0;i<W;i++){float th=(j+.5f)/H*PI,ph=(i+.5f)/W*2*PI;vec3 c=skyColor(S,{std::sin(th)*std::cos(ph),std::cos(th),std::sin(th)*std::sin(ph)});for(int k=0;k<3;k++)fputc(int(lin2srgb(c[k]*.55f)*255+.5f),t);}fclose(t);}
  // rainbow film of the puddle (finer than the mesh): RGBA over x[-3.4,3.2] z[-.4,6.3]
  for(auto&m:S.mats)if(m.name=="puddle"){const int W=2048,H=2048;std::vector<uint8_t> img((size_t)W*H*4);
    pfor(H,[&](size_t j){for(int i=0;i<W;i++){vec3 p(mix(-3.4f,3.2f,(i+.5f)/W),0,mix(-.4f,6.3f,(j+.5f)/H));Hit h=mk(p,p,vec3(0,1,0),vec2(),vec4(),vec4());h.pix=.003f;Surf s;s.n=h.ns;m.eval(h,s);
      vec3 c=s.film*s.filmA+s.emit*.8f;float a=sat(maxc(c));for(int k=0;k<3;k++)img[(j*W+i)*4+k]=uint8_t(lin2srgb(a>0?c[k]/a:0)*255+.5f);img[(j*W+i)*4+3]=uint8_t(a*255+.5f);}},8);
    FILE*t=fopen((std::string(argv[3])+".water.rgba").c_str(),"wb");fwrite(img.data(),1,img.size(),t);fclose(t);}
  puts("done");return 0;}
