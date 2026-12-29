/* three.js (c) 2010-2024 three.js authors, MIT License. Title outlines: Mochiy Pop One, SIL OFL 1.1. */
(()=>{var Zd=0,jh=1,Jd=2;var rf=1,Yl=2,Ci=3,Ki=0,mn=1,Ri=2,Yi=0,qs=1,Qh=2,tu=3,eu=4,Kd=5,gs=100,$d=101,jd=102,Qd=103,tp=104,ep=200,np=201,ip=202,sp=203,wc=204,Ec=205,rp=206,op=207,ap=208,cp=209,lp=210,hp=211,up=212,fp=213,dp=214,Tc=0,Ac=1,Cc=2,Ks=3,Rc=4,Pc=5,Ic=6,Lc=7,Zl=0,pp=1,mp=2,Zi=0,gp=1,xp=2,_p=3,vp=4,yp=5,Mp=6,Jl=7;var of=300,$s=301,js=302,Uc=303,Dc=304,ga=306,Nc=1e3,vs=1001,Fc=1002,Rn=1003,bp=1004;var no=1005;var jn=1006,Ga=1007;var ys=1008;var Ii=1009,af=1010,cf=1011,Dr=1012,Kl=1013,Ms=1014,hi=1015,Vr=1016,$l=1017,jl=1018,Qs=1020,lf=35902,hf=1021,uf=1022,Qn=1023,ff=1024,df=1025,Ys=1026,tr=1027,Ql=1028,th=1029,pf=1030,eh=1031;var nh=1033,Ro=33776,Po=33777,Io=33778,Lo=33779,Oc=35840,zc=35841,Bc=35842,kc=35843,Vc=36196,Hc=37492,Gc=37496,Wc=37808,Xc=37809,qc=37810,Yc=37811,Zc=37812,Jc=37813,Kc=37814,$c=37815,jc=37816,Qc=37817,tl=37818,el=37819,nl=37820,il=37821,Uo=36492,sl=36494,rl=36495,mf=36283,ol=36284,al=36285,cl=36286;var No=2300,ll=2301,Wa=2302,nu=2400,iu=2401,su=2402;var Sp=3200,wp=3201;var ih=0,Ep=1,qi="",ci="srgb",es="srgb-linear",sh="display-p3",xa="display-p3-linear",Fo="linear",De="srgb",Oo="rec709",zo="p3";var Rs=7680;var ru=519,Tp=512,Ap=513,Cp=514,gf=515,Rp=516,Pp=517,Ip=518,Lp=519,ou=35044,xf=35048;var au="300 es",Pi=2e3,Bo=2001,$i=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;let n=this._listeners;return n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;let s=this._listeners[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){if(this._listeners===void 0)return;let n=this._listeners[t.type];if(n!==void 0){t.target=this;let s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,t);t.target=null}}},dn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var Xa=Math.PI/180,hl=180/Math.PI;function cr(){let i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(dn[i&255]+dn[i>>8&255]+dn[i>>16&255]+dn[i>>24&255]+"-"+dn[t&255]+dn[t>>8&255]+"-"+dn[t>>16&15|64]+dn[t>>24&255]+"-"+dn[e&63|128]+dn[e>>8&255]+"-"+dn[e>>16&255]+dn[e>>24&255]+dn[n&255]+dn[n>>8&255]+dn[n>>16&255]+dn[n>>24&255]).toLowerCase()}function rn(i,t,e){return Math.max(t,Math.min(e,i))}function Up(i,t){return(i%t+t)%t}function qa(i,t,e){return(1-e)*i+e*t}function br(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function Cn(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}var st=class i{constructor(t=0,e=0){i.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(rn(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*n-o*s+t.x,this.y=r*s+o*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},se=class i{constructor(t,e,n,s,r,o,a,c,l){i.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,c,l)}set(t,e,n,s,r,o,a,c,l){let u=this.elements;return u[0]=t,u[1]=s,u[2]=a,u[3]=e,u[4]=r,u[5]=c,u[6]=n,u[7]=o,u[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[3],c=n[6],l=n[1],u=n[4],h=n[7],f=n[2],d=n[5],p=n[8],x=s[0],g=s[3],m=s[6],b=s[1],v=s[4],y=s[7],R=s[2],C=s[5],T=s[8];return r[0]=o*x+a*b+c*R,r[3]=o*g+a*v+c*C,r[6]=o*m+a*y+c*T,r[1]=l*x+u*b+h*R,r[4]=l*g+u*v+h*C,r[7]=l*m+u*y+h*T,r[2]=f*x+d*b+p*R,r[5]=f*g+d*v+p*C,r[8]=f*m+d*y+p*T,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],u=t[8];return e*o*u-e*a*l-n*r*u+n*a*c+s*r*l-s*o*c}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],u=t[8],h=u*o-a*l,f=a*c-u*r,d=l*r-o*c,p=e*h+n*f+s*d;if(p===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/p;return t[0]=h*x,t[1]=(s*l-u*n)*x,t[2]=(a*n-s*o)*x,t[3]=f*x,t[4]=(u*e-s*c)*x,t[5]=(s*r-a*e)*x,t[6]=d*x,t[7]=(n*c-l*e)*x,t[8]=(o*e-n*r)*x,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,o,a){let c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*o+l*a)+o+t,-s*l,s*c,-s*(-l*o+c*a)+a+e,0,0,1),this}scale(t,e){return this.premultiply(Ya.makeScale(t,e)),this}rotate(t){return this.premultiply(Ya.makeRotation(-t)),this}translate(t,e){return this.premultiply(Ya.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},Ya=new se;function _f(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function ko(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Dp(){let i=ko("canvas");return i.style.display="block",i}var cu={};function Do(i){i in cu||(cu[i]=!0,console.warn(i))}function Np(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}function Fp(i){let t=i.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function Op(i){let t=i.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}var lu=new se().set(.8224621,.177538,0,.0331941,.9668058,0,.0170827,.0723974,.9105199),hu=new se().set(1.2249401,-.2249404,0,-.0420569,1.0420571,0,-.0196376,-.0786361,1.0982735),Sr={[es]:{transfer:Fo,primaries:Oo,luminanceCoefficients:[.2126,.7152,.0722],toReference:i=>i,fromReference:i=>i},[ci]:{transfer:De,primaries:Oo,luminanceCoefficients:[.2126,.7152,.0722],toReference:i=>i.convertSRGBToLinear(),fromReference:i=>i.convertLinearToSRGB()},[xa]:{transfer:Fo,primaries:zo,luminanceCoefficients:[.2289,.6917,.0793],toReference:i=>i.applyMatrix3(hu),fromReference:i=>i.applyMatrix3(lu)},[sh]:{transfer:De,primaries:zo,luminanceCoefficients:[.2289,.6917,.0793],toReference:i=>i.convertSRGBToLinear().applyMatrix3(hu),fromReference:i=>i.applyMatrix3(lu).convertLinearToSRGB()}},zp=new Set([es,xa]),Te={enabled:!0,_workingColorSpace:es,get workingColorSpace(){return this._workingColorSpace},set workingColorSpace(i){if(!zp.has(i))throw new Error(`Unsupported working color space, "${i}".`);this._workingColorSpace=i},convert:function(i,t,e){if(this.enabled===!1||t===e||!t||!e)return i;let n=Sr[t].toReference,s=Sr[e].fromReference;return s(n(i))},fromWorkingColorSpace:function(i,t){return this.convert(i,this._workingColorSpace,t)},toWorkingColorSpace:function(i,t){return this.convert(i,t,this._workingColorSpace)},getPrimaries:function(i){return Sr[i].primaries},getTransfer:function(i){return i===qi?Fo:Sr[i].transfer},getLuminanceCoefficients:function(i,t=this._workingColorSpace){return i.fromArray(Sr[t].luminanceCoefficients)}};function Zs(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Za(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var Ps,ul=class{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{Ps===void 0&&(Ps=ko("canvas")),Ps.width=t.width,Ps.height=t.height;let n=Ps.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),e=Ps}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=ko("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=Zs(r[o]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(Zs(e[n]/255)*255):e[n]=Zs(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},Bp=0,Vo=class{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Bp++}),this.uuid=cr(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(Ja(s[o].image)):r.push(Ja(s[o]))}else r=Ja(s);n.url=r}return e||(t.images[this.uuid]=n),n}};function Ja(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?ul.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var kp=0,Nn=class i extends $i{constructor(t=i.DEFAULT_IMAGE,e=i.DEFAULT_MAPPING,n=vs,s=vs,r=jn,o=ys,a=Qn,c=Ii,l=i.DEFAULT_ANISOTROPY,u=qi){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:kp++}),this.uuid=cr(),this.name="",this.source=new Vo(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=c,this.offset=new st(0,0),this.repeat=new st(1,1),this.center=new st(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new se,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==of)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Nc:t.x=t.x-Math.floor(t.x);break;case vs:t.x=t.x<0?0:1;break;case Fc:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Nc:t.y=t.y-Math.floor(t.y);break;case vs:t.y=t.y<0?0:1;break;case Fc:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};Nn.DEFAULT_IMAGE=null;Nn.DEFAULT_MAPPING=of;Nn.DEFAULT_ANISOTROPY=1;var Be=class i{constructor(t=0,e=0,n=0,s=1){i.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*e+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*e+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*e+o[7]*n+o[11]*s+o[15]*r,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r,c=t.elements,l=c[0],u=c[4],h=c[8],f=c[1],d=c[5],p=c[9],x=c[2],g=c[6],m=c[10];if(Math.abs(u-f)<.01&&Math.abs(h-x)<.01&&Math.abs(p-g)<.01){if(Math.abs(u+f)<.1&&Math.abs(h+x)<.1&&Math.abs(p+g)<.1&&Math.abs(l+d+m-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let v=(l+1)/2,y=(d+1)/2,R=(m+1)/2,C=(u+f)/4,T=(h+x)/4,P=(p+g)/4;return v>y&&v>R?v<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(v),s=C/n,r=T/n):y>R?y<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(y),n=C/s,r=P/s):R<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(R),n=T/r,s=P/r),this.set(n,s,r,e),this}let b=Math.sqrt((g-p)*(g-p)+(h-x)*(h-x)+(f-u)*(f-u));return Math.abs(b)<.001&&(b=1),this.x=(g-p)/b,this.y=(h-x)/b,this.z=(f-u)/b,this.w=Math.acos((l+d+m-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this.w=Math.max(t.w,Math.min(e.w,this.w)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this.w=Math.max(t,Math.min(e,this.w)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},fl=class extends $i{constructor(t=1,e=1,n={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new Be(0,0,t,e),this.scissorTest=!1,this.viewport=new Be(0,0,t,e);let s={width:t,height:e,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:jn,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);let r=new Nn(s,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);r.flipY=!1,r.generateMipmaps=n.generateMipmaps,r.internalFormat=n.internalFormat,this.textures=[];let o=n.count;for(let a=0;a<o;a++)this.textures[a]=r.clone(),this.textures[a].isRenderTargetTexture=!0;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=n;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let n=0,s=t.textures.length;n<s;n++)this.textures[n]=t.textures[n].clone(),this.textures[n].isRenderTargetTexture=!0;let e=Object.assign({},t.texture.image);return this.texture.source=new Vo(e),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},Li=class extends fl{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},Ho=class extends Nn{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=Rn,this.minFilter=Rn,this.wrapR=vs,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var dl=class extends Nn{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=Rn,this.minFilter=Rn,this.wrapR=vs,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var gn=class{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,o,a){let c=n[s+0],l=n[s+1],u=n[s+2],h=n[s+3],f=r[o+0],d=r[o+1],p=r[o+2],x=r[o+3];if(a===0){t[e+0]=c,t[e+1]=l,t[e+2]=u,t[e+3]=h;return}if(a===1){t[e+0]=f,t[e+1]=d,t[e+2]=p,t[e+3]=x;return}if(h!==x||c!==f||l!==d||u!==p){let g=1-a,m=c*f+l*d+u*p+h*x,b=m>=0?1:-1,v=1-m*m;if(v>Number.EPSILON){let R=Math.sqrt(v),C=Math.atan2(R,m*b);g=Math.sin(g*C)/R,a=Math.sin(a*C)/R}let y=a*b;if(c=c*g+f*y,l=l*g+d*y,u=u*g+p*y,h=h*g+x*y,g===1-a){let R=1/Math.sqrt(c*c+l*l+u*u+h*h);c*=R,l*=R,u*=R,h*=R}}t[e]=c,t[e+1]=l,t[e+2]=u,t[e+3]=h}static multiplyQuaternionsFlat(t,e,n,s,r,o){let a=n[s],c=n[s+1],l=n[s+2],u=n[s+3],h=r[o],f=r[o+1],d=r[o+2],p=r[o+3];return t[e]=a*p+u*h+c*d-l*f,t[e+1]=c*p+u*f+l*h-a*d,t[e+2]=l*p+u*d+a*f-c*h,t[e+3]=u*p-a*h-c*f-l*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,s=t._y,r=t._z,o=t._order,a=Math.cos,c=Math.sin,l=a(n/2),u=a(s/2),h=a(r/2),f=c(n/2),d=c(s/2),p=c(r/2);switch(o){case"XYZ":this._x=f*u*h+l*d*p,this._y=l*d*h-f*u*p,this._z=l*u*p+f*d*h,this._w=l*u*h-f*d*p;break;case"YXZ":this._x=f*u*h+l*d*p,this._y=l*d*h-f*u*p,this._z=l*u*p-f*d*h,this._w=l*u*h+f*d*p;break;case"ZXY":this._x=f*u*h-l*d*p,this._y=l*d*h+f*u*p,this._z=l*u*p+f*d*h,this._w=l*u*h-f*d*p;break;case"ZYX":this._x=f*u*h-l*d*p,this._y=l*d*h+f*u*p,this._z=l*u*p-f*d*h,this._w=l*u*h+f*d*p;break;case"YZX":this._x=f*u*h+l*d*p,this._y=l*d*h+f*u*p,this._z=l*u*p-f*d*h,this._w=l*u*h-f*d*p;break;case"XZY":this._x=f*u*h-l*d*p,this._y=l*d*h-f*u*p,this._z=l*u*p+f*d*h,this._w=l*u*h+f*d*p;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],s=e[4],r=e[8],o=e[1],a=e[5],c=e[9],l=e[2],u=e[6],h=e[10],f=n+a+h;if(f>0){let d=.5/Math.sqrt(f+1);this._w=.25/d,this._x=(u-c)*d,this._y=(r-l)*d,this._z=(o-s)*d}else if(n>a&&n>h){let d=2*Math.sqrt(1+n-a-h);this._w=(u-c)/d,this._x=.25*d,this._y=(s+o)/d,this._z=(r+l)/d}else if(a>h){let d=2*Math.sqrt(1+a-n-h);this._w=(r-l)/d,this._x=(s+o)/d,this._y=.25*d,this._z=(c+u)/d}else{let d=2*Math.sqrt(1+h-n-a);this._w=(o-s)/d,this._x=(r+l)/d,this._y=(c+u)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<Number.EPSILON?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(rn(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,s=t._y,r=t._z,o=t._w,a=e._x,c=e._y,l=e._z,u=e._w;return this._x=n*u+o*a+s*l-r*c,this._y=s*u+o*c+r*a-n*l,this._z=r*u+o*l+n*c-s*a,this._w=o*u-n*a-s*c-r*l,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);let n=this._x,s=this._y,r=this._z,o=this._w,a=o*t._w+n*t._x+s*t._y+r*t._z;if(a<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,a=-a):this.copy(t),a>=1)return this._w=o,this._x=n,this._y=s,this._z=r,this;let c=1-a*a;if(c<=Number.EPSILON){let d=1-e;return this._w=d*o+e*this._w,this._x=d*n+e*this._x,this._y=d*s+e*this._y,this._z=d*r+e*this._z,this.normalize(),this}let l=Math.sqrt(c),u=Math.atan2(l,a),h=Math.sin((1-e)*u)/l,f=Math.sin(e*u)/l;return this._w=o*h+this._w*f,this._x=n*h+this._x*f,this._y=s*h+this._y*f,this._z=r*h+this._z*f,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},I=class i{constructor(t=0,e=0,n=0){i.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(uu.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(uu.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=t.elements,o=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(t){let e=this.x,n=this.y,s=this.z,r=t.x,o=t.y,a=t.z,c=t.w,l=2*(o*s-a*n),u=2*(a*e-r*s),h=2*(r*n-o*e);return this.x=e+c*l+o*h-a*u,this.y=n+c*u+a*l-r*h,this.z=s+c*h+r*u-o*l,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,s=t.y,r=t.z,o=e.x,a=e.y,c=e.z;return this.x=s*c-r*a,this.y=r*o-n*c,this.z=n*a-s*o,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Ka.copy(this).projectOnVector(t),this.sub(Ka)}reflect(t){return this.sub(Ka.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(rn(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Ka=new I,uu=new gn,Ui=class{constructor(t=new I(1/0,1/0,1/0),e=new I(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(Zn.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(Zn.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=Zn.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,Zn):Zn.fromBufferAttribute(r,o),Zn.applyMatrix4(t.matrixWorld),this.expandByPoint(Zn);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),io.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),io.copy(n.boundingBox)),io.applyMatrix4(t.matrixWorld),this.union(io)}let s=t.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Zn),Zn.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(wr),so.subVectors(this.max,wr),Is.subVectors(t.a,wr),Ls.subVectors(t.b,wr),Us.subVectors(t.c,wr),ki.subVectors(Ls,Is),Vi.subVectors(Us,Ls),ls.subVectors(Is,Us);let e=[0,-ki.z,ki.y,0,-Vi.z,Vi.y,0,-ls.z,ls.y,ki.z,0,-ki.x,Vi.z,0,-Vi.x,ls.z,0,-ls.x,-ki.y,ki.x,0,-Vi.y,Vi.x,0,-ls.y,ls.x,0];return!$a(e,Is,Ls,Us,so)||(e=[1,0,0,0,1,0,0,0,1],!$a(e,Is,Ls,Us,so))?!1:(ro.crossVectors(ki,Vi),e=[ro.x,ro.y,ro.z],$a(e,Is,Ls,Us,so))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Zn).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Zn).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Si[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Si[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Si[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Si[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Si[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Si[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Si[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Si[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Si),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}},Si=[new I,new I,new I,new I,new I,new I,new I,new I],Zn=new I,io=new Ui,Is=new I,Ls=new I,Us=new I,ki=new I,Vi=new I,ls=new I,wr=new I,so=new I,ro=new I,hs=new I;function $a(i,t,e,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){hs.fromArray(i,r);let a=s.x*Math.abs(hs.x)+s.y*Math.abs(hs.y)+s.z*Math.abs(hs.z),c=t.dot(hs),l=e.dot(hs),u=n.dot(hs);if(Math.max(-Math.max(c,l,u),Math.min(c,l,u))>a)return!1}return!0}var Vp=new Ui,Er=new I,ja=new I,bs=class{constructor(t=new I,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):Vp.setFromPoints(t).getCenter(n);let s=0;for(let r=0,o=t.length;r<o;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Er.subVectors(t,this.center);let e=Er.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(Er,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(ja.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Er.copy(t.center).add(ja)),this.expandByPoint(Er.copy(t.center).sub(ja))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}},wi=new I,Qa=new I,oo=new I,Hi=new I,tc=new I,ao=new I,ec=new I,Go=class{constructor(t=new I,e=new I(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,wi)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=wi.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(wi.copy(this.origin).addScaledVector(this.direction,e),wi.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){Qa.copy(t).add(e).multiplyScalar(.5),oo.copy(e).sub(t).normalize(),Hi.copy(this.origin).sub(Qa);let r=t.distanceTo(e)*.5,o=-this.direction.dot(oo),a=Hi.dot(this.direction),c=-Hi.dot(oo),l=Hi.lengthSq(),u=Math.abs(1-o*o),h,f,d,p;if(u>0)if(h=o*c-a,f=o*a-c,p=r*u,h>=0)if(f>=-p)if(f<=p){let x=1/u;h*=x,f*=x,d=h*(h+o*f+2*a)+f*(o*h+f+2*c)+l}else f=r,h=Math.max(0,-(o*f+a)),d=-h*h+f*(f+2*c)+l;else f=-r,h=Math.max(0,-(o*f+a)),d=-h*h+f*(f+2*c)+l;else f<=-p?(h=Math.max(0,-(-o*r+a)),f=h>0?-r:Math.min(Math.max(-r,-c),r),d=-h*h+f*(f+2*c)+l):f<=p?(h=0,f=Math.min(Math.max(-r,-c),r),d=f*(f+2*c)+l):(h=Math.max(0,-(o*r+a)),f=h>0?r:Math.min(Math.max(-r,-c),r),d=-h*h+f*(f+2*c)+l);else f=o>0?-r:r,h=Math.max(0,-(o*f+a)),d=-h*h+f*(f+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,h),s&&s.copy(Qa).addScaledVector(oo,f),d}intersectSphere(t,e){wi.subVectors(t.center,this.origin);let n=wi.dot(this.direction),s=wi.dot(wi)-n*n,r=t.radius*t.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=n-o,c=n+o;return c<0?null:a<0?this.at(c,e):this.at(a,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,o,a,c,l=1/this.direction.x,u=1/this.direction.y,h=1/this.direction.z,f=this.origin;return l>=0?(n=(t.min.x-f.x)*l,s=(t.max.x-f.x)*l):(n=(t.max.x-f.x)*l,s=(t.min.x-f.x)*l),u>=0?(r=(t.min.y-f.y)*u,o=(t.max.y-f.y)*u):(r=(t.max.y-f.y)*u,o=(t.min.y-f.y)*u),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),h>=0?(a=(t.min.z-f.z)*h,c=(t.max.z-f.z)*h):(a=(t.max.z-f.z)*h,c=(t.min.z-f.z)*h),n>c||a>s)||((a>n||n!==n)&&(n=a),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,wi)!==null}intersectTriangle(t,e,n,s,r){tc.subVectors(e,t),ao.subVectors(n,t),ec.crossVectors(tc,ao);let o=this.direction.dot(ec),a;if(o>0){if(s)return null;a=1}else if(o<0)a=-1,o=-o;else return null;Hi.subVectors(this.origin,t);let c=a*this.direction.dot(ao.crossVectors(Hi,ao));if(c<0)return null;let l=a*this.direction.dot(tc.cross(Hi));if(l<0||c+l>o)return null;let u=-a*Hi.dot(ec);return u<0?null:this.at(u/o,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},ve=class i{constructor(t,e,n,s,r,o,a,c,l,u,h,f,d,p,x,g){i.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,c,l,u,h,f,d,p,x,g)}set(t,e,n,s,r,o,a,c,l,u,h,f,d,p,x,g){let m=this.elements;return m[0]=t,m[4]=e,m[8]=n,m[12]=s,m[1]=r,m[5]=o,m[9]=a,m[13]=c,m[2]=l,m[6]=u,m[10]=h,m[14]=f,m[3]=d,m[7]=p,m[11]=x,m[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){let e=this.elements,n=t.elements,s=1/Ds.setFromMatrixColumn(t,0).length(),r=1/Ds.setFromMatrixColumn(t,1).length(),o=1/Ds.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*o,e[9]=n[9]*o,e[10]=n[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,s=t.y,r=t.z,o=Math.cos(n),a=Math.sin(n),c=Math.cos(s),l=Math.sin(s),u=Math.cos(r),h=Math.sin(r);if(t.order==="XYZ"){let f=o*u,d=o*h,p=a*u,x=a*h;e[0]=c*u,e[4]=-c*h,e[8]=l,e[1]=d+p*l,e[5]=f-x*l,e[9]=-a*c,e[2]=x-f*l,e[6]=p+d*l,e[10]=o*c}else if(t.order==="YXZ"){let f=c*u,d=c*h,p=l*u,x=l*h;e[0]=f+x*a,e[4]=p*a-d,e[8]=o*l,e[1]=o*h,e[5]=o*u,e[9]=-a,e[2]=d*a-p,e[6]=x+f*a,e[10]=o*c}else if(t.order==="ZXY"){let f=c*u,d=c*h,p=l*u,x=l*h;e[0]=f-x*a,e[4]=-o*h,e[8]=p+d*a,e[1]=d+p*a,e[5]=o*u,e[9]=x-f*a,e[2]=-o*l,e[6]=a,e[10]=o*c}else if(t.order==="ZYX"){let f=o*u,d=o*h,p=a*u,x=a*h;e[0]=c*u,e[4]=p*l-d,e[8]=f*l+x,e[1]=c*h,e[5]=x*l+f,e[9]=d*l-p,e[2]=-l,e[6]=a*c,e[10]=o*c}else if(t.order==="YZX"){let f=o*c,d=o*l,p=a*c,x=a*l;e[0]=c*u,e[4]=x-f*h,e[8]=p*h+d,e[1]=h,e[5]=o*u,e[9]=-a*u,e[2]=-l*u,e[6]=d*h+p,e[10]=f-x*h}else if(t.order==="XZY"){let f=o*c,d=o*l,p=a*c,x=a*l;e[0]=c*u,e[4]=-h,e[8]=l*u,e[1]=f*h+x,e[5]=o*u,e[9]=d*h-p,e[2]=p*h-d,e[6]=a*u,e[10]=x*h+f}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Hp,t,Gp)}lookAt(t,e,n){let s=this.elements;return Un.subVectors(t,e),Un.lengthSq()===0&&(Un.z=1),Un.normalize(),Gi.crossVectors(n,Un),Gi.lengthSq()===0&&(Math.abs(n.z)===1?Un.x+=1e-4:Un.z+=1e-4,Un.normalize(),Gi.crossVectors(n,Un)),Gi.normalize(),co.crossVectors(Un,Gi),s[0]=Gi.x,s[4]=co.x,s[8]=Un.x,s[1]=Gi.y,s[5]=co.y,s[9]=Un.y,s[2]=Gi.z,s[6]=co.z,s[10]=Un.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[4],c=n[8],l=n[12],u=n[1],h=n[5],f=n[9],d=n[13],p=n[2],x=n[6],g=n[10],m=n[14],b=n[3],v=n[7],y=n[11],R=n[15],C=s[0],T=s[4],P=s[8],W=s[12],_=s[1],S=s[5],z=s[9],N=s[13],B=s[2],Y=s[6],F=s[10],Q=s[14],H=s[3],ot=s[7],ct=s[11],lt=s[15];return r[0]=o*C+a*_+c*B+l*H,r[4]=o*T+a*S+c*Y+l*ot,r[8]=o*P+a*z+c*F+l*ct,r[12]=o*W+a*N+c*Q+l*lt,r[1]=u*C+h*_+f*B+d*H,r[5]=u*T+h*S+f*Y+d*ot,r[9]=u*P+h*z+f*F+d*ct,r[13]=u*W+h*N+f*Q+d*lt,r[2]=p*C+x*_+g*B+m*H,r[6]=p*T+x*S+g*Y+m*ot,r[10]=p*P+x*z+g*F+m*ct,r[14]=p*W+x*N+g*Q+m*lt,r[3]=b*C+v*_+y*B+R*H,r[7]=b*T+v*S+y*Y+R*ot,r[11]=b*P+v*z+y*F+R*ct,r[15]=b*W+v*N+y*Q+R*lt,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],o=t[1],a=t[5],c=t[9],l=t[13],u=t[2],h=t[6],f=t[10],d=t[14],p=t[3],x=t[7],g=t[11],m=t[15];return p*(+r*c*h-s*l*h-r*a*f+n*l*f+s*a*d-n*c*d)+x*(+e*c*d-e*l*f+r*o*f-s*o*d+s*l*u-r*c*u)+g*(+e*l*h-e*a*d-r*o*h+n*o*d+r*a*u-n*l*u)+m*(-s*a*u-e*c*h+e*a*f+s*o*h-n*o*f+n*c*u)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],u=t[8],h=t[9],f=t[10],d=t[11],p=t[12],x=t[13],g=t[14],m=t[15],b=h*g*l-x*f*l+x*c*d-a*g*d-h*c*m+a*f*m,v=p*f*l-u*g*l-p*c*d+o*g*d+u*c*m-o*f*m,y=u*x*l-p*h*l+p*a*d-o*x*d-u*a*m+o*h*m,R=p*h*c-u*x*c-p*a*f+o*x*f+u*a*g-o*h*g,C=e*b+n*v+s*y+r*R;if(C===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let T=1/C;return t[0]=b*T,t[1]=(x*f*r-h*g*r-x*s*d+n*g*d+h*s*m-n*f*m)*T,t[2]=(a*g*r-x*c*r+x*s*l-n*g*l-a*s*m+n*c*m)*T,t[3]=(h*c*r-a*f*r-h*s*l+n*f*l+a*s*d-n*c*d)*T,t[4]=v*T,t[5]=(u*g*r-p*f*r+p*s*d-e*g*d-u*s*m+e*f*m)*T,t[6]=(p*c*r-o*g*r-p*s*l+e*g*l+o*s*m-e*c*m)*T,t[7]=(o*f*r-u*c*r+u*s*l-e*f*l-o*s*d+e*c*d)*T,t[8]=y*T,t[9]=(p*h*r-u*x*r-p*n*d+e*x*d+u*n*m-e*h*m)*T,t[10]=(o*x*r-p*a*r+p*n*l-e*x*l-o*n*m+e*a*m)*T,t[11]=(u*a*r-o*h*r-u*n*l+e*h*l+o*n*d-e*a*d)*T,t[12]=R*T,t[13]=(u*x*s-p*h*s+p*n*f-e*x*f-u*n*g+e*h*g)*T,t[14]=(p*a*s-o*x*s-p*n*c+e*x*c+o*n*g-e*a*g)*T,t[15]=(o*h*s-u*a*s+u*n*c-e*h*c-o*n*f+e*a*f)*T,this}scale(t){let e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),s=Math.sin(e),r=1-n,o=t.x,a=t.y,c=t.z,l=r*o,u=r*a;return this.set(l*o+n,l*a-s*c,l*c+s*a,0,l*a+s*c,u*a+n,u*c-s*o,0,l*c-s*a,u*c+s*o,r*c*c+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,o){return this.set(1,n,r,0,t,1,o,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){let s=this.elements,r=e._x,o=e._y,a=e._z,c=e._w,l=r+r,u=o+o,h=a+a,f=r*l,d=r*u,p=r*h,x=o*u,g=o*h,m=a*h,b=c*l,v=c*u,y=c*h,R=n.x,C=n.y,T=n.z;return s[0]=(1-(x+m))*R,s[1]=(d+y)*R,s[2]=(p-v)*R,s[3]=0,s[4]=(d-y)*C,s[5]=(1-(f+m))*C,s[6]=(g+b)*C,s[7]=0,s[8]=(p+v)*T,s[9]=(g-b)*T,s[10]=(1-(f+x))*T,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){let s=this.elements,r=Ds.set(s[0],s[1],s[2]).length(),o=Ds.set(s[4],s[5],s[6]).length(),a=Ds.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),t.x=s[12],t.y=s[13],t.z=s[14],Jn.copy(this);let l=1/r,u=1/o,h=1/a;return Jn.elements[0]*=l,Jn.elements[1]*=l,Jn.elements[2]*=l,Jn.elements[4]*=u,Jn.elements[5]*=u,Jn.elements[6]*=u,Jn.elements[8]*=h,Jn.elements[9]*=h,Jn.elements[10]*=h,e.setFromRotationMatrix(Jn),n.x=r,n.y=o,n.z=a,this}makePerspective(t,e,n,s,r,o,a=Pi){let c=this.elements,l=2*r/(e-t),u=2*r/(n-s),h=(e+t)/(e-t),f=(n+s)/(n-s),d,p;if(a===Pi)d=-(o+r)/(o-r),p=-2*o*r/(o-r);else if(a===Bo)d=-o/(o-r),p=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=l,c[4]=0,c[8]=h,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=d,c[14]=p,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,s,r,o,a=Pi){let c=this.elements,l=1/(e-t),u=1/(n-s),h=1/(o-r),f=(e+t)*l,d=(n+s)*u,p,x;if(a===Pi)p=(o+r)*h,x=-2*h;else if(a===Bo)p=r*h,x=-1*h;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=2*l,c[4]=0,c[8]=0,c[12]=-f,c[1]=0,c[5]=2*u,c[9]=0,c[13]=-d,c[2]=0,c[6]=0,c[10]=x,c[14]=-p,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},Ds=new I,Jn=new ve,Hp=new I(0,0,0),Gp=new I(1,1,1),Gi=new I,co=new I,Un=new I,fu=new ve,du=new gn,on=class i{constructor(t=0,e=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let s=t.elements,r=s[0],o=s[4],a=s[8],c=s[1],l=s[5],u=s[9],h=s[2],f=s[6],d=s[10];switch(e){case"XYZ":this._y=Math.asin(rn(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-u,d),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(f,l),this._z=0);break;case"YXZ":this._x=Math.asin(-rn(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(a,d),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-h,r),this._z=0);break;case"ZXY":this._x=Math.asin(rn(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-h,d),this._z=Math.atan2(-o,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-rn(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(f,d),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-o,l));break;case"YZX":this._z=Math.asin(rn(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-u,l),this._y=Math.atan2(-h,r)):(this._x=0,this._y=Math.atan2(a,d));break;case"XZY":this._z=Math.asin(-rn(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(f,l),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-u,d),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return fu.makeRotationFromQuaternion(t),this.setFromRotationMatrix(fu,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return du.setFromEuler(this),this.setFromQuaternion(du,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};on.DEFAULT_ORDER="XYZ";var Nr=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},Wp=0,pu=new I,Ns=new gn,Ei=new ve,lo=new I,Tr=new I,Xp=new I,qp=new gn,mu=new I(1,0,0),gu=new I(0,1,0),xu=new I(0,0,1),_u={type:"added"},Yp={type:"removed"},Fs={type:"childadded",child:null},nc={type:"childremoved",child:null},Sn=class i extends $i{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Wp++}),this.uuid=cr(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let t=new I,e=new on,n=new gn,s=new I(1,1,1);function r(){n.setFromEuler(e,!1)}function o(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new ve},normalMatrix:{value:new se}}),this.matrix=new ve,this.matrixWorld=new ve,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Nr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Ns.setFromAxisAngle(t,e),this.quaternion.multiply(Ns),this}rotateOnWorldAxis(t,e){return Ns.setFromAxisAngle(t,e),this.quaternion.premultiply(Ns),this}rotateX(t){return this.rotateOnAxis(mu,t)}rotateY(t){return this.rotateOnAxis(gu,t)}rotateZ(t){return this.rotateOnAxis(xu,t)}translateOnAxis(t,e){return pu.copy(t).applyQuaternion(this.quaternion),this.position.add(pu.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(mu,t)}translateY(t){return this.translateOnAxis(gu,t)}translateZ(t){return this.translateOnAxis(xu,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Ei.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?lo.copy(t):lo.set(t,e,n);let s=this.parent;this.updateWorldMatrix(!0,!1),Tr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Ei.lookAt(Tr,lo,this.up):Ei.lookAt(lo,Tr,this.up),this.quaternion.setFromRotationMatrix(Ei),s&&(Ei.extractRotation(s.matrixWorld),Ns.setFromRotationMatrix(Ei),this.quaternion.premultiply(Ns.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(_u),Fs.child=t,this.dispatchEvent(Fs),Fs.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Yp),nc.child=t,this.dispatchEvent(nc),nc.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Ei.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Ei.multiply(t.parent.matrixWorld)),t.applyMatrix4(Ei),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(_u),Fs.child=t,this.dispatchEvent(Fs),Fs.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){let o=this.children[n].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Tr,t,Xp),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Tr,qp,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){let n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(a=>({boxInitialized:a.boxInitialized,boxMin:a.box.min.toArray(),boxMax:a.box.max.toArray(),sphereInitialized:a.sphereInitialized,sphereRadius:a.sphere.radius,sphereCenter:a.sphere.center.toArray()})),s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let c=a.shapes;if(Array.isArray(c))for(let l=0,u=c.length;l<u;l++){let h=c[l];r(t.shapes,h)}else r(t.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let c=0,l=this.material.length;c<l;c++)a.push(r(t.materials,this.material[c]));s.material=a}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let c=this.animations[a];s.animations.push(r(t.animations,c))}}if(e){let a=o(t.geometries),c=o(t.materials),l=o(t.textures),u=o(t.images),h=o(t.shapes),f=o(t.skeletons),d=o(t.animations),p=o(t.nodes);a.length>0&&(n.geometries=a),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),u.length>0&&(n.images=u),h.length>0&&(n.shapes=h),f.length>0&&(n.skeletons=f),d.length>0&&(n.animations=d),p.length>0&&(n.nodes=p)}return n.object=s,n;function o(a){let c=[];for(let l in a){let u=a[l];delete u.metadata,c.push(u)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let s=t.children[n];this.add(s.clone())}return this}};Sn.DEFAULT_UP=new I(0,1,0);Sn.DEFAULT_MATRIX_AUTO_UPDATE=!0;Sn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Kn=new I,Ti=new I,ic=new I,Ai=new I,Os=new I,zs=new I,vu=new I,sc=new I,rc=new I,oc=new I,ac=new Be,cc=new Be,lc=new Be,xs=class i{constructor(t=new I,e=new I,n=new I){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),Kn.subVectors(t,e),s.cross(Kn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){Kn.subVectors(s,e),Ti.subVectors(n,e),ic.subVectors(t,e);let o=Kn.dot(Kn),a=Kn.dot(Ti),c=Kn.dot(ic),l=Ti.dot(Ti),u=Ti.dot(ic),h=o*l-a*a;if(h===0)return r.set(0,0,0),null;let f=1/h,d=(l*c-a*u)*f,p=(o*u-a*c)*f;return r.set(1-d-p,p,d)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,Ai)===null?!1:Ai.x>=0&&Ai.y>=0&&Ai.x+Ai.y<=1}static getInterpolation(t,e,n,s,r,o,a,c){return this.getBarycoord(t,e,n,s,Ai)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,Ai.x),c.addScaledVector(o,Ai.y),c.addScaledVector(a,Ai.z),c)}static getInterpolatedAttribute(t,e,n,s,r,o){return ac.setScalar(0),cc.setScalar(0),lc.setScalar(0),ac.fromBufferAttribute(t,e),cc.fromBufferAttribute(t,n),lc.fromBufferAttribute(t,s),o.setScalar(0),o.addScaledVector(ac,r.x),o.addScaledVector(cc,r.y),o.addScaledVector(lc,r.z),o}static isFrontFacing(t,e,n,s){return Kn.subVectors(n,e),Ti.subVectors(t,e),Kn.cross(Ti).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return Kn.subVectors(this.c,this.b),Ti.subVectors(this.a,this.b),Kn.cross(Ti).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return i.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return i.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return i.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return i.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return i.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,s=this.b,r=this.c,o,a;Os.subVectors(s,n),zs.subVectors(r,n),sc.subVectors(t,n);let c=Os.dot(sc),l=zs.dot(sc);if(c<=0&&l<=0)return e.copy(n);rc.subVectors(t,s);let u=Os.dot(rc),h=zs.dot(rc);if(u>=0&&h<=u)return e.copy(s);let f=c*h-u*l;if(f<=0&&c>=0&&u<=0)return o=c/(c-u),e.copy(n).addScaledVector(Os,o);oc.subVectors(t,r);let d=Os.dot(oc),p=zs.dot(oc);if(p>=0&&d<=p)return e.copy(r);let x=d*l-c*p;if(x<=0&&l>=0&&p<=0)return a=l/(l-p),e.copy(n).addScaledVector(zs,a);let g=u*p-d*h;if(g<=0&&h-u>=0&&d-p>=0)return vu.subVectors(r,s),a=(h-u)/(h-u+(d-p)),e.copy(s).addScaledVector(vu,a);let m=1/(g+x+f);return o=x*m,a=f*m,e.copy(n).addScaledVector(Os,o).addScaledVector(zs,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},vf={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Wi={h:0,s:0,l:0},ho={h:0,s:0,l:0};function hc(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}var Bt=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=ci){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Te.toWorkingColorSpace(this,e),this}setRGB(t,e,n,s=Te.workingColorSpace){return this.r=t,this.g=e,this.b=n,Te.toWorkingColorSpace(this,s),this}setHSL(t,e,n,s=Te.workingColorSpace){if(t=Up(t,1),e=rn(e,0,1),n=rn(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,o=2*n-r;this.r=hc(o,r,t+1/3),this.g=hc(o,r,t),this.b=hc(o,r,t-1/3)}return Te.toWorkingColorSpace(this,s),this}setStyle(t,e=ci){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=ci){let n=vf[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Zs(t.r),this.g=Zs(t.g),this.b=Zs(t.b),this}copyLinearToSRGB(t){return this.r=Za(t.r),this.g=Za(t.g),this.b=Za(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=ci){return Te.fromWorkingColorSpace(pn.copy(this),t),Math.round(rn(pn.r*255,0,255))*65536+Math.round(rn(pn.g*255,0,255))*256+Math.round(rn(pn.b*255,0,255))}getHexString(t=ci){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Te.workingColorSpace){Te.fromWorkingColorSpace(pn.copy(this),e);let n=pn.r,s=pn.g,r=pn.b,o=Math.max(n,s,r),a=Math.min(n,s,r),c,l,u=(a+o)/2;if(a===o)c=0,l=0;else{let h=o-a;switch(l=u<=.5?h/(o+a):h/(2-o-a),o){case n:c=(s-r)/h+(s<r?6:0);break;case s:c=(r-n)/h+2;break;case r:c=(n-s)/h+4;break}c/=6}return t.h=c,t.s=l,t.l=u,t}getRGB(t,e=Te.workingColorSpace){return Te.fromWorkingColorSpace(pn.copy(this),e),t.r=pn.r,t.g=pn.g,t.b=pn.b,t}getStyle(t=ci){Te.fromWorkingColorSpace(pn.copy(this),t);let e=pn.r,n=pn.g,s=pn.b;return t!==ci?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(Wi),this.setHSL(Wi.h+t,Wi.s+e,Wi.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Wi),t.getHSL(ho);let n=qa(Wi.h,ho.h,e),s=qa(Wi.s,ho.s,e),r=qa(Wi.l,ho.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},pn=new Bt;Bt.NAMES=vf;var Zp=0,ji=class extends $i{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Zp++}),this.uuid=cr(),this.name="",this.type="Material",this.blending=qs,this.side=Ki,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=wc,this.blendDst=Ec,this.blendEquation=gs,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Bt(0,0,0),this.blendAlpha=0,this.depthFunc=Ks,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=ru,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Rs,this.stencilZFail=Rs,this.stencilZPass=Rs,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==qs&&(n.blending=this.blending),this.side!==Ki&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==wc&&(n.blendSrc=this.blendSrc),this.blendDst!==Ec&&(n.blendDst=this.blendDst),this.blendEquation!==gs&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Ks&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==ru&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Rs&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Rs&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Rs&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let o=[];for(let a in r){let c=r[a];delete c.metadata,o.push(c)}return o}if(e){let r=s(t.textures),o=s(t.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}},ti=class extends ji{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Bt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new on,this.combine=Zl,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}};var qe=new I,uo=new st,Ze=class{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=ou,this.updateRanges=[],this.gpuType=hi,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)uo.fromBufferAttribute(this,e),uo.applyMatrix3(t),this.setXY(e,uo.x,uo.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)qe.fromBufferAttribute(this,e),qe.applyMatrix3(t),this.setXYZ(e,qe.x,qe.y,qe.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)qe.fromBufferAttribute(this,e),qe.applyMatrix4(t),this.setXYZ(e,qe.x,qe.y,qe.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)qe.fromBufferAttribute(this,e),qe.applyNormalMatrix(t),this.setXYZ(e,qe.x,qe.y,qe.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)qe.fromBufferAttribute(this,e),qe.transformDirection(t),this.setXYZ(e,qe.x,qe.y,qe.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=br(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=Cn(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=br(e,this.array)),e}setX(t,e){return this.normalized&&(e=Cn(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=br(e,this.array)),e}setY(t,e){return this.normalized&&(e=Cn(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=br(e,this.array)),e}setZ(t,e){return this.normalized&&(e=Cn(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=br(e,this.array)),e}setW(t,e){return this.normalized&&(e=Cn(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=Cn(e,this.array),n=Cn(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=Cn(e,this.array),n=Cn(n,this.array),s=Cn(s,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=Cn(e,this.array),n=Cn(n,this.array),s=Cn(s,this.array),r=Cn(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==ou&&(t.usage=this.usage),t}};var Wo=class extends Ze{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var Xo=class extends Ze{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var Ce=class extends Ze{constructor(t,e,n){super(new Float32Array(t),e,n)}},Jp=0,kn=new ve,uc=new Sn,Bs=new I,Dn=new Ui,Ar=new Ui,tn=new I,an=class i extends $i{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Jp++}),this.uuid=cr(),this.name="",this.type="BufferGeometry",this.index=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(_f(t)?Xo:Wo)(t,1):this.index=t,this}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new se().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return kn.makeRotationFromQuaternion(t),this.applyMatrix4(kn),this}rotateX(t){return kn.makeRotationX(t),this.applyMatrix4(kn),this}rotateY(t){return kn.makeRotationY(t),this.applyMatrix4(kn),this}rotateZ(t){return kn.makeRotationZ(t),this.applyMatrix4(kn),this}translate(t,e,n){return kn.makeTranslation(t,e,n),this.applyMatrix4(kn),this}scale(t,e,n){return kn.makeScale(t,e,n),this.applyMatrix4(kn),this}lookAt(t){return uc.lookAt(t),uc.updateMatrix(),this.applyMatrix4(uc.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Bs).negate(),this.translate(Bs.x,Bs.y,Bs.z),this}setFromPoints(t){let e=[];for(let n=0,s=t.length;n<s;n++){let r=t[n];e.push(r.x,r.y,r.z||0)}return this.setAttribute("position",new Ce(e,3)),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Ui);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new I(-1/0,-1/0,-1/0),new I(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){let r=e[n];Dn.setFromBufferAttribute(r),this.morphTargetsRelative?(tn.addVectors(this.boundingBox.min,Dn.min),this.boundingBox.expandByPoint(tn),tn.addVectors(this.boundingBox.max,Dn.max),this.boundingBox.expandByPoint(tn)):(this.boundingBox.expandByPoint(Dn.min),this.boundingBox.expandByPoint(Dn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new bs);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new I,1/0);return}if(t){let n=this.boundingSphere.center;if(Dn.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){let a=e[r];Ar.setFromBufferAttribute(a),this.morphTargetsRelative?(tn.addVectors(Dn.min,Ar.min),Dn.expandByPoint(tn),tn.addVectors(Dn.max,Ar.max),Dn.expandByPoint(tn)):(Dn.expandByPoint(Ar.min),Dn.expandByPoint(Ar.max))}Dn.getCenter(n);let s=0;for(let r=0,o=t.count;r<o;r++)tn.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(tn));if(e)for(let r=0,o=e.length;r<o;r++){let a=e[r],c=this.morphTargetsRelative;for(let l=0,u=a.count;l<u;l++)tn.fromBufferAttribute(a,l),c&&(Bs.fromBufferAttribute(t,l),tn.add(Bs)),s=Math.max(s,n.distanceToSquared(tn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,s=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Ze(new Float32Array(4*n.count),4));let o=this.getAttribute("tangent"),a=[],c=[];for(let P=0;P<n.count;P++)a[P]=new I,c[P]=new I;let l=new I,u=new I,h=new I,f=new st,d=new st,p=new st,x=new I,g=new I;function m(P,W,_){l.fromBufferAttribute(n,P),u.fromBufferAttribute(n,W),h.fromBufferAttribute(n,_),f.fromBufferAttribute(r,P),d.fromBufferAttribute(r,W),p.fromBufferAttribute(r,_),u.sub(l),h.sub(l),d.sub(f),p.sub(f);let S=1/(d.x*p.y-p.x*d.y);isFinite(S)&&(x.copy(u).multiplyScalar(p.y).addScaledVector(h,-d.y).multiplyScalar(S),g.copy(h).multiplyScalar(d.x).addScaledVector(u,-p.x).multiplyScalar(S),a[P].add(x),a[W].add(x),a[_].add(x),c[P].add(g),c[W].add(g),c[_].add(g))}let b=this.groups;b.length===0&&(b=[{start:0,count:t.count}]);for(let P=0,W=b.length;P<W;++P){let _=b[P],S=_.start,z=_.count;for(let N=S,B=S+z;N<B;N+=3)m(t.getX(N+0),t.getX(N+1),t.getX(N+2))}let v=new I,y=new I,R=new I,C=new I;function T(P){R.fromBufferAttribute(s,P),C.copy(R);let W=a[P];v.copy(W),v.sub(R.multiplyScalar(R.dot(W))).normalize(),y.crossVectors(C,W);let S=y.dot(c[P])<0?-1:1;o.setXYZW(P,v.x,v.y,v.z,S)}for(let P=0,W=b.length;P<W;++P){let _=b[P],S=_.start,z=_.count;for(let N=S,B=S+z;N<B;N+=3)T(t.getX(N+0)),T(t.getX(N+1)),T(t.getX(N+2))}}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Ze(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let f=0,d=n.count;f<d;f++)n.setXYZ(f,0,0,0);let s=new I,r=new I,o=new I,a=new I,c=new I,l=new I,u=new I,h=new I;if(t)for(let f=0,d=t.count;f<d;f+=3){let p=t.getX(f+0),x=t.getX(f+1),g=t.getX(f+2);s.fromBufferAttribute(e,p),r.fromBufferAttribute(e,x),o.fromBufferAttribute(e,g),u.subVectors(o,r),h.subVectors(s,r),u.cross(h),a.fromBufferAttribute(n,p),c.fromBufferAttribute(n,x),l.fromBufferAttribute(n,g),a.add(u),c.add(u),l.add(u),n.setXYZ(p,a.x,a.y,a.z),n.setXYZ(x,c.x,c.y,c.z),n.setXYZ(g,l.x,l.y,l.z)}else for(let f=0,d=e.count;f<d;f+=3)s.fromBufferAttribute(e,f+0),r.fromBufferAttribute(e,f+1),o.fromBufferAttribute(e,f+2),u.subVectors(o,r),h.subVectors(s,r),u.cross(h),n.setXYZ(f+0,u.x,u.y,u.z),n.setXYZ(f+1,u.x,u.y,u.z),n.setXYZ(f+2,u.x,u.y,u.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)tn.fromBufferAttribute(t,e),tn.normalize(),t.setXYZ(e,tn.x,tn.y,tn.z)}toNonIndexed(){function t(a,c){let l=a.array,u=a.itemSize,h=a.normalized,f=new l.constructor(c.length*u),d=0,p=0;for(let x=0,g=c.length;x<g;x++){a.isInterleavedBufferAttribute?d=c[x]*a.data.stride+a.offset:d=c[x]*u;for(let m=0;m<u;m++)f[p++]=l[d++]}return new Ze(f,u,h)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new i,n=this.index.array,s=this.attributes;for(let a in s){let c=s[a],l=t(c,n);e.setAttribute(a,l)}let r=this.morphAttributes;for(let a in r){let c=[],l=r[a];for(let u=0,h=l.length;u<h;u++){let f=l[u],d=t(f,n);c.push(d)}e.morphAttributes[a]=c}e.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,c=o.length;a<c;a++){let l=o[a];e.addGroup(l.start,l.count,l.materialIndex)}return e}toJSON(){let t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(t[l]=c[l]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let c in n){let l=n[c];t.data.attributes[c]=l.toJSON(t.data)}let s={},r=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],u=[];for(let h=0,f=l.length;h<f;h++){let d=l[h];u.push(d.toJSON(t.data))}u.length>0&&(s[c]=u,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(t.data.boundingSphere={center:a.center.toArray(),radius:a.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone(e));let s=t.attributes;for(let l in s){let u=s[l];this.setAttribute(l,u.clone(e))}let r=t.morphAttributes;for(let l in r){let u=[],h=r[l];for(let f=0,d=h.length;f<d;f++)u.push(h[f].clone(e));this.morphAttributes[l]=u}this.morphTargetsRelative=t.morphTargetsRelative;let o=t.groups;for(let l=0,u=o.length;l<u;l++){let h=o[l];this.addGroup(h.start,h.count,h.materialIndex)}let a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());let c=t.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},yu=new ve,us=new Go,fo=new bs,Mu=new I,po=new I,mo=new I,go=new I,fc=new I,xo=new I,bu=new I,_o=new I,de=class extends Sn{constructor(t=new an,e=new ti){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,e){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;e.fromBufferAttribute(s,t);let a=this.morphTargetInfluences;if(r&&a){xo.set(0,0,0);for(let c=0,l=r.length;c<l;c++){let u=a[c],h=r[c];u!==0&&(fc.fromBufferAttribute(h,t),o?xo.addScaledVector(fc,u):xo.addScaledVector(fc.sub(e),u))}e.add(xo)}return e}raycast(t,e){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),fo.copy(n.boundingSphere),fo.applyMatrix4(r),us.copy(t.ray).recast(t.near),!(fo.containsPoint(us.origin)===!1&&(us.intersectSphere(fo,Mu)===null||us.origin.distanceToSquared(Mu)>(t.far-t.near)**2))&&(yu.copy(r).invert(),us.copy(t.ray).applyMatrix4(yu),!(n.boundingBox!==null&&us.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,us)))}_computeIntersections(t,e,n){let s,r=this.geometry,o=this.material,a=r.index,c=r.attributes.position,l=r.attributes.uv,u=r.attributes.uv1,h=r.attributes.normal,f=r.groups,d=r.drawRange;if(a!==null)if(Array.isArray(o))for(let p=0,x=f.length;p<x;p++){let g=f[p],m=o[g.materialIndex],b=Math.max(g.start,d.start),v=Math.min(a.count,Math.min(g.start+g.count,d.start+d.count));for(let y=b,R=v;y<R;y+=3){let C=a.getX(y),T=a.getX(y+1),P=a.getX(y+2);s=vo(this,m,t,n,l,u,h,C,T,P),s&&(s.faceIndex=Math.floor(y/3),s.face.materialIndex=g.materialIndex,e.push(s))}}else{let p=Math.max(0,d.start),x=Math.min(a.count,d.start+d.count);for(let g=p,m=x;g<m;g+=3){let b=a.getX(g),v=a.getX(g+1),y=a.getX(g+2);s=vo(this,o,t,n,l,u,h,b,v,y),s&&(s.faceIndex=Math.floor(g/3),e.push(s))}}else if(c!==void 0)if(Array.isArray(o))for(let p=0,x=f.length;p<x;p++){let g=f[p],m=o[g.materialIndex],b=Math.max(g.start,d.start),v=Math.min(c.count,Math.min(g.start+g.count,d.start+d.count));for(let y=b,R=v;y<R;y+=3){let C=y,T=y+1,P=y+2;s=vo(this,m,t,n,l,u,h,C,T,P),s&&(s.faceIndex=Math.floor(y/3),s.face.materialIndex=g.materialIndex,e.push(s))}}else{let p=Math.max(0,d.start),x=Math.min(c.count,d.start+d.count);for(let g=p,m=x;g<m;g+=3){let b=g,v=g+1,y=g+2;s=vo(this,o,t,n,l,u,h,b,v,y),s&&(s.faceIndex=Math.floor(g/3),e.push(s))}}}};function Kp(i,t,e,n,s,r,o,a){let c;if(t.side===mn?c=n.intersectTriangle(o,r,s,!0,a):c=n.intersectTriangle(s,r,o,t.side===Ki,a),c===null)return null;_o.copy(a),_o.applyMatrix4(i.matrixWorld);let l=e.ray.origin.distanceTo(_o);return l<e.near||l>e.far?null:{distance:l,point:_o.clone(),object:i}}function vo(i,t,e,n,s,r,o,a,c,l){i.getVertexPosition(a,po),i.getVertexPosition(c,mo),i.getVertexPosition(l,go);let u=Kp(i,t,e,n,po,mo,go,bu);if(u){let h=new I;xs.getBarycoord(bu,po,mo,go,h),s&&(u.uv=xs.getInterpolatedAttribute(s,a,c,l,h,new st)),r&&(u.uv1=xs.getInterpolatedAttribute(r,a,c,l,h,new st)),o&&(u.normal=xs.getInterpolatedAttribute(o,a,c,l,h,new I),u.normal.dot(n.direction)>0&&u.normal.multiplyScalar(-1));let f={a,b:c,c:l,normal:new I,materialIndex:0};xs.getNormal(po,mo,go,f.normal),u.face=f,u.barycoord=h}return u}var ei=class i extends an{constructor(t=1,e=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let c=[],l=[],u=[],h=[],f=0,d=0;p("z","y","x",-1,-1,n,e,t,o,r,0),p("z","y","x",1,-1,n,e,-t,o,r,1),p("x","z","y",1,1,t,n,e,s,o,2),p("x","z","y",1,-1,t,n,-e,s,o,3),p("x","y","z",1,-1,t,e,n,s,r,4),p("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(c),this.setAttribute("position",new Ce(l,3)),this.setAttribute("normal",new Ce(u,3)),this.setAttribute("uv",new Ce(h,2));function p(x,g,m,b,v,y,R,C,T,P,W){let _=y/T,S=R/P,z=y/2,N=R/2,B=C/2,Y=T+1,F=P+1,Q=0,H=0,ot=new I;for(let ct=0;ct<F;ct++){let lt=ct*S-N;for(let ee=0;ee<Y;ee++){let zt=ee*_-z;ot[x]=zt*b,ot[g]=lt*v,ot[m]=B,l.push(ot.x,ot.y,ot.z),ot[x]=0,ot[g]=0,ot[m]=C>0?1:-1,u.push(ot.x,ot.y,ot.z),h.push(ee/T),h.push(1-ct/P),Q+=1}}for(let ct=0;ct<P;ct++)for(let lt=0;lt<T;lt++){let ee=f+lt+Y*ct,zt=f+lt+Y*(ct+1),G=f+(lt+1)+Y*(ct+1),et=f+(lt+1)+Y*ct;c.push(ee,zt,et),c.push(zt,G,et),H+=6}a.addGroup(d,H,W),d+=H,f+=Q}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};function er(i){let t={};for(let e in i){t[e]={};for(let n in i[e]){let s=i[e][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone():Array.isArray(s)?t[e][n]=s.slice():t[e][n]=s}}return t}function Mn(i){let t={};for(let e=0;e<i.length;e++){let n=er(i[e]);for(let s in n)t[s]=n[s]}return t}function $p(i){let t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function yf(i){let t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Te.workingColorSpace}var jp={clone:er,merge:Mn},Qp=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,t0=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Vn=class extends ji{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Qp,this.fragmentShader=t0,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=er(t.uniforms),this.uniformsGroups=$p(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?e.uniforms[s]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[s]={type:"m4",value:o.toArray()}:e.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}},qo=class extends Sn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ve,this.projectionMatrix=new ve,this.projectionMatrixInverse=new ve,this.coordinateSystem=Pi}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},Xi=new I,Su=new st,wu=new st,bn=class extends qo{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=hl*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(Xa*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return hl*2*Math.atan(Math.tan(Xa*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){Xi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Xi.x,Xi.y).multiplyScalar(-t/Xi.z),Xi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Xi.x,Xi.y).multiplyScalar(-t/Xi.z)}getViewSize(t,e){return this.getViewBounds(t,Su,wu),e.subVectors(wu,Su)}setViewOffset(t,e,n,s,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(Xa*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let c=o.fullWidth,l=o.fullHeight;r+=o.offsetX*s/c,e-=o.offsetY*n/l,s*=o.width/c,n*=o.height/l}let a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},ks=-90,Vs=1,pl=class extends Sn{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new bn(ks,Vs,t,e);s.layers=this.layers,this.add(s);let r=new bn(ks,Vs,t,e);r.layers=this.layers,this.add(r);let o=new bn(ks,Vs,t,e);o.layers=this.layers,this.add(o);let a=new bn(ks,Vs,t,e);a.layers=this.layers,this.add(a);let c=new bn(ks,Vs,t,e);c.layers=this.layers,this.add(c);let l=new bn(ks,Vs,t,e);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,s,r,o,a,c]=e;for(let l of e)this.remove(l);if(t===Pi)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(t===Bo)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let l of e)this.add(l),l.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,c,l,u]=this.children,h=t.getRenderTarget(),f=t.getActiveCubeFace(),d=t.getActiveMipmapLevel(),p=t.xr.enabled;t.xr.enabled=!1;let x=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,s),t.render(e,r),t.setRenderTarget(n,1,s),t.render(e,o),t.setRenderTarget(n,2,s),t.render(e,a),t.setRenderTarget(n,3,s),t.render(e,c),t.setRenderTarget(n,4,s),t.render(e,l),n.texture.generateMipmaps=x,t.setRenderTarget(n,5,s),t.render(e,u),t.setRenderTarget(h,f,d),t.xr.enabled=p,n.texture.needsPMREMUpdate=!0}},Yo=class extends Nn{constructor(t,e,n,s,r,o,a,c,l,u){t=t!==void 0?t:[],e=e!==void 0?e:$s,super(t,e,n,s,r,o,a,c,l,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},ml=class extends Li{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new Yo(s,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:jn}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new ei(5,5,5),r=new Vn({name:"CubemapFromEquirect",uniforms:er(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:mn,blending:Yi});r.uniforms.tEquirect.value=e;let o=new de(s,r),a=e.minFilter;return e.minFilter===ys&&(e.minFilter=jn),new pl(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e,n,s){let r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,n,s);t.setRenderTarget(r)}},dc=new I,e0=new I,n0=new se,$n=class{constructor(t=new I(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let s=dc.subVectors(n,e).cross(e0.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){let n=t.delta(dc),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let r=-(t.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||n0.getNormalMatrix(t),s=this.coplanarPoint(dc).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}},fs=new bs,yo=new I,Fr=class{constructor(t=new $n,e=new $n,n=new $n,s=new $n,r=new $n,o=new $n){this.planes=[t,e,n,s,r,o]}set(t,e,n,s,r,o){let a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Pi){let n=this.planes,s=t.elements,r=s[0],o=s[1],a=s[2],c=s[3],l=s[4],u=s[5],h=s[6],f=s[7],d=s[8],p=s[9],x=s[10],g=s[11],m=s[12],b=s[13],v=s[14],y=s[15];if(n[0].setComponents(c-r,f-l,g-d,y-m).normalize(),n[1].setComponents(c+r,f+l,g+d,y+m).normalize(),n[2].setComponents(c+o,f+u,g+p,y+b).normalize(),n[3].setComponents(c-o,f-u,g-p,y-b).normalize(),n[4].setComponents(c-a,f-h,g-x,y-v).normalize(),e===Pi)n[5].setComponents(c+a,f+h,g+x,y+v).normalize();else if(e===Bo)n[5].setComponents(a,h,x,v).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),fs.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),fs.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(fs)}intersectsSprite(t){return fs.center.set(0,0,0),fs.radius=.7071067811865476,fs.applyMatrix4(t.matrixWorld),this.intersectsSphere(fs)}intersectsSphere(t){let e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let s=e[n];if(yo.x=s.normal.x>0?t.max.x:t.min.x,yo.y=s.normal.y>0?t.max.y:t.min.y,yo.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(yo)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};function Mf(){let i=null,t=!1,e=null,n=null;function s(r,o){e(r,o),n=i.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function i0(i){let t=new WeakMap;function e(a,c){let l=a.array,u=a.usage,h=l.byteLength,f=i.createBuffer();i.bindBuffer(c,f),i.bufferData(c,l,u),a.onUploadCallback();let d;if(l instanceof Float32Array)d=i.FLOAT;else if(l instanceof Uint16Array)a.isFloat16BufferAttribute?d=i.HALF_FLOAT:d=i.UNSIGNED_SHORT;else if(l instanceof Int16Array)d=i.SHORT;else if(l instanceof Uint32Array)d=i.UNSIGNED_INT;else if(l instanceof Int32Array)d=i.INT;else if(l instanceof Int8Array)d=i.BYTE;else if(l instanceof Uint8Array)d=i.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)d=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:f,type:d,bytesPerElement:l.BYTES_PER_ELEMENT,version:a.version,size:h}}function n(a,c,l){let u=c.array,h=c.updateRanges;if(i.bindBuffer(l,a),h.length===0)i.bufferSubData(l,0,u);else{h.sort((d,p)=>d.start-p.start);let f=0;for(let d=1;d<h.length;d++){let p=h[f],x=h[d];x.start<=p.start+p.count+1?p.count=Math.max(p.count,x.start+x.count-p.start):(++f,h[f]=x)}h.length=f+1;for(let d=0,p=h.length;d<p;d++){let x=h[d];i.bufferSubData(l,x.start*u.BYTES_PER_ELEMENT,u,x.start,x.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),t.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);let c=t.get(a);c&&(i.deleteBuffer(c.buffer),t.delete(a))}function o(a,c){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let u=t.get(a);(!u||u.version<a.version)&&t.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let l=t.get(a);if(l===void 0)t.set(a,e(a,c));else if(l.version<a.version){if(l.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(l.buffer,a,c),l.version=a.version}}return{get:s,remove:r,update:o}}var nr=class i extends an{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};let r=t/2,o=e/2,a=Math.floor(n),c=Math.floor(s),l=a+1,u=c+1,h=t/a,f=e/c,d=[],p=[],x=[],g=[];for(let m=0;m<u;m++){let b=m*f-o;for(let v=0;v<l;v++){let y=v*h-r;p.push(y,-b,0),x.push(0,0,1),g.push(v/a),g.push(1-m/c)}}for(let m=0;m<c;m++)for(let b=0;b<a;b++){let v=b+l*m,y=b+l*(m+1),R=b+1+l*(m+1),C=b+1+l*m;d.push(v,y,C),d.push(y,R,C)}this.setIndex(d),this.setAttribute("position",new Ce(p,3)),this.setAttribute("normal",new Ce(x,3)),this.setAttribute("uv",new Ce(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.widthSegments,t.heightSegments)}},s0=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,r0=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,o0=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,a0=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,c0=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,l0=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,h0=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,u0=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,f0=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec3 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 ).rgb;
	}
#endif`,d0=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,p0=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,m0=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,g0=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,x0=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,_0=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,v0=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,y0=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,M0=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,b0=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,S0=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,w0=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,E0=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,T0=`#if defined( USE_COLOR_ALPHA )
	vColor = vec4( 1.0 );
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec3( 1.0 );
#endif
#ifdef USE_COLOR
	vColor *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.xyz *= instanceColor.xyz;
#endif
#ifdef USE_BATCHING_COLOR
	vec3 batchingColor = getBatchingColor( getIndirectIndex( gl_DrawID ) );
	vColor.xyz *= batchingColor.xyz;
#endif`,A0=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
vec3 inverseTransformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( vec4( dir, 0.0 ) * matrix ).xyz );
}
mat3 transposeMat3( const in mat3 m ) {
	mat3 tmp;
	tmp[ 0 ] = vec3( m[ 0 ].x, m[ 1 ].x, m[ 2 ].x );
	tmp[ 1 ] = vec3( m[ 0 ].y, m[ 1 ].y, m[ 2 ].y );
	tmp[ 2 ] = vec3( m[ 0 ].z, m[ 1 ].z, m[ 2 ].z );
	return tmp;
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,C0=`#ifdef ENVMAP_TYPE_CUBE_UV
	#define cubeUV_minMipLevel 4.0
	#define cubeUV_minTileSize 16.0
	float getFace( vec3 direction ) {
		vec3 absDirection = abs( direction );
		float face = - 1.0;
		if ( absDirection.x > absDirection.z ) {
			if ( absDirection.x > absDirection.y )
				face = direction.x > 0.0 ? 0.0 : 3.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		} else {
			if ( absDirection.z > absDirection.y )
				face = direction.z > 0.0 ? 2.0 : 5.0;
			else
				face = direction.y > 0.0 ? 1.0 : 4.0;
		}
		return face;
	}
	vec2 getUV( vec3 direction, float face ) {
		vec2 uv;
		if ( face == 0.0 ) {
			uv = vec2( direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 1.0 ) {
			uv = vec2( - direction.x, - direction.z ) / abs( direction.y );
		} else if ( face == 2.0 ) {
			uv = vec2( - direction.x, direction.y ) / abs( direction.z );
		} else if ( face == 3.0 ) {
			uv = vec2( - direction.z, direction.y ) / abs( direction.x );
		} else if ( face == 4.0 ) {
			uv = vec2( - direction.x, direction.z ) / abs( direction.y );
		} else {
			uv = vec2( direction.x, direction.y ) / abs( direction.z );
		}
		return 0.5 * ( uv + 1.0 );
	}
	vec3 bilinearCubeUV( sampler2D envMap, vec3 direction, float mipInt ) {
		float face = getFace( direction );
		float filterInt = max( cubeUV_minMipLevel - mipInt, 0.0 );
		mipInt = max( mipInt, cubeUV_minMipLevel );
		float faceSize = exp2( mipInt );
		highp vec2 uv = getUV( direction, face ) * ( faceSize - 2.0 ) + 1.0;
		if ( face > 2.0 ) {
			uv.y += faceSize;
			face -= 3.0;
		}
		uv.x += face * faceSize;
		uv.x += filterInt * 3.0 * cubeUV_minTileSize;
		uv.y += 4.0 * ( exp2( CUBEUV_MAX_MIP ) - faceSize );
		uv.x *= CUBEUV_TEXEL_WIDTH;
		uv.y *= CUBEUV_TEXEL_HEIGHT;
		#ifdef texture2DGradEXT
			return texture2DGradEXT( envMap, uv, vec2( 0.0 ), vec2( 0.0 ) ).rgb;
		#else
			return texture2D( envMap, uv ).rgb;
		#endif
	}
	#define cubeUV_r0 1.0
	#define cubeUV_m0 - 2.0
	#define cubeUV_r1 0.8
	#define cubeUV_m1 - 1.0
	#define cubeUV_r4 0.4
	#define cubeUV_m4 2.0
	#define cubeUV_r5 0.305
	#define cubeUV_m5 3.0
	#define cubeUV_r6 0.21
	#define cubeUV_m6 4.0
	float roughnessToMip( float roughness ) {
		float mip = 0.0;
		if ( roughness >= cubeUV_r1 ) {
			mip = ( cubeUV_r0 - roughness ) * ( cubeUV_m1 - cubeUV_m0 ) / ( cubeUV_r0 - cubeUV_r1 ) + cubeUV_m0;
		} else if ( roughness >= cubeUV_r4 ) {
			mip = ( cubeUV_r1 - roughness ) * ( cubeUV_m4 - cubeUV_m1 ) / ( cubeUV_r1 - cubeUV_r4 ) + cubeUV_m1;
		} else if ( roughness >= cubeUV_r5 ) {
			mip = ( cubeUV_r4 - roughness ) * ( cubeUV_m5 - cubeUV_m4 ) / ( cubeUV_r4 - cubeUV_r5 ) + cubeUV_m4;
		} else if ( roughness >= cubeUV_r6 ) {
			mip = ( cubeUV_r5 - roughness ) * ( cubeUV_m6 - cubeUV_m5 ) / ( cubeUV_r5 - cubeUV_r6 ) + cubeUV_m5;
		} else {
			mip = - 2.0 * log2( 1.16 * roughness );		}
		return mip;
	}
	vec4 textureCubeUV( sampler2D envMap, vec3 sampleDir, float roughness ) {
		float mip = clamp( roughnessToMip( roughness ), cubeUV_m0, CUBEUV_MAX_MIP );
		float mipF = fract( mip );
		float mipInt = floor( mip );
		vec3 color0 = bilinearCubeUV( envMap, sampleDir, mipInt );
		if ( mipF == 0.0 ) {
			return vec4( color0, 1.0 );
		} else {
			vec3 color1 = bilinearCubeUV( envMap, sampleDir, mipInt + 1.0 );
			return vec4( mix( color0, color1, mipF ), 1.0 );
		}
	}
#endif`,R0=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
	#ifdef FLIP_SIDED
		transformedTangent = - transformedTangent;
	#endif
#endif`,P0=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,I0=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,L0=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,U0=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,D0="gl_FragColor = linearToOutputTexel( gl_FragColor );",N0=`
const mat3 LINEAR_SRGB_TO_LINEAR_DISPLAY_P3 = mat3(
	vec3( 0.8224621, 0.177538, 0.0 ),
	vec3( 0.0331941, 0.9668058, 0.0 ),
	vec3( 0.0170827, 0.0723974, 0.9105199 )
);
const mat3 LINEAR_DISPLAY_P3_TO_LINEAR_SRGB = mat3(
	vec3( 1.2249401, - 0.2249404, 0.0 ),
	vec3( - 0.0420569, 1.0420571, 0.0 ),
	vec3( - 0.0196376, - 0.0786361, 1.0982735 )
);
vec4 LinearSRGBToLinearDisplayP3( in vec4 value ) {
	return vec4( value.rgb * LINEAR_SRGB_TO_LINEAR_DISPLAY_P3, value.a );
}
vec4 LinearDisplayP3ToLinearSRGB( in vec4 value ) {
	return vec4( value.rgb * LINEAR_DISPLAY_P3_TO_LINEAR_SRGB, value.a );
}
vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,F0=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * vec3( flipEnvMap * reflectVec.x, reflectVec.yz ) );
	#else
		vec4 envColor = vec4( 0.0 );
	#endif
	#ifdef ENVMAP_BLENDING_MULTIPLY
		outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_MIX )
		outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
	#elif defined( ENVMAP_BLENDING_ADD )
		outgoingLight += envColor.xyz * specularStrength * reflectivity;
	#endif
#endif`,O0=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,z0=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,B0=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,k0=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,V0=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,H0=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,G0=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,W0=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,X0=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,q0=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Y0=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Z0=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,J0=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif`,K0=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 worldNormal = inverseTransformDirection( normal, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * worldNormal, 1.0 );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_CUBE_UV
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, roughness * roughness) );
			reflectVec = inverseTransformDirection( reflectVec, viewMatrix );
			vec4 envMapColor = textureCubeUV( envMap, envMapRotation * reflectVec, roughness );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_CUBE_UV
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
#endif`,$0=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,j0=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Q0=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,tm=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,em=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb * ( 1.0 - metalnessFactor );
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.0525 );material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = mix( min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = mix( vec3( 0.04 ), diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.0525 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.07, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,nm=`struct PhysicalMaterial {
	vec3 diffuseColor;
	float roughness;
	vec3 specularColor;
	float specularF90;
	float dispersion;
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		float v = 0.5 / ( gv + gl );
		return saturate(v);
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = material.clearcoatRoughness;
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColor;
	float f90 = material.specularF90;
	float roughness = material.roughness;
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float V = V_GGX_SmithCorrelated_Anisotropic( material.alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( material.alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transposeMat3( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float a = roughness < 0.25 ? -339.2 * r2 + 161.4 * roughness - 25.9 : -8.48 * r2 + 14.3 * roughness - 9.95;
	float b = roughness < 0.25 ? 44.0 * r2 - 23.7 * roughness + 3.26 : 1.97 * r2 - 3.27 * roughness + 0.72;
	float DG = exp( a * dotNV + b ) + ( roughness < 0.25 ? 0.0 : 0.1 * ( roughness - 0.25 ) );
	return saturate( DG * RECIPROCAL_PI );
}
vec2 DFGApprox( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	const vec4 c0 = vec4( - 1, - 0.0275, - 0.572, 0.022 );
	const vec4 c1 = vec4( 1, 0.0425, 1.04, - 0.04 );
	vec4 r = roughness * c0 + c1;
	float a004 = min( r.x * r.x, exp2( - 9.28 * dotNV ) ) * r.x + r.y;
	vec2 fab = vec2( - 1.04, 1.04 ) * a004 + r.zw;
	return fab;
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	vec2 fab = DFGApprox( normal, viewDir, roughness );
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColor * t2.x + ( vec3( 1.0 ) - material.specularColor ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseColor * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
	#endif
	reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
	#endif
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.iridescence, material.iridescenceFresnel, material.roughness, singleScattering, multiScattering );
	#else
		computeMultiscattering( geometryNormal, geometryViewDir, material.specularColor, material.specularF90, material.roughness, singleScattering, multiScattering );
	#endif
	vec3 totalScattering = singleScattering + multiScattering;
	vec3 diffuse = material.diffuseColor * ( 1.0 - max( max( totalScattering.r, totalScattering.g ), totalScattering.b ) );
	reflectedLight.indirectSpecular += radiance * singleScattering;
	reflectedLight.indirectSpecular += multiScattering * cosineWeightedIrradiance;
	reflectedLight.indirectDiffuse += diffuse * cosineWeightedIrradiance;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,im=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		material.iridescenceFresnel = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		material.iridescenceF0 = Schlick_to_F0( material.iridescenceFresnel, 1.0, dotNVi );
	}
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,sm=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD ) && defined( ENVMAP_TYPE_CUBE_UV )
		iblIrradiance += getIBLIrradiance( geometryNormal );
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		radiance += getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,rm=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,om=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,am=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,cm=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,lm=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,hm=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = vec4( mix( pow( sampledDiffuseColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), sampledDiffuseColor.rgb * 0.0773993808, vec3( lessThanEqual( sampledDiffuseColor.rgb, vec3( 0.04045 ) ) ) ), sampledDiffuseColor.w );
	
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,um=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,fm=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,dm=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,pm=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,mm=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,gm=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,xm=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,_m=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,vm=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,ym=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Mm=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#if defined( DOUBLE_SIDED ) && ! defined( FLAT_SHADED )
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,bm=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,Sm=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,wm=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Em=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Tm=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,Am=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Cm=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Rm=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Pm=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Im=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Lm=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return depth * ( near - far ) - near;
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	return ( near * far ) / ( ( far - near ) * depth - far );
}`,Um=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Dm=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Nm=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Fm=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Om=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,zm=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Bm=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform sampler2D pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	float texture2DCompare( sampler2D depths, vec2 uv, float compare ) {
		return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );
	}
	vec2 texture2DDistribution( sampler2D shadow, vec2 uv ) {
		return unpackRGBATo2Half( texture2D( shadow, uv ) );
	}
	float VSMShadow (sampler2D shadow, vec2 uv, float compare ){
		float occlusion = 1.0;
		vec2 distribution = texture2DDistribution( shadow, uv );
		float hard_shadow = step( compare , distribution.x );
		if (hard_shadow != 1.0 ) {
			float distance = compare - distribution.x ;
			float variance = max( 0.00000, distribution.y * distribution.y );
			float softness_probability = variance / (variance + distance * distance );			softness_probability = clamp( ( softness_probability - 0.3 ) / ( 0.95 - 0.3 ), 0.0, 1.0 );			occlusion = clamp( max( hard_shadow, softness_probability ), 0.0, 1.0 );
		}
		return occlusion;
	}
	float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		float shadow = 1.0;
		shadowCoord.xyz /= shadowCoord.w;
		shadowCoord.z += shadowBias;
		bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
		bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
		if ( frustumTest ) {
		#if defined( SHADOWMAP_TYPE_PCF )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx0 = - texelSize.x * shadowRadius;
			float dy0 = - texelSize.y * shadowRadius;
			float dx1 = + texelSize.x * shadowRadius;
			float dy1 = + texelSize.y * shadowRadius;
			float dx2 = dx0 / 2.0;
			float dy2 = dy0 / 2.0;
			float dx3 = dx1 / 2.0;
			float dy3 = dy1 / 2.0;
			shadow = (
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy2 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx2, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx3, dy3 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( 0.0, dy1 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, shadowCoord.xy + vec2( dx1, dy1 ), shadowCoord.z )
			) * ( 1.0 / 17.0 );
		#elif defined( SHADOWMAP_TYPE_PCF_SOFT )
			vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
			float dx = texelSize.x;
			float dy = texelSize.y;
			vec2 uv = shadowCoord.xy;
			vec2 f = fract( uv * shadowMapSize + 0.5 );
			uv -= f * texelSize;
			shadow = (
				texture2DCompare( shadowMap, uv, shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( dx, 0.0 ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + vec2( 0.0, dy ), shadowCoord.z ) +
				texture2DCompare( shadowMap, uv + texelSize, shadowCoord.z ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, 0.0 ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 0.0 ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( -dx, dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, dy ), shadowCoord.z ),
					 f.x ) +
				mix( texture2DCompare( shadowMap, uv + vec2( 0.0, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( 0.0, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( texture2DCompare( shadowMap, uv + vec2( dx, -dy ), shadowCoord.z ),
					 texture2DCompare( shadowMap, uv + vec2( dx, 2.0 * dy ), shadowCoord.z ),
					 f.y ) +
				mix( mix( texture2DCompare( shadowMap, uv + vec2( -dx, -dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, -dy ), shadowCoord.z ),
						  f.x ),
					 mix( texture2DCompare( shadowMap, uv + vec2( -dx, 2.0 * dy ), shadowCoord.z ),
						  texture2DCompare( shadowMap, uv + vec2( 2.0 * dx, 2.0 * dy ), shadowCoord.z ),
						  f.x ),
					 f.y )
			) * ( 1.0 / 9.0 );
		#elif defined( SHADOWMAP_TYPE_VSM )
			shadow = VSMShadow( shadowMap, shadowCoord.xy, shadowCoord.z );
		#else
			shadow = texture2DCompare( shadowMap, shadowCoord.xy, shadowCoord.z );
		#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	vec2 cubeToUV( vec3 v, float texelSizeY ) {
		vec3 absV = abs( v );
		float scaleToCube = 1.0 / max( absV.x, max( absV.y, absV.z ) );
		absV *= scaleToCube;
		v *= scaleToCube * ( 1.0 - 2.0 * texelSizeY );
		vec2 planar = v.xy;
		float almostATexel = 1.5 * texelSizeY;
		float almostOne = 1.0 - almostATexel;
		if ( absV.z >= almostOne ) {
			if ( v.z > 0.0 )
				planar.x = 4.0 - v.x;
		} else if ( absV.x >= almostOne ) {
			float signX = sign( v.x );
			planar.x = v.z * signX + 2.0 * signX;
		} else if ( absV.y >= almostOne ) {
			float signY = sign( v.y );
			planar.x = v.x + 2.0 * signY + 2.0;
			planar.y = v.z * signY - 2.0;
		}
		return vec2( 0.125, 0.25 ) * planar + vec2( 0.375, 0.75 );
	}
	float getPointShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		
		float lightToPositionLength = length( lightToPosition );
		if ( lightToPositionLength - shadowCameraFar <= 0.0 && lightToPositionLength - shadowCameraNear >= 0.0 ) {
			float dp = ( lightToPositionLength - shadowCameraNear ) / ( shadowCameraFar - shadowCameraNear );			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			vec2 texelSize = vec2( 1.0 ) / ( shadowMapSize * vec2( 4.0, 2.0 ) );
			#if defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_PCF_SOFT ) || defined( SHADOWMAP_TYPE_VSM )
				vec2 offset = vec2( - 1, 1 ) * shadowRadius * texelSize.y;
				shadow = (
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yyx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxy, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.xxx, texelSize.y ), dp ) +
					texture2DCompare( shadowMap, cubeToUV( bd3D + offset.yxx, texelSize.y ), dp )
				) * ( 1.0 / 9.0 );
			#else
				shadow = texture2DCompare( shadowMap, cubeToUV( bd3D, texelSize.y ), dp );
			#endif
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
#endif`,km=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,Vm=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	vec3 shadowWorldNormal = inverseTransformDirection( transformedNormal, viewMatrix );
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Hm=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Gm=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Wm=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Xm=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,qm=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Ym=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Zm=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Jm=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,Km=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,$m=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = inverseTransformDirection( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseColor, material.specularColor, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,jm=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
		
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
		
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		
		#else
		
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Qm=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,tg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,eg=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,ng=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,ig=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,sg=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,rg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,og=`#ifdef ENVMAP_TYPE_CUBE
	uniform samplerCube envMap;
#elif defined( ENVMAP_TYPE_CUBE_UV )
	uniform sampler2D envMap;
#endif
uniform float flipEnvMap;
uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <cube_uv_reflection_fragment>
void main() {
	#ifdef ENVMAP_TYPE_CUBE
		vec4 texColor = textureCube( envMap, backgroundRotation * vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) );
	#elif defined( ENVMAP_TYPE_CUBE_UV )
		vec4 texColor = textureCubeUV( envMap, backgroundRotation * vWorldDirection, backgroundBlurriness );
	#else
		vec4 texColor = vec4( 0.0, 0.0, 0.0, 1.0 );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,ag=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cg=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,lg=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,hg=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	float fragCoordZ = 0.5 * vHighPrecisionZW[0] / vHighPrecisionZW[1] + 0.5;
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,ug=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,fg=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main () {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = packDepthToRGBA( dist );
}`,dg=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,pg=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,mg=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,gg=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,xg=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,_g=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,vg=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,yg=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Mg=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,bg=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Sg=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,wg=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <packing>
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( packNormalToRGB( normal ), diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,Eg=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Tg=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Ag=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,Cg=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <cube_uv_reflection_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
		float sheenEnergyComp = 1.0 - 0.157 * max3( material.sheenColor );
		outgoingLight = outgoingLight * sheenEnergyComp + sheenSpecularDirect + sheenSpecularIndirect;
	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Rg=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Pg=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <packing>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Ig=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Lg=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Ug=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Dg=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <packing>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Ng=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Fg=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,ie={alphahash_fragment:s0,alphahash_pars_fragment:r0,alphamap_fragment:o0,alphamap_pars_fragment:a0,alphatest_fragment:c0,alphatest_pars_fragment:l0,aomap_fragment:h0,aomap_pars_fragment:u0,batching_pars_vertex:f0,batching_vertex:d0,begin_vertex:p0,beginnormal_vertex:m0,bsdfs:g0,iridescence_fragment:x0,bumpmap_pars_fragment:_0,clipping_planes_fragment:v0,clipping_planes_pars_fragment:y0,clipping_planes_pars_vertex:M0,clipping_planes_vertex:b0,color_fragment:S0,color_pars_fragment:w0,color_pars_vertex:E0,color_vertex:T0,common:A0,cube_uv_reflection_fragment:C0,defaultnormal_vertex:R0,displacementmap_pars_vertex:P0,displacementmap_vertex:I0,emissivemap_fragment:L0,emissivemap_pars_fragment:U0,colorspace_fragment:D0,colorspace_pars_fragment:N0,envmap_fragment:F0,envmap_common_pars_fragment:O0,envmap_pars_fragment:z0,envmap_pars_vertex:B0,envmap_physical_pars_fragment:K0,envmap_vertex:k0,fog_vertex:V0,fog_pars_vertex:H0,fog_fragment:G0,fog_pars_fragment:W0,gradientmap_pars_fragment:X0,lightmap_pars_fragment:q0,lights_lambert_fragment:Y0,lights_lambert_pars_fragment:Z0,lights_pars_begin:J0,lights_toon_fragment:$0,lights_toon_pars_fragment:j0,lights_phong_fragment:Q0,lights_phong_pars_fragment:tm,lights_physical_fragment:em,lights_physical_pars_fragment:nm,lights_fragment_begin:im,lights_fragment_maps:sm,lights_fragment_end:rm,logdepthbuf_fragment:om,logdepthbuf_pars_fragment:am,logdepthbuf_pars_vertex:cm,logdepthbuf_vertex:lm,map_fragment:hm,map_pars_fragment:um,map_particle_fragment:fm,map_particle_pars_fragment:dm,metalnessmap_fragment:pm,metalnessmap_pars_fragment:mm,morphinstance_vertex:gm,morphcolor_vertex:xm,morphnormal_vertex:_m,morphtarget_pars_vertex:vm,morphtarget_vertex:ym,normal_fragment_begin:Mm,normal_fragment_maps:bm,normal_pars_fragment:Sm,normal_pars_vertex:wm,normal_vertex:Em,normalmap_pars_fragment:Tm,clearcoat_normal_fragment_begin:Am,clearcoat_normal_fragment_maps:Cm,clearcoat_pars_fragment:Rm,iridescence_pars_fragment:Pm,opaque_fragment:Im,packing:Lm,premultiplied_alpha_fragment:Um,project_vertex:Dm,dithering_fragment:Nm,dithering_pars_fragment:Fm,roughnessmap_fragment:Om,roughnessmap_pars_fragment:zm,shadowmap_pars_fragment:Bm,shadowmap_pars_vertex:km,shadowmap_vertex:Vm,shadowmask_pars_fragment:Hm,skinbase_vertex:Gm,skinning_pars_vertex:Wm,skinning_vertex:Xm,skinnormal_vertex:qm,specularmap_fragment:Ym,specularmap_pars_fragment:Zm,tonemapping_fragment:Jm,tonemapping_pars_fragment:Km,transmission_fragment:$m,transmission_pars_fragment:jm,uv_pars_fragment:Qm,uv_pars_vertex:tg,uv_vertex:eg,worldpos_vertex:ng,background_vert:ig,background_frag:sg,backgroundCube_vert:rg,backgroundCube_frag:og,cube_vert:ag,cube_frag:cg,depth_vert:lg,depth_frag:hg,distanceRGBA_vert:ug,distanceRGBA_frag:fg,equirect_vert:dg,equirect_frag:pg,linedashed_vert:mg,linedashed_frag:gg,meshbasic_vert:xg,meshbasic_frag:_g,meshlambert_vert:vg,meshlambert_frag:yg,meshmatcap_vert:Mg,meshmatcap_frag:bg,meshnormal_vert:Sg,meshnormal_frag:wg,meshphong_vert:Eg,meshphong_frag:Tg,meshphysical_vert:Ag,meshphysical_frag:Cg,meshtoon_vert:Rg,meshtoon_frag:Pg,points_vert:Ig,points_frag:Lg,shadow_vert:Ug,shadow_frag:Dg,sprite_vert:Ng,sprite_frag:Fg},dt={common:{diffuse:{value:new Bt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new se},alphaMap:{value:null},alphaMapTransform:{value:new se},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new se}},envmap:{envMap:{value:null},envMapRotation:{value:new se},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new se}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new se}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new se},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new se},normalScale:{value:new st(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new se},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new se}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new se}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new se}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Bt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new Bt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new se},alphaTest:{value:0},uvTransform:{value:new se}},sprite:{diffuse:{value:new Bt(16777215)},opacity:{value:1},center:{value:new st(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new se},alphaMap:{value:null},alphaMapTransform:{value:new se},alphaTest:{value:0}}},li={basic:{uniforms:Mn([dt.common,dt.specularmap,dt.envmap,dt.aomap,dt.lightmap,dt.fog]),vertexShader:ie.meshbasic_vert,fragmentShader:ie.meshbasic_frag},lambert:{uniforms:Mn([dt.common,dt.specularmap,dt.envmap,dt.aomap,dt.lightmap,dt.emissivemap,dt.bumpmap,dt.normalmap,dt.displacementmap,dt.fog,dt.lights,{emissive:{value:new Bt(0)}}]),vertexShader:ie.meshlambert_vert,fragmentShader:ie.meshlambert_frag},phong:{uniforms:Mn([dt.common,dt.specularmap,dt.envmap,dt.aomap,dt.lightmap,dt.emissivemap,dt.bumpmap,dt.normalmap,dt.displacementmap,dt.fog,dt.lights,{emissive:{value:new Bt(0)},specular:{value:new Bt(1118481)},shininess:{value:30}}]),vertexShader:ie.meshphong_vert,fragmentShader:ie.meshphong_frag},standard:{uniforms:Mn([dt.common,dt.envmap,dt.aomap,dt.lightmap,dt.emissivemap,dt.bumpmap,dt.normalmap,dt.displacementmap,dt.roughnessmap,dt.metalnessmap,dt.fog,dt.lights,{emissive:{value:new Bt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:ie.meshphysical_vert,fragmentShader:ie.meshphysical_frag},toon:{uniforms:Mn([dt.common,dt.aomap,dt.lightmap,dt.emissivemap,dt.bumpmap,dt.normalmap,dt.displacementmap,dt.gradientmap,dt.fog,dt.lights,{emissive:{value:new Bt(0)}}]),vertexShader:ie.meshtoon_vert,fragmentShader:ie.meshtoon_frag},matcap:{uniforms:Mn([dt.common,dt.bumpmap,dt.normalmap,dt.displacementmap,dt.fog,{matcap:{value:null}}]),vertexShader:ie.meshmatcap_vert,fragmentShader:ie.meshmatcap_frag},points:{uniforms:Mn([dt.points,dt.fog]),vertexShader:ie.points_vert,fragmentShader:ie.points_frag},dashed:{uniforms:Mn([dt.common,dt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:ie.linedashed_vert,fragmentShader:ie.linedashed_frag},depth:{uniforms:Mn([dt.common,dt.displacementmap]),vertexShader:ie.depth_vert,fragmentShader:ie.depth_frag},normal:{uniforms:Mn([dt.common,dt.bumpmap,dt.normalmap,dt.displacementmap,{opacity:{value:1}}]),vertexShader:ie.meshnormal_vert,fragmentShader:ie.meshnormal_frag},sprite:{uniforms:Mn([dt.sprite,dt.fog]),vertexShader:ie.sprite_vert,fragmentShader:ie.sprite_frag},background:{uniforms:{uvTransform:{value:new se},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:ie.background_vert,fragmentShader:ie.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new se}},vertexShader:ie.backgroundCube_vert,fragmentShader:ie.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:ie.cube_vert,fragmentShader:ie.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:ie.equirect_vert,fragmentShader:ie.equirect_frag},distanceRGBA:{uniforms:Mn([dt.common,dt.displacementmap,{referencePosition:{value:new I},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:ie.distanceRGBA_vert,fragmentShader:ie.distanceRGBA_frag},shadow:{uniforms:Mn([dt.lights,dt.fog,{color:{value:new Bt(0)},opacity:{value:1}}]),vertexShader:ie.shadow_vert,fragmentShader:ie.shadow_frag}};li.physical={uniforms:Mn([li.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new se},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new se},clearcoatNormalScale:{value:new st(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new se},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new se},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new se},sheen:{value:0},sheenColor:{value:new Bt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new se},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new se},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new se},transmissionSamplerSize:{value:new st},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new se},attenuationDistance:{value:0},attenuationColor:{value:new Bt(0)},specularColor:{value:new Bt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new se},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new se},anisotropyVector:{value:new st},anisotropyMap:{value:null},anisotropyMapTransform:{value:new se}}]),vertexShader:ie.meshphysical_vert,fragmentShader:ie.meshphysical_frag};var Mo={r:0,b:0,g:0},ds=new on,Og=new ve;function zg(i,t,e,n,s,r,o){let a=new Bt(0),c=r===!0?0:1,l,u,h=null,f=0,d=null;function p(b){let v=b.isScene===!0?b.background:null;return v&&v.isTexture&&(v=(b.backgroundBlurriness>0?e:t).get(v)),v}function x(b){let v=!1,y=p(b);y===null?m(a,c):y&&y.isColor&&(m(y,1),v=!0);let R=i.xr.getEnvironmentBlendMode();R==="additive"?n.buffers.color.setClear(0,0,0,1,o):R==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,o),(i.autoClear||v)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function g(b,v){let y=p(v);y&&(y.isCubeTexture||y.mapping===ga)?(u===void 0&&(u=new de(new ei(1,1,1),new Vn({name:"BackgroundCubeMaterial",uniforms:er(li.backgroundCube.uniforms),vertexShader:li.backgroundCube.vertexShader,fragmentShader:li.backgroundCube.fragmentShader,side:mn,depthTest:!1,depthWrite:!1,fog:!1})),u.geometry.deleteAttribute("normal"),u.geometry.deleteAttribute("uv"),u.onBeforeRender=function(R,C,T){this.matrixWorld.copyPosition(T.matrixWorld)},Object.defineProperty(u.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(u)),ds.copy(v.backgroundRotation),ds.x*=-1,ds.y*=-1,ds.z*=-1,y.isCubeTexture&&y.isRenderTargetTexture===!1&&(ds.y*=-1,ds.z*=-1),u.material.uniforms.envMap.value=y,u.material.uniforms.flipEnvMap.value=y.isCubeTexture&&y.isRenderTargetTexture===!1?-1:1,u.material.uniforms.backgroundBlurriness.value=v.backgroundBlurriness,u.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,u.material.uniforms.backgroundRotation.value.setFromMatrix4(Og.makeRotationFromEuler(ds)),u.material.toneMapped=Te.getTransfer(y.colorSpace)!==De,(h!==y||f!==y.version||d!==i.toneMapping)&&(u.material.needsUpdate=!0,h=y,f=y.version,d=i.toneMapping),u.layers.enableAll(),b.unshift(u,u.geometry,u.material,0,0,null)):y&&y.isTexture&&(l===void 0&&(l=new de(new nr(2,2),new Vn({name:"BackgroundMaterial",uniforms:er(li.background.uniforms),vertexShader:li.background.vertexShader,fragmentShader:li.background.fragmentShader,side:Ki,depthTest:!1,depthWrite:!1,fog:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(l)),l.material.uniforms.t2D.value=y,l.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,l.material.toneMapped=Te.getTransfer(y.colorSpace)!==De,y.matrixAutoUpdate===!0&&y.updateMatrix(),l.material.uniforms.uvTransform.value.copy(y.matrix),(h!==y||f!==y.version||d!==i.toneMapping)&&(l.material.needsUpdate=!0,h=y,f=y.version,d=i.toneMapping),l.layers.enableAll(),b.unshift(l,l.geometry,l.material,0,0,null))}function m(b,v){b.getRGB(Mo,yf(i)),n.buffers.color.setClear(Mo.r,Mo.g,Mo.b,v,o)}return{getClearColor:function(){return a},setClearColor:function(b,v=1){a.set(b),c=v,m(a,c)},getClearAlpha:function(){return c},setClearAlpha:function(b){c=b,m(a,c)},render:x,addToRenderList:g}}function Bg(i,t){let e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=f(null),r=s,o=!1;function a(_,S,z,N,B){let Y=!1,F=h(N,z,S);r!==F&&(r=F,l(r.object)),Y=d(_,N,z,B),Y&&p(_,N,z,B),B!==null&&t.update(B,i.ELEMENT_ARRAY_BUFFER),(Y||o)&&(o=!1,y(_,S,z,N),B!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(B).buffer))}function c(){return i.createVertexArray()}function l(_){return i.bindVertexArray(_)}function u(_){return i.deleteVertexArray(_)}function h(_,S,z){let N=z.wireframe===!0,B=n[_.id];B===void 0&&(B={},n[_.id]=B);let Y=B[S.id];Y===void 0&&(Y={},B[S.id]=Y);let F=Y[N];return F===void 0&&(F=f(c()),Y[N]=F),F}function f(_){let S=[],z=[],N=[];for(let B=0;B<e;B++)S[B]=0,z[B]=0,N[B]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:S,enabledAttributes:z,attributeDivisors:N,object:_,attributes:{},index:null}}function d(_,S,z,N){let B=r.attributes,Y=S.attributes,F=0,Q=z.getAttributes();for(let H in Q)if(Q[H].location>=0){let ct=B[H],lt=Y[H];if(lt===void 0&&(H==="instanceMatrix"&&_.instanceMatrix&&(lt=_.instanceMatrix),H==="instanceColor"&&_.instanceColor&&(lt=_.instanceColor)),ct===void 0||ct.attribute!==lt||lt&&ct.data!==lt.data)return!0;F++}return r.attributesNum!==F||r.index!==N}function p(_,S,z,N){let B={},Y=S.attributes,F=0,Q=z.getAttributes();for(let H in Q)if(Q[H].location>=0){let ct=Y[H];ct===void 0&&(H==="instanceMatrix"&&_.instanceMatrix&&(ct=_.instanceMatrix),H==="instanceColor"&&_.instanceColor&&(ct=_.instanceColor));let lt={};lt.attribute=ct,ct&&ct.data&&(lt.data=ct.data),B[H]=lt,F++}r.attributes=B,r.attributesNum=F,r.index=N}function x(){let _=r.newAttributes;for(let S=0,z=_.length;S<z;S++)_[S]=0}function g(_){m(_,0)}function m(_,S){let z=r.newAttributes,N=r.enabledAttributes,B=r.attributeDivisors;z[_]=1,N[_]===0&&(i.enableVertexAttribArray(_),N[_]=1),B[_]!==S&&(i.vertexAttribDivisor(_,S),B[_]=S)}function b(){let _=r.newAttributes,S=r.enabledAttributes;for(let z=0,N=S.length;z<N;z++)S[z]!==_[z]&&(i.disableVertexAttribArray(z),S[z]=0)}function v(_,S,z,N,B,Y,F){F===!0?i.vertexAttribIPointer(_,S,z,B,Y):i.vertexAttribPointer(_,S,z,N,B,Y)}function y(_,S,z,N){x();let B=N.attributes,Y=z.getAttributes(),F=S.defaultAttributeValues;for(let Q in Y){let H=Y[Q];if(H.location>=0){let ot=B[Q];if(ot===void 0&&(Q==="instanceMatrix"&&_.instanceMatrix&&(ot=_.instanceMatrix),Q==="instanceColor"&&_.instanceColor&&(ot=_.instanceColor)),ot!==void 0){let ct=ot.normalized,lt=ot.itemSize,ee=t.get(ot);if(ee===void 0)continue;let zt=ee.buffer,G=ee.type,et=ee.bytesPerElement,Tt=G===i.INT||G===i.UNSIGNED_INT||ot.gpuType===Kl;if(ot.isInterleavedBufferAttribute){let pt=ot.data,qt=pt.stride,Gt=ot.offset;if(pt.isInstancedInterleavedBuffer){for(let jt=0;jt<H.locationSize;jt++)m(H.location+jt,pt.meshPerAttribute);_.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=pt.meshPerAttribute*pt.count)}else for(let jt=0;jt<H.locationSize;jt++)g(H.location+jt);i.bindBuffer(i.ARRAY_BUFFER,zt);for(let jt=0;jt<H.locationSize;jt++)v(H.location+jt,lt/H.locationSize,G,ct,qt*et,(Gt+lt/H.locationSize*jt)*et,Tt)}else{if(ot.isInstancedBufferAttribute){for(let pt=0;pt<H.locationSize;pt++)m(H.location+pt,ot.meshPerAttribute);_.isInstancedMesh!==!0&&N._maxInstanceCount===void 0&&(N._maxInstanceCount=ot.meshPerAttribute*ot.count)}else for(let pt=0;pt<H.locationSize;pt++)g(H.location+pt);i.bindBuffer(i.ARRAY_BUFFER,zt);for(let pt=0;pt<H.locationSize;pt++)v(H.location+pt,lt/H.locationSize,G,ct,lt*et,lt/H.locationSize*pt*et,Tt)}}else if(F!==void 0){let ct=F[Q];if(ct!==void 0)switch(ct.length){case 2:i.vertexAttrib2fv(H.location,ct);break;case 3:i.vertexAttrib3fv(H.location,ct);break;case 4:i.vertexAttrib4fv(H.location,ct);break;default:i.vertexAttrib1fv(H.location,ct)}}}}b()}function R(){P();for(let _ in n){let S=n[_];for(let z in S){let N=S[z];for(let B in N)u(N[B].object),delete N[B];delete S[z]}delete n[_]}}function C(_){if(n[_.id]===void 0)return;let S=n[_.id];for(let z in S){let N=S[z];for(let B in N)u(N[B].object),delete N[B];delete S[z]}delete n[_.id]}function T(_){for(let S in n){let z=n[S];if(z[_.id]===void 0)continue;let N=z[_.id];for(let B in N)u(N[B].object),delete N[B];delete z[_.id]}}function P(){W(),o=!0,r!==s&&(r=s,l(r.object))}function W(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:P,resetDefaultState:W,dispose:R,releaseStatesOfGeometry:C,releaseStatesOfProgram:T,initAttributes:x,enableAttribute:g,disableUnusedAttributes:b}}function kg(i,t,e){let n;function s(l){n=l}function r(l,u){i.drawArrays(n,l,u),e.update(u,n,1)}function o(l,u,h){h!==0&&(i.drawArraysInstanced(n,l,u,h),e.update(u,n,h))}function a(l,u,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,u,0,h);let d=0;for(let p=0;p<h;p++)d+=u[p];e.update(d,n,1)}function c(l,u,h,f){if(h===0)return;let d=t.get("WEBGL_multi_draw");if(d===null)for(let p=0;p<l.length;p++)o(l[p],u[p],f[p]);else{d.multiDrawArraysInstancedWEBGL(n,l,0,u,0,f,0,h);let p=0;for(let x=0;x<h;x++)p+=u[x];for(let x=0;x<f.length;x++)e.update(p,n,f[x])}}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a,this.renderMultiDrawInstances=c}function Vg(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let T=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(T.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(T){return!(T!==Qn&&n.convert(T)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(T){let P=T===Vr&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(T!==Ii&&n.convert(T)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&T!==hi&&!P)}function c(T){if(T==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";T="mediump"}return T==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=e.precision!==void 0?e.precision:"highp",u=c(l);u!==l&&(console.warn("THREE.WebGLRenderer:",l,"not supported, using",u,"instead."),l=u);let h=e.logarithmicDepthBuffer===!0,f=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control");if(f===!0){let T=t.get("EXT_clip_control");T.clipControlEXT(T.LOWER_LEFT_EXT,T.ZERO_TO_ONE_EXT)}let d=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),p=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=i.getParameter(i.MAX_TEXTURE_SIZE),g=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),m=i.getParameter(i.MAX_VERTEX_ATTRIBS),b=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),v=i.getParameter(i.MAX_VARYING_VECTORS),y=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),R=p>0,C=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:a,precision:l,logarithmicDepthBuffer:h,reverseDepthBuffer:f,maxTextures:d,maxVertexTextures:p,maxTextureSize:x,maxCubemapSize:g,maxAttributes:m,maxVertexUniforms:b,maxVaryings:v,maxFragmentUniforms:y,vertexTextures:R,maxSamples:C}}function Hg(i){let t=this,e=null,n=0,s=!1,r=!1,o=new $n,a=new se,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(h,f){let d=h.length!==0||f||n!==0||s;return s=f,n=h.length,d},this.beginShadows=function(){r=!0,u(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(h,f){e=u(h,f,0)},this.setState=function(h,f,d){let p=h.clippingPlanes,x=h.clipIntersection,g=h.clipShadows,m=i.get(h);if(!s||p===null||p.length===0||r&&!g)r?u(null):l();else{let b=r?0:n,v=b*4,y=m.clippingState||null;c.value=y,y=u(p,f,v,d);for(let R=0;R!==v;++R)y[R]=e[R];m.clippingState=y,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=b}};function l(){c.value!==e&&(c.value=e,c.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function u(h,f,d,p){let x=h!==null?h.length:0,g=null;if(x!==0){if(g=c.value,p!==!0||g===null){let m=d+x*4,b=f.matrixWorldInverse;a.getNormalMatrix(b),(g===null||g.length<m)&&(g=new Float32Array(m));for(let v=0,y=d;v!==x;++v,y+=4)o.copy(h[v]).applyMatrix4(b,a),o.normal.toArray(g,y),g[y+3]=o.constant}c.value=g,c.needsUpdate=!0}return t.numPlanes=x,t.numIntersection=0,g}}function Gg(i){let t=new WeakMap;function e(o,a){return a===Uc?o.mapping=$s:a===Dc&&(o.mapping=js),o}function n(o){if(o&&o.isTexture){let a=o.mapping;if(a===Uc||a===Dc)if(t.has(o)){let c=t.get(o).texture;return e(c,o.mapping)}else{let c=o.image;if(c&&c.height>0){let l=new ml(c.height);return l.fromEquirectangularTexture(i,o),t.set(o,l),o.addEventListener("dispose",s),e(l.texture,o.mapping)}else return null}}return o}function s(o){let a=o.target;a.removeEventListener("dispose",s);let c=t.get(a);c!==void 0&&(t.delete(a),c.dispose())}function r(){t=new WeakMap}return{get:n,dispose:r}}var Zo=class extends qo{constructor(t=-1,e=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-t,o=n+t,a=s+e,c=s-e;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,o=r+l*this.view.width,a-=u*this.view.offsetY,c=a-u*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,c,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},Ws=4,Eu=[.125,.215,.35,.446,.526,.582],_s=20,pc=new Zo,Tu=new Bt,mc=null,gc=0,xc=0,_c=!1,ms=(1+Math.sqrt(5))/2,Hs=1/ms,Au=[new I(-ms,Hs,0),new I(ms,Hs,0),new I(-Hs,0,ms),new I(Hs,0,ms),new I(0,ms,-Hs),new I(0,ms,Hs),new I(-1,1,-1),new I(1,1,-1),new I(-1,1,1),new I(1,1,1)],ir=class{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,s=100){mc=this._renderer.getRenderTarget(),gc=this._renderer.getActiveCubeFace(),xc=this._renderer.getActiveMipmapLevel(),_c=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);let r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(t,n,s,r),e>0&&this._blur(r,0,0,e),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Pu(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Ru(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(mc,gc,xc),this._renderer.xr.enabled=_c,t.scissorTest=!1,bo(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===$s||t.mapping===js?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),mc=this._renderer.getRenderTarget(),gc=this._renderer.getActiveCubeFace(),xc=this._renderer.getActiveMipmapLevel(),_c=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:jn,minFilter:jn,generateMipmaps:!1,type:Vr,format:Qn,colorSpace:es,depthBuffer:!1},s=Cu(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Cu(t,e,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=Wg(r)),this._blurMaterial=Xg(r,t,e)}return s}_compileMaterial(t){let e=new de(this._lodPlanes[0],t);this._renderer.compile(e,pc)}_sceneToCubeUV(t,e,n,s){let a=new bn(90,1,e,n),c=[1,-1,1,1,1,1],l=[1,1,1,-1,-1,-1],u=this._renderer,h=u.autoClear,f=u.toneMapping;u.getClearColor(Tu),u.toneMapping=Zi,u.autoClear=!1;let d=new ti({name:"PMREM.Background",side:mn,depthWrite:!1,depthTest:!1}),p=new de(new ei,d),x=!1,g=t.background;g?g.isColor&&(d.color.copy(g),t.background=null,x=!0):(d.color.copy(Tu),x=!0);for(let m=0;m<6;m++){let b=m%3;b===0?(a.up.set(0,c[m],0),a.lookAt(l[m],0,0)):b===1?(a.up.set(0,0,c[m]),a.lookAt(0,l[m],0)):(a.up.set(0,c[m],0),a.lookAt(0,0,l[m]));let v=this._cubeSize;bo(s,b*v,m>2?v:0,v,v),u.setRenderTarget(s),x&&u.render(p,a),u.render(t,a)}p.geometry.dispose(),p.material.dispose(),u.toneMapping=f,u.autoClear=h,t.background=g}_textureToCubeUV(t,e){let n=this._renderer,s=t.mapping===$s||t.mapping===js;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=Pu()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Ru());let r=s?this._cubemapMaterial:this._equirectMaterial,o=new de(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=t;let c=this._cubeSize;bo(e,0,0,3*c,2*c),n.setRenderTarget(e),n.render(o,pc)}_applyPMREM(t){let e=this._renderer,n=e.autoClear;e.autoClear=!1;let s=this._lodPlanes.length;for(let r=1;r<s;r++){let o=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),a=Au[(s-r-1)%Au.length];this._blur(t,r-1,r,o,a)}e.autoClear=n}_blur(t,e,n,s,r){let o=this._pingPongRenderTarget;this._halfBlur(t,o,e,n,s,"latitudinal",r),this._halfBlur(o,t,n,n,s,"longitudinal",r)}_halfBlur(t,e,n,s,r,o,a){let c=this._renderer,l=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let u=3,h=new de(this._lodPlanes[s],l),f=l.uniforms,d=this._sizeLods[n]-1,p=isFinite(r)?Math.PI/(2*d):2*Math.PI/(2*_s-1),x=r/p,g=isFinite(r)?1+Math.floor(u*x):_s;g>_s&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${g} samples when the maximum is set to ${_s}`);let m=[],b=0;for(let T=0;T<_s;++T){let P=T/x,W=Math.exp(-P*P/2);m.push(W),T===0?b+=W:T<g&&(b+=2*W)}for(let T=0;T<m.length;T++)m[T]=m[T]/b;f.envMap.value=t.texture,f.samples.value=g,f.weights.value=m,f.latitudinal.value=o==="latitudinal",a&&(f.poleAxis.value=a);let{_lodMax:v}=this;f.dTheta.value=p,f.mipInt.value=v-n;let y=this._sizeLods[s],R=3*y*(s>v-Ws?s-v+Ws:0),C=4*(this._cubeSize-y);bo(e,R,C,3*y,2*y),c.setRenderTarget(e),c.render(h,pc)}};function Wg(i){let t=[],e=[],n=[],s=i,r=i-Ws+1+Eu.length;for(let o=0;o<r;o++){let a=Math.pow(2,s);e.push(a);let c=1/a;o>i-Ws?c=Eu[o-i+Ws-1]:o===0&&(c=0),n.push(c);let l=1/(a-2),u=-l,h=1+l,f=[u,u,h,u,h,h,u,u,h,h,u,h],d=6,p=6,x=3,g=2,m=1,b=new Float32Array(x*p*d),v=new Float32Array(g*p*d),y=new Float32Array(m*p*d);for(let C=0;C<d;C++){let T=C%3*2/3-1,P=C>2?0:-1,W=[T,P,0,T+2/3,P,0,T+2/3,P+1,0,T,P,0,T+2/3,P+1,0,T,P+1,0];b.set(W,x*p*C),v.set(f,g*p*C);let _=[C,C,C,C,C,C];y.set(_,m*p*C)}let R=new an;R.setAttribute("position",new Ze(b,x)),R.setAttribute("uv",new Ze(v,g)),R.setAttribute("faceIndex",new Ze(y,m)),t.push(R),s>Ws&&s--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function Cu(i,t,e){let n=new Li(i,t,e);return n.texture.mapping=ga,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function bo(i,t,e,n,s){i.viewport.set(t,e,n,s),i.scissor.set(t,e,n,s)}function Xg(i,t,e){let n=new Float32Array(_s),s=new I(0,1,0);return new Vn({name:"SphericalGaussianBlur",defines:{n:_s,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:rh(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;
			uniform int samples;
			uniform float weights[ n ];
			uniform bool latitudinal;
			uniform float dTheta;
			uniform float mipInt;
			uniform vec3 poleAxis;

			#define ENVMAP_TYPE_CUBE_UV
			#include <cube_uv_reflection_fragment>

			vec3 getSample( float theta, vec3 axis ) {

				float cosTheta = cos( theta );
				// Rodrigues' axis-angle rotation
				vec3 sampleDirection = vOutputDirection * cosTheta
					+ cross( axis, vOutputDirection ) * sin( theta )
					+ axis * dot( axis, vOutputDirection ) * ( 1.0 - cosTheta );

				return bilinearCubeUV( envMap, sampleDirection, mipInt );

			}

			void main() {

				vec3 axis = latitudinal ? poleAxis : cross( poleAxis, vOutputDirection );

				if ( all( equal( axis, vec3( 0.0 ) ) ) ) {

					axis = vec3( vOutputDirection.z, 0.0, - vOutputDirection.x );

				}

				axis = normalize( axis );

				gl_FragColor = vec4( 0.0, 0.0, 0.0, 1.0 );
				gl_FragColor.rgb += weights[ 0 ] * getSample( 0.0, axis );

				for ( int i = 1; i < n; i++ ) {

					if ( i >= samples ) {

						break;

					}

					float theta = dTheta * float( i );
					gl_FragColor.rgb += weights[ i ] * getSample( -1.0 * theta, axis );
					gl_FragColor.rgb += weights[ i ] * getSample( theta, axis );

				}

			}
		`,blending:Yi,depthTest:!1,depthWrite:!1})}function Ru(){return new Vn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:rh(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			varying vec3 vOutputDirection;

			uniform sampler2D envMap;

			#include <common>

			void main() {

				vec3 outputDirection = normalize( vOutputDirection );
				vec2 uv = equirectUv( outputDirection );

				gl_FragColor = vec4( texture2D ( envMap, uv ).rgb, 1.0 );

			}
		`,blending:Yi,depthTest:!1,depthWrite:!1})}function Pu(){return new Vn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:rh(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Yi,depthTest:!1,depthWrite:!1})}function rh(){return`

		precision mediump float;
		precision mediump int;

		attribute float faceIndex;

		varying vec3 vOutputDirection;

		// RH coordinate system; PMREM face-indexing convention
		vec3 getDirection( vec2 uv, float face ) {

			uv = 2.0 * uv - 1.0;

			vec3 direction = vec3( uv, 1.0 );

			if ( face == 0.0 ) {

				direction = direction.zyx; // ( 1, v, u ) pos x

			} else if ( face == 1.0 ) {

				direction = direction.xzy;
				direction.xz *= -1.0; // ( -u, 1, -v ) pos y

			} else if ( face == 2.0 ) {

				direction.x *= -1.0; // ( -u, v, 1 ) pos z

			} else if ( face == 3.0 ) {

				direction = direction.zyx;
				direction.xz *= -1.0; // ( -1, v, -u ) neg x

			} else if ( face == 4.0 ) {

				direction = direction.xzy;
				direction.xy *= -1.0; // ( -u, -1, v ) neg y

			} else if ( face == 5.0 ) {

				direction.z *= -1.0; // ( u, v, -1 ) neg z

			}

			return direction;

		}

		void main() {

			vOutputDirection = getDirection( uv, faceIndex );
			gl_Position = vec4( position, 1.0 );

		}
	`}function qg(i){let t=new WeakMap,e=null;function n(a){if(a&&a.isTexture){let c=a.mapping,l=c===Uc||c===Dc,u=c===$s||c===js;if(l||u){let h=t.get(a),f=h!==void 0?h.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==f)return e===null&&(e=new ir(i)),h=l?e.fromEquirectangular(a,h):e.fromCubemap(a,h),h.texture.pmremVersion=a.pmremVersion,t.set(a,h),h.texture;if(h!==void 0)return h.texture;{let d=a.image;return l&&d&&d.height>0||u&&d&&s(d)?(e===null&&(e=new ir(i)),h=l?e.fromEquirectangular(a):e.fromCubemap(a),h.texture.pmremVersion=a.pmremVersion,t.set(a,h),a.addEventListener("dispose",r),h.texture):null}}}return a}function s(a){let c=0,l=6;for(let u=0;u<l;u++)a[u]!==void 0&&c++;return c===l}function r(a){let c=a.target;c.removeEventListener("dispose",r);let l=t.get(c);l!==void 0&&(t.delete(c),l.dispose())}function o(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:o}}function Yg(i){let t={};function e(n){if(t[n]!==void 0)return t[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let s=e(n);return s===null&&Do("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function Zg(i,t,e,n){let s={},r=new WeakMap;function o(h){let f=h.target;f.index!==null&&t.remove(f.index);for(let p in f.attributes)t.remove(f.attributes[p]);for(let p in f.morphAttributes){let x=f.morphAttributes[p];for(let g=0,m=x.length;g<m;g++)t.remove(x[g])}f.removeEventListener("dispose",o),delete s[f.id];let d=r.get(f);d&&(t.remove(d),r.delete(f)),n.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,e.memory.geometries--}function a(h,f){return s[f.id]===!0||(f.addEventListener("dispose",o),s[f.id]=!0,e.memory.geometries++),f}function c(h){let f=h.attributes;for(let p in f)t.update(f[p],i.ARRAY_BUFFER);let d=h.morphAttributes;for(let p in d){let x=d[p];for(let g=0,m=x.length;g<m;g++)t.update(x[g],i.ARRAY_BUFFER)}}function l(h){let f=[],d=h.index,p=h.attributes.position,x=0;if(d!==null){let b=d.array;x=d.version;for(let v=0,y=b.length;v<y;v+=3){let R=b[v+0],C=b[v+1],T=b[v+2];f.push(R,C,C,T,T,R)}}else if(p!==void 0){let b=p.array;x=p.version;for(let v=0,y=b.length/3-1;v<y;v+=3){let R=v+0,C=v+1,T=v+2;f.push(R,C,C,T,T,R)}}else return;let g=new(_f(f)?Xo:Wo)(f,1);g.version=x;let m=r.get(h);m&&t.remove(m),r.set(h,g)}function u(h){let f=r.get(h);if(f){let d=h.index;d!==null&&f.version<d.version&&l(h)}else l(h);return r.get(h)}return{get:a,update:c,getWireframeAttribute:u}}function Jg(i,t,e){let n;function s(f){n=f}let r,o;function a(f){r=f.type,o=f.bytesPerElement}function c(f,d){i.drawElements(n,d,r,f*o),e.update(d,n,1)}function l(f,d,p){p!==0&&(i.drawElementsInstanced(n,d,r,f*o,p),e.update(d,n,p))}function u(f,d,p){if(p===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,d,0,r,f,0,p);let g=0;for(let m=0;m<p;m++)g+=d[m];e.update(g,n,1)}function h(f,d,p,x){if(p===0)return;let g=t.get("WEBGL_multi_draw");if(g===null)for(let m=0;m<f.length;m++)l(f[m]/o,d[m],x[m]);else{g.multiDrawElementsInstancedWEBGL(n,d,0,r,f,0,x,0,p);let m=0;for(let b=0;b<p;b++)m+=d[b];for(let b=0;b<x.length;b++)e.update(m,n,x[b])}}this.setMode=s,this.setIndex=a,this.render=c,this.renderInstances=l,this.renderMultiDraw=u,this.renderMultiDrawInstances=h}function Kg(i){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(e.calls++,o){case i.TRIANGLES:e.triangles+=a*(r/3);break;case i.LINES:e.lines+=a*(r/2);break;case i.LINE_STRIP:e.lines+=a*(r-1);break;case i.LINE_LOOP:e.lines+=a*r;break;case i.POINTS:e.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function $g(i,t,e){let n=new WeakMap,s=new Be;function r(o,a,c){let l=o.morphTargetInfluences,u=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,h=u!==void 0?u.length:0,f=n.get(a);if(f===void 0||f.count!==h){let W=function(){T.dispose(),n.delete(a),a.removeEventListener("dispose",W)};f!==void 0&&f.texture.dispose();let d=a.morphAttributes.position!==void 0,p=a.morphAttributes.normal!==void 0,x=a.morphAttributes.color!==void 0,g=a.morphAttributes.position||[],m=a.morphAttributes.normal||[],b=a.morphAttributes.color||[],v=0;d===!0&&(v=1),p===!0&&(v=2),x===!0&&(v=3);let y=a.attributes.position.count*v,R=1;y>t.maxTextureSize&&(R=Math.ceil(y/t.maxTextureSize),y=t.maxTextureSize);let C=new Float32Array(y*R*4*h),T=new Ho(C,y,R,h);T.type=hi,T.needsUpdate=!0;let P=v*4;for(let _=0;_<h;_++){let S=g[_],z=m[_],N=b[_],B=y*R*4*_;for(let Y=0;Y<S.count;Y++){let F=Y*P;d===!0&&(s.fromBufferAttribute(S,Y),C[B+F+0]=s.x,C[B+F+1]=s.y,C[B+F+2]=s.z,C[B+F+3]=0),p===!0&&(s.fromBufferAttribute(z,Y),C[B+F+4]=s.x,C[B+F+5]=s.y,C[B+F+6]=s.z,C[B+F+7]=0),x===!0&&(s.fromBufferAttribute(N,Y),C[B+F+8]=s.x,C[B+F+9]=s.y,C[B+F+10]=s.z,C[B+F+11]=N.itemSize===4?s.w:1)}}f={count:h,texture:T,size:new st(y,R)},n.set(a,f),a.addEventListener("dispose",W)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",o.morphTexture,e);else{let d=0;for(let x=0;x<l.length;x++)d+=l[x];let p=a.morphTargetsRelative?1:1-d;c.getUniforms().setValue(i,"morphTargetBaseInfluence",p),c.getUniforms().setValue(i,"morphTargetInfluences",l)}c.getUniforms().setValue(i,"morphTargetsTexture",f.texture,e),c.getUniforms().setValue(i,"morphTargetsTextureSize",f.size)}return{update:r}}function jg(i,t,e,n){let s=new WeakMap;function r(c){let l=n.render.frame,u=c.geometry,h=t.get(c,u);if(s.get(h)!==l&&(t.update(h),s.set(h,l)),c.isInstancedMesh&&(c.hasEventListener("dispose",a)===!1&&c.addEventListener("dispose",a),s.get(c)!==l&&(e.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,i.ARRAY_BUFFER),s.set(c,l))),c.isSkinnedMesh){let f=c.skeleton;s.get(f)!==l&&(f.update(),s.set(f,l))}return h}function o(){s=new WeakMap}function a(c){let l=c.target;l.removeEventListener("dispose",a),e.remove(l.instanceMatrix),l.instanceColor!==null&&e.remove(l.instanceColor)}return{update:r,dispose:o}}var Jo=class extends Nn{constructor(t,e,n,s,r,o,a,c,l,u=Ys){if(u!==Ys&&u!==tr)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&u===Ys&&(n=Ms),n===void 0&&u===tr&&(n=Qs),super(null,s,r,o,a,c,u,n,l),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=a!==void 0?a:Rn,this.minFilter=c!==void 0?c:Rn,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}},bf=new Nn,Iu=new Jo(1,1),Sf=new Ho,wf=new dl,Ef=new Yo,Lu=[],Uu=[],Du=new Float32Array(16),Nu=new Float32Array(9),Fu=new Float32Array(4);function lr(i,t,e){let n=i[0];if(n<=0||n>0)return i;let s=t*e,r=Lu[s];if(r===void 0&&(r=new Float32Array(s),Lu[s]=r),t!==0){n.toArray(r,0);for(let o=1,a=0;o!==t;++o)a+=e,i[o].toArray(r,a)}return r}function Ke(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function $e(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function _a(i,t){let e=Uu[t];e===void 0&&(e=new Int32Array(t),Uu[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function Qg(i,t){let e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function tx(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ke(e,t))return;i.uniform2fv(this.addr,t),$e(e,t)}}function ex(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(Ke(e,t))return;i.uniform3fv(this.addr,t),$e(e,t)}}function nx(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ke(e,t))return;i.uniform4fv(this.addr,t),$e(e,t)}}function ix(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ke(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),$e(e,t)}else{if(Ke(e,n))return;Fu.set(n),i.uniformMatrix2fv(this.addr,!1,Fu),$e(e,n)}}function sx(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ke(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),$e(e,t)}else{if(Ke(e,n))return;Nu.set(n),i.uniformMatrix3fv(this.addr,!1,Nu),$e(e,n)}}function rx(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(Ke(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),$e(e,t)}else{if(Ke(e,n))return;Du.set(n),i.uniformMatrix4fv(this.addr,!1,Du),$e(e,n)}}function ox(i,t){let e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function ax(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ke(e,t))return;i.uniform2iv(this.addr,t),$e(e,t)}}function cx(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ke(e,t))return;i.uniform3iv(this.addr,t),$e(e,t)}}function lx(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ke(e,t))return;i.uniform4iv(this.addr,t),$e(e,t)}}function hx(i,t){let e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function ux(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(Ke(e,t))return;i.uniform2uiv(this.addr,t),$e(e,t)}}function fx(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(Ke(e,t))return;i.uniform3uiv(this.addr,t),$e(e,t)}}function dx(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(Ke(e,t))return;i.uniform4uiv(this.addr,t),$e(e,t)}}function px(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(Iu.compareFunction=gf,r=Iu):r=bf,e.setTexture2D(t||r,s)}function mx(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||wf,s)}function gx(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTextureCube(t||Ef,s)}function xx(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||Sf,s)}function _x(i){switch(i){case 5126:return Qg;case 35664:return tx;case 35665:return ex;case 35666:return nx;case 35674:return ix;case 35675:return sx;case 35676:return rx;case 5124:case 35670:return ox;case 35667:case 35671:return ax;case 35668:case 35672:return cx;case 35669:case 35673:return lx;case 5125:return hx;case 36294:return ux;case 36295:return fx;case 36296:return dx;case 35678:case 36198:case 36298:case 36306:case 35682:return px;case 35679:case 36299:case 36307:return mx;case 35680:case 36300:case 36308:case 36293:return gx;case 36289:case 36303:case 36311:case 36292:return xx}}function vx(i,t){i.uniform1fv(this.addr,t)}function yx(i,t){let e=lr(t,this.size,2);i.uniform2fv(this.addr,e)}function Mx(i,t){let e=lr(t,this.size,3);i.uniform3fv(this.addr,e)}function bx(i,t){let e=lr(t,this.size,4);i.uniform4fv(this.addr,e)}function Sx(i,t){let e=lr(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function wx(i,t){let e=lr(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function Ex(i,t){let e=lr(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function Tx(i,t){i.uniform1iv(this.addr,t)}function Ax(i,t){i.uniform2iv(this.addr,t)}function Cx(i,t){i.uniform3iv(this.addr,t)}function Rx(i,t){i.uniform4iv(this.addr,t)}function Px(i,t){i.uniform1uiv(this.addr,t)}function Ix(i,t){i.uniform2uiv(this.addr,t)}function Lx(i,t){i.uniform3uiv(this.addr,t)}function Ux(i,t){i.uniform4uiv(this.addr,t)}function Dx(i,t,e){let n=this.cache,s=t.length,r=_a(e,s);Ke(n,r)||(i.uniform1iv(this.addr,r),$e(n,r));for(let o=0;o!==s;++o)e.setTexture2D(t[o]||bf,r[o])}function Nx(i,t,e){let n=this.cache,s=t.length,r=_a(e,s);Ke(n,r)||(i.uniform1iv(this.addr,r),$e(n,r));for(let o=0;o!==s;++o)e.setTexture3D(t[o]||wf,r[o])}function Fx(i,t,e){let n=this.cache,s=t.length,r=_a(e,s);Ke(n,r)||(i.uniform1iv(this.addr,r),$e(n,r));for(let o=0;o!==s;++o)e.setTextureCube(t[o]||Ef,r[o])}function Ox(i,t,e){let n=this.cache,s=t.length,r=_a(e,s);Ke(n,r)||(i.uniform1iv(this.addr,r),$e(n,r));for(let o=0;o!==s;++o)e.setTexture2DArray(t[o]||Sf,r[o])}function zx(i){switch(i){case 5126:return vx;case 35664:return yx;case 35665:return Mx;case 35666:return bx;case 35674:return Sx;case 35675:return wx;case 35676:return Ex;case 5124:case 35670:return Tx;case 35667:case 35671:return Ax;case 35668:case 35672:return Cx;case 35669:case 35673:return Rx;case 5125:return Px;case 36294:return Ix;case 36295:return Lx;case 36296:return Ux;case 35678:case 36198:case 36298:case 36306:case 35682:return Dx;case 35679:case 36299:case 36307:return Nx;case 35680:case 36300:case 36308:case 36293:return Fx;case 36289:case 36303:case 36311:case 36292:return Ox}}var gl=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=_x(e.type)}},xl=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=zx(e.type)}},_l=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(t,e[a.id],n)}}},vc=/(\w+)(\])?(\[|\.)?/g;function Ou(i,t){i.seq.push(t),i.map[t.id]=t}function Bx(i,t,e){let n=i.name,s=n.length;for(vc.lastIndex=0;;){let r=vc.exec(n),o=vc.lastIndex,a=r[1],c=r[2]==="]",l=r[3];if(c&&(a=a|0),l===void 0||l==="["&&o+2===s){Ou(e,l===void 0?new gl(a,i,t):new xl(a,i,t));break}else{let h=e.map[a];h===void 0&&(h=new _l(a),Ou(e,h)),e=h}}}var Js=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){let r=t.getActiveUniform(e,s),o=t.getUniformLocation(e,r.name);Bx(r,o,this)}}setValue(t,e,n,s){let r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){let s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,o=e.length;r!==o;++r){let a=e[r],c=n[a.id];c.needsUpdate!==!1&&a.setValue(t,c.value,s)}}static seqWithValue(t,e){let n=[];for(let s=0,r=t.length;s!==r;++s){let o=t[s];o.id in e&&n.push(o)}return n}};function zu(i,t,e){let n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}var kx=37297,Vx=0;function Hx(i,t){let e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=s;o<r;o++){let a=o+1;n.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return n.join(`
`)}function Gx(i){let t=Te.getPrimaries(Te.workingColorSpace),e=Te.getPrimaries(i),n;switch(t===e?n="":t===zo&&e===Oo?n="LinearDisplayP3ToLinearSRGB":t===Oo&&e===zo&&(n="LinearSRGBToLinearDisplayP3"),i){case es:case xa:return[n,"LinearTransferOETF"];case ci:case sh:return[n,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space:",i),[n,"LinearTransferOETF"]}}function Bu(i,t,e){let n=i.getShaderParameter(t,i.COMPILE_STATUS),s=i.getShaderInfoLog(t).trim();if(n&&s==="")return"";let r=/ERROR: 0:(\d+)/.exec(s);if(r){let o=parseInt(r[1]);return e.toUpperCase()+`

`+s+`

`+Hx(i.getShaderSource(t),o)}else return s}function Wx(i,t){let e=Gx(t);return`vec4 ${i}( vec4 value ) { return ${e[0]}( ${e[1]}( value ) ); }`}function Xx(i,t){let e;switch(t){case gp:e="Linear";break;case xp:e="Reinhard";break;case _p:e="Cineon";break;case vp:e="ACESFilmic";break;case Mp:e="AgX";break;case Jl:e="Neutral";break;case yp:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var So=new I;function qx(){Te.getLuminanceCoefficients(So);let i=So.x.toFixed(4),t=So.y.toFixed(4),e=So.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Yx(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Pr).join(`
`)}function Zx(i){let t=[];for(let e in i){let n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function Jx(i,t){let e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(t,s),o=r.name,a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),e[o]={type:r.type,location:i.getAttribLocation(t,o),locationSize:a}}return e}function Pr(i){return i!==""}function ku(i,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function Vu(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var Kx=/^[ \t]*#include +<([\w\d./]+)>/gm;function vl(i){return i.replace(Kx,jx)}var $x=new Map;function jx(i,t){let e=ie[t];if(e===void 0){let n=$x.get(t);if(n!==void 0)e=ie[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return vl(e)}var Qx=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Hu(i){return i.replace(Qx,t_)}function t_(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Gu(i){let t=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?t+=`
#define HIGH_PRECISION`:i.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}function e_(i){let t="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===rf?t="SHADOWMAP_TYPE_PCF":i.shadowMapType===Yl?t="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===Ci&&(t="SHADOWMAP_TYPE_VSM"),t}function n_(i){let t="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case $s:case js:t="ENVMAP_TYPE_CUBE";break;case ga:t="ENVMAP_TYPE_CUBE_UV";break}return t}function i_(i){let t="ENVMAP_MODE_REFLECTION";return i.envMap&&i.envMapMode===js&&(t="ENVMAP_MODE_REFRACTION"),t}function s_(i){let t="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case Zl:t="ENVMAP_BLENDING_MULTIPLY";break;case pp:t="ENVMAP_BLENDING_MIX";break;case mp:t="ENVMAP_BLENDING_ADD";break}return t}function r_(i){let t=i.envMapCubeUVHeight;if(t===null)return null;let e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:n,maxMip:e}}function o_(i,t,e,n){let s=i.getContext(),r=e.defines,o=e.vertexShader,a=e.fragmentShader,c=e_(e),l=n_(e),u=i_(e),h=s_(e),f=r_(e),d=Yx(e),p=Zx(r),x=s.createProgram(),g,m,b=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p].filter(Pr).join(`
`),g.length>0&&(g+=`
`),m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p].filter(Pr).join(`
`),m.length>0&&(m+=`
`)):(g=[Gu(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+u:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Pr).join(`
`),m=[Gu(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,p,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+l:"",e.envMap?"#define "+u:"",e.envMap?"#define "+h:"",f?"#define CUBEUV_TEXEL_WIDTH "+f.texelWidth:"",f?"#define CUBEUV_TEXEL_HEIGHT "+f.texelHeight:"",f?"#define CUBEUV_MAX_MIP "+f.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Zi?"#define TONE_MAPPING":"",e.toneMapping!==Zi?ie.tonemapping_pars_fragment:"",e.toneMapping!==Zi?Xx("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",ie.colorspace_pars_fragment,Wx("linearToOutputTexel",e.outputColorSpace),qx(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Pr).join(`
`)),o=vl(o),o=ku(o,e),o=Vu(o,e),a=vl(a),a=ku(a,e),a=Vu(a,e),o=Hu(o),a=Hu(a),e.isRawShaderMaterial!==!0&&(b=`#version 300 es
`,g=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+g,m=["#define varying in",e.glslVersion===au?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===au?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);let v=b+g+o,y=b+m+a,R=zu(s,s.VERTEX_SHADER,v),C=zu(s,s.FRAGMENT_SHADER,y);s.attachShader(x,R),s.attachShader(x,C),e.index0AttributeName!==void 0?s.bindAttribLocation(x,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(x,0,"position"),s.linkProgram(x);function T(S){if(i.debug.checkShaderErrors){let z=s.getProgramInfoLog(x).trim(),N=s.getShaderInfoLog(R).trim(),B=s.getShaderInfoLog(C).trim(),Y=!0,F=!0;if(s.getProgramParameter(x,s.LINK_STATUS)===!1)if(Y=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,x,R,C);else{let Q=Bu(s,R,"vertex"),H=Bu(s,C,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(x,s.VALIDATE_STATUS)+`

Material Name: `+S.name+`
Material Type: `+S.type+`

Program Info Log: `+z+`
`+Q+`
`+H)}else z!==""?console.warn("THREE.WebGLProgram: Program Info Log:",z):(N===""||B==="")&&(F=!1);F&&(S.diagnostics={runnable:Y,programLog:z,vertexShader:{log:N,prefix:g},fragmentShader:{log:B,prefix:m}})}s.deleteShader(R),s.deleteShader(C),P=new Js(s,x),W=Jx(s,x)}let P;this.getUniforms=function(){return P===void 0&&T(this),P};let W;this.getAttributes=function(){return W===void 0&&T(this),W};let _=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return _===!1&&(_=s.getProgramParameter(x,kx)),_},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(x),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=Vx++,this.cacheKey=t,this.usedTimes=1,this.program=x,this.vertexShader=R,this.fragmentShader=C,this}var a_=0,yl=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){let e=t.vertexShader,n=t.fragmentShader,s=this._getShaderStage(e),r=this._getShaderStage(n),o=this._getShaderCacheForMaterial(t);return o.has(s)===!1&&(o.add(s),s.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new Ml(t),e.set(t,n)),n}},Ml=class{constructor(t){this.id=a_++,this.code=t,this.usedTimes=0}};function c_(i,t,e,n,s,r,o){let a=new Nr,c=new yl,l=new Set,u=[],h=s.logarithmicDepthBuffer,f=s.reverseDepthBuffer,d=s.vertexTextures,p=s.precision,x={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function g(_){return l.add(_),_===0?"uv":`uv${_}`}function m(_,S,z,N,B){let Y=N.fog,F=B.geometry,Q=_.isMeshStandardMaterial?N.environment:null,H=(_.isMeshStandardMaterial?e:t).get(_.envMap||Q),ot=H&&H.mapping===ga?H.image.height:null,ct=x[_.type];_.precision!==null&&(p=s.getMaxPrecision(_.precision),p!==_.precision&&console.warn("THREE.WebGLProgram.getParameters:",_.precision,"not supported, using",p,"instead."));let lt=F.morphAttributes.position||F.morphAttributes.normal||F.morphAttributes.color,ee=lt!==void 0?lt.length:0,zt=0;F.morphAttributes.position!==void 0&&(zt=1),F.morphAttributes.normal!==void 0&&(zt=2),F.morphAttributes.color!==void 0&&(zt=3);let G,et,Tt,pt;if(ct){let An=li[ct];G=An.vertexShader,et=An.fragmentShader}else G=_.vertexShader,et=_.fragmentShader,c.update(_),Tt=c.getVertexShaderID(_),pt=c.getFragmentShaderID(_);let qt=i.getRenderTarget(),Gt=B.isInstancedMesh===!0,jt=B.isBatchedMesh===!0,ce=!!_.map,K=!!_.matcap,A=!!H,ht=!!_.aoMap,at=!!_.lightMap,nt=!!_.bumpMap,ut=!!_.normalMap,Dt=!!_.displacementMap,yt=!!_.emissiveMap,E=!!_.metalnessMap,M=!!_.roughnessMap,O=_.anisotropy>0,Z=_.clearcoat>0,$=_.dispersion>0,J=_.iridescence>0,It=_.sheen>0,ft=_.transmission>0,St=O&&!!_.anisotropyMap,pe=Z&&!!_.clearcoatMap,it=Z&&!!_.clearcoatNormalMap,wt=Z&&!!_.clearcoatRoughnessMap,Kt=J&&!!_.iridescenceMap,$t=J&&!!_.iridescenceThicknessMap,At=It&&!!_.sheenColorMap,me=It&&!!_.sheenRoughnessMap,ne=!!_.specularMap,Le=!!_.specularColorMap,L=!!_.specularIntensityMap,Mt=ft&&!!_.transmissionMap,X=ft&&!!_.thicknessMap,j=!!_.gradientMap,xt=!!_.alphaMap,bt=_.alphaTest>0,_e=!!_.alphaHash,Xe=!!_.extensions,Tn=Zi;_.toneMapped&&(qt===null||qt.isXRRenderTarget===!0)&&(Tn=i.toneMapping);let be={shaderID:ct,shaderType:_.type,shaderName:_.name,vertexShader:G,fragmentShader:et,defines:_.defines,customVertexShaderID:Tt,customFragmentShaderID:pt,isRawShaderMaterial:_.isRawShaderMaterial===!0,glslVersion:_.glslVersion,precision:p,batching:jt,batchingColor:jt&&B._colorsTexture!==null,instancing:Gt,instancingColor:Gt&&B.instanceColor!==null,instancingMorph:Gt&&B.morphTexture!==null,supportsVertexTextures:d,outputColorSpace:qt===null?i.outputColorSpace:qt.isXRRenderTarget===!0?qt.texture.colorSpace:es,alphaToCoverage:!!_.alphaToCoverage,map:ce,matcap:K,envMap:A,envMapMode:A&&H.mapping,envMapCubeUVHeight:ot,aoMap:ht,lightMap:at,bumpMap:nt,normalMap:ut,displacementMap:d&&Dt,emissiveMap:yt,normalMapObjectSpace:ut&&_.normalMapType===Ep,normalMapTangentSpace:ut&&_.normalMapType===ih,metalnessMap:E,roughnessMap:M,anisotropy:O,anisotropyMap:St,clearcoat:Z,clearcoatMap:pe,clearcoatNormalMap:it,clearcoatRoughnessMap:wt,dispersion:$,iridescence:J,iridescenceMap:Kt,iridescenceThicknessMap:$t,sheen:It,sheenColorMap:At,sheenRoughnessMap:me,specularMap:ne,specularColorMap:Le,specularIntensityMap:L,transmission:ft,transmissionMap:Mt,thicknessMap:X,gradientMap:j,opaque:_.transparent===!1&&_.blending===qs&&_.alphaToCoverage===!1,alphaMap:xt,alphaTest:bt,alphaHash:_e,combine:_.combine,mapUv:ce&&g(_.map.channel),aoMapUv:ht&&g(_.aoMap.channel),lightMapUv:at&&g(_.lightMap.channel),bumpMapUv:nt&&g(_.bumpMap.channel),normalMapUv:ut&&g(_.normalMap.channel),displacementMapUv:Dt&&g(_.displacementMap.channel),emissiveMapUv:yt&&g(_.emissiveMap.channel),metalnessMapUv:E&&g(_.metalnessMap.channel),roughnessMapUv:M&&g(_.roughnessMap.channel),anisotropyMapUv:St&&g(_.anisotropyMap.channel),clearcoatMapUv:pe&&g(_.clearcoatMap.channel),clearcoatNormalMapUv:it&&g(_.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:wt&&g(_.clearcoatRoughnessMap.channel),iridescenceMapUv:Kt&&g(_.iridescenceMap.channel),iridescenceThicknessMapUv:$t&&g(_.iridescenceThicknessMap.channel),sheenColorMapUv:At&&g(_.sheenColorMap.channel),sheenRoughnessMapUv:me&&g(_.sheenRoughnessMap.channel),specularMapUv:ne&&g(_.specularMap.channel),specularColorMapUv:Le&&g(_.specularColorMap.channel),specularIntensityMapUv:L&&g(_.specularIntensityMap.channel),transmissionMapUv:Mt&&g(_.transmissionMap.channel),thicknessMapUv:X&&g(_.thicknessMap.channel),alphaMapUv:xt&&g(_.alphaMap.channel),vertexTangents:!!F.attributes.tangent&&(ut||O),vertexColors:_.vertexColors,vertexAlphas:_.vertexColors===!0&&!!F.attributes.color&&F.attributes.color.itemSize===4,pointsUvs:B.isPoints===!0&&!!F.attributes.uv&&(ce||xt),fog:!!Y,useFog:_.fog===!0,fogExp2:!!Y&&Y.isFogExp2,flatShading:_.flatShading===!0,sizeAttenuation:_.sizeAttenuation===!0,logarithmicDepthBuffer:h,reverseDepthBuffer:f,skinning:B.isSkinnedMesh===!0,morphTargets:F.morphAttributes.position!==void 0,morphNormals:F.morphAttributes.normal!==void 0,morphColors:F.morphAttributes.color!==void 0,morphTargetsCount:ee,morphTextureStride:zt,numDirLights:S.directional.length,numPointLights:S.point.length,numSpotLights:S.spot.length,numSpotLightMaps:S.spotLightMap.length,numRectAreaLights:S.rectArea.length,numHemiLights:S.hemi.length,numDirLightShadows:S.directionalShadowMap.length,numPointLightShadows:S.pointShadowMap.length,numSpotLightShadows:S.spotShadowMap.length,numSpotLightShadowsWithMaps:S.numSpotLightShadowsWithMaps,numLightProbes:S.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:_.dithering,shadowMapEnabled:i.shadowMap.enabled&&z.length>0,shadowMapType:i.shadowMap.type,toneMapping:Tn,decodeVideoTexture:ce&&_.map.isVideoTexture===!0&&Te.getTransfer(_.map.colorSpace)===De,premultipliedAlpha:_.premultipliedAlpha,doubleSided:_.side===Ri,flipSided:_.side===mn,useDepthPacking:_.depthPacking>=0,depthPacking:_.depthPacking||0,index0AttributeName:_.index0AttributeName,extensionClipCullDistance:Xe&&_.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Xe&&_.extensions.multiDraw===!0||jt)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:_.customProgramCacheKey()};return be.vertexUv1s=l.has(1),be.vertexUv2s=l.has(2),be.vertexUv3s=l.has(3),l.clear(),be}function b(_){let S=[];if(_.shaderID?S.push(_.shaderID):(S.push(_.customVertexShaderID),S.push(_.customFragmentShaderID)),_.defines!==void 0)for(let z in _.defines)S.push(z),S.push(_.defines[z]);return _.isRawShaderMaterial===!1&&(v(S,_),y(S,_),S.push(i.outputColorSpace)),S.push(_.customProgramCacheKey),S.join()}function v(_,S){_.push(S.precision),_.push(S.outputColorSpace),_.push(S.envMapMode),_.push(S.envMapCubeUVHeight),_.push(S.mapUv),_.push(S.alphaMapUv),_.push(S.lightMapUv),_.push(S.aoMapUv),_.push(S.bumpMapUv),_.push(S.normalMapUv),_.push(S.displacementMapUv),_.push(S.emissiveMapUv),_.push(S.metalnessMapUv),_.push(S.roughnessMapUv),_.push(S.anisotropyMapUv),_.push(S.clearcoatMapUv),_.push(S.clearcoatNormalMapUv),_.push(S.clearcoatRoughnessMapUv),_.push(S.iridescenceMapUv),_.push(S.iridescenceThicknessMapUv),_.push(S.sheenColorMapUv),_.push(S.sheenRoughnessMapUv),_.push(S.specularMapUv),_.push(S.specularColorMapUv),_.push(S.specularIntensityMapUv),_.push(S.transmissionMapUv),_.push(S.thicknessMapUv),_.push(S.combine),_.push(S.fogExp2),_.push(S.sizeAttenuation),_.push(S.morphTargetsCount),_.push(S.morphAttributeCount),_.push(S.numDirLights),_.push(S.numPointLights),_.push(S.numSpotLights),_.push(S.numSpotLightMaps),_.push(S.numHemiLights),_.push(S.numRectAreaLights),_.push(S.numDirLightShadows),_.push(S.numPointLightShadows),_.push(S.numSpotLightShadows),_.push(S.numSpotLightShadowsWithMaps),_.push(S.numLightProbes),_.push(S.shadowMapType),_.push(S.toneMapping),_.push(S.numClippingPlanes),_.push(S.numClipIntersection),_.push(S.depthPacking)}function y(_,S){a.disableAll(),S.supportsVertexTextures&&a.enable(0),S.instancing&&a.enable(1),S.instancingColor&&a.enable(2),S.instancingMorph&&a.enable(3),S.matcap&&a.enable(4),S.envMap&&a.enable(5),S.normalMapObjectSpace&&a.enable(6),S.normalMapTangentSpace&&a.enable(7),S.clearcoat&&a.enable(8),S.iridescence&&a.enable(9),S.alphaTest&&a.enable(10),S.vertexColors&&a.enable(11),S.vertexAlphas&&a.enable(12),S.vertexUv1s&&a.enable(13),S.vertexUv2s&&a.enable(14),S.vertexUv3s&&a.enable(15),S.vertexTangents&&a.enable(16),S.anisotropy&&a.enable(17),S.alphaHash&&a.enable(18),S.batching&&a.enable(19),S.dispersion&&a.enable(20),S.batchingColor&&a.enable(21),_.push(a.mask),a.disableAll(),S.fog&&a.enable(0),S.useFog&&a.enable(1),S.flatShading&&a.enable(2),S.logarithmicDepthBuffer&&a.enable(3),S.reverseDepthBuffer&&a.enable(4),S.skinning&&a.enable(5),S.morphTargets&&a.enable(6),S.morphNormals&&a.enable(7),S.morphColors&&a.enable(8),S.premultipliedAlpha&&a.enable(9),S.shadowMapEnabled&&a.enable(10),S.doubleSided&&a.enable(11),S.flipSided&&a.enable(12),S.useDepthPacking&&a.enable(13),S.dithering&&a.enable(14),S.transmission&&a.enable(15),S.sheen&&a.enable(16),S.opaque&&a.enable(17),S.pointsUvs&&a.enable(18),S.decodeVideoTexture&&a.enable(19),S.alphaToCoverage&&a.enable(20),_.push(a.mask)}function R(_){let S=x[_.type],z;if(S){let N=li[S];z=jp.clone(N.uniforms)}else z=_.uniforms;return z}function C(_,S){let z;for(let N=0,B=u.length;N<B;N++){let Y=u[N];if(Y.cacheKey===S){z=Y,++z.usedTimes;break}}return z===void 0&&(z=new o_(i,S,_,r),u.push(z)),z}function T(_){if(--_.usedTimes===0){let S=u.indexOf(_);u[S]=u[u.length-1],u.pop(),_.destroy()}}function P(_){c.remove(_)}function W(){c.dispose()}return{getParameters:m,getProgramCacheKey:b,getUniforms:R,acquireProgram:C,releaseProgram:T,releaseShaderCache:P,programs:u,dispose:W}}function l_(){let i=new WeakMap;function t(o){return i.has(o)}function e(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function s(o,a,c){i.get(o)[a]=c}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function h_(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.z!==t.z?i.z-t.z:i.id-t.id}function Wu(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function Xu(){let i=[],t=0,e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function o(h,f,d,p,x,g){let m=i[t];return m===void 0?(m={id:h.id,object:h,geometry:f,material:d,groupOrder:p,renderOrder:h.renderOrder,z:x,group:g},i[t]=m):(m.id=h.id,m.object=h,m.geometry=f,m.material=d,m.groupOrder=p,m.renderOrder=h.renderOrder,m.z=x,m.group=g),t++,m}function a(h,f,d,p,x,g){let m=o(h,f,d,p,x,g);d.transmission>0?n.push(m):d.transparent===!0?s.push(m):e.push(m)}function c(h,f,d,p,x,g){let m=o(h,f,d,p,x,g);d.transmission>0?n.unshift(m):d.transparent===!0?s.unshift(m):e.unshift(m)}function l(h,f){e.length>1&&e.sort(h||h_),n.length>1&&n.sort(f||Wu),s.length>1&&s.sort(f||Wu)}function u(){for(let h=t,f=i.length;h<f;h++){let d=i[h];if(d.id===null)break;d.id=null,d.object=null,d.geometry=null,d.material=null,d.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:a,unshift:c,finish:u,sort:l}}function u_(){let i=new WeakMap;function t(n,s){let r=i.get(n),o;return r===void 0?(o=new Xu,i.set(n,[o])):s>=r.length?(o=new Xu,r.push(o)):o=r[s],o}function e(){i=new WeakMap}return{get:t,dispose:e}}function f_(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new I,color:new Bt};break;case"SpotLight":e={position:new I,direction:new I,color:new Bt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new I,color:new Bt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new I,skyColor:new Bt,groundColor:new Bt};break;case"RectAreaLight":e={color:new Bt,position:new I,halfWidth:new I,halfHeight:new I};break}return i[t.id]=e,e}}}function d_(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new st};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new st};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new st,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}var p_=0;function m_(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function g_(i){let t=new f_,e=d_(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)n.probe.push(new I);let s=new I,r=new ve,o=new ve;function a(l){let u=0,h=0,f=0;for(let W=0;W<9;W++)n.probe[W].set(0,0,0);let d=0,p=0,x=0,g=0,m=0,b=0,v=0,y=0,R=0,C=0,T=0;l.sort(m_);for(let W=0,_=l.length;W<_;W++){let S=l[W],z=S.color,N=S.intensity,B=S.distance,Y=S.shadow&&S.shadow.map?S.shadow.map.texture:null;if(S.isAmbientLight)u+=z.r*N,h+=z.g*N,f+=z.b*N;else if(S.isLightProbe){for(let F=0;F<9;F++)n.probe[F].addScaledVector(S.sh.coefficients[F],N);T++}else if(S.isDirectionalLight){let F=t.get(S);if(F.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let Q=S.shadow,H=e.get(S);H.shadowIntensity=Q.intensity,H.shadowBias=Q.bias,H.shadowNormalBias=Q.normalBias,H.shadowRadius=Q.radius,H.shadowMapSize=Q.mapSize,n.directionalShadow[d]=H,n.directionalShadowMap[d]=Y,n.directionalShadowMatrix[d]=S.shadow.matrix,b++}n.directional[d]=F,d++}else if(S.isSpotLight){let F=t.get(S);F.position.setFromMatrixPosition(S.matrixWorld),F.color.copy(z).multiplyScalar(N),F.distance=B,F.coneCos=Math.cos(S.angle),F.penumbraCos=Math.cos(S.angle*(1-S.penumbra)),F.decay=S.decay,n.spot[x]=F;let Q=S.shadow;if(S.map&&(n.spotLightMap[R]=S.map,R++,Q.updateMatrices(S),S.castShadow&&C++),n.spotLightMatrix[x]=Q.matrix,S.castShadow){let H=e.get(S);H.shadowIntensity=Q.intensity,H.shadowBias=Q.bias,H.shadowNormalBias=Q.normalBias,H.shadowRadius=Q.radius,H.shadowMapSize=Q.mapSize,n.spotShadow[x]=H,n.spotShadowMap[x]=Y,y++}x++}else if(S.isRectAreaLight){let F=t.get(S);F.color.copy(z).multiplyScalar(N),F.halfWidth.set(S.width*.5,0,0),F.halfHeight.set(0,S.height*.5,0),n.rectArea[g]=F,g++}else if(S.isPointLight){let F=t.get(S);if(F.color.copy(S.color).multiplyScalar(S.intensity),F.distance=S.distance,F.decay=S.decay,S.castShadow){let Q=S.shadow,H=e.get(S);H.shadowIntensity=Q.intensity,H.shadowBias=Q.bias,H.shadowNormalBias=Q.normalBias,H.shadowRadius=Q.radius,H.shadowMapSize=Q.mapSize,H.shadowCameraNear=Q.camera.near,H.shadowCameraFar=Q.camera.far,n.pointShadow[p]=H,n.pointShadowMap[p]=Y,n.pointShadowMatrix[p]=S.shadow.matrix,v++}n.point[p]=F,p++}else if(S.isHemisphereLight){let F=t.get(S);F.skyColor.copy(S.color).multiplyScalar(N),F.groundColor.copy(S.groundColor).multiplyScalar(N),n.hemi[m]=F,m++}}g>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=dt.LTC_FLOAT_1,n.rectAreaLTC2=dt.LTC_FLOAT_2):(n.rectAreaLTC1=dt.LTC_HALF_1,n.rectAreaLTC2=dt.LTC_HALF_2)),n.ambient[0]=u,n.ambient[1]=h,n.ambient[2]=f;let P=n.hash;(P.directionalLength!==d||P.pointLength!==p||P.spotLength!==x||P.rectAreaLength!==g||P.hemiLength!==m||P.numDirectionalShadows!==b||P.numPointShadows!==v||P.numSpotShadows!==y||P.numSpotMaps!==R||P.numLightProbes!==T)&&(n.directional.length=d,n.spot.length=x,n.rectArea.length=g,n.point.length=p,n.hemi.length=m,n.directionalShadow.length=b,n.directionalShadowMap.length=b,n.pointShadow.length=v,n.pointShadowMap.length=v,n.spotShadow.length=y,n.spotShadowMap.length=y,n.directionalShadowMatrix.length=b,n.pointShadowMatrix.length=v,n.spotLightMatrix.length=y+R-C,n.spotLightMap.length=R,n.numSpotLightShadowsWithMaps=C,n.numLightProbes=T,P.directionalLength=d,P.pointLength=p,P.spotLength=x,P.rectAreaLength=g,P.hemiLength=m,P.numDirectionalShadows=b,P.numPointShadows=v,P.numSpotShadows=y,P.numSpotMaps=R,P.numLightProbes=T,n.version=p_++)}function c(l,u){let h=0,f=0,d=0,p=0,x=0,g=u.matrixWorldInverse;for(let m=0,b=l.length;m<b;m++){let v=l[m];if(v.isDirectionalLight){let y=n.directional[h];y.direction.setFromMatrixPosition(v.matrixWorld),s.setFromMatrixPosition(v.target.matrixWorld),y.direction.sub(s),y.direction.transformDirection(g),h++}else if(v.isSpotLight){let y=n.spot[d];y.position.setFromMatrixPosition(v.matrixWorld),y.position.applyMatrix4(g),y.direction.setFromMatrixPosition(v.matrixWorld),s.setFromMatrixPosition(v.target.matrixWorld),y.direction.sub(s),y.direction.transformDirection(g),d++}else if(v.isRectAreaLight){let y=n.rectArea[p];y.position.setFromMatrixPosition(v.matrixWorld),y.position.applyMatrix4(g),o.identity(),r.copy(v.matrixWorld),r.premultiply(g),o.extractRotation(r),y.halfWidth.set(v.width*.5,0,0),y.halfHeight.set(0,v.height*.5,0),y.halfWidth.applyMatrix4(o),y.halfHeight.applyMatrix4(o),p++}else if(v.isPointLight){let y=n.point[f];y.position.setFromMatrixPosition(v.matrixWorld),y.position.applyMatrix4(g),f++}else if(v.isHemisphereLight){let y=n.hemi[x];y.direction.setFromMatrixPosition(v.matrixWorld),y.direction.transformDirection(g),x++}}}return{setup:a,setupView:c,state:n}}function qu(i){let t=new g_(i),e=[],n=[];function s(u){l.camera=u,e.length=0,n.length=0}function r(u){e.push(u)}function o(u){n.push(u)}function a(){t.setup(e)}function c(u){t.setupView(e,u)}let l={lightsArray:e,shadowsArray:n,camera:null,lights:t,transmissionRenderTarget:{}};return{init:s,state:l,setupLights:a,setupLightsView:c,pushLight:r,pushShadow:o}}function x_(i){let t=new WeakMap;function e(s,r=0){let o=t.get(s),a;return o===void 0?(a=new qu(i),t.set(s,[a])):r>=o.length?(a=new qu(i),o.push(a)):a=o[r],a}function n(){t=new WeakMap}return{get:e,dispose:n}}var bl=class extends ji{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Sp,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},Sl=class extends ji{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}},__=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,v_=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
#include <packing>
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = unpackRGBATo2Half( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ) );
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = unpackRGBAToDepth( texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ) );
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( squared_mean - mean * mean );
	gl_FragColor = pack2HalfToRGBA( vec2( mean, std_dev ) );
}`;function y_(i,t,e){let n=new Fr,s=new st,r=new st,o=new Be,a=new bl({depthPacking:wp}),c=new Sl,l={},u=e.maxTextureSize,h={[Ki]:mn,[mn]:Ki,[Ri]:Ri},f=new Vn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new st},radius:{value:4}},vertexShader:__,fragmentShader:v_}),d=f.clone();d.defines.HORIZONTAL_PASS=1;let p=new an;p.setAttribute("position",new Ze(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new de(p,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=rf;let m=this.type;this.render=function(C,T,P){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||C.length===0)return;let W=i.getRenderTarget(),_=i.getActiveCubeFace(),S=i.getActiveMipmapLevel(),z=i.state;z.setBlending(Yi),z.buffers.color.setClear(1,1,1,1),z.buffers.depth.setTest(!0),z.setScissorTest(!1);let N=m!==Ci&&this.type===Ci,B=m===Ci&&this.type!==Ci;for(let Y=0,F=C.length;Y<F;Y++){let Q=C[Y],H=Q.shadow;if(H===void 0){console.warn("THREE.WebGLShadowMap:",Q,"has no shadow.");continue}if(H.autoUpdate===!1&&H.needsUpdate===!1)continue;s.copy(H.mapSize);let ot=H.getFrameExtents();if(s.multiply(ot),r.copy(H.mapSize),(s.x>u||s.y>u)&&(s.x>u&&(r.x=Math.floor(u/ot.x),s.x=r.x*ot.x,H.mapSize.x=r.x),s.y>u&&(r.y=Math.floor(u/ot.y),s.y=r.y*ot.y,H.mapSize.y=r.y)),H.map===null||N===!0||B===!0){let lt=this.type!==Ci?{minFilter:Rn,magFilter:Rn}:{};H.map!==null&&H.map.dispose(),H.map=new Li(s.x,s.y,lt),H.map.texture.name=Q.name+".shadowMap",H.camera.updateProjectionMatrix()}i.setRenderTarget(H.map),i.clear();let ct=H.getViewportCount();for(let lt=0;lt<ct;lt++){let ee=H.getViewport(lt);o.set(r.x*ee.x,r.y*ee.y,r.x*ee.z,r.y*ee.w),z.viewport(o),H.updateMatrices(Q,lt),n=H.getFrustum(),y(T,P,H.camera,Q,this.type)}H.isPointLightShadow!==!0&&this.type===Ci&&b(H,P),H.needsUpdate=!1}m=this.type,g.needsUpdate=!1,i.setRenderTarget(W,_,S)};function b(C,T){let P=t.update(x);f.defines.VSM_SAMPLES!==C.blurSamples&&(f.defines.VSM_SAMPLES=C.blurSamples,d.defines.VSM_SAMPLES=C.blurSamples,f.needsUpdate=!0,d.needsUpdate=!0),C.mapPass===null&&(C.mapPass=new Li(s.x,s.y)),f.uniforms.shadow_pass.value=C.map.texture,f.uniforms.resolution.value=C.mapSize,f.uniforms.radius.value=C.radius,i.setRenderTarget(C.mapPass),i.clear(),i.renderBufferDirect(T,null,P,f,x,null),d.uniforms.shadow_pass.value=C.mapPass.texture,d.uniforms.resolution.value=C.mapSize,d.uniforms.radius.value=C.radius,i.setRenderTarget(C.map),i.clear(),i.renderBufferDirect(T,null,P,d,x,null)}function v(C,T,P,W){let _=null,S=P.isPointLight===!0?C.customDistanceMaterial:C.customDepthMaterial;if(S!==void 0)_=S;else if(_=P.isPointLight===!0?c:a,i.localClippingEnabled&&T.clipShadows===!0&&Array.isArray(T.clippingPlanes)&&T.clippingPlanes.length!==0||T.displacementMap&&T.displacementScale!==0||T.alphaMap&&T.alphaTest>0||T.map&&T.alphaTest>0){let z=_.uuid,N=T.uuid,B=l[z];B===void 0&&(B={},l[z]=B);let Y=B[N];Y===void 0&&(Y=_.clone(),B[N]=Y,T.addEventListener("dispose",R)),_=Y}if(_.visible=T.visible,_.wireframe=T.wireframe,W===Ci?_.side=T.shadowSide!==null?T.shadowSide:T.side:_.side=T.shadowSide!==null?T.shadowSide:h[T.side],_.alphaMap=T.alphaMap,_.alphaTest=T.alphaTest,_.map=T.map,_.clipShadows=T.clipShadows,_.clippingPlanes=T.clippingPlanes,_.clipIntersection=T.clipIntersection,_.displacementMap=T.displacementMap,_.displacementScale=T.displacementScale,_.displacementBias=T.displacementBias,_.wireframeLinewidth=T.wireframeLinewidth,_.linewidth=T.linewidth,P.isPointLight===!0&&_.isMeshDistanceMaterial===!0){let z=i.properties.get(_);z.light=P}return _}function y(C,T,P,W,_){if(C.visible===!1)return;if(C.layers.test(T.layers)&&(C.isMesh||C.isLine||C.isPoints)&&(C.castShadow||C.receiveShadow&&_===Ci)&&(!C.frustumCulled||n.intersectsObject(C))){C.modelViewMatrix.multiplyMatrices(P.matrixWorldInverse,C.matrixWorld);let N=t.update(C),B=C.material;if(Array.isArray(B)){let Y=N.groups;for(let F=0,Q=Y.length;F<Q;F++){let H=Y[F],ot=B[H.materialIndex];if(ot&&ot.visible){let ct=v(C,ot,W,_);C.onBeforeShadow(i,C,T,P,N,ct,H),i.renderBufferDirect(P,null,N,ct,C,H),C.onAfterShadow(i,C,T,P,N,ct,H)}}}else if(B.visible){let Y=v(C,B,W,_);C.onBeforeShadow(i,C,T,P,N,Y,null),i.renderBufferDirect(P,null,N,Y,C,null),C.onAfterShadow(i,C,T,P,N,Y,null)}}let z=C.children;for(let N=0,B=z.length;N<B;N++)y(z[N],T,P,W,_)}function R(C){C.target.removeEventListener("dispose",R);for(let P in l){let W=l[P],_=C.target.uuid;_ in W&&(W[_].dispose(),delete W[_])}}}var M_={[Tc]:Ac,[Cc]:Ic,[Rc]:Lc,[Ks]:Pc,[Ac]:Tc,[Ic]:Cc,[Lc]:Rc,[Pc]:Ks};function b_(i){function t(){let L=!1,Mt=new Be,X=null,j=new Be(0,0,0,0);return{setMask:function(xt){X!==xt&&!L&&(i.colorMask(xt,xt,xt,xt),X=xt)},setLocked:function(xt){L=xt},setClear:function(xt,bt,_e,Xe,Tn){Tn===!0&&(xt*=Xe,bt*=Xe,_e*=Xe),Mt.set(xt,bt,_e,Xe),j.equals(Mt)===!1&&(i.clearColor(xt,bt,_e,Xe),j.copy(Mt))},reset:function(){L=!1,X=null,j.set(-1,0,0,0)}}}function e(){let L=!1,Mt=!1,X=null,j=null,xt=null;return{setReversed:function(bt){Mt=bt},setTest:function(bt){bt?Tt(i.DEPTH_TEST):pt(i.DEPTH_TEST)},setMask:function(bt){X!==bt&&!L&&(i.depthMask(bt),X=bt)},setFunc:function(bt){if(Mt&&(bt=M_[bt]),j!==bt){switch(bt){case Tc:i.depthFunc(i.NEVER);break;case Ac:i.depthFunc(i.ALWAYS);break;case Cc:i.depthFunc(i.LESS);break;case Ks:i.depthFunc(i.LEQUAL);break;case Rc:i.depthFunc(i.EQUAL);break;case Pc:i.depthFunc(i.GEQUAL);break;case Ic:i.depthFunc(i.GREATER);break;case Lc:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}j=bt}},setLocked:function(bt){L=bt},setClear:function(bt){xt!==bt&&(i.clearDepth(bt),xt=bt)},reset:function(){L=!1,X=null,j=null,xt=null}}}function n(){let L=!1,Mt=null,X=null,j=null,xt=null,bt=null,_e=null,Xe=null,Tn=null;return{setTest:function(be){L||(be?Tt(i.STENCIL_TEST):pt(i.STENCIL_TEST))},setMask:function(be){Mt!==be&&!L&&(i.stencilMask(be),Mt=be)},setFunc:function(be,An,bi){(X!==be||j!==An||xt!==bi)&&(i.stencilFunc(be,An,bi),X=be,j=An,xt=bi)},setOp:function(be,An,bi){(bt!==be||_e!==An||Xe!==bi)&&(i.stencilOp(be,An,bi),bt=be,_e=An,Xe=bi)},setLocked:function(be){L=be},setClear:function(be){Tn!==be&&(i.clearStencil(be),Tn=be)},reset:function(){L=!1,Mt=null,X=null,j=null,xt=null,bt=null,_e=null,Xe=null,Tn=null}}}let s=new t,r=new e,o=new n,a=new WeakMap,c=new WeakMap,l={},u={},h=new WeakMap,f=[],d=null,p=!1,x=null,g=null,m=null,b=null,v=null,y=null,R=null,C=new Bt(0,0,0),T=0,P=!1,W=null,_=null,S=null,z=null,N=null,B=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),Y=!1,F=0,Q=i.getParameter(i.VERSION);Q.indexOf("WebGL")!==-1?(F=parseFloat(/^WebGL (\d)/.exec(Q)[1]),Y=F>=1):Q.indexOf("OpenGL ES")!==-1&&(F=parseFloat(/^OpenGL ES (\d)/.exec(Q)[1]),Y=F>=2);let H=null,ot={},ct=i.getParameter(i.SCISSOR_BOX),lt=i.getParameter(i.VIEWPORT),ee=new Be().fromArray(ct),zt=new Be().fromArray(lt);function G(L,Mt,X,j){let xt=new Uint8Array(4),bt=i.createTexture();i.bindTexture(L,bt),i.texParameteri(L,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(L,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let _e=0;_e<X;_e++)L===i.TEXTURE_3D||L===i.TEXTURE_2D_ARRAY?i.texImage3D(Mt,0,i.RGBA,1,1,j,0,i.RGBA,i.UNSIGNED_BYTE,xt):i.texImage2D(Mt+_e,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,xt);return bt}let et={};et[i.TEXTURE_2D]=G(i.TEXTURE_2D,i.TEXTURE_2D,1),et[i.TEXTURE_CUBE_MAP]=G(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),et[i.TEXTURE_2D_ARRAY]=G(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),et[i.TEXTURE_3D]=G(i.TEXTURE_3D,i.TEXTURE_3D,1,1),s.setClear(0,0,0,1),r.setClear(1),o.setClear(0),Tt(i.DEPTH_TEST),r.setFunc(Ks),at(!1),nt(jh),Tt(i.CULL_FACE),A(Yi);function Tt(L){l[L]!==!0&&(i.enable(L),l[L]=!0)}function pt(L){l[L]!==!1&&(i.disable(L),l[L]=!1)}function qt(L,Mt){return u[L]!==Mt?(i.bindFramebuffer(L,Mt),u[L]=Mt,L===i.DRAW_FRAMEBUFFER&&(u[i.FRAMEBUFFER]=Mt),L===i.FRAMEBUFFER&&(u[i.DRAW_FRAMEBUFFER]=Mt),!0):!1}function Gt(L,Mt){let X=f,j=!1;if(L){X=h.get(Mt),X===void 0&&(X=[],h.set(Mt,X));let xt=L.textures;if(X.length!==xt.length||X[0]!==i.COLOR_ATTACHMENT0){for(let bt=0,_e=xt.length;bt<_e;bt++)X[bt]=i.COLOR_ATTACHMENT0+bt;X.length=xt.length,j=!0}}else X[0]!==i.BACK&&(X[0]=i.BACK,j=!0);j&&i.drawBuffers(X)}function jt(L){return d!==L?(i.useProgram(L),d=L,!0):!1}let ce={[gs]:i.FUNC_ADD,[$d]:i.FUNC_SUBTRACT,[jd]:i.FUNC_REVERSE_SUBTRACT};ce[Qd]=i.MIN,ce[tp]=i.MAX;let K={[ep]:i.ZERO,[np]:i.ONE,[ip]:i.SRC_COLOR,[wc]:i.SRC_ALPHA,[lp]:i.SRC_ALPHA_SATURATE,[ap]:i.DST_COLOR,[rp]:i.DST_ALPHA,[sp]:i.ONE_MINUS_SRC_COLOR,[Ec]:i.ONE_MINUS_SRC_ALPHA,[cp]:i.ONE_MINUS_DST_COLOR,[op]:i.ONE_MINUS_DST_ALPHA,[hp]:i.CONSTANT_COLOR,[up]:i.ONE_MINUS_CONSTANT_COLOR,[fp]:i.CONSTANT_ALPHA,[dp]:i.ONE_MINUS_CONSTANT_ALPHA};function A(L,Mt,X,j,xt,bt,_e,Xe,Tn,be){if(L===Yi){p===!0&&(pt(i.BLEND),p=!1);return}if(p===!1&&(Tt(i.BLEND),p=!0),L!==Kd){if(L!==x||be!==P){if((g!==gs||v!==gs)&&(i.blendEquation(i.FUNC_ADD),g=gs,v=gs),be)switch(L){case qs:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Qh:i.blendFunc(i.ONE,i.ONE);break;case tu:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case eu:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",L);break}else switch(L){case qs:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Qh:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case tu:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case eu:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",L);break}m=null,b=null,y=null,R=null,C.set(0,0,0),T=0,x=L,P=be}return}xt=xt||Mt,bt=bt||X,_e=_e||j,(Mt!==g||xt!==v)&&(i.blendEquationSeparate(ce[Mt],ce[xt]),g=Mt,v=xt),(X!==m||j!==b||bt!==y||_e!==R)&&(i.blendFuncSeparate(K[X],K[j],K[bt],K[_e]),m=X,b=j,y=bt,R=_e),(Xe.equals(C)===!1||Tn!==T)&&(i.blendColor(Xe.r,Xe.g,Xe.b,Tn),C.copy(Xe),T=Tn),x=L,P=!1}function ht(L,Mt){L.side===Ri?pt(i.CULL_FACE):Tt(i.CULL_FACE);let X=L.side===mn;Mt&&(X=!X),at(X),L.blending===qs&&L.transparent===!1?A(Yi):A(L.blending,L.blendEquation,L.blendSrc,L.blendDst,L.blendEquationAlpha,L.blendSrcAlpha,L.blendDstAlpha,L.blendColor,L.blendAlpha,L.premultipliedAlpha),r.setFunc(L.depthFunc),r.setTest(L.depthTest),r.setMask(L.depthWrite),s.setMask(L.colorWrite);let j=L.stencilWrite;o.setTest(j),j&&(o.setMask(L.stencilWriteMask),o.setFunc(L.stencilFunc,L.stencilRef,L.stencilFuncMask),o.setOp(L.stencilFail,L.stencilZFail,L.stencilZPass)),Dt(L.polygonOffset,L.polygonOffsetFactor,L.polygonOffsetUnits),L.alphaToCoverage===!0?Tt(i.SAMPLE_ALPHA_TO_COVERAGE):pt(i.SAMPLE_ALPHA_TO_COVERAGE)}function at(L){W!==L&&(L?i.frontFace(i.CW):i.frontFace(i.CCW),W=L)}function nt(L){L!==Zd?(Tt(i.CULL_FACE),L!==_&&(L===jh?i.cullFace(i.BACK):L===Jd?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):pt(i.CULL_FACE),_=L}function ut(L){L!==S&&(Y&&i.lineWidth(L),S=L)}function Dt(L,Mt,X){L?(Tt(i.POLYGON_OFFSET_FILL),(z!==Mt||N!==X)&&(i.polygonOffset(Mt,X),z=Mt,N=X)):pt(i.POLYGON_OFFSET_FILL)}function yt(L){L?Tt(i.SCISSOR_TEST):pt(i.SCISSOR_TEST)}function E(L){L===void 0&&(L=i.TEXTURE0+B-1),H!==L&&(i.activeTexture(L),H=L)}function M(L,Mt,X){X===void 0&&(H===null?X=i.TEXTURE0+B-1:X=H);let j=ot[X];j===void 0&&(j={type:void 0,texture:void 0},ot[X]=j),(j.type!==L||j.texture!==Mt)&&(H!==X&&(i.activeTexture(X),H=X),i.bindTexture(L,Mt||et[L]),j.type=L,j.texture=Mt)}function O(){let L=ot[H];L!==void 0&&L.type!==void 0&&(i.bindTexture(L.type,null),L.type=void 0,L.texture=void 0)}function Z(){try{i.compressedTexImage2D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function $(){try{i.compressedTexImage3D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function J(){try{i.texSubImage2D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function It(){try{i.texSubImage3D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function ft(){try{i.compressedTexSubImage2D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function St(){try{i.compressedTexSubImage3D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function pe(){try{i.texStorage2D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function it(){try{i.texStorage3D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function wt(){try{i.texImage2D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function Kt(){try{i.texImage3D.apply(i,arguments)}catch(L){console.error("THREE.WebGLState:",L)}}function $t(L){ee.equals(L)===!1&&(i.scissor(L.x,L.y,L.z,L.w),ee.copy(L))}function At(L){zt.equals(L)===!1&&(i.viewport(L.x,L.y,L.z,L.w),zt.copy(L))}function me(L,Mt){let X=c.get(Mt);X===void 0&&(X=new WeakMap,c.set(Mt,X));let j=X.get(L);j===void 0&&(j=i.getUniformBlockIndex(Mt,L.name),X.set(L,j))}function ne(L,Mt){let j=c.get(Mt).get(L);a.get(Mt)!==j&&(i.uniformBlockBinding(Mt,j,L.__bindingPointIndex),a.set(Mt,j))}function Le(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),l={},H=null,ot={},u={},h=new WeakMap,f=[],d=null,p=!1,x=null,g=null,m=null,b=null,v=null,y=null,R=null,C=new Bt(0,0,0),T=0,P=!1,W=null,_=null,S=null,z=null,N=null,ee.set(0,0,i.canvas.width,i.canvas.height),zt.set(0,0,i.canvas.width,i.canvas.height),s.reset(),r.reset(),o.reset()}return{buffers:{color:s,depth:r,stencil:o},enable:Tt,disable:pt,bindFramebuffer:qt,drawBuffers:Gt,useProgram:jt,setBlending:A,setMaterial:ht,setFlipSided:at,setCullFace:nt,setLineWidth:ut,setPolygonOffset:Dt,setScissorTest:yt,activeTexture:E,bindTexture:M,unbindTexture:O,compressedTexImage2D:Z,compressedTexImage3D:$,texImage2D:wt,texImage3D:Kt,updateUBOMapping:me,uniformBlockBinding:ne,texStorage2D:pe,texStorage3D:it,texSubImage2D:J,texSubImage3D:It,compressedTexSubImage2D:ft,compressedTexSubImage3D:St,scissor:$t,viewport:At,reset:Le}}function Yu(i,t,e,n){let s=S_(n);switch(e){case hf:return i*t;case ff:return i*t;case df:return i*t*2;case Ql:return i*t/s.components*s.byteLength;case th:return i*t/s.components*s.byteLength;case pf:return i*t*2/s.components*s.byteLength;case eh:return i*t*2/s.components*s.byteLength;case uf:return i*t*3/s.components*s.byteLength;case Qn:return i*t*4/s.components*s.byteLength;case nh:return i*t*4/s.components*s.byteLength;case Ro:case Po:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case Io:case Lo:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case zc:case kc:return Math.max(i,16)*Math.max(t,8)/4;case Oc:case Bc:return Math.max(i,8)*Math.max(t,8)/2;case Vc:case Hc:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case Gc:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Wc:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Xc:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case qc:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case Yc:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case Zc:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case Jc:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case Kc:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case $c:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case jc:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case Qc:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case tl:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case el:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case nl:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case il:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case Uo:case sl:case rl:return Math.ceil(i/4)*Math.ceil(t/4)*16;case mf:case ol:return Math.ceil(i/4)*Math.ceil(t/4)*8;case al:case cl:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function S_(i){switch(i){case Ii:case af:return{byteLength:1,components:1};case Dr:case cf:case Vr:return{byteLength:2,components:1};case $l:case jl:return{byteLength:2,components:4};case Ms:case Kl:case hi:return{byteLength:4,components:1};case lf:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}function w_(i,t,e,n,s,r,o){let a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new st,u=new WeakMap,h,f=new WeakMap,d=!1;try{d=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function p(E,M){return d?new OffscreenCanvas(E,M):ko("canvas")}function x(E,M,O){let Z=1,$=yt(E);if(($.width>O||$.height>O)&&(Z=O/Math.max($.width,$.height)),Z<1)if(typeof HTMLImageElement<"u"&&E instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&E instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&E instanceof ImageBitmap||typeof VideoFrame<"u"&&E instanceof VideoFrame){let J=Math.floor(Z*$.width),It=Math.floor(Z*$.height);h===void 0&&(h=p(J,It));let ft=M?p(J,It):h;return ft.width=J,ft.height=It,ft.getContext("2d").drawImage(E,0,0,J,It),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+$.width+"x"+$.height+") to ("+J+"x"+It+")."),ft}else return"data"in E&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+$.width+"x"+$.height+")."),E;return E}function g(E){return E.generateMipmaps&&E.minFilter!==Rn&&E.minFilter!==jn}function m(E){i.generateMipmap(E)}function b(E,M,O,Z,$=!1){if(E!==null){if(i[E]!==void 0)return i[E];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+E+"'")}let J=M;if(M===i.RED&&(O===i.FLOAT&&(J=i.R32F),O===i.HALF_FLOAT&&(J=i.R16F),O===i.UNSIGNED_BYTE&&(J=i.R8)),M===i.RED_INTEGER&&(O===i.UNSIGNED_BYTE&&(J=i.R8UI),O===i.UNSIGNED_SHORT&&(J=i.R16UI),O===i.UNSIGNED_INT&&(J=i.R32UI),O===i.BYTE&&(J=i.R8I),O===i.SHORT&&(J=i.R16I),O===i.INT&&(J=i.R32I)),M===i.RG&&(O===i.FLOAT&&(J=i.RG32F),O===i.HALF_FLOAT&&(J=i.RG16F),O===i.UNSIGNED_BYTE&&(J=i.RG8)),M===i.RG_INTEGER&&(O===i.UNSIGNED_BYTE&&(J=i.RG8UI),O===i.UNSIGNED_SHORT&&(J=i.RG16UI),O===i.UNSIGNED_INT&&(J=i.RG32UI),O===i.BYTE&&(J=i.RG8I),O===i.SHORT&&(J=i.RG16I),O===i.INT&&(J=i.RG32I)),M===i.RGB_INTEGER&&(O===i.UNSIGNED_BYTE&&(J=i.RGB8UI),O===i.UNSIGNED_SHORT&&(J=i.RGB16UI),O===i.UNSIGNED_INT&&(J=i.RGB32UI),O===i.BYTE&&(J=i.RGB8I),O===i.SHORT&&(J=i.RGB16I),O===i.INT&&(J=i.RGB32I)),M===i.RGBA_INTEGER&&(O===i.UNSIGNED_BYTE&&(J=i.RGBA8UI),O===i.UNSIGNED_SHORT&&(J=i.RGBA16UI),O===i.UNSIGNED_INT&&(J=i.RGBA32UI),O===i.BYTE&&(J=i.RGBA8I),O===i.SHORT&&(J=i.RGBA16I),O===i.INT&&(J=i.RGBA32I)),M===i.RGB&&O===i.UNSIGNED_INT_5_9_9_9_REV&&(J=i.RGB9_E5),M===i.RGBA){let It=$?Fo:Te.getTransfer(Z);O===i.FLOAT&&(J=i.RGBA32F),O===i.HALF_FLOAT&&(J=i.RGBA16F),O===i.UNSIGNED_BYTE&&(J=It===De?i.SRGB8_ALPHA8:i.RGBA8),O===i.UNSIGNED_SHORT_4_4_4_4&&(J=i.RGBA4),O===i.UNSIGNED_SHORT_5_5_5_1&&(J=i.RGB5_A1)}return(J===i.R16F||J===i.R32F||J===i.RG16F||J===i.RG32F||J===i.RGBA16F||J===i.RGBA32F)&&t.get("EXT_color_buffer_float"),J}function v(E,M){let O;return E?M===null||M===Ms||M===Qs?O=i.DEPTH24_STENCIL8:M===hi?O=i.DEPTH32F_STENCIL8:M===Dr&&(O=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):M===null||M===Ms||M===Qs?O=i.DEPTH_COMPONENT24:M===hi?O=i.DEPTH_COMPONENT32F:M===Dr&&(O=i.DEPTH_COMPONENT16),O}function y(E,M){return g(E)===!0||E.isFramebufferTexture&&E.minFilter!==Rn&&E.minFilter!==jn?Math.log2(Math.max(M.width,M.height))+1:E.mipmaps!==void 0&&E.mipmaps.length>0?E.mipmaps.length:E.isCompressedTexture&&Array.isArray(E.image)?M.mipmaps.length:1}function R(E){let M=E.target;M.removeEventListener("dispose",R),T(M),M.isVideoTexture&&u.delete(M)}function C(E){let M=E.target;M.removeEventListener("dispose",C),W(M)}function T(E){let M=n.get(E);if(M.__webglInit===void 0)return;let O=E.source,Z=f.get(O);if(Z){let $=Z[M.__cacheKey];$.usedTimes--,$.usedTimes===0&&P(E),Object.keys(Z).length===0&&f.delete(O)}n.remove(E)}function P(E){let M=n.get(E);i.deleteTexture(M.__webglTexture);let O=E.source,Z=f.get(O);delete Z[M.__cacheKey],o.memory.textures--}function W(E){let M=n.get(E);if(E.depthTexture&&E.depthTexture.dispose(),E.isWebGLCubeRenderTarget)for(let Z=0;Z<6;Z++){if(Array.isArray(M.__webglFramebuffer[Z]))for(let $=0;$<M.__webglFramebuffer[Z].length;$++)i.deleteFramebuffer(M.__webglFramebuffer[Z][$]);else i.deleteFramebuffer(M.__webglFramebuffer[Z]);M.__webglDepthbuffer&&i.deleteRenderbuffer(M.__webglDepthbuffer[Z])}else{if(Array.isArray(M.__webglFramebuffer))for(let Z=0;Z<M.__webglFramebuffer.length;Z++)i.deleteFramebuffer(M.__webglFramebuffer[Z]);else i.deleteFramebuffer(M.__webglFramebuffer);if(M.__webglDepthbuffer&&i.deleteRenderbuffer(M.__webglDepthbuffer),M.__webglMultisampledFramebuffer&&i.deleteFramebuffer(M.__webglMultisampledFramebuffer),M.__webglColorRenderbuffer)for(let Z=0;Z<M.__webglColorRenderbuffer.length;Z++)M.__webglColorRenderbuffer[Z]&&i.deleteRenderbuffer(M.__webglColorRenderbuffer[Z]);M.__webglDepthRenderbuffer&&i.deleteRenderbuffer(M.__webglDepthRenderbuffer)}let O=E.textures;for(let Z=0,$=O.length;Z<$;Z++){let J=n.get(O[Z]);J.__webglTexture&&(i.deleteTexture(J.__webglTexture),o.memory.textures--),n.remove(O[Z])}n.remove(E)}let _=0;function S(){_=0}function z(){let E=_;return E>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+E+" texture units while this GPU supports only "+s.maxTextures),_+=1,E}function N(E){let M=[];return M.push(E.wrapS),M.push(E.wrapT),M.push(E.wrapR||0),M.push(E.magFilter),M.push(E.minFilter),M.push(E.anisotropy),M.push(E.internalFormat),M.push(E.format),M.push(E.type),M.push(E.generateMipmaps),M.push(E.premultiplyAlpha),M.push(E.flipY),M.push(E.unpackAlignment),M.push(E.colorSpace),M.join()}function B(E,M){let O=n.get(E);if(E.isVideoTexture&&ut(E),E.isRenderTargetTexture===!1&&E.version>0&&O.__version!==E.version){let Z=E.image;if(Z===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(Z.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{zt(O,E,M);return}}e.bindTexture(i.TEXTURE_2D,O.__webglTexture,i.TEXTURE0+M)}function Y(E,M){let O=n.get(E);if(E.version>0&&O.__version!==E.version){zt(O,E,M);return}e.bindTexture(i.TEXTURE_2D_ARRAY,O.__webglTexture,i.TEXTURE0+M)}function F(E,M){let O=n.get(E);if(E.version>0&&O.__version!==E.version){zt(O,E,M);return}e.bindTexture(i.TEXTURE_3D,O.__webglTexture,i.TEXTURE0+M)}function Q(E,M){let O=n.get(E);if(E.version>0&&O.__version!==E.version){G(O,E,M);return}e.bindTexture(i.TEXTURE_CUBE_MAP,O.__webglTexture,i.TEXTURE0+M)}let H={[Nc]:i.REPEAT,[vs]:i.CLAMP_TO_EDGE,[Fc]:i.MIRRORED_REPEAT},ot={[Rn]:i.NEAREST,[bp]:i.NEAREST_MIPMAP_NEAREST,[no]:i.NEAREST_MIPMAP_LINEAR,[jn]:i.LINEAR,[Ga]:i.LINEAR_MIPMAP_NEAREST,[ys]:i.LINEAR_MIPMAP_LINEAR},ct={[Tp]:i.NEVER,[Lp]:i.ALWAYS,[Ap]:i.LESS,[gf]:i.LEQUAL,[Cp]:i.EQUAL,[Ip]:i.GEQUAL,[Rp]:i.GREATER,[Pp]:i.NOTEQUAL};function lt(E,M){if(M.type===hi&&t.has("OES_texture_float_linear")===!1&&(M.magFilter===jn||M.magFilter===Ga||M.magFilter===no||M.magFilter===ys||M.minFilter===jn||M.minFilter===Ga||M.minFilter===no||M.minFilter===ys)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(E,i.TEXTURE_WRAP_S,H[M.wrapS]),i.texParameteri(E,i.TEXTURE_WRAP_T,H[M.wrapT]),(E===i.TEXTURE_3D||E===i.TEXTURE_2D_ARRAY)&&i.texParameteri(E,i.TEXTURE_WRAP_R,H[M.wrapR]),i.texParameteri(E,i.TEXTURE_MAG_FILTER,ot[M.magFilter]),i.texParameteri(E,i.TEXTURE_MIN_FILTER,ot[M.minFilter]),M.compareFunction&&(i.texParameteri(E,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(E,i.TEXTURE_COMPARE_FUNC,ct[M.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(M.magFilter===Rn||M.minFilter!==no&&M.minFilter!==ys||M.type===hi&&t.has("OES_texture_float_linear")===!1)return;if(M.anisotropy>1||n.get(M).__currentAnisotropy){let O=t.get("EXT_texture_filter_anisotropic");i.texParameterf(E,O.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(M.anisotropy,s.getMaxAnisotropy())),n.get(M).__currentAnisotropy=M.anisotropy}}}function ee(E,M){let O=!1;E.__webglInit===void 0&&(E.__webglInit=!0,M.addEventListener("dispose",R));let Z=M.source,$=f.get(Z);$===void 0&&($={},f.set(Z,$));let J=N(M);if(J!==E.__cacheKey){$[J]===void 0&&($[J]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,O=!0),$[J].usedTimes++;let It=$[E.__cacheKey];It!==void 0&&($[E.__cacheKey].usedTimes--,It.usedTimes===0&&P(M)),E.__cacheKey=J,E.__webglTexture=$[J].texture}return O}function zt(E,M,O){let Z=i.TEXTURE_2D;(M.isDataArrayTexture||M.isCompressedArrayTexture)&&(Z=i.TEXTURE_2D_ARRAY),M.isData3DTexture&&(Z=i.TEXTURE_3D);let $=ee(E,M),J=M.source;e.bindTexture(Z,E.__webglTexture,i.TEXTURE0+O);let It=n.get(J);if(J.version!==It.__version||$===!0){e.activeTexture(i.TEXTURE0+O);let ft=Te.getPrimaries(Te.workingColorSpace),St=M.colorSpace===qi?null:Te.getPrimaries(M.colorSpace),pe=M.colorSpace===qi||ft===St?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,M.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,M.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,M.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,pe);let it=x(M.image,!1,s.maxTextureSize);it=Dt(M,it);let wt=r.convert(M.format,M.colorSpace),Kt=r.convert(M.type),$t=b(M.internalFormat,wt,Kt,M.colorSpace,M.isVideoTexture);lt(Z,M);let At,me=M.mipmaps,ne=M.isVideoTexture!==!0,Le=It.__version===void 0||$===!0,L=J.dataReady,Mt=y(M,it);if(M.isDepthTexture)$t=v(M.format===tr,M.type),Le&&(ne?e.texStorage2D(i.TEXTURE_2D,1,$t,it.width,it.height):e.texImage2D(i.TEXTURE_2D,0,$t,it.width,it.height,0,wt,Kt,null));else if(M.isDataTexture)if(me.length>0){ne&&Le&&e.texStorage2D(i.TEXTURE_2D,Mt,$t,me[0].width,me[0].height);for(let X=0,j=me.length;X<j;X++)At=me[X],ne?L&&e.texSubImage2D(i.TEXTURE_2D,X,0,0,At.width,At.height,wt,Kt,At.data):e.texImage2D(i.TEXTURE_2D,X,$t,At.width,At.height,0,wt,Kt,At.data);M.generateMipmaps=!1}else ne?(Le&&e.texStorage2D(i.TEXTURE_2D,Mt,$t,it.width,it.height),L&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,it.width,it.height,wt,Kt,it.data)):e.texImage2D(i.TEXTURE_2D,0,$t,it.width,it.height,0,wt,Kt,it.data);else if(M.isCompressedTexture)if(M.isCompressedArrayTexture){ne&&Le&&e.texStorage3D(i.TEXTURE_2D_ARRAY,Mt,$t,me[0].width,me[0].height,it.depth);for(let X=0,j=me.length;X<j;X++)if(At=me[X],M.format!==Qn)if(wt!==null)if(ne){if(L)if(M.layerUpdates.size>0){let xt=Yu(At.width,At.height,M.format,M.type);for(let bt of M.layerUpdates){let _e=At.data.subarray(bt*xt/At.data.BYTES_PER_ELEMENT,(bt+1)*xt/At.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,X,0,0,bt,At.width,At.height,1,wt,_e,0,0)}M.clearLayerUpdates()}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,X,0,0,0,At.width,At.height,it.depth,wt,At.data,0,0)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,X,$t,At.width,At.height,it.depth,0,At.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else ne?L&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,X,0,0,0,At.width,At.height,it.depth,wt,Kt,At.data):e.texImage3D(i.TEXTURE_2D_ARRAY,X,$t,At.width,At.height,it.depth,0,wt,Kt,At.data)}else{ne&&Le&&e.texStorage2D(i.TEXTURE_2D,Mt,$t,me[0].width,me[0].height);for(let X=0,j=me.length;X<j;X++)At=me[X],M.format!==Qn?wt!==null?ne?L&&e.compressedTexSubImage2D(i.TEXTURE_2D,X,0,0,At.width,At.height,wt,At.data):e.compressedTexImage2D(i.TEXTURE_2D,X,$t,At.width,At.height,0,At.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):ne?L&&e.texSubImage2D(i.TEXTURE_2D,X,0,0,At.width,At.height,wt,Kt,At.data):e.texImage2D(i.TEXTURE_2D,X,$t,At.width,At.height,0,wt,Kt,At.data)}else if(M.isDataArrayTexture)if(ne){if(Le&&e.texStorage3D(i.TEXTURE_2D_ARRAY,Mt,$t,it.width,it.height,it.depth),L)if(M.layerUpdates.size>0){let X=Yu(it.width,it.height,M.format,M.type);for(let j of M.layerUpdates){let xt=it.data.subarray(j*X/it.data.BYTES_PER_ELEMENT,(j+1)*X/it.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,j,it.width,it.height,1,wt,Kt,xt)}M.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,it.width,it.height,it.depth,wt,Kt,it.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,$t,it.width,it.height,it.depth,0,wt,Kt,it.data);else if(M.isData3DTexture)ne?(Le&&e.texStorage3D(i.TEXTURE_3D,Mt,$t,it.width,it.height,it.depth),L&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,it.width,it.height,it.depth,wt,Kt,it.data)):e.texImage3D(i.TEXTURE_3D,0,$t,it.width,it.height,it.depth,0,wt,Kt,it.data);else if(M.isFramebufferTexture){if(Le)if(ne)e.texStorage2D(i.TEXTURE_2D,Mt,$t,it.width,it.height);else{let X=it.width,j=it.height;for(let xt=0;xt<Mt;xt++)e.texImage2D(i.TEXTURE_2D,xt,$t,X,j,0,wt,Kt,null),X>>=1,j>>=1}}else if(me.length>0){if(ne&&Le){let X=yt(me[0]);e.texStorage2D(i.TEXTURE_2D,Mt,$t,X.width,X.height)}for(let X=0,j=me.length;X<j;X++)At=me[X],ne?L&&e.texSubImage2D(i.TEXTURE_2D,X,0,0,wt,Kt,At):e.texImage2D(i.TEXTURE_2D,X,$t,wt,Kt,At);M.generateMipmaps=!1}else if(ne){if(Le){let X=yt(it);e.texStorage2D(i.TEXTURE_2D,Mt,$t,X.width,X.height)}L&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,wt,Kt,it)}else e.texImage2D(i.TEXTURE_2D,0,$t,wt,Kt,it);g(M)&&m(Z),It.__version=J.version,M.onUpdate&&M.onUpdate(M)}E.__version=M.version}function G(E,M,O){if(M.image.length!==6)return;let Z=ee(E,M),$=M.source;e.bindTexture(i.TEXTURE_CUBE_MAP,E.__webglTexture,i.TEXTURE0+O);let J=n.get($);if($.version!==J.__version||Z===!0){e.activeTexture(i.TEXTURE0+O);let It=Te.getPrimaries(Te.workingColorSpace),ft=M.colorSpace===qi?null:Te.getPrimaries(M.colorSpace),St=M.colorSpace===qi||It===ft?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,M.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,M.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,M.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,St);let pe=M.isCompressedTexture||M.image[0].isCompressedTexture,it=M.image[0]&&M.image[0].isDataTexture,wt=[];for(let j=0;j<6;j++)!pe&&!it?wt[j]=x(M.image[j],!0,s.maxCubemapSize):wt[j]=it?M.image[j].image:M.image[j],wt[j]=Dt(M,wt[j]);let Kt=wt[0],$t=r.convert(M.format,M.colorSpace),At=r.convert(M.type),me=b(M.internalFormat,$t,At,M.colorSpace),ne=M.isVideoTexture!==!0,Le=J.__version===void 0||Z===!0,L=$.dataReady,Mt=y(M,Kt);lt(i.TEXTURE_CUBE_MAP,M);let X;if(pe){ne&&Le&&e.texStorage2D(i.TEXTURE_CUBE_MAP,Mt,me,Kt.width,Kt.height);for(let j=0;j<6;j++){X=wt[j].mipmaps;for(let xt=0;xt<X.length;xt++){let bt=X[xt];M.format!==Qn?$t!==null?ne?L&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+j,xt,0,0,bt.width,bt.height,$t,bt.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+j,xt,me,bt.width,bt.height,0,bt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):ne?L&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+j,xt,0,0,bt.width,bt.height,$t,At,bt.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+j,xt,me,bt.width,bt.height,0,$t,At,bt.data)}}}else{if(X=M.mipmaps,ne&&Le){X.length>0&&Mt++;let j=yt(wt[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,Mt,me,j.width,j.height)}for(let j=0;j<6;j++)if(it){ne?L&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,0,0,wt[j].width,wt[j].height,$t,At,wt[j].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,me,wt[j].width,wt[j].height,0,$t,At,wt[j].data);for(let xt=0;xt<X.length;xt++){let _e=X[xt].image[j].image;ne?L&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+j,xt+1,0,0,_e.width,_e.height,$t,At,_e.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+j,xt+1,me,_e.width,_e.height,0,$t,At,_e.data)}}else{ne?L&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,0,0,$t,At,wt[j]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+j,0,me,$t,At,wt[j]);for(let xt=0;xt<X.length;xt++){let bt=X[xt];ne?L&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+j,xt+1,0,0,$t,At,bt.image[j]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+j,xt+1,me,$t,At,bt.image[j])}}}g(M)&&m(i.TEXTURE_CUBE_MAP),J.__version=$.version,M.onUpdate&&M.onUpdate(M)}E.__version=M.version}function et(E,M,O,Z,$,J){let It=r.convert(O.format,O.colorSpace),ft=r.convert(O.type),St=b(O.internalFormat,It,ft,O.colorSpace);if(!n.get(M).__hasExternalTextures){let it=Math.max(1,M.width>>J),wt=Math.max(1,M.height>>J);$===i.TEXTURE_3D||$===i.TEXTURE_2D_ARRAY?e.texImage3D($,J,St,it,wt,M.depth,0,It,ft,null):e.texImage2D($,J,St,it,wt,0,It,ft,null)}e.bindFramebuffer(i.FRAMEBUFFER,E),nt(M)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,Z,$,n.get(O).__webglTexture,0,at(M)):($===i.TEXTURE_2D||$>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&$<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,Z,$,n.get(O).__webglTexture,J),e.bindFramebuffer(i.FRAMEBUFFER,null)}function Tt(E,M,O){if(i.bindRenderbuffer(i.RENDERBUFFER,E),M.depthBuffer){let Z=M.depthTexture,$=Z&&Z.isDepthTexture?Z.type:null,J=v(M.stencilBuffer,$),It=M.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ft=at(M);nt(M)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,ft,J,M.width,M.height):O?i.renderbufferStorageMultisample(i.RENDERBUFFER,ft,J,M.width,M.height):i.renderbufferStorage(i.RENDERBUFFER,J,M.width,M.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,It,i.RENDERBUFFER,E)}else{let Z=M.textures;for(let $=0;$<Z.length;$++){let J=Z[$],It=r.convert(J.format,J.colorSpace),ft=r.convert(J.type),St=b(J.internalFormat,It,ft,J.colorSpace),pe=at(M);O&&nt(M)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,pe,St,M.width,M.height):nt(M)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,pe,St,M.width,M.height):i.renderbufferStorage(i.RENDERBUFFER,St,M.width,M.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function pt(E,M){if(M&&M.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(i.FRAMEBUFFER,E),!(M.depthTexture&&M.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");(!n.get(M.depthTexture).__webglTexture||M.depthTexture.image.width!==M.width||M.depthTexture.image.height!==M.height)&&(M.depthTexture.image.width=M.width,M.depthTexture.image.height=M.height,M.depthTexture.needsUpdate=!0),B(M.depthTexture,0);let Z=n.get(M.depthTexture).__webglTexture,$=at(M);if(M.depthTexture.format===Ys)nt(M)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,Z,0,$):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,Z,0);else if(M.depthTexture.format===tr)nt(M)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,Z,0,$):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,Z,0);else throw new Error("Unknown depthTexture format")}function qt(E){let M=n.get(E),O=E.isWebGLCubeRenderTarget===!0;if(M.__boundDepthTexture!==E.depthTexture){let Z=E.depthTexture;if(M.__depthDisposeCallback&&M.__depthDisposeCallback(),Z){let $=()=>{delete M.__boundDepthTexture,delete M.__depthDisposeCallback,Z.removeEventListener("dispose",$)};Z.addEventListener("dispose",$),M.__depthDisposeCallback=$}M.__boundDepthTexture=Z}if(E.depthTexture&&!M.__autoAllocateDepthBuffer){if(O)throw new Error("target.depthTexture not supported in Cube render targets");pt(M.__webglFramebuffer,E)}else if(O){M.__webglDepthbuffer=[];for(let Z=0;Z<6;Z++)if(e.bindFramebuffer(i.FRAMEBUFFER,M.__webglFramebuffer[Z]),M.__webglDepthbuffer[Z]===void 0)M.__webglDepthbuffer[Z]=i.createRenderbuffer(),Tt(M.__webglDepthbuffer[Z],E,!1);else{let $=E.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,J=M.__webglDepthbuffer[Z];i.bindRenderbuffer(i.RENDERBUFFER,J),i.framebufferRenderbuffer(i.FRAMEBUFFER,$,i.RENDERBUFFER,J)}}else if(e.bindFramebuffer(i.FRAMEBUFFER,M.__webglFramebuffer),M.__webglDepthbuffer===void 0)M.__webglDepthbuffer=i.createRenderbuffer(),Tt(M.__webglDepthbuffer,E,!1);else{let Z=E.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,$=M.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,$),i.framebufferRenderbuffer(i.FRAMEBUFFER,Z,i.RENDERBUFFER,$)}e.bindFramebuffer(i.FRAMEBUFFER,null)}function Gt(E,M,O){let Z=n.get(E);M!==void 0&&et(Z.__webglFramebuffer,E,E.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),O!==void 0&&qt(E)}function jt(E){let M=E.texture,O=n.get(E),Z=n.get(M);E.addEventListener("dispose",C);let $=E.textures,J=E.isWebGLCubeRenderTarget===!0,It=$.length>1;if(It||(Z.__webglTexture===void 0&&(Z.__webglTexture=i.createTexture()),Z.__version=M.version,o.memory.textures++),J){O.__webglFramebuffer=[];for(let ft=0;ft<6;ft++)if(M.mipmaps&&M.mipmaps.length>0){O.__webglFramebuffer[ft]=[];for(let St=0;St<M.mipmaps.length;St++)O.__webglFramebuffer[ft][St]=i.createFramebuffer()}else O.__webglFramebuffer[ft]=i.createFramebuffer()}else{if(M.mipmaps&&M.mipmaps.length>0){O.__webglFramebuffer=[];for(let ft=0;ft<M.mipmaps.length;ft++)O.__webglFramebuffer[ft]=i.createFramebuffer()}else O.__webglFramebuffer=i.createFramebuffer();if(It)for(let ft=0,St=$.length;ft<St;ft++){let pe=n.get($[ft]);pe.__webglTexture===void 0&&(pe.__webglTexture=i.createTexture(),o.memory.textures++)}if(E.samples>0&&nt(E)===!1){O.__webglMultisampledFramebuffer=i.createFramebuffer(),O.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,O.__webglMultisampledFramebuffer);for(let ft=0;ft<$.length;ft++){let St=$[ft];O.__webglColorRenderbuffer[ft]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,O.__webglColorRenderbuffer[ft]);let pe=r.convert(St.format,St.colorSpace),it=r.convert(St.type),wt=b(St.internalFormat,pe,it,St.colorSpace,E.isXRRenderTarget===!0),Kt=at(E);i.renderbufferStorageMultisample(i.RENDERBUFFER,Kt,wt,E.width,E.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ft,i.RENDERBUFFER,O.__webglColorRenderbuffer[ft])}i.bindRenderbuffer(i.RENDERBUFFER,null),E.depthBuffer&&(O.__webglDepthRenderbuffer=i.createRenderbuffer(),Tt(O.__webglDepthRenderbuffer,E,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(J){e.bindTexture(i.TEXTURE_CUBE_MAP,Z.__webglTexture),lt(i.TEXTURE_CUBE_MAP,M);for(let ft=0;ft<6;ft++)if(M.mipmaps&&M.mipmaps.length>0)for(let St=0;St<M.mipmaps.length;St++)et(O.__webglFramebuffer[ft][St],E,M,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ft,St);else et(O.__webglFramebuffer[ft],E,M,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ft,0);g(M)&&m(i.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(It){for(let ft=0,St=$.length;ft<St;ft++){let pe=$[ft],it=n.get(pe);e.bindTexture(i.TEXTURE_2D,it.__webglTexture),lt(i.TEXTURE_2D,pe),et(O.__webglFramebuffer,E,pe,i.COLOR_ATTACHMENT0+ft,i.TEXTURE_2D,0),g(pe)&&m(i.TEXTURE_2D)}e.unbindTexture()}else{let ft=i.TEXTURE_2D;if((E.isWebGL3DRenderTarget||E.isWebGLArrayRenderTarget)&&(ft=E.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(ft,Z.__webglTexture),lt(ft,M),M.mipmaps&&M.mipmaps.length>0)for(let St=0;St<M.mipmaps.length;St++)et(O.__webglFramebuffer[St],E,M,i.COLOR_ATTACHMENT0,ft,St);else et(O.__webglFramebuffer,E,M,i.COLOR_ATTACHMENT0,ft,0);g(M)&&m(ft),e.unbindTexture()}E.depthBuffer&&qt(E)}function ce(E){let M=E.textures;for(let O=0,Z=M.length;O<Z;O++){let $=M[O];if(g($)){let J=E.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:i.TEXTURE_2D,It=n.get($).__webglTexture;e.bindTexture(J,It),m(J),e.unbindTexture()}}}let K=[],A=[];function ht(E){if(E.samples>0){if(nt(E)===!1){let M=E.textures,O=E.width,Z=E.height,$=i.COLOR_BUFFER_BIT,J=E.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,It=n.get(E),ft=M.length>1;if(ft)for(let St=0;St<M.length;St++)e.bindFramebuffer(i.FRAMEBUFFER,It.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+St,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,It.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+St,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,It.__webglMultisampledFramebuffer),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,It.__webglFramebuffer);for(let St=0;St<M.length;St++){if(E.resolveDepthBuffer&&(E.depthBuffer&&($|=i.DEPTH_BUFFER_BIT),E.stencilBuffer&&E.resolveStencilBuffer&&($|=i.STENCIL_BUFFER_BIT)),ft){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,It.__webglColorRenderbuffer[St]);let pe=n.get(M[St]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,pe,0)}i.blitFramebuffer(0,0,O,Z,0,0,O,Z,$,i.NEAREST),c===!0&&(K.length=0,A.length=0,K.push(i.COLOR_ATTACHMENT0+St),E.depthBuffer&&E.resolveDepthBuffer===!1&&(K.push(J),A.push(J),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,A)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,K))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),ft)for(let St=0;St<M.length;St++){e.bindFramebuffer(i.FRAMEBUFFER,It.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+St,i.RENDERBUFFER,It.__webglColorRenderbuffer[St]);let pe=n.get(M[St]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,It.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+St,i.TEXTURE_2D,pe,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,It.__webglMultisampledFramebuffer)}else if(E.depthBuffer&&E.resolveDepthBuffer===!1&&c){let M=E.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[M])}}}function at(E){return Math.min(s.maxSamples,E.samples)}function nt(E){let M=n.get(E);return E.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&M.__useRenderToTexture!==!1}function ut(E){let M=o.render.frame;u.get(E)!==M&&(u.set(E,M),E.update())}function Dt(E,M){let O=E.colorSpace,Z=E.format,$=E.type;return E.isCompressedTexture===!0||E.isVideoTexture===!0||O!==es&&O!==qi&&(Te.getTransfer(O)===De?(Z!==Qn||$!==Ii)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",O)),M}function yt(E){return typeof HTMLImageElement<"u"&&E instanceof HTMLImageElement?(l.width=E.naturalWidth||E.width,l.height=E.naturalHeight||E.height):typeof VideoFrame<"u"&&E instanceof VideoFrame?(l.width=E.displayWidth,l.height=E.displayHeight):(l.width=E.width,l.height=E.height),l}this.allocateTextureUnit=z,this.resetTextureUnits=S,this.setTexture2D=B,this.setTexture2DArray=Y,this.setTexture3D=F,this.setTextureCube=Q,this.rebindTextures=Gt,this.setupRenderTarget=jt,this.updateRenderTargetMipmap=ce,this.updateMultisampleRenderTarget=ht,this.setupDepthRenderbuffer=qt,this.setupFrameBufferTexture=et,this.useMultisampledRTT=nt}function E_(i,t){function e(n,s=qi){let r,o=Te.getTransfer(s);if(n===Ii)return i.UNSIGNED_BYTE;if(n===$l)return i.UNSIGNED_SHORT_4_4_4_4;if(n===jl)return i.UNSIGNED_SHORT_5_5_5_1;if(n===lf)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===af)return i.BYTE;if(n===cf)return i.SHORT;if(n===Dr)return i.UNSIGNED_SHORT;if(n===Kl)return i.INT;if(n===Ms)return i.UNSIGNED_INT;if(n===hi)return i.FLOAT;if(n===Vr)return i.HALF_FLOAT;if(n===hf)return i.ALPHA;if(n===uf)return i.RGB;if(n===Qn)return i.RGBA;if(n===ff)return i.LUMINANCE;if(n===df)return i.LUMINANCE_ALPHA;if(n===Ys)return i.DEPTH_COMPONENT;if(n===tr)return i.DEPTH_STENCIL;if(n===Ql)return i.RED;if(n===th)return i.RED_INTEGER;if(n===pf)return i.RG;if(n===eh)return i.RG_INTEGER;if(n===nh)return i.RGBA_INTEGER;if(n===Ro||n===Po||n===Io||n===Lo)if(o===De)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Ro)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Po)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Io)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Lo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Ro)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Po)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Io)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Lo)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Oc||n===zc||n===Bc||n===kc)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Oc)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===zc)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Bc)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===kc)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Vc||n===Hc||n===Gc)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Vc||n===Hc)return o===De?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Gc)return o===De?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===Wc||n===Xc||n===qc||n===Yc||n===Zc||n===Jc||n===Kc||n===$c||n===jc||n===Qc||n===tl||n===el||n===nl||n===il)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Wc)return o===De?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Xc)return o===De?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===qc)return o===De?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Yc)return o===De?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Zc)return o===De?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Jc)return o===De?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Kc)return o===De?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===$c)return o===De?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===jc)return o===De?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Qc)return o===De?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===tl)return o===De?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===el)return o===De?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===nl)return o===De?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===il)return o===De?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Uo||n===sl||n===rl)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===Uo)return o===De?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===sl)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===rl)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===mf||n===ol||n===al||n===cl)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===Uo)return r.COMPRESSED_RED_RGTC1_EXT;if(n===ol)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===al)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===cl)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Qs?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}var wl=class extends bn{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}},Ye=class extends Sn{constructor(){super(),this.isGroup=!0,this.type="Group"}},T_={type:"move"},Ir=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Ye,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Ye,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new I,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new I),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Ye,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new I,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new I),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,o=null,a=this._targetRay,c=this._grip,l=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(l&&t.hand){o=!0;for(let x of t.hand.values()){let g=e.getJointPose(x,n),m=this._getHandJoint(l,x);g!==null&&(m.matrix.fromArray(g.transform.matrix),m.matrix.decompose(m.position,m.rotation,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=g.radius),m.visible=g!==null}let u=l.joints["index-finger-tip"],h=l.joints["thumb-tip"],f=u.position.distanceTo(h.position),d=.02,p=.005;l.inputState.pinching&&f>d+p?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!l.inputState.pinching&&f<=d-p&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else c!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1));a!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(T_)))}return a!==null&&(a.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new Ye;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},A_=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,C_=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,El=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,n){if(this.texture===null){let s=new Nn,r=t.properties.get(s);r.__webglTexture=e.texture,(e.depthNear!=n.depthNear||e.depthFar!=n.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=s}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new Vn({vertexShader:A_,fragmentShader:C_,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new de(new nr(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Tl=class extends $i{constructor(t,e){super();let n=this,s=null,r=1,o=null,a="local-floor",c=1,l=null,u=null,h=null,f=null,d=null,p=null,x=new El,g=e.getContextAttributes(),m=null,b=null,v=[],y=[],R=new st,C=null,T=new bn;T.layers.enable(1),T.viewport=new Be;let P=new bn;P.layers.enable(2),P.viewport=new Be;let W=[T,P],_=new wl;_.layers.enable(1),_.layers.enable(2);let S=null,z=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(G){let et=v[G];return et===void 0&&(et=new Ir,v[G]=et),et.getTargetRaySpace()},this.getControllerGrip=function(G){let et=v[G];return et===void 0&&(et=new Ir,v[G]=et),et.getGripSpace()},this.getHand=function(G){let et=v[G];return et===void 0&&(et=new Ir,v[G]=et),et.getHandSpace()};function N(G){let et=y.indexOf(G.inputSource);if(et===-1)return;let Tt=v[et];Tt!==void 0&&(Tt.update(G.inputSource,G.frame,l||o),Tt.dispatchEvent({type:G.type,data:G.inputSource}))}function B(){s.removeEventListener("select",N),s.removeEventListener("selectstart",N),s.removeEventListener("selectend",N),s.removeEventListener("squeeze",N),s.removeEventListener("squeezestart",N),s.removeEventListener("squeezeend",N),s.removeEventListener("end",B),s.removeEventListener("inputsourceschange",Y);for(let G=0;G<v.length;G++){let et=y[G];et!==null&&(y[G]=null,v[G].disconnect(et))}S=null,z=null,x.reset(),t.setRenderTarget(m),d=null,f=null,h=null,s=null,b=null,zt.stop(),n.isPresenting=!1,t.setPixelRatio(C),t.setSize(R.width,R.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(G){r=G,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(G){a=G,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||o},this.setReferenceSpace=function(G){l=G},this.getBaseLayer=function(){return f!==null?f:d},this.getBinding=function(){return h},this.getFrame=function(){return p},this.getSession=function(){return s},this.setSession=async function(G){if(s=G,s!==null){if(m=t.getRenderTarget(),s.addEventListener("select",N),s.addEventListener("selectstart",N),s.addEventListener("selectend",N),s.addEventListener("squeeze",N),s.addEventListener("squeezestart",N),s.addEventListener("squeezeend",N),s.addEventListener("end",B),s.addEventListener("inputsourceschange",Y),g.xrCompatible!==!0&&await e.makeXRCompatible(),C=t.getPixelRatio(),t.getSize(R),s.renderState.layers===void 0){let et={antialias:g.antialias,alpha:!0,depth:g.depth,stencil:g.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(s,e,et),s.updateRenderState({baseLayer:d}),t.setPixelRatio(1),t.setSize(d.framebufferWidth,d.framebufferHeight,!1),b=new Li(d.framebufferWidth,d.framebufferHeight,{format:Qn,type:Ii,colorSpace:t.outputColorSpace,stencilBuffer:g.stencil})}else{let et=null,Tt=null,pt=null;g.depth&&(pt=g.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,et=g.stencil?tr:Ys,Tt=g.stencil?Qs:Ms);let qt={colorFormat:e.RGBA8,depthFormat:pt,scaleFactor:r};h=new XRWebGLBinding(s,e),f=h.createProjectionLayer(qt),s.updateRenderState({layers:[f]}),t.setPixelRatio(1),t.setSize(f.textureWidth,f.textureHeight,!1),b=new Li(f.textureWidth,f.textureHeight,{format:Qn,type:Ii,depthTexture:new Jo(f.textureWidth,f.textureHeight,Tt,void 0,void 0,void 0,void 0,void 0,void 0,et),stencilBuffer:g.stencil,colorSpace:t.outputColorSpace,samples:g.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1})}b.isXRRenderTarget=!0,this.setFoveation(c),l=null,o=await s.requestReferenceSpace(a),zt.setContext(s),zt.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return x.getDepthTexture()};function Y(G){for(let et=0;et<G.removed.length;et++){let Tt=G.removed[et],pt=y.indexOf(Tt);pt>=0&&(y[pt]=null,v[pt].disconnect(Tt))}for(let et=0;et<G.added.length;et++){let Tt=G.added[et],pt=y.indexOf(Tt);if(pt===-1){for(let Gt=0;Gt<v.length;Gt++)if(Gt>=y.length){y.push(Tt),pt=Gt;break}else if(y[Gt]===null){y[Gt]=Tt,pt=Gt;break}if(pt===-1)break}let qt=v[pt];qt&&qt.connect(Tt)}}let F=new I,Q=new I;function H(G,et,Tt){F.setFromMatrixPosition(et.matrixWorld),Q.setFromMatrixPosition(Tt.matrixWorld);let pt=F.distanceTo(Q),qt=et.projectionMatrix.elements,Gt=Tt.projectionMatrix.elements,jt=qt[14]/(qt[10]-1),ce=qt[14]/(qt[10]+1),K=(qt[9]+1)/qt[5],A=(qt[9]-1)/qt[5],ht=(qt[8]-1)/qt[0],at=(Gt[8]+1)/Gt[0],nt=jt*ht,ut=jt*at,Dt=pt/(-ht+at),yt=Dt*-ht;if(et.matrixWorld.decompose(G.position,G.quaternion,G.scale),G.translateX(yt),G.translateZ(Dt),G.matrixWorld.compose(G.position,G.quaternion,G.scale),G.matrixWorldInverse.copy(G.matrixWorld).invert(),qt[10]===-1)G.projectionMatrix.copy(et.projectionMatrix),G.projectionMatrixInverse.copy(et.projectionMatrixInverse);else{let E=jt+Dt,M=ce+Dt,O=nt-yt,Z=ut+(pt-yt),$=K*ce/M*E,J=A*ce/M*E;G.projectionMatrix.makePerspective(O,Z,$,J,E,M),G.projectionMatrixInverse.copy(G.projectionMatrix).invert()}}function ot(G,et){et===null?G.matrixWorld.copy(G.matrix):G.matrixWorld.multiplyMatrices(et.matrixWorld,G.matrix),G.matrixWorldInverse.copy(G.matrixWorld).invert()}this.updateCamera=function(G){if(s===null)return;let et=G.near,Tt=G.far;x.texture!==null&&(x.depthNear>0&&(et=x.depthNear),x.depthFar>0&&(Tt=x.depthFar)),_.near=P.near=T.near=et,_.far=P.far=T.far=Tt,(S!==_.near||z!==_.far)&&(s.updateRenderState({depthNear:_.near,depthFar:_.far}),S=_.near,z=_.far);let pt=G.parent,qt=_.cameras;ot(_,pt);for(let Gt=0;Gt<qt.length;Gt++)ot(qt[Gt],pt);qt.length===2?H(_,T,P):_.projectionMatrix.copy(T.projectionMatrix),ct(G,_,pt)};function ct(G,et,Tt){Tt===null?G.matrix.copy(et.matrixWorld):(G.matrix.copy(Tt.matrixWorld),G.matrix.invert(),G.matrix.multiply(et.matrixWorld)),G.matrix.decompose(G.position,G.quaternion,G.scale),G.updateMatrixWorld(!0),G.projectionMatrix.copy(et.projectionMatrix),G.projectionMatrixInverse.copy(et.projectionMatrixInverse),G.isPerspectiveCamera&&(G.fov=hl*2*Math.atan(1/G.projectionMatrix.elements[5]),G.zoom=1)}this.getCamera=function(){return _},this.getFoveation=function(){if(!(f===null&&d===null))return c},this.setFoveation=function(G){c=G,f!==null&&(f.fixedFoveation=G),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=G)},this.hasDepthSensing=function(){return x.texture!==null},this.getDepthSensingMesh=function(){return x.getMesh(_)};let lt=null;function ee(G,et){if(u=et.getViewerPose(l||o),p=et,u!==null){let Tt=u.views;d!==null&&(t.setRenderTargetFramebuffer(b,d.framebuffer),t.setRenderTarget(b));let pt=!1;Tt.length!==_.cameras.length&&(_.cameras.length=0,pt=!0);for(let Gt=0;Gt<Tt.length;Gt++){let jt=Tt[Gt],ce=null;if(d!==null)ce=d.getViewport(jt);else{let A=h.getViewSubImage(f,jt);ce=A.viewport,Gt===0&&(t.setRenderTargetTextures(b,A.colorTexture,f.ignoreDepthValues?void 0:A.depthStencilTexture),t.setRenderTarget(b))}let K=W[Gt];K===void 0&&(K=new bn,K.layers.enable(Gt),K.viewport=new Be,W[Gt]=K),K.matrix.fromArray(jt.transform.matrix),K.matrix.decompose(K.position,K.quaternion,K.scale),K.projectionMatrix.fromArray(jt.projectionMatrix),K.projectionMatrixInverse.copy(K.projectionMatrix).invert(),K.viewport.set(ce.x,ce.y,ce.width,ce.height),Gt===0&&(_.matrix.copy(K.matrix),_.matrix.decompose(_.position,_.quaternion,_.scale)),pt===!0&&_.cameras.push(K)}let qt=s.enabledFeatures;if(qt&&qt.includes("depth-sensing")){let Gt=h.getDepthInformation(Tt[0]);Gt&&Gt.isValid&&Gt.texture&&x.init(t,Gt,s.renderState)}}for(let Tt=0;Tt<v.length;Tt++){let pt=y[Tt],qt=v[Tt];pt!==null&&qt!==void 0&&qt.update(pt,et,l||o)}lt&&lt(G,et),et.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:et}),p=null}let zt=new Mf;zt.setAnimationLoop(ee),this.setAnimationLoop=function(G){lt=G},this.dispose=function(){}}},ps=new on,R_=new ve;function P_(i,t){function e(g,m){g.matrixAutoUpdate===!0&&g.updateMatrix(),m.value.copy(g.matrix)}function n(g,m){m.color.getRGB(g.fogColor.value,yf(i)),m.isFog?(g.fogNear.value=m.near,g.fogFar.value=m.far):m.isFogExp2&&(g.fogDensity.value=m.density)}function s(g,m,b,v,y){m.isMeshBasicMaterial||m.isMeshLambertMaterial?r(g,m):m.isMeshToonMaterial?(r(g,m),h(g,m)):m.isMeshPhongMaterial?(r(g,m),u(g,m)):m.isMeshStandardMaterial?(r(g,m),f(g,m),m.isMeshPhysicalMaterial&&d(g,m,y)):m.isMeshMatcapMaterial?(r(g,m),p(g,m)):m.isMeshDepthMaterial?r(g,m):m.isMeshDistanceMaterial?(r(g,m),x(g,m)):m.isMeshNormalMaterial?r(g,m):m.isLineBasicMaterial?(o(g,m),m.isLineDashedMaterial&&a(g,m)):m.isPointsMaterial?c(g,m,b,v):m.isSpriteMaterial?l(g,m):m.isShadowMaterial?(g.color.value.copy(m.color),g.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function r(g,m){g.opacity.value=m.opacity,m.color&&g.diffuse.value.copy(m.color),m.emissive&&g.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(g.map.value=m.map,e(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.bumpMap&&(g.bumpMap.value=m.bumpMap,e(m.bumpMap,g.bumpMapTransform),g.bumpScale.value=m.bumpScale,m.side===mn&&(g.bumpScale.value*=-1)),m.normalMap&&(g.normalMap.value=m.normalMap,e(m.normalMap,g.normalMapTransform),g.normalScale.value.copy(m.normalScale),m.side===mn&&g.normalScale.value.negate()),m.displacementMap&&(g.displacementMap.value=m.displacementMap,e(m.displacementMap,g.displacementMapTransform),g.displacementScale.value=m.displacementScale,g.displacementBias.value=m.displacementBias),m.emissiveMap&&(g.emissiveMap.value=m.emissiveMap,e(m.emissiveMap,g.emissiveMapTransform)),m.specularMap&&(g.specularMap.value=m.specularMap,e(m.specularMap,g.specularMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest);let b=t.get(m),v=b.envMap,y=b.envMapRotation;v&&(g.envMap.value=v,ps.copy(y),ps.x*=-1,ps.y*=-1,ps.z*=-1,v.isCubeTexture&&v.isRenderTargetTexture===!1&&(ps.y*=-1,ps.z*=-1),g.envMapRotation.value.setFromMatrix4(R_.makeRotationFromEuler(ps)),g.flipEnvMap.value=v.isCubeTexture&&v.isRenderTargetTexture===!1?-1:1,g.reflectivity.value=m.reflectivity,g.ior.value=m.ior,g.refractionRatio.value=m.refractionRatio),m.lightMap&&(g.lightMap.value=m.lightMap,g.lightMapIntensity.value=m.lightMapIntensity,e(m.lightMap,g.lightMapTransform)),m.aoMap&&(g.aoMap.value=m.aoMap,g.aoMapIntensity.value=m.aoMapIntensity,e(m.aoMap,g.aoMapTransform))}function o(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,m.map&&(g.map.value=m.map,e(m.map,g.mapTransform))}function a(g,m){g.dashSize.value=m.dashSize,g.totalSize.value=m.dashSize+m.gapSize,g.scale.value=m.scale}function c(g,m,b,v){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.size.value=m.size*b,g.scale.value=v*.5,m.map&&(g.map.value=m.map,e(m.map,g.uvTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function l(g,m){g.diffuse.value.copy(m.color),g.opacity.value=m.opacity,g.rotation.value=m.rotation,m.map&&(g.map.value=m.map,e(m.map,g.mapTransform)),m.alphaMap&&(g.alphaMap.value=m.alphaMap,e(m.alphaMap,g.alphaMapTransform)),m.alphaTest>0&&(g.alphaTest.value=m.alphaTest)}function u(g,m){g.specular.value.copy(m.specular),g.shininess.value=Math.max(m.shininess,1e-4)}function h(g,m){m.gradientMap&&(g.gradientMap.value=m.gradientMap)}function f(g,m){g.metalness.value=m.metalness,m.metalnessMap&&(g.metalnessMap.value=m.metalnessMap,e(m.metalnessMap,g.metalnessMapTransform)),g.roughness.value=m.roughness,m.roughnessMap&&(g.roughnessMap.value=m.roughnessMap,e(m.roughnessMap,g.roughnessMapTransform)),m.envMap&&(g.envMapIntensity.value=m.envMapIntensity)}function d(g,m,b){g.ior.value=m.ior,m.sheen>0&&(g.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),g.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(g.sheenColorMap.value=m.sheenColorMap,e(m.sheenColorMap,g.sheenColorMapTransform)),m.sheenRoughnessMap&&(g.sheenRoughnessMap.value=m.sheenRoughnessMap,e(m.sheenRoughnessMap,g.sheenRoughnessMapTransform))),m.clearcoat>0&&(g.clearcoat.value=m.clearcoat,g.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(g.clearcoatMap.value=m.clearcoatMap,e(m.clearcoatMap,g.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,e(m.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(g.clearcoatNormalMap.value=m.clearcoatNormalMap,e(m.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===mn&&g.clearcoatNormalScale.value.negate())),m.dispersion>0&&(g.dispersion.value=m.dispersion),m.iridescence>0&&(g.iridescence.value=m.iridescence,g.iridescenceIOR.value=m.iridescenceIOR,g.iridescenceThicknessMinimum.value=m.iridescenceThicknessRange[0],g.iridescenceThicknessMaximum.value=m.iridescenceThicknessRange[1],m.iridescenceMap&&(g.iridescenceMap.value=m.iridescenceMap,e(m.iridescenceMap,g.iridescenceMapTransform)),m.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=m.iridescenceThicknessMap,e(m.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),m.transmission>0&&(g.transmission.value=m.transmission,g.transmissionSamplerMap.value=b.texture,g.transmissionSamplerSize.value.set(b.width,b.height),m.transmissionMap&&(g.transmissionMap.value=m.transmissionMap,e(m.transmissionMap,g.transmissionMapTransform)),g.thickness.value=m.thickness,m.thicknessMap&&(g.thicknessMap.value=m.thicknessMap,e(m.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=m.attenuationDistance,g.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(g.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(g.anisotropyMap.value=m.anisotropyMap,e(m.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=m.specularIntensity,g.specularColor.value.copy(m.specularColor),m.specularColorMap&&(g.specularColorMap.value=m.specularColorMap,e(m.specularColorMap,g.specularColorMapTransform)),m.specularIntensityMap&&(g.specularIntensityMap.value=m.specularIntensityMap,e(m.specularIntensityMap,g.specularIntensityMapTransform))}function p(g,m){m.matcap&&(g.matcap.value=m.matcap)}function x(g,m){let b=t.get(m).light;g.referencePosition.value.setFromMatrixPosition(b.matrixWorld),g.nearDistance.value=b.shadow.camera.near,g.farDistance.value=b.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function I_(i,t,e,n){let s={},r={},o=[],a=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function c(b,v){let y=v.program;n.uniformBlockBinding(b,y)}function l(b,v){let y=s[b.id];y===void 0&&(p(b),y=u(b),s[b.id]=y,b.addEventListener("dispose",g));let R=v.program;n.updateUBOMapping(b,R);let C=t.render.frame;r[b.id]!==C&&(f(b),r[b.id]=C)}function u(b){let v=h();b.__bindingPointIndex=v;let y=i.createBuffer(),R=b.__size,C=b.usage;return i.bindBuffer(i.UNIFORM_BUFFER,y),i.bufferData(i.UNIFORM_BUFFER,R,C),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,v,y),y}function h(){for(let b=0;b<a;b++)if(o.indexOf(b)===-1)return o.push(b),b;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function f(b){let v=s[b.id],y=b.uniforms,R=b.__cache;i.bindBuffer(i.UNIFORM_BUFFER,v);for(let C=0,T=y.length;C<T;C++){let P=Array.isArray(y[C])?y[C]:[y[C]];for(let W=0,_=P.length;W<_;W++){let S=P[W];if(d(S,C,W,R)===!0){let z=S.__offset,N=Array.isArray(S.value)?S.value:[S.value],B=0;for(let Y=0;Y<N.length;Y++){let F=N[Y],Q=x(F);typeof F=="number"||typeof F=="boolean"?(S.__data[0]=F,i.bufferSubData(i.UNIFORM_BUFFER,z+B,S.__data)):F.isMatrix3?(S.__data[0]=F.elements[0],S.__data[1]=F.elements[1],S.__data[2]=F.elements[2],S.__data[3]=0,S.__data[4]=F.elements[3],S.__data[5]=F.elements[4],S.__data[6]=F.elements[5],S.__data[7]=0,S.__data[8]=F.elements[6],S.__data[9]=F.elements[7],S.__data[10]=F.elements[8],S.__data[11]=0):(F.toArray(S.__data,B),B+=Q.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,z,S.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function d(b,v,y,R){let C=b.value,T=v+"_"+y;if(R[T]===void 0)return typeof C=="number"||typeof C=="boolean"?R[T]=C:R[T]=C.clone(),!0;{let P=R[T];if(typeof C=="number"||typeof C=="boolean"){if(P!==C)return R[T]=C,!0}else if(P.equals(C)===!1)return P.copy(C),!0}return!1}function p(b){let v=b.uniforms,y=0,R=16;for(let T=0,P=v.length;T<P;T++){let W=Array.isArray(v[T])?v[T]:[v[T]];for(let _=0,S=W.length;_<S;_++){let z=W[_],N=Array.isArray(z.value)?z.value:[z.value];for(let B=0,Y=N.length;B<Y;B++){let F=N[B],Q=x(F),H=y%R,ot=H%Q.boundary,ct=H+ot;y+=ot,ct!==0&&R-ct<Q.storage&&(y+=R-ct),z.__data=new Float32Array(Q.storage/Float32Array.BYTES_PER_ELEMENT),z.__offset=y,y+=Q.storage}}}let C=y%R;return C>0&&(y+=R-C),b.__size=y,b.__cache={},this}function x(b){let v={boundary:0,storage:0};return typeof b=="number"||typeof b=="boolean"?(v.boundary=4,v.storage=4):b.isVector2?(v.boundary=8,v.storage=8):b.isVector3||b.isColor?(v.boundary=16,v.storage=12):b.isVector4?(v.boundary=16,v.storage=16):b.isMatrix3?(v.boundary=48,v.storage=48):b.isMatrix4?(v.boundary=64,v.storage=64):b.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",b),v}function g(b){let v=b.target;v.removeEventListener("dispose",g);let y=o.indexOf(v.__bindingPointIndex);o.splice(y,1),i.deleteBuffer(s[v.id]),delete s[v.id],delete r[v.id]}function m(){for(let b in s)i.deleteBuffer(s[b]);o=[],s={},r={}}return{bind:c,update:l,dispose:m}}var Ko=class{constructor(t={}){let{canvas:e=Dp(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:h=!1}=t;this.isWebGLRenderer=!0;let f;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");f=n.getContextAttributes().alpha}else f=o;let d=new Uint32Array(4),p=new Int32Array(4),x=null,g=null,m=[],b=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=ci,this.toneMapping=Zi,this.toneMappingExposure=1;let v=this,y=!1,R=0,C=0,T=null,P=-1,W=null,_=new Be,S=new Be,z=null,N=new Bt(0),B=0,Y=e.width,F=e.height,Q=1,H=null,ot=null,ct=new Be(0,0,Y,F),lt=new Be(0,0,Y,F),ee=!1,zt=new Fr,G=!1,et=!1,Tt=new ve,pt=new ve,qt=new I,Gt=new Be,jt={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},ce=!1;function K(){return T===null?Q:1}let A=n;function ht(w,U){return e.getContext(w,U)}try{let w={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:u,failIfMajorPerformanceCaveat:h};if("setAttribute"in e&&e.setAttribute("data-engine","three.js r169"),e.addEventListener("webglcontextlost",j,!1),e.addEventListener("webglcontextrestored",xt,!1),e.addEventListener("webglcontextcreationerror",bt,!1),A===null){let U="webgl2";if(A=ht(U,w),A===null)throw ht(U)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(w){throw console.error("THREE.WebGLRenderer: "+w.message),w}let at,nt,ut,Dt,yt,E,M,O,Z,$,J,It,ft,St,pe,it,wt,Kt,$t,At,me,ne,Le,L;function Mt(){at=new Yg(A),at.init(),ne=new E_(A,at),nt=new Vg(A,at,t,ne),ut=new b_(A),nt.reverseDepthBuffer&&ut.buffers.depth.setReversed(!0),Dt=new Kg(A),yt=new l_,E=new w_(A,at,ut,yt,nt,ne,Dt),M=new Gg(v),O=new qg(v),Z=new i0(A),Le=new Bg(A,Z),$=new Zg(A,Z,Dt,Le),J=new jg(A,$,Z,Dt),$t=new $g(A,nt,E),it=new Hg(yt),It=new c_(v,M,O,at,nt,Le,it),ft=new P_(v,yt),St=new u_,pe=new x_(at),Kt=new zg(v,M,O,ut,J,f,c),wt=new y_(v,J,nt),L=new I_(A,Dt,nt,ut),At=new kg(A,at,Dt),me=new Jg(A,at,Dt),Dt.programs=It.programs,v.capabilities=nt,v.extensions=at,v.properties=yt,v.renderLists=St,v.shadowMap=wt,v.state=ut,v.info=Dt}Mt();let X=new Tl(v,A);this.xr=X,this.getContext=function(){return A},this.getContextAttributes=function(){return A.getContextAttributes()},this.forceContextLoss=function(){let w=at.get("WEBGL_lose_context");w&&w.loseContext()},this.forceContextRestore=function(){let w=at.get("WEBGL_lose_context");w&&w.restoreContext()},this.getPixelRatio=function(){return Q},this.setPixelRatio=function(w){w!==void 0&&(Q=w,this.setSize(Y,F,!1))},this.getSize=function(w){return w.set(Y,F)},this.setSize=function(w,U,k=!0){if(X.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}Y=w,F=U,e.width=Math.floor(w*Q),e.height=Math.floor(U*Q),k===!0&&(e.style.width=w+"px",e.style.height=U+"px"),this.setViewport(0,0,w,U)},this.getDrawingBufferSize=function(w){return w.set(Y*Q,F*Q).floor()},this.setDrawingBufferSize=function(w,U,k){Y=w,F=U,Q=k,e.width=Math.floor(w*k),e.height=Math.floor(U*k),this.setViewport(0,0,w,U)},this.getCurrentViewport=function(w){return w.copy(_)},this.getViewport=function(w){return w.copy(ct)},this.setViewport=function(w,U,k,V){w.isVector4?ct.set(w.x,w.y,w.z,w.w):ct.set(w,U,k,V),ut.viewport(_.copy(ct).multiplyScalar(Q).round())},this.getScissor=function(w){return w.copy(lt)},this.setScissor=function(w,U,k,V){w.isVector4?lt.set(w.x,w.y,w.z,w.w):lt.set(w,U,k,V),ut.scissor(S.copy(lt).multiplyScalar(Q).round())},this.getScissorTest=function(){return ee},this.setScissorTest=function(w){ut.setScissorTest(ee=w)},this.setOpaqueSort=function(w){H=w},this.setTransparentSort=function(w){ot=w},this.getClearColor=function(w){return w.copy(Kt.getClearColor())},this.setClearColor=function(){Kt.setClearColor.apply(Kt,arguments)},this.getClearAlpha=function(){return Kt.getClearAlpha()},this.setClearAlpha=function(){Kt.setClearAlpha.apply(Kt,arguments)},this.clear=function(w=!0,U=!0,k=!0){let V=0;if(w){let D=!1;if(T!==null){let rt=T.texture.format;D=rt===nh||rt===eh||rt===th}if(D){let rt=T.texture.type,_t=rt===Ii||rt===Ms||rt===Dr||rt===Qs||rt===$l||rt===jl,Rt=Kt.getClearColor(),Lt=Kt.getClearAlpha(),Yt=Rt.r,Jt=Rt.g,Ut=Rt.b;_t?(d[0]=Yt,d[1]=Jt,d[2]=Ut,d[3]=Lt,A.clearBufferuiv(A.COLOR,0,d)):(p[0]=Yt,p[1]=Jt,p[2]=Ut,p[3]=Lt,A.clearBufferiv(A.COLOR,0,p))}else V|=A.COLOR_BUFFER_BIT}U&&(V|=A.DEPTH_BUFFER_BIT,A.clearDepth(this.capabilities.reverseDepthBuffer?0:1)),k&&(V|=A.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),A.clear(V)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",j,!1),e.removeEventListener("webglcontextrestored",xt,!1),e.removeEventListener("webglcontextcreationerror",bt,!1),St.dispose(),pe.dispose(),yt.dispose(),M.dispose(),O.dispose(),J.dispose(),Le.dispose(),L.dispose(),It.dispose(),X.dispose(),X.removeEventListener("sessionstart",Wh),X.removeEventListener("sessionend",Xh),cs.stop()};function j(w){w.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),y=!0}function xt(){console.log("THREE.WebGLRenderer: Context Restored."),y=!1;let w=Dt.autoReset,U=wt.enabled,k=wt.autoUpdate,V=wt.needsUpdate,D=wt.type;Mt(),Dt.autoReset=w,wt.enabled=U,wt.autoUpdate=k,wt.needsUpdate=V,wt.type=D}function bt(w){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",w.statusMessage)}function _e(w){let U=w.target;U.removeEventListener("dispose",_e),Xe(U)}function Xe(w){Tn(w),yt.remove(w)}function Tn(w){let U=yt.get(w).programs;U!==void 0&&(U.forEach(function(k){It.releaseProgram(k)}),w.isShaderMaterial&&It.releaseShaderCache(w))}this.renderBufferDirect=function(w,U,k,V,D,rt){U===null&&(U=jt);let _t=D.isMesh&&D.matrixWorld.determinant()<0,Rt=Wd(w,U,k,V,D);ut.setMaterial(V,_t);let Lt=k.index,Yt=1;if(V.wireframe===!0){if(Lt=$.getWireframeAttribute(k),Lt===void 0)return;Yt=2}let Jt=k.drawRange,Ut=k.attributes.position,Ae=Jt.start*Yt,Ue=(Jt.start+Jt.count)*Yt;rt!==null&&(Ae=Math.max(Ae,rt.start*Yt),Ue=Math.min(Ue,(rt.start+rt.count)*Yt)),Lt!==null?(Ae=Math.max(Ae,0),Ue=Math.min(Ue,Lt.count)):Ut!=null&&(Ae=Math.max(Ae,0),Ue=Math.min(Ue,Ut.count));let ze=Ue-Ae;if(ze<0||ze===1/0)return;Le.setup(D,V,Rt,k,Lt);let In,we=At;if(Lt!==null&&(In=Z.get(Lt),we=me,we.setIndex(In)),D.isMesh)V.wireframe===!0?(ut.setLineWidth(V.wireframeLinewidth*K()),we.setMode(A.LINES)):we.setMode(A.TRIANGLES);else if(D.isLine){let Nt=V.linewidth;Nt===void 0&&(Nt=1),ut.setLineWidth(Nt*K()),D.isLineSegments?we.setMode(A.LINES):D.isLineLoop?we.setMode(A.LINE_LOOP):we.setMode(A.LINE_STRIP)}else D.isPoints?we.setMode(A.POINTS):D.isSprite&&we.setMode(A.TRIANGLES);if(D.isBatchedMesh)if(D._multiDrawInstances!==null)we.renderMultiDrawInstances(D._multiDrawStarts,D._multiDrawCounts,D._multiDrawCount,D._multiDrawInstances);else if(at.get("WEBGL_multi_draw"))we.renderMultiDraw(D._multiDrawStarts,D._multiDrawCounts,D._multiDrawCount);else{let Nt=D._multiDrawStarts,sn=D._multiDrawCounts,Ee=D._multiDrawCount,Yn=Lt?Z.get(Lt).bytesPerElement:1,Cs=yt.get(V).currentProgram.getUniforms();for(let Ln=0;Ln<Ee;Ln++)Cs.setValue(A,"_gl_DrawID",Ln),we.render(Nt[Ln]/Yn,sn[Ln])}else if(D.isInstancedMesh)we.renderInstances(Ae,ze,D.count);else if(k.isInstancedBufferGeometry){let Nt=k._maxInstanceCount!==void 0?k._maxInstanceCount:1/0,sn=Math.min(k.instanceCount,Nt);we.renderInstances(Ae,ze,sn)}else we.render(Ae,ze)};function be(w,U,k){w.transparent===!0&&w.side===Ri&&w.forceSinglePass===!1?(w.side=mn,w.needsUpdate=!0,eo(w,U,k),w.side=Ki,w.needsUpdate=!0,eo(w,U,k),w.side=Ri):eo(w,U,k)}this.compile=function(w,U,k=null){k===null&&(k=w),g=pe.get(k),g.init(U),b.push(g),k.traverseVisible(function(D){D.isLight&&D.layers.test(U.layers)&&(g.pushLight(D),D.castShadow&&g.pushShadow(D))}),w!==k&&w.traverseVisible(function(D){D.isLight&&D.layers.test(U.layers)&&(g.pushLight(D),D.castShadow&&g.pushShadow(D))}),g.setupLights();let V=new Set;return w.traverse(function(D){if(!(D.isMesh||D.isPoints||D.isLine||D.isSprite))return;let rt=D.material;if(rt)if(Array.isArray(rt))for(let _t=0;_t<rt.length;_t++){let Rt=rt[_t];be(Rt,k,D),V.add(Rt)}else be(rt,k,D),V.add(rt)}),b.pop(),g=null,V},this.compileAsync=function(w,U,k=null){let V=this.compile(w,U,k);return new Promise(D=>{function rt(){if(V.forEach(function(_t){yt.get(_t).currentProgram.isReady()&&V.delete(_t)}),V.size===0){D(w);return}setTimeout(rt,10)}at.get("KHR_parallel_shader_compile")!==null?rt():setTimeout(rt,10)})};let An=null;function bi(w){An&&An(w)}function Wh(){cs.stop()}function Xh(){cs.start()}let cs=new Mf;cs.setAnimationLoop(bi),typeof self<"u"&&cs.setContext(self),this.setAnimationLoop=function(w){An=w,X.setAnimationLoop(w),w===null?cs.stop():cs.start()},X.addEventListener("sessionstart",Wh),X.addEventListener("sessionend",Xh),this.render=function(w,U){if(U!==void 0&&U.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(y===!0)return;if(w.matrixWorldAutoUpdate===!0&&w.updateMatrixWorld(),U.parent===null&&U.matrixWorldAutoUpdate===!0&&U.updateMatrixWorld(),X.enabled===!0&&X.isPresenting===!0&&(X.cameraAutoUpdate===!0&&X.updateCamera(U),U=X.getCamera()),w.isScene===!0&&w.onBeforeRender(v,w,U,T),g=pe.get(w,b.length),g.init(U),b.push(g),pt.multiplyMatrices(U.projectionMatrix,U.matrixWorldInverse),zt.setFromProjectionMatrix(pt),et=this.localClippingEnabled,G=it.init(this.clippingPlanes,et),x=St.get(w,m.length),x.init(),m.push(x),X.enabled===!0&&X.isPresenting===!0){let rt=v.xr.getDepthSensingMesh();rt!==null&&Ba(rt,U,-1/0,v.sortObjects)}Ba(w,U,0,v.sortObjects),x.finish(),v.sortObjects===!0&&x.sort(H,ot),ce=X.enabled===!1||X.isPresenting===!1||X.hasDepthSensing()===!1,ce&&Kt.addToRenderList(x,w),this.info.render.frame++,G===!0&&it.beginShadows();let k=g.state.shadowsArray;wt.render(k,w,U),G===!0&&it.endShadows(),this.info.autoReset===!0&&this.info.reset();let V=x.opaque,D=x.transmissive;if(g.setupLights(),U.isArrayCamera){let rt=U.cameras;if(D.length>0)for(let _t=0,Rt=rt.length;_t<Rt;_t++){let Lt=rt[_t];Yh(V,D,w,Lt)}ce&&Kt.render(w);for(let _t=0,Rt=rt.length;_t<Rt;_t++){let Lt=rt[_t];qh(x,w,Lt,Lt.viewport)}}else D.length>0&&Yh(V,D,w,U),ce&&Kt.render(w),qh(x,w,U);T!==null&&(E.updateMultisampleRenderTarget(T),E.updateRenderTargetMipmap(T)),w.isScene===!0&&w.onAfterRender(v,w,U),Le.resetDefaultState(),P=-1,W=null,b.pop(),b.length>0?(g=b[b.length-1],G===!0&&it.setGlobalState(v.clippingPlanes,g.state.camera)):g=null,m.pop(),m.length>0?x=m[m.length-1]:x=null};function Ba(w,U,k,V){if(w.visible===!1)return;if(w.layers.test(U.layers)){if(w.isGroup)k=w.renderOrder;else if(w.isLOD)w.autoUpdate===!0&&w.update(U);else if(w.isLight)g.pushLight(w),w.castShadow&&g.pushShadow(w);else if(w.isSprite){if(!w.frustumCulled||zt.intersectsSprite(w)){V&&Gt.setFromMatrixPosition(w.matrixWorld).applyMatrix4(pt);let _t=J.update(w),Rt=w.material;Rt.visible&&x.push(w,_t,Rt,k,Gt.z,null)}}else if((w.isMesh||w.isLine||w.isPoints)&&(!w.frustumCulled||zt.intersectsObject(w))){let _t=J.update(w),Rt=w.material;if(V&&(w.boundingSphere!==void 0?(w.boundingSphere===null&&w.computeBoundingSphere(),Gt.copy(w.boundingSphere.center)):(_t.boundingSphere===null&&_t.computeBoundingSphere(),Gt.copy(_t.boundingSphere.center)),Gt.applyMatrix4(w.matrixWorld).applyMatrix4(pt)),Array.isArray(Rt)){let Lt=_t.groups;for(let Yt=0,Jt=Lt.length;Yt<Jt;Yt++){let Ut=Lt[Yt],Ae=Rt[Ut.materialIndex];Ae&&Ae.visible&&x.push(w,_t,Ae,k,Gt.z,Ut)}}else Rt.visible&&x.push(w,_t,Rt,k,Gt.z,null)}}let rt=w.children;for(let _t=0,Rt=rt.length;_t<Rt;_t++)Ba(rt[_t],U,k,V)}function qh(w,U,k,V){let D=w.opaque,rt=w.transmissive,_t=w.transparent;g.setupLightsView(k),G===!0&&it.setGlobalState(v.clippingPlanes,k),V&&ut.viewport(_.copy(V)),D.length>0&&to(D,U,k),rt.length>0&&to(rt,U,k),_t.length>0&&to(_t,U,k),ut.buffers.depth.setTest(!0),ut.buffers.depth.setMask(!0),ut.buffers.color.setMask(!0),ut.setPolygonOffset(!1)}function Yh(w,U,k,V){if((k.isScene===!0?k.overrideMaterial:null)!==null)return;g.state.transmissionRenderTarget[V.id]===void 0&&(g.state.transmissionRenderTarget[V.id]=new Li(1,1,{generateMipmaps:!0,type:at.has("EXT_color_buffer_half_float")||at.has("EXT_color_buffer_float")?Vr:Ii,minFilter:ys,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Te.workingColorSpace}));let rt=g.state.transmissionRenderTarget[V.id],_t=V.viewport||_;rt.setSize(_t.z,_t.w);let Rt=v.getRenderTarget();v.setRenderTarget(rt),v.getClearColor(N),B=v.getClearAlpha(),B<1&&v.setClearColor(16777215,.5),v.clear(),ce&&Kt.render(k);let Lt=v.toneMapping;v.toneMapping=Zi;let Yt=V.viewport;if(V.viewport!==void 0&&(V.viewport=void 0),g.setupLightsView(V),G===!0&&it.setGlobalState(v.clippingPlanes,V),to(w,k,V),E.updateMultisampleRenderTarget(rt),E.updateRenderTargetMipmap(rt),at.has("WEBGL_multisampled_render_to_texture")===!1){let Jt=!1;for(let Ut=0,Ae=U.length;Ut<Ae;Ut++){let Ue=U[Ut],ze=Ue.object,In=Ue.geometry,we=Ue.material,Nt=Ue.group;if(we.side===Ri&&ze.layers.test(V.layers)){let sn=we.side;we.side=mn,we.needsUpdate=!0,Zh(ze,k,V,In,we,Nt),we.side=sn,we.needsUpdate=!0,Jt=!0}}Jt===!0&&(E.updateMultisampleRenderTarget(rt),E.updateRenderTargetMipmap(rt))}v.setRenderTarget(Rt),v.setClearColor(N,B),Yt!==void 0&&(V.viewport=Yt),v.toneMapping=Lt}function to(w,U,k){let V=U.isScene===!0?U.overrideMaterial:null;for(let D=0,rt=w.length;D<rt;D++){let _t=w[D],Rt=_t.object,Lt=_t.geometry,Yt=V===null?_t.material:V,Jt=_t.group;Rt.layers.test(k.layers)&&Zh(Rt,U,k,Lt,Yt,Jt)}}function Zh(w,U,k,V,D,rt){w.onBeforeRender(v,U,k,V,D,rt),w.modelViewMatrix.multiplyMatrices(k.matrixWorldInverse,w.matrixWorld),w.normalMatrix.getNormalMatrix(w.modelViewMatrix),D.onBeforeRender(v,U,k,V,w,rt),D.transparent===!0&&D.side===Ri&&D.forceSinglePass===!1?(D.side=mn,D.needsUpdate=!0,v.renderBufferDirect(k,U,V,D,w,rt),D.side=Ki,D.needsUpdate=!0,v.renderBufferDirect(k,U,V,D,w,rt),D.side=Ri):v.renderBufferDirect(k,U,V,D,w,rt),w.onAfterRender(v,U,k,V,D,rt)}function eo(w,U,k){U.isScene!==!0&&(U=jt);let V=yt.get(w),D=g.state.lights,rt=g.state.shadowsArray,_t=D.state.version,Rt=It.getParameters(w,D.state,rt,U,k),Lt=It.getProgramCacheKey(Rt),Yt=V.programs;V.environment=w.isMeshStandardMaterial?U.environment:null,V.fog=U.fog,V.envMap=(w.isMeshStandardMaterial?O:M).get(w.envMap||V.environment),V.envMapRotation=V.environment!==null&&w.envMap===null?U.environmentRotation:w.envMapRotation,Yt===void 0&&(w.addEventListener("dispose",_e),Yt=new Map,V.programs=Yt);let Jt=Yt.get(Lt);if(Jt!==void 0){if(V.currentProgram===Jt&&V.lightsStateVersion===_t)return Kh(w,Rt),Jt}else Rt.uniforms=It.getUniforms(w),w.onBeforeCompile(Rt,v),Jt=It.acquireProgram(Rt,Lt),Yt.set(Lt,Jt),V.uniforms=Rt.uniforms;let Ut=V.uniforms;return(!w.isShaderMaterial&&!w.isRawShaderMaterial||w.clipping===!0)&&(Ut.clippingPlanes=it.uniform),Kh(w,Rt),V.needsLights=qd(w),V.lightsStateVersion=_t,V.needsLights&&(Ut.ambientLightColor.value=D.state.ambient,Ut.lightProbe.value=D.state.probe,Ut.directionalLights.value=D.state.directional,Ut.directionalLightShadows.value=D.state.directionalShadow,Ut.spotLights.value=D.state.spot,Ut.spotLightShadows.value=D.state.spotShadow,Ut.rectAreaLights.value=D.state.rectArea,Ut.ltc_1.value=D.state.rectAreaLTC1,Ut.ltc_2.value=D.state.rectAreaLTC2,Ut.pointLights.value=D.state.point,Ut.pointLightShadows.value=D.state.pointShadow,Ut.hemisphereLights.value=D.state.hemi,Ut.directionalShadowMap.value=D.state.directionalShadowMap,Ut.directionalShadowMatrix.value=D.state.directionalShadowMatrix,Ut.spotShadowMap.value=D.state.spotShadowMap,Ut.spotLightMatrix.value=D.state.spotLightMatrix,Ut.spotLightMap.value=D.state.spotLightMap,Ut.pointShadowMap.value=D.state.pointShadowMap,Ut.pointShadowMatrix.value=D.state.pointShadowMatrix),V.currentProgram=Jt,V.uniformsList=null,Jt}function Jh(w){if(w.uniformsList===null){let U=w.currentProgram.getUniforms();w.uniformsList=Js.seqWithValue(U.seq,w.uniforms)}return w.uniformsList}function Kh(w,U){let k=yt.get(w);k.outputColorSpace=U.outputColorSpace,k.batching=U.batching,k.batchingColor=U.batchingColor,k.instancing=U.instancing,k.instancingColor=U.instancingColor,k.instancingMorph=U.instancingMorph,k.skinning=U.skinning,k.morphTargets=U.morphTargets,k.morphNormals=U.morphNormals,k.morphColors=U.morphColors,k.morphTargetsCount=U.morphTargetsCount,k.numClippingPlanes=U.numClippingPlanes,k.numIntersection=U.numClipIntersection,k.vertexAlphas=U.vertexAlphas,k.vertexTangents=U.vertexTangents,k.toneMapping=U.toneMapping}function Wd(w,U,k,V,D){U.isScene!==!0&&(U=jt),E.resetTextureUnits();let rt=U.fog,_t=V.isMeshStandardMaterial?U.environment:null,Rt=T===null?v.outputColorSpace:T.isXRRenderTarget===!0?T.texture.colorSpace:es,Lt=(V.isMeshStandardMaterial?O:M).get(V.envMap||_t),Yt=V.vertexColors===!0&&!!k.attributes.color&&k.attributes.color.itemSize===4,Jt=!!k.attributes.tangent&&(!!V.normalMap||V.anisotropy>0),Ut=!!k.morphAttributes.position,Ae=!!k.morphAttributes.normal,Ue=!!k.morphAttributes.color,ze=Zi;V.toneMapped&&(T===null||T.isXRRenderTarget===!0)&&(ze=v.toneMapping);let In=k.morphAttributes.position||k.morphAttributes.normal||k.morphAttributes.color,we=In!==void 0?In.length:0,Nt=yt.get(V),sn=g.state.lights;if(G===!0&&(et===!0||w!==W)){let Bn=w===W&&V.id===P;it.setState(V,w,Bn)}let Ee=!1;V.version===Nt.__version?(Nt.needsLights&&Nt.lightsStateVersion!==sn.state.version||Nt.outputColorSpace!==Rt||D.isBatchedMesh&&Nt.batching===!1||!D.isBatchedMesh&&Nt.batching===!0||D.isBatchedMesh&&Nt.batchingColor===!0&&D.colorTexture===null||D.isBatchedMesh&&Nt.batchingColor===!1&&D.colorTexture!==null||D.isInstancedMesh&&Nt.instancing===!1||!D.isInstancedMesh&&Nt.instancing===!0||D.isSkinnedMesh&&Nt.skinning===!1||!D.isSkinnedMesh&&Nt.skinning===!0||D.isInstancedMesh&&Nt.instancingColor===!0&&D.instanceColor===null||D.isInstancedMesh&&Nt.instancingColor===!1&&D.instanceColor!==null||D.isInstancedMesh&&Nt.instancingMorph===!0&&D.morphTexture===null||D.isInstancedMesh&&Nt.instancingMorph===!1&&D.morphTexture!==null||Nt.envMap!==Lt||V.fog===!0&&Nt.fog!==rt||Nt.numClippingPlanes!==void 0&&(Nt.numClippingPlanes!==it.numPlanes||Nt.numIntersection!==it.numIntersection)||Nt.vertexAlphas!==Yt||Nt.vertexTangents!==Jt||Nt.morphTargets!==Ut||Nt.morphNormals!==Ae||Nt.morphColors!==Ue||Nt.toneMapping!==ze||Nt.morphTargetsCount!==we)&&(Ee=!0):(Ee=!0,Nt.__version=V.version);let Yn=Nt.currentProgram;Ee===!0&&(Yn=eo(V,U,D));let Cs=!1,Ln=!1,ka=!1,He=Yn.getUniforms(),Bi=Nt.uniforms;if(ut.useProgram(Yn.program)&&(Cs=!0,Ln=!0,ka=!0),V.id!==P&&(P=V.id,Ln=!0),Cs||W!==w){nt.reverseDepthBuffer?(Tt.copy(w.projectionMatrix),Fp(Tt),Op(Tt),He.setValue(A,"projectionMatrix",Tt)):He.setValue(A,"projectionMatrix",w.projectionMatrix),He.setValue(A,"viewMatrix",w.matrixWorldInverse);let Bn=He.map.cameraPosition;Bn!==void 0&&Bn.setValue(A,qt.setFromMatrixPosition(w.matrixWorld)),nt.logarithmicDepthBuffer&&He.setValue(A,"logDepthBufFC",2/(Math.log(w.far+1)/Math.LN2)),(V.isMeshPhongMaterial||V.isMeshToonMaterial||V.isMeshLambertMaterial||V.isMeshBasicMaterial||V.isMeshStandardMaterial||V.isShaderMaterial)&&He.setValue(A,"isOrthographic",w.isOrthographicCamera===!0),W!==w&&(W=w,Ln=!0,ka=!0)}if(D.isSkinnedMesh){He.setOptional(A,D,"bindMatrix"),He.setOptional(A,D,"bindMatrixInverse");let Bn=D.skeleton;Bn&&(Bn.boneTexture===null&&Bn.computeBoneTexture(),He.setValue(A,"boneTexture",Bn.boneTexture,E))}D.isBatchedMesh&&(He.setOptional(A,D,"batchingTexture"),He.setValue(A,"batchingTexture",D._matricesTexture,E),He.setOptional(A,D,"batchingIdTexture"),He.setValue(A,"batchingIdTexture",D._indirectTexture,E),He.setOptional(A,D,"batchingColorTexture"),D._colorsTexture!==null&&He.setValue(A,"batchingColorTexture",D._colorsTexture,E));let Va=k.morphAttributes;if((Va.position!==void 0||Va.normal!==void 0||Va.color!==void 0)&&$t.update(D,k,Yn),(Ln||Nt.receiveShadow!==D.receiveShadow)&&(Nt.receiveShadow=D.receiveShadow,He.setValue(A,"receiveShadow",D.receiveShadow)),V.isMeshGouraudMaterial&&V.envMap!==null&&(Bi.envMap.value=Lt,Bi.flipEnvMap.value=Lt.isCubeTexture&&Lt.isRenderTargetTexture===!1?-1:1),V.isMeshStandardMaterial&&V.envMap===null&&U.environment!==null&&(Bi.envMapIntensity.value=U.environmentIntensity),Ln&&(He.setValue(A,"toneMappingExposure",v.toneMappingExposure),Nt.needsLights&&Xd(Bi,ka),rt&&V.fog===!0&&ft.refreshFogUniforms(Bi,rt),ft.refreshMaterialUniforms(Bi,V,Q,F,g.state.transmissionRenderTarget[w.id]),Js.upload(A,Jh(Nt),Bi,E)),V.isShaderMaterial&&V.uniformsNeedUpdate===!0&&(Js.upload(A,Jh(Nt),Bi,E),V.uniformsNeedUpdate=!1),V.isSpriteMaterial&&He.setValue(A,"center",D.center),He.setValue(A,"modelViewMatrix",D.modelViewMatrix),He.setValue(A,"normalMatrix",D.normalMatrix),He.setValue(A,"modelMatrix",D.matrixWorld),V.isShaderMaterial||V.isRawShaderMaterial){let Bn=V.uniformsGroups;for(let Ha=0,Yd=Bn.length;Ha<Yd;Ha++){let $h=Bn[Ha];L.update($h,Yn),L.bind($h,Yn)}}return Yn}function Xd(w,U){w.ambientLightColor.needsUpdate=U,w.lightProbe.needsUpdate=U,w.directionalLights.needsUpdate=U,w.directionalLightShadows.needsUpdate=U,w.pointLights.needsUpdate=U,w.pointLightShadows.needsUpdate=U,w.spotLights.needsUpdate=U,w.spotLightShadows.needsUpdate=U,w.rectAreaLights.needsUpdate=U,w.hemisphereLights.needsUpdate=U}function qd(w){return w.isMeshLambertMaterial||w.isMeshToonMaterial||w.isMeshPhongMaterial||w.isMeshStandardMaterial||w.isShadowMaterial||w.isShaderMaterial&&w.lights===!0}this.getActiveCubeFace=function(){return R},this.getActiveMipmapLevel=function(){return C},this.getRenderTarget=function(){return T},this.setRenderTargetTextures=function(w,U,k){yt.get(w.texture).__webglTexture=U,yt.get(w.depthTexture).__webglTexture=k;let V=yt.get(w);V.__hasExternalTextures=!0,V.__autoAllocateDepthBuffer=k===void 0,V.__autoAllocateDepthBuffer||at.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),V.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(w,U){let k=yt.get(w);k.__webglFramebuffer=U,k.__useDefaultFramebuffer=U===void 0},this.setRenderTarget=function(w,U=0,k=0){T=w,R=U,C=k;let V=!0,D=null,rt=!1,_t=!1;if(w){let Lt=yt.get(w);if(Lt.__useDefaultFramebuffer!==void 0)ut.bindFramebuffer(A.FRAMEBUFFER,null),V=!1;else if(Lt.__webglFramebuffer===void 0)E.setupRenderTarget(w);else if(Lt.__hasExternalTextures)E.rebindTextures(w,yt.get(w.texture).__webglTexture,yt.get(w.depthTexture).__webglTexture);else if(w.depthBuffer){let Ut=w.depthTexture;if(Lt.__boundDepthTexture!==Ut){if(Ut!==null&&yt.has(Ut)&&(w.width!==Ut.image.width||w.height!==Ut.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");E.setupDepthRenderbuffer(w)}}let Yt=w.texture;(Yt.isData3DTexture||Yt.isDataArrayTexture||Yt.isCompressedArrayTexture)&&(_t=!0);let Jt=yt.get(w).__webglFramebuffer;w.isWebGLCubeRenderTarget?(Array.isArray(Jt[U])?D=Jt[U][k]:D=Jt[U],rt=!0):w.samples>0&&E.useMultisampledRTT(w)===!1?D=yt.get(w).__webglMultisampledFramebuffer:Array.isArray(Jt)?D=Jt[k]:D=Jt,_.copy(w.viewport),S.copy(w.scissor),z=w.scissorTest}else _.copy(ct).multiplyScalar(Q).floor(),S.copy(lt).multiplyScalar(Q).floor(),z=ee;if(ut.bindFramebuffer(A.FRAMEBUFFER,D)&&V&&ut.drawBuffers(w,D),ut.viewport(_),ut.scissor(S),ut.setScissorTest(z),rt){let Lt=yt.get(w.texture);A.framebufferTexture2D(A.FRAMEBUFFER,A.COLOR_ATTACHMENT0,A.TEXTURE_CUBE_MAP_POSITIVE_X+U,Lt.__webglTexture,k)}else if(_t){let Lt=yt.get(w.texture),Yt=U||0;A.framebufferTextureLayer(A.FRAMEBUFFER,A.COLOR_ATTACHMENT0,Lt.__webglTexture,k||0,Yt)}P=-1},this.readRenderTargetPixels=function(w,U,k,V,D,rt,_t){if(!(w&&w.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Rt=yt.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&_t!==void 0&&(Rt=Rt[_t]),Rt){ut.bindFramebuffer(A.FRAMEBUFFER,Rt);try{let Lt=w.texture,Yt=Lt.format,Jt=Lt.type;if(!nt.textureFormatReadable(Yt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!nt.textureTypeReadable(Jt)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}U>=0&&U<=w.width-V&&k>=0&&k<=w.height-D&&A.readPixels(U,k,V,D,ne.convert(Yt),ne.convert(Jt),rt)}finally{let Lt=T!==null?yt.get(T).__webglFramebuffer:null;ut.bindFramebuffer(A.FRAMEBUFFER,Lt)}}},this.readRenderTargetPixelsAsync=async function(w,U,k,V,D,rt,_t){if(!(w&&w.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Rt=yt.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&_t!==void 0&&(Rt=Rt[_t]),Rt){let Lt=w.texture,Yt=Lt.format,Jt=Lt.type;if(!nt.textureFormatReadable(Yt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!nt.textureTypeReadable(Jt))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(U>=0&&U<=w.width-V&&k>=0&&k<=w.height-D){ut.bindFramebuffer(A.FRAMEBUFFER,Rt);let Ut=A.createBuffer();A.bindBuffer(A.PIXEL_PACK_BUFFER,Ut),A.bufferData(A.PIXEL_PACK_BUFFER,rt.byteLength,A.STREAM_READ),A.readPixels(U,k,V,D,ne.convert(Yt),ne.convert(Jt),0);let Ae=T!==null?yt.get(T).__webglFramebuffer:null;ut.bindFramebuffer(A.FRAMEBUFFER,Ae);let Ue=A.fenceSync(A.SYNC_GPU_COMMANDS_COMPLETE,0);return A.flush(),await Np(A,Ue,4),A.bindBuffer(A.PIXEL_PACK_BUFFER,Ut),A.getBufferSubData(A.PIXEL_PACK_BUFFER,0,rt),A.deleteBuffer(Ut),A.deleteSync(Ue),rt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(w,U=null,k=0){w.isTexture!==!0&&(Do("WebGLRenderer: copyFramebufferToTexture function signature has changed."),U=arguments[0]||null,w=arguments[1]);let V=Math.pow(2,-k),D=Math.floor(w.image.width*V),rt=Math.floor(w.image.height*V),_t=U!==null?U.x:0,Rt=U!==null?U.y:0;E.setTexture2D(w,0),A.copyTexSubImage2D(A.TEXTURE_2D,k,0,0,_t,Rt,D,rt),ut.unbindTexture()},this.copyTextureToTexture=function(w,U,k=null,V=null,D=0){w.isTexture!==!0&&(Do("WebGLRenderer: copyTextureToTexture function signature has changed."),V=arguments[0]||null,w=arguments[1],U=arguments[2],D=arguments[3]||0,k=null);let rt,_t,Rt,Lt,Yt,Jt;k!==null?(rt=k.max.x-k.min.x,_t=k.max.y-k.min.y,Rt=k.min.x,Lt=k.min.y):(rt=w.image.width,_t=w.image.height,Rt=0,Lt=0),V!==null?(Yt=V.x,Jt=V.y):(Yt=0,Jt=0);let Ut=ne.convert(U.format),Ae=ne.convert(U.type);E.setTexture2D(U,0),A.pixelStorei(A.UNPACK_FLIP_Y_WEBGL,U.flipY),A.pixelStorei(A.UNPACK_PREMULTIPLY_ALPHA_WEBGL,U.premultiplyAlpha),A.pixelStorei(A.UNPACK_ALIGNMENT,U.unpackAlignment);let Ue=A.getParameter(A.UNPACK_ROW_LENGTH),ze=A.getParameter(A.UNPACK_IMAGE_HEIGHT),In=A.getParameter(A.UNPACK_SKIP_PIXELS),we=A.getParameter(A.UNPACK_SKIP_ROWS),Nt=A.getParameter(A.UNPACK_SKIP_IMAGES),sn=w.isCompressedTexture?w.mipmaps[D]:w.image;A.pixelStorei(A.UNPACK_ROW_LENGTH,sn.width),A.pixelStorei(A.UNPACK_IMAGE_HEIGHT,sn.height),A.pixelStorei(A.UNPACK_SKIP_PIXELS,Rt),A.pixelStorei(A.UNPACK_SKIP_ROWS,Lt),w.isDataTexture?A.texSubImage2D(A.TEXTURE_2D,D,Yt,Jt,rt,_t,Ut,Ae,sn.data):w.isCompressedTexture?A.compressedTexSubImage2D(A.TEXTURE_2D,D,Yt,Jt,sn.width,sn.height,Ut,sn.data):A.texSubImage2D(A.TEXTURE_2D,D,Yt,Jt,rt,_t,Ut,Ae,sn),A.pixelStorei(A.UNPACK_ROW_LENGTH,Ue),A.pixelStorei(A.UNPACK_IMAGE_HEIGHT,ze),A.pixelStorei(A.UNPACK_SKIP_PIXELS,In),A.pixelStorei(A.UNPACK_SKIP_ROWS,we),A.pixelStorei(A.UNPACK_SKIP_IMAGES,Nt),D===0&&U.generateMipmaps&&A.generateMipmap(A.TEXTURE_2D),ut.unbindTexture()},this.copyTextureToTexture3D=function(w,U,k=null,V=null,D=0){w.isTexture!==!0&&(Do("WebGLRenderer: copyTextureToTexture3D function signature has changed."),k=arguments[0]||null,V=arguments[1]||null,w=arguments[2],U=arguments[3],D=arguments[4]||0);let rt,_t,Rt,Lt,Yt,Jt,Ut,Ae,Ue,ze=w.isCompressedTexture?w.mipmaps[D]:w.image;k!==null?(rt=k.max.x-k.min.x,_t=k.max.y-k.min.y,Rt=k.max.z-k.min.z,Lt=k.min.x,Yt=k.min.y,Jt=k.min.z):(rt=ze.width,_t=ze.height,Rt=ze.depth,Lt=0,Yt=0,Jt=0),V!==null?(Ut=V.x,Ae=V.y,Ue=V.z):(Ut=0,Ae=0,Ue=0);let In=ne.convert(U.format),we=ne.convert(U.type),Nt;if(U.isData3DTexture)E.setTexture3D(U,0),Nt=A.TEXTURE_3D;else if(U.isDataArrayTexture||U.isCompressedArrayTexture)E.setTexture2DArray(U,0),Nt=A.TEXTURE_2D_ARRAY;else{console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: only supports THREE.DataTexture3D and THREE.DataTexture2DArray.");return}A.pixelStorei(A.UNPACK_FLIP_Y_WEBGL,U.flipY),A.pixelStorei(A.UNPACK_PREMULTIPLY_ALPHA_WEBGL,U.premultiplyAlpha),A.pixelStorei(A.UNPACK_ALIGNMENT,U.unpackAlignment);let sn=A.getParameter(A.UNPACK_ROW_LENGTH),Ee=A.getParameter(A.UNPACK_IMAGE_HEIGHT),Yn=A.getParameter(A.UNPACK_SKIP_PIXELS),Cs=A.getParameter(A.UNPACK_SKIP_ROWS),Ln=A.getParameter(A.UNPACK_SKIP_IMAGES);A.pixelStorei(A.UNPACK_ROW_LENGTH,ze.width),A.pixelStorei(A.UNPACK_IMAGE_HEIGHT,ze.height),A.pixelStorei(A.UNPACK_SKIP_PIXELS,Lt),A.pixelStorei(A.UNPACK_SKIP_ROWS,Yt),A.pixelStorei(A.UNPACK_SKIP_IMAGES,Jt),w.isDataTexture||w.isData3DTexture?A.texSubImage3D(Nt,D,Ut,Ae,Ue,rt,_t,Rt,In,we,ze.data):U.isCompressedArrayTexture?A.compressedTexSubImage3D(Nt,D,Ut,Ae,Ue,rt,_t,Rt,In,ze.data):A.texSubImage3D(Nt,D,Ut,Ae,Ue,rt,_t,Rt,In,we,ze),A.pixelStorei(A.UNPACK_ROW_LENGTH,sn),A.pixelStorei(A.UNPACK_IMAGE_HEIGHT,Ee),A.pixelStorei(A.UNPACK_SKIP_PIXELS,Yn),A.pixelStorei(A.UNPACK_SKIP_ROWS,Cs),A.pixelStorei(A.UNPACK_SKIP_IMAGES,Ln),D===0&&U.generateMipmaps&&A.generateMipmap(Nt),ut.unbindTexture()},this.initRenderTarget=function(w){yt.get(w).__webglFramebuffer===void 0&&E.setupRenderTarget(w)},this.initTexture=function(w){w.isCubeTexture?E.setTextureCube(w,0):w.isData3DTexture?E.setTexture3D(w,0):w.isDataArrayTexture||w.isCompressedArrayTexture?E.setTexture2DArray(w,0):E.setTexture2D(w,0),ut.unbindTexture()},this.resetState=function(){R=0,C=0,T=null,ut.reset(),Le.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Pi}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=t===sh?"display-p3":"srgb",e.unpackColorSpace=Te.workingColorSpace===xa?"display-p3":"srgb"}};var sr=class extends Sn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new on,this.environmentIntensity=1,this.environmentRotation=new on,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}};var Al=class extends Nn{constructor(t=null,e=1,n=1,s,r,o,a,c,l=Rn,u=Rn,h,f){super(null,o,a,c,l,u,s,r,h,f),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var $o=class extends Ze{constructor(t,e,n,s=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},Gs=new ve,Zu=new ve,wo=[],Ju=new Ui,L_=new ve,Cr=new de,Rr=new bs,jo=class extends de{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new $o(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,L_)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new Ui),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Gs),Ju.copy(t.boundingBox).applyMatrix4(Gs),this.boundingBox.union(Ju)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new bs),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Gs),Rr.copy(t.boundingSphere).applyMatrix4(Gs),this.boundingSphere.union(Rr)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let n=e.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,o=t*r+1;for(let a=0;a<n.length;a++)n[a]=s[o+a]}raycast(t,e){let n=this.matrixWorld,s=this.count;if(Cr.geometry=this.geometry,Cr.material=this.material,Cr.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Rr.copy(this.boundingSphere),Rr.applyMatrix4(n),t.ray.intersectsSphere(Rr)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Gs),Zu.multiplyMatrices(n,Gs),Cr.matrixWorld=Zu,Cr.raycast(t,wo);for(let o=0,a=wo.length;o<a;o++){let c=wo[o];c.instanceId=r,c.object=this,e.push(c)}wo.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new $o(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}setMorphAt(t,e){let n=e.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new Al(new Float32Array(s*this.count),s,this.count,Ql,hi));let r=this.morphTexture.source.data.data,o=0;for(let l=0;l<n.length;l++)o+=n[l];let a=this.geometry.morphTargetsRelative?1:1-o,c=s*t;r[c]=a,r.set(n,c+1)}updateMorphTargets(){}dispose(){return this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this}};var Hn=class{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(t,e){let n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],n,s=this.getPoint(0),r=0;e.push(0);for(let o=1;o<=t;o++)n=this.getPoint(o/t),r+=n.distanceTo(s),e.push(r),s=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e){let n=this.getLengths(),s=0,r=n.length,o;e?o=e:o=t*n[r-1];let a=0,c=r-1,l;for(;a<=c;)if(s=Math.floor(a+(c-a)/2),l=n[s]-o,l<0)a=s+1;else if(l>0)c=s-1;else{c=s;break}if(s=c,n[s]===o)return s/(r-1);let u=n[s],f=n[s+1]-u,d=(o-u)/f;return(s+d)/(r-1)}getTangent(t,e){let s=t-1e-4,r=t+1e-4;s<0&&(s=0),r>1&&(r=1);let o=this.getPoint(s),a=this.getPoint(r),c=e||(o.isVector2?new st:new I);return c.copy(a).sub(o).normalize(),c}getTangentAt(t,e){let n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e){let n=new I,s=[],r=[],o=[],a=new I,c=new ve;for(let d=0;d<=t;d++){let p=d/t;s[d]=this.getTangentAt(p,new I)}r[0]=new I,o[0]=new I;let l=Number.MAX_VALUE,u=Math.abs(s[0].x),h=Math.abs(s[0].y),f=Math.abs(s[0].z);u<=l&&(l=u,n.set(1,0,0)),h<=l&&(l=h,n.set(0,1,0)),f<=l&&n.set(0,0,1),a.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],a),o[0].crossVectors(s[0],r[0]);for(let d=1;d<=t;d++){if(r[d]=r[d-1].clone(),o[d]=o[d-1].clone(),a.crossVectors(s[d-1],s[d]),a.length()>Number.EPSILON){a.normalize();let p=Math.acos(rn(s[d-1].dot(s[d]),-1,1));r[d].applyMatrix4(c.makeRotationAxis(a,p))}o[d].crossVectors(s[d],r[d])}if(e===!0){let d=Math.acos(rn(r[0].dot(r[t]),-1,1));d/=t,s[0].dot(a.crossVectors(r[0],r[t]))>0&&(d=-d);for(let p=1;p<=t;p++)r[p].applyMatrix4(c.makeRotationAxis(s[p],d*p)),o[p].crossVectors(s[p],r[p])}return{tangents:s,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){let t={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}},Or=class extends Hn{constructor(t=0,e=0,n=1,s=1,r=0,o=Math.PI*2,a=!1,c=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=o,this.aClockwise=a,this.aRotation=c}getPoint(t,e=new st){let n=e,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,o=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(o?r=0:r=s),this.aClockwise===!0&&!o&&(r===s?r=-s:r=r-s);let a=this.aStartAngle+t*r,c=this.aX+this.xRadius*Math.cos(a),l=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){let u=Math.cos(this.aRotation),h=Math.sin(this.aRotation),f=c-this.aX,d=l-this.aY;c=f*u-d*h+this.aX,l=f*h+d*u+this.aY}return n.set(c,l)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},Cl=class extends Or{constructor(t,e,n,s,r,o){super(t,e,n,n,s,r,o),this.isArcCurve=!0,this.type="ArcCurve"}};function oh(){let i=0,t=0,e=0,n=0;function s(r,o,a,c){i=r,t=a,e=-3*r+3*o-2*a-c,n=2*r-2*o+a+c}return{initCatmullRom:function(r,o,a,c,l){s(o,a,l*(a-r),l*(c-o))},initNonuniformCatmullRom:function(r,o,a,c,l,u,h){let f=(o-r)/l-(a-r)/(l+u)+(a-o)/u,d=(a-o)/u-(c-o)/(u+h)+(c-a)/h;f*=u,d*=u,s(o,a,f,d)},calc:function(r){let o=r*r,a=o*r;return i+t*r+e*o+n*a}}}var Eo=new I,yc=new oh,Mc=new oh,bc=new oh,Qi=class extends Hn{constructor(t=[],e=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=s}getPoint(t,e=new I){let n=e,s=this.points,r=s.length,o=(r-(this.closed?0:1))*t,a=Math.floor(o),c=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:c===0&&a===r-1&&(a=r-2,c=1);let l,u;this.closed||a>0?l=s[(a-1)%r]:(Eo.subVectors(s[0],s[1]).add(s[0]),l=Eo);let h=s[a%r],f=s[(a+1)%r];if(this.closed||a+2<r?u=s[(a+2)%r]:(Eo.subVectors(s[r-1],s[r-2]).add(s[r-1]),u=Eo),this.curveType==="centripetal"||this.curveType==="chordal"){let d=this.curveType==="chordal"?.5:.25,p=Math.pow(l.distanceToSquared(h),d),x=Math.pow(h.distanceToSquared(f),d),g=Math.pow(f.distanceToSquared(u),d);x<1e-4&&(x=1),p<1e-4&&(p=x),g<1e-4&&(g=x),yc.initNonuniformCatmullRom(l.x,h.x,f.x,u.x,p,x,g),Mc.initNonuniformCatmullRom(l.y,h.y,f.y,u.y,p,x,g),bc.initNonuniformCatmullRom(l.z,h.z,f.z,u.z,p,x,g)}else this.curveType==="catmullrom"&&(yc.initCatmullRom(l.x,h.x,f.x,u.x,this.tension),Mc.initCatmullRom(l.y,h.y,f.y,u.y,this.tension),bc.initCatmullRom(l.z,h.z,f.z,u.z,this.tension));return n.set(yc.calc(c),Mc.calc(c),bc.calc(c)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(new I().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};function Ku(i,t,e,n,s){let r=(n-t)*.5,o=(s-e)*.5,a=i*i,c=i*a;return(2*e-2*n+r+o)*c+(-3*e+3*n-2*r-o)*a+r*i+e}function U_(i,t){let e=1-i;return e*e*t}function D_(i,t){return 2*(1-i)*i*t}function N_(i,t){return i*i*t}function Lr(i,t,e,n){return U_(i,t)+D_(i,e)+N_(i,n)}function F_(i,t){let e=1-i;return e*e*e*t}function O_(i,t){let e=1-i;return 3*e*e*i*t}function z_(i,t){return 3*(1-i)*i*i*t}function B_(i,t){return i*i*i*t}function Ur(i,t,e,n,s){return F_(i,t)+O_(i,e)+z_(i,n)+B_(i,s)}var Qo=class extends Hn{constructor(t=new st,e=new st,n=new st,s=new st){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new st){let n=e,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(Ur(t,s.x,r.x,o.x,a.x),Ur(t,s.y,r.y,o.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},Rl=class extends Hn{constructor(t=new I,e=new I,n=new I,s=new I){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new I){let n=e,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(Ur(t,s.x,r.x,o.x,a.x),Ur(t,s.y,r.y,o.y,a.y),Ur(t,s.z,r.z,o.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},ta=class extends Hn{constructor(t=new st,e=new st){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new st){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new st){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Pl=class extends Hn{constructor(t=new I,e=new I){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new I){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new I){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},ea=class extends Hn{constructor(t=new st,e=new st,n=new st){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new st){let n=e,s=this.v0,r=this.v1,o=this.v2;return n.set(Lr(t,s.x,r.x,o.x),Lr(t,s.y,r.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},na=class extends Hn{constructor(t=new I,e=new I,n=new I){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new I){let n=e,s=this.v0,r=this.v1,o=this.v2;return n.set(Lr(t,s.x,r.x,o.x),Lr(t,s.y,r.y,o.y),Lr(t,s.z,r.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},ia=class extends Hn{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new st){let n=e,s=this.points,r=(s.length-1)*t,o=Math.floor(r),a=r-o,c=s[o===0?o:o-1],l=s[o],u=s[o>s.length-2?s.length-1:o+1],h=s[o>s.length-3?s.length-1:o+2];return n.set(Ku(a,c.x,l.x,u.x,h.x),Ku(a,c.y,l.y,u.y,h.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let s=this.points[e];t.points.push(s.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(new st().fromArray(s))}return this}},sa=Object.freeze({__proto__:null,ArcCurve:Cl,CatmullRomCurve3:Qi,CubicBezierCurve:Qo,CubicBezierCurve3:Rl,EllipseCurve:Or,LineCurve:ta,LineCurve3:Pl,QuadraticBezierCurve:ea,QuadraticBezierCurve3:na,SplineCurve:ia}),Il=class extends Hn{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(t){this.curves.push(t)}closePath(){let t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){let n=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new sa[n](e,t))}return this}getPoint(t,e){let n=t*this.getLength(),s=this.getCurveLengths(),r=0;for(;r<s.length;){if(s[r]>=n){let o=s[r]-n,a=this.curves[r],c=a.getLength(),l=c===0?0:1-o/c;return a.getPointAt(l,e)}r++}return null}getLength(){let t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let t=[],e=0;for(let n=0,s=this.curves.length;n<s;n++)e+=this.curves[n].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){let e=[],n;for(let s=0,r=this.curves;s<r.length;s++){let o=r[s],a=o.isEllipseCurve?t*2:o.isLineCurve||o.isLineCurve3?1:o.isSplineCurve?t*o.points.length:t,c=o.getPoints(a);for(let l=0;l<c.length;l++){let u=c[l];n&&n.equals(u)||(e.push(u),n=u)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let s=t.curves[e];this.curves.push(s.clone())}return this.autoClose=t.autoClose,this}toJSON(){let t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,n=this.curves.length;e<n;e++){let s=this.curves[e];t.curves.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let s=t.curves[e];this.curves.push(new sa[s.type]().fromJSON(s))}return this}},ra=class extends Il{constructor(t){super(),this.type="Path",this.currentPoint=new st,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,n=t.length;e<n;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){let n=new ta(this.currentPoint.clone(),new st(t,e));return this.curves.push(n),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,n,s){let r=new ea(this.currentPoint.clone(),new st(t,e),new st(n,s));return this.curves.push(r),this.currentPoint.set(n,s),this}bezierCurveTo(t,e,n,s,r,o){let a=new Qo(this.currentPoint.clone(),new st(t,e),new st(n,s),new st(r,o));return this.curves.push(a),this.currentPoint.set(r,o),this}splineThru(t){let e=[this.currentPoint.clone()].concat(t),n=new ia(e);return this.curves.push(n),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,n,s,r,o){let a=this.currentPoint.x,c=this.currentPoint.y;return this.absarc(t+a,e+c,n,s,r,o),this}absarc(t,e,n,s,r,o){return this.absellipse(t,e,n,n,s,r,o),this}ellipse(t,e,n,s,r,o,a,c){let l=this.currentPoint.x,u=this.currentPoint.y;return this.absellipse(t+l,e+u,n,s,r,o,a,c),this}absellipse(t,e,n,s,r,o,a,c){let l=new Or(t,e,n,s,r,o,a,c);if(this.curves.length>0){let h=l.getPoint(0);h.equals(this.currentPoint)||this.lineTo(h.x,h.y)}this.curves.push(l);let u=l.getPoint(1);return this.currentPoint.copy(u),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){let t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}},oa=class i extends an{constructor(t=[new st(0,-.5),new st(.5,0),new st(0,.5)],e=12,n=0,s=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:n,phiLength:s},e=Math.floor(e),s=rn(s,0,Math.PI*2);let r=[],o=[],a=[],c=[],l=[],u=1/e,h=new I,f=new st,d=new I,p=new I,x=new I,g=0,m=0;for(let b=0;b<=t.length-1;b++)switch(b){case 0:g=t[b+1].x-t[b].x,m=t[b+1].y-t[b].y,d.x=m*1,d.y=-g,d.z=m*0,x.copy(d),d.normalize(),c.push(d.x,d.y,d.z);break;case t.length-1:c.push(x.x,x.y,x.z);break;default:g=t[b+1].x-t[b].x,m=t[b+1].y-t[b].y,d.x=m*1,d.y=-g,d.z=m*0,p.copy(d),d.x+=x.x,d.y+=x.y,d.z+=x.z,d.normalize(),c.push(d.x,d.y,d.z),x.copy(p)}for(let b=0;b<=e;b++){let v=n+b*u*s,y=Math.sin(v),R=Math.cos(v);for(let C=0;C<=t.length-1;C++){h.x=t[C].x*y,h.y=t[C].y,h.z=t[C].x*R,o.push(h.x,h.y,h.z),f.x=b/e,f.y=C/(t.length-1),a.push(f.x,f.y);let T=c[3*C+0]*y,P=c[3*C+1],W=c[3*C+0]*R;l.push(T,P,W)}}for(let b=0;b<e;b++)for(let v=0;v<t.length-1;v++){let y=v+b*t.length,R=y,C=y+t.length,T=y+t.length+1,P=y+1;r.push(R,C,P),r.push(T,P,C)}this.setIndex(r),this.setAttribute("position",new Ce(o,3)),this.setAttribute("uv",new Ce(a,2)),this.setAttribute("normal",new Ce(l,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.points,t.segments,t.phiStart,t.phiLength)}};var ts=class i extends an{constructor(t=1,e=1,n=1,s=32,r=1,o=!1,a=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:c};let l=this;s=Math.floor(s),r=Math.floor(r);let u=[],h=[],f=[],d=[],p=0,x=[],g=n/2,m=0;b(),o===!1&&(t>0&&v(!0),e>0&&v(!1)),this.setIndex(u),this.setAttribute("position",new Ce(h,3)),this.setAttribute("normal",new Ce(f,3)),this.setAttribute("uv",new Ce(d,2));function b(){let y=new I,R=new I,C=0,T=(e-t)/n;for(let P=0;P<=r;P++){let W=[],_=P/r,S=_*(e-t)+t;for(let z=0;z<=s;z++){let N=z/s,B=N*c+a,Y=Math.sin(B),F=Math.cos(B);R.x=S*Y,R.y=-_*n+g,R.z=S*F,h.push(R.x,R.y,R.z),y.set(Y,T,F).normalize(),f.push(y.x,y.y,y.z),d.push(N,1-_),W.push(p++)}x.push(W)}for(let P=0;P<s;P++)for(let W=0;W<r;W++){let _=x[W][P],S=x[W+1][P],z=x[W+1][P+1],N=x[W][P+1];t>0&&(u.push(_,S,N),C+=3),e>0&&(u.push(S,z,N),C+=3)}l.addGroup(m,C,0),m+=C}function v(y){let R=p,C=new st,T=new I,P=0,W=y===!0?t:e,_=y===!0?1:-1;for(let z=1;z<=s;z++)h.push(0,g*_,0),f.push(0,_,0),d.push(.5,.5),p++;let S=p;for(let z=0;z<=s;z++){let B=z/s*c+a,Y=Math.cos(B),F=Math.sin(B);T.x=W*F,T.y=g*_,T.z=W*Y,h.push(T.x,T.y,T.z),f.push(0,_,0),C.x=Y*.5+.5,C.y=F*.5*_+.5,d.push(C.x,C.y),p++}for(let z=0;z<s;z++){let N=R+z,B=S+z;y===!0?u.push(B,B+1,N):u.push(B+1,B,N),P+=3}l.addGroup(m,P,y===!0?1:2),m+=P}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}};var Gn=class extends ra{constructor(t){super(t),this.uuid=cr(),this.type="Shape",this.holes=[]}getPointsHoles(t){let e=[];for(let n=0,s=this.holes.length;n<s;n++)e[n]=this.holes[n].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let s=t.holes[e];this.holes.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,n=this.holes.length;e<n;e++){let s=this.holes[e];t.holes.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let s=t.holes[e];this.holes.push(new ra().fromJSON(s))}return this}},k_={triangulate:function(i,t,e=2){let n=t&&t.length,s=n?t[0]*e:i.length,r=Tf(i,0,s,e,!0),o=[];if(!r||r.next===r.prev)return o;let a,c,l,u,h,f,d;if(n&&(r=X_(i,t,r,e)),i.length>80*e){a=l=i[0],c=u=i[1];for(let p=e;p<s;p+=e)h=i[p],f=i[p+1],h<a&&(a=h),f<c&&(c=f),h>l&&(l=h),f>u&&(u=f);d=Math.max(l-a,u-c),d=d!==0?32767/d:0}return zr(r,o,e,a,c,d,0),o}};function Tf(i,t,e,n,s){let r,o;if(s===nv(i,t,e,n)>0)for(r=t;r<e;r+=n)o=$u(r,i[r],i[r+1],o);else for(r=e-n;r>=t;r-=n)o=$u(r,i[r],i[r+1],o);return o&&va(o,o.next)&&(kr(o),o=o.next),o}function Ss(i,t){if(!i)return i;t||(t=i);let e=i,n;do if(n=!1,!e.steiner&&(va(e,e.next)||Oe(e.prev,e,e.next)===0)){if(kr(e),e=t=e.prev,e===e.next)break;n=!0}else e=e.next;while(n||e!==t);return t}function zr(i,t,e,n,s,r,o){if(!i)return;!o&&r&&K_(i,n,s,r);let a=i,c,l;for(;i.prev!==i.next;){if(c=i.prev,l=i.next,r?H_(i,n,s,r):V_(i)){t.push(c.i/e|0),t.push(i.i/e|0),t.push(l.i/e|0),kr(i),i=l.next,a=l.next;continue}if(i=l,i===a){o?o===1?(i=G_(Ss(i),t,e),zr(i,t,e,n,s,r,2)):o===2&&W_(i,t,e,n,s,r):zr(Ss(i),t,e,n,s,r,1);break}}}function V_(i){let t=i.prev,e=i,n=i.next;if(Oe(t,e,n)>=0)return!1;let s=t.x,r=e.x,o=n.x,a=t.y,c=e.y,l=n.y,u=s<r?s<o?s:o:r<o?r:o,h=a<c?a<l?a:l:c<l?c:l,f=s>r?s>o?s:o:r>o?r:o,d=a>c?a>l?a:l:c>l?c:l,p=n.next;for(;p!==t;){if(p.x>=u&&p.x<=f&&p.y>=h&&p.y<=d&&Xs(s,a,r,c,o,l,p.x,p.y)&&Oe(p.prev,p,p.next)>=0)return!1;p=p.next}return!0}function H_(i,t,e,n){let s=i.prev,r=i,o=i.next;if(Oe(s,r,o)>=0)return!1;let a=s.x,c=r.x,l=o.x,u=s.y,h=r.y,f=o.y,d=a<c?a<l?a:l:c<l?c:l,p=u<h?u<f?u:f:h<f?h:f,x=a>c?a>l?a:l:c>l?c:l,g=u>h?u>f?u:f:h>f?h:f,m=Ll(d,p,t,e,n),b=Ll(x,g,t,e,n),v=i.prevZ,y=i.nextZ;for(;v&&v.z>=m&&y&&y.z<=b;){if(v.x>=d&&v.x<=x&&v.y>=p&&v.y<=g&&v!==s&&v!==o&&Xs(a,u,c,h,l,f,v.x,v.y)&&Oe(v.prev,v,v.next)>=0||(v=v.prevZ,y.x>=d&&y.x<=x&&y.y>=p&&y.y<=g&&y!==s&&y!==o&&Xs(a,u,c,h,l,f,y.x,y.y)&&Oe(y.prev,y,y.next)>=0))return!1;y=y.nextZ}for(;v&&v.z>=m;){if(v.x>=d&&v.x<=x&&v.y>=p&&v.y<=g&&v!==s&&v!==o&&Xs(a,u,c,h,l,f,v.x,v.y)&&Oe(v.prev,v,v.next)>=0)return!1;v=v.prevZ}for(;y&&y.z<=b;){if(y.x>=d&&y.x<=x&&y.y>=p&&y.y<=g&&y!==s&&y!==o&&Xs(a,u,c,h,l,f,y.x,y.y)&&Oe(y.prev,y,y.next)>=0)return!1;y=y.nextZ}return!0}function G_(i,t,e){let n=i;do{let s=n.prev,r=n.next.next;!va(s,r)&&Af(s,n,n.next,r)&&Br(s,r)&&Br(r,s)&&(t.push(s.i/e|0),t.push(n.i/e|0),t.push(r.i/e|0),kr(n),kr(n.next),n=i=r),n=n.next}while(n!==i);return Ss(n)}function W_(i,t,e,n,s,r){let o=i;do{let a=o.next.next;for(;a!==o.prev;){if(o.i!==a.i&&Q_(o,a)){let c=Cf(o,a);o=Ss(o,o.next),c=Ss(c,c.next),zr(o,t,e,n,s,r,0),zr(c,t,e,n,s,r,0);return}a=a.next}o=o.next}while(o!==i)}function X_(i,t,e,n){let s=[],r,o,a,c,l;for(r=0,o=t.length;r<o;r++)a=t[r]*n,c=r<o-1?t[r+1]*n:i.length,l=Tf(i,a,c,n,!1),l===l.next&&(l.steiner=!0),s.push(j_(l));for(s.sort(q_),r=0;r<s.length;r++)e=Y_(s[r],e);return e}function q_(i,t){return i.x-t.x}function Y_(i,t){let e=Z_(i,t);if(!e)return t;let n=Cf(e,i);return Ss(n,n.next),Ss(e,e.next)}function Z_(i,t){let e=t,n=-1/0,s,r=i.x,o=i.y;do{if(o<=e.y&&o>=e.next.y&&e.next.y!==e.y){let f=e.x+(o-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(f<=r&&f>n&&(n=f,s=e.x<e.next.x?e:e.next,f===r))return s}e=e.next}while(e!==t);if(!s)return null;let a=s,c=s.x,l=s.y,u=1/0,h;e=s;do r>=e.x&&e.x>=c&&r!==e.x&&Xs(o<l?r:n,o,c,l,o<l?n:r,o,e.x,e.y)&&(h=Math.abs(o-e.y)/(r-e.x),Br(e,i)&&(h<u||h===u&&(e.x>s.x||e.x===s.x&&J_(s,e)))&&(s=e,u=h)),e=e.next;while(e!==a);return s}function J_(i,t){return Oe(i.prev,i,t.prev)<0&&Oe(t.next,i,i.next)<0}function K_(i,t,e,n){let s=i;do s.z===0&&(s.z=Ll(s.x,s.y,t,e,n)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==i);s.prevZ.nextZ=null,s.prevZ=null,$_(s)}function $_(i){let t,e,n,s,r,o,a,c,l=1;do{for(e=i,i=null,r=null,o=0;e;){for(o++,n=e,a=0,t=0;t<l&&(a++,n=n.nextZ,!!n);t++);for(c=l;a>0||c>0&&n;)a!==0&&(c===0||!n||e.z<=n.z)?(s=e,e=e.nextZ,a--):(s=n,n=n.nextZ,c--),r?r.nextZ=s:i=s,s.prevZ=r,r=s;e=n}r.nextZ=null,l*=2}while(o>1);return i}function Ll(i,t,e,n,s){return i=(i-e)*s|0,t=(t-n)*s|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,i|t<<1}function j_(i){let t=i,e=i;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==i);return e}function Xs(i,t,e,n,s,r,o,a){return(s-o)*(t-a)>=(i-o)*(r-a)&&(i-o)*(n-a)>=(e-o)*(t-a)&&(e-o)*(r-a)>=(s-o)*(n-a)}function Q_(i,t){return i.next.i!==t.i&&i.prev.i!==t.i&&!tv(i,t)&&(Br(i,t)&&Br(t,i)&&ev(i,t)&&(Oe(i.prev,i,t.prev)||Oe(i,t.prev,t))||va(i,t)&&Oe(i.prev,i,i.next)>0&&Oe(t.prev,t,t.next)>0)}function Oe(i,t,e){return(t.y-i.y)*(e.x-t.x)-(t.x-i.x)*(e.y-t.y)}function va(i,t){return i.x===t.x&&i.y===t.y}function Af(i,t,e,n){let s=Ao(Oe(i,t,e)),r=Ao(Oe(i,t,n)),o=Ao(Oe(e,n,i)),a=Ao(Oe(e,n,t));return!!(s!==r&&o!==a||s===0&&To(i,e,t)||r===0&&To(i,n,t)||o===0&&To(e,i,n)||a===0&&To(e,t,n))}function To(i,t,e){return t.x<=Math.max(i.x,e.x)&&t.x>=Math.min(i.x,e.x)&&t.y<=Math.max(i.y,e.y)&&t.y>=Math.min(i.y,e.y)}function Ao(i){return i>0?1:i<0?-1:0}function tv(i,t){let e=i;do{if(e.i!==i.i&&e.next.i!==i.i&&e.i!==t.i&&e.next.i!==t.i&&Af(e,e.next,i,t))return!0;e=e.next}while(e!==i);return!1}function Br(i,t){return Oe(i.prev,i,i.next)<0?Oe(i,t,i.next)>=0&&Oe(i,i.prev,t)>=0:Oe(i,t,i.prev)<0||Oe(i,i.next,t)<0}function ev(i,t){let e=i,n=!1,s=(i.x+t.x)/2,r=(i.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&s<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(n=!n),e=e.next;while(e!==i);return n}function Cf(i,t){let e=new Ul(i.i,i.x,i.y),n=new Ul(t.i,t.x,t.y),s=i.next,r=t.prev;return i.next=t,t.prev=i,e.next=s,s.prev=e,n.next=e,e.prev=n,r.next=n,n.prev=r,n}function $u(i,t,e,n){let s=new Ul(i,t,e);return n?(s.next=n.next,s.prev=n,n.next.prev=s,n.next=s):(s.prev=s,s.next=s),s}function kr(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function Ul(i,t,e){this.i=i,this.x=t,this.y=e,this.prev=null,this.next=null,this.z=0,this.prevZ=null,this.nextZ=null,this.steiner=!1}function nv(i,t,e,n){let s=0;for(let r=t,o=e-n;r<e;r+=n)s+=(i[o]-i[r])*(i[r+1]+i[o+1]),o=r;return s}var Ji=class i{static area(t){let e=t.length,n=0;for(let s=e-1,r=0;r<e;s=r++)n+=t[s].x*t[r].y-t[r].x*t[s].y;return n*.5}static isClockWise(t){return i.area(t)<0}static triangulateShape(t,e){let n=[],s=[],r=[];ju(t),Qu(n,t);let o=t.length;e.forEach(ju);for(let c=0;c<e.length;c++)s.push(o),o+=e[c].length,Qu(n,e[c]);let a=k_.triangulate(n,s);for(let c=0;c<a.length;c+=3)r.push(a.slice(c,c+3));return r}};function ju(i){let t=i.length;t>2&&i[t-1].equals(i[0])&&i.pop()}function Qu(i,t){for(let e=0;e<t.length;e++)i.push(t[e].x),i.push(t[e].y)}var aa=class i extends an{constructor(t=new Gn([new st(.5,.5),new st(-.5,.5),new st(-.5,-.5),new st(.5,-.5)]),e={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:t,options:e},t=Array.isArray(t)?t:[t];let n=this,s=[],r=[];for(let a=0,c=t.length;a<c;a++){let l=t[a];o(l)}this.setAttribute("position",new Ce(s,3)),this.setAttribute("uv",new Ce(r,2)),this.computeVertexNormals();function o(a){let c=[],l=e.curveSegments!==void 0?e.curveSegments:12,u=e.steps!==void 0?e.steps:1,h=e.depth!==void 0?e.depth:1,f=e.bevelEnabled!==void 0?e.bevelEnabled:!0,d=e.bevelThickness!==void 0?e.bevelThickness:.2,p=e.bevelSize!==void 0?e.bevelSize:d-.1,x=e.bevelOffset!==void 0?e.bevelOffset:0,g=e.bevelSegments!==void 0?e.bevelSegments:3,m=e.extrudePath,b=e.UVGenerator!==void 0?e.UVGenerator:iv,v,y=!1,R,C,T,P;m&&(v=m.getSpacedPoints(u),y=!0,f=!1,R=m.computeFrenetFrames(u,!1),C=new I,T=new I,P=new I),f||(g=0,d=0,p=0,x=0);let W=a.extractPoints(l),_=W.shape,S=W.holes;if(!Ji.isClockWise(_)){_=_.reverse();for(let K=0,A=S.length;K<A;K++){let ht=S[K];Ji.isClockWise(ht)&&(S[K]=ht.reverse())}}let N=Ji.triangulateShape(_,S),B=_;for(let K=0,A=S.length;K<A;K++){let ht=S[K];_=_.concat(ht)}function Y(K,A,ht){return A||console.error("THREE.ExtrudeGeometry: vec does not exist"),K.clone().addScaledVector(A,ht)}let F=_.length,Q=N.length;function H(K,A,ht){let at,nt,ut,Dt=K.x-A.x,yt=K.y-A.y,E=ht.x-K.x,M=ht.y-K.y,O=Dt*Dt+yt*yt,Z=Dt*M-yt*E;if(Math.abs(Z)>Number.EPSILON){let $=Math.sqrt(O),J=Math.sqrt(E*E+M*M),It=A.x-yt/$,ft=A.y+Dt/$,St=ht.x-M/J,pe=ht.y+E/J,it=((St-It)*M-(pe-ft)*E)/(Dt*M-yt*E);at=It+Dt*it-K.x,nt=ft+yt*it-K.y;let wt=at*at+nt*nt;if(wt<=2)return new st(at,nt);ut=Math.sqrt(wt/2)}else{let $=!1;Dt>Number.EPSILON?E>Number.EPSILON&&($=!0):Dt<-Number.EPSILON?E<-Number.EPSILON&&($=!0):Math.sign(yt)===Math.sign(M)&&($=!0),$?(at=-yt,nt=Dt,ut=Math.sqrt(O)):(at=Dt,nt=yt,ut=Math.sqrt(O/2))}return new st(at/ut,nt/ut)}let ot=[];for(let K=0,A=B.length,ht=A-1,at=K+1;K<A;K++,ht++,at++)ht===A&&(ht=0),at===A&&(at=0),ot[K]=H(B[K],B[ht],B[at]);let ct=[],lt,ee=ot.concat();for(let K=0,A=S.length;K<A;K++){let ht=S[K];lt=[];for(let at=0,nt=ht.length,ut=nt-1,Dt=at+1;at<nt;at++,ut++,Dt++)ut===nt&&(ut=0),Dt===nt&&(Dt=0),lt[at]=H(ht[at],ht[ut],ht[Dt]);ct.push(lt),ee=ee.concat(lt)}for(let K=0;K<g;K++){let A=K/g,ht=d*Math.cos(A*Math.PI/2),at=p*Math.sin(A*Math.PI/2)+x;for(let nt=0,ut=B.length;nt<ut;nt++){let Dt=Y(B[nt],ot[nt],at);pt(Dt.x,Dt.y,-ht)}for(let nt=0,ut=S.length;nt<ut;nt++){let Dt=S[nt];lt=ct[nt];for(let yt=0,E=Dt.length;yt<E;yt++){let M=Y(Dt[yt],lt[yt],at);pt(M.x,M.y,-ht)}}}let zt=p+x;for(let K=0;K<F;K++){let A=f?Y(_[K],ee[K],zt):_[K];y?(T.copy(R.normals[0]).multiplyScalar(A.x),C.copy(R.binormals[0]).multiplyScalar(A.y),P.copy(v[0]).add(T).add(C),pt(P.x,P.y,P.z)):pt(A.x,A.y,0)}for(let K=1;K<=u;K++)for(let A=0;A<F;A++){let ht=f?Y(_[A],ee[A],zt):_[A];y?(T.copy(R.normals[K]).multiplyScalar(ht.x),C.copy(R.binormals[K]).multiplyScalar(ht.y),P.copy(v[K]).add(T).add(C),pt(P.x,P.y,P.z)):pt(ht.x,ht.y,h/u*K)}for(let K=g-1;K>=0;K--){let A=K/g,ht=d*Math.cos(A*Math.PI/2),at=p*Math.sin(A*Math.PI/2)+x;for(let nt=0,ut=B.length;nt<ut;nt++){let Dt=Y(B[nt],ot[nt],at);pt(Dt.x,Dt.y,h+ht)}for(let nt=0,ut=S.length;nt<ut;nt++){let Dt=S[nt];lt=ct[nt];for(let yt=0,E=Dt.length;yt<E;yt++){let M=Y(Dt[yt],lt[yt],at);y?pt(M.x,M.y+v[u-1].y,v[u-1].x+ht):pt(M.x,M.y,h+ht)}}}G(),et();function G(){let K=s.length/3;if(f){let A=0,ht=F*A;for(let at=0;at<Q;at++){let nt=N[at];qt(nt[2]+ht,nt[1]+ht,nt[0]+ht)}A=u+g*2,ht=F*A;for(let at=0;at<Q;at++){let nt=N[at];qt(nt[0]+ht,nt[1]+ht,nt[2]+ht)}}else{for(let A=0;A<Q;A++){let ht=N[A];qt(ht[2],ht[1],ht[0])}for(let A=0;A<Q;A++){let ht=N[A];qt(ht[0]+F*u,ht[1]+F*u,ht[2]+F*u)}}n.addGroup(K,s.length/3-K,0)}function et(){let K=s.length/3,A=0;Tt(B,A),A+=B.length;for(let ht=0,at=S.length;ht<at;ht++){let nt=S[ht];Tt(nt,A),A+=nt.length}n.addGroup(K,s.length/3-K,1)}function Tt(K,A){let ht=K.length;for(;--ht>=0;){let at=ht,nt=ht-1;nt<0&&(nt=K.length-1);for(let ut=0,Dt=u+g*2;ut<Dt;ut++){let yt=F*ut,E=F*(ut+1),M=A+at+yt,O=A+nt+yt,Z=A+nt+E,$=A+at+E;Gt(M,O,Z,$)}}}function pt(K,A,ht){c.push(K),c.push(A),c.push(ht)}function qt(K,A,ht){jt(K),jt(A),jt(ht);let at=s.length/3,nt=b.generateTopUV(n,s,at-3,at-2,at-1);ce(nt[0]),ce(nt[1]),ce(nt[2])}function Gt(K,A,ht,at){jt(K),jt(A),jt(at),jt(A),jt(ht),jt(at);let nt=s.length/3,ut=b.generateSideWallUV(n,s,nt-6,nt-3,nt-2,nt-1);ce(ut[0]),ce(ut[1]),ce(ut[3]),ce(ut[1]),ce(ut[2]),ce(ut[3])}function jt(K){s.push(c[K*3+0]),s.push(c[K*3+1]),s.push(c[K*3+2])}function ce(K){r.push(K.x),r.push(K.y)}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON(),e=this.parameters.shapes,n=this.parameters.options;return sv(e,n,t)}static fromJSON(t,e){let n=[];for(let r=0,o=t.shapes.length;r<o;r++){let a=e[t.shapes[r]];n.push(a)}let s=t.options.extrudePath;return s!==void 0&&(t.options.extrudePath=new sa[s.type]().fromJSON(s)),new i(n,t.options)}},iv={generateTopUV:function(i,t,e,n,s){let r=t[e*3],o=t[e*3+1],a=t[n*3],c=t[n*3+1],l=t[s*3],u=t[s*3+1];return[new st(r,o),new st(a,c),new st(l,u)]},generateSideWallUV:function(i,t,e,n,s,r){let o=t[e*3],a=t[e*3+1],c=t[e*3+2],l=t[n*3],u=t[n*3+1],h=t[n*3+2],f=t[s*3],d=t[s*3+1],p=t[s*3+2],x=t[r*3],g=t[r*3+1],m=t[r*3+2];return Math.abs(a-u)<Math.abs(o-l)?[new st(o,1-c),new st(l,1-h),new st(f,1-p),new st(x,1-m)]:[new st(a,1-c),new st(u,1-h),new st(d,1-p),new st(g,1-m)]}};function sv(i,t,e){if(e.shapes=[],Array.isArray(i))for(let n=0,s=i.length;n<s;n++){let r=i[n];e.shapes.push(r.uuid)}else e.shapes.push(i.uuid);return e.options=Object.assign({},t),t.extrudePath!==void 0&&(e.options.extrudePath=t.extrudePath.toJSON()),e}var ca=class i extends an{constructor(t=new Gn([new st(0,.5),new st(-.5,-.5),new st(.5,-.5)]),e=12){super(),this.type="ShapeGeometry",this.parameters={shapes:t,curveSegments:e};let n=[],s=[],r=[],o=[],a=0,c=0;if(Array.isArray(t)===!1)l(t);else for(let u=0;u<t.length;u++)l(t[u]),this.addGroup(a,c,u),a+=c,c=0;this.setIndex(n),this.setAttribute("position",new Ce(s,3)),this.setAttribute("normal",new Ce(r,3)),this.setAttribute("uv",new Ce(o,2));function l(u){let h=s.length/3,f=u.extractPoints(e),d=f.shape,p=f.holes;Ji.isClockWise(d)===!1&&(d=d.reverse());for(let g=0,m=p.length;g<m;g++){let b=p[g];Ji.isClockWise(b)===!0&&(p[g]=b.reverse())}let x=Ji.triangulateShape(d,p);for(let g=0,m=p.length;g<m;g++){let b=p[g];d=d.concat(b)}for(let g=0,m=d.length;g<m;g++){let b=d[g];s.push(b.x,b.y,0),r.push(0,0,1),o.push(b.x,b.y)}for(let g=0,m=x.length;g<m;g++){let b=x[g],v=b[0]+h,y=b[1]+h,R=b[2]+h;n.push(v,y,R),c+=3}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON(),e=this.parameters.shapes;return rv(e,t)}static fromJSON(t,e){let n=[];for(let s=0,r=t.shapes.length;s<r;s++){let o=e[t.shapes[s]];n.push(o)}return new i(n,t.curveSegments)}};function rv(i,t){if(t.shapes=[],Array.isArray(i))for(let e=0,n=i.length;e<n;e++){let s=i[e];t.shapes.push(s.uuid)}else t.shapes.push(i.uuid);return t}var Di=class i extends an{constructor(t=1,e=32,n=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));let c=Math.min(o+a,Math.PI),l=0,u=[],h=new I,f=new I,d=[],p=[],x=[],g=[];for(let m=0;m<=n;m++){let b=[],v=m/n,y=0;m===0&&o===0?y=.5/e:m===n&&c===Math.PI&&(y=-.5/e);for(let R=0;R<=e;R++){let C=R/e;h.x=-t*Math.cos(s+C*r)*Math.sin(o+v*a),h.y=t*Math.cos(o+v*a),h.z=t*Math.sin(s+C*r)*Math.sin(o+v*a),p.push(h.x,h.y,h.z),f.copy(h).normalize(),x.push(f.x,f.y,f.z),g.push(C+y,1-v),b.push(l++)}u.push(b)}for(let m=0;m<n;m++)for(let b=0;b<e;b++){let v=u[m][b+1],y=u[m][b],R=u[m+1][b],C=u[m+1][b+1];(m!==0||o>0)&&d.push(v,y,C),(m!==n-1||c<Math.PI)&&d.push(y,R,C)}this.setIndex(d),this.setAttribute("position",new Ce(p,3)),this.setAttribute("normal",new Ce(x,3)),this.setAttribute("uv",new Ce(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};var rr=class i extends an{constructor(t=1,e=.4,n=12,s=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:s,arc:r},n=Math.floor(n),s=Math.floor(s);let o=[],a=[],c=[],l=[],u=new I,h=new I,f=new I;for(let d=0;d<=n;d++)for(let p=0;p<=s;p++){let x=p/s*r,g=d/n*Math.PI*2;h.x=(t+e*Math.cos(g))*Math.cos(x),h.y=(t+e*Math.cos(g))*Math.sin(x),h.z=e*Math.sin(g),a.push(h.x,h.y,h.z),u.x=t*Math.cos(x),u.y=t*Math.sin(x),f.subVectors(h,u).normalize(),c.push(f.x,f.y,f.z),l.push(p/s),l.push(d/n)}for(let d=1;d<=n;d++)for(let p=1;p<=s;p++){let x=(s+1)*d+p-1,g=(s+1)*(d-1)+p-1,m=(s+1)*(d-1)+p,b=(s+1)*d+p;o.push(x,g,b),o.push(g,m,b)}this.setIndex(o),this.setAttribute("position",new Ce(a,3)),this.setAttribute("normal",new Ce(c,3)),this.setAttribute("uv",new Ce(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc)}};var la=class i extends an{constructor(t=new na(new I(-1,-1,0),new I(-1,1,0),new I(1,1,0)),e=64,n=1,s=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:t,tubularSegments:e,radius:n,radialSegments:s,closed:r};let o=t.computeFrenetFrames(e,r);this.tangents=o.tangents,this.normals=o.normals,this.binormals=o.binormals;let a=new I,c=new I,l=new st,u=new I,h=[],f=[],d=[],p=[];x(),this.setIndex(p),this.setAttribute("position",new Ce(h,3)),this.setAttribute("normal",new Ce(f,3)),this.setAttribute("uv",new Ce(d,2));function x(){for(let v=0;v<e;v++)g(v);g(r===!1?e:0),b(),m()}function g(v){u=t.getPointAt(v/e,u);let y=o.normals[v],R=o.binormals[v];for(let C=0;C<=s;C++){let T=C/s*Math.PI*2,P=Math.sin(T),W=-Math.cos(T);c.x=W*y.x+P*R.x,c.y=W*y.y+P*R.y,c.z=W*y.z+P*R.z,c.normalize(),f.push(c.x,c.y,c.z),a.x=u.x+n*c.x,a.y=u.y+n*c.y,a.z=u.z+n*c.z,h.push(a.x,a.y,a.z)}}function m(){for(let v=1;v<=e;v++)for(let y=1;y<=s;y++){let R=(s+1)*(v-1)+(y-1),C=(s+1)*v+(y-1),T=(s+1)*v+y,P=(s+1)*(v-1)+y;p.push(R,C,P),p.push(C,T,P)}}function b(){for(let v=0;v<=e;v++)for(let y=0;y<=s;y++)l.x=v/e,l.y=y/s,d.push(l.x,l.y)}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON();return t.path=this.parameters.path.toJSON(),t}static fromJSON(t){return new i(new sa[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}};var ha=class extends ji{constructor(t){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.type="MeshStandardMaterial",this.color=new Bt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Bt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=ih,this.normalScale=new st(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new on,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}};var or=class extends ji{constructor(t){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new Bt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Bt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=ih,this.normalScale=new st(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new on,this.combine=Zl,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}};function Co(i,t,e){return!i||!e&&i.constructor===t?i:typeof t.BYTES_PER_ELEMENT=="number"?new t(i):Array.prototype.slice.call(i)}function ov(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}var ar=class{constructor(t,e,n,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,s=e[n],r=e[n-1];n:{t:{let o;e:{i:if(!(t<s)){for(let a=n+2;;){if(s===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(r=s,s=e[++n],t<s)break t}o=e.length;break e}if(!(t>=r)){let a=e[1];t<a&&(n=2,r=a);for(let c=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(s=r,r=e[--n-1],t>=r)break t}o=n,n=0;break e}break n}for(;n<o;){let a=n+o>>>1;t<e[a]?o=a:n=a+1}if(s=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=t*s;for(let o=0;o!==s;++o)e[o]=n[r+o];return e}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Dl=class extends ar{constructor(t,e,n,s){super(t,e,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:nu,endingEnd:nu}}intervalChanged_(t,e,n){let s=this.parameterPositions,r=t-2,o=t+1,a=s[r],c=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case iu:r=t,a=2*e-n;break;case su:r=s.length-2,a=e+s[r]-s[r+1];break;default:r=t,a=n}if(c===void 0)switch(this.getSettings_().endingEnd){case iu:o=t,c=2*n-e;break;case su:o=1,c=n+s[1]-s[0];break;default:o=t-1,c=e}let l=(n-e)*.5,u=this.valueSize;this._weightPrev=l/(e-a),this._weightNext=l/(c-n),this._offsetPrev=r*u,this._offsetNext=o*u}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=t*a,l=c-a,u=this._offsetPrev,h=this._offsetNext,f=this._weightPrev,d=this._weightNext,p=(n-e)/(s-e),x=p*p,g=x*p,m=-f*g+2*f*x-f*p,b=(1+f)*g+(-1.5-2*f)*x+(-.5+f)*p+1,v=(-1-d)*g+(1.5+d)*x+.5*p,y=d*g-d*x;for(let R=0;R!==a;++R)r[R]=m*o[u+R]+b*o[l+R]+v*o[c+R]+y*o[h+R];return r}},Nl=class extends ar{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=t*a,l=c-a,u=(n-e)/(s-e),h=1-u;for(let f=0;f!==a;++f)r[f]=o[l+f]*h+o[c+f]*u;return r}},Fl=class extends ar{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t){return this.copySampleValue_(t-1)}},ni=class{constructor(t,e,n,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=Co(e,this.TimeBufferType),this.values=Co(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:Co(t.times,Array),values:Co(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(n.interpolation=s)}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new Fl(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new Nl(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Dl(this.times,this.values,this.getValueSize(),t)}setInterpolation(t){let e;switch(t){case No:e=this.InterpolantFactoryMethodDiscrete;break;case ll:e=this.InterpolantFactoryMethodLinear;break;case Wa:e=this.InterpolantFactoryMethodSmooth;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return No;case this.InterpolantFactoryMethodLinear:return ll;case this.InterpolantFactoryMethodSmooth:return Wa}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]*=t}return this}trim(t,e){let n=this.times,s=n.length,r=0,o=s-1;for(;r!==s&&n[r]<t;)++r;for(;o!==-1&&n[o]>e;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=n.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,s=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),t=!1);let o=null;for(let a=0;a!==r;a++){let c=n[a];if(typeof c=="number"&&isNaN(c)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,a,c),t=!1;break}if(o!==null&&o>c){console.error("THREE.KeyframeTrack: Out of order keys.",this,a,c,o),t=!1;break}o=c}if(s!==void 0&&ov(s))for(let a=0,c=s.length;a!==c;++a){let l=s[a];if(isNaN(l)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,a,l),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===Wa,r=t.length-1,o=1;for(let a=1;a<r;++a){let c=!1,l=t[a],u=t[a+1];if(l!==u&&(a!==1||l!==t[0]))if(s)c=!0;else{let h=a*n,f=h-n,d=h+n;for(let p=0;p!==n;++p){let x=e[h+p];if(x!==e[f+p]||x!==e[d+p]){c=!0;break}}}if(c){if(a!==o){t[o]=t[a];let h=a*n,f=o*n;for(let d=0;d!==n;++d)e[f+d]=e[h+d]}++o}}if(r>0){t[o]=t[r];for(let a=r*n,c=o*n,l=0;l!==n;++l)e[c+l]=e[a+l];++o}return o!==t.length?(this.times=t.slice(0,o),this.values=e.slice(0,o*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,s=new n(this.name,t,e);return s.createInterpolant=this.createInterpolant,s}};ni.prototype.TimeBufferType=Float32Array;ni.prototype.ValueBufferType=Float32Array;ni.prototype.DefaultInterpolation=ll;var ws=class extends ni{constructor(t,e,n){super(t,e,n)}};ws.prototype.ValueTypeName="bool";ws.prototype.ValueBufferType=Array;ws.prototype.DefaultInterpolation=No;ws.prototype.InterpolantFactoryMethodLinear=void 0;ws.prototype.InterpolantFactoryMethodSmooth=void 0;var Ol=class extends ni{};Ol.prototype.ValueTypeName="color";var zl=class extends ni{};zl.prototype.ValueTypeName="number";var Bl=class extends ar{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=(n-e)/(s-e),l=t*a;for(let u=l+a;l!==u;l+=4)gn.slerpFlat(r,0,o,l-a,o,l,c);return r}},ua=class extends ni{InterpolantFactoryMethodLinear(t){return new Bl(this.times,this.values,this.getValueSize(),t)}};ua.prototype.ValueTypeName="quaternion";ua.prototype.InterpolantFactoryMethodSmooth=void 0;var Es=class extends ni{constructor(t,e,n){super(t,e,n)}};Es.prototype.ValueTypeName="string";Es.prototype.ValueBufferType=Array;Es.prototype.DefaultInterpolation=No;Es.prototype.InterpolantFactoryMethodLinear=void 0;Es.prototype.InterpolantFactoryMethodSmooth=void 0;var kl=class extends ni{};kl.prototype.ValueTypeName="vector";var Vl=class{constructor(t,e,n){let s=this,r=!1,o=0,a=0,c,l=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this.itemStart=function(u){a++,r===!1&&s.onStart!==void 0&&s.onStart(u,o,a),r=!0},this.itemEnd=function(u){o++,s.onProgress!==void 0&&s.onProgress(u,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(u){s.onError!==void 0&&s.onError(u)},this.resolveURL=function(u){return c?c(u):u},this.setURLModifier=function(u){return c=u,this},this.addHandler=function(u,h){return l.push(u,h),this},this.removeHandler=function(u){let h=l.indexOf(u);return h!==-1&&l.splice(h,2),this},this.getHandler=function(u){for(let h=0,f=l.length;h<f;h+=2){let d=l[h],p=l[h+1];if(d.global&&(d.lastIndex=0),d.test(u))return p}return null}}},av=new Vl,Hl=class{constructor(t){this.manager=t!==void 0?t:av,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(t,e){let n=this;return new Promise(function(s,r){n.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}};Hl.DEFAULT_MATERIAL_NAME="__DEFAULT";var fa=class extends Sn{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Bt(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}},da=class extends fa{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Sn.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Bt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}},Sc=new ve,tf=new I,ef=new I,Gl=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new st(512,512),this.map=null,this.mapPass=null,this.matrix=new ve,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Fr,this._frameExtents=new st(1,1),this._viewportCount=1,this._viewports=[new Be(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera,n=this.matrix;tf.setFromMatrixPosition(t.matrixWorld),e.position.copy(tf),ef.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(ef),e.updateMatrixWorld(),Sc.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Sc),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Sc)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}};var Wl=class extends Gl{constructor(){super(new Zo(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},pa=class extends fa{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Sn.DEFAULT_UP),this.updateMatrix(),this.target=new Sn,this.shadow=new Wl}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}};var ah="\\[\\]\\.:\\/",cv=new RegExp("["+ah+"]","g"),ch="[^"+ah+"]",lv="[^"+ah.replace("\\.","")+"]",hv=/((?:WC+[\/:])*)/.source.replace("WC",ch),uv=/(WCOD+)?/.source.replace("WCOD",lv),fv=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",ch),dv=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",ch),pv=new RegExp("^"+hv+uv+fv+dv+"$"),mv=["material","materials","bones","map"],Xl=class{constructor(t,e,n){let s=n||Ne.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},Ne=class i{constructor(t,e,n){this.path=e,this.parsedPath=n||i.parseTrackName(e),this.node=i.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new i.Composite(t,e,n):new i(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(cv,"")}static parseTrackName(t){let e=pv.exec(t);if(e===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);mv.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===e||a.uuid===e)return a;let c=n(a.children);if(c)return c}return null},s=n(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)t[e++]=n[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=i.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let l=e.objectIndex;switch(n){case"materials":if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let u=0;u<t.length;u++)if(t[u].name===l){l=u;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(l!==void 0){if(t[l]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[l]}}let o=t[s];if(o===void 0){let l=e.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+l+"."+s+" but it wasn't found.",t);return}let a=this.Versioning.None;this.targetObject=t,t.needsUpdate!==void 0?a=this.Versioning.NeedsUpdate:t.matrixWorldNeedsUpdate!==void 0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Ne.Composite=Xl;Ne.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Ne.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Ne.prototype.GetterByBindingType=[Ne.prototype._getValue_direct,Ne.prototype._getValue_array,Ne.prototype._getValue_arrayElement,Ne.prototype._getValue_toArray];Ne.prototype.SetterByBindingTypeAndVersioning=[[Ne.prototype._setValue_direct,Ne.prototype._setValue_direct_setNeedsUpdate,Ne.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Ne.prototype._setValue_array,Ne.prototype._setValue_array_setNeedsUpdate,Ne.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Ne.prototype._setValue_arrayElement,Ne.prototype._setValue_arrayElement_setNeedsUpdate,Ne.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Ne.prototype._setValue_fromArray,Ne.prototype._setValue_fromArray_setNeedsUpdate,Ne.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Xy=new Float32Array(1);var nf=new ve,ma=class{constructor(t,e,n=0,s=1/0){this.ray=new Go(t,e),this.near=n,this.far=s,this.camera=null,this.layers=new Nr,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,(e.near+e.far)/(e.near-e.far)).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):console.error("THREE.Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return nf.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(nf),this}intersectObject(t,e=!0,n=[]){return ql(t,this,n,e),n.sort(sf),n}intersectObjects(t,e=!0,n=[]){for(let s=0,r=t.length;s<r;s++)ql(t[s],this,n,e);return n.sort(sf),n}};function sf(i,t){return i.distance-t.distance}function ql(i,t,e,n){let s=!0;if(i.layers.test(t.layers)&&i.raycast(t,e)===!1&&(s=!1),s===!0&&n===!0){let r=i.children;for(let o=0,a=r.length;o<a;o++)ql(r[o],t,e,!0)}}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"169"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="169");var{PI:vt,sin:tt,cos:Wt,abs:ge,min:Vt,max:Pt,sqrt:xn,pow:lh,floor:ui,hypot:Ni,atan2:ya,exp:fi,sign:Hr,round:Yy}=Math,Me=vt*2,Zt=(i,t=0,e=1)=>i<t?t:i>e?e:i,Et=(i,t,e)=>i+(t-i)*e,he=i=>(i=Zt(i),i*i*(3-2*i)),ur=(i,t,e,n)=>t+(i-t)*fi(-e*n),fr=(i,t=1.7)=>1+(t+1)*(i-1)**3+t*(i-1)**2;var hh=i=>i<=0?0:i>=1?1:lh(2,-9*i)*tt((i*8-.75)*(Me/3))+1,gt=(i=1,t)=>t===void 0?Math.random()*i:i+Math.random()*(t-i),ns=i=>i[ui(Math.random()*i.length)],Ma=i=>{for(let t=i.length-1;t>0;t--){let e=ui(Math.random()*(t+1));[i[t],i[e]]=[i[e],i[t]]}return i},hr=[];function re(i,t,{delay:e=0,ease:n=r=>r,done:s}={}){let r={dur:i,fn:t,ease:n,done:s,t:-e,dead:!1};return hr.push(r),r}var je=(i,t)=>re(1e-4,()=>{},{delay:i,done:t});function Rf(i){for(let e=0;e<hr.length;e++){let n=hr[e];if(n.dead||(n.t+=i,n.t<0))continue;let s=Vt(1,n.t/n.dur);n.fn(n.ease(s),s),s>=1&&(n.dead=!0,n.done&&n.done())}let t=0;for(let e of hr)e.dead||(hr[t++]=e);hr.length=t}var cn=class{constructor(t=0,e=180,n=12){this.x=t,this.v=0,this.to=t,this.k=e,this.c=n}step(t){let e=t>.012?3:1,n=t/e;for(let s=0;s<e;s++)this.v+=((this.to-this.x)*this.k-this.v*this.c)*n,this.x+=this.v*n;return this.x}};var uh=new ve,Pf=new on,If=new gn,Lf=new I,ba=new I,Uf=new ve,Fe=new I,Gr=new Bt,ln=(i=0,t=0,e=0)=>new I(i,t,e),Ot=class{constructor(){this.parts=[]}add(t,e,n={}){let{p:s=[0,0,0],r=[0,0,0],s:o=1,rough:a=.5,grain:c=0,tint:l}=n;return ba.set(...Array.isArray(o)?o:[o,o,o]),uh.compose(Lf.set(...s),If.setFromEuler(Pf.set(...r)),ba),n.m&&uh.premultiply(n.m),this.parts.push({geo:t,m:uh.clone(),c:new Bt(e),rough:a,grain:c,tint:l}),this}join(t,e={}){let{p:n=[0,0,0],r:s=[0,0,0],s:r=1}=e;ba.set(...Array.isArray(r)?r:[r,r,r]);let o=new ve().compose(Lf.set(...n),If.setFromEuler(Pf.set(...s)),ba);for(let a of t.parts)this.parts.push({...a,m:o.clone().multiply(a.m)});return this}build({ao:t=.22}={}){let e=0,n=0;for(let p of this.parts)e+=p.geo.attributes.position.count,n+=p.geo.index?p.geo.index.count:p.geo.attributes.position.count;let s=new Float32Array(e*3),r=new Float32Array(e*3),o=new Float32Array(e*3),a=new Float32Array(e*2),c=e>65535?new Uint32Array(n):new Uint16Array(n),l=0,u=0,h=1e9,f=-1e9;for(let p of this.parts){let x=p.geo.attributes.position,g=p.geo.attributes.normal;Uf.copy(p.m).invert().transpose();let m=p.m.determinant()<0;for(let y=0;y<x.count;y++){Fe.fromBufferAttribute(x,y).applyMatrix4(p.m);let R=(l+y)*3,C=Fe.x,T=Fe.y,P=Fe.z;s[R]=C,s[R+1]=T,s[R+2]=P,T<h&&(h=T),T>f&&(f=T),Fe.fromBufferAttribute(g,y).transformDirection(Uf),r[R]=Fe.x,r[R+1]=Fe.y,r[R+2]=Fe.z,Gr.copy(p.c),p.tint&&p.tint(Gr,x.getX(y),x.getY(y),x.getZ(y),Fe,C,T,P),o[R]=Gr.r,o[R+1]=Gr.g,o[R+2]=Gr.b,a[(l+y)*2]=p.rough,a[(l+y)*2+1]=p.grain}let b=p.geo.index,v=b?b.count:x.count;for(let y=0;y<v;y+=3){let R=b?b.getX(y):y,C=b?b.getX(y+1):y+1,T=b?b.getX(y+2):y+2;c[u++]=l+R,c[u++]=l+(m?T:C),c[u++]=l+(m?C:T)}l+=x.count}if(t){let p=Pt(.001,f-h);for(let x=0;x<e;x++){let g=Zt((s[x*3+1]-h)/(p*.6)),m=r[x*3+1],b=1-t*(1-he(g))*(.55-.45*m);o[x*3]*=b,o[x*3+1]*=b*(1-t*.12*(1-g)),o[x*3+2]*=b}}let d=new an;return d.setAttribute("position",new Ze(s,3)),d.setAttribute("normal",new Ze(r,3)),d.setAttribute("color",new Ze(o,3)),d.setAttribute("surf",new Ze(a,2)),d.setIndex(new Ze(c,1)),d.computeBoundingSphere(),this.parts.length=0,d}mesh(t={}){let e=new de(this.build(t),t.mat||Xn);return e.castShadow=t.cast!==!1,e.receiveShadow=t.receive!==!1,e}},fh=new Map,Df=(i,t)=>(fh.has(i)||fh.set(i,t()),fh.get(i)),mt=(i=20)=>Df("b"+i,()=>new Di(1,i,Pt(6,dh(i*.7)))),dh=i=>Math.round(i),ph=(i=20)=>Df("d"+i,()=>new Di(1,i,dh(i*.4),0,Me,0,vt/2)),Wn=(i,t,e=10,n=28,s=Me)=>new rr(i,t,e,n,s),Pn=(i,t,e,n=20,s=!1)=>new ts(i,t,e,n,1,s);function Ht(i,t,e,n=.08,s=2){n=Vt(n,i/2,t/2,e/2);let r=s*2+1,o=new ei(1,1,1,r,r,r),a=o.attributes.position,c=o.attributes.normal,l=i/2-n,u=t/2-n,h=e/2-n;for(let f=0;f<a.count;f++){let d=P=>{let W=Math.round((P+.5)*r);return W<=s?[-1,W/s-1]:[1,(W-s-1)/s]},[p,x]=d(a.getX(f)),[g,m]=d(a.getY(f)),[b,v]=d(a.getZ(f));Fe.set(x,m,v);let y=c.getX(f),R=c.getY(f),C=c.getZ(f),T=P=>Math.tan(P*vt/4);Fe.set(y||T(x),R||T(m),C||T(v)).normalize(),a.setXYZ(f,p*l+Fe.x*n,g*u+Fe.y*n,b*h+Fe.z*n),c.setXYZ(f,Fe.x,Fe.y,Fe.z)}return o}function hn(i,t=28,e=!1){let n=Nf(i);return new oa(n,e?dh(t/2):t,e?vt/2:0,e?vt:Me)}function di(i,t=0){let e=Nf(i),n=new Gn,s=0,r=(e[0].y+e[e.length-1].y)/2,o=(a,c)=>[s+c*Pt(0,a.x-t),r+(a.y-r)*(1-t*1.6)];n.moveTo(...o(e[0],1));for(let a of e)n.lineTo(...o(a,1));for(let a=e.length-1;a>=0;a--)n.lineTo(...o(e[a],-1));return new ca(n)}function Nf(i,t=4){return i.smooth===!1?i.map(n=>new st(Pt(0,n[0]),n[1])):new Qi(i.map(n=>ln(n[0],n[1],0)),!1,"centripetal").getPoints((i.length-1)*t).map(n=>new st(Pt(0,n.x),n.y))}function ye(i,t,e=14,n=10){let s=new Qi(i.map(p=>Array.isArray(p)?ln(...p):p),!1,"centripetal"),r=s.computeFrenetFrames(e,!1),o=p=>{let x=p*(t.length-1),g=Vt(t.length-2,Math.floor(x)),m=he(x-g);return t[g]*(1-m)+t[g+1]*m},a=[],c=4;for(let p=0;p<c;p++)a.push([0,-Wt(p/c*vt*.5),tt(p/c*vt*.5)]);for(let p=0;p<=e;p++)a.push([p,0,1]);for(let p=c-1;p>=0;p--)a.push([e,Wt(p/c*vt*.5),tt(p/c*vt*.5)]);let l=[],u=[],h=ln();for(let[p,x,g]of a){s.getPointAt(p/e,h);let m=o(p/e),b=r.tangents[p],v=r.normals[p],y=r.binormals[p];for(let R=0;R<=n;R++){let C=R/n*Me,T=Wt(C)*m*g,P=tt(C)*m*g;l.push(h.x+b.x*x*m+v.x*T+y.x*P,h.y+b.y*x*m+v.y*T+y.y*P,h.z+b.z*x*m+v.z*T+y.z*P)}}let f=n+1;for(let p=0;p<a.length-1;p++)for(let x=0;x<n;x++){let g=p*f+x,m=g+f;u.push(g,g+1,m,m,g+1,m+1)}let d=new an;return d.setAttribute("position",new Ze(new Float32Array(l),3)),d.setIndex(u),d.computeVertexNormals(),gv(d,a.length,f),d}function gv(i,t,e){let n=i.attributes.normal;for(let s=0;s<t;s++){let r=s*e,o=r+e-1;Fe.set(n.getX(r)+n.getX(o),n.getY(r)+n.getY(o),n.getZ(r)+n.getZ(o)).normalize(),n.setXYZ(r,Fe.x,Fe.y,Fe.z),n.setXYZ(o,Fe.x,Fe.y,Fe.z)}}function xe(i,t,e=.06,n=3,s=6){let r=new aa(i,{depth:Pt(.001,t-e*2),bevelEnabled:!0,bevelThickness:e,bevelSize:e,bevelOffset:-e,bevelSegments:n,curveSegments:s});return r.translate(0,0,-(t-e*2)/2),r}function un(i,t=.1){let e=new Gn,n=i.length;for(let s=0;s<n;s++){let r=i[(s+n-1)%n],o=i[s],a=i[(s+1)%n],c=[r[0]-o[0],r[1]-o[1]],l=[a[0]-o[0],a[1]-o[1]],u=xn(c[0]**2+c[1]**2),h=xn(l[0]**2+l[1]**2),f=Vt(t,u/2),d=Vt(t,h/2),p=[o[0]+c[0]/u*f,o[1]+c[1]/u*f],x=[o[0]+l[0]/h*d,o[1]+l[1]/h*d];s?e.lineTo(...p):e.moveTo(...p),e.quadraticCurveTo(o[0],o[1],x[0],x[1])}return e.closePath(),e}function wn(i=1){let t=new Gn;return t.moveTo(0,-.9*i),t.bezierCurveTo(-.35*i,-.6*i,-1*i,-.15*i,-1*i,.35*i),t.bezierCurveTo(-1*i,.95*i,-.25*i,1*i,0,.45*i),t.bezierCurveTo(.25*i,1*i,1*i,.95*i,1*i,.35*i),t.bezierCurveTo(1*i,-.15*i,.35*i,-.6*i,0,-.9*i),t}function Wr(i=1,t=.52,e=5,n=.12){let s=[];for(let r=0;r<e*2;r++){let o=r/(e*2)*Me+vt/2,a=r%2?i*t:i;s.push([Wt(o)*a,tt(o)*a])}return un(s,i*n)}var xv=`
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}`;function Ff(i={},t=""){let e=new ha({vertexColors:!0,roughness:1,metalness:0,...i});return e.onBeforeCompile=n=>{n.uniforms.uGlow=e.userData.uGlow||(e.userData.uGlow={value:0}),n.vertexShader=n.vertexShader.replace("#include <common>",`#include <common>
attribute vec2 surf;varying vec2 vSurf;varying vec3 vObj;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vSurf=surf;vObj=position;`),n.fragmentShader=n.fragmentShader.replace("#include <common>",`#include <common>
varying vec2 vSurf;varying vec3 vObj;uniform float uGlow;float gN=.5;`+xv).replace("#include <color_fragment>",`#include <color_fragment>
        if(vSurf.y>.004){gN=n3(vObj*17.)*.55+n3(vObj*43.)*.45;diffuseColor.rgb*=1.+(gN-.5)*vSurf.y;}`).replace("#include <roughnessmap_fragment>","float roughnessFactor=clamp(vSurf.x+(gN-.5)*vSurf.y*.4,.08,1.);").replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
        if(vSurf.y>.004){vec3 dx=dFdx(vViewPosition),dy=dFdy(vViewPosition);float hx=dFdx(gN),hy=dFdy(gN);
        vec3 r1=cross(dy,normal),r2=cross(normal,dx);float dt=dot(dx,r1);
        normal=normalize(abs(dt)*normal-vSurf.y*.016*sign(dt)*(hx*r1+hy*r2));}`).replace("#include <opaque_fragment>",`{float rim=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.);
        outgoingLight+=diffuseColor.rgb*(rim*.34)+vec3(1.,.93,.86)*rim*.035;
        outgoingLight+=diffuseColor.rgb*uGlow;}${t}
        #include <opaque_fragment>`)},e.customProgramCacheKey=()=>"clay"+t,e}var Xn=Ff(),mh=(i=.22)=>{let t=Ff();return t.userData.uGlow={value:i},t};var _v=i=>new Bt(i),vv=5749063,yv=9067061,Mv=16773583,ii=(i,t)=>{let e=_v(i);return(n,s,r,o,a,c,l,u)=>n.lerp(e,Zt(t(s,r,o,c,l,u)))},pr=(i,t,e,n=1,s=vv)=>i.add(mt(12),s,{p:t,r:e,s:[.26*n,.05*n,.13*n],rough:.55,tint:ii(10148442,(r,o,a)=>1-ge(a)*3)}),gh=[[0,-.42],[.16,-.5],[.36,-.44],[.54,-.18],[.59,.12],[.5,.38],[.3,.49],[.12,.43],[0,.34]],dr=[[0,-.62],[.13,-.58],[.34,-.3],[.5,.06],[.5,.3],[.33,.44],[0,.45]],xh=[[0,-.48],[.22,-.48],[.47,-.27],[.56,0],[.47,.27],[.22,.47],[0,.45]],bv=[[0,-.78],[.1,-.75],[.2,-.45],[.31,.05],[.38,.42],[.3,.57],[0,.58]],Sv=[[0,-.62],[.2,-.6],[.35,-.35],[.37,.05],[.28,.45],[.13,.68],[0,.72]],Of=Object.assign([[0,-.42],[.52,-.42],[.565,-.38],[.57,-.33],[.46,.27],[.42,.34],[.36,.37],[0,.38]],{smooth:!1});function wv(i){let t=new Ot;if(t.add(hn(gh,30,i),15741002,{rough:.27,tint:ii(16761421,(e,n,s)=>he((n-.22)*3.2)*.75+(tt(Math.atan2(e,s)*9)*.5+.5)*.12)}),t.add(ye([[0,.36,0],[.02,.52,0],[.07,.68,0]],[.035,.03,.045],6,7),yv,{rough:.8}),pr(t,[.24,.62,0],[.2,.3,.45],.95),i){t.add(di(gh),15218767,{p:[0,0,0],rough:.4}),t.add(di(gh,.05),16774874,{p:[0,0,.012],rough:.5}),t.add(mt(16),16246436,{p:[0,0,.012],s:[.2,.24,.012],rough:.5});for(let e of[-1,1])t.add(mt(10),7027236,{p:[.1*e,0,.02],r:[0,0,-.35*e],s:[.05,.1,.035],rough:.3})}return t}function Ev(i){let t=new Ot,e=16767035,n=ii(13162574,(s,r)=>he((r-.3)*3)*.7);if(i){t.add(ye([[-.42,.34,0],[-.36,-.06,0],[-.08,-.32,0],[.24,-.34,0]],[.09,.22,.25,.25],14,12),e,{rough:.42,tint:n}),t.add(ye([[.2,-.34,0],[.42,-.27,0],[.56,-.18,0]],[.215,.2,.15],8,12),16774084,{rough:.6});for(let s=0;s<4;s++){let r=s/4*Me+.5;t.add(mt(10),16770688,{p:[.24+.02*s,-.33+Wt(r)*.27,tt(r)*.27],r:[r,0,.3],s:[.16,.05,.12],rough:.5})}return t.add(ye([[-.43,.32,0],[-.47,.5,0]],[.07,.06],4,8),9136687,{rough:.7}),t}for(let s=0;s<3;s++){let r=(s-1)*.29,o=(s-1)*.12,a=ge(s-1)*.05;t.add(ye([[-.36,.5-a,r*.35],[-.44,.1-a,r*.8],[-.16,-.32-a,r],[.3,-.4-a,r+o],[.62,-.12-a,r+o*1.5]],[.08,.2,.235,.2,.06],18,12),e,{rough:.4,tint:n}),t.add(mt(8),7162406,{p:[.655,-.08-a,r+o*1.55],s:.055,rough:.8})}return t.add(ye([[-.36,.42,0],[-.33,.66,0]],[.13,.1],5,9),10123829,{rough:.8}),t}function _h(i){let t=new Ot;t.add(hn(dr,26,i),16198733,{rough:.3,tint:ii(16752800,(n,s)=>he((s-.26)*5)*.5)}),[[-.42,.24,5],[-.22,.4,8],[0,.485,9],[.2,.52,9]].forEach(([n,s,r],o)=>{for(let a=0;a<r;a++){let c=(a+o%2*.5)/r*Me;i&&Wt(c)>-.05||t.add(mt(6),16768878,{p:[tt(c)*s,n,Wt(c)*s],r:[.3,c,0],s:[.028,.044,.02],rough:.4})}});for(let n=0;n<7;n++){let s=n/7*Me;i&&Wt(s)>.3||pr(t,[tt(s)*.23,.46,Wt(s)*.23],[0,s-vt/2,-.22],1.05,5221951)}return t.add(ye([[0,.42,0],[0,.56,0],[.07,.68,0]],[.045,.035,.045],6,7),5221951,{rough:.6}),i&&(t.add(di(dr),15874646,{rough:.4}),t.add(di(dr,.07),16745619,{p:[0,0,.012],rough:.5}),t.add(di(dr,.2),16761542,{p:[0,0,.02],rough:.5}),t.add(di(dr,.32),16774896,{p:[0,.03,.028],rough:.5})),t}function Tv(i){let t=new Ot;if(t.add(hn(xh,28,i),16749092,{rough:.42,grain:.1,tint:ii(16758076,(e,n)=>n*.8)}),t.add(mt(8),8103996,{p:[0,.455,0],s:[.08,.035,.08],rough:.6}),pr(t,[.2,.5,0],[0,.35,.28],.95),i){t.add(di(xh),16751150,{rough:.5}),t.add(di(xh,.045),16773324,{p:[0,0,.01],rough:.6});for(let e=0;e<9;e++){let n=e/9*Me;t.add(xe(un([[.05,0],[.42,-.135],[.47,0],[.42,.135]],.05),.05,.02,2,3),16753978,{p:[0,-.01,.02],r:[0,0,n],s:[.98,.9,1],rough:.25,tint:ii(16765034,s=>1-s*2.6)})}}return t}function Av(i){let t=new Ot,e=9264086;(i?[[.2,.17,3],[-.1,.15,3],[-.36,0,1]]:[[.3,.3,6],[.06,.34,6],[-.2,.22,4],[-.44,.06,2],[.1,0,1]]).forEach(([r,o,a],c)=>{for(let l=0;l<a;l++){let u=(l+c%2*.5)/a*Me+.3;t.add(mt(14),e,{p:[tt(u)*o,r+tt(l*5.1)*.03,Wt(u)*o],s:.2,rough:.24,tint:ii(l%3?11832560:7553984,(h,f)=>.45+f*.45)})}});let s=i?.38:.46;return t.add(ye([[0,s-.14,0],[0,s+.12,0],[.1,s+.26,0]],[.05,.04,.05],6,7),8032062,{rough:.7}),pr(t,[.2,s+.1,.05],[.3,.2,.25],1.05),i||pr(t,[-.2,s+.08,0],[-.2,.5,-.3],.95),t}function Cv(i,t,e=5){for(let n=0;n<e;n++){let s=n/e*Me,r=n?.17:0;i.add(ye([[0,t-.06,0],[tt(s)*r*.8,t+.11,Wt(s)*r*.8],[tt(s)*r*1.8,t+.22+(n?0:.07),Wt(s)*r*1.8]],[.05,.085,.045],8,8),n%2?5749063:7654488,{rough:.6})}}function Rv(i){let t=new Ot,e=i?[[0,-.36],[.27,-.36],[.31,-.32],[.38,.16],[.3,.31],[0,.32]]:bv;i&&(e.smooth=!1);let n=(s,r,o)=>{let a=he((tt(o*17+tt(Math.atan2(r,1))*.6)-.78)*5);s.multiplyScalar(1-a*.14)};return t.add(hn(e,24),16745520,{rough:.45,tint:n}),Cv(t,i?.3:.55),i&&t.add(Pn(.255,.255,.03,24),16757864,{p:[0,-.362,0],rough:.5,tint:ii(16751173,(s,r,o)=>1-(s*s+o*o)*40)}),t}function Pv(i){let t=new Ot,e=4170570;t.add(ye([[0,-.5,0],[0,-.2,0],[0,.08,0]],[.18,.17,.26],8,12),10934647,{rough:.6});let n=i?[[0,.24,0,.27],[-.24,.1,0,.21],[.24,.1,.02,.21],[0,.12,.2,.2]]:[[0,.36,0,.32],[-.34,.16,.05,.27],[.34,.16,.05,.27],[0,.14,.32,.27],[0,.14,-.3,.26],[.22,.3,.2,.22],[-.22,.3,.2,.22]];for(let[s,r,o,a]of n){t.add(mt(14),e,{p:[s,r,o],s:a,rough:.85,grain:.7});for(let c=0;c<9;c++){let l=1-(c+.4)/9*1.25,u=c*2.4,h=xn(Math.max(0,1-l*l));t.add(mt(8),c%2?4829269:3707203,{p:[s+tt(u)*h*a*.84,r+l*a*.84,o+Wt(u)*h*a*.84],s:a*.42,rough:.9,grain:.8})}}return i&&t.add(Pn(.165,.165,.03,18),14874045,{p:[0,-.5,0],rough:.6}),t}function Iv(i){let t=new Ot,e=i?.2:.72,n=s=>s<-.35?.33:.36-Math.max(0,s)**1.6*.42;i?t.add(Pn(.33,.33,.6,20),16764730,{p:[0,-.12,0]}):t.add(hn(Sv,20),16103724,{rough:.5});for(let s=0,r=-.36;r<e-.06;s++,r+=.125){let o=n(r),a=12;if(o<.1)break;for(let c=0;c<a;c++){let l=c/a*Me;t.add(mt(8),(c*7+s*5)%6?16766528:16771210,{p:[tt(l)*o,r,Wt(l)*o],r:[0,l,0],s:[.1*(o/.36),.074,.062],rough:.28})}}i&&t.add(Pn(.26,.26,.04,20),Mv,{p:[0,.185,0],tint:ii(15784080,(s,r,o)=>1-(s*s+o*o)*30)});for(let s=0;s<4;s++){let r=s/4*Me+.6;t.add(ye([[0,-.62,0],[tt(r)*.33,-.42,Wt(r)*.33],[tt(r)*.46,-.05,Wt(r)*.46],[tt(r)*.6,.22,Wt(r)*.6]],[.14,.17,.12,.025],12,8),s%2?8177754:9688427,{rough:.6})}return t}var zf=(i=1)=>un([[-.46*i,-.5*i],[.46*i,-.5*i],[.46*i,.1*i],[.6*i,.22*i],[.52*i,.5*i],[.18*i,.56*i],[-.18*i,.56*i],[-.52*i,.5*i],[-.6*i,.22*i],[-.46*i,.1*i]],.14*i);function Lv(i){let t=new Ot,e=i?.3:.92;t.add(xe(zf(),e,.08,4,4),14256701,{rough:.68,grain:.3,tint:ii(15775589,(n,s)=>.5-s)});for(let n of i?[1,-1]:[1])t.add(xe(zf(.87),.05,.02,2,4),16773325,{p:[0,0,n*(e/2)],rough:.85,grain:.3});if(i)t.add(xe(wn(.27),.07,.03,3,8),16735610,{p:[0,-.03,e/2+.03],rough:.2});else for(let n of[-.18,.14])t.add(ye([[-.42,.51,n],[0,.575,n],[.42,.51,n]],[.03,.05,.03],8,8),16173445,{rough:.7});return t}function Uv(i){let t=new Ot,e=i?.72:1,n=.86*e,s=.7*e;t.add(Ht(s,n,s,.05*e,2),16775922,{p:[0,-.2*e,0],rough:.42}),t.add(Ht(s*1.012,n*.32,s*1.012,.05*e,2),6732021,{p:[0,-.2*e-n*.33,0],rough:.4});let r=xe(un([[-s/2,0],[s/2,0],[.05*e,.3*e],[-.05*e,.3*e]],.025*e),s*.97,.03*e,2,2);t.add(r,6732021,{p:[0,n/2-.22*e,0],r:[0,vt/2,0],rough:.42}),t.add(Ht(s*.96,.15*e,.075*e,.03*e,2),16775922,{p:[0,n/2+.13*e,0],rough:.4});let o=s/2+.005;return t.add(mt(14),4165599,{p:[0,0,o],s:[.16*e,.16*e,.025],rough:.3}),t.add(xe(un([[-.13*e,0],[.13*e,0],[0,.29*e]],.04*e),.045,.018,2,3),4165599,{p:[0,.035*e,o],rough:.3}),t.add(mt(8),16777215,{p:[-.055*e,.03*e,o+.02],s:[.035*e,.05*e,.015],rough:.2}),t}function Dv(i){let t=new Ot,e=i?.74:1,n=un([[-.62*e,-.36*e],[.62*e,-.36*e],[.62*e,.42*e]],.09*e);t.add(xe(n,.8*e,.05,3,4),16763709,{rough:.45,tint:ii(16769146,(r,o,a)=>ge(a)>.36*e?.55:0)});let s=[[.34,-.1,.15],[.05,-.18,.1],[.44,.17,.08],[-.22,-.23,.07]];for(let r of[1,-1])for(let[o,a,c]of s)t.add(mt(12),15245087,{p:[o*e,a*e,r*.4*e],s:[c*e,c*e,.012],rough:.7});return t}function kf(i){let t=new Ot,e=i?vt:Me,n=i?16:30,s=i?[0,0,-vt/2]:[0,0,0],r=i?[-.17,0,0]:[0,0,0];t.add(Wn(.39,.225,12,n,e),14918490,{p:r,r:s,rough:.7,grain:.25}),t.add(Wn(.39,.232,12,n,e),16746164,{p:[r[0],0,.035],r:s,s:[1,1,.98],rough:.2});let o=[16777215,16769098,7328767,10216282,12159999];for(let a=0;a<(i?11:22);a++){let c=i?-vt/2+(a+.5)/11*vt:a/22*Me,l=.39+tt(a*4.3)*.12;t.add(ye([[-.045,0,0],[.045,0,0]],[.02,.02],2,6),o[a%5],{p:[r[0]+Wt(c)*l,tt(c)*l,.035+xn(Math.max(0,.23**2-(l-.39)**2))+.004],r:[0,0,a*1.7],rough:.3})}if(i)for(let a of[1,-1])t.add(mt(14),16769958,{p:[r[0]-.005,a*.39,0],s:[.02,.2,.2],rough:.8}),t.add(mt(12),16740238,{p:[r[0]-.015,a*.39,0],s:[.02,.09,.09],rough:.3});return t}function Nv(i){let t=new Ot;t.add(hn(Of,30,i),16767354,{rough:.3,tint:(n,s,r)=>{r>.2+tt(Math.atan2(s,1)*7)*.03&&n.set(10112796)}}),t.add(hn(Object.assign([[0,.375],[.4,.37],[.415,.385],[0,.4]],{smooth:!1}),30,i),9061146,{rough:.15}),i&&t.add(di(Of),16770720,{rough:.4,tint:(n,s,r)=>{r>.24&&n.set(10112796)}});let e=i?-.16:0;for(let n=0;n<6;n++){let s=n/6*Me;i&&Wt(s)>.2||t.add(mt(10),16775920,{p:[tt(s)*.12,.44,e+Wt(s)*.12],s:.105,rough:.6})}return t.add(mt(16),15738699,{p:[0,.57,e],s:.135,rough:.15}),t.add(ye([[0,.67,e],[.05,.8,e],[.14,.88,e]],[.016,.016,.022],6,6),6268988,{rough:.6}),t}function Fv(i){let t=new Ot,e=i?.3:.52,n=1.05,s=a=>un([[-n*.52,0],[a-n*.52,-Math.tan(e)*a],[a-n*.52+.05,0],[a-n*.52,Math.tan(e)*a]],.07),r=a=>a.rotateX(-vt/2),o=[[16769952,-.32,.2],[16775920,-.17,.12],[16769952,-.02,.2],[16775920,.15,.16]];for(let[a,c,l]of o)t.add(r(xe(s(a===16775920?n+.02:n),l,.035,2,4)),a,{p:[0,c,0],rough:a===16775920?.45:.8,grain:a===16775920?0:.35});for(let a of i?[0]:[-1,1])t.add(mt(10),16736124,{p:[.02,-.17,a*.27],s:[.1,.055,.06],rough:.3});for(let a=0;a<6;a++){let c=a/6*Me;t.add(mt(10),16777215,{p:[.18+tt(c)*.14,.27,Wt(c)*.14],s:.105,rough:.5})}return t.join(_h(!1),{p:[.18,.5,0],r:[vt,0,0],s:.46}),t}function Ov(i){let t=new Ot,e=16776436,n=[[-.64,-.46],[.64,-.46],[0,.66]],s=(r,o,a)=>{for(let c=0;c<r;c++){let l=c*.618%1,u=Et(-.34,.34,c*.3819%1),h=Et(.46,.08,(u+.46)/1.1),f=Et(-h,h,l);i&&Ni(f,u+.06)<.24||t.add(mt(7),16777215,{p:[f,u,a&&c%2?-o:o],r:[0,0,c*1.9],s:[.062,.032,.022],rough:.5})}};return i?(t.add(xe(un(n,.24),.3,.07,4,5),e,{rough:.72,grain:.22}),s(30,.15),t.add(mt(16),16763323,{p:[0,-.06,.13],s:[.22,.21,.035],rough:.7}),t.add(mt(16),15746879,{p:[0,-.06,.14],s:[.165,.155,.07],rough:.28}),t.add(Ht(.52,.12,.35,.03,2),2966582,{p:[0,-.43,0],rough:.6,grain:.35}),t):(t.add(xe(un(n,.24),.56,.16,4,5),e,{rough:.72,grain:.22}),s(34,.275,!0),t.add(Ht(.5,.36,.6,.03,2),2966582,{p:[0,-.31,0],rough:.6,grain:.35}),t)}var Bf=i=>[[0,0,0,i]],_n={apple:{kin:"bunny",col:15741002,mk:wv,sph:Bf(.52),bot:.48},banana:{kin:"bunny",col:16767035,mk:Ev,sph:[[-.28,.12,0,.36],[.06,-.2,0,.4],[.38,-.18,0,.32]],bot:.64},berry:{kin:"bunny",col:16198733,mk:_h,sph:[[0,.1,0,.45],[0,-.28,0,.3]],bot:.6},orange:{kin:"bunny",col:16749092,mk:Tv,sph:Bf(.52),bot:.47},grapes:{kin:"bunny",col:9264086,mk:Av,sph:[[0,.16,0,.45],[0,-.3,0,.32]],bot:.62},carrot:{kin:"frog",col:16745520,mk:Rv,sph:[[0,.3,0,.36],[0,-.1,0,.3],[0,-.52,0,.2]],bot:.77,lean:.25},broccoli:{kin:"frog",col:4170570,mk:Pv,sph:[[0,.22,0,.5],[0,-.32,0,.2]],bot:.62},corn:{kin:"frog",col:16766528,mk:Iv,sph:[[0,.3,0,.34],[0,-.24,0,.42]],bot:.68},bread:{kin:"mouse",col:15310930,mk:Lv,sph:[[-.22,0,.12,.42],[.22,0,-.12,.42]],bot:.5,turn:-.35},cheese:{kin:"mouse",col:16763709,mk:Dv,sph:[[.28,-.04,0,.38],[-.24,-.18,0,.24]],bot:.36,turn:-.4},milk:{kin:"penguin",col:6732021,mk:Uv,sph:[[0,-.28,0,.42],[0,.18,0,.36]],bot:.63,turn:-.4},onigiri:{kin:"penguin",col:16776436,mk:Ov,sph:[[-.26,-.16,0,.35],[.26,-.16,0,.35],[0,.22,0,.34]],bot:.46,turn:-.2},donut:{kin:"bear",col:16746164,mk:kf,sph:[[-.27,0,0,.32],[.27,0,0,.32],[0,.27,0,.32],[0,-.27,0,.32]],bot:.61,tilt:-.2},pudding:{kin:"bear",col:16767354,mk:Nv,sph:[[0,-.1,0,.47],[0,.4,0,.24]],bot:.42},cake:{kin:"bear",col:16775920,mk:Fv,sph:[[.18,-.02,0,.44],[-.26,-.08,0,.28]],bot:.42,turn:-.9}},Xr=Object.keys(_n);Xr.forEach((i,t)=>{_n[i].name=i,_n[i].note=t});var Ts=new Map;function Fn(i,t){let e=i+(t?"/":"");return Ts.has(e)||Ts.set(e,_n[i].mk(!!t).build({ao:.18})),Ts.get(e)}var zv=[[0,-.98],[.4,-.94],[.82,-.6],[1,0],[.82,.6],[.4,.93],[0,.95]],Sa={melon:{note:0,col:4173397,mini:"berry"},cake:{note:4,col:16775920,mini:"cake"},donut:{note:7,col:16746164,mini:"donut"}};function wa(i){let t="BIG"+i;if(Ts.has(t))return Ts.get(t);let e=new Ot;return i==="melon"?(e.add(hn(zv,48),5751397,{rough:.28,tint:(n,s,r,o)=>{let a=Math.atan2(s,o)+tt(r*9+tt(r*23)*.6)*.09;tt(a*9)>.25&&n.set(2062909)}}),e.add(ye([[0,.9,0],[.04,1.12,0],[.2,1.2,0],[.26,1.08,0]],[.07,.05,.045,.03],12,8),8103996,{rough:.6}),pr(e,[-.26,1,.05],[.2,.2,-.1],1.6)):i==="cake"?([[-.62,.98,.62],[-.08,.74,.5],[.38,.5,.44]].forEach(([s,r,o],a)=>{let c=Object.assign([[0,-o/2],[r,-o/2],[r+.02,-o/2+.04],[r+.02,o/2-.08],[r-.06,o/2],[0,o/2]],{smooth:!1});e.add(hn(c,40),[16757709,16775920,16765152][a],{p:[0,s,0],rough:.42});let l=18-a*4;for(let u=0;u<l;u++){let h=u/l*Me;e.add(mt(10),16777215,{p:[tt(h)*r,s+o/2-.02,Wt(h)*r],s:.085,rough:.5}),u%3===0&&e.add(hn(dr,12),16198733,{p:[tt(h)*(r-.03),s+o/2+.12,Wt(h)*(r-.03)],r:[vt,0,0],s:.2,rough:.3}),e.add(mt(8),16773622,{p:[tt(h)*(r+.02),s-o/2+.05,Wt(h)*(r+.02)],s:.065,rough:.5})}}),e.join(_h(!1),{p:[0,.84,0],r:[vt,0,0],s:.5})):e.join(kf(!1),{s:1.55}),Ts.set(t,e.build({ao:.25})),Ts.get(t)}var si=16744366,mi=5814519,qr=3810352,Yr={bunny:{c:16762072,b:16774386,in:16748468,foot:16766692},bear:{c:14260830,b:16770754,in:12088384,foot:15250044},mouse:{c:12170984,b:16183551,in:16756678,foot:16761810},frog:{c:8835947,b:15793103,in:8835947,foot:7324247},penguin:{c:5083100,b:16777215,in:16757053,foot:16757053},sheep:{c:16769999,b:16775920,in:16759220,foot:16764344},puppy:{c:16773334,b:16777215,in:13205832,foot:16774886}},vh=new Map,Fi=(i,t)=>(vh.has(i)||vh.set(i,t()),vh.get(i)),Ie={rough:.92,grain:.32};function Bv(i){let t=Yr[i],e=new Ot;if(i==="puppy")return e.add(mt(22),t.c,{p:[0,.42,-.14],s:[.34,.31,.47],...Ie}),e.add(mt(16),t.in,{p:[.06,.55,-.26],s:[.3,.21,.27],...Ie}),e.add(Wn(.23,.045,8,20),si,{p:[0,.62,.17],r:[1,0,0],rough:.35}),e.add(mt(12),16765503,{p:[0,.47,.37],s:.075,rough:.2}),e.build({ao:.2});let n=[[0,.02],[.24,.03],[.37,.16],[.39,.34],[.32,.56],[.2,.74],[0,.78]];e.add(hn(n,24),t.c,{s:[1,1,.86],...Ie}),e.add(mt(20),t.b,{p:[0,.34,.13],s:[.27,.29,.235],...Ie});for(let s of[-1,1])e.add(mt(16),t.foot,{p:[.19*s,.07,.2],s:[.15,.095,.21],...Ie}),(i==="bear"||i==="bunny")&&e.add(xe(wn(.055),.03,.01,2,5),t.in,{p:[.19*s,.075,.4],rough:.6});if(i==="bunny"&&e.add(mt(14),t.b,{p:[0,.22,-.36],s:.15,...Ie}),i==="bear"&&e.add(mt(12),t.c,{p:[0,.2,-.34],s:.1,...Ie}),i==="mouse"&&e.add(ye([[0,.15,-.3],[.25,.1,-.5],[.5,.3,-.45],[.55,.55,-.4]],[.04,.035,.03,.02],14,7),t.foot,{rough:.7}),i==="sheep"){for(let s=0;s<26;s++){let r=1-(s+.5)/26*2,o=s*2.4,a=Math.sqrt(1-r*r),c=Wt(o)*a*.33;c>.2&&ge(r)<.75||e.add(mt(10),t.b,{p:[tt(o)*a*.37,.4+r*.32,c],s:.15,...Ie})}e.add(mt(22),16748468,{p:[0,.31,.155],s:[.3,.3,.24],rough:.7,grain:.1}),e.add(xe(wn(.1),.05,.02,3,8),16777215,{p:[0,.31,.395],rough:.5}),e.add(Wn(.21,.03,8,24),16774391,{p:[0,.62,.05],r:[1.3,0,0],rough:.6})}return e.build({ao:.24})}function kv(i){let t=Yr[i],e=new Ot,n=[-1,1],s=.4,r=i==="frog"?[.55,.42,.45]:i==="puppy"?[.43,.38,.38]:[.52,.45,.45];e.add(mt(30),t.c,{p:[0,s,0],s:r,...Ie});let o=r[2];for(let a of n)e.add(mt(14),16748456,{p:[.33*a*(r[0]/.52),s-.1,o*.79],r:[0,.62*a,0],s:[.085,.055,.03],rough:.8,grain:.15});if(i==="bunny")for(let a of n)e.add(ye([[.17*a,s+.32,0],[.23*a,s+.7,0],[.3*a,s+1.02,.03]],[.1,.15,.1],12,12),t.c,Ie),e.add(ye([[.18*a,s+.42,.1],[.235*a,s+.7,.115],[.29*a,s+.94,.1]],[.035,.075,.035],10,8),t.in,{rough:.8});if(i==="bear")for(let a of n)e.add(mt(16),t.c,{p:[.37*a,s+.34,0],s:[.17,.17,.12],...Ie}),e.add(mt(12),t.b,{p:[.37*a,s+.34,.07],s:[.1,.1,.07],...Ie});if(i==="mouse")for(let a of n)e.add(mt(18),t.c,{p:[.46*a,s+.34,-.02],s:[.27,.27,.08],...Ie}),e.add(mt(16),t.in,{p:[.46*a,s+.34,.035],s:[.19,.19,.05],rough:.8});if(i==="frog")for(let a of n)e.add(mt(18),t.c,{p:[.27*a,s+.34,.06],s:.18,...Ie});if(i==="penguin"){for(let a of n)e.add(mt(18),t.b,{p:[.17*a,s-.02,.17],s:[.27,.3,.3],rough:.85,grain:.15});e.add(mt(12),t.b,{p:[0,s-.16,.2],s:[.3,.2,.25],rough:.85,grain:.15}),e.add(ye([[0,s+.4,0],[.03,s+.52,-.02],[.12,s+.57,-.02]],[.06,.045,.02],6,7),t.c,Ie)}if(i==="sheep"){for(let a=0;a<17;a++){let c=a/17*Me,l=a%2?.4:.36;e.add(mt(12),t.b,{p:[tt(c)*l,s+.3+Wt(c*2)*.03-Pt(0,Wt(c))*-.03,Wt(c)*l*.8-.08],s:.17,...Ie})}for(let a=0;a<6;a++)e.add(mt(12),t.b,{p:[tt(a*1.05)*.17,s+.46,Wt(a*1.05)*.16-.06],s:.18,...Ie});for(let a of n)e.add(mt(14),t.c,{p:[.55*a,s+.08,-.02],r:[0,0,-.45*a],s:[.19,.09,.07],...Ie});for(let a of n)e.add(xe(un([[0,0],[.2*a,.13],[.2*a,-.13]],.05),.09,.04,3,4),16736147,{p:[.3,s+.5,.2],rough:.4});e.add(mt(10),16765503,{p:[.3,s+.5,.25],s:.055,rough:.25})}if(i==="puppy"){for(let a of n)e.add(ye([[.25*a,s+.27,0],[.42*a,s+.22,0],[.49*a,s-.04,.03],[.46*a,s-.2,.05]],[.08,.12,.13,.08],12,10),t.in,Ie);e.add(mt(14),t.in,{p:[.17,s+.09,.2],s:[.17,.19,.17],...Ie})}if(i==="penguin")e.add(mt(14),t.in,{p:[0,s-.06,.47],s:[.12,.05,.1],rough:.35});else if(i==="frog")e.add(ye([[-.24,s-.06,.4],[-.1,s-.14,.43],[.1,s-.14,.43],[.24,s-.06,.4]],[.017,.02,.02,.017],12,6),qr,{rough:.4});else{let a=i==="puppy"?.36:.41,c=s-.1;e.add(mt(16),t.b,{p:[0,c,a-.04],s:[.17,.12,.11],...Ie}),e.add(mt(12),i==="bunny"||i==="mouse"?16740247:qr,{p:[0,c+.065,a+.055],s:[.05,.036,.034],rough:.2});for(let l of n)e.add(ye([[0,c+.02,a+.068],[.025*l,c-.03,a+.068],[.075*l,c-.025,a+.058]],[.011,.012,.01],6,5),qr,{rough:.4})}return e.build({ao:.12})}var Hf={bunny:[.2,.44,.4],bear:[.2,.43,.41],mouse:[.19,.42,.41],frog:[.27,.77,.21],penguin:[.16,.45,.45],sheep:[.19,.42,.41],puppy:[.17,.44,.34]};function Vf(i,t){let[e,,n]=Hf[i],s=new Ot;for(let r of[-1,1])t?s.add(ye([[e*r-.06,-.02,n],[e*r,.04,n+.018],[e*r+.06,-.02,n]],[.013,.017,.013],8,6),qr,{rough:.4}):(s.add(mt(16),qr,{p:[e*r,0,n],r:[0,.35*r,0],s:[.062,.08,.035],rough:.08}),s.add(mt(8),16777215,{p:[e*r-.02,.032,n+.028],s:[.021,.025,.014],rough:.3}),s.add(mt(6),16777215,{p:[e*r+.02,-.028,n+.03],s:.0095,rough:.3}));return s.build({ao:0})}function Vv(i){let t=Yr[i],e=new Ot;return i==="penguin"?e.add(mt(14),t.c,{p:[.05,-.18,0],r:[0,0,.2],s:[.07,.22,.11],...Ie}):e.add(ye([[0,0,0],[.09,-.14,.03],[.12,-.28,.07]],[.085,.09,.1],8,10),i==="sheep"?t.b:t.c,Ie),i==="sheep"&&e.add(mt(12),t.c,{p:[.125,-.31,.08],s:.095,...Ie}),e.build({ao:.1})}function Hv(i){let t=Yr[i],e=new Ot;return e.add(ye([[0,0,0],[0,-.16,0],[0,-.24,.02]],[.1,.09,.1],6,9),t.c,Ie),e.add(mt(10),t.foot,{p:[0,-.26,.04],s:[.105,.065,.13],...Ie}),e.build({ao:.1})}var pi=(i,t=!0)=>{let e=new de(i,Xn);return e.castShadow=t,e.receiveShadow=!0,e},is=class{constructor(t,e=1){this.kind=t,this.root=new Ye,this.in=new Ye,this.root.add(this.in),this.scale=e,this.root.scale.setScalar(e);let n=t==="puppy";if(this.body=pi(Fi("b"+t,()=>Bv(t))),this.in.add(this.body),this.head=new Ye,this.head.position.set(0,n?.52:.66,n?.32:.02),this.in.add(this.head),this.head.add(pi(Fi("h"+t,()=>kv(t)))),this.eyes=pi(Fi("e"+t,()=>Vf(t)),!1),this.smile=pi(Fi("s"+t,()=>Vf(t,!0)),!1),this.eyes.position.y=this.smile.position.y=Hf[t][1],this.smile.visible=!1,this.head.add(this.eyes,this.smile),this.arms=[],n){for(let[s,r]of[[-.18,.18],[.18,.18],[-.18,-.42],[.18,-.42]]){let o=pi(Fi("leg",()=>Hv(t)));o.position.set(s,.32,r),this.in.add(o),this.arms.push(o)}this.tail=pi(Fi("tail",()=>new Ot().add(ye([[0,0,0],[0,.16,-.1],[0,.32,-.06]],[.07,.075,.05],8,9),Yr.puppy.in,Ie).build())),this.tail.position.set(0,.52,-.55),this.in.add(this.tail)}else for(let s of[-1,1]){let r=new Ye,o=pi(Fi("a"+t,()=>Vv(t)));o.scale.x=s,r.position.set(.25*s,.6,.06),r.add(o),r.side=s,this.in.add(r),this.arms.push(r)}this.t=gt(10),this.blink=gt(1,4),this.joy=0,this.squash=new cn(0,260,11),this.look=0,this.nod=new cn(0,220,12),this.wave=0,this.walk=0,this.wag=.3,this.up=0,this.upNow=0}dress(t,e,n){if(t){let s=pi(Fn(t,!1)),r=_n[t],o=.62,a=this.kind==="frog"?.78:this.kind==="bunny"?.76:.8;s.scale.setScalar(o),s.position.set(0,a+r.bot*o-.03,this.kind==="bunny"?.1:.02),s.rotation.set(-.08,r.turn?r.turn*.6:0,.1),this.hat=s,this.head.add(s)}if(e){let s=pi(Fn(e,!0));s.scale.setScalar(.42),s.position.set(.14,-.38,.2),s.rotation.set(.2,0,.1),this.arms[1].add(s)}if(n){let s=pi(Fi("gem",()=>{let r=new Ot;for(let o=0;o<15;o++){let a=o/15*Me;r.add(mt(8),o%2?16767050:16774064,{p:[tt(a)*.265,-Math.max(0,Wt(a))*.05,Wt(a)*.235],s:.05,rough:.12})}return r.add(xe(wn(.1),.07,.03,3,6),16727933,{p:[0,-.11,.28],rough:.08}),r.build({ao:0})}));s.position.set(0,.67,.02),this.in.add(s)}return this}hop(t=1){this.squash.v-=6*t}cheer(t=1.2){this.joy=Pt(this.joy,t)}update(t){this.t+=t;let e=this.t,n=this.kind==="puppy";this.blink-=t,this.blink<-.12&&(this.blink=gt(1.6,5)),this.joy=Pt(0,this.joy-t);let s=this.joy>0;this.smile.visible=s,this.eyes.visible=!s,this.eyes.scale.y=this.blink<0?.12:1;let r=this.squash.step(t),o=tt(e*2.2)*.012;if(this.in.scale.set(1-r*.5-o*.4,1+r+o,1-r*.5),this.nod.step(t),this.head.rotation.x=this.nod.x+tt(e*1.3)*.02+(s?-.1:0),this.head.rotation.z=tt(e*.9)*.05+(s?tt(e*11)*.07:0),this.head.rotation.y+=(this.look-this.head.rotation.y)*Vt(1,t*7),n){this.tail.rotation.z=tt(e*(s?26:9))*(s?.7:this.wag);let a=this.walk;this.arms.forEach((c,l)=>c.rotation.x=tt(e*17+(l===0||l===3?0:vt))*.75*a),this.in.position.y=ge(tt(e*17))*.05*a}else{this.upNow+=(Pt(this.up,s?1:0)-this.upNow)*Vt(1,t*10);for(let a of this.arms){let c=a.side,l=c*(.12+tt(e*1.7+c)*.05)+c*this.upNow*(1.95+tt(e*12+c)*.22);this.wave>0&&c>0&&(l=2.3+tt(e*10)*.4),a.rotation.z=l,a.position.z=.06+this.upNow*.14,a.position.x=c*(.25+this.upNow*.1),a.rotation.x=-.25-this.upNow*.25-this.walk*tt(e*13)*.8*c}this.wave=Pt(0,this.wave-t),this.in.rotation.z=this.walk*tt(e*13)*.1,this.in.position.y=this.walk*ge(tt(e*13))*.09}}};function mr(i,t=1){let e=new de(Fi("mit"+i+t,()=>{let n=new Ot,s={rough:.85,grain:.25};return n.add(mt(20),i,{p:[0,.2,0],s:[.36,.42,.2],...s}),n.add(ye([[-.2*t,.02,.02],[-.42*t,.18,.05],[-.46*t,.32,.06]],[.13,.135,.12],8,10),i,s),n.add(Wn(.225,.095,10,22),16777215,{p:[0,-.23,0],r:[vt/2,0,0],s:[1.12,.8,1],rough:.95,grain:.5}),n.add(xe(wn(.14),.05,.02,3,7),16777215,{p:[.02*t,.22,.19],rough:.5}),n.build({ao:.12})}),Xn);return e.castShadow=!0,e}function Gf(i){let t=new sr,e=new de(new Di(20,24,16),new Vn({side:mn,vertexShader:"varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:`varying vec3 v;void main(){vec3 a=vec3(.62,.36,.33),b=vec3(.98,.86,.78),c=vec3(1.,.97,.95);
      gl_FragColor=vec4(v.y<0.?mix(b*.72,a*.7,-v.y):mix(b*.8,c*.95,v.y),1.);}`}));t.add(e);let n=(o,a,c,l,u,h,f)=>{let d=new de(new ei(l,u,.2),new ti({color:new Bt(h).multiplyScalar(f)}));d.position.set(o,a,c),d.lookAt(0,0,0),t.add(d)};n(-9,8,7,7,6,16773852,7),n(10,6,6,4,7,14676223,3.2),n(0,12,1,9,5,16777215,3),n(2,3,13,9,2,16770798,1.2);let s=new ir(i),r=s.fromScene(t,.03).texture;return s.dispose(),r}var Wf={\u3075:{w:100,c:[[0,51,-8],[1,38,4],[2,41,5,44,6],[2,47,8,50,10],[2,53,13,54,16],[2,56,18,56,22],[2,56,27,54,29],[2,51,32,47,34],[2,42,35,37,35],[2,35,35,33,35],[2,31,34,29,34],[1,26,49],[2,33,51,37,54],[2,42,56,44,59],[2,47,61,47,63],[2,47,66,44,67],[2,41,68,37,68],[2,33,68,29,67],[2,25,67,21,65],[1,17,80],[2,22,82,27,82],[2,32,83,37,83],[2,44,83,49,82],[2,53,80,56,78],[2,59,76,61,73],[2,63,70,63,68],[2,64,66,64,64],[2,64,60,62,57],[2,60,54,58,51],[2,55,49,53,47],[2,63,45,68,38],[2,73,31,73,22],[2,73,14,69,9],[2,66,3,61,-1],[2,56,-5,51,-8],[0,83,2],[2,82,7,81,13],[2,79,20,77,26],[2,75,33,73,38],[1,86,44],[2,88,40,90,35],[2,92,30,94,25],[2,96,20,97,15],[2,98,10,99,6],[0,19,-5],[1,3,-1],[2,3,3,4,8],[2,5,14,7,19],[2,8,25,9,29],[2,10,33,11,35],[1,26,30],[2,24,25,22,19],[2,21,13,20,6],[2,19,0,19,-5]]},\u305F:{w:100,c:[[0,24,-4],[1,7,-1],[2,8,4,9,10],[2,11,16,12,23],[2,14,31,16,38],[2,18,46,20,53],[2,13,51,9,50],[1,6,64],[2,9,66,14,67],[2,19,68,25,70],[2,26,74,28,78],[2,29,82,30,84],[1,46,81],[2,45,78,43,73],[2,47,73,51,74],[2,55,74,57,74],[2,58,74,58,74],[2,59,74,59,74],[1,61,59],[1,60,59],[2,56,59,50,58],[2,44,58,38,56],[2,35,49,33,41],[2,31,33,29,25],[2,27,17,26,9],[2,24,2,24,-4],[0,54,34],[1,48,49],[2,51,51,55,53],[2,60,54,66,56],[2,71,57,76,58],[2,82,58,85,58],[2,86,58,87,58],[2,88,58,88,58],[1,90,43],[2,89,43,89,43],[2,88,43,87,43],[2,83,43,78,42],[2,74,41,69,40],[2,65,39,61,37],[2,56,36,54,34],[0,90,-4],[2,89,-4,88,-4],[2,87,-4,86,-4],[2,80,-4,74,-3],[2,68,-2,62,-1],[2,56,1,52,3],[2,47,6,44,8],[1,53,21],[2,56,19,62,16],[2,68,14,75,13],[2,82,12,88,12],[2,89,12,90,12],[2,91,12,92,12]]},\u308A:{w:100,c:[[0,54,-8],[1,40,3],[2,51,9,57,17],[2,64,25,66,34],[2,69,43,69,53],[2,69,59,68,65],[2,67,71,66,77],[1,81,82],[2,86,65,86,51],[2,86,31,77,16],[2,69,2,54,-8],[0,31,23],[2,27,23,24,25],[2,21,27,19,31],[2,17,35,16,40],[2,15,45,15,50],[2,15,52,15,58],[2,16,63,17,69],[2,18,75,19,80],[1,34,77],[2,32,71,31,63],[2,30,56,30,50],[2,30,44,31,42],[2,32,41,33,41],[2,34,41,36,43],[2,38,45,40,47],[1,46,31],[2,43,28,39,25],[2,35,23,31,23]]},\u3067:{w:100,c:[[0,76,-6],[2,64,-5,55,-2],[2,46,1,40,6],[2,35,10,32,16],[2,30,21,30,27],[2,30,33,32,39],[2,35,46,40,52],[2,46,59,56,64],[2,49,63,37,61],[2,25,59,7,54],[1,5,70],[2,11,71,20,73],[2,28,74,38,76],[2,47,77,57,78],[2,67,78,76,78],[2,83,78,89,78],[1,90,64],[2,86,64,80,62],[2,74,60,68,56],[2,62,53,57,48],[2,52,43,49,38],[2,46,33,46,27],[2,46,23,48,20],[2,51,17,55,15],[2,58,13,63,12],[2,68,11,73,11],[2,78,10,82,10],[0,90,44],[2,88,45,86,46],[2,84,48,82,49],[2,80,51,78,52],[1,83,58],[2,85,57,88,55],[2,91,53,93,52],[0,78,39],[2,77,40,75,42],[2,73,43,71,46],[2,69,48,68,49],[1,74,54],[2,75,52,78,49],[2,80,47,83,46]]},\u304A:{w:100,c:[[0,13,54],[1,10,67],[2,14,69,21,70],[2,27,71,34,72],[2,34,74,33,77],[2,33,80,32,82],[1,47,84],[2,47,82,48,79],[2,48,76,49,73],[2,55,73,60,73],[2,64,73,66,73],[2,69,73,71,72],[1,71,64],[1,81,73],[2,86,69,91,63],[2,96,56,100,49],[1,88,41],[2,84,47,79,53],[2,75,58,71,63],[1,70,58],[2,68,59,65,59],[2,62,59,58,59],[2,55,59,51,59],[2,51,55,51,51],[2,61,51,69,48],[2,76,45,81,40],[2,85,36,88,30],[2,90,25,90,20],[2,90,15,88,10],[2,86,5,82,0],[2,78,-5,72,-8],[1,60,2],[2,63,4,66,6],[2,70,9,72,13],[2,74,16,74,21],[2,74,25,71,29],[2,68,32,63,34],[2,58,36,52,37],[2,52,31,51,25],[2,50,19,49,14],[2,47,9,45,5],[2,42,1,37,-2],[2,32,-4,26,-4],[2,20,-4,16,-2],[2,12,0,9,3],[2,7,6,6,9],[2,5,12,5,16],[2,5,22,8,29],[2,12,36,19,41],[2,26,47,36,49],[2,36,53,36,58],[2,30,57,24,56],[2,18,55,13,54],[0,19,16],[2,19,14,21,12],[2,23,10,26,10],[2,29,10,32,12],[2,34,14,35,18],[2,36,21,37,25],[2,37,29,37,33],[2,37,34,37,34],[2,32,32,28,30],[2,24,27,22,23],[2,19,20,19,16]]},\u304B:{w:100,c:[[0,25,3],[1,9,6],[2,11,16,14,26],[2,17,36,20,46],[2,16,45,12,44],[2,9,42,7,42],[1,3,56],[2,4,57,7,58],[2,10,59,15,61],[2,20,62,25,63],[2,28,69,30,75],[2,32,81,34,86],[1,49,82],[2,46,74,42,64],[2,57,64,66,56],[2,75,49,75,35],[2,75,25,70,14],[2,65,4,55,-7],[1,43,4],[2,52,13,55,21],[2,59,29,59,36],[2,59,40,57,43],[2,55,46,53,47],[2,50,48,46,49],[2,43,49,40,49],[2,38,49,37,49],[2,33,38,30,26],[2,27,14,25,3],[0,88,41],[2,78,58,66,70],[1,78,79],[2,83,74,87,70],[2,90,66,94,61],[2,97,56,100,50]]},\u3044:{w:100,c:[[0,42,-2],[2,36,-2,31,1],[2,26,5,22,10],[2,18,16,15,24],[2,12,31,10,40],[2,8,48,7,57],[2,6,66,6,75],[1,22,77],[2,22,65,24,54],[2,26,43,29,34],[2,32,26,35,21],[2,39,16,42,16],[2,46,16,49,20],[2,53,25,55,33],[1,64,16],[2,60,7,55,3],[2,50,-2,42,-2],[0,88,38],[2,86,40,82,43],[2,79,46,75,50],[2,71,53,66,56],[2,62,59,57,62],[1,68,74],[2,72,72,76,69],[2,81,66,85,63],[2,89,59,92,56],[2,96,53,98,51]]},\u3082:{w:100,c:[[0,10,22],[1,9,36],[2,12,36,16,36],[2,20,37,24,38],[1,24,38],[2,24,41,25,45],[2,25,49,25,53],[2,20,52,15,52],[2,10,51,7,51],[1,6,64],[2,10,65,16,66],[2,22,67,28,68],[2,29,72,30,77],[2,32,81,33,85],[1,48,82],[2,46,76,44,69],[2,50,69,55,69],[2,61,69,66,68],[2,70,68,74,68],[1,73,54],[2,71,54,68,54],[2,64,54,61,54],[2,56,54,51,54],[2,46,54,41,54],[2,41,50,40,47],[2,40,43,40,40],[2,48,42,56,43],[2,64,45,69,47],[1,73,33],[2,67,31,59,29],[2,50,27,41,26],[2,43,19,45,16],[2,48,12,51,11],[2,55,10,58,10],[2,67,10,73,16],[2,79,22,83,33],[1,96,25],[2,94,20,91,14],[2,88,9,84,5],[2,80,0,73,-2],[2,67,-5,58,-5],[2,48,-5,41,-1],[2,35,2,31,9],[2,27,15,26,23],[2,22,23,18,22],[2,15,22,12,22]]},\u306E:{w:100,c:[[0,73,-5],[1,58,5],[2,64,8,69,13],[2,74,17,77,23],[2,80,29,80,35],[2,80,45,74,52],[2,69,59,59,61],[2,59,60,59,58],[2,59,47,56,38],[2,54,28,49,20],[2,46,15,42,11],[2,37,7,32,4],[2,27,2,22,2],[2,16,2,12,5],[2,8,9,6,15],[2,4,20,4,28],[2,4,32,5,39],[2,7,45,10,52],[2,14,58,19,64],[2,25,69,33,73],[2,40,76,51,76],[2,64,76,75,71],[2,85,66,90,57],[2,96,47,96,33],[2,96,26,93,19],[2,90,12,85,6],[2,80,0,73,-5],[0,19,27],[2,19,24,20,21],[2,21,18,23,18],[2,24,18,27,19],[2,29,20,32,23],[2,34,25,37,31],[2,41,38,42,45],[2,44,52,44,58],[2,44,60,44,61],[2,38,60,33,56],[2,28,52,25,47],[2,22,42,20,36],[2,19,31,19,27]]}};var le=24,bh=[2.72,4.74],ss=6.76,ae=2.9,wh=[];for(let i of[1,0])for(let t=0;t<5;t++)wh.push({x:(t-2)*2.32,y:bh[i],z:.62,row:i});var Zr=15775356,Gv=14522974,Wv=16774111,Xv=10216655,qv=16752061,qf=new nr(1,1),Yv=(i,t,e,n,s,r,o,a={})=>i.add(qf,o,{p:[t,e,n],s:[s,r,1],rough:.9,...a});function Yf(i){let t=new Ot,e=t,n=(l,u)=>{let h=l.mesh({ao:0,...u});return i.add(h),h};for(let l=-8;l<26;l++)for(let u=0;u<7;u++){let h=l+u&1;e.add(qf,h?16767454:16774374,{p:[l*1.5+.75,0,u*1.5-.7],r:[-vt/2,0,0],s:[1.5,1.5,1],rough:.33})}for(let l=-8;l<=26;l++)e.add(Ht(.035,.012,10.5,.005,1),15975620,{p:[l*1.5,0,3.8],rough:.6});for(let l=0;l<52;l++){let u=-12.5+l,h=u>13;Yv(e,u,5,-1.45,1,11,h?l&1?13037794:14219244:l&1?16768998:16772078)}e.add(Ht(52,1.5,.12,.04,1),16775408,{p:[13,.75,-1.4],rough:.5}),e.add(Ht(52,.14,.2,.05,2),16777215,{p:[13,1.52,-1.36],rough:.4}),n(t,{cast:!1}),e=new Ot;let s=12.3;e.add(Ht(s,2.55,2.3,.1,2),Zr,{p:[0,1.275,-.1],rough:.6}),e.add(Ht(s,.26,2.42,.05,1),Gv,{p:[0,.13,-.06],rough:.6});for(let l=0;l<5;l++){let u=(l-2)*2.32;e.add(Ht(2.1,1.82,.1,.09,3),Wv,{p:[u,1.36,1.07],rough:.55}),e.add(Ht(1.76,1.46,.08,.08,2),[qv,16767370,Xv,11130623,13876479][l],{p:[u,1.36,1.1],rough:.5}),e.add(xe(wn(.3),.14,.06,3,8),16777215,{p:[u,1.38,1.16],rough:.35})}e.add(Ht(s,4.4,.16,.05,1),16771529,{p:[0,4.7,-1.12],rough:.8});for(let l=0;l<25;l++)e.add(Ht(.045,4.1,.05,.02,1),16242344,{p:[-5.9+l*.49,4.7,-1.03],rough:.8});for(let l of[bh[0],bh[1],ss]){e.add(Ht(s+.16,.2,2.5,.08,2),Zr,{p:[0,l-.1,.02],rough:.5});for(let u=0;u<27;u++)e.add(mt(10),16777215,{p:[-6.03+u*.4638,l-.2,1.27],s:[.235,.17,.045],rough:.5});e.add(Ht(s+.2,.12,.1,.05,2),16748466,{p:[0,l-.07,1.28],rough:.35})}for(let l of[-1,1])e.add(Ht(.3,7,2.46,.1,2),Zr,{p:[l*6.2,3.5,0],rough:.55}),e.add(mt(20),16764751,{p:[l*6.2,7.14,1],s:.24,rough:.2});for(let l=0;l<10;l++){let u=Jf(l/2),h=(l%2?1:-1)*(1.72+u*1.02),f=.5+u%2*.15;e.add(mt(20),[16757707,12575743,16770458,13168824,14469375][u],{p:[h,ss+.05,f],s:[.44,.075,.4],rough:.85,grain:.15})}let r=new Ot;Sh(r,0,9.36,2.1,17,.98,[16746155,16775924]);for(let l of[-1,1])yh(e,l*7.7,0,1.2,1.25);Zv(e,-8.2,6.8,.6,16766571),Mh(e,-9.6,4.4),n(r,{cast:!1}),n(e),e=new Ot,r=new Ot,Mh(e,11.6,4.5);for(let l of[9.2,14.2])yh(e,l,0,.6,1.1);let o=le;e.add(Ht(14.6,2.02,2.9,.12,2),16774890,{p:[o,1.01,2.35],rough:.5}),e.add(Ht(14.7,.24,3,.06,1),16752061,{p:[o,.12,2.37],rough:.5});for(let l=0;l<15;l++)e.add(Ht(.52,1.36,.06,.05,2),l&1?16759247:10477808,{p:[o-6.72+l*.96,1.02,3.8],rough:.5}),e.add(mt(14),16777215,{p:[o-6.72+l*.96,1.72,3.82],s:[.5,.2,.05],rough:.5});for(let l of[.98,3.74])e.add(Ht(14.7,.26,.2,.09,2),16744358,{p:[o,2.1,l],rough:.3});e.add(Ht(14.6,.08,2.6,.03,1),5005190,{p:[o,2.03,2.36],rough:.65}),Sh(r,o,9.36,2.1,17,.98,[7327978,16775924]),e.add(Pn(.72,.66,.2,28),16752061,{p:[o-2.9,.72,5],rough:.4});for(let l of[.8,2.4,3.9,5.5])e.add(Pn(.07,.07,.7,8),Zr,{p:[o-2.9+tt(l)*.5,.33,5+Wt(l)*.5]});for(let l of[-1,1])for(let u of[3.3,5.35]){e.add(Ht(4.2,.2,1.1,.08,2),Zr,{p:[o+l*4.7,u,-.9],rough:.5});for(let h=0;h<3;h++)Jv(e,o+l*4.7+(h-1)*1.28,u+.1,-.85,.86+(h*7+u)%3*.1,h+(l>0?3:0)+(u>4?2:0))}Mh(e,o,5.3,1.05);for(let l of[-1,1])yh(e,o+l*8.1,0,1.2,1.25);n(e),n(r,{cast:!1});let a=new Ot;for(let l=0;l<38;l++)a.add(Ht(.05,.03,2.5,.012,1),7177133,{p:[-7.4+l*.4,2.075,2.36],rough:.5});let c=a.mesh({ao:0,cast:!1});return c.position.x=o,i.add(c),{belt:c}}function Sh(i,t,e,n,s,r,o){for(let a=0;a<s;a++){let c=o[a&1],l=t+(a-(s-1)/2)*r;i.add(Ht(r,.1,1.9,.04,1),c,{p:[l,e+.02,n-.72],r:[.42,0,0],rough:.7}),i.add(xe(un([[-r/2,.3],[-r/2,-.1],[-r*.3,-.34],[r*.3,-.34],[r/2,-.1],[r/2,.3]],.3),.08,.03,1,3),c,{p:[l,e-.45,n+.14],rough:.7})}}function yh(i,t,e,n,s){i.add(hn(Object.assign([[0,0],[.42,0],[.55,.75],[.6,.78],[.6,.95],[.5,.95],[.46,.8],[0,.8]],{smooth:!1}),24),16751994,{p:[t,e,n],s,rough:.6});for(let r=0;r<11;r++){let o=r*2.4,a=.25+r%4*.13,c=1.5+r%5*.3;i.add(ye([[0,.8,0],[tt(o)*a*.6,c*.75,Wt(o)*a*.6],[tt(o)*a*2.1,c,Wt(o)*a*2.1]],[.06,.17,.03],8,8),r%2?6537322:8377466,{p:[t,e,n],s,rough:.55})}}function Zv(i,t,e,n,s){i.add(Pn(.025,.025,3,8),9072506,{p:[t,e+2,n]}),i.add(hn(Object.assign([[.6,-.35],[.55,0],[.2,.42],[.08,.5],[0,.5]],{}),24),s,{p:[t,e,n],rough:.4})}function Mh(i,t,e,n=1){i.add(Pn(1.75*n,1.75*n,.1,44),12577279,{p:[t,e,-1.38],r:[vt/2,0,0],rough:.6,tint:(r,o,a,c)=>r.lerp(r.clone().set(16777215),Zt(c*.35+.25))});for(let[r,o,a]of[[-.8,.35,.3],[-.5,.5,.36],[-.15,.35,.28],[.5,-.1,.24],[.78,.02,.3],[1.05,-.1,.22]])i.add(mt(14),16777215,{p:[t+r*n,e+o*n,-1.38+.06],s:[a*n,a*.8*n,.05],rough:.9});for(let[r,o]of[[-.9,.75],[.1,.62],[.95,.8]])i.add(mt(16),11067532,{p:[t+r*n,e-1.45*n,-1.38+.03],s:[o*n,.6*n,.05],rough:.9});i.add(Wn(1.78*n,.15,10,48),16775924,{p:[t,e,-1.38+.08],rough:.4}),i.add(Ht(.12,3.4*n,.1,.04,1),16775924,{p:[t,e,-1.38+.1],rough:.4}),i.add(Ht(3.4*n,.12,.1,.04,1),16775924,{p:[t,e,-1.38+.1],rough:.4})}function Jv(i,t,e,n,s,r){let o=[16748466,9425919,16766571,12183942,13216255][r%5],a=[16777215,16740252,16777215,16769643,16777215][r%5];i.add(Ht(s,s*.84,s*.9,.06,2),o,{p:[t,e+s*.42,n],rough:.5}),i.add(Ht(s*.2,s*.86,s*.92,.03,1),a,{p:[t,e+s*.42,n],rough:.35}),i.add(Ht(s*1.01,s*.18,s*.92,.03,1),a,{p:[t,e+s*.42,n],rough:.35});for(let c of[-1,1])i.add(Wn(.13*s,.045*s,8,16),a,{p:[t+c*.14*s,e+s*.95,n],r:[0,0,c*.5],s:[1.2,.85,1.4],rough:.35})}var Qt={hw:1.72,hd:1.06,y0:.5,rim:1.78},Ea=class{constructor(){this.g=new Ye;let t=new Ot,{hw:e,hd:n,y0:s,rim:r}=Qt,o=.36,a=(d,p,x,g,m)=>{let b=[],v=e+p,y=n+p;for(let[R,C]of[[1,1],[1,-1],[-1,-1],[-1,1]])for(let T=0;T<=4;T++){let W={11:0,"1-1":-vt/2,"-1-1":vt,"-11":vt/2}[`${R}${C}`]+(R*C>0,(1-T/4)*(vt/2));b.push(ln(R*(v-o)+Wt(W)*o,d,C*(y-o)+tt(W)*o))}t.add(new la(new Qi(b,!0,"centripetal"),96,x,8,!0),g,m)};a(r,.1,.105,16740255,{rough:.28}),a(r-.17,.08,.05,16777215,{rough:.3}),a((s+r)/2-.05,.05,.05,16753602,{rough:.32}),a(s+.02,0,.09,16740255,{rough:.3}),t.add(Ht(e*2,.1,n*2,.05,1),16762584,{p:[0,s-.05,0],rough:.5});let c=(d,p)=>t.add(ye([[d,s,p],[d*1.02,(s+r)/2,p*1.025],[d*1.045,r,p*1.06]],[.052,.045,.052],6,7),16753602,{rough:.32}),l=12;for(let d=0;d<=l;d++)for(let p of[-1,1])c(Et(-e+.12,e-.12,d/l),p*(n-.01));for(let d=1;d<7;d++)for(let p of[-1,1])c(p*(e-.01),Et(-n,n,d/7));for(let d of[-1,1])t.add(ye([[d*(e+.06),r,.62],[d*(e+.42),r+.12,.44],[d*(e+.55),r+.16,0],[d*(e+.42),r+.12,-.44],[d*(e+.06),r,-.62]],[.12,.15,.17,.15,.12],20,12),d<0?si:mi,{rough:.35}),t.add(xe(wn(.13),.08,.03,3,6),16777215,{p:[d*(e+.55),r+.17,.16],rough:.4});let u=new Ot;for(let d of[-1,1])u.add(xe(un([[0,0],[.42*d,.24],[.42*d,-.24]],.09),.16,.07,3,5),16777215,{p:[0,r-.12,n+.2],rough:.4});u.add(mt(14),16736147,{p:[0,r-.12,n+.28],s:[.12,.13,.1],rough:.3}),this.g.add(u.mesh({ao:0})),this.m=t.mesh({ao:.1}),this.base=this.m.geometry.attributes.position.array.slice(),this.g.add(this.m),this.wheels=[];let h=new Ot;h.add(Pn(.25,.25,.16,24),8023984,{r:[vt/2,0,0],rough:.5}),h.add(Pn(.14,.14,.18,18),16777215,{r:[vt/2,0,0],rough:.3});for(let d=0;d<4;d++)h.add(Ht(.05,.2,.19,.02,1),16765503,{r:[0,0,d*vt/4],rough:.3});let f=h.build({ao:0});for(let d of[-1,1])for(let p of[-1,1]){let x=new de(f,Xn);x.castShadow=!0,x.position.set(d*1.2,.25,p*.92),x.sx=d,this.wheels.push(x),this.g.add(x)}this.d=-1,this.setStretch(0)}setStretch(t){if(ge(t-this.d)<.002)return;this.d=t;let e=this.m.geometry.attributes.position,n=this.base,s=e.array,r=Qt.hw-.3;for(let o=0;o<s.length;o+=3)s[o]=n[o]+t*Zt(n[o]/r,-1,1);e.needsUpdate=!0,this.m.geometry.boundingSphere.radius=3.4+t;for(let o of this.wheels)o.position.x=o.sx*(1.2+t)}};function Eh(i){let t=new Ot,e=1.05,n=.62,s=2,r={rough:.85,grain:.18},o=(a,c,l,u)=>{let f=new Gn;f.moveTo(-a,0),f.lineTo(a,0);for(let d=0;d<=18;d++)f.lineTo(a-d/18*a*2,s+(d&1?.12:0));f.closePath(),t.add(xe(f,.06,.015,1,1),16240539,{p:[l,0,u],r:[0,c,0],...r})};return o(e,0,0,n),o(e,0,0,-n),o(n,vt/2,e,0),o(n,vt/2,-e,0),t.add(Ht(e*2,.06,n*2,.02,1),15251583,{p:[0,.04,0]}),t.add(xe(wn(.42),.12,.05,3,10),i,{p:[0,1.12,n+.06],rough:.4}),t.add(Ht(e*1.98,.14,.05,.02,1),i,{p:[0,.42,n+.02],rough:.5}),t.mesh({ao:.25})}function Zf(){let i=new Ot;i.add(Ht(2.5,.85,1.5,.14,3),16752061,{p:[0,.43,0],rough:.35}),i.add(xe(un([[-.7,0],[.75,0],[.75,.35],[-.45,1],[-.7,1]],.12),2.3,.07,3,4),16758221,{p:[0,.82,0],r:[0,-vt/2,0],rough:.35});let t=[16769643,9428223,12183942,16777215];for(let a=0;a<3;a++)for(let c=0;c<5;c++)i.add(mt(12),t[(a+c)%4],{p:[-.8+c*.4,1.28+a*.19,.42-a*.32],s:[.135,.09,.12],r:[.5,0,0],rough:.25});i.add(Ht(2.1,.8,.22,.1,3),5005190,{p:[0,2.25,-.3],rough:.25}),i.add(Ht(.3,.5,.2,.05,1),16758221,{p:[0,1.8,-.3]});let e=new Ye;e.add(i.mesh({ao:.15}));let n=new Ot().add(Ht(2.2,.5,1.3,.1,2),16767461,{rough:.4}).add(mt(14),16765503,{p:[0,0,.68],s:[.18,.12,.1],rough:.2}).mesh({ao:0});n.position.set(0,.4,.14),e.add(n);let s=[],r=[0,1].map(a=>new ti({color:a?16769884:3096160})),o=xe(wn(.13),.05,.02,2,6);for(let a=0;a<10;a++){let c=new de(o,r[0]);c.position.set(-.76+a%5*.38,2.42-Jf(a/5)*.35,-.16),e.add(c),s.push(c)}return{g:e,drawer:n,lamps:s,mat:r}}var Jf=Math.floor,Ta=class{constructor(){this.g=new Ye;let t=Object.assign([],{smooth:!1});for(let n=0;n<=12;n++)t.push([tt(n/12*vt/2)*1.12,-Wt(n/12*vt/2)*1.12]);t.push([1.16,0],[1.12,.04],[1.03,.03]);for(let n=12;n>=0;n--)t.push([tt(n/12*vt/2)*1.03,-Wt(n/12*vt/2)*1.03]);this.half=[-1,1].map(n=>{let s=new Ye,r=new Ot;s.position.set(0,1.14,0);let o=hn(t,40);r.add(o,n<0?16748468:8375802,{p:[0,-1.14,0],r:[0,0,n<0?-vt/2:vt/2],rough:.3,tint:(a,c,l,u,h)=>{Math.hypot(c,l,u)<1.075?a.set(16769658):tt(Math.atan2(c,u)*8)>.55&&a.set(16777215)}});for(let a=0;a<5;a++)r.add(xe(Wr(.17),.06,.025,2,2),16767050,{p:[n*(.35+.26*(a%2)),-1.14+tt(a*1.4-2.2)*.75,1-a%2*.12-ge(tt(a*1.4-2.2))*.32],r:[-tt(a*1.4-2.2)*.7,n*.4,a],rough:.2});return s.add(r.mesh({ao:0})),s.side=n,this.g.add(s),s});let e=new Ot().add(mt(16),16765503,{p:[0,1.2,0],s:.17,rough:.2}).add(Pn(.03,.03,3,8),16777215,{p:[0,2.8,0]}).mesh({ao:0});this.g.add(e),this.ropes=[-1,1].map(n=>{let s=new Ye,r=new de(new ts(.055,.055,1,10),Kv()),o=new de(r.geometry,r.material),a=new Ye,c=new Ot;c.add(Wn(.42,.13,12,32),n<0?si:mi,{rough:.3}),c.add(mt(12),16765503,{p:[0,.5,0],s:.14,rough:.2}),a.add(c.mesh({ao:0}));let l=mr(n<0?si:mi,n<0?1:-1);l.position.set(0,-.15,.32),l.scale.setScalar(1.05),a.add(l);let u=new Ot().add(Pn(.26,.26,.16,24),16765503,{r:[vt/2,0,0],rough:.25}).mesh({ao:0});return s.add(r,o,a,u),Object.assign(s,{cord:r,link:o,grip:a,wheel:u,side:n,mt:l}),s})}},Xf,Kv=()=>Xf||(Xf=new ti({color:16773852}));function Th(i,t,e){i.position.copy(t).add(e).multiplyScalar(.5);let n=e.clone().sub(t),s=n.length();i.scale.set(1,Pt(.001,s),1),i.quaternion.setFromUnitVectors(new I(0,1,0),n.divideScalar(s||1))}function $v(i){let t=new Gn,e=[],n=null;for(let c of Wf[i].c)c[0]===0?(n=new Gn,n.moveTo(c[1],c[2]),e.push(n)):c[0]===1?n.lineTo(c[1],c[2]):c[0]===2?n.quadraticCurveTo(c[1],c[2],c[3],c[4]):n.bezierCurveTo(c[1],c[2],c[3],c[4],c[5],c[6]);let s=c=>{let l=c.getPoints(6),u=0;for(let h=0;h<l.length;h++){let f=l[(h+1)%l.length];u+=l[h].x*f.y-f.x*l[h].y}return u/2},r=e.map(c=>({q:c,a:s(c)})).sort((c,l)=>ge(l.a)-ge(c.a)),o=[],a=Math.sign(r[0].a);for(let c of r)if(Math.sign(c.a)===a)o.push(c.q);else{let l=c.q.getPoint(0);(o.find(h=>{let f=h.getPoints(4).reduce((d,p)=>[Vt(d[0],p.x),Vt(d[1],p.y),Pt(d[2],p.x),Pt(d[3],p.y)],[1e9,1e9,-1e9,-1e9]);return l.x>f[0]&&l.x<f[2]&&l.y>f[1]&&l.y<f[3]})||o[0]).holes.push(c.q)}return o}function Kf(){let i=["\u3075\u305F\u308A\u3067","\u304A\u304B\u3044\u3082\u306E"],t=[[16736147,16753966,4045045,5620058],[16742989,15295391,8222954,3520944,15901212]];return[-1,1].map((e,n)=>{let s=new Ye,r=new Ot,o=11.4,a=13.4,c=e*o/2,l=e<0?16752061:9294583,u=e<0?16762070:12576507;r.add(Ht(o,a,.3,.12,2),l,{p:[c,a/2-2.6,0],rough:.45}),r.add(Ht(5,5,.08,.3,4),16775663,{p:[e*3.95,3,.16],rough:.4}),r.add(Ht(4.6,4.6,.08,.24,4),13824507,{p:[e*3.95,3,.2],rough:.12});for(let[b,v]of[[-.9,.7],[.1,.28]])r.add(xe(un([[b,-1.9],[b+v,-1.9],[b+v+1.3,1.9],[b+1.3,1.9]],.08),.02,.005,1,2),15858943,{p:[e*3.95,3,.24],rough:.2});for(let b=0;b<7;b++)r.add(xe(wn(.22),.12,.05,3,7),b&1?16777215:u,{p:[e*(1.2+b),-.25,.2],rough:.4});r.add(Ht(.2,a,.42,.08,2),16777215,{p:[e*.1,a/2-2.6,0],rough:.4});let h=[...i[n]],f=n?.0124:.0145,d=n?1.26:1.46,p=h.length*d;r.add(Ht(p+.5,1.75,.16,.36,5),16775920,{p:[e*(p/2+.55),7.1,.22],rough:.5}),h.forEach((b,v)=>{let y=n?.55+(v+.5)*d:-.55-p+(v+.5)*d,R=7.1+tt(v*2.1+n)*.09;for(let C of $v(b)){let T=xe(C,16,3.2,3,5);T.translate(-50,-36,0),r.add(T,t[n][v],{p:[y,R,.37],s:f,r:[0,0,tt(v*3.3)*.07],rough:.28})}});let x=new Ot;Sh(x,c,9.7,1,12,.95,e<0?[16744358,16775924]:[6274544,16775924]),s.add(r.mesh({ao:0}),x.mesh({ao:0,cast:!1}));let g=mr(e<0?si:mi,e<0?1:-1);g.scale.setScalar(1.7),g.position.set(e*1.25,2.3,.75),s.add(g);let m=new Ot().add(Ht(.5,1.9,.16,.22,4),16765503,{p:[e*.62,2.4,.3],rough:.2}).mesh({ao:0});return s.add(m),s.mt=g,s.side=e,s})}function $f(i){let t=new Ye,e=new Ot().add(ph(28),i,{r:[vt,0,0],s:.95,rough:.25}).add(Wn(.95,.07,10,40),16777215,{r:[vt/2,0,0],rough:.3});for(let s=0;s<5;s++)e.add(xe(Wr(.15),.05,.02,2,2),16777215,{p:[tt(s*1.25-2.5)*.86,-.36,Wt(s*1.25-2.5)*.86],r:[0,s*1.25-2.5,0],rough:.3});let n=new Ot().add(ph(28),16775920,{s:.95,rough:.2}).add(mt(14),i,{p:[0,.98,0],s:.13,rough:.3});return t.lo=e.mesh({ao:.15}),t.hi=n.mesh({ao:0}),t.add(t.lo,t.hi),t}var jf=6,Aa=class{constructor(){this.bodies=[],this.g=-15,this.bk={x:0,vx:0,ax:0,d:0,vd:0,on:!0},this.floorHit=null,this.xLim=6.3,this.xMid=0,this.N=0,this.c=[]}add(t){let e=t.sph.length,n=t.s||1,s={x:0,y:0,z:0,vx:0,vy:0,vz:0,qx:0,qy:0,qz:0,qw:1,wx:0,wy:0,wz:0,px:0,py:0,pz:0,rx:0,ry:0,rz:0,n:e,loc:new Float32Array(e*4),off:new Float32Array(e*3),im:1,ii:1,R:0,held:!1,ghost:!1,inB:!1,out:!1,air:!0,still:0,gs:1,hit:0,...t.st},r=0,o=0;for(let c=0;c<e;c++){let l=t.sph[c];for(let u=0;u<4;u++)s.loc[c*4+u]=l[u]*n;r=Pt(r,xn(l[0]**2+l[1]**2+l[2]**2)*n+l[3]*n),o=Pt(o,l[3]*n)}s.R=r,s.r0=o;let a=t.mass||Pt(.35,o*o*o*8);return s.im=1/a,s.ii=1/(.45*a*(r*.8)**2),this.bodies.push(s),s}remove(t){let e=this.bodies.indexOf(t);e>=0&&this.bodies.splice(e,1)}step(t){let e=t/jf;for(let n=0;n<jf;n++)this.sub(e);for(let n of this.bodies)n.hit>0&&(n.hit-=t)}sub(t){let e=this.bodies,n=e.length,s=this.bk;s.d+=s.vd*t;let r=Qt.hw+s.d;for(let u=0;u<n;u++){let h=e[u];if(h.wdx=h.wdy=h.wdz=0,h.ghost)continue;if(!h.held){h.vy+=this.g*h.gs*t,h.inB&&(h.vx-=Zt(s.ax,-40,40)*.22*t);let d=fi(-(h.inB?.9:.25)*t),p=fi(-(h.inB?3.2:.9)*t);h.vx*=d,h.vz*=d,h.wx*=p,h.wy*=p,h.wz*=p}let f=h.inB?s.vx*t:0;h.x+=f,h.px=h.x,h.py=h.y,h.pz=h.z,h.x+=h.vx*t,h.y+=h.vy*t,h.z+=h.vz*t,this.spin(h,h.wx*t,h.wy*t,h.wz*t),this.place(h)}let o=this.c,a=0,c=(u,h,f,d,p,x,g,m,b,v,y,R,C,T)=>{let P=u.held?0:u.im,W=h&&!h.held?h.im:0,_=0,S=0,z=0,N=0,B=0,Y=0,F=0,Q=0;P&&(z=m*p-b*d,N=b*f-g*p,B=g*d-m*f,_=u.ii*(z*z+N*N+B*B)),W&&(Y=y*p-R*d,F=R*f-v*p,Q=v*d-y*f,S=h.ii*(Y*Y+F*F+Q*Q));let H=P+W+_+S;if(!H)return;let ot=u.vx+u.wy*b-u.wz*m,ct=u.vy+u.wz*g-u.wx*b,lt=u.vz+u.wx*m-u.wy*g;h&&(ot-=h.vx+h.wy*R-h.wz*y,ct-=h.vy+h.wz*v-h.wx*R,lt-=h.vz+h.wx*y-h.wy*v);let ee=ot*f+ct*d+lt*p,zt=Vt(x,.035)/H;P&&(u.x+=f*zt*P,u.y+=d*zt*P,u.z+=p*zt*P,u.wdx+=z*zt*u.ii,u.wdy+=N*zt*u.ii,u.wdz+=B*zt*u.ii),W&&(h.x-=f*zt*W,h.y-=d*zt*W,h.z-=p*zt*W,h.wdx-=Y*zt*h.ii,h.wdy-=F*zt*h.ii,h.wdz-=Q*zt*h.ii);let G=o[a]||(o[a]={});a++,G.a=u,G.b=h,G.nx=f,G.ny=d,G.nz=p,G.l=zt,G.vn=ee,G.fr=C,G.e=T,G.ax=g,G.ay=m,G.az=b,G.bx=v,G.by=y,G.bz=R};for(let u=0;u<n;u++){let h=e[u];if(h.ghost)continue;for(let d=u+1;d<n;d++){let p=e[d];if(p.ghost||h.held&&p.held||h.mate===p&&h.mate)continue;let x=h.x-p.x,g=h.y-p.y,m=h.z-p.z,b=h.R+p.R;if(!(x>b||x<-b||g>b||g<-b||m>b||m<-b||x*x+g*g+m*m>b*b)&&!(h.inB!==p.inB&&(h.inB?p:h).y<Qt.rim))for(let v=0;v<h.n;v++){let y=h.off[v*3],R=h.off[v*3+1],C=h.off[v*3+2],T=h.loc[v*4+3];for(let P=0;P<p.n;P++){let W=p.off[P*3],_=p.off[P*3+1],S=p.off[P*3+2],z=p.loc[P*4+3],N=h.x+y-p.x-W,B=h.y+R-p.y-_,Y=h.z+C-p.z-S,F=T+z,Q=N*N+B*B+Y*Y;if(Q>=F*F||Q<1e-9)continue;let H=xn(Q),ot=N/H,ct=B/H,lt=Y/H;c(h,p,ot,ct,lt,F-H,y-ot*T,R-ct*T,C-lt*T,W+ot*z,_+ct*z,S+lt*z,.45,.12)}}}if(h.held)continue;let f=this.xLim;for(let d=0;d<h.n;d++){let p=h.off[d*3],x=h.off[d*3+1],g=h.off[d*3+2],m=h.loc[d*4+3],b=h.x+p,v=h.y+x,y=h.z+g;if(h.inB){let R=b-s.x,C=y-ae,T=Pt(0,v-Qt.rim),P=Pt(0,Qt.rim-v),W=Pt(.45,r-P*.05-T*.42)-m*.92,_=Pt(.4,Qt.hd-P*.04-T*.36)-m*.92,S=Pt(.03,W),z=Pt(.03,_);v-m<Qt.y0&&c(h,null,0,1,0,Qt.y0-v+m,p,x-m,g,0,0,0,.6,.1),R>S?c(h,null,-1,0,0,R-S,p+m,x,g,0,0,0,.12,.05):R<-S&&c(h,null,1,0,0,-S-R,p-m,x,g,0,0,0,.12,.05),C>z?c(h,null,0,0,-1,C-z,p,x,g+m,0,0,0,.12,.05):C<-z&&c(h,null,0,0,1,-z-C,p,x,g-m,0,0,0,.12,.05)}else{v<m&&(h.air?(h.air=!1,this.floorHit&&this.floorHit(h,-h.vy)):h.vy<-2.4&&h.hit<=0&&(h.hit=.15,this.floorHit&&this.floorHit(h,-h.vy)),c(h,null,0,1,0,m-v,p,x-m,g,0,0,0,.55,.52));let R=b-this.xMid;R>f-m?c(h,null,-1,0,0,R-f+m,p+m,x,g,0,0,0,.1,.4):R<m-f&&c(h,null,1,0,0,m-f-R,p-m,x,g,0,0,0,.1,.4),!h.out&&y-m>1.5&&(h.out=!0),h.out&&y-m<1.42&&c(h,null,0,0,1,1.42-y+m,p,x,g-m,0,0,0,.1,.3),y+m>4.35&&c(h,null,0,0,-1,y+m-4.35,p,x,g+m,0,0,0,.1,.3)}}}let l=1/t;for(let u=0;u<n;u++){let h=e[u];h.ghost||h.held||(h.vx=(h.x-h.px)*l,h.vy=(h.y-h.py)*l,h.vz=(h.z-h.pz)*l,(h.wdx||h.wdy||h.wdz)&&(this.spin(h,h.wdx,h.wdy,h.wdz),h.wx+=h.wdx*l,h.wy+=h.wdy*l,h.wz+=h.wdz*l))}for(let u=0;u<a;u++){let{a:h,b:f,nx:d,ny:p,nz:x,l:g,vn:m,fr:b,e:v,ax:y,ay:R,az:C,bx:T,by:P,bz:W}=o[u],_=h.vx+h.wy*C-h.wz*R,S=h.vy+h.wz*y-h.wx*C,z=h.vz+h.wx*R-h.wy*y;f&&(_-=f.vx+f.wy*W-f.wz*P,S-=f.vy+f.wz*T-f.wx*W,z-=f.vz+f.wx*P-f.wy*T);let N=_*d+S*p+z*x,B=_-N*d,Y=S-N*p,F=z-N*x,Q=xn(B*B+Y*Y+F*F),H=h.held?0:h.im,ot=f&&!f.held?f.im:0,ct=h.held?0:h.ii,lt=f&&!f.held?f.ii:0,ee=m<-1.1?-v*m:0,zt=(ee-N)/(H+ot||1);if((!(N>ee)||N>Pt(ee,.6))&&this.kick(h,f,d*zt,p*zt,x*zt,y,R,C,T,P,W,H,ot,0,0),Q>1e-5){let G=H+ot+(ct*(y*y+R*R+C*C)+lt*(T*T+P*P+W*W))*.7,et=Vt(b*g*l,Q/G)/Q;this.kick(h,f,-B*et,-Y*et,-F*et,y,R,C,T,P,W,H,ot,ct,lt)}}for(let u=0;u<n;u++){let h=e[u];if(h.ghost||h.held)continue;let f=xn(h.vx*h.vx+h.vy*h.vy+h.vz*h.vz),d=xn(h.wx*h.wx+h.wy*h.wy+h.wz*h.wz);if(f>15){let p=15/f;h.vx*=p,h.vy*=p,h.vz*=p}if(d>14){let p=14/d;h.wx*=p,h.wy*=p,h.wz*=p}if(!h.inB&&!h.air&&h.y<h.R+.05){let p=fi(-1.6*t);h.vx*=p,h.vz*=p,h.wx*=p,h.wy*=p,h.wz*=p}if(f<.35&&d<.7){let p=fi(-9*t);h.vx*=p,h.vz*=p,h.wx*=p,h.wy*=p,h.wz*=p}h.x===h.x&&h.y===h.y&&h.qw===h.qw||this.heal(h),h.inB?(h.x=Zt(h.x,s.x-r+.2,s.x+r-.2),h.z=Zt(h.z,ae-Qt.hd+.2,ae+Qt.hd-.2),h.y<Qt.y0+.12&&(h.y=Qt.y0+.12,h.vy<0&&(h.vy=0))):h.y<.1&&(h.y=.1,h.vy<0&&(h.vy=0))}}heal(t){t.x=this.bk.x,t.y=3,t.z=ae,t.vx=t.vy=t.vz=t.wx=t.wy=t.wz=t.qx=t.qy=t.qz=0,t.qw=1}kick(t,e,n,s,r,o,a,c,l,u,h,f,d,p,x){f&&(t.vx+=n*f,t.vy+=s*f,t.vz+=r*f,p&&(t.wx+=(a*r-c*s)*p,t.wy+=(c*n-o*r)*p,t.wz+=(o*s-a*n)*p)),d&&(e.vx-=n*d,e.vy-=s*d,e.vz-=r*d,x&&(e.wx-=(u*r-h*s)*x,e.wy-=(h*n-l*r)*x,e.wz-=(l*s-u*n)*x))}spin(t,e,n,s){let{qx:r,qy:o,qz:a,qw:c}=t;t.qx+=.5*(e*c+n*a-s*o),t.qy+=.5*(n*c+s*r-e*a),t.qz+=.5*(s*c+e*o-n*r),t.qw+=.5*(-e*r-n*o-s*a);let l=1/xn(t.qx**2+t.qy**2+t.qz**2+t.qw**2);t.qx*=l,t.qy*=l,t.qz*=l,t.qw*=l}place(t){let{qx:e,qy:n,qz:s,qw:r,loc:o,off:a}=t,c=1-2*(n*n+s*s),l=2*(e*n-r*s),u=2*(e*s+r*n),h=2*(e*n+r*s),f=1-2*(e*e+s*s),d=2*(n*s-r*e),p=2*(e*s-r*n),x=2*(n*s+r*e),g=1-2*(e*e+n*n);for(let m=0;m<t.n;m++){let b=o[m*4],v=o[m*4+1],y=o[m*4+2];a[m*3]=c*b+l*v+u*y,a[m*3+1]=h*b+f*v+d*y,a[m*3+2]=p*b+x*v+g*y}}};var Qf=new ve,jv=new gn,Qv=new I,ty=new I,td=new on,ed=new Bt,nd=new ve().makeScale(0,0,0),Ah=[16740255,16765503,5818623,9429867,12618751,16751949,16777215],As=class{constructor(t,e,n,s){this.im=new jo(e,n,s),this.im.instanceMatrix.setUsage(xf),this.im.frustumCulled=!1,this.im.setColorAt(0,ed.set(16777215)),this.a=[],this.n=s,this.i=0,this.live=0;for(let r=0;r<s;r++)this.a.push({t:0}),this.im.setMatrixAt(r,nd);t.add(this.im)}spawn(t){let e=this.i;this.i=(e+1)%this.n,this.a[e]=Object.assign({x:0,y:0,z:0,vx:0,vy:0,vz:0,g:-9,drag:1.2,s:.2,life:1,t:1,a:gt(Me),b:gt(Me),c:gt(Me),wa:gt(-7,7),wb:gt(-7,7),wc:gt(-7,7),flat:!1,grow:0},t),this.a[e].t=this.a[e].life,this.im.setColorAt(e,ed.set(t.col||16777215).multiplyScalar(t.dim||1)),this.im.instanceColor.needsUpdate=!0}step(t){let e=0;for(let n=0;n<this.n;n++){let s=this.a[n];if(s.t<=0)continue;if(s.t-=t,s.t<=0){this.im.setMatrixAt(n,nd),e++;continue}e++;let r=fi(-s.drag*t);s.vx*=r,s.vy=s.vy*r+s.g*t,s.vz*=r,s.x+=s.vx*t,s.y+=s.vy*t,s.z+=s.vz*t,s.floor!==void 0&&s.y<s.floor&&(s.y=s.floor,s.vx=s.vz=s.vy=0,s.wa=s.wb=s.wc=0,s.a=vt/2,s.b=0),s.a+=s.wa*t,s.b+=s.wb*t,s.c+=s.wc*t;let o=s.t/s.life,a=s.s*(s.grow?1+(1-o)*s.grow:1)*Vt(1,o*4)*Vt(1,(1-o)*12+.25);Qf.compose(Qv.set(s.x,s.y,s.z),jv.setFromEuler(s.flat?td.set(-.2,0,s.c):td.set(s.a,s.b,s.c)),ty.set(a,a,a)),this.im.setMatrixAt(n,Qf)}this.im.visible=e>0,e&&(this.im.instanceMatrix.needsUpdate=!0)}},Ca=class{constructor(t){let e=(s={})=>new ti({color:16777215,...s}),n=new ei(1,.62,.06);this.conf=new As(t,n,e(),340),this.star=new As(t,xe(Wr(1),.3,.12,1,1),e(),100),this.heart=new As(t,xe(wn(.8),.35,.14,2,5),e(),40),this.puff=new As(t,new Di(1,10,8),new or({color:16777215,emissive:10066329}),70),this.ring=new As(t,new rr(1,.045,8,44),e({transparent:!0,opacity:.8,depthTest:!1}),32),this.ring.im.renderOrder=20,this.all=[this.conf,this.star,this.heart,this.puff,this.ring]}step(t){for(let e of this.all)e.step(t)}stars(t,e,n,s=6,r,o=4){for(let a=0;a<s;a++){let c=a/s*Me+gt(.5);this.star.spawn({x:t,y:e,z:n+.3,vx:Wt(c)*o*gt(.7,1.2),vy:tt(c)*o*gt(.7,1.2)+1,vz:gt(0,1.5),g:-4,drag:3,s:gt(.11,.2),life:gt(.5,.85),flat:!0,col:r||ns([16765503,16773280,16752064])})}}hearts(t,e,n,s=5,r=16740255){for(let o=0;o<s;o++)this.heart.spawn({x:t+gt(-.5,.5),y:e,z:n+.4,vx:gt(-1.4,1.4),vy:gt(1.5,3.4),g:.6,drag:1.6,s:gt(.12,.22),life:gt(.9,1.5),flat:!0,wc:gt(-1,1),c:gt(-.4,.4),col:r})}dust(t,e,n,s=5,r=1){for(let o=0;o<s;o++)this.puff.spawn({x:t+gt(-.2,.2),y:e+.08,z:n+gt(-.1,.2),vx:gt(-2.2,2.2)*r,vy:gt(.2,1.2)*r,vz:gt(-.5,1)*r,g:.4,drag:4,s:gt(.08,.17)*r,life:gt(.3,.55),col:16774122})}confetti(t,e,n,s=60,r=7,o){for(let a=0;a<s;a++){let c=gt(Me),l=r*gt(.25,1);this.conf.spawn({x:t,y:e,z:n,vx:Wt(c)*l,vy:tt(c)*l*.8+r*.35,vz:gt(-.2,.7)*r*.6,g:-5.5,drag:1.5,s:gt(.12,.22),life:gt(2,3.8),col:ns(Ah),dim:gt(.82,1),floor:o})}}halo(t,e,n,s,r=.4,o=1.6,a=.45){this.ring.spawn({x:t,y:e,z:n,g:0,drag:0,s:r,life:a,grow:o,flat:!0,wc:0,col:s})}rainbow(t,e,n){[16740255,16757311,16770906,8380538,5818623,12159999].forEach((s,r)=>this.halo(t,e,n-r*.01,s,.7-r*.055,2.2,.62))}};var On=i=>440*lh(2,(i-69)/12),id=[65,67,69,72,74,77,79,81,84,86,89,91,93,96,98,101],gi=i=>id[Zt(ui(i),0,id.length-1)],ey=116,ny=60/ey/2,iy={F:[41,[65,69,72]],Dm:[38,[65,69,74]],Bb:[46,[65,70,74]],C:[36,[64,67,72]],Am:[45,[64,69,72]],Gm:[43,[62,67,70]],C7:[36,[64,70,72]],A7:[45,[61,67,69]]},sy=["F","Dm","Bb","C","F","A7","Dm","C7","Bb","C","Am","Dm","Gm","C7","F","C7"],ry=[[72,0,74,72,69,0,72,0],[77,0,74,0,69,0,0,0],[70,0,74,70,65,0,70,0],[72,0,67,0,64,0,0,0],[72,0,74,72,77,0,81,0],[79,0,76,0,73,0,0,0],[74,77,0,74,72,0,69,0],[70,0,67,0,72,0,0,0],[74,0,74,77,74,0,70,0],[76,0,76,79,76,0,72,0],[81,0,79,0,76,0,72,0],[77,0,74,0,69,0,0,0],[70,0,74,0,79,0,77,0],[76,0,72,0,70,0,67,0],[69,0,72,0,77,0,0,0],[0,0,0,0,72,74,76,0]],Ch=class{constructor(){this.ctx=null,this.level=0,this.mode="shop",this.log=null,this.last={}}unlock(){if(!this.ctx){let t=window.AudioContext||window.webkitAudioContext;if(!t)return;try{this.ctx=new t({latencyHint:"interactive"})}catch{return}this.build()}this.ctx.state!=="running"&&!document.hidden&&this.ctx.resume().catch(()=>{})}build(){let t=this.ctx;this.out=t.createGain(),this.out.gain.value=1.35;let e=t.createDynamicsCompressor();e.threshold.value=-16,e.ratio.value=5,e.attack.value=.004,e.release.value=.18,this.out.connect(e).connect(t.destination),this.end=e,this.sfx=t.createGain(),this.sfx.gain.value=.9,this.sfx.connect(this.out),this.bgm=t.createGain(),this.bgm.gain.value=.27,this.bgm.connect(this.out);let n=ui(t.sampleRate*1.1),s=t.createBuffer(2,n,t.sampleRate);for(let c=0;c<2;c++){let l=s.getChannelData(c),u=0;for(let h=0;h<n;h++)u+=(Math.random()*2-1-u)*(.75-.6*(h/n)),l[h]=u*fi(-5.2*h/n)*Vt(1,h/300)}this.rev=t.createConvolver(),this.rev.buffer=s;let r=t.createGain();r.gain.value=.5,this.rev.connect(r).connect(this.out);let o=t.createBuffer(1,t.sampleRate,t.sampleRate),a=o.getChannelData(0);for(let c=0;c<a.length;c++)a[c]=Math.random()*2-1;this.noise=o,this.next=t.currentTime+.1,this.pos=0}ok(t,e){if(this.log&&this.log.push(t),!this.ctx||this.ctx.state!=="running")return!1;let n=this.ctx.currentTime;return e&&n-(this.last[t]||-9)<e?!1:(this.last[t]=n,!0)}tone(t,e,n,s,{type:r="sine",to:o=0,wet:a=.2,att:c=.003,bus:l=this.sfx,pan:u=0,curve:h=0}={}){if(t>15e3)return null;let f=this.ctx,d=f.createOscillator(),p=f.createGain();d.type=r,d.frequency.setValueAtTime(t,e),o&&d.frequency.exponentialRampToValueAtTime(Pt(20,o),e+(h||n)),p.gain.setValueAtTime(1e-4,e),p.gain.exponentialRampToValueAtTime(s,e+c),p.gain.exponentialRampToValueAtTime(1e-4,e+n),d.connect(p);let x=p;if(u&&f.createStereoPanner){let g=f.createStereoPanner();g.pan.value=Zt(u,-.8,.8),p.connect(g),x=g}if(x.connect(l),a){let g=f.createGain();g.gain.value=a,x.connect(g).connect(this.rev)}return d.start(e),d.stop(e+n+.02),d}hiss(t,e,n,s,{q:r=1,to:o=0,type:a="bandpass",bus:c=this.sfx,wet:l=.1}={}){let u=this.ctx,h=u.createBufferSource(),f=u.createBiquadFilter(),d=u.createGain();if(h.buffer=this.noise,h.loop=!0,f.type=a,f.Q.value=r,f.frequency.setValueAtTime(s,t),o&&f.frequency.exponentialRampToValueAtTime(o,t+e),d.gain.setValueAtTime(1e-4,t),d.gain.exponentialRampToValueAtTime(n,t+Vt(.01,e*.3)),d.gain.exponentialRampToValueAtTime(1e-4,t+e),h.connect(f).connect(d).connect(c),l){let p=u.createGain();p.gain.value=l,d.connect(p).connect(this.rev)}h.start(t,gt(.8)),h.stop(t+e+.02)}marimba(t,e,n=.3,s={}){let r=On(t);this.tone(r,e,.55,n,{wet:.25,...s}),this.tone(r*3.93,e,.12,n*.32,{wet:.1,...s}),this.tone(r*9.2,e,.03,n*.14,{wet:0,...s})}bell(t,e,n=.2,s={}){let r=On(t);this.tone(r,e,1.1,n,{wet:.5,...s}),this.tone(r*2.756,e,.6,n*.4,{wet:.4,...s}),this.tone(r*5.4,e,.2,n*.2,{wet:.3,...s})}touch(t){if(this.ok("touch",.03)){let e=this.ctx.currentTime;this.tone(520,e,.07,.16,{to:760,pan:t})}}pickup(t,e){if(this.ok("pickup")){let n=this.ctx.currentTime;this.tone(300,n,.13,.2,{to:640,pan:e}),this.marimba(gi(t%7+2),n+.02,.24,{pan:e})}}toss(t){if(this.ok("toss",.03)){let e=this.ctx.currentTime;this.hiss(e,.2,.12,900,{to:2400,q:1.4}),this.tone(420,e,.18,.12,{to:980,pan:t})}}bump(t,e){if(this.ok("bump",.05)){let n=this.ctx.currentTime,s=Zt(t/9);this.tone(170+gt(40),n,.12,.1+.22*s,{to:90,pan:e,wet:.08}),this.hiss(n,.05,.05+.09*s,700,{q:.8})}}catch(t,e){if(!this.ok("catch"))return;let n=this.ctx.currentTime,s=4+Vt(9,t);this.marimba(gi(s),n,.36,{pan:e}),this.bell(gi(s+2),n+.07,.17,{pan:e}),this.hiss(n+.02,.25,.05,6500,{q:.7})}scoop(t){if(this.ok("scoop")){let e=this.ctx.currentTime;this.marimba(gi(3+ui(gt(3))),e,.26,{pan:t}),this.tone(200,e,.1,.14,{to:120})}}boing(t){if(this.ok("boing",.08)){let e=this.ctx.currentTime;for(let n=0;n<4;n++)this.tone(190+n*22,e+n*.075,.11,.2/(1+n*.6),{to:330+n*26,type:"triangle",pan:t})}}stretch(t,e,n){if(!this.ok("stretch"+e,.07))return;let s=this.ctx.currentTime;this.tone(220+520*t,s,.1,.07+.08*t,{to:240+560*t,type:"triangle",pan:n,wet:.1})}split(t){if(!this.ok("split"))return;let e=this.ctx.currentTime;this.tone(260,e,.09,.42,{to:1250,pan:t}),this.hiss(e,.07,.24,1500,{q:.7}),[77,81,84,89].forEach((n,s)=>this.bell(n,e+.07+s*.055,.16,{pan:(s%2?1:-1)*.5}))}bigLand(){if(!this.ok("bigLand"))return;let t=this.ctx.currentTime;this.tone(130,t,.5,.6,{to:42,wet:.3}),this.hiss(t,.3,.3,300,{q:.5,type:"lowpass"}),[65,69,72,77,81,84].forEach((e,n)=>this.marimba(e,t+.12+n*.06,.26))}wobble(t){if(this.ok("wobble",.1)){let e=this.ctx.currentTime;[0,.11,.22].forEach((n,s)=>this.tone(150+s*12,e+n,.14,.22,{to:110,type:"triangle",pan:t}))}}friend(t,e){if(this.ok("friend")){let n=this.ctx.currentTime,s=6+t%4;[s,s+2,s+1].forEach((r,o)=>this.tone(On(gi(r)),n+o*.09,.13,.18,{type:"triangle",to:On(gi(r))*1.05,pan:e}))}}yip(t){if(this.ok("yip",.35)){let e=this.ctx.currentTime;for(let n of[0,.15])this.tone(520,e+n,.1,.17,{type:"triangle",to:860,curve:.04,pan:t}),this.hiss(e+n,.05,.05,1300,{q:2})}}door(){if(this.ok("door",.2)){let t=this.ctx.currentTime;this.hiss(t,.7,.1,500,{to:1300,q:.9})}}chime(t){if(this.ok("chime")){let e=this.ctx.currentTime;(t?[81,77,79,72,84]:[81,77]).forEach((n,s)=>this.bell(n,e+s*.17,.2))}}full(){if(this.ok("full")){let t=this.ctx.currentTime;[65,69,72,77].forEach((e,n)=>{this.marimba(e,t+n*.09,.3),this.bell(e+12,t+n*.09,.12)}),[77,81,84].forEach(e=>this.bell(e,t+.42,.16))}}beep(t,e,n){if(!this.ok(n?"chord":"beep"))return;let s=this.ctx.currentTime,r=gi(3+t%12);this.tone(On(r+12),s,.09,.1,{type:"square",wet:.15,pan:e}),this.marimba(r,s,.3,{pan:e}),n&&(this.bell(r+4,s,.2,{pan:-e}),this.bell(r+7,s+.03,.2),this.bell(r+12,s+.06,.16))}bag(t){if(this.ok("bag",.04)){let e=this.ctx.currentTime;this.hiss(e,.09,.08,2600,{q:.6}),this.tone(150,e,.08,.14,{to:90,pan:t})}}drawer(){if(this.ok("drawer")){let t=this.ctx.currentTime;this.hiss(t,.12,.16,1800),this.bell(93,t+.05,.26),this.bell(98,t+.05,.2);for(let e=0;e<6;e++)this.tone(On(96+e%3*3),t+.16+e*.05,.1,.06,{type:"triangle"})}}creak(t,e){if(this.ok("creak",.09)){let n=this.ctx.currentTime;this.tone(260+260*t,n,.08,.1,{type:"triangle",to:300+300*t,pan:e}),this.hiss(n,.05,.05,900+900*t,{q:3})}}burst(t){if(!this.ok(t?"burstBig":"burst"))return;let e=this.ctx.currentTime;this.hiss(e,.5,.45,900,{to:5200,q:.4}),this.tone(180,e,.4,.5,{to:55}),(t?[65,69,72,77,81,84,89,93,96]:[69,72,77,81,84]).forEach((s,r)=>this.bell(s,e+.05+r*.055,.2,{pan:(r%3-1)*.5})),t&&[[65,72,77,81],[70,74,77,82],[72,76,79,84],[77,81,84,89]].forEach((s,r)=>s.forEach(o=>{this.tone(On(o),e+.62+r*.26,r===3?1.3:.3,.1,{type:"triangle",wet:.4,att:.012}),this.tone(On(o)*1.004,e+.62+r*.26,r===3?1.3:.28,.045,{type:"sawtooth",wet:.3,att:.012})}))}pop(){if(this.ok("pop")){let t=this.ctx.currentTime;this.tone(320,t,.08,.4,{to:1500}),this.hiss(t,.05,.2,2e3,{q:.6}),[84,89,93].forEach((e,n)=>this.bell(e,t+.05+n*.07,.17))}}hello(t){if(this.ok("hello")){let e=this.ctx.currentTime,n=[5,4,6,3,7][t%5];[n,n+2,n+4,n+2,n+5].forEach((s,r)=>{this.tone(On(gi(s)),e+r*.13,.17,.17,{type:"triangle",to:On(gi(s))*1.03}),this.bell(gi(s)+12,e+r*.13,.05)})}}roll(){if(this.ok("roll")){let t=this.ctx.currentTime;for(let e=0;e<16;e++)this.hiss(t+e*.045,.05,.05+e*.008,1400,{q:.8})}}music(){let t=this.ctx;if(!(!t||t.state!=="running"))for(this.next<t.currentTime-.3&&(this.next=t.currentTime+.05);this.next<t.currentTime+.24;){this.beat(this.pos,this.next);let e=this.pos&1?.88:1.12;this.next+=ny*e,this.pos=(this.pos+1)%128}}beat(t,e){let n=t>>3,s=t&7,[r,o]=iy[sy[n]],a={bus:this.bgm,wet:.16},c=this.level,l=this.mode==="reg";if((s===0||s===4)&&this.tone(On(r+(s?7:0)+(r<40?12:0)),e,.34,.42,{...a,type:"triangle",wet:.03}),s===2||s===6)for(let h of o)this.tone(On(h),e,.16,.12,{...a,type:"triangle"});((s&1)===0||c>1)&&this.hiss(e,.035,s%4===2?.11:.045,7800,{bus:this.bgm,q:.6,wet:0,type:"highpass"}),c>0&&s%4===0&&this.tone(120,e,.12,.4,{...a,to:55,wet:0}),c>1&&s%4===2&&this.hiss(e,.09,.16,1900,{bus:this.bgm,q:.7,wet:.2});let u=ry[n][s];u&&!l&&this.marimba(u,e,.34,a),c>1&&u&&!l&&s%2===0&&this.bell(u+12,e,.08,a),(c>2||l)&&s&1&&this.tone(On(o[(s>>1)%3]+12),e,.12,.07,{...a,wet:.35})}hush(t){this.ctx&&(t?this.ctx.suspend().catch(()=>{}):this.ctx.resume().catch(()=>{}))}},Ct=new Ch;var Pe=new sr;Pe.background=new Bt(16770796);var oi=new bn(28,1.4,1,90),zn=new Ko({antialias:!0,powerPreference:"high-performance"});document.body.appendChild(zn.domElement);zn.toneMapping=Jl;zn.toneMappingExposure=1.02;zn.shadowMap.enabled=!0;zn.shadowMap.type=Yl;Pe.environment=Gf(zn);Pe.environmentIntensity=.62;Pe.add(new da(16777215,16770014,.62));var Mi=new pa(16774632,2.35);Mi.castShadow=!0;Mi.shadow.mapSize.set(2048,2048);Object.assign(Mi.shadow.camera,{left:-10.5,right:10.5,top:8.5,bottom:-7,near:4,far:36});Mi.shadow.normalBias=.035;Mi.shadow.bias=-3e-4;Mi.shadow.radius=3.2;Pe.add(Mi,Mi.target);var Oh=mh(.28),dd=mh(.12),{belt:oy}=Yf(Pe),oe=new Ca(Pe),Xt=new Aa,yn=new Ea;Pe.add(yn.g);var vi=Kf();vi.forEach(i=>{i.position.set(0,0,6.1),i.open=0,i.shake=new cn(0,260,9),Pe.add(i)});var Jr=["bunny","bear"].map((i,t)=>{let e=new is(i,2.05);return e.root.position.set(vi[t].side*3.7,.75,.75),vi[t].add(e.root),e}),kt=new is("puppy",1.02);Pe.add(kt.root);var En=new is("sheep",1.95);En.root.position.set(le,1.35,-.15);Pe.add(En.root);var yi=Zf();yi.g.position.set(le+4.4,2,.05);yi.g.scale.setScalar(.95);Pe.add(yi.g);var Na=[Eh(si),Eh(mi)];Na.forEach((i,t)=>{i.position.set(le+(t?5.2:-5.2),.12,5),i.rotation.y=t?-.12:.12,i.sq=new cn(0,240,10),i.in=[],Pe.add(i)});var as=new Ot().add(Ht(13,1,1.05,.1,2),16765149,{rough:.45}).add(Ht(13.05,.16,1.1,.07,2),16777215,{p:[0,.45,0],rough:.4}).mesh({ao:.2});as.position.set(le,1.4,1.62);as.visible=!1;Pe.add(as);var en=new Ta;Pe.add(en.g,...en.ropes);var xi=[mr(si,1),mr(mi,-1)];xi.forEach(i=>{i.visible=!1,i.castShadow=!1,i.scale.setScalar(1.15),Pe.add(i)});var te={x:0,zoom:1.3,y:3.95,shake:0,w:1,h:1},sd=.225;function pd(){let i=te.w/te.h,t=Math.tan(oi.fov*vt/360),e=Pt(10.1/2/t,14.2/2/(t*i))*te.zoom,n=te.shake*tt(ke*61)*.12,s=te.shake*Wt(ke*53)*.12;oi.position.set(te.x+n,te.y+tt(sd)*e+s,1.3+Wt(sd)*e),oi.lookAt(te.x+n,te.y+s,1.3),oi.updateMatrixWorld(),Mi.position.set(te.x-6.5,15,13.5),Mi.target.position.set(te.x,3.2,.5)}var Kr=1,Lh=9;function $r(){te.w=window.innerWidth,te.h=window.innerHeight,Kr=Vt(window.devicePixelRatio||1,2,xn(43e5/(te.w*te.h)),Lh),zn.setPixelRatio(Kr),zn.setSize(te.w,te.h),oi.aspect=te.w/te.h,oi.updateProjectionMatrix()}var rd=new ma,od=new st,ad=new $n(new I(0,0,1),0),cd=new I,Ra=new I;function We(i,t,e){return od.set(i/te.w*2-1,1-t/te.h*2),rd.setFromCamera(od,oi),ad.constant=-e,rd.ray.intersectPlane(ad,cd)||cd}function zh(i,t,e){return Ra.set(i,t,e).project(oi),Ra.set((Ra.x*.5+.5)*te.w,(.5-Ra.y*.5)*te.h,0)}var md=()=>Vt(te.h/10.1,te.w/14.2),Re=i=>Zt((i-te.x)/7,-1,1),ke=0,fe="door",Bh=0,q={trip:0,fill:0,cap:8,order:[],first:null,last:null,air:0,combo:0,comboT:0,splits:0,stretches:0,bigs:0,lifts:0,chords:0,bursts2:0,helped:0,duoT:99,idle:0,noHold:9,showerT:0},fn=[],_r=[],Ve=[],nn=new Map,ai=i=>{fe=i,Bh=0,q.idle=0,Oi()},gd=()=>q.duoT<16,vr=class{constructor(t,e="whole"){this.name=t,this.half=e==="half",this.big=e==="big",this.def=this.big?Sa[t]:_n[t],this.mesh=new de(this.big?wa(t):Fn(t,this.half),Xn),this.mesh.castShadow=this.mesh.receiveShadow=!0,this.sq=new cn(0,300,13),this.size=1,this.state="shelf",this.age=0,this.ptr=null,Pe.add(this.mesh),fn.push(this)}get weight(){return this.big?3:this.half?.6:1}body(){if(!this.b){let t=this.big?[[0,0,0,.95]]:this.def.sph;this.b=Xt.add({sph:t,s:this.half?.78:1,mass:this.big?5:0}),this.b.good=this;let e=this.mesh;Object.assign(this.b,{x:e.position.x,y:e.position.y,z:e.position.z,qx:e.quaternion.x,qy:e.quaternion.y,qz:e.quaternion.z,qw:e.quaternion.w}),Xt.place(this.b)}return this.b}drop(){this.b&&Xt.remove(this.b),this.b=null}kill(){this.drop(),this.mesh.removeFromParent();let t=fn.indexOf(this);t>=0&&fn.splice(t,1)}glow(t){this.mesh.material=t?Oh:this.sparkle?dd:Xn}},yr=wh.map(i=>({...i,name:null,front:null,stock:[],wait:0})),xd=(i,t)=>i.rotation.set(t.tilt||0,t.turn||0,t.lean||0);function ay(i){let t;if(i)t=["berry","donut","apple","cake","banana","milk","carrot","bread","orange","onigiri"];else{let e={};for(let s of Ma([...Xr]))(e[_n[s].kin]||=[]).push(s);let n=Object.values(e).map(s=>s.pop());t=Ma([...n,...Ma(Object.values(e).flat()).slice(0,10-n.length)])}yr.forEach((e,n)=>{e.front&&(e.front.kill(),e.front=null),e.stock.forEach(r=>r.removeFromParent()),e.name=t[n];let s=_n[e.name];e.stock=[-.52,.52].map(r=>{let o=new de(Fn(e.name,!1),Xn);return o.position.set(e.x+r,e.y+s.bot,-.42),xd(o,s),o.castShadow=o.receiveShadow=!0,o.scale.setScalar(.92),Pe.add(o),o}),_d(e,i?0:.2+n*.05)})}function _d(i,t=0){let e=new vr(i.name),n=e.def;e.slot=i,i.front=e,e.home=ln(i.x,i.y+n.bot,i.z),e.mesh.position.set(i.x,i.y+n.bot,-.4),xd(e.mesh,n),e.ready=!1,e.size=.01,re(.34,s=>{e.size=Et(.4,1,s),e.state==="shelf"&&(e.mesh.position.z=Et(-.4,i.z,Vt(1,s)))},{delay:t,ease:fr,done:()=>e.ready=!0})}function Fa(i){i.slot&&(i.slot.front=null,i.slot.wait=.45,i.slot=null)}function La(i,t){i.state="held",i.ptr=t,i.heldT=0,i.moved=!i.slot,i.glow(!0),i.sq.v-=5,t.kind="item",t.obj=i;let e=i.body();e.held=!0,e.ghost=!1,e.vx=e.vy=e.vz=0,Ct.pickup(i.def.note,Re(e.x))}function vd(i){let t=i.body(),e=1.22,n=.62,s=Xt.g*n;Fa(i),i.state="free",i.ptr=null,i.glow(!1),t.held=!1,t.air=!0,t.gs=n,t.out=t.z-t.R>1.5,t.vx=Zt(-t.x*.06+gt(-.35,.35),-.8,.8),t.vz=(ae-t.z)/e,t.vy=(1.9-t.y-.5*s*e*e)/e,t.wx=gt(-3,3),t.wy=gt(-2,2),t.wz=gt(-3.4,3.4),Ct.toss(Re(t.x))}function cy(i,t,e){if(i.state!=="held")return;if(i.slot&&!i.moved){vd(i);return}let n=i.b;Fa(i),i.state="free",i.ptr=null,i.glow(!1),n.held=!1,n.air=!0,n.out=!0,n.gs=.8;let s=Ni(n.vx,n.vy)||1,r=Vt(1,8/s)*(e?.2:.75);n.vx*=r,n.vy*=r,n.vz=0,n.wz=-n.vx*.7,Ct.toss(Re(n.x))}var Ge=2.75;function ly(i,t){let e=i.b,n=i.ptr;i.heldT+=t,!i.moved&&Ni(n.x-n.sx,n.y-n.sy)>15&&(i.moved=!0,Fa(i));let s,r,o;if(i.moved){let l=We(n.x,n.y,Ge);s=Zt(l.x,-6,6),r=Zt(l.y+.28,.55,8.6),o=Ge,ge(s-Xt.bk.x)<Qt.hw+Xt.bk.d+.3&&r<Qt.rim+.75&&(r=Qt.rim+.75)}else s=i.home.x,r=i.home.y+.12,o=i.home.z+.55;let a=Vt(26,.9/t);e.vx=(s-e.x)*a,e.vy=(r-e.y)*a,e.vz=(o-e.z)*a;let c=Ni(e.vx,e.vy,e.vz);c>60&&(e.vx*=60/c,e.vy*=60/c,e.vz*=60/c),Ua.setFromEuler(kh.set((i.def.tilt||0)*.5,i.half?.2:(i.def.turn||0)*.7,Zt(-e.vx*.03,-.5,.5)+(i.def.lean||0)*.4)),_i.set(e.qx,e.qy,e.qz,e.qw).slerp(Ua,1-Math.exp(-11*t)),e.qx=_i.x,e.qy=_i.y,e.qz=_i.z,e.qw=_i.w,e.wx=e.wy=e.wz=0}var Ua=new gn,_i=new gn,kh=new on,yd=i=>new or({color:i,emissive:i.clone().multiplyScalar(.3)}),Md=()=>new ts(1,1,1,14,12,!0).rotateZ(vt/2);function hy(i,t,e){i.state="pair",Fa(i),i.moved=!0,i.ptr=null,i.glow(!0),i.b.held=!0,t.kind=e.kind="pair";let n=We(t.x,t.y,Ge).clone(),s=We(e.x,e.y,Ge).clone(),r={g:i,a:t,b:e,d0:Pt(.25,n.distanceTo(s)),k:0,halves:null,strand:null,id:++uy};t.obj=e.obj=r,_r.push(r),i.sq.v+=6,Ct.wobble(Re(i.b.x))}var uy=0,fy=2.1;function dy(i,t){let{g:e,a:n,b:s}=i,r=We(n.x,n.y,Ge).clone(),o=We(s.x,s.y,Ge).clone();r.y+=.2,o.y+=.2;let a=o.clone().sub(r),c=Pt(.001,a.length());a.divideScalar(c);let l=Pt(0,c-i.d0);i.k=Zt(l/fy);let u=r.clone().add(o).multiplyScalar(.5),h=e.b;if(h.vx=(u.x-h.x)*20,h.vy=(Pt(.6,u.y)-h.y)*20,h.vz=(Ge-h.z)*20,i.k>.05&&!i.halves){i.halves=[0,1].map(()=>{let d=new de(e.big?wa(e.name):Fn(e.name,!0),Oh);return d.castShadow=!0,Pe.add(d),d});let f=new Bt(e.def.col).lerp(new Bt(16774364),.8);i.strand=new de(Md(),yd(f)),i.base=i.strand.geometry.attributes.position.array.slice(),Pe.add(i.strand)}if(i.halves){let f=i.k>.03;e.mesh.visible=!f,i.strand.visible=f;let d=.24+l*.56,p=i.k*.05;i.halves.forEach((b,v)=>{let y=v?1:-1;b.visible=f,b.position.set(h.x+a.x*d*y+gt(-p,p),h.y+a.y*d*y+gt(-p,p),Ge),b.rotation.set(0,.12*y,a.x*-.25*y*i.k),b.scale.set(1+.12*i.k,1-.08*i.k,1)});let x=i.strand.geometry.attributes.position,g=x.array,m=d*2;for(let b=0;b<g.length;b+=3){let v=i.base[b]*2,y=Et(.44,.4,i.k)*(1-.72*xn(i.k)*(1-v*v*v*v));g[b]=i.base[b]*m,g[b+1]=i.base[b+1]*y+tt(v*5+ke*30)*.025*i.k,g[b+2]=i.base[b+2]*y*.6}x.needsUpdate=!0,i.strand.geometry.computeVertexNormals(),i.strand.position.set(h.x,h.y,Ge-.3),i.strand.rotation.z=ya(a.y,a.x),f&&Ct.stretch(i.k,i.id,Re(h.x))}i.k>=1&&py(i,a)}function Uh(i,t){let e=_r.indexOf(i);e>=0&&_r.splice(e,1),i.halves&&i.halves.forEach(n=>n.removeFromParent()),i.strand&&(i.strand.removeFromParent(),i.strand.geometry.dispose(),i.strand.material.dispose()),i.g.mesh.visible=!0,t&&(i.g.state="free",La(i.g,t),i.g.moved=!0,i.g.sq.v+=9*(.3+i.k),Ct.boing(Re(i.g.b.x)))}function py(i,t){let{g:e,a:n,b:s}=i,r=e.b.x,o=e.b.y;Uh(i),[n,s].forEach((a,c)=>{let l=c?1:-1,u=new vr(e.name,"half");if(u.mesh.position.set(r+t.x*l*.95,o+t.y*l*.95,Ge),u.state="free",u.moved=!0,nn.has(a.id))La(u,a),u.moved=!0;else{let h=u.body();h.vx=l*2,h.vy=4}u.sq.v+=10}),e.kill(),q.splits++,Ct.split(Re(r)),oe.stars(r,o,Ge,10,0,5.5),oe.hearts(r,o,Ge,6),oe.halo(r,o,Ge+.5,16777215,.5,3,.4),te.shake=.5,kt.cheer(1.2),Ve.forEach(a=>a.c.cheer(1))}var Je=[],qn=new cn(0,170,11),Oa=new cn(0,260,11),xr=0;function my(i){if(Je.length>=2){i.kind="none";return}i.kind="basket";let t=We(i.x,i.y,ae+1);if(i.wx=t.x,i.off=Xt.bk.x-t.x,Je.push(i),Je.length===2){let[e,n]=Je;e.wx=We(e.x,e.y,ae+1).x,q.sep0=ge(e.wx-n.wx),q.str0=Xt.bk.d,q.mid0=Xt.bk.x-(e.wx+n.wx)/2,Ct.boing(Re(Xt.bk.x))}Oa.v-=1.6,Ct.touch(Re(Xt.bk.x))}function gy(i){let t=Je.indexOf(i);if(!(t<0)){if(Je.splice(t,1),Je.length){let e=Je[0];e.off=Xt.bk.x-We(e.x,e.y,ae+1).x,Xt.bk.d>.35&&(Ct.boing(Re(Xt.bk.x)),Dh(1.2+Xt.bk.d*1.6))}else Xt.bk.d>.35&&(Ct.boing(Re(Xt.bk.x)),Dh(1+Xt.bk.d*1.4));xr=0}}function Dh(i){for(let t of fn)t.b&&t.b.inB&&(t.b.vy+=i*gt(.6,1.2),t.b.wx+=gt(-2,2),t.b.wz+=gt(-2,2));Oa.v-=i*.7}function xy(i){let t=Xt.bk,e=fn.some(h=>h.big&&(h.state==="in"||h.state==="lift")),n=t.x,s=Pt(e?.92:0,Zt((q.order.length+(e?3:0)-10)*.13,0,1.7)),r=0,o=30;if(Je.length===2){let[h,f]=Je,d=We(h.x,h.y,ae+1).x,p=We(f.x,f.y,ae+1).x;s=Zt(q.str0+(ge(d-p)-q.sep0)/2,s,2.5),n=(d+p)/2+q.mid0,r=20,q.noHold=0,t.d>.25&&Ct.stretch(Zt(t.d/2.4),"b",Re(t.x)),t.d>.8?xr+=i:xr=0,xr>.22&&Ry()}else if(Je.length===1){let h=Je[0];n=We(h.x,h.y,ae+1).x+h.off,r=20,q.noHold=0}else if(ue.push)n=ue.pushX,r=6,o=7;else{q.noHold+=i;let h=yy(i);h!==null&&(n=h,r=7,o=gd()?2.6:5.2)}let a=4.3-t.d;n=Zt(n,-a,a);let c=Zt((n-t.x)*r,-o,o);Je.length===0&&(c=ur(t.vx,c,9,i));let l=230*i;c=Zt(c,t.vx-l,t.vx+l),t.ax=(c-t.vx)/i,t.vx=c,qn.to=s;let u=qn.x;qn.step(i),qn.x<-.12&&(qn.x=-.12,qn.v*=-.4),t.d=u,t.vd=(qn.x-u)/i}function _y(i){let t=Xt.bk;t.x+=t.vx*i;let e=Oa.step(i);yn.setStretch(Pt(-.12,t.d)),yn.g.position.set(t.x,0,ae),yn.g.scale.set(1-e*.25,1+e*.6,1-e*.25),yn.g.rotation.z=Zt(-t.vx*.006,-.12,.12);for(let n of yn.wheels)n.rotation.z=-t.x/.25}function za(i){let t=i.b,e=Xt.bk;t.inB=!0,t.vx=(t.vx-e.vx)*.35,t.vz*=.3,t.gs=1,i.state="in",q.fill+=i.weight;let n=i.big?i.def.mini:i.name;q.first||(q.first=n),q.last=n,q.order.push(i),Sd(),t.air&&!i.scooped&&Je.length?(q.combo++,q.comboT=3.2,q.air++,i.sparkle=!0,i.glow(!1),Ct.catch(q.combo,Re(t.x)),oe.stars(t.x,Qt.rim+.9,ae+.8,5+Vt(8,q.combo),0,3.6+Vt(3,q.combo*.4)),q.combo%3===0&&(Ve.forEach(r=>r.c.cheer(1)),kt.cheer(1.4),Ct.yip(Re(kt.root.position.x)),oe.hearts(t.x,Qt.rim+.8,ae+.8,4))):(Ct.scoop(Re(t.x)),oe.stars(t.x,Qt.rim+.7,ae+.8,3,16777215,2.6)),t.air=!1,Oa.v-=i.big?5:1.9,i.big&&(q.bigs++,Cy(Xt.bk.x)),q.fill>=q.cap&&fe==="shop"&&Iy()}function Da(i){let t=i.b,e=t.x-Xt.bk.x,n=t.y,s=t.z,r=gt(-.55,.55)*(Qt.hw+Xt.bk.d*.8);i.state="hop",i.scooped=!0,t.ghost=!0,i.sq.v+=6,re(.46,o=>{i.b&&(t.x=Xt.bk.x+Et(e,r,o),t.z=Et(s,ae+gt(-.01,.01),o),t.y=Et(n,Qt.rim+1.05,o)+tt(o*vt)*.9,Xt.spin(t,.1,0,.16),Xt.place(t))},{done:()=>{!i.b||fe==="door"||(t.ghost=!1,t.vx=Xt.bk.vx,t.vy=-1.5,t.vz=0,za(i))}})}function vy(i){let t=Xt.bk,e=Qt.hw+t.d,n=0;for(let s of[...fn]){s.age+=i;let r=s.b;if(!r||s.state!=="free"||r.held)continue;let o=ge(r.x-t.x);if(r.vy<1.2&&r.y<Qt.rim+1.25&&r.y>Qt.rim-.15&&o<e+.32&&ge(r.z-ae)<Qt.hd+.42){za(s);continue}r.air&&r.vy<0&&r.y>Qt.rim&&o<e+1.15&&(r.vx+=Hr(t.x-r.x)*9*i,r.vz+=(ae-r.z)*5*i),(!r.air||r.y<Qt.rim-.15)&&(n++,o<e+r.R*.55+.1&&r.y<Qt.rim&&r.out&&Da(s))}if(n>7){let s=fn.filter(r=>r.state==="free"&&r.b&&!r.b.air).sort((r,o)=>o.age-r.age)[0];s&&Da(s)}}var rs=new de(Fn("berry",!1),Xn);rs.castShadow=!0;rs.visible=!1;kt.head.add(rs);var bd=new cn(1,260,9),Rh=null;function Sd(){let i={},t=null;for(let n of q.order){let s=n.big?n.def.mini:n.name;i[s]=(i[s]||0)+(n.big?1.5:1)}for(let n in i)(!t||i[n]>i[t]||i[n]===i[t]&&n===Rh)&&(t=n);if(t===Rh||(Rh=t,rs.visible=!!t,!t))return;let e=_n[t];rs.geometry=Fn(t,!1),rs.position.set(0,.73+e.bot*.56,0),rs.rotation.set(-.08,(e.turn||0)*.6,.1),bd.x=.2,oe.stars(kt.root.position.x,kt.root.position.y+1.7,kt.root.position.z+.5,5,16777215,2.4)}var ld=-1,gr=-3;function yy(){if(fe!=="shop"||q.noHold<.7)return null;let i=null,t=1e9;for(let e of fn){if(e.state!=="free"||!e.b)continue;let n=e.b;if(n.air){let s=n.y-20+ge(n.x-Xt.bk.x)*.3;s<t&&(t=s,i=n.x+n.vx*.3)}else{let s=ge(n.x-Xt.bk.x);s<t&&(t=s,i=n.x)}}return i}function My(i){rs.scale.setScalar(.56*Pt(.05,bd.step(i)));let t=kt,e=t.root,n=Xt.bk;if(t.busy){t.update(i);return}if(fe==="shop"||fe==="full"){let s=Je.length===0&&ge(n.vx)>.35;ge(n.vx)>.6&&(ld=-Hr(n.vx));let r=ld;n.x+r*3.4<-6.2&&(r=1),n.x+r*3.4>6.2&&(r=-1);let o=Qt.hw+n.d+(s?.72:1.15),c=Zt(n.x+r*o,-6.3,6.3)-gr,l=Zt(c*7,-11,11);gr+=l*i,t.walk=ur(t.walk,Vt(1,ge(l)/2.2),12,i);let u=s?-r*1.25:ge(l)>1?Hr(l)*1.2:-r*.5;e.rotation.y=ur(e.rotation.y,u,9,i),e.position.set(gr,0,ae+1),t.look=Zt((n.x-gr)*.05,-.3,.3)}t.update(i)}var Ft=null;function by(){Ft&&Ft.g.state==="top"&&Ft.g.kill();let i=Object.keys(Sa)[q.trip%3],t=new vr(i,"big");t.state="top",t.mesh.position.set(0,ss+(i==="cake"?.95:.97),.25),i==="donut"&&(t.mesh.rotation.x=-.12),Ft={g:t,gave:!1,wob:new cn(0,90,4),hands:[],lifts:0},t.size=.01,re(.6,e=>t.size=e*.94,{ease:fr,delay:.3})}function Sy(){Ft.wob.v+=gt(1.6,2.2)*(Math.random()<.5?-1:1),Ct.wobble(0),q.wantLift=1,!Ft.gave&&Ft.g.state==="top"&&(Ft.gave=!0,je(.35,()=>{fe==="shop"&&wd(Ft.g.def.mini,Ft.g.mesh.position,0)}))}var wy=()=>Ft&&(Ft.g.state==="top"||Ft.g.state==="free"||Ft.g.state==="lift");function Ey(i){i.used=!0;let t=Ft.hands;if(t.length>=2)return;if(i.kind="big",t.push(i),t.length===1){Sy(),Ft.g.b&&(Ft.g.b.vx+=(Ft.g.b.x>We(i.x,i.y,Ge).x?1:-1)*1.6);return}let e=Ft.g,n=We(t[0].x,t[0].y,Ge).clone(),s=We(t[1].x,t[1].y,Ge).clone();e.state==="top"&&(e.mesh.rotation.z=0);let r=e.body();r.held=!0,r.out=!0,r.vx=r.vy=r.vz=0,e.state="lift",Ft.off=ln(e.mesh.position.x-(n.x+s.x)/2,e.mesh.position.y-(n.y+s.y)/2,0),Ft.lifts++,q.lifts++,Oi(),Ct.boing(Re(r.x)),Ve.forEach(o=>o.c.cheer(2)),kt.cheer(2),oe.stars(r.x,r.y,Ge+.6,8)}function Ty(i){let{g:t,hands:[e,n],off:s}=Ft,r=t.b,o=We(e.x,e.y,Ge).clone(),a=We(n.x,n.y,Ge).clone();s.multiplyScalar(Math.exp(-4*i));let c=Zt((o.x+a.x)/2+s.x,-5.4,5.4),l=Zt((o.y+a.y)/2+s.y+.15,1,8);ge(c-Xt.bk.x)<Qt.hw+Xt.bk.d+.4&&(l=Pt(l,Qt.rim+1.25)),r.vx=Zt((c-r.x)*11,-20,20),r.vy=Zt((l-r.y)*11,-20,20),r.vz=(Ge-r.z)*9;let u=o.x<a.x?ya(a.y-o.y,Pt(.6,a.x-o.x)):ya(o.y-a.y,Pt(.6,o.x-a.x));Ua.setFromEuler(kh.set(0,0,Zt(u,-.9,.9)+tt(ke*9)*.03)),_i.set(r.qx,r.qy,r.qz,r.qw).slerp(Ua,1-Math.exp(-9*i)),r.qx=_i.x,r.qy=_i.y,r.qz=_i.z,r.qw=_i.w,r.wx=r.wy=r.wz=0}function Ay(i){let t=Ft.hands.indexOf(i);if(t<0)return;Ft.hands.splice(t,1);let e=Ft.g;if(e.state!=="lift")return;let n=e.b;e.state="free",n.held=!1,n.air=!0,n.gs=1,n.vx=Zt(n.vx,-6,6),n.vy=Zt(n.vy,-4,5),n.vz=0,n.wz=t===0?-2:2,Ft.hands.length=0,Ct.toss(Re(n.x))}function Cy(i){qn.v+=5,Dh(4.2),te.shake=1.4,Ct.bigLand(),oe.dust(i-1.6,.1,ae+1,8,1.8),oe.dust(i+1.6,.1,ae+1,8,1.8),oe.stars(i,Qt.rim+1.2,ae+1,14,0,7),oe.hearts(i,Qt.rim+1.4,ae+1,6),Ve.forEach(t=>t.c.cheer(2)),kt.cheer(2);for(let t of fn)t.state==="free"&&t.b&&!t.b.held&&(t.b.vy+=gt(3,5),t.b.vx+=gt(-1.5,1.5))}function wd(i,t,e){let n=new vr(i);n.mesh.position.set(t.x,t.y,1.75),n.state="free";let r=n.body();r.out=!0,r.air=!0,r.gs=.6;let o=1.25,a=Xt.g*r.gs;return r.vx=(e===void 0?0:Zt(e-t.x,-5,5))/o,r.vz=(ae-1.75)/o,r.vy=(1.9-t.y-.5*a*o*o)/o,r.wz=gt(-4,4),r.wx=gt(-3,3),n.size=.3,re(.25,c=>n.size=Et(.3,1,c)),Ct.toss(Re(t.x)),n}function Ry(){fe==="shop"&&(xr<90&&(xr=100,q.stretches++,Oi()),Ft&&Ft.g.state==="top"?Py():Ft&&Ft.g.state==="free"&&Da(Ft.g),ke-q.showerT>7&&Ve.length&&(q.showerT=ke,Ve.forEach((i,t)=>je(.25+t*.13,()=>{fe==="shop"&&Hh(i,!0)}))))}function Py(){let i=Ft.g,t=i.mesh,e=t.position.x,n=t.position.y,s=t.position.z;i.state="fly",Ft.hands.length=0,Ve.forEach(r=>r.c.cheer(2)),kt.cheer(2),Ct.roll(),re(.3,r=>i.sq.x=-.22*tt(r*vt)),re(1,r=>{t.position.set(Et(e,Xt.bk.x,he(r)),Et(n,Qt.rim+1,r*r)+tt(Vt(1,r*1.25)*vt)*.7,Et(s,ae,he(Vt(1,r*1.4)))),t.rotation.z=r*Me*(Ft.g.name==="cake"?1:-1)*he(r)},{delay:.28,done:()=>{t.rotation.set(0,0,0);let r=i.body();r.out=!0,r.air=!0,r.vy=-5,za(i)}})}var Ed=i=>{let t=i%2?1:-1,e=ui(i/2);return ln(t*(1.72+e*1.02),ss+.1,.5+e%2*.15)},Td="o05-friends",Vh=.8,Ad=(i=[])=>{try{localStorage.setItem(Td,JSON.stringify([...Ve.map(t=>t.d),...i].slice(-10)))}catch{}};function Cd(i,t){t=t||new is(i.kin,Vh).dress(i.hat,i.hold,i.gem);let e={d:i,c:t,cool:0};return Ve.push(e),Pe.add(t.root),e}function Nh(){Ve.forEach((i,t)=>{i.c.root.position.copy(Ed(t)),i.c.root.rotation.set(0,0,0),i.c.root.scale.setScalar(Vh)})}function Hh(i,t){i.cool=2.6,i.c.cheer(1),i.c.hop(1.2),t||Ct.friend(Ve.indexOf(i),Re(i.c.root.position.x));let e=i.c.root.position;re(.35,n=>i.c.in.position.y=tt(n*vt)*.7,{done:()=>i.c.in.position.y=0}),wd(i.d.hat,ln(e.x,e.y+1.1,e.z),t?Xt.bk.x+gt(-1.5,1.5):e.x*.75+gt(-.6,.6))}var Qe=[];function Iy(){ai("full"),Ct.full(),oe.confetti(Xt.bk.x,Qt.rim+1.4,ae+.6,34,5),kt.cheer(2),Ve.forEach(i=>i.c.cheer(2)),Rd(),je(.25,()=>fn.filter(i=>i.state==="free").forEach((i,t)=>je(t*.06,()=>{i.state!=="free"||!i.b||(q.order.length<21?Da(i):(oe.stars(i.b.x,i.b.y,i.b.z,5),i.kill()))}))),je(1.45,Ly)}function Rd(){for(let i of nn.values())zd(i,!0)}function Ly(){ai("go");for(let e of fn)(e.state==="free"||e.state==="hop")&&(e.b.inB||za(e));Je.length=0,Qe=q.order.slice();for(let e of Qe)kd(e,0),e.state="ride",e.drop(),yn.g.attach(e.mesh);let i=Xt.bk.x,t=le-8.6;kt.busy=!0,kt.cheer(3),En.wave=3,re(1.75,e=>{let n=Et(i,t,e);Xt.bk.x=n,yn.g.position.set(n,ge(tt(e*22))*.05,ae);for(let s of yn.wheels)s.rotation.z=-n/.25;kt.root.position.set(n-Qt.hw-Xt.bk.d-.72,0,ae+.6),kt.root.rotation.y=1.3,kt.walk=1,te.x=Et(0,le,he(e*1.02))},{ease:he,done:Uy})}function Uy(){ai("line");let i=yn.g,t=i.position.x;te.x=le,kt.walk=0,re(.5,e=>{kt.root.position.set(Et(t-2.4,le-2.9,e),Et(0,.82,e)+tt(e*vt)*.8,Et(ae+.6,5,e)),kt.root.rotation.y=Et(1.3,.5,e)},{done:()=>kt.busy=!1}),Ct.toss(-.6),re(.75,e=>{i.position.set(Et(t,le,e),Et(0,5.2,e)+tt(e*vt)*1.6,Et(ae,2.3,e)),i.rotation.z=-vt*he(Zt((e-.35)/.65))},{done:Dy})}function Dy(){let i={};Qe.forEach(l=>{let u=l.big?l.def.mini:l.name;i[u]=(i[u]||0)+(l.big?1.5:1)}),q.cnt=i;let t=l=>{let u=l.big?l.def.mini:l.name;return-i[u]*100+_n[u].note+(l.big?-.5:0)},e=Qe.slice().sort((l,u)=>t(l)-t(u)),n=l=>l.big?1.9:1,s=e.reduce((l,u)=>l+n(u),0),r=s>10.5,o=[[],[]];if(r){let l=0;for(let u of e)(l<s/2?o[0]:o[1]).push(u),l+=n(u)}else o[0]=e;as.visible=r,r&&re(.3,l=>{as.position.y=Et(1.4,2.62,l),En.root.position.y=Et(1.35,2.25,l)},{ease:fr}),Qe=[],o.forEach((l,u)=>{let h=l.reduce((p,x)=>p+n(x),0),f=Vt(1.36,12.3/Pt(1,h)),d=le-h*f/2;l.forEach(p=>{d+=n(p)*f/2;let x=p.big?p.name==="cake"?.95:1:p.def.bot;p.size=p.big?.95:Vt(1,f/1.12),p.to=ln(d,(r&&u===1?3.14:2.1)+x*p.size,r?u?1.62:3:2.5),d+=n(p)*f/2,Qe.push(p)})}),yn.g.updateMatrixWorld(!0),Qe.forEach((l,u)=>{Pe.attach(l.mesh),l.mesh.scale.setScalar(1),l.state="line";let h=l.mesh.position.clone(),f=l.mesh.quaternion.clone(),d=new gn().setFromEuler(kh.set(l.big?0:l.def.tilt||0,l.half?.15:l.big?0:(l.def.turn||0)*.8,l.big?0:(l.def.lean||0)*.5)),p=ln(gt(-3,3),gt(.8,2),0);re(.62,(x,g)=>{l.mesh.position.lerpVectors(h,l.to,x).addScaledVector(p,tt(g*vt)*.8),l.mesh.quaternion.slerpQuaternions(f,d,he(g*1.1))},{delay:.08+u*.055,ease:x=>x*x*(2-x),done:()=>{l.sq.v-=5,Ct.bump(3+gt(3),Re(l.to.x)),oe.dust(l.to.x,l.to.y-.5,l.to.z+.3,2,.8)}})}),oe.confetti(le,5.2,2.6,20,5);let a=yn.g,c=Qe.length;re(.6,l=>{a.position.y=5.2+l*6},{delay:.35+c*.055,ease:l=>l*l,done:()=>a.visible=!1}),En.cheer(1.5),je(.75+c*.055,()=>{ai("scan"),q.scanN=0,q.scanT=-9,q.scanWho=null}),yi.lamps.forEach(l=>l.material=yi.mat[0])}function Pd(i,t){if(i.state!=="line")return;i.state="bag",q.idle=0;let e=q.scanN++,n=t&&q.scanWho!==null&&q.scanWho!==t.id&&ke-q.scanT<.26;q.scanWho=t?t.id:null,q.scanT=ke,n&&(q.chords++,oe.rainbow(i.to.x,i.to.y,i.to.z+.8),En.cheer(1),kt.cheer(.8)),Ct.beep(e,Re(i.to.x),n),oe.halo(i.to.x,i.to.y,i.to.z+.7,n?16777215:16736147,.45,1.6,.4),oe.stars(i.to.x,i.to.y,i.to.z+.4,n?9:4,n?0:16769884,3.4),En.nod.v+=4.5,i.glow(!0);let s=ui(q.scanN/Qe.length*10+.001);yi.lamps.forEach((p,x)=>{x<s&&p.material!==yi.mat[1]&&(p.material=yi.mat[1])});let r=t?t.x>te.w/2?1:0:i.to.x>le?1:0,o=Na[r],a=o.in.length;o.in.push(i),i.bag=o;let c=i.mesh.position.clone(),l=ln(o.position.x+(a*.618%1-.5)*1.15,o.position.y+1.62+Vt(a,7)*.09,o.position.z+(a*.382%1-.5)*.5),u=gt(-1,1)*2.4,h=i.mesh.rotation.z,f=i.size,d=i.big?.8:.86;re(.13,p=>i.mesh.position.y=c.y+p*.35),re(.55,p=>{i.mesh.position.set(Et(c.x,l.x,p),Et(c.y+.35,l.y,p)+tt(p*vt)*2.1,Et(c.z,l.z,p)),i.mesh.rotation.z=h+u*p*.35,i.size=Et(f,d,p)},{delay:.13,done:()=>{if(i.glow(!1),o.sq.v-=3.4,Ct.bag(Re(o.position.x)),o.in.length>7){let p=o.in[o.in.length-8];p.mesh.visible=!1}q.scanN>=Qe.length&&!q.paid&&Qe.every(p=>p.state==="bag")&&(q.paid=!0,je(.45,Ny))}})}function Ny(){ai("pay"),Ct.drawer(),re(.35,i=>yi.drawer.position.z=.14+i*1,{ease:fr}),re(.4,i=>yi.drawer.position.z=1.14-i,{delay:1.8});for(let i=0;i<16;i++)oe.star.spawn({x:le+4.4+gt(-.6,.6),y:2.9,z:1.6,vx:gt(-3,2),vy:gt(4,8),vz:gt(0,2),g:-12,drag:.6,s:gt(.13,.2),life:gt(.8,1.3),flat:!0,col:16765503});En.cheer(2),as.visible&&re(.4,i=>{as.position.y=Et(2.62,1.4,i),En.root.position.y=Et(2.25,1.35,i)},{delay:.2,done:()=>as.visible=!1}),je(.9,Fy)}var zi=[new cn(0,90,11),new cn(0,90,11)],Se={y:14,vy:0,on:!1,open:0,tilt:new cn(0,60,5),solo:0,tries:0,done:!1,ropeUp:1},vn={x:4.15,y:4.75,z:4.1,run:1.7};function Fy(){ai("ball"),Object.assign(Se,{on:!0,open:0,wait:0,solo:0,tries:0,done:!1}),en.half.forEach(i=>i.rotation.z=0),re(.95,i=>{Se.y=Et(12.5,6.55,i),Se.ropeUp=1-i},{ease:hh}),Ct.roll()}function Oy(i){let t=Se.on;if(en.g.visible=t,en.ropes.forEach(r=>r.visible=t&&!Se.done),!t)return;let e=0;zi.forEach((r,o)=>{let a=[...nn.values()].find(c=>c.kind==="rope"&&c.obj===o);if(a){let c=We(a.x,a.y,vn.z);r.to=Zt(a.p0+(a.wy-c.y)/vn.run,0,1.08),r.k=420,r.c=32,e++,r.x>.08&&Ct.creak(r.x,o?.6:-.6)}else q.dogRope===o?(r.to=1,r.k=120,r.c=14):(r.to=0,r.k=90,r.c=7);r.step(i)});let n=zi[0].x,s=zi[1].x;if(Se.tilt.to=Se.done?0:(n-s)*.42,Se.tilt.step(i),en.g.position.set(le,Se.y-(n+s)*.12,2.6),en.g.rotation.z=Se.tilt.x+tt(ke*1.4)*.03,!Se.done){if(en.half[0].rotation.z=-n*.2-Pt(0,Vt(n,s))*.1,en.half[1].rotation.z=s*.2+Pt(0,Vt(n,s))*.1,(n>.35||s>.35)&&Math.random()<i*14){let r=n>s?-1:1;oe.conf.spawn({x:le+r*.4+gt(-.3,.3),y:Se.y-.9,z:3.2,vx:gt(-.6,.6),vy:-.5,g:-3,drag:1.5,s:gt(.1,.17),life:1.8,col:ns(Ah)})}n>.62&&s>.62&&fe==="ball"?hd(q.dogRope===null):fe==="ball"&&e===0&&(Se.wait+=i)>9?(q.dogRope===null&&Fh(1),Se.wait>17&&hd(!1)):e===1&&Pt(n,s)>.5&&(Se.solo+=i,Se.solo>1.15&&q.dogRope===null&&Fh(n>s?1:0))}en.ropes.forEach((r,o)=>{let a=r.side,c=le+a*vn.x,l=Se.ropeUp*5,u=vn.y-zi[o].x*vn.run+l+tt(ke*2+o)*.04,h=9+l;r.wheel.position.set(c,h,vn.z),r.wheel.rotation.z=zi[o].x*5,r.grip.position.set(c,u,vn.z),r.grip.rotation.z=tt(ke*2.2+o*2)*.05,Th(r.cord,ln(c,u+.55,vn.z),ln(c,h,vn.z)),Th(r.link,ln(c,h+.2,vn.z),ln(le+a*1,Se.y+.4,2.6));let f=q.idle>1.2?Pt(0,tt(ke*4))*.22:0;r.mt.position.y=-.15-f,r.mt.visible=![...nn.values()].some(d=>d.kind==="rope"&&d.obj===o)})}function Fh(i){q.dogRope=-1,q.helped++;let t=kt,e=t.root,n=e.position.x,s=le+(i?1:-1)*vn.x;t.busy=!0,t.walk=1,Ct.yip(Re(s)),re(.55,r=>{e.position.set(Et(n,s,r),.82*(1-r)+tt(r*vt)*.5,5.3),e.rotation.y=Hr(s-n)*1.2},{done:()=>{re(.34,r=>e.position.set(s,r*3+tt(r*vt)*.7,Et(5.3,vn.z+.5,r)),{done:()=>{q.dogRope=i,t.walk=.6,e.rotation.y=0,t.hang=i}})}})}function hd(i){if(ai("gift"),Se.done=!0,q.together=i,i&&q.bursts2++,Ct.burst(i),te.shake=i?1.6:.8,oe.confetti(le,Se.y,3.2,i?230:110,i?10:7.5,2.14),oe.stars(le,Se.y,3.4,16,0,8),i&&(oe.rainbow(le,Se.y-.4,4),je(.25,()=>{oe.confetti(le-5.5,3,4,40,9),oe.confetti(le+5.5,3,4,40,9)}),oe.hearts(le,Se.y-1,4,14)),re(1.5,t=>{en.half[0].rotation.z=-t*1.75,en.half[1].rotation.z=t*1.75},{ease:hh}),En.cheer(3),Rd(),kt.hang!==void 0){let t=kt.root,e=t.position.y;kt.hang=void 0,re(.45,n=>t.position.y=e*(1-n*n),{done:()=>{let n=t.position.x,s=t.position.z;re(.5,r=>{t.position.set(Et(n,le-2.9,r),.82*r+tt(r*vt)*.8,Et(s,5,r))},{done:()=>{kt.busy=!1,kt.walk=0}})}})}kt.cheer(3),q.dogRope=null,zy(i),re(.8,t=>Se.y=6.55+t*7,{delay:2.4,ease:t=>t*t,done:()=>Se.on=!1})}var ri=[];function zy(i){let t=Object.keys(q.cnt).sort((o,a)=>q.cnt[a]-q.cnt[o]),e=Qe.length,n=q.air>=Pt(3,e*.4),s={kin:_n[q.first].kin,hat:t[0],hold:q.last,gem:n},r=[s];if(i){let o=[t[1],...q.order.map(a=>a.big?a.def.mini:a.name)].filter(Boolean).map(a=>_n[a].kin).filter(a=>a!==s.kin);r.push({kin:o[0]||ns(["bunny","bear","mouse","frog","penguin"].filter(a=>a!==s.kin)),hat:t[1]||t[0],hold:q.first,gem:n})}ri=r.map((o,a)=>{let c=$f(a?mi:si),l=le+(i?a?1.75:-1.75:0);c.position.set(le,Se.y-.5,3),c.scale.setScalar(.6),Pe.add(c);let u={d:o,g:c,x:l,y:3.1,open:!1,ready:!1,sq:new cn(0,220,8),t:0};return re(1.1,(h,f)=>{c.position.set(Et(le,l,he(f)),Et((Se.y-.5>9,6),u.y,h),3),c.scale.setScalar(Et(.6,1,Vt(1,f*2))),c.rotation.z=tt(f*14)*.25*(1-f)},{ease:h=>{let f=h*1.35;return f<1?f*f:1-ge(tt((f-1)*9))*.14*Pt(0,1.35-f)*2.8},done:()=>{Ct.bump(6,0),u.sq.v-=5,By(u,a)}}),u})}function By(i,t){let e=Qe.filter(n=>(n.big?n.def.mini:n.name)===i.d.hat&&!n.used).slice(0,4);e.forEach((n,s)=>{n.used=!0,n.mesh.visible=!0;let r=n.mesh.position.clone(),o=n.size;n.glow(!0),re(.6,a=>{n.mesh.position.set(Et(r.x,i.x,a),Et(r.y,i.y+.4,a)+tt(a*vt)*2.2,Et(r.z,3.6,a)),n.mesh.rotation.z+=.1,n.size=Et(o,.25,a*a)},{delay:s*.13,done:()=>{n.mesh.visible=!1,i.sq.v-=4,Ct.marimba&&Ct.ok("in")&&Ct.marimba(72+s*4,Ct.ctx.currentTime,.25),oe.stars(i.x,i.y+.5,3.8,4,0,3)}})}),je(.6+e.length*.13+.15,()=>{i.ready=!0})}function Id(i){if(i.open||!i.ready)return;i.open=!0,Ad(ri.filter(s=>s.open).map(s=>s.d)),q.idle=0,Ct.pop();let t=new is(i.d.kin,.6).dress(i.d.hat,i.d.hold,i.d.gem);i.f=t,Pe.add(t.root),t.root.position.set(i.x,2.4,3),oe.stars(i.x,i.y+.6,3.6,14,0,6),oe.confetti(i.x,i.y+.6,3.4,40,6,2.14);let e=i.g.hi,n=i.g.lo;re(.8,s=>{e.position.set(s*1.2*(i.x<le?-1:1),s*4.5-s*s*2,-s*1.5),e.rotation.set(-s*3,0,s*4),e.scale.setScalar(1-s*s)}),re(.35,s=>n.scale.setScalar(1-s),{delay:.15,done:()=>i.g.removeFromParent()}),re(.55,s=>t.root.scale.setScalar(Et(.2,1.75,s)),{ease:fr}),re(.5,s=>t.root.position.y=2.12+tt(s*vt)*1.2,{done:()=>{t.hop(1)}}),t.cheer(3),je(.3,()=>Ct.hello(i.d.kin.length+(i.x>le?2:0))),ri.every(s=>s.open)&&(ri.length===2&&je(1,()=>ri.forEach((s,r)=>{re(.5,o=>s.f.root.position.x=Et(s.x,le+(r?1:-1),o),{ease:he}),s.f.root.rotation.y=r?-.25:.25})),je(1,()=>ri.forEach(s=>oe.hearts(s.f.root.position.x,4.6,3.4,5))),q.byeT=0,je(.8,()=>ai("hello")),re(.9,s=>{te.zoom=Et(1,.74,s),te.y=Et(3.95,3.75,s)},{delay:.35,ease:he}))}function ky(){ai("back"),q.trip++;let i=ri.map(n=>({d:n.d,c:n.f}));for(;Ve.length+i.length>10;)Ve.shift().c.root.removeFromParent();Ve.length&&Nh();let t=i.map(n=>n.c.root.position.clone()),e=i.map(n=>Cd(n.d,n.c));Ad(),Qe.forEach(n=>n.kill()),Qe=[],Na.forEach(n=>{n.in.length=0}),Ld(),kt.busy=!0,kt.walk=1,Ct.toss(0),re(1.9,n=>{te.x=Et(le,0,he(n)),te.zoom=Et(.74,1,he(n*1.5)),te.y=Et(3.75,3.95,he(n*1.5)),e.forEach((s,r)=>{let o=Ed(Ve.indexOf(s)),a=s.c.root;a.position.set(Et(t[r].x,o.x,he(n)),Et(t[r].y,o.y,n)+tt(n*vt)*1.6+ge(tt(n*9))*.5,Et(t[r].z,o.z,he(n))),a.scale.setScalar(Et(1.75,Vh,he(n))),a.rotation.y=0,s.c.walk=1}),kt.root.position.set(Et(le-2.9,-3.2,he(n*1.03)),.82*Pt(0,1-n*6),4.6),kt.root.rotation.y=-1.3},{done:()=>{kt.busy=!1,gr=-3.2,e.forEach(n=>{n.c.walk=0,n.c.cheer(1.5),oe.stars(n.c.root.position.x,ss+.8,1.4,8)}),Nh(),Ct.chime(!1),ai("shop"),Ve.length===10&&!q.paraded&&(q.paraded=!0,Vy())}})}function Vy(){Ve.forEach((i,t)=>je(t*.16,()=>{i.c.cheer(2.5),Hh(i,!1),oe.confetti(i.c.root.position.x,ss+1,1.6,14,4)}))}function Ld(){Object.assign(q,{fill:0,cap:Vt(14,8+q.trip*2+ui(Ve.length*.3)),order:[],first:null,last:null,air:0,combo:0,paid:!1,dogRope:null,scanN:0,wantLift:0}),Object.assign(Xt.bk,{x:0,vx:0,ax:0,d:0,vd:0}),qn.x=qn.v=qn.to=0,yn.g.visible=!0,yn.g.rotation.set(0,0,0),yn.g.position.set(0,0,ae),Sd(),ay(q.trip===0),by()}function Ud(i,t){let e=vi[i];if(e.open)return;e.open=1,e.at=ke,Ct.door();let n=vi[1-i];n.open&&ke-n.at<.6&&t!=="dog"?(q.duoT=0,Ct.chime(!0),oe.confetti(0,5,7,90,8),oe.rainbow(0,4.5,7)):Ct.chime(!1),re(1,s=>e.position.x=e.side*11.5*s,{ease:s=>s*s*(3-2*s),done:()=>{e.removeFromParent(),e.visible=!1}}),Jr[i].cheer(2),n.open?(re(1.5,s=>te.zoom=Et(1.3,1,s),{delay:.15,ease:he}),je(.75,()=>{fe==="door"&&(ai("shop"),kt.busy=!1)})):je(1.5,()=>{if(n.open)return;let s=e.side*7,r=n.side*1.6;kt.busy=!0,kt.walk=1,Ct.yip(0),re(.7,o=>{kt.root.position.set(Et(s,r,o),0,5.2),kt.root.rotation.y=n.side*1.3},{done:()=>{Ud(1-i,"dog"),re(1,o=>kt.root.position.set(Et(r,n.side*4,Vt(1,o)),0,Et(5.2,ae+1,o)),{done:()=>{gr=kt.root.position.x,kt.busy=!1}})}})})}var Hy=0;function os(i,t,e,n,s){let r=null,o=1e9;for(let a of e){let c=n(a);if(!c)continue;let l=zh(c.x,c.y,c.z),u=Ni(l.x-i,l.y-t);u<s&&u<o&&(o=u,r=a)}return r}function Dd(i,t,e){Ct.unlock();let n={id:i,x:t,y:e,sx:t,sy:e,t:0,kind:"none",obj:null,no:Hy++,used:!1};nn.set(i,n),q.idle=0;let s=md(),r=We(t,e,8);if(oe.halo(r.x,r.y,8,n.no%2?mi:si,.14,1.8,.35),fe==="door"){let o=t<te.w/2?0:1;n.kind="door",vi[o].open?vi[1-o].open||(vi[1-o].shake.v+=2):Ud(o);return}if(fe==="shop")return Gy(n,s);if(fe==="scan"){n.kind="scan",Fd(n);return}if(fe==="ball"){let o=os(t,e,[0,1],a=>en.ropes[a].grip.position,1.75*s);if(o!==null&&![...nn.values()].some(a=>a!==n&&a.kind==="rope"&&a.obj===o)&&q.dogRope!==o){n.kind="rope",n.obj=o,n.p0=Pt(zi[o].x,.12),n.wy=We(t,e,vn.z).y,n.used=!0,Ct.touch(o?.6:-.6);return}}if(fe==="gift"||fe==="hello"){let o=os(t,e,ri,a=>a.f?{x:a.f.root.position.x,y:3.6,z:3}:{x:a.x,y:a.y,z:3},1.7*s);if(o){o.f?(o.f.cheer(1.3),o.f.hop(1),Ct.friend(o.d.kin.length,Re(o.x)),oe.hearts(o.f.root.position.x,4.4,3.4,3)):o.ready?Id(o):(o.sq.v-=4,Ct.wobble(0));return}}Nd(n,s)}function Nd(i,t){let e=os(i.x,i.y,[kt,En],s=>({x:s.root.position.x,y:s.root.position.y+(s===En?2:.7),z:s.root.position.z}),1*t);if(!e)return!1;e.cheer(1.2),e.hop(1);let n=e.root.position;return oe.hearts(n.x,n.y+(e===En?3:1.4),n.z+.5,4),e===kt?Ct.yip(Re(n.x)):Ct.friend(1,Re(n.x)),!0}function Gy(i,t){let{x:e,y:n}=i,s=os(e,n,fn,u=>u.state==="held"&&!u.half&&!u.big&&u.ptr!==i&&u.b,1*t);if(s){i.used=!0,hy(s,s.ptr,i);return}if(wy()){let u=Ft.g.mesh.position,h=zh(u.x,u.y,u.z);if(Ni(h.x-e,h.y-n)<1.12*t){Ey(i);return}}let r=os(e,n,fn,u=>u.state==="free"&&!u.big&&u.b&&!u.b.inB&&u.b,.78*t);if(r){i.used=!0,La(r,i),r.moved=!0,r.scooped=!1;return}let o=We(e,n,ae+1),a=Xt.bk;if(ge(o.x-a.x)<Qt.hw+a.d+.95&&o.y<Qt.rim+.75&&o.y>-.7){i.used=!0,my(i);return}let c=os(e,n,Ve,u=>({x:u.c.root.position.x,y:ss+.6,z:u.c.root.position.z}),.6*t);if(c){i.used=!0,c.cool<=0?Hh(c):(c.c.hop(1),c.c.cheer(.6),Ct.friend(2,Re(e)));return}let l=os(e,n,yr,u=>u.front&&u.front.ready&&u.front.state==="shelf"&&u.front.home,1.2*t);if(l){i.used=!0,La(l.front,i);return}Nd(i,t)}function Fd(i){let t=os(i.x,i.y,Qe,e=>e.state==="line"&&e.mesh.position,.78*md());t&&(i.used=!0,Pd(t,i))}function Od(i,t,e){let n=nn.get(i);if(!n)return;let s=n.x,r=n.y;if(n.x=t,n.y=e,n.kind==="scan"&&fe==="scan"){let o=Pt(1,Math.ceil(Ni(t-s,e-r)/26));for(let a=1;a<=o;a++)n.x=Et(s,t,a/o),n.y=Et(r,e,a/o),Fd(n)}}function zd(i,t){if(i.kind==="item"&&i.obj.state==="held"&&i.obj.ptr===i)cy(i.obj,i,t);else if(i.kind==="pair"){let e=i.obj;if(_r.includes(e)){let n=e.a===i?e.b:e.a;t?(Uh(e),e.g.state="free",e.g.glow(!1),e.g.b.held=!1,e.g.b.air=!0,e.g.b.out=!0,n.kind="none"):Uh(e,n)}}else i.kind==="basket"?gy(i):i.kind==="big"?Ay(i):i.kind==="rope"&&i.t<.3&&fe==="ball"&&(zi[i.obj].v+=6,++Se.tries>=5&&q.dogRope===null&&(Se.solo=9,Fh(i.obj?0:1),q.keep=i.obj));i.kind="none",i.obj=null}function jr(i,t){let e=nn.get(i);e&&(Ct.unlock(),nn.delete(i),zd(e,t))}var Bd=zn.domElement,Qr={passive:!1};Bd.addEventListener("pointerdown",i=>{i.preventDefault(),!(i.button>0)&&Dd(i.pointerId,i.clientX,i.clientY)},Qr);window.addEventListener("pointermove",i=>{nn.get(i.pointerId)&&Od(i.pointerId,i.clientX,i.clientY)},Qr);window.addEventListener("pointerup",i=>jr(i.pointerId,!1),Qr);window.addEventListener("pointercancel",i=>jr(i.pointerId,!0),Qr);for(let i of["touchstart","touchmove","touchend","gesturestart","gesturechange","gestureend","dblclick","contextmenu","selectstart"])document.addEventListener(i,t=>{t.cancelable&&t.preventDefault(),i==="touchend"&&Ct.unlock()},Qr);window.addEventListener("blur",()=>{for(let i of[...nn.keys()])jr(i,!0)});document.addEventListener("visibilitychange",()=>{if(document.hidden){for(let i of[...nn.keys()])jr(i,!0);Ct.hush(!0)}else Ct.hush(!1),Ia=0});Bd.addEventListener("webglcontextlost",i=>{i.preventDefault(),setTimeout(()=>location.reload(),400)});window.addEventListener("resize",$r);window.addEventListener("orientationchange",()=>setTimeout($r,250));var ue={t:0,kind:null,cool:2.5,slot:null};function Oi(){ue.kind=null,ue.push=!1,xi.forEach(i=>i.visible=!1)}function Wy(i){if(fe!=="shop")return;let t=[...nn.values()].some(s=>s.used);ue.cool-=i;let e=fn.find(s=>s.state==="held"&&!s.half&&s.moved&&s.heldT>.7);if(e&&q.splits<3){let s=xi[e.ptr.no%2?0:1],r=e.b.x>0?-1:1,o=ke*.9%1;xi.forEach(a=>a.visible=a===s),ue.kind="grab",s.position.set(e.b.x+r*(.75+he(o*1.6-.5)*1.1),e.b.y-.15,Ge+.6),s.rotation.set(-.1,0,r*-.5),s.scale.setScalar(.95*he(Vt(o*6,(1-o)*6)));return}if(ue.kind==="grab"&&(Oi(),ue.cool=Pt(ue.cool,1.5)),ue.kind){ue.t+=i;let s=ue.t;if(ue.kind==="play"){if(t){Oi(),ue.cool=7;return}let r=ue.slot,o=xi[0],a=xi[1],c=he(Zt((s-.5)/.25))-he(Zt((s-.85)/.3));o.visible=a.visible=!0,o.position.set(r.x+.35,r.y-.25-c*-.25,2.1-c*.7),o.rotation.set(-.35-c*.3,0,.35),a.position.set(Xt.bk.x+Qt.hw+.55,1.55,ae+1.1),a.rotation.set(-.15,0,-.3);let l=he(Vt(s*4,(2.7-s)*4))*1.15;o.scale.setScalar(Pt(.001,l)),a.scale.setScalar(Pt(.001,l)),s>.72&&!ue.did&&(ue.did=!0,r.front&&r.front.ready&&r.front.state==="shelf"&&vd(r.front)),s>1&&s<=2.7&&(ue.pushX=r.x,ue.push=!0),s>2.7&&(ue.push=!1,Oi(),ue.cool=9)}else if(ue.kind==="lift"){if(Ft.g.state!=="top"||s>4.6){Oi(),ue.cool=5;return}let r=s*.65%1,o=Ft.g.mesh.position,a=he(r*1.6-.4)*.55,c=Pt(.001,he(Vt(r*7,(1-r)*7))*1.2);xi.forEach((l,u)=>{let h=u?1:-1;l.visible=!0,l.position.set(o.x+h*1.12,o.y-.45+a,1.7),l.rotation.set(-.1,0,-h*.5),l.scale.setScalar(c)}),Ft.lift=a}else if(ue.kind==="wide"){if(Je.length){Oi(),ue.cool=12;return}let r=s*.55%1,o=he(r*1.5-.25),a=Pt(.001,he(Vt(r*7,(1-r)*7))*1.25);xi.forEach((c,l)=>{let u=l?1:-1;c.visible=!0,c.position.set(Xt.bk.x+u*(Qt.hw+.55+o*1.1),Qt.rim+.05,ae+1),c.rotation.set(-.1,0,-u*.4),c.scale.setScalar(a)}),qn.v+=tt(r*vt)*i*14*(o>.05&&r<.7?1:0),s>5.4&&(Oi(),ue.cool=14)}return}if(q.wantLift&&!t&&Ft&&Ft.g.state==="top"&&q.lifts<3){q.wantLift=0,ue.kind="lift",ue.t=0;return}if(ue.cool>0)return;let n=s=>{ue.kind=s,ue.t=0,ue.did=!1};!t&&q.idle>3.2&&q.fill<2?(ue.slot=ns(yr.filter(s=>s.front&&ge(s.x)>1&&ge(s.x)<4)),ue.slot&&n("play")):!t&&q.idle>7?(ue.slot=ns(yr.filter(s=>s.front&&ge(s.x)<4)),ue.slot&&n("play")):Ft&&Ft.g.state==="top"&&q.stretches<3&&Je.length===0&&Bh>(q.stretches?24:9)&&(gd()||q.trip>0)&&n(q.lifts<=q.stretches&&q.trip?"lift":"wide")}function kd(i,t){let e=i.mesh,n=i.b;n&&(e.position.set(n.x,n.y,n.z),e.quaternion.set(n.qx,n.qy,n.qz,n.qw));let s=t?i.sq.step(t):i.sq.x,r=i.size;e.scale.set(r*(1-s*.5),r*(1+s),r*(1-s*.5))}Xt.floorHit=(i,t)=>{let e=i.good;e&&(i.gs=1,t>1.5&&(Ct.bump(t,Re(i.x)),e.sq.v-=Vt(9,t*.9),oe.dust(i.x,.05,i.z+.3,3,Vt(1.4,t/6))),q.combo&&(q.combo=0))};function Gh(i){ke+=i,Bh+=i,q.idle+=i;let t=0;for(let n of nn.values())n.t+=i,n.used&&n.kind!=="none"&&t++;if(q.duoT=t>=2?0:q.duoT+i,q.comboT>0&&(q.comboT-=i)<=0&&(q.combo=0),Rf(i),te.shake=ur(te.shake,0,7,i),pd(),fe==="shop"||fe==="full"){for(let n of yr)!n.front&&(n.wait-=i)<=0&&_d(n);for(let n of fn)n.state==="held"&&ly(n,i);for(let n of[..._r])dy(n,i);Ft&&Ft.g.state==="lift"&&Ty(i),xy(i),Xt.step(i),_y(i),vy(i),Wy(i)}for(let n of fn)n.state!=="ride"&&kd(n,i);if(Ft&&Ft.g.state==="top"){let n=Ft.wob.step(i),s=Ft.g.mesh;s.rotation.z=n*.22+tt(ke*1.1)*.02,s.position.x=n*.1,Ft.y0??=s.position.y,Ft.lift=ur(Ft.lift||0,0,6,i),s.position.y=Ft.y0+Ft.lift*.3}for(let n of Ve)n.cool-=i,n.c.update(i);if(My(i),kt.hang!==void 0&&(kt.root.position.y=vn.y-zi[kt.hang].x*vn.run-1.15),te.x>12){En.look=Zt(([...nn.values()][0]?We([...nn.values()][0].x,[...nn.values()][0].y,3).x-le:0)*.08,-.5,.5),En.update(i),oy.position.x=le+(fe==="line"||fe==="scan"?ke*.35%.4:0);for(let n of Na){let s=n.sq.step(i),r=n.in.length;n.scale.set(1.12+Vt(r,9)*.012-s*.3,1.08+s,1.12+Vt(r,9)*.03-s*.3)}Oy(i);for(let n of ri)if(n.open)n.f&&fe!=="back"&&n.f.update(i);else{let s=n.sq.step(i);n.t+=i,n.ready&&(n.g.scale.set(1-s*.5,1+s,1-s*.5),n.g.rotation.z=tt(n.t*9)*.1*Pt(0,tt(n.t*2.2)))}if(fe==="scan"){if(q.idle>2.5){let n=Qe.find(s=>s.state==="line");if(n){let s=xi[0],r=ke*.8%1;s.visible=!0,s.scale.setScalar(1),s.position.set(Et(n.to.x-.2,n.to.x+3,he(r)),n.to.y-.3,n.to.z+.9),s.rotation.set(-.3,0,.3)}}else xi[0].visible=!1;if(q.idle>6.5&&ke-q.scanT>.7){let n=Qe.find(r=>r.state==="line"),s=q.idle;n&&(Pd(n,null),q.idle=s)}}fe==="gift"&&ri.forEach(n=>{n.ready&&!n.open&&(n.wait=(n.wait||0)+i,n.wait>5&&Id(n))}),fe==="hello"&&(q.byeT+=i)>3.6&&(q.idle>1.3||q.byeT>10)&&(q.byeT=-99,ky())}else en.g.visible&&(Se.on=!1,en.g.visible=!1,en.ropes.forEach(n=>n.visible=!1));fe==="door"&&vi.forEach((n,s)=>{n.shake.step(i);let r=Pt(0,tt(ke*3.4))*.12;n.mt.position.x=n.side*(1.25+r*(n.open?0:1.6)),n.mt.rotation.z=-n.side*(.15+r),n.open||(n.position.x=n.side*ge(n.shake.x)*.3),ke>1+s*2.2&&!Jr[s].hi&&(Jr[s].hi=1,Jr[s].wave=2)}),vi.forEach((n,s)=>{n.visible&&Jr[s].update(i)}),oe.step(i),Ct.level=fe==="shop"?(q.fill<q.cap*.3?0:q.fill<q.cap*.65?1:2)+(Je.length>1?1:0):fe==="ball"?2:3,Ct.mode=fe==="scan"||fe==="line"||fe==="pay"?"reg":"shop",Ct.music()}var Ia=0,Ph=0,Ih=0,Pa=0,ud=2,fd=!0;function Vd(i){requestAnimationFrame(Vd);let t=Ia?(i-Ia)/1e3:1/60;if(Ia=i,t<.004)return;let e=Zt(t,1/125,1/28);if(Gh(e),zn.render(Pe,oi),t<.2&&++Ih>90&&(Ph+=t,Ih===210)){let n=Ph/120;Pa&&(n>Pa*.9&&(Lh=ud,fd=!1,$r()),Pa=0),fd&&n>.0225&&Kr>1.05&&(Pa=n,ud=Kr,Lh=Pt(1,Kr*.8),$r()),Ph=0,Ih=0}Hd()}var Mr=[];for(let i of Xr)Mr.push(()=>Fn(i,!0));for(let i of Xr)Mr.push(()=>Fn(i,!1));for(let i of Object.keys(Sa))Mr.push(()=>wa(i));function Hd(){Mr.length&&Mr.shift()()}$r();try{let i=JSON.parse(localStorage.getItem(Td)||"[]");for(let t of i.slice(-10))_n[t.hat]&&_n[t.hold]&&/^(bunny|bear|mouse|frog|penguin)$/.test(t.kin)&&Cd(t)}catch{}Nh();kt.root.position.set(-3.2,0,ae+1);Ld();var Gd=[new de(Md(),yd(new Bt(16777215))),new de(Fn("apple",!0),Oh),new de(Fn("apple",!0),dd)];Gd.forEach(i=>{i.position.set(0,3,1),i.scale.setScalar(.01),i.frustumCulled=!1,Pe.add(i)});je(1,()=>Gd.forEach(i=>i.removeFromParent()));en.g.visible=!1;en.ropes.forEach(i=>i.visible=!1);pd();/[?&]debug/.test(location.search)&&(window.__o05={G:q,W:Xt,goods:fn,slots:yr,friends:Ve,hold:Je,pairs:_r,ptr:nn,view:te,S:Ct,PB:Se,pull:zi,get caps(){return ri},get belts(){return Qe},get big(){return Ft},get hint(){return ue},get phase(){return fe},basket:yn,puppy:kt,down:Dd,move:Od,up:jr,update:Gh,toScreen:(i,t,e)=>{let n=zh(i,t,e);return[n.x,n.y]},render:()=>zn.render(Pe,oi),info:zn.info,GRIP:vn,REG:le,LANE:ae});if(!/[?&]debug=step/.test(location.search))requestAnimationFrame(Vd);else{for(Gh(1/60);Mr.length;)Hd();zn.render(Pe,oi)}document.documentElement.dataset.ready="1";})();
