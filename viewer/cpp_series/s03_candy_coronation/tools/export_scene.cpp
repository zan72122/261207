// 元の main.cpp の場面構築と照明設定をそのまま使い、renderScene を差し替える。
//   MODE=dump : 形・色を <out>.scene に書き出し、空を <out>.sky に書く
//   MODE=bake : <out>.pts の点の明るさ(元の太陽・面光源・点光源・空)を <out>.lit に書く
#include "world.h"
#include "human.h"
#include <cstdio>
#include <cstring>
static FILE*F;
static void u32(uint32_t v){fwrite(&v,4,1,F);} static void f32(float v){fwrite(&v,4,1,F);} static void str(const std::string&s){u32(s.size());fwrite(s.data(),1,s.size(),F);}
template<class T> static void vec(const std::vector<T>&v){u32(v.size());if(v.size())fwrite(v.data(),sizeof(T),v.size(),F);}
struct Col{vec3 base,trans,emit;float rough,metal;};
static float refDist(const std::string&n){if(n.rfind("arch_",0)==0)return 1.0f;if(n.rfind("big_",0)==0)return .085f;if(n=="bekko")return .024f;if(n.size()>1&&n[0]=='g'&&n[1]>='A'&&n[1]<='Z')return .058f;return .018f;}
static Col ev(const Scene&S,const Material&m,const Hit&h){Surf s;s.n=h.ns;s.T=h.T;if(m.eval)m.eval(h,s);Col c{s.base,s.trans,s.emit,s.rough,s.metal};
  if(m.kind==MK::HAIR){float bn=s.hairBn;float d=5.969f-.215f*bn+2.532f*bn*bn-10.73f*std::pow(bn,3.f)+5.574f*std::pow(bn,4.f)+.245f*std::pow(bn,5.f);for(int k=0;k<3;k++)c.base[k]=std::exp(-std::sqrt(std::max(0.f,s.hairSigma[k]))*d);}
  if(m.kind==MK::DIELECTRIC&&m.medium>=0&&m.name!="jelly"){const Medium&md=S.media[m.medium];float d=refDist(m.name);for(int k=0;k<3;k++)c.base[k]=std::exp(-md.sigA[k]*d);c.trans=vec3(0);}
  return c;}
static Hit mk(vec3 p,vec3 po,vec3 n,vec2 uv,vec4 A,vec4 ia){Hit h;h.p=p;h.po=po;h.ng=h.ns=h.no=n;h.wo=n;h.uv=uv;h.A=A;h.ia=ia;h.T=vec3(0);h.pix=.0012f;h.t=2;return h;}
static bool cloudMat(const Scene&S,const Material&m){return m.medium>=0&&S.media[m.medium].cloud;}

static void dump(Scene&S,const RenderOpts&o){
  F=fopen((o.out+".scene").c_str(),"wb");
  u32(S.mats.size());for(auto&m:S.mats){str(m.name);u32((int)m.kind);}
  std::vector<std::shared_ptr<Geo>> gs;std::vector<int> owner;for(auto&g:S.geos){gs.push_back(g);owner.push_back(-1);}
  for(size_t i=0;i<S.objs.size();i++)for(auto&g:S.objs[i].g){gs.push_back(g);owner.push_back(i);}
  // 雲は当たり判定の殻ではなく、密度の等値面を作り直して出す
  for(auto&g:gs){const Material&m=S.mats[g->mat];if(!cloudMat(S,m)||g->type!=0)continue;const Medium&md=S.media[m.medium];vec3 lo,hi;g->mesh.bounds(lo,hi);bool far=m.name=="cloudFar";
    SDF f=[&](vec3 p){return .30f-md.dens(p);};Mesh n=meshSDF(f,lo,hi,far?.30f:.085f,1.9f,false);if(n.F.size()){g=std::make_shared<Geo>(*g);g->mesh=std::move(n);}}
  std::vector<int> first(S.objs.size(),-1);for(size_t i=0;i<S.insts.size();i++)if(first[S.insts[i].obj]<0)first[S.insts[i].obj]=i;
  u32(gs.size());
  for(size_t gi=0;gi<gs.size();gi++){Geo&g=*gs[gi];int own=owner[gi];const Instance*I=own>=0&&first[own]>=0?&S.insts[first[own]]:nullptr;vec4 ia=I?I->a:vec4();const Material&m=S.mats[g.mat];
    u32(g.type);u32(g.mat);u32(own+1);
    if(g.type==0){Mesh&M=g.mesh;if(M.N.size()!=M.P.size())M.normals();std::vector<Col> C(M.P.size(),Col{vec3(.5f),vec3(0),vec3(0),.5f,0});
      std::vector<std::pair<uint32_t,int>> at(M.P.size(),{0,-1});for(size_t f=0;f<M.F.size();f++)for(int k=0;k<3;k++)at[M.F[f][k]]={(uint32_t)f,k};
      auto one=[&](size_t v){if(at[v].second<0)return;vec3 po=M.P[v],p=I?I->x.pt(po):po,n=M.N[v];if(I)n=normalize(I->x.nrm(n));
        Hit h=mk(p,po,n,M.UV.size()>v?M.UV[v]:vec2(),M.A.size()>v?M.A[v]:vec4(),ia);h.prim=at[v].first;h.bary=vec3(at[v].second==0,at[v].second==1,at[v].second==2);h.u=h.bary.y;h.v=h.bary.z;if(m.name=="velvet")h.wo=-n; /* 表(ラズベリー)側。裏地の判定は視線の向きで決まる */C[v]=ev(S,m,h);
        if(cloudMat(S,m))C[v].base=S.media[m.medium].alb(p);};
      if(m.name=="conjunctiva"||m.name=="skin"){for(size_t v=0;v<M.P.size();v++)one(v);} else pfor(M.P.size(),one,256);
      vec(M.P);vec(M.N);std::vector<vec2> uv=M.UV;uv.resize(M.P.size());vec(uv);vec(M.F);vec(C);}
    else if(g.type==1){Curves&c=g.cur;vec(c.P);vec(c.I);vec(c.A);std::vector<vec3> col(c.I.size(),vec3(.3f));
      pfor(c.I.size(),[&](size_t i){vec3 p=c.P[c.I[i]+1].xyz();if(I)p=I->x.pt(p);Hit h=mk(p,c.P[c.I[i]+1].xyz(),vec3(0,0,1),vec2(mix(c.A[i].x,c.A[i].y,.5f),.5f),c.A[i],ia);h.curve=true;h.T=normalize(c.P[c.I[i]+2].xyz()-c.P[c.I[i]+1].xyz());h.prim=i;col[i]=ev(S,m,h).base;},512);vec(col);}
    else vec(g.sph.P);
  }
  u32(S.insts.size());
  for(auto&I:S.insts){u32(I.obj);fwrite(&I.x,48,1,F);
    // 個体ごとの色違い(マカロンなど): 最初の頂点の色
    vec3 col(-1);Geo&g=*S.objs[I.obj].g[0];if(g.type==0&&g.mesh.F.size()&&S.mats[g.mat].kind==MK::SURFACE){size_t v=g.mesh.F[g.mesh.F.size()/2][0];vec3 po=g.mesh.P[v];Hit h=mk(I.x.pt(po),po,normalize(I.x.nrm(g.mesh.N[v])),vec2(.3f,.5f),vec4(),I.a);col=ev(S,S.mats[g.mat],h).base;}
    fwrite(&col,12,1,F);}
  fclose(F);
  // 絨毯のアイシング模様は頂点より細かいので、uv の上の画像にする
  for(size_t mi=0;mi<S.mats.size();mi++)if(S.mats[mi].name=="jelly"){const int W=512,H=2048;float ylo=1e9f,yhi=-1e9f;for(auto&g:gs)if(g->type==0&&g->mat==(int)mi)for(auto&u:g->mesh.UV){ylo=std::min(ylo,u.y);yhi=std::max(yhi,u.y);}
    std::vector<float> img(W*H*3);pfor(H,[&](size_t y){for(int x=0;x<W;x++){vec2 uv(mix(-.55f,.55f,(x+.5f)/W),mix(ylo,yhi,(y+.5f)/H));Hit h=mk(vec3(uv.x,0,uv.y),vec3(uv.x,0,uv.y),vec3(0,1,0),uv,vec4(),vec4());h.pix=.0016f;Surf s;s.n=h.ns;S.mats[mi].eval(h,s);for(int k=0;k<3;k++)img[(y*W+x)*3+k]=s.base[k];}},8);
    FILE*t=fopen((o.out+".carpet").c_str(),"wb");int wh[2]={W,H};float r[4]={-.55f,.55f,ylo,yhi};fwrite(wh,4,2,t);fwrite(r,4,4,t);fwrite(img.data(),4,img.size(),t);fclose(t);}
  // 空(正距円筒)と光の記録
  {const int W=1024,H=512;std::vector<vec3> img(W*H);pfor(H,[&](size_t y){for(int x=0;x<W;x++){float th=(y+.5f)/H*PI,ph=((x+.5f)/W-.5f)*2*PI;img[y*W+x]=S.env(vec3(std::sin(th)*std::cos(ph),std::cos(th),std::sin(th)*std::sin(ph)));}},4);
    FILE*t=fopen((o.out+".sky").c_str(),"wb");fwrite(img.data(),12,img.size(),t);fclose(t);}
  Human&H=princess().H;Xf hd=H.world*H.B[H.b("head")].G;vec3 e=(princess().eyeC[0]+princess().eyeC[1])*.5f,f=normalize(hd.vec({0,0,1})),r=normalize(hd.vec({1,0,0}));extern vec3 palmPoint();vec3 pa=palmPoint();
  FILE*t=fopen((o.out+".info.json").c_str(),"w");fprintf(t,"{\"eye\":[%f,%f,%f],\"fwd\":[%f,%f,%f],\"sun\":[%f,%f,%f],\"right\":[%f,%f,%f],\"palm\":[%f,%f,%f]}\n",e.x,e.y,e.z,f.x,f.y,f.z,S.sun.dir.x,S.sun.dir.y,S.sun.dir.z,r.x,r.y,r.z,pa.x,pa.y,pa.z);fclose(t);
}

static void bake(Scene&S,const RenderOpts&o){
  RTCDevice dv=rtcNewDevice(nullptr);
  auto occl=[&](const Geo&g){const Material&m=S.mats[g.mat];return g.type==0&&m.kind==MK::SURFACE&&g.mesh.F.size()>0&&m.name!="flame"&&m.name.rfind("pane",0)!=0;};
  auto addGeo=[&](RTCScene sc,const Mesh&M){RTCGeometry g=rtcNewGeometry(dv,RTC_GEOMETRY_TYPE_TRIANGLE);auto*v=(float*)rtcSetNewGeometryBuffer(g,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,12,M.P.size());for(size_t i=0;i<M.P.size();i++)memcpy(v+i*3,&M.P[i],12);
    auto*f=(unsigned*)rtcSetNewGeometryBuffer(g,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,12,M.F.size());memcpy(f,M.F.data(),M.F.size()*12);rtcCommitGeometry(g);rtcAttachGeometry(sc,g);rtcReleaseGeometry(g);};
  RTCScene top=rtcNewScene(dv);for(auto&g:S.geos)if(occl(*g))addGeo(top,g->mesh);
  std::vector<RTCScene> os(S.objs.size(),nullptr);for(size_t i=0;i<S.objs.size();i++){for(auto&g:S.objs[i].g)if(occl(*g)){if(!os[i])os[i]=rtcNewScene(dv);addGeo(os[i],g->mesh);}if(os[i])rtcCommitScene(os[i]);}
  for(auto&I:S.insts)if(os[I.obj]){RTCGeometry g=rtcNewGeometry(dv,RTC_GEOMETRY_TYPE_INSTANCE);rtcSetGeometryInstancedScene(g,os[I.obj]);rtcSetGeometryTransform(g,0,RTC_FORMAT_FLOAT3X4_COLUMN_MAJOR,&I.x);rtcCommitGeometry(g);rtcAttachGeometry(top,g);rtcReleaseGeometry(g);}
  rtcCommitScene(top);
  FILE*f=fopen((o.out+".pts").c_str(),"rb");uint32_t n;if(!f||fread(&n,4,1,f)!=1)exit(1);std::vector<float> in(n*6);if(fread(in.data(),4,in.size(),f)!=in.size())exit(1);fclose(f);
  auto vis=[&](vec3 p,vec3 d,float t){RTCRay r{};r.org_x=p.x;r.org_y=p.y;r.org_z=p.z;r.dir_x=d.x;r.dir_y=d.y;r.dir_z=d.z;r.tnear=.001f;r.tfar=t;r.mask=~0u;rtcOccluded1(top,&r);return r.tfar>=0;};
  vec3 amb(0);{Rng r(1);for(int i=0;i<4000;i++)amb+=S.env(uniSphere({r.f(),r.f()}))/4000.f;}
  std::vector<vec3> out(n);pfor(n,[&](size_t i){vec3 p(in[i*6],in[i*6+1],in[i*6+2]),nn(in[i*6+3],in[i*6+4],in[i*6+5]);Rng r(i*7+3);p+=nn*.0006f;vec3 E(0);Frame fr(nn);
    const int NE=64;vec3 env(0);for(int k=0;k<NE;k++){float u=(k%8+r.f())/8.f,v=(k/8+r.f())/8.f;float rr=std::sqrt(u),a=2*PI*v;vec3 d=fr.t*(rr*std::cos(a))+fr.b*(rr*std::sin(a))+nn*std::sqrt(1-u);
      if(vis(p,d,1.2f))env+=S.env(d);else env+=amb*.28f;} E+=env/float(NE);
    float c=dot(nn,S.sun.dir);if(c>0){int v=0;for(int k=0;k<4;k++){vec3 d=normalize(S.sun.dir+vec3(r.n(),r.n(),r.n())*.008f);v+=vis(p,d,80.f);}E+=S.sun.E*(c*v/4.f/PI);}
    for(auto&q:S.quads){vec3 s(0);const int NQ=8;for(int k=0;k<NQ;k++){vec3 x=q.c+q.u*(2*((k%2+r.f())/2.f)-1)+q.v*(2*((k/2+r.f())/4.f)-1);vec3 d=x-p;float d2=length2(d),l=std::sqrt(d2);d=d*(1/l);float cs=dot(nn,d),cl=-dot(q.n,d);if(cs>0&&cl>0&&vis(p,d,l-.01f))s+=q.L*(cs*cl*q.area/d2/NQ);}E+=s/PI;}
    for(auto&q:S.pts){vec3 d=q.p-p;float d2=length2(d),l=std::sqrt(d2);d=d*(1/l);float cs=dot(nn,d);if(cs>0&&vis(p,d,l-.02f))E+=q.I*(cs/std::max(d2,.01f)/PI);}
    out[i]=E;},64);
  F=fopen((o.out+".lit").c_str(),"wb");vec(out);fclose(F);
}
void renderScene(Scene&S,const Camera&,const RenderOpts&o){const char*m=getenv("MODE");if(m&&!strcmp(m,"bake"))bake(S,o);else dump(S,o);}
void postProcess(const std::string&,float,float,const std::string&){}
