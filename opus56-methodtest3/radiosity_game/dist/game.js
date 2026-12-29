'use strict';
// 下回り：行列、WebGL2 の小道具、入れ物の読み出し

const clamp=(x,a,b)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,sstep=(a,b,x)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);},wrapA=a=>{a=(a+Math.PI)%(2*Math.PI);if(a<0)a+=2*Math.PI;return a-Math.PI;};
const v3={add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul:(a,s)=>[a[0]*s,a[1]*s,a[2]*s],mad:(a,b,s)=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len:a=>Math.hypot(a[0],a[1],a[2]),nrm:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return[a[0]/l,a[1]/l,a[2]/l];},cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],mix:(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]};
const M4={ // 列優先
 mul(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s;}return o;},
 persp(fy,as,n,f){const t=1/Math.tan(fy/2),o=new Float32Array(16);o[0]=t/as;o[5]=t;o[10]=-(f+n)/(f-n);o[11]=-1;o[14]=-2*f*n/(f-n);return o;},
 look(e,t,up=[0,1,0]){const z=v3.nrm(v3.sub(e,t)),x=v3.nrm(v3.cross(up,z)),y=v3.cross(z,x);return new Float32Array([x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-v3.dot(x,e),-v3.dot(y,e),-v3.dot(z,e),1]);},
 ortho(l,r,b,t,n,f){return new Float32Array([2/(r-l),0,0,0,0,2/(t-b),0,0,0,0,-2/(f-n),0,-(r+l)/(r-l),-(t+b)/(t-b),-(f+n)/(f-n),1]);},
 pt(m,p){const w=m[3]*p[0]+m[7]*p[1]+m[11]*p[2]+m[15];return[(m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12])/w,(m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13])/w,(m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14])/w,w];}};
// OKLCH → 線形 RGB（色はすべてこれで書く）
const lch=(L,C,h)=>{h*=Math.PI/180;const a=C*Math.cos(h),b=C*Math.sin(h),l=(L+.3963377774*a+.2158037573*b)**3,m=(L-.1055613458*a-.0638541728*b)**3,s=(L-.0894841775*a-1.291485548*b)**3;return[4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s].map(x=>clamp(x,.0005,1.2));};
class GLX{
  constructor(cv){const g=this.g=cv.getContext('webgl2',{antialias:false,alpha:false,depth:false,stencil:false,powerPreference:'high-performance',preserveDrawingBuffer:!!window.KEEP});if(!g)throw new Error('webgl2');this.half=g.getExtension('EXT_color_buffer_float')||g.getExtension('EXT_color_buffer_half_float');g.getExtension('OES_texture_float_linear');this.an=g.getExtension('EXT_texture_filter_anisotropic');this.quad=g.createVertexArray();this.bytes=0;this.maxS=g.getParameter(g.MAX_SAMPLES);}
  prog(vs,fs,def=''){const g=this.g,mk=(t,s)=>{const o=g.createShader(t);g.shaderSource(o,'#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DArray;precision highp sampler2DShadow;precision highp samplerCube;precision highp sampler3D;\n'+def+'\n'+s);g.compileShader(o);return o;};const p=g.createProgram(),a=mk(g.VERTEX_SHADER,vs),b=mk(g.FRAGMENT_SHADER,fs);g.attachShader(p,a);g.attachShader(p,b);g.linkProgram(p);return{p,a,b,u:null,t:null,vs,fs};}
  ready(P){const g=this.g;if(P.u)return P;if(!g.getProgramParameter(P.p,g.LINK_STATUS)){const e=(g.getShaderInfoLog(P.a)||'')+(g.getShaderInfoLog(P.b)||'')+(g.getProgramInfoLog(P.p)||'');throw new Error('shader: '+e);}P.u={};P.t={};let k=0;const n=g.getProgramParameter(P.p,g.ACTIVE_UNIFORMS);g.useProgram(P.p);for(let i=0;i<n;i++){const a=g.getActiveUniform(P.p,i),nm=a.name.replace(/\[0\]$/,''),l=g.getUniformLocation(P.p,a.name);P.u[nm]={l,t:a.type,n:a.size};if([g.SAMPLER_2D,g.SAMPLER_2D_ARRAY,g.SAMPLER_2D_SHADOW,g.SAMPLER_CUBE,g.SAMPLER_3D,g.UNSIGNED_INT_SAMPLER_2D].includes(a.type)){P.t[nm]=k;g.uniform1i(l,k++);}}return P;}
  // 値の型を見て流し込む。texture は {t,k} を渡す
  use(P,...sets){const g=this.g;this.ready(P);g.useProgram(P.p);for(const s of sets)for(const n in s){const u=P.u[n];if(!u)continue;const v=s[n];switch(u.t){case g.FLOAT:u.n>1?g.uniform1fv(u.l,v):g.uniform1f(u.l,v);break;case g.FLOAT_VEC2:g.uniform2fv(u.l,v);break;case g.FLOAT_VEC3:g.uniform3fv(u.l,v);break;case g.FLOAT_VEC4:g.uniform4fv(u.l,v);break;case g.INT:case g.BOOL:g.uniform1i(u.l,v);break;case g.INT_VEC2:g.uniform2iv(u.l,v);break;case g.INT_VEC4:g.uniform4iv(u.l,v);break;case g.FLOAT_MAT4:g.uniformMatrix4fv(u.l,false,v);break;case g.FLOAT_MAT3:g.uniformMatrix3fv(u.l,false,v);break;default:g.activeTexture(g.TEXTURE0+P.t[n]);g.bindTexture(v.k,v.t);}}return P;}
  tex(w,h,ifmt,fmt,type,data,o={}){const g=this.g,k=o.layers?g.TEXTURE_2D_ARRAY:g.TEXTURE_2D,t=g.createTexture();g.bindTexture(k,t);g.pixelStorei(g.UNPACK_ALIGNMENT,1);if(o.layers)g.texImage3D(k,0,ifmt,w,h,o.layers,0,fmt,type,data);else g.texImage2D(k,0,ifmt,w,h,0,fmt,type,data);const f=o.near?g.NEAREST:g.LINEAR;g.texParameteri(k,g.TEXTURE_MAG_FILTER,f);g.texParameteri(k,g.TEXTURE_MIN_FILTER,o.mip?g.LINEAR_MIPMAP_LINEAR:f);const c=o.rep?g.REPEAT:g.CLAMP_TO_EDGE;g.texParameteri(k,g.TEXTURE_WRAP_S,o.repS?g.REPEAT:c);g.texParameteri(k,g.TEXTURE_WRAP_T,c);if(o.cmp){g.texParameteri(k,g.TEXTURE_COMPARE_MODE,g.COMPARE_REF_TO_TEXTURE);g.texParameteri(k,g.TEXTURE_COMPARE_FUNC,g.LEQUAL);}if(o.mip){g.generateMipmap(k);if(this.an&&o.aniso)g.texParameterf(k,this.an.TEXTURE_MAX_ANISOTROPY_EXT,o.aniso);if(o.maxLod!==undefined)g.texParameterf(k,g.TEXTURE_MAX_LOD,o.maxLod);}return{t,k,w,h};}
  fbo(c,d){const g=this.g,f=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,f);if(c)g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_2D,c.t,0);else{g.drawBuffers([g.NONE]);g.readBuffer(g.NONE);}if(d){if(d.rb)g.framebufferRenderbuffer(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.RENDERBUFFER,d.rb);else g.framebufferTexture2D(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.TEXTURE_2D,d.t,0);}return f;}
  depth(w,h,s=0){const g=this.g,rb=g.createRenderbuffer();g.bindRenderbuffer(g.RENDERBUFFER,rb);if(s)g.renderbufferStorageMultisample(g.RENDERBUFFER,s,g.DEPTH_COMPONENT24,w,h);else g.renderbufferStorage(g.RENDERBUFFER,g.DEPTH_COMPONENT24,w,h);return{rb};}
  buf(data,k){const g=this.g,b=g.createBuffer();k=k||g.ARRAY_BUFFER;g.bindBuffer(k,b);g.bufferData(k,data,g.STATIC_DRAW);return b;}
  attr(l,b,n,t,norm,st=0,off=0,div=0,int=false){const g=this.g;g.bindBuffer(g.ARRAY_BUFFER,b);g.enableVertexAttribArray(l);if(int)g.vertexAttribIPointer(l,n,t,st,off);else g.vertexAttribPointer(l,n,t,norm,st,off);if(div)g.vertexAttribDivisor(l,div);}
  fsq(){const g=this.g;g.bindVertexArray(this.quad);g.drawArrays(g.TRIANGLES,0,3);}
}
const QVS='out vec2 uv;void main(){uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(uv*2.-1.,0.,1.);}';
// ---- 入れ物 ----
class Pack{
  constructor(u8){const n=new DataView(u8.buffer,u8.byteOffset).getUint32(0,true);this.m=JSON.parse(new TextDecoder().decode(u8.subarray(4,4+n)));this.b=u8.subarray(4+n);}
  async raw(n){const e=this.m.idx[n];if(!e)return null;const r=new Response(new Blob([this.b.subarray(e[0],e[0]+e[1])]).stream().pipeThrough(new DecompressionStream('deflate')));return new Uint8Array(await r.arrayBuffer());}
}
const PK_={ // 差分とバイトの組み替えを元へ戻す
  u8rows(b,w){const o=b;for(let i=0;i<o.length;i+=w)for(let k=i+1,e=i+w;k<e;k++)o[k]=(o[k]+o[k-1])&255;return o;},
  join2(b){const n=b.length>>1,o=new Uint16Array(n);for(let i=0;i<n;i++)o[i]=b[i]|b[i+n]<<8;return o;},
  join4(b){const n=b.length>>2,o=new Uint32Array(n);for(let i=0;i<n;i++)o[i]=(b[i]|b[i+n]<<8|b[i+2*n]<<16|b[i+3*n]<<24)>>>0;return o;},
  cols(a,k){for(let i=k;i<a.length;i++)a[i]+=a[i-k];return a;},
  idx(b){const z=PK_.join4(b),o=new Uint32Array(z.length);let a=0;for(let i=0;i<z.length;i++){a+=(z[i]>>>1)^-(z[i]&1);o[i]=a;}return o;}};
const H2=(()=>{const f=new Float32Array(1),u=new Uint32Array(f.buffer);return h=>{const s=h&0x8000?-1:1,e=(h>>10)&31,m=h&1023;return e===0?s*m*2**-24:s*(1+m/1024)*2**(e-15);};})();

// シェーダーの共通部分：現像、空、日の通り道、絹の色、床の映り込み

const G_COL=`
vec3 lin2lab(vec3 c){vec3 l=vec3(dot(c,vec3(.4122214708,.5363325363,.0514459929)),dot(c,vec3(.2119034982,.6806995451,.1073969566)),dot(c,vec3(.0883024619,.2817188376,.6299787005)));l=pow(max(l,vec3(0.)),vec3(1./3.));return vec3(dot(l,vec3(.2104542553,.7936177850,-.0040720468)),dot(l,vec3(1.9779984951,-2.4285922050,.4505937099)),dot(l,vec3(.0259040371,.7827717662,-.8086757660)));}
vec3 lab2lin(vec3 c){vec3 l=vec3(c.x+.3963377774*c.y+.2158037573*c.z,c.x-.1055613458*c.y-.0638541728*c.z,c.x-.0894841775*c.y-1.2914855480*c.z);l=l*l*l;return vec3(dot(l,vec3(4.0767416621,-3.3077115913,.2309699292)),dot(l,vec3(-1.2684380046,2.6097574011,-.3413193965)),dot(l,vec3(-.0041960863,-.7034186147,1.7076147010)));}
vec3 lch(float L,float C,float h){h*=.01745329252;return max(lab2lin(vec3(L,C*cos(h),C*sin(h))),vec3(.0005));}
uniform float uExp;
vec3 curve(vec3 x){const float m=.20,l0=.304,S1=.504,C2=1./(1.-S1);x=max(x,vec3(0.));vec3 w0=1.-smoothstep(vec3(0.),vec3(m),x),w2=step(vec3(m+l0),x),w1=1.-w0-w2;return m*pow(x/m,vec3(1.28))*w0+x*w1+(1.-(1.-S1)*exp(-C2*(x-m-l0)))*w2;}
// 元の作品と同じ現像：S 字、影は暗い青紫へ、明部はわずかに暖かく。純白・純黒・彩度 0 を作らない
vec3 develop(vec3 c){c=max(c,vec3(0.))*uExp;float y=dot(c,vec3(.2126,.7152,.0722));c=curve(c+(y-c)*.045);vec3 o=lin2lab(clamp(c,0.,1.));float L=o.x,sh=clamp((.90-L)/.62,0.,1.);sh*=.75+.25*sh;o.y+=.010*sh;o.z-=.024*sh;float hi=smoothstep(.80,1.,L);o.z+=.007*hi;o.y+=.001*hi;float C=length(o.yz);if(C<.006)o.yz=C<1e-5?vec2(.004,.0045):o.yz*(.006/C);L=clamp(L,0.,1.);L+=.95*L*(1.-L)*(L-.64);L=.085+.900*L;vec3 r=clamp(lab2lin(vec3(L,o.yz)),0.,1.);return mix(r*12.92,1.055*pow(max(r,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,r));}
`;
const G_NOISE=`
float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=0.,w=.5;for(int i=0;i<4;i++){a+=w*vn(p);p=p*2.03+7.1;w*=.5;}return a;}
`;
// 日：静かな物の影（奥行き）、絹の色（透ける色と奥行き）、姫と鳩の影（奥行き）
const G_SUN=`
uniform vec3 uSunD,uSunC;uniform mat4 uSunM,uHerM;uniform sampler2DShadow uStat,uHer;uniform sampler2D uSilk;uniform float uSunK;
float statVis(vec3 p,vec3 n){vec3 s=(uSunM*vec4(p+n*.03,1.)).xyz*.5+.5;s.z-=.0012;float a=0.;const float r=1.6/2048.;a+=texture(uStat,s+vec3(r,.4*r,0.));a+=texture(uStat,s+vec3(-.4*r,r,0.));a+=texture(uStat,s+vec3(-r,-.4*r,0.));a+=texture(uStat,s+vec3(.4*r,-r,0.));return a*.25;}
float herVis(vec3 p,vec3 n){vec3 s=(uHerM*vec4(p+n*.012,1.)).xyz*.5+.5;if(min(min(s.x,s.y),min(1.-s.x,1.-s.y))<0.||s.z>1.)return 1.;s.z-=.0022;float a=0.;const vec2 k[8]=vec2[8](vec2(-.7,-.2),vec2(.3,-.8),vec2(.8,.3),vec2(-.2,.7),vec2(-.35,-.65),vec2(.65,-.25),vec2(.3,.45),vec2(-.6,.4));float r=h13(vec3(gl_FragCoord.xy,3.))*6.28;mat2 R=mat2(cos(r),sin(r),-sin(r),cos(r));for(int i=0;i<8;i++)a+=texture(uHer,vec3(s.xy+R*k[i]*.0042,s.z));return a*.125;}
// 絹を通った日の色。掛かった絹（窓と柱間の面）は離れるほど縁がにじむ。動く絹は奥行きを比べる
uniform sampler2D uSilkM;
vec3 silkT(vec3 p){vec2 q=(uSunM*vec4(p,1.)).xy*.5+.5;float t=min((p.x+4.9)/-uSunD.x,(p.z+4.98)/-uSunD.z);vec3 T=vec3(1.);if(t>.06){float r=min(.0012+t*.00075,.0075),l=clamp(log2(r*1024.)-.4,0.,2.6);T=(textureLod(uSilk,q+vec2(r,.4*r),l).rgb+textureLod(uSilk,q+vec2(-.4*r,r),l).rgb+textureLod(uSilk,q+vec2(-r,-.4*r),l).rgb+textureLod(uSilk,q+vec2(.4*r,-r),l).rgb)*.25;T=mix(vec3(1.),T,smoothstep(.06,.30,t));}
 // 動く絹：四つの点それぞれで奥行きを比べてから、なめらかにつなぐ
 float z=(uSunM*vec4(p,1.)).z*.5+.5;ivec2 n=textureSize(uSilkM,0);vec2 g=q*vec2(n)-.5,f=fract(g);ivec2 i=ivec2(floor(g));vec3 M=vec3(0.);for(int k=0;k<4;k++){ivec2 o=ivec2(k&1,k>>1);vec4 m=texelFetch(uSilkM,clamp(i+o,ivec2(0),n-1),0);vec2 w=mix(1.-f,f,vec2(o));M+=w.x*w.y*mix(vec3(1.),m.rgb,smoothstep(.0007,.0017,z-m.a));}return T*M;}
`;
const G_SKY=`
uniform sampler2D uSky;uniform float uTime;
/* 地平の近くほど細かく持つ */float skyV(float y){return clamp(.5+.5*sign(y)*pow(abs(y),.6),.002,.998);}
vec3 sky(vec3 d,float lod){float a=atan(d.x,d.z)*.15915494;vec2 u=vec2(a+.5,skyV(d.y));vec4 s=textureLod(uSky,u,lod);return s.rgb*s.rgb*4.;}
`;
const G_ENV=`uniform samplerCube uEnv;vec3 env(vec3 r,float rough){vec3 c=textureLod(uEnv,r,rough*5.5).rgb;return c*c*4.;}`;
// 動くものへの光：場の格子（6 方向）を滑らかに引く
const G_AMB=`uniform sampler3D uPrb;uniform float uPrY[8];
vec3 amb(vec3 p,vec3 n){float y=p.y,j=0.;for(int i=0;i<5;i++)if(y>uPrY[i])j=float(i)+clamp((y-uPrY[i])/(uPrY[i+1]-uPrY[i]),0.,1.);vec3 u=vec3((clamp((p.x+4.7)/9.4,0.,1.)*8.+.5)/9.,(j+.5)/6.,clamp((p.z+4.7)/9.4,0.,1.)*8.+.5);vec3 w=n*n;
 #define PB(d) texture(uPrb,vec3(u.xy,(u.z+float(d)*9.)/54.)).rgb
 return PB(n.x>0.?0:1)*w.x+PB(n.y>0.?2:3)*w.y+PB(n.z>0.?4:5)*w.z;}
`;

// 手の中の光・注いだ光・水を通ってゆらめく光。どれも、日なたの石より明るくしない
const G_MAGIC=`
uniform vec4 uHp;uniform vec3 uHc,uWt;uniform int uPn;uniform vec4 uPo[6];uniform vec3 uPc[6];
vec3 handL(vec3 p,vec3 n){vec3 d=uHp.xyz-p;float l=length(d)+1e-4;return uHc*max(dot(n,d/l)*.75+.25,0.)/(1.+l*l*13.);}
float wavy(vec2 p,float t){vec2 q=p+.16*vec2(sin(p.y*3.1+t*1.1),cos(p.x*2.7-t*.9));float a=1.-abs(vn(vec3(q*2.6,t*.55))*2.-1.),b=1.-abs(vn(vec3(q*4.4+3.7,t*.75))*2.-1.);return pow(a,7.)*.75+pow(b,6.)*.45;}
vec3 magic(vec3 p,vec3 n){vec3 c=handL(p,n);for(int i=0;i<6;i++){if(i>=uPn)break;vec3 d=p-uPo[i].xyz;float l=length(d);if(l<uPo[i].w+.4){float r=uPo[i].w,e=l+(vn(p*3.3)-.5)*.34+(vn(p*9.)-.5)*.10;c+=uPc[i]*smoothstep(r+.02,r*.35-.05,e)*(.55+.45*clamp(dot(n,-d/max(l,.05))+.6,0.,1.));}}
 if(uWt.r+uWt.g+uWt.b>.002){vec3 d=vec3(1.875,.75,1.25)-p;float l=length(d);if(l<3.6&&p.y<3.4){vec2 q=abs(n.y)>.6?p.xz:abs(n.x)>abs(n.z)?p.zy:p.xy;c+=uWt*wavy(q*1.7,uTimeW)*smoothstep(3.5,.9,l)*max(dot(n,d/l)*.6+.4,0.);}}return c;}
`.replace('uniform vec4 uHp;','uniform vec4 uHp;uniform float uTimeW;');
// 光の象嵌：色石を嵌めた蔓草。b=染みの色×量。根もとから順に育つ
const G_VINE=`
vec3 vine(vec3 A,vec2 p,vec2 gx,vec2 gy,vec3 b){float m=max(b.r,max(b.g,b.b));vec3 h=b/m;vec4 v=textureGrad(uVine,p*.4,gx,gy);float k=smoothstep(0.,.20,m*1.32-v.a*1.05-.06);vec3 h2=h*h;float y=dot(h2,vec3(.25,.6,.15));
 float K=.55+.45*smoothstep(.25,.95,m);vec3 pt=mix(h,h2,.52)*(.80+.08*y),lf=mix(mix(h,h2,.5)*.80,lch(.84,.035,165.),.55),go=lch(.74,.080,78.);A*=mix(vec3(1.),h,.12*smoothstep(.1,.8,m));
 A=mix(A,lf,v.r*k*.78*K);A=mix(A,pt,v.g*k*.92*K);return mix(A,go,v.b*k*.72*K);}
`;

// 中庭の描画：焼いた光の足し合わせ、日の通り道と絹の色、床の映り込み、空気に浮かぶ光の筋

const STONEF=`in vec2 uv;out vec4 o;float hs(vec2 p,float n){p=mod(p,n);return fract(sin(dot(p,vec2(127.1,311.7))+n)*43758.5453);}
float vn(vec2 p,float n){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(hs(i,n),hs(i+vec2(1,0),n),f.x),mix(hs(i+vec2(0,1),n),hs(i+vec2(1,1),n),f.x),f.y);}
float fb(vec2 u,float n){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*vn(u*n,n);n*=2.;a*=.5;}return s;}
void main(){vec2 u=uv;float a=fb(u,4.),b=fb(u+.31,6.);vec2 w=u+vec2(fb(u+.17,3.)-.5,fb(u+.71,3.)-.5)*.34;float r1=abs(2.*fb(w,3.)-1.),r2=abs(2.*fb(w+.43,5.)-1.);float v=pow(1.-min(r1*3.4,1.),5.)*smoothstep(.38,.66,b)+.45*pow(1.-min(r2*4.,1.),6.)*smoothstep(.42,.66,a);o=vec4(a,v,fb(u+.11,64.),smoothstep(.4,.75,b));}`;
// 空と遠くの庭を一枚の円筒に描く：午後の空、柔らかな雲、霞んだ丘、糸杉、刈り込みの生垣
const PANOF=`in vec2 uv;out vec4 o;uniform vec3 uSunD,uSunE,uZ,uH,uG;${G_COL}${G_NOISE}
void main(){float az=(uv.x-.5)*6.2831853,y=uv.y*2.-1.;y=sign(y)*pow(abs(y),1./.6);float r=sqrt(max(1.-y*y,0.));vec3 d=vec3(sin(az)*r,y,cos(az)*r);float m=max(dot(d,uSunD),0.),e=max(y,0.);
 vec3 c=mix(uZ,uH,pow(1.-e,3.6)*.62+.38*pow(1.-e,14.))+uG*(pow(m,6.)*.35+pow(m,48.)*.55);
 {vec2 p=d.xz/(e+.16);float n=fbm(vec3(p*1.15,2.))+.32*(fbm(vec3(p*4.7,5.))-.5);float k=smoothstep(.50,.78,n)*smoothstep(.02,.26,e);float s=fbm(vec3(p*1.15+uSunD.xz*.16,2.));vec3 cl=mix(uH*.86,uSunE*.34+uH*.42,clamp(.55+(n-s)*2.6,0.,1.));c=mix(c,cl,k*.80);}
 vec3 hz=mix(uH*.92,uSunE*.26+uH*.30,pow(m,2.)*.8);
 #define A(f,s) (fbm(vec3(sin(az)*f+s,cos(az)*f,s))-.5)
 float h1=.050+.085*A(2.2,3.)+.018*A(9.,1.),h2=.022+.070*A(3.1,8.)+.012*A(17.,2.);float w=.0012;
 c=mix(c,mix(lch(.70,.045,245.),hz,.62),smoothstep(h1+w,h1-w,y));c=mix(c,mix(lch(.62,.055,170.),hz,.44)*(1.+.25*A(60.,4.)),smoothstep(h2+w,h2-w,y));
 // 中景：木立。樹冠をひとつずつ、丸みと葉のかたまりで。奥ほど霞む
 if(y<.075&&y>-.075)for(int L=0;L<4;L++){float fl=float(L),N=L==0?330.:L==1?230.:L==2?170.:118.,bs=.004-.010*fl,sz=.013+.0052*fl;vec3 bc=vec3(0.);float bz=-1.;
  float u=(uv.x+fl*.037)*N;
  for(int j=0;j<2;j++)for(int i=-2;i<=2;i++){float id=mod(floor(u)+float(i),N),h=h13(vec3(id,fl+float(j)*9.,2.)),h2=h13(vec3(id,fl+float(j)*9.,7.));float ca=((floor(u)+float(i)+.5)/N-fl*.037-.5)*6.2831853,g0=vn(vec3(sin(ca)*(7.+fl)+fl*7.,cos(ca)*(7.+fl),fl*3.));if(L==3&&g0<.55)continue;float cx=(floor(u)+float(i)+.5+(h-.5)*.9-u)/N*6.2831853,rx=sz*(.60+.55*h2)*(L==3?.55+.45*smoothstep(.55,.72,g0):1.),ry=rx*(.85+.45*h);float cy_=bs+sz*(j==0?(.15+1.0*(g0-.25)+.45*h):-.55);vec2 q=vec2(-cx/rx,(y-cy_)/ry);float n=fbm(vec3(az*230.,y*230.,id))-.5,n2=vn(vec3(az*620.,y*620.,id))-.5;float r2=dot(q,q)*(1.+n*.95+n2*.30);if(q.y<0.)r2=min(r2,q.x*q.x*(1.+n*.8));if(r2>1.)continue;float z=sqrt(1.-r2)+h*.5+float(j)*.35;if(z>bz){bz=z;vec3 tN=normalize(vec3(q.x,max(q.y,-.6)+.25,.7*sqrt(1.-r2)));float sa=az-atan(uSunD.x,uSunD.z);vec3 sl=normalize(vec3(-sin(sa),uSunD.y*1.4,-cos(sa)*.75));float li=max(dot(tN,sl),0.);float lf=clamp(.55+n*1.7+n2*.7,0.,1.);bc=mix(lch(.40,.050,156.),lch(.55,.070,136.),lf*(.45+.55*clamp(q.y*.6+.5,0.,1.)))*(.95+.1*h2)+lch(.60,.090,118.)*li*(.35+.85*lf)*1.05;bc*=mix(.62,1.,smoothstep(-1.1,.1,q.y));}}
  if(bz>-1.)c=mix(bc*1.22,hz,L==0?.60:L==1?.46:L==2?.33:.22);}
 // 遠い野：低い生垣と牧草地の帯。近くは別に描く庭へ引きつぐ
 {float g=-y;if(g>.004){vec2 p=vec2(sin(az),cos(az))*(3.4/g);vec3 gr=lch(.74,.080,122.)*(.84+.40*fbm(vec3(p*.12,1.)))*(.92+.16*fbm(vec3(p*.9,4.)));vec2 cl=floor(p/34.);gr*=.90+.20*h13(vec3(cl,3.));float k=smoothstep(.030,.052,g);c=mix(c,mix(gr*1.25,hz,.16+.42*exp(-g*22.)),k);}}
 o=vec4(sqrt(clamp(c,0.,4.)*.25),1.);}`;
const COMPF=`in vec2 uv;out vec4 o;uniform sampler2D uPos,uBase;uniform sampler2DArray uSl;uniform vec4 uSm;uniform vec3 uLo,uHi,uSunE;uniform vec3 uA0[8],uA1[8],uE0[8],uE1[8],uK0[8],uK1[8],uFa[8],uFb[8];uniform float uTm[8];uniform float uSunK;${G_NOISE}
float seg(vec3 p,vec3 a,vec3 b){vec3 d=b-a;float t=clamp(dot(p-a,d)/dot(d,d),0.,1.);return length(p-a-d*t);}
void main(){ivec2 q=ivec2(gl_FragCoord.xy);vec3 p=uLo+(uHi-uLo)*texelFetch(uPos,q,0).xyz;vec3 b=texelFetch(uBase,q,0).rgb;float nz=(vn(p*1.1)-.5)*1.5+(vn(p*3.7)-.5)*.5;
 for(int k=0;k<8;k++){vec4 s=texelFetch(uSl,ivec3(q,k),0);s*=s*uSm;float f0=1.,f1=1.;if(uTm[k]<16.){float d=max(seg(p,uFa[k],uFb[k])+nz,0.);f0=smoothstep(0.,1.,(uTm[k]-d*.55)/1.5);f1=smoothstep(0.,1.,(uTm[k]-1.1-d*.80)/2.6);}
  b+=uSunK*uSunE*(mix(uA0[k],uA1[k],f0)*s.x+mix(uA0[k],uA1[k],f1)*s.y)+mix(uE0[k],uE1[k],f0)*s.z+mix(uK0[k],uK1[k],f0)*s.w;}o=vec4(b,1.);}`;
const WVS=`layout(location=0)in vec3 aP;layout(location=1)in vec2 aN;layout(location=2)in vec4 aC;layout(location=3)in vec2 aU;layout(location=4)in vec2 aS;
#ifdef INST
layout(location=5)in vec4 i0;layout(location=6)in vec4 i1;layout(location=7)in vec4 i2;layout(location=8)in vec4 iK;layout(location=9)in vec3 aP2;layout(location=10)in vec2 aN2;uniform int uL,uNv,uCube,uTwo;uniform float uBud[5];uniform vec3 uBudC[5],uFruC[3];uniform highp sampler2D uLM;
#endif
uniform mat4 uVP;uniform vec3 uGlo,uGex;uniform float uTime;uniform vec2 uLMs;out vec3 vP,vN,vC,vH,vHb;out vec2 vU,vS;flat out int vM;
vec3 oct(vec2 e){e*=32767./32000.;vec3 v=vec3(e,1.-abs(e.x)-abs(e.y));if(v.z<0.)v.xy=(1.-abs(v.yx))*vec2(v.x>=0.?1.:-1.,v.y>=0.?1.:-1.);return normalize(v);}
#ifdef INST
vec3 lf(int i){return texelFetch(uLM,ivec2(i&1023,i>>10),0).rgb;}
vec3 cb(int b,vec3 n){vec3 w=n*n;return lf(b+(n.x>0.?0:1))*w.x+lf(b+(n.y>0.?2:3))*w.y+lf(b+(n.z>0.?4:5))*w.z;}
#endif
void main(){vec3 p=uGlo+aP*uGex,n=oct(aN);vC=aC.rgb*aC.rgb;vM=int(aC.a*255.+.5);vH=vHb=vec3(0.);
#ifdef INST
 if(vM==12){float k=uBud[gl_InstanceID/15];k=clamp(k*1.6-.6*fract(float(gl_InstanceID)*.618),0.,1.);k=k*k*(3.-2.*k);p=mix(uGlo+aP2*uGex,p,k);n=normalize(mix(oct(aN2),n,k));}
 vec4 q=vec4(p,1.);vec3 w=vec3(dot(i0,q),dot(i1,q),dot(i2,q));n=normalize(vec3(dot(i0.xyz,n),dot(i1.xyz,n),dot(i2.xyz,n)));vC*=iK.rgb*2.0079;if(vM==12)vC*=uBudC[gl_InstanceID/15];else if(vM==11){vec3 k=uFruC[gl_InstanceID/15];if(k.r>=0.){float y=dot(vC,vec3(.3,.55,.15));vC=mix(vC,k*(y*.7+.34),.88);}}
 if(uCube>0){int b=uL+gl_InstanceID*6;vH=cb(b,n);vHb=cb(b,-n);}else{int b=uL+gl_InstanceID*uNv*(1+uTwo)+gl_VertexID;vH=lf(b);vHb=uTwo>0?lf(b+uNv):vH;}
 if(vM==10||vM==12){float s=sin(uTime*1.3+w.x*2.1+w.z*1.7)+.5*sin(uTime*2.9+float(gl_InstanceID));w+=vec3(.0035,.0012,.003)*s*(p.z*8.+.6);}
 p=w;vU=vec2(0.);vS=vec2(0.);
#else
 vU=aU*(65535./32.)*uLMs;vS=aS*80.-40.;
#endif
 vP=p;vN=n;gl_Position=uVP*vec4(p,1.);}`;
const WFS=`in vec3 vP,vN,vC,vH,vHb;in vec2 vU,vS;flat in int vM;out vec4 o;uniform highp sampler2D uLM;uniform sampler2D uSunT,uStone,uMir;uniform vec2 uSunUV;uniform vec3 uEye,uTau;uniform float uOut,uClip,uMirK;uniform vec2 uRes;uniform int uTwoS;${G_COL}${G_NOISE}${G_SUN}${G_ENV}${G_MAGIC}
#ifndef INST
uniform sampler2D uVine,uBlm;uniform int uVn;${G_VINE}
#endif
float ggx(vec3 n,vec3 v,vec3 l,float r){vec3 h=normalize(v+l);float a=r*r,a2=a*a,nh=max(dot(n,h),0.),nv=max(dot(n,v),.05),nl=max(dot(n,l),0.),d=nh*nh*(a2-1.)+1.;float D=a2/(d*d),k=a*.5;return D*nl/(4.*(nv*(1.-k)+k)*(nl*(1.-k)+k));}
float fres(float f0,float c){return f0+(1.-f0)*pow(1.-clamp(c,0.,1.),5.);}
vec3 veins(vec2 s,vec3 a,float k){vec4 t=texture(uStone,s*.23),t2=texture(uStone,s*.071+.37);float v=t.g*.55+t2.g*.75;a*=1.+(t.r-.5)*.07*k+(t2.r-.5)*.09*k+(t.b-.5)*.025;return a*mix(vec3(1.),vec3(.70,.72,.79),clamp(v*.62*k,0.,.75))*mix(vec3(1.),vec3(1.03,.985,.93),t2.a*.5*k);}
#define BD(v,lo,hi) (smoothstep(lo-w,lo+w,v)-smoothstep(hi-w,hi+w,v))
vec3 inlay(vec2 p){vec3 a=lch(.925,.005,230.),b=lch(.855,.014,65.),r=lch(.74,.062,22.),g=lch(.72,.040,195.);float w=clamp((fwidth(p.x)+fwidth(p.y))*.5,.0006,.05);vec2 c=floor(p/.625);vec3 k=mix(a,b,mod(c.x+c.y,2.)*.55);vec2 q=abs(p);float e=4.56-max(q.x,q.y),s=q.x>q.y?p.y:p.x;k=mix(k,r*.45+a*.55,BD(e,0.,.24));k=mix(k,a,BD(e,.022,.036)+BD(e,.204,.218));float z=abs(fract(s/.48)-.5)*.48+abs(e-.12);k=mix(k,g,1.-smoothstep(.060-w,.060+w,z));k=mix(k,a,1.-smoothstep(.024-w,.024+w,z));
 vec2 f=p-vec2(1.875,1.25);float d=length(f);k=mix(k,a,BD(d,1.0,1.66));k=mix(k,g,BD(d,1.30,1.44));k=mix(k,r,BD(d,1.60,1.655));float n=26.,t=abs(fract(atan(f.y,f.x)/6.2831853*n)-.5)*6.2831853/n*d+abs(d-1.52)*1.25;k=mix(k,r,1.-smoothstep(.074-w,.074+w,t));return mix(k,a,1.-smoothstep(.034-w,.034+w,t));}
vec3 tile(vec2 p,vec3 a,out float gr){vec2 c=floor(p/.625),f=fract(p/.625);float h=fract(sin(dot(c,vec2(12.98,78.2)))*43758.5);vec2 q=(h>.5?p.yx:p)+h*17.;vec2 e=min(f,1.-f)*.625;vec2 w=fwidth(p)*.75;float j=1.-min(smoothstep(.0012,.0012+w.x+.0012,e.x),smoothstep(.0012,.0012+w.y+.0012,e.y));gr=j*clamp(.004/max(w.x+w.y,.002),.25,1.);a=veins(q,a,1.15)*(1.+(h-.5)*.05);return a*(1.-.42*gr);}
void main(){if(vP.y<uClip)discard;vec3 V=normalize(uEye-vP),N=normalize(vN);vec3 A=vC,H,Ht;float vis;bool bk=false;
#ifdef INST
 bk=uTwoS>0&&!gl_FrontFacing;if(bk)N=-N;if(uTwoS>0){H=dot(N,vN)>=0.?vH:vHb;Ht=dot(N,vN)>=0.?vHb:vH;}else{H=vH;Ht=vHb;}vis=statVis(vP,N);
#else
 H=texture(uLM,vU).rgb;Ht=H;vis=texture(uSunT,vU*uSunUV).r;
#endif
 if(uTwoS==0&&dot(N,V)<0.)N=normalize(N-V*dot(N,V)*1.02);
 float ndl=dot(N,uSunD),nv=max(dot(N,V),.001),gr=0.;vec3 S=uSunC*vis;
 if(vP.x>-5.6&&vP.z>-5.6&&vis>.002){S*=silkT(vP);S*=herVis(vP,N);}
 if(vM==0){A=veins(vS,A,1.9);if(abs(N.y)<.3&&vP.y>.02&&abs(fract(vS.x*7.)-.5)<9.){vec2 q=vec2(abs(N.x)>.6?vP.z:vP.x,vP.y);}}
 else if(vM==5)A=veins(vP.xy+vP.zz*.7,A,1.2);
 else if(vM==1){if(max(vP.x,vP.z)<5.24&&min(vP.x,vP.z)>-5.34)A=inlay(vP.xz);A=tile(vP.xz,A,gr);}
 else if(vM==2){vec4 t=texture(uStone,vS*.31);A*=1.+(t.r-.5)*.10+(t.b-.5)*.012;}
 else if(vM==3){A*=.90+.2*texture(uStone,vS*.6).b;}
 else if(vM==4){float g=texture(uStone,vec2(vS.x*2.2,vS.y*.12)).r;A*=.72+.62*g;}
 else if(vM==6){vec2 q=vS/.032,f=fract(q)-.5,c=floor(q);float h=fract(sin(dot(c,vec2(12.98,78.2)))*43758.5);float w=max(fwidth(q.x),fwidth(q.y));float j=smoothstep(.40,.48+w,max(abs(f.x),abs(f.y)));A=mix(A*(.62+.75*h)*mix(vec3(1.),vec3(.75,1.,1.25),fract(h*7.)),vec3(.62,.70,.70),j*clamp(1.2-w,0.,1.));}
 else if(vM==7)A*=.86+.3*texture(uStone,vS*.6).r;
#ifndef INST
 if(uVn>0){vec3 b=texture(uBlm,vU*uSunUV).rgb;vec3 an=abs(N);vec2 q=uVn==1?vP.xz:uVn==3?vS:an.y>.7?vP.xz:an.x>an.z?vP.zy:vP.xy,gx=dFdx(q)*.4,gy=dFdy(q)*.4;if(max(b.r,max(b.g,b.b))>.03)A=vine(A,q,gx,gy,b);}
#endif
 else if(vM==8)A*=.55+.9*texture(uStone,vP.xz*2.7).b;
 vec3 c=A*(H+S*max(ndl,0.)+magic(vP,N));
 if(uTwoS>0){vec3 t=uTau*vC/max(max(vC.r,vC.g),max(vC.b,.01));c+=t*(Ht+S*max(-ndl,0.));}
 vec3 sp=vec3(0.),R=reflect(-V,N);
 if(vM==0||vM==5||vM==2)sp=S*ggx(N,V,uSunD,.36)*.040+env(R,.55)*fres(.03,nv)*.30*clamp(dot(H,vec3(.8)),.1,1.);
 else if(vM==3)sp=H*fres(.02,nv)*.2;
 else if(vM==1){float F=fres(.045,nv);if(uMirK>0.){vec2 u=gl_FragCoord.xy/uRes;vec2 j=(texture(uStone,vP.xz*.9).ra-.5)*.006;vec3 g=textureLod(uMir,u+j,1.6).rgb,g2=textureLod(uMir,u+j,3.).rgb;g=g*g*4.*.65+g2*g2*4.*.35;sp=g*F*(1.-.8*gr)*.95;}else sp=env(R,.25)*F*.7;sp+=S*(S/max(max(S.r,max(S.g,S.b)),1e-3))*min(ggx(N,V,uSunD,.26)*F*.62,.55);c*=1.-F*.7;}
 else if(vM==4)sp=S*ggx(N,V,uSunD,.4)*.045+H*fres(.03,nv)*.35;
 else if(vM==6)sp=env(R,.1)*fres(.04,nv)*.7;
 else if(vM==7)sp=S*ggx(N,V,uSunD,.55)*.04+H*fres(.03,nv)*.3;
 else if(vM==10)sp=S*ggx(N,V,uSunD,.44)*.040+H*fres(.035,nv)*.45;
 else if(vM==11)sp=S*ggx(N,V,uSunD,.38)*.045+H*fres(.04,nv)*.4;
 else if(vM==12)sp=(S*max(ndl+.2,0.)*.2+H)*pow(1.-nv,3.)*.12;
 c=max(c+sp,vec3(0.));o=vec4(uOut>.5?sqrt(min(c,4.)*.25):develop(c),1.);}`;
// 光の染みの地図：染まった日が当たる石、注いだ光が触れた石に、色が少しずつ溜まる。日が去れば、ゆっくり白へ戻る
const BLOOMF=`in vec2 uv;out vec4 o;uniform sampler2D uPos,uLM,uSunT;uniform vec3 uLo,uHi,uNeu;uniform float uGa,uK,uDec;uniform vec4 uBo[6];uniform vec3 uBc[6];uniform int uBn;${G_NOISE}${G_SUN}
float mx(vec3 c){return max(c.r,max(c.g,c.b));}float mn(vec3 c){return min(c.r,min(c.g,c.b));}
void main(){ivec2 q=ivec2(gl_FragCoord.xy);vec3 p=uLo+(uHi-uLo)*texelFetch(uPos,q,0).xyz;float vis=texture(uSunT,uv).r,w=0.;vec3 C=vec3(0.);
 if(vis>.03){vec3 T=silkT(p);float a=mx(T);w=smoothstep(.10,.55,vis)*smoothstep(.16,.40,(a-mn(T))/a);C=T/a*w;}
 if(uGa>0.){vec3 l=texelFetch(uLM,q,0).rgb/uNeu;float a=max(mx(l),1e-4),e=smoothstep(.05,.20,(a-mn(l))/a)*uGa*(1.-w)*(p.y<.06?.30+.45*smoothstep(.42,.62,vn(p*.62+3.)):1.)*smoothstep(3.1,1.2,p.y+(vn(p*vec3(1.3,.5,1.3)+9.)-.5)*1.9);l=pow(l/a,vec3(1.7));C+=l/mx(l)*e;w+=e;}
 float n=(vn(p*2.3)-.5)*.42+(vn(p*7.1)-.5)*.16;for(int i=0;i<6;i++){if(i>=uBn)break;float e=1.-smoothstep(uBo[i].w-.22,uBo[i].w+.03,distance(p,uBo[i].xyz)+n);C=mix(C,uBc[i],e);w=max(w,e);}
 o=vec4(C*uK,w*uK+uDec*(1.-w));}`;
const DEPF=`void main(){}`;
const SKYVS='uniform mat4 uInv;out vec3 vD;void main(){vec2 q=vec2((gl_VertexID<<1)&2,gl_VertexID&2)*2.-1.;vec4 a=uInv*vec4(q,1.,1.),b=uInv*vec4(q,-1.,1.);vD=a.xyz/a.w-b.xyz/b.w;gl_Position=vec4(q,.99999,1.);}';
const SKYFS=`in vec3 vD;out vec4 o;uniform float uOut,uPix;uniform vec3 uSunD,uSunC;${G_COL}${G_SKY}void main(){vec3 d=normalize(vD);float a=atan(d.x,d.z)*.15915494+.5;vec2 u=vec2(a,skyV(d.y));vec4 s=textureGrad(uSky,u,vec2(uPix*.16,0.),vec2(0.,uPix*1.1));vec3 c=s.rgb*s.rgb*4.;float m=dot(d,uSunD);c+=uSunC*(smoothstep(.99985,.99994,m)*8.+pow(max(m,0.),900.)*.8);o=vec4(uOut>.5?sqrt(min(c,4.)*.25):develop(c),1.);}`;
// 空気に浮かぶ光の筋：中庭の箱の中だけを短く歩く
const SHAFTF=`in vec2 uv;out vec4 o;uniform sampler2D uDep;uniform mat4 uInv;uniform vec3 uEye;uniform float uSeed,uShK;${G_NOISE}${G_SUN}
void main(){float z=textureLod(uDep,uv,0.).r;vec4 h=uInv*vec4(uv*2.-1.,z*2.-1.,1.);vec3 p=h.xyz/h.w,d=p-uEye;float L=length(d);d/=L;vec3 a=(vec3(-5.,0.,-5.)-uEye)/d,b=(vec3(5.,7.,5.)-uEye)/d;vec3 lo=min(a,b),hi=max(a,b);float t0=max(max(lo.x,lo.y),max(lo.z,0.)),t1=min(min(hi.x,hi.y),min(hi.z,L));if(t1<=t0){o=vec4(0.);return;}
 const int N=18;float dt=(t1-t0)/float(N),j=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+uSeed);vec3 s=vec3(0.);for(int i=0;i<N;i++){vec3 q=uEye+d*(t0+dt*(float(i)+j));vec3 m=(uSunM*vec4(q,1.)).xyz*.5+.5;float v=texture(uStat,vec3(m.xy,m.z-.001));if(v>0.){vec4 k=textureLod(uSilk,m.xy,1.5);float w=.75+.5*vn(q*vec3(1.1,.8,1.1)+uTime2()*vec3(.05,.03,.02));s+=mix(vec3(1.),k.rgb,smoothstep(.004,.016,m.z-k.a))*v*w;}}
 float mu=dot(d,uSunD);float ph=.35+.65*pow(max(mu*.5+.5,0.),4.);o=vec4(sqrt(uSunC*s*dt*ph*uShK),1.);}`.replace('uTime2()','uSeed2');
const BLURF=`in vec2 uv;out vec4 o;uniform sampler2D uT;uniform vec2 uPx;uniform int uM;void main(){if(uM==0){vec3 s=vec3(0.);float w=0.;for(int y=-2;y<=2;y++)for(int x=-2;x<=2;x++){float k=(3.-abs(float(x)))*(3.-abs(float(y)));vec3 c=textureLod(uT,uv+vec2(x,y)*uPx,0.).rgb;s+=c*c*k;w+=k;}o=vec4(sqrt(s/w),1.);}else if(uM==1){vec3 s=vec3(0.);for(int i=0;i<4;i++){vec3 c=textureLod(uT,uv+(vec2(i&1,i>>1)*2.-1.)*uPx,0.).rgb;s+=c*c;}s*=.25;o=vec4(s,1.);}else{vec3 s=vec3(0.);float w=0.;for(int i=-6;i<=6;i++){float k=exp(-float(i*i)/14.);s+=textureLod(uT,uv+uPx*float(i),0.).rgb*k;w+=k;}o=vec4(s/w,1.);}}`;
const POSTF=`in vec2 uv;out vec4 o;uniform sampler2D uT,uSh,uBl;uniform float uSeed,uShOn,uFade;uniform vec2 uPx;void main(){vec3 c=textureLod(uT,uv,0.).rgb;if(uShOn>0.){vec3 s=textureLod(uSh,uv,0.).rgb;s*=s;s=sqrt(s/(1.+s))*sqrt(s);c=1.-(1.-c)*(1.-min(s,vec3(.6)));}vec3 b=textureLod(uBl,uv,0.).rgb;vec3 g=max(b-.42,0.);c=1.-(1.-c)*(1.-g*.16);c=mix(c,sqrt(b),.03);vec2 v=uv-.5;c*=1.-dot(v,v)*.17;c=mix(vec3(.94,.925,.90),c,uFade);float n=fract(52.9829189*fract(dot(gl_FragCoord.xy+uSeed,vec2(.06711056,.00583715))));c=clamp(c,.012,.985);vec3 q=floor((c+(n-.5)/255.)*255.+.5);/* たまたま灰に丸まる点にも、かすかな暖かさを残す */if(q.r==q.g&&q.g==q.b)q.b-=1.;o=vec4(q/255.,1.);}`;
class World{
  constructor(cv){const G=this.G=new GLX(cv),g=this.g=G.g;this.cv=cv;this.pr={stone:G.prog(QVS,STONEF),pano:G.prog(QVS,PANOF),comp:G.prog(QVS,COMPF),st:G.prog(WVS,WFS),inst:G.prog(WVS,WFS,'#define INST'),dst:G.prog(WVS,DEPF),dinst:G.prog(WVS,DEPF,'#define INST'),sky:G.prog(SKYVS,SKYFS),shaft:G.prog(QVS,SHAFTF.replace('uSeed,uShK;','uSeed,uShK;uniform float uSeed2;')),blur:G.prog(QVS,BLURF),post:G.prog(QVS,POSTF),bloom:G.prog(QVS,BLOOMF)};this.pours=[];this.blT=0;this.blS=0;this.ga=0;this.tau=70;this.hold=[0,0,0,0];this.holdC=[0,0,0];this.wat=[0,0,0];
    this.actors=[];this.q={scale:1,ms:4,mir:.5,sh:4,cap:2.2e6};this.bud=new Float32Array(5);this.budC=new Float32Array(15).fill(1);this.fruC=new Float32Array(9).fill(-1);this.exp=.415;this.sunK=1;this.dirty=true;this.first=true;this.frame=0;}
  async load(u8,vine,cb=()=>{}){const G=this.G,g=this.g,P=this.P=new Pack(u8),m=this.m=P.m,AT=m.AT,HT=m.HT,HU=m.HU;
    // 光の地図
    const pos=PK_.u8rows((await P.raw('pos')).subarray(0),AT),n=AT*HT,rgba=new Uint8Array(n*4);
    {const raw=await P.raw('pos');for(let i=0;i<n;i++){rgba[i*4]=pos[i];rgba[i*4+1]=pos[i+n];rgba[i*4+2]=pos[i+2*n];rgba[i*4+3]=raw[i+3*n];}}this.tPos=G.tex(AT,HT,g.RGBA8,g.RGBA,g.UNSIGNED_BYTE,rgba,{near:1});cb(.1);
    {const Y=PK_.join2(await P.raw('baseY')),R=PK_.u8rows(await P.raw('baseR'),AT),B=PK_.u8rows(await P.raw('baseB'),AT),o=new Float32Array(n*3),lut=new Float32Array(4096);for(let i=0;i<4096;i++)lut[i]=Math.pow(2,i/4095*18-14);for(let i=0;i<n;i++){let y=Y[i];y=(y>>>1)^-(y&1);Y[i]=(i%AT?Y[i-1]+y:y)&65535;const l=lut[Y[i]&4095];o[i*3]=l*R[i]/100;o[i*3+1]=l;o[i*3+2]=l*B[i]/80;}this.tBase=G.tex(AT,HT,g.RGB9_E5,g.RGB,g.FLOAT,o,{near:1});}cb(.2);
    this.tSl=G.tex(AT,HT,g.RGBA8,g.RGBA,g.UNSIGNED_BYTE,null,{near:1,layers:8});for(let k=0;k<8;k++){const b=PK_.u8rows(await P.raw('slot'+k),AT);for(let i=0;i<n;i++){rgba[i*4]=b[i];rgba[i*4+1]=b[i+n];rgba[i*4+2]=b[i+2*n];rgba[i*4+3]=b[i+3*n];}g.bindTexture(g.TEXTURE_2D_ARRAY,this.tSl.t);g.texSubImage3D(g.TEXTURE_2D_ARRAY,0,0,0,k,AT,HT,1,g.RGBA,g.UNSIGNED_BYTE,rgba);cb(.2+.05*k);}
    this.tSun=G.tex(AT*2,HU*2,g.R8,g.RED,g.UNSIGNED_BYTE,PK_.u8rows(await P.raw('sun'),AT*2));this.tLM=G.tex(AT,HT,g.RGBA16F,g.RGBA,g.HALF_FLOAT,null);this.fLM=G.fbo(this.tLM);this.ustep=[1/AT,1/HT];this.sunUV=[1/AT,1/HU];
    {const h=new Uint16Array((await P.raw('probe')).buffer);this.prb=new Float32Array(h.length);for(let i=0;i<h.length;i++)this.prb[i]=H2(h[i]);}
    // 形
    const attr=async(k,b)=>{const p=PK_.cols(PK_.join2(await P.raw(k+'.p')),3),N=new Int16Array(PK_.cols(PK_.join2(await P.raw(k+'.n')),2).buffer);G.attr(0,G.buf(p),3,g.UNSIGNED_SHORT,true);G.attr(1,G.buf(N),2,g.SHORT,true);G.attr(2,G.buf(PK_.cols(await P.raw(k+'.c'),4)),4,g.UNSIGNED_BYTE,true);return p;};
    {const v=g.createVertexArray();g.bindVertexArray(v);await attr('st');G.attr(3,G.buf(PK_.cols(PK_.join2(await P.raw('st.u')),2)),2,g.UNSIGNED_SHORT,true);G.attr(4,G.buf(PK_.cols(PK_.join2(await P.raw('st.s')),2)),2,g.UNSIGNED_SHORT,true);G.buf(PK_.idx(await P.raw('st.i')),g.ELEMENT_ARRAY_BUFFER);this.st={v,...m.static};this.grp={};for(const[a,o,c]of m.groups)this.grp[a]=[o,c];}cb(.7);
    this.ins=[];for(const i of m.inst){const k='i_'+i.name,v=g.createVertexArray();g.bindVertexArray(v);const p=await attr(k);let M=await P.raw(k+'.m'),K=await P.raw(k+'.k');if(M){M=PK_.cols(PK_.join4(M),12);M=new Float32Array(M.buffer);}else M=new Float32Array([1,0,0,0,0,1,0,0,0,0,1,0]);if(!K)K=new Uint8Array(i.n*3).fill(127);const b=G.buf(M);for(let r=0;r<3;r++)G.attr(5+r,b,4,g.FLOAT,false,48,r*16,1);G.attr(8,G.buf(K),3,g.UNSIGNED_BYTE,true,0,0,1);const p2=await P.raw(k+'.p2');if(p2){G.attr(9,G.buf(PK_.cols(PK_.join2(p2),3)),3,g.UNSIGNED_SHORT,true);G.attr(10,G.buf(new Int16Array(PK_.cols(PK_.join2(await P.raw(k+'.n2')),2).buffer)),2,g.SHORT,true);}G.buf(PK_.idx(await P.raw(k+'.i')),g.ELEMENT_ARRAY_BUFFER);this.ins.push({...i,v,M});}g.bindVertexArray(null);cb(.85);this.P=null;
    // 光の値
    const L=m.light;this.L=L;this.sunD=L.sun_dir;this.sunE=L.sun_e;this.slot=[];for(let k=0;k<8;k++){const s=L['slot'+k],c=s.slice(0,3),d=s.slice(3,6),nn=s.slice(6,9),y0=s[9],top=s[10]+s[11];const f=y=>[c[0]-this.sunD[0]/this.sunD[1]*y,0,c[2]-this.sunD[2]/this.sunD[1]*y];this.slot.push({c,d,n:nn,y0,ys:s[10],r:s[11],top,fa:f(y0),fb:f(top),A0:[1,1,1],A1:[1,1,1],E0:[0,0,0],E1:[0,0,0],K0:[1,1,1],K1:[1,1,1],t:99});}
    const sk=[0,1,2].map(i=>L.sky_zenith[i]*.30+L.sky_horizon[i]*.45+L.sky_ground[i]*.35),l=sk[0]*.2126+sk[1]*.7152+sk[2]*.0722;this.skyT=sk.map(x=>x/l);for(const s of this.slot)s.K0=s.K1=this.skyT;
    // 日から見た行列（中庭の中を覆う）
    {const z=this.sunD,e=v3.mul(z,30),V=M4.look(e,[0,0,0]);let lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(const x of[-5.6,7.4])for(const y of[-.1,8.7])for(const zz of[-5.6,7.4]){const p=M4.pt(V,[x,y,zz]);for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],p[i]);hi[i]=Math.max(hi[i],p[i]);}}this.sunM=M4.mul(M4.ortho(lo[0],hi[0],lo[1],hi[1],-hi[2]-9,-lo[2]),V);this.sunV=V;}
    this.tStat=G.tex(2048,2048,g.DEPTH_COMPONENT24,g.DEPTH_COMPONENT,g.UNSIGNED_INT,null,{cmp:1});this.fStat=G.fbo(null,this.tStat);this.tHer=G.tex(1024,1024,g.DEPTH_COMPONENT24,g.DEPTH_COMPONENT,g.UNSIGNED_INT,null,{cmp:1});this.fHer=G.fbo(null,this.tHer);this.herM=M4.ortho(-1,1,-1,1,-1,1);
    this.tSilk=G.tex(1024,1024,g.RGBA8,g.RGBA,g.UNSIGNED_BYTE,null,{mip:1});this.fSilk=G.fbo(this.tSilk);this.tSilkM=G.tex(1536,1536,g.RGBA16F,g.RGBA,g.HALF_FLOAT,null,{near:1});this.fSilkM=G.fbo(this.tSilkM);
    this.tStone=G.tex(1024,1024,g.RGBA8,g.RGBA,g.UNSIGNED_BYTE,null,{rep:1,mip:1,aniso:8});this.quad(this.pr.stone,G.fbo(this.tStone),1024,1024,{});g.bindTexture(g.TEXTURE_2D,this.tStone.t);g.generateMipmap(g.TEXTURE_2D);
    const SW=Math.min(8192,g.getParameter(g.MAX_TEXTURE_SIZE));this.tSky=G.tex(SW,1024,g.RGBA8,g.RGBA,g.UNSIGNED_BYTE,null,{mip:1,repS:1});this.quad(this.pr.pano,G.fbo(this.tSky),SW,1024,{uSunD:this.sunD,uSunE:this.sunE,uZ:v3.mul(lch(.66,.098,246),1.62),uH:v3.mul(lch(.93,.026,150),1.66),uG:L.sky_glow,uExp:1});g.bindTexture(g.TEXTURE_2D,this.tSky.t);g.generateMipmap(g.TEXTURE_2D);
    // 象嵌の下絵と、光の染みの地図
    {const N=2048,n=N*N,o=new Uint8Array(n*4);for(let k=0;k<4;k++){let i=k*n,q=k;for(let y=0;y<N;y++){let a=0;for(let x=0;x<N;x++,i++,q+=4){a=(a+vine[i])&255;o[q]=a;}}}this.tVine=G.tex(N,N,g.RGBA8,g.RGBA,g.UNSIGNED_BYTE,o,{rep:1,mip:1,aniso:8});}
    this.tBlm=G.tex(AT,HU,g.RGBA16F,g.RGBA,g.HALF_FLOAT,null);this.fBlm=G.fbo(this.tBlm);g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);
    // 続けて描けるように、模様の乗る面をまとめておく
    {const V={floor:1,lfloor:1,wall:2,twall:2,inner:2,column:3};this.runs=[];for(const[a,o,c]of m.groups){const k=V[a]||0,l=this.runs[this.runs.length-1];if(l&&l[0]===k)l[2]+=c;else this.runs.push([k,o,c]);}}
    // 映り込みの箱
    {const t=g.createTexture(),k=g.TEXTURE_CUBE_MAP;g.bindTexture(k,t);for(let i=0;i<6;i++)g.texImage2D(g.TEXTURE_CUBE_MAP_POSITIVE_X+i,0,g.RGBA8,128,128,0,g.RGBA,g.UNSIGNED_BYTE,null);g.texParameteri(k,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);g.texParameteri(k,g.TEXTURE_MAG_FILTER,g.LINEAR);g.generateMipmap(k);this.tEnv={t,k};this.fEnv=[];const d=G.depth(128,128);for(let i=0;i<6;i++){const f=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,f);g.framebufferTexture2D(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.TEXTURE_CUBE_MAP_POSITIVE_X+i,t,0);g.framebufferRenderbuffer(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.RENDERBUFFER,d.rb);this.fEnv.push(f);}}
    // 動くものを照らす場の格子：6 方向を奥行きに積む
    const pr=m.probe;this.pdim=[pr.x.length,pr.y.length,pr.z.length];this.pY=new Float32Array(8);pr.y.forEach((y,i)=>this.pY[i]=y);{const t=g.createTexture(),k=g.TEXTURE_3D;g.bindTexture(k,t);g.texImage3D(k,0,g.RGBA16F,this.pdim[0],this.pdim[1],this.pdim[2]*6,0,g.RGBA,g.FLOAT,null);for(const p of[g.TEXTURE_MIN_FILTER,g.TEXTURE_MAG_FILTER])g.texParameteri(k,p,g.LINEAR);for(const p of[g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T,g.TEXTURE_WRAP_R])g.texParameteri(k,p,g.CLAMP_TO_EDGE);this.tPrb={t,k};this.pbuf=new Float32Array(this.pdim[0]*this.pdim[1]*this.pdim[2]*6*4);}
    this.statShadow();cb(1);}
  common(){const c=this.cU||(this.cU={});c.uSunD=this.sunD;c.uSunC=v3.mul(this.sunE,this.sunK);c.uSunM=this.sunM;c.uHerM=this.herM;c.uStat=this.tStat;c.uHer=this.tHer;c.uSilk=this.tSilk;c.uSilkM=this.tSilkM;c.uSky=this.tSky;c.uEnv=this.tEnv;c.uLM=this.tLM;c.uSunT=this.tSun;c.uStone=this.tStone;c.uTime=c.uTimeW=this.time||0;c.uExp=this.exp;c.uPrb=this.tPrb;c.uPrY=this.pY;c.uGlo=this.m.glo;c.uGex=this.m.gex;c.uLMs=this.ustep;c.uSunUV=[1,this.m.HT/this.m.HU];c.uBud=this.bud;c.uBudC=this.budC;c.uFruC=this.fruC;c.uVine=this.tVine;c.uBlm=this.tBlm;c.uHp=this.hold;c.uHc=this.holdC;c.uWt=this.wat;const P=this.pours,n=Math.min(6,P.length),a=this.pA||(this.pA=new Float32Array(24)),b=this.pB||(this.pB=new Float32Array(18));for(let i=0;i<n;i++){const q=P[i];a.set(q.p,i*4);a[i*4+3]=q.r;for(let k=0;k<3;k++)b[i*3+k]=q.c[k]*q.g;}c.uPn=n;c.uPo=a;c.uPc=b;return c;}
  quad(P,f,w,h,...u){const g=this.g;g.bindFramebuffer(g.FRAMEBUFFER,f);g.viewport(0,0,w,h);g.disable(g.DEPTH_TEST);g.disable(g.BLEND);this.G.use(P,...u);this.G.fsq();}
  // 石に光を注ぐ。p: 当たる所、c: 色、R: 広がる半径、g: 明るさ
  pour(p,c,R=1.2,gl=1){const m=Math.max(...c);if(this.pours.length>=6)this.pours.shift();this.pours.push({p:p.slice(),c:c.slice(),b:c.map(x=>x/m),R,gl,t:0,r:.02,g:0});}
  bloom(dt){const g=this.g;for(const q of this.pours){q.t+=dt;q.r=q.R*(1-Math.exp(-q.t*1.15))+.05;q.g=q.gl*sstep(0,.35,q.t)*Math.exp(-Math.max(0,q.t-.5)/1.7);}this.pours=this.pours.filter(q=>q.t<9);
    const lit=this.slot.some(s=>s.lit)||this.pours.length||this.ga>0;if(lit)this.blT=this.tau*4.5;else this.blT=Math.max(0,this.blT-dt);this.blD=(this.blD||0)+dt;if(!this.blT){this.blD=0;return;}
    // 地図を四つの帯に分けて、一コマに一帯ずつ
    const n=4,HU=this.m.HU,y0=Math.floor(HU*this.blS/n),y1=Math.floor(HU*(this.blS+1)/n);this.blS=(this.blS+1)%n;const d=this.blA=this.blA||[0,0,0,0];for(let i=0;i<n;i++)d[i]+=dt;const T=d[(this.blS+n-1)%n];d[(this.blS+n-1)%n]=0;
    const B=this.pours.filter(q=>q.t<4.5),bo=new Float32Array(24),bc=new Float32Array(18);B.forEach((q,i)=>{bo.set(q.p,i*4);bo[i*4+3]=q.r;bc.set(q.b,i*3);});
    g.bindFramebuffer(g.FRAMEBUFFER,this.fBlm);g.viewport(0,0,this.m.AT,HU);g.enable(g.SCISSOR_TEST);g.scissor(0,y0,this.m.AT,y1-y0);g.disable(g.DEPTH_TEST);g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);
    this.G.use(this.pr.bloom,this.common(),{uPos:this.tPos,uLo:this.m.lo,uHi:this.m.hi,uNeu:this.skyT,uGa:this.ga,uK:1-Math.exp(-T*.42),uDec:1-Math.exp(-T/this.tau),uBo:bo,uBc:bc,uBn:B.length});this.G.fsq();g.disable(g.BLEND);g.disable(g.SCISSOR_TEST);}
  geo(st,ins,VP,skip,u={}){const g=this.g,G=this.G,c=this.common();G.use(st,c,{uVP:VP,uTwoS:0,uClip:-9,...u});g.bindVertexArray(this.st.v);if(skip&&skip.st){const v=st.u.uVn;for(const k in this.grp)if(!skip.st.includes(k)){const[o,n]=this.grp[k];if(v&&this.blT>0){const r=this.runs.find(r=>o>=r[1]&&o<r[1]+r[2]);g.uniform1i(v.l,r?r[0]:0);}else if(v)g.uniform1i(v.l,0);g.drawElements(g.TRIANGLES,n,g.UNSIGNED_INT,o*4);}}else this.stone(st);
    G.use(ins,c,{uVP:VP,uClip:-9,...u});for(const i of this.ins){if(skip&&skip.i&&skip.i.includes(i.name))continue;G.use(ins,{uGlo:i.lo,uGex:i.ex,uL:i.light,uNv:i.nv,uCube:i.lm==='cube'?1:0,uTwo:i.two,uTwoS:i.two,uTau:i.mat===12?[.20,.19,.17]:[.075,.13,.028]});g.bindVertexArray(i.v);g.drawElementsInstanced(g.TRIANGLES,i.ni,g.UNSIGNED_INT,0,i.n);}}
  stone(P){const g=this.g,v=P.u.uVn;if(v&&this.blT>0)for(const[k,o,n]of this.runs){g.uniform1i(v.l,k);g.drawElements(g.TRIANGLES,n,g.UNSIGNED_INT,o*4);}else{if(v)g.uniform1i(v.l,0);g.drawElements(g.TRIANGLES,this.st.ni,g.UNSIGNED_INT,0);}}
  statShadow(){const g=this.g;g.bindFramebuffer(g.FRAMEBUFFER,this.fStat);g.viewport(0,0,2048,2048);g.enable(g.DEPTH_TEST);g.depthMask(true);g.disable(g.BLEND);g.clear(g.DEPTH_BUFFER_BIT);g.enable(g.POLYGON_OFFSET_FILL);g.polygonOffset(1.5,3);this.geo(this.pr.dst,this.pr.dinst,this.sunM,{st:['floor','lfloor','terrace']});g.disable(g.POLYGON_OFFSET_FILL);}
  // 開口 k の絹の色を替える。A: 日の透ける色、E: 絹の面の明るさ、K: 開口から見える空の色
  setSlot(k,A,E,K,now){const s=this.slot[k];s.A0=s.A1;s.E0=s.E1;s.K0=s.K1;s.A1=A;s.E1=E;s.K1=K;s.t=now?99:0;s.lit=(Math.max(...A)-Math.min(...A))/Math.max(...A,1e-3)>.12;this.dirty=true;}
  fronts(s,p){ // 格子点への届き具合（シェーダーと同じ式、にじみなし）
    if(s.t>=16)return[1,1];const d=v3.sub(s.fb,s.fa),t=clamp(v3.dot(v3.sub(p,s.fa),d)/v3.dot(d,d),0,1),D=v3.len(v3.sub(p,v3.mad(s.fa,d,t)));return[sstep(0,1,(s.t-D*.55)/1.5),sstep(0,1,(s.t-1.1-D*.80)/2.6)];}
  compose(dt){let act=this.dirty||this.sunKp!==this.sunK;for(const s of this.slot)if(s.t<16){s.t+=dt;act=true;}this.lmN=(this.lmN||0)+1;if(!act)return false;this.dirty=false;this.sunKp=this.sunK;const u={uSm:this.m.smax,uLo:this.m.lo,uHi:this.m.hi,uSunE:this.sunE,uSunK:this.sunK,uPos:this.tPos,uBase:this.tBase,uSl:this.tSl,uTm:new Float32Array(this.slot.map(s=>s.t))};for(const[a,b]of[['uA0','A0'],['uA1','A1'],['uE0','E0'],['uE1','E1'],['uK0','K0'],['uK1','K1'],['uFa','fa'],['uFb','fb']])u[a]=new Float32Array(this.slot.flatMap(s=>s[b]));this.quad(this.pr.comp,this.fLM,this.m.AT,this.m.HT,u);
    // 格子
    const[nx,ny,nz]=this.pdim,p=this.m.probe,b=this.prb,o=this.pbuf,E=v3.mul(this.sunE,this.sunK);for(let x=0;x<nx;x++)for(let y=0;y<ny;y++)for(let z=0;z<nz;z++){const f=this.slot.map(s=>this.fronts(s,[p.x[x],p.y[y],p.z[z]]));for(let d=0;d<6;d++){const i=(((x*ny+y)*nz+z)*6+d)*35,q=((d*nz+z)*ny+y)*nx+x;for(let c=0;c<3;c++){let v=b[i+c];for(let k=0;k<8;k++){const s=this.slot[k],h=i+3+k*4,f0=f[k][0],f1=f[k][1];v+=E[c]*(lerp(s.A0[c],s.A1[c],f0)*b[h]+lerp(s.A0[c],s.A1[c],f1)*b[h+1])+lerp(s.E0[c],s.E1[c],f0)*b[h+2]+lerp(s.K0[c],s.K1[c],f0)*b[h+3];}o[q*4+c]=v;}o[q*4+3]=1;}}const g=this.g;g.bindTexture(g.TEXTURE_3D,this.tPrb.t);g.pixelStorei(g.UNPACK_ALIGNMENT,4);g.texSubImage3D(g.TEXTURE_3D,0,0,0,0,nx,ny,nz*6,g.RGBA,g.FLOAT,o);this.envN=0;return true;}
  targets(W,H){const g=this.g,G=this.G,q=this.q;const k=[W,H,q.ms,q.mir,q.sh].join();if(this.tk===k)return;this.tk=k;const del=t=>{if(!t)return;t.t&&g.deleteTexture(t.t);t.rb&&g.deleteRenderbuffer(t.rb);};if(this.T)for(const n in this.T){const x=this.T[n];if(x&&x.f)g.deleteFramebuffer(x.f);if(x){del(x.c);del(x.d);}}const T=this.T={};const mk=(w,h,o={},dep)=>{const c=G.tex(w,h,g.RGBA8,g.RGBA,g.UNSIGNED_BYTE,null,o),d=dep?(dep===2?G.tex(w,h,g.DEPTH_COMPONENT24,g.DEPTH_COMPONENT,g.UNSIGNED_INT,null,{near:1}):G.depth(w,h)):null;return{c,d,f:G.fbo(c,d),w,h};};
    T.main=mk(W,H,{},2);if(q.ms>1){const s=Math.min(q.ms,G.maxS),rb=g.createRenderbuffer();g.bindRenderbuffer(g.RENDERBUFFER,rb);g.renderbufferStorageMultisample(g.RENDERBUFFER,s,g.RGBA8,W,H);const d=G.depth(W,H,s),f=g.createFramebuffer();g.bindFramebuffer(g.FRAMEBUFFER,f);g.framebufferRenderbuffer(g.FRAMEBUFFER,g.COLOR_ATTACHMENT0,g.RENDERBUFFER,rb);g.framebufferRenderbuffer(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.RENDERBUFFER,d.rb);T.ms={c:{rb},d,f};}
    if(q.mir)T.mir=mk(Math.ceil(W*q.mir),Math.ceil(H*q.mir),{mip:1,maxLod:5},1);if(q.sh){const w=Math.ceil(W/q.sh),h=Math.ceil(H/q.sh);T.sh=mk(w,h);T.sh2=mk(w,h);}const w=Math.ceil(W/4),h=Math.ceil(H/4);T.b1=mk(w,h);T.b2=mk(w,h);}
  // 絹・小さな影を、日の向きから色つきで写す
  silkPass(){const g=this.g;for(const[f,t,m]of[[this.fSilk,this.tSilk,0],[this.fSilkM,this.tSilkM,1]]){g.bindFramebuffer(g.FRAMEBUFFER,f);const Z=m?1536:1024;g.viewport(0,0,Z,Z);g.clearColor(1,1,1,1);g.clear(g.COLOR_BUFFER_BIT);g.disable(g.DEPTH_TEST);g.enable(g.BLEND);g.blendEquationSeparate(g.FUNC_ADD,g.MIN);g.blendFuncSeparate(g.DST_COLOR,g.ZERO,g.ONE,g.ONE);for(const a of this.actors)a.tint&&a.tint(this,this.sunM,m);g.blendEquation(g.FUNC_ADD);g.disable(g.BLEND);if(!m){g.bindTexture(g.TEXTURE_2D,t.t);g.generateMipmap(g.TEXTURE_2D);}}}
  herPass(){const g=this.g;g.bindFramebuffer(g.FRAMEBUFFER,this.fHer);g.viewport(0,0,1024,1024);g.enable(g.DEPTH_TEST);g.depthMask(true);g.disable(g.BLEND);g.clear(g.DEPTH_BUFFER_BIT);g.enable(g.POLYGON_OFFSET_FILL);g.polygonOffset(1.5,3);for(const a of this.actors)a.shadow&&a.shadow(this);g.disable(g.POLYGON_OFFSET_FILL);}
  sky(VP,out){const g=this.g;g.depthFunc(g.LEQUAL);g.depthMask(false);this.G.use(this.pr.sky,this.common(),{uInv:inv4(VP),uOut:out,uPix:out?.0016:this.pix});this.G.fsq();g.depthMask(true);}
  env(i){const g=this.g,d=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]][i],up=[[0,-1,0],[0,-1,0],[0,0,1],[0,0,-1],[0,-1,0],[0,-1,0]][i],e=[-.6,1.5,.6],VP=M4.mul(M4.persp(Math.PI/2,1,.1,60),M4.look(e,v3.add(e,d),up));g.bindFramebuffer(g.FRAMEBUFFER,this.fEnv[i]);g.viewport(0,0,128,128);g.enable(g.DEPTH_TEST);g.depthMask(true);g.disable(g.BLEND);g.clear(g.DEPTH_BUFFER_BIT);const t=this.tEnv;this.tEnv=this.tEnv0||(this.tEnv0=this.blackCube());this.geo(this.pr.st,this.pr.inst,VP,{st:['medallion','upper','potsoil','tubsoil'],i:['dentil','rleaf','rstem','wrose','oleaf','orange','trunk','capital','baluster']},{uEye:e,uOut:1,uMirK:0,uRes:[128,128],uMir:this.tStone});this.sky(VP,1);for(const a of this.actors)a.envDraw&&a.envDraw(this,VP,e);this.tEnv=t;if(i===5){g.bindTexture(g.TEXTURE_CUBE_MAP,t.t);g.generateMipmap(g.TEXTURE_CUBE_MAP);}}
  blackCube(){const g=this.g,t=g.createTexture(),k=g.TEXTURE_CUBE_MAP;g.bindTexture(k,t);for(let i=0;i<6;i++)g.texImage2D(g.TEXTURE_CUBE_MAP_POSITIVE_X+i,0,g.RGBA8,1,1,0,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array([90,92,98,255]));g.texParameteri(k,g.TEXTURE_MIN_FILTER,g.LINEAR);return{t,k};}
  view(cam,W,H){const P=M4.persp(cam.fov*Math.PI/180,W/H,.05,70),V=M4.look(cam.e,cam.t);this.V=V;return this.VP=M4.mul(P,V);}
  render(cam,dt,W,H){const g=this.g,G=this.G,q=this.q;this.time=(this.time||0)+dt;this.frame++;this.targets(W,H);const T=this.T,c=this.common();this.compose(dt);this.silkPass();this.herPass();this.bloom(dt);
    if(this.first){for(let i=0;i<6;i++)this.env(i);this.first=false;this.envN=6;}else if(this.envN<18&&this.frame%2===0){this.env(this.envN%6);this.envN++;}
    const VP=this.view(cam,W,H),V=this.V;this.eye=cam.e;this.pix=2*Math.tan(cam.fov*Math.PI/360)/H;const base={uEye:cam.e,uOut:0,uRes:[W,H]};
    let mk=0;if(T.mir&&cam.e[1]>.02){mk=1;const R=new Float32Array([1,0,0,0,0,-1,0,0,0,0,1,0,0,0,0,1]),MV=M4.mul(VP,R),me=[cam.e[0],-cam.e[1],cam.e[2]];g.bindFramebuffer(g.FRAMEBUFFER,T.mir.f);g.viewport(0,0,T.mir.w,T.mir.h);g.enable(g.DEPTH_TEST);g.depthMask(true);g.disable(g.BLEND);g.clearColor(.4,.42,.45,1);g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT);
      this.geo(this.pr.st,this.pr.inst,MV,{st:['floor','lfloor','terrace','potsoil','tubsoil','mosaic'],i:['dentil','rleaf','rstem']},{uEye:me,uOut:1,uMirK:0,uRes:[T.mir.w,T.mir.h],uMir:this.tStone,uClip:.005});this.sky(MV,1);for(const a of this.actors)a.mirror&&a.mirror(this,MV,me);g.bindTexture(g.TEXTURE_2D,T.mir.c.t);g.generateMipmap(g.TEXTURE_2D);}
    const tgt=T.ms||T.main;g.bindFramebuffer(g.FRAMEBUFFER,tgt.f);g.viewport(0,0,W,H);g.enable(g.DEPTH_TEST);g.depthFunc(g.LEQUAL);g.depthMask(true);g.disable(g.BLEND);g.clear(g.DEPTH_BUFFER_BIT);
    for(const a of this.actors)a.draw&&a.draw(this,VP,cam);this.geo(this.pr.st,this.pr.inst,VP,null,{...base,uMirK:mk,uMir:mk?T.mir.c:this.tStone});this.sky(VP,0);if(this.garden)this.garden.draw(VP,cam);for(const a of this.actors)a.after&&a.after(this,VP,cam);
    if(T.ms){g.bindFramebuffer(g.READ_FRAMEBUFFER,T.ms.f);g.bindFramebuffer(g.DRAW_FRAMEBUFFER,T.main.f);g.blitFramebuffer(0,0,W,H,0,0,W,H,g.COLOR_BUFFER_BIT,g.NEAREST);if(T.sh)g.blitFramebuffer(0,0,W,H,0,0,W,H,g.DEPTH_BUFFER_BIT,g.NEAREST);}
    if(T.sh){this.quad(this.pr.shaft,T.sh.f,T.sh.w,T.sh.h,c,{uDep:T.main.d,uInv:inv4(VP),uEye:cam.e,uSeed:(this.frame%8)*.618%1,uSeed2:this.time,uShK:(this.shK===undefined?.013:this.shK)*this.exp});this.quad(this.pr.blur,T.sh2.f,T.sh.w,T.sh.h,{uT:T.sh.c,uPx:[1/T.sh.w,1/T.sh.h],uM:0});}
    this.quad(this.pr.blur,T.b1.f,T.b1.w,T.b1.h,{uT:T.main.c,uPx:[1/W,1/H],uM:1});this.quad(this.pr.blur,T.b2.f,T.b1.w,T.b1.h,{uT:T.b1.c,uPx:[1/T.b1.w,0],uM:2});this.quad(this.pr.blur,T.b1.f,T.b1.w,T.b1.h,{uT:T.b2.c,uPx:[0,1/T.b1.h],uM:2});
    this.quad(this.pr.post,null,this.cv.width,this.cv.height,{uT:T.main.c,uSh:T.sh?T.sh2.c:T.b1.c,uBl:T.b1.c,uShOn:T.sh?1:0,uSeed:this.frame%16*7,uPx:[1/W,1/H],uFade:this.fade===undefined?1:this.fade});}
}
function inv4(m){const a=m,o=new Float64Array(16),b=[];const[a00,a01,a02,a03,a10,a11,a12,a13,a20,a21,a22,a23,a30,a31,a32,a33]=a;b[0]=a00*a11-a01*a10;b[1]=a00*a12-a02*a10;b[2]=a00*a13-a03*a10;b[3]=a01*a12-a02*a11;b[4]=a01*a13-a03*a11;b[5]=a02*a13-a03*a12;b[6]=a20*a31-a21*a30;b[7]=a20*a32-a22*a30;b[8]=a20*a33-a23*a30;b[9]=a21*a32-a22*a31;b[10]=a21*a33-a23*a31;b[11]=a22*a33-a23*a32;const d=1/(b[0]*b[11]-b[1]*b[10]+b[2]*b[9]+b[3]*b[8]-b[4]*b[7]+b[5]*b[6]);o[0]=(a11*b[11]-a12*b[10]+a13*b[9])*d;o[1]=(a02*b[10]-a01*b[11]-a03*b[9])*d;o[2]=(a31*b[5]-a32*b[4]+a33*b[3])*d;o[3]=(a22*b[4]-a21*b[5]-a23*b[3])*d;o[4]=(a12*b[8]-a10*b[11]-a13*b[7])*d;o[5]=(a00*b[11]-a02*b[8]+a03*b[7])*d;o[6]=(a32*b[2]-a30*b[5]-a33*b[1])*d;o[7]=(a20*b[5]-a22*b[2]+a23*b[1])*d;o[8]=(a10*b[10]-a11*b[8]+a13*b[6])*d;o[9]=(a01*b[8]-a00*b[10]-a03*b[6])*d;o[10]=(a30*b[4]-a31*b[2]+a33*b[0])*d;o[11]=(a21*b[2]-a20*b[4]-a23*b[0])*d;o[12]=(a11*b[7]-a10*b[9]-a12*b[6])*d;o[13]=(a00*b[9]-a01*b[7]+a02*b[6])*d;o[14]=(a31*b[1]-a30*b[3]-a32*b[0])*d;o[15]=(a20*b[3]-a21*b[1]+a22*b[0])*d;return new Float32Array(o);}

// 薄絹：粗い布の計算（Verlet）を、表示側で細かくなめらかに補い、ひだを重ねる

const SN=8,SX=9,SY=24,SP=SX*SY;
// 穏やかな八色（透ける色）。午後の庭の、花と果実と空の色
const SILKC=[[.715,.118,22],[.800,.092,58],[.875,.092,90],[.825,.080,134],[.815,.058,206],[.735,.070,252],[.725,.084,304],[.795,.086,354]];
const SKVS=`layout(location=0)in vec2 aG;uniform sampler2D uCl;uniform int uRow;uniform vec4 uPl;uniform mat4 uVP;uniform float uTime,uLy;uniform vec3 uEy;out vec3 vP,vN;out vec2 vU;out float vZ;
vec3 gp(int i,int j){return texelFetch(uCl,ivec2(clamp(i,0,${SX-1}),uRow+clamp(j,0,${SY-1})),0).xyz;}
void wt(float t,out vec4 w,out vec4 d){float a=t*t,b=a*t;w=.5*vec4(-t+2.*a-b,2.-5.*a+3.*b,t+4.*a-3.*b,-a+b);d=.5*vec4(-1.+4.*t-3.*a,-10.*t+9.*a,1.+8.*t-9.*a,-2.*t+3.*a);}
// 一本ごとに深さも間隔も違うひだ。上の留めから下へ、少しずつ流れる
float fold(float u,float v){float p=uPl.z,a=uPl.x*(.42+.78*smoothstep(0.,.40,v)),k=6.2831853*uPl.y;float w=u+.034*sin(u*8.3+p*2.)+.020*sin(v*2.4+u*4.4+p)+.012*sin(u*19.+p*4.);float en=.60+.40*sin(u*5.7+p*5.+v*.9),q=k*w+p+.8*sin(v*1.9+p*3.);return a*(en*(sin(q)+.20*sin(2.*q+1.1+p))+.42*(1.-en)*sin(q*1.71+p*7.));}
void main(){vec2 g=aG*vec2(${SX-1}.,${SY-1}.);vec2 c=min(floor(g),vec2(${SX-2}.,${SY-2}.)),f=g-c;vec4 wu,du,wv,dv;wt(f.x,wu,du);wt(f.y,wv,dv);vec3 P=vec3(0.),U=P,W=P;for(int j=0;j<4;j++)for(int i=0;i<4;i++){vec3 q=gp(int(c.x)+i-1,int(c.y)+j-1);P+=q*wu[i]*wv[j];U+=q*du[i]*wv[j];W+=q*wu[i]*dv[j];}
 U*=${SX-1}.;W*=${SY-1}.;vec3 n=cross(W,U);n/=max(length(n),1e-6);
 // ひだ：上は細かく寄り、下へ行くほどゆったり開く
 float u=aG.x,v=aG.y;const float h1=.004;float d=fold(u,v),dd=(fold(u+h1,v)-fold(u-h1,v))/(2.*h1),dw=(fold(u,v+h1)-fold(u,v-h1))/(2.*h1);
 // 床や腕の上では、くしゃりと寄ったしわ
 float r=uPl.w;d+=r*(sin(u*9.+v*13.+uPl.z)*.5+sin(u*21.-v*17.+uPl.z*2.)*.34+sin(v*37.+u*5.)*.16);dd+=r*(4.5*cos(u*9.+v*13.+uPl.z)+6.3*cos(u*21.-v*17.+uPl.z*2.)+1.1*cos(v*37.+u*5.));dw+=r*(6.5*cos(u*9.+v*13.+uPl.z)-5.1*cos(u*21.-v*17.+uPl.z*2.)+8.1*cos(v*37.+u*5.));
 P+=n*(d+r*.9);U+=n*dd;W+=n*dw;n=cross(W,U);vN=n/max(length(n),1e-6);vP=P;vU=aG;vec4 h=uVP*vec4(P,1.);vZ=h.z/h.w*.5+.5;if(uLy!=0.){vec4 h2=uVP*vec4(P+normalize(uEy-P)*uLy,1.);h.z=h2.z/h2.w*h.w;}gl_Position=h;}`;
const G_WEAVE=`
// 織り：縁の折り返し、金糸のほそい縁取り、小花の浮き織り
vec3 weave(vec2 u,vec2 sz,float fy){vec2 p=u*sz,e=min(p,sz-p);float w=max(fwidth(p.x),fwidth(p.y));float ed=min(e.x,e.y);float hem=1.-smoothstep(.030-w,.030+w,ed);float gd=(smoothstep(.036-w,.036+w,ed)-smoothstep(.043-w,.043+w,ed))*clamp(.007/w,0.,1.);
 vec2 c=vec2(p.x,fy)/.17;c.x+=.5*mod(floor(c.y),2.);vec2 f=fract(c)-.5;float a=atan(f.y,f.x),r=length(f);float fl=1.-smoothstep(0.,w*7.+.03,r-(.135+.055*cos(a*5.)));float dt=1.-smoothstep(0.,w*7.+.03,abs(r-.05)-.012);fl=max(fl*(1.-dt*.6),0.)*clamp(.06/w-.6,0.,1.);return vec3(hem,gd,fl);}
`;
const SKFS=`in vec3 vP,vN;in vec2 vU;in float vZ;out vec4 o;uniform vec3 uEye,uC,uOutL;uniform vec2 uSz;uniform float uOut,uAl,uHung,uGlow;uniform vec3 uSN;${G_COL}${G_NOISE}${G_SUN}${G_AMB}${G_ENV}${G_WEAVE}
void main(){vec3 V=normalize(uEye-vP),N=normalize(vN);if(dot(N,V)<0.)N=-N;float nv=max(dot(N,V),.02),nl=dot(N,uSunD);vec3 wv=weave(vU,uSz,mix(vU.y*uSz.y,8.-vP.y,uHung));
 float pa=1./sqrt(nv*nv+.20);float th=(.80+.20*pa)*(1.+.9*wv.x+.45*wv.z);vec3 ct=pow(uC,vec3(.55+.55*th));
 float od=uHung*smoothstep(-.35,.35,dot(N,uSN)),oe=uHung-od;vec3 Af=mix(amb(vP,N),uOutL*.8,oe*.8),Ab=mix(amb(vP,-N),uOutL,od);vec3 S=uSunC*statVis(vP,N)*mix(silkT(vP),vec3(1.),uHung);S*=herVis(vP,N);
 vec3 cr=mix(uC,sqrt(uC),.25);float f1=clamp(nl,0.,1.),b1=clamp(-nl,0.,1.);
 float mu=max(dot(-V,uSunD),0.);vec3 c=cr*(Af+S*f1)*.50+ct*(Ab*.62+S*(b1*.62+.10))*uGlow+ct*S*pow(mu,10.)*.55*step(nl,0.);
 vec3 h=normalize(V+uSunD);float sh=pow(1.-nv,2.2);c+=mix(cr,vec3(dot(cr,vec3(.33))),.35)*Af*sh*.38;vec3 T=normalize(cross(N,vec3(0.,1.,.02)));float th2=dot(normalize(cross(N,T)),h);c+=S*pow(max(1.-th2*th2,0.),22.)*f1*mix(cr,vec3(1.),.4)*.16;
 vec3 gold=vec3(.86,.62,.30);c=mix(c,gold*(env(reflect(-V,N),.5)*.7+Af*.35+S*.25),wv.y*.75);
 float al=1.-pow(1.-uAl,.6+.5*th);al=max(al,wv.y*.8);vec3 r=uOut>.5?sqrt(min(c,4.)*.25):develop(c);o=vec4(r*al,al);}`;
const SKTF=`in vec3 vP,vN;in vec2 vU;in float vZ;out vec4 o;uniform vec3 uC,uSunD;uniform vec2 uSz;uniform float uAl;${G_WEAVE}void main(){vec3 N=normalize(vN);vec3 w=weave(vU,uSz,vU.y*uSz.y);float ns=dot(N,uSunD);float p=(.72+.28/sqrt(ns*ns+.12))*(1.+.9*w.x+.6*w.z);o=vec4(pow(uC,vec3(p))*mix(1.,.94,uAl)*mix(vec3(1.),vec3(.7,.6,.45),w.y),vZ);}`;
const SKDF=`void main(){}`;
const _s=x=>Math.sin(x);
class Silks{
  constructor(W){this.W=W;const G=W.G,g=W.g;this.p=G.prog(SKVS,SKFS);this.pt=G.prog(SKVS,SKTF);this.pd=G.prog(SKVS,SKDF);const U=72,V=96,vb=new Float32Array((U+1)*(V+1)*2),ix=new Uint16Array(U*V*6);let k=0;for(let j=0;j<=V;j++)for(let i=0;i<=U;i++){vb[k++]=i/U;vb[k++]=j/V;}k=0;for(let j=0;j<V;j++)for(let i=0;i<U;i++){const a=j*(U+1)+i;ix.set([a,a+1,a+U+1,a+1,a+U+2,a+U+1],k);k+=6;}const n1=k,ax=new Uint16Array(n1+U*V*6/4);ax.set(ix);for(let j=0;j<V;j+=2)for(let i=0;i<U;i+=2){const a=j*(U+1)+i,r=2*(U+1);ax.set([a,a+2,a+r,a+2,a+r+2,a+r],k);k+=6;}this.n=n1;this.n2=k-n1;/* 後半は、映り込みと光の色の地図に使う粗い網 */this.v=g.createVertexArray();g.bindVertexArray(this.v);G.attr(0,G.buf(vb),2,g.FLOAT,false);G.buf(ax,g.ELEMENT_ARRAY_BUFFER);g.bindVertexArray(null);
    this.d=new Float32Array(SX*SY*SN*4);this.t=G.tex(SX,SY*SN,g.RGBA32F,g.RGBA,g.FLOAT,this.d,{near:1});this.time=0;this.wind=.6;this.gust=0;this.puff=new Float32Array(8);this.s=SILKC.map((c,i)=>({i,c:lch(...c),mode:'floor',slot:-1,z:0,hung:0,P:new Float32Array(SP*3),Q:new Float32Array(SP*3),pin:new Float32Array(SX*3),pinRow:-1,pinK:new Float32Array(SX),tc:through(lch(...c)),ph:i*1.7+.4,sleep:0,rum:1,calm:0,w:.62,l:1.45,go:null}));
    this.her=null;this.body=(P,q,l,Q)=>{const R=this.her;if(!R)return;const y=P[q+1];if(y>1.30)return;{const sx=Math.sin(R.yaw),sz=Math.cos(R.yaw),f=(P[q]-R.bx)*sx+(P[q+2]-R.bz)*sz;if(f<.06){const g=Math.min(.06-f,.05);P[q]+=sx*g;P[q+2]+=sz*g;Q[q]+=sx*g;Q[q+2]+=sz*g;}}const dx=P[q]-R.bx,dz=P[q+2]-R.bz,r=Math.hypot(dx,dz),t=clamp((1.012+R.v[PI_.py]-y)/.988,0,1),m=y>1.0?.155:.145+.42*(Math.pow(t,.56)*.93+.07*t)+.056+.016*l;if(r<m){const f=m/Math.max(r,.02);P[q]=R.bx+dx*f;P[q+2]=R.bz+dz*f;}};}
  // 開口 k での寸法。b: 下端
  size(k){const s=this.W.slot[k];return{s,b:k<4?s.y0+.045:.10,hw:y=>k<4?s.r*.995:lerp(.875,s.r*.97,sstep(4.55,5.35,y)),n:k<4?.12:.02};}
  archPin(k,o){const{s,n}=this.size(k),R=s.r*.985;for(let i=0;i<SX;i++){const x=-R+2*R*i/(SX-1),y=s.ys+Math.sqrt(Math.max(0,R*R-x*x))-.012;for(let c=0;c<3;c++)o[i*3+c]=s.c[c]+s.d[c]*x+s.n[c]*n+(c===1?y:0);}return o;}
  // すぐに掛かった状態にする（検査・撮影用）
  hang(i,k){const c=this.s[i],o=this.archPin(k,c.pin),{b,s,hw}=this.size(k);for(let j=0;j<SY;j++)for(let x=0;x<SX;x++){const q=(j*SX+x)*3,y0=o[x*3+1],y=lerp(y0,b,j/(SY-1)),u=x/(SX-1)*2-1,w=Math.min(hw(y),s.r*.985),off=u*w-(-s.r*.985+2*s.r*.985*x/(SX-1));for(let a=0;a<3;a++)c.P[q+a]=c.Q[q+a]=(a===1?y:o[x*3+a]+s.d[a]*off);}c.mode='hung';c.slot=k;c.z=1;c.hung=1;c.pinRow=0;c.pinK.fill(1);c.sleep=0;c.rum=0;return c;}
  // 寄せてたぐった形（列ごとに山と谷）。床に落ちた絹の休みの形にもなる
  gather(i,p,a,h,o){const c=this.s[i],ca=Math.cos(a),sa=Math.sin(a),r=k=>{const x=_s(i*12.9898+k*78.233)*43758.5453;return x-Math.floor(x);};for(let j=0;j<SY;j++)for(let x=0;x<SX;x++){const q=(j*SX+x)*3,V=j/(SY-1),z=(x%2?1:-1),sp=clamp(.60+.34*_s(V*4.7+r(1)*3)+.20*Math.abs(V-.5),.36,1.02),u=(x/(SX-1)-.5)*c.w*sp,v=(V-.5)*c.l*.80,w=.17*_s(V*4.2+r(2)*6)+.05*_s(V*11+r(3)*6);o[q]=p[0]+ca*(u+w)+sa*v;o[q+1]=(p[1]||0)+h+(1.05-sp)*.075*(1+z*(.7+.3*_s(j*.7+x)));o[q+2]=p[2]-sa*(u+w)+ca*(v+.03*_s(x*1.3+r(4)*6));}return o;}
  lay(i,p,a,h=.03){const c=this.s[i];this.gather(i,p,a,h,c.P);c.Q.set(c.P);c.mode='floor';c.slot=-1;c.z=0;c.gth=1;c.hung=0;c.pinRow=-1;c.pinK.fill(0);c.sleep=0;c.rum=1;return c;}
  center(i){const c=this.s[i],o=[0,0,0];for(let k=0;k<SP;k++)for(let a=0;a<3;a++)o[a]+=c.P[k*3+a]/SP;return o;}
  collide(c,q,P,Q,fr){let x=P[q],y=P[q+1],z=P[q+2],hit=0;
    if(y<.012){y=.012;hit=1;}
    const B=SILK_BOX;for(const b of B){const dx=x-b[0],dz=z-b[1],ex=b[2]-Math.abs(dx),ez=b[3]-Math.abs(dz),ey=b[4]-y;if(ex>0&&ez>0&&ey>0){if(ey<Math.min(ex,ez)+.03)y=b[4];else if(ex<ez)x=b[0]+Math.sign(dx)*b[2];else z=b[1]+Math.sign(dz)*b[3];hit=1;}}
    {const dx=x-1.875,dz=z-1.25,r=Math.hypot(dx,dz);if(r<1.135&&y<.525){if(r>1.05||y<.34){const k=1.135/Math.max(r,.01);x=1.875+dx*k;z=1.25+dz*k;}else y=.525;hit=1;}}
    if(hit){const k=fr;Q[q]+=(x-Q[q])*k;Q[q+1]=y;Q[q+2]+=(z-Q[q+2])*k;}
    P[q]=x;P[q+1]=y;P[q+2]=z;}
  // つなぎの表。休みの長さは、畳んだ小さな布と、開口いっぱいに掛かった布の、二つの理想の形から作る
  links(){const I=[],K=[];const id=(x,j)=>j*SX+x;for(let j=0;j<SY;j++)for(let x=0;x<SX;x++){if(x<SX-1){I.push(id(x,j),id(x+1,j));K.push(.8,.8);}if(j<SY-1){I.push(id(x,j),id(x,j+1));K.push(1,1);}if(x<SX-1&&j<SY-1){I.push(id(x,j),id(x+1,j+1),id(x+1,j),id(x,j+1));K.push(.22,.22,.22,.22);}if(j<SY-2){I.push(id(x,j),id(x,j+2));K.push(.12,.10);}if(x<SX-2){I.push(id(x,j),id(x+2,j));K.push(.14,.26);}}
    this.li=new Uint16Array(I);this.lk=new Float32Array(K);const n=this.li.length/2;const len=f=>{const o=new Float32Array(n);for(let i=0;i<n;i++){const a=I[i*2],b=I[i*2+1],p=f(a%SX,a/SX|0),q=f(b%SX,b/SX|0);o[i]=Math.hypot(p[0]-q[0],p[1]-q[1]);}return o;};this.l0=len((x,j)=>[x/(SX-1)*.62,j/(SY-1)*1.45]);{const t=new Float32Array(SP*3);this.lg=this.s.map((c,i)=>{this.gather(i,[0,0,0],0,.03,t);const o=new Float32Array(n);for(let k=0;k<n;k++){const a=I[k*2]*3,b=I[k*2+1]*3;o[k]=Math.hypot(t[a]-t[b],t[a+1]-t[b+1],t[a+2]-t[b+2]);}return o;});}this.l1=[0,4].map(k=>len((x,j)=>this.ideal(k,x,j)));}
  ideal(k,x,j){const{s,b,hw}=this.size(k),R=s.r*.985,u=x/(SX-1)*2-1,y0=s.ys+Math.sqrt(Math.max(0,R*R-u*u*R*R))-.012,y=lerp(y0,b,j/(SY-1));return[u*Math.min(hw(y),R),y];}
  step(c,dt,T){const P=c.P,Q=c.Q,k=c.slot,n=SP,hung=c.mode==='hung',Z=k>=0?this.size(k):null,s=Z&&Z.s;if(!this.li)this.links();
    const zk=(k>=0?c.z:0)+10*(c.gth||0);if(c.zL!==zk){c.zL=zk;c.len=c.len||new Float32Array(this.l0.length);const l1=this.l1[k>3?1:0],lg=this.lg[c.i],z=k>=0?c.z:0,h=c.gth||0;for(let i=0;i<c.len.length;i++)c.len[i]=lerp(lerp(this.l0[i],lg[i],h),l1[i],z);}
    const dmp=hung?.985:c.mode==='floor'?.90:c.mode==='fall'?.968:.972,gr=c.mode==='fall'?-1.35:hung?-7.5:c.mode==='fly'?-3.2:-7.,hint=c.hint||0,puff=k>=0?this.puff[k]:0;
    for(let j=0;j<SY;j++)for(let x=0;x<SX;x++){const q=(j*SX+x)*3;const px=P[q],py=P[q+1],pz=P[q+2];let ax=0,ay=gr,az=0;
      if(hung){const v=j/(SY-1),g=this.gustAt(k,T-v*.8)+puff*(1.2+.6*_s(T*5.+x*.5-v*5.)),t=_s(T*1.7+x*.55+v*4.+c.ph)*.5+_s(T*2.9-x*.8+v*7.+c.ph*2)*.3,f=(g*1.15+t*.5*this.wind)*v*v;ax+=s.n[0]*f+s.d[0]*t*.16*v;az+=s.n[2]*f+s.d[2]*t*.16*v;}
      else if(c.mode==='fall'){const a=1.9*_s(T*1.9+j*.33+c.ph)+1.1*_s(T*3.1+x*.7);ax+=a*.7+(c.go?clamp((c.go[0]-px)*.62,-2,2):0);az+=1.3*_s(T*1.5+j*.27+c.ph*2)+(c.go?clamp((c.go[1]-pz)*.62,-2,2):0);ay+=.9*_s(T*2.3+j*.5+x*.4);}
      else if(c.mode==='fly'){ax+=_s(T*3.+j*.4+c.ph)*1.6;az+=_s(T*2.6+j*.5+x)*1.6;ay+=1.6*_s(T*2.2+j*.3);if(s){ax+=s.n[0]*1.3;az+=s.n[2]*1.3;}}
      else if(c.mode==='carry'){ax+=_s(T*1.6+j*.5+c.ph)*.16;az+=_s(T*1.3+j*.4)*.16;}
      if(hint>0){const e=Math.max(0,1-Math.abs(j/(SY-1)-.12-.1*_s(T*.9))*4.5);ay+=hint*e*(9.5+3*_s(T*3.1+x*.8));ax+=hint*e*1.2*_s(T*2.3+x);az+=hint*e*1.2*_s(T*1.9);}
      let vx=(px-Q[q])*dmp,vy=(py-Q[q+1])*dmp,vz=(pz-Q[q+2])*dmp;const m=Math.hypot(vx,vy,vz),M=c.mode==='carry'?.05:c.mode==='fall'?.045:.12;if(m>M){const f=M/m;vx*=f;vy*=f;vz*=f;}Q[q]=px;Q[q+1]=py;Q[q+2]=pz;P[q]=px+vx+ax*dt*dt;P[q+1]=py+vy+ay*dt*dt;P[q+2]=pz+vz+az*dt*dt;}
    const pr=c.pinRow,w=this.w||(this.w=new Float32Array(SP));w.fill(1);if(pr>=0)for(let x=0;x<SX;x++)if(c.pinK[x]>=1)w[pr*SX+x]=0;
    const pin=()=>{if(pr<0)return;for(let x=0;x<SX;x++){const f=c.pinK[x];if(f<=0)continue;const q=(pr*SX+x)*3;for(let a=0;a<3;a++){P[q+a]+=(c.pin[x*3+a]-P[q+a])*f;if(f>=1)Q[q+a]=P[q+a];}}};
    pin();const li=this.li,lk=this.lk,L=c.len,N=L.length,h1=hung?1:0,IT=hung?5:4;for(let it=0;it<IT;it++){for(let i=0;i<N;i++){const ia=li[i*2],ib=li[i*2+1],wa=w[ia],wb=w[ib],W=wa+wb;if(W===0)continue;const a=ia*3,b=ib*3,dx=P[b]-P[a],dy=P[b+1]-P[a+1],dz=P[b+2]-P[a+2],l=Math.sqrt(dx*dx+dy*dy+dz*dz)||1e-6,f=(l-L[i])/l*lk[i*2+h1]/W;P[a]+=dx*f*wa;P[a+1]+=dy*f*wa;P[a+2]+=dz*f*wa;P[b]-=dx*f*wb;P[b+1]-=dy*f*wb;P[b+2]-=dz*f*wb;}
      pin();
      if(hung){for(let j=1;j<SY;j++)for(let x=0;x<SX;x++){const q=(j*SX+x)*3,rx=P[q]-s.c[0],rz=P[q+2]-s.c[2];const u=rx*s.d[0]+rz*s.d[2],m=Z.hw(P[q+1])+.03,off=rx*s.n[0]+rz*s.n[2];if(off<.34&&Math.abs(u)>m){const f=(Math.sign(u)*m-u)*.5;P[q]+=s.d[0]*f;P[q+2]+=s.d[2]*f;}if(P[q+1]<Z.b-.05)P[q+1]=Z.b-.05;if(off<-.22){P[q]+=s.n[0]*(-.22-off);P[q+2]+=s.n[2]*(-.22-off);}}}
      else{const fr=c.mode==='floor'?.86:.25;for(let q=0;q<SP*3;q+=3)this.collide(c,q,P,Q,fr);if((c.mode==='carry')&&this.body)for(let q=0;q<SP*3;q+=3)this.body(P,q,c.layer||0,Q);}}
    let m=0;for(let q=0;q<SP*3;q+=7)m=Math.max(m,Math.abs(P[q]-Q[q]));c.mv=m;}
  gustAt(k,t){return this.wind*(.55+.45*_s(t*.43+k*.7)+.40*_s(t*.97+k*1.9)+.22*_s(t*1.71+k*2.7))+this.gust*(.8+.4*_s(t*2.1+k));}
  // 腕に掛ける：前腕の上を横切る線へ、列の途中を留める
  take(c,layer){c.mode='carry';c.layer=layer;c.slot=-1;c.z=0;c.pinRow=6;c.pinK.fill(.02);c.t=0;c.hint=0;c.sleep=0;}
  // 放り上げる：上の縁が、弧を描いてアーチへ届く
  fly(c,k){c.mode='fly';c.slot=k;c.t=0;c.from=c.P.slice(0,SX*3);c.pinRow=0;c.pinK.fill(1);c.pin.set(c.from);c.to=this.archPin(k,new Float32Array(SX*3));c.lit=false;}
  // 風にほどけて落ちる。go: 落ちて行く床の場所
  drop(c,go){c.mode='fall';c.t=0;c.go=go;c.pinRow=0;c.pinK.fill(1);c.sleep=0;}
  arms(c){const R=this.her;if(!R)return;const a=R.P[R.arm.l.h],b=R.P[R.arm.r.h],e=R.P[R.arm.l.f],f=R.P[R.arm.r.f],k=.42,A=v3.mix(a,e,k),B=v3.mix(b,f,k),m=v3.mix(A,B,.5),yaw=R.yaw,fw=[Math.sin(yaw),0,Math.cos(yaw)],rt=[Math.cos(yaw),0,-Math.sin(yaw)],h=v3.dot(v3.sub(A,m),rt),l=c.layer,nL=this.s.reduce((a,q)=>a+(q.mode==='carry'?1:0),0),tx=(l-(nL-1)/2)*(nL>1?Math.min(.105,.27/(nL-1)):0);c.lx=c.lx===undefined?tx:c.lx+(tx-c.lx)*.06;for(let x=0;x<SX;x++){const u=c.lx+(x/(SX-1)-.5)*c.w*(nL>1?.66:.80),o=Math.max(0,Math.abs(u)-Math.max(h,.10)-.035),y=lerp(B[1],A[1],clamp(u/Math.max(2*h,.05)+.5,0,1))+.047+.020*l-o*1.1;for(let i=0;i<3;i++)c.pin[x*3+i]=i===1?y:m[i]+rt[i]*(u*(1-.10*o))+fw[i]*(.006*l+.012*_s(x*1.7+l*2));}}
  update(dt){this.time+=dt;const T=this.time;this.acc=Math.min((this.acc||0)+dt,.05);const h=1/60;
    for(let k=0;k<8;k++)this.puff[k]*=Math.exp(-dt*.9);
    for(const c of this.s){c.t=(c.t||0)+dt;{const g=c.mode==='floor'||c.mode==='fall'&&c.t>2?1:0,q=c.gth||0;if(Math.abs(g-q)>.004)c.gth=q+(g-q)*(1-Math.exp(-dt*2.5));else c.gth=g;}
      if(c.mode==='carry'){this.arms(c);const k=Math.min(1,.02+Math.pow(c.t/.75,2));c.pinK.fill(k);}
      else if(c.mode==='fly'){const n=this.W.slot[c.slot].n;for(let x=0;x<SX;x++){const t=clamp((c.t-.05-.32*x/(SX-1))/1.75,0,1),e=1-Math.pow(1-t,2.6),b=Math.sin(Math.PI*Math.min(1,e*1.02));for(let i=0;i<3;i++)c.pin[x*3+i]=lerp(c.from[x*3+i],c.to[x*3+i],e)+n[i]*b*.42+(i===1?b*.30:0);}c.z=sstep(.15,1.9,c.t);if(c.t>1.35&&!c.lit){c.lit=true;this.onLit&&this.onLit(c);}if(c.t>2.2){c.mode='hung';c.z=1;}}
      else if(c.mode==='fall'){for(let x=0;x<SX;x++)c.pinK[x]=c.t>.15+.13*x?0:1;c.z=1-sstep(.5,3.6,c.t);if(c.t>3.7){c.z=0;c.slot=-1;const p=this.center(c.i);if(p[1]<.22||c.t>14){c.mode='floor';c.pinRow=-1;c.go=null;this.onLand&&this.onLand(c);}}}}
    while(this.acc>=h-1e-5){this.acc-=h;for(const c of this.s){if(c.mode==='floor'){if(c.mv!==undefined&&c.mv<.0006&&!(c.hint>0))c.sleep+=h;else c.sleep=0;if(c.sleep>.7)continue;}this.step(c,h,T-this.acc);}}
    for(const c of this.s){const a=c.mode==='hung'||c.mode==='fly'?1:0;c.hung+=(a*c.z-c.hung)*(1-Math.exp(-dt*4));c.cy=(c.cy||0)+((c.mode==='carry'?1:0)-(c.cy||0))*(1-Math.exp(-dt*4));const r=c.mode==='floor'?1:c.mode==='carry'?.45:0;c.rum+=(r-c.rum)*(1-Math.exp(-dt*3));const o=c.i*SP*4;for(let k=0;k<SP;k++){this.d[o+k*4]=c.P[k*3];this.d[o+k*4+1]=c.P[k*3+1];this.d[o+k*4+2]=c.P[k*3+2];}}
    const g=this.W.g;g.bindTexture(g.TEXTURE_2D,this.t.t);g.pixelStorei(g.UNPACK_ALIGNMENT,4);g.texSubImage2D(g.TEXTURE_2D,0,0,0,SX,SY*SN,g.RGBA,g.FLOAT,this.d);}
  un(c){const z=c.z;return{uCl:this.t,uRow:c.i*SY,uC:c.c,uPl:[lerp(.010+.011*(c.cy||0),c.slot>3?.052:.060,z)*(1-.4*c.rum),lerp(2.2+1.5*(c.cy||0),c.slot>3?5.3:6.2,z),c.ph,.016*c.rum],uSz:[lerp(c.w,1.9,z),lerp(c.l,6.1,z)],uAl:lerp(.90,.66,z),uHung:c.hung,uSN:c.slot>=0?this.W.slot[c.slot].n:[0,1,0]};}
  go(P,c,VP,...u){this.W.G.use(P,this.un(c),{uVP:VP},...u);const g=this.W.g;g.bindVertexArray(this.v);if(this.lo)g.drawElements(g.TRIANGLES,this.n2,g.UNSIGNED_SHORT,this.n*2);else g.drawElements(g.TRIANGLES,this.n,g.UNSIGNED_SHORT,0);}
  tint(W,M,m){this.lo=1;W.G.use(this.pt,W.common());for(const c of this.s)if(!c.hide&&(c.z<.25)==!!m)this.go(this.pt,c,M,{uLy:0,uSunD:W.sunD,uC:c.g===undefined||c.g>=1?c.tc:v3.mul(c.tc,c.g)});this.lo=0;}
  // 床や腕の上の絹は畳まれて濃いので、物として描く。掛かった絹は奥から順に重ねる
  solid(W,VP,e,out){const L=this.s.filter(c=>!c.hide&&c.z<.25).sort((a,b)=>(a.mode==='carry'?a.layer+1:0)-(b.mode==='carry'?b.layer+1:0));const g=W.g;W.G.use(this.p,W.common(),{uEye:e,uOut:out,uOutL:OUTL,uGlow:1});g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);for(const c of L)this.go(this.p,c,VP,{uLy:c.mode==='carry'?.058+(c.layer?.070+.080*c.layer:0):0,uEy:e});g.disable(g.BLEND);}
  thin(W,VP,e,out){const g=W.g;W.G.use(this.p,W.common(),{uEye:e,uOut:out,uOutL:OUTL,uGlow:1});g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.depthMask(false);const L=this.s.filter(c=>!c.hide&&c.z>=.25).map(c=>{const p=this.center(c.i);return[v3.len(v3.sub(p,e)),c];}).sort((a,b)=>b[0]-a[0]);for(const[,c]of L)this.go(this.p,c,VP,{uLy:0,uEy:e});g.depthMask(true);g.disable(g.BLEND);}
  after(W,VP,cam){this.solid(W,VP,cam.e,0);this.thin(W,VP,cam.e,0);}
  mirror(W,VP,e){this.lo=1;this.solid(W,VP,e,1);this.thin(W,VP,e,1);this.lo=0;}
  envDraw(W,VP,e){this.thin(W,VP,e,1);}
}
const OUTL=[.98,.97,.96];
const SILK_BOX=[[4.30,0,.24,.80,.505],[.25,4.30,.80,.24,.505],[-5.0,0,.43,5.2,.505]]; // 腰掛けと窓台
// 絹 c を開口に掛けた時の、日と空の通り方
// 冷たい色の絹は、暖かい日差しの中でも染まって見えるように、通す光の色だけを補う（布そのものの色は変えない）
function through(c){const k=clamp((c[2]-c[0])*1.6,0,1)*.85,w=[1/1.17,1/.98,1/.77],q=c.map((x,i)=>Math.pow(x,1+.45*k)*Math.pow(w[i],k)),Y=v=>v[0]*.2126+v[1]*.7152+v[2]*.0722,f=Y(c)/Y(q)*(1-.20*k),m=Math.max(...q)*f;return q.map(x=>x*f/Math.max(1,m));}
function silkLight(W,c0){const c=through(c0);const Y=v=>v[0]*.2126+v[1]*.7152+v[2]*.0722,sat=(p,k)=>{const q=c.map(x=>Math.pow(x,p)),f=k*Math.pow(Y(c),1.1)/Y(q);return q.map(x=>x*f);};const E=W.sunE,sk=W.skyT,a=sat(1.9,1.02),e=sat(1.6,1);return{A:a,E:e.map((x,i)=>x*(E[i]*.15+OUTL[i]*.34)),K:e.map((x,i)=>x*sk[i]*.34)};}

// 姫の描画：骨つきメッシュ。肌・目・髪・白い絹・金の刺繍を画素ごとに塗り、染まった光の格子と日差しで照らす

const PVS=`layout(location=0) in vec3 pos; layout(location=1) in vec4 nrm; layout(location=2) in vec4 tan; layout(location=3) in vec2 uv; layout(location=4) in vec4 col; layout(location=5) in uvec4 jnt; layout(location=6) in vec4 wgt; layout(location=7) in uint mat; layout(location=8) in vec3 rest;
uniform sampler2D BONE; uniform mat4 uVP;uniform vec3 uEye;uniform float pxK;
out vec3 vW,vN,vT,vR; out vec2 vUV; out vec4 vC; flat out uint vM;
void main(){mat4x3 m=mat4x3(0.); for(int k=0;k<4;k++){float w=wgt[k];if(w<=0.)continue;int j=int(jnt[k]);vec4 a=texelFetch(BONE,ivec2(0,j),0),b=texelFetch(BONE,ivec2(1,j),0),c=texelFetch(BONE,ivec2(2,j),0);m+=w*mat4x3(vec3(a.x,b.x,c.x),vec3(a.y,b.y,c.y),vec3(a.z,b.z,c.z),vec3(a.w,b.w,c.w));}
 vec3 w=m*vec4(pos,1.);vN=mat3(m)*nrm.xyz;vT=mat3(m)*tan.xyz;vUV=uv;vC=col;vM=mat;
 // 一画素より細い物は一画素ほどに太らせ、その分だけ薄くする（遠目の毛先・まつげ・眉・金細工の粒々を防ぐ）
 if(pxK>0.){float px=pxK*distance(w,uEye),h=1e3,k=.7;vec3 a=vec3(0.);float sg=uv.x*2.-1.;
  if(mat==3u&&col.b<.5){h=.020*(.45+.55*smoothstep(0.,.18,uv.y))*(1.-.88*pow(smoothstep(.58,1.,uv.y),1.2));a=cross(vT,vN);k=.85;}
  else if(mat==2u){a=vT;h=col.r>.5?.00036*pow(max(1.-uv.y,.02),.7):.00050;k=.55;}
  else if(mat==9u){a=vec3(0.,1.,0.);sg=uv.y*2.-1.;h=.0052*(1.-.66*uv.x)*.55;k=.60;}
  else if(mat==6u){a=vN;sg=1.;h=.0018;k=.50;}
  if(dot(a,a)>0.&&h<k*px){w+=normalize(a)*sg*(k*px-h);vC.a=mat==2u&&col.r<.5?max(h/(k*px),.55):h/(k*px);}else vC.a=1.;}
 vW=w;vR=rest;gl_Position=uVP*vec4(w,1.);}`;
const PFS=`in vec3 vW,vN,vT,vR;in vec2 vUV;in vec4 vC;flat in uint vM;out vec4 o;uniform vec3 uEye,eyeL,eyeR,lipP,fillD,fillC;uniform vec4 look;uniform float blushK,uOut;uniform sampler2D uVine;uniform vec4 uDye,uDy2;${G_COL}${G_NOISE}${G_SUN}${G_AMB}${G_ENV}
uniform vec4 uHp;uniform vec3 uHc;
const vec3 mood=vec3(1.);float dg(float nh,float a){float d=nh*nh*(a*a-1.)+1.;return a*a/(3.14159*d*d);}
float hsh(float n){return fract(sin(n*127.1)*43758.5453);}
// 金の刺繍：裾の蔓草と小花、帯の下に散る小さな花、胸元の蔓。uv は make.py が置く（スカート y=0..1、胴着 y=2..）
float ln(float d,float w,float r){return (1.-smoothstep(w,w+r,abs(d)))*clamp(w*1.6/r,0.,1.);}
float fl5(vec2 p,float R,float r){float a=atan(p.y,p.x),l=length(p);float k=R*(.62+.38*cos(a*5.));return max((1.-smoothstep(k-r,k+r*.4,l))*smoothstep(R*.12,R*.12+r,l),1.-smoothstep(R*.16,R*.16+r,l)*1.)*clamp(R*.8/r,0.,1.);}
float embr(vec2 uv){vec2 d=fwidth(uv);if(uv.y<1.5){float a=uv.x/.4,t=uv.y;float s=a*.55,y=(1.-t)*.99,r=max(fwidth(s)*0.+d.x*1.4,d.y)+.0006;float g=0.;if(y<.20){float N=34.,P=6.2831853*.55/N,x=s/P,i=floor(x),f=x-i;float w=.050+.016*sin(x*3.14159);g=max(g,ln(y-.012,.0034,r));g=max(g,ln(y-.0215,.0019,r));g=max(g,ln(y-w,.0026,r));float sg=mod(i,2.)*2.-1.;vec2 c=vec2((f-.5)*P,y-(.050+sg*.016));float an=atan(c.y,c.x)*sg,l=length(c);float sp=l-.022*(1.-(an+3.14159)/6.2831*.75);g=max(g,ln(sp,.0022,r)*step(.004,l));g=max(g,fl5(c-vec2(0.,sg*.001),.0115,r));vec2 lf=vec2(abs(f-.5)*P-.024,y-.050-sg*.010);float le=length(lf*mat2(.8,.6,-.6,.8)*vec2(.8,2.0));g=max(g,1.-smoothstep(.0085-r,.0085+r,le));if(mod(i,2.)>.5){vec2 q=vec2((f-.5)*P,y-.108);g=max(g,fl5(q,.0165,r));g=max(g,ln(q.x-.004*sin(q.y*90.),.0019,r)*step(abs(q.y+.022),.014));g=max(g,1.-smoothstep(.006-r,.006+r,length(vec2(abs(q.x)-.012,q.y+.018)*vec2(1.,2.))));g=max(g,ln(q.x,.0018,r)*step(abs(q.y-.030),.015));g=max(g,1.-smoothstep(.004-r,.004+r,length(q-vec2(0.,.048))));}}
  else{vec2 q=vec2(s/.17,y/.15);q.x+=.5*mod(floor(q.y),2.);vec2 c=(fract(q)-.5)*vec2(.17,.15);g=fl5(c,.0095,r)*smoothstep(.92,.70,y)*.9;}return clamp(g,0.,1.);}
 float x=abs(uv.x),y=uv.y-2.,r=max(d.x,d.y)*1.2+.0004,g=0.;g=max(g,ln(y-(.105+.020*sin(x*58.)),.0013,r));g=max(g,ln(y-(.135-.016*sin(x*58.+.6)),.0011,r));g=max(g,ln(x-(.012+.030*smoothstep(.02,.19,y)),.0012,r));{vec2 c=vec2(mod(x+.027,.054)-.027,y-.120);g=max(g,fl5(c,.0062,r));}{vec2 c=vec2(x,mod(y,.030)-.015);g=max(g,fl5(c,.0045,r)*step(y,.10)*step(.012,y));}return clamp(g,0.,1.)*step(x,.36);}
void main(){vec3 N=normalize(vN),v=normalize(uEye-vW);if(!gl_FrontFacing)N=-N;uint m=vM;vec3 T=normalize(vT-N*dot(vT,N));float al=1.;vec3 L=uSunD;vec3 A0=amb(vW,N);{vec3 d=uHp.xyz-vW;float l=length(d)+1e-4;A0+=uHc*(dot(N,d/l)*.42+.58)*1.15/(1.+l*l*15.);}vec3 S=uSunC*statVis(vW,N)*herVis(vW,N);S*=silkT(vW);float ao=vC.a;vec3 c;float nv=clamp(dot(N,v),0.,1.),nl=dot(N,L);
 vec3 h=normalize(v+L);float fl=clamp(dot(N,fillD)*.62+.38,0.,1.);A0+=fillC*dot(A0,vec3(.33))*fl*fl;{vec3 K=normalize(uSunD*.75+v*.75+vec3(0.,.40,0.));A0*=mix(.60,1.18,smoothstep(-.45,.95,dot(N,K)));}float nh=max(dot(N,h),0.);
 if(m==0u){ // 肌：光が回り込み、影の縁が赤く色づく
   vec3 p=vR; vec3 al0=lch(.815,.055,50.); float side=sign(p.x); vec3 E=p.x>0.?eyeL:eyeR; vec3 q=p-E;
   float face=smoothstep(1.44,1.47,p.y)*smoothstep(.06,.10,p.z);
   float ch=exp(-(pow((q.x*side-.012)/.021,2.)+pow((q.y+.036)/.016,2.)))*face; al0=mix(al0,lch(.76,.105,22.),ch*(.30+.30*blushK));
   float nz=exp(-pow(length((p-vec3(0,lipP.y+.031,p.z)).xy/vec2(.014,.011)),2.))*face; al0=mix(al0,lch(.79,.085,30.),nz*.35);
   float lidc=exp(-(pow(q.x/.024,2.)+pow((q.y-.013)/.010,2.)))*face; al0=mix(al0,lch(.79,.062,20.),lidc*.34);
   float und=exp(-(pow(q.x/.020,2.)+pow((q.y+.013)/.005,2.)))*face; 
   float ear=smoothstep(.062,.072,abs(p.x))*smoothstep(1.47,1.50,p.y)*smoothstep(1.57,1.55,p.y); al0=mix(al0,lch(.78,.085,28.),ear*.5);
   float lp=smoothstep(.42,.70,vC.r)*face; vec3 lc=mix(lch(.665,.098,22.),lch(.630,.100,20.),vC.g); al0=mix(al0,lc,lp*.88);
   float line=exp(-pow((p.y-lipP.y)/max(.0016,.6*fwidth(p.y)),2.))*lp*min(1.,.0016/max(.6*fwidth(p.y),1e-5)+.35); al0*=1.-.35*line;
   {float hs=vC.b*(.84+.28*vn(vec3(atan(p.x,p.z-.03)*46.,p.y*22.,1.))); al0*=mix(vec3(1.),vec3(.52,.38,.30),clamp(hs,0.,1.)*.78);}   // 生え際：髪の根もとの色と影
   al0*=1.+.02*vn(p*900.)+.03*(vn(p*60.)-.5);
   vec3 w3=vec3(.36,.25,.21); vec3 dl=clamp((vec3(nl)+w3)/(1.+w3),0.,1.); dl*=dl*mix(vec3(1.),vec3(1.05,.95,.92),.5)+(1.-dl)*vec3(.40,.31,.28); float a1=max(ao,.05); vec3 aoC=pow(vec3(a1),vec3(.62,1.0,1.05))+vec3(.050,.012,.014);
   c=al0*(A0*aoC*1.22+S*.86*dl); float ro=mix(.46,.26,lp); float F=.028+.97*pow(1.-nv,5.);
   c+=S*dg(nh,ro*ro+.02)*.022*max(nl,0.)*(1.+1.2*lp)*2.2; vec3 r=reflect(-v,N); c+=env(r,.55)*F*.55*ao*(1.+lp*1.0); c+=al0*A0*pow(1.-nv,3.)*.35*ao;
 } else if(m==1u){ // 目：白目・虹彩・瞳・映り込み。視線は骨が回す
   vec2 e=vUV; vec3 view=normalize(vec3(dot(v,normalize(vT)),0.,0.)); float r=length(e); float R=.64; 
   // 角膜の奥の虹彩：見る角度で少しずれる
   vec3 Z=normalize(vN); vec3 X=normalize(cross(vec3(0,1,0),look.xyz)),Y=cross(look.xyz,X); vec2 vo=vec2(dot(v,X),dot(v,Y)); vec2 ie=e-vo*.085*smoothstep(R,0.,r); float ir=length(ie)/R; float an=atan(ie.y,ie.x);
   vec3 sc=mix(lch(.945,.012,70.),lch(.86,.045,28.),smoothstep(.62,1.,r)*.55); float fib=.5+.5*sin(an*34.+3.*vn(vec3(ie*22.,2.)))*vn(vec3(an*7.,ir*5.,1.)); float lim=smoothstep(.76,.99,ir);
   vec3 ic=mix(lch(.58,.036,165.),lch(.40,.034,205.),smoothstep(.35,.95,ir)); ic=mix(ic,lch(.62,.06,85.),smoothstep(.62,.40,ir)*.5); ic*=.72+.55*fib; ic=mix(ic,lch(.26,.05,190.),lim*.85); ic*=mix(1.35,.50,smoothstep(-.7,.8,ie.y/R)); 
   float pu=smoothstep(.455,.405,ir); ic=mix(ic,lch(.15,.03,250.),pu); float im=smoothstep(1.03,.95,ir); vec3 al1=mix(sc,ic,im);
   float lidS=smoothstep(.95,.25,e.y+.12*abs(e.x))*.62+.38; float cor=1.-.35*smoothstep(.5,1.,abs(e.x));
   c=al1*(A0*.92+S*.42*clamp(nl+.35,0.,1.))*lidS*cor*mix(1.,1.25,im); vec3 r3=reflect(-v,normalize(Z)); float F=.03+.97*pow(1.-nv,5.); c+=env(r3,.08)*F*1.6*lidS;
   vec2 g=e-vec2(-.17,.20)-vo*.05; float hi=smoothstep(.105,.075,length(g*vec2(1.,.85))); vec2 g2=e-vec2(.16,-.19)-vo*.03; float hi2=smoothstep(.075,.035,length(g2)); c=mix(c,vec3(1.35,1.30,1.22)*mix(.75,1.,1.),hi*.95); c+=vec3(.55,.62,.62)*hi2*.28;
 } else if(m==2u){ // 睫毛
   c=lch(.27,.045,40.)*(A0*.75+S*.25); al=vC.a;
 } else if(m==9u){ // 眉：短い毛の流れ
   float t=vUV.x,y=vUV.y*2.-1.; float st=vn(vec3(t*42.-y*5.,y*2.5,3.))*.5+.5; float st2=vn(vec3(t*90.-y*9.,y*3.,8.))*.5+.5; float ed=1.-smoothstep(.35,1.,abs(y)+.25*st); {float q=smoothstep(.026,.009,fwidth(t));st2=mix(.5,st2,q);} al=mix(1.,vC.a,.5)*ed*smoothstep(0.,.10,t)*smoothstep(1.,.86,t)*(.50+.42*st2); c=lch(.43,.055,54.)*(A0*1.15+S*.35*clamp(nl+.3,0.,1.));
 } else if(m==3u){ // 髪：繊維に沿った二本の照り
   S=mix(S,vec3(dot(S,vec3(.30,.50,.20))),.42);ao=mix(.40,1.,ao); A0=mix(A0,vec3(dot(A0,vec3(.3,.5,.2)))*vec3(1.06,1.,.98),.45);
   float sd=vC.g*61.; float u=vUV.x; float s1=vn(vec3(u*18.+sd,vUV.y*1.3,sd)),s2=vn(vec3(u*52.+sd*3.,vUV.y*2.2,sd+4.)),s3=vn(vec3(u*130.+sd*7.,vUV.y*3.,sd+9.)); float fw=fwidth(u); s1*=smoothstep(.10,.03,fw); s2*=smoothstep(.034,.010,fw); s3*=smoothstep(.014,.004,fw); float st=s1*.35+s2*.4+s3*.35;
   float ed=1.-pow(abs(u*2.-1.),1.0); al=vC.b>.5?1.:smoothstep(.02,.34,ed+.26*(s2+.6*s3)+.10-smoothstep(.62,1.,vUV.y)*.62-smoothstep(.055,.0,vUV.y)*.55); if(vC.b>.5){float g=vC.a*1.35-.12-vn(vec3(u*46.,vUV.y*3.,2.))*.62-vn(vec3(u*120.,vUV.y*5.,7.))*.30;al=clamp(g/max(fwidth(g),.05)+.5,0.,1.);}else al=clamp((al-.42)/max(fwidth(al),.02)+.5,0.,1.)*mix(1.,sqrt(vC.a),.6);
   float dep=vC.r; vec3 base=mix(lch(.350,.048,58.),lch(.590,.080,68.),clamp(.10+.50*st+.40*smoothstep(.05,.80,vUV.y),0.,1.)); base*=mix(.40,1.22,dep);base=mix(base,lch(.56,.062,55.),(1.-step(.5,vC.b))*smoothstep(.10,.0,vUV.y)*.55); base=mix(base,lch(.66,.086,74.),.26*clamp(s1,0.,1.));
   vec3 t=normalize(T+N*(.22*st)); float tl=dot(t,L),tv=dot(t,v); float dif=sqrt(max(0.,1.-tl*tl)); float wrap=clamp((nl+.45)/1.45,0.,1.);
   vec3 rgb=base; c=rgb*(A0*ao*.98+S*dif*wrap*.62*(.35+.65*ao)); float th=dot(t,h); float k1=pow(max(1.-pow(th+.06+.10*s2,2.),0.),220.),k2=pow(max(1.-pow(th-.10+.12*s3,2.),0.),60.); float back=pow(max(dot(-v,L),0.),3.);
   c+=S*(vec3(.30,.27,.22)*k1*.30+rgb*k2*.85)*wrap*ao; c+=rgb*S*back*.75*(1.-ao*.3)*(.5+.5*st); vec3 r=reflect(-v,normalize(N+t*.0)); float ta=dot(t,normalize(v+vec3(0,1,0)));float ks=pow(max(1.-pow(ta+.08*s2,2.),0.),26.); c+=dot(A0,vec3(.33))*vec3(1.04,1.,.92)*ks*.13*ao*(.6+.6*st); c+=rgb*A0*pow(1.-nv,3.)*.4*ao;
 } else if(m==4u||m==10u||m==11u){ // 布：色は頂点、織りと折りは画素で
   ao=mix(.36,1.,ao); vec3 al0=vC.rgb*vC.rgb; float gd=0.; if(m==11u){gd=embr(vUV);} float wv=1.+.035*sin(vUV.x*2600.)*sin(vUV.y*2600.)*smoothstep(1.6,.6,length(uEye-vW)); al0*=wv;
   // 光を着る：白い絹だけが、裾から染み上がって染まる
   vec2 vq=vec2(vUV.x/.4*.55,(1.-vUV.y)*.99)/1.10,vgx=dFdx(vq),vgy=dFdy(vq);
   if(uDye.a>.003){float w=smoothstep(.30,.62,min(al0.r,min(al0.g,al0.b))),y=vR.y,n=(vn(vec3(vR.xz*7.,y*5.))-.5)*.16,f=uDy2.x;float d=w*uDye.a*smoothstep(f+.05,f-.30,y+n)*(1.-.62*smoothstep(.10,1.05,y));vec3 h=uDye.rgb,h2=h*h;al0*=mix(vec3(1.),mix(h,h2,.18),d*.86);
     if(m==11u&&vUV.y<1.5){float yy=(1.-vUV.y)*.99;vec4 q=textureGrad(uVine,vq,vgx,vgy);float k=smoothstep(0.,.2,(f+.02-yy)*1.9-q.a*.55)*uDye.a*smoothstep(1.02,.62,yy)*w;vec3 lf=mix(h2*mix(h,vec3(1.),.45)*.94,lch(.80,.050,145.),.24),pt=h2*mix(h,vec3(1.),.1)*.92;al0=mix(al0,lf,q.r*k*.62);al0=mix(al0,pt,q.g*k*.85);gd=max(gd,q.b*k*.85);}}
   float tr=.55; float f1=clamp((nl+.22)/1.22,0.,1.),b1=clamp((-nl+.10)/1.10,0.,1.); c=al0*(A0*ao+S*.95*(f1*(1.-tr*.40)+b1*tr*.8)); float sheen=pow(1.-nv,2.6); c+=mix(al0,vec3(dot(al0,vec3(.33))),.25)*(A0*ao+S*.25*f1)*sheen*.62; c+=S*dg(nh,.30)*.018*max(nl,0.); c+=env(reflect(-v,N),.7)*(.02+.12*pow(1.-nv,5.))*ao*.5; if(gd>0.){vec3 ga=lch(.76,.125,80.);float sp=vn(vR*1100.);vec3 F=ga+(1.-ga)*pow(1.-nv,5.);vec3 g=ga*(A0*.86*ao+S*f1*.62)*(.72+.56*sp)+env(reflect(-v,normalize(N+.22*(vec3(vn(vR*700.),vn(vR*700.+7.),vn(vR*700.+3.))-.5))),.4)*F*.30*ao+S*F*min(dg(nh,.16)*.10,1.4)*f1;c=mix(c,g,gd);}
 } else if(m==5u){ // 小花の飾り
   vec3 al0=vC.rgb*vC.rgb; float f1=clamp((nl+.3)/1.3,0.,1.),b1=clamp((-nl+.2)/1.2,0.,1.); c=al0*(A0*(.55+.45*ao)*1.05+S*.9*(f1*.75+b1*.4)); c+=al0*A0*pow(1.-nv,3.)*.4;
 } else if(m==6u){ // 金
   vec3 al0=vC.rgb*vC.rgb; vec3 r=reflect(-v,N); vec3 F=al0+(1.-al0)*pow(1.-nv,5.); c=env(r,.22)*F*1.25*(.4+.6*ao)+al0*A0*.35*ao; c+=S*F*min(dg(nh,.10)*.10,3.)*max(nl,0.);
 } else if(m==7u){ // 真珠と宝石
   vec3 al0=vC.rgb*vC.rgb; vec3 r=reflect(-v,N); float F=.05+.95*pow(1.-nv,4.); c=al0*(A0*(.5+.5*ao)*1.05+S*.7*clamp((nl+.3)/1.3,0.,1.)); c+=env(r,.12)*F*.9; c+=mix(lch(.86,.05,340.),lch(.88,.045,200.),nv)*A0*.12; c+=S*min(dg(nh,.06)*.03,2.5);
 } else { c=vC.rgb*vC.rgb*A0*.26*vec3(1.,.80,.76); }

 c=min(c,vec3(6.));
#ifdef FLAT
 if(al<.5)discard;al=1.;
#endif
 o=vec4(uOut>.5?sqrt(min(c,4.)*.25):develop(c),al);}`;
const DFS=`in vec2 vUV;in vec4 vC;flat in uint vM;out vec4 o;void main(){if(vM==2u||vM==9u)discard;if(vM==3u&&vC.b<.5&&vUV.y>.93)discard;o=vec4(1);}`;
class PrincessMesh{
  constructor(W,buf){this.W=W;const G=this.G=W.G,g=this.g=W.g;const dv=new DataView(buf.buffer,buf.byteOffset,buf.byteLength);if(dv.getUint32(0,true)!==0x534e5250)throw new Error('姫のファイルの印が違います');const jl=dv.getUint32(4,true),h=this.h=JSON.parse(new TextDecoder().decode(buf.subarray(8,8+jl)));const base=8+jl;const get=(k,T)=>{const[o,l]=h.buf[k];return new T(buf.slice(base+o,base+o+l).buffer);};
    this.n=h.n;this.pos=get('pos',Float32Array);this.cur=this.pos.slice();this.bones=h.bones;this.nb=h.bones.length;this.name={};h.bones.forEach((b,i)=>this.name[b.name]=i);
    this.mo={};this.mw={};let hi=0;for(const m in h.morph){this.mo[m]={i:get('mi_'+m,Uint32Array),d:get('md_'+m,Float32Array),ni:get('ni_'+m,Uint32Array),nd:get('nd_'+m,Int8Array)};this.mw[m]=0;for(const i of this.mo[m].i)hi=Math.max(hi,i+1);}this.mHi=hi;this.mPrev='';
    this.p=G.prog(PVS,PFS);this.pf=G.prog(PVS,PFS,'#define FLAT');this.pd=G.prog(PVS,DFS);const v=this.v=g.createVertexArray();g.bindVertexArray(v);const at=(l,k,T,n,t,norm,int)=>{const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,get(k,T),g.STATIC_DRAW);g.enableVertexAttribArray(l);if(int)g.vertexAttribIPointer(l,n,t,0,0);else g.vertexAttribPointer(l,n,t,norm,0,0);return b;};
    this.pb=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,this.pb);g.bufferData(g.ARRAY_BUFFER,this.cur,g.DYNAMIC_DRAW);g.enableVertexAttribArray(0);g.vertexAttribPointer(0,3,g.FLOAT,false,0,0);this.n0=get('nrm',Int8Array);this.nc=this.n0.slice();this.nb0=at(1,'nrm',Int8Array,4,g.BYTE,true);at(2,'tan',Int8Array,4,g.BYTE,true);at(3,'uv',Float32Array,2,g.FLOAT,false);at(4,'col',Uint8Array,4,g.UNSIGNED_BYTE,true);at(5,'jnt',Uint8Array,4,g.UNSIGNED_BYTE,false,true);at(6,'wgt',Uint8Array,4,g.UNSIGNED_BYTE,true);at(7,'mat',Uint8Array,1,g.UNSIGNED_BYTE,false,true);at(8,'pos',Float32Array,3,g.FLOAT,false);
    const ix=get('idx',Uint32Array);G.buf(ix,g.ELEMENT_ARRAY_BUFFER);this.ni=ix.length;g.bindVertexArray(null);
    this.B=new Float32Array(this.nb*12);this.bt=G.tex(3,this.nb,g.RGBA32F,g.RGBA,g.FLOAT,this.B,{near:1});this.root=[0,0,0];this.look=[0,0,1];this.blush=0;this.visible=true;this.dye=[1,1,1,0];this.dyF=0;}
  // 骨の行列（3 行 × 4 列、世界座標）を受け取る
  setBones(m){this.B.set(m);const g=this.g;g.bindTexture(g.TEXTURE_2D,this.bt.t);g.pixelStorei(g.UNPACK_ALIGNMENT,4);g.texSubImage2D(g.TEXTURE_2D,0,0,0,3,this.nb,g.RGBA,g.FLOAT,this.B);}
  morph(){let k='';for(const m in this.mw)k+=Math.round(this.mw[m]*400)+',';if(k===this.mPrev)return;this.mPrev=k;const c=this.cur;c.set(this.pos.subarray(0,this.mHi*3));for(const m in this.mw){const w=this.mw[m];if(Math.abs(w)<.002)continue;const{i,d}=this.mo[m];for(let q=0,l=i.length;q<l;q++){const a=i[q]*3,b=q*3;c[a]+=d[b]*w;c[a+1]+=d[b+1]*w;c[a+2]+=d[b+2]*w;}}
    const g=this.g;g.bindBuffer(g.ARRAY_BUFFER,this.pb);g.bufferSubData(g.ARRAY_BUFFER,0,c,0,this.mHi*3);
    const n=this.nc;let hi=0;n.set(this.n0);for(const m in this.mw){const w=Math.min(1,this.mw[m]);if(w<.02)continue;const{ni,nd}=this.mo[m];for(let q=0,l=ni.length;q<l;q++){const a=ni[q]*4,b=q*3;for(let k=0;k<3;k++)n[a+k]=Math.max(-127,Math.min(127,n[a+k]+nd[b+k]*w));}if(ni.length)hi=Math.max(hi,ni[ni.length-1]+1);}this.nHi=Math.max(hi,this.nHi||0);if(this.nHi){g.bindBuffer(g.ARRAY_BUFFER,this.nb0);g.bufferSubData(g.ARRAY_BUFFER,0,n,0,this.nHi*4);}}

  un(){const f=this.h.face,V=this.W.V||[1,0,0,0,0,1,0,0,0,0,1,0],z=[V[2],V[6],V[10]],x=[V[0],V[4],V[8]];return{BONE:this.bt,eyeL:f.eyeL,eyeR:f.eyeR,lipP:f.lip.slice(0,3),look:[...this.look,0],blushK:this.blush,fillD:v3.nrm([z[0]*.8+x[0]*.35,.55,z[2]*.8+x[2]*.35]),fillC:[.20,.20,.215],uDye:this.dye,uDy2:[this.dyF,0,0,0]};}
  go(P){const g=this.g;g.bindVertexArray(this.v);g.drawElements(g.TRIANGLES,this.ni,g.UNSIGNED_INT,0);}
  // 日差しの影：姫のまわりだけを写す
  shadow(W){this.morph();if(!this.visible)return;const c=[this.root[0],.92,this.root[2]],V=M4.look(v3.mad(c,W.sunD,3),c);W.herM=M4.mul(M4.ortho(-1.25,1.25,-1.25,1.25,.5,6.5),V);this.G.use(this.pd,this.un(),{uVP:W.herM,uEye:c,pxK:0});this.go();for(const a of W.actors)a.small&&a.small(W,W.herM);}
  draw(W,VP,cam){if(!this.visible)return;const g=this.g;g.enable(g.SAMPLE_ALPHA_TO_COVERAGE);const ms=W.T.ms;const P=ms?this.p:this.pf;if(!ms)g.disable(g.SAMPLE_ALPHA_TO_COVERAGE);this.G.use(P,W.common(),this.un(),{uVP:VP,uEye:cam.e,uOut:0,pxK:2*Math.tan(cam.fov*Math.PI/360)/W.T.main.h});this.go();g.disable(g.SAMPLE_ALPHA_TO_COVERAGE);}
  mirror(W,VP,e){if(!this.visible)return;this.G.use(this.pf,W.common(),this.un(),{uVP:VP,uEye:e,uOut:1,pxK:0});this.go();}
}

// 姫の動き：骨の姿勢、足を地面に留めた歩き、手の届かせ方、まなざし、髪と裾の揺れ

// 中庭の通り道：噴水・鉢・腰掛け・壁をよけて歩く
const NAV={R:4.10,C:[[1.875,1.25,1.60],[-4.15,4.15,.98],[4.2,-4.1,.98],[4.2,4.2,.98],[4.35,-1.25,.80],[4.35,3.75,.80],[-1.25,4.35,.80],[2.85,4.35,.80],[-4.42,-4.42,.80]],B:[[4.30,0,.66,1.22],[.25,4.30,1.22,.66]],n:42,
 d(x,z){let d=Math.min(this.R-Math.abs(x),this.R-Math.abs(z));for(const[a,b,r]of this.C)d=Math.min(d,Math.hypot(x-a,z-b)-r);for(const[a,b,p,q]of this.B){const u=Math.abs(x-a)-p,v=Math.abs(z-b)-q;d=Math.min(d,u>0&&v>0?Math.hypot(u,v):Math.max(u,v));}return d;},
 push(x,z){for(let k=0;k<4;k++){const d=this.d(x,z);if(d>=0)break;const h=.02,gx=this.d(x+h,z)-this.d(x-h,z),gz=this.d(x,z+h)-this.d(x,z-h),l=Math.hypot(gx,gz)||1;x-=gx/l*d*1.03;z-=gz/l*d*1.03;}return[x,z];},
 free(x,z){let q=[clamp(x,-this.R,this.R),clamp(z,-this.R,this.R)];for(let i=0;i<6;i++)q=this.push(...q);if(this.d(...q)>=-.02)return q;let b=null,bd=1e9;for(let a=-4;a<=4;a+=.2)for(let c=-4;c<=4;c+=.2)if(this.d(a,c)>.02){const e=Math.hypot(a-x,c-z);if(e<bd){bd=e;b=[a,c];}}return b;},
 see(a,b){const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(L/.08);for(let i=1;i<n;i++)if(this.d(lerp(a[0],b[0],i/n),lerp(a[1],b[1],i/n))<-.03)return false;return true;},
 path(a,b){if(this.see(a,b))return[b];const n=this.n,S=2*this.R/(n-1),id=p=>Math.round((p[0]+this.R)/S)+Math.round((p[1]+this.R)/S)*n,P=i=>[(i%n)*S-this.R,Math.floor(i/n)*S-this.R];if(!this.g){this.g=new Uint8Array(n*n);for(let i=0;i<n*n;i++)this.g[i]=this.d(...P(i))>=.0?1:0;}
  const s=id(this.free(...a)),t=id(b),D=new Float32Array(n*n).fill(1e9),F=new Int32Array(n*n).fill(-1),Q=[s];D[s]=0;while(Q.length){let m=0,mv=1e9;for(let i=0;i<Q.length;i++){const q=P(Q[i]),v=D[Q[i]]+Math.hypot(q[0]-b[0],q[1]-b[1]);if(v<mv){mv=v;m=i;}}const c=Q.splice(m,1)[0];if(c===t||mv-D[c]<S*1.5)
    {const o=[b];let k=c;while(k!==s&&k>=0){o.unshift(P(k));k=F[k];}const r=[];let cur=a,i=0;while(i<o.length){let j=o.length-1;while(j>i&&!this.see(cur,o[j]))j--;r.push(o[j]);cur=o[j];i=j+1;}return r;}
   const cx=c%n,cz=Math.floor(c/n);for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dz)continue;const x=cx+dx,z=cz+dz;if(x<0||z<0||x>=n||z>=n)continue;const k=z*n+x;if(!this.g[k])continue;const v=D[c]+Math.hypot(dx,dz)*S;if(v<D[k]-1e-6){D[k]=v;F[k]=c;if(!Q.includes(k))Q.push(k);}}}return[b];},
 // 裾が石にめり込まない
 skirt(p){if(p[1]<.52){const dx=p[0]-1.875,dz=p[2]-1.25,l=Math.hypot(dx,dz);if(l<1.16){const k=1.16/Math.max(l,.1);p[0]=1.875+dx*k;p[2]=1.25+dz*k;}if(p[0]<-4.52)p[0]=-4.52;}for(const[a,b,r]of this.C){if(r!==.80||p[1]>.42)continue;const dx=p[0]-a,dz=p[2]-b,l=Math.hypot(dx,dz);if(l<.29){p[0]=a+dx*.29/l;p[2]=b+dz*.29/l;}}}};
// 3x3（列優先）
const m3={I:()=>[1,0,0,0,1,0,0,0,1],mul(a,b){const o=new Array(9);for(let c=0;c<3;c++)for(let r=0;r<3;r++)o[c*3+r]=a[r]*b[c*3]+a[3+r]*b[c*3+1]+a[6+r]*b[c*3+2];return o;},v:(m,a)=>[m[0]*a[0]+m[3]*a[1]+m[6]*a[2],m[1]*a[0]+m[4]*a[1]+m[7]*a[2],m[2]*a[0]+m[5]*a[1]+m[8]*a[2]],T:m=>[m[0],m[3],m[6],m[1],m[4],m[7],m[2],m[5],m[8]],
 rot(ax,a){const[x,y,z]=ax,c=Math.cos(a),s=Math.sin(a),t=1-c;return[t*x*x+c,t*x*y+s*z,t*x*z-s*y,t*x*y-s*z,t*y*y+c,t*y*z+s*x,t*x*z+s*y,t*y*z-s*x,t*z*z+c];},
 ypr:(y,p,r)=>m3.mul(m3.rot([0,1,0],y),m3.mul(m3.rot([1,0,0],p),m3.rot([0,0,1],r))),
 frame(d,n){const x=v3.nrm(d);let z=v3.mad(n,x,-v3.dot(n,x));if(v3.len(z)<1e-5)z=Math.abs(x[1])<.9?v3.cross(x,[0,1,0]):v3.cross(x,[1,0,0]);z=v3.nrm(z);const y=v3.cross(z,x);return[...x,...y,...z];},
 mixN(a,b,t){const x=v3.nrm([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]),z=[a[6]+(b[6]-a[6])*t,a[7]+(b[7]-a[7])*t,a[8]+(b[8]-a[8])*t];return m3.frame(x,z);}};
// 姿勢の台帳：[骨盤ずれ xyz, 骨盤 前傾/ひねり/傾き, 背 前傾/ひねり/傾き, 首の追従, 左手 xyz, 右手 xyz, 左掌 向き, 右掌 向き, 左指 向き, 右指 向き, 指の曲げ 左右, 肘の張り 左右, 笑み, 口, 眉, 目を細める]
const PK=['px','py','pz','pp','pyw','pr','sp','sy','sr','lk','Lx','Ly','Lz','Rx','Ry','Rz','LNx','LNy','LNz','RNx','RNy','RNz','LFx','LFy','LFz','RFx','RFy','RFz','Lc','Rc','Le','Re','smile','open','browUp','squint','hp'];
const PI_={};PK.forEach((k,i)=>PI_[k]=i);
const BASE={lk:1,Lx:.285,Ly:.905,Lz:.105,Rx:-.285,Ry:.905,Rz:.105,LNx:-.75,LNy:-.15,LNz:-.35,RNx:.75,RNy:-.15,RNz:-.35,LFx:.35,LFy:-.86,LFz:.34,RFx:-.35,RFy:-.86,RFz:.34,Lc:.32,Rc:.32,Le:.35,Re:.35,smile:.28};
const POSES={ // 手の位置は体の向きを基準にした座標（前が +z、左手側が +x）
 idle:{},
 walk:{Lx:.315,Ly:.90,Lz:.12,Rx:-.315,Ry:.90,Rz:.12,Lc:.55,Rc:.55,LFx:.30,LFy:-.80,LFz:.42,RFx:-.30,RFy:-.80,RFz:.42},
 // 絹を両の前腕に掛けて運ぶ
 hold:{Lx:.150,Ly:1.055,Lz:.300,Rx:-.150,Ry:1.055,Rz:.300,LNx:-.12,LNy:.97,LNz:-.12,RNx:.12,RNy:.97,RNz:-.12,LFx:-.30,LFy:.10,LFz:.94,RFx:.30,RFy:.10,RFz:.94,Lc:.30,Rc:.30,Le:.62,Re:.62,sp:-.01,smile:.42,lk:.9},
 // 床の絹へ手を伸べる：膝を折り、背をかがめて両手でそっと
 pick:{Lx:.130,Ly:.36,Lz:.560,Rx:-.130,Ry:.36,Rz:.560,LNx:-.55,LNy:.10,LNz:-.60,RNx:.55,RNy:.10,RNz:-.60,LFx:-.10,LFy:-.86,LFz:.48,RFx:.10,RFy:-.86,RFz:.48,Lc:.55,Rc:.55,Le:.30,Re:.30,pp:.62,sp:.50,py:-.300,pz:-.150,smile:.5,hp:.05},
 // 腰掛けや噴水の縁から取る
 pick2:{Lx:.130,Ly:.68,Lz:.600,Rx:-.130,Ry:.68,Rz:.600,LNx:-.55,LNy:.05,LNz:-.60,RNx:.55,RNy:.05,RNz:-.60,LFx:-.10,LFy:-.70,LFz:.70,RFx:.10,RFy:-.70,RFz:.70,Lc:.50,Rc:.50,Le:.30,Re:.30,pp:.40,sp:.40,py:-.120,pz:-.085,smile:.5,hp:.05},
 // 放る前のため、放り上げ
 ready:{Lx:.170,Ly:.93,Lz:.330,Rx:-.170,Ry:.93,Rz:.330,LNx:-.10,LNy:.97,LNz:.10,RNx:.10,RNy:.97,RNz:.10,LFx:-.20,LFy:.05,LFz:.97,RFx:.20,RFy:.05,RFz:.97,Lc:.30,Rc:.30,Le:.6,Re:.6,sp:.10,pp:.04,py:-.045,smile:.5,browUp:.3,lk:1},
 toss:{Lx:.250,Ly:1.80,Lz:.330,Rx:-.250,Ry:1.80,Rz:.330,LNx:-.10,LNy:.35,LNz:.93,RNx:.10,RNy:.35,RNz:.93,LFx:.12,LFy:.95,LFz:.22,RFx:-.12,RFy:.95,RFz:.22,Lc:.08,Rc:.08,Le:.25,Re:.25,sp:-.17,pp:-.03,py:.022,smile:.9,open:.30,browUp:.75,hp:-.12},
 // 鳩に手をさしのべる
 perch:{Rx:-.335,Ry:1.120,Rz:.390,RNx:.30,RNy:.93,RNz:-.10,RFx:.52,RFy:.10,RFz:.84,Rc:.16,Re:.30,Lx:.10,Ly:1.10,Lz:.235,LNx:-.90,LNy:.10,LNz:-.30,LFx:-.50,LFy:.72,LFz:.40,Lc:.25,Le:.6,sp:-.02,smile:.95,open:.10,browUp:.5,squint:.15,lk:1},
 // 手をかざして光に透かす
 light:{Rx:-.20,Ry:1.46,Rz:.420,RNx:.10,RNy:.55,RNz:-.80,RFx:.05,RFy:.86,RFz:.45,Rc:.10,Re:.30,sp:-.06,smile:.7,browUp:.4,lk:1},
 delight:{Lx:.075,Ly:1.17,Lz:.20,Rx:-.075,Ry:1.17,Rz:.20,LNx:-.95,LNy:.05,LNz:.05,RNx:.95,RNy:.05,RNz:.05,LFx:-.12,LFy:.92,LFz:.25,RFx:.12,RFy:.92,RFz:.25,Lc:.12,Rc:.12,Le:.9,Re:.9,sp:-.03,smile:.95,open:.35,browUp:.6,squint:.25,py:.01},
 wonder:{Lx:.42,Ly:1.10,Lz:.24,Rx:-.42,Ry:1.10,Rz:.24,LNx:-.10,LNy:.96,LNz:.20,RNx:.10,RNy:.96,RNz:.20,LFx:.72,LFy:.15,LFz:.65,RFx:-.72,RFy:.15,RFz:.65,Lc:.18,Rc:.18,Le:.4,Re:.4,sp:-.16,pp:-.02,smile:.75,open:.45,browUp:.85,hp:-.12},
 wave:{Rx:-.33,Ry:1.47,Rz:.17,RNx:.10,RNy:.05,RNz:.98,RFx:-.10,RFy:.98,RFz:0,Rc:.10,Re:.35,smile:.9,open:.25,browUp:.4,sr:.03},
 twirl:{Lx:.50,Ly:1.20,Lz:.10,Rx:-.50,Ry:1.20,Rz:.10,LNx:0,LNy:-.90,LNz:.25,RNx:0,RNy:-.90,RNz:.25,LFx:.92,LFy:.12,LFz:.30,RFx:-.92,RFy:.12,RFz:.30,Lc:.14,Rc:.14,Le:.2,Re:.2,sp:-.08,smile:1,open:.5,browUp:.6,squint:.3,py:.02},
 touch:{Rx:-.10,Ry:.98,Rz:.55,RNx:.15,RNy:-.35,RNz:.70,RFx:.12,RFy:.10,RFz:.98,Rc:.20,Re:.3,pp:.16,sp:.20,py:-.03,pz:-.03,smile:.7},
 smell:{Lx:.14,Ly:1.0,Lz:.45,Rx:-.14,Ry:1.0,Rz:.45,LNx:-.8,LNy:.35,LNz:.2,RNx:.8,RNy:.35,RNz:.2,LFx:-.1,LFy:.35,LFz:.9,RFx:.1,RFy:.35,RFz:.9,Lc:.3,Rc:.3,pp:.34,sp:.36,py:-.08,pz:-.06,smile:.8,squint:.7},
 invite:{Rx:-.23,Ry:1.20,Rz:.43,RNx:.10,RNy:.95,RNz:-.05,RFx:-.22,RFy:.26,RFz:.92,Rc:.20,Re:.25,sp:-.02,smile:.95,open:.18,browUp:.45,lk:.9},
 // 光をすくう・両手に受けて持つ・注ぐ・投げかける・頭上から浴びる・木の葉に触れる
 scoop:{Lx:.075,Ly:.520,Lz:.610,Rx:-.075,Ry:.520,Rz:.610,LNx:-.42,LNy:.88,LNz:-.10,RNx:.42,RNy:.88,RNz:-.10,LFx:-.22,LFy:-.10,LFz:.95,RFx:.22,RFy:-.10,RFz:.95,Lc:.42,Rc:.42,Le:.45,Re:.45,pp:.50,sp:.44,py:-.140,pz:-.120,smile:.6,hp:.05},
 cup:{Lx:.066,Ly:1.130,Lz:.335,Rx:-.066,Ry:1.130,Rz:.335,LNx:-.40,LNy:.90,LNz:-.16,RNx:.40,RNy:.90,RNz:-.16,LFx:-.24,LFy:.16,LFz:.94,RFx:.24,RFy:.16,RFz:.94,Lc:.40,Rc:.40,Le:.55,Re:.55,smile:.62,sp:-.005,lk:.95},
 pour:{Lx:.075,Ly:1.150,Lz:.480,Rx:-.075,Ry:1.150,Rz:.480,LNx:-.30,LNy:.62,LNz:.70,RNx:.30,RNy:.62,RNz:.70,LFx:-.14,LFy:-.52,LFz:.82,RFx:.14,RFy:-.52,RFz:.82,Lc:.22,Rc:.22,Le:.40,Re:.40,pp:.10,sp:.12,py:-.02,smile:.8,open:.12},
 give:{Lx:.17,Ly:1.42,Lz:.510,Rx:-.17,Ry:1.42,Rz:.510,LNx:-.10,LNy:.62,LNz:.75,RNx:.10,RNy:.62,RNz:.75,LFx:.06,LFy:.62,LFz:.76,RFx:-.06,RFy:.62,RFz:.76,Lc:.10,Rc:.10,Le:.30,Re:.30,sp:-.06,smile:.9,open:.25,browUp:.5},
 shower:{Lx:.095,Ly:1.800,Lz:.190,Rx:-.095,Ry:1.800,Rz:.190,LNx:-.30,LNy:-.35,LNz:-.85,RNx:.30,RNy:-.35,RNz:-.85,LFx:-.25,LFy:.90,LFz:.28,RFx:.25,RFy:.90,RFz:.28,Lc:.22,Rc:.22,Le:.55,Re:.55,sp:-.09,pp:-.02,smile:.9,open:.15,browUp:.3,squint:.55,hp:-.05},
 reach:{Rx:-.12,Ry:1.52,Rz:.480,RNx:.10,RNy:-.10,RNz:.95,RFx:.08,RFy:.90,RFz:.40,Rc:.16,Re:.30,Lx:.24,Ly:.93,Lz:.16,sp:-.05,smile:.8,browUp:.3,lk:1},
 curtsy:{Lx:.42,Ly:.86,Lz:.10,Rx:-.42,Ry:.86,Rz:.10,Lc:.9,Rc:.9,py:-.12,pp:.12,sp:.10,sr:.02,smile:.7,squint:.2},
};
class Rig{
  constructor(PM){this.PM=PM;const B=this.B=PM.bones,n=B.length;this.n=n;const id=this.id=PM.name;this.R=B.map(()=>m3.I());this.P=B.map(b=>b.head.slice());this.M=new Float32Array(n*12);this.off=B.map(b=>b.parent<0?b.head.slice():v3.sub(b.head,B[b.parent].head));this.done=new Uint8Array(n);
    const h=k=>B[id[k]].head;this.arm={};this.leg={};for(const[s,sg]of[['l',1],['r',-1]]){const a=h('upperarm_'+s),b=h('lowerarm_'+s),c=h('hand_'+s),du=v3.sub(b,a),df=v3.sub(c,b),f=v3.nrm(v3.sub(h('middle_01_'+s),c)),lt=v3.sub(h('pinky_01_'+s),h('index_01_'+s));let p=v3.nrm(v3.cross(f,lt));if(p[0]*-sg-p[1]<0)p=v3.mul(p,-1);const bn=v3.nrm(v3.cross(du,df));
      const fg={};for(const q of['index','middle','ring','pinky','thumb']){const d=v3.nrm(v3.sub(B[id[q+'_03_'+s]].tail,h(q+'_01_'+s)));fg[q]=v3.nrm(v3.cross(d,p));}
      // 親指は掌の内側へ折れる
      {const d=v3.nrm(v3.sub(B[id['thumb_03_'+s]].tail,h('thumb_01_'+s)));fg.thumb=v3.nrm(v3.cross(d,v3.nrm(v3.add(v3.mul(p,.8),v3.nrm(lt)))));}
      this.arm[s]={sg,u:id['upperarm_'+s],f:id['lowerarm_'+s],h:id['hand_'+s],cl:id['clavicle_'+s],lu:v3.len(du),lf:v3.len(df),Fu:m3.frame(du,bn),Ff:m3.frame(df,bn),Fh:m3.frame(f,p),fg,fd:df};
      const k0=h('thigh_'+s),k1=h('calf_'+s),k2=h('foot_'+s),dt=v3.sub(k1,k0),dc=v3.sub(k2,k1);this.leg[s]={sg,t:id['thigh_'+s],c:id['calf_'+s],f:id['foot_'+s],b:id['ball_'+s],lt:v3.len(dt),lc:v3.len(dc),Ft:m3.frame(dt,[-1,0,0]),Fc:m3.frame(dc,[-1,0,0]),ank:k2[1],ax:k2[0],az:k2[2]};}
    // 裾と髪の鎖
    this.sk=[];for(let c=0;c<16;c++){const q=[];for(let k=0;k<3;k++)q.push(id[`skirt_${String(c).padStart(2,'0')}_${k}`]);const nd=[B[q[0]].head,B[q[1]].head,B[q[2]].head,B[q[2]].tail];this.sk.push({b:q,rest:nd,p:nd.map(x=>x.slice()),o:nd.map(x=>x.slice()),len:[0,1,2].map(i=>v3.len(v3.sub(nd[i+1],nd[i]))),F:[0,1,2].map(i=>m3.frame(v3.sub(nd[i+1],nd[i]),[nd[i][0],0,nd[i][2]-.04]))});}
    this.hr=[];for(const nm of['hairB0','hairB1','hairB2','hairB3','hairB4','hairFL','hairFR']){const q=[0,1,2,3].map(k=>id[nm+'_'+k]);const nd=[...q.map(i=>B[i].head),B[q[3]].tail];this.hr.push({b:q,front:nm[4]==='F',rest:nd,p:nd.map(x=>x.slice()),o:nd.map(x=>x.slice()),len:[0,1,2,3].map(i=>v3.len(v3.sub(nd[i+1],nd[i]))),F:[0,1,2,3].map(i=>m3.frame(v3.sub(nd[i+1],nd[i]),[0,0,1]))});}
    this.v=new Float32Array(PK.length);this.vv=new Float32Array(PK.length);this.tg=new Float32Array(PK.length);this.set('idle');this.v.set(this.tg);this.w=7;
    this.x=0;this.z=0;this.yaw=0;this.vx=0;this.vz=0;this.sp=0;this.ph=0;this.feet={l:{p:[.065,0,.0],a:0,y:0,sw:-1},r:{p:[-.065,0,0],a:0,y:0,sw:-1}};this.goal=null;this.face=null;this.gaze=null;this.gz=[0,1.45,3];this.ez=[0,1.45,3];this.t=0;this.blinkT=3.7;this.blinkV=0;this.sacc=[0,0];this.saccT=0;this.act='idle';this.fr=true;this.stepN=0;this.onStep=null;this.kick=0;this.spin=0;this.walkW=0;this.carry=0;}
  set(name,ov){this.act=name;const p={...BASE,...POSES[name],...ov};for(let i=0;i<PK.length;i++)this.tg[i]=p[PK[i]]||0;}
  go(x,z,face,cb,fast){const q=NAV.free(x,z),w=NAV.path([this.x,this.z],q);this.goal={x:w[0][0],z:w[0][1],w,cb,fast};this.face=face===undefined?null:face;}
  stop(){this.goal=null;}
  place(x,z,yaw){this.x=x;this.z=z;this.yaw=yaw;this.fr=true;const c=Math.cos(yaw),s=Math.sin(yaw);for(const k of['l','r']){const f=this.feet[k],sg=k==='l'?1:-1;f.p=[x+c*sg*.065,0,z-s*sg*.065];f.a=yaw;f.sw=-1;f.y=0;}}
  // ---- 足取り ----
  walk(dt){const g=this.goal;let want=0,dir=this.yaw,last=true;if(g){let dx=g.x-this.x,dz=g.z-this.z,d=Math.hypot(dx,dz);while(g.w.length>1&&d<.34){g.w.shift();[g.x,g.z]=g.w[0];dx=g.x-this.x;dz=g.z-this.z;d=Math.hypot(dx,dz);}last=g.w.length===1;for(let i=1;i<g.w.length;i++)d+=Math.hypot(g.w[i][0]-g.w[i-1][0],g.w[i][1]-g.w[i-1][1]);this.left=d;if(last&&d<.035){this.goal=null;const cb=g.cb;if(cb)cb();}else{dir=Math.atan2(dx,dz);const far=g.fast?1.62:clamp(.95+d*.17,.95,1.5);want=Math.min(far,Math.sqrt(2*1.35*Math.max(d-.02,0))+.05);const da=Math.abs(wrapA(dir-this.yaw));if(d>=.30)want*=clamp(1.25-da*.95,.0,1);if(d<.35)want=Math.min(want,Math.max(.16,d*2.2));}}
    else if(this.face!==null){dir=this.face;if(Math.abs(wrapA(dir-this.yaw))<.03)this.face=null;}
    const near=g&&last&&Math.hypot(g.x-this.x,g.z-this.z)<.30;const da=wrapA(((near&&this.face!==null)?this.face:dir)-this.yaw);const tr=clamp(da*5.0,-3.6,3.6);this.tr=(this.tr||0)+(tr-(this.tr||0))*Math.min(1,dt*9);this.yaw+=this.tr*dt+this.spin*dt;
    this.sp+=clamp(want-this.sp,-dt*2.6,dt*2.0);if(g){const dx=g.x-this.x,dz=g.z-this.z,d=Math.hypot(dx,dz)||1,st=Math.min(d,this.sp*dt);const mv=near?[dx/d,dz/d]:[lerp(Math.sin(this.yaw),dx/d,.55),lerp(Math.cos(this.yaw),dz/d,.55)];const l=Math.hypot(...mv)||1;this.vx=mv[0]/l*this.sp;this.vz=mv[1]/l*this.sp;this.x+=mv[0]/l*st;this.z+=mv[1]/l*st;const q=NAV.push(this.x,this.z);this.x+=(q[0]-this.x)*Math.min(1,dt*8);this.z+=(q[1]-this.z)*Math.min(1,dt*8);}else{this.vx*=.8;this.vz*=.8;this.sp=Math.min(this.sp,.05);}
    // 歩幅と拍子：速いほど大股に
    const sp=this.sp,stride=.36+.40*Math.min(sp,1.5),rate=sp>.04?sp/stride:0;this.walkW+=((sp>.06||Math.abs(this.tr)>.5?1:0)-this.walkW)*Math.min(1,dt*6);const c=Math.cos(this.yaw),s=Math.sin(this.yaw);const hw=.058;
    const home=(k,lead)=>{const sg=k==='l'?1:-1;return[this.x+c*sg*hw+(this.vx)*lead,0,this.z-s*sg*hw+(this.vz)*lead];};
    const T=rate>0?.5/rate:.42,sw=Math.min(T*.86,.52);let busy=false;for(const k of['l','r']){const f=this.feet[k];if(f.sw>=0){busy=true;f.sw+=dt/f.T;const u=Math.min(f.sw,1),e=u*u*(3-2*u);const to=home(k,sp>.05?T*.52:0);f.p=[lerp(f.a0[0],to[0],e),0,lerp(f.a0[2],to[2],e)];f.y=Math.sin(Math.PI*Math.pow(u,.85))*(.030+.045*Math.min(sp,1.2));f.a=f.b0+wrapA(this.yaw-f.b0)*e;f.pt=lerp(.30,-.18,u)*Math.min(1,sp*1.4);if(f.sw>=1){f.sw=-1;f.y=0;f.pt=0;this.last=k;if(this.onStep&&sp>.12)this.onStep(f.p,sp);}}}
    this.clk=(this.clk||0)+dt;if(!busy||(rate>0&&this.clk>=T)){const err=k=>{const f=this.feet[k],h=home(k,0);return Math.hypot(f.p[0]-h[0],f.p[2]-h[2])+Math.abs(wrapA(f.a-this.yaw))*.16;};const nx=this.last==='l'?'r':'l';let pick=null;if(rate>0&&this.clk>=T*.98)pick=nx;else if(rate===0){const a=err('l'),b=err('r');if(Math.max(a,b)>.055&&this.clk>.18)pick=a>b?'l':'r';}
      if(pick&&this.feet[pick].sw<0){const f=this.feet[pick];f.sw=0;f.T=rate>0?sw:.36;f.a0=f.p.slice();f.b0=f.a;this.clk=0;}}
    this.phase=(()=>{const f=this.feet;const a=f.l.sw>=0?f.l.sw*.5:f.r.sw>=0?.5+f.r.sw*.5:null;return a===null?(this.phase||0):a;})();}
  // ---- 骨の合成 ----
  fk(i,R){const b=this.B[i];if(b.parent<0){this.R[i]=R;return;}const pR=this.R[b.parent],pP=this.P[b.parent];this.P[i]=v3.add(pP,m3.v(pR,this.off[i]));this.R[i]=m3.mul(pR,R);}
  global(i,R){const b=this.B[i];this.P[i]=v3.add(this.P[b.parent],m3.v(this.R[b.parent],this.off[i]));this.R[i]=R;}
  two(a,u,f,lu,lf,Fu,Ff,T,pole){const S=this.P[u];let d=v3.sub(T,S),D=v3.len(d);const mx=(lu+lf)*.996;if(D>mx){T=v3.mad(S,d,mx/D);d=v3.sub(T,S);D=mx;}D=Math.max(D,Math.abs(lu-lf)+.02);const n=v3.nrm(d);let p=v3.mad(pole,n,-v3.dot(pole,n));p=v3.nrm(p);const c=(lu*lu+D*D-lf*lf)/(2*lu*D),s=Math.sqrt(Math.max(0,1-c*c));const E=v3.add(S,v3.add(v3.mul(n,lu*c),v3.mul(p,lu*s)));const du=v3.sub(E,S),df=v3.sub(T,E);let bn=v3.cross(du,df);if(v3.len(bn)<1e-6)bn=v3.cross(n,p);this.R[u]=m3.mul(m3.frame(du,bn),m3.T(Fu));this.P[f]=E;this.R[f]=m3.mul(m3.frame(df,bn),m3.T(Ff));return{E,T,bn};}
  update(dt){dt=Math.min(dt,.05);this.t+=dt;const t=this.t,id=this.id;this.walk(dt);
    // 姿勢のばね（目標が変わっても、なめらかに追いつく）
    const w=this.w,v=this.v,vv=this.vv;for(let i=0;i<v.length;i++){const a=w*w*(this.tg[i]-v[i])-2*w*vv[i];vv[i]+=a*dt;v[i]+=vv[i]*dt;}
    const g=k=>v[PI_[k]];const yaw=this.yaw,ry=m3.rot([0,1,0],yaw),ww=this.walkW,ph=this.phase*2*Math.PI,sp=Math.min(this.sp,1.3);
    const L=this.feet.l,Rf=this.feet.r;const br=Math.sin(t*1.55),br2=Math.sin(t*1.55-.6),sh=Math.sin(t*.43)*.5+Math.sin(t*.27+1)*.5;
    // 骨盤：足の間に乗り、歩みで上下左右に揺れる
    const mid=[(L.p[0]+Rf.p[0])/2,0,(L.p[2]+Rf.p[2])/2];const sup=L.sw>=0?Rf:Rf.sw>=0?L:null;let bx=lerp(this.x,mid[0],.35),bz=lerp(this.z,mid[2],.35);if(sup){const k=.16*Math.sin(Math.PI*(L.sw>=0?L.sw:Rf.sw));bx=lerp(bx,sup.p[0],k);bz=lerp(bz,sup.p[2],k);}this.bx=this.fr?bx:lerp(this.bx,bx,Math.min(1,dt*14));this.bz=this.fr?bz:lerp(this.bz,bz,Math.min(1,dt*14));
    const bob=-.014*ww-.023*ww*Math.cos(ph*2)*Math.min(1,sp);const pel=v3.add([this.bx,this.B[1].head[1]-.012+g('py')+bob+.0025*br*(1-ww),this.bz],m3.v(ry,[g('px')+sh*.010*(1-ww),0,g('pz')+.012]));this.P[0]=[this.bx,0,this.bz];this.R[0]=ry;
    const pyw=g('pyw')+.12*ww*Math.sin(ph)*sp,prl=g('pr')+.048*ww*Math.sin(ph)*sp-sh*.012*(1-ww);this.P[1]=pel;this.R[1]=m3.mul(ry,m3.ypr(pyw,g('pp')+.025*sp,prl));
    const S=[['spine_01',.3],['spine_02',.33],['spine_03',.37]];for(const[k,f]of S)this.fk(id[k],m3.ypr(g('sy')*f-pyw*f*1.35,g('sp')*f+.010*br*f*1.5+.012*sp*ww*f,g('sr')*f-prl*f*1.1+sh*.010*f));
    // まなざし：目 → 頭 → 首 の順に追う
    const ns=m3.rot([1,0,0],-g('sp')*.30-g('pp')*.25);this.fk(id.neck_01,ns);this.P[id.head]=v3.add(this.P[id.neck_01],m3.v(this.R[id.neck_01],this.off[id.head]));const hp=v3.add(this.P[id.head],[0,.035,0]);
    this.saccT-=dt;if(this.saccT<0){this.saccT=.7+Math.random()*2.2;this.sacc=[(Math.random()-.5)*.09,(Math.random()-.5)*.05];}
    const fwd=[Math.sin(yaw),0,Math.cos(yaw)];const G=this.gaze||v3.add(hp,v3.mad([0,-.03,0],fwd,2.5));this.gz=v3.mix(this.gz,G,this.fr?1:Math.min(1,dt*4.2));this.ez=v3.mix(this.ez,G,this.fr?1:Math.min(1,dt*13));
    const loc=(p,q,R)=>{const d=m3.v(m3.T(R),v3.sub(p,q));return[Math.atan2(d[0],d[2]),Math.atan2(d[1],Math.hypot(d[0],d[2]))];};
    const Rc=this.R[id.spine_03];let[ay,ap]=loc(this.gz,hp,ry);const lk=g('lk');ay=clamp(ay,-1.15,1.15)*lk*.86;ap=(ap>.30?.30+(Math.min(ap,1.1)-.30)*.38:Math.max(ap*.60,-.36))*lk*.86;this.dn=(this.dn||0)+(clamp(-ap*2.4,0,1)-(this.dn||0))*Math.min(1,dt*6);const RH=m3.mul(ry,m3.ypr(ay,-ap+g('hp')+.012*br2,-ay*.10+sh*.015+.012*ww*Math.sin(ph)));const RN=m3.mixN(this.R[id.neck_01],RH,.45);this.R[id.neck_01]=RN;this.P[id.head]=v3.add(this.P[id.neck_01],m3.v(RN,this.off[id.head]));this.R[id.head]=RH;
    for(const s of'lr'){const i=id['eye_'+s];this.fk(i,m3.I());let[ey,ep]=loc(this.ez,this.P[i],RH);ey=clamp(ey+this.sacc[0]*.6,-.42,.42);ep=clamp(ep+this.sacc[1]*.6,-.40,.34);this.fk(i,m3.ypr(ey,-ep,0));if(s==='l'){this.eyeP=ep;this.PM.look=m3.v(this.R[i],[0,0,1]);}}
    // 腕
    const toW=q=>v3.add([this.bx,0,this.bz],m3.v(ry,q));for(const s of'lr'){const a=this.arm[s],K=s==='l'?'L':'R',sg=a.sg;const sw_=ww*sp*Math.sin(ph+(s==='l'?Math.PI:0))*(this.carry>.5?.15:1);const amp=(this.act==='walk'||this.act==='idle')?1:.18;
      let q=[g(K+'x'),g(K+'y')+.004*br*(1-ww),g(K+'z')];q[2]+=(sw_*.135+(sw_>0?.02*sw_:0))*amp;q[1]+=(Math.abs(sw_)*.018+Math.max(0,sw_)*.045)*amp;q[0]-=sg*Math.max(0,sw_)*.045*amp;if(this.act==='wave'&&s==='r'){q[0]+=Math.sin(t*7.5)*.050;}
      const cl=clamp((g(K+'y')-1.08)*.75,-.02,.42);this.fk(a.cl,m3.rot([0,0,1],sg*cl*.55));this.global(a.u,m3.I());const pole=m3.v(ry,v3.nrm([sg*(.35+g(K+'e')),-.75,-.55]));const T=toW(q);const r=this.two(a,a.u,a.f,a.lu,a.lf,a.Fu,a.Ff,T,pole);
      const pn=m3.v(ry,v3.nrm([g(K+'Nx'),g(K+'Ny'),g(K+'Nz')])),fd=m3.v(ry,v3.nrm([g(K+'Fx')+(this.act==='wave'&&s==='r'?Math.sin(t*7.5+.5)*.35:0),g(K+'Fy'),g(K+'Fz')]));const RHd=m3.mul(m3.frame(fd,pn),m3.T(a.Fh));
      // 手首のねじれの半分を前腕に分ける
      const fx=v3.nrm(v3.sub(r.T,r.E)),n0=m3.v(this.R[a.f],m3.v(a.Fh,[0,0,1])),n1=m3.v(RHd,m3.v(a.Fh,[0,0,1]));const pj=x=>v3.nrm(v3.mad(x,fx,-v3.dot(x,fx)));const A=pj(n0),C=pj(n1);const an=Math.atan2(v3.dot(v3.cross(A,C),fx),v3.dot(A,C));this.R[a.f]=m3.mul(m3.rot(fx,an*.55),this.R[a.f]);
      this.P[a.h]=r.T;this.R[a.h]=RHd;const cu=g(K+'c');for(const q of['index','middle','ring','pinky']){const e=(q==='index'?.80:q==='middle'?.95:q==='ring'?1.05:1.12)*cu;const o=(q==='index'?-.05:q==='pinky'?.06:0);for(let j=1;j<=3;j++)this.fk(id[`${q}_0${j}_${s}`],m3.rot(a.fg[q],e*(j===1?.75:j===2?1.05:.7)+(j===1?o:0)+.02*Math.sin(t*.7+j)));}
      for(let j=1;j<=3;j++)this.fk(id[`thumb_0${j}_${s}`],m3.rot(a.fg.thumb,cu*(j===1?.35:.45)));
      if(s==='l')this.hL=r.T;else this.hR=r.T;}
    {const a=this.arm.l,b=this.arm.r;const f=x=>v3.add(this.P[x.h],v3.add(m3.v(this.R[x.h],v3.mul(m3.v(x.Fh,[1,0,0]),.075)),m3.v(this.R[x.h],v3.mul(m3.v(x.Fh,[0,0,1]),.030))));this.cup=v3.mul(v3.add(f(a),f(b)),.5);}
    // 脚：足首の目標へ膝を前に折って届かせる
    for(const s of'lr'){const l=this.leg[s],f=this.feet[s];this.fk(l.t,m3.I());const fa=m3.rot([0,1,0],f.a),pt=f.pt||0;const T=[f.p[0],l.ank+f.y+Math.max(0,pt)*.05,f.p[2]];const po=m3.v(ry,[l.sg*.12,0,1]);this.two(null,l.t,l.c,l.lt,l.lc,l.Ft,l.Fc,T,po);this.P[l.f]=T;this.R[l.f]=m3.mul(fa,m3.rot([1,0,0],pt));this.fk(l.b,m3.rot([1,0,0],-Math.max(0,pt)*.6));}
    this.cloth(dt);this.face_(dt,g);
    const M=this.M;for(let i=0;i<this.n;i++){const R=this.R[i],h=this.B[i].head,p=this.P[i],k=i*12;const tx=p[0]-(R[0]*h[0]+R[3]*h[1]+R[6]*h[2]),ty=p[1]-(R[1]*h[0]+R[4]*h[1]+R[7]*h[2]),tz=p[2]-(R[2]*h[0]+R[5]*h[1]+R[8]*h[2]);M[k]=R[0];M[k+1]=R[3];M[k+2]=R[6];M[k+3]=tx;M[k+4]=R[1];M[k+5]=R[4];M[k+6]=R[7];M[k+7]=ty;M[k+8]=R[2];M[k+9]=R[5];M[k+10]=R[8];M[k+11]=tz;}
    this.PM.setBones(M);this.PM.root=[this.bx,0,this.bz];this.fr=false;}
  face_(dt,g){this.blinkT-=dt;if(this.blinkT<0){this.blinkT=1.8+Math.random()*3.6;this.blinkV=1;if(Math.random()<.18)this.blinkT=.28;}this.blinkV=Math.max(0,this.blinkV-dt*6.2);const b=Math.sin(Math.PI*Math.min(1,this.blinkV*1.0));const m=this.PM.mw,sq=g('squint'),lid=.10-(this.eyeP<0?.20:.38)*this.eyeP;m.blinkL=m.blinkR=clamp(Math.max(b,clamp(lid,0,.45))+sq*.30,0,1);this.joy=Math.max(0,(this.joy||0)-dt);const J=sstep(0,.35,this.joy);this.jo=(this.jo||0)+(J-(this.jo||0))*Math.min(1,dt*8);m.smile=clamp(Math.max(g('smile'),this.jo),0,1.1);m.open=clamp(g('open')*.85,0,1);m.browUp=clamp(Math.max(g('browUp'),this.jo*.5)+Math.max(0,this.eyeP)*.4+(this.dn||0)*1.1,0,1.45);m.smile=Math.min(1.1,m.smile+(this.dn||0)*.22);m.squint=clamp(sq*.6,0,1);m.lookU=clamp(this.eyeP*1.6,0,.6);this.PM.blush=clamp(g('smile')-.3,0,.7);}
  // ---- 裾と髪：軽い粒の鎖。形へ戻る力、慣性、脚と縁石と床へのぶつかり ----
  cloth(dt){const sub=2,h=dt/sub,id=this.id;const Rp=this.R[1],Pp=this.P[1],hp=this.B[1].head,ryw=this.R[0];const hang=m3.mixN(Rp,ryw,.80);const anchor=(q,R)=>v3.add(Pp,m3.v(R,v3.sub(q,hp)));
    const caps=[];for(const s of'lr'){const l=this.leg[s];caps.push([this.P[l.t],this.P[l.c],.085],[this.P[l.c],this.P[l.f],.062]);}
    const low=Math.max(0,-(Pp[1]-hp[1])-.02);
    // 振り出す脚が、ひざの前の布を押し上げる
    const kk=[];for(const s of'lr'){const f=this.feet[s];if(f.sw>=0){const u=Math.min(1,f.sw),a=Math.sin(Math.PI*Math.pow(u,.8))*Math.min(1,this.sp*1.1);kk.push([m3.v(ryw,v3.nrm([s==='l'?.32:-.32,0,1])),a]);}}
    for(const c of this.sk){const tgt=c.rest.map((q,k)=>{const a=anchor(q,k===0?Rp:hang);if(k){const r=[q[0],0,q[2]-.04],o=m3.v(ryw,v3.nrm(r));a[0]+=o[0]*low*.55*k/3;a[2]+=o[2]*low*.55*k/3;for(const[d,am]of kk){const u=Math.max(0,v3.dot(o,d)),w=u*u*am*k/3;a[0]+=d[0]*w*.085;a[2]+=d[2]*w*.085;a[1]+=w*.075;}a[1]=Math.max(a[1],.022);}return a;});
      if(this.fr){for(let k=0;k<4;k++){c.p[k]=tgt[k].slice();c.o[k]=tgt[k].slice();}}
      c.p[0]=tgt[0];const st=[0,30,19,13.5];for(let n=0;n<sub;n++){for(let k=1;k<4;k++){const p=c.p[k],o=c.o[k],s=st[k]*st[k]*h*h,dp=Math.exp(-h*(k===3?3.4:4.6));const nx=[0,0,0];for(let a=0;a<3;a++){nx[a]=p[a]+(p[a]-o[a])*dp+(tgt[k][a]-p[a])*s;}c.o[k]=p;c.p[k]=nx;}
        for(let it=0;it<2;it++){for(let k=0;k<3;k++){const a=c.p[k],b=c.p[k+1],d=v3.sub(b,a),l=v3.len(d)||1,e=(l-c.len[k])/l;if(k===0){c.p[1]=v3.mad(b,d,-e*.9);}else{c.p[k]=v3.mad(a,d,e*.35);c.p[k+1]=v3.mad(b,d,-e*.55);}}
          for(let k=1;k<4;k++){let p=c.p[k];for(const[a,b,r]of caps){const ab=v3.sub(b,a),t=clamp(v3.dot(v3.sub(p,a),ab)/v3.dot(ab,ab),0,1),q=v3.mad(a,ab,t),d=v3.sub(p,q),l=Math.hypot(d[0],d[2]);const R=r+.035;if(l<R){const o=v3.sub(p,[this.bx,p[1],this.bz]),n=v3.nrm(o);p=v3.mad(p,n,(R-l));}}if(p[1]<.020)p[1]=.020;NAV.skirt(p);c.p[k]=p;}}}}
    // 隣どうしを引き合わせ、裾の輪をなめらかに
    const N=this.sk.length;for(let k=2;k<4;k++){const q=this.sk.map((c,i)=>{const a=this.sk[(i+1)%N],b=this.sk[(i+N-1)%N];const tg=v3.mul(v3.add(v3.sub(a.p[k],a.rest0?a.rest0[k]:anchor(a.rest[k],hang)),v3.sub(b.p[k],anchor(b.rest[k],hang))),.5);return v3.add(anchor(c.rest[k],hang),tg);});this.sk.forEach((c,i)=>{const e=v3.mul(v3.sub(q[i],c.p[k]),.22);c.p[k]=v3.add(c.p[k],e);c.o[k]=v3.add(c.o[k],v3.mul(e,.8));if(c.p[k][1]<.02)c.p[k][1]=.02;});}
    for(const c of this.sk)for(let k=0;k<3;k++){const a=c.p[k],b=c.p[k+1],q=c.rest[k];const out=m3.v(ryw,[q[0],0,q[2]-.04]);this.P[c.b[k]]=a;this.R[c.b[k]]=m3.mul(m3.frame(v3.sub(b,a),out),m3.T(c.F[k]));}
    // 髪：頭の動きに遅れて、胸と背に沿って流れる
    const Rh=this.R[id.head],Ph=this.P[id.head],hh=this.B[id.head].head,Rs=this.R[id.spine_03],Ps=this.P[id.spine_03],hs=this.B[id.spine_03].head;const CH=[[0,1.21,.045,.125],[.075,1.20,.075,.085],[-.075,1.20,.075,.085],[0,1.06,.045,.120],[.13,1.275,.02,.062],[-.13,1.275,.02,.062],[0,1.33,.02,.070]];if(!this.hr[0].R)for(const c of this.hr)c.R=c.rest.map(q=>CH.map(b=>Math.min(b[3]+.012,Math.hypot(q[0]-b[0],q[1]-b[1],q[2]-b[2])*.985)));const ch=[[0,1.21,.045,.125],[.075,1.20,.075,.085],[-.075,1.20,.075,.085],[0,1.06,.045,.120],[.13,1.275,.02,.062],[-.13,1.275,.02,.062],[0,1.33,.02,.070]].map(q=>[v3.add(Ps,m3.v(Rs,v3.sub(q,hs))),q[3]]);
    for(const c of this.hr){const tgt=c.rest.map((q,k)=>{const a=v3.add(Ph,m3.v(Rh,v3.sub(q,hh))),b=v3.add(Ps,m3.v(m3.mixN(Rs,ryw,.45),v3.sub(q,hs)));return v3.mix(a,b,k===0?0:k===1?.40:k===2?.72:.86);});if(this.fr)for(let k=0;k<5;k++){c.p[k]=tgt[k].slice();c.o[k]=tgt[k].slice();}c.p[0]=tgt[0];const st=[0,26,17,12.5,10];
      for(let n=0;n<sub;n++){for(let k=1;k<5;k++){const p=c.p[k],o=c.o[k],s=st[k]*st[k]*h*h,dp=Math.exp(-h*4.2);const nx=[0,0,0];for(let a=0;a<3;a++)nx[a]=p[a]+(p[a]-o[a])*dp+(tgt[k][a]-p[a])*s;nx[0]+=Math.sin(this.t*1.1+k*.7+c.rest[0][0]*9)*.00006*k;c.o[k]=p;c.p[k]=nx;}
        for(let it=0;it<2;it++){for(let k=0;k<4;k++){const a=c.p[k],b=c.p[k+1],d=v3.sub(b,a),l=v3.len(d)||1,e=(l-c.len[k])/l;c.p[k+1]=v3.mad(b,d,-e*(k?.75:1));if(k)c.p[k]=v3.mad(a,d,e*.22);}
          for(let k=1;k<5;k++){let p=c.p[k];for(let j=0;j<ch.length;j++){const q=ch[j][0],R=c.R[k][j];const d=v3.sub(p,q),l=v3.len(d);if(l<R)p=v3.mad(q,d,R/(l||1));}c.p[k]=p;}}}
      const rf=m3.mixN(Rh,Rs,.6);for(let k=0;k<4;k++){const a=c.p[k],b=c.p[k+1];this.P[c.b[k]]=a;const z=k<1?m3.v(Rh,[0,0,1]):m3.v(rf,[0,0,1]);this.R[c.b[k]]=m3.mul(m3.frame(v3.sub(b,a),z),m3.T(c.F[k]));}}}
}

// 目線：姫のまわりを自由に回る。中庭の壁・柱・噴水・鉢を抜けない。引けば、低い柱廊の屋根の上まで下がって全体を見渡せる

// 目線の居場所は「箱」と「越えるべき高さ」の二つで決める。どちらも場所について途切れなく変わるので、目線が飛ばない
const BOX=[-4.16,4.66,.17,10],OUT=9.2,ROOF=6.5,RAIL=4.78;
// 置物を越える高さ：噴水、木、鉢、腰掛け。近づくほどなだらかに上がる丘
const HILL=[[1.875,1.25,.72,2.45,2.62],[1.875,1.25,1.28,2.35,.98],[4.35,-1.25,.42,1.0,1.42],[4.35,3.75,.42,1.0,1.42],[-1.25,4.35,.42,1.0,1.42],[2.85,4.35,.42,1.0,1.42]];
// 木と鉢のある四隅は、斜めに落として初めから近寄らない（向き x,z と中心からの限界）
const CUT=[[-.7071,.7071,5.02],[.7071,-.7071,5.02],[.7071,.7071,5.09],[-.7071,-.7071,5.62]];
function hill(x,z){let h=0;for(const[a,b,r,R,H]of HILL){const d=Math.hypot(x-a,z-b);if(d<R)h=Math.max(h,H*(1-sstep(r,R,d)));}for(const[a,b,p,q]of[[4.30,0,.24,.80],[.25,4.30,.80,.24]]){const d=Math.hypot(Math.max(Math.abs(x-a)-p,0),Math.max(Math.abs(z-b)-q,0));if(d<.5)h=Math.max(h,.74*(1-sstep(.10,.5,d)));}return h;}
// 居られる場所までのゆとり（正なら中）。検査にも使う
function room(x,y,z){const a=Math.min(x+4.42,4.68-x,z+4.42,4.68-z,y-.15,10.2-y),b=Math.min(x+4.42,9.3-x,z+4.42,9.3-z,y-6.42,10.2-y);let d=Math.max(a,b);if(y>4.55&&y<5.32)d=Math.min(d,4.47-x,4.47-z);
  {const r=Math.hypot(x-1.875,z-1.25);let q;if(y<.62)q=Math.max(r-1.24,0)||-(.62-y);else if(y<1.36)q=r<.80?Math.max(y-.62<(1.36-y)?.01:0,0)-.05:r-.80;else if(y<2.12)q=r-.50;else q=Math.hypot(Math.max(r-.2,0),y-2.12)+.02;d=Math.min(d,q);}
  for(const[a,b]of[[-4.15,4.15],[4.2,-4.1],[4.2,4.2]]){const r=Math.hypot(x-a,z-b);d=Math.min(d,Math.hypot(r,y-1.72)-.62);if(y<1.3)d=Math.min(d,r-.30);}
  for(const[a,b]of[[4.35,-1.25],[4.35,3.75],[-1.25,4.35],[2.85,4.35],[-4.42,-4.42]])d=Math.min(d,Math.hypot(x-a,z-b,Math.max(y-.62,0)*1.1)-.50);
  for(const[a,b,p,q]of[[4.30,0,.24,.80],[.25,4.30,.80,.24]])d=Math.min(d,Math.hypot(Math.max(Math.abs(x-a)-p,0),Math.max(Math.abs(z-b)-q,0),Math.max(y-.5,0))-.08);
  return d;}
class Cam{
  constructor(){this.yaw=.10;this.pitch=.13;this.dist=5.6;this.off=[0,0,0];this.vy=0;this.vp=0;this.td=5.6;this.fol=[0,0,0];this.t=[0,1,0];this.e=[0,1.5,4];this.fov=42;this.idle=9;this.cine=null;this.ck=0;this.first=true;this.lean=[0,0];this.MIN=.60;this.MAX=12.6;}
  touch(){this.idle=0;if(this.cine&&!this.cine.lock){this.cine=null;}}
  orbit(dx,dy){this.yaw-=dx*.0052;this.pitch=clamp(this.pitch+dy*.0042,-.32,1.25);this.vy=clamp(-dx*.0052,-.05,.05);this.vp=clamp(dy*.0042,-.04,.04);this.touch();}
  zoom(k){this.td=clamp(this.td*k,this.MIN,this.MAX);this.touch();}
  pan(dx,dy,H){const s=2*this.dist*Math.tan(this.fov*Math.PI/360)/H;const c=Math.cos(this.yaw),n=Math.sin(this.yaw);this.off[0]-=dx*s*c;this.off[2]+=dx*s*n;this.off[1]+=dy*s;const b=this.base;this.off[0]=clamp(b[0]+this.off[0],-4.2,4.2)-b[0];this.off[1]=clamp(b[1]+this.off[1],.25,6.2)-b[1];this.off[2]=clamp(b[2]+this.off[2],-4.2,4.2)-b[2];this.touch();}
  // ゆっくり誘う動き（触られたら、すぐに譲る）
  guide(o){this.cine={...o,t:0};}
  update(dt,pr,walking,held){this.idle=held?0:this.idle+dt;const C=this.cine;if(C){C.t+=dt;this.ck=Math.min(1,this.ck+dt*.8);const k=1-Math.exp(-dt*(C.k||1.1)*this.ck);if(C.yaw!==undefined)this.yaw+=wrapA(C.yaw-this.yaw)*k;if(C.pitch!==undefined)this.pitch+=(C.pitch-this.pitch)*k;if(C.dist)this.td+=(C.dist-this.td)*k;if(C.home)for(let i=0;i<3;i++)this.off[i]*=1-k;if(C.dur&&C.t>C.dur)this.cine=null;}else this.ck=0;
    if(!held){this.yaw+=this.vy;this.pitch=clamp(this.pitch+this.vp,-.32,1.25);const f=Math.exp(-dt*5.5);this.vy*=f;this.vp*=f;}
    // 壁を背にして真上へ逃げている時は、触られていなければ、中庭の側へゆっくり回りこむ
    {const d=wrapA(Math.atan2(-.7-pr[0],-.7-pr[2])-this.yaw),go=!C&&!held&&this.idle>2.0&&(this.kw||0)>.12&&Math.abs(d)>.5&&this.dist>1.5?Math.sign(d)*.42*sstep(.12,.5,this.kw):0;this.dr=(this.dr||0)+(go-(this.dr||0))*(1-Math.exp(-dt*1.6));this.yaw+=this.dr*dt;}
    this.dist+=(this.td-this.dist)*(1-Math.exp(-dt*9));
    if(walking&&this.idle>.5){const f=Math.exp(-dt*1.5);for(let i=0;i<3;i++)this.off[i]*=f;}
    const dirOf=(y,p)=>{const cp=Math.cos(p);return[Math.sin(y)*cp,Math.sin(p),Math.cos(y)*cp];};
    // 行きたい所を、部屋の形へ寄せる（凸な形への寄せなので、元の動きより速くは動かない）。低い柱廊の側だけは、屋根より高ければ外まで下がれる
    const place=(y,p,L,t)=>{const d=dirOf(y,p);return fit([t[0]+d[0]*L,clamp(t[1]+d[1]*L,BOX[2],BOX[3]),t[2]+d[2]*L]);};
    const fit=e=>{const o=sstep(ROOF+.7,ROOF+2.2,e[1]),in_=BOX[1]-.32*sstep(3.5,4.3,e[1]);for(let q=0;q<3;q++){for(const i of[0,2])e[i]=clamp(e[i],BOX[0],lerp(in_,Math.min(OUT,Math.max(in_,pr[i]+(RAIL-pr[i])/.62)),o));for(const[x,z,c]of CUT){const v=e[0]*x+e[2]*z-c-o*7;if(v>0){e[0]-=x*v;e[2]-=z*v;}}}
      for(const i of[0,2])if(e[i]>RAIL){const u=Math.max((RAIL-pr[i])/(e[i]-pr[i]),.6);e[1]=Math.max(e[1],.50+5.72/u);}return e;};   // 屋根の外へ出たら、欄干ごしに姫が見える高さまで上がる
    const D=this.dist,n=sstep(2.9,.75,D);let w=sstep(5.6,10.5,D);const f=this.first?1:1-Math.exp(-dt*(3.2+4*n));for(let i=0;i<3;i++)this.fol[i]+=(pr[i]-this.fol[i])*f;
    const cy=lerp(1.02,1.45,n);this.upv=(this.upv||0)+(Math.max(C&&C.up||0,(this.lift||0)*(1-n)*(1-w))-(this.upv||0))*(1-Math.exp(-dt*1.4));const up=this.upv;const at=w=>[lerp(this.fol[0],-.7,w*.85),lerp(cy+up,2.1,w),lerp(this.fol[2],-.7,w*.85)];
    // 引いた時に見る点を中庭の中央へ寄せるのは、姫が画面の内側に残るところまで
    if(w>0){const ok=w=>{const t=at(w),e=place(this.yaw,this.pitch,D,t),z=v3.nrm(v3.sub(e,t)),h=Math.hypot(z[0],z[2])||1,rx=z[2]/h,rz=-z[0]/h,ux=-z[0]*z[1]/h,uy=h,uz=-z[2]*z[1]/h,ty=Math.tan(lerp(46,54,w)*Math.PI/360),tx=ty*Math.max(this.asp||1.33,1.25);
        for(const y of[1.75,.45]){const q=[pr[0]-e[0],y-e[1],pr[2]-e[2]],dz=-(q[0]*z[0]+q[1]*z[1]+q[2]*z[2]);if(dz<1.2||Math.abs(q[0]*rx+q[2]*rz)>dz*tx*.66||Math.abs(q[0]*ux+q[1]*uy+q[2]*uz)>dz*ty*.86)return false;}return true;};
      if(!ok(w)){let a=0,c=w;for(let i=0;i<6;i++){const m=(a+c)/2;if(ok(m))a=m;else c=m;}w=a;}}
    this.wv=this.first?w:(this.wv||0)+(w-(this.wv||0))*(1-Math.exp(-dt*(w<(this.wv||0)?9:4)));w=this.wv;
    let b=at(w);this.base=b;let T=[b[0]+this.off[0]*(1-w*.5),b[1]+this.off[1],b[2]+this.off[2]];
    T[1]=clamp(T[1],.2,6.4);this.t=this.first?T.slice():v3.mix(this.t,T,1-Math.exp(-dt*14));this.fov=lerp(lerp(46,30,n),54,w)+(this.xf=(this.xf||0)+((C&&C.fov||0)-(this.xf||0))*(1-Math.exp(-dt*.9)));
    const near=Math.min(D,2.7);let e=place(this.yaw,this.pitch,D,this.t),q=this.t.slice(),fr=v3.len(v3.sub(e,this.t));
    // 壁を背にする向きほど小さな半径で回り、姫の上をゆっくり越える
    if(D>1.5){const m=Math.min(1,fr/D),D2=lerp(Math.min(D,1.9),D,m*(1.4-.4*m));e=place(this.yaw,this.pitch,D2,this.t);fr=v3.len(v3.sub(e,this.t));}
    // 壁ぎわで下がれない分だけ、姫の頭の上へ昇り、その先の中庭を見渡す
    const k=sstep(0,1,clamp((near-fr)/Math.max(near-.35,.2),0,1));this.kw=k;if(k>0){const s=Math.cos(this.pitch),fx=-Math.sin(this.yaw),fz=-Math.cos(this.yaw);e[1]=lerp(e[1],Math.max(e[1],2.62),sstep(0,.62,k));const g=k*3.3;q=[q[0]+fx*g*s,lerp(q[1],1.18+Math.max(0,-this.pitch)*2.4,k),q[2]+fz*g*s];}
    // 間に噴水が入る時は、少しずつ高い所から見る
    {const ax=1.875-pr[0],az=1.25-pr[2],bx=e[0]-pr[0],bz=e[2]-pr[2],l2=bx*bx+bz*bz||1,u=clamp((ax*bx+az*bz)/l2,0,1),m=Math.hypot(ax-bx*u,az-bz*u),o=sstep(1.15,.45,m)*sstep(.10,.28,u)*sstep(1.0,.86,u),v=o*Math.max(0,1.35+.86/Math.max(u,.28)-e[1]);this.over=(this.over||0)+(v-(this.over||0))*(1-Math.exp(-dt*(held?1:1.5)));e[1]+=this.over;}
    e[1]=Math.min(e[1],BOX[3]);
    // 姫が枠から出そうなら、出る分だけ見る向きを戻す（自分でずらして見ている時は、そのまま）
    {const v=v3.sub(q,e),l=v3.len(v)||1,V=v3.mul(v,1/l),P=v3.nrm(v3.sub([pr[0],1.05,pr[2]],e)),A=Math.acos(clamp(v3.dot(V,P),-1,1)),x=Math.max(0,A-this.fov*.5*.66*Math.PI/180)*(1-k)*(1-sstep(.3,1.3,v3.len(this.off)))*sstep(1.2,2.4,D);if(x>1e-4){const S=Math.sin(A)||1,a=Math.sin(A-x)/S,c=Math.sin(x)/S;q=[0,1,2].map(i=>e[i]+(V[i]*a+P[i]*c)*l);}}
    // 時間についてもなめらかに
    if(!this.first){const f=1-Math.exp(-dt*(held?26:15));this.es=v3.mix(this.es,e,f);this.qs=v3.mix(this.qs,q,f);}else{this.es=e.slice();this.qs=q.slice();}
    e=fit(this.es.slice());
    // 置物と姫の体は、上へ越える。姫の胸から上は近くまで寄れる
    const r=Math.hypot(e[0]-pr[0],e[2]-pr[2]);const body=r<.80?Math.max(1.12*(1-sstep(.44,.80,r)),2.05*(1-sstep(.24,.46,r))):0;const low=Math.max(hill(e[0],e[2])*(1-sstep(ROOF-1,ROOF,e[1])),body);if(e[1]<low){e[1]=low;}
    this.q=this.qs;
    this.e=e;this.first=false;}
  get(W,H){const a=this.asp=W/H;let f=this.fov;if(a<1.25){f=2*Math.atan(Math.tan(f*Math.PI/360)*Math.min(1.25/a,1.9))*180/Math.PI;}return{e:this.e,t:this.q||this.t,fov:f};}
}
// ---- 指の操作：一本でなぞる＝見回す、二本＝つまんで寄る・ずらす、軽く触れる＝その場所へ ----
// 手のひらや別の指を置いたままでも、いま動かしている指・触れた指だけを読む
class Hands{
  constructor(el,cam,onTap,onAny){this.p=new Map();this.held=false;this.slop=14;this.key='';const T=this,PAIR=900;const xy=e=>{const r=el.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top];};
    el.addEventListener('pointerdown',e=>{e.preventDefault();try{el.setPointerCapture(e.pointerId);}catch(_){ }onAny&&onAny();if(T.p.size>=6)return;const q=xy(e);for(const o of T.p.values()){o.s2=o.q;o.m2=0;if(e.timeStamp-o.t>PAIR)o.g=1;}T.p.set(e.pointerId,{id:e.pointerId,q,s:q,s2:q,t:e.timeStamp,b:e.button||(e.shiftKey?2:0),m:0,m2:0,g:0});cam.vy=cam.vp=0;},{passive:false});
    el.addEventListener('pointermove',e=>{const o=T.p.get(e.pointerId);if(!o)return;const q=xy(e),dx=q[0]-o.q[0],dy=q[1]-o.q[1];o.q=q;o.m=Math.max(o.m,Math.hypot(q[0]-o.s[0],q[1]-o.s[1]));o.m2=Math.max(o.m2,Math.hypot(q[0]-o.s2[0],q[1]-o.s2[1]));const A=T.act(PAIR);if(!A.includes(o))return;const key=A.map(a=>a.id).join();if(key!==T.key){T.key=key;T.base(A);}
      if(A.length===1){if(o.m>T.slop){T.held=true;if(o.b===2)cam.pan(dx,dy,el.clientHeight);else{const k=1000/Math.max(600,el.clientHeight);cam.orbit(dx*k,dy*k);T.lm=performance.now();}}return;}
      const[a,b]=A;if(Math.max(a.m2,b.m2)<=T.slop*.4)return;T.held=true;a.g=b.g=1;const m=[(a.q[0]+b.q[0])/2,(a.q[1]+b.q[1])/2],d=Math.hypot(a.q[0]-b.q[0],a.q[1]-b.q[1]);if(T.d0>8&&d>8)cam.zoom(T.d0/d);cam.pan(m[0]-T.m0[0],m[1]-T.m0[1],el.clientHeight);T.m0=m;T.d0=d;},{passive:false});
    const up=e=>{const o=T.p.get(e.pointerId);if(!o)return;T.p.delete(e.pointerId);T.key='';if(o.m<=T.slop&&!o.g&&e.timeStamp-o.t<(T.p.size?900:4000)&&e.type==='pointerup')onTap(o.s[0],o.s[1]);if(performance.now()-(T.lm||0)>60)cam.vy=cam.vp=0;T.held=false;onAny&&onAny();};
    el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);el.addEventListener('contextmenu',e=>e.preventDefault());
    el.addEventListener('wheel',e=>{e.preventDefault();const k=e.deltaMode===1?16:1;cam.zoom(Math.exp(clamp(e.deltaY*k,-160,160)*(e.ctrlKey?.008:.0016)));},{passive:false});
    for(const n of['gesturestart','gesturechange','gestureend'])document.addEventListener(n,e=>e.preventDefault(),{passive:false});document.addEventListener('touchmove',e=>e.preventDefault(),{passive:false});document.addEventListener('dblclick',e=>e.preventDefault());}
  // 働いている指：動いている指があればそれ。二本がほぼ同時に置かれたか、両方動いていれば「つまむ」
  act(PAIR){const v=[...this.p.values()].sort((a,b)=>b.t-a.t);if(v.length<2)return v;const n=v[0];for(const o of v.slice(1))if(n.t-o.t<PAIR||o.m2>this.slop&&n.m2>this.slop)return[n,o];const mv=v.filter(o=>o.m2>this.slop);return[mv[0]||n];}
  base(A){if(A.length<2){this.d0=0;return;}const[a,b]=A;this.m0=[(a.q[0]+b.q[0])/2,(a.q[1]+b.q[1])/2];this.d0=Math.hypot(a.q[0]-b.q[0],a.q[1]-b.q[1]);}
}

// 白い鳩：胴・頭・扇の尾・二節の翼。とまる、ついばむ、歩く、飛ぶ

const BVS=`layout(location=0)in vec3 aP;layout(location=1)in vec3 aN;layout(location=2)in vec4 aA;uniform mat4 uVP;uniform mat4 uM;uniform vec4 uB;uniform vec4 uH;out vec3 vP,vN,vL;out vec4 vA;
mat3 rz(float a){float c=cos(a),s=sin(a);return mat3(c,s,0.,-s,c,0.,0.,0.,1.);}mat3 rx(float a){float c=cos(a),s=sin(a);return mat3(1.,0.,0.,0.,c,s,0.,-s,c);}mat3 ry(float a){float c=cos(a),s=sin(a);return mat3(c,0.,-s,0.,1.,0.,s,0.,c);}
void main(){vec3 p=aP,n=aN;vL=aP;int k=int(aA.x+.5);bool fe=k>5;if(fe)k-=5;   // 6・7 は開いた翼の羽。たたむと、胴に沿う一枚（1・2）に替わる
 if(k==1||k==2){float sg=k==1?1.:-1.,s=aA.y,c=aA.z;float f=uB.x,fo=uB.y;float a1=f*(.75+.25*s),a2=f*1.15-uB.z*.8;vec3 q=vec3(p.x,p.y,p.z);float el=.42;vec3 e=vec3(el*.36,0.,0.);vec3 w=q;w.x-=.030;mat3 A=rz(a1),B=rz(a2);float o=smoothstep(.30,.62,s);vec3 inn=A*w,out_=A*vec3(.36*.36,0.,0.)+B*(w-vec3(.36*.36,0.,0.));w=mix(inn,out_,o);w.x+=.030;n=mix(A*n,B*n,o);w.z-=.05*o*abs(f)*.6;w.y-=.055*uB.z*s*s*s;
  // たたんだ翼：胴の丸みに沿わせ、先は尾の上で重ねる
  float gz=.076-.232*s,rb=max(.0555*sqrt(clamp(1.-pow((gz+.004)/.130,2.),0.,1.)),.019)+.0035+.0030*(1.-c)*smoothstep(0.,.12,s),wd=pow(max(0.,1.-pow(s,3.2)),.6),lo=mix(1.72,.86,smoothstep(.05,1.,s))+.30*sin(s*3.1)*(1.-s),th=mix(lo,.30,c*wd+(1.-wd)*.35);
  vec3 g=vec3(sin(th)*rb,mix(-.006,.010,smoothstep(.02,.076,gz))+.006*smoothstep(-.09,-.15,gz)+cos(th)*rb*.88-.018,gz-.020*sin(c*3.14)*(1.-s)-.012*c);vec3 gn=normalize(vec3(sin(th),cos(th),.12*(1.-s)));p=mix(w,g,fo);n=normalize(mix(n,gn,fo));p.x*=sg;n.x*=sg;p.y+=.018;if(fe==(fo>.5))p=vec3(0.);}
 else if(k==3){float s=uB.w;p.x*=mix(.32,1.35,s);p=rx(-.10+.25*s)*(p-vec3(0.,0.,-.10))+vec3(0.,0.,-.10);}
 else if(k==4){vec3 o=vec3(0.,.040,.085);p-=o;p=ry(uH.y)*rx(uH.x)*p;n=ry(uH.y)*rx(uH.x)*n;p+=o+vec3(0.,uH.z,uH.w);}
 else if(k==5){float t=1.-uB.y;p.y=mix(p.y,-.055+(p.y+.055)*.25,t);p.z-=.05*t;}
 vec4 w=uM*vec4(p,1.);vP=w.xyz;vN=mat3(uM)*n;vA=aA;if(!fe&&(k==1||k==2))vA.w=uB.y;gl_Position=uVP*w;}`;
const BFS=`in vec3 vP,vN,vL;in vec4 vA;out vec4 o;float k_(vec4 a){int k=int(a.x+.5);if(k>5)k-=5;return k==1||k==2?smoothstep(.22,.80,a.y)*.85+.15*smoothstep(.3,.9,a.z):k==3?smoothstep(.15,.9,a.z):k==0?.16:0.;}uniform vec3 uEye;uniform float uOut;uniform vec4 uDb;${G_COL}${G_NOISE}${G_SUN}${G_AMB}void main(){vec3 V=normalize(uEye-vP),N=normalize(vN);if(dot(N,V)<0.)N=-N;int k=int(vA.x+.5);vec3 A=lch(.93,.010,85.);float ao=1.;bool fe=k>5;if(fe){k-=5;float u=vA.w,w=fwidth(u);if(u>-.5){A*=1.-.22*smoothstep(.34,.0,u);A*=1.-.13*smoothstep(.07+w,.02,abs(u-.56));A*=1.-.05*smoothstep(.3,.7,abs(fract(vA.z*34.+u*5.)-.5)*2.)*clamp(1.3-w*9.,0.,1.);}else{float q=vA.y*17.+fract(floor(vA.z*9.)*.5)*1.,h=abs(fract(q)-.5)*2.,e=fract(vA.z*9.);A*=1.-.10*smoothstep(.55,1.,e+h*h*.35)*clamp(1.6-fwidth(q)*2.,0.,1.);}}
 else if(k==1||k==2){float s=vA.y,c=vA.z;float f=abs(fract(s*13.+c*.35)-.5)*2.;float w=fwidth(s*13.);A*=1.-.16*smoothstep(.72,1.,f)*smoothstep(.30,.55,c)*clamp(1.5-w*2.,0.,1.);A*=1.-.10*smoothstep(.28,.33,c)*(1.-smoothstep(.33,.42,c));A*=mix(1.,.92,c);if(vA.w>.5){float q=c*6.+s*2.2,h=abs(fract(q)-.5)*2.,hw=fwidth(q);A=lch(.93,.010,85.)*(1.-.17*smoothstep(.70,1.,h)*smoothstep(.32,.60,s)*clamp(1.4-hw*1.6,0.,1.))*(1.-.10*smoothstep(.0,.10,c)*(1.-smoothstep(.10,.22,c))*0.)*(1.-.16*(1.-smoothstep(.0,.07,c)));}}
 else if(k==3){float u=vA.w;A*=1.-.20*smoothstep(.30,.0,u);A*=1.-.12*smoothstep(.09,.02,abs(u-.55));}
 else if(k==4){if(vA.w>1.5)A=lch(.74,.075,35.);else if(vA.w>.5)A=lch(.20,.03,30.);}
 else if(k==5)A=lch(.62,.11,25.);else{ao=.72+.28*smoothstep(-.05,.03,vL.y);float a=atan(vL.x,vL.y+.01)*4.6,q=vL.z*62.,rw=floor(q),e=fract(q),h=abs(fract(a+rw*.5)-.5)*2.;A*=1.-.085*smoothstep(.45,1.,(1.-e)+h*h*.45)*clamp(1.5-fwidth(q)*2.2,0.,1.)*smoothstep(.10,.03,abs(vL.z));}
 if(uDb.a>.003){float k=k_(vA)*uDb.a;A*=mix(vec3(1.),uDb.rgb,k*.90);}A*=1.+.05*(vn(vL*260.)-.5);vec3 S=uSunC*statVis(vP,N)*silkT(vP);S*=herVis(vP,N);float nl=dot(N,uSunD);float tr=(k==1||k==2||k==3)?.42:.0;vec3 c=A*(amb(vP,N)*ao*(1.-tr*.4)+amb(vP,-N)*tr*.5+S*(max(nl*.85+.15,0.)*(1.-tr*.3)+max(-nl,0.)*tr));c+=A*amb(vP,N)*pow(1.-max(dot(N,V),0.),3.)*.3;o=vec4(uOut>.5?sqrt(min(c,4.)*.25):develop(c),1.);}`;
const BTF=`out vec4 o;void main(){o=vec4(.42,.43,.48,gl_FragCoord.z);}`;
class Birds{
  constructor(W,n=6){this.W=W;const G=W.G,g=W.g,P=[],N=[],A=[],I=[];const grid=(nu,nv,f,k,close)=>{const b=P.length/3;for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const u=i/(nu-1),v=j/(nv-1),[p,a]=f(u,v),e=.002,pu=v3.sub(f(Math.min(1,u+e),v)[0],f(Math.max(0,u-e),v)[0]),pv=v3.sub(f(u,Math.min(1,v+e))[0],f(u,Math.max(0,v-e))[0]);let nn=v3.nrm(v3.cross(pu,pv));if(!isFinite(nn[0])||v3.len(nn)<.1)nn=[0,1,0];P.push(...p);N.push(...nn);A.push(k,...a);}for(let j=0;j<nv-1;j++)for(let i=0;i<nu-1;i++){const a=b+j*nu+i;I.push(a,a+1,a+nu,a+1,a+nu+1,a+nu);}};
    // 胴：喉から尾の付け根まで
    const bz=[-.125,-.10,-.06,-.01,.04,.075,.10,.118],br=[.012,.026,.042,.054,.052,.041,.028,.012],by=[.006,.004,-.004,-.012,-.006,.010,.028,.040];const lk=(a,t)=>{const q=t*(a.length-1),i=Math.min(a.length-2,q|0),f=q-i,g_=i=>a[clamp(i,0,a.length-1)];const p0=g_(i-1),p1=g_(i),p2=g_(i+1),p3=g_(i+2);return .5*((2*p1)+(-p0+p2)*f+(2*p0-5*p1+4*p2-p3)*f*f+(-p0+3*p1-3*p2+p3)*f*f*f);};
    grid(17,20,(u,v)=>{const a=u*2*Math.PI,r=Math.max(.002,lk(br,v));return[[Math.sin(a)*r*.94,lk(by,v)+Math.cos(a)*r*(Math.cos(a)>0?.86:1.04),lk(bz,v)],[u,v,0]];},0);
    // 頭・くちばし・目
    const hc=[0,.066,.118];grid(15,12,(u,v)=>{const a=u*2*Math.PI,t=v*Math.PI,r=.0235;return[[hc[0]+Math.sin(a)*Math.sin(t)*r*.90,hc[1]+Math.cos(t)*r,hc[2]+Math.cos(a)*Math.sin(t)*r*1.12],[u,v,0]];},4);
    grid(13,8,(u,v)=>{const a=u*2*Math.PI,r=lerp(.028,.0185,v);return[[Math.sin(a)*r,lerp(.024,.064,v)+Math.cos(a)*r*.75*(1-v*.5),lerp(.086,.112,v)+Math.cos(a)*r*.5],[u,v,0]];},4);
    grid(8,6,(u,v)=>{const a=u*2*Math.PI,r=.0062*(1-v)**.8+.0006;return[[Math.sin(a)*r,hc[1]-.002-.006*v*v+Math.cos(a)*r*.75,hc[2]+.021+.021*v],[u,v,2]];},4);
    for(const s of[-1,1])grid(17,8,(u,v)=>{const a=u*2*Math.PI,t=v*Math.PI/2,r=.0036;return[[s*(.0186+Math.cos(t)*r*.8),hc[1]+.005+Math.sin(a)*Math.sin(t)*r,hc[2]+.0085+Math.cos(a)*Math.sin(t)*r],[u,v,1]];},4);
    // 翼：s=付け根から先、c=前縁から後ろ
    for(const k of[1,2])grid(27,8,(s,c)=>{const ld=.050+.030*Math.sin(Math.min(1,s*1.35)*Math.PI*.8)-.11*Math.pow(s,2.6),sc=.006*Math.abs(Math.sin(s*13*Math.PI))*c,ch=(.128*(1-.22*s)*Math.pow(Math.max(0,1-Math.pow(s,3.4)),.55)+.004)+sc;return[[.030+.345*s,.012*Math.sin(c*2.6)*(1-s*.6),ld-ch*c],[s,c,0]];},k);
    // 開いた翼：腕の羽（次列）十枚、手の羽（初列）十枚、それを覆う二段の雨覆、前縁の丸み。羽は一枚ずつ反り、内側の羽が外側に重なる
    {const LD=s=>.050+.030*Math.sin(Math.min(1,s*1.35)*Math.PI*.8)-.11*Math.pow(s,2.6),CH=s=>.128*(1-.22*s)*Math.pow(Math.max(0,1-Math.pow(s,3.4)),.55)+.004,sc=(x,z)=>{const s=clamp((x-.03)/.345,0,1);return[s,clamp((LD(s)-z)/CH(s),0,1)];};
      const feather=(k,x0,z0,a,L,w,y0,bow,tip)=>grid(5,9,(u,v)=>{const q=u*2-1,W=w*Math.pow(Math.max(0,1-Math.pow(v,tip)),.5)*(.62+.38*sstep(0,.35,v))+.0004,b=bow*v*v,dx=_s(a),dz=-Math.cos(a),off=q*W-b*L,x=x0+dx*L*v-dz*off*-1*-1,z=z0+dz*L*v+dx*off*-1*-1;const p=[x0+dx*L*v+Math.cos(a)*off,y0-.0016*q-.0030*q*q-.012*v*v,z0+dz*L*v+dx*off];return[p,[...sc(p[0],p[2]),u]];},k);
      for(const k of[6,7]){for(let i=0;i<10;i++){const t=i/9;feather(k,lerp(.030,.150,t),lerp(.030,.050,t),lerp(-.02,.26,t),lerp(.098,.116,t),.0118,.006-.0004*i,.0,5);}
        for(let j=0;j<10;j++){const t=j/9;feather(k,lerp(.150,.212,t),lerp(.052,.058,t),lerp(.34,1.23,Math.pow(t,.92)),lerp(.120,.182,Math.pow(t,.7))-(j===9?.012:0),lerp(.0118,.0082,t),.002-.0006*j,.05*t,lerp(4,2.4,t));}
        for(let i=0;i<13;i++){const t=i/12;feather(k,lerp(.034,.206,t),lerp(.046,.066,t),lerp(0,1.05,t*t),lerp(.056,.052,t),.0092,.0098-.0006*i,.02,3.4);}
        grid(20,7,(u,v)=>{const s=lerp(-.01,.60,u),x=.03+.345*s,th=lerp(-1.9,2.3,v),z0=LD(Math.max(s,0))-.004,r=.0105*(1-.62*u);const z=v<.45?z0+Math.cos(th)*r*.6:lerp(z0+Math.cos(-1.9+4.2*.45)*r*.6,z0-.042*(1-.35*u),(v-.45)/.55);return[[x,.004+(v<.45?_s(th)*r:r*(1-.45*(v-.45)/.55))-.006*u,z],[Math.max(s,0),v*.45,-1]];},k);}
      // 尾：十二枚。まん中の二枚がいちばん上
      for(let i=0;i<12;i++){const a=(i-5.5)/11*1.25,o=Math.abs(i-5.5);const L=.112-.0011*o*o*.5;grid(5,8,(u,v)=>{const q=(i<6?-1:1)*(u*2-1),W=.0105*Math.pow(Math.max(0,1-Math.pow(v,5)),.5)*(.35+.65*sstep(0,.5,v))+.0003;return[[_s(a)*v*L+Math.cos(a)*q*W,.0055-.0009*o-.010*v-.0022*q*q-(i<6?-1:1)*q*.0009,-.098-Math.cos(a)*v*L+_s(a)*q*W],[i/11,v,u]];},3);}}
    for(const s of[-1,1]){grid(6,4,(u,v)=>{const a=u*2*Math.PI,r=.0028;return[[s*.018+Math.sin(a)*r,-.045-.030*v,.004+Math.cos(a)*r+.006*v],[u,v,0]];},5);for(const t of[-.5,0,.5])grid(4,3,(u,v)=>{const l=.022*v;return[[s*.018+Math.sin(t)*l+(u-.5)*.004,-.0745,.010+Math.cos(t)*l],[u,v,0]];},5);}
    this.n=I.length;this.v=g.createVertexArray();g.bindVertexArray(this.v);G.attr(0,G.buf(new Float32Array(P)),3,g.FLOAT,false);G.attr(1,G.buf(new Float32Array(N)),3,g.FLOAT,false);G.attr(2,G.buf(new Float32Array(A)),4,g.FLOAT,false);G.buf(new Uint16Array(I),g.ELEMENT_ARRAY_BUFFER);g.bindVertexArray(null);this.p=G.prog(BVS,BFS);this.pt=G.prog(BVS,BTF);this.pd=G.prog(BVS,'void main(){}');
    // とまる所：[x,y,z,向き]
    this.sp=[[1.02,.513,.62,-2.2],[2.72,.513,.62,2.2],[1.875,1.765,.92,0],[4.30,.503,.45,-1.6],[-.3,.503,4.30,3],[-4.72,.503,1.6,1.4],[-4.72,.503,-1.0,1.7],[-1.2,0,-2.2,.4],[.4,0,-2.6,2],[-2.6,0,.4,1],[-.6,0,1.9,2.2],[-3.0,0,-2.8,.6],[2.6,0,-2.9,-1],[-2.4,0,2.8,2.6],[1.875,1.766,1.58,3.1]];
    this.b=[];const st=[0,2,5,7,8,9];for(let i=0;i<n;i++){const s=this.sp[st[i]];this.b.push({i,p:[s[0],s[1],s[2]],yaw:s[3],at:st[i],mode:'sit',t:Math.random()*4,fold:1,flap:0,ph:Math.random()*6,pit:0,rol:0,hx:0,hy:0,hz:0,hw:0,tail:0,v:[0,0,0],nt:2+Math.random()*5,sc:i?1:1.12});}
    this.lead=this.b[0];this.onFly=null;}
  spot(b,f){let best=null,bs=1e9;for(let i=0;i<this.sp.length;i++){if(this.b.some(o=>o!==b&&o.at===i))continue;const s=f(this.sp[i],i)+Math.random()*.6;if(s<bs){bs=s;best=i;}}return best;}
  // 道すじを飛ぶ。pts: 通る点、dur: 秒
  fly(b,pts,dur,end){if(b.mode!=='fly')this.onFly&&this.onFly(b);b.mode='fly';b.path=[b.p.slice(),...pts];b.dur=dur;b.t=0;b.end=end;b.at=-1;}
  to(b,i){const s=this.sp[i],d=v3.len(v3.sub(b.p,s)),m=v3.mix(b.p,s,.5);m[1]+=.5+d*.16;const a=v3.mix(b.p,s,.86);a[1]=Math.max(a[1],s[1])+.22;this.fly(b,[m,a,[s[0],s[1],s[2]]],.7+d/2.6,()=>{b.at=i;});b.at=i;b.ly=s[3];}
  crv(P,u){const n=P.length-1,q=clamp(u,0,1)*n,i=Math.min(n-1,q|0),f=q-i,g=k=>P[clamp(k,0,n)],o=[0,0,0];const a=g(i-1),b=g(i),c=g(i+1),d=g(i+2);for(let k=0;k<3;k++)o[k]=.5*(2*b[k]+(-a[k]+c[k])*f+(2*a[k]-5*b[k]+4*c[k]-d[k])*f*f+(-a[k]+3*b[k]-3*c[k]+d[k])*f*f*f);return o;}
  update(dt,her,held){for(const b of this.b){b.t+=dt;b.ph+=dt*(b.mode==='fly'?b.rate||22:0);const k=1-Math.exp(-dt*9);
      if(b.mode==='fly'){const u=b.t/b.dur,e=u<.12?u*u/.24:u>.86?1-(1-u)*(1-u)/.28*.86:null;const w=b.even?clamp(u,0,1):sstep(0,1,u)*.6+clamp(u,0,1)*.4;const p=this.crv(b.path,w),v=v3.mul(v3.sub(p,b.p),1/Math.max(dt,.001));b.v=v3.mix(b.v,v,Math.min(1,dt*7));b.p=p;const sp=Math.hypot(b.v[0],b.v[2]);if(sp>.25){const y=Math.atan2(b.v[0],b.v[2]),d=wrapA(y-b.yaw);b.yaw+=d*(1-Math.exp(-dt*7));b.rol+=(clamp(-d*1.6,-.75,.75)-b.rol)*k;}b.pit+=(clamp(-Math.atan2(b.v[1],Math.max(sp,.7))*.62-(u>.86?.75*(u-.86)/.14:0),-1,.6)-b.pit)*k;b.fold+=((u>.97?1:0)-b.fold)*(1-Math.exp(-dt*(u>.97?8:20)));const gl=b.glide&&_s(b.t*1.9)>.35&&u>.1&&u<.85;b.rate=gl?3:u>.8||u<.15?30:21;b.amp=(b.amp||.8)+((gl?.12:u>.84?1.05:.85)-(b.amp||.8))*k;b.tail+=((u>.84?1:.30)-b.tail)*k;if(u>=1){b.mode='sit';b.t=0;b.nt=2+Math.random()*4;b.glide=b.even=false;const f=b.end;b.end=null;f&&f();}}
      else if(b.mode==='sit'||b.mode==='hand'){b.fold+=(1-b.fold)*k;b.pit+=(-.10-b.pit)*k;b.rol+=(0-b.rol)*k;b.tail+=(0-b.tail)*k;if(b.ly!==undefined){const d=wrapA(b.ly-b.yaw);b.yaw+=d*(1-Math.exp(-dt*3));if(Math.abs(d)<.05)b.ly=undefined;}
        if(b.mode==='hand'){const q=held();b.p=q.p;b.yaw+=wrapA(q.yaw-b.yaw)*Math.min(1,dt*6);}
        b.nt-=dt;if(b.nt<0){b.nt=1.2+Math.random()*3.5;const r=Math.random();if(b.mode==='sit'&&b.p[1]<.05&&r<.55){b.act='hop';const a=b.yaw+(Math.random()-.5)*2.2,l=.10+Math.random()*.20,x=b.p[0]+Math.sin(a)*l,z=b.p[2]+Math.cos(a)*l;b.hop=NAV.d(x,z)>.0?{a,x0:b.p[0],z0:b.p[2],x,z,t:0}:null;}else if(b.mode==='sit'&&b.p[1]<.05&&r<.85)b.peck=1.6;else b.lk=[(Math.random()-.5)*1.7,(Math.random()-.5)*.5];}
        if(b.hop){const h=b.hop;h.t+=dt/.55;const u=Math.min(1,h.t);b.yaw+=wrapA(h.a-b.yaw)*Math.min(1,dt*10);b.p[0]=lerp(h.x0,h.x,u);b.p[2]=lerp(h.z0,h.z,u);b.p[1]=Math.abs(_s(u*Math.PI*2))*.012;b.hw=.012*_s(u*Math.PI*4);if(u>=1){b.hop=null;b.p[1]=0;}}
        b.peck=Math.max(0,(b.peck||0)-dt);const pk=b.peck>0?Math.max(0,_s((1.6-b.peck)*Math.PI*2.5))*1:0;b.pit+=pk*.30*k;const L=b.lk||[0,0];b.hx+=((L[1]+pk*.9)-b.hx)*k;b.hy+=(L[0]-b.hy)*k;b.hz+=((-.022*pk)-b.hz)*k;
        if(b.mode==='sit'&&her&&b.at!==undefined&&Math.hypot(her[0]-b.p[0],her[2]-b.p[2])<.80&&!b.tame&&b.p[1]<1){const i=this.spot(b,(s)=>Math.abs(Math.hypot(s[0]-b.p[0],s[2]-b.p[2])-2.4)+(Math.hypot(s[0]-her[0],s[2]-her[2])<1.6?9:0));if(i!==null)this.to(b,i);}}
      b.flap=b.mode==='fly'?_s(b.ph)*(b.amp||.8)+.18:0;}}
  mat(b){const cy=Math.cos(b.yaw),sy=Math.sin(b.yaw),R=m3.mul([cy,0,-sy,0,1,0,sy,0,cy],m3.mul(m3.rot([1,0,0],b.pit),m3.rot([0,0,1],b.rol))),s=b.sc;const y=b.mode==='fly'?b.p[1]+.075*s+(-_s(b.ph)*.010):b.p[1]+.075*s;return new Float32Array([R[0]*s,R[1]*s,R[2]*s,0,R[3]*s,R[4]*s,R[5]*s,0,R[6]*s,R[7]*s,R[8]*s,0,b.p[0],y,b.p[2],1]);}
  all(P,...u){const g=this.W.g,G=this.W.G;G.use(P,...u);g.bindVertexArray(this.v);for(const b of this.b){G.use(P,{uM:this.mat(b),uB:[b.flap,b.fold,b.mode==='fly'?Math.cos(b.ph)*(b.amp||.8)*.55:0,b.tail],uH:[b.hx-b.pit*.8,b.hy,b.hz,b.hw],uDb:b.dye||[1,1,1,0]});g.drawElements(g.TRIANGLES,this.n,g.UNSIGNED_SHORT,0);}}
  draw(W,VP,cam){this.all(this.p,W.common(),{uVP:VP,uEye:cam.e,uOut:0});}
  mirror(W,VP,e){this.all(this.p,W.common(),{uVP:VP,uEye:e,uOut:1});}
  tint(W,M,m){if(m)this.all(this.pt,{uVP:M});}
  small(W,M){this.all(this.pd,{uVP:M});}
}

// 噴水の水：三段の水面と、縁から落ちる細い流れ

const AVS=`layout(location=0)in vec4 aP;layout(location=1)in vec4 aQ;uniform mat4 uVP;uniform vec3 uEye;uniform float uTime;out vec3 vP;out vec4 vA;out float vW;
void main(){float k=aQ.x;vec3 p=aP.xyz;vA=vec4(k,aP.w,aQ.yz);vW=0.;if(k>2.5){float t=aP.w,ph=aQ.w;vec3 b=aP.xyz;/* 流れ：xyz=縁の位置, aQ.y=落ちる先の半径比, aQ.z=左右 */vec2 c=vec2(1.875,1.25),r=b.xz-c;float y1=k<3.5?.405:k<4.5?1.180:1.738,up=k>4.5?1.:0.;float tt=t;p.xz=c+r*mix(1.,aQ.y,up>.5?tt:sqrt(tt)*.35+tt*.65);p.y=up>.5?b.y+.44*tt-(.44+b.y-y1)*tt*tt:mix(b.y,y1,tt*tt*.88+tt*.12);p.xz+=.004*tt*sin(uTime*vec2(5.1,4.3)+ph*7.+tt*9.);vec3 v=normalize(uEye-p),s=normalize(cross(v,vec3(0.,1.,0.)));float w=(.0065+.0035*sin(tt*23.-uTime*13.+ph*5.))*(1.-.35*tt);p+=s*aQ.z*w;vW=aQ.z;vA=vec4(k,tt,ph,0.);}vP=p;gl_Position=uVP*vec4(p,1.);}`;
const AFS=`in vec3 vP;in vec4 vA;in float vW;out vec4 o;uniform vec3 uEye;uniform float uOut,uTime;uniform vec4 uDw[3];${G_COL}${G_NOISE}${G_SUN}${G_AMB}${G_ENV}
void main(){vec3 V=normalize(uEye-vP);vec4 D=vA.x>2.5?(vA.x<3.5?uDw[1]:uDw[2]):uDw[int(vA.x+.5)];vec3 S=uSunC*statVis(vP,vec3(0.,1.,0.))*silkT(vP)*herVis(vP,vec3(0.,1.,0.));vec3 A=amb(vP,vec3(0.,1.,0.));vec3 c;float al;if(vA.x>2.5){float t=vA.y;float e=1.-vW*vW;vec3 b=env(reflect(-V,normalize(vec3(V.x,.2,V.z)+vec3(-V.z,0.,V.x)*vW)),.2);c=A*.62+b*.5+S*(.35+.6*pow(max(dot(-V,uSunD),0.),4.));al=e*(.34+.28*sin(t*41.-uTime*17.+vA.z*9.))*smoothstep(1.02,.92,t);c=mix(c,D.rgb*(dot(c,vec3(.33))*1.15+.10),D.a*.85);al=mix(al,min(al*1.5+e*.12*step(.001,al),.85),D.a);}
 else{vec2 q=vP.xz-vec2(1.875,1.25);float d=length(q);vec2 g=vec2(0.);float R=vA.x<.5?.80:vA.x<1.5?.44:.19;int N=vA.x<.5?9:6;for(int i=0;i<9;i++){if(i>=N)break;float a=(float(i)+.5)*6.2831853/float(N);vec2 r=q-vec2(sin(a),cos(a))*R;float l=length(r)+.02;g+=r/l*cos(l*62.-uTime*8.-float(i)*2.1)*exp(-l*4.6)*.13;}g+=.030*vec2(sin(q.x*19.+uTime*1.7+q.y*7.),cos(q.y*23.-uTime*1.4+q.x*5.));vec3 n=normalize(vec3(-g.x,1.,-g.y));vec3 r=reflect(-V,n);r.y=abs(r.y);float F=.025+.975*pow(1.-max(dot(n,V),0.),5.);vec3 h=normalize(V+uSunD);c=env(r,.06)*F+S*pow(max(dot(n,h),0.),380.)*2.2+(A*vec3(.02,.075,.085)+S*vec3(.010,.045,.048));float ca=pow(clamp(.5+.5*sin(q.x*31.+g.x*30.+uTime)*sin(q.y*29.+g.y*30.-uTime*1.3),0.,1.),3.);c+=S*ca*.05;{vec3 b=D.rgb*D.rgb;float q2=.55+.45*vn(vec3(q*4.+g*3.,uTime*.25));vec3 ml=mix(D.rgb,vec3(1.,.96,.90),.30);float Ya=dot(A,vec3(.2126,.7152,.0722));c=mix(c,ml*(Ya*vec3(1.03,1.,.97)*1.12+.05+S*.34),D.a*(.62+.30*q2));}al=clamp(F+(vA.x<.5?.22:.12)+.52*D.a,0.,1.);c/=max(al,.05);}
 vec3 r=uOut>.5?sqrt(min(c,4.)*.25):develop(c);o=vec4(r*al,al);}`;
class Water{
  // 色を注ぐ：上の皿 → 中の皿 → 下の池の順に、少し遅れて染まる
  dyeIn(c){this.c=c.slice();this.t=0;}
  update(dt){this.dw=this.dw||new Float32Array([1,1,1,0,1,1,1,0,1,1,1,0]);this.tg=this.tg||[null,null,null];if(this.c){this.t+=dt;for(const[i,d]of[[2,.1],[1,1.5],[0,3.1]])if(this.t>d&&this.t-dt<=d)this.tg[i]={c:this.c,t:0};if(this.t>3.3)this.c=null;}const w=[0,0,0];for(let i=0;i<3;i++){const g=this.tg[i],o=i*4;if(!g)continue;g.t+=dt;const k=1-Math.exp(-dt*1.1),a=g.t<34?1:0;for(let j=0;j<3;j++)this.dw[o+j]+=(g.c[j]-this.dw[o+j])*(this.dw[o+3]<.02?1:k);this.dw[o+3]+=(a-this.dw[o+3])*(1-Math.exp(-dt*(a?.9:.10)));for(let j=0;j<3;j++)w[j]+=this.dw[o+j]*this.dw[o+j]*this.dw[o+3]*[.55,.3,.15][i];if(!a&&this.dw[o+3]<.01){this.dw[o+3]=0;this.tg[i]=null;}}for(let j=0;j<3;j++)this.W.wat[j]=w[j]*.62;}
  constructor(W){this.W=W;this.update(0);const G=W.G,g=W.g,P=[],I=[];const disc=(k,y,R,oct)=>{const b=P.length/8,n=48,m=5;for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const a=i/n*2*Math.PI;let r=R;if(oct){const q=((a+Math.PI/8)%(Math.PI/4)+Math.PI/4)%(Math.PI/4)-Math.PI/8;r=R/Math.cos(q);}P.push(1.875+Math.sin(a)*r*j/m,y,1.25+Math.cos(a)*r*j/m,j/m,k,0,0,0);}for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=b+j*(n+1)+i;I.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1);}};
    disc(0,.405,.888,1);disc(1,1.180,.585,0);disc(2,1.738,.305,0);const st=(k,n,R,y,rr,o)=>{for(let i=0;i<n;i++){const a=(i+o)*2*Math.PI/n,b=P.length/8,m=16,ph=i*1.7+k;for(let j=0;j<=m;j++)for(const s of[-1,0,1])P.push(1.875+Math.sin(a)*R,y,1.25+Math.cos(a)*R,j/m,k,rr,s,ph);for(let j=0;j<m;j++)for(let q=0;q<2;q++){const c=b+j*3+q;I.push(c,c+1,c+3,c+1,c+4,c+3);}}};
    st(3,9,.628,1.186,1.27,.5);st(4,6,.350,1.744,1.26,.5);st(5,6,.012,1.985,14.,0);
    this.n=I.length;this.v=g.createVertexArray();g.bindVertexArray(this.v);const b=G.buf(new Float32Array(P));G.attr(0,b,4,g.FLOAT,false,32,0);G.attr(1,b,4,g.FLOAT,false,32,16);G.buf(new Uint16Array(I),g.ELEMENT_ARRAY_BUFFER);g.bindVertexArray(null);this.p=G.prog(AVS,AFS);}
  go(W,VP,e,out){const g=W.g;W.G.use(this.p,W.common(),{uVP:VP,uEye:e,uOut:out,uDw:this.dw});g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.depthMask(false);g.bindVertexArray(this.v);g.drawElements(g.TRIANGLES,this.n,g.UNSIGNED_SHORT,0);g.depthMask(true);g.disable(g.BLEND);}
  after(W,VP,cam){this.go(W,VP,cam.e,0);}
}

// 触れた床に、しずかに広がる淡い輪（光るのではなく、磨いた石のかすかな照り）
const MVS=`layout(location=0)in vec2 aP;uniform mat4 uVP;uniform vec4 uC;out vec2 vP;void main(){vP=aP;gl_Position=uVP*vec4(uC.x+aP.x*.42,.006,uC.y+aP.y*.42,1.);}`;
const MFS=`in vec2 vP;out vec4 o;uniform vec4 uC;${G_COL}void main(){float t=uC.z,r=length(vP),R=.25+.65*sqrt(t);float a=(smoothstep(R-.16,R,r)*smoothstep(R+.05,R,r)*.55+.30*smoothstep(.30,.0,r)*(1.-t))*(1.-t);o=vec4(develop(lch(.96,.045,78.)*2.2)*a,a);}`;
class Mark{constructor(W,P){this.W=W;this.P=P;const G=W.G,g=W.g;this.v=g.createVertexArray();g.bindVertexArray(this.v);G.attr(0,G.buf(new Float32Array([-1,-1,1,-1,-1,1,1,1])),2,g.FLOAT,false);g.bindVertexArray(null);this.p=G.prog(MVS,MFS);}
  after(W,VP){const m=this.P().mark;if(!m)return;const g=W.g;W.G.use(this.p,W.common(),{uVP:VP,uC:[m[0],m[1],m[2],0]});g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.depthMask(false);g.bindVertexArray(this.v);g.drawArrays(g.TRIANGLE_STRIP,0,4);g.depthMask(true);g.disable(g.BLEND);}}

// 光に触れる：すくった光（手の中のたまり）、流れ、散る花びら。自分では光らず、日と空を受け、通した色を床へ落とす

const PN=220,FLOWV=`layout(location=0)in vec3 aP;uniform mat4 uVP;uniform vec3 uEye,uA,uB;uniform vec4 uF;uniform vec2 uW;/* 進み 0..2, 弧の高さ, もとの広がり, 先の広がり */uniform float uTime;out vec3 vP;out vec3 vA;
void main(){float t=aP.x,k=aP.y,s=aP.z,h=uF.x;float a=k*2.39996+.7+uW.y*(t*4.2+uTime*.5);vec3 o=vec3(cos(a),0.,sin(a));float r0=uF.z*(.35+.65*fract(k*.618)),r1=uF.w*(.25+.75*fract(k*.382+.2));vec3 p=mix(uA+o*r0,uB+o*r1,t);p.y+=uF.y*4.*t*(1.-t)*(.86+.28*fract(k*.71));p+=.018*(1.-.75*step(.01,uW.y))*vec3(sin(t*13.-uTime*5.+k*2.),0.,cos(t*11.-uTime*4.3+k*3.))*sin(t*3.14);
 float e=.012;vec3 q=mix(uA+o*r0,uB+o*r1,t+e);q.y+=uF.y*4.*(t+e)*(1.-t-e)*(.86+.28*fract(k*.71));vec3 d=normalize(q-p),v=normalize(uEye-p),w=normalize(cross(d,v));float vis=smoothstep(h-1.,h-.80,t)*smoothstep(h+.02,h-.12,t),wd=(.014+.026*fract(k*.53))*(.62+.38*sin(t*9.-uTime*5.+k*4.))*sqrt(max(vis,0.))*uW.x;p+=w*s*wd;vP=p;vA=vec3(s,vis,k);gl_Position=uVP*vec4(p,1.);}`;
const FLOWF=`in vec3 vP;in vec3 vA;out vec4 o;uniform vec3 uEye,uC0,uC1,uC2;uniform float uOut;${G_COL}${G_NOISE}${G_SUN}${G_AMB}
void main(){float e=pow(1.-abs(vA.x),1.4);float q=mod(vA.z,3.);vec3 c=q<.5?uC0:q<1.5?uC1:uC2;vec3 S=uSunC*statVis(vP,vec3(0.,1.,0.))*herVis(vP,vec3(0.,1.,0.));float Y=dot(amb(vP,vec3(0.,1.,0.)),vec3(.2126,.7152,.0722));c=c*(vec3(1.02,1.,.97)*Y*.95+S*.50+.24);float a=e*vA.y*.72;vec3 r=uOut>.5?sqrt(min(c,4.)*.25):develop(c);o=vec4(r*a,a);}`;
// 手の中の光：浅くふくらんだ、水のような面。色が中でゆっくりめぐる
const CUPV=`layout(location=0)in vec2 aP;uniform mat4 uVP;uniform vec4 uP;uniform float uTime,uYaw;out vec3 vP,vN;out vec2 vU;void main(){float r=length(aP),a=atan(aP.y,aP.x);float w=1.+.05*sin(a*3.+uTime*1.7)+.035*sin(a*5.-uTime*2.3);float h=(1.-r*r)*.34+.026*sin(r*9.-uTime*3.1)*(1.-r);vec3 p=vec3(aP.x*w,h,aP.y*w*.80)*uP.w;float c=cos(uYaw),s=sin(uYaw);p=vec3(c*p.x+s*p.z,p.y,-s*p.x+c*p.z);vN=normalize(vec3(c*aP.x+s*aP.y,1.7,-s*aP.x+c*aP.y));vP=uP.xyz+p;vU=aP;gl_Position=uVP*vec4(vP,1.);}`;
const CUPF=`in vec3 vP,vN;in vec2 vU;out vec4 o;uniform vec3 uEye,uC0,uC1,uC2;uniform float uOut,uTime;uniform vec4 uP;${G_COL}${G_NOISE}${G_SUN}${G_AMB}${G_ENV}
void main(){vec3 V=normalize(uEye-vP),N=normalize(vN);float r=length(vU);vec2 q=vU;float a=1.6*(1.-r)+uTime*.35;q=mat2(cos(a),sin(a),-sin(a),cos(a))*q;float n=vn(vec3(q*2.6,uTime*.30)),n2=vn(vec3(q*3.1+5.,uTime*.24));vec3 c=mix(uC0,uC1,smoothstep(.36,.62,n));c=mix(c,uC2,smoothstep(.48,.70,n2));
 float ca=smoothstep(.45,.85,vn(vec3(q*2.1,uTime*.5)));float nv=max(dot(N,V),0.);vec3 A=vec3(1.02,1.,.97)*dot(amb(vP,vec3(0.,1.,0.)),vec3(.2126,.7152,.0722));vec3 c1=c*mix(vec3(1.),c,.35),wh=mix(c,vec3(1.,.93,.80),.72);vec3 cl=mix(c1,wh,clamp(.80*smoothstep(.85,.05,r)+.30*ca,0.,1.));vec3 k=cl*(A*.45+.62+.20*ca)+env(reflect(-V,N),.3)*(.02+.16*pow(1.-nv,4.));k=mix(k,c1*(A*.5+.56),smoothstep(.45,1.,r)*.7);float al=smoothstep(1.,.55,r)*(.92+.06*ca);vec3 d=uOut>.5?sqrt(min(k,4.)*.25):develop(k);o=vec4(d*al,al);}`;
const PEV=`layout(location=0)in vec2 aG;layout(location=1)in vec4 iP;layout(location=2)in vec4 iR;layout(location=3)in vec3 iC;uniform mat4 uVP;out vec3 vP,vN,vC;out vec2 vU;out float vZ;
vec3 sh(vec2 g){float v=g.y,u=g.x*2.-1.;float w=.50*pow(max(sin(3.14159*pow(clamp(v*.94+.03,0.,1.),.62)),0.),.72)*(1.-.10*exp(-pow((v-1.)/.10,2.)));float x=u*w,nt=.075*exp(-pow(u/.24,2.))*smoothstep(.7,1.,v);return vec3(x,.34*x*x+.42*(v-.45)*(v-.45)*(1.+.5*abs(u))+.030*sin(u*6.+v*5.),v-.5-nt);}
void main(){vec3 p=sh(aG),a=sh(aG+vec2(.02,0.))-p,b=sh(aG+vec2(0.,.02))-p,n=cross(b,a);float cy=cos(iR.x),sy=sin(iR.x),ct=cos(iR.y),st=sin(iR.y),cs=cos(iR.z),ss=sin(iR.z);mat3 Y=mat3(cy,0.,-sy,0.,1.,0.,sy,0.,cy),T=mat3(1.,0.,0.,0.,ct,st,0.,-st,ct),Z=mat3(cs,0.,-ss,0.,1.,0.,ss,0.,cs);mat3 M=Y*T*Z;vP=iP.xyz+M*p*iP.w;vN=normalize(M*n);vC=iC;vU=aG;vec4 h=uVP*vec4(vP,1.);vZ=h.z/h.w*.5+.5;gl_Position=h;}`;
const PEF=`in vec3 vP,vN,vC;in vec2 vU;in float vZ;out vec4 o;uniform vec3 uEye;uniform float uOut;${G_COL}${G_NOISE}${G_SUN}${G_AMB}
void main(){vec3 V=normalize(uEye-vP),N=normalize(vN);if(dot(N,V)<0.)N=-N;float nl=dot(N,uSunD),nv=dot(N,V);vec3 S=uSunC*statVis(vP,N)*silkT(vP+vec3(0.,.03,0.))*herVis(vP,N);float f=clamp((nl+.15)/1.15,0.,1.),b=clamp(-nl,0.,1.);float v=vU.y,ve=smoothstep(.10,.0,abs(fract((vU.x-.5)*5.*(1.2-.5*v)+.5)-.5))*.10*smoothstep(1.,.3,v);
 vec3 c0=vC,ct=vC*vC;vec3 k=mix(ct,c0,.35+.65*smoothstep(.0,.55,v))*(1.-ve);vec3 c=k*(amb(vP,N)*.72+S*f*.62)+ct*(amb(vP,-N)*.34+S*b*.80)+k*amb(vP,N)*pow(1.-nv,3.)*.35;o=vec4(uOut>.5?sqrt(min(c,4.)*.25):develop(c),1.);}`;
const PET=`in vec3 vC;in float vZ;out vec4 o;void main(){o=vec4(vC*vC*.92+.04,vZ);}`;
class Lights{
  constructor(W){this.W=W;const G=W.G,g=W.g;this.pf=G.prog(FLOWV,FLOWF);this.pc=G.prog(CUPV,CUPF);this.pp=G.prog(PEV,PEF);this.pt=G.prog(PEV,PET);
    {const P=[],I=[],K=11,m=34;for(let k=0;k<K;k++){const b=P.length/3;for(let j=0;j<=m;j++)for(const s of[-1,0,1])P.push(j/m,k,s);for(let j=0;j<m;j++)for(let q=0;q<2;q++){const c=b+j*3+q;I.push(c,c+1,c+3,c+1,c+4,c+3);}}this.nf=I.length;this.vf=g.createVertexArray();g.bindVertexArray(this.vf);G.attr(0,G.buf(new Float32Array(P)),3,g.FLOAT,false);G.buf(new Uint16Array(I),g.ELEMENT_ARRAY_BUFFER);}
    {const P=[0,0],I=[],n=30,m=7;for(let j=1;j<=m;j++)for(let i=0;i<n;i++){const a=i/n*2*Math.PI;P.push(Math.cos(a)*j/m,Math.sin(a)*j/m);}for(let i=0;i<n;i++){const i2=(i+1)%n;I.push(0,1+i,1+i2);for(let j=0;j<m-1;j++){const a=1+j*n+i,b=1+j*n+i2;I.push(a,a+n,b,b,a+n,b+n);}}this.nc=I.length;this.vc=g.createVertexArray();g.bindVertexArray(this.vc);G.attr(0,G.buf(new Float32Array(P)),2,g.FLOAT,false);G.buf(new Uint16Array(I),g.ELEMENT_ARRAY_BUFFER);}
    {const P=[],I=[],n=6,m=7;for(let j=0;j<=m;j++)for(let i=0;i<=n;i++)P.push(i/n,j/m);for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i;I.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1);}this.np=I.length;this.vp=g.createVertexArray();g.bindVertexArray(this.vp);G.attr(0,G.buf(new Float32Array(P)),2,g.FLOAT,false);G.buf(new Uint16Array(I),g.ELEMENT_ARRAY_BUFFER);this.d=new Float32Array(PN*11);this.b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,this.b);g.bufferData(g.ARRAY_BUFFER,this.d,g.DYNAMIC_DRAW);G.attr(1,this.b,4,g.FLOAT,false,44,0,1);G.attr(2,this.b,4,g.FLOAT,false,44,16,1);G.attr(3,this.b,3,g.FLOAT,false,44,32,1);g.bindVertexArray(null);}
    this.L=[];this.flows=[];this.cup=null;this.time=0;this.swirl=0;this.her=null;}
  // 花びらを放つ。p: 所、c: 色の並び、n: 枚数、v: 勢い、up: 上向き、sp: 横の散り
  petals(p,c,n=12,up=1.6,sp=.8,o={}){for(let i=0;i<n;i++){if(this.L.length>=PN){const j=this.L.findIndex(q=>q.rest);this.L.splice(j<0?0:j,1);}const a=Math.random()*6.283,r=Math.sqrt(Math.random()),k=o.dir;this.L.push({p:[p[0]+_s(a)*r*(o.r||.05),p[1]+(Math.random()-.5)*(o.r||.05),p[2]+Math.cos(a)*r*(o.r||.05)],v:[_s(a)*r*sp+(k?k[0]:0)*(.7+.6*Math.random()),up*(.55+.6*Math.random()),Math.cos(a)*r*sp+(k?k[2]:0)*(.7+.6*Math.random())],s:.036+.018*Math.random(),y:Math.random()*6.28,ph:Math.random()*6.28,w:2.2+Math.random()*1.8,z:Math.random()*6.28,c:v3.mix(c[i%c.length],[1,.93,.86],.30+.25*Math.random()),t:0,g:0,rest:0,life:26+Math.random()*16,rg:1.0+2.3*Math.random(),hy:1.5+2.0*Math.random(),d:o.delay?Math.random()*o.delay:0});}}
  // 光の流れ。A から B へ、dur 秒かけて。R0/R1: もとと先の広がり、h: 弧の高さ
  flow(A,B,c,o={}){this.flows.push({A,B,c,t:0,dur:o.dur||1.2,h:o.h||0,R0:o.R0||.03,R1:o.R1||.12,w:o.w||1,tw:o.tw||0,n:o.n||11,fol:o.fol});}
  update(dt){this.time+=dt;const R=this.her;for(const f of this.flows)f.t+=dt;this.flows=this.flows.filter(f=>f.t<f.dur+.05);if(!this.L.length)return;const T=this.time,sw=this.swirl;
    for(const q of this.L){q.t+=dt;if(q.d>0){q.d-=dt;continue;}q.g=Math.min(1,q.g+dt*3.2);const p=q.p,v=q.v;if(q.rest){q.rest+=dt;
        if(R&&R.sp>.25&&p[1]<.1){const dx=p[0]-R.bx,dz=p[2]-R.bz,d=Math.hypot(dx,dz);if(d<.62&&d>.05){q.rest=0;v[0]=dx/d*.55+(Math.random()-.5)*.3;v[1]=.45+Math.random()*.35;v[2]=dz/d*.55+(Math.random()-.5)*.3;}}continue;}
      const s=_s(T*q.w+q.ph),c=Math.cos(T*q.w+q.ph);let ax=s*1.5*Math.cos(q.y),az=s*1.5*_s(q.y),vt=-.30-.12*c;
      if(sw>0){const dx=p[0]+.35,dz=p[2]+.35,r=Math.hypot(dx,dz)||.01,w=.78,tx=-dz/r*w*r+(q.rg-r)*dx/r*.8,tz=dx/r*w*r+(q.rg-r)*dz/r*.8;ax+=(-tx-v[0])*2.2*sw*0+(tx-v[0])*2.0*sw;az+=(tz-v[2])*2.0*sw;vt=lerp(vt,(q.hy+.35*_s(T*.7+q.ph)-p[1])*.9,sw);}
      v[0]+=(ax-v[0]*1.5)*dt;v[2]+=(az-v[2]*1.5)*dt;v[1]+=(vt-v[1])*Math.min(1,dt*2.6);p[0]+=v[0]*dt;p[1]+=v[1]*dt;p[2]+=v[2]*dt;q.z+=dt*(.6+.5*s);q.tl=.35+.65*s;
      // 噴水・腰掛け・姫・壁
      p[0]=clamp(p[0],-4.62,5.6);p[2]=clamp(p[2],-4.62,5.6);let fl=.005;const fx=p[0]-1.875,fz=p[2]-1.25,fr=Math.hypot(fx,fz);if(fr<1.13){fl=fr<.86?.412:.518;const cap=fr<.60?1.19:0;if(cap&&p[1]>1.0)fl=cap;if(fr<.31&&p[1]>1.5)fl=1.75;}
      for(const b of SILK_BOX)if(Math.abs(p[0]-b[0])<b[2]&&Math.abs(p[2]-b[1])<b[3]&&p[1]>.38)fl=Math.max(fl,b[4]);
      if(R&&!sw&&p[1]<1.05){const dx=p[0]-R.bx,dz=p[2]-R.bz,d=Math.hypot(dx,dz)||.01,m=.17+.45*Math.pow(clamp(1.03-p[1],0,1),.6);if(d<m){p[0]=R.bx+dx/d*m;p[2]=R.bz+dz/d*m;}}
      if(p[1]<fl){p[1]=fl;q.rest=.001;q.tl=.04+.16*Math.random();}
      if(p[1]<-.5||!isFinite(p[0]))q.t=1e3;}
    this.L=this.L.filter(q=>q.t<q.life+2);}
  fill(){const d=this.d;let n=0;for(const q of this.L){if(q.d>0)continue;const k=q.g*sstep(q.life+2,q.life,q.t);const o=n*11;d[o]=q.p[0];d[o+1]=q.p[1]+(q.rest?.002:0);d[o+2]=q.p[2];d[o+3]=q.s*k*1.15;d[o+4]=q.y;d[o+5]=q.rest?q.tl:q.tl*1.1;d[o+6]=q.z;d[o+7]=0;d[o+8]=q.c[0];d[o+9]=q.c[1];d[o+10]=q.c[2];n++;}this.n=n;if(n){const g=this.W.g;g.bindBuffer(g.ARRAY_BUFFER,this.b);g.bufferSubData(g.ARRAY_BUFFER,0,d,0,n*11);}}
  pet(P,...u){if(!this.n)return;const g=this.W.g;this.W.G.use(P,this.W.common(),...u);g.bindVertexArray(this.vp);g.drawElementsInstanced(g.TRIANGLES,this.np,g.UNSIGNED_SHORT,0,this.n);}
  tint(W,M,m){if(m){this.fill();this.pet(this.pt,{uVP:M});}}
  draw(W,VP,cam){this.pet(this.pp,{uVP:VP,uEye:cam.e,uOut:0});}
  c3(c){return{uC0:c[0],uC1:c[1%c.length],uC2:c[(c.length-1)]};}
  soft(W,VP,e,out){const g=W.g;if(!this.flows.length&&!this.cup)return;g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.depthMask(false);
    if(this.cup){const c=this.cup;W.G.use(this.pc,W.common(),this.c3(c.c),{uVP:VP,uEye:e,uOut:out,uP:[...c.p,c.r],uYaw:c.yaw});g.bindVertexArray(this.vc);g.drawElements(g.TRIANGLES,this.nc,g.UNSIGNED_SHORT,0);}
    for(const f of this.flows){W.G.use(this.pf,W.common(),this.c3(f.c),{uVP:VP,uEye:e,uOut:out,uA:f.A,uB:f.B,uF:[2.05*f.t/f.dur,f.h,f.R0,f.R1],uW:[f.w,f.tw]});g.bindVertexArray(this.vf);g.drawElements(g.TRIANGLES,this.nf/11*f.n,g.UNSIGNED_SHORT,0);}
    g.depthMask(true);g.disable(g.BLEND);}
  after(W,VP,cam){this.soft(W,VP,cam.e,0);}
  mirror(W,VP,e){this.pet(this.pp,{uVP:VP,uEye:e,uOut:1});this.soft(W,VP,e,1);}
}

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

// 音：録音は使わず、その場で合成する。掛かった絹の一枚ずつが和音の一音になり、増えるほど静かに重なる

const NOTE=[0,4,7,11,14,16,19,23]; // 変ホ長調の、澄んだ広い和音（半音で数える）
class Snd{
  constructor(){this.ok=false;this.bar=0;this.next=0;this.on=new Array(8).fill(false);}
  start(){if(this.ok){if(this.c.state!=='running')this.c.resume().catch(()=>{});return;}const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;try{const c=this.c=new AC();this.ok=true;const m=this.m=c.createGain();m.gain.value=.0001;m.gain.exponentialRampToValueAtTime(.85,c.currentTime+2.5);const cp=c.createDynamicsCompressor();cp.threshold.value=-18;cp.ratio.value=3;m.connect(cp);cp.connect(c.destination);
      // 石の中庭の長い響き
      const L=c.sampleRate*3.2|0,b=c.createBuffer(2,L,c.sampleRate);for(let k=0;k<2;k++){const d=b.getChannelData(k);let y=0;for(let i=0;i<L;i++){const t=i/L,n=Math.random()*2-1;y+=(n-y)*(.62-.5*t);d[i]=y*Math.pow(1-t,3)*(i<1200?i/1200:1);}}const cv=c.createConvolver();cv.buffer=b;this.rv=c.createGain();this.rv.gain.value=.6;this.rv.connect(cv);cv.connect(m);
      const N=c.sampleRate*4|0,nb=this.nb=c.createBuffer(1,N,c.sampleRate),d=nb.getChannelData(0);let p=0;for(let i=0;i<N;i++){const w=Math.random()*2-1;p=.985*p+.06*w;d[i]=p*1.5+w*.05;}
      const loop=(rate,type,f,q,v)=>{const s=c.createBufferSource();s.buffer=nb;s.loop=true;s.playbackRate.value=rate;const l=c.createBiquadFilter();l.type=type;l.frequency.value=f;l.Q.value=q;const g=c.createGain();g.gain.value=v;s.connect(l);l.connect(g);g.connect(m);s.start(0,Math.random()*3);return{g,l};};this.air=loop(1,'lowpass',430,.3,.026);this.fall=loop(1.9,'bandpass',2600,.5,.020);this.fall2=loop(1.3,'bandpass',1150,.9,.016);this.next=c.currentTime+1.2;}catch(e){this.ok=false;}}
  t(){return this.c.currentTime;}
  hz(n){return 155.56*Math.pow(2,n/12);}
  out(g,pan,wet){const c=this.c;let q=g;if(c.createStereoPanner){q=c.createStereoPanner();q.pan.value=clamp(pan||0,-.8,.8);g.connect(q);}q.connect(this.m);const w=c.createGain();w.gain.value=wet;q.connect(w);w.connect(this.rv);}
  // 竪琴：はじいた弦
  harp(n,v=.12,at=0,pan=0,dec=2.2){if(!this.ok)return;const c=this.c,t=this.t()+at,f=this.hz(n),g=c.createGain();g.gain.value=1;for(const[m,a,d]of[[1,1,1],[2.002,.42,.62],[3.004,.20,.40],[4.01,.09,.25]]){const o=c.createOscillator(),q=c.createGain();o.type=m===1?'triangle':'sine';o.frequency.value=f*m;q.gain.setValueAtTime(.0001,t);q.gain.exponentialRampToValueAtTime(v*a,t+.007);q.gain.exponentialRampToValueAtTime(.0001,t+dec*d);o.connect(q);q.connect(g);o.start(t);o.stop(t+dec*d+.05);}this.out(g,pan,.7);}
  noise(at,dur,f0,f1,q,v,pan,wet=.4,type='bandpass'){if(!this.ok)return;const c=this.c,t=this.t()+at,s=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();s.buffer=this.nb;s.playbackRate.value=1.5;f.type=type;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+dur);f.Q.value=q;g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+dur*.35);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(f);f.connect(g);s.start(t,Math.random()*2);s.stop(t+dur+.05);this.out(g,pan,wet);}
  step(v,pan){this.noise(0,.10,1500,700,1.0,.045*v,pan,.5);this.noise(.012,.22,3200,2300,.6,.012*v,pan,.3);}
  cloth(v=1,pan=0){this.noise(0,.55,1800,3600,.7,.055*v,pan,.4);this.noise(.12,.6,2600,1500,.8,.030*v,pan,.4);}
  whoosh(pan){this.noise(0,1.7,420,1500,.6,.11,pan,.5);this.noise(.2,1.5,2400,4200,.7,.040,pan,.5);}
  pick(i,pan){this.cloth(1,pan);this.harp(NOTE[i]+12,.10,.05,pan,1.9);this.harp(NOTE[i]+19,.05,.16,pan,1.6);}
  lit(i,n,pan){this.on[i]=true;for(let k=0;k<4;k++)this.harp(NOTE[i]+[0,7,12,16][k]+(k>1?0:0),.12-.02*k,k*.13,pan,3);this.pad([NOTE[i]],5.5,.050);}
  // すくう：下から上へ、水のように。注ぐ：上から下へ。染みて咲く：高い音がぽつぽつと
  scoop(pan){[0,4,7,11,14,19].forEach((n,k)=>this.harp(n+12,.050,k*.085,pan,1.6));this.noise(.05,.9,700,2400,.9,.035,pan,.6);}
  pour(pan){[23,19,16,14,11,7].forEach((n,k)=>this.harp(n+7,.045,k*.10,pan,1.8));this.noise(0,1.3,2600,900,1.1,.045,pan,.6);}
  bloom(pan){[24,31,28,35].forEach((n,k)=>this.harp(n,.030,.12+k*.21+Math.random()*.06,pan,2.4));}
  coo(pan){if(!this.ok)return;const c=this.c,t=this.t();for(const[a,d,f0,f1]of[[0,.28,410,455],[.34,.52,500,430],[.92,.30,430,410]]){const o=c.createOscillator(),g=c.createGain(),l=c.createOscillator(),lg=c.createGain();o.type='sine';o.frequency.setValueAtTime(f0,t+a);o.frequency.linearRampToValueAtTime(f1,t+a+d);l.frequency.value=24;lg.gain.value=9;l.connect(lg);lg.connect(o.frequency);g.gain.setValueAtTime(.0001,t+a);g.gain.exponentialRampToValueAtTime(.030,t+a+.07);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);o.connect(g);o.start(t+a);l.start(t+a);o.stop(t+a+d+.03);l.stop(t+a+d+.03);this.out(g,pan,.8);}}
  wings(pan,n=7,v=1){for(let i=0;i<n;i++)this.noise(i*.085,.085,1100,620,.8,.050*v*(1-i/(n+3)),pan,.5);}
  pad(ns,dur,v){if(!this.ok)return;const c=this.c,t=this.t();for(const n of ns){const g=c.createGain(),f=c.createBiquadFilter();f.type='lowpass';f.frequency.setValueAtTime(500,t);f.frequency.linearRampToValueAtTime(1300,t+dur*.45);f.frequency.linearRampToValueAtTime(420,t+dur*1.2);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+dur*.42);g.gain.linearRampToValueAtTime(.0001,t+dur*1.3);f.connect(g);for(const[d,a]of[[1,.6],[1.0035,.5],[.4995,.35]]){const o=c.createOscillator(),q=c.createGain();o.type='triangle';o.frequency.value=this.hz(n)*d;q.gain.value=a;o.connect(q);q.connect(f);o.start(t);o.stop(t+dur*1.32);}this.out(g,_s(n)*.5,.9);}}
  update(dt,on,fin){if(!this.ok||this.c.state!=='running')return;const t=this.t(),L=[];for(let i=0;i<8;i++)if(on[i])L.push(NOTE[i]);const lv=L.length/8;this.air.g.gain.setTargetAtTime(.022+.014*fin,t,2);
    if(t>this.next-.25){const B=fin>.5?3.2:5.2;this.next=Math.max(this.next,t)+B;const tr=[0,-3,-5,2][this.bar%4]*(lv>.3?1:0);this.pad([-12+tr,...L.slice(0,4).map(n=>n+(n+tr>=12?-12:0)+(tr?0:0))],B,.024+.016*fin);const m=L.length?L:[0,7];const k=fin>.5?12:Math.min(8,2+L.length);for(let i=0;i<k;i++)if(fin>.5||Math.random()<.62)this.harp(m[(i*(this.bar%2?3:1)+this.bar)%m.length]+12+(i%5===4?12:0),(.040+.022*lv)*(fin>.5?1.35:1),i*B/k+(fin>.5?0:Math.random()*.12),_s(i*2.1+this.bar)*.5,2.6);this.bar++;}}
}

// 遊び：姫が絹を拾って腕に重ね、柱や窓へ放り上げる。日がその色に染まって中庭へ広がり、八枚そろうと、色の光と白い鳩がめぐる

// 絹のはじめの置き場所（床・腰掛け・噴水の縁・窓台）
const LAY=[[[-.4,0,.9],.5],[[-2.55,0,1.7],-.7],[[4.24,.50,.28],.05],[[-1.6,0,-1.9],1.2],[[1.15,.52,.36],-.95],[[1.7,0,-1.7],-.35],[[-.05,.50,4.24],1.55],[[-3.0,0,-.7],.2]];
const DROP=[[-.4,.9],[-2.5,1.6],[2.6,-1.4],[-1.5,-1.8],[.2,2.6],[1.3,-2.4],[-1.7,3.2],[-3.0,-.6],[0,-.9],[-2.9,-2.7],[3.0,-3.0],[-1.2,.1]];
class Play{
  constructor(W,RG,SK,BD,WA,CM,S,LT,PM){Object.assign(this,{W,RG,SK,BD,WA,CM,S,LT,PMo:PM});this.arm=[];this.q=[];this.at=new Array(8).fill(-1);this.phase='play';this.job=null;this.idle=0;this.act=0;this.T=0;this.ft=0;this.time=0;this.sunK=1;this.hung=0;this.plays=0;this.log=[];SK.her=RG;SK.onLit=c=>this.lit(c);SK.onLand=c=>{S.cloth(.35,this.pan(SK.center(c.i)));};RG.onStep=(p,s)=>S.step(Math.min(1,s),this.pan(p));BD.onFly=b=>S.wings(this.pan(b.p),6,b===BD.lead?1:.55);
    LAY.forEach(([p,a],i)=>SK.lay(i,p,a));for(let k=0;k<75;k++)SK.update(1/60);RG.place(-.35,-.55,.10);RG.set('idle');this.greet=1.2;this.glow=null;this.roseC=[null,null,null,null,null];this.roseB=[0,0,0,0,0];this.fruC=[null,null,null];this.PMd={a:0,t:0,f:0,c:[1,1,1]};this.demo=0;}
  pan(p){const V=this.W.V;if(!V)return 0;const e=this.CM.e;const x=V[0]*(p[0]-e[0])+V[4]*(p[1]-e[1])+V[8]*(p[2]-e[2]);return clamp(x*.22,-.7,.7);}
  slotP(k,y=0,n=1.36){const s=this.W.slot[k];return[s.c[0]+s.n[0]*n,y,s.c[2]+s.n[2]*n];}
  note(k,v){this.log.push([+this.time.toFixed(2),k,v]);if(this.log.length>400)this.log.shift();}
  // ---- 触れた所を読む ----
  ray(x,y,w,h){const I=inv4(this.W.VP),q=(z)=>{const a=[x/w*2-1,1-y/h*2,z,1],o=[0,0,0,0];for(let r=0;r<4;r++)for(let c=0;c<4;c++)o[r]+=I[c*4+r]*a[c];return[o[0]/o[3],o[1]/o[3],o[2]/o[3]];};const a=q(-1),b=q(1);return[a,v3.nrm(v3.sub(b,a))];}
  tap(x,y,w,h){this.idle=0;this.auto=0;const[o,d]=this.ray(x,y,w,h),near=(p,r)=>{const t=v3.dot(v3.sub(p,o),d);if(t<.05)return null;const e=v3.len(v3.sub(p,v3.mad(o,d,t)));return e<r+t*.030?{t,e}:null;};let best=null;const cand=(k,v,t,pr)=>{if(!best||t-pr<best.s)best={k,v,s:t-pr,t};};
    for(const c of this.SK.s)if(c.mode==='floor'||c.mode==='fall'&&c.z<.2){let m=null;const p=this.SK.center(c.i);const h=near(p,.50);if(h)cand('pick',c.i,h.t,1.2);}
    for(const b of this.BD.b){const h=near(v3.add(b.p,[0,.08,0]),.13);if(h)cand('bird',b.i,h.t,.4);}
    {const p=[this.RG.bx,.95,this.RG.bz];const t=v3.dot(v3.sub(p,o),d),q=v3.mad(o,d,t);if(t>0&&q[1]>.05&&q[1]<1.78&&Math.hypot(q[0]-p[0],q[2]-p[2])<(q[1]<.9?.42:.24))cand('her',0,t,.2);}
    for(let k=0;k<8;k++){const s=this.W.slot[k],ax=k<4?0:2,t=((k<4?-5:-5)-o[ax])/d[ax];if(!(t>0))continue;const q=v3.mad(o,d,t),u=(q[0]-s.c[0])*s.d[0]+(q[2]-s.c[2])*s.d[2];if(Math.abs(u)<1.25&&q[1]>.35&&q[1]<8.2)cand('slot',k,t,.3);}
    TUB.forEach((p,i)=>{const h=near([p[0],.66,p[1]],.36);if(h)cand('rose',i,h.t,.1);});TREES.forEach((p,i)=>{const h=near([p[0],1.68,p[1]],.50)||near([p[0],.32,p[1]],.26);if(h)cand('tree',i,h.t,.1);});this.stoneAt(o,d,near,cand);{const h=near([1.875,.8,1.25],.62);if(h)cand('water',0,h.t,-.2);}
    if(d[1]<-.01){const t=-o[1]/d[1],q=v3.mad(o,d,t);if(Math.abs(q[0])<5.2&&Math.abs(q[2])<5.2)cand('floor',q,t,0);}
    if(best&&best.k==='floor'||!best){// 何もない所：床の先へ
    }
    this.do_(best?best.k:'sky',best?best.v:null);return best;}
  do_(k,v){this.note('tap:'+k,Array.isArray(v)?v.map(x=>+x.toFixed(2)):v);
    if(this.phase==='fin'){this.finTap(k,v);return;}
    // 絹を抱えていて手がふさがっている時も、色の日だまりは触れれば応える：花びらが舞い、そこに模様が咲く
    if(this.arm.length&&k==='floor'){const s=this.beamAt(v[0],v[2]);if(s>=0){const p=[v[0],.06,v[2]],c=this.tint(s);this.LT.petals(p,[c],9,1.5,.7,{r:.2});this.W.pour(p,c,.85,.35);this.S.harp(NOTE[this.at[s]]+24,.045,0,this.pan(p),1.8);this.note('touch',s);}}
    // 手に光があれば、触れた所へ注ぐ。色の日だまりに触れれば、もう一色すくう
    if(!this.arm.length&&(k==='floor'||this.glow&&k!=='pick'&&k!=='sky')){const s=k==='floor'?this.beamAt(v[0],v[2]):-1,G=this.glow;let n=null;if(s>=0&&(!G||!G.k.includes(s)&&G.k.length<3)&&NAV.d(v[0],v[2])>-.35)n={k:'scoop',v,s};else if(G)n={k:'pour',to:k,v};
      if(n){const J=this.job;if(k==='floor')this.mark=[v[0],v[2],0];if(J&&(J.lock||J.k==='pick'||J.k==='slot'&&this.arm.length)){this.q=[n];return;}this.q=[];this.begin(n);return;}}
    if(k==='sky'&&this.glow&&!(this.job&&this.job.lock)){this.q=[];this.begin({k:'fling'});return;}
    if(k==='bird'){const b=this.BD.b[v];if(b.mode==='sit'){const i=this.BD.spot(b,s=>Math.abs(Math.hypot(s[0]-b.p[0],s[2]-b.p[2])-2.8));if(i!==null)this.BD.to(b,i);this.look=v3.add(b.p,[0,.3,0]);this.lookT=2.2;}return;}
    if(k==='sky'){this.look=v3.add([this.RG.x,1.4,this.RG.z],v3.mul(v3.nrm(v3.sub(this.CM.t||[0,1,0],this.CM.e)),6));this.look[1]=Math.max(this.look[1],4.2);this.lookT=2.2;return;}
    const j=k==='floor'?{k:'walk',x:v[0],z:v[2]}:{k,v},J=this.job,main=o=>o&&(o.k==='pick'||o.k==='slot');
    if(k==='pick'){const c=this.SK.s[v];c.nod=1;this.S.cloth(.5,this.pan(this.SK.center(v)));}else if(k==='slot'&&this.at[v]>=0){this.SK.puff[v]=Math.max(this.SK.puff[v],.9);this.S.cloth(.7,this.pan(this.slotP(v)));if(!this.arm.length&&!this.q.some(o=>o.k==='pick')&&!(J&&J.k==='pick')){this.look=this.slotP(v,3.2,0);this.lookT=2.2;if(!J){this.RG.joy=1.2;}return;}}
    else if(k==='floor')this.mark=[v[0],v[2],0];
    if(main(j)){// 絹と開口は、触れた順に覚えておいて、一つずつ果たす
      if(J&&main(J)&&J.k===j.k&&J.v===j.v||this.q.some(o=>o.k===j.k&&o.v===j.v))return;if(J&&(J.lock||main(J))){if(this.q.length<4)this.q.push(j);return;}this.begin(j);return;}
    // 手を振る・香りをかぐ等は、大事な用の合間に。床に触れたら、すぐそちらへ
    if(J&&(J.lock||main(J)&&k!=='floor')){if(J.lock&&k==='floor')this.q=[j];else if(!this.q.length&&k!=='her')this.q.push(j);return;}
    if(k==='floor')this.q=[];this.begin(j);}
  begin(j){const R=this.RG;this.wait=-1;if(this.glow&&(j.k==='pick'||j.k==='slot'))this.free(14);if((j.k==='scoop'&&(this.at[j.s]<0||this.arm.length))||(j.k==='pour'&&!this.glow)){if(j.k==='pour'&&j.to!=='bird'&&!this.arm.length)j=j.to==='floor'?{k:'walk',x:j.v[0],z:j.v[2]}:{k:j.to,v:j.v};else if(j.k==='scoop')j={k:'walk',x:j.v[0],z:j.v[2]};else return;}if(j.k==='pick'||j.k==='slot')this.lag=0;this.job=j;j.t=0;j.st='go';const S=this.SK;this.greet=0;
    if(this.beginMagic(j))return;
    if(j.k==='pick'){const c=S.s[j.v];if(c.mode!=='floor'&&c.mode!=='fall'){this.job=null;return;}if(this.arm.length>=4){// 腕がいっぱい：先に一枚掛けてから
        const k=this.nearSlot();if(k>=0){this.q.unshift(j);this.begin({k:'slot',v:k});return;}}
      const p=S.center(j.v),g=c.go?[c.go[0],0,c.go[1]]:p;const d=[R.x-g[0],R.z-g[2]],l=Math.hypot(...d)||1,r=p[1]>.3?.50:.60;let q=NAV.free(g[0]+d[0]/l*r,g[2]+d[1]/l*r);if(p[1]>.3){const f=NAV.free(g[0],g[2]);q=f;}j.p=p;R.go(q[0],q[1],Math.atan2(g[0]-q[0],g[2]-q[1]),()=>{j.st='do';j.t=0;j.lock=true;});}
    else if(j.k==='slot'){const p=this.slotP(j.v),s=this.W.slot[j.v];if(!this.arm.length&&this.at[j.v]<0){j.k='gaze';}R.go(p[0],p[2],Math.atan2(-s.n[0],-s.n[2]),()=>{j.st='do';j.t=0;j.lock=j.k==='slot';});}
    else if(j.k==='walk')R.go(j.x,j.z,undefined,()=>{this.job===j&&(this.job=null);});
    else if(j.k==='her'){R.goal=null;R.face=this.CM.yaw;j.st='do';}
    else if(j.k==='rose'){const p=TUB[j.v],q=NAV.free(p[0],p[1]);R.go(q[0],q[1],Math.atan2(p[0]-q[0],p[1]-q[1]),()=>{j.st='do';j.t=0;});}
    else if(j.k==='water'){const d=[R.x-1.875,R.z-1.25],l=Math.hypot(...d)||1,q=NAV.free(1.875+d[0]/l*1.62,1.25+d[1]/l*1.62);R.go(q[0],q[1],Math.atan2(1.875-q[0],1.25-q[1]),()=>{j.st='do';j.t=0;});}}
  end(){this.job=null;while(this.q.length){const n=this.q.shift();if(n.k==='pick'&&!['floor','fall'].includes(this.SK.s[n.v].mode))continue;if(n.k==='slot'&&!this.arm.length)continue;this.begin(n);if(this.job)return;}}
  nearSlot(){let b=-1,bd=1e9;for(let k=0;k<8;k++)if(this.at[k]<0){const p=this.slotP(k),d=Math.hypot(p[0]-this.RG.x,p[2]-this.RG.z);if(d<bd){bd=d;b=k;}}return b;}
  nearSilk(){let b=-1,bd=1e9;for(const c of this.SK.s)if(c.mode==='floor'){const p=this.SK.center(c.i),d=Math.hypot(p[0]-this.RG.x,p[2]-this.RG.z);if(d<bd){bd=d;b=c.i;}}return b;}
  pose(n,ov){const R=this.RG;const k=n+(ov?JSON.stringify(ov):'');if(this.pk===k)return;this.pk=k;R.set(n,ov);}
  // 開口の光を、いま掛かっている絹と強さから決め直す
  shine(k,g=1,now){const i=this.at[k];if(i<0){this.W.setSlot(k,[g,g,g],[0,0,0],this.W.skyT,now);return;}const L=silkLight(this.W,this.SK.s[i].c);this.W.setSlot(k,v3.mul(L.A,g),v3.mul(L.E,g),v3.mul(L.K,.5+.5*g),now);}
  lit(c){this.at[c.slot]=c.i;this.shine(c.slot);this.hung=this.at.filter(x=>x>=0).length;this.S.lit(c.i,this.hung,this.pan(this.slotP(c.slot)));this.note('lit',[c.slot,c.i]);this.litT=0;
    // 染まった床へ、鳩が一羽降りてくる
    const s=this.W.slot[c.slot],f=v3.mix(s.fa,s.fb,.45),q=NAV.free(f[0],f[2]);const L=this.BD.b.filter(b=>b.mode==='sit'&&b!==this.BD.lead);if(L.length&&Math.hypot(q[0]-this.RG.x,q[1]-this.RG.z)>1.1){const b=L[Math.random()*L.length|0];const id=this.BD.sp.push([q[0],0,q[1],Math.random()*6])-1;setTimeout(()=>{if(b.mode==='sit')this.BD.to(b,id);},1500);}}
  free_(c,go){const k=c.slot;if(k<0||this.at[k]!==c.i)return;this.at[k]=-1;this.SK.drop(c,go);this.shine(k);this.hung=this.at.filter(x=>x>=0).length;this.S.whoosh(this.pan(this.slotP(k)));this.note('loose',[k,c.i]);}
  place(){const used=this.SK.s.map(c=>c.go?c.go:c.mode==='floor'?[this.SK.center(c.i)[0],this.SK.center(c.i)[2]]:null).filter(Boolean);let b=DROP[0],bs=-1;for(const p of DROP){const m=Math.min(9,...used.map(u=>Math.hypot(u[0]-p[0],u[1]-p[1])),1.2*Math.hypot(this.RG.x-p[0],this.RG.z-p[1]))+Math.random()*.4;if(m>bs){bs=m;b=p;}}return b;}
  guide(o){if(this.CM.idle>2.2)this.CM.guide(o);}
  update(dt){this.time+=dt;if(this.dl&&this.dl.length){const q=this.dl.filter(a=>this.time>=a[0]);this.dl=this.dl.filter(a=>this.time<a[0]);for(const a of q)a[1]();}this.idle+=dt;const R=this.RG,S=this.SK,C=this.CM,W=this.W;const carry=this.arm.length>0;R.carry=carry?1:0;let gz=null;this.lookT=Math.max(0,(this.lookT||0)-dt);if(this.lookT>0&&this.look)gz=this.look;this.litT=(this.litT===undefined?99:this.litT)+dt;
    const j=this.job;if(j){j.t+=dt;if(this.phase!=='fin')this[j.st==='go'?'going':'doing'](j,dt);}
    if(!this.job||this.job.k!=='pick'&&this.job.k!=='slot')this.lag=(this.lag||0)+dt;   // 絹に関わらずに過ぎた時間
    if(!this.job&&this.phase!=='fin'){this.rest(dt);}else if(this.phase!=='fin')this.calm=0;
    if(this.phase==='fin')this.finale(dt);else if(this.phase==='after')this.after(dt);else if(this.hung===8&&!this.job&&this.litT>4.6)this.enter();
    if(this.gz)gz=this.gz;this.gz=null;R.gaze=gz;
    // 白いバラ：染まった光が届くと開く
    TUB.forEach((p,i)=>{let v=.12;for(let k=0;k<8;k++)if(this.at[k]>=0){const s=W.slot[k],d=v3.sub(s.fb,s.fa),t=clamp(v3.dot(v3.sub([p[0],0,p[1]],s.fa),d)/v3.dot(d,d),0,1),D=v3.len(v3.sub([p[0],0,p[1]],v3.mad(s.fa,d,t)));v+=.55*Math.exp(-D*D/2.6)*sstep(1,6,s.t);}v+=this.hung*.035;if(this.roseC[i]&&this.roseC[i].t<90)v=1;if(this.phase==='fin'&&this.ft>9)v=1.2;v=Math.min(1,v);W.bud[i]+=(v-W.bud[i])*(1-Math.exp(-dt*(v>W.bud[i]?(this.roseC[i]?1.1:.55):.10)));});
    // 露出：絹が増えて暗くなる分だけ、瞳が慣れるようにそっと補う
    const e=EXP0*(1+.16*this.hung/8);W.exp+=(e-W.exp)*(1-Math.exp(-dt*.5));this.magic(dt);W.sunK+=(this.sunK-W.sunK)*(1-Math.exp(-dt*1.1));if(Math.abs(W.sunK-this.sunK)<.002)W.sunK=this.sunK;
    if(this.mark){this.mark[2]+=dt;if(this.mark[2]>1)this.mark=null;}for(const c of S.s)if(c.nod>0){c.nod=Math.max(0,c.nod-dt*1.1);c.hint=c.mode==='floor'?Math.sin(Math.PI*c.nod)*.9:0;}
    for(const c of S.s){const g=c.gt===undefined?1:c.gt;c.g=(c.g===undefined?1:c.g)+(g-(c.g===undefined?1:c.g))*(1-Math.exp(-dt*2.2));}
    this.S.update(dt,S.s.map(c=>c.mode==='hung'),this.phase==='fin'&&this.ft>3?1:0);}
  going(j){const R=this.RG;this.pose(this.base(1));if(j.k==='pour'&&j.p&&R.left<2.5)this.gz=j.p;if(j.k==='pour'&&j.to==='bird'){const b=this.BD.b[j.v];if(b.mode!=='sit'){b.tame=false;j.to='floor';j.v=[b.p[0],0,b.p[2]];j.p=[clamp(b.p[0],-4.2,4.2),0,clamp(b.p[2],-4.2,4.2)];}}if(j.k==='pick'){const c=this.SK.s[j.v],p=this.SK.center(j.v);this.gz=p;if(c.mode==='carry')this.end();}else if(j.k==='slot'||j.k==='gaze'){const p=this.slotP(j.v,3.2,0);if(R.left<3)this.gz=p;}
    if(!R.goal&&j.k!=='walk'&&j.t>.2&&j.st==='go'&&R.sp<.06&&j.t>14)this.end();if(j.t>30)this.end();}
  doing(j,dt){const R=this.RG,S=this.SK,t=j.t;const on=(a)=>t>=a&&t-dt<a;
    if(j.k==='fling'||j.k==='scoop'||j.k==='pour'||j.k==='tree'||j.k==='stone'){this.doMagic(j,dt);return;}
    if(j.k==='pick'){const c=S.s[j.v];const hi=j.p[1]>.3;if(c.mode==='fall'&&c.t<9&&!j.h){j.t=0;this.pose(this.arm.length?'hold':'idle');this.gz=S.center(j.v);return;}j.h=1;if(t<.95){this.pose(hi?'pick2':'pick');this.gz=S.center(j.v);}if(on(.72)){S.take(c,this.arm.length);this.arm.push(c.i);this.S.pick(c.i,this.pan(R.cup||[R.x,1,R.z]));this.note('pick',c.i);R.joy=1.5;}if(t>.98){this.pose('hold');this.gz=t<1.7?v3.add(R.cup||[R.x,1,R.z],[0,-.1,0]):null;}if(t>(this.q.length?1.30:1.75))this.end();}
    else if(j.k==='slot'){const s=W_s(this.W,j.v),old=this.at[j.v];
      if(!this.arm.length&&j.c===undefined){this.end();return;}
      if(t<.55){this.pose('ready');this.gz=this.slotP(j.v,6.0,0);}
      if(on(.55)){if(old>=0)this.free_(S.s[old],this.place());}
      if(t>=.55&&t<1.9)this.pose('toss');if(on(.68)){j.c=this.arm.pop();const c=S.s[j.c];S.fly(c,j.v);this.S.whoosh(this.pan(this.slotP(j.v)));this.note('toss',[j.v,j.c]);this.guide({yaw:YAW0+(j.v<4?.30:-.10),pitch:.02,dist:7.4,home:true,dur:6.2,k:.9,up:1.75,fov:4});}
      if(t<3.4)this.gz=this.slotP(j.v,t<1.9?6.2:5.0-1.2*(t-1.9),0);if(t>=1.9)this.pose(this.arm.length?'hold':'wonder');if(on(2.4)&&!this.arm.length)R.joy=2.4;if(on(3.0))R.face=wrapA(R.yaw+(j.v<4?-1:1)*1.9);if(t>3.0){const q=this.W.slot[j.v];this.gz=v3.add(v3.mix(q.fa,q.fb,.4),[0,.2,0]);if(!this.arm.length)this.pose('idle');}if(t>2.7&&(this.q.length||t>4.4))this.end();}
    else if(j.k==='gaze'){// 何も持たずに開口へ：光に手をかざす
      this.pose('light');this.gz=v3.add([R.x,1.5,R.z],[W_s(this.W,j.v).n[0]*-2,1.1,W_s(this.W,j.v).n[2]*-2]);if(t>2.8)this.end();}
    else if(j.k==='her'){this.gz=this.CM.e;const n=this.tapN=j.n||(j.n=1+((this.tapN||0)%3));if(this.arm.length){if(on(dt))R.joy=2;if(t>1.8)this.end();}else if(n===1){this.pose('wave');if(t>1.9)this.end();}else if(n===2){this.pose('curtsy');if(t>1.8)this.end();}else{this.pose('twirl');R.face=null;R.spin=t<2.3?2.9*Math.sin(Math.PI*clamp(t/2.3,0,1)):0;if(on(.1))this.S.cloth(1.2,0);if(t>2.5){R.spin=0;this.end();}}}
    else if(j.k==='rose'){const p=TUB[j.v];this.gz=[p[0],.72,p[1]];this.pose(this.arm.length?'hold':'smell');if(on(.6))this.S.harp(24,.04,0,0,1.4);if(t>2.6)this.end();}
    else if(j.k==='water'){this.gz=[1.875,.42,1.25];this.pose(this.arm.length?'hold':'touch');if(on(.7)){this.S.noise(0,.5,900,2200,1.2,.06,0,.6);this.S.harp(19,.04,.1,0,1.2);}if(t>2.4)this.end();}}
  later(d,f){(this.dl=this.dl||[]).push([this.time+d,f]);}
  // ---- 手持ちぶさたの時 ----
  rest(dt){const R=this.RG,C=this.CM;this.calm=(this.calm||0)+dt;const carry=this.arm.length>0;const it=Math.min(this.idle,this.calm);if(it<.2)this.wait=-1;this.pose(this.base());
    if(this.glow){// 光を手にしている：中をのぞき、注ぐ先を目で誘う。しばらく待っても触れられなければ、自分で注いで見せる
      const G=this.glow,cy=(it-1.2)%5.2,T=this.tgt=this.tgt||this.target();this.gz=it<1.2||cy>3.3?R.cup:cy>2.3?C.e:T[0]==='floor'?T[1]:T[0]==='her'?R.cup:T[0]==='rose'?[TUB[T[1]][0],.8,TUB[T[1]][1]]:T[0]==='tree'?[TREES[T[1]][0],1.7,TREES[T[1]][1]]:[1.875,1.5,1.25];
      if(it>(G.auto?1.3:8.5)||this.lag>12&&it>2.2){const n=T;this.tgt=null;if(this.phase==='play'&&G.auto&&this.demo===1)this.begin({k:'fling'});else this.begin({k:'pour',to:n[0],v:n[1],auto:1});}return;}
    this.tgt=null;if(this.phase==='after'&&it>6.5&&!carry&&!R.goal){if(this.autoScoop())return;}
    if(this.greet>0){this.greet-=dt*.25;if(this.time>1.0&&this.time<3.4){this.pose('wave');this.gz=C.e;}else if(this.time<1)this.gz=C.e;}
    // 色の日差しへ入ったら、自分の袖が染まるのに気づく
    const k=this.beam();if(k!==this.bk){this.bk=k;if(k>=0&&!this.seen?.[k]&&it>.4){(this.seen=this.seen||{})[k]=1;const p=[clamp(R.x+Math.sin(R.yaw)*.56,-4,4),0,clamp(R.z+Math.cos(R.yaw)*.56,-4,4)];if(!carry&&this.demo<2&&this.phase==='play'){this.demo++;this.begin({k:'scoop',v:p,s:k,auto:1});return;}this.dye=2.4;R.joy=2;}}if(this.dye>0){this.dye-=dt;if(!carry)this.pose('light');this.gz=this.dye>1.2&&R.hR?R.hR:null;return;}
    // 次の一手をそっと示す
    const c=this.phase==='after'?-1:carry?-1:this.nearSilk(),s=this.phase==='after'?-1:carry?this.nearSlot():-1;for(const q of this.SK.s)q.hint=0;const cy=(it-6)%10;
    if(it>6&&cy<3.6&&(c>=0||s>=0)){const p=c>=0?v3.add(this.SK.center(c),[0,.15,0]):this.slotP(s,3.4,0);this.gz=cy>2.6?C.e:p;const d=Math.atan2(p[0]-R.x,p[2]-R.z);if(cy<.3)R.face=c>=0?d+.35:d;if(c>=0){this.pose('invite');this.SK.s[c].hint=sstep(0,.6,cy)*sstep(3.4,2.4,cy);}else this.SK.wind=.9;}
    else if(it>1.2&&!this.gz){const b=this.BD.lead,d=v3.len(v3.sub(b.p,[R.x,1,R.z]));const u=(this.time*.11)%1;if(u<.34)this.gz=C.e;else if(u>.62&&u<.86&&d<5)this.gz=v3.add(b.p,[0,.1,0]);}
    if(it>3.2&&s>=0&&this.wait!==s){this.wait=s;const p=this.slotP(s,0,1.75),n=this.W.slot[s].n;if(Math.hypot(p[0]-R.x,p[2]-R.z)>.9)R.go(p[0],p[2],Math.atan2(-n[0],-n[2]),()=>{});}
    if(R.goal){this.pose(this.base(1));}
    if((it>(this.auto?3.6:12)||this.lag>10&&it>2.4||this.lag>14&&it>.6)&&this.phase!=='after'){// 見ているだけの人のために、姫が自分で続ける
      if(c>=0&&this.arm.length<1)this.begin({k:'pick',v:c});else if(s>=0)this.begin({k:'slot',v:s});if(this.job)this.auto=1;}
    if(carry&&it>40&&s<0){/* 掛ける所が無い */}}
  beam(){const p=[this.RG.bx,1.1,this.RG.bz],d=this.W.sunD,tx=(-5-p[0])/d[0],tz=(-5-p[2])/d[2],t=Math.min(tx,tz);if(!(t>0))return-1;const y=p[1]+d[1]*t;if(y>6.3||y<.6)return-1;const k=tx<tz?clamp(Math.floor((5-(p[2]+d[2]*t))/2.5),0,3):4+clamp(Math.floor((p[0]+d[0]*t+5)/2.5),0,3);const s=this.W.slot[k],u=tx<tz?(p[2]+d[2]*t)-s.c[2]:(p[0]+d[0]*t)-s.c[0];return this.at[k]>=0&&Math.abs(u)<.8?k:-1;}
  // ---- 山場 ----
  enter(){this.phase='fin';this.ft=0;this.job=null;this.q=[];this.plays++;this.note('finale',this.plays);if(this.glow)this.free(14);const R=this.RG,q=NAV.free(-1.55,.55);R.go(q[0],q[1],.75);this.fk=0;for(let k=0;k<8;k++){this.SK.s[this.at[k]].gt=.40;this.shine(k,.40);}this.sunK=.92;this.SK.wind=.25;}
  finale(dt){const t=this.ft+=dt,R=this.RG,S=this.SK,C=this.CM,B=this.BD,b=B.lead;const on=a=>t>=a&&t-dt<a;
    if(R.goal)this.pose('walk');
    // 目線：まず、よく染まる内側の壁と床を見せ、放った花びらとともに、ゆっくり窓の側へ回りこむ
    const st=t<9.4?0:t<20.8?1:2,turn=sstep(0,1,(t-9.4)/11.4);const cam=st===0?{yaw:-2.35+.10*_s(t*.35),pitch:.12,dist:lerp(6.4,5.0,sstep(7.2,9.0,t)),fov:7,up:.55}:st===1?{yaw:-2.35+3.10*turn,pitch:.10+.03*_s(turn*3.14),dist:lerp(5.0,8.2,_s(turn*3.14)),up:.55,fov:4}:{yaw:.62,pitch:.03,dist:2.9};if(C.idle>3&&(!C.cine||C.cine.st!==st))C.guide({...cam,home:true,k:st===0?.35:st===1?1.5:.9,st});if(C.cine&&C.cine.st===0)C.cine.dist=cam.dist,C.cine.k=lerp(.32,.95,sstep(.3,5,t));if(C.cine&&st===1){C.cine.yaw=cam.yaw;C.cine.dist=cam.dist;C.cine.pitch=cam.pitch;}
    // 薄い雲が日をかすめ、晴れると、色が端から順に中庭を染め上げる
    for(let k=0;k<8;k++)if(on(3.2+k*.82)){const c=S.s[this.at[k]];c.gt=1;this.shine(k,1.04);S.puff[k]=.9;this.S.lit(c.i,8,this.pan(this.slotP(k)));}
    if(on(3.2)){this.sunK=1.10;S.wind=.6;}
    this.W.ga=.92*sstep(4,11.5,t);const PT=this.LT;PT.swirl=sstep(10.1,11.8,t)*(1-sstep(19.2,22.2,t));
    if(!R.goal&&t<8.4){this.pose('wonder');const k=clamp((t-3.2)/.82,0,7.9)|0;this.gz=v3.mix(this.slotP(k,4,0),this.slotP(Math.min(7,k+1),4,0),clamp((t-3.2)/.82-k,0,1));if(t>2.5&&t<7.2)R.face=Math.atan2(this.gz[0]-R.x,this.gz[2]-R.z)*.55;}
    if(t>=7.2&&t<8.4&&!R.goal)R.face=-2.35+1.0;
    // 姫が八色の光を両手にすくい、高く放る。光は花びらになって、鳩とともに中庭をめぐる
    if(t>=8.4&&t<11.2&&!R.goal){const L=[0,1,2,3,4,5,6,7].map(k=>this.tint(k)),q=[R.x+Math.sin(R.yaw)*.55,.02,R.z+Math.cos(R.yaw)*.55];this.pose(t<9.65?'scoop':t<10.0?'cup':'toss');this.gz=t<9.8?q:[R.x+Math.sin(R.yaw)*1.0,3.6,R.z+Math.cos(R.yaw)*1.0];
      if(on(8.7)){for(let i=0;i<3;i++)PT.flow(q,R.cup||q,[L[i],L[i+3],L[(i+6)%8]],{dur:1.15,R0:1.05+.2*i,R1:.04,h:.06});this.S.scoop(0);}if(on(9.4)){this.glow={k:[-1],c:[L[0],L[2],L[5]],g:.3,t:0};R.joy=2;}
      if(on(10.2)){this.glow=null;const p=R.cup||[R.x,1.8,R.z];PT.petals(p,L,120,3.3,2.0,{r:.12,delay:.5});this.S.pour(0);this.S.bloom(0);R.joy=3;const d=this.PMd;Object.assign(d,{c:this.tint(this.bk2()),t:0,a:.85,f:-.25});}}
    if(on(10.4)){// 白い鳩が中庭をひとめぐり
      const L=[];const n=11;for(let i=0;i<=n;i++){const a=2.6-i/n*2*Math.PI*1.06,r=3.35+.25*_s(i*1.7);L.push([-.35+Math.sin(a)*r,2.5+1.1*_s(i*.62-.4)+.35*_s(i*1.9),-.35+Math.cos(a)*r]);}L.push([.4,2.5,1.6]);b.glide=true;b.even=true;b.tame=true;this.loop=L;B.fly(b,[...L,()=>0].slice(0,-1),10.2,null);b.end=()=>{b.mode='fly';};R.joy=3;}
    if(on(11.6))B.b.slice(1).forEach((o,i)=>{if(o.mode!=='sit')return;const L=[];const s0=o.p.slice();for(let q=1;q<8;q++){const a=q/8*Math.PI*2+i*1.3,r=2.4+.35*i;L.push([-.3+Math.sin(a)*r,3.6+.45*i+.5*_s(q+i),-.3+Math.cos(a)*r]);}const id=B.spot(o,x=>Math.random()),e=B.sp[id];L.push([e[0],e[1]+.5,e[2]],[e[0],e[1],e[2]]);this.later(i*.26,()=>{B.fly(o,L,7.5+i*.5,()=>{o.at=id;});o.at=id;});});
    if(t>=11.2&&t<20.6){this.gz=v3.add(b.p,[0,.05,0]);if((this.trl=(this.trl||0)+dt)>.16){this.trl=0;const k=clamp(((t-10.4)/10.2*8)|0,0,7);PT.petals([b.p[0]-b.v[0]*.05,b.p[1]+.03,b.p[2]-b.v[2]*.05],[this.tint(k)],1,.05,.2);}this.pose(t<12.4?'delight':t<17.4?'twirl':'perch');const a=Math.atan2(b.p[0]-R.x,b.p[2]-R.z);if(t<18){const d=wrapA(a-R.yaw);R.face=null;R.spin+=(clamp(d*1.1,-1.5,1.5)-R.spin)*Math.min(1,dt*3);}else{R.spin=0;if(on(18)||!R.face)R.face=.62;}
      for(let k=0;k<8;k++){const p=this.slotP(k,b.p[1],.5);if(Math.hypot(p[0]-b.p[0],p[2]-b.p[2])<.9)S.puff[k]=Math.max(S.puff[k],.8);}}
    if(on(20.0)){const h=this.hand().p;B.fly(b,[v3.mix(b.p,h,.55).map((x,i)=>x+(i===1?.25:0)),v3.add(h,[.10,.16,.12]),h],1.25,()=>{b.mode='hand';b.t=0;b.nt=1;this.S.coo(0);});}
    if(b.mode==='fly'&&t>20&&b.path){b.path[b.path.length-1]=this.hand().p;}
    if(t>=20.6){R.spin=0;this.pose('perch');this.gz=t<24.8?v3.add(b.p,[0,.10,0]):C.e;if(on(22.4)||on(25.2))R.joy=2.2;if(on(24.4))this.S.coo(0);}
    if(on(27.2)){const i=B.spot(b,(s,i)=>i===2||i===14?0:9);b.tame=false;B.to(b,i===null?0:i);this.phase='after';this.aT=0;this.nextLoose=16;this.sunK=1.0;this.pose('wave');this.CM.cine&&(this.CM.cine=null);this.CM.idle>3&&this.CM.guide({yaw:YAW0,pitch:.13,dist:5.6,home:true,dur:5,k:.6});this.idle=0;this.calm=0;this.note('after',1);}}
  // 山場でドレスに着る色：八色のうち、いちばん淡い紅から藤色に近い光
  bk2(){let b=0,v=-1;for(let k=0;k<8;k++)if(this.at[k]>=0){const c=this.tint(k),s=Math.min(c[0],c[2]*1.15)/(c[1]+.15)-.25*Math.abs(c[0]-c[2]);if(s>v){v=s;b=k;}}return b;}
  // 山場のあいだに触れた所からは、その場の色の花びらが舞い上がる
  finTap(k,v){let p=k==='floor'?[v[0],.1,v[2]]:k==='stone'?v:k==='slot'?this.slotP(v,2.4,.35):k==='bird'?this.BD.b[v].p:k==='rose'?[TUB[v][0],.9,TUB[v][1]]:k==='tree'?[TREES[v][0],1.7,TREES[v][1]]:k==='water'?[1.875,1.9,1.25]:k==='her'?[this.RG.x,1.2,this.RG.z]:null;if(!p)return;if(k==='floor')this.mark=[v[0],v[2],0];if(k==='slot')this.SK.puff[v]=1.1;if(k==='bird')this.S.coo(0);let b=0,bd=1e9;for(let i=0;i<8;i++){const s=this.W.slot[i],c=v3.mix(s.fa,s.fb,.5),d=k==='slot'?+(i!==v):Math.hypot(c[0]-p[0],c[2]-p[2]);if(this.at[i]>=0&&d<bd){bd=d;b=i;}}this.LT.petals(p,[this.tint(b)],7,1.5,.8,{r:.15});this.S.harp(NOTE[this.at[b]]+24,.045,0,this.pan(p),1.6);}
  hand(){const R=this.RG,h=R.P[R.arm.r.h],k=R.P[R.id.middle_01_r]||h,y=R.yaw;return{p:[lerp(h[0],k[0],.95),Math.max(h[1],k[1])+.028,lerp(h[2],k[2],.95)],yaw:y-1.15};}
  // ---- 余韻：風が一枚ずつ絹をほどく ----
  after(dt){this.aT+=dt;this.W.ga=.92*(1-sstep(10,20,this.aT));this.LT.swirl=0;if(this.aT>this.nextLoose){this.nextLoose=this.aT+5.5+Math.random()*3.5;const L=this.SK.s.filter(c=>c.mode==='hung');if(L.length){const c=L[Math.random()*L.length|0];this.SK.puff[c.slot]=1.5;const k=c.slot;this.later(.9,()=>{if(c.mode==='hung'&&c.slot===k){this.free_(c,this.place());this.look=v3.add(this.slotP(k,3,.6),[0,0,0]);this.lookT=2.5;}});}
      if(8-L.length>=6||!L.length||this.aT>90){this.phase='play';this.W.ga=0;this.sunK=1;this.seen={};this.note('again',1);}}}
}
const W_s=(W,k)=>W.slot[k],TUB=[[4.35,-1.25],[4.35,3.75],[-1.25,4.35],[2.85,4.35],[-4.42,-4.42]],EXP0=.455,YAW0=.10;

// 色の光に触れる：日だまりですくい、注ぐ。バラ・果実・水・鳩・ドレス・石が、その色をもらう

const TREES=[[-4.15,4.15],[4.2,-4.1],[4.2,4.2]],ARC=[[5,-2.5],[5,0],[5,2.5],[-2.5,5],[0,5],[2.5,5]],PALE=lch(.90,.055,72);
const nrmC=c=>{const m=Math.max(...c);return c.map(x=>x/m);};
// 幾つかの光を合わせた色。平均では灰に寄るので、もとの光の平均の鮮やかさまで戻す
const mixC=L=>{const s=c=>1-Math.min(...c)/Math.max(...c),m=nrmC([0,1,2].map(i=>L.reduce((a,x)=>a+x[i],0)/L.length)),t=L.reduce((a,x)=>a+s(x),0)/L.length*.85,k=clamp(t/Math.max(s(m),.02),1,3);return m.map(x=>1-(1-x)*k).map(x=>Math.max(x,.05));};
Object.assign(Play.prototype,{
  // 床の一点に日を通している開口。染まっていなければ -1
  beamAt(x,z,y=.02){const d=this.W.sunD,tx=(-5-x)/d[0],tz=(-5-z)/d[2],t=Math.min(tx>0?tx:1e9,tz>0?tz:1e9);if(t>1e8)return-1;const h=y+d[1]*t;if(h>6.4||h<.3)return-1;const k=tx<tz?clamp(Math.floor((5-(z+d[2]*t))/2.5),0,3):4+clamp(Math.floor((x+d[0]*t+5)/2.5),0,3),s=this.W.slot[k],u=tx<tz?z+d[2]*t-s.c[2]:x+d[0]*t-s.c[0];return this.at[k]>=0&&Math.abs(u)<.90?k:-1;},
  tint(k){const w=[1,.90,.72];return nrmC(this.SK.s[this.at[k]].tc.map((x,i)=>x*w[i]));},
  // 触れた先が、柱廊の石かどうか
  stoneAt(o,d,near,cand){for(const c of ARC){const a=d[0]*d[0]+d[2]*d[2],t=((c[0]-o[0])*d[0]+(c[1]-o[2])*d[2])/a;if(!(t>.1))continue;const q=v3.mad(o,d,t);if(Math.hypot(q[0]-c[0],q[2]-c[1])<.24+t*.012&&q[1]>.05&&q[1]<3.2)cand('stone',q,t,.1);}
    for(const x of[0,2]){if(!(d[x]>.02))continue;const z=2-x,t=(4.77-o[x])/d[x];if(t<.05)continue;const q=v3.mad(o,d,t),u=((q[z]+5)%2.5+2.5)%2.5-1.25;if(q[1]<.02||q[1]>5.2||Math.abs(q[z])>5)continue;if(q[1]>3.15+Math.sqrt(Math.max(0,.92-u*u))||Math.abs(u)>1.02){cand('stone',q,t,0);continue;}const t2=(7.3-o[x])/d[x],r=v3.mad(o,d,t2);if(r[1]>.02&&r[1]<4.2&&Math.abs(r[z])<7.3)cand('stone',r,t2,0);}},
  // 手の届く立ち位置と向き
  stand(j,x,z,r,cb){const R=this.RG;let a=Math.atan2(R.x-x,R.z-z);const q=NAV.free(x+Math.sin(a)*r,z+Math.cos(a)*r);R.go(q[0],q[1],Math.atan2(x-q[0],z-q[1]),cb||(()=>{j.st='do';j.t=0;j.lock=true;}));},
  base(w){return this.arm.length?'hold':this.glow?'cup':w?'walk':'idle';},
  // ---- 用のはじまり ----
  beginMagic(j){const R=this.RG;
    if(j.k==='fling'){R.goal=null;R.face=wrapA(this.CM.yaw+.35);j.st='do';j.lock=true;return true;}
    if(j.k==='scoop'){this.stand(j,j.v[0],j.v[2],.56);j.c=this.tint(j.s);return true;}
    if(j.k==='pour'){const to=j.to,v=j.v;
      if(to==='rose'){const p=TUB[v],q=NAV.free(p[0],p[1]);j.p=[p[0],.80,p[1]];R.go(q[0],q[1],Math.atan2(p[0]-q[0],p[1]-q[1]),()=>{j.st='do';j.t=0;j.lock=true;});}
      else if(to==='tree'){const p=TREES[v],q=NAV.free(p[0]*.72,p[1]*.72);j.p=[p[0],1.95,p[1]];R.go(q[0],q[1],Math.atan2(p[0]-q[0],p[1]-q[1]),()=>{j.st='do';j.t=0;j.lock=true;});}
      else if(to==='water'){j.p=[1.875,1.80,1.25];this.stand(j,1.875,1.25,1.64);}
      else if(to==='her'){R.goal=null;R.face=this.CM.yaw;j.p=[R.x,.05,R.z];j.st='do';j.lock=true;}
      else if(to==='bird'){const b=this.BD.b[v];b.tame=true;j.p=v3.add(b.p,[0,.06,0]);this.stand(j,b.p[0],b.p[2],b.p[1]>.3?1.05:.92);}
      else if(to==='floor'){j.p=[v[0],.0,v[2]];this.stand(j,v[0],v[2],.95);}
      else if(to==='slot'){const s=this.W.slot[v],q=this.slotP(v);j.p=this.slotP(v,2.6,.25);R.go(q[0],q[2],Math.atan2(-s.n[0],-s.n[2]),()=>{j.st='do';j.t=0;j.lock=true;});}
      else{j.p=v.slice();const q=NAV.free(clamp(v[0],-4,3.9),clamp(v[2],-4,3.9));R.go(q[0],q[1],Math.atan2(v[0]-q[0],v[2]-q[1]),()=>{j.st='do';j.t=0;j.lock=true;});}
      return true;}
    if(j.k==='tree'){const p=TREES[j.v],q=NAV.free(p[0]*.80,p[1]*.80);R.go(q[0],q[1],Math.atan2(p[0]-q[0],p[1]-q[1]),()=>{j.st='do';j.t=0;});return true;}
    if(j.k==='stone'){let c=ARC[0],b=1e9;for(const a of ARC){const e=Math.hypot(a[0]-j.v[0],a[1]-j.v[2]);if(e<b){b=e;c=a;}}const q=NAV.free(c[0]>4?3.98:c[0],c[1]>4?3.98:c[1]);j.c=c;R.go(q[0],q[1],Math.atan2(c[0]-q[0],c[1]-q[1]),()=>{j.st='do';j.t=0;});return true;}
    return false;},
  // ---- 用のさなか ----
  doMagic(j,dt){const R=this.RG,t=j.t,on=a=>t>=a&&t-dt<a,S=this.S,L=this.LT;
    if(j.k==='fling'){const f=[R.x+Math.sin(R.yaw)*.7,2.9,R.z+Math.cos(R.yaw)*.7];this.pose(t<.45?'cup':t<2.0?'toss':this.base());this.gz=t<.35?R.cup:t<2.4?f:this.CM.e;if(on(.70)){this.free(38,2.6,1.1);R.joy=3;}if(t>(this.q.length?1.7:3.0))this.end();}
    else if(j.k==='scoop'){const p=[j.v[0],.02,j.v[2]];if(t<1.15){this.pose('scoop');this.gz=p;}
      if(on(.30)){L.flow(p,R.cup||[R.x,.4,R.z],[j.c],{dur:1.05,R0:.62,R1:.03,h:.05});S.scoop(this.pan(p));}
      {const f=L.flows[L.flows.length-1];if(f&&t<1.4&&t>.3)f.B=R.cup;}
      if(on(1.0)){this.glow=this.glow||{k:[],c:[],g:0,t:0};if(!this.glow.k.includes(j.s)){this.glow.k.push(j.s);this.glow.c.push(j.c);}this.glow.g=Math.max(this.glow.g,.25);R.joy=2.2;this.note('scoop',j.s);if(j.auto)this.glow.auto=1;}
      if(t>=1.15){this.pose('cup');this.gz=t<2.1?v3.add(R.cup||[R.x,1.1,R.z],[0,.02,0]):this.CM.e;}if(t>(this.q.length?1.5:2.5))this.end();}
    else if(j.k==='pour'){const to=j.to,G=this.glow;if(!G&&!j.c0){this.end();return;}if(G){j.c0=G.c.map(c=>c.slice());}
      const c=j.c0,A=R.cup||[R.x,1.1,R.z],hi=to==='stone'||to==='slot'||to==='tree'&&0,t0=to==='her'?.75:.55;
      if(to==='her'){if(t<2.1){this.pose('shower');this.gz=t<1.0?[R.x+Math.sin(R.yaw)*.4,2.4,R.z+Math.cos(R.yaw)*.4]:null;}else{this.pose('twirl');R.face=null;R.spin=2.7*Math.sin(Math.PI*clamp((t-2.1)/2.6,0,1));this.gz=null;}}
      else{this.pose(t<t0-.1?'cup':t<2.0?hi?'give':'pour':this.base());this.gz=t<2.6?j.p:null;}
      if(on(t0)){if(to==='her'){L.flow(A,j.p,c,{dur:2.1,h:0,R0:.09,R1:.70,w:3.2,tw:.55});L.petals([A[0],A[1]+.05,A[2]],c,22,.75,.75,{r:.14,delay:.9});}else L.flow(A,j.p,c,{dur:1.25,h:to==='her'?.02:hi?.55:to==='tree'?.55:to==='water'?.34:.10,R0:to==='her'?.10:.035,R1:to==='her'?.60:to==='floor'?.22:to==='stone'?.30:.13});this.glow=null;S.pour(this.pan(j.p));R.joy=2.6;}
      {const f=L.flows[L.flows.length-1];if(f&&t>t0&&t<t0+.5&&f.A)f.A=A;}
      if(on(t0+.72))this.give(to,j.v,c,j.p);
      if(t>(to==='her'?4.8:this.q.length?2.1:3.1)){R.spin=0;this.end();}}
    else if(j.k==='tree'){const p=TREES[j.v];this.gz=[p[0],1.65,p[1]];this.pose(this.arm.length?'hold':'reach');if(on(.7)){S.noise(0,.5,2200,3600,.8,.05,this.pan([p[0],1,p[1]]),.4);S.harp(16,.04,.1,0,1.4);L.petals([p[0],1.75,p[1]],[lch(.93,.022,95),lch(.90,.030,85)],9,.35,.5,{r:.42,delay:.9});this.shake=[j.v,this.time];}if(t>2.7)this.end();}
    else if(j.k==='stone'){const c=j.c,q=[c[0]-(c[0]>4?.21:0),1.12,c[1]-(c[1]>4?.21:0)];this.gz=t<1.5?q:v3.add(q,[0,clamp((t-1.5)*.7,0,1.1),0]);this.pose(this.arm.length?'hold':'touch');if(on(.75)){this.W.pour(q,this.last||PALE,.95,.30);S.harp(12,.05,0,this.pan(q),2.2);S.harp(19,.035,.18,this.pan(q),2);S.harp(24,.025,.36,this.pan(q),1.8);this.note('stone',1);}if(t>3.0)this.end();}},
  // 光が届いた先で起こること
  give(to,v,c,p){const W=this.W,L=this.LT,S=this.S,mc=mixC(c);this.last=c[c.length-1];S.bloom(this.pan(p));this.note('pour:'+to,Array.isArray(v)?v.map(x=>+x.toFixed(1)):v);
    const spread=(q,R,g)=>c.forEach((x,i)=>{const a=i*2.1+.6,o=c.length>1?R*.42:0;W.pour([q[0]+Math.sin(a)*o,q[1],q[2]+Math.cos(a)*o],x,R*(c.length>1?.82:1),g);});
    if(to==='rose'){this.roseC[v]={c:c.length>1?mc:c[0],t:0};this.roseB[v]=1;spread([p[0],.02,p[2]],.95,.45);L.petals([p[0],1.0,p[2]],c,9,.7,.7,{r:.25});}
    else if(to==='tree'){this.fruC[v]={c:mc,t:0};L.petals([p[0],1.75,p[2]],c,18,.4,.6,{r:.45,delay:1.2});spread([p[0],.02,p[2]],.9,.35);}
    else if(to==='water'){this.WA.dyeIn(mc);L.petals([p[0],2.0,p[2]],c,10,.9,.8,{r:.15});}
    else if(to==='her'){const d=this.PMd;d.c=mc;d.t=0;d.a=1;d.f=-.25;spread([p[0],.02,p[2]],1.05,.5);L.petals([p[0],.5,p[2]],c,16,1.0,1.4,{r:.55});}
    else if(to==='bird'){const b=this.BD.b[v];b.dyT={c:mc,t:0};b.tame=false;L.petals(v3.add(b.p,[0,.15,0]),c,8,.9,.7);if(b.mode==='sit'){b.trail=c;this.lap(b);}}
    else if(to==='slot'){this.SK.puff[v]=1.3;const s=W.slot[v];L.petals(p,c,26,.7,.9,{r:.35,dir:v3.mul(s.n,.9)});this.later(.5,()=>{});if(this.at[v]>=0)S.lit(this.at[v],8,this.pan(p));}
    else if(to==='floor'){spread([p[0],.02,p[2]],1.45,.75);L.petals([p[0],.12,p[2]],c,10,1.1,1.0,{r:.2});}
    else{spread(p,1.45,1.0);L.petals(p,c,16,.5,.7,{r:.25,dir:v3.mul(v3.nrm(v3.sub([this.RG.x,p[1],this.RG.z],p)),.8)});}},
  // 色をもらった鳩が、中庭をひとまわり
  lap(b){const L=[],a0=Math.atan2(b.p[0],b.p[2]);for(let i=1;i<9;i++){const a=a0-i/8*Math.PI*1.9,r=2.9+.3*_s(i*1.7);L.push([-.2+Math.sin(a)*r,2.1+.7*_s(i*.7),-.2+Math.cos(a)*r]);}const id=this.BD.spot(b,s=>Math.abs(Math.hypot(s[0]-b.p[0],s[2]-b.p[2])-2)),e=this.BD.sp[id];L.push([e[0],e[1]+.5,e[2]],[e[0],e[1],e[2]]);this.BD.fly(b,L,8.2,()=>{b.at=id;b.trail=null;});b.at=id;this.look=b.p;this.lookB=b;this.lookT=6;},
  // 手の光を、花びらにして放つ
  free(n=22,up=1.5,sp=.9){const G=this.glow;if(!G)return;const p=this.RG.cup||[this.RG.x,1.1,this.RG.z];this.LT.petals(p,G.c,n,up,sp,{r:.08,delay:n>30?.35:0});this.S.bloom(this.pan(p));this.last=G.c[G.c.length-1];this.glow=null;this.note('free',n);},
  // 自分から：すくった光を、まだ白い物へ
  target(){const R=this.RG,L=[];const D=(x,z)=>Math.hypot(x-R.x,z-R.z);TUB.forEach((p,i)=>{if(!this.roseC[i]||this.roseC[i].t>60)L.push([D(...p),'rose',i]);});TREES.forEach((p,i)=>{if(!this.fruC[i]||this.fruC[i].t>60)L.push([D(...p)+.8,'tree',i]);});if(!this.WA.tg||!this.WA.tg[2]||this.WA.tg[2].t>30)L.push([D(1.875,1.25)+.5,'water',0]);if(this.PMd.a<.2)L.push([2.6,'her',0]);if(!L.length){const a=R.yaw;return['floor',[clamp(R.x+Math.sin(a)*1.1,-3.8,3.8),0,clamp(R.z+Math.cos(a)*1.1,-3.8,3.8)]];}L.sort((a,b)=>a[0]-b[0]);return L[0].slice(1);},
  spotOf(k){const s=this.W.slot[k];let b=null,bd=1e9;for(let u=.18;u<.86;u+=.08){const p=v3.mix(s.fa,s.fb,u);if(NAV.d(p[0],p[2])<.12||this.beamAt(p[0],p[2])!==k)continue;const d=Math.hypot(p[0]-this.RG.x,p[2]-this.RG.z);if(d<bd){bd=d;b=p;}}return b&&{p:b,d:bd};},
  autoScoop(){let b=null;for(let k=0;k<8;k++)if(this.at[k]>=0){const s=this.spotOf(k);if(s){const w=s.d+(this.lastK===k?4:0)+Math.random()*1.5;if(!b||w<b.w)b={w,k,p:s.p};}}if(!b)return false;this.lastK=b.k;this.begin({k:'scoop',v:[b.p[0],0,b.p[2]],s:b.k,auto:1});return true;},
  // ---- 毎コマ：手の中の光、染まった物の移り変わり ----
  magic(dt){const R=this.RG,W=this.W,L=this.LT,G=this.glow;if(G){G.t+=dt;G.g+=(1-G.g)*(1-Math.exp(-dt*3));const p=R.cup||[R.x,1.1,R.z],r=(.058+.008*G.c.length)*(.3+.7*G.g);L.cup={p:[p[0],p[1]+.010,p[2]],r:r*1.18,c:G.c,yaw:R.yaw};if((this.wisp=(this.wisp||0)-dt)<0&&G.g>.8){this.wisp=1.5;L.flow([p[0],p[1]+.02,p[2]],[p[0],p[1]+.20,p[2]],G.c,{dur:2.8,R0:.055,R1:.018,h:0,w:.5,tw:.6,n:4,fol:1});}for(const f of L.flows)if(f.fol){f.A=[p[0],p[1]+.02,p[2]];f.B=[p[0],p[1]+.20,p[2]];}const m=[0,1,2].map(i=>G.c.reduce((a,x)=>a+x[i],0)/G.c.length);W.hold=[p[0],p[1]+.05,p[2],r];W.holdC=v3.mul(m,.50*G.g*(1+.06*_s(this.time*2.3)));
        if(R.sp>.3&&(this.drip=(this.drip||0)+dt)>.42){this.drip=0;L.petals([p[0],p[1]-.02,p[2]],G.c,1,.1,.25);}}
      else{L.cup=null;W.holdC=W.holdC.map(x=>x*Math.exp(-dt*4));if(W.holdC[0]<.002)W.holdC=[0,0,0];}
    // バラと果実
    this.roseC.forEach((g,i)=>{const o=i*3,b=W.budC;let c=[1,1,1];if(g){g.t+=dt;if(g.t<80)c=g.c.map(x=>lerp(1,x*(.35+.65*x),.88));else if(g.t>110)this.roseC[i]=null;}const k=1-Math.exp(-dt*(g&&g.t<80?.85:.09));for(let a=0;a<3;a++)b[o+a]+=(c[a]-b[o+a])*k;});
    this.fruC.forEach((g,i)=>{const o=i*3,f=W.fruC;if(!g){if(f[o]>=0){f[o]=-1;}return;}g.t+=dt;const c=g.t<80?g.c:OR0;if(f[o]<0)for(let a=0;a<3;a++)f[o+a]=OR0[a];const k=1-Math.exp(-dt*(g.t<80?.8:.12));for(let a=0;a<3;a++)f[o+a]+=(c[a]-f[o+a])*k;if(g.t>115)this.fruC[i]=null;});
    // ドレス
    {const d=this.PMd,P=this.PMo;if(d.a>0){d.t+=dt;d.f+=(1.45-d.f)*(1-Math.exp(-dt*.62));if(d.t>75)d.a=Math.max(0,d.a-dt/28);for(let a=0;a<3;a++)P.dye[a]+=(d.c[a]-P.dye[a])*(P.dye[3]<.03?1:1-Math.exp(-dt*1.3));P.dye[3]+=(d.a-P.dye[3])*(1-Math.exp(-dt*2.4));P.dyF=Math.max(d.f,P.dye[3]>.5&&d.t<6?Math.min(P.dyF,1.45):d.f);}else P.dye[3]*=Math.exp(-dt);}
    // 鳩
    for(const b of this.BD.b){if(b.dyT){b.dyT.t+=dt;const g=b.dyT,a=g.t<55?1:0;b.dye=b.dye||[1,1,1,0];for(let i=0;i<3;i++)b.dye[i]+=(g.c[i]-b.dye[i])*(b.dye[3]<.03?1:1-Math.exp(-dt*2));b.dye[3]+=(a-b.dye[3])*(1-Math.exp(-dt*(a?1.6:.12)));if(!a&&b.dye[3]<.01){b.dyT=null;b.dye=null;}}
      if(b.trail&&b.mode==='fly'){b.tr=(b.tr||0)+dt;if(b.tr>.15){b.tr=0;L.petals([b.p[0]-b.v[0]*.05,b.p[1]+.02,b.p[2]-b.v[2]*.05],b.trail,1,.05,.2);}}}
    if(this.lookB){if(this.lookT>0)this.look=v3.add(this.lookB.p,[0,.1,0]);else this.lookB=null;}
    L.her=R;L.update(dt);this.WA.update(dt);}
});
const OR0=nrmC(lch(.72,.145,55));

// 起動と毎コマの進行。重い時は画質を段々に落として、動きを保つ

(async()=>{const cv=document.getElementById('c'),ld=document.getElementById('ld'),Q=new URLSearchParams(location.search);if(Q.has('shot'))window.KEEP=1;
// データは三つを同時に読み始める。届いた分だけ、読み込みの絵が色づく。途切れたら少し待って読み直す
const got={},bar=()=>{let a=0,b=0;for(const n in SRC){a+=Math.min(got[n]||0,SRC[n][1]);b+=SRC[n][1];}ld.style.setProperty('--p',.62*a/b);};
const read=async(n,k=0)=>{try{const r=await fetch(SRC[n][0],{credentials:'same-origin'});if(!r.ok)throw new Error(n+' '+r.status);got[n]=0;if(!r.body)return new Uint8Array(await r.arrayBuffer());const R=r.body.getReader(),L=[];let m=0;for(;;){const{done,value}=await R.read();if(done)break;L.push(value);m+=value.length;got[n]=m;bar();}const u=new Uint8Array(m);m=0;for(const x of L){u.set(x,m);m+=x.length;}return u;}catch(e){if(k>3)throw e;await new Promise(f=>setTimeout(f,400<<k));return read(n,k+1);}};
const F={};for(const n in SRC)F[n]=read(n);const bytes=n=>F[n];
const inflate=async b=>b[0]===0x78?new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()):b;
const T0=performance.now(),W=window.W=new World(cv);await W.load(await bytes('world'),await inflate(await bytes('vine')),p=>ld.style.setProperty('--p',.62+p*.22));
const PM=window.PM=new PrincessMesh(W,await inflate(await bytes('princess'))),RG=window.RG=new Rig(PM);RG.update(1/60);ld.style.setProperty('--p',.92);
const SK=window.SK=new Silks(W),BD=window.BD=new Birds(W),WA=new Water(W),LT=window.LT=new Lights(W),S=window.S=new Snd(),CM=window.CM=new Cam();W.actors.push(PM,new Mark(W,()=>window.PL),BD,LT,WA,SK);W.garden=new Garden(W);const PL=window.PL=new Play(W,RG,SK,BD,WA,CM,S,LT,PM);
window.hangAll=l=>{l.forEach(([i,k])=>{SK.hang(i,k);PL.at[k]=i;PL.shine(k,1,1);});PL.hung=PL.at.filter(x=>x>=0).length;for(let q=0;q<150;q++)SK.update(1/60);W.exp=EXP0*(1+.16*PL.hung/8);};
// 画質の段：[描く画素の上限(百万), MSAA, 映り込みの倍率, 光の筋]
const TIER=[[2.4,4,.5,4],[1.7,4,.5,4],[1.25,4,.4,6],[.95,2,.33,6],[.70,2,0,0],[.50,1,0,0]];const D=window.D={tier:Q.has('tier')?+Q.get('tier'):1,ms:16,n:0,hist:[],lock:Q.has('tier')||Q.has('shot')};
D.T=TIER;const size=D.size=()=>{const w=innerWidth,h=innerHeight,r=Math.min(devicePixelRatio||1,2),t=TIER[D.tier];let k=r;if(w*h*k*k>t[0]*1e6)k=Math.sqrt(t[0]*1e6/(w*h));const a=Math.max(2,Math.round(w*k)),b=Math.max(2,Math.round(h*k));if(cv.width!==a||cv.height!==b){cv.width=a;cv.height=b;}W.q.ms=t[1];W.q.mir=t[2];W.q.sh=t[3];return[a,b];};
const H=new Hands(cv,CM,(x,y)=>PL.tap(x,y,cv.clientWidth,cv.clientHeight),()=>{S.start();PL.idle=0;});window.H=H;
const step=window.step=dt=>{PL.update(dt);RG.update(dt);SK.update(dt);BD.update(dt,[RG.bx,0,RG.bz],()=>PL.hand());CM.update(dt,[RG.bx,0,RG.bz],RG.sp>.1,H.held);};
const draw=window.draw=(dt=1/60)=>{const[w,h]=size();W.render(CM.get(w,h),dt,w,h);};
step(1/60);for(let i=0;i<30;i++)SK.update(1/60);draw(0);W.g.finish();draw(0);D.load=performance.now()-T0;ld.style.setProperty('--p',1);
// 撮影用
window.shot=(o={},w=innerWidth,h=innerHeight)=>{cv.width=w;cv.height=h;const t=TIER[D.tier];W.q.ms=t[1];W.q.mir=t[2];W.q.sh=t[3];const c=o.e?{e:o.e,t:o.t,fov:o.fov||46}:CM.get(w,h);W.render(c,o.dt===undefined?1/60:o.dt,w,h);if(o.twice)W.render(c,0,w,h);W.g.finish();return cv.toDataURL('image/png');};
window.pose=(o={})=>{PL.greet=0;PL.pk=null;RG.place(o.x||0,o.z||0,o.yaw||0);RG.sp=0;RG.goal=null;RG.face=null;RG.walkW=0;RG.gaze=o.gaze||null;RG.set(o.pose||'idle',o.ov);RG.v.set(RG.tg);RG.vv.fill(0);if(o.walk){const s=Math.sin(o.yaw||0),c=Math.cos(o.yaw||0);RG.place((o.x||0)-s*o.walk*1.05,(o.z||0)-c*o.walk*1.05,o.yaw||0);RG.go((o.x||0)+s*3,(o.z||0)+c*3);}for(let i=0;i<Math.round((o.walk||1.2)*60);i++)RG.update(1/60);RG.blinkV=0;RG.blinkT=9;RG.update(1/60);};
if(Q.has('shot')){ld.remove();window.READY=1;return;}
setTimeout(()=>{ld.classList.add('off');setTimeout(()=>ld.remove(),1500);},120);
/* 検査用：絵を間引いて、触れ方の判定だけを速く回す */const lazy=+Q.get('lazy')||0;let lazyT=0;let last=performance.now(),slow=0,fast=0,vis=true;document.addEventListener('visibilitychange',()=>{vis=!document.hidden;last=performance.now();if(!vis&&S.ok)S.c.suspend();else if(S.ok)S.c.resume();});
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();setTimeout(()=>location.reload(),400);});
const loop=now=>{requestAnimationFrame(loop);if(!vis)return;const real=now-last;last=now;const dt=Math.min(real/1000,.05);D.ms+=(real-D.ms)*.06;D.n++;D.hist.push(real);if(D.hist.length>600)D.hist.shift();
  // 24 ミリ秒を越え続けたら一段下げ、十分に余れば一段上げる（上げるのは一度だけ試す）
  if(!D.lock&&D.n>6&&real>140){if(++D.jam>=3&&D.tier<TIER.length-1){D.tier=Math.min(TIER.length-1,D.tier+2);D.jam=0;D.n=0;D.ms=18;}}else D.jam=0;
  if(!D.lock&&D.n>50){if(D.ms>24){slow+=real;fast=0;}else{slow=Math.max(0,slow-real);if(D.ms<17.6)fast+=real;}if(slow>900&&D.tier<TIER.length-1){D.tier++;slow=0;fast=-1e9;D.n=20;D.ms=18;}else if(fast>9000&&D.tier>0&&!D.up){D.tier--;D.up=1;fast=0;D.n=20;}}
  let r=dt;while(r>1e-4){const h=Math.min(r,1/40);step(h);r-=h;}if(lazy&&now-lazyT<lazy){const[w,h]=size(),c=CM.get(w,h);W.view(c,w,h);return;}lazyT=performance.now();draw(dt);if(lazy)lazyT=performance.now();};requestAnimationFrame(loop);window.READY=1;})().catch(e=>{console.error(e);window.ERR=String(e.stack||e);});
