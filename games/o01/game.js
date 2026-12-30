var Dd=Object.defineProperty;var Ud=(i,t)=>{for(var e in t)Dd(i,e,{get:t[e],enumerable:!0})};var Nd=0,mu=1,Fd=2;var Sf=1,Xl=2,Ai=3,ui=0,on=1,zn=2,Ki=0,ji=1,Zo=2,gu=3,xu=4,ql=5,ys=100,Od=101,kd=102,zd=103,Bd=104,Vd=200,Yl=201,Hd=202,Gd=203,Rc=204,Or=205,Wd=206,Xd=207,qd=208,Yd=209,$d=210,Zd=211,Jd=212,Kd=213,jd=214,Pc=0,Ic=1,Lc=2,tr=3,Dc=4,Uc=5,Nc=6,Fc=7,$l=0,Qd=1,tp=2,Qi=0,ep=1,np=2,ip=3,sp=4,rp=5,op=6,Zl=7;var wf=300,er=301,nr=302,Oc=303,kc=304,ya=306,kr=1e3,Ss=1001,zc=1002,yn=1003,ap=1004;var xo=1005;var Zn=1006,Ka=1007;var Ti=1008;var Pi=1009,Af=1010,Ef=1011,zr=1012,Jl=1013,ws=1014,Jn=1015,Xr=1016,Kl=1017,jl=1018,ir=1020,Tf=35902,Cf=1021,Rf=1022,vn=1023,Pf=1024,If=1025,Ks=1026,sr=1027,Ql=1028,th=1029,Lf=1030,eh=1031;var nh=1033,Wo=33776,Xo=33777,qo=33778,Yo=33779,Bc=35840,Vc=35841,Hc=35842,Gc=35843,Wc=36196,Xc=37492,qc=37496,Yc=37808,$c=37809,Zc=37810,Jc=37811,Kc=37812,jc=37813,Qc=37814,tl=37815,el=37816,nl=37817,il=37818,sl=37819,rl=37820,ol=37821,$o=36492,al=36494,cl=36495,Df=36283,ll=36284,hl=36285,ul=36286;var Jo=2300,fl=2301,ja=2302,_u=2400,vu=2401,yu=2402;var cp=3200,lp=3201;var Uf=0,hp=1,Ji="",$n="srgb",cr="srgb-linear",Ma="linear",ye="srgb";var Ns=7680;var Mu=519,up=512,fp=513,dp=514,Nf=515,pp=516,mp=517,gp=518,xp=519,bu=35044,lr=35048;var Su="300 es",Ci=2e3,Ko=2001,ts=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;let n=this._listeners;return n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;let s=this._listeners[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){if(this._listeners===void 0)return;let n=this._listeners[t.type];if(n!==void 0){t.target=this;let s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,t);t.target=null}}},dn=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var Qa=Math.PI/180,dl=180/Math.PI;function qr(){let i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(dn[i&255]+dn[i>>8&255]+dn[i>>16&255]+dn[i>>24&255]+"-"+dn[t&255]+dn[t>>8&255]+"-"+dn[t>>16&15|64]+dn[t>>24&255]+"-"+dn[e&63|128]+dn[e>>8&255]+"-"+dn[e>>16&255]+dn[e>>24&255]+dn[n&255]+dn[n>>8&255]+dn[n>>16&255]+dn[n>>24&255]).toLowerCase()}function xn(i,t,e){return Math.max(t,Math.min(e,i))}function _p(i,t){return(i%t+t)%t}function tc(i,t,e){return(1-e)*i+e*t}function Er(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function In(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}var Ot=class i{constructor(t=0,e=0){i.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(xn(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*n-o*s+t.x,this.y=r*s+o*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Gt=class i{constructor(t,e,n,s,r,o,a,c,l){i.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,c,l)}set(t,e,n,s,r,o,a,c,l){let h=this.elements;return h[0]=t,h[1]=s,h[2]=a,h[3]=e,h[4]=r,h[5]=c,h[6]=n,h[7]=o,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[3],c=n[6],l=n[1],h=n[4],u=n[7],f=n[2],d=n[5],m=n[8],x=s[0],g=s[3],p=s[6],_=s[1],v=s[4],y=s[7],T=s[2],E=s[5],C=s[8];return r[0]=o*x+a*_+c*T,r[3]=o*g+a*v+c*E,r[6]=o*p+a*y+c*C,r[1]=l*x+h*_+u*T,r[4]=l*g+h*v+u*E,r[7]=l*p+h*y+u*C,r[2]=f*x+d*_+m*T,r[5]=f*g+d*v+m*E,r[8]=f*p+d*y+m*C,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],h=t[8];return e*o*h-e*a*l-n*r*h+n*a*c+s*r*l-s*o*c}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],h=t[8],u=h*o-a*l,f=a*c-h*r,d=l*r-o*c,m=e*u+n*f+s*d;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/m;return t[0]=u*x,t[1]=(s*l-h*n)*x,t[2]=(a*n-s*o)*x,t[3]=f*x,t[4]=(h*e-s*c)*x,t[5]=(s*r-a*e)*x,t[6]=d*x,t[7]=(n*c-l*e)*x,t[8]=(o*e-n*r)*x,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,o,a){let c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*o+l*a)+o+t,-s*l,s*c,-s*(-l*o+c*a)+a+e,0,0,1),this}scale(t,e){return this.premultiply(ec.makeScale(t,e)),this}rotate(t){return this.premultiply(ec.makeRotation(-t)),this}translate(t,e){return this.premultiply(ec.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},ec=new Gt;function Ff(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function jo(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function vp(){let i=jo("canvas");return i.style.display="block",i}var wu={};function Ur(i){i in wu||(wu[i]=!0,console.warn(i))}function yp(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}function Mp(i){let t=i.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function bp(i){let t=i.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}var oe={enabled:!0,workingColorSpace:cr,spaces:{},convert:function(i,t,e){return this.enabled===!1||t===e||!t||!e||(this.spaces[t].transfer===ye&&(i.r=Ri(i.r),i.g=Ri(i.g),i.b=Ri(i.b)),this.spaces[t].primaries!==this.spaces[e].primaries&&(i.applyMatrix3(this.spaces[t].toXYZ),i.applyMatrix3(this.spaces[e].fromXYZ)),this.spaces[e].transfer===ye&&(i.r=js(i.r),i.g=js(i.g),i.b=js(i.b))),i},fromWorkingColorSpace:function(i,t){return this.convert(i,this.workingColorSpace,t)},toWorkingColorSpace:function(i,t){return this.convert(i,t,this.workingColorSpace)},getPrimaries:function(i){return this.spaces[i].primaries},getTransfer:function(i){return i===Ji?Ma:this.spaces[i].transfer},getLuminanceCoefficients:function(i,t=this.workingColorSpace){return i.fromArray(this.spaces[t].luminanceCoefficients)},define:function(i){Object.assign(this.spaces,i)},_getMatrix:function(i,t,e){return i.copy(this.spaces[t].toXYZ).multiply(this.spaces[e].fromXYZ)},_getDrawingBufferColorSpace:function(i){return this.spaces[i].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(i=this.workingColorSpace){return this.spaces[i].workingColorSpaceConfig.unpackColorSpace}};function Ri(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function js(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var Au=[.64,.33,.3,.6,.15,.06],Eu=[.2126,.7152,.0722],Tu=[.3127,.329],Cu=new Gt().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),Ru=new Gt().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);oe.define({[cr]:{primaries:Au,whitePoint:Tu,transfer:Ma,toXYZ:Cu,fromXYZ:Ru,luminanceCoefficients:Eu,workingColorSpaceConfig:{unpackColorSpace:$n},outputColorSpaceConfig:{drawingBufferColorSpace:$n}},[$n]:{primaries:Au,whitePoint:Tu,transfer:ye,toXYZ:Cu,fromXYZ:Ru,luminanceCoefficients:Eu,outputColorSpaceConfig:{drawingBufferColorSpace:$n}}});var Fs,pl=class{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{Fs===void 0&&(Fs=jo("canvas")),Fs.width=t.width,Fs.height=t.height;let n=Fs.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),e=Fs}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=jo("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=Ri(r[o]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(Ri(e[n]/255)*255):e[n]=Ri(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},Sp=0,Qo=class{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:Sp++}),this.uuid=qr(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(nc(s[o].image)):r.push(nc(s[o]))}else r=nc(s);n.url=r}return e||(t.images[this.uuid]=n),n}};function nc(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?pl.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var wp=0,Bn=class i extends ts{constructor(t=i.DEFAULT_IMAGE,e=i.DEFAULT_MAPPING,n=Ss,s=Ss,r=Zn,o=Ti,a=vn,c=Pi,l=i.DEFAULT_ANISOTROPY,h=Ji){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:wp++}),this.uuid=qr(),this.name="",this.source=new Qo(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=c,this.offset=new Ot(0,0),this.repeat=new Ot(1,1),this.center=new Ot(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Gt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==wf)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case kr:t.x=t.x-Math.floor(t.x);break;case Ss:t.x=t.x<0?0:1;break;case zc:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case kr:t.y=t.y-Math.floor(t.y);break;case Ss:t.y=t.y<0?0:1;break;case zc:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};Bn.DEFAULT_IMAGE=null;Bn.DEFAULT_MAPPING=wf;Bn.DEFAULT_ANISOTROPY=1;var Ee=class i{constructor(t=0,e=0,n=0,s=1){i.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*e+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*e+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*e+o[7]*n+o[11]*s+o[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r,c=t.elements,l=c[0],h=c[4],u=c[8],f=c[1],d=c[5],m=c[9],x=c[2],g=c[6],p=c[10];if(Math.abs(h-f)<.01&&Math.abs(u-x)<.01&&Math.abs(m-g)<.01){if(Math.abs(h+f)<.1&&Math.abs(u+x)<.1&&Math.abs(m+g)<.1&&Math.abs(l+d+p-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let v=(l+1)/2,y=(d+1)/2,T=(p+1)/2,E=(h+f)/4,C=(u+x)/4,I=(m+g)/4;return v>y&&v>T?v<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(v),s=E/n,r=C/n):y>T?y<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(y),n=E/s,r=I/s):T<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(T),n=C/r,s=I/r),this.set(n,s,r,e),this}let _=Math.sqrt((g-m)*(g-m)+(u-x)*(u-x)+(f-h)*(f-h));return Math.abs(_)<.001&&(_=1),this.x=(g-m)/_,this.y=(u-x)/_,this.z=(f-h)/_,this.w=Math.acos((l+d+p-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this.w=Math.max(t.w,Math.min(e.w,this.w)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this.w=Math.max(t,Math.min(e,this.w)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},ml=class extends ts{constructor(t=1,e=1,n={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new Ee(0,0,t,e),this.scissorTest=!1,this.viewport=new Ee(0,0,t,e);let s={width:t,height:e,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Zn,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);let r=new Bn(s,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);r.flipY=!1,r.generateMipmaps=n.generateMipmaps,r.internalFormat=n.internalFormat,this.textures=[];let o=n.count;for(let a=0;a<o;a++)this.textures[a]=r.clone(),this.textures[a].isRenderTargetTexture=!0;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=n;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let n=0,s=t.textures.length;n<s;n++)this.textures[n]=t.textures[n].clone(),this.textures[n].isRenderTargetTexture=!0;let e=Object.assign({},t.texture.image);return this.texture.source=new Qo(e),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},Ii=class extends ml{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},ta=class extends Bn{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=yn,this.minFilter=yn,this.wrapR=Ss,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var gl=class extends Bn{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=yn,this.minFilter=yn,this.wrapR=Ss,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var nn=class{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,o,a){let c=n[s+0],l=n[s+1],h=n[s+2],u=n[s+3],f=r[o+0],d=r[o+1],m=r[o+2],x=r[o+3];if(a===0){t[e+0]=c,t[e+1]=l,t[e+2]=h,t[e+3]=u;return}if(a===1){t[e+0]=f,t[e+1]=d,t[e+2]=m,t[e+3]=x;return}if(u!==x||c!==f||l!==d||h!==m){let g=1-a,p=c*f+l*d+h*m+u*x,_=p>=0?1:-1,v=1-p*p;if(v>Number.EPSILON){let T=Math.sqrt(v),E=Math.atan2(T,p*_);g=Math.sin(g*E)/T,a=Math.sin(a*E)/T}let y=a*_;if(c=c*g+f*y,l=l*g+d*y,h=h*g+m*y,u=u*g+x*y,g===1-a){let T=1/Math.sqrt(c*c+l*l+h*h+u*u);c*=T,l*=T,h*=T,u*=T}}t[e]=c,t[e+1]=l,t[e+2]=h,t[e+3]=u}static multiplyQuaternionsFlat(t,e,n,s,r,o){let a=n[s],c=n[s+1],l=n[s+2],h=n[s+3],u=r[o],f=r[o+1],d=r[o+2],m=r[o+3];return t[e]=a*m+h*u+c*d-l*f,t[e+1]=c*m+h*f+l*u-a*d,t[e+2]=l*m+h*d+a*f-c*u,t[e+3]=h*m-a*u-c*f-l*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,s=t._y,r=t._z,o=t._order,a=Math.cos,c=Math.sin,l=a(n/2),h=a(s/2),u=a(r/2),f=c(n/2),d=c(s/2),m=c(r/2);switch(o){case"XYZ":this._x=f*h*u+l*d*m,this._y=l*d*u-f*h*m,this._z=l*h*m+f*d*u,this._w=l*h*u-f*d*m;break;case"YXZ":this._x=f*h*u+l*d*m,this._y=l*d*u-f*h*m,this._z=l*h*m-f*d*u,this._w=l*h*u+f*d*m;break;case"ZXY":this._x=f*h*u-l*d*m,this._y=l*d*u+f*h*m,this._z=l*h*m+f*d*u,this._w=l*h*u-f*d*m;break;case"ZYX":this._x=f*h*u-l*d*m,this._y=l*d*u+f*h*m,this._z=l*h*m-f*d*u,this._w=l*h*u+f*d*m;break;case"YZX":this._x=f*h*u+l*d*m,this._y=l*d*u+f*h*m,this._z=l*h*m-f*d*u,this._w=l*h*u-f*d*m;break;case"XZY":this._x=f*h*u-l*d*m,this._y=l*d*u-f*h*m,this._z=l*h*m+f*d*u,this._w=l*h*u+f*d*m;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],s=e[4],r=e[8],o=e[1],a=e[5],c=e[9],l=e[2],h=e[6],u=e[10],f=n+a+u;if(f>0){let d=.5/Math.sqrt(f+1);this._w=.25/d,this._x=(h-c)*d,this._y=(r-l)*d,this._z=(o-s)*d}else if(n>a&&n>u){let d=2*Math.sqrt(1+n-a-u);this._w=(h-c)/d,this._x=.25*d,this._y=(s+o)/d,this._z=(r+l)/d}else if(a>u){let d=2*Math.sqrt(1+a-n-u);this._w=(r-l)/d,this._x=(s+o)/d,this._y=.25*d,this._z=(c+h)/d}else{let d=2*Math.sqrt(1+u-n-a);this._w=(o-s)/d,this._x=(r+l)/d,this._y=(c+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<Number.EPSILON?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(xn(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,s=t._y,r=t._z,o=t._w,a=e._x,c=e._y,l=e._z,h=e._w;return this._x=n*h+o*a+s*l-r*c,this._y=s*h+o*c+r*a-n*l,this._z=r*h+o*l+n*c-s*a,this._w=o*h-n*a-s*c-r*l,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);let n=this._x,s=this._y,r=this._z,o=this._w,a=o*t._w+n*t._x+s*t._y+r*t._z;if(a<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,a=-a):this.copy(t),a>=1)return this._w=o,this._x=n,this._y=s,this._z=r,this;let c=1-a*a;if(c<=Number.EPSILON){let d=1-e;return this._w=d*o+e*this._w,this._x=d*n+e*this._x,this._y=d*s+e*this._y,this._z=d*r+e*this._z,this.normalize(),this}let l=Math.sqrt(c),h=Math.atan2(l,a),u=Math.sin((1-e)*h)/l,f=Math.sin(e*h)/l;return this._w=o*u+this._w*f,this._x=n*u+this._x*f,this._y=s*u+this._y*f,this._z=r*u+this._z*f,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},L=class i{constructor(t=0,e=0,n=0){i.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Pu.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Pu.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=t.elements,o=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(t){let e=this.x,n=this.y,s=this.z,r=t.x,o=t.y,a=t.z,c=t.w,l=2*(o*s-a*n),h=2*(a*e-r*s),u=2*(r*n-o*e);return this.x=e+c*l+o*u-a*h,this.y=n+c*h+a*l-r*u,this.z=s+c*u+r*h-o*l,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,s=t.y,r=t.z,o=e.x,a=e.y,c=e.z;return this.x=s*c-r*a,this.y=r*o-n*c,this.z=n*a-s*o,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return ic.copy(this).projectOnVector(t),this.sub(ic)}reflect(t){return this.sub(ic.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(xn(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},ic=new L,Pu=new nn,Li=class{constructor(t=new L(1/0,1/0,1/0),e=new L(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(ei.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(ei.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=ei.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,ei):ei.fromBufferAttribute(r,o),ei.applyMatrix4(t.matrixWorld),this.expandByPoint(ei);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),_o.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),_o.copy(n.boundingBox)),_o.applyMatrix4(t.matrixWorld),this.union(_o)}let s=t.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,ei),ei.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(Tr),vo.subVectors(this.max,Tr),Os.subVectors(t.a,Tr),ks.subVectors(t.b,Tr),zs.subVectors(t.c,Tr),Wi.subVectors(ks,Os),Xi.subVectors(zs,ks),ds.subVectors(Os,zs);let e=[0,-Wi.z,Wi.y,0,-Xi.z,Xi.y,0,-ds.z,ds.y,Wi.z,0,-Wi.x,Xi.z,0,-Xi.x,ds.z,0,-ds.x,-Wi.y,Wi.x,0,-Xi.y,Xi.x,0,-ds.y,ds.x,0];return!sc(e,Os,ks,zs,vo)||(e=[1,0,0,0,1,0,0,0,1],!sc(e,Os,ks,zs,vo))?!1:(yo.crossVectors(Wi,Xi),e=[yo.x,yo.y,yo.z],sc(e,Os,ks,zs,vo))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,ei).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(ei).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(yi[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),yi[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),yi[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),yi[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),yi[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),yi[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),yi[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),yi[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(yi),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}},yi=[new L,new L,new L,new L,new L,new L,new L,new L],ei=new L,_o=new Li,Os=new L,ks=new L,zs=new L,Wi=new L,Xi=new L,ds=new L,Tr=new L,vo=new L,yo=new L,ps=new L;function sc(i,t,e,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){ps.fromArray(i,r);let a=s.x*Math.abs(ps.x)+s.y*Math.abs(ps.y)+s.z*Math.abs(ps.z),c=t.dot(ps),l=e.dot(ps),h=n.dot(ps);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>a)return!1}return!0}var Ap=new Li,Cr=new L,rc=new L,Di=class{constructor(t=new L,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):Ap.setFromPoints(t).getCenter(n);let s=0;for(let r=0,o=t.length;r<o;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;Cr.subVectors(t,this.center);let e=Cr.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(Cr,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(rc.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(Cr.copy(t.center).add(rc)),this.expandByPoint(Cr.copy(t.center).sub(rc))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}},Mi=new L,oc=new L,Mo=new L,qi=new L,ac=new L,bo=new L,cc=new L,Br=class{constructor(t=new L,e=new L(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Mi)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=Mi.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Mi.copy(this.origin).addScaledVector(this.direction,e),Mi.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){oc.copy(t).add(e).multiplyScalar(.5),Mo.copy(e).sub(t).normalize(),qi.copy(this.origin).sub(oc);let r=t.distanceTo(e)*.5,o=-this.direction.dot(Mo),a=qi.dot(this.direction),c=-qi.dot(Mo),l=qi.lengthSq(),h=Math.abs(1-o*o),u,f,d,m;if(h>0)if(u=o*c-a,f=o*a-c,m=r*h,u>=0)if(f>=-m)if(f<=m){let x=1/h;u*=x,f*=x,d=u*(u+o*f+2*a)+f*(o*u+f+2*c)+l}else f=r,u=Math.max(0,-(o*f+a)),d=-u*u+f*(f+2*c)+l;else f=-r,u=Math.max(0,-(o*f+a)),d=-u*u+f*(f+2*c)+l;else f<=-m?(u=Math.max(0,-(-o*r+a)),f=u>0?-r:Math.min(Math.max(-r,-c),r),d=-u*u+f*(f+2*c)+l):f<=m?(u=0,f=Math.min(Math.max(-r,-c),r),d=f*(f+2*c)+l):(u=Math.max(0,-(o*r+a)),f=u>0?r:Math.min(Math.max(-r,-c),r),d=-u*u+f*(f+2*c)+l);else f=o>0?-r:r,u=Math.max(0,-(o*f+a)),d=-u*u+f*(f+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,u),s&&s.copy(oc).addScaledVector(Mo,f),d}intersectSphere(t,e){Mi.subVectors(t.center,this.origin);let n=Mi.dot(this.direction),s=Mi.dot(Mi)-n*n,r=t.radius*t.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=n-o,c=n+o;return c<0?null:a<0?this.at(c,e):this.at(a,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,o,a,c,l=1/this.direction.x,h=1/this.direction.y,u=1/this.direction.z,f=this.origin;return l>=0?(n=(t.min.x-f.x)*l,s=(t.max.x-f.x)*l):(n=(t.max.x-f.x)*l,s=(t.min.x-f.x)*l),h>=0?(r=(t.min.y-f.y)*h,o=(t.max.y-f.y)*h):(r=(t.max.y-f.y)*h,o=(t.min.y-f.y)*h),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),u>=0?(a=(t.min.z-f.z)*u,c=(t.max.z-f.z)*u):(a=(t.max.z-f.z)*u,c=(t.min.z-f.z)*u),n>c||a>s)||((a>n||n!==n)&&(n=a),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,Mi)!==null}intersectTriangle(t,e,n,s,r){ac.subVectors(e,t),bo.subVectors(n,t),cc.crossVectors(ac,bo);let o=this.direction.dot(cc),a;if(o>0){if(s)return null;a=1}else if(o<0)a=-1,o=-o;else return null;qi.subVectors(this.origin,t);let c=a*this.direction.dot(bo.crossVectors(qi,bo));if(c<0)return null;let l=a*this.direction.dot(ac.cross(qi));if(l<0||c+l>o)return null;let h=-a*qi.dot(cc);return h<0?null:this.at(h/o,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},ae=class i{constructor(t,e,n,s,r,o,a,c,l,h,u,f,d,m,x,g){i.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,c,l,h,u,f,d,m,x,g)}set(t,e,n,s,r,o,a,c,l,h,u,f,d,m,x,g){let p=this.elements;return p[0]=t,p[4]=e,p[8]=n,p[12]=s,p[1]=r,p[5]=o,p[9]=a,p[13]=c,p[2]=l,p[6]=h,p[10]=u,p[14]=f,p[3]=d,p[7]=m,p[11]=x,p[15]=g,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){let e=this.elements,n=t.elements,s=1/Bs.setFromMatrixColumn(t,0).length(),r=1/Bs.setFromMatrixColumn(t,1).length(),o=1/Bs.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*o,e[9]=n[9]*o,e[10]=n[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,s=t.y,r=t.z,o=Math.cos(n),a=Math.sin(n),c=Math.cos(s),l=Math.sin(s),h=Math.cos(r),u=Math.sin(r);if(t.order==="XYZ"){let f=o*h,d=o*u,m=a*h,x=a*u;e[0]=c*h,e[4]=-c*u,e[8]=l,e[1]=d+m*l,e[5]=f-x*l,e[9]=-a*c,e[2]=x-f*l,e[6]=m+d*l,e[10]=o*c}else if(t.order==="YXZ"){let f=c*h,d=c*u,m=l*h,x=l*u;e[0]=f+x*a,e[4]=m*a-d,e[8]=o*l,e[1]=o*u,e[5]=o*h,e[9]=-a,e[2]=d*a-m,e[6]=x+f*a,e[10]=o*c}else if(t.order==="ZXY"){let f=c*h,d=c*u,m=l*h,x=l*u;e[0]=f-x*a,e[4]=-o*u,e[8]=m+d*a,e[1]=d+m*a,e[5]=o*h,e[9]=x-f*a,e[2]=-o*l,e[6]=a,e[10]=o*c}else if(t.order==="ZYX"){let f=o*h,d=o*u,m=a*h,x=a*u;e[0]=c*h,e[4]=m*l-d,e[8]=f*l+x,e[1]=c*u,e[5]=x*l+f,e[9]=d*l-m,e[2]=-l,e[6]=a*c,e[10]=o*c}else if(t.order==="YZX"){let f=o*c,d=o*l,m=a*c,x=a*l;e[0]=c*h,e[4]=x-f*u,e[8]=m*u+d,e[1]=u,e[5]=o*h,e[9]=-a*h,e[2]=-l*h,e[6]=d*u+m,e[10]=f-x*u}else if(t.order==="XZY"){let f=o*c,d=o*l,m=a*c,x=a*l;e[0]=c*h,e[4]=-u,e[8]=l*h,e[1]=f*u+x,e[5]=o*h,e[9]=d*u-m,e[2]=m*u-d,e[6]=a*h,e[10]=x*u+f}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(Ep,t,Tp)}lookAt(t,e,n){let s=this.elements;return On.subVectors(t,e),On.lengthSq()===0&&(On.z=1),On.normalize(),Yi.crossVectors(n,On),Yi.lengthSq()===0&&(Math.abs(n.z)===1?On.x+=1e-4:On.z+=1e-4,On.normalize(),Yi.crossVectors(n,On)),Yi.normalize(),So.crossVectors(On,Yi),s[0]=Yi.x,s[4]=So.x,s[8]=On.x,s[1]=Yi.y,s[5]=So.y,s[9]=On.y,s[2]=Yi.z,s[6]=So.z,s[10]=On.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[4],c=n[8],l=n[12],h=n[1],u=n[5],f=n[9],d=n[13],m=n[2],x=n[6],g=n[10],p=n[14],_=n[3],v=n[7],y=n[11],T=n[15],E=s[0],C=s[4],I=s[8],b=s[12],M=s[1],R=s[5],N=s[9],U=s[13],z=s[2],X=s[6],B=s[10],$=s[14],V=s[3],j=s[7],rt=s[11],yt=s[15];return r[0]=o*E+a*M+c*z+l*V,r[4]=o*C+a*R+c*X+l*j,r[8]=o*I+a*N+c*B+l*rt,r[12]=o*b+a*U+c*$+l*yt,r[1]=h*E+u*M+f*z+d*V,r[5]=h*C+u*R+f*X+d*j,r[9]=h*I+u*N+f*B+d*rt,r[13]=h*b+u*U+f*$+d*yt,r[2]=m*E+x*M+g*z+p*V,r[6]=m*C+x*R+g*X+p*j,r[10]=m*I+x*N+g*B+p*rt,r[14]=m*b+x*U+g*$+p*yt,r[3]=_*E+v*M+y*z+T*V,r[7]=_*C+v*R+y*X+T*j,r[11]=_*I+v*N+y*B+T*rt,r[15]=_*b+v*U+y*$+T*yt,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],o=t[1],a=t[5],c=t[9],l=t[13],h=t[2],u=t[6],f=t[10],d=t[14],m=t[3],x=t[7],g=t[11],p=t[15];return m*(+r*c*u-s*l*u-r*a*f+n*l*f+s*a*d-n*c*d)+x*(+e*c*d-e*l*f+r*o*f-s*o*d+s*l*h-r*c*h)+g*(+e*l*u-e*a*d-r*o*u+n*o*d+r*a*h-n*l*h)+p*(-s*a*h-e*c*u+e*a*f+s*o*u-n*o*f+n*c*h)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],c=t[6],l=t[7],h=t[8],u=t[9],f=t[10],d=t[11],m=t[12],x=t[13],g=t[14],p=t[15],_=u*g*l-x*f*l+x*c*d-a*g*d-u*c*p+a*f*p,v=m*f*l-h*g*l-m*c*d+o*g*d+h*c*p-o*f*p,y=h*x*l-m*u*l+m*a*d-o*x*d-h*a*p+o*u*p,T=m*u*c-h*x*c-m*a*f+o*x*f+h*a*g-o*u*g,E=e*_+n*v+s*y+r*T;if(E===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let C=1/E;return t[0]=_*C,t[1]=(x*f*r-u*g*r-x*s*d+n*g*d+u*s*p-n*f*p)*C,t[2]=(a*g*r-x*c*r+x*s*l-n*g*l-a*s*p+n*c*p)*C,t[3]=(u*c*r-a*f*r-u*s*l+n*f*l+a*s*d-n*c*d)*C,t[4]=v*C,t[5]=(h*g*r-m*f*r+m*s*d-e*g*d-h*s*p+e*f*p)*C,t[6]=(m*c*r-o*g*r-m*s*l+e*g*l+o*s*p-e*c*p)*C,t[7]=(o*f*r-h*c*r+h*s*l-e*f*l-o*s*d+e*c*d)*C,t[8]=y*C,t[9]=(m*u*r-h*x*r-m*n*d+e*x*d+h*n*p-e*u*p)*C,t[10]=(o*x*r-m*a*r+m*n*l-e*x*l-o*n*p+e*a*p)*C,t[11]=(h*a*r-o*u*r-h*n*l+e*u*l+o*n*d-e*a*d)*C,t[12]=T*C,t[13]=(h*x*s-m*u*s+m*n*f-e*x*f-h*n*g+e*u*g)*C,t[14]=(m*a*s-o*x*s-m*n*c+e*x*c+o*n*g-e*a*g)*C,t[15]=(o*u*s-h*a*s+h*n*c-e*u*c-o*n*f+e*a*f)*C,this}scale(t){let e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),s=Math.sin(e),r=1-n,o=t.x,a=t.y,c=t.z,l=r*o,h=r*a;return this.set(l*o+n,l*a-s*c,l*c+s*a,0,l*a+s*c,h*a+n,h*c-s*o,0,l*c-s*a,h*c+s*o,r*c*c+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,o){return this.set(1,n,r,0,t,1,o,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){let s=this.elements,r=e._x,o=e._y,a=e._z,c=e._w,l=r+r,h=o+o,u=a+a,f=r*l,d=r*h,m=r*u,x=o*h,g=o*u,p=a*u,_=c*l,v=c*h,y=c*u,T=n.x,E=n.y,C=n.z;return s[0]=(1-(x+p))*T,s[1]=(d+y)*T,s[2]=(m-v)*T,s[3]=0,s[4]=(d-y)*E,s[5]=(1-(f+p))*E,s[6]=(g+_)*E,s[7]=0,s[8]=(m+v)*C,s[9]=(g-_)*C,s[10]=(1-(f+x))*C,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){let s=this.elements,r=Bs.set(s[0],s[1],s[2]).length(),o=Bs.set(s[4],s[5],s[6]).length(),a=Bs.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),t.x=s[12],t.y=s[13],t.z=s[14],ni.copy(this);let l=1/r,h=1/o,u=1/a;return ni.elements[0]*=l,ni.elements[1]*=l,ni.elements[2]*=l,ni.elements[4]*=h,ni.elements[5]*=h,ni.elements[6]*=h,ni.elements[8]*=u,ni.elements[9]*=u,ni.elements[10]*=u,e.setFromRotationMatrix(ni),n.x=r,n.y=o,n.z=a,this}makePerspective(t,e,n,s,r,o,a=Ci){let c=this.elements,l=2*r/(e-t),h=2*r/(n-s),u=(e+t)/(e-t),f=(n+s)/(n-s),d,m;if(a===Ci)d=-(o+r)/(o-r),m=-2*o*r/(o-r);else if(a===Ko)d=-o/(o-r),m=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return c[0]=l,c[4]=0,c[8]=u,c[12]=0,c[1]=0,c[5]=h,c[9]=f,c[13]=0,c[2]=0,c[6]=0,c[10]=d,c[14]=m,c[3]=0,c[7]=0,c[11]=-1,c[15]=0,this}makeOrthographic(t,e,n,s,r,o,a=Ci){let c=this.elements,l=1/(e-t),h=1/(n-s),u=1/(o-r),f=(e+t)*l,d=(n+s)*h,m,x;if(a===Ci)m=(o+r)*u,x=-2*u;else if(a===Ko)m=r*u,x=-1*u;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return c[0]=2*l,c[4]=0,c[8]=0,c[12]=-f,c[1]=0,c[5]=2*h,c[9]=0,c[13]=-d,c[2]=0,c[6]=0,c[10]=x,c[14]=-m,c[3]=0,c[7]=0,c[11]=0,c[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},Bs=new L,ni=new ae,Ep=new L(0,0,0),Tp=new L(1,1,1),Yi=new L,So=new L,On=new L,Iu=new ae,Lu=new nn,Mn=class i{constructor(t=0,e=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let s=t.elements,r=s[0],o=s[4],a=s[8],c=s[1],l=s[5],h=s[9],u=s[2],f=s[6],d=s[10];switch(e){case"XYZ":this._y=Math.asin(xn(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(f,l),this._z=0);break;case"YXZ":this._x=Math.asin(-xn(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,d),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-u,r),this._z=0);break;case"ZXY":this._x=Math.asin(xn(f,-1,1)),Math.abs(f)<.9999999?(this._y=Math.atan2(-u,d),this._z=Math.atan2(-o,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-xn(u,-1,1)),Math.abs(u)<.9999999?(this._x=Math.atan2(f,d),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-o,l));break;case"YZX":this._z=Math.asin(xn(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-u,r)):(this._x=0,this._y=Math.atan2(a,d));break;case"XZY":this._z=Math.asin(-xn(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(f,l),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,d),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return Iu.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Iu,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Lu.setFromEuler(this),this.setFromQuaternion(Lu,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Mn.DEFAULT_ORDER="XYZ";var ea=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},Cp=0,Du=new L,Vs=new nn,bi=new ae,wo=new L,Rr=new L,Rp=new L,Pp=new nn,Uu=new L(1,0,0),Nu=new L(0,1,0),Fu=new L(0,0,1),Ou={type:"added"},Ip={type:"removed"},Hs={type:"childadded",child:null},lc={type:"childremoved",child:null},an=class i extends ts{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:Cp++}),this.uuid=qr(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let t=new L,e=new Mn,n=new nn,s=new L(1,1,1);function r(){n.setFromEuler(e,!1)}function o(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new ae},normalMatrix:{value:new Gt}}),this.matrix=new ae,this.matrixWorld=new ae,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new ea,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Vs.setFromAxisAngle(t,e),this.quaternion.multiply(Vs),this}rotateOnWorldAxis(t,e){return Vs.setFromAxisAngle(t,e),this.quaternion.premultiply(Vs),this}rotateX(t){return this.rotateOnAxis(Uu,t)}rotateY(t){return this.rotateOnAxis(Nu,t)}rotateZ(t){return this.rotateOnAxis(Fu,t)}translateOnAxis(t,e){return Du.copy(t).applyQuaternion(this.quaternion),this.position.add(Du.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Uu,t)}translateY(t){return this.translateOnAxis(Nu,t)}translateZ(t){return this.translateOnAxis(Fu,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(bi.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?wo.copy(t):wo.set(t,e,n);let s=this.parent;this.updateWorldMatrix(!0,!1),Rr.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?bi.lookAt(Rr,wo,this.up):bi.lookAt(wo,Rr,this.up),this.quaternion.setFromRotationMatrix(bi),s&&(bi.extractRotation(s.matrixWorld),Vs.setFromRotationMatrix(bi),this.quaternion.premultiply(Vs.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Ou),Hs.child=t,this.dispatchEvent(Hs),Hs.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Ip),lc.child=t,this.dispatchEvent(lc),lc.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),bi.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),bi.multiply(t.parent.matrixWorld)),t.applyMatrix4(bi),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Ou),Hs.child=t,this.dispatchEvent(Hs),Hs.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){let o=this.children[n].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Rr,t,Rp),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Rr,Pp,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){let n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(a=>({boxInitialized:a.boxInitialized,boxMin:a.box.min.toArray(),boxMax:a.box.max.toArray(),sphereInitialized:a.sphereInitialized,sphereRadius:a.sphere.radius,sphereCenter:a.sphere.center.toArray()})),s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(a,c){return a[c.uuid]===void 0&&(a[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let c=a.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){let u=c[l];r(t.shapes,u)}else r(t.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let c=0,l=this.material.length;c<l;c++)a.push(r(t.materials,this.material[c]));s.material=a}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let c=this.animations[a];s.animations.push(r(t.animations,c))}}if(e){let a=o(t.geometries),c=o(t.materials),l=o(t.textures),h=o(t.images),u=o(t.shapes),f=o(t.skeletons),d=o(t.animations),m=o(t.nodes);a.length>0&&(n.geometries=a),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),h.length>0&&(n.images=h),u.length>0&&(n.shapes=u),f.length>0&&(n.skeletons=f),d.length>0&&(n.animations=d),m.length>0&&(n.nodes=m)}return n.object=s,n;function o(a){let c=[];for(let l in a){let h=a[l];delete h.metadata,c.push(h)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let s=t.children[n];this.add(s.clone())}return this}};an.DEFAULT_UP=new L(0,1,0);an.DEFAULT_MATRIX_AUTO_UPDATE=!0;an.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var ii=new L,Si=new L,hc=new L,wi=new L,Gs=new L,Ws=new L,ku=new L,uc=new L,fc=new L,dc=new L,pc=new Ee,mc=new Ee,gc=new Ee,Ms=class i{constructor(t=new L,e=new L,n=new L){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),ii.subVectors(t,e),s.cross(ii);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){ii.subVectors(s,e),Si.subVectors(n,e),hc.subVectors(t,e);let o=ii.dot(ii),a=ii.dot(Si),c=ii.dot(hc),l=Si.dot(Si),h=Si.dot(hc),u=o*l-a*a;if(u===0)return r.set(0,0,0),null;let f=1/u,d=(l*c-a*h)*f,m=(o*h-a*c)*f;return r.set(1-d-m,m,d)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,wi)===null?!1:wi.x>=0&&wi.y>=0&&wi.x+wi.y<=1}static getInterpolation(t,e,n,s,r,o,a,c){return this.getBarycoord(t,e,n,s,wi)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,wi.x),c.addScaledVector(o,wi.y),c.addScaledVector(a,wi.z),c)}static getInterpolatedAttribute(t,e,n,s,r,o){return pc.setScalar(0),mc.setScalar(0),gc.setScalar(0),pc.fromBufferAttribute(t,e),mc.fromBufferAttribute(t,n),gc.fromBufferAttribute(t,s),o.setScalar(0),o.addScaledVector(pc,r.x),o.addScaledVector(mc,r.y),o.addScaledVector(gc,r.z),o}static isFrontFacing(t,e,n,s){return ii.subVectors(n,e),Si.subVectors(t,e),ii.cross(Si).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return ii.subVectors(this.c,this.b),Si.subVectors(this.a,this.b),ii.cross(Si).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return i.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return i.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return i.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return i.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return i.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,s=this.b,r=this.c,o,a;Gs.subVectors(s,n),Ws.subVectors(r,n),uc.subVectors(t,n);let c=Gs.dot(uc),l=Ws.dot(uc);if(c<=0&&l<=0)return e.copy(n);fc.subVectors(t,s);let h=Gs.dot(fc),u=Ws.dot(fc);if(h>=0&&u<=h)return e.copy(s);let f=c*u-h*l;if(f<=0&&c>=0&&h<=0)return o=c/(c-h),e.copy(n).addScaledVector(Gs,o);dc.subVectors(t,r);let d=Gs.dot(dc),m=Ws.dot(dc);if(m>=0&&d<=m)return e.copy(r);let x=d*l-c*m;if(x<=0&&l>=0&&m<=0)return a=l/(l-m),e.copy(n).addScaledVector(Ws,a);let g=h*m-d*u;if(g<=0&&u-h>=0&&d-m>=0)return ku.subVectors(r,s),a=(u-h)/(u-h+(d-m)),e.copy(s).addScaledVector(ku,a);let p=1/(g+x+f);return o=x*p,a=f*p,e.copy(n).addScaledVector(Gs,o).addScaledVector(Ws,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},Of={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},$i={h:0,s:0,l:0},Ao={h:0,s:0,l:0};function xc(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}var vt=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=$n){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,oe.toWorkingColorSpace(this,e),this}setRGB(t,e,n,s=oe.workingColorSpace){return this.r=t,this.g=e,this.b=n,oe.toWorkingColorSpace(this,s),this}setHSL(t,e,n,s=oe.workingColorSpace){if(t=_p(t,1),e=xn(e,0,1),n=xn(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,o=2*n-r;this.r=xc(o,r,t+1/3),this.g=xc(o,r,t),this.b=xc(o,r,t-1/3)}return oe.toWorkingColorSpace(this,s),this}setStyle(t,e=$n){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=$n){let n=Of[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Ri(t.r),this.g=Ri(t.g),this.b=Ri(t.b),this}copyLinearToSRGB(t){return this.r=js(t.r),this.g=js(t.g),this.b=js(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=$n){return oe.fromWorkingColorSpace(pn.copy(this),t),Math.round(xn(pn.r*255,0,255))*65536+Math.round(xn(pn.g*255,0,255))*256+Math.round(xn(pn.b*255,0,255))}getHexString(t=$n){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=oe.workingColorSpace){oe.fromWorkingColorSpace(pn.copy(this),e);let n=pn.r,s=pn.g,r=pn.b,o=Math.max(n,s,r),a=Math.min(n,s,r),c,l,h=(a+o)/2;if(a===o)c=0,l=0;else{let u=o-a;switch(l=h<=.5?u/(o+a):u/(2-o-a),o){case n:c=(s-r)/u+(s<r?6:0);break;case s:c=(r-n)/u+2;break;case r:c=(n-s)/u+4;break}c/=6}return t.h=c,t.s=l,t.l=h,t}getRGB(t,e=oe.workingColorSpace){return oe.fromWorkingColorSpace(pn.copy(this),e),t.r=pn.r,t.g=pn.g,t.b=pn.b,t}getStyle(t=$n){oe.fromWorkingColorSpace(pn.copy(this),t);let e=pn.r,n=pn.g,s=pn.b;return t!==$n?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL($i),this.setHSL($i.h+t,$i.s+e,$i.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL($i),t.getHSL(Ao);let n=tc($i.h,Ao.h,e),s=tc($i.s,Ao.s,e),r=tc($i.l,Ao.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},pn=new vt;vt.NAMES=Of;var Lp=0,Ui=class extends ts{static get type(){return"Material"}get type(){return this.constructor.type}set type(t){}constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Lp++}),this.uuid=qr(),this.name="",this.blending=ji,this.side=ui,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=Rc,this.blendDst=Or,this.blendEquation=ys,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new vt(0,0,0),this.blendAlpha=0,this.depthFunc=tr,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Mu,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=Ns,this.stencilZFail=Ns,this.stencilZPass=Ns,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==ji&&(n.blending=this.blending),this.side!==ui&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==Rc&&(n.blendSrc=this.blendSrc),this.blendDst!==Or&&(n.blendDst=this.blendDst),this.blendEquation!==ys&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==tr&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Mu&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==Ns&&(n.stencilFail=this.stencilFail),this.stencilZFail!==Ns&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==Ns&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let o=[];for(let a in r){let c=r[a];delete c.metadata,o.push(c)}return o}if(e){let r=s(t.textures),o=s(t.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}},na=class extends Ui{static get type(){return"MeshBasicMaterial"}constructor(t){super(),this.isMeshBasicMaterial=!0,this.color=new vt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Mn,this.combine=$l,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}};var Ge=new L,Eo=new Ot,jt=class{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=bu,this.updateRanges=[],this.gpuType=Jn,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Eo.fromBufferAttribute(this,e),Eo.applyMatrix3(t),this.setXY(e,Eo.x,Eo.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)Ge.fromBufferAttribute(this,e),Ge.applyMatrix3(t),this.setXYZ(e,Ge.x,Ge.y,Ge.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)Ge.fromBufferAttribute(this,e),Ge.applyMatrix4(t),this.setXYZ(e,Ge.x,Ge.y,Ge.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)Ge.fromBufferAttribute(this,e),Ge.applyNormalMatrix(t),this.setXYZ(e,Ge.x,Ge.y,Ge.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)Ge.fromBufferAttribute(this,e),Ge.transformDirection(t),this.setXYZ(e,Ge.x,Ge.y,Ge.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=Er(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=In(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=Er(e,this.array)),e}setX(t,e){return this.normalized&&(e=In(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=Er(e,this.array)),e}setY(t,e){return this.normalized&&(e=In(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=Er(e,this.array)),e}setZ(t,e){return this.normalized&&(e=In(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=Er(e,this.array)),e}setW(t,e){return this.normalized&&(e=In(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=In(e,this.array),n=In(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=In(e,this.array),n=In(n,this.array),s=In(s,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=In(e,this.array),n=In(n,this.array),s=In(s,this.array),r=In(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==bu&&(t.usage=this.usage),t}};var ia=class extends jt{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var sa=class extends jt{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var Ie=class extends jt{constructor(t,e,n){super(new Float32Array(t),e,n)}},Dp=0,Yn=new ae,_c=new an,Xs=new L,kn=new Li,Pr=new Li,en=new L,Jt=class i extends ts{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Dp++}),this.uuid=qr(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Ff(t)?sa:ia)(t,1):this.index=t,this}setIndirect(t){return this.indirect=t,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Gt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return Yn.makeRotationFromQuaternion(t),this.applyMatrix4(Yn),this}rotateX(t){return Yn.makeRotationX(t),this.applyMatrix4(Yn),this}rotateY(t){return Yn.makeRotationY(t),this.applyMatrix4(Yn),this}rotateZ(t){return Yn.makeRotationZ(t),this.applyMatrix4(Yn),this}translate(t,e,n){return Yn.makeTranslation(t,e,n),this.applyMatrix4(Yn),this}scale(t,e,n){return Yn.makeScale(t,e,n),this.applyMatrix4(Yn),this}lookAt(t){return _c.lookAt(t),_c.updateMatrix(),this.applyMatrix4(_c.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Xs).negate(),this.translate(Xs.x,Xs.y,Xs.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let s=0,r=t.length;s<r;s++){let o=t[s];n.push(o.x,o.y,o.z||0)}this.setAttribute("position",new Ie(n,3))}else{for(let n=0,s=e.count;n<s;n++){let r=t[n];e.setXYZ(n,r.x,r.y,r.z||0)}t.length>e.count&&console.warn("THREE.BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Li);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new L(-1/0,-1/0,-1/0),new L(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){let r=e[n];kn.setFromBufferAttribute(r),this.morphTargetsRelative?(en.addVectors(this.boundingBox.min,kn.min),this.boundingBox.expandByPoint(en),en.addVectors(this.boundingBox.max,kn.max),this.boundingBox.expandByPoint(en)):(this.boundingBox.expandByPoint(kn.min),this.boundingBox.expandByPoint(kn.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Di);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new L,1/0);return}if(t){let n=this.boundingSphere.center;if(kn.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){let a=e[r];Pr.setFromBufferAttribute(a),this.morphTargetsRelative?(en.addVectors(kn.min,Pr.min),kn.expandByPoint(en),en.addVectors(kn.max,Pr.max),kn.expandByPoint(en)):(kn.expandByPoint(Pr.min),kn.expandByPoint(Pr.max))}kn.getCenter(n);let s=0;for(let r=0,o=t.count;r<o;r++)en.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(en));if(e)for(let r=0,o=e.length;r<o;r++){let a=e[r],c=this.morphTargetsRelative;for(let l=0,h=a.count;l<h;l++)en.fromBufferAttribute(a,l),c&&(Xs.fromBufferAttribute(t,l),en.add(Xs)),s=Math.max(s,n.distanceToSquared(en))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,s=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new jt(new Float32Array(4*n.count),4));let o=this.getAttribute("tangent"),a=[],c=[];for(let I=0;I<n.count;I++)a[I]=new L,c[I]=new L;let l=new L,h=new L,u=new L,f=new Ot,d=new Ot,m=new Ot,x=new L,g=new L;function p(I,b,M){l.fromBufferAttribute(n,I),h.fromBufferAttribute(n,b),u.fromBufferAttribute(n,M),f.fromBufferAttribute(r,I),d.fromBufferAttribute(r,b),m.fromBufferAttribute(r,M),h.sub(l),u.sub(l),d.sub(f),m.sub(f);let R=1/(d.x*m.y-m.x*d.y);isFinite(R)&&(x.copy(h).multiplyScalar(m.y).addScaledVector(u,-d.y).multiplyScalar(R),g.copy(u).multiplyScalar(d.x).addScaledVector(h,-m.x).multiplyScalar(R),a[I].add(x),a[b].add(x),a[M].add(x),c[I].add(g),c[b].add(g),c[M].add(g))}let _=this.groups;_.length===0&&(_=[{start:0,count:t.count}]);for(let I=0,b=_.length;I<b;++I){let M=_[I],R=M.start,N=M.count;for(let U=R,z=R+N;U<z;U+=3)p(t.getX(U+0),t.getX(U+1),t.getX(U+2))}let v=new L,y=new L,T=new L,E=new L;function C(I){T.fromBufferAttribute(s,I),E.copy(T);let b=a[I];v.copy(b),v.sub(T.multiplyScalar(T.dot(b))).normalize(),y.crossVectors(E,b);let R=y.dot(c[I])<0?-1:1;o.setXYZW(I,v.x,v.y,v.z,R)}for(let I=0,b=_.length;I<b;++I){let M=_[I],R=M.start,N=M.count;for(let U=R,z=R+N;U<z;U+=3)C(t.getX(U+0)),C(t.getX(U+1)),C(t.getX(U+2))}}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new jt(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let f=0,d=n.count;f<d;f++)n.setXYZ(f,0,0,0);let s=new L,r=new L,o=new L,a=new L,c=new L,l=new L,h=new L,u=new L;if(t)for(let f=0,d=t.count;f<d;f+=3){let m=t.getX(f+0),x=t.getX(f+1),g=t.getX(f+2);s.fromBufferAttribute(e,m),r.fromBufferAttribute(e,x),o.fromBufferAttribute(e,g),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),a.fromBufferAttribute(n,m),c.fromBufferAttribute(n,x),l.fromBufferAttribute(n,g),a.add(h),c.add(h),l.add(h),n.setXYZ(m,a.x,a.y,a.z),n.setXYZ(x,c.x,c.y,c.z),n.setXYZ(g,l.x,l.y,l.z)}else for(let f=0,d=e.count;f<d;f+=3)s.fromBufferAttribute(e,f+0),r.fromBufferAttribute(e,f+1),o.fromBufferAttribute(e,f+2),h.subVectors(o,r),u.subVectors(s,r),h.cross(u),n.setXYZ(f+0,h.x,h.y,h.z),n.setXYZ(f+1,h.x,h.y,h.z),n.setXYZ(f+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)en.fromBufferAttribute(t,e),en.normalize(),t.setXYZ(e,en.x,en.y,en.z)}toNonIndexed(){function t(a,c){let l=a.array,h=a.itemSize,u=a.normalized,f=new l.constructor(c.length*h),d=0,m=0;for(let x=0,g=c.length;x<g;x++){a.isInterleavedBufferAttribute?d=c[x]*a.data.stride+a.offset:d=c[x]*h;for(let p=0;p<h;p++)f[m++]=l[d++]}return new jt(f,h,u)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new i,n=this.index.array,s=this.attributes;for(let a in s){let c=s[a],l=t(c,n);e.setAttribute(a,l)}let r=this.morphAttributes;for(let a in r){let c=[],l=r[a];for(let h=0,u=l.length;h<u;h++){let f=l[h],d=t(f,n);c.push(d)}e.morphAttributes[a]=c}e.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,c=o.length;a<c;a++){let l=o[a];e.addGroup(l.start,l.count,l.materialIndex)}return e}toJSON(){let t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(t[l]=c[l]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let c in n){let l=n[c];t.data.attributes[c]=l.toJSON(t.data)}let s={},r=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],h=[];for(let u=0,f=l.length;u<f;u++){let d=l[u];h.push(d.toJSON(t.data))}h.length>0&&(s[c]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(t.data.boundingSphere={center:a.center.toArray(),radius:a.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone(e));let s=t.attributes;for(let l in s){let h=s[l];this.setAttribute(l,h.clone(e))}let r=t.morphAttributes;for(let l in r){let h=[],u=r[l];for(let f=0,d=u.length;f<d;f++)h.push(u[f].clone(e));this.morphAttributes[l]=h}this.morphTargetsRelative=t.morphTargetsRelative;let o=t.groups;for(let l=0,h=o.length;l<h;l++){let u=o[l];this.addGroup(u.start,u.count,u.materialIndex)}let a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());let c=t.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},zu=new ae,ms=new Br,To=new Di,Bu=new L,Co=new L,Ro=new L,Po=new L,vc=new L,Io=new L,Vu=new L,Lo=new L,ue=class extends an{constructor(t=new Jt,e=new na){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,e){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;e.fromBufferAttribute(s,t);let a=this.morphTargetInfluences;if(r&&a){Io.set(0,0,0);for(let c=0,l=r.length;c<l;c++){let h=a[c],u=r[c];h!==0&&(vc.fromBufferAttribute(u,t),o?Io.addScaledVector(vc,h):Io.addScaledVector(vc.sub(e),h))}e.add(Io)}return e}raycast(t,e){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),To.copy(n.boundingSphere),To.applyMatrix4(r),ms.copy(t.ray).recast(t.near),!(To.containsPoint(ms.origin)===!1&&(ms.intersectSphere(To,Bu)===null||ms.origin.distanceToSquared(Bu)>(t.far-t.near)**2))&&(zu.copy(r).invert(),ms.copy(t.ray).applyMatrix4(zu),!(n.boundingBox!==null&&ms.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,ms)))}_computeIntersections(t,e,n){let s,r=this.geometry,o=this.material,a=r.index,c=r.attributes.position,l=r.attributes.uv,h=r.attributes.uv1,u=r.attributes.normal,f=r.groups,d=r.drawRange;if(a!==null)if(Array.isArray(o))for(let m=0,x=f.length;m<x;m++){let g=f[m],p=o[g.materialIndex],_=Math.max(g.start,d.start),v=Math.min(a.count,Math.min(g.start+g.count,d.start+d.count));for(let y=_,T=v;y<T;y+=3){let E=a.getX(y),C=a.getX(y+1),I=a.getX(y+2);s=Do(this,p,t,n,l,h,u,E,C,I),s&&(s.faceIndex=Math.floor(y/3),s.face.materialIndex=g.materialIndex,e.push(s))}}else{let m=Math.max(0,d.start),x=Math.min(a.count,d.start+d.count);for(let g=m,p=x;g<p;g+=3){let _=a.getX(g),v=a.getX(g+1),y=a.getX(g+2);s=Do(this,o,t,n,l,h,u,_,v,y),s&&(s.faceIndex=Math.floor(g/3),e.push(s))}}else if(c!==void 0)if(Array.isArray(o))for(let m=0,x=f.length;m<x;m++){let g=f[m],p=o[g.materialIndex],_=Math.max(g.start,d.start),v=Math.min(c.count,Math.min(g.start+g.count,d.start+d.count));for(let y=_,T=v;y<T;y+=3){let E=y,C=y+1,I=y+2;s=Do(this,p,t,n,l,h,u,E,C,I),s&&(s.faceIndex=Math.floor(y/3),s.face.materialIndex=g.materialIndex,e.push(s))}}else{let m=Math.max(0,d.start),x=Math.min(c.count,d.start+d.count);for(let g=m,p=x;g<p;g+=3){let _=g,v=g+1,y=g+2;s=Do(this,o,t,n,l,h,u,_,v,y),s&&(s.faceIndex=Math.floor(g/3),e.push(s))}}}};function Up(i,t,e,n,s,r,o,a){let c;if(t.side===on?c=n.intersectTriangle(o,r,s,!0,a):c=n.intersectTriangle(s,r,o,t.side===ui,a),c===null)return null;Lo.copy(a),Lo.applyMatrix4(i.matrixWorld);let l=e.ray.origin.distanceTo(Lo);return l<e.near||l>e.far?null:{distance:l,point:Lo.clone(),object:i}}function Do(i,t,e,n,s,r,o,a,c,l){i.getVertexPosition(a,Co),i.getVertexPosition(c,Ro),i.getVertexPosition(l,Po);let h=Up(i,t,e,n,Co,Ro,Po,Vu);if(h){let u=new L;Ms.getBarycoord(Vu,Co,Ro,Po,u),s&&(h.uv=Ms.getInterpolatedAttribute(s,a,c,l,u,new Ot)),r&&(h.uv1=Ms.getInterpolatedAttribute(r,a,c,l,u,new Ot)),o&&(h.normal=Ms.getInterpolatedAttribute(o,a,c,l,u,new L),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let f={a,b:c,c:l,normal:new L,materialIndex:0};Ms.getNormal(Co,Ro,Po,f.normal),h.face=f,h.barycoord=u}return h}var Vr=class i extends Jt{constructor(t=1,e=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let c=[],l=[],h=[],u=[],f=0,d=0;m("z","y","x",-1,-1,n,e,t,o,r,0),m("z","y","x",1,-1,n,e,-t,o,r,1),m("x","z","y",1,1,t,n,e,s,o,2),m("x","z","y",1,-1,t,n,-e,s,o,3),m("x","y","z",1,-1,t,e,n,s,r,4),m("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(c),this.setAttribute("position",new Ie(l,3)),this.setAttribute("normal",new Ie(h,3)),this.setAttribute("uv",new Ie(u,2));function m(x,g,p,_,v,y,T,E,C,I,b){let M=y/C,R=T/I,N=y/2,U=T/2,z=E/2,X=C+1,B=I+1,$=0,V=0,j=new L;for(let rt=0;rt<B;rt++){let yt=rt*R-U;for(let Yt=0;Yt<X;Yt++){let xe=Yt*M-N;j[x]=xe*_,j[g]=yt*v,j[p]=z,l.push(j.x,j.y,j.z),j[x]=0,j[g]=0,j[p]=E>0?1:-1,h.push(j.x,j.y,j.z),u.push(Yt/C),u.push(1-rt/I),$+=1}}for(let rt=0;rt<I;rt++)for(let yt=0;yt<C;yt++){let Yt=f+yt+X*rt,xe=f+yt+X*(rt+1),Y=f+(yt+1)+X*(rt+1),nt=f+(yt+1)+X*rt;c.push(Yt,xe,nt),c.push(xe,Y,nt),V+=6}a.addGroup(d,V,b),d+=V,f+=$}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};function rr(i){let t={};for(let e in i){t[e]={};for(let n in i[e]){let s=i[e][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone():Array.isArray(s)?t[e][n]=s.slice():t[e][n]=s}}return t}function gn(i){let t={};for(let e=0;e<i.length;e++){let n=rr(i[e]);for(let s in n)t[s]=n[s]}return t}function Np(i){let t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function kf(i){let t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:oe.workingColorSpace}var Fp={clone:rr,merge:gn},Op=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,kp=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,Kn=class extends Ui{static get type(){return"ShaderMaterial"}constructor(t){super(),this.isShaderMaterial=!0,this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Op,this.fragmentShader=kp,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=rr(t.uniforms),this.uniformsGroups=Np(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?e.uniforms[s]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[s]={type:"m4",value:o.toArray()}:e.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}},ra=class extends an{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new ae,this.projectionMatrix=new ae,this.projectionMatrixInverse=new ae,this.coordinateSystem=Ci}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},Zi=new L,Hu=new Ot,Gu=new Ot,_n=class extends ra{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=dl*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(Qa*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return dl*2*Math.atan(Math.tan(Qa*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){Zi.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Zi.x,Zi.y).multiplyScalar(-t/Zi.z),Zi.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Zi.x,Zi.y).multiplyScalar(-t/Zi.z)}getViewSize(t,e){return this.getViewBounds(t,Hu,Gu),e.subVectors(Gu,Hu)}setViewOffset(t,e,n,s,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(Qa*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let c=o.fullWidth,l=o.fullHeight;r+=o.offsetX*s/c,e-=o.offsetY*n/l,s*=o.width/c,n*=o.height/l}let a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},qs=-90,Ys=1,xl=class extends an{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new _n(qs,Ys,t,e);s.layers=this.layers,this.add(s);let r=new _n(qs,Ys,t,e);r.layers=this.layers,this.add(r);let o=new _n(qs,Ys,t,e);o.layers=this.layers,this.add(o);let a=new _n(qs,Ys,t,e);a.layers=this.layers,this.add(a);let c=new _n(qs,Ys,t,e);c.layers=this.layers,this.add(c);let l=new _n(qs,Ys,t,e);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,s,r,o,a,c]=e;for(let l of e)this.remove(l);if(t===Ci)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(t===Ko)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let l of e)this.add(l),l.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,c,l,h]=this.children,u=t.getRenderTarget(),f=t.getActiveCubeFace(),d=t.getActiveMipmapLevel(),m=t.xr.enabled;t.xr.enabled=!1;let x=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,s),t.render(e,r),t.setRenderTarget(n,1,s),t.render(e,o),t.setRenderTarget(n,2,s),t.render(e,a),t.setRenderTarget(n,3,s),t.render(e,c),t.setRenderTarget(n,4,s),t.render(e,l),n.texture.generateMipmaps=x,t.setRenderTarget(n,5,s),t.render(e,h),t.setRenderTarget(u,f,d),t.xr.enabled=m,n.texture.needsPMREMUpdate=!0}},oa=class extends Bn{constructor(t,e,n,s,r,o,a,c,l,h){t=t!==void 0?t:[],e=e!==void 0?e:er,super(t,e,n,s,r,o,a,c,l,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},_l=class extends Ii{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new oa(s,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:Zn}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new Vr(5,5,5),r=new Kn({name:"CubemapFromEquirect",uniforms:rr(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:on,blending:Ki});r.uniforms.tEquirect.value=e;let o=new ue(s,r),a=e.minFilter;return e.minFilter===Ti&&(e.minFilter=Zn),new xl(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e,n,s){let r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,n,s);t.setRenderTarget(r)}},yc=new L,zp=new L,Bp=new Gt,Ei=class{constructor(t=new L(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let s=yc.subVectors(n,e).cross(zp.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){let n=t.delta(yc),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let r=-(t.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||Bp.getNormalMatrix(t),s=this.coplanarPoint(yc).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}},gs=new Di,Uo=new L,Hr=class{constructor(t=new Ei,e=new Ei,n=new Ei,s=new Ei,r=new Ei,o=new Ei){this.planes=[t,e,n,s,r,o]}set(t,e,n,s,r,o){let a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Ci){let n=this.planes,s=t.elements,r=s[0],o=s[1],a=s[2],c=s[3],l=s[4],h=s[5],u=s[6],f=s[7],d=s[8],m=s[9],x=s[10],g=s[11],p=s[12],_=s[13],v=s[14],y=s[15];if(n[0].setComponents(c-r,f-l,g-d,y-p).normalize(),n[1].setComponents(c+r,f+l,g+d,y+p).normalize(),n[2].setComponents(c+o,f+h,g+m,y+_).normalize(),n[3].setComponents(c-o,f-h,g-m,y-_).normalize(),n[4].setComponents(c-a,f-u,g-x,y-v).normalize(),e===Ci)n[5].setComponents(c+a,f+u,g+x,y+v).normalize();else if(e===Ko)n[5].setComponents(a,u,x,v).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),gs.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),gs.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(gs)}intersectsSprite(t){return gs.center.set(0,0,0),gs.radius=.7071067811865476,gs.applyMatrix4(t.matrixWorld),this.intersectsSphere(gs)}intersectsSphere(t){let e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let s=e[n];if(Uo.x=s.normal.x>0?t.max.x:t.min.x,Uo.y=s.normal.y>0?t.max.y:t.min.y,Uo.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(Uo)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};function zf(){let i=null,t=!1,e=null,n=null;function s(r,o){e(r,o),n=i.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function Vp(i){let t=new WeakMap;function e(a,c){let l=a.array,h=a.usage,u=l.byteLength,f=i.createBuffer();i.bindBuffer(c,f),i.bufferData(c,l,h),a.onUploadCallback();let d;if(l instanceof Float32Array)d=i.FLOAT;else if(l instanceof Uint16Array)a.isFloat16BufferAttribute?d=i.HALF_FLOAT:d=i.UNSIGNED_SHORT;else if(l instanceof Int16Array)d=i.SHORT;else if(l instanceof Uint32Array)d=i.UNSIGNED_INT;else if(l instanceof Int32Array)d=i.INT;else if(l instanceof Int8Array)d=i.BYTE;else if(l instanceof Uint8Array)d=i.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)d=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:f,type:d,bytesPerElement:l.BYTES_PER_ELEMENT,version:a.version,size:u}}function n(a,c,l){let h=c.array,u=c.updateRanges;if(i.bindBuffer(l,a),u.length===0)i.bufferSubData(l,0,h);else{u.sort((d,m)=>d.start-m.start);let f=0;for(let d=1;d<u.length;d++){let m=u[f],x=u[d];x.start<=m.start+m.count+1?m.count=Math.max(m.count,x.start+x.count-m.start):(++f,u[f]=x)}u.length=f+1;for(let d=0,m=u.length;d<m;d++){let x=u[d];i.bufferSubData(l,x.start*h.BYTES_PER_ELEMENT,h,x.start,x.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),t.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);let c=t.get(a);c&&(i.deleteBuffer(c.buffer),t.delete(a))}function o(a,c){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let h=t.get(a);(!h||h.version<a.version)&&t.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let l=t.get(a);if(l===void 0)t.set(a,e(a,c));else if(l.version<a.version){if(l.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(l.buffer,a,c),l.version=a.version}}return{get:s,remove:r,update:o}}var es=class i extends Jt{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};let r=t/2,o=e/2,a=Math.floor(n),c=Math.floor(s),l=a+1,h=c+1,u=t/a,f=e/c,d=[],m=[],x=[],g=[];for(let p=0;p<h;p++){let _=p*f-o;for(let v=0;v<l;v++){let y=v*u-r;m.push(y,-_,0),x.push(0,0,1),g.push(v/a),g.push(1-p/c)}}for(let p=0;p<c;p++)for(let _=0;_<a;_++){let v=_+l*p,y=_+l*(p+1),T=_+1+l*(p+1),E=_+1+l*p;d.push(v,y,E),d.push(y,T,E)}this.setIndex(d),this.setAttribute("position",new Ie(m,3)),this.setAttribute("normal",new Ie(x,3)),this.setAttribute("uv",new Ie(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.widthSegments,t.heightSegments)}},Hp=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Gp=`#ifdef USE_ALPHAHASH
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
#endif`,Wp=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,Xp=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,qp=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Yp=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,$p=`#ifdef USE_AOMAP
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
#endif`,Zp=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Jp=`#ifdef USE_BATCHING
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
#endif`,Kp=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,jp=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Qp=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,tm=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,em=`#ifdef USE_IRIDESCENCE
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
#endif`,nm=`#ifdef USE_BUMPMAP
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
#endif`,im=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,sm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,rm=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,om=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,am=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,cm=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,lm=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,hm=`#if defined( USE_COLOR_ALPHA )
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
#endif`,um=`#define PI 3.141592653589793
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
} // validated`,fm=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,dm=`vec3 transformedNormal = objectNormal;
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
#endif`,pm=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,mm=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,gm=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,xm=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,_m="gl_FragColor = linearToOutputTexel( gl_FragColor );",vm=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,ym=`#ifdef USE_ENVMAP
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
#endif`,Mm=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,bm=`#ifdef USE_ENVMAP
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
#endif`,Sm=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,wm=`#ifdef USE_ENVMAP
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
#endif`,Am=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Em=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Tm=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Cm=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Rm=`#ifdef USE_GRADIENTMAP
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
}`,Pm=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Im=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Lm=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Dm=`uniform bool receiveShadow;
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
#endif`,Um=`#ifdef USE_ENVMAP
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
#endif`,Nm=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,Fm=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Om=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,km=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,zm=`PhysicalMaterial material;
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
#endif`,Bm=`struct PhysicalMaterial {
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
}`,Vm=`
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
#endif`,Hm=`#if defined( RE_IndirectDiffuse )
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
#endif`,Gm=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Wm=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Xm=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,qm=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Ym=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,$m=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Zm=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Jm=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,Km=`#if defined( USE_POINTS_UV )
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
#endif`,jm=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Qm=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,t0=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,e0=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,n0=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,i0=`#ifdef USE_MORPHTARGETS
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
#endif`,s0=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,r0=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,o0=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,a0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,c0=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,l0=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,h0=`#ifdef USE_NORMALMAP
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
#endif`,u0=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,f0=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,d0=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,p0=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,m0=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,g0=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,x0=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,_0=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,v0=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,y0=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,M0=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,b0=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,S0=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,w0=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,A0=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,E0=`float getShadowMask() {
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
}`,T0=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,C0=`#ifdef USE_SKINNING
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
#endif`,R0=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,P0=`#ifdef USE_SKINNING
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
#endif`,I0=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,L0=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,D0=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,U0=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,N0=`#ifdef USE_TRANSMISSION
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
#endif`,F0=`#ifdef USE_TRANSMISSION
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
#endif`,O0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,k0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,z0=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,B0=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,V0=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,H0=`uniform sampler2D t2D;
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
}`,G0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,W0=`#ifdef ENVMAP_TYPE_CUBE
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
}`,X0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,q0=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Y0=`#include <common>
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
}`,$0=`#if DEPTH_PACKING == 3200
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
}`,Z0=`#define DISTANCE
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
}`,J0=`#define DISTANCE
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
}`,K0=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,j0=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Q0=`uniform float scale;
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
}`,tg=`uniform vec3 diffuse;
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
}`,eg=`#include <common>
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
}`,ng=`uniform vec3 diffuse;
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
}`,ig=`#define LAMBERT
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
}`,sg=`#define LAMBERT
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
}`,rg=`#define MATCAP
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
}`,og=`#define MATCAP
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
}`,ag=`#define NORMAL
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
}`,cg=`#define NORMAL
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
}`,lg=`#define PHONG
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
}`,hg=`#define PHONG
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
}`,ug=`#define STANDARD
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
}`,fg=`#define STANDARD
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
}`,dg=`#define TOON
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
}`,pg=`#define TOON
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
}`,mg=`uniform float size;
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
}`,gg=`uniform vec3 diffuse;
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
}`,xg=`#include <common>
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
}`,_g=`uniform vec3 color;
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
}`,vg=`uniform float rotation;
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
}`,yg=`uniform vec3 diffuse;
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
}`,Xt={alphahash_fragment:Hp,alphahash_pars_fragment:Gp,alphamap_fragment:Wp,alphamap_pars_fragment:Xp,alphatest_fragment:qp,alphatest_pars_fragment:Yp,aomap_fragment:$p,aomap_pars_fragment:Zp,batching_pars_vertex:Jp,batching_vertex:Kp,begin_vertex:jp,beginnormal_vertex:Qp,bsdfs:tm,iridescence_fragment:em,bumpmap_pars_fragment:nm,clipping_planes_fragment:im,clipping_planes_pars_fragment:sm,clipping_planes_pars_vertex:rm,clipping_planes_vertex:om,color_fragment:am,color_pars_fragment:cm,color_pars_vertex:lm,color_vertex:hm,common:um,cube_uv_reflection_fragment:fm,defaultnormal_vertex:dm,displacementmap_pars_vertex:pm,displacementmap_vertex:mm,emissivemap_fragment:gm,emissivemap_pars_fragment:xm,colorspace_fragment:_m,colorspace_pars_fragment:vm,envmap_fragment:ym,envmap_common_pars_fragment:Mm,envmap_pars_fragment:bm,envmap_pars_vertex:Sm,envmap_physical_pars_fragment:Um,envmap_vertex:wm,fog_vertex:Am,fog_pars_vertex:Em,fog_fragment:Tm,fog_pars_fragment:Cm,gradientmap_pars_fragment:Rm,lightmap_pars_fragment:Pm,lights_lambert_fragment:Im,lights_lambert_pars_fragment:Lm,lights_pars_begin:Dm,lights_toon_fragment:Nm,lights_toon_pars_fragment:Fm,lights_phong_fragment:Om,lights_phong_pars_fragment:km,lights_physical_fragment:zm,lights_physical_pars_fragment:Bm,lights_fragment_begin:Vm,lights_fragment_maps:Hm,lights_fragment_end:Gm,logdepthbuf_fragment:Wm,logdepthbuf_pars_fragment:Xm,logdepthbuf_pars_vertex:qm,logdepthbuf_vertex:Ym,map_fragment:$m,map_pars_fragment:Zm,map_particle_fragment:Jm,map_particle_pars_fragment:Km,metalnessmap_fragment:jm,metalnessmap_pars_fragment:Qm,morphinstance_vertex:t0,morphcolor_vertex:e0,morphnormal_vertex:n0,morphtarget_pars_vertex:i0,morphtarget_vertex:s0,normal_fragment_begin:r0,normal_fragment_maps:o0,normal_pars_fragment:a0,normal_pars_vertex:c0,normal_vertex:l0,normalmap_pars_fragment:h0,clearcoat_normal_fragment_begin:u0,clearcoat_normal_fragment_maps:f0,clearcoat_pars_fragment:d0,iridescence_pars_fragment:p0,opaque_fragment:m0,packing:g0,premultiplied_alpha_fragment:x0,project_vertex:_0,dithering_fragment:v0,dithering_pars_fragment:y0,roughnessmap_fragment:M0,roughnessmap_pars_fragment:b0,shadowmap_pars_fragment:S0,shadowmap_pars_vertex:w0,shadowmap_vertex:A0,shadowmask_pars_fragment:E0,skinbase_vertex:T0,skinning_pars_vertex:C0,skinning_vertex:R0,skinnormal_vertex:P0,specularmap_fragment:I0,specularmap_pars_fragment:L0,tonemapping_fragment:D0,tonemapping_pars_fragment:U0,transmission_fragment:N0,transmission_pars_fragment:F0,uv_pars_fragment:O0,uv_pars_vertex:k0,uv_vertex:z0,worldpos_vertex:B0,background_vert:V0,background_frag:H0,backgroundCube_vert:G0,backgroundCube_frag:W0,cube_vert:X0,cube_frag:q0,depth_vert:Y0,depth_frag:$0,distanceRGBA_vert:Z0,distanceRGBA_frag:J0,equirect_vert:K0,equirect_frag:j0,linedashed_vert:Q0,linedashed_frag:tg,meshbasic_vert:eg,meshbasic_frag:ng,meshlambert_vert:ig,meshlambert_frag:sg,meshmatcap_vert:rg,meshmatcap_frag:og,meshnormal_vert:ag,meshnormal_frag:cg,meshphong_vert:lg,meshphong_frag:hg,meshphysical_vert:ug,meshphysical_frag:fg,meshtoon_vert:dg,meshtoon_frag:pg,points_vert:mg,points_frag:gg,shadow_vert:xg,shadow_frag:_g,sprite_vert:vg,sprite_frag:yg},ct={common:{diffuse:{value:new vt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Gt},alphaMap:{value:null},alphaMapTransform:{value:new Gt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Gt}},envmap:{envMap:{value:null},envMapRotation:{value:new Gt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Gt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Gt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Gt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Gt},normalScale:{value:new Ot(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Gt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Gt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Gt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Gt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new vt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new vt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Gt},alphaTest:{value:0},uvTransform:{value:new Gt}},sprite:{diffuse:{value:new vt(16777215)},opacity:{value:1},center:{value:new Ot(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Gt},alphaMap:{value:null},alphaMapTransform:{value:new Gt},alphaTest:{value:0}}},hi={basic:{uniforms:gn([ct.common,ct.specularmap,ct.envmap,ct.aomap,ct.lightmap,ct.fog]),vertexShader:Xt.meshbasic_vert,fragmentShader:Xt.meshbasic_frag},lambert:{uniforms:gn([ct.common,ct.specularmap,ct.envmap,ct.aomap,ct.lightmap,ct.emissivemap,ct.bumpmap,ct.normalmap,ct.displacementmap,ct.fog,ct.lights,{emissive:{value:new vt(0)}}]),vertexShader:Xt.meshlambert_vert,fragmentShader:Xt.meshlambert_frag},phong:{uniforms:gn([ct.common,ct.specularmap,ct.envmap,ct.aomap,ct.lightmap,ct.emissivemap,ct.bumpmap,ct.normalmap,ct.displacementmap,ct.fog,ct.lights,{emissive:{value:new vt(0)},specular:{value:new vt(1118481)},shininess:{value:30}}]),vertexShader:Xt.meshphong_vert,fragmentShader:Xt.meshphong_frag},standard:{uniforms:gn([ct.common,ct.envmap,ct.aomap,ct.lightmap,ct.emissivemap,ct.bumpmap,ct.normalmap,ct.displacementmap,ct.roughnessmap,ct.metalnessmap,ct.fog,ct.lights,{emissive:{value:new vt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Xt.meshphysical_vert,fragmentShader:Xt.meshphysical_frag},toon:{uniforms:gn([ct.common,ct.aomap,ct.lightmap,ct.emissivemap,ct.bumpmap,ct.normalmap,ct.displacementmap,ct.gradientmap,ct.fog,ct.lights,{emissive:{value:new vt(0)}}]),vertexShader:Xt.meshtoon_vert,fragmentShader:Xt.meshtoon_frag},matcap:{uniforms:gn([ct.common,ct.bumpmap,ct.normalmap,ct.displacementmap,ct.fog,{matcap:{value:null}}]),vertexShader:Xt.meshmatcap_vert,fragmentShader:Xt.meshmatcap_frag},points:{uniforms:gn([ct.points,ct.fog]),vertexShader:Xt.points_vert,fragmentShader:Xt.points_frag},dashed:{uniforms:gn([ct.common,ct.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Xt.linedashed_vert,fragmentShader:Xt.linedashed_frag},depth:{uniforms:gn([ct.common,ct.displacementmap]),vertexShader:Xt.depth_vert,fragmentShader:Xt.depth_frag},normal:{uniforms:gn([ct.common,ct.bumpmap,ct.normalmap,ct.displacementmap,{opacity:{value:1}}]),vertexShader:Xt.meshnormal_vert,fragmentShader:Xt.meshnormal_frag},sprite:{uniforms:gn([ct.sprite,ct.fog]),vertexShader:Xt.sprite_vert,fragmentShader:Xt.sprite_frag},background:{uniforms:{uvTransform:{value:new Gt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Xt.background_vert,fragmentShader:Xt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Gt}},vertexShader:Xt.backgroundCube_vert,fragmentShader:Xt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Xt.cube_vert,fragmentShader:Xt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Xt.equirect_vert,fragmentShader:Xt.equirect_frag},distanceRGBA:{uniforms:gn([ct.common,ct.displacementmap,{referencePosition:{value:new L},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Xt.distanceRGBA_vert,fragmentShader:Xt.distanceRGBA_frag},shadow:{uniforms:gn([ct.lights,ct.fog,{color:{value:new vt(0)},opacity:{value:1}}]),vertexShader:Xt.shadow_vert,fragmentShader:Xt.shadow_frag}};hi.physical={uniforms:gn([hi.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Gt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Gt},clearcoatNormalScale:{value:new Ot(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Gt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Gt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Gt},sheen:{value:0},sheenColor:{value:new vt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Gt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Gt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Gt},transmissionSamplerSize:{value:new Ot},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Gt},attenuationDistance:{value:0},attenuationColor:{value:new vt(0)},specularColor:{value:new vt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Gt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Gt},anisotropyVector:{value:new Ot},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Gt}}]),vertexShader:Xt.meshphysical_vert,fragmentShader:Xt.meshphysical_frag};var No={r:0,b:0,g:0},xs=new Mn,Mg=new ae;function bg(i,t,e,n,s,r,o){let a=new vt(0),c=r===!0?0:1,l,h,u=null,f=0,d=null;function m(_){let v=_.isScene===!0?_.background:null;return v&&v.isTexture&&(v=(_.backgroundBlurriness>0?e:t).get(v)),v}function x(_){let v=!1,y=m(_);y===null?p(a,c):y&&y.isColor&&(p(y,1),v=!0);let T=i.xr.getEnvironmentBlendMode();T==="additive"?n.buffers.color.setClear(0,0,0,1,o):T==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,o),(i.autoClear||v)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function g(_,v){let y=m(v);y&&(y.isCubeTexture||y.mapping===ya)?(h===void 0&&(h=new ue(new Vr(1,1,1),new Kn({name:"BackgroundCubeMaterial",uniforms:rr(hi.backgroundCube.uniforms),vertexShader:hi.backgroundCube.vertexShader,fragmentShader:hi.backgroundCube.fragmentShader,side:on,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(T,E,C){this.matrixWorld.copyPosition(C.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),xs.copy(v.backgroundRotation),xs.x*=-1,xs.y*=-1,xs.z*=-1,y.isCubeTexture&&y.isRenderTargetTexture===!1&&(xs.y*=-1,xs.z*=-1),h.material.uniforms.envMap.value=y,h.material.uniforms.flipEnvMap.value=y.isCubeTexture&&y.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=v.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(Mg.makeRotationFromEuler(xs)),h.material.toneMapped=oe.getTransfer(y.colorSpace)!==ye,(u!==y||f!==y.version||d!==i.toneMapping)&&(h.material.needsUpdate=!0,u=y,f=y.version,d=i.toneMapping),h.layers.enableAll(),_.unshift(h,h.geometry,h.material,0,0,null)):y&&y.isTexture&&(l===void 0&&(l=new ue(new es(2,2),new Kn({name:"BackgroundMaterial",uniforms:rr(hi.background.uniforms),vertexShader:hi.background.vertexShader,fragmentShader:hi.background.fragmentShader,side:ui,depthTest:!1,depthWrite:!1,fog:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(l)),l.material.uniforms.t2D.value=y,l.material.uniforms.backgroundIntensity.value=v.backgroundIntensity,l.material.toneMapped=oe.getTransfer(y.colorSpace)!==ye,y.matrixAutoUpdate===!0&&y.updateMatrix(),l.material.uniforms.uvTransform.value.copy(y.matrix),(u!==y||f!==y.version||d!==i.toneMapping)&&(l.material.needsUpdate=!0,u=y,f=y.version,d=i.toneMapping),l.layers.enableAll(),_.unshift(l,l.geometry,l.material,0,0,null))}function p(_,v){_.getRGB(No,kf(i)),n.buffers.color.setClear(No.r,No.g,No.b,v,o)}return{getClearColor:function(){return a},setClearColor:function(_,v=1){a.set(_),c=v,p(a,c)},getClearAlpha:function(){return c},setClearAlpha:function(_){c=_,p(a,c)},render:x,addToRenderList:g}}function Sg(i,t){let e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=f(null),r=s,o=!1;function a(M,R,N,U,z){let X=!1,B=u(U,N,R);r!==B&&(r=B,l(r.object)),X=d(M,U,N,z),X&&m(M,U,N,z),z!==null&&t.update(z,i.ELEMENT_ARRAY_BUFFER),(X||o)&&(o=!1,y(M,R,N,U),z!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(z).buffer))}function c(){return i.createVertexArray()}function l(M){return i.bindVertexArray(M)}function h(M){return i.deleteVertexArray(M)}function u(M,R,N){let U=N.wireframe===!0,z=n[M.id];z===void 0&&(z={},n[M.id]=z);let X=z[R.id];X===void 0&&(X={},z[R.id]=X);let B=X[U];return B===void 0&&(B=f(c()),X[U]=B),B}function f(M){let R=[],N=[],U=[];for(let z=0;z<e;z++)R[z]=0,N[z]=0,U[z]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:R,enabledAttributes:N,attributeDivisors:U,object:M,attributes:{},index:null}}function d(M,R,N,U){let z=r.attributes,X=R.attributes,B=0,$=N.getAttributes();for(let V in $)if($[V].location>=0){let rt=z[V],yt=X[V];if(yt===void 0&&(V==="instanceMatrix"&&M.instanceMatrix&&(yt=M.instanceMatrix),V==="instanceColor"&&M.instanceColor&&(yt=M.instanceColor)),rt===void 0||rt.attribute!==yt||yt&&rt.data!==yt.data)return!0;B++}return r.attributesNum!==B||r.index!==U}function m(M,R,N,U){let z={},X=R.attributes,B=0,$=N.getAttributes();for(let V in $)if($[V].location>=0){let rt=X[V];rt===void 0&&(V==="instanceMatrix"&&M.instanceMatrix&&(rt=M.instanceMatrix),V==="instanceColor"&&M.instanceColor&&(rt=M.instanceColor));let yt={};yt.attribute=rt,rt&&rt.data&&(yt.data=rt.data),z[V]=yt,B++}r.attributes=z,r.attributesNum=B,r.index=U}function x(){let M=r.newAttributes;for(let R=0,N=M.length;R<N;R++)M[R]=0}function g(M){p(M,0)}function p(M,R){let N=r.newAttributes,U=r.enabledAttributes,z=r.attributeDivisors;N[M]=1,U[M]===0&&(i.enableVertexAttribArray(M),U[M]=1),z[M]!==R&&(i.vertexAttribDivisor(M,R),z[M]=R)}function _(){let M=r.newAttributes,R=r.enabledAttributes;for(let N=0,U=R.length;N<U;N++)R[N]!==M[N]&&(i.disableVertexAttribArray(N),R[N]=0)}function v(M,R,N,U,z,X,B){B===!0?i.vertexAttribIPointer(M,R,N,z,X):i.vertexAttribPointer(M,R,N,U,z,X)}function y(M,R,N,U){x();let z=U.attributes,X=N.getAttributes(),B=R.defaultAttributeValues;for(let $ in X){let V=X[$];if(V.location>=0){let j=z[$];if(j===void 0&&($==="instanceMatrix"&&M.instanceMatrix&&(j=M.instanceMatrix),$==="instanceColor"&&M.instanceColor&&(j=M.instanceColor)),j!==void 0){let rt=j.normalized,yt=j.itemSize,Yt=t.get(j);if(Yt===void 0)continue;let xe=Yt.buffer,Y=Yt.type,nt=Yt.bytesPerElement,Mt=Y===i.INT||Y===i.UNSIGNED_INT||j.gpuType===Jl;if(j.isInterleavedBufferAttribute){let ot=j.data,It=ot.stride,Bt=j.offset;if(ot.isInstancedInterleavedBuffer){for(let Zt=0;Zt<V.locationSize;Zt++)p(V.location+Zt,ot.meshPerAttribute);M.isInstancedMesh!==!0&&U._maxInstanceCount===void 0&&(U._maxInstanceCount=ot.meshPerAttribute*ot.count)}else for(let Zt=0;Zt<V.locationSize;Zt++)g(V.location+Zt);i.bindBuffer(i.ARRAY_BUFFER,xe);for(let Zt=0;Zt<V.locationSize;Zt++)v(V.location+Zt,yt/V.locationSize,Y,rt,It*nt,(Bt+yt/V.locationSize*Zt)*nt,Mt)}else{if(j.isInstancedBufferAttribute){for(let ot=0;ot<V.locationSize;ot++)p(V.location+ot,j.meshPerAttribute);M.isInstancedMesh!==!0&&U._maxInstanceCount===void 0&&(U._maxInstanceCount=j.meshPerAttribute*j.count)}else for(let ot=0;ot<V.locationSize;ot++)g(V.location+ot);i.bindBuffer(i.ARRAY_BUFFER,xe);for(let ot=0;ot<V.locationSize;ot++)v(V.location+ot,yt/V.locationSize,Y,rt,yt*nt,yt/V.locationSize*ot*nt,Mt)}}else if(B!==void 0){let rt=B[$];if(rt!==void 0)switch(rt.length){case 2:i.vertexAttrib2fv(V.location,rt);break;case 3:i.vertexAttrib3fv(V.location,rt);break;case 4:i.vertexAttrib4fv(V.location,rt);break;default:i.vertexAttrib1fv(V.location,rt)}}}}_()}function T(){I();for(let M in n){let R=n[M];for(let N in R){let U=R[N];for(let z in U)h(U[z].object),delete U[z];delete R[N]}delete n[M]}}function E(M){if(n[M.id]===void 0)return;let R=n[M.id];for(let N in R){let U=R[N];for(let z in U)h(U[z].object),delete U[z];delete R[N]}delete n[M.id]}function C(M){for(let R in n){let N=n[R];if(N[M.id]===void 0)continue;let U=N[M.id];for(let z in U)h(U[z].object),delete U[z];delete N[M.id]}}function I(){b(),o=!0,r!==s&&(r=s,l(r.object))}function b(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:I,resetDefaultState:b,dispose:T,releaseStatesOfGeometry:E,releaseStatesOfProgram:C,initAttributes:x,enableAttribute:g,disableUnusedAttributes:_}}function wg(i,t,e){let n;function s(l){n=l}function r(l,h){i.drawArrays(n,l,h),e.update(h,n,1)}function o(l,h,u){u!==0&&(i.drawArraysInstanced(n,l,h,u),e.update(h,n,u))}function a(l,h,u){if(u===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,h,0,u);let d=0;for(let m=0;m<u;m++)d+=h[m];e.update(d,n,1)}function c(l,h,u,f){if(u===0)return;let d=t.get("WEBGL_multi_draw");if(d===null)for(let m=0;m<l.length;m++)o(l[m],h[m],f[m]);else{d.multiDrawArraysInstancedWEBGL(n,l,0,h,0,f,0,u);let m=0;for(let x=0;x<u;x++)m+=h[x]*f[x];e.update(m,n,1)}}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a,this.renderMultiDrawInstances=c}function Ag(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let C=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(C.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(C){return!(C!==vn&&n.convert(C)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(C){let I=C===Xr&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(C!==Pi&&n.convert(C)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&C!==Jn&&!I)}function c(C){if(C==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";C="mediump"}return C==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=e.precision!==void 0?e.precision:"highp",h=c(l);h!==l&&(console.warn("THREE.WebGLRenderer:",l,"not supported, using",h,"instead."),l=h);let u=e.logarithmicDepthBuffer===!0,f=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control"),d=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),m=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=i.getParameter(i.MAX_TEXTURE_SIZE),g=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),p=i.getParameter(i.MAX_VERTEX_ATTRIBS),_=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),v=i.getParameter(i.MAX_VARYING_VECTORS),y=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),T=m>0,E=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:o,textureTypeReadable:a,precision:l,logarithmicDepthBuffer:u,reverseDepthBuffer:f,maxTextures:d,maxVertexTextures:m,maxTextureSize:x,maxCubemapSize:g,maxAttributes:p,maxVertexUniforms:_,maxVaryings:v,maxFragmentUniforms:y,vertexTextures:T,maxSamples:E}}function Eg(i){let t=this,e=null,n=0,s=!1,r=!1,o=new Ei,a=new Gt,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(u,f){let d=u.length!==0||f||n!==0||s;return s=f,n=u.length,d},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(u,f){e=h(u,f,0)},this.setState=function(u,f,d){let m=u.clippingPlanes,x=u.clipIntersection,g=u.clipShadows,p=i.get(u);if(!s||m===null||m.length===0||r&&!g)r?h(null):l();else{let _=r?0:n,v=_*4,y=p.clippingState||null;c.value=y,y=h(m,f,v,d);for(let T=0;T!==v;++T)y[T]=e[T];p.clippingState=y,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=_}};function l(){c.value!==e&&(c.value=e,c.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(u,f,d,m){let x=u!==null?u.length:0,g=null;if(x!==0){if(g=c.value,m!==!0||g===null){let p=d+x*4,_=f.matrixWorldInverse;a.getNormalMatrix(_),(g===null||g.length<p)&&(g=new Float32Array(p));for(let v=0,y=d;v!==x;++v,y+=4)o.copy(u[v]).applyMatrix4(_,a),o.normal.toArray(g,y),g[y+3]=o.constant}c.value=g,c.needsUpdate=!0}return t.numPlanes=x,t.numIntersection=0,g}}function Tg(i){let t=new WeakMap;function e(o,a){return a===Oc?o.mapping=er:a===kc&&(o.mapping=nr),o}function n(o){if(o&&o.isTexture){let a=o.mapping;if(a===Oc||a===kc)if(t.has(o)){let c=t.get(o).texture;return e(c,o.mapping)}else{let c=o.image;if(c&&c.height>0){let l=new _l(c.height);return l.fromEquirectangularTexture(i,o),t.set(o,l),o.addEventListener("dispose",s),e(l.texture,o.mapping)}else return null}}return o}function s(o){let a=o.target;a.removeEventListener("dispose",s);let c=t.get(a);c!==void 0&&(t.delete(a),c.dispose())}function r(){t=new WeakMap}return{get:n,dispose:r}}var aa=class extends ra{constructor(t=-1,e=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-t,o=n+t,a=s+e,c=s-e;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,o=r+l*this.view.width,a-=h*this.view.offsetY,c=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,c,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},Js=4,Wu=[.125,.215,.35,.446,.526,.582],bs=20,Mc=new aa,Xu=new vt,bc=null,Sc=0,wc=0,Ac=!1,vs=(1+Math.sqrt(5))/2,$s=1/vs,qu=[new L(-vs,$s,0),new L(vs,$s,0),new L(-$s,0,vs),new L($s,0,vs),new L(0,vs,-$s),new L(0,vs,$s),new L(-1,1,-1),new L(1,1,-1),new L(-1,1,1),new L(1,1,1)],ca=class{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,s=100){bc=this._renderer.getRenderTarget(),Sc=this._renderer.getActiveCubeFace(),wc=this._renderer.getActiveMipmapLevel(),Ac=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);let r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(t,n,s,r),e>0&&this._blur(r,0,0,e),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Zu(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=$u(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(bc,Sc,wc),this._renderer.xr.enabled=Ac,t.scissorTest=!1,Fo(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===er||t.mapping===nr?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),bc=this._renderer.getRenderTarget(),Sc=this._renderer.getActiveCubeFace(),wc=this._renderer.getActiveMipmapLevel(),Ac=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:Zn,minFilter:Zn,generateMipmaps:!1,type:Xr,format:vn,colorSpace:cr,depthBuffer:!1},s=Yu(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Yu(t,e,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=Cg(r)),this._blurMaterial=Rg(r,t,e)}return s}_compileMaterial(t){let e=new ue(this._lodPlanes[0],t);this._renderer.compile(e,Mc)}_sceneToCubeUV(t,e,n,s){let a=new _n(90,1,e,n),c=[1,-1,1,1,1,1],l=[1,1,1,-1,-1,-1],h=this._renderer,u=h.autoClear,f=h.toneMapping;h.getClearColor(Xu),h.toneMapping=Qi,h.autoClear=!1;let d=new na({name:"PMREM.Background",side:on,depthWrite:!1,depthTest:!1}),m=new ue(new Vr,d),x=!1,g=t.background;g?g.isColor&&(d.color.copy(g),t.background=null,x=!0):(d.color.copy(Xu),x=!0);for(let p=0;p<6;p++){let _=p%3;_===0?(a.up.set(0,c[p],0),a.lookAt(l[p],0,0)):_===1?(a.up.set(0,0,c[p]),a.lookAt(0,l[p],0)):(a.up.set(0,c[p],0),a.lookAt(0,0,l[p]));let v=this._cubeSize;Fo(s,_*v,p>2?v:0,v,v),h.setRenderTarget(s),x&&h.render(m,a),h.render(t,a)}m.geometry.dispose(),m.material.dispose(),h.toneMapping=f,h.autoClear=u,t.background=g}_textureToCubeUV(t,e){let n=this._renderer,s=t.mapping===er||t.mapping===nr;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=Zu()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=$u());let r=s?this._cubemapMaterial:this._equirectMaterial,o=new ue(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=t;let c=this._cubeSize;Fo(e,0,0,3*c,2*c),n.setRenderTarget(e),n.render(o,Mc)}_applyPMREM(t){let e=this._renderer,n=e.autoClear;e.autoClear=!1;let s=this._lodPlanes.length;for(let r=1;r<s;r++){let o=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),a=qu[(s-r-1)%qu.length];this._blur(t,r-1,r,o,a)}e.autoClear=n}_blur(t,e,n,s,r){let o=this._pingPongRenderTarget;this._halfBlur(t,o,e,n,s,"latitudinal",r),this._halfBlur(o,t,n,n,s,"longitudinal",r)}_halfBlur(t,e,n,s,r,o,a){let c=this._renderer,l=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let h=3,u=new ue(this._lodPlanes[s],l),f=l.uniforms,d=this._sizeLods[n]-1,m=isFinite(r)?Math.PI/(2*d):2*Math.PI/(2*bs-1),x=r/m,g=isFinite(r)?1+Math.floor(h*x):bs;g>bs&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${g} samples when the maximum is set to ${bs}`);let p=[],_=0;for(let C=0;C<bs;++C){let I=C/x,b=Math.exp(-I*I/2);p.push(b),C===0?_+=b:C<g&&(_+=2*b)}for(let C=0;C<p.length;C++)p[C]=p[C]/_;f.envMap.value=t.texture,f.samples.value=g,f.weights.value=p,f.latitudinal.value=o==="latitudinal",a&&(f.poleAxis.value=a);let{_lodMax:v}=this;f.dTheta.value=m,f.mipInt.value=v-n;let y=this._sizeLods[s],T=3*y*(s>v-Js?s-v+Js:0),E=4*(this._cubeSize-y);Fo(e,T,E,3*y,2*y),c.setRenderTarget(e),c.render(u,Mc)}};function Cg(i){let t=[],e=[],n=[],s=i,r=i-Js+1+Wu.length;for(let o=0;o<r;o++){let a=Math.pow(2,s);e.push(a);let c=1/a;o>i-Js?c=Wu[o-i+Js-1]:o===0&&(c=0),n.push(c);let l=1/(a-2),h=-l,u=1+l,f=[h,h,u,h,u,u,h,h,u,u,h,u],d=6,m=6,x=3,g=2,p=1,_=new Float32Array(x*m*d),v=new Float32Array(g*m*d),y=new Float32Array(p*m*d);for(let E=0;E<d;E++){let C=E%3*2/3-1,I=E>2?0:-1,b=[C,I,0,C+2/3,I,0,C+2/3,I+1,0,C,I,0,C+2/3,I+1,0,C,I+1,0];_.set(b,x*m*E),v.set(f,g*m*E);let M=[E,E,E,E,E,E];y.set(M,p*m*E)}let T=new Jt;T.setAttribute("position",new jt(_,x)),T.setAttribute("uv",new jt(v,g)),T.setAttribute("faceIndex",new jt(y,p)),t.push(T),s>Js&&s--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function Yu(i,t,e){let n=new Ii(i,t,e);return n.texture.mapping=ya,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Fo(i,t,e,n,s){i.viewport.set(t,e,n,s),i.scissor.set(t,e,n,s)}function Rg(i,t,e){let n=new Float32Array(bs),s=new L(0,1,0);return new Kn({name:"SphericalGaussianBlur",defines:{n:bs,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:ih(),fragmentShader:`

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
		`,blending:Ki,depthTest:!1,depthWrite:!1})}function $u(){return new Kn({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:ih(),fragmentShader:`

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
		`,blending:Ki,depthTest:!1,depthWrite:!1})}function Zu(){return new Kn({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:ih(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Ki,depthTest:!1,depthWrite:!1})}function ih(){return`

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
	`}function Pg(i){let t=new WeakMap,e=null;function n(a){if(a&&a.isTexture){let c=a.mapping,l=c===Oc||c===kc,h=c===er||c===nr;if(l||h){let u=t.get(a),f=u!==void 0?u.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==f)return e===null&&(e=new ca(i)),u=l?e.fromEquirectangular(a,u):e.fromCubemap(a,u),u.texture.pmremVersion=a.pmremVersion,t.set(a,u),u.texture;if(u!==void 0)return u.texture;{let d=a.image;return l&&d&&d.height>0||h&&d&&s(d)?(e===null&&(e=new ca(i)),u=l?e.fromEquirectangular(a):e.fromCubemap(a),u.texture.pmremVersion=a.pmremVersion,t.set(a,u),a.addEventListener("dispose",r),u.texture):null}}}return a}function s(a){let c=0,l=6;for(let h=0;h<l;h++)a[h]!==void 0&&c++;return c===l}function r(a){let c=a.target;c.removeEventListener("dispose",r);let l=t.get(c);l!==void 0&&(t.delete(c),l.dispose())}function o(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:o}}function Ig(i){let t={};function e(n){if(t[n]!==void 0)return t[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let s=e(n);return s===null&&Ur("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function Lg(i,t,e,n){let s={},r=new WeakMap;function o(u){let f=u.target;f.index!==null&&t.remove(f.index);for(let m in f.attributes)t.remove(f.attributes[m]);for(let m in f.morphAttributes){let x=f.morphAttributes[m];for(let g=0,p=x.length;g<p;g++)t.remove(x[g])}f.removeEventListener("dispose",o),delete s[f.id];let d=r.get(f);d&&(t.remove(d),r.delete(f)),n.releaseStatesOfGeometry(f),f.isInstancedBufferGeometry===!0&&delete f._maxInstanceCount,e.memory.geometries--}function a(u,f){return s[f.id]===!0||(f.addEventListener("dispose",o),s[f.id]=!0,e.memory.geometries++),f}function c(u){let f=u.attributes;for(let m in f)t.update(f[m],i.ARRAY_BUFFER);let d=u.morphAttributes;for(let m in d){let x=d[m];for(let g=0,p=x.length;g<p;g++)t.update(x[g],i.ARRAY_BUFFER)}}function l(u){let f=[],d=u.index,m=u.attributes.position,x=0;if(d!==null){let _=d.array;x=d.version;for(let v=0,y=_.length;v<y;v+=3){let T=_[v+0],E=_[v+1],C=_[v+2];f.push(T,E,E,C,C,T)}}else if(m!==void 0){let _=m.array;x=m.version;for(let v=0,y=_.length/3-1;v<y;v+=3){let T=v+0,E=v+1,C=v+2;f.push(T,E,E,C,C,T)}}else return;let g=new(Ff(f)?sa:ia)(f,1);g.version=x;let p=r.get(u);p&&t.remove(p),r.set(u,g)}function h(u){let f=r.get(u);if(f){let d=u.index;d!==null&&f.version<d.version&&l(u)}else l(u);return r.get(u)}return{get:a,update:c,getWireframeAttribute:h}}function Dg(i,t,e){let n;function s(f){n=f}let r,o;function a(f){r=f.type,o=f.bytesPerElement}function c(f,d){i.drawElements(n,d,r,f*o),e.update(d,n,1)}function l(f,d,m){m!==0&&(i.drawElementsInstanced(n,d,r,f*o,m),e.update(d,n,m))}function h(f,d,m){if(m===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,d,0,r,f,0,m);let g=0;for(let p=0;p<m;p++)g+=d[p];e.update(g,n,1)}function u(f,d,m,x){if(m===0)return;let g=t.get("WEBGL_multi_draw");if(g===null)for(let p=0;p<f.length;p++)l(f[p]/o,d[p],x[p]);else{g.multiDrawElementsInstancedWEBGL(n,d,0,r,f,0,x,0,m);let p=0;for(let _=0;_<m;_++)p+=d[_]*x[_];e.update(p,n,1)}}this.setMode=s,this.setIndex=a,this.render=c,this.renderInstances=l,this.renderMultiDraw=h,this.renderMultiDrawInstances=u}function Ug(i){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(e.calls++,o){case i.TRIANGLES:e.triangles+=a*(r/3);break;case i.LINES:e.lines+=a*(r/2);break;case i.LINE_STRIP:e.lines+=a*(r-1);break;case i.LINE_LOOP:e.lines+=a*r;break;case i.POINTS:e.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function Ng(i,t,e){let n=new WeakMap,s=new Ee;function r(o,a,c){let l=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,u=h!==void 0?h.length:0,f=n.get(a);if(f===void 0||f.count!==u){let b=function(){C.dispose(),n.delete(a),a.removeEventListener("dispose",b)};f!==void 0&&f.texture.dispose();let d=a.morphAttributes.position!==void 0,m=a.morphAttributes.normal!==void 0,x=a.morphAttributes.color!==void 0,g=a.morphAttributes.position||[],p=a.morphAttributes.normal||[],_=a.morphAttributes.color||[],v=0;d===!0&&(v=1),m===!0&&(v=2),x===!0&&(v=3);let y=a.attributes.position.count*v,T=1;y>t.maxTextureSize&&(T=Math.ceil(y/t.maxTextureSize),y=t.maxTextureSize);let E=new Float32Array(y*T*4*u),C=new ta(E,y,T,u);C.type=Jn,C.needsUpdate=!0;let I=v*4;for(let M=0;M<u;M++){let R=g[M],N=p[M],U=_[M],z=y*T*4*M;for(let X=0;X<R.count;X++){let B=X*I;d===!0&&(s.fromBufferAttribute(R,X),E[z+B+0]=s.x,E[z+B+1]=s.y,E[z+B+2]=s.z,E[z+B+3]=0),m===!0&&(s.fromBufferAttribute(N,X),E[z+B+4]=s.x,E[z+B+5]=s.y,E[z+B+6]=s.z,E[z+B+7]=0),x===!0&&(s.fromBufferAttribute(U,X),E[z+B+8]=s.x,E[z+B+9]=s.y,E[z+B+10]=s.z,E[z+B+11]=U.itemSize===4?s.w:1)}}f={count:u,texture:C,size:new Ot(y,T)},n.set(a,f),a.addEventListener("dispose",b)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",o.morphTexture,e);else{let d=0;for(let x=0;x<l.length;x++)d+=l[x];let m=a.morphTargetsRelative?1:1-d;c.getUniforms().setValue(i,"morphTargetBaseInfluence",m),c.getUniforms().setValue(i,"morphTargetInfluences",l)}c.getUniforms().setValue(i,"morphTargetsTexture",f.texture,e),c.getUniforms().setValue(i,"morphTargetsTextureSize",f.size)}return{update:r}}function Fg(i,t,e,n){let s=new WeakMap;function r(c){let l=n.render.frame,h=c.geometry,u=t.get(c,h);if(s.get(u)!==l&&(t.update(u),s.set(u,l)),c.isInstancedMesh&&(c.hasEventListener("dispose",a)===!1&&c.addEventListener("dispose",a),s.get(c)!==l&&(e.update(c.instanceMatrix,i.ARRAY_BUFFER),c.instanceColor!==null&&e.update(c.instanceColor,i.ARRAY_BUFFER),s.set(c,l))),c.isSkinnedMesh){let f=c.skeleton;s.get(f)!==l&&(f.update(),s.set(f,l))}return u}function o(){s=new WeakMap}function a(c){let l=c.target;l.removeEventListener("dispose",a),e.remove(l.instanceMatrix),l.instanceColor!==null&&e.remove(l.instanceColor)}return{update:r,dispose:o}}var la=class extends Bn{constructor(t,e,n,s,r,o,a,c,l,h=Ks){if(h!==Ks&&h!==sr)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&h===Ks&&(n=ws),n===void 0&&h===sr&&(n=ir),super(null,s,r,o,a,c,h,n,l),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=a!==void 0?a:yn,this.minFilter=c!==void 0?c:yn,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}},Bf=new Bn,Ju=new la(1,1),Vf=new ta,Hf=new gl,Gf=new oa,Ku=[],ju=[],Qu=new Float32Array(16),tf=new Float32Array(9),ef=new Float32Array(4);function hr(i,t,e){let n=i[0];if(n<=0||n>0)return i;let s=t*e,r=Ku[s];if(r===void 0&&(r=new Float32Array(s),Ku[s]=r),t!==0){n.toArray(r,0);for(let o=1,a=0;o!==t;++o)a+=e,i[o].toArray(r,a)}return r}function $e(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function Ze(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function ba(i,t){let e=ju[t];e===void 0&&(e=new Int32Array(t),ju[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function Og(i,t){let e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function kg(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if($e(e,t))return;i.uniform2fv(this.addr,t),Ze(e,t)}}function zg(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if($e(e,t))return;i.uniform3fv(this.addr,t),Ze(e,t)}}function Bg(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if($e(e,t))return;i.uniform4fv(this.addr,t),Ze(e,t)}}function Vg(i,t){let e=this.cache,n=t.elements;if(n===void 0){if($e(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),Ze(e,t)}else{if($e(e,n))return;ef.set(n),i.uniformMatrix2fv(this.addr,!1,ef),Ze(e,n)}}function Hg(i,t){let e=this.cache,n=t.elements;if(n===void 0){if($e(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),Ze(e,t)}else{if($e(e,n))return;tf.set(n),i.uniformMatrix3fv(this.addr,!1,tf),Ze(e,n)}}function Gg(i,t){let e=this.cache,n=t.elements;if(n===void 0){if($e(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),Ze(e,t)}else{if($e(e,n))return;Qu.set(n),i.uniformMatrix4fv(this.addr,!1,Qu),Ze(e,n)}}function Wg(i,t){let e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function Xg(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if($e(e,t))return;i.uniform2iv(this.addr,t),Ze(e,t)}}function qg(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if($e(e,t))return;i.uniform3iv(this.addr,t),Ze(e,t)}}function Yg(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if($e(e,t))return;i.uniform4iv(this.addr,t),Ze(e,t)}}function $g(i,t){let e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function Zg(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if($e(e,t))return;i.uniform2uiv(this.addr,t),Ze(e,t)}}function Jg(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if($e(e,t))return;i.uniform3uiv(this.addr,t),Ze(e,t)}}function Kg(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if($e(e,t))return;i.uniform4uiv(this.addr,t),Ze(e,t)}}function jg(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(Ju.compareFunction=Nf,r=Ju):r=Bf,e.setTexture2D(t||r,s)}function Qg(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||Hf,s)}function t1(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTextureCube(t||Gf,s)}function e1(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||Vf,s)}function n1(i){switch(i){case 5126:return Og;case 35664:return kg;case 35665:return zg;case 35666:return Bg;case 35674:return Vg;case 35675:return Hg;case 35676:return Gg;case 5124:case 35670:return Wg;case 35667:case 35671:return Xg;case 35668:case 35672:return qg;case 35669:case 35673:return Yg;case 5125:return $g;case 36294:return Zg;case 36295:return Jg;case 36296:return Kg;case 35678:case 36198:case 36298:case 36306:case 35682:return jg;case 35679:case 36299:case 36307:return Qg;case 35680:case 36300:case 36308:case 36293:return t1;case 36289:case 36303:case 36311:case 36292:return e1}}function i1(i,t){i.uniform1fv(this.addr,t)}function s1(i,t){let e=hr(t,this.size,2);i.uniform2fv(this.addr,e)}function r1(i,t){let e=hr(t,this.size,3);i.uniform3fv(this.addr,e)}function o1(i,t){let e=hr(t,this.size,4);i.uniform4fv(this.addr,e)}function a1(i,t){let e=hr(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function c1(i,t){let e=hr(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function l1(i,t){let e=hr(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function h1(i,t){i.uniform1iv(this.addr,t)}function u1(i,t){i.uniform2iv(this.addr,t)}function f1(i,t){i.uniform3iv(this.addr,t)}function d1(i,t){i.uniform4iv(this.addr,t)}function p1(i,t){i.uniform1uiv(this.addr,t)}function m1(i,t){i.uniform2uiv(this.addr,t)}function g1(i,t){i.uniform3uiv(this.addr,t)}function x1(i,t){i.uniform4uiv(this.addr,t)}function _1(i,t,e){let n=this.cache,s=t.length,r=ba(e,s);$e(n,r)||(i.uniform1iv(this.addr,r),Ze(n,r));for(let o=0;o!==s;++o)e.setTexture2D(t[o]||Bf,r[o])}function v1(i,t,e){let n=this.cache,s=t.length,r=ba(e,s);$e(n,r)||(i.uniform1iv(this.addr,r),Ze(n,r));for(let o=0;o!==s;++o)e.setTexture3D(t[o]||Hf,r[o])}function y1(i,t,e){let n=this.cache,s=t.length,r=ba(e,s);$e(n,r)||(i.uniform1iv(this.addr,r),Ze(n,r));for(let o=0;o!==s;++o)e.setTextureCube(t[o]||Gf,r[o])}function M1(i,t,e){let n=this.cache,s=t.length,r=ba(e,s);$e(n,r)||(i.uniform1iv(this.addr,r),Ze(n,r));for(let o=0;o!==s;++o)e.setTexture2DArray(t[o]||Vf,r[o])}function b1(i){switch(i){case 5126:return i1;case 35664:return s1;case 35665:return r1;case 35666:return o1;case 35674:return a1;case 35675:return c1;case 35676:return l1;case 5124:case 35670:return h1;case 35667:case 35671:return u1;case 35668:case 35672:return f1;case 35669:case 35673:return d1;case 5125:return p1;case 36294:return m1;case 36295:return g1;case 36296:return x1;case 35678:case 36198:case 36298:case 36306:case 35682:return _1;case 35679:case 36299:case 36307:return v1;case 35680:case 36300:case 36308:case 36293:return y1;case 36289:case 36303:case 36311:case 36292:return M1}}var vl=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=n1(e.type)}},yl=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=b1(e.type)}},Ml=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(t,e[a.id],n)}}},Ec=/(\w+)(\])?(\[|\.)?/g;function nf(i,t){i.seq.push(t),i.map[t.id]=t}function S1(i,t,e){let n=i.name,s=n.length;for(Ec.lastIndex=0;;){let r=Ec.exec(n),o=Ec.lastIndex,a=r[1],c=r[2]==="]",l=r[3];if(c&&(a=a|0),l===void 0||l==="["&&o+2===s){nf(e,l===void 0?new vl(a,i,t):new yl(a,i,t));break}else{let u=e.map[a];u===void 0&&(u=new Ml(a),nf(e,u)),e=u}}}var Qs=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){let r=t.getActiveUniform(e,s),o=t.getUniformLocation(e,r.name);S1(r,o,this)}}setValue(t,e,n,s){let r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){let s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,o=e.length;r!==o;++r){let a=e[r],c=n[a.id];c.needsUpdate!==!1&&a.setValue(t,c.value,s)}}static seqWithValue(t,e){let n=[];for(let s=0,r=t.length;s!==r;++s){let o=t[s];o.id in e&&n.push(o)}return n}};function sf(i,t,e){let n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}var w1=37297,A1=0;function E1(i,t){let e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=s;o<r;o++){let a=o+1;n.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return n.join(`
`)}var rf=new Gt;function T1(i){oe._getMatrix(rf,oe.workingColorSpace,i);let t=`mat3( ${rf.elements.map(e=>e.toFixed(4))} )`;switch(oe.getTransfer(i)){case Ma:return[t,"LinearTransferOETF"];case ye:return[t,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function of(i,t,e){let n=i.getShaderParameter(t,i.COMPILE_STATUS),s=i.getShaderInfoLog(t).trim();if(n&&s==="")return"";let r=/ERROR: 0:(\d+)/.exec(s);if(r){let o=parseInt(r[1]);return e.toUpperCase()+`

`+s+`

`+E1(i.getShaderSource(t),o)}else return s}function C1(i,t){let e=T1(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( value.rgb * ${e[0]}, value.a ) );`,"}"].join(`
`)}function R1(i,t){let e;switch(t){case ep:e="Linear";break;case np:e="Reinhard";break;case ip:e="Cineon";break;case sp:e="ACESFilmic";break;case op:e="AgX";break;case Zl:e="Neutral";break;case rp:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var Oo=new L;function P1(){oe.getLuminanceCoefficients(Oo);let i=Oo.x.toFixed(4),t=Oo.y.toFixed(4),e=Oo.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function I1(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(Nr).join(`
`)}function L1(i){let t=[];for(let e in i){let n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function D1(i,t){let e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(t,s),o=r.name,a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),e[o]={type:r.type,location:i.getAttribLocation(t,o),locationSize:a}}return e}function Nr(i){return i!==""}function af(i,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function cf(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var U1=/^[ \t]*#include +<([\w\d./]+)>/gm;function bl(i){return i.replace(U1,F1)}var N1=new Map;function F1(i,t){let e=Xt[t];if(e===void 0){let n=N1.get(t);if(n!==void 0)e=Xt[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return bl(e)}var O1=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function lf(i){return i.replace(O1,k1)}function k1(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function hf(i){let t=`precision ${i.precision} float;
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
#define LOW_PRECISION`),t}function z1(i){let t="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===Sf?t="SHADOWMAP_TYPE_PCF":i.shadowMapType===Xl?t="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===Ai&&(t="SHADOWMAP_TYPE_VSM"),t}function B1(i){let t="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case er:case nr:t="ENVMAP_TYPE_CUBE";break;case ya:t="ENVMAP_TYPE_CUBE_UV";break}return t}function V1(i){let t="ENVMAP_MODE_REFLECTION";return i.envMap&&i.envMapMode===nr&&(t="ENVMAP_MODE_REFRACTION"),t}function H1(i){let t="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case $l:t="ENVMAP_BLENDING_MULTIPLY";break;case Qd:t="ENVMAP_BLENDING_MIX";break;case tp:t="ENVMAP_BLENDING_ADD";break}return t}function G1(i){let t=i.envMapCubeUVHeight;if(t===null)return null;let e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:n,maxMip:e}}function W1(i,t,e,n){let s=i.getContext(),r=e.defines,o=e.vertexShader,a=e.fragmentShader,c=z1(e),l=B1(e),h=V1(e),u=H1(e),f=G1(e),d=I1(e),m=L1(r),x=s.createProgram(),g,p,_=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(g=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m].filter(Nr).join(`
`),g.length>0&&(g+=`
`),p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m].filter(Nr).join(`
`),p.length>0&&(p+=`
`)):(g=[hf(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(Nr).join(`
`),p=[hf(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+l:"",e.envMap?"#define "+h:"",e.envMap?"#define "+u:"",f?"#define CUBEUV_TEXEL_WIDTH "+f.texelWidth:"",f?"#define CUBEUV_TEXEL_HEIGHT "+f.texelHeight:"",f?"#define CUBEUV_MAX_MIP "+f.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Qi?"#define TONE_MAPPING":"",e.toneMapping!==Qi?Xt.tonemapping_pars_fragment:"",e.toneMapping!==Qi?R1("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Xt.colorspace_pars_fragment,C1("linearToOutputTexel",e.outputColorSpace),P1(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(Nr).join(`
`)),o=bl(o),o=af(o,e),o=cf(o,e),a=bl(a),a=af(a,e),a=cf(a,e),o=lf(o),a=lf(a),e.isRawShaderMaterial!==!0&&(_=`#version 300 es
`,g=[d,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+g,p=["#define varying in",e.glslVersion===Su?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Su?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);let v=_+g+o,y=_+p+a,T=sf(s,s.VERTEX_SHADER,v),E=sf(s,s.FRAGMENT_SHADER,y);s.attachShader(x,T),s.attachShader(x,E),e.index0AttributeName!==void 0?s.bindAttribLocation(x,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(x,0,"position"),s.linkProgram(x);function C(R){if(i.debug.checkShaderErrors){let N=s.getProgramInfoLog(x).trim(),U=s.getShaderInfoLog(T).trim(),z=s.getShaderInfoLog(E).trim(),X=!0,B=!0;if(s.getProgramParameter(x,s.LINK_STATUS)===!1)if(X=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,x,T,E);else{let $=of(s,T,"vertex"),V=of(s,E,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(x,s.VALIDATE_STATUS)+`

Material Name: `+R.name+`
Material Type: `+R.type+`

Program Info Log: `+N+`
`+$+`
`+V)}else N!==""?console.warn("THREE.WebGLProgram: Program Info Log:",N):(U===""||z==="")&&(B=!1);B&&(R.diagnostics={runnable:X,programLog:N,vertexShader:{log:U,prefix:g},fragmentShader:{log:z,prefix:p}})}s.deleteShader(T),s.deleteShader(E),I=new Qs(s,x),b=D1(s,x)}let I;this.getUniforms=function(){return I===void 0&&C(this),I};let b;this.getAttributes=function(){return b===void 0&&C(this),b};let M=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return M===!1&&(M=s.getProgramParameter(x,w1)),M},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(x),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=A1++,this.cacheKey=t,this.usedTimes=1,this.program=x,this.vertexShader=T,this.fragmentShader=E,this}var X1=0,Sl=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){let e=t.vertexShader,n=t.fragmentShader,s=this._getShaderStage(e),r=this._getShaderStage(n),o=this._getShaderCacheForMaterial(t);return o.has(s)===!1&&(o.add(s),s.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new wl(t),e.set(t,n)),n}},wl=class{constructor(t){this.id=X1++,this.code=t,this.usedTimes=0}};function q1(i,t,e,n,s,r,o){let a=new ea,c=new Sl,l=new Set,h=[],u=s.logarithmicDepthBuffer,f=s.vertexTextures,d=s.precision,m={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function x(b){return l.add(b),b===0?"uv":`uv${b}`}function g(b,M,R,N,U){let z=N.fog,X=U.geometry,B=b.isMeshStandardMaterial?N.environment:null,$=(b.isMeshStandardMaterial?e:t).get(b.envMap||B),V=$&&$.mapping===ya?$.image.height:null,j=m[b.type];b.precision!==null&&(d=s.getMaxPrecision(b.precision),d!==b.precision&&console.warn("THREE.WebGLProgram.getParameters:",b.precision,"not supported, using",d,"instead."));let rt=X.morphAttributes.position||X.morphAttributes.normal||X.morphAttributes.color,yt=rt!==void 0?rt.length:0,Yt=0;X.morphAttributes.position!==void 0&&(Yt=1),X.morphAttributes.normal!==void 0&&(Yt=2),X.morphAttributes.color!==void 0&&(Yt=3);let xe,Y,nt,Mt;if(j){let _e=hi[j];xe=_e.vertexShader,Y=_e.fragmentShader}else xe=b.vertexShader,Y=b.fragmentShader,c.update(b),nt=c.getVertexShaderID(b),Mt=c.getFragmentShaderID(b);let ot=i.getRenderTarget(),It=i.state.buffers.depth.getReversed(),Bt=U.isInstancedMesh===!0,Zt=U.isBatchedMesh===!0,De=!!b.map,se=!!b.matcap,ze=!!$,k=!!b.aoMap,Xn=!!b.lightMap,te=!!b.bumpMap,ee=!!b.normalMap,Ct=!!b.displacementMap,Ce=!!b.emissiveMap,Tt=!!b.metalnessMap,P=!!b.roughnessMap,w=b.anisotropy>0,H=b.clearcoat>0,J=b.dispersion>0,tt=b.iridescence>0,Z=b.sheen>0,At=b.transmission>0,ht=w&&!!b.anisotropyMap,gt=H&&!!b.clearcoatMap,re=H&&!!b.clearcoatNormalMap,et=H&&!!b.clearcoatRoughnessMap,xt=tt&&!!b.iridescenceMap,Rt=tt&&!!b.iridescenceThicknessMap,Nt=Z&&!!b.sheenColorMap,_t=Z&&!!b.sheenRoughnessMap,ne=!!b.specularMap,Wt=!!b.specularColorMap,we=!!b.specularIntensityMap,D=At&&!!b.transmissionMap,lt=At&&!!b.thicknessMap,q=!!b.gradientMap,K=!!b.alphaMap,dt=b.alphaTest>0,ut=!!b.alphaHash,Vt=!!b.extensions,Fe=Qi;b.toneMapped&&(ot===null||ot.isXRRenderTarget===!0)&&(Fe=i.toneMapping);let fn={shaderID:j,shaderType:b.type,shaderName:b.name,vertexShader:xe,fragmentShader:Y,defines:b.defines,customVertexShaderID:nt,customFragmentShaderID:Mt,isRawShaderMaterial:b.isRawShaderMaterial===!0,glslVersion:b.glslVersion,precision:d,batching:Zt,batchingColor:Zt&&U._colorsTexture!==null,instancing:Bt,instancingColor:Bt&&U.instanceColor!==null,instancingMorph:Bt&&U.morphTexture!==null,supportsVertexTextures:f,outputColorSpace:ot===null?i.outputColorSpace:ot.isXRRenderTarget===!0?ot.texture.colorSpace:cr,alphaToCoverage:!!b.alphaToCoverage,map:De,matcap:se,envMap:ze,envMapMode:ze&&$.mapping,envMapCubeUVHeight:V,aoMap:k,lightMap:Xn,bumpMap:te,normalMap:ee,displacementMap:f&&Ct,emissiveMap:Ce,normalMapObjectSpace:ee&&b.normalMapType===hp,normalMapTangentSpace:ee&&b.normalMapType===Uf,metalnessMap:Tt,roughnessMap:P,anisotropy:w,anisotropyMap:ht,clearcoat:H,clearcoatMap:gt,clearcoatNormalMap:re,clearcoatRoughnessMap:et,dispersion:J,iridescence:tt,iridescenceMap:xt,iridescenceThicknessMap:Rt,sheen:Z,sheenColorMap:Nt,sheenRoughnessMap:_t,specularMap:ne,specularColorMap:Wt,specularIntensityMap:we,transmission:At,transmissionMap:D,thicknessMap:lt,gradientMap:q,opaque:b.transparent===!1&&b.blending===ji&&b.alphaToCoverage===!1,alphaMap:K,alphaTest:dt,alphaHash:ut,combine:b.combine,mapUv:De&&x(b.map.channel),aoMapUv:k&&x(b.aoMap.channel),lightMapUv:Xn&&x(b.lightMap.channel),bumpMapUv:te&&x(b.bumpMap.channel),normalMapUv:ee&&x(b.normalMap.channel),displacementMapUv:Ct&&x(b.displacementMap.channel),emissiveMapUv:Ce&&x(b.emissiveMap.channel),metalnessMapUv:Tt&&x(b.metalnessMap.channel),roughnessMapUv:P&&x(b.roughnessMap.channel),anisotropyMapUv:ht&&x(b.anisotropyMap.channel),clearcoatMapUv:gt&&x(b.clearcoatMap.channel),clearcoatNormalMapUv:re&&x(b.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:et&&x(b.clearcoatRoughnessMap.channel),iridescenceMapUv:xt&&x(b.iridescenceMap.channel),iridescenceThicknessMapUv:Rt&&x(b.iridescenceThicknessMap.channel),sheenColorMapUv:Nt&&x(b.sheenColorMap.channel),sheenRoughnessMapUv:_t&&x(b.sheenRoughnessMap.channel),specularMapUv:ne&&x(b.specularMap.channel),specularColorMapUv:Wt&&x(b.specularColorMap.channel),specularIntensityMapUv:we&&x(b.specularIntensityMap.channel),transmissionMapUv:D&&x(b.transmissionMap.channel),thicknessMapUv:lt&&x(b.thicknessMap.channel),alphaMapUv:K&&x(b.alphaMap.channel),vertexTangents:!!X.attributes.tangent&&(ee||w),vertexColors:b.vertexColors,vertexAlphas:b.vertexColors===!0&&!!X.attributes.color&&X.attributes.color.itemSize===4,pointsUvs:U.isPoints===!0&&!!X.attributes.uv&&(De||K),fog:!!z,useFog:b.fog===!0,fogExp2:!!z&&z.isFogExp2,flatShading:b.flatShading===!0,sizeAttenuation:b.sizeAttenuation===!0,logarithmicDepthBuffer:u,reverseDepthBuffer:It,skinning:U.isSkinnedMesh===!0,morphTargets:X.morphAttributes.position!==void 0,morphNormals:X.morphAttributes.normal!==void 0,morphColors:X.morphAttributes.color!==void 0,morphTargetsCount:yt,morphTextureStride:Yt,numDirLights:M.directional.length,numPointLights:M.point.length,numSpotLights:M.spot.length,numSpotLightMaps:M.spotLightMap.length,numRectAreaLights:M.rectArea.length,numHemiLights:M.hemi.length,numDirLightShadows:M.directionalShadowMap.length,numPointLightShadows:M.pointShadowMap.length,numSpotLightShadows:M.spotShadowMap.length,numSpotLightShadowsWithMaps:M.numSpotLightShadowsWithMaps,numLightProbes:M.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:b.dithering,shadowMapEnabled:i.shadowMap.enabled&&R.length>0,shadowMapType:i.shadowMap.type,toneMapping:Fe,decodeVideoTexture:De&&b.map.isVideoTexture===!0&&oe.getTransfer(b.map.colorSpace)===ye,decodeVideoTextureEmissive:Ce&&b.emissiveMap.isVideoTexture===!0&&oe.getTransfer(b.emissiveMap.colorSpace)===ye,premultipliedAlpha:b.premultipliedAlpha,doubleSided:b.side===zn,flipSided:b.side===on,useDepthPacking:b.depthPacking>=0,depthPacking:b.depthPacking||0,index0AttributeName:b.index0AttributeName,extensionClipCullDistance:Vt&&b.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Vt&&b.extensions.multiDraw===!0||Zt)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:b.customProgramCacheKey()};return fn.vertexUv1s=l.has(1),fn.vertexUv2s=l.has(2),fn.vertexUv3s=l.has(3),l.clear(),fn}function p(b){let M=[];if(b.shaderID?M.push(b.shaderID):(M.push(b.customVertexShaderID),M.push(b.customFragmentShaderID)),b.defines!==void 0)for(let R in b.defines)M.push(R),M.push(b.defines[R]);return b.isRawShaderMaterial===!1&&(_(M,b),v(M,b),M.push(i.outputColorSpace)),M.push(b.customProgramCacheKey),M.join()}function _(b,M){b.push(M.precision),b.push(M.outputColorSpace),b.push(M.envMapMode),b.push(M.envMapCubeUVHeight),b.push(M.mapUv),b.push(M.alphaMapUv),b.push(M.lightMapUv),b.push(M.aoMapUv),b.push(M.bumpMapUv),b.push(M.normalMapUv),b.push(M.displacementMapUv),b.push(M.emissiveMapUv),b.push(M.metalnessMapUv),b.push(M.roughnessMapUv),b.push(M.anisotropyMapUv),b.push(M.clearcoatMapUv),b.push(M.clearcoatNormalMapUv),b.push(M.clearcoatRoughnessMapUv),b.push(M.iridescenceMapUv),b.push(M.iridescenceThicknessMapUv),b.push(M.sheenColorMapUv),b.push(M.sheenRoughnessMapUv),b.push(M.specularMapUv),b.push(M.specularColorMapUv),b.push(M.specularIntensityMapUv),b.push(M.transmissionMapUv),b.push(M.thicknessMapUv),b.push(M.combine),b.push(M.fogExp2),b.push(M.sizeAttenuation),b.push(M.morphTargetsCount),b.push(M.morphAttributeCount),b.push(M.numDirLights),b.push(M.numPointLights),b.push(M.numSpotLights),b.push(M.numSpotLightMaps),b.push(M.numHemiLights),b.push(M.numRectAreaLights),b.push(M.numDirLightShadows),b.push(M.numPointLightShadows),b.push(M.numSpotLightShadows),b.push(M.numSpotLightShadowsWithMaps),b.push(M.numLightProbes),b.push(M.shadowMapType),b.push(M.toneMapping),b.push(M.numClippingPlanes),b.push(M.numClipIntersection),b.push(M.depthPacking)}function v(b,M){a.disableAll(),M.supportsVertexTextures&&a.enable(0),M.instancing&&a.enable(1),M.instancingColor&&a.enable(2),M.instancingMorph&&a.enable(3),M.matcap&&a.enable(4),M.envMap&&a.enable(5),M.normalMapObjectSpace&&a.enable(6),M.normalMapTangentSpace&&a.enable(7),M.clearcoat&&a.enable(8),M.iridescence&&a.enable(9),M.alphaTest&&a.enable(10),M.vertexColors&&a.enable(11),M.vertexAlphas&&a.enable(12),M.vertexUv1s&&a.enable(13),M.vertexUv2s&&a.enable(14),M.vertexUv3s&&a.enable(15),M.vertexTangents&&a.enable(16),M.anisotropy&&a.enable(17),M.alphaHash&&a.enable(18),M.batching&&a.enable(19),M.dispersion&&a.enable(20),M.batchingColor&&a.enable(21),b.push(a.mask),a.disableAll(),M.fog&&a.enable(0),M.useFog&&a.enable(1),M.flatShading&&a.enable(2),M.logarithmicDepthBuffer&&a.enable(3),M.reverseDepthBuffer&&a.enable(4),M.skinning&&a.enable(5),M.morphTargets&&a.enable(6),M.morphNormals&&a.enable(7),M.morphColors&&a.enable(8),M.premultipliedAlpha&&a.enable(9),M.shadowMapEnabled&&a.enable(10),M.doubleSided&&a.enable(11),M.flipSided&&a.enable(12),M.useDepthPacking&&a.enable(13),M.dithering&&a.enable(14),M.transmission&&a.enable(15),M.sheen&&a.enable(16),M.opaque&&a.enable(17),M.pointsUvs&&a.enable(18),M.decodeVideoTexture&&a.enable(19),M.decodeVideoTextureEmissive&&a.enable(20),M.alphaToCoverage&&a.enable(21),b.push(a.mask)}function y(b){let M=m[b.type],R;if(M){let N=hi[M];R=Fp.clone(N.uniforms)}else R=b.uniforms;return R}function T(b,M){let R;for(let N=0,U=h.length;N<U;N++){let z=h[N];if(z.cacheKey===M){R=z,++R.usedTimes;break}}return R===void 0&&(R=new W1(i,M,b,r),h.push(R)),R}function E(b){if(--b.usedTimes===0){let M=h.indexOf(b);h[M]=h[h.length-1],h.pop(),b.destroy()}}function C(b){c.remove(b)}function I(){c.dispose()}return{getParameters:g,getProgramCacheKey:p,getUniforms:y,acquireProgram:T,releaseProgram:E,releaseShaderCache:C,programs:h,dispose:I}}function Y1(){let i=new WeakMap;function t(o){return i.has(o)}function e(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function s(o,a,c){i.get(o)[a]=c}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function $1(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.z!==t.z?i.z-t.z:i.id-t.id}function uf(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function ff(){let i=[],t=0,e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function o(u,f,d,m,x,g){let p=i[t];return p===void 0?(p={id:u.id,object:u,geometry:f,material:d,groupOrder:m,renderOrder:u.renderOrder,z:x,group:g},i[t]=p):(p.id=u.id,p.object=u,p.geometry=f,p.material=d,p.groupOrder=m,p.renderOrder=u.renderOrder,p.z=x,p.group=g),t++,p}function a(u,f,d,m,x,g){let p=o(u,f,d,m,x,g);d.transmission>0?n.push(p):d.transparent===!0?s.push(p):e.push(p)}function c(u,f,d,m,x,g){let p=o(u,f,d,m,x,g);d.transmission>0?n.unshift(p):d.transparent===!0?s.unshift(p):e.unshift(p)}function l(u,f){e.length>1&&e.sort(u||$1),n.length>1&&n.sort(f||uf),s.length>1&&s.sort(f||uf)}function h(){for(let u=t,f=i.length;u<f;u++){let d=i[u];if(d.id===null)break;d.id=null,d.object=null,d.geometry=null,d.material=null,d.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:a,unshift:c,finish:h,sort:l}}function Z1(){let i=new WeakMap;function t(n,s){let r=i.get(n),o;return r===void 0?(o=new ff,i.set(n,[o])):s>=r.length?(o=new ff,r.push(o)):o=r[s],o}function e(){i=new WeakMap}return{get:t,dispose:e}}function J1(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new L,color:new vt};break;case"SpotLight":e={position:new L,direction:new L,color:new vt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new L,color:new vt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new L,skyColor:new vt,groundColor:new vt};break;case"RectAreaLight":e={color:new vt,position:new L,halfWidth:new L,halfHeight:new L};break}return i[t.id]=e,e}}}function K1(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ot};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ot};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new Ot,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}var j1=0;function Q1(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function tx(i){let t=new J1,e=K1(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)n.probe.push(new L);let s=new L,r=new ae,o=new ae;function a(l){let h=0,u=0,f=0;for(let b=0;b<9;b++)n.probe[b].set(0,0,0);let d=0,m=0,x=0,g=0,p=0,_=0,v=0,y=0,T=0,E=0,C=0;l.sort(Q1);for(let b=0,M=l.length;b<M;b++){let R=l[b],N=R.color,U=R.intensity,z=R.distance,X=R.shadow&&R.shadow.map?R.shadow.map.texture:null;if(R.isAmbientLight)h+=N.r*U,u+=N.g*U,f+=N.b*U;else if(R.isLightProbe){for(let B=0;B<9;B++)n.probe[B].addScaledVector(R.sh.coefficients[B],U);C++}else if(R.isDirectionalLight){let B=t.get(R);if(B.color.copy(R.color).multiplyScalar(R.intensity),R.castShadow){let $=R.shadow,V=e.get(R);V.shadowIntensity=$.intensity,V.shadowBias=$.bias,V.shadowNormalBias=$.normalBias,V.shadowRadius=$.radius,V.shadowMapSize=$.mapSize,n.directionalShadow[d]=V,n.directionalShadowMap[d]=X,n.directionalShadowMatrix[d]=R.shadow.matrix,_++}n.directional[d]=B,d++}else if(R.isSpotLight){let B=t.get(R);B.position.setFromMatrixPosition(R.matrixWorld),B.color.copy(N).multiplyScalar(U),B.distance=z,B.coneCos=Math.cos(R.angle),B.penumbraCos=Math.cos(R.angle*(1-R.penumbra)),B.decay=R.decay,n.spot[x]=B;let $=R.shadow;if(R.map&&(n.spotLightMap[T]=R.map,T++,$.updateMatrices(R),R.castShadow&&E++),n.spotLightMatrix[x]=$.matrix,R.castShadow){let V=e.get(R);V.shadowIntensity=$.intensity,V.shadowBias=$.bias,V.shadowNormalBias=$.normalBias,V.shadowRadius=$.radius,V.shadowMapSize=$.mapSize,n.spotShadow[x]=V,n.spotShadowMap[x]=X,y++}x++}else if(R.isRectAreaLight){let B=t.get(R);B.color.copy(N).multiplyScalar(U),B.halfWidth.set(R.width*.5,0,0),B.halfHeight.set(0,R.height*.5,0),n.rectArea[g]=B,g++}else if(R.isPointLight){let B=t.get(R);if(B.color.copy(R.color).multiplyScalar(R.intensity),B.distance=R.distance,B.decay=R.decay,R.castShadow){let $=R.shadow,V=e.get(R);V.shadowIntensity=$.intensity,V.shadowBias=$.bias,V.shadowNormalBias=$.normalBias,V.shadowRadius=$.radius,V.shadowMapSize=$.mapSize,V.shadowCameraNear=$.camera.near,V.shadowCameraFar=$.camera.far,n.pointShadow[m]=V,n.pointShadowMap[m]=X,n.pointShadowMatrix[m]=R.shadow.matrix,v++}n.point[m]=B,m++}else if(R.isHemisphereLight){let B=t.get(R);B.skyColor.copy(R.color).multiplyScalar(U),B.groundColor.copy(R.groundColor).multiplyScalar(U),n.hemi[p]=B,p++}}g>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=ct.LTC_FLOAT_1,n.rectAreaLTC2=ct.LTC_FLOAT_2):(n.rectAreaLTC1=ct.LTC_HALF_1,n.rectAreaLTC2=ct.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=u,n.ambient[2]=f;let I=n.hash;(I.directionalLength!==d||I.pointLength!==m||I.spotLength!==x||I.rectAreaLength!==g||I.hemiLength!==p||I.numDirectionalShadows!==_||I.numPointShadows!==v||I.numSpotShadows!==y||I.numSpotMaps!==T||I.numLightProbes!==C)&&(n.directional.length=d,n.spot.length=x,n.rectArea.length=g,n.point.length=m,n.hemi.length=p,n.directionalShadow.length=_,n.directionalShadowMap.length=_,n.pointShadow.length=v,n.pointShadowMap.length=v,n.spotShadow.length=y,n.spotShadowMap.length=y,n.directionalShadowMatrix.length=_,n.pointShadowMatrix.length=v,n.spotLightMatrix.length=y+T-E,n.spotLightMap.length=T,n.numSpotLightShadowsWithMaps=E,n.numLightProbes=C,I.directionalLength=d,I.pointLength=m,I.spotLength=x,I.rectAreaLength=g,I.hemiLength=p,I.numDirectionalShadows=_,I.numPointShadows=v,I.numSpotShadows=y,I.numSpotMaps=T,I.numLightProbes=C,n.version=j1++)}function c(l,h){let u=0,f=0,d=0,m=0,x=0,g=h.matrixWorldInverse;for(let p=0,_=l.length;p<_;p++){let v=l[p];if(v.isDirectionalLight){let y=n.directional[u];y.direction.setFromMatrixPosition(v.matrixWorld),s.setFromMatrixPosition(v.target.matrixWorld),y.direction.sub(s),y.direction.transformDirection(g),u++}else if(v.isSpotLight){let y=n.spot[d];y.position.setFromMatrixPosition(v.matrixWorld),y.position.applyMatrix4(g),y.direction.setFromMatrixPosition(v.matrixWorld),s.setFromMatrixPosition(v.target.matrixWorld),y.direction.sub(s),y.direction.transformDirection(g),d++}else if(v.isRectAreaLight){let y=n.rectArea[m];y.position.setFromMatrixPosition(v.matrixWorld),y.position.applyMatrix4(g),o.identity(),r.copy(v.matrixWorld),r.premultiply(g),o.extractRotation(r),y.halfWidth.set(v.width*.5,0,0),y.halfHeight.set(0,v.height*.5,0),y.halfWidth.applyMatrix4(o),y.halfHeight.applyMatrix4(o),m++}else if(v.isPointLight){let y=n.point[f];y.position.setFromMatrixPosition(v.matrixWorld),y.position.applyMatrix4(g),f++}else if(v.isHemisphereLight){let y=n.hemi[x];y.direction.setFromMatrixPosition(v.matrixWorld),y.direction.transformDirection(g),x++}}}return{setup:a,setupView:c,state:n}}function df(i){let t=new tx(i),e=[],n=[];function s(h){l.camera=h,e.length=0,n.length=0}function r(h){e.push(h)}function o(h){n.push(h)}function a(){t.setup(e)}function c(h){t.setupView(e,h)}let l={lightsArray:e,shadowsArray:n,camera:null,lights:t,transmissionRenderTarget:{}};return{init:s,state:l,setupLights:a,setupLightsView:c,pushLight:r,pushShadow:o}}function ex(i){let t=new WeakMap;function e(s,r=0){let o=t.get(s),a;return o===void 0?(a=new df(i),t.set(s,[a])):r>=o.length?(a=new df(i),o.push(a)):a=o[r],a}function n(){t=new WeakMap}return{get:e,dispose:n}}var Al=class extends Ui{static get type(){return"MeshDepthMaterial"}constructor(t){super(),this.isMeshDepthMaterial=!0,this.depthPacking=cp,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},El=class extends Ui{static get type(){return"MeshDistanceMaterial"}constructor(t){super(),this.isMeshDistanceMaterial=!0,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}},nx=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,ix=`uniform sampler2D shadow_pass;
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
}`;function sx(i,t,e){let n=new Hr,s=new Ot,r=new Ot,o=new Ee,a=new Al({depthPacking:lp}),c=new El,l={},h=e.maxTextureSize,u={[ui]:on,[on]:ui,[zn]:zn},f=new Kn({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new Ot},radius:{value:4}},vertexShader:nx,fragmentShader:ix}),d=f.clone();d.defines.HORIZONTAL_PASS=1;let m=new Jt;m.setAttribute("position",new jt(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new ue(m,f),g=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Sf;let p=this.type;this.render=function(E,C,I){if(g.enabled===!1||g.autoUpdate===!1&&g.needsUpdate===!1||E.length===0)return;let b=i.getRenderTarget(),M=i.getActiveCubeFace(),R=i.getActiveMipmapLevel(),N=i.state;N.setBlending(Ki),N.buffers.color.setClear(1,1,1,1),N.buffers.depth.setTest(!0),N.setScissorTest(!1);let U=p!==Ai&&this.type===Ai,z=p===Ai&&this.type!==Ai;for(let X=0,B=E.length;X<B;X++){let $=E[X],V=$.shadow;if(V===void 0){console.warn("THREE.WebGLShadowMap:",$,"has no shadow.");continue}if(V.autoUpdate===!1&&V.needsUpdate===!1)continue;s.copy(V.mapSize);let j=V.getFrameExtents();if(s.multiply(j),r.copy(V.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/j.x),s.x=r.x*j.x,V.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/j.y),s.y=r.y*j.y,V.mapSize.y=r.y)),V.map===null||U===!0||z===!0){let yt=this.type!==Ai?{minFilter:yn,magFilter:yn}:{};V.map!==null&&V.map.dispose(),V.map=new Ii(s.x,s.y,yt),V.map.texture.name=$.name+".shadowMap",V.camera.updateProjectionMatrix()}i.setRenderTarget(V.map),i.clear();let rt=V.getViewportCount();for(let yt=0;yt<rt;yt++){let Yt=V.getViewport(yt);o.set(r.x*Yt.x,r.y*Yt.y,r.x*Yt.z,r.y*Yt.w),N.viewport(o),V.updateMatrices($,yt),n=V.getFrustum(),y(C,I,V.camera,$,this.type)}V.isPointLightShadow!==!0&&this.type===Ai&&_(V,I),V.needsUpdate=!1}p=this.type,g.needsUpdate=!1,i.setRenderTarget(b,M,R)};function _(E,C){let I=t.update(x);f.defines.VSM_SAMPLES!==E.blurSamples&&(f.defines.VSM_SAMPLES=E.blurSamples,d.defines.VSM_SAMPLES=E.blurSamples,f.needsUpdate=!0,d.needsUpdate=!0),E.mapPass===null&&(E.mapPass=new Ii(s.x,s.y)),f.uniforms.shadow_pass.value=E.map.texture,f.uniforms.resolution.value=E.mapSize,f.uniforms.radius.value=E.radius,i.setRenderTarget(E.mapPass),i.clear(),i.renderBufferDirect(C,null,I,f,x,null),d.uniforms.shadow_pass.value=E.mapPass.texture,d.uniforms.resolution.value=E.mapSize,d.uniforms.radius.value=E.radius,i.setRenderTarget(E.map),i.clear(),i.renderBufferDirect(C,null,I,d,x,null)}function v(E,C,I,b){let M=null,R=I.isPointLight===!0?E.customDistanceMaterial:E.customDepthMaterial;if(R!==void 0)M=R;else if(M=I.isPointLight===!0?c:a,i.localClippingEnabled&&C.clipShadows===!0&&Array.isArray(C.clippingPlanes)&&C.clippingPlanes.length!==0||C.displacementMap&&C.displacementScale!==0||C.alphaMap&&C.alphaTest>0||C.map&&C.alphaTest>0){let N=M.uuid,U=C.uuid,z=l[N];z===void 0&&(z={},l[N]=z);let X=z[U];X===void 0&&(X=M.clone(),z[U]=X,C.addEventListener("dispose",T)),M=X}if(M.visible=C.visible,M.wireframe=C.wireframe,b===Ai?M.side=C.shadowSide!==null?C.shadowSide:C.side:M.side=C.shadowSide!==null?C.shadowSide:u[C.side],M.alphaMap=C.alphaMap,M.alphaTest=C.alphaTest,M.map=C.map,M.clipShadows=C.clipShadows,M.clippingPlanes=C.clippingPlanes,M.clipIntersection=C.clipIntersection,M.displacementMap=C.displacementMap,M.displacementScale=C.displacementScale,M.displacementBias=C.displacementBias,M.wireframeLinewidth=C.wireframeLinewidth,M.linewidth=C.linewidth,I.isPointLight===!0&&M.isMeshDistanceMaterial===!0){let N=i.properties.get(M);N.light=I}return M}function y(E,C,I,b,M){if(E.visible===!1)return;if(E.layers.test(C.layers)&&(E.isMesh||E.isLine||E.isPoints)&&(E.castShadow||E.receiveShadow&&M===Ai)&&(!E.frustumCulled||n.intersectsObject(E))){E.modelViewMatrix.multiplyMatrices(I.matrixWorldInverse,E.matrixWorld);let U=t.update(E),z=E.material;if(Array.isArray(z)){let X=U.groups;for(let B=0,$=X.length;B<$;B++){let V=X[B],j=z[V.materialIndex];if(j&&j.visible){let rt=v(E,j,b,M);E.onBeforeShadow(i,E,C,I,U,rt,V),i.renderBufferDirect(I,null,U,rt,E,V),E.onAfterShadow(i,E,C,I,U,rt,V)}}}else if(z.visible){let X=v(E,z,b,M);E.onBeforeShadow(i,E,C,I,U,X,null),i.renderBufferDirect(I,null,U,X,E,null),E.onAfterShadow(i,E,C,I,U,X,null)}}let N=E.children;for(let U=0,z=N.length;U<z;U++)y(N[U],C,I,b,M)}function T(E){E.target.removeEventListener("dispose",T);for(let I in l){let b=l[I],M=E.target.uuid;M in b&&(b[M].dispose(),delete b[M])}}}var rx={[Pc]:Ic,[Lc]:Nc,[Dc]:Fc,[tr]:Uc,[Ic]:Pc,[Nc]:Lc,[Fc]:Dc,[Uc]:tr};function ox(i,t){function e(){let D=!1,lt=new Ee,q=null,K=new Ee(0,0,0,0);return{setMask:function(dt){q!==dt&&!D&&(i.colorMask(dt,dt,dt,dt),q=dt)},setLocked:function(dt){D=dt},setClear:function(dt,ut,Vt,Fe,fn){fn===!0&&(dt*=Fe,ut*=Fe,Vt*=Fe),lt.set(dt,ut,Vt,Fe),K.equals(lt)===!1&&(i.clearColor(dt,ut,Vt,Fe),K.copy(lt))},reset:function(){D=!1,q=null,K.set(-1,0,0,0)}}}function n(){let D=!1,lt=!1,q=null,K=null,dt=null;return{setReversed:function(ut){if(lt!==ut){let Vt=t.get("EXT_clip_control");lt?Vt.clipControlEXT(Vt.LOWER_LEFT_EXT,Vt.ZERO_TO_ONE_EXT):Vt.clipControlEXT(Vt.LOWER_LEFT_EXT,Vt.NEGATIVE_ONE_TO_ONE_EXT);let Fe=dt;dt=null,this.setClear(Fe)}lt=ut},getReversed:function(){return lt},setTest:function(ut){ut?ot(i.DEPTH_TEST):It(i.DEPTH_TEST)},setMask:function(ut){q!==ut&&!D&&(i.depthMask(ut),q=ut)},setFunc:function(ut){if(lt&&(ut=rx[ut]),K!==ut){switch(ut){case Pc:i.depthFunc(i.NEVER);break;case Ic:i.depthFunc(i.ALWAYS);break;case Lc:i.depthFunc(i.LESS);break;case tr:i.depthFunc(i.LEQUAL);break;case Dc:i.depthFunc(i.EQUAL);break;case Uc:i.depthFunc(i.GEQUAL);break;case Nc:i.depthFunc(i.GREATER);break;case Fc:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}K=ut}},setLocked:function(ut){D=ut},setClear:function(ut){dt!==ut&&(lt&&(ut=1-ut),i.clearDepth(ut),dt=ut)},reset:function(){D=!1,q=null,K=null,dt=null,lt=!1}}}function s(){let D=!1,lt=null,q=null,K=null,dt=null,ut=null,Vt=null,Fe=null,fn=null;return{setTest:function(_e){D||(_e?ot(i.STENCIL_TEST):It(i.STENCIL_TEST))},setMask:function(_e){lt!==_e&&!D&&(i.stencilMask(_e),lt=_e)},setFunc:function(_e,Qn,_i){(q!==_e||K!==Qn||dt!==_i)&&(i.stencilFunc(_e,Qn,_i),q=_e,K=Qn,dt=_i)},setOp:function(_e,Qn,_i){(ut!==_e||Vt!==Qn||Fe!==_i)&&(i.stencilOp(_e,Qn,_i),ut=_e,Vt=Qn,Fe=_i)},setLocked:function(_e){D=_e},setClear:function(_e){fn!==_e&&(i.clearStencil(_e),fn=_e)},reset:function(){D=!1,lt=null,q=null,K=null,dt=null,ut=null,Vt=null,Fe=null,fn=null}}}let r=new e,o=new n,a=new s,c=new WeakMap,l=new WeakMap,h={},u={},f=new WeakMap,d=[],m=null,x=!1,g=null,p=null,_=null,v=null,y=null,T=null,E=null,C=new vt(0,0,0),I=0,b=!1,M=null,R=null,N=null,U=null,z=null,X=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),B=!1,$=0,V=i.getParameter(i.VERSION);V.indexOf("WebGL")!==-1?($=parseFloat(/^WebGL (\d)/.exec(V)[1]),B=$>=1):V.indexOf("OpenGL ES")!==-1&&($=parseFloat(/^OpenGL ES (\d)/.exec(V)[1]),B=$>=2);let j=null,rt={},yt=i.getParameter(i.SCISSOR_BOX),Yt=i.getParameter(i.VIEWPORT),xe=new Ee().fromArray(yt),Y=new Ee().fromArray(Yt);function nt(D,lt,q,K){let dt=new Uint8Array(4),ut=i.createTexture();i.bindTexture(D,ut),i.texParameteri(D,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(D,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Vt=0;Vt<q;Vt++)D===i.TEXTURE_3D||D===i.TEXTURE_2D_ARRAY?i.texImage3D(lt,0,i.RGBA,1,1,K,0,i.RGBA,i.UNSIGNED_BYTE,dt):i.texImage2D(lt+Vt,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,dt);return ut}let Mt={};Mt[i.TEXTURE_2D]=nt(i.TEXTURE_2D,i.TEXTURE_2D,1),Mt[i.TEXTURE_CUBE_MAP]=nt(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),Mt[i.TEXTURE_2D_ARRAY]=nt(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),Mt[i.TEXTURE_3D]=nt(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),o.setClear(1),a.setClear(0),ot(i.DEPTH_TEST),o.setFunc(tr),te(!1),ee(mu),ot(i.CULL_FACE),k(Ki);function ot(D){h[D]!==!0&&(i.enable(D),h[D]=!0)}function It(D){h[D]!==!1&&(i.disable(D),h[D]=!1)}function Bt(D,lt){return u[D]!==lt?(i.bindFramebuffer(D,lt),u[D]=lt,D===i.DRAW_FRAMEBUFFER&&(u[i.FRAMEBUFFER]=lt),D===i.FRAMEBUFFER&&(u[i.DRAW_FRAMEBUFFER]=lt),!0):!1}function Zt(D,lt){let q=d,K=!1;if(D){q=f.get(lt),q===void 0&&(q=[],f.set(lt,q));let dt=D.textures;if(q.length!==dt.length||q[0]!==i.COLOR_ATTACHMENT0){for(let ut=0,Vt=dt.length;ut<Vt;ut++)q[ut]=i.COLOR_ATTACHMENT0+ut;q.length=dt.length,K=!0}}else q[0]!==i.BACK&&(q[0]=i.BACK,K=!0);K&&i.drawBuffers(q)}function De(D){return m!==D?(i.useProgram(D),m=D,!0):!1}let se={[ys]:i.FUNC_ADD,[Od]:i.FUNC_SUBTRACT,[kd]:i.FUNC_REVERSE_SUBTRACT};se[zd]=i.MIN,se[Bd]=i.MAX;let ze={[Vd]:i.ZERO,[Yl]:i.ONE,[Hd]:i.SRC_COLOR,[Rc]:i.SRC_ALPHA,[$d]:i.SRC_ALPHA_SATURATE,[qd]:i.DST_COLOR,[Wd]:i.DST_ALPHA,[Gd]:i.ONE_MINUS_SRC_COLOR,[Or]:i.ONE_MINUS_SRC_ALPHA,[Yd]:i.ONE_MINUS_DST_COLOR,[Xd]:i.ONE_MINUS_DST_ALPHA,[Zd]:i.CONSTANT_COLOR,[Jd]:i.ONE_MINUS_CONSTANT_COLOR,[Kd]:i.CONSTANT_ALPHA,[jd]:i.ONE_MINUS_CONSTANT_ALPHA};function k(D,lt,q,K,dt,ut,Vt,Fe,fn,_e){if(D===Ki){x===!0&&(It(i.BLEND),x=!1);return}if(x===!1&&(ot(i.BLEND),x=!0),D!==ql){if(D!==g||_e!==b){if((p!==ys||y!==ys)&&(i.blendEquation(i.FUNC_ADD),p=ys,y=ys),_e)switch(D){case ji:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Zo:i.blendFunc(i.ONE,i.ONE);break;case gu:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case xu:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",D);break}else switch(D){case ji:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Zo:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case gu:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case xu:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",D);break}_=null,v=null,T=null,E=null,C.set(0,0,0),I=0,g=D,b=_e}return}dt=dt||lt,ut=ut||q,Vt=Vt||K,(lt!==p||dt!==y)&&(i.blendEquationSeparate(se[lt],se[dt]),p=lt,y=dt),(q!==_||K!==v||ut!==T||Vt!==E)&&(i.blendFuncSeparate(ze[q],ze[K],ze[ut],ze[Vt]),_=q,v=K,T=ut,E=Vt),(Fe.equals(C)===!1||fn!==I)&&(i.blendColor(Fe.r,Fe.g,Fe.b,fn),C.copy(Fe),I=fn),g=D,b=!1}function Xn(D,lt){D.side===zn?It(i.CULL_FACE):ot(i.CULL_FACE);let q=D.side===on;lt&&(q=!q),te(q),D.blending===ji&&D.transparent===!1?k(Ki):k(D.blending,D.blendEquation,D.blendSrc,D.blendDst,D.blendEquationAlpha,D.blendSrcAlpha,D.blendDstAlpha,D.blendColor,D.blendAlpha,D.premultipliedAlpha),o.setFunc(D.depthFunc),o.setTest(D.depthTest),o.setMask(D.depthWrite),r.setMask(D.colorWrite);let K=D.stencilWrite;a.setTest(K),K&&(a.setMask(D.stencilWriteMask),a.setFunc(D.stencilFunc,D.stencilRef,D.stencilFuncMask),a.setOp(D.stencilFail,D.stencilZFail,D.stencilZPass)),Ce(D.polygonOffset,D.polygonOffsetFactor,D.polygonOffsetUnits),D.alphaToCoverage===!0?ot(i.SAMPLE_ALPHA_TO_COVERAGE):It(i.SAMPLE_ALPHA_TO_COVERAGE)}function te(D){M!==D&&(D?i.frontFace(i.CW):i.frontFace(i.CCW),M=D)}function ee(D){D!==Nd?(ot(i.CULL_FACE),D!==R&&(D===mu?i.cullFace(i.BACK):D===Fd?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):It(i.CULL_FACE),R=D}function Ct(D){D!==N&&(B&&i.lineWidth(D),N=D)}function Ce(D,lt,q){D?(ot(i.POLYGON_OFFSET_FILL),(U!==lt||z!==q)&&(i.polygonOffset(lt,q),U=lt,z=q)):It(i.POLYGON_OFFSET_FILL)}function Tt(D){D?ot(i.SCISSOR_TEST):It(i.SCISSOR_TEST)}function P(D){D===void 0&&(D=i.TEXTURE0+X-1),j!==D&&(i.activeTexture(D),j=D)}function w(D,lt,q){q===void 0&&(j===null?q=i.TEXTURE0+X-1:q=j);let K=rt[q];K===void 0&&(K={type:void 0,texture:void 0},rt[q]=K),(K.type!==D||K.texture!==lt)&&(j!==q&&(i.activeTexture(q),j=q),i.bindTexture(D,lt||Mt[D]),K.type=D,K.texture=lt)}function H(){let D=rt[j];D!==void 0&&D.type!==void 0&&(i.bindTexture(D.type,null),D.type=void 0,D.texture=void 0)}function J(){try{i.compressedTexImage2D.apply(i,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function tt(){try{i.compressedTexImage3D.apply(i,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function Z(){try{i.texSubImage2D.apply(i,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function At(){try{i.texSubImage3D.apply(i,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function ht(){try{i.compressedTexSubImage2D.apply(i,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function gt(){try{i.compressedTexSubImage3D.apply(i,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function re(){try{i.texStorage2D.apply(i,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function et(){try{i.texStorage3D.apply(i,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function xt(){try{i.texImage2D.apply(i,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function Rt(){try{i.texImage3D.apply(i,arguments)}catch(D){console.error("THREE.WebGLState:",D)}}function Nt(D){xe.equals(D)===!1&&(i.scissor(D.x,D.y,D.z,D.w),xe.copy(D))}function _t(D){Y.equals(D)===!1&&(i.viewport(D.x,D.y,D.z,D.w),Y.copy(D))}function ne(D,lt){let q=l.get(lt);q===void 0&&(q=new WeakMap,l.set(lt,q));let K=q.get(D);K===void 0&&(K=i.getUniformBlockIndex(lt,D.name),q.set(D,K))}function Wt(D,lt){let K=l.get(lt).get(D);c.get(lt)!==K&&(i.uniformBlockBinding(lt,K,D.__bindingPointIndex),c.set(lt,K))}function we(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),o.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),h={},j=null,rt={},u={},f=new WeakMap,d=[],m=null,x=!1,g=null,p=null,_=null,v=null,y=null,T=null,E=null,C=new vt(0,0,0),I=0,b=!1,M=null,R=null,N=null,U=null,z=null,xe.set(0,0,i.canvas.width,i.canvas.height),Y.set(0,0,i.canvas.width,i.canvas.height),r.reset(),o.reset(),a.reset()}return{buffers:{color:r,depth:o,stencil:a},enable:ot,disable:It,bindFramebuffer:Bt,drawBuffers:Zt,useProgram:De,setBlending:k,setMaterial:Xn,setFlipSided:te,setCullFace:ee,setLineWidth:Ct,setPolygonOffset:Ce,setScissorTest:Tt,activeTexture:P,bindTexture:w,unbindTexture:H,compressedTexImage2D:J,compressedTexImage3D:tt,texImage2D:xt,texImage3D:Rt,updateUBOMapping:ne,uniformBlockBinding:Wt,texStorage2D:re,texStorage3D:et,texSubImage2D:Z,texSubImage3D:At,compressedTexSubImage2D:ht,compressedTexSubImage3D:gt,scissor:Nt,viewport:_t,reset:we}}function pf(i,t,e,n){let s=ax(n);switch(e){case Cf:return i*t;case Pf:return i*t;case If:return i*t*2;case Ql:return i*t/s.components*s.byteLength;case th:return i*t/s.components*s.byteLength;case Lf:return i*t*2/s.components*s.byteLength;case eh:return i*t*2/s.components*s.byteLength;case Rf:return i*t*3/s.components*s.byteLength;case vn:return i*t*4/s.components*s.byteLength;case nh:return i*t*4/s.components*s.byteLength;case Wo:case Xo:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case qo:case Yo:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Vc:case Gc:return Math.max(i,16)*Math.max(t,8)/4;case Bc:case Hc:return Math.max(i,8)*Math.max(t,8)/2;case Wc:case Xc:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case qc:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Yc:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case $c:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case Zc:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case Jc:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case Kc:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case jc:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case Qc:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case tl:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case el:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case nl:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case il:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case sl:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case rl:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case ol:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case $o:case al:case cl:return Math.ceil(i/4)*Math.ceil(t/4)*16;case Df:case ll:return Math.ceil(i/4)*Math.ceil(t/4)*8;case hl:case ul:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function ax(i){switch(i){case Pi:case Af:return{byteLength:1,components:1};case zr:case Ef:case Xr:return{byteLength:2,components:1};case Kl:case jl:return{byteLength:2,components:4};case ws:case Jl:case Jn:return{byteLength:4,components:1};case Tf:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}function cx(i,t,e,n,s,r,o){let a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new Ot,h=new WeakMap,u,f=new WeakMap,d=!1;try{d=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(P,w){return d?new OffscreenCanvas(P,w):jo("canvas")}function x(P,w,H){let J=1,tt=Tt(P);if((tt.width>H||tt.height>H)&&(J=H/Math.max(tt.width,tt.height)),J<1)if(typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&P instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&P instanceof ImageBitmap||typeof VideoFrame<"u"&&P instanceof VideoFrame){let Z=Math.floor(J*tt.width),At=Math.floor(J*tt.height);u===void 0&&(u=m(Z,At));let ht=w?m(Z,At):u;return ht.width=Z,ht.height=At,ht.getContext("2d").drawImage(P,0,0,Z,At),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+tt.width+"x"+tt.height+") to ("+Z+"x"+At+")."),ht}else return"data"in P&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+tt.width+"x"+tt.height+")."),P;return P}function g(P){return P.generateMipmaps}function p(P){i.generateMipmap(P)}function _(P){return P.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:P.isWebGL3DRenderTarget?i.TEXTURE_3D:P.isWebGLArrayRenderTarget||P.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function v(P,w,H,J,tt=!1){if(P!==null){if(i[P]!==void 0)return i[P];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+P+"'")}let Z=w;if(w===i.RED&&(H===i.FLOAT&&(Z=i.R32F),H===i.HALF_FLOAT&&(Z=i.R16F),H===i.UNSIGNED_BYTE&&(Z=i.R8)),w===i.RED_INTEGER&&(H===i.UNSIGNED_BYTE&&(Z=i.R8UI),H===i.UNSIGNED_SHORT&&(Z=i.R16UI),H===i.UNSIGNED_INT&&(Z=i.R32UI),H===i.BYTE&&(Z=i.R8I),H===i.SHORT&&(Z=i.R16I),H===i.INT&&(Z=i.R32I)),w===i.RG&&(H===i.FLOAT&&(Z=i.RG32F),H===i.HALF_FLOAT&&(Z=i.RG16F),H===i.UNSIGNED_BYTE&&(Z=i.RG8)),w===i.RG_INTEGER&&(H===i.UNSIGNED_BYTE&&(Z=i.RG8UI),H===i.UNSIGNED_SHORT&&(Z=i.RG16UI),H===i.UNSIGNED_INT&&(Z=i.RG32UI),H===i.BYTE&&(Z=i.RG8I),H===i.SHORT&&(Z=i.RG16I),H===i.INT&&(Z=i.RG32I)),w===i.RGB_INTEGER&&(H===i.UNSIGNED_BYTE&&(Z=i.RGB8UI),H===i.UNSIGNED_SHORT&&(Z=i.RGB16UI),H===i.UNSIGNED_INT&&(Z=i.RGB32UI),H===i.BYTE&&(Z=i.RGB8I),H===i.SHORT&&(Z=i.RGB16I),H===i.INT&&(Z=i.RGB32I)),w===i.RGBA_INTEGER&&(H===i.UNSIGNED_BYTE&&(Z=i.RGBA8UI),H===i.UNSIGNED_SHORT&&(Z=i.RGBA16UI),H===i.UNSIGNED_INT&&(Z=i.RGBA32UI),H===i.BYTE&&(Z=i.RGBA8I),H===i.SHORT&&(Z=i.RGBA16I),H===i.INT&&(Z=i.RGBA32I)),w===i.RGB&&H===i.UNSIGNED_INT_5_9_9_9_REV&&(Z=i.RGB9_E5),w===i.RGBA){let At=tt?Ma:oe.getTransfer(J);H===i.FLOAT&&(Z=i.RGBA32F),H===i.HALF_FLOAT&&(Z=i.RGBA16F),H===i.UNSIGNED_BYTE&&(Z=At===ye?i.SRGB8_ALPHA8:i.RGBA8),H===i.UNSIGNED_SHORT_4_4_4_4&&(Z=i.RGBA4),H===i.UNSIGNED_SHORT_5_5_5_1&&(Z=i.RGB5_A1)}return(Z===i.R16F||Z===i.R32F||Z===i.RG16F||Z===i.RG32F||Z===i.RGBA16F||Z===i.RGBA32F)&&t.get("EXT_color_buffer_float"),Z}function y(P,w){let H;return P?w===null||w===ws||w===ir?H=i.DEPTH24_STENCIL8:w===Jn?H=i.DEPTH32F_STENCIL8:w===zr&&(H=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):w===null||w===ws||w===ir?H=i.DEPTH_COMPONENT24:w===Jn?H=i.DEPTH_COMPONENT32F:w===zr&&(H=i.DEPTH_COMPONENT16),H}function T(P,w){return g(P)===!0||P.isFramebufferTexture&&P.minFilter!==yn&&P.minFilter!==Zn?Math.log2(Math.max(w.width,w.height))+1:P.mipmaps!==void 0&&P.mipmaps.length>0?P.mipmaps.length:P.isCompressedTexture&&Array.isArray(P.image)?w.mipmaps.length:1}function E(P){let w=P.target;w.removeEventListener("dispose",E),I(w),w.isVideoTexture&&h.delete(w)}function C(P){let w=P.target;w.removeEventListener("dispose",C),M(w)}function I(P){let w=n.get(P);if(w.__webglInit===void 0)return;let H=P.source,J=f.get(H);if(J){let tt=J[w.__cacheKey];tt.usedTimes--,tt.usedTimes===0&&b(P),Object.keys(J).length===0&&f.delete(H)}n.remove(P)}function b(P){let w=n.get(P);i.deleteTexture(w.__webglTexture);let H=P.source,J=f.get(H);delete J[w.__cacheKey],o.memory.textures--}function M(P){let w=n.get(P);if(P.depthTexture&&(P.depthTexture.dispose(),n.remove(P.depthTexture)),P.isWebGLCubeRenderTarget)for(let J=0;J<6;J++){if(Array.isArray(w.__webglFramebuffer[J]))for(let tt=0;tt<w.__webglFramebuffer[J].length;tt++)i.deleteFramebuffer(w.__webglFramebuffer[J][tt]);else i.deleteFramebuffer(w.__webglFramebuffer[J]);w.__webglDepthbuffer&&i.deleteRenderbuffer(w.__webglDepthbuffer[J])}else{if(Array.isArray(w.__webglFramebuffer))for(let J=0;J<w.__webglFramebuffer.length;J++)i.deleteFramebuffer(w.__webglFramebuffer[J]);else i.deleteFramebuffer(w.__webglFramebuffer);if(w.__webglDepthbuffer&&i.deleteRenderbuffer(w.__webglDepthbuffer),w.__webglMultisampledFramebuffer&&i.deleteFramebuffer(w.__webglMultisampledFramebuffer),w.__webglColorRenderbuffer)for(let J=0;J<w.__webglColorRenderbuffer.length;J++)w.__webglColorRenderbuffer[J]&&i.deleteRenderbuffer(w.__webglColorRenderbuffer[J]);w.__webglDepthRenderbuffer&&i.deleteRenderbuffer(w.__webglDepthRenderbuffer)}let H=P.textures;for(let J=0,tt=H.length;J<tt;J++){let Z=n.get(H[J]);Z.__webglTexture&&(i.deleteTexture(Z.__webglTexture),o.memory.textures--),n.remove(H[J])}n.remove(P)}let R=0;function N(){R=0}function U(){let P=R;return P>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+P+" texture units while this GPU supports only "+s.maxTextures),R+=1,P}function z(P){let w=[];return w.push(P.wrapS),w.push(P.wrapT),w.push(P.wrapR||0),w.push(P.magFilter),w.push(P.minFilter),w.push(P.anisotropy),w.push(P.internalFormat),w.push(P.format),w.push(P.type),w.push(P.generateMipmaps),w.push(P.premultiplyAlpha),w.push(P.flipY),w.push(P.unpackAlignment),w.push(P.colorSpace),w.join()}function X(P,w){let H=n.get(P);if(P.isVideoTexture&&Ct(P),P.isRenderTargetTexture===!1&&P.version>0&&H.__version!==P.version){let J=P.image;if(J===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(J.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{Y(H,P,w);return}}e.bindTexture(i.TEXTURE_2D,H.__webglTexture,i.TEXTURE0+w)}function B(P,w){let H=n.get(P);if(P.version>0&&H.__version!==P.version){Y(H,P,w);return}e.bindTexture(i.TEXTURE_2D_ARRAY,H.__webglTexture,i.TEXTURE0+w)}function $(P,w){let H=n.get(P);if(P.version>0&&H.__version!==P.version){Y(H,P,w);return}e.bindTexture(i.TEXTURE_3D,H.__webglTexture,i.TEXTURE0+w)}function V(P,w){let H=n.get(P);if(P.version>0&&H.__version!==P.version){nt(H,P,w);return}e.bindTexture(i.TEXTURE_CUBE_MAP,H.__webglTexture,i.TEXTURE0+w)}let j={[kr]:i.REPEAT,[Ss]:i.CLAMP_TO_EDGE,[zc]:i.MIRRORED_REPEAT},rt={[yn]:i.NEAREST,[ap]:i.NEAREST_MIPMAP_NEAREST,[xo]:i.NEAREST_MIPMAP_LINEAR,[Zn]:i.LINEAR,[Ka]:i.LINEAR_MIPMAP_NEAREST,[Ti]:i.LINEAR_MIPMAP_LINEAR},yt={[up]:i.NEVER,[xp]:i.ALWAYS,[fp]:i.LESS,[Nf]:i.LEQUAL,[dp]:i.EQUAL,[gp]:i.GEQUAL,[pp]:i.GREATER,[mp]:i.NOTEQUAL};function Yt(P,w){if(w.type===Jn&&t.has("OES_texture_float_linear")===!1&&(w.magFilter===Zn||w.magFilter===Ka||w.magFilter===xo||w.magFilter===Ti||w.minFilter===Zn||w.minFilter===Ka||w.minFilter===xo||w.minFilter===Ti)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(P,i.TEXTURE_WRAP_S,j[w.wrapS]),i.texParameteri(P,i.TEXTURE_WRAP_T,j[w.wrapT]),(P===i.TEXTURE_3D||P===i.TEXTURE_2D_ARRAY)&&i.texParameteri(P,i.TEXTURE_WRAP_R,j[w.wrapR]),i.texParameteri(P,i.TEXTURE_MAG_FILTER,rt[w.magFilter]),i.texParameteri(P,i.TEXTURE_MIN_FILTER,rt[w.minFilter]),w.compareFunction&&(i.texParameteri(P,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(P,i.TEXTURE_COMPARE_FUNC,yt[w.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(w.magFilter===yn||w.minFilter!==xo&&w.minFilter!==Ti||w.type===Jn&&t.has("OES_texture_float_linear")===!1)return;if(w.anisotropy>1||n.get(w).__currentAnisotropy){let H=t.get("EXT_texture_filter_anisotropic");i.texParameterf(P,H.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(w.anisotropy,s.getMaxAnisotropy())),n.get(w).__currentAnisotropy=w.anisotropy}}}function xe(P,w){let H=!1;P.__webglInit===void 0&&(P.__webglInit=!0,w.addEventListener("dispose",E));let J=w.source,tt=f.get(J);tt===void 0&&(tt={},f.set(J,tt));let Z=z(w);if(Z!==P.__cacheKey){tt[Z]===void 0&&(tt[Z]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,H=!0),tt[Z].usedTimes++;let At=tt[P.__cacheKey];At!==void 0&&(tt[P.__cacheKey].usedTimes--,At.usedTimes===0&&b(w)),P.__cacheKey=Z,P.__webglTexture=tt[Z].texture}return H}function Y(P,w,H){let J=i.TEXTURE_2D;(w.isDataArrayTexture||w.isCompressedArrayTexture)&&(J=i.TEXTURE_2D_ARRAY),w.isData3DTexture&&(J=i.TEXTURE_3D);let tt=xe(P,w),Z=w.source;e.bindTexture(J,P.__webglTexture,i.TEXTURE0+H);let At=n.get(Z);if(Z.version!==At.__version||tt===!0){e.activeTexture(i.TEXTURE0+H);let ht=oe.getPrimaries(oe.workingColorSpace),gt=w.colorSpace===Ji?null:oe.getPrimaries(w.colorSpace),re=w.colorSpace===Ji||ht===gt?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,w.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,w.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,re);let et=x(w.image,!1,s.maxTextureSize);et=Ce(w,et);let xt=r.convert(w.format,w.colorSpace),Rt=r.convert(w.type),Nt=v(w.internalFormat,xt,Rt,w.colorSpace,w.isVideoTexture);Yt(J,w);let _t,ne=w.mipmaps,Wt=w.isVideoTexture!==!0,we=At.__version===void 0||tt===!0,D=Z.dataReady,lt=T(w,et);if(w.isDepthTexture)Nt=y(w.format===sr,w.type),we&&(Wt?e.texStorage2D(i.TEXTURE_2D,1,Nt,et.width,et.height):e.texImage2D(i.TEXTURE_2D,0,Nt,et.width,et.height,0,xt,Rt,null));else if(w.isDataTexture)if(ne.length>0){Wt&&we&&e.texStorage2D(i.TEXTURE_2D,lt,Nt,ne[0].width,ne[0].height);for(let q=0,K=ne.length;q<K;q++)_t=ne[q],Wt?D&&e.texSubImage2D(i.TEXTURE_2D,q,0,0,_t.width,_t.height,xt,Rt,_t.data):e.texImage2D(i.TEXTURE_2D,q,Nt,_t.width,_t.height,0,xt,Rt,_t.data);w.generateMipmaps=!1}else Wt?(we&&e.texStorage2D(i.TEXTURE_2D,lt,Nt,et.width,et.height),D&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,et.width,et.height,xt,Rt,et.data)):e.texImage2D(i.TEXTURE_2D,0,Nt,et.width,et.height,0,xt,Rt,et.data);else if(w.isCompressedTexture)if(w.isCompressedArrayTexture){Wt&&we&&e.texStorage3D(i.TEXTURE_2D_ARRAY,lt,Nt,ne[0].width,ne[0].height,et.depth);for(let q=0,K=ne.length;q<K;q++)if(_t=ne[q],w.format!==vn)if(xt!==null)if(Wt){if(D)if(w.layerUpdates.size>0){let dt=pf(_t.width,_t.height,w.format,w.type);for(let ut of w.layerUpdates){let Vt=_t.data.subarray(ut*dt/_t.data.BYTES_PER_ELEMENT,(ut+1)*dt/_t.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,q,0,0,ut,_t.width,_t.height,1,xt,Vt)}w.clearLayerUpdates()}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,q,0,0,0,_t.width,_t.height,et.depth,xt,_t.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,q,Nt,_t.width,_t.height,et.depth,0,_t.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Wt?D&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,q,0,0,0,_t.width,_t.height,et.depth,xt,Rt,_t.data):e.texImage3D(i.TEXTURE_2D_ARRAY,q,Nt,_t.width,_t.height,et.depth,0,xt,Rt,_t.data)}else{Wt&&we&&e.texStorage2D(i.TEXTURE_2D,lt,Nt,ne[0].width,ne[0].height);for(let q=0,K=ne.length;q<K;q++)_t=ne[q],w.format!==vn?xt!==null?Wt?D&&e.compressedTexSubImage2D(i.TEXTURE_2D,q,0,0,_t.width,_t.height,xt,_t.data):e.compressedTexImage2D(i.TEXTURE_2D,q,Nt,_t.width,_t.height,0,_t.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Wt?D&&e.texSubImage2D(i.TEXTURE_2D,q,0,0,_t.width,_t.height,xt,Rt,_t.data):e.texImage2D(i.TEXTURE_2D,q,Nt,_t.width,_t.height,0,xt,Rt,_t.data)}else if(w.isDataArrayTexture)if(Wt){if(we&&e.texStorage3D(i.TEXTURE_2D_ARRAY,lt,Nt,et.width,et.height,et.depth),D)if(w.layerUpdates.size>0){let q=pf(et.width,et.height,w.format,w.type);for(let K of w.layerUpdates){let dt=et.data.subarray(K*q/et.data.BYTES_PER_ELEMENT,(K+1)*q/et.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,K,et.width,et.height,1,xt,Rt,dt)}w.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,et.width,et.height,et.depth,xt,Rt,et.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,Nt,et.width,et.height,et.depth,0,xt,Rt,et.data);else if(w.isData3DTexture)Wt?(we&&e.texStorage3D(i.TEXTURE_3D,lt,Nt,et.width,et.height,et.depth),D&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,et.width,et.height,et.depth,xt,Rt,et.data)):e.texImage3D(i.TEXTURE_3D,0,Nt,et.width,et.height,et.depth,0,xt,Rt,et.data);else if(w.isFramebufferTexture){if(we)if(Wt)e.texStorage2D(i.TEXTURE_2D,lt,Nt,et.width,et.height);else{let q=et.width,K=et.height;for(let dt=0;dt<lt;dt++)e.texImage2D(i.TEXTURE_2D,dt,Nt,q,K,0,xt,Rt,null),q>>=1,K>>=1}}else if(ne.length>0){if(Wt&&we){let q=Tt(ne[0]);e.texStorage2D(i.TEXTURE_2D,lt,Nt,q.width,q.height)}for(let q=0,K=ne.length;q<K;q++)_t=ne[q],Wt?D&&e.texSubImage2D(i.TEXTURE_2D,q,0,0,xt,Rt,_t):e.texImage2D(i.TEXTURE_2D,q,Nt,xt,Rt,_t);w.generateMipmaps=!1}else if(Wt){if(we){let q=Tt(et);e.texStorage2D(i.TEXTURE_2D,lt,Nt,q.width,q.height)}D&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,xt,Rt,et)}else e.texImage2D(i.TEXTURE_2D,0,Nt,xt,Rt,et);g(w)&&p(J),At.__version=Z.version,w.onUpdate&&w.onUpdate(w)}P.__version=w.version}function nt(P,w,H){if(w.image.length!==6)return;let J=xe(P,w),tt=w.source;e.bindTexture(i.TEXTURE_CUBE_MAP,P.__webglTexture,i.TEXTURE0+H);let Z=n.get(tt);if(tt.version!==Z.__version||J===!0){e.activeTexture(i.TEXTURE0+H);let At=oe.getPrimaries(oe.workingColorSpace),ht=w.colorSpace===Ji?null:oe.getPrimaries(w.colorSpace),gt=w.colorSpace===Ji||At===ht?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,w.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,w.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,w.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,gt);let re=w.isCompressedTexture||w.image[0].isCompressedTexture,et=w.image[0]&&w.image[0].isDataTexture,xt=[];for(let K=0;K<6;K++)!re&&!et?xt[K]=x(w.image[K],!0,s.maxCubemapSize):xt[K]=et?w.image[K].image:w.image[K],xt[K]=Ce(w,xt[K]);let Rt=xt[0],Nt=r.convert(w.format,w.colorSpace),_t=r.convert(w.type),ne=v(w.internalFormat,Nt,_t,w.colorSpace),Wt=w.isVideoTexture!==!0,we=Z.__version===void 0||J===!0,D=tt.dataReady,lt=T(w,Rt);Yt(i.TEXTURE_CUBE_MAP,w);let q;if(re){Wt&&we&&e.texStorage2D(i.TEXTURE_CUBE_MAP,lt,ne,Rt.width,Rt.height);for(let K=0;K<6;K++){q=xt[K].mipmaps;for(let dt=0;dt<q.length;dt++){let ut=q[dt];w.format!==vn?Nt!==null?Wt?D&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+K,dt,0,0,ut.width,ut.height,Nt,ut.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+K,dt,ne,ut.width,ut.height,0,ut.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Wt?D&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+K,dt,0,0,ut.width,ut.height,Nt,_t,ut.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+K,dt,ne,ut.width,ut.height,0,Nt,_t,ut.data)}}}else{if(q=w.mipmaps,Wt&&we){q.length>0&&lt++;let K=Tt(xt[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,lt,ne,K.width,K.height)}for(let K=0;K<6;K++)if(et){Wt?D&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+K,0,0,0,xt[K].width,xt[K].height,Nt,_t,xt[K].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+K,0,ne,xt[K].width,xt[K].height,0,Nt,_t,xt[K].data);for(let dt=0;dt<q.length;dt++){let Vt=q[dt].image[K].image;Wt?D&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+K,dt+1,0,0,Vt.width,Vt.height,Nt,_t,Vt.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+K,dt+1,ne,Vt.width,Vt.height,0,Nt,_t,Vt.data)}}else{Wt?D&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+K,0,0,0,Nt,_t,xt[K]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+K,0,ne,Nt,_t,xt[K]);for(let dt=0;dt<q.length;dt++){let ut=q[dt];Wt?D&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+K,dt+1,0,0,Nt,_t,ut.image[K]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+K,dt+1,ne,Nt,_t,ut.image[K])}}}g(w)&&p(i.TEXTURE_CUBE_MAP),Z.__version=tt.version,w.onUpdate&&w.onUpdate(w)}P.__version=w.version}function Mt(P,w,H,J,tt,Z){let At=r.convert(H.format,H.colorSpace),ht=r.convert(H.type),gt=v(H.internalFormat,At,ht,H.colorSpace),re=n.get(w),et=n.get(H);if(et.__renderTarget=w,!re.__hasExternalTextures){let xt=Math.max(1,w.width>>Z),Rt=Math.max(1,w.height>>Z);tt===i.TEXTURE_3D||tt===i.TEXTURE_2D_ARRAY?e.texImage3D(tt,Z,gt,xt,Rt,w.depth,0,At,ht,null):e.texImage2D(tt,Z,gt,xt,Rt,0,At,ht,null)}e.bindFramebuffer(i.FRAMEBUFFER,P),ee(w)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,J,tt,et.__webglTexture,0,te(w)):(tt===i.TEXTURE_2D||tt>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&tt<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,J,tt,et.__webglTexture,Z),e.bindFramebuffer(i.FRAMEBUFFER,null)}function ot(P,w,H){if(i.bindRenderbuffer(i.RENDERBUFFER,P),w.depthBuffer){let J=w.depthTexture,tt=J&&J.isDepthTexture?J.type:null,Z=y(w.stencilBuffer,tt),At=w.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ht=te(w);ee(w)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,ht,Z,w.width,w.height):H?i.renderbufferStorageMultisample(i.RENDERBUFFER,ht,Z,w.width,w.height):i.renderbufferStorage(i.RENDERBUFFER,Z,w.width,w.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,At,i.RENDERBUFFER,P)}else{let J=w.textures;for(let tt=0;tt<J.length;tt++){let Z=J[tt],At=r.convert(Z.format,Z.colorSpace),ht=r.convert(Z.type),gt=v(Z.internalFormat,At,ht,Z.colorSpace),re=te(w);H&&ee(w)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,re,gt,w.width,w.height):ee(w)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,re,gt,w.width,w.height):i.renderbufferStorage(i.RENDERBUFFER,gt,w.width,w.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function It(P,w){if(w&&w.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(i.FRAMEBUFFER,P),!(w.depthTexture&&w.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");let J=n.get(w.depthTexture);J.__renderTarget=w,(!J.__webglTexture||w.depthTexture.image.width!==w.width||w.depthTexture.image.height!==w.height)&&(w.depthTexture.image.width=w.width,w.depthTexture.image.height=w.height,w.depthTexture.needsUpdate=!0),X(w.depthTexture,0);let tt=J.__webglTexture,Z=te(w);if(w.depthTexture.format===Ks)ee(w)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,tt,0,Z):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,tt,0);else if(w.depthTexture.format===sr)ee(w)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,tt,0,Z):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,tt,0);else throw new Error("Unknown depthTexture format")}function Bt(P){let w=n.get(P),H=P.isWebGLCubeRenderTarget===!0;if(w.__boundDepthTexture!==P.depthTexture){let J=P.depthTexture;if(w.__depthDisposeCallback&&w.__depthDisposeCallback(),J){let tt=()=>{delete w.__boundDepthTexture,delete w.__depthDisposeCallback,J.removeEventListener("dispose",tt)};J.addEventListener("dispose",tt),w.__depthDisposeCallback=tt}w.__boundDepthTexture=J}if(P.depthTexture&&!w.__autoAllocateDepthBuffer){if(H)throw new Error("target.depthTexture not supported in Cube render targets");It(w.__webglFramebuffer,P)}else if(H){w.__webglDepthbuffer=[];for(let J=0;J<6;J++)if(e.bindFramebuffer(i.FRAMEBUFFER,w.__webglFramebuffer[J]),w.__webglDepthbuffer[J]===void 0)w.__webglDepthbuffer[J]=i.createRenderbuffer(),ot(w.__webglDepthbuffer[J],P,!1);else{let tt=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Z=w.__webglDepthbuffer[J];i.bindRenderbuffer(i.RENDERBUFFER,Z),i.framebufferRenderbuffer(i.FRAMEBUFFER,tt,i.RENDERBUFFER,Z)}}else if(e.bindFramebuffer(i.FRAMEBUFFER,w.__webglFramebuffer),w.__webglDepthbuffer===void 0)w.__webglDepthbuffer=i.createRenderbuffer(),ot(w.__webglDepthbuffer,P,!1);else{let J=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,tt=w.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,tt),i.framebufferRenderbuffer(i.FRAMEBUFFER,J,i.RENDERBUFFER,tt)}e.bindFramebuffer(i.FRAMEBUFFER,null)}function Zt(P,w,H){let J=n.get(P);w!==void 0&&Mt(J.__webglFramebuffer,P,P.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),H!==void 0&&Bt(P)}function De(P){let w=P.texture,H=n.get(P),J=n.get(w);P.addEventListener("dispose",C);let tt=P.textures,Z=P.isWebGLCubeRenderTarget===!0,At=tt.length>1;if(At||(J.__webglTexture===void 0&&(J.__webglTexture=i.createTexture()),J.__version=w.version,o.memory.textures++),Z){H.__webglFramebuffer=[];for(let ht=0;ht<6;ht++)if(w.mipmaps&&w.mipmaps.length>0){H.__webglFramebuffer[ht]=[];for(let gt=0;gt<w.mipmaps.length;gt++)H.__webglFramebuffer[ht][gt]=i.createFramebuffer()}else H.__webglFramebuffer[ht]=i.createFramebuffer()}else{if(w.mipmaps&&w.mipmaps.length>0){H.__webglFramebuffer=[];for(let ht=0;ht<w.mipmaps.length;ht++)H.__webglFramebuffer[ht]=i.createFramebuffer()}else H.__webglFramebuffer=i.createFramebuffer();if(At)for(let ht=0,gt=tt.length;ht<gt;ht++){let re=n.get(tt[ht]);re.__webglTexture===void 0&&(re.__webglTexture=i.createTexture(),o.memory.textures++)}if(P.samples>0&&ee(P)===!1){H.__webglMultisampledFramebuffer=i.createFramebuffer(),H.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,H.__webglMultisampledFramebuffer);for(let ht=0;ht<tt.length;ht++){let gt=tt[ht];H.__webglColorRenderbuffer[ht]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,H.__webglColorRenderbuffer[ht]);let re=r.convert(gt.format,gt.colorSpace),et=r.convert(gt.type),xt=v(gt.internalFormat,re,et,gt.colorSpace,P.isXRRenderTarget===!0),Rt=te(P);i.renderbufferStorageMultisample(i.RENDERBUFFER,Rt,xt,P.width,P.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ht,i.RENDERBUFFER,H.__webglColorRenderbuffer[ht])}i.bindRenderbuffer(i.RENDERBUFFER,null),P.depthBuffer&&(H.__webglDepthRenderbuffer=i.createRenderbuffer(),ot(H.__webglDepthRenderbuffer,P,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(Z){e.bindTexture(i.TEXTURE_CUBE_MAP,J.__webglTexture),Yt(i.TEXTURE_CUBE_MAP,w);for(let ht=0;ht<6;ht++)if(w.mipmaps&&w.mipmaps.length>0)for(let gt=0;gt<w.mipmaps.length;gt++)Mt(H.__webglFramebuffer[ht][gt],P,w,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ht,gt);else Mt(H.__webglFramebuffer[ht],P,w,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+ht,0);g(w)&&p(i.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(At){for(let ht=0,gt=tt.length;ht<gt;ht++){let re=tt[ht],et=n.get(re);e.bindTexture(i.TEXTURE_2D,et.__webglTexture),Yt(i.TEXTURE_2D,re),Mt(H.__webglFramebuffer,P,re,i.COLOR_ATTACHMENT0+ht,i.TEXTURE_2D,0),g(re)&&p(i.TEXTURE_2D)}e.unbindTexture()}else{let ht=i.TEXTURE_2D;if((P.isWebGL3DRenderTarget||P.isWebGLArrayRenderTarget)&&(ht=P.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(ht,J.__webglTexture),Yt(ht,w),w.mipmaps&&w.mipmaps.length>0)for(let gt=0;gt<w.mipmaps.length;gt++)Mt(H.__webglFramebuffer[gt],P,w,i.COLOR_ATTACHMENT0,ht,gt);else Mt(H.__webglFramebuffer,P,w,i.COLOR_ATTACHMENT0,ht,0);g(w)&&p(ht),e.unbindTexture()}P.depthBuffer&&Bt(P)}function se(P){let w=P.textures;for(let H=0,J=w.length;H<J;H++){let tt=w[H];if(g(tt)){let Z=_(P),At=n.get(tt).__webglTexture;e.bindTexture(Z,At),p(Z),e.unbindTexture()}}}let ze=[],k=[];function Xn(P){if(P.samples>0){if(ee(P)===!1){let w=P.textures,H=P.width,J=P.height,tt=i.COLOR_BUFFER_BIT,Z=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,At=n.get(P),ht=w.length>1;if(ht)for(let gt=0;gt<w.length;gt++)e.bindFramebuffer(i.FRAMEBUFFER,At.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+gt,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,At.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+gt,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,At.__webglMultisampledFramebuffer),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,At.__webglFramebuffer);for(let gt=0;gt<w.length;gt++){if(P.resolveDepthBuffer&&(P.depthBuffer&&(tt|=i.DEPTH_BUFFER_BIT),P.stencilBuffer&&P.resolveStencilBuffer&&(tt|=i.STENCIL_BUFFER_BIT)),ht){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,At.__webglColorRenderbuffer[gt]);let re=n.get(w[gt]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,re,0)}i.blitFramebuffer(0,0,H,J,0,0,H,J,tt,i.NEAREST),c===!0&&(ze.length=0,k.length=0,ze.push(i.COLOR_ATTACHMENT0+gt),P.depthBuffer&&P.resolveDepthBuffer===!1&&(ze.push(Z),k.push(Z),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,k)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,ze))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),ht)for(let gt=0;gt<w.length;gt++){e.bindFramebuffer(i.FRAMEBUFFER,At.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+gt,i.RENDERBUFFER,At.__webglColorRenderbuffer[gt]);let re=n.get(w[gt]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,At.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+gt,i.TEXTURE_2D,re,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,At.__webglMultisampledFramebuffer)}else if(P.depthBuffer&&P.resolveDepthBuffer===!1&&c){let w=P.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[w])}}}function te(P){return Math.min(s.maxSamples,P.samples)}function ee(P){let w=n.get(P);return P.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&w.__useRenderToTexture!==!1}function Ct(P){let w=o.render.frame;h.get(P)!==w&&(h.set(P,w),P.update())}function Ce(P,w){let H=P.colorSpace,J=P.format,tt=P.type;return P.isCompressedTexture===!0||P.isVideoTexture===!0||H!==cr&&H!==Ji&&(oe.getTransfer(H)===ye?(J!==vn||tt!==Pi)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",H)),w}function Tt(P){return typeof HTMLImageElement<"u"&&P instanceof HTMLImageElement?(l.width=P.naturalWidth||P.width,l.height=P.naturalHeight||P.height):typeof VideoFrame<"u"&&P instanceof VideoFrame?(l.width=P.displayWidth,l.height=P.displayHeight):(l.width=P.width,l.height=P.height),l}this.allocateTextureUnit=U,this.resetTextureUnits=N,this.setTexture2D=X,this.setTexture2DArray=B,this.setTexture3D=$,this.setTextureCube=V,this.rebindTextures=Zt,this.setupRenderTarget=De,this.updateRenderTargetMipmap=se,this.updateMultisampleRenderTarget=Xn,this.setupDepthRenderbuffer=Bt,this.setupFrameBufferTexture=Mt,this.useMultisampledRTT=ee}function lx(i,t){function e(n,s=Ji){let r,o=oe.getTransfer(s);if(n===Pi)return i.UNSIGNED_BYTE;if(n===Kl)return i.UNSIGNED_SHORT_4_4_4_4;if(n===jl)return i.UNSIGNED_SHORT_5_5_5_1;if(n===Tf)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Af)return i.BYTE;if(n===Ef)return i.SHORT;if(n===zr)return i.UNSIGNED_SHORT;if(n===Jl)return i.INT;if(n===ws)return i.UNSIGNED_INT;if(n===Jn)return i.FLOAT;if(n===Xr)return i.HALF_FLOAT;if(n===Cf)return i.ALPHA;if(n===Rf)return i.RGB;if(n===vn)return i.RGBA;if(n===Pf)return i.LUMINANCE;if(n===If)return i.LUMINANCE_ALPHA;if(n===Ks)return i.DEPTH_COMPONENT;if(n===sr)return i.DEPTH_STENCIL;if(n===Ql)return i.RED;if(n===th)return i.RED_INTEGER;if(n===Lf)return i.RG;if(n===eh)return i.RG_INTEGER;if(n===nh)return i.RGBA_INTEGER;if(n===Wo||n===Xo||n===qo||n===Yo)if(o===ye)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Wo)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Xo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===qo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===Yo)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Wo)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Xo)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===qo)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===Yo)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Bc||n===Vc||n===Hc||n===Gc)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Bc)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Vc)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Hc)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Gc)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Wc||n===Xc||n===qc)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Wc||n===Xc)return o===ye?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===qc)return o===ye?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===Yc||n===$c||n===Zc||n===Jc||n===Kc||n===jc||n===Qc||n===tl||n===el||n===nl||n===il||n===sl||n===rl||n===ol)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Yc)return o===ye?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===$c)return o===ye?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Zc)return o===ye?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Jc)return o===ye?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Kc)return o===ye?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===jc)return o===ye?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Qc)return o===ye?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===tl)return o===ye?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===el)return o===ye?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===nl)return o===ye?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===il)return o===ye?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===sl)return o===ye?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===rl)return o===ye?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===ol)return o===ye?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===$o||n===al||n===cl)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===$o)return o===ye?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===al)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===cl)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Df||n===ll||n===hl||n===ul)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===$o)return r.COMPRESSED_RED_RGTC1_EXT;if(n===ll)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===hl)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===ul)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===ir?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}var Tl=class extends _n{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}},Me=class extends an{constructor(){super(),this.isGroup=!0,this.type="Group"}},hx={type:"move"},Fr=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Me,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Me,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new L,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new L),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Me,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new L,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new L),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,o=null,a=this._targetRay,c=this._grip,l=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(l&&t.hand){o=!0;for(let x of t.hand.values()){let g=e.getJointPose(x,n),p=this._getHandJoint(l,x);g!==null&&(p.matrix.fromArray(g.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=g.radius),p.visible=g!==null}let h=l.joints["index-finger-tip"],u=l.joints["thumb-tip"],f=h.position.distanceTo(u.position),d=.02,m=.005;l.inputState.pinching&&f>d+m?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!l.inputState.pinching&&f<=d-m&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else c!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.rotation,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1));a!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(hx)))}return a!==null&&(a.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new Me;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},ux=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,fx=`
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

}`,Cl=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,n){if(this.texture===null){let s=new Bn,r=t.properties.get(s);r.__webglTexture=e.texture,(e.depthNear!=n.depthNear||e.depthFar!=n.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=s}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new Kn({vertexShader:ux,fragmentShader:fx,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new ue(new es(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Rl=class extends ts{constructor(t,e){super();let n=this,s=null,r=1,o=null,a="local-floor",c=1,l=null,h=null,u=null,f=null,d=null,m=null,x=new Cl,g=e.getContextAttributes(),p=null,_=null,v=[],y=[],T=new Ot,E=null,C=new _n;C.viewport=new Ee;let I=new _n;I.viewport=new Ee;let b=[C,I],M=new Tl,R=null,N=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Y){let nt=v[Y];return nt===void 0&&(nt=new Fr,v[Y]=nt),nt.getTargetRaySpace()},this.getControllerGrip=function(Y){let nt=v[Y];return nt===void 0&&(nt=new Fr,v[Y]=nt),nt.getGripSpace()},this.getHand=function(Y){let nt=v[Y];return nt===void 0&&(nt=new Fr,v[Y]=nt),nt.getHandSpace()};function U(Y){let nt=y.indexOf(Y.inputSource);if(nt===-1)return;let Mt=v[nt];Mt!==void 0&&(Mt.update(Y.inputSource,Y.frame,l||o),Mt.dispatchEvent({type:Y.type,data:Y.inputSource}))}function z(){s.removeEventListener("select",U),s.removeEventListener("selectstart",U),s.removeEventListener("selectend",U),s.removeEventListener("squeeze",U),s.removeEventListener("squeezestart",U),s.removeEventListener("squeezeend",U),s.removeEventListener("end",z),s.removeEventListener("inputsourceschange",X);for(let Y=0;Y<v.length;Y++){let nt=y[Y];nt!==null&&(y[Y]=null,v[Y].disconnect(nt))}R=null,N=null,x.reset(),t.setRenderTarget(p),d=null,f=null,u=null,s=null,_=null,xe.stop(),n.isPresenting=!1,t.setPixelRatio(E),t.setSize(T.width,T.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Y){r=Y,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Y){a=Y,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||o},this.setReferenceSpace=function(Y){l=Y},this.getBaseLayer=function(){return f!==null?f:d},this.getBinding=function(){return u},this.getFrame=function(){return m},this.getSession=function(){return s},this.setSession=async function(Y){if(s=Y,s!==null){if(p=t.getRenderTarget(),s.addEventListener("select",U),s.addEventListener("selectstart",U),s.addEventListener("selectend",U),s.addEventListener("squeeze",U),s.addEventListener("squeezestart",U),s.addEventListener("squeezeend",U),s.addEventListener("end",z),s.addEventListener("inputsourceschange",X),g.xrCompatible!==!0&&await e.makeXRCompatible(),E=t.getPixelRatio(),t.getSize(T),s.renderState.layers===void 0){let nt={antialias:g.antialias,alpha:!0,depth:g.depth,stencil:g.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(s,e,nt),s.updateRenderState({baseLayer:d}),t.setPixelRatio(1),t.setSize(d.framebufferWidth,d.framebufferHeight,!1),_=new Ii(d.framebufferWidth,d.framebufferHeight,{format:vn,type:Pi,colorSpace:t.outputColorSpace,stencilBuffer:g.stencil})}else{let nt=null,Mt=null,ot=null;g.depth&&(ot=g.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,nt=g.stencil?sr:Ks,Mt=g.stencil?ir:ws);let It={colorFormat:e.RGBA8,depthFormat:ot,scaleFactor:r};u=new XRWebGLBinding(s,e),f=u.createProjectionLayer(It),s.updateRenderState({layers:[f]}),t.setPixelRatio(1),t.setSize(f.textureWidth,f.textureHeight,!1),_=new Ii(f.textureWidth,f.textureHeight,{format:vn,type:Pi,depthTexture:new la(f.textureWidth,f.textureHeight,Mt,void 0,void 0,void 0,void 0,void 0,void 0,nt),stencilBuffer:g.stencil,colorSpace:t.outputColorSpace,samples:g.antialias?4:0,resolveDepthBuffer:f.ignoreDepthValues===!1})}_.isXRRenderTarget=!0,this.setFoveation(c),l=null,o=await s.requestReferenceSpace(a),xe.setContext(s),xe.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return x.getDepthTexture()};function X(Y){for(let nt=0;nt<Y.removed.length;nt++){let Mt=Y.removed[nt],ot=y.indexOf(Mt);ot>=0&&(y[ot]=null,v[ot].disconnect(Mt))}for(let nt=0;nt<Y.added.length;nt++){let Mt=Y.added[nt],ot=y.indexOf(Mt);if(ot===-1){for(let Bt=0;Bt<v.length;Bt++)if(Bt>=y.length){y.push(Mt),ot=Bt;break}else if(y[Bt]===null){y[Bt]=Mt,ot=Bt;break}if(ot===-1)break}let It=v[ot];It&&It.connect(Mt)}}let B=new L,$=new L;function V(Y,nt,Mt){B.setFromMatrixPosition(nt.matrixWorld),$.setFromMatrixPosition(Mt.matrixWorld);let ot=B.distanceTo($),It=nt.projectionMatrix.elements,Bt=Mt.projectionMatrix.elements,Zt=It[14]/(It[10]-1),De=It[14]/(It[10]+1),se=(It[9]+1)/It[5],ze=(It[9]-1)/It[5],k=(It[8]-1)/It[0],Xn=(Bt[8]+1)/Bt[0],te=Zt*k,ee=Zt*Xn,Ct=ot/(-k+Xn),Ce=Ct*-k;if(nt.matrixWorld.decompose(Y.position,Y.quaternion,Y.scale),Y.translateX(Ce),Y.translateZ(Ct),Y.matrixWorld.compose(Y.position,Y.quaternion,Y.scale),Y.matrixWorldInverse.copy(Y.matrixWorld).invert(),It[10]===-1)Y.projectionMatrix.copy(nt.projectionMatrix),Y.projectionMatrixInverse.copy(nt.projectionMatrixInverse);else{let Tt=Zt+Ct,P=De+Ct,w=te-Ce,H=ee+(ot-Ce),J=se*De/P*Tt,tt=ze*De/P*Tt;Y.projectionMatrix.makePerspective(w,H,J,tt,Tt,P),Y.projectionMatrixInverse.copy(Y.projectionMatrix).invert()}}function j(Y,nt){nt===null?Y.matrixWorld.copy(Y.matrix):Y.matrixWorld.multiplyMatrices(nt.matrixWorld,Y.matrix),Y.matrixWorldInverse.copy(Y.matrixWorld).invert()}this.updateCamera=function(Y){if(s===null)return;let nt=Y.near,Mt=Y.far;x.texture!==null&&(x.depthNear>0&&(nt=x.depthNear),x.depthFar>0&&(Mt=x.depthFar)),M.near=I.near=C.near=nt,M.far=I.far=C.far=Mt,(R!==M.near||N!==M.far)&&(s.updateRenderState({depthNear:M.near,depthFar:M.far}),R=M.near,N=M.far),C.layers.mask=Y.layers.mask|2,I.layers.mask=Y.layers.mask|4,M.layers.mask=C.layers.mask|I.layers.mask;let ot=Y.parent,It=M.cameras;j(M,ot);for(let Bt=0;Bt<It.length;Bt++)j(It[Bt],ot);It.length===2?V(M,C,I):M.projectionMatrix.copy(C.projectionMatrix),rt(Y,M,ot)};function rt(Y,nt,Mt){Mt===null?Y.matrix.copy(nt.matrixWorld):(Y.matrix.copy(Mt.matrixWorld),Y.matrix.invert(),Y.matrix.multiply(nt.matrixWorld)),Y.matrix.decompose(Y.position,Y.quaternion,Y.scale),Y.updateMatrixWorld(!0),Y.projectionMatrix.copy(nt.projectionMatrix),Y.projectionMatrixInverse.copy(nt.projectionMatrixInverse),Y.isPerspectiveCamera&&(Y.fov=dl*2*Math.atan(1/Y.projectionMatrix.elements[5]),Y.zoom=1)}this.getCamera=function(){return M},this.getFoveation=function(){if(!(f===null&&d===null))return c},this.setFoveation=function(Y){c=Y,f!==null&&(f.fixedFoveation=Y),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=Y)},this.hasDepthSensing=function(){return x.texture!==null},this.getDepthSensingMesh=function(){return x.getMesh(M)};let yt=null;function Yt(Y,nt){if(h=nt.getViewerPose(l||o),m=nt,h!==null){let Mt=h.views;d!==null&&(t.setRenderTargetFramebuffer(_,d.framebuffer),t.setRenderTarget(_));let ot=!1;Mt.length!==M.cameras.length&&(M.cameras.length=0,ot=!0);for(let Bt=0;Bt<Mt.length;Bt++){let Zt=Mt[Bt],De=null;if(d!==null)De=d.getViewport(Zt);else{let ze=u.getViewSubImage(f,Zt);De=ze.viewport,Bt===0&&(t.setRenderTargetTextures(_,ze.colorTexture,f.ignoreDepthValues?void 0:ze.depthStencilTexture),t.setRenderTarget(_))}let se=b[Bt];se===void 0&&(se=new _n,se.layers.enable(Bt),se.viewport=new Ee,b[Bt]=se),se.matrix.fromArray(Zt.transform.matrix),se.matrix.decompose(se.position,se.quaternion,se.scale),se.projectionMatrix.fromArray(Zt.projectionMatrix),se.projectionMatrixInverse.copy(se.projectionMatrix).invert(),se.viewport.set(De.x,De.y,De.width,De.height),Bt===0&&(M.matrix.copy(se.matrix),M.matrix.decompose(M.position,M.quaternion,M.scale)),ot===!0&&M.cameras.push(se)}let It=s.enabledFeatures;if(It&&It.includes("depth-sensing")){let Bt=u.getDepthInformation(Mt[0]);Bt&&Bt.isValid&&Bt.texture&&x.init(t,Bt,s.renderState)}}for(let Mt=0;Mt<v.length;Mt++){let ot=y[Mt],It=v[Mt];ot!==null&&It!==void 0&&It.update(ot,nt,l||o)}yt&&yt(Y,nt),nt.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:nt}),m=null}let xe=new zf;xe.setAnimationLoop(Yt),this.setAnimationLoop=function(Y){yt=Y},this.dispose=function(){}}},_s=new Mn,dx=new ae;function px(i,t){function e(g,p){g.matrixAutoUpdate===!0&&g.updateMatrix(),p.value.copy(g.matrix)}function n(g,p){p.color.getRGB(g.fogColor.value,kf(i)),p.isFog?(g.fogNear.value=p.near,g.fogFar.value=p.far):p.isFogExp2&&(g.fogDensity.value=p.density)}function s(g,p,_,v,y){p.isMeshBasicMaterial||p.isMeshLambertMaterial?r(g,p):p.isMeshToonMaterial?(r(g,p),u(g,p)):p.isMeshPhongMaterial?(r(g,p),h(g,p)):p.isMeshStandardMaterial?(r(g,p),f(g,p),p.isMeshPhysicalMaterial&&d(g,p,y)):p.isMeshMatcapMaterial?(r(g,p),m(g,p)):p.isMeshDepthMaterial?r(g,p):p.isMeshDistanceMaterial?(r(g,p),x(g,p)):p.isMeshNormalMaterial?r(g,p):p.isLineBasicMaterial?(o(g,p),p.isLineDashedMaterial&&a(g,p)):p.isPointsMaterial?c(g,p,_,v):p.isSpriteMaterial?l(g,p):p.isShadowMaterial?(g.color.value.copy(p.color),g.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(g,p){g.opacity.value=p.opacity,p.color&&g.diffuse.value.copy(p.color),p.emissive&&g.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(g.map.value=p.map,e(p.map,g.mapTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,e(p.alphaMap,g.alphaMapTransform)),p.bumpMap&&(g.bumpMap.value=p.bumpMap,e(p.bumpMap,g.bumpMapTransform),g.bumpScale.value=p.bumpScale,p.side===on&&(g.bumpScale.value*=-1)),p.normalMap&&(g.normalMap.value=p.normalMap,e(p.normalMap,g.normalMapTransform),g.normalScale.value.copy(p.normalScale),p.side===on&&g.normalScale.value.negate()),p.displacementMap&&(g.displacementMap.value=p.displacementMap,e(p.displacementMap,g.displacementMapTransform),g.displacementScale.value=p.displacementScale,g.displacementBias.value=p.displacementBias),p.emissiveMap&&(g.emissiveMap.value=p.emissiveMap,e(p.emissiveMap,g.emissiveMapTransform)),p.specularMap&&(g.specularMap.value=p.specularMap,e(p.specularMap,g.specularMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest);let _=t.get(p),v=_.envMap,y=_.envMapRotation;v&&(g.envMap.value=v,_s.copy(y),_s.x*=-1,_s.y*=-1,_s.z*=-1,v.isCubeTexture&&v.isRenderTargetTexture===!1&&(_s.y*=-1,_s.z*=-1),g.envMapRotation.value.setFromMatrix4(dx.makeRotationFromEuler(_s)),g.flipEnvMap.value=v.isCubeTexture&&v.isRenderTargetTexture===!1?-1:1,g.reflectivity.value=p.reflectivity,g.ior.value=p.ior,g.refractionRatio.value=p.refractionRatio),p.lightMap&&(g.lightMap.value=p.lightMap,g.lightMapIntensity.value=p.lightMapIntensity,e(p.lightMap,g.lightMapTransform)),p.aoMap&&(g.aoMap.value=p.aoMap,g.aoMapIntensity.value=p.aoMapIntensity,e(p.aoMap,g.aoMapTransform))}function o(g,p){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,p.map&&(g.map.value=p.map,e(p.map,g.mapTransform))}function a(g,p){g.dashSize.value=p.dashSize,g.totalSize.value=p.dashSize+p.gapSize,g.scale.value=p.scale}function c(g,p,_,v){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,g.size.value=p.size*_,g.scale.value=v*.5,p.map&&(g.map.value=p.map,e(p.map,g.uvTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,e(p.alphaMap,g.alphaMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest)}function l(g,p){g.diffuse.value.copy(p.color),g.opacity.value=p.opacity,g.rotation.value=p.rotation,p.map&&(g.map.value=p.map,e(p.map,g.mapTransform)),p.alphaMap&&(g.alphaMap.value=p.alphaMap,e(p.alphaMap,g.alphaMapTransform)),p.alphaTest>0&&(g.alphaTest.value=p.alphaTest)}function h(g,p){g.specular.value.copy(p.specular),g.shininess.value=Math.max(p.shininess,1e-4)}function u(g,p){p.gradientMap&&(g.gradientMap.value=p.gradientMap)}function f(g,p){g.metalness.value=p.metalness,p.metalnessMap&&(g.metalnessMap.value=p.metalnessMap,e(p.metalnessMap,g.metalnessMapTransform)),g.roughness.value=p.roughness,p.roughnessMap&&(g.roughnessMap.value=p.roughnessMap,e(p.roughnessMap,g.roughnessMapTransform)),p.envMap&&(g.envMapIntensity.value=p.envMapIntensity)}function d(g,p,_){g.ior.value=p.ior,p.sheen>0&&(g.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),g.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(g.sheenColorMap.value=p.sheenColorMap,e(p.sheenColorMap,g.sheenColorMapTransform)),p.sheenRoughnessMap&&(g.sheenRoughnessMap.value=p.sheenRoughnessMap,e(p.sheenRoughnessMap,g.sheenRoughnessMapTransform))),p.clearcoat>0&&(g.clearcoat.value=p.clearcoat,g.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(g.clearcoatMap.value=p.clearcoatMap,e(p.clearcoatMap,g.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(g.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,e(p.clearcoatRoughnessMap,g.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(g.clearcoatNormalMap.value=p.clearcoatNormalMap,e(p.clearcoatNormalMap,g.clearcoatNormalMapTransform),g.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===on&&g.clearcoatNormalScale.value.negate())),p.dispersion>0&&(g.dispersion.value=p.dispersion),p.iridescence>0&&(g.iridescence.value=p.iridescence,g.iridescenceIOR.value=p.iridescenceIOR,g.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],g.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(g.iridescenceMap.value=p.iridescenceMap,e(p.iridescenceMap,g.iridescenceMapTransform)),p.iridescenceThicknessMap&&(g.iridescenceThicknessMap.value=p.iridescenceThicknessMap,e(p.iridescenceThicknessMap,g.iridescenceThicknessMapTransform))),p.transmission>0&&(g.transmission.value=p.transmission,g.transmissionSamplerMap.value=_.texture,g.transmissionSamplerSize.value.set(_.width,_.height),p.transmissionMap&&(g.transmissionMap.value=p.transmissionMap,e(p.transmissionMap,g.transmissionMapTransform)),g.thickness.value=p.thickness,p.thicknessMap&&(g.thicknessMap.value=p.thicknessMap,e(p.thicknessMap,g.thicknessMapTransform)),g.attenuationDistance.value=p.attenuationDistance,g.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(g.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(g.anisotropyMap.value=p.anisotropyMap,e(p.anisotropyMap,g.anisotropyMapTransform))),g.specularIntensity.value=p.specularIntensity,g.specularColor.value.copy(p.specularColor),p.specularColorMap&&(g.specularColorMap.value=p.specularColorMap,e(p.specularColorMap,g.specularColorMapTransform)),p.specularIntensityMap&&(g.specularIntensityMap.value=p.specularIntensityMap,e(p.specularIntensityMap,g.specularIntensityMapTransform))}function m(g,p){p.matcap&&(g.matcap.value=p.matcap)}function x(g,p){let _=t.get(p).light;g.referencePosition.value.setFromMatrixPosition(_.matrixWorld),g.nearDistance.value=_.shadow.camera.near,g.farDistance.value=_.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function mx(i,t,e,n){let s={},r={},o=[],a=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function c(_,v){let y=v.program;n.uniformBlockBinding(_,y)}function l(_,v){let y=s[_.id];y===void 0&&(m(_),y=h(_),s[_.id]=y,_.addEventListener("dispose",g));let T=v.program;n.updateUBOMapping(_,T);let E=t.render.frame;r[_.id]!==E&&(f(_),r[_.id]=E)}function h(_){let v=u();_.__bindingPointIndex=v;let y=i.createBuffer(),T=_.__size,E=_.usage;return i.bindBuffer(i.UNIFORM_BUFFER,y),i.bufferData(i.UNIFORM_BUFFER,T,E),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,v,y),y}function u(){for(let _=0;_<a;_++)if(o.indexOf(_)===-1)return o.push(_),_;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function f(_){let v=s[_.id],y=_.uniforms,T=_.__cache;i.bindBuffer(i.UNIFORM_BUFFER,v);for(let E=0,C=y.length;E<C;E++){let I=Array.isArray(y[E])?y[E]:[y[E]];for(let b=0,M=I.length;b<M;b++){let R=I[b];if(d(R,E,b,T)===!0){let N=R.__offset,U=Array.isArray(R.value)?R.value:[R.value],z=0;for(let X=0;X<U.length;X++){let B=U[X],$=x(B);typeof B=="number"||typeof B=="boolean"?(R.__data[0]=B,i.bufferSubData(i.UNIFORM_BUFFER,N+z,R.__data)):B.isMatrix3?(R.__data[0]=B.elements[0],R.__data[1]=B.elements[1],R.__data[2]=B.elements[2],R.__data[3]=0,R.__data[4]=B.elements[3],R.__data[5]=B.elements[4],R.__data[6]=B.elements[5],R.__data[7]=0,R.__data[8]=B.elements[6],R.__data[9]=B.elements[7],R.__data[10]=B.elements[8],R.__data[11]=0):(B.toArray(R.__data,z),z+=$.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,N,R.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function d(_,v,y,T){let E=_.value,C=v+"_"+y;if(T[C]===void 0)return typeof E=="number"||typeof E=="boolean"?T[C]=E:T[C]=E.clone(),!0;{let I=T[C];if(typeof E=="number"||typeof E=="boolean"){if(I!==E)return T[C]=E,!0}else if(I.equals(E)===!1)return I.copy(E),!0}return!1}function m(_){let v=_.uniforms,y=0,T=16;for(let C=0,I=v.length;C<I;C++){let b=Array.isArray(v[C])?v[C]:[v[C]];for(let M=0,R=b.length;M<R;M++){let N=b[M],U=Array.isArray(N.value)?N.value:[N.value];for(let z=0,X=U.length;z<X;z++){let B=U[z],$=x(B),V=y%T,j=V%$.boundary,rt=V+j;y+=j,rt!==0&&T-rt<$.storage&&(y+=T-rt),N.__data=new Float32Array($.storage/Float32Array.BYTES_PER_ELEMENT),N.__offset=y,y+=$.storage}}}let E=y%T;return E>0&&(y+=T-E),_.__size=y,_.__cache={},this}function x(_){let v={boundary:0,storage:0};return typeof _=="number"||typeof _=="boolean"?(v.boundary=4,v.storage=4):_.isVector2?(v.boundary=8,v.storage=8):_.isVector3||_.isColor?(v.boundary=16,v.storage=12):_.isVector4?(v.boundary=16,v.storage=16):_.isMatrix3?(v.boundary=48,v.storage=48):_.isMatrix4?(v.boundary=64,v.storage=64):_.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",_),v}function g(_){let v=_.target;v.removeEventListener("dispose",g);let y=o.indexOf(v.__bindingPointIndex);o.splice(y,1),i.deleteBuffer(s[v.id]),delete s[v.id],delete r[v.id]}function p(){for(let _ in s)i.deleteBuffer(s[_]);o=[],s={},r={}}return{bind:c,update:l,dispose:p}}var ha=class{constructor(t={}){let{canvas:e=vp(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:u=!1,reverseDepthBuffer:f=!1}=t;this.isWebGLRenderer=!0;let d;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");d=n.getContextAttributes().alpha}else d=o;let m=new Uint32Array(4),x=new Int32Array(4),g=null,p=null,_=[],v=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=$n,this.toneMapping=Qi,this.toneMappingExposure=1;let y=this,T=!1,E=0,C=0,I=null,b=-1,M=null,R=new Ee,N=new Ee,U=null,z=new vt(0),X=0,B=e.width,$=e.height,V=1,j=null,rt=null,yt=new Ee(0,0,B,$),Yt=new Ee(0,0,B,$),xe=!1,Y=new Hr,nt=!1,Mt=!1,ot=new ae,It=new ae,Bt=new L,Zt=new Ee,De={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},se=!1;function ze(){return I===null?V:1}let k=n;function Xn(A,F){return e.getContext(A,F)}try{let A={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:h,failIfMajorPerformanceCaveat:u};if("setAttribute"in e&&e.setAttribute("data-engine","three.js r170"),e.addEventListener("webglcontextlost",K,!1),e.addEventListener("webglcontextrestored",dt,!1),e.addEventListener("webglcontextcreationerror",ut,!1),k===null){let F="webgl2";if(k=Xn(F,A),k===null)throw Xn(F)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(A){throw console.error("THREE.WebGLRenderer: "+A.message),A}let te,ee,Ct,Ce,Tt,P,w,H,J,tt,Z,At,ht,gt,re,et,xt,Rt,Nt,_t,ne,Wt,we,D;function lt(){te=new Ig(k),te.init(),Wt=new lx(k,te),ee=new Ag(k,te,t,Wt),Ct=new ox(k,te),ee.reverseDepthBuffer&&f&&Ct.buffers.depth.setReversed(!0),Ce=new Ug(k),Tt=new Y1,P=new cx(k,te,Ct,Tt,ee,Wt,Ce),w=new Tg(y),H=new Pg(y),J=new Vp(k),we=new Sg(k,J),tt=new Lg(k,J,Ce,we),Z=new Fg(k,tt,J,Ce),Nt=new Ng(k,ee,P),et=new Eg(Tt),At=new q1(y,w,H,te,ee,we,et),ht=new px(y,Tt),gt=new Z1,re=new ex(te),Rt=new bg(y,w,H,Ct,Z,d,c),xt=new sx(y,Z,ee),D=new mx(k,Ce,ee,Ct),_t=new wg(k,te,Ce),ne=new Dg(k,te,Ce),Ce.programs=At.programs,y.capabilities=ee,y.extensions=te,y.properties=Tt,y.renderLists=gt,y.shadowMap=xt,y.state=Ct,y.info=Ce}lt();let q=new Rl(y,k);this.xr=q,this.getContext=function(){return k},this.getContextAttributes=function(){return k.getContextAttributes()},this.forceContextLoss=function(){let A=te.get("WEBGL_lose_context");A&&A.loseContext()},this.forceContextRestore=function(){let A=te.get("WEBGL_lose_context");A&&A.restoreContext()},this.getPixelRatio=function(){return V},this.setPixelRatio=function(A){A!==void 0&&(V=A,this.setSize(B,$,!1))},this.getSize=function(A){return A.set(B,$)},this.setSize=function(A,F,G=!0){if(q.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}B=A,$=F,e.width=Math.floor(A*V),e.height=Math.floor(F*V),G===!0&&(e.style.width=A+"px",e.style.height=F+"px"),this.setViewport(0,0,A,F)},this.getDrawingBufferSize=function(A){return A.set(B*V,$*V).floor()},this.setDrawingBufferSize=function(A,F,G){B=A,$=F,V=G,e.width=Math.floor(A*G),e.height=Math.floor(F*G),this.setViewport(0,0,A,F)},this.getCurrentViewport=function(A){return A.copy(R)},this.getViewport=function(A){return A.copy(yt)},this.setViewport=function(A,F,G,W){A.isVector4?yt.set(A.x,A.y,A.z,A.w):yt.set(A,F,G,W),Ct.viewport(R.copy(yt).multiplyScalar(V).round())},this.getScissor=function(A){return A.copy(Yt)},this.setScissor=function(A,F,G,W){A.isVector4?Yt.set(A.x,A.y,A.z,A.w):Yt.set(A,F,G,W),Ct.scissor(N.copy(Yt).multiplyScalar(V).round())},this.getScissorTest=function(){return xe},this.setScissorTest=function(A){Ct.setScissorTest(xe=A)},this.setOpaqueSort=function(A){j=A},this.setTransparentSort=function(A){rt=A},this.getClearColor=function(A){return A.copy(Rt.getClearColor())},this.setClearColor=function(){Rt.setClearColor.apply(Rt,arguments)},this.getClearAlpha=function(){return Rt.getClearAlpha()},this.setClearAlpha=function(){Rt.setClearAlpha.apply(Rt,arguments)},this.clear=function(A=!0,F=!0,G=!0){let W=0;if(A){let O=!1;if(I!==null){let it=I.texture.format;O=it===nh||it===eh||it===th}if(O){let it=I.texture.type,ft=it===Pi||it===ws||it===zr||it===ir||it===Kl||it===jl,bt=Rt.getClearColor(),St=Rt.getClearAlpha(),Ft=bt.r,Ht=bt.g,wt=bt.b;ft?(m[0]=Ft,m[1]=Ht,m[2]=wt,m[3]=St,k.clearBufferuiv(k.COLOR,0,m)):(x[0]=Ft,x[1]=Ht,x[2]=wt,x[3]=St,k.clearBufferiv(k.COLOR,0,x))}else W|=k.COLOR_BUFFER_BIT}F&&(W|=k.DEPTH_BUFFER_BIT),G&&(W|=k.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),k.clear(W)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",K,!1),e.removeEventListener("webglcontextrestored",dt,!1),e.removeEventListener("webglcontextcreationerror",ut,!1),gt.dispose(),re.dispose(),Tt.dispose(),w.dispose(),H.dispose(),Z.dispose(),we.dispose(),D.dispose(),At.dispose(),q.dispose(),q.removeEventListener("sessionstart",au),q.removeEventListener("sessionend",cu),fs.stop()};function K(A){A.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),T=!0}function dt(){console.log("THREE.WebGLRenderer: Context Restored."),T=!1;let A=Ce.autoReset,F=xt.enabled,G=xt.autoUpdate,W=xt.needsUpdate,O=xt.type;lt(),Ce.autoReset=A,xt.enabled=F,xt.autoUpdate=G,xt.needsUpdate=W,xt.type=O}function ut(A){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",A.statusMessage)}function Vt(A){let F=A.target;F.removeEventListener("dispose",Vt),Fe(F)}function Fe(A){fn(A),Tt.remove(A)}function fn(A){let F=Tt.get(A).programs;F!==void 0&&(F.forEach(function(G){At.releaseProgram(G)}),A.isShaderMaterial&&At.releaseShaderCache(A))}this.renderBufferDirect=function(A,F,G,W,O,it){F===null&&(F=De);let ft=O.isMesh&&O.matrixWorld.determinant()<0,bt=Pd(A,F,G,W,O);Ct.setMaterial(W,ft);let St=G.index,Ft=1;if(W.wireframe===!0){if(St=tt.getWireframeAttribute(G),St===void 0)return;Ft=2}let Ht=G.drawRange,wt=G.attributes.position,le=Ht.start*Ft,Ae=(Ht.start+Ht.count)*Ft;it!==null&&(le=Math.max(le,it.start*Ft),Ae=Math.min(Ae,(it.start+it.count)*Ft)),St!==null?(le=Math.max(le,0),Ae=Math.min(Ae,St.count)):wt!=null&&(le=Math.max(le,0),Ae=Math.min(Ae,wt.count));let Re=Ae-le;if(Re<0||Re===1/0)return;we.setup(O,W,bt,G,St);let Pn,pe=_t;if(St!==null&&(Pn=J.get(St),pe=ne,pe.setIndex(Pn)),O.isMesh)W.wireframe===!0?(Ct.setLineWidth(W.wireframeLinewidth*ze()),pe.setMode(k.LINES)):pe.setMode(k.TRIANGLES);else if(O.isLine){let Et=W.linewidth;Et===void 0&&(Et=1),Ct.setLineWidth(Et*ze()),O.isLineSegments?pe.setMode(k.LINES):O.isLineLoop?pe.setMode(k.LINE_LOOP):pe.setMode(k.LINE_STRIP)}else O.isPoints?pe.setMode(k.POINTS):O.isSprite&&pe.setMode(k.TRIANGLES);if(O.isBatchedMesh)if(O._multiDrawInstances!==null)pe.renderMultiDrawInstances(O._multiDrawStarts,O._multiDrawCounts,O._multiDrawCount,O._multiDrawInstances);else if(te.get("WEBGL_multi_draw"))pe.renderMultiDraw(O._multiDrawStarts,O._multiDrawCounts,O._multiDrawCount);else{let Et=O._multiDrawStarts,vi=O._multiDrawCounts,me=O._multiDrawCount,ti=St?J.get(St).bytesPerElement:1,Us=Tt.get(W).currentProgram.getUniforms();for(let Fn=0;Fn<me;Fn++)Us.setValue(k,"_gl_DrawID",Fn),pe.render(Et[Fn]/ti,vi[Fn])}else if(O.isInstancedMesh)pe.renderInstances(le,Re,O.count);else if(G.isInstancedBufferGeometry){let Et=G._maxInstanceCount!==void 0?G._maxInstanceCount:1/0,vi=Math.min(G.instanceCount,Et);pe.renderInstances(le,Re,vi)}else pe.render(le,Re)};function _e(A,F,G){A.transparent===!0&&A.side===zn&&A.forceSinglePass===!1?(A.side=on,A.needsUpdate=!0,go(A,F,G),A.side=ui,A.needsUpdate=!0,go(A,F,G),A.side=zn):go(A,F,G)}this.compile=function(A,F,G=null){G===null&&(G=A),p=re.get(G),p.init(F),v.push(p),G.traverseVisible(function(O){O.isLight&&O.layers.test(F.layers)&&(p.pushLight(O),O.castShadow&&p.pushShadow(O))}),A!==G&&A.traverseVisible(function(O){O.isLight&&O.layers.test(F.layers)&&(p.pushLight(O),O.castShadow&&p.pushShadow(O))}),p.setupLights();let W=new Set;return A.traverse(function(O){if(!(O.isMesh||O.isPoints||O.isLine||O.isSprite))return;let it=O.material;if(it)if(Array.isArray(it))for(let ft=0;ft<it.length;ft++){let bt=it[ft];_e(bt,G,O),W.add(bt)}else _e(it,G,O),W.add(it)}),v.pop(),p=null,W},this.compileAsync=function(A,F,G=null){let W=this.compile(A,F,G);return new Promise(O=>{function it(){if(W.forEach(function(ft){Tt.get(ft).currentProgram.isReady()&&W.delete(ft)}),W.size===0){O(A);return}setTimeout(it,10)}te.get("KHR_parallel_shader_compile")!==null?it():setTimeout(it,10)})};let Qn=null;function _i(A){Qn&&Qn(A)}function au(){fs.stop()}function cu(){fs.start()}let fs=new zf;fs.setAnimationLoop(_i),typeof self<"u"&&fs.setContext(self),this.setAnimationLoop=function(A){Qn=A,q.setAnimationLoop(A),A===null?fs.stop():fs.start()},q.addEventListener("sessionstart",au),q.addEventListener("sessionend",cu),this.render=function(A,F){if(F!==void 0&&F.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(T===!0)return;if(A.matrixWorldAutoUpdate===!0&&A.updateMatrixWorld(),F.parent===null&&F.matrixWorldAutoUpdate===!0&&F.updateMatrixWorld(),q.enabled===!0&&q.isPresenting===!0&&(q.cameraAutoUpdate===!0&&q.updateCamera(F),F=q.getCamera()),A.isScene===!0&&A.onBeforeRender(y,A,F,I),p=re.get(A,v.length),p.init(F),v.push(p),It.multiplyMatrices(F.projectionMatrix,F.matrixWorldInverse),Y.setFromProjectionMatrix(It),Mt=this.localClippingEnabled,nt=et.init(this.clippingPlanes,Mt),g=gt.get(A,_.length),g.init(),_.push(g),q.enabled===!0&&q.isPresenting===!0){let it=y.xr.getDepthSensingMesh();it!==null&&Ja(it,F,-1/0,y.sortObjects)}Ja(A,F,0,y.sortObjects),g.finish(),y.sortObjects===!0&&g.sort(j,rt),se=q.enabled===!1||q.isPresenting===!1||q.hasDepthSensing()===!1,se&&Rt.addToRenderList(g,A),this.info.render.frame++,nt===!0&&et.beginShadows();let G=p.state.shadowsArray;xt.render(G,A,F),nt===!0&&et.endShadows(),this.info.autoReset===!0&&this.info.reset();let W=g.opaque,O=g.transmissive;if(p.setupLights(),F.isArrayCamera){let it=F.cameras;if(O.length>0)for(let ft=0,bt=it.length;ft<bt;ft++){let St=it[ft];hu(W,O,A,St)}se&&Rt.render(A);for(let ft=0,bt=it.length;ft<bt;ft++){let St=it[ft];lu(g,A,St,St.viewport)}}else O.length>0&&hu(W,O,A,F),se&&Rt.render(A),lu(g,A,F);I!==null&&(P.updateMultisampleRenderTarget(I),P.updateRenderTargetMipmap(I)),A.isScene===!0&&A.onAfterRender(y,A,F),we.resetDefaultState(),b=-1,M=null,v.pop(),v.length>0?(p=v[v.length-1],nt===!0&&et.setGlobalState(y.clippingPlanes,p.state.camera)):p=null,_.pop(),_.length>0?g=_[_.length-1]:g=null};function Ja(A,F,G,W){if(A.visible===!1)return;if(A.layers.test(F.layers)){if(A.isGroup)G=A.renderOrder;else if(A.isLOD)A.autoUpdate===!0&&A.update(F);else if(A.isLight)p.pushLight(A),A.castShadow&&p.pushShadow(A);else if(A.isSprite){if(!A.frustumCulled||Y.intersectsSprite(A)){W&&Zt.setFromMatrixPosition(A.matrixWorld).applyMatrix4(It);let ft=Z.update(A),bt=A.material;bt.visible&&g.push(A,ft,bt,G,Zt.z,null)}}else if((A.isMesh||A.isLine||A.isPoints)&&(!A.frustumCulled||Y.intersectsObject(A))){let ft=Z.update(A),bt=A.material;if(W&&(A.boundingSphere!==void 0?(A.boundingSphere===null&&A.computeBoundingSphere(),Zt.copy(A.boundingSphere.center)):(ft.boundingSphere===null&&ft.computeBoundingSphere(),Zt.copy(ft.boundingSphere.center)),Zt.applyMatrix4(A.matrixWorld).applyMatrix4(It)),Array.isArray(bt)){let St=ft.groups;for(let Ft=0,Ht=St.length;Ft<Ht;Ft++){let wt=St[Ft],le=bt[wt.materialIndex];le&&le.visible&&g.push(A,ft,le,G,Zt.z,wt)}}else bt.visible&&g.push(A,ft,bt,G,Zt.z,null)}}let it=A.children;for(let ft=0,bt=it.length;ft<bt;ft++)Ja(it[ft],F,G,W)}function lu(A,F,G,W){let O=A.opaque,it=A.transmissive,ft=A.transparent;p.setupLightsView(G),nt===!0&&et.setGlobalState(y.clippingPlanes,G),W&&Ct.viewport(R.copy(W)),O.length>0&&mo(O,F,G),it.length>0&&mo(it,F,G),ft.length>0&&mo(ft,F,G),Ct.buffers.depth.setTest(!0),Ct.buffers.depth.setMask(!0),Ct.buffers.color.setMask(!0),Ct.setPolygonOffset(!1)}function hu(A,F,G,W){if((G.isScene===!0?G.overrideMaterial:null)!==null)return;p.state.transmissionRenderTarget[W.id]===void 0&&(p.state.transmissionRenderTarget[W.id]=new Ii(1,1,{generateMipmaps:!0,type:te.has("EXT_color_buffer_half_float")||te.has("EXT_color_buffer_float")?Xr:Pi,minFilter:Ti,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:oe.workingColorSpace}));let it=p.state.transmissionRenderTarget[W.id],ft=W.viewport||R;it.setSize(ft.z,ft.w);let bt=y.getRenderTarget();y.setRenderTarget(it),y.getClearColor(z),X=y.getClearAlpha(),X<1&&y.setClearColor(16777215,.5),y.clear(),se&&Rt.render(G);let St=y.toneMapping;y.toneMapping=Qi;let Ft=W.viewport;if(W.viewport!==void 0&&(W.viewport=void 0),p.setupLightsView(W),nt===!0&&et.setGlobalState(y.clippingPlanes,W),mo(A,G,W),P.updateMultisampleRenderTarget(it),P.updateRenderTargetMipmap(it),te.has("WEBGL_multisampled_render_to_texture")===!1){let Ht=!1;for(let wt=0,le=F.length;wt<le;wt++){let Ae=F[wt],Re=Ae.object,Pn=Ae.geometry,pe=Ae.material,Et=Ae.group;if(pe.side===zn&&Re.layers.test(W.layers)){let vi=pe.side;pe.side=on,pe.needsUpdate=!0,uu(Re,G,W,Pn,pe,Et),pe.side=vi,pe.needsUpdate=!0,Ht=!0}}Ht===!0&&(P.updateMultisampleRenderTarget(it),P.updateRenderTargetMipmap(it))}y.setRenderTarget(bt),y.setClearColor(z,X),Ft!==void 0&&(W.viewport=Ft),y.toneMapping=St}function mo(A,F,G){let W=F.isScene===!0?F.overrideMaterial:null;for(let O=0,it=A.length;O<it;O++){let ft=A[O],bt=ft.object,St=ft.geometry,Ft=W===null?ft.material:W,Ht=ft.group;bt.layers.test(G.layers)&&uu(bt,F,G,St,Ft,Ht)}}function uu(A,F,G,W,O,it){A.onBeforeRender(y,F,G,W,O,it),A.modelViewMatrix.multiplyMatrices(G.matrixWorldInverse,A.matrixWorld),A.normalMatrix.getNormalMatrix(A.modelViewMatrix),O.onBeforeRender(y,F,G,W,A,it),O.transparent===!0&&O.side===zn&&O.forceSinglePass===!1?(O.side=on,O.needsUpdate=!0,y.renderBufferDirect(G,F,W,O,A,it),O.side=ui,O.needsUpdate=!0,y.renderBufferDirect(G,F,W,O,A,it),O.side=zn):y.renderBufferDirect(G,F,W,O,A,it),A.onAfterRender(y,F,G,W,O,it)}function go(A,F,G){F.isScene!==!0&&(F=De);let W=Tt.get(A),O=p.state.lights,it=p.state.shadowsArray,ft=O.state.version,bt=At.getParameters(A,O.state,it,F,G),St=At.getProgramCacheKey(bt),Ft=W.programs;W.environment=A.isMeshStandardMaterial?F.environment:null,W.fog=F.fog,W.envMap=(A.isMeshStandardMaterial?H:w).get(A.envMap||W.environment),W.envMapRotation=W.environment!==null&&A.envMap===null?F.environmentRotation:A.envMapRotation,Ft===void 0&&(A.addEventListener("dispose",Vt),Ft=new Map,W.programs=Ft);let Ht=Ft.get(St);if(Ht!==void 0){if(W.currentProgram===Ht&&W.lightsStateVersion===ft)return du(A,bt),Ht}else bt.uniforms=At.getUniforms(A),A.onBeforeCompile(bt,y),Ht=At.acquireProgram(bt,St),Ft.set(St,Ht),W.uniforms=bt.uniforms;let wt=W.uniforms;return(!A.isShaderMaterial&&!A.isRawShaderMaterial||A.clipping===!0)&&(wt.clippingPlanes=et.uniform),du(A,bt),W.needsLights=Ld(A),W.lightsStateVersion=ft,W.needsLights&&(wt.ambientLightColor.value=O.state.ambient,wt.lightProbe.value=O.state.probe,wt.directionalLights.value=O.state.directional,wt.directionalLightShadows.value=O.state.directionalShadow,wt.spotLights.value=O.state.spot,wt.spotLightShadows.value=O.state.spotShadow,wt.rectAreaLights.value=O.state.rectArea,wt.ltc_1.value=O.state.rectAreaLTC1,wt.ltc_2.value=O.state.rectAreaLTC2,wt.pointLights.value=O.state.point,wt.pointLightShadows.value=O.state.pointShadow,wt.hemisphereLights.value=O.state.hemi,wt.directionalShadowMap.value=O.state.directionalShadowMap,wt.directionalShadowMatrix.value=O.state.directionalShadowMatrix,wt.spotShadowMap.value=O.state.spotShadowMap,wt.spotLightMatrix.value=O.state.spotLightMatrix,wt.spotLightMap.value=O.state.spotLightMap,wt.pointShadowMap.value=O.state.pointShadowMap,wt.pointShadowMatrix.value=O.state.pointShadowMatrix),W.currentProgram=Ht,W.uniformsList=null,Ht}function fu(A){if(A.uniformsList===null){let F=A.currentProgram.getUniforms();A.uniformsList=Qs.seqWithValue(F.seq,A.uniforms)}return A.uniformsList}function du(A,F){let G=Tt.get(A);G.outputColorSpace=F.outputColorSpace,G.batching=F.batching,G.batchingColor=F.batchingColor,G.instancing=F.instancing,G.instancingColor=F.instancingColor,G.instancingMorph=F.instancingMorph,G.skinning=F.skinning,G.morphTargets=F.morphTargets,G.morphNormals=F.morphNormals,G.morphColors=F.morphColors,G.morphTargetsCount=F.morphTargetsCount,G.numClippingPlanes=F.numClippingPlanes,G.numIntersection=F.numClipIntersection,G.vertexAlphas=F.vertexAlphas,G.vertexTangents=F.vertexTangents,G.toneMapping=F.toneMapping}function Pd(A,F,G,W,O){F.isScene!==!0&&(F=De),P.resetTextureUnits();let it=F.fog,ft=W.isMeshStandardMaterial?F.environment:null,bt=I===null?y.outputColorSpace:I.isXRRenderTarget===!0?I.texture.colorSpace:cr,St=(W.isMeshStandardMaterial?H:w).get(W.envMap||ft),Ft=W.vertexColors===!0&&!!G.attributes.color&&G.attributes.color.itemSize===4,Ht=!!G.attributes.tangent&&(!!W.normalMap||W.anisotropy>0),wt=!!G.morphAttributes.position,le=!!G.morphAttributes.normal,Ae=!!G.morphAttributes.color,Re=Qi;W.toneMapped&&(I===null||I.isXRRenderTarget===!0)&&(Re=y.toneMapping);let Pn=G.morphAttributes.position||G.morphAttributes.normal||G.morphAttributes.color,pe=Pn!==void 0?Pn.length:0,Et=Tt.get(W),vi=p.state.lights;if(nt===!0&&(Mt===!0||A!==M)){let qn=A===M&&W.id===b;et.setState(W,A,qn)}let me=!1;W.version===Et.__version?(Et.needsLights&&Et.lightsStateVersion!==vi.state.version||Et.outputColorSpace!==bt||O.isBatchedMesh&&Et.batching===!1||!O.isBatchedMesh&&Et.batching===!0||O.isBatchedMesh&&Et.batchingColor===!0&&O.colorTexture===null||O.isBatchedMesh&&Et.batchingColor===!1&&O.colorTexture!==null||O.isInstancedMesh&&Et.instancing===!1||!O.isInstancedMesh&&Et.instancing===!0||O.isSkinnedMesh&&Et.skinning===!1||!O.isSkinnedMesh&&Et.skinning===!0||O.isInstancedMesh&&Et.instancingColor===!0&&O.instanceColor===null||O.isInstancedMesh&&Et.instancingColor===!1&&O.instanceColor!==null||O.isInstancedMesh&&Et.instancingMorph===!0&&O.morphTexture===null||O.isInstancedMesh&&Et.instancingMorph===!1&&O.morphTexture!==null||Et.envMap!==St||W.fog===!0&&Et.fog!==it||Et.numClippingPlanes!==void 0&&(Et.numClippingPlanes!==et.numPlanes||Et.numIntersection!==et.numIntersection)||Et.vertexAlphas!==Ft||Et.vertexTangents!==Ht||Et.morphTargets!==wt||Et.morphNormals!==le||Et.morphColors!==Ae||Et.toneMapping!==Re||Et.morphTargetsCount!==pe)&&(me=!0):(me=!0,Et.__version=W.version);let ti=Et.currentProgram;me===!0&&(ti=go(W,F,O));let Us=!1,Fn=!1,wr=!1,Pe=ti.getUniforms(),li=Et.uniforms;if(Ct.useProgram(ti.program)&&(Us=!0,Fn=!0,wr=!0),W.id!==b&&(b=W.id,Fn=!0),Us||M!==A){Ct.buffers.depth.getReversed()?(ot.copy(A.projectionMatrix),Mp(ot),bp(ot),Pe.setValue(k,"projectionMatrix",ot)):Pe.setValue(k,"projectionMatrix",A.projectionMatrix),Pe.setValue(k,"viewMatrix",A.matrixWorldInverse);let Hi=Pe.map.cameraPosition;Hi!==void 0&&Hi.setValue(k,Bt.setFromMatrixPosition(A.matrixWorld)),ee.logarithmicDepthBuffer&&Pe.setValue(k,"logDepthBufFC",2/(Math.log(A.far+1)/Math.LN2)),(W.isMeshPhongMaterial||W.isMeshToonMaterial||W.isMeshLambertMaterial||W.isMeshBasicMaterial||W.isMeshStandardMaterial||W.isShaderMaterial)&&Pe.setValue(k,"isOrthographic",A.isOrthographicCamera===!0),M!==A&&(M=A,Fn=!0,wr=!0)}if(O.isSkinnedMesh){Pe.setOptional(k,O,"bindMatrix"),Pe.setOptional(k,O,"bindMatrixInverse");let qn=O.skeleton;qn&&(qn.boneTexture===null&&qn.computeBoneTexture(),Pe.setValue(k,"boneTexture",qn.boneTexture,P))}O.isBatchedMesh&&(Pe.setOptional(k,O,"batchingTexture"),Pe.setValue(k,"batchingTexture",O._matricesTexture,P),Pe.setOptional(k,O,"batchingIdTexture"),Pe.setValue(k,"batchingIdTexture",O._indirectTexture,P),Pe.setOptional(k,O,"batchingColorTexture"),O._colorsTexture!==null&&Pe.setValue(k,"batchingColorTexture",O._colorsTexture,P));let Ar=G.morphAttributes;if((Ar.position!==void 0||Ar.normal!==void 0||Ar.color!==void 0)&&Nt.update(O,G,ti),(Fn||Et.receiveShadow!==O.receiveShadow)&&(Et.receiveShadow=O.receiveShadow,Pe.setValue(k,"receiveShadow",O.receiveShadow)),W.isMeshGouraudMaterial&&W.envMap!==null&&(li.envMap.value=St,li.flipEnvMap.value=St.isCubeTexture&&St.isRenderTargetTexture===!1?-1:1),W.isMeshStandardMaterial&&W.envMap===null&&F.environment!==null&&(li.envMapIntensity.value=F.environmentIntensity),Fn&&(Pe.setValue(k,"toneMappingExposure",y.toneMappingExposure),Et.needsLights&&Id(li,wr),it&&W.fog===!0&&ht.refreshFogUniforms(li,it),ht.refreshMaterialUniforms(li,W,V,$,p.state.transmissionRenderTarget[A.id]),Qs.upload(k,fu(Et),li,P)),W.isShaderMaterial&&W.uniformsNeedUpdate===!0&&(Qs.upload(k,fu(Et),li,P),W.uniformsNeedUpdate=!1),W.isSpriteMaterial&&Pe.setValue(k,"center",O.center),Pe.setValue(k,"modelViewMatrix",O.modelViewMatrix),Pe.setValue(k,"normalMatrix",O.normalMatrix),Pe.setValue(k,"modelMatrix",O.matrixWorld),W.isShaderMaterial||W.isRawShaderMaterial){let qn=W.uniformsGroups;for(let Hi=0,Gi=qn.length;Hi<Gi;Hi++){let pu=qn[Hi];D.update(pu,ti),D.bind(pu,ti)}}return ti}function Id(A,F){A.ambientLightColor.needsUpdate=F,A.lightProbe.needsUpdate=F,A.directionalLights.needsUpdate=F,A.directionalLightShadows.needsUpdate=F,A.pointLights.needsUpdate=F,A.pointLightShadows.needsUpdate=F,A.spotLights.needsUpdate=F,A.spotLightShadows.needsUpdate=F,A.rectAreaLights.needsUpdate=F,A.hemisphereLights.needsUpdate=F}function Ld(A){return A.isMeshLambertMaterial||A.isMeshToonMaterial||A.isMeshPhongMaterial||A.isMeshStandardMaterial||A.isShadowMaterial||A.isShaderMaterial&&A.lights===!0}this.getActiveCubeFace=function(){return E},this.getActiveMipmapLevel=function(){return C},this.getRenderTarget=function(){return I},this.setRenderTargetTextures=function(A,F,G){Tt.get(A.texture).__webglTexture=F,Tt.get(A.depthTexture).__webglTexture=G;let W=Tt.get(A);W.__hasExternalTextures=!0,W.__autoAllocateDepthBuffer=G===void 0,W.__autoAllocateDepthBuffer||te.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),W.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(A,F){let G=Tt.get(A);G.__webglFramebuffer=F,G.__useDefaultFramebuffer=F===void 0},this.setRenderTarget=function(A,F=0,G=0){I=A,E=F,C=G;let W=!0,O=null,it=!1,ft=!1;if(A){let St=Tt.get(A);if(St.__useDefaultFramebuffer!==void 0)Ct.bindFramebuffer(k.FRAMEBUFFER,null),W=!1;else if(St.__webglFramebuffer===void 0)P.setupRenderTarget(A);else if(St.__hasExternalTextures)P.rebindTextures(A,Tt.get(A.texture).__webglTexture,Tt.get(A.depthTexture).__webglTexture);else if(A.depthBuffer){let wt=A.depthTexture;if(St.__boundDepthTexture!==wt){if(wt!==null&&Tt.has(wt)&&(A.width!==wt.image.width||A.height!==wt.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");P.setupDepthRenderbuffer(A)}}let Ft=A.texture;(Ft.isData3DTexture||Ft.isDataArrayTexture||Ft.isCompressedArrayTexture)&&(ft=!0);let Ht=Tt.get(A).__webglFramebuffer;A.isWebGLCubeRenderTarget?(Array.isArray(Ht[F])?O=Ht[F][G]:O=Ht[F],it=!0):A.samples>0&&P.useMultisampledRTT(A)===!1?O=Tt.get(A).__webglMultisampledFramebuffer:Array.isArray(Ht)?O=Ht[G]:O=Ht,R.copy(A.viewport),N.copy(A.scissor),U=A.scissorTest}else R.copy(yt).multiplyScalar(V).floor(),N.copy(Yt).multiplyScalar(V).floor(),U=xe;if(Ct.bindFramebuffer(k.FRAMEBUFFER,O)&&W&&Ct.drawBuffers(A,O),Ct.viewport(R),Ct.scissor(N),Ct.setScissorTest(U),it){let St=Tt.get(A.texture);k.framebufferTexture2D(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0,k.TEXTURE_CUBE_MAP_POSITIVE_X+F,St.__webglTexture,G)}else if(ft){let St=Tt.get(A.texture),Ft=F||0;k.framebufferTextureLayer(k.FRAMEBUFFER,k.COLOR_ATTACHMENT0,St.__webglTexture,G||0,Ft)}b=-1},this.readRenderTargetPixels=function(A,F,G,W,O,it,ft){if(!(A&&A.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let bt=Tt.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&ft!==void 0&&(bt=bt[ft]),bt){Ct.bindFramebuffer(k.FRAMEBUFFER,bt);try{let St=A.texture,Ft=St.format,Ht=St.type;if(!ee.textureFormatReadable(Ft)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!ee.textureTypeReadable(Ht)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}F>=0&&F<=A.width-W&&G>=0&&G<=A.height-O&&k.readPixels(F,G,W,O,Wt.convert(Ft),Wt.convert(Ht),it)}finally{let St=I!==null?Tt.get(I).__webglFramebuffer:null;Ct.bindFramebuffer(k.FRAMEBUFFER,St)}}},this.readRenderTargetPixelsAsync=async function(A,F,G,W,O,it,ft){if(!(A&&A.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let bt=Tt.get(A).__webglFramebuffer;if(A.isWebGLCubeRenderTarget&&ft!==void 0&&(bt=bt[ft]),bt){let St=A.texture,Ft=St.format,Ht=St.type;if(!ee.textureFormatReadable(Ft))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!ee.textureTypeReadable(Ht))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(F>=0&&F<=A.width-W&&G>=0&&G<=A.height-O){Ct.bindFramebuffer(k.FRAMEBUFFER,bt);let wt=k.createBuffer();k.bindBuffer(k.PIXEL_PACK_BUFFER,wt),k.bufferData(k.PIXEL_PACK_BUFFER,it.byteLength,k.STREAM_READ),k.readPixels(F,G,W,O,Wt.convert(Ft),Wt.convert(Ht),0);let le=I!==null?Tt.get(I).__webglFramebuffer:null;Ct.bindFramebuffer(k.FRAMEBUFFER,le);let Ae=k.fenceSync(k.SYNC_GPU_COMMANDS_COMPLETE,0);return k.flush(),await yp(k,Ae,4),k.bindBuffer(k.PIXEL_PACK_BUFFER,wt),k.getBufferSubData(k.PIXEL_PACK_BUFFER,0,it),k.deleteBuffer(wt),k.deleteSync(Ae),it}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(A,F=null,G=0){A.isTexture!==!0&&(Ur("WebGLRenderer: copyFramebufferToTexture function signature has changed."),F=arguments[0]||null,A=arguments[1]);let W=Math.pow(2,-G),O=Math.floor(A.image.width*W),it=Math.floor(A.image.height*W),ft=F!==null?F.x:0,bt=F!==null?F.y:0;P.setTexture2D(A,0),k.copyTexSubImage2D(k.TEXTURE_2D,G,0,0,ft,bt,O,it),Ct.unbindTexture()},this.copyTextureToTexture=function(A,F,G=null,W=null,O=0){A.isTexture!==!0&&(Ur("WebGLRenderer: copyTextureToTexture function signature has changed."),W=arguments[0]||null,A=arguments[1],F=arguments[2],O=arguments[3]||0,G=null);let it,ft,bt,St,Ft,Ht,wt,le,Ae,Re=A.isCompressedTexture?A.mipmaps[O]:A.image;G!==null?(it=G.max.x-G.min.x,ft=G.max.y-G.min.y,bt=G.isBox3?G.max.z-G.min.z:1,St=G.min.x,Ft=G.min.y,Ht=G.isBox3?G.min.z:0):(it=Re.width,ft=Re.height,bt=Re.depth||1,St=0,Ft=0,Ht=0),W!==null?(wt=W.x,le=W.y,Ae=W.z):(wt=0,le=0,Ae=0);let Pn=Wt.convert(F.format),pe=Wt.convert(F.type),Et;F.isData3DTexture?(P.setTexture3D(F,0),Et=k.TEXTURE_3D):F.isDataArrayTexture||F.isCompressedArrayTexture?(P.setTexture2DArray(F,0),Et=k.TEXTURE_2D_ARRAY):(P.setTexture2D(F,0),Et=k.TEXTURE_2D),k.pixelStorei(k.UNPACK_FLIP_Y_WEBGL,F.flipY),k.pixelStorei(k.UNPACK_PREMULTIPLY_ALPHA_WEBGL,F.premultiplyAlpha),k.pixelStorei(k.UNPACK_ALIGNMENT,F.unpackAlignment);let vi=k.getParameter(k.UNPACK_ROW_LENGTH),me=k.getParameter(k.UNPACK_IMAGE_HEIGHT),ti=k.getParameter(k.UNPACK_SKIP_PIXELS),Us=k.getParameter(k.UNPACK_SKIP_ROWS),Fn=k.getParameter(k.UNPACK_SKIP_IMAGES);k.pixelStorei(k.UNPACK_ROW_LENGTH,Re.width),k.pixelStorei(k.UNPACK_IMAGE_HEIGHT,Re.height),k.pixelStorei(k.UNPACK_SKIP_PIXELS,St),k.pixelStorei(k.UNPACK_SKIP_ROWS,Ft),k.pixelStorei(k.UNPACK_SKIP_IMAGES,Ht);let wr=A.isDataArrayTexture||A.isData3DTexture,Pe=F.isDataArrayTexture||F.isData3DTexture;if(A.isRenderTargetTexture||A.isDepthTexture){let li=Tt.get(A),Ar=Tt.get(F),qn=Tt.get(li.__renderTarget),Hi=Tt.get(Ar.__renderTarget);Ct.bindFramebuffer(k.READ_FRAMEBUFFER,qn.__webglFramebuffer),Ct.bindFramebuffer(k.DRAW_FRAMEBUFFER,Hi.__webglFramebuffer);for(let Gi=0;Gi<bt;Gi++)wr&&k.framebufferTextureLayer(k.READ_FRAMEBUFFER,k.COLOR_ATTACHMENT0,Tt.get(A).__webglTexture,O,Ht+Gi),A.isDepthTexture?(Pe&&k.framebufferTextureLayer(k.DRAW_FRAMEBUFFER,k.COLOR_ATTACHMENT0,Tt.get(F).__webglTexture,O,Ae+Gi),k.blitFramebuffer(St,Ft,it,ft,wt,le,it,ft,k.DEPTH_BUFFER_BIT,k.NEAREST)):Pe?k.copyTexSubImage3D(Et,O,wt,le,Ae+Gi,St,Ft,it,ft):k.copyTexSubImage2D(Et,O,wt,le,Ae+Gi,St,Ft,it,ft);Ct.bindFramebuffer(k.READ_FRAMEBUFFER,null),Ct.bindFramebuffer(k.DRAW_FRAMEBUFFER,null)}else Pe?A.isDataTexture||A.isData3DTexture?k.texSubImage3D(Et,O,wt,le,Ae,it,ft,bt,Pn,pe,Re.data):F.isCompressedArrayTexture?k.compressedTexSubImage3D(Et,O,wt,le,Ae,it,ft,bt,Pn,Re.data):k.texSubImage3D(Et,O,wt,le,Ae,it,ft,bt,Pn,pe,Re):A.isDataTexture?k.texSubImage2D(k.TEXTURE_2D,O,wt,le,it,ft,Pn,pe,Re.data):A.isCompressedTexture?k.compressedTexSubImage2D(k.TEXTURE_2D,O,wt,le,Re.width,Re.height,Pn,Re.data):k.texSubImage2D(k.TEXTURE_2D,O,wt,le,it,ft,Pn,pe,Re);k.pixelStorei(k.UNPACK_ROW_LENGTH,vi),k.pixelStorei(k.UNPACK_IMAGE_HEIGHT,me),k.pixelStorei(k.UNPACK_SKIP_PIXELS,ti),k.pixelStorei(k.UNPACK_SKIP_ROWS,Us),k.pixelStorei(k.UNPACK_SKIP_IMAGES,Fn),O===0&&F.generateMipmaps&&k.generateMipmap(Et),Ct.unbindTexture()},this.copyTextureToTexture3D=function(A,F,G=null,W=null,O=0){return A.isTexture!==!0&&(Ur("WebGLRenderer: copyTextureToTexture3D function signature has changed."),G=arguments[0]||null,W=arguments[1]||null,A=arguments[2],F=arguments[3],O=arguments[4]||0),Ur('WebGLRenderer: copyTextureToTexture3D function has been deprecated. Use "copyTextureToTexture" instead.'),this.copyTextureToTexture(A,F,G,W,O)},this.initRenderTarget=function(A){Tt.get(A).__webglFramebuffer===void 0&&P.setupRenderTarget(A)},this.initTexture=function(A){A.isCubeTexture?P.setTextureCube(A,0):A.isData3DTexture?P.setTexture3D(A,0):A.isDataArrayTexture||A.isCompressedArrayTexture?P.setTexture2DArray(A,0):P.setTexture2D(A,0),Ct.unbindTexture()},this.resetState=function(){E=0,C=0,I=null,Ct.reset(),we.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Ci}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorspace=oe._getDrawingBufferColorSpace(t),e.unpackColorSpace=oe._getUnpackColorSpace()}};var ua=class extends an{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Mn,this.environmentIntensity=1,this.environmentRotation=new Mn,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}};var As=class extends Bn{constructor(t=null,e=1,n=1,s,r,o,a,c,l=yn,h=yn,u,f){super(null,o,a,c,l,h,s,r,u,f),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var ns=class extends jt{constructor(t,e,n,s=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},Zs=new ae,mf=new ae,ko=[],gf=new Li,gx=new ae,Ir=new ue,Lr=new Di,is=class extends ue{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new ns(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,gx)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new Li),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Zs),gf.copy(t.boundingBox).applyMatrix4(Zs),this.boundingBox.union(gf)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new Di),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Zs),Lr.copy(t.boundingSphere).applyMatrix4(Zs),this.boundingSphere.union(Lr)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let n=e.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,o=t*r+1;for(let a=0;a<n.length;a++)n[a]=s[o+a]}raycast(t,e){let n=this.matrixWorld,s=this.count;if(Ir.geometry=this.geometry,Ir.material=this.material,Ir.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),Lr.copy(this.boundingSphere),Lr.applyMatrix4(n),t.ray.intersectsSphere(Lr)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Zs),mf.multiplyMatrices(n,Zs),Ir.matrixWorld=mf,Ir.raycast(t,ko);for(let o=0,a=ko.length;o<a;o++){let c=ko[o];c.instanceId=r,c.object=this,e.push(c)}ko.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new ns(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}setMorphAt(t,e){let n=e.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new As(new Float32Array(s*this.count),s,this.count,Ql,Jn));let r=this.morphTexture.source.data.data,o=0;for(let l=0;l<n.length;l++)o+=n[l];let a=this.geometry.morphTargetsRelative?1:1-o,c=s*t;r[c]=a,r.set(n,c+1)}updateMorphTargets(){}dispose(){return this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this}};var Pl=class extends Ui{static get type(){return"LineBasicMaterial"}constructor(t){super(),this.isLineBasicMaterial=!0,this.color=new vt(16777215),this.map=null,this.linewidth=1,this.linecap="round",this.linejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.linewidth=t.linewidth,this.linecap=t.linecap,this.linejoin=t.linejoin,this.fog=t.fog,this}},fa=new L,da=new L,xf=new ae,Dr=new Br,zo=new Di,Tc=new L,_f=new L,pa=class extends an{constructor(t=new Jt,e=new Pl){super(),this.isLine=!0,this.type="Line",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}computeLineDistances(){let t=this.geometry;if(t.index===null){let e=t.attributes.position,n=[0];for(let s=1,r=e.count;s<r;s++)fa.fromBufferAttribute(e,s-1),da.fromBufferAttribute(e,s),n[s]=n[s-1],n[s]+=fa.distanceTo(da);t.setAttribute("lineDistance",new Ie(n,1))}else console.warn("THREE.Line.computeLineDistances(): Computation only possible with non-indexed BufferGeometry.");return this}raycast(t,e){let n=this.geometry,s=this.matrixWorld,r=t.params.Line.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),zo.copy(n.boundingSphere),zo.applyMatrix4(s),zo.radius+=r,t.ray.intersectsSphere(zo)===!1)return;xf.copy(s).invert(),Dr.copy(t.ray).applyMatrix4(xf);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=a*a,l=this.isLineSegments?2:1,h=n.index,f=n.attributes.position;if(h!==null){let d=Math.max(0,o.start),m=Math.min(h.count,o.start+o.count);for(let x=d,g=m-1;x<g;x+=l){let p=h.getX(x),_=h.getX(x+1),v=Bo(this,t,Dr,c,p,_);v&&e.push(v)}if(this.isLineLoop){let x=h.getX(m-1),g=h.getX(d),p=Bo(this,t,Dr,c,x,g);p&&e.push(p)}}else{let d=Math.max(0,o.start),m=Math.min(f.count,o.start+o.count);for(let x=d,g=m-1;x<g;x+=l){let p=Bo(this,t,Dr,c,x,x+1);p&&e.push(p)}if(this.isLineLoop){let x=Bo(this,t,Dr,c,m-1,d);x&&e.push(x)}}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function Bo(i,t,e,n,s,r){let o=i.geometry.attributes.position;if(fa.fromBufferAttribute(o,s),da.fromBufferAttribute(o,r),e.distanceSqToSegment(fa,da,Tc,_f)>n)return;Tc.applyMatrix4(i.matrixWorld);let c=t.ray.origin.distanceTo(Tc);if(!(c<t.near||c>t.far))return{distance:c,point:_f.clone().applyMatrix4(i.matrixWorld),index:s,face:null,faceIndex:null,barycoord:null,object:i}}var Il=class extends Ui{static get type(){return"PointsMaterial"}constructor(t){super(),this.isPointsMaterial=!0,this.color=new vt(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},vf=new ae,Ll=new Br,Vo=new Di,Ho=new L,Es=class extends an{constructor(t=new Jt,e=new Il){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}raycast(t,e){let n=this.geometry,s=this.matrixWorld,r=t.params.Points.threshold,o=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Vo.copy(n.boundingSphere),Vo.applyMatrix4(s),Vo.radius+=r,t.ray.intersectsSphere(Vo)===!1)return;vf.copy(s).invert(),Ll.copy(t.ray).applyMatrix4(vf);let a=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=a*a,l=n.index,u=n.attributes.position;if(l!==null){let f=Math.max(0,o.start),d=Math.min(l.count,o.start+o.count);for(let m=f,x=d;m<x;m++){let g=l.getX(m);Ho.fromBufferAttribute(u,g),yf(Ho,g,c,s,t,e,this)}}else{let f=Math.max(0,o.start),d=Math.min(u.count,o.start+o.count);for(let m=f,x=d;m<x;m++)Ho.fromBufferAttribute(u,m),yf(Ho,m,c,s,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}};function yf(i,t,e,n,s,r,o){let a=Ll.distanceSqToPoint(i);if(a<e){let c=new L;Ll.closestPointToPoint(i,c),c.applyMatrix4(n);let l=s.ray.origin.distanceTo(c);if(l<s.near||l>s.far)return;r.push({distance:l,distanceToRay:Math.sqrt(a),point:c,index:t,face:null,faceIndex:null,barycoord:null,object:o})}}var ss=class i extends Jt{constructor(t=[new Ot(0,-.5),new Ot(.5,0),new Ot(0,.5)],e=12,n=0,s=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:n,phiLength:s},e=Math.floor(e),s=xn(s,0,Math.PI*2);let r=[],o=[],a=[],c=[],l=[],h=1/e,u=new L,f=new Ot,d=new L,m=new L,x=new L,g=0,p=0;for(let _=0;_<=t.length-1;_++)switch(_){case 0:g=t[_+1].x-t[_].x,p=t[_+1].y-t[_].y,d.x=p*1,d.y=-g,d.z=p*0,x.copy(d),d.normalize(),c.push(d.x,d.y,d.z);break;case t.length-1:c.push(x.x,x.y,x.z);break;default:g=t[_+1].x-t[_].x,p=t[_+1].y-t[_].y,d.x=p*1,d.y=-g,d.z=p*0,m.copy(d),d.x+=x.x,d.y+=x.y,d.z+=x.z,d.normalize(),c.push(d.x,d.y,d.z),x.copy(m)}for(let _=0;_<=e;_++){let v=n+_*h*s,y=Math.sin(v),T=Math.cos(v);for(let E=0;E<=t.length-1;E++){u.x=t[E].x*y,u.y=t[E].y,u.z=t[E].x*T,o.push(u.x,u.y,u.z),f.x=_/e,f.y=E/(t.length-1),a.push(f.x,f.y);let C=c[3*E+0]*y,I=c[3*E+1],b=c[3*E+0]*T;l.push(C,I,b)}}for(let _=0;_<e;_++)for(let v=0;v<t.length-1;v++){let y=v+_*t.length,T=y,E=y+t.length,C=y+t.length+1,I=y+1;r.push(T,E,I),r.push(C,I,E)}this.setIndex(r),this.setAttribute("position",new Ie(o,3)),this.setAttribute("uv",new Ie(a,2)),this.setAttribute("normal",new Ie(l,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.points,t.segments,t.phiStart,t.phiLength)}};var or=class i extends Jt{constructor(t=1,e=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:s},e=Math.max(3,e);let r=[],o=[],a=[],c=[],l=new L,h=new Ot;o.push(0,0,0),a.push(0,0,1),c.push(.5,.5);for(let u=0,f=3;u<=e;u++,f+=3){let d=n+u/e*s;l.x=t*Math.cos(d),l.y=t*Math.sin(d),o.push(l.x,l.y,l.z),a.push(0,0,1),h.x=(o[f]/t+1)/2,h.y=(o[f+1]/t+1)/2,c.push(h.x,h.y)}for(let u=1;u<=e;u++)r.push(u,u+1,0);this.setIndex(r),this.setAttribute("position",new Ie(o,3)),this.setAttribute("normal",new Ie(a,3)),this.setAttribute("uv",new Ie(c,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.segments,t.thetaStart,t.thetaLength)}},si=class i extends Jt{constructor(t=1,e=1,n=1,s=32,r=1,o=!1,a=0,c=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:c};let l=this;s=Math.floor(s),r=Math.floor(r);let h=[],u=[],f=[],d=[],m=0,x=[],g=n/2,p=0;_(),o===!1&&(t>0&&v(!0),e>0&&v(!1)),this.setIndex(h),this.setAttribute("position",new Ie(u,3)),this.setAttribute("normal",new Ie(f,3)),this.setAttribute("uv",new Ie(d,2));function _(){let y=new L,T=new L,E=0,C=(e-t)/n;for(let I=0;I<=r;I++){let b=[],M=I/r,R=M*(e-t)+t;for(let N=0;N<=s;N++){let U=N/s,z=U*c+a,X=Math.sin(z),B=Math.cos(z);T.x=R*X,T.y=-M*n+g,T.z=R*B,u.push(T.x,T.y,T.z),y.set(X,C,B).normalize(),f.push(y.x,y.y,y.z),d.push(U,1-M),b.push(m++)}x.push(b)}for(let I=0;I<s;I++)for(let b=0;b<r;b++){let M=x[b][I],R=x[b+1][I],N=x[b+1][I+1],U=x[b][I+1];(t>0||b!==0)&&(h.push(M,R,U),E+=3),(e>0||b!==r-1)&&(h.push(R,N,U),E+=3)}l.addGroup(p,E,0),p+=E}function v(y){let T=m,E=new Ot,C=new L,I=0,b=y===!0?t:e,M=y===!0?1:-1;for(let N=1;N<=s;N++)u.push(0,g*M,0),f.push(0,M,0),d.push(.5,.5),m++;let R=m;for(let N=0;N<=s;N++){let z=N/s*c+a,X=Math.cos(z),B=Math.sin(z);C.x=b*B,C.y=g*M,C.z=b*X,u.push(C.x,C.y,C.z),f.push(0,M,0),E.x=X*.5+.5,E.y=B*.5*M+.5,d.push(E.x,E.y),m++}for(let N=0;N<s;N++){let U=T+N,z=R+N;y===!0?h.push(z,z+1,U):h.push(z+1,z,U),I+=3}l.addGroup(p,I,y===!0?1:2),p+=I}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}},Gr=class i extends si{constructor(t=1,e=1,n=32,s=1,r=!1,o=0,a=Math.PI*2){super(0,t,e,n,s,r,o,a),this.type="ConeGeometry",this.parameters={radius:t,height:e,radialSegments:n,heightSegments:s,openEnded:r,thetaStart:o,thetaLength:a}}static fromJSON(t){return new i(t.radius,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}};var bn=class i extends Jt{constructor(t=1,e=32,n=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));let c=Math.min(o+a,Math.PI),l=0,h=[],u=new L,f=new L,d=[],m=[],x=[],g=[];for(let p=0;p<=n;p++){let _=[],v=p/n,y=0;p===0&&o===0?y=.5/e:p===n&&c===Math.PI&&(y=-.5/e);for(let T=0;T<=e;T++){let E=T/e;u.x=-t*Math.cos(s+E*r)*Math.sin(o+v*a),u.y=t*Math.cos(o+v*a),u.z=t*Math.sin(s+E*r)*Math.sin(o+v*a),m.push(u.x,u.y,u.z),f.copy(u).normalize(),x.push(f.x,f.y,f.z),g.push(E+y,1-v),_.push(l++)}h.push(_)}for(let p=0;p<n;p++)for(let _=0;_<e;_++){let v=h[p][_+1],y=h[p][_],T=h[p+1][_],E=h[p+1][_+1];(p!==0||o>0)&&d.push(v,y,E),(p!==n-1||c<Math.PI)&&d.push(y,T,E)}this.setIndex(d),this.setAttribute("position",new Ie(m,3)),this.setAttribute("normal",new Ie(x,3)),this.setAttribute("uv",new Ie(g,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};var Ts=class i extends Jt{constructor(t=1,e=.4,n=12,s=48,r=Math.PI*2){super(),this.type="TorusGeometry",this.parameters={radius:t,tube:e,radialSegments:n,tubularSegments:s,arc:r},n=Math.floor(n),s=Math.floor(s);let o=[],a=[],c=[],l=[],h=new L,u=new L,f=new L;for(let d=0;d<=n;d++)for(let m=0;m<=s;m++){let x=m/s*r,g=d/n*Math.PI*2;u.x=(t+e*Math.cos(g))*Math.cos(x),u.y=(t+e*Math.cos(g))*Math.sin(x),u.z=e*Math.sin(g),a.push(u.x,u.y,u.z),h.x=t*Math.cos(x),h.y=t*Math.sin(x),f.subVectors(u,h).normalize(),c.push(f.x,f.y,f.z),l.push(m/s),l.push(d/n)}for(let d=1;d<=n;d++)for(let m=1;m<=s;m++){let x=(s+1)*d+m-1,g=(s+1)*(d-1)+m-1,p=(s+1)*(d-1)+m,_=(s+1)*d+m;o.push(x,g,_),o.push(g,p,_)}this.setIndex(o),this.setAttribute("position",new Ie(a,3)),this.setAttribute("normal",new Ie(c,3)),this.setAttribute("uv",new Ie(l,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.tube,t.radialSegments,t.tubularSegments,t.arc)}};var ma=class extends Ui{static get type(){return"MeshLambertMaterial"}constructor(t){super(),this.isMeshLambertMaterial=!0,this.color=new vt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new vt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Uf,this.normalScale=new Ot(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Mn,this.combine=$l,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}};function Go(i,t,e){return!i||!e&&i.constructor===t?i:typeof t.BYTES_PER_ELEMENT=="number"?new t(i):Array.prototype.slice.call(i)}function xx(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}var ar=class{constructor(t,e,n,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,s=e[n],r=e[n-1];n:{t:{let o;e:{i:if(!(t<s)){for(let a=n+2;;){if(s===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(r=s,s=e[++n],t<s)break t}o=e.length;break e}if(!(t>=r)){let a=e[1];t<a&&(n=2,r=a);for(let c=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(s=r,r=e[--n-1],t>=r)break t}o=n,n=0;break e}break n}for(;n<o;){let a=n+o>>>1;t<e[a]?o=a:n=a+1}if(s=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=t*s;for(let o=0;o!==s;++o)e[o]=n[r+o];return e}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Dl=class extends ar{constructor(t,e,n,s){super(t,e,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:_u,endingEnd:_u}}intervalChanged_(t,e,n){let s=this.parameterPositions,r=t-2,o=t+1,a=s[r],c=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case vu:r=t,a=2*e-n;break;case yu:r=s.length-2,a=e+s[r]-s[r+1];break;default:r=t,a=n}if(c===void 0)switch(this.getSettings_().endingEnd){case vu:o=t,c=2*n-e;break;case yu:o=1,c=n+s[1]-s[0];break;default:o=t-1,c=e}let l=(n-e)*.5,h=this.valueSize;this._weightPrev=l/(e-a),this._weightNext=l/(c-n),this._offsetPrev=r*h,this._offsetNext=o*h}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=t*a,l=c-a,h=this._offsetPrev,u=this._offsetNext,f=this._weightPrev,d=this._weightNext,m=(n-e)/(s-e),x=m*m,g=x*m,p=-f*g+2*f*x-f*m,_=(1+f)*g+(-1.5-2*f)*x+(-.5+f)*m+1,v=(-1-d)*g+(1.5+d)*x+.5*m,y=d*g-d*x;for(let T=0;T!==a;++T)r[T]=p*o[h+T]+_*o[l+T]+v*o[c+T]+y*o[u+T];return r}},Ul=class extends ar{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=t*a,l=c-a,h=(n-e)/(s-e),u=1-h;for(let f=0;f!==a;++f)r[f]=o[l+f]*u+o[c+f]*h;return r}},Nl=class extends ar{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t){return this.copySampleValue_(t-1)}},ri=class{constructor(t,e,n,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=Go(e,this.TimeBufferType),this.values=Go(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:Go(t.times,Array),values:Go(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(n.interpolation=s)}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new Nl(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new Ul(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Dl(this.times,this.values,this.getValueSize(),t)}setInterpolation(t){let e;switch(t){case Jo:e=this.InterpolantFactoryMethodDiscrete;break;case fl:e=this.InterpolantFactoryMethodLinear;break;case ja:e=this.InterpolantFactoryMethodSmooth;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Jo;case this.InterpolantFactoryMethodLinear:return fl;case this.InterpolantFactoryMethodSmooth:return ja}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]*=t}return this}trim(t,e){let n=this.times,s=n.length,r=0,o=s-1;for(;r!==s&&n[r]<t;)++r;for(;o!==-1&&n[o]>e;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=n.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,s=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),t=!1);let o=null;for(let a=0;a!==r;a++){let c=n[a];if(typeof c=="number"&&isNaN(c)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,a,c),t=!1;break}if(o!==null&&o>c){console.error("THREE.KeyframeTrack: Out of order keys.",this,a,c,o),t=!1;break}o=c}if(s!==void 0&&xx(s))for(let a=0,c=s.length;a!==c;++a){let l=s[a];if(isNaN(l)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,a,l),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===ja,r=t.length-1,o=1;for(let a=1;a<r;++a){let c=!1,l=t[a],h=t[a+1];if(l!==h&&(a!==1||l!==t[0]))if(s)c=!0;else{let u=a*n,f=u-n,d=u+n;for(let m=0;m!==n;++m){let x=e[u+m];if(x!==e[f+m]||x!==e[d+m]){c=!0;break}}}if(c){if(a!==o){t[o]=t[a];let u=a*n,f=o*n;for(let d=0;d!==n;++d)e[f+d]=e[u+d]}++o}}if(r>0){t[o]=t[r];for(let a=r*n,c=o*n,l=0;l!==n;++l)e[c+l]=e[a+l];++o}return o!==t.length?(this.times=t.slice(0,o),this.values=e.slice(0,o*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,s=new n(this.name,t,e);return s.createInterpolant=this.createInterpolant,s}};ri.prototype.TimeBufferType=Float32Array;ri.prototype.ValueBufferType=Float32Array;ri.prototype.DefaultInterpolation=fl;var Cs=class extends ri{constructor(t,e,n){super(t,e,n)}};Cs.prototype.ValueTypeName="bool";Cs.prototype.ValueBufferType=Array;Cs.prototype.DefaultInterpolation=Jo;Cs.prototype.InterpolantFactoryMethodLinear=void 0;Cs.prototype.InterpolantFactoryMethodSmooth=void 0;var Fl=class extends ri{};Fl.prototype.ValueTypeName="color";var Ol=class extends ri{};Ol.prototype.ValueTypeName="number";var kl=class extends ar{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,c=(n-e)/(s-e),l=t*a;for(let h=l+a;l!==h;l+=4)nn.slerpFlat(r,0,o,l-a,o,l,c);return r}},ga=class extends ri{InterpolantFactoryMethodLinear(t){return new kl(this.times,this.values,this.getValueSize(),t)}};ga.prototype.ValueTypeName="quaternion";ga.prototype.InterpolantFactoryMethodSmooth=void 0;var Rs=class extends ri{constructor(t,e,n){super(t,e,n)}};Rs.prototype.ValueTypeName="string";Rs.prototype.ValueBufferType=Array;Rs.prototype.DefaultInterpolation=Jo;Rs.prototype.InterpolantFactoryMethodLinear=void 0;Rs.prototype.InterpolantFactoryMethodSmooth=void 0;var zl=class extends ri{};zl.prototype.ValueTypeName="vector";var Bl=class{constructor(t,e,n){let s=this,r=!1,o=0,a=0,c,l=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this.itemStart=function(h){a++,r===!1&&s.onStart!==void 0&&s.onStart(h,o,a),r=!0},this.itemEnd=function(h){o++,s.onProgress!==void 0&&s.onProgress(h,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return c?c(h):h},this.setURLModifier=function(h){return c=h,this},this.addHandler=function(h,u){return l.push(h,u),this},this.removeHandler=function(h){let u=l.indexOf(h);return u!==-1&&l.splice(u,2),this},this.getHandler=function(h){for(let u=0,f=l.length;u<f;u+=2){let d=l[u],m=l[u+1];if(d.global&&(d.lastIndex=0),d.test(h))return m}return null}}},_x=new Bl,Vl=class{constructor(t){this.manager=t!==void 0?t:_x,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(t,e){let n=this;return new Promise(function(s,r){n.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}};Vl.DEFAULT_MATERIAL_NAME="__DEFAULT";var xa=class extends an{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new vt(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}},_a=class extends xa{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(an.DEFAULT_UP),this.updateMatrix(),this.groundColor=new vt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}},Cc=new ae,Mf=new L,bf=new L,Hl=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new Ot(512,512),this.map=null,this.mapPass=null,this.matrix=new ae,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Hr,this._frameExtents=new Ot(1,1),this._viewportCount=1,this._viewports=[new Ee(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera,n=this.matrix;Mf.setFromMatrixPosition(t.matrixWorld),e.position.copy(Mf),bf.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(bf),e.updateMatrixWorld(),Cc.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Cc),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Cc)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}};var Gl=class extends Hl{constructor(){super(new aa(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},va=class extends xa{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(an.DEFAULT_UP),this.updateMatrix(),this.target=new an,this.shadow=new Gl}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}};var Wr=class extends Jt{constructor(){super(),this.isInstancedBufferGeometry=!0,this.type="InstancedBufferGeometry",this.instanceCount=1/0}copy(t){return super.copy(t),this.instanceCount=t.instanceCount,this}toJSON(){let t=super.toJSON();return t.instanceCount=this.instanceCount,t.isInstancedBufferGeometry=!0,t}};var sh="\\[\\]\\.:\\/",vx=new RegExp("["+sh+"]","g"),rh="[^"+sh+"]",yx="[^"+sh.replace("\\.","")+"]",Mx=/((?:WC+[\/:])*)/.source.replace("WC",rh),bx=/(WCOD+)?/.source.replace("WCOD",yx),Sx=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",rh),wx=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",rh),Ax=new RegExp("^"+Mx+bx+Sx+wx+"$"),Ex=["material","materials","bones","map"],Wl=class{constructor(t,e,n){let s=n||Le.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},Le=class i{constructor(t,e,n){this.path=e,this.parsedPath=n||i.parseTrackName(e),this.node=i.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new i.Composite(t,e,n):new i(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(vx,"")}static parseTrackName(t){let e=Ax.exec(t);if(e===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);Ex.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===e||a.uuid===e)return a;let c=n(a.children);if(c)return c}return null},s=n(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)t[e++]=n[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=i.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let l=e.objectIndex;switch(n){case"materials":if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===l){l=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(l!==void 0){if(t[l]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[l]}}let o=t[s];if(o===void 0){let l=e.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+l+"."+s+" but it wasn't found.",t);return}let a=this.Versioning.None;this.targetObject=t,t.needsUpdate!==void 0?a=this.Versioning.NeedsUpdate:t.matrixWorldNeedsUpdate!==void 0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}c=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(c=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};Le.Composite=Wl;Le.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};Le.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};Le.prototype.GetterByBindingType=[Le.prototype._getValue_direct,Le.prototype._getValue_array,Le.prototype._getValue_arrayElement,Le.prototype._getValue_toArray];Le.prototype.SetterByBindingTypeAndVersioning=[[Le.prototype._setValue_direct,Le.prototype._setValue_direct_setNeedsUpdate,Le.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[Le.prototype._setValue_array,Le.prototype._setValue_array_setNeedsUpdate,Le.prototype._setValue_array_setMatrixWorldNeedsUpdate],[Le.prototype._setValue_arrayElement,Le.prototype._setValue_arrayElement_setNeedsUpdate,Le.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[Le.prototype._setValue_fromArray,Le.prototype._setValue_fromArray_setNeedsUpdate,Le.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var x_=new Float32Array(1);typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"170"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="170");function Tx(){let t=new Uint8Array(65536),e=[],n=7,s=()=>(n=n*16807%2147483647)/2147483647;for(let o=0;o<4;o++){let a=[];for(let c=0;c<4;c++){let l=4<<c,h=new Float32Array(l*l);for(let u=0;u<h.length;u++)h[u]=s();a.push([l,h])}e.push(a)}for(let o=0;o<128;o++)for(let a=0;a<128;a++)for(let c=0;c<4;c++){let l=0,h=0,u=1;for(let[f,d]of e[c]){let m=a/128*f,x=o/128*f,g=m|0,p=x|0,_=m-g,v=x-p;_=_*_*(3-2*_),v=v*v*(3-2*v);let y=(T,E)=>d[T%f+E%f*f];l+=u*((y(g,p)*(1-_)+y(g+1,p)*_)*(1-v)+(y(g,p+1)*(1-_)+y(g+1,p+1)*_)*v),h+=u,u*=.55}t[(o*128+a)*4+c]=l/h*255}let r=new As(t,128,128,vn);return r.wrapS=r.wrapT=kr,r.magFilter=Zn,r.minFilter=Ti,r.generateMipmaps=!0,r.needsUpdate=!0,r}var Te=i=>({value:i}),Ut={uT:Te(0),uBeat:Te(0),uPulse:Te(0),uSway:Te(1),uNoise:Te(null),uFog:Te(new vt),uFogSun:Te(new vt),uFogD:Te(.02),uMist:Te(0),uMistC:Te(new vt),uSun:Te(new L(0,1,0)),uSunC:Te(new vt),uRimC:Te(new vt),uDap:Te(.5),uStage:Te(new Ee(0,3,0,0)),uStageC:Te(new vt(1,.62,.3)),uBloom:Te(0),uDay:Te(0),uSkyT:Te(new vt),uSkyH:Te(new vt),uSkyS:Te(new vt),uStar:Te(0),uMoon:Te(0),uMoA:Te(new vt),uMoB:Te(new vt),uMoK:Te(0)};function Wf(){Ut.uNoise.value=Tx()}var Sa=`
uniform float uT,uBeat,uPulse,uSway,uFogD,uMist,uDap,uBloom,uDay,uStar,uMoon,uMoK; uniform sampler2D uNoise; uniform vec3 uFog,uFogSun,uMistC,uSun,uSunC,uRimC,uStageC,uSkyT,uSkyH,uSkyS,uMoA,uMoB; uniform vec4 uStage;
vec3 air(vec3 c, vec3 wp){ vec3 v=wp-cameraPosition; float d=length(v); float e=max(d-9.,0.); float f=1.-exp(-pow(e*uFogD,1.25)); vec3 dir=v/d; float s=pow(max(dot(dir,uSun),0.),5.); 
 float m=uMist*exp(-max(wp.y,0.)*.55)*(1.-exp(-max(d-7.,0.)*.06))*(.55+.9*texture2D(uNoise,wp.xz*.018+vec2(uT*.006,uT*.004)).r); vec3 fc=mix(uFog,uFogSun,s); c=mix(c,fc,f); return mix(c,uMistC,clamp(m,0.,.92)); }
vec3 mood(vec3 c,vec3 wp,float k){ float n=texture2D(uNoise,wp.xz*.043+.37).g*.75+texture2D(uNoise,wp.xz*.21+wp.y*.13).r*.25; float l=dot(c,vec3(.34,.6,.06)); vec3 m=mix(uMoA,uMoB,smoothstep(.47,.63,n+l*.10))*l*2.5; return mix(c,m,uMoK*k*(.72+.28*smoothstep(.35,.6,n))); }
float dapple(vec3 wp){ vec2 p=wp.xz-uSun.xz/max(uSun.y,.25)*wp.y; float n=texture2D(uNoise,p*.034+vec2(uT*.004,0.)).r*.6+texture2D(uNoise,p*.09-vec2(uT*.007,uT*.005)).g*.4; return mix(1.,smoothstep(.40,.58,n),uDap); }
`,Cx=`
vec4 wp=vec4(transformed,1.);
#ifdef USE_INSTANCING
wp=instanceMatrix*wp;
#endif
wp=modelMatrix*wp;
#ifdef SWAY
{ float hh=SWAYH; float ph=wp.x*.35+wp.z*.27; float g=texture2D(uNoise,wp.xz*.02+vec2(uT*.03,uT*.017)).b-.5; float b=sin(uBeat*3.14159+ph*.2); wp.xz+=(vec2(b,.35*b)*.055*uPulse+vec2(g,g*.7)*.5*uSway+vec2(sin(uT*2.1+ph*3.),cos(uT*1.7+ph*2.))*.02*uSway)*hh; }
#endif
vWP=wp.xyz; vec4 mvPosition=viewMatrix*wp; gl_Position=projectionMatrix*mvPosition;`,Rx=0;function he(i={}){let t=new ma({vertexColors:i.vc!==!1,side:i.double?zn:ui,transparent:!!i.transparent});i.color&&t.color.set(i.color),t.fog=!1,t.onBeforeCompile=n=>{Object.assign(n.uniforms,Ut,i.uniforms||{}),n.vertexShader=(i.sway?`#define SWAY
#define SWAYH ${i.sway}
`:"")+Sa.replace(/vec3 air[\s\S]*/,"")+"varying vec3 vWP; varying vec3 vWN;"+(i.vpars||"")+`
`+n.vertexShader.replace("#include <beginnormal_vertex>",`#include <beginnormal_vertex>
`+(i.vnorm||"")).replace("#include <begin_vertex>",`#include <begin_vertex>
`+(i.vert||"")).replace("#include <project_vertex>",Cx+(i.vend||"")+`
vec3 wn_=objectNormal;
#ifdef USE_INSTANCING
wn_=mat3(instanceMatrix)*wn_;
#endif
vWN=normalize(mat3(modelMatrix)*wn_);`).replace("#include <worldpos_vertex>",`#if defined(USE_SHADOWMAP)||defined(USE_ENVMAP)
vec4 worldPosition=wp;
#endif`),n.fragmentShader=(i.leaf?`#undef DOUBLE_SIDED
`:"")+Sa+"varying vec3 vWP; varying vec3 vWN;"+(i.fpars||"")+`
`+n.fragmentShader.replace("#include <color_fragment>",`#include <color_fragment>
`+(i.frag||"")).replace("#include <lights_fragment_end>",`#include <lights_fragment_end>
 float dp=dapple(vWP); reflectedLight.directDiffuse*=dp; vec3 V_=normalize(cameraPosition-vWP), N_=normalize(vWN)${i.double&&!i.leaf?"*(gl_FrontFacing?1.:-1.)":""}; float ndl=dot(N_,uSun);
 ${i.leaf?"reflectedLight.directDiffuse+=diffuseColor.rgb*uSunC*dp*(pow(max(dot(-V_,uSun),0.),3.)*.9+max(-ndl,0.)*.28)*vec3(1.05,1.1,.45);":"reflectedLight.directDiffuse+=diffuseColor.rgb*uSunC*dp*smoothstep(-.55,.25,ndl)*(1.-max(ndl,0.))*.12;"}
 { vec3 sl=uStage.xyz-vWP; float sd=length(sl); reflectedLight.directDiffuse+=diffuseColor.rgb*uStageC*uStage.w*(max(dot(N_,sl/sd)*.7+.3,0.))/(1.+sd*sd*.026); }`).replace("#include <opaque_fragment>",`${i.fuzz?`{ float fr=pow(1.-max(dot(N_,V_),0.),2.6); float fz=texture2D(uNoise,vWP.xy*1.9+vWP.zx*1.3).r; outgoingLight+=(uRimC*(.35+.65*smoothstep(-.3,.6,ndl))+diffuseColor.rgb*.35)*fr*${(+i.fuzz).toFixed(2)}*(.7+.6*fz); }`:""}${i.post||""}
 outgoingLight=air(outgoingLight,vWP);
#include <opaque_fragment>`)};let e="k"+(i.key||Rx++);return t.customProgramCacheKey=()=>e,t}function cn(i){return new Kn({uniforms:{...Ut,...i.uniforms||{}},vertexShader:Sa.replace(/vec3 air[\s\S]*/,"")+i.v,fragmentShader:Sa+i.f,transparent:!!i.transparent,depthWrite:i.depthWrite??!i.transparent,depthTest:i.depthTest??!0,side:i.side??0,...i.pre?{blending:ql,blendSrc:Yl,blendDst:Or}:{blending:i.add?Zo:ji}})}var kt=i=>{let t=new vt(i);return[t.r,t.g,t.b]},Px=(i,t,e)=>[i,t,e],Q=(i,t,e,n=.08,s={})=>({t:0,c:i,r:t,col:kt(e),k:n,...s}),ce=(i,t,e,n,s,r=.08,o={})=>({t:1,a:i,b:t,r1:e,r2:n,col:kt(s),k:r,...o});function Ix(i,t,e,n){if(i.t===0){let p=t-i.c[0],_=e-i.c[1],v=n-i.c[2];if(i.rx){let X=Math.cos(i.rx),B=Math.sin(i.rx),$=_*X+v*B;v=v*X-_*B,_=$}if(i.rz){let X=Math.cos(i.rz),B=Math.sin(i.rz),$=p*X+_*B;_=_*X-p*B,p=$}if(i.ry){let X=Math.cos(i.ry),B=Math.sin(i.ry),$=p*X-v*B;v=v*X+p*B,p=$}let[y,T,E]=i.r,C=p/y,I=_/T,b=v/E,M=Math.sqrt(C*C+I*I+b*b),R=C/y,N=I/T,U=b/E,z=Math.sqrt(R*R+N*N+U*U);return z<1e-9?-Math.min(y,T,E):M*(M-1)/z}let[s,r,o]=i.a,a=i.b[0]-s,c=i.b[1]-r,l=i.b[2]-o,h=t-s,u=e-r,f=n-o,d=(h*a+u*c+f*l)/(a*a+c*c+l*l);d=d<0?0:d>1?1:d;let m=h-a*d,x=u-c*d,g=f-l*d;return Math.sqrt(m*m+x*x+g*g)-(i.r1+(i.r2-i.r1)*d)}function Ni(i,t,e,n,s){let r=1e9,o=0,a=0,c=0;for(let l=0;l<i.length;l++){let h=i[l],u=Ix(h,t,e,n);if(h.cut){let d=Math.max(0,Math.min(1,.5-.5*(r+u)/h.k));r=r+(-u-r)*d+h.k*d*(1-d),s&&d>.5&&(o=h.col[0],a=h.col[1],c=h.col[2]);continue}if(l===0){r=u,s&&(o=h.col[0],a=h.col[1],c=h.col[2]);continue}let f=Math.max(0,Math.min(1,.5+.5*(r-u)/h.k));if(r=r+(u-r)*f-h.k*f*(1-f),s){let d=h.ck?Math.max(0,Math.min(1,.5+(f-.5)*h.ck)):f;o+=(h.col[0]-o)*d,a+=(h.col[1]-a)*d,c+=(h.col[2]-c)*d}}return s&&(s[0]=o,s[1]=a,s[2]=c),r}function ur(i,t,e){let n=Math.hypot(...e),s=e.map(o=>o/n),r=0;for(let o=0;o<60;o++){let a=-Ni(i,t[0]+s[0]*r,t[1]+s[1]*r,t[2]+s[2]*r);if(a<5e-4&&o>2)break;r+=Math.max(a*.8,.001)}return Px(t[0]+s[0]*r,t[1]+s[1]*r,t[2]+s[2]*r)}function Ln(i,t=.06,e=null){let n=[1e9,1e9,1e9],s=[-1e9,-1e9,-1e9];for(let b of i){if(b.cut)continue;let M=b.t===0?Math.max(...b.r):0;for(let R=0;R<3;R++)if(b.t===0){let N=b.rx||b.rz||b.ry?M:b.r[R];n[R]=Math.min(n[R],b.c[R]-N),s[R]=Math.max(s[R],b.c[R]+N)}else n[R]=Math.min(n[R],b.a[R]-b.r1,b.b[R]-b.r2),s[R]=Math.max(s[R],b.a[R]+b.r1,b.b[R]+b.r2)}let r=t*1.6+.02,o=[0,1,2].map(b=>Math.ceil((s[b]-n[b]+r*2)/t)+1),[a,c,l]=o,h=n.map(b=>b-r),u=new Float32Array(a*c*l),f=0;for(let b=0;b<l;b++)for(let M=0;M<c;M++)for(let R=0;R<a;R++)u[f++]=Ni(i,h[0]+R*t,h[1]+M*t,h[2]+b*t);let d=new Int32Array(a*c*l).fill(-1),m=[],x=[],g=[1,a,a*c],p=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];for(let b=0;b<l-1;b++)for(let M=0;M<c-1;M++)for(let R=0;R<a-1;R++){let N=R+M*a+b*g[2],U=0,z=[];for(let j=0;j<8;j++){let rt=u[N+(j&1)+(j>>1&1)*a+(j>>2)*g[2]];z.push(rt),rt<0&&(U|=1<<j)}if(U===0||U===255)continue;let X=0,B=0,$=0,V=0;for(let[j,rt]of p){if((U>>j&1)===(U>>rt&1))continue;let yt=z[j]/(z[j]-z[rt]);X+=(j&1)+((rt&1)-(j&1))*yt,B+=(j>>1&1)+((rt>>1&1)-(j>>1&1))*yt,$+=(j>>2)+((rt>>2)-(j>>2))*yt,V++}d[N]=m.length/3,m.push(h[0]+(R+X/V)*t,h[1]+(M+B/V)*t,h[2]+(b+$/V)*t)}for(let b=1;b<l-1;b++)for(let M=1;M<c-1;M++)for(let R=1;R<a-1;R++){let N=R+M*a+b*g[2],U=u[N]<0;for(let z=0;z<3;z++){if(U===u[N+g[z]]<0)continue;let X=g[(z+1)%3],B=g[(z+2)%3],$=d[N],V=d[N-X],j=d[N-X-B],rt=d[N-B];$<0||V<0||j<0||rt<0||(U?x.push($,V,j,$,j,rt):x.push($,j,V,$,rt,j))}}let _=m.length/3,v=new Float32Array(_*3),y=new Float32Array(_*3),T=t*.3,E=[0,0,0],C=(b,M,R)=>{let N=Ni(i,b+T,M-T,R-T),U=Ni(i,b-T,M-T,R+T),z=Ni(i,b-T,M+T,R-T),X=Ni(i,b+T,M+T,R+T),B=N-U-z+X,$=-N-U+z+X,V=-N+U-z+X,j=Math.hypot(B,$,V)||1;return[B/j,$/j,V/j]};for(let b=0;b<_;b++){let M=m[b*3],R=m[b*3+1],N=m[b*3+2],U=C(M,R,N),z=Ni(i,M,R,N);M-=U[0]*z,R-=U[1]*z,N-=U[2]*z,z=Ni(i,M,R,N,E),U=C(M,R,N),M-=U[0]*z,R-=U[1]*z,N-=U[2]*z,m[b*3]=M,m[b*3+1]=R,m[b*3+2]=N,v.set(U,b*3),e&&e(M,R,N,E,U);let X=t*2.4,B=Math.max(0,Math.min(1,Ni(i,M+U[0]*X,R+U[1]*X,N+U[2]*X)/X))*.55+.45;y[b*3]=E[0]*B,y[b*3+1]=E[1]*B*(.97+.03*B),y[b*3+2]=E[2]*(B*.9+.1)}let I=new Jt;return I.setAttribute("position",new jt(new Float32Array(m),3)),I.setAttribute("normal",new jt(v,3)),I.setAttribute("color",new jt(y,3)),I.setIndex(_<65536?new jt(new Uint16Array(x),1):new jt(new Uint32Array(x),1)),I}var Je=(i,t,e)=>{let n=typeof t=="string"?kt(t):t;e=e<0?0:e>1?1:e,i[0]+=(n[0]-i[0])*e,i[1]+=(n[1]-i[1])*e,i[2]+=(n[2]-i[2])*e},ie=(i,t,e)=>{let n=Math.max(0,Math.min(1,(e-i)/(t-i)));return n*n*(3-2*n)};var Fh={};Ud(Fh,{SR:()=>Zr,acorn:()=>hh,acornCall:()=>uh,bell:()=>gh,bellCall:()=>xh,bird:()=>ph,birdCall:()=>mh,bush:()=>Ch,choir:()=>bh,clap:()=>Ph,drop:()=>fh,dropCall:()=>dh,drum:()=>vh,forestIR:()=>Dh,frog:()=>ch,frogCall:()=>lh,hum:()=>Sh,leaf:()=>Aa,mtof:()=>Lx,mush:()=>Rh,normalize:()=>fe,owl:()=>$r,owlCall:()=>_h,rng:()=>qt,shimmer:()=>Ih,snore:()=>yh,step:()=>wh,stepLeaf:()=>Eh,stepWood:()=>Ah,stream:()=>Nh,swell:()=>Lh,tree:()=>Th,wind:()=>Uh,wood:()=>oh,woodRoll:()=>ah,yawn:()=>Mh});var Zr=44100,We=Math.PI*2,Lx=i=>440*Math.pow(2,(i-69)/12);function qt(i){let t=i>>>0;return()=>{t=t+1831565813|0;let e=Math.imul(t^t>>>15,1|t);return e=e+Math.imul(e^e>>>7,61|e)^e,((e^e>>>14)>>>0)/4294967296}}var ge=i=>new Float32Array(Math.ceil(i*44100));function Dn(i,t,e,n=1){let s=t*44100|0;for(let[r,o,a,c=0]of e){if(r>44100*.45)continue;let l=Math.pow(.001,1/(a*44100)),h=We*r/44100,u=2*l*Math.cos(h),f=l*l,d=o*n*Math.sin(c-h)/l,m=o*n*Math.sin(c-2*h)/f,x=Math.min(i.length,s+(a*1.15*44100|0));for(let g=s;g<x;g++){let p=u*d-f*m;i[g]+=p,m=d,d=p}}return i}function ve(i,t,e,n,s,r,o,a=1,c=1){let l=t*44100|0,h=Math.min(i.length-l,e*44100|0),u=0,f=0,d=0,m=1/r,x=0,g=0,p=0;for(let _=0;_<h;_++){let v=_/44100;(_&31)===0&&(d=Math.tan(Math.PI*Math.min(.45,s(v)/44100)),x=1/(1+d*(d+m)),g=d*x,p=d*g);let y=o()*2-1,T=y-u,E=x*f+g*T,C=u+g*f+p*T;f=2*E-f,u=2*C-u,i[l+_]+=(a===1?E*m:a===0?C:y-m*E-C)*n(v)*c}return i}function Vn(i,t,e,n,s,r,o=1){let a=t*44100|0,c=Math.min(i.length-a,e*44100|0),l=0;for(let h=0;h<c;h++){let u=h/44100;l+=n(u)/44100,l-=l|0;let f=0,d=l*We;for(let m=0;m<r.length;m++)f+=r[m]*Math.sin(d*(m+1));i[a+h]+=f*s(u)*o}return i}var Fi=(i,t,e,n,s)=>r=>(r<i?.5-.5*Math.cos(Math.PI*r/i):r<i+t?1-(1-e)*(r-i)/t:e)*(r>s-n?Math.max(0,.5+.5*Math.cos(Math.PI*(r-s+n)/n)):1),wa=(i,t,e)=>i+(t-i)*e,fi=i=>i<=0?0:i>=1?1:i*i*(3-2*i),Yr=i=>t=>{let e=1;for(;e<i.length-1&&t>i[e][0];)e++;let[n,s]=i[e-1],[r,o]=i[e];return s*Math.pow(o/s,fi((t-n)/(r-n)))};function fe(i,t=.9){let e=0;for(let s=0;s<i.length;s++){let r=Math.abs(i[s]);r>e&&(e=r)}if(e>0){let s=t/e;for(let r=0;r<i.length;r++)i[r]*=s}let n=Math.min(i.length,220);for(let s=0;s<n;s++)i[i.length-1-s]*=s/n;return i}function oh(i,t=1){let e=qt(t),n=ge(.34);return Dn(n,0,[[i,1,.16],[i*1.52,.55,.085],[i*2.71,.4,.05],[i*3.97,.22,.03],[i*.5,.3,.11]]),ve(n,0,.012,s=>Math.exp(-s*420),()=>3200,.8,e,1,1.6),fe(n)}function ah(i){let t=qt(5),e=ge(1.05),n=0;for(let s=0;s<17;s++){let r=Math.min(1,.45+s*.12)*Math.pow(.9,Math.max(0,s-6));Dn(e,n,[[i*(1+t()*.012),1,.13],[i*1.52,.5,.07],[i*2.71,.35,.04]],r),ve(e,n,.008,o=>Math.exp(-o*500),()=>3e3,.8,t,1,r*1.4),n+=.053-s*9e-4}return fe(e)}function Aa(i,t=2){let e=qt(t*77+i),n=[.13,.24,.9][i],s=ge(n+.03),r=[26,70,230][i],o=[7600,5600,5200][i];ve(s,0,n,i===2?a=>.35*Math.sin(Math.PI*a/n)**2*(1+.6*Math.sin(a*38)):a=>Math.min(1,a/.006)*Math.exp(-a*(i?17:42))*.55,a=>o*(1-.25*a/n),.9,e,1,1);for(let a=0;a<r;a++){let c=i===2?e()*n*.95:Math.pow(e(),1.8)*n*.8,l=(i===2?Math.sin(Math.PI*c/n):Math.exp(-c*11))*(.25+e()*.75);ve(s,c,.004+e()*.006,h=>Math.exp(-h*700),()=>2800+e()*8e3,1.6,e,1,l*1.5)}return fe(s)}function Xf(i,t,e,n,s,r,o){let a=t*44100|0,c=Math.min(i.length-a,e*44100|0),l=Math.min(28,5200/n|0),h=0,u=Fi(.012,.05,.72,.09,e),f=[];for(let d=0;d<c;d++){let m=d/44100,x=m/e;if((d&63)===0){let E=Math.sin(Math.PI*Math.min(1,x*1.25+.08)),C=wa(330,820,E),I=wa(850,1750,E);f=[];for(let b=1;b<=l;b++){let M=b*n;f.push((1/(1+((M-C)/170)**2)+.5/(1+((M-I)/240)**2)+(b===1?.85:b===2?.3:.03))/Math.pow(b,.25))}}h+=n*(1+.13*Math.exp(-m*30)*-1+.02*Math.sin(We*5*m))/44100,h-=h|0;let g=h*We,p=2*Math.cos(g),_=0,v=Math.sin(g),y=0;for(let E=0;E<l;E++){y+=f[E]*v;let C=p*v-_;_=v,v=C}let T=1-o*(.5+.5*Math.sin(We*31*m));i[a+d]+=y*u(m)*T*s}}function ch(i,t=0){let e=ge(t?.62:.3);return Xf(e,0,t?.58:.27,i,1,qt(3),t?.12:.16),fe(e)}function lh(i){let t=ge(1.15),e=qt(4);return[0,.15,.5,.65].forEach((n,s)=>Xf(t,n,s&1?.26:.12,i*(s&1?1:1.19),s&1?1:.8,e,.45)),fe(t)}function hh(i,t=6){let e=qt(t),n=ge(Math.min(1,.34+190/i)),s=Math.min(.95,.3+150/i);return Dn(n,0,[[i,1,s],[i*3.98,.34,s*.3],[i*9.6,.16,.06],[i*1.005,.25,s*.8]]),ve(n,0,.02,r=>Math.exp(-r*260),()=>1500,.9,e,1,.5),Dn(n,0,[[240,.16,.05]]),fe(n)}function uh(i){let t=ge(1.5),e=0,n=1,s=.27;for(let r=0;r<9;r++){let o=i[r%i.length];Dn(t,e,[[o,n,.3],[o*3.98,.22*n,.08],[o*9.6,.1*n,.03]]),e+=s,s*=.74,n*=.84}return fe(t)}function fh(i,t=7){let e=qt(t),n=ge(.95);return Vn(n,0,.3,s=>i*(.985+.34*Math.pow(s/.3,2.6)),s=>Math.min(1,s/.002)*Math.exp(-s*19),[1,.06],1),Dn(n,.003,[[i,.34,.85],[i*2,.12,.5],[i*3.01,.05,.3]]),ve(n,0,.05,s=>Math.exp(-s*90),()=>5200,.7,e,1,.22),Vn(n,.11,.1,s=>i*2*(.98+1.6*s),s=>Math.min(1,s/.002)*Math.exp(-s*46),[1],.16),fe(n)}function dh(i){let t=ge(1.5),e=qt(8);return[0,.17,.3,.62,.74].forEach((n,s)=>{let r=i[s%i.length];Vn(t,n,.22,o=>r*(.98+5*o*o),o=>Math.min(1,o/.002)*Math.exp(-o*24),[1,.05],1-s*.12),ve(t,n,.05,o=>Math.exp(-o*80),()=>4800,.7,e,1,.2)}),fe(t)}function ph(i,t=0){let e=qt(9+t),n=[1,.09,.03];if(!t){let a=ge(.24),c=Fi(.012,.05,.75,.07,.2);return Vn(a,0,.2,Yr([[0,i*.82],[.035,i*1.03],[.06,i],[.14,i],[.2,i*.93]]),c,n),ve(a,0,.2,l=>c(l)*.1,()=>i*1.02,6,e),fe(a)}let s=.78,r=ge(s+.04),o=Fi(.05,.1,.86,.16,s);return Vn(r,0,s,a=>i*(1-.1*Math.exp(-a*45))*(1+.009*fi((a-.2)/.25)*Math.sin(We*6.4*a)),o,n),ve(r,0,s,a=>o(a)*.09,()=>i,7,e),fe(r)}function mh(i){let t=ge(2),e=[1,.07,.03],n=qt(10);return Vn(t,0,.95,s=>i*(.985+.015*fi(s/.3)),s=>Math.pow(fi(s/.7),1.5)*(s>.88?Math.max(0,1-(s-.88)/.07):1)*.8,e),ve(t,0,.95,s=>fi(s/.7)*.05,()=>i,6,n),Vn(t,1,.11,Yr([[0,i*1.9],[.05,i*1.5],[.11,i*1.26]]),Fi(.008,.02,.8,.03,.11),e),Vn(t,1.14,.12,Yr([[0,i*1.68],[.06,i*2.52],[.12,i*2.25]]),Fi(.008,.02,.9,.03,.12),e),Vn(t,1.28,.3,Yr([[0,i*2.6],[.07,i*1.62],[.17,i*1.5],[.3,i*1.33]]),Fi(.008,.06,.8,.14,.3),e),fe(t)}function gh(i,t=11){let e=qt(t),n=Math.min(1.3,Math.sqrt(1400/i)),s=ge(1.7*n);Dn(s,0,[[i,1,1.45*n],[i*1.0018,.45,1.6*n],[i*2.003,.34,.8*n],[i*3.01,.28,.5*n],[i*4.17,.22,.34*n],[i*5.43,.17,.24*n],[i*8.2,.08,.12*n],[i*.5,.1,.9*n]]),ve(s,0,.006,r=>Math.exp(-r*700),()=>7e3,.8,e,1,.35);for(let r=0;r<60;r++)s[r]*=r/60;return fe(s)}function xh(i){let t=ge(1.9);return i.forEach((e,n)=>Dn(t,n*.075,[[e,.8,.9],[e*2.003,.24,.5],[e*3.01,.16,.3],[e*4.17,.1,.2]])),fe(t)}function $r(i,t=.5){let e=ge(t+.05),n=qt(12),s=Fi(.055,.12,.84,Math.min(.26,t*.45),t);return Vn(e,0,t,r=>i*(1-.055*Math.exp(-r*26))*(1+.006*fi((r-.25)/.3)*Math.sin(We*5*r)),s,[1,.2,.1,.035,.015]),ve(e,0,t,r=>s(r)*.3,()=>i*1.01,5,n),ve(e,0,.09,r=>Math.exp(-r*40)*.16,()=>900,1,n),fe(e)}function _h(i){let t=ge(2.1),e=$r(i,.26),n=$r(i,.85),s=(r,o,a)=>{let c=o*44100|0;for(let l=0;l<r.length&&c+l<t.length;l++)t[c+l]+=r[l]*a};return s(e,0,.8),s(e,.42,.7),s(n,.95,1),fe(t)}function vh(i=0){let t=qt(13+i),e=ge([.75,.4,.34][i]),[n,s,r,o]=[[168,58,6.2,172],[250,118,11,262],[330,196,17,420]][i],a=0;for(let c=0;c<e.length;c++){let l=c/44100;a+=(s+(n-s)*Math.exp(-l*34))/44100,e[c]=Math.tanh(2.1*Math.sin(We*a)*Math.exp(-l*r))*.8}return Dn(e,0,[[o,.34,.16],[o*1.6,.16,.1],[o*2.3,.08,.06]]),ve(e,0,.05,c=>Math.exp(-c*90),()=>1100,.7,t,1,.5),fe(e)}function yh(i){let t=qt(20+i),e=i?1.5:1.35,n=ge(e+.05);return i?(ve(n,0,e,s=>Math.sin(Math.PI*Math.pow(s/e,.7))**2*.5,s=>1500-700*s/e,1.1,t,1,1),Vn(n,.05,e*.8,s=>784*(1-.06*fi(s/1.1)+.008*Math.sin(We*7*s)),s=>Math.sin(Math.PI*s/(e*.8))**1.5*.16,[1,.1])):(ve(n,0,e,s=>{let r=s/e,o=.5+.5*Math.sin(We*(21+5*r)*s);return Math.sin(Math.PI*Math.pow(r,.8))**1.4*o*o},s=>260+170*s/e,2.2,t,1,1),ve(n,0,e,s=>{let r=s/e,o=.5+.5*Math.sin(We*(21+5*r)*s);return Math.sin(Math.PI*r)**2*o*o*.3},()=>850,2.5,t,1,1)),fe(n)}function Mh(){let i=ge(1.9),t=1.8,e=qt(22),n=Yr([[0,125],[.5,205],[.95,190],[1.8,98]]),s=0;for(let r=0;r<t*44100;r++){let o=r/44100,a=Math.sin(Math.PI*Math.pow(o/t,.75)),c=wa(300,720,a),l=wa(700,1120,a),h=n(o);s+=h/44100,s-=s|0;let u=s*We,f=2*Math.cos(u),d=0,m=Math.sin(u),x=0;for(let g=1;g<=16;g++){let p=g*h;x+=m*(1/(1+((p-c)/130)**2)+.5/(1+((p-l)/160)**2)+(g<3?.25:0))/Math.sqrt(g);let _=f*m-d;d=m,m=_}i[r]=x*Math.sin(Math.PI*Math.pow(o/t,.6))**1.2}return ve(i,.1,1.6,r=>Math.sin(Math.PI*r/1.6)**2*.22,()=>900,.8,e),fe(i)}function Dx(i,t,e){let n=new Float32Array(1025),s=Math.min(40,7e3/i|0);for(let o=1;o<=s;o++){let a=0,c=o*i;for(let[h,u,f]of t)a+=f/(1+((c-h)/u)**2);a=(a+.02)/Math.pow(o,e);let l=o*o*.7;for(let h=0;h<=1024;h++)n[h]+=a*Math.sin(We*o*h/1024+l)}let r=1e-6;for(let o of n)r=Math.max(r,Math.abs(o));return n.map(o=>o/r)}var Ux={u:[[330,90,1],[800,140,.22],[2400,300,.02]],a:[[760,150,1],[1220,180,.5],[2700,320,.1]]};function bh(i,t="u",e=2.6,n=30){let s=qt(n+(i|0)),r=ge(e+.05),o=Dx(i,Ux[t],.55),a=Fi(t==="a"?.11:.32,.2,.9,.5,e);for(let c=0;c<4;c++){let l=1+(c-1.5)*.0033+(s()-.5)*.001,h=4.6+s()*1.1,u=s()*We,f=s();for(let d=0;d<e*44100;d++){let m=d/44100;f+=i*l*(1+.0035*fi(m/.7)*Math.sin(We*h*m+u))/44100,f-=f|0;let x=f*1024,g=x|0;r[d]+=(o[g]+(o[g+1]-o[g])*(x-g))*.25}}for(let c=0;c<r.length;c++)r[c]*=a(c/44100);return fe(r)}function Sh(i,t=.5){let e=ge(t+.04),n=qt(31),s=Fi(.035,.08,.85,.12,t);return Vn(e,0,t,r=>i*(1-.03*Math.exp(-r*30))*(1+.008*fi((r-.14)/.2)*Math.sin(We*5.6*r)),s,[1,.32,.16,.05,.03]),ve(e,0,t,r=>s(r)*.1,()=>i*2,3,n),fe(e)}function wh(i){let t=qt(40+i),e=ge(.16);return Dn(e,0,[[118+i*9,.9,.07]]),ve(e,0,.09,n=>Math.exp(-n*60),()=>1500,.7,t,1,.7),ve(e,.012,.1,n=>Math.exp(-n*45),()=>5200,1,t,1,.45),fe(e)}function Ah(i){let t=qt(44+i),e=ge(.2);return Dn(e,0,[[330+i*62,.9,.09],[905+i*120,.32,.045],[1720,.12,.02]]),ve(e,0,.02,n=>Math.exp(-n*260),()=>2400,.9,t,1,.35),fe(e)}function Eh(i){let t=qt(47+i),e=ge(.22);for(let n=0;n<9;n++)ve(e,t()*.11,.05,s=>Math.exp(-s*130),()=>2600+t()*4200,1.1,t,1,.4+t()*.6);return fe(e)}function qf(i,t,e,n,s,r,o,a){for(let c=0;c<e;c++){let l=a(),h=s+a()*(r-s);ve(i,t+n*l*l,.11,u=>Math.min(1,u/.006)*Math.exp(-u*42),()=>h,1.3,a,1,o*(1-l*.7)*(.4+a()*.6))}return i}function Th(i){let t=qt(90),e=ge(.95);return Dn(e,0,[[i,.8,.62],[i*2.02,.2,.3],[i*3.9,.1,.1],[i*6.3,.05,.04]]),fe(qf(e,.03,16,.6,2200,5600,.3,t))}function Ch(i){let t=qt(91),e=ge(.6);return Dn(e,.01,[[i,.22,.2],[i*2.01,.08,.1]]),fe(qf(e,0,20,.38,2600,6400,.6,t))}function Rh(i){let t=qt(92),e=ge(.42);return Vn(e,0,.36,n=>i*(1+.55*Math.exp(-n*55)+.1*Math.sin(n*38)*Math.exp(-n*9)),n=>Math.min(1,n/.003)*Math.exp(-n*13),[1,.22,.06],.8),ve(e,0,.06,n=>Math.exp(-n*90),()=>1250,1.3,t,1,.5),fe(e)}function Ph(i){let t=qt(50+i),e=ge(.16);return ve(e,0,.14,n=>Math.exp(-n*48),()=>1150+i*130,1.4,t,1,1),ve(e,0,.02,n=>Math.exp(-n*300),()=>2600,.8,t,1,.5),fe(e)}function Ih(){let i=qt(60),t=ge(2.6);ve(t,0,2.5,e=>Math.min(1,e/.004)*Math.exp(-e*2.3),e=>9e3-1200*e,.6,i,1,.8);for(let e=0;e<26;e++){let n=3e3+i()*7e3;Dn(t,0,[[n,.05,.5+i()]])}return fe(t)}function Lh(){let i=qt(61),t=2.2,e=ge(t+.05);return ve(e,0,t,n=>Math.pow(n/t,2.4),n=>2500+5500*n/t,.7,i,1,1),fe(e)}function Dh(i=1.7){let t=i*44100|0,e=[new Float32Array(t),new Float32Array(t)];for(let n=0;n<2;n++){let s=qt(70+n),r=e[n],o=0,a=0;for(let c=0;c<t;c++){let l=c/44100,h=.5*Math.exp(-l*2.4)+.05;o+=(s()*2-1-o)*h,a+=(o-a)*.92,r[c]=a*Math.exp(-l*3.9)*fi(l/.03)*.5}for(let c=0;c<16;c++){let l=.011+Math.pow(s(),1.4)*.11,h=l*44100|0,u=(s()<.5?-1:1)*.5*Math.exp(-l*17);r[h]+=u,r[h+1]+=u*.5}}return e}var Yf=i=>{let t=0;for(let e of i)t=Math.max(t,Math.abs(e));for(let e=0;e<i.length;e++)i[e]*=.9/t;return i};function Uh(i=8){let t=i*44100|0,e=.5*44100|0,n=qt(80),s=new Float32Array(t+e),r=0,o=0,a=0;for(let c=0;c<t+e;c++){let l=n()*2-1,h=c/t;r+=(l-r)*(.045+.025*Math.sin(We*h)+.015*Math.sin(We*3*h)),o+=(r-o)*.06,a=r-o,s[c]=a*(.7+.3*Math.sin(We*2*h+1))}for(let c=0;c<e;c++){let l=c/e;s[c]=s[c]*Math.sqrt(l)+s[t+c]*Math.sqrt(1-l)}return Yf(s.slice(0,t))}function Nh(i=6){let t=i*44100|0,e=qt(81),n=new Float32Array(t),s=(r,o)=>{n[r%t]+=o};for(let r=0;r<340;r++){let o=e()*t|0,a=420*Math.pow(2,e()*2.6),c=.02+e()*.05,l=Math.pow(e(),2)*.8,h=c*5*44100|0,u=0;for(let f=0;f<h;f++){let d=f/44100;u+=a*(1+d*3)/44100,s(o+f,Math.sin(We*u)*Math.exp(-d/c)*Math.min(1,d/.001)*l)}}return Yf(n)}var Sn=17,Oh=1.4,os=Oh+.55,ln=[0,1,2,3,4,5,6,7].map(i=>i*Math.PI/4),Ue=(i,t,e=0)=>new L(Math.sin(i)*t,e,Math.cos(i)*t),rs=Ue(ln[2],13.4),jn=ln[4],Lt=i=>{for(;i>Math.PI;)i-=2*Math.PI;for(;i<-Math.PI;)i+=2*Math.PI;return i};var dr=i=>.35*Math.sin(i*.55)*(1-Math.exp(-(((i-13.8)/2.2)**2))),Ea=i=>.95+1.05*Math.exp(-(((i-13.8)/1.35)**2));function Be(i,t){let e=Math.hypot(i,t),n=Math.atan2(i,t),s=Oh*ie(9.6,4.9,e),r=Math.sin(i*.41+1.3)*Math.cos(t*.37)*.5+Math.sin(i*.9-t*.7)*.22,o=ie(1.5,4,Math.abs(e-Sn));s+=r*.32*o*ie(5,9,e)+ie(24,40,e)*4.2+ie(23,27,e)*.35;let a=Math.hypot(i-rs.x,t-rs.z);s-=.62*ie(2.75,1.5,a),s+=.1*ie(3.4,2.7,a)*ie(2,2.7,a);let c=Lt(n-jn)*e-dr(e);if(e>8.6&&Math.abs(Lt(n-jn))<1){let l=Ea(e);s-=.6*ie(l+.3,l-.5,Math.abs(c))*ie(8.6,9.8,e)}return s}var kh=(i,t)=>{let e=Ue(i,t),n=Math.abs(Lt(i-jn)*t-dr(t));return Math.max(Be(e.x,e.z),n<1.7?.34*Math.sqrt(Math.max(0,1-(n/1.7)**2))+.02:-9)},be=(i,t)=>new jt(new Float32Array(i),t);function oi(i,t,e,n,s,r){let o=qt(e),a=[],c=[],l=[],h=[],u=kt(n),f=kt(s),d=kt(r),m=new nn,x=new L,g=new L(0,1,0),p=1e9,_=-1e9;for(let[y,T]of i)p=Math.min(p,y[1]-T[1]),_=Math.max(_,y[1]+T[1]);for(let[y,T,E]of i)for(let C=0;C<E;C++){let I=1-2*(C+.5)/E,b=C*2.39996+o(),M=Math.sqrt(1-I*I),R=new L(Math.cos(b)*M,I,Math.sin(b)*M),N=.72+.34*Math.pow(o(),.6),U=new L(y[0]+R.x*T[0]*N,y[1]+R.y*T[1]*N,y[2]+R.z*T[2]*N),z=R.clone().add(new L(0,.25,0)).normalize(),X=R.clone().multiplyScalar(.75).add(new L(o()-.5,o()-.75,o()-.5).multiplyScalar(1.5)).normalize();m.setFromUnitVectors(g,X),m.multiply(new nn().setFromAxisAngle(g,o()*6.28));let B=t*(.7+o()*.6),$=B*.36,V=a.length/3,j=(N-.72)/.34,rt=(U.y-p)/(_-p),yt=.8+o()*.35,Yt=Math.min(1,Math.max(0,rt*.75+(o()-.5)*.5));for(let[xe,Y,nt]of[[0,0,0],[$*.9,B*.32,.06*B],[$*.62,B*.74,.02*B],[0,B,-.1*B],[-$*.62,B*.74,.02*B],[-$*.9,B*.32,.06*B]]){x.set(xe,Y,nt).applyQuaternion(m).add(U),a.push(x.x,x.y,x.z),c.push(z.x,z.y,z.z);let Mt=(.42+.58*j)*(.62+.38*rt)*yt;for(let ot=0;ot<3;ot++)l.push((u[ot]+(f[ot]-u[ot])*Yt)*Mt+d[ot]*(1-j)*.25)}h.push(V,V+1,V+2,V,V+2,V+3,V,V+3,V+4,V,V+4,V+5)}let v=new Jt;return v.setAttribute("position",be(a,3)),v.setAttribute("normal",be(c,3)),v.setAttribute("color",be(l,3)),v.setIndex(h),v}function di(i){let t=[],e=[],n=[],s=[];for(let o of i){let a=t.length/3,c=o.attributes.position.array,l=o.attributes.normal.array,h=o.attributes.color.array,u=o.index?o.index.array:[...Array(c.length/3).keys()];for(let f=0;f<c.length;f++)t.push(c[f]),e.push(l[f]),n.push(h[f]);for(let f of u)s.push(f+a)}let r=new Jt;return r.setAttribute("position",be(t,3)),r.setAttribute("normal",be(e,3)),r.setAttribute("color",be(n,3)),r.setIndex(s),r}function wn(i,t){let e=i.attributes.position,n=new Float32Array(e.count*3);for(let s=0;s<e.count;s++)n.set(t(e.getX(s),e.getY(s),e.getZ(s)),s*3);return i.setAttribute("color",new jt(n,3)),i}function Ve(i,t,e,n,s,r=9,o=1.7){let a=[],c=[],l=[],h=[],u=kt(n),f=kt(s),d=i.length;for(let x=0;x<d;x++){let g=x/(d-1),p=(t+(e-t)*g)*(1+(o-1)*Math.exp(-g*9));for(let _=0;_<=r;_++){let v=_/r*6.2832,y=1+.07*Math.sin(v*3+x)+.05*Math.sin(v*5-x*1.7)+(x===0?.18*Math.max(0,Math.sin(v*4)):0);a.push(i[x][0]+Math.cos(v)*p*y,i[x][1],i[x][2]+Math.sin(v)*p*y),c.push(Math.cos(v),.1,Math.sin(v));let T=.5+.5*Math.sin(v*7+x*2.1)*.6,E=.55+.45*Math.min(1,g*6);for(let C=0;C<3;C++)l.push((u[C]+(f[C]-u[C])*T)*E);if(x&&_<r){let C=x*(r+1)+_;h.push(C,C+1,C-r-1,C+1,C-r,C-r-1)}}}let m=new Jt;return m.setAttribute("position",be(a,3)),m.setAttribute("normal",be(c,3)),m.setAttribute("color",be(l,3)),m.setIndex(h),m}function Nx(i){let t=qt(i),e=[],n=[],s=[],r=[],o=kt("#1f7a5a"),a=kt("#7cc46a");for(let l=0;l<8;l++){let h=l/7,u=1.5+l*.78,f=1.75*(1-h*.84),d=150*(1-h*.72)|0;for(let m=0;m<d;m++){let x=m*2.39996+t()*.3,g=Math.sqrt((m+.5)/d),p=Math.cos(x),_=Math.sin(x),v=p*f*g,y=_*f*g,T=u+.62*(1-g)*(1.1-h*.4)-.3*g*g,E=.4*(1-h*.35),C=.085,I=e.length/3,b=-.42-t()*.25,M=t()*.3-.15;for(let[R,N]of[[0,0],[1,.3],[0,1],[-1,.3]]){e.push(v+p*E*N-_*C*R+M*N*_,T+b*E*N+(R?.03:0),y+_*E*N+p*C*R-M*N*p),n.push(p*.75,.75,_*.75);let U=(.35+.65*g)*(.7+.4*t());for(let z=0;z<3;z++)s.push((o[z]+(a[z]-o[z])*(g*g*.7*N+h*.2))*U)}r.push(I,I+1,I+2,I,I+2,I+3)}}let c=new Jt;return c.setAttribute("position",be(e,3)),c.setAttribute("normal",be(n,3)),c.setAttribute("color",be(s,3)),c.setIndex(r),c}var $f=(i,t,e,n=0)=>new ae().compose(i,new nn().setFromEuler(new Mn(n,t,n*.6)),typeof e=="number"?new L(e,e,e):e),Ta=class{constructor(t,e=1){this.scene=t,this.r=qt(e),this.sectors=[],this.nat=[],this.lights(),this.mat()}lights(){this.sun=new va("#fff",1),this.sun.castShadow=!0,this.sun.shadow.mapSize.set(2048,2048),Object.assign(this.sun.shadow.camera,{left:-15,right:15,top:15,bottom:-13,near:1,far:70}),this.sun.shadow.bias=-7e-4,this.sun.shadow.normalBias=.045,this.sun.shadow.radius=2.2,this.hemi=new _a("#fff","#888",1),this.scene.add(this.sun,this.sun.target,this.hemi)}mat(){this.M={leaf:he({leaf:1,double:1,sway:"(position.y*.28+.25)",key:"leaf",frag:"diffuseColor.rgb=mood(diffuseColor.rgb,vWP,1.);"}),bark:he({key:"bark",sway:"(position.y*.05)",frag:"diffuseColor.rgb*=.78+.44*texture2D(uNoise,vec2(vWP.x*.9+vWP.z*.9,vWP.y*.22)).g;"}),grass:he({leaf:1,double:1,key:"grass",sway:"(position.y*2.2)",frag:"diffuseColor.rgb=mood(diffuseColor.rgb,vWP,.55);"}),flower:he({leaf:1,double:1,key:"flower",sway:"(position.y*1.6)",vert:"float hs=fract(sin(float(gl_InstanceID)*12.9898+instanceMatrix[3][0])*43758.5453); float gb=smoothstep(hs*.92,hs*.92+.1,uBloom); transformed*=gb*(1.+.16*uPulse*sin(uBeat*3.14159+hs*3.));"}),solid:he({key:"solid",fuzz:.12})}}scatter(t,e,n,{shadow:s=!0,S:r=16,cast:o=s,w:a=.68}={}){let c=Array.from({length:r},()=>[]);for(let l of n)c[Math.floor((Math.atan2(l.p.x,l.p.z)+Math.PI)/(2*Math.PI)*r)%r].push(l);c.forEach((l,h)=>{if(!l.length)return;let u=new is(t,e,l.length);l.forEach((f,d)=>{(f.at||=[]).push([u,d]),u.setMatrixAt(d,$f(f.p,f.ry||0,f.s??1,f.tilt||0)),u.setColorAt(d,f.c||Fx)}),u.castShadow=o,u.receiveShadow=!0,u.computeBoundingSphere(),u.boundingSphere.radius+=.6,this.scene.add(u),this.sectors.push({m:u,phi:(h+.5)/r*2*Math.PI-Math.PI,far:l.every(f=>Math.hypot(f.p.x,f.p.z)>18.4),L:l,w:o?a:0})})}first(){this.sky(),this.ground(),this.backdrop(),this.stump(),this.trees()}second(){this.water(),this.grass(),this.flowers(),this.undergrowth()}sky(){let t=new ue(new bn(120,32,20),cn({side:on,depthWrite:!1,uniforms:this.moonU={uMD:{value:new L(0,.3,-1)}},v:"varying vec3 d; void main(){ d=position; vec4 p=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.); gl_Position=p.xyww; }",f:`varying vec3 d; uniform vec3 uMD;
    void main(){ vec3 v=normalize(d); float y=v.y; vec3 c=mix(uSkyH,uSkyT,pow(clamp(y*1.9,0.,1.),.62)); float s=max(dot(v,uSun),0.); c+=uSkyS*(pow(s,6.)*.35+pow(s,40.)*.5);
     vec2 q=v.xz/(max(y,.0)+.32); float n=texture2D(uNoise,q*.07+vec2(uT*.0012,0.)).r*.62+texture2D(uNoise,q*.19+vec2(uT*.002,.3)).g*.38; float cl=smoothstep(.5,.68,n)*smoothstep(.0,.22,y); c=mix(c,mix(uSkyH*1.12,uSkyS+uSkyH,.35+.4*s),cl*.72*(1.-uStar*.7));
     if(uStar>.01){ vec2 g=vec2(atan(v.x,v.z)*22.,y*30.); vec2 id=floor(g); vec4 h=texture2D(uNoise,(id+.5)/128.*vec2(1.,7.)); vec2 f=fract(g)-.5-(h.rg-.5)*.9; float r2=fract(h.b*91.7); float st=smoothstep(.11*r2+.03,0.,length(f))*step(.45,r2); c+=st*uStar*(.6+.4*sin(uT*(1.+r2*3.)+r2*50.))*vec3(1.,.95,.82)*smoothstep(.02,.2,y); }
     if(uMoon>.01){ float m=dot(v,uMD); float a=acos(clamp(m,-1.,1.)); float disc=smoothstep(.172,.166,a); vec3 r=normalize(cross(uMD,vec3(0.,1.,0.))); vec2 mp=vec2(dot(v,r),v.y-uMD.y)*4.; float cr=texture2D(uNoise,mp*.16+.2).r*.6+texture2D(uNoise,mp*.4).g*.4; c=mix(c,mix(vec3(1.,.93,.70),vec3(1.,.80,.50),smoothstep(.45,.62,cr)*.55)*(1.05-.4*a/.17),disc*uMoon); c+=vec3(1.,.74,.42)*uMoon*(exp(-max(a-.17,0.)*7.)*.38+exp(-max(a-.17,0.)*22.)*.3)*(1.-disc); }
     gl_FragColor=vec4(c,1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
    }`}));t.frustumCulled=!1,t.renderOrder=-10,this.scene.add(t)}ground(){let t=[],e=[],n=[],s=[],r=0;for(;r<76;)s.push(r),r+=r<30?r>8&&r<20?.34:.6:4;let o=200;for(let l of s)for(let h=0;h<=o;h++){let u=h/o*2*Math.PI,f=Math.sin(u)*l,d=Math.cos(u)*l,m=.12,x=Be(f,d);t.push(f,x,d);let g=new L(x-Be(f+m,d),m,x-Be(f,d+m)).normalize();e.push(g.x,g.y,g.z)}for(let l=0;l<s.length-1;l++)for(let h=0;h<o;h++){let u=l*(o+1)+h;n.push(u,u+o+1,u+1,u+1,u+o+1,u+o+2)}let a=new Jt;a.setAttribute("position",be(t,3)),a.setAttribute("normal",be(e,3)),a.setIndex(n),a.computeBoundingSphere();let c=new ue(a,he({vc:!1,color:"#ffffff",key:"ground",frag:`
     vec2 q=vWP.xz; float rr=length(q); vec4 n1=texture2D(uNoise,q*.05), n2=texture2D(uNoise,q*.21), n3=texture2D(uNoise,q*.8); float e=(n2.r-.5)*1.5+(n3.g-.5)*.5;
     vec3 g1=vec3(.115,.290,.045), g2=vec3(.270,.455,.060), g3=vec3(.045,.185,.060); vec3 gc=mix(g3,mix(g1,g2,smoothstep(.35,.7,n1.r+(n3.r-.5)*.3)),smoothstep(.28,.55,n1.g+(n2.b-.5)*.4)); gc*=.82+.36*n3.b;
     float path=1.-smoothstep(1.05,1.75,abs(rr-17.)+e); path=max(path,(1.-smoothstep(4.6,5.6,rr+e*.8))*.9); vec3 pc=mix(vec3(.50,.29,.13),vec3(.70,.47,.23),n2.g)*(.84+.32*n3.r); pc=mix(pc,vec3(.72,.62,.46),smoothstep(.66,.72,n3.a+n2.a*.12)*.6);
     float wet=smoothstep(.02,-.22,vWP.y); gc=mix(gc,vec3(.42,.34,.20)*(.7+.5*n3.r),smoothstep(.10,-.04,vWP.y+(n3.g-.5)*.12)); diffuseColor.rgb=mix(gc,pc,path*step(-.2,vWP.y))*(1.-.45*wet);`.replace("float path=","gc=mood(gc,vWP,.5); float path=")}));c.receiveShadow=!0,this.scene.add(c),this.groundMesh=c}backdrop(){[[33,9.5,0,.9],[43,13,.37,1.15],[56,17.5,.71,1.35]].forEach(([t,e,n,s],r)=>{let o=new si(t,t,e,72,1,!0);o.translate(0,e/2+2.2+r*.6,0);let a=new ue(o,cn({side:on,uniforms:{o:{value:n},k:{value:s},hh:{value:e}},v:"varying vec2 u_; varying vec3 w; void main(){ u_=uv; w=position; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }",f:`varying vec2 u_; varying vec3 w; uniform float o,k,hh;
     float tree(float x,float s){ float i=floor(x), f=fract(x)-.5; vec4 h=texture2D(uNoise,vec2((i+.5)/64.+s,s)); float ht=.42+h.r*.62; float wd=.36+.16*h.g; float round_=ht-pow(abs(f-(h.b-.5)*.25)/wd,2.2)*.42; float con=ht+.1-abs(f)*1.5; return h.a>.52?round_:con; }
     void main(){ float x=u_.x*floor(46.*k); float e=texture2D(uNoise,vec2(u_.x*9.,u_.y*1.5)+o).r-.5, e2=texture2D(uNoise,vec2(u_.x*34.,u_.y*5.)+o).g-.5; float t=max(max(tree(x+o*9.,o),tree(x*.77+3.3,o+.31)),tree(x*1.31+7.7,o+.57)*.88)+e*.14+e2*.12; if(u_.y>t) discard; float lit=smoothstep(-.28,.0,u_.y-t)*(.6+.8*(e2+.5)); vec3 c=mix(vec3(.035,.10,.055),vec3(.13,.26,.085),lit*.8+.2*u_.y); c=mood(c,w,.9); c*=(uSunC*.55+uSkyH*.55); c+=uStageC*uStage.w*.012; gl_FragColor=vec4(air(c,w),1.);
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
     }`}));a.renderOrder=-5+r*-1,this.scene.add(a)})}stump(){let t=[[3.7,-.5],[3.25,-.15],[3.02,.1],[3,.38],[2.92,.5],[2.75,.55],[0,.55]].map(r=>new Ot(...r)),e=new ss(t,72),n=e.attributes.position;for(let r=0;r<n.count;r++){let o=n.getX(r),a=n.getY(r),c=n.getZ(r),l=Math.atan2(o,c);if(Math.hypot(o,c)>2.7){let u=1+.035*Math.sin(l*9)+.025*Math.sin(l*17+1)+(a<.2?.12*Math.max(0,Math.sin(l*5+.6)):0);n.setX(r,o*u),n.setZ(r,c*u)}}e.computeVertexNormals();let s=new ue(e,he({vc:!1,color:"#fff",key:"stump",uniforms:this.stumpU={uHit:{value:0}},fpars:"uniform float uHit;",frag:"float r_=length(vWP.xz); float an=texture2D(uNoise,normalize(vWP.xz+.0001)*.35+.5).r; float rg=.5+.5*sin((r_+an*.5)*17.); float top=smoothstep(.80,.95,normalize(vWN).y)*step(r_,2.86); vec3 wd=mix(vec3(.70,.47,.25),vec3(.88,.68,.42),rg)*(.86+.25*texture2D(uNoise,vWP.xz*.5).g); wd+=vec3(1.,.55,.2)*uHit*.5*exp(-pow((r_-(1.-uHit)*4.)*1.6,2.)); vec3 bk=mix(vec3(.17,.095,.05),vec3(.36,.22,.12),texture2D(uNoise,vec2(atan(vWP.x,vWP.z)*2.6,vWP.y*.3)).g); diffuseColor.rgb=mix(bk,wd,top);"}));s.position.y=Oh,s.castShadow=s.receiveShadow=!0,this.scene.add(s)}trees(){let t=this.r,e=[],n=[],s=[],r=(m,x)=>{for(let g of ln)if(Math.abs(Lt(m-g))*x<3.3&&x>9&&x<20)return!1;return!(Math.abs(Lt(m-jn))*x<2.4)};for(let m=0;m<8;m++)for(let[x,g,p]of[[.5,13.2,0],[.36,9.9,0],[.66,10.4,1]]){let _=(m+x+(t()-.5)*.12)*Math.PI/4,v=g+(t()-.5)*1.4;if(Math.abs(Lt(_-jn))*v<1.9)continue;let y=Ue(_,v);y.y=Be(y.x,y.z)-.1,(p===1&&m%3===0?s:e).push({p:y,ry:t()*6.28,s:(p===2?.62:.82)+t()*.3,c:fr(t,.1)})}for(let m=0;m<64;m++){let x=(m+t()*.8)/64*6.283,g=20.8+m%3*3.6+t()*2.4,p=Ue(x,g);Math.abs(Lt(x-jn))*g<2.2||(p.y=Be(p.x,p.z)-.15,(t()<.24?s:t()<.3?e:n).push({p,ry:t()*6.28,s:.85+t()*.55,c:fr(t,.16)}))}let o=this.M,a=(m,x,g)=>{for(let p of[_=>Math.hypot(_.p.x,_.p.z)<18.4,_=>Math.hypot(_.p.x,_.p.z)>=18.4]){let _=g.filter(p);this.scatter(m,o.bark,_),this.scatter(x,o.leaf,_)}},c=oi([[[0,5.1,0],[1.25,1.3,1.25],520],[[.8,4.15,.35],[.9,.72,.85],270],[[-.75,4.5,-.35],[.92,.78,.9],280],[[.1,6.2,-.1],[.78,.75,.78],210]],.27,5,"#4a9c35","#c6e04a","#1d6a3a"),l=di([Ve([[0,0,0],[.03,.9,.02],[-.04,2,.03],[.03,3.2,-.02],[0,4.6,0],[0,5.6,0]],.2,.06,"#e9e2d0","#b9ab95"),Ve([[0,3,0],[.35,3.6,.15],[.75,4.2,.3]],.07,.03,"#d9cfba","#a99c86",5,1),Ve([[0,3.3,0],[-.35,3.9,-.15],[-.7,4.5,-.35]],.07,.03,"#d9cfba","#a99c86",5,1)]);a(l,c,e);let h=oi([[[0,4.4,0],[2,1.6,2],520],[[1.55,3.6,.5],[1.25,1,1.2],260],[[-1.5,3.8,-.4],[1.3,1.05,1.25],270],[[.2,5.75,.1],[1.3,1.05,1.3],260],[[-.2,3.45,1.45],[1.15,.85,.95],190]],.4,9,"#2f8a3f","#9ed048","#12503a"),u=di([Ve([[0,0,0],[.08,1,0],[0,2.2,.05],[.05,3.6,0],[0,4.6,0]],.42,.14,"#7a5638","#4f3524"),Ve([[0,2,0],[.6,2.8,.2],[1.3,3.4,.5]],.16,.05,"#6f4e33","#4a3222",6,1),Ve([[0,2.2,0],[-.6,3,-.15],[-1.3,3.6,-.4]],.15,.05,"#6f4e33","#4a3222",6,1)]);a(u,h,n);let f=Nx(12),d=Ve([[0,0,0],[0,2,0],[0,6,0]],.24,.05,"#6b4630","#46301f");a(d,f,s);for(let[m,x,g]of[[e,5.1,1.35],[n,4.3,2.1],[s,3.9,1.35]])for(let p of m)p.k="tree",p.hy=x,p.hr=g,this.nat.push(p)}water(){this.waterU={rip:{value:Array.from({length:8},()=>new Ee(0,0,-9,0))}},this.ripI=0;let t=cn({transparent:!0,uniforms:this.waterU,v:"attribute float ed; varying float e_; varying vec3 w; void main(){ e_=ed; w=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }",f:`varying vec3 w; varying float e_; uniform vec4 rip[8];
     void main(){ vec2 p=w.xz; float t=uT; vec4 t1=texture2D(uNoise,p*.13+vec2(t*.021,t*.013)), t2=texture2D(uNoise,p*.31-vec2(t*.03,-t*.024)); vec2 n=(t1.rg+t2.ba-1.)*.6; float ring=0.; for(int i=0;i<8;i++){ float a=t-rip[i].z; if(a<0.||a>2.6) continue; vec2 q=p-rip[i].xy; float d=length(q); float f=(d-a*1.5); float s=sin(f*13.)*exp(-f*f*7.)*exp(-a*1.5)*rip[i].w; n+=normalize(q+.0001)*s*.9; ring+=max(s,0.); }
      float e=abs(e_)+(t1.b-.5)*.16; vec3 lt=uSunC*.42+uSkyH*.6; vec3 N=normalize(vec3(-n.x,1.,-n.y)), V=normalize(cameraPosition-w); float fr=pow(1.-max(dot(N,V),0.),3.); vec3 R_=reflect(-V,N);
      vec3 sk=mix(uSkyH,uSkyT,clamp(R_.y*1.2,0.,1.)); sk=mix(vec3(.04,.17,.09)*lt*1.4,sk,smoothstep(.32,.7,R_.y+n.x*.8)); vec3 deep=mix(vec3(.010,.17,.25),vec3(.07,.46,.44),smoothstep(.35,.95,e))*lt;
      float ca=pow(1.-abs(texture2D(uNoise,p*.36+n*.05+vec2(t*.03,0.)).r-texture2D(uNoise,p*.43-vec2(0.,t*.035)).g)*2.2,7.); deep+=vec3(.20,.42,.34)*max(ca,0.)*(uSunC*.3+.06)*(.35+.65*e);
      vec3 c=mix(deep,sk,.14+.6*fr); vec3 hs=normalize(uSun+V); float gl=texture2D(uNoise,p*1.7+vec2(t*.05,-t*.07)).r*texture2D(uNoise,p*2.3-vec2(t*.06,t*.04)).g; c+=uSunC*smoothstep(.40,.52,gl)*pow(max(dot(normalize(N+vec3(n.y*.5,0.,n.x*.5)),hs),0.),9.)*.9; c+=uSkyS*pow(max(dot(R_,uSun),0.),10.)*.3;
      float fo=smoothstep(.80,.90,e+.05*sin(t*1.3+p.x*2.+p.y))*(.35+.65*smoothstep(.42,.60,t2.r+.10*sin(t*.9+e*30.))); c=mix(c,vec3(.80,.95,.92)*lt*1.15,fo*.55); c+=ring*vec3(.5,.62,.6)*(uSunC*.4+.3); c+=uStageC*uStage.w*.05; gl_FragColor=vec4(air(c,w),mix(.93,.55,smoothstep(.84,1.02,abs(e_))));
     #include <tonemapping_fragment>
     #include <colorspace_fragment>
     }`}),e=new Jt,n=[],s=[],r=[];for(let x=0;x<=8;x++)for(let g=0;g<=48;g++){let p=g/48*6.2832,_=2.5*x/8;if(n.push(Math.sin(p)*_,0,Math.cos(p)*_),s.push(x/8),x&&g<48){let v=x*49+g;r.push(v,v+1,v-49,v+1,v-48,v-49)}}e.setAttribute("position",be(n,3)),e.setAttribute("ed",be(s,1)),e.setIndex(r);let o=new ue(e,t);o.position.set(rs.x,-.13,rs.z),o.renderOrder=1,this.scene.add(o);let a=[],c=[],l=[],h=0;for(let x=9.3;x<34;x+=.4){let g=.12+.88*ie(9.2,11,x);for(let p of[-1,0,1]){let _=jn+(dr(x)+p*(Ea(x)+.1)*g)/x,v=Ue(_,x);a.push(v.x,x<10?-.16+(10-x)*.5:-.16,v.z),l.push(p*(g<.95?.97:1))}if(h)for(let p of[0,1]){let _=h*3+p;c.push(_-3,_-2,_,_,_-2,_+1)}h++}let u=new Jt;u.setAttribute("position",be(a,3)),u.setAttribute("ed",be(l,1)),u.setIndex(c),t.side=zn;let f=new ue(u,t);f.frustumCulled=!1,f.renderOrder=1,this.scene.add(f);let d=[];for(let x=-5;x<=5;x++){let g=new si(.17,.17,2.9,8);g.rotateX(Math.PI/2);let p=x*.31;g.translate(p,.3*Math.sqrt(Math.max(0,1-(p/1.75)**2))-.12,0),wn(g,(_,v,y)=>Math.abs(y)>1.44?kt("#d9ad72"):kt(x%2?"#8f6239":"#a06f42")),d.push(g)}let m=new ue(di(d),this.M.solid);m.position.copy(Ue(jn+dr(Sn)/Sn,Sn)),m.rotation.y=jn,m.castShadow=m.receiveShadow=!0,this.scene.add(m)}ripple(t,e,n=1){this.waterU&&this.waterU.rip.value[this.ripI++%8].set(t,e,Ut.uT.value,n)}open(t,e){let n=Math.atan2(t.x,t.z);return!(Math.abs(e-Sn)<1.35||e<5.3||Math.hypot(t.x-rs.x,t.z-rs.z)<2.75||Math.abs(Lt(n-jn)*e-dr(e))<Ea(e)+.2)}grass(){let t=[],e=[],n=[],s=[],r=qt(4),o=kt("#2f6b2a"),a=kt("#a6cf4d");for(let h=0;h<5;h++){let u=r()*6.28,f=Math.cos(u)*.1*r()*2,d=Math.sin(u)*.1*r()*2,m=.2+r()*.24,x=.024,g=(r()-.5)*.3,p=(r()-.5)*.3,_=Math.cos(u+1),v=Math.sin(u+1),y=t.length/3;for(let[T,E]of[[0,1],[0,-1],[.55,.8],[.55,-.8],[1,0]]){t.push(f+_*x*E+g*T*T,m*T,d+v*x*E+p*T*T),e.push(g*.5,1,p*.5);for(let C=0;C<3;C++)n.push(o[C]+(a[C]-o[C])*T)}s.push(y,y+1,y+2,y+1,y+3,y+2,y+2,y+3,y+4)}let c=new Jt;c.setAttribute("position",be(t,3)),c.setAttribute("normal",be(e,3)),c.setAttribute("color",be(n,3)),c.setIndex(s);let l=[];for(let h=0;h<9500;h++){let u=h%5<3?13.2+r()*6.4:5.4+Math.pow(r(),.7)*14,f=r()*6.283,d=Ue(f,u);if(!this.open(d,u))continue;let m=Math.abs(u-Sn);d.y=Be(d.x,d.z)-.01,l.push({p:d,ry:r()*6.28,s:(.8+r()*.75)*(m<1.9?.7:1),c:fr(r,.16)})}this.scatter(c,this.M.grass,l,{cast:!1,S:20})}flowers(){let t=qt(8),e=(n,s,r,o)=>{let a=[],c=[],l=[],h=[],u=kt(n),f=kt(s),d=kt("#4b8f3a"),m=(v,y,T,E,C=0,I=0)=>(a.push(v,y,T),c.push(C,1,I),l.push(...E),a.length/3-1),x=.34,g=[m(-.008,0,0,d),m(.008,0,0,d),m(-.006,x,0,d),m(.006,x,0,d)];h.push(g[0],g[1],g[2],g[1],g[3],g[2]);for(let v=0;v<r;v++){let y=v/r*6.283,T=Math.cos(y),E=Math.sin(y),C=2.2/r,I=m(T*.01,x,E*.01,u.map(N=>N*.75)),b=m(Math.cos(y-C)*o*.65,x+.035,Math.sin(y-C)*o*.65,u,T*.4,E*.4),M=m(T*o,x+.02,E*o,u.map(N=>Math.min(1,N*1.15)),T*.5,E*.5),R=m(Math.cos(y+C)*o*.65,x+.035,Math.sin(y+C)*o*.65,u,T*.4,E*.4);h.push(I,b,M,I,M,R)}let p=m(0,x+.05,0,f);for(let v=0;v<6;v++){let y=v/6*6.283,T=(v+1)/6*6.283;h.push(p,m(Math.cos(y)*o*.26,x+.02,Math.sin(y)*o*.26,f),m(Math.cos(T)*o*.26,x+.02,Math.sin(T)*o*.26,f))}let _=new Jt;return _.setAttribute("position",be(a,3)),_.setAttribute("normal",be(c,3)),_.setAttribute("color",be(l,3)),_.setIndex(h),_};[["#fff7ee","#ffc531",8,.1,420],["#ff9cc2","#ffe08a",5,.11,380],["#8fb6ff","#fff3b0",5,.09,320],["#ffd34f","#f09a2c",6,.09,340]].forEach(([n,s,r,o,a],c)=>{let l=[],h=Array.from({length:34},()=>[t()*6.283,t()<.75?14.4+t()*1.1:6+t()*7]);for(let u=0;u<a;u++){let[f,d]=h[t()*h.length|0],m=Ue(f+(t()-.5)*1.7/d*1.4,d+(t()-.5)*1.6),x=Math.hypot(m.x,m.z);this.open(m,x)&&(m.y=Be(m.x,m.z),l.push({p:m,ry:t()*6.28,s:.85+t()*.8,tilt:(t()-.3)*.35}))}this.scatter(e(n,s,r,o),this.M.flower,l,{cast:!1,S:12})})}undergrowth(){let t=qt(15),e=oi([[[0,.42,0],[.62,.5,.6],300],[[.5,.3,.15],[.42,.36,.42],140],[[-.46,.32,-.1],[.45,.38,.44],150]],.19,21,"#2f8a45","#a6d64c","#125038"),n=[];for(let _=0;_<64;_++){let v=t()*6.283,y=_%4?11+t()*1.8:18.6+t()*3,T=Ue(v,y);ln.some(E=>Math.abs(Lt(v-E))*y<2.6)&&y<18||!this.open(T,y)||(T.y=Be(T.x,T.z)-.05,n.push({p:T,ry:t()*6.28,s:.7+t()*.7,c:fr(t,.18)}))}this.scatter(e,this.M.leaf,n,{w:.45});for(let _ of n)_.k="bush",_.hy=.42,_.hr=.7,this.nat.push(_);let s=new ss([[.05,.17],[.17,.15],[.215,.17],[.19,.26],[.1,.33],[0,.34]].map(_=>new Ot(..._)),16),r=new ss([[.075,0],[.055,.08],[.05,.18]].map(_=>new Ot(..._)),9),o=qt(3),a=(_,v)=>di([wn(s.clone(),(y,T,E)=>{let C=Math.atan2(E,y),I=Math.sin(C*3+T*30)*Math.sin(T*42+C);return T<.165?kt("#f3dfc0"):I>.55?kt("#fff4e0"):kt(_)}),wn(r.clone(),()=>kt("#f7ead2"))]);this.mushM=he({key:"mush",fuzz:.15,uniforms:this.clapU={uClap:{value:0}},vpars:"uniform float uClap;",vert:"transformed.y*=1.+.18*uPulse*sin(uBeat*3.14159+instanceMatrix[3][0]); transformed.y*=1.+.30*uClap; transformed.y+=uClap*.07; transformed.xz*=1.+.16*uClap*step(.14,position.y);",post:"outgoingLight+=diffuseColor.rgb*uStar*.55;"}),["#e4502f","#f0a13a","#c987d8"].forEach((_,v)=>{let y=[];for(let T=0;T<26;T++){let E=t()*6.283,C=t()<.6?14.9+t()*.5:7+t()*6,I=Ue(E,C);for(let b=0;b<1+t()*3;b++){let M=I.clone().add(new L((t()-.5)*.6,0,(t()-.5)*.6));this.open(M,Math.hypot(M.x,M.z))&&(M.y=Be(M.x,M.z)-.02,y.push({p:M,ry:t()*6.28,s:.6+t()*.9,tilt:(t()-.5)*.3}))}}for(let T=0;T<7;T++){let E=(T*3+v)/21*6.283,C=Ue(E,6.1+(T+v)%3*.45);Math.abs(Lt(E-jn))<.2||(C.y=Be(C.x,C.z)-.03,y.push({p:C,ry:t()*6.28,s:1.15+t()*.6,tilt:(t()-.5)*.2}))}this.scatter(a(_),this.mushM,y,{S:8,w:0});for(let T of y)T.k="mush",T.hy=.22,T.hr=.3,this.nat.push(T)});let c=Ln([Q([0,.12,0],[.34,.22,.28],"#a7a79a"),Q([.18,.08,.1],[.2,.15,.18],"#94988f")],.07,(_,v,y,T,E)=>{Je(T,"#6f9a4a",ie(.55,.95,E[1])*.75)}),l=[];for(let _=0;_<46;_++){let v;if(_<16){let y=_/16*6.283;if(v=new L(rs.x+Math.cos(y)*(2.65+t()*.2),0,rs.z+Math.sin(y)*(2.65+t()*.2)),Math.hypot(v.x,v.z)>15.3)continue}else if(_<34){let y=9.4+(_-16)*.62;if(Math.abs(y-Sn)<1.7)continue;v=Ue(jn+(dr(y)+(_%2?1:-1)*(Ea(y)+.2))/y,y)}else if(v=Ue(t()*6.283,7+t()*7),!this.open(v,Math.hypot(v.x,v.z)))continue;v.y=Be(v.x,v.z)-.05,l.push({p:v,ry:t()*6.28,s:.55+t()*.75,c:fr(t,.1)})}this.scatter(c,this.M.solid,l,{S:8,w:0});let h=[],u=[],f=[],d=[],m=kt("#2c6b3b"),x=kt("#8fc655");for(let _=0;_<7;_++){let v=_/7*6.283+t(),y=Math.cos(v),T=Math.sin(v),E=.55+t()*.25;for(let C=1;C<11;C++){let I=C/11,b=E*I,M=.62*I*(1.25-I),R=.15*Math.sin(Math.PI*Math.pow(I,.7))+.01;for(let N of[-1,1]){let U=h.length/3,z=y*b,X=T*b;h.push(z,M,X,z+y*.05,M+.005,X+T*.05,z+y*.06-T*R*N,M-.05,X+T*.06+y*R*N);for(let B=0;B<3;B++){u.push(0,1,0);for(let $=0;$<3;$++)f.push((m[$]+(x[$]-m[$])*I)*(B===2?1.1:.85))}d.push(U,U+1,U+2)}}}let g=new Jt;g.setAttribute("position",be(h,3)),g.setAttribute("normal",be(u,3)),g.setAttribute("color",be(f,3)),g.setIndex(d);let p=[];for(let _=0;_<90;_++){let v=t()*6.283,y=_%3?10+t()*4:18.7+t()*1.5,T=Ue(v,y);this.open(T,y)&&(T.y=Be(T.x,T.z)-.02,p.push({p:T,ry:t()*6.28,s:.8+t()*.8,c:fr(t,.15)}))}this.scatter(g,this.M.grass,p,{S:10,w:.3})}time(t){let e=Math.min(pr.length-1.001,Math.max(0,t)),n=e|0,s=e-n,r=pr[n],o=pr[n+1],a=(l,h)=>{h.copy(Jf(r[l])).lerp(Jf(o[l]),s)},c=l=>r[l]+(o[l]-r[l])*s;a("skyT",Ut.uSkyT.value),a("skyH",Ut.uSkyH.value),a("skyS",Ut.uSkyS.value),a("fog",Ut.uFog.value),a("fogS",Ut.uFogSun.value),a("mistC",Ut.uMistC.value),a("rim",Ut.uRimC.value),a("sun",this.sun.color),this.sun.intensity=c("sunI"),a("hs",this.hemi.color),a("hg",this.hemi.groundColor),this.hemi.intensity=c("hI"),Ut.uSunC.value.copy(this.sun.color).multiplyScalar(this.sun.intensity/3.14),Ut.uRimC.value.multiplyScalar(c("rI")),Ut.uFogD.value=c("fogD"),Ut.uMist.value=c("mist"),Ut.uStar.value=c("star"),Ut.uDap.value=c("dap"),this.elev=c("el"),this.azi=c("az"),this.tk=t}part(t,e){for(let n of this.sectors){if(n.far||!n.w||Math.abs(Lt(n.phi-t))>1.2)continue;let s=0;n.L.forEach((r,o)=>{Math.hypot(r.p.x,r.p.z)<6.5||Math.abs(Lt(Math.atan2(r.p.x,r.p.z)-t))>n.w||(s=1,n.m.setMatrixAt(o,$f(r.p,(r.ry||0)+e*.8,Math.max(1e-4,(r.s??1)*(1-e)),r.tilt||0)))}),s&&(n.m.instanceMatrix.needsUpdate=!0)}}follow(t,e){let n=t+this.azi,s=this.elev,r=Ut.uSun.value.set(Math.sin(n)*Math.cos(s),Math.sin(s),Math.cos(n)*Math.cos(s));this.sun.target.position.copy(e),this.sun.position.copy(e).addScaledVector(r,34),this.sun.target.updateMatrixWorld();for(let o of this.sectors)o.m.visible=!(o.far&&Math.abs(Lt(o.phi-t))<1.15)}},Fx=new vt(1,1,1),Zf={},Jf=i=>Zf[i]||(Zf[i]=new vt(i)),fr=(i,t)=>new vt(1+(i()-.5)*t*2,1+(i()-.5)*t,1+(i()-.5)*t*2.4),pr=[{skyT:"#8fa6dc",skyH:"#ffd9c4",skyS:"#ff9f7a",fog:"#c3bfd6",fogS:"#ffd2b4",mistC:"#e6d9e4",rim:"#ffd8c0",sun:"#ffd2a6",sunI:4.3,hs:"#b9c6ee",hg:"#8f8a94",hI:1.6,rI:.6,fogD:.0155,mist:.5,star:0,dap:.45,el:.52,az:-2.15},{skyT:"#5cb0ea",skyH:"#fdf0d2",skyS:"#ffd28a",fog:"#bfe0dc",fogS:"#fff0c8",mistC:"#eef3e6",rim:"#fff0c4",sun:"#ffeabf",sunI:5,hs:"#b4dcff",hg:"#8fa850",hI:1.5,rI:.6,fogD:.0125,mist:.28,star:0,dap:.62,el:.78,az:-1.95},{skyT:"#3f9fe6",skyH:"#d9f0ee",skyS:"#fff0b8",fog:"#a9d8d2",fogS:"#f6f3cf",mistC:"#e6f2e2",rim:"#fff3c8",sun:"#fff0cc",sunI:5.6,hs:"#acd9ff",hg:"#90ad4a",hI:1.45,rI:.6,fogD:.0105,mist:.05,star:0,dap:.7,el:.95,az:-1.8},{skyT:"#7f8fd0",skyH:"#ffc983",skyS:"#ff8a3c",fog:"#e2b795",fogS:"#ffc277",mistC:"#ffdcae",rim:"#ffcf8a",sun:"#ffb766",sunI:5.4,hs:"#c9bfe6",hg:"#a8875a",hI:1.3,rI:.8,fogD:.0115,mist:.08,star:0,dap:.62,el:.42,az:-2.35},{skyT:"#27306e",skyH:"#a06a9c",skyS:"#c85a6a",fog:"#54508e",fogS:"#8a5f94",mistC:"#6f659f",rim:"#b9a0ff",sun:"#8f9cf0",sunI:1.9,hs:"#7683d6",hg:"#4d4a70",hI:1.35,rI:.55,fogD:.0125,mist:.12,star:.45,dap:.3,el:.8,az:2.4},{skyT:"#101a4e",skyH:"#3f4f9a",skyS:"#4a4a9a",fog:"#2a3a78",fogS:"#3c4a90",mistC:"#4d5aa6",rim:"#a9b8ff",sun:"#93a8ff",sunI:1.8,hs:"#6478d6",hg:"#3d4270",hI:1.25,rI:.5,fogD:.0125,mist:.1,star:1,dap:.3,el:.9,az:2.6}];pr.push(pr[0],pr[0]);var zh,Kf={};function Ca(){if(zh)return zh;let i=he({vc:!1,color:"#1c1218",key:"eye",post:"{ vec3 e=normalize(normal); float a=smoothstep(.90,.93,dot(e,normalize(vec3(-.42,.52,.74)))), b=smoothstep(.955,.975,dot(e,normalize(vec3(.42,-.38,.82)))); outgoingLight=mix(outgoingLight+vec3(.05,.03,.035)*max(e.y,0.),vec3(1.,.97,.92),max(a,b*.6)); }"});return zh={fur:he({fuzz:.55,key:"fur"}),skin:he({fuzz:.22,key:"skin"}),eye:i,dark:he({vc:!1,color:"#5a2a2c",key:"plain",fuzz:.1}),mouth:he({vc:!1,color:"#b8433f",key:"plain",fuzz:.1}),beak:he({vc:!1,color:"#f3a02c",key:"plain",fuzz:.1}),white:he({vc:!1,color:"#fff3e2",key:"plain",fuzz:.1}),nose:he({vc:!1,color:"#3a2024",key:"eye2",post:"{ vec3 e=normalize(normal); outgoingLight+=vec3(.6)*smoothstep(.86,.95,dot(e,normalize(vec3(-.3,.6,.7)))); }"})}}var Ps=(i,t)=>Kf[i]||(Kf[i]=t()),An=(i,t,e)=>{let n=new ue(i,t);return n.castShadow=n.receiveShadow=!0,e&&n.position.set(...e),n},Jr=()=>Ps("ball",()=>new bn(1,18,14)),jf=()=>Ps("arc",()=>new Ts(1,.24,7,14,Math.PI)),mr=(i,t,e,n)=>{let s=new Me;return s.position.set(...t),e&&s.add(An(e,n)),i.add(s),s};function Ox(i,t,e){let n=Ca(),s=e.c||[0,0,0];i.eyes=[],i.joy=[];for(let r of[-1,1]){let o=[e.eye[0]*r,e.eye[1],e.eye[2]],a=ur(t,s,o),c=An(Jr(),n.eye,a),l=e.er;c.castShadow=!1;let h=new L(a[0]-s[0],a[1]-s[1],a[2]-s[2]).normalize();c.quaternion.setFromUnitVectors(new L(0,0,1),h),c.scale.set(l*.92,l*1.12,l*.55),c.userData.s=l*1.12,i.add(c),i.eyes.push(c);let u=An(jf(),n.dark,a);u.castShadow=!1,u.quaternion.copy(c.quaternion),u.position.addScaledVector(h,l*.1),u.scale.setScalar(l*.95),u.visible=!1,i.add(u),i.joy.push(u)}if(e.nose){let r=ur(t,s,e.nose),o=An(Jr(),n.nose,r);o.scale.set(e.nr*1.25,e.nr*.9,e.nr*.8),i.add(o)}if(e.mouth){let r=ur(t,s,e.mouth),o=An(jf(),n.dark,r);o.castShadow=!1,o.scale.set(e.mr,e.mr*.8,e.mr),o.rotation.set(-.25,0,Math.PI),i.add(o),i.smile=o;let a=An(Jr(),n.mouth,r);a.scale.set(e.mr*.85,e.mr*1.05,e.mr*.4),a.rotation.x=-.15,a.position.y-=e.mr*.35,a.visible=!1,a.castShadow=!1,i.add(a),i.open=a}}var pi=(i,t,e,n="#ff8f86",s=.75,r=[0,0,0])=>{let o=ur(i,r,t);return(a,c,l,h)=>{let u=Math.hypot(Math.abs(a)-o[0],(c-o[1])*1.25,l-o[2]);Je(h,n,s*(1-ie(e*.45,e,u)))}};function mi(i){let t=Ca(),e=new Me,n=new Me;e.add(n);let s={root:e,q:n,name:i.name,parts:{},h:i.h,def:i,sing:0,joyT:0,blink:2+Math.random()*3},r=An(Ln(i.body,i.cell||.05,i.bodyPaint),i.mat||t.fur);n.add(r),s.body=r;let o=new Me;o.position.set(...i.headAt);let a=Ln(i.head,i.hcell||.045,i.headPaint);o.add(An(a,i.hmat||i.mat||t.fur)),Ox(o,i.head,i.face),n.add(o),s.head=o,s.headY=i.headAt[1],s.headZ=i.headAt[2];let c=(l,h,u,f=1,d)=>{s.parts[l]=[];for(let m of f?[-1,1]:[1]){let x=u.map(p=>{let _={...p};for(let v of["c","a","b"])_[v]&&(_[v]=[_[v][0]*m,_[v][1],_[v][2]]);return _.rz&&(_.rz*=m),_.ry&&(_.ry*=m),_}),g=mr(n,[h[0]*m,h[1],h[2]],Ln(x,i.lcell||.04),d||i.mat||t.fur);g.userData.s=m,g.userData.y=h[1],s.parts[l].push(g)}return s.parts[l]};return i.limbs(c,s,t,o),e.traverse(l=>{l.isMesh&&(l.frustumCulled=!0)}),s}var Qf={bird(){let i="#4f9fe0",t="#fff1da",e=[Q([0,.36,0],[.31,.33,.33],i),Q([0,.3,.1],[.24,.26,.26],t,.06,{ck:3}),Q([0,.42,-.34],[.09,.05,.2],"#2f74bb",.1,{rx:.5})],n=[Q([0,0,0],[.27,.25,.26],i),Q([0,-.07,.1],[.19,.15,.18],t,.05,{ck:3}),ce([0,.22,-.02],[0,.36,-.1],.05,.015,"#2f74bb",.06)];return mi({name:"bird",h:1,body:e,head:n,headAt:[0,.74,.06],headPaint:pi(n,[.62,-.3,.75],.09),face:{eye:[.5,.12,.85],er:.048},limbs(s,r,o,a){s("wing",[.27,.44,0],[Q([.06,-.1,-.03],[.06,.19,.13],"#2f74bb",.05,{rz:.25})]),s("leg",[.1,.08,.04],[ce([0,0,0],[0,-.06,.02],.022,.022,"#f3a02c"),Q([0,-.07,.06],[.055,.02,.08],"#f3a02c")]),Bh(r,a,[0,-.02,.25],.075,.13)}})},wood(){let i="#2d3f55",t="#fff3df",e="#e8432f",n=[Q([0,.42,0],[.27,.38,.27],i),Q([0,.36,.1],[.2,.3,.2],t,.05,{ck:3}),ce([0,.2,-.2],[0,-.02,-.34],.08,.03,i,.1)],s=[Q([0,0,0],[.23,.23,.24],i),Q([.13,-.05,.1],[.11,.1,.12],t,.05,{ck:3}),Q([-.13,-.05,.1],[.11,.1,.12],t,.05,{ck:3}),ce([0,.15,.06],[0,.34,-.1],.1,.02,e,.06,{ck:3}),ce([0,.2,-.06],[0,.26,-.26],.08,.02,e,.06,{ck:3})];return mi({name:"wood",h:1.05,body:n,head:s,headAt:[0,.92,.05],headPaint:pi(s,[.8,-.42,.62],.07),face:{eye:[.52,.1,.85],er:.045},bodyPaint:(r,o,a,c)=>{},limbs(r,o,a,c){r("wing",[.23,.56,0],[Q([.05,-.14,-.04],[.05,.23,.13],i,.04,{rz:.18}),Q([.09,-.12,-.02],[.025,.05,.08],t,.02,{ck:4}),Q([.075,-.22,-.03],[.025,.035,.07],t,.02,{ck:4})]),r("leg",[.09,.1,.05],[ce([0,0,0],[0,-.07,.02],.024,.024,"#c98a4a"),Q([0,-.08,.06],[.05,.02,.08],"#c98a4a")]),Bh(o,c,[0,-.01,.22],.055,.27,"#e9b64c")}})},owl(){let i="#9a7bb8",t="#fbeede",e="#7a5a9c",n=[Q([0,.42,0],[.36,.42,.33],i),Q([0,.36,.1],[.27,.33,.27],t,.06,{ck:3})],s=[Q([0,0,0],[.35,.29,.29],i),Q([.13,-.01,.13],[.17,.17,.15],t,.05,{ck:4}),Q([-.13,-.01,.13],[.17,.17,.15],t,.05,{ck:4}),ce([.2,.18,.02],[.31,.4,-.02],.09,.015,e,.06,{ck:2}),ce([-.2,.18,.02],[-.31,.4,-.02],.09,.015,e,.06,{ck:2})];return mi({name:"owl",h:1.15,body:n,head:s,headAt:[0,.93,.04],headPaint:pi(s,[.72,-.38,.72],.08),bodyPaint:(r,o,a,c)=>{if(a>.12){let l=Math.sin(o*34)*Math.cos(r*26+Math.floor(o*5.4)%2*1.57);Je(c,"#d9b9d8",ie(.25,.7,l)*.7*ie(.12,.2,a))}},face:{eye:[.47,.02,.9],er:.075},limbs(r,o,a,c){r("wing",[.33,.58,0],[Q([.04,-.18,-.02],[.06,.28,.16],e,.04,{rz:.14})]),r("leg",[.12,.06,.12],[Q([0,-.03,.05],[.07,.035,.1],"#f3a02c")]),Bh(o,c,[0,-.07,.27],.05,.08,"#f3a02c",.5)}})},frog(){let i="#6cc24a",t="#f4f7c9",e=[Q([0,.32,0],[.36,.33,.31],i),Q([0,.27,.1],[.28,.27,.24],t,.05,{ck:3})],n=[Q([0,0,0],[.4,.27,.31],i),Q([0,-.12,.07],[.33,.14,.25],t,.04,{ck:4}),Q([.21,.22,.06],[.125,.13,.12],i,.07),Q([-.21,.22,.06],[.125,.13,.12],i,.07)],s=mi({name:"frog",h:.95,mat:Ca().skin,body:e,head:n,headAt:[0,.7,.05],headPaint:pi(n,[.85,-.22,.6],.09,"#ff9d7a",.7),face:{eye:[.21,.235,.19],er:.078,mouth:[0,-.22,1],mr:.11},limbs(r,o,a){r("arm",[.3,.42,.08],[ce([0,0,0],[.1,-.22,.06],.065,.05,i),Q([.11,-.26,.09],[.07,.045,.075],"#8fd66b",.04)]),r("leg",[.24,.14,.04],[Q([.08,.02,-.02],[.16,.15,.2],i),Q([.13,-.1,.16],[.12,.045,.17],"#8fd66b",.05)]);let c=An(Jr(),he({vc:!1,color:"#fbf6cf",key:"plain",fuzz:.1}),[0,.5,.22]);c.scale.setScalar(.01),o.q.add(c),o.throat=c}});return s.head.eyes.forEach((r,o)=>{r.position.set(o?.215:-.215,.235,.165),r.quaternion.setFromUnitVectors(new L(0,0,1),new L(o?.22:-.22,.06,1).normalize()),s.head.joy[o].position.copy(r.position).add(new L(0,0,.03)),s.head.joy[o].quaternion.copy(r.quaternion)}),s},acorn(){let i="#d9793a",t="#ffeccf",e="#b85a26",n=[Q([0,.35,0],[.25,.34,.24],i),Q([0,.33,.1],[.18,.27,.18],t,.05,{ck:3})],s=[Q([0,0,0],[.29,.25,.26],i),Q([.12,-.09,.1],[.15,.12,.15],t,.05,{ck:3}),Q([-.12,-.09,.1],[.15,.12,.15],t,.05,{ck:3}),ce([.17,.16,-.02],[.23,.36,-.03],.085,.03,e,.05,{ck:2}),ce([-.17,.16,-.02],[-.23,.36,-.03],.085,.03,e,.05,{ck:2})];return mi({name:"acorn",h:1,body:n,head:s,headAt:[0,.84,.05],headPaint:pi(s,[.8,-.35,.62],.085),face:{eye:[.52,.06,.85],er:.058,nose:[0,-.12,1],nr:.035,mouth:[0,-.36,1],mr:.045},limbs(r,o,a){r("arm",[.2,.52,.08],[ce([0,0,0],[.05,-.17,.1],.06,.05,i)]),r("leg",[.14,.1,.06],[Q([.02,.02,0],[.11,.12,.15],i),Q([.02,-.07,.1],[.075,.035,.12],e,.05)]);let c=["#c4652c","#e58c48"],l=[ce([0,0,0],[0,.1,-.26],.08,.15,e,.1),ce([0,.1,-.26],[0,.52,-.36],.15,.23,i,.12),Q([0,.82,-.27],[.19,.23,.22],i,.16),Q([0,.92,-.08],[.12,.12,.13],"#f0a765",.14)];o.tail=mr(o.q,[0,.16,-.14],Ln(l,.05,(h,u,f,d)=>Je(d,"#f3b67c",ie(.05,.16,Math.abs(h))*0+ie(.7,1,u)*.3)),a.fur)}})},leaf(){let i="#ffe9cc",t="#8a6148",e=[Q([0,.31,0],[.31,.32,.31],i),Q([0,.37,-.1],[.33,.35,.3],t,.04,{ck:5})],n=[Q([0,0,0],[.27,.235,.25],i),ce([0,-.05,.16],[0,-.045,.33],.115,.05,i,.08),Q([0,.07,-.09],[.3,.27,.25],t,.03,{ck:5}),Q([.2,.14,.06],[.07,.075,.045],"#c89878",.03),Q([-.2,.14,.06],[.07,.075,.045],"#c89878",.03)];return mi({name:"leaf",h:.85,body:e,head:n,headAt:[0,.67,.08],headPaint:pi(n,[.68,-.28,.75],.08),face:{eye:[.42,.04,.9],er:.052,nose:[0,-.11,1],nr:.04,mouth:[0,-.5,1],mr:.045},limbs(s,r,o,a){s("arm",[.24,.4,.13],[ce([0,0,0],[.04,-.12,.1],.055,.05,i)]),s("leg",[.14,.07,.1],[Q([0,-.02,.05],[.08,.055,.12],"#e8c39c")]);let c=Ps("spine",()=>{let h=new Gr(.045,.24,5,1);return h.translate(0,.1,0),kx(h,(u,f)=>f>.1?"#e9cda4":"#6d4a38")}),l=(h,u,f,d,m)=>{let x=new is(c,he({key:"spine",fuzz:.1}),d),g=new ae,p=new nn,_=0;for(let v=0;v<d*3&&_<d;v++){let y=1-(v+.5)/(d*1.5)*2,T=v*2.39996,E=Math.sqrt(Math.max(0,1-y*y)),C=new L(Math.cos(T)*E,y,Math.sin(T)*E);if(!m(C))continue;p.setFromUnitVectors(new L(0,1,0),C.clone().add(new L(0,.1,-.35)).normalize());let I=.8+v*7%5*.09;g.compose(new L(u[0]+C.x*f[0],u[1]+C.y*f[1],u[2]+C.z*f[2]),p,new L(I,I,I)),x.setMatrixAt(_++,g)}x.count=_,x.castShadow=!0,x.receiveShadow=!0,h.add(x)};l(r.q,[0,.37,-.1],[.3,.32,.27],90,h=>h.z<.25&&h.y>-.6),l(a,[0,.07,-.09],[.27,.24,.22],70,h=>h.z<.42&&h.y>-.3)}})},drop(){let i="#8a6550",t="#f6dfc2",e=[Q([0,.4,0],[.26,.42,.24],i),Q([0,.38,.1],[.18,.35,.17],t,.06,{ck:3})],n=[Q([0,0,0],[.29,.23,.25],i),Q([.08,-.08,.15],[.12,.095,.13],t,.05,{ck:3}),Q([-.08,-.08,.15],[.12,.095,.13],t,.05,{ck:3}),Q([.23,.13,-.02],[.07,.07,.045],"#76523f",.03),Q([-.23,.13,-.02],[.07,.07,.045],"#76523f",.03)];return mi({name:"drop",h:1.1,body:e,head:n,headAt:[0,.97,.05],headPaint:pi(n,[.78,-.25,.66],.08),face:{eye:[.5,.16,.86],er:.05,nose:[0,.02,1],nr:.055,mouth:[0,-.42,1],mr:.05},limbs(s,r,o,a){s("arm",[.2,.62,.07],[ce([0,0,0],[.07,-.24,.08],.065,.055,i)]),s("leg",[.13,.08,.05],[Q([.02,0,.02],[.1,.1,.12],i),Q([.03,-.05,.12],[.085,.03,.12],"#76523f",.05)]),r.tail=mr(r.q,[0,.14,-.16],Ln([ce([0,0,0],[0,-.05,-.32],.12,.07,i),ce([0,-.05,-.32],[0,.06,-.56],.07,.03,"#76523f")],.045),o.fur);let c=Ps("wk",()=>new si(.005,.003,.2,4));for(let l of[-1,1])for(let h=0;h<3;h++){let u=An(c,o.white,[l*.25,-.09+h*.025-.02,.2]);u.rotation.set(0,l*.5,1.57+l*(h-1)*.16),u.castShadow=!1,a.add(u)}}})},bell(){let i="#fff0e6",t="#ffb3b8",e=[Q([0,.36,0],[.27,.35,.26],i),Q([0,.23,-.26],[.12,.12,.12],"#ffffff",.05)],n=[Q([0,0,0],[.3,.265,.27],i),Q([.09,-.09,.15],[.12,.09,.12],"#ffffff",.06),Q([-.09,-.09,.15],[.12,.09,.12],"#ffffff",.06)];return mi({name:"bell",h:1.05,body:e,head:n,headAt:[0,.87,.04],headPaint:pi(n,[.76,-.28,.7],.095,"#ff9aa0",.85),bodyPaint:(s,r,o,a)=>Je(a,"#ffe0d6",ie(.35,.05,r)*.5),face:{eye:[.52,.06,.86],er:.062,nose:[0,-.1,1],nr:.034,mouth:[0,-.36,1],mr:.045},limbs(s,r,o,a){s("arm",[.21,.54,.09],[ce([0,0,0],[.05,-.18,.1],.065,.058,i)]),s("leg",[.14,.1,.07],[Q([.02,.02,-.02],[.12,.12,.15],i),Q([.02,-.06,.13],[.08,.045,.16],i,.05)]),r.ears=[-1,1].map(c=>{let l=[ce([0,0,0],[.06*c,.5,-.03],.085,.075,i),ce([.005*c,.06,.07],[.06*c,.46,.035],.045,.042,t,.02,{ck:5})],h=mr(a,[.12*c,.2,-.02],Ln(l,.038),o.fur);return h.userData.s=c,h})}})},bear(){let i="#a8683c",t="#f7ddb4",e="#8a5230",n=[Q([0,.95,0],[.92,.95,.82],i,.1),Q([0,.86,.3],[.68,.74,.58],t,.1,{ck:4})],s=[Q([0,0,0],[.72,.62,.6],i),Q([.52,.48,-.02],[.23,.23,.14],i,.08),Q([-.52,.48,-.02],[.23,.23,.14],i,.08),Q([.52,.48,.1],[.14,.14,.07],"#e7a877",.02,{ck:5}),Q([-.52,.48,.1],[.14,.14,.07],"#e7a877",.02,{ck:5}),Q([0,-.14,.5],[.32,.24,.24],t,.08,{ck:4})];return mi({name:"bear",h:2.7,cell:.11,hcell:.09,lcell:.085,body:n,head:s,headAt:[0,2.12,.16],headPaint:pi(s,[.78,-.2,.66],.2,"#ff9a72",.6),face:{eye:[.42,.14,.9],er:.075,nose:[0,-.02,1],nr:.1,mouth:[0,-.36,1],mr:.1},limbs(r,o,a,c){r("arm",[.78,1.42,.12],[ce([0,0,0],[.22,-.56,.2],.25,.21,i,.1),Q([.24,-.64,.24],[.23,.2,.22],e,.08)]),r("leg",[.5,.28,.42],[ce([0,0,-.1],[.12,-.04,.42],.27,.25,i,.1),Q([.13,.02,.62],[.24,.27,.13],e,.08),Q([.13,.02,.73],[.13,.14,.05],"#e7a877",.03,{ck:5})]);let l=An(Ps("bub",()=>new bn(1,24,18)),cn({transparent:!0,v:"varying vec3 n,v; void main(){ vec4 w=modelMatrix*vec4(position,1.); n=normalize(mat3(modelMatrix)*normal); v=normalize(cameraPosition-w.xyz); gl_Position=projectionMatrix*viewMatrix*w; }",f:`varying vec3 n,v; void main(){ float f=pow(1.-abs(dot(n,v)),2.); float h=smoothstep(.93,.97,dot(normalize(n),normalize(v+vec3(-.5,.8,0.)))); vec3 c=mix(vec3(.7,.93,1.),vec3(1.,.82,.95),n.y*.5+.5); gl_FragColor=vec4(c+h,clamp(.16+f*.75+h,0.,1.));
#include <colorspace_fragment>
}`}),[.2,-.2,.72]);l.castShadow=l.receiveShadow=!1,l.scale.setScalar(.001),c.add(l),o.bubble=l}})},girl(){let i="#ffd9bd",t="#6b3f2a",e="#fff0d8",n="#e5482f",s=[ce([0,.62,0],[0,.3,0],.13,.27,"#f6b93b",.08),Q([0,.24,0],[.3,.06,.29],"#fff0d8",.05,{ck:5}),ce([0,.66,0],[0,.62,0],.15,.17,"#fff0d8",.05,{ck:5})],r=[Q([0,0,0],[.285,.265,.265],i),Q([0,.06,-.07],[.315,.28,.27],t,.03,{ck:6}),Q([0,.2,.1],[.27,.1,.2],t,.04,{ck:6}),Q([.255,-.05,.06],[.055,.17,.1],t,.04,{ck:6}),Q([-.255,-.05,.06],[.055,.17,.1],t,.04,{ck:6}),Q([0,-.055,.262],[.022,.018,.02],"#ffc7a8",.03)];return mi({name:"girl",h:1.35,mat:Ca().skin,body:s,head:r,cell:.032,hcell:.028,lcell:.03,headAt:[0,.94,.02],headPaint:pi(r,[.62,-.3,.75],.085,"#ff8d86",.8),face:{eye:[.4,-.05,.92],er:.047,mouth:[0,-.42,1],mr:.045},limbs(o,a,c,l){o("arm",[.15,.62,.02],[ce([0,0,0],[.13,-.17,.05],.06,.07,"#f6b93b"),Q([.145,-.2,.06],[.05,.05,.05],i,.02,{ck:5})]),o("leg",[.1,.26,0],[ce([0,0,0],[0,-.12,0],.055,.05,i),ce([0,-.13,0],[0,-.19,.005],.075,.075,"#d8432f",.03,{ck:6}),Q([0,-.22,.05],[.08,.05,.12],"#d8432f",.05)]);let h=[Q([0,.1,0],[.44,.27,.43],n,.05),Q([0,-.06,0],[.4,.13,.39],e,.05,{ck:5})],u=[[0,1,.15,.1],[.7,.62,.5,.085],[-.72,.6,.42,.09],[.05,.55,.95,.075],[-.35,.75,-.6,.09],[.55,.7,-.55,.08],[-.95,.32,-.1,.06],[.98,.3,.05,.065]].map(([y,T,E,C])=>[ur(h,[0,.1,0],[y,T,E]),C]),f=(y,T)=>wn(y,(E,C,I)=>{let b=kt(T).slice(),M=.72+.28*ie(-.12,.16,C);return b.map(R=>R*M)}),d=(y,T,E)=>new bn(1,T,E).scale(...y),m=new nn,x=new L(0,0,1),g=mr(l,[0,.25,-.03],di([f(d([.44,.27,.43],40,26).translate(0,.1,0),n),f(d([.405,.125,.395],36,14).translate(0,-.055,0),e),...u.map(([y,T])=>{let E=new L(y[0]/.1936,(y[1]-.1)/.0729,y[2]/.1849).normalize();return f(d([T*1.02,T*.92,T*.26],18,10).applyQuaternion(m.setFromUnitVectors(x,E)).translate(y[0],y[1],y[2]),"#fff6e6")})]),c.skin);g.rotation.x=-.13,a.hat=g;for(let y of[-1,1]){let T=mr(l,[.25*y,-.16,-.02],Ln([Q([.03*y,-.03,0],[.065,.075,.065],t,.02),Q([.045*y,-.13,.005],[.06,.07,.06],t,.02),Q([.055*y,-.21,.01],[.035,.035,.035],"#e5482f",.01,{ck:6}),Q([.06*y,-.27,.01],[.045,.05,.045],t,.02)],.03),c.skin);T.userData.s=y,(a.braids=a.braids||[]).push(T)}let p=new Me;p.position.set(.15,-.2,.08);let _=An(Ps("stick",()=>new si(.012,.02,.42,6).translate(0,.21,0)),he({vc:!1,color:"#8a5a34",key:"plain",fuzz:.1}));p.add(_);let v=An(Jr(),he({vc:!1,color:"#ffe48a",key:"tip",post:"outgoingLight=mix(outgoingLight,vec3(1.,.86,.42),.65);"}),[0,.45,0]);v.scale.setScalar(.045),p.add(v),p.rotation.set(1.1,0,-.35),a.parts.arm[1].add(p),a.wand=p,a.tip=v}})}};function kx(i,t){let e=i.attributes.position,n=new Float32Array(e.count*3);for(let s=0;s<e.count;s++)n.set(kt(t(e.getX(s),e.getY(s),e.getZ(s))),s*3);return i.setAttribute("color",new jt(n,3)),i}function Bh(i,t,e,n,s,r="#f3a02c",o=0){let a=Ps("bk"+n+s,()=>{let f=new Gr(n,s,10);return f.rotateX(Math.PI/2),f.translate(0,0,s/2),f.scale(1,.62,1),f}),c=he({vc:!1,color:r,key:"plain",fuzz:.1}),l=new Me;l.position.set(...e),l.rotation.x=o;let h=An(a,c),u=An(a,c);u.scale.set(.86,.7,.8),h.position.y=n*.12,u.position.y=-n*.2,l.add(h,u),t.add(l),i.beak=[h,u,l]}var Se=["wood","leaf","frog","acorn","drop","bird","bell","owl"],Oi=[0,4,7],ai=[7,11,2],ki=[9,0,4],Vh=[4,7,11],gi=[5,9,0],gr=[2,5,9];var Pt=(i,t)=>({pc:i,bass:t}),zx=[[[0,76,2],[2,76,1],[3,77,1],[4,79,2],[6,72,2]],[[0,74,2],[2,74,1],[3,76,1],[4,74,2],[6,67,2]],[[0,72,2],[2,72,1],[3,74,1],[4,76,2],[6,69,2]],[[0,71,2],[2,72,1],[3,71,1],[4,67,4]],[[0,69,2],[2,72,1],[3,69,1],[4,77,2],[6,76,2]],[[0,76,2],[2,74,1],[3,72,1],[4,79,4]],[[0,81,2],[2,79,1],[3,77,1],[4,76,2],[6,74,2]],[[0,74,2],[2,76,1],[3,74,1],[4,71,4]]],Bx=[[[0,72,3],[3,74,1],[4,76,4]],[[0,79,3],[3,76,1],[4,72,4]],[[0,72,3],[3,69,1],[4,69,2],[6,72,2]],[[0,74,6],[6,71,2]],[[0,72,3],[3,74,1],[4,76,2],[6,79,2]],[[0,81,3],[3,79,1],[4,76,4]],[[0,77,2],[2,76,1],[3,74,1],[4,72,2],[6,69,2]],[[0,71,2],[2,74,2],[4,74,4]]],Vx=[[[0,76,4],[4,72,2],[6,74,2]],[[0,76,4],[4,81,4]],[[0,79,4],[4,76,2],[6,72,2]],[[0,74,6],[6,72,2]],[[0,69,4],[4,72,2],[6,76,2]],[[0,77,3],[3,76,1],[4,72,4]],[[0,74,2],[2,77,2],[4,81,2],[6,77,2]],[[0,79,4],[4,74,4]]],as=[{bpm:108,swing:.6,key:0,theme:zx,prog:[Pt(Oi,48),Pt(ai,47),Pt(ki,45),Pt(Vh,43),Pt(gi,41),Pt(Oi,40),Pt(gr,38),Pt(ai,43)],mid:[Pt(ki,45),Pt(Vh,43),Pt(gi,41),Pt(Oi,48),Pt(gr,38),Pt(ki,45),Pt(gi,41),Pt(ai,43)]},{bpm:100,swing:.62,key:-3,theme:Bx,prog:[Pt(ki,45),Pt(Oi,48),Pt(gi,41),Pt(ai,43),Pt(ki,45),Pt(Oi,40),Pt(gr,38),Pt(ai,43)],mid:[Pt(gi,41),Pt(ai,43),Pt(Vh,40),Pt(ki,45),Pt(gi,41),Pt(Oi,40),Pt(gr,38),Pt(ai,43)]},{bpm:92,swing:.56,key:2,theme:Vx,prog:[Pt(Oi,48),Pt(ki,45),Pt(Oi,48),Pt(ai,47),Pt(gi,41),Pt(gi,41),Pt(gr,38),Pt(ai,43)],mid:[Pt(ki,45),Pt(gi,41),Pt(Oi,48),Pt(ai,43),Pt(ki,45),Pt(gi,41),Pt(gr,38),Pt(ai,43)]}],td=[0,2,4,7,9],Kr=[...Array(16).keys()],hn={wood:{lanes:[79,84,88],fixed:!0,steps:Kr,min:5,max:9,gain:.72,send:.2,call:.5,tpl:[[0,3,4,6,8,11,12,14],[2,3,6,10,11,14],[0,2,3,6,10,12,13,14]]},leaf:{lanes:[0,1,1],fixed:!0,steps:Kr,min:5,max:9,gain:.6,send:.1,call:.55,tpl:[[2,6,10,14,15],[1,2,6,9,10,14],[2,3,6,10,11,14]]},frog:{bass:!0,lanes:[0,1,2],steps:[0,3,4,6,7,8,11,12,14,15],min:4,max:6,gain:.34,send:.1,call:.55,must:[0,8],tpl:[[0,4,8,12],[0,3,6,8,12],[0,6,8,11,14]]},acorn:{lanes:[64,67,72,76,79],steps:Kr,min:5,max:8,gain:.62,send:.16,call:.5,tpl:[[0,2,3,6,8,10,11,14],[0,3,4,7,8,11,12],[2,4,6,10,12,13]]},drop:{lanes:[76,79,84,88,91],steps:Kr,min:4,max:8,gain:.52,send:.34,call:.5,tpl:[[1,3,5,9,11,13],[3,5,7,11,13],[1,2,7,9,10,15]]},bird:{lanes:[86,88,91,93,98],steps:Kr,min:3,max:7,gain:.2,send:.36,call:.4,sing:3,tpl:[[0,2,3,4],[4,6,7,8],[0,3,6,12,14]]},bell:{lanes:[84,88,91,96,100],steps:[0,2,3,4,6,7,8,10,11,12,14,15],min:3,max:6,gain:.36,send:.42,call:.4,tpl:[[4,7,12,14],[2,6,10,14],[7,8,15]]},owl:{lanes:[57,60,64,67,72],steps:[0,2,4,6,8,10,12,14],min:2,max:4,gain:.2,send:.34,call:.5,sing:6,tpl:[[0,4,8],[4,12],[0,6,8,14]]}};function Xe(i,t,e){let n=i,s=99;for(let r=-6;r<=6;r++){let o=((i+r)%12+12)%12;(t.pc.includes(o)||e&&td.includes(o))&&Math.abs(r)+(r<0?.1:0)<s&&(s=Math.abs(r)+(r<0?.1:0),n=i+r)}return n}function ed(i,t,e,n,s="mix"){let r=hn[i],o=Math.max(0,Math.min(r.lanes.length-1,t));if(r.fixed)return r.lanes[o];if(r.bass){let a=e.bass+12,c=a+(e.pc.includes((a+7)%12)?7:e.pc.includes((a+8)%12)?8:9);return[a,c,a+12][o]-(a>57&&o===2?12:0)}return s==="penta"?Xe(r.lanes[o],{pc:td},0):s==="chroma"?r.lanes[o]+[0,1,-1,2,-2][(n*7+o)%5]:Xe(r.lanes[o],e,s==="mix"&&n%2===1)}function Hh(i,t,e){let n=hn[i].steps,s=-1,r=99;for(let o of n){if(e&&e.has(o))continue;let a=Math.abs(o-t);a=Math.min(a,16-a),a<r&&(r=a,s=o)}return s}function nd(i,t,e=0){let n=hn[i],s=new Map(t),r=[...s.keys()],o=r.length?r.reduce((f,d)=>f+s.get(d),0)/r.length:1,a=n.tpl[e%n.tpl.length],c=-1;r.length&&n.tpl.forEach((f,d)=>{let m=r.filter(x=>f.includes(x)).length*2+(d+e)%n.tpl.length*.1;m>c&&(c=m,a=f)});let l=n.lanes.length-1,h=[0,1,2,1,0,-1,1,0],u=f=>{if(s.has(f))return;let d=n.steps.indexOf(f);s.set(f,Math.max(0,Math.min(l,Math.round(o+(n.bass?f%8?1:-9:h[(d+e)%8])))))};for(let f of n.must||[])s.has(f)||s.set(f,0);for(let f of a)s.size<n.min&&u(f);for(let f of n.steps)s.size<n.min&&!s.has((f+15)%16)&&u(f);return s}var Pa={bird:"#5fc0ff",wood:"#ff6a4d",owl:"#bd93ff",frog:"#86e84f",acorn:"#ffa23a",leaf:"#ffd34a",drop:"#4fe6dc",bell:"#ff98cf",bear:"#ffb066",girl:"#fff0b0"},id={},zi=i=>id[i]||(id[i]=new vt(Pa[i]||i)),jr=`
#include <tonemapping_fragment>
#include <colorspace_fragment>
`,Qr=class{constructor(t,e,n){this.n=e,this.i=0,this.a={},this.lo=1e9,this.hi=-1;for(let[s,r]of Object.entries(n)){let o=t.isInstancedBufferGeometry?new ns(new Float32Array(e*r),r):new jt(new Float32Array(e*r),r);o.setUsage(lr),t.setAttribute(s,o),this.a[s]=o}this.a.tm.array.fill(-99)}put(t){let e=this.i;this.i=(e+1)%this.n;for(let n in t){let s=this.a[n];for(let r=0;r<s.itemSize;r++)s.array[e*s.itemSize+r]=t[n][r]}this.lo=Math.min(this.lo,e),this.hi=Math.max(this.hi,e)}flush(){if(!(this.hi<0)){for(let t in this.a){let e=this.a[t];e.clearUpdateRanges(),e.addUpdateRange(this.lo*e.itemSize,(this.hi-this.lo+1)*e.itemSize),e.needsUpdate=!0}this.lo=1e9,this.hi=-1}}},Ra=class{constructor(t){let e=new Jt;this.sp=new Qr(e,900,{position:3,vel:3,tm:4,col:3}),this.uS={uS:{value:800}};let n=new Es(e,cn({transparent:!0,add:!0,uniforms:this.uS,v:"attribute vec3 vel,col; attribute vec4 tm; varying vec3 c; varying float k; uniform float uS; void main(){ float a=uT-tm.x, u=a/tm.y; c=col; k=0.; if(u<0.||u>1.){ gl_Position=vec4(2.,2.,2.,1.); gl_PointSize=0.; return; } float dr=(1.-exp(-a*2.2))/2.2; vec3 q=position+vel*dr+vec3(sin(a*3.+position.x*9.)*.08*u,-.5*tm.w*a*a,cos(a*2.6+position.z*7.)*.08*u); k=smoothstep(0.,.08,u)*pow(1.-u,1.3); vec4 m=viewMatrix*vec4(q,1.); gl_Position=projectionMatrix*m; gl_PointSize=min(tm.z*(.55+.45*k)*uS/-m.z,220.); }",f:`varying vec3 c; varying float k; void main(){ vec2 q=gl_PointCoord*2.-1.; float d=length(q); if(d>1.) discard; float g=pow(1.-d,2.6)*.55+smoothstep(.34,.1,d); gl_FragColor=vec4(mix(c,vec3(1.),smoothstep(.3,.0,d)*.7)*g*k*1.25,1.);${jr}}`}));n.frustumCulled=!1,n.renderOrder=8,t.add(n);let s=new Wr,r=new es(1,1,1,2);s.index=r.index,s.setAttribute("position",r.attributes.position),s.setAttribute("uv",r.attributes.uv),s.instanceCount=420,this.bt=new Qr(s,420,{p0:3,vel:3,tm:4,col:3,ax:4});let o=new ue(s,cn({side:2,transparent:!1,v:"attribute vec3 p0,vel,col; attribute vec4 tm,ax; varying vec3 c; varying vec2 u_; varying vec3 w; varying float li,kd; void main(){ float a=uT-tm.x,u=a/tm.y; u_=uv; c=col; kd=ax.w; if(u<0.||u>1.){ gl_Position=vec4(2.,2.,2.,1.); return; } float dr=(1.-exp(-a*1.7))/1.7; vec3 q=p0+vel*dr; float fall=tm.w*(a-dr*.85); q+=vec3(sin(a*2.7+p0.x*8.),0.,cos(a*2.2+p0.z*6.))*.22*min(a,1.)*step(ax.w,1.5); q.y-=fall; vec3 s=position*vec3(.62,1.,1.); s.z+=.18*(.25-position.y*position.y); s*=tm.z*smoothstep(0.,.06,u)*smoothstep(1.,.82,u); float t=a*ax.x*4.+ax.y*6.; float ca=cos(t),sa=sin(t),cb=cos(t*.7+ax.z*6.),sb=sin(t*.7+ax.z*6.); s=vec3(s.x*ca-s.y*sa,s.x*sa+s.y*ca,s.z); s=vec3(s.x,s.y*cb-s.z*sb,s.y*sb+s.z*cb); li=.75+.25*sb; w=q+s; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }",f:`varying vec3 c; varying vec2 u_; varying vec3 w; varying float li,kd; void main(){ vec2 q=u_*2.-1.; float e=kd<.5?abs(q.x)-(1.-q.y*q.y)*(.72-.25*q.y):kd<1.5?length(q*vec2(1.05,1.)+vec2(0.,.15*q.x*q.x))-.95+(.35*smoothstep(.75,1.,q.y)*smoothstep(.25,0.,abs(q.x))):length(q)-.8; if(e>0.) discard; vec3 k=c*(uSunC*.75*li+mix(uSkyH,uSkyT,.4)*.6)*(1.-.25*smoothstep(-.25,0.,e)); k+=c*uStageC*uStage.w*.25+c*uStar*.12; gl_FragColor=vec4(air(k,w),1.);${jr}}`}));o.frustumCulled=!1,t.add(o);let a=new Wr,c=new es(2,2);a.index=c.index,a.setAttribute("position",c.attributes.position),a.instanceCount=56,this.rg=new Qr(a,56,{p0:3,tm:4,col:3});let l=new ue(a,cn({transparent:!0,add:!0,side:2,v:"attribute vec3 p0,col; attribute vec4 tm; varying vec3 c; varying vec2 q; varying float u,th; void main(){ u=(uT-tm.x)/tm.y; q=position.xy; c=col; th=tm.w>1.5?.42:1.; if(u<0.||u>1.){ gl_Position=vec4(2.,2.,2.,1.); return; } float s=tm.z*(1.-pow(1.-u,2.2)); vec4 m; if(tm.w>.5&&tm.w<1.5){ m=viewMatrix*vec4(p0+vec3(position.x,0.,-position.y)*s,1.); } else { m=viewMatrix*vec4(p0,1.); m.xy+=position.xy*s; } gl_Position=projectionMatrix*m; }",f:`varying vec3 c; varying vec2 q; varying float u,th; void main(){ float d=length(q); float w=mix(.16,.03,u)*th; float g=smoothstep(w,0.,abs(d-(1.-w)))+.10*th*smoothstep(1.,.2,d)*(1.-u); if(d>1.) discard; gl_FragColor=vec4(c*g*pow(1.-u,1.2)*.95,1.);${jr}}`}));l.frustumCulled=!1,l.renderOrder=7,t.add(l);let h=new Jt,u=150,f=new Float32Array(u*3);for(let m=0;m<u*3;m++)f[m]=Math.random();h.setAttribute("position",new jt(f,3)),this.uF={uS:this.uS.uS,uC:{value:new L}};let d=new Es(h,cn({transparent:!0,add:!0,uniforms:this.uF,v:"varying float k; varying float s_; uniform float uS; uniform vec3 uC; void main(){ vec3 s=position; float t=uT*.12; vec3 q=vec3(s.x*26.-13.,s.y*4.5+.25,s.z*22.-11.); q+=vec3(sin(t*(1.+s.y)*5.+s.z*30.),sin(t*(1.+s.x)*4.+s.x*40.)*.6,cos(t*(1.+s.z)*4.+s.y*30.))*1.1; q.xz=mod(q.xz-uC.xz+13.,26.)-13.+uC.xz; q.y+=uC.y; s_=s.x; float bl=.5+.5*sin(uT*(1.2+s.x*2.)+s.y*40.); k=mix(.16*uSunC.g,pow(bl,2.)*1.25,uStar)*mix(step(s.z,.5),1.,uStar); vec4 m=viewMatrix*vec4(q,1.); gl_Position=projectionMatrix*m; gl_PointSize=min(mix(.09,.34,uStar)*uS/-m.z,60.); }",f:`varying float k,s_; void main(){ float d=length(gl_PointCoord*2.-1.); if(d>1.) discard; gl_FragColor=vec4(mix(vec3(1.,.95,.75),mix(vec3(.85,1.,.35),vec3(1.,.8,.35),s_),uStar)*k*(pow(1.-d,2.4)*.6+smoothstep(.25,.05,d)),1.);${jr}}`}));d.frustumCulled=!1,d.renderOrder=6,t.add(d),this.fly=[]}spark(t,e,n=8,s={}){let r=Ut.uT.value,o=e.isColor?e:zi(e),a=s.speed??1.6;for(let c=0;c<n;c++){let l=Math.random()*6.283,h=Math.random()*2-1,u=Math.sqrt(1-h*h),f=a*(.35+Math.random()*.8);this.sp.put({position:[t.x,t.y,t.z],vel:[Math.cos(l)*u*f+(s.dx||0),h*f+(s.up||0),Math.sin(l)*u*f],tm:[r+(s.delay||0)*Math.random(),(s.life||.9)*(.6+Math.random()*.7),(s.size||.28)*(.5+Math.random()*.8),s.grav??.6],col:[o.r,o.g,o.b]})}}bits(t,e,n,s={}){let r=Ut.uT.value,o=s.speed??2;for(let a=0;a<n;a++){let c=zi(e[Math.random()*e.length|0]),l=Math.random()*6.283,h=o*(.4+Math.random()*.8),u=Math.random(),f=s.spread||0;this.bt.put({p0:[t.x+(Math.random()-.5)*f,t.y+(Math.random()-.5)*f*(s.sy??.4),t.z+(Math.random()-.5)*f],vel:[Math.cos(l)*h*(s.side??.7),(s.up??1.6)*(.5+u),Math.sin(l)*h*(s.side??.7)],tm:[r+Math.random()*(s.delay||0),(s.life||1.8)*(.7+Math.random()*.6),(s.size||.17)*(.7+Math.random()*.6),s.grav??1.1],col:[c.r,c.g,c.b],ax:[.5+Math.random(),Math.random(),Math.random(),s.kind??0]})}}ring(t,e,n=1.4,s={}){let r=e.isColor?e:zi(e),o=s.a??1;this.rg.put({p0:[t.x,t.y,t.z],tm:[Ut.uT.value+(s.delay||0),s.life||.9,n,s.flat?1:s.thin?2:0],col:[r.r*o,r.g*o,r.b*o]})}toss(t,e,n,s,r,o=3){this.fly.push({a:t.clone(),to:e,c:zi(n),t:0,dur:s,done:r,lift:o,e:0})}update(t){this.fly=this.fly.filter(e=>{e.t+=t;let n=Math.min(1,e.t/e.dur),s=e.to(),r=n*n*(3-2*n);if(cs.copy(e.a).lerp(s,r),cs.y+=Math.sin(Math.PI*r)*e.lift*(1-r*.5),e.e+=t,e.e>.016){e.e=0;let o=Ut.uT.value;this.sp.put({position:[cs.x,cs.y,cs.z],vel:[0,0,0],tm:[o-.05,.5,.62,.3],col:[e.c.r,e.c.g,e.c.b]}),this.sp.put({position:[cs.x,cs.y,cs.z],vel:[Math.random()-.5,Math.random()-.5,Math.random()-.5],tm:[o,.7,.2,.8],col:[e.c.r,e.c.g,e.c.b]})}return n>=1?(e.done&&e.done(s),!1):!0}),this.sp.flush(),this.bt.flush(),this.rg.flush()}},cs=new L,to=class{constructor(t){this.d=new Float32Array(512),this.tex=new As(this.d,16,8,vn,Jn),this.tex.magFilter=this.tex.minFilter=yn,this.on=new Float32Array(128),this.fl=new Float32Array(128),this.grow=0,this.u={S:{value:this.tex},uP:{value:0},uA:{value:0},uB:{value:.34},uR:{value:new Ot(.44,.075)},uC:{value:Se.map(e=>zi(e))},uL:{value:new Array(8).fill(0)}},this.m=new ue(new es(2.5,2.5),cn({transparent:!0,pre:!0,uniforms:this.u,v:"varying vec2 q; void main(){ q=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",f:`varying vec2 q; uniform sampler2D S; uniform float uP,uA,uB; uniform vec2 uR; uniform vec3 uC[8]; uniform float uL[8];
     void main(){ float r=length(q); if(r>1.25) discard; float a=atan(q.x,-q.y)/6.2831853; vec3 c=vec3(0.); float al=0.; float w=fwidth(r)*1.2+.0015;
      for(int i=0;i<8;i++){ float R_=uR.x+float(i)*uR.y; float d=abs(r-R_); if(d>uR.y) { c+=uC[i]*.012*smoothstep(.2,0.,d); continue; } float line=smoothstep(w,0.,d)*(.035+.30*uL[i]); float has=0.; float st=a*16.+uP; float s0=floor(st+.5); for(int k=-1;k<=1;k++){ float s=mod(s0+float(k),16.); vec4 v=texture2D(S,vec2((s+.5)/16.,(float(i)+.5)/8.)); has+=v.x*.2; if(v.x<=.001) continue; float da=(st-(s0+float(k)))/16.*6.2831853*r; float dd=length(vec2(da,r-R_)); float sz=.038*pow(uR.y/.075,.75)*v.x*(1.+v.y*.9); al=max(al,smoothstep(sz,sz*.6,dd)*.85); c+=uC[i]*(smoothstep(sz,sz*.6,dd)*(.95+v.y*1.4)+exp(-dd*dd/(sz*sz*4.))*(.12+v.y*1.3))+vec3(1.)*smoothstep(sz*.5,0.,dd)*(.18+v.y); } c+=uC[i]*line; }
      float bm=exp(-pow(a*6.2831853*r/.035,2.))*smoothstep(.34,.5,r)*smoothstep(1.12,.95,r); c+=vec3(1.,.9,.6)*bm*.22; c+=vec3(1.,.85,.5)*(smoothstep(w*1.4,0.,abs(r-1.045))*.20+exp(-pow((r-1.045)/.05,2.))*.05);
      float tk=abs(fract(a*16.+uP+.5)-.5); c+=vec3(1.,.9,.65)*smoothstep(.045,.0,tk)*smoothstep(.022,.0,abs(r-1.045))*.6; float disc=smoothstep(1.06,1.04,r)*smoothstep(uR.x-uR.y*1.6,uR.x-uR.y*.5,r); al=max(al,disc*uB); c+=vec3(.012,.040,.070)*disc*uB; gl_FragColor=vec4(c*uA,al*uA);${jr}}`})),this.m.renderOrder=5,this.m.frustumCulled=!1,t.add(this.m),this.m.position.set(0,7.2,0),this.m.scale.setScalar(2.5)}slot(t,e){let n=Se.indexOf(t);return()=>{let s=this.u.uR.value.x+n*this.u.uR.value.y,r=(e-this.u.uP.value)/16*6.2831853;return new L(Math.sin(r)*s,-Math.cos(r)*s,0).applyMatrix4(this.m.matrixWorld)}}set(t,e,n){this.on[Se.indexOf(t)*16+e]=n}sync(t,e){for(let n=0;n<16;n++)this.set(t,n,e.has(n)?1:0)}hit(t,e){let n=Se.indexOf(t)*16+e;this.on[n]&&(this.fl[n]=1)}clear(){this.on.fill(0)}update(t,e){this.u.uP.value=e%16;for(let n=0;n<128;n++)this.fl[n]*=Math.exp(-t*5.5),this.d[n*4]+=(this.on[n]-this.d[n*4])*Math.min(1,t*9),this.d[n*4+1]=this.fl[n];for(let n=0;n<8;n++){let s=0;for(let o=0;o<16;o++)s=Math.max(s,this.on[n*16+o]);let r=this.u.uL.value;r[n]+=(s-r[n])*Math.min(1,t*3)}this.tex.needsUpdate=!0}};var Kt=(i,t,e,n)=>{let s=new ue(i,t);return s.castShadow=s.receiveShadow=!0,e&&s.position.set(...e),n&&n.add(s),s},sd,Bi=()=>sd||(sd={solid:he({key:"solid",fuzz:.12}),leaf:he({leaf:1,double:1,sway:"(position.y*.1+.1)",key:"pleaf"}),bark:he({key:"pbark",frag:"diffuseColor.rgb*=.75+.5*texture2D(uNoise,vec2(vWP.x*.9+vWP.z*.9,vWP.y*.22)).g;"}),dark:he({vc:!1,color:"#2a1712",key:"pplain"}),petal:he({leaf:1,double:1,key:"petal",fuzz:.3}),glow:he({key:"pglow",leaf:1,double:1,fuzz:.35,post:"outgoingLight+=diffuseColor.rgb*(.10+uStar*.5);"})});function eo(i,t,e,n,s){let r=[],o=[],a=[],c=[],l=kt(i[0]),h=kt(i[1]),u=Math.min(.62,2.35/t);for(let x=0;x<t;x++){let g=x/t*6.283,p=Math.cos(g),_=Math.sin(g);for(let v=0;v<=6;v++)for(let y=-2;y<=2;y++){let T=v/6,E=y/2,C=e*u*Math.pow(Math.sin(Math.PI*Math.min(.93,.1+T*.84)),.62),I=e*(T*(1-.1*E*E*T)-(Math.abs(E)<.1&&v===6?.07:0)),b=n*e*(T*T*.6+E*E*.16*T)+x%2*.02;r.push(p*I-_*C*E,_*I+p*C*E,b),o.push(p*.4-_*E*.4,_*.4+p*E*.4,1);let M=Math.pow(T,.7)*(1-.15*(1-Math.abs(E)));for(let R=0;R<3;R++)a.push(h[R]+(l[R]-h[R])*M);if(v&&y>-2){let R=r.length/3-1;c.push(R,R-1,R-5,R-1,R-6,R-5)}}}let f=new Jt,d=(x,g)=>new jt(new Float32Array(x),g);f.setAttribute("position",d(r,3)),f.setAttribute("normal",d(o,3)),f.setAttribute("color",d(a,3)),f.setIndex(c);let m=wn(new bn(e*.2,10,8).scale(1,1,.7),(x,g,p)=>{let _=kt(s).slice();return Je(_,"#e8862c",ie(.1,-.1,p/e)),_});return m.translate(0,0,e*.06),di([f,m])}function Gh(i,t,e,n,s){let r=[],o=[],a=[],c=[],l=kt(n),h=kt(s);for(let d=0;d<=9;d++){let m=d/9,x=t*Math.sin(Math.PI*Math.pow(m*.92+.06,.62)),g=i*(m-e*.35*m*m),p=i*e*m*m;for(let _ of[-1,0,1]){r.push(x*_,g,p+(_?.22*x:0)),o.push(_*.4,.3,1);for(let v=0;v<3;v++)a.push((l[v]+(h[v]-l[v])*m)*(_?1:.8))}if(d)for(let _ of[0,1]){let v=d*3+_;c.push(v,v-3,v+1,v+1,v-3,v-2)}}let u=new Jt,f=(d,m)=>new jt(new Float32Array(d),m);return u.setAttribute("position",f(r,3)),u.setAttribute("normal",f(o,3)),u.setAttribute("color",f(a,3)),u.setIndex(c),u}var Hx={bird(i,t,e){let n=Bi(),s=[[-1.55,1.15,.45],[-.85,1.8,.55],[0,2.3,.6],[.9,2.7,.55],[1.75,3.2,.4]];Kt(Ve([[-2.3,0,-.2],[-2.15,.6,-.15],[-1.6,1.15,0],[-.8,1.75,.1],[.1,2.2,.1],[1,2.6,.1],[1.8,3.05,.1],[2.3,3.5,0]].map(([a,c,l])=>[a,c,l]),.24,.06,"#8a5c43","#5d3c2c",8,1.6),n.bark,null,i),Kt(Ve([[.1,2.2,.1],[.3,2.8,-.3],[.2,3.5,-.6]],.09,.04,"#8a5c43","#5d3c2c",6,1),n.bark,null,i),Kt(oi([[[.35,3.35,-.6],[1.25,.62,.7],300],[[-1.2,2.2,-.55],[.8,.5,.5],170],[[1.9,3.75,-.35],[.7,.45,.5],150],[[-2.35,.95,-.45],[.55,.45,.4],90]],.25,31,"#5aa63f","#d6ec68","#2a7040"),n.leaf,null,i);let r=eo(["#ff8fbe","#fff0f4"],6,.44,.75,"#ffcf4a");s.forEach((a,c)=>{let l=new Me;l.position.set(...a);let h=Kt(r,n.petal,null,l);h.scale.setScalar(1.12-c*.09),h.rotation.set(-.1,.1*(2-c),c*.5),i.add(l),t.push({o:l,m:h,kind:"flower"})});let o=eo(["#ffc1da","#fff6f0"],5,.17,.7,"#ffcf4a");return[[-2,1.35,.1],[-1.25,2.3,-.05],[.45,3.75,-.05],[.95,3.45,-.05],[2.1,3.95,.1],[-.3,3.1,-.1]].forEach((a,c)=>{Kt(o,n.petal,a,i).rotation.set(-.3,(c%3-1)*.5,c)}),{hide:[.42,2.28,-.32],up:.55,land:1,bits:["#ff9cc4","#ffd5e4","#fff3f6"],bk:1}},acorn(i,t,e){let n=Bi(),s=new si(.42,.46,4.4,18,1).rotateZ(Math.PI/2);Kt(wn(s,(o,a,c)=>{let l=Math.hypot(a,c);return Math.abs(o)>2.19?Math.sin(l*46)>.2?kt("#e3bb82"):kt("#cf9f63"):kt(Math.sin(Math.atan2(a,c)*9+o*1.3)>0?"#8c6040":"#7a5236")}),n.bark,[0,.42+e(0,.3),.3],i);for(let o of[-1,1])Kt(Ln([Q([0,.1,0],[.3,.2,.26],"#8f9288")],.07),n.solid,[o*1.75,e(o*1.75,.72),.75],i);Kt(oi([[[-.9,.7,-1.1],[1.2,.8,.7],420],[[1.2,.6,-1.15],[1.05,.75,.65],380],[[.1,.5,-1.4],[.9,.7,.5],240]],.24,33,"#3f8f3a","#bcd84c","#1d6138"),n.leaf,null,i);let r=Ln([Q([0,.3,0],[.27,.32,.27],"#d98a34"),ce([0,.02,0],[0,0,0],.05,.05,"#a5601f",.06),Q([0,.5,0],[.32,.15,.32],"#7a4a26",.02,{ck:5}),ce([0,.6,0],[.05,.74,0],.045,.035,"#6a3f20",.04)],.05,(o,a,c,l,h)=>{a<.42?Je(l,"#f5b95f",ie(.6,.95,h[0]*-.5+h[2]*.75)*.5):Je(l,"#5d371b",ie(.2,.8,Math.sin(Math.atan2(o,c)*9+a*30)*Math.sin(a*55))*.45)});for(let o=0;o<5;o++){let a=new Me,c=-1.6+o*.8;a.position.set(c,.83+e(0,.3),.36);let l=1.28-o*.13,h=Kt(r,n.solid,null,a);h.scale.setScalar(l),h.rotation.y=o,i.add(a),t.push({o:a,m:h,kind:"hop",cy:.35*l})}return{hide:[.15,e(0,-.7)-.05,-.62],up:.62,bits:["#e8a040","#b87a30","#ffd070"],bk:0}},frog(i,t,e){let n=Bi(),s=(o,a,c)=>{let l=new or(o,30,.25,5.8),h=l.attributes.position;for(let u=0;u<h.count;u++){let f=h.getX(u),d=h.getY(u),m=Math.hypot(f,d)/o;h.setZ(u,.1*m*m*m+.012*Math.sin(Math.atan2(d,f)*9))}return l.rotateX(-Math.PI/2),l.computeVertexNormals(),wn(l,(u,f,d)=>{let m=Math.atan2(d,u),x=Math.hypot(u,d)/o,g=kt(a).slice();return Je(g,c,x*.8),Je(g,"#e4f29a",ie(.86,1,Math.abs(Math.sin(m*5.5)))*.4*x),g})};[[-1.2,1.15,.82],[.22,1.5,.66],[1.42,.8,.52]].forEach(([o,a,c],l)=>{let h=new Me;h.position.set(o,-.1,a);let u=Kt(s(c,"#3fa04c","#8fd455"),Bi().petal,null,h);u.rotation.y=l*2+1;let f=Kt(eo(l===1?["#fff3f8","#ffc4de"]:["#ff9fc9","#fff0f6"],8,.2-l*.03,1.5,"#ffd24a"),n.petal,[c*.35,.1,-c*.3],u);f.rotation.x=-1.2,i.add(h),t.push({o:h,m:u,kind:"bob",cy:.1,flat:1})}),[[-1.9,-.2,.3],[1.9,-.5,.28],[.95,-1.3,.24]].forEach(([o,a,c])=>Kt(s(c,"#3b9448","#7cc650"),n.petal,[o,-.115,a],i));let r=Gh(1.5,.045,.25,"#3f8a45","#a8d860");for(let o=0;o<22;o++){let a=Math.PI*(.95+o/22*1.15),c=Kt(r,n.leaf,[Math.cos(a)*2.35,-.2,Math.sin(a)*2-.1],i);c.rotation.y=o*2.4,c.scale.setScalar(.6+o*7%5*.12)}return{hide:[.05,-.66,-.15],up:.42,bits:["#bdf6f2","#e9ffff"],water:1,bk:1}},wood(i,t,e){let n=Bi(),s=e(0,-.4);Kt(Ve([[0,-.2,0],[.05,.8,0],[-.05,1.8,0],[.05,2.9,0],[.02,3.9,0],[.12,4.5,0]],.82,.55,"#a4765a","#76503b",18,1.5),n.bark,[0,s,-.4],i);let r=Kt(Ve([[0,0,0],[.7,.5,.1],[1.35,1.15,.1],[1.7,1.9,0]],.17,.05,"#96694f","#6d4835",7,1),n.bark,[.35,s+2.7,-.35],i),o=Kt(Ve([[0,0,0],[-.6,.4,.1],[-1.1,1.1,0]],.15,.05,"#96694f","#6d4835",7,1),n.bark,[-.4,s+3.2,-.35],i);Kt(oi([[[2,5,-.35],[.85,.6,.7],230],[[-1.5,4.7,-.35],[.8,.6,.65],220],[[.2,5.1,-.4],[.95,.6,.75],260],[[.05,4.42,-.25],[.98,.5,.8],260]],.26,35,"#4b9a3c","#c6e154","#1f6a3a"),n.leaf,[0,s,0],i);let a=wn(new Ts(.33,.1,9,26),(l,h)=>kt("#d8a877")),c=new or(.34,26);[[-.22,1],[.24,1.98],[-.1,2.96]].forEach(([l,h],u)=>{let f=new Me;f.position.set(l,s+h,[.47,.385,.325][u]),f.rotation.set([-.2,-.08,-.06][u],l*.9,0);let d=new Me;Kt(a,n.solid,null,d).scale.set(1,1.1,1),Kt(c,n.dark,[0,0,.015],d).scale.set(1,1.1,1);let x=1.12-u*.1;d.scale.setScalar(x),f.add(d),i.add(f),t.push({o:f,m:d,kind:"thump"})});for(let l=0;l<3;l++)Kt(wn(new bn(.3,12,6,0,6.3,0,1.6).scale(1,.5,1),(u,f)=>kt(f>.06?"#e98a4a":"#ffe2b8")),n.solid,[-.72+l*.1,s+.35+l*.28,.1-l*.05],i).scale.setScalar(.8-l*.13);return{hide:[1.28,s+3.55,-.3],up:.32,bits:["#d9a066","#f0c890","#b57a4a"],bk:1,big:1}},drop(i,t,e){let n=Bi();[[-1.42,-.15,.43],[-.76,.38,.4],[0,.6,.37],[.76,.38,.34],[1.42,-.15,.31]].forEach(([r,o,a],c)=>{let l=new Me;l.position.set(r,-.14,o);let h=Kt(Ln([Q([0,.02,0],[a,a*.62,a*.92],["#7f9ab0","#86a8b4","#92b5b6","#a3c2b8","#b9d0be"][c]),Q([a*.3,0,a*.2],[a*.6,a*.42,a*.6],"#8aa4ae",.1)],.06,(u,f,d,m,x)=>{Je(m,"#e8f4ee",ie(.6,1,x[1])*.45)}),n.solid,null,l);h.rotation.y=c*1.9,i.add(l),t.push({o:l,m:h,kind:"thump",cy:.15})});let s=Gh(1.3,.05,.3,"#3f8a45","#a8d860");for(let r=0;r<18;r++){let o=r%2?1:-1,a=Kt(s,n.leaf,[o*(2+r%3*.12),-.15,-1.1+(r>>1)*.2],i);a.rotation.y=r*2.4,a.scale.setScalar(.55+r*7%5*.12)}return{hide:[0,-.92,-.85],up:.5,bits:["#bdf6f2","#e9ffff"],water:1,bk:1}},bell(i,t,e){let n=Bi(),s=e(0,0);Kt(Ve([[-2.1,0,-.25],[-2.05,1.1,-.2],[-1.7,2.2,-.1],[-.95,2.95,0],[0,3.2,.1],[.95,3.08,.15],[1.8,2.7,.2],[2.3,2.3,.2]],.085,.04,"#6db54a","#4d9440",7,1.3),n.solid,[0,s,0],i);let o=[[.02,0],[.17,-.03],[.29,-.16],[.33,-.34],[.31,-.47],[.4,-.6]].reverse().map(h=>new Ot(...h)),a=wn(new ss(o,24),(h,u,f)=>{let d=Math.atan2(f,h),m=kt("#fffaf0").slice();return Je(m,"#ffd7e6",ie(-.35,-.62,u)),Je(m,"#cfe9b0",ie(-.12,0,u)*.6),m}),c=a.attributes.position;for(let h=0;h<c.count;h++){let u=Math.atan2(c.getZ(h),c.getX(h)),f=c.getY(h),d=1+.1*Math.cos(u*6)*ie(-.42,-.6,f);c.setX(h,c.getX(h)*d),c.setZ(h,c.getZ(h)*d)}a.computeVertexNormals();let l=wn(new bn(.075,8,8),()=>kt("#ffc94a"));return[[-1.72,2.1],[-.98,2.85],[-.04,3.12],[.9,3.02],[1.74,2.66]].forEach(([h,u],f)=>{let d=new Me;d.position.set(h+.1,s+u-.02,.2);let m=new Me,x=1.32-f*.13;Kt(a,n.glow,null,m),Kt(l,n.solid,[0,-.55,0],m),m.scale.setScalar(x),d.add(m),i.add(d),t.push({o:d,m,kind:"swing",cy:-.34*x})}),[[-.9,-.5,2.6,-.25,.34],[.55,-.62,2.35,.2,.36],[-.1,-.85,2,0,.4],[1.35,-.45,1.7,.5,.3],[-1.75,-.55,1.6,-.6,.28]].forEach(([h,u,f,d,m])=>{Kt(Gh(f,m,.28,"#2f7f42","#96d058"),n.leaf,[h,s-.05,u],i).rotation.set(0,d*1.4,-d*.9)}),{hide:[.12,s-.32,-.72],up:.5,bits:["#fff6e8","#ffd3e6","#e9ffd0"],bk:1}},owl(i,t,e){let n=Bi(),s=e(0,-.8);Kt(Ve([[0,-.3,0],[.05,1,0],[-.05,2.2,0],[.05,3.4,0],[0,4.6,0],[.1,5.4,0]],1.18,.72,"#7d6a78","#544658",20,1.45),n.bark,[0,s,-.8],i);for(let[c,l,h]of[[1,1.9,1.5],[-1,1.7,1.2]])Kt(Ve([[0,0,0],[c*.9,.5,.1],[c*l,h,.1]],.26,.07,"#746072","#4e4152",8,1),n.bark,[c*.4,s+4,-.75],i);Kt(oi([[[0,6.1,-.8],[1.7,.95,1.3],520],[[0,5.35,-.6],[1.35,.6,1.05],330],[[2.1,5.5,-.7],[1.1,.75,.95],300],[[-1.95,5.4,-.7],[1.1,.75,.95],300]],.32,37,"#357f56","#93c763","#154a3c"),n.leaf,[0,s,0],i);let r=Kt(wn(new Ts(.62,.15,10,30),()=>kt("#b79aa6")),n.solid,[0,s+3.55,.15],i);r.scale.set(1,1.12,1),r.rotation.x=-.09;let o=Kt(new or(.66,30),n.dark,[0,s+3.55,.13],i);o.scale.set(1,1.12,1),o.rotation.x=-.09;let a=wn(new bn(.5,22,9,0,6.2832,0,1.62).scale(1,.46,.82),(c,l,h)=>{let u=kt("#7fd9cf").slice();return Je(u,"#fff4d8",ie(.04,0,l)),Je(u,"#d2fff0",ie(.12,.22,l)*.7),Je(u,"#f8ffe8",ie(.6,.9,Math.sin(c*21)*Math.sin(h*19+c*5))*.8*ie(.03,.06,l)),u});return[[-1.22,.72,.1],[-.66,1.18,.42],[0,1.6,.5],[.62,2.02,.36],[1.02,2.5,.05]].forEach(([c,l,h],u)=>{let f=new Me;f.position.set(c,s+l,h);let d=Kt(a,n.glow,null,f),m=1.16-u*.1;d.scale.setScalar(m),d.rotation.y=c*.7,d.rotation.x=.16,i.add(f),t.push({o:f,m:d,kind:"bob",cy:.1})}),{hide:[0,s+2.96,.04],up:.06,sleep:1,bits:["#a8fff0","#fff2c0","#c8b0ff"],glow:1,bk:0,big:1}},leaf(i,t,e){let n=Bi(),s=e(0,-1);Kt(Ve([[0,-.2,0],[.1,.9,0],[-.1,1.9,0],[.15,3,0],[.1,4,0]],.34,.1,"#6e4a3a","#4b3128",10,1.7),n.bark,[-.3,s,-1.2],i),Kt(Ve([[0,0,0],[.7,.6,.1],[1.4,1.4,.1]],.13,.05,"#6e4a3a","#4b3128",6,1),n.bark,[-.2,s+1.9,-1.2],i),Kt(oi([[[0,4.5,-1.2],[1.7,1.15,1.35],560],[[1.4,3.7,-1.1],[1,.75,.9],300],[[-1.6,3.8,-1.2],[1.05,.8,.9],300]],.3,39,"#e0572c","#ffc03a","#a5302a"),n.leaf,[0,s,0],i),[[-1.65,.55,.78],[0,.95,.92],[1.6,.6,.7]].forEach(([a,c,l],h)=>{let u=new Me;u.position.set(a,e(a,c)-.02,c);let f=Kt(oi([[[0,.12,0],[l,.52*l,l*.85],260],[[l*.2,.1,l*.2],[l*.7,.62*l,l*.6],140]],.27,41+h,["#d8492a","#ef8a2c","#f2b53a"][h],["#ffb03c","#ffdb55","#ffe98a"][h],"#a03a22"),n.leaf,null,u);i.add(u),t.push({o:u,m:f,kind:"puff",cy:.3})});let r=[],o=(a,c)=>{let l=Math.sin(a*127.1+c*311.7)*43758.5453;return l-Math.floor(l)};return Kt(oi([[[0,0,0],[2.9,.012,1.9],240]],.22,47,"#d8602c","#ffc640","#d8602c"),n.leaf,[0,e(0,.6)+.035,.5],i).castShadow=!1,{hide:[0,e(0,.3)-.28,.12],up:.42,bits:["#e8562c","#ff9a30","#ffcf45","#c93f2a"],leafy:1,bk:1}}},Hn=["bird","acorn","frog","wood","drop","bell","owl","leaf"];function rd(i,t){let e=Hn.indexOf(i),n=ln[e],s=i==="frog"?13.4:i==="drop"?13.5:14.1,r=Ue(n,s),o=new Me;o.position.copy(r),o.rotation.y=n,t.add(o);let a=[],c=(u,f)=>{let d=Math.cos(n),m=Math.sin(n);return Be(r.x+u*d+f*m,r.z-u*m+f*d)},l=Hx[i](o,a,c);o.updateMatrixWorld(!0);let h={track:i,phi:n,r:s,g:o,info:l,T:a,hot:0,seen:0,gone:!1};return a.forEach((u,f)=>{u.lane=f,u.hit=9,u.v=0,u.base=u.o.position.clone(),u.bs=u.m.scale.x,u.br=u.m.rotation.clone(),u.wp=u.o.localToWorld(new L(0,u.cy||0,0)),u.glow=0}),h.world=(u,f,d)=>o.localToWorld(new L(u,f,d)),h.hide=h.world(...l.hide),h.tap=u=>{a[u].hit=0},h.update=(u,f,d)=>{for(let m of a){m.hit+=u;let x=m.hit,g=Math.exp(-x*5),p=Math.sin(x*24)*g,_=m.m;m.glow*=Math.exp(-u*4);let v=h.gone?0:.03*Math.sin(f*Math.PI+m.lane*1.1);switch(m.kind){case"flower":_.scale.setScalar(m.bs*(1+v+p*.45)),_.rotation.z=m.br.z+x*g*5;break;case"hop":m.o.position.y=m.base.y+(x<.55?Math.sin(Math.PI*x/.55)*.95:x<.85?Math.sin(Math.PI*(x-.55)/.3)*.2:0),_.rotation.x=x<.55?x/.55*6.283:0,_.scale.set(m.bs*(1+v),m.bs*(1+v+(x>.55?-Math.sin((x-.55)*24)*Math.exp(-(x-.55)*8)*.25:.12*(x<.55))),m.bs*(1+v));break;case"bob":m.o.position.y=m.base.y-Math.sin(x*11)*Math.exp(-x*3.4)*.17+v*.4,_.rotation.z=m.br.z+Math.sin(x*9+1)*Math.exp(-x*3)*.16,_.scale.setScalar(m.bs*(1+p*.16));break;case"thump":_.scale.set(m.bs*(1+p*.3+v*.7),m.bs*(1-p*.2+v*.7),m.bs*(1+p*.3));break;case"swing":_.rotation.z=Math.sin(x*9)*Math.exp(-x*1.9)*.75+Math.sin(f*Math.PI+m.lane*.8)*.07,_.scale.setScalar(m.bs*(1+p*.14));break;case"puff":_.scale.set(m.bs*(1+p*.35+v),m.bs*(1-p*.5+v),m.bs*(1+p*.35+v));break}}},h}var{sin:Wh,cos:od,PI:Ia,exp:La,abs:no,max:xr,min:sv,hypot:Gx}=Math,ls=128,Da=class{constructor(t){let e=eo(["#ffffff","#ffffff"],6,.4,.55,"#ffffff");e.rotateX(-.42);let n=.5;e.translate(0,n,.05);let s=h=>Ve([[0,.04,0],[h*.1,.13,.03],[h*.2,.16,.05]],.034,.008,"#000000","#000000",5,1),r=di([Ve([[0,-.08,0],[.02,.2,0],[0,n,.02]],.026,.02,"#000000","#000000",6,1),s(1),s(-1),e]);this.e=new ns(new Float32Array(ls*3),3),this.e.setUsage(lr),r.setAttribute("aE",this.e),this.HY=n;let o=he({key:"oto",leaf:1,double:1,fuzz:.2,vpars:"attribute vec3 aE; varying vec3 vE; varying float vH; varying float vR;",vert:`vH=step(.2,color.r); vE=aE; vec3 c_=vec3(0.,${n.toFixed(2)},.05); vR=length(position-c_); if(vH>.5) transformed=c_+(transformed-c_)*(1.18-aE.y*.8)*(1.+aE.z*.4); float up_=clamp(position.y/${n.toFixed(2)},0.,1.); if(vH>.5) up_=1.; transformed.y+=aE.y*up_; transformed*=aE.x; transformed.xz+=vec2(sin(uBeat*3.14159+instanceMatrix[3][0]),.3)*.05*up_*uPulse;`,fpars:"varying vec3 vE; varying float vH; varying float vR;",frag:"diffuseColor.rgb=mix(vec3(.12,.34,.07),mix(vec3(1.,.80,.30),diffuseColor.rgb*(.62+1.1*vR),smoothstep(.085,.115,vR)),vH);",post:"outgoingLight+=diffuseColor.rgb*vH*(.12+vE.z*.95+uStar*.4);"});this.m=new is(r,o,ls),this.m.frustumCulled=!1,this.m.castShadow=!1,this.m.receiveShadow=!0,this.on=new Uint8Array(ls),this.g=new Float32Array(ls),this.v=new Float32Array(ls),this.pos=[],this.phi=[],this.mat=[];let a=new ae,c=new nn,l=new L(1,1,1);for(let h=0;h<8;h++)for(let u=0;u<16;u++){let f=h*16+u,d=Lt((u+(h+.5)/8)/16*2*Ia),m=Ue(d,Sn-1.2-.3*((h*5+u*3)%4)/3);m.y=Be(m.x,m.z)-.02,Math.abs(Lt(d-Ia))*Sn<1.9&&(m.y=xr(m.y,-.12)),this.pos.push(m),this.phi.push(d),this.mat.push(a.compose(m,c.setFromEuler(new Mn(0,d+(f*7%5-2)*.12,0)),l).clone()),this.m.setColorAt(f,zi(Se[h]))}this.st=new Float32Array(ls*3),this.m.count=0,this.m.instanceMatrix.setUsage(lr),this.m.instanceColor.setUsage(lr),t.add(this.m)}hit(t,e){this.st[(Se.indexOf(t)*16+e)*3+2]=1}clear(){this.st.fill(0),this.g.fill(0),this.v.fill(0),this.on.fill(0),this.m.count=0}head(t,e){return e.copy(this.pos[t]).setY(this.pos[t].y+this.HY+this.st[t*3+1])}update(t,e,n,s){let r=this.st,o=0;for(let a=0;a<ls;a++){let c=e.on[a],l=a*3;if(c&&!this.on[a]){let h=a>>4,u=n(Se[h],a&15),f=xr(1,hn[Se[h]].lanes.length-1);r[l+1]=.05+.33*u/f}this.on[a]=c,(c||this.g[a]>.001)&&(this.v[a]+=((c?1:0)-this.g[a])*90*t-this.v[a]*9*t,this.g[a]=xr(0,this.g[a]+this.v[a]*t),r[l]=this.g[a]),r[l+2]>.001&&(r[l+2]*=La(-t*4.2)),r[l]>.001&&no(Lt(this.phi[a]-s))<.8&&(this.m.setMatrixAt(o,this.mat[a]),this.m.setColorAt(o,zi(Se[a>>4])),this.e.array.set(r.subarray(l,l+3),o*3),o++)}this.m.count=o,this.m.instanceMatrix.needsUpdate=this.m.instanceColor.needsUpdate=this.e.needsUpdate=!0}passed(t,e){let n=[],s=Lt(e-t);if(no(s)<1e-5||no(s)>.3)return n;for(let r=0;r<ls;r++)if(this.on[r]){let o=Lt(this.phi[r]-t);(s>0?o>0&&o<=s:o<0&&o>=s)&&n.push(r)}return n}},Wx={tree:{amp:.05,f:15,k:3.2,life:1.6},bush:{amp:.12,f:24,k:4.5,life:1.1},mush:{amp:.06,f:20,k:5,life:1,sq:.5}},Ua=class{constructor(t){this.L=t.nat,this.sh=new Map,this.q=new nn,this.M=new ae,this.E=new Mn,this.S=new L}pick(t,e,n,s,r,o){let a=null,c=1e9,l={},h=new L,u={};for(let f of this.L){if(no(Lt(Math.atan2(f.p.x,f.p.z)-n))>.8||!f.at.some(([_])=>_.visible))continue;let d=f.s??1;if(h.copy(f.p).y+=f.hy*d,s(h,l),l.z>1)continue;let m=r(h),x=xr(f.hr*d*m,f.k==="tree"?0:26),g=Gx(l.x-t,l.y-e)<x;if(!g&&f.k==="tree"&&(s(f.p,u),g=no(t-(l.x+u.x)/2)<m*.45&&e>l.y&&e<u.y),!g)continue;let p=h.distanceTo(o)-(f.k==="tree"?0:3);p<c&&(c=p,a=f)}return a}top(t,e){return e.copy(t.p).setY(t.p.y+t.hy*(t.s??1))}shake(t,e,n=1){this.sh.set(t,[e,n])}settle(){for(let[t,e]of this.sh)e[0]=-99;this.update(0)}update(t){for(let[e,[n,s]]of this.sh){let r=Wx[e.k],o=t-n,a=o>r.life,c=a?0:s*La(-o*r.k),l=r.amp*Wh(o*r.f)*c,h=e.s??1,u=(r.sq||.05)*od(o*r.f)*c;this.E.set((e.tilt||0)+l*.5,e.ry||0,(e.tilt||0)*.6+l),this.M.compose(e.p,this.q.setFromEuler(this.E),this.S.set(h*(1-u*.35),h*(1+u),h*(1-u*.35)));for(let[f,d]of e.at)f.setMatrixAt(d,this.M),f.instanceMatrix.needsUpdate=!0;a&&this.sh.delete(e)}}},Na=class{constructor(t){let e=new bn(.195,10,8);this.b=t,this.L=Se.map(n=>{let s=new ue(e,cn({uniforms:{c:{value:zi(n)},h:{value:0}},v:"varying float f_; void main(){ vec4 w=modelMatrix*vec4(position,1.); vec3 n=normalize(mat3(modelMatrix)*normal); f_=max(0.,dot(n,normalize(cameraPosition-w.xyz))); gl_Position=projectionMatrix*viewMatrix*w; }",f:`uniform vec3 c; uniform float h; varying float f_; void main(){ gl_FragColor=vec4(mix(c,vec3(1.),pow(f_,4.)*.45+h*.3)*(.85+.5*h),1.);
#include <colorspace_fragment>
}`}));return s.visible=!1,s.scale.setScalar(.001),t.add(s),s}),this.n=0}hit(t){let e=this.L[Se.indexOf(t)];e&&(e.material.uniforms.h.value=1)}update(t,e,n){let s=e.length;Se.forEach((r,o)=>{let a=this.L[o],c=e.indexOf(r),l=a.material.uniforms.h;l.value*=La(-t*5);let h=a.scale.x+((c<0?0:1.15+.5*l.value)-a.scale.x)*(1-La(-t*6));if(a.visible=h>.02,a.scale.setScalar(xr(.001,h)),c>=0){let u=n*2*Ia+c/xr(1,s)*2*Ia,f=s>1?.56:0;a.position.set(Wh(u)*f,od(u)*f*.92,.12*Wh(u*2))}})}},Xx=[["#000000","#000000",0],["#ff5f1c","#ffcb30",.84],["#12b4d6","#b27bff",.84]].map(([i,t,e])=>({a:new vt(i),b:new vt(t),k:e}));function Xh(i,t){let e=Xx[i%3];e.k&&(Ut.uMoA.value.lerp(e.a,Ut.uMoK.value<.02?1:t),Ut.uMoB.value.lerp(e.b,Ut.uMoK.value<.02?1:t)),Ut.uMoK.value+=(e.k-Ut.uMoK.value)*t}function ad(i,t){let e=t*.02|0,n=Math.ceil(i.length/e),s=new Float32Array(n),r=1e-6;for(let a=0;a<n;a++){let c=0;for(let l=a*e,h=Math.min(i.length,l+e);l<h;l+=3){let u=i[l]<0?-i[l]:i[l];u>c&&(c=u)}s[a]=c,c>r&&(r=c)}let o=n;for(;o>1&&s[o-1]<r*.002;)o--;for(let a=0;a<n;a++)s[a]/=r;return s.end=Math.min(i.length/t,o*.02),s}var io=class{constructor(t=4,e=.03){this.max=t,this.gap=e,this.v=[],this.last=new Map,this.heard=new Map,this.stat={ask:0,same:0,quiet:0,cut:0,cutLoud:0}}loud(t,e){let n=(e-t.t0)*t.rate,s=Math.max(0,n/.02|0),r=t.env,o=0;for(let a=s,c=t.hold?r.length:Math.min(r.length,s+(n<.08?7:2));a<c;a++)r[a]>o&&(o=r[a]);return t.w*o*(t.pri>1?1+(t.pri-1)*Math.max(0,1-Math.max(0,e-t.t0)/.35):t.pri)}ask(t,e){this.stat.ask++,this.v=this.v.filter(r=>r.t1>e-.05);let n=this.last.get(t.key);if(n){for(let r of n)if(Math.abs(r-t.t0)<this.gap)return this.stat.same++,!1}if(t.was=this.heard.get(t.who)??-9,t.w*=1+.6*Math.min(1,Math.max(0,t.t0-t.was)/1.2),this.max<99){let r=[...this.v,t],o=[t.t0];for(let l of this.v)l.t0>t.t0&&l.t0<t.t1&&o.push(l.t0);o.sort((l,h)=>l-h);let a=[],c=l=>{let h=a.find(u=>u[0]===l);return h?h[1]:l.t1};for(let l of o){let h=r.filter(u=>u.t0<=l+1e-6&&c(u)>l+1e-6);for(;h.length>this.max;){let u=0,f=1e9;h.forEach((m,x)=>{let g=this.loud(m,l);g<f&&(f=g,u=x)});let d=h.splice(u,1)[0];if(d===t&&l===t.t0)return this.stat.quiet++,!1;a.push([d,l,f])}}for(let[l,h,u]of a)this.stat.cut++,u>l.w*.25&&this.stat.cutLoud++,l===t?t.t1=h:this.cut(l,h,e)}this.heard.set(t.who,t.t0),this.v.push(t);let s=(n||[]).filter(r=>r>e-.2);return s.push(t.t0),this.last.set(t.key,s),!0}cut(t,e,n){if(t.t1=e,!t.s)return;if(t.t0>n&&e-t.t0<.015){t.g.disconnect(),t.s.stop(t.t0),t.t1=t.t0;let a=this.last.get(t.key),c=a?a.indexOf(t.t0):-1;c>=0&&a.splice(c,1),this.heard.get(t.who)===t.t0&&this.heard.set(t.who,t.was);return}let s=Math.max(e-.008,n,t.t0),r=t.g.gain,o=t.ramp&&s>t.ramp?t.lv*Math.max(0,1-(s-t.ramp)/.06):t.lv;r.cancelScheduledValues(s),r.setValueAtTime(o,s),r.linearRampToValueAtTime(0,s+.008),t.s.stop(s+.008),t.t1=s+.008}on(t){let e=0;for(let n of this.v)n.t0<=t&&n.t1>t&&e++;return e}};var{mtof:so}=Fh,ro=(i,t,e)=>i<t?t:i>e?e:i,qx=.14,cd=(i,t)=>[...i].reduce((e,n)=>{let s=Math.abs(n-t),r=Math.min(s,16-s);return r<e[1]?[n,r]:e},[-1,99])[0],Fa=class{constructor(t,e={}){this.ctx=t,this.opt=e,this.now=e.now||(()=>t.currentTime),this.pool=new io(e.voices??4,e.gap??.03),this.hand=new io(e.voices??4,e.gap??.03),this.bufs=new Map,this.events=[],this.rule=e.rule||"mix",this.ct=e.toCtx||(d=>d),this.where=e.where||(()=>({pan:0,gain:1}));let n=t,s=d=>{let m=n.createGain();return m.gain.value=d,m};this.out=s(1),this.bus=s(.66),this.wet=s(.5);let r=n.createDynamicsCompressor();Object.entries({threshold:-15,knee:12,ratio:3,attack:.006,release:.16}).forEach(([d,m])=>r[d].value=m);let o=n.createWaveShaper(),a=1024,c=new Float32Array(a);for(let d=0;d<a;d++){let m=d/(a-1)*2-1,x=Math.abs(m);c[d]=Math.sign(m)*(x<.7?x:.7+.27*Math.tanh((x-.7)/.27))}o.curve=c;let l=n.createConvolver(),h=Dh(),u=n.createBuffer(2,h[0].length,44100);u.copyToChannel(h[0],0),u.copyToChannel(h[1],1),l.buffer=u;let f=n.createBiquadFilter();f.type="highpass",f.frequency.value=180,f.Q.value=.5,this.wet.connect(f).connect(l).connect(this.bus),this.bus.connect(r).connect(o).connect(this.out).connect(n.destination),this.tr={};for(let d of[...Se,"pad","hum","bear","amb","fx","near"]){let m=hn[d]||{gain:1,send:{pad:.3,hum:.32,bear:.1,amb:.08,fx:.35,near:.12}[d]},x=s(1),g=s(1),p=n.createStereoPanner(),_=s(m.send);x.connect(g).connect(p).connect(this.bus),g.connect(_).connect(this.wet),this.tr[d]={inp:x,duck:g,pan:p,send:_,level:m.gain}}this.setMood(e.mood||0),this.pat=new Map,this.own=new Map,this.order=[],this.rec=new Map,this.times=[],this.stepN=0,this.nextT=0,this.scene="walk",this.barIn=0,this.lift=0,this.walking=!1,this.idle=new Set(Se),this.callI=0,this.solo=null,this.queue=[],this.fills=[],this.lastGliss=0,this.started=!1,this.ground=0,this.rollQ=[],this.rollN=0,this.echoQ=[]}setMood(t){this.moodI=t%as.length,this.mood=as[this.moodI]}get beat(){return 60/this.mood.bpm}buf(t){let e=this.bufs.get(t);if(e)return e;let[n,s,r]=t.split(":"),o=+s,a=so(o),c,l=h=>h.map(u=>so(u));switch(n){case"wood":c=oh(a);break;case"leaf":c=Aa(o,+r||2);break;case"frog":c=ch(a,+r);break;case"acorn":c=hh(a);break;case"drop":c=fh(a);break;case"bird":c=ph(a,+r);break;case"bell":c=gh(a);break;case"owl":c=$r(a,[.3,.52,1][+r]);break;case"choir":c=bh(a,r,this.barLen()+.55);break;case"hum":c=Sh(a,[.3,.55,1.05][+r]);break;case"drum":c=vh(o);break;case"snore":c=yh(o);break;case"yawn":c=Mh();break;case"step":c=o<2?wh(o):o<4?Ah(o-2):Eh(o-4);break;case"tree":c=Th(a);break;case"bush":c=Ch(a);break;case"mush":c=Rh(a);break;case"clap":c=Ph(o);break;case"shimmer":c=Ih();break;case"swell":c=Lh();break;case"wind":c=Uh();break;case"stream":c=Nh();break;case"call":c={wood:()=>ah(784),leaf:()=>Aa(2),frog:()=>lh(so(60)),acorn:()=>uh(l([72,67,64,67])),drop:()=>dh(l([79,84,76,88,84])),bird:()=>mh(so(86)),bell:()=>xh(l([84,88,91,96,100])),owl:()=>_h(so(67))}[s]();break}return e=this.ctx.createBuffer(1,c.length,44100),e.copyToChannel(c,0),e.env=ad(c,44100),this.bufs.set(t,e),e}barLen(){return 240/92}warmList(){let t=["snore:0","snore:1","step:0","step:1",...Se.map(s=>"call:"+s)],e=s=>s;for(let s of[79,84,88])t.push("wood:"+s);t.push("leaf:0","leaf:1");let n=(s,r)=>{let o=[];for(let a=s;a<=r;a++)[0,2,4,5,7,9,11].includes(a%12)&&o.push(a);return o};for(let s of n(60,81))t.push("acorn:"+s);for(let s of n(74,93))t.push("drop:"+s);for(let s of n(83,98))t.push(`bird:${s}:0`,`bird:${s}:1`);for(let s of n(79,100))t.push("bell:"+s);for(let s of n(50,60))t.push(`frog:${s}:0`);for(let s of n(57,72))t.push(`owl:${s}:1`,`owl:${s}:2`);for(let s of n(52,69))t.push(`choir:${s}:u`);for(let s of n(67,81))t.push(`hum:${s}:0`,`hum:${s}:1`);t.push("hum:83:0","hum:83:1"),t.push("yawn","drum:0","drum:1","drum:2","clap:0","clap:1","clap:2","shimmer","swell");for(let s of n(38,48))t.push(`frog:${s}:0`);for(let s of n(55,72))t.push(`choir:${s}:a`);t.push("step:2","step:3","step:4","step:5");for(let s of n(62,74))t.push("tree:"+s);for(let s of n(71,83))t.push("bush:"+s,"mush:"+s);return t}play(t,e,n,s=1,{rate:r=1,pan:o=null,stop:a=0,level:c=null,pri:l=1,hand:h=!1}={}){if(s<=0||t!=="fx"&&this.opt.live&&!this.opt.live())return null;let u=this.ctx,f=this.tr[t],d=this.buf(e),m=s*(c??f.level),x=r*(t==="near"||t==="amb"||t==="bear"?1:Math.pow(2,this.mood.key/12));n=Math.max(this.ct(n),u.currentTime);let g=hn[t]?this.pool:h?this.hand:null,p=g&&{key:e,t0:n,t1:n+Math.min(d.env.end/x,a?a+.08:99),env:d.env,rate:x,lv:m,w:m/f.level,who:t,pri:l,hold:e[0]==="c"&&e[4]===":",ramp:a?n+a:0};if(g&&!g.ask(p,u.currentTime))return null;let _=u.createBufferSource(),v=u.createGain();if(_.buffer=d,_.playbackRate.value=x,v.gain.value=m,_.connect(v),o!==null){let y=u.createStereoPanner();y.pan.value=ro(o,-1,1),v.connect(y).connect(f.inp)}else v.connect(f.inp);return _.start(n),a&&(v.gain.setValueAtTime(m,n+a),v.gain.linearRampToValueAtTime(0,n+a+.06)),p?(p.s=_,p.g=v,_.stop(p.t1)):a&&_.stop(n+a+.08),_}emit(t,e,n){this.events.push({t,type:e,...n})}drain(t){if(!this.events.length)return[];let e=[],n=[];for(let s of this.events)(s.t<=t?e:n).push(s);return this.events=n,e.sort((s,r)=>s.t-r.t)}start(t){this.nextT=t,this.started=!0,this.t0=t,this.loop("wind","amb",.05)}brook(t){if(!this.started)return;let e=this.ctx.currentTime;if(!this.bk){if(t<.02)return;this.bk=this.loop("stream","amb",0),this.bkT=0}e<this.bkT||(this.bkT=e+.15,this.bk.gain.setTargetAtTime(t*.11,e,.35))}loop(t,e,n){let s=this.ctx.createBufferSource(),r=this.ctx.createGain();return s.buffer=this.buf(t),s.loop=!0,r.gain.value=n,s.connect(r).connect(this.tr[e].inp),s.start(),r}tick(t=this.now()+qx){if(this.started)for(this.nextT<this.now()-.5&&(this.nextT=this.now()+.05);this.nextT<t;){let e=this.stepN,n=this.nextT;this.times.push(n),this.times.length>64&&this.times.shift(),this.onStep(e,n),this.stepN++,this.nextT=n+this.beat*(e%2?1-this.mood.swing:this.mood.swing)}}pos(t=this.now()){let e=this.times,n=e.length;if(!n)return 0;let s=this.stepN-n,r=n-1;for(;r>0&&e[r]>t;)r--;let o=s+r,a=this.beat*(o%2?1-this.mood.swing:this.mood.swing);return o+ro((t-e[r])/a,0,1)}beatPos(t){let e=this.pos(t),n=Math.floor(e),s=e-n,r=this.mood.swing;return(n>>1)+(n%2?r+s*(1-r):s*r)}tap(t,e,n=0,s=1){let r=-1,o=this.now(),a=this.pos(o),c=this.chordAt(this.stepN-1),l=Math.round(a)%16;if(this.pat.has(t)){let h=this.pat.get(t),u=this.own.get(t),f=hn[t],d=Hh(t,a%16);if(!h.has(d)&&h.size>=f.max){let m=[...h.keys()].filter(x=>!u.has(x)&&!(f.must||[]).includes(x));m.length?h.delete(m[0]):d=cd(h.keys(),a%16)}h.set(d,e),u.add(d),r=d}else{let h=this.rec.get(t);h||this.rec.set(t,h={notes:new Map,t0:o,taps:0}),h.taps++,h.last=o;let u=r=h.notes.size<hn[t].max?Hh(t,a%16,h.notes):cd(h.notes.keys(),a%16);h.notes.set(u,e),this.idle.delete(t)}return this.voice(t,e,c,l,o,1.15*s,2,n,!1,4),this.emit(o,"tap",{track:t,lane:e,s:r}),r}voice(t,e,n,s,r,o,a,c=null,l=!1,h=1){let u=hn[t],f=ed(t,e,n,s,this.rule),d=Math.pow(2,this.lift/12);if(t==="leaf")return this.play(t,`leaf:${e?1:0}`,r,o,{pan:c,pri:h});u.bass&&l&&(f-=12);let m=t==="bird"?`bird:${f}:${a>=3?1:0}`:t==="owl"?`owl:${f}:${a>=5?2:1}`:t==="frog"?`frog:${f}:0`:`${t}:${f}`;return this.play(t,m,r,o,{rate:u.fixed?1:d,pan:c,pri:h,stop:t==="bird"&&a>=3&&a<4?this.beat*1.35:0})}chordAt(t){let e=Math.floor(t/8);if(this.scene==="finale"){let n=t>>3,s=n-this.finBar;return(s>=9&&s<17?this.mood.mid:this.mood.prog)[((s-1)%8+8)%8]}return this.mood.prog[(e%8+8)%8]}join(t,e,n){let s=this.rec.get(t);if(this.rec.delete(t),this.own.set(t,new Set(s?s.notes.keys():[])),this.pat.set(t,nd(t,s?s.notes:new Map,this.order.length)),this.order.push(t),this.idle.delete(t),!n){this.solo={track:t,until:this.stepN+16},this.duck(t,e,16),this.emit(e,"join",{track:t,n:this.order.length});let r=this.chordAt(this.stepN);[0,1,2,3].forEach(o=>this.play("fx",`bell:${Xe(79+o*5,r)}`,e+o*.07,.1+o*.02))}}duck(t,e,n,s=.42){let r=this.ct(e);for(let o of Se){let a=this.tr[o].duck.gain;a.cancelScheduledValues(r),a.setTargetAtTime(o===t?1.22:s,r,.03),a.setTargetAtTime(1,r+n*this.beat/2,.25)}}onStep(t,e){let n=t%8,s=t%16,r=t>>3;n===0&&this.emit(e,"bar",{bar:r}),t%2===0&&this.emit(e,"beat",{b:(t>>1)%4});let o=()=>this.opt.dry?0:(Math.random()-.5)*.006;if(this.scene==="walk"||this.scene==="encore")this.walkStep(t,n,s,r,e,o);else if(this.scene==="finale")this.finaleStep(t,n,s,r-this.finBar,e,o);else if(this.scene==="await"){if(s===0){let a=this.mood.prog[7];a.pc.forEach((c,l)=>this.play("pad",`choir:${Xe(57+l*5,a)}:u`,e,.13)),this.awaitN=(this.awaitN||0)+1,this.awaitN>4&&this.cue()}n%4===0&&this.play("fx",`bell:${[79,83,86,91][(t>>2)%4]}`,e,.06)}for(let a of this.fills.splice(0))this.playFill(a,t,e);if(this.rollQ.length&&this.scene==="walk"){let a=this.rollQ.shift(),c=this.rollN++,l=hn[a].lanes.length;this.voice(a,Math.min(l-1,c%4+(l>3?1:0)),this.chordAt(t),0,e,1.3,1,null,!1,4),this.emit(e,"note",{track:a,fill:1})}for(let a of this.echoQ)if(t>=a.s){a.s=1e9;let c=this.chordAt(t);a.m.forEach((l,h)=>this.play("hum",`hum:${Xe(l,c)}:${h}`,e+h*this.beat*.5,a.v,{pan:a.pan,hand:!0})),this.emit(e,"echo",a)}this.echoQ=this.echoQ.filter(a=>a.s<1e9),this.stepHook&&this.stepHook(t,e)}walkStep(t,e,n,s,r,o){let a=this.order.length,c=this.scene==="encore",l=this.mood.prog[s%8];if(e===0)for(let[h,u]of[...this.rec]){let f=this.beat*4;r-u.t0>f*.55&&(r-u.last>this.beat*1.6||u.taps>=8||r-u.t0>f*2.2)&&this.join(h,r)}if(this.solo&&t>=this.solo.until&&(this.solo=null,this.order.length===8&&!c&&!this.hushAt&&(this.hushAt=Math.ceil((t+1)/16)*16+16)),this.hushAt&&t>=this.hushAt)return this.hushAt=0,this.hush(r);if(c||(n===0&&(this.play("bear","snore:0",r,.2,{rate:.9}),this.emit(r,"snore",{k:0})),n===8&&(this.play("bear","snore:1",r,.2),this.emit(r,"snore",{k:1}))),!c&&n===(a<2?4:6)&&!this.solo&&this.idle.size){let h=[...this.idle].map(m=>({k:m,...this.where(m)})).sort((m,x)=>x.gain-m.gain),u=h.filter(m=>m.gain>.2),f=u.length?u:h.slice(0,2),d=f[this.callI++%f.length];this.play(d.k,"call:"+d.k,r,(.35+.65*d.gain)*(hn[d.k].call/hn[d.k].gain)*(a>3?1.15:.9)*.62,{pan:d.pan,pri:1.6}),this.emit(r,"call",{track:d.k})}if(this.loops(t,n,l,r,o,c?.8:1),a>=2&&e===0&&this.pad(l,r,"u",ro(.03+a*.006,0,.08)*(this.solo?.7:1)),a>=4&&!this.solo){let h=s%8;if(a>=6||h<4)for(let[u,f,d]of this.mood.theme[h])u===e&&this.play("hum",`hum:${f}:${d>2?2:d>1?1:0}`,r+o(),.13)}if(this.walking&&t%2===0){let h=this.ground;this.play("near",`step:${(h||0)*2+(t>>1)%2}`,r,h?.26:.2),this.emit(r,"step",{g:h})}}loops(t,e,n,s,r,o=1,a=!1,c=null){for(let[l,h]of this.pat){if(c&&l!==c)continue;let u=h.get(e);if(u===void 0){l==="leaf"&&this.play("leaf","leaf:0",s,e%2?.22:.34);continue}let f=1;for(;f<8&&!h.has((e+f)%16);)f++;let d=e%8===0?1:e%4===0?.92:e%2===0?.82:.72;this.voice(l,u,n,e,s+r(),d*o,f,null,a),this.emit(s,"note",{track:l,lane:u,s:e})}}pad(t,e,n,s,r=0){let o=Math.pow(2,this.lift/12),a=new Set([52,57,60,64].map(c=>Xe(c+r,t)));for(let c of a)this.play("pad",`choir:${c}:${n}`,e-(n==="u"?.05:0),s,{rate:o,stop:this.beat*4+.02})}hush(t){this.scene="hush",this.rollQ=[],this.echoQ=[],this.fills=[],this.bus.gain.setTargetAtTime(1.02,this.ct(t+3),.8);for(let o of[...Se,"pad","hum"]){let a=this.tr[o].duck.gain,c=this.ct(t);a.cancelScheduledValues(c),a.setTargetAtTime(1,c,.05)}this.emit(t,"hush",{});let e=this.beat;this.play("bear","snore:0",t+e*1.2,.2,{stop:.55}),this.emit(t+e*1.2,"snore",{k:0}),this.emit(t+e*3,"wake",{}),this.play("bear","yawn",t+e*3.4,.34);let n=t+e*8,s=this.mood.prog[0],r=this.stepN;this.emit(n,"gather",{}),this.stepHook=(o,a)=>{let c=o-r-16;if(!(c<0)){if(c<24){if(c%2===0||c>16){let l=60+[0,4,7,4,5,9,12,9,7,11,14,17,19,17,19,23][Math.min(15,c>>1)];this.play("acorn",`acorn:${l>77?l-12:l}`,a,.4+c*.012)}c%4===2&&this.play("wood","wood:79",a,.35),c===16&&this.play("fx","swell",a,.07)}c===24&&(this.stepHook=null,this.scene="await",this.awaitN=0,this.emit(a,"await",{}))}}}cue(){this.scene==="await"?this.shiftTo():this.scene==="fermata"&&this.finish()}shiftTo(){this.stepN=Math.ceil((this.stepN+1)/16)*16,this.finBar=this.stepN>>3,this.scene="finale",this.nextT=Math.max(this.nextT,this.now()+.03),this.times=[],this.emit(this.nextT,"finale",{}),this.soloQ=[...this.order],this.pick=null,this.lift=0}drums(t,e,n,s,r=1){let o=(a,c)=>{this.play("bear","drum:"+a,n,c*r,{level:1}),this.emit(n,"drum",{i:a})};t===0&&o(0,.62),t===4&&o(0,.54),(t===2||t===6)&&o(1,.34),s&&t===7&&o(0,.32),s&&t===3&&e%2&&o(1,.2),s&&(t===2||t===6)&&(this.play("fx","clap:"+(t>>2),n,.3),this.play("fx","clap:2",n+.012,.2),this.emit(n,"clap",{}))}finaleStep(t,e,n,s,r,o){let a=this.chordAt(t),c=this.beat,l=Math.pow(2,this.lift/12),h=f=>this.mood.theme[f%8],u=(f,d)=>{for(let[m,x,g]of h(f))if(m===e)for(let[p,_,v]of d){let y=_==="h"?Xe(x-4,{pc:a.pc}):x+_,T=g>2?2:g>1?1:0;p==="hum"?this.play("hum",`hum:${y}:${T}`,r,v,{rate:l}):p==="bird"?this.play("bird",`bird:${y}:${g>1?1:0}`,r,v,{rate:l,stop:g*c/2}):p==="owl"?this.play("owl",`owl:${y}:${T}`,r,v,{rate:l}):this.play(p,`${p}:${y}`,r,v,{rate:l}),this.emit(r,"lead",{m:x,l:g})}};if(s===0){e===0&&this.emit(r,"section",{name:"drum"});let f={0:.75,2:.55,4:.75,5:.4,6:.6,7:.5};f[e]&&(this.play("bear","drum:"+(e===5||e===7?1:0),r,f[e],{level:1}),this.emit(r,"drum",{i:0}));return}if(s<=8){e===0&&s===1&&(this.emit(r,"section",{name:"A"}),this.play("fx","shimmer",r,.12)),this.drums(e,s,r,s>4),this.bassline(e,a,r),u(s-1,s>4?[["hum",0,.24],["bell",12,.42],["owl","h",.7]]:[["hum",0,.26],["acorn",0,.45]]),e===0&&this.pad(a,r,"u",s>4?.1:.075),this.loops(t,n,a,r,o,s>4?.8:.55);return}if(s<=16){if(e===0){s===9&&this.emit(r,"section",{name:"B"});let m=this.pick||this.soloQ[s-9];if(this.pick){let x=this.soloQ.indexOf(this.pick,s-9);x>s-9&&([this.soloQ[x],this.soloQ[s-9]]=[this.soloQ[s-9],this.soloQ[x]]),this.soloQ[s-9]=this.pick}this.pick=null,this.soloNow=m,this.emit(r,"solo",{track:m}),this.play("bear","drum:0",r,.55,{level:1}),this.emit(r,"drum",{i:0}),this.play("fx","clap:1",r,.25),this.emit(r,"clap",{}),this.pad(a,r,"u",.075)}e===4&&(this.play("bear","drum:1",r,.34,{level:1}),this.emit(r,"drum",{i:1})),e%2===0&&this.play("leaf","leaf:0",r,.35);let f=this.soloNow,d=this.pat.get(f);if(f&&d){let m=[0,8].map(p=>[...d.keys()].filter(_=>_>=p&&_<p+8).length),x=m[1]>m[0]?8:0,g=d.get(x+e);g===void 0&&m[x>>3]<3&&e%2===0&&(g=[0,2,1,2][e>>1]),g!==void 0&&(this.voice(f,g,a,e,r,1.35,2,null,!1,3),this.emit(r,"note",{track:f,lane:g,solo:1}))}(e===0||e===3)&&this.bassline(e===3?4:0,a,r,.8),s===16&&(e===0&&this.play("fx","swell",r,.13),this.play("wood","wood:79",r,.3+e*.07),this.play("wood","wood:79",r+c*.25,.25+e*.07),this.play("bear","drum:2",r,.1+e*.04,{level:1}),this.emit(r,"drum",{i:2}));return}if(s<=24){s===17&&e===0&&(this.lift=2,this.emit(r,"section",{name:"C"}));let f=Math.pow(2,2/12);(s===17||s===21)&&e===0&&this.play("fx","shimmer",r,s===17?.26:.18),this.drums(e,s,r,!0,1.08),this.bassline(e,a,r,1.1);let d=s-17;for(let[m,x,g]of h(d))if(m===e){let p=g>2?2:g>1?1:0;this.play("hum",`hum:${x}:${p}`,r,.26,{rate:f}),this.play("bird",`bird:${x+12}:${g>1?1:0}`,r,.7,{rate:f,stop:g*c/2}),this.play("bell",`bell:${x+12}`,r,.45,{rate:f}),this.play("owl",`owl:${Xe(x-4,{pc:a.pc})}:${p}`,r,.85,{rate:f}),this.emit(r,"lead",{m:x,l:g})}e===0&&this.pad(a,r,"a",.12,5),e===0&&this.pad(a,r,"u",.06),this.loops(t,n,a,r,o,.78);return}if(s===25){let f=this.mood.prog[7];e===0&&(this.play("bear","drum:0",r,.6,{level:1}),this.emit(r,"drum",{i:0}),this.pad(f,r,"a",.14,5),this.play("fx","swell",r,.15),this.emit(r,"section",{name:"roll"})),this.play("bear","drum:2",r,.16+e*.035,{level:1}),this.emit(r,"drum",{i:2}),this.play("bell",`bell:${[79,83,86,91,95,91,95,98][e]}`,r,.3+e*.05,{rate:l}),e===7&&(this.scene="fermata",this.fermT=r+c*.6,this.emit(r+c*.5,"fermata",{}),this.stepHook=(d,m)=>{this.scene==="fermata"&&m>this.fermT+5.5&&this.finish()})}}bassline(t,e,n,s=1){let r=Math.pow(2,this.lift/12),o=e.bass+(e.bass<41?12:0);if(t===0&&this.play("frog",`frog:${o}:0`,n,1.05*s,{rate:r}),t===4){let a=Xe(o+7,{pc:e.pc});this.play("frog",`frog:${a>57?a-12:a}:0`,n,.8*s,{rate:r})}}finish(){if(this.scene!=="fermata")return;this.scene="end",this.stepHook=null;let t=this.now()+.02,e=Math.pow(2,this.lift/12),n=this.mood.prog[0].pc.includes(0)&&this.moodI!==1?{pc:[0,4,7],bass:48}:{pc:[9,0,4],bass:45};this.emit(t,"finish",{}),this.emit(t,"clap",{}),this.play("bear","drum:0",t,.85,{level:1}),this.emit(t,"drum",{i:0}),this.play("fx","shimmer",t,.3),this.play("fx","clap:0",t,.4),this.play("fx","clap:2",t+.01,.3);for(let o of new Set([52,57,60,64,67,72].map(a=>Xe(a,n))))this.play("pad",`choir:${o}:a`,t,.13,{rate:e});this.play("frog",`frog:${n.bass}:0`,t,1.2,{rate:e}),[60,64,67,72,76].forEach((o,a)=>this.play("acorn",`acorn:${Xe(o,n)}`,t+a*.012,.6,{rate:e})),[84,88,91,96,100,103].forEach((o,a)=>this.play("bell",`bell:${Xe(o,n)}`,t+a*.06,.55,{rate:e})),this.play("bird",`bird:${Xe(96,n)}:1`,t,.5,{rate:e}),this.play("hum",`hum:${Xe(79,n)}:2`,t,.24,{rate:e}),this.play("owl",`owl:${Xe(67,n)}:2`,t,.7,{rate:e});let s=qt(5),r=t+.5;for(let o=0;o<150;o++){let a=Math.pow(s(),.8)*4.6;o%6===0&&this.emit(r+a,"clap",{v:.75*(1-a/5)}),this.play("fx","clap:"+o%3,r+a,.16*(1-a/5)*(.5+s()),{pan:s()*1.8-.9,rate:.85+s()*.4})}[["bird",1],["frog",1.7],["owl",2.3],["drop",2.8]].forEach(([o,a])=>this.play(o,"call:"+o,t+a,.5)),this.emit(t+6,"after",{}),this.lift0=t+5.5}encore(t=this.now()+.1){this.lift=0,this.bus.gain.setTargetAtTime(.74,this.ct(t),.6),this.scene="encore",this.stepN=Math.ceil((this.stepN+1)/16)*16,this.nextT=Math.max(this.nextT,t),this.times=[]}reset(t){this.setMood(t),this.pat.clear(),this.own.clear(),this.order=[],this.rec.clear(),this.idle=new Set(Se),this.scene="walk",this.solo=null,this.hushAt=0,this.lift=0,this.stepHook=null,this.rollQ=[],this.echoQ=[],this.fills=[],this.stepN=Math.ceil((this.stepN+1)/16)*16,this.times=[],this.bus.gain.setTargetAtTime(.66,this.ct(this.now()),.5)}nature(t,e,n){let s=this.chordAt(this.stepN-1),r=Xe(Math.round(t==="tree"?64+e*9:72+e*10),s);return this.play("fx",`${t}:${r}`,this.now(),{tree:.34,bush:.2,mush:.3}[t],{pan:n,hand:!0}),r}yodel(t,e){if(this.scene!=="walk")return;let n=this.chordAt(this.stepN-1),s=[Xe(Math.round(67+ro(t,0,1)*8),n)];s.push(Xe(s[0]+4,n));let r=this.now();s.forEach((o,a)=>this.play("hum",`hum:${o}:${a}`,r+a*this.beat*.5,.26,{pan:e,hand:!0})),!this.echoQ.some(o=>o.i===0)&&(this.echoQ=[0,1,2].map(o=>({s:Math.ceil((this.stepN+2)/2)*2+o*4,i:o,m:s,v:.17*Math.pow(.6,o),pan:(o%2?-.8:.8)*(e>0?-1:1)})))}roll(){this.scene!=="walk"||this.rollQ.length||(this.rollQ=[...this.order],this.rollN=0)}bloom(t,e,n){this.scene==="walk"&&this.fills.push({track:t,lane:e,one:1,s:n})}cheer(t){this.scene==="finale"&&(this.pick=t),this.fills.push({track:t})}playFill({track:t,lane:e,one:n,s},r,o){if(n){this.voice(t,e,this.chordAt(r),0,o,.85,1,null,!1,1.5),this.emit(o,"flower",{track:t,s});return}let a=this.chordAt(r),c=hn[t].lanes.length,l=this.beat/4;for(let h=0;h<3;h++)this.voice(t,Math.min(c-1,(c>3?1:0)+h),a,0,o+h*l,1.1+h*.1,1,null,!1,3),this.emit(o+h*l,"note",{track:t,lane:h,fill:1})}gliss(t,e){let n=this.now(),s=this.beat/4;if(n-this.lastGliss<s*.92)return!1;this.lastGliss=n;let r=this.chordAt(this.stepN-1),o=Xe(Math.round(79+ro(t,0,1)*19),r,1);return this.play("fx",`bell:${o}`,n,.15,{pan:e,rate:Math.pow(2,this.lift/12),hand:!0}),o<90&&this.play("fx",`drop:${o}`,n,.1,{pan:e,hand:!0}),!0}};var{sin:Dt,cos:Tn,abs:qe,PI:de,min:mn,max:Ye,floor:Gn,exp:Cn,hypot:Vi,random:rn}=Math,Ke=(i,t,e)=>i<t?t:i>e?e:i,sn=(i,t,e)=>i+(t-i)*e,En=(i,t,e)=>{let n=Ke((e-i)/(t-i),0,1);return n*n*(3-2*n)},Oe=(i,t,e,n)=>i+(t-i)*(1-Cn(-e*n)),md=new URLSearchParams(location.search),Sr=md.has("manual"),Wa=document.getElementById("c"),Nn=new ha({canvas:Wa,antialias:!0,powerPreference:"high-performance",preserveDrawingBuffer:Sr});Nn.toneMapping=Zl;Nn.toneMappingExposure=1.05;Nn.shadowMap.enabled=!0;Nn.shadowMap.type=Xl;Nn.setClearColor("#c9bfd8");var xi=new ua,He=new _n(40,1.4,.1,300),Un=1,je=1,yr=mn(devicePixelRatio||1,+md.get("dpr")||1.75);function eu(){Un=innerWidth,je=innerHeight,Nn.setPixelRatio(yr),Nn.setSize(Un,je,!1),He.aspect=Un/je,He.fov=Un/je<1.2?40*mn(1.6,1.25/(Un/je)):40,He.updateProjectionMatrix(),pt&&(pt.uS.uS.value=je*yr/(2*Math.tan(He.fov*de/360)))}Wf();var Rn=new Ta(xi,1);Rn.first();var pt=new Ra(xi),Ne=new to(xi);eu();addEventListener("resize",eu);var tn=null,at=null,st=0,za=0,qh=!1,Yh=0,Yx={now:()=>st};function $x(){let i=window.AudioContext||window.webkitAudioContext;tn=new i({latencyHint:"interactive"}),at=new Fa(tn,{now:Yx.now,toCtx:t=>t-za,live:()=>Sr||tn.state==="running",where:jx,mood:(un.rounds||0)%as.length}),Ne.music=at}function po(){try{navigator.audioSession&&(navigator.audioSession.type="playback")}catch{}tn&&tn.state!=="running"&&!Sr&&tn.resume().catch(()=>{})}function Zx(i){if(tn&&tn.state==="running"&&!Sr){let t=tn.currentTime;qh||(za=st-t,qh=!0,Yh=t);let e=t+za;st=t===Yh?st+mn(i,.02)*.5:Ye(st,e),Yh=t,st>e+.06&&(st=e+.06)}else qh=!1,st+=i,tn&&(za=st-tn.currentTime)}var jh=()=>tn&&tn.state==="running"?Ke(tn.outputLatency||tn.baseLatency||.01,0,.08):0,S={mode:"title",phi:ln[0]-.2,tphi:ln[0]-.2,dir:1,sdir:1,spd:0,camPhi:ln[0]-.03,n:0,tk:.1,tkT:.1,bloom:.06,round:0,idle:0,near:null,focus:0,sec:"",A0:0,solo:null,stage:0,awaitT:0,base:0,encT:0,flash:0},un=(()=>{try{return JSON.parse(localStorage.getItem("o01"))||{}}catch{return{}}})();un.songs=Array.isArray(un.songs)?un.songs.filter(i=>i&&i.p).slice(-6):[];var Jx=()=>{try{localStorage.setItem("o01",JSON.stringify(un))}catch{}};Xh((un.rounds||0)%as.length,1);var Oa=new L,Kx=()=>at&&at.started?at.beatPos(st-jh()):st/.5556,Xa=(i,t)=>Ue(i,t,kh(i,t)),ho=class{constructor(t){this.name=t,this.e=Qf[t](),this.p=this.e.root.position,this.yaw=0,this.tyaw=0,this.sing=0,this.joy=0,this.mv=0,this.state="hide",this.peek=0,this.vis=1,this.lookY=0,this.wob=0,this.sc=.92,this.seed=t.length*1.7+t.charCodeAt(0),xi.add(this.e.root)}face(t,e,n){let s=Lt(t-this.yaw);this.yaw+=s*(1-Cn(-e*n))}pose(t,e,n){let s=this.e,r=s.q,o=t-Gn(t),a=this.mv,c=this.sing;this.sing*=Cn(-e*5),this.joy=Ye(0,this.joy-e);let l=qe(Dt(de*t)),h=a>.05?.13*(l-.55)*a:n*.055*Tn(2*de*(t+.5)),u=a*l*.3+(this.air||0)+c*.13;r.position.y=u,r.scale.set(1-h*.55-c*.05,1+h+c*.12,1-h*.55-c*.05),r.rotation.z=n*.05*Dt(de*t+this.seed)*(1-a)+this.wob*Dt(st*30)*.1,this.wob*=Cn(-e*6),r.rotation.x=a*.1,s.head.rotation.x=-.3*c+n*.06*Tn(2*de*t)+(this.nod||0),s.head.rotation.z=n*.09*Dt(de*t+this.seed*.3),s.head.rotation.y=Oe(s.head.rotation.y,Ke(this.lookY,-.9,.9),7,e),s.blink-=e,s.blink<0&&(s.blink=2+rn()*3.5);let f=s.blink<.12?.1:1,d=this.joy>0||c>.35,m=this.sleep?1:0;if(s.head.eyes.forEach((v,y)=>{v.scale.y=v.userData.s*(m?.13:f),v.visible=!d||m,s.head.joy[y].visible=d&&!m}),s.head.open){let v=c>.22;s.head.open.visible=v,s.head.smile.visible=!v,v&&(s.head.open.scale.y=(s.head.open.userData.s||=s.head.open.scale.y)*(.5+c))}s.beak&&(s.beak[0].rotation.x=-.5*c,s.beak[1].rotation.x=.6*c);let x=s.parts,g=x.arm,p=x.leg,_=x.wing;p&&p.forEach((v,y)=>{let T=v.userData.s;v.rotation.x=a*Dt(de*t+(T>0?0:de))*.8}),g&&g.forEach(v=>{let y=v.userData.s;v.rotation.z=y*(.12+c*1.9+(this.joy>0?1.7+.35*Dt(st*14):0)+n*.12*(1+Tn(2*de*t))+a*.35),v.rotation.x=a*Dt(de*t+(y>0?de:0))*.7-c*.3}),_&&_.forEach(v=>{let y=v.userData.s;v.rotation.z=y*(.05+c*1.5+(this.joy>0?1+.7*Dt(st*26):0)+n*.1*(1+Tn(2*de*t))+a*(.5+.4*Dt(st*22))+(this.air>.1?1+.8*Dt(st*30):0))}),s.ears&&s.ears.forEach(v=>{let y=v.userData.s;v.rotation.z=-y*(.02+c*.35+a*.15*Dt(2*de*t)),v.rotation.x=-.12-a*.35*l+.1*Dt(st*1.7+y)+c*.25}),s.tail&&(s.tail.rotation.y=Dt(de*t+1)*(.12*n+.25*a)+.06*Dt(st*1.3)),s.throat&&s.throat.scale.setScalar(.03+c*.2),s.braids&&s.braids.forEach(v=>{v.rotation.z=v.userData.s*(.08+a*.5*l+.05*Dt(st*1.6)),v.rotation.x=a*.3}),s.hat&&(s.hat.position.y=.25+a*.07*Ye(0,Dt(de*t*2))+c*.05),this.name==="wood"&&c>.05&&(s.head.rotation.x=.55*Dt(st*46)*c),this.name==="leaf"&&c>.05&&(r.rotation.z+=Dt(st*52)*.1*c),this.name==="owl"&&c>.02&&(r.scale.x+=c*.12,r.scale.z+=c*.1),s.root.rotation.y=this.yaw,s.root.scale.setScalar(this.sc*this.vis),s.root.visible=this.vis>.02}},mt=new ho("girl");mt.sc=1.06;var $t=new ho("bear");$t.sc=1;$t.sleep=!0;var Qt={},Wn={},co=[];$t.p.set(0,os,0);function gd(i){let t=Wn[i.name];i.state="hide",i.hp=t.hide,i.p.copy(t.hide),i.yaw=t.phi+(t.info.yaw||0),i.sleep=!!t.info.sleep,i.sc=t.info.big?.9:.95,i.peek=0,i.pt=0,i.air=0,i.mv=0}var $h=[()=>Rn.second(),...Hn.map(i=>()=>{Wn[i]=rd(i,xi)}),...Hn.map(i=>()=>{Qt[i]=new ho(i),gd(Qt[i])}),()=>$x(),()=>Qx(),()=>{Qe=new Da(xi),us=new Ua(Rn),uo=new Na($t.e.bubble)}],Qe,us,uo,br=!1,Is=null;function jx(i){let t=Wn[i];if(!t)return{pan:0,gain:.2};let e=Lt(t.phi-S.camPhi);return{pan:Ke(Dt(e)*1.5,-.9,.9),gain:Ye(.13,1/(1+(e/.5)**2)),d:qe(e)}}var ka,Ls;function Qx(){Ls=new Me,xi.add(Ls);let i=26,t=new Float32Array(i*3),e=new Float32Array(i*3),n=new Float32Array(i),s=["#ffb84a","#ff7f6a","#ffd86a","#8fe6c8","#ff9fd0","#9fc4ff"],r=(c,l,h)=>{let u=c/(l-1);return[sn(-7.4,7.4,u),7.6-2.1*(1-(u*2-1)**2)+h*.9-.2,-2.6+h*3.6-1.2*(1-(u*2-1)**2)]},o=[];for(let c=0;c<2;c++){let l=[];for(let f=0;f<=40;f++)l.push(...r(f,41,c));let h=new Jt;h.setAttribute("position",new jt(new Float32Array(l),3));let u=new pa(h,cn({transparent:!0,v:"varying vec3 w; void main(){ w=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }",f:"varying vec3 w; uniform float uStar; void main(){ gl_FragColor=vec4(.12,.08,.07,.8*step(.02,uStage.w)); }".replace("uniform float uStar; ","")}));u.frustumCulled=!1,Ls.add(u);for(let f=0;f<13;f++){let d=c*13+f,m=r(f,13,c);t.set([m[0],m[1]-.2,m[2]],d*3);let x=new vt(s[d%6]);e.set([x.r,x.g,x.b],d*3),n[d]=qe(f-6)*2+c}}let a=new Jt;a.setAttribute("position",new jt(t,3)),a.setAttribute("col",new jt(e,3)),a.setAttribute("ix",new jt(n,1)),ka=new Es(a,cn({transparent:!0,add:!0,uniforms:{uS:pt.uS.uS,uL:Ba},v:"attribute vec3 col; attribute float ix; varying vec3 c; varying float k; uniform float uS,uL; void main(){ vec4 m=viewMatrix*modelMatrix*vec4(position,1.); k=clamp(uL*16.-ix,0.,1.)*(.8+.2*sin(uT*3.+ix*4.)+.45*uPulse*max(0.,sin(uBeat*3.14159+ix*1.57))); c=col; gl_Position=projectionMatrix*m; gl_PointSize=1.5*uS/-m.z; }",f:`varying vec3 c; varying float k; void main(){ vec2 q=gl_PointCoord*2.-1.; float d=length(q); if(d>1.) discard; float b=smoothstep(.2,.15,length(q*vec2(1.,.86))); gl_FragColor=vec4((c*(b*1.1+pow(1.-d,3.)*.75)+vec3(1.,.95,.8)*smoothstep(.13,.02,d)*.6)*k,1.);
#include <colorspace_fragment>
}`})),ka.frustumCulled=!1,ka.renderOrder=6,Ls.add(ka)}var Ba={value:0},$a={owl:[-2,1,.1],wood:[2,1,.1],bird:[-1.25,1,1.75],drop:[1.25,1,1.75],bell:[-3.75,0,1.5],acorn:[3.75,0,1.5],frog:[-2.5,0,3.5],leaf:[2.5,0,3.5],girl:[0,0,5.1]},ld=i=>{let[t,e,n]=$a[i],s=S.A0,r=new L(t*Tn(s)+n*Dt(s),0,-t*Dt(s)+n*Tn(s));return r.y=e?os:Be(r.x,r.z),r},Ds=new Map,hs=(i,t={})=>(Oa.copy(i).project(He),t.x=(Oa.x*.5+.5)*Un,t.y=(-.5*Oa.y+.5)*je,t.z=Oa.z,t),_r=i=>je/(2*Math.tan(He.fov*de/360))/Ye(1,He.position.distanceTo(i));function oo(i,t,e){let n=null,s=1,r={},o=mn(Un,je),a=(c,l,h)=>{if(hs(c,r),r.z>1)return;let u=e?l*.8:l+o*.045,f=Vi(r.x-i,r.y-t)/u;f<s&&(s=f,n=h)};if(S.mode==="walk")for(let c of Hn){let l=Wn[c];!l||!Qt[c]||qe(Lt(l.phi-S.camPhi))>.75||(l.T.forEach((h,u)=>a(h.wp,_r(h.wp)*.62,{P:l,i:u})),!e&&Qt[c].state==="hide"&&a(Qt[c].p.clone().setY(Qt[c].p.y+.6),_r(Qt[c].p)*.7,{P:l,i:-1}))}if(!e||S.mode!=="walk")for(let c in Qt){let l=Qt[c];l.state!=="follow"&&l.state!=="seat"||(zt.copy(l.p).y+=.55,a(zt,_r(zt)*.6,{a:l}))}return zt.copy($t.p).y+=1.5,e||(a(zt,_r(zt)*1.35,{bear:1}),zt.copy(mt.p).y+=.7,a(zt,_r(zt)*.6,{girl:1})),n}var zt=new L;function qa(i,t,e=14){return new L(i/Un*2-1,1-t/je*2,.5).unproject(He).sub(He.position).normalize().multiplyScalar(e).add(He.position)}var fo=i=>Ke((i/Un-.5)*1.5,-.8,.8);function Va(i,t,e){t<0&&(t=Gn(rn()*i.T.length));let n=i.T[t],s=i.track,r=i.info;i.tap(t),n.glow=1;let o=at.tap(s,t,fo(e)),a=Qt[s];if(a.pt=1,a.sleep=!1,a.wob=1,S.idle=0,i.gone?a.sing=1:(i.hot=st,S.focus=1,S.near=i),pt.ring(n.wp,s,1.25),pt.spark(n.wp,s,9,{speed:2.2,size:.3}),r.water?(Rn.ripple(n.wp.x,n.wp.z,1.3),pt.bits(n.wp,r.bits,7,{kind:2,size:.1,up:2.8,grav:5,life:.9,side:.45})):pt.bits(n.wp,r.bits,r.leafy?26:9,{kind:r.bk??0,size:r.leafy?.24:.15,up:r.leafy?3:1.5,spread:r.leafy?1:.3,grav:1.3,life:2}),o>=0&&pt.toss(n.wp,Ne.slot(s,o),s,.85,c=>{let l=at.pat.get(s);l?Ne.sync(s,l):((at.rec.get(s)||{}).notes||yd).has(o)&&Ne.set(s,o,1),Ne.fl[Se.indexOf(s)*16+o]=1,pt.spark(c,s,5,{speed:1,size:.35}),nu(.4)}),!i.gone){let c=Lt(i.phi-S.phi),l=i.info.water?.2:.17;qe(qe(c)-l)>.06?S.tphi=i.phi-(c<0&&qe(c)<.34?-l:l):S.tphi=S.phi,S.hold=!1}}function xd(i,t){S.idle=0,i.joy=.7,i.wob=.6;let e=hn[i.name].lanes.length;if(i.lane=((i.lane??-1)+1)%e,zt.copy(i.p).y+=i.e.h*.8,pt.ring(zt,i.name,1.2),pt.spark(zt,i.name,8,{speed:1.8,up:1}),at.scene==="finale"||at.scene==="await"||at.scene==="fermata"){at.cheer(i.name),i.sing=1;return}i.sing=1;let n=at.tap(i.name,i.lane,fo(t)),s=zt.clone();pt.toss(s,Ne.slot(i.name,n),i.name,.8,r=>{let o=at.pat.get(i.name);o&&Ne.sync(i.name,o),pt.spark(r,i.name,5,{speed:1,size:.35})})}var Mr=0,nu=i=>{Mr=Ye(Mr,i)};function t_(){S.mode="walk",document.body.classList.add("go"),po(),at.started||at.start(st+.06),pt.spark(mt.p.clone().setY(1.2),"girl",16,{speed:2.4}),mt.joy=.9,[79,84,88,91].forEach((t,e)=>at.play("fx",`bell:${t}`,st+.02+e*.09,.13))}function e_(){at.cue(),mt.sing=1,mt.cueT=st,zt.copy(mt.p).y+=1.4,pt.ring(zt,"girl",3),pt.spark(zt,"girl",26,{speed:4,size:.4}),S.flash=1}function iu(i,t,e){if(po(),S.idle=0,S.touchT=st,!br){S.want=1;return}if(S.mode==="title"){t_(),Ds.set(i,{x:t,y:e,x0:t,y0:e,t:st,kind:"none"});return}let n={x:t,y:e,x0:t,y0:e,t:st,kind:"walk",last:null};Ds.set(i,n);let s=at.scene;if(s==="await"||s==="fermata"){n.kind="sky",e_();return}let r=oo(t,e);if(r&&r.P){n.kind="play",n.soft=r.P.gone,n.last=r.P.T[r.i],Va(r.P,r.i,t),r.P.gone&&vd(t)&&(n.kind="walk",Ya(t),S.hold=!0);return}if(r&&r.a){n.kind="play",n.last=r.a,xd(r.a,t);return}if(S.mode==="walk"){if(r&&r.bear){nu(1),at.play("bear","snore:0",st,.12,{rate:1.25,stop:.3}),zt.copy($t.p).y+=2.4,pt.ring(zt,"bear",1.6),n.kind="forest";return}if(r&&r.girl){mt.joy=.8,mt.sing=.8,at.play("hum",`hum:${[71,74,79][Gn(rn()*3)]}:0`,st,.2,{hand:!0}),at.roll(),n.kind="girl";return}if(_d(t,e,n)){n.kind="forest";return}Ya(t,e),S.hold=!0;return}if(n.kind="sky",r&&r.bear){i_();return}if(S.mode==="encore"&&l_(t,e)){Ed();return}Sd(t,e,1,n)}function _d(i,t,e,n){let s=!vd(i);{let r=-1,o=mn(Un,je)*.055,a={};for(let c=0;c<128;c++)if(Qe.on[c]&&qe(Lt(Qe.phi[c]-S.camPhi))<.6){hs(Qe.head(c,ci),a);let l=Vi(a.x-i,a.y-t);l<o&&(o=l,r=c)}if(r>=0)return e.last!==r&&(e.last=r,n_(r)),s}{let r=us.pick(i,t,S.camPhi,hs,_r,He.position);if(r){if(e.last===r)return s;e.last=r;let o=r.s??1,a=Ke(1-(o-.6)/(r.k==="tree"?.8:1),0,1);at.nature(r.k,a,fo(i)),us.shake(r,st,1),us.top(r,ci);let c=at.moodI;return r.k==="tree"?(pt.bits(ci,[["#9ccb4a","#c9dd62","#6fae3c"],["#ff8a3c","#ffc24a","#e8622c"],["#8fd6e0","#c9b6ff","#6fb8d0"]][c],9,{spread:2.2,up:.3,grav:.5,life:3.4,size:.19}),pt.spark(ci,"#fff0b8",7,{speed:1.6,size:.26})):r.k==="bush"?(pt.bits(ci,[["#9ccb4a","#c9dd62"],["#ff9a3c","#ffd24a"],["#8fd6e0","#c9b6ff"]][c],7,{spread:.7,up:1.9,grav:1.1,life:1.6,size:.15}),pt.spark(ci,"#fff0b8",4,{speed:1.2,size:.2})):(pt.ring(ci,"#ffd9a0",.8,{life:.6}),pt.spark(ci,"#ffd9a0",8,{speed:1.8,size:.24})),r.k!=="tree"&&s}}if(n)return null;if(t<je*.3){let r=qa(i,t,24);return at.yodel(1-t/(je*.3),fo(i)),mt.sing=1,mt.joy=.5,zt.copy(mt.p).y+=1.5,pt.ring(zt,"girl",1.8,{life:1}),pt.spark(r,"girl",8,{speed:1.4,size:.4}),s}return!1}var vd=i=>qe(i/Un-.5)>.3,ci=new L,yd=new Map,Qh=(i,t)=>{let e=at.pat.get(i)||(at.rec.get(i)||{}).notes;return(e&&e.get(t))??0};function n_(i){let t=Se[i>>4],e=i&15;if(Qe.st[i*3+2]>.6)return;Qe.hit(t,e),at.voice(t,Qh(t,e),at.chordAt(at.stepN-1),0,st,.95,1,null,!1,3),Qe.head(i,ci),pt.ring(ci,t,.9),pt.spark(ci,t,7,{speed:1.5,size:.26});let n=Qt[t];n&&n.state==="follow"&&(n.sing=.8)}function i_(){$t.sing=1,$t.joy=.5;let i=S.bb=((S.bb||0)+1)%2;$t.hit=[st,i];let t=(at.scene==="finale",0);at.play("bear","drum:"+i,st+t,.5,{level:1}),zt.copy($t.p).y+=1.1,pt.ring(zt,"bear",2.6),pt.spark(zt,"bear",12,{speed:3})}function Md(i,t,e){let n=Ds.get(i);if(!n)return;let s=t-n.x,r=e-n.y;if(n.x=t,n.y=e,S.idle=0,S.touchT=st,S.mode!=="title"){if(S.mode==="walk"){let o=Vi(t-n.x0,e-n.y0),a=c=>e>je*c&&o>40;(n.kind==="girl"&&o>24||n.kind==="forest"&&a((n.miss||0)>5?.72:.84)||n.kind==="play"&&n.soft&&a(.78)&&!(oo(t,e,1)||yd).P)&&(n.kind="walk",S.hold=!0)}if(n.kind==="walk"&&S.mode==="walk"){let o=oo(t,e,1);if(o&&o.P&&o.i>=0&&o.P.T[o.i]!==n.last&&Vi(t-n.x0,e-n.y0)>24&&(n.last=o.P.T[o.i],Va(o.P,o.i,t),!o.P.gone)){n.kind="play";return}Ya(t,e);return}if(n.kind==="forest"){let o=oo(t,e,1);if(o&&o.P&&o.i>=0){o.P.T[o.i]!==n.last&&(n.last=o.P.T[o.i],o.P.gone||(n.kind="play"),Va(o.P,o.i,t)),n.miss=0;return}n.d=(n.d||0)+Vi(s,r),n.d>10&&(n.d=0,n.miss=_d(t,e,n,1)===null?(n.miss||0)+1:0);return}if(n.kind==="play"){let o=oo(t,e,1);o&&o.P&&o.i>=0&&o.P.T[o.i]!==n.last?(n.last=o.P.T[o.i],Va(o.P,o.i,t)):o&&o.a&&o.a!==n.last&&(n.last=o.a,xd(o.a,t))}n.kind==="sky"&&(n.d=(n.d||0)+Vi(s,r),n.d>14&&(n.d=0,Sd(t,e,0,n)))}}function bd(i){Ds.delete(i),[...Ds.values()].some(t=>t.kind==="walk")||(S.hold=!1)}function Sd(i,t,e,n){if(at.scene==="hush"||at.scene==="gather"){pt.spark(qa(i,t,12),"girl",3,{speed:.5,size:.2});return}let s=qa(i,t,12),r=Object.values(Pa)[Gn(Ke(1-t/je,0,1)*7.99)],o=at.gliss(1-t/je,fo(i));mt.sing=Ye(mt.sing,.5),mt.aim=[i,t,st],e?(pt.ring(s,r,1.5),pt.spark(s,r,26,{speed:3.4,size:.34,life:1.2}),pt.bits(s,["#ffb5d6","#fff2c4","#bfe8ff"],8,{kind:1,up:1,life:3,grav:.8})):pt.spark(s,r,o?6:2,{speed:.7,size:.32,life:1.3})}function Ya(i){let t=(i/Un-.5)*2*Math.tan(He.fov*de/360)*He.aspect*10.6/Sn,e=S.camPhi+t;qe(Lt(e-S.phi))<.03||(S.tphi=S.phi+Lt(e-S.phi))}var s_=i=>{if(i.pointerType==="mouse"&&i.buttons===0&&i.type==="pointermove")return;let t=i.clientX,e=i.clientY;i.type==="pointerdown"?(Wa.setPointerCapture&&(()=>{try{Wa.setPointerCapture(i.pointerId)}catch{}})(),iu(i.pointerId,t,e)):i.type==="pointermove"?Md(i.pointerId,t,e):bd(i.pointerId),i.preventDefault()};for(let i of["pointerdown","pointermove","pointerup","pointercancel"])Wa.addEventListener(i,s_,{passive:!1});for(let i of["touchstart","touchmove","touchend","gesturestart","contextmenu","dblclick","selectstart"])document.addEventListener(i,t=>{i==="touchend"&&po(),t.preventDefault()},{passive:!1});for(let i of["pointerup","click","keydown"])addEventListener(i,po);document.addEventListener("visibilitychange",()=>{document.hidden||(po(),vr=0),Ds.clear(),S.hold=!1,document.hidden&&tn&&!Sr&&tn.suspend()});function r_(i){let t=Qt[i.track];switch(i.type){case"note":t&&(t.state==="follow"||t.state==="seat"||t.state==="leap")&&(t.sing=Ye(t.sing,i.solo?1:.8),t.dirty=1,zt.copy(t.p).y+=t.e.h*.95,rn()<.8&&pt.spark(zt,i.track,i.solo||i.fill?6:2,{speed:i.solo?1.8:.7,up:.9,size:.24,life:.7})),i.s!==void 0&&(Ne.hit(i.track,i.s),Qe&&Qe.hit(i.track,i.s)),uo&&uo.hit(i.track);break;case"flower":{Qe.hit(i.track,i.s),t&&(t.sing=Ye(t.sing,.7)),Qe.head(Se.indexOf(i.track)*16+i.s,zt),pt.ring(zt,i.track,.8,{life:.7}),pt.spark(zt,i.track,6,{speed:1.2,up:.8,size:.26});break}case"echo":{let e=Ue(S.camPhi+de+(i.pan>0?.5:-.5)*(1-i.i*.12),17+i.i*6,11.4+i.i*.8);for(let n=0;n<2;n++)pt.ring(e,"girl",6.5-i.i*.8,{delay:n*.2,life:1.5,a:1-i.i*.2});pt.spark(e,"girl",10-i.i*3,{speed:1.4,size:.5});break}case"step":i.g===2?pt.bits(zt.copy(mt.p).setY(mt.p.y+.08),["#e8562c","#ff9a30","#ffcf45"],4,{kind:1,up:1.5,side:.6,size:.16,life:1.1,grav:1.6}):i.g===1&&Rn.ripple(mt.p.x+Tn(S.phi)*.4,mt.p.z-Dt(S.phi)*.4-.9,.6);break;case"call":{let e=Wn[i.track];if(!e||e.gone)break;let n=e.world(0,1.9,.6);for(let s=0;s<3;s++)pt.ring(n,i.track,1.25+s*.35,{delay:s*.24,life:1.25,a:.8,thin:1});e.T.forEach((s,r)=>hd(r*.12,()=>{s.hit>.6&&(s.hit=.12,s.glow=.8,pt.spark(s.wp,i.track,2,{speed:.5,size:.3}))})),Qt[i.track].pt=Ye(Qt[i.track].pt||0,.55);break}case"join":a_(i);break;case"snore":$t.sn=[i.t,i.k];break;case"hush":us&&us.settle(),S.mode="hush",S.sec="hush",S.A0=o_(S.camPhi),S.tkT=4,S.hold=!1,S.tphi=S.phi;for(let e in Qt)Qt[e].joy=0;Ad(1);break;case"wake":$t.sleep=!1,$t.wokeT=st,Mr=1,zt.copy($t.e.bubble.getWorldPosition(new L)),pt.spark(zt,"#bfeaff",22,{speed:2.6,size:.22}),pt.ring(zt,"#dff6ff",1.2),$t.e.bubble.visible=!1;break;case"gather":S.sec="gather",S.stageT=st,Hn.forEach((e,n)=>ud(Qt[e],ld(e),.1+n*.28,4.2)),ud(mt,ld("girl"),.2,4.6),Ls.rotation.y=S.A0;break;case"await":S.mode="stage",S.sec="await",S.awaitT=st;break;case"finale":S.mode="stage",S.tkT=5;break;case"section":if(S.sec=i.name,S.secT=st,i.name==="C"){S.flash=1,Ga(60);for(let e in Qt)Qt[e].joy=1.2;mt.joy=1.2}i.name==="A"&&Ga(20);break;case"solo":S.solo=i.track,Qt[i.track]&&(Qt[i.track].joy=.5);break;case"drum":{let e=i.i;$t.hit=[st,e===2?S.rr=1-(S.rr||0):e],$t.sing=Ye($t.sing,e===0?.8:.4),e===0&&(S.kick=1,Rn.stumpU.uHit.value=1,zt.copy($t.p),zt.y=os+.06,pt.ring(zt,"bear",4.4,{flat:1,life:.8,a:.6}));break}case"bar":(S.sec==="C"||S.sec==="end")&&fd();break;case"lead":if(S.mode==="stage"){let e=(i.m-64)/20,n=new L(sn(-4.5,4.5,rn()),os+3.2+e*2.6,-1.5).applyAxisAngle(su,S.A0);pt.spark(n,"#ffe29a",3,{speed:.5,size:.3,life:1.1,grav:-.3})}break;case"clap":if(Rn.clapU.uClap.value=Ye(Rn.clapU.uClap.value,i.v??1),!i.v)for(let e in Qt)rn()<.5&&(Qt[e].wob=.3);break;case"fermata":S.sec="fermata",S.awaitT=st;break;case"finish":S.sec="end",S.flash=1.4,S.secT=st,Ga(90);for(let e=0;e<6;e++)hd(e*.22,fd);for(let e in Qt)Qt[e].joy=5;mt.joy=5,$t.joy=5;break;case"after":c_();break}}var su=new L(0,1,0),Ha=[],hd=(i,t)=>Ha.push([st+i,t]),o_=i=>{let t=0,e=9;return ln.forEach(n=>{let s=qe(Lt(n-i));s<e&&(e=s,t=n)}),t};function a_(i){let t=Qt[i.track],e=Wn[i.track];e.gone=!0,S.n=i.n,S.tkT=[.1,.62,1,1.4,1.8,2.15,2.5,2.85,3.15][i.n],Ne.sync(i.track,at.pat.get(i.track)),t.sleep=!1,t.joy=2.6,t.state="leap",t.lt=0,t.from=t.p.clone(),co.push(t),t.slot=co.length-1,t.lane=-1,zt.copy(t.p).y+=.6,pt.ring(zt,i.track,3.2,{life:1.1}),pt.spark(zt,i.track,34,{speed:4,size:.4,life:1.2}),pt.bits(zt,e.info.bits,22,{kind:e.info.bk??0,up:3,size:.2,life:2.4,spread:.6}),mt.joy=1.6;for(let n of co)n.joy=Ye(n.joy,1);nu(1),S.focus=0}function ud(i,t,e,n){i.state="run",i.rt=-e,i.rd=n,i.from=i.p.clone(),i.to=t}function Ga(i){for(let t=0;t<i;t++){let e=new L((rn()-.5)*13,os+4+rn()*4,(rn()-.3)*7).applyAxisAngle(su,S.A0);pt.bits(e,["#ffb5d6","#ffe0ee","#fff2c4","#ffd98a","#c4ecff"],1,{kind:1,size:.16,up:-.1,life:5.5,grav:.75,delay:1.5,side:.5})}}function fd(){let i=new L((rn()-.5)*13,os+5.5+rn()*3.2,-5-rn()*4).applyAxisAngle(su,S.A0),t=Object.values(Pa)[Gn(rn()*9)];pt.spark(i,t,44,{speed:5.4,size:.5,life:1.5,grav:1}),pt.spark(i,"#fff3c8",14,{speed:2.4,size:.4,life:1.1}),pt.ring(i,t,2.6,{life:.7})}var wd=0,Ad=i=>{wd=i};function c_(){S.mode="encore",S.sec="encore",S.encT=st,at.encore(st+.1);let i=[...at.pat].map(([t,e])=>[t,[...e]]);un.songs.push({m:at.moodI,p:i}),un.songs=un.songs.slice(-6),un.rounds=(un.rounds||0)+1,Jx(),Td(un.songs[un.songs.length-1],!0)}var lo=new L,l_=(i,t)=>{let e=hs(lo);return e.z<1&&Vi(e.x-i,e.y-t)<je*.3&&st-S.encT>2};function Ed(){S.mode==="encore"&&(S.mode="dawn",S.dawnT=st,S.tkT=6,mt.joy=1,at.play("fx","swell",st,.08),[72,76,79,84,88,91].forEach((i,t)=>at.play("fx",`bell:${i}`,st+t*.16,.12)),pt.spark(qa(Un/2,je*.3,13),"#ffe6a0",40,{speed:4,size:.4}))}function h_(){S.round++,at.reset((un.rounds||S.round)%as.length);for(let[i]of[...f_()])Ne.sync(i,new Map);co.length=0,Qe.clear();for(let i of Hn){let t=Qt[i];Wn[i].gone=!1,pt.spark(t.p.clone().setY(t.p.y+.5),i,14,{speed:2.4}),gd(t),t.vis=.01}S.n=0,S.tk=S.tkT=0,S.tkT=.1,S.mode="walk",S.sec="",S.phi=S.tphi=S.A0-.36,S.camPhi=S.A0,S.base=mn(.5,S.round*.2),$t.sleep=!0,$t.e.bubble.visible=!0,mt.state="walk",Ad(0),S.solo=null}var u_=()=>ln[Hn.indexOf("leaf")],f_=()=>Object.entries(Qt),ao=[];function Td(i,t){if(!Ne)return;let e=new to(xi);e.m.scale.setScalar(.001);for(let[s,r]of i.p)e.sync(s,new Map(r));let n=ao.length%6;if(ao.push({w:e,i:n,t:t?0:1,song:i}),ao.length>6){let s=ao.shift();xi.remove(s.w.m)}}var ke={phi:S.camPhi,r:27.5,y:4.4,lx:0,ly:2.45,lz:0,x:0};function d_(i){let t={r:27.5,y:4.6,lx:0,ly:1.45,lz:0,x:0,k:1.7},e=S.camPhi,n=st-(S.secT||0);if(S.mode==="title")t.y=4.2,t.ly=2.15,t.r=27.2;else if(S.mode==="walk"){let a=S.focus;t.r=27.5-2.2*a,t.y=4.6-.25*a,t.ly=1.45-.75*a,t.k=2}else{if(e=S.A0+.035*Dt(st*.21),t.r=15,t.y=4.7,t.ly=4.15,t.k=1.25,S.sec==="hush"&&(t.r=10.5,t.y=4.1,t.ly=3.6,t.k=.9),S.sec==="gather"&&(t.r=15.5,t.y=5,t.ly=3.9,t.k=.8),S.sec==="drum"&&(t.r=9.6,t.y=3.9,t.ly=3.75,t.k=2.2),S.sec==="A"&&(e=S.A0+.16*Dt(n*.24),t.r=14.6-.4*Dt(n*.3)),S.sec==="B"){let a=S.solo&&$a[S.solo];a&&(t.r=11.4,t.y=4.2,t.x=a[0]*.42,t.lx=a[0]*.6,t.ly=3.35,t.k=2.6)}if(S.sec==="C"&&(e=S.A0+.2*Dt(n*.27),t.r=16.2+.8*Dt(n*.2),t.y=5.3,t.ly=4.7,t.k=1.2),(S.sec==="roll"||S.sec==="fermata")&&(t.r=11.4,t.y=3.9,t.ly=3.3,t.k=1.6),S.sec==="end"&&(t.r=16.6,t.y=5.2,t.ly=4.9,t.k=3),S.mode==="dawn"){let a=En(1.5,6,st-S.dawnT);t.r=sn(15.5,27.5,a),t.y=4.7,t.ly=sn(4.6,1.5,a)}}ke.phi+=Lt(e-ke.phi)*(1-Cn(-i*(S.mode==="walk"||S.mode==="title"?60:1.6)));for(let a of["r","y","lx","ly","lz","x"])ke[a]=Oe(ke[a],t[a],t.k,i);let s=Tn(ke.phi),r=Dt(ke.phi),o=1.06-.06*S.flash;He.position.set(r*ke.r+s*ke.x,ke.y+.05*Dt(st*.5),s*ke.r-r*ke.x),He.lookAt(s*ke.lx+r*ke.lz,ke.ly-.05*S.kick,-r*ke.lx+s*ke.lz),He.updateMatrixWorld()}S.kick=0;function ru(i){if(Zx(i),at){at.tick();for(let h of at.drain(st-jh()))r_(h)}for(let h=Ha.length-1;h>=0;h--)Ha[h][0]<=st&&Ha.splice(h,1)[0][1]();let t=Kx(),e=S.n>0||S.mode==="stage",n=S.sec==="hush",s=n?0:Ke(.25+S.n*.11,0,1);if(S.idle+=i,S.kick*=Cn(-i*6),S.flash*=Cn(-i*2.2),Ut.uT.value=st,Ut.uBeat.value=t%64,Ut.uPulse.value=Oe(Ut.uPulse.value,n?0:Ke(S.n/6,.12,1.25),2,i),Ut.uSway.value=Oe(Ut.uSway.value,n?.05:1,2,i),S.tk=Oe(S.tk,S.tkT,S.mode==="dawn"?.75:.8,i),Rn.time(S.tk),Ut.uBloom.value=Oe(Ut.uBloom.value,Ke(S.base+.1+S.n/8,0,1.1),1.2,i),Rn.stumpU.uHit.value*=Cn(-i*2.6),at&&at.brook(S.mode==="walk"?Cn(-((Lt(ln[4]-S.camPhi)/.33)**2)):0),S.mode==="walk"||S.mode==="title"){let h=Lt(S.tphi-S.phi),u=qe(h)>.012;if(u&&(S.dir=h>0?1:-1),S.hold)for(let g of Ds.values())g.kind==="walk"&&Ya(g.x);if(S.spd=Oe(S.spd,u?mn(.2,qe(h)*2.2):0,7,i),S.phi+=Ke(h,-S.spd*i,S.spd*i),S.sdir=Oe(S.sdir,S.dir,2.4,i),at&&(at.walking=S.spd>.05,at.ground=qe(Lt(S.phi-ln[4]))<.105?1:qe(Lt(S.phi-u_()))<.2?2:0),Qe&&S.mode==="walk"){if(S.phi0!==void 0)for(let g of Qe.passed(S.phi0,S.phi))at.bloom(Se[g>>4],Qh(Se[g>>4],g&15),g&15);S.phi0=S.phi}mt.mv=Oe(mt.mv,S.spd>.04?1:0,8,i),mt.p.copy(Xa(S.phi,Sn)),mt.face(S.phi+(mt.mv>.3?S.dir*1.12:S.mode==="walk"&&S.near&&S.nd<.4?Lt(S.near.phi-S.phi)>0?.42:-.42:S.dir*.3),8,i);let f=null,d=9;for(let g of Hn){let p=Wn[g];if(!p||p.gone)continue;let _=qe(Lt(p.phi-S.phi));_<d&&(d=_,f=p)}S.near=f,S.nd=d;let m=f&&d<.4&&S.mode==="walk";S.focus=Oe(S.focus,m?st-f.hot<6?1:.35:0,2.2,i),mt.lookY=m&&mt.mv<.4?Lt(f.phi-S.phi)*2.2-S.dir*.1:mt.mv<.4&&S.mode==="title"?-.1:0;let x=S.mode==="title"?ln[0]-.03:m?S.phi+Lt(f.phi-S.phi)*.88:S.phi+S.sdir*.1;if(S.camPhi+=Lt(x-S.camPhi)*(1-Cn(-i*1.9)),S.mode==="walk"&&f&&d>.3&&S.idle>4.5&&!S.hold&&!u&&(S.tphi=S.phi+Lt(f.phi-S.phi)*(1-.17/d)),S.mode==="walk"&&f&&!m&&Gn(t)!==S.gb&&(S.idle>2.5||S.n<1)){S.gb=Gn(t);let g=Lt(f.phi-S.phi)>0?1:-1,p=S.gb%4,_=Xa(S.phi+g*(.09+p*.055),Sn-.3);_.y+=.5+.25*(p%2),pt.spark(_,f.track,5,{speed:.5,size:.4,up:.5}),pt.ring(_,f.track,.5,{life:.6})}if(S.mode==="walk"&&m&&S.idle>3&&Gn(t)!==S.gb){S.gb=Gn(t);let g=f.T[S.gb%f.T.length];g.hit=mn(g.hit,.1),pt.ring(g.wp,f.track,.95,{life:.8,a:.9}),pt.spark(g.wp,f.track,2,{speed:.5})}}let r=S.mode==="stage"||S.mode==="encore";for(let h in Qt){let u=Qt[h],f=Wn[h];if(u.state==="hide"){let d=at&&at.rec.has(h);u.pt=d?1:Ye(0,(u.pt||0)-i*.45),u.peek=Oe(u.peek,d?1:u.pt>.05?.6:.16+.08*Dt(st*1.1+u.seed),7,i),u.p.copy(u.hp),u.p.y+=f.info.up*u.peek,u.yaw=f.phi,u.lookY=Lt(Math.atan2(mt.p.x-u.p.x,mt.p.z-u.p.z)-u.yaw),u.vis=Oe(u.vis,1,3,i),u.pose(t,i,d?.9:.15)}else if(u.state==="leap"){u.lt+=i;let d=mn(1,u.lt/1.15),m=tu(u);u.p.lerpVectors(u.from,m,En(0,1,d)),u.p.y=sn(u.from.y,m.y,d)+Dt(de*d)*2.3,u.yaw=f.phi+d*d*6.283,u.air=.2,u.mv=0,u.pose(t,i,.4),d>=1&&(u.air=0,u.state="follow",u.yaw=f.phi,zt.copy(u.p),pt.ring(zt.setY(u.p.y+.06),h,1.6,{flat:1}),pt.bits(u.p,["#cfe89a","#a9d66a","#e8d7a8"],6,{up:1.6,size:.1}))}else if(u.state==="follow"){let d=tu(u),m=d.x-u.p.x,x=d.z-u.p.z,g=Vi(m,x),p=mn(g*3.2,5.2);g>.001&&(u.p.x+=m/g*mn(g,p*i),u.p.z+=x/g*mn(g,p*i)),u.p.y=Oe(u.p.y,Ye(d.y,kh(Math.atan2(u.p.x,u.p.z),Vi(u.p.x,u.p.z))),14,i),u.mv=Oe(u.mv,p>.7?1:0,7,i),u.face(u.mv>.4?Math.atan2(m,x):S.camPhi-Ke(Lt(Math.atan2(u.p.x,u.p.z)-S.camPhi)*2.2,-.6,.6),7,i),u.lookY=u.mv>.4?0:Ke(Lt(Math.atan2(mt.p.x-u.p.x,mt.p.z-u.p.z)-u.yaw)*.5,-.6,.6),u.pose(t+u.slot*0,i,s)}else if(u.state==="run"){u.rt+=i;let d=Ke(u.rt/u.rd,0,1);u.p.lerpVectors(u.from,u.to,En(0,1,d)),u.p.y=sn(Ye(Be(u.p.x,u.p.z),-.1),u.to.y,En(.8,1,d))+(u.to.y>1.7?Dt(de*En(.75,1,d))*.8:0),u.mv=d>0&&d<1?1:0,u.face(d<1?Math.atan2(u.to.x-u.from.x,u.to.z-u.from.z):S.A0,6,i),u.pose(t,i,.3),d>=1&&(u.state="seat",u.p.copy(u.to),u.wob=.5)}else if(u.state==="seat"){u.mv=0;let d=Math.atan2(He.position.x-u.p.x,He.position.z-u.p.z),m=S.sec==="await"||S.sec==="fermata"||S.sec==="roll";u.face(m?d:S.A0-$a[h][0]*.1+.25*Dt(t*de/4+u.seed)*s,4,i),u.lookY=S.sec==="B"&&S.solo&&S.solo!==h?Ke(Lt(Math.atan2(Qt[S.solo].p.x-u.p.x,Qt[S.solo].p.z-u.p.z)-u.yaw),-.8,.8):0;let x=S.sec==="C"?1.5:S.sec==="B"&&S.solo===h?1.7:1;u.air=S.sec==="C"||S.sec==="end"?.22*qe(Dt(de*t)):0,u.sc=Oe(u.sc,S.sec==="B"&&S.solo===h?1.42:1.16,5,i),u.pose(t,i,m?.12:s*x)}}if(S.mode!=="walk"&&S.mode!=="title"&&mt.state==="run"){mt.rt+=i;let h=Ke(mt.rt/mt.rd,0,1);mt.p.lerpVectors(mt.from,mt.to,En(0,1,h)),mt.p.y=Ye(Be(mt.p.x,mt.p.z),0),mt.mv=h<1&&h>0?1:0,mt.face(h<1?S.A0+de*.85:S.A0,5,i),h>=1&&(mt.state="seat")}if(mt.state==="seat"){mt.mv=0;let h=S.sec==="await"||S.sec==="fermata"||S.sec==="roll"||S.sec==="end"||S.mode==="encore";mt.face(S.A0+(h?.12:de*.78+.35*Dt(t*de/8)),4.5,i),mt.air=S.sec==="C"?.16*qe(Dt(de*t)):0}mt.pose(t,i,n?.05:Ye(.35,s*.8));{let h=mt.e.parts.arm[1],u=mt.e.parts.arm[0],f=mt.e.wand,d=mt.state==="seat",m=S.sec==="await"||S.sec==="fermata";if(d){let g=m?0:1,p=m?2.5+.06*Dt(st*3):1.5+.85*Tn(de*t);h.rotation.z=Oe(h.rotation.z,p+mt.sing*.6,18,i),h.rotation.x=-.35+g*.4*Dt(de*t),u.rotation.z=-(m?.5:1.2+.6*Tn(de*t+1))-mt.sing*.5}f.rotation.x=d?.2:1.1;let x=m?.075+.03*Dt(st*6):.045+.03*mt.sing;mt.e.tip.scale.setScalar(x),(m||mt.sing>.3)&&rn()<i*22&&pt.spark(mt.e.tip.getWorldPosition(zt),"girl",1,{speed:.5,size:.34}),m&&Gn(t)!==S.gb&&(S.gb=Gn(t),pt.ring(mt.e.tip.getWorldPosition(zt),"girl",1.5+S.gb%2*.5,{life:1}))}m_(t,i,s,r);{let h=S.mode==="walk"||S.mode==="title"||S.mode==="dawn"&&st-S.dawnT>4?0:1;if(S.part=Ke((S.part||0)+(h?i/.95:-i/1.1),0,1),S.part!==S.partO){S.partO=S.part;let u=En(0,1,S.part);Rn.part(S.A0,u);for(let f of Hn){let d=Wn[f];d&&qe(Lt(d.phi-S.A0))<.68&&(d.g.visible=u<.995,d.g.scale.setScalar(Ye(.001,1-u)))}}}let o=S.wk=Oe(S.wk||0,wd,.9,i),a=S.mode==="walk"||S.mode==="title"?S.camPhi:ke.phi;Ne.u.uA.value=Oe(Ne.u.uA.value,S.mode==="title"?0:n?.25:.85+.1*S.kick,1.6,i),Ne.u.uB.value=sn(.12+.24*mn(1,S.n/3),.1,o),Ne.u.uR.value.set(sn(.44,.7,o),sn(.075,.041,o)),Ne.m.rotation.set(0,a,0);let c=sn(0,-3.2,o);Ne.m.position.set(Dt(a)*c,sn(7.15,6.1,o),Tn(a)*c),Ne.m.scale.setScalar(sn(2.5,4.7,o)*(1+.02*S.kick)),Ne.m.updateMatrixWorld(),Ne.update(i,at&&at.started?at.pos(st-jh()):st*1.8);let l=S.mode==="dawn"?1-En(0,3.5,st-S.dawnT):S.sec==="gather"||r?1:0;Ut.uMoon.value=Oe(Ut.uMoon.value,l,.8,i),lo.set(-Dt(ke.phi)*3.2,6.1-(1-Ut.uMoon.value)*5,-Tn(ke.phi)*3.2),Rn.moonU.uMD.value.copy(lo).sub(He.position).normalize(),S.mode==="encore"&&st-S.encT>6&&Gn(t/8)!==S.mb&&(S.mb=Gn(t/8),pt.ring(lo,"#ffe9b0",5.2,{life:2.2,a:.5})),S.stage=Oe(S.stage,S.sec==="gather"||S.sec==="await"?.7:r||S.sec==="end"?1.45:0,1.1,i),Ut.uStage.value.set(Dt(S.A0)*7.4,os+4.6,Tn(S.A0)*7.4,S.stage*1.45*(1+.28*S.kick+.5*S.flash)),Ba.value=Oe(Ba.value,S.sec==="gather"||r||S.mode==="stage"?1.7:0,.7,i),Ls&&(Ls.visible=Ba.value>.02),(S.sec==="C"||S.sec==="end")&&rn()<i*9&&Ga(1),S.mode==="encore"&&st-S.encT>70&&S.idle>30&&Ed(),S.mode==="dawn"&&st-S.dawnT>5.2&&h_(),ao.forEach((h,u)=>{h.t=mn(1,h.t+i*.35);let f=a+[-.52,.5,-.95,.9,-.3,.3][h.i],d=h.w.m,m=En(0,1,h.t),x=9.6+[0,.7,.2,.4,2.3,2.6][h.i];d.position.set(Dt(f+de)*sn(3,19,m),sn(6,x,m),Tn(f+de)*sn(3,19,m)),d.rotation.set(0,a,0),d.scale.setScalar(sn(4.7,1.25,m)*(h.on?1.15:1)),h.w.u.uA.value=.5+.4*Ut.uStar.value,h.w.update(i,at&&at.started?at.pos(st):st*1.8)}),Qe&&(Qe.m.visible=S.mode==="walk"||S.mode==="title"||S.mode==="hush",Qe.m.visible&&Qe.update(i,Ne,Qh,S.camPhi),us.update(st),uo.update(i,at.order,at.started?at.pos(st)/16:0),Xh(S.mode==="dawn"?(un.rounds||0)%as.length:at.moodI,1-Cn(-i*.9)),Rn.clapU.uClap.value*=Cn(-i*7));for(let h of Hn)Wn[h]&&Wn[h].update(i,t,Ut.uPulse.value);if(rn()<i*.8&&S.mode!=="stage"){let h=Ue(S.camPhi+(rn()-.5)*.8,10+rn()*7,6.5);pt.bits(h,["#9ccb4a","#c9dd62","#e9d56a"],1,{life:7,up:-.1,grav:.55,size:.16})}pt.uF.uC.value.set(Dt(S.camPhi)*11,r?1.4:0,Tn(S.camPhi)*11),pt.update(i),d_(i),Rn.follow(ke.phi,Ue(ke.phi,S.mode==="walk"||S.mode==="title"?13.5:3))}var p_=[[-.255,16.5],[.195,16.9],[.255,16.2],[-.235,15.5],[.185,15.7],[.285,17.15],[-.315,17],[.315,15.5]];function tu(i){let t=S.near;if(S.mode==="walk"&&t&&S.nd<.27&&S.spd<.05){let r=Lt(t.phi-S.phi)>=0?1:-1,[o,a]=p_[i.slot%8];return Xa(t.phi+r*o,a)}let e=i.slot,n=e>>1,s=e&1;return Xa(S.phi-S.sdir*(.085+n*.066+s*.022),Sn+(s?.62:-.72)-(1-qe(S.sdir))*(n*.25+.2))}function m_(i,t,e,n){let s=$t.e,r=s.parts.arm;$t.face(S.mode==="walk"||S.mode==="title"?S.camPhi+.2:ke.phi,1.2,t),Mr*=Cn(-t*2.2);let o=$t.sleep?.34:0;$t.nod=Oe($t.nod||0,o,3,t);let a=$t.sleep?0:e*.8;if($t.lookY=!$t.sleep&&S.sec==="B"&&S.solo?Ke($a[S.solo][0]*.18,-.5,.5):0,$t.pose(i,t,a),s.q.position.y=mn(s.q.position.y,.14),$t.sleep){let[c,l]=$t.sn||[st-1,0],h=Ke((st-c)/1.9,0,1),u=l?1-En(0,1,h):En(0,1,h);s.q.scale.set(1+u*.035,1+u*.045,1+u*.05),s.head.rotation.x=.34-u*.1,s.head.rotation.z=.12+Mr*.12*Dt(st*22);let f=(l?.1+.3*En(0,.9,h):.4-.28*En(0,.6,h))*(1+S.n*.1)*(1+.12*Mr*Dt(st*30));s.bubble.scale.setScalar(f),s.bubble.position.set(.2,-.2-f*.1,.66+f*.8),s.bubble.visible=!0,r.forEach(d=>{d.rotation.z=d.userData.s*.1,d.rotation.x=-.25})}else{let c=st-($t.wokeT||0);if(c<3.4&&S.sec==="hush"){let l=En(.3,1.2,c)*(1-En(2.2,3.2,c));s.head.rotation.x=-.35*l,s.head.open.visible=l>.1,s.head.smile.visible=l<=.1,s.head.open.scale.y=.1+.2*l,r.forEach(h=>{h.rotation.z=h.userData.s*(.1+2.4*l)}),s.head.eyes.forEach(h=>h.scale.y=h.userData.s*(l>.2?.13:1))}else if(n||S.sec==="gather"){let l=$t.hit;r.forEach((u,f)=>{let d=l&&l[1]===f?Cn(-(st-l[0])*7):0,m=S.sec==="gather"||S.mode==="encore"?.5:1;u.rotation.x=sn(-.3,-1.35,m)+d*.95,u.rotation.z=u.userData.s*(sn(.1,.28,m)-d*.75),$t.joy>.1&&S.sec==="end"&&(u.rotation.z=u.userData.s*(2.3+.3*Dt(st*12)),u.rotation.x=-.2)});let h=l?Cn(-(st-l[0])*9):0;s.q.scale.x+=h*.05,s.q.scale.z+=h*.06,s.q.scale.y-=h*.05}}}var vr=0,Zh=0,dd=0,Jh=0,Kh=0,pd=0,Sv=performance.now(),Za={boot:0,ready:0};function Cd(i){let t=performance.now();for(;Jh<$h.length&&performance.now()-t<i;)$h[Jh++]();if(Jh===$h.length&&!br)br=!0,Za.ready=performance.now(),un.songs.forEach(e=>Td(e)),document.body.classList.add("ready"),Is=at.warmList(),S.want&&iu(-1,Un/2,je/2);else if(Is&&Is.length)for(;Is.length&&performance.now()-t<i*.5;)at.buf(Is.shift())}function ou(){Nn.render(xi,He),pd||(pd=1,Za.boot=performance.now(),document.body.classList.add("drawn"))}function Rd(i){requestAnimationFrame(Rd);let t=vr?mn(.05,(i-vr)/1e3):.016;if(vr&&!document.hidden&&(Kh+=i-vr,++dd===45)){let e=Kh/45;dd=Kh=0,br&&(!Is||!Is.length)&&(e>21?++Zh>=2&&(Zh=0,yr>1.05?(yr=Ye(1,yr*.84),eu()):S.half=1):Zh=0),Za.ms=e}vr=i,ru(t),S.half&&(Nn.shadowMap.autoUpdate=!1,Nn.shadowMap.needsUpdate=S.hf=!S.hf),ou(),Cd(br?5:14)}var wv=window.__game={S,perf:Za,state:()=>({mode:S.mode,sec:S.sec,n:S.n,scene:at&&at.scene,t:st,phi:S.phi,order:at?[...at.order]:[],pats:at?[...at.pat].map(([i,t])=>[i,[...t]]):[],lift:at&&at.lift,near:S.near&&S.near.track,round:S.round,mood:at&&at.moodI,songs:un.songs.length,beads:Ne.on.reduce((i,t)=>i+(t?1:0),0),calls:Nn.info.render.calls,tris:Nn.info.render.triangles,dpr:yr,ctx:tn&&tn.state}),step(i,t=1/30){for(let e=0,n=Math.round(i/t);e<n;e++)ru(t);return st},draw(){ou()},finishLoad(){for(;!br;)Cd(1e9)},down:iu,move:Md,up:bd,targets:i=>Wn[i].T.map(t=>hs(t.wp)),animal:i=>hs(Qt[i].p.clone().setY(Qt[i].p.y+.55)),moon:()=>hs(lo),bearXY:()=>hs($t.p.clone().setY($t.p.y+1.5)),goto(i){S.phi=S.tphi=ln[Hn.indexOf(i)]-.17,S.camPhi=ln[Hn.indexOf(i)]-.05,co.forEach(t=>t.p.copy(tu(t)))},get music(){return at},get ani(){return Qt},get living(){return{flowers:Qe,nature:us,dream:uo}},girl:mt,bear:$t,world:Rn,fx:pt,wheel:Ne,cam:He,rd:Nn,THREEinfo:Nn.info};Sr?(ru(.001),ou()):requestAnimationFrame(Rd);
/*! Bundled license information:

three/build/three.module.js:
  (**
   * @license
   * Copyright 2010-2024 Three.js Authors
   * SPDX-License-Identifier: MIT
   *)
*/
