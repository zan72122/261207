'use strict';
/* ============ 数学 ============ */
const PI=Math.PI,TAU=PI*2,sin=Math.sin,cos=Math.cos,abs=Math.abs,min=Math.min,max=Math.max,exp=Math.exp,hypot=Math.hypot,atan2=Math.atan2,sqrt=Math.sqrt,floor=Math.floor;
const clamp=(x,a,b)=>x<a?a:x>b?b:x, lerp=(a,b,t)=>a+(b-a)*t, sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a);
const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s],
 dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>hypot(a[0],a[1],a[2]),norm=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l]},
 cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],mix3=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
const angd=a=>{a=(a+PI)%TAU;if(a<0)a+=TAU;return a-PI};
const I4=()=>[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
function mm(a,b){const o=new Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o}
const mp=(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]];
const md=(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2],m[1]*p[0]+m[5]*p[1]+m[9]*p[2],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]];
const mdT=(m,p)=>[m[0]*p[0]+m[1]*p[1]+m[2]*p[2],m[4]*p[0]+m[5]*p[1]+m[6]*p[2],m[8]*p[0]+m[9]*p[1]+m[10]*p[2]]; // 逆回転
const T4=(x,y,z)=>[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1],S4=(x,y,z)=>[x,0,0,0,0,y,0,0,0,0,z,0,0,0,0,1];
const RX=a=>[1,0,0,0,0,cos(a),sin(a),0,0,-sin(a),cos(a),0,0,0,0,1],RY=a=>[cos(a),0,-sin(a),0,0,1,0,0,sin(a),0,cos(a),0,0,0,0,1],RZ=a=>[cos(a),sin(a),0,0,-sin(a),cos(a),0,0,0,0,1,0,0,0,0,1];
function frame(p,z,u){z=norm(z);let x=cross(u,z);if(len(x)<1e-4)x=[1,0,0];x=norm(x);const y=cross(z,x);return[x[0],x[1],x[2],0,y[0],y[1],y[2],0,z[0],z[1],z[2],0,p[0],p[1],p[2],1]}
function rinv(m){const t=[m[12],m[13],m[14]],q=mdT(m,t);return[m[0],m[4],m[8],0,m[1],m[5],m[9],0,m[2],m[6],m[10],0,-q[0],-q[1],-q[2],1]}
function persp(f,a,n,r){const t=1/Math.tan(f/2);return[t/a,0,0,0,0,t,0,0,0,0,(r+n)/(n-r),-1,0,0,2*r*n/(n-r),0]}
function ortho(s,n,f){return[1/s,0,0,0,0,1/s,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1]}
function look(e,c,u){const z=norm(sub(e,c)),x=norm(cross(u,z)),y=cross(z,x);return[x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,e),-dot(y,e),-dot(z,e),1]}
/* ばね */
class Sp{constructor(x=0,w=10,z=1){this.x=x;this.v=0;this.t=x;this.w=w;this.z=z}
 u(dt){this.v+=(this.w*this.w*(this.t-this.x)-2*this.z*this.w*this.v)*dt;this.x+=this.v*dt;return this.x}}
/* ============ GL ============ */
const cv=document.getElementById('c');
const gl=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});
cv.addEventListener('webglcontextlost',e=>e.preventDefault());cv.addEventListener('webglcontextrestored',()=>location.reload());
function prog(vs,fs){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const h=gl.createShader(t);
 gl.shaderSource(h,'#version 300 es\nprecision highp float;precision highp int;precision highp sampler2DShadow;\n'+s);gl.compileShader(h);
 if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(h),s.split('\n').map((l,i)=>(i+3)+':'+l).join('\n'));gl.attachShader(p,h)}
 gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))console.error(gl.getProgramInfoLog(p));
 const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const nm=gl.getActiveUniform(p,i).name.replace('[0]','');u[nm]=gl.getUniformLocation(p,nm)}return{p,u}}
function vao(attrs,idx){const a=gl.createVertexArray();gl.bindVertexArray(a);attrs.forEach(([data,size,loc,type])=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
 gl.enableVertexAttribArray(loc);if(type)gl.vertexAttribIPointer(loc,size,gl.UNSIGNED_BYTE,0,0);else gl.vertexAttribPointer(loc,size,gl.FLOAT,false,0,0)});
 const b=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,idx,gl.STATIC_DRAW);gl.bindVertexArray(null);return{a,n:idx.length}}
/* ============ 共通シェーダ ============ */
const SUN=norm([-.5,.95,.62]);
const COMMON=`
uniform mat4 uVP,uLP;uniform vec3 uEye;uniform float uT;uniform sampler2DShadow uSh;
const vec3 SUN=vec3(${SUN.map(v=>v.toFixed(4)).join(',')});
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.5+vn(p*2.03+7.)*.25+vn(p*4.1+3.)*.125+vn(p*8.2)*.06;}
float shadow(vec3 w,vec3 n,float rad){vec4 q=uLP*vec4(w+n*.03,1.);vec3 s=q.xyz*.5+.5;if(s.x<0.||s.x>1.||s.y<0.||s.y>1.||s.z>1.)return 1.;s.z-=.0012;float a=0.;
 for(int i=0;i<8;i++){float t=float(i)*2.4+.6,r=sqrt((float(i)+.5)/8.)*rad;a+=texture(uSh,vec3(s.xy+vec2(cos(t),sin(t))*r,s.z));}return a/8.;}
float cookie(vec3 w){vec3 r=normalize(cross(vec3(0,1,0),SUN)),u=cross(SUN,r);vec2 q=vec2(dot(w,r),dot(w,u))-vec2(-.1,.1);
 vec2 g=abs(q)-vec2(2.35,1.55);float f=1.-smoothstep(-.25,.3,max(g.x,g.y));f*=smoothstep(.0,.14,abs(q.x+.8)-.02)*smoothstep(.0,.14,abs(q.x-.8)-.02)*smoothstep(0.,.14,abs(q.y+.05)-.02);
 float l=fbm(q*2.1+vec2(sin(uT*.35)*.22,cos(uT*.27)*.16));f*=mix(1.,smoothstep(.34,.52,l),.35*smoothstep(-.6,1.8,q.x+q.y*.6));return f;}
vec3 amb(vec3 n){return mix(vec3(.50,.36,.31),vec3(.56,.55,.66),n.y*.5+.5)+vec3(.13,.09,.05)*max(0.,n.z);}
const vec3 SC=vec3(1.35,1.06,.74);
vec3 tone(vec3 c){c=max(c,0.);c=c*(1.+c*.10)/(1.+c*.38);return pow(c,vec3(1./2.2));}
`;
