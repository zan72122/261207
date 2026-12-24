// 元作品の場面構築(main.cpp ほか)をそのまま使い、renderScene を差し替えて書き出す。
// 元の render.cpp を取り込み、同じパストレーサー(光源・肌・髪・集光)で頂点と床テクスチャに色を焼き込んでから削減する。
#define renderScene renderSceneOriginal
#include "render.cpp"
#undef renderScene
#include "world.h"
#include <meshoptimizer.h>
#include <map>
#include <unordered_map>

static const vec3 REFCAM(.32f,1.38f,4.15f);      // 元の「全景」カメラ(焼き込みの基準視点)
static const vec3 HEAD(-.085f,1.105f,.055f);     // 目の間のやや奥
static const float FACE_R=.135f;                  // この半径内の肌は削減しない
static const float HEAD_R=.17f;                   // この半径内は、ティアラ・髪飾りの花・首飾りなども削減しない
static float envF(const char*n,float d){const char*v=getenv(n);return v?atof(v):d;}

struct Out { std::string name; int kind=0; /*0 baked, 1 glass(instanced)*/ Mesh m; std::vector<vec3> c; vec3 sig{0}; float ior=1.5f; std::vector<Xf> inst; bool lock=false; int target=0; };

// ---- mesh utilities ----
static void compact(Mesh&m,std::vector<vec3>*col){std::vector<int> map(m.P.size(),-1);Mesh o;std::vector<vec3> c;for(auto&f:m.F){for(int k=0;k<3;k++){uint32_t v=f[k];if(map[v]<0){map[v]=o.P.size();o.P.push_back(m.P[v]);o.N.push_back(m.N[v]);if(col)c.push_back((*col)[v]);}f[k]=map[v];}o.F.push_back(f);}m=std::move(o);if(col)*col=std::move(c);}
static void simplify(Mesh&m,std::vector<vec3>*col,size_t target,unsigned opt=0){
  if(m.F.size()<=target||target==0)return;std::vector<uint32_t> I((const uint32_t*)m.F.data(),(const uint32_t*)m.F.data()+m.F.size()*3),O(I.size());
  std::vector<float> attr(m.P.size()*6);for(size_t i=0;i<m.P.size();i++){for(int k=0;k<3;k++){attr[i*6+k]=m.N[i][k];attr[i*6+3+k]=col?std::pow((*col)[i][k]/(1+(*col)[i][k]),.45f):0;}}
  const float w[6]={.3f,.3f,.3f,.8f,.8f,.8f};float err=0;
  size_t n=meshopt_simplifyWithAttributes(O.data(),I.data(),I.size(),&m.P[0].x,m.P.size(),sizeof(vec3),attr.data(),24,w,6,target*3,1.f,opt,&err);
  if(!opt&&n>target*3*5/4){std::vector<uint32_t> O2(n);size_t n2=meshopt_simplifySloppy(O2.data(),O.data(),n,&m.P[0].x,m.P.size(),sizeof(vec3),target*3,1.f,&err);if(n2>=12){O.swap(O2);n=n2;}}
  m.F.resize(n/3);memcpy(m.F.data(),O.data(),n*4);compact(m,col);}
static void subdivide(Mesh&m,float L){
  for(int it=0;it<28&&m.F.size()<300000;it++){std::unordered_map<uint64_t,uint32_t> mid;auto key=[](uint32_t a,uint32_t b){return a<b?(uint64_t)a<<32|b:(uint64_t)b<<32|a;};
    auto split=[&](uint32_t a,uint32_t b){if(length(m.P[a]-m.P[b])<=L)return;auto k=key(a,b);if(mid.count(k))return;mid[k]=m.P.size();vec3 p=(m.P[a]+m.P[b])*.5f,n=normalize(m.N[a]+m.N[b]);m.P.push_back(p);m.N.push_back(n);};
    // 各三角形の最長辺だけを二分する(細長い梁の面が爆発しないように)
    for(auto&f:m.F){int best=0;float bl=0;for(int k=0;k<3;k++){float l=length2(m.P[f[k]]-m.P[f[(k+1)%3]]);if(l>bl){bl=l;best=k;}}split(f[best],f[(best+1)%3]);}if(mid.empty())return;
    std::vector<std::array<uint32_t,3>> F;for(auto&f:m.F){int e[3];int ns=0;for(int k=0;k<3;k++){auto it2=mid.find(key(f[k],f[(k+1)%3]));e[k]=it2==mid.end()?-1:(int)it2->second;if(e[k]>=0)ns++;}
      uint32_t a=f[0],b=f[1],c=f[2];if(ns==0)F.push_back(f);else if(ns==3){F.push_back({a,(uint32_t)e[0],(uint32_t)e[2]});F.push_back({(uint32_t)e[0],b,(uint32_t)e[1]});F.push_back({(uint32_t)e[2],(uint32_t)e[1],c});F.push_back({(uint32_t)e[0],(uint32_t)e[1],(uint32_t)e[2]});}
      else{ // rotate so that edge 0 is split (and for two splits, edge 1 too)
        int r=0;for(;r<3;r++)if(e[r]>=0&&(ns==1||e[(r+1)%3]>=0))break;uint32_t v0=f[r],v1=f[(r+1)%3],v2=f[(r+2)%3],m0=e[r];
        if(ns==1){F.push_back({v0,m0,v2});F.push_back({m0,v1,v2});}else{uint32_t m1=e[(r+1)%3];F.push_back({m0,v1,m1});F.push_back({v0,m0,m1});F.push_back({v0,m1,v2});}}}
    m.F.swap(F);}}
// 頭まわりの三角形は残し、外側だけを削減する
static void simplifyKeepHead(Mesh&m,std::vector<vec3>&col,size_t target){
  Mesh near=m,far=m;near.F.clear();far.F.clear();for(auto&f:m.F){vec3 c=(m.P[f[0]]+m.P[f[1]]+m.P[f[2]])/3.f;(length(c-HEAD)<HEAD_R?near:far).F.push_back(f);}
  if(near.F.empty()){simplify(m,&col,target);return;}
  std::vector<vec3> cn=col,cf=col;compact(near,&cn);compact(far,&cf);simplify(far,&cf,target,far.F.size()>target?1u/*LockBorder*/:0u);
  near.append(far);cn.insert(cn.end(),cf.begin(),cf.end());m=std::move(near);col=std::move(cn);}
// 台座は回転体なので、元の workshop.cpp の plinth() と同じ輪郭を粗い分割で作り直す(削減すると丸みが崩れるため)
static Mesh plinthLow(int seg){std::vector<vec2> pr={{0,PLH}};auto arc=[&](float cx,float cy,float r,float a0,float a1){for(int i=0;i<=6;i++){float a=mix(a0,a1,i/6.f);pr.push_back({cx+r*std::cos(a),cy+r*std::sin(a)});}};
  for(float k:{.12f,.24f,.36f,.48f,.6f,.72f,.84f})pr.push_back({PLR*k,PLH});arc(PLR-.009f,PLH-.009f,.009f,PI/2,0);pr.push_back({PLR,PLH-.022f});arc(PLR+.002f,PLH-.030f,.008f,PI/2,-PI/2);pr.push_back({PLR-.004f,PLH-.042f});arc(PLR+.010f,.010f,.010f,PI/2,-PI/2);pr.push_back({0,0});
  Mesh m=lathe(pr,seg),q;q.append(m,xfT({PLX,.0005f,PLZ}));if(q.N.size()!=q.P.size())q.normals();return q;}
static Mesh xform(const Mesh&m,const Xf&x){Mesh o;o.append(m,x);return o;}
static Mesh icosa(vec3 c,float r){Mesh m;float t=1.618034f;const vec3 v[12]={{-1,t,0},{1,t,0},{-1,-t,0},{1,-t,0},{0,-1,t},{0,1,t},{0,-1,-t},{0,1,-t},{t,0,-1},{t,0,1},{-t,0,-1},{-t,0,1}};
  for(auto&p:v){vec3 n=normalize(p);m.P.push_back(c+n*r);m.N.push_back(n);}
  const int f[20][3]={{0,11,5},{0,5,1},{0,1,7},{0,7,10},{0,10,11},{1,5,9},{5,11,4},{11,10,2},{10,7,6},{7,1,8},{3,9,4},{3,4,2},{3,2,6},{3,6,8},{3,8,9},{4,9,5},{2,4,11},{6,2,10},{8,6,7},{9,8,1}};
  for(auto&x:f)m.F.push_back({(uint32_t)x[0],(uint32_t)x[1],(uint32_t)x[2]});return m;}

// ---- hair / lash ribbons ----
static void ribbons(Mesh&o,const Curves&c,const Xf*x,int stride,int step,float widen,float maxW){
  size_t i=0,strand=0;while(i<c.I.size()){size_t j=i+1;while(j<c.I.size()&&c.I[j]==c.I[j-1]+1)j++;size_t s=strand++;
    std::vector<vec4> pts;for(size_t k=i;k<j;k++){if(k==i)pts.push_back(c.P[c.I[k]+1]);pts.push_back(c.P[c.I[k]+2]);}i=j;
    bool near=length(pts[pts.size()/2].xyz()-HEAD)<FACE_R;int st=near?std::max(1,stride/2):stride;if(hash32((uint32_t)s*2654435761u)%st)continue;
    std::vector<vec4> q;for(size_t k=0;k<pts.size()-1;k+=step)q.push_back(pts[k]);q.push_back(pts.back());if(q.size()<2)continue;
    uint32_t base=o.P.size();for(size_t k=0;k<q.size();k++){vec3 p=q[k].xyz();float r=q[k].w;if(x){p=x->pt(p);}vec3 a=q[k?k-1:0].xyz(),b=q[std::min(k+1,q.size()-1)].xyz();vec3 T=normalize(b-a);vec3 out=p-HEAD;out=normalize(out-T*dot(out,T));vec3 side=normalize(cross(T,out));
      float w=std::min(maxW,r*widen*(near?.7f:1.f));o.P.push_back(p-side*w);o.P.push_back(p+side*w);o.N.push_back(out);o.N.push_back(out);}
    for(size_t k=0;k+1<q.size();k++){uint32_t a=base+2*k;o.F.push_back({a,a+1,a+3});o.F.push_back({a,a+3,a+2});}}}

// ---- baking ----
static vec3 radiance(Renderer&R,vec3 p,vec3 n,float delta,int spp,uint32_t seed){
  vec3 v=normalize(REFCAM-p);if(dot(n,v)<-.35f)v=n;vec3 d=normalize(n*1.4f+v);if(dot(d,n)<.2f)d=n;
  Frame f(d);vec3 s(0);for(int k=0;k<spp;k++){Sampler sm(seed&4095,seed>>12,k,1);vec2 u=sm.d2(),dk=uniDisk(sm.d2())*(delta*.25f);Renderer::Aov av;vec3 o=p+d*delta+f.t*dk.x+f.b*dk.y;vec3 c=R.trace({o,-d,0},sm,av);if(c.x>=0&&c.y>=0&&c.z>=0)s+=vmin(c,vec3(30));}
  return s/float(spp);}
static void denoiseColor(int w,int h,std::vector<vec3>&c){
#ifdef HAVE_OIDN
  auto d=oidn::newDevice(oidn::DeviceType::CPU);d.commit();size_t B=(size_t)w*h*12;auto bc=d.newBuffer(B),bo=d.newBuffer(B);bc.write(0,B,c.data());
  auto f=d.newFilter("RT");f.setImage("color",bc,oidn::Format::Float3,w,h);f.setImage("output",bo,oidn::Format::Float3,w,h);f.set("hdr",true);f.commit();f.execute();bo.read(0,B,c.data());
#endif
}
static double now(){static auto t0=std::chrono::steady_clock::now();return std::chrono::duration<double>(std::chrono::steady_clock::now()-t0).count();}
static void tonemap(const std::string&base,int w,int h,const std::vector<vec3>&c,float ex){writeRaw(base+".raw",w,h,c);postProcess(base,ex,0,base+".png");remove((base+".raw").c_str());}

void renderScene(Scene&S,const Camera&C,const RenderOpts&o){
  std::string dir=o.out;
  // 1) collect geometry before the renderer adds its light quads
  std::vector<Out> outs;std::map<std::string,int> byName;
  auto group=[&](const std::string&n)->Out&{auto it=byName.find(n);if(it==byName.end()){byName[n]=outs.size();outs.push_back(Out());outs.back().name=n;return outs.back();}return outs[it->second];};
  std::vector<int> count(S.objs.size(),0);for(auto&I:S.insts)count[I.obj]++;
  auto isGlass=[&](int mat){return S.mats[mat].kind==MK::DIELECTRIC;};
  auto glassInfo=[&](Out&g,int mat){g.kind=1;int md=S.mats[mat].medium;if(md>=0){g.sig=S.media[md].sigA;g.ior=S.media[md].ior;}};
  auto addCurve=[&](Geo&g,const Xf*x){const std::string&n=S.mats[g.mat].name;Out&O=group(n);
    if(n=="hair"){bool big=g.cur.I.size()>100000;ribbons(O.m,g.cur,x,big?(int)envF("HSTRIDE",22):2,3,big?(int)envF("HSTRIDE",22)*.9f:2.f,.0011f);}
    else ribbons(O.m,g.cur,x,1,1,1.f,.001f);};
  for(auto&gp:S.geos){Geo&g=*gp;const std::string&n=S.mats[g.mat].name;
    if(g.type==1){addCurve(g,nullptr);continue;}
    if(g.type==2){for(auto&p:g.sph.P)group(n).m.append(icosa(p.xyz(),p.w));continue;}
    if(g.mesh.F.empty())continue;if(g.mesh.N.size()!=g.mesh.P.size())g.mesh.normals();if(n=="limestone")continue; // floor -> textures
    if(n=="marble"||n=="velvet"||n=="copper"){vec3 c(0);for(auto&p:g.mesh.P)c+=p;c=c/float(g.mesh.P.size());double vol=0;for(auto&f:g.mesh.F)vol+=dot(g.mesh.P[f[0]]-c,cross(g.mesh.P[f[1]]-c,g.mesh.P[f[2]]-c));printf("orient %s %g\n",n.c_str(),vol);
      Mesh m=n=="marble"?plinthLow(120):g.mesh;if(n=="marble"){vec3 cc(0);for(auto&p:m.P)cc+=p;cc=cc/float(m.P.size());vol=0;for(auto&f:m.F)vol+=dot(m.P[f[0]]-cc,cross(m.P[f[1]]-cc,m.P[f[2]]-cc));}if(vol<0){for(auto&v:m.N)v=-v;for(auto&f:m.F)std::swap(f[1],f[2]);}group(n).m.append(m);continue;}
    if(isGlass(g.mat)){Out&O=group("glass_"+n+"_s"+std::to_string(outs.size()));glassInfo(O,g.mat);O.m=g.mesh;O.inst.push_back(Xf());continue;}
    if(n=="skin"){Mesh face=g.mesh,body=g.mesh;face.F.clear();body.F.clear();for(auto&f:g.mesh.F){vec3 c=(g.mesh.P[f[0]]+g.mesh.P[f[1]]+g.mesh.P[f[2]])/3.f;(length(c-HEAD)<FACE_R?face:body).F.push_back(f);}
      compact(face,nullptr);compact(body,nullptr);Out&a=group("skin_face");a.m.append(face);a.lock=true;group("skin").m.append(body);continue;}
    group(n).m.append(g.mesh);}
  for(size_t ob=0;ob<S.objs.size();ob++){if(!count[ob])continue;
    for(size_t gi=0;gi<S.objs[ob].g.size();gi++){Geo&g=*S.objs[ob].g[gi];const std::string n=S.mats[g.mat].name;
      if(g.type==1){for(auto&I:S.insts)if(I.obj==(int)ob)addCurve(g,&I.x);continue;}
      if(g.type==2){for(auto&I:S.insts)if(I.obj==(int)ob)for(auto&p:g.sph.P)group(n).m.append(icosa(I.x.pt(p.xyz()),p.w*length(I.x.c0)));continue;}
      if(g.mesh.F.empty())continue;if(g.mesh.N.size()!=g.mesh.P.size())g.mesh.normals();
      if(isGlass(g.mat)){Out&O=group("glass_"+n+"_o"+std::to_string(ob)+"_"+std::to_string(gi));glassInfo(O,g.mat);O.m=g.mesh;for(auto&I:S.insts)if(I.obj==(int)ob)O.inst.push_back(I.x);
        if(O.m.F.size()>50000){bool hero=O.name.find("crystal")!=std::string::npos&&O.inst.size()==2;O.target=hero?(int)envF("HERO",55000):2200;}else if(O.m.F.size()>20000&&O.inst.size()>10)O.target=600;continue;}
      Mesh m=g.mesh;size_t tg=0;if(n=="thread")tg=m.F.size()>500?26:12;else if(n=="frit")tg=20;else if(n=="coal")tg=48;else if(n=="brick"||n=="firebrick")tg=44;else if(count[ob]==1&&m.F.size()==972)tg=0;else if(count[ob]>100&&m.F.size()>60)tg=60;
      Mesh low=m;if(tg)simplify(low,nullptr,tg);
      for(auto&I:S.insts)if(I.obj==(int)ob)group(n).m.append(xform(length(I.x.t-HEAD)<HEAD_R?m:low,I.x));}}
  // 2) renderer (BVH over the original full-resolution scene) + caustic photons
  Renderer R(S);R.clampV=12;R.maxDepth=24;R.buildPhotons((int64_t)envF("PHOTONS",2e7f),envF("PHOTONR",.006f));R.pixAng=.5f;now();printf("renderer ready\n");fflush(stdout);
  float spp=envF("SPP",1.f);
  // 3) bake, then simplify with colour as an attribute
  auto budget=[&](const std::string&n)->size_t{static const std::map<std::string,size_t> t={{"skin",45000},{"satin",60000},{"tulle",42000},{"bodiceSatin",20000},{"piping",30000},{"lace",20000},{"plaster",55000},{"furnaceCore",18000},{"mortar",12000},{"velvet",14000},{"marble",30000},{"silver",40000},{"thread",40000},{"pearl",36000},{"frit",40000},{"brick",30000},{"walnut",26000},{"oak",30000},{"iron",24000},{"coal",7000},{"beam",16000},{"stone",12000},{"gold",30000},{"goldcord",12000},{"sclera",70400}};
    auto it=t.find(n);return it==t.end()?20000:it->second;};
  size_t total=0;uint32_t seed=1;
  for(auto&g:outs){Mesh&m=g.m;if(m.F.empty())continue;
    if(g.kind==1){if(g.target)simplify(m,nullptr,g.target);else compact(m,nullptr);total+=m.F.size()*g.inst.size();printf("glass %s %zu tris x%zu\n",g.name.c_str(),m.F.size(),g.inst.size());continue;}
    const std::string&n=g.name;bool ribbon=n=="hair"||n=="brow"||n=="lash";
    if(n=="plaster"||n=="walnut"||n=="oak"||n=="beam"||n=="stone"||n=="iron"||n=="mortar")subdivide(m,n=="plaster"?.05f:.035f);
    bool eye=n=="sclera"||n=="caruncle";float delta=n=="skin_face"||n=="skin"?.0006f:eye?.0003f:ribbon?.004f:n=="pearl"||n=="thread"||n=="frit"||n=="piping"||n=="lace"?.0008f:.002f;
    int ns=n=="skin_face"||eye?144:n=="skin"||n=="satin"||n=="bodiceSatin"||n=="tulle"||n=="velvet"||n=="marble"||n=="plaster"?64:48;ns=std::max(4,int(ns*spp));
    g.c.resize(m.P.size());uint32_t s0=seed;seed+=m.P.size();
    pfor(m.P.size(),[&](size_t i){vec3 nn=m.N[i];if(ribbon){vec3 v=normalize(REFCAM-m.P[i]);nn=normalize(nn+v*.8f);}g.c[i]=radiance(R,m.P[i],nn,delta,ns,s0+i);},64);
    // 隣どうしで似た色をならして、経路追跡のざらつきを抑える(色の段差は残す)
    int rounds=ribbon?0:n=="skin_face"?2:eye?1:n=="plaster"?6:n=="satin"||n=="tulle"||n=="bodiceSatin"||n=="skin"?3:1;
    for(int it=0;it<rounds;it++){std::vector<vec3> sum=g.c;std::vector<float> w(m.P.size(),1);for(auto&f:m.F)for(int k=0;k<3;k++){uint32_t a=f[k],b=f[(k+1)%3];float wa=dot(m.N[a],m.N[b])>.8f?.45f:0;float la=lum(g.c[a]),lb=lum(g.c[b]);wa*=std::exp(-sqr((la-lb)/(.35f*(la+lb)+.02f)));sum[a]+=g.c[b]*wa;w[a]+=wa;sum[b]+=g.c[a]*wa;w[b]+=wa;}
      for(size_t i=0;i<m.P.size();i++)g.c[i]=sum[i]/w[i];}
    size_t before=m.F.size();if(!g.lock&&!ribbon)simplifyKeepHead(m,g.c,budget(n));total+=m.F.size();printf("bake %s %zu -> %zu tris, %zu verts  t=%.0fs\n",n.c_str(),before,m.F.size(),m.P.size(),now());fflush(stdout);}
  printf("TOTAL (instances counted) %zu tris\n",total);
  // 4) tone mapping with the original post process, then write
  std::vector<vec3> all;for(auto&g:outs)all.insert(all.end(),g.c.begin(),g.c.end());int W=2048,H=(all.size()+W-1)/W;all.resize((size_t)W*H,vec3(0));tonemap(dir+"/vcol",W,H,all,C.exposure);
  FILE*F=fopen((dir+"/scene.bin").c_str(),"wb");auto u=[&](uint32_t v){fwrite(&v,4,1,F);};uint32_t ng=0;for(auto&g:outs)if(!g.m.F.empty())ng++;u(ng);
  for(auto&g:outs){if(g.m.F.empty())continue;u(g.name.size());fwrite(g.name.data(),1,g.name.size(),F);u(g.kind);u(g.m.P.size());u(g.m.F.size());u(g.c.size());u(g.inst.size());fwrite(&g.sig,12,1,F);fwrite(&g.ior,4,1,F);
    fwrite(g.m.P.data(),12,g.m.P.size(),F);fwrite(g.m.N.data(),12,g.m.N.size(),F);fwrite(g.m.F.data(),12,g.m.F.size(),F);for(auto&x:g.inst)fwrite(&x,48,1,F);}
  fclose(F);
  // 5) floor textures (name, x0,x1,z0,z1, resolution)
  struct Fl{const char*n;float x0,x1,z0,z1;int w,h,ns;};const float fs=envF("FLOORRES",1.f);
  for(Fl f:{Fl{"floor_in",-2.1f,2.1f,-.44f,3.4f,1536,1536,32},Fl{"floor_out",ROOM_L,ROOM_R,ROOM_ZB-.4f,ROOM_ZF,768,1152,32}}){int w=f.w*fs,h=f.h*fs,ns=std::max(4,int(f.ns*spp));std::vector<vec3> img((size_t)w*h);
    pfor(h,[&](size_t y){for(int x=0;x<w;x++){float px=mix(f.x0,f.x1,(x+.5f)/w),pz=mix(f.z0,f.z1,(y+.5f)/h);vec3 p(px,floorHeight(px,pz),pz);img[y*w+x]=radiance(R,p,vec3(0,1,0),.004f,ns,(uint32_t)(y*w+x+seed));}},1);
    denoiseColor(w,h,img);tonemap(dir+"/"+f.n,w,h,img,C.exposure);printf("floor %s done t=%.0fs\n",f.n,now());fflush(stdout);}
  // 6) environment maps: sky (window view / background) and the room as seen from the fitting plinth (reflections)
  for(int e=0;e<2;e++){int w=1024,h=512;std::vector<vec3> img(w*h);vec3 c(-.30f,.55f,.60f);
    pfor(h,[&](size_t y){for(int x=0;x<w;x++){float phi=((x+.5f)/w-.5f)*2*PI,th=(.5f-(y+.5f)/h)*PI;vec3 d(std::cos(th)*std::cos(phi),std::sin(th),std::cos(th)*std::sin(phi));
      if(e==0)img[y*w+x]=S.env(d);else{vec3 s(0);int ns=std::max(4,int(64*spp));for(int k=0;k<ns;k++){Sampler sm(x,y,k,7);sm.d2();Renderer::Aov av;s+=vmin(R.trace({c,d,0},sm,av),vec3(30));}img[y*w+x]=s/float(ns);}}},1);
    if(e)denoiseColor(w,h,img);tonemap(dir+(e?"/env_room":"/sky"),w,h,img,C.exposure);}
  FILE*J=fopen((dir+"/flames.txt").c_str(),"w");for(auto&f:S.flames)fprintf(J,"%g %g %g %g %g %g\n",f.lo.x,f.lo.y,f.lo.z,f.hi.x,f.hi.y,f.hi.z);fclose(J);
  printf("export done\n");fflush(stdout);}
