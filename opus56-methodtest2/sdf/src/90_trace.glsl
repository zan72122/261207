// ------------------------------------------------------------ 9 経路追跡の状態機械
// map() の呼び出しは1か所だけ。行進・法線・影・皮下/氷中の散乱を、画素ごとに「状態」として回す
#ifdef PASS_TRACE
layout(location=0) out vec4 o0; layout(location=1) out vec4 o1; layout(location=2) out vec4 o2;
const int MARCH=0,NRM=1,SHAD=2; const int AIR=0,ICE=1,FLESH=2;
const vec3 TE[4]=vec3[](vec3(1,-1,-1),vec3(-1,-1,1),vec3(-1,1,-1),vec3(1,1,1));
int cull(vec3 o,vec3 d,float tm){                         // 光線が触れうる物の一覧（外接球）
  int m=0; const vec4 S[9]=vec4[](vec4(0.,3.95,-2.60,1.35),vec4(-1.02,.88,-1.47,1.46),vec4(1.32,.72,-1.75,1.0),vec4(.185,1.50,-1.03,.25),vec4(.20,1.17,-1.08,.66),vec4(.16,.78,-1.10,1.05),vec4(0,0,0,0),vec4(0,0,0,0),vec4(0,0,0,0));
  const int B[6]=int[](O_CHAN,O_UNI,O_SWAN,O_HEAD,O_HAIR,O_BODY);
  for(int i=0;i<6;i++){ vec3 e=S[i].xyz-o; float b=clamp(dot(e,d),0.,tm); if(dot2(e-d*b)<S[i].w*S[i].w) m|=B[i]; }
  float y0=o.y,y1=o.y+d.y*tm; if(min(y0,y1)<.41) m|=O_FLORA; m|=O_COL|O_HALL; return m&int(uObj); }
vec3 envStudio(vec3 d){ return mix(lch(.62,.03,230.),lch(.88,.03,215.),.5+.5*d.y)*.55+lch(.95,.03,80.)*2.2*smoothstep(.80,.95,dot(d,normalize(vec3(-.75,.45,.55))))+lch(.90,.04,220.)*1.2*smoothstep(.75,.95,dot(d,normalize(vec3(.8,.3,-.5)))); }
void main(){
  vec2 fc=gl_FragCoord.xy-.5+uOfs; gRng=uint(fc.x)*1973u+uint(fc.y)*9277u+uint(uSeed)*26699u+1u; pcg(); gRng^=uint(fc.x+fc.y*uRes.x)*668265263u; pcg();
  vec3 F=normalize(uCamT-uCamP),R=normalize(cross(F,vec3(sin(uRoll),cos(uRoll),0))),U=cross(R,F); float tf=tan(uFov*PI/360.); float pix=2.*tf/uRes.y;
  vec3 sL=vec3(0),sA=vec3(0),sN=vec3(0); float sD=0.; int n=0,its=0;
  vec3 ro,rd,thr,L,A0,N0; float t,tfree,od,tau,tlen; float fd=30.; int depth,ev,med,steps; bool spec,auxd,fogd; vec3 sssA=vec3(0);
  vec3 hp,hn,hq,hT; int hid; float hm,hcl,hwet,hfr,hink=0.,hsh,hdst=0.; bool hd; int nk=0; float heps=1e-4;
  vec3 sp,sd,sC; float st,sm,sfree; int smask,mask=0,after=0;  vec3 nro,nrd,nth; int nmed; bool nspec; float nfree; bool ndone=false;
  int state=MARCH; bool start=true; const float FAR=30.;
  for(int it=0;it<6000;it++){
    if(start){ if(n>=uSpp) break;
      vec2 j=rnd2(); j=.5+.95*sign(j-.5)*(1.-sqrt(max(1.-abs(2.*j-1.),0.))); vec2 u=((fc+j)*2.-uRes)/uRes.y*tf; vec3 d=F+u.x*R+u.y*U; vec2 l=rnd2(); float r=sqrt(l.x)*uAper; vec3 of=(R*cos(2.*PI*l.y)+U*sin(2.*PI*l.y))*r;
      ro=uCamP+of; rd=normalize(uCamP+d*uFocus-ro); t=0.; tfree=0.; thr=vec3(1); L=vec3(0); depth=0; ev=0; med=AIR; steps=0; spec=true; auxd=false; fogd=false; A0=vec3(.5); N0=vec3(0); tlen=0.; mask=cull(ro,rd,FAR); state=MARCH; start=false; tau=1e9; od=0.; }
    its++;
    vec3 p=state==MARCH?ro+rd*t:(state==SHAD?sp+sd*st:hp+TE[nk]*heps);
    gMask=state==SHAD?smask:mask; gSkinOnly=(med==FLESH&&state!=SHAD); if(state==NRM) gMask=hd?(mask&(O_UNI|O_SWAN|O_CHAN|O_COL|O_FLORA|O_HALL)):mask;
    map(p);
    bool shade=false,finish=false;
    if(state==MARCH){
      steps++; float dO=gO,dI=gI; 
      if(med==FLESH){ float d=max(-dO,0.),stp=max(d,2e-5); 
        if(tau<stp){ t+=tau; ro=ro+rd*t; t=0.; rd=sphDir(); tfree=0.; thr*=sssA; ev++; tau=-log(max(rnd(),1e-6))*.00060; if(ev>90||max(thr.x,max(thr.y,thr.z))<.02) finish=true; }
        else { t+=stp; tau-=stp; if(t<tfree){ if(dO>-3e-5) t+=6e-5; } else if(dO>-1.5e-5){ hp=ro+rd*t; hd=false; hid=SKIN; hq=gQ; hm=gM; hT=vec3(0); nk=0; hn=vec3(0); heps=1.6e-4; state=NRM; gSkinOnly=false; } }
      } else {
        float e=depth==0&&ev==0?clamp(t*pix*.35,2.5e-5,2e-3):clamp((tlen+t)*2.2e-4,1.2e-4,1.5e-3); float d; bool ins=med==ICE; float dd=ins?-dI:dI; d=min(dO,dd); if(dO<=dd&&gId==LASH) e=min(e,1.2e-4);        // 遠目でも、まつ毛と眉を太らせない
        if(t<tfree){ t+=max(abs(d),1.5e-4); }
        else if(d<e||steps>420){
          hp=ro+rd*t; hd=dd<dO; hid=gId; hq=gQ; hm=gM; hT=gT; hcl=gCloud; hwet=gWet; hfr=gFrost; hink=gInk; hsh=gShore; hdst=dO; nk=0; hn=vec3(0);
          heps=hid==HAIR&&!hd?4e-5:(hid==SKIN||hid==EYE||hid==LASH||hid==NAIL?1.3e-4:clamp((tlen+t)*pix*.7,1.5e-4,1.5e-3)); if(depth>0) heps=max(heps,2e-4); state=NRM;
          if(ins){ vec3 ab=vec3(1.75,.42,.26); thr*=exp(-ab*0.); }
        } else { float stp=max(d*.93,4e-5); if(ins){ stp=min(stp,gStep); float ss=gCloud*.58;               // 前方へ偏る散乱を、同じ広がりになる等方散乱に置き換える（回数が減る）
          float w=ss*stp; if(od+w>tau){ stp=max((tau-od)/ss,0.); t+=stp; tlen+=0.; thr*=exp(-lch(.0,.0,0.)-vec3(2.9,.62,.36)*gAb*mix(1.,.45,gWet)*stp); hp=ro+rd*t; hid=-1; hn=rd; shade=true; } else { od+=w; t+=stp; thr*=exp(-vec3(2.9,.62,.36)*gAb*mix(1.,.45,gWet)*stp); } } else t+=stp; }
        if(!shade&&state==MARCH&&t>FAR){ if(uStudio>.5){ vec3 c=thr*envStudio(rd); L+=depth==0?c:min(c,vec3(8)); } else L+=thr*AMB; if(!auxd){ A0=vec3(.7); N0=vec3(0); auxd=true; } finish=true; }
        if(uMode==4&&state==NRM){ L=vec3(float(its)/300.); finish=true; }
        // 朝日の光条: カメラからの最初の区間で1点だけ霧の散乱を拾う
        if(state==NRM&&!fogd&&uStudio<.5){ fogd=true; if(med==AIR){ float tl=min(t,9.),tt=rnd()*tl; vec3 q=ro+rd*tt; float tm; vec3 c; float sg=.018; L+=thr*AMB*(1.-exp(-t*sg))*.30; float tr=exp(-t*sg); vec3 ds=normalize(SUND+.010*gauss3()); if(sunWin(q,ds,tm,c)){ float cs=dot(rd,ds),g=.35; float ph=(1.-g*g)/(4.*PI*pow(1.+g*g-2.*g*cs,1.5)); sp=q; sd=ds; st=.01; sm=tm; sfree=0.; sC=thr*SUNC*c*ph*sg*tl*2.6; smask=cull(sp,sd,sm); state=SHAD; after=NRM; } thr*=tr; } }
      }
    } else if(state==NRM){
      hn+=TE[nk]*(hd?gI:gO); nk++; if(nk==4){ hn=normalize(hn+1e-12); shade=true; }
    } else {                                              // 影: 氷と水は薄く色づけて通す
      float d=min(gO,abs(gI)); float e=2.2e-4;
      if(st<sfree){ st+=max(abs(d),2e-4); }
      else if(gO<e&&gId==HAIR){ sC*=vec3(.60,.47,.33); st+=max(uStrand*.9,6e-4); }         // 明るい髪は光を透かす: 1本ごとに色づきながら弱まる
      else if(gO<e&&!(gId==PANEL)){ sC=vec3(0); st=1e9; }
      else { float stp=max(d*.95,gI<0.?.0022:6e-4); stp=max(stp,st*2e-4); if(gId==PANEL&&gO<.02) stp=max(stp,.03); if(gI<0.) sC*=exp(-(vec3(1.55,.40,.24)*.8*gAb+min(gCloud,6.)*.16)*stp)*(abs(gI)<.004?.985:1.); st+=stp; }
      if(st>=sm||max(sC.x,max(sC.y,sC.z))<1e-3){ L+=ev==0&&depth==0?min(sC,vec3(60)):min(sC,vec3(5)); state=after; if(after==MARCH){ if(ndone) finish=true; else { ro=nro; rd=nrd; thr=nth; med=nmed; spec=nspec; tfree=nfree; tlen+=t; t=0.; steps=0; mask=cull(ro,rd,FAR); od=0.; tau=med==ICE?-log(max(rnd(),1e-6)):(med==FLESH?-log(max(rnd(),1e-6))*.00060:1e9); } } }
    }
    if(shade){ if(!auxd) fd=t; float lift=3e-4+1.25*clamp((tlen+t)*2.2e-4,1.2e-4,1.5e-3);     // 次の光線は、当たり判定の幅より必ず外から出す（狭いと自分の面に当たり直してまだらに暗くなる）
      bool nee=false; float hj_=h11(hm*91.7+3.); Mat M; vec3 v=-rd,n=hn; vec3 np=hp; int mode=0; nmed=med; ndone=false; nfree=0.; nspec=false; nth=thr; vec3 neeT=thr; float neeO=1.; vec3 albA=vec3(.9);
      if(hid==-1){                                        // 氷の中の散乱（内側から光る理由）
        nee=true; mode=2; nrd=sphDir(); nro=hp; ev++; spec=false; if(ev>24){ ndone=true; L+=thr*AMB; } 
      } else if(med==FLESH){                              // 皮膚から出る
        med=AIR; nmed=AIR; mode=1; M.alb=vec3(1); M.rough=1.; M.f0=0.; M.trans=0.; M.metal=0.; M.sheen=vec3(0); M.emi=vec3(0); nee=true; neeT=thr; nrd=cosDir(n); nro=hp+n*lift; nth=thr*vec3(1.20,.98,.84); depth++; ev++;   // 氷の広間の照り返しは青い。肌の陰が灰色に沈まないよう、間接光だけ温める（演出）
      } else if(hd){                                      // 氷・水の境界
        bool ins=med==ICE; vec3 nn=ins?-n:n; if(dot(nn,rd)>0.) nn=normalize(nn-1.02*dot(nn,rd)*rd); 
        if(!auxd){ auxd=true; A0=mix(mix(lch(.80,.06,210.),lch(.94,.03,205.),sat(hfr)),lch(.50,.075,228.),.8*hink); N0=n; }
        if(uMode>0&&hwet<9.){ L=uMode==1?vec3(max(dot(n,normalize(vec3(-.75,.55,.55))),0.)*.80+.18*max(dot(n,normalize(vec3(.8,.2,.4))),0.)+.10+.05*n.y)*mix(vec3(.75,.80,.85),vec3(.95,.97,1.),hfr):(uMode==2?vec3(hcl*.1,hwet,hfr):n*.5+.5); ndone=true; }
        else {
        float fro=ins?0.:max(min(hfr*.60+.05*(1.-hwet),.94),.85*hink); 
        if(rnd()<fro){ mode=1; M.alb=mix(lch(.925,.018,215.),lch(.46,.075,230.),.85*hink); M.rough=.55; M.f0=.02; M.trans=.14; M.metal=0.; M.sheen=vec3(0); M.emi=vec3(0); nee=true; depth++; ev++; bool tr=rnd()<M.trans; nrd=cosDir(tr?-n:n); nro=hp+(tr?-n:n)*(lift+2e-4); nmed=tr?ICE:AIR; nth=thr*M.alb; neeO=1.; }
        else { float rg=mix(.055,.004,hwet); vec3 mn=normalize(nn+rg*gauss3()+(1.-hwet)*.030*vec3(vn(hp*40.),vn(hp*40.+9.),vn(hp*40.+19.))); if(dot(mn,rd)>-1e-3) mn=nn; float eta=ins?1./1.31:1.31; float Fr=frD(-dot(mn,rd),eta); 
          if(rnd()<Fr){ nrd=reflect(rd,mn); if(dot(nrd,nn)<0.) nrd=reflect(nrd,nn); nro=hp+nn*(lift+1e-4); } else { nrd=refract(rd,mn,1./eta); if(dot(nrd,nn)>0.) nrd=reflect(nrd,nn); nro=hp-nn*(lift+1e-4); nmed=ins?AIR:ICE; } nrd=normalize(nrd); if(!ins&&depth==0&&ev<3&&med==AIR){ nee=true; mode=4; } nspec=spec; ev++; if(ev>22){ ndone=true; L+=nth*AMB; } } }
      } else if(hid==PANEL){ if(!auxd){ auxd=true; A0=vec3(.9); N0=n; } if(inWin(hp,hm)){ vec3 e=panelE(hp,hm); if(depth==0&&ev==0||spec){ vec3 c=thr*e; if(hm<1.5&&dot(rd,SUND)>.9990) c+=thr*SUNC*28.; L+=ev==0?c:min(c,vec3(9)); } } ndone=true; }
      else {
        gShore=hsh; M=material(hid,hq,hm,hp,n); float spL=1.; vec3 nG=n; if(dot(n,v)<0.){ n=normalize(n+1.02*(-dot(n,v))*v); }
        bool walk=false; vec3 sc=vec3(0);
        if(hid==SKIN){ sc=skinCol(hq,hp,hm); float lip=hq.z>0.&&hq.y<-.04&&hq.y>-.085?smoothstep(.0006,-.0006,lipMask(hq)):0.; float tz=hq.z>0.?exp(-pow(hq.x/.016,2.))*smoothstep(-.050,.0,hq.y):0.; M.rough=mix(mix(.46,.37,tz),.27,lip); M.rough+=.05*vn(hp*420.); M.alb=sc; vec3 g=vec3(vn(hp*1150.),vn(hp*1150.+7.),vn(hp*1150.+13.)); n=normalize(n+g*.085*(1.-lip*.6)); M.f0=mix(.034,.040,lip); walk=true; }
        else if(hid==EYE){ vec3 e=hq-vec3(hq.x<0.?-EC.x:EC.x,EC.yz),g=normalize(GAZE); float cg=dot(normalize(e),g); vec3 a=abs(hq)-EC; 
          if(cg>.86){ vec3 vh=(vec3(dot(rd,BL),rd.y,dot(rd,BF)))*headM(); vec3 nh=(vec3(dot(n,BL),n.y,dot(n,BF)))*headM(); vec3 r=refract(vh,nh,1./1.336); float zI=.01160; float k=(zI-dot(e,g))/min(dot(r,g),-1e-3); vec3 q=e+r*max(k,0.); vec3 X=normalize(cross(vec3(0,1,0),g)),Y=cross(g,X); vec2 u=vec2(dot(q,X),dot(q,Y)); float ir; vec3 ic=irisCol(u,ir); vec3 scl=lch(.90,.012,60.); M.alb=mix(scl,ic,ir); vec3 ng=normalize(g*1.-(X*u.x+Y*u.y)/.0063*.42*ir); neeO=ir; hT=fromBodyV(fromHeadV(ng)); }
          else { float vein=smoothstep(.80,.98,1.-abs(vn(vec3(hq.xy*vec2(420.,900.),2.)))); M.alb=mix(lch(.885,.016,60.),lch(.80,.055,28.),.10*vein+.40*smoothstep(.0095,.0135,abs(e.x))); M.alb=mix(M.alb,lch(.72,.085,24.),smoothstep(-.0098,-.0112,e.x*sign(hq.x))); neeO=0.; }
          M.trans=0.; }
        if(!auxd){ auxd=true; A0=hid==SKIN?sc:M.alb; N0=n; if(hid==HAIR) A0=M.alb; }
        if(uMode>0){ if(uMode==1){ float a=max(dot(n,normalize(vec3(-.75,.55,.55))),0.)*.85+.20*max(dot(n,normalize(vec3(.8,.2,.4))),0.)+.10+.05*n.y; L=vec3(a)*mix(vec3(.75),A0,.0); if(hid==HAIR) L=A0*(.15+1.1*sqrt(max(1.-pow(dot(hT,normalize(vec3(-.6,.6,.8))),2.),0.))*a); if(hid==LASH) L=vec3(.03); if(hid==EYE) L=M.alb; } else L=uMode==2?A0:n*.5+.5; ndone=true; }
        else {
          L+=thr*M.emi*(hid==SNOW||spec?1.:0.);
          if(hid==HAIR){ mode=3; nee=true; vec3 T=normalize(hT); float hj=fract(hm); M.alb=mix(lch(.70,.074,58.),lch(.77,.078,68.),h11(floor(hm)*7.7))*(.62+.72*hj)*(floor(hm)>49.?.84:1.);
            if(length(hq-vec3(0,.02,-.03))<.14&&floor(hm)<49.) M.alb=mix(M.alb,lch(.86,.062,56.),.72*smoothstep(.013,-.001,hairZone(hq))*smoothstep(-.080,-.050,hq.y)*smoothstep(.93,.75,abs(hT.y)));   // 生え際の産毛は細く明るい
            if(depth==0) A0=M.alb; hT=T; nrd=sphDir(); nth=thr*min(hairF(M.alb,T,v,nrd,0.)*4.*PI,vec3(1.1)); nro=hp; nfree=7e-4; depth++; ev++; }
          else { mode=1; nee=true; depth++; ev++; float nv=max(dot(n,v),.001); vec3 f0=mix(vec3(M.f0),M.alb,M.metal); vec3 Fv=schlick(f0,nv); float pf=clamp(max(Fv.x,max(Fv.y,Fv.z)),.04,1.); if(M.metal>.5) pf=1.; if(hid==SNOW) pf=.02;
            if(rnd()<pf){ float a=M.rough*M.rough; vec2 u=rnd2(); float c=sqrt((1.-u.x)/(1.+(a*a-1.)*u.x)),s=sqrt(max(1.-c*c,0.)); vec3 h=onb(n,vec3(s*cos(2.*PI*u.y),s*sin(2.*PI*u.y),c)); nrd=reflect(rd,h); if(dot(nrd,nG)<=0.) nrd=reflect(nrd,nG); nth=thr*schlick(f0,max(dot(v,h),0.))/pf*(hid==SNOW?.0:1.); nro=hp+nG*lift; nspec=M.rough<.25; }
            else { nth=thr*(1.-Fv)/(1.-pf); if(walk&&depth<=2&&uStrand<.0012){ nmed=FLESH; nrd=cosDir(-nG); nro=hp-nG*(max(hdst,0.)/.85+5e-5); nfree=3.5e-4; sssA=1.-exp(-5.09406*sc+2.61188*sc*sc-4.31805*sc*sc*sc); M.alb=vec3(0); }
              else { bool tr=rnd()<M.trans; nrd=cosDir(tr?-n:n); if(hid==EYE&&neeO>0.) nrd=cosDir(hT); nro=hp+(tr?-nG:nG)*lift; nfree=tr?(hid==CLOTH?.006:.0022):0.; nth*=M.alb; } } }
        }
      }
      // 光源の標本: 太陽と窓12面から、寄与の見積もりに比例して一つ選ぶ
      sC=vec3(0); sm=0.;
      if(nee&&!ndone){ float tm; vec3 wc; vec3 ds=normalize(SUND+(uStudio>.5?.10:.012)*gauss3()); bool sv=sunWin(hp,ds,tm,wc); if(sv&&mode==1&&dot(n,ds)<0.&&M.trans<=0.&&neeO<=0.) sv=false; float ps=sv?(uStudio>.5||mode==4?1.:.55):0.; vec3 ld; float pk=1.; vec3 Le; bool ok=false;
        if(rnd()<ps){ ld=ds; Le=SUNC*wc*(uStudio>.5?.30:1.)/ps; sm=tm; ok=true; }
        else if(uStudio<.5&&mode!=4){ float w[12]; float W=0.; for(int k=0;k<12;k++){ vec3 c; float a; if(k<10){ float z=Z0+BAY*(float(k%5)-2.); c=vec3(k<5?-XW:XW,1.9,z); a=(k<5?22.:5.); } else { c=k==10?vec3(0,2.4,ZB):vec3(0,2.4,ZF); a=k==10?36.:28.; } vec3 e=c-hp; float d2=dot(e,e)+1.5; float cl=k<10?abs(e.x):abs(e.z); float cs=1.; if(mode==1){ float x=dot(n,e)/sqrt(d2); cs=max(x,M.trans*-x)+.12; } w[k]=a*cl*cs/(d2*sqrt(d2)); W+=w[k]; }
          float x=rnd()*W; int k=0; for(int i=0;i<11;i++){ if(x>w[i]){ x-=w[i]; k=i+1; } else break; } pk=w[k]/W; vec2 u=rnd2(); vec3 q; float ar,wh; if(k<10){ float z=Z0+BAY*(float(k%5)-2.); q=vec3(k<5?-(XW+.16):(XW+.16),mix(WSILL,3.95,u.x),z+(u.y*2.-1.)*WW); ar=(3.95-WSILL)*2.*WW; wh=k<5?1.:2.; } else { q=vec3((u.y*2.-1.)*(k==10?2.15:2.72),u.x*(k==10?4.7:6.),k==10?ZB-.08:ZF-.03); ar=k==10?4.3*4.7:5.44*6.; wh=k==10?3.:4.; }
          if(inWin(q,wh)){ vec3 e=q-hp; float d2=dot(e,e),dl=sqrt(d2); ld=e/dl; float cl=k<10?abs(ld.x):abs(ld.z); Le=panelE(q,wh)*cl*ar/(max(d2,.4)*pk*(1.-ps)); sm=dl-.02; ok=true; } }
        if(ok){ vec3 f; if(mode==2) f=vec3(1./(4.*PI)); else if(mode==4){ vec3 h=normalize(ld+v); float nl=dot(n,ld),nv=max(dot(n,v),.05),a=mix(.075,.030,hwet); f=nl>0.?vec3(frD(dot(ld,h),1.31)*ggxD(dot(n,h),a)*smithV(nl,nv,a)*nl*(1.-min(hfr*.6,.9))):vec3(0); }   // 濡れた面にのる朝日のきらめき
          else if(mode==3) f=hairF(M.alb,hT,v,ld,hj_-.5); else if(hid==EYE&&!hd){ f=bsdfCos(M,n,v,ld,false); f=mix(f,M.alb/PI*max(dot(hT,ld),0.)*1.5,neeO); vec3 h=normalize(ld+v); float nl=dot(n,ld); if(nl>0.) f+=.13*ggxD(dot(n,h),.066)*smithV(nl,max(dot(n,v),.05),.066)*nl; } else f=bsdfCos(M,n,v,ld,M.rough>=.25);
          sC=neeT*f*Le; sp=hp; if(mode==1) sp+=(dot(n,ld)>0.?n:-n)*4e-4; sd=ld; st=0.; sfree=mode==3?7e-4:(mode==1&&dot(n,ld)<0.?(hid==CLOTH?.006:.0022):0.); } }
      if(!ndone){ if(depth>=(uStudio>.5?4:5)){ ndone=true; L+=nth*AMB*.8; } float q=max(nth.x,max(nth.y,nth.z)); if(ev>5&&nmed!=FLESH){ float pr=clamp(q*1.1,.08,1.); if(rnd()>pr) ndone=true; else nth/=pr; } if(q<1e-3) ndone=true; }
      if(max(sC.x,max(sC.y,sC.z))>1e-4){ smask=cull(sp,sd,sm); state=SHAD; after=MARCH; }
      else if(ndone) finish=true;
      else { state=MARCH; ro=nro; rd=nrd; thr=nth; med=nmed; spec=nspec; tfree=nfree; tlen+=t; t=0.; steps=0; od=0.; mask=cull(ro,rd,FAR); tau=med==ICE?-log(max(rnd(),1e-6)):(med==FLESH?-log(max(rnd(),1e-6))*.00060:1e9); }
    }
    if(finish){ if(any(isnan(L))||any(isinf(L))) L=vec3(0); sL+=min(L,vec3(40)); sA+=A0; sN+=N0; sD+=min(fd,30.); fd=30.; n++; start=true; }
  }
  o0=vec4(sL,float(max(n,1))); o1=vec4(sA,sD); o2=vec4(sN,0.);
}
#endif
