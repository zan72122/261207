// 白い中庭の外に広がる庭：黄楊の生垣の幾何学庭園、糸杉の並木、円錐の刈り込み。遠くは空の円筒の絵へ溶ける
const GAR={P:24,Y:-1.5,H:.85};
// 庭の間取り（24m 角で繰り返す）。返り値 x=高さ(m) y=種類（0 芝 1 砂利 2 生垣 3 花）
const G_PLAN=`
vec2 plan(vec2 p){vec2 a=abs(mod(p+12.,24.)-12.),w=12.-a;float M=max(w.x,w.y),m=min(w.x,w.y),r=length(w);vec2 o=vec2(.03,0.);
 if(M>9.9||m<.80&&r>3.9||r>3.7&&r<4.9)o=vec2(0.,1.);
 if(M>9.10&&M<9.78&&m>1.15)o=vec2(.78,2.);
 if(M>7.35&&M<7.75&&m>1.6||r>5.55&&r<5.95&&m>1.6&&M<7.5)o=vec2(.46,2.);
 if(r>3.05&&r<3.55)o=vec2(.50,2.);if(r<=2.85)o=vec2(.26,3.);if(r<1.15)o=vec2(.03,0.);
 vec2 q=w-vec2(6.0,6.0);if(length(q)<.80)o=vec2(.24,3.);return o;}`;
const PLHF=`in vec2 uv;out vec4 o;${G_NOISE}${G_PLAN}
void main(){vec2 p=uv*24.;float h=0.;for(int i=0;i<4;i++){vec2 j=vec2(float(i&1),float(i>>1))-.5;h+=plan(p+j*.018).x;}h*=.25;vec2 k=plan(p);vec3 P=vec3(p,0.);
 // 刈り込んだ面にも葉のでこぼこ。端がつながるよう、24m で一周する座標で引く
 float n=k.y>2.5?vn(vec3(mod(p,24.)*13.,3.)):vn(vec3(mod(p,24.)*17.,1.));if(k.y>1.5)h*=.80+.20*n+(k.y>2.5?.25*(vn(vec3(mod(p,24.)*5.,7.))-.5):0.);o=vec4(clamp(h/.85,0.,1.),k.y/3.,n,1.);}`;
const PLCF=`in vec2 uv;out vec4 o;uniform sampler2D uT;uniform vec3 uSunD;${G_COL}${G_NOISE}
float H(vec2 u){return textureLod(uT,u,0.).r*.85;}
void main(){vec2 p=uv*24.;vec4 t=textureLod(uT,uv,0.);float h=t.r*.85,k=t.g*3.;
 float s=1.;vec2 dr=uSunD.xz/uSunD.y;for(int i=1;i<=16;i++){float e=.85*float(i)/16.;s=min(s,1.-smoothstep(.0,.07,H(uv+dr*(e-h)*step(h,e)/24.)-e));}
 float ao=0.;for(int i=0;i<8;i++){float a=float(i)*.785;ao+=clamp((H(uv+vec2(cos(a),sin(a))*.30/24.)-h)*1.6,0.,1.);}ao=1.-.55*ao/8.;
 float f=fbm(vec3(p*.7,1.)),g=vn(vec3(p*26.,4.)),g2=vn(vec3(p*61.,9.));vec3 c;
 // 芝：刈った跡の淡い縞
 vec3 lawn=mix(lch(.72,.088,124.),lch(.79,.092,117.),smoothstep(.3,.7,f)+.18*(step(.5,fract(p.x/1.6))-.5))*(.86+.18*g+.10*g2);
 vec3 grav=lch(.83,.030,84.)*(.90+.12*g2+.08*g);
 vec3 box=mix(lch(.54,.064,138.),lch(.70,.086,122.),clamp(t.b*.9+(g2-.5)*.7,0.,1.));
 // 花：白と淡い杏色。中庭の色と競わない
 float b1=vn(vec3(p*9.,2.)),b2=vn(vec3(p*23.,6.));vec3 flo=mix(mix(lch(.50,.070,138.),lch(.62,.080,126.),g),mix(lch(.92,.020,85.),lch(.86,.050,55.),step(.55,b1)),smoothstep(.52,.62,b2));
 c=k<.5?lawn:k<1.5?grav:k<2.5?box:flo;
 vec3 L=mix(vec3(.50,.58,.70),vec3(1.10,1.04,.94),s)*ao;o=vec4(sqrt(clamp(c*L,0.,1.)),t.r);}`;
const GRF=`in vec3 vD;out vec4 o;uniform sampler2D uGar;uniform vec3 uEye,uSunD,uHz;uniform float uPix;uniform int uN;${G_COL}${G_NOISE}
void main(){vec3 d=normalize(vD);if(d.y>-.006)discard;float E=uEye.y+1.5,tb=E/-d.y,ds=tb*length(d.xz);if(ds>210.)discard;
 vec2 pb=uEye.xz+d.xz*tb;vec2 hd=d.xz/max(length(d.xz),1e-4),sd=vec2(-hd.y,hd.x);float a=tb*uPix/24.,al=min(a/max(-d.y,.02),a*14.);vec2 gx=sd*a,gy=hd*al;float lod=log2(max(a*2048.,1.))+.6;
 // 生垣の高さぶん、目線の先を少しずつ下りて当たる所を探す
 float dt=min(.85/-d.y,tb),st=dt/float(max(uN-1,1)),t=tb-dt+st*(h13(vec3(gl_FragCoord.xy,1.))-.5)*.6,h=0.,hp=0.,H=0.,Hp=0.;float nr=uN>0?1.-smoothstep(24.,42.,ds):0.;bool hit=false;
 if(nr>0.)for(int i=0;i<uN;i++){vec2 p=uEye.xz+d.xz*t;h=E+d.y*t;H=textureLod(uGar,p/24.,lod).a*.85*nr;if(H>=h){hit=true;break;}hp=h;Hp=H;t+=st;}
 vec2 p=pb;float sde=0.;if(hit){float lo=t-st,hi=t;for(int i=0;i<3;i++){float m=(lo+hi)*.5;H=textureLod(uGar,(uEye.xz+d.xz*m)/24.,lod).a*.85*nr;if(H>=E+d.y*m)hi=m;else lo=m;}t=hi;p=uEye.xz+d.xz*t;h=E+d.y*t;H=textureLod(uGar,(p+hd*.10)/24.,lod).a*.85;sde=smoothstep(.05,.16,H-h)*nr;}
 vec4 c4=textureGrad(uGar,p/24.,gx,gy);vec3 c=c4.rgb*c4.rgb;
 if(sde>0.){float n=vn(vec3(dot(p,sd)*14.,h*16.,dot(p,hd)*3.)),li=smoothstep(-.5,.9,dot(-hd,normalize(uSunD.xz)));vec3 g=mix(lch(.46,.056,144.),lch(.64,.084,124.),clamp(.15+.35*n+.55*li,0.,1.))*(.62+.45*clamp(h/max(H,.1),0.,1.));c=mix(c,g,sde);}
 c*=1.62*vec3(1.03,1.,.95);float fg=1.-exp(-ds/95.);c=mix(c,uHz,fg*.88);o=vec4(develop(c),1.)*(1.-smoothstep(70.,170.,ds));}`;
// 木：目線へ向く板に、丸みと葉の影を描く。kind 0 糸杉 1 円錐の刈り込み 2 影
const TRV=`layout(location=0)in vec4 iA;layout(location=1)in vec4 iB;uniform mat4 uVP;uniform vec3 uEye,uSunD;out vec2 vQ;out vec3 vR,vS;flat out vec4 vB;out float vDs;
void main(){vec2 q=vec2(float(gl_VertexID&1)*2.-1.,float(gl_VertexID>>1));vec3 b=vec3(iA.x,-1.5,iA.y);vec3 p;vec2 v=normalize(b.xz-uEye.xz);vec3 r=vec3(-v.y,0.,v.x);
 if(iB.x>1.5){vec2 s=-uSunD.xz/uSunD.y;vec2 e=normalize(s);p=b+vec3(s.x,0.,s.y)*iA.z*q.y*1.02+vec3(-e.y,0.,e.x)*q.x*iA.w*1.2;}else p=b+r*q.x*iA.w*1.25+vec3(0.,iA.z*q.y*1.03,0.);
 vQ=vec2(q.x*(iB.x>1.5?1.2:1.25),q.y*(iB.x>1.5?1.02:1.03));vR=r;vS=vec3(v.x,0.,v.y);vB=iB;vDs=length(b.xz-uEye.xz);gl_Position=uVP*vec4(p,1.);gl_Position.z=gl_Position.w*.99998;}`;
const TRF=`in vec2 vQ;in vec3 vR,vS;flat in vec4 vB;in float vDs;out vec4 o;uniform vec3 uSunD,uHz;${G_COL}${G_NOISE}
float prof(float q,float k){q=clamp(q,0.,1.);return k<.5||k>1.5&&vB.z<.5?pow(max(sin(pow(q*.97+.02,.60)*3.1416),0.),.72)*(1.-.10*q):(1.-q)*(1.02)+.03;}
void main(){float x=vQ.x,q=vQ.y,k=vB.x,sd=vB.y*31.;float fq=fwidth(x);
 if(k>1.5){float w=prof(q,k);float a=smoothstep(w+.10+q*.25,w-.08-q*.20,abs(x))*smoothstep(1.02,.9,q)*.62*(1.-smoothstep(70.,150.,vDs));o=vec4(develop(lch(.50,.060,150.)*.62)*a,a);if(a<.004)discard;return;}
 float cy=1.-min(k,1.),fr=clamp(1.4-fq*9.,0.,1.);
 // 葉の房：糸杉は上へ撫でつけた細い炎、刈り込みは細かい粒
 vec3 np=vec3(x*mix(9.,3.6,cy),q*mix(12.,17.,cy)-abs(x)*2.6*cy,sd);float n1=vn(np)*.62+vn(np*2.13+3.1)*.38,n2=fr<=0.?.5:vn(vec3(x*mix(26.,15.,cy),q*mix(30.,52.,cy)-abs(x)*7.*cy,sd+4.));
 float w0=prof(q,k);if(abs(x)>w0*1.35+.03)discard;float w=w0*(1.+mix(.10,.42,cy)*(n1-.5)+mix(.04,.16,cy)*(n2-.5)*fr);float a=smoothstep(w+fq*.8,w-fq*.8-.015,abs(x))*step(0.,q);if(a<.004)discard;
 float s=clamp(x/max(w,.02),-1.,1.);vec3 N=normalize(vR*s-vS*sqrt(max(1.-s*s,0.))+vec3(0.,mix(.45,.18,cy),0.)+(n2-.5)*.9*fr*vR+(n1-.5)*vec3(0.,1.1,0.));
 float li=max(dot(N,uSunD),0.),bk=pow(abs(s),5.)*max(dot(vS,normalize(vec3(uSunD.x,0.,uSunD.z))),0.);float tf=smoothstep(.25,.75,n1*.6+n2*.4*fr+.2*(1.-fr));
 vec3 c=mix(lch(.41,.046,150.),lch(.54,.070,136.),tf)*(.60+.35*N.y+.12*q)*vec3(.92,1.,1.10)+lch(.62,.094,120.)*(li*.95*(.45+.75*tf)+bk*.55);
 c*=mix(.62,1.,smoothstep(0.,.10,q));float fg=1.-exp(-vDs/115.);c=mix(c*1.30,uHz,fg*.85);o=vec4(develop(c)*a,a);}`;
/* 木の置き場所。意味マップも同じ関数で数える */function gardenTrees(){
    // 並木は中庭の正面と左の軸に沿い、遠くに数本ずつの群れ。中庭の開口から見て混みすぎない間隔で
    let s=11;const R=()=>{s=(s*16807)%2147483647;return s/2147483647;};const L=[];const cy=(x,z,h)=>L.push({x,z,h,r:h*(.088+.022*R()),k:0,s:R()});
    for(let i=0;i<8;i++)for(const e of[-1,1]){const d=25+i*12;cy(e*3.1,-d,6.6+R()*1.6);cy(-d,e*3.1,6.6+R()*1.6);if(i<5){cy(e*3.1,d+6,6.6+R());cy(d+6,e*3.1,6.6+R());}}
    for(let i=0;i<30;i++){const a=R()*6.283,d=58+R()*74,x=Math.sin(a)*d,z=Math.cos(a)*d;if(Math.abs(x)<9||Math.abs(z)<9)continue;const n=1+(R()*3|0);for(let j=0;j<n;j++)cy(x+(R()-.5)*6,z+(R()-.5)*6,6+R()*5);}
    // 円錐の刈り込み：生垣の角と、丸い花壇の真ん中
    for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){const cx=i*24+12,cz=j*24+12,d=Math.hypot(cx,cz);if(d>84)continue;if(Math.max(Math.abs(cx),Math.abs(cz))>13)L.push({x:cx,z:cz,h:2.7,r:.78,k:1,s:R()});for(const a of[-1,1])for(const b of[-1,1]){const x=cx+a*9.44,z=cz+b*9.44;if(Math.max(Math.abs(x),Math.abs(z))>14&&Math.hypot(x,z)<62)L.push({x,z,h:1.75,r:.52,k:1,s:R()});}}
    return L;}
class Garden{
  constructor(W){this.W=W;const G=W.G,g=W.g;this.pr={h:G.prog(QVS,PLHF),c:G.prog(QVS,PLCF),gr:G.prog(SKYVS,GRF),tr:G.prog(TRV,TRF)};
    const th=G.tex(1024,1024,g.RGBA8,g.RGBA,g.UNSIGNED_BYTE,null,{rep:1}),fh=G.fbo(th);W.quad(this.pr.h,fh,1024,1024,{});
    this.t=G.tex(2048,2048,g.RGBA8,g.RGBA,g.UNSIGNED_BYTE,null,{rep:1,mip:1,aniso:8});const f=G.fbo(this.t);W.quad(this.pr.c,f,2048,2048,{uT:th,uSunD:W.sunD});g.bindTexture(g.TEXTURE_2D,this.t.t);g.generateMipmap(g.TEXTURE_2D);
    g.deleteFramebuffer(fh);g.deleteTexture(th.t);g.deleteFramebuffer(f);
    const L=gardenTrees();this.L=L;this.n=L.length;this.d=new Float32Array(this.n*2*8);this.v=g.createVertexArray();g.bindVertexArray(this.v);this.b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,this.b);g.bufferData(g.ARRAY_BUFFER,this.d.byteLength,g.DYNAMIC_DRAW);for(let i=0;i<2;i++)G.attr(i,this.b,4,g.FLOAT,false,32,i*16,1);g.bindVertexArray(null);
    this.hz=[0,1,2].map(i=>lch(.87,.022,135)[i]*1.44);}
  draw(VP,cam,W_){const W=this.W,g=W.g,G=W.G,e=cam.e,u={uVP:VP,uInv:inv4(VP),uEye:e,uSunD:W.sunD,uHz:this.hz,uGar:this.t,uPix:W.pix,uN:W.q.ms>=4?(W.q.sh<6?14:11):W.q.sh?8:0,uExp:W.exp};
    g.depthMask(false);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);G.use(this.pr.gr,u);G.fsq();
    // 影を先に、木は遠い順に。目線が 0.5m 動くまでは並べ替えない
    if(!this.e||v3.len(v3.sub(e,this.e))>.5){this.e=e.slice();const d=this.d,L=this.L;for(const t of L)t.q=Math.hypot(t.x-e[0],t.z-e[2]);L.sort((a,b)=>b.q-a.q);let i=0;for(const s of[1,0])for(const t of L){d.set([t.x,t.z,t.h,t.r,s?2:t.k,t.s,t.k,0],i);i+=8;}g.bindBuffer(g.ARRAY_BUFFER,this.b);g.bufferSubData(g.ARRAY_BUFFER,0,d);}
    G.use(this.pr.tr,u);g.bindVertexArray(this.v);g.drawArraysInstanced(g.TRIANGLE_STRIP,0,4,this.n*2);g.disable(g.BLEND);g.depthMask(true);}
}
