// 谷の町の街灯の位置を書き出し、灯だまりが地面を照らす絵（ground と同じ範囲）を焼く
#include "world_setup.h"
#include "../src/core/image.h"
void addGameThings(Game&){}
int main(int c,char**v){std::string cache=v[1],out=v[2];Game G;G.build0(cache);Scene&S=G.S;struct L{V3 p,c;float s;};auto tone=[](V3 k){k=k*(1/std::max(maxc(k),1e-4f));if(k.y>k.x)k=lerp(k,V3(1.f,.86f,.58f),k.z>k.y?.35f:.72f);return k*(1/maxc(k));}; /* 緑の灯は、蛍光に見えないよう乳白へ寄せる */std::vector<L> o;Box3 b;
  for(auto&in:S.insts){auto&s=S.st[in.sid];if(s.type!="lamp"||s.zone!=6)continue;const Mesh&m=*S.meshes[in.mesh];V3 a(0),col(0);float w=0;
    for(auto&q:m.T){V3 e=S.mats[q.mat].emit;if(lum(e)<=0)continue;float A=len(cross(m.P[q.b]-m.P[q.a],m.P[q.c]-m.P[q.a]));a+=(m.P[q.a]+m.P[q.b]+m.P[q.c])*(A/3);col+=e*A;w+=A;}
    for(size_t i=0;i<m.sc.size();i++){V3 e=S.mats[m.sm[i]].emit;if(lum(e)<=0)continue;float A=12.6f*m.sr[i]*m.sr[i];a+=m.sc[i]*A;col+=e*A;w+=A;}
    if(w<=0)continue;V3 P=in.m.pt(a*(1/w));o.push_back({P,col*(1/w),w});b.add(P);}
  printf("lamps %zu  %.0f..%.0f %.0f..%.0f %.0f..%.0f\n",o.size(),b.lo.x,b.hi.x,b.lo.y,b.hi.y,b.lo.z,b.hi.z);{std::map<std::string,int> k;for(auto&q:o){char z[90];snprintf(z,90,"%.2f %.2f %.2f a%.0f",q.c.x,q.c.y,q.c.z,q.s);k[z]++;}for(auto&q:k)printf("  %s : %d\n",q.first.c_str(),q.second);}
  // 灯だまり: 高さ h の灯が、平らな地面に落とす明るさ
  FILE*f=fopen((out+"/terr.json").c_str(),"r");char buf[600];size_t n=fread(buf,1,599,f);buf[n]=0;fclose(f);float gx,gz,gs;sscanf(strstr(buf,"\"g\":[")+5,"%f,%f,%f",&gx,&gz,&gs);const int N=2048;const float px=gs/N;std::vector<V3> A((size_t)N*N,V3(0));
  for(auto&q:o){V3 k=tone(q.c);float gy=G.W.terrainH(q.p.x,q.p.z),h=clampf(q.p.y-gy,3.f,12.f);int cx=(int)((q.p.x-gx)/px),cy=(int)((q.p.z-gz)/px),R=14;for(int y=cy-R;y<=cy+R;y++)for(int x=cx-R;x<=cx+R;x++){if(x<0||y<0||x>=N||y>=N)continue;float dx=gx+(x+.5f)*px-q.p.x,dz=gz+(y+.5f)*px-q.p.z,d2=dx*dx+dz*dz;float w=smooth(R*px,R*px*.6f,sqrtf(d2));float hh=h+2;A[(size_t)y*N+x]+=k*(w*hh*hh*hh/powf(d2+hh*hh,1.5f)*(h/6));}}
  double sm=0;float mx=0;for(auto&q:A){sm+=lum(q);mx=std::max(mx,maxc(q));}printf("mean %.4f max %.2f\n",sm/A.size(),mx);std::vector<uint8_t> im(A.size()*3);for(size_t i=0;i<A.size();i++)for(int k=0;k<3;k++)im[i*3+k]=(uint8_t)clampf(sqrtf(A[i][k]/4)*255+.5f,0,255);writePNG((out+"/valley.png").c_str(),N,N,im);
  // 灯: x,y,z(0.1 m)、色と大きさ
  std::vector<uint8_t> z;auto p16=[&](float a){int q=(int)lrintf(a*10);z.push_back(q&255);z.push_back((q>>8)&255);};for(auto&q:o){V3 k=tone(q.c);p16(q.p.x);p16(q.p.y+1000);p16(q.p.z);z.push_back((uint8_t)clampf(sqrtf(q.s)*24,20,255));z.push_back((uint8_t)(hash2((uint32_t)z.size(),7)&255));for(int i=0;i<3;i++)z.push_back((uint8_t)(sqrtf(k[i])*255));z.push_back(255);}
  f=fopen((out+"/valley.bin").c_str(),"wb");fwrite(z.data(),1,z.size(),f);fclose(f);printf("bin %zu\n",z.size());}
