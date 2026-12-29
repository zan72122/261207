// 遊び用の分解：光を「どの開口（絹を掛ける所）から入ったか」と「何回目の跳ね返りか」で分けて解く。
// 光の運びは線形なので、実行時に絹の色を掛けて足し合わせれば、どの色をどの順に掛けても正しいラジオシティの解になる。
//   床や壁の明るさ = 土台(RGB) + Σ_k { 日の色·絹の色_k·( c0 + c1 ) + 絹の面の明るさ_k·c2 + 開いている割合_k·空の色·c3 }
//     c0: 開口 k を通った日が床や壁に当たり、1 回跳ね返って届く光      c1: 2 回以上跳ね返って届く光
//     c2: 開口 k の面が一様に光る時に届く光（跳ね返りこみ）            c3: 開口 k から入る空と外の光（跳ね返りこみ）
static const float SX=-5.f,SZ=-5.f,STOP=6.46f,BAY_=2.5f; static const int NS=8; static const int NCH=4;
static inline bool inside(V3 p){ return p.x>SX&&p.z>SZ; }
// 中庭側の点 o から d へ t まで進む間に通る開口。-1 なら通らない
static inline int slot_of(V3 o,V3 d,float t){ float tx=d.x<-1e-6f?(SX-o.x)/d.x:1e30f,tz=d.z<-1e-6f?(SZ-o.z)/d.z:1e30f,c=min(tx,tz); if(c<0||c>=t) return -1; float y=o.y+d.y*c; if(y>STOP) return -1; if(tx<tz){ float z=o.z+d.z*c; int k=(int)floorf((-SX-z)/BAY_); return min(max(k,0),3); } float x=o.x+d.x*c; int k=(int)floorf((x-SX)/BAY_); return 4+min(max(k,0),3); }
static const u32 LOW=(1u<<26)-1;
static vector<uint8_t> inE; static vector<V3> Eb; static vector<float> EsK; // 要素ごとの直射：開口を通らない分（RGB）、開口ごと（日の強さを 1 とする）
static void sun_split(){ const int K=96; sun_dirs(K); size_t n=E.size(); Eb.assign(n,V3()); EsK.assign(n*NS,0.f);
  #pragma omp parallel for schedule(dynamic,512)
  for(size_t e=0;e<n;e++){ Rng R(e*131+9); float b=0; for(int q=0;q<K;q++){ Smp p=elem_sample(e,(q+R.f())/K,R); float k=dot(p.n,sunD); if(k<=0) continue; V3 o=p.p+p.n*gEps,d=sdisc[(q*37+e)%K]; if(occl16(&o,&d,1)) continue; int s=inside(o)?slot_of(o,d,1e29f):-1; if(s<0) b+=k; else EsK[e*NS+s]+=k; } Eb[e]=sunE*(b/K); for(int s=0;s<NS;s++) EsK[e*NS+s]/=K; } }
static void ff_slots(int rays){ double t=now(); make_dirs(rays); size_t n=E.size(); vector<vector<pair<u32,u32>>> rows(n); u32 SK=n; inE.resize(n); for(size_t e=0;e<n;e++) inE[e]=inside(E[e].c);
  #pragma omp parallel for schedule(dynamic,256)
  for(size_t e=0;e<n;e++){ Rng R(e*7919+13); vector<u32> ids; ids.reserve(CN); V3 o[16],d[16]; Hit h[16]; for(int k=0;k<CN;k+=16){ for(int q=0;q<16;q++){ Smp s=elem_sample(e,((k/16*5+q*(CN/16+1))%CN+R.f())/CN,R); V3 tt,bb; frame(s.n,tt,bb); d[q]=toW(cdir(k+q,R.f(),R.f()),tt,bb,s.n); o[q]=s.p+s.n*gEps; } trace16(o,d,16,h);
      for(int q=0;q<16;q++){ u32 j; if(h[q].mesh<0) j=SK+sky_id(d[q]); else { j=hit_node(h[q]); if(j==~0u) continue; } if(inE[e]&&inside(o[q])){ int s=slot_of(o[q],d[q],h[q].mesh<0?1e29f:h[q].t); if(s>=0) j|=(u32)(s+1)<<26; } ids.push_back(j); } }
    sort(ids.begin(),ids.end()); auto&r=rows[e]; for(size_t a=0;a<ids.size();){ size_t b=a; while(b<ids.size()&&ids[b]==ids[a])b++; r.push_back({ids[a],(u32)(b-a)}); a=b; } r.shrink_to_fit(); }
  Fp.assign(n+1,0); for(size_t e=0;e<n;e++)Fp[e+1]=Fp[e]+rows[e].size(); Fj.resize(Fp[n]); Fw.resize(Fp[n]);
  #pragma omp parallel for schedule(static)
  for(size_t e=0;e<n;e++){ u32 s=0; for(auto&p:rows[e])s+=p.second; float w=s?1.f/s:0; u64 k=Fp[e]; for(auto&p:rows[e]){ Fj[k]=p.first; Fw[k]=p.second*w; k++; } }
  stFF=now()-t; printf("form factors: %d rays x %zu elements, %.1fM nonzeros, %.2fs\n",CN,n,Fp[n]/1e6,stFF); }
// H = F·B。cross=true なら開口を通る組も数える（全部が開いた白い状態）、false なら数えない
static void applyS(const Vec&B,bool sky,bool cross,Vec&H){ size_t n=E.size(); H.resize(n);
  #pragma omp parallel for schedule(dynamic,512)
  for(size_t e=0;e<n;e++){ V3 a; for(u64 k=Fp[e];k<Fp[e+1];k++){ u32 j=Fj[k]; if(j>>26){ if(!cross) continue; j&=LOW; } float w=Fw[k]; if(j<n) a=a+B[j]*w; else if(sky) a=a+skyL[j-n]*w; } H[e]=a; } }
static const int NV=(NS*NCH+2)/3; // 開口ごとの 32 本を 3 本ずつ束ねて解く
static int gIn=0;
static void slots_stage(const string&out){ size_t n=E.size(); double t0=now(); ff_slots((int)cf("rays",384)); sun_split(); double tol=cf("tol",1e-3); vector<V3> rho(n),tau(n); vector<float> gr(n),gt(n); for(size_t e=0;e<n;e++){ rho[e]=E[e].rho; tau[e]=E[e].mate>=0?E[e].tau:V3(); gr[e]=lum(rho[e]); gt[e]=lum(tau[e]); }
  double tot=0; auto en=[&](const Vec&v){ double s=0; for(size_t e=0;e<n;e++) s+=E[e].area*(v[e].x+v[e].y+v[e].z); return s; };
  // 1. 全部が開いた白い状態（外の面の明るさはここで決まる）
  Vec Z(n),H,Ball,dB(n),N(n); applyS(Z,true,true,H); for(size_t e=0;e<n;e++){ V3 s=Eb[e]; for(int k=0;k<NS;k++) s=s+sunE*EsK[e*NS+k]; H[e]=H[e]+s; } for(size_t e=0;e<n;e++) dB[e]=refl(e,rho,tau,H); Ball=dB; tot=en(dB); int it=1; for(;it<60;it++){ applyS(dB,false,true,H); for(size_t e=0;e<n;e++){ N[e]=refl(e,rho,tau,H); Ball[e]=Ball[e]+N[e]; } dB.swap(N); if(en(dB)<tol*tot) break; } printf("open white: %d iterations\n",it+1);
  // 2. 土台：開口を通らない光だけ。外の面は 1 の答えに固定
  Vec Base(n); { Vec Bx(n); for(size_t e=0;e<n;e++) if(!inE[e]) Bx[e]=Ball[e]; applyS(Bx,true,false,H); for(size_t e=0;e<n;e++){ dB[e]=inE[e]?refl(e,rho,tau,H)+rho[e]*Eb[e]+(E[e].mate>=0?tau[e]*Eb[E[e].mate]:V3()):V3(); Base[e]=dB[e]; } tot=en(dB); for(it=1;it<60;it++){ applyS(dB,false,false,H); for(size_t e=0;e<n;e++){ N[e]=inE[e]?refl(e,rho,tau,H):V3(); Base[e]=Base[e]+N[e]; } dB.swap(N); if(en(dB)<tol*tot) break; } for(size_t e=0;e<n;e++) if(!inE[e]) Base[e]=Ball[e]; printf("base: %d iterations\n",it+1); }
  // 3. 開口ごと。色の無い反射率で解く（色は実行時に掛ける）
  vector<float> C(n*NS*NCH,0.f); // 要素の放射発散度 [e][k][ch]
  { vector<float> H0(n*NS*2,0.f);
    #pragma omp parallel for schedule(dynamic,512)
    for(size_t e=0;e<n;e++) if(inE[e]) for(u64 q=Fp[e];q<Fp[e+1];q++){ u32 j=Fj[q],s=j>>26; if(!s) continue; j&=LOW; s--; H0[(e*NS+s)*2]+=Fw[q]; H0[(e*NS+s)*2+1]+=Fw[q]*lum(j<n?Ball[j]:skyL[j-n]); }
    for(int k=0;k<NS;k++){ Vec D(n),S(n); // D: x=日(1回目) y=絹 z=空
      auto gref=[&](const Vec&h,Vec&o){ for(size_t e=0;e<n;e++){ if(!inE[e]){ o[e]=V3(); continue; } V3 r=h[e]*gr[e]; int m=E[e].mate; if(m>=0) r=r+h[m]*gt[e]; o[e]=r; } };
      Vec h(n); for(size_t e=0;e<n;e++) h[e]=V3(EsK[e*NS+k],H0[(e*NS+k)*2],H0[(e*NS+k)*2+1]); gref(h,D); S=D; for(size_t e=0;e<n;e++) C[(e*NS+k)*NCH]=D[e].x; Vec d=D,nn(n); double t=en(D); for(it=1;it<60;it++){ applyS(d,false,false,h); gref(h,nn); for(size_t e=0;e<n;e++) S[e]=S[e]+nn[e]; d.swap(nn); if(en(d)<tol*t) break; }
      for(size_t e=0;e<n;e++){ float*c=&C[(e*NS+k)*NCH]; c[1]=S[e].x-c[0]; c[2]=S[e].y; c[3]=S[e].z; } } printf("slots solved: %d x 3 systems, last %d iterations, %.2fs\n",NS,it+1,now()-t0); }
  // 検算：全部足すと、開いた白い状態の答えに戻るか
  { double a=0,b=0,d=0; for(size_t e=0;e<n;e++) if(inE[e]){ float x=lum(Ball[e]),y=lum(Base[e]); for(int k=0;k<NS;k++){ float*c=&C[(e*NS+k)*NCH]; y+=lum(sunE)*(c[0]+c[1])+c[3]; } a+=E[e].area*x; b+=E[e].area*y; d+=E[e].area*fabs(x-y); } printf("check: sum/open = %.4f, mean |diff| = %.4f\n",b/a,d/a); FILE*f=fopen((out+"/check.txt").c_str(),"w"); fprintf(f,"%.5f %.5f\n",b/a,d/a); fclose(f); }
  // 4. 集め直し
  const int W=3+NS*NCH,ST=(W+15)/16*16; vector<float> BB(n*ST,0.f); for(size_t e=0;e<n;e++){ float*b=&BB[e*ST]; b[0]=Base[e].x; b[1]=Base[e].y; b[2]=Base[e].z; if(inE[e]) memcpy(b+3,&C[e*NS*NCH],4*NS*NCH); }
  auto point=[&](auto org,Rng&R,float*res){ V3 o[16],d[16]; Hit h[16]; alignas(64) float A[64]; memset(A,0,sizeof A); int ok=0; float cu=R.f(),cv_=R.f(),jt=.5f; if(PHU>=0){ cu=PHU; cv_=PHV; jt=.12f; }
    for(int k=0;k<CN;k+=16){ for(int q=0;q<16;q++){ V3 p,nn; org(k+q,R,p,nn); V3 tt,bb; frame(nn,tt,bb); float u=cu+R.f()*jt,v=cv_+R.f()*jt; u-=floorf(u); v-=floorf(v); d[q]=toW(cdir(k+q,u,v),tt,bb,nn); o[q]=p+nn*gEps; } trace16(o,d,16,h);
      for(int q=0;q<16;q++){ u32 j=~0u; bool sk=h[q].mesh<0; if(!sk){ j=hit_node(h[q]); if(j==~0u) continue; } ok++; if(inside(o[q])){ int s=slot_of(o[q],d[q],sk?1e29f:h[q].t); if(s>=0){ A[3+s*NCH+2]+=1; A[3+s*NCH+3]+=lum(sk?sky_dir(d[q]):Ball[j]); continue; } if(sk){ V3 c=sky_dir(d[q]); A[0]+=c.x; A[1]+=c.y; A[2]+=c.z; } else { const float*b=&BB[(size_t)j*ST]; for(int i=0;i<ST;i++) A[i]+=b[i]; } } else { V3 c=sk?sky_dir(d[q]):Ball[j]; A[0]+=c.x; A[1]+=c.y; A[2]+=c.z; } } }
    float w=ok?1.f/ok:0; for(int i=0;i<W;i++) res[i]=A[i]*w; };
  double t=now(); make_dirs((int)cf("final",400)); size_t nt=(size_t)AW*AH; { vector<float> L(nt*W,0.f); auto edge=[&](int x,int y){ return x<0||y<0||x>=AW||y>=AH||T[(size_t)y*AW+x].mesh<0; }; vector<float> pos(nt*4,0.f);
    #pragma omp parallel for schedule(dynamic,8)
    for(int y=0;y<AH;y++) for(int x=0;x<AW;x++){ size_t k=(size_t)y*AW+x; const Texel&tx=T[k]; if(tx.mesh<0) continue; pos[k*4]=tx.p.x; pos[k*4+1]=tx.p.y; pos[k*4+2]=tx.p.z; pos[k*4+3]=1; Rng R(k*31+5); int me=tx.mesh; auto jump=[&](int xx,int yy){ if(edge(xx,yy)) return true; const Texel&q=T[(size_t)yy*AW+xx]; return q.mesh!=me||len(q.p-tx.p)>3*(len(tx.du)+len(tx.dv)); };
      float ua=jump(x-1,y)?.12f:-.5f,ub=jump(x+1,y)?-.12f:.5f,va=jump(x,y-1)?.12f:-.5f,vb=jump(x,y+1)?-.12f:.5f; if(ua>ub)ua=ub=0; if(va>vb)va=vb=0; if(ua>0)ub=max(ub,ua+.3f); if(ub<0)ua=min(ua,ub-.3f); if(va>0)vb=max(vb,va+.3f); if(vb<0)va=min(va,vb-.3f);
      { double a1=x*.7548776662+y*.5698402910,a2=x*.5698402910-y*.7548776662; PHU=a1-floor(a1); PHV=a2-floor(a2); } point([&](int,Rng&r,V3&p,V3&nn){ p=tx.p+tx.du*(ua+(ub-ua)*r.f())+tx.dv*(va+(vb-va)*r.f()); nn=tx.n; },R,&L[k*W]); PHU=-1; }
    printf("gather lightmap: %.2fs\n",now()-t); wr(out+"/slm.f32",L.data(),L.size()*4); wr(out+"/pos.f32",pos.data(),pos.size()*4); }
  // 頂点と点の受け手
  t=now(); make_dirs((int)cf("fvert",256)); u32 base=0; for(auto&m:M){ if(m.lm||m.cast==4) continue; m.lbase=base; base+=m.nv*(m.two?2:1); } vector<float> VL((size_t)base*W,0.f),VS(base,0.f); int spp=48; sun_dirs(spp); ofstream idx(out+"/vtx.txt");
  for(auto&m:M){ if(m.lm||m.cast==4) continue; idx<<m.name<<" "<<m.lbase<<" "<<m.nv<<" "<<m.two<<"\n"; vector<u32> p(m.nv+1,0),q(m.nf*3); for(u32 i:m.I)p[i+1]++; for(u32 i=0;i<m.nv;i++)p[i+1]+=p[i]; vector<u32> w(p.begin(),p.end()-1); for(u32 f=0;f<m.nf;f++)for(int k=0;k<3;k++)q[w[m.I[f*3+k]]++]=f*3+k;
    #pragma omp parallel for schedule(dynamic,64)
    for(u32 v=0;v<m.nv;v++){ if(p[v+1]==p[v]) continue; int c=p[v+1]-p[v]; vector<float> cum(c); float s=0; for(int i=0;i<c;i++){ float A; tri_n(m,q[p[v]+i]/3,&A); s+=A+1e-12f; cum[i]=s; }
      for(int side=0;side<(m.two?2:1);side++){ Rng R((u64)(m.lbase+v)*2+side+77); float sg=side?-1.f:1.f; auto org=[&](int,Rng&r,V3&P,V3&Nn){ float z=r.f()*s; int i=lower_bound(cum.begin(),cum.end(),z)-cum.begin(); if(i>=c)i=c-1; u32 fc=q[p[v]+i],f=fc/3,k=fc%3; u32 i0=m.I[f*3+k],i1=m.I[f*3+(k+1)%3],i2=m.I[f*3+(k+2)%3]; float t1=(1-sqrtf(r.f()))*.8f,t2=r.f(); float w1=t1*t2,w2=t1*(1-t2),w0=1-w1-w2; P=m.V[i0]*w0+m.V[i1]*w1+m.V[i2]*w2; Nn=norm(m.N[i0]*w0+m.N[i1]*w1+m.N[i2]*w2)*sg; V3 g=tri_n(m,f)*sg; if(dot(g,Nn)<0) g=g*-1; P=P+g*1e-3f; };
        size_t k=m.lbase+v+(side?m.nv:0); point(org,R,&VL[k*W]); int vis=0; for(int i=0;i<spp;i+=16){ V3 o[16],d[16]; for(int j=0;j<16;j++){ V3 Nn; org(0,R,o[j],Nn); o[j]=o[j]+Nn*gEps; d[j]=sdisc[i+j]; } vis+=16-occl16(o,d,16); } VS[k]=(float)vis/spp; } } }
  wr(out+"/svt.f32",VL.data(),VL.size()*4); wr(out+"/svsun.f32",VS.data(),VS.size()*4); printf("gather vertices: %u, %.2fs\n",base,now()-t);
  { t=now(); make_dirs((int)cf("fpoint",400)); FILE*f=fopen((cs("in","")+"/points.f32").c_str(),"rb"); vector<float> P; if(f){ fseek(f,0,SEEK_END); size_t z=ftell(f)/4; P.resize(z); rewind(f); if(fread(P.data(),4,z,f)!=z) P.clear(); fclose(f); } size_t np=P.size()/6; vector<float> R_(np*W,0.f);
    #pragma omp parallel for schedule(dynamic,64)
    for(size_t i=0;i<np;i++){ Rng R(i*77+3); V3 p(P[i*6],P[i*6+1],P[i*6+2]),nn=norm(V3(P[i*6+3],P[i*6+4],P[i*6+5])); point([&](int,Rng&,V3&a,V3&b){ a=p; b=nn; },R,&R_[i*W]); } wr(out+"/spt.f32",R_.data(),R_.size()*4); printf("gather points: %zu, %.2fs\n",np,now()-t); }
  sun_map((int)cf("sunscale",2),(int)cf("sunspp",48),out);
  { FILE*f=fopen((out+"/stats.json").c_str(),"w"); fprintf(f,"{\"elements\":%zu,\"rays\":%d,\"nonzeros\":%zu,\"ff_sec\":%.2f}\n",n,(int)cf("rays",384),(size_t)Fp[n],stFF); fclose(f); } }
