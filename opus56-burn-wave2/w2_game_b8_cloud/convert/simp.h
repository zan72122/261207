#pragma once
// 原典の部材 → 見える大きさ(画素)に応じた軽い三角形へ。UV・色・法線は元の頂点から選び直す
#include "../src/kit.h"
#include "../src/render/shade.h"
#include "meshoptimizer.h"
#include <unordered_map>
struct SM{std::vector<V3> P,N,C;std::vector<V2> UV;std::vector<uint16_t> mat;std::vector<uint8_t> rnd;std::vector<uint32_t> I;
  uint32_t v(V3 p,V3 n,V3 c,V2 uv,int m,uint8_t r){P.push_back(p);N.push_back(n);C.push_back(c);UV.push_back(uv);mat.push_back((uint16_t)m);rnd.push_back(r);return(uint32_t)P.size()-1;}
  size_t tris()const{return I.size()/3;}};
struct UF{std::vector<uint32_t> p;UF(size_t n):p(n){for(size_t i=0;i<n;i++)p[i]=(uint32_t)i;}uint32_t f(uint32_t x){while(p[x]!=x){p[x]=p[p[x]];x=p[x];}return x;}void u(uint32_t a,uint32_t b){a=f(a);b=f(b);if(a!=b)p[std::max(a,b)]=std::min(a,b);}};
struct PosKey{int64_t x,y,z;bool operator==(const PosKey&o)const{return x==o.x&&y==o.y&&z==o.z;}};
struct PosHash{size_t operator()(const PosKey&k)const{uint64_t h=k.x*0x9E3779B97F4A7C15ull;h^=(h>>29)+k.y*0xBF58476D1CE4E5B9ull;h^=(h>>31)+k.z*0x94D049BB133111EBull;return h^(h>>33);}};
inline bool leafy(const Mat&m){return m.pat==Pat::Foliage||m.pat==Pat::Grass;}
inline bool rocky(const Mat&m){return m.pat==Pat::Rock||m.pat==Pat::Terrain||m.pat==Pat::Field||m.name.find("soil")!=std::string::npos;}
inline float tolK(const Mat&m){return rocky(m)?3.2f:(leafy(m)?2.0f:1.f);} // 自然物は形の誤差に気づきにくい
inline bool emissive(const Mat&m){return maxc(m.emit)>.05f;}
inline V3 bspl(const V3*p,float u){float q=1-u;return(p[0]*(q*q*q)+p[1]*(3*u*u*u-6*u*u+4)+p[2]*(-3*u*u*u+3*u*u+3*u+1)+p[3]*(u*u*u))*(1.f/6);}
inline float bspl(const float*p,float u){float q=1-u;return(p[0]*(q*q*q)+p[1]*(3*u*u*u-6*u*u+4)+p[2]*(-3*u*u*u+3*u*u+3*u+1)+p[3]*(u*u*u))*(1.f/6);}
// e: 許容誤差(局所の長さ)
inline SM simplifyMesh(const Scene&S,const Mesh&m,float e,uint32_t seed,float natK=3){SM o;
  // ---- 三角形 ----
  if(!m.T.empty()){float inv=1/std::max(e*.02f,2e-5f);std::unordered_map<PosKey,uint32_t,PosHash> wm;wm.reserve(m.P.size());std::vector<uint32_t> w(m.P.size());std::vector<V3> wp;std::vector<std::vector<uint32_t>> dummy;
    for(size_t i=0;i<m.P.size();i++){V3 p=m.P[i]*inv;PosKey k{llrintf(p.x),llrintf(p.y),llrintf(p.z)};auto it=wm.find(k);if(it==wm.end()){w[i]=(uint32_t)wp.size();wm.emplace(k,w[i]);wp.push_back(m.P[i]);}else w[i]=it->second;}
    // 溶接点 → 元の頂点の一覧
    std::vector<uint32_t> wo(wp.size()+1,0),wl(m.P.size());for(uint32_t k:w)wo[k+1]++;for(size_t i=0;i<wp.size();i++)wo[i+1]+=wo[i];{std::vector<uint32_t> at(wo.begin(),wo.end()-1);for(size_t i=0;i<w.size();i++)wl[at[w[i]]++]=(uint32_t)i;}
    std::vector<int> vmat(m.P.size(),-1);for(auto&t:m.T){vmat[t.a]=vmat[t.b]=vmat[t.c]=t.mat;}
    std::map<int,std::vector<uint32_t>> gm;for(size_t i=0;i<m.T.size();i++){auto&t=m.T[i];uint32_t a=w[t.a],b=w[t.b],c=w[t.c];if(a==b||b==c||a==c)continue;bool nat=rocky(S.mats[t.mat])||S.mats[t.mat].pat==Pat::Grass;gm[nat?-1:(int)t.mat].push_back((uint32_t)i);}
    std::vector<V3> lp;std::vector<uint32_t> l2w,mark(wp.size(),~0u);
    const float e0=e;for(auto&g:gm){const Mat&mt=S.mats[g.first<0?m.T[g.second[0]].mat:g.first];const bool nat=g.first<0;const float e=e0*(nat?natK:tolK(mt)*(leafy(mt)?std::max(1.f,natK/4):1));l2w.clear();lp.clear();std::vector<uint32_t> idx;idx.reserve(g.second.size()*3);for(uint32_t ti:g.second){const Tri&t=m.T[ti];for(uint32_t q:{t.a,t.b,t.c}){uint32_t k=w[q];if(mark[k]==~0u){mark[k]=(uint32_t)l2w.size();l2w.push_back(k);lp.push_back(wp[k]);}idx.push_back(mark[k]);}}
      size_t nv=lp.size();UF uf(nv);for(size_t i=0;i<idx.size();i+=3){uf.u(idx[i],idx[i+1]);uf.u(idx[i],idx[i+2]);}
      std::vector<Box3> cb(nv);std::vector<uint32_t> ct(nv,0);for(size_t i=0;i<nv;i++)cb[uf.f((uint32_t)i)].add(lp[i]);for(size_t i=0;i<idx.size();i+=3)ct[uf.f(idx[i])]++;
      // 粒(とても小さい部品)の群れは、間引いた分だけ残りを大きくする
      float sp=leafy(mt)?6.f*e:(nat?3.f*e0:2.f*e);int nsp=0;for(size_t i=0;i<nv;i++)if(ct[i]&&len(cb[i].size())<sp)nsp++;
      std::vector<float> scl(nv,1.f);std::vector<uint8_t> state(nv,0); // 0=通常 1=粒 2=捨てる
      if(nsp)for(size_t i=0;i<nv;i++)if(ct[i]){float d=len(cb[i].size());if(d>=sp)continue;float f=sqr(d/sp);if(nsp<12){if(!emissive(mt)&&d<.9f*e)state[i]=2;continue;}float u=h2f(hash2((uint32_t)i,seed+911));if(u>f)state[i]=2;else{state[i]=1;scl[i]=std::min(leafy(mt)?4.f:1.7f,1/sqrtf(f));}}
      const int NC=8;std::vector<uint32_t> in[NC+1];auto cls=[&](uint32_t c){if(leafy(mt))return 0;float d=len(cb[c].size());return clampi((int)floorf(log2f(std::max(d/e,1.f)))+1,1,NC-1);}; /*形を保つ: 部品の大きさに対して許す誤差に上限を置く*/std::vector<V3> q=lp;for(size_t i=0;i<nv;i++){uint32_t c=uf.f((uint32_t)i);if(scl[c]!=1){V3 ce=cb[c].c();if(leafy(mt)==false)ce.y=cb[c].lo.y;q[i]=ce+(lp[i]-ce)*scl[c];}}
      for(size_t i=0;i<idx.size();i+=3){uint32_t c=uf.f(idx[i]);if(state[c]==2)continue;auto&d=in[state[c]?NC:cls(c)];d.push_back(idx[i]);d.push_back(idx[i+1]);d.push_back(idx[i+2]);}
      for(int pass=0;pass<=NC;pass++){auto&src=in[pass];if(src.empty())continue;std::vector<uint32_t> out(src.size());float err=0;float te=pass==NC?e*(leafy(mt)?1.6f:.35f):e*(leafy(mt)?1.4f:1.f);if(!leafy(mt)&&pass<NC)te=std::min(te,(nat?(e*exp2f((float)pass-.5f)>7?.040f:.13f):.125f)*e*exp2f((float)pass-.5f));
        size_t n=meshopt_simplify(out.data(),src.data(),src.size(),&q[0].x,nv,sizeof(V3),0,te,meshopt_SimplifyErrorAbsolute|meshopt_SimplifySparse,&err);out.resize(n);
        std::unordered_map<uint64_t,uint32_t> vm;vm.reserve(n);
        for(size_t i=0;i<n;i+=3){V3 a=q[out[i]],b=q[out[i+1]],c=q[out[i+2]];V3 fn=cross(b-a,c-a);float al=len(fn);if(al<1e-14f)continue;fn=fn/al;uint32_t id[3];int tm=g.first;if(nat){int c[3];for(int k=0;k<3;k++){uint32_t wv=l2w[out[i+k]];float bd=-9;c[k]=0;for(uint32_t z=wo[wv];z<wo[wv+1];z++){uint32_t v=wl[z];if(vmat[v]<0)continue;float d=dot(m.N[v],fn);if(d>bd){bd=d;c[k]=vmat[v];}}}tm=c[1]==c[2]?c[1]:c[0];}
            for(int k=0;k<3;k++){uint32_t lw=out[i+k],wv=l2w[lw];uint32_t best=0;float bd=-9;for(uint32_t z=wo[wv];z<wo[wv+1];z++){uint32_t v=wl[z];if(nat?vmat[v]<0:vmat[v]!=g.first)continue;float d=dot(m.N[v],fn);if(d>bd){bd=d;best=v;}}
              V3 nn=m.N[best];uint64_t key=(uint64_t)best|((uint64_t)(tm&1023)<<52);if(bd<(leafy(mt)?-2.f:.35f)){nn=fn;key|=(uint64_t)(1+((int)((fn.x+1)*7)&15)+16*((int)((fn.y+1)*7)&15)+256*((int)((fn.z+1)*7)&15))<<40;}
              auto it=vm.find(key);if(it!=vm.end()){id[k]=it->second;}else{uint32_t cc=uf.f(lw);id[k]=o.v(q[lw],nn,m.C.empty()?V3(1):m.C[best],m.UV[best],tm,(uint8_t)(hash2(cc,77)&255));vm.emplace(key,id[k]);}}
          if(id[0]!=id[1]&&id[1]!=id[2]&&id[0]!=id[2]){o.I.push_back(id[0]);o.I.push_back(id[1]);o.I.push_back(id[2]);}}
      }
      for(uint32_t k:l2w)mark[k]=~0u;}
  }
  // ---- 曲線(綱・草の葉) ----
  if(!m.cv.idx.empty()){if(leafy(S.mats[m.cv.mat[0]]))e*=1.8f*std::max(1.f,natK/3.5f);float px=e*1.1f;size_t n=m.cv.idx.size();int cid=0;for(size_t i=0;i<n;){size_t j=i+1;while(j<n&&m.cv.idx[j]==m.cv.idx[j-1]+1&&m.cv.mat[j]==m.cv.mat[i])j++;cid++;std::vector<V3> p;std::vector<float> r;for(size_t k=i;k<j;k++){int sub=j-i<3?3:2;for(int q=(k==i?0:1);q<=sub;q++){float u=q/(float)sub;p.push_back(bspl(&m.cv.p[m.cv.idx[k]],u));r.push_back(bspl(&m.cv.r[m.cv.idx[k]],u));}}
      const Mat&mt=S.mats[m.cv.mat[i]];bool blade=leafy(mt);float rm=0;for(float x:r)rm=std::max(rm,x);float rmin=(blade?.75f:.42f)*px,grow=1;bool keep=true;if(rm<rmin){float f=blade?rm/rmin:1;if(blade&&n>200){float L=len(p.back()-p.front());float f2=std::min(1.f,L/(5*px));f*=f2;if(h2f(hash2(cid,seed+5))>f)keep=false;}grow=rmin/std::max(rm,1e-5f);if(!blade)grow=std::max(1.f,rmin/std::max(rm,1e-5f));}
      if(keep){ // 折れ線の間引き
        std::vector<char> kp(p.size(),0);kp[0]=kp.back()=1;std::function<void(int,int)> dp=[&](int a,int b){if(b-a<2)return;V3 d=p[b]-p[a];float L2=len2(d);int bi=-1;float bd=e*(blade?1.3f:.6f);for(int k=a+1;k<b;k++){V3 v=p[k]-p[a];float t=L2>0?sat(dot(v,d)/L2):0;float dd=len(v-d*t);if(dd>bd){bd=dd;bi=k;}}if(bi>=0){kp[bi]=1;dp(a,bi);dp(bi,b);}};dp(0,(int)p.size()-1);std::vector<V3> pp;std::vector<float> rr;for(size_t k=0;k<p.size();k++)if(kp[k]){pp.push_back(p[k]);rr.push_back(r[k]*grow);}
        uint8_t rn=(uint8_t)(hash2(cid,seed)&255);int mi=m.cv.mat[i];float an=h2f(hash2(cid,3))*TAU;float vl=0;
        if(blade){uint32_t pa=0,pb=0;for(size_t k=0;k<pp.size();k++){V3 t=norm(pp[std::min(k+1,pp.size()-1)]-pp[k?k-1:0]);V3 sd=norm(cross(t,V3(cosf(an),.2f,sinf(an))));V3 nn=norm(cross(sd,t));if(nn.y<0)nn=-nn;nn=norm(nn*.6f+V3(0,1,0));float v=k/(float)(pp.size()-1);bool last=k+1==pp.size();if(last){uint32_t c=o.v(pp[k],nn,V3(1),{0,v},mi,rn);if(k){o.I.insert(o.I.end(),{pa,pb,c});}}else{uint32_t a=o.v(pp[k]-sd*rr[k],nn,V3(1),{-1,v},mi,rn),b=o.v(pp[k]+sd*rr[k],nn,V3(1),{1,v},mi,rn);if(k){o.I.insert(o.I.end(),{pa,pb,b,pa,b,a});}pa=a;pb=b;}}}
        else{int sd=rm>6*e?6:(rm>2.5f*e?4:3);std::vector<uint32_t> pr(sd),cu(sd);V3 up=std::fabs(norm(pp.back()-pp[0]).y)>.9f?V3(1,0,0):V3(0,1,0);for(size_t k=0;k<pp.size();k++){V3 t=norm(pp[std::min(k+1,pp.size()-1)]-pp[k?k-1:0]);V3 a=norm(cross(t,up)),b=cross(a,t);if(k)vl+=len(pp[k]-pp[k-1]);for(int q=0;q<sd;q++){float an2=TAU*q/sd+.5f;V3 nn=a*cosf(an2)+b*sinf(an2);cu[q]=o.v(pp[k]+nn*rr[k],nn,V3(1),{q/(float)sd*rr[k]*TAU,vl},mi,rn);}if(k)for(int q=0;q<sd;q++){int z=(q+1)%sd;o.I.insert(o.I.end(),{pr[q],cu[q],cu[z],pr[q],cu[z],pr[z]});}pr=cu;}}}
      i=j;}}
  // ---- 球(電球) ----
  for(size_t i=0;i<m.sc.size();i++){float r=std::max(m.sr[i],.55f*e);int mi=m.sm[i];if(m.sr[i]<.25f*e&&!emissive(S.mats[mi]))continue;int lv=r>14*e?2:(r>4*e?1:0);static const float g=1.6180339887f;std::vector<V3> p;std::vector<uint32_t> I;if(lv==0){p={{1,0,0},{-1,0,0},{0,1,0},{0,-1,0},{0,0,1},{0,0,-1}};I={2,4,0,2,0,5,2,5,1,2,1,4,3,0,4,3,5,0,3,1,5,3,4,1};}else{for(V3 q:{V3(-1,g,0),V3(1,g,0),V3(-1,-g,0),V3(1,-g,0),V3(0,-1,g),V3(0,1,g),V3(0,-1,-g),V3(0,1,-g),V3(g,0,-1),V3(g,0,1),V3(-g,0,-1),V3(-g,0,1)})p.push_back(norm(q));I={0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1};for(int s=1;s<lv;s++){std::vector<uint32_t> J;std::map<uint64_t,uint32_t> mm;auto mid=[&](uint32_t a,uint32_t b){uint64_t k=((uint64_t)std::min(a,b)<<32)|std::max(a,b);auto it=mm.find(k);if(it!=mm.end())return it->second;p.push_back(norm(p[a]+p[b]));return mm[k]=(uint32_t)p.size()-1;};for(size_t t=0;t<I.size();t+=3){uint32_t a=I[t],b=I[t+1],c=I[t+2],x=mid(a,b),y=mid(b,c),z=mid(c,a);J.insert(J.end(),{a,x,z,b,y,x,c,z,y,x,y,z});}I=J;}}
    uint32_t b=(uint32_t)o.P.size();float k=lv==0?1.15f:1.05f;for(auto&q:p)o.v(m.sc[i]+q*(r*k),q,V3(1),{0,0},mi,(uint8_t)(hash2((uint32_t)i,9)&255));for(uint32_t t:I)o.I.push_back(b+t);}
  return o;}
