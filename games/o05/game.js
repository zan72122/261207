/* three.js (c) 2010-2024 three.js authors, MIT License. Title outlines: Mochiy Pop One, SIL OFL 1.1. */
(()=>{var d0=0,tf=1,p0=2;var ad=1,zh=2,Zi=3,ms=0,En=1,Ji=2,fs=0,Er=1,ef=2,nf=3,sf=4,m0=5,ks=100,g0=101,x0=102,_0=103,y0=104,v0=200,b0=201,M0=202,S0=203,ml=204,gl=205,w0=206,E0=207,T0=208,A0=209,C0=210,R0=211,P0=212,I0=213,L0=214,xl=0,_l=1,yl=2,Rr=3,vl=4,bl=5,Ml=6,Sl=7,Bh=0,U0=1,D0=2,ds=0,N0=1,F0=2,O0=3,z0=4,B0=5,k0=6,kh=7;var cd=300,Pr=301,Ir=302,wl=303,El=304,Ka=306,Tl=1e3,Gs=1001,Al=1002,kn=1003,V0=1004;var Oo=1005;var xi=1006,Dc=1007;var Ws=1008;var $i=1009,ld=1010,hd=1011,uo=1012,Vh=1013,Xs=1014,Ii=1015,yo=1016,Hh=1017,Gh=1018,Lr=1020,ud=35902,fd=1021,dd=1022,_i=1023,pd=1024,md=1025,Tr=1026,Ur=1027,Wh=1028,Xh=1029,gd=1030,qh=1031;var Yh=1033,la=33776,ha=33777,ua=33778,fa=33779,Cl=35840,Rl=35841,Pl=35842,Il=35843,Ll=36196,Ul=37492,Dl=37496,Nl=37808,Fl=37809,Ol=37810,zl=37811,Bl=37812,kl=37813,Vl=37814,Hl=37815,Gl=37816,Wl=37817,Xl=37818,ql=37819,Yl=37820,Zl=37821,da=36492,Jl=36494,Kl=36495,xd=36283,$l=36284,jl=36285,Ql=36286;var ma=2300,th=2301,Nc=2302,rf=2400,of=2401,af=2402;var H0=3200,G0=3201;var Zh=0,W0=1,us="",Ri="srgb",bs="srgb-linear",Jh="display-p3",$a="display-p3-linear",ga="linear",qe="srgb",xa="rec709",_a="p3";var cr=7680;var cf=519,X0=512,q0=513,Y0=514,_d=515,Z0=516,J0=517,K0=518,$0=519,lf=35044,yd=35048;var hf="300 es",Ki=2e3,ya=2001,gs=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;let n=this._listeners;return n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;let s=this._listeners[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){if(this._listeners===void 0)return;let n=this._listeners[t.type];if(n!==void 0){t.target=this;let s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,t);t.target=null}}},Sn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var Fc=Math.PI/180,eh=180/Math.PI;function Br(){let i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Sn[i&255]+Sn[i>>8&255]+Sn[i>>16&255]+Sn[i>>24&255]+"-"+Sn[t&255]+Sn[t>>8&255]+"-"+Sn[t>>16&15|64]+Sn[t>>24&255]+"-"+Sn[e&63|128]+Sn[e>>8&255]+"-"+Sn[e>>16&255]+Sn[e>>24&255]+Sn[n&255]+Sn[n>>8&255]+Sn[n>>16&255]+Sn[n>>24&255]).toLowerCase()}function _n(i,t,e){return Math.max(t,Math.min(e,i))}function j0(i,t){return(i%t+t)%t}function Oc(i,t,e){return(1-e)*i+e*t}function Qr(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function Bn(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}var at=class i{constructor(t=0,e=0){i.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(_n(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*n-o*s+t.x,this.y=r*s+o*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},ge=class i{constructor(t,e,n,s,r,o,a,c,l){i.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,c,l)}set(t,e,n,s,r,o,a,c,l){let u=this.elements;return u[0]=t,u[1]=s,u[2]=a,u[3]=e,u[4]=r,u[5]=c,u[6]=n,u[7]=o,u[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[3],c=n[6],l=n[1],u=n[4],h=n[7],f=n[2],d=n[5],g=n[8],x=s[0],p=s[3],m=s[6],v=s[1],_=s[4],b=s[7],R=s[2],C=s[5],T=s[8];return r[0]=o*x+a*v+c*R,r[3]=o*p+a*_+c*C,r[6]=o*m+a*b+c*T,r[1]=l*x+u*v+h*R,r[4]=l*p+u*_+h*C,r[7]=l*m+u*b+h*T,r[2]=f*x+d*v+g*R,r[5]=f*p+d*_+g*C,r[8]=f*m+d*b+g*T,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],u=t[8];return e*o*u-e*a*l-n*r*u+n*a*c+s*r*l-s*o*c}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],u=t[8],h=u*o-a*l,f=a*c-u*r,d=l*r-o*c,g=e*h+n*f+s*d;if(g===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/g;return t[0]=h*x,t[1]=(s*l-u*n)*x,t[2]=(a*n-s*o)*x,t[3]=f*x,t[4]=(u*e-s*c)*x,t[5]=(s*r-a*e)*x,t[6]=d*x,t[7]=(n*c-l*e)*x,t[8]=(o*e-n*r)*x,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,o,a){let c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*o+l*a)+o+t,-s*l,s*c,-s*(-l*o+c*a)+a+e,0,0,1),this}scale(t,e){return this.premultiply(zc.makeScale(t,e)),this}rotate(t){return this.premultiply(zc.makeRotation(-t)),this}translate(t,e){return this.premultiply(zc.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},zc=new ge;function vd(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function va(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Q0(){let i=va("canvas");return i.style.display="block",i}var uf={};function pa(i){i in uf||(uf[i]=!0,console.warn(i))}function tm(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}function em(i){let t=i.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function nm(i){let t=i.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}var ff=new ge().set(.8224621,.177538,0,.0331941,.9668058,0,.0170827,.0723974,.9105199),df=new ge().set(1.2249401,-.2249404,0,-.0420569,1.0420571,0,-.0196376,-.0786361,1.0982735),to={[bs]:{transfer:ga,primaries:xa,luminanceCoefficients:[.2126,.7152,.0722],toReference:i=>i,fromReference:i=>i},[Ri]:{transfer:qe,primaries:xa,luminanceCoefficients:[.2126,.7152,.0722],toReference:i=>i.convertSRGBToLinear(),fromReference:i=>i.convertLinearToSRGB()},[$a]:{transfer:ga,primaries:_a,luminanceCoefficients:[.2289,.6917,.0793],toReference:i=>i.applyMatrix3(df),fromReference:i=>i.applyMatrix3(ff)},[Jh]:{transfer:qe,primaries:_a,luminanceCoefficients:[.2289,.6917,.0793],toReference:i=>i.convertSRGBToLinear().applyMatrix3(df),fromReference:i=>i.applyMatrix3(ff).convertLinearToSRGB()}},im=new Set([bs,$a]),De={enabled:!0,_workingColorSpace:bs,get workingColorSpace(){return this._workingColorSpace},set workingColorSpace(i){if(!im.has(i))throw new Error(`Unsupported working color space, "${i}".`);this._workingColorSpace=i},convert:function(i,t,e){if(this.enabled===!1||t===e||!t||!e)return i;let n=to[t].toReference,s=to[e].fromReference;return s(n(i))},fromWorkingColorSpace:function(i,t){return this.convert(i,this._workingColorSpace,t)},toWorkingColorSpace:function(i,t){return this.convert(i,t,this._workingColorSpace)},getPrimaries:function(i){return to[i].primaries},getTransfer:function(i){return i===us?ga:to[i].transfer},getLuminanceCoefficients:function(i,t=this._workingColorSpace){return i.fromArray(to[t].luminanceCoefficients)}};function Ar(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Bc(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var lr,nh=class{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{lr===void 0&&(lr=va("canvas")),lr.width=t.width,lr.height=t.height;let n=lr.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),e=lr}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=va("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=Ar(r[o]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(Ar(e[n]/255)*255):e[n]=Ar(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},sm=0,ba=class{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:sm++}),this.uuid=Br(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(kc(s[o].image)):r.push(kc(s[o]))}else r=kc(s);n.url=r}return e||(t.images[this.uuid]=n),n}};function kc(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?nh.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var rm=0,Jn=class i extends gs{constructor(t=i.DEFAULT_IMAGE,e=i.DEFAULT_MAPPING,n=Gs,s=Gs,r=xi,o=Ws,a=_i,c=$i,l=i.DEFAULT_ANISOTROPY,u=us){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:rm++}),this.uuid=Br(),this.name="",this.source=new ba(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=c,this.offset=new at(0,0),this.repeat=new at(1,1),this.center=new at(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new ge,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=u,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==cd)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Tl:t.x=t.x-Math.floor(t.x);break;case Gs:t.x=t.x<0?0:1;break;case Al:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Tl:t.y=t.y-Math.floor(t.y);break;case Gs:t.y=t.y<0?0:1;break;case Al:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};Jn.DEFAULT_IMAGE=null;Jn.DEFAULT_MAPPING=cd;Jn.DEFAULT_ANISOTROPY=1;var en=class i{constructor(t=0,e=0,n=0,s=1){i.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*e+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*e+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*e+o[7]*n+o[11]*s+o[15]*r,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r,c=t.elements,l=c[0],u=c[4],h=c[8],f=c[1],d=c[5],g=c[9],x=c[2],p=c[6],m=c[10];if(Math.abs(u-f)<.01&&Math.abs(h-x)<.01&&Math.abs(g-p)<.01){if(Math.abs(u+f)<.1&&Math.abs(h+x)<.1&&Math.abs(g+p)<.1&&Math.abs(l+d+m-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let _=(l+1)/2,b=(d+1)/2,R=(m+1)/2,C=(u+f)/4,T=(h+x)/4,I=(g+p)/4;return _>b&&_>R?_<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(_),s=C/n,r=T/n):b>R?b<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(b),n=C/s,r=I/s):R<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(R),n=T/r,s=I/r),this.set(n,s,r,e),this}let v=Math.sqrt((p-g)*(p-g)+(h-x)*(h-x)+(f-u)*(f-u));return Math.abs(v)<.001&&(v=1),this.x=(p-g)/v,this.y=(h-x)/v,this.z=(f-u)/v,this.w=Math.acos((l+d+m-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this.w=Math.max(t.w,Math.min(e.w,this.w)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this.w=Math.max(t,Math.min(e,this.w)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},ih=class extends gs{constructor(t=1,e=1,n={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new en(0,0,t,e),this.scissorTest=!1,this.viewport=new en(0,0,t,e);let s={width:t,height:e,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:xi,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);let r=new Jn(s,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);r.flipY=!1,r.generateMipmaps=n.generateMipmaps,r.internalFormat=n.internalFormat,this.textures=[];let o=n.count;for(let a=0;a<o;a++)this.textures[a]=r.clone(),this.textures[a].isRenderTargetTexture=!0;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=n;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let n=0,s=t.textures.length;n<s;n++)this.textures[n]=t.textures[n].clone(),this.textures[n].isRenderTargetTexture=!0;let e=Object.assign({},t.texture.image);return this.texture.source=new ba(e),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},ji=class extends ih{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},Ma=class extends Jn{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=kn,this.minFilter=kn,this.wrapR=Gs,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var sh=class extends Jn{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=kn,this.minFilter=kn,this.wrapR=Gs,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var pn=class{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,o,a){let c=n[s+0],l=n[s+1],u=n[s+2],h=n[s+3],f=r[o+0],d=r[o+1],g=r[o+2],x=r[o+3];if(a===0){t[e+0]=c,t[e+1]=l,t[e+2]=u,t[e+3]=h;return}if(a===1){t[e+0]=f,t[e+1]=d,t[e+2]=g,t[e+3]=x;return}if(h!==x||c!==f||l!==d||u!==g){let p=1-a,m=c*f+l*d+u*g+h*x,v=m>=0?1:-1,_=1-m*m;if(_>Number.EPSILON){let R=Math.sqrt(_),C=Math.atan2(R,m*v);p=Math.sin(p*C)/R,a=Math.sin(a*C)/R}let b=a*v;if(c=c*p+f*b,l=l*p+d*b,u=u*p+g*b,h=h*p+x*b,p===1-a){let R=1/Math.sqrt(c*c+l*l+u*u+h*h);c*=R,l*=R,u*=R,h*=R}}t[e]=c,t[e+1]=l,t[e+2]=u,t[e+3]=h}static multiplyQuaternionsFlat(t,e,n,s,r,o){let a=n[s],c=n[s+1],l=n[s+2],u=n[s+3],h=r[o],f=r[o+1],d=r[o+2],g=r[o+3];return t[e]=a*g+u*h+c*d-l*f,t[e+1]=c*g+u*f+l*h-a*d,t[e+2]=l*g+u*d+a*f-c*h,t[e+3]=u*g-a*h-c*f-l*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,s=t._y,r=t._z,o=t._order,a=Math.cos,c=Math.sin,l=a(n/2),u=a(s/2),h=a(r/2),f=c(n/2),d=c(s/2),g=c(r/2);switch(o){case"XYZ":this._x=f*u*h+l*d*g,this._y=l*d*h-f*u*g,this._z=l*u*g+f*d*h,this._w=l*u*h-f*d*g;break;case"YXZ":this._x=f*u*h+l*d*g,this._y=l*d*h-f*u*g,this._z=l*u*g-f*d*h,this._w=l*u*h+f*d*g;break;case"ZXY":this._x=f*u*h-l*d*g,this._y=l*d*h+f*u*g,this._z=l*u*g+f*d*h,this._w=l*u*h-f*d*g;break;case"ZYX":this._x=f*u*h-l*d*g,this._y=l*d*h+f*u*g,this._z=l*u*g-f*d*h,this._w=l*u*h+f*d*g;break;case"YZX":this._x=f*u*h+l*d*g,this._y=l*d*h+f*u*g,this._z=l*u*g-f*d*h,this._w=l*u*h-f*d*g;break;case"XZY":this._x=f*u*h-l*d*g,this._y=l*d*h-f*u*g,this._z=l*u*g+f*d*h,this._w=l*u*h+f*d*g;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],s=e[4],r=e[8],o=e[1],a=e[5],c=e[9],l=e[2],u=e[6],h=e[10],f=n+a+h;if(f>0){let d=.5/Math.sqrt(f+1);this._w=.25/d,this._x=(u-c)*d,this._y=(r-l)*d,this._z=(o-s)*d}else if(n>a&&n>h){let d=2*Math.sqrt(1+n-a-h);this._w=(u-c)/d,this._x=.25*d,this._y=(s+o)/d,this._z=(r+l)/d}else if(a>h){let d=2*Math.sqrt(1+a-n-h);this._w=(r-l)/d,this._x=(s+o)/d,this._y=.25*d,this._z=(c+u)/d}else{let d=2*Math.sqrt(1+h-n-a);this._w=(o-s)/d,this._x=(r+l)/d,this._y=(c+u)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<Number.EPSILON?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(_n(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,s=t._y,r=t._z,o=t._w,a=e._x,c=e._y,l=e._z,u=e._w;return this._x=n*u+o*a+s*l-r*c,this._y=s*u+o*c+r*a-n*l,this._z=r*u+o*l+n*c-s*a,this._w=o*u-n*a-s*c-r*l,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);let n=this._x,s=this._y,r=this._z,o=this._w,a=o*t._w+n*t._x+s*t._y+r*t._z;if(a<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,a=-a):this.copy(t),a>=1)return this._w=o,this._x=n,this._y=s,this._z=r,this;let c=1-a*a;if(c<=Number.EPSILON){let d=1-e;return this._w=d*o+e*this._w,this._x=d*n+e*this._x,this._y=d*s+e*this._y,this._z=d*r+e*this._z,this.normalize(),this}let l=Math.sqrt(c),u=Math.atan2(l,a),h=Math.sin((1-e)*u)/l,f=Math.sin(e*u)/l;return this._w=o*h+this._w*f,this._x=n*h+this._x*f,this._y=s*h+this._y*f,this._z=r*h+this._z*f,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},L=class i{constructor(t=0,e=0,n=0){i.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(pf.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(pf.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=t.elements,o=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(t){let e=this.x,n=this.y,s=this.z,r=t.x,o=t.y,a=t.z,c=t.w,l=2*(o*s-a*n),u=2*(a*e-r*s),h=2*(r*n-o*e);return this.x=e+c*l+o*h-a*u,this.y=n+c*u+a*l-r*h,this.z=s+c*h+r*u-o*l,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,s=t.y,r=t.z,o=e.x,a=e.y,c=e.z;return this.x=s*c-r*a,this.y=r*o-n*c,this.z=n*a-s*o,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Vc.copy(this).projectOnVector(t),this.sub(Vc)}reflect(t){return this.sub(Vc.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(_n(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Vc=new L,pf=new pn,Qi=class{constructor(t=new L(1/0,1/0,1/0),e=new L(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(di.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(di.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=di.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,di):di.fromBufferAttribute(r,o),di.applyMatrix4(t.matrixWorld),this.expandByPoint(di);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),zo.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),zo.copy(n.boundingBox)),zo.applyMatrix4(t.matrixWorld),this.union(zo)}let s=t.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,di),di.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(eo),Bo.subVectors(this.max,eo),hr.subVectors(t.a,eo),ur.subVectors(t.b,eo),fr.subVectors(t.c,eo),rs.subVectors(ur,hr),os.subVectors(fr,ur),Us.subVectors(hr,fr);let e=[0,-rs.z,rs.y,0,-os.z,os.y,0,-Us.z,Us.y,rs.z,0,-rs.x,os.z,0,-os.x,Us.z,0,-Us.x,-rs.y,rs.x,0,-os.y,os.x,0,-Us.y,Us.x,0];return!Hc(e,hr,ur,fr,Bo)||(e=[1,0,0,0,1,0,0,0,1],!Hc(e,hr,ur,fr,Bo))?!1:(ko.crossVectors(rs,os),e=[ko.x,ko.y,ko.z],Hc(e,hr,ur,fr,Bo))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,di).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(di).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(Gi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),Gi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),Gi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),Gi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),Gi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),Gi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),Gi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),Gi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(Gi),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}},Gi=[new L,new L,new L,new L,new L,new L,new L,new L],di=new L,zo=new Qi,hr=new L,ur=new L,fr=new L,rs=new L,os=new L,Us=new L,eo=new L,Bo=new L,ko=new L,Ds=new L;function Hc(i,t,e,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){Ds.fromArray(i,r);let a=s.x*Math.abs(Ds.x)+s.y*Math.abs(Ds.y)+s.z*Math.abs(Ds.z),c=t.dot(Ds),l=e.dot(Ds),u=n.dot(Ds);if(Math.max(-Math.max(c,l,u),Math.min(c,l,u))>a)return!1}return!0}var om=new Qi,no=new L,Gc=new L,qs=class{constructor(t=new L,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):om.setFromPoints(t).getCenter(n);let s=0;for(let r=0,o=t.length;r<o;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;no.subVectors(t,this.center);let e=no.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(no,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Gc.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(no.copy(t.center).add(Gc)),this.expandByPoint(no.copy(t.center).sub(Gc))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}},Wi=new L,Wc=new L,Vo=new L,as=new L,Xc=new L,Ho=new L,qc=new L,Sa=class{constructor(t=new L,e=new L(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Wi)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=Wi.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Wi.copy(this.origin).addScaledVector(this.direction,e),Wi.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){Wc.copy(t).add(e).multiplyScalar(.5),Vo.copy(e).sub(t).normalize(),as.copy(this.origin).sub(Wc);let r=t.distanceTo(e)*.5,o=-this.direction.dot(Vo),a=as.dot(this.direction),c=-as.dot(Vo),l=as.lengthSq(),u=Math.abs(1-o*o),h,f,d,g;if(u>0)if(h=o*c-a,f=o*a-c,g=r*u,h>=0)if(f>=-g)if(f<=g){let x=1/u;h*=x,f*=x,d=h*(h+o*f+2*a)+f*(o*h+f+2*c)+l}else f=r,h=Math.max(0,-(o*f+a)),d=-h*h+f*(f+2*c)+l;else f=-r,h=Math.max(0,-(o*f+a)),d=-h*h+f*(f+2*c)+l;else f<=-g?(h=Math.max(0,-(-o*r+a)),f=h>0?-r:Math.min(Math.max(-r,-c),r),d=-h*h+f*(f+2*c)+l):f<=g?(h=0,f=Math.min(Math.max(-r,-c),r),d=f*(f+2*c)+l):(h=Math.max(0,-(o*r+a)),f=h>0?r:Math.min(Math.max(-r,-c),r),d=-h*h+f*(f+2*c)+l);else f=o>0?-r:r,h=Math.max(0,-(o*f+a)),d=-h*h+f*(f+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,h),s&&s.copy(Wc).addScaledVector(Vo,f),d}intersectSphere(t,e){Wi.subVectors(t.center,this.origin);let n=Wi.dot(this.direction),s=Wi.dot(Wi)-n*n,r=t.radius*t.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=n-o,c=n+o;return c<0?null:a<0?this.at(c,e):this.at(a,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,o,a,c,l=1/this.direction.x,u=1/this.direction.y,h=1/this.direction.z,f=this.origin;return l>=0?(n=(t.min.x-f.x)*l,s=(t.max.x-f.x)*l):(n=(t.max.x-f.x)*l,s=(t.min.x-f.x)*l),u>=0?(r=(t.min.y-f.y)*u,o=(t.max.y-f.y)*u):(r=(t.max.y-f.y)*u,o=(t.min.y-f.y)*u),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),h>=0?(a=(t.min.z-f.z)*h,c=(t.max.z-f.z)*h):(a=(t.max.z-f.z)*h,c=(t.min.z-f.z)*h),n>c||a>s)||((a>n||n!==n)&&(n=a),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,Wi)!==null}intersectTriangle(t,e,n,s,r){Xc.subVectors(e,t),Ho.subVectors(n,t),qc.crossVectors(Xc,Ho);let o=this.direction.dot(qc),a;if(o>0){if(s)return null;a=1}else if(o<0)a=-1,o=-o;else return null;as.subVectors(this.origin,t);let c=a*this.direction.dot(Ho.crossVectors(as,Ho));if(c<0)return null;let l=a*this.direction.dot(Xc.cross(as));if(l<0||c+l>o)return null;let u=-a*as.dot(qc);return u<0?null:this.at(u/o,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},ve=class i{constructor(t,e,n,s,r,o,a,c,l,u,h,f,d,g,x,p){i.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,c,l,u,h,f,d,g,x,p)}set(t,e,n,s,r,o,a,c,l,u,h,f,d,g,x,p){let m=this.elements;return m[0]=t,m[4]=e,m[8]=n,m[12]=s,m[1]=r,m[5]=o,m[9]=a,m[13]=c,m[2]=l,m[6]=u,m[10]=h,m[14]=f,m[3]=d,m[7]=g,m[11]=x,m[15]=p,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){let e=this.elements,n=t.elements,s=1/dr.setFromMatrixColumn(t,0).length(),r=1/dr.setFromMatrixColumn(t,1).length(),o=1/dr.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*o,e[9]=n[9]*o,e[10]=n[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,s=t.y,r=t.z,o=Math.cos(n),a=Math.sin(n),c=Math.cos(s),l=Math.sin(s),u=Math.cos(r),h=Math.sin(r);if(t.order==="XYZ"){let f=o*u,d=o*h,g=a*u,x=a*h;e[0]=c*u,e[4]=-c*h,e[8]=l,e[1]=d+g*l,e[5]=f-x*l,e[9]=-a*c,e[2]=x-f*l,e[6]=g+d*l,e[10]=o*c}else if(t.order==="YXZ"){let f=c*u,d=c*h,g=l*u,x=l*h;e[0]=f+x*a,e[4]=g*a-d,e[8]=o*l,e[1]=o*h,e[5]=o*u,e[9]=-a,e[2]=d*a-g,e[6]=x+f*a,e[10]=o*c}else if(t.order==="ZXY"){let f=c*u,d=c*h,g=l*u,x=l*h;e[0]=f-x*a,e[4]=-o*h,e[8]=g+d*a,e[1]=d+g*a,e[5]=o*u,e[9]=x-f*a,e[2]=-o*l,e[6]=a,e[10]=o*c}else if(t.order==="ZYX"){let f=o*u,d=o*h,g=a*u,x=a*h;e[0]=c*u,e[4]=g*l-d,e[8]=f*l+x,e[1]=c*h,e[5]=x*l+f,e[9]=d*l-g,e[2]=-l,e[6]=a*c,e[10]=o*c}else if(t.order==="YZX"){let f=o*c,d=o*l,g=a*c,x=a*l;e[0]=c*u,e[4]=x-f*h,e[8]=g*h+d,e[1]=h,e[5]=o*u,e[9]=-a*u,e[2]=-l*u,e[6]=d*h+g,e[10]=f-x*h}else if(t.order==="XZY"){let f=o*c,d=o*l,g=a*c,x=a*l;e[0]=c*u,e[4]=-h,e[8]=l*u,e[1]=f*h+x,e[5]=o*u,e[9]=d*h-g,e[2]=g*h-d,e[6]=a*u,e[10]=x*h+f}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(am,t,cm)}lookAt(t,e,n){let s=this.elements;return Yn.subVectors(t,e),Yn.lengthSq()===0&&(Yn.z=1),Yn.normalize(),cs.crossVectors(n,Yn),cs.lengthSq()===0&&(Math.abs(n.z)===1?Yn.x+=1e-4:Yn.z+=1e-4,Yn.normalize(),cs.crossVectors(n,Yn)),cs.normalize(),Go.crossVectors(Yn,cs),s[0]=cs.x,s[4]=Go.x,s[8]=Yn.x,s[1]=cs.y,s[5]=Go.y,s[9]=Yn.y,s[2]=cs.z,s[6]=Go.z,s[10]=Yn.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[4],c=n[8],l=n[12],u=n[1],h=n[5],f=n[9],d=n[13],g=n[2],x=n[6],p=n[10],m=n[14],v=n[3],_=n[7],b=n[11],R=n[15],C=s[0],T=s[4],I=s[8],X=s[12],y=s[1],S=s[5],B=s[9],F=s[13],k=s[2],J=s[6],O=s[10],et=s[14],G=s[3],ut=s[7],pt=s[11],mt=s[15];return r[0]=o*C+a*y+c*k+l*G,r[4]=o*T+a*S+c*J+l*ut,r[8]=o*I+a*B+c*O+l*pt,r[12]=o*X+a*F+c*et+l*mt,r[1]=u*C+h*y+f*k+d*G,r[5]=u*T+h*S+f*J+d*ut,r[9]=u*I+h*B+f*O+d*pt,r[13]=u*X+h*F+f*et+d*mt,r[2]=g*C+x*y+p*k+m*G,r[6]=g*T+x*S+p*J+m*ut,r[10]=g*I+x*B+p*O+m*pt,r[14]=g*X+x*F+p*et+m*mt,r[3]=v*C+_*y+b*k+R*G,r[7]=v*T+_*S+b*J+R*ut,r[11]=v*I+_*B+b*O+R*pt,r[15]=v*X+_*F+b*et+R*mt,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],o=t[1],a=t[5],c=t[9],l=t[13],u=t[2],h=t[6],f=t[10],d=t[14],g=t[3],x=t[7],p=t[11],m=t[15];return g*(+r*c*h-s*l*h-r*a*f+n*l*f+s*a*d-n*c*d)+x*(+e*c*d-e*l*f+r*o*f-s*o*d+s*l*u-r*c*u)+p*(+e*l*h-e*a*d-r*o*h+n*o*d+r*a*u-n*l*u)+m*(-s*a*u-e*c*h+e*a*f+s*o*h-n*o*f+n*c*u)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],u=t[8],h=t[9],f=t[10],d=t[11],g=t[12],x=t[13],p=t[14],m=t[15],v=h*p*l-x*f*l+x*c*d-a*p*d-h*c*m+a*f*m,_=g*f*l-u*p*l-g*c*d+o*p*d+u*c*m-o*f*m,b=u*x*l-g*h*l+g*a*d-o*x*d-u*a*m+o*h*m,R=g*h*c-u*x*c-g*a*f+o*x*f+u*a*p-o*h*p,C=e*v+n*_+s*b+r*R;if(C===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let T=1/C;return t[0]=v*T,t[1]=(x*f*r-h*p*r-x*s*d+n*p*d+h*s*m-n*f*m)*T,t[2]=(a*p*r-x*c*r+x*s*l-n*p*l-a*s*m+n*c*m)*T,t[3]=(h*c*r-a*f*r-h*s*l+n*f*l+a*s*d-n*c*d)*T,t[4]=_*T,t[5]=(u*p*r-g*f*r+g*s*d-e*p*d-u*s*m+e*f*m)*T,t[6]=(g*c*r-o*p*r-g*s*l+e*p*l+o*s*m-e*c*m)*T,t[7]=(o*f*r-u*c*r+u*s*l-e*f*l-o*s*d+e*c*d)*T,t[8]=b*T,t[9]=(g*h*r-u*x*r-g*n*d+e*x*d+u*n*m-e*h*m)*T,t[10]=(o*x*r-g*a*r+g*n*l-e*x*l-o*n*m+e*a*m)*T,t[11]=(u*a*r-o*h*r-u*n*l+e*h*l+o*n*d-e*a*d)*T,t[12]=R*T,t[13]=(u*x*s-g*h*s+g*n*f-e*x*f-u*n*p+e*h*p)*T,t[14]=(g*a*s-o*x*s-g*n*c+e*x*c+o*n*p-e*a*p)*T,t[15]=(o*h*s-u*a*s+u*n*c-e*h*c-o*n*f+e*a*f)*T,this}scale(t){let e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),s=Math.sin(e),r=1-n,o=t.x,a=t.y,c=t.z,l=r*o,u=r*a;return this.set(l*o+n,l*a-s*c,l*c+s*a,0,l*a+s*c,u*a+n,u*c-s*o,0,l*c-s*a,u*c+s*o,r*c*c+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,o){return this.set(1,n,r,0,t,1,o,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){let s=this.elements,r=e._x,o=e._y,a=e._z,c=e._w,l=r+r,u=o+o,h=a+a,f=r*l,d=r*u,g=r*h,x=o*u,p=o*h,m=a*h,v=c*l,_=c*u,b=c*h,R=n.x,C=n.y,T=n.z;return s[0]=(1-(x+m))*R,s[1]=(d+b)*R,s[2]=(g-_)*R,s[3]=0,s[4]=(d-b)*C,s[5]=(1-(f+m))*C,s[6]=(p+v)*C,s[7]=0,s[8]=(g+_)*T,s[9]=(p-v)*T,s[10]=(1-(f+x))*T,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){let s=this.elements,r=dr.set(s[0],s[1],s[2]).length(),o=dr.set(s[4],s[5],s[6]).length(),a=dr.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),t.x=s[12],t.y=s[13],t.z=s[14],pi.copy(this);let l=1/r,u=1/o,h=1/a;return pi.elements[0]*=l,pi.elements[1]*=l,pi.elements[2]*=l,pi.elements[4]*=u,pi.elements[5]*=u,pi.elements[6]*=u,pi.elements[8]*=h,pi.elements[9]*=h,pi.elements[10]*=h,e.setFromRotationMatrix(pi),n.x=r,n.y=o,n.z=a,this}makePerspective(t,e,n,s,r,o,a=Ki){let c=this.elements,l=2*r/(e-t),u=2*r/(n-s),h=(e+t)/(e-t),f=(n+s)/(n-s),d,g;if(a===Ki)d=-(o+r)/(o-r),g=-2*o*r/(o-r);else if(a===ya)d=-o/(o-r),g=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=l,c[4]=0,c[8]=h,c[12]=0,c[1]=0,c[5]=u,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=d,c[14]=g,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,s,r,o,a=Ki){let c=this.elements,l=1/(e-t),u=1/(n-s),h=1/(o-r),f=(e+t)*l,d=(n+s)*u,g,x;if(a===Ki)g=(o+r)*h,x=-2*h;else if(a===ya)g=r*h,x=-1*h;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=2*l,c[4]=0,c[8]=0,c[12]=-f,c[1]=0,c[5]=2*u,c[9]=0,c[13]=-d,c[2]=0,c[6]=0,c[10]=x,c[14]=-g,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},dr=new L,pi=new ve,am=new L(0,0,0),cm=new L(1,1,1),cs=new L,Go=new L,Yn=new L,mf=new ve,gf=new pn,an=class i{constructor(t=0,e=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let s=t.elements,r=s[0],o=s[4],a=s[8],c=s[1],l=s[5],u=s[9],h=s[2],f=s[6],d=s[10];switch(e){case"XYZ":this._y=Math.asin(_n(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-u,d),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(f,l),this._z=0);break;case"YXZ":this._x=Math.asin(-_n(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(a,d),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-h,r),this._z=0);break;case"ZXY":this._x=Math.asin(_n(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-h,d),this._z=Math.atan2(-o,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-_n(h,-1,1)),Math.abs(h)<.9999999?(this._x=Math.atan2(f,d),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-o,l));break;case"YZX":this._z=Math.asin(_n(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-u,l),this._y=Math.atan2(-h,r)):(this._x=0,this._y=Math.atan2(a,d));break;case"XZY":this._z=Math.asin(-_n(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(f,l),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-u,d),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return mf.makeRotationFromQuaternion(t),this.setFromRotationMatrix(mf,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return gf.setFromEuler(this),this.setFromQuaternion(gf,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};an.DEFAULT_ORDER="XYZ";var fo=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},lm=0,xf=new L,pr=new pn,Xi=new ve,Wo=new L,io=new L,hm=new L,um=new pn,_f=new L(1,0,0),yf=new L(0,1,0),vf=new L(0,0,1),bf={type:"added"},fm={type:"removed"},mr={type:"childadded",child:null},Yc={type:"childremoved",child:null},Dn=class i extends gs{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:lm++}),this.uuid=Br(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let t=new L,e=new an,n=new pn,s=new L(1,1,1);function r(){n.setFromEuler(e,!1)}function o(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new ve},normalMatrix:{value:new ge}}),this.matrix=new ve,this.matrixWorld=new ve,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new fo,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return pr.setFromAxisAngle(t,e),this.quaternion.multiply(pr),this}rotateOnWorldAxis(t,e){return pr.setFromAxisAngle(t,e),this.quaternion.premultiply(pr),this}rotateX(t){return this.rotateOnAxis(_f,t)}rotateY(t){return this.rotateOnAxis(yf,t)}rotateZ(t){return this.rotateOnAxis(vf,t)}translateOnAxis(t,e){return xf.copy(t).applyQuaternion(this.quaternion),this.position.add(xf.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(_f,t)}translateY(t){return this.translateOnAxis(yf,t)}translateZ(t){return this.translateOnAxis(vf,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(Xi.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Wo.copy(t):Wo.set(t,e,n);let s=this.parent;this.updateWorldMatrix(!0,!1),io.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?Xi.lookAt(io,Wo,this.up):Xi.lookAt(Wo,io,this.up),this.quaternion.setFromRotationMatrix(Xi),s&&(Xi.extractRotation(s.matrixWorld),pr.setFromRotationMatrix(Xi),this.quaternion.premultiply(pr.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(bf),mr.child=t,this.dispatchEvent(mr),mr.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(fm),Yc.child=t,this.dispatchEvent(Yc),Yc.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),Xi.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),Xi.multiply(t.parent.matrixWorld)),t.applyMatrix4(Xi),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(bf),mr.child=t,this.dispatchEvent(mr),mr.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){let o=this.children[n].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(io,t,hm),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(io,um,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){let n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(a=>({boxInitialized:a.boxInitialized,boxMin:a.box.min.toArray(),boxMax:a.box.max.toArray(),sphereInitialized:a.sphereInitialized,sphereRadius:a.sphere.radius,sphereCenter:a.sphere.center.toArray()})),s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let c=a.shapes;if(Array.isArray(c))for(let l=0,u=c.length;l<u;l++){let h=c[l];r(t.shapes,h)}else r(t.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let c=0,l=this.material.length;c<l;c++)a.push(r(t.materials,this.material[c]));s.material=a}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let c=this.animations[a];s.animations.push(r(t.animations,c))}}if(e){let a=o(t.geometries),c=o(t.materials),l=o(t.textures),u=o(t.images),h=o(t.shapes),f=o(t.skeletons),d=o(t.animations),g=o(t.nodes);a.length>0&&(n.geometries=a),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),u.length>0&&(n.images=u),h.length>0&&(n.shapes=h),f.length>0&&(n.skeletons=f),d.length>0&&(n.animations=d),g.length>0&&(n.nodes=g)}return n.object=s,n;function o(a){let c=[];for(let l in a){let u=a[l];delete u.metadata,c.push(u)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let s=t.children[n];this.add(s.clone())}return this}};Dn.DEFAULT_UP=new L(0,1,0);Dn.DEFAULT_MATRIX_AUTO_UPDATE=!0;Dn.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var mi=new L,qi=new L,Zc=new L,Yi=new L,gr=new L,xr=new L,Mf=new L,Jc=new L,Kc=new L,$c=new L,jc=new en,Qc=new en,tl=new en,Vs=class i{constructor(t=new L,e=new L,n=new L){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),mi.subVectors(t,e),s.cross(mi);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){mi.subVectors(s,e),qi.subVectors(n,e),Zc.subVectors(t,e);let o=mi.dot(mi),a=mi.dot(qi),c=mi.dot(Zc),l=qi.dot(qi),u=qi.dot(Zc),h=o*l-a*a;if(h===0)return r.set(0,0,0),null;let f=1/h,d=(l*c-a*u)*f,g=(o*u-a*c)*f;return r.set(1-d-g,g,d)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,Yi)===null?!1:Yi.x>=0&&Yi.y>=0&&Yi.x+Yi.y<=1}static getInterpolation(t,e,n,s,r,o,a,c){return this.getBarycoord(t,e,n,s,Yi)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,Yi.x),c.addScaledVector(o,Yi.y),c.addScaledVector(a,Yi.z),c)}static getInterpolatedAttribute(t,e,n,s,r,o){return jc.setScalar(0),Qc.setScalar(0),tl.setScalar(0),jc.fromBufferAttribute(t,e),Qc.fromBufferAttribute(t,n),tl.fromBufferAttribute(t,s),o.setScalar(0),o.addScaledVector(jc,r.x),o.addScaledVector(Qc,r.y),o.addScaledVector(tl,r.z),o}static isFrontFacing(t,e,n,s){return mi.subVectors(n,e),qi.subVectors(t,e),mi.cross(qi).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return mi.subVectors(this.c,this.b),qi.subVectors(this.a,this.b),mi.cross(qi).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return i.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return i.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return i.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return i.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return i.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,s=this.b,r=this.c,o,a;gr.subVectors(s,n),xr.subVectors(r,n),Jc.subVectors(t,n);let c=gr.dot(Jc),l=xr.dot(Jc);if(c<=0&&l<=0)return e.copy(n);Kc.subVectors(t,s);let u=gr.dot(Kc),h=xr.dot(Kc);if(u>=0&&h<=u)return e.copy(s);let f=c*h-u*l;if(f<=0&&c>=0&&u<=0)return o=c/(c-u),e.copy(n).addScaledVector(gr,o);$c.subVectors(t,r);let d=gr.dot($c),g=xr.dot($c);if(g>=0&&d<=g)return e.copy(r);let x=d*l-c*g;if(x<=0&&l>=0&&g<=0)return a=l/(l-g),e.copy(n).addScaledVector(xr,a);let p=u*g-d*h;if(p<=0&&h-u>=0&&d-g>=0)return Mf.subVectors(r,s),a=(h-u)/(h-u+(d-g)),e.copy(s).addScaledVector(Mf,a);let m=1/(p+x+f);return o=x*m,a=f*m,e.copy(n).addScaledVector(gr,o).addScaledVector(xr,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},bd={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},ls={h:0,s:0,l:0},Xo={h:0,s:0,l:0};function el(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}var qt=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Ri){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,De.toWorkingColorSpace(this,e),this}setRGB(t,e,n,s=De.workingColorSpace){return this.r=t,this.g=e,this.b=n,De.toWorkingColorSpace(this,s),this}setHSL(t,e,n,s=De.workingColorSpace){if(t=j0(t,1),e=_n(e,0,1),n=_n(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,o=2*n-r;this.r=el(o,r,t+1/3),this.g=el(o,r,t),this.b=el(o,r,t-1/3)}return De.toWorkingColorSpace(this,s),this}setStyle(t,e=Ri){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Ri){let n=bd[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Ar(t.r),this.g=Ar(t.g),this.b=Ar(t.b),this}copyLinearToSRGB(t){return this.r=Bc(t.r),this.g=Bc(t.g),this.b=Bc(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Ri){return De.fromWorkingColorSpace(wn.copy(this),t),Math.round(_n(wn.r*255,0,255))*65536+Math.round(_n(wn.g*255,0,255))*256+Math.round(_n(wn.b*255,0,255))}getHexString(t=Ri){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=De.workingColorSpace){De.fromWorkingColorSpace(wn.copy(this),e);let n=wn.r,s=wn.g,r=wn.b,o=Math.max(n,s,r),a=Math.min(n,s,r),c,l,u=(a+o)/2;if(a===o)c=0,l=0;else{let h=o-a;switch(l=u<=.5?h/(o+a):h/(2-o-a),o){case n:c=(s-r)/h+(s<r?6:0);break;case s:c=(r-n)/h+2;break;case r:c=(n-s)/h+4;break}c/=6}return t.h=c,t.s=l,t.l=u,t}getRGB(t,e=De.workingColorSpace){return De.fromWorkingColorSpace(wn.copy(this),e),t.r=wn.r,t.g=wn.g,t.b=wn.b,t}getStyle(t=Ri){De.fromWorkingColorSpace(wn.copy(this),t);let e=wn.r,n=wn.g,s=wn.b;return t!==Ri?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(ls),this.setHSL(ls.h+t,ls.s+e,ls.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(ls),t.getHSL(Xo);let n=Oc(ls.h,Xo.h,e),s=Oc(ls.s,Xo.s,e),r=Oc(ls.l,Xo.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},wn=new qt;qt.NAMES=bd;var dm=0,xs=class extends gs{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:dm++}),this.uuid=Br(),this.name="",this.type="Material",this.blending=Er,this.side=ms,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=ml,this.blendDst=gl,this.blendEquation=ks,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new qt(0,0,0),this.blendAlpha=0,this.depthFunc=Rr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=cf,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=cr,this.stencilZFail=cr,this.stencilZPass=cr,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Er&&(n.blending=this.blending),this.side!==ms&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==ml&&(n.blendSrc=this.blendSrc),this.blendDst!==gl&&(n.blendDst=this.blendDst),this.blendEquation!==ks&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Rr&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==cf&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==cr&&(n.stencilFail=this.stencilFail),this.stencilZFail!==cr&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==cr&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let o=[];for(let a in r){let c=r[a];delete c.metadata,o.push(c)}return o}if(e){let r=s(t.textures),o=s(t.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}},Tn=class extends xs{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new qt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new an,this.combine=Bh,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}};var rn=new L,qo=new at,$e=class{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=lf,this.updateRanges=[],this.gpuType=Ii,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)qo.fromBufferAttribute(this,e),qo.applyMatrix3(t),this.setXY(e,qo.x,qo.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)rn.fromBufferAttribute(this,e),rn.applyMatrix3(t),this.setXYZ(e,rn.x,rn.y,rn.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)rn.fromBufferAttribute(this,e),rn.applyMatrix4(t),this.setXYZ(e,rn.x,rn.y,rn.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)rn.fromBufferAttribute(this,e),rn.applyNormalMatrix(t),this.setXYZ(e,rn.x,rn.y,rn.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)rn.fromBufferAttribute(this,e),rn.transformDirection(t),this.setXYZ(e,rn.x,rn.y,rn.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=Qr(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=Bn(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=Qr(e,this.array)),e}setX(t,e){return this.normalized&&(e=Bn(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=Qr(e,this.array)),e}setY(t,e){return this.normalized&&(e=Bn(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=Qr(e,this.array)),e}setZ(t,e){return this.normalized&&(e=Bn(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=Qr(e,this.array)),e}setW(t,e){return this.normalized&&(e=Bn(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=Bn(e,this.array),n=Bn(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=Bn(e,this.array),n=Bn(n,this.array),s=Bn(s,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=Bn(e,this.array),n=Bn(n,this.array),s=Bn(s,this.array),r=Bn(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==lf&&(t.usage=this.usage),t}};var wa=class extends $e{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var Ea=class extends $e{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var Ce=class extends $e{constructor(t,e,n){super(new Float32Array(t),e,n)}},pm=0,ri=new ve,nl=new Dn,_r=new L,Zn=new Qi,so=new Qi,dn=new L,cn=class i extends gs{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:pm++}),this.uuid=Br(),this.name="",this.type="BufferGeometry",this.index=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(vd(t)?Ea:wa)(t,1):this.index=t,this}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new ge().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return ri.makeRotationFromQuaternion(t),this.applyMatrix4(ri),this}rotateX(t){return ri.makeRotationX(t),this.applyMatrix4(ri),this}rotateY(t){return ri.makeRotationY(t),this.applyMatrix4(ri),this}rotateZ(t){return ri.makeRotationZ(t),this.applyMatrix4(ri),this}translate(t,e,n){return ri.makeTranslation(t,e,n),this.applyMatrix4(ri),this}scale(t,e,n){return ri.makeScale(t,e,n),this.applyMatrix4(ri),this}lookAt(t){return nl.lookAt(t),nl.updateMatrix(),this.applyMatrix4(nl.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(_r).negate(),this.translate(_r.x,_r.y,_r.z),this}setFromPoints(t){let e=[];for(let n=0,s=t.length;n<s;n++){let r=t[n];e.push(r.x,r.y,r.z||0)}return this.setAttribute("position",new Ce(e,3)),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Qi);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new L(-1/0,-1/0,-1/0),new L(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){let r=e[n];Zn.setFromBufferAttribute(r),this.morphTargetsRelative?(dn.addVectors(this.boundingBox.min,Zn.min),this.boundingBox.expandByPoint(dn),dn.addVectors(this.boundingBox.max,Zn.max),this.boundingBox.expandByPoint(dn)):(this.boundingBox.expandByPoint(Zn.min),this.boundingBox.expandByPoint(Zn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new qs);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new L,1/0);return}if(t){let n=this.boundingSphere.center;if(Zn.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){let a=e[r];so.setFromBufferAttribute(a),this.morphTargetsRelative?(dn.addVectors(Zn.min,so.min),Zn.expandByPoint(dn),dn.addVectors(Zn.max,so.max),Zn.expandByPoint(dn)):(Zn.expandByPoint(so.min),Zn.expandByPoint(so.max))}Zn.getCenter(n);let s=0;for(let r=0,o=t.count;r<o;r++)dn.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(dn));if(e)for(let r=0,o=e.length;r<o;r++){let a=e[r],c=this.morphTargetsRelative;for(let l=0,u=a.count;l<u;l++)dn.fromBufferAttribute(a,l),c&&(_r.fromBufferAttribute(t,l),dn.add(_r)),s=Math.max(s,n.distanceToSquared(dn))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,s=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new $e(new Float32Array(4*n.count),4));let o=this.getAttribute("tangent"),a=[],c=[];for(let I=0;I<n.count;I++)a[I]=new L,c[I]=new L;let l=new L,u=new L,h=new L,f=new at,d=new at,g=new at,x=new L,p=new L;function m(I,X,y){l.fromBufferAttribute(n,I),u.fromBufferAttribute(n,X),h.fromBufferAttribute(n,y),f.fromBufferAttribute(r,I),d.fromBufferAttribute(r,X),g.fromBufferAttribute(r,y),u.sub(l),h.sub(l),d.sub(f),g.sub(f);let S=1/(d.x*g.y-g.x*d.y);isFinite(S)&&(x.copy(u).multiplyScalar(g.y).addScaledVector(h,-d.y).multiplyScalar(S),p.copy(h).multiplyScalar(d.x).addScaledVector(u,-g.x).multiplyScalar(S),a[I].add(x),a[X].add(x),a[y].add(x),c[I].add(p),c[X].add(p),c[y].add(p))}let v=this.groups;v.length===0&&(v=[{start:0,count:t.count}]);for(let I=0,X=v.length;I<X;++I){let y=v[I],S=y.start,B=y.count;for(let F=S,k=S+B;F<k;F+=3)m(t.getX(F+0),t.getX(F+1),t.getX(F+2))}let _=new L,b=new L,R=new L,C=new L;function T(I){R.fromBufferAttribute(s,I),C.copy(R);let X=a[I];_.copy(X),_.sub(R.multiplyScalar(R.dot(X))).normalize(),b.crossVectors(C,X);let S=b.dot(c[I])<0?-1:1;o.setXYZW(I,_.x,_.y,_.z,S)}for(let I=0,X=v.length;I<X;++I){let y=v[I],S=y.start,B=y.count;for(let F=S,k=S+B;F<k;F+=3)T(t.getX(F+0)),T(t.getX(F+1)),T(t.getX(F+2))}}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new $e(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let f=0,d=n.count;f<d;f++)n.setXYZ(f,0,0,0);let s=new L,r=new L,o=new L,a=new L,c=new L,l=new L,u=new L,h=new L;if(t)for(let f=0,d=t.count;f<d;f+=3){let g=t.getX(f+0),x=t.getX(f+1),p=t.getX(f+2);s.fromBufferAttribute(e,g),r.fromBufferAttribute(e,x),o.fromBufferAttribute(e,p),u.subVectors(o,r),h.subVectors(s,r),u.cross(h),a.fromBufferAttribute(n,g),c.fromBufferAttribute(n,x),l.fromBufferAttribute(n,p),a.add(u),c.add(u),l.add(u),n.setXYZ(g,a.x,a.y,a.z),n.setXYZ(x,c.x,c.y,c.z),n.setXYZ(p,l.x,l.y,l.z)}else for(let f=0,d=e.count;f<d;f+=3)s.fromBufferAttribute(e,f+0),r.fromBufferAttribute(e,f+1),o.fromBufferAttribute(e,f+2),u.subVectors(o,r),h.subVectors(s,r),u.cross(h),n.setXYZ(f+0,u.x,u.y,u.z),n.setXYZ(f+1,u.x,u.y,u.z),n.setXYZ(f+2,u.x,u.y,u.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)dn.fromBufferAttribute(t,e),dn.normalize(),t.setXYZ(e,dn.x,dn.y,dn.z)}toNonIndexed(){function t(a,c){let l=a.array,u=a.itemSize,h=a.normalized,f=new l.constructor(c.length*u),d=0,g=0;for(let x=0,p=c.length;x<p;x++){a.isInterleavedBufferAttribute?d=c[x]*a.data.stride+a.offset:d=c[x]*u;for(let m=0;m<u;m++)f[g++]=l[d++]}return new $e(f,u,h)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new i,n=this.index.array,s=this.attributes;for(let a in s){let c=s[a],l=t(c,n);e.setAttribute(a,l)}let r=this.morphAttributes;for(let a in r){let c=[],l=r[a];for(let u=0,h=l.length;u<h;u++){let f=l[u],d=t(f,n);c.push(d)}e.morphAttributes[a]=c}e.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,c=o.length;a<c;a++){let l=o[a];e.addGroup(l.start,l.count,l.materialIndex)}return e}toJSON(){let t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(t[l]=c[l]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let c in n){let l=n[c];t.data.attributes[c]=l.toJSON(t.data)}let s={},r=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],u=[];for(let h=0,f=l.length;h<f;h++){let d=l[h];u.push(d.toJSON(t.data))}u.length>0&&(s[c]=u,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(t.data.boundingSphere={center:a.center.toArray(),radius:a.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone(e));let s=t.attributes;for(let l in s){let u=s[l];this.setAttribute(l,u.clone(e))}let r=t.morphAttributes;for(let l in r){let u=[],h=r[l];for(let f=0,d=h.length;f<d;f++)u.push(h[f].clone(e));this.morphAttributes[l]=u}this.morphTargetsRelative=t.morphTargetsRelative;let o=t.groups;for(let l=0,u=o.length;l<u;l++){let h=o[l];this.addGroup(h.start,h.count,h.materialIndex)}let a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());let c=t.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},Sf=new ve,Ns=new Sa,Yo=new qs,wf=new L,Zo=new L,Jo=new L,Ko=new L,il=new L,$o=new L,Ef=new L,jo=new L,le=class extends Dn{constructor(t=new cn,e=new Tn){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,e){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;e.fromBufferAttribute(s,t);let a=this.morphTargetInfluences;if(r&&a){$o.set(0,0,0);for(let c=0,l=r.length;c<l;c++){let u=a[c],h=r[c];u!==0&&(il.fromBufferAttribute(h,t),o?$o.addScaledVector(il,u):$o.addScaledVector(il.sub(e),u))}e.add($o)}return e}raycast(t,e){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Yo.copy(n.boundingSphere),Yo.applyMatrix4(r),Ns.copy(t.ray).recast(t.near),!(Yo.containsPoint(Ns.origin)===!1&&(Ns.intersectSphere(Yo,wf)===null||Ns.origin.distanceToSquared(wf)>(t.far-t.near)**2))&&(Sf.copy(r).invert(),Ns.copy(t.ray).applyMatrix4(Sf),!(n.boundingBox!==null&&Ns.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,Ns)))}_computeIntersections(t,e,n){let s,r=this.geometry,o=this.material,a=r.index,c=r.attributes.position,l=r.attributes.uv,u=r.attributes.uv1,h=r.attributes.normal,f=r.groups,d=r.drawRange;if(a!==null)if(Array.isArray(o))for(let g=0,x=f.length;g<x;g++){let p=f[g],m=o[p.materialIndex],v=Math.max(p.start,d.start),_=Math.min(a.count,Math.min(p.start+p.count,d.start+d.count));for(let b=v,R=_;b<R;b+=3){let C=a.getX(b),T=a.getX(b+1),I=a.getX(b+2);s=Qo(this,m,t,n,l,u,h,C,T,I),s&&(s.faceIndex=Math.floor(b/3),s.face.materialIndex=p.materialIndex,e.push(s))}}else{let g=Math.max(0,d.start),x=Math.min(a.count,d.start+d.count);for(let p=g,m=x;p<m;p+=3){let v=a.getX(p),_=a.getX(p+1),b=a.getX(p+2);s=Qo(this,o,t,n,l,u,h,v,_,b),s&&(s.faceIndex=Math.floor(p/3),e.push(s))}}else if(c!==void 0)if(Array.isArray(o))for(let g=0,x=f.length;g<x;g++){let p=f[g],m=o[p.materialIndex],v=Math.max(p.start,d.start),_=Math.min(c.count,Math.min(p.start+p.count,d.start+d.count));for(let b=v,R=_;b<R;b+=3){let C=b,T=b+1,I=b+2;s=Qo(this,m,t,n,l,u,h,C,T,I),s&&(s.faceIndex=Math.floor(b/3),s.face.materialIndex=p.materialIndex,e.push(s))}}else{let g=Math.max(0,d.start),x=Math.min(c.count,d.start+d.count);for(let p=g,m=x;p<m;p+=3){let v=p,_=p+1,b=p+2;s=Qo(this,o,t,n,l,u,h,v,_,b),s&&(s.faceIndex=Math.floor(p/3),e.push(s))}}}};function mm(i,t,e,n,s,r,o,a){let c;if(t.side===En?c=n.intersectTriangle(o,r,s,!0,a):c=n.intersectTriangle(s,r,o,t.side===ms,a),c===null)return null;jo.copy(a),jo.applyMatrix4(i.matrixWorld);let l=e.ray.origin.distanceTo(jo);return l<e.near||l>e.far?null:{distance:l,point:jo.clone(),object:i}}function Qo(i,t,e,n,s,r,o,a,c,l){i.getVertexPosition(a,Zo),i.getVertexPosition(c,Jo),i.getVertexPosition(l,Ko);let u=mm(i,t,e,n,Zo,Jo,Ko,Ef);if(u){let h=new L;Vs.getBarycoord(Ef,Zo,Jo,Ko,h),s&&(u.uv=Vs.getInterpolatedAttribute(s,a,c,l,h,new at)),r&&(u.uv1=Vs.getInterpolatedAttribute(r,a,c,l,h,new at)),o&&(u.normal=Vs.getInterpolatedAttribute(o,a,c,l,h,new L),u.normal.dot(n.direction)>0&&u.normal.multiplyScalar(-1));let f={a,b:c,c:l,normal:new L,materialIndex:0};Vs.getNormal(Zo,Jo,Ko,f.normal),u.face=f,u.barycoord=h}return u}var yi=class i extends cn{constructor(t=1,e=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let c=[],l=[],u=[],h=[],f=0,d=0;g("z","y","x",-1,-1,n,e,t,o,r,0),g("z","y","x",1,-1,n,e,-t,o,r,1),g("x","z","y",1,1,t,n,e,s,o,2),g("x","z","y",1,-1,t,n,-e,s,o,3),g("x","y","z",1,-1,t,e,n,s,r,4),g("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(c),this.setAttribute("position",new Ce(l,3)),this.setAttribute("normal",new Ce(u,3)),this.setAttribute("uv",new Ce(h,2));function g(x,p,m,v,_,b,R,C,T,I,X){let y=b/T,S=R/I,B=b/2,F=R/2,k=C/2,J=T+1,O=I+1,et=0,G=0,ut=new L;for(let pt=0;pt<O;pt++){let mt=pt*S-F;for(let he=0;he<J;he++){let jt=he*y-B;ut[x]=jt*v,ut[p]=mt*_,ut[m]=k,l.push(ut.x,ut.y,ut.z),ut[x]=0,ut[p]=0,ut[m]=C>0?1:-1,u.push(ut.x,ut.y,ut.z),h.push(he/T),h.push(1-pt/I),et+=1}}for(let pt=0;pt<I;pt++)for(let mt=0;mt<T;mt++){let he=f+mt+J*pt,jt=f+mt+J*(pt+1),W=f+(mt+1)+J*(pt+1),nt=f+(mt+1)+J*pt;c.push(he,jt,nt),c.push(jt,W,nt),G+=6}a.addGroup(d,G,X),d+=G,f+=et}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};function Dr(i){let t={};for(let e in i){t[e]={};for(let n in i[e]){let s=i[e][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone():Array.isArray(s)?t[e][n]=s.slice():t[e][n]=s}}return t}function Ln(i){let t={};for(let e=0;e<i.length;e++){let n=Dr(i[e]);for(let s in n)t[s]=n[s]}return t}function gm(i){let t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function Md(i){let t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:De.workingColorSpace}var xm={clone:Dr,merge:Ln},_m=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,ym=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,oi=class extends xs{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=_m,this.fragmentShader=ym,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Dr(t.uniforms),this.uniformsGroups=gm(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?e.uniforms[s]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[s]={type:"m4",value:o.toArray()}:e.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}},Ta=class extends Dn{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ve,this.projectionMatrix=new ve,this.projectionMatrixInverse=new ve,this.coordinateSystem=Ki}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},hs=new L,Tf=new at,Af=new at,Un=class extends Ta{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=eh*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(Fc*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return eh*2*Math.atan(Math.tan(Fc*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){hs.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(hs.x,hs.y).multiplyScalar(-t/hs.z),hs.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(hs.x,hs.y).multiplyScalar(-t/hs.z)}getViewSize(t,e){return this.getViewBounds(t,Tf,Af),e.subVectors(Af,Tf)}setViewOffset(t,e,n,s,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(Fc*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let c=o.fullWidth,l=o.fullHeight;r+=o.offsetX*s/c,e-=o.offsetY*n/l,s*=o.width/c,n*=o.height/l}let a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},yr=-90,vr=1,rh=class extends Dn{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Un(yr,vr,t,e);s.layers=this.layers,this.add(s);let r=new Un(yr,vr,t,e);r.layers=this.layers,this.add(r);let o=new Un(yr,vr,t,e);o.layers=this.layers,this.add(o);let a=new Un(yr,vr,t,e);a.layers=this.layers,this.add(a);let c=new Un(yr,vr,t,e);c.layers=this.layers,this.add(c);let l=new Un(yr,vr,t,e);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,s,r,o,a,c]=e;for(let l of e)this.remove(l);if(t===Ki)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(t===ya)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let l of e)this.add(l),l.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,c,l,u]=this.children,h=t.getRenderTarget(),f=t.getActiveCubeFace(),d=t.getActiveMipmapLevel(),g=t.xr.enabled;t.xr.enabled=!1;let x=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,s),t.render(e,r),t.setRenderTarget(n,1,s),t.render(e,o),t.setRenderTarget(n,2,s),t.render(e,a),t.setRenderTarget(n,3,s),t.render(e,c),t.setRenderTarget(n,4,s),t.render(e,l),n.texture.generateMipmaps=x,t.setRenderTarget(n,5,s),t.render(e,u),t.setRenderTarget(h,f,d),t.xr.enabled=g,n.texture.needsPMREMUpdate=!0}},Aa=class extends Jn{constructor(t,e,n,s,r,o,a,c,l,u){t=t!==void 0?t:[],e=e!==void 0?e:Pr,super(t,e,n,s,r,o,a,c,l,u),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},oh=class extends ji{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new Aa(s,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:xi}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new yi(5,5,5),r=new oi({name:"CubemapFromEquirect",uniforms:Dr(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:En,blending:fs});r.uniforms.tEquirect.value=e;let o=new le(s,r),a=e.minFilter;return e.minFilter===Ws&&(e.minFilter=xi),new rh(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e,n,s){let r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,n,s);t.setRenderTarget(r)}},sl=new L,vm=new L,bm=new ge,gi=class{constructor(t=new L(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let s=sl.subVectors(n,e).cross(vm.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){let n=t.delta(sl),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let r=-(t.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||bm.getNormalMatrix(t),s=this.coplanarPoint(sl).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}},Fs=new qs,ta=new L,po=class{constructor(t=new gi,e=new gi,n=new gi,s=new gi,r=new gi,o=new gi){this.planes=[t,e,n,s,r,o]}set(t,e,n,s,r,o){let a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Ki){let n=this.planes,s=t.elements,r=s[0],o=s[1],a=s[2],c=s[3],l=s[4],u=s[5],h=s[6],f=s[7],d=s[8],g=s[9],x=s[10],p=s[11],m=s[12],v=s[13],_=s[14],b=s[15];if(n[0].setComponents(c-r,f-l,p-d,b-m).normalize(),n[1].setComponents(c+r,f+l,p+d,b+m).normalize(),n[2].setComponents(c+o,f+u,p+g,b+v).normalize(),n[3].setComponents(c-o,f-u,p-g,b-v).normalize(),n[4].setComponents(c-a,f-h,p-x,b-_).normalize(),e===Ki)n[5].setComponents(c+a,f+h,p+x,b+_).normalize();else if(e===ya)n[5].setComponents(a,h,x,_).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Fs.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Fs.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Fs)}intersectsSprite(t){return Fs.center.set(0,0,0),Fs.radius=.7071067811865476,Fs.applyMatrix4(t.matrixWorld),this.intersectsSphere(Fs)}intersectsSphere(t){let e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let s=e[n];if(ta.x=s.normal.x>0?t.max.x:t.min.x,ta.y=s.normal.y>0?t.max.y:t.min.y,ta.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(ta)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};function Sd(){let i=null,t=!1,e=null,n=null;function s(r,o){e(r,o),n=i.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function Mm(i){let t=new WeakMap;function e(a,c){let l=a.array,u=a.usage,h=l.byteLength,f=i.createBuffer();i.bindBuffer(c,f),i.bufferData(c,l,u),a.onUploadCallback();let d;if(l instanceof Float32Array)d=i.FLOAT;else if(l instanceof Uint16Array)a.isFloat16BufferAttribute?d=i.HALF_FLOAT:d=i.UNSIGNED_SHORT;else if(l instanceof Int16Array)d=i.SHORT;else if(l instanceof Uint32Array)d=i.UNSIGNED_INT;else if(l instanceof Int32Array)d=i.INT;else if(l instanceof Int8Array)d=i.BYTE;else if(l instanceof Uint8Array)d=i.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)d=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:f,type:d,bytesPerElement:l.BYTES_PER_ELEMENT,version:a.version,size:h}}function n(a,c,l){let u=c.array,h=c.updateRanges;if(i.bindBuffer(l,a),h.length===0)i.bufferSubData(l,0,u);else{h.sort((d,g)=>d.start-g.start);let f=0;for(let d=1;d<h.length;d++){let g=h[f],x=h[d];x.start<=g.start+g.count+1?g.count=Math.max(g.count,x.start+x.count-g.start):(++f,h[f]=x)}h.length=f+1;for(let d=0,g=h.length;d<g;d++){let x=h[d];i.bufferSubData(l,x.start*u.BYTES_PER_ELEMENT,u,x.start,x.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),t.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);let c=t.get(a);c&&(i.deleteBuffer(c.buffer),t.delete(a))}function o(a,c){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let u=t.get(a);(!u||u.version<a.version)&&t.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let l=t.get(a);if(l===void 0)t.set(a,e(a,c));else if(l.version<a.version){if(l.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(l.buffer,a,c),l.version=a.version}}return{get:s,remove:r,update:o}}var ts=class i extends cn{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};let r=t/2,o=e/2,a=Math.floor(n),c=Math.floor(s),l=a+1,u=c+1,h=t/a,f=e/c,d=[],g=[],x=[],p=[];for(let m=0;m<u;m++){let v=m*f-o;for(let _=0;_<l;_++){let b=_*h-r;g.push(b,-v,0),x.push(0,0,1),p.push(_/a),p.push(1-m/c)}}for(let m=0;m<c;m++)for(let v=0;v<a;v++){let _=v+l*m,b=v+l*(m+1),R=v+1+l*(m+1),C=v+1+l*m;d.push(_,b,C),d.push(b,R,C)}this.setIndex(d),this.setAttribute("position",new Ce(g,3)),this.setAttribute("normal",new Ce(x,3)),this.setAttribute("uv",new Ce(p,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.widthSegments,t.heightSegments)}},Sm=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,wm=`#ifdef USE_ALPHAHASH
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
#endif`,Em=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Tm=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Am=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Cm=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,Rm=`#ifdef USE_AOMAP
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
#endif`,Pm=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Im=`#ifdef USE_BATCHING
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
#endif`,Lm=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,Um=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Dm=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Nm=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Fm=`#ifdef USE_IRIDESCENCE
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
#endif`,Om=`#ifdef USE_BUMPMAP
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
#endif`,zm=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Bm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,km=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Vm=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Hm=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Gm=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Wm=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Xm=`#if defined( USE_COLOR_ALPHA )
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
#endif`,qm=`#define PI 3.141592653589793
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
} // validated`,Ym=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,Zm=`vec3 transformedNormal = objectNormal;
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
#endif`,Jm=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Km=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,$m=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,jm=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Qm="gl_FragColor = linearToOutputTexel( gl_FragColor );",tg=`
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
}`,eg=`#ifdef USE_ENVMAP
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
#endif`,ng=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,ig=`#ifdef USE_ENVMAP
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
#endif`,sg=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,rg=`#ifdef USE_ENVMAP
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
#endif`,og=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,ag=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,cg=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,lg=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,hg=`#ifdef USE_GRADIENTMAP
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
}`,ug=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,fg=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,dg=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,pg=`uniform bool receiveShadow;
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
#endif`,mg=`#ifdef USE_ENVMAP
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
#endif`,gg=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,xg=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,_g=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,yg=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,vg=`PhysicalMaterial material;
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
#endif`,bg=`struct PhysicalMaterial {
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
}`,Mg=`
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
#endif`,Sg=`#if defined( RE_IndirectDiffuse )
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
#endif`,wg=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Eg=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Tg=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Ag=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Cg=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,Rg=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = vec4( mix( pow( sampledDiffuseColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), sampledDiffuseColor.rgb * 0.0773993808, vec3( lessThanEqual( sampledDiffuseColor.rgb, vec3( 0.04045 ) ) ) ), sampledDiffuseColor.w );
	
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Pg=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Ig=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Lg=`#if defined( USE_POINTS_UV )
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
#endif`,Ug=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Dg=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,Ng=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Fg=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Og=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,zg=`#ifdef USE_MORPHTARGETS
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
#endif`,Bg=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,kg=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Vg=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,Hg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Gg=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Wg=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,Xg=`#ifdef USE_NORMALMAP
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
#endif`,qg=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Yg=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Zg=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Jg=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Kg=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,$g=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,jg=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Qg=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,tx=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,ex=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,nx=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,ix=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,sx=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,rx=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,ox=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,ax=`float getShadowMask() {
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
}`,cx=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,lx=`#ifdef USE_SKINNING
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
#endif`,hx=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,ux=`#ifdef USE_SKINNING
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
#endif`,fx=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,dx=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,px=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,mx=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,gx=`#ifdef USE_TRANSMISSION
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
#endif`,xx=`#ifdef USE_TRANSMISSION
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
#endif`,_x=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,yx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,vx=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,bx=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,Mx=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Sx=`uniform sampler2D t2D;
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
}`,wx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Ex=`#ifdef ENVMAP_TYPE_CUBE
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
}`,Tx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Ax=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Cx=`#include <common>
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
}`,Rx=`#if DEPTH_PACKING == 3200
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
}`,Px=`#define DISTANCE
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
}`,Ix=`#define DISTANCE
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
}`,Lx=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Ux=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Dx=`uniform float scale;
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
}`,Nx=`uniform vec3 diffuse;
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
}`,Fx=`#include <common>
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
}`,Ox=`uniform vec3 diffuse;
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
}`,zx=`#define LAMBERT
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
}`,Bx=`#define LAMBERT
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
}`,kx=`#define MATCAP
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
}`,Vx=`#define MATCAP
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
}`,Hx=`#define NORMAL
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
}`,Gx=`#define NORMAL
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
}`,Wx=`#define PHONG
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
}`,Xx=`#define PHONG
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
}`,qx=`#define STANDARD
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
}`,Yx=`#define STANDARD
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
}`,Zx=`#define TOON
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
}`,Jx=`#define TOON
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
}`,Kx=`uniform float size;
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
}`,$x=`uniform vec3 diffuse;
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
}`,jx=`#include <common>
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
}`,Qx=`uniform vec3 color;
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
}`,t1=`uniform float rotation;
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
}`,e1=`uniform vec3 diffuse;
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
}`,me={alphahash_fragment:Sm,alphahash_pars_fragment:wm,alphamap_fragment:Em,alphamap_pars_fragment:Tm,alphatest_fragment:Am,alphatest_pars_fragment:Cm,aomap_fragment:Rm,aomap_pars_fragment:Pm,batching_pars_vertex:Im,batching_vertex:Lm,begin_vertex:Um,beginnormal_vertex:Dm,bsdfs:Nm,iridescence_fragment:Fm,bumpmap_pars_fragment:Om,clipping_planes_fragment:zm,clipping_planes_pars_fragment:Bm,clipping_planes_pars_vertex:km,clipping_planes_vertex:Vm,color_fragment:Hm,color_pars_fragment:Gm,color_pars_vertex:Wm,color_vertex:Xm,common:qm,cube_uv_reflection_fragment:Ym,defaultnormal_vertex:Zm,displacementmap_pars_vertex:Jm,displacementmap_vertex:Km,emissivemap_fragment:$m,emissivemap_pars_fragment:jm,colorspace_fragment:Qm,colorspace_pars_fragment:tg,envmap_fragment:eg,envmap_common_pars_fragment:ng,envmap_pars_fragment:ig,envmap_pars_vertex:sg,envmap_physical_pars_fragment:mg,envmap_vertex:rg,fog_vertex:og,fog_pars_vertex:ag,fog_fragment:cg,fog_pars_fragment:lg,gradientmap_pars_fragment:hg,lightmap_pars_fragment:ug,lights_lambert_fragment:fg,lights_lambert_pars_fragment:dg,lights_pars_begin:pg,lights_toon_fragment:gg,lights_toon_pars_fragment:xg,lights_phong_fragment:_g,lights_phong_pars_fragment:yg,lights_physical_fragment:vg,lights_physical_pars_fragment:bg,lights_fragment_begin:Mg,lights_fragment_maps:Sg,lights_fragment_end:wg,logdepthbuf_fragment:Eg,logdepthbuf_pars_fragment:Tg,logdepthbuf_pars_vertex:Ag,logdepthbuf_vertex:Cg,map_fragment:Rg,map_pars_fragment:Pg,map_particle_fragment:Ig,map_particle_pars_fragment:Lg,metalnessmap_fragment:Ug,metalnessmap_pars_fragment:Dg,morphinstance_vertex:Ng,morphcolor_vertex:Fg,morphnormal_vertex:Og,morphtarget_pars_vertex:zg,morphtarget_vertex:Bg,normal_fragment_begin:kg,normal_fragment_maps:Vg,normal_pars_fragment:Hg,normal_pars_vertex:Gg,normal_vertex:Wg,normalmap_pars_fragment:Xg,clearcoat_normal_fragment_begin:qg,clearcoat_normal_fragment_maps:Yg,clearcoat_pars_fragment:Zg,iridescence_pars_fragment:Jg,opaque_fragment:Kg,packing:$g,premultiplied_alpha_fragment:jg,project_vertex:Qg,dithering_fragment:tx,dithering_pars_fragment:ex,roughnessmap_fragment:nx,roughnessmap_pars_fragment:ix,shadowmap_pars_fragment:sx,shadowmap_pars_vertex:rx,shadowmap_vertex:ox,shadowmask_pars_fragment:ax,skinbase_vertex:cx,skinning_pars_vertex:lx,skinning_vertex:hx,skinnormal_vertex:ux,specularmap_fragment:fx,specularmap_pars_fragment:dx,tonemapping_fragment:px,tonemapping_pars_fragment:mx,transmission_fragment:gx,transmission_pars_fragment:xx,uv_pars_fragment:_x,uv_pars_vertex:yx,uv_vertex:vx,worldpos_vertex:bx,background_vert:Mx,background_frag:Sx,backgroundCube_vert:wx,backgroundCube_frag:Ex,cube_vert:Tx,cube_frag:Ax,depth_vert:Cx,depth_frag:Rx,distanceRGBA_vert:Px,distanceRGBA_frag:Ix,equirect_vert:Lx,equirect_frag:Ux,linedashed_vert:Dx,linedashed_frag:Nx,meshbasic_vert:Fx,meshbasic_frag:Ox,meshlambert_vert:zx,meshlambert_frag:Bx,meshmatcap_vert:kx,meshmatcap_frag:Vx,meshnormal_vert:Hx,meshnormal_frag:Gx,meshphong_vert:Wx,meshphong_frag:Xx,meshphysical_vert:qx,meshphysical_frag:Yx,meshtoon_vert:Zx,meshtoon_frag:Jx,points_vert:Kx,points_frag:$x,shadow_vert:jx,shadow_frag:Qx,sprite_vert:t1,sprite_frag:e1},yt={common:{diffuse:{value:new qt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new ge},alphaMap:{value:null},alphaMapTransform:{value:new ge},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new ge}},envmap:{envMap:{value:null},envMapRotation:{value:new ge},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new ge}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new ge}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new ge},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new ge},normalScale:{value:new at(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new ge},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new ge}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new ge}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new ge}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new qt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new qt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new ge},alphaTest:{value:0},uvTransform:{value:new ge}},sprite:{diffuse:{value:new qt(16777215)},opacity:{value:1},center:{value:new at(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new ge},alphaMap:{value:null},alphaMapTransform:{value:new ge},alphaTest:{value:0}}},Pi={basic:{uniforms:Ln([yt.common,yt.specularmap,yt.envmap,yt.aomap,yt.lightmap,yt.fog]),vertexShader:me.meshbasic_vert,fragmentShader:me.meshbasic_frag},lambert:{uniforms:Ln([yt.common,yt.specularmap,yt.envmap,yt.aomap,yt.lightmap,yt.emissivemap,yt.bumpmap,yt.normalmap,yt.displacementmap,yt.fog,yt.lights,{emissive:{value:new qt(0)}}]),vertexShader:me.meshlambert_vert,fragmentShader:me.meshlambert_frag},phong:{uniforms:Ln([yt.common,yt.specularmap,yt.envmap,yt.aomap,yt.lightmap,yt.emissivemap,yt.bumpmap,yt.normalmap,yt.displacementmap,yt.fog,yt.lights,{emissive:{value:new qt(0)},specular:{value:new qt(1118481)},shininess:{value:30}}]),vertexShader:me.meshphong_vert,fragmentShader:me.meshphong_frag},standard:{uniforms:Ln([yt.common,yt.envmap,yt.aomap,yt.lightmap,yt.emissivemap,yt.bumpmap,yt.normalmap,yt.displacementmap,yt.roughnessmap,yt.metalnessmap,yt.fog,yt.lights,{emissive:{value:new qt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:me.meshphysical_vert,fragmentShader:me.meshphysical_frag},toon:{uniforms:Ln([yt.common,yt.aomap,yt.lightmap,yt.emissivemap,yt.bumpmap,yt.normalmap,yt.displacementmap,yt.gradientmap,yt.fog,yt.lights,{emissive:{value:new qt(0)}}]),vertexShader:me.meshtoon_vert,fragmentShader:me.meshtoon_frag},matcap:{uniforms:Ln([yt.common,yt.bumpmap,yt.normalmap,yt.displacementmap,yt.fog,{matcap:{value:null}}]),vertexShader:me.meshmatcap_vert,fragmentShader:me.meshmatcap_frag},points:{uniforms:Ln([yt.points,yt.fog]),vertexShader:me.points_vert,fragmentShader:me.points_frag},dashed:{uniforms:Ln([yt.common,yt.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:me.linedashed_vert,fragmentShader:me.linedashed_frag},depth:{uniforms:Ln([yt.common,yt.displacementmap]),vertexShader:me.depth_vert,fragmentShader:me.depth_frag},normal:{uniforms:Ln([yt.common,yt.bumpmap,yt.normalmap,yt.displacementmap,{opacity:{value:1}}]),vertexShader:me.meshnormal_vert,fragmentShader:me.meshnormal_frag},sprite:{uniforms:Ln([yt.sprite,yt.fog]),vertexShader:me.sprite_vert,fragmentShader:me.sprite_frag},background:{uniforms:{uvTransform:{value:new ge},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:me.background_vert,fragmentShader:me.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new ge}},vertexShader:me.backgroundCube_vert,fragmentShader:me.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:me.cube_vert,fragmentShader:me.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:me.equirect_vert,fragmentShader:me.equirect_frag},distanceRGBA:{uniforms:Ln([yt.common,yt.displacementmap,{referencePosition:{value:new L},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:me.distanceRGBA_vert,fragmentShader:me.distanceRGBA_frag},shadow:{uniforms:Ln([yt.lights,yt.fog,{color:{value:new qt(0)},opacity:{value:1}}]),vertexShader:me.shadow_vert,fragmentShader:me.shadow_frag}};Pi.physical={uniforms:Ln([Pi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new ge},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new ge},clearcoatNormalScale:{value:new at(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new ge},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new ge},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new ge},sheen:{value:0},sheenColor:{value:new qt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new ge},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new ge},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new ge},transmissionSamplerSize:{value:new at},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new ge},attenuationDistance:{value:0},attenuationColor:{value:new qt(0)},specularColor:{value:new qt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new ge},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new ge},anisotropyVector:{value:new at},anisotropyMap:{value:null},anisotropyMapTransform:{value:new ge}}]),vertexShader:me.meshphysical_vert,fragmentShader:me.meshphysical_frag};var ea={r:0,b:0,g:0},Os=new an,n1=new ve;function i1(i,t,e,n,s,r,o){let a=new qt(0),c=r===!0?0:1,l,u,h=null,f=0,d=null;function g(v){let _=v.isScene===!0?v.background:null;return _&&_.isTexture&&(_=(v.backgroundBlurriness>0?e:t).get(_)),_}function x(v){let _=!1,b=g(v);b===null?m(a,c):b&&b.isColor&&(m(b,1),_=!0);let R=i.xr.getEnvironmentBlendMode();R==="additive"?n.buffers.color.setClear(0,0,0,1,o):R==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,o),(i.autoClear||_)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function p(v,_){let b=g(_);b&&(b.isCubeTexture||b.mapping===Ka)?(u===void 0&&(u=new le(new yi(1,1,1),new oi({name:"BackgroundCubeMaterial",uniforms:Dr(Pi.backgroundCube.uniforms),vertexShader:Pi.backgroundCube.vertexShader,fragmentShader:Pi.backgroundCube.fragmentShader,side:En,depthTest:!1,depthWrite:!1,fog:!1})),u.geometry.deleteAttribute("normal"),u.geometry.deleteAttribute("uv"),u.onBeforeRender=function(R,C,T){this.matrixWorld.copyPosition(T.matrixWorld)},Object.defineProperty(u.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(u)),Os.copy(_.backgroundRotation),Os.x*=-1,Os.y*=-1,Os.z*=-1,b.isCubeTexture&&b.isRenderTargetTexture===!1&&(Os.y*=-1,Os.z*=-1),u.material.uniforms.envMap.value=b,u.material.uniforms.flipEnvMap.value=b.isCubeTexture&&b.isRenderTargetTexture===!1?-1:1,u.material.uniforms.backgroundBlurriness.value=_.backgroundBlurriness,u.material.uniforms.backgroundIntensity.value=_.backgroundIntensity,u.material.uniforms.backgroundRotation.value.setFromMatrix4(n1.makeRotationFromEuler(Os)),u.material.toneMapped=De.getTransfer(b.colorSpace)!==qe,(h!==b||f!==b.version||d!==i.toneMapping)&&(u.material.needsUpdate=!0,h=b,f=b.version,d=i.toneMapping),u.layers.enableAll(),v.unshift(u,u.geometry,u.material,0,0,null)):b&&b.isTexture&&(l===void 0&&(l=new le(new ts(2,2),new oi({name:"BackgroundMaterial",uniforms:Dr(Pi.background.uniforms),vertexShader:Pi.background.vertexShader,fragmentShader:Pi.background.fragmentShader,side:ms,depthTest:!1,depthWrite:!1,fog:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(l)),l.material.uniforms.t2D.value=b,l.material.uniforms.backgroundIntensity.value=_.backgroundIntensity,l.material.toneMapped=De.getTransfer(b.colorSpace)!==qe,b.matrixAutoUpdate===!0&&b.updateMatrix(),l.material.uniforms.uvTransform.value.copy(b.matrix),(h!==b||f!==b.version||d!==i.toneMapping)&&(l.material.needsUpdate=!0,h=b,f=b.version,d=i.toneMapping),l.layers.enableAll(),v.unshift(l,l.geometry,l.material,0,0,null))}function m(v,_){v.getRGB(ea,Md(i)),n.buffers.color.setClear(ea.r,ea.g,ea.b,_,o)}return{getClearColor:function(){return a},setClearColor:function(v,_=1){a.set(v),c=_,m(a,c)},getClearAlpha:function(){return c},setClearAlpha:function(v){c=v,m(a,c)},render:x,addToRenderList:p}}function s1(i,t){let e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=f(null),r=s,o=!1;function a(y,S,B,F,k){let J=!1,O=h(F,B,S);r!==O&&(r=O,l(r.object)),J=d(y,F,B,k),J&&g(y,F,B,k),k!==null&&t.update(k,i.ELEMENT_ARRAY_BUFFER),(J||o)&&(o=!1,b(y,S,B,F),k!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(k).buffer))}function c(){return i.createVertexArray()}function l(y){return i.bindVertexArray(y)}function u(y){return i.deleteVertexArray(y)}function h(y,S,B){let F=B.wireframe===!0,k=n[y.id];k===void 0&&(k={},n[y.id]=k);let J=k[S.id];J===void 0&&(J={},k[S.id]=J);let O=J[F];return O===void 0&&(O=f(c()),J[F]=O),O}function f(y){let S=[],B=[],F=[];for(let k=0;k<e;k++)S[k]=0,B[k]=0,F[k]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:S,enabledAttributes:B,attributeDivisors:F,object:y,attributes:{},index:null}}function d(y,S,B,F){let k=r.attributes,J=S.attributes,O=0,et=B.getAttributes();for(let G in et)if(et[G].location>=0){let pt=k[G],mt=J[G];if(mt===void 0&&(G==="instanceMatrix"&&y.instanceMatrix&&(mt=y.instanceMatrix),G==="instanceColor"&&y.instanceColor&&(mt=y.instanceColor)),pt===void 0||pt.attribute!==mt||mt&&pt.data!==mt.data)return!0;O++}return r.attributesNum!==O||r.index!==F}function g(y,S,B,F){let k={},J=S.attributes,O=0,et=B.getAttributes();for(let G in et)if(et[G].location>=0){let pt=J[G];pt===void 0&&(G==="instanceMatrix"&&y.instanceMatrix&&(pt=y.instanceMatrix),G==="instanceColor"&&y.instanceColor&&(pt=y.instanceColor));let mt={};mt.attribute=pt,pt&&pt.data&&(mt.data=pt.data),k[G]=mt,O++}r.attributes=k,r.attributesNum=O,r.index=F}function x(){let y=r.newAttributes;for(let S=0,B=y.length;S<B;S++)y[S]=0}function p(y){m(y,0)}function m(y,S){let B=r.newAttributes,F=r.enabledAttributes,k=r.attributeDivisors;B[y]=1,F[y]===0&&(i.enableVertexAttribArray(y),F[y]=1),k[y]!==S&&(i.vertexAttribDivisor(y,S),k[y]=S)}function v(){let y=r.newAttributes,S=r.enabledAttributes;for(let B=0,F=S.length;B<F;B++)S[B]!==y[B]&&(i.disableVertexAttribArray(B),S[B]=0)}function _(y,S,B,F,k,J,O){O===!0?i.vertexAttribIPointer(y,S,B,k,J):i.vertexAttribPointer(y,S,B,F,k,J)}function b(y,S,B,F){x();let k=F.attributes,J=B.getAttributes(),O=S.defaultAttributeValues;for(let et in J){let G=J[et];if(G.location>=0){let ut=k[et];if(ut===void 0&&(et==="instanceMatrix"&&y.instanceMatrix&&(ut=y.instanceMatrix),et==="instanceColor"&&y.instanceColor&&(ut=y.instanceColor)),ut!==void 0){let pt=ut.normalized,mt=ut.itemSize,he=t.get(ut);if(he===void 0)continue;let jt=he.buffer,W=he.type,nt=he.bytesPerElement,Pt=W===i.INT||W===i.UNSIGNED_INT||ut.gpuType===Vh;if(ut.isInterleavedBufferAttribute){let vt=ut.data,ee=vt.stride,Qt=ut.offset;if(vt.isInstancedInterleavedBuffer){for(let ce=0;ce<G.locationSize;ce++)m(G.location+ce,vt.meshPerAttribute);y.isInstancedMesh!==!0&&F._maxInstanceCount===void 0&&(F._maxInstanceCount=vt.meshPerAttribute*vt.count)}else for(let ce=0;ce<G.locationSize;ce++)p(G.location+ce);i.bindBuffer(i.ARRAY_BUFFER,jt);for(let ce=0;ce<G.locationSize;ce++)_(G.location+ce,mt/G.locationSize,W,pt,ee*nt,(Qt+mt/G.locationSize*ce)*nt,Pt)}else{if(ut.isInstancedBufferAttribute){for(let vt=0;vt<G.locationSize;vt++)m(G.location+vt,ut.meshPerAttribute);y.isInstancedMesh!==!0&&F._maxInstanceCount===void 0&&(F._maxInstanceCount=ut.meshPerAttribute*ut.count)}else for(let vt=0;vt<G.locationSize;vt++)p(G.location+vt);i.bindBuffer(i.ARRAY_BUFFER,jt);for(let vt=0;vt<G.locationSize;vt++)_(G.location+vt,mt/G.locationSize,W,pt,mt*nt,mt/G.locationSize*vt*nt,Pt)}}else if(O!==void 0){let pt=O[et];if(pt!==void 0)switch(pt.length){case 2:i.vertexAttrib2fv(G.location,pt);break;case 3:i.vertexAttrib3fv(G.location,pt);break;case 4:i.vertexAttrib4fv(G.location,pt);break;default:i.vertexAttrib1fv(G.location,pt)}}}}v()}function R(){I();for(let y in n){let S=n[y];for(let B in S){let F=S[B];for(let k in F)u(F[k].object),delete F[k];delete S[B]}delete n[y]}}function C(y){if(n[y.id]===void 0)return;let S=n[y.id];for(let B in S){let F=S[B];for(let k in F)u(F[k].object),delete F[k];delete S[B]}delete n[y.id]}function T(y){for(let S in n){let B=n[S];if(B[y.id]===void 0)continue;let F=B[y.id];for(let k in F)u(F[k].object),delete F[k];delete B[y.id]}}function I(){X(),o=!0,r!==s&&(r=s,l(r.object))}function X(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:I,resetDefaultState:X,dispose:R,releaseStatesOfGeometry:C,releaseStatesOfProgram:T,initAttributes:x,enableAttribute:p,disableUnusedAttributes:v}}function r1(i,t,e){let n;function s(l){n=l}function r(l,u){i.drawArrays(n,l,u),e.update(u,n,1)}function o(l,u,h){h!==0&&(i.drawArraysInstanced(n,l,u,h),e.update(u,n,h))}function a(l,u,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,u,0,h);let d=0;for(let g=0;g<h;g++)d+=u[g];e.update(d,n,1)}function c(l,u,h,f){if(h===0)return;let d=t.get("WEBGL_multi_draw");if(d===null)for(let g=0;g<l.length;g++)o(l[g],u[g],f[g]);else{d.multiDrawArraysInstancedWEBGL(n,l,0,u,0,f,0,h);let g=0;for(let x=0;x<h;x++)g+=u[x];for(let x=0;x<f.length;x++)e.update(g,n,f[x])}}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a,this.renderMultiDrawInstances=c}function o1(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let T=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(T.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(T){return!(T!==_i&&n.convert(T)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(T){let I=T===yo&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(T!==$i&&n.convert(T)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&T!==Ii&&!I)}function c(T){if(T==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";T="mediump"}return T==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=e.precision!==void 0?e.precision:"highp",u=c(l);u!==l&&(console.warn("THREE.WebGLRenderer:",l,"not supported, using",u,"instead."),l=u);let h=e.logarithmicDepthBuffer===!0,f=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control");if(f===!0){let T=t.get("EXT_clip_control");T.clipControlEXT(T.LOWER_LEFT_EXT,T.ZERO_TO_ONE_EXT)}let d=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),g=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=i.getParameter(i.MAX_TEXTURE_SIZE),p=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),m=i.getParameter(i.MAX_VERTEX_ATTRIBS),v=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),_=i.getParameter(i.MAX_VARYING_VECTORS),b=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),R=g>0,C=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:a,precision:l,logarithmicDepthBuffer:h,reverseDepthBuffer:f,maxTextures:d,maxVertexTextures:g,maxTextureSize:x,maxCubemapSize:p,maxAttributes:m,maxVertexUniforms:v,maxVaryings:_,maxFragmentUniforms:b,vertexTextures:R,maxSamples:C}}function a1(i){let t=this,e=null,n=0,s=!1,r=!1,o=new gi,a=new ge,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(h,f){let d=h.length!==0||f||n!==0||s;return s=f,n=h.length,d},this.beginShadows=function(){r=!0,u(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(h,f){e=u(h,f,0)},this.setState=function(h,f,d){let g=h.clippingPlanes,x=h.clipIntersection,p=h.clipShadows,m=i.get(h);if(!s||g===null||g.length===0||r&&!p)r?u(null):l();else{let v=r?0:n,_=v*4,b=m.clippingState||null;c.value=b,b=u(g,f,_,d);for(let R=0;R!==_;++R)b[R]=e[R];m.clippingState=b,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=v}};function l(){c.value!==e&&(c.value=e,c.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function u(h,f,d,g){let x=h!==null?h.length:0,p=null;if(x!==0){if(p=c.value,g!==!0||p===null){let m=d+x*4,v=f.matrixWorldInverse;a.getNormalMatrix(v),(p===null||p.length<m)&&(p=new Float32Array(m));for(let _=0,b=d;_!==x;++_,b+=4)o.copy(h[_]).applyMatrix4(v,a),o.normal.toArray(p,b),p[b+3]=o.constant}c.value=p,c.needsUpdate=!0}return t.numPlanes=x,t.numIntersection=0,p}}function c1(i){let t=new WeakMap;function e(o,a){return a===wl?o.mapping=Pr:a===El&&(o.mapping=Ir),o}function n(o){if(o&&o.isTexture){let a=o.mapping;if(a===wl||a===El)if(t.has(o)){let c=t.get(o).texture;return e(c,o.mapping)}else{let c=o.image;if(c&&c.height>0){let l=new oh(c.height);return l.fromEquirectangularTexture(i,o),t.set(o,l),o.addEventListener("dispose",s),e(l.texture,o.mapping)}else return null}}return o}function s(o){let a=o.target;a.removeEventListener("dispose",s);let c=t.get(a);c!==void 0&&(t.delete(a),c.dispose())}function r(){t=new WeakMap}return{get:n,dispose:r}}var Ca=class extends Ta{constructor(t=-1,e=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-t,o=n+t,a=s+e,c=s-e;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,u=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,o=r+l*this.view.width,a-=u*this.view.offsetY,c=a-u*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,c,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},Sr=4,Cf=[.125,.215,.35,.446,.526,.582],Hs=20,rl=new Ca,Rf=new qt,ol=null,al=0,cl=0,ll=!1,Bs=(1+Math.sqrt(5))/2,br=1/Bs,Pf=[new L(-Bs,br,0),new L(Bs,br,0),new L(-br,0,Bs),new L(br,0,Bs),new L(0,Bs,-br),new L(0,Bs,br),new L(-1,1,-1),new L(1,1,-1),new L(-1,1,1),new L(1,1,1)],Nr=class{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,s=100){ol=this._renderer.getRenderTarget(),al=this._renderer.getActiveCubeFace(),cl=this._renderer.getActiveMipmapLevel(),ll=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);let r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(t,n,s,r),e>0&&this._blur(r,0,0,e),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Uf(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Lf(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(ol,al,cl),this._renderer.xr.enabled=ll,t.scissorTest=!1,na(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===Pr||t.mapping===Ir?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),ol=this._renderer.getRenderTarget(),al=this._renderer.getActiveCubeFace(),cl=this._renderer.getActiveMipmapLevel(),ll=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:xi,minFilter:xi,generateMipmaps:!1,type:yo,format:_i,colorSpace:bs,depthBuffer:!1},s=If(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=If(t,e,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=l1(r)),this._blurMaterial=h1(r,t,e)}return s}_compileMaterial(t){let e=new le(this._lodPlanes[0],t);this._renderer.compile(e,rl)}_sceneToCubeUV(t,e,n,s){let a=new Un(90,1,e,n),c=[1,-1,1,1,1,1],l=[1,1,1,-1,-1,-1],u=this._renderer,h=u.autoClear,f=u.toneMapping;u.getClearColor(Rf),u.toneMapping=ds,u.autoClear=!1;let d=new Tn({name:"PMREM.Background",side:En,depthWrite:!1,depthTest:!1}),g=new le(new yi,d),x=!1,p=t.background;p?p.isColor&&(d.color.copy(p),t.background=null,x=!0):(d.color.copy(Rf),x=!0);for(let m=0;m<6;m++){let v=m%3;v===0?(a.up.set(0,c[m],0),a.lookAt(l[m],0,0)):v===1?(a.up.set(0,0,c[m]),a.lookAt(0,l[m],0)):(a.up.set(0,c[m],0),a.lookAt(0,0,l[m]));let _=this._cubeSize;na(s,v*_,m>2?_:0,_,_),u.setRenderTarget(s),x&&u.render(g,a),u.render(t,a)}g.geometry.dispose(),g.material.dispose(),u.toneMapping=f,u.autoClear=h,t.background=p}_textureToCubeUV(t,e){let n=this._renderer,s=t.mapping===Pr||t.mapping===Ir;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=Uf()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=Lf());let r=s?this._cubemapMaterial:this._equirectMaterial,o=new le(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=t;let c=this._cubeSize;na(e,0,0,3*c,2*c),n.setRenderTarget(e),n.render(o,rl)}_applyPMREM(t){let e=this._renderer,n=e.autoClear;e.autoClear=!1;let s=this._lodPlanes.length;for(let r=1;r<s;r++){let o=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),a=Pf[(s-r-1)%Pf.length];this._blur(t,r-1,r,o,a)}e.autoClear=n}_blur(t,e,n,s,r){let o=this._pingPongRenderTarget;this._halfBlur(t,o,e,n,s,"latitudinal",r),this._halfBlur(o,t,n,n,s,"longitudinal",r)}_halfBlur(t,e,n,s,r,o,a){let c=this._renderer,l=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let u=3,h=new le(this._lodPlanes[s],l),f=l.uniforms,d=this._sizeLods[n]-1,g=isFinite(r)?Math.PI/(2*d):2*Math.PI/(2*Hs-1),x=r/g,p=isFinite(r)?1+Math.floor(u*x):Hs;p>Hs&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${p} samples when the maximum is set to ${Hs}`);let m=[],v=0;for(let T=0;T<Hs;++T){let I=T/x,X=Math.exp(-I*I/2);m.push(X),T===0?v+=X:T<p&&(v+=2*X)}for(let T=0;T<m.length;T++)m[T]=m[T]/v;f.envMap.value=t.texture,f.samples.value=p,f.weights.value=m,f.latitudinal.value=o==="latitudinal",a&&(f.poleAxis.value=a);let{_lodMax:_}=this;f.dTheta.value=g,f.mipInt.value=_-n;let b=this._sizeLods[s],R=3*b*(s>_-Sr?s-_+Sr:0),C=4*(this._cubeSize-b);na(e,R,C,3*b,2*b),c.setRenderTarget(e),c.render(h,rl)}};function l1(i){let t=[],e=[],n=[],s=i,r=i-Sr+1+Cf.length;for(let o=0;o<r;o++){let a=Math.pow(2,s);e.push(a);let c=1/a;o>i-Sr?c=Cf[o-i+Sr-1]:o===0&&(c=0),n.push(c);let l=1/(a-2),u=-l,h=1+l,f=[u,u,h,u,h,h,u,u,h,h,u,h],d=6,g=6,x=3,p=2,m=1,v=new Float32Array(x*g*d),_=new Float32Array(p*g*d),b=new Float32Array(m*g*d);for(let C=0;C<d;C++){let T=C%3*2/3-1,I=C>2?0:-1,X=[T,I,0,T+2/3,I,0,T+2/3,I+1,0,T,I,0,T+2/3,I+1,0,T,I+1,0];v.set(X,x*g*C),_.set(f,p*g*C);let y=[C,C,C,C,C,C];b.set(y,m*g*C)}let R=new cn;R.setAttribute("position",new $e(v,x)),R.setAttribute("uv",new $e(_,p)),R.setAttribute("faceIndex",new $e(b,m)),t.push(R),s>Sr&&s--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function If(i,t,e){let n=new ji(i,t,e);return n.texture.mapping=Ka,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function na(i,t,e,n,s){i.viewport.set(t,e,n,s),i.scissor.set(t,e,n,s)}function h1(i,t,e){let n=new Float32Array(Hs),s=new L(0,1,0);return new oi({name:"SphericalGaussianBlur",defines:{n:Hs,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:Kh(),fragmentShader:`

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
		`,blending:fs,depthTest:!1,depthWrite:!1})}function Lf(){return new oi({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:Kh(),fragmentShader:`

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
		`,blending:fs,depthTest:!1,depthWrite:!1})}function Uf(){return new oi({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:Kh(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:fs,depthTest:!1,depthWrite:!1})}function Kh(){return`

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
	`}function u1(i){let t=new WeakMap,e=null;function n(a){if(a&&a.isTexture){let c=a.mapping,l=c===wl||c===El,u=c===Pr||c===Ir;if(l||u){let h=t.get(a),f=h!==void 0?h.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==f)return e===null&&(e=new Nr(i)),h=l?e.fromEquirectangular(a,h):e.fromCubemap(a,h),h.texture.pmremVersion=a.pmremVersion,t.set(a,h),h.texture;if(h!==void 0)return h.texture;{let d=a.image;return l&&d&&d.height>0||u&&d&&s(d)?(e===null&&(e=new Nr(i)),h=l?e.fromEquirectangular(a):e.fromCubemap(a),h.texture.pmremVersion=a.pmremVersion,t.set(a,h),a.addEventListener("dispose",r),h.texture):null}}}return a}function s(a){let c=0,l=6;for(let u=0;u<l;u++)a[u]!==void 0&&c++;return c===l}function r(a){let c=a.target;c.removeEventListener("dispose",r);let l=t.get(c);l!==void 0&&(t.delete(c),l.dispose())}function o(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:o}}function f1(i){let t={};function e(n){if(t[n]!==void 0)return t[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let s=e(n);return s===null&&pa("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function d1(i,t,e,n){let s={},r=new WeakMap;function o(h){let f=h.target;f.index!==null&&t.remove(f.index);for(let g in f.attributes)t.remove(f.attributes[g]);for(let g in f.morphAttributes){let x=f.morphAttributes[g];for(let p=0,m=x.length;p<m;p++)t.remove(x[p])}f.removeEventListener("dispose",o),delete s[f.id];let d=r.get(f);d&&(t.remove(d),r.delete(f)),n.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,e.memory.geometries--}function a(h,f){return s[f.id]===!0||(f.addEventListener("dispose",o),s[f.id]=!0,e.memory.geometries++),f}function c(h){let f=h.attributes;for(let g in f)t.update(f[g],i.ARRAY_BUFFER);let d=h.morphAttributes;for(let g in d){let x=d[g];for(let p=0,m=x.length;p<m;p++)t.update(x[p],i.ARRAY_BUFFER)}}function l(h){let f=[],d=h.index,g=h.attributes.position,x=0;if(d!==null){let v=d.array;x=d.version;for(let _=0,b=v.length;_<b;_+=3){let R=v[_+0],C=v[_+1],T=v[_+2];f.push(R,C,C,T,T,R)}}else if(g!==void 0){let v=g.array;x=g.version;for(let _=0,b=v.length/3-1;_<b;_+=3){let R=_+0,C=_+1,T=_+2;f.push(R,C,C,T,T,R)}}else return;let p=new(vd(f)?Ea:wa)(f,1);p.version=x;let m=r.get(h);m&&t.remove(m),r.set(h,p)}function u(h){let f=r.get(h);if(f){let d=h.index;d!==null&&f.version<d.version&&l(h)}else l(h);return r.get(h)}return{get:a,update:c,getWireframeAttribute:u}}function p1(i,t,e){let n;function s(f){n=f}let r,o;function a(f){r=f.type,o=f.bytesPerElement}function c(f,d){i.drawElements(n,d,r,f*o),e.update(d,n,1)}function l(f,d,g){g!==0&&(i.drawElementsInstanced(n,d,r,f*o,g),e.update(d,n,g))}function u(f,d,g){if(g===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,d,0,r,f,0,g);let p=0;for(let m=0;m<g;m++)p+=d[m];e.update(p,n,1)}function h(f,d,g,x){if(g===0)return;let p=t.get("WEBGL_multi_draw");if(p===null)for(let m=0;m<f.length;m++)l(f[m]/o,d[m],x[m]);else{p.multiDrawElementsInstancedWEBGL(n,d,0,r,f,0,x,0,g);let m=0;for(let v=0;v<g;v++)m+=d[v];for(let v=0;v<x.length;v++)e.update(m,n,x[v])}}this.setMode=s,this.setIndex=a,this.render=c,this.renderInstances=l,this.renderMultiDraw=u,this.renderMultiDrawInstances=h}function m1(i){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(e.calls++,o){case i.TRIANGLES:e.triangles+=a*(r/3);break;case i.LINES:e.lines+=a*(r/2);break;case i.LINE_STRIP:e.lines+=a*(r-1);break;case i.LINE_LOOP:e.lines+=a*r;break;case i.POINTS:e.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function g1(i,t,e){let n=new WeakMap,s=new en;function r(o,a,c){let l=o.morphTargetInfluences,u=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,h=u!==void 0?u.length:0,f=n.get(a);if(f===void 0||f.count!==h){let X=function(){T.dispose(),n.delete(a),a.removeEventListener("dispose",X)};f!==void 0&&f.texture.dispose();let d=a.morphAttributes.position!==void 0,g=a.morphAttributes.normal!==void 0,x=a.morphAttributes.color!==void 0,p=a.morphAttributes.position||[],m=a.morphAttributes.normal||[],v=a.morphAttributes.color||[],_=0;d===!0&&(_=1),g===!0&&(_=2),x===!0&&(_=3);let b=a.attributes.position.count*_,R=1;b>t.maxTextureSize&&(R=Math.ceil(b/t.maxTextureSize),b=t.maxTextureSize);let C=new Float32Array(b*R*4*h),T=new Ma(C,b,R,h);T.type=Ii,T.needsUpdate=!0;let I=_*4;for(let y=0;y<h;y++){let S=p[y],B=m[y],F=v[y],k=b*R*4*y;for(let J=0;J<S.count;J++){let O=J*I;d===!0&&(s.fromBufferAttribute(S,J),C[k+O+0]=s.x,C[k+O+1]=s.y,C[k+O+2]=s.z,C[k+O+3]=0),g===!0&&(s.fromBufferAttribute(B,J),C[k+O+4]=s.x,C[k+O+5]=s.y,C[k+O+6]=s.z,C[k+O+7]=0),x===!0&&(s.fromBufferAttribute(F,J),C[k+O+8]=s.x,C[k+O+9]=s.y,C[k+O+10]=s.z,C[k+O+11]=F.itemSize===4?s.w:1)}}f={count:h,texture:T,size:new at(b,R)},n.set(a,f),a.addEventListener("dispose",X)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",o.morphTexture,e);else{let d=0;for(let x=0;x<l.length;x++)d+=l[x];let g=a.morphTargetsRelative?1:1-d;c.getUniforms().setValue(i,"morphTargetBaseInfluence",g),c.getUniforms().setValue(i,"morphTargetInfluences",l)}c.getUniforms().setValue(i,"morphTargetsTexture",f.texture,e),c.getUniforms().setValue(i,"morphTargetsTextureSize",f.size)}return{update:r}}function x1(i,t,e,n){let s=new WeakMap;function r(c){let l=n.render.frame,u=c.geometry,h=t.get(c,u);if(s.get(h)!==l&&(t.update(h),s.set(h,l)),c.isInstancedMesh&&(c.hasEventListener("dispose",a)===!1&&c.addEventListener("dispose",a),s.get(c)!==l&&(e.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,i.ARRAY_BUFFER),s.set(c,l))),c.isSkinnedMesh){let f=c.skeleton;s.get(f)!==l&&(f.update(),s.set(f,l))}return h}function o(){s=new WeakMap}function a(c){let l=c.target;l.removeEventListener("dispose",a),e.remove(l.instanceMatrix),l.instanceColor!==null&&e.remove(l.instanceColor)}return{update:r,dispose:o}}var Ra=class extends Jn{constructor(t,e,n,s,r,o,a,c,l,u=Tr){if(u!==Tr&&u!==Ur)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&u===Tr&&(n=Xs),n===void 0&&u===Ur&&(n=Lr),super(null,s,r,o,a,c,u,n,l),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=a!==void 0?a:kn,this.minFilter=c!==void 0?c:kn,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}},wd=new Jn,Df=new Ra(1,1),Ed=new Ma,Td=new sh,Ad=new Aa,Nf=[],Ff=[],Of=new Float32Array(16),zf=new Float32Array(9),Bf=new Float32Array(4);function kr(i,t,e){let n=i[0];if(n<=0||n>0)return i;let s=t*e,r=Nf[s];if(r===void 0&&(r=new Float32Array(s),Nf[s]=r),t!==0){n.toArray(r,0);for(let o=1,a=0;o!==t;++o)a+=e,i[o].toArray(r,a)}return r}function ln(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function hn(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function ja(i,t){let e=Ff[t];e===void 0&&(e=new Int32Array(t),Ff[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function _1(i,t){let e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function y1(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(ln(e,t))return;i.uniform2fv(this.addr,t),hn(e,t)}}function v1(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(ln(e,t))return;i.uniform3fv(this.addr,t),hn(e,t)}}function b1(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(ln(e,t))return;i.uniform4fv(this.addr,t),hn(e,t)}}function M1(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(ln(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),hn(e,t)}else{if(ln(e,n))return;Bf.set(n),i.uniformMatrix2fv(this.addr,!1,Bf),hn(e,n)}}function S1(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(ln(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),hn(e,t)}else{if(ln(e,n))return;zf.set(n),i.uniformMatrix3fv(this.addr,!1,zf),hn(e,n)}}function w1(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(ln(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),hn(e,t)}else{if(ln(e,n))return;Of.set(n),i.uniformMatrix4fv(this.addr,!1,Of),hn(e,n)}}function E1(i,t){let e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function T1(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(ln(e,t))return;i.uniform2iv(this.addr,t),hn(e,t)}}function A1(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(ln(e,t))return;i.uniform3iv(this.addr,t),hn(e,t)}}function C1(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(ln(e,t))return;i.uniform4iv(this.addr,t),hn(e,t)}}function R1(i,t){let e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function P1(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(ln(e,t))return;i.uniform2uiv(this.addr,t),hn(e,t)}}function I1(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(ln(e,t))return;i.uniform3uiv(this.addr,t),hn(e,t)}}function L1(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(ln(e,t))return;i.uniform4uiv(this.addr,t),hn(e,t)}}function U1(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(Df.compareFunction=_d,r=Df):r=wd,e.setTexture2D(t||r,s)}function D1(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||Td,s)}function N1(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTextureCube(t||Ad,s)}function F1(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||Ed,s)}function O1(i){switch(i){case 5126:return _1;case 35664:return y1;case 35665:return v1;case 35666:return b1;case 35674:return M1;case 35675:return S1;case 35676:return w1;case 5124:case 35670:return E1;case 35667:case 35671:return T1;case 35668:case 35672:return A1;case 35669:case 35673:return C1;case 5125:return R1;case 36294:return P1;case 36295:return I1;case 36296:return L1;case 35678:case 36198:case 36298:case 36306:case 35682:return U1;case 35679:case 36299:case 36307:return D1;case 35680:case 36300:case 36308:case 36293:return N1;case 36289:case 36303:case 36311:case 36292:return F1}}function z1(i,t){i.uniform1fv(this.addr,t)}function B1(i,t){let e=kr(t,this.size,2);i.uniform2fv(this.addr,e)}function k1(i,t){let e=kr(t,this.size,3);i.uniform3fv(this.addr,e)}function V1(i,t){let e=kr(t,this.size,4);i.uniform4fv(this.addr,e)}function H1(i,t){let e=kr(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function G1(i,t){let e=kr(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function W1(i,t){let e=kr(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function X1(i,t){i.uniform1iv(this.addr,t)}function q1(i,t){i.uniform2iv(this.addr,t)}function Y1(i,t){i.uniform3iv(this.addr,t)}function Z1(i,t){i.uniform4iv(this.addr,t)}function J1(i,t){i.uniform1uiv(this.addr,t)}function K1(i,t){i.uniform2uiv(this.addr,t)}function $1(i,t){i.uniform3uiv(this.addr,t)}function j1(i,t){i.uniform4uiv(this.addr,t)}function Q1(i,t,e){let n=this.cache,s=t.length,r=ja(e,s);ln(n,r)||(i.uniform1iv(this.addr,r),hn(n,r));for(let o=0;o!==s;++o)e.setTexture2D(t[o]||wd,r[o])}function t_(i,t,e){let n=this.cache,s=t.length,r=ja(e,s);ln(n,r)||(i.uniform1iv(this.addr,r),hn(n,r));for(let o=0;o!==s;++o)e.setTexture3D(t[o]||Td,r[o])}function e_(i,t,e){let n=this.cache,s=t.length,r=ja(e,s);ln(n,r)||(i.uniform1iv(this.addr,r),hn(n,r));for(let o=0;o!==s;++o)e.setTextureCube(t[o]||Ad,r[o])}function n_(i,t,e){let n=this.cache,s=t.length,r=ja(e,s);ln(n,r)||(i.uniform1iv(this.addr,r),hn(n,r));for(let o=0;o!==s;++o)e.setTexture2DArray(t[o]||Ed,r[o])}function i_(i){switch(i){case 5126:return z1;case 35664:return B1;case 35665:return k1;case 35666:return V1;case 35674:return H1;case 35675:return G1;case 35676:return W1;case 5124:case 35670:return X1;case 35667:case 35671:return q1;case 35668:case 35672:return Y1;case 35669:case 35673:return Z1;case 5125:return J1;case 36294:return K1;case 36295:return $1;case 36296:return j1;case 35678:case 36198:case 36298:case 36306:case 35682:return Q1;case 35679:case 36299:case 36307:return t_;case 35680:case 36300:case 36308:case 36293:return e_;case 36289:case 36303:case 36311:case 36292:return n_}}var ah=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=O1(e.type)}},ch=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=i_(e.type)}},lh=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(t,e[a.id],n)}}},hl=/(\w+)(\])?(\[|\.)?/g;function kf(i,t){i.seq.push(t),i.map[t.id]=t}function s_(i,t,e){let n=i.name,s=n.length;for(hl.lastIndex=0;;){let r=hl.exec(n),o=hl.lastIndex,a=r[1],c=r[2]==="]",l=r[3];if(c&&(a=a|0),l===void 0||l==="["&&o+2===s){kf(e,l===void 0?new ah(a,i,t):new ch(a,i,t));break}else{let h=e.map[a];h===void 0&&(h=new lh(a),kf(e,h)),e=h}}}var Cr=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){let r=t.getActiveUniform(e,s),o=t.getUniformLocation(e,r.name);s_(r,o,this)}}setValue(t,e,n,s){let r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){let s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,o=e.length;r!==o;++r){let a=e[r],c=n[a.id];c.needsUpdate!==!1&&a.setValue(t,c.value,s)}}static seqWithValue(t,e){let n=[];for(let s=0,r=t.length;s!==r;++s){let o=t[s];o.id in e&&n.push(o)}return n}};function Vf(i,t,e){let n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}var r_=37297,o_=0;function a_(i,t){let e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=s;o<r;o++){let a=o+1;n.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return n.join(`
`)}function c_(i){let t=De.getPrimaries(De.workingColorSpace),e=De.getPrimaries(i),n;switch(t===e?n="":t===_a&&e===xa?n="LinearDisplayP3ToLinearSRGB":t===xa&&e===_a&&(n="LinearSRGBToLinearDisplayP3"),i){case bs:case $a:return[n,"LinearTransferOETF"];case Ri:case Jh:return[n,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space:",i),[n,"LinearTransferOETF"]}}function Hf(i,t,e){let n=i.getShaderParameter(t,i.COMPILE_STATUS),s=i.getShaderInfoLog(t).trim();if(n&&s==="")return"";let r=/ERROR: 0:(\d+)/.exec(s);if(r){let o=parseInt(r[1]);return e.toUpperCase()+`

`+s+`

`+a_(i.getShaderSource(t),o)}else return s}function l_(i,t){let e=c_(t);return`vec4 ${i}( vec4 value ) { return ${e[0]}( ${e[1]}( value ) ); }`}function h_(i,t){let e;switch(t){case N0:e="Linear";break;case F0:e="Reinhard";break;case O0:e="Cineon";break;case z0:e="ACESFilmic";break;case k0:e="AgX";break;case kh:e="Neutral";break;case B0:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var ia=new L;function u_(){De.getLuminanceCoefficients(ia);let i=ia.x.toFixed(4),t=ia.y.toFixed(4),e=ia.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function f_(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(ao).join(`
`)}function d_(i){let t=[];for(let e in i){let n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function p_(i,t){let e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(t,s),o=r.name,a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),e[o]={type:r.type,location:i.getAttribLocation(t,o),locationSize:a}}return e}function ao(i){return i!==""}function Gf(i,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function Wf(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var m_=/^[ \t]*#include +<([\w\d./]+)>/gm;function hh(i){return i.replace(m_,x_)}var g_=new Map;function x_(i,t){let e=me[t];if(e===void 0){let n=g_.get(t);if(n!==void 0)e=me[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return hh(e)}var __=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Xf(i){return i.replace(__,y_)}function y_(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function qf(i){let t=`precision ${i.precision} float;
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
#define LOW_PRECISION`),t}function v_(i){let t="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===ad?t="SHADOWMAP_TYPE_PCF":i.shadowMapType===zh?t="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===Zi&&(t="SHADOWMAP_TYPE_VSM"),t}function b_(i){let t="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case Pr:case Ir:t="ENVMAP_TYPE_CUBE";break;case Ka:t="ENVMAP_TYPE_CUBE_UV";break}return t}function M_(i){let t="ENVMAP_MODE_REFLECTION";return i.envMap&&i.envMapMode===Ir&&(t="ENVMAP_MODE_REFRACTION"),t}function S_(i){let t="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case Bh:t="ENVMAP_BLENDING_MULTIPLY";break;case U0:t="ENVMAP_BLENDING_MIX";break;case D0:t="ENVMAP_BLENDING_ADD";break}return t}function w_(i){let t=i.envMapCubeUVHeight;if(t===null)return null;let e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:n,maxMip:e}}function E_(i,t,e,n){let s=i.getContext(),r=e.defines,o=e.vertexShader,a=e.fragmentShader,c=v_(e),l=b_(e),u=M_(e),h=S_(e),f=w_(e),d=f_(e),g=d_(r),x=s.createProgram(),p,m,v=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(ao).join(`
`),p.length>0&&(p+=`
`),m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g].filter(ao).join(`
`),m.length>0&&(m+=`
`)):(p=[qf(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+u:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(ao).join(`
`),m=[qf(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,g,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+l:"",e.envMap?"#define "+u:"",e.envMap?"#define "+h:"",f?"#define CUBEUV_TEXEL_WIDTH "+f.texelWidth:"",f?"#define CUBEUV_TEXEL_HEIGHT "+f.texelHeight:"",f?"#define CUBEUV_MAX_MIP "+f.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==ds?"#define TONE_MAPPING":"",e.toneMapping!==ds?me.tonemapping_pars_fragment:"",e.toneMapping!==ds?h_("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",me.colorspace_pars_fragment,l_("linearToOutputTexel",e.outputColorSpace),u_(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(ao).join(`
`)),o=hh(o),o=Gf(o,e),o=Wf(o,e),a=hh(a),a=Gf(a,e),a=Wf(a,e),o=Xf(o),a=Xf(a),e.isRawShaderMaterial!==!0&&(v=`#version 300 es
`,p=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+p,m=["#define varying in",e.glslVersion===hf?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===hf?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);let _=v+p+o,b=v+m+a,R=Vf(s,s.VERTEX_SHADER,_),C=Vf(s,s.FRAGMENT_SHADER,b);s.attachShader(x,R),s.attachShader(x,C),e.index0AttributeName!==void 0?s.bindAttribLocation(x,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(x,0,"position"),s.linkProgram(x);function T(S){if(i.debug.checkShaderErrors){let B=s.getProgramInfoLog(x).trim(),F=s.getShaderInfoLog(R).trim(),k=s.getShaderInfoLog(C).trim(),J=!0,O=!0;if(s.getProgramParameter(x,s.LINK_STATUS)===!1)if(J=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,x,R,C);else{let et=Hf(s,R,"vertex"),G=Hf(s,C,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(x,s.VALIDATE_STATUS)+`

Material Name: `+S.name+`
Material Type: `+S.type+`

Program Info Log: `+B+`
`+et+`
`+G)}else B!==""?console.warn("THREE.WebGLProgram: Program Info Log:",B):(F===""||k==="")&&(O=!1);O&&(S.diagnostics={runnable:J,programLog:B,vertexShader:{log:F,prefix:p},fragmentShader:{log:k,prefix:m}})}s.deleteShader(R),s.deleteShader(C),I=new Cr(s,x),X=p_(s,x)}let I;this.getUniforms=function(){return I===void 0&&T(this),I};let X;this.getAttributes=function(){return X===void 0&&T(this),X};let y=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return y===!1&&(y=s.getProgramParameter(x,r_)),y},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(x),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=o_++,this.cacheKey=t,this.usedTimes=1,this.program=x,this.vertexShader=R,this.fragmentShader=C,this}var T_=0,uh=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){let e=t.vertexShader,n=t.fragmentShader,s=this._getShaderStage(e),r=this._getShaderStage(n),o=this._getShaderCacheForMaterial(t);return o.has(s)===!1&&(o.add(s),s.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new fh(t),e.set(t,n)),n}},fh=class{constructor(t){this.id=T_++,this.code=t,this.usedTimes=0}};function A_(i,t,e,n,s,r,o){let a=new fo,c=new uh,l=new Set,u=[],h=s.logarithmicDepthBuffer,f=s.reverseDepthBuffer,d=s.vertexTextures,g=s.precision,x={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function p(y){return l.add(y),y===0?"uv":`uv${y}`}function m(y,S,B,F,k){let J=F.fog,O=k.geometry,et=y.isMeshStandardMaterial?F.environment:null,G=(y.isMeshStandardMaterial?e:t).get(y.envMap||et),ut=G&&G.mapping===Ka?G.image.height:null,pt=x[y.type];y.precision!==null&&(g=s.getMaxPrecision(y.precision),g!==y.precision&&console.warn("THREE.WebGLProgram.getParameters:",y.precision,"not supported, using",g,"instead."));let mt=O.morphAttributes.position||O.morphAttributes.normal||O.morphAttributes.color,he=mt!==void 0?mt.length:0,jt=0;O.morphAttributes.position!==void 0&&(jt=1),O.morphAttributes.normal!==void 0&&(jt=2),O.morphAttributes.color!==void 0&&(jt=3);let W,nt,Pt,vt;if(pt){let zn=Pi[pt];W=zn.vertexShader,nt=zn.fragmentShader}else W=y.vertexShader,nt=y.fragmentShader,c.update(y),Pt=c.getVertexShaderID(y),vt=c.getFragmentShaderID(y);let ee=i.getRenderTarget(),Qt=k.isInstancedMesh===!0,ce=k.isBatchedMesh===!0,ye=!!y.map,j=!!y.matcap,A=!!G,gt=!!y.aoMap,ft=!!y.lightMap,it=!!y.bumpMap,xt=!!y.normalMap,Gt=!!y.displacementMap,wt=!!y.emissiveMap,E=!!y.metalnessMap,M=!!y.roughnessMap,z=y.anisotropy>0,K=y.clearcoat>0,Q=y.dispersion>0,$=y.iridescence>0,Ot=y.sheen>0,_t=y.transmission>0,At=z&&!!y.anisotropyMap,we=K&&!!y.clearcoatMap,rt=K&&!!y.clearcoatNormalMap,Ct=K&&!!y.clearcoatRoughnessMap,se=$&&!!y.iridescenceMap,re=$&&!!y.iridescenceThicknessMap,It=Ot&&!!y.sheenColorMap,Ee=Ot&&!!y.sheenRoughnessMap,ue=!!y.specularMap,He=!!y.specularColorMap,U=!!y.specularIntensityMap,Et=_t&&!!y.transmissionMap,q=_t&&!!y.thicknessMap,tt=!!y.gradientMap,Mt=!!y.alphaMap,Tt=y.alphaTest>0,Ae=!!y.alphaHash,sn=!!y.extensions,On=ds;y.toneMapped&&(ee===null||ee.isXRRenderTarget===!0)&&(On=i.toneMapping);let Pe={shaderID:pt,shaderType:y.type,shaderName:y.name,vertexShader:W,fragmentShader:nt,defines:y.defines,customVertexShaderID:Pt,customFragmentShaderID:vt,isRawShaderMaterial:y.isRawShaderMaterial===!0,glslVersion:y.glslVersion,precision:g,batching:ce,batchingColor:ce&&k._colorsTexture!==null,instancing:Qt,instancingColor:Qt&&k.instanceColor!==null,instancingMorph:Qt&&k.morphTexture!==null,supportsVertexTextures:d,outputColorSpace:ee===null?i.outputColorSpace:ee.isXRRenderTarget===!0?ee.texture.colorSpace:bs,alphaToCoverage:!!y.alphaToCoverage,map:ye,matcap:j,envMap:A,envMapMode:A&&G.mapping,envMapCubeUVHeight:ut,aoMap:gt,lightMap:ft,bumpMap:it,normalMap:xt,displacementMap:d&&Gt,emissiveMap:wt,normalMapObjectSpace:xt&&y.normalMapType===W0,normalMapTangentSpace:xt&&y.normalMapType===Zh,metalnessMap:E,roughnessMap:M,anisotropy:z,anisotropyMap:At,clearcoat:K,clearcoatMap:we,clearcoatNormalMap:rt,clearcoatRoughnessMap:Ct,dispersion:Q,iridescence:$,iridescenceMap:se,iridescenceThicknessMap:re,sheen:Ot,sheenColorMap:It,sheenRoughnessMap:Ee,specularMap:ue,specularColorMap:He,specularIntensityMap:U,transmission:_t,transmissionMap:Et,thicknessMap:q,gradientMap:tt,opaque:y.transparent===!1&&y.blending===Er&&y.alphaToCoverage===!1,alphaMap:Mt,alphaTest:Tt,alphaHash:Ae,combine:y.combine,mapUv:ye&&p(y.map.channel),aoMapUv:gt&&p(y.aoMap.channel),lightMapUv:ft&&p(y.lightMap.channel),bumpMapUv:it&&p(y.bumpMap.channel),normalMapUv:xt&&p(y.normalMap.channel),displacementMapUv:Gt&&p(y.displacementMap.channel),emissiveMapUv:wt&&p(y.emissiveMap.channel),metalnessMapUv:E&&p(y.metalnessMap.channel),roughnessMapUv:M&&p(y.roughnessMap.channel),anisotropyMapUv:At&&p(y.anisotropyMap.channel),clearcoatMapUv:we&&p(y.clearcoatMap.channel),clearcoatNormalMapUv:rt&&p(y.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:Ct&&p(y.clearcoatRoughnessMap.channel),iridescenceMapUv:se&&p(y.iridescenceMap.channel),iridescenceThicknessMapUv:re&&p(y.iridescenceThicknessMap.channel),sheenColorMapUv:It&&p(y.sheenColorMap.channel),sheenRoughnessMapUv:Ee&&p(y.sheenRoughnessMap.channel),specularMapUv:ue&&p(y.specularMap.channel),specularColorMapUv:He&&p(y.specularColorMap.channel),specularIntensityMapUv:U&&p(y.specularIntensityMap.channel),transmissionMapUv:Et&&p(y.transmissionMap.channel),thicknessMapUv:q&&p(y.thicknessMap.channel),alphaMapUv:Mt&&p(y.alphaMap.channel),vertexTangents:!!O.attributes.tangent&&(xt||z),vertexColors:y.vertexColors,vertexAlphas:y.vertexColors===!0&&!!O.attributes.color&&O.attributes.color.itemSize===4,pointsUvs:k.isPoints===!0&&!!O.attributes.uv&&(ye||Mt),fog:!!J,useFog:y.fog===!0,fogExp2:!!J&&J.isFogExp2,flatShading:y.flatShading===!0,sizeAttenuation:y.sizeAttenuation===!0,logarithmicDepthBuffer:h,reverseDepthBuffer:f,skinning:k.isSkinnedMesh===!0,morphTargets:O.morphAttributes.position!==void 0,morphNormals:O.morphAttributes.normal!==void 0,morphColors:O.morphAttributes.color!==void 0,morphTargetsCount:he,morphTextureStride:jt,numDirLights:S.directional.length,numPointLights:S.point.length,numSpotLights:S.spot.length,numSpotLightMaps:S.spotLightMap.length,numRectAreaLights:S.rectArea.length,numHemiLights:S.hemi.length,numDirLightShadows:S.directionalShadowMap.length,numPointLightShadows:S.pointShadowMap.length,numSpotLightShadows:S.spotShadowMap.length,numSpotLightShadowsWithMaps:S.numSpotLightShadowsWithMaps,numLightProbes:S.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:y.dithering,shadowMapEnabled:i.shadowMap.enabled&&B.length>0,shadowMapType:i.shadowMap.type,toneMapping:On,decodeVideoTexture:ye&&y.map.isVideoTexture===!0&&De.getTransfer(y.map.colorSpace)===qe,premultipliedAlpha:y.premultipliedAlpha,doubleSided:y.side===Ji,flipSided:y.side===En,useDepthPacking:y.depthPacking>=0,depthPacking:y.depthPacking||0,index0AttributeName:y.index0AttributeName,extensionClipCullDistance:sn&&y.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(sn&&y.extensions.multiDraw===!0||ce)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:y.customProgramCacheKey()};return Pe.vertexUv1s=l.has(1),Pe.vertexUv2s=l.has(2),Pe.vertexUv3s=l.has(3),l.clear(),Pe}function v(y){let S=[];if(y.shaderID?S.push(y.shaderID):(S.push(y.customVertexShaderID),S.push(y.customFragmentShaderID)),y.defines!==void 0)for(let B in y.defines)S.push(B),S.push(y.defines[B]);return y.isRawShaderMaterial===!1&&(_(S,y),b(S,y),S.push(i.outputColorSpace)),S.push(y.customProgramCacheKey),S.join()}function _(y,S){y.push(S.precision),y.push(S.outputColorSpace),y.push(S.envMapMode),y.push(S.envMapCubeUVHeight),y.push(S.mapUv),y.push(S.alphaMapUv),y.push(S.lightMapUv),y.push(S.aoMapUv),y.push(S.bumpMapUv),y.push(S.normalMapUv),y.push(S.displacementMapUv),y.push(S.emissiveMapUv),y.push(S.metalnessMapUv),y.push(S.roughnessMapUv),y.push(S.anisotropyMapUv),y.push(S.clearcoatMapUv),y.push(S.clearcoatNormalMapUv),y.push(S.clearcoatRoughnessMapUv),y.push(S.iridescenceMapUv),y.push(S.iridescenceThicknessMapUv),y.push(S.sheenColorMapUv),y.push(S.sheenRoughnessMapUv),y.push(S.specularMapUv),y.push(S.specularColorMapUv),y.push(S.specularIntensityMapUv),y.push(S.transmissionMapUv),y.push(S.thicknessMapUv),y.push(S.combine),y.push(S.fogExp2),y.push(S.sizeAttenuation),y.push(S.morphTargetsCount),y.push(S.morphAttributeCount),y.push(S.numDirLights),y.push(S.numPointLights),y.push(S.numSpotLights),y.push(S.numSpotLightMaps),y.push(S.numHemiLights),y.push(S.numRectAreaLights),y.push(S.numDirLightShadows),y.push(S.numPointLightShadows),y.push(S.numSpotLightShadows),y.push(S.numSpotLightShadowsWithMaps),y.push(S.numLightProbes),y.push(S.shadowMapType),y.push(S.toneMapping),y.push(S.numClippingPlanes),y.push(S.numClipIntersection),y.push(S.depthPacking)}function b(y,S){a.disableAll(),S.supportsVertexTextures&&a.enable(0),S.instancing&&a.enable(1),S.instancingColor&&a.enable(2),S.instancingMorph&&a.enable(3),S.matcap&&a.enable(4),S.envMap&&a.enable(5),S.normalMapObjectSpace&&a.enable(6),S.normalMapTangentSpace&&a.enable(7),S.clearcoat&&a.enable(8),S.iridescence&&a.enable(9),S.alphaTest&&a.enable(10),S.vertexColors&&a.enable(11),S.vertexAlphas&&a.enable(12),S.vertexUv1s&&a.enable(13),S.vertexUv2s&&a.enable(14),S.vertexUv3s&&a.enable(15),S.vertexTangents&&a.enable(16),S.anisotropy&&a.enable(17),S.alphaHash&&a.enable(18),S.batching&&a.enable(19),S.dispersion&&a.enable(20),S.batchingColor&&a.enable(21),y.push(a.mask),a.disableAll(),S.fog&&a.enable(0),S.useFog&&a.enable(1),S.flatShading&&a.enable(2),S.logarithmicDepthBuffer&&a.enable(3),S.reverseDepthBuffer&&a.enable(4),S.skinning&&a.enable(5),S.morphTargets&&a.enable(6),S.morphNormals&&a.enable(7),S.morphColors&&a.enable(8),S.premultipliedAlpha&&a.enable(9),S.shadowMapEnabled&&a.enable(10),S.doubleSided&&a.enable(11),S.flipSided&&a.enable(12),S.useDepthPacking&&a.enable(13),S.dithering&&a.enable(14),S.transmission&&a.enable(15),S.sheen&&a.enable(16),S.opaque&&a.enable(17),S.pointsUvs&&a.enable(18),S.decodeVideoTexture&&a.enable(19),S.alphaToCoverage&&a.enable(20),y.push(a.mask)}function R(y){let S=x[y.type],B;if(S){let F=Pi[S];B=xm.clone(F.uniforms)}else B=y.uniforms;return B}function C(y,S){let B;for(let F=0,k=u.length;F<k;F++){let J=u[F];if(J.cacheKey===S){B=J,++B.usedTimes;break}}return B===void 0&&(B=new E_(i,S,y,r),u.push(B)),B}function T(y){if(--y.usedTimes===0){let S=u.indexOf(y);u[S]=u[u.length-1],u.pop(),y.destroy()}}function I(y){c.remove(y)}function X(){c.dispose()}return{getParameters:m,getProgramCacheKey:v,getUniforms:R,acquireProgram:C,releaseProgram:T,releaseShaderCache:I,programs:u,dispose:X}}function C_(){let i=new WeakMap;function t(o){return i.has(o)}function e(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function s(o,a,c){i.get(o)[a]=c}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function R_(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.z!==t.z?i.z-t.z:i.id-t.id}function Yf(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function Zf(){let i=[],t=0,e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function o(h,f,d,g,x,p){let m=i[t];return m===void 0?(m={id:h.id,object:h,geometry:f,material:d,groupOrder:g,renderOrder:h.renderOrder,z:x,group:p},i[t]=m):(m.id=h.id,m.object=h,m.geometry=f,m.material=d,m.groupOrder=g,m.renderOrder=h.renderOrder,m.z=x,m.group=p),t++,m}function a(h,f,d,g,x,p){let m=o(h,f,d,g,x,p);d.transmission>0?n.push(m):d.transparent===!0?s.push(m):e.push(m)}function c(h,f,d,g,x,p){let m=o(h,f,d,g,x,p);d.transmission>0?n.unshift(m):d.transparent===!0?s.unshift(m):e.unshift(m)}function l(h,f){e.length>1&&e.sort(h||R_),n.length>1&&n.sort(f||Yf),s.length>1&&s.sort(f||Yf)}function u(){for(let h=t,f=i.length;h<f;h++){let d=i[h];if(d.id===null)break;d.id=null,d.object=null,d.geometry=null,d.material=null,d.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:a,unshift:c,finish:u,sort:l}}function P_(){let i=new WeakMap;function t(n,s){let r=i.get(n),o;return r===void 0?(o=new Zf,i.set(n,[o])):s>=r.length?(o=new Zf,r.push(o)):o=r[s],o}function e(){i=new WeakMap}return{get:t,dispose:e}}function I_(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new L,color:new qt};break;case"SpotLight":e={position:new L,direction:new L,color:new qt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new L,color:new qt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new L,skyColor:new qt,groundColor:new qt};break;case"RectAreaLight":e={color:new qt,position:new L,halfWidth:new L,halfHeight:new L};break}return i[t.id]=e,e}}}function L_(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new at};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new at};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new at,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}var U_=0;function D_(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function N_(i){let t=new I_,e=L_(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)n.probe.push(new L);let s=new L,r=new ve,o=new ve;function a(l){let u=0,h=0,f=0;for(let X=0;X<9;X++)n.probe[X].set(0,0,0);let d=0,g=0,x=0,p=0,m=0,v=0,_=0,b=0,R=0,C=0,T=0;l.sort(D_);for(let X=0,y=l.length;X<y;X++){let S=l[X],B=S.color,F=S.intensity,k=S.distance,J=S.shadow&&S.shadow.map?S.shadow.map.texture:null;if(S.isAmbientLight)u+=B.r*F,h+=B.g*F,f+=B.b*F;else if(S.isLightProbe){for(let O=0;O<9;O++)n.probe[O].addScaledVector(S.sh.coefficients[O],F);T++}else if(S.isDirectionalLight){let O=t.get(S);if(O.color.copy(S.color).multiplyScalar(S.intensity),S.castShadow){let et=S.shadow,G=e.get(S);G.shadowIntensity=et.intensity,G.shadowBias=et.bias,G.shadowNormalBias=et.normalBias,G.shadowRadius=et.radius,G.shadowMapSize=et.mapSize,n.directionalShadow[d]=G,n.directionalShadowMap[d]=J,n.directionalShadowMatrix[d]=S.shadow.matrix,v++}n.directional[d]=O,d++}else if(S.isSpotLight){let O=t.get(S);O.position.setFromMatrixPosition(S.matrixWorld),O.color.copy(B).multiplyScalar(F),O.distance=k,O.coneCos=Math.cos(S.angle),O.penumbraCos=Math.cos(S.angle*(1-S.penumbra)),O.decay=S.decay,n.spot[x]=O;let et=S.shadow;if(S.map&&(n.spotLightMap[R]=S.map,R++,et.updateMatrices(S),S.castShadow&&C++),n.spotLightMatrix[x]=et.matrix,S.castShadow){let G=e.get(S);G.shadowIntensity=et.intensity,G.shadowBias=et.bias,G.shadowNormalBias=et.normalBias,G.shadowRadius=et.radius,G.shadowMapSize=et.mapSize,n.spotShadow[x]=G,n.spotShadowMap[x]=J,b++}x++}else if(S.isRectAreaLight){let O=t.get(S);O.color.copy(B).multiplyScalar(F),O.halfWidth.set(S.width*.5,0,0),O.halfHeight.set(0,S.height*.5,0),n.rectArea[p]=O,p++}else if(S.isPointLight){let O=t.get(S);if(O.color.copy(S.color).multiplyScalar(S.intensity),O.distance=S.distance,O.decay=S.decay,S.castShadow){let et=S.shadow,G=e.get(S);G.shadowIntensity=et.intensity,G.shadowBias=et.bias,G.shadowNormalBias=et.normalBias,G.shadowRadius=et.radius,G.shadowMapSize=et.mapSize,G.shadowCameraNear=et.camera.near,G.shadowCameraFar=et.camera.far,n.pointShadow[g]=G,n.pointShadowMap[g]=J,n.pointShadowMatrix[g]=S.shadow.matrix,_++}n.point[g]=O,g++}else if(S.isHemisphereLight){let O=t.get(S);O.skyColor.copy(S.color).multiplyScalar(F),O.groundColor.copy(S.groundColor).multiplyScalar(F),n.hemi[m]=O,m++}}p>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=yt.LTC_FLOAT_1,n.rectAreaLTC2=yt.LTC_FLOAT_2):(n.rectAreaLTC1=yt.LTC_HALF_1,n.rectAreaLTC2=yt.LTC_HALF_2)),n.ambient[0]=u,n.ambient[1]=h,n.ambient[2]=f;let I=n.hash;(I.directionalLength!==d||I.pointLength!==g||I.spotLength!==x||I.rectAreaLength!==p||I.hemiLength!==m||I.numDirectionalShadows!==v||I.numPointShadows!==_||I.numSpotShadows!==b||I.numSpotMaps!==R||I.numLightProbes!==T)&&(n.directional.length=d,n.spot.length=x,n.rectArea.length=p,n.point.length=g,n.hemi.length=m,n.directionalShadow.length=v,n.directionalShadowMap.length=v,n.pointShadow.length=_,n.pointShadowMap.length=_,n.spotShadow.length=b,n.spotShadowMap.length=b,n.directionalShadowMatrix.length=v,n.pointShadowMatrix.length=_,n.spotLightMatrix.length=b+R-C,n.spotLightMap.length=R,n.numSpotLightShadowsWithMaps=C,n.numLightProbes=T,I.directionalLength=d,I.pointLength=g,I.spotLength=x,I.rectAreaLength=p,I.hemiLength=m,I.numDirectionalShadows=v,I.numPointShadows=_,I.numSpotShadows=b,I.numSpotMaps=R,I.numLightProbes=T,n.version=U_++)}function c(l,u){let h=0,f=0,d=0,g=0,x=0,p=u.matrixWorldInverse;for(let m=0,v=l.length;m<v;m++){let _=l[m];if(_.isDirectionalLight){let b=n.directional[h];b.direction.setFromMatrixPosition(_.matrixWorld),s.setFromMatrixPosition(_.target.matrixWorld),b.direction.sub(s),b.direction.transformDirection(p),h++}else if(_.isSpotLight){let b=n.spot[d];b.position.setFromMatrixPosition(_.matrixWorld),b.position.applyMatrix4(p),b.direction.setFromMatrixPosition(_.matrixWorld),s.setFromMatrixPosition(_.target.matrixWorld),b.direction.sub(s),b.direction.transformDirection(p),d++}else if(_.isRectAreaLight){let b=n.rectArea[g];b.position.setFromMatrixPosition(_.matrixWorld),b.position.applyMatrix4(p),o.identity(),r.copy(_.matrixWorld),r.premultiply(p),o.extractRotation(r),b.halfWidth.set(_.width*.5,0,0),b.halfHeight.set(0,_.height*.5,0),b.halfWidth.applyMatrix4(o),b.halfHeight.applyMatrix4(o),g++}else if(_.isPointLight){let b=n.point[f];b.position.setFromMatrixPosition(_.matrixWorld),b.position.applyMatrix4(p),f++}else if(_.isHemisphereLight){let b=n.hemi[x];b.direction.setFromMatrixPosition(_.matrixWorld),b.direction.transformDirection(p),x++}}}return{setup:a,setupView:c,state:n}}function Jf(i){let t=new N_(i),e=[],n=[];function s(u){l.camera=u,e.length=0,n.length=0}function r(u){e.push(u)}function o(u){n.push(u)}function a(){t.setup(e)}function c(u){t.setupView(e,u)}let l={lightsArray:e,shadowsArray:n,camera:null,lights:t,transmissionRenderTarget:{}};return{init:s,state:l,setupLights:a,setupLightsView:c,pushLight:r,pushShadow:o}}function F_(i){let t=new WeakMap;function e(s,r=0){let o=t.get(s),a;return o===void 0?(a=new Jf(i),t.set(s,[a])):r>=o.length?(a=new Jf(i),o.push(a)):a=o[r],a}function n(){t=new WeakMap}return{get:e,dispose:n}}var dh=class extends xs{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=H0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},ph=class extends xs{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}},O_=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,z_=`uniform sampler2D shadow_pass;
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
}`;function B_(i,t,e){let n=new po,s=new at,r=new at,o=new en,a=new dh({depthPacking:G0}),c=new ph,l={},u=e.maxTextureSize,h={[ms]:En,[En]:ms,[Ji]:Ji},f=new oi({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new at},radius:{value:4}},vertexShader:O_,fragmentShader:z_}),d=f.clone();d.defines.HORIZONTAL_PASS=1;let g=new cn;g.setAttribute("position",new $e(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new le(g,f),p=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=ad;let m=this.type;this.render=function(C,T,I){if(p.enabled===!1||p.autoUpdate===!1&&p.needsUpdate===!1||C.length===0)return;let X=i.getRenderTarget(),y=i.getActiveCubeFace(),S=i.getActiveMipmapLevel(),B=i.state;B.setBlending(fs),B.buffers.color.setClear(1,1,1,1),B.buffers.depth.setTest(!0),B.setScissorTest(!1);let F=m!==Zi&&this.type===Zi,k=m===Zi&&this.type!==Zi;for(let J=0,O=C.length;J<O;J++){let et=C[J],G=et.shadow;if(G===void 0){console.warn("THREE.WebGLShadowMap:",et,"has no shadow.");continue}if(G.autoUpdate===!1&&G.needsUpdate===!1)continue;s.copy(G.mapSize);let ut=G.getFrameExtents();if(s.multiply(ut),r.copy(G.mapSize),(s.x>u||s.y>u)&&(s.x>u&&(r.x=Math.floor(u/ut.x),s.x=r.x*ut.x,G.mapSize.x=r.x),s.y>u&&(r.y=Math.floor(u/ut.y),s.y=r.y*ut.y,G.mapSize.y=r.y)),G.map===null||F===!0||k===!0){let mt=this.type!==Zi?{minFilter:kn,magFilter:kn}:{};G.map!==null&&G.map.dispose(),G.map=new ji(s.x,s.y,mt),G.map.texture.name=et.name+".shadowMap",G.camera.updateProjectionMatrix()}i.setRenderTarget(G.map),i.clear();let pt=G.getViewportCount();for(let mt=0;mt<pt;mt++){let he=G.getViewport(mt);o.set(r.x*he.x,r.y*he.y,r.x*he.z,r.y*he.w),B.viewport(o),G.updateMatrices(et,mt),n=G.getFrustum(),b(T,I,G.camera,et,this.type)}G.isPointLightShadow!==!0&&this.type===Zi&&v(G,I),G.needsUpdate=!1}m=this.type,p.needsUpdate=!1,i.setRenderTarget(X,y,S)};function v(C,T){let I=t.update(x);f.defines.VSM_SAMPLES!==C.blurSamples&&(f.defines.VSM_SAMPLES=C.blurSamples,d.defines.VSM_SAMPLES=C.blurSamples,f.needsUpdate=!0,d.needsUpdate=!0),C.mapPass===null&&(C.mapPass=new ji(s.x,s.y)),f.uniforms.shadow_pass.value=C.map.texture,f.uniforms.resolution.value=C.mapSize,f.uniforms.radius.value=C.radius,i.setRenderTarget(C.mapPass),i.clear(),i.renderBufferDirect(T,null,I,f,x,null),d.uniforms.shadow_pass.value=C.mapPass.texture,d.uniforms.resolution.value=C.mapSize,d.uniforms.radius.value=C.radius,i.setRenderTarget(C.map),i.clear(),i.renderBufferDirect(T,null,I,d,x,null)}function _(C,T,I,X){let y=null,S=I.isPointLight===!0?C.customDistanceMaterial:C.customDepthMaterial;if(S!==void 0)y=S;else if(y=I.isPointLight===!0?c:a,i.localClippingEnabled&&T.clipShadows===!0&&Array.isArray(T.clippingPlanes)&&T.clippingPlanes.length!==0||T.displacementMap&&T.displacementScale!==0||T.alphaMap&&T.alphaTest>0||T.map&&T.alphaTest>0){let B=y.uuid,F=T.uuid,k=l[B];k===void 0&&(k={},l[B]=k);let J=k[F];J===void 0&&(J=y.clone(),k[F]=J,T.addEventListener("dispose",R)),y=J}if(y.visible=T.visible,y.wireframe=T.wireframe,X===Zi?y.side=T.shadowSide!==null?T.shadowSide:T.side:y.side=T.shadowSide!==null?T.shadowSide:h[T.side],y.alphaMap=T.alphaMap,y.alphaTest=T.alphaTest,y.map=T.map,y.clipShadows=T.clipShadows,y.clippingPlanes=T.clippingPlanes,y.clipIntersection=T.clipIntersection,y.displacementMap=T.displacementMap,y.displacementScale=T.displacementScale,y.displacementBias=T.displacementBias,y.wireframeLinewidth=T.wireframeLinewidth,y.linewidth=T.linewidth,I.isPointLight===!0&&y.isMeshDistanceMaterial===!0){let B=i.properties.get(y);B.light=I}return y}function b(C,T,I,X,y){if(C.visible===!1)return;if(C.layers.test(T.layers)&&(C.isMesh||C.isLine||C.isPoints)&&(C.castShadow||C.receiveShadow&&y===Zi)&&(!C.frustumCulled||n.intersectsObject(C))){C.modelViewMatrix.multiplyMatrices(I.matrixWorldInverse,C.matrixWorld);let F=t.update(C),k=C.material;if(Array.isArray(k)){let J=F.groups;for(let O=0,et=J.length;O<et;O++){let G=J[O],ut=k[G.materialIndex];if(ut&&ut.visible){let pt=_(C,ut,X,y);C.onBeforeShadow(i,C,T,I,F,pt,G),i.renderBufferDirect(I,null,F,pt,C,G),C.onAfterShadow(i,C,T,I,F,pt,G)}}}else if(k.visible){let J=_(C,k,X,y);C.onBeforeShadow(i,C,T,I,F,J,null),i.renderBufferDirect(I,null,F,J,C,null),C.onAfterShadow(i,C,T,I,F,J,null)}}let B=C.children;for(let F=0,k=B.length;F<k;F++)b(B[F],T,I,X,y)}function R(C){C.target.removeEventListener("dispose",R);for(let I in l){let X=l[I],y=C.target.uuid;y in X&&(X[y].dispose(),delete X[y])}}}var k_={[xl]:_l,[yl]:Ml,[vl]:Sl,[Rr]:bl,[_l]:xl,[Ml]:yl,[Sl]:vl,[bl]:Rr};function V_(i){function t(){let U=!1,Et=new en,q=null,tt=new en(0,0,0,0);return{setMask:function(Mt){q!==Mt&&!U&&(i.colorMask(Mt,Mt,Mt,Mt),q=Mt)},setLocked:function(Mt){U=Mt},setClear:function(Mt,Tt,Ae,sn,On){On===!0&&(Mt*=sn,Tt*=sn,Ae*=sn),Et.set(Mt,Tt,Ae,sn),tt.equals(Et)===!1&&(i.clearColor(Mt,Tt,Ae,sn),tt.copy(Et))},reset:function(){U=!1,q=null,tt.set(-1,0,0,0)}}}function e(){let U=!1,Et=!1,q=null,tt=null,Mt=null;return{setReversed:function(Tt){Et=Tt},setTest:function(Tt){Tt?Pt(i.DEPTH_TEST):vt(i.DEPTH_TEST)},setMask:function(Tt){q!==Tt&&!U&&(i.depthMask(Tt),q=Tt)},setFunc:function(Tt){if(Et&&(Tt=k_[Tt]),tt!==Tt){switch(Tt){case xl:i.depthFunc(i.NEVER);break;case _l:i.depthFunc(i.ALWAYS);break;case yl:i.depthFunc(i.LESS);break;case Rr:i.depthFunc(i.LEQUAL);break;case vl:i.depthFunc(i.EQUAL);break;case bl:i.depthFunc(i.GEQUAL);break;case Ml:i.depthFunc(i.GREATER);break;case Sl:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}tt=Tt}},setLocked:function(Tt){U=Tt},setClear:function(Tt){Mt!==Tt&&(i.clearDepth(Tt),Mt=Tt)},reset:function(){U=!1,q=null,tt=null,Mt=null}}}function n(){let U=!1,Et=null,q=null,tt=null,Mt=null,Tt=null,Ae=null,sn=null,On=null;return{setTest:function(Pe){U||(Pe?Pt(i.STENCIL_TEST):vt(i.STENCIL_TEST))},setMask:function(Pe){Et!==Pe&&!U&&(i.stencilMask(Pe),Et=Pe)},setFunc:function(Pe,zn,Hi){(q!==Pe||tt!==zn||Mt!==Hi)&&(i.stencilFunc(Pe,zn,Hi),q=Pe,tt=zn,Mt=Hi)},setOp:function(Pe,zn,Hi){(Tt!==Pe||Ae!==zn||sn!==Hi)&&(i.stencilOp(Pe,zn,Hi),Tt=Pe,Ae=zn,sn=Hi)},setLocked:function(Pe){U=Pe},setClear:function(Pe){On!==Pe&&(i.clearStencil(Pe),On=Pe)},reset:function(){U=!1,Et=null,q=null,tt=null,Mt=null,Tt=null,Ae=null,sn=null,On=null}}}let s=new t,r=new e,o=new n,a=new WeakMap,c=new WeakMap,l={},u={},h=new WeakMap,f=[],d=null,g=!1,x=null,p=null,m=null,v=null,_=null,b=null,R=null,C=new qt(0,0,0),T=0,I=!1,X=null,y=null,S=null,B=null,F=null,k=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),J=!1,O=0,et=i.getParameter(i.VERSION);et.indexOf("WebGL")!==-1?(O=parseFloat(/^WebGL (\d)/.exec(et)[1]),J=O>=1):et.indexOf("OpenGL ES")!==-1&&(O=parseFloat(/^OpenGL ES (\d)/.exec(et)[1]),J=O>=2);let G=null,ut={},pt=i.getParameter(i.SCISSOR_BOX),mt=i.getParameter(i.VIEWPORT),he=new en().fromArray(pt),jt=new en().fromArray(mt);function W(U,Et,q,tt){let Mt=new Uint8Array(4),Tt=i.createTexture();i.bindTexture(U,Tt),i.texParameteri(U,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(U,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Ae=0;Ae<q;Ae++)U===i.TEXTURE_3D||U===i.TEXTURE_2D_ARRAY?i.texImage3D(Et,0,i.RGBA,1,1,tt,0,i.RGBA,i.UNSIGNED_BYTE,Mt):i.texImage2D(Et+Ae,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,Mt);return Tt}let nt={};nt[i.TEXTURE_2D]=W(i.TEXTURE_2D,i.TEXTURE_2D,1),nt[i.TEXTURE_CUBE_MAP]=W(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),nt[i.TEXTURE_2D_ARRAY]=W(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),nt[i.TEXTURE_3D]=W(i.TEXTURE_3D,i.TEXTURE_3D,1,1),s.setClear(0,0,0,1),r.setClear(1),o.setClear(0),Pt(i.DEPTH_TEST),r.setFunc(Rr),ft(!1),it(tf),Pt(i.CULL_FACE),A(fs);function Pt(U){l[U]!==!0&&(i.enable(U),l[U]=!0)}function vt(U){l[U]!==!1&&(i.disable(U),l[U]=!1)}function ee(U,Et){return u[U]!==Et?(i.bindFramebuffer(U,Et),u[U]=Et,U===i.DRAW_FRAMEBUFFER&&(u[i.FRAMEBUFFER]=Et),U===i.FRAMEBUFFER&&(u[i.DRAW_FRAMEBUFFER]=Et),!0):!1}function Qt(U,Et){let q=f,tt=!1;if(U){q=h.get(Et),q===void 0&&(q=[],h.set(Et,q));let Mt=U.textures;if(q.length!==Mt.length||q[0]!==i.COLOR_ATTACHMENT0){for(let Tt=0,Ae=Mt.length;Tt<Ae;Tt++)q[Tt]=i.COLOR_ATTACHMENT0+Tt;q.length=Mt.length,tt=!0}}else q[0]!==i.BACK&&(q[0]=i.BACK,tt=!0);tt&&i.drawBuffers(q)}function ce(U){return d!==U?(i.useProgram(U),d=U,!0):!1}let ye={[ks]:i.FUNC_ADD,[g0]:i.FUNC_SUBTRACT,[x0]:i.FUNC_REVERSE_SUBTRACT};ye[_0]=i.MIN,ye[y0]=i.MAX;let j={[v0]:i.ZERO,[b0]:i.ONE,[M0]:i.SRC_COLOR,[ml]:i.SRC_ALPHA,[C0]:i.SRC_ALPHA_SATURATE,[T0]:i.DST_COLOR,[w0]:i.DST_ALPHA,[S0]:i.ONE_MINUS_SRC_COLOR,[gl]:i.ONE_MINUS_SRC_ALPHA,[A0]:i.ONE_MINUS_DST_COLOR,[E0]:i.ONE_MINUS_DST_ALPHA,[R0]:i.CONSTANT_COLOR,[P0]:i.ONE_MINUS_CONSTANT_COLOR,[I0]:i.CONSTANT_ALPHA,[L0]:i.ONE_MINUS_CONSTANT_ALPHA};function A(U,Et,q,tt,Mt,Tt,Ae,sn,On,Pe){if(U===fs){g===!0&&(vt(i.BLEND),g=!1);return}if(g===!1&&(Pt(i.BLEND),g=!0),U!==m0){if(U!==x||Pe!==I){if((p!==ks||_!==ks)&&(i.blendEquation(i.FUNC_ADD),p=ks,_=ks),Pe)switch(U){case Er:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case ef:i.blendFunc(i.ONE,i.ONE);break;case nf:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case sf:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",U);break}else switch(U){case Er:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case ef:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case nf:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case sf:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",U);break}m=null,v=null,b=null,R=null,C.set(0,0,0),T=0,x=U,I=Pe}return}Mt=Mt||Et,Tt=Tt||q,Ae=Ae||tt,(Et!==p||Mt!==_)&&(i.blendEquationSeparate(ye[Et],ye[Mt]),p=Et,_=Mt),(q!==m||tt!==v||Tt!==b||Ae!==R)&&(i.blendFuncSeparate(j[q],j[tt],j[Tt],j[Ae]),m=q,v=tt,b=Tt,R=Ae),(sn.equals(C)===!1||On!==T)&&(i.blendColor(sn.r,sn.g,sn.b,On),C.copy(sn),T=On),x=U,I=!1}function gt(U,Et){U.side===Ji?vt(i.CULL_FACE):Pt(i.CULL_FACE);let q=U.side===En;Et&&(q=!q),ft(q),U.blending===Er&&U.transparent===!1?A(fs):A(U.blending,U.blendEquation,U.blendSrc,U.blendDst,U.blendEquationAlpha,U.blendSrcAlpha,U.blendDstAlpha,U.blendColor,U.blendAlpha,U.premultipliedAlpha),r.setFunc(U.depthFunc),r.setTest(U.depthTest),r.setMask(U.depthWrite),s.setMask(U.colorWrite);let tt=U.stencilWrite;o.setTest(tt),tt&&(o.setMask(U.stencilWriteMask),o.setFunc(U.stencilFunc,U.stencilRef,U.stencilFuncMask),o.setOp(U.stencilFail,U.stencilZFail,U.stencilZPass)),Gt(U.polygonOffset,U.polygonOffsetFactor,U.polygonOffsetUnits),U.alphaToCoverage===!0?Pt(i.SAMPLE_ALPHA_TO_COVERAGE):vt(i.SAMPLE_ALPHA_TO_COVERAGE)}function ft(U){X!==U&&(U?i.frontFace(i.CW):i.frontFace(i.CCW),X=U)}function it(U){U!==d0?(Pt(i.CULL_FACE),U!==y&&(U===tf?i.cullFace(i.BACK):U===p0?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):vt(i.CULL_FACE),y=U}function xt(U){U!==S&&(J&&i.lineWidth(U),S=U)}function Gt(U,Et,q){U?(Pt(i.POLYGON_OFFSET_FILL),(B!==Et||F!==q)&&(i.polygonOffset(Et,q),B=Et,F=q)):vt(i.POLYGON_OFFSET_FILL)}function wt(U){U?Pt(i.SCISSOR_TEST):vt(i.SCISSOR_TEST)}function E(U){U===void 0&&(U=i.TEXTURE0+k-1),G!==U&&(i.activeTexture(U),G=U)}function M(U,Et,q){q===void 0&&(G===null?q=i.TEXTURE0+k-1:q=G);let tt=ut[q];tt===void 0&&(tt={type:void 0,texture:void 0},ut[q]=tt),(tt.type!==U||tt.texture!==Et)&&(G!==q&&(i.activeTexture(q),G=q),i.bindTexture(U,Et||nt[U]),tt.type=U,tt.texture=Et)}function z(){let U=ut[G];U!==void 0&&U.type!==void 0&&(i.bindTexture(U.type,null),U.type=void 0,U.texture=void 0)}function K(){try{i.compressedTexImage2D.apply(i,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Q(){try{i.compressedTexImage3D.apply(i,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function $(){try{i.texSubImage2D.apply(i,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Ot(){try{i.texSubImage3D.apply(i,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function _t(){try{i.compressedTexSubImage2D.apply(i,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function At(){try{i.compressedTexSubImage3D.apply(i,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function we(){try{i.texStorage2D.apply(i,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function rt(){try{i.texStorage3D.apply(i,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function Ct(){try{i.texImage2D.apply(i,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function se(){try{i.texImage3D.apply(i,arguments)}catch(U){console.error("THREE.WebGLState:",U)}}function re(U){he.equals(U)===!1&&(i.scissor(U.x,U.y,U.z,U.w),he.copy(U))}function It(U){jt.equals(U)===!1&&(i.viewport(U.x,U.y,U.z,U.w),jt.copy(U))}function Ee(U,Et){let q=c.get(Et);q===void 0&&(q=new WeakMap,c.set(Et,q));let tt=q.get(U);tt===void 0&&(tt=i.getUniformBlockIndex(Et,U.name),q.set(U,tt))}function ue(U,Et){let tt=c.get(Et).get(U);a.get(Et)!==tt&&(i.uniformBlockBinding(Et,tt,U.__bindingPointIndex),a.set(Et,tt))}function He(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),l={},G=null,ut={},u={},h=new WeakMap,f=[],d=null,g=!1,x=null,p=null,m=null,v=null,_=null,b=null,R=null,C=new qt(0,0,0),T=0,I=!1,X=null,y=null,S=null,B=null,F=null,he.set(0,0,i.canvas.width,i.canvas.height),jt.set(0,0,i.canvas.width,i.canvas.height),s.reset(),r.reset(),o.reset()}return{buffers:{color:s,depth:r,stencil:o},enable:Pt,disable:vt,bindFramebuffer:ee,drawBuffers:Qt,useProgram:ce,setBlending:A,setMaterial:gt,setFlipSided:ft,setCullFace:it,setLineWidth:xt,setPolygonOffset:Gt,setScissorTest:wt,activeTexture:E,bindTexture:M,unbindTexture:z,compressedTexImage2D:K,compressedTexImage3D:Q,texImage2D:Ct,texImage3D:se,updateUBOMapping:Ee,uniformBlockBinding:ue,texStorage2D:we,texStorage3D:rt,texSubImage2D:$,texSubImage3D:Ot,compressedTexSubImage2D:_t,compressedTexSubImage3D:At,scissor:re,viewport:It,reset:He}}function Kf(i,t,e,n){let s=H_(n);switch(e){case fd:return i*t;case pd:return i*t;case md:return i*t*2;case Wh:return i*t/s.components*s.byteLength;case Xh:return i*t/s.components*s.byteLength;case gd:return i*t*2/s.components*s.byteLength;case qh:return i*t*2/s.components*s.byteLength;case dd:return i*t*3/s.components*s.byteLength;case _i:return i*t*4/s.components*s.byteLength;case Yh:return i*t*4/s.components*s.byteLength;case la:case ha:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case ua:case fa:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Rl:case Il:return Math.max(i,16)*Math.max(t,8)/4;case Cl:case Pl:return Math.max(i,8)*Math.max(t,8)/2;case Ll:case Ul:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case Dl:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Nl:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Fl:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case Ol:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case zl:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case Bl:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case kl:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case Vl:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case Hl:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case Gl:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case Wl:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case Xl:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case ql:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case Yl:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case Zl:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case da:case Jl:case Kl:return Math.ceil(i/4)*Math.ceil(t/4)*16;case xd:case $l:return Math.ceil(i/4)*Math.ceil(t/4)*8;case jl:case Ql:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function H_(i){switch(i){case $i:case ld:return{byteLength:1,components:1};case uo:case hd:case yo:return{byteLength:2,components:1};case Hh:case Gh:return{byteLength:2,components:4};case Xs:case Vh:case Ii:return{byteLength:4,components:1};case ud:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}function G_(i,t,e,n,s,r,o){let a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new at,u=new WeakMap,h,f=new WeakMap,d=!1;try{d=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function g(E,M){return d?new OffscreenCanvas(E,M):va("canvas")}function x(E,M,z){let K=1,Q=wt(E);if((Q.width>z||Q.height>z)&&(K=z/Math.max(Q.width,Q.height)),K<1)if(typeof HTMLImageElement<"u"&&E instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&E instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&E instanceof ImageBitmap||typeof VideoFrame<"u"&&E instanceof VideoFrame){let $=Math.floor(K*Q.width),Ot=Math.floor(K*Q.height);h===void 0&&(h=g($,Ot));let _t=M?g($,Ot):h;return _t.width=$,_t.height=Ot,_t.getContext("2d").drawImage(E,0,0,$,Ot),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+Q.width+"x"+Q.height+") to ("+$+"x"+Ot+")."),_t}else return"data"in E&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+Q.width+"x"+Q.height+")."),E;return E}function p(E){return E.generateMipmaps&&E.minFilter!==kn&&E.minFilter!==xi}function m(E){i.generateMipmap(E)}function v(E,M,z,K,Q=!1){if(E!==null){if(i[E]!==void 0)return i[E];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+E+"'")}let $=M;if(M===i.RED&&(z===i.FLOAT&&($=i.R32F),z===i.HALF_FLOAT&&($=i.R16F),z===i.UNSIGNED_BYTE&&($=i.R8)),M===i.RED_INTEGER&&(z===i.UNSIGNED_BYTE&&($=i.R8UI),z===i.UNSIGNED_SHORT&&($=i.R16UI),z===i.UNSIGNED_INT&&($=i.R32UI),z===i.BYTE&&($=i.R8I),z===i.SHORT&&($=i.R16I),z===i.INT&&($=i.R32I)),M===i.RG&&(z===i.FLOAT&&($=i.RG32F),z===i.HALF_FLOAT&&($=i.RG16F),z===i.UNSIGNED_BYTE&&($=i.RG8)),M===i.RG_INTEGER&&(z===i.UNSIGNED_BYTE&&($=i.RG8UI),z===i.UNSIGNED_SHORT&&($=i.RG16UI),z===i.UNSIGNED_INT&&($=i.RG32UI),z===i.BYTE&&($=i.RG8I),z===i.SHORT&&($=i.RG16I),z===i.INT&&($=i.RG32I)),M===i.RGB_INTEGER&&(z===i.UNSIGNED_BYTE&&($=i.RGB8UI),z===i.UNSIGNED_SHORT&&($=i.RGB16UI),z===i.UNSIGNED_INT&&($=i.RGB32UI),z===i.BYTE&&($=i.RGB8I),z===i.SHORT&&($=i.RGB16I),z===i.INT&&($=i.RGB32I)),M===i.RGBA_INTEGER&&(z===i.UNSIGNED_BYTE&&($=i.RGBA8UI),z===i.UNSIGNED_SHORT&&($=i.RGBA16UI),z===i.UNSIGNED_INT&&($=i.RGBA32UI),z===i.BYTE&&($=i.RGBA8I),z===i.SHORT&&($=i.RGBA16I),z===i.INT&&($=i.RGBA32I)),M===i.RGB&&z===i.UNSIGNED_INT_5_9_9_9_REV&&($=i.RGB9_E5),M===i.RGBA){let Ot=Q?ga:De.getTransfer(K);z===i.FLOAT&&($=i.RGBA32F),z===i.HALF_FLOAT&&($=i.RGBA16F),z===i.UNSIGNED_BYTE&&($=Ot===qe?i.SRGB8_ALPHA8:i.RGBA8),z===i.UNSIGNED_SHORT_4_4_4_4&&($=i.RGBA4),z===i.UNSIGNED_SHORT_5_5_5_1&&($=i.RGB5_A1)}return($===i.R16F||$===i.R32F||$===i.RG16F||$===i.RG32F||$===i.RGBA16F||$===i.RGBA32F)&&t.get("EXT_color_buffer_float"),$}function _(E,M){let z;return E?M===null||M===Xs||M===Lr?z=i.DEPTH24_STENCIL8:M===Ii?z=i.DEPTH32F_STENCIL8:M===uo&&(z=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):M===null||M===Xs||M===Lr?z=i.DEPTH_COMPONENT24:M===Ii?z=i.DEPTH_COMPONENT32F:M===uo&&(z=i.DEPTH_COMPONENT16),z}function b(E,M){return p(E)===!0||E.isFramebufferTexture&&E.minFilter!==kn&&E.minFilter!==xi?Math.log2(Math.max(M.width,M.height))+1:E.mipmaps!==void 0&&E.mipmaps.length>0?E.mipmaps.length:E.isCompressedTexture&&Array.isArray(E.image)?M.mipmaps.length:1}function R(E){let M=E.target;M.removeEventListener("dispose",R),T(M),M.isVideoTexture&&u.delete(M)}function C(E){let M=E.target;M.removeEventListener("dispose",C),X(M)}function T(E){let M=n.get(E);if(M.__webglInit===void 0)return;let z=E.source,K=f.get(z);if(K){let Q=K[M.__cacheKey];Q.usedTimes--,Q.usedTimes===0&&I(E),Object.keys(K).length===0&&f.delete(z)}n.remove(E)}function I(E){let M=n.get(E);i.deleteTexture(M.__webglTexture);let z=E.source,K=f.get(z);delete K[M.__cacheKey],o.memory.textures--}function X(E){let M=n.get(E);if(E.depthTexture&&E.depthTexture.dispose(),E.isWebGLCubeRenderTarget)for(let K=0;K<6;K++){if(Array.isArray(M.__webglFramebuffer[K]))for(let Q=0;Q<M.__webglFramebuffer[K].length;Q++)i.deleteFramebuffer(M.__webglFramebuffer[K][Q]);else i.deleteFramebuffer(M.__webglFramebuffer[K]);M.__webglDepthbuffer&&i.deleteRenderbuffer(M.__webglDepthbuffer[K])}else{if(Array.isArray(M.__webglFramebuffer))for(let K=0;K<M.__webglFramebuffer.length;K++)i.deleteFramebuffer(M.__webglFramebuffer[K]);else i.deleteFramebuffer(M.__webglFramebuffer);if(M.__webglDepthbuffer&&i.deleteRenderbuffer(M.__webglDepthbuffer),M.__webglMultisampledFramebuffer&&i.deleteFramebuffer(M.__webglMultisampledFramebuffer),M.__webglColorRenderbuffer)for(let K=0;K<M.__webglColorRenderbuffer.length;K++)M.__webglColorRenderbuffer[K]&&i.deleteRenderbuffer(M.__webglColorRenderbuffer[K]);M.__webglDepthRenderbuffer&&i.deleteRenderbuffer(M.__webglDepthRenderbuffer)}let z=E.textures;for(let K=0,Q=z.length;K<Q;K++){let $=n.get(z[K]);$.__webglTexture&&(i.deleteTexture($.__webglTexture),o.memory.textures--),n.remove(z[K])}n.remove(E)}let y=0;function S(){y=0}function B(){let E=y;return E>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+E+" texture units while this GPU supports only "+s.maxTextures),y+=1,E}function F(E){let M=[];return M.push(E.wrapS),M.push(E.wrapT),M.push(E.wrapR||0),M.push(E.magFilter),M.push(E.minFilter),M.push(E.anisotropy),M.push(E.internalFormat),M.push(E.format),M.push(E.type),M.push(E.generateMipmaps),M.push(E.premultiplyAlpha),M.push(E.flipY),M.push(E.unpackAlignment),M.push(E.colorSpace),M.join()}function k(E,M){let z=n.get(E);if(E.isVideoTexture&&xt(E),E.isRenderTargetTexture===!1&&E.version>0&&z.__version!==E.version){let K=E.image;if(K===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(K.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{jt(z,E,M);return}}e.bindTexture(i.TEXTURE_2D,z.__webglTexture,i.TEXTURE0+M)}function J(E,M){let z=n.get(E);if(E.version>0&&z.__version!==E.version){jt(z,E,M);return}e.bindTexture(i.TEXTURE_2D_ARRAY,z.__webglTexture,i.TEXTURE0+M)}function O(E,M){let z=n.get(E);if(E.version>0&&z.__version!==E.version){jt(z,E,M);return}e.bindTexture(i.TEXTURE_3D,z.__webglTexture,i.TEXTURE0+M)}function et(E,M){let z=n.get(E);if(E.version>0&&z.__version!==E.version){W(z,E,M);return}e.bindTexture(i.TEXTURE_CUBE_MAP,z.__webglTexture,i.TEXTURE0+M)}let G={[Tl]:i.REPEAT,[Gs]:i.CLAMP_TO_EDGE,[Al]:i.MIRRORED_REPEAT},ut={[kn]:i.NEAREST,[V0]:i.NEAREST_MIPMAP_NEAREST,[Oo]:i.NEAREST_MIPMAP_LINEAR,[xi]:i.LINEAR,[Dc]:i.LINEAR_MIPMAP_NEAREST,[Ws]:i.LINEAR_MIPMAP_LINEAR},pt={[X0]:i.NEVER,[$0]:i.ALWAYS,[q0]:i.LESS,[_d]:i.LEQUAL,[Y0]:i.EQUAL,[K0]:i.GEQUAL,[Z0]:i.GREATER,[J0]:i.NOTEQUAL};function mt(E,M){if(M.type===Ii&&t.has("OES_texture_float_linear")===!1&&(M.magFilter===xi||M.magFilter===Dc||M.magFilter===Oo||M.magFilter===Ws||M.minFilter===xi||M.minFilter===Dc||M.minFilter===Oo||M.minFilter===Ws)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(E,i.TEXTURE_WRAP_S,G[M.wrapS]),i.texParameteri(E,i.TEXTURE_WRAP_T,G[M.wrapT]),(E===i.TEXTURE_3D||E===i.TEXTURE_2D_ARRAY)&&i.texParameteri(E,i.TEXTURE_WRAP_R,G[M.wrapR]),i.texParameteri(E,i.TEXTURE_MAG_FILTER,ut[M.magFilter]),i.texParameteri(E,i.TEXTURE_MIN_FILTER,ut[M.minFilter]),M.compareFunction&&(i.texParameteri(E,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(E,i.TEXTURE_COMPARE_FUNC,pt[M.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(M.magFilter===kn||M.minFilter!==Oo&&M.minFilter!==Ws||M.type===Ii&&t.has("OES_texture_float_linear")===!1)return;if(M.anisotropy>1||n.get(M).__currentAnisotropy){let z=t.get("EXT_texture_filter_anisotropic");i.texParameterf(E,z.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(M.anisotropy,s.getMaxAnisotropy())),n.get(M).__currentAnisotropy=M.anisotropy}}}function he(E,M){let z=!1;E.__webglInit===void 0&&(E.__webglInit=!0,M.addEventListener("dispose",R));let K=M.source,Q=f.get(K);Q===void 0&&(Q={},f.set(K,Q));let $=F(M);if($!==E.__cacheKey){Q[$]===void 0&&(Q[$]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,z=!0),Q[$].usedTimes++;let Ot=Q[E.__cacheKey];Ot!==void 0&&(Q[E.__cacheKey].usedTimes--,Ot.usedTimes===0&&I(M)),E.__cacheKey=$,E.__webglTexture=Q[$].texture}return z}function jt(E,M,z){let K=i.TEXTURE_2D;(M.isDataArrayTexture||M.isCompressedArrayTexture)&&(K=i.TEXTURE_2D_ARRAY),M.isData3DTexture&&(K=i.TEXTURE_3D);let Q=he(E,M),$=M.source;e.bindTexture(K,E.__webglTexture,i.TEXTURE0+z);let Ot=n.get($);if($.version!==Ot.__version||Q===!0){e.activeTexture(i.TEXTURE0+z);let _t=De.getPrimaries(De.workingColorSpace),At=M.colorSpace===us?null:De.getPrimaries(M.colorSpace),we=M.colorSpace===us||_t===At?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,M.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,M.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,M.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,we);let rt=x(M.image,!1,s.maxTextureSize);rt=Gt(M,rt);let Ct=r.convert(M.format,M.colorSpace),se=r.convert(M.type),re=v(M.internalFormat,Ct,se,M.colorSpace,M.isVideoTexture);mt(K,M);let It,Ee=M.mipmaps,ue=M.isVideoTexture!==!0,He=Ot.__version===void 0||Q===!0,U=$.dataReady,Et=b(M,rt);if(M.isDepthTexture)re=_(M.format===Ur,M.type),He&&(ue?e.texStorage2D(i.TEXTURE_2D,1,re,rt.width,rt.height):e.texImage2D(i.TEXTURE_2D,0,re,rt.width,rt.height,0,Ct,se,null));else if(M.isDataTexture)if(Ee.length>0){ue&&He&&e.texStorage2D(i.TEXTURE_2D,Et,re,Ee[0].width,Ee[0].height);for(let q=0,tt=Ee.length;q<tt;q++)It=Ee[q],ue?U&&e.texSubImage2D(i.TEXTURE_2D,q,0,0,It.width,It.height,Ct,se,It.data):e.texImage2D(i.TEXTURE_2D,q,re,It.width,It.height,0,Ct,se,It.data);M.generateMipmaps=!1}else ue?(He&&e.texStorage2D(i.TEXTURE_2D,Et,re,rt.width,rt.height),U&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,rt.width,rt.height,Ct,se,rt.data)):e.texImage2D(i.TEXTURE_2D,0,re,rt.width,rt.height,0,Ct,se,rt.data);else if(M.isCompressedTexture)if(M.isCompressedArrayTexture){ue&&He&&e.texStorage3D(i.TEXTURE_2D_ARRAY,Et,re,Ee[0].width,Ee[0].height,rt.depth);for(let q=0,tt=Ee.length;q<tt;q++)if(It=Ee[q],M.format!==_i)if(Ct!==null)if(ue){if(U)if(M.layerUpdates.size>0){let Mt=Kf(It.width,It.height,M.format,M.type);for(let Tt of M.layerUpdates){let Ae=It.data.subarray(Tt*Mt/It.data.BYTES_PER_ELEMENT,(Tt+1)*Mt/It.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,q,0,0,Tt,It.width,It.height,1,Ct,Ae,0,0)}M.clearLayerUpdates()}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,q,0,0,0,It.width,It.height,rt.depth,Ct,It.data,0,0)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,q,re,It.width,It.height,rt.depth,0,It.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else ue?U&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,q,0,0,0,It.width,It.height,rt.depth,Ct,se,It.data):e.texImage3D(i.TEXTURE_2D_ARRAY,q,re,It.width,It.height,rt.depth,0,Ct,se,It.data)}else{ue&&He&&e.texStorage2D(i.TEXTURE_2D,Et,re,Ee[0].width,Ee[0].height);for(let q=0,tt=Ee.length;q<tt;q++)It=Ee[q],M.format!==_i?Ct!==null?ue?U&&e.compressedTexSubImage2D(i.TEXTURE_2D,q,0,0,It.width,It.height,Ct,It.data):e.compressedTexImage2D(i.TEXTURE_2D,q,re,It.width,It.height,0,It.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):ue?U&&e.texSubImage2D(i.TEXTURE_2D,q,0,0,It.width,It.height,Ct,se,It.data):e.texImage2D(i.TEXTURE_2D,q,re,It.width,It.height,0,Ct,se,It.data)}else if(M.isDataArrayTexture)if(ue){if(He&&e.texStorage3D(i.TEXTURE_2D_ARRAY,Et,re,rt.width,rt.height,rt.depth),U)if(M.layerUpdates.size>0){let q=Kf(rt.width,rt.height,M.format,M.type);for(let tt of M.layerUpdates){let Mt=rt.data.subarray(tt*q/rt.data.BYTES_PER_ELEMENT,(tt+1)*q/rt.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,tt,rt.width,rt.height,1,Ct,se,Mt)}M.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,rt.width,rt.height,rt.depth,Ct,se,rt.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,re,rt.width,rt.height,rt.depth,0,Ct,se,rt.data);else if(M.isData3DTexture)ue?(He&&e.texStorage3D(i.TEXTURE_3D,Et,re,rt.width,rt.height,rt.depth),U&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,rt.width,rt.height,rt.depth,Ct,se,rt.data)):e.texImage3D(i.TEXTURE_3D,0,re,rt.width,rt.height,rt.depth,0,Ct,se,rt.data);else if(M.isFramebufferTexture){if(He)if(ue)e.texStorage2D(i.TEXTURE_2D,Et,re,rt.width,rt.height);else{let q=rt.width,tt=rt.height;for(let Mt=0;Mt<Et;Mt++)e.texImage2D(i.TEXTURE_2D,Mt,re,q,tt,0,Ct,se,null),q>>=1,tt>>=1}}else if(Ee.length>0){if(ue&&He){let q=wt(Ee[0]);e.texStorage2D(i.TEXTURE_2D,Et,re,q.width,q.height)}for(let q=0,tt=Ee.length;q<tt;q++)It=Ee[q],ue?U&&e.texSubImage2D(i.TEXTURE_2D,q,0,0,Ct,se,It):e.texImage2D(i.TEXTURE_2D,q,re,Ct,se,It);M.generateMipmaps=!1}else if(ue){if(He){let q=wt(rt);e.texStorage2D(i.TEXTURE_2D,Et,re,q.width,q.height)}U&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,Ct,se,rt)}else e.texImage2D(i.TEXTURE_2D,0,re,Ct,se,rt);p(M)&&m(K),Ot.__version=$.version,M.onUpdate&&M.onUpdate(M)}E.__version=M.version}function W(E,M,z){if(M.image.length!==6)return;let K=he(E,M),Q=M.source;e.bindTexture(i.TEXTURE_CUBE_MAP,E.__webglTexture,i.TEXTURE0+z);let $=n.get(Q);if(Q.version!==$.__version||K===!0){e.activeTexture(i.TEXTURE0+z);let Ot=De.getPrimaries(De.workingColorSpace),_t=M.colorSpace===us?null:De.getPrimaries(M.colorSpace),At=M.colorSpace===us||Ot===_t?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,M.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,M.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,M.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,At);let we=M.isCompressedTexture||M.image[0].isCompressedTexture,rt=M.image[0]&&M.image[0].isDataTexture,Ct=[];for(let tt=0;tt<6;tt++)!we&&!rt?Ct[tt]=x(M.image[tt],!0,s.maxCubemapSize):Ct[tt]=rt?M.image[tt].image:M.image[tt],Ct[tt]=Gt(M,Ct[tt]);let se=Ct[0],re=r.convert(M.format,M.colorSpace),It=r.convert(M.type),Ee=v(M.internalFormat,re,It,M.colorSpace),ue=M.isVideoTexture!==!0,He=$.__version===void 0||K===!0,U=Q.dataReady,Et=b(M,se);mt(i.TEXTURE_CUBE_MAP,M);let q;if(we){ue&&He&&e.texStorage2D(i.TEXTURE_CUBE_MAP,Et,Ee,se.width,se.height);for(let tt=0;tt<6;tt++){q=Ct[tt].mipmaps;for(let Mt=0;Mt<q.length;Mt++){let Tt=q[Mt];M.format!==_i?re!==null?ue?U&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,Mt,0,0,Tt.width,Tt.height,re,Tt.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,Mt,Ee,Tt.width,Tt.height,0,Tt.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):ue?U&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,Mt,0,0,Tt.width,Tt.height,re,It,Tt.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,Mt,Ee,Tt.width,Tt.height,0,re,It,Tt.data)}}}else{if(q=M.mipmaps,ue&&He){q.length>0&&Et++;let tt=wt(Ct[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,Et,Ee,tt.width,tt.height)}for(let tt=0;tt<6;tt++)if(rt){ue?U&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,0,0,0,Ct[tt].width,Ct[tt].height,re,It,Ct[tt].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,0,Ee,Ct[tt].width,Ct[tt].height,0,re,It,Ct[tt].data);for(let Mt=0;Mt<q.length;Mt++){let Ae=q[Mt].image[tt].image;ue?U&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,Mt+1,0,0,Ae.width,Ae.height,re,It,Ae.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,Mt+1,Ee,Ae.width,Ae.height,0,re,It,Ae.data)}}else{ue?U&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,0,0,0,re,It,Ct[tt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,0,Ee,re,It,Ct[tt]);for(let Mt=0;Mt<q.length;Mt++){let Tt=q[Mt];ue?U&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,Mt+1,0,0,re,It,Tt.image[tt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+tt,Mt+1,Ee,re,It,Tt.image[tt])}}}p(M)&&m(i.TEXTURE_CUBE_MAP),$.__version=Q.version,M.onUpdate&&M.onUpdate(M)}E.__version=M.version}function nt(E,M,z,K,Q,$){let Ot=r.convert(z.format,z.colorSpace),_t=r.convert(z.type),At=v(z.internalFormat,Ot,_t,z.colorSpace);if(!n.get(M).__hasExternalTextures){let rt=Math.max(1,M.width>>$),Ct=Math.max(1,M.height>>$);Q===i.TEXTURE_3D||Q===i.TEXTURE_2D_ARRAY?e.texImage3D(Q,$,At,rt,Ct,M.depth,0,Ot,_t,null):e.texImage2D(Q,$,At,rt,Ct,0,Ot,_t,null)}e.bindFramebuffer(i.FRAMEBUFFER,E),it(M)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,K,Q,n.get(z).__webglTexture,0,ft(M)):(Q===i.TEXTURE_2D||Q>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&Q<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,K,Q,n.get(z).__webglTexture,$),e.bindFramebuffer(i.FRAMEBUFFER,null)}function Pt(E,M,z){if(i.bindRenderbuffer(i.RENDERBUFFER,E),M.depthBuffer){let K=M.depthTexture,Q=K&&K.isDepthTexture?K.type:null,$=_(M.stencilBuffer,Q),Ot=M.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,_t=ft(M);it(M)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,_t,$,M.width,M.height):z?i.renderbufferStorageMultisample(i.RENDERBUFFER,_t,$,M.width,M.height):i.renderbufferStorage(i.RENDERBUFFER,$,M.width,M.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,Ot,i.RENDERBUFFER,E)}else{let K=M.textures;for(let Q=0;Q<K.length;Q++){let $=K[Q],Ot=r.convert($.format,$.colorSpace),_t=r.convert($.type),At=v($.internalFormat,Ot,_t,$.colorSpace),we=ft(M);z&&it(M)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,we,At,M.width,M.height):it(M)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,we,At,M.width,M.height):i.renderbufferStorage(i.RENDERBUFFER,At,M.width,M.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function vt(E,M){if(M&&M.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(i.FRAMEBUFFER,E),!(M.depthTexture&&M.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");(!n.get(M.depthTexture).__webglTexture||M.depthTexture.image.width!==M.width||M.depthTexture.image.height!==M.height)&&(M.depthTexture.image.width=M.width,M.depthTexture.image.height=M.height,M.depthTexture.needsUpdate=!0),k(M.depthTexture,0);let K=n.get(M.depthTexture).__webglTexture,Q=ft(M);if(M.depthTexture.format===Tr)it(M)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,K,0,Q):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,K,0);else if(M.depthTexture.format===Ur)it(M)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,K,0,Q):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,K,0);else throw new Error("Unknown depthTexture format")}function ee(E){let M=n.get(E),z=E.isWebGLCubeRenderTarget===!0;if(M.__boundDepthTexture!==E.depthTexture){let K=E.depthTexture;if(M.__depthDisposeCallback&&M.__depthDisposeCallback(),K){let Q=()=>{delete M.__boundDepthTexture,delete M.__depthDisposeCallback,K.removeEventListener("dispose",Q)};K.addEventListener("dispose",Q),M.__depthDisposeCallback=Q}M.__boundDepthTexture=K}if(E.depthTexture&&!M.__autoAllocateDepthBuffer){if(z)throw new Error("target.depthTexture not supported in Cube render targets");vt(M.__webglFramebuffer,E)}else if(z){M.__webglDepthbuffer=[];for(let K=0;K<6;K++)if(e.bindFramebuffer(i.FRAMEBUFFER,M.__webglFramebuffer[K]),M.__webglDepthbuffer[K]===void 0)M.__webglDepthbuffer[K]=i.createRenderbuffer(),Pt(M.__webglDepthbuffer[K],E,!1);else{let Q=E.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,$=M.__webglDepthbuffer[K];i.bindRenderbuffer(i.RENDERBUFFER,$),i.framebufferRenderbuffer(i.FRAMEBUFFER,Q,i.RENDERBUFFER,$)}}else if(e.bindFramebuffer(i.FRAMEBUFFER,M.__webglFramebuffer),M.__webglDepthbuffer===void 0)M.__webglDepthbuffer=i.createRenderbuffer(),Pt(M.__webglDepthbuffer,E,!1);else{let K=E.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Q=M.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,Q),i.framebufferRenderbuffer(i.FRAMEBUFFER,K,i.RENDERBUFFER,Q)}e.bindFramebuffer(i.FRAMEBUFFER,null)}function Qt(E,M,z){let K=n.get(E);M!==void 0&&nt(K.__webglFramebuffer,E,E.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),z!==void 0&&ee(E)}function ce(E){let M=E.texture,z=n.get(E),K=n.get(M);E.addEventListener("dispose",C);let Q=E.textures,$=E.isWebGLCubeRenderTarget===!0,Ot=Q.length>1;if(Ot||(K.__webglTexture===void 0&&(K.__webglTexture=i.createTexture()),K.__version=M.version,o.memory.textures++),$){z.__webglFramebuffer=[];for(let _t=0;_t<6;_t++)if(M.mipmaps&&M.mipmaps.length>0){z.__webglFramebuffer[_t]=[];for(let At=0;At<M.mipmaps.length;At++)z.__webglFramebuffer[_t][At]=i.createFramebuffer()}else z.__webglFramebuffer[_t]=i.createFramebuffer()}else{if(M.mipmaps&&M.mipmaps.length>0){z.__webglFramebuffer=[];for(let _t=0;_t<M.mipmaps.length;_t++)z.__webglFramebuffer[_t]=i.createFramebuffer()}else z.__webglFramebuffer=i.createFramebuffer();if(Ot)for(let _t=0,At=Q.length;_t<At;_t++){let we=n.get(Q[_t]);we.__webglTexture===void 0&&(we.__webglTexture=i.createTexture(),o.memory.textures++)}if(E.samples>0&&it(E)===!1){z.__webglMultisampledFramebuffer=i.createFramebuffer(),z.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,z.__webglMultisampledFramebuffer);for(let _t=0;_t<Q.length;_t++){let At=Q[_t];z.__webglColorRenderbuffer[_t]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,z.__webglColorRenderbuffer[_t]);let we=r.convert(At.format,At.colorSpace),rt=r.convert(At.type),Ct=v(At.internalFormat,we,rt,At.colorSpace,E.isXRRenderTarget===!0),se=ft(E);i.renderbufferStorageMultisample(i.RENDERBUFFER,se,Ct,E.width,E.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+_t,i.RENDERBUFFER,z.__webglColorRenderbuffer[_t])}i.bindRenderbuffer(i.RENDERBUFFER,null),E.depthBuffer&&(z.__webglDepthRenderbuffer=i.createRenderbuffer(),Pt(z.__webglDepthRenderbuffer,E,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if($){e.bindTexture(i.TEXTURE_CUBE_MAP,K.__webglTexture),mt(i.TEXTURE_CUBE_MAP,M);for(let _t=0;_t<6;_t++)if(M.mipmaps&&M.mipmaps.length>0)for(let At=0;At<M.mipmaps.length;At++)nt(z.__webglFramebuffer[_t][At],E,M,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+_t,At);else nt(z.__webglFramebuffer[_t],E,M,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+_t,0);p(M)&&m(i.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(Ot){for(let _t=0,At=Q.length;_t<At;_t++){let we=Q[_t],rt=n.get(we);e.bindTexture(i.TEXTURE_2D,rt.__webglTexture),mt(i.TEXTURE_2D,we),nt(z.__webglFramebuffer,E,we,i.COLOR_ATTACHMENT0+_t,i.TEXTURE_2D,0),p(we)&&m(i.TEXTURE_2D)}e.unbindTexture()}else{let _t=i.TEXTURE_2D;if((E.isWebGL3DRenderTarget||E.isWebGLArrayRenderTarget)&&(_t=E.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(_t,K.__webglTexture),mt(_t,M),M.mipmaps&&M.mipmaps.length>0)for(let At=0;At<M.mipmaps.length;At++)nt(z.__webglFramebuffer[At],E,M,i.COLOR_ATTACHMENT0,_t,At);else nt(z.__webglFramebuffer,E,M,i.COLOR_ATTACHMENT0,_t,0);p(M)&&m(_t),e.unbindTexture()}E.depthBuffer&&ee(E)}function ye(E){let M=E.textures;for(let z=0,K=M.length;z<K;z++){let Q=M[z];if(p(Q)){let $=E.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:i.TEXTURE_2D,Ot=n.get(Q).__webglTexture;e.bindTexture($,Ot),m($),e.unbindTexture()}}}let j=[],A=[];function gt(E){if(E.samples>0){if(it(E)===!1){let M=E.textures,z=E.width,K=E.height,Q=i.COLOR_BUFFER_BIT,$=E.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Ot=n.get(E),_t=M.length>1;if(_t)for(let At=0;At<M.length;At++)e.bindFramebuffer(i.FRAMEBUFFER,Ot.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+At,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,Ot.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+At,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,Ot.__webglMultisampledFramebuffer),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,Ot.__webglFramebuffer);for(let At=0;At<M.length;At++){if(E.resolveDepthBuffer&&(E.depthBuffer&&(Q|=i.DEPTH_BUFFER_BIT),E.stencilBuffer&&E.resolveStencilBuffer&&(Q|=i.STENCIL_BUFFER_BIT)),_t){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,Ot.__webglColorRenderbuffer[At]);let we=n.get(M[At]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,we,0)}i.blitFramebuffer(0,0,z,K,0,0,z,K,Q,i.NEAREST),c===!0&&(j.length=0,A.length=0,j.push(i.COLOR_ATTACHMENT0+At),E.depthBuffer&&E.resolveDepthBuffer===!1&&(j.push($),A.push($),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,A)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,j))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),_t)for(let At=0;At<M.length;At++){e.bindFramebuffer(i.FRAMEBUFFER,Ot.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+At,i.RENDERBUFFER,Ot.__webglColorRenderbuffer[At]);let we=n.get(M[At]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,Ot.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+At,i.TEXTURE_2D,we,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,Ot.__webglMultisampledFramebuffer)}else if(E.depthBuffer&&E.resolveDepthBuffer===!1&&c){let M=E.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[M])}}}function ft(E){return Math.min(s.maxSamples,E.samples)}function it(E){let M=n.get(E);return E.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&M.__useRenderToTexture!==!1}function xt(E){let M=o.render.frame;u.get(E)!==M&&(u.set(E,M),E.update())}function Gt(E,M){let z=E.colorSpace,K=E.format,Q=E.type;return E.isCompressedTexture===!0||E.isVideoTexture===!0||z!==bs&&z!==us&&(De.getTransfer(z)===qe?(K!==_i||Q!==$i)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",z)),M}function wt(E){return typeof HTMLImageElement<"u"&&E instanceof HTMLImageElement?(l.width=E.naturalWidth||E.width,l.height=E.naturalHeight||E.height):typeof VideoFrame<"u"&&E instanceof VideoFrame?(l.width=E.displayWidth,l.height=E.displayHeight):(l.width=E.width,l.height=E.height),l}this.allocateTextureUnit=B,this.resetTextureUnits=S,this.setTexture2D=k,this.setTexture2DArray=J,this.setTexture3D=O,this.setTextureCube=et,this.rebindTextures=Qt,this.setupRenderTarget=ce,this.updateRenderTargetMipmap=ye,this.updateMultisampleRenderTarget=gt,this.setupDepthRenderbuffer=ee,this.setupFrameBufferTexture=nt,this.useMultisampledRTT=it}function W_(i,t){function e(n,s=us){let r,o=De.getTransfer(s);if(n===$i)return i.UNSIGNED_BYTE;if(n===Hh)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Gh)return i.UNSIGNED_SHORT_5_5_5_1;if(n===ud)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===ld)return i.BYTE;if(n===hd)return i.SHORT;if(n===uo)return i.UNSIGNED_SHORT;if(n===Vh)return i.INT;if(n===Xs)return i.UNSIGNED_INT;if(n===Ii)return i.FLOAT;if(n===yo)return i.HALF_FLOAT;if(n===fd)return i.ALPHA;if(n===dd)return i.RGB;if(n===_i)return i.RGBA;if(n===pd)return i.LUMINANCE;if(n===md)return i.LUMINANCE_ALPHA;if(n===Tr)return i.DEPTH_COMPONENT;if(n===Ur)return i.DEPTH_STENCIL;if(n===Wh)return i.RED;if(n===Xh)return i.RED_INTEGER;if(n===gd)return i.RG;if(n===qh)return i.RG_INTEGER;if(n===Yh)return i.RGBA_INTEGER;if(n===la||n===ha||n===ua||n===fa)if(o===qe)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===la)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===ha)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===ua)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===fa)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===la)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===ha)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===ua)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===fa)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Cl||n===Rl||n===Pl||n===Il)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Cl)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Rl)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Pl)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Il)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Ll||n===Ul||n===Dl)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Ll||n===Ul)return o===qe?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Dl)return o===qe?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===Nl||n===Fl||n===Ol||n===zl||n===Bl||n===kl||n===Vl||n===Hl||n===Gl||n===Wl||n===Xl||n===ql||n===Yl||n===Zl)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Nl)return o===qe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Fl)return o===qe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Ol)return o===qe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===zl)return o===qe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Bl)return o===qe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===kl)return o===qe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Vl)return o===qe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Hl)return o===qe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===Gl)return o===qe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Wl)return o===qe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===Xl)return o===qe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===ql)return o===qe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===Yl)return o===qe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===Zl)return o===qe?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===da||n===Jl||n===Kl)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===da)return o===qe?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===Jl)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===Kl)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===xd||n===$l||n===jl||n===Ql)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===da)return r.COMPRESSED_RED_RGTC1_EXT;if(n===$l)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===jl)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===Ql)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===Lr?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}var mh=class extends Un{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}},ke=class extends Dn{constructor(){super(),this.isGroup=!0,this.type="Group"}},X_={type:"move"},co=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new ke,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new ke,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new L,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new L),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new ke,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new L,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new L),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,o=null,a=this._targetRay,c=this._grip,l=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(l&&t.hand){o=!0;for(let x of t.hand.values()){let p=e.getJointPose(x,n),m=this._getHandJoint(l,x);p!==null&&(m.matrix.fromArray(p.transform.matrix),m.matrix.decompose(m.position,m.rotation,m.scale),m.matrixWorldNeedsUpdate=!0,m.jointRadius=p.radius),m.visible=p!==null}let u=l.joints["index-finger-tip"],h=l.joints["thumb-tip"],f=u.position.distanceTo(h.position),d=.02,g=.005;l.inputState.pinching&&f>d+g?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!l.inputState.pinching&&f<=d-g&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else c!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1));a!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(X_)))}return a!==null&&(a.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new ke;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},q_=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Y_=`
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

}`,gh=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,n){if(this.texture===null){let s=new Jn,r=t.properties.get(s);r.__webglTexture=e.texture,(e.depthNear!=n.depthNear||e.depthFar!=n.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=s}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new oi({vertexShader:q_,fragmentShader:Y_,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new le(new ts(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},xh=class extends gs{constructor(t,e){super();let n=this,s=null,r=1,o=null,a="local-floor",c=1,l=null,u=null,h=null,f=null,d=null,g=null,x=new gh,p=e.getContextAttributes(),m=null,v=null,_=[],b=[],R=new at,C=null,T=new Un;T.layers.enable(1),T.viewport=new en;let I=new Un;I.layers.enable(2),I.viewport=new en;let X=[T,I],y=new mh;y.layers.enable(1),y.layers.enable(2);let S=null,B=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(W){let nt=_[W];return nt===void 0&&(nt=new co,_[W]=nt),nt.getTargetRaySpace()},this.getControllerGrip=function(W){let nt=_[W];return nt===void 0&&(nt=new co,_[W]=nt),nt.getGripSpace()},this.getHand=function(W){let nt=_[W];return nt===void 0&&(nt=new co,_[W]=nt),nt.getHandSpace()};function F(W){let nt=b.indexOf(W.inputSource);if(nt===-1)return;let Pt=_[nt];Pt!==void 0&&(Pt.update(W.inputSource,W.frame,l||o),Pt.dispatchEvent({type:W.type,data:W.inputSource}))}function k(){s.removeEventListener("select",F),s.removeEventListener("selectstart",F),s.removeEventListener("selectend",F),s.removeEventListener("squeeze",F),s.removeEventListener("squeezestart",F),s.removeEventListener("squeezeend",F),s.removeEventListener("end",k),s.removeEventListener("inputsourceschange",J);for(let W=0;W<_.length;W++){let nt=b[W];nt!==null&&(b[W]=null,_[W].disconnect(nt))}S=null,B=null,x.reset(),t.setRenderTarget(m),d=null,f=null,h=null,s=null,v=null,jt.stop(),n.isPresenting=!1,t.setPixelRatio(C),t.setSize(R.width,R.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(W){r=W,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(W){a=W,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||o},this.setReferenceSpace=function(W){l=W},this.getBaseLayer=function(){return f!==null?f:d},this.getBinding=function(){return h},this.getFrame=function(){return g},this.getSession=function(){return s},this.setSession=async function(W){if(s=W,s!==null){if(m=t.getRenderTarget(),s.addEventListener("select",F),s.addEventListener("selectstart",F),s.addEventListener("selectend",F),s.addEventListener("squeeze",F),s.addEventListener("squeezestart",F),s.addEventListener("squeezeend",F),s.addEventListener("end",k),s.addEventListener("inputsourceschange",J),p.xrCompatible!==!0&&await e.makeXRCompatible(),C=t.getPixelRatio(),t.getSize(R),s.renderState.layers===void 0){let nt={antialias:p.antialias,alpha:!0,depth:p.depth,stencil:p.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(s,e,nt),s.updateRenderState({baseLayer:d}),t.setPixelRatio(1),t.setSize(d.framebufferWidth,d.framebufferHeight,!1),v=new ji(d.framebufferWidth,d.framebufferHeight,{format:_i,type:$i,colorSpace:t.outputColorSpace,stencilBuffer:p.stencil})}else{let nt=null,Pt=null,vt=null;p.depth&&(vt=p.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,nt=p.stencil?Ur:Tr,Pt=p.stencil?Lr:Xs);let ee={colorFormat:e.RGBA8,depthFormat:vt,scaleFactor:r};h=new XRWebGLBinding(s,e),f=h.createProjectionLayer(ee),s.updateRenderState({layers:[f]}),t.setPixelRatio(1),t.setSize(f.textureWidth,f.textureHeight,!1),v=new ji(f.textureWidth,f.textureHeight,{format:_i,type:$i,depthTexture:new Ra(f.textureWidth,f.textureHeight,Pt,void 0,void 0,void 0,void 0,void 0,void 0,nt),stencilBuffer:p.stencil,colorSpace:t.outputColorSpace,samples:p.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1})}v.isXRRenderTarget=!0,this.setFoveation(c),l=null,o=await s.requestReferenceSpace(a),jt.setContext(s),jt.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return x.getDepthTexture()};function J(W){for(let nt=0;nt<W.removed.length;nt++){let Pt=W.removed[nt],vt=b.indexOf(Pt);vt>=0&&(b[vt]=null,_[vt].disconnect(Pt))}for(let nt=0;nt<W.added.length;nt++){let Pt=W.added[nt],vt=b.indexOf(Pt);if(vt===-1){for(let Qt=0;Qt<_.length;Qt++)if(Qt>=b.length){b.push(Pt),vt=Qt;break}else if(b[Qt]===null){b[Qt]=Pt,vt=Qt;break}if(vt===-1)break}let ee=_[vt];ee&&ee.connect(Pt)}}let O=new L,et=new L;function G(W,nt,Pt){O.setFromMatrixPosition(nt.matrixWorld),et.setFromMatrixPosition(Pt.matrixWorld);let vt=O.distanceTo(et),ee=nt.projectionMatrix.elements,Qt=Pt.projectionMatrix.elements,ce=ee[14]/(ee[10]-1),ye=ee[14]/(ee[10]+1),j=(ee[9]+1)/ee[5],A=(ee[9]-1)/ee[5],gt=(ee[8]-1)/ee[0],ft=(Qt[8]+1)/Qt[0],it=ce*gt,xt=ce*ft,Gt=vt/(-gt+ft),wt=Gt*-gt;if(nt.matrixWorld.decompose(W.position,W.quaternion,W.scale),W.translateX(wt),W.translateZ(Gt),W.matrixWorld.compose(W.position,W.quaternion,W.scale),W.matrixWorldInverse.copy(W.matrixWorld).invert(),ee[10]===-1)W.projectionMatrix.copy(nt.projectionMatrix),W.projectionMatrixInverse.copy(nt.projectionMatrixInverse);else{let E=ce+Gt,M=ye+Gt,z=it-wt,K=xt+(vt-wt),Q=j*ye/M*E,$=A*ye/M*E;W.projectionMatrix.makePerspective(z,K,Q,$,E,M),W.projectionMatrixInverse.copy(W.projectionMatrix).invert()}}function ut(W,nt){nt===null?W.matrixWorld.copy(W.matrix):W.matrixWorld.multiplyMatrices(nt.matrixWorld,W.matrix),W.matrixWorldInverse.copy(W.matrixWorld).invert()}this.updateCamera=function(W){if(s===null)return;let nt=W.near,Pt=W.far;x.texture!==null&&(x.depthNear>0&&(nt=x.depthNear),x.depthFar>0&&(Pt=x.depthFar)),y.near=I.near=T.near=nt,y.far=I.far=T.far=Pt,(S!==y.near||B!==y.far)&&(s.updateRenderState({depthNear:y.near,depthFar:y.far}),S=y.near,B=y.far);let vt=W.parent,ee=y.cameras;ut(y,vt);for(let Qt=0;Qt<ee.length;Qt++)ut(ee[Qt],vt);ee.length===2?G(y,T,I):y.projectionMatrix.copy(T.projectionMatrix),pt(W,y,vt)};function pt(W,nt,Pt){Pt===null?W.matrix.copy(nt.matrixWorld):(W.matrix.copy(Pt.matrixWorld),W.matrix.invert(),W.matrix.multiply(nt.matrixWorld)),W.matrix.decompose(W.position,W.quaternion,W.scale),W.updateMatrixWorld(!0),W.projectionMatrix.copy(nt.projectionMatrix),W.projectionMatrixInverse.copy(nt.projectionMatrixInverse),W.isPerspectiveCamera&&(W.fov=eh*2*Math.atan(1/W.projectionMatrix.elements[5]),W.zoom=1)}this.getCamera=function(){return y},this.getFoveation=function(){if(!(f===null&&d===null))return c},this.setFoveation=function(W){c=W,f!==null&&(f.fixedFoveation=W),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=W)},this.hasDepthSensing=function(){return x.texture!==null},this.getDepthSensingMesh=function(){return x.getMesh(y)};let mt=null;function he(W,nt){if(u=nt.getViewerPose(l||o),g=nt,u!==null){let Pt=u.views;d!==null&&(t.setRenderTargetFramebuffer(v,d.framebuffer),t.setRenderTarget(v));let vt=!1;Pt.length!==y.cameras.length&&(y.cameras.length=0,vt=!0);for(let Qt=0;Qt<Pt.length;Qt++){let ce=Pt[Qt],ye=null;if(d!==null)ye=d.getViewport(ce);else{let A=h.getViewSubImage(f,ce);ye=A.viewport,Qt===0&&(t.setRenderTargetTextures(v,A.colorTexture,f.ignoreDepthValues?void 0:A.depthStencilTexture),t.setRenderTarget(v))}let j=X[Qt];j===void 0&&(j=new Un,j.layers.enable(Qt),j.viewport=new en,X[Qt]=j),j.matrix.fromArray(ce.transform.matrix),j.matrix.decompose(j.position,j.quaternion,j.scale),j.projectionMatrix.fromArray(ce.projectionMatrix),j.projectionMatrixInverse.copy(j.projectionMatrix).invert(),j.viewport.set(ye.x,ye.y,ye.width,ye.height),Qt===0&&(y.matrix.copy(j.matrix),y.matrix.decompose(y.position,y.quaternion,y.scale)),vt===!0&&y.cameras.push(j)}let ee=s.enabledFeatures;if(ee&&ee.includes("depth-sensing")){let Qt=h.getDepthInformation(Pt[0]);Qt&&Qt.isValid&&Qt.texture&&x.init(t,Qt,s.renderState)}}for(let Pt=0;Pt<_.length;Pt++){let vt=b[Pt],ee=_[Pt];vt!==null&&ee!==void 0&&ee.update(vt,nt,l||o)}mt&&mt(W,nt),nt.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:nt}),g=null}let jt=new Sd;jt.setAnimationLoop(he),this.setAnimationLoop=function(W){mt=W},this.dispose=function(){}}},zs=new an,Z_=new ve;function J_(i,t){function e(p,m){p.matrixAutoUpdate===!0&&p.updateMatrix(),m.value.copy(p.matrix)}function n(p,m){m.color.getRGB(p.fogColor.value,Md(i)),m.isFog?(p.fogNear.value=m.near,p.fogFar.value=m.far):m.isFogExp2&&(p.fogDensity.value=m.density)}function s(p,m,v,_,b){m.isMeshBasicMaterial||m.isMeshLambertMaterial?r(p,m):m.isMeshToonMaterial?(r(p,m),h(p,m)):m.isMeshPhongMaterial?(r(p,m),u(p,m)):m.isMeshStandardMaterial?(r(p,m),f(p,m),m.isMeshPhysicalMaterial&&d(p,m,b)):m.isMeshMatcapMaterial?(r(p,m),g(p,m)):m.isMeshDepthMaterial?r(p,m):m.isMeshDistanceMaterial?(r(p,m),x(p,m)):m.isMeshNormalMaterial?r(p,m):m.isLineBasicMaterial?(o(p,m),m.isLineDashedMaterial&&a(p,m)):m.isPointsMaterial?c(p,m,v,_):m.isSpriteMaterial?l(p,m):m.isShadowMaterial?(p.color.value.copy(m.color),p.opacity.value=m.opacity):m.isShaderMaterial&&(m.uniformsNeedUpdate=!1)}function r(p,m){p.opacity.value=m.opacity,m.color&&p.diffuse.value.copy(m.color),m.emissive&&p.emissive.value.copy(m.emissive).multiplyScalar(m.emissiveIntensity),m.map&&(p.map.value=m.map,e(m.map,p.mapTransform)),m.alphaMap&&(p.alphaMap.value=m.alphaMap,e(m.alphaMap,p.alphaMapTransform)),m.bumpMap&&(p.bumpMap.value=m.bumpMap,e(m.bumpMap,p.bumpMapTransform),p.bumpScale.value=m.bumpScale,m.side===En&&(p.bumpScale.value*=-1)),m.normalMap&&(p.normalMap.value=m.normalMap,e(m.normalMap,p.normalMapTransform),p.normalScale.value.copy(m.normalScale),m.side===En&&p.normalScale.value.negate()),m.displacementMap&&(p.displacementMap.value=m.displacementMap,e(m.displacementMap,p.displacementMapTransform),p.displacementScale.value=m.displacementScale,p.displacementBias.value=m.displacementBias),m.emissiveMap&&(p.emissiveMap.value=m.emissiveMap,e(m.emissiveMap,p.emissiveMapTransform)),m.specularMap&&(p.specularMap.value=m.specularMap,e(m.specularMap,p.specularMapTransform)),m.alphaTest>0&&(p.alphaTest.value=m.alphaTest);let v=t.get(m),_=v.envMap,b=v.envMapRotation;_&&(p.envMap.value=_,zs.copy(b),zs.x*=-1,zs.y*=-1,zs.z*=-1,_.isCubeTexture&&_.isRenderTargetTexture===!1&&(zs.y*=-1,zs.z*=-1),p.envMapRotation.value.setFromMatrix4(Z_.makeRotationFromEuler(zs)),p.flipEnvMap.value=_.isCubeTexture&&_.isRenderTargetTexture===!1?-1:1,p.reflectivity.value=m.reflectivity,p.ior.value=m.ior,p.refractionRatio.value=m.refractionRatio),m.lightMap&&(p.lightMap.value=m.lightMap,p.lightMapIntensity.value=m.lightMapIntensity,e(m.lightMap,p.lightMapTransform)),m.aoMap&&(p.aoMap.value=m.aoMap,p.aoMapIntensity.value=m.aoMapIntensity,e(m.aoMap,p.aoMapTransform))}function o(p,m){p.diffuse.value.copy(m.color),p.opacity.value=m.opacity,m.map&&(p.map.value=m.map,e(m.map,p.mapTransform))}function a(p,m){p.dashSize.value=m.dashSize,p.totalSize.value=m.dashSize+m.gapSize,p.scale.value=m.scale}function c(p,m,v,_){p.diffuse.value.copy(m.color),p.opacity.value=m.opacity,p.size.value=m.size*v,p.scale.value=_*.5,m.map&&(p.map.value=m.map,e(m.map,p.uvTransform)),m.alphaMap&&(p.alphaMap.value=m.alphaMap,e(m.alphaMap,p.alphaMapTransform)),m.alphaTest>0&&(p.alphaTest.value=m.alphaTest)}function l(p,m){p.diffuse.value.copy(m.color),p.opacity.value=m.opacity,p.rotation.value=m.rotation,m.map&&(p.map.value=m.map,e(m.map,p.mapTransform)),m.alphaMap&&(p.alphaMap.value=m.alphaMap,e(m.alphaMap,p.alphaMapTransform)),m.alphaTest>0&&(p.alphaTest.value=m.alphaTest)}function u(p,m){p.specular.value.copy(m.specular),p.shininess.value=Math.max(m.shininess,1e-4)}function h(p,m){m.gradientMap&&(p.gradientMap.value=m.gradientMap)}function f(p,m){p.metalness.value=m.metalness,m.metalnessMap&&(p.metalnessMap.value=m.metalnessMap,e(m.metalnessMap,p.metalnessMapTransform)),p.roughness.value=m.roughness,m.roughnessMap&&(p.roughnessMap.value=m.roughnessMap,e(m.roughnessMap,p.roughnessMapTransform)),m.envMap&&(p.envMapIntensity.value=m.envMapIntensity)}function d(p,m,v){p.ior.value=m.ior,m.sheen>0&&(p.sheenColor.value.copy(m.sheenColor).multiplyScalar(m.sheen),p.sheenRoughness.value=m.sheenRoughness,m.sheenColorMap&&(p.sheenColorMap.value=m.sheenColorMap,e(m.sheenColorMap,p.sheenColorMapTransform)),m.sheenRoughnessMap&&(p.sheenRoughnessMap.value=m.sheenRoughnessMap,e(m.sheenRoughnessMap,p.sheenRoughnessMapTransform))),m.clearcoat>0&&(p.clearcoat.value=m.clearcoat,p.clearcoatRoughness.value=m.clearcoatRoughness,m.clearcoatMap&&(p.clearcoatMap.value=m.clearcoatMap,e(m.clearcoatMap,p.clearcoatMapTransform)),m.clearcoatRoughnessMap&&(p.clearcoatRoughnessMap.value=m.clearcoatRoughnessMap,e(m.clearcoatRoughnessMap,p.clearcoatRoughnessMapTransform)),m.clearcoatNormalMap&&(p.clearcoatNormalMap.value=m.clearcoatNormalMap,e(m.clearcoatNormalMap,p.clearcoatNormalMapTransform),p.clearcoatNormalScale.value.copy(m.clearcoatNormalScale),m.side===En&&p.clearcoatNormalScale.value.negate())),m.dispersion>0&&(p.dispersion.value=m.dispersion),m.iridescence>0&&(p.iridescence.value=m.iridescence,p.iridescenceIOR.value=m.iridescenceIOR,p.iridescenceThicknessMinimum.value=m.iridescenceThicknessRange[0],p.iridescenceThicknessMaximum.value=m.iridescenceThicknessRange[1],m.iridescenceMap&&(p.iridescenceMap.value=m.iridescenceMap,e(m.iridescenceMap,p.iridescenceMapTransform)),m.iridescenceThicknessMap&&(p.iridescenceThicknessMap.value=m.iridescenceThicknessMap,e(m.iridescenceThicknessMap,p.iridescenceThicknessMapTransform))),m.transmission>0&&(p.transmission.value=m.transmission,p.transmissionSamplerMap.value=v.texture,p.transmissionSamplerSize.value.set(v.width,v.height),m.transmissionMap&&(p.transmissionMap.value=m.transmissionMap,e(m.transmissionMap,p.transmissionMapTransform)),p.thickness.value=m.thickness,m.thicknessMap&&(p.thicknessMap.value=m.thicknessMap,e(m.thicknessMap,p.thicknessMapTransform)),p.attenuationDistance.value=m.attenuationDistance,p.attenuationColor.value.copy(m.attenuationColor)),m.anisotropy>0&&(p.anisotropyVector.value.set(m.anisotropy*Math.cos(m.anisotropyRotation),m.anisotropy*Math.sin(m.anisotropyRotation)),m.anisotropyMap&&(p.anisotropyMap.value=m.anisotropyMap,e(m.anisotropyMap,p.anisotropyMapTransform))),p.specularIntensity.value=m.specularIntensity,p.specularColor.value.copy(m.specularColor),m.specularColorMap&&(p.specularColorMap.value=m.specularColorMap,e(m.specularColorMap,p.specularColorMapTransform)),m.specularIntensityMap&&(p.specularIntensityMap.value=m.specularIntensityMap,e(m.specularIntensityMap,p.specularIntensityMapTransform))}function g(p,m){m.matcap&&(p.matcap.value=m.matcap)}function x(p,m){let v=t.get(m).light;p.referencePosition.value.setFromMatrixPosition(v.matrixWorld),p.nearDistance.value=v.shadow.camera.near,p.farDistance.value=v.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function K_(i,t,e,n){let s={},r={},o=[],a=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function c(v,_){let b=_.program;n.uniformBlockBinding(v,b)}function l(v,_){let b=s[v.id];b===void 0&&(g(v),b=u(v),s[v.id]=b,v.addEventListener("dispose",p));let R=_.program;n.updateUBOMapping(v,R);let C=t.render.frame;r[v.id]!==C&&(f(v),r[v.id]=C)}function u(v){let _=h();v.__bindingPointIndex=_;let b=i.createBuffer(),R=v.__size,C=v.usage;return i.bindBuffer(i.UNIFORM_BUFFER,b),i.bufferData(i.UNIFORM_BUFFER,R,C),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,_,b),b}function h(){for(let v=0;v<a;v++)if(o.indexOf(v)===-1)return o.push(v),v;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function f(v){let _=s[v.id],b=v.uniforms,R=v.__cache;i.bindBuffer(i.UNIFORM_BUFFER,_);for(let C=0,T=b.length;C<T;C++){let I=Array.isArray(b[C])?b[C]:[b[C]];for(let X=0,y=I.length;X<y;X++){let S=I[X];if(d(S,C,X,R)===!0){let B=S.__offset,F=Array.isArray(S.value)?S.value:[S.value],k=0;for(let J=0;J<F.length;J++){let O=F[J],et=x(O);typeof O=="number"||typeof O=="boolean"?(S.__data[0]=O,i.bufferSubData(i.UNIFORM_BUFFER,B+k,S.__data)):O.isMatrix3?(S.__data[0]=O.elements[0],S.__data[1]=O.elements[1],S.__data[2]=O.elements[2],S.__data[3]=0,S.__data[4]=O.elements[3],S.__data[5]=O.elements[4],S.__data[6]=O.elements[5],S.__data[7]=0,S.__data[8]=O.elements[6],S.__data[9]=O.elements[7],S.__data[10]=O.elements[8],S.__data[11]=0):(O.toArray(S.__data,k),k+=et.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,B,S.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function d(v,_,b,R){let C=v.value,T=_+"_"+b;if(R[T]===void 0)return typeof C=="number"||typeof C=="boolean"?R[T]=C:R[T]=C.clone(),!0;{let I=R[T];if(typeof C=="number"||typeof C=="boolean"){if(I!==C)return R[T]=C,!0}else if(I.equals(C)===!1)return I.copy(C),!0}return!1}function g(v){let _=v.uniforms,b=0,R=16;for(let T=0,I=_.length;T<I;T++){let X=Array.isArray(_[T])?_[T]:[_[T]];for(let y=0,S=X.length;y<S;y++){let B=X[y],F=Array.isArray(B.value)?B.value:[B.value];for(let k=0,J=F.length;k<J;k++){let O=F[k],et=x(O),G=b%R,ut=G%et.boundary,pt=G+ut;b+=ut,pt!==0&&R-pt<et.storage&&(b+=R-pt),B.__data=new Float32Array(et.storage/Float32Array.BYTES_PER_ELEMENT),B.__offset=b,b+=et.storage}}}let C=b%R;return C>0&&(b+=R-C),v.__size=b,v.__cache={},this}function x(v){let _={boundary:0,storage:0};return typeof v=="number"||typeof v=="boolean"?(_.boundary=4,_.storage=4):v.isVector2?(_.boundary=8,_.storage=8):v.isVector3||v.isColor?(_.boundary=16,_.storage=12):v.isVector4?(_.boundary=16,_.storage=16):v.isMatrix3?(_.boundary=48,_.storage=48):v.isMatrix4?(_.boundary=64,_.storage=64):v.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",v),_}function p(v){let _=v.target;_.removeEventListener("dispose",p);let b=o.indexOf(_.__bindingPointIndex);o.splice(b,1),i.deleteBuffer(s[_.id]),delete s[_.id],delete r[_.id]}function m(){for(let v in s)i.deleteBuffer(s[v]);o=[],s={},r={}}return{bind:c,update:l,dispose:m}}var Pa=class{constructor(t={}){let{canvas:e=Q0(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:u="default",failIfMajorPerformanceCaveat:h=!1}=t;this.isWebGLRenderer=!0;let f;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");f=n.getContextAttributes().alpha}else f=o;let d=new Uint32Array(4),g=new Int32Array(4),x=null,p=null,m=[],v=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=Ri,this.toneMapping=ds,this.toneMappingExposure=1;let _=this,b=!1,R=0,C=0,T=null,I=-1,X=null,y=new en,S=new en,B=null,F=new qt(0),k=0,J=e.width,O=e.height,et=1,G=null,ut=null,pt=new en(0,0,J,O),mt=new en(0,0,J,O),he=!1,jt=new po,W=!1,nt=!1,Pt=new ve,vt=new ve,ee=new L,Qt=new en,ce={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},ye=!1;function j(){return T===null?et:1}let A=n;function gt(w,D){return e.getContext(w,D)}try{let w={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:u,failIfMajorPerformanceCaveat:h};if("setAttribute"in e&&e.setAttribute("data-engine","three.js r169"),e.addEventListener("webglcontextlost",tt,!1),e.addEventListener("webglcontextrestored",Mt,!1),e.addEventListener("webglcontextcreationerror",Tt,!1),A===null){let D="webgl2";if(A=gt(D,w),A===null)throw gt(D)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(w){throw console.error("THREE.WebGLRenderer: "+w.message),w}let ft,it,xt,Gt,wt,E,M,z,K,Q,$,Ot,_t,At,we,rt,Ct,se,re,It,Ee,ue,He,U;function Et(){ft=new f1(A),ft.init(),ue=new W_(A,ft),it=new o1(A,ft,t,ue),xt=new V_(A),it.reverseDepthBuffer&&xt.buffers.depth.setReversed(!0),Gt=new m1(A),wt=new C_,E=new G_(A,ft,xt,wt,it,ue,Gt),M=new c1(_),z=new u1(_),K=new Mm(A),He=new s1(A,K),Q=new d1(A,K,Gt,He),$=new x1(A,Q,K,Gt),re=new g1(A,it,E),rt=new a1(wt),Ot=new A_(_,M,z,ft,it,He,rt),_t=new J_(_,wt),At=new P_,we=new F_(ft),se=new i1(_,M,z,xt,$,f,c),Ct=new B_(_,$,it),U=new K_(A,Gt,it,xt),It=new r1(A,ft,Gt),Ee=new p1(A,ft,Gt),Gt.programs=Ot.programs,_.capabilities=it,_.extensions=ft,_.properties=wt,_.renderLists=At,_.shadowMap=Ct,_.state=xt,_.info=Gt}Et();let q=new xh(_,A);this.xr=q,this.getContext=function(){return A},this.getContextAttributes=function(){return A.getContextAttributes()},this.forceContextLoss=function(){let w=ft.get("WEBGL_lose_context");w&&w.loseContext()},this.forceContextRestore=function(){let w=ft.get("WEBGL_lose_context");w&&w.restoreContext()},this.getPixelRatio=function(){return et},this.setPixelRatio=function(w){w!==void 0&&(et=w,this.setSize(J,O,!1))},this.getSize=function(w){return w.set(J,O)},this.setSize=function(w,D,V=!0){if(q.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}J=w,O=D,e.width=Math.floor(w*et),e.height=Math.floor(D*et),V===!0&&(e.style.width=w+"px",e.style.height=D+"px"),this.setViewport(0,0,w,D)},this.getDrawingBufferSize=function(w){return w.set(J*et,O*et).floor()},this.setDrawingBufferSize=function(w,D,V){J=w,O=D,et=V,e.width=Math.floor(w*V),e.height=Math.floor(D*V),this.setViewport(0,0,w,D)},this.getCurrentViewport=function(w){return w.copy(y)},this.getViewport=function(w){return w.copy(pt)},this.setViewport=function(w,D,V,H){w.isVector4?pt.set(w.x,w.y,w.z,w.w):pt.set(w,D,V,H),xt.viewport(y.copy(pt).multiplyScalar(et).round())},this.getScissor=function(w){return w.copy(mt)},this.setScissor=function(w,D,V,H){w.isVector4?mt.set(w.x,w.y,w.z,w.w):mt.set(w,D,V,H),xt.scissor(S.copy(mt).multiplyScalar(et).round())},this.getScissorTest=function(){return he},this.setScissorTest=function(w){xt.setScissorTest(he=w)},this.setOpaqueSort=function(w){G=w},this.setTransparentSort=function(w){ut=w},this.getClearColor=function(w){return w.copy(se.getClearColor())},this.setClearColor=function(){se.setClearColor.apply(se,arguments)},this.getClearAlpha=function(){return se.getClearAlpha()},this.setClearAlpha=function(){se.setClearAlpha.apply(se,arguments)},this.clear=function(w=!0,D=!0,V=!0){let H=0;if(w){let N=!1;if(T!==null){let ht=T.texture.format;N=ht===Yh||ht===qh||ht===Xh}if(N){let ht=T.texture.type,St=ht===$i||ht===Xs||ht===uo||ht===Lr||ht===Hh||ht===Gh,Dt=se.getClearColor(),zt=se.getClearAlpha(),ne=Dt.r,ie=Dt.g,kt=Dt.b;St?(d[0]=ne,d[1]=ie,d[2]=kt,d[3]=zt,A.clearBufferuiv(A.COLOR,0,d)):(g[0]=ne,g[1]=ie,g[2]=kt,g[3]=zt,A.clearBufferiv(A.COLOR,0,g))}else H|=A.COLOR_BUFFER_BIT}D&&(H|=A.DEPTH_BUFFER_BIT,A.clearDepth(this.capabilities.reverseDepthBuffer?0:1)),V&&(H|=A.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),A.clear(H)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",tt,!1),e.removeEventListener("webglcontextrestored",Mt,!1),e.removeEventListener("webglcontextcreationerror",Tt,!1),At.dispose(),we.dispose(),wt.dispose(),M.dispose(),z.dispose(),$.dispose(),He.dispose(),U.dispose(),Ot.dispose(),q.dispose(),q.removeEventListener("sessionstart",qu),q.removeEventListener("sessionend",Yu),Ls.stop()};function tt(w){w.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),b=!0}function Mt(){console.log("THREE.WebGLRenderer: Context Restored."),b=!1;let w=Gt.autoReset,D=Ct.enabled,V=Ct.autoUpdate,H=Ct.needsUpdate,N=Ct.type;Et(),Gt.autoReset=w,Ct.enabled=D,Ct.autoUpdate=V,Ct.needsUpdate=H,Ct.type=N}function Tt(w){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",w.statusMessage)}function Ae(w){let D=w.target;D.removeEventListener("dispose",Ae),sn(D)}function sn(w){On(w),wt.remove(w)}function On(w){let D=wt.get(w).programs;D!==void 0&&(D.forEach(function(V){Ot.releaseProgram(V)}),w.isShaderMaterial&&Ot.releaseShaderCache(w))}this.renderBufferDirect=function(w,D,V,H,N,ht){D===null&&(D=ce);let St=N.isMesh&&N.matrixWorld.determinant()<0,Dt=l0(w,D,V,H,N);xt.setMaterial(H,St);let zt=V.index,ne=1;if(H.wireframe===!0){if(zt=Q.getWireframeAttribute(V),zt===void 0)return;ne=2}let ie=V.drawRange,kt=V.attributes.position,Fe=ie.start*ne,Xe=(ie.start+ie.count)*ne;ht!==null&&(Fe=Math.max(Fe,ht.start*ne),Xe=Math.min(Xe,(ht.start+ht.count)*ne)),zt!==null?(Fe=Math.max(Fe,0),Xe=Math.min(Xe,zt.count)):kt!=null&&(Fe=Math.max(Fe,0),Xe=Math.min(Xe,kt.count));let tn=Xe-Fe;if(tn<0||tn===1/0)return;He.setup(N,H,Dt,V,zt);let Xn,Le=It;if(zt!==null&&(Xn=K.get(zt),Le=Ee,Le.setIndex(Xn)),N.isMesh)H.wireframe===!0?(xt.setLineWidth(H.wireframeLinewidth*j()),Le.setMode(A.LINES)):Le.setMode(A.TRIANGLES);else if(N.isLine){let Wt=H.linewidth;Wt===void 0&&(Wt=1),xt.setLineWidth(Wt*j()),N.isLineSegments?Le.setMode(A.LINES):N.isLineLoop?Le.setMode(A.LINE_LOOP):Le.setMode(A.LINE_STRIP)}else N.isPoints?Le.setMode(A.POINTS):N.isSprite&&Le.setMode(A.TRIANGLES);if(N.isBatchedMesh)if(N._multiDrawInstances!==null)Le.renderMultiDrawInstances(N._multiDrawStarts,N._multiDrawCounts,N._multiDrawCount,N._multiDrawInstances);else if(ft.get("WEBGL_multi_draw"))Le.renderMultiDraw(N._multiDrawStarts,N._multiDrawCounts,N._multiDrawCount);else{let Wt=N._multiDrawStarts,xn=N._multiDrawCounts,Ue=N._multiDrawCount,fi=zt?K.get(zt).bytesPerElement:1,ar=wt.get(H).currentProgram.getUniforms();for(let qn=0;qn<Ue;qn++)ar.setValue(A,"_gl_DrawID",qn),Le.render(Wt[qn]/fi,xn[qn])}else if(N.isInstancedMesh)Le.renderInstances(Fe,tn,N.count);else if(V.isInstancedBufferGeometry){let Wt=V._maxInstanceCount!==void 0?V._maxInstanceCount:1/0,xn=Math.min(V.instanceCount,Wt);Le.renderInstances(Fe,tn,xn)}else Le.render(Fe,tn)};function Pe(w,D,V){w.transparent===!0&&w.side===Ji&&w.forceSinglePass===!1?(w.side=En,w.needsUpdate=!0,Fo(w,D,V),w.side=ms,w.needsUpdate=!0,Fo(w,D,V),w.side=Ji):Fo(w,D,V)}this.compile=function(w,D,V=null){V===null&&(V=w),p=we.get(V),p.init(D),v.push(p),V.traverseVisible(function(N){N.isLight&&N.layers.test(D.layers)&&(p.pushLight(N),N.castShadow&&p.pushShadow(N))}),w!==V&&w.traverseVisible(function(N){N.isLight&&N.layers.test(D.layers)&&(p.pushLight(N),N.castShadow&&p.pushShadow(N))}),p.setupLights();let H=new Set;return w.traverse(function(N){if(!(N.isMesh||N.isPoints||N.isLine||N.isSprite))return;let ht=N.material;if(ht)if(Array.isArray(ht))for(let St=0;St<ht.length;St++){let Dt=ht[St];Pe(Dt,V,N),H.add(Dt)}else Pe(ht,V,N),H.add(ht)}),v.pop(),p=null,H},this.compileAsync=function(w,D,V=null){let H=this.compile(w,D,V);return new Promise(N=>{function ht(){if(H.forEach(function(St){wt.get(St).currentProgram.isReady()&&H.delete(St)}),H.size===0){N(w);return}setTimeout(ht,10)}ft.get("KHR_parallel_shader_compile")!==null?ht():setTimeout(ht,10)})};let zn=null;function Hi(w){zn&&zn(w)}function qu(){Ls.stop()}function Yu(){Ls.start()}let Ls=new Sd;Ls.setAnimationLoop(Hi),typeof self<"u"&&Ls.setContext(self),this.setAnimationLoop=function(w){zn=w,q.setAnimationLoop(w),w===null?Ls.stop():Ls.start()},q.addEventListener("sessionstart",qu),q.addEventListener("sessionend",Yu),this.render=function(w,D){if(D!==void 0&&D.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(b===!0)return;if(w.matrixWorldAutoUpdate===!0&&w.updateMatrixWorld(),D.parent===null&&D.matrixWorldAutoUpdate===!0&&D.updateMatrixWorld(),q.enabled===!0&&q.isPresenting===!0&&(q.cameraAutoUpdate===!0&&q.updateCamera(D),D=q.getCamera()),w.isScene===!0&&w.onBeforeRender(_,w,D,T),p=we.get(w,v.length),p.init(D),v.push(p),vt.multiplyMatrices(D.projectionMatrix,D.matrixWorldInverse),jt.setFromProjectionMatrix(vt),nt=this.localClippingEnabled,W=rt.init(this.clippingPlanes,nt),x=At.get(w,m.length),x.init(),m.push(x),q.enabled===!0&&q.isPresenting===!0){let ht=_.xr.getDepthSensingMesh();ht!==null&&Pc(ht,D,-1/0,_.sortObjects)}Pc(w,D,0,_.sortObjects),x.finish(),_.sortObjects===!0&&x.sort(G,ut),ye=q.enabled===!1||q.isPresenting===!1||q.hasDepthSensing()===!1,ye&&se.addToRenderList(x,w),this.info.render.frame++,W===!0&&rt.beginShadows();let V=p.state.shadowsArray;Ct.render(V,w,D),W===!0&&rt.endShadows(),this.info.autoReset===!0&&this.info.reset();let H=x.opaque,N=x.transmissive;if(p.setupLights(),D.isArrayCamera){let ht=D.cameras;if(N.length>0)for(let St=0,Dt=ht.length;St<Dt;St++){let zt=ht[St];Ju(H,N,w,zt)}ye&&se.render(w);for(let St=0,Dt=ht.length;St<Dt;St++){let zt=ht[St];Zu(x,w,zt,zt.viewport)}}else N.length>0&&Ju(H,N,w,D),ye&&se.render(w),Zu(x,w,D);T!==null&&(E.updateMultisampleRenderTarget(T),E.updateRenderTargetMipmap(T)),w.isScene===!0&&w.onAfterRender(_,w,D),He.resetDefaultState(),I=-1,X=null,v.pop(),v.length>0?(p=v[v.length-1],W===!0&&rt.setGlobalState(_.clippingPlanes,p.state.camera)):p=null,m.pop(),m.length>0?x=m[m.length-1]:x=null};function Pc(w,D,V,H){if(w.visible===!1)return;if(w.layers.test(D.layers)){if(w.isGroup)V=w.renderOrder;else if(w.isLOD)w.autoUpdate===!0&&w.update(D);else if(w.isLight)p.pushLight(w),w.castShadow&&p.pushShadow(w);else if(w.isSprite){if(!w.frustumCulled||jt.intersectsSprite(w)){H&&Qt.setFromMatrixPosition(w.matrixWorld).applyMatrix4(vt);let St=$.update(w),Dt=w.material;Dt.visible&&x.push(w,St,Dt,V,Qt.z,null)}}else if((w.isMesh||w.isLine||w.isPoints)&&(!w.frustumCulled||jt.intersectsObject(w))){let St=$.update(w),Dt=w.material;if(H&&(w.boundingSphere!==void 0?(w.boundingSphere===null&&w.computeBoundingSphere(),Qt.copy(w.boundingSphere.center)):(St.boundingSphere===null&&St.computeBoundingSphere(),Qt.copy(St.boundingSphere.center)),Qt.applyMatrix4(w.matrixWorld).applyMatrix4(vt)),Array.isArray(Dt)){let zt=St.groups;for(let ne=0,ie=zt.length;ne<ie;ne++){let kt=zt[ne],Fe=Dt[kt.materialIndex];Fe&&Fe.visible&&x.push(w,St,Fe,V,Qt.z,kt)}}else Dt.visible&&x.push(w,St,Dt,V,Qt.z,null)}}let ht=w.children;for(let St=0,Dt=ht.length;St<Dt;St++)Pc(ht[St],D,V,H)}function Zu(w,D,V,H){let N=w.opaque,ht=w.transmissive,St=w.transparent;p.setupLightsView(V),W===!0&&rt.setGlobalState(_.clippingPlanes,V),H&&xt.viewport(y.copy(H)),N.length>0&&No(N,D,V),ht.length>0&&No(ht,D,V),St.length>0&&No(St,D,V),xt.buffers.depth.setTest(!0),xt.buffers.depth.setMask(!0),xt.buffers.color.setMask(!0),xt.setPolygonOffset(!1)}function Ju(w,D,V,H){if((V.isScene===!0?V.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[H.id]===void 0&&(p.state.transmissionRenderTarget[H.id]=new ji(1,1,{generateMipmaps:!0,type:ft.has("EXT_color_buffer_half_float")||ft.has("EXT_color_buffer_float")?yo:$i,minFilter:Ws,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:De.workingColorSpace}));let ht=p.state.transmissionRenderTarget[H.id],St=H.viewport||y;ht.setSize(St.z,St.w);let Dt=_.getRenderTarget();_.setRenderTarget(ht),_.getClearColor(F),k=_.getClearAlpha(),k<1&&_.setClearColor(16777215,.5),_.clear(),ye&&se.render(V);let zt=_.toneMapping;_.toneMapping=ds;let ne=H.viewport;if(H.viewport!==void 0&&(H.viewport=void 0),p.setupLightsView(H),W===!0&&rt.setGlobalState(_.clippingPlanes,H),No(w,V,H),E.updateMultisampleRenderTarget(ht),E.updateRenderTargetMipmap(ht),ft.has("WEBGL_multisampled_render_to_texture")===!1){let ie=!1;for(let kt=0,Fe=D.length;kt<Fe;kt++){let Xe=D[kt],tn=Xe.object,Xn=Xe.geometry,Le=Xe.material,Wt=Xe.group;if(Le.side===Ji&&tn.layers.test(H.layers)){let xn=Le.side;Le.side=En,Le.needsUpdate=!0,Ku(tn,V,H,Xn,Le,Wt),Le.side=xn,Le.needsUpdate=!0,ie=!0}}ie===!0&&(E.updateMultisampleRenderTarget(ht),E.updateRenderTargetMipmap(ht))}_.setRenderTarget(Dt),_.setClearColor(F,k),ne!==void 0&&(H.viewport=ne),_.toneMapping=zt}function No(w,D,V){let H=D.isScene===!0?D.overrideMaterial:null;for(let N=0,ht=w.length;N<ht;N++){let St=w[N],Dt=St.object,zt=St.geometry,ne=H===null?St.material:H,ie=St.group;Dt.layers.test(V.layers)&&Ku(Dt,D,V,zt,ne,ie)}}function Ku(w,D,V,H,N,ht){w.onBeforeRender(_,D,V,H,N,ht),w.modelViewMatrix.multiplyMatrices(V.matrixWorldInverse,w.matrixWorld),w.normalMatrix.getNormalMatrix(w.modelViewMatrix),N.onBeforeRender(_,D,V,H,w,ht),N.transparent===!0&&N.side===Ji&&N.forceSinglePass===!1?(N.side=En,N.needsUpdate=!0,_.renderBufferDirect(V,D,H,N,w,ht),N.side=ms,N.needsUpdate=!0,_.renderBufferDirect(V,D,H,N,w,ht),N.side=Ji):_.renderBufferDirect(V,D,H,N,w,ht),w.onAfterRender(_,D,V,H,N,ht)}function Fo(w,D,V){D.isScene!==!0&&(D=ce);let H=wt.get(w),N=p.state.lights,ht=p.state.shadowsArray,St=N.state.version,Dt=Ot.getParameters(w,N.state,ht,D,V),zt=Ot.getProgramCacheKey(Dt),ne=H.programs;H.environment=w.isMeshStandardMaterial?D.environment:null,H.fog=D.fog,H.envMap=(w.isMeshStandardMaterial?z:M).get(w.envMap||H.environment),H.envMapRotation=H.environment!==null&&w.envMap===null?D.environmentRotation:w.envMapRotation,ne===void 0&&(w.addEventListener("dispose",Ae),ne=new Map,H.programs=ne);let ie=ne.get(zt);if(ie!==void 0){if(H.currentProgram===ie&&H.lightsStateVersion===St)return ju(w,Dt),ie}else Dt.uniforms=Ot.getUniforms(w),w.onBeforeCompile(Dt,_),ie=Ot.acquireProgram(Dt,zt),ne.set(zt,ie),H.uniforms=Dt.uniforms;let kt=H.uniforms;return(!w.isShaderMaterial&&!w.isRawShaderMaterial||w.clipping===!0)&&(kt.clippingPlanes=rt.uniform),ju(w,Dt),H.needsLights=u0(w),H.lightsStateVersion=St,H.needsLights&&(kt.ambientLightColor.value=N.state.ambient,kt.lightProbe.value=N.state.probe,kt.directionalLights.value=N.state.directional,kt.directionalLightShadows.value=N.state.directionalShadow,kt.spotLights.value=N.state.spot,kt.spotLightShadows.value=N.state.spotShadow,kt.rectAreaLights.value=N.state.rectArea,kt.ltc_1.value=N.state.rectAreaLTC1,kt.ltc_2.value=N.state.rectAreaLTC2,kt.pointLights.value=N.state.point,kt.pointLightShadows.value=N.state.pointShadow,kt.hemisphereLights.value=N.state.hemi,kt.directionalShadowMap.value=N.state.directionalShadowMap,kt.directionalShadowMatrix.value=N.state.directionalShadowMatrix,kt.spotShadowMap.value=N.state.spotShadowMap,kt.spotLightMatrix.value=N.state.spotLightMatrix,kt.spotLightMap.value=N.state.spotLightMap,kt.pointShadowMap.value=N.state.pointShadowMap,kt.pointShadowMatrix.value=N.state.pointShadowMatrix),H.currentProgram=ie,H.uniformsList=null,ie}function $u(w){if(w.uniformsList===null){let D=w.currentProgram.getUniforms();w.uniformsList=Cr.seqWithValue(D.seq,w.uniforms)}return w.uniformsList}function ju(w,D){let V=wt.get(w);V.outputColorSpace=D.outputColorSpace,V.batching=D.batching,V.batchingColor=D.batchingColor,V.instancing=D.instancing,V.instancingColor=D.instancingColor,V.instancingMorph=D.instancingMorph,V.skinning=D.skinning,V.morphTargets=D.morphTargets,V.morphNormals=D.morphNormals,V.morphColors=D.morphColors,V.morphTargetsCount=D.morphTargetsCount,V.numClippingPlanes=D.numClippingPlanes,V.numIntersection=D.numClipIntersection,V.vertexAlphas=D.vertexAlphas,V.vertexTangents=D.vertexTangents,V.toneMapping=D.toneMapping}function l0(w,D,V,H,N){D.isScene!==!0&&(D=ce),E.resetTextureUnits();let ht=D.fog,St=H.isMeshStandardMaterial?D.environment:null,Dt=T===null?_.outputColorSpace:T.isXRRenderTarget===!0?T.texture.colorSpace:bs,zt=(H.isMeshStandardMaterial?z:M).get(H.envMap||St),ne=H.vertexColors===!0&&!!V.attributes.color&&V.attributes.color.itemSize===4,ie=!!V.attributes.tangent&&(!!H.normalMap||H.anisotropy>0),kt=!!V.morphAttributes.position,Fe=!!V.morphAttributes.normal,Xe=!!V.morphAttributes.color,tn=ds;H.toneMapped&&(T===null||T.isXRRenderTarget===!0)&&(tn=_.toneMapping);let Xn=V.morphAttributes.position||V.morphAttributes.normal||V.morphAttributes.color,Le=Xn!==void 0?Xn.length:0,Wt=wt.get(H),xn=p.state.lights;if(W===!0&&(nt===!0||w!==X)){let si=w===X&&H.id===I;rt.setState(H,w,si)}let Ue=!1;H.version===Wt.__version?(Wt.needsLights&&Wt.lightsStateVersion!==xn.state.version||Wt.outputColorSpace!==Dt||N.isBatchedMesh&&Wt.batching===!1||!N.isBatchedMesh&&Wt.batching===!0||N.isBatchedMesh&&Wt.batchingColor===!0&&N.colorTexture===null||N.isBatchedMesh&&Wt.batchingColor===!1&&N.colorTexture!==null||N.isInstancedMesh&&Wt.instancing===!1||!N.isInstancedMesh&&Wt.instancing===!0||N.isSkinnedMesh&&Wt.skinning===!1||!N.isSkinnedMesh&&Wt.skinning===!0||N.isInstancedMesh&&Wt.instancingColor===!0&&N.instanceColor===null||N.isInstancedMesh&&Wt.instancingColor===!1&&N.instanceColor!==null||N.isInstancedMesh&&Wt.instancingMorph===!0&&N.morphTexture===null||N.isInstancedMesh&&Wt.instancingMorph===!1&&N.morphTexture!==null||Wt.envMap!==zt||H.fog===!0&&Wt.fog!==ht||Wt.numClippingPlanes!==void 0&&(Wt.numClippingPlanes!==rt.numPlanes||Wt.numIntersection!==rt.numIntersection)||Wt.vertexAlphas!==ne||Wt.vertexTangents!==ie||Wt.morphTargets!==kt||Wt.morphNormals!==Fe||Wt.morphColors!==Xe||Wt.toneMapping!==tn||Wt.morphTargetsCount!==Le)&&(Ue=!0):(Ue=!0,Wt.__version=H.version);let fi=Wt.currentProgram;Ue===!0&&(fi=Fo(H,D,N));let ar=!1,qn=!1,Ic=!1,nn=fi.getUniforms(),ss=Wt.uniforms;if(xt.useProgram(fi.program)&&(ar=!0,qn=!0,Ic=!0),H.id!==I&&(I=H.id,qn=!0),ar||X!==w){it.reverseDepthBuffer?(Pt.copy(w.projectionMatrix),em(Pt),nm(Pt),nn.setValue(A,"projectionMatrix",Pt)):nn.setValue(A,"projectionMatrix",w.projectionMatrix),nn.setValue(A,"viewMatrix",w.matrixWorldInverse);let si=nn.map.cameraPosition;si!==void 0&&si.setValue(A,ee.setFromMatrixPosition(w.matrixWorld)),it.logarithmicDepthBuffer&&nn.setValue(A,"logDepthBufFC",2/(Math.log(w.far+1)/Math.LN2)),(H.isMeshPhongMaterial||H.isMeshToonMaterial||H.isMeshLambertMaterial||H.isMeshBasicMaterial||H.isMeshStandardMaterial||H.isShaderMaterial)&&nn.setValue(A,"isOrthographic",w.isOrthographicCamera===!0),X!==w&&(X=w,qn=!0,Ic=!0)}if(N.isSkinnedMesh){nn.setOptional(A,N,"bindMatrix"),nn.setOptional(A,N,"bindMatrixInverse");let si=N.skeleton;si&&(si.boneTexture===null&&si.computeBoneTexture(),nn.setValue(A,"boneTexture",si.boneTexture,E))}N.isBatchedMesh&&(nn.setOptional(A,N,"batchingTexture"),nn.setValue(A,"batchingTexture",N._matricesTexture,E),nn.setOptional(A,N,"batchingIdTexture"),nn.setValue(A,"batchingIdTexture",N._indirectTexture,E),nn.setOptional(A,N,"batchingColorTexture"),N._colorsTexture!==null&&nn.setValue(A,"batchingColorTexture",N._colorsTexture,E));let Lc=V.morphAttributes;if((Lc.position!==void 0||Lc.normal!==void 0||Lc.color!==void 0)&&re.update(N,V,fi),(qn||Wt.receiveShadow!==N.receiveShadow)&&(Wt.receiveShadow=N.receiveShadow,nn.setValue(A,"receiveShadow",N.receiveShadow)),H.isMeshGouraudMaterial&&H.envMap!==null&&(ss.envMap.value=zt,ss.flipEnvMap.value=zt.isCubeTexture&&zt.isRenderTargetTexture===!1?-1:1),H.isMeshStandardMaterial&&H.envMap===null&&D.environment!==null&&(ss.envMapIntensity.value=D.environmentIntensity),qn&&(nn.setValue(A,"toneMappingExposure",_.toneMappingExposure),Wt.needsLights&&h0(ss,Ic),ht&&H.fog===!0&&_t.refreshFogUniforms(ss,ht),_t.refreshMaterialUniforms(ss,H,et,O,p.state.transmissionRenderTarget[w.id]),Cr.upload(A,$u(Wt),ss,E)),H.isShaderMaterial&&H.uniformsNeedUpdate===!0&&(Cr.upload(A,$u(Wt),ss,E),H.uniformsNeedUpdate=!1),H.isSpriteMaterial&&nn.setValue(A,"center",N.center),nn.setValue(A,"modelViewMatrix",N.modelViewMatrix),nn.setValue(A,"normalMatrix",N.normalMatrix),nn.setValue(A,"modelMatrix",N.matrixWorld),H.isShaderMaterial||H.isRawShaderMaterial){let si=H.uniformsGroups;for(let Uc=0,f0=si.length;Uc<f0;Uc++){let Qu=si[Uc];U.update(Qu,fi),U.bind(Qu,fi)}}return fi}function h0(w,D){w.ambientLightColor.needsUpdate=D,w.lightProbe.needsUpdate=D,w.directionalLights.needsUpdate=D,w.directionalLightShadows.needsUpdate=D,w.pointLights.needsUpdate=D,w.pointLightShadows.needsUpdate=D,w.spotLights.needsUpdate=D,w.spotLightShadows.needsUpdate=D,w.rectAreaLights.needsUpdate=D,w.hemisphereLights.needsUpdate=D}function u0(w){return w.isMeshLambertMaterial||w.isMeshToonMaterial||w.isMeshPhongMaterial||w.isMeshStandardMaterial||w.isShadowMaterial||w.isShaderMaterial&&w.lights===!0}this.getActiveCubeFace=function(){return R},this.getActiveMipmapLevel=function(){return C},this.getRenderTarget=function(){return T},this.setRenderTargetTextures=function(w,D,V){wt.get(w.texture).__webglTexture=D,wt.get(w.depthTexture).__webglTexture=V;let H=wt.get(w);H.__hasExternalTextures=!0,H.__autoAllocateDepthBuffer=V===void 0,H.__autoAllocateDepthBuffer||ft.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),H.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(w,D){let V=wt.get(w);V.__webglFramebuffer=D,V.__useDefaultFramebuffer=D===void 0},this.setRenderTarget=function(w,D=0,V=0){T=w,R=D,C=V;let H=!0,N=null,ht=!1,St=!1;if(w){let zt=wt.get(w);if(zt.__useDefaultFramebuffer!==void 0)xt.bindFramebuffer(A.FRAMEBUFFER,null),H=!1;else if(zt.__webglFramebuffer===void 0)E.setupRenderTarget(w);else if(zt.__hasExternalTextures)E.rebindTextures(w,wt.get(w.texture).__webglTexture,wt.get(w.depthTexture).__webglTexture);else if(w.depthBuffer){let kt=w.depthTexture;if(zt.__boundDepthTexture!==kt){if(kt!==null&&wt.has(kt)&&(w.width!==kt.image.width||w.height!==kt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");E.setupDepthRenderbuffer(w)}}let ne=w.texture;(ne.isData3DTexture||ne.isDataArrayTexture||ne.isCompressedArrayTexture)&&(St=!0);let ie=wt.get(w).__webglFramebuffer;w.isWebGLCubeRenderTarget?(Array.isArray(ie[D])?N=ie[D][V]:N=ie[D],ht=!0):w.samples>0&&E.useMultisampledRTT(w)===!1?N=wt.get(w).__webglMultisampledFramebuffer:Array.isArray(ie)?N=ie[V]:N=ie,y.copy(w.viewport),S.copy(w.scissor),B=w.scissorTest}else y.copy(pt).multiplyScalar(et).floor(),S.copy(mt).multiplyScalar(et).floor(),B=he;if(xt.bindFramebuffer(A.FRAMEBUFFER,N)&&H&&xt.drawBuffers(w,N),xt.viewport(y),xt.scissor(S),xt.setScissorTest(B),ht){let zt=wt.get(w.texture);A.framebufferTexture2D(A.FRAMEBUFFER,A.COLOR_ATTACHMENT0,A.TEXTURE_CUBE_MAP_POSITIVE_X+D,zt.__webglTexture,V)}else if(St){let zt=wt.get(w.texture),ne=D||0;A.framebufferTextureLayer(A.FRAMEBUFFER,A.COLOR_ATTACHMENT0,zt.__webglTexture,V||0,ne)}I=-1},this.readRenderTargetPixels=function(w,D,V,H,N,ht,St){if(!(w&&w.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let Dt=wt.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&St!==void 0&&(Dt=Dt[St]),Dt){xt.bindFramebuffer(A.FRAMEBUFFER,Dt);try{let zt=w.texture,ne=zt.format,ie=zt.type;if(!it.textureFormatReadable(ne)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!it.textureTypeReadable(ie)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}D>=0&&D<=w.width-H&&V>=0&&V<=w.height-N&&A.readPixels(D,V,H,N,ue.convert(ne),ue.convert(ie),ht)}finally{let zt=T!==null?wt.get(T).__webglFramebuffer:null;xt.bindFramebuffer(A.FRAMEBUFFER,zt)}}},this.readRenderTargetPixelsAsync=async function(w,D,V,H,N,ht,St){if(!(w&&w.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let Dt=wt.get(w).__webglFramebuffer;if(w.isWebGLCubeRenderTarget&&St!==void 0&&(Dt=Dt[St]),Dt){let zt=w.texture,ne=zt.format,ie=zt.type;if(!it.textureFormatReadable(ne))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!it.textureTypeReadable(ie))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(D>=0&&D<=w.width-H&&V>=0&&V<=w.height-N){xt.bindFramebuffer(A.FRAMEBUFFER,Dt);let kt=A.createBuffer();A.bindBuffer(A.PIXEL_PACK_BUFFER,kt),A.bufferData(A.PIXEL_PACK_BUFFER,ht.byteLength,A.STREAM_READ),A.readPixels(D,V,H,N,ue.convert(ne),ue.convert(ie),0);let Fe=T!==null?wt.get(T).__webglFramebuffer:null;xt.bindFramebuffer(A.FRAMEBUFFER,Fe);let Xe=A.fenceSync(A.SYNC_GPU_COMMANDS_COMPLETE,0);return A.flush(),await tm(A,Xe,4),A.bindBuffer(A.PIXEL_PACK_BUFFER,kt),A.getBufferSubData(A.PIXEL_PACK_BUFFER,0,ht),A.deleteBuffer(kt),A.deleteSync(Xe),ht}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(w,D=null,V=0){w.isTexture!==!0&&(pa("WebGLRenderer: copyFramebufferToTexture function signature has changed."),D=arguments[0]||null,w=arguments[1]);let H=Math.pow(2,-V),N=Math.floor(w.image.width*H),ht=Math.floor(w.image.height*H),St=D!==null?D.x:0,Dt=D!==null?D.y:0;E.setTexture2D(w,0),A.copyTexSubImage2D(A.TEXTURE_2D,V,0,0,St,Dt,N,ht),xt.unbindTexture()},this.copyTextureToTexture=function(w,D,V=null,H=null,N=0){w.isTexture!==!0&&(pa("WebGLRenderer: copyTextureToTexture function signature has changed."),H=arguments[0]||null,w=arguments[1],D=arguments[2],N=arguments[3]||0,V=null);let ht,St,Dt,zt,ne,ie;V!==null?(ht=V.max.x-V.min.x,St=V.max.y-V.min.y,Dt=V.min.x,zt=V.min.y):(ht=w.image.width,St=w.image.height,Dt=0,zt=0),H!==null?(ne=H.x,ie=H.y):(ne=0,ie=0);let kt=ue.convert(D.format),Fe=ue.convert(D.type);E.setTexture2D(D,0),A.pixelStorei(A.UNPACK_FLIP_Y_WEBGL,D.flipY),A.pixelStorei(A.UNPACK_PREMULTIPLY_ALPHA_WEBGL,D.premultiplyAlpha),A.pixelStorei(A.UNPACK_ALIGNMENT,D.unpackAlignment);let Xe=A.getParameter(A.UNPACK_ROW_LENGTH),tn=A.getParameter(A.UNPACK_IMAGE_HEIGHT),Xn=A.getParameter(A.UNPACK_SKIP_PIXELS),Le=A.getParameter(A.UNPACK_SKIP_ROWS),Wt=A.getParameter(A.UNPACK_SKIP_IMAGES),xn=w.isCompressedTexture?w.mipmaps[N]:w.image;A.pixelStorei(A.UNPACK_ROW_LENGTH,xn.width),A.pixelStorei(A.UNPACK_IMAGE_HEIGHT,xn.height),A.pixelStorei(A.UNPACK_SKIP_PIXELS,Dt),A.pixelStorei(A.UNPACK_SKIP_ROWS,zt),w.isDataTexture?A.texSubImage2D(A.TEXTURE_2D,N,ne,ie,ht,St,kt,Fe,xn.data):w.isCompressedTexture?A.compressedTexSubImage2D(A.TEXTURE_2D,N,ne,ie,xn.width,xn.height,kt,xn.data):A.texSubImage2D(A.TEXTURE_2D,N,ne,ie,ht,St,kt,Fe,xn),A.pixelStorei(A.UNPACK_ROW_LENGTH,Xe),A.pixelStorei(A.UNPACK_IMAGE_HEIGHT,tn),A.pixelStorei(A.UNPACK_SKIP_PIXELS,Xn),A.pixelStorei(A.UNPACK_SKIP_ROWS,Le),A.pixelStorei(A.UNPACK_SKIP_IMAGES,Wt),N===0&&D.generateMipmaps&&A.generateMipmap(A.TEXTURE_2D),xt.unbindTexture()},this.copyTextureToTexture3D=function(w,D,V=null,H=null,N=0){w.isTexture!==!0&&(pa("WebGLRenderer: copyTextureToTexture3D function signature has changed."),V=arguments[0]||null,H=arguments[1]||null,w=arguments[2],D=arguments[3],N=arguments[4]||0);let ht,St,Dt,zt,ne,ie,kt,Fe,Xe,tn=w.isCompressedTexture?w.mipmaps[N]:w.image;V!==null?(ht=V.max.x-V.min.x,St=V.max.y-V.min.y,Dt=V.max.z-V.min.z,zt=V.min.x,ne=V.min.y,ie=V.min.z):(ht=tn.width,St=tn.height,Dt=tn.depth,zt=0,ne=0,ie=0),H!==null?(kt=H.x,Fe=H.y,Xe=H.z):(kt=0,Fe=0,Xe=0);let Xn=ue.convert(D.format),Le=ue.convert(D.type),Wt;if(D.isData3DTexture)E.setTexture3D(D,0),Wt=A.TEXTURE_3D;else if(D.isDataArrayTexture||D.isCompressedArrayTexture)E.setTexture2DArray(D,0),Wt=A.TEXTURE_2D_ARRAY;else{console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: only supports THREE.DataTexture3D and THREE.DataTexture2DArray.");return}A.pixelStorei(A.UNPACK_FLIP_Y_WEBGL,D.flipY),A.pixelStorei(A.UNPACK_PREMULTIPLY_ALPHA_WEBGL,D.premultiplyAlpha),A.pixelStorei(A.UNPACK_ALIGNMENT,D.unpackAlignment);let xn=A.getParameter(A.UNPACK_ROW_LENGTH),Ue=A.getParameter(A.UNPACK_IMAGE_HEIGHT),fi=A.getParameter(A.UNPACK_SKIP_PIXELS),ar=A.getParameter(A.UNPACK_SKIP_ROWS),qn=A.getParameter(A.UNPACK_SKIP_IMAGES);A.pixelStorei(A.UNPACK_ROW_LENGTH,tn.width),A.pixelStorei(A.UNPACK_IMAGE_HEIGHT,tn.height),A.pixelStorei(A.UNPACK_SKIP_PIXELS,zt),A.pixelStorei(A.UNPACK_SKIP_ROWS,ne),A.pixelStorei(A.UNPACK_SKIP_IMAGES,ie),w.isDataTexture||w.isData3DTexture?A.texSubImage3D(Wt,N,kt,Fe,Xe,ht,St,Dt,Xn,Le,tn.data):D.isCompressedArrayTexture?A.compressedTexSubImage3D(Wt,N,kt,Fe,Xe,ht,St,Dt,Xn,tn.data):A.texSubImage3D(Wt,N,kt,Fe,Xe,ht,St,Dt,Xn,Le,tn),A.pixelStorei(A.UNPACK_ROW_LENGTH,xn),A.pixelStorei(A.UNPACK_IMAGE_HEIGHT,Ue),A.pixelStorei(A.UNPACK_SKIP_PIXELS,fi),A.pixelStorei(A.UNPACK_SKIP_ROWS,ar),A.pixelStorei(A.UNPACK_SKIP_IMAGES,qn),N===0&&D.generateMipmaps&&A.generateMipmap(Wt),xt.unbindTexture()},this.initRenderTarget=function(w){wt.get(w).__webglFramebuffer===void 0&&E.setupRenderTarget(w)},this.initTexture=function(w){w.isCubeTexture?E.setTextureCube(w,0):w.isData3DTexture?E.setTexture3D(w,0):w.isDataArrayTexture||w.isCompressedArrayTexture?E.setTexture2DArray(w,0):E.setTexture2D(w,0),xt.unbindTexture()},this.resetState=function(){R=0,C=0,T=null,xt.reset(),He.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Ki}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=t===Jh?"display-p3":"srgb",e.unpackColorSpace=De.workingColorSpace===$a?"display-p3":"srgb"}};var Fr=class extends Dn{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new an,this.environmentIntensity=1,this.environmentRotation=new an,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}};var _h=class extends Jn{constructor(t=null,e=1,n=1,s,r,o,a,c,l=kn,u=kn,h,f){super(null,o,a,c,l,u,s,r,h,f),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Ia=class extends $e{constructor(t,e,n,s=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},Mr=new ve,$f=new ve,sa=[],jf=new Qi,$_=new ve,ro=new le,oo=new qs,Or=class extends le{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new Ia(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,$_)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new Qi),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Mr),jf.copy(t.boundingBox).applyMatrix4(Mr),this.boundingBox.union(jf)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new qs),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Mr),oo.copy(t.boundingSphere).applyMatrix4(Mr),this.boundingSphere.union(oo)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let n=e.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,o=t*r+1;for(let a=0;a<n.length;a++)n[a]=s[o+a]}raycast(t,e){let n=this.matrixWorld,s=this.count;if(ro.geometry=this.geometry,ro.material=this.material,ro.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),oo.copy(this.boundingSphere),oo.applyMatrix4(n),t.ray.intersectsSphere(oo)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Mr),$f.multiplyMatrices(n,Mr),ro.matrixWorld=$f,ro.raycast(t,sa);for(let o=0,a=sa.length;o<a;o++){let c=sa[o];c.instanceId=r,c.object=this,e.push(c)}sa.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new Ia(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}setMorphAt(t,e){let n=e.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new _h(new Float32Array(s*this.count),s,this.count,Wh,Ii));let r=this.morphTexture.source.data.data,o=0;for(let l=0;l<n.length;l++)o+=n[l];let a=this.geometry.morphTargetsRelative?1:1-o,c=s*t;r[c]=a,r.set(n,c+1)}updateMorphTargets(){}dispose(){return this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this}};var ai=class{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(t,e){let n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],n,s=this.getPoint(0),r=0;e.push(0);for(let o=1;o<=t;o++)n=this.getPoint(o/t),r+=n.distanceTo(s),e.push(r),s=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e){let n=this.getLengths(),s=0,r=n.length,o;e?o=e:o=t*n[r-1];let a=0,c=r-1,l;for(;a<=c;)if(s=Math.floor(a+(c-a)/2),l=n[s]-o,l<0)a=s+1;else if(l>0)c=s-1;else{c=s;break}if(s=c,n[s]===o)return s/(r-1);let u=n[s],f=n[s+1]-u,d=(o-u)/f;return(s+d)/(r-1)}getTangent(t,e){let s=t-1e-4,r=t+1e-4;s<0&&(s=0),r>1&&(r=1);let o=this.getPoint(s),a=this.getPoint(r),c=e||(o.isVector2?new at:new L);return c.copy(a).sub(o).normalize(),c}getTangentAt(t,e){let n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e){let n=new L,s=[],r=[],o=[],a=new L,c=new ve;for(let d=0;d<=t;d++){let g=d/t;s[d]=this.getTangentAt(g,new L)}r[0]=new L,o[0]=new L;let l=Number.MAX_VALUE,u=Math.abs(s[0].x),h=Math.abs(s[0].y),f=Math.abs(s[0].z);u<=l&&(l=u,n.set(1,0,0)),h<=l&&(l=h,n.set(0,1,0)),f<=l&&n.set(0,0,1),a.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],a),o[0].crossVectors(s[0],r[0]);for(let d=1;d<=t;d++){if(r[d]=r[d-1].clone(),o[d]=o[d-1].clone(),a.crossVectors(s[d-1],s[d]),a.length()>Number.EPSILON){a.normalize();let g=Math.acos(_n(s[d-1].dot(s[d]),-1,1));r[d].applyMatrix4(c.makeRotationAxis(a,g))}o[d].crossVectors(s[d],r[d])}if(e===!0){let d=Math.acos(_n(r[0].dot(r[t]),-1,1));d/=t,s[0].dot(a.crossVectors(r[0],r[t]))>0&&(d=-d);for(let g=1;g<=t;g++)r[g].applyMatrix4(c.makeRotationAxis(s[g],d*g)),o[g].crossVectors(s[g],r[g])}return{tangents:s,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){let t={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}},mo=class extends ai{constructor(t=0,e=0,n=1,s=1,r=0,o=Math.PI*2,a=!1,c=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=o,this.aClockwise=a,this.aRotation=c}getPoint(t,e=new at){let n=e,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,o=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(o?r=0:r=s),this.aClockwise===!0&&!o&&(r===s?r=-s:r=r-s);let a=this.aStartAngle+t*r,c=this.aX+this.xRadius*Math.cos(a),l=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){let u=Math.cos(this.aRotation),h=Math.sin(this.aRotation),f=c-this.aX,d=l-this.aY;c=f*u-d*h+this.aX,l=f*h+d*u+this.aY}return n.set(c,l)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},yh=class extends mo{constructor(t,e,n,s,r,o){super(t,e,n,n,s,r,o),this.isArcCurve=!0,this.type="ArcCurve"}};function $h(){let i=0,t=0,e=0,n=0;function s(r,o,a,c){i=r,t=a,e=-3*r+3*o-2*a-c,n=2*r-2*o+a+c}return{initCatmullRom:function(r,o,a,c,l){s(o,a,l*(a-r),l*(c-o))},initNonuniformCatmullRom:function(r,o,a,c,l,u,h){let f=(o-r)/l-(a-r)/(l+u)+(a-o)/u,d=(a-o)/u-(c-o)/(u+h)+(c-a)/h;f*=u,d*=u,s(o,a,f,d)},calc:function(r){let o=r*r,a=o*r;return i+t*r+e*o+n*a}}}var ra=new L,ul=new $h,fl=new $h,dl=new $h,_s=class extends ai{constructor(t=[],e=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=s}getPoint(t,e=new L){let n=e,s=this.points,r=s.length,o=(r-(this.closed?0:1))*t,a=Math.floor(o),c=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:c===0&&a===r-1&&(a=r-2,c=1);let l,u;this.closed||a>0?l=s[(a-1)%r]:(ra.subVectors(s[0],s[1]).add(s[0]),l=ra);let h=s[a%r],f=s[(a+1)%r];if(this.closed||a+2<r?u=s[(a+2)%r]:(ra.subVectors(s[r-1],s[r-2]).add(s[r-1]),u=ra),this.curveType==="centripetal"||this.curveType==="chordal"){let d=this.curveType==="chordal"?.5:.25,g=Math.pow(l.distanceToSquared(h),d),x=Math.pow(h.distanceToSquared(f),d),p=Math.pow(f.distanceToSquared(u),d);x<1e-4&&(x=1),g<1e-4&&(g=x),p<1e-4&&(p=x),ul.initNonuniformCatmullRom(l.x,h.x,f.x,u.x,g,x,p),fl.initNonuniformCatmullRom(l.y,h.y,f.y,u.y,g,x,p),dl.initNonuniformCatmullRom(l.z,h.z,f.z,u.z,g,x,p)}else this.curveType==="catmullrom"&&(ul.initCatmullRom(l.x,h.x,f.x,u.x,this.tension),fl.initCatmullRom(l.y,h.y,f.y,u.y,this.tension),dl.initCatmullRom(l.z,h.z,f.z,u.z,this.tension));return n.set(ul.calc(c),fl.calc(c),dl.calc(c)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(new L().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};function Qf(i,t,e,n,s){let r=(n-t)*.5,o=(s-e)*.5,a=i*i,c=i*a;return(2*e-2*n+r+o)*c+(-3*e+3*n-2*r-o)*a+r*i+e}function j_(i,t){let e=1-i;return e*e*t}function Q_(i,t){return 2*(1-i)*i*t}function ty(i,t){return i*i*t}function lo(i,t,e,n){return j_(i,t)+Q_(i,e)+ty(i,n)}function ey(i,t){let e=1-i;return e*e*e*t}function ny(i,t){let e=1-i;return 3*e*e*i*t}function iy(i,t){return 3*(1-i)*i*i*t}function sy(i,t){return i*i*i*t}function ho(i,t,e,n,s){return ey(i,t)+ny(i,e)+iy(i,n)+sy(i,s)}var La=class extends ai{constructor(t=new at,e=new at,n=new at,s=new at){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new at){let n=e,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(ho(t,s.x,r.x,o.x,a.x),ho(t,s.y,r.y,o.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},vh=class extends ai{constructor(t=new L,e=new L,n=new L,s=new L){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new L){let n=e,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(ho(t,s.x,r.x,o.x,a.x),ho(t,s.y,r.y,o.y,a.y),ho(t,s.z,r.z,o.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},Ua=class extends ai{constructor(t=new at,e=new at){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new at){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new at){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},bh=class extends ai{constructor(t=new L,e=new L){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new L){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new L){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Da=class extends ai{constructor(t=new at,e=new at,n=new at){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new at){let n=e,s=this.v0,r=this.v1,o=this.v2;return n.set(lo(t,s.x,r.x,o.x),lo(t,s.y,r.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Na=class extends ai{constructor(t=new L,e=new L,n=new L){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new L){let n=e,s=this.v0,r=this.v1,o=this.v2;return n.set(lo(t,s.x,r.x,o.x),lo(t,s.y,r.y,o.y),lo(t,s.z,r.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Fa=class extends ai{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new at){let n=e,s=this.points,r=(s.length-1)*t,o=Math.floor(r),a=r-o,c=s[o===0?o:o-1],l=s[o],u=s[o>s.length-2?s.length-1:o+1],h=s[o>s.length-3?s.length-1:o+2];return n.set(Qf(a,c.x,l.x,u.x,h.x),Qf(a,c.y,l.y,u.y,h.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let s=this.points[e];t.points.push(s.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(new at().fromArray(s))}return this}},Oa=Object.freeze({__proto__:null,ArcCurve:yh,CatmullRomCurve3:_s,CubicBezierCurve:La,CubicBezierCurve3:vh,EllipseCurve:mo,LineCurve:Ua,LineCurve3:bh,QuadraticBezierCurve:Da,QuadraticBezierCurve3:Na,SplineCurve:Fa}),Mh=class extends ai{constructor(){super(),this.type="CurvePath",this.curves=[],this.autoClose=!1}add(t){this.curves.push(t)}closePath(){let t=this.curves[0].getPoint(0),e=this.curves[this.curves.length-1].getPoint(1);if(!t.equals(e)){let n=t.isVector2===!0?"LineCurve":"LineCurve3";this.curves.push(new Oa[n](e,t))}return this}getPoint(t,e){let n=t*this.getLength(),s=this.getCurveLengths(),r=0;for(;r<s.length;){if(s[r]>=n){let o=s[r]-n,a=this.curves[r],c=a.getLength(),l=c===0?0:1-o/c;return a.getPointAt(l,e)}r++}return null}getLength(){let t=this.getCurveLengths();return t[t.length-1]}updateArcLengths(){this.needsUpdate=!0,this.cacheLengths=null,this.getCurveLengths()}getCurveLengths(){if(this.cacheLengths&&this.cacheLengths.length===this.curves.length)return this.cacheLengths;let t=[],e=0;for(let n=0,s=this.curves.length;n<s;n++)e+=this.curves[n].getLength(),t.push(e);return this.cacheLengths=t,t}getSpacedPoints(t=40){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return this.autoClose&&e.push(e[0]),e}getPoints(t=12){let e=[],n;for(let s=0,r=this.curves;s<r.length;s++){let o=r[s],a=o.isEllipseCurve?t*2:o.isLineCurve||o.isLineCurve3?1:o.isSplineCurve?t*o.points.length:t,c=o.getPoints(a);for(let l=0;l<c.length;l++){let u=c[l];n&&n.equals(u)||(e.push(u),n=u)}}return this.autoClose&&e.length>1&&!e[e.length-1].equals(e[0])&&e.push(e[0]),e}copy(t){super.copy(t),this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let s=t.curves[e];this.curves.push(s.clone())}return this.autoClose=t.autoClose,this}toJSON(){let t=super.toJSON();t.autoClose=this.autoClose,t.curves=[];for(let e=0,n=this.curves.length;e<n;e++){let s=this.curves[e];t.curves.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.autoClose=t.autoClose,this.curves=[];for(let e=0,n=t.curves.length;e<n;e++){let s=t.curves[e];this.curves.push(new Oa[s.type]().fromJSON(s))}return this}},za=class extends Mh{constructor(t){super(),this.type="Path",this.currentPoint=new at,t&&this.setFromPoints(t)}setFromPoints(t){this.moveTo(t[0].x,t[0].y);for(let e=1,n=t.length;e<n;e++)this.lineTo(t[e].x,t[e].y);return this}moveTo(t,e){return this.currentPoint.set(t,e),this}lineTo(t,e){let n=new Ua(this.currentPoint.clone(),new at(t,e));return this.curves.push(n),this.currentPoint.set(t,e),this}quadraticCurveTo(t,e,n,s){let r=new Da(this.currentPoint.clone(),new at(t,e),new at(n,s));return this.curves.push(r),this.currentPoint.set(n,s),this}bezierCurveTo(t,e,n,s,r,o){let a=new La(this.currentPoint.clone(),new at(t,e),new at(n,s),new at(r,o));return this.curves.push(a),this.currentPoint.set(r,o),this}splineThru(t){let e=[this.currentPoint.clone()].concat(t),n=new Fa(e);return this.curves.push(n),this.currentPoint.copy(t[t.length-1]),this}arc(t,e,n,s,r,o){let a=this.currentPoint.x,c=this.currentPoint.y;return this.absarc(t+a,e+c,n,s,r,o),this}absarc(t,e,n,s,r,o){return this.absellipse(t,e,n,n,s,r,o),this}ellipse(t,e,n,s,r,o,a,c){let l=this.currentPoint.x,u=this.currentPoint.y;return this.absellipse(t+l,e+u,n,s,r,o,a,c),this}absellipse(t,e,n,s,r,o,a,c){let l=new mo(t,e,n,s,r,o,a,c);if(this.curves.length>0){let h=l.getPoint(0);h.equals(this.currentPoint)||this.lineTo(h.x,h.y)}this.curves.push(l);let u=l.getPoint(1);return this.currentPoint.copy(u),this}copy(t){return super.copy(t),this.currentPoint.copy(t.currentPoint),this}toJSON(){let t=super.toJSON();return t.currentPoint=this.currentPoint.toArray(),t}fromJSON(t){return super.fromJSON(t),this.currentPoint.fromArray(t.currentPoint),this}},Ba=class i extends cn{constructor(t=[new at(0,-.5),new at(.5,0),new at(0,.5)],e=12,n=0,s=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:n,phiLength:s},e=Math.floor(e),s=_n(s,0,Math.PI*2);let r=[],o=[],a=[],c=[],l=[],u=1/e,h=new L,f=new at,d=new L,g=new L,x=new L,p=0,m=0;for(let v=0;v<=t.length-1;v++)switch(v){case 0:p=t[v+1].x-t[v].x,m=t[v+1].y-t[v].y,d.x=m*1,d.y=-p,d.z=m*0,x.copy(d),d.normalize(),c.push(d.x,d.y,d.z);break;case t.length-1:c.push(x.x,x.y,x.z);break;default:p=t[v+1].x-t[v].x,m=t[v+1].y-t[v].y,d.x=m*1,d.y=-p,d.z=m*0,g.copy(d),d.x+=x.x,d.y+=x.y,d.z+=x.z,d.normalize(),c.push(d.x,d.y,d.z),x.copy(g)}for(let v=0;v<=e;v++){let _=n+v*u*s,b=Math.sin(_),R=Math.cos(_);for(let C=0;C<=t.length-1;C++){h.x=t[C].x*b,h.y=t[C].y,h.z=t[C].x*R,o.push(h.x,h.y,h.z),f.x=v/e,f.y=C/(t.length-1),a.push(f.x,f.y);let T=c[3*C+0]*b,I=c[3*C+1],X=c[3*C+0]*R;l.push(T,I,X)}}for(let v=0;v<e;v++)for(let _=0;_<t.length-1;_++){let b=_+v*t.length,R=b,C=b+t.length,T=b+t.length+1,I=b+1;r.push(R,C,I),r.push(T,I,C)}this.setIndex(r),this.setAttribute("position",new Ce(o,3)),this.setAttribute("uv",new Ce(a,2)),this.setAttribute("normal",new Ce(l,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.points,t.segments,t.phiStart,t.phiLength)}};var ka=class i extends cn{constructor(t=1,e=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:s},e=Math.max(3,e);let r=[],o=[],a=[],c=[],l=new L,u=new at;o.push(0,0,0),a.push(0,0,1),c.push(.5,.5);for(let h=0,f=3;h<=e;h++,f+=3){let d=n+h/e*s;l.x=t*Math.cos(d),l.y=t*Math.sin(d),o.push(l.x,l.y,l.z),a.push(0,0,1),u.x=(o[f]/t+1)/2,u.y=(o[f+1]/t+1)/2,c.push(u.x,u.y)}for(let h=1;h<=e;h++)r.push(h,h+1,0);this.setIndex(r),this.setAttribute("position",new Ce(o,3)),this.setAttribute("normal",new Ce(a,3)),this.setAttribute("uv",new Ce(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.segments,t.thetaStart,t.thetaLength)}},ys=class i extends cn{constructor(t=1,e=1,n=1,s=32,r=1,o=!1,a=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:c};let l=this;s=Math.floor(s),r=Math.floor(r);let u=[],h=[],f=[],d=[],g=0,x=[],p=n/2,m=0;v(),o===!1&&(t>0&&_(!0),e>0&&_(!1)),this.setIndex(u),this.setAttribute("position",new Ce(h,3)),this.setAttribute("normal",new Ce(f,3)),this.setAttribute("uv",new Ce(d,2));function v(){let b=new L,R=new L,C=0,T=(e-t)/n;for(let I=0;I<=r;I++){let X=[],y=I/r,S=y*(e-t)+t;for(let B=0;B<=s;B++){let F=B/s,k=F*c+a,J=Math.sin(k),O=Math.cos(k);R.x=S*J,R.y=-y*n+p,R.z=S*O,h.push(R.x,R.y,R.z),b.set(J,T,O).normalize(),f.push(b.x,b.y,b.z),d.push(F,1-y),X.push(g++)}x.push(X)}for(let I=0;I<s;I++)for(let X=0;X<r;X++){let y=x[X][I],S=x[X+1][I],B=x[X+1][I+1],F=x[X][I+1];t>0&&(u.push(y,S,F),C+=3),e>0&&(u.push(S,B,F),C+=3)}l.addGroup(m,C,0),m+=C}function _(b){let R=g,C=new at,T=new L,I=0,X=b===!0?t:e,y=b===!0?1:-1;for(let B=1;B<=s;B++)h.push(0,p*y,0),f.push(0,y,0),d.push(.5,.5),g++;let S=g;for(let B=0;B<=s;B++){let k=B/s*c+a,J=Math.cos(k),O=Math.sin(k);T.x=X*O,T.y=p*y,T.z=X*J,h.push(T.x,T.y,T.z),f.push(0,y,0),C.x=J*.5+.5,C.y=O*.5*y+.5,d.push(C.x,C.y),g++}for(let B=0;B<s;B++){let F=R+B,k=S+B;b===!0?u.push(k,k+1,F):u.push(k+1,k,F),I+=3}l.addGroup(m,I,b===!0?1:2),m+=I}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}};var ci=class extends za{constructor(t){super(t),this.uuid=Br(),this.type="Shape",this.holes=[]}getPointsHoles(t){let e=[];for(let n=0,s=this.holes.length;n<s;n++)e[n]=this.holes[n].getPoints(t);return e}extractPoints(t){return{shape:this.getPoints(t),holes:this.getPointsHoles(t)}}copy(t){super.copy(t),this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let s=t.holes[e];this.holes.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.uuid=this.uuid,t.holes=[];for(let e=0,n=this.holes.length;e<n;e++){let s=this.holes[e];t.holes.push(s.toJSON())}return t}fromJSON(t){super.fromJSON(t),this.uuid=t.uuid,this.holes=[];for(let e=0,n=t.holes.length;e<n;e++){let s=t.holes[e];this.holes.push(new za().fromJSON(s))}return this}},ry={triangulate:function(i,t,e=2){let n=t&&t.length,s=n?t[0]*e:i.length,r=Cd(i,0,s,e,!0),o=[];if(!r||r.next===r.prev)return o;let a,c,l,u,h,f,d;if(n&&(r=hy(i,t,r,e)),i.length>80*e){a=l=i[0],c=u=i[1];for(let g=e;g<s;g+=e)h=i[g],f=i[g+1],h<a&&(a=h),f<c&&(c=f),h>l&&(l=h),f>u&&(u=f);d=Math.max(l-a,u-c),d=d!==0?32767/d:0}return go(r,o,e,a,c,d,0),o}};function Cd(i,t,e,n,s){let r,o;if(s===by(i,t,e,n)>0)for(r=t;r<e;r+=n)o=td(r,i[r],i[r+1],o);else for(r=e-n;r>=t;r-=n)o=td(r,i[r],i[r+1],o);return o&&Qa(o,o.next)&&(_o(o),o=o.next),o}function Ys(i,t){if(!i)return i;t||(t=i);let e=i,n;do if(n=!1,!e.steiner&&(Qa(e,e.next)||Ke(e.prev,e,e.next)===0)){if(_o(e),e=t=e.prev,e===e.next)break;n=!0}else e=e.next;while(n||e!==t);return t}function go(i,t,e,n,s,r,o){if(!i)return;!o&&r&&my(i,n,s,r);let a=i,c,l;for(;i.prev!==i.next;){if(c=i.prev,l=i.next,r?ay(i,n,s,r):oy(i)){t.push(c.i/e|0),t.push(i.i/e|0),t.push(l.i/e|0),_o(i),i=l.next,a=l.next;continue}if(i=l,i===a){o?o===1?(i=cy(Ys(i),t,e),go(i,t,e,n,s,r,2)):o===2&&ly(i,t,e,n,s,r):go(Ys(i),t,e,n,s,r,1);break}}}function oy(i){let t=i.prev,e=i,n=i.next;if(Ke(t,e,n)>=0)return!1;let s=t.x,r=e.x,o=n.x,a=t.y,c=e.y,l=n.y,u=s<r?s<o?s:o:r<o?r:o,h=a<c?a<l?a:l:c<l?c:l,f=s>r?s>o?s:o:r>o?r:o,d=a>c?a>l?a:l:c>l?c:l,g=n.next;for(;g!==t;){if(g.x>=u&&g.x<=f&&g.y>=h&&g.y<=d&&wr(s,a,r,c,o,l,g.x,g.y)&&Ke(g.prev,g,g.next)>=0)return!1;g=g.next}return!0}function ay(i,t,e,n){let s=i.prev,r=i,o=i.next;if(Ke(s,r,o)>=0)return!1;let a=s.x,c=r.x,l=o.x,u=s.y,h=r.y,f=o.y,d=a<c?a<l?a:l:c<l?c:l,g=u<h?u<f?u:f:h<f?h:f,x=a>c?a>l?a:l:c>l?c:l,p=u>h?u>f?u:f:h>f?h:f,m=Sh(d,g,t,e,n),v=Sh(x,p,t,e,n),_=i.prevZ,b=i.nextZ;for(;_&&_.z>=m&&b&&b.z<=v;){if(_.x>=d&&_.x<=x&&_.y>=g&&_.y<=p&&_!==s&&_!==o&&wr(a,u,c,h,l,f,_.x,_.y)&&Ke(_.prev,_,_.next)>=0||(_=_.prevZ,b.x>=d&&b.x<=x&&b.y>=g&&b.y<=p&&b!==s&&b!==o&&wr(a,u,c,h,l,f,b.x,b.y)&&Ke(b.prev,b,b.next)>=0))return!1;b=b.nextZ}for(;_&&_.z>=m;){if(_.x>=d&&_.x<=x&&_.y>=g&&_.y<=p&&_!==s&&_!==o&&wr(a,u,c,h,l,f,_.x,_.y)&&Ke(_.prev,_,_.next)>=0)return!1;_=_.prevZ}for(;b&&b.z<=v;){if(b.x>=d&&b.x<=x&&b.y>=g&&b.y<=p&&b!==s&&b!==o&&wr(a,u,c,h,l,f,b.x,b.y)&&Ke(b.prev,b,b.next)>=0)return!1;b=b.nextZ}return!0}function cy(i,t,e){let n=i;do{let s=n.prev,r=n.next.next;!Qa(s,r)&&Rd(s,n,n.next,r)&&xo(s,r)&&xo(r,s)&&(t.push(s.i/e|0),t.push(n.i/e|0),t.push(r.i/e|0),_o(n),_o(n.next),n=i=r),n=n.next}while(n!==i);return Ys(n)}function ly(i,t,e,n,s,r){let o=i;do{let a=o.next.next;for(;a!==o.prev;){if(o.i!==a.i&&_y(o,a)){let c=Pd(o,a);o=Ys(o,o.next),c=Ys(c,c.next),go(o,t,e,n,s,r,0),go(c,t,e,n,s,r,0);return}a=a.next}o=o.next}while(o!==i)}function hy(i,t,e,n){let s=[],r,o,a,c,l;for(r=0,o=t.length;r<o;r++)a=t[r]*n,c=r<o-1?t[r+1]*n:i.length,l=Cd(i,a,c,n,!1),l===l.next&&(l.steiner=!0),s.push(xy(l));for(s.sort(uy),r=0;r<s.length;r++)e=fy(s[r],e);return e}function uy(i,t){return i.x-t.x}function fy(i,t){let e=dy(i,t);if(!e)return t;let n=Pd(e,i);return Ys(n,n.next),Ys(e,e.next)}function dy(i,t){let e=t,n=-1/0,s,r=i.x,o=i.y;do{if(o<=e.y&&o>=e.next.y&&e.next.y!==e.y){let f=e.x+(o-e.y)*(e.next.x-e.x)/(e.next.y-e.y);if(f<=r&&f>n&&(n=f,s=e.x<e.next.x?e:e.next,f===r))return s}e=e.next}while(e!==t);if(!s)return null;let a=s,c=s.x,l=s.y,u=1/0,h;e=s;do r>=e.x&&e.x>=c&&r!==e.x&&wr(o<l?r:n,o,c,l,o<l?n:r,o,e.x,e.y)&&(h=Math.abs(o-e.y)/(r-e.x),xo(e,i)&&(h<u||h===u&&(e.x>s.x||e.x===s.x&&py(s,e)))&&(s=e,u=h)),e=e.next;while(e!==a);return s}function py(i,t){return Ke(i.prev,i,t.prev)<0&&Ke(t.next,i,i.next)<0}function my(i,t,e,n){let s=i;do s.z===0&&(s.z=Sh(s.x,s.y,t,e,n)),s.prevZ=s.prev,s.nextZ=s.next,s=s.next;while(s!==i);s.prevZ.nextZ=null,s.prevZ=null,gy(s)}function gy(i){let t,e,n,s,r,o,a,c,l=1;do{for(e=i,i=null,r=null,o=0;e;){for(o++,n=e,a=0,t=0;t<l&&(a++,n=n.nextZ,!!n);t++);for(c=l;a>0||c>0&&n;)a!==0&&(c===0||!n||e.z<=n.z)?(s=e,e=e.nextZ,a--):(s=n,n=n.nextZ,c--),r?r.nextZ=s:i=s,s.prevZ=r,r=s;e=n}r.nextZ=null,l*=2}while(o>1);return i}function Sh(i,t,e,n,s){return i=(i-e)*s|0,t=(t-n)*s|0,i=(i|i<<8)&16711935,i=(i|i<<4)&252645135,i=(i|i<<2)&858993459,i=(i|i<<1)&1431655765,t=(t|t<<8)&16711935,t=(t|t<<4)&252645135,t=(t|t<<2)&858993459,t=(t|t<<1)&1431655765,i|t<<1}function xy(i){let t=i,e=i;do(t.x<e.x||t.x===e.x&&t.y<e.y)&&(e=t),t=t.next;while(t!==i);return e}function wr(i,t,e,n,s,r,o,a){return(s-o)*(t-a)>=(i-o)*(r-a)&&(i-o)*(n-a)>=(e-o)*(t-a)&&(e-o)*(r-a)>=(s-o)*(n-a)}function _y(i,t){return i.next.i!==t.i&&i.prev.i!==t.i&&!yy(i,t)&&(xo(i,t)&&xo(t,i)&&vy(i,t)&&(Ke(i.prev,i,t.prev)||Ke(i,t.prev,t))||Qa(i,t)&&Ke(i.prev,i,i.next)>0&&Ke(t.prev,t,t.next)>0)}function Ke(i,t,e){return(t.y-i.y)*(e.x-t.x)-(t.x-i.x)*(e.y-t.y)}function Qa(i,t){return i.x===t.x&&i.y===t.y}function Rd(i,t,e,n){let s=aa(Ke(i,t,e)),r=aa(Ke(i,t,n)),o=aa(Ke(e,n,i)),a=aa(Ke(e,n,t));return!!(s!==r&&o!==a||s===0&&oa(i,e,t)||r===0&&oa(i,n,t)||o===0&&oa(e,i,n)||a===0&&oa(e,t,n))}function oa(i,t,e){return t.x<=Math.max(i.x,e.x)&&t.x>=Math.min(i.x,e.x)&&t.y<=Math.max(i.y,e.y)&&t.y>=Math.min(i.y,e.y)}function aa(i){return i>0?1:i<0?-1:0}function yy(i,t){let e=i;do{if(e.i!==i.i&&e.next.i!==i.i&&e.i!==t.i&&e.next.i!==t.i&&Rd(e,e.next,i,t))return!0;e=e.next}while(e!==i);return!1}function xo(i,t){return Ke(i.prev,i,i.next)<0?Ke(i,t,i.next)>=0&&Ke(i,i.prev,t)>=0:Ke(i,t,i.prev)<0||Ke(i,i.next,t)<0}function vy(i,t){let e=i,n=!1,s=(i.x+t.x)/2,r=(i.y+t.y)/2;do e.y>r!=e.next.y>r&&e.next.y!==e.y&&s<(e.next.x-e.x)*(r-e.y)/(e.next.y-e.y)+e.x&&(n=!n),e=e.next;while(e!==i);return n}function Pd(i,t){let e=new wh(i.i,i.x,i.y),n=new wh(t.i,t.x,t.y),s=i.next,r=t.prev;return i.next=t,t.prev=i,e.next=s,s.prev=e,n.next=e,e.prev=n,r.next=n,n.prev=r,n}function td(i,t,e,n){let s=new wh(i,t,e);return n?(s.next=n.next,s.prev=n,n.next.prev=s,n.next=s):(s.prev=s,s.next=s),s}function _o(i){i.next.prev=i.prev,i.prev.next=i.next,i.prevZ&&(i.prevZ.nextZ=i.nextZ),i.nextZ&&(i.nextZ.prevZ=i.prevZ)}function wh(i,t,e){this.i=i,this.x=t,this.y=e,this.prev=null,this.next=null,this.z=0,this.prevZ=null,this.nextZ=null,this.steiner=!1}function by(i,t,e,n){let s=0;for(let r=t,o=e-n;r<e;r+=n)s+=(i[o]-i[r])*(i[r+1]+i[o+1]),o=r;return s}var ps=class i{static area(t){let e=t.length,n=0;for(let s=e-1,r=0;r<e;s=r++)n+=t[s].x*t[r].y-t[r].x*t[s].y;return n*.5}static isClockWise(t){return i.area(t)<0}static triangulateShape(t,e){let n=[],s=[],r=[];ed(t),nd(n,t);let o=t.length;e.forEach(ed);for(let c=0;c<e.length;c++)s.push(o),o+=e[c].length,nd(n,e[c]);let a=ry.triangulate(n,s);for(let c=0;c<a.length;c+=3)r.push(a.slice(c,c+3));return r}};function ed(i){let t=i.length;t>2&&i[t-1].equals(i[0])&&i.pop()}function nd(i,t){for(let e=0;e<t.length;e++)i.push(t[e].x),i.push(t[e].y)}var Va=class i extends cn{constructor(t=new ci([new at(.5,.5),new at(-.5,.5),new at(-.5,-.5),new at(.5,-.5)]),e={}){super(),this.type="ExtrudeGeometry",this.parameters={shapes:t,options:e},t=Array.isArray(t)?t:[t];let n=this,s=[],r=[];for(let a=0,c=t.length;a<c;a++){let l=t[a];o(l)}this.setAttribute("position",new Ce(s,3)),this.setAttribute("uv",new Ce(r,2)),this.computeVertexNormals();function o(a){let c=[],l=e.curveSegments!==void 0?e.curveSegments:12,u=e.steps!==void 0?e.steps:1,h=e.depth!==void 0?e.depth:1,f=e.bevelEnabled!==void 0?e.bevelEnabled:!0,d=e.bevelThickness!==void 0?e.bevelThickness:.2,g=e.bevelSize!==void 0?e.bevelSize:d-.1,x=e.bevelOffset!==void 0?e.bevelOffset:0,p=e.bevelSegments!==void 0?e.bevelSegments:3,m=e.extrudePath,v=e.UVGenerator!==void 0?e.UVGenerator:My,_,b=!1,R,C,T,I;m&&(_=m.getSpacedPoints(u),b=!0,f=!1,R=m.computeFrenetFrames(u,!1),C=new L,T=new L,I=new L),f||(p=0,d=0,g=0,x=0);let X=a.extractPoints(l),y=X.shape,S=X.holes;if(!ps.isClockWise(y)){y=y.reverse();for(let j=0,A=S.length;j<A;j++){let gt=S[j];ps.isClockWise(gt)&&(S[j]=gt.reverse())}}let F=ps.triangulateShape(y,S),k=y;for(let j=0,A=S.length;j<A;j++){let gt=S[j];y=y.concat(gt)}function J(j,A,gt){return A||console.error("THREE.ExtrudeGeometry: vec does not exist"),j.clone().addScaledVector(A,gt)}let O=y.length,et=F.length;function G(j,A,gt){let ft,it,xt,Gt=j.x-A.x,wt=j.y-A.y,E=gt.x-j.x,M=gt.y-j.y,z=Gt*Gt+wt*wt,K=Gt*M-wt*E;if(Math.abs(K)>Number.EPSILON){let Q=Math.sqrt(z),$=Math.sqrt(E*E+M*M),Ot=A.x-wt/Q,_t=A.y+Gt/Q,At=gt.x-M/$,we=gt.y+E/$,rt=((At-Ot)*M-(we-_t)*E)/(Gt*M-wt*E);ft=Ot+Gt*rt-j.x,it=_t+wt*rt-j.y;let Ct=ft*ft+it*it;if(Ct<=2)return new at(ft,it);xt=Math.sqrt(Ct/2)}else{let Q=!1;Gt>Number.EPSILON?E>Number.EPSILON&&(Q=!0):Gt<-Number.EPSILON?E<-Number.EPSILON&&(Q=!0):Math.sign(wt)===Math.sign(M)&&(Q=!0),Q?(ft=-wt,it=Gt,xt=Math.sqrt(z)):(ft=Gt,it=wt,xt=Math.sqrt(z/2))}return new at(ft/xt,it/xt)}let ut=[];for(let j=0,A=k.length,gt=A-1,ft=j+1;j<A;j++,gt++,ft++)gt===A&&(gt=0),ft===A&&(ft=0),ut[j]=G(k[j],k[gt],k[ft]);let pt=[],mt,he=ut.concat();for(let j=0,A=S.length;j<A;j++){let gt=S[j];mt=[];for(let ft=0,it=gt.length,xt=it-1,Gt=ft+1;ft<it;ft++,xt++,Gt++)xt===it&&(xt=0),Gt===it&&(Gt=0),mt[ft]=G(gt[ft],gt[xt],gt[Gt]);pt.push(mt),he=he.concat(mt)}for(let j=0;j<p;j++){let A=j/p,gt=d*Math.cos(A*Math.PI/2),ft=g*Math.sin(A*Math.PI/2)+x;for(let it=0,xt=k.length;it<xt;it++){let Gt=J(k[it],ut[it],ft);vt(Gt.x,Gt.y,-gt)}for(let it=0,xt=S.length;it<xt;it++){let Gt=S[it];mt=pt[it];for(let wt=0,E=Gt.length;wt<E;wt++){let M=J(Gt[wt],mt[wt],ft);vt(M.x,M.y,-gt)}}}let jt=g+x;for(let j=0;j<O;j++){let A=f?J(y[j],he[j],jt):y[j];b?(T.copy(R.normals[0]).multiplyScalar(A.x),C.copy(R.binormals[0]).multiplyScalar(A.y),I.copy(_[0]).add(T).add(C),vt(I.x,I.y,I.z)):vt(A.x,A.y,0)}for(let j=1;j<=u;j++)for(let A=0;A<O;A++){let gt=f?J(y[A],he[A],jt):y[A];b?(T.copy(R.normals[j]).multiplyScalar(gt.x),C.copy(R.binormals[j]).multiplyScalar(gt.y),I.copy(_[j]).add(T).add(C),vt(I.x,I.y,I.z)):vt(gt.x,gt.y,h/u*j)}for(let j=p-1;j>=0;j--){let A=j/p,gt=d*Math.cos(A*Math.PI/2),ft=g*Math.sin(A*Math.PI/2)+x;for(let it=0,xt=k.length;it<xt;it++){let Gt=J(k[it],ut[it],ft);vt(Gt.x,Gt.y,h+gt)}for(let it=0,xt=S.length;it<xt;it++){let Gt=S[it];mt=pt[it];for(let wt=0,E=Gt.length;wt<E;wt++){let M=J(Gt[wt],mt[wt],ft);b?vt(M.x,M.y+_[u-1].y,_[u-1].x+gt):vt(M.x,M.y,h+gt)}}}W(),nt();function W(){let j=s.length/3;if(f){let A=0,gt=O*A;for(let ft=0;ft<et;ft++){let it=F[ft];ee(it[2]+gt,it[1]+gt,it[0]+gt)}A=u+p*2,gt=O*A;for(let ft=0;ft<et;ft++){let it=F[ft];ee(it[0]+gt,it[1]+gt,it[2]+gt)}}else{for(let A=0;A<et;A++){let gt=F[A];ee(gt[2],gt[1],gt[0])}for(let A=0;A<et;A++){let gt=F[A];ee(gt[0]+O*u,gt[1]+O*u,gt[2]+O*u)}}n.addGroup(j,s.length/3-j,0)}function nt(){let j=s.length/3,A=0;Pt(k,A),A+=k.length;for(let gt=0,ft=S.length;gt<ft;gt++){let it=S[gt];Pt(it,A),A+=it.length}n.addGroup(j,s.length/3-j,1)}function Pt(j,A){let gt=j.length;for(;--gt>=0;){let ft=gt,it=gt-1;it<0&&(it=j.length-1);for(let xt=0,Gt=u+p*2;xt<Gt;xt++){let wt=O*xt,E=O*(xt+1),M=A+ft+wt,z=A+it+wt,K=A+it+E,Q=A+ft+E;Qt(M,z,K,Q)}}}function vt(j,A,gt){c.push(j),c.push(A),c.push(gt)}function ee(j,A,gt){ce(j),ce(A),ce(gt);let ft=s.length/3,it=v.generateTopUV(n,s,ft-3,ft-2,ft-1);ye(it[0]),ye(it[1]),ye(it[2])}function Qt(j,A,gt,ft){ce(j),ce(A),ce(ft),ce(A),ce(gt),ce(ft);let it=s.length/3,xt=v.generateSideWallUV(n,s,it-6,it-3,it-2,it-1);ye(xt[0]),ye(xt[1]),ye(xt[3]),ye(xt[1]),ye(xt[2]),ye(xt[3])}function ce(j){s.push(c[j*3+0]),s.push(c[j*3+1]),s.push(c[j*3+2])}function ye(j){r.push(j.x),r.push(j.y)}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON(),e=this.parameters.shapes,n=this.parameters.options;return Sy(e,n,t)}static fromJSON(t,e){let n=[];for(let r=0,o=t.shapes.length;r<o;r++){let a=e[t.shapes[r]];n.push(a)}let s=t.options.extrudePath;return s!==void 0&&(t.options.extrudePath=new Oa[s.type]().fromJSON(s)),new i(n,t.options)}},My={generateTopUV:function(i,t,e,n,s){let r=t[e*3],o=t[e*3+1],a=t[n*3],c=t[n*3+1],l=t[s*3],u=t[s*3+1];return[new at(r,o),new at(a,c),new at(l,u)]},generateSideWallUV:function(i,t,e,n,s,r){let o=t[e*3],a=t[e*3+1],c=t[e*3+2],l=t[n*3],u=t[n*3+1],h=t[n*3+2],f=t[s*3],d=t[s*3+1],g=t[s*3+2],x=t[r*3],p=t[r*3+1],m=t[r*3+2];return Math.abs(a-u)<Math.abs(o-l)?[new at(o,1-c),new at(l,1-h),new at(f,1-g),new at(x,1-m)]:[new at(a,1-c),new at(u,1-h),new at(d,1-g),new at(p,1-m)]}};function Sy(i,t,e){if(e.shapes=[],Array.isArray(i))for(let n=0,s=i.length;n<s;n++){let r=i[n];e.shapes.push(r.uuid)}else e.shapes.push(i.uuid);return e.options=Object.assign({},t),t.extrudePath!==void 0&&(e.options.extrudePath=t.extrudePath.toJSON()),e}var Ha=class i extends cn{constructor(t=new ci([new at(0,.5),new at(-.5,-.5),new at(.5,-.5)]),e=12){super(),this.type="ShapeGeometry",this.parameters={shapes:t,curveSegments:e};let n=[],s=[],r=[],o=[],a=0,c=0;if(Array.isArray(t)===!1)l(t);else for(let u=0;u<t.length;u++)l(t[u]),this.addGroup(a,c,u),a+=c,c=0;this.setIndex(n),this.setAttribute("position",new Ce(s,3)),this.setAttribute("normal",new Ce(r,3)),this.setAttribute("uv",new Ce(o,2));function l(u){let h=s.length/3,f=u.extractPoints(e),d=f.shape,g=f.holes;ps.isClockWise(d)===!1&&(d=d.reverse());for(let p=0,m=g.length;p<m;p++){let v=g[p];ps.isClockWise(v)===!0&&(g[p]=v.reverse())}let x=ps.triangulateShape(d,g);for(let p=0,m=g.length;p<m;p++){let v=g[p];d=d.concat(v)}for(let p=0,m=d.length;p<m;p++){let v=d[p];s.push(v.x,v.y,0),r.push(0,0,1),o.push(v.x,v.y)}for(let p=0,m=x.length;p<m;p++){let v=x[p],_=v[0]+h,b=v[1]+h,R=v[2]+h;n.push(_,b,R),c+=3}}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON(),e=this.parameters.shapes;return wy(e,t)}static fromJSON(t,e){let n=[];for(let s=0,r=t.shapes.length;s<r;s++){let o=e[t.shapes[s]];n.push(o)}return new i(n,t.curveSegments)}};function wy(i,t){if(t.shapes=[],Array.isArray(i))for(let e=0,n=i.length;e<n;e++){let s=i[e];t.shapes.push(s.uuid)}else t.shapes.push(i.uuid);return t}var es=class i extends cn{constructor(t=1,e=32,n=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));let c=Math.min(o+a,Math.PI),l=0,u=[],h=new L,f=new L,d=[],g=[],x=[],p=[];for(let m=0;m<=n;m++){let v=[],_=m/n,b=0;m===0&&o===0?b=.5/e:m===n&&c===Math.PI&&(b=-.5/e);for(let R=0;R<=e;R++){let C=R/e;h.x=-t*Math.cos(s+C*r)*Math.sin(o+_*a),h.y=t*Math.cos(o+_*a),h.z=t*Math.sin(s+C*r)*Math.sin(o+_*a),g.push(h.x,h.y,h.z),f.copy(h).normalize(),x.push(f.x,f.y,f.z),p.push(C+b,1-_),v.push(l++)}u.push(v)}for(let m=0;m<n;m++)for(let v=0;v<e;v++){let _=u[m][v+1],b=u[m][v],R=u[m+1][v],C=u[m+1][v+1];(m!==0||o>0)&&d.push(_,b,C),(m!==n-1||c<Math.PI)&&d.push(b,R,C)}this.setIndex(d),this.setAttribute("position",new Ce(g,3)),this.setAttribute("normal",new Ce(x,3)),this.setAttribute("uv",new Ce(p,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};var vs=class i extends cn{constructor(t=1,e=.4,n=12,s=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:s,arc:r},n=Math.floor(n),s=Math.floor(s);let o=[],a=[],c=[],l=[],u=new L,h=new L,f=new L;for(let d=0;d<=n;d++)for(let g=0;g<=s;g++){let x=g/s*r,p=d/n*Math.PI*2;h.x=(t+e*Math.cos(p))*Math.cos(x),h.y=(t+e*Math.cos(p))*Math.sin(x),h.z=e*Math.sin(p),a.push(h.x,h.y,h.z),u.x=t*Math.cos(x),u.y=t*Math.sin(x),f.subVectors(h,u).normalize(),c.push(f.x,f.y,f.z),l.push(g/s),l.push(d/n)}for(let d=1;d<=n;d++)for(let g=1;g<=s;g++){let x=(s+1)*d+g-1,p=(s+1)*(d-1)+g-1,m=(s+1)*(d-1)+g,v=(s+1)*d+g;o.push(x,p,v),o.push(p,m,v)}this.setIndex(o),this.setAttribute("position",new Ce(a,3)),this.setAttribute("normal",new Ce(c,3)),this.setAttribute("uv",new Ce(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc)}};var Ga=class i extends cn{constructor(t=new Na(new L(-1,-1,0),new L(-1,1,0),new L(1,1,0)),e=64,n=1,s=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:t,tubularSegments:e,radius:n,radialSegments:s,closed:r};let o=t.computeFrenetFrames(e,r);this.tangents=o.tangents,this.normals=o.normals,this.binormals=o.binormals;let a=new L,c=new L,l=new at,u=new L,h=[],f=[],d=[],g=[];x(),this.setIndex(g),this.setAttribute("position",new Ce(h,3)),this.setAttribute("normal",new Ce(f,3)),this.setAttribute("uv",new Ce(d,2));function x(){for(let _=0;_<e;_++)p(_);p(r===!1?e:0),v(),m()}function p(_){u=t.getPointAt(_/e,u);let b=o.normals[_],R=o.binormals[_];for(let C=0;C<=s;C++){let T=C/s*Math.PI*2,I=Math.sin(T),X=-Math.cos(T);c.x=X*b.x+I*R.x,c.y=X*b.y+I*R.y,c.z=X*b.z+I*R.z,c.normalize(),f.push(c.x,c.y,c.z),a.x=u.x+n*c.x,a.y=u.y+n*c.y,a.z=u.z+n*c.z,h.push(a.x,a.y,a.z)}}function m(){for(let _=1;_<=e;_++)for(let b=1;b<=s;b++){let R=(s+1)*(_-1)+(b-1),C=(s+1)*_+(b-1),T=(s+1)*_+b,I=(s+1)*(_-1)+b;g.push(R,C,I),g.push(C,T,I)}}function v(){for(let _=0;_<=e;_++)for(let b=0;b<=s;b++)l.x=_/e,l.y=b/s,d.push(l.x,l.y)}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON();return t.path=this.parameters.path.toJSON(),t}static fromJSON(t){return new i(new Oa[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}};var Wa=class extends xs{constructor(t){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.type="MeshStandardMaterial",this.color=new qt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new qt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Zh,this.normalScale=new at(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new an,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}};var Zs=class extends xs{constructor(t){super(),this.isMeshLambertMaterial=!0,this.type="MeshLambertMaterial",this.color=new qt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new qt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Zh,this.normalScale=new at(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new an,this.combine=Bh,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}};function ca(i,t,e){return!i||!e&&i.constructor===t?i:typeof t.BYTES_PER_ELEMENT=="number"?new t(i):Array.prototype.slice.call(i)}function Ey(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}var zr=class{constructor(t,e,n,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,s=e[n],r=e[n-1];n:{t:{let o;e:{i:if(!(t<s)){for(let a=n+2;;){if(s===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(r=s,s=e[++n],t<s)break t}o=e.length;break e}if(!(t>=r)){let a=e[1];t<a&&(n=2,r=a);for(let c=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(s=r,r=e[--n-1],t>=r)break t}o=n,n=0;break e}break n}for(;n<o;){let a=n+o>>>1;t<e[a]?o=a:n=a+1}if(s=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=t*s;for(let o=0;o!==s;++o)e[o]=n[r+o];return e}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Eh=class extends zr{constructor(t,e,n,s){super(t,e,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:rf,endingEnd:rf}}intervalChanged_(t,e,n){let s=this.parameterPositions,r=t-2,o=t+1,a=s[r],c=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case of:r=t,a=2*e-n;break;case af:r=s.length-2,a=e+s[r]-s[r+1];break;default:r=t,a=n}if(c===void 0)switch(this.getSettings_().endingEnd){case of:o=t,c=2*n-e;break;case af:o=1,c=n+s[1]-s[0];break;default:o=t-1,c=e}let l=(n-e)*.5,u=this.valueSize;this._weightPrev=l/(e-a),this._weightNext=l/(c-n),this._offsetPrev=r*u,this._offsetNext=o*u}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=t*a,l=c-a,u=this._offsetPrev,h=this._offsetNext,f=this._weightPrev,d=this._weightNext,g=(n-e)/(s-e),x=g*g,p=x*g,m=-f*p+2*f*x-f*g,v=(1+f)*p+(-1.5-2*f)*x+(-.5+f)*g+1,_=(-1-d)*p+(1.5+d)*x+.5*g,b=d*p-d*x;for(let R=0;R!==a;++R)r[R]=m*o[u+R]+v*o[l+R]+_*o[c+R]+b*o[h+R];return r}},Th=class extends zr{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=t*a,l=c-a,u=(n-e)/(s-e),h=1-u;for(let f=0;f!==a;++f)r[f]=o[l+f]*h+o[c+f]*u;return r}},Ah=class extends zr{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t){return this.copySampleValue_(t-1)}},vi=class{constructor(t,e,n,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=ca(e,this.TimeBufferType),this.values=ca(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:ca(t.times,Array),values:ca(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(n.interpolation=s)}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new Ah(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new Th(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Eh(this.times,this.values,this.getValueSize(),t)}setInterpolation(t){let e;switch(t){case ma:e=this.InterpolantFactoryMethodDiscrete;break;case th:e=this.InterpolantFactoryMethodLinear;break;case Nc:e=this.InterpolantFactoryMethodSmooth;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return ma;case this.InterpolantFactoryMethodLinear:return th;case this.InterpolantFactoryMethodSmooth:return Nc}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]*=t}return this}trim(t,e){let n=this.times,s=n.length,r=0,o=s-1;for(;r!==s&&n[r]<t;)++r;for(;o!==-1&&n[o]>e;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=n.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,s=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),t=!1);let o=null;for(let a=0;a!==r;a++){let c=n[a];if(typeof c=="number"&&isNaN(c)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,a,c),t=!1;break}if(o!==null&&o>c){console.error("THREE.KeyframeTrack: Out of order keys.",this,a,c,o),t=!1;break}o=c}if(s!==void 0&&Ey(s))for(let a=0,c=s.length;a!==c;++a){let l=s[a];if(isNaN(l)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,a,l),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===Nc,r=t.length-1,o=1;for(let a=1;a<r;++a){let c=!1,l=t[a],u=t[a+1];if(l!==u&&(a!==1||l!==t[0]))if(s)c=!0;else{let h=a*n,f=h-n,d=h+n;for(let g=0;g!==n;++g){let x=e[h+g];if(x!==e[f+g]||x!==e[d+g]){c=!0;break}}}if(c){if(a!==o){t[o]=t[a];let h=a*n,f=o*n;for(let d=0;d!==n;++d)e[f+d]=e[h+d]}++o}}if(r>0){t[o]=t[r];for(let a=r*n,c=o*n,l=0;l!==n;++l)e[c+l]=e[a+l];++o}return o!==t.length?(this.times=t.slice(0,o),this.values=e.slice(0,o*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,s=new n(this.name,t,e);return s.createInterpolant=this.createInterpolant,s}};vi.prototype.TimeBufferType=Float32Array;vi.prototype.ValueBufferType=Float32Array;vi.prototype.DefaultInterpolation=th;var Js=class extends vi{constructor(t,e,n){super(t,e,n)}};Js.prototype.ValueTypeName="bool";Js.prototype.ValueBufferType=Array;Js.prototype.DefaultInterpolation=ma;Js.prototype.InterpolantFactoryMethodLinear=void 0;Js.prototype.InterpolantFactoryMethodSmooth=void 0;var Ch=class extends vi{};Ch.prototype.ValueTypeName="color";var Rh=class extends vi{};Rh.prototype.ValueTypeName="number";var Ph=class extends zr{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=(n-e)/(s-e),l=t*a;for(let u=l+a;l!==u;l+=4)pn.slerpFlat(r,0,o,l-a,o,l,c);return r}},Xa=class extends vi{InterpolantFactoryMethodLinear(t){return new Ph(this.times,this.values,this.getValueSize(),t)}};Xa.prototype.ValueTypeName="quaternion";Xa.prototype.InterpolantFactoryMethodSmooth=void 0;var Ks=class extends vi{constructor(t,e,n){super(t,e,n)}};Ks.prototype.ValueTypeName="string";Ks.prototype.ValueBufferType=Array;Ks.prototype.DefaultInterpolation=ma;Ks.prototype.InterpolantFactoryMethodLinear=void 0;Ks.prototype.InterpolantFactoryMethodSmooth=void 0;var Ih=class extends vi{};Ih.prototype.ValueTypeName="vector";var Lh=class{constructor(t,e,n){let s=this,r=!1,o=0,a=0,c,l=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this.itemStart=function(u){a++,r===!1&&s.onStart!==void 0&&s.onStart(u,o,a),r=!0},this.itemEnd=function(u){o++,s.onProgress!==void 0&&s.onProgress(u,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(u){s.onError!==void 0&&s.onError(u)},this.resolveURL=function(u){return c?c(u):u},this.setURLModifier=function(u){return c=u,this},this.addHandler=function(u,h){return l.push(u,h),this},this.removeHandler=function(u){let h=l.indexOf(u);return h!==-1&&l.splice(h,2),this},this.getHandler=function(u){for(let h=0,f=l.length;h<f;h+=2){let d=l[h],g=l[h+1];if(d.global&&(d.lastIndex=0),d.test(u))return g}return null}}},Ty=new Lh,Uh=class{constructor(t){this.manager=t!==void 0?t:Ty,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(t,e){let n=this;return new Promise(function(s,r){n.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}};Uh.DEFAULT_MATERIAL_NAME="__DEFAULT";var qa=class extends Dn{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new qt(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}},Ya=class extends qa{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Dn.DEFAULT_UP),this.updateMatrix(),this.groundColor=new qt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}},pl=new ve,id=new L,sd=new L,Dh=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new at(512,512),this.map=null,this.mapPass=null,this.matrix=new ve,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new po,this._frameExtents=new at(1,1),this._viewportCount=1,this._viewports=[new en(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera,n=this.matrix;id.setFromMatrixPosition(t.matrixWorld),e.position.copy(id),sd.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(sd),e.updateMatrixWorld(),pl.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(pl),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(pl)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}};var Nh=class extends Dh{constructor(){super(new Ca(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},Za=class extends qa{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Dn.DEFAULT_UP),this.updateMatrix(),this.target=new Dn,this.shadow=new Nh}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}};var jh="\\[\\]\\.:\\/",Ay=new RegExp("["+jh+"]","g"),Qh="[^"+jh+"]",Cy="[^"+jh.replace("\\.","")+"]",Ry=/((?:WC+[\/:])*)/.source.replace("WC",Qh),Py=/(WCOD+)?/.source.replace("WCOD",Cy),Iy=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Qh),Ly=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Qh),Uy=new RegExp("^"+Ry+Py+Iy+Ly+"$"),Dy=["material","materials","bones","map"],Fh=class{constructor(t,e,n){let s=n||Ze.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},Ze=class i{constructor(t,e,n){this.path=e,this.parsedPath=n||i.parseTrackName(e),this.node=i.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new i.Composite(t,e,n):new i(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(Ay,"")}static parseTrackName(t){let e=Uy.exec(t);if(e===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);Dy.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===e||a.uuid===e)return a;let c=n(a.children);if(c)return c}return null},s=n(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)t[e++]=n[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=i.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let l=e.objectIndex;switch(n){case"materials":if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let u=0;u<t.length;u++)if(t[u].name===l){l=u;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(l!==void 0){if(t[l]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[l]}}let o=t[s];if(o===void 0){let l=e.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+l+"."+s+" but it wasn't found.",t);return}let a=this.Versioning.None;this.targetObject=t,t.needsUpdate!==void 0?a=this.Versioning.NeedsUpdate:t.matrixWorldNeedsUpdate!==void 0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Ze.Composite=Fh;Ze.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Ze.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Ze.prototype.GetterByBindingType=[Ze.prototype._getValue_direct,Ze.prototype._getValue_array,Ze.prototype._getValue_arrayElement,Ze.prototype._getValue_toArray];Ze.prototype.SetterByBindingTypeAndVersioning=[[Ze.prototype._setValue_direct,Ze.prototype._setValue_direct_setNeedsUpdate,Ze.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Ze.prototype._setValue_array,Ze.prototype._setValue_array_setNeedsUpdate,Ze.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Ze.prototype._setValue_arrayElement,Ze.prototype._setValue_arrayElement_setNeedsUpdate,Ze.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Ze.prototype._setValue_fromArray,Ze.prototype._setValue_fromArray_setNeedsUpdate,Ze.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var I2=new Float32Array(1);var rd=new ve,Ja=class{constructor(t,e,n=0,s=1/0){this.ray=new Sa(t,e),this.near=n,this.far=s,this.camera=null,this.layers=new fo,this.params={Mesh:{},Line:{threshold:1},LOD:{},Points:{threshold:1},Sprite:{}}}set(t,e){this.ray.set(t,e)}setFromCamera(t,e){e.isPerspectiveCamera?(this.ray.origin.setFromMatrixPosition(e.matrixWorld),this.ray.direction.set(t.x,t.y,.5).unproject(e).sub(this.ray.origin).normalize(),this.camera=e):e.isOrthographicCamera?(this.ray.origin.set(t.x,t.y,(e.near+e.far)/(e.near-e.far)).unproject(e),this.ray.direction.set(0,0,-1).transformDirection(e.matrixWorld),this.camera=e):console.error("THREE.Raycaster: Unsupported camera type: "+e.type)}setFromXRController(t){return rd.identity().extractRotation(t.matrixWorld),this.ray.origin.setFromMatrixPosition(t.matrixWorld),this.ray.direction.set(0,0,-1).applyMatrix4(rd),this}intersectObject(t,e=!0,n=[]){return Oh(t,this,n,e),n.sort(od),n}intersectObjects(t,e=!0,n=[]){for(let s=0,r=t.length;s<r;s++)Oh(t[s],this,n,e);return n.sort(od),n}};function od(i,t){return i.distance-t.distance}function Oh(i,t,e,n){let s=!0;if(i.layers.test(t.layers)&&i.raycast(t,e)===!1&&(s=!1),s===!0&&n===!0){let r=i.children;for(let o=0,a=r.length;o<a;o++)Oh(r[o],t,e,!0)}}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"169"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="169");var{PI:ct,sin:Y,cos:Zt,abs:Kt,min:Lt,max:dt,sqrt:An,pow:tu,floor:Kn,hypot:$n,atan2:tc,exp:Li,sign:Ms,round:U2}=Math,Te=ct*2,Ft=(i,t=0,e=1)=>i<t?t:i>e?e:i,Z=(i,t,e)=>i+(t-i)*e,Yt=i=>(i=Ft(i),i*i*(3-2*i)),Hr=(i,t,e,n)=>t+(i-t)*Li(-e*n),$s=(i,t=1.7)=>1+(t+1)*(i-1)**3+t*(i-1)**2;var eu=i=>i<=0?0:i>=1?1:tu(2,-9*i)*Y((i*8-.75)*(Te/3))+1,ot=(i=1,t)=>t===void 0?Math.random()*i:i+Math.random()*(t-i),jn=i=>i[Kn(Math.random()*i.length)],vo=i=>{for(let t=i.length-1;t>0;t--){let e=Kn(Math.random()*(t+1));[i[t],i[e]]=[i[e],i[t]]}return i},Vr=[];function Bt(i,t,{delay:e=0,ease:n=r=>r,done:s}={}){let r={dur:i,fn:t,ease:n,done:s,t:-e,dead:!1};return Vr.push(r),r}var Re=(i,t)=>Bt(1e-4,()=>{},{delay:i,done:t});function Id(i){for(let e=0;e<Vr.length;e++){let n=Vr[e];if(n.dead||(n.t+=i,n.t<0))continue;let s=Lt(1,n.t/n.dur);n.fn(n.ease(s),s),s>=1&&(n.dead=!0,n.done&&n.done())}let t=0;for(let e of Vr)e.dead||(Vr[t++]=e);Vr.length=t}var je=class{constructor(t=0,e=180,n=12){this.x=t,this.v=0,this.to=t,this.k=e,this.c=n}step(t){let e=t>.012?3:1,n=t/e;for(let s=0;s<e;s++)this.v+=((this.to-this.x)*this.k-this.v*this.c)*n,this.x+=this.v*n;return this.x}},Vn=!/[?&]area=0/.test(location.search);var nu=new ve,Ld=new an,Ud=new pn,Dd=new L,ec=new L,nc=new ve,Ne=new L,bo=new qt,Oe=(i=0,t=0,e=0)=>new L(i,t,e),Nt=class{constructor(){this.parts=[]}add(t,e,n={}){let{p:s=[0,0,0],r=[0,0,0],s:o=1,rough:a=.5,grain:c=0,tint:l}=n;return ec.set(...Array.isArray(o)?o:[o,o,o]),nu.compose(Dd.set(...s),Ud.setFromEuler(Ld.set(...r)),ec),n.m&&nu.premultiply(n.m),this.parts.push({geo:t,m:nu.clone(),c:new qt(e),rough:a,grain:c,tint:l}),this}join(t,e={}){let{p:n=[0,0,0],r:s=[0,0,0],s:r=1}=e;ec.set(...Array.isArray(r)?r:[r,r,r]);let o=new ve().compose(Dd.set(...n),Ud.setFromEuler(Ld.set(...s)),ec);for(let a of t.parts)this.parts.push({...a,m:o.clone().multiply(a.m)});return this}build({ao:t=.22}={}){let e=0,n=0;for(let g of this.parts)e+=g.geo.attributes.position.count,n+=g.geo.index?g.geo.index.count:g.geo.attributes.position.count;let s=new Float32Array(e*3),r=new Float32Array(e*3),o=new Float32Array(e*3),a=new Float32Array(e*2),c=e>65535?new Uint32Array(n):new Uint16Array(n),l=0,u=0,h=1e9,f=-1e9;for(let g of this.parts){let x=g.geo.attributes.position,p=g.geo.attributes.normal;nc.copy(g.m).invert().transpose();let m=g.m.determinant()<0;for(let b=0;b<x.count;b++){Ne.fromBufferAttribute(x,b).applyMatrix4(g.m);let R=(l+b)*3,C=Ne.x,T=Ne.y,I=Ne.z;s[R]=C,s[R+1]=T,s[R+2]=I,T<h&&(h=T),T>f&&(f=T),Ne.fromBufferAttribute(p,b).transformDirection(nc),r[R]=Ne.x,r[R+1]=Ne.y,r[R+2]=Ne.z,bo.copy(g.c),g.tint&&g.tint(bo,x.getX(b),x.getY(b),x.getZ(b),Ne,C,T,I),o[R]=bo.r,o[R+1]=bo.g,o[R+2]=bo.b,a[(l+b)*2]=g.rough,a[(l+b)*2+1]=g.grain}let v=g.geo.index,_=v?v.count:x.count;for(let b=0;b<_;b+=3){let R=v?v.getX(b):b,C=v?v.getX(b+1):b+1,T=v?v.getX(b+2):b+2;c[u++]=l+R,c[u++]=l+(m?T:C),c[u++]=l+(m?C:T)}l+=x.count}if(t){let g=dt(.001,f-h);for(let x=0;x<e;x++){let p=Ft((s[x*3+1]-h)/(g*.6)),m=r[x*3+1],v=1-t*(1-Yt(p))*(.55-.45*m);o[x*3]*=v,o[x*3+1]*=v*(1-t*.12*(1-p)),o[x*3+2]*=v}}let d=new cn;return d.setAttribute("position",new $e(s,3)),d.setAttribute("normal",new $e(r,3)),d.setAttribute("color",new $e(o,3)),d.setAttribute("surf",new $e(a,2)),d.setIndex(new $e(c,1)),d.computeBoundingSphere(),this.parts.length=0,d}mesh(t={}){let e=new le(this.build(t),t.mat||vn);return e.castShadow=t.cast!==!1,e.receiveShadow=t.receive!==!1,e}},iu=new Map,Nd=(i,t)=>(iu.has(i)||iu.set(i,t()),iu.get(i)),Ss={k:1},lt=(i=20)=>(Ss.k<1&&(i=dt(7,Gr(i*Ss.k))),Nd("b"+i,()=>new es(1,i,dt(6,Gr(i*.7))))),Gr=i=>Math.round(i),su=(i=20)=>Nd("d"+i,()=>new es(1,i,Gr(i*.4),0,Te,0,ct/2)),Qn=(i,t,e=10,n=28,s=Te)=>new vs(i,t,e,n,s),on=(i,t,e,n=20,s=!1)=>new ys(i,t,e,n,1,s);function Jt(i,t,e,n=.08,s=2){n=Lt(n,i/2,t/2,e/2);let r=s*2+1,o=new yi(1,1,1,r,r,r),a=o.attributes.position,c=o.attributes.normal,l=i/2-n,u=t/2-n,h=e/2-n;for(let f=0;f<a.count;f++){let d=I=>{let X=Math.round((I+.5)*r);return X<=s?[-1,X/s-1]:[1,(X-s-1)/s]},[g,x]=d(a.getX(f)),[p,m]=d(a.getY(f)),[v,_]=d(a.getZ(f));Ne.set(x,m,_);let b=c.getX(f),R=c.getY(f),C=c.getZ(f),T=I=>Math.tan(I*ct/4);Ne.set(b||T(x),R||T(m),C||T(_)).normalize(),a.setXYZ(f,g*l+Ne.x*n,p*u+Ne.y*n,v*h+Ne.z*n),c.setXYZ(f,Ne.x,Ne.y,Ne.z)}return o}function yn(i,t=28,e=!1){let n=Fd(i);return new Ba(n,e?Gr(t/2):t,e?ct/2:0,e?ct:Te)}function Ui(i,t=0){let e=Fd(i),n=new ci,s=0,r=(e[0].y+e[e.length-1].y)/2,o=(a,c)=>[s+c*dt(0,a.x-t),r+(a.y-r)*(1-t*1.6)];n.moveTo(...o(e[0],1));for(let a of e)n.lineTo(...o(a,1));for(let a=e.length-1;a>=0;a--)n.lineTo(...o(e[a],-1));return new Ha(n)}function Fd(i,t=4){return i.smooth===!1?i.map(n=>new at(dt(0,n[0]),n[1])):new _s(i.map(n=>Oe(n[0],n[1],0)),!1,"centripetal").getPoints((i.length-1)*t).map(n=>new at(dt(0,n.x),n.y))}function xe(i,t,e=14,n=10){Ss.k<1&&(e=dt(3,Gr(e*Ss.k)),n=dt(5,Gr(n*Ss.k*1.4)));let s=new _s(i.map(g=>Array.isArray(g)?Oe(...g):g),!1,"centripetal"),r=s.computeFrenetFrames(e,!1),o=g=>{let x=g*(t.length-1),p=Lt(t.length-2,Math.floor(x)),m=Yt(x-p);return t[p]*(1-m)+t[p+1]*m},a=[],c=4;for(let g=0;g<c;g++)a.push([0,-Zt(g/c*ct*.5),Y(g/c*ct*.5)]);for(let g=0;g<=e;g++)a.push([g,0,1]);for(let g=c-1;g>=0;g--)a.push([e,Zt(g/c*ct*.5),Y(g/c*ct*.5)]);let l=[],u=[],h=Oe();for(let[g,x,p]of a){s.getPointAt(g/e,h);let m=o(g/e),v=r.tangents[g],_=r.normals[g],b=r.binormals[g];for(let R=0;R<=n;R++){let C=R/n*Te,T=Zt(C)*m*p,I=Y(C)*m*p;l.push(h.x+v.x*x*m+_.x*T+b.x*I,h.y+v.y*x*m+_.y*T+b.y*I,h.z+v.z*x*m+_.z*T+b.z*I)}}let f=n+1;for(let g=0;g<a.length-1;g++)for(let x=0;x<n;x++){let p=g*f+x,m=p+f;u.push(p,p+1,m,m,p+1,m+1)}let d=new cn;return d.setAttribute("position",new $e(new Float32Array(l),3)),d.setIndex(u),d.computeVertexNormals(),Ny(d,a.length,f),d}function Ny(i,t,e){let n=i.attributes.normal;for(let s=0;s<t;s++){let r=s*e,o=r+e-1;Ne.set(n.getX(r)+n.getX(o),n.getY(r)+n.getY(o),n.getZ(r)+n.getZ(o)).normalize(),n.setXYZ(r,Ne.x,Ne.y,Ne.z),n.setXYZ(o,Ne.x,Ne.y,Ne.z)}}function _e(i,t,e=.06,n=3,s=6){let r=new Va(i,{depth:dt(.001,t-e*2),bevelEnabled:!0,bevelThickness:e,bevelSize:e,bevelOffset:-e,bevelSegments:n,curveSegments:s});return r.translate(0,0,-(t-e*2)/2),r}function un(i,t=.1){let e=new ci,n=i.length;for(let s=0;s<n;s++){let r=i[(s+n-1)%n],o=i[s],a=i[(s+1)%n],c=[r[0]-o[0],r[1]-o[1]],l=[a[0]-o[0],a[1]-o[1]],u=An(c[0]**2+c[1]**2),h=An(l[0]**2+l[1]**2),f=Lt(t,u/2),d=Lt(t,h/2),g=[o[0]+c[0]/u*f,o[1]+c[1]/u*f],x=[o[0]+l[0]/h*d,o[1]+l[1]/h*d];s?e.lineTo(...g):e.moveTo(...g),e.quadraticCurveTo(o[0],o[1],x[0],x[1])}return e.closePath(),e}function fn(i=1){let t=new ci;return t.moveTo(0,-.9*i),t.bezierCurveTo(-.35*i,-.6*i,-1*i,-.15*i,-1*i,.35*i),t.bezierCurveTo(-1*i,.95*i,-.25*i,1*i,0,.45*i),t.bezierCurveTo(.25*i,1*i,1*i,.95*i,1*i,.35*i),t.bezierCurveTo(1*i,-.15*i,.35*i,-.6*i,0,-.9*i),t}function Mo(i=1,t=.52,e=5,n=.12){let s=[];for(let r=0;r<e*2;r++){let o=r/(e*2)*Te+ct/2,a=r%2?i*t:i;s.push([Zt(o)*a,Y(o)*a])}return un(s,i*n)}function Od(i){let t=new cn,e=i.reduce((r,[o])=>r+o.attributes.position.count,0),n=[];for(let[r,o]of[["position",3],["normal",3],["color",3],["surf",2]]){let a=new Float32Array(e*o),c=0;for(let[l,u]of i){let h=l.attributes[r];nc.copy(u).invert().transpose();for(let f=0;f<h.count;f++,c+=o){if(o===2){a[c]=h.getX(f),a[c+1]=h.getY(f);continue}Ne.fromBufferAttribute(h,f),r==="position"?Ne.applyMatrix4(u):r==="normal"&&Ne.transformDirection(nc),a[c]=Ne.x,a[c+1]=Ne.y,a[c+2]=Ne.z}}t.setAttribute(r,new $e(a,o))}let s=0;for(let[r]of i){for(let o of r.index.array)n.push(s+o);s+=r.attributes.position.count}return t.setIndex(n),t.computeBoundingSphere(),t}var Fy=`
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}`;function zd(i={},t=""){let e=new Wa({vertexColors:!0,roughness:1,metalness:0,...i});return e.onBeforeCompile=n=>{n.uniforms.uGlow=e.userData.uGlow||(e.userData.uGlow={value:0}),n.vertexShader=n.vertexShader.replace("#include <common>",`#include <common>
attribute vec2 surf;varying vec2 vSurf;varying vec3 vObj;`).replace("#include <begin_vertex>",`#include <begin_vertex>
vSurf=surf;vObj=position;`),n.fragmentShader=n.fragmentShader.replace("#include <common>",`#include <common>
varying vec2 vSurf;varying vec3 vObj;uniform float uGlow;float gN=.5;`+Fy).replace("#include <color_fragment>",`#include <color_fragment>
        if(vSurf.y>.004){gN=n3(vObj*17.)*.55+n3(vObj*43.)*.45;diffuseColor.rgb*=1.+(gN-.5)*vSurf.y;}`).replace("#include <roughnessmap_fragment>","float roughnessFactor=clamp(vSurf.x+(gN-.5)*vSurf.y*.4,.08,1.);").replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
        if(vSurf.y>.004){vec3 dx=dFdx(vViewPosition),dy=dFdy(vViewPosition);float hx=dFdx(gN),hy=dFdy(gN);
        vec3 r1=cross(dy,normal),r2=cross(normal,dx);float dt=dot(dx,r1);
        normal=normalize(abs(dt)*normal-vSurf.y*.016*sign(dt)*(hx*r1+hy*r2));}`).replace("#include <opaque_fragment>",`{float rim=pow(1.-saturate(dot(normal,normalize(vViewPosition))),3.);
        outgoingLight+=diffuseColor.rgb*(rim*.34)+vec3(1.,.93,.86)*rim*.035;
        outgoingLight+=diffuseColor.rgb*uGlow;}${t}
        #include <opaque_fragment>`)},e.customProgramCacheKey=()=>"clay"+t,e}var vn=zd(),ru=(i=.22)=>{let t=zd();return t.userData.uGlow={value:i},t};var Oy=i=>new qt(i),zy=5749063,By=9067061,ky=16773583,bi=(i,t)=>{let e=Oy(i);return(n,s,r,o,a,c,l,u)=>n.lerp(e,Ft(t(s,r,o,c,l,u)))},Xr=(i,t,e,n=1,s=zy)=>i.add(lt(12),s,{p:t,r:e,s:[.26*n,.05*n,.13*n],rough:.55,tint:bi(10148442,(r,o,a)=>1-Kt(a)*3)}),ou=[[0,-.42],[.16,-.5],[.36,-.44],[.54,-.18],[.59,.12],[.5,.38],[.3,.49],[.12,.43],[0,.34]],Wr=[[0,-.62],[.13,-.58],[.34,-.3],[.5,.06],[.5,.3],[.33,.44],[0,.45]],au=[[0,-.48],[.22,-.48],[.47,-.27],[.56,0],[.47,.27],[.22,.47],[0,.45]],Vy=[[0,-.78],[.1,-.75],[.2,-.45],[.31,.05],[.38,.42],[.3,.57],[0,.58]],Hy=[[0,-.62],[.2,-.6],[.35,-.35],[.37,.05],[.28,.45],[.13,.68],[0,.72]],Bd=Object.assign([[0,-.42],[.52,-.42],[.565,-.38],[.57,-.33],[.46,.27],[.42,.34],[.36,.37],[0,.38]],{smooth:!1});function Gy(i){let t=new Nt;if(t.add(yn(ou,30,i),15741002,{rough:.27,tint:bi(16761421,(e,n,s)=>Yt((n-.22)*3.2)*.75+(Y(Math.atan2(e,s)*9)*.5+.5)*.12)}),t.add(xe([[0,.36,0],[.02,.52,0],[.07,.68,0]],[.035,.03,.045],6,7),By,{rough:.8}),Xr(t,[.24,.62,0],[.2,.3,.45],.95),i){t.add(Ui(ou),15218767,{p:[0,0,0],rough:.4}),t.add(Ui(ou,.05),16774874,{p:[0,0,.012],rough:.5}),t.add(lt(16),16246436,{p:[0,0,.012],s:[.2,.24,.012],rough:.5});for(let e of[-1,1])t.add(lt(10),7027236,{p:[.1*e,0,.02],r:[0,0,-.35*e],s:[.05,.1,.035],rough:.3})}return t}function Wy(i){let t=new Nt,e=16767035,n=bi(13162574,(s,r)=>Yt((r-.3)*3)*.7);if(i){t.add(xe([[-.42,.34,0],[-.36,-.06,0],[-.08,-.32,0],[.24,-.34,0]],[.09,.22,.25,.25],14,12),e,{rough:.42,tint:n}),t.add(xe([[.2,-.34,0],[.42,-.27,0],[.56,-.18,0]],[.215,.2,.15],8,12),16774084,{rough:.6});for(let s=0;s<4;s++){let r=s/4*Te+.5;t.add(lt(10),16770688,{p:[.24+.02*s,-.33+Zt(r)*.27,Y(r)*.27],r:[r,0,.3],s:[.16,.05,.12],rough:.5})}return t.add(xe([[-.43,.32,0],[-.47,.5,0]],[.07,.06],4,8),9136687,{rough:.7}),t}for(let s=0;s<3;s++){let r=(s-1)*.29,o=(s-1)*.12,a=Kt(s-1)*.05;t.add(xe([[-.36,.5-a,r*.35],[-.44,.1-a,r*.8],[-.16,-.32-a,r],[.3,-.4-a,r+o],[.62,-.12-a,r+o*1.5]],[.08,.2,.235,.2,.06],18,12),e,{rough:.4,tint:n}),t.add(lt(8),7162406,{p:[.655,-.08-a,r+o*1.55],s:.055,rough:.8})}return t.add(xe([[-.36,.42,0],[-.33,.66,0]],[.13,.1],5,9),10123829,{rough:.8}),t}function cu(i){let t=new Nt;t.add(yn(Wr,26,i),16198733,{rough:.3,tint:bi(16752800,(n,s)=>Yt((s-.26)*5)*.5)}),[[-.42,.24,5],[-.22,.4,8],[0,.485,9],[.2,.52,9]].forEach(([n,s,r],o)=>{for(let a=0;a<r;a++){let c=(a+o%2*.5)/r*Te;i&&Zt(c)>-.05||t.add(lt(6),16768878,{p:[Y(c)*s,n,Zt(c)*s],r:[.3,c,0],s:[.028,.044,.02],rough:.4})}});for(let n=0;n<7;n++){let s=n/7*Te;i&&Zt(s)>.3||Xr(t,[Y(s)*.23,.46,Zt(s)*.23],[0,s-ct/2,-.22],1.05,5221951)}return t.add(xe([[0,.42,0],[0,.56,0],[.07,.68,0]],[.045,.035,.045],6,7),5221951,{rough:.6}),i&&(t.add(Ui(Wr),15874646,{rough:.4}),t.add(Ui(Wr,.07),16745619,{p:[0,0,.012],rough:.5}),t.add(Ui(Wr,.2),16761542,{p:[0,0,.02],rough:.5}),t.add(Ui(Wr,.32),16774896,{p:[0,.03,.028],rough:.5})),t}function Xy(i){let t=new Nt;if(t.add(yn(au,28,i),16749092,{rough:.42,grain:.1,tint:bi(16758076,(e,n)=>n*.8)}),t.add(lt(8),8103996,{p:[0,.455,0],s:[.08,.035,.08],rough:.6}),Xr(t,[.2,.5,0],[0,.35,.28],.95),i){t.add(Ui(au),16751150,{rough:.5}),t.add(Ui(au,.045),16773324,{p:[0,0,.01],rough:.6});for(let e=0;e<9;e++){let n=e/9*Te;t.add(_e(un([[.05,0],[.42,-.135],[.47,0],[.42,.135]],.05),.05,.02,2,3),16753978,{p:[0,-.01,.02],r:[0,0,n],s:[.98,.9,1],rough:.25,tint:bi(16765034,s=>1-s*2.6)})}}return t}function qy(i){let t=new Nt,e=9264086;(i?[[.2,.17,3],[-.1,.15,3],[-.36,0,1]]:[[.3,.3,6],[.06,.34,6],[-.2,.22,4],[-.44,.06,2],[.1,0,1]]).forEach(([r,o,a],c)=>{for(let l=0;l<a;l++){let u=(l+c%2*.5)/a*Te+.3;t.add(lt(14),e,{p:[Y(u)*o,r+Y(l*5.1)*.03,Zt(u)*o],s:.2,rough:.24,tint:bi(l%3?11832560:7553984,(h,f)=>.45+f*.45)})}});let s=i?.38:.46;return t.add(xe([[0,s-.14,0],[0,s+.12,0],[.1,s+.26,0]],[.05,.04,.05],6,7),8032062,{rough:.7}),Xr(t,[.2,s+.1,.05],[.3,.2,.25],1.05),i||Xr(t,[-.2,s+.08,0],[-.2,.5,-.3],.95),t}function Yy(i,t,e=5){for(let n=0;n<e;n++){let s=n/e*Te,r=n?.17:0;i.add(xe([[0,t-.06,0],[Y(s)*r*.8,t+.11,Zt(s)*r*.8],[Y(s)*r*1.8,t+.22+(n?0:.07),Zt(s)*r*1.8]],[.05,.085,.045],8,8),n%2?5749063:7654488,{rough:.6})}}function Zy(i){let t=new Nt,e=i?[[0,-.36],[.27,-.36],[.31,-.32],[.38,.16],[.3,.31],[0,.32]]:Vy;i&&(e.smooth=!1);let n=(s,r,o)=>{let a=Yt((Y(o*17+Y(Math.atan2(r,1))*.6)-.78)*5);s.multiplyScalar(1-a*.14)};return t.add(yn(e,24),16745520,{rough:.45,tint:n}),Yy(t,i?.3:.55),i&&t.add(on(.255,.255,.03,24),16757864,{p:[0,-.362,0],rough:.5,tint:bi(16751173,(s,r,o)=>1-(s*s+o*o)*40)}),t}function Jy(i){let t=new Nt,e=4170570;t.add(xe([[0,-.5,0],[0,-.2,0],[0,.08,0]],[.18,.17,.26],8,12),10934647,{rough:.6});let n=i?[[0,.24,0,.27],[-.24,.1,0,.21],[.24,.1,.02,.21],[0,.12,.2,.2]]:[[0,.36,0,.32],[-.34,.16,.05,.27],[.34,.16,.05,.27],[0,.14,.32,.27],[0,.14,-.3,.26],[.22,.3,.2,.22],[-.22,.3,.2,.22]];for(let[s,r,o,a]of n){t.add(lt(14),e,{p:[s,r,o],s:a,rough:.85,grain:.7});for(let c=0;c<9;c++){let l=1-(c+.4)/9*1.25,u=c*2.4,h=An(Math.max(0,1-l*l));t.add(lt(8),c%2?4829269:3707203,{p:[s+Y(u)*h*a*.84,r+l*a*.84,o+Zt(u)*h*a*.84],s:a*.42,rough:.9,grain:.8})}}return i&&t.add(on(.165,.165,.03,18),14874045,{p:[0,-.5,0],rough:.6}),t}function Ky(i){let t=new Nt,e=i?.2:.72,n=s=>s<-.35?.33:.36-Math.max(0,s)**1.6*.42;i?t.add(on(.33,.33,.6,20),16764730,{p:[0,-.12,0]}):t.add(yn(Hy,20),16103724,{rough:.5});for(let s=0,r=-.36;r<e-.06;s++,r+=.125){let o=n(r),a=12;if(o<.1)break;for(let c=0;c<a;c++){let l=c/a*Te;t.add(lt(8),(c*7+s*5)%6?16766528:16771210,{p:[Y(l)*o,r,Zt(l)*o],r:[0,l,0],s:[.1*(o/.36),.074,.062],rough:.28})}}i&&t.add(on(.26,.26,.04,20),ky,{p:[0,.185,0],tint:bi(15784080,(s,r,o)=>1-(s*s+o*o)*30)});for(let s=0;s<4;s++){let r=s/4*Te+.6;t.add(xe([[0,-.62,0],[Y(r)*.33,-.42,Zt(r)*.33],[Y(r)*.46,-.05,Zt(r)*.46],[Y(r)*.6,.22,Zt(r)*.6]],[.14,.17,.12,.025],12,8),s%2?8177754:9688427,{rough:.6})}return t}var kd=(i=1)=>un([[-.46*i,-.5*i],[.46*i,-.5*i],[.46*i,.1*i],[.6*i,.22*i],[.52*i,.5*i],[.18*i,.56*i],[-.18*i,.56*i],[-.52*i,.5*i],[-.6*i,.22*i],[-.46*i,.1*i]],.14*i);function $y(i){let t=new Nt,e=i?.3:.92;t.add(_e(kd(),e,.08,4,4),14256701,{rough:.68,grain:.3,tint:bi(15775589,(n,s)=>.5-s)});for(let n of i?[1,-1]:[1])t.add(_e(kd(.87),.05,.02,2,4),16773325,{p:[0,0,n*(e/2)],rough:.85,grain:.3});if(i)t.add(_e(fn(.27),.07,.03,3,8),16735610,{p:[0,-.03,e/2+.03],rough:.2});else for(let n of[-.18,.14])t.add(xe([[-.42,.51,n],[0,.575,n],[.42,.51,n]],[.03,.05,.03],8,8),16173445,{rough:.7});return t}function jy(i){let t=new Nt,e=i?.72:1,n=.86*e,s=.7*e;t.add(Jt(s,n,s,.05*e,2),16775922,{p:[0,-.2*e,0],rough:.42}),t.add(Jt(s*1.012,n*.32,s*1.012,.05*e,2),6732021,{p:[0,-.2*e-n*.33,0],rough:.4});let r=_e(un([[-s/2,0],[s/2,0],[.05*e,.3*e],[-.05*e,.3*e]],.025*e),s*.97,.03*e,2,2);t.add(r,6732021,{p:[0,n/2-.22*e,0],r:[0,ct/2,0],rough:.42}),t.add(Jt(s*.96,.15*e,.075*e,.03*e,2),16775922,{p:[0,n/2+.13*e,0],rough:.4});let o=s/2+.005;return t.add(lt(14),4165599,{p:[0,0,o],s:[.16*e,.16*e,.025],rough:.3}),t.add(_e(un([[-.13*e,0],[.13*e,0],[0,.29*e]],.04*e),.045,.018,2,3),4165599,{p:[0,.035*e,o],rough:.3}),t.add(lt(8),16777215,{p:[-.055*e,.03*e,o+.02],s:[.035*e,.05*e,.015],rough:.2}),t}function Qy(i){let t=new Nt,e=i?.74:1,n=un([[-.62*e,-.36*e],[.62*e,-.36*e],[.62*e,.42*e]],.09*e);t.add(_e(n,.8*e,.05,3,4),16763709,{rough:.45,tint:bi(16769146,(r,o,a)=>Kt(a)>.36*e?.55:0)});let s=[[.34,-.1,.15],[.05,-.18,.1],[.44,.17,.08],[-.22,-.23,.07]];for(let r of[1,-1])for(let[o,a,c]of s)t.add(lt(12),15245087,{p:[o*e,a*e,r*.4*e],s:[c*e,c*e,.012],rough:.7});return t}function Hd(i){let t=new Nt,e=i?ct:Te,n=i?16:30,s=i?[0,0,-ct/2]:[0,0,0],r=i?[-.17,0,0]:[0,0,0];t.add(Qn(.39,.225,12,n,e),14918490,{p:r,r:s,rough:.7,grain:.25}),t.add(Qn(.39,.232,12,n,e),16746164,{p:[r[0],0,.035],r:s,s:[1,1,.98],rough:.2});let o=[16777215,16769098,7328767,10216282,12159999];for(let a=0;a<(i?11:22);a++){let c=i?-ct/2+(a+.5)/11*ct:a/22*Te,l=.39+Y(a*4.3)*.12;t.add(xe([[-.045,0,0],[.045,0,0]],[.02,.02],2,6),o[a%5],{p:[r[0]+Zt(c)*l,Y(c)*l,.035+An(Math.max(0,.23**2-(l-.39)**2))+.004],r:[0,0,a*1.7],rough:.3})}if(i)for(let a of[1,-1])t.add(lt(14),16769958,{p:[r[0]-.005,a*.39,0],s:[.02,.2,.2],rough:.8}),t.add(lt(12),16740238,{p:[r[0]-.015,a*.39,0],s:[.02,.09,.09],rough:.3});return t}function tv(i){let t=new Nt;t.add(yn(Bd,30,i),16767354,{rough:.3,tint:(n,s,r)=>{r>.2+Y(Math.atan2(s,1)*7)*.03&&n.set(10112796)}}),t.add(yn(Object.assign([[0,.375],[.4,.37],[.415,.385],[0,.4]],{smooth:!1}),30,i),9061146,{rough:.15}),i&&t.add(Ui(Bd),16770720,{rough:.4,tint:(n,s,r)=>{r>.24&&n.set(10112796)}});let e=i?-.16:0;for(let n=0;n<6;n++){let s=n/6*Te;i&&Zt(s)>.2||t.add(lt(10),16775920,{p:[Y(s)*.12,.44,e+Zt(s)*.12],s:.105,rough:.6})}return t.add(lt(16),15738699,{p:[0,.57,e],s:.135,rough:.15}),t.add(xe([[0,.67,e],[.05,.8,e],[.14,.88,e]],[.016,.016,.022],6,6),6268988,{rough:.6}),t}function ev(i){let t=new Nt,e=i?.3:.52,n=1.05,s=a=>un([[-n*.52,0],[a-n*.52,-Math.tan(e)*a],[a-n*.52+.05,0],[a-n*.52,Math.tan(e)*a]],.07),r=a=>a.rotateX(-ct/2),o=[[16769952,-.32,.2],[16775920,-.17,.12],[16769952,-.02,.2],[16775920,.15,.16]];for(let[a,c,l]of o)t.add(r(_e(s(a===16775920?n+.02:n),l,.035,2,4)),a,{p:[0,c,0],rough:a===16775920?.45:.8,grain:a===16775920?0:.35});for(let a of i?[0]:[-1,1])t.add(lt(10),16736124,{p:[.02,-.17,a*.27],s:[.1,.055,.06],rough:.3});for(let a=0;a<6;a++){let c=a/6*Te;t.add(lt(10),16777215,{p:[.18+Y(c)*.14,.27,Zt(c)*.14],s:.105,rough:.5})}return t.join(cu(!1),{p:[.18,.5,0],r:[ct,0,0],s:.46}),t}function nv(i){let t=new Nt,e=16776436,n=[[-.64,-.46],[.64,-.46],[0,.66]],s=(r,o,a)=>{for(let c=0;c<r;c++){let l=c*.618%1,u=Z(-.34,.34,c*.3819%1),h=Z(.46,.08,(u+.46)/1.1),f=Z(-h,h,l);i&&$n(f,u+.06)<.24||t.add(lt(7),16777215,{p:[f,u,a&&c%2?-o:o],r:[0,0,c*1.9],s:[.062,.032,.022],rough:.5})}};return i?(t.add(_e(un(n,.24),.3,.07,4,5),e,{rough:.72,grain:.22}),s(30,.15),t.add(lt(16),16763323,{p:[0,-.06,.13],s:[.22,.21,.035],rough:.7}),t.add(lt(16),15746879,{p:[0,-.06,.14],s:[.165,.155,.07],rough:.28}),t.add(Jt(.52,.12,.35,.03,2),2966582,{p:[0,-.43,0],rough:.6,grain:.35}),t):(t.add(_e(un(n,.24),.56,.16,4,5),e,{rough:.72,grain:.22}),s(34,.275,!0),t.add(Jt(.5,.36,.6,.03,2),2966582,{p:[0,-.31,0],rough:.6,grain:.35}),t)}var Vd=i=>[[0,0,0,i]],mn={apple:{kin:"bunny",col:15741002,mk:Gy,sph:Vd(.52),bot:.48},banana:{kin:"bunny",col:16767035,mk:Wy,sph:[[-.28,.12,0,.36],[.06,-.2,0,.4],[.38,-.18,0,.32]],bot:.64},berry:{kin:"bunny",col:16198733,mk:cu,sph:[[0,.1,0,.45],[0,-.28,0,.3]],bot:.6},orange:{kin:"bunny",col:16749092,mk:Xy,sph:Vd(.52),bot:.47},grapes:{kin:"bunny",col:9264086,mk:qy,sph:[[0,.16,0,.45],[0,-.3,0,.32]],bot:.62},carrot:{kin:"frog",col:16745520,mk:Zy,sph:[[0,.3,0,.36],[0,-.1,0,.3],[0,-.52,0,.2]],bot:.77,lean:.25},broccoli:{kin:"frog",col:4170570,mk:Jy,sph:[[0,.22,0,.5],[0,-.32,0,.2]],bot:.62},corn:{kin:"frog",col:16766528,mk:Ky,sph:[[0,.3,0,.34],[0,-.24,0,.42]],bot:.68},bread:{kin:"mouse",col:15310930,mk:$y,sph:[[-.22,0,.12,.42],[.22,0,-.12,.42]],bot:.5,turn:-.35},cheese:{kin:"mouse",col:16763709,mk:Qy,sph:[[.28,-.04,0,.38],[-.24,-.18,0,.24]],bot:.36,turn:-.4},milk:{kin:"penguin",col:6732021,mk:jy,sph:[[0,-.28,0,.42],[0,.18,0,.36]],bot:.63,turn:-.4},onigiri:{kin:"penguin",col:16776436,mk:nv,sph:[[-.26,-.16,0,.35],[.26,-.16,0,.35],[0,.22,0,.34]],bot:.46,turn:-.2},donut:{kin:"bear",col:16746164,mk:Hd,sph:[[-.27,0,0,.32],[.27,0,0,.32],[0,.27,0,.32],[0,-.27,0,.32]],bot:.61,tilt:-.2},pudding:{kin:"bear",col:16767354,mk:tv,sph:[[0,-.1,0,.47],[0,.4,0,.24]],bot:.42},cake:{kin:"bear",col:16775920,mk:ev,sph:[[.18,-.02,0,.44],[-.26,-.08,0,.28]],bot:.42,turn:-.9}},qr=Object.keys(mn);qr.forEach((i,t)=>{mn[i].name=i,mn[i].note=t});var js=new Map;function Cn(i,t){let e=i+(t?"/":"");return js.has(e)||js.set(e,mn[i].mk(!!t).build({ao:.18})),js.get(e)}var iv=[[0,-.98],[.4,-.94],[.82,-.6],[1,0],[.82,.6],[.4,.93],[0,.95]],ic={melon:{note:0,col:4173397,mini:"berry"},cake:{note:4,col:16775920,mini:"cake"},donut:{note:7,col:16746164,mini:"donut"}};function sc(i){let t="BIG"+i;if(js.has(t))return js.get(t);let e=new Nt;return i==="melon"?(e.add(yn(iv,48),5751397,{rough:.28,tint:(n,s,r,o)=>{let a=Math.atan2(s,o)+Y(r*9+Y(r*23)*.6)*.09;Y(a*9)>.25&&n.set(2062909)}}),e.add(xe([[0,.9,0],[.04,1.12,0],[.2,1.2,0],[.26,1.08,0]],[.07,.05,.045,.03],12,8),8103996,{rough:.6}),Xr(e,[-.26,1,.05],[.2,.2,-.1],1.6)):i==="cake"?([[-.62,.98,.62],[-.08,.74,.5],[.38,.5,.44]].forEach(([s,r,o],a)=>{let c=Object.assign([[0,-o/2],[r,-o/2],[r+.02,-o/2+.04],[r+.02,o/2-.08],[r-.06,o/2],[0,o/2]],{smooth:!1});e.add(yn(c,40),[16757709,16775920,16765152][a],{p:[0,s,0],rough:.42});let l=18-a*4;for(let u=0;u<l;u++){let h=u/l*Te;e.add(lt(10),16777215,{p:[Y(h)*r,s+o/2-.02,Zt(h)*r],s:.085,rough:.5}),u%3===0&&e.add(yn(Wr,12),16198733,{p:[Y(h)*(r-.03),s+o/2+.12,Zt(h)*(r-.03)],r:[ct,0,0],s:.2,rough:.3}),e.add(lt(8),16773622,{p:[Y(h)*(r+.02),s-o/2+.05,Zt(h)*(r+.02)],s:.065,rough:.5})}}),e.join(cu(!1),{p:[0,.84,0],r:[ct,0,0],s:.5})):e.join(Hd(!1),{s:1.55}),js.set(t,e.build({ao:.25})),js.get(t)}var Rn=16744366,Hn=5814519,So=3810352,wo={bunny:{c:16762072,b:16774386,in:16748468,foot:16766692},bear:{c:14260830,b:16770754,in:12088384,foot:15250044},mouse:{c:12170984,b:16183551,in:16756678,foot:16761810},frog:{c:8835947,b:15793103,in:8835947,foot:7324247},penguin:{c:5083100,b:16777215,in:16757053,foot:16757053},sheep:{c:16769999,b:16775920,in:16759220,foot:16764344},puppy:{c:16773334,b:16777215,in:13205832,foot:16774886}},lu=new Map,Ni=(i,t)=>(lu.has(i)||lu.set(i,t()),lu.get(i)),Ve={rough:.92,grain:.32};function Gd(i){let t=wo[i],e=new Nt;if(i==="puppy")return e.add(lt(22),t.c,{p:[0,.42,-.14],s:[.34,.31,.47],...Ve}),e.add(lt(16),t.in,{p:[.06,.55,-.26],s:[.3,.21,.27],...Ve}),e.add(Qn(.23,.045,8,20),Rn,{p:[0,.62,.17],r:[1,0,0],rough:.35}),e.add(lt(12),16765503,{p:[0,.47,.37],s:.075,rough:.2}),e.build({ao:.2});let n=[[0,.02],[.24,.03],[.37,.16],[.39,.34],[.32,.56],[.2,.74],[0,.78]];e.add(yn(n,24),t.c,{s:[1,1,.86],...Ve}),e.add(lt(20),t.b,{p:[0,.34,.13],s:[.27,.29,.235],...Ve});for(let s of[-1,1])e.add(lt(16),t.foot,{p:[.19*s,.07,.2],s:[.15,.095,.21],...Ve}),(i==="bear"||i==="bunny")&&e.add(_e(fn(.055),.03,.01,2,5),t.in,{p:[.19*s,.075,.4],rough:.6});if(i==="bunny"&&e.add(lt(14),t.b,{p:[0,.22,-.36],s:.15,...Ve}),i==="bear"&&e.add(lt(12),t.c,{p:[0,.2,-.34],s:.1,...Ve}),i==="mouse"&&e.add(xe([[0,.15,-.3],[.25,.1,-.5],[.5,.3,-.45],[.55,.55,-.4]],[.04,.035,.03,.02],14,7),t.foot,{rough:.7}),i==="sheep"){for(let s=0;s<26;s++){let r=1-(s+.5)/26*2,o=s*2.4,a=Math.sqrt(1-r*r),c=Zt(o)*a*.33;c>.2&&Kt(r)<.75||e.add(lt(10),t.b,{p:[Y(o)*a*.37,.4+r*.32,c],s:.15,...Ve})}e.add(lt(22),16748468,{p:[0,.31,.155],s:[.3,.3,.24],rough:.7,grain:.1}),e.add(_e(fn(.1),.05,.02,3,8),16777215,{p:[0,.31,.395],rough:.5}),e.add(Qn(.21,.03,8,24),16774391,{p:[0,.62,.05],r:[1.3,0,0],rough:.6})}return e.build({ao:.24})}function Wd(i){let t=wo[i],e=new Nt,n=[-1,1],s=.4,r=i==="frog"?[.55,.42,.45]:i==="puppy"?[.43,.38,.38]:[.52,.45,.45];e.add(lt(30),t.c,{p:[0,s,0],s:r,...Ve});let o=r[2];for(let a of n)e.add(lt(14),16748456,{p:[.33*a*(r[0]/.52),s-.1,o*.79],r:[0,.62*a,0],s:[.085,.055,.03],rough:.8,grain:.15});if(i==="bunny")for(let a of n)e.add(xe([[.17*a,s+.32,0],[.23*a,s+.7,0],[.3*a,s+1.02,.03]],[.1,.15,.1],12,12),t.c,Ve),e.add(xe([[.18*a,s+.42,.1],[.235*a,s+.7,.115],[.29*a,s+.94,.1]],[.035,.075,.035],10,8),t.in,{rough:.8});if(i==="bear")for(let a of n)e.add(lt(16),t.c,{p:[.37*a,s+.34,0],s:[.17,.17,.12],...Ve}),e.add(lt(12),t.b,{p:[.37*a,s+.34,.07],s:[.1,.1,.07],...Ve});if(i==="mouse")for(let a of n)e.add(lt(18),t.c,{p:[.46*a,s+.34,-.02],s:[.27,.27,.08],...Ve}),e.add(lt(16),t.in,{p:[.46*a,s+.34,.035],s:[.19,.19,.05],rough:.8});if(i==="frog")for(let a of n)e.add(lt(18),t.c,{p:[.27*a,s+.34,.06],s:.18,...Ve});if(i==="penguin"){for(let a of n)e.add(lt(18),t.b,{p:[.17*a,s-.02,.17],s:[.27,.3,.3],rough:.85,grain:.15});e.add(lt(12),t.b,{p:[0,s-.16,.2],s:[.3,.2,.25],rough:.85,grain:.15}),e.add(xe([[0,s+.4,0],[.03,s+.52,-.02],[.12,s+.57,-.02]],[.06,.045,.02],6,7),t.c,Ve)}if(i==="sheep"){for(let a=0;a<17;a++){let c=a/17*Te,l=a%2?.4:.36;e.add(lt(12),t.b,{p:[Y(c)*l,s+.3+Zt(c*2)*.03-dt(0,Zt(c))*-.03,Zt(c)*l*.8-.08],s:.17,...Ve})}for(let a=0;a<6;a++)e.add(lt(12),t.b,{p:[Y(a*1.05)*.17,s+.46,Zt(a*1.05)*.16-.06],s:.18,...Ve});for(let a of n)e.add(lt(14),t.c,{p:[.55*a,s+.08,-.02],r:[0,0,-.45*a],s:[.19,.09,.07],...Ve});for(let a of n)e.add(_e(un([[0,0],[.2*a,.13],[.2*a,-.13]],.05),.09,.04,3,4),16736147,{p:[.3,s+.5,.2],rough:.4});e.add(lt(10),16765503,{p:[.3,s+.5,.25],s:.055,rough:.25})}if(i==="puppy"){for(let a of n)e.add(xe([[.25*a,s+.27,0],[.42*a,s+.22,0],[.49*a,s-.04,.03],[.46*a,s-.2,.05]],[.08,.12,.13,.08],12,10),t.in,Ve);e.add(lt(14),t.in,{p:[.17,s+.09,.2],s:[.17,.19,.17],...Ve})}if(i==="penguin")e.add(lt(14),t.in,{p:[0,s-.06,.47],s:[.12,.05,.1],rough:.35});else if(i==="frog")e.add(xe([[-.24,s-.06,.4],[-.1,s-.14,.43],[.1,s-.14,.43],[.24,s-.06,.4]],[.017,.02,.02,.017],12,6),So,{rough:.4});else{let a=i==="puppy"?.36:.41,c=s-.1;e.add(lt(16),t.b,{p:[0,c,a-.04],s:[.17,.12,.11],...Ve}),e.add(lt(12),i==="bunny"||i==="mouse"?16740247:So,{p:[0,c+.065,a+.055],s:[.05,.036,.034],rough:.2});for(let l of n)e.add(xe([[0,c+.02,a+.068],[.025*l,c-.03,a+.068],[.075*l,c-.025,a+.058]],[.011,.012,.01],6,5),So,{rough:.4})}return e.build({ao:.12})}var uu={bunny:[.2,.44,.4],bear:[.2,.43,.41],mouse:[.19,.42,.41],frog:[.27,.77,.21],penguin:[.16,.45,.45],sheep:[.19,.42,.41],puppy:[.17,.44,.34]};function hu(i,t){let[e,,n]=uu[i],s=new Nt;for(let r of[-1,1])t?s.add(xe([[e*r-.06,-.02,n],[e*r,.04,n+.018],[e*r+.06,-.02,n]],[.013,.017,.013],8,6),So,{rough:.4}):(s.add(lt(16),So,{p:[e*r,0,n],r:[0,.35*r,0],s:[.062,.08,.035],rough:.08}),s.add(lt(8),16777215,{p:[e*r-.02,.032,n+.028],s:[.021,.025,.014],rough:.3}),s.add(lt(6),16777215,{p:[e*r+.02,-.028,n+.03],s:.0095,rough:.3}));return s.build({ao:0})}function Xd(i){let t=wo[i],e=new Nt;return i==="penguin"?e.add(lt(14),t.c,{p:[.05,-.18,0],r:[0,0,.2],s:[.07,.22,.11],...Ve}):e.add(xe([[0,0,0],[.09,-.14,.03],[.12,-.28,.07]],[.085,.09,.1],8,10),i==="sheep"?t.b:t.c,Ve),i==="sheep"&&e.add(lt(12),t.c,{p:[.125,-.31,.08],s:.095,...Ve}),e.build({ao:.1})}function sv(i){let t=wo[i],e=new Nt;return e.add(xe([[0,0,0],[0,-.16,0],[0,-.24,.02]],[.1,.09,.1],6,9),t.c,Ve),e.add(lt(10),t.foot,{p:[0,-.26,.04],s:[.105,.065,.13],...Ve}),e.build({ao:.1})}var Di=(i,t=!0)=>{let e=new le(i,vn);return e.castShadow=t,e.receiveShadow=!0,e};function qd(i,t){let e=new ke,n=(c,l,u,h=0)=>new ve().makeRotationZ(h).setPosition(c,l,u),s=new le(Ni("far"+i,()=>{Ss.k=.55;let c=[[Gd(i),n(0,0,0)],[Wd(i),n(0,.66,.02)],[hu(i,!0),n(0,.66+uu[i][1],.02)]],l=Xd(i);Ss.k=1;for(let u of[-1,1])c.push([l,new ve().makeRotationZ(u*2.2).scale(Oe(u,1,1)).setPosition(.25*u,.6,.06)]);return Od(c)}),vn),r=new le(Cn(t,!1),vn),o=mn[t],a=.62;return r.scale.setScalar(a),r.position.set(0,.66+(i==="frog"?.78:i==="bunny"?.76:.8)+o.bot*a-.03,.05),r.rotation.set(-.08,o.turn?o.turn*.6:0,.1),e.add(s,r),e}var ws=class{constructor(t,e=1){this.kind=t,this.root=new ke,this.in=new ke,this.root.add(this.in),this.scale=e,this.root.scale.setScalar(e);let n=t==="puppy";if(this.body=Di(Ni("b"+t,()=>Gd(t))),this.in.add(this.body),this.head=new ke,this.head.position.set(0,n?.52:.66,n?.32:.02),this.in.add(this.head),this.head.add(Di(Ni("h"+t,()=>Wd(t)))),this.eyes=Di(Ni("e"+t,()=>hu(t)),!1),this.smile=Di(Ni("s"+t,()=>hu(t,!0)),!1),this.eyes.position.y=this.smile.position.y=uu[t][1],this.smile.visible=!1,this.head.add(this.eyes,this.smile),this.arms=[],n){for(let[s,r]of[[-.18,.18],[.18,.18],[-.18,-.42],[.18,-.42]]){let o=Di(Ni("leg",()=>sv(t)));o.position.set(s,.32,r),this.in.add(o),this.arms.push(o)}this.tail=Di(Ni("tail",()=>new Nt().add(xe([[0,0,0],[0,.16,-.1],[0,.32,-.06]],[.07,.075,.05],8,9),wo.puppy.in,Ve).build())),this.tail.position.set(0,.52,-.55),this.in.add(this.tail)}else for(let s of[-1,1]){let r=new ke,o=Di(Ni("a"+t,()=>Xd(t)));o.scale.x=s,r.position.set(.25*s,.6,.06),r.add(o),r.side=s,this.in.add(r),this.arms.push(r)}this.t=ot(10),this.blink=ot(1,4),this.joy=0,this.squash=new je(0,260,11),this.look=0,this.nod=new je(0,220,12),this.wave=0,this.walk=0,this.wag=.3,this.up=0,this.upNow=0}dress(t,e,n){if(t){let s=Di(Cn(t,!1)),r=mn[t],o=.62,a=this.kind==="frog"?.78:this.kind==="bunny"?.76:.8;s.scale.setScalar(o),s.position.set(0,a+r.bot*o-.03,this.kind==="bunny"?.1:.02),s.rotation.set(-.08,r.turn?r.turn*.6:0,.1),this.hat=s,this.head.add(s)}if(e){let s=Di(Cn(e,!0));s.scale.setScalar(.42),s.position.set(.14,-.38,.2),s.rotation.set(.2,0,.1),this.arms[1].add(s)}if(n){let s=Di(Ni("gem",()=>{let r=new Nt;for(let o=0;o<15;o++){let a=o/15*Te;r.add(lt(8),o%2?16767050:16774064,{p:[Y(a)*.265,-Math.max(0,Zt(a))*.05,Zt(a)*.235],s:.05,rough:.12})}return r.add(_e(fn(.1),.07,.03,3,6),16727933,{p:[0,-.11,.28],rough:.08}),r.build({ao:0})}));s.position.set(0,.67,.02),this.in.add(s)}return this}hop(t=1){this.squash.v-=6*t}cheer(t=1.2){this.joy=dt(this.joy,t)}update(t){this.t+=t;let e=this.t,n=this.kind==="puppy";this.blink-=t,this.blink<-.12&&(this.blink=ot(1.6,5)),this.joy=dt(0,this.joy-t);let s=this.joy>0;this.smile.visible=s,this.eyes.visible=!s,this.eyes.scale.y=this.blink<0?.12:1;let r=this.squash.step(t),o=Y(e*2.2)*.012;if(this.in.scale.set(1-r*.5-o*.4,1+r+o,1-r*.5),this.nod.step(t),this.head.rotation.x=this.nod.x+Y(e*1.3)*.02+(s?-.1:0),this.head.rotation.z=Y(e*.9)*.05+(s?Y(e*11)*.07:0),this.head.rotation.y+=(this.look-this.head.rotation.y)*Lt(1,t*7),n){this.tail.rotation.z=Y(e*(s?26:9))*(s?.7:this.wag);let a=this.walk;this.arms.forEach((c,l)=>c.rotation.x=Y(e*17+(l===0||l===3?0:ct))*.75*a),this.in.position.y=Kt(Y(e*17))*.05*a}else{this.upNow+=(dt(this.up,s?1:0)-this.upNow)*Lt(1,t*10);for(let a of this.arms){let c=a.side,l=c*(.12+Y(e*1.7+c)*.05)+c*this.upNow*(1.95+Y(e*12+c)*.22);this.wave>0&&c>0&&(l=2.3+Y(e*10)*.4),a.rotation.z=l,a.position.z=.06+this.upNow*.14,a.position.x=c*(.25+this.upNow*.1),a.rotation.x=-.25-this.upNow*.25-this.walk*Y(e*13)*.8*c}this.wave=dt(0,this.wave-t),this.in.rotation.z=this.walk*Y(e*13)*.1,this.in.position.y=this.walk*Kt(Y(e*13))*.09}}};function Yr(i,t=1){let e=new le(Ni("mit"+i+t,()=>{let n=new Nt,s={rough:.85,grain:.25};return n.add(lt(20),i,{p:[0,.2,0],s:[.36,.42,.2],...s}),n.add(xe([[-.2*t,.02,.02],[-.42*t,.18,.05],[-.46*t,.32,.06]],[.13,.135,.12],8,10),i,s),n.add(Qn(.225,.095,10,22),16777215,{p:[0,-.23,0],r:[ct/2,0,0],s:[1.12,.8,1],rough:.95,grain:.5}),n.add(_e(fn(.14),.05,.02,3,7),16777215,{p:[.02*t,.22,.19],rough:.5}),n.build({ao:.12})}),vn);return e.castShadow=!0,e}function Yd(i){let t=new Fr,e=new le(new es(20,24,16),new oi({side:En,vertexShader:"varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:`varying vec3 v;void main(){vec3 a=vec3(.62,.36,.33),b=vec3(.98,.86,.78),c=vec3(1.,.97,.95);
      gl_FragColor=vec4(v.y<0.?mix(b*.72,a*.7,-v.y):mix(b*.8,c*.95,v.y),1.);}`}));t.add(e);let n=(o,a,c,l,u,h,f)=>{let d=new le(new yi(l,u,.2),new Tn({color:new qt(h).multiplyScalar(f)}));d.position.set(o,a,c),d.lookAt(0,0,0),t.add(d)};n(-9,8,7,7,6,16773852,7),n(10,6,6,4,7,14676223,3.2),n(0,12,1,9,5,16777215,3),n(2,3,13,9,2,16770798,1.2);let s=new Nr(i),r=s.fromScene(t,.03).texture;return s.dispose(),r}var Zd={\u3075:{w:100,c:[[0,51,-8],[1,38,4],[2,41,5,44,6],[2,47,8,50,10],[2,53,13,54,16],[2,56,18,56,22],[2,56,27,54,29],[2,51,32,47,34],[2,42,35,37,35],[2,35,35,33,35],[2,31,34,29,34],[1,26,49],[2,33,51,37,54],[2,42,56,44,59],[2,47,61,47,63],[2,47,66,44,67],[2,41,68,37,68],[2,33,68,29,67],[2,25,67,21,65],[1,17,80],[2,22,82,27,82],[2,32,83,37,83],[2,44,83,49,82],[2,53,80,56,78],[2,59,76,61,73],[2,63,70,63,68],[2,64,66,64,64],[2,64,60,62,57],[2,60,54,58,51],[2,55,49,53,47],[2,63,45,68,38],[2,73,31,73,22],[2,73,14,69,9],[2,66,3,61,-1],[2,56,-5,51,-8],[0,83,2],[2,82,7,81,13],[2,79,20,77,26],[2,75,33,73,38],[1,86,44],[2,88,40,90,35],[2,92,30,94,25],[2,96,20,97,15],[2,98,10,99,6],[0,19,-5],[1,3,-1],[2,3,3,4,8],[2,5,14,7,19],[2,8,25,9,29],[2,10,33,11,35],[1,26,30],[2,24,25,22,19],[2,21,13,20,6],[2,19,0,19,-5]]},\u305F:{w:100,c:[[0,24,-4],[1,7,-1],[2,8,4,9,10],[2,11,16,12,23],[2,14,31,16,38],[2,18,46,20,53],[2,13,51,9,50],[1,6,64],[2,9,66,14,67],[2,19,68,25,70],[2,26,74,28,78],[2,29,82,30,84],[1,46,81],[2,45,78,43,73],[2,47,73,51,74],[2,55,74,57,74],[2,58,74,58,74],[2,59,74,59,74],[1,61,59],[1,60,59],[2,56,59,50,58],[2,44,58,38,56],[2,35,49,33,41],[2,31,33,29,25],[2,27,17,26,9],[2,24,2,24,-4],[0,54,34],[1,48,49],[2,51,51,55,53],[2,60,54,66,56],[2,71,57,76,58],[2,82,58,85,58],[2,86,58,87,58],[2,88,58,88,58],[1,90,43],[2,89,43,89,43],[2,88,43,87,43],[2,83,43,78,42],[2,74,41,69,40],[2,65,39,61,37],[2,56,36,54,34],[0,90,-4],[2,89,-4,88,-4],[2,87,-4,86,-4],[2,80,-4,74,-3],[2,68,-2,62,-1],[2,56,1,52,3],[2,47,6,44,8],[1,53,21],[2,56,19,62,16],[2,68,14,75,13],[2,82,12,88,12],[2,89,12,90,12],[2,91,12,92,12]]},\u308A:{w:100,c:[[0,54,-8],[1,40,3],[2,51,9,57,17],[2,64,25,66,34],[2,69,43,69,53],[2,69,59,68,65],[2,67,71,66,77],[1,81,82],[2,86,65,86,51],[2,86,31,77,16],[2,69,2,54,-8],[0,31,23],[2,27,23,24,25],[2,21,27,19,31],[2,17,35,16,40],[2,15,45,15,50],[2,15,52,15,58],[2,16,63,17,69],[2,18,75,19,80],[1,34,77],[2,32,71,31,63],[2,30,56,30,50],[2,30,44,31,42],[2,32,41,33,41],[2,34,41,36,43],[2,38,45,40,47],[1,46,31],[2,43,28,39,25],[2,35,23,31,23]]},\u3067:{w:100,c:[[0,76,-6],[2,64,-5,55,-2],[2,46,1,40,6],[2,35,10,32,16],[2,30,21,30,27],[2,30,33,32,39],[2,35,46,40,52],[2,46,59,56,64],[2,49,63,37,61],[2,25,59,7,54],[1,5,70],[2,11,71,20,73],[2,28,74,38,76],[2,47,77,57,78],[2,67,78,76,78],[2,83,78,89,78],[1,90,64],[2,86,64,80,62],[2,74,60,68,56],[2,62,53,57,48],[2,52,43,49,38],[2,46,33,46,27],[2,46,23,48,20],[2,51,17,55,15],[2,58,13,63,12],[2,68,11,73,11],[2,78,10,82,10],[0,90,44],[2,88,45,86,46],[2,84,48,82,49],[2,80,51,78,52],[1,83,58],[2,85,57,88,55],[2,91,53,93,52],[0,78,39],[2,77,40,75,42],[2,73,43,71,46],[2,69,48,68,49],[1,74,54],[2,75,52,78,49],[2,80,47,83,46]]},\u304A:{w:100,c:[[0,13,54],[1,10,67],[2,14,69,21,70],[2,27,71,34,72],[2,34,74,33,77],[2,33,80,32,82],[1,47,84],[2,47,82,48,79],[2,48,76,49,73],[2,55,73,60,73],[2,64,73,66,73],[2,69,73,71,72],[1,71,64],[1,81,73],[2,86,69,91,63],[2,96,56,100,49],[1,88,41],[2,84,47,79,53],[2,75,58,71,63],[1,70,58],[2,68,59,65,59],[2,62,59,58,59],[2,55,59,51,59],[2,51,55,51,51],[2,61,51,69,48],[2,76,45,81,40],[2,85,36,88,30],[2,90,25,90,20],[2,90,15,88,10],[2,86,5,82,0],[2,78,-5,72,-8],[1,60,2],[2,63,4,66,6],[2,70,9,72,13],[2,74,16,74,21],[2,74,25,71,29],[2,68,32,63,34],[2,58,36,52,37],[2,52,31,51,25],[2,50,19,49,14],[2,47,9,45,5],[2,42,1,37,-2],[2,32,-4,26,-4],[2,20,-4,16,-2],[2,12,0,9,3],[2,7,6,6,9],[2,5,12,5,16],[2,5,22,8,29],[2,12,36,19,41],[2,26,47,36,49],[2,36,53,36,58],[2,30,57,24,56],[2,18,55,13,54],[0,19,16],[2,19,14,21,12],[2,23,10,26,10],[2,29,10,32,12],[2,34,14,35,18],[2,36,21,37,25],[2,37,29,37,33],[2,37,34,37,34],[2,32,32,28,30],[2,24,27,22,23],[2,19,20,19,16]]},\u304B:{w:100,c:[[0,25,3],[1,9,6],[2,11,16,14,26],[2,17,36,20,46],[2,16,45,12,44],[2,9,42,7,42],[1,3,56],[2,4,57,7,58],[2,10,59,15,61],[2,20,62,25,63],[2,28,69,30,75],[2,32,81,34,86],[1,49,82],[2,46,74,42,64],[2,57,64,66,56],[2,75,49,75,35],[2,75,25,70,14],[2,65,4,55,-7],[1,43,4],[2,52,13,55,21],[2,59,29,59,36],[2,59,40,57,43],[2,55,46,53,47],[2,50,48,46,49],[2,43,49,40,49],[2,38,49,37,49],[2,33,38,30,26],[2,27,14,25,3],[0,88,41],[2,78,58,66,70],[1,78,79],[2,83,74,87,70],[2,90,66,94,61],[2,97,56,100,50]]},\u3044:{w:100,c:[[0,42,-2],[2,36,-2,31,1],[2,26,5,22,10],[2,18,16,15,24],[2,12,31,10,40],[2,8,48,7,57],[2,6,66,6,75],[1,22,77],[2,22,65,24,54],[2,26,43,29,34],[2,32,26,35,21],[2,39,16,42,16],[2,46,16,49,20],[2,53,25,55,33],[1,64,16],[2,60,7,55,3],[2,50,-2,42,-2],[0,88,38],[2,86,40,82,43],[2,79,46,75,50],[2,71,53,66,56],[2,62,59,57,62],[1,68,74],[2,72,72,76,69],[2,81,66,85,63],[2,89,59,92,56],[2,96,53,98,51]]},\u3082:{w:100,c:[[0,10,22],[1,9,36],[2,12,36,16,36],[2,20,37,24,38],[1,24,38],[2,24,41,25,45],[2,25,49,25,53],[2,20,52,15,52],[2,10,51,7,51],[1,6,64],[2,10,65,16,66],[2,22,67,28,68],[2,29,72,30,77],[2,32,81,33,85],[1,48,82],[2,46,76,44,69],[2,50,69,55,69],[2,61,69,66,68],[2,70,68,74,68],[1,73,54],[2,71,54,68,54],[2,64,54,61,54],[2,56,54,51,54],[2,46,54,41,54],[2,41,50,40,47],[2,40,43,40,40],[2,48,42,56,43],[2,64,45,69,47],[1,73,33],[2,67,31,59,29],[2,50,27,41,26],[2,43,19,45,16],[2,48,12,51,11],[2,55,10,58,10],[2,67,10,73,16],[2,79,22,83,33],[1,96,25],[2,94,20,91,14],[2,88,9,84,5],[2,80,0,73,-2],[2,67,-5,58,-5],[2,48,-5,41,-1],[2,35,2,31,9],[2,27,15,26,23],[2,22,23,18,22],[2,15,22,12,22]]},\u306E:{w:100,c:[[0,73,-5],[1,58,5],[2,64,8,69,13],[2,74,17,77,23],[2,80,29,80,35],[2,80,45,74,52],[2,69,59,59,61],[2,59,60,59,58],[2,59,47,56,38],[2,54,28,49,20],[2,46,15,42,11],[2,37,7,32,4],[2,27,2,22,2],[2,16,2,12,5],[2,8,9,6,15],[2,4,20,4,28],[2,4,32,5,39],[2,7,45,10,52],[2,14,58,19,64],[2,25,69,33,73],[2,40,76,51,76],[2,64,76,75,71],[2,85,66,90,57],[2,96,47,96,33],[2,96,26,93,19],[2,90,12,85,6],[2,80,0,73,-5],[0,19,27],[2,19,24,20,21],[2,21,18,23,18],[2,24,18,27,19],[2,29,20,32,23],[2,34,25,37,31],[2,41,38,42,45],[2,44,52,44,58],[2,44,60,44,61],[2,38,60,33,56],[2,28,52,25,47],[2,22,42,20,36],[2,19,31,19,27]]}};var fe=24,pu=[2.72,4.74],Es=6.76,oe=2.9,gu=[];for(let i of[1,0])for(let t=0;t<5;t++)gu.push({x:(t-2)*2.32,y:pu[i],z:.62,row:i});var Fi=[];for(let i=0;i<5;i++)Fi.push({x:(i-2)*2.32,y:.4,z:.3,cup:i});var Qs=15775356,rv=14522974;var ov=10216655,av=16752061,Kd=new ts(1,1),cv=(i,t,e,n,s,r,o,a={})=>i.add(Kd,o,{p:[t,e,n],s:[s,r,1],rough:.9,...a});function $d(i){let t=new Nt,e=t,n=(l,u)=>{let h=l.mesh({ao:0,...u});return i.add(h),h};for(let l=-8;l<26;l++)for(let u=0;u<7;u++){let h=l+u&1,f=l*1.5+.75,d=Vn&&(f>0&&f<12||f>fe);e.add(Kd,h?d?13625594:16767454:16774374,{p:[l*1.5+.75,0,u*1.5-.7],r:[-ct/2,0,0],s:[1.5,1.5,1],rough:.33})}for(let l=-8;l<=26;l++)e.add(Jt(.035,.012,10.5,.005,1),15975620,{p:[l*1.5,0,3.8],rough:.6});for(let l=0;l<52;l++){let u=-12.5+l,h=u>13;cv(e,u,5,-1.45,1,11,h?l&1?13037794:14219244:Vn&&u>0?l&1?12181499:13691903:l&1?16768998:16772078)}e.add(Jt(52,1.5,.12,.04,1),16775408,{p:[13,.75,-1.4],rough:.5}),e.add(Jt(52,.14,.2,.05,2),16777215,{p:[13,1.52,-1.36],rough:.4}),n(t,{cast:!1}),e=new Nt;let s=12.3;e.add(Jt(s,2.5,.1,.03,1),16770749,{p:[0,1.3,-1.1],rough:.8}),e.add(Jt(s,.4,2.3,.06,2),Qs,{p:[0,.2,-.1],rough:.6}),e.add(Jt(s,.26,2.42,.05,1),rv,{p:[0,.13,-.06],rough:.6}),e.add(Jt(s,.3,.3,.06,2),Qs,{p:[0,2.42,.94],rough:.6});for(let l=0;l<6;l++)e.add(Jt(.26,2.3,2.2,.06,2),Qs,{p:[(l-2.5)*2.32,1.3,-.04],rough:.6});e.add(Jt(s,4.4,.16,.05,1),16771529,{p:[0,4.7,-1.12],rough:.8});for(let l=0;l<25;l++)e.add(Jt(.045,4.1,.05,.02,1),16242344,{p:[-5.9+l*.49,4.7,-1.03],rough:.8});for(let l of[pu[0],pu[1],Es]){e.add(Jt(s+.16,.2,2.5,.08,2),Qs,{p:[0,l-.1,.02],rough:.5});for(let u=0;u<27;u++)e.add(lt(10),16777215,{p:[-6.03+u*.4638,l-.2,1.27],s:[.235,.17,.045],rough:.5});for(let u of[-1,1])e.add(Jt(s/2+.1,.12,.1,.05,2),Vn&&u>0?7192053:16748466,{p:[u*(s/4+.05),l-.07,1.28],rough:.35})}for(let l of[-1,1])e.add(Jt(.3,7,2.46,.1,2),Qs,{p:[l*6.2,3.5,0],rough:.55}),e.add(lt(20),16764751,{p:[l*6.2,7.14,1],s:.24,rough:.2});for(let l=0;l<10;l++){let u=tp(l/2),h=(l%2?1:-1)*(1.72+u*1.02),f=.5+u%2*.15;e.add(lt(20),[16757707,12575743,16770458,13168824,14469375][u],{p:[h,Es+.05,f],s:[.44,.075,.4],rough:.85,grain:.15})}let r=new Nt;mu(r,0,9.36,2.1,17,.98,[16746155,16775924],Vn&&7323891);for(let l of[-1,1])fu(e,l*7.7,0,1.2,1.25);lv(e,-8.2,6.8,.6,16766571),du(e,-9.6,4.4),n(r,{cast:!1}),n(e),e=new Nt,r=new Nt,du(e,11.6,4.5);for(let l of[9.2,14.2])fu(e,l,0,.6,1.1);let o=fe;e.add(Jt(14.6,2.02,2.9,.12,2),16774890,{p:[o,1.01,2.35],rough:.5}),e.add(Jt(14.7,.24,3,.06,1),16752061,{p:[o,.12,2.37],rough:.5});for(let l=0;l<15;l++)e.add(Jt(.52,1.36,.06,.05,2),l&1?16759247:10477808,{p:[o-6.72+l*.96,1.02,3.8],rough:.5}),e.add(lt(14),16777215,{p:[o-6.72+l*.96,1.72,3.82],s:[.5,.2,.05],rough:.5});for(let l of[.98,3.74])e.add(Jt(14.7,.26,.2,.09,2),16744358,{p:[o,2.1,l],rough:.3});e.add(Jt(14.6,.08,2.6,.03,1),5005190,{p:[o,2.03,2.36],rough:.65}),mu(r,o,9.36,2.1,17,.98,Vn?[16746155,16775924]:[7327978,16775924],Vn&&7323891),e.add(on(.72,.66,.2,28),16752061,{p:[o-2.9,.72,5],rough:.4});for(let l of[.8,2.4,3.9,5.5])e.add(on(.07,.07,.7,8),Qs,{p:[o-2.9+Y(l)*.5,.33,5+Zt(l)*.5]});for(let l of[-1,1])for(let u of[3.3,5.35]){e.add(Jt(4.2,.2,1.1,.08,2),Qs,{p:[o+l*4.7,u,-.9],rough:.5});for(let h=0;h<3;h++)hv(e,o+l*4.7+(h-1)*1.28,u+.1,-.85,.86+(h*7+u)%3*.1,h+(l>0?3:0)+(u>4?2:0))}du(e,o,5.3,1.05);for(let l of[-1,1])fu(e,o+l*8.1,0,1.2,1.25);n(e),n(r,{cast:!1});let a=new Nt;for(let l=0;l<38;l++)a.add(Jt(.05,.03,2.5,.012,1),7177133,{p:[-7.4+l*.4,2.075,2.36],rough:.5});let c=a.mesh({ao:0,cast:!1});return c.position.x=o,i.add(c),{belt:c}}function mu(i,t,e,n,s,r,o,a){let c=(s-1)/2;for(let l=0;l<s;l++){let u=a?Kt(l-c)&1?l>c?a:o[0]:o[1]:o[l&1],h=t+(l-(s-1)/2)*r;i.add(Jt(r,.1,1.9,.04,1),u,{p:[h,e+.02,n-.72],r:[.42,0,0],rough:.7}),i.add(_e(un([[-r/2,.3],[-r/2,-.1],[-r*.3,-.34],[r*.3,-.34],[r/2,-.1],[r/2,.3]],.3),.08,.03,1,3),u,{p:[h,e-.45,n+.14],rough:.7})}}function fu(i,t,e,n,s){i.add(yn(Object.assign([[0,0],[.42,0],[.55,.75],[.6,.78],[.6,.95],[.5,.95],[.46,.8],[0,.8]],{smooth:!1}),24),16751994,{p:[t,e,n],s,rough:.6});for(let r=0;r<11;r++){let o=r*2.4,a=.25+r%4*.13,c=1.5+r%5*.3;i.add(xe([[0,.8,0],[Y(o)*a*.6,c*.75,Zt(o)*a*.6],[Y(o)*a*2.1,c,Zt(o)*a*2.1]],[.06,.17,.03],8,8),r%2?6537322:8377466,{p:[t,e,n],s,rough:.55})}}function lv(i,t,e,n,s){i.add(on(.025,.025,3,8),9072506,{p:[t,e+2,n]}),i.add(yn(Object.assign([[.6,-.35],[.55,0],[.2,.42],[.08,.5],[0,.5]],{}),24),s,{p:[t,e,n],rough:.4})}function du(i,t,e,n=1){i.add(on(1.75*n,1.75*n,.1,44),12577279,{p:[t,e,-1.38],r:[ct/2,0,0],rough:.6,tint:(r,o,a,c)=>r.lerp(r.clone().set(16777215),Ft(c*.35+.25))});for(let[r,o,a]of[[-.8,.35,.3],[-.5,.5,.36],[-.15,.35,.28],[.5,-.1,.24],[.78,.02,.3],[1.05,-.1,.22]])i.add(lt(14),16777215,{p:[t+r*n,e+o*n,-1.38+.06],s:[a*n,a*.8*n,.05],rough:.9});for(let[r,o]of[[-.9,.75],[.1,.62],[.95,.8]])i.add(lt(16),11067532,{p:[t+r*n,e-1.45*n,-1.38+.03],s:[o*n,.6*n,.05],rough:.9});i.add(Qn(1.78*n,.15,10,48),16775924,{p:[t,e,-1.38+.08],rough:.4}),i.add(Jt(.12,3.4*n,.1,.04,1),16775924,{p:[t,e,-1.38+.1],rough:.4}),i.add(Jt(3.4*n,.12,.1,.04,1),16775924,{p:[t,e,-1.38+.1],rough:.4})}function hv(i,t,e,n,s,r){let o=[16748466,9425919,16766571,12183942,13216255][r%5],a=[16777215,16740252,16777215,16769643,16777215][r%5];i.add(Jt(s,s*.84,s*.9,.06,2),o,{p:[t,e+s*.42,n],rough:.5}),i.add(Jt(s*.2,s*.86,s*.92,.03,1),a,{p:[t,e+s*.42,n],rough:.35}),i.add(Jt(s*1.01,s*.18,s*.92,.03,1),a,{p:[t,e+s*.42,n],rough:.35});for(let c of[-1,1])i.add(Qn(.13*s,.045*s,8,16),a,{p:[t+c*.14*s,e+s*.95,n],r:[0,0,c*.5],s:[1.2,.85,1.4],rough:.35})}var rc=class{constructor(t){let e=Vn?[[16752061,16763354],[16756937,16767974],[16769166,16773836],[10474746,13888765],[8374008,12772861]][t]:[[av,16763354],[16767370,16773320],[ov,13694442],[11130623,14282239],[13876479,15392767]][t];this.g=new ke,this.g.position.set(Fi[t].x,2.3,1);let n=new Nt,s=9,r=2.04;for(let c=0;c<s;c++)n.add(lt(12),e[c&1],{p:[(c-(s-1)/2)*(r/s),-.5,0],s:[r/s*.62,.62,.055],rough:.9,grain:.2});this.cloth=n.mesh({ao:.1});let o=new Nt().add(on(.12,.12,r,16),e[0],{r:[0,0,ct/2],rough:.9,grain:.2});for(let c of[-1,1])o.add(lt(12),16777215,{p:[c*r*.5,0,0],s:.13,rough:.5});this.roll=o.mesh({ao:0});let a=new Nt().add(_e(fn(.25),.13,.055,3,8),16777215,{p:[0,-.3,.1],rough:.4}).add(on(.022,.022,.2,6),16777215,{p:[0,-.06,.1]});this.tab=a.mesh({ao:0}),this.g.add(this.cloth,this.roll,this.tab),this.open=new je(0,120,15),this.stay=0,this.set(0)}set(t){let e=1.78*(1-t*.9),n=-e;this.cloth.scale.y=e,this.roll.position.y=n,this.roll.scale.set(1,1+t*.75,1+t*.75),this.tab.position.y=n+.42*(1-t),this.tab.position.z=t*.12}};function jd(i){let t=new Nt,e=16776438;for(let[n,s,r]of[[-.34,.02,.36],[.34,.02,.36],[0,.18,.46],[0,-.16,.44],[-.24,.24,.32],[.24,.24,.32]])t.add(lt(16),e,{p:[n,s,0],s:[r,r,.1],rough:.9});return t.add(lt(10),e,{p:[.05,.7,-.04],s:[.12,.1,.07],rough:.9}),t.add(Qn(.6,.045,8,40),i<0?Rn:Hn,{p:[0,.03,-.06],s:[1.16,.98,1],rough:.5}),t.mesh({ao:0,cast:!1})}var te={hw:1.72,hd:1.06,y0:.5,rim:1.78},oc=class{constructor(){this.g=new ke;let t=new Nt,{hw:e,hd:n,y0:s,rim:r}=te,o=.36,a=(d,g,x,p,m)=>{let v=[],_=e+g,b=n+g;for(let[R,C]of[[1,1],[1,-1],[-1,-1],[-1,1]])for(let T=0;T<=4;T++){let X={11:0,"1-1":-ct/2,"-1-1":ct,"-11":ct/2}[`${R}${C}`]+(R*C>0,(1-T/4)*(ct/2));v.push(Oe(R*(_-o)+Zt(X)*o,d,C*(b-o)+Y(X)*o))}t.add(new Ga(new _s(v,!0,"centripetal"),96,x,8,!0),p,m)};a(r,.1,.105,16740255,{rough:.28}),a(r-.17,.08,.05,16777215,{rough:.3}),a((s+r)/2-.05,.05,.05,16753602,{rough:.32}),a(s+.02,0,.09,16740255,{rough:.3}),t.add(Jt(e*2,.1,n*2,.05,1),16762584,{p:[0,s-.05,0],rough:.5});let c=(d,g)=>t.add(xe([[d,s,g],[d*1.02,(s+r)/2,g*1.025],[d*1.045,r,g*1.06]],[.052,.045,.052],6,7),16753602,{rough:.32}),l=12;for(let d=0;d<=l;d++)for(let g of[-1,1])c(Z(-e+.12,e-.12,d/l),g*(n-.01));for(let d=1;d<7;d++)for(let g of[-1,1])c(g*(e-.01),Z(-n,n,d/7));for(let d of[-1,1])t.add(xe([[d*(e+.06),r,.62],[d*(e+.42),r+.12,.44],[d*(e+.55),r+.16,0],[d*(e+.42),r+.12,-.44],[d*(e+.06),r,-.62]],[.12,.15,.17,.15,.12],20,12),d<0?Rn:Hn,{rough:.35}),t.add(_e(fn(.13),.08,.03,3,6),16777215,{p:[d*(e+.55),r+.17,.16],rough:.4});let u=new Nt;for(let d of[-1,1])u.add(_e(un([[0,0],[.42*d,.24],[.42*d,-.24]],.09),.16,.07,3,5),16777215,{p:[0,r-.12,n+.2],rough:.4});u.add(lt(14),16736147,{p:[0,r-.12,n+.28],s:[.12,.13,.1],rough:.3}),this.g.add(u.mesh({ao:0})),this.m=t.mesh({ao:.1}),this.base=this.m.geometry.attributes.position.array.slice(),this.g.add(this.m),this.wheels=[];let h=new Nt;h.add(on(.25,.25,.16,24),8023984,{r:[ct/2,0,0],rough:.5}),h.add(on(.14,.14,.18,18),16777215,{r:[ct/2,0,0],rough:.3});for(let d=0;d<4;d++)h.add(Jt(.05,.2,.19,.02,1),16765503,{r:[0,0,d*ct/4],rough:.3});let f=h.build({ao:0});for(let d of[-1,1])for(let g of[-1,1]){let x=new le(f,vn);x.castShadow=!0,x.position.set(d*1.2,.25,g*.92),x.sx=d,this.wheels.push(x),this.g.add(x)}this.d=-1,this.setStretch(0)}setStretch(t){if(Kt(t-this.d)<.002)return;this.d=t;let e=this.m.geometry.attributes.position,n=this.base,s=e.array,r=te.hw-.3;for(let o=0;o<s.length;o+=3)s[o]=n[o]+t*Ft(n[o]/r,-1,1);e.needsUpdate=!0,this.m.geometry.boundingSphere.radius=3.4+t;for(let o of this.wheels)o.position.x=o.sx*(1.2+t)}};function xu(i){let t=new Nt,e=1.05,n=.62,s=2,r={rough:.85,grain:.18},o=(a,c,l,u)=>{let f=new ci;f.moveTo(-a,0),f.lineTo(a,0);for(let d=0;d<=18;d++)f.lineTo(a-d/18*a*2,s+(d&1?.12:0));f.closePath(),t.add(_e(f,.06,.015,1,1),16240539,{p:[l,0,u],r:[0,c,0],...r})};return o(e,0,0,n),o(e,0,0,-n),o(n,ct/2,e,0),o(n,ct/2,-e,0),t.add(Jt(e*2,.06,n*2,.02,1),15251583,{p:[0,.04,0]}),t.add(_e(fn(.42),.12,.05,3,10),i,{p:[0,1.12,n+.06],rough:.4}),t.add(Jt(e*1.98,.14,.05,.02,1),i,{p:[0,.42,n+.02],rough:.5}),t.mesh({ao:.25})}function Qd(){let i=new Nt;i.add(Jt(2.5,.85,1.5,.14,3),16752061,{p:[0,.43,0],rough:.35}),i.add(_e(un([[-.7,0],[.75,0],[.75,.35],[-.45,1],[-.7,1]],.12),2.3,.07,3,4),16758221,{p:[0,.82,0],r:[0,-ct/2,0],rough:.35});let t=[16769643,9428223,12183942,16777215];for(let a=0;a<3;a++)for(let c=0;c<5;c++)i.add(lt(12),t[(a+c)%4],{p:[-.8+c*.4,1.28+a*.19,.42-a*.32],s:[.135,.09,.12],r:[.5,0,0],rough:.25});i.add(Jt(2.1,.8,.22,.1,3),5005190,{p:[0,2.25,-.3],rough:.25}),i.add(Jt(.3,.5,.2,.05,1),16758221,{p:[0,1.8,-.3]});let e=new ke;e.add(i.mesh({ao:.15}));let n=new Nt().add(Jt(2.2,.5,1.3,.1,2),16767461,{rough:.4}).add(lt(14),16765503,{p:[0,0,.68],s:[.18,.12,.1],rough:.2}).mesh({ao:0});n.position.set(0,.4,.14),e.add(n);let s=[],r=[0,1].map(a=>new Tn({color:a?16769884:3096160})),o=_e(fn(.13),.05,.02,2,6);for(let a=0;a<10;a++){let c=new le(o,r[0]);c.position.set(-.76+a%5*.38,2.42-tp(a/5)*.35,-.16),e.add(c),s.push(c)}return{g:e,drawer:n,lamps:s,mat:r}}var tp=Math.floor,ac=class{constructor(){this.g=new ke;let t=Object.assign([],{smooth:!1});for(let n=0;n<=12;n++)t.push([Y(n/12*ct/2)*1.12,-Zt(n/12*ct/2)*1.12]);t.push([1.16,0],[1.12,.04],[1.03,.03]);for(let n=12;n>=0;n--)t.push([Y(n/12*ct/2)*1.03,-Zt(n/12*ct/2)*1.03]);this.half=[-1,1].map(n=>{let s=new ke,r=new Nt;s.position.set(0,1.14,0);let o=yn(t,40);r.add(o,n<0?16748468:8375802,{p:[0,-1.14,0],r:[0,0,n<0?-ct/2:ct/2],rough:.3,tint:(a,c,l,u,h)=>{Math.hypot(c,l,u)<1.075?a.set(16769658):Y(Math.atan2(c,u)*8)>.55&&a.set(16777215)}});for(let a=0;a<5;a++)r.add(_e(Mo(.17),.06,.025,2,2),16767050,{p:[n*(.35+.26*(a%2)),-1.14+Y(a*1.4-2.2)*.75,1-a%2*.12-Kt(Y(a*1.4-2.2))*.32],r:[-Y(a*1.4-2.2)*.7,n*.4,a],rough:.2});return s.add(r.mesh({ao:0})),s.side=n,this.g.add(s),s});let e=new Nt().add(lt(16),16765503,{p:[0,1.2,0],s:.17,rough:.2}).add(on(.03,.03,3,8),16777215,{p:[0,2.8,0]}).mesh({ao:0});this.g.add(e),this.ropes=[-1,1].map(n=>{let s=new ke,r=new le(new ys(.055,.055,1,10),uv()),o=new le(r.geometry,r.material),a=new ke,c=new Nt;c.add(Qn(.42,.13,12,32),n<0?Rn:Hn,{rough:.3}),c.add(lt(12),16765503,{p:[0,.5,0],s:.14,rough:.2}),a.add(c.mesh({ao:0}));let l=Yr(n<0?Rn:Hn,n<0?1:-1);l.position.set(0,-.15,.32),l.scale.setScalar(1.05),a.add(l);let u=new Nt().add(on(.26,.26,.16,24),16765503,{r:[ct/2,0,0],rough:.25}).mesh({ao:0});return s.add(r,o,a,u),Object.assign(s,{cord:r,link:o,grip:a,wheel:u,side:n,mt:l}),s})}},Jd,uv=()=>Jd||(Jd=new Tn({color:16773852}));function _u(i,t,e){i.position.copy(t).add(e).multiplyScalar(.5);let n=e.clone().sub(t),s=n.length();i.scale.set(1,dt(.001,s),1),i.quaternion.setFromUnitVectors(new L(0,1,0),n.divideScalar(s||1))}function fv(i){let t=new ci,e=[],n=null;for(let c of Zd[i].c)c[0]===0?(n=new ci,n.moveTo(c[1],c[2]),e.push(n)):c[0]===1?n.lineTo(c[1],c[2]):c[0]===2?n.quadraticCurveTo(c[1],c[2],c[3],c[4]):n.bezierCurveTo(c[1],c[2],c[3],c[4],c[5],c[6]);let s=c=>{let l=c.getPoints(6),u=0;for(let h=0;h<l.length;h++){let f=l[(h+1)%l.length];u+=l[h].x*f.y-f.x*l[h].y}return u/2},r=e.map(c=>({q:c,a:s(c)})).sort((c,l)=>Kt(l.a)-Kt(c.a)),o=[],a=Math.sign(r[0].a);for(let c of r)if(Math.sign(c.a)===a)o.push(c.q);else{let l=c.q.getPoint(0);(o.find(h=>{let f=h.getPoints(4).reduce((d,g)=>[Lt(d[0],g.x),Lt(d[1],g.y),dt(d[2],g.x),dt(d[3],g.y)],[1e9,1e9,-1e9,-1e9]);return l.x>f[0]&&l.x<f[2]&&l.y>f[1]&&l.y<f[3]})||o[0]).holes.push(c.q)}return o}function ep(){let i=["\u3075\u305F\u308A\u3067","\u304A\u304B\u3044\u3082\u306E"],t=[[16736147,16753966,4045045,5620058],[16742989,15295391,8222954,3520944,15901212]];return[-1,1].map((e,n)=>{let s=new ke,r=new Nt,o=11.4,a=13.4,c=e*o/2,l=e<0?16752061:9294583,u=e<0?16762070:12576507;r.add(Jt(o,a,.3,.12,2),l,{p:[c,a/2-2.6,0],rough:.45}),r.add(Jt(5,5,.08,.3,4),16775663,{p:[e*3.95,3,.16],rough:.4}),r.add(Jt(4.6,4.6,.08,.24,4),13824507,{p:[e*3.95,3,.2],rough:.12});for(let[v,_]of[[-.9,.7],[.1,.28]])r.add(_e(un([[v,-1.9],[v+_,-1.9],[v+_+1.3,1.9],[v+1.3,1.9]],.08),.02,.005,1,2),15858943,{p:[e*3.95,3,.24],rough:.2});for(let v=0;v<7;v++)r.add(_e(fn(.22),.12,.05,3,7),v&1?16777215:u,{p:[e*(1.2+v),-.25,.2],rough:.4});r.add(Jt(.2,a,.42,.08,2),16777215,{p:[e*.1,a/2-2.6,0],rough:.4});let h=[...i[n]],f=n?.0124:.0145,d=n?1.26:1.46,g=h.length*d;r.add(Jt(g+.5,1.75,.16,.36,5),16775920,{p:[e*(g/2+.55),7.1,.22],rough:.5}),h.forEach((v,_)=>{let b=n?.55+(_+.5)*d:-.55-g+(_+.5)*d,R=7.1+Y(_*2.1+n)*.09;for(let C of fv(v)){let T=_e(C,16,3.2,3,5);T.translate(-50,-36,0),r.add(T,t[n][_],{p:[b,R,.37],s:f,r:[0,0,Y(_*3.3)*.07],rough:.28})}});let x=new Nt;mu(x,c,9.7,1,12,.95,e<0?[16744358,16775924]:[6274544,16775924]),s.add(r.mesh({ao:0}),x.mesh({ao:0,cast:!1}));let p=Yr(e<0?Rn:Hn,e<0?1:-1);p.scale.setScalar(1.7),p.position.set(e*1.25,2.3,.75),s.add(p);let m=new Nt().add(Jt(.5,1.9,.16,.22,4),16765503,{p:[e*.62,2.4,.3],rough:.2}).mesh({ao:0});return s.add(m),s.mt=p,s.side=e,s})}function np(i){let t=new ke,e=new Nt().add(su(28),i,{r:[ct,0,0],s:.95,rough:.25}).add(Qn(.95,.07,10,40),16777215,{r:[ct/2,0,0],rough:.3});for(let s=0;s<5;s++)e.add(_e(Mo(.15),.05,.02,2,2),16777215,{p:[Y(s*1.25-2.5)*.86,-.36,Zt(s*1.25-2.5)*.86],r:[0,s*1.25-2.5,0],rough:.3});let n=new Nt().add(su(28),16775920,{s:.95,rough:.2}).add(lt(14),i,{p:[0,.98,0],s:.13,rough:.3});return t.lo=e.mesh({ao:.15}),t.hi=n.mesh({ao:0}),t.add(t.lo,t.hi),t}var Me=54,ip=39,ns={w:4.7,z0:1.25,z1:4.45},sp=new ts(1,1),yu=[];[[-13,1,12826840,7],[-10,.2,11127204,6.4],[-7,-.8,10408074,5.6]].forEach(([i,t,e,n],s)=>{for(let r=0;r<5;r++)yu.push({row:s,h:e,r:n,ry:4.1+r*7%3*.7,x:Me+(r-2)*6.6+i%3*1.6,y:t-2.2,z:i})});function vu(i,t,e){let n=null,s=-9;for(let l of yu)if(l.row===i){let u=1-((t-l.x)/l.r)**2,h=u>0?l.y+l.ry*Math.sqrt(u):-9;h>s&&(s=h,n=l)}let r=1-((t-n.x)/n.r)**2,o=i===2?.5:1.6,a=Z(o,s-.12,e),c=(a-n.y)/n.ry;return Oe(t,a,n.z+1.4*Math.sqrt(dt(0,r-c*c)))}function rp(i){let t=new ts(64,26,1,24),e=t.attributes.position,n=new Float32Array(e.count*3),s=new qt,r=[[0,16769960],[.24,16762010],[.45,16755124],[.72,13215456],[1,9412576]].map(([x,p])=>[x,new qt(p)]);for(let x=0;x<e.count;x++){let p=Ft((e.getY(x)+9)/20),m=0;for(;m<r.length-2&&p>r[m+1][0];)m++;s.copy(r[m][1]).lerp(r[m+1][1],Yt((p-r[m][0])/(r[m+1][0]-r[m][0]))),n.set([s.r,s.g,s.b],x*3)}t.setAttribute("color",new $e(n,3));let o=x=>new Tn({toneMapped:!1,fog:!1,...x}),a=new le(t,o({vertexColors:!0}));a.position.set(Me,6,-16),i.add(a);let c=new ke;[[3.1,16767392,.35],[2.4,16769708,.55],[1.75,16774095,1]].forEach(([x,p,m],v)=>{let _=new le(new ka(x,48),o({color:p,transparent:m<1,opacity:m}));_.position.z=v*.05,c.add(_)}),c.position.set(Me+5.6,5.4,-15.5),i.add(c);let l=new Nt;for(let[x,p,m]of[[-9,11,1.5],[1.5,12.3,1.15],[11,10.4,1.3]])for(let[v,_,b]of[[-1,0,.8],[0,.25,1.1],[1.1,0,.85],[.3,-.15,1.2]])l.add(lt(16),16770782,{p:[Me+x+v*m,p+_*m,-14.5],s:[b*m,b*.62*m,.4],rough:1});for(let x of yu)l.add(lt(26),x.h,{p:[x.x,x.y,x.z],s:[x.r,x.ry,1.4],rough:1});i.add(l.mesh({ao:0,cast:!1,receive:!1})),l.add(sp,10345341,{p:[Me,0,0],r:[-ct/2,0,0],s:[34,15,1],rough:.95,grain:.3});for(let x=0;x<90;x++){let p=(x*.7548777%1-.5)*20,m=Z(-5,6,x*.5698403%1);if(!(Kt(p)<ns.w+.3&&m>.9&&m<4.8))for(let v=0;v<3;v++)l.add(xe([[0,0,0],[(v-1)*.07,.16,0],[(v-1)*.17,.3+x%3*.06,.02]],[.035,.03,.008],4,5),x%2?7651939:8834924,{p:[Me+p,0,m],rough:.8})}let u=Me-7.4,h=-2.6;l.add(xe([[0,0,0],[.15,1.6,0],[-.1,3.4,.1],[.1,5.2,0]],[.95,.6,.5,.4],14,14),12158304,{p:[u,0,h],rough:.9,grain:.4}),l.add(xe([[0,3.2,0],[1.2,4.3,.3],[2.5,4.9,.5]],[.34,.26,.16],8,10),12158304,{p:[u,0,h],rough:.9,grain:.4});for(let[x,p,m,v,_]of[[-1.9,6,0,1.9,7979877],[.3,7.4,-.4,2.3,8834924],[2.4,6.2,.2,1.8,9558131],[.3,5.7,1.2,1.6,10149498],[-1,7.9,.4,1.5,9558131],[2,7.6,-.2,1.5,7979877]])l.add(lt(22),_,{p:[u+x,p,h+m],s:[v,v*.86,v*.9],rough:.95,grain:.45});for(let x=0;x<26;x++){let p=x*2.4,m=2.6*(x*.618%1),v=6.5+Y(p)*m*.62;l.add(lt(8),x%2?16758733:16777215,{p:[u+.3+Zt(p)*m,v,h+1.95-m*.32],s:[.14,.14,.09],rough:.7})}l.add(on(.34,.36,8.6,18),13079656,{p:[Me-.4,.32,-1.75],r:[0,0,ct/2],rough:.9,grain:.4});for(let x of[-1,1])for(let[p,m,v]of[[.34,15979428,0],[.22,15055749,.012],[.12,15979428,.024]])l.add(on(p,p,.05,18),m,{p:[Me-.4+x*(4.3+v),.32,-1.75],r:[0,0,ct/2],rough:.8});l.add(on(.1,.12,6.2,12),15976341,{p:[Me+7.6,3.1,-2.2],rough:.7}),l.add(lt(14),16764751,{p:[Me+7.6,6.3,-2.2],s:.2,rough:.3});let f=x=>6.1-Y(x*ct)*1.1,d=x=>Z(Me-4.8,Me+7.5,x),g=[];for(let x=0;x<=10;x++)g.push([d(x/10),f(x/10),-2.2]);l.add(xe(g,[.025,.025],40,5),16774890,{rough:.8});for(let x=0;x<15;x++){let p=(x+.5)/15,m=x%2?16775920:x<7.5?Rn:Hn;l.add(_e(un([[-.3,0],[.3,0],[0,-.62]],.06),.05,.02,1,2),m,{p:[d(p),f(p)-.02,-2.18],r:[0,0,-Zt(p*ct)*.28],rough:.8})}return l.add(Jt(.5,11,.5,.1,2),15775356,{p:[ip,5.5,-1.2],rough:.6}),l.add(Jt(.7,.1,7.4,.04,1),16770749,{p:[ip,.03,2.2],rough:.8}),i.add(l.mesh({ao:0,cast:!0})),{sun:c}}var cc=class{constructor(){this.g=new ke,this.g.position.set(Me,.05,0);let t=12,e=8,{w:n,z0:s,z1:r}=ns;this.half=[-1,1].map(o=>{let a=new Nt,c=o<0?[16748466,16760273,16774132]:[7192053,11853563,15923711],l=n/t,u=(r-s)/e;for(let f=0;f<t;f++)for(let d=0;d<e;d++)a.add(sp,c[(f&1)+(d&1)],{p:[o*(f+.5)*l,0,s+(d+.5)*u],r:[-ct/2,0,0],s:[l,u,1],rough:.95,grain:.22});let h=a.mesh({ao:0,cast:!1});return h.frustumCulled=!1,this.g.add(h),h.base=h.geometry.attributes.position.array.slice(),h.side=o,h}),this.k=[-1,-1],this.set(0,.14),this.set(1,.14),this.tabs=[-1,1].map(o=>{let a=new Nt().add(_e(fn(.3),.14,.06,3,8),o<0?Rn:Hn,{r:[-.9,0,0],rough:.5}).mesh({ao:0});return this.g.add(a),a})}set(t,e){if(Kt(e-this.k[t])<.002)return;this.k[t]=e;let n=this.half[t],s=n.geometry.attributes.position,r=s.array,o=n.base,a=n.geometry.attributes.normal,c=a.array,l=(1-e)*.34;for(let u=0;u<r.length;u+=3){let h=Kt(o[u])/ns.w,f=h*6*ct;r[u]=o[u]*e,r[u+1]=(.5-.5*Zt(f))*l;let d=Ft(Y(f)*l*6*ct*.5/(ns.w*dt(.12,e)),-1.6,1.6),g=Math.hypot(d,1);c[u]=-d*n.side/g,c[u+1]=1/g,c[u+2]=0}s.needsUpdate=a.needsUpdate=!0}corner(t,e){return e.set(Me+(t?1:-1)*(ns.w*this.k[t]+.15),.3+(1-this.k[t])*.2,3.7)}},lc=class{constructor(t,e=150){this.n=0,this.cap=e,this.grow=new Float32Array(e);let n=(s,r)=>{let o=new Nt;o.add(xe([[0,0,0],[.03,.3,0],[0,.6,0]],[.03,.025,.025],6,6),6272339,{rough:.7}),o.add(lt(8),7651939,{p:[.13,.2,0],r:[0,0,.6],s:[.15,.035,.07],rough:.7});for(let a=0;a<6;a++){let c=a/6*Te;o.add(lt(9),s,{p:[Zt(c)*.15,.64+Y(c)*.15,.02],r:[0,0,c],s:[.13,.085,.04],rough:.6})}return o.add(lt(10),r,{p:[0,.64,.05],s:[.09,.09,.05],rough:.6}),o.build({ao:.2})};this.im=[[16748466,16769643],[16777215,16761407],[8177400,16773296]].map(([s,r])=>{let o=new Or(n(s,r),vn,e/3);return o.count=0,o.castShadow=!0,o.frustumCulled=!1,t.add(o),o}),this.m=new ve,this.q=new pn,this.e=new an,this.v=new L,this.s=new L}spot(t){let e=(t*.618034+.13)%1,n=(t*.754877+.4)%1;return t%4===0?Oe(Me+(t%8?-1:1)*Z(5.4,7.6,e),0,Z(-.9,-4.2,n)):t%4===1&&t<30?Oe(Me+Z(-5.2,6.6,e),0,Z(-2.6,-4.8,n)):vu(t%5===4?1:2,Me+Z(-6.4,8.4,e),Z(.1,.92,n))}add(t){if(this.n>=this.cap){let n=this.again=((this.again||0)+37)%this.cap;return this.grow[n]=.35,this.spot(n)}let e=this.n++;return this.grow[e]=t?1:.001,this.put(e),this.im.forEach((n,s)=>n.count=Math.ceil((this.n-s)/3)),this.spot(e)}put(t){let e=this.spot(t),n=this.grow[t],s=(n<1?1+Y(n*ct)*.35:1)*Yt(n)*(.95+t*7%5*.09)*(e.z<-5?1.45:1.15);this.m.compose(e,this.q.setFromEuler(this.e.set(-.12,Y(t*9)*.35,Y(t*5)*.12)),this.s.set(s,s,s)),this.im[t%3].setMatrixAt(Math.floor(t/3),this.m),this.im[t%3].instanceMatrix.needsUpdate=!0}step(t){for(let e=0;e<this.n;e++)this.grow[e]<1&&(this.grow[e]=Lt(1,this.grow[e]+t*1.6),this.put(e))}};var op=6,hc=class{constructor(){this.bodies=[],this.g=-15,this.bk={x:0,vx:0,ax:0,d:0,vd:0,on:!0},this.floorHit=null,this.xLim=6.3,this.xMid=0,this.N=0,this.c=[]}add(t){let e=t.sph.length,n=t.s||1,s={x:0,y:0,z:0,vx:0,vy:0,vz:0,qx:0,qy:0,qz:0,qw:1,wx:0,wy:0,wz:0,px:0,py:0,pz:0,rx:0,ry:0,rz:0,n:e,loc:new Float32Array(e*4),off:new Float32Array(e*3),im:1,ii:1,R:0,held:!1,ghost:!1,inB:!1,out:!1,air:!0,still:0,gs:1,hit:0,...t.st},r=0,o=0;for(let c=0;c<e;c++){let l=t.sph[c];for(let u=0;u<4;u++)s.loc[c*4+u]=l[u]*n;r=dt(r,An(l[0]**2+l[1]**2+l[2]**2)*n+l[3]*n),o=dt(o,l[3]*n)}s.R=r,s.r0=o;let a=t.mass||dt(.35,o*o*o*8);return s.im=1/a,s.ii=1/(.45*a*(r*.8)**2),this.bodies.push(s),s}remove(t){let e=this.bodies.indexOf(t);e>=0&&this.bodies.splice(e,1)}step(t){let e=t/op;for(let n=0;n<op;n++)this.sub(e);for(let n of this.bodies)n.hit>0&&(n.hit-=t)}sub(t){let e=this.bodies,n=e.length,s=this.bk;s.d+=s.vd*t;let r=te.hw+s.d;for(let u=0;u<n;u++){let h=e[u];if(h.wdx=h.wdy=h.wdz=0,h.ghost)continue;if(!h.held){h.vy+=this.g*h.gs*t,h.inB&&(h.vx-=Ft(s.ax,-40,40)*.22*t);let d=Li(-(h.inB?.9:.25)*t),g=Li(-(h.inB?3.2:.9)*t);h.vx*=d,h.vz*=d,h.wx*=g,h.wy*=g,h.wz*=g}let f=h.inB?s.vx*t:0;h.x+=f,h.px=h.x,h.py=h.y,h.pz=h.z,h.x+=h.vx*t,h.y+=h.vy*t,h.z+=h.vz*t,this.spin(h,h.wx*t,h.wy*t,h.wz*t),this.place(h)}let o=this.c,a=0,c=(u,h,f,d,g,x,p,m,v,_,b,R,C,T)=>{let I=u.held?0:u.im,X=h&&!h.held?h.im:0,y=0,S=0,B=0,F=0,k=0,J=0,O=0,et=0;I&&(B=m*g-v*d,F=v*f-p*g,k=p*d-m*f,y=u.ii*(B*B+F*F+k*k)),X&&(J=b*g-R*d,O=R*f-_*g,et=_*d-b*f,S=h.ii*(J*J+O*O+et*et));let G=I+X+y+S;if(!G)return;let ut=u.vx+u.wy*v-u.wz*m,pt=u.vy+u.wz*p-u.wx*v,mt=u.vz+u.wx*m-u.wy*p;h&&(ut-=h.vx+h.wy*R-h.wz*b,pt-=h.vy+h.wz*_-h.wx*R,mt-=h.vz+h.wx*b-h.wy*_);let he=ut*f+pt*d+mt*g,jt=Lt(x,.035)/G;I&&(u.x+=f*jt*I,u.y+=d*jt*I,u.z+=g*jt*I,u.wdx+=B*jt*u.ii,u.wdy+=F*jt*u.ii,u.wdz+=k*jt*u.ii),X&&(h.x-=f*jt*X,h.y-=d*jt*X,h.z-=g*jt*X,h.wdx-=J*jt*h.ii,h.wdy-=O*jt*h.ii,h.wdz-=et*jt*h.ii);let W=o[a]||(o[a]={});a++,W.a=u,W.b=h,W.nx=f,W.ny=d,W.nz=g,W.l=jt,W.vn=he,W.fr=C,W.e=T,W.ax=p,W.ay=m,W.az=v,W.bx=_,W.by=b,W.bz=R};for(let u=0;u<n;u++){let h=e[u];if(h.ghost)continue;for(let d=u+1;d<n;d++){let g=e[d];if(g.ghost||h.held&&g.held||h.mate===g&&h.mate)continue;let x=h.x-g.x,p=h.y-g.y,m=h.z-g.z,v=h.R+g.R;if(!(x>v||x<-v||p>v||p<-v||m>v||m<-v||x*x+p*p+m*m>v*v)&&!(h.inB!==g.inB&&(h.inB?g:h).y<te.rim))for(let _=0;_<h.n;_++){let b=h.off[_*3],R=h.off[_*3+1],C=h.off[_*3+2],T=h.loc[_*4+3];for(let I=0;I<g.n;I++){let X=g.off[I*3],y=g.off[I*3+1],S=g.off[I*3+2],B=g.loc[I*4+3],F=h.x+b-g.x-X,k=h.y+R-g.y-y,J=h.z+C-g.z-S,O=T+B,et=F*F+k*k+J*J;if(et>=O*O||et<1e-9)continue;let G=An(et),ut=F/G,pt=k/G,mt=J/G;c(h,g,ut,pt,mt,O-G,b-ut*T,R-pt*T,C-mt*T,X+ut*B,y+pt*B,S+mt*B,.45,.12)}}}if(h.held)continue;let f=this.xLim;for(let d=0;d<h.n;d++){let g=h.off[d*3],x=h.off[d*3+1],p=h.off[d*3+2],m=h.loc[d*4+3],v=h.x+g,_=h.y+x,b=h.z+p;if(h.inB){let R=v-s.x,C=b-oe,T=dt(0,_-te.rim),I=dt(0,te.rim-_),X=dt(.45,r-I*.05-T*.42)-m*.92,y=dt(.4,te.hd-I*.04-T*.36)-m*.92,S=dt(.03,X),B=dt(.03,y);_-m<te.y0&&c(h,null,0,1,0,te.y0-_+m,g,x-m,p,0,0,0,.6,.1),R>S?c(h,null,-1,0,0,R-S,g+m,x,p,0,0,0,.12,.05):R<-S&&c(h,null,1,0,0,-S-R,g-m,x,p,0,0,0,.12,.05),C>B?c(h,null,0,0,-1,C-B,g,x,p+m,0,0,0,.12,.05):C<-B&&c(h,null,0,0,1,-B-C,g,x,p-m,0,0,0,.12,.05)}else{_<m&&(h.air?(h.air=!1,this.floorHit&&this.floorHit(h,-h.vy)):h.vy<-2.4&&h.hit<=0&&(h.hit=.15,this.floorHit&&this.floorHit(h,-h.vy)),c(h,null,0,1,0,m-_,g,x-m,p,0,0,0,.55,.52));let R=v-this.xMid;R>f-m?c(h,null,-1,0,0,R-f+m,g+m,x,p,0,0,0,.1,.4):R<m-f&&c(h,null,1,0,0,m-f-R,g-m,x,p,0,0,0,.1,.4),!h.out&&b-m>1.5&&(h.out=!0),h.out&&b-m<1.42&&c(h,null,0,0,1,1.42-b+m,g,x,p-m,0,0,0,.1,.3),b+m>4.35&&c(h,null,0,0,-1,b+m-4.35,g,x,p+m,0,0,0,.1,.3)}}}let l=1/t;for(let u=0;u<n;u++){let h=e[u];h.ghost||h.held||(h.vx=(h.x-h.px)*l,h.vy=(h.y-h.py)*l,h.vz=(h.z-h.pz)*l,(h.wdx||h.wdy||h.wdz)&&(this.spin(h,h.wdx,h.wdy,h.wdz),h.wx+=h.wdx*l,h.wy+=h.wdy*l,h.wz+=h.wdz*l))}for(let u=0;u<a;u++){let{a:h,b:f,nx:d,ny:g,nz:x,l:p,vn:m,fr:v,e:_,ax:b,ay:R,az:C,bx:T,by:I,bz:X}=o[u],y=h.vx+h.wy*C-h.wz*R,S=h.vy+h.wz*b-h.wx*C,B=h.vz+h.wx*R-h.wy*b;f&&(y-=f.vx+f.wy*X-f.wz*I,S-=f.vy+f.wz*T-f.wx*X,B-=f.vz+f.wx*I-f.wy*T);let F=y*d+S*g+B*x,k=y-F*d,J=S-F*g,O=B-F*x,et=An(k*k+J*J+O*O),G=h.held?0:h.im,ut=f&&!f.held?f.im:0,pt=h.held?0:h.ii,mt=f&&!f.held?f.ii:0,he=m<-1.1?-_*m:0,jt=(he-F)/(G+ut||1);if((!(F>he)||F>dt(he,.6))&&this.kick(h,f,d*jt,g*jt,x*jt,b,R,C,T,I,X,G,ut,0,0),et>1e-5){let W=G+ut+(pt*(b*b+R*R+C*C)+mt*(T*T+I*I+X*X))*.7,nt=Lt(v*p*l,et/W)/et;this.kick(h,f,-k*nt,-J*nt,-O*nt,b,R,C,T,I,X,G,ut,pt,mt)}}for(let u=0;u<n;u++){let h=e[u];if(h.ghost||h.held)continue;let f=An(h.vx*h.vx+h.vy*h.vy+h.vz*h.vz),d=An(h.wx*h.wx+h.wy*h.wy+h.wz*h.wz);if(f>15){let g=15/f;h.vx*=g,h.vy*=g,h.vz*=g}if(d>14){let g=14/d;h.wx*=g,h.wy*=g,h.wz*=g}if(!h.inB&&!h.air&&h.y<h.R+.05){let g=Li(-1.6*t);h.vx*=g,h.vz*=g,h.wx*=g,h.wy*=g,h.wz*=g}if(f<.35&&d<.7){let g=Li(-9*t);h.vx*=g,h.vz*=g,h.wx*=g,h.wy*=g,h.wz*=g}h.x===h.x&&h.y===h.y&&h.qw===h.qw||this.heal(h),h.inB?(h.x=Ft(h.x,s.x-r+.2,s.x+r-.2),h.z=Ft(h.z,oe-te.hd+.2,oe+te.hd-.2),h.y<te.y0+.12&&(h.y=te.y0+.12,h.vy<0&&(h.vy=0))):h.y<.1&&(h.y=.1,h.vy<0&&(h.vy=0))}}heal(t){t.x=this.bk.x,t.y=3,t.z=oe,t.vx=t.vy=t.vz=t.wx=t.wy=t.wz=t.qx=t.qy=t.qz=0,t.qw=1}kick(t,e,n,s,r,o,a,c,l,u,h,f,d,g,x){f&&(t.vx+=n*f,t.vy+=s*f,t.vz+=r*f,g&&(t.wx+=(a*r-c*s)*g,t.wy+=(c*n-o*r)*g,t.wz+=(o*s-a*n)*g)),d&&(e.vx-=n*d,e.vy-=s*d,e.vz-=r*d,x&&(e.wx-=(u*r-h*s)*x,e.wy-=(h*n-l*r)*x,e.wz-=(l*s-u*n)*x))}spin(t,e,n,s){let{qx:r,qy:o,qz:a,qw:c}=t;t.qx+=.5*(e*c+n*a-s*o),t.qy+=.5*(n*c+s*r-e*a),t.qz+=.5*(s*c+e*o-n*r),t.qw+=.5*(-e*r-n*o-s*a);let l=1/An(t.qx**2+t.qy**2+t.qz**2+t.qw**2);t.qx*=l,t.qy*=l,t.qz*=l,t.qw*=l}place(t){let{qx:e,qy:n,qz:s,qw:r,loc:o,off:a}=t,c=1-2*(n*n+s*s),l=2*(e*n-r*s),u=2*(e*s+r*n),h=2*(e*n+r*s),f=1-2*(e*e+s*s),d=2*(n*s-r*e),g=2*(e*s-r*n),x=2*(n*s+r*e),p=1-2*(e*e+n*n);for(let m=0;m<t.n;m++){let v=o[m*4],_=o[m*4+1],b=o[m*4+2];a[m*3]=c*v+l*_+u*b,a[m*3+1]=h*v+f*_+d*b,a[m*3+2]=g*v+x*_+p*b}}};var ap=new ve,dv=new pn,pv=new L,mv=new L,cp=new an,lp=new qt,hp=new ve().makeScale(0,0,0),bu=[16740255,16765503,5818623,9429867,12618751,16751949,16777215],tr=class{constructor(t,e,n,s){this.im=new Or(e,n,s),this.im.instanceMatrix.setUsage(yd),this.im.frustumCulled=!1,this.im.setColorAt(0,lp.set(16777215)),this.a=[],this.n=s,this.i=0,this.live=0;for(let r=0;r<s;r++)this.a.push({t:0}),this.im.setMatrixAt(r,hp);t.add(this.im)}spawn(t){let e=this.i;this.i=(e+1)%this.n,this.a[e]=Object.assign({x:0,y:0,z:0,vx:0,vy:0,vz:0,g:-9,drag:1.2,s:.2,life:1,t:1,a:ot(Te),b:ot(Te),c:ot(Te),wa:ot(-7,7),wb:ot(-7,7),wc:ot(-7,7),flat:!1,grow:0},t),this.a[e].t=this.a[e].life,this.im.setColorAt(e,lp.set(t.col||16777215).multiplyScalar(t.dim||1)),this.im.instanceColor.needsUpdate=!0}step(t){let e=0;for(let n=0;n<this.n;n++){let s=this.a[n];if(s.t<=0)continue;if(s.t-=t,s.t<=0){this.im.setMatrixAt(n,hp),e++;continue}e++;let r=Li(-s.drag*t);s.vx*=r,s.vy=s.vy*r+s.g*t,s.vz*=r,s.x+=s.vx*t,s.y+=s.vy*t,s.z+=s.vz*t,s.floor!==void 0&&s.y<s.floor&&(s.y=s.floor,s.vx=s.vz=s.vy=0,s.wa=s.wb=s.wc=0,s.a=ct/2,s.b=0),s.a+=s.wa*t,s.b+=s.wb*t,s.c+=s.wc*t;let o=s.t/s.life,a=s.s*(s.grow?1+(1-o)*s.grow:1)*Lt(1,o*4)*Lt(1,(1-o)*12+.25);ap.compose(pv.set(s.x,s.y,s.z),dv.setFromEuler(s.flat?cp.set(-.2,0,s.c):cp.set(s.a,s.b,s.c)),mv.set(a,a,a)),this.im.setMatrixAt(n,ap)}this.im.visible=e>0,e&&(this.im.instanceMatrix.needsUpdate=!0)}},uc=class{constructor(t){let e=(s={})=>new Tn({color:16777215,...s}),n=new yi(1,.62,.06);this.conf=new tr(t,n,e(),340),this.star=new tr(t,_e(Mo(1),.3,.12,1,1),e(),100),this.heart=new tr(t,_e(fn(.8),.35,.14,2,5),e(),40),this.puff=new tr(t,new es(1,10,8),new Zs({color:16777215,emissive:10066329}),70),this.ring=new tr(t,new vs(1,.045,8,44),e({transparent:!0,opacity:.8,depthTest:!1}),32),this.ring.im.renderOrder=20,this.all=[this.conf,this.star,this.heart,this.puff,this.ring]}step(t){for(let e of this.all)e.step(t)}stars(t,e,n,s=6,r,o=4){for(let a=0;a<s;a++){let c=a/s*Te+ot(.5);this.star.spawn({x:t,y:e,z:n+.3,vx:Zt(c)*o*ot(.7,1.2),vy:Y(c)*o*ot(.7,1.2)+1,vz:ot(0,1.5),g:-4,drag:3,s:ot(.11,.2),life:ot(.5,.85),flat:!0,col:r||jn([16765503,16773280,16752064])})}}hearts(t,e,n,s=5,r=16740255){for(let o=0;o<s;o++)this.heart.spawn({x:t+ot(-.5,.5),y:e,z:n+.4,vx:ot(-1.4,1.4),vy:ot(1.5,3.4),g:.6,drag:1.6,s:ot(.12,.22),life:ot(.9,1.5),flat:!0,wc:ot(-1,1),c:ot(-.4,.4),col:r})}dust(t,e,n,s=5,r=1){for(let o=0;o<s;o++)this.puff.spawn({x:t+ot(-.2,.2),y:e+.08,z:n+ot(-.1,.2),vx:ot(-2.2,2.2)*r,vy:ot(.2,1.2)*r,vz:ot(-.5,1)*r,g:.4,drag:4,s:ot(.08,.17)*r,life:ot(.3,.55),col:16774122})}confetti(t,e,n,s=60,r=7,o){for(let a=0;a<s;a++){let c=ot(Te),l=r*ot(.25,1);this.conf.spawn({x:t,y:e,z:n,vx:Zt(c)*l,vy:Y(c)*l*.8+r*.35,vz:ot(-.2,.7)*r*.6,g:-5.5,drag:1.5,s:ot(.12,.22),life:ot(2,3.8),col:jn(bu),dim:ot(.82,1),floor:o})}}halo(t,e,n,s,r=.4,o=1.6,a=.45){this.ring.spawn({x:t,y:e,z:n,g:0,drag:0,s:r,life:a,grow:o,flat:!0,wc:0,col:s})}rainbow(t,e,n){[16740255,16757311,16770906,8380538,5818623,12159999].forEach((s,r)=>this.halo(t,e,n-r*.01,s,.7-r*.055,2.2,.62))}};var Ge=i=>440*tu(2,(i-69)/12),up=[65,67,69,72,74,77,79,81,84,86,89,91,93,96,98,101],li=i=>up[Ft(Kn(i),0,up.length-1)],gv=116,xv=60/gv/2,_v={F:[41,[65,69,72]],Dm:[38,[65,69,74]],Bb:[46,[65,70,74]],C:[36,[64,67,72]],Am:[45,[64,69,72]],Gm:[43,[62,67,70]],C7:[36,[64,70,72]],A7:[45,[61,67,69]]},yv=["F","Dm","Bb","C","F","A7","Dm","C7","Bb","C","Am","Dm","Gm","C7","F","C7"],fp=[[72,0,74,72,69,0,72,0],[77,0,74,0,69,0,0,0],[70,0,74,70,65,0,70,0],[72,0,67,0,64,0,0,0],[72,0,74,72,77,0,81,0],[79,0,76,0,73,0,0,0],[74,77,0,74,72,0,69,0],[70,0,67,0,72,0,0,0],[74,0,74,77,74,0,70,0],[76,0,76,79,76,0,72,0],[81,0,79,0,76,0,72,0],[77,0,74,0,69,0,0,0],[70,0,74,0,79,0,77,0],[76,0,72,0,70,0,67,0],[69,0,72,0,77,0,0,0],[0,0,0,0,72,74,76,0]],Mu=class{constructor(){this.ctx=null,this.level=0,this.mode="shop",this.log=null,this.last={}}unlock(){if(!this.ctx){let t=window.AudioContext||window.webkitAudioContext;if(!t)return;try{this.ctx=new t({latencyHint:"interactive"})}catch{return}this.build()}this.ctx.state!=="running"&&!document.hidden&&this.ctx.resume().catch(()=>{})}build(){let t=this.ctx;this.out=t.createGain(),this.out.gain.value=1.35;let e=t.createDynamicsCompressor();e.threshold.value=-16,e.ratio.value=5,e.attack.value=.004,e.release.value=.18,this.out.connect(e).connect(t.destination),this.end=e,this.sfx=t.createGain(),this.sfx.gain.value=.9,this.sfx.connect(this.out),this.bgm=t.createGain(),this.bgm.gain.value=.27,this.bgm.connect(this.out);let n=Kn(t.sampleRate*1.1),s=t.createBuffer(2,n,t.sampleRate);for(let c=0;c<2;c++){let l=s.getChannelData(c),u=0;for(let h=0;h<n;h++)u+=(Math.random()*2-1-u)*(.75-.6*(h/n)),l[h]=u*Li(-5.2*h/n)*Lt(1,h/300)}this.rev=t.createConvolver(),this.rev.buffer=s;let r=t.createGain();r.gain.value=.5,this.rev.connect(r).connect(this.out);let o=t.createBuffer(1,t.sampleRate,t.sampleRate),a=o.getChannelData(0);for(let c=0;c<a.length;c++)a[c]=Math.random()*2-1;this.noise=o,this.next=t.currentTime+.1,this.pos=0}ok(t,e){if(this.log&&this.log.push(t),!this.ctx||this.ctx.state!=="running")return!1;let n=this.ctx.currentTime;return e&&n-(this.last[t]||-9)<e?!1:(this.last[t]=n,!0)}tone(t,e,n,s,{type:r="sine",to:o=0,wet:a=.2,att:c=.003,bus:l=this.sfx,pan:u=0,curve:h=0}={}){if(t>15e3)return null;let f=this.ctx,d=f.createOscillator(),g=f.createGain();d.type=r,d.frequency.setValueAtTime(t,e),o&&d.frequency.exponentialRampToValueAtTime(dt(20,o),e+(h||n)),g.gain.setValueAtTime(1e-4,e),g.gain.exponentialRampToValueAtTime(s,e+c),g.gain.exponentialRampToValueAtTime(1e-4,e+n),d.connect(g);let x=g;if(u&&f.createStereoPanner){let p=f.createStereoPanner();p.pan.value=Ft(u,-.8,.8),g.connect(p),x=p}if(x.connect(l),a){let p=f.createGain();p.gain.value=a,x.connect(p).connect(this.rev)}return d.start(e),d.stop(e+n+.02),d}hiss(t,e,n,s,{q:r=1,to:o=0,type:a="bandpass",bus:c=this.sfx,wet:l=.1}={}){let u=this.ctx,h=u.createBufferSource(),f=u.createBiquadFilter(),d=u.createGain();if(h.buffer=this.noise,h.loop=!0,f.type=a,f.Q.value=r,f.frequency.setValueAtTime(s,t),o&&f.frequency.exponentialRampToValueAtTime(o,t+e),d.gain.setValueAtTime(1e-4,t),d.gain.exponentialRampToValueAtTime(n,t+Lt(.01,e*.3)),d.gain.exponentialRampToValueAtTime(1e-4,t+e),h.connect(f).connect(d).connect(c),l){let g=u.createGain();g.gain.value=l,d.connect(g).connect(this.rev)}h.start(t,ot(.8)),h.stop(t+e+.02)}marimba(t,e,n=.3,s={}){let r=Ge(t);this.tone(r,e,.55,n,{wet:.25,...s}),this.tone(r*3.93,e,.12,n*.32,{wet:.1,...s}),this.tone(r*9.2,e,.03,n*.14,{wet:0,...s})}bell(t,e,n=.2,s={}){let r=Ge(t);this.tone(r,e,1.1,n,{wet:.5,...s}),this.tone(r*2.756,e,.6,n*.4,{wet:.4,...s}),this.tone(r*5.4,e,.2,n*.2,{wet:.3,...s})}touch(t){if(this.ok("touch",.03)){let e=this.ctx.currentTime;this.tone(520,e,.07,.16,{to:760,pan:t})}}pickup(t,e){if(this.ok("pickup")){let n=this.ctx.currentTime;this.tone(300,n,.13,.2,{to:640,pan:e}),this.marimba(li(t%7+2),n+.02,.24,{pan:e})}}toss(t){if(this.ok("toss",.03)){let e=this.ctx.currentTime;this.hiss(e,.2,.12,900,{to:2400,q:1.4}),this.tone(420,e,.18,.12,{to:980,pan:t})}}bump(t,e){if(this.ok("bump",.05)){let n=this.ctx.currentTime,s=Ft(t/9);this.tone(170+ot(40),n,.12,.1+.22*s,{to:90,pan:e,wet:.08}),this.hiss(n,.05,.05+.09*s,700,{q:.8})}}catch(t,e){if(!this.ok("catch"))return;let n=this.ctx.currentTime,s=4+Lt(9,t);this.marimba(li(s),n,.36,{pan:e}),this.bell(li(s+2),n+.07,.17,{pan:e}),this.hiss(n+.02,.25,.05,6500,{q:.7})}scoop(t){if(this.ok("scoop")){let e=this.ctx.currentTime;this.marimba(li(3+Kn(ot(3))),e,.26,{pan:t}),this.tone(200,e,.1,.14,{to:120})}}boing(t){if(this.ok("boing",.08)){let e=this.ctx.currentTime;for(let n=0;n<4;n++)this.tone(190+n*22,e+n*.075,.11,.2/(1+n*.6),{to:330+n*26,type:"triangle",pan:t})}}stretch(t,e,n){if(!this.ok("stretch"+e,.07))return;let s=this.ctx.currentTime;this.tone(220+520*t,s,.1,.07+.08*t,{to:240+560*t,type:"triangle",pan:n,wet:.1})}split(t){if(!this.ok("split"))return;let e=this.ctx.currentTime;this.tone(260,e,.09,.42,{to:1250,pan:t}),this.hiss(e,.07,.24,1500,{q:.7}),[77,81,84,89].forEach((n,s)=>this.bell(n,e+.07+s*.055,.16,{pan:(s%2?1:-1)*.5}))}bigLand(){if(!this.ok("bigLand"))return;let t=this.ctx.currentTime;this.tone(130,t,.5,.6,{to:42,wet:.3}),this.hiss(t,.3,.3,300,{q:.5,type:"lowpass"}),[65,69,72,77,81,84].forEach((e,n)=>this.marimba(e,t+.12+n*.06,.26))}wobble(t){if(this.ok("wobble",.1)){let e=this.ctx.currentTime;[0,.11,.22].forEach((n,s)=>this.tone(150+s*12,e+n,.14,.22,{to:110,type:"triangle",pan:t}))}}friend(t,e){if(this.ok("friend")){let n=this.ctx.currentTime,s=6+t%4;[s,s+2,s+1].forEach((r,o)=>this.tone(Ge(li(r)),n+o*.09,.13,.18,{type:"triangle",to:Ge(li(r))*1.05,pan:e}))}}yip(t){if(this.ok("yip",.35)){let e=this.ctx.currentTime;for(let n of[0,.15])this.tone(520,e+n,.1,.17,{type:"triangle",to:860,curve:.04,pan:t}),this.hiss(e+n,.05,.05,1300,{q:2})}}door(){if(this.ok("door",.2)){let t=this.ctx.currentTime;this.hiss(t,.7,.1,500,{to:1300,q:.9})}}chime(t){if(this.ok("chime")){let e=this.ctx.currentTime;(t?[81,77,79,72,84]:[81,77]).forEach((n,s)=>this.bell(n,e+s*.17,.2))}}full(){if(this.ok("full")){let t=this.ctx.currentTime;[65,69,72,77].forEach((e,n)=>{this.marimba(e,t+n*.09,.3),this.bell(e+12,t+n*.09,.12)}),[77,81,84].forEach(e=>this.bell(e,t+.42,.16))}}beep(t,e,n){if(!this.ok(n?"chord":"beep"))return;let s=this.ctx.currentTime,r=li(3+t%12);this.tone(Ge(r+12),s,.09,.1,{type:"square",wet:.15,pan:e}),this.marimba(r,s,.3,{pan:e}),n&&(this.bell(r+4,s,.2,{pan:-e}),this.bell(r+7,s+.03,.2),this.bell(r+12,s+.06,.16))}bag(t){if(this.ok("bag",.04)){let e=this.ctx.currentTime;this.hiss(e,.09,.08,2600,{q:.6}),this.tone(150,e,.08,.14,{to:90,pan:t})}}drawer(){if(this.ok("drawer")){let t=this.ctx.currentTime;this.hiss(t,.12,.16,1800),this.bell(93,t+.05,.26),this.bell(98,t+.05,.2);for(let e=0;e<6;e++)this.tone(Ge(96+e%3*3),t+.16+e*.05,.1,.06,{type:"triangle"})}}creak(t,e){if(this.ok("creak",.09)){let n=this.ctx.currentTime;this.tone(260+260*t,n,.08,.1,{type:"triangle",to:300+300*t,pan:e}),this.hiss(n,.05,.05,900+900*t,{q:3})}}burst(t){if(!this.ok(t?"burstBig":"burst"))return;let e=this.ctx.currentTime;this.hiss(e,.5,.45,900,{to:5200,q:.4}),this.tone(180,e,.4,.5,{to:55}),(t?[65,69,72,77,81,84,89,93,96]:[69,72,77,81,84]).forEach((s,r)=>this.bell(s,e+.05+r*.055,.2,{pan:(r%3-1)*.5})),t&&[[65,72,77,81],[70,74,77,82],[72,76,79,84],[77,81,84,89]].forEach((s,r)=>s.forEach(o=>{this.tone(Ge(o),e+.62+r*.26,r===3?1.3:.3,.1,{type:"triangle",wet:.4,att:.012}),this.tone(Ge(o)*1.004,e+.62+r*.26,r===3?1.3:.28,.045,{type:"sawtooth",wet:.3,att:.012})}))}pop(){if(this.ok("pop")){let t=this.ctx.currentTime;this.tone(320,t,.08,.4,{to:1500}),this.hiss(t,.05,.2,2e3,{q:.6}),[84,89,93].forEach((e,n)=>this.bell(e,t+.05+n*.07,.17))}}hello(t){if(this.ok("hello")){let e=this.ctx.currentTime,n=[5,4,6,3,7][t%5];[n,n+2,n+4,n+2,n+5].forEach((s,r)=>{this.tone(Ge(li(s)),e+r*.13,.17,.17,{type:"triangle",to:Ge(li(s))*1.03}),this.bell(li(s)+12,e+r*.13,.05)})}}roll(){if(this.ok("roll")){let t=this.ctx.currentTime;for(let e=0;e<16;e++)this.hiss(t+e*.045,.05,.05+e*.008,1400,{q:.8})}}blind(t,e){if(this.ok("blind",.08)){let n=this.ctx.currentTime;for(let s=0;s<7;s++)this.hiss(n+s*.035,.04,.09,t?900+s*260:2500-s*230,{q:1.6});this.tone(t?260:420,n,.24,.1,{to:t?540:240,type:"triangle",pan:e})}}allOpen(){if(this.ok("allOpen")){let t=this.ctx.currentTime;[65,69,72,77,81,84,89].forEach((e,n)=>{this.marimba(e,t+n*.06,.28),this.bell(e+12,t+n*.06+.03,.1)}),this.hiss(t,.45,.12,700,{to:3200,q:.8})}}turn(t,e){if(this.ok("turn")){let n=this.ctx.currentTime+.06,s=li(3+t);e<0?this.marimba(s,n,.34,{pan:e}):this.bell(s,n,.26,{pan:e})}}wish(t){if(this.ok("wish")){let e=this.ctx.currentTime;[79,84].forEach((n,s)=>this.tone(Ge(n),e+s*.14,.2,.13,{type:"triangle",to:Ge(n)*1.06,pan:t,wet:.4}))}}granted(t){if(this.ok("granted")){let e=this.ctx.currentTime;[72,77,81,84,89].forEach((n,s)=>{this.bell(n,e+s*.075,.18,{pan:t}),this.tone(Ge(n),e+s*.075,.16,.12,{type:"triangle",to:Ge(n)*1.05})})}}flap(t){if(this.ok("flap")){let e=this.ctx.currentTime;this.hiss(e,.28,.3,500,{to:1900,q:.6}),this.hiss(e+.16,.12,.2,380,{q:.7}),this.marimba(72,e+.1,.24,{pan:t})}}chord(){if(this.ok("clothChord")){let t=this.ctx.currentTime;[65,72,77,81,84].forEach((e,n)=>{this.bell(e,t+n*.05,.18),this.tone(Ge(e),t+.05,.9,.08,{type:"triangle",wet:.4,att:.02})})}}munch(t,e){if(this.ok("munch",.04)){let n=this.ctx.currentTime;this.hiss(n,.07,.3,1100+t%3*330,{q:1.1}),this.hiss(n+.05,.05,.16,700,{q:1.4}),this.tone(210+t%3*40,n,.08,.16,{to:130,pan:e})}}yum(t){if(this.ok("yum")){let e=this.ctx.currentTime;[77,81,84,81,89].forEach((n,s)=>this.tone(Ge(n),e+s*.09,.15,.16,{type:"triangle",to:Ge(n)*1.04,pan:t,wet:.3}))}}bloom(t){if(this.ok("bloom",.05)){let e=this.ctx.currentTime,n=li(4+t%10);this.bell(n+12,e,.13),this.tone(Ge(n),e,.22,.1,{to:Ge(n+12),type:"sine",wet:.4})}}thanks(){if(this.ok("thanks")){let t=this.ctx.currentTime;[[70,74,77],[72,76,79],[77,81,84,89]].forEach((e,n)=>e.forEach((s,r)=>{this.bell(s,t+n*.34+r*.03,.15),this.tone(Ge(s),t+n*.34,n===2?1.6:.34,.09,{type:"triangle",wet:.4,att:.02})}))}}music(){let t=this.ctx;if(!(!t||t.state!=="running"))for(this.next<t.currentTime-.3&&(this.next=t.currentTime+.05);this.next<t.currentTime+.24;){this.beat(this.pos,this.next);let e=this.pos&1?.88:1.12;this.next+=xv*e,this.pos=(this.pos+1)%128}}beat(t,e){let n=t>>3,s=t&7,[r,o]=_v[yv[n]],a={bus:this.bgm,wet:.16},c=this.level,l=this.mode==="reg";if(this.mode==="eve"){if(s===0)for(let d of o)this.tone(Ge(d),e,1.9,.13,{...a,type:"triangle",att:.12,wet:.3});(s===0||s===4)&&this.tone(Ge(r+(s?7:0)+(r<40?12:0)),e,.6,.34,{...a,wet:.05});let f=fp[n][s];f&&this.marimba(f-(c>1?0:12),e,.26,{...a,wet:.4}),c>0&&f&&s%4===0&&this.bell(f,e,.09,{...a,wet:.5}),c>2&&s&1&&this.tone(Ge(o[(s>>1)%3]+12),e,.14,.06,{...a,wet:.4});return}if((s===0||s===4)&&this.tone(Ge(r+(s?7:0)+(r<40?12:0)),e,.34,.42,{...a,type:"triangle",wet:.03}),s===2||s===6)for(let f of o)this.tone(Ge(f),e,.16,.12,{...a,type:"triangle"});((s&1)===0||c>1)&&this.hiss(e,.035,s%4===2?.11:.045,7800,{bus:this.bgm,q:.6,wet:0,type:"highpass"}),c>0&&s%4===0&&this.tone(120,e,.12,.4,{...a,to:55,wet:0}),c>1&&s%4===2&&this.hiss(e,.09,.16,1900,{bus:this.bgm,q:.7,wet:.2});let h=fp[n][s];h&&!l&&this.marimba(h,e,.34,a),c>1&&h&&!l&&s%2===0&&this.bell(h+12,e,.08,a),(c>2||l)&&s&1&&this.tone(Ge(o[(s>>1)%3]+12),e,.12,.07,{...a,wet:.35})}hush(t){this.ctx&&(t?this.ctx.suspend().catch(()=>{}):this.ctx.resume().catch(()=>{}))}},st=new Mu;var pe=new Fr;pe.background=new qt(16770796);var wi=new Un(28,1.4,1,90),ii=new Pa({antialias:!0,powerPreference:"high-performance"});document.body.appendChild(ii.domElement);ii.toneMapping=kh;ii.toneMappingExposure=1.02;ii.shadowMap.enabled=!0;ii.shadowMap.type=zh;pe.environment=Yd(ii);pe.environmentIntensity=.62;var er=new Ya(16777215,16770014,.62);pe.add(er);var Wn=new Za(16774632,2.35);Wn.castShadow=!0;Wn.shadow.mapSize.set(2048,2048);Object.assign(Wn.shadow.camera,{left:-10.5,right:10.5,top:8.5,bottom:-7,near:4,far:36});Wn.shadow.normalBias=.035;Wn.shadow.bias=-3e-4;Wn.shadow.radius=3.2;pe.add(Wn,Wn.target);var Fu=ru(.28),Ep=ru(.12),{belt:vv}=$d(pe);rp(pe);var Bi=new cc,nr=new lc(pe);pe.add(Bi.g);var Ht=new uc(pe),Ut=new hc,bn=new oc;pe.add(bn.g);var ni=ep();ni.forEach(i=>{i.position.set(0,0,6.1),i.open=0,i.shake=new je(0,260,9),pe.add(i)});var Zr=["bunny","bear"].map((i,t)=>{let e=new ws(i,2.05);return e.root.position.set(ni[t].side*3.7,.75,.75),ni[t].add(e.root),e}),bt=new ws("puppy",1.02);pe.add(bt.root);var Fn=new ws("sheep",1.95);Fn.root.position.set(fe,1.35,-.15);pe.add(Fn.root);var zi=Qd();zi.g.position.set(fe+4.4,2,.05);zi.g.scale.setScalar(.95);pe.add(zi.g);var is=[xu(Rn),xu(Hn)];is.forEach((i,t)=>{i.position.set(fe+(t?5.2:-5.2),.12,5),i.rotation.y=t?-.12:.12,i.sq=new je(0,240,10),i.in=[],pe.add(i)});var Rs=new Nt().add(Jt(13,1,1.05,.1,2),16765149,{rough:.45}).add(Jt(13.05,.16,1.1,.07,2),16777215,{p:[0,.45,0],rough:.4}).mesh({ao:.2});Rs.position.set(fe,1.4,1.62);Rs.visible=!1;pe.add(Rs);var gn=new ac;pe.add(gn.g,...gn.ropes);var Nn=[Yr(Rn,1),Yr(Hn,-1)];Nn.forEach(i=>{i.visible=!1,i.castShadow=!1,i.scale.setScalar(1.15),pe.add(i)});var bv=[{sun:16772294,si:2.3,sky:16775920,low:16769231,hi:.7,bg:16773338,env:.62,x:-8.6,y:13},{sun:16774632,si:2.35,sky:16777215,low:16770014,hi:.62,bg:16770796,env:.62,x:-6.5,y:15},{sun:16761996,si:2.3,sky:16769e3,low:16764840,hi:.72,bg:16763316,env:.5,x:7.5,y:11.5}],Jr={x:-6.5,y:15};function Ec(i,t=0){let e=bv[i],n={sun:Wn.color.clone(),sky:er.color.clone(),low:er.groundColor.clone(),bg:pe.background.clone(),si:Wn.intensity,hi:er.intensity,env:pe.environmentIntensity,x:Jr.x,y:Jr.y},s=r=>{Wn.color.copy(n.sun).lerp(fc.set(e.sun),r),er.color.copy(n.sky).lerp(fc.set(e.sky),r),er.groundColor.copy(n.low).lerp(fc.set(e.low),r),pe.background.copy(n.bg).lerp(fc.set(e.bg),r),Wn.intensity=Z(n.si,e.si,r),er.intensity=Z(n.hi,e.hi,r),pe.environmentIntensity=Z(n.env,e.env,r),Jr.x=Z(n.x,e.x,r),Jr.y=Z(n.y,e.y,r)};t?Bt(t,s,{ease:Yt}):s(1)}var fc=new qt,Vt={x:0,zoom:1.3,y:3.95,shake:0,w:1,h:1},Cu=.225;function Tp(){let i=Vt.w/Vt.h,t=Math.tan(wi.fov*ct/360),e=dt(10.1/2/t,14.2/2/(t*i))*Vt.zoom,n=Vt.shake*Y(ae*61)*.12,s=Vt.shake*Zt(ae*53)*.12;wi.position.set(Vt.x+n,Vt.y+Y(Cu)*e+s,1.3+Zt(Cu)*e),wi.lookAt(Vt.x+n,Vt.y+s,1.3),wi.updateMatrixWorld(),Wn.position.set(Vt.x+Jr.x,Jr.y,13.5),Wn.target.position.set(Vt.x,3.2,.5)}var Ao=1,Ru=9;function Co(){Vt.w=window.innerWidth,Vt.h=window.innerHeight,Ao=Lt(window.devicePixelRatio||1,2,An(43e5/(Vt.w*Vt.h)),Ru),ii.setPixelRatio(Ao),ii.setSize(Vt.w,Vt.h),wi.aspect=Vt.w/Vt.h,wi.updateProjectionMatrix()}var dp=new Ja,pp=new at,mp=new gi(new L(0,0,1),0),gp=new L,dc=new L;function We(i,t,e){return pp.set(i/Vt.w*2-1,1-t/Vt.h*2),dp.setFromCamera(pp,wi),mp.constant=-e,dp.ray.intersectPlane(mp,gp)||gp}function sr(i,t,e){return dc.set(i,t,e).project(wi),dc.set((dc.x*.5+.5)*Vt.w,(.5-dc.y*.5)*Vt.h,0)}var Tc=()=>Lt(Vt.h/10.1,Vt.w/14.2),de=i=>Ft((i-Vt.x)/7,-1,1),ae=0,Rt="door",Ai=0,P={trip:0,fill:0,cap:8,order:[],first:null,last:null,air:0,combo:0,comboT:0,ev:{},rest:[],born:1,turn:0,turnSide:-1,turnT:-9,first1:0,blinds:0,day:[],eaten:0,splits:0,stretches:0,bigs:0,lifts:0,chords:0,bursts2:0,helped:0,duoT:99,idle:0,noHold:9,showerT:0},Be=[],rr=[],be=[],ze=new Map,Mn=i=>{Rt=i,Ai=0,P.idle=0,Si()},Ac=()=>P.duoT<16,Se=i=>{P.ev[i]=(P.ev[i]||0)+1},or=class{constructor(t,e="whole"){this.name=t,this.half=e==="half",this.big=e==="big",this.def=this.big?ic[t]:mn[t],this.mesh=new le(this.big?sc(t):Cn(t,this.half),vn),this.mesh.castShadow=this.mesh.receiveShadow=!0,this.sq=new je(0,300,13),this.size=1,this.state="shelf",this.age=0,this.ptr=null,pe.add(this.mesh),Be.push(this)}get weight(){return this.big?3:this.half?.6:1}body(){if(!this.b){let t=this.big?[[0,0,0,.95]]:this.def.sph;this.b=Ut.add({sph:t,s:this.half?.78:1,mass:this.big?5:0}),this.b.good=this;let e=this.mesh;Object.assign(this.b,{x:e.position.x,y:e.position.y,z:e.position.z,qx:e.quaternion.x,qy:e.quaternion.y,qz:e.quaternion.z,qw:e.quaternion.w}),Ut.place(this.b)}return this.b}drop(){this.b&&Ut.remove(this.b),this.b=null}kill(){this.drop(),this.mesh.removeFromParent();let t=Be.indexOf(this);t>=0&&Be.splice(t,1)}glow(t){this.mesh.material=t?Fu:this.sparkle||this.slot&&this.slot.cup!==void 0?Ep:vn}},ki=gu.map(i=>({...i,name:null,front:null,stock:[],wait:0})),Vi=Fi.map(i=>({...i,name:null,front:null,wait:0})),Is=Fi.map((i,t)=>{let e=new rc(t);return pe.add(e.g),e}),Ou=(i,t)=>i.rotation.set(t.tilt||0,t.turn||0,t.lean||0);function Mv(i){let t;if(i)t=["berry","donut","apple","cake","banana","milk","carrot","bread","orange","onigiri"];else{let n={};for(let r of vo([...qr]))(n[mn[r].kin]||=[]).push(r);let s=Object.values(n).map(r=>r.pop());t=vo([...s,...vo(Object.values(n).flat()).slice(0,10-s.length)])}ki.forEach((n,s)=>{n.front&&(n.front.kill(),n.front=null),n.stock.forEach(o=>o.removeFromParent()),n.name=t[s];let r=mn[n.name];n.stock=[-.52,.52].map(o=>{let a=new le(Cn(n.name,!1),vn);return a.position.set(n.x+o,n.y+r.bot,-.42),Ou(a,r),a.castShadow=a.receiveShadow=!0,a.scale.setScalar(.92),pe.add(a),a}),Ro(n,i?0:.2+s*.05)});let e=i?["pudding","corn","cheese","grapes","broccoli"]:vo(qr.filter(n=>!t.includes(n)));Vi.forEach((n,s)=>{n.front&&(n.front.kill(),n.front=null),n.name=e[s],Ro(n,.1)})}function Ro(i,t=0){let e=new or(i.name),n=e.def;e.slot=i,i.front=e,e.home=Oe(i.x,i.y+n.bot,i.z),e.mesh.position.set(i.x,i.y+n.bot,-.5),Ou(e.mesh,n),e.glow(!1),e.ready=!1,e.size=.01,Bt(.34,s=>{e.size=Z(.4,1,s),e.state==="shelf"&&(e.mesh.position.z=Z(-.5,i.z,Lt(1,s)))},{delay:t,ease:$s,done:()=>e.ready=!0})}function Cc(i){i.slot&&(i.slot.front=null,i.slot.wait=.45,i.slot=null)}function ir(i,t){i.state="held",i.ptr=t,i.heldT=0,i.moved=!i.slot,i.glow(!0),i.sq.v-=5,t.kind="item",t.obj=i;let e=i.body();e.held=!0,e.ghost=!1,e.vx=e.vy=e.vz=0,st.pickup(i.def.note,de(e.x))}function yc(i){let t=i.body(),e=1.22,n=.62,s=Ut.g*n;Se("toss"),Cc(i),i.state="free",i.ptr=null,i.glow(!1),t.held=!1,t.air=!0,t.gs=n,t.out=t.z-t.R>1.5,t.vx=Ft(-t.x*.06+ot(-.35,.35),-.8,.8),t.vz=(oe-t.z)/e,t.vy=(1.9-t.y-.5*s*e*e)/e,t.wx=ot(-3,3),t.wy=ot(-2,2),t.wz=ot(-3.4,3.4),st.toss(de(t.x))}function Sv(i,t,e){if(i.state!=="held")return;if(i.slot&&!i.moved){yc(i);return}if(Rt==="eat"&&!e){let o=Du(i.b,1.7);if(o||t.t<.32&&$n(t.x-t.sx,t.y-t.sy)<20){i.ptr=null,xc(i,o||wc(i));return}}let n=i.b;Cc(i),i.state="free",i.ptr=null,i.glow(!1),n.held=!1,n.air=!0,n.out=!0,n.gs=.8;let s=$n(n.vx,n.vy)||1,r=Lt(1,8/s)*(e?.2:.75);n.vx*=r,n.vy*=r,n.vz=0,n.wz=-n.vx*.7,st.toss(de(n.x))}var Ye=2.75;function xp(i,t){let e=i.b,n=i.ptr;i.heldT+=t,!i.moved&&$n(n.x-n.sx,n.y-n.sy)>15&&(i.moved=!0,Cc(i));let s,r,o;if(i.moved){let l=We(n.x,n.y,Ye);s=Ft(l.x,Ut.xMid-6,Ut.xMid+6),r=Ft(l.y+.28,.55,8.6),o=Ye,Kt(s-Ut.bk.x)<te.hw+Ut.bk.d+.3&&r<te.rim+.75&&(r=te.rim+.75)}else s=i.home.x,r=i.home.y+.12,o=i.home.z+(i.slot.cup===void 0?.55:1);let a=Lt(26,.9/t);e.vx=(s-e.x)*a,e.vy=(r-e.y)*a,e.vz=(o-e.z)*a;let c=$n(e.vx,e.vy,e.vz);c>60&&(e.vx*=60/c,e.vy*=60/c,e.vz*=60/c),vc.setFromEuler(zu.set((i.def.tilt||0)*.5,i.half?.2:(i.def.turn||0)*.7,Ft(-e.vx*.03,-.5,.5)+(i.def.lean||0)*.4)),Oi.set(e.qx,e.qy,e.qz,e.qw).slerp(vc,1-Math.exp(-11*t)),e.qx=Oi.x,e.qy=Oi.y,e.qz=Oi.z,e.qw=Oi.w,e.wx=e.wy=e.wz=0}var vc=new pn,Oi=new pn,zu=new an,Ap=i=>new Zs({color:i,emissive:i.clone().multiplyScalar(.3)}),Cp=()=>new ys(1,1,1,14,12,!0).rotateZ(ct/2);function Rp(i,t,e){i.state="pair",Cc(i),i.moved=!0,i.ptr=null,i.glow(!0),i.b.held=!0,t.kind=e.kind="pair";let n=We(t.x,t.y,Ye).clone(),s=We(e.x,e.y,Ye).clone(),r={g:i,a:t,b:e,d0:dt(.25,n.distanceTo(s)),k:0,halves:null,strand:null,id:++wv};t.obj=e.obj=r,rr.push(r),i.sq.v+=6,st.wobble(de(i.b.x))}var wv=0,Ev=2.1;function _p(i,t){let{g:e,a:n,b:s}=i,r=We(n.x,n.y,Ye).clone(),o=We(s.x,s.y,Ye).clone();r.y+=.2,o.y+=.2;let a=o.clone().sub(r),c=dt(.001,a.length());a.divideScalar(c);let l=dt(0,c-i.d0);i.k=Ft(l/Ev);let u=r.clone().add(o).multiplyScalar(.5),h=e.b;if(h.vx=(u.x-h.x)*20,h.vy=(dt(.6,u.y)-h.y)*20,h.vz=(Ye-h.z)*20,i.k>.05&&!i.halves){i.halves=[0,1].map(()=>{let d=new le(e.big?sc(e.name):Cn(e.name,!0),Fu);return d.castShadow=!0,pe.add(d),d});let f=new qt(e.def.col).lerp(new qt(16774364),.8);i.strand=new le(Cp(),Ap(f)),i.base=i.strand.geometry.attributes.position.array.slice(),pe.add(i.strand)}if(i.halves){let f=i.k>.03;e.mesh.visible=!f,i.strand.visible=f;let d=.24+l*.56,g=i.k*.05;i.halves.forEach((v,_)=>{let b=_?1:-1;v.visible=f,v.position.set(h.x+a.x*d*b+ot(-g,g),h.y+a.y*d*b+ot(-g,g),Ye),v.rotation.set(0,.12*b,a.x*-.25*b*i.k),v.scale.set(1+.12*i.k,1-.08*i.k,1)});let x=i.strand.geometry.attributes.position,p=x.array,m=d*2;for(let v=0;v<p.length;v+=3){let _=i.base[v]*2,b=Z(.44,.4,i.k)*(1-.72*An(i.k)*(1-_*_*_*_));p[v]=i.base[v]*m,p[v+1]=i.base[v+1]*b+Y(_*5+ae*30)*.025*i.k,p[v+2]=i.base[v+2]*b*.6}x.needsUpdate=!0,i.strand.geometry.computeVertexNormals(),i.strand.position.set(h.x,h.y,Ye-.3),i.strand.rotation.z=tc(a.y,a.x),f&&st.stretch(i.k,i.id,de(h.x))}i.k>=1&&Tv(i,a)}function Pu(i,t){let e=rr.indexOf(i);e>=0&&rr.splice(e,1),i.halves&&i.halves.forEach(n=>n.removeFromParent()),i.strand&&(i.strand.removeFromParent(),i.strand.geometry.dispose(),i.strand.material.dispose()),i.g.mesh.visible=!0,t&&(i.g.state="free",ir(i.g,t),i.g.moved=!0,i.g.sq.v+=9*(.3+i.k),st.boing(de(i.g.b.x)))}function Tv(i,t){let{g:e,a:n,b:s}=i,r=e.b.x,o=e.b.y;Pu(i);let a={e:null};[n,s].forEach((c,l)=>{let u=l?1:-1,h=new or(e.name,"half");if(h.share=a,h.mesh.position.set(r+t.x*u*.95,o+t.y*u*.95,Ye),h.state="free",h.moved=!0,ze.has(c.id))ir(h,c),h.moved=!0;else{let f=h.body();f.vx=u*2,f.vy=4}h.sq.v+=10}),e.kill(),P.splits++,Se("split"),st.split(de(r)),Ht.stars(r,o,Ye,10,0,5.5),Ht.hearts(r,o,Ye,6),Ht.halo(r,o,Ye+.5,16777215,.5,3,.4),Vt.shake=.5,bt.cheer(1.2),be.forEach(c=>c.c.cheer(1))}var Qe=[],hi=new je(0,170,11),Lo=new je(0,260,11),Kr=0;function Av(i){if(Qe.length>=2){i.kind="none";return}i.kind="basket";let t=We(i.x,i.y,oe+1);if(i.wx=t.x,i.off=Ut.bk.x-t.x,Qe.push(i),Qe.length===2){let[e,n]=Qe;e.wx=We(e.x,e.y,oe+1).x,P.sep0=Kt(e.wx-n.wx),P.str0=Ut.bk.d,P.mid0=Ut.bk.x-(e.wx+n.wx)/2,st.boing(de(Ut.bk.x))}Lo.v-=1.6,st.touch(de(Ut.bk.x))}function Cv(i){let t=Qe.indexOf(i);if(!(t<0)){if(Qe.splice(t,1),Qe.length){let e=Qe[0];e.off=Ut.bk.x-We(e.x,e.y,oe+1).x,Ut.bk.d>.35&&(st.boing(de(Ut.bk.x)),Iu(1.2+Ut.bk.d*1.6))}else Ut.bk.d>.35&&(st.boing(de(Ut.bk.x)),Iu(1+Ut.bk.d*1.4));Kr=0}}function Iu(i){for(let t of Be)t.b&&t.b.inB&&(t.b.vy+=i*ot(.6,1.2),t.b.wx+=ot(-2,2),t.b.wz+=ot(-2,2));Lo.v-=i*.7}function Rv(i){let t=Ut.bk,e=Be.some(h=>h.big&&(h.state==="in"||h.state==="lift")),n=t.x,s=dt(e?.92:0,Ft((P.order.length+(e?3:0)-10)*.13,0,1.7)),r=0,o=30;if(Qe.length===2){let[h,f]=Qe,d=We(h.x,h.y,oe+1).x,g=We(f.x,f.y,oe+1).x;s=Ft(P.str0+(Kt(d-g)-P.sep0)/2,s,2.5),n=(d+g)/2+P.mid0,r=20,P.noHold=0,t.d>.25&&st.stretch(Ft(t.d/2.4),"b",de(t.x)),t.d>.8?Kr+=i:Kr=0,Kr>.22&&Vv()}else if(Qe.length===1){let h=Qe[0];n=We(h.x,h.y,oe+1).x+h.off,r=20,P.noHold=0}else if($t.push)n=$t.pushX,r=6,o=7;else{P.noHold+=i;let h=Lv(i);h!==null&&(n=h,r=7,o=Ac()?2.6:5.2)}let a=4.3-t.d;n=Ft(n,-a,a);let c=Ft((n-t.x)*r,-o,o);Qe.length===0&&(c=Hr(t.vx,c,9,i));let l=230*i;c=Ft(c,t.vx-l,t.vx+l),t.ax=(c-t.vx)/i,t.vx=c,hi.to=s;let u=hi.x;hi.step(i),hi.x<-.12&&(hi.x=-.12,hi.v*=-.4),t.d=u,t.vd=(hi.x-u)/i}function Pv(i){let t=Ut.bk;t.x+=t.vx*i;let e=Lo.step(i);bn.setStretch(dt(-.12,t.d)),bn.g.position.set(t.x,0,oe),bn.g.scale.set(1-e*.25,1+e*.6,1-e*.25),bn.g.rotation.z=Ft(-t.vx*.006,-.12,.12);for(let n of bn.wheels)n.rotation.z=-t.x/.25}function Rc(i){let t=i.b,e=Ut.bk;t.inB=!0,t.vx=(t.vx-e.vx)*.35,t.vz*=.3,t.gs=1,i.state="in",P.fill+=i.weight;let n=i.big?i.def.mini:i.name;P.first||(P.first=n),P.last=n,P.order.push(i),Ip();let s=t.air&&!i.scooped;_2(n,t),s&&Qe.length?(Se("catch"),P.combo++,P.comboT=3.2,P.air++,i.sparkle=!0,i.glow(!1),st.catch(P.combo,de(t.x)),Ht.stars(t.x,te.rim+.9,oe+.8,5+Lt(8,P.combo),0,3.6+Lt(3,P.combo*.4)),P.combo%3===0&&(be.forEach(r=>r.c.cheer(1)),bt.cheer(1.4),st.yip(de(bt.root.position.x)),Ht.hearts(t.x,te.rim+.8,oe+.8,4))):(Se("scoop"),st.scoop(de(t.x)),Ht.stars(t.x,te.rim+.7,oe+.8,3,16777215,2.6)),t.air=!1,Lo.v-=i.big?5:1.9,i.big&&(P.bigs++,kv(Ut.bk.x)),P.fill>=P.cap&&Rt==="shop"&&Xv()}function bc(i){let t=i.b,e=t.x-Ut.bk.x,n=t.y,s=t.z,r=ot(-.55,.55)*(te.hw+Ut.bk.d*.8);i.state="hop",i.scooped=!0,t.ghost=!0,i.sq.v+=6,Bt(.46,o=>{i.b&&(t.x=Ut.bk.x+Z(e,r,o),t.z=Z(s,oe+ot(-.01,.01),o),t.y=Z(n,te.rim+1.05,o)+Y(o*ct)*.9,Ut.spin(t,.1,0,.16),Ut.place(t))},{done:()=>{!i.b||Rt==="door"||(t.ghost=!1,t.vx=Ut.bk.vx,t.vy=-1.5,t.vz=0,Rc(i))}})}function Iv(i){let t=Ut.bk,e=te.hw+t.d+Ci.filter(Boolean).length*.22,n=0;for(let s of[...Be]){s.age+=i;let r=s.b;if(!r||s.state!=="free"||r.held)continue;let o=Kt(r.x-t.x);if(r.vy<1.2&&r.y<te.rim+1.25&&r.y>te.rim-.15&&o<e+.32&&Kt(r.z-oe)<te.hd+.42){Rc(s);continue}r.air&&r.vy<0&&r.y>te.rim&&o<e+1.15&&(r.vx+=Ms(t.x-r.x)*9*i,r.vz+=(oe-r.z)*5*i),(!r.air||r.y<te.rim-.15)&&(n++,o<e+r.R*.55+.1&&r.y<te.rim&&r.out&&bc(s))}if(n>7){let s=Be.filter(r=>r.state==="free"&&r.b&&!r.b.air).sort((r,o)=>o.age-r.age)[0];s&&bc(s)}}var Ts=new le(Cn("berry",!1),vn);Ts.castShadow=!0;Ts.visible=!1;bt.head.add(Ts);var Pp=new je(1,260,9),Su=null;function Ip(){let i={},t=null;for(let n of P.order){let s=n.big?n.def.mini:n.name;i[s]=(i[s]||0)+(n.big?1.5:1)}for(let n in i)(!t||i[n]>i[t]||i[n]===i[t]&&n===Su)&&(t=n);if(t===Su||(Su=t,Ts.visible=!!t,!t))return;let e=mn[t];Ts.geometry=Cn(t,!1),Ts.position.set(0,.73+e.bot*.56,0),Ts.rotation.set(-.08,(e.turn||0)*.6,.1),Pp.x=.2,Ht.stars(bt.root.position.x,bt.root.position.y+1.7,bt.root.position.z+.5,5,16777215,2.4)}var yp=-1,As=-3;function Lv(){if(Rt!=="shop"||P.noHold<.7||bt.busy)return null;let i=null,t=1e9;for(let e of Be){if(e.state!=="free"||!e.b)continue;let n=e.b;if(n.air){let s=n.y-20+Kt(n.x-Ut.bk.x)*.3;s<t&&(t=s,i=n.x+n.vx*.3)}else{let s=Kt(n.x-Ut.bk.x);s<t&&(t=s,i=n.x)}}return i!==null&&!P.pushed&&Se("dogPush"),P.pushed=i!==null,i}function Uv(i){Ts.scale.setScalar(.56*dt(.05,Pp.step(i)));let t=bt,e=t.root,n=Ut.bk;if(t.busy){t.update(i);return}if(Rt==="shop"||Rt==="full"){let s=Qe.length===0&&Kt(n.vx)>.35;Kt(n.vx)>.6&&(yp=-Ms(n.vx));let r=yp;n.x+r*3.4<-6.2&&(r=1),n.x+r*3.4>6.2&&(r=-1);let o=te.hw+n.d+(s?.72:1.15),c=Ft(n.x+r*o,-6.3,6.3)-As,l=Ft(c*7,-11,11);As+=l*i,t.walk=Hr(t.walk,Lt(1,Kt(l)/2.2),12,i);let u=s?-r*1.25:Kt(l)>1?Ms(l)*1.2:-r*.5;e.rotation.y=Hr(e.rotation.y,u,9,i),e.position.set(As,0,oe+1),t.look=Ft((n.x-As)*.05,-.3,.3)}t.update(i)}var Xt=null;function Dv(){Xt&&Xt.g.state==="top"&&Xt.g.kill();let i=Object.keys(ic)[P.trip%3],t=new or(i,"big");t.state="top",t.mesh.position.set(0,Es+(i==="cake"?.95:.97),.25),i==="donut"&&(t.mesh.rotation.x=-.12),Xt={g:t,gave:!1,wob:new je(0,90,4),hands:[],lifts:0},t.size=.01,Bt(.6,e=>t.size=e*.94,{ease:$s,delay:.3})}function Nv(){Xt.wob.v+=ot(1.6,2.2)*(Math.random()<.5?-1:1),st.wobble(0),P.wantLift=1,!Xt.gave&&Xt.g.state==="top"&&(Xt.gave=!0,Se("bigMini"),Re(.35,()=>{Rt==="shop"&&Lp(Xt.g.def.mini,Xt.g.mesh.position,0)}))}var Fv=()=>Xt&&(Xt.g.state==="top"||Xt.g.state==="free"||Xt.g.state==="lift");function Ov(i){i.used=!0;let t=Xt.hands;if(t.length>=2)return;if(i.kind="big",t.push(i),t.length===1){Nv(),Xt.g.b&&(Xt.g.b.vx+=(Xt.g.b.x>We(i.x,i.y,Ye).x?1:-1)*1.6);return}let e=Xt.g,n=We(t[0].x,t[0].y,Ye).clone(),s=We(t[1].x,t[1].y,Ye).clone();e.state==="top"&&(e.mesh.rotation.z=0);let r=e.body();r.held=!0,r.out=!0,r.vx=r.vy=r.vz=0,e.state="lift",Xt.off=Oe(e.mesh.position.x-(n.x+s.x)/2,e.mesh.position.y-(n.y+s.y)/2,0),Xt.lifts++,P.lifts++,Se("lift"),Si(),st.boing(de(r.x)),be.forEach(o=>o.c.cheer(2)),bt.cheer(2),Ht.stars(r.x,r.y,Ye+.6,8)}function zv(i){let{g:t,hands:[e,n],off:s}=Xt,r=t.b,o=We(e.x,e.y,Ye).clone(),a=We(n.x,n.y,Ye).clone();s.multiplyScalar(Math.exp(-4*i));let c=Ft((o.x+a.x)/2+s.x,-5.4,5.4),l=Ft((o.y+a.y)/2+s.y+.15,1,8);Kt(c-Ut.bk.x)<te.hw+Ut.bk.d+.4&&(l=dt(l,te.rim+1.25)),r.vx=Ft((c-r.x)*11,-20,20),r.vy=Ft((l-r.y)*11,-20,20),r.vz=(Ye-r.z)*9;let u=o.x<a.x?tc(a.y-o.y,dt(.6,a.x-o.x)):tc(o.y-a.y,dt(.6,o.x-a.x));vc.setFromEuler(zu.set(0,0,Ft(u,-.9,.9)+Y(ae*9)*.03)),Oi.set(r.qx,r.qy,r.qz,r.qw).slerp(vc,1-Math.exp(-9*i)),r.qx=Oi.x,r.qy=Oi.y,r.qz=Oi.z,r.qw=Oi.w,r.wx=r.wy=r.wz=0}function Bv(i){let t=Xt.hands.indexOf(i);if(t<0)return;Xt.hands.splice(t,1);let e=Xt.g;if(e.state!=="lift")return;let n=e.b;e.state="free",n.held=!1,n.air=!0,n.gs=1,n.vx=Ft(n.vx,-6,6),n.vy=Ft(n.vy,-4,5),n.vz=0,n.wz=t===0?-2:2,Xt.hands.length=0,st.toss(de(n.x))}function kv(i){hi.v+=5,Iu(4.2),Vt.shake=1.4,st.bigLand(),Ht.dust(i-1.6,.1,oe+1,8,1.8),Ht.dust(i+1.6,.1,oe+1,8,1.8),Ht.stars(i,te.rim+1.2,oe+1,14,0,7),Ht.hearts(i,te.rim+1.4,oe+1,6),be.forEach(t=>t.c.cheer(2)),bt.cheer(2);for(let t of Be)t.state==="free"&&t.b&&!t.b.held&&(t.b.vy+=ot(3,5),t.b.vx+=ot(-1.5,1.5))}function Lp(i,t,e){let n=new or(i);n.mesh.position.set(t.x,t.y,1.75),n.state="free";let r=n.body();r.out=!0,r.air=!0,r.gs=.6;let o=1.25,a=Ut.g*r.gs;return r.vx=(e===void 0?0:Ft(e-t.x,-5,5))/o,r.vz=(oe-1.75)/o,r.vy=(1.9-t.y-.5*a*o*o)/o,r.wz=ot(-4,4),r.wx=ot(-3,3),n.size=.3,Bt(.25,c=>n.size=Z(.3,1,c)),st.toss(de(t.x)),n}function Vv(){Rt==="shop"&&(Kr<90&&(Kr=100,P.stretches++,Se("stretch"),Si()),Xt&&Xt.g.state==="top"?Hv():Xt&&Xt.g.state==="free"&&bc(Xt.g),ae-P.showerT>7&&be.length&&(P.showerT=ae,Se("shower"),be.forEach((i,t)=>Re(.25+t*.13,()=>{Rt==="shop"&&Vu(i,!0)}))))}function Hv(){let i=Xt.g,t=i.mesh,e=t.position.x,n=t.position.y,s=t.position.z;Se("bigHop"),i.state="fly",Xt.hands.length=0,be.forEach(r=>r.c.cheer(2)),bt.cheer(2),st.roll(),Bt(.3,r=>i.sq.x=-.22*Y(r*ct)),Bt(1,r=>{t.position.set(Z(e,Ut.bk.x,Yt(r)),Z(n,te.rim+1,r*r)+Y(Lt(1,r*1.25)*ct)*.7,Z(s,oe,Yt(Lt(1,r*1.4)))),t.rotation.z=r*Te*(Xt.g.name==="cake"?1:-1)*Yt(r)},{delay:.28,done:()=>{t.rotation.set(0,0,0);let r=i.body();r.out=!0,r.air=!0,r.vy=-5,Rc(i)}})}var Up=i=>{let t=i%2?1:-1,e=Kn(i/2);return Oe(t*(1.72+e*1.02),Es+.1,.5+e%2*.15)},Dp="o05-friends",Bu=.8,Np="o05-folk",ku=24,ti=[],Gv=i=>i.reduce((t,e)=>(e.n||0)<(t.n||0)?e:t),Fp=(i=[])=>{let t=[...be.map(n=>n.d),...i],e=ti.map(n=>n.d);for(;t.length>10;){let n=Gv(t);t.splice(t.indexOf(n),1),e.push(n)}try{localStorage.setItem(Dp,JSON.stringify(t)),localStorage.setItem(Np,JSON.stringify(e.slice(-ku)))}catch{}};function Op(i){let t=ti.length,e=qd(i.kin,i.hat),n=vu(t%3===2?1:2,Me+Z(-6,8.4,(t*.618034+.35)%1),.62+t*.37%1*.3);if(ti.length>=ku){let r=ti.shift();n.copy(r.p),r.g.removeFromParent()}e.position.copy(n),e.scale.setScalar(1.02),pe.add(e);let s={d:i,g:e,p:n,y:new je(0,190,9),t:ot(9)};return ti.push(s),s}function Wv(i){for(let t of ti){t.t+=i,t.t>4.5&&(t.t=ot(2.5),t.y.v+=3.4);let e=t.y.step(i);t.g.position.y=t.p.y+Kt(e),t.g.rotation.z=Y(t.t*2.2)*.05+e*.1}}function Lu(i,t){t=t||new ws(i.kin,Bu).dress(i.hat,i.hold,i.gem);let e={d:i,c:t,cool:0};return be.push(e),pe.add(t.root),e}function Mc(){Ci[0]=Ci[1]=null,be.forEach((i,t)=>{i.ride=void 0,i.c.up=0,i.c.root.position.copy(Up(t)),i.c.root.rotation.set(0,0,0),i.c.root.scale.setScalar(Bu)})}function Vu(i,t){i.cool=2.6,Se("friendToss"),i.c.cheer(1),i.c.hop(1.2),t||st.friend(be.indexOf(i),de(i.c.root.position.x));let e=i.c.root.position;Bt(.35,n=>i.c.in.position.y=Y(n*ct)*.7,{done:()=>i.c.in.position.y=0}),Lp(i.d.hat,Oe(e.x,e.y+1.1,e.z),t?Ut.bk.x+ot(-1.5,1.5):e.x*.75+ot(-.6,.6))}var Je=[];function Xv(){Mn("full"),Se("full"),x2(),st.full(),Ht.confetti(Ut.bk.x,te.rim+1.4,oe+.6,34,5),bt.cheer(2),be.forEach(i=>i.c.cheer(2)),Hu(),Re(.25,()=>Be.filter(i=>i.state==="free").forEach((i,t)=>Re(t*.06,()=>{i.state!=="free"||!i.b||(P.order.length<21?bc(i):qv(i))}))),Re(1.45,Yv)}function qv(i){let t=[...ki,...Vi].find(n=>n.name===i.name)||ki[2],e=i.mesh.position.clone();i.state="home",i.drop(),Bt(.7,n=>{i.mesh.position.set(Z(e.x,t.x,n),Z(e.y,t.y+.6,n)+Y(n*ct)*1.6,Z(e.z,-.5,n*n)),i.size=Z(1,.75,n)},{done:()=>i.kill()})}function Hu(){for(let i of ze.values())i0(i,!0)}function Yv(){Mn("go");for(let e of[...Be])(e.state==="free"||e.state==="hop")&&(e.b.inB||Rc(e));Qe.length=0,Je=P.order.slice();for(let e of Je)r0(e,0),e.state="ride",e.drop(),bn.g.attach(e.mesh);let i=Ut.bk.x,t=fe-8.6;bt.busy=!0,bt.cheer(3),Fn.wave=3,Bt(1.75,e=>{let n=Z(i,t,e);Ut.bk.x=n,bn.g.position.set(n,Kt(Y(e*22))*.05,oe);for(let s of bn.wheels)s.rotation.z=-n/.25;bt.root.position.set(n-te.hw-Ut.bk.d-.72,0,oe+.6),bt.root.rotation.y=1.3,bt.walk=1,Vt.x=Z(0,fe,Yt(e*1.02))},{ease:Yt,done:Zv})}function Zv(){Mn("line");let i=bn.g,t=i.position.x;Vt.x=fe,bt.walk=0,v2(),Bt(.5,e=>{bt.root.position.set(Z(t-2.4,fe-2.9,e),Z(0,.82,e)+Y(e*ct)*.8,Z(oe+.6,5,e)),bt.root.rotation.y=Z(1.3,.5,e)},{done:()=>bt.busy=!1}),st.toss(-.6),Bt(.75,e=>{i.position.set(Z(t,fe,e),Z(0,5.2,e)+Y(e*ct)*1.6,Z(oe,2.3,e)),i.rotation.z=-ct*Yt(Ft((e-.35)/.65))},{done:Jv})}function Jv(){let i={};Je.forEach(l=>{let u=l.big?l.def.mini:l.name;i[u]=(i[u]||0)+(l.big?1.5:1)}),P.cnt=i;let t=l=>{let u=l.big?l.def.mini:l.name;return-i[u]*100+mn[u].note+(l.big?-.5:0)},e=Je.slice().sort((l,u)=>t(l)-t(u)),n=l=>l.big?1.9:1,s=e.reduce((l,u)=>l+n(u),0),r=s>10.5,o=[[],[]];if(r){let l=0;for(let u of e)(l<s/2?o[0]:o[1]).push(u),l+=n(u)}else o[0]=e;Rs.visible=r,r&&Bt(.3,l=>{Rs.position.y=Z(1.4,2.62,l),Fn.root.position.y=Z(1.35,2.25,l),P.rise=l},{ease:$s}),Je=[],o.forEach((l,u)=>{let h=l.reduce((g,x)=>g+n(x),0),f=Lt(1.36,12.3/dt(1,h)),d=fe-h*f/2;l.forEach(g=>{d+=n(g)*f/2;let x=g.big?g.name==="cake"?.95:1:g.def.bot;g.size=g.big?.95:Lt(1,f/1.12),g.to=Oe(d,(r&&u===1?3.14:2.1)+x*g.size,r?u?1.62:3:2.5),d+=n(g)*f/2,Je.push(g)})}),bn.g.updateMatrixWorld(!0),Je.forEach((l,u)=>{pe.attach(l.mesh),l.mesh.scale.setScalar(1),l.state="line";let h=l.mesh.position.clone(),f=l.mesh.quaternion.clone(),d=new pn().setFromEuler(zu.set(l.big?0:l.def.tilt||0,l.half?.15:l.big?0:(l.def.turn||0)*.8,l.big?0:(l.def.lean||0)*.5)),g=Oe(ot(-3,3),ot(.8,2),0);Bt(.62,(x,p)=>{l.mesh.position.lerpVectors(h,l.to,x).addScaledVector(g,Y(p*ct)*.8),l.mesh.quaternion.slerpQuaternions(f,d,Yt(p*1.1))},{delay:.08+u*.055,ease:x=>x*x*(2-x),done:()=>{l.sq.v-=5,st.bump(3+ot(3),de(l.to.x)),Ht.dust(l.to.x,l.to.y-.5,l.to.z+.3,2,.8)}})}),Ht.confetti(fe,5.2,2.6,20,5);let a=bn.g,c=Je.length;Bt(.6,l=>{a.position.y=5.2+l*6},{delay:.35+c*.055,ease:l=>l*l,done:()=>a.visible=!1}),Fn.cheer(1.5),Re(.75+c*.055,()=>{Mn("scan"),P.scanN=0,P.scanT=-9,P.scanWho=null}),zi.lamps.forEach(l=>l.material=zi.mat[0])}function zp(i,t){if(t&&(P.self=!1),i.state!=="line")return;i.state="bag",P.idle=0;let e=P.scanN++,n=t&&P.scanWho!==null&&P.scanWho!==t.id&&ae-P.scanT<.26;P.scanWho=t?t.id:null,P.scanT=ae,n&&(P.chords++,Se("chord"),Ht.rainbow(i.to.x,i.to.y,i.to.z+.8),Fn.cheer(1),bt.cheer(.8)),st.beep(e,de(i.to.x),n),Ht.halo(i.to.x,i.to.y,i.to.z+.7,n?16777215:16736147,.45,1.6,.4),Ht.stars(i.to.x,i.to.y,i.to.z+.4,n?9:4,n?0:16769884,3.4),Fn.nod.v+=4.5,i.glow(!0);let s=Kn(P.scanN/Je.length*10+.001);zi.lamps.forEach((g,x)=>{x<s&&g.material!==zi.mat[1]&&(g.material=zi.mat[1])});let r=t?t.x>Vt.w/2?1:0:i.to.x>fe?1:0,o=is[r],a=o.in.length;o.in.push(i),i.bag=o;let c=i.mesh.position.clone(),l=Oe(o.position.x+(a*.618%1-.5)*1.15,o.position.y+1.62+Lt(a,7)*.09,o.position.z+(a*.382%1-.5)*.5),u=ot(-1,1)*2.4,h=i.mesh.rotation.z,f=i.size,d=i.big?.8:.86;Bt(.13,g=>i.mesh.position.y=c.y+g*.35),Bt(.55,g=>{i.mesh.position.set(Z(c.x,l.x,g),Z(c.y+.35,l.y,g)+Y(g*ct)*2.1,Z(c.z,l.z,g)),i.mesh.rotation.z=h+u*g*.35,i.size=Z(f,d,g)},{delay:.13,done:()=>{if(i.glow(!1),o.sq.v-=3.4,st.bag(de(o.position.x)),o.in.length>7){let g=o.in[o.in.length-8];g.mesh.visible=!1}P.scanN>=Je.length&&!P.paid&&Je.every(g=>g.state==="bag")&&(P.paid=!0,Re(.45,Kv))}})}function Kv(){Mn("pay"),st.drawer(),Bt(.35,i=>zi.drawer.position.z=.14+i*1,{ease:$s}),Bt(.4,i=>zi.drawer.position.z=1.14-i,{delay:1.8});for(let i=0;i<16;i++)Ht.star.spawn({x:fe+4.4+ot(-.6,.6),y:2.9,z:1.6,vx:ot(-3,2),vy:ot(4,8),vz:ot(0,2),g:-12,drag:.6,s:ot(.13,.2),life:ot(.8,1.3),flat:!0,col:16765503});Fn.cheer(2),Rs.visible&&Bt(.4,i=>{Rs.position.y=Z(2.62,1.4,i),Fn.root.position.y=Z(2.25,1.35,i),P.rise=1-i},{delay:.2,done:()=>Rs.visible=!1}),Re(.9,$v)}var Mi=[new je(0,90,11),new je(0,90,11)],Ie={y:14,vy:0,on:!1,open:0,tilt:new je(0,60,5),solo:0,tries:0,done:!1,ropeUp:1},Pn={x:4.15,y:4.75,z:4.1,run:1.7};function $v(){Mn("ball"),Object.assign(Ie,{on:!0,open:0,wait:0,solo:0,tries:0,done:!1}),gn.half.forEach(i=>i.rotation.z=0),Bt(.95,i=>{Ie.y=Z(12.5,6.55,i),Ie.ropeUp=1-i},{ease:eu}),st.roll()}function jv(i){let t=Ie.on;if(gn.g.visible=t,gn.ropes.forEach(r=>r.visible=t&&!Ie.done),!t)return;let e=0;Mi.forEach((r,o)=>{let a=[...ze.values()].find(c=>c.kind==="rope"&&c.obj===o);if(a){let c=We(a.x,a.y,Pn.z);r.to=Ft(a.p0+(a.wy-c.y)/Pn.run,0,1.08),r.k=420,r.c=32,e++,r.x>.08&&st.creak(r.x,o?.6:-.6)}else P.dogRope===o?(r.to=1,r.k=120,r.c=14):(r.to=0,r.k=90,r.c=7);r.step(i)});let n=Mi[0].x,s=Mi[1].x;if(Ie.tilt.to=Ie.done?0:(n-s)*.42,Ie.tilt.step(i),gn.g.position.set(fe,Ie.y-(n+s)*.12,2.6),gn.g.rotation.z=Ie.tilt.x+Y(ae*1.4)*.03,!Ie.done){if(gn.half[0].rotation.z=-n*.2-dt(0,Lt(n,s))*.1,gn.half[1].rotation.z=s*.2+dt(0,Lt(n,s))*.1,(n>.35||s>.35)&&Math.random()<i*14){let r=n>s?-1:1;Ht.conf.spawn({x:fe+r*.4+ot(-.3,.3),y:Ie.y-.9,z:3.2,vx:ot(-.6,.6),vy:-.5,g:-3,drag:1.5,s:ot(.1,.17),life:1.8,col:jn(bu)})}n>.62&&s>.62&&Rt==="ball"?wu(P.dogRope===null):Rt==="ball"&&e===0&&(Ie.wait+=i)>9?(P.dogRope===null&&gc(1),Ie.wait>17&&wu(!1)):Rt==="ball"&&e&&Ai>20?(P.dogRope===null&&gc(Mi[0].x>Mi[1].x?1:0),Ai>27&&wu(!1)):e===1&&dt(n,s)>.5&&(Ie.solo+=i,Ie.solo>1.15&&P.dogRope===null&&gc(n>s?1:0))}gn.ropes.forEach((r,o)=>{let a=r.side,c=fe+a*Pn.x,l=Ie.ropeUp*5,u=Pn.y-Mi[o].x*Pn.run+l+Y(ae*2+o)*.04,h=9+l;r.wheel.position.set(c,h,Pn.z),r.wheel.rotation.z=Mi[o].x*5,r.grip.position.set(c,u,Pn.z),r.grip.rotation.z=Y(ae*2.2+o*2)*.05,_u(r.cord,Oe(c,u+.55,Pn.z),Oe(c,h,Pn.z)),_u(r.link,Oe(c,h+.2,Pn.z),Oe(fe+a*1,Ie.y+.4,2.6));let f=P.idle>1.2?dt(0,Y(ae*4))*.22:0;r.mt.position.y=-.15-f,r.mt.visible=![...ze.values()].some(d=>d.kind==="rope"&&d.obj===o)})}function gc(i){P.dogRope=-1,P.helped++,Se("dogRope");let t=bt,e=t.root,n=e.position.x,s=fe+(i?1:-1)*Pn.x;t.busy=!0,t.walk=1,st.yip(de(s)),Bt(.55,r=>{e.position.set(Z(n,s,r),.82*(1-r)+Y(r*ct)*.5,5.3),e.rotation.y=Ms(s-n)*1.2},{done:()=>{Bt(.34,r=>e.position.set(s,r*3+Y(r*ct)*.7,Z(5.3,Pn.z+.5,r)),{done:()=>{P.dogRope=i,t.walk=.6,e.rotation.y=0,t.hang=i}})}})}function wu(i){if(Mn("gift"),Ie.done=!0,P.together=i,i&&(P.bursts2++,Se("burst")),st.burst(i),Vt.shake=i?1.6:.8,Ht.confetti(fe,Ie.y,3.2,i?230:110,i?10:7.5,2.14),Ht.stars(fe,Ie.y,3.4,16,0,8),i&&(Ht.rainbow(fe,Ie.y-.4,4),Re(.25,()=>{Ht.confetti(fe-5.5,3,4,40,9),Ht.confetti(fe+5.5,3,4,40,9)}),Ht.hearts(fe,Ie.y-1,4,14)),Bt(1.5,t=>{gn.half[0].rotation.z=-t*1.75,gn.half[1].rotation.z=t*1.75},{ease:eu}),Fn.cheer(3),Hu(),bt.hang!==void 0){let t=bt.root,e=t.position.y;bt.hang=void 0,Bt(.45,n=>t.position.y=e*(1-n*n),{done:()=>{let n=t.position.x,s=t.position.z;Bt(.5,r=>{t.position.set(Z(n,fe-2.9,r),.82*r+Y(r*ct)*.8,Z(s,5,r))},{done:()=>{bt.busy=!1,bt.walk=0}})}})}bt.cheer(3),P.dogRope=null,Qv(i),Bt(.8,t=>Ie.y=6.55+t*7,{delay:2.4,ease:t=>t*t,done:()=>Ie.on=!1})}var ui=[];function Qv(i){let t=Object.keys(P.cnt).sort((o,a)=>P.cnt[a]-P.cnt[o]),e=Je.length,n=P.air>=dt(3,e*.4),s={kin:mn[P.first].kin,hat:t[0],hold:P.last,gem:n},r=[s];if(i){let o=[t[1],...P.order.map(a=>a.big?a.def.mini:a.name)].filter(Boolean).map(a=>mn[a].kin).filter(a=>a!==s.kin);r.push({kin:o[0]||jn(["bunny","bear","mouse","frog","penguin"].filter(a=>a!==s.kin)),hat:t[1]||t[0],hold:P.first,gem:n})}ui=r.map((o,a)=>{let c=np(a?Hn:Rn),l=fe+(i?a?1.75:-1.75:0);c.position.set(fe,Ie.y-.5,3),c.scale.setScalar(.6),pe.add(c);let u={d:o,g:c,x:l,y:3.1,open:!1,ready:!1,sq:new je(0,220,8),t:0};return Bt(1.1,(h,f)=>{c.position.set(Z(fe,l,Yt(f)),Z((Ie.y-.5>9,6),u.y,h),3),c.scale.setScalar(Z(.6,1,Lt(1,f*2))),c.rotation.z=Y(f*14)*.25*(1-f)},{ease:h=>{let f=h*1.35;return f<1?f*f:1-Kt(Y((f-1)*9))*.14*dt(0,1.35-f)*2.8},done:()=>{st.bump(6,0),u.sq.v-=5,t2(u,a)}}),u})}function t2(i,t){let e=Je.filter(s=>(s.big?s.def.mini:s.name)===i.d.hat&&!s.used),n=(e.some(s=>!s.big)?e.filter(s=>!s.big):e).slice(0,4);n.forEach((s,r)=>{s.used=!0,s.mesh.visible=!0;let o=s.mesh.position.clone(),a=s.size;s.glow(!0),Bt(.6,c=>{s.mesh.position.set(Z(o.x,i.x,c),Z(o.y,i.y+.4,c)+Y(c*ct)*2.2,Z(o.z,3.6,c)),s.mesh.rotation.z+=.1,s.size=Z(a,.25,c*c)},{delay:r*.13,done:()=>{s.mesh.visible=!1,i.sq.v-=4,st.marimba&&st.ok("in")&&st.marimba(72+r*4,st.ctx.currentTime,.25),Ht.stars(i.x,i.y+.5,3.8,4,0,3)}})}),Re(.6+n.length*.13+.15,()=>{i.ready=!0})}function Bp(i){if(i.open||!i.ready)return;i.open=!0,Se("gift"),i.d.n=P.born++,Fp(ui.filter(s=>s.open).map(s=>s.d)),P.idle=0,st.pop();let t=new ws(i.d.kin,.6).dress(i.d.hat,i.d.hold,i.d.gem);i.f=t,pe.add(t.root),t.root.position.set(i.x,2.4,3),Ht.stars(i.x,i.y+.6,3.6,14,0,6),Ht.confetti(i.x,i.y+.6,3.4,40,6,2.14);let e=i.g.hi,n=i.g.lo;Bt(.8,s=>{e.position.set(s*1.2*(i.x<fe?-1:1),s*4.5-s*s*2,-s*1.5),e.rotation.set(-s*3,0,s*4),e.scale.setScalar(1-s*s)}),Bt(.35,s=>n.scale.setScalar(1-s),{delay:.15,done:()=>i.g.removeFromParent()}),Bt(.55,s=>t.root.scale.setScalar(Z(.2,1.75,s)),{ease:$s}),Bt(.5,s=>t.root.position.y=2.12+Y(s*ct)*1.2,{done:()=>{t.hop(1)}}),t.cheer(3),Re(.3,()=>st.hello(i.d.kin.length+(i.x>fe?2:0))),ui.every(s=>s.open)&&(ui.length===2&&Re(1,()=>ui.forEach((s,r)=>{Bt(.5,o=>s.f.root.position.x=Z(s.x,fe+(r?1:-1),o),{ease:Yt}),s.f.root.rotation.y=r?-.25:.25})),Re(1,()=>ui.forEach(s=>Ht.hearts(s.f.root.position.x,4.6,3.4,5))),P.byeT=0,Re(.8,()=>Mn("hello")),Bt(.9,s=>{Vt.zoom=Z(1,.74,s),Vt.y=Z(3.95,3.75,s)},{delay:.35,ease:Yt}))}function kp(){let i=ui.map(s=>({d:s.d,c:s.f})),t=[];Ci[0]=Ci[1]=null,be.forEach(s=>s.ride=void 0);let e=i.map(s=>s.c.root.position.clone()),n=i.map(s=>{if(be.length<10)return Lu(s.d,s.c);let r=be.filter(c=>!i.some(l=>l.d===c.d)).reduce((c,l)=>(l.d.n||0)<(c.d.n||0)?l:c),o=be.indexOf(r),a=Lu(s.d,s.c);return be.pop(),be[o]=a,t.push(r),Se("moveOut"),a});return ui=[],t.forEach(s=>Op(s.d)),Fp(),{from:e,all:n,leave:t}}function e2(){Mn("back"),P.trip++;let{from:i,all:t,leave:e}=kp();Mc(),P.day=Je.filter(n=>!n.used).sort((n,s)=>(s.big?1:0)-(n.big?1:0)).map(n=>[n.name,n.big?"big":n.half?"half":"whole"]),Je.forEach(n=>n.kill()),Je=[],is.forEach(n=>{n.in.length=0}),Gu(),Ec(1,1.9),bt.busy=!0,bt.walk=1,st.toss(0),e.forEach((n,s)=>{let r=n.c.root;r.rotation.set(0,1.1,0),r.scale.setScalar(1.2),n.c.walk=1,Bt(2.6,o=>{r.position.set(Z(4.4-s*1.6,24,o),Kt(Y(o*26))*.25,4.4),n.c.wave=1,n.c.update(1/60)},{ease:o=>o,done:()=>r.removeFromParent()})}),Bt(1.9,n=>{Vt.x=Z(fe,0,Yt(n)),Vt.zoom=Z(.74,1,Yt(n*1.5)),Vt.y=Z(3.75,3.95,Yt(n*1.5)),t.forEach((s,r)=>{let o=Up(be.indexOf(s)),a=s.c.root;a.position.set(Z(i[r].x,o.x,Yt(n)),Z(i[r].y,o.y,n)+Y(n*ct)*1.6+Kt(Y(n*9))*.5,Z(i[r].z,o.z,Yt(n))),a.scale.setScalar(Z(1.75,Bu,Yt(n))),a.rotation.y=0,s.c.walk=1}),bt.root.position.set(Z(fe-2.9,-3.2,Yt(n*1.03)),.82*dt(0,1-n*6),4.6),bt.root.rotation.y=-1.3},{done:()=>{bt.busy=!1,As=-3.2,t.forEach(n=>{n.c.walk=0,n.c.cheer(1.5),Ht.stars(n.c.root.position.x,Es+.8,1.4,8)}),Mc(),st.chime(!1),Mn("shop"),be.length===10&&n2()}})}function n2(){P.paraded||(P.paraded=!0,be.forEach((i,t)=>Re(t*.16,()=>{i.c.cheer(2.5),Vu(i,!1),Ht.confetti(i.c.root.position.x,Es+1,1.6,14,4)})))}function Gu(){Object.assign(P,{fill:0,cap:Lt(14,8+P.trip*2+Kn(be.length*.3)),order:[],first:null,last:null,air:0,combo:0,paid:!1,dogRope:null,scanN:0,wantLift:0,turn:0,rise:0}),Object.assign(Ut,{xMid:0,xLim:6.3}),Po=3.5,Object.assign(Ut.bk,{x:0,vx:0,ax:0,d:0,vd:0}),hi.x=hi.v=hi.to=0,bn.g.visible=!0,bn.g.rotation.set(0,0,0),bn.g.position.set(0,0,oe),Ip(),Mv(P.trip===0),Dv()}function Vp(i,t){let e=ni[i];if(e.open)return;e.open=1,e.at=ae,st.door();let n=ni[1-i];n.open&&ae-n.at<.6&&t!=="dog"?(P.duoT=0,Se("doors"),st.chime(!0),Ht.confetti(0,5,7,90,8),Ht.rainbow(0,4.5,7)):st.chime(!1),Bt(1,s=>e.position.x=e.side*11.5*s,{ease:s=>s*s*(3-2*s),done:()=>{e.removeFromParent(),e.visible=!1}}),Zr[i].cheer(2),n.open?(Bt(1.5,s=>Vt.zoom=Z(1.3,1,s),{delay:.15,ease:Yt}),Re(.75,()=>{Rt==="door"&&(Mn("shop"),bt.busy=!1)})):Re(1.5,()=>{if(n.open)return;let s=e.side*7,r=n.side*1.6;bt.busy=!0,bt.walk=1,st.yip(0),Bt(.7,o=>{bt.root.position.set(Z(s,r,o),0,5.2),bt.root.rotation.y=n.side*1.3},{done:()=>{Se("dogDoor"),Vp(1-i,"dog"),Bt(1,o=>bt.root.position.set(Z(r,n.side*4,Lt(1,o)),0,Z(5.2,oe+1,o)),{done:()=>{As=bt.root.position.x,bt.busy=!1}})}})})}var Wu=[Rn,Hn],Eu=Array.from({length:6},()=>{let i=new le(new vs(1,.055,8,44),new Tn({color:Rn,transparent:!0,opacity:.85,depthTest:!1}));return i.renderOrder=5,i.visible=!1,pe.add(i),i});function i2(i){let t=i.x<Vt.w/2?0:1,e=[...ze.values()].filter(n=>n!==i&&n.used&&n.kind!=="none");return e.length===1&&e[0].hand===t?1-t:t}function s2(){let i=0,t=(e,n,s,r,o)=>{let a=Eu[i++];a&&(a.visible=!0,a.position.set(e,n,s),a.rotation.x=-Cu,a.scale.setScalar(r*(1+Y(ae*7)*.035)),a.material.color.set(Wu[o]))};if(Vn){for(let e of ze.values())if(e.kind==="item"&&e.obj.b)t(e.obj.b.x,e.obj.b.y,e.obj.b.z+.3,e.obj.b.R*1.12+.12,e.hand);else if(e.kind==="pair"&&e.obj.g.b){let n=We(e.x,e.y,Ye);t(n.x,n.y+.2,Ye+.3,.72,e.hand)}else if(e.kind==="big"){let n=We(e.x,e.y,Ye);t(n.x,n.y,Ye+.9,.5,e.hand)}else if(e.kind==="blind"){let n=Fi[e.obj];t(n.x,2.3+Is[e.obj].tab.position.y-.3,1.3,.45,e.hand)}else if(e.kind==="basket"){let n=Qe.find(o=>o!==e),s=n?e.x<n.x?-1:1:e.hand?1:-1,r=(o,a)=>t(Ut.bk.x+o*(te.hw+Ut.bk.d+.42),te.rim+.14,oe+.2,a,o<0?0:1);r(s,.56),!n&&Ac()&&r(-s,.5+.12*Y(ae*5))}}for(;i<Eu.length;i++)Eu[i].visible=!1}var Eo=null;function r2(i,t){let e=We(i,t,1.05);return e.y<.3||e.y>2.42?-1:Fi.findIndex(n=>Kt(e.x-n.x)<1.13)}function o2(i,t){let e=Vi[i],n=Is[i];if(t.used=!0,n.open.x>.5&&e.front&&e.front.ready){[...ze.values()].some(r=>r!==t&&r.kind==="blind"&&r.obj===i)&&(Se("holdOpen"),Ht.hearts(e.x,1.6,1.6,3)),ir(e.front,t);return}t.kind="blind",t.obj=i,P.blinds++,Se("blind"),Si(),st.blind(1,de(e.x))}function a2(i){let t=Rt==="shop";Is.forEach((e,n)=>{let s=Vi[n],r=t&&[...ze.values()].find(c=>c.kind==="blind"&&c.obj===n);r?(e.stay=2.6,r.t>1.1&&!Ac()&&ze.size===1&&c2(n)):e.stay=t?e.stay-i:0;let o=r||e.stay>0||Eo===n||$t.blind===n,a=e.open.to;e.open.to=o?1:0,e.open.k=o?130:22,e.open.c=o?14:9,a&&!o&&st.blind(0,de(s.x)),t&&!o&&P.blinds<3&&Math.random()<i*.09&&(e.open.v+=2.6),e.open.step(i),e.open.x<0&&(e.open.x=0,e.open.v*=-.3),e.set(Lt(1.05,e.open.x)),s.front&&s.front.state==="shelf"&&(s.front.mesh.visible=e.open.x>.02),t&&!s.front&&(s.wait-=i)<=0&&Ro(s)})}function c2(i){if(bt.busy||Eo!==null)return;Eo=-1,Se("dogCup");let t=bt,e=t.root,n=e.position.clone(),s=Fi[i],r=s.x>0?1:-1,o=s.x+r*1;t.busy=!0,t.walk=1,st.yip(de(o)),Bt(.5,a=>{e.position.set(Z(n.x,o,a),Y(a*ct)*.35,Z(n.z,1.95,a)),e.rotation.y=Ms(o-n.x)*1.2},{done:()=>{Eo=i,t.walk=0,e.rotation.y=-r*1.9;let a=Vi[i].front,c=0,l=()=>{if(c+=.25,Rt==="shop"&&c<5&&Vi[i].front===a){Re(.25,l);return}Re(.4,()=>{if(Eo=null,Rt!=="shop"){t.busy=Rt==="go";return}t.walk=1,Bt(.4,u=>e.position.set(o,0,Z(1.95,oe+1,u)),{done:()=>{t.busy=Rt!=="shop",As=o}})})};l()}})}var l2=_e(fn(.17),.09,.04,2,7),Hp=new Zs({color:16773599,emissive:3812392}),h2=Wu.map(i=>new Tn({color:i})),Gp=[-1.2,1.2,-.72,.72,-.24,.24].map(i=>{let t=new le(l2,Hp);return t.position.set(i,Es-.1,1.42),t.sq=new je(0,260,9),pe.add(t),t}),u2=6;function f2(i,t){let e=i<-.5?0:i>.5?1:P.turnSide<0?t:1-P.turnSide;ae-P.turnT<4.5&&e!==P.turnSide&&P.turn?P.turn++:(P.turn=1,P.first1=e),P.turnSide=e,P.turnT=ae,Gp.forEach(n=>{d2(n)===e&&(n.sq.v+=6)}),P.turn>1&&(st.turn(P.turn,e?.5:-.5),be.forEach(n=>{(n.c.root.position.x>0?1:0)===e&&n.c.cheer(.7)})),P.turn>=u2&&(Se("turns"),P.turnT=ae-3.2,Re(.35,()=>{Rt==="shop"&&(st.allOpen(),Is.forEach((n,s)=>Re(s*.07,()=>{n.stay=6,Ht.stars(Fi[s].x,1.6,1.5,5,0,3)})),be.forEach(n=>n.c.cheer(2)),bt.cheer(2))}),P.turn=0,P.shine=ae)}var d2=i=>i.position.x<0?0:1;function p2(i){P.turn&&ae-P.turnT>4.5&&(P.turn=0);let t=ae-(P.shine??-9)<1.6,e=[Sc((P.turn-P.first1)/2),Sc((P.turn-1+P.first1)/2)];Gp.forEach((n,s)=>{let r=s%2,o=t?Y(ae*16+s)>-.3:Kn(s/2)<e[r],a=o?h2[r]:Hp;n.material!==a&&(n.material=a,o&&(n.sq.v+=9)),n.scale.setScalar(1+n.sq.step(i)+(o?.25:0))})}var Sc=Math.ceil,ei=[null,null],Ci=[null,null],Ps=[-1,1].map(i=>{let t=new ke,e=jd(i),n=new le(Cn("apple",!1),vn);return t.add(e,n),t.it=n,t.visible=!1,pe.add(t),t}),Po=4;function m2(i){if(Ps.forEach((c,l)=>{let u=ei[l];if(!u)return;u.t+=i;let h=$s(Lt(1,u.t*2.4))*(1+Y(u.t*2.6)*.03);c.scale.setScalar(dt(.001,h)),c.rotation.z=Y(u.t*1.7)*.05,u.t>u.beck&&(u.beck=u.t+ot(5,8),u.f.c.hop(.8),u.f.c.wave=1)}),Rt!=="shop"||(Po-=i)>0)return;Po=5;let t=[0,1].filter(c=>!ei[c]&&!Ci[c]&&be.some(l=>(l.c.root.position.x>0?1:0)===c&&l.ride===void 0));if(!t.length||P.fill>P.cap*.6)return;let e=jn(t),n=jn(be.filter(c=>(c.c.root.position.x>0?1:0)===e&&c.ride===void 0)),s=Math.random()<.35&&P.blinds?Vi:ki,r=jn(s.filter(c=>!ei.some(l=>l&&l.name===c.name))).name,o=mn[r],a=Ps[e];ei[e]={f:n,name:r,t:0,beck:.4},a.it.geometry=Cn(r,!1),a.it.scale.setScalar(.56),a.it.position.set(0,.03+(o.bot-.5)*.3,.24),Ou(a.it,o),a.position.set(Ms(n.c.root.position.x)*dt(Kt(n.c.root.position.x),2.15),6.34,1.9),a.visible=!0,Se("wish"),st.wish(de(a.position.x))}function g2(i){let t=ei[i],e=[...ki,...Vi].find(n=>n.name===t.name);Se("showWish"),t.f.c.hop(1.2),t.f.c.wave=1.2,Ps[i].rotation.z=.25,st.wish(de(Ps[i].position.x)),e&&(e.cup!==void 0&&(Is[e.cup].stay=4),[0,.35,.7].forEach(n=>Re(n,()=>{e.front&&e.front.state==="shelf"&&(e.front.sq.v+=8,Ht.stars(e.x,e.y+.6,e.z+.9,3,16777215,1.6))})))}function x2(){ei.forEach((i,t)=>{i&&(ei[t]=null,Bt(.25,e=>Ps[t].scale.setScalar(dt(.001,1-e)),{done:()=>{ei[t]||(Ps[t].visible=!1)}}))})}var Wp=(i,t)=>t.set(Ut.bk.x+(i?1:-1)*(te.hw+Ut.bk.d+.5),te.rim+.2,oe);function _2(i,t){let e=ei.findIndex(c=>c&&c.name===i);if(e<0)return;let{f:n}=ei[e],s=n.c,r=s.root.position.clone(),o=Oe(),a=Ps[e];ei[e]=null,Po=dt(Po,3),Se("ride"),n.loves=i,n.ride=e,n.on=!1,Ci[e]=n,s.cheer(2.5),st.granted(de(r.x)),Ht.hearts(a.position.x,a.position.y,a.position.z,9),Bt(.2,c=>a.scale.setScalar(1+c*.5),{done:()=>a.visible=!1}),s.hop(1.5),Bt(.8,c=>{Wp(e,o),s.root.position.set(Z(r.x,o.x,Yt(c)),Z(r.y,o.y,c*c)+Y(c*ct)*1.3,Z(r.z,o.z,Yt(Lt(1,c*1.5)))+Y(c*ct)*.6)},{delay:.12,done:()=>{n.on=!0,s.hop(1.4),Lo.v-=2,st.boing(de(Ut.bk.x)),Ht.stars(s.root.position.x,2.6,oe+.6,6)}})}function y2(){Ci.forEach((i,t)=>{if(!i||!i.on)return;let e=i.c.root;Rt==="shop"||Rt==="full"||Rt==="go"?(Wp(t,e.position),e.position.y+=bn.g.position.y,e.rotation.z=Ft(-Ut.bk.vx*.02,-.3,.3),i.c.up=Qe.length?.7:0):i.at!==void 0&&(e.position.y=i.at+(P.rise||0)*.95,e.rotation.z=0,i.c.up=0)})}function v2(){Ci.forEach((i,t)=>{if(!i)return;let e=i.c.root,n=e.position.clone(),s=fe+(t?1:-1)*2.5;i.on=!1,i.at=void 0,e.rotation.z=0,Bt(.6,r=>e.position.set(Z(n.x,s,r),Z(n.y,2.1,r)+Y(r*ct)*1.8,Z(n.z,.55,r)),{done:()=>{i.on=!0,i.at=2.1,i.c.hop(1),i.c.cheer(1.2)}})})}var pc=1.5,In=[new je(.14,150,13),new je(.14,150,13)],Cs={c:bt,d:{},ate:0},Uu=0;function vp(i,t){let e=t>6?Sc(t/2):t,n=i===t-1,s=i<e-1||n?e:t-e,r=n?e-1:i<e-1?i:i-(e-1),o=Lt(2.3,10.4/e),a=Sc(r/2)*(r&1?1:-1),c=i>=e-1&&!n,l=(a-(s&1?0:.5)+(c&&s===e?-.5:0))*o;return Oe(Me+l,c?.62:0,c?-1.7:.3)}function b2(){Mn("stroll");let i=Ci.filter(Boolean),{from:t,all:e,leave:n}=kp();n.forEach((a,c)=>{let l=a.c.root,u=ti[ti.length-n.length+c],h=Me+3+c*1.5;u.g.visible=!1,l.scale.setScalar(pc),Bt(3.4,f=>{let d=Ft(f*1.5-.5);l.position.set(Z(h,u.p.x,d),Z(0,u.p.y,d)+Kt(Y(f*24))*.4,Z(2,u.p.z,d)),l.scale.setScalar(Z(pc,1.02,d)),a.c.update(1/60)},{ease:f=>f,done:()=>{l.removeFromParent(),u.g.visible=!0,u.y.v+=5,Ht.stars(u.p.x,u.p.y+1,u.p.z+.5,6)}})}),be.sort((a,c)=>(i.includes(c)||e.includes(c))-(i.includes(a)||e.includes(a))),be.forEach((a,c)=>{a.ate=0,a.seat=vp(c,be.length+1),a.c.up=0,a.c.root.rotation.set(0,0,0),e.includes(a)||(a.c.root.position.copy(a.seat),a.c.root.scale.setScalar(pc))}),Cs.ate=0,Cs.seat=vp(be.length,be.length+1),In.forEach((a,c)=>{a.x=a.to=.14,a.v=0,a.done=a.dog=!1,Bi.set(c,.14)}),P.cloth=null,Ec(2,2.4),bt.busy=!0,bt.walk=1;let s=bt.root.position.clone(),r=Je.map(a=>[a,a.mesh.position.x-a.bag.position.x,a.mesh.position.y-a.bag.position.y,a.mesh.position.z-a.bag.position.z]),o=is.map(a=>a.position.clone());st.toss(0),Bt(2.7,a=>{let c=Yt(a);Vt.x=Z(fe,Me,c),Vt.zoom=Z(.74,.9,c),Vt.y=Z(3.75,3.35,c),is.forEach((l,u)=>l.position.set(Z(o[u].x,Me+(u?6.1:-6.1),c),o[u].y*(1-c)+Kt(Y(a*15+u*1.5))*.35*(1-a*a),Z(o[u].z,2.4,c)));for(let[l,u,h,f]of r)l.mesh.position.set(l.bag.position.x+u,l.bag.position.y+h,l.bag.position.z+f);e.forEach((l,u)=>{let h=l.c.root;h.position.set(Z(t[u].x,l.seat.x,c),Z(t[u].y,l.seat.y,Lt(1,a*1.6))+Kt(Y(a*13))*.5*(1-a),Z(t[u].z,l.seat.z,c)),h.scale.setScalar(Z(1.75,pc,c)),l.c.walk=1}),bt.root.position.set(Z(s.x,Cs.seat.x,c),.82*dt(0,1-a*6)+Kt(Y(a*17))*.1,Z(s.z,Cs.seat.z+.25,c)),bt.root.rotation.y=1.3*(1-Yt(a*6-5))},{done:()=>{e.forEach(a=>a.c.walk=0),bt.walk=0,be.forEach(a=>a.c.cheer(1.5)),Mn("cloth"),st.chime(!1)}})}var Ei=Oe();function M2(i){if(Rt!=="cloth")return In.forEach((r,o)=>{(r.x<1.0001||Kt(r.v)>.01)&&(r.step(i),Bi.set(o,Ft(r.x,.1,1.06)))}),bp();let t=0;In.forEach((r,o)=>{let a=[...ze.values()].find(c=>c.kind==="corner"&&c.obj===o);if(a&&!r.done&&!r.dog&&(t++,r.to=Ft(a.k0+(o?1:-1)*(We(a.x,a.y,3.7).x-a.wx)/(ns.w*.78),.14,1)),r.step(i),Bi.set(o,Ft(r.x,.1,1.06)),!r.done&&r.x>.86){r.done=!0,r.to=1,r.at=ae,st.flap(o?.5:-.5),Ht.dust(Me+(o?1:-1)*ns.w,.1,3.4,8,1.6);let c=In[1-o];c.done&&a&&ae-c.at<.7&&P.cloth!=="dog"&&(Se("cloth"),st.chord(),Ht.rainbow(Me,2.2,4.4),Ht.confetti(Me,2.5,3.5,60,7),be.forEach(l=>l.c.cheer(2.5)))}});let e=r=>[...ze.values()].some(o=>o.kind==="corner"&&o.obj===r),n=[0,1].filter(r=>!In[r].done),s=n.length?n.find(r=>!e(r))??n[0]:-1;if(s>=0){let r=In[1-s].done&&ae-In[1-s].at>1.3;!bt.pull&&(r||P.idle>6&&Ai>5&&!t||Ai>13)&&![...ze.values()].some(o=>o.kind==="corner"&&o.obj===s&&o.t<6)&&S2(s)}else P.served||(P.served=!0,Re(.7,w2));bp()}function bp(){Bi.tabs.forEach((i,t)=>{Bi.corner(t,Ei),i.position.set(Ei.x-Me,Ei.y+.05,Ei.z),i.visible=Rt==="cloth"||Rt==="stroll"})}function S2(i){bt.pull=!0,In[i].dog=!0,P.cloth="dog",Se("dogCloth");let t=bt.root,e=t.position.clone();bt.walk=1,st.yip(0),Bi.corner(i,Ei);let n=Ei.clone();Bt(.6,s=>{t.position.set(Z(e.x,n.x,s),Y(s*ct)*.3,Z(e.z,4.6,s)),t.rotation.y=Ms(n.x-e.x)*1.3},{done:()=>Bt(.75,s=>{In[i].to=dt(In[i].to,s*1.02),t.position.x=Me+(i?1:-1)*(ns.w*dt(.14,In[i].x)+.2),t.rotation.y=(i?1:-1)*1.3},{done:()=>{let s=t.position.clone();t.rotation.y=i?-1.3:1.3,Bt(.6,r=>t.position.set(Z(s.x,Cs.seat.x,r),Y(r*ct)*.4,Z(s.z,Cs.seat.z+.25,r)),{done:()=>{bt.pull=!1,bt.walk=0,t.rotation.y=0}})}})})}function w2(){Mn("eat"),Object.assign(Ut,{xMid:Me,xLim:4.9}),Object.assign(Ut.bk,{x:Me-99,vx:0,ax:0,d:0,vd:0});let i=Je.filter(t=>!t.used);for(P.rest=P.day,P.day=[],P.selfEat=!1,P.ateT=ae,Je.filter(t=>t.used).forEach(t=>t.kill()),Je=[];P.rest.length&&P.rest[0][1]==="big";)i.push(Xp(P.rest.shift(),i.length));P.foods=i.length+P.rest.length,i.forEach((t,e)=>{t.state="wait",Re(.15+e*.1,()=>qp(t,e))}),is.forEach(t=>t.in.length=0),Uu=2}function Xp([i,t],e){let n=new or(i,t),s=is[e%2];return n.bag=s,n.mesh.position.set(s.position.x,s.position.y+1.5,s.position.z),n}function qp(i,t){if(Rt!=="eat")return;let e=i.body(),n=.95,s=Ut.g*.8;i.age=0,i.mesh.visible=!0,i.glow(!1),i.size=i.big?.95:1,i.state="free",Object.assign(e,{out:!0,air:!0,gs:.8,z:dt(e.z,2.4)}),e.vx=(Me+(i.big?0:Z(-3.8,3.8,(t*.618+.2)%1))-e.x)/n,e.vz=(Z(1.95,3.75,t*.382%1)-e.z)/n,e.vy=(.6-e.y-.5*s*n*n)/n,e.wz=ot(-3,3),i.bag.sq.v+=3,st.toss(de(e.x))}var Io=(i,t)=>t.set(i.c.root.position.x,i.c.root.position.y+(i===Cs?.85:.98)*i.c.root.scale.x,i.c.root.position.z+.45),$r=()=>[...be,Cs],Ti=Oe();function Du(i,t){let e=sr(i.x,i.y,i.z),n=e.x,s=e.y,r=Tc()/Vt.zoom,o=null,a=t*r;for(let c of $r()){Io(c,Ti);let l=sr(Ti.x,Ti.y,Ti.z),u=$n(l.x-n,l.y-s);u<a&&(a=u,o=c)}return o}var Yp=(i,t)=>i.d.hat===t||i.loves===t;function wc(i){let t=i.big?i.def.mini:i.name,e=n=>n.ate-Yp(n,t)*1.5+(i.share&&i.share.e===n?9:0);return $r().sort((n,s)=>e(n)-e(s)||Kt(n.c.root.position.x-i.mesh.position.x)-Kt(s.c.root.position.x-i.mesh.position.x))[0]}function xc(i,t){i.ptr&&(P.selfEat=!1),i.state="eat",i.drop(),i.glow(!1),t.ate++,P.eaten++,P.ateT=ae;let e=i.name,n=i.mesh,s=n.position.clone(),r=i.size,o=Yp(t,e),a=Oe(),c=de(t.c.root.position.x);if(Se(o?"favourite":"feed"),i.share){let u=i.share.e;u&&u!==t&&(Se("share"),Re(.95,()=>{for(let h of[u,t])h.c.hop(2),h.c.cheer(2.4),Io(h,Ti),Ht.hearts(Ti.x,Ti.y+.8,Ti.z,6);st.yum(0)})),i.share.e=t}t.c.up=1,t.c.look=0;let l=()=>Io(t,a);Bt(.42,u=>{l(),n.position.set(Z(s.x,a.x,u),Z(s.y,a.y,u)+Y(u*ct)*.9,Z(s.z,a.z,Yt(u))),n.rotation.z+=.05,i.size=Z(r,.72,u)},{done:()=>[0,1,2].forEach(u=>Re(u*.24,()=>{l(),n.position.copy(a),i.size=[.55,.36,0][u],i.sq.v+=5,t.c.hop(.7),t.c.nod.v+=4,st.munch(u,c);for(let h=0;h<4;h++)Ht.puff.spawn({x:a.x+ot(-.2,.2),y:a.y-.1,z:a.z+.35,vx:ot(-1.4,1.4),vy:ot(.4,1.8),vz:ot(0,.8),g:-6,drag:1.5,s:ot(.05,.09),life:.55,col:i.def.col});u<2||(i.kill(),t.c.up=0,t.c.cheer(o?2.4:1.2),Ht.hearts(a.x,a.y+.7,a.z,o?9:4),o&&(st.yum(c),t.c.hop(2)),Kp(o?2:1))}))})}function Zp(i){if(i.bites>=4||i.cool>ae)return;i.bites=(i.bites||0)+1,i.cool=ae+.45,Se("bigBite"),P.eaten++,P.ateT=ae,$r().forEach((n,s)=>Re(s*.03,()=>{n.c.hop(1),n.c.nod.v+=5,n.c.cheer(.8)})),st.munch(i.bites,de(i.mesh.position.x)),st.munch(i.bites+1,de(i.mesh.position.x)),i.sq.v+=6;let t=i.size,e=i.bites>=4?.01:t*.8;Bt(.2,n=>i.size=Z(t,e,n),{done:()=>{i.bites>=4&&(i.state="eat",i.kill())}});for(let n=0;n<12;n++)Ht.puff.spawn({x:i.mesh.position.x+ot(-.6,.6),y:ot(.4,1.4),z:i.mesh.position.z+.7,vx:ot(-2.4,2.4),vy:ot(1,3.5),vz:ot(0,1.4),g:-7,drag:1.2,s:ot(.07,.13),life:.8,col:i.def.col});Kp(2)}var Jp="o05-flowers";function Kp(i){for(let t=0;t<i;t++)Re(t*.16,()=>{Se("bloom");let e=nr.add();st.bloom(nr.n),ti.length&&(jn(ti).y.v+=5),e&&Ht.stars(e.x,.75,e.z+.2,5,16777215,2);try{localStorage.setItem(Jp,nr.n)}catch{}})}function E2(i){let t=Be.filter(n=>n.state==="free"||n.state==="held"||n.state==="pair"||n.state==="eat"||n.state==="wait"),e=new Set;for(let n of t)if(!(!n.b||n.big)){if(n.state==="held"){let s=Du(n.b,2);s&&(e.add(s),s.c.look=Ft((n.b.x-s.c.root.position.x)*.5,-.6,.6))}else if(n.state==="free"&&n.b.air&&n.b.vy<3&&n.age>.5){let s=Du(n.b,.62);s&&!n.served0&&xc(n,s)}}for(let n of $r())Be.some(s=>s.state==="eat")||(n.c.up=e.has(n)?1:0,e.has(n)||(n.c.look=0));for(let n of Be)n.state==="free"&&(n.age+=i,n.b&&!n.b.air&&(n.served0=!1));if(P.rest.length&&t.length<8&&(P.restT=(P.restT||0)-i)<=0&&(P.restT=.28,qp(Xp(P.rest.shift(),P.rest.length),P.rest.length)),(P.idle>5||Lt(Ai,ae-P.ateT)>11||P.selfEat)&&(Uu-=i)<=0){P.idle<=5&&(P.selfEat=!0),Uu=.95;let n=Be.find(s=>s.state==="free"&&s.b&&!s.b.air);if(n)n.big?Zp(n):xc(n,wc(n));else{let s=Be.find(r=>r.state==="held"&&r.heldT>7);s&&(s.ptr.kind="none",s.ptr=null,xc(s,wc(s)))}}!t.length&&!P.rest.length&&Ai>2.5&&(Mn("eve"),Se("picnic"),st.thanks(),$r().forEach((n,s)=>Re(s*.06,()=>{n.c.cheer(3),n.c.hop(1.4),n.c.up=0})),Ht.confetti(Me-4,6.5,1.5,50,5),Ht.confetti(Me+4,6.5,1.5,50,5),Re(3.4,T2))}function T2(){Mn("close"),Hu(),st.door();let i=Vt.zoom,t=Vt.y;ni.forEach(e=>{e.open=0,e.visible=!0,e.shake.x=e.shake.v=0,e.position.z=6.1,pe.add(e)}),Zr.forEach(e=>{e.hi=0,e.cheer(1.5)}),Bt(1.25,e=>{ni.forEach(n=>n.position.x=Me+n.side*11.5*(1-e)),Vt.zoom=Z(i,1.3,e),Vt.y=Z(t,3.95,e)},{ease:Yt,done:A2})}function A2(){P.trip++,P.days=(P.days||0)+1,Se("newDay");for(let i of[...Be])i.state!=="shelf"&&i.state!=="top"&&i.kill();Vt.x=0,ni.forEach(i=>i.position.x=0),is.forEach((i,t)=>{i.position.set(fe+(t?5.2:-5.2),.12,5),i.in.length=0}),P.served=!1,Mc(),bt.busy=!1,bt.pull=!1,bt.walk=0,bt.root.rotation.y=.5,As=-3.2,bt.root.position.set(-3.2,0,oe+1),Gu(),Ec(0),$p=ae,st.chime(!0),Mn("door")}var $p=0,C2=0;function Gn(i,t,e,n,s){let r=null,o=1e9;for(let a of e){let c=n(a);if(!c)continue;let l=sr(c.x,c.y,c.z),u=$n(l.x-i,l.y-t);u<s&&u<o&&(o=u,r=a)}return r}function jp(i,t,e){st.unlock();let n={id:i,x:t,y:e,sx:t,sy:e,t:0,kind:"none",obj:null,no:C2++,used:!1,hand:0};n.hand=i2(n),ze.set(i,n),P.idle=0;let s=Tc(),r=We(t,e,8);if(Ht.halo(r.x,r.y,8,Wu[n.hand],.14,1.8,.35),Rt==="door"){let o=t<Vt.w/2?0:1;n.kind="door",ni[o].open?ni[1-o].open||(ni[1-o].shake.v+=2):Vp(o);return}if(Rt==="shop")return R2(n,s);if(Rt==="scan"){n.kind="scan",e0(n);return}if(Rt==="ball"){let o=Gn(t,e,[0,1],a=>gn.ropes[a].grip.position,1.75*s);if(o!==null&&![...ze.values()].some(a=>a!==n&&a.kind==="rope"&&a.obj===o)&&P.dogRope!==o){n.kind="rope",n.obj=o,n.p0=dt(Mi[o].x,.12),n.wy=We(t,e,Pn.z).y,n.used=!0,st.touch(o?.6:-.6);return}}if(Rt==="cloth"){let o=Gn(t,e,[0,1],a=>Bi.corner(a,Ei),1.7*s);if(o!==null&&!In[o].done&&![...ze.values()].some(a=>a!==n&&a.kind==="corner"&&a.obj===o)){Object.assign(n,{kind:"corner",obj:o,used:!0,k0:In[o].x,wx:We(t,e,3.7).x}),st.touch(o?.6:-.6);return}}if(Rt==="eat"){let o=Gn(t,e,Be,l=>l.state==="held"&&!l.half&&l.ptr!==n&&l.b,1*s),a=Gn(t,e,Be,l=>l.state==="free"&&!l.big&&l.b,.85*s);if(o&&!(Vn&&a&&Nu(o.b,a.b,n))){n.used=!0,To(n,o.ptr,"item"),Rp(o,o.ptr,n);return}if(a){n.used=!0,ir(a,n);return}let c=Gn(t,e,Be,l=>l.state==="free"&&l.big&&l.b,1.3*s);if(c){n.used=!0,Zp(c);return}}if(Rt==="gift"||Rt==="hello"){let o=Gn(t,e,ui,a=>a.f?{x:a.f.root.position.x,y:3.6,z:3}:{x:a.x,y:a.y,z:3},1.7*s);if(o){o.f?(o.f.cheer(1.3),o.f.hop(1),st.friend(o.d.kin.length,de(o.x)),Ht.hearts(o.f.root.position.x,4.4,3.4,3)):o.ready?Bp(o):(o.sq.v-=4,st.wobble(0));return}}Qp(n,s)||st.touch(de(r.x))}function Qp(i,t){let e=Gn(i.x,i.y,[bt,Fn,...Rt==="shop"?[]:be.map(s=>s.c)],s=>({x:s.root.position.x,y:s.root.position.y+(s===Fn?2:.8*s.root.scale.x),z:s.root.position.z}),1*t);if(!e&&(Rt==="cloth"||Rt==="eat"||Rt==="eve")){let s=Gn(i.x,i.y,ti,r=>({x:r.p.x,y:r.p.y+.8,z:r.p.z}),.7*t);if(s)return i.used=!0,s.y.v+=6,st.friend(ti.indexOf(s)%5,de(s.p.x)),Ht.hearts(s.p.x,s.p.y+1.6,s.p.z+.5,3),!0}if(!e)return!1;e.cheer(1.2),e.hop(1);let n=e.root.position;return Ht.hearts(n.x,n.y+(e===Fn?3:1.4),n.z+.5,4),e===bt?st.yip(de(n.x)):st.friend(1,de(n.x)),!0}function Nu(i,t,e){let n=sr(i.x,i.y,i.z),s=$n(n.x-e.x,n.y-e.y),r=sr(t.x,t.y,t.z);return s>.5*Tc()&&$n(r.x-e.x,r.y-e.y)<s}var t0=[],To=(i,t,e)=>{t&&t!==i&&t0.push({t:ae,a:t.id,b:i.id,kind:e})};function R2(i,t){let{x:e,y:n}=i,s=Gn(e,n,Be,p=>p.state==="free"&&!p.big&&p.b&&!p.b.inB&&p.b,.78*t),r=Gn(e,n,ki,p=>p.front&&p.front.ready&&p.front.state==="shelf"&&p.front.home,1.2*t),o=Gn(e,n,Be,p=>p.state==="held"&&!p.half&&!p.big&&p.ptr!==i&&p.b,1*t);if(o){if(Vn&&o.slot&&!o.moved&&o.heldT<.35){let m=o.slot,v=o.ptr;Se("both"),yc(o),v.kind="none",v.obj=null,Ro(m),m.front.ready=!0,i.used=!0,ir(m.front,i);return}if(!(Vn&&(s&&Nu(o.b,s.b,i)||r&&Nu(o.b,r.front.home,i)))){i.used=!0,To(i,o.ptr,"item"),Rp(o,o.ptr,i);return}}if(Fv()){let p=Xt.g.mesh.position,m=sr(p.x,p.y,p.z);if($n(m.x-e,m.y-n)<1.12*t){To(i,Xt.hands[0],"big"),Ov(i);return}}if(s){i.used=!0,ir(s,i),s.moved=!0,s.scooped=!1;return}let a=We(e,n,oe+1),c=Ut.bk,l=te.hw+c.d,u=Kt(a.x-c.x),h=a.y<te.rim+.75&&a.y>-.7,f=r2(e,n),d=Vn&&u<l+1.05&&a.y>te.rim-.75;if(u<l+(d?1.05:.95)&&h&&(d||!(f>=0&&u>l+.62))){i.used=!0,To(i,Qe[0],"basket"),Av(i);return}if(f>=0){let p=[...ze.values()].find(m=>m!==i&&m.kind==="blind"&&m.obj===f);p&&!(Is[f].open.x>.5)&&To(i,p,"blind"),o2(f,i);return}let g=Gn(e,n,[0,1].filter(p=>ei[p]),p=>Ps[p].position,.62*t);if(g!==null){i.used=!0,g2(g);return}let x=Gn(e,n,be,p=>({x:p.c.root.position.x,y:p.c.root.position.y+.55,z:p.c.root.position.z}),.6*t);if(x){i.used=!0,x.cool<=0?Vu(x):(x.c.hop(1),x.c.cheer(.6),st.friend(2,de(e)));return}if(r){i.used=!0,f2(r.x,i.hand),ir(r.front,i);return}Qp(i,t)||st.touch(de(a.x))}function e0(i){let t=Gn(i.x,i.y,Je,e=>e.state==="line"&&e.mesh.position,.78*Tc());t&&(i.used=!0,zp(t,i))}function n0(i,t,e){let n=ze.get(i);if(!n)return;let s=n.x,r=n.y;if(n.x=t,n.y=e,n.kind==="scan"&&Rt==="scan"){let o=dt(1,Math.ceil($n(t-s,e-r)/26));for(let a=1;a<=o;a++)n.x=Z(s,t,a/o),n.y=Z(r,e,a/o),e0(n)}}function i0(i,t){if(i.kind==="item"&&i.obj.state==="held"&&i.obj.ptr===i)Sv(i.obj,i,t);else if(i.kind==="pair"){let e=i.obj;if(rr.includes(e)){let n=e.a===i?e.b:e.a;t?(Pu(e),e.g.state="free",e.g.glow(!1),e.g.b.held=!1,e.g.b.air=!0,e.g.b.out=!0,n.kind="none"):Pu(e,n)}}else if(i.kind==="basket")Cv(i);else if(i.kind==="big")Bv(i);else if(i.kind==="corner"){let e=In[i.obj];e.done||(e.to=Ft(e.x,.14,1))}else i.kind==="rope"&&i.t<.3&&Rt==="ball"&&(Mi[i.obj].v+=6,++Ie.tries>=5&&P.dogRope===null&&(Ie.solo=9,gc(i.obj?0:1),P.keep=i.obj));i.kind="none",i.obj=null}function Uo(i,t){let e=ze.get(i);e&&(st.unlock(),ze.delete(i),i0(e,t))}var s0=ii.domElement,Do={passive:!1};s0.addEventListener("pointerdown",i=>{i.preventDefault(),!(i.button>0)&&jp(i.pointerId,i.clientX,i.clientY)},Do);window.addEventListener("pointermove",i=>{ze.get(i.pointerId)&&n0(i.pointerId,i.clientX,i.clientY)},Do);window.addEventListener("pointerup",i=>Uo(i.pointerId,!1),Do);window.addEventListener("pointercancel",i=>Uo(i.pointerId,!0),Do);for(let i of["touchstart","touchmove","touchend","gesturestart","gesturechange","gestureend","dblclick","contextmenu","selectstart"])document.addEventListener(i,t=>{t.cancelable&&t.preventDefault(),i==="touchend"&&st.unlock()},Do);window.addEventListener("blur",()=>{for(let i of[...ze.keys()])Uo(i,!0)});document.addEventListener("visibilitychange",()=>{if(document.hidden){for(let i of[...ze.keys()])Uo(i,!0);st.hush(!0)}else st.hush(!1),_c=0});s0.addEventListener("webglcontextlost",i=>{i.preventDefault(),setTimeout(()=>location.reload(),400)});window.addEventListener("resize",Co);window.addEventListener("orientationchange",()=>setTimeout(Co,250));var $t={t:0,kind:null,cool:2.5,slot:null,blind:-1};function Si(){$t.kind=null,$t.push=!1,$t.blind=-1,Nn.forEach(i=>i.visible=!1)}function Mp(i){if(Rt==="cloth"||Rt==="eat")return P2();if(Rt!=="shop")return;let t=[...ze.values()].some(r=>r.used);$t.cool-=i;let e=Be.find(r=>r.state==="held"&&!r.half&&r.moved&&r.heldT>.7);if(e&&P.splits<3){let r=Nn[1-e.ptr.hand],o=e.b.x>0?-1:1,a=ae*.9%1;Nn.forEach(c=>c.visible=c===r),$t.kind="grab",r.position.set(e.b.x+o*(.75+Yt(a*1.6-.5)*1.1),e.b.y-.15,Ye+.6),r.rotation.set(-.1,0,o*-.5),r.scale.setScalar(.95*Yt(Lt(a*6,(1-a)*6)));return}if($t.kind==="grab"&&(Si(),$t.cool=dt($t.cool,1.5)),$t.kind){$t.t+=i;let r=$t.t;if($t.kind==="play"){if(t){Si(),$t.cool=7;return}let o=$t.slot,a=Nn[0],c=Nn[1],l=Yt(Ft((r-.5)/.25))-Yt(Ft((r-.85)/.3));a.visible=c.visible=!0,a.position.set(o.x+.35,o.y-.25-l*-.25,2.1-l*.7),a.rotation.set(-.35-l*.3,0,.35),c.position.set(Ut.bk.x+te.hw+.55,1.55,oe+1.1),c.rotation.set(-.15,0,-.3);let u=Yt(Lt(r*4,(2.7-r)*4))*1.15;a.scale.setScalar(dt(.001,u)),c.scale.setScalar(dt(.001,u)),r>.72&&!$t.did&&($t.did=!0,o.front&&o.front.ready&&o.front.state==="shelf"&&yc(o.front)),r>1&&r<=2.7&&($t.pushX=o.x,$t.push=!0),r>2.7&&($t.push=!1,Si(),$t.cool=9)}else if($t.kind==="blind"){if(t||r>3.4){Si(),$t.cool=8;return}let o=$t.slot,a=Nn[0],c=Nn[1],l=Yt((r-.4)*2.5),u=2.3+Is[o.cup].tab.position.y-.45,h=Yt(Lt(r*4,(3.4-r)*4))*1.1,f=Yt(Ft((r-1.5)/.35));a.visible=c.visible=!0,l>.1&&($t.blind=o.cup),a.position.set(o.x-.35,u,1.7),a.rotation.set(-.2,0,.25),c.position.set(o.x+1.1-f*.7,.75+f*.15,2.2-f*.6),c.rotation.set(-.3,0,-.35),a.scale.setScalar(dt(.001,h)),c.scale.setScalar(dt(.001,h)),r>1.9&&!$t.did&&($t.did=!0,o.front&&o.front.ready&&o.front.state==="shelf"&&yc(o.front)),r>2&&($t.pushX=o.x,$t.push=!0)}else if($t.kind==="lift"){if(Xt.g.state!=="top"||r>4.6){Si(),$t.cool=5;return}let o=r*.65%1,a=Xt.g.mesh.position,c=Yt(o*1.6-.4)*.55,l=dt(.001,Yt(Lt(o*7,(1-o)*7))*1.2);Nn.forEach((u,h)=>{let f=h?1:-1;u.visible=!0,u.position.set(a.x+f*1.12,a.y-.45+c,1.7),u.rotation.set(-.1,0,-f*.5),u.scale.setScalar(l)}),Xt.lift=c}else if($t.kind==="wide"){if(Qe.length){Si(),$t.cool=12;return}let o=r*.55%1,a=Yt(o*1.5-.25),c=dt(.001,Yt(Lt(o*7,(1-o)*7))*1.25);Nn.forEach((l,u)=>{let h=u?1:-1;l.visible=!0,l.position.set(Ut.bk.x+h*(te.hw+.55+a*1.1),te.rim+.05,oe+1),l.rotation.set(-.1,0,-h*.4),l.scale.setScalar(c)}),hi.v+=Y(o*ct)*i*14*(a>.05&&o<.7?1:0),r>5.4&&(Si(),$t.cool=14)}return}if(P.wantLift&&!t&&Xt&&Xt.g.state==="top"&&P.lifts<3){P.wantLift=0,$t.kind="lift",$t.t=0;return}if($t.cool>0)return;let n=r=>{$t.kind=r,$t.t=0,$t.did=!1},s=Vi.filter(r=>r.front&&r.front.ready&&Kt(r.x-Ut.bk.x)>2.6);!t&&P.idle>3.6&&P.fill>=2&&P.blinds<2&&s.length?($t.slot=jn(s),n("blind")):!t&&P.idle>3.2&&P.fill<2?($t.slot=jn(ki.filter(r=>r.front&&Kt(r.x)>1&&Kt(r.x)<4)),$t.slot&&n("play")):!t&&P.idle>7?($t.slot=jn(ki.filter(r=>r.front&&Kt(r.x)<4)),$t.slot&&n("play")):Xt&&Xt.g.state==="top"&&P.stretches<3&&Qe.length===0&&Ai>(P.stretches?24:9)&&(Ac()||P.trip>0)&&n(P.lifts<=P.stretches&&P.trip?"lift":"wide")}function P2(){if(Nn.forEach(i=>i.visible=!1),$t.kind=null,Rt==="cloth")In.forEach((i,t)=>{if(i.done||bt.pull||[...ze.values()].some(r=>r.kind==="corner"&&r.obj===t))return;let e=Nn[t],n=ae*.7%1,s=t?1:-1;Bi.corner(t,Ei),$t.kind="corner",e.visible=!0,e.position.set(Ei.x+s*(.15+Yt(n*1.5-.2)*1.3),Ei.y+.35,Ei.z+.5),e.rotation.set(-.3,0,-s*.5),e.scale.setScalar(dt(.001,Yt(Lt(n*7,(1-n)*7))*1.25))});else if(P.idle>2.2&&P.idle<5&&Ai>2.4){let i=Be.find(r=>r.state==="free"&&!r.big&&r.b&&!r.b.air);if(!i)return;let t=Nn[0],e=wc(i),n=Ft((P.idle-2.2)/2.6),s=Yt(n*1.6-.3);Io(e,Ti),$t.kind="feed",t.visible=!0,t.position.set(Z(i.b.x,Ti.x,s),Z(i.b.y+.3,Ti.y,s),Z(i.b.z+.8,1.6,s)),t.rotation.set(-.3,0,.25),t.scale.setScalar(dt(.001,Yt(Lt(n*8,(1-n)*8))*1.1))}}function r0(i,t){let e=i.mesh,n=i.b;n&&(e.position.set(n.x,n.y,n.z),e.quaternion.set(n.qx,n.qy,n.qz,n.qw));let s=t?i.sq.step(t):i.sq.x,r=i.size;i.bites&&(e.position.y-=.95*(1-r)),e.scale.set(r*(1-s*.5),r*(1+s),r*(1-s*.5))}Ut.floorHit=(i,t)=>{let e=i.good;e&&(i.gs=1,t>1.5&&(st.bump(t,de(i.x)),e.sq.v-=Lt(9,t*.9),Ht.dust(i.x,.05,i.z+.3,3,Lt(1.4,t/6))),P.combo&&(P.combo=0))};function Xu(i){ae+=i,Ai+=i,P.idle+=i;let t=0;for(let n of ze.values())n.t+=i,n.used&&n.kind!=="none"&&t++;if(P.duoT=t>=2?0:P.duoT+i,P.comboT>0&&(P.comboT-=i)<=0&&(P.combo=0),Id(i),Vt.shake=Hr(Vt.shake,0,7,i),Tp(),Rt==="shop"||Rt==="full"){for(let n of ki)!n.front&&(n.wait-=i)<=0&&Ro(n);p2(i);for(let n of Be)n.state==="held"&&xp(n,i);for(let n of[...rr])_p(n,i);Xt&&Xt.g.state==="lift"&&zv(i),Rv(i),Ut.step(i),Pv(i),Iv(i),Mp(i)}else if(Rt==="eat"){for(let n of Be)n.state==="held"&&xp(n,i);for(let n of[...rr])_p(n,i);Ut.step(i),E2(i)}(Rt==="cloth"||Rt==="eat")&&Mp(i),Vt.x<14&&(a2(i),m2(i)),Vt.x>38&&(M2(i),nr.step(i),Wv(i)),s2();for(let n of Be)n.state!=="ride"&&r0(n,i);if(Xt&&Xt.g.state==="top"){let n=Xt.wob.step(i),s=Xt.g.mesh;s.rotation.z=n*.22+Y(ae*1.1)*.02,s.position.x=n*.1,Xt.y0??=s.position.y,Xt.lift=Hr(Xt.lift||0,0,6,i),s.position.y=Xt.y0+Xt.lift*.3}y2();for(let n of be)n.cool-=i,n.c.update(i);if(Uv(i),bt.hang!==void 0&&(bt.root.position.y=Pn.y-Mi[bt.hang].x*Pn.run-1.15),Vt.x>12&&Rt!=="close"){Fn.look=Ft(([...ze.values()][0]?We([...ze.values()][0].x,[...ze.values()][0].y,3).x-fe:0)*.08,-.5,.5),Fn.update(i),vv.position.x=fe+(Rt==="line"||Rt==="scan"?ae*.35%.4:0);for(let n of is){let s=n.sq.step(i),r=n.in.length;n.scale.set(1.12+Lt(r,9)*.012-s*.3,1.08+s,1.12+Lt(r,9)*.03-s*.3)}jv(i);for(let n of ui)if(n.open)n.f&&Rt!=="back"&&n.f.update(i);else{let s=n.sq.step(i);n.t+=i,n.ready&&(n.g.scale.set(1-s*.5,1+s,1-s*.5),n.g.rotation.z=Y(n.t*9)*.1*dt(0,Y(n.t*2.2)))}if(Rt==="scan"){let n=Lt(Ai,ae-P.scanT);if(P.idle>2.5||n>3){let s=Je.find(r=>r.state==="line");if(s){let r=Nn[0],o=ae*.8%1;r.visible=!0,r.scale.setScalar(1),r.position.set(Z(s.to.x-.2,s.to.x+3,Yt(o)),s.to.y-.3,s.to.z+.9),r.rotation.set(-.3,0,.3)}}else Nn[0].visible=!1;if(n>6&&(P.self=!0),(P.idle>6.5||P.self)&&ae-P.scanT>.7){let s=Je.find(o=>o.state==="line"),r=P.idle;s&&(zp(s,null),P.idle=r)}}Rt==="gift"&&ui.forEach(n=>{n.ready&&!n.open&&(n.wait=(n.wait||0)+i,n.wait>5&&Bp(n))}),Rt==="hello"&&(P.byeT+=i)>3.6&&(P.idle>1.3||P.byeT>10)&&(P.byeT=-99,P.trip%2?b2():e2())}else gn.g.visible&&(Ie.on=!1,gn.g.visible=!1,gn.ropes.forEach(n=>n.visible=!1));Rt==="door"&&ni.forEach((n,s)=>{n.shake.step(i);let r=dt(0,Y(ae*3.4))*.12;n.mt.position.x=n.side*(1.25+r*(n.open?0:1.6)),n.mt.rotation.z=-n.side*(.15+r),n.open||(n.position.x=n.side*Kt(n.shake.x)*.3),ae-$p>1+s*2.2&&!Zr[s].hi&&(Zr[s].hi=1,Zr[s].wave=2)}),ni.forEach((n,s)=>{n.visible&&Zr[s].update(i)}),Ht.step(i),st.level=Rt==="shop"?(P.fill<P.cap*.3?0:P.fill<P.cap*.65?1:2)+(Qe.length>1?1:0):Rt==="ball"?2:Rt==="eat"?Lt(3,Kn(P.eaten/4)):3,st.mode=Rt==="scan"||Rt==="line"||Rt==="pay"?"reg":Vt.x>38?"eve":"shop",st.music()}var _c=0,Tu=0,Au=0,mc=0,Sp=2,wp=!0;function o0(i){requestAnimationFrame(o0);let t=_c?(i-_c)/1e3:1/60;if(_c=i,t<.004)return;let e=Ft(t,1/125,1/28);if(Xu(e),ii.render(pe,wi),t<.2&&++Au>90&&(Tu+=t,Au===210)){let n=Tu/120;mc&&(n>mc*.9&&(Ru=Sp,wp=!1,Co()),mc=0),wp&&n>.0225&&Ao>1.05&&(mc=n,Sp=Ao,Ru=dt(1,Ao*.8),Co()),Tu=0,Au=0}a0()}var jr=[];for(let i of qr)jr.push(()=>Cn(i,!0));for(let i of qr)jr.push(()=>Cn(i,!1));for(let i of Object.keys(ic))jr.push(()=>sc(i));function a0(){jr.length&&jr.shift()()}Co();try{let i=JSON.parse(localStorage.getItem(Dp)||"[]"),t=e=>e&&mn[e.hat]&&mn[e.hold]&&/^(bunny|bear|mouse|frog|penguin)$/.test(e.kin);for(let e of i.slice(-10))t(e)&&(e.n=+e.n||0,Lu(e),P.born=dt(P.born,e.n+1));for(let e of JSON.parse(localStorage.getItem(Np)||"[]").slice(-ku))t(e)&&Op(e)}catch{}try{let i=Ft(Kn(+localStorage.getItem(Jp)||0),0,nr.cap);for(let t=0;t<i;t++)nr.add(!0)}catch{}Mc();Ec(0);bt.root.position.set(-3.2,0,oe+1);Gu();var c0=[new le(Cp(),Ap(new qt(16777215))),new le(Cn("apple",!0),Fu),new le(Cn("apple",!0),Ep)];c0.forEach(i=>{i.position.set(0,3,1),i.scale.setScalar(.01),i.frustumCulled=!1,pe.add(i)});Re(1,()=>c0.forEach(i=>i.removeFromParent()));gn.g.visible=!1;gn.ropes.forEach(i=>i.visible=!1);Tp();/[?&]debug/.test(location.search)&&(window.__o05={folk:ti,G:P,W:Ut,cups:Vi,blinds:Is,wishes:ei,riders:Ci,clashes:t0,spread:In,cloth:Bi,flowers:nr,eaters:$r,mouth:i=>{let t=Oe();return Io(i,t),t},PIC:Me,CUPS:Fi,goods:Be,slots:ki,friends:be,hold:Qe,pairs:rr,ptr:ze,view:Vt,S:st,PB:Ie,pull:Mi,get caps(){return ui},get belts(){return Je},get big(){return Xt},get hint(){return $t},get phase(){return Rt},basket:bn,puppy:bt,down:jp,move:n0,up:Uo,update:Xu,toScreen:(i,t,e)=>{let n=sr(i,t,e);return[n.x,n.y]},render:()=>ii.render(pe,wi),info:ii.info,GRIP:Pn,REG:fe,LANE:oe});if(!/[?&]debug=step/.test(location.search))requestAnimationFrame(o0);else{for(Xu(1/60);jr.length;)a0();ii.render(pe,wi)}document.documentElement.dataset.ready="1";})();
