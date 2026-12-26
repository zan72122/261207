'use strict';
// 焼いたラジオシティを表示するだけの描画器（WebGL2、外部ライブラリなし）。
// 拡散光は全て前もって解いた値を引くだけ。実時間で計算するのは、見る向きで変わる物（床と水の映り込み・つや・水の動き）だけ。
(async()=>{
const $=s=>document.querySelector(s),cv=$('#c'),M=JSON.parse($('#meta').textContent),P0=performance.now(),Q=new URLSearchParams(location.search);
const gl=cv.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:Q.has('shot')});
if(!gl){$('#lt').textContent='このブラウザでは WebGL2 が使えません';return;}
gl.getExtension('EXT_color_buffer_float');gl.getExtension('EXT_color_buffer_half_float');gl.getExtension('OES_texture_float_linear');const aniso=gl.getExtension('EXT_texture_filter_anisotropic');
const prog=p=>$('#lb').style.setProperty('--p',p+'%'),tick=()=>new Promise(r=>setTimeout(r,0));
// ---------- 数値の列を取り出す ----------
let bytes;{const s=$('#data').textContent;if(Uint8Array.fromBase64)bytes=Uint8Array.fromBase64(s);else{const b=atob(s);bytes=new Uint8Array(b.length);for(let i=0;i<b.length;i++)bytes[i]=b.charCodeAt(i);}$('#data').remove();}
async function raw(n){const m=M.idx[n];if(!m)return null;const r=new Response(new Blob([bytes.subarray(m.o,m.o+m.n)]).stream().pipeThrough(new DecompressionStream('deflate')));return new Uint8Array(await r.arrayBuffer());}
function und(b,rows){const n=b.length>>1,o=new Uint16Array(n),c=n/rows;for(let r=0,i=0;r<rows;r++){let a=0;for(let k=0;k<c;k++,i++){const z=b[i]|b[i+n]<<8;a+=(z>>>1)^-(z&1);o[i]=a;}}return o;}
const inter=(a,k)=>{const n=a.length/k,o=new a.constructor(a.length);for(let j=0;j<k;j++)for(let i=0;i<n;i++)o[i*k+j]=a[j*n+i];return o;};
function und32(b){const n=b.length>>2,o=new Uint32Array(n);let a=0;for(let i=0;i<n;i++){const z=(b[i]|b[i+n]<<8|b[i+2*n]<<16|b[i+3*n]<<24)>>>0;a+=(z>>>1)^-(z&1);o[i]=a;}return o;}
// 明るさ（対数）＋色味 → RGB9E5
const P2=new Float32Array(64);for(let i=0;i<64;i++)P2[i]=Math.pow(2,i-40);
function light(Y,R,B,step){const n=Y.length,o=new Uint32Array(n),lut=new Float32Array(4096);for(let i=0;i<4096;i++)lut[i]=Math.pow(2,i*step-10);for(let i=0;i<n;i++){const y=lut[Y[i]],r=R[i]*(3/640)*y,b=B[i]*(6/400)*y,g=Math.max(0,(y-.2126*r-.0722*b)/.7152),m=Math.max(r,g,b,1e-7);let e=Math.max(-16,Math.floor(Math.log2(m)))+16;let d=P2[e-15-9+40];if(Math.floor(m/d+.5)>511){d*=2;e++;}o[i]=(Math.min(511,r/d+.5)|0)|(Math.min(511,g/d+.5)|0)<<9|(Math.min(511,b/d+.5)|0)<<18|e<<27;}return o;}
// 補助の組は収束した光との比。基準（刻みが細かい方）から戻す
function back(D,R,k){for(let j=0;j<3;j++){const d=D[j],r=R[j],n=d.length;if(j===0)for(let i=0;i<n;i++)d[i]=Math.max(0,Math.min(4095,(d[i]<<16>>16)+rnd(r[i]*k)));else for(let i=0;i<n;i++)d[i]=Math.max(0,(d[i]<<16>>16)*5+r[i]);}return D;}
const rnd=x=>{const f=Math.floor(x),d=x-f;return d>.5||(d===.5&&(f&1))?f+1:f;};
const halve=(a,w,h)=>{const o=new Uint16Array(a.length/4),W=w/2;for(let y=0;y<h/2;y++)for(let x=0;x<W;x++){const i=2*y*w+2*x;o[y*W+x]=(a[i]+a[i+1]+a[i+w]+a[i+w+1]+2)>>2;}return o;};let REF=null;
function tex(w,h,ifmt,fmt,type,data,lin,mip){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);gl.texImage2D(gl.TEXTURE_2D,0,ifmt,w,h,0,fmt,type,data);const f=lin?gl.LINEAR:gl.NEAREST;gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,f);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:f);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,mip===2?gl.REPEAT:gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,mip===2?gl.REPEAT:gl.CLAMP_TO_EDGE);if(mip){gl.generateMipmap(gl.TEXTURE_2D);if(aniso)gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,4);}return t;}
let texBytes=0;const [AW,AH]=M.atlas,LM=[],VT=[];
async function lightSet(s){if(LM[s])return;const get=n=>Promise.all(['Y','R','B'].map(k=>raw(n+s+k))),full=s===4,w=full?AW:AW/2,h=full?AH:AH/2;let a=(await get('lm')).map(x=>und(x,h)),v=(await get('vt')).map(x=>und(x,1));if(LM[s])return;
 if(full)REF={a:a.map(x=>halve(x,AW,AH)),v};else{a=back(a,REF.a,.2);v=back(v,REF.v,.25);}
 LM[s]=tex(w,h,gl.RGB9_E5,gl.RGB,gl.UNSIGNED_INT_5_9_9_9_REV,light(...a,full?.008:.04),true);VT[s]=tex(M.tw,M.vh,gl.RGB9_E5,gl.RGB,gl.UNSIGNED_INT_5_9_9_9_REV,light(...v,full?.015:.06),false);texBytes+=w*h*4+M.tw*M.vh*4;}
let patchT=null;
async function patches(){if(patchT)return;const u=(b,w)=>{const n=b.length/3,o=new Uint32Array(n);for(let i=0,r=0;i<n;r++){let a=0;for(let k=0;k<w;k++,i++){const z=b[i]|b[i+n]<<8|b[i+2*n]<<16;a+=(z>>>1)^-(z&1);o[i]=a;}}return o;};const id=u(await raw('node'),AW),e=await Promise.all(['Y','R','B'].map(k=>raw('el'+k))),B=light(...e.map(x=>und(x,1)),.03),o=new Uint32Array(AW*AH);for(let i=0;i<o.length;i++)if(id[i])o[i]=B[id[i]-1];patchT=tex(AW,AH,gl.RGB9_E5,gl.RGB,gl.UNSIGNED_INT_5_9_9_9_REV,o,false);}
await tick();await lightSet(4);prog(30);for(const s of Q.has('shot')?[]:[0,1,2,3,5,6]){await lightSet(s);prog(31+s*3);await tick();}
const sunT=tex(AW*2,AH*2,gl.R8,gl.RED,gl.UNSIGNED_BYTE,await raw('sun'),true);const vsunT=tex(M.tw,M.vh,gl.R8,gl.RED,gl.UNSIGNED_BYTE,await raw('vsun'),false);texBytes+=AW*AH*4+M.tw*M.vh;prog(50);
const box=await raw('box');const boxT=box?tex(16*5,12,gl.RGBA16F,gl.RGBA,gl.HALF_FLOAT,new Uint16Array(box.buffer),true):null;
// ---------- シェーダー ----------
const SKY=`uniform vec3 uSunD,uSunE,uSkyZ,uSkyH,uSkyS,uSkyG;
vec3 skyc(vec3 d){float y=max(0.,d.y);vec3 c=mix(uSkyZ,uSkyH,pow(1.-y,3.2));float m=max(0.,dot(d,uSunD));return d.y<0.?uSkyG:c+uSkyS*(pow(m,6.)*.35+pow(m,60.)*.8);}
uniform sampler2D uBox;
vec3 proxy(vec3 p,vec3 r,float lod){ // 鏡の向きに見える物：中庭を箱とみなし、解いた放射発散度を引く。上は空
 vec3 h=vec3(5.95,9.,7.15);vec3 t=(vec3(h.x*sign(r.x),r.y>0.?h.y:0.,h.z*sign(r.z))-p)/(r+vec3(1e-5)*sign(r+1e-7));float k=min(min(t.x,t.y),t.z);vec3 q=p+r*k;
 vec2 u;float f;if(k==t.y){if(r.y>0.)return skyc(r);u=vec2(q.x/12.+.5,q.z/14.4+.5);f=4.;}else if(k==t.x){u=vec2(q.z/14.4+.5,q.y/9.);f=r.x>0.?1.:0.;}else{u=vec2(q.x/12.+.5,q.y/9.);f=r.z>0.?3.:2.;}
 u=clamp(u,vec2(.5/16.,.5/12.),vec2(15.5/16.,11.5/12.));return texture(uBox,vec2((u.x+f)/5.,u.y)).rgb;}`;
const VS=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
layout(location=0)in vec3 aP;layout(location=1)in vec2 aN;layout(location=2)in vec3 aC;layout(location=3)in vec2 aU;layout(location=4)in vec2 aS;layout(location=5)in vec4 aA;
layout(location=6)in vec4 iT;layout(location=7)in vec4 iQ;layout(location=8)in vec4 iC;layout(location=9)in vec4 iS;
uniform mat4 uVP;uniform vec3 uLo,uExt,uCol;uniform vec2 uSt,uUV;uniform ivec4 uL;uniform int uMat,uInst,uStrand,uWho;uniform float uTime,uMix,uBlink;uniform vec3 uEC[2],uEX,uFw;uniform mat3 uEF[2],uE0[2];uniform float uER,uPix;uniform sampler2D uVA,uVB,uVS;
out vec3 vP,vN,vC,vH,vHb;out vec4 vA;out vec2 vU,vS,vV;
vec3 oct(vec2 e){e*=32767./32000.;vec3 v=vec3(e,1.-abs(e.x)-abs(e.y));if(v.z<0.)v.xy=(1.-abs(v.yx))*vec2(v.x>=0.?1.:-1.,v.y>=0.?1.:-1.);return normalize(v);}
vec3 qr(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
//DEFORM
void main(){vec3 p=uLo+aP*uExt,n=oct(aN);vC=aC*aC;if(uCol.x>=0.)vC=uCol;vA=aA;
 if(uMat==18){float t=aA.x;p+=n*(.0016*sin(t*46.-uTime*17.+aA.y*40.)+.0010*sin(t*23.-uTime*11.+aA.y*70.))*smoothstep(0.,.25,t);p.xz+=.004*t*sin(uTime*vec2(3.1,2.7)+aA.y*50.);}
 vec3 l0=p;if(uInst>0){vec3 sc=uInst>1?vec3(1.,iS.xy):vec3(1.);p=qr(iQ,p*sc*iT.w)+iT.xyz;n=normalize(qr(iQ,n/sc));vC*=iC.rgb;if(uMat==19){float f=fract(uTime*(1.4+iC.r)+float(gl_InstanceID)*.618);p.y+=.09*f*(1.-f)*4.-.02;}}
 deform(p,n,l0);
 vP=p;vN=n;vU=aU*uUV;vS=uSt+aS*(65535./1500.);
 int id=uL.x+(uInst>0?gl_InstanceID*uL.z:0)+(uStrand>0?int(aU.x*65535.+.5)+int(aU.y*65535.+.5)*65536:gl_VertexID);if(uL.x>=0){ivec2 k=ivec2(id&2047,id>>11);vH=mix(texelFetch(uVA,k,0).rgb,texelFetch(uVB,k,0).rgb,uMix);vV.x=texelFetch(uVS,k,0).r;if(uL.w>0){id+=uL.y;k=ivec2(id&2047,id>>11);vHb=mix(texelFetch(uVA,k,0).rgb,texelFetch(uVB,k,0).rgb,uMix);vV.y=texelFetch(uVS,k,0).r;}else{vHb=vH;vV.y=vV.x;}}
 gl_Position=uVP*vec4(p,1.);if(uMat==22&&uStrand>0){float w=clamp(uPix*gl_Position.w*.45-.00023,0.,.0011)*(1.-.8*smoothstep(.8,1.,aA.w));p+=n*w;vP=p;gl_Position=uVP*vec4(p,1.);}}`;
const FS=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
in vec3 vP,vN,vC,vH,vHb;in vec4 vA;in vec2 vU,vS,vV;out vec4 o;
uniform sampler2D uPatch,uLA,uLB,uSun,uStone,uRefl;uniform float uMix,uTime,uClip,uSunK,uSpec,uHk;uniform vec3 uEye,uTau,uEP;uniform mat3 uEF[2];uniform int uMat,uIsLM,uTwo,uView,uJoint;uniform vec2 uRes;
${SKY}
float ggx(vec3 n,vec3 v,vec3 l,float r){vec3 h=normalize(v+l);float a=r*r,a2=a*a,nh=max(dot(n,h),0.),nv=max(dot(n,v),.05),nl=max(dot(n,l),0.),d=nh*nh*(a2-1.)+1.;float D=a2/(d*d),k=a*.5;return D*nl/(4.*(nv*(1.-k)+k)*(nl*(1.-k)+k));}
float fres(float f0,float c){return f0+(1.-f0)*pow(1.-clamp(c,0.,1.),5.);}
vec3 veins(vec2 s,vec3 a,float k){vec4 t=texture(uStone,s*.23),t2=texture(uStone,s*.071+.37);float v=t.g*.55+t2.g*.75;a*=1.+(t.r-.5)*.07*k+(t2.r-.5)*.09*k+(t.b-.5)*.025;return a*mix(vec3(1.),vec3(.70,.72,.79),clamp(v*.62*k,0.,.75))*mix(vec3(1.),vec3(1.03,.985,.93),t2.a*.5*k);}
vec3 tile(vec2 p,vec3 a,out float gr){ // 床：0.6m の板。目地と、板ごとに違う石目
 vec2 c=floor(p/.6),f=fract(p/.6);float h=fract(sin(dot(c,vec2(12.98,78.2)))*43758.5);vec2 q=(h>.5?p.yx:p)+h*17.;gr=0.;vec2 e=min(f,1.-f)*.6;vec2 w=fwidth(p)*.75;float j=1.-min(smoothstep(.0012,.0012+w.x+.0012,e.x),smoothstep(.0012,.0012+w.y+.0012,e.y));gr=j*clamp(.004/max(w.x+w.y,.002),0.25,1.);a=veins(q,a,1.15)*(1.+(h-.5)*.05);return a*(1.-.42*gr);}
#define BD(v,lo,hi) (smoothstep(lo-w,lo+w,v)-smoothstep(hi-w,hi+w,v))
vec3 inlay(vec2 p){ // 床の象嵌：forge/arch.py の floor_color と同じ配置（色は lch(.925 .005 230) (.850 .015 65) (.72 .075 22) (.70 .045 195)）を、輪郭の立つ式で描く
 vec3 a=vec3(0.7677,0.7976,0.8135),b=vec3(0.6647,0.6035,0.5508),r=vec3(0.6286,0.2884,0.2765),g=vec3(0.2085,0.3896,0.3864);float w=clamp((fwidth(p.x)+fwidth(p.y))*.5,.0006,.05);vec2 c=floor(p/.6);vec3 k=mix(a,b,mod(c.x+c.y,2.)*.55);vec2 q=abs(p);float ex=5.58-q.x,ey=6.78-q.y,e=min(ex,ey),s=ex<ey?p.y:p.x;
 k=mix(k,r*.5+a*.5,BD(e,0.,.30));k=mix(k,a,BD(e,.03,.045)+BD(e,.255,.27));float z=abs(fract(s/.6)-.5)*.6+abs(e-.15);k=mix(k,g,1.-smoothstep(.075-w,.075+w,z));k=mix(k,a,1.-smoothstep(.030-w,.030+w,z));
 vec2 o=p-vec2(-1.75,-2.7);float d=length(o);k=mix(k,a,BD(d,1.5,2.14));k=mix(k,g,BD(d,1.62,1.80));k=mix(k,r,BD(d,2.02,2.09));float n=28.,t=abs(fract(atan(o.y,o.x)/6.2831853*n)-.5)*6.2831853/n*d+abs(d-1.91)*1.25;k=mix(k,r,1.-smoothstep(.092-w,.092+w,t));k=mix(k,a,1.-smoothstep(.045-w,.045+w,t));return k;}
void main(){if(vP.y<uClip)discard;
 vec3 V=normalize(uEye-vP),N=normalize(vN);bool bk=uTwo>0&&!gl_FrontFacing;vec3 H,Ht;float vis,vt;vec3 A=vC;
 if(uIsLM>0){H=mix(texture(uLA,vU).rgb,texture(uLB,vU).rgb,uMix);vis=texture(uSun,vU).r;Ht=H;vt=vis;}else{H=bk?vHb:vH;Ht=bk?vH:vHb;vis=bk?vV.y:vV.x;vt=bk?vV.x:vV.y;}
 H*=uHk;Ht*=uHk;if(bk)N=-N;if(uTwo==0&&dot(N,V)<0.&&uMat!=17)N=normalize(N-V*dot(N,V)*1.02);
 float ndl=dot(N,uSunD);vec3 S=uSunE*uSunK;float nv=max(dot(N,V),.001);float refl=0.,gl=0.,gr=0.;
 if(uMat==0||uMat==9){A=veins(vS,A,uMat==0?2.1:1.4);if(uJoint>0&&abs(N.y)<.3){vec2 q=vec2(abs(N.x)>.6?vP.z:vP.x,vP.y);float row=floor(q.y/.46);q.x+=mod(row,2.)*.6;vec2 e=vec2(abs(fract(q.x/1.2)-.5)*1.2,abs(fract(q.y/.46)-.5)*.46);vec2 w=fwidth(q)*.7+.0014;float j=1.-min(smoothstep(.001,.001+w.x,.6-e.x),smoothstep(.001,.001+w.y,.23-e.y));A*=1.-.30*j*clamp(.004/(w.x+w.y),.15,1.);A*=1.+.035*(fract(sin(dot(floor(vec2(q.x/1.2,q.y/.46)),vec2(12.98,78.2)))*43758.5)-.5);}}
 else if(uMat==1){if(uJoint==2)A=inlay(vP.xz);A=tile(vP.xz,A,gr);}
 else if(uMat==2){vec4 t=texture(uStone,vS*.31);A*=1.+(t.r-.5)*.10+(t.b-.5)*.012;}
 else if(uMat==3)A*=.86+.4*texture(uStone,vS*1.7).b;
 else if(uMat==5){vec2 q=vS;float g=texture(uStone,vec2(q.x*2.2,q.y*.12)).r;A*=.72+.62*g;}
 else if(uMat==6){vec2 q=vS/.032,f=fract(q)-.5,c=floor(q);float h=fract(sin(dot(c,vec2(12.98,78.2)))*43758.5);float w=max(fwidth(q.x),fwidth(q.y));float j=smoothstep(.40,.40+.08+w,max(abs(f.x),abs(f.y)));A=mix(A*(.62+.75*h)*mix(vec3(1.),vec3(.75,1.,1.25),fract(h*7.)),vec3(.62,.70,.70),j*clamp(1.2-w,0.,1.));gl=1.;}
 else if(uMat==7)A*=.55+.9*texture(uStone,vP.xz*2.7).b;
 else if(uMat==8)A*=.86+.3*texture(uStone,vS*.6).r;
 vec3 T=uTau;vec3 c=A*(H+S*vis*max(ndl,0.));
 if(uTwo>0){vec3 t=T*vC/max(max(vC.r,vC.g),max(vC.b,.01))*max(max(uTau.r,uTau.g),uTau.b)/max(max(T.r,T.g),max(T.b,1e-4));t=T;c+=t*(Ht+S*vt*max(-ndl,0.));}
 if(uView==2){vec3 q=uIsLM>0?textureLod(uPatch,vU,0.).rgb:c;if(uIsLM>0){vec2 px=1./vec2(textureSize(uPatch,0));vec2 g=fwidth(vU)*.5;vec3 a=textureLod(uPatch,vU+vec2(max(g.x,px.x*.1),0.),0.).rgb,b=textureLod(uPatch,vU+vec2(0.,max(g.y,px.y*.1)),0.).rgb;if(a!=q||b!=q)q*=mix(.80,1.,clamp(max(g.x/px.x,g.y/px.y)*.5-.3,0.,1.));}o=vec4(q,1.);return;} // 要素ごとに解いた値そのもの
 if(uView==1){o=vec4(H*.8+S*vis*max(ndl,0.)*.8,1.);return;} // 石の柄を外して光だけを見る
 vec3 sp=vec3(0.);vec3 R=reflect(-V,N);
 if(uMat==0||uMat==9||uMat==3)sp=S*vis*ggx(N,V,uSunD,.36)*.040+H*fres(.03,nv)*.35;
 else if(uMat==1){float F=fres(.045,nv);vec2 uv=gl_FragCoord.xy/uRes;vec3 g=textureLod(uRefl,uv,2.0).rgb*.4+textureLod(uRefl,uv,1.).rgb*.35+textureLod(uRefl,uv,3.2).rgb*.25;sp=g*F*(1.-.8*gr)*.95+S*vis*ggx(N,V,uSunD,.26)*F*2.;c*=1.-F*.7;}
 else if(uMat==4){float F=fres(.06,nv);sp=proxy(vP,R,0.)*(F+.10);}
 else if(uMat==5)sp=S*vis*ggx(N,V,uSunD,.4)*.045+H*fres(.03,nv)*.35;
 else if(uMat==6)sp=proxy(vP,R,0.)*fres(.04,nv)*.7+S*vis*ggx(N,V,uSunD,.2)*.1;
 else if(uMat==8)sp=S*vis*ggx(N,V,uSunD,.55)*.04+H*fres(.03,nv)*.3;
 else if(uMat==10)sp=S*vis*ggx(N,V,uSunD,.25)*.05+proxy(vP,R,0.)*fres(.04,nv)*.6;
 else if(uMat==12)sp=S*vis*ggx(N,V,uSunD,.44)*.040+H*fres(.035,nv)*.45;
 else if(uMat==13)sp=(S*vis*max(ndl+.2,0.)*.25+H)*pow(1.-nv,3.)*vec3(.30,.09,.09);
 else if(uMat==14){vec3 X=normalize(cross(N,vec3(0,1,0)));vec3 h=normalize(V+uSunD);float th=dot(normalize(cross(X,N)),h);float k=pow(max(1.-th*th,0.),18.)*max(ndl,0.);sp=S*vis*k*vec3(.34,.12,.10)+(H+S*vis*.1)*pow(1.-nv,3.)*vec3(.26,.08,.08);}
 else if(uMat==15){vec3 g=vec3(1.,.74,.36);c*=.22;sp=g*(proxy(vP,normalize(R+N*.15),2.)*.85+S*vis*ggx(N,V,uSunD,.3)*.8)*clamp(dot(H,vec3(.6))+.25,.25,1.);}
 else if(uMat==16)sp=S*vis*ggx(N,V,uSunD,.38)*.045+H*fres(.04,nv)*.4;
 else if(uMat==17){ // 水面：さざ波の法線で空と壁を映し、下の青緑を透かす
  vec2 q=vP.xz-vec2(-1.75,-2.7);float d=length(q),a=atan(q.x,q.y);vec2 g=vec2(0.);float t=uTime;for(int i=0;i<7;i++){float k=float(i);vec2 z=vec2(sin(k*.898*1.),cos(k*.898))*(i<6?.93*step(.6,1.)*(uClip>5.?.5:1.):0.);vec2 r=q-z;float l=length(r)+.02;g+=r/l*cos(l*58.-t*7.-k*2.1)*exp(-l*2.6)*.10;}g+=.035*vec2(sin(q.x*19.+t*1.7+q.y*7.),cos(q.y*23.-t*1.4+q.x*5.));vec3 n=normalize(vec3(-g.x,1.,-g.y));vec3 r=reflect(-V,n);r.y=abs(r.y);float F=fres(.025,max(dot(n,V),0.));vec3 rr=proxy(vP,r,0.);sp=rr*F+S*vis*ggx(n,V,uSunD,.10)*F*3.;float ab=.20;o=vec4(sp+H*vec3(.02,.09,.10)*.6+S*vis*vec3(.01,.05,.05),clamp(F+ab*.5,0.,1.));return;}
 else if(uMat==18||uMat==19){float F=fres(.03,nv);vec3 r=refract(-V,N,.78);vec3 b=proxy(vP,normalize(r+vec3(0,.12,0)),0.);c=b*vec3(.88,.96,.98)*.72+proxy(vP,R,0.)*F*1.1+H*.12+S*vis*(ggx(N,V,uSunD,.16)*.35+pow(max(dot(-V,uSunD),0.),6.)*.25);sp=vec3(0.);}
//MATS
 c+=sp*uSpec;o=vec4(vec3(c.r>0.?c.r:0.,c.g>0.?c.g:0.,c.b>0.?c.b:0.),1.);}`;
const SKYV=`#version 300 es
out vec2 q;void main(){q=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;gl_Position=vec4(q,.99999,1.);}`;
const SKYF=`#version 300 es
precision highp float;precision highp sampler2D;in vec2 q;out vec4 o;uniform mat3 uCam;uniform vec2 uTan;uniform float uTime;uniform sampler2D uStone;${SKY}
void main(){vec3 d=normalize(uCam*vec3(q*uTan,-1.));vec3 c=skyc(vec3(d.x,abs(d.y),d.z));if(d.y>.02){vec2 p=d.xz/(d.y+.12)*.085+vec2(uTime*.00035,.13);float n=texture(uStone,p).r*.6+texture(uStone,p*2.3+.3).r*.27+texture(uStone,p*5.1).r*.13;float k=smoothstep(.52,.74,n)*smoothstep(.02,.25,d.y);c=mix(c,uSunE*.30+uSkyH*.42,k*.72);}float m=dot(d,uSunD);c+=uSunE*smoothstep(.99985,.99993,m)*12.;o=vec4(c,1.);}`;
const STONEF=`#version 300 es
precision highp float;in vec2 q;out vec4 o; // 大理石の石目（継ぎ目なく並ぶ雲と筋）を起動時に一度だけ描く
float hs(vec2 p,float n){p=mod(p,n);return fract(sin(dot(p,vec2(127.1,311.7))+n)*43758.5453);}
float vn(vec2 p,float n){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(hs(i,n),hs(i+vec2(1,0),n),f.x),mix(hs(i+vec2(0,1),n),hs(i+vec2(1,1),n),f.x),f.y);}
float fb(vec2 u,float n){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*vn(u*n,n);n*=2.;a*=.5;}return s;}
void main(){vec2 u=q*.5+.5;float a=fb(u,4.),b=fb(u+.31,6.);vec2 w=u+vec2(fb(u+.17,3.)-.5,fb(u+.71,3.)-.5)*.34;float r1=abs(2.*fb(w,3.)-1.),r2=abs(2.*fb(w+.43,5.)-1.);float v=pow(1.-min(r1*3.4,1.),5.)*smoothstep(.38,.66,b)+.45*pow(1.-min(r2*4.,1.),6.)*smoothstep(.42,.66,a);o=vec4(a,v,fb(u+.11,64.),smoothstep(.4,.75,b));}`;
const POSTF=`#version 300 es
precision highp float;precision highp sampler2D;in vec2 q;out vec4 o;uniform sampler2D uT,uB;uniform float uExp,uSeed;uniform int uMode;uniform vec2 uPx;
float cur(float x){const float m=.20,l=.38,c=1.28;float l0=(1.-m)*l,S0=m+l0,C=1./(1.-S0);float w0=1.-smoothstep(0.,m,x),w2=step(m+l0,x),w1=1.-w0-w2;return m*pow(max(x,0.)/m,c)*w0+x*w1+(1.-(1.-S0)*exp(-C*(x-S0)))*w2;}
vec3 dev(vec3 x){x=mix(x,vec3(dot(x,vec3(.2126,.7152,.0722))),.055);vec3 c=vec3(cur(x.r),cur(x.g),cur(x.b));vec3 l=pow(max(mat3(.4122214708,.2119034982,.0883024619,.5363325363,.6806995451,.2817188376,.0514459929,.1073969566,.6299787005)*c,0.),vec3(1./3.));vec3 b=mat3(.2104542553,1.9779984951,.0259040371,.7936177850,-2.4285922050,.7827717662,-.0040720468,.4505937099,-.8086757660)*l;
 float sh=clamp((.90-b.x)/.62,0.,1.);sh*=mix(1.,sh,.25);float hi=smoothstep(.80,1.,b.x);b.y+=.010*sh+.001*hi;b.z+=-.026*sh+.007*hi;float C=length(b.yz);b.yz=C<1e-6?vec2(.006,0.):b.yz*max(1.,.006/C);b.x=.085+.90*pow(clamp(b.x,0.,1.),1.02);
 l=vec3(b.x+.3963377774*b.y+.2158037573*b.z,b.x-.1055613458*b.y-.0638541728*b.z,b.x-.0894841775*b.y-1.2914855480*b.z);l=l*l*l;c=clamp(mat3(4.0767416621,-1.2684380046,-.0041960863,-3.3077115913,2.6097574011,-.7034186147,.2309699292,-.3413193965,1.7076147010)*l,0.,1.);return mix(1.055*pow(c,vec3(1./2.4))-.055,c*12.92,lessThan(c,vec3(.0031308)));}
void main(){vec2 u=q*.5+.5;if(uMode==0){vec3 s=vec3(0.);for(int i=0;i<4;i++)s+=min(textureLod(uT,u+(vec2(i&1,i>>1)*2.-1.)*uPx*.5,0.).rgb,vec3(30.));o=vec4(s*.25,1.);return;}
 if(uMode==1){vec3 s=vec3(0.);for(int i=0;i<9;i++){vec2 d=vec2(i%3-1,i/3-1);float w=(2.-abs(d.x))*(2.-abs(d.y))/16.;s+=textureLod(uT,u+d*uPx,0.).rgb*w;}o=vec4(s,1.);return;}
 vec3 c=textureLod(uT,u,0.).rgb;vec3 b=textureLod(uB,u,0.).rgb;c=mix(c,b,.055)+max(b-1.6,0.)*.05;vec2 v=u-.5;c*=1.-dot(v,v)*.22;vec3 r=dev(c*uExp);float n=fract(52.9829189*fract(dot(gl_FragCoord.xy+uSeed,vec2(.06711056,.00583715))));o=vec4(r+(n-.5)/255.,1.);}`;
function sh(t,s){const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);return x;}
function link(v,f){const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,v));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,f));gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS)){const e=gl.getAttachedShaders(p).map(x=>gl.getShaderInfoLog(x)).join('\n')+gl.getProgramInfoLog(p);console.error(e);throw Error(e);}const u={};const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i);u[a.name]=gl.getUniformLocation(p,a.name);}return{p,u};}
/*HER*/
const pMain=link(VS.replace('//DEFORM',DEFORM),FS.replace('//MATS',MATS)),pSky=link(SKYV,SKYF),pPost=link(SKYV,POSTF),pStone=link(SKYV,STONEF);prog(58);await tick();
const tri=()=>gl.drawArrays(gl.TRIANGLES,0,3),fbo=t=>{const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return f;},evao=gl.createVertexArray();
const SK=1024,stoneT=tex(SK,SK,gl.RGBA8,gl.RGBA,gl.UNSIGNED_BYTE,null,true);{const f=fbo(stoneT);gl.viewport(0,0,SK,SK);gl.useProgram(pStone.p);gl.bindVertexArray(evao);tri();gl.bindTexture(gl.TEXTURE_2D,stoneT);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);for(const w of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,w,gl.REPEAT);if(aniso)gl.texParameterf(gl.TEXTURE_2D,aniso.TEXTURE_MAX_ANISOTROPY_EXT,8);gl.deleteFramebuffer(f);}
// ---------- 形 ----------
const MAT={marble:0,floor:1,plaster:2,porph:3,glass:4,wood:5,mosaic:6,soil:7,terracotta:8,stone:9,enamel:10,stem:11,leaf:12,petal:13,silk:14,gold:15,fruit:16,water:17,stream:18,drop:19,skin:20,eye:21,hair:22,satin:23,gem:24,lash:25,velvet:26,pearl:27,fall:28};
let tris=0,geoBytes=0;const meshes=[];
const vbo=(d,loc,n,type,norm,div)=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,gl.STATIC_DRAW);geoBytes+=d.byteLength;gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,n,type,norm,0,0);if(div)gl.vertexAttribDivisor(loc,1);};
async function strands(m,i){ // 芯の点から三角断面の管を組む
 const [ns,np,nk]=m.meta.strands,q=(await Promise.all(['x','y','z'].map(k=>raw('h'+i+k)))).map(b=>und(b,ns)),R=await raw('h'+i+'r'),C=await raw('h'+i+'c'),nv=ns*np*nk,P=new Uint16Array(nv*4),N=new Int16Array(nv*2),Co=new Uint8Array(nv*4),U=new Uint16Array(nv*2),A=new Float32Array(nv*4),I=new Uint32Array(ns*(np-1)*nk*6),X=new Float32Array(np*3),e=m.ext,l=m.lo,cs=[...Array(nk)].map((_,k)=>[Math.cos(k*2*Math.PI/nk),Math.sin(k*2*Math.PI/nk)]);let ii=0;
 for(let s=0;s<ns;s++){const o=s*np;for(let k=0;k<np;k++)for(let j=0;j<3;j++)X[k*3+j]=l[j]+q[j][o+k]/65535*e[j];let u=null;const c=[0,0,0];
  for(let k=0;k<np;k++){const a=Math.max(0,k-1)*3,b=Math.min(np-1,k+1)*3;let t=[X[b]-X[a],X[b+1]-X[a+1],X[b+2]-X[a+2]];const L=Math.hypot(...t)||1;t=t.map(x=>x/L);if(!u)u=Math.abs(t[1])<.9?[0,1,0]:[1,0,0];let d=u[0]*t[0]+u[1]*t[1]+u[2]*t[2];u=[u[0]-t[0]*d,u[1]-t[1]*d,u[2]-t[2]*d];const M_=Math.hypot(...u)||1;u=u.map(x=>x/M_);const w=[t[1]*u[2]-t[2]*u[1],t[2]*u[0]-t[0]*u[2],t[0]*u[1]-t[1]*u[0]],r=R[o+k]/255*m.rmax;for(let j=0;j<3;j++)c[j]=(c[j]+C[j*ns*np+o+k])&255;const id=s*(np>>1)+(k>>1);
   for(let g=0;g<nk;g++){const v=(o+k)*nk+g,n=[0,1,2].map(j=>u[j]*cs[g][0]+w[j]*cs[g][1]);for(let j=0;j<3;j++){P[v*4+j]=Math.max(0,Math.min(65535,Math.round((X[k*3+j]+n[j]*r-l[j])/e[j]*65535)));Co[v*4+j]=c[j];}const h=Math.abs(n[0])+Math.abs(n[1])+Math.abs(n[2]);let x=n[0]/h,y=n[1]/h;if(n[2]<0){const x0=x;x=(1-Math.abs(y))*(x0>=0?1:-1);y=(1-Math.abs(x0))*(y>=0?1:-1);}N[v*2]=Math.round(x*32000);N[v*2+1]=Math.round(y*32000);U[v*2]=id&65535;U[v*2+1]=id>>>16;A[v*4]=t[0];A[v*4+1]=t[1];A[v*4+2]=t[2];A[v*4+3]=k/(np-1);
    if(k<np-1){const v2=(o+k)*nk+(g+1)%nk;I[ii++]=v;I[ii++]=v2;I[ii++]=v2+nk;I[ii++]=v;I[ii++]=v2+nk;I[ii++]=v+nk;}}}}
 const va=gl.createVertexArray();gl.bindVertexArray(va);vbo(P,0,4,gl.UNSIGNED_SHORT,true);vbo(N,1,2,gl.SHORT,true);vbo(Co,2,4,gl.UNSIGNED_BYTE,true);vbo(U,3,2,gl.UNSIGNED_SHORT,true);vbo(A,5,4,gl.FLOAT,false);const eb=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,eb);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,I,gl.STATIC_DRAW);geoBytes+=I.byteLength;
 const F=new Uint32Array(ns*Math.ceil((np-1)/3)*nk*6);let fi=0,fm=0;for(const par of[0,1]){for(let s=par;s<ns;s+=2)for(let k=0;k<np-1;k+=3){const a=(s*np+k)*nk,b=(s*np+Math.min(np-1,k+3))*nk;for(let g=0;g<nk;g++){const h=(g+1)%nk;F[fi++]=a+g;F[fi++]=a+h;F[fi++]=b+h;F[fi++]=a+g;F[fi++]=b+h;F[fi++]=b+g;}}if(!par)fm=fi;}
 const fb=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,fb);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,F,gl.STATIC_DRAW);geoBytes+=F.byteLength;gl.bindVertexArray(null);tris+=m.ni/3;meshes.push({...m,va,eb,fb,nf:fi,nm:fm,mid:[0,1,2].map(j=>m.lo[j]+m.ext[j]*(j===1?.8:.5)),it:gl.UNSIGNED_INT,mt:MAT[m.mat],strand:1,mirror:true,blend:false,who:m.meta.who||0});}
for(let i=0;i<M.meshes.length;i++){const m=M.meshes[i];if(m.meta.strands){await strands(m,i);continue;}const R=await Promise.all(['p','n','i','c','u','s','a','t'].map(k=>raw(k+i)));const va=gl.createVertexArray();gl.bindVertexArray(va);
 const p=und(R[0],3),pp=new Uint16Array(m.nv*4);for(let j=0;j<3;j++)for(let k=0;k<m.nv;k++)pp[k*4+j]=p[j*m.nv+k];vbo(pp,0,4,gl.UNSIGNED_SHORT,true);vbo(new Int16Array(inter(und(R[1],2),2).buffer),1,2,gl.SHORT,true);
 if(R[3]){const c=R[3],n=m.nv;const o=new Uint8Array(n*4);for(let j=0;j<3;j++){let a=0;for(let k=0;k<n;k++){a=(a+c[j*n+k])&255;o[k*4+j]=a;}}vbo(o,2,4,gl.UNSIGNED_BYTE,true);}
 if(R[4])vbo(inter(und(R[4],2),2),3,2,gl.UNSIGNED_SHORT,true);if(R[5])vbo(inter(und(R[5],2),2),4,2,gl.UNSIGNED_SHORT,true);if(R[6])vbo(new Uint16Array(R[6].buffer),5,4,gl.HALF_FLOAT,false);
 if(R[7]){const f=new Float32Array(R[7].buffer),b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,f,gl.STATIC_DRAW);geoBytes+=f.byteLength;const nj=m.un===false?4:3;for(let j=0;j<nj;j++){gl.enableVertexAttribArray(6+j);gl.vertexAttribPointer(6+j,4,gl.FLOAT,false,nj*16,j*16);gl.vertexAttribDivisor(6+j,1);}}
 const ix=und32(R[2]),e=gl.createBuffer(),s=m.nv<65536;gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,e);const id=s?new Uint16Array(ix):ix;gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,id,gl.STATIC_DRAW);geoBytes+=id.byteLength;gl.bindVertexArray(null);tris+=m.ni/3*(m.k||1);
 meshes.push({...m,va,it:s?gl.UNSIGNED_SHORT:gl.UNSIGNED_INT,mt:MAT[m.mat],joint:['upper','inner'].includes(m.name)?1:m.name==='floor'?2:0,mirror:!['floor','lfloor','fallen','drops','bars','tassel','lashes','brows','eyes','petalfall','hememb_lf','hememb_st','hememb_pl','emb_lf','emb_st','emb_pl','piping','goldwire','neckpearl','crownpearl','ruby','oleaf_'].includes(m.name),blend:m.mat==='water',who:m.meta.who||0});if(i%6===0){prog(58+36*i/M.meshes.length);await tick();}}
meshes.sort((a,b)=>a.blend-b.blend);
// ---------- 行列とカメラ ----------
const V={sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul:(a,s)=>[a[0]*s,a[1]*s,a[2]*s],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm:a=>{const l=Math.hypot(...a);return[a[0]/l,a[1]/l,a[2]/l];}};
const mul4=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s;}return o;};
const VIEWS=window.VIEWS_||{全景:{e:[-.95,1.45,4.75],a:[.78,1.52,-1.3],f:46},プリンセス:{e:[.55,1.38,2.75],a:[1.40,.92,-.05],f:42},表情:{e:[1.17,1.52,1.28],a:[1.462,1.455,.03],f:20},バラのアーチ:{e:[-.2,1.0,2.9],a:[1.25,1.72,-.6],f:50},カーテン:{e:[2.4,1.5,1.7],a:[6.2,1.7,-1.9],f:52},色移り:{e:[7.75,1.45,.55],a:[7.6,1.72,-3.6],f:62},噴水:{e:[-3.35,1.42,.95],a:[-1.45,1.12,-2.75],f:46},回廊:{e:[7.4,1.6,4.6],a:[7.1,1.7,-2],f:58},見上げる:{e:[-2.5,1.1,4.2],a:[1.2,5.4,-4.2],f:66}};
if(innerWidth/innerHeight<.8)Object.assign(VIEWS.全景,{e:[.15,1.42,4.6],a:[1.22,1.62,-.4],f:40}),Object.assign(VIEWS.プリンセス,{e:[.85,1.36,2.75],a:[1.42,.90,-.05],f:44}),Object.assign(VIEWS.表情,{f:17});
const cam={e:[0,0,0],a:[0,0,0],f:45,yaw:0,pit:0,d:5};let goal=null;
function setCam(v){cam.e=v.e.slice();cam.a=v.a.slice();cam.f=v.f;const d=V.sub(v.e,v.a);cam.d=Math.hypot(...d);cam.yaw=Math.atan2(d[0],d[2]);cam.pit=Math.asin(d[1]/cam.d);}
const HB=[5.55,8.4,6.75];
// 見下ろしは自由、見上げは人と噴水の近くだけ浅く止める（水盤の石で画面がふさがらないように）
const pmin=()=>Math.hypot(cam.a[0]-1.4,cam.a[2])<.8&&cam.a[1]<1.9?-.42:Math.hypot(cam.a[0]+1.75,cam.a[2]+2.7)<1.6?-.16:-1.1;
function orbit(){let c=Math.cos(cam.pit),d=[Math.sin(cam.yaw)*c,Math.sin(cam.pit),Math.cos(cam.yaw)*c],k=cam.d;const inside=Math.abs(cam.a[0])<HB[0]&&Math.abs(cam.a[2])<HB[2],lim=inside?HB:[8.4,3.6,9.4];for(let i=0;i<3;i++){const hi=lim[i],lo=i===1?.16:-lim[i];if(d[i]>1e-6)k=Math.min(k,(hi-cam.a[i])/d[i]);if(d[i]<-1e-6)k=Math.min(k,(lo-cam.a[i])/d[i]);}cam.e=V.add(cam.a,V.mul(d,Math.max(.12,k)));clear();}
// プリンセスのドレスの中へカメラを入れない：高さごとの太さを持つ円錐の外へ押し出す
// 噴水も同じ。水盤・中の皿・上の皿の太さを、高さに沿ってなめらかにつなぐ
const FTN=[-1.75,0,-2.7],FY=[0,.62,.80,1.42,1.65,2.10,2.35],FR=[1.66,1.66,1.0,1.0,.62,.62,0];
function clearF(){const e=cam.e,x=e[0]-FTN[0],z=e[2]-FTN[2],y=e[1],r=Math.hypot(x,z);if(y>=2.35)return;let i=0;while(y>FY[i+1])i++;const R=FR[i]+(FR[i+1]-FR[i])*(y-FY[i])/(FY[i+1]-FY[i]);if(r<R)cam.e=r>1e-3?[FTN[0]+x*R/r,y,FTN[2]+z*R/r]:[FTN[0]+Math.sin(cam.yaw)*R,y,FTN[2]+Math.cos(cam.yaw)*R];}
const HER=[1.40,0,0];function clear(){clearF();const e=cam.e,ax=e[0]-HER[0],az=e[2]-HER[2],y=e[1],r=Math.hypot(ax,az),R=y>1.75?0:y>1.0?.30:.30+(1.0-y)*.92;if(r<R){const k=R/Math.max(r,1e-4);cam.e=[HER[0]+(r>1e-3?ax*k:Math.sin(cam.yaw)*R),Math.max(y,.22),HER[2]+(r>1e-3?az*k:Math.cos(cam.yaw)*R)];}}
// ---------- 描画先 ----------
let W=0,H=0,FB=null;const lim=gl.getParameter(gl.MAX_SAMPLES);let scale=Math.min(+(Q.get('dpr')||devicePixelRatio||1),2),msaa=Math.min(lim,+(Q.get('aa')||4));
function targets(){const w=Math.max(2,Math.round(cv.clientWidth*scale)),h=Math.max(2,Math.round(cv.clientHeight*scale));if(FB&&w===W&&h===H)return;W=cv.width=w;H=cv.height=h;if(FB){for(const t of FB.t)gl.deleteTexture(t);for(const f of FB.f)gl.deleteFramebuffer(f);for(const r of FB.r)gl.deleteRenderbuffer(r);}
 const T=[],F=[],R=[];const hdr=(w,h,mip)=>{const t=tex(w,h,gl.RGBA16F,gl.RGBA,gl.HALF_FLOAT,null,true,mip?1:0);T.push(t);return t;};const rb=(f,w,h,s)=>{const r=gl.createRenderbuffer();gl.bindRenderbuffer(gl.RENDERBUFFER,r);s?gl.renderbufferStorageMultisample(gl.RENDERBUFFER,s,f,w,h):gl.renderbufferStorage(gl.RENDERBUFFER,f,w,h);R.push(r);return r;};
 const ms=gl.createFramebuffer();F.push(ms);gl.bindFramebuffer(gl.FRAMEBUFFER,ms);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.RENDERBUFFER,rb(gl.RGBA16F,w,h,msaa));gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rb(gl.DEPTH_COMPONENT24,w,h,msaa));if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE&&msaa>0){msaa=0;FB=null;W=0;return targets();}
 const main=hdr(w,h),mf=fbo(main);F.push(mf);const rw=Math.max(2,w>>1),rh=Math.max(2,h>>1),rt=hdr(rw,rh,true),rf=fbo(rt);F.push(rf);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,rb(gl.DEPTH_COMPONENT24,rw,rh,0));const bl=[];let bw=w,bh=h;for(let i=0;i<6;i++){bw=Math.max(2,bw>>1);bh=Math.max(2,bh>>1);const t=hdr(bw,bh),f=fbo(t);F.push(f);bl.push({t,f,w:bw,h:bh});}FB={t:T,f:F,r:R,ms,main,mf,rt,rf,rw,rh,bl};}
// ---------- 状態 ----------
const L=M.light,st={sunTo:1,set:4,A:4,B:4,mix:1,sun:1,view:0,spec:1,refl:1,dark:0,hk:1};let calls=0,drawn=0;
const u3=(p,n,v)=>p.u[n]&&gl.uniform3fv(p.u[n],v),bindT=(p,n,t,k)=>{if(!p.u[n])return;gl.activeTexture(gl.TEXTURE0+k);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(p.u[n],k);};
function common(p){u3(p,'uSunD',L.sun_dir);u3(p,'uSunE',L.sun_e);u3(p,'uSkyZ',L.sky_zenith);u3(p,'uSkyH',L.sky_horizon);u3(p,'uSkyS',L.sky_glow);u3(p,'uSkyG',L.sky_ground);bindT(p,'uBox',boxT||stoneT,6);bindT(p,'uStone',stoneT,5);}
let frozen=null;const EY=meshes.find(m=>m.mt===21)?.meta;const ey={g:[0,0],b:0,next:2.2};
function eyes(t,dt){if(!EY)return;const E=EY.eyes,mid=V.mul(V.add(E[0].c,E[1].c),.5),z=V.norm(V.add(E[0].z,E[1].z)),x=E[0].x,y=E[0].y,d=V.norm(V.sub(cam.e,mid));let a=Math.atan2(V.dot(d,x),V.dot(d,z)),b=Math.atan2(V.dot(d,y),V.dot(d,z));const far=V.dot(d,z)<.35;a=far?0:Math.max(-.26,Math.min(.26,a));b=far?0:Math.max(-.12,Math.min(.10,b));const k=frozen!==null||Q.has('shot')?1:1-Math.exp(-dt*7);ey.g[0]+=(a-ey.g[0])*k;ey.g[1]+=(b-ey.g[1])*k;const q=(t%5.3)-4.9;ey.b=q>0&&q<.30?Math.sin(q/.30*Math.PI)**.7:0;if(Q.has('blink'))ey.b=+Q.get('blink');}
function eyeU(u,t){if(!EY)return;const E=EY.eyes,rx=(v,k,a)=>{const c=Math.cos(a),s=Math.sin(a),w=V.cross(k,v),d=V.dot(k,v)*(1-c);return[v[0]*c+w[0]*s+k[0]*d,v[1]*c+w[1]*s+k[1]*d,v[2]*c+w[2]*s+k[2]*d];};const F=[],F0=[],C=[];for(const e of E){const r=v=>rx(rx(v,e.y,ey.g[0]),e.x,-ey.g[1]);F.push(...r(e.x),...r(e.y),...r(e.z));F0.push(...e.x,...e.y,...e.z);C.push(...e.c);}gl.uniformMatrix3fv(u['uEF[0]'],false,F);gl.uniformMatrix3fv(u['uE0[0]'],false,F0);gl.uniform3fv(u['uEC[0]'],C);gl.uniform3fv(u.uEX,EY.ax);gl.uniform3fv(u.uFw,EY.fw);gl.uniform1f(u.uER,EY.r);gl.uniform3f(u.uEP,EY.ir,EY.pup,EY.r);gl.uniform1f(u.uBlink,ey.b*EY.blink);}
function scene(vp,eye,mirror,t,rw,rh){const p=pMain,u=p.u;gl.useProgram(p.p);common(p);gl.uniformMatrix4fv(u.uVP,false,vp);gl.uniform3fv(u.uEye,eye);gl.uniform1f(u.uPix,2*Math.tan(cam.f*Math.PI/360)/(mirror?H/2:H));gl.uniform1f(u.uTime,t);gl.uniform1f(u.uMix,st.mix);gl.uniform1f(u.uSunK,st.sun);gl.uniform1f(u.uSpec,st.spec);gl.uniform1f(u.uHk,st.hk);gl.uniform1i(u.uView,st.view);gl.uniform1f(u.uClip,mirror?.003:-9);gl.uniform2f(u.uUV,1,AW/AH);gl.uniform2f(u.uRes,rw,rh);eyeU(u,t);
 bindT(p,'uLA',LM[st.A]||LM[4],0);bindT(p,'uLB',LM[st.B]||LM[4],1);bindT(p,'uVA',VT[st.A]||VT[4],2);bindT(p,'uVB',VT[st.B]||VT[4],3);bindT(p,'uSun',sunT,4);bindT(p,'uVS',vsunT,7);bindT(p,'uRefl',mirror?stoneT:FB.rt,8);bindT(p,'uPatch',patchT||stoneT,9);gl.enable(gl.DEPTH_TEST);gl.frontFace(mirror?gl.CW:gl.CCW);
 for(const m of meshes){if(mirror&&(!m.mirror||m.blend))continue;if(m.blend){gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);}if(m.two||m.blend||m.mt===22)gl.disable(gl.CULL_FACE);else gl.enable(gl.CULL_FACE);gl.uniform3fv(u.uLo,m.lo);gl.uniform3fv(u.uExt,m.ext);gl.uniform3fv(u.uCol,m.col||[-1,0,0]);gl.uniform2fv(u.uSt,m.st||[0,0]);gl.uniform4i(u.uL,m.lb??-1,m.ln||0,m.nl||m.nv,m.two);gl.uniform1i(u.uMat,m.mt);gl.uniform1i(u.uInst,m.k?(m.un===false?2:1):0);gl.uniform1i(u.uStrand,m.strand||m.nl?1:0);gl.uniform1i(u.uWho,m.who||0);gl.uniform1i(u.uIsLM,m.kind==='lm'?1:0);gl.uniform1i(u.uTwo,m.two);gl.uniform1i(u.uJoint,m.joint);gl.uniform3fv(u.uTau,m.tau);gl.bindVertexArray(m.va);let ni=m.ni;if(m.fb){const far=mirror||Math.hypot(...V.sub(cam.e,m.mid))/Math.max(.2,H/900)*cam.f/40>2.6;gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,far?m.fb:m.eb);if(far)ni=m.nm;}if(m.k)gl.drawElementsInstanced(gl.TRIANGLES,m.ni,m.it,0,m.k);else gl.drawElements(gl.TRIANGLES,ni,m.it,0);calls++;drawn+=ni/3*(m.k||1);if(m.blend){gl.disable(gl.BLEND);gl.depthMask(true);}}
 gl.frontFace(gl.CCW);gl.disable(gl.CULL_FACE);gl.bindVertexArray(evao);}
function sky(cm,tx,ty,t){gl.useProgram(pSky.p);common(pSky);gl.uniformMatrix3fv(pSky.u.uCam,false,cm);gl.uniform2f(pSky.u.uTan,tx,ty);gl.uniform1f(pSky.u.uTime,t);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);tri();calls++;}
let lt_=0;function frame(t){targets();calls=drawn=0;eyes(t,Math.min(.1,Math.max(0,t-lt_)));lt_=t;const e=cam.e,f=V.norm(V.sub(cam.a,e)),r=V.norm(V.cross(f,[0,1,0])),u=V.cross(r,f);const asp=W/H,fv=cam.f*Math.PI/180;let ty=Math.tan(fv/2);if(asp<1.25)ty*=Math.min(1.5,1.25/asp);const tx=ty*asp,n=.04,fr=60;
 const pr=new Float32Array([1/tx,0,0,0,0,1/ty,0,0,0,0,-(fr+n)/(fr-n),-1,0,0,-2*fr*n/(fr-n),0]),vw=(r,u,f,e)=>new Float32Array([r[0],u[0],-f[0],0,r[1],u[1],-f[1],0,r[2],u[2],-f[2],0,-V.dot(r,e),-V.dot(u,e),V.dot(f,e),1]);
 if(st.refl){const mir=new Float32Array([1,0,0,0,0,-1,0,0,0,0,1,0,0,0,0,1]);gl.bindFramebuffer(gl.FRAMEBUFFER,FB.rf);gl.viewport(0,0,FB.rw,FB.rh);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);scene(mul4(mul4(pr,vw(r,u,f,e)),mir),[e[0],-e[1],e[2]],true,t,FB.rw,FB.rh);const fy=v=>[v[0],-v[1],v[2]];sky(new Float32Array([...fy(r),...fy(u),...V.mul(fy(f),-1)]),tx,ty,t);gl.bindTexture(gl.TEXTURE_2D,FB.rt);gl.generateMipmap(gl.TEXTURE_2D);}
 gl.bindFramebuffer(gl.FRAMEBUFFER,FB.ms);gl.viewport(0,0,W,H);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);const bl=meshes.filter(m=>m.blend),op=meshes;scene(mul4(pr,vw(r,u,f,e)),e,false,t,W,H);sky(new Float32Array([...r,...u,...V.mul(f,-1)]),tx,ty,t);
 gl.bindFramebuffer(gl.READ_FRAMEBUFFER,FB.ms);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,FB.mf);gl.blitFramebuffer(0,0,W,H,0,0,W,H,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.disable(gl.DEPTH_TEST);
 const p=pPost;gl.useProgram(p.p);let src=FB.main,sw=W,sh=H;const pass=(dst,w,h,tx,mode,px)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,dst);gl.viewport(0,0,w,h);bindT(p,'uT',tx,0);gl.uniform1i(p.u.uMode,mode);gl.uniform2f(p.u.uPx,px[0],px[1]);tri();calls++;};
 for(const b of FB.bl){pass(b.f,b.w,b.h,src,0,[1/sw,1/sh]);src=b.t;sw=b.w;sh=b.h;}gl.enable(gl.BLEND);gl.blendFunc(gl.CONSTANT_ALPHA,gl.ONE_MINUS_CONSTANT_ALPHA);gl.blendColor(0,0,0,.55);for(let i=FB.bl.length-2;i>=0;i--){const a=FB.bl[i+1],b=FB.bl[i];pass(b.f,b.w,b.h,a.t,1,[1/a.w,1/a.h]);}gl.disable(gl.BLEND);
 bindT(p,'uB',FB.bl[0].t,1);gl.uniform1f(p.u.uExp,M.exposure);gl.uniform1f(p.u.uSeed,(t*60|0)%64*5.588);pass(null,W,H,FB.main,2,[1/W,1/H]);}
// ---------- 操作 ----------
const stopIntro=()=>{intro=null;};let intro=null;const mk=(box,items,on)=>{const bs=items.map(([k,l,tip])=>{const b=document.createElement('button');b.textContent=l;if(tip)b.title=tip;b.onclick=()=>{stopIntro();on(k,b);};b.dataset.k=k;$(box).append(b);return b;});return k=>bs.forEach(b=>{const on=b.dataset.k===String(k);b.setAttribute('aria-pressed',String(on));if(on&&b.offsetParent){const r=$(box);r.scrollTo({left:b.offsetLeft-r.offsetLeft-r.clientWidth/2+b.offsetWidth/2,behavior:'smooth'});}});};
const CAP={c:'太陽が隠れ、空の光だけになりました。光は足し算なので、別々に解いた答えを混ぜるだけで天気が変わります。',a:'午後の光が壁から壁へ跳ね返り、赤いバラと絹の色を白い石へ運びます。',s:'太陽の直射だけ。当たらない所には何も届きません。',0:'空の光を足しました。まだ一度も跳ね返っていません。',1:'1回跳ね返った光。日なたの床が、日陰の壁を照らし始めます。',2:'2回。アーチの奥まで光が届きます。',3:'4回。白い石ほど光を失わずに次へ渡します。',4:'跳ね返りが止むまで解いた光。中庭が光で満ちます。',g:'同じ明るさで、壁や花の「色」だけを抜いて解き直した光。白い石に移っていた赤みや緑が消えます。',p:'色の四角が、方程式を解いた単位（パッチ）です。この粗い答えから、表示用の細かい光を集め直しています。',l:'物の色を外し、受けている光そのものを表示しています。'};
// 選ばれている状態（跳ね返りの段 b と、しくみの表示 m）を一か所で持ち、そこから表示を組み立てる
let anim=null,token=0;const UI={b:4,m:''},need=async s=>{if(!LM[s])await lightSet(s);};
async function apply(dur=.7,cap){const tk=++token,m=UI.m,set=m==='g'?6:m==='c'?5:m==='p'?4:UI.b==='s'?0:+UI.b;st.dark=(m===''||m==='l')&&UI.b==='s'?1:0;st.sunTo=m==='c'?0:1;pb(m==='g'||m==='c'?'':m==='p'?4:UI.b);pm(m);$('#cap').textContent=CAP[cap||(m||UI.b)];if(m==='p')await patches();await need(set);if(tk!==token)return;st.view=m==='l'?1:m==='p'?2:0;if(set!==st.B||st.mix<1){if(st.B!==set){st.A=st.mix>.5?st.B:st.A;st.B=set;st.mix=0;}st.set=set;anim={t:performance.now(),d:dur*1000};}}
const seq=[['s',0],[0,1.3],[1,2.5],[2,3.6],[3,4.7],[4,5.8]];
function play(){const v=VIEWS[V0[0]];setCam({e:[-2.9,2.15,6.25],a:[.3,2.2,-1.6],f:52});tab('bounce');pv(V0[0]);UI.m='';intro={t:performance.now(),i:-1};goal={from:{e:cam.e.slice(),a:cam.a.slice(),f:cam.f},to:v,t:performance.now()+300,d:8200};}
function introStep(now){if(!intro)return;const n=intro.i+1;if(n>=seq.length){if(now-intro.t>9500){intro=null;$('#cap').textContent=CAP.a;tab('views');}return;}if((now-intro.t)/1000<seq[n][1])return;intro.i=n;UI.b=seq[n][0];if(UI.b==='s')st.hk=0;apply(.9);}
const TB=[['views','見る場所'],['bounce','光の跳ね返り'],['modes','しくみ']],tab=k=>{for(const [i] of TB){$('#'+i).hidden=i!==k;$('#t_'+i).setAttribute('aria-selected',String(i===k));}};for(const [i,l] of TB){const b=document.createElement('button');b.id='t_'+i;b.role='tab';b.textContent=l;b.onclick=()=>tab(i);$('#tabs').append(b);}tab('views');$('#hideb').onclick=()=>{const h=document.body.classList.toggle('hide');$('#hideb').textContent=h?'操作を出す':'操作を隠す';$('#hideb').setAttribute('aria-pressed',String(h));};
const V0=Object.keys(VIEWS);const pv=mk('#views',V0.map(k=>[k,k]),k=>{goal={from:{e:cam.e.slice(),a:cam.a.slice(),f:cam.f},to:VIEWS[k],t:performance.now(),d:1600};pv(k);});
const pb=mk('#bounce',[['s','直射だけ'],[0,'＋空'],[1,'1回'],[2,'2回'],[3,'4回'],[4,'収束']],k=>{UI.b=k;if(UI.m!=='l')UI.m='';apply();});
const pm=mk('#modes',[['r','光が満ちるまで','直射だけの状態から、跳ね返りを1回ずつ足していく'],['g','色移りを消す','壁や花の色を抜いて解いた光と切り替える'],['l','光だけ','物の色を外す'],['p','パッチ','解くために分けた要素と、その答えをそのまま見る'],['c','雲がかかる','太陽だけを雲で隠す。空の光だけで解いておいた答えへ移る'],['h','計測','描画の速さと光の計算の記録']],k=>{if(k==='r'){play();return;}if(k==='h'){const h=$('#hud');h.style.display=h.style.display==='block'?'none':'block';hud();return;}const on=UI.m!==k;UI.m=on?k:'';if(on&&k!=='l')UI.b=4;apply(k==='c'?1.6:.7,on?k:'a');});
const hold=()=>{if(intro){intro=null;UI.b=4;UI.m='';apply(.7,'a');tab('views');}pv('');};const ptr=new Map();let last=null,idle=performance.now();cv.addEventListener('pointerdown',e=>{cv.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.clientX,e.clientY]);goal=null;hold();last=null;idle=performance.now();});
cv.addEventListener('pointermove',e=>{if(!ptr.has(e.pointerId))return;const o=ptr.get(e.pointerId),n=[e.clientX,e.clientY];idle=performance.now();if(ptr.size===1){const s=.0052*Math.min(1,cam.f/45);if(e.shiftKey||e.buttons===2){pan(n[0]-o[0],n[1]-o[1]);}else{cam.yaw-=(n[0]-o[0])*s;cam.pit=Math.min(1.35,Math.max(pmin(),cam.pit+(n[1]-o[1])*s));}orbit();}ptr.set(e.pointerId,n);if(ptr.size===2){const [a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),c=[(a[0]+b[0])/2,(a[1]+b[1])/2];if(last){cam.d=Math.min(14,Math.max(.35,cam.d*last.d/d));pan(c[0]-last.c[0],c[1]-last.c[1]);orbit();}last={d,c};}});
const pan=(dx,dy)=>{const f=V.norm(V.sub(cam.a,cam.e)),r=V.norm(V.cross(f,[0,1,0])),u=V.cross(r,f),k=cam.d*Math.tan(cam.f*Math.PI/360)*2/cv.clientHeight;cam.a=V.add(cam.a,V.add(V.mul(r,-dx*k),V.mul(u,dy*k)));cam.a=[Math.max(-8,Math.min(8,cam.a[0])),Math.max(.1,Math.min(8,cam.a[1])),Math.max(-9,Math.min(9,cam.a[2]))];};
for(const n of['pointerup','pointercancel'])cv.addEventListener(n,e=>{ptr.delete(e.pointerId);last=null;});cv.addEventListener('contextmenu',e=>e.preventDefault());cv.addEventListener('wheel',e=>{e.preventDefault();goal=null;hold();idle=performance.now();cam.d=Math.min(14,Math.max(.35,cam.d*Math.exp(e.deltaY*.0011)));orbit();},{passive:false});
addEventListener('keydown',e=>{const k={ArrowLeft:[.06,0],ArrowRight:[-.06,0],ArrowUp:[0,.04],ArrowDown:[0,-.04]}[e.key];if(k&&e.target===document.body){goal=null;hold();cam.yaw+=k[0];cam.pit=Math.min(1.35,Math.max(pmin(),cam.pit+k[1]));orbit();}});
// ---------- 回す ----------
setCam(VIEWS[V0[0]]);orbit();pv(V0[0]);pb(4);pm('');const loadMs=Math.round(performance.now()-P0);prog(100);
const fmt=n=>n.toLocaleString('ja-JP');let ft=[],t0=0,cpu=0;
function hud(){const a=ft.slice(-60),m=a.reduce((x,y)=>x+y,0)/Math.max(1,a.length),s=M.stats||{};$('#hud').textContent=`${(1000/m).toFixed(1)} fps（${m.toFixed(1)} ms、うち JavaScript ${cpu.toFixed(2)} ms）\n${W}×${H}、${msaa}x AA\n三角形 ${fmt(Math.round(drawn))} 枚／コマ（床の映り込みを含む。物の総数 ${fmt(Math.round(tris))}）\n描画命令 ${calls} 回／実時間の光の計算 0 回\n光の表 ${(texBytes/1048576).toFixed(0)} MB・形 ${(geoBytes/1048576).toFixed(0)} MB、読み込み ${(loadMs/1000).toFixed(1)} 秒${s.elements?`\n\n── 前もって解いた計算 ──\n要素（パッチ） ${fmt(s.elements)}\nフォームファクタ ${fmt(s.nonzeros)} 個、${s.ff_sec} 秒\n反復 ${s.iterations} 回、${s.solve_sec} 秒`:''}`;}
let slow=0;function step(now){const t=(frozen??now)/1000;introStep(now);
 if(t0&&!document.hidden){const d=now-t0;slow=d>30&&d<400?slow+1:Math.max(0,slow-2);if(slow>40&&scale>.62&&!Q.has('dpr')){scale*=.82;slow=0;}}
 if(goal){let k=Math.max(0,Math.min(1,(now-goal.t)/goal.d));k=k*k*(3-2*k);const mx=(a,b)=>a.map((x,i)=>x+(b[i]-x)*k);setCam({e:mx(goal.from.e,goal.to.e),a:mx(goal.from.a,goal.to.a),f:goal.from.f+(goal.to.f-goal.from.f)*k});if(k>=1)goal=null;}
 if(anim){const k=Math.min(1,(now-anim.t)/anim.d);st.mix=k*k*(3-2*k);if(k>=1)anim=null;}st.hk+=((st.dark?0:1)-st.hk)*.12;st.sun+=(st.sunTo-st.sun)*.045;if(Math.abs(st.sun-st.sunTo)<.003)st.sun=st.sunTo;if(Math.abs(st.hk-(st.dark?0:1))<.004)st.hk=st.dark?0:1;const c0=performance.now();frame(t);cpu=cpu*.9+(performance.now()-c0)*.1;if(t0){ft.push(now-t0);if(ft.length>120)ft.shift();}t0=now;if($('#hud').style.display==='block'&&(ft.length%15===0))hud();}
window.__view={cam,st,M,meshes,setCam,orbit,patches,VIEWS,frame,lightSet,apply,UI,hud,gl,info:()=>({tris,drawn,calls,texBytes,geoBytes,loadMs,W,H}),freeze:t=>{frozen=t;},ready:true};
$('#load').style.opacity=0;setTimeout(()=>$('#load')?.remove(),900);
if(Q.has('shot')){document.body.classList.toggle('clean',!Q.has('ui'));frame(3);return;}
if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&!Q.has('still'))play();const loop=n=>{step(n);requestAnimationFrame(loop);};requestAnimationFrame(loop);
})().catch(e=>{console.error(e);const l=document.querySelector('#lt');if(l)l.textContent='読み込みに失敗しました：'+e.message;});
