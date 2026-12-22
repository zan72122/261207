// ------------------------------------------------------------ 5 氷の広間（z に 3m ごとの繰り返し）
const float XC=3.05,XW=4.75,BAY=3.0,Z0=-.50,ZB=-9.2,ZF=6.6;   // 列柱・外壁・柱間・窓の中心・奥の壁・手前の壁
const float WW=.80,WS0=2.75,WSILL=.55;                          // 窓: 半幅・起拱点・腰壁
float bayZ(float z){ return z-Z0-BAY*floor((z-Z0)/BAY+.5); }     // 窓を中心とする柱間座標（柱は±1.5）
// 窓の桟（2D）: 雪の結晶の円花窓＋小尖頭アーチ＋原画の組紐。戻り値=帯の芯からの距離−半幅、ov=前後の重なり
float flake(vec2 p,float r){ float a=atan(p.x,p.y); a=abs(mod(a+PI/6.,PI/3.)-PI/6.); vec2 q=length(p)*vec2(sin(a),cos(a))/r; float d=max(abs(q.x),q.y-.94); for(int i=0;i<3;i++){ float y=.30+.21*float(i),L=(i==1?.27:.19); vec2 k=q-vec2(0,y); float h=clamp(dot(k,vec2(.80,.60)),0.,L); d=min(d,length(k-vec2(.80,.60)*h)); } d=min(d,abs(max(q.x*.866+q.y*.5,q.y)-.17)); return d*r; }
float band(float y,float p,float A){ return A*cos(y*p); }
float tracery(vec2 p,float S,out float ov){ ov=0.; vec2 a=vec2(abs(p.x),p.y); float d;
  if(S>1.){ d=abs(length(p-vec2(0,4.03))-.80)-.052; d=min(d,abs(length(p-vec2(0,4.03))-.655)-.018); if(length(p-vec2(0,4.03))<.66) d=min(d,flake(p-vec2(0,4.03),.64)-.021);
    vec2 l=vec2(abs(a.x-1.05),p.y); d=min(d,abs(arch2(l,.92,2.08,.62))-.042); d=min(d,abs(length(a-vec2(1.05,2.88))-.235)-.026); d=min(d,abs(length(a-vec2(1.50,3.42))-.27)-.028); d=min(d,max(a.x-.048,p.y-3.25)); d=min(d,flake(a-vec2(1.05,2.88),.22)-.012);
    float x=a.x-1.05,w=.46*sin((p.y-.42)*1.72); if(p.y<2.62){ float s1=abs(x-w)*.80-.024,s2=abs(x+w)*.80-.024; float m=min(s1,s2); if(m<d){ d=m; ov=(s1<s2?1.:-1.)*cos((p.y-.42)*.86*2.); } } d=min(d,max(abs(x)-.0,p.y-0.)*0.+1e3); }
  else { d=abs(length(p-vec2(0,3.22))-.315)-.026; if(length(p-vec2(0,3.22))<.31) d=min(d,flake(p-vec2(0,3.22),.30)-.013); d=min(d,abs(arch2(vec2(abs(a.x-.395),p.y),.365,2.30,.55))-.024); d=min(d,max(a.x-.026,p.y-2.92)); d=min(d,abs(p.y-1.62)-.020); 
    float x=a.x-.395,w=.19*sin((p.y-1.62)*4.4); if(p.y<2.55&&p.y>1.62){ float s1=abs(x-w)*.78-.012,s2=abs(x+w)*.78-.012; float m=min(s1,s2); if(m<d){ d=m; ov=(s1<s2?1.:-1.)*cos((p.y-1.62)*4.4); } } }
  return d; }
float hallSnow(vec3 p,out int id,out float m){
  id=SNOW; m=0.; float z=bayZ(p.z),ax=abs(p.x);
  // 部屋の「中空」を組み合わせ、その裏返しを雪の躯体とする
  float nave=arch2(p.xy,2.72,3.35,.62), aisle=arch2(vec2(ax-3.95,p.y),.84,3.55,.45), arc=max(min(arch2(vec2(z,p.y),1.27,2.80,.45),p.y-2.80),abs(ax-3.0)-.9);
  float win=max(arch2(vec2(z,p.y),WW,WS0,.62),max(WSILL-p.y,abs(ax-XW)-.34));
  float in_=min(min(nave,aisle),min(arc,win)); float body=-in_; float dz=max(ZB-p.z,p.z-ZF); body=min(body,-dz);
  float bk=max(max(arch2(p.xy,2.15,2.7,.55),.34-p.y),abs(p.z-ZB)-.35); body=max(body,min(bk,1e3)>0.?-1e3:body); if(bk<0.) body=max(body,-bk); 
  float d=body;
  // 横断アーチの肋と窓枠（雪氷の彫り物）
  float zc=abs(z)-1.5; float rib=max(abs(arch2(p.xy,2.72,3.35,.62)+.10)-.12,abs(zc)-.15); rib=max(rib,3.25-p.y); rib-=.012*sin(length(p.xy-vec2(0,3.35))*0.); 
  float fr=max(abs(arch2(vec2(z,p.y),WW,WS0,.62)-.075)-.07,abs(ax-4.76)-.09); fr=max(fr,WSILL-.05-p.y); fr=min(fr,max(abs(arch2(vec2(z,p.y),WW,WS0,.62)-.075)-.028,abs(ax-4.72)-.10));
  float av=arch2(vec2(z,p.y),1.27,2.80,.45); float afr=max(abs(av-.075)-.07,abs(ax-2.72)-.07); afr=min(afr,max(abs(av-.05)-.03,abs(ax-2.72)-.10)); afr=max(afr,2.80-p.y);
  float bf=min(max(abs(arch2(p.xy,2.15,2.7,.55)-.14)-.13,p.z-ZB-.20),max(abs(arch2(p.xy,2.15,2.7,.55)-.14)-.045,p.z-ZB-.27));
  float sill=box(vec3(ax-4.70,p.y-.50,z),vec3(.16,.045,.95))-.01; float base=max(ax-9.,0.);
  float o=smin(min(min(rib,fr),min(afr,bf)),sill,.02); d=smin(d,o,.035);
  if(d<.08) d-=.0085*vn(p*vec3(3.1,3.7,3.1))+.0026*vn(p*13.)+.0009*vn(p*41.);           // 手で押し固めた雪肌
  // 窓の桟
  if(ax>4.2){ float ov; float k=tracery(vec2(z,p.y),.8,ov); vec2 e=vec2(k,abs(ax-4.62-.022*ov)-.032); float t=length(max(e,0.))+min(max(e.x,e.y),0.)-.010; t=max(t,arch2(vec2(z,p.y),WW,WS0,.62)-.03); if(t<d){ d=t; id=CARVED; } }
  if(p.z<ZB+1.){ float ov; float k=tracery(p.xy,2.,ov); vec2 e=vec2(k,abs(p.z-ZB-.15-.045*ov)-.060); float t=length(max(e,0.))+min(max(e.x,e.y),0.)-.016; t=max(t,arch2(p.xy,2.15,2.7,.55)); if(t<d){ d=t; id=CARVED; } 
    t=box(p-vec3(0,.16,ZB+.02),vec3(2.7,.20,.42))-.02; if(t<d){ d=t; id=SNOW; } }
  return d; }
// つらら: 列柱のアーチの下端に、長さの不揃いな円錐を並べる
float icicles(vec3 p){ float z=bayZ(p.z),ax=abs(p.x)-2.72; if(abs(ax)>.30||p.y<2.5||abs(z)>1.35||p.z<ZB+1.||p.z>ZF-1.) return max(max(abs(ax)-.12,2.75-p.y),.12); const float P=.075; float i=floor(p.z/P); float d=.12; 
  for(int k=0;k<2;k++){ float j=i+(fract(p.z/P)>.5?float(k):-float(k)); float zc=(j+.5)*P,h=h11(j*1.3+(p.x>0.?50.:0.)),h2=h11(j*2.9+7.); float zz=bayZ(zc+.4*P*(h2-.5)); if(abs(zz)>1.22) continue; float c=.45*1.27,R=1.27+c; float top=2.80+sqrt(max(R*R-(abs(zz)+c)*(abs(zz)+c),0.)); float L=.05+.30*h*h*h; vec3 q=vec3(ax-.05*(h2-.5),p.y-top-.01,z-zz); float t=sat(-q.y/L); float r=.016*(1.-t*.92)*(.6+.6*h); r+=.0014*sin(q.y*95.)*(1.-t); float e=length(vec3(q.x,q.y+t*L,q.z))-r; d=min(d,e); }
  return d*.9; }
// 床の雪: 熊手の目（原画の広間の床）＋水の通り道をえぐる
float streamX(float z){ return -.10+.30*sin(z*1.25+.25)+.10*sin(z*2.9+1.); }
float streamD(vec2 q){ float w=.17+.05*sin(q.y*3.1)+.03*sin(q.y*7.7+q.x*4.); float s=abs(q.x-streamX(q.y))*.88-w; s=max(s,-.55-q.y); float pd=length((q-vec2(-.30,-.62))*vec2(.84,1.12))-.50-.05*sin(atan(q.y+.62,q.x+.30)*5.+1.); pd=smin(pd,length(q-vec2(-.31,-1.20))-.12,.20); s=smin(s,pd,.28);
  float p2=length((q-vec2(.30,2.35))*vec2(.62,1.))-.40; s=smin(s,p2,.35); float p3=length((q-vec2(-1.75,.70))*vec2(.85,1.))-.42; s=smin(s,p3,.30); return s; }   // 水際からの距離（負が水）
float gShore;
float floorSnow(vec3 p){ gShore=1e3; float d=p.y; if(d>.42) return d-.39; vec2 q=p.xz; float s=1.; if(abs(q.x)<3.2&&q.y>-2.&&q.y<4.8) s=streamD(q); gShore=s; if(d>.10) return d-.05;   // 岸までの距離は花の背丈の上まで必ず求める
  float a=.55*sin(q.x*.55+1.)+.35*sin(q.y*.8); float rk=sin((q.y*cos(a*.45)+q.x*sin(a*.45)+.10*sin(q.x*1.7))*2.*PI/.052); float far=smoothstep(.10,.55,s);
  float h=.0045*rk*far*(.6+.5*vn2(q*2.3))+.012*vn2(q*1.7)+.004*vn2(q*9.)*(.4+.6*(1.-far)); h+=.030*exp(-pow((s-.10)/.09,2.))*(.7+.5*vn2(q*4.)); h-=.075*smoothstep(.035,-.12,s);
  return (d-h)*.80; }
// 氷の柱: 切り出した角柱を積み、面取りと柱頭の繰形をつける（誘電体）
float gCore;    // 角柱の芯に閉じ込められた白い気泡の筋
float gJoint;   // 継ぎ目と台・柱頭に積もる霜
float columns(vec3 p){ gJoint=0.; gCore=0.; float z=abs(bayZ(p.z))-1.5,x=abs(p.x)-2.98; vec3 q=vec3(x,p.y,z); if(p.z<ZB+.3||p.z>ZF-.3) return 1.; float b=max(abs(x),abs(z)); if(b>.75) return b-.55; 
  float d=box(q-vec3(0,1.35,0),vec3(.165,1.35,.165)); d=max(d,(abs(x)+abs(z)-.280)*.7071); d-=.006; float j=abs(fract((p.y-.42)/.58)-.5)*.58; d+=.009*smoothstep(.016,.0,.29-j); 
  float cap=min(box(q-vec3(0,2.70,0),vec3(.250,.050,.250)),min(box(q-vec3(0,2.60,0),vec3(.205,.035,.205)),box(q-vec3(0,2.52,0),vec3(.180,.022,.180))))-.010; float bs=min(box(q-vec3(0,.10,0),vec3(.260,.11,.260)),box(q-vec3(0,.27,0),vec3(.210,.045,.210)))-.012;
  float ds=d; d=smin(d,min(cap,bs),.022); if(d<.05){ vec3 k=q+vec3(0,0,floor(p.z/3.)*3.7+step(0.,p.x)*9.); d+=.0070*vn(vec3(k.x*6.,k.y*1.5,k.z*6.))+.0016*vn(vec3(k.xz*24.,k.y*3.)); float n=vn(vec3(k.xz*9.,k.y*6.)),n2=vn(k*31.); float jd=.29-j; gJoint=1.25*smoothstep(.026,.008,jd+.008*n2)*step(.35,p.y)*step(p.y,2.5)+.55*smoothstep(.10,.55,n+.35*n2)*smoothstep(.55,.10,jd)*.5; gJoint=max(gJoint,.75*smoothstep(.20,.06,p.y+.05*n)); gJoint=max(gJoint,.5*smoothstep(2.60,2.74,p.y+.02*n2));
    if(d<0.){ vec2 cc=q.xz+.035*vec2(vn(vec3(k.y*2.1,1.,2.)),vn(vec3(k.y*2.1,7.,3.))); gCore=16.*exp(-dot(cc,cc)/(.0022+.0016*n))*smoothstep(-.35,.45,vn(vec3(k.xz*8.,k.y*2.3+floor((p.y-.42)/.58)*5.)))+3.*smoothstep(.35,.8,vn(vec3(k.x*22.,k.y*2.,k.z*22.))); } }
  return d; }
// 氷のシャンデリア: 二重の輪、S字の腕、涙形の結晶（極座標の繰り返し）
const vec3 CO=vec3(0.,3.55,-2.60);
float crystal(vec3 p,float r,float h){ p.y+=h; float a=atan(p.x,p.z); a=abs(mod(a+PI/6.,PI/3.)-PI/6.); float q=length(p.xz)*cos(a); float d=max((q+.42*(p.y-h*.35)-r*.98)*.92,(q-.16*(p.y+h)-0.)*.98); return max(d,(q+p.y*.9-h)*.74); }
float chandelier(vec3 p,out float fl,out float gd){ fl=1e3; gd=1e3; vec3 q=p-CO; float rr=length(q.xz); float bd=max(rr-1.05,max(q.y-3.,-q.y-.65)); if(bd>.15) return bd; 
  float d=1e3; gd=max(rr-.012,-q.y+.60); 
  for(int k=0;k<2;k++){ float R=k==0?.86:.50,y0=k==0?0.:.42,N=k==0?12.:8.; float an=atan(q.x,q.z),sc=2.*PI/N,i=floor(an/sc+.5),a=an-i*sc; vec3 l=vec3(rr*sin(a),q.y-y0,rr*cos(a)-R); 
    d=min(d,length(vec2(length(vec2(l.x*0.+rr-R,l.y))-.024,0.))); vec3 s=vec3(abs(l.x),l.yz);
    float ar=bez(l,vec3(0,.02,-R*.92),vec3(0,-.34,-R*.35),vec3(0,.05,.055)).x-.015; d=smin(d,ar,.02);
    d=smin(d,length(vec2(length(l.xz-vec2(0,.055)),0.)-0.)*0.+box(l-vec3(0,.075,.055),vec3(.030,.008,.030))-.008,.015); d=min(d,rcone(l,vec3(0,.085,.055),vec3(0,.175,.055),.017,.015)); vec3 f=l-vec3(0,.222,.055); f.y*=.55; fl=min(fl,(length(f+vec3(0,0,0)*f.y)-.0165-.010*0.)*.9);
    d=min(d,crystal(l-vec3(0,-.05,0),.034,.075)); float hx=rr*sc*.5; vec3 g=vec3(rr*(abs(a)-sc*.5),l.y,rr-R); d=min(d,crystal(g-vec3(0,-.03,0),.022,.052)); 
    float ca=-.02-.16*(1.-pow(a/(sc*.5),2.)); vec3 b=vec3(l.x-.036*floor(l.x/.036+.5),l.y-ca-.05,l.z*1.-.0); d=min(d,length(b*vec3(1.,.9,1.))-.0125); d=min(d,crystal(l-vec3(0,-.17,.0),.026,.070)); }
  vec3 c=q-vec3(0,.02,0); d=min(d,crystal(c-vec3(0,-.10,0),.085,.21)); d=smin(d,length(c-vec3(0,.05,0))-.07,.04); d=smin(d,length(c-vec3(0,.42,0))-.055,.04); d=smin(d,rcone(c,vec3(0,.05,0),vec3(0,.62,0),.028,.020),.03);
  return d*.9; }
