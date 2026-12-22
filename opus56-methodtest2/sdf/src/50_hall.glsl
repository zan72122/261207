// ------------------------------------------------------------ 5 氷の広間（z に 3m ごとの繰り返し）
const float XC=3.05,XW=4.75,BAY=3.0,Z0=-.50,ZB=-9.2,ZF=6.6;   // 列柱・外壁・柱間・窓の中心・奥の壁・手前の壁
const float WW=.80,WS0=2.75,WSILL=.55;                          // 窓: 半幅・起拱点・腰壁
float bayZ(float z){ return z-Z0-BAY*floor((z-Z0)/BAY+.5); }     // 窓を中心とする柱間座標（柱は±1.5）
// 組紐模様: 原画の椅子と壁龕にある、上へ伸びて交差する帯
float knot(vec2 p,float s,out float ov){ p/=s; float x=abs(p.x); vec2 a=vec2(x,p.y);
  float c1=abs(length(a-vec2(-.52,.30))-1.02),c2=abs(length(a-vec2(0,1.02))-.26),c3=abs(length(p-vec2(sign(p.x)*.38,-.35))-.42); float d=c1; ov=sin(atan(a.y-.3,a.x+.52)*6.)*.5; if(c2<d){d=c2;ov=-ov;} d=min(d,c3); return d*s; }
float hallSnow(vec3 p,out int id,out float m){
  id=SNOW; m=0.; float z=bayZ(p.z),ax=abs(p.x);
  // 部屋の「中空」を組み合わせ、その裏返しを雪の躯体とする
  float nave=arch2(p.xy,2.72,3.35,.62), aisle=arch2(vec2(ax-3.95,p.y),.84,3.55,.45), arc=max(arch2(vec2(z,p.y),1.02,2.75,.55),abs(ax-3.0)-.9);
  float win=max(arch2(vec2(z,p.y),WW,WS0,.62),max(WSILL-p.y,abs(ax-XW)-.34));
  float in_=min(min(nave,aisle),min(arc,win)); float body=-in_; float dz=max(ZB-p.z,p.z-ZF); body=min(body,-dz);
  float bk=max(arch2(p.xy,2.15,2.7,.55),abs(p.z-ZB)-.35); body=max(body,min(bk,1e3)>0.?-1e3:body); if(bk<0.) body=max(body,-bk); 
  float d=body;
  // 横断アーチの肋と窓枠（雪氷の彫り物）
  float zc=abs(z)-1.5; float rib=max(abs(arch2(p.xy,2.72,3.35,.62)+.10)-.12,abs(zc)-.15); rib=max(rib,3.25-p.y); rib-=.012*sin(length(p.xy-vec2(0,3.35))*0.); 
  float fr=max(abs(arch2(vec2(z,p.y),WW,WS0,.62)-.075)-.07,abs(ax-4.76)-.09); fr=max(fr,WSILL-.05-p.y); fr=min(fr,max(abs(arch2(vec2(z,p.y),WW,WS0,.62)-.075)-.028,abs(ax-4.72)-.10));
  float afr=max(abs(arch2(vec2(z,p.y),1.02,2.75,.55)-.09)-.085,abs(ax-2.72)-.07); afr=max(afr,2.65-p.y);
  float bf=min(max(abs(arch2(p.xy,2.15,2.7,.55)-.14)-.13,p.z-ZB-.20),max(abs(arch2(p.xy,2.15,2.7,.55)-.14)-.045,p.z-ZB-.27));
  float sill=box(vec3(ax-4.70,p.y-.50,z),vec3(.16,.045,.95))-.01; float base=max(ax-9.,0.);
  float o=smin(min(min(rib,fr),min(afr,bf)),sill,.02); d=smin(d,o,.035);
  if(d<.08) d-=.010*vn(p*vec3(5.,6.,5.))+.0045*vn(p*17.)+.0018*vn(p*46.);           // 手で押し固めた雪肌
  // 組紐の飾り: 外壁の窓の上半分と奥の壁
  { float ov; float k=knot(vec2(z,p.y-2.55),.74,ov); vec2 e=vec2(k-.034,abs(ax-4.60-.028*ov)-.040); float t=length(max(e,0.))+min(max(e.x,e.y),0.)-.012; t=max(t,arch2(vec2(z,p.y),WW,WS0,.62)-.03); t=min(t,max(max(abs(z)-.030,abs(ax-4.60)-.035),max(p.y-2.0,WSILL-p.y))-.01);
    t=min(t,max(max(abs(p.y-1.62)-.028,abs(ax-4.60)-.035),abs(z)-.82)-.01); if(t<d){ d=t; id=CARVED; } }
  { float ov; float k=knot(vec2(p.x,p.y-2.35),1.95,ov); vec2 e=vec2(k-.075,abs(p.z-ZB-.17-.06*ov)-.075); float t=length(max(e,0.))+min(max(e.x,e.y),0.)-.02; t=max(t,arch2(p.xy,2.15,2.7,.55)); if(t<d){ d=t; id=CARVED; } }
  return d; }
// 床の雪: 熊手の目（原画の広間の床）＋水の通り道をえぐる
float streamX(float z){ return -.10+.30*sin(z*1.25+.25)+.10*sin(z*2.9+1.); }
float streamD(vec2 q){ float w=.17+.05*sin(q.y*3.1)+.03*sin(q.y*7.7+q.x*4.); float s=abs(q.x-streamX(q.y))*.88-w; s=max(s,-.55-q.y); float pd=length((q-vec2(-.18,-.62))*vec2(.80,1.12))-.52-.05*sin(atan(q.y+.62,q.x+.18)*5.+1.); s=smin(s,pd,.28);
  float p2=length((q-vec2(.30,2.35))*vec2(.62,1.))-.40; s=smin(s,p2,.35); float p3=length((q-vec2(-1.75,.70))*vec2(.85,1.))-.42; s=smin(s,p3,.30); return s; }   // 水際からの距離（負が水）
float gShore;
float floorSnow(vec3 p){ gShore=1e3; float d=p.y; if(d>.10) return d-.05; vec2 q=p.xz; float s=1.; if(abs(q.x)<3.2&&q.y>-2.&&q.y<4.8) s=streamD(q); gShore=s;
  float a=.55*sin(q.x*.55+1.)+.35*sin(q.y*.8); float rk=sin((q.y*cos(a*.45)+q.x*sin(a*.45)+.10*sin(q.x*1.7))*2.*PI/.052); float far=smoothstep(.10,.55,s);
  float h=.0045*rk*far*(.6+.5*vn2(q*2.3))+.012*vn2(q*1.7)+.004*vn2(q*9.)*(.4+.6*(1.-far)); h+=.030*exp(-pow((s-.10)/.09,2.))*(.7+.5*vn2(q*4.)); h-=.075*smoothstep(.035,-.12,s);
  return (d-h)*.80; }
// 氷の柱: 切り出した角柱を積み、面取りと柱頭の繰形をつける（誘電体）
float columns(vec3 p){ float z=abs(bayZ(p.z))-1.5,x=abs(p.x)-2.98; vec3 q=vec3(x,p.y,z); if(p.z<ZB+.3||p.z>ZF-.3) return 1.; float b=max(abs(x),abs(z)); if(b>.75) return b-.55; 
  float d=box(q-vec3(0,1.35,0),vec3(.155,1.35,.155)); d=max(d,(abs(x)+abs(z)-.262)*.7071); d-=.006; float j=abs(fract((p.y-.42)/.58)-.5)*.58; d+=.007*smoothstep(.012,.0,.29-j); 
  float cap=min(box(q-vec3(0,2.70,0),vec3(.250,.050,.250)),min(box(q-vec3(0,2.60,0),vec3(.205,.035,.205)),box(q-vec3(0,2.52,0),vec3(.180,.022,.180))))-.010; float bs=min(box(q-vec3(0,.10,0),vec3(.260,.11,.260)),box(q-vec3(0,.27,0),vec3(.210,.045,.210)))-.012;
  d=smin(d,min(cap,bs),.022); if(d<.05) d+=.0045*vn(vec3(q.x*7.,q.y*1.6,q.z*7.)+floor(p.z/3.))+.0012*vn(vec3(q.xz*28.,q.y*5.)); return d; }
// 氷のシャンデリア: 二重の輪、S字の腕、涙形の結晶（極座標の繰り返し）
const vec3 CO=vec3(-.10,3.72,-2.35);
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
