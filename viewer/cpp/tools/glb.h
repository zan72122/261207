// glb.h — GLB 書き出し(KHR_mesh_quantization + EXT_meshopt_compression + EXT_mesh_gpu_instancing)
#pragma once
#include <zlib.h>

struct Texture { int w=0,h=0; std::vector<uint8_t> rgba; float uPeriod=1; };

static std::vector<uint8_t> pngRGBA(const Texture&t){
  std::vector<uint8_t> raw;for(int y=0;y<t.h;y++){raw.push_back(0);raw.insert(raw.end(),&t.rgba[(size_t)y*t.w*4],&t.rgba[(size_t)y*t.w*4]+t.w*4);}
  uLongf cl=compressBound(raw.size());std::vector<uint8_t> z(cl);compress2(z.data(),&cl,raw.data(),raw.size(),9);z.resize(cl);
  std::vector<uint8_t> o={137,80,78,71,13,10,26,10};auto be=[&](uint32_t v){o.push_back(v>>24);o.push_back(v>>16);o.push_back(v>>8);o.push_back(v);};
  auto chunk=[&](const char*n,const std::vector<uint8_t>&d){be(d.size());size_t s=o.size();o.insert(o.end(),n,n+4);o.insert(o.end(),d.begin(),d.end());be(crc32(0,&o[s],o.size()-s));};
  std::vector<uint8_t> h={0,0,(uint8_t)(t.w>>8),(uint8_t)t.w,0,0,(uint8_t)(t.h>>8),(uint8_t)t.h,8,6,0,0,0};chunk("IHDR",h);chunk("IDAT",z);chunk("IEND",{});return o;}

// 放射輝度の対数符号化: v=(log2(L)+12)/18
static inline float encL(float L){return sat((std::log2(std::max(L,1e-6f))+12)/18);}

struct GlbW {
  std::vector<uint8_t> bin; size_t fallback=0; std::string views,accs; int nv=0,na=0;
  void pad(){while(bin.size()%4)bin.push_back(0);}
  static void add(std::string&s,const std::string&x){if(!s.empty())s+=",";s+=x;}
  int view(const void*d,size_t count,size_t stride,bool index,bool vertexTarget){
    pad();std::vector<uint8_t> enc;
    if(index){std::vector<uint32_t> ix((const uint32_t*)d,(const uint32_t*)d+count);uint32_t mx=0;for(auto i:ix)mx=std::max(mx,i);
      enc.resize(meshopt_encodeIndexBufferBound(count,mx+1));enc.resize(meshopt_encodeIndexBuffer(enc.data(),enc.size(),ix.data(),count));}
    else{enc.resize(meshopt_encodeVertexBufferBound(count,stride));enc.resize(meshopt_encodeVertexBuffer(enc.data(),enc.size(),d,count,stride));}
    size_t off=bin.size();bin.insert(bin.end(),enc.begin(),enc.end());
    size_t len=count*stride;while(fallback%4)fallback++;size_t fo=fallback;fallback+=len;
    char b[512];snprintf(b,sizeof b,"{\"buffer\":1,\"byteOffset\":%zu,\"byteLength\":%zu%s%s,\"extensions\":{\"EXT_meshopt_compression\":{\"buffer\":0,\"byteOffset\":%zu,\"byteLength\":%zu,\"byteStride\":%zu,\"count\":%zu,\"mode\":\"%s\"}}}",
      fo,len,(!index&&vertexTarget)?(",\"byteStride\":"+std::to_string(stride)).c_str():"",index?",\"target\":34963":(vertexTarget?",\"target\":34962":""),off,enc.size(),stride,count,index?"TRIANGLES":"ATTRIBUTES");
    add(views,b);return nv++;}
  int plainView(const void*d,size_t len){pad();size_t off=bin.size();bin.insert(bin.end(),(const uint8_t*)d,(const uint8_t*)d+len);char b[128];snprintf(b,sizeof b,"{\"buffer\":0,\"byteOffset\":%zu,\"byteLength\":%zu}",off,len);add(views,b);return nv++;}
  int acc(int view,int ctype,size_t count,const char*type,bool norm,const std::string&extra=""){char b[256];snprintf(b,sizeof b,"{\"bufferView\":%d,\"componentType\":%d,\"count\":%zu,\"type\":\"%s\"%s",view,ctype,count,type,norm?",\"normalized\":true":"");add(accs,std::string(b)+extra+"}");return na++;}
};

static std::string f3(vec3 v){char b[96];snprintf(b,sizeof b,"[%.7g,%.7g,%.7g]",v.x,v.y,v.z);return b;}
static void quatOf(vec3 x,vec3 y,vec3 z,float*q){ // columns of a rotation matrix
  float m00=x.x,m10=x.y,m20=x.z,m01=y.x,m11=y.y,m21=y.z,m02=z.x,m12=z.y,m22=z.z,tr=m00+m11+m22;
  if(tr>0){float s=std::sqrt(tr+1)*2;q[3]=s/4;q[0]=(m21-m12)/s;q[1]=(m02-m20)/s;q[2]=(m10-m01)/s;}
  else if(m00>m11&&m00>m22){float s=std::sqrt(1+m00-m11-m22)*2;q[3]=(m21-m12)/s;q[0]=s/4;q[1]=(m01+m10)/s;q[2]=(m02+m20)/s;}
  else if(m11>m22){float s=std::sqrt(1+m11-m00-m22)*2;q[3]=(m02-m20)/s;q[0]=(m01+m10)/s;q[1]=s/4;q[2]=(m12+m21)/s;}
  else{float s=std::sqrt(1+m22-m00-m11)*2;q[3]=(m10-m01)/s;q[0]=(m02+m20)/s;q[1]=(m12+m21)/s;q[2]=s/4;}}

static void writeGlb(const std::string&fn,std::vector<OutMesh>&ms,Scene&S,const Texture&lace,const std::string&cams){
  meshopt_encodeVertexVersion(0);meshopt_encodeIndexVersion(1);GlbW W;
  std::string meshes,nodes,mats,sceneNodes;std::map<std::string,int> matIdx;int nm=0,nn=0,nmat=0;
  int laceImg=-1;if(lace.w){auto png=pngRGBA(lace);laceImg=W.plainView(png.data(),png.size());}
  static const char*CN[]={"opaque","ice","clear","cornea","water","tulle","lace","crack","hair","sky"};
  auto material=[&](const OutMesh&o)->int{
    std::string name=o.mat>=0?S.mats[o.mat].name:"sky";std::string key=name+CN[o.cls]+(o.doubleSided?"d":"s");auto it=matIdx.find(key);if(it!=matIdx.end())return it->second;
    float rough=.6f,metal=0;if(name=="gold"){rough=.22f;metal=1;}else if(name=="silver"){rough=.18f;metal=1;}else if(o.cls==ICE)rough=.08f;else if(o.cls==CLEAR||o.cls==CORNEA||o.cls==WATER)rough=0;else if(name=="pearl")rough=.22f;else if(name=="satin"||name=="bodiceSatin")rough=.36f;else if(name=="skin")rough=.4f;
    float ior=1.31f;if(o.mat>=0&&S.mats[o.mat].medium>=0)ior=S.media[S.mats[o.mat].medium].ior;
    std::string j="{\"name\":\""+name+"\",\"pbrMetallicRoughness\":{\"baseColorFactor\":[1,1,1,1],\"metallicFactor\":"+std::to_string(metal)+",\"roughnessFactor\":"+std::to_string(rough)+(o.cls==LACE&&laceImg>=0?",\"baseColorTexture\":{\"index\":0}":"")+"}";
    if(o.doubleSided)j+=",\"doubleSided\":true";
    if(o.cls==TULLE||o.cls==LACE||o.cls==CRACK||o.cls==CORNEA||o.cls==WATER)j+=",\"alphaMode\":\"BLEND\"";
    if(o.cls==ICE||o.cls==CLEAR){j+=",\"extensions\":{\"KHR_materials_transmission\":{\"transmissionFactor\":"+std::string(o.cls==ICE?"0.6":"0.95")+"},\"KHR_materials_ior\":{\"ior\":"+std::to_string(std::max(1.01f,ior))+"}}";}
    j+=",\"extras\":{\"cls\":\""+std::string(CN[o.cls])+"\"}}";GlbW::add(mats,j);return matIdx[key]=nmat++;};

  size_t totV=0,totT=0,totI=0;
  for(auto&o:ms){
    size_t nv=o.v.size(),ni=o.idx.size();if(!nv||!ni)continue;bool inst=!o.inst.empty();
    // 頂点キャッシュ・取得順の最適化(圧縮率と描画速度)
    std::vector<unsigned> idx(o.idx.begin(),o.idx.end());std::vector<V> v=o.v;
    if(o.cls!=HAIRC&&o.cls!=SKY){meshopt_optimizeVertexCache(idx.data(),idx.data(),ni,nv);
      std::vector<V> t(nv);nv=meshopt_optimizeVertexFetch(t.data(),idx.data(),ni,v.data(),nv,sizeof(V));t.resize(nv);v.swap(t);}
    if(o.cls==HAIRC){ // 本の順序(間引き表示用)は変えず、頂点だけ使用順に並べ替えて索引を縮める
      std::vector<V> t(nv);nv=meshopt_optimizeVertexFetch(t.data(),idx.data(),ni,v.data(),nv,sizeof(V));t.resize(nv);v.swap(t);}
    totV+=nv;totT+=ni/3*(inst?o.inst.size():1);totI+=o.inst.size();
    vec3 lo(INF),hi(-INF);for(auto&a:v){lo=vmin(lo,a.p);hi=vmax(hi,a.p);}
    std::string attr;vec3 cen=(lo+hi)*.5f;float ext=std::max(1e-6f,maxc(hi-lo)*.5f);
    if(inst){std::vector<float> P(nv*3);for(size_t i=0;i<nv;i++)for(int k=0;k<3;k++)P[i*3+k]=v[i].p[k];
      int a=W.acc(W.view(P.data(),nv,12,false,true),5126,nv,"VEC3",false,",\"min\":"+f3(lo)+",\"max\":"+f3(hi));attr="\"POSITION\":"+std::to_string(a);}
    else{std::vector<int16_t> P(nv*4,0);vec3 qlo(INF),qhi(-INF);for(size_t i=0;i<nv;i++)for(int k=0;k<3;k++){int q=(int)std::lround(clampf((v[i].p[k]-cen[k])/ext,-1,1)*32767);if(o.cls==HAIRC)q=(q/2)*2;P[i*4+k]=q;qlo[k]=std::min(qlo[k],(float)q);qhi[k]=std::max(qhi[k],(float)q);}
      int a=W.acc(W.view(P.data(),nv,8,false,true),5122,nv,"VEC3",true,",\"min\":"+f3(qlo)+",\"max\":"+f3(qhi));attr="\"POSITION\":"+std::to_string(a);}
    if(o.normals){std::vector<int8_t> N(nv*4,0);for(size_t i=0;i<nv;i++)for(int k=0;k<3;k++)N[i*4+k]=(int8_t)std::lround(clampf(v[i].n[k],-1,1)*127);
      attr+=",\"NORMAL\":"+std::to_string(W.acc(W.view(N.data(),nv,4,false,true),5120,nv,"VEC3",true));}
    {std::vector<uint8_t> C(nv*4);for(size_t i=0;i<nv;i++){for(int k=0;k<3;k++)C[i*4+k]=(uint8_t)std::lround(sat(v[i].alb[k])*255);C[i*4+3]=(uint8_t)std::lround(sat(v[i].a)*255);}
      if(o.cls==LACE)for(size_t i=0;i<nv;i++)for(int k=0;k<4;k++)C[i*4+k]=255;
      attr+=",\"COLOR_0\":"+std::to_string(W.acc(W.view(C.data(),nv,4,false,true),5121,nv,"VEC4",true));}
    if(!inst){
      if(o.cls==HAIRC){std::vector<uint8_t> L(nv*4,0);for(size_t i=0;i<nv;i++)for(int k=0;k<3;k++)L[i*4+k]=(uint8_t)std::lround(encL(v[i].L[k])*255);
        attr+=",\"_LIGHT\":"+std::to_string(W.acc(W.view(L.data(),nv,4,false,true),5121,nv,"VEC3",true));}
      else{std::vector<uint16_t> L(nv*4,0);for(size_t i=0;i<nv;i++)for(int k=0;k<3;k++)L[i*4+k]=(uint16_t)(std::lround(encL(v[i].L[k])*1023)*64); // 10bit (圧縮しやすさ優先)
        attr+=",\"_LIGHT\":"+std::to_string(W.acc(W.view(L.data(),nv,8,false,true),5123,nv,"VEC3",true));}}
    if(o.uv){std::vector<float> U(nv*2);for(size_t i=0;i<nv;i++){U[i*2]=v[i].uv.x/lace.uPeriod;U[i*2+1]=v[i].uv.y;}attr+=",\"TEXCOORD_0\":"+std::to_string(W.acc(W.view(U.data(),nv,8,false,true),5126,nv,"VEC2",false));}
    int ia=W.acc(W.view(idx.data(),ni,4,true,false),5125,ni,"SCALAR",false);
    GlbW::add(meshes,"{\"name\":\""+o.name+"\",\"primitives\":[{\"attributes\":{"+attr+"},\"indices\":"+std::to_string(ia)+",\"material\":"+std::to_string(material(o))+"}]}");
    std::string node="{\"name\":\""+o.name+"\",\"mesh\":"+std::to_string(nm++);
    if(!inst){char b[200];snprintf(b,sizeof b,",\"translation\":%s,\"scale\":[%.7g,%.7g,%.7g]",f3(cen).c_str(),ext,ext,ext);node+=b;}
    else{size_t n=o.inst.size();std::vector<float> T(n*3),Q(n*4),Sc(n*3),L[4];for(auto&l:L)l.resize(n*3);
      for(size_t j=0;j<n;j++){Xf x=o.inst[j];float sx=length(x.c0),sy=length(x.c1),sz=length(x.c2);if(dot(x.c0,cross(x.c1,x.c2))<0)sx=-sx;
        quatOf(x.c0/sx,x.c1/sy,x.c2/sz,&Q[j*4]);for(int k=0;k<3;k++){T[j*3+k]=x.t[k];for(int b=0;b<4;b++)L[b][j*3+k]=o.il[j][b][k];}Sc[j*3]=sx;Sc[j*3+1]=sy;Sc[j*3+2]=sz;}
      auto A=[&](std::vector<float>&d,int c){return std::to_string(W.acc(W.view(d.data(),n,c*4,false,false),5126,n,c==3?"VEC3":"VEC4",false));};
      std::string at="\"TRANSLATION\":"+A(T,3)+",\"ROTATION\":"+A(Q,4)+",\"SCALE\":"+A(Sc,3);for(int b=0;b<4;b++)at+=",\"_L"+std::to_string(b)+"\":"+A(L[b],3);
      node+=",\"extensions\":{\"EXT_mesh_gpu_instancing\":{\"attributes\":{"+at+"}}}";}
    GlbW::add(nodes,node+"}");GlbW::add(sceneNodes,std::to_string(nn++));}
  W.pad();
  std::string ex="\"KHR_mesh_quantization\",\"EXT_meshopt_compression\",\"EXT_mesh_gpu_instancing\"";
  std::string j="{\"asset\":{\"version\":\"2.0\",\"generator\":\"icepalace viewer/cpp/tools/export.cpp\"},\"extensionsUsed\":["+ex+",\"KHR_materials_transmission\",\"KHR_materials_ior\"],\"extensionsRequired\":["+ex+"],"
    "\"scene\":0,\"scenes\":[{\"nodes\":["+sceneNodes+"],\"extras\":{\"cameras\":"+cams+",\"lightEncoding\":\"L=exp2(v*18-12)\",\"lacePeriod\":"+std::to_string(lace.uPeriod)+"}}],"
    "\"nodes\":["+nodes+"],\"meshes\":["+meshes+"],\"materials\":["+mats+"],";
  if(laceImg>=0)j+="\"images\":[{\"bufferView\":"+std::to_string(laceImg)+",\"mimeType\":\"image/png\"}],\"samplers\":[{\"wrapS\":10497,\"wrapT\":33071}],\"textures\":[{\"source\":0,\"sampler\":0}],";
  j+="\"accessors\":["+W.accs+"],\"bufferViews\":["+W.views+"],\"buffers\":[{\"byteLength\":"+std::to_string(W.bin.size())+"},{\"byteLength\":"+std::to_string(W.fallback+4)+",\"extensions\":{\"EXT_meshopt_compression\":{\"fallback\":true}}}]}";
  while(j.size()%4)j+=' ';
  FILE*f=fopen(fn.c_str(),"wb");auto u32=[&](uint32_t v){fwrite(&v,4,1,f);};u32(0x46546C67);u32(2);u32(12+8+j.size()+8+W.bin.size());u32(j.size());u32(0x4E4F534A);fwrite(j.data(),1,j.size(),f);u32(W.bin.size());u32(0x004E4942);fwrite(W.bin.data(),1,W.bin.size(),f);fclose(f);
  printf("GLB %s: %.1f MB, meshes %d, unique verts %zu, drawn tris %zu, instances %zu\n",fn.c_str(),(12+16+j.size()+W.bin.size())/1e6,nm,totV,totT,totI);}
