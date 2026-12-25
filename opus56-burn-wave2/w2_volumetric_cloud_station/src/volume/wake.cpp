// 航跡: 列車が雲を押し分け、背後で閉じる過程を時間発展で解く（非圧縮流体＋逆流写像）
// 残すのは「現在の点 x にある空気が、列車が来る前にどこにいたか」の写像 ψ と、暖気で薄まった量 e だけ。
// 細かい雲の模様は描画時に ρ(ψ(x)) で評価するので、粗い計算格子でも細部は失われない。
#include "cloud.h"
#include <cstdio>
#include <chrono>
void CloudField::buildWake(const std::string&key){ const Spline&tr=*W->track;float vT=13.5f;const float back=33;const float dt=.11f;float s0=W->trainHead,W_station=W->sStation;const float LT=112; // 列車長
  Box3 bb;for(float s=s0-14;s<s0+440;s+=4)bb.add(tr.at(s));V3 lo=bb.lo-V3(36,44,36),hi=bb.hi+V3(36,38,36);float h=2.2f;int nx=(int)((hi.x-lo.x)/h)+1,ny=(int)((hi.y-lo.y)/h)+1,nz=(int)((hi.z-lo.z)/h)+1;wake.init(nx,ny,nz,lo,{h,h,h});std::string f=key+"wake_v13";
  {FILE*p=fopen(f.c_str(),"rb");if(p){bool ok=fread((void*)wake.d.data(),sizeof(WakeCell),wake.d.size(),p)==wake.d.size();fclose(p);if(ok){hasWake=true;return;}}}
  auto T0=std::chrono::steady_clock::now();size_t N=(size_t)nx*ny*nz;auto id=[&](int x,int y,int z){return((size_t)z*nx+x)*ny+y;};
  std::vector<V3> u(N,V3(0,0,0)),u2(N),dl(N,V3(0,0,0)),dl2(N);std::vector<float> e(N,0),e2(N),pr(N,0),pr2(N),dv(N);
  std::vector<float> cs(N),cl(N),cv(N);std::vector<V3> ct(N); // 線路座標: 弧長・横・高さ
  parFor(nz,[&](int z){for(int x=0;x<nx;x++){V3 q=wake.pos(x,0,z);float d;float s=tr.nearest(q,&d);V3 c=tr.at(s),t=tr.tan(s);V3 r=norm(cross(t,V3(0,1,0)));float la=dot(V3(q.x-c.x,0,q.z-c.z),r);for(int y=0;y<ny;y++){size_t i=id(x,y,z);cs[i]=s;cl[i]=la;cv[i]=wake.lo.y+y*h-c.y;ct[i]=t;}}},2);
  auto smp=[&](auto&F,V3 g){float X=clampf(g.x,0,nx-1.001f),Y=clampf(g.y,0,ny-1.001f),Z=clampf(g.z,0,nz-1.001f);int i=(int)X,j=(int)Y,k=(int)Z;float a=X-i,b=Y-j,c=Z-k;auto*q=&F[id(i,j,k)];size_t dx=ny,dz=(size_t)nx*ny;auto l=[&](auto p,auto r,float t){return p*(1-t)+r*t;};return l(l(l(q[0],q[1],b),l(q[dx],q[dx+1],b),a),l(l(q[dz],q[dz+1],b),l(q[dz+dx],q[dz+dx+1],b),a),c);};
  int steps=(int)(back/dt);for(int n=0;n<steps;n++){float hd=s0+vT*(back-n*dt); // 先頭の弧長（減っていく）
    float tl=hd+LT;
    parFor(nz,[&](int z){for(int x=0;x<nx;x++)for(int y=0;y<ny;y++){size_t i=id(x,y,z);V3 v=u[i];float s=cs[i],l=cl[i],a=std::fabs(l),H=cv[i];V3 t=ct[i];V3 r=norm(cross(t,V3(0,1,0)));float sg=l>=0?1:-1;
          bool along=s>hd&&s<tl;if(along&&a<2.4f&&H>-1&&H<4.4f){v=t*(-vT);} // 車体＝剛体
          else{ if(s>hd-6&&s<hd+16&&a<17&&H>-12&&H<9){float k=(1-a/17)*sat(1-std::fabs(s-hd-4.f)/11);v+=(r*(sg*64)+V3(0,1,0)*(H>1?20.f:7.f)*(sg>0?smooth(275.f,315.f,s-W->sStation):1.f)-t*8)*(k*dt*1.0f);} // 舳先の押し分け
            if(along&&a<5.5f&&H>-2.5f&&H<6.5f){float k=(1-(a-2.4f)/3.1f);k=sat(k);v+=(t*(-vT*.55f)-v)*(k*dt*1.6f)+r*(sg*3.0f*k*dt);} // 境界層の引きずり
            if(s>tl-1&&s<tl+22&&a<16&&H>-9&&H<8){float k=sat(1-(s-tl)/22)*(1-a/16);float sw=sinf(n*dt*TAU/2.3f);v+=(r*(-sg*12+30*sw)-t*10+V3(0,-5+9*cosf(n*dt*TAU/2.3f)*sg,0))*(k*dt);} // 左右交互の渦放出(渦列) // 尾の吸い込み
          }
          float rr=sg>0?lerp(.30f,1.f,smooth(275.f,315.f,s-W->sStation)):1.f;float ee=e[i];{float gw=lerp(6.f,15.f,sat((s-hd)/95));if(along&&a<gw&&H>-13&&H<7.6f)ee=std::max(ee,smooth(gw,gw*.55f,a)*smooth(7.6f,5.0f,H)*smooth(-13.f,-6.f,H));} // 溝: 先頭から尾へ広がる
          {float c0=lerp(9.f,22.f,sat((s-hd)/90));if(s>hd+4&&s<hd+90&&a>c0-5&&a<c0+6&&H>-14&&H<7)ee-=dt*.17f*(1-std::fabs(a-c0)/6)*(.75f+.6f*sinf(s*.30f+a*.42f+sg))*rr;} // 跳ね上がる峰
          v.y+=dt*1.1f*std::max(ee,0.f);v=v*(1-dt*.05f);u[i]=v;e[i]=clampf(ee*(1-dt/(ee>0?17.f:15.f)),-.42f,1);
        }},2);
    // 渦の強調
    if(n%2==0){parFor(nz-2,[&](int zz){int z=zz+1;for(int x=1;x<nx-1;x++)for(int y=1;y<ny-1;y++){size_t i=id(x,y,z);auto U=[&](int a,int b,int c){return u[id(x+a,y+b,z+c)];};V3 dx=U(1,0,0)-U(-1,0,0),dy=U(0,1,0)-U(0,-1,0),dz=U(0,0,1)-U(0,0,-1);u2[i]=V3(dy.z-dz.y,dz.x-dx.z,dx.y-dy.x)*(.5f/h);}},2);parFor(nz-4,[&](int zz){int z=zz+2;for(int x=2;x<nx-2;x++)for(int y=2;y<ny-2;y++){size_t i=id(x,y,z);V3 g(len(u2[id(x+1,y,z)])-len(u2[id(x-1,y,z)]),len(u2[id(x,y+1,z)])-len(u2[id(x,y-1,z)]),len(u2[id(x,y,z+1)])-len(u2[id(x,y,z-1)]));float l=len(g);if(l>1e-4f)u[i]+=cross(g/l,u2[i])*(.36f*h*dt*2);}},2);}
    parFor(nz,[&](int z){for(int x=0;x<nx;x++)for(int y=0;y<ny;y++){auto U=[&](int a,int b,int c)->V3{int X=x+a,Y=y+b,Z=z+c;if(X<0||Y<0||Z<0||X>=nx||Y>=ny||Z>=nz)return V3(0,0,0);return u[id(X,Y,Z)];};dv[id(x,y,z)]=-.5f*h*(U(1,0,0).x-U(-1,0,0).x+U(0,1,0).y-U(0,-1,0).y+U(0,0,1).z-U(0,0,-1).z);}},2);
    for(int it=0;it<18;it++){parFor(nz,[&](int z){for(int x=0;x<nx;x++)for(int y=0;y<ny;y++){auto Q=[&](int a,int b,int c)->float{int X=x+a,Y=y+b,Z=z+c;if(X<0||Y<0||Z<0||X>=nx||Y>=ny||Z>=nz)return 0;return pr[id(X,Y,Z)];};pr2[id(x,y,z)]=(Q(1,0,0)+Q(-1,0,0)+Q(0,1,0)+Q(0,-1,0)+Q(0,0,1)+Q(0,0,-1)+dv[id(x,y,z)])/6;}},4);std::swap(pr,pr2);} 
    parFor(nz-2,[&](int zz){int z=zz+1;for(int x=1;x<nx-1;x++)for(int y=1;y<ny-1;y++){size_t i=id(x,y,z);u[i]-=V3(pr[id(x+1,y,z)]-pr[id(x-1,y,z)],pr[id(x,y+1,z)]-pr[id(x,y-1,z)],pr[id(x,y,z+1)]-pr[id(x,y,z-1)])*(.5f/h);}},2);
    // 移流: 速度・蒸発量・逆流写像の変位 δ=ψ-x  （δ(x)=δ(x-uΔt) - uΔt）
    parFor(nz,[&](int z){for(int x=0;x<nx;x++)for(int y=0;y<ny;y++){size_t i=id(x,y,z);V3 v=u[i];float m=len(v);if(m>22)v=v*(22/m);V3 g=V3(x,y,z)-v*(dt/h);u2[i]=smp(u,g);e2[i]=smp(e,g);V3 q=smp(dl,g)-v*dt;q=q*(1-dt/42.f);float ql=len(q);if(ql>46)q=q*(46/ql);dl2[i]=q;}},2);std::swap(u,u2);std::swap(e,e2);std::swap(dl,dl2);} 
  // 溝が閉じる過程: 流体解の蒸発量 e は格子拡散で早く薄まるので、溝の輪郭だけは経過時間 t=(弧長-尾)/速度 の閉じた式で保つ。
  // 幅 W(t): 先頭から開き、尾の約0.6秒後に最大、Tc 秒で閉じる。底は時間とともに湧き上がる。縁は左右交互の渦放出で波打ち、外側に跳ね上げの峰が立つ。
  const float Tc=4.4f,Te=Tc+2.6f; /*Tc: 溝の幅が閉じる, Te: 残った浅い継ぎ目も埋まる*/parFor(nz,[&](int z){for(int x=0;x<nx;x++)for(int y=0;y<ny;y++){size_t i=id(x,y,z);float s=cs[i],l=cl[i],a=std::fabs(l),H=cv[i];float sg=l>=0?1:-1;float th=(s-s0)/vT,tt=(s-s0-LT)/vT;if(e[i]>0)e[i]*=1-smooth(Tc*.6f,Te,tt); /*閉じた後は流体側の薄まりも残さない*/if(th<-.5f||tt>Te)continue;
      float open=smooth(-.5f,9.9f,th),cl0=std::max(tt>.4f?powf(sat(1-(tt-.4f)/(Tc-.4f)),.80f):1.f,.20f*(1-smooth(Tc,Te,tt)));float ph=TAU*(s-s0)/41+(sg>0?PI:0);float grow=smooth(0,5,tt);
      float W=lerp(5.6f,17.5f,open)*cl0;float lean=sat((H+13)/17);float hw=W*(.50f+.50f*lean)*(1+.30f*grow*sinf(ph-a*.07f));float flo=-14+24.f*powf(sat(tt/Te),1.15f);float right=sg>0?smooth(270,320,s-W_station):1;
      float g=smooth(hw+3.5f,hw-3.5f,a)*smooth(flo-4,flo+3,H)*smooth(22,14,H);float amp=tt<0?1.f:1.05f;float ev=std::max(e[i],g*amp);
      float c0=hw+6.5f+3*open;float lip=std::max(0.f,1-sqr((a-c0)/7.5f))*smooth(-14,-5,H)*smooth(0,3,th)*(tt>0?expf(-tt/15):1)*(.62f+.46f*sinf(ph*1.0f-a*.16f+.8f))*right;ev-=(tt<-.8f?.16f:lerp(.14f,.36f,smooth(-.8f,.6f,tt)))*lip*(1-g); /*列車の脇では低く、尾の後ろで左右から盛り上がる*/e[i]=clampf(ev,-.5f,1.1f);}},2);
  parFor(nz,[&](int z){for(int x=0;x<nx;x++)for(int y=0;y<ny;y++){size_t i=id(x,y,z);float m=std::min(std::min(std::min(x,nx-1-x),std::min(z,nz-1-z)),std::min(y,ny-1-y))/7.f;m=sat(m);WakeCell w;for(int k=0;k<3;k++)w.o[k]=(int16_t)clampf(dl[i][k]*m*256,-32000,32000);w.e=(int16_t)clampf(e[i]*m*4096,-32000,32000);wake.d[i]=w;}},2);
  FILE*p=fopen(f.c_str(),"wb");if(p){fwrite((void*)wake.d.data(),sizeof(WakeCell),wake.d.size(),p);fclose(p);}hasWake=true;fprintf(stderr,"[wake] %dx%dx%d, %d steps, %.1fs\n",nx,ny,nz,steps,std::chrono::duration<double>(std::chrono::steady_clock::now()-T0).count());}
