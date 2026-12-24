// 元の main.cpp をそのまま取り込み（main だけ改名）て場面を組み立てる。
//   export dump <data> <cache> <out>          … 形・材質値・配置を生のバイナリに書き出す
//   export bake <data> <cache> <in> <out>     … 指定された点の放射照度／レイの放射輝度を元の場面と光源で測る
#define main starobs_main
#include "main.cpp"
#undef main
#include <cstdio>
void renderScene(Scene&,const Camera&,const RenderOpts&){}
void postProcess(const std::string&,float,float,const std::string&){}
static FILE*F;
static void u32(uint32_t v){fwrite(&v,4,1,F);}
static void str(const std::string&s){u32(s.size());fwrite(s.data(),1,s.size(),F);}
template<class T> static void vec(const std::vector<T>&v){u32(v.size());if(v.size())fwrite(v.data(),sizeof(T),v.size(),F);}
struct Col{float base[3],emit[3],rough,metal,alpha,coat;};
static Col ev(const Material&m,const Hit&h){Surf s;s.n=h.ns;s.T=h.T;if(m.eval)m.eval(h,s);
  return {{s.base.x,s.base.y,s.base.z},{s.emit.x,s.emit.y,s.emit.z},s.rough,s.metal,s.alpha,s.coat};}
static Hit mk(vec3 p,vec3 po,vec3 n,vec2 uv,vec4 A,vec4 ia){Hit h;h.p=p;h.po=po;h.ng=h.ns=h.no=n;h.wo=n;h.uv=uv;h.A=A;h.ia=ia;h.T=vec3(0);h.pix=.0012f;h.t=2;return h;}
static void build(World&w){buildMaterials(w);buildRoom(w);buildTelescope(w);buildJars(w);buildProps(w);buildTrail(w);buildPrincess(w,"prin");}

static void dump(World&w,const char*out){Scene&s=w.s;F=fopen(out,"wb");
  u32(s.mats.size());for(auto&m:s.mats){str(m.name);u32((int)m.kind);}
  Princess&P=princess();vec3 ec=(P.eyeC[0]+P.eyeC[1])*.5f;fwrite(&ec,12,1,F);
  std::vector<std::shared_ptr<Geo>> gs;std::vector<int> owner;for(auto&g:s.geos){gs.push_back(g);owner.push_back(-1);}
  for(size_t i=0;i<s.objs.size();i++)for(auto&g:s.objs[i].g){gs.push_back(g);owner.push_back(i);}
  std::vector<int> first(s.objs.size(),-1);for(size_t i=0;i<s.insts.size();i++)if(first[s.insts[i].obj]<0)first[s.insts[i].obj]=i;
  u32(gs.size());
  for(size_t gi=0;gi<gs.size();gi++){Geo&g=*gs[gi];int own=owner[gi];const Instance*I=own>=0&&first[own]>=0?&s.insts[first[own]]:nullptr;vec4 ia=I?I->a:vec4();const Material&m=s.mats[g.mat];
    u32(g.type);u32(g.mat);u32(own+1);
    if(g.type==0){Mesh&M=g.mesh;if(M.N.size()!=M.P.size())M.normals();std::vector<Col> C(M.P.size());
      std::vector<std::pair<uint32_t,int>> at(M.P.size(),{0,-1});for(size_t f=0;f<M.F.size();f++)for(int k=0;k<3;k++)at[M.F[f][k]]={(uint32_t)f,k};
      auto one=[&](size_t v){if(at[v].second<0){C[v]=Col{};return;}vec3 po=M.P[v],p=I?I->x.pt(po):po,n=M.N[v];if(I)n=normalize(I->x.nrm(n));
        Hit h=mk(p,po,n,M.UV.size()>v?M.UV[v]:vec2(),M.A.size()>v?M.A[v]:vec4(),ia);h.prim=at[v].first;h.bary=vec3(at[v].second==0,at[v].second==1,at[v].second==2);h.u=h.bary.y;h.v=h.bary.z;C[v]=ev(m,h);};
      if(m.name=="conjunctiva"||m.name=="skin"){for(size_t v=0;v<M.P.size();v++)one(v);} else pfor(M.P.size(),one,256);
      vec(M.P);vec(M.N);vec(M.F);vec(C);}
    else if(g.type==1){Curves&c=g.cur;vec(c.P);vec(c.I);vec(c.A);std::vector<Col> C(c.I.size());
      pfor(c.I.size(),[&](size_t i){vec3 p=c.P[c.I[i]+1].xyz();Hit h=mk(p,p,vec3(0,0,1),vec2(mix(c.A[i].x,c.A[i].y,.5f),.5f),c.A[i],ia);h.curve=true;h.T=normalize(c.P[c.I[i]+2].xyz()-c.P[c.I[i]+1].xyz());h.prim=i;C[i]=ev(m,h);},512);vec(C);}
    else {vec(g.sph.P);std::vector<Col> C(g.sph.P.size());for(size_t i=0;i<g.sph.P.size();i++){vec4 q=g.sph.P[i];Hit h=mk(q.xyz(),vec3(0),vec3(0,0,1),vec2(),vec4(),ia);h.prim=i;h.inst=I?0:~0u;C[i]=ev(m,h);}vec(C);}
  }
  u32(s.insts.size());for(auto&I:s.insts){u32(I.obj);fwrite(&I.x,48,1,F);fwrite(&I.a,16,1,F);}
  // star colours (linear) for per-instance tinting
  for(int c=0;c<7;c++){vec3 a=oklch(.88f,STAR_COL[c].C,STAR_COL[c].h),b=starLight(c,1.f);fwrite(&a,12,1,F);fwrite(&b,12,1,F);}
  fclose(F);
  printf("CAMERAS {");bool fst=true;for(const char*n:{"full","prin","face","jar","sugar","scope"}){Camera c=shots()[n].c;printf("%s\"%s\":{\"p\":[%g,%g,%g],\"t\":[%g,%g,%g],\"fov\":%g,\"w\":%d,\"h\":%d,\"ex\":%g}",fst?"":",",n,c.pos.x,c.pos.y,c.pos.z,c.at.x,c.at.y,c.at.z,c.fov,c.w,c.h,c.exposure);fst=false;}printf("}\n");}

// ---------------- baking ----------------
struct Baker{
  Scene&s;RTCDevice dev;RTCScene top;std::vector<const Geo*> geoOf;std::vector<int> instOf;std::vector<vec3> albOf;
  QuadLight qd[2][8];int nq[2];Sun sun[2];
  Baker(Scene&s):s(s){dev=rtcNewDevice(nullptr);top=rtcNewScene(dev);rtcSetSceneFlags(top,RTC_SCENE_FLAG_ROBUST);
    auto skip=[&](int mi){const std::string&n=s.mats[mi].name;return s.mats[mi].kind==MK::DIELECTRIC||s.mats[mi].kind==MK::GLOW||n=="tulle"||n=="star"||n=="spark"||n=="skyStar"||n=="cornea";};
    auto make=[&](Geo&g)->RTCGeometry{RTCGeometry e;
      if(g.type==0){auto&m=g.mesh;m.P.reserve(m.P.size()+2);e=rtcNewGeometry(dev,RTC_GEOMETRY_TYPE_TRIANGLE);rtcSetSharedGeometryBuffer(e,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,m.P.data(),0,12,m.P.size());rtcSetSharedGeometryBuffer(e,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,m.F.data(),0,12,m.F.size());rtcSetGeometryMask(e,1);}
      else if(g.type==1){auto&c=g.cur;e=rtcNewGeometry(dev,RTC_GEOMETRY_TYPE_FLAT_BSPLINE_CURVE);rtcSetSharedGeometryBuffer(e,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT4,c.P.data(),0,16,c.P.size());rtcSetSharedGeometryBuffer(e,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT,c.I.data(),0,4,c.I.size());rtcSetGeometryMask(e,2);}
      else {auto&c=g.sph;e=rtcNewGeometry(dev,RTC_GEOMETRY_TYPE_SPHERE_POINT);rtcSetSharedGeometryBuffer(e,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT4,c.P.data(),0,16,c.P.size());rtcSetGeometryMask(e,1);}
      rtcCommitGeometry(e);return e;};
    for(auto&g:s.geos){if(skip(g->mat))continue;auto e=make(*g);unsigned id=rtcAttachGeometry(top,e);if(geoOf.size()<=id)geoOf.resize(id+1),instOf.resize(id+1,-1);geoOf[id]=g.get();rtcReleaseGeometry(e);}
    for(auto&o:s.objs){o.rs=rtcNewScene(dev);unsigned k=0;for(auto&g:o.g){if(!skip(g->mat)){auto e=make(*g);rtcAttachGeometryByID(o.rs,e,k);rtcReleaseGeometry(e);}k++;}rtcCommitScene(o.rs);}
    for(size_t i=0;i<s.insts.size();i++){auto&I=s.insts[i];auto e=rtcNewGeometry(dev,RTC_GEOMETRY_TYPE_INSTANCE);rtcSetGeometryInstancedScene(e,s.objs[I.obj].rs);rtcSetGeometryTransform(e,0,RTC_FORMAT_FLOAT3X4_COLUMN_MAJOR,&I.x);rtcSetGeometryMask(e,0xffffffff);rtcCommitGeometry(e);unsigned id=rtcAttachGeometry(top,e);if(geoOf.size()<=id)geoOf.resize(id+1),instOf.resize(id+1,-1);instOf[id]=i;rtcReleaseGeometry(e);}
    rtcCommitScene(top);
    // average albedo per material, for one indirect bounce
    albOf.assign(s.mats.size(),vec3(.3f));auto avg=[&](const Geo&g){if(g.type!=0||g.mesh.P.empty())return;vec3 a(0);for(int k=0;k<32;k++){size_t f=(g.mesh.F.size()*k)/32;size_t v=g.mesh.F[f][0];vec3 p=g.mesh.P[v];Hit h=mk(p,p,g.mesh.N[v],g.mesh.UV.size()>v?g.mesh.UV[v]:vec2(),g.mesh.A.size()>v?g.mesh.A[v]:vec4(),vec4());h.prim=f;h.bary=vec3(1,0,0);Col c=ev(s.mats[g.mat],h);a+=vec3(c.base[0],c.base[1],c.base[2]);}albOf[g.mat]=a*(1/32.f);};
    for(auto&g:s.geos)avg(*g);for(auto&o:s.objs)for(auto&g:o.g)avg(*g);
    for(int r=0;r<2;r++){lights(*(World*)nullptr_world,r?"prin":"full");nq[r]=s.quads.size();for(int i=0;i<nq[r];i++)qd[r][i]=s.quads[i];sun[r]=s.sun;s.quads.clear();}}
  static World*nullptr_world;
  bool occluded(vec3 o,vec3 d,float far,unsigned mask){RTCRay r;r.org_x=o.x;r.org_y=o.y;r.org_z=o.z;r.dir_x=d.x;r.dir_y=d.y;r.dir_z=d.z;r.tnear=.0006f;r.tfar=far;r.mask=mask;r.flags=0;r.time=0;rtcOccluded1(top,&r);return r.tfar<0;}
  // direct light on a surface point. nLights<0: all point lights, else stochastic subset
  vec3 direct(vec3 p,vec3 n,int rig,unsigned mask,Rng&rng,int nLights,int quadN){vec3 E(0);vec3 o=p+n*.0007f;
    const Sun&S=sun[rig];float c=dot(n,S.dir);if(c>0){Frame f(S.dir);int hit=0;for(int k=0;k<quadN;k++){vec2 d=uniDisk({rng.f(),rng.f()})*S.sinA;hit+=!occluded(o,normalize(S.dir+f.t*d.x+f.b*d.y),100,mask);}E+=S.E*(c*hit/quadN);}
    for(int i=0;i<nq[rig];i++){const QuadLight&q=qd[rig][i];vec3 a(0);int m=(int)std::ceil(std::sqrt((float)quadN));for(int u=0;u<m;u++)for(int v=0;v<m;v++){vec3 x=q.c+q.u*(2*(u+rng.f())/m-1)+q.v*(2*(v+rng.f())/m-1);vec3 d=x-p;float d2=length2(d),dist=std::sqrt(d2);d=d*(1/dist);float cs=dot(n,d),cl=dot(-d,q.n);if(cs<=0||cl<=1e-4f)continue;if(occluded(o,d,dist*.999f,mask))continue;a+=q.L*(cs*cl*q.area/d2*(q.spread<1?std::pow(cl,1/q.spread-1):1.f));}E+=a*(1.f/(m*m));}
    auto one=[&](const PointLight&q)->vec3{vec3 d=q.p-p;float d2=length2(d),dist=std::sqrt(d2);d=d*(1/dist);float cs=dot(n,d);if(cs<=0)return vec3(0);float far=dist-q.r*2.5f;if(far>.001f&&occluded(o,d,far,mask))return vec3(0);return q.I*(cs/std::max(d2,q.r*q.r*4));};
    if(nLights<0){for(auto&q:s.pts){vec3 d=q.p-p;float w=lum(q.I)/std::max(length2(d),q.r*q.r*4);if(w<2e-4f)continue;E+=one(q);}}
    else{std::vector<float> w(s.pts.size());float sum=0;for(size_t i=0;i<s.pts.size();i++){auto&q=s.pts[i];vec3 d=q.p-p;float c=dot(n,d);w[i]=c>0?lum(q.I)/std::max(length2(d),.04f):0;sum+=w[i];}
      if(sum>0)for(int k=0;k<nLights;k++){float x=rng.f()*sum;size_t i=0;for(;i+1<w.size();i++){if(x<w[i])break;x-=w[i];}if(w[i]>0)E+=one(s.pts[i])*(sum/w[i]/nLights);}}
    return E;}
  // radiance seen along a ray (lit diffuse + emitters)
  vec3 radiance(vec3 o,vec3 d,int rig,Rng&rng,bool emitters){RTCRayHit r;r.ray.org_x=o.x;r.ray.org_y=o.y;r.ray.org_z=o.z;r.ray.dir_x=d.x;r.ray.dir_y=d.y;r.ray.dir_z=d.z;r.ray.tnear=.001f;r.ray.tfar=1e30f;r.ray.mask=1;r.ray.flags=0;r.ray.time=0;r.hit.geomID=r.hit.instID[0]=RTC_INVALID_GEOMETRY_ID;rtcIntersect1(top,&r);
    if(r.hit.geomID==RTC_INVALID_GEOMETRY_ID)return s.env?s.env(d):vec3(0);
    const Geo*g;const Instance*I=nullptr;if(r.hit.instID[0]!=RTC_INVALID_GEOMETRY_ID){I=&s.insts[instOf[r.hit.instID[0]]];g=s.objs[I->obj].g[r.hit.geomID].get();}else g=geoOf[r.hit.geomID];
    vec3 n(r.hit.Ng_x,r.hit.Ng_y,r.hit.Ng_z);if(I)n=I->x.nrm(n);n=normalize(n);if(dot(n,d)>0)n=-n;vec3 p=o+d*r.ray.tfar;
    return albOf[g->mat]*direct(p,n,rig,1,rng,3,1)*(1/PI);}
};
World*Baker::nullptr_world=nullptr;

int main(int argc,char**argv){
  std::string mode=argv[1];gData=argv[2];gCache=argv[3];mkdir(gCache.c_str(),0755);
  World w;build(w);
  if(mode=="dump"){dump(w,argv[4]);return 0;}
  Baker::nullptr_world=&w;Baker B(w.s);
  struct Q{float p[3],n[3];int rig,kind;};
  FILE*f=fopen(argv[4],"rb");std::vector<Q> q;Q x;while(fread(&x,sizeof(Q),1,f)==1)q.push_back(x);fclose(f);
  std::vector<vec3> out(q.size());printf("baking %zu queries\n",q.size());fflush(stdout);std::atomic<size_t> done{0};
  pfor(q.size(),[&](size_t i){const Q&a=q[i];Rng rng(i*7919+13);vec3 p(a.p[0],a.p[1],a.p[2]),n(a.n[0],a.n[1],a.n[2]);
    if(a.kind==1){out[i]=B.radiance(p,n,a.rig,rng,true);}
    else if(a.kind==2){out[i]=w.s.env?w.s.env(n):vec3(0);}
    else{unsigned mask=a.kind==3?1u:3u; // kind 3: hair (no self-shadowing by curves)
      vec3 E=B.direct(p,n,a.rig,mask,rng,-1,9);Frame fr(n);vec3 ind(0);const int K=24;for(int k=0;k<K;k++){float u=(k+rng.f())/K,v=rng.f();float rr=std::sqrt(u);vec3 d=fr.toWorld({rr*std::cos(2*PI*v),rr*std::sin(2*PI*v),std::sqrt(std::max(0.f,1-u))});vec3 L=B.radiance(p+n*.0007f,d,a.rig,rng,false);float mx=maxc(L);if(mx>3)L=L*(3/mx);ind+=L;}
      out[i]=E+ind*(PI/K);}
    size_t c=++done;if(c%100000==0){printf("  %zu\n",c);fflush(stdout);}},64);
  F=fopen(argv[5],"wb");fwrite(out.data(),12,out.size(),F);fclose(F);return 0;}
