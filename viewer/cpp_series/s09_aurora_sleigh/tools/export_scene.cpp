// 元の main.cpp の場面構築をそのまま使い、renderScene を差し替える書き出し器。
// 光(月・ランタン・オーロラの空)を頂点／テクスチャに焼き、元の現像(post.cpp の階調)を掛けた表示色を書き出す。
#include "post.cpp"
#include "world.h"
#include "bsdf.h"
#include <cstdio>
#include <algorithm>

static FILE*F;
static void u32(uint32_t v){fwrite(&v,4,1,F);} static void str(const std::string&s){u32(s.size());fwrite(s.data(),1,s.size(),F);}
template<class T> static void vec(const std::vector<T>&v){u32(v.size());if(v.size())fwrite(v.data(),sizeof(T),v.size(),F);}

// ---------- 現像 (post.cpp と同じ階調。画素ごとの誤差拡散と bloom は除く) ----------
static uint32_t tone(vec3 c,float alpha){
  vec3 r=agx(c*1.0f);vec3 lab=lin2oklab(r);float L=lab.x,C=std::sqrt(lab.y*lab.y+lab.z*lab.z),H=std::atan2(lab.z,lab.y);
  {const float K=1.7f,P=.58f;L=sat(L);if(L>P)L=P+(1-P)*std::min(1.f,(1-std::exp(-K*(L-P)/(1-P)))/(1-std::exp(-K*.95f)));}
  L=sat(L-.30f*std::sin(2*PI*sat(L))/(2*PI));L=.115f+.868f*L;float sh=1-smooth(.12f,.42f,L);
  vec2 tint(std::cos(285*PI/180),std::sin(285*PI/180)),cool(std::cos(225*PI/180),std::sin(225*PI/180));vec2 ab(C*std::cos(H),C*std::sin(H));ab=ab+tint*(.022f*sh);float c1=length(ab),mn=.0075f;
  if(c1<mn){vec2 d=c1>1e-4f?ab*(1/c1):cool;d=d*.4f+cool*.6f;ab=d*(mn/std::max(length(d),1e-3f));}
  vec3 q=oklab2lin({L,ab.x,ab.y});float k=1;for(int t=0;t<20&&(maxc(q)>1||minc(q)<0);t++){k*=.93f;q=oklab2lin({L,ab.x*k,ab.y*k});}
  uint32_t o=0;for(int i=0;i<3;i++)o|=uint32_t(clampf(lin2srgb(q[i])*255+.5f,3,253))<<(8*i);return o|(uint32_t(sat(alpha)*255+.5f)<<24);}

// ---------- 光 ----------
static Scene*gS;static RTCDevice gDev;static RTCScene gOcc;
static bool occluded(vec3 p,vec3 d,float dist){RTCRay r;r.org_x=p.x;r.org_y=p.y;r.org_z=p.z;r.dir_x=d.x;r.dir_y=d.y;r.dir_z=d.z;r.tnear=.0015f;r.tfar=dist;r.time=0;r.mask=0xffffffff;r.flags=0;rtcOccluded1(gOcc,&r);return r.tfar<0;}
static constexpr int EW=360,EH=180;static std::vector<vec3> gEnv;
static vec3 envL(vec3 d){float mirror=1;if(d.y<0){d.y=-d.y;mirror=.5f;}float u=std::atan2(d.z,d.x)/(2*PI);if(u<0)u+=1;float v=std::acos(clampf(d.y,-1,1))*INVPI;return gEnv[std::min(EH-1,int(v*EH))*EW+std::min(EW-1,int(u*EW))]*mirror;}
struct Light{vec3 moon{0},lamp{0},amb{0};vec3 lm,ll;float cm=0,cl=0;};
static Light lightAt(vec3 p,vec3 n,uint32_t seed,int rays,float wrap,bool shadows=true){
  Light o;Scene&S=*gS;Rng r(seed*2654435761u+17);p+=n*.001f;
  // 月とランタンは面積を持つので、影の光線を少しずらして数本飛ばし、影の縁をぼかす
  const int NS=shadows?9:1;float far=length2(p)>1e4f?3000.f:60.f;
  o.lm=S.sun.dir;float cm=sat((dot(n,o.lm)+wrap)/(1+wrap));if(cm>0){float v=1;if(shadows){int k=0;for(int i=0;i<NS;i++){vec3 d=normalize(o.lm+uniSphere({r.f(),r.f()})*.07f);if(!occluded(p,d,far))k++;}v=float(k)/NS;}o.moon=S.sun.E*v;o.cm=cm;}
  if(!S.pts.empty()){vec3 w=S.pts[0].p-p;float d=std::max(.12f,length(w));o.ll=normalize(w);float cl=sat((dot(n,o.ll)+wrap)/(1+wrap));if(cl>0){float v=1;if(shadows){int k=0;for(int i=0;i<NS;i++){vec3 q=w+uniSphere({r.f(),r.f()})*.06f;float dq=length(q);if(!occluded(p,q/dq,std::max(0.f,dq-.05f)))k++;}v=float(k)/NS;}o.lamp=S.pts[0].I*(v/(d*d));o.cl=cl;}}
  Frame f(n);vec3 a(0);for(int i=0;i<rays;i++){vec3 h=cosHemi({(i+r.f())/rays,r.f()});vec3 d=f.toWorld(h);if(shadows&&occluded(p,d,8))a+=vec3(.012f,.010f,.016f);else a+=envL(d);}
  o.amb=a*(1.f/std::max(1,rays));return o;}
static vec3 shade(const Surf&s,const Light&l,vec3 n,vec3 v){
  vec3 base=s.base*(1-s.metal);
  vec3 E=(l.moon*l.cm+l.lamp*l.cl)*INVPI+l.amb;
  vec3 c=base*E+s.emit;
  if(maxc(s.sheen)>0){float g=1-std::fabs(dot(n,v));c+=s.sheen*E*(.12f+.55f*g*g);}
  c+=s.trans*l.amb*.35f;
  float a=std::max(.06f,s.rough*s.rough);
  vec3 F0=mix(vec3(.04f*s.spec),s.base,s.metal);
  auto lobe=[&](vec3 wi,vec3 Li){vec3 h=normalize(wi+v);float nh=sat(dot(n,h)),d=nh*nh*(a*a-1)+1;return Li*std::min(30.f,a*a/(PI*d*d))*.22f;};
  vec3 sp(0);if(l.cm>0)sp+=lobe(l.lm,l.moon)*l.cm;if(l.cl>0)sp+=lobe(l.ll,l.lamp)*l.cl;
  vec3 R=reflect(-v,n);vec3 env=mix(envL(R),l.amb,sat(s.rough));
  float fr=std::pow(1-sat(dot(n,v)),5.f)*(1-s.rough);
  c+=F0*(sp+env*(.35f+.65f*s.metal))+env*(fr*.5f*s.spec+s.coat*.04f);
  return c;}
static const vec3 CAM(5.35f,.90f,5.15f),MID(.0f,1.1f,.0f);
// 視点は「全景」と人物の正面寄りの中間に固定する(焼き込みなので艶は動かない)
static vec3 viewDir(vec3 p){return normalize(normalize(CAM-p)+normalize(vec3(2.4f,1.6f,2.2f)-p));}

static float wrapOf(const std::string&n){return (n=="skin"||n=="caruncle")?.35f:(n=="hide"||n=="furHide"||n=="earIn"?.3f:0.f);}
static Hit mk(vec3 p,vec3 po,vec3 n,vec3 wo,vec2 uv,vec4 A,vec4 ia){Hit h;h.p=p;h.po=po;h.ng=h.ns=h.no=n;h.wo=wo;h.uv=uv;h.A=A;h.ia=ia;h.T=vec3(0);h.pix=.0011f;h.t=2;return h;}
static Surf evalS(const Material&m,const Hit&h){Surf s;s.n=h.ns;s.T=h.T;if(m.eval)m.eval(h,s);if(m.kind==MK::HAIR){float bn=s.hairBn;float d=5.969f-.215f*bn+2.532f*bn*bn-10.73f*std::pow(bn,3.f)+5.574f*std::pow(bn,4.f)+.245f*std::pow(bn,5.f);for(int k=0;k<3;k++)s.base[k]=std::exp(-std::sqrt(std::max(0.f,s.hairSigma[k]))*d);}return s;}

// テクスチャに焼く材質(頂点では模様が潰れるもの)
static bool textured(const std::string&n,int&W,int&H){if(n=="lacquer"){W=4096;H=1024;return true;}if(n=="throwVelvet"){W=2048;H=1114;return true;}if(n=="pierced"){W=1024;H=512;return true;}if(n=="mountain"){W=4096;H=1024;return true;}return false;}

void renderScene(Scene&S,const Camera&,const RenderOpts&o){
  gS=&S;gStarSigma=.0011f;
  gEnv.resize(EW*EH);pfor(EH,[&](size_t j){for(int i=0;i<EW;i++){float th=PI*(j+.5f)/EH,ph=2*PI*(i+.5f)/EW;gEnv[j*EW+i]=S.envSmooth(vec3(std::sin(th)*std::cos(ph),std::cos(th),std::sin(th)*std::sin(ph)));}});
  // 影の形状: 静止した不透明メッシュ(ランタン周りは除く)
  gDev=rtcNewDevice(nullptr);gOcc=rtcNewScene(gDev);
  for(auto&g:S.geos){if(g->type!=0||g->mesh.F.empty())continue;const Material&m=S.mats[g->mat];if(m.kind==MK::DIELECTRIC||m.thin||m.name=="flame"||m.name=="wax"||m.name=="deep"||m.name=="conjunctiva")continue;
    Mesh&M=g->mesh;auto e=rtcNewGeometry(gDev,RTC_GEOMETRY_TYPE_TRIANGLE);float*vb=(float*)rtcSetNewGeometryBuffer(e,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,12,M.P.size());memcpy(vb,M.P.data(),M.P.size()*12);uint32_t*ib=(uint32_t*)rtcSetNewGeometryBuffer(e,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,12,M.F.size());memcpy(ib,M.F.data(),M.F.size()*12);rtcCommitGeometry(e);rtcAttachGeometry(gOcc,e);rtcReleaseGeometry(e);}
  rtcCommitScene(gOcc);
  F=fopen((o.out+".scene").c_str(),"wb");
  // 空(全天の表示色)
  {const int W=3072,H=1536;std::vector<uint8_t> img((size_t)W*H*3);pfor(H,[&](size_t y){for(int x=0;x<W;x++){float th=PI*(y+.5f)/H,ph=2*PI*(x+.5f)/W;vec3 d(std::sin(th)*std::cos(ph),std::cos(th),std::sin(th)*std::sin(ph));uint32_t c=tone(S.env(d),1);for(int k=0;k<3;k++)img[(y*W+x)*3+k]=(c>>(8*k))&255;}},4);
    FILE*t=fopen((o.out+".sky.ppm").c_str(),"wb");fprintf(t,"P6 %d %d 255\n",W,H);fwrite(img.data(),1,img.size(),t);fclose(t);}
  // 氷面: 雪の吹き寄せは格子より細かいので 80 m 四方の画像にする (RGB=雪の色, A=雪の覆い)
  for(auto&m:S.mats)if(m.name=="blackIce"){const int N=2048;std::vector<uint32_t> img((size_t)N*N);
    pfor(N,[&](size_t y){for(int x=0;x<N;x++){vec3 p(((x+.5f)/N-.5f)*80,0,((y+.5f)/N-.5f)*80);Hit h=mk(p,p,vec3(0,1,0),vec3(0,1,0),vec2(),vec4(),vec4());h.pix=.006f;Surf s=evalS(m,h);Light l=lightAt(p,vec3(0,1,0),y*N+x,8,0,true);vec3 c=s.base*((l.moon*l.cm+l.lamp*l.cl)*INVPI+l.amb);img[y*N+x]=tone(c,s.frost);}},4);
    FILE*t=fopen((o.out+".ice.rgba").c_str(),"wb");int W=N;fwrite(&W,4,1,t);fwrite(&W,4,1,t);fwrite(img.data(),4,img.size(),t);fclose(t);}
  // 物体: 目のように少数しか置かないものは実体化する
  struct Item{std::shared_ptr<Geo> g;int obj;const Instance*I;};std::vector<Item> items;
  std::vector<int> count(S.objs.size(),0);for(auto&I:S.insts)count[I.obj]++;
  for(auto&g:S.geos)items.push_back({g,-1,nullptr});
  std::vector<char> done(S.objs.size(),0);
  for(auto&I:S.insts){if(count[I.obj]<=2){for(auto&g:S.objs[I.obj].g)items.push_back({g,-1,&I});}
    else if(!done[I.obj]){done[I.obj]=1;for(auto&g:S.objs[I.obj].g)items.push_back({g,I.obj,&I});}}
  u32(items.size());uint32_t gi=0;
  for(auto&it:items){Geo&g=*it.g;const Material&m=S.mats[g.mat];const Instance*I=it.I;vec4 ia=I?I->a:vec4();gi++;
    u32(g.type);str(m.name);u32((int)m.kind);u32(m.thin);u32(it.obj+1);
    bool shared=it.obj>=0; // インスタンス元は局所座標のまま、基準の明るさで色を付ける
    auto wp=[&](vec3 p){return I?I->x.pt(p):p;};auto wn=[&](vec3 n){return I?normalize(I->x.nrm(n)):n;};
    printf("item %u %s type %d\n",gi,m.name.c_str(),g.type);fflush(stdout);
    if(g.type==0){Mesh&M=g.mesh;if(M.N.size()!=M.P.size())M.normals();
      std::vector<std::pair<uint32_t,int>> at(M.P.size(),{0,-1});for(size_t f=0;f<M.F.size();f++)for(int k=0;k<3;k++)at[M.F[f][k]]={(uint32_t)f,k};
      std::vector<uint32_t> C(M.P.size(),0xff808080u);
      int rays=M.P.size()>400000?20:48;
      int W=0,H=0;bool tex=textured(m.name,W,H);
      if(m.name=="mountain"){M.UV.resize(M.P.size());for(size_t v=0;v<M.P.size();v++){vec3 q=M.P[v];float a=std::atan2(q.z,q.x)/(2*PI);M.UV[v]={a-std::floor(a),sat((std::log(std::max(260.f,std::sqrt(q.x*q.x+q.z*q.z)))-std::log(260.f))/(std::log(5700.f)-std::log(260.f)))};}}
      if(!tex)pfor(M.P.size(),[&](size_t v){if(at[v].second<0)return;vec3 po=M.P[v],p=wp(po),n=wn(M.N[v]);vec3 vd=viewDir(p);if(!M.N.empty()&&dot(n,vd)<0&&(m.name=="velvet"||m.name=="tulle"||m.name=="lace"||m.name=="satin"||m.name=="furHide"||m.name=="lining"))n=-n;
        Hit h=mk(p,po,n,vd,M.UV.size()>v?M.UV[v]:vec2(),M.A.size()>v?M.A[v]:vec4(),ia);h.prim=at[v].first;h.bary=vec3(at[v].second==0,at[v].second==1,at[v].second==2);h.u=h.bary.y;h.v=h.bary.z;Surf s=evalS(m,h);
        Light l=lightAt(shared?p+vec3(0,0,-60):p,n,v+gi*7919,shared?16:rays,wrapOf(m.name),!shared&&m.name!="pierced"&&m.name!="flame"&&m.name!="wax");vec3 c=shade(s,l,s.sss?n:(dot(s.n,n)>.3f?s.n:n),vd);
        if(m.name=="hide")c=c*.55f;
        C[v]=tone(c,s.alpha);},128);
      std::vector<vec2> uv=M.UV;uv.resize(M.P.size());std::vector<vec3> P=M.P,N=M.N;if(!shared&&I){for(auto&p:P)p=wp(p);for(auto&n:N)n=wn(n);}
      std::vector<std::array<uint32_t,3>> Fc=M.F;
      u32(tex);
      if(tex){ // UV 空間に三角形を描いて焼く
        std::vector<uint8_t> img((size_t)W*H*4,0);std::vector<char> hit((size_t)W*H,0);
        float umin=1e9f,umax=-1e9f;for(auto&u:uv){umin=std::min(umin,u.x);umax=std::max(umax,u.x);}
        int parts=1;if(m.name=="pierced"){float pm=0;for(auto&a:M.A)pm=std::max(pm,a.x);parts=int(pm+.5f)+1;}
        // 継ぎ目をまたぐ三角形のために頂点を複製してから描く
        std::vector<vec2> nuv;std::vector<uint32_t> src(P.size());for(size_t v=0;v<P.size();v++)src[v]=v;nuv=uv;
        for(auto&f:Fc){float mx=std::max({uv[f[0]].x,uv[f[1]].x,uv[f[2]].x});for(int k=0;k<3;k++)if((m.name=="lacquer"||m.name=="mountain")&&mx-uv[f[k]].x>.5f){uint32_t v=f[k];src.push_back(v);nuv.push_back({uv[v].x+1,uv[v].y});f[k]=src.size()-1;}}
        auto atlas=[&](uint32_t v){uint32_t s=src[v];float part=parts>1?std::floor(M.A[s].x+.5f):0;return vec2(nuv[v].x,(clampf(nuv[v].y,0,1)*(1-4.f/H)+2.f/H+part)/parts);};
        pfor(Fc.size(),[&](size_t fi){auto&f=Fc[fi];vec2 t[3];for(int k=0;k<3;k++){vec2 a=atlas(f[k]);t[k]={a.x*W,a.y*H};}
          float d=(t[1].x-t[0].x)*(t[2].y-t[0].y)-(t[2].x-t[0].x)*(t[1].y-t[0].y);if(std::fabs(d)<1e-9f)return;
          int x0=std::floor(std::min({t[0].x,t[1].x,t[2].x}))-1,x1=std::ceil(std::max({t[0].x,t[1].x,t[2].x}))+1,y0=std::floor(std::min({t[0].y,t[1].y,t[2].y}))-1,y1=std::ceil(std::max({t[0].y,t[1].y,t[2].y}))+1;
          for(int y=std::max(0,y0);y<std::min(H,y1);y++)for(int x=x0;x<x1;x++){float px=x+.5f-t[0].x,py=y+.5f-t[0].y;float b1=(px*(t[2].y-t[0].y)-(t[2].x-t[0].x)*py)/d,b2=((t[1].x-t[0].x)*py-px*(t[1].y-t[0].y))/d,b0=1-b1-b2;
            float e=std::min({b0,b1,b2});if(e<-.25f)continue;int xx=((x%W)+W)%W;size_t i=(size_t)y*W+xx;if(e<0&&hit[i])continue;hit[i]=1;
            uint32_t v0=src[f[0]],v1=src[f[1]],v2=src[f[2]];vec3 po=M.P[v0]*b0+M.P[v1]*b1+M.P[v2]*b2,n=normalize(M.N[v0]*b0+M.N[v1]*b1+M.N[v2]*b2);
            vec4 A;if(M.A.size()){vec4 a=M.A[v0],b=M.A[v1],c=M.A[v2];A=vec4(a.x*b0+b.x*b1+c.x*b2,a.y*b0+b.y*b1+c.y*b2,a.z*b0+b.z*b1+c.z*b2,a.w*b0+b.w*b1+c.w*b2);}
            vec2 u{nuv[f[0]].x*b0+nuv[f[1]].x*b1+nuv[f[2]].x*b2,uv[v0].y*b0+uv[v1].y*b1+uv[v2].y*b2};u.x-=std::floor(u.x);
            vec3 vd=viewDir(po);Hit h=mk(po,po,n,vd,u,A,vec4());h.prim=fi;bool mt=m.name=="mountain";if(mt)h.pix=2.5f;Surf s=evalS(m,h);if(m.name=="lacquer"){s.base*=1.9f;s.coat*=3;}Light l=lightAt(po,n,(uint32_t)i,6,0,m.name!="pierced");vec3 cc=shade(s,l,dot(s.n,n)>.3f?s.n:n,vd);
            if(m.name=="lacquer")cc+=s.base*.22f;
            if(mt){float dist=length(po-CAM);vec3 hz=envL(normalize(vec3(po.x,.03f*dist,po.z)))*.22f+vec3(.004f,.012f,.022f);cc=mix(cc*.95f,hz,1-std::exp(-std::max(0.f,dist-150)/2600));}
            uint32_t c=tone(cc,s.alpha);memcpy(&img[i*4],&c,4);}},16);
        std::string tn=o.out+"."+m.name+"_"+std::to_string(gi-1)+".rgba";FILE*t=fopen(tn.c_str(),"wb");fwrite(&W,4,1,t);fwrite(&H,4,1,t);fwrite(img.data(),1,img.size(),t);fclose(t);
        std::vector<vec3> P2,N2;std::vector<vec2> u2;for(size_t v=0;v<src.size();v++){P2.push_back(P[src[v]]);N2.push_back(N[src[v]]);u2.push_back(atlas(v));}
        std::vector<uint32_t> C2(src.size(),0xffffffffu);P.swap(P2);N.swap(N2);uv.swap(u2);C.swap(C2);}
      vec(P);vec(N);vec(uv);vec(Fc);vec(C);}
    else if(g.type==1){Curves&c=g.cur;std::vector<uint32_t> col(c.I.size());
      pfor(c.I.size(),[&](size_t i){vec3 po=c.P[c.I[i]+1].xyz(),p=wp(po),q=wp(c.P[c.I[i]+2].xyz());vec3 T=normalize(q-p);vec3 vd=viewDir(p);vec3 n=vd-T*dot(vd,T);n=length2(n)>1e-8f?normalize(n):vd;
        Hit h=mk(p,po,n,vd,vec2(mix(c.A[i].x,c.A[i].y,.5f),.5f),c.A[i],ia);h.curve=true;h.T=T;h.prim=i;Surf s=evalS(m,h);
        // 毛: 接線に対する拡散と二本の艶 (Kajiya-Kay)。影は月とランタンのみ
        Light l=lightAt(p,n,i,0,1.f,false);vec3 E(0),sp(0);auto one=[&](vec3 L,vec3 Li,int k){if(m.name!="furTrim"&&m.name!="fur"&&occluded(p+L*.004f,L,k?std::max(0.f,length(gS->pts[0].p-p)-.03f):40))Li=Li*.22f;float tl=dot(T,L),tv=dot(T,vd),sl=std::sqrt(std::max(0.f,1-tl*tl)),sv=std::sqrt(std::max(0.f,1-tv*tv));E+=Li*(sl*INVPI*.75f);sp+=Li*(std::pow(sat(sl*sv-tl*tv),40.f)*.12f);};
        one(S.sun.dir,S.sun.E,0);if(!S.pts.empty()){vec3 w=S.pts[0].p-p;float d=std::max(.12f,length(w));one(normalize(w),S.pts[0].I*(1.f/(d*d)),1);}
        vec3 amb=(envL(n)+envL(vec3(0,1,0))+envL(n+vec3(0,1,0)))*(1.f/3);E+=amb*.8f;
        vec3 cc=s.base*E+(s.base*.7f+vec3(.02f))*sp;if(m.name=="hair")cc=cc*vec3(.50f,.56f,.66f);else if(m.name=="fur")cc=cc*.42f;else if(m.name=="furTrim")cc=cc*vec3(.82f,.80f,.80f);
        col[i]=tone(cc,1);},256);
      std::vector<vec4> P=c.P;if(!shared&&I){float sc=length(I->x.c0);for(auto&p:P)p=vec4(I->x.pt(p.xyz()),p.w*sc);}
      u32(0);vec(P);vec(c.I);vec(c.A);vec(col);}
    else {std::vector<uint32_t> col(g.sph.P.size());std::vector<vec4> P=g.sph.P;
      pfor(P.size(),[&](size_t i){vec3 p=wp(P[i].xyz());vec3 vd=viewDir(p);Hit h=mk(p,P[i].xyz(),vd,vd,vec2(),vec4(),ia);Surf s=evalS(m,h);Light l=lightAt(p+vd*P[i].w,vd,i,16,.5f,!shared);col[i]=tone(shade(s,l,vd,vd),1);},64);
      if(!shared&&I)for(auto&p:P)p=vec4(I->x.pt(p.xyz()),p.w*length(I->x.c0));
      u32(0);vec(P);vec(col);}
  }
  // インスタンス: 物体番号・行列・明るさ(空・月・灯りの照度)
  std::vector<const Instance*> in;for(auto&I:S.insts)if(count[I.obj]>2)in.push_back(&I);
  u32(in.size());std::vector<vec3> E(in.size());
  pfor(in.size(),[&](size_t i){const Instance&I=*in[i];vec3 up=I.x.c1;up=normalize(up);vec3 p=I.x.pt(vec3(0))+up*.004f;Light l=lightAt(p,up,i,24,.6f,true);E[i]=(l.moon*l.cm+l.lamp*l.cl)*INVPI+l.amb;},32);
  for(size_t i=0;i<in.size();i++){u32(in[i]->obj);fwrite(&in[i]->x,48,1,F);fwrite(&E[i],12,1,F);}
  {vec3 lp=S.pts.empty()?vec3(0):S.pts[0].p;fwrite(&lp,12,1,F);fwrite(&S.sun.dir,12,1,F);}
  fclose(F);printf("export done\n");}
void auditColorsUnused(){}
