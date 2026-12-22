/* ============ 考えの絵：小さな絵を1枚のテクスチャに描いておき、板として動かす ============
 毎フレームの描き直し・転送はしない（iPad で軽い）。ぼんやり加減はミップの段で出す */
const AT=1024,CELL={cloud:[0,0,512,392],box:[512,0,256,224],pouf:[768,0,256,192],fe:[512,224,184,272],cat:[696,224,328,272],paw:[0,392,176,240],puff:[176,392,128,128],shade:[304,392,208,96],pup:[176,520,96,96],glow:[304,488,144,144],paper:[0,640,300,244],fish:[300,640,300,244],fly:[600,640,300,244],tulip:[304,884,170,140],swish:[480,888,360,132]};
const atlas=(()=>{const c=document.createElement('canvas');c.width=c.height=AT;const x=c.getContext('2d');
 const at=(n,f)=>{const[a,b,w,h]=CELL[n];x.save();x.beginPath();x.rect(a,b,w,h);x.clip();x.translate(a+w/2,b+h/2);x.lineJoin=x.lineCap='round';f(w,h);x.restore()};
 const el=(X,Y,a,b,r=0)=>{x.beginPath();x.ellipse(X,Y,a,b,r,0,7)},rr=(X,Y,w,h,r)=>{x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+w,Y,X+w,Y+h,r);x.arcTo(X+w,Y+h,X,Y+h,r);x.arcTo(X,Y+h,X,Y,r);x.arcTo(X,Y,X+w,Y,r);x.closePath()};
 const rg=(X,Y,r,...s)=>{const g=x.createRadialGradient(X,Y,0,X,Y,r);s.forEach(([t,q])=>g.addColorStop(t,q));return g},lg=(y0,y1,...s)=>{const g=x.createLinearGradient(0,y0,0,y1);s.forEach(([t,q])=>g.addColorStop(t,q));return g};
 const fs=(f,s,w)=>{x.fillStyle=f;x.fill();if(s){x.strokeStyle=s;x.lineWidth=w;x.stroke()}};
 // 雲：もこもこの白。ふちだけ うすいラベンダー
 at('cloud',()=>{const B=[[-150,18,72],[-92,-62,78],[0,-92,86],[96,-60,80],[156,14,72],[108,74,72],[14,96,78],[-86,78,74]];const blob=(k,dy=0)=>{x.beginPath();for(const[a,b,r]of B){x.moveTo(a+r+k,b+dy);x.arc(a,b+dy,r+k,0,7)}x.rect(-150,-70+dy,300,150)};
  x.save();x.shadowColor='rgba(120,90,140,.40)';x.shadowBlur=14;x.shadowOffsetY=5;blob(0);x.fillStyle='#cdbfe6';x.fill();x.restore();blob(-1);x.fillStyle='#d9cdee';x.fill();blob(-7,-3);x.fillStyle=lg(-170,170,[0,'#ffffff'],[.62,'#fffdfb'],[1,'#f4eefb']);x.fill()});
 at('puff',()=>{x.shadowColor='rgba(120,90,140,.4)';x.shadowBlur=6;x.shadowOffsetY=2;el(0,0,48,46);x.fillStyle='#d5c8ec';x.fill();x.shadowColor='transparent';el(0,-3,43,40);x.fillStyle='#fff';x.fill()});
 at('shade',()=>{x.scale(1,.42);el(0,0,96,96);x.fillStyle=rg(0,0,96,[0,'rgba(150,120,160,.42)'],[.6,'rgba(150,120,160,.26)'],[1,'rgba(150,120,160,0)']);x.fill()});
 at('glow',()=>{el(0,0,72,72);x.fillStyle=rg(0,0,70,[0,'rgba(255,226,140,.95)'],[.4,'rgba(255,214,120,.5)'],[1,'rgba(255,210,120,0)']);x.fill()});
 // 箱（肉球つき・ほんものと同じ）
 at('box',()=>{const ln='#a9794c';x.beginPath();x.moveTo(-88,-44);x.lineTo(-72,-92);x.lineTo(80,-92);x.lineTo(90,-44);x.closePath();fs('#d9b283',ln,5);x.beginPath();x.moveTo(-78,-46);x.lineTo(-70,-74);x.lineTo(74,-74);x.lineTo(80,-46);x.closePath();fs('#a97f57');
  rr(-92,-48,184,146,8);fs(lg(-48,98,[0,'#f0cd9c'],[1,'#dcb07c']),ln,6);x.beginPath();x.moveTo(-94,-48);x.lineTo(94,-48);x.lineTo(104,-12);x.lineTo(-104,-12);x.closePath();fs('#f8dcb2',ln,5);
  x.fillStyle='#f2807f';for(const[a,b,r,q]of[[0,54,27,22],[-34,24,11,14],[-12,12,11,15],[12,12,11,15],[34,24,11,14]]){el(a,b,r,q);x.fill()}});
 at('pouf',()=>{rr(-108,-66,216,136,58);fs(lg(-66,70,[0,'#ffc3c9'],[.55,'#f79fab'],[1,'#e58696']),'#c76f80',6);x.strokeStyle='#fff6ee';x.lineWidth=9;x.beginPath();x.moveTo(-107,4);x.quadraticCurveTo(0,22,107,4);x.stroke();x.fillStyle='#fff3ec';for(let i=0;i<9;i++){el(-80+i*20,-30+((i*7)%3)*9,4.5,4.5);x.fill()}el(0,-60,12,5);x.fill()});
 // 羽根（ピンク・水色・黄・むらさき・みどり ＋ 白いぽんぽんと鈴）
 at('fe',()=>{const f=(a,l,w,c,d)=>{x.save();x.translate(0,-58);x.rotate(a);x.beginPath();x.moveTo(0,0);x.bezierCurveTo(w,l*.25,w*1.05,l*.75,0,l);x.bezierCurveTo(-w*1.05,l*.75,-w,l*.25,0,0);fs(c,d,4);x.strokeStyle='rgba(255,255,255,.85)';x.lineWidth=3;x.beginPath();x.moveTo(0,8);x.lineTo(0,l*.86);x.stroke();x.restore()};
  f(.50,150,30,'#ff86ae','#d95f8b');f(-.46,150,30,'#57cbdc','#3199ad');f(.24,166,28,'#c39af0','#9068c4');f(-.22,166,28,'#8fdf94','#5bb163');f(.01,178,30,'#ffd05c','#dba02c');
  el(0,-62,27,24);fs('#fffaf5','#d8c4b8',4);el(0,-94,17,17);fs('#ffcf4d','#c98f22',4);el(-5,-99,5,4);x.fillStyle='#fff6d0';x.fill();x.fillStyle='#8d6416';el(2,-88,3.4,3.4);x.fill()});
 // ちいさな こねこ（正面・構えたところ）
 at('cat',()=>{const o='#f0a75c',d='#c9702f',ln='#a95c27';x.lineWidth=5;
  x.strokeStyle=ln;x.lineWidth=36;x.beginPath();x.moveTo(62,16);x.bezierCurveTo(112,-10,104,-58,122,-100);x.stroke();x.strokeStyle=o;x.lineWidth=27;x.stroke();x.strokeStyle='#fff7ee';x.beginPath();x.moveTo(118,-88);x.lineTo(122,-100);x.stroke();x.strokeStyle=d;x.lineWidth=9;for(const[a,b,e,f]of[[93,-24,117,-14],[96,-52,121,-46]]){x.beginPath();x.moveTo(a,b);x.lineTo(e,f);x.stroke()}
  el(22,30,86,74);fs(lg(-44,104,[0,'#f3b06a'],[1,'#e2914a']),ln,5);x.strokeStyle=d;x.lineWidth=10;for(const[a,b,q]of[[78,-14,.9],[92,14,.6],[96,44,.3]]){x.beginPath();x.moveTo(a,b);x.lineTo(a-26,b-10*q);x.stroke()}
  for(const s of[-1,1]){el(-14+s*40,104,25,17);fs('#fffaf4',ln,5)}
  for(const s of[-1,1]){x.beginPath();x.moveTo(-14+s*78,-20);x.quadraticCurveTo(-14+s*88,-88,-14+s*66,-108);x.quadraticCurveTo(-14+s*38,-98,-14+s*20,-70);x.closePath();fs(o,ln,5);x.beginPath();x.moveTo(-14+s*67,-46);x.quadraticCurveTo(-14+s*74,-76,-14+s*62,-90);x.quadraticCurveTo(-14+s*46,-82,-14+s*36,-66);x.closePath();fs('#ffb9b4')}
  el(-14,14,96,82);fs(lg(-68,96,[0,'#f6b670'],[1,'#eda057']),ln,5);
  x.strokeStyle=d;x.lineWidth=11;for(const[a,b,e,f]of[[-14,-62,-14,-34],[-42,-56,-36,-34],[14,-56,8,-34],[-104,8,-86,12],[-102,30,-86,30],[76,8,58,12],[74,30,58,30]]){x.beginPath();x.moveTo(a,b);x.lineTo(e,f);x.stroke()}
  el(-14,56,46,34);fs('#fffaf3');for(const s of[-1,1]){el(-14+s*42,14,29,31);fs('#ffffff',ln,4);el(-14+s*42,15,25,27);fs(lg(-12,42,[0,'#2d9aa6'],[1,'#7fe0dd']))}
  el(-14,43,9,6.5);fs('#f2747f');x.strokeStyle='#8a4a2c';x.lineWidth=4;x.beginPath();x.moveTo(-14,50);x.quadraticCurveTo(-16,62,-32,60);x.moveTo(-14,50);x.quadraticCurveTo(-12,62,4,60);x.stroke()});
 at('pup',()=>{el(0,0,33,37);fs('#17202c');el(-11,-13,12,12);fs('#fff');el(11,12,6,6);fs('rgba(255,255,255,.75)')});
 // 前足（上から ぺたん）
 at('paw',()=>{x.lineWidth=6;x.beginPath();x.moveTo(-38,-130);x.lineTo(-42,40);x.lineTo(42,40);x.lineTo(38,-130);x.closePath();fs('#f2ad66','#a95c27',6);x.strokeStyle='#c9702f';x.lineWidth=13;for(const y of[-86,-48,-10]){x.beginPath();x.moveTo(-34,y);x.quadraticCurveTo(0,y+14,34,y);x.stroke()}el(0,56,56,44);fs('#fffaf4','#a95c27',6);x.strokeStyle='#c8a08a';x.lineWidth=5;for(const a of[-18,18]){x.beginPath();x.moveTo(a,70);x.lineTo(a*1.1,92);x.stroke()}});
 // ぴゅーん（左から右への弧。先が太く、矢じりつき）
 at('swish',()=>{const B=t=>[lerp(lerp(-160,50,t),lerp(50,122,t),t),lerp(lerp(48,-104,t),lerp(-104,4,t),t)],L=[],R_=[];for(let i=0;i<=20;i++){const t=i/20,a=B(t),b=B(t+.01),dx=b[0]-a[0],dy=b[1]-a[1],l=hypot(dx,dy),w=3+12*t;L.push([a[0]-dy/l*w,a[1]+dx/l*w]);R_.unshift([a[0]+dy/l*w,a[1]-dx/l*w])}
  const e=B(1),b=B(.97),l=hypot(e[0]-b[0],e[1]-b[1]),c=[(e[0]-b[0])/l,(e[1]-b[1])/l],h=[[e[0]+c[1]*36,e[1]-c[0]*36],[e[0]+c[0]*54,e[1]+c[1]*54],[e[0]-c[1]*36,e[1]+c[0]*36]];x.beginPath();[...L,h[2],h[1],h[0],...R_].forEach((q,i)=>i?x.lineTo(...q):x.moveTo(...q));x.closePath();fs('#ffbf47','#e58f2a',7)});
 // 額の絵：はじめの3枚と、手口を描く紙
 const paper=(a,b,g)=>{rr(-140,-112,280,224,6);x.save();x.clip();x.fillStyle=lg(-112,112,[0,a],[.62,b],[.63,g],[1,g]);x.fillRect(-150,-122,300,244);x.restore()};
 at('paper',()=>paper('#fdf3ff','#fff7f2','#ffe3d2'));
 at('fish',()=>{paper('#d3ecf6','#d3ecf6','#c4e4f1');x.beginPath();x.moveTo(44,0);x.quadraticCurveTo(80,-50,104,-46);x.quadraticCurveTo(88,0,104,46);x.quadraticCurveTo(80,50,44,0);fs('#f79a68');el(-14,0,72,44);fs('#ffa873');x.strokeStyle='#f0835a';x.lineWidth=5;x.beginPath();x.arc(-26,0,30,-1,1);x.stroke();el(-52,-9,7.5,7.5);fs('#33283a');x.strokeStyle='#fff';x.lineWidth=5;for(const[a,b,r]of[[-104,-44,9],[-92,-70,6]]){el(a,b,r,r);x.stroke()}});
 at('fly',()=>{paper('#fff6d3','#fff6d3','#dff0c4');x.save();x.rotate(-.12);for(const s of[-1,1]){el(s*42,-26,40,32,s*-.5);fs('#ffc164','#ef9f45',5);el(s*32,26,27,24,s*.5);fs('#ffb0b8','#ea8b97',5);el(s*46,-28,13,11);fs('#fff3c8')}rr(-6,-42,12,84,6);fs('#8a6248');x.strokeStyle='#8a6248';x.lineWidth=4;for(const s of[-1,1]){x.beginPath();x.moveTo(0,-40);x.quadraticCurveTo(s*8,-64,s*22,-68);x.stroke()}x.restore()});
 at('tulip',()=>{const sc=170/300;x.scale(sc,sc);paper('#ffe6ea','#ffe6ea','#cfeac2');for(const[a,c,h]of[[-62,'#ff9aa8',0],[0,'#ffd06a',-16],[62,'#c7a2f0',2]]){x.strokeStyle='#7fbf7a';x.lineWidth=8;x.beginPath();x.moveTo(a,86);x.lineTo(a,h);x.stroke();el(a+14,56,8,20,.6);fs('#8fd089');x.beginPath();x.moveTo(a-26,h-34);x.lineTo(a-12,h-18);x.lineTo(a,h-38);x.lineTo(a+12,h-18);x.lineTo(a+26,h-34);x.quadraticCurveTo(a+30,h+14,a,h+16);x.quadraticCurveTo(a-30,h+14,a-26,h-34);fs(c)}});
 const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.generateMipmap(gl.TEXTURE_2D);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t})();
const pPic=prog(`layout(location=0)in vec3 aP;layout(location=1)in vec2 aU;layout(location=2)in vec4 aK;layout(location=3)in vec2 aL;uniform mat4 uVP;out vec2 vU,vL;out vec4 vK;void main(){vU=aU;vK=aK;vL=aL;gl_Position=uVP*vec4(aP,1.);}`,
`in vec2 vU,vL;in vec4 vK;uniform sampler2D uTex;uniform float uBox,uDim;out vec4 o;
void main(){vec4 c=texture(uTex,vU,vK.y);float l=dot(c.rgb/max(c.a,.01),vec3(.3,.55,.15));vec3 g=c.a*mix(vec3(.44,.36,.64),vec3(.95,.93,.99),smoothstep(.42,.72,l));c.rgb=mix(g,c.rgb,vK.z);c.rgb+=c.a*vK.w*vec3(.35,.24,-.05)*(1.1-c.rgb);
 vec2 q=abs(vL);float m=mix(length(q),max(q.x,q.y),uBox);c*=vK.x*(1.-smoothstep(.93,1.,m));c.rgb*=uDim;if(c.a<.004)discard;o=c;}`);
/* 板をためて一度に描く。B={o:原点, r:右, u:上, f:手前へ} の面に、幅±1 の座標で置く */
const PIC=(()=>{const N=220*6*11,a=gl.createVertexArray(),b=gl.createBuffer();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,N*4,gl.DYNAMIC_DRAW);let o=0;[3,2,4,2].forEach((n,i)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,gl.FLOAT,false,44,o);o+=n*4});gl.bindVertexArray(null);
 const d=new Float32Array(N);const P={n:0,B:null,A:1,bl:0,sat:1,gl:0,clip:null,
  put(name,x,y,w,o={}){if(P.n+66>N)return;const c=CELL[name],h=w*c[3]/c[2]*(o.sy||1),q=o.r||0,cs=cos(q),sn=sin(q),fx=o.fx?-1:1,ax=o.ax||0,ay=o.ay||0,B=P.B,C=P.clip;const v=(u,t)=>{const lx=(u-.5+ax)*w*fx,ly=(.5-t+ay)*h,X=x+lx*cs-ly*sn,Y=y+lx*sn+ly*cs;d.set([B.o[0]+B.r[0]*X+B.u[0]*Y,B.o[1]+B.r[1]*X+B.u[1]*Y,B.o[2]+B.r[2]*X+B.u[2]*Y,(c[0]+1+u*(c[2]-2))/AT,(c[1]+1+t*(c[3]-2))/AT,P.A*(o.a??1),P.bl,P.sat,P.gl,C?X/C[0]:0,C?Y/C[1]:0],P.n);P.n+=11};v(0,0);v(0,1);v(1,0);v(1,0);v(0,1);v(1,1)},
  flush(VP,box,dim=1){if(!P.n)return;gl.useProgram(pPic.p);gl.uniformMatrix4fv(pPic.u.uVP,false,VP);gl.uniform1f(pPic.u.uBox,box);gl.uniform1f(pPic.u.uDim,dim);gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,atlas);gl.uniform1i(pPic.u.uTex,2);gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferSubData(gl.ARRAY_BUFFER,0,d,0,P.n);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.drawArrays(gl.TRIANGLES,0,P.n/11);gl.depthMask(true);gl.disable(gl.BLEND);gl.activeTexture(gl.TEXTURE0);gl.bindVertexArray(null);P.n=0}};return P})();
/* ---- 手口の絵（雲の中・額の中で共用）。k:種類 o:箱0/丸いす1 s:左-1/右+1/上0 t:秒 ---- */
const ease=u=>{u=clamp(u,0,1);return u*u*(3-2*u)};
function scene(k,o,s,t){const p=PIC.put;
 if(k==='hide'){const T=1.9,u=t%T,bx=-s*.30,ou=ease((u-.42)/.20)*(1-ease((u-1.52)/.26)),wob=u<.42?.035*sin(u*34)*ease(u/.1):0;
  p('shade',bx,-.44,1.35);const up=s===0,ex=up?0:s*.96*ou,ey=up?-.12+.60*ou:-.12+.20*sin(PI*clamp(ou,0,1)),sw=ou>.98?.16*sin((u-.6)*13):s*-.35*(ou>0&&ou<1?1:0);
  if(!up)p('shade',bx+ex,-.44,.5,{a:ou});p('fe',bx+ex,ey,.60,{r:sw,a:ou>.02?1:0});p(o?'pouf':'box',bx,-.08+abs(wob)*.5,o?1.22:1.16,{r:wob})}
 else if(k==='dodge'){ // 子猫の前から、羽根が ぴゅーんと s の側へ。行き先の側をあけて置き、矢印は残す（止まって見ても向きが分かる）
  const T=2.4,u=t%T,go_=ease((u-.45)/.26),out=1-ease((u-2.1)/.2),ap=ease(u/.14)*out,x=lerp(-s*.10,s*.70,go_),y=-.26+.50*sin(PI*go_),cx=-s*.40,w=u<.45?sin(u*34)*.014:0;
  p('shade',cx,-.50,1.0);p('shade',s*.66,-.50,.5,{a:go_*out});p('cat',cx+w,.0,.98,{fx:s>0?1:0,r:w*1.2-s*.05*go_});const hx=cx+w+(s>0?1:-1)*.042+s*.004*go_;for(const e of[-1,1])p('pup',hx+e*.125+s*.030*(.3+.7*go_),-.046+.02*sin(PI*go_),.108);
  if(go_>0)p('swish',-s*.20,.32,1.0*max(.06,go_),{ax:.5,fx:s<0?1:0,a:out});
  p('fe',x,y,.52,{a:ap,r:go_>0&&go_<1?-s*.7:go_>0?.18*sin(u*12):.10*sin(u*14)})}
 else{const f=2.1,a=.46,sx=q=>a*sin(q*TAU*f*.5+.3),x=sx(t),T=2.4,u=t%T,dn=ease((u-1.75)/.10)*(1-ease((u-2.1)/.25)),e=s||-1;p('shade',0,-.46,1.3);
  for(let i=5;i>0;i--){const q=sx(t-i*.045);p('fe',q,-.16+.10*abs(q)/a,.56,{a:.30-i*.045,r:-q*.7})}p('fe',x,-.16+.10*abs(x)/a,.64,{r:-x*.8});
  p('paw',e*.56,.38-.30*dn+.03*sin(t*5)*(1-dn),.44,{r:-e*.16})}}
