// prepare.mjs [--check] — B7 の原版（固定コミット）を work/tree へ写し、ウェザリングの差し込みだけを文字列の置き換えで当てる。原版は読むだけ
import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const H=path.join(path.dirname(fileURLToPath(import.meta.url)),'..'),O=H+'/cache/w2_demoscene_clocktower',T=H+'/work/tree';
fs.rmSync(T,{recursive:true,force:true});fs.mkdirSync(T+'/dist',{recursive:true});for(const d of ['src','tools'])fs.cpSync(`${O}/${d}`,`${T}/${d}`,{recursive:true});fs.symlinkSync(O+'/node_modules',T+'/node_modules');
const ed=(f,L)=>{let s=fs.readFileSync(`${T}/${f}`,'utf8');for(const[a,b]of L){const n=s.split(a).length-1;if(n!=1)throw Error(`${f}: 差し込み先が ${n} か所: ${a.slice(0,60)}`);s=s.replace(a,()=>b)}fs.writeFileSync(`${T}/${f}`,s)};
fs.copyFileSync(H+'/src/weather.js',T+'/src/95_weather.js');for(const f of ['weather','atlas'])fs.copyFileSync(`${H}/src/${f}.glsl`,`${T}/src/shaders/${f}.glsl`);
ed('tools/build.mjs',[["POSTF:rd('shaders/post.frag.glsl')}","POSTF:rd('shaders/post.frag.glsl'),ATL:rd('shaders/atlas.glsl'),BAKEF:rd('shaders/weather.glsl')}"]]);
ed('tools/build.mjs',[["for(let k in sh)sh[k]=dev?sh[k]:strip(sh[k]);","if(!dev){sh.BAKEF=sh.BAKEF.replace(/^float on\\(.*$/m,'').replace(/if\\(on\\(\\d\\)>0\\.\\)/g,'').replace(/on\\(\\d\\)\\*/g,'').replace(/\\*on\\(\\d\\)/g,'').replace(',uY;',';');sh.GEOF=sh.GEOF.replace(',uWx;',';').replace('&&uWx>0.','')}\nfor(let k in sh)sh[k]=dev?sh[k]:strip(sh[k]);"]]);
ed('src/shaders/geo.vert.glsl',[["uniform mat4 uV;uniform float uB;","uniform mat4 uV;uniform float uB,uK,uAT,uF;uniform vec4 uH0;uniform sampler2D uTw;out vec3 vp;out vec2 vt;flat out vec3 vL;flat out mat3 vR;"],
  ["gl_Position=uV*vec4(vP,1);}","gl_Position=uV*vec4(vP,1);\n  vp=p;vt=rt(p);vL=l;vR=r;if(uK>.5){bool R=fract(-iE.z)>.3;vec4 z=texelFetch(uTw,ivec2(int(uF),int(-iE.z)),0);vec2 q=R?vt:ct(p,int(uF));q=(z.xy+z.zw*q+(q*2.-uH0.xy-uH0.zw)*2./(uH0.zw-uH0.xy))/uAT*2.-1.;   // 縁を2テクセルぶん外へ広げて焼き、余白を埋める\n    gl_Position=z.z>0.?vec4(q,0,1):vec4(9,9,9,1);}}"]]);
ed('src/shaders/geo.frag.glsl',[["in vec3 vP,vQ,vN,vn,vV;","in vec3 vp;in vec2 vt;flat in vec3 vL;flat in mat3 vR;uniform sampler2D uTw,uW0,uW1;uniform float uAT,uAD,uWx;in vec3 vP,vQ,vN,vn,vV;"],
  ["}else if(k==5){m=1.;","}else if(k==5&&g<-.5&&uWx>0.){                                                          // 時計塔の金属: 焼いた albedo+roughness / normal+metal を引く\n    bool R=fract(-g)>.3;int F=fc(vp,vn,R);vec4 z=texelFetch(uTw,ivec2(F,int(-g)),0);vec2 t=(z.xy+z.zw*(R?vt:ct(vp,F)))/uAT;float l=clamp(log2(px/uAD)-.3,0.,2.);vec4 a=textureLod(uW0,t,l),b=textureLod(uW1,t,l);\n    vec3 T,B;tb(N,vR,vp,F,R,T,B);vec2 y=b.xy*2.-1.;y=abs(y)*step(.006,abs(y))*sign(y);N=normalize(T*y.x+B*y.y+N*sqrt(max(.05,1.-dot(y,y))));c=a.rgb*a.rgb;r=a.a;m=max(0.,b.z*2.-1.);h=(ns(q*170.)+ns(q*390.)*.5)*.00022*sm(.2,.5,r);\n  }else if(k==5){m=1.;"]]);
ed('src/90_render.js',[["const pgeo=prog(COMMON+GEOV,COMMON+GEOF),pdep=prog(COMMON+GEOV,","const pgeo=prog(COMMON+ATL+GEOV,COMMON+ATL+GEOF),pbake=prog(COMMON+ATL+GEOV,COMMON+ATL+BAKEF),pdep=prog(COMMON+ATL+GEOV,"],
  ["while(o.length<inst.length)o.push([]);dd=up_(inst);","while(o.length<inst.length)o.push([]);tag(DY=inst.slice(),NW);dd=up_(inst);"],
  ["const geo=(b,M,o)=>{on(b);","const geo=(b,M,o)=>{on(b);WM&&(bindT([TW,...WM.t]),o={...o,uTw:0,uW0:1,uW1:2,uAT:AT,uAD:AD/*DEV*/,uWx:WXON/*END*/});"]]);
ed('src/99_main.js',[["plaza();fountain();tower();","plaza();fountain();let n0=inst.map(l=>l.length);tower();TI=inst.map((l,k)=>l.slice(n0[k]));NW=tag(TI,0);"],
  ["draws=up_(inst);setT(t);settle();draws=up_(inst);","draws=up_(inst);setT(t);wear();settle();draws=up_(inst);"],
  ["window.app={SEM,","window.app={/*DEV*/wear,AT:()=>[AT,WM,g],on:v=>WXON=v,seed:reseed,redo:()=>ac=0,/*END*/SEM,"]]);
console.log('work/tree を用意しました');
