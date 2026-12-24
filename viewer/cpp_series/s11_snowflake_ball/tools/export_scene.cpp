// export_scene.cpp — builds the original scene (read-only sources) and reports / exports it
#include "main_nomain.inc"   // the original main.cpp with main() renamed (shots, lights)
#include "render.cpp"        // the original path tracer, reused for baking
#include "post.cpp"          // the original develop step (tone curve)
#include "gown.cpp"          // for the procedural embroidery on the tulle
#include <map>
#include <unordered_map>
#include <chrono>
#include <meshoptimizer.h>
#include "dressdata.h"
#include "human.h"

static float env_(const char*n,float d){const char*v=getenv(n);return v?atof(v):d;}
static float gPrimT=0;
struct Out{std::vector<vec3>P,N;std::vector<vec4>C;std::vector<uint32_t>I;std::vector<vec2>UV;
  void add(const Out&o){uint32_t b=P.size();P.insert(P.end(),o.P.begin(),o.P.end());N.insert(N.end(),o.N.begin(),o.N.end());C.insert(C.end(),o.C.begin(),o.C.end());for(auto i:o.I)I.push_back(i+b);}};
static std::map<std::string,Out> groups;
// ---- simplification (keeps a subset of the original vertices) ----
static Mesh reduce(const Mesh&m,size_t target){
  Mesh in=m;if(in.N.size()!=in.P.size())in.normals();if(m.F.size()<=target)return in;
  std::vector<uint32_t> idx;idx.reserve(m.F.size()*3);for(auto&f:m.F)for(int k=0;k<3;k++)idx.push_back(f[k]);
  std::vector<uint32_t> rm(in.P.size());size_t nv=meshopt_generateVertexRemap(rm.data(),idx.data(),idx.size(),in.P.data(),in.P.size(),sizeof(vec3));
  std::vector<vec3> P(nv),N(nv);for(size_t i=0;i<in.P.size();i++)if(rm[i]!=~0u){P[rm[i]]=in.P[i];N[rm[i]]=in.N[i];}
  for(auto&i:idx)i=rm[i];
  std::vector<uint32_t> o(idx.size());float err=0;size_t n=meshopt_simplify(o.data(),idx.data(),idx.size(),&P[0].x,nv,sizeof(vec3),target*3,.05f,0,&err);
  if(n>target*3*1.4){std::vector<uint32_t> q(idx.size());size_t k=meshopt_simplifySloppy(q.data(),idx.data(),idx.size(),&P[0].x,nv,sizeof(vec3),target*3,.2f,&err);if(k>0){o.swap(q);n=k;}}
  Mesh r;std::vector<int> re(nv,-1);for(size_t i=0;i+2<n;i+=3){std::array<uint32_t,3> f;for(int k=0;k<3;k++){uint32_t v=o[i+k];if(re[v]<0){re[v]=r.P.size();r.P.push_back(P[v]);r.N.push_back(N[v]);}f[k]=re[v];}r.F.push_back(f);}
  return r;}
static void emit(const std::string&g,const Mesh&m,const Xf&x){Out&o=groups[g];uint32_t b=o.P.size();bool flip=dot(x.c0,cross(x.c1,x.c2))<0;
  for(size_t i=0;i<m.P.size();i++){o.P.push_back(x.pt(m.P[i]));o.N.push_back(normalize(x.nrm(m.N[i])));o.C.push_back(vec4(0,0,0,1));}
  for(auto f:m.F){if(flip)std::swap(f[1],f[2]);for(int k=0;k<3;k++)o.I.push_back(b+f[k]);}}
// embroidery: decimating a stitched crystal destroys its arms, so it is rebuilt as a flat six-armed star in the same local frame
static Mesh star(){Mesh m;auto tri=[&](vec2 a,vec2 b,vec2 c){uint32_t o=m.P.size();for(vec2 v:{a,b,c}){m.P.push_back({v.x,v.y,.06f});m.N.push_back({0,0,1});}m.F.push_back({o,o+1,o+2});};
  for(int k=0;k<6;k++){float a=PI/3*k;vec2 d(std::cos(a),std::sin(a)),s(-d.y,d.x);auto P=[&](float r,float w){return d*r+s*w;};
    tri(P(0,-.17f),P(1.15f,0),P(0,.17f));tri(P(.38f,.03f),P(.72f,.32f),P(.56f,.02f));tri(P(.38f,-.03f),P(.56f,-.02f),P(.72f,-.32f));}
  return m;}
static Mesh ico(int sub){const float t=1.618034f;Mesh m;for(auto v:{vec3(-1,t,0),vec3(1,t,0),vec3(-1,-t,0),vec3(1,-t,0),vec3(0,-1,t),vec3(0,1,t),vec3(0,-1,-t),vec3(0,1,-t),vec3(t,0,-1),vec3(t,0,1),vec3(-t,0,-1),vec3(-t,0,1)})m.P.push_back(normalize(v));
  m.F={{0,11,5},{0,5,1},{0,1,7},{0,7,10},{0,10,11},{1,5,9},{5,11,4},{11,10,2},{10,7,6},{7,1,8},{3,9,4},{3,4,2},{3,2,6},{3,6,8},{3,8,9},{4,9,5},{2,4,11},{6,2,10},{8,6,7},{9,8,1}};
  if(!sub){Mesh o;o.P={{1,0,0},{-1,0,0},{0,1,0},{0,-1,0},{0,0,1},{0,0,-1}};o.F={{0,2,4},{2,1,4},{1,3,4},{3,0,4},{2,0,5},{1,2,5},{3,1,5},{0,3,5}};o.N=o.P;return o;}m.N=m.P;return m;}
// ---- tone: the original develop step (post.cpp), without bloom and dither ----
static vec3 tone(vec3 c,float ex){vec3 r=agx(c*ex);vec3 lab=lin2oklab(r);float L=lab.x,C=std::sqrt(lab.y*lab.y+lab.z*lab.z),H=std::atan2(lab.z,lab.y);
  {float K=1.7f,P=.58f;L=sat(L);if(L>P)L=P+(1-P)*std::min(1.f,(1-std::exp(-K*(L-P)/(1-P)))/(1-std::exp(-K*.95f)));}L=.088f+.893f*L;float sh=1-smooth(.12f,.42f,L);vec2 tint(std::cos(285*PI/180),std::sin(285*PI/180)),cool(std::cos(225*PI/180),std::sin(225*PI/180)),ab(C*std::cos(H),C*std::sin(H));ab=ab+tint*(.022f*sh);float c1=length(ab),mn=.0075f;if(c1<mn){vec2 d=c1>1e-4f?ab*(1/c1):cool;d=d*.4f+cool*.6f;float dl=length(d);ab=d*(mn/std::max(dl,1e-3f));}
  vec3 q=oklab2lin({L,ab.x,ab.y});float k=1;for(int t=0;t<20&&(maxc(q)>1||minc(q)<0);t++){k*=.93f;q=oklab2lin({L,ab.x*k,ab.y*k});}return {lin2srgb(q.x),lin2srgb(q.y),lin2srgb(q.z)};}
static vec3 radiance(Renderer&R,vec3 o,vec3 d,int spp,uint32_t id){vec3 s(0);for(int k=0;k<spp;k++){Sampler sm(id,id*7+3,k,1);Renderer::Aov av;vec3 c=R.trace({o,d,0},sm,av);float m=maxc(c);if(!(m>=0)||!std::isfinite(m))continue;if(m>6)c*=6/m;s+=c;}return s/float(spp);}

int main(int argc,char**argv){
  auto t0=std::chrono::steady_clock::now();auto el=[&]{return std::chrono::duration<double>(std::chrono::steady_clock::now()-t0).count();};
  gCache="cache";mkdir(gCache.c_str(),0755);if(const char*d=getenv("DATA"))gData=d;
  World w;buildMaterials(w);buildFlakes(w);buildHall(w);buildChandeliers(w);buildPrincess(w,0);lights(w);Scene&S=w.s;
  printf("built %.0fs\n",el());
  const float Q=env_("Q",1.f); // sample-count multiplier
  vec3 eye=(princess().eyeC[0]+princess().eyeC[1])*.5f;const float FACE_R=.16f;
  // ---------- geometry ----------
  std::vector<int> ni(S.objs.size(),0);for(auto&i:S.insts)ni[i.obj]++;
  auto matName=[&](int m){return S.mats[m].name;};
  auto budget=[&](const std::string&n,size_t f)->size_t{ // triangles for one top-level mesh
    if(n=="satin")return 60000;if(n=="tulle")return std::max<size_t>(f*.035,3000);if(n=="bodiceSatin")return f;if(n=="lace")return 12000;if(n=="piping")return std::max<size_t>(f*.22,1500);
    if(n=="mountain")return 80000;if(n=="silver")return std::min<size_t>(f,std::max<size_t>(f/3,300));if(n=="rose")return std::max<size_t>(f*.028,3000);if(n=="ice")return 9000;return std::max<size_t>(f/10,600);};
  for(auto&g:S.geos){if(g->type!=0||g->mesh.F.empty())continue;std::string n=matName(g->mat);
    if(n=="iceFloor"||n=="mountain")continue;
    if(n=="skin"){Mesh&m=g->mesh;if(m.N.size()!=m.P.size())m.normals();Mesh face,rest;face.P=rest.P=m.P;face.N=rest.N=m.N;for(auto&f:m.F){vec3 p=(m.P[f[0]]+m.P[f[1]]+m.P[f[2]])/3.f;(length(p-eye)<FACE_R?face:rest).F.push_back(f);}
      auto compact=[](const Mesh&a){Mesh r;std::vector<int> re(a.P.size(),-1);for(auto f:a.F){for(int k=0;k<3;k++){int&v=re[f[k]];if(v<0){v=r.P.size();r.P.push_back(a.P[f[k]]);r.N.push_back(a.N[f[k]]);}f[k]=v;}r.F.push_back(f);}return r;};
      Mesh a=compact(face),b=reduce(compact(rest),45000);printf("face kept %zu tris, rest %zu -> %zu\n",a.F.size(),rest.F.size(),b.F.size());emit("skin_face",a,Xf());emit("skin_body",b,Xf());continue;}
    emit(n,reduce(g->mesh,budget(n,g->mesh.F.size())),Xf());}
  // the big crystals on the skirt are drawn by the tulle material (not geometry): keep them as a cut-out layer just outside the net
  { const Mesh&src=gDress.tulle;Mesh in=src;if(in.N.size()!=in.P.size())in.normals();Mesh r=reduce(in,12000);
    auto key=[](vec3 p){uint32_t a,b,c;memcpy(&a,&p.x,4);memcpy(&b,&p.y,4);memcpy(&c,&p.z,4);return hashc(hashc(a,b),c);};std::unordered_map<uint32_t,vec2> uv;for(size_t i=0;i<in.P.size();i++)uv[key(in.P[i])]=in.UV[i];
    Out&o=groups["embroidery"];for(auto&f:r.F){vec2 t[3];float hi=0;for(int k=0;k<3;k++){t[k]=uv[key(r.P[f[k]])];hi=std::max(hi,t[k].x);}
      for(int k=0;k<3;k++){if(hi-t[k].x>.5f)t[k].x+=1;o.I.push_back(o.P.size());o.P.push_back(r.P[f[k]]+r.N[f[k]]*.007f);o.N.push_back(r.N[f[k]]);o.C.push_back(vec4(0,0,0,1));o.UV.push_back(t[k]);}}
    const int W=4096,H=1536;std::vector<uint8_t> m((size_t)W*H);pfor(H,[&](size_t y){for(int x=0;x<W;x++){float cov=0,rnd=0,rd=0;vec2 g;if(!embroidery().eval(vec2((x+.5f)/W,(y+.5f)/H),.0008f,cov,g,rnd,rd))cov=0;m[y*W+x]=(uint8_t)(sat(cov)*255);}});
    FILE*f=fopen("embroidery.raw","wb");fwrite(m.data(),1,m.size(),f);fclose(f);}
  // instanced objects
  std::vector<std::vector<Mesh>> red(S.objs.size());
  for(size_t o=0;o<S.objs.size();o++){for(auto&g:S.objs[o].g){Mesh r;if(g->type==0&&ni[o]){std::string n=matName(g->mat);size_t f=g->mesh.F.size(),t=f;
        if(n=="sclera"||n=="cornea"||n=="caruncle"||n=="crystal"||n=="gem"||n=="crack")t=f;else if(n=="rose")t=12000;else if(n=="flake")t=0;else if(n=="thread")t=70;else if(n=="snowWall")t=15000;else if(n=="vault")t=6000;else if(n=="frostIce")t=std::max<size_t>(f/24,400);else if(n=="ice")t=7000;else if(n=="lantern")t=1500;else if(n=="flame")t=60;else if(n=="wax")t=64;
        if(t)r=reduce(g->mesh,t);}red[o].push_back(std::move(r));}}
  std::map<std::pair<int,int>,Mesh> lod;size_t nflake=0,nbig=0;
  for(auto&I:S.insts){auto&O=S.objs[I.obj];for(size_t k=0;k<O.g.size();k++){Geo&g=*O.g[k];if(g.type!=0)continue;std::string n=matName(g.mat);
      if(n=="flake"){vec3 lo,hi;g.mesh.bounds(lo,hi);float size=length(I.x.c0)*length(hi-lo)*.5f;int cls=size>1.2f?3:size>.25f?2:size>.05f?1:0;size_t t=cls==3?16000:cls==2?3200:cls==1?500:80;
        auto&m=lod[{I.obj*4+(int)k,cls}];if(m.F.empty())m=reduce(g.mesh,t);emit(cls>=1?"flake":"snow",m,I.x);nflake++;nbig+=cls>=2;continue;}
      if(n=="thread"){Xf X=I.x;X.t+=normalize(X.c2)*.0045f;emit(n,star(),X);continue;}emit(n,red[I.obj][k],I.x);}}
  printf("flake instances %zu (large %zu)\n",nflake,nbig);
  // point primitives (pearls, beads)
  Mesh i1=ico(1),i0=ico(0);
  for(auto&g:S.geos){if(g->type!=2)continue;std::string n=matName(g->mat);for(auto&p:g->sph.P){Xf x=xfT(p.xyz())*xfS(p.w);emit(n=="lamp"?"lamp":n=="crystal"?"beads":n,n=="lamp"?reduce(i1,20):(p.w>.0022f&&n=="pearl"?i1:i0),x);}}
  // ---------- hair, lashes, brows, silver wire: curves -> ribbons ----------
  vec3 headC=eye-vec3(0,0,.07f);int hairIdx=0;
  for(auto&g:S.geos){if(g->type!=1||g->cur.I.empty())continue;std::string n=matName(g->mat);auto&c=g->cur;
    std::vector<std::pair<size_t,size_t>> st;for(size_t i=0;i<c.I.size();){size_t j=i+1;while(j<c.I.size()&&c.I[j]==c.I[j-1]+1)j++;st.push_back({i,j});i=j;}
    size_t keep=st.size(),seg=12;float width=0;std::string grp=n;
    if(n=="hair"){const size_t K[3]={7600,2000,700},SG[3]={16,30,8};const float Wd[3]={.0016f,.0011f,.00018f};int h=std::min(hairIdx++,2);keep=std::min(K[h],st.size());seg=SG[h];width=Wd[h];printf("hair set %d: %zu strands -> %zu\n",h,st.size(),keep);}
    else if(n=="lash"){grp="lash";seg=11;}else if(n=="brow"){grp="brow";seg=5;}else{grp="wire";seg=1;width=.003f;}
    Rng rr(5);std::vector<size_t> pick(st.size());for(size_t i=0;i<st.size();i++)pick[i]=i;for(size_t i=0;i<keep;i++)std::swap(pick[i],pick[i+rr.i(st.size()-i)]);
    for(size_t a=0;a<keep;a++){auto[s0,s1]=st[pick[a]];size_t ns=s1-s0,m=std::min(seg,ns);if(!ns)continue;std::vector<vec3> pts;std::vector<float> rad;
      for(size_t k=0;k<=m;k++){float u=k*float(ns)/m;size_t i=std::min<size_t>((size_t)u,ns-1);float t=u-i;const vec4*P=&c.P[c.I[s0+i]];float t1=1-t,b0=t1*t1*t1/6,b1=(3*t*t*t-6*t*t+4)/6,b2=(-3*t*t*t+3*t*t+3*t+1)/6,b3=t*t*t/6;pts.push_back(P[0].xyz()*b0+P[1].xyz()*b1+P[2].xyz()*b2+P[3].xyz()*b3);rad.push_back(P[0].w*b0+P[1].w*b1+P[2].w*b2+P[3].w*b3);}
      Out&o=groups[grp];uint32_t base=o.P.size();float rmax=1e-9f;for(float r:rad)rmax=std::max(rmax,r);
      for(size_t k=0;k<pts.size();k++){vec3 T=normalize(pts[std::min(k+1,pts.size()-1)]-pts[k?k-1:0]);vec3 nn=normalize(pts[k]-vec3(headC.x,pts[k].y>headC.y?headC.y:pts[k].y,headC.z));vec3 side=normalize(cross(T,nn));
        float wd=width>0?width*(.25f+.75f*rad[k]/rmax):std::max(rad[k]*2.2f,.00005f);nn=normalize(nn-T*dot(nn,T));
        for(int sg=-1;sg<=1;sg+=2){o.P.push_back(pts[k]+side*(sg*wd*.5f));o.N.push_back(nn);o.C.push_back(vec4(0,0,0,1));}}
      for(size_t k=0;k+1<pts.size();k++){uint32_t v=base+k*2;for(uint32_t q:{v,v+1,v+3,v,v+3,v+2})o.I.push_back(q);}}}
  size_t tot=0;for(auto&[n,g]:groups){printf("  %-12s %8zu tris %8zu verts\n",n.c_str(),g.I.size()/3,g.P.size());tot+=g.I.size()/3;}
  printf("TOTAL %zu triangles (without floor/sky)  %.0fs\n",tot,el());fflush(stdout);
  if(getenv("GEOMONLY"))return 0;
  // ---------- baking with the original path tracer ----------
  S.haze=0;
  std::vector<float> alphaOf(S.mats.size(),1.f);
  for(size_t i=0;i<S.mats.size();i++){auto&m=S.mats[i];if(!m.eval)continue;auto f=m.eval;
    if(m.thin)m.eval=[f](const Hit&h,Surf&s){f(h,s);if(h.t<gPrimT&&!s.sh)s.alpha=1;};
    if(m.name=="iceFloor")m.eval=[f](const Hit&h,Surf&s){f(h,s);s.coat=0;s.mirror=false;s.spec=0;};}
  Renderer R(S);R.clampV=8;R.maxDepth=12;R.pixAng=.0006f;R.buildPhotons((int64_t)env_("PHOTONS",6e6f),.02f);
  const float EX=env_("EX",.62f);
  struct BK{int spp;float off,ex;int smooth;};
  auto cfg=[&](const std::string&n)->BK{
    if(n=="skin_face")return {128,.0012f,.58f,3};if(n=="skin_body")return {96,.0025f,.58f,4};if(n=="sclera"||n=="caruncle")return {160,.006f,.60f,0};
    if(n=="satin"||n=="bodiceSatin")return {64,.003f,.74f,2};if(n=="thread")return {48,.0015f,1.0f,0};if(n=="tulle"||n=="lace"||n=="piping"||n=="pearl"||n=="embroidery")return {48,.0015f,.74f,0};
    if(n=="mountain")return {12,.5f,EX,1};if(n=="snowWall"||n=="vault"||n=="frostIce"||n=="ice")return {40,.02f,EX,2};
    if(n=="snow"||n=="beads"||n=="crystal")return {6,.002f,EX,0};if(n=="hair")return {64,.004f,.62f,0};return {24,.004f,EX,1};};
  for(auto&[name,g]:groups){
    size_t nv=g.P.size();
    if(name=="lash"||name=="brow"){vec3 c=name=="lash"?oklch(.24f,.025f,45):oklch(.43f,.045f,62);for(size_t i=0;i<nv;i++)g.C[i]=vec4(lin2srgb(c.x),lin2srgb(c.y),lin2srgb(c.z),1);continue;}
    if(name=="cornea"){for(auto&c:g.C)c=vec4(.5f,.6f,.7f,1);continue;}
    BK k=cfg(name);std::vector<vec3> L(nv);int spp=std::max(1,int(k.spp*Q));gPrimT=(name=="tulle"||name=="lace"||name=="embroidery")?k.off*1.6f:0;if(name=="embroidery")gPrimT=.02f;
    if(name=="hair"){pfor(nv/2,[&](size_t i){size_t v=i*2;vec3 p=(g.P[v]+g.P[v+1])*.5f,n=g.N[v];vec3 view=normalize(n+vec3(-.15f,.15f,.55f));L[v]=radiance(R,p+view*.004f,-view,spp,v);L[v+1]=L[v];},64);}
    else pfor(nv,[&](size_t i){vec3 n=g.N[i];L[i]=radiance(R,g.P[i]+n*k.off,-n,spp,i);},64);
    // smooth the Monte-Carlo noise over mesh neighbours (keeps edges: weights fall with colour difference)
    for(int it=0;it<(name=="hair"?3:k.smooth);it++){std::vector<vec3> a=L;std::vector<float> wt(nv,1.f);for(size_t t=0;t<g.I.size();t+=3)for(int e=0;e<3;e++){uint32_t i=g.I[t+e],j=g.I[t+(e+1)%3];float li=lum(L[i]),lj=lum(L[j]);float q=std::exp(-2.f*std::fabs(li-lj)/(li+lj+.02f));a[i]+=L[j]*q;wt[i]+=q;a[j]+=L[i]*q;wt[j]+=q;}for(size_t i=0;i<nv;i++)L[i]=a[i]/wt[i];}
    if(name=="hair"){for(int it=0;it<6;it++){std::vector<vec3>a=L;std::vector<float>wt(nv,1.f);for(size_t t=0;t<g.I.size();t+=3)for(int e=0;e<3;e++){uint32_t i=g.I[t+e],j=g.I[t+(e+1)%3];a[i]+=L[j];wt[i]+=1;a[j]+=L[i];wt[j]+=1;}for(size_t i=0;i<nv;i++)L[i]=a[i]/wt[i];}for(auto&c:L)c*=env_("HAIRGAIN",1.35f);}
    pfor(nv,[&](size_t i){vec3 c=tone(L[i],k.ex);g.C[i]=vec4(c.x,c.y,c.z,1);});
    if(name=="tulle"||name=="lace"){ // coverage of the net, stored as vertex alpha
      for(size_t i=0;i<nv;i++)g.C[i].w=name=="lace"?.8f:.55f;}
    if(name=="embroidery")for(auto&c:g.C){c.x=mix(c.x,.93f,.6f);c.y=mix(c.y,.92f,.6f);c.z=mix(c.z,.97f,.6f);}
    printf("baked %-12s %zu verts %d spp  %.0fs\n",name.c_str(),nv,spp,el());fflush(stdout);}
  // ---------- floor texture (lighting and pattern without the mirror image, which the viewer adds) ----------
  const int TS=2048;const float FS=HRC+.1f;
  {std::vector<vec3> img(TS*TS),alb(TS*TS),nrm(TS*TS,vec3(0,1,0)),den;R.pixAng=2*FS/TS/.5f;int spp=std::max(1,int(10*Q));
    pfor(TS*TS,[&](size_t i){int x=i%TS,y=i/TS;vec3 s(0);for(int k=0;k<spp;k++){Sampler sm(x,y,k,3);vec2 u=sm.d2();vec3 p=HALLC+vec3((x+u.x)/TS*2*FS-FS,0,(y+u.y)/TS*2*FS-FS);vec3 v=normalize(vec3(.0f,1.f,.25f));Renderer::Aov av;vec3 c=R.trace({p+v*.012f,-v,0},sm,av);float m=maxc(c);if(!(m>=0)||!std::isfinite(m))continue;if(m>4)c*=4/m;s+=c;alb[i]+=av.alb*(1.f/spp);}img[i]=s/float(spp);},256);
    denoiseImg(TS,TS,img,alb,nrm,den,true);std::vector<uint8_t> o(TS*TS*3);pfor(TS*TS,[&](size_t i){vec3 c=tone(den[i],EX);for(int k=0;k<3;k++)o[i*3+k]=(uint8_t)clampf(c[k]*255+.5f,0,255);});writePNG("floor.png",TS,TS,o);
    Out&f=groups["floor"];for(int j=0;j<=1;j++)for(int i=0;i<=1;i++){f.P.push_back(HALLC+vec3(i*2*FS-FS,0,j*2*FS-FS));f.N.push_back({0,1,0});f.C.push_back(vec4(1,1,1,1));f.UV.push_back({float(i),float(j)});}f.I={0,2,1,1,2,3};printf("floor %.0fs\n",el());}
  // ---------- sky dome ----------
  {const int SW=4096,SH=2048;std::vector<uint8_t> o(SW*SH*3);Scene M=S;M.geos.clear();M.insts.clear();M.objs.clear();M.quads.clear();M.pts.clear();M.haze=0;for(auto&g:S.geos)if(g->mat>=0&&S.mats[g->mat].name=="mountain")M.geos.push_back(g);
    Renderer RM(M);RM.pixAng=2*PI/SW;RM.maxDepth=4;RM.clampV=8;int spp=std::max(1,int(6*Q));
    pfor(SW*SH,[&](size_t i){int x=i%SW,y=i/SW;vec3 sum(0);bool low=y>SH*.30f&&y<SH*.70f;int n=low?spp:1;for(int k=0;k<n;k++){Sampler sm(x,y,k,5);vec2 j=sm.d2();float th=(y+j.y)/SH*PI,ph=(x+j.x)/SW*2*PI;vec3 d(std::sin(th)*std::cos(ph),std::cos(th),std::sin(th)*std::sin(ph));vec3 c;if(low){Renderer::Aov av;c=RM.trace({vec3(0,2.2f,HALLC.z),d,0},sm,av);if(!(maxc(c)>=0)||!std::isfinite(maxc(c)))c=M.env(d);}else c=M.env(d);sum+=c;}vec3 c=tone(sum/float(n),EX);for(int k=0;k<3;k++)o[i*3+k]=(uint8_t)clampf(c[k]*255+.5f,0,255);},256);writePNG("sky.png",SW,SH,o);
    Out&s=groups["sky"];const int NU=48,NV=24;for(int j=0;j<=NV;j++)for(int i=0;i<=NU;i++){float th=PI*j/NV,ph=2*PI*i/NU;vec3 d(std::sin(th)*std::cos(ph),std::cos(th),std::sin(th)*std::sin(ph));s.P.push_back(d*700.f);s.N.push_back(-d);s.C.push_back(vec4(1,1,1,1));s.UV.push_back({float(i)/NU,float(j)/NV});}
    for(int j=0;j<NV;j++)for(int i=0;i<NU;i++){uint32_t a=j*(NU+1)+i,b=a+NU+1;for(uint32_t q:{a,a+1,b,a+1,b+1,b})s.I.push_back(q);}}
  // ---------- dump ----------
  FILE*f=fopen("scene.bin","wb");auto wu=[&](uint32_t v){fwrite(&v,4,1,f);};wu(groups.size());
  for(auto&[n,g]:groups){wu(n.size());fwrite(n.data(),1,n.size(),f);wu(g.P.size());wu(g.I.size());wu(g.UV.empty()?0:1);fwrite(g.P.data(),12,g.P.size(),f);fwrite(g.N.data(),12,g.N.size(),f);fwrite(g.C.data(),16,g.C.size(),f);if(g.UV.size())fwrite(g.UV.data(),8,g.UV.size(),f);fwrite(g.I.data(),4,g.I.size(),f);}
  fclose(f);
  f=fopen("lights.json","w");fprintf(f,"{\"eyes\":[%f,%f,%f],\"lamps\":[",eye.x,eye.y,eye.z);bool first=true;for(auto&p:S.pts){fprintf(f,"%s[%f,%f,%f,%f]",first?"":",",p.p.x,p.p.y,p.p.z,lum(p.I));first=false;}fprintf(f,"]}\n");fclose(f);
  printf("done %.0fs\n",el());return 0;}
