// export_scene.cpp — 元の作品のシーン構築コードとパストレーサーをそのまま取り込み、
// 簡略化したメッシュの頂点色と、浜・海・空のテクスチャを焼き込んで書き出す。元のソースは変更しない。
// 出力 (OUT/): parts.txt, <part>.bin (pos,nrm,col_index,idx), *.raw (線形色), shot はあとで現像する。
#include "render.cpp"      // Renderer (無名名前空間) を使う
#define main mermaid_main
#include "main.cpp"        // lights(), shots()
#undef main
#include <meshoptimizer.h>
#include <cstring>

static std::string OUT;
static int SPP=48;
struct Part{ std::string name; std::vector<vec3> P,N,C,BP,BN; std::vector<float> A,off,spacing; std::vector<uint32_t> I; std::vector<vec2> UV; bool baked=true; };
static std::vector<Part> parts;
static Part& part(const std::string&n){for(auto&p:parts)if(p.name==n)return p;parts.push_back(Part());parts.back().name=n;return parts.back();}
static Renderer*R; static Camera CAM;

// 1点の見え方: 表面のすぐ手前から元のレイトレースをそのまま走らせる
static vec3 viewDir(vec3 p,vec3 n){vec3 c=normalize(CAM.pos-p);float d=dot(n,c);if(d>.25f)return c;return normalize(n+c*.35f);}
static vec3 bakeOne(vec3 p,vec3 n,float off,uint32_t seed,int spp,bool exact=false){
  vec3 v=exact?normalize(CAM.pos-p):viewDir(p,n),s(0);
  for(int k=0;k<spp;k++){Sampler sm(seed,7u,(uint32_t)k,3u);Renderer::Aov av;vec3 c=R->trace(Ray{p+v*off,-v,0},sm,av);float m=maxc(c);if(!std::isfinite(m))c=vec3(0);else if(m>14)c*=14/m;s+=c;}
  s=s/float(spp);
  float D=length(p-CAM.pos);if(D>4&&R->S.aerial>0){float T=std::exp(-(D-3.f)*R->S.aerial);s=s*T+R->S.aerialCol(-v)*(1-T);}
  return s;}

// ---------- メッシュ ----------
struct Src{ std::vector<vec3> P,N; std::vector<uint32_t> I; std::vector<uint8_t> lock; };
static Src toSrc(const Mesh&m){Src s;s.P=m.P;Mesh t=m;if(t.N.size()!=t.P.size())t.normals();s.N=t.N;for(auto&f:m.F)for(int k=0;k<3;k++)s.I.push_back(f[k]);return s;}
static void compact(Src&s){std::vector<uint32_t> map(s.P.size(),~0u);Src o;for(auto i:s.I){if(map[i]==~0u){map[i]=o.P.size();o.P.push_back(s.P[i]);o.N.push_back(s.N[i]);}o.I.push_back(map[i]);}s=std::move(o);}
static void simplify(Src&s,size_t tris,unsigned opt=0,float loose=.02f){
  if(s.I.size()/3<=tris)return;
  // 同じ位置の頂点をまとめる(継ぎ目で割れないように)
  std::vector<uint32_t> remap(s.P.size()),ib(s.I.size());meshopt_generateShadowIndexBuffer(ib.data(),s.I.data(),s.I.size(),s.P.data(),s.P.size(),12,12);
  float err=0;std::vector<uint32_t> o(ib.size());size_t n=meshopt_simplify(o.data(),ib.data(),ib.size(),(const float*)s.P.data(),s.P.size(),12,tris*3,.05f,opt,&err);
  if(n>tris*3*13/10){n=meshopt_simplifySloppy(o.data(),ib.data(),ib.size(),(const float*)s.P.data(),s.P.size(),12,tris*3,loose,&err);}
  o.resize(n);s.I=o;compact(s);}
static void append(Part&q,const Src&s,const Xf&x,float off){uint32_t o=q.P.size();bool flip=dot(x.c0,cross(x.c1,x.c2))<0;
  for(size_t i=0;i<s.P.size();i++){vec3 p=x.pt(s.P[i]),n=normalize(x.nrm(s.N[i]));q.P.push_back(p);q.N.push_back(n);q.off.push_back(off);}
  for(size_t i=0;i<s.I.size();i+=3){q.I.push_back(s.I[i]+o);q.I.push_back(s.I[i+(flip?2:1)]+o);q.I.push_back(s.I[i+(flip?1:2)]+o);}}
static Src ico(int sub){Src s;const float t=(1+std::sqrt(5.f))/2;vec3 v[12]={{-1,t,0},{1,t,0},{-1,-t,0},{1,-t,0},{0,-1,t},{0,1,t},{0,-1,-t},{0,1,-t},{t,0,-1},{t,0,1},{-t,0,-1},{-t,0,1}};
  for(auto&p:v)s.P.push_back(normalize(p));int f[]={0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1};s.I.assign(f,f+60);
  for(int k=0;k<sub;k++){std::map<std::pair<uint32_t,uint32_t>,uint32_t> mid;std::vector<uint32_t> o;auto M=[&](uint32_t a,uint32_t b){auto key=std::make_pair(std::min(a,b),std::max(a,b));auto it=mid.find(key);if(it!=mid.end())return it->second;s.P.push_back(normalize(s.P[a]+s.P[b]));return mid[key]=s.P.size()-1;};
    for(size_t i=0;i<s.I.size();i+=3){uint32_t a=s.I[i],b=s.I[i+1],c=s.I[i+2],ab=M(a,b),bc=M(b,c),ca=M(c,a);for(uint32_t x:{a,ab,ca,ab,b,bc,ca,bc,c,ab,bc,ca})o.push_back(x);}s.I=o;}
  s.N=s.P;return s;}
// 毛: 一定本数ごとに間引き、B スプラインの節点を結ぶ帯にする
static void strands(Part&q,const Curves&c,int every,int step,float widen,vec3 centre,bool faceCam){
  size_t k=0,count=0;
  while(k<c.I.size()){size_t e=k+1;while(e<c.I.size()&&c.I[e]==c.I[e-1]+1)e++;
    if(count++%every==0){std::vector<vec3> pts;std::vector<float> rad;int ns=e-k;
      auto at=[&](int seg,float t){const vec4*P=&c.P[c.I[k+seg]];float t1=1-t;float b0=t1*t1*t1/6,b1=(3*t*t*t-6*t*t+4)/6,b2=(-3*t*t*t+3*t*t+3*t+1)/6,b3=t*t*t/6;pts.push_back(P[0].xyz()*b0+P[1].xyz()*b1+P[2].xyz()*b2+P[3].xyz()*b3);rad.push_back(P[0].w*b0+P[1].w*b1+P[2].w*b2+P[3].w*b3);};
      int m=std::max(1,(ns+step/2)/step);for(int j=0;j<m;j++)at(j*ns/m,0);at(ns-1,1);
      uint32_t o=q.P.size();int n=pts.size();
      for(int j=0;j<n;j++){vec3 T=normalize(pts[std::min(n-1,j+1)]-pts[std::max(0,j-1)]);vec3 out=faceCam?normalize(CAM.pos-pts[j]):normalize(pts[j]-vec3(centre.x,std::min(centre.y,pts[j].y+.02f),centre.z));
        vec3 side=normalize(cross(T,out));vec3 nn=normalize(cross(side,T));if(dot(nn,out)<0)nn=-nn;float w=rad[j]*widen;
        for(int s=-1;s<=1;s+=2){q.P.push_back(pts[j]+side*(w*s));q.N.push_back(nn);q.off.push_back(0);q.BP.push_back(pts[j]);}}
      for(int j=0;j+1<n;j++){uint32_t a=o+j*2;for(uint32_t x:{a,a+1,a+3,a,a+3,a+2})q.I.push_back(x);}}
    k=e;}}

static void writeRawImg(const std::string&fn,int w,int h,const std::vector<vec3>&c){writeRaw(OUT+"/"+fn+".raw",w,h,c);}
static void developRaw(const std::string&fn,float bloom){postProcess(OUT+"/"+fn,CAM.exposure,bloom,OUT+"/"+fn+".png");remove((OUT+"/"+fn+".raw").c_str());}
static void dumpF(FILE*f,const void*d,size_t n){uint64_t k=n;fwrite(&k,8,1,f);fwrite(d,1,n,f);}

int main(int argc,char**argv){
  OUT=argv[1];std::filesystem::create_directories(OUT);if(argc>2)SPP=atoi(argv[2]);
  CAM=shots()["full"];
  World w;buildMaterials(w);buildSky(w);buildShore(w);princess();buildTail(w);buildMagic(w);buildPrincess(w);buildProps(w);lights(w,false);
  Scene&S=w.s;
  Renderer rr(S);R=&rr;rr.clampV=10;rr.maxDepth=12;
  vec3 eyeMid=(princess().eyeC[0]+princess().eyeC[1])*.5f;
  Human&H=princess().H;vec3 headC=(H.world*H.B[H.b("head")].G).pt(H.B[H.b("head")].h);headC=vec3(headC.x,eyeMid.y,headC.z);
  FILE*meta=fopen((OUT+"/parts.txt").c_str(),"w");
  fprintf(meta,"camera %f %f %f %f %f %f %f\neye %f %f %f\nsun %f %f %f\n",CAM.pos.x,CAM.pos.y,CAM.pos.z,CAM.at.x,CAM.at.y,CAM.at.z,CAM.fov,eyeMid.x,eyeMid.y,eyeMid.z,SUN_DIR.x,SUN_DIR.y,SUN_DIR.z);

  // ---------- 静的ジオメトリ ----------
  int hairN=0;
  for(auto&gp:S.geos){Geo&g=*gp;if(g.mat<0)continue;const std::string mn=S.mats[g.mat].name;
    if(g.type==0){
      if(g.mesh.F.empty())continue;
      if(mn=="sand"||mn=="sea")continue; // 専用処理
      size_t nt=g.mesh.F.size();
      if(mn=="skin"){ // 顔まわりは削らない
        Src all=toSrc(g.mesh),face=all,body=all;face.I.clear();body.I.clear();
        for(size_t i=0;i<all.I.size();i+=3){vec3 c=(all.P[all.I[i]]+all.P[all.I[i+1]]+all.P[all.I[i+2]])/3.f;bool isF=length(c-headC)<.17f&&c.y>eyeMid.y-.15f;auto&d=isF?face.I:body.I;for(int k=0;k<3;k++)d.push_back(all.I[i+k]);}
        compact(face);compact(body);printf("skin face %zu body %zu\n",face.I.size()/3,body.I.size()/3);
        simplify(body,70000,meshopt_SimplifyLockBorder);
        append(part("face"),face,Xf(),.0004f);append(part("skin"),body,Xf(),.0004f);continue;}
      size_t target=nt;
      if(mn=="legskin")target=42000;else if(mn=="fin")target=nt>50000?21000:4000;else if(mn=="finray")target=nt/4;
      else if(nt>100000)target=21000;else if(nt>30000)target=nt/4;else if(nt>6000)target=nt/2;
      Src s=toSrc(g.mesh);simplify(s,target);
      std::string cls= mn=="fin"?"fin":mn=="gem"?"gem":(mn=="drop"||mn=="crystal")?"glass":(mn=="gold")?"metal":(mn=="pearl")?"pearl":"solid";
      if(mn=="lace")cls="sheer";
      // 薄布は透ける材質
      {Hit h;h.p=h.po=g.mesh.P[g.mesh.F[0][0]];h.ns=h.ng=h.no=vec3(0,1,0);h.wo=vec3(0,0,1);h.prim=0;h.bary=vec3(1,0,0);if(S.mats[g.mat].thin&&mn!="fin")cls="sheer";}
      printf("mesh %-10s %zu -> %zu (%s)\n",mn.c_str(),nt,s.I.size()/3,cls.c_str());
      append(part(cls),s,Xf(),.0006f);
    } else if(g.type==1){
      int before=part("hair").I.size()/3;
      if(mn=="hair"){ if(hairN==0)strands(part("hair"),g.cur,21,4,8.5f,headC,false);else if(hairN==1)strands(part("hair"),g.cur,2,4,2.2f,headC,false);else strands(part("hair"),g.cur,1,1,1.3f,headC,false);hairN++;}
      else strands(part("lash"),g.cur,1,1,1.0f,headC,true);
      printf("curves %s %zu segs -> hair tris %zu (+%d)\n",mn.c_str(),g.cur.I.size(),part("hair").I.size()/3,(int)part("hair").I.size()/3-before);
    } else {
      if(mn=="bubble")continue; // 地面テクスチャに焼き込む
      std::string cls=mn=="drop"?"glass":mn=="spark"?"spark":"pearl";Src s1=ico(1),s0=ico(0);
      for(auto&v:g.sph.P)append(part(cls),(v.w>.0034f?s1:s0),xfT(v.xyz())*xfS(v.w),std::max(.0004f,v.w*.3f));
      printf("spheres %s %zu\n",mn.c_str(),g.sph.P.size());
    }}

  // ---------- インスタンス ----------
  std::map<const Geo*,Src> lod;std::map<std::string,int> icount;
  for(auto&in:S.insts){auto&ob=S.objs[in.obj];for(auto&gp:ob.g){Geo&g=*gp;const std::string mn=S.mats[g.mat].name;icount[mn]++;
    if(g.type==2){for(auto&v:g.sph.P)append(part("pearl"),ico(0),in.x*xfT(v.xyz())*xfS(v.w),.0006f);continue;}
    if(!lod.count(&g)){Src s;
      if(mn=="scale"){Mesh m=gridMesh(4,6,[](float u,float v){float x=u*2-1;float hw=.56f*std::pow(std::max(0.f,1-std::pow(v,2.9f)),.46f)*mix(.72f,1.f,smooth(0,.35f,v));hw*=std::sqrt(smooth(-.01f,.20f,v));hw=std::max(hw,.02f);float X=x*hw;float Z=1.30f*v-.25f+(.05f*x*x*(1-v));float y=.015f+.135f*v-.030f*v*v-.27f*X*X;return vec3(X,y,Z);});s=toSrc(m);}
      else{s=toSrc(g.mesh);size_t nt=g.mesh.F.size();if(mn=="shell"&&nt>3000)simplify(s,1400);else if(mn=="whorl")simplify(s,3000);else if(mn=="starfish")simplify(s,1500);else if(mn=="thread"&&nt>80)simplify(s,nt>1000?120:32,0,.3f);}
      printf("object %s %zu -> %zu\n",mn.c_str(),g.mesh.F.size(),s.I.size()/3);lod[&g]=s;}
    std::string cls=mn=="cornea"?"cornea":mn=="gem"?"gem":mn=="crystal"?"glass":mn=="scale"?"scale":mn=="pearl"?"pearl":"solid";
    append(part(cls),lod[&g],in.x,.0006f);}}
  for(auto&k:icount)printf("instances %s %d\n",k.first.c_str(),k.second);

  // ---------- 砂: 元と同じ歪んだ格子。パラメータをそのまま UV にする ----------
  auto sandAt=[](float u,float v){float a=u*2-1,b=v*2-1;float x=-.1f+2.1f*a+42*std::pow(std::fabs(a),7.f)*(a<0?-1:1);float z=1.35f+1.85f*b+(b<0?-46*std::pow(-b,6.f):28*std::pow(b,8.f));return vec3(x,sandH(x,z),z);};
  {Part&q=part("sand");q.baked=false;int N=170;Mesh m=gridMesh(N,N,sandAt);m.normals();for(auto&n:m.N)if(n.y<0)n=-n;for(auto&f:m.F)if(cross(m.P[f[1]]-m.P[f[0]],m.P[f[2]]-m.P[f[0]]).y<0)std::swap(f[1],f[2]);
    Src s=toSrc(m);append(q,s,Xf(),0);for(int i=0;i<(int)m.P.size();i++)q.UV.push_back(m.UV[i]);}
  // ---------- 海: 元の格子を一定間隔で間引き、格子番号を UV にする ----------
  Geo*sea=nullptr;for(auto&g:S.geos)if(g->mat>=0&&S.mats[g->mat].name=="sea")sea=g.get();
  const int NA=2000;Mesh&sm_=sea->mesh;const int NR=(int)(sm_.P.size()/(NA+1))-1;std::vector<char> used(sm_.P.size(),0);for(auto&f:sm_.F)for(auto v:f)used[v]=1;
  {Part&q=part("sea");q.baked=false;std::vector<int> ci,ri;for(int i=0;i<=NA;i+=7)ci.push_back(i);for(int j=0;j<NR;j+=(j<NR*1/3?10:7))ri.push_back(j);ri.push_back(NR);
    for(int j:ri)for(int i:ci){size_t id=(size_t)j*(NA+1)+i;q.P.push_back(sm_.P[id]);q.N.push_back(sm_.N.size()==sm_.P.size()?sm_.N[id]:vec3(0,1,0));q.UV.push_back({i/float(NA),j/float(NR)});}
    int W=ci.size();for(size_t j=0;j+1<ri.size();j++)for(size_t i=0;i+1<ci.size();i++){bool any=false;for(int y=ri[j];y<=ri[j+1]&&!any;y++)for(int x=ci[i];x<=ci[i+1];x++)if(used[(size_t)y*(NA+1)+x]){any=true;break;}
        if(!any)continue;uint32_t a=j*W+i;for(uint32_t x:{a,a+1,a+W+1,a,a+W+1,a+W})q.I.push_back(x);}
    printf("sea %zu tris\n",q.I.size()/3);}

  for(auto&q:parts){if(q.P.empty()||q.name=="hair"||q.name=="lash")continue;
    meshopt_optimizeVertexCache(q.I.data(),q.I.data(),q.I.size(),q.P.size());std::vector<uint32_t> rm(q.P.size());size_t nv=meshopt_optimizeVertexFetchRemap(rm.data(),q.I.data(),q.I.size(),q.P.size());
    for(auto&i:q.I)i=rm[i];auto mv=[&](auto&V){if(V.size()!=rm.size())return;auto o=V;o.resize(nv);for(size_t i=0;i<rm.size();i++)if(rm[i]!=~0u)o[rm[i]]=V[i];V.swap(o);};mv(q.P);mv(q.N);mv(q.off);mv(q.UV);}
  size_t tot=0;for(auto&p:parts){tot+=p.I.size()/3;printf("part %-6s %zu tris %zu verts\n",p.name.c_str(),p.I.size()/3,p.P.size());}printf("TOTAL %zu tris\n",tot);
  if(getenv("COUNT_ONLY"))return 0;

  // ---------- 頂点焼き込み ----------
  for(auto&q:parts){if(!q.baked||q.P.empty())continue;bool hair=q.name=="hair"||q.name=="lash";
    float spacing=q.name=="face"?.0008f:.002f;rr.pixAng=spacing/.0006f;
    q.C.resize(q.P.size());int spp=q.name=="face"?SPP*7:q.name=="skin"?SPP*6:q.name=="solid"?SPP*2:SPP;
    size_t stride=hair?2:1;
    pfor(q.P.size()/stride,[&](size_t k){size_t i=k*stride;
      vec3 p=hair?q.BP[i]:q.P[i],n=q.N[i];float off=q.name=="hair"?.006f:q.name=="lash"?.0006f:q.name=="scale"?.005f:q.off[i];
      if(q.name=="glass"||q.name=="cornea"||q.name=="gem"){q.C[i]=vec3(.6f);return;}
      if((q.name=="solid"||q.name=="face"||q.name=="skin")&&length(p-eyeMid)<.075f&&length(p-eyeMid)>0){ // 目のまわり: 角膜の外から撃つ
        bool eyeball=length(p-princess().eyeC[0])<princess().eyeR*1.02f||length(p-princess().eyeC[1])<princess().eyeR*1.02f;if(eyeball){off=.012f;}}
      vec3 c=bakeOne(p,n,off,(uint32_t)i*2654435761u+17,spp);q.C[i]=c;if(hair)q.C[i+1]=c;},64);
    printf("baked %s\n",q.name.c_str());fflush(stdout);}
  // 粒状ノイズをならす (色の差が大きい境目は残す)
  for(auto&q:parts){int it=q.name=="face"?3:q.name=="skin"?8:q.name=="solid"?2:q.name=="sheer"?2:0;if(!it||q.C.empty())continue;
    std::vector<uint32_t> sh(q.I.size());meshopt_generateShadowIndexBuffer(sh.data(),q.I.data(),q.I.size(),q.P.data(),q.P.size(),12,12);
    std::vector<vec3> t(q.C.size());for(size_t i=0;i<t.size();i++)t[i]=q.C[i]/(1+lum(q.C[i]));
    std::vector<uint32_t> canon(q.P.size());for(size_t i=0;i<canon.size();i++)canon[i]=i;for(size_t i=0;i<sh.size();i++)canon[q.I[i]]=sh[i];
    float sg=q.name=="face"?.07f:.14f;
    for(int k=0;k<it;k++){std::vector<vec3> acc(t.size(),vec3(0));std::vector<float> ws(t.size(),0);
      for(size_t f=0;f<sh.size();f+=3)for(int e=0;e<3;e++){uint32_t a=sh[f+e],b=sh[f+(e+1)%3];float d=(lum(t[a])-lum(t[b]))/sg,w=std::exp(-d*d);acc[a]+=t[b]*w;ws[a]+=w;acc[b]+=t[a]*w;ws[b]+=w;}
      for(size_t i=0;i<t.size();i++)if(ws[i]>1e-3f)t[i]=t[i]*.3f+acc[i]*(.7f/ws[i]);}
    for(size_t i=0;i<t.size();i++){vec3 c=t[canon[i]];q.C[i]=c/std::max(.05f,1-lum(c));}}
  // 頂点色を1枚の画像にまとめて、元と同じ現像にかける
  {std::vector<vec3> all;for(auto&q:parts)if(q.baked)all.insert(all.end(),q.C.begin(),q.C.end());int W=2048,Hh=(all.size()+W-1)/W;all.resize((size_t)W*Hh);writeRawImg("vcol",W,Hh,all);developRaw("vcol",0);}

  // ---------- 浜のテクスチャ (拡散成分と泡。濡れた鏡はビューワーで作る) ----------
  {auto orig=S.mats[w.mSand].eval;S.mats[w.mSand].eval=[orig](const Hit&h,Surf&s){orig(h,s);s.coat=0;s.spec=0;};
   const int T=2048;std::vector<vec3> img((size_t)T*T),al((size_t)T*T);rr.pixAng=.0018f/.0006f*.5f;
   pfor(T,[&](size_t y){for(int x=0;x<T;x++){float u=(x+.5f)/T,v=(y+.5f)/T;vec3 p=sandAt(u,v);size_t i=y*T+x;
       float e=.002f;vec3 n=normalize(vec3(-(sandH(p.x+e,p.z)-sandH(p.x-e,p.z))/(2*e),1,-(sandH(p.x,p.z+e)-sandH(p.x,p.z-e))/(2*e)));
       bool near=std::fabs(p.x)<2.5f&&p.z>-1.5f&&p.z<4.f;img[i]=bakeOne(p,n,.0012f,(uint32_t)i+5,near?SPP/4:4,true);
       bool under=waterDepth(p.x,p.z)>0;float film=under?0:filmAt(p.x,p.z);float fo=under?0:foamAt(p.x,p.z,.002f);al[i]=vec3(film*(1-fo));}},1);
   S.mats[w.mSand].eval=orig;writeRawImg("sand",T,T,img);developRaw("sand",0);writeRawImg("sandrefl",T,T,al);printf("baked sand tex\n");fflush(stdout);}
  // ---------- 海のテクスチャ: 近くは泡だけ、沖はそのまま ----------
  {const int T=2048;std::vector<vec3> img((size_t)T*T),al((size_t)T*T);rr.pixAng=.004f/.0006f*.5f;
   pfor(T,[&](size_t y){for(int x=0;x<T;x++){float u=(x+.5f)/T,v=(y+.5f)/T;size_t i=y*T+x;
       float gi=u*NA,gj=v*NR;int a=std::min(NA-1,(int)gi),b=std::min(NR-1,(int)gj);float fa=gi-a,fb=gj-b;size_t id=(size_t)b*(NA+1)+a;
       auto L=[&](const std::vector<vec3>&V){return mix(mix(V[id],V[id+1],fa),mix(V[id+NA+1],V[id+NA+2],fa),fb);};
       vec3 p=L(sm_.P),n=normalize(L(sm_.N));if(n.y<0)n=-n;
       float farK=smooth(-3.2f,-4.4f,p.z);float fo=farK<1?foamAt(p.x,p.z,.002f):0;if(waterDepth(p.x,p.z)<=0)fo=0;float alpha=std::max(farK,fo);
       al[i]=vec3(alpha);img[i]=alpha>.02f?bakeOne(p,n,.0012f,(uint32_t)i+9,farK>0?SPP/2:8,true):vec3(.5f,.35f,.3f);}},1);
   writeRawImg("sea",T,T,img);developRaw("sea",0);writeRawImg("seaalpha",T,T,al);printf("baked sea tex\n");fflush(stdout);}
  // ---------- 空 (正距円筒, 仰角 -10..90 度) ----------
  {const int W=4096,Hh=1138;std::vector<vec3> img((size_t)W*Hh);
   pfor(Hh,[&](size_t y){for(int x=0;x<W;x++){vec3 s(0);for(int k=0;k<4;k++){float u=(x+.25f+.5f*(k&1))/W,v=(y+.25f+.5f*(k>>1))/Hh;float az=(u-.5f)*2*PI,el=(90-100*v)*PI/180;vec3 d(std::sin(az)*std::cos(el),std::sin(el),-std::cos(az)*std::cos(el));vec3 dd=d;dd.y=std::max(dd.y,.002f);dd=normalize(dd);vec3 c=S.env(dd);
           if(dot(d,S.sun.dir)>S.sun.cosA)c+=S.sun.E/(PI*sqr(S.sun.sinA));s+=c;}img[y*W+x]=s*.25f;}},1);
   writeRawImg("sky",W,Hh,img);developRaw("sky",.085f);printf("sky done\n");}

  // ---------- 書き出し ----------
  size_t vc=0;
  for(auto&q:parts){if(q.P.empty())continue;FILE*f=fopen((OUT+"/"+q.name+".bin").c_str(),"wb");dumpF(f,q.P.data(),q.P.size()*12);dumpF(f,q.N.data(),q.N.size()*12);dumpF(f,q.I.data(),q.I.size()*4);dumpF(f,q.UV.data(),q.UV.size()*8);fclose(f);
    fprintf(meta,"part %s %zu %zu %zu\n",q.name.c_str(),q.P.size(),q.I.size()/3,q.baked?vc:(size_t)0);if(q.baked)vc+=q.P.size();}
  fclose(meta);printf("done\n");return 0;}
