// lite.h — 焼き込み済みのメッシュを削減して 1 ファイル版を作る
#pragma once
static void stats(const std::vector<OutMesh>&ms,vec3 head){
  std::map<std::string,std::array<size_t,3>> t;size_t tot=0;
  for(auto&o:ms){std::string n=o.name.substr(0,o.name.rfind('_'));if(n.rfind("obj",0)==0)n="inst:"+n.substr(n.find('_')+1);else if(!o.inst.empty())n="inst:"+n;
    size_t tr=o.idx.size()/3*std::max<size_t>(1,o.inst.size());t[n][0]+=tr;t[n][1]+=std::max<size_t>(1,o.inst.size());tot+=tr;
    if(o.inst.empty())for(size_t i=0;i<o.idx.size();i+=3)if(length(o.v[o.idx[i]].p-head)<.17f)t[n][2]++;}
  for(auto&[n,a]:t)printf("  %-18s %9zu tri  %6zu parts  (head %zu)\n",n.c_str(),a[0],a[1],a[2]);printf("  TOTAL %zu\n",tot);}

static const float FACE_R=.17f; // 頭の中心からこの距離内の肌は削らない

// 使っている頂点だけに詰め直す
static void compact(OutMesh&o){std::vector<int> re(o.v.size(),-1);std::vector<V> nv;for(auto&i:o.idx){if(re[i]<0){re[i]=nv.size();nv.push_back(o.v[i]);}i=re[i];}o.v.swap(nv);}

// 地色と焼き込んだ光を考慮した簡略化(頂点は元の部分集合)。届かなければ大まかな簡略化に切り替える
static std::vector<uint32_t> simp(const OutMesh&o,const std::vector<uint32_t>&in,size_t tri,unsigned opt){
  if(in.size()<=tri*3)return in;std::vector<uint32_t> out(in.size());std::vector<float> at(o.v.size()*6);
  for(size_t i=0;i<o.v.size();i++)for(int k=0;k<3;k++){at[i*6+k]=o.v[i].alb[k];at[i*6+3+k]=encL(o.v[i].L[k])*3;}
  float w[6]={.02f,.02f,.02f,.02f,.02f,.02f},err=0;
  size_t n=meshopt_simplifyWithAttributes(out.data(),in.data(),in.size(),&o.v[0].p.x,o.v.size(),sizeof(V),at.data(),6*sizeof(float),w,6,tri*3,1.f,opt,&err);
  if(n>tri*3*13/10&&!(opt&meshopt_SimplifyLockBorder)){std::vector<uint32_t> o2(in.size());
    // 目標に収まる範囲で大まかに(穴を作りにくいよう、滑らかな簡略化の結果を入力にする)
    size_t m=meshopt_simplifySloppy(o2.data(),out.data(),n,&o.v[0].p.x,o.v.size(),sizeof(V),tri*3,1.f,&err);if(m>0){o2.resize(m);return o2;}}
  out.resize(n);return out;}

// 焼き込み済みの三角柱ストランドを帯にする。keep の割合の本数を残し、そのぶん太くする
struct Strand { std::vector<vec4> P; std::vector<V> a; };
static void toStrands(const OutMesh&o,std::vector<Strand>&out,float tol){size_t i=0,ii=0;
  while(i<o.v.size()){size_t b=i,t=ii;uint32_t mx=0;while(t<o.idx.size()){uint32_t lo=std::min({o.idx[t],o.idx[t+1],o.idx[t+2]});if(t>ii&&lo>mx)break;mx=std::max({mx,o.idx[t],o.idx[t+1],o.idx[t+2]});t+=3;}
    size_t rings=(mx+1-b)/3;ii=t;i=mx+1;if(rings<2)continue;
    std::vector<vec4> P(rings);for(size_t k=0;k<rings;k++){vec3 c=(o.v[b+k*3].p+o.v[b+k*3+1].p+o.v[b+k*3+2].p)/3.f;P[k]=vec4(c,length(o.v[b+k*3].p-c));}
    std::vector<char> kp(rings,0);kp[0]=kp.back()=1;dp(P,0,(int)rings-1,tol,kp);
    Strand s;for(size_t k=0;k<rings;k++)if(kp[k]){V v=o.v[b+k*3];v.alb=(v.alb+o.v[b+k*3+1].alb+o.v[b+k*3+2].alb)/3.f;v.L=(v.L+o.v[b+k*3+1].L+o.v[b+k*3+2].L)/3.f;s.P.push_back(P[k]);s.a.push_back(v);}
    out.push_back(std::move(s));}}
static void ribbons(std::vector<OutMesh>&ms,const std::string&prefix,size_t budget,float tol,vec3 head,bool hair){
  std::vector<Strand> st;OutMesh proto;bool have=false;std::vector<OutMesh> rest;
  for(auto&o:ms){if(o.name.rfind(prefix,0)!=0){rest.push_back(std::move(o));continue;}if(!have){proto.mat=o.mat;proto.cls=o.cls;have=true;}toStrands(o,st,tol);o=OutMesh();}
  ms.swap(rest);size_t tris=0;for(auto&s:st)tris+=(s.P.size()-1)*2;float keep=std::min(1.f,float(budget)/tris);
  float wide=std::min(5.f,1.f/keep);Rng r(11);size_t n=0,part=0;OutMesh o;
  auto flush=[&]{if(o.v.empty())return;ms.push_back(std::move(o));o=OutMesh();};
  for(auto&s:st){if(r.f()>keep)continue;if(o.v.empty()){o.name=prefix+std::to_string(part++);o.mat=proto.mat;o.cls=proto.cls;o.normals=false;}n++;
    uint32_t b0=o.v.size();vec3 prev(0);
    for(size_t k=0;k<s.P.size();k++){vec3 p=s.P[k].xyz(),T=normalize(s.P[std::min(k+1,s.P.size()-1)].xyz()-s.P[k?k-1:0].xyz());
      // 帯の面は頭(または手前)の外向きにそろえて、髪の束の表面に寝かせる
      vec3 out=hair?p-vec3(head.x,std::min(head.y,std::max(p.y,head.y-.25f)),head.z):vec3(0,0,1);
      vec3 side=cross(T,out);if(length2(side)<1e-12f)side=cross(T,vec3(1,0,0));side=normalize(side);if(k&&dot(side,prev)<0)side=-side;prev=side;
      float w=s.P[k].w*wide*(k+1==s.P.size()?.4f:1.f);
      for(float g:{-1.f,1.f}){V v=s.a[k];v.p=p+side*(w*g);o.v.push_back(v);}}
    for(size_t k=0;k+1<s.P.size();k++){uint32_t a=b0+k*2;for(uint32_t x:{a,a+1,a+3,a,a+3,a+2})o.idx.push_back(x);}
    if(o.v.size()>200000)flush();}
  flush();printf("%s: strands %zu -> %zu (width x%.2f)\n",prefix.c_str(),st.size(),n,wide);}

static void makeLite(std::vector<OutMesh>&ms,Scene&S,vec3 head){
  stats(ms,head);
  ribbons(ms,"strand_hair_",560000,.0035f,head,true);
  ribbons(ms,"strand_grass_",36000,.006f,head,false);
  // 静的メッシュの予算(素材ごとの三角形数)。ここに無い素材(目・眉・まつ毛・装身具など)は削らない
  const std::map<std::string,size_t> budget={{"ice",90000},{"iceBlock",28000},{"iceSwan",60000},{"iceUnicorn",70000},{"snowWall",55000},{"snowFloor",32000},
    {"satin",75000},{"tulle",40000},{"lace",15000},{"piping",12000},{"hornIce",6000},{"crack",8000},{"water",8000}};
  auto group=[](const OutMesh&o){return o.name.substr(0,o.name.rfind('_'));};
  std::map<std::string,size_t> total;for(auto&o:ms)if(o.inst.empty())total[group(o)]+=o.idx.size()/3;
  for(auto&o:ms){if(!o.inst.empty()||o.cls==HAIRC||o.cls==SKY)continue;std::string g=group(o);std::vector<uint32_t> in(o.idx.begin(),o.idx.end());
    if(g=="skin"){std::vector<uint32_t> face,rest;for(size_t i=0;i<in.size();i+=3){bool f=false;for(int k=0;k<3;k++)f|=length(o.v[in[i+k]].p-head)<FACE_R;auto&d=f?face:rest;d.insert(d.end(),&in[i],&in[i]+3);}
      auto r=simp(o,rest,55000,meshopt_SimplifyLockBorder);printf("skin face %zu (kept), body %zu -> %zu\n",face.size()/3,rest.size()/3,r.size()/3);face.insert(face.end(),r.begin(),r.end());o.idx.assign(face.begin(),face.end());compact(o);continue;}
    auto it=budget.find(g);if(it==budget.end())continue;size_t tri=std::max<size_t>(12,size_t(double(in.size()/3)*it->second/total[g]));
    auto r=simp(o,in,tri,0);o.idx.assign(r.begin(),r.end());compact(o);}
  // 小物: 個数はそのままで原型を簡略化
  const std::map<std::string,size_t> ib={{"petal",125000},{"leaf",40000},{"stamen",32000},{"thread",100000},{"crystal",45000},{"ice",12000},{"iceMelt",10000},{"silver",12000},{"candle",2000},{"wick",800},{"water",5000}};
  auto mat=[&](const OutMesh&o){return S.mats[o.mat].name;};
  std::map<std::string,size_t> itot;for(auto&o:ms)if(!o.inst.empty())itot[mat(o)]+=o.idx.size()/3*o.inst.size();
  for(auto&o:ms){if(o.inst.empty())continue;
    if(o.name.rfind("beads_",0)==0){ // 粒: 顔まわり(首飾り・ティアラ)に近い群は 20 面、遠い群は 8 面
      size_t near=0;for(auto&x:o.inst)near+=length(x.t-head)<.35f;V base=o.v[0];Mesh ico=icosphere(0);
      if(near*2<o.inst.size()){ico=Mesh();for(vec3 p:{vec3(1,0,0),vec3(-1,0,0),vec3(0,1,0),vec3(0,-1,0),vec3(0,0,1),vec3(0,0,-1)})ico.P.push_back(p);
        for(auto f:{std::array<uint32_t,3>{0,2,4},{2,1,4},{1,3,4},{3,0,4},{2,0,5},{1,2,5},{3,1,5},{0,3,5}})ico.F.push_back(f);}
      o.v.clear();o.idx.clear();for(auto&p:ico.P){V v=base;v.p=p;v.n=normalize(p);o.v.push_back(v);}for(auto&f:ico.F)for(int k=0;k<3;k++)o.idx.push_back(f[k]);continue;}
    auto it=ib.find(mat(o));if(it==ib.end())continue;size_t cur=o.idx.size()/3,tri=std::max<size_t>(8,size_t(double(cur)*it->second/itot[mat(o)]));
    std::vector<uint32_t> in(o.idx.begin(),o.idx.end());auto r=simp(o,in,tri,0);if(r.size()>=3){o.idx.assign(r.begin(),r.end());compact(o);}}
  printf("---- after\n");stats(ms,head);}
