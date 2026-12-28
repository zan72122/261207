// bake.cpp — 幾何マスク：遮蔽（短・長）、空の見え方、角までの距離と隣の面の向き、凹みまでの距離、ねじの下の垂れ筋
#include "pilot.h"
#include <unordered_map>
#include <chrono>
std::vector<uint32_t> weldVerts(const Mesh&m);
struct Edge{vec3 a,b,n1,n2;float s;}; // 物体座標。s: 強さ 0..1
struct EdgeSet{std::vector<Edge> e;float cell=.05f;std::unordered_map<uint64_t,std::vector<int>> g;
  static uint64_t key(int x,int y,int z){return ((uint64_t)(uint32_t)(x+(1<<20))<<42)^((uint64_t)(uint32_t)(y+(1<<20))<<21)^(uint32_t)(z+(1<<20));}
  void build(float r){cell=r;for(size_t i=0;i<e.size();i++){vec3 lo=vmin(e[i].a,e[i].b)-vec3(r),hi=vmax(e[i].a,e[i].b)+vec3(r);for(int z=std::floor(lo.z/cell);z<=std::floor(hi.z/cell);z++)for(int y=std::floor(lo.y/cell);y<=std::floor(hi.y/cell);y++)for(int x=std::floor(lo.x/cell);x<=std::floor(hi.x/cell);x++)g[key(x,y,z)].push_back(i);}}
  const std::vector<int>*at(vec3 p)const{auto i=g.find(key(std::floor(p.x/cell),std::floor(p.y/cell),std::floor(p.z/cell)));return i==g.end()?nullptr:&i->second;}};
static float segd(vec3 p,vec3 a,vec3 b){vec3 u=b-a,w=p-a;float l=dot(u,u);float t=l>0?sat(dot(w,u)/l):0;return length(w-u*t);}
struct RS{RTCDevice d;RTCScene s;std::vector<std::vector<vec3>> P;};
static RTCGeometry meshGeo(RTCDevice d,const Mesh&m,const Xf&X,unsigned mask){RTCGeometry g=rtcNewGeometry(d,RTC_GEOMETRY_TYPE_TRIANGLE);float*v=(float*)rtcSetNewGeometryBuffer(g,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,12,m.P.size());for(size_t i=0;i<m.P.size();i++){vec3 q=X.pt(m.P[i]);v[3*i]=q.x;v[3*i+1]=q.y;v[3*i+2]=q.z;}uint32_t*f=(uint32_t*)rtcSetNewGeometryBuffer(g,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,12,m.F.size());memcpy(f,m.F.data(),12*m.F.size());rtcSetGeometryMask(g,mask);rtcCommitGeometry(g);return g;}
void bakeMasks(Pilot&K,const std::string&cache){World&W=K.W;Scene&S=W.S;
  for(auto&t:K.T){size_t N=t.owner.size();for(auto*v:{&t.aoS,&t.aoL,&t.up,&t.edge,&t.cave,&t.drip,&t.dripS,&t.curv})v->assign(N,0);t.bend.assign(N,vec2());}
  std::string fn=cache+"/masks_"+std::to_string(K.T[0].res)+".bin";bool ok=true;if(FILE*f=fopen(fn.c_str(),"rb")){for(auto&t:K.T){int n=0;if(fread(&n,4,1,f)!=1||n!=(int)t.charts.size()){ok=false;break;}size_t N=t.owner.size();for(auto*v:{&t.aoS,&t.aoL,&t.up,&t.edge,&t.cave,&t.drip,&t.dripS,&t.curv})ok=ok&&fread(v->data(),4,N,f)==N;ok=ok&&fread(t.bend.data(),8,N,f)==N;if(!ok)break;}fclose(f);if(ok){printf("masks from cache\n");return;}}
  RTCDevice dev=rtcNewDevice(nullptr);RTCScene sc=rtcNewScene(dev);rtcSetSceneBuildQuality(sc,RTC_BUILD_QUALITY_HIGH);std::vector<const Geo*> mine;for(auto&p:K.P)mine.push_back(p.geo.get());auto isMine=[&](const Geo*g){return std::find(mine.begin(),mine.end(),g)!=mine.end();};
  for(auto&p:K.P){auto g=meshGeo(dev,p.geo->mesh,p.X,1u<<p.group);rtcAttachGeometry(sc,g);rtcReleaseGeometry(g);}
  // まわりの石・屋根・ばね（空の見え方と、止まっている部品の遮蔽に使う）
  int ctx=0;auto want=[&](const Geo&g,const Xf&X){if(g.type!=0)return false;const std::string&n=S.mats[g.mat].name;for(auto k:{"leaf","petal","fol","lawn","bark","water","foam","fall","glass","z2.oil","terrain"})if(n.rfind(k,0)==0)return false;vec3 c(0);if(g.mesh.P.empty())return false;vec3 lo(INF),hi(-INF);for(size_t i=0;i<g.mesh.P.size();i+=7){vec3 q=X.pt(g.mesh.P[i]);lo=vmin(lo,q);hi=vmax(hi,q);}(void)c;return hi.x>-26&&lo.x<-3&&hi.z>-37&&lo.z<-20;};
  for(auto&g:S.geos)if(!isMine(g.get())&&want(*g,Xf())){auto q=meshGeo(dev,g->mesh,Xf(),1u);rtcAttachGeometry(sc,q);rtcReleaseGeometry(q);ctx++;}
  for(auto&I:S.insts)for(auto&g:S.objs[I.obj].g)if(!isMine(g.get())&&want(*g,I.x)){const std::string&n=S.mats[g->mat].name;auto q=meshGeo(dev,g->mesh,I.x,n=="z2.coilFloor"||n=="springSteel"?2u:1u);rtcAttachGeometry(sc,q);rtcReleaseGeometry(q);ctx++;}
  rtcCommitScene(sc);printf("ray scene: %zu pieces + %d context meshes\n",K.P.size(),ctx);
  // 角と凹みの稜線
  std::vector<EdgeSet> cv(K.P.size()),cc(K.P.size());std::vector<std::vector<float>> kv(K.P.size());
  pfor(K.P.size(),[&](size_t pi){auto&p=K.P[pi];auto&m=p.geo->mesh;auto w=weldVerts(m);struct HE{int f;int k;};std::unordered_map<uint64_t,std::vector<HE>> ed;std::vector<vec3> fn(m.F.size());
    for(size_t i=0;i<m.F.size();i++){auto&f=m.F[i];vec3 k=cross(m.P[f[1]]-m.P[f[0]],m.P[f[2]]-m.P[f[0]]);vec3 ns=m.N[f[0]]+m.N[f[1]]+m.N[f[2]];fn[i]=length2(k)>1e-20f?normalize(k):vec3(0);if(dot(fn[i],ns)<0)fn[i]=-fn[i];if(length2(k)<=1e-20f)continue;for(int q=0;q<3;q++){uint32_t a=w[f[q]],b=w[f[(q+1)%3]];if(a==b)continue;if(a>b)std::swap(a,b);ed[(uint64_t)a<<32|b].push_back({(int)i,q});}}
    kv[pi].assign(m.P.size(),0);std::vector<float> kn(m.P.size(),0);
    for(auto&e:ed){if(e.second.size()!=2)continue;auto A=e.second[0],B=e.second[1];vec3 n1=fn[A.f],n2=fn[B.f];float c=clampf(dot(n1,n2),-1,1);if(c>.9995f)continue;float th=std::acos(c)*180/PI;auto&fa=m.F[A.f];vec3 a=m.P[fa[A.k]],b=m.P[fa[(A.k+1)%3]],oa=m.P[fa[(A.k+2)%3]];auto&fb=m.F[B.f];vec3 ob=m.P[fb[(B.k+2)%3]];/* 相手の頂点が面1より下なら凸 */bool convex=dot(ob-a,n1)<0;
      // 陰影法線がつながっている丸みは、線ではなく曲率として扱う
      auto sn=[&](std::array<uint32_t,3>&f,int k){return m.N[f[k]];};bool smoothE=false;{uint32_t wa=w[fa[A.k]];int kb=w[fb[B.k]]==wa?B.k:(B.k+1)%3;smoothE=dot(sn(const_cast<std::array<uint32_t,3>&>(fa),A.k),sn(const_cast<std::array<uint32_t,3>&>(fb),kb))>.97f;}
      if(smoothE){float wd=.5f*(segd(oa,a,b)+segd(ob,a,b));float k=(convex?1:-1)*th*PI/180/std::max(1e-4f,wd);for(uint32_t q:{w[fa[A.k]],w[fa[(A.k+1)%3]]}){if(std::fabs(k)>std::fabs(kv[pi][q]))kv[pi][q]=k;}continue;}
      float s=smooth(14,42,th);if(s<=0)continue;/* 長い稜線は刻み、他の部品の中に埋もれた区間を除く */float L=length(b-a);int n=std::max(1,(int)std::ceil(L/(.10f*p.sc+.02f)));for(int i=0;i<n;i++){Edge q;q.a=mix(a,b,i/(float)n);q.b=mix(a,b,(i+1)/(float)n);q.n1=n1;q.n2=n2;q.s=s;vec3 mo=normalize(n1+n2);vec3 pw=p.X.pt((q.a+q.b)*.5f),dw=normalize(p.X.nrm(mo));if(convex){RTCRayHit r;pw+=dw*.0015f;r.ray={pw.x,pw.y,pw.z,0,dw.x,dw.y,dw.z,0,3.f,~0u,0,0};r.hit.geomID=RTC_INVALID_GEOMETRY_ID;r.hit.instID[0]=RTC_INVALID_GEOMETRY_ID;rtcIntersect1(sc,&r);if(r.hit.geomID!=RTC_INVALID_GEOMETRY_ID&&r.hit.geomID<K.P.size()&&r.ray.tfar<.4f){/* 内側から当たる＝埋もれている（向きは陰影法線で判定） */auto&o=K.P[r.hit.geomID];auto&f=o.geo->mesh.F[r.hit.primID];vec3 no=normalize(o.X.nrm(o.geo->mesh.N[f[0]]));if(dot(no,dw)>.05f)continue;}cv[pi].e.push_back(q);}else cc[pi].e.push_back(q);}}
    for(size_t i=0;i<m.P.size();i++)kv[pi][i]=kv[pi][w[i]];cv[pi].build(.075f*p.sc+.01f);cc[pi].build(.075f*p.sc+.01f);});
  {size_t a=0,b=0;for(auto&e:cv)a+=e.e.size();for(auto&e:cc)b+=e.e.size();printf("convex edge pieces %zu  concave %zu\n",a,b);}
  int gn=K.G.size();std::vector<std::vector<Emitter>> em(gn);for(auto&e:K.E)em[e.group].push_back(e);
  auto t0=std::chrono::steady_clock::now();
  for(auto&t:K.T){int res=t.res;pfor(res,[&](size_t y){for(int x=0;x<res;x++){size_t k=y*res+x;int c=t.owner[k];if(c<0)continue;auto&ch=t.charts[c];auto&p=K.P[ch.piece];auto&m=p.geo->mesh;auto&f=m.F[t.tri[k]];float u=t.bc[k].x,v=t.bc[k].y,w=1-u-v;vec3 po=m.P[f[0]]*w+m.P[f[1]]*u+m.P[f[2]]*v;float cu=clampf(u,0,1),cvv=clampf(v,0,1-cu);vec3 no=normalize(m.N[f[0]]*(1-cu-cvv)+m.N[f[1]]*cu+m.N[f[2]]*cvv);
      float R=.075f*p.sc+.01f;t.edge[k]=t.cave[k]=1e3f;vec3 tu=normalize(p.tu[t.tri[k]]-no*dot(p.tu[t.tri[k]],no)),tb=cross(no,tu);
      if(auto*l=cv[ch.piece].at(po)){float best=1e3f;vec2 bd(0,0);float rho=.0075f*p.sc+.0012f;for(int i:*l){auto&e=cv[ch.piece].e[i];float d=segd(po,e.a,e.b);float ds=d/std::max(.25f,e.s);if(ds<best)best=ds;if(d<rho){vec3 on=dot(e.n1,no)<dot(e.n2,no)?e.n1:e.n2;float wd=.5f*(1-d/rho)*e.s;vec2 q(dot(on,tu),dot(on,tb));float nz=std::max(.15f,1-wd+wd*dot(on,no));q=q*(wd/nz);if(length(q)>length(bd))bd=q;}}t.edge[k]=best;t.bend[k]=bd;}
      if(auto*l=cc[ch.piece].at(po)){float best=1e3f;for(int i:*l){auto&e=cc[ch.piece].e[i];best=std::min(best,segd(po,e.a,e.b)/std::max(.25f,e.s));}t.cave[k]=best;}
      t.curv[k]=kv[ch.piece][f[0]]*(1-cu-cvv)+kv[ch.piece][f[1]]*cu+kv[ch.piece][f[2]]*cvv;
      vec3 pw=p.X.pt(po),nw=normalize(p.X.nrm(no));Frame fr(nw);Rng rg(((uint64_t)hashc(x,y)<<20)^k);vec3 o=pw+nw*.0012f;unsigned self=(1u<<p.group)|(p.group==0?0u:0u);auto ray=[&](vec3 d,float tm,unsigned mask){RTCRayHit r;r.ray={o.x,o.y,o.z,0,d.x,d.y,d.z,0,tm,mask,0,0};r.hit.geomID=RTC_INVALID_GEOMETRY_ID;r.hit.instID[0]=RTC_INVALID_GEOMETRY_ID;rtcIntersect1(sc,&r);return r.hit.geomID==RTC_INVALID_GEOMETRY_ID?tm:r.ray.tfar;};
      const int NR=20;float rs=.085f*p.sc+.006f,rl=.75f*p.sc+.05f,as=0,al=0;float ju=rg.f(),jv=rg.f();for(int i=0;i<NR;i++){vec2 s(fract((i+ju)/NR),fract(i*.61803f+jv));vec3 d=fr.toWorld(cosHemi(s));float h=ray(d,rl,self);al+=h/rl;as+=std::min(1.f,h/rs);}t.aoS[k]=as/NR;t.aoL[k]=al/NR;
      if(nw.y>-.15f){float a=0,wt=0;for(int i=0;i<12;i++){float ct=1-.62f*fract((i+jv)/12),st=std::sqrt(1-ct*ct),ph=2*PI*fract(i*.61803f+ju);vec3 d(st*std::cos(ph),ct,st*std::sin(ph));if(dot(d,nw)<.03f){wt+=ct*.5f;continue;}float h=ray(d,14.f,~0u);a+=ct*sat(h/14.f);wt+=ct;}t.up[k]=a/std::max(.01f,wt);}
      if(std::fabs(nw.y)<.85f&&em[p.group].size()){vec3 g(0,-1,0);vec3 dn=normalize(g-nw*dot(g,nw)),sd=cross(nw,dn);float b=0;float bs=0;for(auto&e:em[p.group]){vec3 q=pw-e.p;float al2=dot(q,dn);if(al2<e.r*.3f||al2>1.6f*p.sc+.25f)continue;if(std::fabs(dot(q,nw))>e.r*2.2f+.02f)continue;float la=dot(q,sd);float wd=e.r*(1.15f);if(std::fabs(la)>wd*1.3f)continue;float len=(.35f+1.1f*e.seed)*p.sc+.05f;float s=sat(1-al2/len)*smooth(wd*1.3f,wd*.35f,std::fabs(la));if(s>b){b=s;bs=e.seed+.5f*la/wd;}}t.drip[k]=b;t.dripS[k]=bs;}
    }});
    // 少ない本数の粒を、同じ図版の中だけでならす
    for(auto*v:{&t.aoS,&t.aoL,&t.up}){for(int pass=0;pass<2;pass++){std::vector<float> o(*v);pfor(res,[&](size_t y){for(int x=0;x<res;x++){size_t k=y*res+x;if(t.owner[k]<0)continue;float s=0,n=0;for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){int X=x+i,Y=(int)y+j;if(X<0||Y<0||X>=res||Y>=res)continue;size_t q=(size_t)Y*res+X;if(t.owner[q]!=t.owner[k])continue;float w=1.f/(1+i*i+j*j);s+=(*v)[q]*w;n+=w;}o[k]=s/n;}});v->swap(o);}}
    printf("masks %s %.1fs\n",t.name.c_str(),std::chrono::duration<double>(std::chrono::steady_clock::now()-t0).count());fflush(stdout);}
  rtcReleaseScene(sc);rtcReleaseDevice(dev);
  if(FILE*f=fopen(fn.c_str(),"wb")){for(auto&t:K.T){int n=t.charts.size();fwrite(&n,4,1,f);size_t N=t.owner.size();for(auto*v:{&t.aoS,&t.aoL,&t.up,&t.edge,&t.cave,&t.drip,&t.dripS,&t.curv})fwrite(v->data(),4,N,f);fwrite(t.bend.data(),8,N,f);}fclose(f);}}
