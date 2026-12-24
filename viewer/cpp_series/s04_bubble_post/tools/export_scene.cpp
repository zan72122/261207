// 元の main.cpp の場面構築をそのまま使い、renderScene を差し替える書き出し器。
// 太陽・空・顔まわりの面光源を頂点に焼き、元の現像(post.cpp の階調)を掛けた表示色を書き出す。
#include "post.cpp"
#include "world.h"
#include "bsdf.h"
#include <cstdio>
#include <algorithm>

static FILE*F;
static void u32(uint32_t v){fwrite(&v,4,1,F);} static void str(const std::string&s){u32(s.size());fwrite(s.data(),1,s.size(),F);}
template<class T> static void vec(const std::vector<T>&v){u32(v.size());if(v.size())fwrite(v.data(),sizeof(T),v.size(),F);}

static float gExpo=1.f;
// post.cpp の階調(ブルームと誤差拡散を除く)
static uint32_t tone(vec3 c,float alpha){
  vec3 r=agx(c*gExpo);vec3 lab=lin2oklab(r);float L=lab.x,C=std::sqrt(lab.y*lab.y+lab.z*lab.z),H=std::atan2(lab.z,lab.y);
  {const float K=1.45f,P=.58f;L=sat(L);if(L>P)L=P+(1-P)*std::min(1.f,(1-std::exp(-K*(L-P)/(1-P)))/(1-std::exp(-K*.95f)));}
  L=.115f+.868f*L;float sh=1-smooth(.12f,.42f,L);
  vec2 tint(std::cos(285*PI/180),std::sin(285*PI/180)),cool(std::cos(225*PI/180),std::sin(225*PI/180));vec2 ab(C*std::cos(H),C*std::sin(H));ab=ab+tint*(.022f*sh);float c1=length(ab),mn=.0075f;
  if(c1<mn){vec2 d=c1>1e-4f?ab*(1/c1):cool;d=d*.4f+cool*.6f;ab=d*(mn/std::max(length(d),1e-3f));}
  vec3 q=oklab2lin({L,ab.x,ab.y});float k=1;for(int t=0;t<20&&(maxc(q)>1||minc(q)<0);t++){k*=.93f;q=oklab2lin({L,ab.x*k,ab.y*k});}
  uint32_t o=0;for(int i=0;i<3;i++)o|=uint32_t(clampf(lin2srgb(q[i])*255+.5f,3,253))<<(8*i);return o|(uint32_t(sat(alpha)*255+.5f)<<24);}

// ---------- 光 ----------
static Scene*gS;static RTCDevice gDev;static RTCScene gOcc;
static bool occluded(vec3 p,vec3 d,float dist){RTCRay r;r.org_x=p.x;r.org_y=p.y;r.org_z=p.z;r.dir_x=d.x;r.dir_y=d.y;r.dir_z=d.z;r.tnear=.0012f;r.tfar=dist;r.time=0;r.mask=0xffffffff;r.flags=0;rtcOccluded1(gOcc,&r);return r.tfar<0;}
static constexpr int EW=256,EH=128;static std::vector<vec3> gEnv;
static vec3 envL(vec3 d){d=normalize(d);float u=std::atan2(d.z,d.x)/(2*PI);if(u<0)u+=1;float v=std::acos(clampf(d.y,-1,1))*INVPI;return gEnv[std::min(EH-1,int(v*EH))*EW+std::min(EW-1,int(u*EW))];}
static vec3 ambL(vec3 d){vec3 e=envL(vec3(d.x,std::fabs(d.y),d.z));if(d.y<0)e=mix(e,vec3(dot(e,vec3(.3f,.5f,.2f)))*vec3(.9f,.75f,.55f),sat(-d.y*1.5f))*.55f;return e;} // 下半球は花畑の照り返し
struct Light{vec3 E{0};vec3 L[4];vec3 Li[4];int n=0;};
static Light lightAt(vec3 p,vec3 n,uint32_t seed,int rays,float wrap,bool shadows){
  Light o;Scene&S=*gS;Rng r(seed*2654435761u+17);p+=n*.0008f;
  // 灯りの並びは頂点によらず固定する(肌で隣どうしを均せるように)
  {vec3 L=S.sun.dir;float c=sat((dot(n,L)+wrap)/(1+wrap)),vis=c>0?1.f:0.f;if(c>0&&shadows){Frame fs(L);int hit=0;for(int k=0;k<12;k++){vec3 d=normalize(L+(fs.t*(2*r.f()-1)+fs.b*(2*r.f()-1))*.05f);if(occluded(p,d,400))hit++;}vis=1-hit/12.f;}
    o.L[0]=L;o.Li[0]=S.sun.E*vis;o.n=1;o.E+=o.Li[0]*(c*INVPI);}
  for(auto&q:S.quads){if(o.n>3)break;vec3 w=q.c-p;float d2=length2(w);if(d2>36)continue;vec3 L=normalize(w);float ce=std::max(0.f,dot(q.n,-L));ce=std::pow(ce,1.f+2*(1-q.spread));float c=sat((dot(n,L)+wrap)/(1+wrap));
    float vis=c>0?1.f:0.f;if(shadows&&c>0){int hit=0;for(int k=0;k<12;k++){vec3 d=q.c+q.u*(2*r.f()-1)+q.v*(2*r.f()-1)-p;float len=length(d);if(occluded(p,d*(1/len),len*.95f))hit++;}vis=1-hit/12.f;}
    vec3 E=q.L*(q.area*ce/(d2+q.area))*vis;o.L[o.n]=L;o.Li[o.n]=E;o.n++;o.E+=E*(c*INVPI);}
  Frame f(n);vec3 a(0);for(int i=0;i<rays;i++){vec3 h=cosHemi({(i+r.f())/rays,r.f()});vec3 d=f.toWorld(h);if(shadows&&occluded(p,d,3))a+=ambL(d)*.22f;else a+=ambL(d);}
  o.E+=a*(1.f/std::max(1,rays));return o;}
static vec3 shade(const Surf&s,const Light&l,vec3 n,vec3 v){
  vec3 base=s.base*(1-s.metal);
  vec3 c=base*l.E+s.emit;
  if(maxc(s.sheen)>0){float g=1-std::fabs(dot(n,v));c+=s.sheen*l.E*(.12f+.55f*g*g);}
  c+=s.trans*l.E*.18f;
  float a=std::max(.08f,s.rough*s.rough);vec3 F0=mix(vec3(.04f*s.spec),s.base,s.metal);
  vec3 sp(0);for(int i=0;i<l.n;i++){vec3 h=normalize(l.L[i]+v);float nh=sat(dot(n,h)),d=nh*nh*(a*a-1)+1;sp+=l.Li[i]*(sat(dot(n,l.L[i]))*std::min(20.f,a*a/(PI*d*d))*.2f);}
  vec3 R=reflect(-v,n);vec3 env=mix(ambL(R),l.E,sat(s.rough));
  c+=F0*(sp+env*(.25f+.7f*s.metal));
  return c;}
static vec3 gCam;
static vec3 viewDir(vec3 p){return normalize(normalize(gCam-p)+normalize(PELVIS+vec3(-.63f,.775f,1.65f)-p));}
static Hit mk(vec3 p,vec3 po,vec3 n,vec3 wo,vec2 uv,vec4 A,vec4 ia){Hit h;h.p=p;h.po=po;h.ng=h.ns=h.no=n;h.wo=wo;h.uv=uv;h.A=A;h.ia=ia;h.T=vec3(0);h.pix=.0007f;h.t=2;return h;}
static Surf evalS(const Material&m,const Hit&h){Surf s;s.n=h.ns;s.T=h.T;if(m.eval)m.eval(h,s);if(m.kind==MK::HAIR){float bn=s.hairBn;float d=5.969f-.215f*bn+2.532f*bn*bn-10.73f*std::pow(bn,3.f)+5.574f*std::pow(bn,4.f)+.245f*std::pow(bn,5.f);for(int k=0;k<3;k++)s.base[k]=std::exp(-std::sqrt(std::max(0.f,s.hairSigma[k]))*d);}return s;}
static bool thinName(const std::string&n){return n=="tulle"||n=="lace"||n=="petal"||n=="leaf"||n=="foliage"||n=="skirt"||n=="bodiceSatin"||n=="satin"||n=="paper"||n=="piping"||n=="thread";}

void renderScene(Scene&S,const Camera&cam,const RenderOpts&o){
  gS=&S;gCam=cam.pos;
  gEnv.resize(EW*EH);pfor(EH,[&](size_t j){for(int i=0;i<EW;i++){float th=PI*(j+.5f)/EH,ph=2*PI*(i+.5f)/EW;gEnv[j*EW+i]=S.env(vec3(std::sin(th)*std::cos(ph),std::cos(th),std::sin(th)*std::sin(ph)));}});
  // 影の形状: 静止した不透明の三角形メッシュ
  gDev=rtcNewDevice(nullptr);gOcc=rtcNewScene(gDev);
  std::vector<std::pair<size_t,float>> dup;
  for(auto&g:S.geos){if(g->type!=0||g->mesh.F.empty())continue;
    {std::pair<size_t,float> k{g->mesh.P.size(),g->mesh.P[0].x};if(std::find(dup.begin(),dup.end(),k)!=dup.end())continue;dup.push_back(k);} // 二重に組まれた肌が自分に影を落とさないようにconst Material&m=S.mats[g->mat];if(m.kind!=MK::SURFACE||m.name=="tulle"||m.name=="lace"||m.name=="cornea")continue;
    Mesh&M=g->mesh;auto e=rtcNewGeometry(gDev,RTC_GEOMETRY_TYPE_TRIANGLE);float*vb=(float*)rtcSetNewGeometryBuffer(e,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,12,M.P.size());memcpy(vb,M.P.data(),M.P.size()*12);uint32_t*ib=(uint32_t*)rtcSetNewGeometryBuffer(e,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,12,M.F.size());memcpy(ib,M.F.data(),M.F.size()*12);rtcCommitGeometry(e);rtcAttachGeometry(gOcc,e);rtcReleaseGeometry(e);}
  rtcCommitScene(gOcc);
  F=fopen((o.out+".scene").c_str(),"wb");
  // 空(全天の表示色)
  {const int W=2048,H=1024;std::vector<uint8_t> img((size_t)W*H*3);pfor(H,[&](size_t y){for(int x=0;x<W;x++){float th=PI*(y+.5f)/H,ph=2*PI*(x+.5f)/W;vec3 d(std::sin(th)*std::cos(ph),std::cos(th),std::sin(th)*std::sin(ph));uint32_t c=tone(S.env(d),1);for(int k=0;k<3;k++)img[(y*W+x)*3+k]=(c>>(8*k))&255;}},4);
    FILE*t=fopen((o.out+".sky.ppm").c_str(),"wb");fprintf(t,"P6 %d %d 255\n",W,H);fwrite(img.data(),1,img.size(),t);fclose(t);}
  // 封筒と切手の模様(4 色)
  {FILE*t=fopen((o.out+".tex").c_str(),"wb");const int W=512,H=360;Light ref;
    for(auto&m:S.mats){if(m.name!="paper"&&m.name!="stamp")continue;bool stamp=m.name=="stamp";for(int var=0;var<(stamp?1:4);var++){std::vector<uint32_t> img((size_t)W*H*(stamp?1:2));
          for(int side=0;side<(stamp?1:2);side++)pfor(H,[&](size_t y){for(int x=0;x<W;x++){float u=(x+.5f)/W,v=(y+.5f)/H;vec3 p=stamp?vec3((u-.5f)*.15f,(v-.5f)*.185f,0):vec3(u-.5f,(v-.5f)*.7f,0);vec3 n(0,0,side?-1.f:1.f);Hit h=mk(p,p,n,n,vec2(u,v),vec4(),vec4((float)var,0,0,0));h.pix=.0012f;Surf s=evalS(m,h);img[(size_t)side*W*H+y*W+x]=tone((s.base+s.trans*.35f)*vec3(3.0f,2.85f,2.75f),1);}});
          {uint32_t h[3]={(uint32_t)var,(uint32_t)W,(uint32_t)(H*(stamp?1:2))};char nm[8]={0};strncpy(nm,m.name.c_str(),7);fwrite(nm,1,8,t);fwrite(h,4,3,t);}fwrite(img.data(),4,img.size(),t);}}fclose(t);}
  std::vector<int> count(S.objs.size(),0);for(auto&I:S.insts)count[I.obj]++;
  struct Item{std::shared_ptr<Geo> g;int obj;const Instance*I;};std::vector<Item> items;
  for(auto&g:S.geos)items.push_back({g,-1,nullptr});
  std::vector<char> done(S.objs.size(),0);
  for(auto&I:S.insts){if(count[I.obj]<=2){for(auto&g:S.objs[I.obj].g)items.push_back({g,-1,&I});}
    else if(!done[I.obj]){done[I.obj]=1;for(auto&g:S.objs[I.obj].g)items.push_back({g,I.obj,&I});}}
  u32(items.size());uint32_t gi=0;
  for(auto&it:items){Geo&g=*it.g;const Material&m=S.mats[g.mat];const Instance*I=it.I;vec4 ia=I?I->a:vec4();gi++;bool shared=it.obj>=0;
    u32(g.type);str(m.name);u32((int)m.kind);u32(it.obj+1);
    auto wp=[&](vec3 p){return I&&!shared?I->x.pt(p):p;};auto wn=[&](vec3 n){return I&&!shared?normalize(I->x.nrm(n)):n;};
    size_t cnt=g.type==0?g.mesh.F.size():(g.type==1?g.cur.I.size():g.sph.P.size());printf("item %u %s type %d obj %d n %zu\n",gi,m.name.c_str(),g.type,it.obj,cnt);fflush(stdout);
    if(g.type==0){Mesh&M=g.mesh;if(M.N.size()!=M.P.size())M.normals();
      std::vector<std::pair<uint32_t,int>> at(M.P.size(),{0,-1});for(size_t f=0;f<M.F.size();f++)for(int k=0;k<3;k++)at[M.F[f][k]]={(uint32_t)f,k};
      std::vector<uint32_t> C(M.P.size(),0xff808080u);std::vector<float> thick;
      if(m.kind==MK::FILM){thick.resize(M.P.size());for(size_t v=0;v<M.P.size();v++){Hit h=mk(wp(M.P[v]),M.P[v],wn(M.N[v]),wn(M.N[v]),vec2(),vec4(),ia);thick[v]=m.thick(h);}}
      else{int rays=shared?0:(M.P.size()>300000?20:40);
        // 姫と郵便屋さんの肌は、受けた光を隣の頂点と均してから色にする(点描状のむらと硬い影の段を防ぐ)
        bool soft=!shared&&m.name=="skin";std::vector<Light> LL;std::vector<std::vector<uint32_t>> nb;
        if(soft){LL.resize(M.P.size());pfor(M.P.size(),[&](size_t v){vec3 n=wn(M.N[v]);LL[v]=lightAt(wp(M.P[v]),n,v+gi*7919,96,.3f,true);},64);
          nb.resize(M.P.size());for(auto&f:M.F)for(int k=0;k<3;k++){nb[f[k]].push_back(f[(k+1)%3]);nb[f[k]].push_back(f[(k+2)%3]);}
          for(int iter=0;iter<24;iter++){auto Q=LL;pfor(LL.size(),[&](size_t v){if(nb[v].empty())return;vec3 E(0),Li[4]={vec3(0),vec3(0),vec3(0),vec3(0)};for(auto j:nb[v]){E+=Q[j].E;for(int k=0;k<4;k++)Li[k]+=Q[j].Li[k];}float w=1.f/nb[v].size();LL[v].E=mix(Q[v].E,E*w,.7f);for(int k=0;k<4;k++)LL[v].Li[k]=mix(Q[v].Li[k],Li[k]*w,.7f);},256);}}
        pfor(M.P.size(),[&](size_t v){if(at[v].second<0)return;vec3 po=M.P[v],p=wp(po),n=wn(M.N[v]);vec3 vd=shared?n:viewDir(p);if(thinName(m.name)&&dot(n,vd)<0)n=-n;
          Hit h=mk(p,po,n,vd,M.UV.size()>v?M.UV[v]:vec2(),M.A.size()>v?M.A[v]:vec4(),ia);h.prim=at[v].first;h.bary=vec3(at[v].second==0,at[v].second==1,at[v].second==2);h.u=h.bary.y;h.v=h.bary.z;Surf s=evalS(m,h);
          Light l;if(shared){ // 共有する実体は「上向きの日なた」を基準にする
              vec3 up=normalize(vec3(n.x*.4f,1,n.z*.4f));l=lightAt(vec3(0,200,0),up,v,8,.3f,false);l.E=l.E*.72f;vd=up;n=up;}
            else if(soft)l=LL[v];
            else l=lightAt(p,n,v+gi*7919,rays,(m.name=="skin"||m.name=="caruncle")?.3f:0.f,m.name!="land"||length(vec2(p.x,p.z))<12);
          if(m.name=="skin")l.E=l.E*vec3(1.04f,1.0f,.97f);
          if(m.name=="ivorySatin"||m.name=="tulle")l.E=l.E*1.45f+vec3(.10f,.10f,.11f); // 膜の内側で回り込む光の代わり
          vec3 sn=shared?n:(s.sss?n:(dot(s.n,n)>.3f?s.n:n));vec3 c=shade(s,l,sn,vd);
          if(!shared&&length2(S.fogBeta)>0){float d=length(p-gCam);if(d>8){vec3 T=vexp(S.fogBeta*(-.45f*d*std::exp(-std::max(p.y,0.f)/S.fogH)));c=c*T+S.fogCol(normalize(p-gCam))*(vec3(1)-T);}}
          C[v]=tone(c,s.alpha);},128);}
      std::vector<vec3> P=M.P,N=M.N;for(auto&p:P)p=wp(p);for(auto&n:N)n=wn(n);
      std::vector<vec2> uv=M.UV;uv.resize(M.P.size());std::vector<vec4> A=M.A;A.resize(M.P.size());
      vec(P);vec(N);vec(uv);vec(A);vec(M.F);vec(C);vec(thick);}
    else if(g.type==1){Curves&c=g.cur;std::vector<uint32_t> col(c.I.size());
      pfor(c.I.size(),[&](size_t i){vec3 po=c.P[c.I[i]+1].xyz(),p=wp(po),q=wp(c.P[c.I[i]+2].xyz());vec3 T=normalize(q-p);vec3 vd=shared?vec3(0,.5f,.87f):viewDir(p);vec3 n=vd-T*dot(vd,T);n=length2(n)>1e-8f?normalize(n):vd;
        Hit h=mk(p,po,n,vd,vec2(mix(c.A[i].x,c.A[i].y,.5f),.5f),c.A[i],ia);h.curve=true;h.T=T;h.prim=i;Surf s=evalS(m,h);
        Light l=lightAt(shared?vec3(0,200,0):p,shared?vec3(0,1,0):n,i,shared?4:12,1.f,false);
        vec3 E=l.E;vec3 sp(0);if(m.kind==MK::HAIR){E=ambL(n)*.55f;for(int k=0;k<l.n;k++){vec3 L=l.L[k],Li=l.Li[k];if(!shared&&occluded(p+L*.006f,L,3))Li=Li*.3f;float tl=dot(T,L),tv=dot(T,vd),sl=std::sqrt(std::max(0.f,1-tl*tl)),sv=std::sqrt(std::max(0.f,1-tv*tv));E+=Li*(sl*INVPI*.6f);sp+=Li*(std::pow(sat(sl*sv-tl*tv),40.f)*.10f);}}
        vec3 cc=s.base*E*(m.kind==MK::HAIR?1.2f:1.f)+(s.base*.7f+vec3(.02f))*sp;
        if(m.kind==MK::HAIR&&m.name=="hair")cc=mix(cc,vec3(1.f,.95f,.60f)*lum(cc),.5f);col[i]=tone(cc,1);},256);
      std::vector<vec4> P=c.P;if(I&&!shared){float sc=length(I->x.c0);for(auto&p:P)p=vec4(I->x.pt(p.xyz()),p.w*sc);}
      vec(P);vec(c.I);vec(c.A);vec(col);}
    else {std::vector<uint32_t> col(g.sph.P.size());std::vector<vec4> P=g.sph.P;
      pfor(P.size(),[&](size_t i){vec3 p=wp(P[i].xyz());vec3 vd=viewDir(p);Hit h=mk(p,P[i].xyz(),vd,vd,vec2(),vec4(),ia);Surf s=evalS(m,h);Light l=lightAt(p+vd*P[i].w,vd,i,16,.5f,!shared);col[i]=tone(shade(s,l,vd,vd),1);},64);
      if(I&&!shared)for(auto&p:P)p=vec4(I->x.pt(p.xyz()),p.w*length(I->x.c0));
      vec(P);vec(col);}
  }
  // インスタンス(3 個以上ある物体): 物体番号・行列(列ベクトル 4 本)・属性
  std::vector<const Instance*> in;for(auto&I:S.insts)if(count[I.obj]>2)in.push_back(&I);
  u32(in.size());for(auto*I:in){u32(I->obj+1);fwrite(&I->x,48,1,F);fwrite(&I->a,16,1,F);}
  fwrite(&S.sun.dir,12,1,F);
  fclose(F);printf("export done\n");}
