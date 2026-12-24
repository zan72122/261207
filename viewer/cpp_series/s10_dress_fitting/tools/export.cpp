// export.cpp — build the ORIGINAL scene (unchanged sources of opus56-cpp-series/s10_dress_fitting),
// bake colour+light per vertex / per texel, and dump parts for pack.mjs.
// main.cpp and post.cpp are included as-is so that lights(), shots() and the tone curve are the original ones.
#define main orig_main
#include "main.cpp"
#undef main
#include "post.cpp"
#include "dressdata.h"

// ---------------------------------------------------------------- tone: the original develop step (no bloom)
static float srgb2lin(float x){return x<=.04045f?x/12.92f:std::pow((x+.055f)/1.055f,2.4f);}
static vec3 develop(vec3 c,float ex){vec3 r=agx(c*ex);vec3 lab=lin2oklab(r);float L=lab.x,C=std::sqrt(lab.y*lab.y+lab.z*lab.z),H=std::atan2(lab.z,lab.y);
  const float K=1.7f,P=.58f;L=sat(L);if(L>P)L=P+(1-P)*std::min(1.f,(1-std::exp(-K*(L-P)/(1-P)))/(1-std::exp(-K*.95f)));L=.115f+.868f*L;float sh=1-smooth(.12f,.42f,L);
  vec2 tint(std::cos(285*PI/180),std::sin(285*PI/180)),cool(std::cos(225*PI/180),std::sin(225*PI/180));vec2 ab(C*std::cos(H),C*std::sin(H));ab=ab+tint*(.022f*sh);float c1=length(ab),mn=.0075f;
  if(c1<mn){vec2 d=c1>1e-4f?ab*(1/c1):cool;d=d*.4f+cool*.6f;ab=d*(mn/std::max(length(d),1e-3f));}
  vec3 q=oklab2lin({L,ab.x,ab.y});float k=1;for(int t=0;t<20&&(maxc(q)>1||minc(q)<0);t++){k*=.93f;q=oklab2lin({L,ab.x*k,ab.y*k});}
  // stored as glTF linear colour: the viewer's sRGB output gives back the developed display value
  return {srgb2lin(lin2srgb(q.x)),srgb2lin(lin2srgb(q.y)),srgb2lin(lin2srgb(q.z))};}

// ---------------------------------------------------------------- lighting (direct + occlusion-weighted ambient)
static World*W; static RTCDevice DEV; static RTCScene OCC[4];
static float EXPO=.80f,KD=1.f,KA=1.f; static vec3 VIEW;
static bool casts(const Material&m){return !(m.kind==MK::DIELECTRIC||m.kind==MK::MIRROR||m.kind==MK::HAIR||m.thin);}
static void addTri(RTCScene sc,const std::vector<vec3>&P,const std::vector<std::array<uint32_t,3>>&F){if(F.empty())return;RTCGeometry g=rtcNewGeometry(DEV,RTC_GEOMETRY_TYPE_TRIANGLE);
  float*v=(float*)rtcSetNewGeometryBuffer(g,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,12,P.size());memcpy(v,P.data(),P.size()*12);
  unsigned*f=(unsigned*)rtcSetNewGeometryBuffer(g,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,12,F.size());memcpy(f,F.data(),F.size()*12);rtcCommitGeometry(g);rtcAttachGeometry(sc,g);rtcReleaseGeometry(g);}
static void buildOccluders(){Scene&S=W->s;DEV=rtcNewDevice(nullptr);
  for(int st=0;st<4;st++){OCC[st]=rtcNewScene(DEV);for(auto&g:S.geos)if(g->type==0&&(g->states>>st&1)&&casts(S.mats[g->mat]))addTri(OCC[st],g->mesh.P,g->mesh.F);
    for(auto&I:S.insts)for(auto&g:S.objs[I.obj].g){const std::string&n=S.mats[g->mat].name;if(g->type!=0||!(g->states>>st&1)||!casts(S.mats[g->mat]))continue;if(n!="gold"&&n!="petal"&&n!="wick")continue;
      std::vector<vec3> P;for(auto&p:g->mesh.P)P.push_back(I.x.pt(p));addTri(OCC[st],P,g->mesh.F);}
    rtcCommitScene(OCC[st]);}}
static bool occluded(int st,vec3 o,vec3 d,float tmax){RTCRay r{};r.org_x=o.x;r.org_y=o.y;r.org_z=o.z;r.dir_x=d.x;r.dir_y=d.y;r.dir_z=d.z;r.tnear=.0015f;r.tfar=tmax;r.mask=~0u;rtcOccluded1(OCC[st],&r);return r.tfar<0;}
// returns E/pi (radiance of a white diffuser). T!=null: hair-like (cylinder) response.
static vec3 irradiance(vec3 p,vec3 n,int st,uint32_t seed,const vec3*T=nullptr,float wrap=0){Scene&S=W->s;Rng r(seed*2654435761u+17);vec3 E(0);
  auto cs=[&](vec3 wi){if(T){float c=dot(*T,wi);return std::sqrt(std::max(0.f,1-c*c))*.55f*sat(dot(n,wi)*.6f+.6f);}return std::max(0.f,(dot(n,wi)+wrap)/(1+wrap));};
  vec3 o=p+n*.0012f;
  for(auto&q:S.quads){const int K=2;vec3 acc(0);for(int a=0;a<K;a++)for(int b=0;b<K;b++){vec3 x=q.c+q.u*(2*(a+r.f())/K-1)+q.v*(2*(b+r.f())/K-1);vec3 d=x-p;float d2=length2(d),dd=std::sqrt(d2);vec3 wi=d/dd;float cl=dot(-wi,q.n);float c=cs(wi);if(cl<=1e-4f||c<=0)continue;
        float sp=q.spread<1?std::pow(cl,1/q.spread-1):1.f;if(occluded(st,o,wi,dd*.999f))continue;acc+=q.L*(sp*cl*c*q.area/(d2+q.area*.25f));}E+=acc/float(K*K);}
  for(auto&q:S.pts){vec3 d=q.p-p;float d2=length2(d),dd=std::sqrt(d2);vec3 wi=d/dd;float c=cs(wi);if(c<=0||occluded(st,o,wi,dd*.97f))continue;E+=q.I*(c/(d2+.02f));}
  E=E*(INVPI*KD);
  // ambient: stands for the many bounces between the four mirrors and the gilt room
  int hit=0;const int NA=12;Frame f(n);for(int i=0;i<NA;i++){vec3 d=f.toWorld(cosHemi({(i+r.f())/NA,r.f()}));if(occluded(st,o,d,.35f))hit++;}
  float ao=1-.8f*hit/float(NA);vec3 amb=mix(lightcol(.030f,40,.30f),lightcol(.035f,300,.36f),sat(.5f+.5f*n.y));
  return E+amb*(ao*KA);}

// ---------------------------------------------------------------- dump
static FILE*OUT;
struct Part{std::string name,mat,group,kind;std::vector<float> P,N,C,UV,M,IC;std::vector<uint32_t> I;int ch=3;};
static void emit(const Part&p){auto n=[&](size_t x){return (unsigned long)x;};
  fprintf(OUT,"{\"name\":\"%s\",\"mat\":\"%s\",\"group\":\"%s\",\"kind\":\"%s\",\"ch\":%d,\"P\":%lu,\"N\":%lu,\"C\":%lu,\"UV\":%lu,\"M\":%lu,\"IC\":%lu,\"I\":%lu}\n",p.name.c_str(),p.mat.c_str(),p.group.c_str(),p.kind.c_str(),p.ch,n(p.P.size()),n(p.N.size()),n(p.C.size()),n(p.UV.size()),n(p.M.size()),n(p.IC.size()),n(p.I.size()));
  for(auto*v:{&p.P,&p.N,&p.C,&p.UV,&p.M,&p.IC})fwrite(v->data(),4,v->size(),OUT);fwrite(p.I.data(),4,p.I.size(),OUT);}
static void push3(std::vector<float>&v,vec3 a){v.push_back(a.x);v.push_back(a.y);v.push_back(a.z);}

// material evaluation at a surface point of a triangle mesh
static Surf evalAt(const Mesh&m,int mat,uint32_t prim,int corner,int st,const Xf*X,vec4 ia){Hit h;auto&f=m.F[prim];uint32_t v=f[corner];
  h.bary=vec3(corner==0,corner==1,corner==2);h.u=corner==1;h.v=corner==2;h.prim=prim;h.state=st;h.ia=ia;h.pix=.0022f;
  h.po=m.P[v];h.p=X?X->pt(h.po):h.po;vec3 ns=m.N[v];h.no=normalize(ns);h.ns=normalize(X?X->nrm(ns):ns);h.ng=h.ns;h.wo=normalize(VIEW-h.p);
  if(m.UV.size()>v){h.uv=m.UV[v];vec3 p0=m.P[f[0]];vec2 a=m.UV[f[1]]-m.UV[f[0]],b=m.UV[f[2]]-m.UV[f[0]];float d=a.x*b.y-a.y*b.x;if(std::fabs(d)>1e-20f)h.T=((m.P[f[1]]-p0)*b.y-(m.P[f[2]]-p0)*a.y)/d;if(X)h.T=X->vec(h.T);}
  if(m.A.size()>v)h.A=m.A[v];
  Surf s;s.n=h.ns;s.T=h.T;s.base=vec3(.5f);if(W->s.mats[mat].eval)W->s.mats[mat].eval(h,s);return s;}
static vec3 shade(const Surf&s,vec3 p,vec3 n,int st,uint32_t seed,float wrap){
  vec3 E=irradiance(p,n,st,seed,nullptr,wrap);vec3 c=s.base*(1-s.metal*.35f)+s.sheen*.15f;
  return develop(c*E+s.emit,EXPO);}
static bool twoSided(const std::string&n){return n=="satin"||n=="tulle"||n=="lace"||n=="petal"||n=="bodiceSatin";}

static std::vector<std::vector<std::pair<uint32_t,int>>> dummy;
static void exportMesh(const Mesh&m0,int mat,int st,const std::string&group,const std::string&name,const Xf*X=nullptr){
  Mesh m=m0;if(m.N.size()!=m.P.size())m.normals();const Material&mt=W->s.mats[mat];
  size_t nv=m.P.size();std::vector<uint32_t> pr(nv,~0u);std::vector<uint8_t> co(nv);for(size_t f=0;f<m.F.size();f++)for(int k=0;k<3;k++){auto v=m.F[f][k];if(pr[v]==~0u){pr[v]=f;co[v]=k;}}
  Part p;p.name=name;p.mat=mt.name;p.group=group;p.kind="mesh";p.ch=4;p.P.resize(nv*3);p.N.resize(nv*3);p.C.resize(nv*4);p.UV.resize(nv*2);
  vec3 axis=gDress.axis;
  pfor(nv,[&](size_t i){if(pr[i]==~0u)return;Surf s=evalAt(m,mat,pr[i],co[i],st,X,vec4(.5f,.5f,0,0));vec3 q=X?X->pt(m.P[i]):m.P[i],n=normalize(X?X->nrm(m.N[i]):m.N[i]);
    if(twoSided(mt.name)){vec3 o=q-axis;o.y*=.3f;if(dot(n,o)<0)n=-n;}
    bool skin=mt.name=="skin",eye=mt.name=="sclera";vec3 c;if(mt.kind==MK::DIELECTRIC)c=vec3(.8f,.85f,.9f);else if(eye){ /* catch light + fill, the original gives the eyes their own light */c=develop(s.base*(irradiance(q+n*.004f,n,st,i,nullptr,.6f)*1.2f+vec3(.22f)),EXPO);}else c=shade(s,q,n,st,i,skin?.25f:0);
    for(int k=0;k<3;k++){p.P[i*3+k]=q[k];p.N[i*3+k]=n[k];p.C[i*4+k]=c[k];}p.C[i*4+3]=mt.kind==MK::DIELECTRIC?.08f:(mt.thin?clampf(s.alpha,0.05f,1):1);
    vec2 uv=m.UV.size()>i?m.UV[i]:vec2();p.UV[i*2]=uv.x;p.UV[i*2+1]=uv.y;},256);
  for(auto&f:m.F)for(int k=0;k<3;k++)p.I.push_back(f[k]);emit(p);}

// subdivide long edges so that per-vertex baking has something to hold on to
static Mesh tess(Mesh m,float maxE){m.normals();for(int it=0;it<7;it++){Mesh r;r.P=m.P;r.N=m.N;if(m.UV.size())r.UV=m.UV;std::map<std::pair<uint32_t,uint32_t>,uint32_t> em;bool any=false;
    auto lg=[&](uint32_t a,uint32_t b){return length(m.P[a]-m.P[b])>maxE;};
    auto mid=[&](uint32_t a,uint32_t b){auto k=std::minmax(a,b);auto i=em.find(k);if(i!=em.end())return i->second;uint32_t id=r.P.size();r.P.push_back((m.P[a]+m.P[b])*.5f);r.N.push_back(normalize(m.N[a]+m.N[b]));if(m.UV.size())r.UV.push_back((m.UV[a]+m.UV[b])*.5f);em[k]=id;return id;};
    for(auto f:m.F){bool l[3]={lg(f[0],f[1]),lg(f[1],f[2]),lg(f[2],f[0])};int n=l[0]+l[1]+l[2];if(!n){r.F.push_back(f);continue;}any=true;
      if(n==3){uint32_t a=mid(f[0],f[1]),b=mid(f[1],f[2]),c=mid(f[2],f[0]);r.F.push_back({f[0],a,c});r.F.push_back({a,f[1],b});r.F.push_back({c,b,f[2]});r.F.push_back({a,b,c});continue;}
      int k=n==1?(l[0]?0:(l[1]?1:2)):(!l[0]?1:(!l[1]?2:0));uint32_t a=f[k],b=f[(k+1)%3],c=f[(k+2)%3],ab=mid(a,b);
      if(n==1){r.F.push_back({a,ab,c});r.F.push_back({ab,b,c});}else{uint32_t bc=mid(b,c);r.F.push_back({a,ab,c});r.F.push_back({ab,bc,c});r.F.push_back({ab,b,bc});}}
    m=r;if(!any)break;}return m;}

// hair / lashes / brows: ribbons. keep: every strand if keep>=n. pts = points per strand
static void exportStrands(const Curves&c,int mat,const std::string&name,int keep,int pts,float widthMul,bool shadeHair){
  std::vector<std::pair<size_t,size_t>> st;for(size_t i=0;i<c.I.size();){size_t j=i+1;while(j<c.I.size()&&c.I[j]==c.I[j-1]+1)j++;st.push_back({i,j});i=j;}
  int n=st.size();keep=std::min(keep,n);Part p;p.name=name;p.mat=name;p.group="common";p.kind="mesh";p.ch=4;
  Human&H=princess().H;vec3 head=H.world.pt(H.jpos("head"))+vec3(0,.07f,0);
  std::vector<uint32_t> base(keep+1,0);std::vector<int> np(keep);for(int k=0;k<keep;k++){auto&s=st[(size_t)k*n/keep+(k%(std::max(1,n/keep)))%std::max(1,n/keep)];np[k]=std::min<int>(pts,s.second-s.first+1);base[k+1]=base[k]+np[k]*2;}
  size_t nv=base[keep];p.P.resize(nv*3);p.N.resize(nv*3);p.C.resize(nv*4);
  pfor(keep,[&](size_t k){auto&s=st[k*n/keep+(k%(std::max(1,n/keep)))%std::max(1,n/keep)];int segs=s.second-s.first;int m=np[k];uint32_t i0=c.I[s.first];vec4 A=c.A[s.first];
    // b-spline knots i0+1..i0+segs+1 are the on-curve points
    auto on=[&](float t){float x=t*segs;int i=std::min(segs-1,(int)x);float u=x-i,u1=1-u;const vec4*P=&c.P[i0+i];float b0=u1*u1*u1/6,b1=(3*u*u*u-6*u*u+4)/6,b2=(-3*u*u*u+3*u*u+3*u+1)/6,b3=u*u*u/6;return vec4(P[0].xyz()*b0+P[1].xyz()*b1+P[2].xyz()*b2+P[3].xyz()*b3,P[0].w*b0+P[1].w*b1+P[2].w*b2+P[3].w*b3);};
    std::vector<vec4> q(m);for(int j=0;j<m;j++)q[j]=on(j/float(m-1));
    for(int j=0;j<m;j++){vec3 x=q[j].xyz();vec3 T=normalize(q[std::min(m-1,j+1)].xyz()-q[std::max(0,j-1)].xyz());vec3 out=x-head;out.y*=.4f;vec3 N=out-T*dot(out,T);N=normalize(N);vec3 side=normalize(cross(T,N));
      float t=j/float(m-1);float w=q[j].w*widthMul*(j==m-1?.35f:1.f);
      Hit h;h.A=A;h.uv={mix(A.x,c.A[s.second-1].y,t),0};h.p=x;h.po=x;h.ns=N;h.ng=N;h.wo=normalize(VIEW-x);h.pix=.002f;h.T=T;h.curve=true;Surf sf;W->s.mats[mat].eval(h,sf);
      vec3 col=sf.base;vec3 rad=col*irradiance(x,N,0,k*97+j,&T)*(shadeHair?vec3(1.85f,1.95f,1.9f):vec3(.8f));
      if(shadeHair){ // Kajiya-Kay style glint of the key and rim lights, seen from the main camera
        float sp=0;for(auto&L:W->s.quads){vec3 l=normalize(L.c-x),hv=normalize(l+h.wo);float th=dot(normalize(T+N*.12f),hv);sp+=std::pow(std::max(0.f,1-th*th),40.f)*sat(dot(N,l)+.3f)*lum(L.L)*L.area/(length2(L.c-x)+.3f);}
        rad+=mix(col,vec3(lum(col)),.3f)*(sp*.26f);}
      vec3 cc=develop(rad,EXPO);
      for(int e=0;e<2;e++){size_t v=base[k]+j*2+e;vec3 pp=x+side*(w*(e?1:-1));for(int d=0;d<3;d++){p.P[v*3+d]=pp[d];p.N[v*3+d]=N[d];p.C[v*4+d]=cc[d];}p.C[v*4+3]=1;}}},16);
  for(int k=0;k<keep;k++)for(int j=0;j+1<np[k];j++){uint32_t a=base[k]+j*2;for(uint32_t x:{a,a+1,a+3,a,a+3,a+2})p.I.push_back(x);}
  printf("%s strands %d/%d tris %zu\n",name.c_str(),keep,n,p.I.size()/3);emit(p);}

int main(int argc,char**argv){
  const char*outdir=argc>1?argv[1]:".";mkdir("cache",0755);
  auto sh=shots();Camera cam=sh["full"].c;gLook=cam.pos+vec3(0,.10f,0);VIEW=cam.pos;EXPO=cam.exposure;KD=envF("KD",1.f);KA=envF("KA",1.f);
  static World w;W=&w;buildMaterials(w);buildRoom(w);buildChandelier(w);buildPrincess(w,7);buildMagic(w);lights(w);Scene&S=w.s;
  for(auto&g:S.geos)if(g->type==0&&g->mesh.N.size()!=g->mesh.P.size())g->mesh.normals();
  for(auto&o:S.objs)for(auto&g:o.g)if(g->type==0&&g->mesh.N.size()!=g->mesh.P.size())g->mesh.normals();
  buildOccluders();
  OUT=fopen((std::string(outdir)+"/parts.bin").c_str(),"wb");
  auto groupOf=[](int states){for(int s=0;s<4;s++)if(states==1<<s)return "s"+std::to_string(s);return std::string("common");};
  auto stateful=[](const std::string&n){return n=="satin"||n=="bodiceSatin"||n=="piping"||n=="lace"||n=="thread";};
  int idx=0,curveNo=0;
  for(auto&g:S.geos){int gi=idx++;const Material&m=S.mats[g->mat];std::string nm=m.name+"_"+std::to_string(gi);
    if(m.kind==MK::MIRROR||m.name=="floor")continue;
    if(g->type==1){ if(m.name=="lash")exportStrands(g->cur,g->mat,"lash",100000,9,1.25f,false);else if(m.name=="brow")exportStrands(g->cur,g->mat,"brow",100000,6,1.3f,false);
      else{ // three hair sets in build order: body of the hair, face-framing locks, wisps
        int k=curveNo++;if(k==0)exportStrands(g->cur,g->mat,"hair",6700,13,19.f,true);else if(k==1)exportStrands(g->cur,g->mat,"hairFront",1000,22,8.f,true);else exportStrands(g->cur,g->mat,"hairWisp",500,8,2.0f,true);}continue;}
    if(g->type==2){Part p;p.name=nm;p.mat=m.name;p.group=groupOf(g->states);p.kind="spheres";p.ch=3;int st=0;while(!(g->states>>st&1))st++;
      for(size_t i=0;i<g->sph.P.size();i++){vec4 s=g->sph.P[i];Hit h;h.p=s.xyz();h.po=h.p;h.ns=h.ng=h.no=normalize(VIEW-h.p);h.wo=h.ns;h.uv={(float)i,0};h.state=st;h.pix=.002f;Surf sf;m.eval(h,sf);
        push3(p.P,s.xyz());p.M.push_back(s.w);vec3 c=lum(sf.emit)>0?develop(sf.base*.2f+sf.emit*(m.name=="grain"||m.name=="wakeDust"?.25f:1.f),EXPO):shade(sf,s.xyz()+h.ns*s.w,h.ns,st,i,.5f);push3(p.C,c);}
      emit(p);continue;}
    if(stateful(m.name)&&g->states==15){for(int s=0;s<4;s++)exportMesh(g->mesh,g->mat,s,"s"+std::to_string(s),nm);continue;}
    Mesh mm=g->mesh;if(m.name=="spandrel")mm=tess(mm,.05f);else if(m.name=="gold")mm=tess(mm,.16f);
    int st=0;while(!(g->states>>st&1))st++;exportMesh(mm,g->mat,st,groupOf(g->states),nm);}
  // instanced objects: prototype colour relative to its own mean; one baked colour per instance
  std::vector<std::vector<int>> by(S.objs.size());for(size_t i=0;i<S.insts.size();i++)by[S.insts[i].obj].push_back(i);
  // eyeballs are baked per vertex (never instanced): the face is not reduced in any way
  for(size_t o=0;o<S.objs.size();o++){if(by[o].empty()||S.mats[S.objs[o].g[0]->mat].name!="sclera")continue;int e=0;for(int i:by[o]){e++;int gn=0;for(auto&g:S.objs[o].g)exportMesh(g->mesh,g->mat,0,"common",S.mats[g->mat].name+"_eye"+std::to_string(e)+"_"+std::to_string(gn++),&S.insts[i].x);}by[o].clear();}
  for(size_t o=0;o<S.objs.size();o++){if(by[o].empty())continue;int gn=0;for(auto&g:S.objs[o].g){gn++;const Material&m=S.mats[g->mat];
    Mesh mm;if(g->type==2){mm=lathe({{1e-5f,-1},{.7f,-.7f},{1,0},{.7f,.7f},{1e-5f,1}},8);Mesh b;for(auto s:g->sph.P){Mesh c=mm;for(auto&q:c.P)q=s.xyz()+q*s.w;c.normals();b.append(c);}mm=b;}else mm=g->mesh;
    if(mm.N.size()!=mm.P.size())mm.normals();
    Part p;p.name="o"+std::to_string(o)+"_"+std::to_string(gn);p.mat=m.name;p.group=groupOf(g->states);p.kind="inst";p.ch=3;int st=0;while(!(g->states>>st&1))st++;
    std::vector<uint32_t> pr(mm.P.size(),0);std::vector<int> co(mm.P.size(),0);for(size_t f=0;f<mm.F.size();f++)for(int k=0;k<3;k++){pr[mm.F[f][k]]=f;co[mm.F[f][k]]=k;}
    std::vector<vec3> alb(mm.P.size());vec3 mean(0);bool glass=m.kind==MK::DIELECTRIC;
    for(size_t i=0;i<mm.P.size();i++){Surf s=evalAt(mm,g->mat,pr[i],co[i],st,nullptr,vec4(.5f,.5f,0,0));alb[i]=glass?vec3(.8f):s.base+s.sheen*.15f+vec3(.002f);mean+=alb[i];}mean=mean/float(mm.P.size());
    for(size_t i=0;i<mm.P.size();i++){push3(p.P,mm.P[i]);push3(p.N,mm.N[i]);vec3 r=alb[i]/mean;push3(p.C,vmin(vec3(1),r*.8f));}
    for(auto&f:mm.F)for(int k=0;k<3;k++)p.I.push_back(f[k]);
    size_t ni=by[o].size();p.M.resize(ni*12);p.IC.resize(ni*3);vec3 cen(0);for(auto&q:mm.P)cen+=q;cen=cen/float(mm.P.size());
    pfor(ni,[&](size_t k){const Instance&I=S.insts[by[o][k]];memcpy(&p.M[k*12],&I.x,48);Hit h;h.ia=I.a;h.state=st;h.po=cen;h.p=I.x.pt(cen);h.pix=.0022f;
      vec3 up=normalize(I.x.vec(vec3(0,1,0)));bool shard=m.name=="iceShard";if(shard){vec3 o2=h.p-gDress.axis;o2.y=0;up=normalize(o2);}
      vec3 nn=up;vec3 toV=normalize(VIEW-h.p);if(dot(nn,toV)<-.4f&&(m.name=="crystal"||m.name=="gem"||m.name=="iceGem"))nn=toV;
      h.ns=h.ng=h.no=nn;h.wo=toV;h.uv={.5f,.5f};Surf s;s.n=nn;s.T=I.x.vec(vec3(1,0,0));s.base=vec3(.8f);if(!glass)m.eval(h,s);
      vec3 E=irradiance(h.p+nn*.004f,nn,st,by[o][k],nullptr,.45f);
      vec3 base=glass?(m.name=="gem"?oklch(.72f,.12f,8):m.name=="iceGem"?oklch(.88f,.05f,222):oklch(.93f,.015f,85)):s.base+s.sheen*.15f+s.trans*.25f;
      vec3 c=develop(base*E+s.emit,EXPO);vec3 mc=glass?vec3(1):mean;(void)mc;
      // divide out the 0.8 headroom used for the prototype
      for(int d=0;d<3;d++)p.IC[k*3+d]=c[d]*1.25f;},4);
    emit(p);}}
  // floor: texture (albedo and light per texel)
  {auto&R=room();int mf=-1;for(size_t i=0;i<S.mats.size();i++)if(S.mats[i].name=="floor")mf=i;const int N=1536;std::vector<uint8_t> img(N*N*3);
    pfor(N,[&](size_t y){for(int x=0;x<N;x++){vec3 p=R.at((x+.5f)/N*ROOM_S,(y+.5f)/N*ROOM_S,0);Hit h;h.p=h.po=p;h.ns=h.ng=h.no=vec3(0,1,0);h.wo=normalize(VIEW-p);h.pix=ROOM_S/N*.6f;Surf s;s.n=h.ns;S.mats[mf].eval(h,s);
      vec3 c=shade(s,p,vec3(0,1,0),0,y*N+x,0);for(int k=0;k<3;k++)img[(y*N+x)*3+k]=(uint8_t)clampf(lin2srgb(c[k])*255+.5f,0,255);}});
    writePNG(std::string(outdir)+"/floor.png",N,N,img);
    Part p;p.name="floor";p.mat="floor";p.group="common";p.kind="mesh";p.ch=4;float c4[4][2]={{0,0},{1,0},{1,1},{0,1}};for(auto&c:c4){push3(p.P,R.at(c[0]*ROOM_S,c[1]*ROOM_S,0));push3(p.N,{0,1,0});for(int k=0;k<4;k++)p.C.push_back(1);p.UV.push_back(c[0]);p.UV.push_back(c[1]);}
    bool up=cross(R.A,R.B).y>0;if(up)p.I={0,1,2,0,2,3};else p.I={0,2,1,0,3,2};emit(p);
    // lace: one repeat of the pattern (6.2 mm x 17 mm) from the original alpha function
    int ml=-1;for(size_t i=0;i<S.mats.size();i++)if(S.mats[i].name=="lace")ml=i;const int LW=128,LH=256;std::vector<uint8_t> la(LW*LH*3);
    for(int y=0;y<LH;y++)for(int x=0;x<LW;x++){Hit h;h.uv={(x+.5f)/LW*6.2f/1000.f,(y+.5f)/LH};h.pix=.00008f;h.ns=vec3(0,0,1);Surf s;S.mats[ml].eval(h,s);uint8_t a=(uint8_t)clampf(s.alpha*255,0,255);for(int k=0;k<3;k++)la[(y*LW+x)*3+k]=a;}
    writePNG(std::string(outdir)+"/lace.png",LW,LH,la);}
  // mirrors and cameras
  {FILE*f=fopen((std::string(outdir)+"/scene.json").c_str(),"w");fprintf(f,"{\"mirrors\":[");int i=0;for(auto&wl:S.walls){fprintf(f,"%s{\"c\":[%f,%f,%f],\"n\":[%f,%f,%f],\"u\":[",i?",":"",wl.c.x,wl.c.y,wl.c.z,wl.n.x,wl.n.y,wl.n.z);
      vec3 u=i==0?room().B:i==1?room().A:i==2?room().B:room().A;fprintf(f,"%f,%f,%f],\"w\":%f,\"h\":%f,\"adv\":%d,\"tint\":[%f,%f,%f]}",u.x,u.y,u.z,ROOM_S,ROOM_H,wl.adv,wl.R.x,wl.R.y,wl.R.z);i++;}
    fprintf(f,"],\"views\":{");const char*nm[]={"full","princess","face","star","petal","ice","hems"};int k=0;for(auto n:nm){Camera c=sh[n].c;fprintf(f,"%s\"%s\":{\"pos\":[%f,%f,%f],\"at\":[%f,%f,%f],\"fov\":%f,\"aspect\":%f}",k++?",":"",n,c.pos.x,c.pos.y,c.pos.z,c.at.x,c.at.y,c.at.z,c.fov,c.w/(float)c.h);}
    fprintf(f,"}}\n");fclose(f);}
  fclose(OUT);printf("export done\n");return 0;}
