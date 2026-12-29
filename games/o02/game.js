var lc=0,Mj=1,cc=2;var Sl=1,Ka=2,_n=3,Mn=0,xe=1,$e=2,Ln=0,Pi=1,Sj=2,yj=3,bj=4,hc=5,ni=100,fc=101,uc=102,dc=103,pc=104,mc=200,kc=201,gc=202,xc=203,So=204,yo=205,_c=206,vc=207,$c=208,Mc=209,Sc=210,yc=211,bc=212,Ac=213,Ec=214,bo=0,Ao=1,Eo=2,Fi=3,wo=4,To=5,Co=6,Io=7,yl=0,wc=1,Tc=2,Fn=0,Cc=1,Ic=2,Rc=3,Uc=4,Pc=5,Dc=6,Ja=7;var bl=300,Ni=301,Bi=302,Ro=303,Uo=304,Ar=306,Po=1e3,ri=1001,Do=1002,Ie=1003,Oc=1004;var ys=1005;var nn=1006,zr=1007;var oi=1008;var Sn=1009,Al=1010,El=1011,ps=1012,Xa=1013,ai=1014,hn=1015,xs=1016,qa=1017,Za=1018,zi=1020,wl=35902,Tl=1021,Cl=1022,sn=1023,Il=1024,Rl=1025,Di=1026,Gi=1027,tj=1028,ej=1029,Ul=1030,nj=1031;var ij=1033,Ks=33776,Js=33777,Xs=33778,qs=33779,Oo=35840,Lo=35841,Fo=35842,No=35843,Bo=36196,zo=37492,Go=37496,Wo=37808,Ho=37809,Vo=37810,Yo=37811,Qo=37812,Ko=37813,Jo=37814,Xo=37815,qo=37816,Zo=37817,ta=37818,ea=37819,na=37820,ia=37821,Zs=36492,sa=36494,ra=36495,Pl=36283,oa=36284,aa=36285,ja=36286;var er=2300,la=2301,Gr=2302,Aj=2400,Ej=2401,wj=2402;var Lc=3200,Fc=3201;var Dl=0,Nc=1,On="",Ge="srgb",zn="srgb-linear",sj="display-p3",Er="display-p3-linear",nr="linear",ee="srgb",ir="rec709",sr="p3";var gi=7680;var Tj=519,Bc=512,zc=513,Gc=514,Ol=515,Wc=516,Hc=517,Vc=518,Yc=519,Cj=35044;var Ij="300 es",$n=2e3,rr=2001,Nn=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){if(this._listeners===void 0)return!1;let n=this._listeners;return n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){if(this._listeners===void 0)return;let s=this._listeners[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){if(this._listeners===void 0)return;let n=this._listeners[t.type];if(n!==void 0){t.target=this;let s=n.slice(0);for(let r=0,o=s.length;r<o;r++)s[r].call(this,t);t.target=null}}},_e=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var Wr=Math.PI/180,ca=180/Math.PI;function _s(){let i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(_e[i&255]+_e[i>>8&255]+_e[i>>16&255]+_e[i>>24&255]+"-"+_e[t&255]+_e[t>>8&255]+"-"+_e[t>>16&15|64]+_e[t>>24&255]+"-"+_e[e&63|128]+_e[e>>8&255]+"-"+_e[e>>16&255]+_e[e>>24&255]+_e[n&255]+_e[n>>8&255]+_e[n>>16&255]+_e[n>>24&255]).toLowerCase()}function ge(i,t,e){return Math.max(t,Math.min(e,i))}function Qc(i,t){return(i%t+t)%t}function Hr(i,t,e){return(1-e)*i+e*t}function is(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return i/4294967295;case Uint16Array:return i/65535;case Uint8Array:return i/255;case Int32Array:return Math.max(i/2147483647,-1);case Int16Array:return Math.max(i/32767,-1);case Int8Array:return Math.max(i/127,-1);default:throw new Error("Invalid component type.")}}function Ce(i,t){switch(t.constructor){case Float32Array:return i;case Uint32Array:return Math.round(i*4294967295);case Uint16Array:return Math.round(i*65535);case Uint8Array:return Math.round(i*255);case Int32Array:return Math.round(i*2147483647);case Int16Array:return Math.round(i*32767);case Int8Array:return Math.round(i*127);default:throw new Error("Invalid component type.")}}var kt=class i{constructor(t=0,e=0){i.prototype.isVector2=!0,this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(ge(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,o=this.y-t.y;return this.x=r*n-o*s+t.x,this.y=r*s+o*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},Rt=class i{constructor(t,e,n,s,r,o,a,j,l){i.prototype.isMatrix3=!0,this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,j,l)}set(t,e,n,s,r,o,a,j,l){let h=this.elements;return h[0]=t,h[1]=s,h[2]=a,h[3]=e,h[4]=r,h[5]=j,h[6]=n,h[7]=o,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[3],j=n[6],l=n[1],h=n[4],f=n[7],c=n[2],u=n[5],m=n[8],x=s[0],d=s[3],p=s[6],v=s[1],g=s[4],_=s[7],w=s[2],S=s[5],M=s[8];return r[0]=o*x+a*v+j*w,r[3]=o*d+a*g+j*S,r[6]=o*p+a*_+j*M,r[1]=l*x+h*v+f*w,r[4]=l*d+h*g+f*S,r[7]=l*p+h*_+f*M,r[2]=c*x+u*v+m*w,r[5]=c*d+u*g+m*S,r[8]=c*p+u*_+m*M,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],j=t[6],l=t[7],h=t[8];return e*o*h-e*a*l-n*r*h+n*a*j+s*r*l-s*o*j}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],j=t[6],l=t[7],h=t[8],f=h*o-a*l,c=a*j-h*r,u=l*r-o*j,m=e*f+n*c+s*u;if(m===0)return this.set(0,0,0,0,0,0,0,0,0);let x=1/m;return t[0]=f*x,t[1]=(s*l-h*n)*x,t[2]=(a*n-s*o)*x,t[3]=c*x,t[4]=(h*e-s*j)*x,t[5]=(s*r-a*e)*x,t[6]=u*x,t[7]=(n*j-l*e)*x,t[8]=(o*e-n*r)*x,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,o,a){let j=Math.cos(r),l=Math.sin(r);return this.set(n*j,n*l,-n*(j*o+l*a)+o+t,-s*l,s*j,-s*(-l*o+j*a)+a+e,0,0,1),this}scale(t,e){return this.premultiply(Vr.makeScale(t,e)),this}rotate(t){return this.premultiply(Vr.makeRotation(-t)),this}translate(t,e){return this.premultiply(Vr.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},Vr=new Rt;function Ll(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function or(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function Kc(){let i=or("canvas");return i.style.display="block",i}var Rj={};function tr(i){i in Rj||(Rj[i]=!0,console.warn(i))}function Jc(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}function Xc(i){let t=i.elements;t[2]=.5*t[2]+.5*t[3],t[6]=.5*t[6]+.5*t[7],t[10]=.5*t[10]+.5*t[11],t[14]=.5*t[14]+.5*t[15]}function qc(i){let t=i.elements;t[11]===-1?(t[10]=-t[10]-1,t[14]=-t[14]):(t[10]=-t[10],t[14]=-t[14]+1)}var Uj=new Rt().set(.8224621,.177538,0,.0331941,.9668058,0,.0170827,.0723974,.9105199),Pj=new Rt().set(1.2249401,-.2249404,0,-.0420569,1.0420571,0,-.0196376,-.0786361,1.0982735),ss={[zn]:{transfer:nr,primaries:ir,luminanceCoefficients:[.2126,.7152,.0722],toReference:i=>i,fromReference:i=>i},[Ge]:{transfer:ee,primaries:ir,luminanceCoefficients:[.2126,.7152,.0722],toReference:i=>i.convertSRGBToLinear(),fromReference:i=>i.convertLinearToSRGB()},[Er]:{transfer:nr,primaries:sr,luminanceCoefficients:[.2289,.6917,.0793],toReference:i=>i.applyMatrix3(Pj),fromReference:i=>i.applyMatrix3(Uj)},[sj]:{transfer:ee,primaries:sr,luminanceCoefficients:[.2289,.6917,.0793],toReference:i=>i.convertSRGBToLinear().applyMatrix3(Pj),fromReference:i=>i.applyMatrix3(Uj).convertLinearToSRGB()}},Zc=new Set([zn,Er]),Qt={enabled:!0,_workingColorSpace:zn,get workingColorSpace(){return this._workingColorSpace},set workingColorSpace(i){if(!Zc.has(i))throw new Error(`Unsupported working color space, "${i}".`);this._workingColorSpace=i},convert:function(i,t,e){if(this.enabled===!1||t===e||!t||!e)return i;let n=ss[t].toReference,s=ss[e].fromReference;return s(n(i))},fromWorkingColorSpace:function(i,t){return this.convert(i,this._workingColorSpace,t)},toWorkingColorSpace:function(i,t){return this.convert(i,t,this._workingColorSpace)},getPrimaries:function(i){return ss[i].primaries},getTransfer:function(i){return i===On?nr:ss[i].transfer},getLuminanceCoefficients:function(i,t=this._workingColorSpace){return i.fromArray(ss[t].luminanceCoefficients)}};function Oi(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function Yr(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var xi,ha=class{static getDataURL(t){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let e;if(t instanceof HTMLCanvasElement)e=t;else{xi===void 0&&(xi=or("canvas")),xi.width=t.width,xi.height=t.height;let n=xi.getContext("2d");t instanceof ImageData?n.putImageData(t,0,0):n.drawImage(t,0,0,t.width,t.height),e=xi}return e.width>2048||e.height>2048?(console.warn("THREE.ImageUtils.getDataURL: Image converted to jpg for performance reasons",t),e.toDataURL("image/jpeg",.6)):e.toDataURL("image/png")}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=or("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let o=0;o<r.length;o++)r[o]=Oi(r[o]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(Oi(e[n]/255)*255):e[n]=Oi(e[n]);return{data:e,width:t.width,height:t.height}}else return console.warn("THREE.ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},th=0,ar=class{constructor(t=null){this.isSource=!0,Object.defineProperty(this,"id",{value:th++}),this.uuid=_s(),this.data=t,this.dataReady=!0,this.version=0}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let o=0,a=s.length;o<a;o++)s[o].isDataTexture?r.push(Qr(s[o].image)):r.push(Qr(s[o]))}else r=Qr(s);n.url=r}return e||(t.images[this.uuid]=n),n}};function Qr(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?ha.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(console.warn("THREE.Texture: Unable to serialize Texture."),{})}var eh=0,Re=class i extends Nn{constructor(t=i.DEFAULT_IMAGE,e=i.DEFAULT_MAPPING,n=ri,s=ri,r=nn,o=oi,a=sn,j=Sn,l=i.DEFAULT_ANISOTROPY,h=On){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:eh++}),this.uuid=_s(),this.name="",this.source=new ar(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=o,this.anisotropy=l,this.format=a,this.internalFormat=null,this.type=j,this.offset=new kt(0,0),this.repeat=new kt(1,1),this.center=new kt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new Rt,this.generateMipmaps=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.version=0,this.onUpdate=null,this.isRenderTargetTexture=!1,this.pmremVersion=0}get image(){return this.source.data}set image(t=null){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.6,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==bl)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Po:t.x=t.x-Math.floor(t.x);break;case ri:t.x=t.x<0?0:1;break;case Do:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Po:t.y=t.y-Math.floor(t.y);break;case ri:t.y=t.y<0?0:1;break;case Do:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};Re.DEFAULT_IMAGE=null;Re.DEFAULT_MAPPING=bl;Re.DEFAULT_ANISOTROPY=1;var ne=class i{constructor(t=0,e=0,n=0,s=1){i.prototype.isVector4=!0,this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=this.w,o=t.elements;return this.x=o[0]*e+o[4]*n+o[8]*s+o[12]*r,this.y=o[1]*e+o[5]*n+o[9]*s+o[13]*r,this.z=o[2]*e+o[6]*n+o[10]*s+o[14]*r,this.w=o[3]*e+o[7]*n+o[11]*s+o[15]*r,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r,j=t.elements,l=j[0],h=j[4],f=j[8],c=j[1],u=j[5],m=j[9],x=j[2],d=j[6],p=j[10];if(Math.abs(h-c)<.01&&Math.abs(f-x)<.01&&Math.abs(m-d)<.01){if(Math.abs(h+c)<.1&&Math.abs(f+x)<.1&&Math.abs(m+d)<.1&&Math.abs(l+u+p-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let g=(l+1)/2,_=(u+1)/2,w=(p+1)/2,S=(h+c)/4,M=(f+x)/4,E=(m+d)/4;return g>_&&g>w?g<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(g),s=S/n,r=M/n):_>w?_<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(_),n=S/s,r=E/s):w<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(w),n=M/r,s=E/r),this.set(n,s,r,e),this}let v=Math.sqrt((d-m)*(d-m)+(f-x)*(f-x)+(c-h)*(c-h));return Math.abs(v)<.001&&(v=1),this.x=(d-m)/v,this.y=(f-x)/v,this.z=(c-h)/v,this.w=Math.acos((l+u+p-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this.w=Math.max(t.w,Math.min(e.w,this.w)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this.w=Math.max(t,Math.min(e,this.w)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},fa=class extends Nn{constructor(t=1,e=1,n={}){super(),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=1,this.scissor=new ne(0,0,t,e),this.scissorTest=!1,this.viewport=new ne(0,0,t,e);let s={width:t,height:e,depth:1};n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:nn,depthBuffer:!0,stencilBuffer:!1,resolveDepthBuffer:!0,resolveStencilBuffer:!0,depthTexture:null,samples:0,count:1},n);let r=new Re(s,n.mapping,n.wrapS,n.wrapT,n.magFilter,n.minFilter,n.format,n.type,n.anisotropy,n.colorSpace);r.flipY=!1,r.generateMipmaps=n.generateMipmaps,r.internalFormat=n.internalFormat,this.textures=[];let o=n.count;for(let a=0;a<o;a++)this.textures[a]=r.clone(),this.textures[a].isRenderTargetTexture=!0;this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.depthTexture=n.depthTexture,this.samples=n.samples}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=n;this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let n=0,s=t.textures.length;n<s;n++)this.textures[n]=t.textures[n].clone(),this.textures[n].isRenderTargetTexture=!0;let e=Object.assign({},t.texture.image);return this.texture.source=new ar(e),this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,t.depthTexture!==null&&(this.depthTexture=t.depthTexture.clone()),this.samples=t.samples,this}dispose(){this.dispatchEvent({type:"dispose"})}},yn=class extends fa{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},jr=class extends Re{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=Ie,this.minFilter=Ie,this.wrapR=ri,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var ua=class extends Re{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=Ie,this.minFilter=Ie,this.wrapR=ri,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Ue=class{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,o,a){let j=n[s+0],l=n[s+1],h=n[s+2],f=n[s+3],c=r[o+0],u=r[o+1],m=r[o+2],x=r[o+3];if(a===0){t[e+0]=j,t[e+1]=l,t[e+2]=h,t[e+3]=f;return}if(a===1){t[e+0]=c,t[e+1]=u,t[e+2]=m,t[e+3]=x;return}if(f!==x||j!==c||l!==u||h!==m){let d=1-a,p=j*c+l*u+h*m+f*x,v=p>=0?1:-1,g=1-p*p;if(g>Number.EPSILON){let w=Math.sqrt(g),S=Math.atan2(w,p*v);d=Math.sin(d*S)/w,a=Math.sin(a*S)/w}let _=a*v;if(j=j*d+c*_,l=l*d+u*_,h=h*d+m*_,f=f*d+x*_,d===1-a){let w=1/Math.sqrt(j*j+l*l+h*h+f*f);j*=w,l*=w,h*=w,f*=w}}t[e]=j,t[e+1]=l,t[e+2]=h,t[e+3]=f}static multiplyQuaternionsFlat(t,e,n,s,r,o){let a=n[s],j=n[s+1],l=n[s+2],h=n[s+3],f=r[o],c=r[o+1],u=r[o+2],m=r[o+3];return t[e]=a*m+h*f+j*u-l*c,t[e+1]=j*m+h*c+l*f-a*u,t[e+2]=l*m+h*u+a*c-j*f,t[e+3]=h*m-a*f-j*c-l*u,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,s=t._y,r=t._z,o=t._order,a=Math.cos,j=Math.sin,l=a(n/2),h=a(s/2),f=a(r/2),c=j(n/2),u=j(s/2),m=j(r/2);switch(o){case"XYZ":this._x=c*h*f+l*u*m,this._y=l*u*f-c*h*m,this._z=l*h*m+c*u*f,this._w=l*h*f-c*u*m;break;case"YXZ":this._x=c*h*f+l*u*m,this._y=l*u*f-c*h*m,this._z=l*h*m-c*u*f,this._w=l*h*f+c*u*m;break;case"ZXY":this._x=c*h*f-l*u*m,this._y=l*u*f+c*h*m,this._z=l*h*m+c*u*f,this._w=l*h*f-c*u*m;break;case"ZYX":this._x=c*h*f-l*u*m,this._y=l*u*f+c*h*m,this._z=l*h*m-c*u*f,this._w=l*h*f+c*u*m;break;case"YZX":this._x=c*h*f+l*u*m,this._y=l*u*f+c*h*m,this._z=l*h*m-c*u*f,this._w=l*h*f-c*u*m;break;case"XZY":this._x=c*h*f-l*u*m,this._y=l*u*f-c*h*m,this._z=l*h*m+c*u*f,this._w=l*h*f+c*u*m;break;default:console.warn("THREE.Quaternion: .setFromEuler() encountered an unknown order: "+o)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],s=e[4],r=e[8],o=e[1],a=e[5],j=e[9],l=e[2],h=e[6],f=e[10],c=n+a+f;if(c>0){let u=.5/Math.sqrt(c+1);this._w=.25/u,this._x=(h-j)*u,this._y=(r-l)*u,this._z=(o-s)*u}else if(n>a&&n>f){let u=2*Math.sqrt(1+n-a-f);this._w=(h-j)/u,this._x=.25*u,this._y=(s+o)/u,this._z=(r+l)/u}else if(a>f){let u=2*Math.sqrt(1+a-n-f);this._w=(r-l)/u,this._x=(s+o)/u,this._y=.25*u,this._z=(j+h)/u}else{let u=2*Math.sqrt(1+f-n-a);this._w=(o-s)/u,this._x=(r+l)/u,this._y=(j+h)/u,this._z=.25*u}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<Number.EPSILON?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(ge(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,s=t._y,r=t._z,o=t._w,a=e._x,j=e._y,l=e._z,h=e._w;return this._x=n*h+o*a+s*l-r*j,this._y=s*h+o*j+r*a-n*l,this._z=r*h+o*l+n*j-s*a,this._w=o*h-n*a-s*j-r*l,this._onChangeCallback(),this}slerp(t,e){if(e===0)return this;if(e===1)return this.copy(t);let n=this._x,s=this._y,r=this._z,o=this._w,a=o*t._w+n*t._x+s*t._y+r*t._z;if(a<0?(this._w=-t._w,this._x=-t._x,this._y=-t._y,this._z=-t._z,a=-a):this.copy(t),a>=1)return this._w=o,this._x=n,this._y=s,this._z=r,this;let j=1-a*a;if(j<=Number.EPSILON){let u=1-e;return this._w=u*o+e*this._w,this._x=u*n+e*this._x,this._y=u*s+e*this._y,this._z=u*r+e*this._z,this.normalize(),this}let l=Math.sqrt(j),h=Math.atan2(l,a),f=Math.sin((1-e)*h)/l,c=Math.sin(e*h)/l;return this._w=o*f+this._w*c,this._x=n*f+this._x*c,this._y=s*f+this._y*c,this._z=r*f+this._z*c,this._onChangeCallback(),this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},C=class i{constructor(t=0,e=0,n=0){i.prototype.isVector3=!0,this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(Dj.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(Dj.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=t.elements,o=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*o,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*o,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*o,this}applyQuaternion(t){let e=this.x,n=this.y,s=this.z,r=t.x,o=t.y,a=t.z,j=t.w,l=2*(o*s-a*n),h=2*(a*e-r*s),f=2*(r*n-o*e);return this.x=e+j*l+o*f-a*h,this.y=n+j*h+a*l-r*f,this.z=s+j*f+r*h-o*l,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=Math.max(t.x,Math.min(e.x,this.x)),this.y=Math.max(t.y,Math.min(e.y,this.y)),this.z=Math.max(t.z,Math.min(e.z,this.z)),this}clampScalar(t,e){return this.x=Math.max(t,Math.min(e,this.x)),this.y=Math.max(t,Math.min(e,this.y)),this.z=Math.max(t,Math.min(e,this.z)),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(Math.max(t,Math.min(e,n)))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,s=t.y,r=t.z,o=e.x,a=e.y,j=e.z;return this.x=s*j-r*a,this.y=r*o-n*j,this.z=n*a-s*o,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return Kr.copy(this).projectOnVector(t),this.sub(Kr)}reflect(t){return this.sub(Kr.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(ge(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},Kr=new C,Dj=new Ue,bn=class{constructor(t=new C(1/0,1/0,1/0),e=new C(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(Ze.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(Ze.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=Ze.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0)for(let o=0,a=r.count;o<a;o++)t.isMesh===!0?t.getVertexPosition(o,Ze):Ze.fromBufferAttribute(r,o),Ze.applyMatrix4(t.matrixWorld),this.expandByPoint(Ze);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),bs.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),bs.copy(n.boundingBox)),bs.applyMatrix4(t.matrixWorld),this.union(bs)}let s=t.children;for(let r=0,o=s.length;r<o;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,Ze),Ze.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(rs),As.subVectors(this.max,rs),_i.subVectors(t.a,rs),vi.subVectors(t.b,rs),$i.subVectors(t.c,rs),Cn.subVectors(vi,_i),In.subVectors($i,vi),Kn.subVectors(_i,$i);let e=[0,-Cn.z,Cn.y,0,-In.z,In.y,0,-Kn.z,Kn.y,Cn.z,0,-Cn.x,In.z,0,-In.x,Kn.z,0,-Kn.x,-Cn.y,Cn.x,0,-In.y,In.x,0,-Kn.y,Kn.x,0];return!Jr(e,_i,vi,$i,As)||(e=[1,0,0,0,1,0,0,0,1],!Jr(e,_i,vi,$i,As))?!1:(Es.crossVectors(Cn,In),e=[Es.x,Es.y,Es.z],Jr(e,_i,vi,$i,As))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,Ze).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(Ze).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(pn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),pn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),pn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),pn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),pn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),pn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),pn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),pn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(pn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}},pn=[new C,new C,new C,new C,new C,new C,new C,new C],Ze=new C,bs=new bn,_i=new C,vi=new C,$i=new C,Cn=new C,In=new C,Kn=new C,rs=new C,As=new C,Es=new C,Jn=new C;function Jr(i,t,e,n,s){for(let r=0,o=i.length-3;r<=o;r+=3){Jn.fromArray(i,r);let a=s.x*Math.abs(Jn.x)+s.y*Math.abs(Jn.y)+s.z*Math.abs(Jn.z),j=t.dot(Jn),l=e.dot(Jn),h=n.dot(Jn);if(Math.max(-Math.max(j,l,h),Math.min(j,l,h))>a)return!1}return!0}var nh=new bn,os=new C,Xr=new C,ji=class{constructor(t=new C,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):nh.setFromPoints(t).getCenter(n);let s=0;for(let r=0,o=t.length;r<o;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;os.subVectors(t,this.center);let e=os.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(os,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Xr.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(os.copy(t.center).add(Xr)),this.expandByPoint(os.copy(t.center).sub(Xr))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}},mn=new C,qr=new C,ws=new C,Rn=new C,Zr=new C,Ts=new C,to=new C,da=class{constructor(t=new C,e=new C(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,mn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=mn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(mn.copy(this.origin).addScaledVector(this.direction,e),mn.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){qr.copy(t).add(e).multiplyScalar(.5),ws.copy(e).sub(t).normalize(),Rn.copy(this.origin).sub(qr);let r=t.distanceTo(e)*.5,o=-this.direction.dot(ws),a=Rn.dot(this.direction),j=-Rn.dot(ws),l=Rn.lengthSq(),h=Math.abs(1-o*o),f,c,u,m;if(h>0)if(f=o*j-a,c=o*a-j,m=r*h,f>=0)if(c>=-m)if(c<=m){let x=1/h;f*=x,c*=x,u=f*(f+o*c+2*a)+c*(o*f+c+2*j)+l}else c=r,f=Math.max(0,-(o*c+a)),u=-f*f+c*(c+2*j)+l;else c=-r,f=Math.max(0,-(o*c+a)),u=-f*f+c*(c+2*j)+l;else c<=-m?(f=Math.max(0,-(-o*r+a)),c=f>0?-r:Math.min(Math.max(-r,-j),r),u=-f*f+c*(c+2*j)+l):c<=m?(f=0,c=Math.min(Math.max(-r,-j),r),u=c*(c+2*j)+l):(f=Math.max(0,-(o*r+a)),c=f>0?r:Math.min(Math.max(-r,-j),r),u=-f*f+c*(c+2*j)+l);else c=o>0?-r:r,f=Math.max(0,-(o*c+a)),u=-f*f+c*(c+2*j)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,f),s&&s.copy(qr).addScaledVector(ws,c),u}intersectSphere(t,e){mn.subVectors(t.center,this.origin);let n=mn.dot(this.direction),s=mn.dot(mn)-n*n,r=t.radius*t.radius;if(s>r)return null;let o=Math.sqrt(r-s),a=n-o,j=n+o;return j<0?null:a<0?this.at(j,e):this.at(a,e)}intersectsSphere(t){return this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,o,a,j,l=1/this.direction.x,h=1/this.direction.y,f=1/this.direction.z,c=this.origin;return l>=0?(n=(t.min.x-c.x)*l,s=(t.max.x-c.x)*l):(n=(t.max.x-c.x)*l,s=(t.min.x-c.x)*l),h>=0?(r=(t.min.y-c.y)*h,o=(t.max.y-c.y)*h):(r=(t.max.y-c.y)*h,o=(t.min.y-c.y)*h),n>o||r>s||((r>n||isNaN(n))&&(n=r),(o<s||isNaN(s))&&(s=o),f>=0?(a=(t.min.z-c.z)*f,j=(t.max.z-c.z)*f):(a=(t.max.z-c.z)*f,j=(t.min.z-c.z)*f),n>j||a>s)||((a>n||n!==n)&&(n=a),(j<s||s!==s)&&(s=j),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,mn)!==null}intersectTriangle(t,e,n,s,r){Zr.subVectors(e,t),Ts.subVectors(n,t),to.crossVectors(Zr,Ts);let o=this.direction.dot(to),a;if(o>0){if(s)return null;a=1}else if(o<0)a=-1,o=-o;else return null;Rn.subVectors(this.origin,t);let j=a*this.direction.dot(Ts.crossVectors(Rn,Ts));if(j<0)return null;let l=a*this.direction.dot(Zr.cross(Rn));if(l<0||j+l>o)return null;let h=-a*Rn.dot(to);return h<0?null:this.at(h/o,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},zt=class i{constructor(t,e,n,s,r,o,a,j,l,h,f,c,u,m,x,d){i.prototype.isMatrix4=!0,this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,o,a,j,l,h,f,c,u,m,x,d)}set(t,e,n,s,r,o,a,j,l,h,f,c,u,m,x,d){let p=this.elements;return p[0]=t,p[4]=e,p[8]=n,p[12]=s,p[1]=r,p[5]=o,p[9]=a,p[13]=j,p[2]=l,p[6]=h,p[10]=f,p[14]=c,p[3]=u,p[7]=m,p[11]=x,p[15]=d,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){let e=this.elements,n=t.elements,s=1/Mi.setFromMatrixColumn(t,0).length(),r=1/Mi.setFromMatrixColumn(t,1).length(),o=1/Mi.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*o,e[9]=n[9]*o,e[10]=n[10]*o,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,s=t.y,r=t.z,o=Math.cos(n),a=Math.sin(n),j=Math.cos(s),l=Math.sin(s),h=Math.cos(r),f=Math.sin(r);if(t.order==="XYZ"){let c=o*h,u=o*f,m=a*h,x=a*f;e[0]=j*h,e[4]=-j*f,e[8]=l,e[1]=u+m*l,e[5]=c-x*l,e[9]=-a*j,e[2]=x-c*l,e[6]=m+u*l,e[10]=o*j}else if(t.order==="YXZ"){let c=j*h,u=j*f,m=l*h,x=l*f;e[0]=c+x*a,e[4]=m*a-u,e[8]=o*l,e[1]=o*f,e[5]=o*h,e[9]=-a,e[2]=u*a-m,e[6]=x+c*a,e[10]=o*j}else if(t.order==="ZXY"){let c=j*h,u=j*f,m=l*h,x=l*f;e[0]=c-x*a,e[4]=-o*f,e[8]=m+u*a,e[1]=u+m*a,e[5]=o*h,e[9]=x-c*a,e[2]=-o*l,e[6]=a,e[10]=o*j}else if(t.order==="ZYX"){let c=o*h,u=o*f,m=a*h,x=a*f;e[0]=j*h,e[4]=m*l-u,e[8]=c*l+x,e[1]=j*f,e[5]=x*l+c,e[9]=u*l-m,e[2]=-l,e[6]=a*j,e[10]=o*j}else if(t.order==="YZX"){let c=o*j,u=o*l,m=a*j,x=a*l;e[0]=j*h,e[4]=x-c*f,e[8]=m*f+u,e[1]=f,e[5]=o*h,e[9]=-a*h,e[2]=-l*h,e[6]=u*f+m,e[10]=c-x*f}else if(t.order==="XZY"){let c=o*j,u=o*l,m=a*j,x=a*l;e[0]=j*h,e[4]=-f,e[8]=l*h,e[1]=c*f+x,e[5]=o*h,e[9]=u*f-m,e[2]=m*f-u,e[6]=a*h,e[10]=x*f+c}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(ih,t,sh)}lookAt(t,e,n){let s=this.elements;return Be.subVectors(t,e),Be.lengthSq()===0&&(Be.z=1),Be.normalize(),Un.crossVectors(n,Be),Un.lengthSq()===0&&(Math.abs(n.z)===1?Be.x+=1e-4:Be.z+=1e-4,Be.normalize(),Un.crossVectors(n,Be)),Un.normalize(),Cs.crossVectors(Be,Un),s[0]=Un.x,s[4]=Cs.x,s[8]=Be.x,s[1]=Un.y,s[5]=Cs.y,s[9]=Be.y,s[2]=Un.z,s[6]=Cs.z,s[10]=Be.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,o=n[0],a=n[4],j=n[8],l=n[12],h=n[1],f=n[5],c=n[9],u=n[13],m=n[2],x=n[6],d=n[10],p=n[14],v=n[3],g=n[7],_=n[11],w=n[15],S=s[0],M=s[4],E=s[8],P=s[12],k=s[1],y=s[5],D=s[9],L=s[13],z=s[2],H=s[6],O=s[10],J=s[14],G=s[3],rt=s[7],jt=s[11],ut=s[15];return r[0]=o*S+a*k+j*z+l*G,r[4]=o*M+a*y+j*H+l*rt,r[8]=o*E+a*D+j*O+l*jt,r[12]=o*P+a*L+j*J+l*ut,r[1]=h*S+f*k+c*z+u*G,r[5]=h*M+f*y+c*H+u*rt,r[9]=h*E+f*D+c*O+u*jt,r[13]=h*P+f*L+c*J+u*ut,r[2]=m*S+x*k+d*z+p*G,r[6]=m*M+x*y+d*H+p*rt,r[10]=m*E+x*D+d*O+p*jt,r[14]=m*P+x*L+d*J+p*ut,r[3]=v*S+g*k+_*z+w*G,r[7]=v*M+g*y+_*H+w*rt,r[11]=v*E+g*D+_*O+w*jt,r[15]=v*P+g*L+_*J+w*ut,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],o=t[1],a=t[5],j=t[9],l=t[13],h=t[2],f=t[6],c=t[10],u=t[14],m=t[3],x=t[7],d=t[11],p=t[15];return m*(+r*j*f-s*l*f-r*a*c+n*l*c+s*a*u-n*j*u)+x*(+e*j*u-e*l*c+r*o*c-s*o*u+s*l*h-r*j*h)+d*(+e*l*f-e*a*u-r*o*f+n*o*u+r*a*h-n*l*h)+p*(-s*a*h-e*j*f+e*a*c+s*o*f-n*o*c+n*j*h)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],o=t[4],a=t[5],j=t[6],l=t[7],h=t[8],f=t[9],c=t[10],u=t[11],m=t[12],x=t[13],d=t[14],p=t[15],v=f*d*l-x*c*l+x*j*u-a*d*u-f*j*p+a*c*p,g=m*c*l-h*d*l-m*j*u+o*d*u+h*j*p-o*c*p,_=h*x*l-m*f*l+m*a*u-o*x*u-h*a*p+o*f*p,w=m*f*j-h*x*j-m*a*c+o*x*c+h*a*d-o*f*d,S=e*v+n*g+s*_+r*w;if(S===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let M=1/S;return t[0]=v*M,t[1]=(x*c*r-f*d*r-x*s*u+n*d*u+f*s*p-n*c*p)*M,t[2]=(a*d*r-x*j*r+x*s*l-n*d*l-a*s*p+n*j*p)*M,t[3]=(f*j*r-a*c*r-f*s*l+n*c*l+a*s*u-n*j*u)*M,t[4]=g*M,t[5]=(h*d*r-m*c*r+m*s*u-e*d*u-h*s*p+e*c*p)*M,t[6]=(m*j*r-o*d*r-m*s*l+e*d*l+o*s*p-e*j*p)*M,t[7]=(o*c*r-h*j*r+h*s*l-e*c*l-o*s*u+e*j*u)*M,t[8]=_*M,t[9]=(m*f*r-h*x*r-m*n*u+e*x*u+h*n*p-e*f*p)*M,t[10]=(o*x*r-m*a*r+m*n*l-e*x*l-o*n*p+e*a*p)*M,t[11]=(h*a*r-o*f*r-h*n*l+e*f*l+o*n*u-e*a*u)*M,t[12]=w*M,t[13]=(h*x*s-m*f*s+m*n*c-e*x*c-h*n*d+e*f*d)*M,t[14]=(m*a*s-o*x*s-m*n*j+e*x*j+o*n*d-e*a*d)*M,t[15]=(o*f*s-h*a*s+h*n*j-e*f*j-o*n*c+e*a*c)*M,this}scale(t){let e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),s=Math.sin(e),r=1-n,o=t.x,a=t.y,j=t.z,l=r*o,h=r*a;return this.set(l*o+n,l*a-s*j,l*j+s*a,0,l*a+s*j,h*a+n,h*j-s*o,0,l*j-s*a,h*j+s*o,r*j*j+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,o){return this.set(1,n,r,0,t,1,o,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){let s=this.elements,r=e._x,o=e._y,a=e._z,j=e._w,l=r+r,h=o+o,f=a+a,c=r*l,u=r*h,m=r*f,x=o*h,d=o*f,p=a*f,v=j*l,g=j*h,_=j*f,w=n.x,S=n.y,M=n.z;return s[0]=(1-(x+p))*w,s[1]=(u+_)*w,s[2]=(m-g)*w,s[3]=0,s[4]=(u-_)*S,s[5]=(1-(c+p))*S,s[6]=(d+v)*S,s[7]=0,s[8]=(m+g)*M,s[9]=(d-v)*M,s[10]=(1-(c+x))*M,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){let s=this.elements,r=Mi.set(s[0],s[1],s[2]).length(),o=Mi.set(s[4],s[5],s[6]).length(),a=Mi.set(s[8],s[9],s[10]).length();this.determinant()<0&&(r=-r),t.x=s[12],t.y=s[13],t.z=s[14],tn.copy(this);let l=1/r,h=1/o,f=1/a;return tn.elements[0]*=l,tn.elements[1]*=l,tn.elements[2]*=l,tn.elements[4]*=h,tn.elements[5]*=h,tn.elements[6]*=h,tn.elements[8]*=f,tn.elements[9]*=f,tn.elements[10]*=f,e.setFromRotationMatrix(tn),n.x=r,n.y=o,n.z=a,this}makePerspective(t,e,n,s,r,o,a=$n){let j=this.elements,l=2*r/(e-t),h=2*r/(n-s),f=(e+t)/(e-t),c=(n+s)/(n-s),u,m;if(a===$n)u=-(o+r)/(o-r),m=-2*o*r/(o-r);else if(a===rr)u=-o/(o-r),m=-o*r/(o-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+a);return j[0]=l,j[4]=0,j[8]=f,j[12]=0,j[1]=0,j[5]=h,j[9]=c,j[13]=0,j[2]=0,j[6]=0,j[10]=u,j[14]=m,j[3]=0,j[7]=0,j[11]=-1,j[15]=0,this}makeOrthographic(t,e,n,s,r,o,a=$n){let j=this.elements,l=1/(e-t),h=1/(n-s),f=1/(o-r),c=(e+t)*l,u=(n+s)*h,m,x;if(a===$n)m=(o+r)*f,x=-2*f;else if(a===rr)m=r*f,x=-1*f;else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+a);return j[0]=2*l,j[4]=0,j[8]=0,j[12]=-c,j[1]=0,j[5]=2*h,j[9]=0,j[13]=-u,j[2]=0,j[6]=0,j[10]=x,j[14]=-m,j[3]=0,j[7]=0,j[11]=0,j[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},Mi=new C,tn=new zt,ih=new C(0,0,0),sh=new C(1,1,1),Un=new C,Cs=new C,Be=new C,Oj=new zt,Lj=new Ue,Pe=class i{constructor(t=0,e=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let s=t.elements,r=s[0],o=s[4],a=s[8],j=s[1],l=s[5],h=s[9],f=s[2],c=s[6],u=s[10];switch(e){case"XYZ":this._y=Math.asin(ge(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(-h,u),this._z=Math.atan2(-o,r)):(this._x=Math.atan2(c,l),this._z=0);break;case"YXZ":this._x=Math.asin(-ge(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(a,u),this._z=Math.atan2(j,l)):(this._y=Math.atan2(-f,r),this._z=0);break;case"ZXY":this._x=Math.asin(ge(c,-1,1)),Math.abs(c)<.9999999?(this._y=Math.atan2(-f,u),this._z=Math.atan2(-o,l)):(this._y=0,this._z=Math.atan2(j,r));break;case"ZYX":this._y=Math.asin(-ge(f,-1,1)),Math.abs(f)<.9999999?(this._x=Math.atan2(c,u),this._z=Math.atan2(j,r)):(this._x=0,this._z=Math.atan2(-o,l));break;case"YZX":this._z=Math.asin(ge(j,-1,1)),Math.abs(j)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-f,r)):(this._x=0,this._y=Math.atan2(a,u));break;case"XZY":this._z=Math.asin(-ge(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(c,l),this._y=Math.atan2(a,r)):(this._x=Math.atan2(-h,u),this._y=0);break;default:console.warn("THREE.Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return Oj.makeRotationFromQuaternion(t),this.setFromRotationMatrix(Oj,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return Lj.setFromEuler(this),this.setFromQuaternion(Lj,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};Pe.DEFAULT_ORDER="XYZ";var lr=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},rh=0,Fj=new C,Si=new Ue,kn=new zt,Is=new C,as=new C,oh=new C,ah=new Ue,Nj=new C(1,0,0),Bj=new C(0,1,0),zj=new C(0,0,1),Gj={type:"added"},jh={type:"removed"},yi={type:"childadded",child:null},eo={type:"childremoved",child:null},Ee=class i extends Nn{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:rh++}),this.uuid=_s(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let t=new C,e=new Pe,n=new Ue,s=new C(1,1,1);function r(){n.setFromEuler(e,!1)}function o(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(o),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new zt},normalMatrix:{value:new Rt}}),this.matrix=new zt,this.matrixWorld=new zt,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new lr,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.userData={}}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return Si.setFromAxisAngle(t,e),this.quaternion.multiply(Si),this}rotateOnWorldAxis(t,e){return Si.setFromAxisAngle(t,e),this.quaternion.premultiply(Si),this}rotateX(t){return this.rotateOnAxis(Nj,t)}rotateY(t){return this.rotateOnAxis(Bj,t)}rotateZ(t){return this.rotateOnAxis(zj,t)}translateOnAxis(t,e){return Fj.copy(t).applyQuaternion(this.quaternion),this.position.add(Fj.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(Nj,t)}translateY(t){return this.translateOnAxis(Bj,t)}translateZ(t){return this.translateOnAxis(zj,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(kn.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Is.copy(t):Is.set(t,e,n);let s=this.parent;this.updateWorldMatrix(!0,!1),as.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?kn.lookAt(as,Is,this.up):kn.lookAt(Is,as,this.up),this.quaternion.setFromRotationMatrix(kn),s&&(kn.extractRotation(s.matrixWorld),Si.setFromRotationMatrix(kn),this.quaternion.premultiply(Si.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(console.error("THREE.Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(Gj),yi.child=t,this.dispatchEvent(yi),yi.child=null):console.error("THREE.Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(jh),eo.child=t,this.dispatchEvent(eo),eo.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),kn.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),kn.multiply(t.parent.matrixWorld)),t.applyMatrix4(kn),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(Gj),yi.child=t,this.dispatchEvent(yi),yi.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){let o=this.children[n].getObjectByProperty(t,e);if(o!==void 0)return o}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(as,t,oh),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(as,ah,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}traverse(t){t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale),this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e){let n=this.parent;if(t===!0&&n!==null&&n.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),e===!0){let s=this.children;for(let r=0,o=s.length;r<o;r++)s[r].updateWorldMatrix(!1,!0)}}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.6,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,this.name!==""&&(s.name=this.name),this.castShadow===!0&&(s.castShadow=!0),this.receiveShadow===!0&&(s.receiveShadow=!0),this.visible===!1&&(s.visible=!1),this.frustumCulled===!1&&(s.frustumCulled=!1),this.renderOrder!==0&&(s.renderOrder=this.renderOrder),Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.matrixAutoUpdate===!1&&(s.matrixAutoUpdate=!1),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.visibility=this._visibility,s.active=this._active,s.bounds=this._bounds.map(a=>({boxInitialized:a.boxInitialized,boxMin:a.box.min.toArray(),boxMax:a.box.max.toArray(),sphereInitialized:a.sphereInitialized,sphereRadius:a.sphere.radius,sphereCenter:a.sphere.center.toArray()})),s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.geometryCount=this._geometryCount,s.matricesTexture=this._matricesTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere={center:s.boundingSphere.center.toArray(),radius:s.boundingSphere.radius}),this.boundingBox!==null&&(s.boundingBox={min:s.boundingBox.min.toArray(),max:s.boundingBox.max.toArray()}));function r(a,j){return a[j.uuid]===void 0&&(a[j.uuid]=j.toJSON(t)),j.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let a=this.geometry.parameters;if(a!==void 0&&a.shapes!==void 0){let j=a.shapes;if(Array.isArray(j))for(let l=0,h=j.length;l<h;l++){let f=j[l];r(t.shapes,f)}else r(t.shapes,j)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let a=[];for(let j=0,l=this.material.length;j<l;j++)a.push(r(t.materials,this.material[j]));s.material=a}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let a=0;a<this.children.length;a++)s.children.push(this.children[a].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let a=0;a<this.animations.length;a++){let j=this.animations[a];s.animations.push(r(t.animations,j))}}if(e){let a=o(t.geometries),j=o(t.materials),l=o(t.textures),h=o(t.images),f=o(t.shapes),c=o(t.skeletons),u=o(t.animations),m=o(t.nodes);a.length>0&&(n.geometries=a),j.length>0&&(n.materials=j),l.length>0&&(n.textures=l),h.length>0&&(n.images=h),f.length>0&&(n.shapes=f),c.length>0&&(n.skeletons=c),u.length>0&&(n.animations=u),m.length>0&&(n.nodes=m)}return n.object=s,n;function o(a){let j=[];for(let l in a){let h=a[l];delete h.metadata,j.push(h)}return j}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let s=t.children[n];this.add(s.clone())}return this}};Ee.DEFAULT_UP=new C(0,1,0);Ee.DEFAULT_MATRIX_AUTO_UPDATE=!0;Ee.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var en=new C,gn=new C,no=new C,xn=new C,bi=new C,Ai=new C,Wj=new C,io=new C,so=new C,ro=new C,oo=new ne,ao=new ne,jo=new ne,ii=class i{constructor(t=new C,e=new C,n=new C){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),en.subVectors(t,e),s.cross(en);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){en.subVectors(s,e),gn.subVectors(n,e),no.subVectors(t,e);let o=en.dot(en),a=en.dot(gn),j=en.dot(no),l=gn.dot(gn),h=gn.dot(no),f=o*l-a*a;if(f===0)return r.set(0,0,0),null;let c=1/f,u=(l*j-a*h)*c,m=(o*h-a*j)*c;return r.set(1-u-m,m,u)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,xn)===null?!1:xn.x>=0&&xn.y>=0&&xn.x+xn.y<=1}static getInterpolation(t,e,n,s,r,o,a,j){return this.getBarycoord(t,e,n,s,xn)===null?(j.x=0,j.y=0,"z"in j&&(j.z=0),"w"in j&&(j.w=0),null):(j.setScalar(0),j.addScaledVector(r,xn.x),j.addScaledVector(o,xn.y),j.addScaledVector(a,xn.z),j)}static getInterpolatedAttribute(t,e,n,s,r,o){return oo.setScalar(0),ao.setScalar(0),jo.setScalar(0),oo.fromBufferAttribute(t,e),ao.fromBufferAttribute(t,n),jo.fromBufferAttribute(t,s),o.setScalar(0),o.addScaledVector(oo,r.x),o.addScaledVector(ao,r.y),o.addScaledVector(jo,r.z),o}static isFrontFacing(t,e,n,s){return en.subVectors(n,e),gn.subVectors(t,e),en.cross(gn).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return en.subVectors(this.c,this.b),gn.subVectors(this.a,this.b),en.cross(gn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return i.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return i.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return i.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return i.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return i.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,s=this.b,r=this.c,o,a;bi.subVectors(s,n),Ai.subVectors(r,n),io.subVectors(t,n);let j=bi.dot(io),l=Ai.dot(io);if(j<=0&&l<=0)return e.copy(n);so.subVectors(t,s);let h=bi.dot(so),f=Ai.dot(so);if(h>=0&&f<=h)return e.copy(s);let c=j*f-h*l;if(c<=0&&j>=0&&h<=0)return o=j/(j-h),e.copy(n).addScaledVector(bi,o);ro.subVectors(t,r);let u=bi.dot(ro),m=Ai.dot(ro);if(m>=0&&u<=m)return e.copy(r);let x=u*l-j*m;if(x<=0&&l>=0&&m<=0)return a=l/(l-m),e.copy(n).addScaledVector(Ai,a);let d=h*m-u*f;if(d<=0&&f-h>=0&&u-m>=0)return Wj.subVectors(r,s),a=(f-h)/(f-h+(u-m)),e.copy(s).addScaledVector(Wj,a);let p=1/(d+x+c);return o=x*p,a=c*p,e.copy(n).addScaledVector(bi,o).addScaledVector(Ai,a)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},Fl={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Pn={h:0,s:0,l:0},Rs={h:0,s:0,l:0};function lo(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}var yt=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Ge){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Qt.toWorkingColorSpace(this,e),this}setRGB(t,e,n,s=Qt.workingColorSpace){return this.r=t,this.g=e,this.b=n,Qt.toWorkingColorSpace(this,s),this}setHSL(t,e,n,s=Qt.workingColorSpace){if(t=Qc(t,1),e=ge(e,0,1),n=ge(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,o=2*n-r;this.r=lo(o,r,t+1/3),this.g=lo(o,r,t),this.b=lo(o,r,t-1/3)}return Qt.toWorkingColorSpace(this,s),this}setStyle(t,e=Ge){function n(r){r!==void 0&&parseFloat(r)<1&&console.warn("THREE.Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,o=s[1],a=s[2];switch(o){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+)\%\s*,\s*(\d+)\%\s*,\s*(\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setRGB(Math.min(100,parseInt(r[1],10))/100,Math.min(100,parseInt(r[2],10))/100,Math.min(100,parseInt(r[3],10))/100,e);break;case"hsl":case"hsla":if(r=/^\s*(\d*\.?\d+)\s*,\s*(\d*\.?\d+)\%\s*,\s*(\d*\.?\d+)\%\s*(?:,\s*(\d*\.?\d+)\s*)?$/.exec(a))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:console.warn("THREE.Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],o=r.length;if(o===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(o===6)return this.setHex(parseInt(r,16),e);console.warn("THREE.Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Ge){let n=Fl[t.toLowerCase()];return n!==void 0?this.setHex(n,e):console.warn("THREE.Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=Oi(t.r),this.g=Oi(t.g),this.b=Oi(t.b),this}copyLinearToSRGB(t){return this.r=Yr(t.r),this.g=Yr(t.g),this.b=Yr(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Ge){return Qt.fromWorkingColorSpace(ve.copy(this),t),Math.round(ge(ve.r*255,0,255))*65536+Math.round(ge(ve.g*255,0,255))*256+Math.round(ge(ve.b*255,0,255))}getHexString(t=Ge){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Qt.workingColorSpace){Qt.fromWorkingColorSpace(ve.copy(this),e);let n=ve.r,s=ve.g,r=ve.b,o=Math.max(n,s,r),a=Math.min(n,s,r),j,l,h=(a+o)/2;if(a===o)j=0,l=0;else{let f=o-a;switch(l=h<=.5?f/(o+a):f/(2-o-a),o){case n:j=(s-r)/f+(s<r?6:0);break;case s:j=(r-n)/f+2;break;case r:j=(n-s)/f+4;break}j/=6}return t.h=j,t.s=l,t.l=h,t}getRGB(t,e=Qt.workingColorSpace){return Qt.fromWorkingColorSpace(ve.copy(this),e),t.r=ve.r,t.g=ve.g,t.b=ve.b,t}getStyle(t=Ge){Qt.fromWorkingColorSpace(ve.copy(this),t);let e=ve.r,n=ve.g,s=ve.b;return t!==Ge?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(Pn),this.setHSL(Pn.h+t,Pn.s+e,Pn.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Pn),t.getHSL(Rs);let n=Hr(Pn.h,Rs.h,e),s=Hr(Pn.s,Rs.s,e),r=Hr(Pn.l,Rs.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},ve=new yt;yt.NAMES=Fl;var lh=0,li=class extends Nn{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:lh++}),this.uuid=_s(),this.name="",this.type="Material",this.blending=Pi,this.side=Mn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=So,this.blendDst=yo,this.blendEquation=ni,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new yt(0,0,0),this.blendAlpha=0,this.depthFunc=Fi,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=Tj,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=gi,this.stencilZFail=gi,this.stencilZPass=gi,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){console.warn(`THREE.Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){console.warn(`THREE.Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.6,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,this.name!==""&&(n.name=this.name),this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&this.emissiveIntensity!==1&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessRange!==void 0&&(n.iridescenceThicknessRange=this.iridescenceThicknessRange),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&this.attenuationDistance!==1/0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.shadowSide!==null&&(n.shadowSide=this.shadowSide),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),this.blending!==Pi&&(n.blending=this.blending),this.side!==Mn&&(n.side=this.side),this.vertexColors===!0&&(n.vertexColors=!0),this.opacity<1&&(n.opacity=this.opacity),this.transparent===!0&&(n.transparent=!0),this.blendSrc!==So&&(n.blendSrc=this.blendSrc),this.blendDst!==yo&&(n.blendDst=this.blendDst),this.blendEquation!==ni&&(n.blendEquation=this.blendEquation),this.blendSrcAlpha!==null&&(n.blendSrcAlpha=this.blendSrcAlpha),this.blendDstAlpha!==null&&(n.blendDstAlpha=this.blendDstAlpha),this.blendEquationAlpha!==null&&(n.blendEquationAlpha=this.blendEquationAlpha),this.blendColor&&this.blendColor.isColor&&(n.blendColor=this.blendColor.getHex()),this.blendAlpha!==0&&(n.blendAlpha=this.blendAlpha),this.depthFunc!==Fi&&(n.depthFunc=this.depthFunc),this.depthTest===!1&&(n.depthTest=this.depthTest),this.depthWrite===!1&&(n.depthWrite=this.depthWrite),this.colorWrite===!1&&(n.colorWrite=this.colorWrite),this.stencilWriteMask!==255&&(n.stencilWriteMask=this.stencilWriteMask),this.stencilFunc!==Tj&&(n.stencilFunc=this.stencilFunc),this.stencilRef!==0&&(n.stencilRef=this.stencilRef),this.stencilFuncMask!==255&&(n.stencilFuncMask=this.stencilFuncMask),this.stencilFail!==gi&&(n.stencilFail=this.stencilFail),this.stencilZFail!==gi&&(n.stencilZFail=this.stencilZFail),this.stencilZPass!==gi&&(n.stencilZPass=this.stencilZPass),this.stencilWrite===!0&&(n.stencilWrite=this.stencilWrite),this.rotation!==void 0&&this.rotation!==0&&(n.rotation=this.rotation),this.polygonOffset===!0&&(n.polygonOffset=!0),this.polygonOffsetFactor!==0&&(n.polygonOffsetFactor=this.polygonOffsetFactor),this.polygonOffsetUnits!==0&&(n.polygonOffsetUnits=this.polygonOffsetUnits),this.linewidth!==void 0&&this.linewidth!==1&&(n.linewidth=this.linewidth),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.dithering===!0&&(n.dithering=!0),this.alphaTest>0&&(n.alphaTest=this.alphaTest),this.alphaHash===!0&&(n.alphaHash=!0),this.alphaToCoverage===!0&&(n.alphaToCoverage=!0),this.premultipliedAlpha===!0&&(n.premultipliedAlpha=!0),this.forceSinglePass===!0&&(n.forceSinglePass=!0),this.wireframe===!0&&(n.wireframe=!0),this.wireframeLinewidth>1&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!=="round"&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!=="round"&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading===!0&&(n.flatShading=!0),this.visible===!1&&(n.visible=!1),this.toneMapped===!1&&(n.toneMapped=!1),this.fog===!1&&(n.fog=!1),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let o=[];for(let a in r){let j=r[a];delete j.metadata,o.push(j)}return o}if(e){let r=s(t.textures),o=s(t.images);r.length>0&&(n.textures=r),o.length>0&&(n.images=o)}return n}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}onBuild(){console.warn("Material: onBuild() has been removed.")}},Wi=class extends li{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new yt(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Pe,this.combine=yl,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}};var le=new C,Us=new kt,Ht=class{constructor(t,e,n=!1){if(Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=Cj,this.updateRanges=[],this.gpuType=hn,this.version=0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Us.fromBufferAttribute(this,e),Us.applyMatrix3(t),this.setXY(e,Us.x,Us.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)le.fromBufferAttribute(this,e),le.applyMatrix3(t),this.setXYZ(e,le.x,le.y,le.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)le.fromBufferAttribute(this,e),le.applyMatrix4(t),this.setXYZ(e,le.x,le.y,le.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)le.fromBufferAttribute(this,e),le.applyNormalMatrix(t),this.setXYZ(e,le.x,le.y,le.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)le.fromBufferAttribute(this,e),le.transformDirection(t),this.setXYZ(e,le.x,le.y,le.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=is(n,this.array)),n}setComponent(t,e,n){return this.normalized&&(n=Ce(n,this.array)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=is(e,this.array)),e}setX(t,e){return this.normalized&&(e=Ce(e,this.array)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=is(e,this.array)),e}setY(t,e){return this.normalized&&(e=Ce(e,this.array)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=is(e,this.array)),e}setZ(t,e){return this.normalized&&(e=Ce(e,this.array)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=is(e,this.array)),e}setW(t,e){return this.normalized&&(e=Ce(e,this.array)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=Ce(e,this.array),n=Ce(n,this.array)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=Ce(e,this.array),n=Ce(n,this.array),s=Ce(s,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=Ce(e,this.array),n=Ce(n,this.array),s=Ce(s,this.array),r=Ce(r,this.array)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return this.name!==""&&(t.name=this.name),this.usage!==Cj&&(t.usage=this.usage),t}};var cr=class extends Ht{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var hr=class extends Ht{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var Xt=class extends Ht{constructor(t,e,n){super(new Float32Array(t),e,n)}},ch=0,Ye=new zt,co=new Ee,Ei=new C,ze=new bn,js=new bn,pe=new C,ae=class i extends Nn{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:ch++}),this.uuid=_s(),this.name="",this.type="BufferGeometry",this.index=null,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={}}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(Ll(t)?hr:cr)(t,1):this.index=t,this}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new Rt().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}applyQuaternion(t){return Ye.makeRotationFromQuaternion(t),this.applyMatrix4(Ye),this}rotateX(t){return Ye.makeRotationX(t),this.applyMatrix4(Ye),this}rotateY(t){return Ye.makeRotationY(t),this.applyMatrix4(Ye),this}rotateZ(t){return Ye.makeRotationZ(t),this.applyMatrix4(Ye),this}translate(t,e,n){return Ye.makeTranslation(t,e,n),this.applyMatrix4(Ye),this}scale(t,e,n){return Ye.makeScale(t,e,n),this.applyMatrix4(Ye),this}lookAt(t){return co.lookAt(t),co.updateMatrix(),this.applyMatrix4(co.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(Ei).negate(),this.translate(Ei.x,Ei.y,Ei.z),this}setFromPoints(t){let e=[];for(let n=0,s=t.length;n<s;n++){let r=t[n];e.push(r.x,r.y,r.z||0)}return this.setAttribute("position",new Xt(e,3)),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new bn);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new C(-1/0,-1/0,-1/0),new C(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){let r=e[n];ze.setFromBufferAttribute(r),this.morphTargetsRelative?(pe.addVectors(this.boundingBox.min,ze.min),this.boundingBox.expandByPoint(pe),pe.addVectors(this.boundingBox.max,ze.max),this.boundingBox.expandByPoint(pe)):(this.boundingBox.expandByPoint(ze.min),this.boundingBox.expandByPoint(ze.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&console.error('THREE.BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new ji);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){console.error("THREE.BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new C,1/0);return}if(t){let n=this.boundingSphere.center;if(ze.setFromBufferAttribute(t),e)for(let r=0,o=e.length;r<o;r++){let a=e[r];js.setFromBufferAttribute(a),this.morphTargetsRelative?(pe.addVectors(ze.min,js.min),ze.expandByPoint(pe),pe.addVectors(ze.max,js.max),ze.expandByPoint(pe)):(ze.expandByPoint(js.min),ze.expandByPoint(js.max))}ze.getCenter(n);let s=0;for(let r=0,o=t.count;r<o;r++)pe.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(pe));if(e)for(let r=0,o=e.length;r<o;r++){let a=e[r],j=this.morphTargetsRelative;for(let l=0,h=a.count;l<h;l++)pe.fromBufferAttribute(a,l),j&&(Ei.fromBufferAttribute(t,l),pe.add(Ei)),s=Math.max(s,n.distanceToSquared(pe))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&console.error('THREE.BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){console.error("THREE.BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,s=e.normal,r=e.uv;this.hasAttribute("tangent")===!1&&this.setAttribute("tangent",new Ht(new Float32Array(4*n.count),4));let o=this.getAttribute("tangent"),a=[],j=[];for(let E=0;E<n.count;E++)a[E]=new C,j[E]=new C;let l=new C,h=new C,f=new C,c=new kt,u=new kt,m=new kt,x=new C,d=new C;function p(E,P,k){l.fromBufferAttribute(n,E),h.fromBufferAttribute(n,P),f.fromBufferAttribute(n,k),c.fromBufferAttribute(r,E),u.fromBufferAttribute(r,P),m.fromBufferAttribute(r,k),h.sub(l),f.sub(l),u.sub(c),m.sub(c);let y=1/(u.x*m.y-m.x*u.y);isFinite(y)&&(x.copy(h).multiplyScalar(m.y).addScaledVector(f,-u.y).multiplyScalar(y),d.copy(f).multiplyScalar(u.x).addScaledVector(h,-m.x).multiplyScalar(y),a[E].add(x),a[P].add(x),a[k].add(x),j[E].add(d),j[P].add(d),j[k].add(d))}let v=this.groups;v.length===0&&(v=[{start:0,count:t.count}]);for(let E=0,P=v.length;E<P;++E){let k=v[E],y=k.start,D=k.count;for(let L=y,z=y+D;L<z;L+=3)p(t.getX(L+0),t.getX(L+1),t.getX(L+2))}let g=new C,_=new C,w=new C,S=new C;function M(E){w.fromBufferAttribute(s,E),S.copy(w);let P=a[E];g.copy(P),g.sub(w.multiplyScalar(w.dot(P))).normalize(),_.crossVectors(S,P);let y=_.dot(j[E])<0?-1:1;o.setXYZW(E,g.x,g.y,g.z,y)}for(let E=0,P=v.length;E<P;++E){let k=v[E],y=k.start,D=k.count;for(let L=y,z=y+D;L<z;L+=3)M(t.getX(L+0)),M(t.getX(L+1)),M(t.getX(L+2))}}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0)n=new Ht(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let c=0,u=n.count;c<u;c++)n.setXYZ(c,0,0,0);let s=new C,r=new C,o=new C,a=new C,j=new C,l=new C,h=new C,f=new C;if(t)for(let c=0,u=t.count;c<u;c+=3){let m=t.getX(c+0),x=t.getX(c+1),d=t.getX(c+2);s.fromBufferAttribute(e,m),r.fromBufferAttribute(e,x),o.fromBufferAttribute(e,d),h.subVectors(o,r),f.subVectors(s,r),h.cross(f),a.fromBufferAttribute(n,m),j.fromBufferAttribute(n,x),l.fromBufferAttribute(n,d),a.add(h),j.add(h),l.add(h),n.setXYZ(m,a.x,a.y,a.z),n.setXYZ(x,j.x,j.y,j.z),n.setXYZ(d,l.x,l.y,l.z)}else for(let c=0,u=e.count;c<u;c+=3)s.fromBufferAttribute(e,c+0),r.fromBufferAttribute(e,c+1),o.fromBufferAttribute(e,c+2),h.subVectors(o,r),f.subVectors(s,r),h.cross(f),n.setXYZ(c+0,h.x,h.y,h.z),n.setXYZ(c+1,h.x,h.y,h.z),n.setXYZ(c+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)pe.fromBufferAttribute(t,e),pe.normalize(),t.setXYZ(e,pe.x,pe.y,pe.z)}toNonIndexed(){function t(a,j){let l=a.array,h=a.itemSize,f=a.normalized,c=new l.constructor(j.length*h),u=0,m=0;for(let x=0,d=j.length;x<d;x++){a.isInterleavedBufferAttribute?u=j[x]*a.data.stride+a.offset:u=j[x]*h;for(let p=0;p<h;p++)c[m++]=l[u++]}return new Ht(c,h,f)}if(this.index===null)return console.warn("THREE.BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new i,n=this.index.array,s=this.attributes;for(let a in s){let j=s[a],l=t(j,n);e.setAttribute(a,l)}let r=this.morphAttributes;for(let a in r){let j=[],l=r[a];for(let h=0,f=l.length;h<f;h++){let c=l[h],u=t(c,n);j.push(u)}e.morphAttributes[a]=j}e.morphTargetsRelative=this.morphTargetsRelative;let o=this.groups;for(let a=0,j=o.length;a<j;a++){let l=o[a];e.addGroup(l.start,l.count,l.materialIndex)}return e}toJSON(){let t={metadata:{version:4.6,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.type,this.name!==""&&(t.name=this.name),Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0){let j=this.parameters;for(let l in j)j[l]!==void 0&&(t[l]=j[l]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let j in n){let l=n[j];t.data.attributes[j]=l.toJSON(t.data)}let s={},r=!1;for(let j in this.morphAttributes){let l=this.morphAttributes[j],h=[];for(let f=0,c=l.length;f<c;f++){let u=l[f];h.push(u.toJSON(t.data))}h.length>0&&(s[j]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let o=this.groups;o.length>0&&(t.data.groups=JSON.parse(JSON.stringify(o)));let a=this.boundingSphere;return a!==null&&(t.data.boundingSphere={center:a.center.toArray(),radius:a.radius}),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone(e));let s=t.attributes;for(let l in s){let h=s[l];this.setAttribute(l,h.clone(e))}let r=t.morphAttributes;for(let l in r){let h=[],f=r[l];for(let c=0,u=f.length;c<u;c++)h.push(f[c].clone(e));this.morphAttributes[l]=h}this.morphTargetsRelative=t.morphTargetsRelative;let o=t.groups;for(let l=0,h=o.length;l<h;l++){let f=o[l];this.addGroup(f.start,f.count,f.materialIndex)}let a=t.boundingBox;a!==null&&(this.boundingBox=a.clone());let j=t.boundingSphere;return j!==null&&(this.boundingSphere=j.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this}dispose(){this.dispatchEvent({type:"dispose"})}},Hj=new zt,Xn=new da,Ps=new ji,Vj=new C,Ds=new C,Os=new C,Ls=new C,ho=new C,Fs=new C,Yj=new C,Ns=new C,oe=class extends Ee{constructor(t=new ae,e=new Wi){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0&&(this.morphTargetInfluences=t.morphTargetInfluences.slice()),t.morphTargetDictionary!==void 0&&(this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary)),this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,o=s.length;r<o;r++){let a=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[a]=r}}}}getVertexPosition(t,e){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,o=n.morphTargetsRelative;e.fromBufferAttribute(s,t);let a=this.morphTargetInfluences;if(r&&a){Fs.set(0,0,0);for(let j=0,l=r.length;j<l;j++){let h=a[j],f=r[j];h!==0&&(ho.fromBufferAttribute(f,t),o?Fs.addScaledVector(ho,h):Fs.addScaledVector(ho.sub(e),h))}e.add(Fs)}return e}raycast(t,e){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),Ps.copy(n.boundingSphere),Ps.applyMatrix4(r),Xn.copy(t.ray).recast(t.near),!(Ps.containsPoint(Xn.origin)===!1&&(Xn.intersectSphere(Ps,Vj)===null||Xn.origin.distanceToSquared(Vj)>(t.far-t.near)**2))&&(Hj.copy(r).invert(),Xn.copy(t.ray).applyMatrix4(Hj),!(n.boundingBox!==null&&Xn.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,Xn)))}_computeIntersections(t,e,n){let s,r=this.geometry,o=this.material,a=r.index,j=r.attributes.position,l=r.attributes.uv,h=r.attributes.uv1,f=r.attributes.normal,c=r.groups,u=r.drawRange;if(a!==null)if(Array.isArray(o))for(let m=0,x=c.length;m<x;m++){let d=c[m],p=o[d.materialIndex],v=Math.max(d.start,u.start),g=Math.min(a.count,Math.min(d.start+d.count,u.start+u.count));for(let _=v,w=g;_<w;_+=3){let S=a.getX(_),M=a.getX(_+1),E=a.getX(_+2);s=Bs(this,p,t,n,l,h,f,S,M,E),s&&(s.faceIndex=Math.floor(_/3),s.face.materialIndex=d.materialIndex,e.push(s))}}else{let m=Math.max(0,u.start),x=Math.min(a.count,u.start+u.count);for(let d=m,p=x;d<p;d+=3){let v=a.getX(d),g=a.getX(d+1),_=a.getX(d+2);s=Bs(this,o,t,n,l,h,f,v,g,_),s&&(s.faceIndex=Math.floor(d/3),e.push(s))}}else if(j!==void 0)if(Array.isArray(o))for(let m=0,x=c.length;m<x;m++){let d=c[m],p=o[d.materialIndex],v=Math.max(d.start,u.start),g=Math.min(j.count,Math.min(d.start+d.count,u.start+u.count));for(let _=v,w=g;_<w;_+=3){let S=_,M=_+1,E=_+2;s=Bs(this,p,t,n,l,h,f,S,M,E),s&&(s.faceIndex=Math.floor(_/3),s.face.materialIndex=d.materialIndex,e.push(s))}}else{let m=Math.max(0,u.start),x=Math.min(j.count,u.start+u.count);for(let d=m,p=x;d<p;d+=3){let v=d,g=d+1,_=d+2;s=Bs(this,o,t,n,l,h,f,v,g,_),s&&(s.faceIndex=Math.floor(d/3),e.push(s))}}}};function hh(i,t,e,n,s,r,o,a){let j;if(t.side===xe?j=n.intersectTriangle(o,r,s,!0,a):j=n.intersectTriangle(s,r,o,t.side===Mn,a),j===null)return null;Ns.copy(a),Ns.applyMatrix4(i.matrixWorld);let l=e.ray.origin.distanceTo(Ns);return l<e.near||l>e.far?null:{distance:l,point:Ns.clone(),object:i}}function Bs(i,t,e,n,s,r,o,a,j,l){i.getVertexPosition(a,Ds),i.getVertexPosition(j,Os),i.getVertexPosition(l,Ls);let h=hh(i,t,e,n,Ds,Os,Ls,Yj);if(h){let f=new C;ii.getBarycoord(Yj,Ds,Os,Ls,f),s&&(h.uv=ii.getInterpolatedAttribute(s,a,j,l,f,new kt)),r&&(h.uv1=ii.getInterpolatedAttribute(r,a,j,l,f,new kt)),o&&(h.normal=ii.getInterpolatedAttribute(o,a,j,l,f,new C),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let c={a,b:j,c:l,normal:new C,materialIndex:0};ii.getNormal(Ds,Os,Ls,c.normal),h.face=c,h.barycoord=f}return h}var ci=class i extends ae{constructor(t=1,e=1,n=1,s=1,r=1,o=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:o};let a=this;s=Math.floor(s),r=Math.floor(r),o=Math.floor(o);let j=[],l=[],h=[],f=[],c=0,u=0;m("z","y","x",-1,-1,n,e,t,o,r,0),m("z","y","x",1,-1,n,e,-t,o,r,1),m("x","z","y",1,1,t,n,e,s,o,2),m("x","z","y",1,-1,t,n,-e,s,o,3),m("x","y","z",1,-1,t,e,n,s,r,4),m("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(j),this.setAttribute("position",new Xt(l,3)),this.setAttribute("normal",new Xt(h,3)),this.setAttribute("uv",new Xt(f,2));function m(x,d,p,v,g,_,w,S,M,E,P){let k=_/M,y=w/E,D=_/2,L=w/2,z=S/2,H=M+1,O=E+1,J=0,G=0,rt=new C;for(let jt=0;jt<O;jt++){let ut=jt*y-L;for(let Dt=0;Dt<H;Dt++){let Gt=Dt*k-D;rt[x]=Gt*v,rt[d]=ut*g,rt[p]=z,l.push(rt.x,rt.y,rt.z),rt[x]=0,rt[d]=0,rt[p]=S>0?1:-1,h.push(rt.x,rt.y,rt.z),f.push(Dt/M),f.push(1-jt/E),J+=1}}for(let jt=0;jt<E;jt++)for(let ut=0;ut<M;ut++){let Dt=c+ut+H*jt,Gt=c+ut+H*(jt+1),V=c+(ut+1)+H*(jt+1),q=c+(ut+1)+H*jt;j.push(Dt,Gt,q),j.push(Gt,V,q),G+=6}a.addGroup(u,G,P),u+=G,c+=J}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};function Hi(i){let t={};for(let e in i){t[e]={};for(let n in i[e]){let s=i[e][n];s&&(s.isColor||s.isMatrix3||s.isMatrix4||s.isVector2||s.isVector3||s.isVector4||s.isTexture||s.isQuaternion)?s.isRenderTargetTexture?(console.warn("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone():Array.isArray(s)?t[e][n]=s.slice():t[e][n]=s}}return t}function be(i){let t={};for(let e=0;e<i.length;e++){let n=Hi(i[e]);for(let s in n)t[s]=n[s]}return t}function fh(i){let t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function Nl(i){let t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Qt.workingColorSpace}var uh={clone:Hi,merge:be},dh=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,ph=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,We=class extends li{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=dh,this.fragmentShader=ph,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=Hi(t.uniforms),this.uniformsGroups=fh(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let o=this.uniforms[s].value;o&&o.isTexture?e.uniforms[s]={type:"t",value:o.toJSON(t).uuid}:o&&o.isColor?e.uniforms[s]={type:"c",value:o.getHex()}:o&&o.isVector2?e.uniforms[s]={type:"v2",value:o.toArray()}:o&&o.isVector3?e.uniforms[s]={type:"v3",value:o.toArray()}:o&&o.isVector4?e.uniforms[s]={type:"v4",value:o.toArray()}:o&&o.isMatrix3?e.uniforms[s]={type:"m3",value:o.toArray()}:o&&o.isMatrix4?e.uniforms[s]={type:"m4",value:o.toArray()}:e.uniforms[s]={value:o}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}},fr=class extends Ee{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new zt,this.projectionMatrix=new zt,this.projectionMatrixInverse=new zt,this.coordinateSystem=$n}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorldInverse.copy(this.matrixWorld).invert()}updateWorldMatrix(t,e){super.updateWorldMatrix(t,e),this.matrixWorldInverse.copy(this.matrixWorld).invert()}clone(){return new this.constructor().copy(this)}},Dn=new C,Qj=new kt,Kj=new kt,Ae=class extends fr{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=ca*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(Wr*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return ca*2*Math.atan(Math.tan(Wr*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){Dn.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Dn.x,Dn.y).multiplyScalar(-t/Dn.z),Dn.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Dn.x,Dn.y).multiplyScalar(-t/Dn.z)}getViewSize(t,e){return this.getViewBounds(t,Qj,Kj),e.subVectors(Kj,Qj)}setViewOffset(t,e,n,s,r,o){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(Wr*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s,o=this.view;if(this.view!==null&&this.view.enabled){let j=o.fullWidth,l=o.fullHeight;r+=o.offsetX*s/j,e-=o.offsetY*n/l,s*=o.width/j,n*=o.height/l}let a=this.filmOffset;a!==0&&(r+=t*a/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}},wi=-90,Ti=1,pa=class extends Ee{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Ae(wi,Ti,t,e);s.layers=this.layers,this.add(s);let r=new Ae(wi,Ti,t,e);r.layers=this.layers,this.add(r);let o=new Ae(wi,Ti,t,e);o.layers=this.layers,this.add(o);let a=new Ae(wi,Ti,t,e);a.layers=this.layers,this.add(a);let j=new Ae(wi,Ti,t,e);j.layers=this.layers,this.add(j);let l=new Ae(wi,Ti,t,e);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,s,r,o,a,j]=e;for(let l of e)this.remove(l);if(t===$n)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),o.up.set(0,0,1),o.lookAt(0,-1,0),a.up.set(0,1,0),a.lookAt(0,0,1),j.up.set(0,1,0),j.lookAt(0,0,-1);else if(t===rr)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),o.up.set(0,0,-1),o.lookAt(0,-1,0),a.up.set(0,-1,0),a.lookAt(0,0,1),j.up.set(0,-1,0),j.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let l of e)this.add(l),l.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,o,a,j,l,h]=this.children,f=t.getRenderTarget(),c=t.getActiveCubeFace(),u=t.getActiveMipmapLevel(),m=t.xr.enabled;t.xr.enabled=!1;let x=n.texture.generateMipmaps;n.texture.generateMipmaps=!1,t.setRenderTarget(n,0,s),t.render(e,r),t.setRenderTarget(n,1,s),t.render(e,o),t.setRenderTarget(n,2,s),t.render(e,a),t.setRenderTarget(n,3,s),t.render(e,j),t.setRenderTarget(n,4,s),t.render(e,l),n.texture.generateMipmaps=x,t.setRenderTarget(n,5,s),t.render(e,h),t.setRenderTarget(f,c,u),t.xr.enabled=m,n.texture.needsPMREMUpdate=!0}},ur=class extends Re{constructor(t,e,n,s,r,o,a,j,l,h){t=t!==void 0?t:[],e=e!==void 0?e:Ni,super(t,e,n,s,r,o,a,j,l,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},ma=class extends yn{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new ur(s,e.mapping,e.wrapS,e.wrapT,e.magFilter,e.minFilter,e.format,e.type,e.anisotropy,e.colorSpace),this.texture.isRenderTargetTexture=!0,this.texture.generateMipmaps=e.generateMipmaps!==void 0?e.generateMipmaps:!1,this.texture.minFilter=e.minFilter!==void 0?e.minFilter:nn}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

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
			`},s=new ci(5,5,5),r=new We({name:"CubemapFromEquirect",uniforms:Hi(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:xe,blending:Ln});r.uniforms.tEquirect.value=e;let o=new oe(s,r),a=e.minFilter;return e.minFilter===oi&&(e.minFilter=nn),new pa(1,10,this).update(t,o),e.minFilter=a,o.geometry.dispose(),o.material.dispose(),this}clear(t,e,n,s){let r=t.getRenderTarget();for(let o=0;o<6;o++)t.setRenderTarget(this,o),t.clear(e,n,s);t.setRenderTarget(r)}},fo=new C,mh=new C,kh=new Rt,vn=class{constructor(t=new C(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let s=fo.subVectors(n,e).cross(mh.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e){let n=t.delta(fo),s=this.normal.dot(n);if(s===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let r=-(t.start.dot(this.normal)+this.constant)/s;return r<0||r>1?null:e.copy(t.start).addScaledVector(n,r)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||kh.getNormalMatrix(t),s=this.coplanarPoint(fo).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}},qn=new ji,zs=new C,ms=class{constructor(t=new vn,e=new vn,n=new vn,s=new vn,r=new vn,o=new vn){this.planes=[t,e,n,s,r,o]}set(t,e,n,s,r,o){let a=this.planes;return a[0].copy(t),a[1].copy(e),a[2].copy(n),a[3].copy(s),a[4].copy(r),a[5].copy(o),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=$n){let n=this.planes,s=t.elements,r=s[0],o=s[1],a=s[2],j=s[3],l=s[4],h=s[5],f=s[6],c=s[7],u=s[8],m=s[9],x=s[10],d=s[11],p=s[12],v=s[13],g=s[14],_=s[15];if(n[0].setComponents(j-r,c-l,d-u,_-p).normalize(),n[1].setComponents(j+r,c+l,d+u,_+p).normalize(),n[2].setComponents(j+o,c+h,d+m,_+v).normalize(),n[3].setComponents(j-o,c-h,d-m,_-v).normalize(),n[4].setComponents(j-a,c-f,d-x,_-g).normalize(),e===$n)n[5].setComponents(j+a,c+f,d+x,_+g).normalize();else if(e===rr)n[5].setComponents(a,f,x,g).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),qn.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),qn.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(qn)}intersectsSprite(t){return qn.center.set(0,0,0),qn.radius=.7071067811865476,qn.applyMatrix4(t.matrixWorld),this.intersectsSphere(qn)}intersectsSphere(t){let e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let s=e[n];if(zs.x=s.normal.x>0?t.max.x:t.min.x,zs.y=s.normal.y>0?t.max.y:t.min.y,zs.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(zs)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}};function Bl(){let i=null,t=!1,e=null,n=null;function s(r,o){e(r,o),n=i.requestAnimationFrame(s)}return{start:function(){t!==!0&&e!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function gh(i){let t=new WeakMap;function e(a,j){let l=a.array,h=a.usage,f=l.byteLength,c=i.createBuffer();i.bindBuffer(j,c),i.bufferData(j,l,h),a.onUploadCallback();let u;if(l instanceof Float32Array)u=i.FLOAT;else if(l instanceof Uint16Array)a.isFloat16BufferAttribute?u=i.HALF_FLOAT:u=i.UNSIGNED_SHORT;else if(l instanceof Int16Array)u=i.SHORT;else if(l instanceof Uint32Array)u=i.UNSIGNED_INT;else if(l instanceof Int32Array)u=i.INT;else if(l instanceof Int8Array)u=i.BYTE;else if(l instanceof Uint8Array)u=i.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)u=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:c,type:u,bytesPerElement:l.BYTES_PER_ELEMENT,version:a.version,size:f}}function n(a,j,l){let h=j.array,f=j.updateRanges;if(i.bindBuffer(l,a),f.length===0)i.bufferSubData(l,0,h);else{f.sort((u,m)=>u.start-m.start);let c=0;for(let u=1;u<f.length;u++){let m=f[c],x=f[u];x.start<=m.start+m.count+1?m.count=Math.max(m.count,x.start+x.count-m.start):(++c,f[c]=x)}f.length=c+1;for(let u=0,m=f.length;u<m;u++){let x=f[u];i.bufferSubData(l,x.start*h.BYTES_PER_ELEMENT,h,x.start,x.count)}j.clearUpdateRanges()}j.onUploadCallback()}function s(a){return a.isInterleavedBufferAttribute&&(a=a.data),t.get(a)}function r(a){a.isInterleavedBufferAttribute&&(a=a.data);let j=t.get(a);j&&(i.deleteBuffer(j.buffer),t.delete(a))}function o(a,j){if(a.isInterleavedBufferAttribute&&(a=a.data),a.isGLBufferAttribute){let h=t.get(a);(!h||h.version<a.version)&&t.set(a,{buffer:a.buffer,type:a.type,bytesPerElement:a.elementSize,version:a.version});return}let l=t.get(a);if(l===void 0)t.set(a,e(a,j));else if(l.version<a.version){if(l.size!==a.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(l.buffer,a,j),l.version=a.version}}return{get:s,remove:r,update:o}}var Bn=class i extends ae{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};let r=t/2,o=e/2,a=Math.floor(n),j=Math.floor(s),l=a+1,h=j+1,f=t/a,c=e/j,u=[],m=[],x=[],d=[];for(let p=0;p<h;p++){let v=p*c-o;for(let g=0;g<l;g++){let _=g*f-r;m.push(_,-v,0),x.push(0,0,1),d.push(g/a),d.push(1-p/j)}}for(let p=0;p<j;p++)for(let v=0;v<a;v++){let g=v+l*p,_=v+l*(p+1),w=v+1+l*(p+1),S=v+1+l*p;u.push(g,_,S),u.push(_,w,S)}this.setIndex(u),this.setAttribute("position",new Xt(m,3)),this.setAttribute("normal",new Xt(x,3)),this.setAttribute("uv",new Xt(d,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.widthSegments,t.heightSegments)}},xh=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,_h=`#ifdef USE_ALPHAHASH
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
#endif`,vh=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,$h=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Mh=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Sh=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,yh=`#ifdef USE_AOMAP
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
#endif`,bh=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,Ah=`#ifdef USE_BATCHING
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
#endif`,Eh=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,wh=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,Th=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,Ch=`float G_BlinnPhong_Implicit( ) {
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
} // validated`,Ih=`#ifdef USE_IRIDESCENCE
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
#endif`,Rh=`#ifdef USE_BUMPMAP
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
#endif`,Uh=`#if NUM_CLIPPING_PLANES > 0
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
#endif`,Ph=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,Dh=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,Oh=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,Lh=`#if defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#elif defined( USE_COLOR )
	diffuseColor.rgb *= vColor;
#endif`,Fh=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR )
	varying vec3 vColor;
#endif`,Nh=`#if defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#elif defined( USE_COLOR ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec3 vColor;
#endif`,Bh=`#if defined( USE_COLOR_ALPHA )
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
#endif`,zh=`#define PI 3.141592653589793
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
} // validated`,Gh=`#ifdef ENVMAP_TYPE_CUBE_UV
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
#endif`,Wh=`vec3 transformedNormal = objectNormal;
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
#endif`,Hh=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,Vh=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,Yh=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Qh=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Kh="gl_FragColor = linearToOutputTexel( gl_FragColor );",Jh=`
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
}`,Xh=`#ifdef USE_ENVMAP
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
#endif`,qh=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform float flipEnvMap;
	uniform mat3 envMapRotation;
	#ifdef ENVMAP_TYPE_CUBE
		uniform samplerCube envMap;
	#else
		uniform sampler2D envMap;
	#endif
	
#endif`,Zh=`#ifdef USE_ENVMAP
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
#endif`,tf=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,ef=`#ifdef USE_ENVMAP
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
#endif`,nf=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,sf=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,rf=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,of=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,af=`#ifdef USE_GRADIENTMAP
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
}`,jf=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lf=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,cf=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,hf=`uniform bool receiveShadow;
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
#endif`,ff=`#ifdef USE_ENVMAP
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
#endif`,uf=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,df=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,pf=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,mf=`varying vec3 vViewPosition;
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
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,kf=`PhysicalMaterial material;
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
#endif`,gf=`struct PhysicalMaterial {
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
}`,xf=`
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
#endif`,_f=`#if defined( RE_IndirectDiffuse )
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
#endif`,vf=`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,$f=`#if defined( USE_LOGDEPTHBUF )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,Mf=`#if defined( USE_LOGDEPTHBUF )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Sf=`#ifdef USE_LOGDEPTHBUF
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,yf=`#ifdef USE_LOGDEPTHBUF
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,bf=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = vec4( mix( pow( sampledDiffuseColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), sampledDiffuseColor.rgb * 0.0773993808, vec3( lessThanEqual( sampledDiffuseColor.rgb, vec3( 0.04045 ) ) ) ), sampledDiffuseColor.w );
	
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,Af=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,Ef=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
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
#endif`,wf=`#if defined( USE_POINTS_UV )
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
#endif`,Tf=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,Cf=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,If=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,Rf=`#if defined( USE_MORPHCOLORS )
	vColor *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,Uf=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Pf=`#ifdef USE_MORPHTARGETS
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
#endif`,Df=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,Of=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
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
vec3 nonPerturbedNormal = normal;`,Lf=`#ifdef USE_NORMALMAP_OBJECTSPACE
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
#endif`,Ff=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Nf=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,Bf=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
	#endif
#endif`,zf=`#ifdef USE_NORMALMAP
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
#endif`,Gf=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,Wf=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,Hf=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,Vf=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,Yf=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Qf=`vec3 packNormalToRGB( const in vec3 normal ) {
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
}`,Kf=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,Jf=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Xf=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,qf=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Zf=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,tu=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,eu=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,nu=`#if NUM_SPOT_LIGHT_COORDS > 0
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
#endif`,iu=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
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
#endif`,su=`float getShadowMask() {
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
}`,ru=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,ou=`#ifdef USE_SKINNING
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
#endif`,au=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,ju=`#ifdef USE_SKINNING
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
#endif`,lu=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,cu=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,hu=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,fu=`#ifndef saturate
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
vec3 CustomToneMapping( vec3 color ) { return color; }`,uu=`#ifdef USE_TRANSMISSION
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
#endif`,du=`#ifdef USE_TRANSMISSION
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
#endif`,pu=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,mu=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,ku=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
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
#endif`,gu=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,xu=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,_u=`uniform sampler2D t2D;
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
}`,vu=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,$u=`#ifdef ENVMAP_TYPE_CUBE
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
}`,Mu=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Su=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,yu=`#include <common>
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
}`,bu=`#if DEPTH_PACKING == 3200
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
}`,Au=`#define DISTANCE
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
}`,Eu=`#define DISTANCE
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
}`,wu=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,Tu=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Cu=`uniform float scale;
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
}`,Iu=`uniform vec3 diffuse;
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
}`,Ru=`#include <common>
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
}`,Uu=`uniform vec3 diffuse;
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
}`,Pu=`#define LAMBERT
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
}`,Du=`#define LAMBERT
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
}`,Ou=`#define MATCAP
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
}`,Lu=`#define MATCAP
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
}`,Fu=`#define NORMAL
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
}`,Nu=`#define NORMAL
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
}`,Bu=`#define PHONG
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
}`,zu=`#define PHONG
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
}`,Gu=`#define STANDARD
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
}`,Wu=`#define STANDARD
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
}`,Hu=`#define TOON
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
}`,Vu=`#define TOON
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
}`,Yu=`uniform float size;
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
}`,Qu=`uniform vec3 diffuse;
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
}`,Ku=`#include <common>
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
}`,Ju=`uniform vec3 color;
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
}`,Xu=`uniform float rotation;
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
}`,qu=`uniform vec3 diffuse;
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
}`,It={alphahash_fragment:xh,alphahash_pars_fragment:_h,alphamap_fragment:vh,alphamap_pars_fragment:$h,alphatest_fragment:Mh,alphatest_pars_fragment:Sh,aomap_fragment:yh,aomap_pars_fragment:bh,batching_pars_vertex:Ah,batching_vertex:Eh,begin_vertex:wh,beginnormal_vertex:Th,bsdfs:Ch,iridescence_fragment:Ih,bumpmap_pars_fragment:Rh,clipping_planes_fragment:Uh,clipping_planes_pars_fragment:Ph,clipping_planes_pars_vertex:Dh,clipping_planes_vertex:Oh,color_fragment:Lh,color_pars_fragment:Fh,color_pars_vertex:Nh,color_vertex:Bh,common:zh,cube_uv_reflection_fragment:Gh,defaultnormal_vertex:Wh,displacementmap_pars_vertex:Hh,displacementmap_vertex:Vh,emissivemap_fragment:Yh,emissivemap_pars_fragment:Qh,colorspace_fragment:Kh,colorspace_pars_fragment:Jh,envmap_fragment:Xh,envmap_common_pars_fragment:qh,envmap_pars_fragment:Zh,envmap_pars_vertex:tf,envmap_physical_pars_fragment:ff,envmap_vertex:ef,fog_vertex:nf,fog_pars_vertex:sf,fog_fragment:rf,fog_pars_fragment:of,gradientmap_pars_fragment:af,lightmap_pars_fragment:jf,lights_lambert_fragment:lf,lights_lambert_pars_fragment:cf,lights_pars_begin:hf,lights_toon_fragment:uf,lights_toon_pars_fragment:df,lights_phong_fragment:pf,lights_phong_pars_fragment:mf,lights_physical_fragment:kf,lights_physical_pars_fragment:gf,lights_fragment_begin:xf,lights_fragment_maps:_f,lights_fragment_end:vf,logdepthbuf_fragment:$f,logdepthbuf_pars_fragment:Mf,logdepthbuf_pars_vertex:Sf,logdepthbuf_vertex:yf,map_fragment:bf,map_pars_fragment:Af,map_particle_fragment:Ef,map_particle_pars_fragment:wf,metalnessmap_fragment:Tf,metalnessmap_pars_fragment:Cf,morphinstance_vertex:If,morphcolor_vertex:Rf,morphnormal_vertex:Uf,morphtarget_pars_vertex:Pf,morphtarget_vertex:Df,normal_fragment_begin:Of,normal_fragment_maps:Lf,normal_pars_fragment:Ff,normal_pars_vertex:Nf,normal_vertex:Bf,normalmap_pars_fragment:zf,clearcoat_normal_fragment_begin:Gf,clearcoat_normal_fragment_maps:Wf,clearcoat_pars_fragment:Hf,iridescence_pars_fragment:Vf,opaque_fragment:Yf,packing:Qf,premultiplied_alpha_fragment:Kf,project_vertex:Jf,dithering_fragment:Xf,dithering_pars_fragment:qf,roughnessmap_fragment:Zf,roughnessmap_pars_fragment:tu,shadowmap_pars_fragment:eu,shadowmap_pars_vertex:nu,shadowmap_vertex:iu,shadowmask_pars_fragment:su,skinbase_vertex:ru,skinning_pars_vertex:ou,skinning_vertex:au,skinnormal_vertex:ju,specularmap_fragment:lu,specularmap_pars_fragment:cu,tonemapping_fragment:hu,tonemapping_pars_fragment:fu,transmission_fragment:uu,transmission_pars_fragment:du,uv_pars_fragment:pu,uv_pars_vertex:mu,uv_vertex:ku,worldpos_vertex:gu,background_vert:xu,background_frag:_u,backgroundCube_vert:vu,backgroundCube_frag:$u,cube_vert:Mu,cube_frag:Su,depth_vert:yu,depth_frag:bu,distanceRGBA_vert:Au,distanceRGBA_frag:Eu,equirect_vert:wu,equirect_frag:Tu,linedashed_vert:Cu,linedashed_frag:Iu,meshbasic_vert:Ru,meshbasic_frag:Uu,meshlambert_vert:Pu,meshlambert_frag:Du,meshmatcap_vert:Ou,meshmatcap_frag:Lu,meshnormal_vert:Fu,meshnormal_frag:Nu,meshphong_vert:Bu,meshphong_frag:zu,meshphysical_vert:Gu,meshphysical_frag:Wu,meshtoon_vert:Hu,meshtoon_frag:Vu,points_vert:Yu,points_frag:Qu,shadow_vert:Ku,shadow_frag:Ju,sprite_vert:Xu,sprite_frag:qu},et={common:{diffuse:{value:new yt(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new Rt},alphaMap:{value:null},alphaMapTransform:{value:new Rt},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new Rt}},envmap:{envMap:{value:null},envMapRotation:{value:new Rt},flipEnvMap:{value:-1},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new Rt}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new Rt}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new Rt},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new Rt},normalScale:{value:new kt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new Rt},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new Rt}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new Rt}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new Rt}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new yt(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMap:{value:[]},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotShadowMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMap:{value:[]},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null}},points:{diffuse:{value:new yt(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new Rt},alphaTest:{value:0},uvTransform:{value:new Rt}},sprite:{diffuse:{value:new yt(16777215)},opacity:{value:1},center:{value:new kt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new Rt},alphaMap:{value:null},alphaMapTransform:{value:new Rt},alphaTest:{value:0}}},cn={basic:{uniforms:be([et.common,et.specularmap,et.envmap,et.aomap,et.lightmap,et.fog]),vertexShader:It.meshbasic_vert,fragmentShader:It.meshbasic_frag},lambert:{uniforms:be([et.common,et.specularmap,et.envmap,et.aomap,et.lightmap,et.emissivemap,et.bumpmap,et.normalmap,et.displacementmap,et.fog,et.lights,{emissive:{value:new yt(0)}}]),vertexShader:It.meshlambert_vert,fragmentShader:It.meshlambert_frag},phong:{uniforms:be([et.common,et.specularmap,et.envmap,et.aomap,et.lightmap,et.emissivemap,et.bumpmap,et.normalmap,et.displacementmap,et.fog,et.lights,{emissive:{value:new yt(0)},specular:{value:new yt(1118481)},shininess:{value:30}}]),vertexShader:It.meshphong_vert,fragmentShader:It.meshphong_frag},standard:{uniforms:be([et.common,et.envmap,et.aomap,et.lightmap,et.emissivemap,et.bumpmap,et.normalmap,et.displacementmap,et.roughnessmap,et.metalnessmap,et.fog,et.lights,{emissive:{value:new yt(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:It.meshphysical_vert,fragmentShader:It.meshphysical_frag},toon:{uniforms:be([et.common,et.aomap,et.lightmap,et.emissivemap,et.bumpmap,et.normalmap,et.displacementmap,et.gradientmap,et.fog,et.lights,{emissive:{value:new yt(0)}}]),vertexShader:It.meshtoon_vert,fragmentShader:It.meshtoon_frag},matcap:{uniforms:be([et.common,et.bumpmap,et.normalmap,et.displacementmap,et.fog,{matcap:{value:null}}]),vertexShader:It.meshmatcap_vert,fragmentShader:It.meshmatcap_frag},points:{uniforms:be([et.points,et.fog]),vertexShader:It.points_vert,fragmentShader:It.points_frag},dashed:{uniforms:be([et.common,et.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:It.linedashed_vert,fragmentShader:It.linedashed_frag},depth:{uniforms:be([et.common,et.displacementmap]),vertexShader:It.depth_vert,fragmentShader:It.depth_frag},normal:{uniforms:be([et.common,et.bumpmap,et.normalmap,et.displacementmap,{opacity:{value:1}}]),vertexShader:It.meshnormal_vert,fragmentShader:It.meshnormal_frag},sprite:{uniforms:be([et.sprite,et.fog]),vertexShader:It.sprite_vert,fragmentShader:It.sprite_frag},background:{uniforms:{uvTransform:{value:new Rt},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:It.background_vert,fragmentShader:It.background_frag},backgroundCube:{uniforms:{envMap:{value:null},flipEnvMap:{value:-1},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new Rt}},vertexShader:It.backgroundCube_vert,fragmentShader:It.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:It.cube_vert,fragmentShader:It.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:It.equirect_vert,fragmentShader:It.equirect_frag},distanceRGBA:{uniforms:be([et.common,et.displacementmap,{referencePosition:{value:new C},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:It.distanceRGBA_vert,fragmentShader:It.distanceRGBA_frag},shadow:{uniforms:be([et.lights,et.fog,{color:{value:new yt(0)},opacity:{value:1}}]),vertexShader:It.shadow_vert,fragmentShader:It.shadow_frag}};cn.physical={uniforms:be([cn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new Rt},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new Rt},clearcoatNormalScale:{value:new kt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new Rt},dispersion:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new Rt},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new Rt},sheen:{value:0},sheenColor:{value:new yt(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new Rt},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new Rt},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new Rt},transmissionSamplerSize:{value:new kt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new Rt},attenuationDistance:{value:0},attenuationColor:{value:new yt(0)},specularColor:{value:new yt(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new Rt},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new Rt},anisotropyVector:{value:new kt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new Rt}}]),vertexShader:It.meshphysical_vert,fragmentShader:It.meshphysical_frag};var Gs={r:0,b:0,g:0},Zn=new Pe,Zu=new zt;function td(i,t,e,n,s,r,o){let a=new yt(0),j=r===!0?0:1,l,h,f=null,c=0,u=null;function m(v){let g=v.isScene===!0?v.background:null;return g&&g.isTexture&&(g=(v.backgroundBlurriness>0?e:t).get(g)),g}function x(v){let g=!1,_=m(v);_===null?p(a,j):_&&_.isColor&&(p(_,1),g=!0);let w=i.xr.getEnvironmentBlendMode();w==="additive"?n.buffers.color.setClear(0,0,0,1,o):w==="alpha-blend"&&n.buffers.color.setClear(0,0,0,0,o),(i.autoClear||g)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function d(v,g){let _=m(g);_&&(_.isCubeTexture||_.mapping===Ar)?(h===void 0&&(h=new oe(new ci(1,1,1),new We({name:"BackgroundCubeMaterial",uniforms:Hi(cn.backgroundCube.uniforms),vertexShader:cn.backgroundCube.vertexShader,fragmentShader:cn.backgroundCube.fragmentShader,side:xe,depthTest:!1,depthWrite:!1,fog:!1})),h.geometry.deleteAttribute("normal"),h.geometry.deleteAttribute("uv"),h.onBeforeRender=function(w,S,M){this.matrixWorld.copyPosition(M.matrixWorld)},Object.defineProperty(h.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),s.update(h)),Zn.copy(g.backgroundRotation),Zn.x*=-1,Zn.y*=-1,Zn.z*=-1,_.isCubeTexture&&_.isRenderTargetTexture===!1&&(Zn.y*=-1,Zn.z*=-1),h.material.uniforms.envMap.value=_,h.material.uniforms.flipEnvMap.value=_.isCubeTexture&&_.isRenderTargetTexture===!1?-1:1,h.material.uniforms.backgroundBlurriness.value=g.backgroundBlurriness,h.material.uniforms.backgroundIntensity.value=g.backgroundIntensity,h.material.uniforms.backgroundRotation.value.setFromMatrix4(Zu.makeRotationFromEuler(Zn)),h.material.toneMapped=Qt.getTransfer(_.colorSpace)!==ee,(f!==_||c!==_.version||u!==i.toneMapping)&&(h.material.needsUpdate=!0,f=_,c=_.version,u=i.toneMapping),h.layers.enableAll(),v.unshift(h,h.geometry,h.material,0,0,null)):_&&_.isTexture&&(l===void 0&&(l=new oe(new Bn(2,2),new We({name:"BackgroundMaterial",uniforms:Hi(cn.background.uniforms),vertexShader:cn.background.vertexShader,fragmentShader:cn.background.fragmentShader,side:Mn,depthTest:!1,depthWrite:!1,fog:!1})),l.geometry.deleteAttribute("normal"),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),s.update(l)),l.material.uniforms.t2D.value=_,l.material.uniforms.backgroundIntensity.value=g.backgroundIntensity,l.material.toneMapped=Qt.getTransfer(_.colorSpace)!==ee,_.matrixAutoUpdate===!0&&_.updateMatrix(),l.material.uniforms.uvTransform.value.copy(_.matrix),(f!==_||c!==_.version||u!==i.toneMapping)&&(l.material.needsUpdate=!0,f=_,c=_.version,u=i.toneMapping),l.layers.enableAll(),v.unshift(l,l.geometry,l.material,0,0,null))}function p(v,g){v.getRGB(Gs,Nl(i)),n.buffers.color.setClear(Gs.r,Gs.g,Gs.b,g,o)}return{getClearColor:function(){return a},setClearColor:function(v,g=1){a.set(v),j=g,p(a,j)},getClearAlpha:function(){return j},setClearAlpha:function(v){j=v,p(a,j)},render:x,addToRenderList:d}}function ed(i,t){let e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=c(null),r=s,o=!1;function a(k,y,D,L,z){let H=!1,O=f(L,D,y);r!==O&&(r=O,l(r.object)),H=u(k,L,D,z),H&&m(k,L,D,z),z!==null&&t.update(z,i.ELEMENT_ARRAY_BUFFER),(H||o)&&(o=!1,_(k,y,D,L),z!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(z).buffer))}function j(){return i.createVertexArray()}function l(k){return i.bindVertexArray(k)}function h(k){return i.deleteVertexArray(k)}function f(k,y,D){let L=D.wireframe===!0,z=n[k.id];z===void 0&&(z={},n[k.id]=z);let H=z[y.id];H===void 0&&(H={},z[y.id]=H);let O=H[L];return O===void 0&&(O=c(j()),H[L]=O),O}function c(k){let y=[],D=[],L=[];for(let z=0;z<e;z++)y[z]=0,D[z]=0,L[z]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:y,enabledAttributes:D,attributeDivisors:L,object:k,attributes:{},index:null}}function u(k,y,D,L){let z=r.attributes,H=y.attributes,O=0,J=D.getAttributes();for(let G in J)if(J[G].location>=0){let jt=z[G],ut=H[G];if(ut===void 0&&(G==="instanceMatrix"&&k.instanceMatrix&&(ut=k.instanceMatrix),G==="instanceColor"&&k.instanceColor&&(ut=k.instanceColor)),jt===void 0||jt.attribute!==ut||ut&&jt.data!==ut.data)return!0;O++}return r.attributesNum!==O||r.index!==L}function m(k,y,D,L){let z={},H=y.attributes,O=0,J=D.getAttributes();for(let G in J)if(J[G].location>=0){let jt=H[G];jt===void 0&&(G==="instanceMatrix"&&k.instanceMatrix&&(jt=k.instanceMatrix),G==="instanceColor"&&k.instanceColor&&(jt=k.instanceColor));let ut={};ut.attribute=jt,jt&&jt.data&&(ut.data=jt.data),z[G]=ut,O++}r.attributes=z,r.attributesNum=O,r.index=L}function x(){let k=r.newAttributes;for(let y=0,D=k.length;y<D;y++)k[y]=0}function d(k){p(k,0)}function p(k,y){let D=r.newAttributes,L=r.enabledAttributes,z=r.attributeDivisors;D[k]=1,L[k]===0&&(i.enableVertexAttribArray(k),L[k]=1),z[k]!==y&&(i.vertexAttribDivisor(k,y),z[k]=y)}function v(){let k=r.newAttributes,y=r.enabledAttributes;for(let D=0,L=y.length;D<L;D++)y[D]!==k[D]&&(i.disableVertexAttribArray(D),y[D]=0)}function g(k,y,D,L,z,H,O){O===!0?i.vertexAttribIPointer(k,y,D,z,H):i.vertexAttribPointer(k,y,D,L,z,H)}function _(k,y,D,L){x();let z=L.attributes,H=D.getAttributes(),O=y.defaultAttributeValues;for(let J in H){let G=H[J];if(G.location>=0){let rt=z[J];if(rt===void 0&&(J==="instanceMatrix"&&k.instanceMatrix&&(rt=k.instanceMatrix),J==="instanceColor"&&k.instanceColor&&(rt=k.instanceColor)),rt!==void 0){let jt=rt.normalized,ut=rt.itemSize,Dt=t.get(rt);if(Dt===void 0)continue;let Gt=Dt.buffer,V=Dt.type,q=Dt.bytesPerElement,pt=V===i.INT||V===i.UNSIGNED_INT||rt.gpuType===Xa;if(rt.isInterleavedBufferAttribute){let lt=rt.data,Tt=lt.stride,Mt=rt.offset;if(lt.isInstancedInterleavedBuffer){for(let Ot=0;Ot<G.locationSize;Ot++)p(G.location+Ot,lt.meshPerAttribute);k.isInstancedMesh!==!0&&L._maxInstanceCount===void 0&&(L._maxInstanceCount=lt.meshPerAttribute*lt.count)}else for(let Ot=0;Ot<G.locationSize;Ot++)d(G.location+Ot);i.bindBuffer(i.ARRAY_BUFFER,Gt);for(let Ot=0;Ot<G.locationSize;Ot++)g(G.location+Ot,ut/G.locationSize,V,jt,Tt*q,(Mt+ut/G.locationSize*Ot)*q,pt)}else{if(rt.isInstancedBufferAttribute){for(let lt=0;lt<G.locationSize;lt++)p(G.location+lt,rt.meshPerAttribute);k.isInstancedMesh!==!0&&L._maxInstanceCount===void 0&&(L._maxInstanceCount=rt.meshPerAttribute*rt.count)}else for(let lt=0;lt<G.locationSize;lt++)d(G.location+lt);i.bindBuffer(i.ARRAY_BUFFER,Gt);for(let lt=0;lt<G.locationSize;lt++)g(G.location+lt,ut/G.locationSize,V,jt,ut*q,ut/G.locationSize*lt*q,pt)}}else if(O!==void 0){let jt=O[J];if(jt!==void 0)switch(jt.length){case 2:i.vertexAttrib2fv(G.location,jt);break;case 3:i.vertexAttrib3fv(G.location,jt);break;case 4:i.vertexAttrib4fv(G.location,jt);break;default:i.vertexAttrib1fv(G.location,jt)}}}}v()}function w(){E();for(let k in n){let y=n[k];for(let D in y){let L=y[D];for(let z in L)h(L[z].object),delete L[z];delete y[D]}delete n[k]}}function S(k){if(n[k.id]===void 0)return;let y=n[k.id];for(let D in y){let L=y[D];for(let z in L)h(L[z].object),delete L[z];delete y[D]}delete n[k.id]}function M(k){for(let y in n){let D=n[y];if(D[k.id]===void 0)continue;let L=D[k.id];for(let z in L)h(L[z].object),delete L[z];delete D[k.id]}}function E(){P(),o=!0,r!==s&&(r=s,l(r.object))}function P(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:a,reset:E,resetDefaultState:P,dispose:w,releaseStatesOfGeometry:S,releaseStatesOfProgram:M,initAttributes:x,enableAttribute:d,disableUnusedAttributes:v}}function nd(i,t,e){let n;function s(l){n=l}function r(l,h){i.drawArrays(n,l,h),e.update(h,n,1)}function o(l,h,f){f!==0&&(i.drawArraysInstanced(n,l,h,f),e.update(h,n,f))}function a(l,h,f){if(f===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,l,0,h,0,f);let u=0;for(let m=0;m<f;m++)u+=h[m];e.update(u,n,1)}function j(l,h,f,c){if(f===0)return;let u=t.get("WEBGL_multi_draw");if(u===null)for(let m=0;m<l.length;m++)o(l[m],h[m],c[m]);else{u.multiDrawArraysInstancedWEBGL(n,l,0,h,0,c,0,f);let m=0;for(let x=0;x<f;x++)m+=h[x];for(let x=0;x<c.length;x++)e.update(m,n,c[x])}}this.setMode=s,this.render=r,this.renderInstances=o,this.renderMultiDraw=a,this.renderMultiDrawInstances=j}function id(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let M=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(M.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function o(M){return!(M!==sn&&n.convert(M)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function a(M){let E=M===xs&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(M!==Sn&&n.convert(M)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE)&&M!==hn&&!E)}function j(M){if(M==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";M="mediump"}return M==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=e.precision!==void 0?e.precision:"highp",h=j(l);h!==l&&(console.warn("THREE.WebGLRenderer:",l,"not supported, using",h,"instead."),l=h);let f=e.logarithmicDepthBuffer===!0,c=e.reverseDepthBuffer===!0&&t.has("EXT_clip_control");if(c===!0){let M=t.get("EXT_clip_control");M.clipControlEXT(M.LOWER_LEFT_EXT,M.ZERO_TO_ONE_EXT)}let u=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),m=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),x=i.getParameter(i.MAX_TEXTURE_SIZE),d=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),p=i.getParameter(i.MAX_VERTEX_ATTRIBS),v=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),g=i.getParameter(i.MAX_VARYING_VECTORS),_=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),w=m>0,S=i.getParameter(i.MAX_SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:j,textureFormatReadable:o,textureTypeReadable:a,precision:l,logarithmicDepthBuffer:f,reverseDepthBuffer:c,maxTextures:u,maxVertexTextures:m,maxTextureSize:x,maxCubemapSize:d,maxAttributes:p,maxVertexUniforms:v,maxVaryings:g,maxFragmentUniforms:_,vertexTextures:w,maxSamples:S}}function sd(i){let t=this,e=null,n=0,s=!1,r=!1,o=new vn,a=new Rt,j={value:null,needsUpdate:!1};this.uniform=j,this.numPlanes=0,this.numIntersection=0,this.init=function(f,c){let u=f.length!==0||c||n!==0||s;return s=c,n=f.length,u},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(f,c){e=h(f,c,0)},this.setState=function(f,c,u){let m=f.clippingPlanes,x=f.clipIntersection,d=f.clipShadows,p=i.get(f);if(!s||m===null||m.length===0||r&&!d)r?h(null):l();else{let v=r?0:n,g=v*4,_=p.clippingState||null;j.value=_,_=h(m,c,g,u);for(let w=0;w!==g;++w)_[w]=e[w];p.clippingState=_,this.numIntersection=x?this.numPlanes:0,this.numPlanes+=v}};function l(){j.value!==e&&(j.value=e,j.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(f,c,u,m){let x=f!==null?f.length:0,d=null;if(x!==0){if(d=j.value,m!==!0||d===null){let p=u+x*4,v=c.matrixWorldInverse;a.getNormalMatrix(v),(d===null||d.length<p)&&(d=new Float32Array(p));for(let g=0,_=u;g!==x;++g,_+=4)o.copy(f[g]).applyMatrix4(v,a),o.normal.toArray(d,_),d[_+3]=o.constant}j.value=d,j.needsUpdate=!0}return t.numPlanes=x,t.numIntersection=0,d}}function rd(i){let t=new WeakMap;function e(o,a){return a===Ro?o.mapping=Ni:a===Uo&&(o.mapping=Bi),o}function n(o){if(o&&o.isTexture){let a=o.mapping;if(a===Ro||a===Uo)if(t.has(o)){let j=t.get(o).texture;return e(j,o.mapping)}else{let j=o.image;if(j&&j.height>0){let l=new ma(j.height);return l.fromEquirectangularTexture(i,o),t.set(o,l),o.addEventListener("dispose",s),e(l.texture,o.mapping)}else return null}}return o}function s(o){let a=o.target;a.removeEventListener("dispose",s);let j=t.get(a);j!==void 0&&(t.delete(a),j.dispose())}function r(){t=new WeakMap}return{get:n,dispose:r}}var dr=class extends fr{constructor(t=-1,e=1,n=1,s=-1,r=.1,o=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=o,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,o){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=o,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-t,o=n+t,a=s+e,j=s-e;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,o=r+l*this.view.width,a-=h*this.view.offsetY,j=a-h*this.view.height}this.projectionMatrix.makeOrthographic(r,o,a,j,this.near,this.far,this.coordinateSystem),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},Ri=4,Jj=[.125,.215,.35,.446,.526,.582],si=20,uo=new dr,Xj=new yt,po=null,mo=0,ko=0,go=!1,ei=(1+Math.sqrt(5))/2,Ci=1/ei,qj=[new C(-ei,Ci,0),new C(ei,Ci,0),new C(-Ci,0,ei),new C(Ci,0,ei),new C(0,ei,-Ci),new C(0,ei,Ci),new C(-1,1,-1),new C(1,1,-1),new C(-1,1,1),new C(1,1,1)],Vi=class{constructor(t){this._renderer=t,this._pingPongRenderTarget=null,this._lodMax=0,this._cubeSize=0,this._lodPlanes=[],this._sizeLods=[],this._sigmas=[],this._blurMaterial=null,this._cubemapMaterial=null,this._equirectMaterial=null,this._compileMaterial(this._blurMaterial)}fromScene(t,e=0,n=.1,s=100){po=this._renderer.getRenderTarget(),mo=this._renderer.getActiveCubeFace(),ko=this._renderer.getActiveMipmapLevel(),go=this._renderer.xr.enabled,this._renderer.xr.enabled=!1,this._setSize(256);let r=this._allocateTargets();return r.depthBuffer=!0,this._sceneToCubeUV(t,n,s,r),e>0&&this._blur(r,0,0,e),this._applyPMREM(r),this._cleanup(r),r}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=el(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=tl(),this._compileMaterial(this._equirectMaterial))}dispose(){this._dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose()}_setSize(t){this._lodMax=Math.floor(Math.log2(t)),this._cubeSize=Math.pow(2,this._lodMax)}_dispose(){this._blurMaterial!==null&&this._blurMaterial.dispose(),this._pingPongRenderTarget!==null&&this._pingPongRenderTarget.dispose();for(let t=0;t<this._lodPlanes.length;t++)this._lodPlanes[t].dispose()}_cleanup(t){this._renderer.setRenderTarget(po,mo,ko),this._renderer.xr.enabled=go,t.scissorTest=!1,Ws(t,0,0,t.width,t.height)}_fromTexture(t,e){t.mapping===Ni||t.mapping===Bi?this._setSize(t.image.length===0?16:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4),po=this._renderer.getRenderTarget(),mo=this._renderer.getActiveCubeFace(),ko=this._renderer.getActiveMipmapLevel(),go=this._renderer.xr.enabled,this._renderer.xr.enabled=!1;let n=e||this._allocateTargets();return this._textureToCubeUV(t,n),this._applyPMREM(n),this._cleanup(n),n}_allocateTargets(){let t=3*Math.max(this._cubeSize,112),e=4*this._cubeSize,n={magFilter:nn,minFilter:nn,generateMipmaps:!1,type:xs,format:sn,colorSpace:zn,depthBuffer:!1},s=Zj(t,e,n);if(this._pingPongRenderTarget===null||this._pingPongRenderTarget.width!==t||this._pingPongRenderTarget.height!==e){this._pingPongRenderTarget!==null&&this._dispose(),this._pingPongRenderTarget=Zj(t,e,n);let{_lodMax:r}=this;({sizeLods:this._sizeLods,lodPlanes:this._lodPlanes,sigmas:this._sigmas}=od(r)),this._blurMaterial=ad(r,t,e)}return s}_compileMaterial(t){let e=new oe(this._lodPlanes[0],t);this._renderer.compile(e,uo)}_sceneToCubeUV(t,e,n,s){let a=new Ae(90,1,e,n),j=[1,-1,1,1,1,1],l=[1,1,1,-1,-1,-1],h=this._renderer,f=h.autoClear,c=h.toneMapping;h.getClearColor(Xj),h.toneMapping=Fn,h.autoClear=!1;let u=new Wi({name:"PMREM.Background",side:xe,depthWrite:!1,depthTest:!1}),m=new oe(new ci,u),x=!1,d=t.background;d?d.isColor&&(u.color.copy(d),t.background=null,x=!0):(u.color.copy(Xj),x=!0);for(let p=0;p<6;p++){let v=p%3;v===0?(a.up.set(0,j[p],0),a.lookAt(l[p],0,0)):v===1?(a.up.set(0,0,j[p]),a.lookAt(0,l[p],0)):(a.up.set(0,j[p],0),a.lookAt(0,0,l[p]));let g=this._cubeSize;Ws(s,v*g,p>2?g:0,g,g),h.setRenderTarget(s),x&&h.render(m,a),h.render(t,a)}m.geometry.dispose(),m.material.dispose(),h.toneMapping=c,h.autoClear=f,t.background=d}_textureToCubeUV(t,e){let n=this._renderer,s=t.mapping===Ni||t.mapping===Bi;s?(this._cubemapMaterial===null&&(this._cubemapMaterial=el()),this._cubemapMaterial.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):this._equirectMaterial===null&&(this._equirectMaterial=tl());let r=s?this._cubemapMaterial:this._equirectMaterial,o=new oe(this._lodPlanes[0],r),a=r.uniforms;a.envMap.value=t;let j=this._cubeSize;Ws(e,0,0,3*j,2*j),n.setRenderTarget(e),n.render(o,uo)}_applyPMREM(t){let e=this._renderer,n=e.autoClear;e.autoClear=!1;let s=this._lodPlanes.length;for(let r=1;r<s;r++){let o=Math.sqrt(this._sigmas[r]*this._sigmas[r]-this._sigmas[r-1]*this._sigmas[r-1]),a=qj[(s-r-1)%qj.length];this._blur(t,r-1,r,o,a)}e.autoClear=n}_blur(t,e,n,s,r){let o=this._pingPongRenderTarget;this._halfBlur(t,o,e,n,s,"latitudinal",r),this._halfBlur(o,t,n,n,s,"longitudinal",r)}_halfBlur(t,e,n,s,r,o,a){let j=this._renderer,l=this._blurMaterial;o!=="latitudinal"&&o!=="longitudinal"&&console.error("blur direction must be either latitudinal or longitudinal!");let h=3,f=new oe(this._lodPlanes[s],l),c=l.uniforms,u=this._sizeLods[n]-1,m=isFinite(r)?Math.PI/(2*u):2*Math.PI/(2*si-1),x=r/m,d=isFinite(r)?1+Math.floor(h*x):si;d>si&&console.warn(`sigmaRadians, ${r}, is too large and will clip, as it requested ${d} samples when the maximum is set to ${si}`);let p=[],v=0;for(let M=0;M<si;++M){let E=M/x,P=Math.exp(-E*E/2);p.push(P),M===0?v+=P:M<d&&(v+=2*P)}for(let M=0;M<p.length;M++)p[M]=p[M]/v;c.envMap.value=t.texture,c.samples.value=d,c.weights.value=p,c.latitudinal.value=o==="latitudinal",a&&(c.poleAxis.value=a);let{_lodMax:g}=this;c.dTheta.value=m,c.mipInt.value=g-n;let _=this._sizeLods[s],w=3*_*(s>g-Ri?s-g+Ri:0),S=4*(this._cubeSize-_);Ws(e,w,S,3*_,2*_),j.setRenderTarget(e),j.render(f,uo)}};function od(i){let t=[],e=[],n=[],s=i,r=i-Ri+1+Jj.length;for(let o=0;o<r;o++){let a=Math.pow(2,s);e.push(a);let j=1/a;o>i-Ri?j=Jj[o-i+Ri-1]:o===0&&(j=0),n.push(j);let l=1/(a-2),h=-l,f=1+l,c=[h,h,f,h,f,f,h,h,f,f,h,f],u=6,m=6,x=3,d=2,p=1,v=new Float32Array(x*m*u),g=new Float32Array(d*m*u),_=new Float32Array(p*m*u);for(let S=0;S<u;S++){let M=S%3*2/3-1,E=S>2?0:-1,P=[M,E,0,M+2/3,E,0,M+2/3,E+1,0,M,E,0,M+2/3,E+1,0,M,E+1,0];v.set(P,x*m*S),g.set(c,d*m*S);let k=[S,S,S,S,S,S];_.set(k,p*m*S)}let w=new ae;w.setAttribute("position",new Ht(v,x)),w.setAttribute("uv",new Ht(g,d)),w.setAttribute("faceIndex",new Ht(_,p)),t.push(w),s>Ri&&s--}return{lodPlanes:t,sizeLods:e,sigmas:n}}function Zj(i,t,e){let n=new yn(i,t,e);return n.texture.mapping=Ar,n.texture.name="PMREM.cubeUv",n.scissorTest=!0,n}function Ws(i,t,e,n,s){i.viewport.set(t,e,n,s),i.scissor.set(t,e,n,s)}function ad(i,t,e){let n=new Float32Array(si),s=new C(0,1,0);return new We({name:"SphericalGaussianBlur",defines:{n:si,CUBEUV_TEXEL_WIDTH:1/t,CUBEUV_TEXEL_HEIGHT:1/e,CUBEUV_MAX_MIP:`${i}.0`},uniforms:{envMap:{value:null},samples:{value:1},weights:{value:n},latitudinal:{value:!1},dTheta:{value:0},mipInt:{value:0},poleAxis:{value:s}},vertexShader:rj(),fragmentShader:`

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
		`,blending:Ln,depthTest:!1,depthWrite:!1})}function tl(){return new We({name:"EquirectangularToCubeUV",uniforms:{envMap:{value:null}},vertexShader:rj(),fragmentShader:`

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
		`,blending:Ln,depthTest:!1,depthWrite:!1})}function el(){return new We({name:"CubemapToCubeUV",uniforms:{envMap:{value:null},flipEnvMap:{value:-1}},vertexShader:rj(),fragmentShader:`

			precision mediump float;
			precision mediump int;

			uniform float flipEnvMap;

			varying vec3 vOutputDirection;

			uniform samplerCube envMap;

			void main() {

				gl_FragColor = textureCube( envMap, vec3( flipEnvMap * vOutputDirection.x, vOutputDirection.yz ) );

			}
		`,blending:Ln,depthTest:!1,depthWrite:!1})}function rj(){return`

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
	`}function jd(i){let t=new WeakMap,e=null;function n(a){if(a&&a.isTexture){let j=a.mapping,l=j===Ro||j===Uo,h=j===Ni||j===Bi;if(l||h){let f=t.get(a),c=f!==void 0?f.texture.pmremVersion:0;if(a.isRenderTargetTexture&&a.pmremVersion!==c)return e===null&&(e=new Vi(i)),f=l?e.fromEquirectangular(a,f):e.fromCubemap(a,f),f.texture.pmremVersion=a.pmremVersion,t.set(a,f),f.texture;if(f!==void 0)return f.texture;{let u=a.image;return l&&u&&u.height>0||h&&u&&s(u)?(e===null&&(e=new Vi(i)),f=l?e.fromEquirectangular(a):e.fromCubemap(a),f.texture.pmremVersion=a.pmremVersion,t.set(a,f),a.addEventListener("dispose",r),f.texture):null}}}return a}function s(a){let j=0,l=6;for(let h=0;h<l;h++)a[h]!==void 0&&j++;return j===l}function r(a){let j=a.target;j.removeEventListener("dispose",r);let l=t.get(j);l!==void 0&&(t.delete(j),l.dispose())}function o(){t=new WeakMap,e!==null&&(e.dispose(),e=null)}return{get:n,dispose:o}}function ld(i){let t={};function e(n){if(t[n]!==void 0)return t[n];let s;switch(n){case"WEBGL_depth_texture":s=i.getExtension("WEBGL_depth_texture")||i.getExtension("MOZ_WEBGL_depth_texture")||i.getExtension("WEBKIT_WEBGL_depth_texture");break;case"EXT_texture_filter_anisotropic":s=i.getExtension("EXT_texture_filter_anisotropic")||i.getExtension("MOZ_EXT_texture_filter_anisotropic")||i.getExtension("WEBKIT_EXT_texture_filter_anisotropic");break;case"WEBGL_compressed_texture_s3tc":s=i.getExtension("WEBGL_compressed_texture_s3tc")||i.getExtension("MOZ_WEBGL_compressed_texture_s3tc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_s3tc");break;case"WEBGL_compressed_texture_pvrtc":s=i.getExtension("WEBGL_compressed_texture_pvrtc")||i.getExtension("WEBKIT_WEBGL_compressed_texture_pvrtc");break;default:s=i.getExtension(n)}return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let s=e(n);return s===null&&tr("THREE.WebGLRenderer: "+n+" extension not supported."),s}}}function cd(i,t,e,n){let s={},r=new WeakMap;function o(f){let c=f.target;c.index!==null&&t.remove(c.index);for(let m in c.attributes)t.remove(c.attributes[m]);for(let m in c.morphAttributes){let x=c.morphAttributes[m];for(let d=0,p=x.length;d<p;d++)t.remove(x[d])}c.removeEventListener("dispose",o),delete s[c.id];let u=r.get(c);u&&(t.remove(u),r.delete(c)),n.releaseStatesOfGeometry(c),c.isInstancedBufferGeometry===!0&&delete c._maxInstanceCount,e.memory.geometries--}function a(f,c){return s[c.id]===!0||(c.addEventListener("dispose",o),s[c.id]=!0,e.memory.geometries++),c}function j(f){let c=f.attributes;for(let m in c)t.update(c[m],i.ARRAY_BUFFER);let u=f.morphAttributes;for(let m in u){let x=u[m];for(let d=0,p=x.length;d<p;d++)t.update(x[d],i.ARRAY_BUFFER)}}function l(f){let c=[],u=f.index,m=f.attributes.position,x=0;if(u!==null){let v=u.array;x=u.version;for(let g=0,_=v.length;g<_;g+=3){let w=v[g+0],S=v[g+1],M=v[g+2];c.push(w,S,S,M,M,w)}}else if(m!==void 0){let v=m.array;x=m.version;for(let g=0,_=v.length/3-1;g<_;g+=3){let w=g+0,S=g+1,M=g+2;c.push(w,S,S,M,M,w)}}else return;let d=new(Ll(c)?hr:cr)(c,1);d.version=x;let p=r.get(f);p&&t.remove(p),r.set(f,d)}function h(f){let c=r.get(f);if(c){let u=f.index;u!==null&&c.version<u.version&&l(f)}else l(f);return r.get(f)}return{get:a,update:j,getWireframeAttribute:h}}function hd(i,t,e){let n;function s(c){n=c}let r,o;function a(c){r=c.type,o=c.bytesPerElement}function j(c,u){i.drawElements(n,u,r,c*o),e.update(u,n,1)}function l(c,u,m){m!==0&&(i.drawElementsInstanced(n,u,r,c*o,m),e.update(u,n,m))}function h(c,u,m){if(m===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,u,0,r,c,0,m);let d=0;for(let p=0;p<m;p++)d+=u[p];e.update(d,n,1)}function f(c,u,m,x){if(m===0)return;let d=t.get("WEBGL_multi_draw");if(d===null)for(let p=0;p<c.length;p++)l(c[p]/o,u[p],x[p]);else{d.multiDrawElementsInstancedWEBGL(n,u,0,r,c,0,x,0,m);let p=0;for(let v=0;v<m;v++)p+=u[v];for(let v=0;v<x.length;v++)e.update(p,n,x[v])}}this.setMode=s,this.setIndex=a,this.render=j,this.renderInstances=l,this.renderMultiDraw=h,this.renderMultiDrawInstances=f}function fd(i){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,o,a){switch(e.calls++,o){case i.TRIANGLES:e.triangles+=a*(r/3);break;case i.LINES:e.lines+=a*(r/2);break;case i.LINE_STRIP:e.lines+=a*(r-1);break;case i.LINE_LOOP:e.lines+=a*r;break;case i.POINTS:e.points+=a*r;break;default:console.error("THREE.WebGLInfo: Unknown draw mode:",o);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function ud(i,t,e){let n=new WeakMap,s=new ne;function r(o,a,j){let l=o.morphTargetInfluences,h=a.morphAttributes.position||a.morphAttributes.normal||a.morphAttributes.color,f=h!==void 0?h.length:0,c=n.get(a);if(c===void 0||c.count!==f){let P=function(){M.dispose(),n.delete(a),a.removeEventListener("dispose",P)};c!==void 0&&c.texture.dispose();let u=a.morphAttributes.position!==void 0,m=a.morphAttributes.normal!==void 0,x=a.morphAttributes.color!==void 0,d=a.morphAttributes.position||[],p=a.morphAttributes.normal||[],v=a.morphAttributes.color||[],g=0;u===!0&&(g=1),m===!0&&(g=2),x===!0&&(g=3);let _=a.attributes.position.count*g,w=1;_>t.maxTextureSize&&(w=Math.ceil(_/t.maxTextureSize),_=t.maxTextureSize);let S=new Float32Array(_*w*4*f),M=new jr(S,_,w,f);M.type=hn,M.needsUpdate=!0;let E=g*4;for(let k=0;k<f;k++){let y=d[k],D=p[k],L=v[k],z=_*w*4*k;for(let H=0;H<y.count;H++){let O=H*E;u===!0&&(s.fromBufferAttribute(y,H),S[z+O+0]=s.x,S[z+O+1]=s.y,S[z+O+2]=s.z,S[z+O+3]=0),m===!0&&(s.fromBufferAttribute(D,H),S[z+O+4]=s.x,S[z+O+5]=s.y,S[z+O+6]=s.z,S[z+O+7]=0),x===!0&&(s.fromBufferAttribute(L,H),S[z+O+8]=s.x,S[z+O+9]=s.y,S[z+O+10]=s.z,S[z+O+11]=L.itemSize===4?s.w:1)}}c={count:f,texture:M,size:new kt(_,w)},n.set(a,c),a.addEventListener("dispose",P)}if(o.isInstancedMesh===!0&&o.morphTexture!==null)j.getUniforms().setValue(i,"morphTexture",o.morphTexture,e);else{let u=0;for(let x=0;x<l.length;x++)u+=l[x];let m=a.morphTargetsRelative?1:1-u;j.getUniforms().setValue(i,"morphTargetBaseInfluence",m),j.getUniforms().setValue(i,"morphTargetInfluences",l)}j.getUniforms().setValue(i,"morphTargetsTexture",c.texture,e),j.getUniforms().setValue(i,"morphTargetsTextureSize",c.size)}return{update:r}}function dd(i,t,e,n){let s=new WeakMap;function r(j){let l=n.render.frame,h=j.geometry,f=t.get(j,h);if(s.get(f)!==l&&(t.update(f),s.set(f,l)),j.isInstancedMesh&&(j.hasEventListener("dispose",a)===!1&&j.addEventListener("dispose",a),s.get(j)!==l&&(e.update(j.instanceMatrix,i.ARRAY_BUFFER),j.instanceColor!==null&&e.update(j.instanceColor,i.ARRAY_BUFFER),s.set(j,l))),j.isSkinnedMesh){let c=j.skeleton;s.get(c)!==l&&(c.update(),s.set(c,l))}return f}function o(){s=new WeakMap}function a(j){let l=j.target;l.removeEventListener("dispose",a),e.remove(l.instanceMatrix),l.instanceColor!==null&&e.remove(l.instanceColor)}return{update:r,dispose:o}}var pr=class extends Re{constructor(t,e,n,s,r,o,a,j,l,h=Di){if(h!==Di&&h!==Gi)throw new Error("DepthTexture format must be either THREE.DepthFormat or THREE.DepthStencilFormat");n===void 0&&h===Di&&(n=ai),n===void 0&&h===Gi&&(n=zi),super(null,s,r,o,a,j,h,n,l),this.isDepthTexture=!0,this.image={width:t,height:e},this.magFilter=a!==void 0?a:Ie,this.minFilter=j!==void 0?j:Ie,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return this.compareFunction!==null&&(e.compareFunction=this.compareFunction),e}},zl=new Re,nl=new pr(1,1),Gl=new jr,Wl=new ua,Hl=new ur,il=[],sl=[],rl=new Float32Array(16),ol=new Float32Array(9),al=new Float32Array(4);function Ji(i,t,e){let n=i[0];if(n<=0||n>0)return i;let s=t*e,r=il[s];if(r===void 0&&(r=new Float32Array(s),il[s]=r),t!==0){n.toArray(r,0);for(let o=1,a=0;o!==t;++o)a+=e,i[o].toArray(r,a)}return r}function fe(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function ue(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function wr(i,t){let e=sl[t];e===void 0&&(e=new Int32Array(t),sl[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function pd(i,t){let e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function md(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(fe(e,t))return;i.uniform2fv(this.addr,t),ue(e,t)}}function kd(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(fe(e,t))return;i.uniform3fv(this.addr,t),ue(e,t)}}function gd(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(fe(e,t))return;i.uniform4fv(this.addr,t),ue(e,t)}}function xd(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(fe(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),ue(e,t)}else{if(fe(e,n))return;al.set(n),i.uniformMatrix2fv(this.addr,!1,al),ue(e,n)}}function _d(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(fe(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),ue(e,t)}else{if(fe(e,n))return;ol.set(n),i.uniformMatrix3fv(this.addr,!1,ol),ue(e,n)}}function vd(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(fe(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),ue(e,t)}else{if(fe(e,n))return;rl.set(n),i.uniformMatrix4fv(this.addr,!1,rl),ue(e,n)}}function $d(i,t){let e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function Md(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(fe(e,t))return;i.uniform2iv(this.addr,t),ue(e,t)}}function Sd(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(fe(e,t))return;i.uniform3iv(this.addr,t),ue(e,t)}}function yd(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(fe(e,t))return;i.uniform4iv(this.addr,t),ue(e,t)}}function bd(i,t){let e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function Ad(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(fe(e,t))return;i.uniform2uiv(this.addr,t),ue(e,t)}}function Ed(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(fe(e,t))return;i.uniform3uiv(this.addr,t),ue(e,t)}}function wd(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(fe(e,t))return;i.uniform4uiv(this.addr,t),ue(e,t)}}function Td(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?(nl.compareFunction=Ol,r=nl):r=zl,e.setTexture2D(t||r,s)}function Cd(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||Wl,s)}function Id(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTextureCube(t||Hl,s)}function Rd(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||Gl,s)}function Ud(i){switch(i){case 5126:return pd;case 35664:return md;case 35665:return kd;case 35666:return gd;case 35674:return xd;case 35675:return _d;case 35676:return vd;case 5124:case 35670:return $d;case 35667:case 35671:return Md;case 35668:case 35672:return Sd;case 35669:case 35673:return yd;case 5125:return bd;case 36294:return Ad;case 36295:return Ed;case 36296:return wd;case 35678:case 36198:case 36298:case 36306:case 35682:return Td;case 35679:case 36299:case 36307:return Cd;case 35680:case 36300:case 36308:case 36293:return Id;case 36289:case 36303:case 36311:case 36292:return Rd}}function Pd(i,t){i.uniform1fv(this.addr,t)}function Dd(i,t){let e=Ji(t,this.size,2);i.uniform2fv(this.addr,e)}function Od(i,t){let e=Ji(t,this.size,3);i.uniform3fv(this.addr,e)}function Ld(i,t){let e=Ji(t,this.size,4);i.uniform4fv(this.addr,e)}function Fd(i,t){let e=Ji(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function Nd(i,t){let e=Ji(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function Bd(i,t){let e=Ji(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function zd(i,t){i.uniform1iv(this.addr,t)}function Gd(i,t){i.uniform2iv(this.addr,t)}function Wd(i,t){i.uniform3iv(this.addr,t)}function Hd(i,t){i.uniform4iv(this.addr,t)}function Vd(i,t){i.uniform1uiv(this.addr,t)}function Yd(i,t){i.uniform2uiv(this.addr,t)}function Qd(i,t){i.uniform3uiv(this.addr,t)}function Kd(i,t){i.uniform4uiv(this.addr,t)}function Jd(i,t,e){let n=this.cache,s=t.length,r=wr(e,s);fe(n,r)||(i.uniform1iv(this.addr,r),ue(n,r));for(let o=0;o!==s;++o)e.setTexture2D(t[o]||zl,r[o])}function Xd(i,t,e){let n=this.cache,s=t.length,r=wr(e,s);fe(n,r)||(i.uniform1iv(this.addr,r),ue(n,r));for(let o=0;o!==s;++o)e.setTexture3D(t[o]||Wl,r[o])}function qd(i,t,e){let n=this.cache,s=t.length,r=wr(e,s);fe(n,r)||(i.uniform1iv(this.addr,r),ue(n,r));for(let o=0;o!==s;++o)e.setTextureCube(t[o]||Hl,r[o])}function Zd(i,t,e){let n=this.cache,s=t.length,r=wr(e,s);fe(n,r)||(i.uniform1iv(this.addr,r),ue(n,r));for(let o=0;o!==s;++o)e.setTexture2DArray(t[o]||Gl,r[o])}function tp(i){switch(i){case 5126:return Pd;case 35664:return Dd;case 35665:return Od;case 35666:return Ld;case 35674:return Fd;case 35675:return Nd;case 35676:return Bd;case 5124:case 35670:return zd;case 35667:case 35671:return Gd;case 35668:case 35672:return Wd;case 35669:case 35673:return Hd;case 5125:return Vd;case 36294:return Yd;case 36295:return Qd;case 36296:return Kd;case 35678:case 36198:case 36298:case 36306:case 35682:return Jd;case 35679:case 36299:case 36307:return Xd;case 35680:case 36300:case 36308:case 36293:return qd;case 36289:case 36303:case 36311:case 36292:return Zd}}var ka=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=Ud(e.type)}},ga=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=tp(e.type)}},xa=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let s=this.seq;for(let r=0,o=s.length;r!==o;++r){let a=s[r];a.setValue(t,e[a.id],n)}}},xo=/(\w+)(\])?(\[|\.)?/g;function jl(i,t){i.seq.push(t),i.map[t.id]=t}function ep(i,t,e){let n=i.name,s=n.length;for(xo.lastIndex=0;;){let r=xo.exec(n),o=xo.lastIndex,a=r[1],j=r[2]==="]",l=r[3];if(j&&(a=a|0),l===void 0||l==="["&&o+2===s){jl(e,l===void 0?new ka(a,i,t):new ga(a,i,t));break}else{let f=e.map[a];f===void 0&&(f=new xa(a),jl(e,f)),e=f}}}var Li=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let s=0;s<n;++s){let r=t.getActiveUniform(e,s),o=t.getUniformLocation(e,r.name);ep(r,o,this)}}setValue(t,e,n,s){let r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){let s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,o=e.length;r!==o;++r){let a=e[r],j=n[a.id];j.needsUpdate!==!1&&a.setValue(t,j.value,s)}}static seqWithValue(t,e){let n=[];for(let s=0,r=t.length;s!==r;++s){let o=t[s];o.id in e&&n.push(o)}return n}};function ll(i,t,e){let n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}var np=37297,ip=0;function sp(i,t){let e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let o=s;o<r;o++){let a=o+1;n.push(`${a===t?">":" "} ${a}: ${e[o]}`)}return n.join(`
`)}function rp(i){let t=Qt.getPrimaries(Qt.workingColorSpace),e=Qt.getPrimaries(i),n;switch(t===e?n="":t===sr&&e===ir?n="LinearDisplayP3ToLinearSRGB":t===ir&&e===sr&&(n="LinearSRGBToLinearDisplayP3"),i){case zn:case Er:return[n,"LinearTransferOETF"];case Ge:case sj:return[n,"sRGBTransferOETF"];default:return console.warn("THREE.WebGLProgram: Unsupported color space:",i),[n,"LinearTransferOETF"]}}function cl(i,t,e){let n=i.getShaderParameter(t,i.COMPILE_STATUS),s=i.getShaderInfoLog(t).trim();if(n&&s==="")return"";let r=/ERROR: 0:(\d+)/.exec(s);if(r){let o=parseInt(r[1]);return e.toUpperCase()+`

`+s+`

`+sp(i.getShaderSource(t),o)}else return s}function op(i,t){let e=rp(t);return`vec4 ${i}( vec4 value ) { return ${e[0]}( ${e[1]}( value ) ); }`}function ap(i,t){let e;switch(t){case Cc:e="Linear";break;case Ic:e="Reinhard";break;case Rc:e="Cineon";break;case Uc:e="ACESFilmic";break;case Dc:e="AgX";break;case Ja:e="Neutral";break;case Pc:e="Custom";break;default:console.warn("THREE.WebGLProgram: Unsupported toneMapping:",t),e="Linear"}return"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var Hs=new C;function jp(){Qt.getLuminanceCoefficients(Hs);let i=Hs.x.toFixed(4),t=Hs.y.toFixed(4),e=Hs.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function lp(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(hs).join(`
`)}function cp(i){let t=[];for(let e in i){let n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function hp(i,t){let e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(t,s),o=r.name,a=1;r.type===i.FLOAT_MAT2&&(a=2),r.type===i.FLOAT_MAT3&&(a=3),r.type===i.FLOAT_MAT4&&(a=4),e[o]={type:r.type,location:i.getAttribLocation(t,o),locationSize:a}}return e}function hs(i){return i!==""}function hl(i,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows)}function fl(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var fp=/^[ \t]*#include +<([\w\d./]+)>/gm;function _a(i){return i.replace(fp,dp)}var up=new Map;function dp(i,t){let e=It[t];if(e===void 0){let n=up.get(t);if(n!==void 0)e=It[n],console.warn('THREE.WebGLRenderer: Shader chunk "%s" has been deprecated. Use "%s" instead.',t,n);else throw new Error("Can not resolve #include <"+t+">")}return _a(e)}var pp=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function ul(i){return i.replace(pp,mp)}function mp(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function dl(i){let t=`precision ${i.precision} float;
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
#define LOW_PRECISION`),t}function kp(i){let t="SHADOWMAP_TYPE_BASIC";return i.shadowMapType===Sl?t="SHADOWMAP_TYPE_PCF":i.shadowMapType===Ka?t="SHADOWMAP_TYPE_PCF_SOFT":i.shadowMapType===_n&&(t="SHADOWMAP_TYPE_VSM"),t}function gp(i){let t="ENVMAP_TYPE_CUBE";if(i.envMap)switch(i.envMapMode){case Ni:case Bi:t="ENVMAP_TYPE_CUBE";break;case Ar:t="ENVMAP_TYPE_CUBE_UV";break}return t}function xp(i){let t="ENVMAP_MODE_REFLECTION";return i.envMap&&i.envMapMode===Bi&&(t="ENVMAP_MODE_REFRACTION"),t}function _p(i){let t="ENVMAP_BLENDING_NONE";if(i.envMap)switch(i.combine){case yl:t="ENVMAP_BLENDING_MULTIPLY";break;case wc:t="ENVMAP_BLENDING_MIX";break;case Tc:t="ENVMAP_BLENDING_ADD";break}return t}function vp(i){let t=i.envMapCubeUVHeight;if(t===null)return null;let e=Math.log2(t)-2,n=1/t;return{texelWidth:1/(3*Math.max(Math.pow(2,e),112)),texelHeight:n,maxMip:e}}function $p(i,t,e,n){let s=i.getContext(),r=e.defines,o=e.vertexShader,a=e.fragmentShader,j=kp(e),l=gp(e),h=xp(e),f=_p(e),c=vp(e),u=lp(e),m=cp(r),x=s.createProgram(),d,p,v=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(d=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m].filter(hs).join(`
`),d.length>0&&(d+=`
`),p=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m].filter(hs).join(`
`),p.length>0&&(p+=`
`)):(d=[dl(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+j:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(hs).join(`
`),p=[dl(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,m,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+l:"",e.envMap?"#define "+h:"",e.envMap?"#define "+f:"",c?"#define CUBEUV_TEXEL_WIDTH "+c.texelWidth:"",c?"#define CUBEUV_TEXEL_HEIGHT "+c.texelHeight:"",c?"#define CUBEUV_MAX_MIP "+c.maxMip+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor||e.batchingColor?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+j:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.logarithmicDepthBuffer?"#define USE_LOGDEPTHBUF":"",e.reverseDepthBuffer?"#define USE_REVERSEDEPTHBUF":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==Fn?"#define TONE_MAPPING":"",e.toneMapping!==Fn?It.tonemapping_pars_fragment:"",e.toneMapping!==Fn?ap("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",It.colorspace_pars_fragment,op("linearToOutputTexel",e.outputColorSpace),jp(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(hs).join(`
`)),o=_a(o),o=hl(o,e),o=fl(o,e),a=_a(a),a=hl(a,e),a=fl(a,e),o=ul(o),a=ul(a),e.isRawShaderMaterial!==!0&&(v=`#version 300 es
`,d=[u,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+d,p=["#define varying in",e.glslVersion===Ij?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Ij?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+p);let g=v+d+o,_=v+p+a,w=ll(s,s.VERTEX_SHADER,g),S=ll(s,s.FRAGMENT_SHADER,_);s.attachShader(x,w),s.attachShader(x,S),e.index0AttributeName!==void 0?s.bindAttribLocation(x,0,e.index0AttributeName):e.morphTargets===!0&&s.bindAttribLocation(x,0,"position"),s.linkProgram(x);function M(y){if(i.debug.checkShaderErrors){let D=s.getProgramInfoLog(x).trim(),L=s.getShaderInfoLog(w).trim(),z=s.getShaderInfoLog(S).trim(),H=!0,O=!0;if(s.getProgramParameter(x,s.LINK_STATUS)===!1)if(H=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,x,w,S);else{let J=cl(s,w,"vertex"),G=cl(s,S,"fragment");console.error("THREE.WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(x,s.VALIDATE_STATUS)+`

Material Name: `+y.name+`
Material Type: `+y.type+`

Program Info Log: `+D+`
`+J+`
`+G)}else D!==""?console.warn("THREE.WebGLProgram: Program Info Log:",D):(L===""||z==="")&&(O=!1);O&&(y.diagnostics={runnable:H,programLog:D,vertexShader:{log:L,prefix:d},fragmentShader:{log:z,prefix:p}})}s.deleteShader(w),s.deleteShader(S),E=new Li(s,x),P=hp(s,x)}let E;this.getUniforms=function(){return E===void 0&&M(this),E};let P;this.getAttributes=function(){return P===void 0&&M(this),P};let k=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return k===!1&&(k=s.getProgramParameter(x,np)),k},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(x),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=ip++,this.cacheKey=t,this.usedTimes=1,this.program=x,this.vertexShader=w,this.fragmentShader=S,this}var Mp=0,va=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t){let e=t.vertexShader,n=t.fragmentShader,s=this._getShaderStage(e),r=this._getShaderStage(n),o=this._getShaderCacheForMaterial(t);return o.has(s)===!1&&(o.add(s),s.usedTimes++),o.has(r)===!1&&(o.add(r),r.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderID(t){return this._getShaderStage(t.vertexShader).id}getFragmentShaderID(t){return this._getShaderStage(t.fragmentShader).id}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new $a(t),e.set(t,n)),n}},$a=class{constructor(t){this.id=Mp++,this.code=t,this.usedTimes=0}};function Sp(i,t,e,n,s,r,o){let a=new lr,j=new va,l=new Set,h=[],f=s.logarithmicDepthBuffer,c=s.reverseDepthBuffer,u=s.vertexTextures,m=s.precision,x={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distanceRGBA",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function d(k){return l.add(k),k===0?"uv":`uv${k}`}function p(k,y,D,L,z){let H=L.fog,O=z.geometry,J=k.isMeshStandardMaterial?L.environment:null,G=(k.isMeshStandardMaterial?e:t).get(k.envMap||J),rt=G&&G.mapping===Ar?G.image.height:null,jt=x[k.type];k.precision!==null&&(m=s.getMaxPrecision(k.precision),m!==k.precision&&console.warn("THREE.WebGLProgram.getParameters:",k.precision,"not supported, using",m,"instead."));let ut=O.morphAttributes.position||O.morphAttributes.normal||O.morphAttributes.color,Dt=ut!==void 0?ut.length:0,Gt=0;O.morphAttributes.position!==void 0&&(Gt=1),O.morphAttributes.normal!==void 0&&(Gt=2),O.morphAttributes.color!==void 0&&(Gt=3);let V,q,pt,lt;if(jt){let Te=cn[jt];V=Te.vertexShader,q=Te.fragmentShader}else V=k.vertexShader,q=k.fragmentShader,j.update(k),pt=j.getVertexShaderID(k),lt=j.getFragmentShaderID(k);let Tt=i.getRenderTarget(),Mt=z.isInstancedMesh===!0,Ot=z.isBatchedMesh===!0,Jt=!!k.map,Lt=!!k.matcap,T=!!G,Le=!!k.aoMap,Ut=!!k.lightMap,Nt=!!k.bumpMap,bt=!!k.normalMap,Zt=!!k.displacementMap,wt=!!k.emissiveMap,A=!!k.metalnessMap,$=!!k.roughnessMap,F=k.anisotropy>0,Q=k.clearcoat>0,X=k.dispersion>0,Y=k.iridescence>0,xt=k.sheen>0,nt=k.transmission>0,ct=F&&!!k.anisotropyMap,Bt=Q&&!!k.clearcoatMap,Z=Q&&!!k.clearcoatNormalMap,ht=Q&&!!k.clearcoatRoughnessMap,At=Y&&!!k.iridescenceMap,Et=Y&&!!k.iridescenceThicknessMap,ft=xt&&!!k.sheenColorMap,Pt=xt&&!!k.sheenRoughnessMap,Ct=!!k.specularMap,qt=!!k.specularColorMap,I=!!k.specularIntensityMap,ot=nt&&!!k.transmissionMap,W=nt&&!!k.thicknessMap,K=!!k.gradientMap,it=!!k.alphaMap,at=k.alphaTest>0,Ft=!!k.alphaHash,je=!!k.extensions,we=Fn;k.toneMapped&&(Tt===null||Tt.isXRRenderTarget===!0)&&(we=i.toneMapping);let Wt={shaderID:jt,shaderType:k.type,shaderName:k.name,vertexShader:V,fragmentShader:q,defines:k.defines,customVertexShaderID:pt,customFragmentShaderID:lt,isRawShaderMaterial:k.isRawShaderMaterial===!0,glslVersion:k.glslVersion,precision:m,batching:Ot,batchingColor:Ot&&z._colorsTexture!==null,instancing:Mt,instancingColor:Mt&&z.instanceColor!==null,instancingMorph:Mt&&z.morphTexture!==null,supportsVertexTextures:u,outputColorSpace:Tt===null?i.outputColorSpace:Tt.isXRRenderTarget===!0?Tt.texture.colorSpace:zn,alphaToCoverage:!!k.alphaToCoverage,map:Jt,matcap:Lt,envMap:T,envMapMode:T&&G.mapping,envMapCubeUVHeight:rt,aoMap:Le,lightMap:Ut,bumpMap:Nt,normalMap:bt,displacementMap:u&&Zt,emissiveMap:wt,normalMapObjectSpace:bt&&k.normalMapType===Nc,normalMapTangentSpace:bt&&k.normalMapType===Dl,metalnessMap:A,roughnessMap:$,anisotropy:F,anisotropyMap:ct,clearcoat:Q,clearcoatMap:Bt,clearcoatNormalMap:Z,clearcoatRoughnessMap:ht,dispersion:X,iridescence:Y,iridescenceMap:At,iridescenceThicknessMap:Et,sheen:xt,sheenColorMap:ft,sheenRoughnessMap:Pt,specularMap:Ct,specularColorMap:qt,specularIntensityMap:I,transmission:nt,transmissionMap:ot,thicknessMap:W,gradientMap:K,opaque:k.transparent===!1&&k.blending===Pi&&k.alphaToCoverage===!1,alphaMap:it,alphaTest:at,alphaHash:Ft,combine:k.combine,mapUv:Jt&&d(k.map.channel),aoMapUv:Le&&d(k.aoMap.channel),lightMapUv:Ut&&d(k.lightMap.channel),bumpMapUv:Nt&&d(k.bumpMap.channel),normalMapUv:bt&&d(k.normalMap.channel),displacementMapUv:Zt&&d(k.displacementMap.channel),emissiveMapUv:wt&&d(k.emissiveMap.channel),metalnessMapUv:A&&d(k.metalnessMap.channel),roughnessMapUv:$&&d(k.roughnessMap.channel),anisotropyMapUv:ct&&d(k.anisotropyMap.channel),clearcoatMapUv:Bt&&d(k.clearcoatMap.channel),clearcoatNormalMapUv:Z&&d(k.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:ht&&d(k.clearcoatRoughnessMap.channel),iridescenceMapUv:At&&d(k.iridescenceMap.channel),iridescenceThicknessMapUv:Et&&d(k.iridescenceThicknessMap.channel),sheenColorMapUv:ft&&d(k.sheenColorMap.channel),sheenRoughnessMapUv:Pt&&d(k.sheenRoughnessMap.channel),specularMapUv:Ct&&d(k.specularMap.channel),specularColorMapUv:qt&&d(k.specularColorMap.channel),specularIntensityMapUv:I&&d(k.specularIntensityMap.channel),transmissionMapUv:ot&&d(k.transmissionMap.channel),thicknessMapUv:W&&d(k.thicknessMap.channel),alphaMapUv:it&&d(k.alphaMap.channel),vertexTangents:!!O.attributes.tangent&&(bt||F),vertexColors:k.vertexColors,vertexAlphas:k.vertexColors===!0&&!!O.attributes.color&&O.attributes.color.itemSize===4,pointsUvs:z.isPoints===!0&&!!O.attributes.uv&&(Jt||it),fog:!!H,useFog:k.fog===!0,fogExp2:!!H&&H.isFogExp2,flatShading:k.flatShading===!0,sizeAttenuation:k.sizeAttenuation===!0,logarithmicDepthBuffer:f,reverseDepthBuffer:c,skinning:z.isSkinnedMesh===!0,morphTargets:O.morphAttributes.position!==void 0,morphNormals:O.morphAttributes.normal!==void 0,morphColors:O.morphAttributes.color!==void 0,morphTargetsCount:Dt,morphTextureStride:Gt,numDirLights:y.directional.length,numPointLights:y.point.length,numSpotLights:y.spot.length,numSpotLightMaps:y.spotLightMap.length,numRectAreaLights:y.rectArea.length,numHemiLights:y.hemi.length,numDirLightShadows:y.directionalShadowMap.length,numPointLightShadows:y.pointShadowMap.length,numSpotLightShadows:y.spotShadowMap.length,numSpotLightShadowsWithMaps:y.numSpotLightShadowsWithMaps,numLightProbes:y.numLightProbes,numClippingPlanes:o.numPlanes,numClipIntersection:o.numIntersection,dithering:k.dithering,shadowMapEnabled:i.shadowMap.enabled&&D.length>0,shadowMapType:i.shadowMap.type,toneMapping:we,decodeVideoTexture:Jt&&k.map.isVideoTexture===!0&&Qt.getTransfer(k.map.colorSpace)===ee,premultipliedAlpha:k.premultipliedAlpha,doubleSided:k.side===$e,flipSided:k.side===xe,useDepthPacking:k.depthPacking>=0,depthPacking:k.depthPacking||0,index0AttributeName:k.index0AttributeName,extensionClipCullDistance:je&&k.extensions.clipCullDistance===!0&&n.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(je&&k.extensions.multiDraw===!0||Ot)&&n.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:n.has("KHR_parallel_shader_compile"),customProgramCacheKey:k.customProgramCacheKey()};return Wt.vertexUv1s=l.has(1),Wt.vertexUv2s=l.has(2),Wt.vertexUv3s=l.has(3),l.clear(),Wt}function v(k){let y=[];if(k.shaderID?y.push(k.shaderID):(y.push(k.customVertexShaderID),y.push(k.customFragmentShaderID)),k.defines!==void 0)for(let D in k.defines)y.push(D),y.push(k.defines[D]);return k.isRawShaderMaterial===!1&&(g(y,k),_(y,k),y.push(i.outputColorSpace)),y.push(k.customProgramCacheKey),y.join()}function g(k,y){k.push(y.precision),k.push(y.outputColorSpace),k.push(y.envMapMode),k.push(y.envMapCubeUVHeight),k.push(y.mapUv),k.push(y.alphaMapUv),k.push(y.lightMapUv),k.push(y.aoMapUv),k.push(y.bumpMapUv),k.push(y.normalMapUv),k.push(y.displacementMapUv),k.push(y.emissiveMapUv),k.push(y.metalnessMapUv),k.push(y.roughnessMapUv),k.push(y.anisotropyMapUv),k.push(y.clearcoatMapUv),k.push(y.clearcoatNormalMapUv),k.push(y.clearcoatRoughnessMapUv),k.push(y.iridescenceMapUv),k.push(y.iridescenceThicknessMapUv),k.push(y.sheenColorMapUv),k.push(y.sheenRoughnessMapUv),k.push(y.specularMapUv),k.push(y.specularColorMapUv),k.push(y.specularIntensityMapUv),k.push(y.transmissionMapUv),k.push(y.thicknessMapUv),k.push(y.combine),k.push(y.fogExp2),k.push(y.sizeAttenuation),k.push(y.morphTargetsCount),k.push(y.morphAttributeCount),k.push(y.numDirLights),k.push(y.numPointLights),k.push(y.numSpotLights),k.push(y.numSpotLightMaps),k.push(y.numHemiLights),k.push(y.numRectAreaLights),k.push(y.numDirLightShadows),k.push(y.numPointLightShadows),k.push(y.numSpotLightShadows),k.push(y.numSpotLightShadowsWithMaps),k.push(y.numLightProbes),k.push(y.shadowMapType),k.push(y.toneMapping),k.push(y.numClippingPlanes),k.push(y.numClipIntersection),k.push(y.depthPacking)}function _(k,y){a.disableAll(),y.supportsVertexTextures&&a.enable(0),y.instancing&&a.enable(1),y.instancingColor&&a.enable(2),y.instancingMorph&&a.enable(3),y.matcap&&a.enable(4),y.envMap&&a.enable(5),y.normalMapObjectSpace&&a.enable(6),y.normalMapTangentSpace&&a.enable(7),y.clearcoat&&a.enable(8),y.iridescence&&a.enable(9),y.alphaTest&&a.enable(10),y.vertexColors&&a.enable(11),y.vertexAlphas&&a.enable(12),y.vertexUv1s&&a.enable(13),y.vertexUv2s&&a.enable(14),y.vertexUv3s&&a.enable(15),y.vertexTangents&&a.enable(16),y.anisotropy&&a.enable(17),y.alphaHash&&a.enable(18),y.batching&&a.enable(19),y.dispersion&&a.enable(20),y.batchingColor&&a.enable(21),k.push(a.mask),a.disableAll(),y.fog&&a.enable(0),y.useFog&&a.enable(1),y.flatShading&&a.enable(2),y.logarithmicDepthBuffer&&a.enable(3),y.reverseDepthBuffer&&a.enable(4),y.skinning&&a.enable(5),y.morphTargets&&a.enable(6),y.morphNormals&&a.enable(7),y.morphColors&&a.enable(8),y.premultipliedAlpha&&a.enable(9),y.shadowMapEnabled&&a.enable(10),y.doubleSided&&a.enable(11),y.flipSided&&a.enable(12),y.useDepthPacking&&a.enable(13),y.dithering&&a.enable(14),y.transmission&&a.enable(15),y.sheen&&a.enable(16),y.opaque&&a.enable(17),y.pointsUvs&&a.enable(18),y.decodeVideoTexture&&a.enable(19),y.alphaToCoverage&&a.enable(20),k.push(a.mask)}function w(k){let y=x[k.type],D;if(y){let L=cn[y];D=uh.clone(L.uniforms)}else D=k.uniforms;return D}function S(k,y){let D;for(let L=0,z=h.length;L<z;L++){let H=h[L];if(H.cacheKey===y){D=H,++D.usedTimes;break}}return D===void 0&&(D=new $p(i,y,k,r),h.push(D)),D}function M(k){if(--k.usedTimes===0){let y=h.indexOf(k);h[y]=h[h.length-1],h.pop(),k.destroy()}}function E(k){j.remove(k)}function P(){j.dispose()}return{getParameters:p,getProgramCacheKey:v,getUniforms:w,acquireProgram:S,releaseProgram:M,releaseShaderCache:E,programs:h,dispose:P}}function yp(){let i=new WeakMap;function t(o){return i.has(o)}function e(o){let a=i.get(o);return a===void 0&&(a={},i.set(o,a)),a}function n(o){i.delete(o)}function s(o,a,j){i.get(o)[a]=j}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function bp(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.z!==t.z?i.z-t.z:i.id-t.id}function pl(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function ml(){let i=[],t=0,e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function o(f,c,u,m,x,d){let p=i[t];return p===void 0?(p={id:f.id,object:f,geometry:c,material:u,groupOrder:m,renderOrder:f.renderOrder,z:x,group:d},i[t]=p):(p.id=f.id,p.object=f,p.geometry=c,p.material=u,p.groupOrder=m,p.renderOrder=f.renderOrder,p.z=x,p.group=d),t++,p}function a(f,c,u,m,x,d){let p=o(f,c,u,m,x,d);u.transmission>0?n.push(p):u.transparent===!0?s.push(p):e.push(p)}function j(f,c,u,m,x,d){let p=o(f,c,u,m,x,d);u.transmission>0?n.unshift(p):u.transparent===!0?s.unshift(p):e.unshift(p)}function l(f,c){e.length>1&&e.sort(f||bp),n.length>1&&n.sort(c||pl),s.length>1&&s.sort(c||pl)}function h(){for(let f=t,c=i.length;f<c;f++){let u=i[f];if(u.id===null)break;u.id=null,u.object=null,u.geometry=null,u.material=null,u.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:a,unshift:j,finish:h,sort:l}}function Ap(){let i=new WeakMap;function t(n,s){let r=i.get(n),o;return r===void 0?(o=new ml,i.set(n,[o])):s>=r.length?(o=new ml,r.push(o)):o=r[s],o}function e(){i=new WeakMap}return{get:t,dispose:e}}function Ep(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={direction:new C,color:new yt};break;case"SpotLight":e={position:new C,direction:new C,color:new yt,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new C,color:new yt,distance:0,decay:0};break;case"HemisphereLight":e={direction:new C,skyColor:new yt,groundColor:new yt};break;case"RectAreaLight":e={color:new yt,position:new C,halfWidth:new C,halfHeight:new C};break}return i[t.id]=e,e}}}function wp(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new kt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new kt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new kt,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}var Tp=0;function Cp(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function Ip(i){let t=new Ep,e=wp(),n={version:0,hash:{directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)n.probe.push(new C);let s=new C,r=new zt,o=new zt;function a(l){let h=0,f=0,c=0;for(let P=0;P<9;P++)n.probe[P].set(0,0,0);let u=0,m=0,x=0,d=0,p=0,v=0,g=0,_=0,w=0,S=0,M=0;l.sort(Cp);for(let P=0,k=l.length;P<k;P++){let y=l[P],D=y.color,L=y.intensity,z=y.distance,H=y.shadow&&y.shadow.map?y.shadow.map.texture:null;if(y.isAmbientLight)h+=D.r*L,f+=D.g*L,c+=D.b*L;else if(y.isLightProbe){for(let O=0;O<9;O++)n.probe[O].addScaledVector(y.sh.coefficients[O],L);M++}else if(y.isDirectionalLight){let O=t.get(y);if(O.color.copy(y.color).multiplyScalar(y.intensity),y.castShadow){let J=y.shadow,G=e.get(y);G.shadowIntensity=J.intensity,G.shadowBias=J.bias,G.shadowNormalBias=J.normalBias,G.shadowRadius=J.radius,G.shadowMapSize=J.mapSize,n.directionalShadow[u]=G,n.directionalShadowMap[u]=H,n.directionalShadowMatrix[u]=y.shadow.matrix,v++}n.directional[u]=O,u++}else if(y.isSpotLight){let O=t.get(y);O.position.setFromMatrixPosition(y.matrixWorld),O.color.copy(D).multiplyScalar(L),O.distance=z,O.coneCos=Math.cos(y.angle),O.penumbraCos=Math.cos(y.angle*(1-y.penumbra)),O.decay=y.decay,n.spot[x]=O;let J=y.shadow;if(y.map&&(n.spotLightMap[w]=y.map,w++,J.updateMatrices(y),y.castShadow&&S++),n.spotLightMatrix[x]=J.matrix,y.castShadow){let G=e.get(y);G.shadowIntensity=J.intensity,G.shadowBias=J.bias,G.shadowNormalBias=J.normalBias,G.shadowRadius=J.radius,G.shadowMapSize=J.mapSize,n.spotShadow[x]=G,n.spotShadowMap[x]=H,_++}x++}else if(y.isRectAreaLight){let O=t.get(y);O.color.copy(D).multiplyScalar(L),O.halfWidth.set(y.width*.5,0,0),O.halfHeight.set(0,y.height*.5,0),n.rectArea[d]=O,d++}else if(y.isPointLight){let O=t.get(y);if(O.color.copy(y.color).multiplyScalar(y.intensity),O.distance=y.distance,O.decay=y.decay,y.castShadow){let J=y.shadow,G=e.get(y);G.shadowIntensity=J.intensity,G.shadowBias=J.bias,G.shadowNormalBias=J.normalBias,G.shadowRadius=J.radius,G.shadowMapSize=J.mapSize,G.shadowCameraNear=J.camera.near,G.shadowCameraFar=J.camera.far,n.pointShadow[m]=G,n.pointShadowMap[m]=H,n.pointShadowMatrix[m]=y.shadow.matrix,g++}n.point[m]=O,m++}else if(y.isHemisphereLight){let O=t.get(y);O.skyColor.copy(y.color).multiplyScalar(L),O.groundColor.copy(y.groundColor).multiplyScalar(L),n.hemi[p]=O,p++}}d>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=et.LTC_FLOAT_1,n.rectAreaLTC2=et.LTC_FLOAT_2):(n.rectAreaLTC1=et.LTC_HALF_1,n.rectAreaLTC2=et.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=f,n.ambient[2]=c;let E=n.hash;(E.directionalLength!==u||E.pointLength!==m||E.spotLength!==x||E.rectAreaLength!==d||E.hemiLength!==p||E.numDirectionalShadows!==v||E.numPointShadows!==g||E.numSpotShadows!==_||E.numSpotMaps!==w||E.numLightProbes!==M)&&(n.directional.length=u,n.spot.length=x,n.rectArea.length=d,n.point.length=m,n.hemi.length=p,n.directionalShadow.length=v,n.directionalShadowMap.length=v,n.pointShadow.length=g,n.pointShadowMap.length=g,n.spotShadow.length=_,n.spotShadowMap.length=_,n.directionalShadowMatrix.length=v,n.pointShadowMatrix.length=g,n.spotLightMatrix.length=_+w-S,n.spotLightMap.length=w,n.numSpotLightShadowsWithMaps=S,n.numLightProbes=M,E.directionalLength=u,E.pointLength=m,E.spotLength=x,E.rectAreaLength=d,E.hemiLength=p,E.numDirectionalShadows=v,E.numPointShadows=g,E.numSpotShadows=_,E.numSpotMaps=w,E.numLightProbes=M,n.version=Tp++)}function j(l,h){let f=0,c=0,u=0,m=0,x=0,d=h.matrixWorldInverse;for(let p=0,v=l.length;p<v;p++){let g=l[p];if(g.isDirectionalLight){let _=n.directional[f];_.direction.setFromMatrixPosition(g.matrixWorld),s.setFromMatrixPosition(g.target.matrixWorld),_.direction.sub(s),_.direction.transformDirection(d),f++}else if(g.isSpotLight){let _=n.spot[u];_.position.setFromMatrixPosition(g.matrixWorld),_.position.applyMatrix4(d),_.direction.setFromMatrixPosition(g.matrixWorld),s.setFromMatrixPosition(g.target.matrixWorld),_.direction.sub(s),_.direction.transformDirection(d),u++}else if(g.isRectAreaLight){let _=n.rectArea[m];_.position.setFromMatrixPosition(g.matrixWorld),_.position.applyMatrix4(d),o.identity(),r.copy(g.matrixWorld),r.premultiply(d),o.extractRotation(r),_.halfWidth.set(g.width*.5,0,0),_.halfHeight.set(0,g.height*.5,0),_.halfWidth.applyMatrix4(o),_.halfHeight.applyMatrix4(o),m++}else if(g.isPointLight){let _=n.point[c];_.position.setFromMatrixPosition(g.matrixWorld),_.position.applyMatrix4(d),c++}else if(g.isHemisphereLight){let _=n.hemi[x];_.direction.setFromMatrixPosition(g.matrixWorld),_.direction.transformDirection(d),x++}}}return{setup:a,setupView:j,state:n}}function kl(i){let t=new Ip(i),e=[],n=[];function s(h){l.camera=h,e.length=0,n.length=0}function r(h){e.push(h)}function o(h){n.push(h)}function a(){t.setup(e)}function j(h){t.setupView(e,h)}let l={lightsArray:e,shadowsArray:n,camera:null,lights:t,transmissionRenderTarget:{}};return{init:s,state:l,setupLights:a,setupLightsView:j,pushLight:r,pushShadow:o}}function Rp(i){let t=new WeakMap;function e(s,r=0){let o=t.get(s),a;return o===void 0?(a=new kl(i),t.set(s,[a])):r>=o.length?(a=new kl(i),o.push(a)):a=o[r],a}function n(){t=new WeakMap}return{get:e,dispose:n}}var Ma=class extends li{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=Lc,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},Sa=class extends li{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}},Up=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,Pp=`uniform sampler2D shadow_pass;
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
}`;function Dp(i,t,e){let n=new ms,s=new kt,r=new kt,o=new ne,a=new Ma({depthPacking:Fc}),j=new Sa,l={},h=e.maxTextureSize,f={[Mn]:xe,[xe]:Mn,[$e]:$e},c=new We({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new kt},radius:{value:4}},vertexShader:Up,fragmentShader:Pp}),u=c.clone();u.defines.HORIZONTAL_PASS=1;let m=new ae;m.setAttribute("position",new Ht(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let x=new oe(m,c),d=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=Sl;let p=this.type;this.render=function(S,M,E){if(d.enabled===!1||d.autoUpdate===!1&&d.needsUpdate===!1||S.length===0)return;let P=i.getRenderTarget(),k=i.getActiveCubeFace(),y=i.getActiveMipmapLevel(),D=i.state;D.setBlending(Ln),D.buffers.color.setClear(1,1,1,1),D.buffers.depth.setTest(!0),D.setScissorTest(!1);let L=p!==_n&&this.type===_n,z=p===_n&&this.type!==_n;for(let H=0,O=S.length;H<O;H++){let J=S[H],G=J.shadow;if(G===void 0){console.warn("THREE.WebGLShadowMap:",J,"has no shadow.");continue}if(G.autoUpdate===!1&&G.needsUpdate===!1)continue;s.copy(G.mapSize);let rt=G.getFrameExtents();if(s.multiply(rt),r.copy(G.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/rt.x),s.x=r.x*rt.x,G.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/rt.y),s.y=r.y*rt.y,G.mapSize.y=r.y)),G.map===null||L===!0||z===!0){let ut=this.type!==_n?{minFilter:Ie,magFilter:Ie}:{};G.map!==null&&G.map.dispose(),G.map=new yn(s.x,s.y,ut),G.map.texture.name=J.name+".shadowMap",G.camera.updateProjectionMatrix()}i.setRenderTarget(G.map),i.clear();let jt=G.getViewportCount();for(let ut=0;ut<jt;ut++){let Dt=G.getViewport(ut);o.set(r.x*Dt.x,r.y*Dt.y,r.x*Dt.z,r.y*Dt.w),D.viewport(o),G.updateMatrices(J,ut),n=G.getFrustum(),_(M,E,G.camera,J,this.type)}G.isPointLightShadow!==!0&&this.type===_n&&v(G,E),G.needsUpdate=!1}p=this.type,d.needsUpdate=!1,i.setRenderTarget(P,k,y)};function v(S,M){let E=t.update(x);c.defines.VSM_SAMPLES!==S.blurSamples&&(c.defines.VSM_SAMPLES=S.blurSamples,u.defines.VSM_SAMPLES=S.blurSamples,c.needsUpdate=!0,u.needsUpdate=!0),S.mapPass===null&&(S.mapPass=new yn(s.x,s.y)),c.uniforms.shadow_pass.value=S.map.texture,c.uniforms.resolution.value=S.mapSize,c.uniforms.radius.value=S.radius,i.setRenderTarget(S.mapPass),i.clear(),i.renderBufferDirect(M,null,E,c,x,null),u.uniforms.shadow_pass.value=S.mapPass.texture,u.uniforms.resolution.value=S.mapSize,u.uniforms.radius.value=S.radius,i.setRenderTarget(S.map),i.clear(),i.renderBufferDirect(M,null,E,u,x,null)}function g(S,M,E,P){let k=null,y=E.isPointLight===!0?S.customDistanceMaterial:S.customDepthMaterial;if(y!==void 0)k=y;else if(k=E.isPointLight===!0?j:a,i.localClippingEnabled&&M.clipShadows===!0&&Array.isArray(M.clippingPlanes)&&M.clippingPlanes.length!==0||M.displacementMap&&M.displacementScale!==0||M.alphaMap&&M.alphaTest>0||M.map&&M.alphaTest>0){let D=k.uuid,L=M.uuid,z=l[D];z===void 0&&(z={},l[D]=z);let H=z[L];H===void 0&&(H=k.clone(),z[L]=H,M.addEventListener("dispose",w)),k=H}if(k.visible=M.visible,k.wireframe=M.wireframe,P===_n?k.side=M.shadowSide!==null?M.shadowSide:M.side:k.side=M.shadowSide!==null?M.shadowSide:f[M.side],k.alphaMap=M.alphaMap,k.alphaTest=M.alphaTest,k.map=M.map,k.clipShadows=M.clipShadows,k.clippingPlanes=M.clippingPlanes,k.clipIntersection=M.clipIntersection,k.displacementMap=M.displacementMap,k.displacementScale=M.displacementScale,k.displacementBias=M.displacementBias,k.wireframeLinewidth=M.wireframeLinewidth,k.linewidth=M.linewidth,E.isPointLight===!0&&k.isMeshDistanceMaterial===!0){let D=i.properties.get(k);D.light=E}return k}function _(S,M,E,P,k){if(S.visible===!1)return;if(S.layers.test(M.layers)&&(S.isMesh||S.isLine||S.isPoints)&&(S.castShadow||S.receiveShadow&&k===_n)&&(!S.frustumCulled||n.intersectsObject(S))){S.modelViewMatrix.multiplyMatrices(E.matrixWorldInverse,S.matrixWorld);let L=t.update(S),z=S.material;if(Array.isArray(z)){let H=L.groups;for(let O=0,J=H.length;O<J;O++){let G=H[O],rt=z[G.materialIndex];if(rt&&rt.visible){let jt=g(S,rt,P,k);S.onBeforeShadow(i,S,M,E,L,jt,G),i.renderBufferDirect(E,null,L,jt,S,G),S.onAfterShadow(i,S,M,E,L,jt,G)}}}else if(z.visible){let H=g(S,z,P,k);S.onBeforeShadow(i,S,M,E,L,H,null),i.renderBufferDirect(E,null,L,H,S,null),S.onAfterShadow(i,S,M,E,L,H,null)}}let D=S.children;for(let L=0,z=D.length;L<z;L++)_(D[L],M,E,P,k)}function w(S){S.target.removeEventListener("dispose",w);for(let E in l){let P=l[E],k=S.target.uuid;k in P&&(P[k].dispose(),delete P[k])}}}var Op={[bo]:Ao,[Eo]:Co,[wo]:Io,[Fi]:To,[Ao]:bo,[Co]:Eo,[Io]:wo,[To]:Fi};function Lp(i){function t(){let I=!1,ot=new ne,W=null,K=new ne(0,0,0,0);return{setMask:function(it){W!==it&&!I&&(i.colorMask(it,it,it,it),W=it)},setLocked:function(it){I=it},setClear:function(it,at,Ft,je,we){we===!0&&(it*=je,at*=je,Ft*=je),ot.set(it,at,Ft,je),K.equals(ot)===!1&&(i.clearColor(it,at,Ft,je),K.copy(ot))},reset:function(){I=!1,W=null,K.set(-1,0,0,0)}}}function e(){let I=!1,ot=!1,W=null,K=null,it=null;return{setReversed:function(at){ot=at},setTest:function(at){at?pt(i.DEPTH_TEST):lt(i.DEPTH_TEST)},setMask:function(at){W!==at&&!I&&(i.depthMask(at),W=at)},setFunc:function(at){if(ot&&(at=Op[at]),K!==at){switch(at){case bo:i.depthFunc(i.NEVER);break;case Ao:i.depthFunc(i.ALWAYS);break;case Eo:i.depthFunc(i.LESS);break;case Fi:i.depthFunc(i.LEQUAL);break;case wo:i.depthFunc(i.EQUAL);break;case To:i.depthFunc(i.GEQUAL);break;case Co:i.depthFunc(i.GREATER);break;case Io:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}K=at}},setLocked:function(at){I=at},setClear:function(at){it!==at&&(i.clearDepth(at),it=at)},reset:function(){I=!1,W=null,K=null,it=null}}}function n(){let I=!1,ot=null,W=null,K=null,it=null,at=null,Ft=null,je=null,we=null;return{setTest:function(Wt){I||(Wt?pt(i.STENCIL_TEST):lt(i.STENCIL_TEST))},setMask:function(Wt){ot!==Wt&&!I&&(i.stencilMask(Wt),ot=Wt)},setFunc:function(Wt,Te,dn){(W!==Wt||K!==Te||it!==dn)&&(i.stencilFunc(Wt,Te,dn),W=Wt,K=Te,it=dn)},setOp:function(Wt,Te,dn){(at!==Wt||Ft!==Te||je!==dn)&&(i.stencilOp(Wt,Te,dn),at=Wt,Ft=Te,je=dn)},setLocked:function(Wt){I=Wt},setClear:function(Wt){we!==Wt&&(i.clearStencil(Wt),we=Wt)},reset:function(){I=!1,ot=null,W=null,K=null,it=null,at=null,Ft=null,je=null,we=null}}}let s=new t,r=new e,o=new n,a=new WeakMap,j=new WeakMap,l={},h={},f=new WeakMap,c=[],u=null,m=!1,x=null,d=null,p=null,v=null,g=null,_=null,w=null,S=new yt(0,0,0),M=0,E=!1,P=null,k=null,y=null,D=null,L=null,z=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),H=!1,O=0,J=i.getParameter(i.VERSION);J.indexOf("WebGL")!==-1?(O=parseFloat(/^WebGL (\d)/.exec(J)[1]),H=O>=1):J.indexOf("OpenGL ES")!==-1&&(O=parseFloat(/^OpenGL ES (\d)/.exec(J)[1]),H=O>=2);let G=null,rt={},jt=i.getParameter(i.SCISSOR_BOX),ut=i.getParameter(i.VIEWPORT),Dt=new ne().fromArray(jt),Gt=new ne().fromArray(ut);function V(I,ot,W,K){let it=new Uint8Array(4),at=i.createTexture();i.bindTexture(I,at),i.texParameteri(I,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(I,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let Ft=0;Ft<W;Ft++)I===i.TEXTURE_3D||I===i.TEXTURE_2D_ARRAY?i.texImage3D(ot,0,i.RGBA,1,1,K,0,i.RGBA,i.UNSIGNED_BYTE,it):i.texImage2D(ot+Ft,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,it);return at}let q={};q[i.TEXTURE_2D]=V(i.TEXTURE_2D,i.TEXTURE_2D,1),q[i.TEXTURE_CUBE_MAP]=V(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),q[i.TEXTURE_2D_ARRAY]=V(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),q[i.TEXTURE_3D]=V(i.TEXTURE_3D,i.TEXTURE_3D,1,1),s.setClear(0,0,0,1),r.setClear(1),o.setClear(0),pt(i.DEPTH_TEST),r.setFunc(Fi),Ut(!1),Nt(Mj),pt(i.CULL_FACE),T(Ln);function pt(I){l[I]!==!0&&(i.enable(I),l[I]=!0)}function lt(I){l[I]!==!1&&(i.disable(I),l[I]=!1)}function Tt(I,ot){return h[I]!==ot?(i.bindFramebuffer(I,ot),h[I]=ot,I===i.DRAW_FRAMEBUFFER&&(h[i.FRAMEBUFFER]=ot),I===i.FRAMEBUFFER&&(h[i.DRAW_FRAMEBUFFER]=ot),!0):!1}function Mt(I,ot){let W=c,K=!1;if(I){W=f.get(ot),W===void 0&&(W=[],f.set(ot,W));let it=I.textures;if(W.length!==it.length||W[0]!==i.COLOR_ATTACHMENT0){for(let at=0,Ft=it.length;at<Ft;at++)W[at]=i.COLOR_ATTACHMENT0+at;W.length=it.length,K=!0}}else W[0]!==i.BACK&&(W[0]=i.BACK,K=!0);K&&i.drawBuffers(W)}function Ot(I){return u!==I?(i.useProgram(I),u=I,!0):!1}let Jt={[ni]:i.FUNC_ADD,[fc]:i.FUNC_SUBTRACT,[uc]:i.FUNC_REVERSE_SUBTRACT};Jt[dc]=i.MIN,Jt[pc]=i.MAX;let Lt={[mc]:i.ZERO,[kc]:i.ONE,[gc]:i.SRC_COLOR,[So]:i.SRC_ALPHA,[Sc]:i.SRC_ALPHA_SATURATE,[$c]:i.DST_COLOR,[_c]:i.DST_ALPHA,[xc]:i.ONE_MINUS_SRC_COLOR,[yo]:i.ONE_MINUS_SRC_ALPHA,[Mc]:i.ONE_MINUS_DST_COLOR,[vc]:i.ONE_MINUS_DST_ALPHA,[yc]:i.CONSTANT_COLOR,[bc]:i.ONE_MINUS_CONSTANT_COLOR,[Ac]:i.CONSTANT_ALPHA,[Ec]:i.ONE_MINUS_CONSTANT_ALPHA};function T(I,ot,W,K,it,at,Ft,je,we,Wt){if(I===Ln){m===!0&&(lt(i.BLEND),m=!1);return}if(m===!1&&(pt(i.BLEND),m=!0),I!==hc){if(I!==x||Wt!==E){if((d!==ni||g!==ni)&&(i.blendEquation(i.FUNC_ADD),d=ni,g=ni),Wt)switch(I){case Pi:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Sj:i.blendFunc(i.ONE,i.ONE);break;case yj:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case bj:i.blendFuncSeparate(i.ZERO,i.SRC_COLOR,i.ZERO,i.SRC_ALPHA);break;default:console.error("THREE.WebGLState: Invalid blending: ",I);break}else switch(I){case Pi:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case Sj:i.blendFunc(i.SRC_ALPHA,i.ONE);break;case yj:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case bj:i.blendFunc(i.ZERO,i.SRC_COLOR);break;default:console.error("THREE.WebGLState: Invalid blending: ",I);break}p=null,v=null,_=null,w=null,S.set(0,0,0),M=0,x=I,E=Wt}return}it=it||ot,at=at||W,Ft=Ft||K,(ot!==d||it!==g)&&(i.blendEquationSeparate(Jt[ot],Jt[it]),d=ot,g=it),(W!==p||K!==v||at!==_||Ft!==w)&&(i.blendFuncSeparate(Lt[W],Lt[K],Lt[at],Lt[Ft]),p=W,v=K,_=at,w=Ft),(je.equals(S)===!1||we!==M)&&(i.blendColor(je.r,je.g,je.b,we),S.copy(je),M=we),x=I,E=!1}function Le(I,ot){I.side===$e?lt(i.CULL_FACE):pt(i.CULL_FACE);let W=I.side===xe;ot&&(W=!W),Ut(W),I.blending===Pi&&I.transparent===!1?T(Ln):T(I.blending,I.blendEquation,I.blendSrc,I.blendDst,I.blendEquationAlpha,I.blendSrcAlpha,I.blendDstAlpha,I.blendColor,I.blendAlpha,I.premultipliedAlpha),r.setFunc(I.depthFunc),r.setTest(I.depthTest),r.setMask(I.depthWrite),s.setMask(I.colorWrite);let K=I.stencilWrite;o.setTest(K),K&&(o.setMask(I.stencilWriteMask),o.setFunc(I.stencilFunc,I.stencilRef,I.stencilFuncMask),o.setOp(I.stencilFail,I.stencilZFail,I.stencilZPass)),Zt(I.polygonOffset,I.polygonOffsetFactor,I.polygonOffsetUnits),I.alphaToCoverage===!0?pt(i.SAMPLE_ALPHA_TO_COVERAGE):lt(i.SAMPLE_ALPHA_TO_COVERAGE)}function Ut(I){P!==I&&(I?i.frontFace(i.CW):i.frontFace(i.CCW),P=I)}function Nt(I){I!==lc?(pt(i.CULL_FACE),I!==k&&(I===Mj?i.cullFace(i.BACK):I===cc?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):lt(i.CULL_FACE),k=I}function bt(I){I!==y&&(H&&i.lineWidth(I),y=I)}function Zt(I,ot,W){I?(pt(i.POLYGON_OFFSET_FILL),(D!==ot||L!==W)&&(i.polygonOffset(ot,W),D=ot,L=W)):lt(i.POLYGON_OFFSET_FILL)}function wt(I){I?pt(i.SCISSOR_TEST):lt(i.SCISSOR_TEST)}function A(I){I===void 0&&(I=i.TEXTURE0+z-1),G!==I&&(i.activeTexture(I),G=I)}function $(I,ot,W){W===void 0&&(G===null?W=i.TEXTURE0+z-1:W=G);let K=rt[W];K===void 0&&(K={type:void 0,texture:void 0},rt[W]=K),(K.type!==I||K.texture!==ot)&&(G!==W&&(i.activeTexture(W),G=W),i.bindTexture(I,ot||q[I]),K.type=I,K.texture=ot)}function F(){let I=rt[G];I!==void 0&&I.type!==void 0&&(i.bindTexture(I.type,null),I.type=void 0,I.texture=void 0)}function Q(){try{i.compressedTexImage2D.apply(i,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function X(){try{i.compressedTexImage3D.apply(i,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function Y(){try{i.texSubImage2D.apply(i,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function xt(){try{i.texSubImage3D.apply(i,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function nt(){try{i.compressedTexSubImage2D.apply(i,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function ct(){try{i.compressedTexSubImage3D.apply(i,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function Bt(){try{i.texStorage2D.apply(i,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function Z(){try{i.texStorage3D.apply(i,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function ht(){try{i.texImage2D.apply(i,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function At(){try{i.texImage3D.apply(i,arguments)}catch(I){console.error("THREE.WebGLState:",I)}}function Et(I){Dt.equals(I)===!1&&(i.scissor(I.x,I.y,I.z,I.w),Dt.copy(I))}function ft(I){Gt.equals(I)===!1&&(i.viewport(I.x,I.y,I.z,I.w),Gt.copy(I))}function Pt(I,ot){let W=j.get(ot);W===void 0&&(W=new WeakMap,j.set(ot,W));let K=W.get(I);K===void 0&&(K=i.getUniformBlockIndex(ot,I.name),W.set(I,K))}function Ct(I,ot){let K=j.get(ot).get(I);a.get(ot)!==K&&(i.uniformBlockBinding(ot,K,I.__bindingPointIndex),a.set(ot,K))}function qt(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),l={},G=null,rt={},h={},f=new WeakMap,c=[],u=null,m=!1,x=null,d=null,p=null,v=null,g=null,_=null,w=null,S=new yt(0,0,0),M=0,E=!1,P=null,k=null,y=null,D=null,L=null,Dt.set(0,0,i.canvas.width,i.canvas.height),Gt.set(0,0,i.canvas.width,i.canvas.height),s.reset(),r.reset(),o.reset()}return{buffers:{color:s,depth:r,stencil:o},enable:pt,disable:lt,bindFramebuffer:Tt,drawBuffers:Mt,useProgram:Ot,setBlending:T,setMaterial:Le,setFlipSided:Ut,setCullFace:Nt,setLineWidth:bt,setPolygonOffset:Zt,setScissorTest:wt,activeTexture:A,bindTexture:$,unbindTexture:F,compressedTexImage2D:Q,compressedTexImage3D:X,texImage2D:ht,texImage3D:At,updateUBOMapping:Pt,uniformBlockBinding:Ct,texStorage2D:Bt,texStorage3D:Z,texSubImage2D:Y,texSubImage3D:xt,compressedTexSubImage2D:nt,compressedTexSubImage3D:ct,scissor:Et,viewport:ft,reset:qt}}function gl(i,t,e,n){let s=Fp(n);switch(e){case Tl:return i*t;case Il:return i*t;case Rl:return i*t*2;case tj:return i*t/s.components*s.byteLength;case ej:return i*t/s.components*s.byteLength;case Ul:return i*t*2/s.components*s.byteLength;case nj:return i*t*2/s.components*s.byteLength;case Cl:return i*t*3/s.components*s.byteLength;case sn:return i*t*4/s.components*s.byteLength;case ij:return i*t*4/s.components*s.byteLength;case Ks:case Js:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case Xs:case qs:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Lo:case No:return Math.max(i,16)*Math.max(t,8)/4;case Oo:case Fo:return Math.max(i,8)*Math.max(t,8)/2;case Bo:case zo:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case Go:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Wo:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Ho:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case Vo:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case Yo:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case Qo:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case Ko:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case Jo:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case Xo:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case qo:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case Zo:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case ta:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case ea:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case na:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case ia:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case Zs:case sa:case ra:return Math.ceil(i/4)*Math.ceil(t/4)*16;case Pl:case oa:return Math.ceil(i/4)*Math.ceil(t/4)*8;case aa:case ja:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Fp(i){switch(i){case Sn:case Al:return{byteLength:1,components:1};case ps:case El:case xs:return{byteLength:2,components:1};case qa:case Za:return{byteLength:2,components:4};case ai:case Xa:case hn:return{byteLength:4,components:1};case wl:return{byteLength:4,components:3}}throw new Error(`Unknown texture type ${i}.`)}function Np(i,t,e,n,s,r,o){let a=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,j=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new kt,h=new WeakMap,f,c=new WeakMap,u=!1;try{u=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function m(A,$){return u?new OffscreenCanvas(A,$):or("canvas")}function x(A,$,F){let Q=1,X=wt(A);if((X.width>F||X.height>F)&&(Q=F/Math.max(X.width,X.height)),Q<1)if(typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&A instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&A instanceof ImageBitmap||typeof VideoFrame<"u"&&A instanceof VideoFrame){let Y=Math.floor(Q*X.width),xt=Math.floor(Q*X.height);f===void 0&&(f=m(Y,xt));let nt=$?m(Y,xt):f;return nt.width=Y,nt.height=xt,nt.getContext("2d").drawImage(A,0,0,Y,xt),console.warn("THREE.WebGLRenderer: Texture has been resized from ("+X.width+"x"+X.height+") to ("+Y+"x"+xt+")."),nt}else return"data"in A&&console.warn("THREE.WebGLRenderer: Image in DataTexture is too big ("+X.width+"x"+X.height+")."),A;return A}function d(A){return A.generateMipmaps&&A.minFilter!==Ie&&A.minFilter!==nn}function p(A){i.generateMipmap(A)}function v(A,$,F,Q,X=!1){if(A!==null){if(i[A]!==void 0)return i[A];console.warn("THREE.WebGLRenderer: Attempt to use non-existing WebGL internal format '"+A+"'")}let Y=$;if($===i.RED&&(F===i.FLOAT&&(Y=i.R32F),F===i.HALF_FLOAT&&(Y=i.R16F),F===i.UNSIGNED_BYTE&&(Y=i.R8)),$===i.RED_INTEGER&&(F===i.UNSIGNED_BYTE&&(Y=i.R8UI),F===i.UNSIGNED_SHORT&&(Y=i.R16UI),F===i.UNSIGNED_INT&&(Y=i.R32UI),F===i.BYTE&&(Y=i.R8I),F===i.SHORT&&(Y=i.R16I),F===i.INT&&(Y=i.R32I)),$===i.RG&&(F===i.FLOAT&&(Y=i.RG32F),F===i.HALF_FLOAT&&(Y=i.RG16F),F===i.UNSIGNED_BYTE&&(Y=i.RG8)),$===i.RG_INTEGER&&(F===i.UNSIGNED_BYTE&&(Y=i.RG8UI),F===i.UNSIGNED_SHORT&&(Y=i.RG16UI),F===i.UNSIGNED_INT&&(Y=i.RG32UI),F===i.BYTE&&(Y=i.RG8I),F===i.SHORT&&(Y=i.RG16I),F===i.INT&&(Y=i.RG32I)),$===i.RGB_INTEGER&&(F===i.UNSIGNED_BYTE&&(Y=i.RGB8UI),F===i.UNSIGNED_SHORT&&(Y=i.RGB16UI),F===i.UNSIGNED_INT&&(Y=i.RGB32UI),F===i.BYTE&&(Y=i.RGB8I),F===i.SHORT&&(Y=i.RGB16I),F===i.INT&&(Y=i.RGB32I)),$===i.RGBA_INTEGER&&(F===i.UNSIGNED_BYTE&&(Y=i.RGBA8UI),F===i.UNSIGNED_SHORT&&(Y=i.RGBA16UI),F===i.UNSIGNED_INT&&(Y=i.RGBA32UI),F===i.BYTE&&(Y=i.RGBA8I),F===i.SHORT&&(Y=i.RGBA16I),F===i.INT&&(Y=i.RGBA32I)),$===i.RGB&&F===i.UNSIGNED_INT_5_9_9_9_REV&&(Y=i.RGB9_E5),$===i.RGBA){let xt=X?nr:Qt.getTransfer(Q);F===i.FLOAT&&(Y=i.RGBA32F),F===i.HALF_FLOAT&&(Y=i.RGBA16F),F===i.UNSIGNED_BYTE&&(Y=xt===ee?i.SRGB8_ALPHA8:i.RGBA8),F===i.UNSIGNED_SHORT_4_4_4_4&&(Y=i.RGBA4),F===i.UNSIGNED_SHORT_5_5_5_1&&(Y=i.RGB5_A1)}return(Y===i.R16F||Y===i.R32F||Y===i.RG16F||Y===i.RG32F||Y===i.RGBA16F||Y===i.RGBA32F)&&t.get("EXT_color_buffer_float"),Y}function g(A,$){let F;return A?$===null||$===ai||$===zi?F=i.DEPTH24_STENCIL8:$===hn?F=i.DEPTH32F_STENCIL8:$===ps&&(F=i.DEPTH24_STENCIL8,console.warn("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):$===null||$===ai||$===zi?F=i.DEPTH_COMPONENT24:$===hn?F=i.DEPTH_COMPONENT32F:$===ps&&(F=i.DEPTH_COMPONENT16),F}function _(A,$){return d(A)===!0||A.isFramebufferTexture&&A.minFilter!==Ie&&A.minFilter!==nn?Math.log2(Math.max($.width,$.height))+1:A.mipmaps!==void 0&&A.mipmaps.length>0?A.mipmaps.length:A.isCompressedTexture&&Array.isArray(A.image)?$.mipmaps.length:1}function w(A){let $=A.target;$.removeEventListener("dispose",w),M($),$.isVideoTexture&&h.delete($)}function S(A){let $=A.target;$.removeEventListener("dispose",S),P($)}function M(A){let $=n.get(A);if($.__webglInit===void 0)return;let F=A.source,Q=c.get(F);if(Q){let X=Q[$.__cacheKey];X.usedTimes--,X.usedTimes===0&&E(A),Object.keys(Q).length===0&&c.delete(F)}n.remove(A)}function E(A){let $=n.get(A);i.deleteTexture($.__webglTexture);let F=A.source,Q=c.get(F);delete Q[$.__cacheKey],o.memory.textures--}function P(A){let $=n.get(A);if(A.depthTexture&&A.depthTexture.dispose(),A.isWebGLCubeRenderTarget)for(let Q=0;Q<6;Q++){if(Array.isArray($.__webglFramebuffer[Q]))for(let X=0;X<$.__webglFramebuffer[Q].length;X++)i.deleteFramebuffer($.__webglFramebuffer[Q][X]);else i.deleteFramebuffer($.__webglFramebuffer[Q]);$.__webglDepthbuffer&&i.deleteRenderbuffer($.__webglDepthbuffer[Q])}else{if(Array.isArray($.__webglFramebuffer))for(let Q=0;Q<$.__webglFramebuffer.length;Q++)i.deleteFramebuffer($.__webglFramebuffer[Q]);else i.deleteFramebuffer($.__webglFramebuffer);if($.__webglDepthbuffer&&i.deleteRenderbuffer($.__webglDepthbuffer),$.__webglMultisampledFramebuffer&&i.deleteFramebuffer($.__webglMultisampledFramebuffer),$.__webglColorRenderbuffer)for(let Q=0;Q<$.__webglColorRenderbuffer.length;Q++)$.__webglColorRenderbuffer[Q]&&i.deleteRenderbuffer($.__webglColorRenderbuffer[Q]);$.__webglDepthRenderbuffer&&i.deleteRenderbuffer($.__webglDepthRenderbuffer)}let F=A.textures;for(let Q=0,X=F.length;Q<X;Q++){let Y=n.get(F[Q]);Y.__webglTexture&&(i.deleteTexture(Y.__webglTexture),o.memory.textures--),n.remove(F[Q])}n.remove(A)}let k=0;function y(){k=0}function D(){let A=k;return A>=s.maxTextures&&console.warn("THREE.WebGLTextures: Trying to use "+A+" texture units while this GPU supports only "+s.maxTextures),k+=1,A}function L(A){let $=[];return $.push(A.wrapS),$.push(A.wrapT),$.push(A.wrapR||0),$.push(A.magFilter),$.push(A.minFilter),$.push(A.anisotropy),$.push(A.internalFormat),$.push(A.format),$.push(A.type),$.push(A.generateMipmaps),$.push(A.premultiplyAlpha),$.push(A.flipY),$.push(A.unpackAlignment),$.push(A.colorSpace),$.join()}function z(A,$){let F=n.get(A);if(A.isVideoTexture&&bt(A),A.isRenderTargetTexture===!1&&A.version>0&&F.__version!==A.version){let Q=A.image;if(Q===null)console.warn("THREE.WebGLRenderer: Texture marked for update but no image data found.");else if(Q.complete===!1)console.warn("THREE.WebGLRenderer: Texture marked for update but image is incomplete");else{Gt(F,A,$);return}}e.bindTexture(i.TEXTURE_2D,F.__webglTexture,i.TEXTURE0+$)}function H(A,$){let F=n.get(A);if(A.version>0&&F.__version!==A.version){Gt(F,A,$);return}e.bindTexture(i.TEXTURE_2D_ARRAY,F.__webglTexture,i.TEXTURE0+$)}function O(A,$){let F=n.get(A);if(A.version>0&&F.__version!==A.version){Gt(F,A,$);return}e.bindTexture(i.TEXTURE_3D,F.__webglTexture,i.TEXTURE0+$)}function J(A,$){let F=n.get(A);if(A.version>0&&F.__version!==A.version){V(F,A,$);return}e.bindTexture(i.TEXTURE_CUBE_MAP,F.__webglTexture,i.TEXTURE0+$)}let G={[Po]:i.REPEAT,[ri]:i.CLAMP_TO_EDGE,[Do]:i.MIRRORED_REPEAT},rt={[Ie]:i.NEAREST,[Oc]:i.NEAREST_MIPMAP_NEAREST,[ys]:i.NEAREST_MIPMAP_LINEAR,[nn]:i.LINEAR,[zr]:i.LINEAR_MIPMAP_NEAREST,[oi]:i.LINEAR_MIPMAP_LINEAR},jt={[Bc]:i.NEVER,[Yc]:i.ALWAYS,[zc]:i.LESS,[Ol]:i.LEQUAL,[Gc]:i.EQUAL,[Vc]:i.GEQUAL,[Wc]:i.GREATER,[Hc]:i.NOTEQUAL};function ut(A,$){if($.type===hn&&t.has("OES_texture_float_linear")===!1&&($.magFilter===nn||$.magFilter===zr||$.magFilter===ys||$.magFilter===oi||$.minFilter===nn||$.minFilter===zr||$.minFilter===ys||$.minFilter===oi)&&console.warn("THREE.WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(A,i.TEXTURE_WRAP_S,G[$.wrapS]),i.texParameteri(A,i.TEXTURE_WRAP_T,G[$.wrapT]),(A===i.TEXTURE_3D||A===i.TEXTURE_2D_ARRAY)&&i.texParameteri(A,i.TEXTURE_WRAP_R,G[$.wrapR]),i.texParameteri(A,i.TEXTURE_MAG_FILTER,rt[$.magFilter]),i.texParameteri(A,i.TEXTURE_MIN_FILTER,rt[$.minFilter]),$.compareFunction&&(i.texParameteri(A,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(A,i.TEXTURE_COMPARE_FUNC,jt[$.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if($.magFilter===Ie||$.minFilter!==ys&&$.minFilter!==oi||$.type===hn&&t.has("OES_texture_float_linear")===!1)return;if($.anisotropy>1||n.get($).__currentAnisotropy){let F=t.get("EXT_texture_filter_anisotropic");i.texParameterf(A,F.TEXTURE_MAX_ANISOTROPY_EXT,Math.min($.anisotropy,s.getMaxAnisotropy())),n.get($).__currentAnisotropy=$.anisotropy}}}function Dt(A,$){let F=!1;A.__webglInit===void 0&&(A.__webglInit=!0,$.addEventListener("dispose",w));let Q=$.source,X=c.get(Q);X===void 0&&(X={},c.set(Q,X));let Y=L($);if(Y!==A.__cacheKey){X[Y]===void 0&&(X[Y]={texture:i.createTexture(),usedTimes:0},o.memory.textures++,F=!0),X[Y].usedTimes++;let xt=X[A.__cacheKey];xt!==void 0&&(X[A.__cacheKey].usedTimes--,xt.usedTimes===0&&E($)),A.__cacheKey=Y,A.__webglTexture=X[Y].texture}return F}function Gt(A,$,F){let Q=i.TEXTURE_2D;($.isDataArrayTexture||$.isCompressedArrayTexture)&&(Q=i.TEXTURE_2D_ARRAY),$.isData3DTexture&&(Q=i.TEXTURE_3D);let X=Dt(A,$),Y=$.source;e.bindTexture(Q,A.__webglTexture,i.TEXTURE0+F);let xt=n.get(Y);if(Y.version!==xt.__version||X===!0){e.activeTexture(i.TEXTURE0+F);let nt=Qt.getPrimaries(Qt.workingColorSpace),ct=$.colorSpace===On?null:Qt.getPrimaries($.colorSpace),Bt=$.colorSpace===On||nt===ct?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,$.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,$.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,$.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Bt);let Z=x($.image,!1,s.maxTextureSize);Z=Zt($,Z);let ht=r.convert($.format,$.colorSpace),At=r.convert($.type),Et=v($.internalFormat,ht,At,$.colorSpace,$.isVideoTexture);ut(Q,$);let ft,Pt=$.mipmaps,Ct=$.isVideoTexture!==!0,qt=xt.__version===void 0||X===!0,I=Y.dataReady,ot=_($,Z);if($.isDepthTexture)Et=g($.format===Gi,$.type),qt&&(Ct?e.texStorage2D(i.TEXTURE_2D,1,Et,Z.width,Z.height):e.texImage2D(i.TEXTURE_2D,0,Et,Z.width,Z.height,0,ht,At,null));else if($.isDataTexture)if(Pt.length>0){Ct&&qt&&e.texStorage2D(i.TEXTURE_2D,ot,Et,Pt[0].width,Pt[0].height);for(let W=0,K=Pt.length;W<K;W++)ft=Pt[W],Ct?I&&e.texSubImage2D(i.TEXTURE_2D,W,0,0,ft.width,ft.height,ht,At,ft.data):e.texImage2D(i.TEXTURE_2D,W,Et,ft.width,ft.height,0,ht,At,ft.data);$.generateMipmaps=!1}else Ct?(qt&&e.texStorage2D(i.TEXTURE_2D,ot,Et,Z.width,Z.height),I&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,Z.width,Z.height,ht,At,Z.data)):e.texImage2D(i.TEXTURE_2D,0,Et,Z.width,Z.height,0,ht,At,Z.data);else if($.isCompressedTexture)if($.isCompressedArrayTexture){Ct&&qt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,ot,Et,Pt[0].width,Pt[0].height,Z.depth);for(let W=0,K=Pt.length;W<K;W++)if(ft=Pt[W],$.format!==sn)if(ht!==null)if(Ct){if(I)if($.layerUpdates.size>0){let it=gl(ft.width,ft.height,$.format,$.type);for(let at of $.layerUpdates){let Ft=ft.data.subarray(at*it/ft.data.BYTES_PER_ELEMENT,(at+1)*it/ft.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,W,0,0,at,ft.width,ft.height,1,ht,Ft,0,0)}$.clearLayerUpdates()}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,W,0,0,0,ft.width,ft.height,Z.depth,ht,ft.data,0,0)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,W,Et,ft.width,ft.height,Z.depth,0,ft.data,0,0);else console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else Ct?I&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,W,0,0,0,ft.width,ft.height,Z.depth,ht,At,ft.data):e.texImage3D(i.TEXTURE_2D_ARRAY,W,Et,ft.width,ft.height,Z.depth,0,ht,At,ft.data)}else{Ct&&qt&&e.texStorage2D(i.TEXTURE_2D,ot,Et,Pt[0].width,Pt[0].height);for(let W=0,K=Pt.length;W<K;W++)ft=Pt[W],$.format!==sn?ht!==null?Ct?I&&e.compressedTexSubImage2D(i.TEXTURE_2D,W,0,0,ft.width,ft.height,ht,ft.data):e.compressedTexImage2D(i.TEXTURE_2D,W,Et,ft.width,ft.height,0,ft.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):Ct?I&&e.texSubImage2D(i.TEXTURE_2D,W,0,0,ft.width,ft.height,ht,At,ft.data):e.texImage2D(i.TEXTURE_2D,W,Et,ft.width,ft.height,0,ht,At,ft.data)}else if($.isDataArrayTexture)if(Ct){if(qt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,ot,Et,Z.width,Z.height,Z.depth),I)if($.layerUpdates.size>0){let W=gl(Z.width,Z.height,$.format,$.type);for(let K of $.layerUpdates){let it=Z.data.subarray(K*W/Z.data.BYTES_PER_ELEMENT,(K+1)*W/Z.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,K,Z.width,Z.height,1,ht,At,it)}$.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,Z.width,Z.height,Z.depth,ht,At,Z.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,Et,Z.width,Z.height,Z.depth,0,ht,At,Z.data);else if($.isData3DTexture)Ct?(qt&&e.texStorage3D(i.TEXTURE_3D,ot,Et,Z.width,Z.height,Z.depth),I&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,Z.width,Z.height,Z.depth,ht,At,Z.data)):e.texImage3D(i.TEXTURE_3D,0,Et,Z.width,Z.height,Z.depth,0,ht,At,Z.data);else if($.isFramebufferTexture){if(qt)if(Ct)e.texStorage2D(i.TEXTURE_2D,ot,Et,Z.width,Z.height);else{let W=Z.width,K=Z.height;for(let it=0;it<ot;it++)e.texImage2D(i.TEXTURE_2D,it,Et,W,K,0,ht,At,null),W>>=1,K>>=1}}else if(Pt.length>0){if(Ct&&qt){let W=wt(Pt[0]);e.texStorage2D(i.TEXTURE_2D,ot,Et,W.width,W.height)}for(let W=0,K=Pt.length;W<K;W++)ft=Pt[W],Ct?I&&e.texSubImage2D(i.TEXTURE_2D,W,0,0,ht,At,ft):e.texImage2D(i.TEXTURE_2D,W,Et,ht,At,ft);$.generateMipmaps=!1}else if(Ct){if(qt){let W=wt(Z);e.texStorage2D(i.TEXTURE_2D,ot,Et,W.width,W.height)}I&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,ht,At,Z)}else e.texImage2D(i.TEXTURE_2D,0,Et,ht,At,Z);d($)&&p(Q),xt.__version=Y.version,$.onUpdate&&$.onUpdate($)}A.__version=$.version}function V(A,$,F){if($.image.length!==6)return;let Q=Dt(A,$),X=$.source;e.bindTexture(i.TEXTURE_CUBE_MAP,A.__webglTexture,i.TEXTURE0+F);let Y=n.get(X);if(X.version!==Y.__version||Q===!0){e.activeTexture(i.TEXTURE0+F);let xt=Qt.getPrimaries(Qt.workingColorSpace),nt=$.colorSpace===On?null:Qt.getPrimaries($.colorSpace),ct=$.colorSpace===On||xt===nt?i.NONE:i.BROWSER_DEFAULT_WEBGL;i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,$.flipY),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,$.premultiplyAlpha),i.pixelStorei(i.UNPACK_ALIGNMENT,$.unpackAlignment),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,ct);let Bt=$.isCompressedTexture||$.image[0].isCompressedTexture,Z=$.image[0]&&$.image[0].isDataTexture,ht=[];for(let K=0;K<6;K++)!Bt&&!Z?ht[K]=x($.image[K],!0,s.maxCubemapSize):ht[K]=Z?$.image[K].image:$.image[K],ht[K]=Zt($,ht[K]);let At=ht[0],Et=r.convert($.format,$.colorSpace),ft=r.convert($.type),Pt=v($.internalFormat,Et,ft,$.colorSpace),Ct=$.isVideoTexture!==!0,qt=Y.__version===void 0||Q===!0,I=X.dataReady,ot=_($,At);ut(i.TEXTURE_CUBE_MAP,$);let W;if(Bt){Ct&&qt&&e.texStorage2D(i.TEXTURE_CUBE_MAP,ot,Pt,At.width,At.height);for(let K=0;K<6;K++){W=ht[K].mipmaps;for(let it=0;it<W.length;it++){let at=W[it];$.format!==sn?Et!==null?Ct?I&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+K,it,0,0,at.width,at.height,Et,at.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+K,it,Pt,at.width,at.height,0,at.data):console.warn("THREE.WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):Ct?I&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+K,it,0,0,at.width,at.height,Et,ft,at.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+K,it,Pt,at.width,at.height,0,Et,ft,at.data)}}}else{if(W=$.mipmaps,Ct&&qt){W.length>0&&ot++;let K=wt(ht[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,ot,Pt,K.width,K.height)}for(let K=0;K<6;K++)if(Z){Ct?I&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+K,0,0,0,ht[K].width,ht[K].height,Et,ft,ht[K].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+K,0,Pt,ht[K].width,ht[K].height,0,Et,ft,ht[K].data);for(let it=0;it<W.length;it++){let Ft=W[it].image[K].image;Ct?I&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+K,it+1,0,0,Ft.width,Ft.height,Et,ft,Ft.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+K,it+1,Pt,Ft.width,Ft.height,0,Et,ft,Ft.data)}}else{Ct?I&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+K,0,0,0,Et,ft,ht[K]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+K,0,Pt,Et,ft,ht[K]);for(let it=0;it<W.length;it++){let at=W[it];Ct?I&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+K,it+1,0,0,Et,ft,at.image[K]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+K,it+1,Pt,Et,ft,at.image[K])}}}d($)&&p(i.TEXTURE_CUBE_MAP),Y.__version=X.version,$.onUpdate&&$.onUpdate($)}A.__version=$.version}function q(A,$,F,Q,X,Y){let xt=r.convert(F.format,F.colorSpace),nt=r.convert(F.type),ct=v(F.internalFormat,xt,nt,F.colorSpace);if(!n.get($).__hasExternalTextures){let Z=Math.max(1,$.width>>Y),ht=Math.max(1,$.height>>Y);X===i.TEXTURE_3D||X===i.TEXTURE_2D_ARRAY?e.texImage3D(X,Y,ct,Z,ht,$.depth,0,xt,nt,null):e.texImage2D(X,Y,ct,Z,ht,0,xt,nt,null)}e.bindFramebuffer(i.FRAMEBUFFER,A),Nt($)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,Q,X,n.get(F).__webglTexture,0,Ut($)):(X===i.TEXTURE_2D||X>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&X<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,Q,X,n.get(F).__webglTexture,Y),e.bindFramebuffer(i.FRAMEBUFFER,null)}function pt(A,$,F){if(i.bindRenderbuffer(i.RENDERBUFFER,A),$.depthBuffer){let Q=$.depthTexture,X=Q&&Q.isDepthTexture?Q.type:null,Y=g($.stencilBuffer,X),xt=$.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,nt=Ut($);Nt($)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,nt,Y,$.width,$.height):F?i.renderbufferStorageMultisample(i.RENDERBUFFER,nt,Y,$.width,$.height):i.renderbufferStorage(i.RENDERBUFFER,Y,$.width,$.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,xt,i.RENDERBUFFER,A)}else{let Q=$.textures;for(let X=0;X<Q.length;X++){let Y=Q[X],xt=r.convert(Y.format,Y.colorSpace),nt=r.convert(Y.type),ct=v(Y.internalFormat,xt,nt,Y.colorSpace),Bt=Ut($);F&&Nt($)===!1?i.renderbufferStorageMultisample(i.RENDERBUFFER,Bt,ct,$.width,$.height):Nt($)?a.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,Bt,ct,$.width,$.height):i.renderbufferStorage(i.RENDERBUFFER,ct,$.width,$.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function lt(A,$){if($&&$.isWebGLCubeRenderTarget)throw new Error("Depth Texture with cube render targets is not supported");if(e.bindFramebuffer(i.FRAMEBUFFER,A),!($.depthTexture&&$.depthTexture.isDepthTexture))throw new Error("renderTarget.depthTexture must be an instance of THREE.DepthTexture");(!n.get($.depthTexture).__webglTexture||$.depthTexture.image.width!==$.width||$.depthTexture.image.height!==$.height)&&($.depthTexture.image.width=$.width,$.depthTexture.image.height=$.height,$.depthTexture.needsUpdate=!0),z($.depthTexture,0);let Q=n.get($.depthTexture).__webglTexture,X=Ut($);if($.depthTexture.format===Di)Nt($)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,Q,0,X):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_ATTACHMENT,i.TEXTURE_2D,Q,0);else if($.depthTexture.format===Gi)Nt($)?a.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,Q,0,X):i.framebufferTexture2D(i.FRAMEBUFFER,i.DEPTH_STENCIL_ATTACHMENT,i.TEXTURE_2D,Q,0);else throw new Error("Unknown depthTexture format")}function Tt(A){let $=n.get(A),F=A.isWebGLCubeRenderTarget===!0;if($.__boundDepthTexture!==A.depthTexture){let Q=A.depthTexture;if($.__depthDisposeCallback&&$.__depthDisposeCallback(),Q){let X=()=>{delete $.__boundDepthTexture,delete $.__depthDisposeCallback,Q.removeEventListener("dispose",X)};Q.addEventListener("dispose",X),$.__depthDisposeCallback=X}$.__boundDepthTexture=Q}if(A.depthTexture&&!$.__autoAllocateDepthBuffer){if(F)throw new Error("target.depthTexture not supported in Cube render targets");lt($.__webglFramebuffer,A)}else if(F){$.__webglDepthbuffer=[];for(let Q=0;Q<6;Q++)if(e.bindFramebuffer(i.FRAMEBUFFER,$.__webglFramebuffer[Q]),$.__webglDepthbuffer[Q]===void 0)$.__webglDepthbuffer[Q]=i.createRenderbuffer(),pt($.__webglDepthbuffer[Q],A,!1);else{let X=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,Y=$.__webglDepthbuffer[Q];i.bindRenderbuffer(i.RENDERBUFFER,Y),i.framebufferRenderbuffer(i.FRAMEBUFFER,X,i.RENDERBUFFER,Y)}}else if(e.bindFramebuffer(i.FRAMEBUFFER,$.__webglFramebuffer),$.__webglDepthbuffer===void 0)$.__webglDepthbuffer=i.createRenderbuffer(),pt($.__webglDepthbuffer,A,!1);else{let Q=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,X=$.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,X),i.framebufferRenderbuffer(i.FRAMEBUFFER,Q,i.RENDERBUFFER,X)}e.bindFramebuffer(i.FRAMEBUFFER,null)}function Mt(A,$,F){let Q=n.get(A);$!==void 0&&q(Q.__webglFramebuffer,A,A.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),F!==void 0&&Tt(A)}function Ot(A){let $=A.texture,F=n.get(A),Q=n.get($);A.addEventListener("dispose",S);let X=A.textures,Y=A.isWebGLCubeRenderTarget===!0,xt=X.length>1;if(xt||(Q.__webglTexture===void 0&&(Q.__webglTexture=i.createTexture()),Q.__version=$.version,o.memory.textures++),Y){F.__webglFramebuffer=[];for(let nt=0;nt<6;nt++)if($.mipmaps&&$.mipmaps.length>0){F.__webglFramebuffer[nt]=[];for(let ct=0;ct<$.mipmaps.length;ct++)F.__webglFramebuffer[nt][ct]=i.createFramebuffer()}else F.__webglFramebuffer[nt]=i.createFramebuffer()}else{if($.mipmaps&&$.mipmaps.length>0){F.__webglFramebuffer=[];for(let nt=0;nt<$.mipmaps.length;nt++)F.__webglFramebuffer[nt]=i.createFramebuffer()}else F.__webglFramebuffer=i.createFramebuffer();if(xt)for(let nt=0,ct=X.length;nt<ct;nt++){let Bt=n.get(X[nt]);Bt.__webglTexture===void 0&&(Bt.__webglTexture=i.createTexture(),o.memory.textures++)}if(A.samples>0&&Nt(A)===!1){F.__webglMultisampledFramebuffer=i.createFramebuffer(),F.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,F.__webglMultisampledFramebuffer);for(let nt=0;nt<X.length;nt++){let ct=X[nt];F.__webglColorRenderbuffer[nt]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,F.__webglColorRenderbuffer[nt]);let Bt=r.convert(ct.format,ct.colorSpace),Z=r.convert(ct.type),ht=v(ct.internalFormat,Bt,Z,ct.colorSpace,A.isXRRenderTarget===!0),At=Ut(A);i.renderbufferStorageMultisample(i.RENDERBUFFER,At,ht,A.width,A.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+nt,i.RENDERBUFFER,F.__webglColorRenderbuffer[nt])}i.bindRenderbuffer(i.RENDERBUFFER,null),A.depthBuffer&&(F.__webglDepthRenderbuffer=i.createRenderbuffer(),pt(F.__webglDepthRenderbuffer,A,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(Y){e.bindTexture(i.TEXTURE_CUBE_MAP,Q.__webglTexture),ut(i.TEXTURE_CUBE_MAP,$);for(let nt=0;nt<6;nt++)if($.mipmaps&&$.mipmaps.length>0)for(let ct=0;ct<$.mipmaps.length;ct++)q(F.__webglFramebuffer[nt][ct],A,$,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+nt,ct);else q(F.__webglFramebuffer[nt],A,$,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+nt,0);d($)&&p(i.TEXTURE_CUBE_MAP),e.unbindTexture()}else if(xt){for(let nt=0,ct=X.length;nt<ct;nt++){let Bt=X[nt],Z=n.get(Bt);e.bindTexture(i.TEXTURE_2D,Z.__webglTexture),ut(i.TEXTURE_2D,Bt),q(F.__webglFramebuffer,A,Bt,i.COLOR_ATTACHMENT0+nt,i.TEXTURE_2D,0),d(Bt)&&p(i.TEXTURE_2D)}e.unbindTexture()}else{let nt=i.TEXTURE_2D;if((A.isWebGL3DRenderTarget||A.isWebGLArrayRenderTarget)&&(nt=A.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(nt,Q.__webglTexture),ut(nt,$),$.mipmaps&&$.mipmaps.length>0)for(let ct=0;ct<$.mipmaps.length;ct++)q(F.__webglFramebuffer[ct],A,$,i.COLOR_ATTACHMENT0,nt,ct);else q(F.__webglFramebuffer,A,$,i.COLOR_ATTACHMENT0,nt,0);d($)&&p(nt),e.unbindTexture()}A.depthBuffer&&Tt(A)}function Jt(A){let $=A.textures;for(let F=0,Q=$.length;F<Q;F++){let X=$[F];if(d(X)){let Y=A.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:i.TEXTURE_2D,xt=n.get(X).__webglTexture;e.bindTexture(Y,xt),p(Y),e.unbindTexture()}}}let Lt=[],T=[];function Le(A){if(A.samples>0){if(Nt(A)===!1){let $=A.textures,F=A.width,Q=A.height,X=i.COLOR_BUFFER_BIT,Y=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,xt=n.get(A),nt=$.length>1;if(nt)for(let ct=0;ct<$.length;ct++)e.bindFramebuffer(i.FRAMEBUFFER,xt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ct,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,xt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+ct,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,xt.__webglMultisampledFramebuffer),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,xt.__webglFramebuffer);for(let ct=0;ct<$.length;ct++){if(A.resolveDepthBuffer&&(A.depthBuffer&&(X|=i.DEPTH_BUFFER_BIT),A.stencilBuffer&&A.resolveStencilBuffer&&(X|=i.STENCIL_BUFFER_BIT)),nt){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,xt.__webglColorRenderbuffer[ct]);let Bt=n.get($[ct]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,Bt,0)}i.blitFramebuffer(0,0,F,Q,0,0,F,Q,X,i.NEAREST),j===!0&&(Lt.length=0,T.length=0,Lt.push(i.COLOR_ATTACHMENT0+ct),A.depthBuffer&&A.resolveDepthBuffer===!1&&(Lt.push(Y),T.push(Y),i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,T)),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Lt))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),nt)for(let ct=0;ct<$.length;ct++){e.bindFramebuffer(i.FRAMEBUFFER,xt.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+ct,i.RENDERBUFFER,xt.__webglColorRenderbuffer[ct]);let Bt=n.get($[ct]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,xt.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+ct,i.TEXTURE_2D,Bt,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,xt.__webglMultisampledFramebuffer)}else if(A.depthBuffer&&A.resolveDepthBuffer===!1&&j){let $=A.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[$])}}}function Ut(A){return Math.min(s.maxSamples,A.samples)}function Nt(A){let $=n.get(A);return A.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&$.__useRenderToTexture!==!1}function bt(A){let $=o.render.frame;h.get(A)!==$&&(h.set(A,$),A.update())}function Zt(A,$){let F=A.colorSpace,Q=A.format,X=A.type;return A.isCompressedTexture===!0||A.isVideoTexture===!0||F!==zn&&F!==On&&(Qt.getTransfer(F)===ee?(Q!==sn||X!==Sn)&&console.warn("THREE.WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):console.error("THREE.WebGLTextures: Unsupported texture color space:",F)),$}function wt(A){return typeof HTMLImageElement<"u"&&A instanceof HTMLImageElement?(l.width=A.naturalWidth||A.width,l.height=A.naturalHeight||A.height):typeof VideoFrame<"u"&&A instanceof VideoFrame?(l.width=A.displayWidth,l.height=A.displayHeight):(l.width=A.width,l.height=A.height),l}this.allocateTextureUnit=D,this.resetTextureUnits=y,this.setTexture2D=z,this.setTexture2DArray=H,this.setTexture3D=O,this.setTextureCube=J,this.rebindTextures=Mt,this.setupRenderTarget=Ot,this.updateRenderTargetMipmap=Jt,this.updateMultisampleRenderTarget=Le,this.setupDepthRenderbuffer=Tt,this.setupFrameBufferTexture=q,this.useMultisampledRTT=Nt}function Bp(i,t){function e(n,s=On){let r,o=Qt.getTransfer(s);if(n===Sn)return i.UNSIGNED_BYTE;if(n===qa)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Za)return i.UNSIGNED_SHORT_5_5_5_1;if(n===wl)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Al)return i.BYTE;if(n===El)return i.SHORT;if(n===ps)return i.UNSIGNED_SHORT;if(n===Xa)return i.INT;if(n===ai)return i.UNSIGNED_INT;if(n===hn)return i.FLOAT;if(n===xs)return i.HALF_FLOAT;if(n===Tl)return i.ALPHA;if(n===Cl)return i.RGB;if(n===sn)return i.RGBA;if(n===Il)return i.LUMINANCE;if(n===Rl)return i.LUMINANCE_ALPHA;if(n===Di)return i.DEPTH_COMPONENT;if(n===Gi)return i.DEPTH_STENCIL;if(n===tj)return i.RED;if(n===ej)return i.RED_INTEGER;if(n===Ul)return i.RG;if(n===nj)return i.RG_INTEGER;if(n===ij)return i.RGBA_INTEGER;if(n===Ks||n===Js||n===Xs||n===qs)if(o===ee)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===Ks)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===Js)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===Xs)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===qs)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===Ks)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===Js)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===Xs)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===qs)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===Oo||n===Lo||n===Fo||n===No)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===Oo)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===Lo)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Fo)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===No)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Bo||n===zo||n===Go)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Bo||n===zo)return o===ee?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Go)return o===ee?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC}else return null;if(n===Wo||n===Ho||n===Vo||n===Yo||n===Qo||n===Ko||n===Jo||n===Xo||n===qo||n===Zo||n===ta||n===ea||n===na||n===ia)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Wo)return o===ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===Ho)return o===ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Vo)return o===ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Yo)return o===ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===Qo)return o===ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===Ko)return o===ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===Jo)return o===ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===Xo)return o===ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===qo)return o===ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===Zo)return o===ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===ta)return o===ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===ea)return o===ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===na)return o===ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===ia)return o===ee?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===Zs||n===sa||n===ra)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===Zs)return o===ee?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===sa)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===ra)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===Pl||n===oa||n===aa||n===ja)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===Zs)return r.COMPRESSED_RED_RGTC1_EXT;if(n===oa)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===aa)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===ja)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===zi?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}var ya=class extends Ae{constructor(t=[]){super(),this.isArrayCamera=!0,this.cameras=t}},Ui=class extends Ee{constructor(){super(),this.isGroup=!0,this.type="Group"}},zp={type:"move"},fs=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Ui,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Ui,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new C,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new C),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Ui,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new C,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new C),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,o=null,a=this._targetRay,j=this._grip,l=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(l&&t.hand){o=!0;for(let x of t.hand.values()){let d=e.getJointPose(x,n),p=this._getHandJoint(l,x);d!==null&&(p.matrix.fromArray(d.transform.matrix),p.matrix.decompose(p.position,p.rotation,p.scale),p.matrixWorldNeedsUpdate=!0,p.jointRadius=d.radius),p.visible=d!==null}let h=l.joints["index-finger-tip"],f=l.joints["thumb-tip"],c=h.position.distanceTo(f.position),u=.02,m=.005;l.inputState.pinching&&c>u+m?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!l.inputState.pinching&&c<=u-m&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else j!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(j.matrix.fromArray(r.transform.matrix),j.matrix.decompose(j.position,j.rotation,j.scale),j.matrixWorldNeedsUpdate=!0,r.linearVelocity?(j.hasLinearVelocity=!0,j.linearVelocity.copy(r.linearVelocity)):j.hasLinearVelocity=!1,r.angularVelocity?(j.hasAngularVelocity=!0,j.angularVelocity.copy(r.angularVelocity)):j.hasAngularVelocity=!1));a!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(a.matrix.fromArray(s.transform.matrix),a.matrix.decompose(a.position,a.rotation,a.scale),a.matrixWorldNeedsUpdate=!0,s.linearVelocity?(a.hasLinearVelocity=!0,a.linearVelocity.copy(s.linearVelocity)):a.hasLinearVelocity=!1,s.angularVelocity?(a.hasAngularVelocity=!0,a.angularVelocity.copy(s.angularVelocity)):a.hasAngularVelocity=!1,this.dispatchEvent(zp)))}return a!==null&&(a.visible=s!==null),j!==null&&(j.visible=r!==null),l!==null&&(l.visible=o!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new Ui;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},Gp=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Wp=`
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

}`,ba=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e,n){if(this.texture===null){let s=new Re,r=t.properties.get(s);r.__webglTexture=e.texture,(e.depthNear!=n.depthNear||e.depthFar!=n.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=s}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new We({vertexShader:Gp,fragmentShader:Wp,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new oe(new Bn(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},Aa=class extends Nn{constructor(t,e){super();let n=this,s=null,r=1,o=null,a="local-floor",j=1,l=null,h=null,f=null,c=null,u=null,m=null,x=new ba,d=e.getContextAttributes(),p=null,v=null,g=[],_=[],w=new kt,S=null,M=new Ae;M.layers.enable(1),M.viewport=new ne;let E=new Ae;E.layers.enable(2),E.viewport=new ne;let P=[M,E],k=new ya;k.layers.enable(1),k.layers.enable(2);let y=null,D=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(V){let q=g[V];return q===void 0&&(q=new fs,g[V]=q),q.getTargetRaySpace()},this.getControllerGrip=function(V){let q=g[V];return q===void 0&&(q=new fs,g[V]=q),q.getGripSpace()},this.getHand=function(V){let q=g[V];return q===void 0&&(q=new fs,g[V]=q),q.getHandSpace()};function L(V){let q=_.indexOf(V.inputSource);if(q===-1)return;let pt=g[q];pt!==void 0&&(pt.update(V.inputSource,V.frame,l||o),pt.dispatchEvent({type:V.type,data:V.inputSource}))}function z(){s.removeEventListener("select",L),s.removeEventListener("selectstart",L),s.removeEventListener("selectend",L),s.removeEventListener("squeeze",L),s.removeEventListener("squeezestart",L),s.removeEventListener("squeezeend",L),s.removeEventListener("end",z),s.removeEventListener("inputsourceschange",H);for(let V=0;V<g.length;V++){let q=_[V];q!==null&&(_[V]=null,g[V].disconnect(q))}y=null,D=null,x.reset(),t.setRenderTarget(p),u=null,c=null,f=null,s=null,v=null,Gt.stop(),n.isPresenting=!1,t.setPixelRatio(S),t.setSize(w.width,w.height,!1),n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(V){r=V,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(V){a=V,n.isPresenting===!0&&console.warn("THREE.WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||o},this.setReferenceSpace=function(V){l=V},this.getBaseLayer=function(){return c!==null?c:u},this.getBinding=function(){return f},this.getFrame=function(){return m},this.getSession=function(){return s},this.setSession=async function(V){if(s=V,s!==null){if(p=t.getRenderTarget(),s.addEventListener("select",L),s.addEventListener("selectstart",L),s.addEventListener("selectend",L),s.addEventListener("squeeze",L),s.addEventListener("squeezestart",L),s.addEventListener("squeezeend",L),s.addEventListener("end",z),s.addEventListener("inputsourceschange",H),d.xrCompatible!==!0&&await e.makeXRCompatible(),S=t.getPixelRatio(),t.getSize(w),s.renderState.layers===void 0){let q={antialias:d.antialias,alpha:!0,depth:d.depth,stencil:d.stencil,framebufferScaleFactor:r};u=new XRWebGLLayer(s,e,q),s.updateRenderState({baseLayer:u}),t.setPixelRatio(1),t.setSize(u.framebufferWidth,u.framebufferHeight,!1),v=new yn(u.framebufferWidth,u.framebufferHeight,{format:sn,type:Sn,colorSpace:t.outputColorSpace,stencilBuffer:d.stencil})}else{let q=null,pt=null,lt=null;d.depth&&(lt=d.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,q=d.stencil?Gi:Di,pt=d.stencil?zi:ai);let Tt={colorFormat:e.RGBA8,depthFormat:lt,scaleFactor:r};f=new XRWebGLBinding(s,e),c=f.createProjectionLayer(Tt),s.updateRenderState({layers:[c]}),t.setPixelRatio(1),t.setSize(c.textureWidth,c.textureHeight,!1),v=new yn(c.textureWidth,c.textureHeight,{format:sn,type:Sn,depthTexture:new pr(c.textureWidth,c.textureHeight,pt,void 0,void 0,void 0,void 0,void 0,void 0,q),stencilBuffer:d.stencil,colorSpace:t.outputColorSpace,samples:d.antialias?4:0,resolveDepthBuffer:c.ignoreDepthValues===!1})}v.isXRRenderTarget=!0,this.setFoveation(j),l=null,o=await s.requestReferenceSpace(a),Gt.setContext(s),Gt.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return x.getDepthTexture()};function H(V){for(let q=0;q<V.removed.length;q++){let pt=V.removed[q],lt=_.indexOf(pt);lt>=0&&(_[lt]=null,g[lt].disconnect(pt))}for(let q=0;q<V.added.length;q++){let pt=V.added[q],lt=_.indexOf(pt);if(lt===-1){for(let Mt=0;Mt<g.length;Mt++)if(Mt>=_.length){_.push(pt),lt=Mt;break}else if(_[Mt]===null){_[Mt]=pt,lt=Mt;break}if(lt===-1)break}let Tt=g[lt];Tt&&Tt.connect(pt)}}let O=new C,J=new C;function G(V,q,pt){O.setFromMatrixPosition(q.matrixWorld),J.setFromMatrixPosition(pt.matrixWorld);let lt=O.distanceTo(J),Tt=q.projectionMatrix.elements,Mt=pt.projectionMatrix.elements,Ot=Tt[14]/(Tt[10]-1),Jt=Tt[14]/(Tt[10]+1),Lt=(Tt[9]+1)/Tt[5],T=(Tt[9]-1)/Tt[5],Le=(Tt[8]-1)/Tt[0],Ut=(Mt[8]+1)/Mt[0],Nt=Ot*Le,bt=Ot*Ut,Zt=lt/(-Le+Ut),wt=Zt*-Le;if(q.matrixWorld.decompose(V.position,V.quaternion,V.scale),V.translateX(wt),V.translateZ(Zt),V.matrixWorld.compose(V.position,V.quaternion,V.scale),V.matrixWorldInverse.copy(V.matrixWorld).invert(),Tt[10]===-1)V.projectionMatrix.copy(q.projectionMatrix),V.projectionMatrixInverse.copy(q.projectionMatrixInverse);else{let A=Ot+Zt,$=Jt+Zt,F=Nt-wt,Q=bt+(lt-wt),X=Lt*Jt/$*A,Y=T*Jt/$*A;V.projectionMatrix.makePerspective(F,Q,X,Y,A,$),V.projectionMatrixInverse.copy(V.projectionMatrix).invert()}}function rt(V,q){q===null?V.matrixWorld.copy(V.matrix):V.matrixWorld.multiplyMatrices(q.matrixWorld,V.matrix),V.matrixWorldInverse.copy(V.matrixWorld).invert()}this.updateCamera=function(V){if(s===null)return;let q=V.near,pt=V.far;x.texture!==null&&(x.depthNear>0&&(q=x.depthNear),x.depthFar>0&&(pt=x.depthFar)),k.near=E.near=M.near=q,k.far=E.far=M.far=pt,(y!==k.near||D!==k.far)&&(s.updateRenderState({depthNear:k.near,depthFar:k.far}),y=k.near,D=k.far);let lt=V.parent,Tt=k.cameras;rt(k,lt);for(let Mt=0;Mt<Tt.length;Mt++)rt(Tt[Mt],lt);Tt.length===2?G(k,M,E):k.projectionMatrix.copy(M.projectionMatrix),jt(V,k,lt)};function jt(V,q,pt){pt===null?V.matrix.copy(q.matrixWorld):(V.matrix.copy(pt.matrixWorld),V.matrix.invert(),V.matrix.multiply(q.matrixWorld)),V.matrix.decompose(V.position,V.quaternion,V.scale),V.updateMatrixWorld(!0),V.projectionMatrix.copy(q.projectionMatrix),V.projectionMatrixInverse.copy(q.projectionMatrixInverse),V.isPerspectiveCamera&&(V.fov=ca*2*Math.atan(1/V.projectionMatrix.elements[5]),V.zoom=1)}this.getCamera=function(){return k},this.getFoveation=function(){if(!(c===null&&u===null))return j},this.setFoveation=function(V){j=V,c!==null&&(c.fixedFoveation=V),u!==null&&u.fixedFoveation!==void 0&&(u.fixedFoveation=V)},this.hasDepthSensing=function(){return x.texture!==null},this.getDepthSensingMesh=function(){return x.getMesh(k)};let ut=null;function Dt(V,q){if(h=q.getViewerPose(l||o),m=q,h!==null){let pt=h.views;u!==null&&(t.setRenderTargetFramebuffer(v,u.framebuffer),t.setRenderTarget(v));let lt=!1;pt.length!==k.cameras.length&&(k.cameras.length=0,lt=!0);for(let Mt=0;Mt<pt.length;Mt++){let Ot=pt[Mt],Jt=null;if(u!==null)Jt=u.getViewport(Ot);else{let T=f.getViewSubImage(c,Ot);Jt=T.viewport,Mt===0&&(t.setRenderTargetTextures(v,T.colorTexture,c.ignoreDepthValues?void 0:T.depthStencilTexture),t.setRenderTarget(v))}let Lt=P[Mt];Lt===void 0&&(Lt=new Ae,Lt.layers.enable(Mt),Lt.viewport=new ne,P[Mt]=Lt),Lt.matrix.fromArray(Ot.transform.matrix),Lt.matrix.decompose(Lt.position,Lt.quaternion,Lt.scale),Lt.projectionMatrix.fromArray(Ot.projectionMatrix),Lt.projectionMatrixInverse.copy(Lt.projectionMatrix).invert(),Lt.viewport.set(Jt.x,Jt.y,Jt.width,Jt.height),Mt===0&&(k.matrix.copy(Lt.matrix),k.matrix.decompose(k.position,k.quaternion,k.scale)),lt===!0&&k.cameras.push(Lt)}let Tt=s.enabledFeatures;if(Tt&&Tt.includes("depth-sensing")){let Mt=f.getDepthInformation(pt[0]);Mt&&Mt.isValid&&Mt.texture&&x.init(t,Mt,s.renderState)}}for(let pt=0;pt<g.length;pt++){let lt=_[pt],Tt=g[pt];lt!==null&&Tt!==void 0&&Tt.update(lt,q,l||o)}ut&&ut(V,q),q.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:q}),m=null}let Gt=new Bl;Gt.setAnimationLoop(Dt),this.setAnimationLoop=function(V){ut=V},this.dispose=function(){}}},ti=new Pe,Hp=new zt;function Vp(i,t){function e(d,p){d.matrixAutoUpdate===!0&&d.updateMatrix(),p.value.copy(d.matrix)}function n(d,p){p.color.getRGB(d.fogColor.value,Nl(i)),p.isFog?(d.fogNear.value=p.near,d.fogFar.value=p.far):p.isFogExp2&&(d.fogDensity.value=p.density)}function s(d,p,v,g,_){p.isMeshBasicMaterial||p.isMeshLambertMaterial?r(d,p):p.isMeshToonMaterial?(r(d,p),f(d,p)):p.isMeshPhongMaterial?(r(d,p),h(d,p)):p.isMeshStandardMaterial?(r(d,p),c(d,p),p.isMeshPhysicalMaterial&&u(d,p,_)):p.isMeshMatcapMaterial?(r(d,p),m(d,p)):p.isMeshDepthMaterial?r(d,p):p.isMeshDistanceMaterial?(r(d,p),x(d,p)):p.isMeshNormalMaterial?r(d,p):p.isLineBasicMaterial?(o(d,p),p.isLineDashedMaterial&&a(d,p)):p.isPointsMaterial?j(d,p,v,g):p.isSpriteMaterial?l(d,p):p.isShadowMaterial?(d.color.value.copy(p.color),d.opacity.value=p.opacity):p.isShaderMaterial&&(p.uniformsNeedUpdate=!1)}function r(d,p){d.opacity.value=p.opacity,p.color&&d.diffuse.value.copy(p.color),p.emissive&&d.emissive.value.copy(p.emissive).multiplyScalar(p.emissiveIntensity),p.map&&(d.map.value=p.map,e(p.map,d.mapTransform)),p.alphaMap&&(d.alphaMap.value=p.alphaMap,e(p.alphaMap,d.alphaMapTransform)),p.bumpMap&&(d.bumpMap.value=p.bumpMap,e(p.bumpMap,d.bumpMapTransform),d.bumpScale.value=p.bumpScale,p.side===xe&&(d.bumpScale.value*=-1)),p.normalMap&&(d.normalMap.value=p.normalMap,e(p.normalMap,d.normalMapTransform),d.normalScale.value.copy(p.normalScale),p.side===xe&&d.normalScale.value.negate()),p.displacementMap&&(d.displacementMap.value=p.displacementMap,e(p.displacementMap,d.displacementMapTransform),d.displacementScale.value=p.displacementScale,d.displacementBias.value=p.displacementBias),p.emissiveMap&&(d.emissiveMap.value=p.emissiveMap,e(p.emissiveMap,d.emissiveMapTransform)),p.specularMap&&(d.specularMap.value=p.specularMap,e(p.specularMap,d.specularMapTransform)),p.alphaTest>0&&(d.alphaTest.value=p.alphaTest);let v=t.get(p),g=v.envMap,_=v.envMapRotation;g&&(d.envMap.value=g,ti.copy(_),ti.x*=-1,ti.y*=-1,ti.z*=-1,g.isCubeTexture&&g.isRenderTargetTexture===!1&&(ti.y*=-1,ti.z*=-1),d.envMapRotation.value.setFromMatrix4(Hp.makeRotationFromEuler(ti)),d.flipEnvMap.value=g.isCubeTexture&&g.isRenderTargetTexture===!1?-1:1,d.reflectivity.value=p.reflectivity,d.ior.value=p.ior,d.refractionRatio.value=p.refractionRatio),p.lightMap&&(d.lightMap.value=p.lightMap,d.lightMapIntensity.value=p.lightMapIntensity,e(p.lightMap,d.lightMapTransform)),p.aoMap&&(d.aoMap.value=p.aoMap,d.aoMapIntensity.value=p.aoMapIntensity,e(p.aoMap,d.aoMapTransform))}function o(d,p){d.diffuse.value.copy(p.color),d.opacity.value=p.opacity,p.map&&(d.map.value=p.map,e(p.map,d.mapTransform))}function a(d,p){d.dashSize.value=p.dashSize,d.totalSize.value=p.dashSize+p.gapSize,d.scale.value=p.scale}function j(d,p,v,g){d.diffuse.value.copy(p.color),d.opacity.value=p.opacity,d.size.value=p.size*v,d.scale.value=g*.5,p.map&&(d.map.value=p.map,e(p.map,d.uvTransform)),p.alphaMap&&(d.alphaMap.value=p.alphaMap,e(p.alphaMap,d.alphaMapTransform)),p.alphaTest>0&&(d.alphaTest.value=p.alphaTest)}function l(d,p){d.diffuse.value.copy(p.color),d.opacity.value=p.opacity,d.rotation.value=p.rotation,p.map&&(d.map.value=p.map,e(p.map,d.mapTransform)),p.alphaMap&&(d.alphaMap.value=p.alphaMap,e(p.alphaMap,d.alphaMapTransform)),p.alphaTest>0&&(d.alphaTest.value=p.alphaTest)}function h(d,p){d.specular.value.copy(p.specular),d.shininess.value=Math.max(p.shininess,1e-4)}function f(d,p){p.gradientMap&&(d.gradientMap.value=p.gradientMap)}function c(d,p){d.metalness.value=p.metalness,p.metalnessMap&&(d.metalnessMap.value=p.metalnessMap,e(p.metalnessMap,d.metalnessMapTransform)),d.roughness.value=p.roughness,p.roughnessMap&&(d.roughnessMap.value=p.roughnessMap,e(p.roughnessMap,d.roughnessMapTransform)),p.envMap&&(d.envMapIntensity.value=p.envMapIntensity)}function u(d,p,v){d.ior.value=p.ior,p.sheen>0&&(d.sheenColor.value.copy(p.sheenColor).multiplyScalar(p.sheen),d.sheenRoughness.value=p.sheenRoughness,p.sheenColorMap&&(d.sheenColorMap.value=p.sheenColorMap,e(p.sheenColorMap,d.sheenColorMapTransform)),p.sheenRoughnessMap&&(d.sheenRoughnessMap.value=p.sheenRoughnessMap,e(p.sheenRoughnessMap,d.sheenRoughnessMapTransform))),p.clearcoat>0&&(d.clearcoat.value=p.clearcoat,d.clearcoatRoughness.value=p.clearcoatRoughness,p.clearcoatMap&&(d.clearcoatMap.value=p.clearcoatMap,e(p.clearcoatMap,d.clearcoatMapTransform)),p.clearcoatRoughnessMap&&(d.clearcoatRoughnessMap.value=p.clearcoatRoughnessMap,e(p.clearcoatRoughnessMap,d.clearcoatRoughnessMapTransform)),p.clearcoatNormalMap&&(d.clearcoatNormalMap.value=p.clearcoatNormalMap,e(p.clearcoatNormalMap,d.clearcoatNormalMapTransform),d.clearcoatNormalScale.value.copy(p.clearcoatNormalScale),p.side===xe&&d.clearcoatNormalScale.value.negate())),p.dispersion>0&&(d.dispersion.value=p.dispersion),p.iridescence>0&&(d.iridescence.value=p.iridescence,d.iridescenceIOR.value=p.iridescenceIOR,d.iridescenceThicknessMinimum.value=p.iridescenceThicknessRange[0],d.iridescenceThicknessMaximum.value=p.iridescenceThicknessRange[1],p.iridescenceMap&&(d.iridescenceMap.value=p.iridescenceMap,e(p.iridescenceMap,d.iridescenceMapTransform)),p.iridescenceThicknessMap&&(d.iridescenceThicknessMap.value=p.iridescenceThicknessMap,e(p.iridescenceThicknessMap,d.iridescenceThicknessMapTransform))),p.transmission>0&&(d.transmission.value=p.transmission,d.transmissionSamplerMap.value=v.texture,d.transmissionSamplerSize.value.set(v.width,v.height),p.transmissionMap&&(d.transmissionMap.value=p.transmissionMap,e(p.transmissionMap,d.transmissionMapTransform)),d.thickness.value=p.thickness,p.thicknessMap&&(d.thicknessMap.value=p.thicknessMap,e(p.thicknessMap,d.thicknessMapTransform)),d.attenuationDistance.value=p.attenuationDistance,d.attenuationColor.value.copy(p.attenuationColor)),p.anisotropy>0&&(d.anisotropyVector.value.set(p.anisotropy*Math.cos(p.anisotropyRotation),p.anisotropy*Math.sin(p.anisotropyRotation)),p.anisotropyMap&&(d.anisotropyMap.value=p.anisotropyMap,e(p.anisotropyMap,d.anisotropyMapTransform))),d.specularIntensity.value=p.specularIntensity,d.specularColor.value.copy(p.specularColor),p.specularColorMap&&(d.specularColorMap.value=p.specularColorMap,e(p.specularColorMap,d.specularColorMapTransform)),p.specularIntensityMap&&(d.specularIntensityMap.value=p.specularIntensityMap,e(p.specularIntensityMap,d.specularIntensityMapTransform))}function m(d,p){p.matcap&&(d.matcap.value=p.matcap)}function x(d,p){let v=t.get(p).light;d.referencePosition.value.setFromMatrixPosition(v.matrixWorld),d.nearDistance.value=v.shadow.camera.near,d.farDistance.value=v.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function Yp(i,t,e,n){let s={},r={},o=[],a=i.getParameter(i.MAX_UNIFORM_BUFFER_BINDINGS);function j(v,g){let _=g.program;n.uniformBlockBinding(v,_)}function l(v,g){let _=s[v.id];_===void 0&&(m(v),_=h(v),s[v.id]=_,v.addEventListener("dispose",d));let w=g.program;n.updateUBOMapping(v,w);let S=t.render.frame;r[v.id]!==S&&(c(v),r[v.id]=S)}function h(v){let g=f();v.__bindingPointIndex=g;let _=i.createBuffer(),w=v.__size,S=v.usage;return i.bindBuffer(i.UNIFORM_BUFFER,_),i.bufferData(i.UNIFORM_BUFFER,w,S),i.bindBuffer(i.UNIFORM_BUFFER,null),i.bindBufferBase(i.UNIFORM_BUFFER,g,_),_}function f(){for(let v=0;v<a;v++)if(o.indexOf(v)===-1)return o.push(v),v;return console.error("THREE.WebGLRenderer: Maximum number of simultaneously usable uniforms groups reached."),0}function c(v){let g=s[v.id],_=v.uniforms,w=v.__cache;i.bindBuffer(i.UNIFORM_BUFFER,g);for(let S=0,M=_.length;S<M;S++){let E=Array.isArray(_[S])?_[S]:[_[S]];for(let P=0,k=E.length;P<k;P++){let y=E[P];if(u(y,S,P,w)===!0){let D=y.__offset,L=Array.isArray(y.value)?y.value:[y.value],z=0;for(let H=0;H<L.length;H++){let O=L[H],J=x(O);typeof O=="number"||typeof O=="boolean"?(y.__data[0]=O,i.bufferSubData(i.UNIFORM_BUFFER,D+z,y.__data)):O.isMatrix3?(y.__data[0]=O.elements[0],y.__data[1]=O.elements[1],y.__data[2]=O.elements[2],y.__data[3]=0,y.__data[4]=O.elements[3],y.__data[5]=O.elements[4],y.__data[6]=O.elements[5],y.__data[7]=0,y.__data[8]=O.elements[6],y.__data[9]=O.elements[7],y.__data[10]=O.elements[8],y.__data[11]=0):(O.toArray(y.__data,z),z+=J.storage/Float32Array.BYTES_PER_ELEMENT)}i.bufferSubData(i.UNIFORM_BUFFER,D,y.__data)}}}i.bindBuffer(i.UNIFORM_BUFFER,null)}function u(v,g,_,w){let S=v.value,M=g+"_"+_;if(w[M]===void 0)return typeof S=="number"||typeof S=="boolean"?w[M]=S:w[M]=S.clone(),!0;{let E=w[M];if(typeof S=="number"||typeof S=="boolean"){if(E!==S)return w[M]=S,!0}else if(E.equals(S)===!1)return E.copy(S),!0}return!1}function m(v){let g=v.uniforms,_=0,w=16;for(let M=0,E=g.length;M<E;M++){let P=Array.isArray(g[M])?g[M]:[g[M]];for(let k=0,y=P.length;k<y;k++){let D=P[k],L=Array.isArray(D.value)?D.value:[D.value];for(let z=0,H=L.length;z<H;z++){let O=L[z],J=x(O),G=_%w,rt=G%J.boundary,jt=G+rt;_+=rt,jt!==0&&w-jt<J.storage&&(_+=w-jt),D.__data=new Float32Array(J.storage/Float32Array.BYTES_PER_ELEMENT),D.__offset=_,_+=J.storage}}}let S=_%w;return S>0&&(_+=w-S),v.__size=_,v.__cache={},this}function x(v){let g={boundary:0,storage:0};return typeof v=="number"||typeof v=="boolean"?(g.boundary=4,g.storage=4):v.isVector2?(g.boundary=8,g.storage=8):v.isVector3||v.isColor?(g.boundary=16,g.storage=12):v.isVector4?(g.boundary=16,g.storage=16):v.isMatrix3?(g.boundary=48,g.storage=48):v.isMatrix4?(g.boundary=64,g.storage=64):v.isTexture?console.warn("THREE.WebGLRenderer: Texture samplers can not be part of an uniforms group."):console.warn("THREE.WebGLRenderer: Unsupported uniform value type.",v),g}function d(v){let g=v.target;g.removeEventListener("dispose",d);let _=o.indexOf(g.__bindingPointIndex);o.splice(_,1),i.deleteBuffer(s[g.id]),delete s[g.id],delete r[g.id]}function p(){for(let v in s)i.deleteBuffer(s[v]);o=[],s={},r={}}return{bind:j,update:l,dispose:p}}var mr=class{constructor(t={}){let{canvas:e=Kc(),context:n=null,depth:s=!0,stencil:r=!1,alpha:o=!1,antialias:a=!1,premultipliedAlpha:j=!0,preserveDrawingBuffer:l=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:f=!1}=t;this.isWebGLRenderer=!0;let c;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");c=n.getContextAttributes().alpha}else c=o;let u=new Uint32Array(4),m=new Int32Array(4),x=null,d=null,p=[],v=[];this.domElement=e,this.debug={checkShaderErrors:!0,onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this._outputColorSpace=Ge,this.toneMapping=Fn,this.toneMappingExposure=1;let g=this,_=!1,w=0,S=0,M=null,E=-1,P=null,k=new ne,y=new ne,D=null,L=new yt(0),z=0,H=e.width,O=e.height,J=1,G=null,rt=null,jt=new ne(0,0,H,O),ut=new ne(0,0,H,O),Dt=!1,Gt=new ms,V=!1,q=!1,pt=new zt,lt=new zt,Tt=new C,Mt=new ne,Ot={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},Jt=!1;function Lt(){return M===null?J:1}let T=n;function Le(b,R){return e.getContext(b,R)}try{let b={alpha:!0,depth:s,stencil:r,antialias:a,premultipliedAlpha:j,preserveDrawingBuffer:l,powerPreference:h,failIfMajorPerformanceCaveat:f};if("setAttribute"in e&&e.setAttribute("data-engine","three.js r169"),e.addEventListener("webglcontextlost",K,!1),e.addEventListener("webglcontextrestored",it,!1),e.addEventListener("webglcontextcreationerror",at,!1),T===null){let R="webgl2";if(T=Le(R,b),T===null)throw Le(R)?new Error("Error creating WebGL context with your selected attributes."):new Error("Error creating WebGL context.")}}catch(b){throw console.error("THREE.WebGLRenderer: "+b.message),b}let Ut,Nt,bt,Zt,wt,A,$,F,Q,X,Y,xt,nt,ct,Bt,Z,ht,At,Et,ft,Pt,Ct,qt,I;function ot(){Ut=new ld(T),Ut.init(),Ct=new Bp(T,Ut),Nt=new id(T,Ut,t,Ct),bt=new Lp(T),Nt.reverseDepthBuffer&&bt.buffers.depth.setReversed(!0),Zt=new fd(T),wt=new yp,A=new Np(T,Ut,bt,wt,Nt,Ct,Zt),$=new rd(g),F=new jd(g),Q=new gh(T),qt=new ed(T,Q),X=new cd(T,Q,Zt,qt),Y=new dd(T,X,Q,Zt),Et=new ud(T,Nt,A),Z=new sd(wt),xt=new Sp(g,$,F,Ut,Nt,qt,Z),nt=new Vp(g,wt),ct=new Ap,Bt=new Rp(Ut),At=new td(g,$,F,bt,Y,c,j),ht=new Dp(g,Y,Nt),I=new Yp(T,Zt,Nt,bt),ft=new nd(T,Ut,Zt),Pt=new hd(T,Ut,Zt),Zt.programs=xt.programs,g.capabilities=Nt,g.extensions=Ut,g.properties=wt,g.renderLists=ct,g.shadowMap=ht,g.state=bt,g.info=Zt}ot();let W=new Aa(g,T);this.xr=W,this.getContext=function(){return T},this.getContextAttributes=function(){return T.getContextAttributes()},this.forceContextLoss=function(){let b=Ut.get("WEBGL_lose_context");b&&b.loseContext()},this.forceContextRestore=function(){let b=Ut.get("WEBGL_lose_context");b&&b.restoreContext()},this.getPixelRatio=function(){return J},this.setPixelRatio=function(b){b!==void 0&&(J=b,this.setSize(H,O,!1))},this.getSize=function(b){return b.set(H,O)},this.setSize=function(b,R,N=!0){if(W.isPresenting){console.warn("THREE.WebGLRenderer: Can't change size while VR device is presenting.");return}H=b,O=R,e.width=Math.floor(b*J),e.height=Math.floor(R*J),N===!0&&(e.style.width=b+"px",e.style.height=R+"px"),this.setViewport(0,0,b,R)},this.getDrawingBufferSize=function(b){return b.set(H*J,O*J).floor()},this.setDrawingBufferSize=function(b,R,N){H=b,O=R,J=N,e.width=Math.floor(b*N),e.height=Math.floor(R*N),this.setViewport(0,0,b,R)},this.getCurrentViewport=function(b){return b.copy(k)},this.getViewport=function(b){return b.copy(jt)},this.setViewport=function(b,R,N,B){b.isVector4?jt.set(b.x,b.y,b.z,b.w):jt.set(b,R,N,B),bt.viewport(k.copy(jt).multiplyScalar(J).round())},this.getScissor=function(b){return b.copy(ut)},this.setScissor=function(b,R,N,B){b.isVector4?ut.set(b.x,b.y,b.z,b.w):ut.set(b,R,N,B),bt.scissor(y.copy(ut).multiplyScalar(J).round())},this.getScissorTest=function(){return Dt},this.setScissorTest=function(b){bt.setScissorTest(Dt=b)},this.setOpaqueSort=function(b){G=b},this.setTransparentSort=function(b){rt=b},this.getClearColor=function(b){return b.copy(At.getClearColor())},this.setClearColor=function(){At.setClearColor.apply(At,arguments)},this.getClearAlpha=function(){return At.getClearAlpha()},this.setClearAlpha=function(){At.setClearAlpha.apply(At,arguments)},this.clear=function(b=!0,R=!0,N=!0){let B=0;if(b){let U=!1;if(M!==null){let tt=M.texture.format;U=tt===ij||tt===nj||tt===ej}if(U){let tt=M.texture.type,st=tt===Sn||tt===ai||tt===ps||tt===zi||tt===qa||tt===Za,dt=At.getClearColor(),mt=At.getClearAlpha(),$t=dt.r,St=dt.g,_t=dt.b;st?(u[0]=$t,u[1]=St,u[2]=_t,u[3]=mt,T.clearBufferuiv(T.COLOR,0,u)):(m[0]=$t,m[1]=St,m[2]=_t,m[3]=mt,T.clearBufferiv(T.COLOR,0,m))}else B|=T.COLOR_BUFFER_BIT}R&&(B|=T.DEPTH_BUFFER_BIT,T.clearDepth(this.capabilities.reverseDepthBuffer?0:1)),N&&(B|=T.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),T.clear(B)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.dispose=function(){e.removeEventListener("webglcontextlost",K,!1),e.removeEventListener("webglcontextrestored",it,!1),e.removeEventListener("webglcontextcreationerror",at,!1),ct.dispose(),Bt.dispose(),wt.dispose(),$.dispose(),F.dispose(),Y.dispose(),qt.dispose(),I.dispose(),xt.dispose(),W.dispose(),W.removeEventListener("sessionstart",pj),W.removeEventListener("sessionend",mj),Qn.stop()};function K(b){b.preventDefault(),console.log("THREE.WebGLRenderer: Context Lost."),_=!0}function it(){console.log("THREE.WebGLRenderer: Context Restored."),_=!1;let b=Zt.autoReset,R=ht.enabled,N=ht.autoUpdate,B=ht.needsUpdate,U=ht.type;ot(),Zt.autoReset=b,ht.enabled=R,ht.autoUpdate=N,ht.needsUpdate=B,ht.type=U}function at(b){console.error("THREE.WebGLRenderer: A WebGL context could not be created. Reason: ",b.statusMessage)}function Ft(b){let R=b.target;R.removeEventListener("dispose",Ft),je(R)}function je(b){we(b),wt.remove(b)}function we(b){let R=wt.get(b).programs;R!==void 0&&(R.forEach(function(N){xt.releaseProgram(N)}),b.isShaderMaterial&&xt.releaseShaderCache(b))}this.renderBufferDirect=function(b,R,N,B,U,tt){R===null&&(R=Ot);let st=U.isMesh&&U.matrixWorld.determinant()<0,dt=rc(b,R,N,B,U);bt.setMaterial(B,st);let mt=N.index,$t=1;if(B.wireframe===!0){if(mt=X.getWireframeAttribute(N),mt===void 0)return;$t=2}let St=N.drawRange,_t=N.attributes.position,Kt=St.start*$t,te=(St.start+St.count)*$t;tt!==null&&(Kt=Math.max(Kt,tt.start*$t),te=Math.min(te,(tt.start+tt.count)*$t)),mt!==null?(Kt=Math.max(Kt,0),te=Math.min(te,mt.count)):_t!=null&&(Kt=Math.max(Kt,0),te=Math.min(te,_t.count));let se=te-Kt;if(se<0||se===1/0)return;qt.setup(U,B,dt,N,mt);let Fe,Vt=ft;if(mt!==null&&(Fe=Q.get(mt),Vt=Pt,Vt.setIndex(Fe)),U.isMesh)B.wireframe===!0?(bt.setLineWidth(B.wireframeLinewidth*Lt()),Vt.setMode(T.LINES)):Vt.setMode(T.TRIANGLES);else if(U.isLine){let vt=B.linewidth;vt===void 0&&(vt=1),bt.setLineWidth(vt*Lt()),U.isLineSegments?Vt.setMode(T.LINES):U.isLineLoop?Vt.setMode(T.LINE_LOOP):Vt.setMode(T.LINE_STRIP)}else U.isPoints?Vt.setMode(T.POINTS):U.isSprite&&Vt.setMode(T.TRIANGLES);if(U.isBatchedMesh)if(U._multiDrawInstances!==null)Vt.renderMultiDrawInstances(U._multiDrawStarts,U._multiDrawCounts,U._multiDrawCount,U._multiDrawInstances);else if(Ut.get("WEBGL_multi_draw"))Vt.renderMultiDraw(U._multiDrawStarts,U._multiDrawCounts,U._multiDrawCount);else{let vt=U._multiDrawStarts,ke=U._multiDrawCounts,Yt=U._multiDrawCount,qe=mt?Q.get(mt).bytesPerElement:1,ki=wt.get(B).currentProgram.getUniforms();for(let Ne=0;Ne<Yt;Ne++)ki.setValue(T,"_gl_DrawID",Ne),Vt.render(vt[Ne]/qe,ke[Ne])}else if(U.isInstancedMesh)Vt.renderInstances(Kt,se,U.count);else if(N.isInstancedBufferGeometry){let vt=N._maxInstanceCount!==void 0?N._maxInstanceCount:1/0,ke=Math.min(N.instanceCount,vt);Vt.renderInstances(Kt,se,ke)}else Vt.render(Kt,se)};function Wt(b,R,N){b.transparent===!0&&b.side===$e&&b.forceSinglePass===!1?(b.side=xe,b.needsUpdate=!0,Ss(b,R,N),b.side=Mn,b.needsUpdate=!0,Ss(b,R,N),b.side=$e):Ss(b,R,N)}this.compile=function(b,R,N=null){N===null&&(N=b),d=Bt.get(N),d.init(R),v.push(d),N.traverseVisible(function(U){U.isLight&&U.layers.test(R.layers)&&(d.pushLight(U),U.castShadow&&d.pushShadow(U))}),b!==N&&b.traverseVisible(function(U){U.isLight&&U.layers.test(R.layers)&&(d.pushLight(U),U.castShadow&&d.pushShadow(U))}),d.setupLights();let B=new Set;return b.traverse(function(U){if(!(U.isMesh||U.isPoints||U.isLine||U.isSprite))return;let tt=U.material;if(tt)if(Array.isArray(tt))for(let st=0;st<tt.length;st++){let dt=tt[st];Wt(dt,N,U),B.add(dt)}else Wt(tt,N,U),B.add(tt)}),v.pop(),d=null,B},this.compileAsync=function(b,R,N=null){let B=this.compile(b,R,N);return new Promise(U=>{function tt(){if(B.forEach(function(st){wt.get(st).currentProgram.isReady()&&B.delete(st)}),B.size===0){U(b);return}setTimeout(tt,10)}Ut.get("KHR_parallel_shader_compile")!==null?tt():setTimeout(tt,10)})};let Te=null;function dn(b){Te&&Te(b)}function pj(){Qn.stop()}function mj(){Qn.start()}let Qn=new Bl;Qn.setAnimationLoop(dn),typeof self<"u"&&Qn.setContext(self),this.setAnimationLoop=function(b){Te=b,W.setAnimationLoop(b),b===null?Qn.stop():Qn.start()},W.addEventListener("sessionstart",pj),W.addEventListener("sessionend",mj),this.render=function(b,R){if(R!==void 0&&R.isCamera!==!0){console.error("THREE.WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(_===!0)return;if(b.matrixWorldAutoUpdate===!0&&b.updateMatrixWorld(),R.parent===null&&R.matrixWorldAutoUpdate===!0&&R.updateMatrixWorld(),W.enabled===!0&&W.isPresenting===!0&&(W.cameraAutoUpdate===!0&&W.updateCamera(R),R=W.getCamera()),b.isScene===!0&&b.onBeforeRender(g,b,R,M),d=Bt.get(b,v.length),d.init(R),v.push(d),lt.multiplyMatrices(R.projectionMatrix,R.matrixWorldInverse),Gt.setFromProjectionMatrix(lt),q=this.localClippingEnabled,V=Z.init(this.clippingPlanes,q),x=ct.get(b,p.length),x.init(),p.push(x),W.enabled===!0&&W.isPresenting===!0){let tt=g.xr.getDepthSensingMesh();tt!==null&&Lr(tt,R,-1/0,g.sortObjects)}Lr(b,R,0,g.sortObjects),x.finish(),g.sortObjects===!0&&x.sort(G,rt),Jt=W.enabled===!1||W.isPresenting===!1||W.hasDepthSensing()===!1,Jt&&At.addToRenderList(x,b),this.info.render.frame++,V===!0&&Z.beginShadows();let N=d.state.shadowsArray;ht.render(N,b,R),V===!0&&Z.endShadows(),this.info.autoReset===!0&&this.info.reset();let B=x.opaque,U=x.transmissive;if(d.setupLights(),R.isArrayCamera){let tt=R.cameras;if(U.length>0)for(let st=0,dt=tt.length;st<dt;st++){let mt=tt[st];gj(B,U,b,mt)}Jt&&At.render(b);for(let st=0,dt=tt.length;st<dt;st++){let mt=tt[st];kj(x,b,mt,mt.viewport)}}else U.length>0&&gj(B,U,b,R),Jt&&At.render(b),kj(x,b,R);M!==null&&(A.updateMultisampleRenderTarget(M),A.updateRenderTargetMipmap(M)),b.isScene===!0&&b.onAfterRender(g,b,R),qt.resetDefaultState(),E=-1,P=null,v.pop(),v.length>0?(d=v[v.length-1],V===!0&&Z.setGlobalState(g.clippingPlanes,d.state.camera)):d=null,p.pop(),p.length>0?x=p[p.length-1]:x=null};function Lr(b,R,N,B){if(b.visible===!1)return;if(b.layers.test(R.layers)){if(b.isGroup)N=b.renderOrder;else if(b.isLOD)b.autoUpdate===!0&&b.update(R);else if(b.isLight)d.pushLight(b),b.castShadow&&d.pushShadow(b);else if(b.isSprite){if(!b.frustumCulled||Gt.intersectsSprite(b)){B&&Mt.setFromMatrixPosition(b.matrixWorld).applyMatrix4(lt);let st=Y.update(b),dt=b.material;dt.visible&&x.push(b,st,dt,N,Mt.z,null)}}else if((b.isMesh||b.isLine||b.isPoints)&&(!b.frustumCulled||Gt.intersectsObject(b))){let st=Y.update(b),dt=b.material;if(B&&(b.boundingSphere!==void 0?(b.boundingSphere===null&&b.computeBoundingSphere(),Mt.copy(b.boundingSphere.center)):(st.boundingSphere===null&&st.computeBoundingSphere(),Mt.copy(st.boundingSphere.center)),Mt.applyMatrix4(b.matrixWorld).applyMatrix4(lt)),Array.isArray(dt)){let mt=st.groups;for(let $t=0,St=mt.length;$t<St;$t++){let _t=mt[$t],Kt=dt[_t.materialIndex];Kt&&Kt.visible&&x.push(b,st,Kt,N,Mt.z,_t)}}else dt.visible&&x.push(b,st,dt,N,Mt.z,null)}}let tt=b.children;for(let st=0,dt=tt.length;st<dt;st++)Lr(tt[st],R,N,B)}function kj(b,R,N,B){let U=b.opaque,tt=b.transmissive,st=b.transparent;d.setupLightsView(N),V===!0&&Z.setGlobalState(g.clippingPlanes,N),B&&bt.viewport(k.copy(B)),U.length>0&&Ms(U,R,N),tt.length>0&&Ms(tt,R,N),st.length>0&&Ms(st,R,N),bt.buffers.depth.setTest(!0),bt.buffers.depth.setMask(!0),bt.buffers.color.setMask(!0),bt.setPolygonOffset(!1)}function gj(b,R,N,B){if((N.isScene===!0?N.overrideMaterial:null)!==null)return;d.state.transmissionRenderTarget[B.id]===void 0&&(d.state.transmissionRenderTarget[B.id]=new yn(1,1,{generateMipmaps:!0,type:Ut.has("EXT_color_buffer_half_float")||Ut.has("EXT_color_buffer_float")?xs:Sn,minFilter:oi,samples:4,stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,colorSpace:Qt.workingColorSpace}));let tt=d.state.transmissionRenderTarget[B.id],st=B.viewport||k;tt.setSize(st.z,st.w);let dt=g.getRenderTarget();g.setRenderTarget(tt),g.getClearColor(L),z=g.getClearAlpha(),z<1&&g.setClearColor(16777215,.5),g.clear(),Jt&&At.render(N);let mt=g.toneMapping;g.toneMapping=Fn;let $t=B.viewport;if(B.viewport!==void 0&&(B.viewport=void 0),d.setupLightsView(B),V===!0&&Z.setGlobalState(g.clippingPlanes,B),Ms(b,N,B),A.updateMultisampleRenderTarget(tt),A.updateRenderTargetMipmap(tt),Ut.has("WEBGL_multisampled_render_to_texture")===!1){let St=!1;for(let _t=0,Kt=R.length;_t<Kt;_t++){let te=R[_t],se=te.object,Fe=te.geometry,Vt=te.material,vt=te.group;if(Vt.side===$e&&se.layers.test(B.layers)){let ke=Vt.side;Vt.side=xe,Vt.needsUpdate=!0,xj(se,N,B,Fe,Vt,vt),Vt.side=ke,Vt.needsUpdate=!0,St=!0}}St===!0&&(A.updateMultisampleRenderTarget(tt),A.updateRenderTargetMipmap(tt))}g.setRenderTarget(dt),g.setClearColor(L,z),$t!==void 0&&(B.viewport=$t),g.toneMapping=mt}function Ms(b,R,N){let B=R.isScene===!0?R.overrideMaterial:null;for(let U=0,tt=b.length;U<tt;U++){let st=b[U],dt=st.object,mt=st.geometry,$t=B===null?st.material:B,St=st.group;dt.layers.test(N.layers)&&xj(dt,R,N,mt,$t,St)}}function xj(b,R,N,B,U,tt){b.onBeforeRender(g,R,N,B,U,tt),b.modelViewMatrix.multiplyMatrices(N.matrixWorldInverse,b.matrixWorld),b.normalMatrix.getNormalMatrix(b.modelViewMatrix),U.onBeforeRender(g,R,N,B,b,tt),U.transparent===!0&&U.side===$e&&U.forceSinglePass===!1?(U.side=xe,U.needsUpdate=!0,g.renderBufferDirect(N,R,B,U,b,tt),U.side=Mn,U.needsUpdate=!0,g.renderBufferDirect(N,R,B,U,b,tt),U.side=$e):g.renderBufferDirect(N,R,B,U,b,tt),b.onAfterRender(g,R,N,B,U,tt)}function Ss(b,R,N){R.isScene!==!0&&(R=Ot);let B=wt.get(b),U=d.state.lights,tt=d.state.shadowsArray,st=U.state.version,dt=xt.getParameters(b,U.state,tt,R,N),mt=xt.getProgramCacheKey(dt),$t=B.programs;B.environment=b.isMeshStandardMaterial?R.environment:null,B.fog=R.fog,B.envMap=(b.isMeshStandardMaterial?F:$).get(b.envMap||B.environment),B.envMapRotation=B.environment!==null&&b.envMap===null?R.environmentRotation:b.envMapRotation,$t===void 0&&(b.addEventListener("dispose",Ft),$t=new Map,B.programs=$t);let St=$t.get(mt);if(St!==void 0){if(B.currentProgram===St&&B.lightsStateVersion===st)return vj(b,dt),St}else dt.uniforms=xt.getUniforms(b),b.onBeforeCompile(dt,g),St=xt.acquireProgram(dt,mt),$t.set(mt,St),B.uniforms=dt.uniforms;let _t=B.uniforms;return(!b.isShaderMaterial&&!b.isRawShaderMaterial||b.clipping===!0)&&(_t.clippingPlanes=Z.uniform),vj(b,dt),B.needsLights=ac(b),B.lightsStateVersion=st,B.needsLights&&(_t.ambientLightColor.value=U.state.ambient,_t.lightProbe.value=U.state.probe,_t.directionalLights.value=U.state.directional,_t.directionalLightShadows.value=U.state.directionalShadow,_t.spotLights.value=U.state.spot,_t.spotLightShadows.value=U.state.spotShadow,_t.rectAreaLights.value=U.state.rectArea,_t.ltc_1.value=U.state.rectAreaLTC1,_t.ltc_2.value=U.state.rectAreaLTC2,_t.pointLights.value=U.state.point,_t.pointLightShadows.value=U.state.pointShadow,_t.hemisphereLights.value=U.state.hemi,_t.directionalShadowMap.value=U.state.directionalShadowMap,_t.directionalShadowMatrix.value=U.state.directionalShadowMatrix,_t.spotShadowMap.value=U.state.spotShadowMap,_t.spotLightMatrix.value=U.state.spotLightMatrix,_t.spotLightMap.value=U.state.spotLightMap,_t.pointShadowMap.value=U.state.pointShadowMap,_t.pointShadowMatrix.value=U.state.pointShadowMatrix),B.currentProgram=St,B.uniformsList=null,St}function _j(b){if(b.uniformsList===null){let R=b.currentProgram.getUniforms();b.uniformsList=Li.seqWithValue(R.seq,b.uniforms)}return b.uniformsList}function vj(b,R){let N=wt.get(b);N.outputColorSpace=R.outputColorSpace,N.batching=R.batching,N.batchingColor=R.batchingColor,N.instancing=R.instancing,N.instancingColor=R.instancingColor,N.instancingMorph=R.instancingMorph,N.skinning=R.skinning,N.morphTargets=R.morphTargets,N.morphNormals=R.morphNormals,N.morphColors=R.morphColors,N.morphTargetsCount=R.morphTargetsCount,N.numClippingPlanes=R.numClippingPlanes,N.numIntersection=R.numClipIntersection,N.vertexAlphas=R.vertexAlphas,N.vertexTangents=R.vertexTangents,N.toneMapping=R.toneMapping}function rc(b,R,N,B,U){R.isScene!==!0&&(R=Ot),A.resetTextureUnits();let tt=R.fog,st=B.isMeshStandardMaterial?R.environment:null,dt=M===null?g.outputColorSpace:M.isXRRenderTarget===!0?M.texture.colorSpace:zn,mt=(B.isMeshStandardMaterial?F:$).get(B.envMap||st),$t=B.vertexColors===!0&&!!N.attributes.color&&N.attributes.color.itemSize===4,St=!!N.attributes.tangent&&(!!B.normalMap||B.anisotropy>0),_t=!!N.morphAttributes.position,Kt=!!N.morphAttributes.normal,te=!!N.morphAttributes.color,se=Fn;B.toneMapped&&(M===null||M.isXRRenderTarget===!0)&&(se=g.toneMapping);let Fe=N.morphAttributes.position||N.morphAttributes.normal||N.morphAttributes.color,Vt=Fe!==void 0?Fe.length:0,vt=wt.get(B),ke=d.state.lights;if(V===!0&&(q===!0||b!==P)){let Ve=b===P&&B.id===E;Z.setState(B,b,Ve)}let Yt=!1;B.version===vt.__version?(vt.needsLights&&vt.lightsStateVersion!==ke.state.version||vt.outputColorSpace!==dt||U.isBatchedMesh&&vt.batching===!1||!U.isBatchedMesh&&vt.batching===!0||U.isBatchedMesh&&vt.batchingColor===!0&&U.colorTexture===null||U.isBatchedMesh&&vt.batchingColor===!1&&U.colorTexture!==null||U.isInstancedMesh&&vt.instancing===!1||!U.isInstancedMesh&&vt.instancing===!0||U.isSkinnedMesh&&vt.skinning===!1||!U.isSkinnedMesh&&vt.skinning===!0||U.isInstancedMesh&&vt.instancingColor===!0&&U.instanceColor===null||U.isInstancedMesh&&vt.instancingColor===!1&&U.instanceColor!==null||U.isInstancedMesh&&vt.instancingMorph===!0&&U.morphTexture===null||U.isInstancedMesh&&vt.instancingMorph===!1&&U.morphTexture!==null||vt.envMap!==mt||B.fog===!0&&vt.fog!==tt||vt.numClippingPlanes!==void 0&&(vt.numClippingPlanes!==Z.numPlanes||vt.numIntersection!==Z.numIntersection)||vt.vertexAlphas!==$t||vt.vertexTangents!==St||vt.morphTargets!==_t||vt.morphNormals!==Kt||vt.morphColors!==te||vt.toneMapping!==se||vt.morphTargetsCount!==Vt)&&(Yt=!0):(Yt=!0,vt.__version=B.version);let qe=vt.currentProgram;Yt===!0&&(qe=Ss(B,R,U));let ki=!1,Ne=!1,Fr=!1,re=qe.getUniforms(),Tn=vt.uniforms;if(bt.useProgram(qe.program)&&(ki=!0,Ne=!0,Fr=!0),B.id!==E&&(E=B.id,Ne=!0),ki||P!==b){Nt.reverseDepthBuffer?(pt.copy(b.projectionMatrix),Xc(pt),qc(pt),re.setValue(T,"projectionMatrix",pt)):re.setValue(T,"projectionMatrix",b.projectionMatrix),re.setValue(T,"viewMatrix",b.matrixWorldInverse);let Ve=re.map.cameraPosition;Ve!==void 0&&Ve.setValue(T,Tt.setFromMatrixPosition(b.matrixWorld)),Nt.logarithmicDepthBuffer&&re.setValue(T,"logDepthBufFC",2/(Math.log(b.far+1)/Math.LN2)),(B.isMeshPhongMaterial||B.isMeshToonMaterial||B.isMeshLambertMaterial||B.isMeshBasicMaterial||B.isMeshStandardMaterial||B.isShaderMaterial)&&re.setValue(T,"isOrthographic",b.isOrthographicCamera===!0),P!==b&&(P=b,Ne=!0,Fr=!0)}if(U.isSkinnedMesh){re.setOptional(T,U,"bindMatrix"),re.setOptional(T,U,"bindMatrixInverse");let Ve=U.skeleton;Ve&&(Ve.boneTexture===null&&Ve.computeBoneTexture(),re.setValue(T,"boneTexture",Ve.boneTexture,A))}U.isBatchedMesh&&(re.setOptional(T,U,"batchingTexture"),re.setValue(T,"batchingTexture",U._matricesTexture,A),re.setOptional(T,U,"batchingIdTexture"),re.setValue(T,"batchingIdTexture",U._indirectTexture,A),re.setOptional(T,U,"batchingColorTexture"),U._colorsTexture!==null&&re.setValue(T,"batchingColorTexture",U._colorsTexture,A));let Nr=N.morphAttributes;if((Nr.position!==void 0||Nr.normal!==void 0||Nr.color!==void 0)&&Et.update(U,N,qe),(Ne||vt.receiveShadow!==U.receiveShadow)&&(vt.receiveShadow=U.receiveShadow,re.setValue(T,"receiveShadow",U.receiveShadow)),B.isMeshGouraudMaterial&&B.envMap!==null&&(Tn.envMap.value=mt,Tn.flipEnvMap.value=mt.isCubeTexture&&mt.isRenderTargetTexture===!1?-1:1),B.isMeshStandardMaterial&&B.envMap===null&&R.environment!==null&&(Tn.envMapIntensity.value=R.environmentIntensity),Ne&&(re.setValue(T,"toneMappingExposure",g.toneMappingExposure),vt.needsLights&&oc(Tn,Fr),tt&&B.fog===!0&&nt.refreshFogUniforms(Tn,tt),nt.refreshMaterialUniforms(Tn,B,J,O,d.state.transmissionRenderTarget[b.id]),Li.upload(T,_j(vt),Tn,A)),B.isShaderMaterial&&B.uniformsNeedUpdate===!0&&(Li.upload(T,_j(vt),Tn,A),B.uniformsNeedUpdate=!1),B.isSpriteMaterial&&re.setValue(T,"center",U.center),re.setValue(T,"modelViewMatrix",U.modelViewMatrix),re.setValue(T,"normalMatrix",U.normalMatrix),re.setValue(T,"modelMatrix",U.matrixWorld),B.isShaderMaterial||B.isRawShaderMaterial){let Ve=B.uniformsGroups;for(let Br=0,jc=Ve.length;Br<jc;Br++){let $j=Ve[Br];I.update($j,qe),I.bind($j,qe)}}return qe}function oc(b,R){b.ambientLightColor.needsUpdate=R,b.lightProbe.needsUpdate=R,b.directionalLights.needsUpdate=R,b.directionalLightShadows.needsUpdate=R,b.pointLights.needsUpdate=R,b.pointLightShadows.needsUpdate=R,b.spotLights.needsUpdate=R,b.spotLightShadows.needsUpdate=R,b.rectAreaLights.needsUpdate=R,b.hemisphereLights.needsUpdate=R}function ac(b){return b.isMeshLambertMaterial||b.isMeshToonMaterial||b.isMeshPhongMaterial||b.isMeshStandardMaterial||b.isShadowMaterial||b.isShaderMaterial&&b.lights===!0}this.getActiveCubeFace=function(){return w},this.getActiveMipmapLevel=function(){return S},this.getRenderTarget=function(){return M},this.setRenderTargetTextures=function(b,R,N){wt.get(b.texture).__webglTexture=R,wt.get(b.depthTexture).__webglTexture=N;let B=wt.get(b);B.__hasExternalTextures=!0,B.__autoAllocateDepthBuffer=N===void 0,B.__autoAllocateDepthBuffer||Ut.has("WEBGL_multisampled_render_to_texture")===!0&&(console.warn("THREE.WebGLRenderer: Render-to-texture extension was disabled because an external texture was provided"),B.__useRenderToTexture=!1)},this.setRenderTargetFramebuffer=function(b,R){let N=wt.get(b);N.__webglFramebuffer=R,N.__useDefaultFramebuffer=R===void 0},this.setRenderTarget=function(b,R=0,N=0){M=b,w=R,S=N;let B=!0,U=null,tt=!1,st=!1;if(b){let mt=wt.get(b);if(mt.__useDefaultFramebuffer!==void 0)bt.bindFramebuffer(T.FRAMEBUFFER,null),B=!1;else if(mt.__webglFramebuffer===void 0)A.setupRenderTarget(b);else if(mt.__hasExternalTextures)A.rebindTextures(b,wt.get(b.texture).__webglTexture,wt.get(b.depthTexture).__webglTexture);else if(b.depthBuffer){let _t=b.depthTexture;if(mt.__boundDepthTexture!==_t){if(_t!==null&&wt.has(_t)&&(b.width!==_t.image.width||b.height!==_t.image.height))throw new Error("WebGLRenderTarget: Attached DepthTexture is initialized to the incorrect size.");A.setupDepthRenderbuffer(b)}}let $t=b.texture;($t.isData3DTexture||$t.isDataArrayTexture||$t.isCompressedArrayTexture)&&(st=!0);let St=wt.get(b).__webglFramebuffer;b.isWebGLCubeRenderTarget?(Array.isArray(St[R])?U=St[R][N]:U=St[R],tt=!0):b.samples>0&&A.useMultisampledRTT(b)===!1?U=wt.get(b).__webglMultisampledFramebuffer:Array.isArray(St)?U=St[N]:U=St,k.copy(b.viewport),y.copy(b.scissor),D=b.scissorTest}else k.copy(jt).multiplyScalar(J).floor(),y.copy(ut).multiplyScalar(J).floor(),D=Dt;if(bt.bindFramebuffer(T.FRAMEBUFFER,U)&&B&&bt.drawBuffers(b,U),bt.viewport(k),bt.scissor(y),bt.setScissorTest(D),tt){let mt=wt.get(b.texture);T.framebufferTexture2D(T.FRAMEBUFFER,T.COLOR_ATTACHMENT0,T.TEXTURE_CUBE_MAP_POSITIVE_X+R,mt.__webglTexture,N)}else if(st){let mt=wt.get(b.texture),$t=R||0;T.framebufferTextureLayer(T.FRAMEBUFFER,T.COLOR_ATTACHMENT0,mt.__webglTexture,N||0,$t)}E=-1},this.readRenderTargetPixels=function(b,R,N,B,U,tt,st){if(!(b&&b.isWebGLRenderTarget)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let dt=wt.get(b).__webglFramebuffer;if(b.isWebGLCubeRenderTarget&&st!==void 0&&(dt=dt[st]),dt){bt.bindFramebuffer(T.FRAMEBUFFER,dt);try{let mt=b.texture,$t=mt.format,St=mt.type;if(!Nt.textureFormatReadable($t)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(!Nt.textureTypeReadable(St)){console.error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}R>=0&&R<=b.width-B&&N>=0&&N<=b.height-U&&T.readPixels(R,N,B,U,Ct.convert($t),Ct.convert(St),tt)}finally{let mt=M!==null?wt.get(M).__webglFramebuffer:null;bt.bindFramebuffer(T.FRAMEBUFFER,mt)}}},this.readRenderTargetPixelsAsync=async function(b,R,N,B,U,tt,st){if(!(b&&b.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let dt=wt.get(b).__webglFramebuffer;if(b.isWebGLCubeRenderTarget&&st!==void 0&&(dt=dt[st]),dt){let mt=b.texture,$t=mt.format,St=mt.type;if(!Nt.textureFormatReadable($t))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(!Nt.textureTypeReadable(St))throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");if(R>=0&&R<=b.width-B&&N>=0&&N<=b.height-U){bt.bindFramebuffer(T.FRAMEBUFFER,dt);let _t=T.createBuffer();T.bindBuffer(T.PIXEL_PACK_BUFFER,_t),T.bufferData(T.PIXEL_PACK_BUFFER,tt.byteLength,T.STREAM_READ),T.readPixels(R,N,B,U,Ct.convert($t),Ct.convert(St),0);let Kt=M!==null?wt.get(M).__webglFramebuffer:null;bt.bindFramebuffer(T.FRAMEBUFFER,Kt);let te=T.fenceSync(T.SYNC_GPU_COMMANDS_COMPLETE,0);return T.flush(),await Jc(T,te,4),T.bindBuffer(T.PIXEL_PACK_BUFFER,_t),T.getBufferSubData(T.PIXEL_PACK_BUFFER,0,tt),T.deleteBuffer(_t),T.deleteSync(te),tt}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")}},this.copyFramebufferToTexture=function(b,R=null,N=0){b.isTexture!==!0&&(tr("WebGLRenderer: copyFramebufferToTexture function signature has changed."),R=arguments[0]||null,b=arguments[1]);let B=Math.pow(2,-N),U=Math.floor(b.image.width*B),tt=Math.floor(b.image.height*B),st=R!==null?R.x:0,dt=R!==null?R.y:0;A.setTexture2D(b,0),T.copyTexSubImage2D(T.TEXTURE_2D,N,0,0,st,dt,U,tt),bt.unbindTexture()},this.copyTextureToTexture=function(b,R,N=null,B=null,U=0){b.isTexture!==!0&&(tr("WebGLRenderer: copyTextureToTexture function signature has changed."),B=arguments[0]||null,b=arguments[1],R=arguments[2],U=arguments[3]||0,N=null);let tt,st,dt,mt,$t,St;N!==null?(tt=N.max.x-N.min.x,st=N.max.y-N.min.y,dt=N.min.x,mt=N.min.y):(tt=b.image.width,st=b.image.height,dt=0,mt=0),B!==null?($t=B.x,St=B.y):($t=0,St=0);let _t=Ct.convert(R.format),Kt=Ct.convert(R.type);A.setTexture2D(R,0),T.pixelStorei(T.UNPACK_FLIP_Y_WEBGL,R.flipY),T.pixelStorei(T.UNPACK_PREMULTIPLY_ALPHA_WEBGL,R.premultiplyAlpha),T.pixelStorei(T.UNPACK_ALIGNMENT,R.unpackAlignment);let te=T.getParameter(T.UNPACK_ROW_LENGTH),se=T.getParameter(T.UNPACK_IMAGE_HEIGHT),Fe=T.getParameter(T.UNPACK_SKIP_PIXELS),Vt=T.getParameter(T.UNPACK_SKIP_ROWS),vt=T.getParameter(T.UNPACK_SKIP_IMAGES),ke=b.isCompressedTexture?b.mipmaps[U]:b.image;T.pixelStorei(T.UNPACK_ROW_LENGTH,ke.width),T.pixelStorei(T.UNPACK_IMAGE_HEIGHT,ke.height),T.pixelStorei(T.UNPACK_SKIP_PIXELS,dt),T.pixelStorei(T.UNPACK_SKIP_ROWS,mt),b.isDataTexture?T.texSubImage2D(T.TEXTURE_2D,U,$t,St,tt,st,_t,Kt,ke.data):b.isCompressedTexture?T.compressedTexSubImage2D(T.TEXTURE_2D,U,$t,St,ke.width,ke.height,_t,ke.data):T.texSubImage2D(T.TEXTURE_2D,U,$t,St,tt,st,_t,Kt,ke),T.pixelStorei(T.UNPACK_ROW_LENGTH,te),T.pixelStorei(T.UNPACK_IMAGE_HEIGHT,se),T.pixelStorei(T.UNPACK_SKIP_PIXELS,Fe),T.pixelStorei(T.UNPACK_SKIP_ROWS,Vt),T.pixelStorei(T.UNPACK_SKIP_IMAGES,vt),U===0&&R.generateMipmaps&&T.generateMipmap(T.TEXTURE_2D),bt.unbindTexture()},this.copyTextureToTexture3D=function(b,R,N=null,B=null,U=0){b.isTexture!==!0&&(tr("WebGLRenderer: copyTextureToTexture3D function signature has changed."),N=arguments[0]||null,B=arguments[1]||null,b=arguments[2],R=arguments[3],U=arguments[4]||0);let tt,st,dt,mt,$t,St,_t,Kt,te,se=b.isCompressedTexture?b.mipmaps[U]:b.image;N!==null?(tt=N.max.x-N.min.x,st=N.max.y-N.min.y,dt=N.max.z-N.min.z,mt=N.min.x,$t=N.min.y,St=N.min.z):(tt=se.width,st=se.height,dt=se.depth,mt=0,$t=0,St=0),B!==null?(_t=B.x,Kt=B.y,te=B.z):(_t=0,Kt=0,te=0);let Fe=Ct.convert(R.format),Vt=Ct.convert(R.type),vt;if(R.isData3DTexture)A.setTexture3D(R,0),vt=T.TEXTURE_3D;else if(R.isDataArrayTexture||R.isCompressedArrayTexture)A.setTexture2DArray(R,0),vt=T.TEXTURE_2D_ARRAY;else{console.warn("THREE.WebGLRenderer.copyTextureToTexture3D: only supports THREE.DataTexture3D and THREE.DataTexture2DArray.");return}T.pixelStorei(T.UNPACK_FLIP_Y_WEBGL,R.flipY),T.pixelStorei(T.UNPACK_PREMULTIPLY_ALPHA_WEBGL,R.premultiplyAlpha),T.pixelStorei(T.UNPACK_ALIGNMENT,R.unpackAlignment);let ke=T.getParameter(T.UNPACK_ROW_LENGTH),Yt=T.getParameter(T.UNPACK_IMAGE_HEIGHT),qe=T.getParameter(T.UNPACK_SKIP_PIXELS),ki=T.getParameter(T.UNPACK_SKIP_ROWS),Ne=T.getParameter(T.UNPACK_SKIP_IMAGES);T.pixelStorei(T.UNPACK_ROW_LENGTH,se.width),T.pixelStorei(T.UNPACK_IMAGE_HEIGHT,se.height),T.pixelStorei(T.UNPACK_SKIP_PIXELS,mt),T.pixelStorei(T.UNPACK_SKIP_ROWS,$t),T.pixelStorei(T.UNPACK_SKIP_IMAGES,St),b.isDataTexture||b.isData3DTexture?T.texSubImage3D(vt,U,_t,Kt,te,tt,st,dt,Fe,Vt,se.data):R.isCompressedArrayTexture?T.compressedTexSubImage3D(vt,U,_t,Kt,te,tt,st,dt,Fe,se.data):T.texSubImage3D(vt,U,_t,Kt,te,tt,st,dt,Fe,Vt,se),T.pixelStorei(T.UNPACK_ROW_LENGTH,ke),T.pixelStorei(T.UNPACK_IMAGE_HEIGHT,Yt),T.pixelStorei(T.UNPACK_SKIP_PIXELS,qe),T.pixelStorei(T.UNPACK_SKIP_ROWS,ki),T.pixelStorei(T.UNPACK_SKIP_IMAGES,Ne),U===0&&R.generateMipmaps&&T.generateMipmap(vt),bt.unbindTexture()},this.initRenderTarget=function(b){wt.get(b).__webglFramebuffer===void 0&&A.setupRenderTarget(b)},this.initTexture=function(b){b.isCubeTexture?A.setTextureCube(b,0):b.isData3DTexture?A.setTexture3D(b,0):b.isDataArrayTexture||b.isCompressedArrayTexture?A.setTexture2DArray(b,0):A.setTexture2D(b,0),bt.unbindTexture()},this.resetState=function(){w=0,S=0,M=null,bt.reset(),qt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return $n}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=t===sj?"display-p3":"srgb",e.unpackColorSpace=Qt.workingColorSpace===Er?"display-p3":"srgb"}};var Yi=class extends Ee{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new Pe,this.environmentIntensity=1,this.environmentRotation=new Pe,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),t.background!==null&&(this.background=t.background.clone()),t.environment!==null&&(this.environment=t.environment.clone()),t.fog!==null&&(this.fog=t.fog.clone()),this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),t.overrideMaterial!==null&&(this.overrideMaterial=t.overrideMaterial.clone()),this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),this.backgroundBlurriness>0&&(e.object.backgroundBlurriness=this.backgroundBlurriness),this.backgroundIntensity!==1&&(e.object.backgroundIntensity=this.backgroundIntensity),e.object.backgroundRotation=this.backgroundRotation.toArray(),this.environmentIntensity!==1&&(e.object.environmentIntensity=this.environmentIntensity),e.object.environmentRotation=this.environmentRotation.toArray(),e}};var Ea=class extends Re{constructor(t=null,e=1,n=1,s,r,o,a,j,l=Ie,h=Ie,f,c){super(null,o,a,j,l,h,s,r,f,c),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var kr=class extends Ht{constructor(t,e,n,s=1){super(t,e,n),this.isInstancedBufferAttribute=!0,this.meshPerAttribute=s}copy(t){return super.copy(t),this.meshPerAttribute=t.meshPerAttribute,this}toJSON(){let t=super.toJSON();return t.meshPerAttribute=this.meshPerAttribute,t.isInstancedBufferAttribute=!0,t}},Ii=new zt,xl=new zt,Vs=[],_l=new bn,Qp=new zt,ls=new oe,cs=new ji,An=class extends oe{constructor(t,e,n){super(t,e),this.isInstancedMesh=!0,this.instanceMatrix=new kr(new Float32Array(n*16),16),this.instanceColor=null,this.morphTexture=null,this.count=n,this.boundingBox=null,this.boundingSphere=null;for(let s=0;s<n;s++)this.setMatrixAt(s,Qp)}computeBoundingBox(){let t=this.geometry,e=this.count;this.boundingBox===null&&(this.boundingBox=new bn),t.boundingBox===null&&t.computeBoundingBox(),this.boundingBox.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Ii),_l.copy(t.boundingBox).applyMatrix4(Ii),this.boundingBox.union(_l)}computeBoundingSphere(){let t=this.geometry,e=this.count;this.boundingSphere===null&&(this.boundingSphere=new ji),t.boundingSphere===null&&t.computeBoundingSphere(),this.boundingSphere.makeEmpty();for(let n=0;n<e;n++)this.getMatrixAt(n,Ii),cs.copy(t.boundingSphere).applyMatrix4(Ii),this.boundingSphere.union(cs)}copy(t,e){return super.copy(t,e),this.instanceMatrix.copy(t.instanceMatrix),t.morphTexture!==null&&(this.morphTexture=t.morphTexture.clone()),t.instanceColor!==null&&(this.instanceColor=t.instanceColor.clone()),this.count=t.count,t.boundingBox!==null&&(this.boundingBox=t.boundingBox.clone()),t.boundingSphere!==null&&(this.boundingSphere=t.boundingSphere.clone()),this}getColorAt(t,e){e.fromArray(this.instanceColor.array,t*3)}getMatrixAt(t,e){e.fromArray(this.instanceMatrix.array,t*16)}getMorphAt(t,e){let n=e.morphTargetInfluences,s=this.morphTexture.source.data.data,r=n.length+1,o=t*r+1;for(let a=0;a<n.length;a++)n[a]=s[o+a]}raycast(t,e){let n=this.matrixWorld,s=this.count;if(ls.geometry=this.geometry,ls.material=this.material,ls.material!==void 0&&(this.boundingSphere===null&&this.computeBoundingSphere(),cs.copy(this.boundingSphere),cs.applyMatrix4(n),t.ray.intersectsSphere(cs)!==!1))for(let r=0;r<s;r++){this.getMatrixAt(r,Ii),xl.multiplyMatrices(n,Ii),ls.matrixWorld=xl,ls.raycast(t,Vs);for(let o=0,a=Vs.length;o<a;o++){let j=Vs[o];j.instanceId=r,j.object=this,e.push(j)}Vs.length=0}}setColorAt(t,e){this.instanceColor===null&&(this.instanceColor=new kr(new Float32Array(this.instanceMatrix.count*3).fill(1),3)),e.toArray(this.instanceColor.array,t*3)}setMatrixAt(t,e){e.toArray(this.instanceMatrix.array,t*16)}setMorphAt(t,e){let n=e.morphTargetInfluences,s=n.length+1;this.morphTexture===null&&(this.morphTexture=new Ea(new Float32Array(s*this.count),s,this.count,tj,hn));let r=this.morphTexture.source.data.data,o=0;for(let l=0;l<n.length;l++)o+=n[l];let a=this.geometry.morphTargetsRelative?1:1-o,j=s*t;r[j]=a,r.set(n,j+1)}updateMorphTargets(){}dispose(){return this.dispatchEvent({type:"dispose"}),this.morphTexture!==null&&(this.morphTexture.dispose(),this.morphTexture=null),this}};var ks=class extends Re{constructor(t,e,n,s,r,o,a,j,l){super(t,e,n,s,r,o,a,j,l),this.isCanvasTexture=!0,this.needsUpdate=!0}},rn=class{constructor(){this.type="Curve",this.arcLengthDivisions=200}getPoint(){return console.warn("THREE.Curve: .getPoint() not implemented."),null}getPointAt(t,e){let n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],n,s=this.getPoint(0),r=0;e.push(0);for(let o=1;o<=t;o++)n=this.getPoint(o/t),r+=n.distanceTo(s),e.push(r),s=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e){let n=this.getLengths(),s=0,r=n.length,o;e?o=e:o=t*n[r-1];let a=0,j=r-1,l;for(;a<=j;)if(s=Math.floor(a+(j-a)/2),l=n[s]-o,l<0)a=s+1;else if(l>0)j=s-1;else{j=s;break}if(s=j,n[s]===o)return s/(r-1);let h=n[s],c=n[s+1]-h,u=(o-h)/c;return(s+u)/(r-1)}getTangent(t,e){let s=t-1e-4,r=t+1e-4;s<0&&(s=0),r>1&&(r=1);let o=this.getPoint(s),a=this.getPoint(r),j=e||(o.isVector2?new kt:new C);return j.copy(a).sub(o).normalize(),j}getTangentAt(t,e){let n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e){let n=new C,s=[],r=[],o=[],a=new C,j=new zt;for(let u=0;u<=t;u++){let m=u/t;s[u]=this.getTangentAt(m,new C)}r[0]=new C,o[0]=new C;let l=Number.MAX_VALUE,h=Math.abs(s[0].x),f=Math.abs(s[0].y),c=Math.abs(s[0].z);h<=l&&(l=h,n.set(1,0,0)),f<=l&&(l=f,n.set(0,1,0)),c<=l&&n.set(0,0,1),a.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],a),o[0].crossVectors(s[0],r[0]);for(let u=1;u<=t;u++){if(r[u]=r[u-1].clone(),o[u]=o[u-1].clone(),a.crossVectors(s[u-1],s[u]),a.length()>Number.EPSILON){a.normalize();let m=Math.acos(ge(s[u-1].dot(s[u]),-1,1));r[u].applyMatrix4(j.makeRotationAxis(a,m))}o[u].crossVectors(s[u],r[u])}if(e===!0){let u=Math.acos(ge(r[0].dot(r[t]),-1,1));u/=t,s[0].dot(a.crossVectors(r[0],r[t]))>0&&(u=-u);for(let m=1;m<=t;m++)r[m].applyMatrix4(j.makeRotationAxis(s[m],u*m)),o[m].crossVectors(s[m],r[m])}return{tangents:s,normals:r,binormals:o}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}toJSON(){let t={metadata:{version:4.6,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this}},gr=class extends rn{constructor(t=0,e=0,n=1,s=1,r=0,o=Math.PI*2,a=!1,j=0){super(),this.isEllipseCurve=!0,this.type="EllipseCurve",this.aX=t,this.aY=e,this.xRadius=n,this.yRadius=s,this.aStartAngle=r,this.aEndAngle=o,this.aClockwise=a,this.aRotation=j}getPoint(t,e=new kt){let n=e,s=Math.PI*2,r=this.aEndAngle-this.aStartAngle,o=Math.abs(r)<Number.EPSILON;for(;r<0;)r+=s;for(;r>s;)r-=s;r<Number.EPSILON&&(o?r=0:r=s),this.aClockwise===!0&&!o&&(r===s?r=-s:r=r-s);let a=this.aStartAngle+t*r,j=this.aX+this.xRadius*Math.cos(a),l=this.aY+this.yRadius*Math.sin(a);if(this.aRotation!==0){let h=Math.cos(this.aRotation),f=Math.sin(this.aRotation),c=j-this.aX,u=l-this.aY;j=c*h-u*f+this.aX,l=c*f+u*h+this.aY}return n.set(j,l)}copy(t){return super.copy(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}toJSON(){let t=super.toJSON();return t.aX=this.aX,t.aY=this.aY,t.xRadius=this.xRadius,t.yRadius=this.yRadius,t.aStartAngle=this.aStartAngle,t.aEndAngle=this.aEndAngle,t.aClockwise=this.aClockwise,t.aRotation=this.aRotation,t}fromJSON(t){return super.fromJSON(t),this.aX=t.aX,this.aY=t.aY,this.xRadius=t.xRadius,this.yRadius=t.yRadius,this.aStartAngle=t.aStartAngle,this.aEndAngle=t.aEndAngle,this.aClockwise=t.aClockwise,this.aRotation=t.aRotation,this}},wa=class extends gr{constructor(t,e,n,s,r,o){super(t,e,n,n,s,r,o),this.isArcCurve=!0,this.type="ArcCurve"}};function oj(){let i=0,t=0,e=0,n=0;function s(r,o,a,j){i=r,t=a,e=-3*r+3*o-2*a-j,n=2*r-2*o+a+j}return{initCatmullRom:function(r,o,a,j,l){s(o,a,l*(a-r),l*(j-o))},initNonuniformCatmullRom:function(r,o,a,j,l,h,f){let c=(o-r)/l-(a-r)/(l+h)+(a-o)/h,u=(a-o)/h-(j-o)/(h+f)+(j-a)/f;c*=h,u*=h,s(o,a,c,u)},calc:function(r){let o=r*r,a=o*r;return i+t*r+e*o+n*a}}}var Ys=new C,_o=new oj,vo=new oj,$o=new oj,gs=class extends rn{constructor(t=[],e=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=s}getPoint(t,e=new C){let n=e,s=this.points,r=s.length,o=(r-(this.closed?0:1))*t,a=Math.floor(o),j=o-a;this.closed?a+=a>0?0:(Math.floor(Math.abs(a)/r)+1)*r:j===0&&a===r-1&&(a=r-2,j=1);let l,h;this.closed||a>0?l=s[(a-1)%r]:(Ys.subVectors(s[0],s[1]).add(s[0]),l=Ys);let f=s[a%r],c=s[(a+1)%r];if(this.closed||a+2<r?h=s[(a+2)%r]:(Ys.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=Ys),this.curveType==="centripetal"||this.curveType==="chordal"){let u=this.curveType==="chordal"?.5:.25,m=Math.pow(l.distanceToSquared(f),u),x=Math.pow(f.distanceToSquared(c),u),d=Math.pow(c.distanceToSquared(h),u);x<1e-4&&(x=1),m<1e-4&&(m=x),d<1e-4&&(d=x),_o.initNonuniformCatmullRom(l.x,f.x,c.x,h.x,m,x,d),vo.initNonuniformCatmullRom(l.y,f.y,c.y,h.y,m,x,d),$o.initNonuniformCatmullRom(l.z,f.z,c.z,h.z,m,x,d)}else this.curveType==="catmullrom"&&(_o.initCatmullRom(l.x,f.x,c.x,h.x,this.tension),vo.initCatmullRom(l.y,f.y,c.y,h.y,this.tension),$o.initCatmullRom(l.z,f.z,c.z,h.z,this.tension));return n.set(_o.calc(j),vo.calc(j),$o.calc(j)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(new C().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};function vl(i,t,e,n,s){let r=(n-t)*.5,o=(s-e)*.5,a=i*i,j=i*a;return(2*e-2*n+r+o)*j+(-3*e+3*n-2*r-o)*a+r*i+e}function Kp(i,t){let e=1-i;return e*e*t}function Jp(i,t){return 2*(1-i)*i*t}function Xp(i,t){return i*i*t}function us(i,t,e,n){return Kp(i,t)+Jp(i,e)+Xp(i,n)}function qp(i,t){let e=1-i;return e*e*e*t}function Zp(i,t){let e=1-i;return 3*e*e*i*t}function tm(i,t){return 3*(1-i)*i*i*t}function em(i,t){return i*i*i*t}function ds(i,t,e,n,s){return qp(i,t)+Zp(i,e)+tm(i,n)+em(i,s)}var Ta=class extends rn{constructor(t=new kt,e=new kt,n=new kt,s=new kt){super(),this.isCubicBezierCurve=!0,this.type="CubicBezierCurve",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new kt){let n=e,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(ds(t,s.x,r.x,o.x,a.x),ds(t,s.y,r.y,o.y,a.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},Ca=class extends rn{constructor(t=new C,e=new C,n=new C,s=new C){super(),this.isCubicBezierCurve3=!0,this.type="CubicBezierCurve3",this.v0=t,this.v1=e,this.v2=n,this.v3=s}getPoint(t,e=new C){let n=e,s=this.v0,r=this.v1,o=this.v2,a=this.v3;return n.set(ds(t,s.x,r.x,o.x,a.x),ds(t,s.y,r.y,o.y,a.y),ds(t,s.z,r.z,o.z,a.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this.v3.copy(t.v3),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t.v3=this.v3.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this.v3.fromArray(t.v3),this}},Ia=class extends rn{constructor(t=new kt,e=new kt){super(),this.isLineCurve=!0,this.type="LineCurve",this.v1=t,this.v2=e}getPoint(t,e=new kt){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new kt){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Ra=class extends rn{constructor(t=new C,e=new C){super(),this.isLineCurve3=!0,this.type="LineCurve3",this.v1=t,this.v2=e}getPoint(t,e=new C){let n=e;return t===1?n.copy(this.v2):(n.copy(this.v2).sub(this.v1),n.multiplyScalar(t).add(this.v1)),n}getPointAt(t,e){return this.getPoint(t,e)}getTangent(t,e=new C){return e.subVectors(this.v2,this.v1).normalize()}getTangentAt(t,e){return this.getTangent(t,e)}copy(t){return super.copy(t),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Ua=class extends rn{constructor(t=new kt,e=new kt,n=new kt){super(),this.isQuadraticBezierCurve=!0,this.type="QuadraticBezierCurve",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new kt){let n=e,s=this.v0,r=this.v1,o=this.v2;return n.set(us(t,s.x,r.x,o.x),us(t,s.y,r.y,o.y)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},xr=class extends rn{constructor(t=new C,e=new C,n=new C){super(),this.isQuadraticBezierCurve3=!0,this.type="QuadraticBezierCurve3",this.v0=t,this.v1=e,this.v2=n}getPoint(t,e=new C){let n=e,s=this.v0,r=this.v1,o=this.v2;return n.set(us(t,s.x,r.x,o.x),us(t,s.y,r.y,o.y),us(t,s.z,r.z,o.z)),n}copy(t){return super.copy(t),this.v0.copy(t.v0),this.v1.copy(t.v1),this.v2.copy(t.v2),this}toJSON(){let t=super.toJSON();return t.v0=this.v0.toArray(),t.v1=this.v1.toArray(),t.v2=this.v2.toArray(),t}fromJSON(t){return super.fromJSON(t),this.v0.fromArray(t.v0),this.v1.fromArray(t.v1),this.v2.fromArray(t.v2),this}},Pa=class extends rn{constructor(t=[]){super(),this.isSplineCurve=!0,this.type="SplineCurve",this.points=t}getPoint(t,e=new kt){let n=e,s=this.points,r=(s.length-1)*t,o=Math.floor(r),a=r-o,j=s[o===0?o:o-1],l=s[o],h=s[o>s.length-2?s.length-1:o+1],f=s[o>s.length-3?s.length-1:o+2];return n.set(vl(a,j.x,l.x,h.x,f.x),vl(a,j.y,l.y,h.y,f.y)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(s.clone())}return this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let s=this.points[e];t.points.push(s.toArray())}return t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(new kt().fromArray(s))}return this}},nm=Object.freeze({__proto__:null,ArcCurve:wa,CatmullRomCurve3:gs,CubicBezierCurve:Ta,CubicBezierCurve3:Ca,EllipseCurve:gr,LineCurve:Ia,LineCurve3:Ra,QuadraticBezierCurve:Ua,QuadraticBezierCurve3:xr,SplineCurve:Pa});var _r=class i extends ae{constructor(t=[new kt(0,-.5),new kt(.5,0),new kt(0,.5)],e=12,n=0,s=Math.PI*2){super(),this.type="LatheGeometry",this.parameters={points:t,segments:e,phiStart:n,phiLength:s},e=Math.floor(e),s=ge(s,0,Math.PI*2);let r=[],o=[],a=[],j=[],l=[],h=1/e,f=new C,c=new kt,u=new C,m=new C,x=new C,d=0,p=0;for(let v=0;v<=t.length-1;v++)switch(v){case 0:d=t[v+1].x-t[v].x,p=t[v+1].y-t[v].y,u.x=p*1,u.y=-d,u.z=p*0,x.copy(u),u.normalize(),j.push(u.x,u.y,u.z);break;case t.length-1:j.push(x.x,x.y,x.z);break;default:d=t[v+1].x-t[v].x,p=t[v+1].y-t[v].y,u.x=p*1,u.y=-d,u.z=p*0,m.copy(u),u.x+=x.x,u.y+=x.y,u.z+=x.z,u.normalize(),j.push(u.x,u.y,u.z),x.copy(m)}for(let v=0;v<=e;v++){let g=n+v*h*s,_=Math.sin(g),w=Math.cos(g);for(let S=0;S<=t.length-1;S++){f.x=t[S].x*_,f.y=t[S].y,f.z=t[S].x*w,o.push(f.x,f.y,f.z),c.x=v/e,c.y=S/(t.length-1),a.push(c.x,c.y);let M=j[3*S+0]*_,E=j[3*S+1],P=j[3*S+0]*w;l.push(M,E,P)}}for(let v=0;v<e;v++)for(let g=0;g<t.length-1;g++){let _=g+v*t.length,w=_,S=_+t.length,M=_+t.length+1,E=_+1;r.push(w,S,E),r.push(M,E,S)}this.setIndex(r),this.setAttribute("position",new Xt(o,3)),this.setAttribute("uv",new Xt(a,2)),this.setAttribute("normal",new Xt(l,3))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.points,t.segments,t.phiStart,t.phiLength)}};var vr=class i extends ae{constructor(t=1,e=32,n=0,s=Math.PI*2){super(),this.type="CircleGeometry",this.parameters={radius:t,segments:e,thetaStart:n,thetaLength:s},e=Math.max(3,e);let r=[],o=[],a=[],j=[],l=new C,h=new kt;o.push(0,0,0),a.push(0,0,1),j.push(.5,.5);for(let f=0,c=3;f<=e;f++,c+=3){let u=n+f/e*s;l.x=t*Math.cos(u),l.y=t*Math.sin(u),o.push(l.x,l.y,l.z),a.push(0,0,1),h.x=(o[c]/t+1)/2,h.y=(o[c+1]/t+1)/2,j.push(h.x,h.y)}for(let f=1;f<=e;f++)r.push(f,f+1,0);this.setIndex(r),this.setAttribute("position",new Xt(o,3)),this.setAttribute("normal",new Xt(a,3)),this.setAttribute("uv",new Xt(j,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.segments,t.thetaStart,t.thetaLength)}},hi=class i extends ae{constructor(t=1,e=1,n=1,s=32,r=1,o=!1,a=0,j=Math.PI*2){super(),this.type="CylinderGeometry",this.parameters={radiusTop:t,radiusBottom:e,height:n,radialSegments:s,heightSegments:r,openEnded:o,thetaStart:a,thetaLength:j};let l=this;s=Math.floor(s),r=Math.floor(r);let h=[],f=[],c=[],u=[],m=0,x=[],d=n/2,p=0;v(),o===!1&&(t>0&&g(!0),e>0&&g(!1)),this.setIndex(h),this.setAttribute("position",new Xt(f,3)),this.setAttribute("normal",new Xt(c,3)),this.setAttribute("uv",new Xt(u,2));function v(){let _=new C,w=new C,S=0,M=(e-t)/n;for(let E=0;E<=r;E++){let P=[],k=E/r,y=k*(e-t)+t;for(let D=0;D<=s;D++){let L=D/s,z=L*j+a,H=Math.sin(z),O=Math.cos(z);w.x=y*H,w.y=-k*n+d,w.z=y*O,f.push(w.x,w.y,w.z),_.set(H,M,O).normalize(),c.push(_.x,_.y,_.z),u.push(L,1-k),P.push(m++)}x.push(P)}for(let E=0;E<s;E++)for(let P=0;P<r;P++){let k=x[P][E],y=x[P+1][E],D=x[P+1][E+1],L=x[P][E+1];t>0&&(h.push(k,y,L),S+=3),e>0&&(h.push(y,D,L),S+=3)}l.addGroup(p,S,0),p+=S}function g(_){let w=m,S=new kt,M=new C,E=0,P=_===!0?t:e,k=_===!0?1:-1;for(let D=1;D<=s;D++)f.push(0,d*k,0),c.push(0,k,0),u.push(.5,.5),m++;let y=m;for(let D=0;D<=s;D++){let z=D/s*j+a,H=Math.cos(z),O=Math.sin(z);M.x=P*O,M.y=d*k,M.z=P*H,f.push(M.x,M.y,M.z),c.push(0,k,0),S.x=H*.5+.5,S.y=O*.5*k+.5,u.push(S.x,S.y),m++}for(let D=0;D<s;D++){let L=w+D,z=y+D;_===!0?h.push(z,z+1,L):h.push(z+1,z,L),E+=3}l.addGroup(p,E,_===!0?1:2),p+=E}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radiusTop,t.radiusBottom,t.height,t.radialSegments,t.heightSegments,t.openEnded,t.thetaStart,t.thetaLength)}};var Da=class i extends ae{constructor(t=[],e=[],n=1,s=0){super(),this.type="PolyhedronGeometry",this.parameters={vertices:t,indices:e,radius:n,detail:s};let r=[],o=[];a(s),l(n),h(),this.setAttribute("position",new Xt(r,3)),this.setAttribute("normal",new Xt(r.slice(),3)),this.setAttribute("uv",new Xt(o,2)),s===0?this.computeVertexNormals():this.normalizeNormals();function a(v){let g=new C,_=new C,w=new C;for(let S=0;S<e.length;S+=3)u(e[S+0],g),u(e[S+1],_),u(e[S+2],w),j(g,_,w,v)}function j(v,g,_,w){let S=w+1,M=[];for(let E=0;E<=S;E++){M[E]=[];let P=v.clone().lerp(_,E/S),k=g.clone().lerp(_,E/S),y=S-E;for(let D=0;D<=y;D++)D===0&&E===S?M[E][D]=P:M[E][D]=P.clone().lerp(k,D/y)}for(let E=0;E<S;E++)for(let P=0;P<2*(S-E)-1;P++){let k=Math.floor(P/2);P%2===0?(c(M[E][k+1]),c(M[E+1][k]),c(M[E][k])):(c(M[E][k+1]),c(M[E+1][k+1]),c(M[E+1][k]))}}function l(v){let g=new C;for(let _=0;_<r.length;_+=3)g.x=r[_+0],g.y=r[_+1],g.z=r[_+2],g.normalize().multiplyScalar(v),r[_+0]=g.x,r[_+1]=g.y,r[_+2]=g.z}function h(){let v=new C;for(let g=0;g<r.length;g+=3){v.x=r[g+0],v.y=r[g+1],v.z=r[g+2];let _=d(v)/2/Math.PI+.5,w=p(v)/Math.PI+.5;o.push(_,1-w)}m(),f()}function f(){for(let v=0;v<o.length;v+=6){let g=o[v+0],_=o[v+2],w=o[v+4],S=Math.max(g,_,w),M=Math.min(g,_,w);S>.9&&M<.1&&(g<.2&&(o[v+0]+=1),_<.2&&(o[v+2]+=1),w<.2&&(o[v+4]+=1))}}function c(v){r.push(v.x,v.y,v.z)}function u(v,g){let _=v*3;g.x=t[_+0],g.y=t[_+1],g.z=t[_+2]}function m(){let v=new C,g=new C,_=new C,w=new C,S=new kt,M=new kt,E=new kt;for(let P=0,k=0;P<r.length;P+=9,k+=6){v.set(r[P+0],r[P+1],r[P+2]),g.set(r[P+3],r[P+4],r[P+5]),_.set(r[P+6],r[P+7],r[P+8]),S.set(o[k+0],o[k+1]),M.set(o[k+2],o[k+3]),E.set(o[k+4],o[k+5]),w.copy(v).add(g).add(_).divideScalar(3);let y=d(w);x(S,k+0,v,y),x(M,k+2,g,y),x(E,k+4,_,y)}}function x(v,g,_,w){w<0&&v.x===1&&(o[g]=v.x-1),_.x===0&&_.z===0&&(o[g]=w/2/Math.PI+.5)}function d(v){return Math.atan2(v.z,-v.x)}function p(v){return Math.atan2(-v.y,Math.sqrt(v.x*v.x+v.z*v.z))}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.vertices,t.indices,t.radius,t.details)}};var Qi=class i extends Da{constructor(t=1,e=0){let n=(1+Math.sqrt(5))/2,s=[-1,n,0,1,n,0,-1,-n,0,1,-n,0,0,-1,n,0,1,n,0,-1,-n,0,1,-n,n,0,-1,n,0,1,-n,0,-1,-n,0,1],r=[0,11,5,0,5,1,0,1,7,0,7,10,0,10,11,1,5,9,5,11,4,11,10,2,10,7,6,7,1,8,3,9,4,3,4,2,3,2,6,3,6,8,3,8,9,4,9,5,2,4,11,6,2,10,8,6,7,9,8,1];super(s,r,t,e),this.type="IcosahedronGeometry",this.parameters={radius:t,detail:e}}static fromJSON(t){return new i(t.radius,t.detail)}};var Me=class i extends ae{constructor(t=1,e=32,n=16,s=0,r=Math.PI*2,o=0,a=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:s,phiLength:r,thetaStart:o,thetaLength:a},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));let j=Math.min(o+a,Math.PI),l=0,h=[],f=new C,c=new C,u=[],m=[],x=[],d=[];for(let p=0;p<=n;p++){let v=[],g=p/n,_=0;p===0&&o===0?_=.5/e:p===n&&j===Math.PI&&(_=-.5/e);for(let w=0;w<=e;w++){let S=w/e;f.x=-t*Math.cos(s+S*r)*Math.sin(o+g*a),f.y=t*Math.cos(o+g*a),f.z=t*Math.sin(s+S*r)*Math.sin(o+g*a),m.push(f.x,f.y,f.z),c.copy(f).normalize(),x.push(c.x,c.y,c.z),d.push(S+_,1-g),v.push(l++)}h.push(v)}for(let p=0;p<n;p++)for(let v=0;v<e;v++){let g=h[p][v+1],_=h[p][v],w=h[p+1][v],S=h[p+1][v+1];(p!==0||o>0)&&u.push(g,_,S),(p!==n-1||j<Math.PI)&&u.push(_,w,S)}this.setIndex(u),this.setAttribute("position",new Xt(m,3)),this.setAttribute("normal",new Xt(x,3)),this.setAttribute("uv",new Xt(d,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};var $r=class i extends ae{constructor(t=new xr(new C(-1,-1,0),new C(-1,1,0),new C(1,1,0)),e=64,n=1,s=8,r=!1){super(),this.type="TubeGeometry",this.parameters={path:t,tubularSegments:e,radius:n,radialSegments:s,closed:r};let o=t.computeFrenetFrames(e,r);this.tangents=o.tangents,this.normals=o.normals,this.binormals=o.binormals;let a=new C,j=new C,l=new kt,h=new C,f=[],c=[],u=[],m=[];x(),this.setIndex(m),this.setAttribute("position",new Xt(f,3)),this.setAttribute("normal",new Xt(c,3)),this.setAttribute("uv",new Xt(u,2));function x(){for(let g=0;g<e;g++)d(g);d(r===!1?e:0),v(),p()}function d(g){h=t.getPointAt(g/e,h);let _=o.normals[g],w=o.binormals[g];for(let S=0;S<=s;S++){let M=S/s*Math.PI*2,E=Math.sin(M),P=-Math.cos(M);j.x=P*_.x+E*w.x,j.y=P*_.y+E*w.y,j.z=P*_.z+E*w.z,j.normalize(),c.push(j.x,j.y,j.z),a.x=h.x+n*j.x,a.y=h.y+n*j.y,a.z=h.z+n*j.z,f.push(a.x,a.y,a.z)}}function p(){for(let g=1;g<=e;g++)for(let _=1;_<=s;_++){let w=(s+1)*(g-1)+(_-1),S=(s+1)*g+(_-1),M=(s+1)*g+_,E=(s+1)*(g-1)+_;m.push(w,S,E),m.push(S,M,E)}}function v(){for(let g=0;g<=e;g++)for(let _=0;_<=s;_++)l.x=g/e,l.y=_/s,u.push(l.x,l.y)}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}toJSON(){let t=super.toJSON();return t.path=this.parameters.path.toJSON(),t}static fromJSON(t){return new i(new nm[t.path.type]().fromJSON(t.path),t.tubularSegments,t.radius,t.radialSegments,t.closed)}};var Qe=class extends li{constructor(t){super(),this.isMeshStandardMaterial=!0,this.defines={STANDARD:""},this.type="MeshStandardMaterial",this.color=new yt(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new yt(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=Dl,this.normalScale=new kt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new Pe,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}};function Qs(i,t,e){return!i||!e&&i.constructor===t?i:typeof t.BYTES_PER_ELEMENT=="number"?new t(i):Array.prototype.slice.call(i)}function im(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}var Ki=class{constructor(t,e,n,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,s=e[n],r=e[n-1];n:{t:{let o;e:{i:if(!(t<s)){for(let a=n+2;;){if(s===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===a)break;if(r=s,s=e[++n],t<s)break t}o=e.length;break e}if(!(t>=r)){let a=e[1];t<a&&(n=2,r=a);for(let j=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===j)break;if(s=r,r=e[--n-1],t>=r)break t}o=n,n=0;break e}break n}for(;n<o;){let a=n+o>>>1;t<e[a]?o=a:n=a+1}if(s=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=t*s;for(let o=0;o!==s;++o)e[o]=n[r+o];return e}interpolate_(){throw new Error("call to abstract method")}intervalChanged_(){}},Oa=class extends Ki{constructor(t,e,n,s){super(t,e,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Aj,endingEnd:Aj}}intervalChanged_(t,e,n){let s=this.parameterPositions,r=t-2,o=t+1,a=s[r],j=s[o];if(a===void 0)switch(this.getSettings_().endingStart){case Ej:r=t,a=2*e-n;break;case wj:r=s.length-2,a=e+s[r]-s[r+1];break;default:r=t,a=n}if(j===void 0)switch(this.getSettings_().endingEnd){case Ej:o=t,j=2*n-e;break;case wj:o=1,j=n+s[1]-s[0];break;default:o=t-1,j=e}let l=(n-e)*.5,h=this.valueSize;this._weightPrev=l/(e-a),this._weightNext=l/(j-n),this._offsetPrev=r*h,this._offsetNext=o*h}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,j=t*a,l=j-a,h=this._offsetPrev,f=this._offsetNext,c=this._weightPrev,u=this._weightNext,m=(n-e)/(s-e),x=m*m,d=x*m,p=-c*d+2*c*x-c*m,v=(1+c)*d+(-1.5-2*c)*x+(-.5+c)*m+1,g=(-1-u)*d+(1.5+u)*x+.5*m,_=u*d-u*x;for(let w=0;w!==a;++w)r[w]=p*o[h+w]+v*o[l+w]+g*o[j+w]+_*o[f+w];return r}},La=class extends Ki{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,j=t*a,l=j-a,h=(n-e)/(s-e),f=1-h;for(let c=0;c!==a;++c)r[c]=o[l+c]*f+o[j+c]*h;return r}},Fa=class extends Ki{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t){return this.copySampleValue_(t-1)}},on=class{constructor(t,e,n,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=Qs(e,this.TimeBufferType),this.values=Qs(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:Qs(t.times,Array),values:Qs(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(n.interpolation=s)}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new Fa(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new La(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new Oa(this.times,this.values,this.getValueSize(),t)}setInterpolation(t){let e;switch(t){case er:e=this.InterpolantFactoryMethodDiscrete;break;case la:e=this.InterpolantFactoryMethodLinear;break;case Gr:e=this.InterpolantFactoryMethodSmooth;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return console.warn("THREE.KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return er;case this.InterpolantFactoryMethodLinear:return la;case this.InterpolantFactoryMethodSmooth:return Gr}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]+=t}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]*=t}return this}trim(t,e){let n=this.times,s=n.length,r=0,o=s-1;for(;r!==s&&n[r]<t;)++r;for(;o!==-1&&n[o]>e;)--o;if(++o,r!==0||o!==s){r>=o&&(o=Math.max(o,1),r=o-1);let a=this.getValueSize();this.times=n.slice(r,o),this.values=this.values.slice(r*a,o*a)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(console.error("THREE.KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,s=this.values,r=n.length;r===0&&(console.error("THREE.KeyframeTrack: Track is empty.",this),t=!1);let o=null;for(let a=0;a!==r;a++){let j=n[a];if(typeof j=="number"&&isNaN(j)){console.error("THREE.KeyframeTrack: Time is not a valid number.",this,a,j),t=!1;break}if(o!==null&&o>j){console.error("THREE.KeyframeTrack: Out of order keys.",this,a,j,o),t=!1;break}o=j}if(s!==void 0&&im(s))for(let a=0,j=s.length;a!==j;++a){let l=s[a];if(isNaN(l)){console.error("THREE.KeyframeTrack: Value is not a valid number.",this,a,l),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===Gr,r=t.length-1,o=1;for(let a=1;a<r;++a){let j=!1,l=t[a],h=t[a+1];if(l!==h&&(a!==1||l!==t[0]))if(s)j=!0;else{let f=a*n,c=f-n,u=f+n;for(let m=0;m!==n;++m){let x=e[f+m];if(x!==e[c+m]||x!==e[u+m]){j=!0;break}}}if(j){if(a!==o){t[o]=t[a];let f=a*n,c=o*n;for(let u=0;u!==n;++u)e[c+u]=e[f+u]}++o}}if(r>0){t[o]=t[r];for(let a=r*n,j=o*n,l=0;l!==n;++l)e[j+l]=e[a+l];++o}return o!==t.length?(this.times=t.slice(0,o),this.values=e.slice(0,o*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,s=new n(this.name,t,e);return s.createInterpolant=this.createInterpolant,s}};on.prototype.TimeBufferType=Float32Array;on.prototype.ValueBufferType=Float32Array;on.prototype.DefaultInterpolation=la;var fi=class extends on{constructor(t,e,n){super(t,e,n)}};fi.prototype.ValueTypeName="bool";fi.prototype.ValueBufferType=Array;fi.prototype.DefaultInterpolation=er;fi.prototype.InterpolantFactoryMethodLinear=void 0;fi.prototype.InterpolantFactoryMethodSmooth=void 0;var Na=class extends on{};Na.prototype.ValueTypeName="color";var Ba=class extends on{};Ba.prototype.ValueTypeName="number";var za=class extends Ki{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,o=this.sampleValues,a=this.valueSize,j=(n-e)/(s-e),l=t*a;for(let h=l+a;l!==h;l+=4)Ue.slerpFlat(r,0,o,l-a,o,l,j);return r}},Mr=class extends on{InterpolantFactoryMethodLinear(t){return new za(this.times,this.values,this.getValueSize(),t)}};Mr.prototype.ValueTypeName="quaternion";Mr.prototype.InterpolantFactoryMethodSmooth=void 0;var ui=class extends on{constructor(t,e,n){super(t,e,n)}};ui.prototype.ValueTypeName="string";ui.prototype.ValueBufferType=Array;ui.prototype.DefaultInterpolation=er;ui.prototype.InterpolantFactoryMethodLinear=void 0;ui.prototype.InterpolantFactoryMethodSmooth=void 0;var Ga=class extends on{};Ga.prototype.ValueTypeName="vector";var Wa=class{constructor(t,e,n){let s=this,r=!1,o=0,a=0,j,l=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this.itemStart=function(h){a++,r===!1&&s.onStart!==void 0&&s.onStart(h,o,a),r=!0},this.itemEnd=function(h){o++,s.onProgress!==void 0&&s.onProgress(h,o,a),o===a&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return j?j(h):h},this.setURLModifier=function(h){return j=h,this},this.addHandler=function(h,f){return l.push(h,f),this},this.removeHandler=function(h){let f=l.indexOf(h);return f!==-1&&l.splice(f,2),this},this.getHandler=function(h){for(let f=0,c=l.length;f<c;f+=2){let u=l[f],m=l[f+1];if(u.global&&(u.lastIndex=0),u.test(h))return m}return null}}},sm=new Wa,Ha=class{constructor(t){this.manager=t!==void 0?t:sm,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={}}load(){}loadAsync(t,e){let n=this;return new Promise(function(s,r){n.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}};Ha.DEFAULT_MATERIAL_NAME="__DEFAULT";var Sr=class extends Ee{constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new yt(t),this.intensity=e}dispose(){}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,this.groundColor!==void 0&&(e.object.groundColor=this.groundColor.getHex()),this.distance!==void 0&&(e.object.distance=this.distance),this.angle!==void 0&&(e.object.angle=this.angle),this.decay!==void 0&&(e.object.decay=this.decay),this.penumbra!==void 0&&(e.object.penumbra=this.penumbra),this.shadow!==void 0&&(e.object.shadow=this.shadow.toJSON()),this.target!==void 0&&(e.object.target=this.target.uuid),e}},yr=class extends Sr{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Ee.DEFAULT_UP),this.updateMatrix(),this.groundColor=new yt(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}},Mo=new zt,$l=new C,Ml=new C,Va=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new kt(512,512),this.map=null,this.mapPass=null,this.matrix=new zt,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new ms,this._frameExtents=new kt(1,1),this._viewportCount=1,this._viewports=[new ne(0,0,1,1)]}getViewportCount(){return this._viewportCount}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera,n=this.matrix;$l.setFromMatrixPosition(t.matrixWorld),e.position.copy($l),Ml.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(Ml),e.updateMatrixWorld(),Mo.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),this._frustum.setFromProjectionMatrix(Mo),n.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),n.multiply(Mo)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.mapSize.copy(t.mapSize),this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return this.intensity!==1&&(t.intensity=this.intensity),this.bias!==0&&(t.bias=this.bias),this.normalBias!==0&&(t.normalBias=this.normalBias),this.radius!==1&&(t.radius=this.radius),(this.mapSize.x!==512||this.mapSize.y!==512)&&(t.mapSize=this.mapSize.toArray()),t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}};var Ya=class extends Va{constructor(){super(new dr(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},br=class extends Sr{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Ee.DEFAULT_UP),this.updateMatrix(),this.target=new Ee,this.shadow=new Ya}dispose(){this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}};var aj="\\[\\]\\.:\\/",rm=new RegExp("["+aj+"]","g"),jj="[^"+aj+"]",om="[^"+aj.replace("\\.","")+"]",am=/((?:WC+[\/:])*)/.source.replace("WC",jj),jm=/(WCOD+)?/.source.replace("WCOD",om),lm=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",jj),cm=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",jj),hm=new RegExp("^"+am+jm+lm+cm+"$"),fm=["material","materials","bones","map"],Qa=class{constructor(t,e,n){let s=n||ie.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},ie=class i{constructor(t,e,n){this.path=e,this.parsedPath=n||i.parseTrackName(e),this.node=i.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new i.Composite(t,e,n):new i(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(rm,"")}static parseTrackName(t){let e=hm.exec(t);if(e===null)throw new Error("PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);fm.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let o=0;o<r.length;o++){let a=r[o];if(a.name===e||a.uuid===e)return a;let j=n(a.children);if(j)return j}return null},s=n(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)t[e++]=n[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=i.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){console.warn("THREE.PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let l=e.objectIndex;switch(n){case"materials":if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){console.error("THREE.PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){console.error("THREE.PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===l){l=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){console.error("THREE.PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){console.error("THREE.PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){console.error("THREE.PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(l!==void 0){if(t[l]===void 0){console.error("THREE.PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[l]}}let o=t[s];if(o===void 0){let l=e.nodeName;console.error("THREE.PropertyBinding: Trying to update property for track: "+l+"."+s+" but it wasn't found.",t);return}let a=this.Versioning.None;this.targetObject=t,t.needsUpdate!==void 0?a=this.Versioning.NeedsUpdate:t.matrixWorldNeedsUpdate!==void 0&&(a=this.Versioning.MatrixWorldNeedsUpdate);let j=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){console.error("THREE.PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}j=this.BindingType.ArrayElement,this.resolvedProperty=o,this.propertyIndex=r}else o.fromArray!==void 0&&o.toArray!==void 0?(j=this.BindingType.HasFromToArray,this.resolvedProperty=o):Array.isArray(o)?(j=this.BindingType.EntireArray,this.resolvedProperty=o):this.propertyName=s;this.getValue=this.GetterByBindingType[j],this.setValue=this.SetterByBindingTypeAndVersioning[j][a]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};ie.Composite=Qa;ie.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};ie.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};ie.prototype.GetterByBindingType=[ie.prototype._getValue_direct,ie.prototype._getValue_array,ie.prototype._getValue_arrayElement,ie.prototype._getValue_toArray];ie.prototype.SetterByBindingTypeAndVersioning=[[ie.prototype._setValue_direct,ie.prototype._setValue_direct_setNeedsUpdate,ie.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[ie.prototype._setValue_array,ie.prototype._setValue_array_setNeedsUpdate,ie.prototype._setValue_array_setMatrixWorldNeedsUpdate],[ie.prototype._setValue_arrayElement,ie.prototype._setValue_arrayElement_setNeedsUpdate,ie.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[ie.prototype._setValue_fromArray,ie.prototype._setValue_fromArray_setNeedsUpdate,ie.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var xm=new Float32Array(1);typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"169"}}));typeof window<"u"&&(window.__THREE__?console.warn("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="169");var Vl={chick:{n:810,t:4848,s:52401e-8,o:[-.2997,.0755,-.4218],p:["t;jIj^lBjvk]j3n0jrkRj9opjOk>kJjYpRj-o.j9q/jfkZkPk(pqjhk:kDjvn0jEjQn$jUkJkHjjrLj[k2kJkHkFj[t]j3s(j1t{j%sLj%tqjEk$n[k.jGrgjxk>k0k6lBAotjCkJkJkJkHjWt{jzkBkJkHkPk@jOxqjQjnsHjUjny;jIw*jIy?j=w,j;y#jMjOsijQjKvujUkRjllQk2j[r}j|kDk6kXjCo~jQjbp.j=kJkJkJkHjQv_jfk,kLkJkHkLk>jlyQjCwXjfjK})j?jQz%j5}Gj-{ij3}Qj){Xj3{dj7x%jSjI{5jQjbuTjIw[jxj~ntjbk>j[vijSkXk>kHkZj[rsjpkBkLj|nPjUjflBjrkHjErRjlkBkTkJk8kRjQy9jIwLjjjO}Aj#|/j)}|b~#7r~#8t~#95~#8rb~#7z~#8Gb|Kj)}bj=jQz5j%{^j7wwjYjC{#jMjhskjOjfwQjzjvn|jpk>jEvcjWkNkBkLkNjbrajUkLkJjlpgjbkTkHjxt}jCkTj[q<jrjf{?jCjUz#j9}xh~#8.^~#:I~#:>C~#:x~#:cG~#:t~#:HE~#:=~#9bK~#9H^}s~#8#Y|;`{~j5z-d{Cj+wqj;yGjKjjsNjljOw/jjkDkLkJkXjlrwjYkJkLjpq5k6kJkHk_j=v}jfjYswj;k6{pj3|#j7~#8Y~#9dQ~#;87~#;K~#;g1~#;r~#;y1~#;`~#;<~#:TA~#:?~#9lA~#9HU~#7v~#8-G|[[}I[|%Q{Kj#x/j7yOjGjfsVjhjMvujQkVk<kHkXj[p@jKj[nsk>kJkHkJjSw)jljOuFjz{zj1|-j7~#8f~#9pQ~#;>7~#;S~#;q~#<0~#<)/~#;r~#;]~#;?~#:p~#:<7~#:#~#9I~#8v~#8H~#8#C|^S|D{VO{3j-wej3wSj~jhnljbk8rojOk8k<jflFjYnkjvkJkHkJjGvcjUjts>jUk*{Qj3{aj9~#83~#9CU~#;.A~#:_G~#;J7~#;O~#;a3~#;O~#;6~#:]=~#:S~#:45~#:#~#9M~#9&~#8]~#87C}V|w{uQ{Kj-x+j1wvjxrMk$s+jEk>kHjll0dn&jMkJkHjbtVjGkPk@kJkHkJkRjQz}jGj`wuj`jK}M`|Ij/~#8K~#9OO~#:A~#9~M~#:K~#:$I~#:9~#9pA~#9s~#99~#8z~#8a~#8?C}s~#7mA|`O|@{XM{5j-wij3wWj~jdnzj[k8rsjMk@kJjSrNjnk4kLkJk@jxw7j`k(rxk.jb{EjEj[x1j[jI}Mj#|5j)~#7kj#|Yh~#7uf}a~#8)`}T~#7q[|WY}^U|M[}QO|?U|>{ZS{Efx5j5ySjIjbscjfjKvyjOkVk@kNkVjYpJjSjdm|j?kJkHjQrVjxk0kRkJk2k8w9j`k<j[q&k0jbyWjUw@jYz:jKx%jSjA{djEyVj={fjAyZj7{[j;ymf{Mj5yPz@j3x-j-y`j3w_j7yAjIjds]jfjKw1jhkJkLkJkajjs)jbkJkLjxncjnkHjAq|j?kBkRkJk6jftaj[kJkJkJkJjxuOk$kHkLkXk:kXj5w;k4j^oHj=kVjIwEkJj7q,k0jKwGk,rUk&jIwCk$r^j~jEw3k4j?q.k>j1vqjhjzn[jnk8u/jMk_k6k@kcjWrej^kJkLjtnVjfj~lsk.kXj=o|j5kZkHj[p4jKkJkHjhpDjOkJkJjjpBj9kZkJj^nHjnk<jYmfjAjM","s(6+jK#9j1dGJXkOFVEEjS(JbkB7j#Dj&jnj)%+cjr-&r6@8/?k]ccD5[[jj$#%kJ###jOj+j'3_gk6?b@Pjt$vDDN2+GEjQ-Z8/`'j'k*PP@h'kJ###kJ$#%j?j'j+Gj$j$kN`h92j$.jn`<1PLkL+&zm>D0)??kHg_H0)C^bj`#Vhj%k>j,j(j-%kJ###jff$#k6UOgj$ke^`j.#kH)j%/N_VkJf4A<AZk4d$/]jv-(~#;<*)/k*j$c&);j=Ijrj@,j'j/j~aH^kDa^kL#kLhikH#hej[j3j-j:$kJ$fj&j*kq`Y=j&4kJ'f3j&4j$kJj'.C>7ak*A;.@~#=g4<-CkJVjF4+fj5kXj8j.SjCj^gj=j/jA%#kJ##kJ##kH%el-b_jx^C]kaj%j&_k{%[ajWj'h7aek<`U9.PZj|?5,<~#@'R6-WAk.j<a&AjIk_jBDjAk,4jCkDi(kJ##j~[2kHj#gkF&j$lIj'j4kH#j/j$j7j-EZkkbAij;j5j)1ij,k2Kj;1$j4Lk,-&~#B)T6-OMk,j>_Gj?k_jBDj?k2<jCkLj@;kJ#k8j?j,kH#kHSj@l##kH#j^jA`j&k<(j$kVjCGj>j~jIM'<jFjf?j3RXlSj&~#DIH6-M=k6j2j((IjGkcjDDjAjx/j+kPj,j&bkH##jr`*kHj/j$k>'cl)#kJ#jvjAVkJGj@k]jAEj<j|jC5j>j[QjKXj4kk.~#D92.)3kPLjD@.)9j?Ok_j6j,0j'j1jfZDhkR'j%j[##kH##kJ-_k{#kH#kJdcjbhj/j$k@(j$kXjEEj>j~jIM'<jFjf9G<8~#?c:X<1W=kBgc,^dkyj.j&:fj)jp###kJ#j0j%kT##kJ##kH#j7j(k:###jbh##kJ-_ks`Eij=j3j+1ij,k0Mj=1&j2Pk,+&~#?L20)3k.j$-D-;SkXZ_LCQUj~##$kJ%ZWWjt###kJ$%$kJ#1Zks##kJ#^ckN%$%jOj'h;]gk<bY7.RZjz?7,>~#;R,-1kHNj$1#+j'jU######kJ$(gb/+j%jU##j2j'/#kH&gj%##kJ####kH####kJ)hj&(il9%$Y_)jWj'0;6?ak,E;.DyGB7jz#.^kVc'##kJ####kH####jld*##kJ#*j$k4)#","j?2)BZQ^H85MkDj,2%j#2jH8fUjN<-j)j7FREAM*'k@>8/?7ie<1bd%j>HjCAj@LjC^j0j*.hj)'g7,MU%kF@H2+CA:j8F.);j=M(j,j,,QjE-j>@jAKj>Bj?Uj2j26j1j10gj$85CjC-<aCWI$*'kRDP4-IE%eZL2+EYb<j@,j)j1#j>j0WjC7jDFjASj,VjA_e4j/j54j(j(Ej?%j@B*=j+j%#Hj2.%j/I-6>95;*'k<015j>$+J/I(j)j4#Rdj#BaJ^4ij+##.j$j1Qj><j#j;j:j0WjA>j>,j/j76j.j&.IjK(jD@(3jI[&Hj6.#j1K5<2+;k,]/##Wa$j&j3$%bj&gj+%&gj5j-j>PjAXj2jA.cj?D'j#j*ej#be_f6j$j7h<j@2fj9j.j&0fj+%aV6-S^IB:/Cjb###6YD##j>j+7####$#%[c+=j@j'Q]/#ad&'hj2j&j5[j@Jj%jMj.@^F_Dj#jAj(i8`j#?j&/@=:dQ,'jM####$%#$%#############$#############j2j'-.`R####5X@f#j?j*61Y*3j[###*j&j/%$W_+#%###&j$4j+j'aj(jA8j*j%)#j1j$./_S###################/2'T0k2CA2B4j+'Y?0a-eJj'j#?agKYIe(,j(j3Cj@fEj@f,j$j/###'j#j&]dj%i*+aY####2[Cg&j:j+3%ck:j')##'g#b^1V]]j7j+5j$j.$jAKj>.j?Cj&TjAiFj?aVjAQj(j6jC[j<j,j+j'j>G#ib`Eij>j)h;ag>j%.C@=aP-&k833*29Aj)#*@X8j)j'92ei-jA;j>#j?3j2j<j+j=ejDj'j=ijDj)j=j:j0j+j=j&FjA;ij.jCCj>cj5j+/gj.'b[7,VZHG9.Dk.+(0#A?E0L8+`d;0Tg+j/`/&Nj@RWj;Q%6j>iUjIA8j4j(WjA1j2j,WjA3j6j,QjKC8jJaCj7d'BjDNMj=1&j4N,?5,<k6+&'522&9?.>(C=0B,E?0F0;C0B%3.0*+&"],c:["jx##'##%%##$&$$%#'#$%'#%#$%%###%##4####'#$###%'###'###%%%#$#%#%$#%#:######%######%'$####)###'###%%#%$#%#%##$#%########<######%#$####%#%###%'$$%#)###%%##'#%$$'%#$#%#####################>###%$####%#%$#%#'$##'##)#'%$'#%$%%#$#%#############################>####%#$###%%$##%%$%%%##)##'##'#$'%$%#############################>#####%$###%%$#%%#%'$#)##'##'%$%##%##############################>#####%$##%%$#%%#%'$#)#'%$'#%%$%###########################>#####%$###%%$#%%#%'#$#)##%%#'%$%##%########################>####%#$####%#%#$##%%#$%'#%'##'##'##%#%##########################<##$#%#%$###%'$#$%%%###)#$%'##'##%#%$%##############################<####%$%$#%#'$#$%#%%###)#$%#'###'###%###%############################:###'#$###%%######)##$%##%%##$%##'#$%##%####%############################.##'##%'$###%####%################","jx##'##%%##$&$$%#'#$%'#%#$%%###%##4####'#$###%'###'###%%%#$#%#%$#%#:######%######%'$####)###'###%%#%$#%#%##$#%########<######%#$####%#%###%'$$%#)###%%##'#%$$'%#$#%#####################>###%$####%#%$#%#'$##'##)#'%$'#%$%%#$#%#############################>####%#$###%%$##%%$%%%##)##'##'#$'%$%#############################>#####%$###%%$#%%#%'$#)##'##'%$%##%##############################>#####%$##%%$#%%#%'$#)#'%$'#%%$%###########################>#####%$###%%$#%%#%'#$#)##%%#'%$%##%########################>####%#$####%#%#$##%%#$%'#%'##'##'##%#%##########################<##$#%#%$###%'$#$%%%###)#$%'##'##%#%$%##############################<####%$%$#%#'$#$%#%%###)#$%#'###'###%###%############################:###'#$###%%######)##$%##%%##$%##'#$%##%####%############################.##'##%'$###%####%################","jx##'##%%##$&$$%#'#$%'#%#$%%###%##4####'#$###%'###'###%%%#$#%#%$#%#:######%######%'$####)###'###%%#%$#%#%##$#%########<######%#$####%#%###%'$$%#)###%%##'#%$$'%#$#%#####################>###%$####%#%$#%#'$##'##)#'%$'#%$%%#$#%#############################>####%#$###%%$##%%$%%%##)##'##'#$'%$%#############################>#####%$###%%$#%%#%'$#)##'##'%$%##%##############################>#####%$##%%$#%%#%'$#)#'%$'#%%$%###########################>#####%$###%%$#%%#%'#$#)##%%#'%$%##%########################>####%#$####%#%#$##%%#$%'#%'##'##'##%#%##########################<##$#%#%$###%'$#$%%%###)#$%'##'##%#%$%##############################<####%$%$#%#'$#$%#%%###)#$%#'###'###%###%############################:###'#$###%%######)##$%##%%##$%##'#$%##%####%############################.##'##%'$###%####%################"],a:"j-##########$###%$%#############$################%$%$##%#$##%#$####%##$%###$####%##$####%$############################%#################################$###%$##########################%##################################$%##$##%#$####%#$##%###########################################################################################################$%###########################$#$%%&#$)###########################$%#$%$%#############$$%%$#$##%&)####################################$%############$%$#####$'####################################$%#####################$#%$#%################################$%##$#%##########################$#%##############################################################################################$#%####$#%####$%######################################$%#########################",f:"A##############################################################################################################################################################################################################################################################################################################################################################################################################################%#$##########################################################%#)#&$#$#####################################################%#)#%##$###(##$############################################%%$'%###$$'%$&'##%($$'$$$$'%$$####%###############################%##$)##$)##$*&%#&#%'&$''&&#%'$&$##%'$$###)#########################%##$%##'#$%##'####0####$###################$##%)##%###)$###'####0####$###########",i:"#%=#)+#+%#;E#=;#E)%%;#)%%')#)C#;9#C;%+%#?+%)+#+-#-%%%=#+%%)+#+G#=;#G=%7?#?A#A%%?A#A%%?%%=?%%^#-/#/%#[j##^[#j#-%%^#^[%%^#^[%%[#+%%)+#+d#[Y#d[%+%#`+%)+'-[%-%#W`#`-%+-#-%%+-#-/#/%%-/#/%%-Y#YQ%U^#^`#`%%+%#^+%)+#+-#-%%+[#[%%Y[#[O%U`#`b#b%%`%%^`#`S%%j1#/1#1%#j/jA#j1j/#jA/%%j/#/1#1%%%j1#/%#j/j-#j1j/%%j/#-/#/%%-/#/j;#j/j-#j;j/%%j7#13#3%#j5jA#j7j5#jA1-%j/#+%%)+#+j7#j/j-#j7j/%+-#-%#j3+'+-#-%%+j/%+%#j+j3#j3+%)+%/1#1%%/j/#j/j'%j+j3#j3j5#j5%%-%#j3-%+-%/1#1%%/j/#j/%%j-j/#j/j#%j)j3#j3j5#j5%%j3j5#j5%%)+#+%#j3)%)j3#j3%%j1j3#j3j#%j-j9#j9%%j7j9#j9j-%%jU#1%#jSjf#jUjS#jf1%%jS#/1#13#3%%%jS#13#3%#jSjQ%%jU#1%#jSjQ#jUjS%%jU#/1#1%#jUjS%%jS#/1#1%%/1#1j[#jSjQ#j[jS%57#7%#jWjd#jd5-/%%%jM#-/#/%%-/#/jW#jMjK#jWjM%%jS#/1#1%#jQj[#jSjQ#j[/++%%)+#+jS#jSjK%+-#-%#jO+'+%%)+#+jS#jSjK%+%#jGjO#jO+%)+%/1#1%%/jK%jGjM#jMjO#jO%%-%#jM-%+-%35#5%%3jI#jI%%jGjI#jIj?%jCjM#jMjO#jO%%/%#jM/%-/#/%%-/%/1#1%%/1#1%%/jE#jEj9%jAjI#jIjK#jK%%-%#jI-%+-#-/#/%%-jG#jG%%jEjG#jG%%jEjG#jGj9%j?jM#jMjO#jO%%jM%%jKjM#jMj=%%jl#35#5%#jjj|#jljj#j|3%%jj#3%%%jl#13#3%#jjjh#jljj%%jj#13#35#5%%%jj#35#5%#jjjh%%jj#3%#jjjh%13#3jr#jjjh#jrjj%%jn#57#7%#jljx#jnjl#jx51%jb#+%%)+#+jj#jbj`#jjjb%/1#1%#jfjn#jn/)%jb#-%%+-#-jh#jbj`#jhjb%%jd#-/#/%#jbjh#jdjb#jh-)+-#-%%+j^%+%#j^+%)+%+%%)+#+j`#jYjU#j`jY%jUjY#jYj[#j[%%jY)%-/#/%%-jW%-%#jSjY#jY-%+-%/1#1%%/jU#jU%%jSjU#jUjM%jOjW#jWjY#jY%%+%#jW+%)+%13#3%%1jS#jSjI%1%#jOjW#jW1%/1#1%%/1%35#5%%35#5%%3jO#jO%%jMjO#jOjE%jIjS#jSjU#jU%%/%#jS/%-/#/%%-/#/1#1%%/1#1%%/jM#jM%%jKjM#jMj?%jGjQ#jQjS#jS%%+%#jQ+%)+#+-#-%%+jO#jO%%jMjO#jOjA%jIjW#jWjY#jY%%jW%%jUjW#jWjG%%jj#/1#1%#jhjv#jjjh#jv/%%jh#/1#1%%%jh#/%#jhjf%-/#/jr#jhjf#jrjh%%jl#jjjz#jljj#jz5%%jl#jljj+%jf%%jf#+%#jfjd%)+#+jn#jfjd#jnjf%%jj#jhjr#jjjh#jr/)%jf#+%%)+#+jl#jfjd#jljf%%jh#+-#-%#jfjn#jhjf#jn+))jj#jjjd%jf)''jj#jjjd%j`jf#jfjl#jl'%)jf%)%#jh)%')%+jf#jfj`%+%#jbjh#jh+%)+%-/#/%%-jd#jdj^%j`jf#jfjh#jh%%+%#jf+%)+%-/#/%%-jb#jbjY%-%#j^jd#jd-%+-%13#3%%1j`#j`%%j^j`#j`jW%jYj`#j`jb#jb%%-%#j`-%+-%13#3%%13#3%%1jY#jYjQ%1%#jUj^#j^1%/1#1%%/1%35#5%%35#5%%3jU#jU%%jSjU#jUjK%jOjW#jWjY#jY%%/%#jW/%-/#/%%-/#/1#1%%/1#1%%/jQ#jQ%%jOjQ#jQjE%jKjU#jUjW#jW%%jU%%jSjU#jUjW#jW%%jU%%jSjU#jUjE%%jd#13#3%#jbjr#jdjb#jr1%%jb%%jd#jbj`#jdjb%%jb%-jl#jbj`#jljb%%jf#35#5%#jdjr#jfjd#jr3%%jf#jfjd)%jb%%jd#jbj`#jdjb%+jb%%jd#-/#/%#jbjj#jdjb#jj-)%jb#j`jY#jbj`%)jd#jdj`%j`+'%j^#)%%')#)jd#j^j[#jdj^%jWj`#j`jf#jf)%)+#+%%)jd#jdj^%j`)%)%%')#)j^%jYj`#j`)%)+#+%%)j^#j^jW%jYj^#j^jd#jd)%+j^#j^%%j[j^#j^jW%)%#j^)%')%+jd#j[jU#jdj[%jWj^#j^j`#j`%%j^)%+-#-%%+j[%+%#jWj^#j^+%)+%-j[#j[%%jYj[#j[jS%+%#jUj^#j^+%)+%/1#1%%/jY#jYjQ%jUj[#j[j^#j^%%-%#j[-%+-%35#5%%3jW#jW%%jUjW#jWjM%jQjY#jYj[#j[%%/%#jY/%-/#/1#1%%/%%-/#/1#1%%/jS#jS%%jQjS#jSjG%jMjW#jWjY#jY%%jWjY#jY%%jW%%jUjW#jW%%jUjW#jWjG%%jb#j`3#jbj`%%j`%%jb#j`j^#jbj`%%jb#jbj`%%j`#-%%+-#-jh#j`j^#jhj`%%j`#j`1%%jb#j`j^#jbj`%jOj`'%j^%)j^#j^j[%%j^#j^+%jQj^#j^j[%%j`#j^jW#j`j^%'jb#jbj^%jUj^#j^jf#jf+%%j`#j`j^%)jd#jdj^%%j`#)+#+%#j^jd#j`j^#jd)')j^%)%#j^)%')%)jb#j[jW#jbj[%jWj[#j[j^#j^%%j['%)j`#j`j[%jWj[#j[j`#j`)%)+#+%%)jY%jYj`#j`)%+jY#jY%%jWjY#jYjS%)%#jY)%')%+j[#jWjQ#j[jW%+%#jSjW#jW+%)+%+-#-%%+jS%jOjS#jSjU#jU%%jS)%-jS#jS%%jQjS#jSjK%+%#jMjS#jS+%)+%/1#1%%/jO#jOjI%jKjQ#jQjS#jS%%-%#jQ-%+-%35#5%%3jM#jM%%jKjM#jMjC%jGjM#jMjO#jO%%jMjO#jO%%-%#jM-%+-#-/#/%%-jK#jK%%jIjK#jK%%jIjK#jKj=%jCjM#jMjO#jO%%jM%%jKjM#jMjA%%jS#jSjd#jd3%%jU#jSjQ#jUjS%%jS%%jS#jSjQ%%jU#jSjQ#jUjS%+jS%%jU#jSjb#jUjS#jb/%%jS%jSjQ%%jW#jUjK#jWjU%)j[#j[jU%%jW#jUj^#jWjU#j^+'%jU%'jU#jUjS%jU+%%jW#jUjQ#jWjU%)jU%%jU#jU)%jMjU#jUjS%'jW#jWjO%jOjW#jWj^#j^'%)jY#jYjS%jY%%jWjY#jYj^#j^'%'jY#jYjS%jY'%)jb#j[jU#jbj[%jUj[#j[jb#jb)%)jb#j[j^#j^%#jbj['j[j`#j`'%'j`#j`j[%j['%+jb#jbj[%jWj[#j[%%jYj[#j[)%)+#+%%)jY%jUjY#jYj`#j`)%-jY#jY%%jWjY#jYjS%jY%%jWjY#jYj`#j`)%1jd#jYj[#j[%#jdjY%jYjO%jYj[#j[%%-%#jY-%+-%/1#1%%/jU#jU%%jSjU%jOjU#jUjW#jW%%jU%%)+#+%#jSjU#jUj[#j[)%)jU#jU%%jSjU#jUjI%jU%%jSjU#jUjO%%jU#jU3%%jU#jUjS%%jW#jUjS#jWjU%%jW#jWjU%%-#-jU%-+%%jS#jS1%%jS#jSjQ%jEjS#jSjQ%%j[#jYjK#j[jY%%j[#j[jY%)jY%%jY#jY+%jEjY#jYjW%%j`#j^jS#j`j^%'j^%jQj^#j^jf#jf+%%+#+jb#jbjY%+)%%-#-+%j^+%%j`#j^jY#j`j^%)j^%%)%)'#jUj[#j[jb#jb)%)j^#j^jW'j['%)jd#j^jW#jdj^%jWj^#j^)%%+#)jd#+)#j^j`#j`%#jdj^'jWj^#j^)%)jb#jbj^'jWj[#j['%'j[%jWj[#j[jb#jb'%)j^#j^jW%j^%%j[j^#j^jd#jd'%)jf#j`jW#jfj`%j`)%-jj#j`jb#jb%#jjj`'jYj`#j`jb#jb%%j`)%-j`#j`%%j^j`%jYj`#j`%%j^j`#j`jj#jj)%/jp#jdjf#jf%#jpjd%jdjU%jd%%jbjd#jdjf#jf%%%+#+)#jd%%jbjd#jdjf#jf%+%3#31%%1%%3#1/#31%%1%1/%%9#97%%jS#jS7%%jS#jSjQ%%jS#jSjQ%%jU#jSjQ#jUjS%%jU#jUjS%%jU#jUjS%%-#-jS%-+%%1#1/%%jO#jO/%j?jO#jOjM%%jU#jSjI#jUjS%%+#+jS%+)%%jQ#jQ+%jCjQ#jQjO%%jW#jUjK#jWjU%'jU%jIjU#jU)%%)#)jY#jYjQ%)'%jOjW#jW)%%+#)jb#+)#j[jS#jbj['jQjY#jY)%%+#)jb#+)#jbj['jSjY#jYj`#j`)%)j['jYjb#jb'%'jf#j^jU#jfj^%j^jf#jf'%)jj#jjjb%%)#jb%%)'#j`jb#jbjh#jh)%+jj#jjjd'jb)%%+#)jl#+)#jbjd#jd%#jljb'j[jb#jbjj#jj)%-jr#jrjf'jd%%jbjd#jdjn#jn)%1jx#jhjj#jj%#jxjh'jh%%%-#jfjh#jh%%-+#jfjh#jhjr#jr-%%1#/jt#1/#jjjl#jl%#jtjj%jjjl#jl%)jh%%jfjh#jhjj#jj%)%5#53%%jd#jd3%%jf#jdjb#jfjd%%jd%%jf#jdjb#jfjd%%-#-jd%-+%%3#31%%j`#j`1%jSj`#j`j^%%jh#jfjY#jhjf%%-#-jf%-+%%1#1/%%jb#jb/%jQjb#jbj`%%jj#jhj[#jjjh%%+#+jh%+)%%+%+)#jUjd#jd+%%+#+jh#jhj`%+)%%+%+)#j[jd#jd+%%jj#jhj`#jjjh%)jh%%+#+)%j[jf#jfjn#jn)%)jj#jjjb%%+#+)%jhjp#jp)%+jt#jljd#jtjl%%-#-+%jjjr#jr+%%-#+jt#-+#jljn#jn%#jtjl'%+%+)#jjjp#jp+%%+#+jl%+)'jh)%%+#)jt#+)#jljd#jtjl'jbjj#jjjr#jr)%-jz#jzjn'%+#jl%%+)#jjjl#jljv#jv+%%1#/k$#1/#jpjr#jr%#k$jp)%-#jn%%-+#jljn#jnjz#jz-%%5#3k$#53#jtjv#jv%#k$jt+jp%%%-#jnjp#jp%%%/#-+#/-#jnjp#jpjr#jr%%jpjr#jr%/%1#1/%%1#1/%%/%%/#/-%/-%%5#53%%5#53%%jY#jY3%%jY#jYjW%%j[#jYjW#j[jY%%/#/jY%/-%%3#31%%jU#jU1%%jU#jUjS%jIjU#jUjS%%j[#jYjM#j[jY%%+#+jY%+)%%-#-+%jGjU#jUjd#jd+%%+#+j`#j`jQ%+)%%/#/-%j[jl#jl-%%jh#jfjW#jhjf%%+#+jf%+)%%+%+)#jbjp#jp+%%+#+jx#jlj^#jxjl%+)%%+%+)#jh+%%-#+jz#-+#jzjp'%-#-+%j`jl#jl+%+jr'%+#+)%jdjn#jn)%+k$#jtjj#k$jt%%-#-+%jhjr#jr+%%-#+k*#-+#jxjz#jz%#k*jx'%+%+)#jjjv#jvk&#k&+%%1#/k0#1/#k0j~)%-#jz%%-+#jxjz#jzk*#k*-%%5#3k0#53#k$k&#k&%#k0k$+%/#j|%%%1#/-#1/#jzj|#j|j~#j~%%%/#j|%%%1#/-#1/#jzj|#j|j~#j~%3%1#1/%%1#1/%%/%/-%%3#31%%3#31%%1%%3#1/#31%%3#31%%1%1/%%3#31%%1%%3#1/#31%%1%%1#1/%%1#1/%1/%%3%%5#31#53%%jG#jG3%%jI#jGjE#jIjG%%1#1jG%%3#1/#31%%1%1/%%1%%3#1/#31%j7j=#j=1%%jA#j?j9#jAj?%%/#/j?%%1#/-#1/'%1#1/%%j9#j9/%j/j9#j9j7%%-#-jG#j=j3#jGj=%%/#-+#/-'%/#/-%j-j7#j7jA#jA-%%-#-jG#jGj=%%-#-+%-+%%-%-+#j7jA#jA-%%/#/j=%%1#/-#1/'%1#1/%%/#j7%%/-#j5j7#j7j?#j?/%%3#1jC#31#j;j1#jCj;)%/%%/#/-%/-#j3j;#j;/%%3#1j=#31#j5j7#j7%#j=j5%%3#31)%/%%/#/-#j/%%%1#/-#1/#j-j/#j/j1#j1%%%1#1/3%+#+)%%)%)'%%/#/-%%/#/-%%-%-+%%/#/-%%-%%/#-+#/-%%-%-+%%/#/-%%-%%/#-+#/-%%-%-+%%-%%/#-+#/-%%-%%/#-+#/-)%+%%-#+)#-+%%-#-+'%+%%-#+)#-+"},chickwing:{n:115,t:684,s:1915e-7,o:[-.066,-.2757,-.1498],p:["n;k{mDpum&mJqrn-l^qEnSkLozlIkUj7kMlfmktgdt[uCKtYt&r;j+r,pdnwmal]j)nkjfo_l3tHGrljjtkEs>j3tPAsH#rXr`=qGq.?o[lCpVdnOo^Iq&q^s.rkCsH;s%rx=qfqT9otn3m^jCo5foXpDMqsr0IrhqprC=q'p[Ko?jfk?kXmSnEn]o{n]nWmMkeja7Pj)jTj|jajI","mwk/jtm,')nCbTnI*kApY%lG9~#:^m#m>oyk?<m$jp0nCjKkhoe$nGbkcb~#>)khAjSm,jgjC#n^k*k=%m0jh-#m}%#nGAjonCkH~#@;k?jIlGk3k_n;+mTkmjgk.l5kjk<nvjtkpnEk4~#B/jMmXkAOnn#'lpjt,nCPj[mV'k)nSjS~#<QjAm:%nS,nl*n=j5jp3yz)lb(m0#","mNk[kLelVldj&k/lOj27jjj0NjQNl[j-ck_kK6kak?B('#$*/jLlCLoNkfQkWkRj_kakn`k7m>kfk,j]d$6jDkmja.j|jqj6m&k>=BjdjF)&'#SjZj+kok=R%$#5m<N0kLJjZkqjcjwj|$$4k-kD,k9kFhmwjikZe4(MGkIj[kp-nr@[467"],c:["k(##################################################################################################################","k(##################################################################################################################","k(##################################################################################################################"],a:"j-#########$%####$%########$#%$%#####&'##$%##$#%#$#%$#%######&'#$%$%#$#%$#%#####$%#$%#$%############################",f:"?##################################################################################################################",i:"#%E#)+#+%#C)#EC%%E#)%#EC%')#)I#IC%)%#=E#E)%')#)%%')#)C%)%#?E#EI#I)%')#)+#+%%)C#C=%)+#+%#CI#I)%)C#C%%AC#C=%')#)%#C'%'C#C=%?C#C%%AC#C?%%K#IQ#KI#Q+%%I%)I#IG%%K#)+#+%#IQ#KI#Q)')K#KC%KM#M%%K'%)M#ME%GO#O)%)U#OQ#Q%#UO%OG%IO#OU#U'%'U#UO%')#)%#Q'%'Q%MS#S%%QS#SM%%U#+-#-%#SY#US#Y+%%U#US%%+#+S%+)%QW#W+'%-#+U#-+#QK#UQ'+%#O+%)+%%+#+S#SM%+)%GK#KM#M%%K)%%M#)+#+%#MK%)K%EK#KQ#Q)%)+#+%%)Q#KE#QK%K)%)Q#K%#QK%IK%EK#K%%IK%%+#+)%%I#I)%)I#IG%%I#I)%CI#IG%'O#IC#OI%CI#IO#O'%)K%K%%IK#KO#O)%%)#)K#KE%)'%I)%%K#IE#KI%)I%CI#IO#O)%)I#IK#K%%IC%IK#K%%IC%%+#+)'%+#+)%%C#C)%)C#CA%%)%)'#=A#AE#E)%)E#A=#EA'?'%'?%;?#?C#C)%%+#)?#+)#?;'=A#A)%)=#=9';%%9;#;7%%)#)''%7#7'%'7#75%37#7;#;'%';#73#;7%%)#)'#79#9%'%)#)'+%)#)''%)#)'"},hen:{n:1490,t:8928,s:.0013047,o:[-.69,.1621,-1.2301],p:["sRAkm?lJCkk?mrj)jfjdjEnVjOjdj`jzj%p&j`j`jfjdj=p8jjj`jhjjjCpBjljbj[jrjCorj7jnjQjtj#lB/l>j%jfjdj=nBjAjfjdjrj)psAp7Sq-7q6qO3qPqY+qFpBj=jMkHj?j5n8jIjbj+mnhjfjfj5n8j=jfjdjjj3q#Ip3fqE;qXqxr)qz9qXqb`j+nxWodSmD^j-n6jIk.Wmrhjfjfj7n:j=jfjfjfj7q-Op/j-q^Gqw7rcrY-rN?quq~CpC^p.WnU[nLjUjzj%laj1jUkAj)jClZj+j^jlj7n8j7jdjdjhj'pmj/j[jfjdjfjAq9Yp+j?`r_Qq{=s%rv1rwrh/rNEqRpghnd[o[j'jjjlj=loj7jlflJj3jfj#o9j#jhjdjfjYjKqCj?jnj^jlj`jjj-stbjzj9m4j/jdjEt0j)jMo}j+jWt2hj5qVj)sSr|KsQs_sQsFrsOqq?r@bj3nvdoxj-jrjjj^j-n,j=jjj)mvj)jfjfjEo~jMj`jdjfjbjhj1t.j=jdj=nIjQj^j+vgfjIs*j/jAw+j5j#tdj/wGj)uij-wEj+j#tnj)v0UtdWuUAtMUtTs$ArcWp?j3[q-j;jtjfjnj-nHjMjfj7mxfjfjfj7pwhjvjSjfjfjlj^j;uGj+jOjMp5j)jfj;w1j3j/tfj9j+xcdwRdyzSx|^z.Yxz^z.dj)wq^x{`wL^xJj3htlWu[`s(j'j'snj7j;m>j/jOoxj3j^jpj=o|jOjWjfjfjfjdj/u?j/jQjUoyj7jdjAw;j%uyj;j/y~Yx|dzNSzWO{^OzlO{v{LM{`Mz`K{IOy<j)dz(hwR[xPj5j9s4j+j=uOj+j`jKm2^jzj3ofj9jp`n$j;jfjfjdj)rXj;jhjhjfjfjdj^jhj3w-j;j5t^jAj1z&Yy*j1j#{`^zlM|sE|7Q}1C}2}QA}4}KC|r|6YzrE{OQy8j+fy~j)v#j7j-w-j=jWjEnOjIjjj+rkjKjfjfjYjCq9j;jhjfjfjdj^j3uIj+jfj9qTjAjSxkj+j5wcj'{Wdj)zjO|{A}6}fE}k=~#8K~#88=~#8M~#849~#81A}e=~#7yC|~|4Wz`O{?j%j/w_hx]j#jhj'quj1jMtFj1jrjfjfjdjfj+svj)jljdjfjfjdjfjIv&jQj+t`jIj%z6fy<j-j%|qK|7[}`~#86;~#8p~#8a?~#9,~#9=~#96~#91~#8r~#8H7~#81A}ZA~#7kK{}K{Yby$j)fylj?j)tYjIdvgj%jjjhjbjfjWjrjCofj1jfhlJj5jfj%q+jCjfjfjdjfjYjpjphx:`jMv5fjO{Ofj)z`b}5I}ZE~#8j~#8aA~#9@~#9b~#9k~#9v~#9k~#9b~#9F~#9-~#8Y~#8$?~#7wI|j|$^z9[z,j3v%j#j7w%j9jfj=nEjAjxfrJj9jbjfjWj1o5hjdjfj5qMjUjrj-nGjOjdj;xRj-j1wNj={d[{ob}Y~#8,G~#9,~#9O~#9o)~#:*~#:1'~#:4~#:3+~#9|~#9]~#9A~#8p~#86?~#8'G}$|:YzQWzBj-w@j)wIj[j-qHjMj1srj%jdjfjfjdj9oIYjrjfjAq`j[jr^njjCjdj?xZj1j+wXj={l[{wb}f~#88G~#96~#9^~#9y)~#:0~#:5)~#:4~#:5)~#:$~#9a~#9E~#8t~#8:=~#8)E}.|DUzbSzNj%w]j%wbjMrvj%jOt2j1jdjfjfjdjjdo^jKjrj)qMjUjfj9mHhjfjdj9xPj-j3wJj?{d[{ob}Y~#8.E~#9*~#9M~#9m)~#:$~#:+)~#:*~#9w~#9j~#9N~#93~#8b~#80;~#8#E}(|@SzfQzD^wifxRYjQt-j?tJjAjfjfjfjdjfj'oGj/jMp$jAjfjjj`jrjWjfjphx<bjOv3fjO{Ofj)zbb}7G}_C~#8h~#8_?~#98~#9S~#9T~#9Y~#9L~#9A~#9&~#8R9~#89?}i;~#7s?|v|,Qz`Mz<[widxPYjKt9j;tTjIjfjfjfjdjfj-svj)jjjdjfjfjdjfjGv$jQj+t^j?j-z4fzE[|wG|?[}SK}q;~#8b~#8T;~#8p~#8Z9~#8f~#8L7~#8E~#8(9~#8#9}B|u{yE{`MzSIz6dw]`wWj=t-j7tBjAjfjfjfjdjfj'rTj?jdjfjfjdj[j5uIj+jhj=qLjAjhj#yhj+j5w]j#zZbzjM|{C}.}WC}T}vA}a}zA}T}f=}6}EE|1G{pMzrA{EKy:Wy#`wB[w5jMhquj+j9s|j%jrjfjfjfjdfpsj5jfjfjdj%rTj;jljdjfjfjdj[jjj3w+j9j7tYjAj3z$[y$j1j#{SWz`O|.{qM|J|'M|J{{K|4{cG{dKzjC{EGz1yG^wkMxPj'j3tffuhj)jbj/nxj9jbhrZj=jtjfjfj7q9j=jdjhjfj^jlj+u9hjWjtj3nWjEj`jCw9j3j3tjj;j/ypj%j-wibz6[y,^zJYz1zeUz3z]Qy}zDOy(Qx{YwaQxR[v'j/j#vyj5j5qgj?j1t:j=j`jtjfjfjbj5orjMjfj7lgj;jfj)odjGjdjhjfjUjtj3t:jAjjj;nMjUjYj1vyj/j?s8j+jIwIj-usj1j'xZj'w*j%xcj#w6hx_hw0dxJfv'j)hx4j'j1t`hurj5j5qcj?j/u=fjYjrjfjfjfj^jCqEjEjfjfjfj/n*j5jfj%oEj-jhjdjfjYjUrZj%j`jdjhjfj[jzj1t.j/jfj5nWj;jtbuOjAj5qLjOj%u[jSbqkj?j-ubjQ`qoj=j)uOj7j1qRjW`u;j#jjj7nWj=jOrwj9jjjhjfj^jhj1q1jAjfjfjfj-n.j;jfj'n$j5jhjfj[j/ojjQjfjfjdj7pw[jrjfjfjdjGq+[jrjfjfjdjIp4jUjfjfjfj7ofj9jhjfj^j/n(j;jfj)","|`#$#9#-#k)8+&#j3)+&.SjA$&)%&j^)#%&#jv&,'-&j/7C(F<j^#r44&%)j7D)$3Qk&XcSjj##jf$#j%b/jAb9&Lcjv=0Dsf4,)+j7@('5MjfNRSjvF;jf#jfQNhj#`8Lj5Qdeak0hLZu960)1j9<.)7Gj^JLSjhR[Uj/(RkNWej5S`RjAfPNk8S*j(jW=(z&*%jhV*,IjI#%$$QjjH@2)C&jd$XY^fTb%jdHOj`=gj|fNjjQ2ejMWU,Rj?=.D{/('+j`<P+#$Qj9#-85(&OjnR+HBU-%jf$#NO%jEKTK#jdDKj`#jf#jpSLgjf`Y2Nj;QM*TTjt;,@{3.,%-jUN/6%+=?jO@B<-O+UjhT*TQ'jf#LM#jf###jIMO_#jd##%jEK:TkJ`VjAh9]ik.h3(PPjj7*:{9**%+jj8L6*%5?=jvZ0P07MIj?*T9MOj;JC#k(J-#jf###j-`^c#jf#-JjQW[FDj;S^j*Ljrj)E+,j&j;5A6.y~0@2'A35jj<g8,3MOjEF<OQj`LBMjd#,Ij?T`#jf##j`KF#jOGQ_ekJM@JjIUQ9@ijG5^I38e>jO-(({%,*%--jQ<_.(%-5d9jMi</QUjULLY^fR[#k.LZWjp##jf##j9Q&jtWJHjMMW]ck*h5TXjfYS+&2gBjj-3$6,{=0B,%5A1j[Bi0);hjpXV-fk<e_5hjI$#j`RSKjC##jf##jhOXTjrQ$jlS>gjS`[0gj?Gj)1(<ijS7K1&6J4{36P<,%5CIjUi<)hKjEe6W`jdgLUjr*MjCZUjl#jf#jdGLjnQ_Xjd[bPj3j#C_ejzj'C*j&Jjd;YE)$,PNjS'$(~#7k&%'jQLJ<&%+EY=jfJj$0;j'k*g_7hjEPYUj-ZSjn#jf#jf#jd#jf3ijbh,jIhBik(h9Hj(jfUW/&6j$@jh+1&2*}~*,%-jMTN.'=QMjhaX3hk.iPfjW<hj;#k:P$jf##j'W-jd#jfAgj^h8jWfDgk,f:gjhj#=*XVjW3A1&8:~#7s,.%/jKVJ.';QOjfeR3fk,iNfj[BhjA#k4g=jpWaj'W-jd#jfCgj`h<j`fDik0d8gjjh5Bj$jSCE1&8L8~#7o*')jMTH4#'?QKjhaX3hk.j$NfjW<hj;#k@R(jII,jf#jd#jf9gjfh8jdfHgk@U8gj;Mj'2gjUKG1&8ND~#7q$#jWLJ<&#1CW;jfJj$0;j'k*g_7fjGR[Uj-XSjl#jf#jf#jdSPjnWiTjfU+j^fJgkHU:gj=Oj)4ijYQG3&:PH|c6L<,%3CIjSi:'Y[jCgQSj[N_UjhT[MjA##jf##jf##jd%NjpfDjfYRjGhXVk@d>gjxf4ij[OI5&<RF|c0>.%5?/j[Bg0';j'=jOZT3Mj[R7fjbH/jf##jf##jf##jd##j'Wj#TjfUXLjYS`Tj?fNTjzj';*Hj(jd;S5(<R8|X*(#--jQ<_.(%-5d7jOj$:/OUjULHY[j'NM%jd##jf##jf##jd##jhOFJjhI,jlS8gjU^W2Nj/Ij%+(6j(Bjx5=(>4{A4,8%=15jj@RH0)5KMj7,T5MOjjTRU#jf#TSjh##jf##jd##j9Q?HjlOL#jAMIXZk&j%;.PTjl?['$.a<jd+&,{3&%)jM<6,%/?;jIBB8+Q'Sj^DBFW-jf#:CCj=###jf$%#jd###jf#GPTjrQOL#jf+Q2LLjMCQC/$6DJj[7/$46x8(')jY<J+#&Ok$X.)>)=6IjI#&R7K'Yj######jd$PS##jf)UZ##jf###&TjlQ+Q4J)jCM0?(<)Tjj91$:8sr,)/jKL'#+Wj)#####k2N%####jCK(####jf#####j?M&#*Tjf-&.","#)(%$)&#j`6+(#2j,5,?hLj$3&'j3HTU:8j%8NM0:f70-#$7)#jb4&%)LB##3OAXgU`g1GiEML'$0V7S$=X3bjt2,)+N>,)5I-RVS+PO%#,K>af`FF4GSa]b%/Pkk4,'/N>.';G$NNQ#RdYa-WPWe8GOR,#+JCUD2NA*ka(%'.0++%>2'?3$TL,'1b*i4[bj&TChFZS+##%###ON#PSS2PB=0Bl+(')$426';/&NP*$AW=+Bj&6&)Q[5R_0=j#Ca_3j#@XU'#%#)SX#FWS<J8II.RN/;,@l%.,'-.4T$%7E;,PP2)5j#?)Jj&.?j%3j*J1hAiDfO__9d,iKf0J9UcKN'%`X]W)Q(HH(9*<k{,,%-):H2*%/=?5<j$8,3QO#j&@/WYaR9h;X]fOiPf[ga5h#eOQ)VZCG9J-/Uc#Q9X0PQ$1DkJN###,K?)X.N.7IG<H:OU%PPO7eWUeTChFDhJRGh2JX`fcJ=K;JFDU+fV,$_W#I@#,Mjx40%95@J/H0'7C(UX*R5IM.HJW[iR7h;RgUYg=Mg=[T(.VGI1FL^`a#PIMD$(R/O$Q.J+##QjYL)###)S0N$P3M(GNLU#j#c_Y#IgA,TdSV>hJ:hRR`W8L'#LM#SRNO#QP.V;M$;F/%#$%Sj^N%#######$PS0G8#eOQ:#cU1,I>_U-####>I#FGW%XDG.#JW[g%NM%S$P$+<);.#^,+/jS2+7a$#'F-E.*K1P#]U+fZXO#/F7MHVS'###%###########$%$#LO##$#P5K,Q&N##/WjjX0####1F9#################GL)AgIUP&#################+HA##`V*####j'W-####,I>####################+W_@I*############$%##$#<I,#$####-Yj%#1F9###hX0################XU'XU'##############*R[#CJ+##########j+/$S##*A:%#+J.Q$^T*c[YP#,I:LIWR&######MN-U_P3K*####)SX#FM(####$###%#j7Q$######%#OP%$%#1H$IWT$W_NKYg1be'Qg7#PQ###ON###PQ###############j?M&###(T3O#S4J(ZEOK<F7SZ%JM$2fV(ha0fVLh<cYj%V#UTH#IST*#+JC/UHF/>K.###.Zjr31&62CK.E1&6@+TY+Q2HL)OKX]j#S>gMYg1be'`e)Oe?UZP/K('SV#HSO@F:M)W2P0ZOG.#%Nj^=E,#)N:(COG3(8FH'j';.PV,b[0e:j#GRPhDDfBPh8_W`R#S<g'MMX]f-S2LN1K.E(B'P$1(0j^'$(7=9/&.@:5MO1(0cB$[U16j&,h?ZaEh<iCh>g;h@i5hE_e+`Y0g0j'=.RV2CQE/&4FJ&91&88j^'$(+519(:.49WK'$._>(U^/&8j(@=bM.aT=j)=,ZZ5j)?,]]/dQ0j&H'Gj%3(<i*?^)$0c:)7-$44jb)$*+/3&6.5C3&<<,9O3&<D4;O5&<H'G5&>B#/9&:2')$*"],c:["k(#######%#####$##%$#$%$#%$###################)##########&%##$##$###############)##############$##$#$################)#####################$##$#%$########$%#%##%$##%###############################$%$%$#%#$####&###%######%#######%$######%####################################($###%#######%##$#%##%##$%######%##################################*####%$#######%#######%#$%##%$%#%$##%#################################*#######%$######%####%###%#######%#################################*#####################%####%$%#%#$%###%#################################*###################%####%##%$%####%#################################*###################%###%##%$%##%####################################*###################%$###%###%$%%###%################################*#################%$##%##%#%#####%###############################*#####################%##%#%$%#%$%###############################*#################%$##%##%#%#####%##############################*##################%$###%###%$%%###%################################*##################%###%$%#%#####%###############################*####################%###%##%#####%###################################*#####################%####%###%#####%###################################*#######%$#######%#####%#$%#%#$%###%####################################*###########%#######%##$%#%########%######################################(##########%########%##$#%########%######################################&###%###########%#############################","jl#####$#3####($##%$*$###%(###################A####&%##$#.'%$*$#($##############A##########$#%$*%$,#*##$#%$###%$#####A##################&#%,%$(#'&&##$%)&$&%#7##%####%########################$#%$$#$'&%*)'$&&'$&%###'#$###%%######%%##$#%##%##$%################################2####'$#####%'$#$#%#%'$#$%#'#$%#%##################################4####%##$##%##'$##$%#%%#$%#%%###'###%#################################4#######%#$###%#%#$%%'$$%'###'$%#%#################################6#####%#$#####%#%$##%#'$##%%$%#'#$%'##%#################################6#######%#$###%%$##%'$$%%%##'$%#'##%#################################6########%$##%#%$##%'$$%'#%%$%'#%####################################6#############%#$##%%#$#%%##%%$%'#'#%################################6############%#$#%%$#%%#%%#)$#'###%##############################6############%$##%%$#%%#%%#)$#'###%##############################6############%#$#%%$#%%#%%#)$#%%#%##############################6############%#$##%%#$#%%##%%$%'#'#%################################6########%$##%#%$%#'$$%'$%%%##'##%###############################6#######%#$###%#%$##%%$%%%##'##'##%###################################6#####%#$#####%#%$##%#'$##%%$%#'##'##%###################################4#######%#$####%#%#$%#%'$$%#'#$%'##%####################################4###%##$#%##'$#$%##%'$#$%#'###%%###%######################################2###'#$###%'$#######'##$%##%%#####%#$%###################################*###'$###%%#####%#############################","jW###$#$#9%###,&##%$.$%$#',###################O%##$&%##$$2''$0$#,$%$############Q##########&#%$.%#2#.$%&#%$###%$#####Q##############$%$#(#)2%$,%'((##&'+($('$C$#)$###%####%###################$##$$#$'(%,+)$(('$('###)$####%%#%$%$#%'##$#%##%#####%#########################$#%#$6#$#%'$#####%'#$##%#%)$$$%#)#$%#%###%##############################<####'$##$#%##)$#$##%%'#$#%%'$##)###%###%#############################<#$###%#'$$###%#'#$%%'#$%'##%'$%#%##%##############################>#####%$######%#%$##%#)$$%%'$%#)$$%)##%##%##############################>#######%$####%%#$#%)$$#''##'$%%'##%##%##############################>########%$###%%$#%#)$$%)##'$%)#%#%##################################>#############%$###%'$$#%'$%%'$%'#)#%#%##############################>############%$###)$$%'$''#)$#)##%##%############################>############%$###)$$%'$''#)$#)%$%##%############################>############%$###)$$%'$''#)#$'%#%#%############################>############%$###%'$$#%'$%%'$%'#)#%#%##############################>########%$###%%$%#)$$%'$'#'##)##%##%############################>#######%$####%#%#$#%'$#''$%'##)##%##%################################>#####%$######%#%$##%#)$$%%'$%#'##)##%##%################################<#$##%##'$#$###%#'#$#%%)$$%#'#$%)##%##%#################################<###%######%'$$##%#%)$$$%%'##%#'###%###%##################################8###'#$###%)$##$#%$%'##$%%#%%#####%#####%################################.###'$##%%%#####'$#####%######################"],a:"j-#########$#%##$#%###$#%##$(%)###&#'##$#%####$%$##%#$#%########################$########%##########$#%#$#%##########$###############%$################%#$%##$##########$%###$%##################################%############$%$#%#$#####################$##%$#%##$##%##$#%#####%###########################$%$%$##########$##%#$#####$%##$##%##$%#'#####################################$%#$########$###$%####$######$%#)#########################################$%#$$%##$$%#%$$#####%$##$+################################################$##%$######$&%%%#$$###%'$%#######$%###########$%########$#%###########$%#$###%$#######$###%#%#####################$%#######$%###########$%#$##%#$################%#########################$%#################$%#$#%#$%$%$#####%$#####%###################################$%#####$%#$#%##$%$##%###$#%$#%###################################$%$%###########$%#######$%###############$%#######################$%#$%##################################$%#$%#####################$#%###$%######################$%###################################$#%##$%#################################################################$%###########################################################$%###$%####################################################################################################################################################################################################################$%###########################################$%#####################################",f:"K#################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################",i:"#%A#+%#?K#A?#K+%)+#+K#K?%%?#+-#-%#?K#K+%+K#?=#K?%C%%AC%C%%AC%%j3#-%#j1j?#j3j1#j?-%%j3#+-#-/#/%#j3j1%%j1#-/#/%%%j1#-%#j1j/%+-#-j9#j1j/#j9j1%/%#j5j=#j=/%-/%/%%-/%%j/#/%%-/#/j5#j/j-#j5j/%/1#1%#j1j7#j7/%/%%-/#/1#1%%/%%-/#/%%-/#/j)%/%#j+/%-/#/%%-/#/%%-/#/%%-/#/%%-/#/j##j#d%/%#fj%#j%/%-/#/%%-/#/1#1%%/1#1%%/1#1%%/d#d^%`d#df#f%%df#f%%+-#-%#d+%+d#d%%bd#df#f%%dW%[f#f%%df#f[%%j-#-/#/%#j+j9#j-j+#j9-%%j-#-%#j-j+%%j+#+-#-/#/%%%j+#-%#j+j)%+-#-j3#j+j)#j3j+%j/j7#j71+%j)#+%%)+#+j/#j)j'#j/j)%%j+#+-#-%#j)j/#j+j)#j/+))j'%)%#j'j+#j+)%')%)j%#j%h%)%#j%j+#j+)%')%)j%#j%f%j%%%j#j%#j%'%/j3#j)f#j3j)%hj)#j)j+#j+%%-%#j)j1#j1-%+-%-/#/%%-j'#j'j)#j)%'j'j)#j)%%j'%%j%j'#j'%%j%j'#j'd%%j3#-/#/%#j1j?#j3j1#j?-%%j3#-%#j3j1%%j3#+-#-/#/%#j3j1%%j1#-%%+-#-j9#j1j/#j9j1%j5j=#j=1+%j/#+%%)+#+j5#j/j-#j5j/%%j1#+-#-%#j/j7#j1j/#j7+))j-%j/)''j5#j-j'#j5j-%j)j/#j/j5#j5'%)j1%%)#j1%%)'#j/j1#j1j7#j7)%-j;#j3j+#j;j3'%+#j1%%+)#j/j1#j1j7#j7+%%/#-j;#/-#j1j3#j3%#j;j1)j/j7#j7+%%/#-j9#/-#j1j3#j3%#j9j1)j/%%j-j/#j/j1#j1%)%jM#-/#/%#jKjY#jMjK#jY-%%jK#-/#/%%%jM#-%#jKjI#jMjK%%jK#+-#-%%+-#-jS#jKjI#jSjK%jOjY#jY1+%jI#+%%)+#+jQ#jIjG#jQjI%%jM#+-#-%#jKjS#jMjK#jS+))jO#jOjI%jK+'%jI#)%%')#)jO#jIjG#jOjI%jCjI#jIjO#jO)%+jI#jI%%jGjI%%)#jI%%)'#jGjI#jIjM#jM)%+jQ#jIjA#jQjI'jGjO#jO)%%-#+jU#-+#jIjK#jK%#jUjI'jI%%jGjI#jIjQ#jQ)%-jU#jUjM'%+#jK%%%-#+)#-+#jIjK#jKjM#jM%%jKjM#jM%-%jb#+-#-%#j`jr#jbj`#jr+%%j`#+%%)+#+jp#j`j^#jpj`%%jl#-/#/%#jjjz#jljj#jz-%-/#/%%-/#/%%%jh#-%%+-#-jt#jhjf#jtjh%13#3%#jpj|#j|1%13#3%%1%%/1#1%%%jj#/1#1%%/1#1jt#jjjh#jtjj%%jp#13#3%#jnjv#jpjn#jv1-+%%)+#+jl#jljf%-/#/%#jhjn#jn-)%jd#+%%)+#+jh#jdjb#jhjd%jd+')%%')#)jd#jdj`%j[j`#j`)')jf#jfj^%jYj^#j^jf#jf)%+j`#j`%%j^j`%j`%%j^j`#j`jh#jh'%+jp#jdjW#jpjd%%+#jd%%+)#jbjd#jdjn#jn+%/jr#jhjj#jj%#jrjh)%+#jf%%%+#+)#jdjf#jfjh#jh%%%-#+)#-+#jfjh#jh%/%jn#/1#1%#jlj~#jnjl#j~/%%jn#/1#1%#jnjl%%jl#/%%-/#/jz#jljj#jzjl%%jt#13#3%#jrk(#jtjr#k(1%%jt#1%#jtjr%/1#1%%/1#1%%/1#13#3%%%jn#1%%/1#1jz#jnjl#jzjn%5%#jvk&#k&5%35#57#7%)3%%13#35#5%%%jl#3%%13#3jv#jljj#jvjl%%jr#35#5%#jpjz#jrjp#jz3%35#5%+/%%-/#/1#1%%/jf%/%#jj/%-/#/1#1%)-%%+-#-jl#jbjY#jljb%j^jf#jfjh#jh%%jf+')%%')#)jj#jjjb%j^jf#jf)''jd%j`jh#jh'%'jp#jhj`#jpjh%jdjj#jjjp#jp'%+jv#jvjl%%+#jl%%+)#jjjl#jljt#jt+%/j|#jnjp#jp%#j|jn)%+#jl%%+)#jjjl#jljv#jv+%%1#/jz#1/#jpjr#jr%#jzjp)%-#jn%%%-#-+#jljn#jnjp#jp%%%/#-+#/-#jnjp#jp%1%jt#/1#1%#jrk*#jtjr#k*/%%jt#/1#1%#jtjr%%jr#/%%%jr#-/#/%#jrjp%-/#/k$#jrjp#k$jr%%j|#57#7%#jzk.#j|jz#k.5%57#7%+%jt#1%%%jt#/1#1%#jtjr%/1#1j~#jtjr#j~jt%%jz#57#7%#jxk(#jzjx#k(5-/%%%jp#-/#/%%-/#/jx#jpjn#jxjp%%jt#/1#1%#jrj|#jtjr#j|/%/1#1%)-%%+-#-jl%-/#/%#jpjx#jx-)+%%)+#+jj#jjjb%+%#jn+%)+%-/#/%%-jt#jjjb#jtjj%jfjn#jnjp#jp%%+%#jn+%)+%+%%)+#+jj%+%#jfjn#jn+%)+%+-#-%%+jj#jjjb%jfjn#jnjp#jp%%jn)%+jn#jn%%jljn#jnjb%jhjp#jpjx#jx)%%/#-k$#/-#jp%#k$jp%jnjp#jpjf%jr%%jpjr#jrj|#j|+%%3#1k&#31#jvjx#jx%#k&jv)jt%%%-#jrjt#jt%%%-#-+#jrjt#jt%%%/#-+#/-#jrjt#jtjv#jv%1%jn#13#3%#jlk$#jnjl#k$1%%jl#1%%%jn#/1#13#3%#jljj#jnjl%%jl#1%%/1#1jz#jljj#jzjl%%jt#79#9%#jrk&#jtjr#k&7%%jt#79#9%#jtjr-%jl#1%%%jl#/1#1%#jljj%/1#1jt#jljj#jtjl%%jp#35#5%#jnjz#jpjn#jz3%35#5%-%jf#-%%+-#-jn#jfjd#jnjf%/1#1%#jjjr#jr/+%jd#+%%)+#+jj#jdjb#jjjd%jfjn#jn-'+-#-%%+jj#jjjb%%jf#+-#-%#jdjl#jfjd#jl+'+-#-%%+jh#jhjb%+%#jd+%)+%-%%+-#-j`%j[jb#jbjd#jd%%+%#jb+%)+%+-#-%%+j^#j^jU%+%#jYjb#jb+%)+%/j`#j`%%j^j`#j`jU%jYjb#jbjd#jd%%+%#jb+%)+%-/#/%%-j^#j^jS%jYjb#jbjd#jd%%jb+%3jb#jb%%j`jb#jb%%j`jb#jbjS%jYjd#jdjf#jf%%%-#jd%%-+#jbjd#jdjn#jn-%%1#/jp#1/#jdjf#jf%#jpjd%jdjf#jf%%jdjQ'jd%%jbjd#jd%%jbjd'%jt#79#9%#jrk,#jtjr#k,7%%jt#jtjr%%jt#jtjr%%jr%%jt#jrjp#jtjr%%jr#1%%%jr#/1#1%#jrjp%/1#1j|#jrjp#j|jr%%jv#35#5%#jtk&#jvjt#k&3%%jv#jvjt-%jn#+%%)+#+jv#jnjl#jvjn%jrj|#j|/)%jn#+%%)+#+jv#jnjl#jvjn%%jr#+-#-%#jpjz#jrjp#jz+))jv#jvjn%+-#-%#jrjz#jz+'%jp#+%%)+#+jv#jpjn#jvjp%jr+')+#+%%)jt#jtjn%jjjp#jp)%+%%)+#+jn%+%#jjjp#jp+%)+%-/#/%%-jl#jljf%jhjl#jljn#jn%%jl+%-/#/%%-jj#jj%%jhjj#jjjb%+%#jdjl#jl+%)+%1jj#jj%%jhjj#jjj`%jdjl#jljn#jn%%-%#jl-%+-%57#7%%5jh#jh%%jfjh#jhj[%jbjj#jjjl#jl%%jjjl#jl%%jjjl#jl%%jj-%/1#1%%/jh#jh%%jfjh#jh%%jfjh#jhjU%j`jl#jljn#jn%%jljn#jn%%jl%%jjjl#jlj[%%jr#35#5%#jpk(#jrjp#k(3%%jr#3%#jrjp%%jp#13#35#5%%%jp#35#5%#jpjn%%jp#3%#jpjn%13#3j|#jpjn#j|jp%%jv#9;#;%#jtk(#jvjt#k(9%%jv#jvjt/%jl%%jl#-%#jljj%+-#-jt#jljj#jtjl%%jp#jnjz#jpjn#jz1+%jj#+%%)+#+jr#jjjh#jrjj%%jn#-/#/%#jljv#jnjl#jv-)%jj#+%%)+#+jp#jjjh#jpjj%jljr#jr-'+%%)+#+jn#jnjh%%jj#+-#-%#jhjp#jjjh#jp+))jf%)+#+%#jhjn#jn)')jf#jfj`%)%#jh)%')%)jf#jfj`%jbjh#jhjj#jj%%jh'%+jp#jhj`#jpjh%+%#jdjl#jl+%)+%-/#/%%-jh%jdjh#jhjj#jj%%jh+%/1#1%%/jf#jf%%jdjf#jfj^%j`jh#jhjj#jj%%jh+%57#7%%5jf#jf%%jdjf#jfjY%j`jh#jhjj#jj%%jhjj#jj%%/%#jh/%-/%35#5%%3jd#jd%%jbjd#jd%%jbjd#jdjS%j[jf#jfjh#jh%%jf%%jdjf#jfjh#jh%%jfjh#jh%%jf%%jdjf#jfjS%%jl#79#9%#jjj~#jljj#j~7%%jj%%jj#jjjh%%jl#jjjh#jljj%%jl#jljj%%jl#jljj%%jj#/%%-/#/jr#jjjh#jrjj%%jl#35#5%#jjjx#jljj#jx3%%jl#jljj+%jf%+jn#jfjd#jnjf%%jj#/1#1%#jhjt#jjjh#jt/)%jf%+jn#jfjd#jnjf%%jj#-/#/%#jhjp#jjjh#jp-)%jf%)jj#jfjd#jjjf%)+#+%#jfjl#jl)')jj#jjjd%jf+'%jd#)%%')#)jh#jdjb#jhjd%j^jd#jdjh#jh)%)%%')#)jb%jbjf#jf)%+-#-%%+j`#j`j[%+%#j`+%)+%+j^#j^%%j[j^#j^jW%jWj^#j^j`#j`%%j^'%+j^#j^jU%+%#jYjb#jb+%)+%/j`#j`%%j^j`#j`jU%jYj`#j`jb#jb%%+%#j`+%)+%3j^#j^%%j[j^#j^jS%jWj`#j`jb#jb%%j`jb#jb%%-%#j`-%+-%57#7%%5j[#j[%%jYj[#j[jM%jUj`#j`jb#jb%%j`%%j^j`#j`jb#jb%%j`%%j^j`#j`%%j^j`#j`jb#jb%%j`%%j^j`#j`jI%%jr#79#9%#jpk,#jrjp#k,7%%jp%%jp#jpjn%%jr#jpjn#jrjp%%jp%%jp#jpjn%%jr#jpjn#jrjp%%jp%+jz#jpjn#jzjp%%jv#jtk&#jvjt#k&1)%jr%%jr#+%#jrjp%)+#+jz#jrjp#jzjr%%jv#jtj~#jvjt#j~/)%jr#+%%)+#+jx#jrjp#jxjr%%jt#jrjz#jtjr#jz+)'jv#jvjp%jr)%%jr#)%%')#)jv#jrjp#jvjr%jljr#jr)''jp%jljp#jpjt#jt'%'jt#jpjl#jtjp%jpjt#jt'%)jp%jpjt#jt)%+-#-%%+jn#jnjj%+%#jn+%)+%-jl#jl%%jjjl#jljf%jfjl#jljn#jn%%jl)%-/#/%%-jj#jjjb%jfjj#jj%%jhjj#jjjp#jp+%13#3%%1jh#jh%%jfjh#jhj`%jhjj#jj%%-%#jh-%+-%9jf#jf%%jdjf#jf%%jdjf#jfjY%j^jf#jfjh#jh%%jf%%jdjf#jfjh#jh%%/%#jf/%-/#/%%-/#/1#1%%/jb#jb%%j`jb#jbjd#jd%%jbjO%jYjf#jfjh#jh%%jf%%jdjf#jf%%jdjf#jfjU%%jl#13#3%#jjjx#jljj#jx1%%jj#13#3%%%jj#1%#jjjh%/1#1jt#jjjh#jtjj%%jl#jj;#jljj%%jj%%jl#jjjh#jljj+%jf%%jh#jfjd#jhjf%%jf#-%%+-#-jn#jfjd#jnjf%%jh#13#3%#jfjr#jhjf#jr1%%jf%jQjf#jfjd'%jd%+jd#jdjb%%jf#-/#/%#jdjl#jfjd#jl-)%jd#jbj[#jdjb%)jf#jfjb%jb+'%j`#)%%')#)jd#j`j^#jdj`%jYj`#j`)''j^%jYj`#j`jf#jf'%'j`#j`jY%jb'%'jh#jbj[#jhjb%j^jd#jdjh#jh'%'jh#jhjd%jdjh#jh'%)jd%jd)%+jd#jdjf#jf%%jdj^%j^jd#jd%%jbjd#jd'%+jl#jdj[#jljd%j`jd#jd%%jbjd#jdjj#jj)%/jd#jdjf#jf%'jdjf#jf%%jdjj#jj+%57#7%%5jb#jb%%j`jb#jbjW%jb%%j`jb#jbjd#jd%%/%#jb/%-/%35#5%%3j^#j^j`#j`%%j^%%j[j^#j^jO%jUj`#j`jb#jb%%j`%%j^j`#j`jb#jb%%j`%%j^j`#j`%%j^j`#j`jM%%jb#13#3%#j`jn#jbj`#jn1%%jb#jbj`%%jb#jbj`%%j`%-j`#j`j^%%jb#j`7#jbj`%%j`%j`j^'%j`#j`jU%%jb#j`j^#jbj`%%j`%+j`#j`j^%%j`#j`jl#jl/%%j`#j`j^%jKj`#j`j^%%j`#j`jW%)j`#j`j^%%j`#j`+%j`j^%%jb#j`jY#jbj`%'jd#jdj`%jWj`#j`)%%jb#jbj`%'jd#jdj`%jYj`#j`jf#jf)%)j`%%jb#)+#+%#j`)#jbj`')j`#j`jY%)%#jYj`#j`jf#jf)%')%)jf#j`jY#jfj`%j`jb#jb%%j`jd#jd'%'jd#jdj`%j`jd#jd'%)j`%j`)%+jh#j`jb#jb%#jhj`%j`jY%jYj`#j`%%j^j`#j`'%+j`%j[j`#j`%%j^j`#j`)%-j`#j`jb#jb%%j`jW%jYj`#j`jb#jb%%j`jf#jf)%1jl#j`%#jlj`%j^j`#j`jU%j`jb#jb%%-%#j`-%+-%5j^#j^%%j[j^#j^j`#j`%'jUj^#j^j`#j`%%j^%%j[j^#j^%%j[j^#j^j`#j`%%j^j`#j`%%j^%%j[j^#j^jK%%3#31%%j^#j^1%%j^#j^j[%%j`#j^j[#j`j^%-j^%%j^#j^jt#jt7%%j`#j^j[#j`j^%%j^%jOj^#j^j[%%jb#j`jS#jbj`%%j`%%jb#j`j^#jbj`%+jh#jhj`%%jb#j`/#jbj`%%jb#jbj`'%jb#jbj`%)jf#jfj`%%jb#j`jh#jbj`#jh+%jSj`%%j`%'j`#j`j^%j`jf#jf)%%j`#j`j[%'j`#j`j^%j`)%)jf#j`j[#jfj`%%j`#j`jf#jf)%jYj`#j`j^%)jf#jfj`%%)#j`%%)'#j^j`#j`jd#jd)%)j`'j^'%'j^#j^jY%jYj^#j^'%)jd#j^jY#jdj^%jYj^#j^jd#jd)%+jf#j^%#jfj^%j[j^%j^j`#j`%%j^jb#jb'%+j^%j^%%j[j^#j^)%-j^#j^%%j[j^#j^jU%jWj^#j^j`#j`%%j^)%/jj#j^%#jjj^%j[j^#j^jS%jWj`#j`jb#jb%%j`jf#jf+%57#7%%5j^#j^%%j[j^%j^j`#j`%%j^%%j[j^#j^%%j[j^#j^j`#j`%%j^j`#j`%%j^j`#j`%%j^%%j[j^#j^jK%%j^#j^1%%j`#j^j[#j`j^%%/#/j^%/-%%j[#j[jt#jt9%%j^#j[jY#j^j[%%j[%jOj[#j[jY%%j`#j^jQ#j`j^%%j`#j`j^%%j^%%j`#j^j[#j`j^%+j^%%j^#j^/%%j`#j^j[#j`j^'%jb#j`jU#jbj`%)jh#jhj`%%j`#j`+%jQj`#j`j^%%jb%'jb#jbj`%jWjb#jbjj#jj)%%jf#jdj^#jfjd%'jd%jdjj#jj)%)jj#jfj`#jjjf%%+#+)%jdjh#jh)%)jh#jhjd'jbjf#jf'%'jb%jb'%'jb#jbj^%j^jb#jb'%)jl#jdj^#jljd%j^jd#jdjl#jl)%+jn#jfjh#jh%#jnjf'jf%%jdjf#jfjj#jj'%+jf%jfjh#jh%%jfjl#jl)%-jp#jf%#jpjf%jdjf#jfj^%+%#jf+%)+%/jr#jf%#jrjf%jdjf%j^jf#jf%%jdjf#jfjh#jh%%jfjl#jl)%5jx#jf%#jxjf%jdjf%jfjh#jh%%jf%%jdjf#jf%%jdjf#jfjh#jh%%jfjh#jh%%jfjh#jh%%jf%%jdjf%%1#1/%%/%/-%%j`#j`;%%jb#j`j^#jbj`%%jb#jbj`%%j`%%jb#j`j^#jbj`%%jb#jbj`%%j`%%jb#j`j^#jbj`%%-#-j`%-+%%3#31%%j[#j[1%jGj[#j[jY%%j`#j^jU#j`j^%%j^%+j^#j^j[%%/#/-%%j[#j[-%jMj[#j[jY%%j^#j[jU#j^j[%)j[%%j[#j[+%jQj[#j[jY%%)#)j^#j^jU%)'%jSj[#j[jd#jd)%%j`#j^jW#j`j^%'j^%j^jd#jd'%'j`#j`jY%j`'%'jh#jbj[#jhjb%j[jb#jb'%)jj#jjjd%j^jd#jdjj#jj)%%-#+jl#-+#jdjf#jf%#jljd'%+#jd%%+)#jbjd#jdjh#jh+%+jd)j`'%+jj#jbj[#jjjb%j[jb#jbjd#jd%%jbjh#jh)%-jl#jbjd#jd%#jljb'%+#jb%%+)#j`jb#jbjh#jh+%/jb#jb%%j`jb'j`%%j^j`#j`)%5j`#j`jb#jb%%j`jU%jYj`#j`%%j^j`#j`jb#jb%%j`jb#jb%%j`%%j^j`#j`%%j^j`#j`%%j^j`#j`jb#jb%%j`jM%%9#97%%j^#j^7%%j`#j^j[#j`j^%%j`#j`j^%%j^%%j^#j^j[%%j^#j^j[%%j`#j^j[#j`j^%+j^%%j^#j^1%%j^#j^j[%jIj^#j^j[%%jd#jbjU#jdjb%%jd#jdjb%)jb%%jb#jb-%jOjb#jbj`%%+#+jf#jfj[%+)%%-#-+%jWjb#jb+%%jf#jdj^#jfjd%)jd%%jd#jd+%jYjd#jdjb%%)#)jd#jdj^%)'%j[jb#jb)%%+#)jd#+)#jdj^'j[jb#jbjh#jh)%%)#)jj#jdj^#jjjd%)'%jbjh#jh)%%+#)jj#+)#jjjd'jbjh#jh)%+jd'jb%%j`jb#jb'%)jl#jdj[#jljd%j^jd#jdjl#jl)%%-#+jp#-+#jfjh#jh%#jpjf'jf%%jdjf#jfjl#jl)%-jp#jpjh'jfjh#jh%%jf)%-jt#jfjh#jh%#jtjf'j`jf#jf%%jdjf#jfjp#jp)%5j|#jjjl#jl%#j|jj'jj%%jhjj#jjjl#jl%%jjjl#jl%%jj%%jhjj#jj%%jhjj#jj%%jhjj#jjjl#jl%'%9#97%%jh#jh7%%jh#jhjf%%jj#jhjf#jjjh%%jj#jjjh%%jj#jjjh%%/#/jh%/-%%7#75%%jd#jd5%%jd#jdjb%jSjd#jdjb%%jn#jlj[#jnjl%%jn#jnjl%%-#-jl%-+%%/#/-%%jh#jh-%jQjh#jhjf%%jn#jljb#jnjl%)jl%%jl#jl-%j^jl#jljj%%jp#jnjf#jpjn%)jn%%+#+)%jbjl#jl)%)jp#jpjh%%)%)'#jfjn#jnjt#jt)%)jp#jpjj%%+#+)%jnjt#jt)%)jp#jpjj%%+#+)%jnjt#jt)%)jv#jpjj#jvjp%%)%)'#jn)%+jx#jxjp'jhjn#jnjv#jv)%%-#+jx#-+#jpjr#jr%#jxjp'%+#jp%%+)#jnjp#jpjt#jt+%-jx#jxjp)jljt#jt)%%-#+jz#-+#jnjp#jp%#jzjn'jn%%jljn#jnjv#jv)%1k&#k&jr'jp%%%-#jnjp#jp%%-+#jnjp#jpj|#j|-%%7#5k(#75#jtjv#jv%#k(jt%jtjv#jv%)jr%%jpjr#jrjt#jt%%jr%%jpjr#jr%%jpjr#jrjt#jt%)%5#53%%3%%5#31#53%%5#53%%3%31%%;#;9%%jb#jb9%%jb#jbj`%%jd#jbj`#jdjb%%jb%%jd#jbj`#jdjb%%jd#jdjb%%jd#jdjb%%-#-jb%-+%%j`#j`1%%j`#j`j^%jKj`#j`j^%%jj#jhjW#jjjh%%+#+jh%+)%%/#/-%jQjd#jd-%%jl#jjj`#jljj%%+#+jj%+)%%jh#jh+%jYjh#jhjf%%+#)jl#+)#jljb'j`jj#jjjr#jr)%%+#)jt#+)#jnjf#jtjn'jl)%%)#)jt#jtjn%)'%jfjl#jl)%%)#)jt#jtjn%)'%jfjl#jljr#jr)%%-#+jv#-+#jvjn'%+#jl%%+)#jjjl#jljr#jr+%+jv#jvjn)jjjr#jr'%+jx#jxjn%%+#jn%%+)#jljn#jnjv#jv+%/j~#jpjr#jr%#j~jp)%+#jn%%+)#jljn#jnjx#jx+%%5#3k(#53#jrjt#jt%#k(jr)jp%%%/#jnjp#jp%%/-#jnjp#jpj|#j|/%%5#3k$#53#jtjv#jv%#k$jt%jtjv#jv%+jp%%jnjp#jpjr#jr%%jpjr#jr%)%9#97%%9#97%%jj#jj7%%jj#jjjh%%jl#jjjh#jljj%%3#3jj%%3#31%31%%7#75%%7#75%%jb#jb5%%jb#jbj`%jUjb#jbj`%%jh#jfjY#jhjf%%jh#jhjf%%-#-jf%-+%%3#31%%jb#jb1%jOjb#jbj`%%jl#jjj[#jljj%%-#-jj%-+%%/#/-%%jf#jf-%jSjf#jfjd%%+#+jl#jlj`%+)%%+%+)#j[jh#jh+%%jn#jljd#jnjl%)jl%%+#+)%j`jj#jjjr#jr)%)jn#jnjf%%+#+)%jljt#jt)%)jp#jpjh%%)%)'#jnjv#jv)%+j|#jrjj#j|jr'jpjz#jz)%%-#+k$#-+#jtjv#jv%#k$jt'%+#jt%%+)#jrjt#jtj|#j|+%%/#-k(#/-#k(jx)jtk$#k$+%%3#1k2#31#jzj|#j|%#k2jz)jx%%%-#jvjx#jx%%-+#jvjx#jxk*#k*-%%7#5k2#75#k$k&#k&%#k2k$+j|%%%/#jzj|#j|%%%/#/-#jzj|#j|j~#j~%%%1#/-#1/#j|j~#j~%%j|j~#j~%1%1#1/%%1#1/%%/%/-%%7#75%%7#75%%jf#jf5%%jf#jfjd%%jh#jfjd#jhjf%%1#1jf%%1#1/%1/%%7#75%%j`#j`5%%j`#j`j^%jSj`#j`j^%%jf#jdjW#jfjd%%/#/jd%%/#/-%/-%%1#1/%%j^#j^/%jMj^#j^j[%%jj#jhjW#jjjh%%+#+jh%+)%%/#/-%jQjd#jdjt#jt-%%jp#jnj`#jpjn%%+#+jn%+)%%-#-+%jjjv#jv+%%+#+j~#jrjf#j~jr%+)%%-#-+%jn+%%+#+k&#k&jv%+)%%-#-+%jfjr#jr+%%/#-k*#/-#k*jz'%-%-+#jjjv#jvk&#k&-%%1#/k0#1/#j|j~#j~%#k0j|+%+#jx%%+)#jvjx#jxk(#k(+%%1#/k4#1/#k4k$'%/%%/#/-#j|%%/-#jzj|#j|k.#k./%%9#7k6#97#k(k*#k*%#k6k(-%1#j~%%%3#1/#31#j|j~#j~k$#k$%%%1#j~%%%1#1/#j|j~#j~%%%3#1/#31#j|j~#j~k$#k$%5%1#1/%%1#1/%%/%/-%%5#53%%5#53%%5#53%%3%%3#31%%3#31%31%%7#75%%5%%7#53#75%%jS#jS5%%jS#jSjQ%%jU#jSjQ#jUjS%%1#1jS%%1#1/%1/%%3%%5#31#53%%jK#jK3%jAjK#jKjI%%jQ#jOjE#jQjO%%/#/jO%%/#/-%/-%%/%%1#/-#1/%j;jG#jG/%%/#/j^#jOjC#j^jO%%1#/-#1/'%/%%jI#/-#jI/%j;jI#jIjG%%/#/j`#j`jQ%%/#/-%/-%%1#1/%%/#j=jK#jK%%/-#jIjK#jKjW#jW/%%/#/jS%%1#/-#1/'%/%%/#/-%/-#jKjW#jW/%%5#3j`#53#jSjG#j`jS+%/%%/#/-#jK%%/-#jIjK#jKjU#jU/%%5#3jY#53#jOjQ#jQ%#jYjO%%5#53)%1%%1#1/#jI%%%3#1/#31#jGjI#jI%%%3#31#jGjI#jIjK#jK%%%3#315%/#/-%%-%%-#-+%-+%%1#1/%%/%%1#/-#1/%%/%%/#/-%/-%%3#31%%1%%3#1/#31%%3#31%%1%1/%%3#31%%3#31%%1%%3#1/#31%%3#31%%1%1/'%/%%1#/-#1/%%/%%/#/-%%1#/-#1/'%/%%1#/-#1/%%/%%1#/-#1/%%1#1/)%-%%/#-+#/-%%/#/-"},henhead:{n:1249,t:7488,s:.001059,o:[-.4188,-.4983,-.4793],p:["r+-j}jCjKj5lejMj^j5l]j;jdj)l>j#j=_KlTj=j[j^jdj-pej+jfjhjKjjj[j#r8jGj[jEk:j?jfj/rTjSj1n9jIj;rZjMjAl|j)jbj5r@j1jpjUjfjYj^j)pmjEjYj^jQj=mnj+j^fl.j#j=mxj%jhjSjdj^jAr2j'jQjfj/kTj=jdj9slj7j)q@j7j)u9j'sqj#uQj#t+j#uWj%s{j#u5j5j+qDj9j)tij#jUjCn-jEj;r8j/jfjYj^jQjdj)pXj3jWjbjdj#lPUlejSjSjfjYj7r,j+jKjQlxj+jjj7sxfrfj3j'vHQuRbvsQvxIwxQw$OwzQvzMwbQuRj)bvFdsw[t}j'j;q.j9j'sUj?j`j'kaj9j`j1r&j)jYjWjbjbj9o?j1jWjjjQdmWj)jEkGj;j^j+oGj1jfjfj^j[jfj)s`j5j'qTj5j'vDQuZj'bwrSw6Ax}?xMIy5;y6yM=y*xFQw0AwbGvfMwIbj't;Uu3^rfj/htij%j9p~j)rPjCj9m,fj`j+q~j)jfjWjjjQjUpw[jhj`j^j^jEopjMj`j^j`j5oIj/jfj^j[j)mvj=j^j+mpj+jfj^j[j%qn`jhj+nKj1jKt}dj+t1dvgMv~Kx{=y,yO5yez$z3z&3ycyh;y,xXwu?whCvvEwOKuPUuIWt-Ou#[rjj'`tifrOj#sxj3`qFj/sp^j=q,j7rojOj-nKj3j?r>j-jbjfj^j[jbj%pijKjSjdjYj-m`MjfjHjG]9lVjAj`j^j`j)q~j'j=prjGu9[u@bw1wsKy19yLyvz?zLz[zFz3y|1yRy5xrxNwu9wd?w$;wI;vMv8uPIuju@Oulu>SuUYtCWuI^t%Yu#j'j5qBj3j%s^j5jYltj+j`j3q%j^UkZjAj5mf3k4jZj7j$j#lgj?j`j^j`j)q|j%j?ppjEu7^u>bw/woKy/;yHyrz;zHzWzBz/y|/yXyAy*xkxQx2wi3w^7w,w=9v|w9?w$;w`Cw*=wbEw&;wQCvUvi`j%tAQu/j#j3qPj3hsYj7jQlrj-jWj5pajOOkLjGfmj;kql$Yjxj*AlFj/j`j^jWj'qlbjfj1n?j5jKt{fj+t+dvaMvzIxwAy$yK5yayv7yiyr3yTy^3y>y'xrx]xIx4ww+wtwiwjwm)x$wy3x8xEx@x'7x$wi5w^Av`uvYt7Qtwj'j7p~j/r4hjWl[j-j9n*l9l(EkBjRWk)j5j^j%o=j1jhj`j^jWjfj+sYj3j+qHj7j)v>SuPj)bwlQw0CxNx;GxcxnxcxYxNx+;x8w{9x&wi5wnwZ/whw]wjws+x6xKxXxjxgxfxPx)5wp?w09vsuFQu5j%rGj)rPj%j[lUj5jQn(k]kl?kak~^jxjFj#lgjAjjjGjlj1q~j+jKjhjEk4jGjdj9sldrWj7j'v@UuF^vgUvjIwfSvdOw`OvdMw[MvlCwUIv^v}CvWvs=vYvw7vrw7?w45x*x%7xJx^x]x^xJx'3wn?w07vquFQu5j#rIj)rPj%j`lOj9jOn@l53lclh)lTEk}1l6QjhV)mQdj`jjjGjlj;r&j%jSj`j`j^j`j[j;s^j3j/q4j?fu)j-rb^j7u7j)s]j%u;j#smfu=dswbu=`t%[u;Yt-Uu7Qt=OubuBKvJ?vYw'Aw0;w|wm9x(wq9wpAw67wY?v[upYt7Qtwj%j7q&j/r6fjpj#k@jIj9mzAk]?lVlQ1lNOkc;l2bjIlaj1j`j^j`j#pRj)j`j^j`j`jAp{j5j^j`j^j`jj[r.j?jfjWjfjWj^j'r<jGjCl|hjdj/rJjWhnEj?j5rTjEoZj)j9r_j9owbjAsUhj/q:j'sr[r`j+du+[t3Qv<IuTSvTGvOvuGvSvqEu_SuY^t?Mu-j%j1qPj1j#sYj7jhj#kmj1jYj3pcjb;kDjShmW3kRkWWjhkIhjET9jmj%j?k?j9jfj#m^bjdj^j=mzj)j`j^jSnFj;j`j^jjfpRhjljUj^jOjQq#j=j=n#jEj1sEj'j7p~j/srhrSj-hu'dsibu3dsq`u+frhj)ftoj%j5q<j'rcj7jlj3kNj?j[j5q#jGjWjbjdj5mjGjxkK-kgkdKjjk7j#j^dm^Qk*j9k,Yp@j9Kl%)koKpgjC^nIjAfr4jAj5n5jIj+rDjGj5n3jKj/r<j;j[j9kJj;jrbq~j'jbj`jWjfjEo[j7j^jYjfj'lHCThj4jAiWkCj/k4hmnQjzjEj`m~Yjhj^jGl{jKj^j3lijIj^j3lXj9jWj/j}?","oX#j=J+Oj3###j^#+Hj?)#pJ#jG<>'G=jKJ)/#.+Sj'#*P/M##j^#%#$%j^##[R*#jAK694+&RjlK&#$PjS)&*tT(%j[:N5.3=jrT,P0'7CCjC(N7EGj7###j^%##j^###j`+Q4FHjKS/Q.J%j5M.9&6'Vjn=A$J<jY#w^.8/-7jd@e0*/KKjGH>MQj^HFMjb#0GjG%##j^###jCGKZ]k<I@#j?IG2LLk:#Q3&:BBjGS',#-#j/O%/NBjj1&{v*'+jI>](%1`?jGj$6+QWjULT[b^PY#kDVj(Ujn$#j#W-jfSDFjj%(Rj[^Y<Hjf#[NRjSMID#j^$M;BB8jt%*C:$#j3O####$j`#####j=K(#(Pjb/&2~#;606';1j[Dj&0';hjzaZ1djAN?fjnT,jlD9j^#jUI>fW-j`CJj^IDPjbOWNjUMJ#j^#dPRj|###j^%MN%jEG.##j`)Q4J'j?K,C(@%RjjO(-B<jOM5k(8j)*~#A$>4'==jYXV/dj~eNbjUJfjvc3j`#j^#j`#j-f4j`#j^GJj`KPRj|G,j^[RjU##j^##jlUa#j`$%$jCMK6LRk&EC-2HHj[AA88:jMW-j[&jO(~#B^@2%==j[XX/dk$gLbjSHdjxc1j`#j`#j^#j/d4j^#j`#j^Cck,U_j^##j^#+Sj%###j`#$Nk0%#dd^<HjCUO.RXjpOG+.LPjS9`:R4kB##j7j#*d(~#Cg04'9/j[Bj$2'=fjx_Z1djAL?djnV,j`##j`##j^##hU-j^#j`#j^Qcjp#j^,GjC@IjU#j`KLjb+HjSf<jfQ4cjA^U,ej5;OMXJk2#jAj#Bj1*~#Ci(%+jK>Z*%1`=jKj$:-QUjWNPYb^NS#j`POjb#j^#j^;Djh##j`##j^'Lk(#j^PdjK#j^#j`#j`[RjKdcVkBYaj5hEaj+KQ5@Tk$#j[ONjGQ.j7*~#C}4$#+5jf<e6,'1IKjGF>KQjbLBKj[#$Mj7###j^###j^#,Tk>##j^##j`##j^##jQVdMj3ROjb#j`#j`SPjOdaVkBYaj7fE_j)KS5BTj|+Uj%##jnScVj[O$~#D%#j^8@<%C;jtX,J2'9AAj=%LK'Qj-#XS)j`$#%j^###j^###j^###j^###jWR[#j[JMjtD-j^LKMj7##j`##jfQTJj`M(jfO4cjC^U,cj59YM>FHk.JSWj###j`SRXjYK*~#A8:2';9jON$####j`#####(Ij=#)J?)#%j^##ZS+#j^)HC##j^####j^#aU/j~FDK$j`#VQUj1LK#k.NNOj`##j`##j=KYTjYOT#j=UO0RXjtMK/(.NPjU;A*F4k@NOjQ^@fY#j#&~#<^8%j?#*IjvR(##j^####j^###.GjvN+2'30j^%P;=?jhHD=#j`#HIKj5###j`###j^#`JNjUKGL#jGEG1&8FHj`=/&4<kLZ/jn%#fb&yO'$%jKj*C85j#jWT]/$K#j^$IF'Oj-#####j`#####j^#+S0L/HjMO#,#-#j3=A&H<jY$kP+jG$j?*x&)*'jfN+$$j-W$%%jY###j`###jAG*NjM#","?#,&%)*0'1#,)))&#jb#02&%+5(:T8%ES9:XJ(%/WS:_>)MY*]D&-SW$:a*$AY;*.8';/+(%)j^(%$:2H37;7>e6*%/KO'j$<+SYHc7fBa7d2a5d)i<-QW/Bg2)=d/:]*'1b7*2(%-3%#jAJ'.C=/V,N,1GE4J:MS-NTO?cQSNaCd<cEf,LT[beL1d+TP-UW:c<*%/QQ38R>'KM/.6//1$(#jU0)1DD3B'A*OL.T5GM(HLY`j$P7dIXj&Uj)e%dX,,RAI9cKU%_]5M?e8UY-VT+d/e<*-YU'NX.#A[E>T8)?O&F6'?E'2:'?1&(%+jEJ)#)U*P*P7I(YPPI#)HC#[T()HC##-D;bV,#DK$JKS$P]Q'P7d&c@^b,eF`Qj(F1`ONi1d%e4)=j#'>_(%1d=..:1-71L&F?G%j+########################%##$####@I(LSS*P$#_S/Zd,Vd<P3d(c=f$TP-U[DHF*/MM$@>79;7T.0/7/j?####################################.Tb+cY1cbWZcUfNc^U2e7fc]9I;PL3QU>@<09CE/Je^K7XgYCV1U%UM$#,T)S+O6F-_SOB#,G<#_U-DfB4bNPf8aW-###########MLNM###VQ)(IB###LM#QFD;#dV&(%&'#$%#$#j)/(.CI2?&<+PQ-Q2HJ'KMX]j#Q8eI[P.####[R*Qc5=cG(RY###########LM###ON########%$####(TWCX+O)^=?&D:.Y-O1&4DF9I;LR,QUNDdJXCd@eCdDeEdRVAfBJd:Jd:6dN/UaLMOL$####GJ'#&PU########$#%#$)QVHfDROK'N+h#%7?#$(86;f9/&0HN(j#C&iHCb=Fj&;d4e;d6e=d8e?b:cAb<eSS6c;WPJK()QXPUCeEEeKQZP5I*#KJ#PGE:#aW(G>)#,EBVb3gSOLV#[%h3-$20'9M7&>H(MK5&<Z<5UO/$:VL7[I).XR7j#9(PZ9f5Ha;b5<j$8^Y,c4f?X_dO2e:UbPXd4Nf8XSfR&O0c(SM0RVCAE5,8DF*K5*J8`NM(Y@eK(F$jU'#%-&,$/7&4(;7&<&E7&H6$=`/$8Z#bC.NR$YQ*c.f?VaGd8gAd:e1f=Va'YS(a2MK-$2LP+;7&:<%U$Rj%:a^'f(%$GE'+LL'Wj#*+Jg$`U6i@;^E,RT7`C(TV)YQ)$0gD#=U=&FP.5)$.4*#S0C4.,jj43*8K<;$HC03(6/&0-1&2#)$*$$"],c:["k*################$#######%$#####%######################%$%$%#$%#########&#######################%############%####$%######################&##################%$##%############%#$#%#################################&##########################%#########%##$%#######################################################&#####################%$#%#########%##################################################$%##&(#####)#################%$#%######%#############################################,')#*$#####)#################%$#%######%###########################################$%###&(#-#,#######)#####################%$#%##########%######################################,-#,######)##########################%######%#$%####################################()#,#########)###################%$##%###########%#$#%#######################################()#,############)######################%#############%##################################################,')#,#############)#####%$#####%######################%#$%#####################################################()####&(#-#,##########+######%########################*%)#######################################$%##,#########)&$#####'),####)'*$#-###&%%##############################,###################')&$)#########","jx#%#######%#%$%##(###############%##$#%########%##%#$#%#######%#####%###,########################%#######%###%#%#$#%######%###############,######################%#######%###%#%$#%###%#############################,##########################%#$%###%##%%#$%###%###################################################,########################%####%%$%##%##%##############################################23##Fj&#####jA####################%###%#%%$%#%#########################################jHOd#j66#####jA####################%###%#%%$%#%#######################################45###Lg%jI#jJ#######jA########################%#####%##%##%#%##################################&jDjI#jJ######jA##########################%$%##%#%%$%##%#################################_`#jJ#########jA#######################%#######%###%###%##%####################################j$j%#jJ############jA#######################%#$%#####%###%###%###%##########################################jHMf#jJ#############jA############%#########%$####%######%#####%####%#############################################_['###Hi'jE#jJ##########jE#####%%$###%####%#######$%#####j:E`#######################################<;%#jJ########)[N.(####MhjH$###^Wj.<#jI###H93##############################jJ################%$#O`D8b#########","jf#%###%###'###%##.#%$###%########%##$%###%#####'##%$##%%#####$'#####%###4#########%$#######%#####%###%###'###'####$'##%#$#%#######%#######6#################%####%###%###'###%%##$'%$#%#%$##%#######################6#################%$##%####'$$%%##%%#'%$#%###%#%$#%##############################################6####################%###%##%#'%$%%#%%$%###%##########################################45##Fj(#####j9#################%##%#%#'#%%#%#%##%######################################jJOf#j86#####j9#################%##%#%#'#%%#%#%#%#####################################67###Ng#jM#jL#######j9####################%###%##%##'##%%#%#%#%################################(jDjK#jL######j9#################%$##%####%##%#'#'##%##%##%##############################ab#jL#########j9##################%####%###%###'###'##$'##%##%#################################j&j'#jL############j9########%$######%######%#$%#%###'###'###%###%###%######################################jLOh#jL#############j;$##%########%#######%#%$####'##$%##'#$%##%####%####%########################################a^'###Ji'jG#jL##########jA##%##%%####%####%#####%#$%#####j<Eb#######################################<;%#jL########)[P.&####Mj#jJ$###^Yj0<#jK###J95##############################jL################%$#ObF8d#########"],a:"j-####################################################################$%#####################################################$#%###$####%$#%############################################$%###$#####%$################%##############################################$#%#$##%$#########################%###########$#%########################################$%##$##%$#################%######$%###$###%##$$$#'#(&#/$$#'###########################$%$%$%#$############%$#%##############$$&'%%&(#'#'*&'+#%###############################$####################%############$##%#$#*$')#&($#')$##'%#$#%####################################$###########%$#%$%#############$####$,%#+($+%$#%%####################################$#############%$%##############$###&.#)+0#/'&'##%#####################################$%##$#%$############%#################$#%$&2)'+4%+)##)##$%#######################################$#%#$##############%#$%#####################$$%%&$2##-)0(+)+#$)##$%#######################$#%#$%##$##%###$##%##$#######################%###################$%##$$,$#+)%*,#'''&./)%####%#$%$###%$###%$#######$%###$$##'#$$%%#%$##%#######################$#$$#'%#&&(#+'0(%1%##%#*%#$%#.')+#$%.%+%%$###%#$#%###################$#%#$#$%#%*#%#)####()#$%,)'$#$#%%$##%#########",f:"K##########################################################################################################################################################################################################################################################################################################################################################################################################J#K#J######K########################################################################J##K#J######K#######################################################################JK###J##K#J#######K#########################################################################J#K#J######K#########################################################################JK#J#########K##############################################################################J#K#J############K######################################################################################J##K#J#############K##################################################################$##%(%'(%'&*)#&%)#&(%)'$&$B#C''#J##I%J##########K########################JKJK##J##K######*&)&#((%)&&%)$(#%)#($#'%&$###%)$$8#;%<##################IH#####?>##?*$#4#5##############################4#######################5#########",i:"#%[#)%#[j%#j%)%')#)j%#[Y#j%[%%h#+-#-%#fj/#hf#j/+%+%%%f#)+#+%%)+#+j+#fd#j+f%+%#j'j3#j3+%)+#+%%)+#+-#-%%+j#%+%#j++%)+#+-#-%%+j)#j)%%j'j)#j)b%j#j1#j1j3#j3%%j1%%j/j1#j1h%%jW#+%#jWjh#jh+%)+#+jh#jWjU#jhjW%%jb#13#3%#j`jr#jbj`#jr1%%jb#1%#jbj`%/1#1%%%j`#/1#13#3%%%j`#1%#j`j^%/1#1jj#j`j^#jjj`%%jf#35#5%#jdjp#jfjd#jp3%3%%13#35#5%'3%%13#35#5%%%j[#3%%13#3jd#j[jY#jdj[%35#5%#j`3%35#5%+/%%-/#/1#1%%/jS%/%#jOjW#jWj`#j`/%-/#/%%-/%13#3%%1%%/1#1jW#jOjG#jWjO%1%#jS1%/1#13#3%'35#5%%3%%13#35#5%%3jI%jEjM#jMjO#jO%%1%#jM1%/1#13#3%%13#3%%1%%/1#13#3%%1jE#jE%%jCjE#jEj9%j?jK#jKjM#jM%%-%#jK-%+-#-/#/%%-/#/%%-jG#jG%%jEjG#jGj7%jAjM#jMjO#jO%%jMjO#jO%%jM%%jKjM#jMj=%%jf#-/#/%#jdjt#jfjd#jt-%%jd#-%%+-#-jr#jdjb#jrjd%%jl#35#5%#jjjz#jljj#jz3%%jl#35#5%#jljj%35#5%'%jh#3%%%jh#13#3%#jhjf%13#3jp#jhjf#jpjh%%jl#57#7%#jjjv#jljj#jv5%57#7%/%j`#-%%+-#-jh#j`j^#jhj`%/1#1%#jdjl#jl/+%j^#+%%)+#+jd#j^j[#jdj^%+-#-%#j`jh#jh+'+%%)+#+jd#jdj[%+%#j`+%)+%+-#-%%+j[%+%#jWj`#j`+%)+%/1#1%%/j[#j[jS%/%#jWj`#j`/%-/#/%%-/%35#5%%3jY#jY%%jWjY#jYjO%jSj[#j[j^#j^%%/%#j[/%-/#/%%-/%35#5%%35#5%%3jS#jSjI%jOjW#jWjY#jY%%1%#jW1%/1#1%%/1#13#3%%13#3%%13#3%%1jO#jO%%jMjO#jOjC%jIjS#jSjU#jU%%jSjU#jU%%+-#-%#jS+%+jS#jS%%jQjS#jS%%jQjS#jSjA%jKj[#j[%%jYj[#j[jK%%j~#35#5%#j|k2#j~j|#k23%%j~#j~j|%%j~#j~j|%%j|#1%%%j|#/1#1%#j|jz%/1#1k*#j|jz#k*j|%%k$#35#5%#j~k0#k$j~#k03%%k$#k$j~-%jx#+%%)+#+k$#jxjv#k$jx%j|k*#k*/)%jx#+%%)+#+k$#jxjv#k$jx%%j|#+-#-%#jz+#j|jz))k$#k$jx%+%#jrj|#j|k(#k(+%)+%%jz#+%%)+#+k$#jzjx#k$jz%+-#-%#j|+'+%%)+#+jx%+%#jtjz#jz+%)+%-/#/%%-jv#jvjp%jrjv#jvjx#jx%%jv+%-/#/%%-jt#jt%%jrjt#jtjl%+%#jnjv#jv+%)+%/1#1%%/jr#jrjj%jnjv#jvjx#jx%%-%#jv-%+-%57#7%%5jr#jr%%jpjr#jrjf%3%#jljt#jt3%13#3%%13#3%%13%35#5%%35#5%%3jj#jj%%jhjj#jjj`%jdjn#jnjp#jp%%/%#jn/%-/#/1#1%%/%%-/#/%%-/#/1#1%%/jf#jfjY%jbjj#jjjl#jl%%-%#jj-%+-#-/#/%%-jh#jh%%jfjh#jh%%jfjh#jhjY%j`jn#jnjp#jp%%jn%%jljn#jnj^%%kH#/1#1%#kFkV#kHkF#kV/%%kF#/1#1%%%kF#/%#kFkD%-/#/kR#kFkD#kRkF%%kL#57#7%#kJkZ#kLkJ#kZ5%%kL#kLkJ+%kF%%kF#-%#kFkD%+-#-kN#kFkD#kNkF%%kJ#kHkR#kJkH#kR1+%kD#+%%)+#+kJ#kDkB#kJkD%%kF#-/#/%#kDkN#kFkD#kN-)%kB#+%%)+#+kH#kBk@#kHkB%kDkJ#kJ-'+%%)+#+kF#kFk@%%kB#+-#-%#k@kF#kBk@#kF+))k>%)%#k>)%')%)kB#k<k8#kBk<%k8k<#k<k>#k>%%k<'%+kB#kBk<%+%#k8k>#k>kB#kB+%)+%+-#-%%+k:%+%#k:+%)+%/k8#k8%%k6k8#k8k2%k2k8#k8k:#k:%%+%#k8+%)+%-/#/%%-k4#k4k,%-%#k0k8#k8-%+-%/1#1%%/k4#k4%%k2k4#k4k*%k.k4#k4k6#k6%%+%#k4+%)+%13#3%%1k0#k0k(%13#3%#k,k4#k4k>#k>1%1%%/1%35#5%%35#5%%3k,#k,%%k*k,#k,j~%1%#k01%/1#13#3%%1%%/1#13#3%%13#3%%1%%/1#1k0#k&jx#k0k&%j~k*#k*k,#k,%%/%#k*/%-/#/1#1%%/%%-/#/%%-/#/1#1%%/k,#k,j~%/%#jzk(#k(/%-/#/1#1%%/%%-/#/%%-/#/1#1%%/j|%jxk$#k$k&#k&%%-%#k$-%+-#-/#/%%-/#/%%-j|#j|%%jzj|#j|jp%jvk&#k&k(#k(%%k&k(#k(%%k&%%k$k&#k&jr%%kF#35#5%#kDkT#kFkD#kT3%%kD%%kF#kDkB#kFkD%%kD%%kD#/%#kDkB%-/#/kL#kDkB#kLkD%%kF#35#5%#kDkP#kFkD#kP3%%kF#kFkD+%k@%+k@#k@k>%%kB#-/#/%#k@kH#kBk@#kH-)%k@#k>k8#k@k>%)kB#kBk>%k>kF#kF-'%k>#k>k<%)kB#kBk<%%k>#)+#+%#k<kB#k>k<#kB)')k<%k<k@#k@)''k:#k:k6%k:'%)k>#k:k6#k>k:%)%#k6k:#k:)%')%)k>#k>k8%k4k8#k8k:#k:%%k8'%)k<#k<k8%k4k8#k8k<#k<)%+-#-%%+k6%+%#k6+%)+%-k4#k4%%k2k4#k4k.%k.k4#k4k6#k6%%k4)%+-#-%%+k:#k2k*#k:k2%+%#k.k6#k6+%)+%-/#/%%-k2%-/#/%#k.k2#k2-'-/#/%%-k.#k.%%k,k.#k.k(%+%#k(k.#k.k4#k4+%)+%-/#/%%-k*#k*k$%-%#k,-%+-#-%%+-%-/#/%%-k&#k&j|%j~k(#k(k*#k*%%+%#k(+%)+%/1#1%%/k,#k$jx#k,k$%/%#j|k(#k(/%-/#/%%-/%35#5%%35#5%%3j|%jxk$#k$k&#k&%%1%#k$1%/1#1%%/1#1%%/1#13#3%%13#3%%1jx#jx%%jvjx#jxjl%jrj|#j|j~#j~%%-%#j|-%+-#-/#/%%-jz#jz%%jxjz#jz%%jxjz#jzjj%jrj~#j~k$#k$%%'%#j~k,#k,'%%'#'k,#j~jp#k,j~%'%#k(k,#k,'%%'#'k(%k(k*#k*%%k(k$%%k,#k,k<#k<3%%k.#k,k*#k.k,%%k,%%k,#k,k*%%k.#k,k*#k.k,%+k4#k4k,%%k.#k,k8#k.k,#k8/%%k,%k,k*%%k.#k.k,%)k2#k2k,%%k.#k,k4#k.k,#k4+'%k,%'k,#k,k*%k,+%%k,#k,k(%)k,#k,k*%%k.#k,)#k.k,%k$k,%'k0#k,k&#k0k,%k&k,#k,'%'k,%k(k,#k,'%'k,#k,k(%k(k,#k,'%)k2#k,k(#k2k,%k(k,#k,%%k*k,#k,k0#k0'%'k0#k0k,%k,k0#k0'%)k,%k,k0#k0)%+-#-%%+k*#k*k&%+%#k*+%)+%+k(#k(%%k&k(#k(j~%j~k(#k(k*#k*%%k('%)k.#k(j|#k.k(%k$k*#k*k0#k0)%)+#+%%)k(%k*k2#k2)%)%%')#)k0#k(j~#k0k(%k,k4#k4)%+%%)+#+k*%+%#k.+%)+%+%%)+#+k2#k*j~#k2k*%+%#k&k.#k.+%)+%/1#1%%/k*%k&k,#k,k.#k.%%-%#k,-%+-%35#5%%3k(#k(%%k&k(#k(jz%j~k*#k*k,#k,%%/%#k*/%-/%13#3%%13#3%%1k$#k$%%j~k$#k$jt%jzk(#k(k*#k*%%-%#k(-%+-%-k&#k&%%k$k&#k&%%k$k&#k&jr%jzk*#k*k,#k,%%k*'%'k4#k*jx#k4k*%'%#k&k0#k0'%%'#'k0%k,k2#k2k4#k4%%k2k,%%k6#k63%%k8#k6k4#k8k6%%k6%%k8#k6k4#k8k6%%k8#k8k6%+k6%%k6#k6/%%k6#k6k4%k&k6#k6k4%%k<#k:k.#k<k:%)kB#kBk:%%k:#k:+%k*k:#k:k8%%k<%'k<#k<k:%k2k<#k<+%%k>#k>k8%)k>#k>k<%%k>#k>)%k4k>#k>k<%'kD#k>k8#kDk>%k8k>#k>'%'kF#kFk@%k:k@#k@kF#kF'%'kB%kBkH#kH'%)kD#kDk>%kD%%kBkD#kDkH#kH'%'kD#kDk>%kD'%'kD#kDk@%k@kD#kDkH#kH'%)kD#kDk@%kDkJ#kJ)%+kD#kDkF#kF%%kDk>%)%#kD)%')%)kF#kBk<#kFkB%)+#+%#k>kB#kB)')kF#kFk@%+%#k<kB#kB+%)+%%k@#+%%)+#+kD#k@k>#kDk@%+-#-%#k:k@#k@+'+-#-%%+k<%+-#-%#k8k<#k<+'+k:#k:%%k8k:#k:k4%)%#k4k:#k:)%')%-k@#k8k2#k@k8%k4k:#k:k<#k<%%+%#k:+%)+%/1#1%%/k6%k2k6#k6k8#k8%%-%#k6-%+-%35#5%%3k2#k2%%k0k2#k2k*%k,k4#k4k6#k6%%/%#k4/%-/%13#3%%13#3%%1k.#k.%%k,k.#k.j~%k(k0#k0k2#k2%%-%#k0-%+-%-k.#k.%%k,k.#k.%%k,k.#k.j|%)%#k&k.#k.)%')%)k2#k,k$#k2k,%k(k,#k,k.#k.%%'%#k,'%%'#'k,%k(k,#k,k.#k.%%k,k(%%5#53%%k*#k*3%%k,#k*k(#k,k*%%k,#k,k*%%/#/k*%/-%%5#53%%k&#k&3%%k&#k&k$%jvk&#k&k$%%k,#k*jz#k,k*%%k,#k,k*%+k*%%/#/-%%k(#k(-%jrk(#k(k&%%k.#k,j~#k.k,%)k,%%k,#k,-%jzk,#k,k*%%k0#k.k&#k0k.%)k.%%+#+)%j~k,#k,k4#k4)%)k0#k0k(%%)%)'#k.)%)k4#k0k*#k4k0%%+#+)%k(k.#k.k2#k2)%)k.%%)%)'#k,k0#k0)%)k,#k,k('k*'%'k2#k,k&#k2k,%k&k,#k,'%'k4#k4k.%k(k.#k.'%)k6#k6k0%k*k0#k0)%)k6#k0k2#k2%#k6k0'k*k0#k0k4#k4'%'k4#k4k0%k0)%%k0#)%%')#)k4#k0k.#k4k0%k*k0#k0)''k2#k2k.%k*k.#k.k2#k2'%)k2#k2k.%k.k2#k2)%)+#+%%)k,%k,)%+k,#k,%%k*k,#k,k&%k&k,#k,%%k*k,#k,k2#k2'%+k4#k,k$#k4k,%+%#k.+%)+%/k,#k,k.#k.%'k&k,#k,k.#k.%%+%#k,+%)+%1k8#k*%#k8k*%k(k*#k*j|%k$k*#k*k,#k,%%k*%%k(k*#k*+%+k*#k*k,#k,%%k*%%k(k*%j~k*#k*'%)k0#k*j~#k0k*%k&k*#k*k,#k,%%k*'%'k0#k0k*%k&k,#k,k.#k.%'%1#1/%%1#1/%%/%/-%%7#75%%k&#k&5%%k&#k&k$%%k(#k&k$#k(k&%%k(#k(k&%%k(#k(k&%%-#-k&%-+%%k$#k$1%%k$#k$j~%jpk$#k$j~%%k.#k,jx#k.k,%%+#+k,%+)%%/#/-%jrk(#k(-%%k.#k,k$#k.k,%%+#+k,%+)%%k*#k*+%jzk*#k*k(%%)#)k,#k,k$%)'%j~k*#k*k2#k2)%%k.#k,k&#k.k,%'k,%k,'%'k0#k0k(%k(k0#k0'%)k<#k4k,#k<k4%k,k4#k4)%%+#)k>#+)#k6k8#k8%#k>k6'k.k6#k6)%%)#)k>#k>k8%)'%k0k6#k6)%%+#)k>#+)#k>k8'k0k6#k6)%)k>#k>k8'k0k6#k6'%'k8%k2k8#k8k@#k@)%%k<#k:k4#k<k:%'k:%k:k@#k@'%'k@#k<k6#k@k<%k<k@#k@'%'k@#k@k<%k<'%)kB#kBk<%k8k<#k<kB#kB)%+-#-%%+kD#kDk<%k<k>#k>%%k<kB#kB)%+k<#k<k>#k>%'k<)%-k<#k<%%k:k<#k<k4%k6k<#k<k>#k>%%k<kB#kB)%1kJ#k<%#kJk<%k:k<#k<k2%k<%%k:k<#k<%%k:k<#k<kD#kD+%+k<#k<k>#k>%%k<%%k:k<%k<kB#kB'%)kB#k<k4#kBk<%)%#k>)%')%)kD#kDk<%k8k>#k>k@#k@%%'%#k>'%%'#'k>%k:kB#kBkD#kD%%kBk:%%5#53%%5#53%%k@#k>3#k@k>%%3#3k>%%3#31%31%%7#75%%k8#k85%%k8#k8k6%%k8#k8k6%k.k8#k8k6%%k:#k8k.#k:k8%%k:#k:k8%%+#+k8%+)%%k6#k6/%k&k6#k6k4%%kB#k@k0#kBk@%%+#+k@%+)%%-#-+%k*k<#k<+%%kD#kBk8#kDkB%)kB%%+%+)#k4k@#k@+%%+#+kF#kFk<%+)%%-#-+%k8kB#kB+%%+#+kN#kFk>#kNkF%+)%%-#-+%k:kB#kB+%%-#+kN#-+#kNkF'%-#-+%k:kB#kBkJ#kJ+%+kF'%+#+)%kBkJ#kJ)%)kF#kFk>%%+#+)%kD)%)kH#kHk@%%)%)'#k>kF#kFkN#kN)%)kJ#kJkB%%+#+)%kH)%)kP#kJkD#kPkJ%%kJ#kJ+%kBkJ#kJkH%%)#)kJ%)'%kBkH#kHkP#kP)%%kL#kJkD#kLkJ%'kJ%kJkP#kP'%'kL#kLkF%kL'%)kV#kNkH#kVkN%kHkN#kNkV#kV)%%-#+kX#-+#kPkR#kR%#kXkP'kP%%kNkP#kPkT#kT)%+kP'kNkV#kV)%-k]#kP%#k]kP%kNkP#kPkH%kP%%kNkP#kPkX#kX)%1kR#kRkT#kT%'kR%%kPkR#kRkT#kT%%kRk]#k]+%+k_#kT%#k_kT%kRkT#kTkV#kV%%kTkD%kT)%%kX#)%#kXkV%')#)k]#k]kV%kNkV#kVk]#k])%+-#-%%+kV%+%#kVk_#k_+%)+%+kV#kVkX#kX%%kVkN%kV%%kTkV#kV%%kTkV#kVkN%%-%-+%%5#53%%5#53%%5#53%%3%%3#31%%3#31%31%%7#75%%7#75%%k@#k@5%%kB#k@k>#kBk@%%k@%%k@#k@k>%%kB#k@k>#kBk@%%-#-k@%-+%%1#1/%%k<#k</%k.k<#k<k:%%-#-kD#kDk6%%-#-+%-+%%/#/-%k0k>#k>kN#kN-%%kJ#kHk:#kJkH%%+#+kH%+)%%-#-+%kDkT#kT+%%+#+k_#kPk@#k_kP%+)%%-#-+%kLkZ#kZ+%%+#+kc#kckV%+)%%+%+)#kRk_#k_+%%+#+ke#kekZ%+)%%+%+)#kVka#ka+%%+#+kg#kgk]%+)%%-#-+%kX+%%-#+k_#-+'%k]#k]+%kPk]#k]kZ%%)#)ka#kakV%)'%kTk_#k_+%%ke#kckZ#kekc%)kc%%+#+)%kVka#ka)%)ke#kek]%%ke#ke+%kZke#kekc%%)#)kg#kgk_%)'%k]ke#ke)%%+#)km#+)#kgka#kmkg'k_ke#kekk#kk)%%-#+kg#-+'%+#ke%%+)#kcke#kekk#kk+%+ko#kgk_#kokg)kckk#kk'%+ks#kskg%%+#kg%%+)#kekg#kgkq#kq+%/k}#kkkm#km%#k}kk)%+#ki%%+)#kgki#kikw#kw+%3l##kqks#ks%#l#kq)ko%%%-#kmko#ko%%-+#kmko#koky#ky-%-ky#kokq#kq%#kyko%kokq#kq%'%kq#koku#kqko#ku+'%)#)ko%)'%kmks#ks)%%-#+ku#-+#koki#kuko'%+#km%%+)#kkkm#kmkq#kq+%+km)ki%%kgki#kike%%3#31%%3#31%%1%%1#1/%%1#1/%1/%%3#31%%1%%1#1/%%3#1/#31%%3#31%%1%1/%%3%%3#31%%5#31#53%%3%%3#31%%5#31#53%%3%31%%3%%5#31#53%%k:#k:3%%k<#k:k8#k<k:%%1#1k:%%3#1/#31%%3#31'%1%%3#1/#31%k*k0#k01%%k4#k2k,#k4k2%%/#/k2%%1#/-#1/'%1#1/%%k,#k,/%j~k,#k,k*%%-#-k:#k0k&#k:k0%%/#-+#/-'%/#/-%j|k*#k*k4#k4-%%-#-k0%%/#-+#/-'%1#1/%k*/%%k2#k0k&#k2k0%%-#-k0%-+%%/#/-%%k,#k,-%jzk,#k,k*%%+#+k4#k4k&%+)%%/#/-%j~k0#k0-%%k8#k6k,#k8k6%%+#+k6%+)%%k4#k4-%k&k4#k4k2%%+#+k8#k8k.%+)%%-#-+%k*k4#k4+%%k:#k8k0#k:k8%)k8%%)%)'#k,k6#k6)%)kB#k:k2#kBk:%%)%)'#k0k8#k8k@#k@)%+kF#kFk<'k:kD#kD)%%-#+kJ#-+#k>k@#k@%#kJk>'%+#k>%%+)#k<k>#k>kF#kF+%%1#/kR#1/#kRkB)%-#k>%%-+#k<k>#k>kL#kL-%%7#5kT#75#kFkH#kH%#kTkF+%1#kB%%%1#1/#k@kB#kB%%1/#k@kB#kBkL#kL1%%3#1kL#31#kBkD#kD%#kLkB%%3#31#kBkD#kD%+%k>#-/#/%#k>-%k>k<%-kD#kDk>)k4k:#k:k@#k@)')k:%%)#k:%%%+#)'#+)#k8k:#k:k<#k<%%k:k4'%'%'%)%+#+)%%)%)'%%/#/-%%/#/-%%-%-+%%/#/-%%-%%/#-+#/-%%-%-+%%/#/-%%-%%/#-+#/-%%-%-+%%1%%1#1/%%1#1/%%3#1/#31%%3#31'%3#31%%3#31%%jY#jY1%%j[#jYjW#j[jY%%j[#j[jY%%-#-jY%-+%%3#31%%jU#jU1%jKjU#jUjS%%j[#jYjO#j[jY%%-#-jY%-+%%/#/-%%jU#jU-%jGjU#jUjS%%+#+j^#j^jO%+)%%/#/-%jKjY#jYjf#jf-%%jb#j`jU#jbj`%%+#+j`%+)%%-#-+%j[jh#jh+%%+#+jp#jdjW#jpjd%+)%%+%+)#j`+%%/#-jx#/-#jxjh'%-%-+#jWjd#jdjt#jt-%%1#/j~#1/#jnjp#jp%#j~jn+%+#jj%%+)#jhjj#jjjv#jv+%%5#3j~#53#j~jr)%1#jn%%%1#1/#jljn#jn%%1/#jljn#jnjv#jv1%%3#1jv#31#jnjp#jp%#jvjn%%3#31#jnjp#jp%-%/#/-#jh%%jfjh)%+#+)%%jb#jb)%)jb#jbj`%%)%)'#j[j`#j`jd#jd)%)jd#j`j[#jdj`'j^%%j[j^%%/#/-%%/#/-%%-%-+%%3#31%%jS#jS1%%3#1jS#31#jSjQ%%jU#jS1#jUjS%%1#1jS%1/%%3#31%%jO#jOjY#jY1%jEjO#jOjM%%jO#jOjE%jEjO#jOjM%%-#-jO#jOjE%-+%%1#1/%%/#jK%%/-#jIjK#jKjS#jS/%%1#/jO#1/#jOjE%%/%/-%%1#1/%%/%/-#jG/%%1#/jK#1/#jKjC%%1#1/'%1#1/%%/%/-#j;jC#jCjK#jK/%%3#3jO#jGj?#jOjG%%5#31#53'%3%%5#31#53%%3#j?%%31#j=j?#j?jE#jE3%%5#3jE#53#j?jA#jA%#jEj?%%3%31)%/%%/#/-%%1#/-#1/#j5j7#j7%%%1#1/%%1#1/+%-#-+/%)#)''%'%'%)%/#/-'%/#/-'%-%%-#-+%%-#-+%%-#-+%-+'%+%%+#+)%%-#+)#-+'%+%%+#+)%%-#+)#-+'%+%%-#+)#-+%%-#-+)%+#+)"},henwing:{n:256,t:1524,s:57539e-8,o:[-.1099,-.6093,-.6193],p:["lM%$%ikRk6m^k4k}m`jtkklk-,jMjrlgkFk.n,nxnFkgkJm%djNkNk2mjl^jEmKm6mEmPl{kBjQlLj+j,j5k)m(j9nVo$nunQnPn+n4mV^mflGjYmKl/j?lej9Vj/k)lQj3n8nno5o>o[ooovp#ono_o1mmj#mWl%jKlZKj0ksjdn.mPj1n{oBp6;p=p]3pjp}3ptq#5pbp<oso)mJj)m7kRjMm3kgkFnkoJotp)pa5pfq)qDqIqPqA1q(q+7pQojo(mzkwjUl}kejjn8m_j5oAowpV5ppq5qPqUq]qOqDq39pWoxo8n,k}j[lXj3jwl'jWn]oNp:5p`py3q(q=qDq91p|q#9pEoYntmjkojOl}kwjCn(mcj%o/owpL5pYpm7p`po9pKo|oVnPl3jjm#kNjAlFj'jVl/jEn2mcj#nsoDoKoToAo2nZm2j1m5k@jplZj'jLkyj?mAl-j`m[l5jfmSl'jYlyk8jfl</","wo#+#l}j:jEkc%:kHj/j$rc$jd1j9jbjajjl;#k{k.k;uvJk@j0jIkej&j3ky#l-#l-j;k'lC-xi_kHjqjvl1#l+%l+#l+j%j.lQ3Ll/OjFkeI}zJjxjTj[l)$l-#l+#l+#l+#l-jUjBkwSjRkX;~#;.j&j%kJj]jElI$mNjB8l+##l+##k>j/,l-#l-jSjHk,Yj8~#;Bk1kBki#l-#m2j_El+#l+#l5j9j@jljA5l+%k]j9jq~#;(_fkDj]jClI$lzja[l+#l+#l-#jpj`2l+%kgjAjy~#:WFk&j>k&kZ$m2j6(l%j4j;l+#k}j+gjjjA9l+%kRj/jg~#8/Tj;k$jTjCl?#l|j0'l+##jxj=-l+%lIjSjqk0Qj2}[HkHRjGkJjHj?l7#l+#l+%l-j7j>kT^j8xD>k@FjIk@01l-'&l/56l/?jako)","f$%$k,j8jCj4jykJ2j.jhm&*(]hjLHS6##-,mH0j>j2jSTjyjdE$&%&(+j5Lk]%$#######'(jVjE0jRk>$Rj=/JkP%$####%$%$##%$#jVjC?Rj;Y0j|j*jYLjZjAC#jYjB8j5j_Mbj_hj5j4###$j2j9*2jQk&)(###########%j2j1j7j4$##$,/l1bjJOj^jB>################%$k*7j%-,##j$j/,-j9j@##4j)_jNj?3#%#32l/EjFhjKj>.#jHj;1jDj`<jPj?5##=j'jT>-j0lE?hQjD^jUjB4####%#jKjJ)QjikwK+Uj:j9jSk5j'j`kCKjGk)%`j80+"],c:["k&######################%##$#######%###%####&####%#%#%############&$%##%#%###############&$%%$#'#####################&$%%#%###################&##%##%##################$###%######################$%#############################################################","jh######################%%$$#######'#)#'#$+$4####)#+#)%%$%%&'#####:$'$%-#-#%#############:$'+*)/#'###################6()-#-###################2$%-&')##################.$+&+%####################&$'%$%###################$$'####################################","jO######################'%$&#######)#+#+#$/&>####+#1#-#)('%&)#$%##H$+()1#1#'#############F&)-.-7#)###################B*-3#/#%#################:&'1*+-##################4&1*/'####################($)%$%###################&$)$%################$%################"],a:"j-############$#$&)#&'#%$&'%####$$%#$#$%&%#&-####$####$%$#%$%%####$$%$%######%$%$%#######$#%#&%%$%#$%#$%#$%################$%#$%$%################$%#$%#$%$%#################$%##################################################################################",f:"A###############################################################################################################################################################################################################################################################",i:"#%3#'%#17#31#7'%%'#'1%3%%13#3-%%A#)+#+%#?E#A?#E)%%?#)+#+%%)C#?=#C?%?)%)+#+%%)=%9=#=%%;=#=%%;=#=7%%A#'%#AG#G'%%'#'G#A?#GA%)+#+%#CI#I)%%C#)%%')#)G#CA#GC%CG#G)''E#EA%A'%)G#GA%=A#A%%?A#A%%?A%%E#'%#EI#I'%%'#'I#EC#IE%EK#K)%%E#)%%')#)I#EC#IE%E)''C%?C#CG#G'%'C#C?%CG#G'%)C#C?%)%#C)%')#)I#C%#IC%AC#C=%=C#CE#E%'%O#O'%'O#OM%KO#O)%%O#OK%'S#OM#SO%IO#O'%'S#SO%KO#O'%'S#SO%KO#O'%)S#SO%KO#OS#S)%)+#+%%)M%)%#M)%')#)+#+%%)K#KG%)+#+%#GK#K)%)K#K%%IK#KE%EK#K%%IK#KE%%S#QW#SQ#W'%'W#WQ%S)%%S%'S#SQ%MS#S'%'S#SO%OU#U[#['%'U#UO%W^#^'%'W#WQ%Y'%'`#YS#`Y%U[#[`#`'%)`#`[%[`#`)%)+#+%%)Y%)+#+%#Y)%)Y#Y%%WY#YS%SY#Y%%WY#YS%%^#[b#^[#b)%%[#)%%')#)`#[Y#`[%[)''Y%UY#Y`#`)%)Y#YU%%[#)+#+%#Y`#[Y#`)')Y#YS%)%#Y^#^)%')%)W#WS%)%#W)%')%)[#UQ#[U%QU#UW#W%%U'%'[#[U%QW#W[#['%)[#[W%W[#[)%)+#+%%)U%UW#W%%U%%SU#UO%%U#U)%%W#US#WU%'U%OU#U[#['%'[#WQ#[W%W^#^)%)W%%W#W^#^)%WU%'W#WQ%W'%'W#WS%SW#W[#['%)[#WS#[W%)%#W)%')%)[#[U%QU#UW#W%%U'%'Y#YU%QU#U'%)U%QU#UW#W%%UW#W%%UO%%W#U)#WU%%)#)U%)'%OS#SY#Y)%%U#SO#US%'S%S)%)Y#SO#YS%%S#S)%MS#SQ%'Y#YS%MS#SY#Y'%'Y#YU%UY#Y'%'U%U[#['%)W#WQ%W%%UW#W[#['%'W#WQ%W[#['%)^#WS#^W%W%%UW#W%%UW%%)#)''%S#S)%%U#SQ#US%'S%MS#SY#Y)%)Y#UO#YU%%+#+)%S)%)Y#YS%%S#S)%MS#SQ%'Y#YS%MS#SY#Y'%)U%%)#U%%)'#SU#UY#Y)%)U#UO'S'%'S#SO%OS#SY#Y'%)[#UO#[U%U%%SU#UW#W%'%W#U)#WU%%)#)U%)'%OS#SY#Y)%%U#SO#US%'S%SY#Y)%)Y#UO#YU%%+#+)%S)%)W#WS%%)%)'#MQ#QU#U)%)Q'O'%'O#OK%KO#OU#U'%)W#QK#WQ%%)#Q%%%+#)'#+)#OQ#QS#S%-%'%'%%%I#G)#IG%%)#)G%)'%AE#E)%%G#EA#GE%'E%?E#E'%'G#GA%AG#GM#M'%'O#IC#OI%IO#O'%)Q#QK%KQ#Q)%%+#)Q#+)#KM#M%#QK'KM#M%)%'%'%%%+#+)%%)%)'%%+#+)%%+#+)'%)%%)#)'%)'%%)%%+#)'#+)'%+#+)"},sheep:{n:2130,t:12780,s:.0012603,o:[-.723,.3299,-1.0984],p:["u6j;fl0j#j`j?l_j;jUjWlij#j`j?kAj;fl0j#j`j=mOQj)ltGna9n3EneQj)ltGmYj#j`j=lZj9jUjQmj;n/Gnso2o);n/Gmnj7jUjSkAj%j+l&bjQjUdnej?jGjMjQj%ovj#j[jSjEjIj#onjAbmmUj1pwj9o4hoIKj'l`Yj/nTj'jYjAp,fjQj+k@j'j%o~j3jQjOjOjOjSj3qQj9jQj[dl[j/hrHj)jEj?nfjAjKj5u+j%j#oDWj[jOjGuE[pIbjEjYj1u#djCq,jAds^jAjEjU`kLj)jUj#nej-jQjOj;rmj7jQjQ[nTj)jUjQjSj?j[jKjSj9t2j'mkKlOj1jSj)v0[j3rxj%jSjMj%xij/j;t#hjYj;y+j/jGvKj#y+fj=v?j-vq[t3j%j5vVjCjQjQjS^n3bht{j1jOjOjQjCjYjQj[j#p,j7jCjWjQj'm=1nB`jQjOjOjQj+q;j+jQjQjOjCj[jQjMjUj#v(Yj'n~j?jQjMj^j7wUh`uXj#jGbyrj5[vvhj=zZj3zG?{bj7zOA{Qj9jO^x5?{-j%jI`vhj1[yb^j%uLj%j7xVYjMjWjOhpGj'j^dwEj#jSjUj?j;k*j?jGjKjUj5rPdjYjEj?mWj'jQjQj'ovj)jQjKjQjQjMjOj1t$j+qLj%jYj9vRIvhfjU[{-bwq[jMj9|TO{Ph|uI|%I|sI|`|wK|?{^`z=Cz0ygdz0Cx-fj/y)jAjQj/o0[jYjMj[jGfwAj'jUjEjSjQjQjEjUjOjSj#rFj)jQbk~j'j'm5YjSjQjQjSYq#j9bo*bjGt.j+syj3jGj5y-bvjdjYjAf}ISj/{]Y}zI}2U~#8C}}Q~#8=}k[}zK|jj/}l[j%{Zf|]Y{NI{?CzU?zsMjCwmYwhj5jSj-mZj5jQjMjMjUbs^j1jOjGjSjSjQfmCAmKj9j;mQ`j3lUj1`r8j-jApxbtsj)j5rpbjMjQjYfz6dy8j#j%}[^d|j~#8=~#8X~#9$~#8}?~#9Z9~#9#[~#9wG~#9'b~#:/hd~#7|b~#:#[jKj)|db~#8bhjYUzl9{#[j'xxy3j%jGjIjCr[j1j#wAfj#kFj/jIj%k:j?jCj;p(j#jOjMj=nuj/j/mEWjEl?j5jCj)tmj+jOj[QpEj-j[j-xZ[j5t5IjpjKjKj3{9E{V[}`dW|z~#87I~#8,~#9RI~#939~#:%=~#:JE~#;H~#;99~#;N~#;7;~#;2K~#9=W~#:+^jEj[^znUj)}njIj#z1Czs^j5lKMrxj)j%xgj-jKjQjYdo<YjIpHjAjKjSjY^m7dj-m;``kX9nej=jIjEj^jIjOjSj-wfj9jUjMj3qFj5jUjMd{/Ey:j#j5{^|=K}Y^}L~#7uS~#7j5~#9aQ~#93C~#:Q~#;?9~#;{~#<.~#</~#;t3~#;_~#;7=~#;&j%b}}j'~#8f^jSz)dj%{)CwgjC`xsj?jSjUjK`p?Ytwj'j1l-j=lAj/j'mEj#j;jwdjI`oU`jWjOj)k4j)jWjSj1y+j;jUjOj[jCj/qZj-j1{KG{eA}^b|h9~#8U`j%}gj'~#9qI~#9%[~#:#?~#:>E~#;R~#;C1~#;w~#<0~#</~#;x1~#;a~#;9?~#;([~#7ldj1~#8fj-j'z5fj-|4j)[wkj7dxuj3lGj)j)o@YjIj%v(j+j7l3jCjMjUj[[m;fj1jm^jS[r<j-jQj)kBj)jKjSjCjYjQjKy/j'jUjQjOjIjUrYb{Qbj#z`=}|j3}:~#9$E~#97b~#:Q~#;3G~#;P~#;7E~#;X~#;Y~#;w~#;M1~#;]~#;A=~#;.;~#9E[~#:%=~#7pj/d~#8hY|?|_djKhy2Qz$j+jYj'k8j-j[Sm{j/jSj+v0hjKj5k:fjWjOj9qCGl(bjWjQjSjYjGjIj^j7jYjQj?w|[myQmw'n)d{Cj#hzO;}zjGj/|I^~#9wE~#9Ij%[~#;L~#;CI~#;c~#<.~#;e9~#;K~#;mM~#:RG~#;:7~#9EU~#:1+~#9)W~#9g/~#7rG~#7q}V|}j-hzQO{9djUjWj%l`h[myj3jQj9vFj'jOjYjGjCj[jGj?k'9o~j'lCj3`q)j'j+kBj-jIjWjCjWjWjKjOj'x(t+djIjQjYj%yn)yL`U}Oj)jO|'j#~#9i[j/~#8{Y~#;2E~#;5~#;H/~#;^~#;i;~#;M~#;mG~#:XG~#;*#~#9IS~#:7-~#9EE~#9q-~#86j%`~#9@|z[j'}fhz5j5^{/j#jSj%t=Sjbj+vRj?jSjQjIjMj-k6jEQr<j)jSfk@j1j/p2dk6j#jYj3q=[jWjbjIhlYj/j^jEdvLWtQ^jAjfd{%j)`yB`j3|_f|SI~#8SQ~#8aY~#:-Q~#9QA~#;FE~#:kG~#;w~#;QG~#;k~#;7I~#;6;~#9~~#:33~#9t~#:%3~#95I~#9$WyP`jUjKj-}lhjU`vpj+j5y~bjKhtOOj7uCj/mPj%lIj?QrHj3jSj#k<j1j7m^j/jSjWjEjQhspj9jUj7mq`jQjMj9wYj)jCj-uBj3j7{Qj3j#zKj'}~C~#8&A~#8j=~#8i~#9BQ~#9%~#:dI~#:RK~#;i~#:@j%^~#;]~#:2O~#:7Q~#9G?~#9,S~#8<?~#9,Y~#7|E~#8ffj;w}`jSjSj)|ej=j1uLQj3v:Mt7Is~j=jSjQjEj[jKjOj=qGj)jSbkThj#m;hjSjMjGjYj%sWhjQjUjGjSjMblSj1wrj3j[buLj#j5{bj){Pj)~#7o=~#82A~#8|~#97~#9:~#99~#:?I~#9;=~#:+I~#91M~#9}I~#9-~#9BU~#9'A~#8UK}{G}nU{Xd|_j-j[Wvdj)jIj#{%j7dt5^jOj3wC`j5qaWjUbtij-jIjSjKjSjMjWWFj9fslj9jSjOjMjYj=jOj[jMj7w[j%j1pM-o8j+h{Aj9fx9[jWj+}j?}.j'Y~#8b9~#86C~#8d9~#8,C~#8xd~#7j?~#9cQj5~#821~#9ib`~#8>/~#8j~#82~#8#5|tO|a`{@b|0YjbYx/Ax_SvAj+vFj'jCjGnz[jSj1s^djbj;jOjSj^^rijGjSjQjQj#k0j9jSjSbvBSp9j7jWjQj^j/xwj+j#vpfjIj9{Ydx|j=jQh}/{Z^j?}C|^^};|v[}I~#7t+~#8Q7~#88+~#8b5~#7t~#8'5|vU|g`{@{MYjMy&Axq^vQj%vZj#jQj^Qo$jAjCq;Oj[jSjQj%r]j9jSjQjUYorQo4WjbjMjOj9v8Su2j'fxHj%j#vGfjAy|Mz)C{W|)|@}(S}I}u}Y}_~#7}?|j^}bSj%{Dd|Nj)j?y>?z0j;Ux1AxabjWjQj'qLjAj9vBbjSjSj+mgj%jMj=p0j1jSjMfr:hjSjQj-n]fjMjSjQjYj;jUjSj9szQo:)n#[vBj-`uBj7hy~bz/A{`{a7|2|Of}%{_[j1|TSzGj+j%|Nj/fy(j/j#|@bj[fwkIyxjAj9vWj#UxNdjSbr|j=j5v]j3jIj`j3mVj1jEj`j#rDj1jAjSjIjSbn@`jQhq'j#jYjEj7k(j3jSj)rXj/j=lEj'jUjSj[fv&`jQ`s0hjM`yfj'jIj%u]bj=zBSzQ;{S{:?{COzCE{%^yoy1AxzxFYwPv_du*Iupj#ho*hjSjKj7rgj;j[jEjOjIjUj#nH`jOdnFdfl<jEjIjKj^jEjQj7raMo>`jSjWj/v@j#j?r`j'jYjIj%yhYjQj't9hjKjAz&[jSbvWj1z([j+wuKxc;x7Ixi7xfx*YvpEvVjGYs$j1^tk`j)msj5jQjMdr>fj[jQj-nej)jOjWj5nk`j5l[j/j5j9q?Kp=j5j/reOrzj-fv*j'fs6Mj5vDWuDbvswJMw[Uv[QwMj#jWds$j/`v,j+j?j)mqj7jQjMj5rmj-jdjSjAjYjQhp$j9jQ`m3j#j1l<j-jOjWjIbnojEjOjOjOjIjOj%qOj=p#hr]hj``pIGtg[jUjQj)p=j'fuxdjSjQjMbo(j?j#v&[jWjQjOjGjWjOjOjGj[j+u)j/jIjUjQjOjMjQjQjQhrRj)j^jSjAjYjQj'p,j;jQ`m5j%jOjOjQ^nNj)jOjOjQjGj%oddjQjKj`jKj+nyj7j5k:j-j5nufj`jMjSj'mYj9jQjO`l(^ahVC","se&1j1F-#jU###j=G,#h%.mC:6Gjj]PIEj=###d`QHDj?=7FmfV,Ojx_L[jO#hbMZj7W-PqI*)jSP(#KjUD*###jhD?H0SJjl)>8j#=7A-#[j%I*j&8jb;5HrH2$3+*'d##$&43Ej7##+J,MUd%%B?(/5j7.JjEN($#jQ#Z=I,%j/IAH.Njj/57?#6:<j/'C38st4#97j-@8#C7(/:3j9#N#$O#KjQH#BQB??j)##V#K+jS####f;C&#jMM:8>jn#O%.5%RTjU+&G$)Q%HPjWE*B#0jE$w).$025;j;LD%=?.,%5?jWXP5/40M+k2N0LIM5['H4-KjS#0Ej?#$#jS(E9T#bK+#ONTk(##;F-`U-;&5$P1Dj=7-/1K*0FF'&jGA1&4xi8./7jQ4J6,1I=+j7_,&+dj`_7I/1j7V>G;.jlF-#jM#XQj[$#j=C.j;W,DjY##j7`3J,j=[)(-F))8#NjG%-j)7&P_13*2jQ-(0zw()jUBa,-`CjERH%GKj=_,hA#j9_,5#Y?jML_S#jIJU#jM%%jO('j[OZ#j1MOX$j+E%#j^O_NjIOf6Dj#)5d,8%7$Z>j[5+--N2$jQ$|<./jWZR#S[jU/i1IjEBB<5Y,33j/N8;fjbaNWjO'jM'Kj[N,$jQ###jQ'KN#[U/GHFjC9AS4]j)W[NbC5)7AJZj?)&#`G/*4Z2jM9-(0|N*+jSJ_#O`%jA6:4Bb'M$jMTL*I-6;Ej-#H^jtX_YjSFGk,NV^jE@?S`##jQ%JjnA7FYCb)-#XRjU9/$PjQQM-0;F]jO7?8<j'3D]jb^3&]DjG)$}I&'$#j9Z,%&)^=$j1V85,73#;AjA_<3OjI8[jWF(j[DEQjAVPQjU0`j%#jQKHjQ,Tj^j#?@_jA7KCLZjfb'V@jpb/(LKHajS+(E^-F]jC/(}Q0#5jM2&i:#AU'/j=X67G00@/bjY_?KjUDJGk$TFWAf#0=jIJIIj%@GjK#jQAFjY,Tjb^C8ejEW9)_@jU;j%6FRk&^)L=3Fj$$j[/,7`3&]FjG)$}M0%3jA2$3%iD%A;$Cj[<R&35&PYk(cB+^jSVCjn_*Uj?0Cj?HIjO#jOQLjM(Lk.O4FdMGR@k$GDd?[18cjA5h/$8'A2>2Bj?$(+)9I,J|D%jGBX%[`RL5;8$?j+L+GX#)[k(.e*`jE_,fCj;_:O[hZMjb$jGE:jM%SXj`@j%PjSOj$@jfE)ik0&j-f;6_j733EA)0360,JjA9E487O0]j;$}O#'#+j;aD%E#)1j5%F,-bT;0'CKj`]NKj'j9:@;OjITLCbf%&jOJOjIC:jO$WZj`$QPjCJM%j9^&FVk0QZNjh`5JTjI;5O-FH2jdb1$85+(eJjW+&2/)&}Y##6.;jOFZ%+.1E51=UL#+IY-jK4_:=^j9D-`jE@+M[VY$j[X,OjYMHjQ'FjS^DjtH'j'K7ck.I#((DLjMSO%]1Fj333j#'ZRj~[,+)cNj^3*8-/,}`D*I-*-j900D8+(5bjf,j(07Q;jC_.$[jpLD^j;##jGR[jOZOCj9GDFjx$$j;[j6Oj`M)LjE#'PjdGC%F)2Jj[5G=_Tjhd4FjSb1&<%/,Zj;+&0%)&}M4(;,*1jS0@B<&-,/^jh2HB-W=j/]%^jb_#^j5#jS$jfFMDjOJIDjzE@j'K0C^Y*DjdS4>j-=+S#:a.jOG3W>6Fj=QK7_T#j^7C*H3/B8|2$-j5R:/=9.X#5bj`2g.$UQ-j-a,#3?KjUJROYh%$#jQ###jO#(Jk@F)$KCGJYHjp%j7^2BjnIiFjM;OC*]j5MY]fW/$U<V4jA)>UO'J<{GZ8/W^>:&7;j+aQ8:&M+j~:R4EA5j3@(A.Gj9ZO-jQ%$jOZMj^$KjEB-HjpHQj-`<Rk.IX`;OI]j/f?Xh;'EI>H8j7CS)BJ{?R8/YCj1_,K705-jfLTICjlHP%QOWH?Uj#3jCBWj=&jQ%jtHCBd[SeJjrG9'HhES@Dj;YO%./,aj-3%#j%)DR&jSA)@6{#60+5jWNL2+OWN$Aj/$V%-bjfPH/KGj=aIW[VOj[/KfAF#jQIH%#jM%IN#NjjE,SR#j-?#bNPjKCG;#J,j1;(9A28#6<jCO;%2P.jQ-',yj:$#?+:$3j#&L#-0$KSjd0NP'S?9jGND(4+Mj`B/Ej9%$jIC>JjWG#j+`:jK[VjEI$Zj59f/<$$TjKS;(F%R#jO+'*xD&%j1]4)[#(;jK_25G(MjW2>RQ0;?jdR,'P5A(jQ#,NY%`O+%$jO#XMj+Q'jG[.Fj5W?&PXjYYM:P%84j[9A2Dv26>75j[RJ*3h/j##L9[j-#(M1j3DJ%W$jSF/?jG.Cj;GD#j/KG+.HNjM7KIB,/4Dj[C7,DN+*j[-,0ut*'jAJ#*M=^%B)1%M7d#DEjjD+GPIjbN&%##/O^###)QV##j%M'$$+M$:B-#j+;9,#$&''#Jj^G,#.F+*j[/04r:0)/'-^##&$)Q?I#####jQ#####j7G2#+$j39$<6k|#j'#d#","j1$/4<6G$X,S?<6G5$/j1D+%[_PICAaN[[_PIC'D+%jU#################k$*)+::77#+L:7E#28@.[I4DPK=C,8,GV/MX=Cj,I*&k$,$/%*',:$=J4/C-<&6D$Qf*LN%/f2+$i8%=O(7&a6+9S5$RH1j)1>H1,^jD%IUj$O2/9jU4$;7<LB$7K2%=+:]##%7^;&Di+?5+=+>R:&-`A0HRY[&H_^*P5=G$R0('8#UU$&&&BD.%AG3*'4$95%jM0(#(-5B>2('';1<3?+VP5/64-bQ:g6OK;6]>$9I%XEE2Z&[=]..7^?0]B/OS$aR==U1Dc$363=G3$8*-e2-O''I''BF)Kj^:./;L#)L0-I/5>#T%I+%#*M+1_)TA1M*HD`.Z(Q1ZW=F-&'FM&F[:$V7fD)6(4A$:#[?#&B2J/GW22)5.81=jG()-R&:;'SV-F#G,###$C-J#L57'U*L$Bb>F0[*F[60[VLQK*JHIW,B,^NHOQ0H#BE$#%#P5-'5&QP#'%35+%%%^##%$###%SD0)Df>Fj'J,#,G4L2K-%##&'&'+O'PBY3ZH^GcF/^IB_*OG+82SZ%:APIM<,7<###Y('V)P2+M-&M>@)Ij7##@G(#$3G4L%/Mj$`5&$TN*I;)0#9XC#ZGF[,C8YP*#)@AS],`V)OJB.G[R.F0)QM&&V3CAXP$-I%$EL#&7,PO'&+<7(G7,%5'$jG#R,/47(#S#V##%#@5%;AP#X5O(##OB,-N=E>%TM'#%$##:E,+QX(JS#AF-AH'#$#%LK&DC/&##E2->#######k$N)QjJ3C-D+C,.E6##$8G5j2M+'%(K$DJKWVJYA(_&A#HMMT<E(##9B-,PY#=B+$+B)7Vj=F,4EKZ##$'WN'KX##%&A:+D81&j??(>j30)5H(K&L-##<C,D+I.'##+KR#$%%&#%&%,E8XM/#'?F+(LYQ6F8C.%NSDASP(HI%GF%Gj&U$Q]'(%HI)IcC,##k&#0L-$$?@+1*,##&H'9j%#Z%]K1%##,A:E@#PAE4]O1$$IF<W<##M-N4N^BUB/$$%#(HQ#AF)$N,-.`&%#AH#,;67#(Y#^#Q$-X###%#4?B;004MZ`O0:>7$[P,>I0)$NWMR#<[@'MP#LMCV7#$#TM#CR[@#BGUXOHGL#SFLA##$BG)F;&J1M6P[%M.61=@D/j+#dF)%4E.#*NS%6??:MjL1Q,E7H*VO'1B7%<G8LbS:Z9%[L4YJ0/D=#$RO'RQ#%/K',J(#8AC3:F68??*IPJS#$%##JK######jO##$;'3aC2'J)#E$GF-OV#$$$DI#KL%#3ZM,PY%#(NUUNZUQZ-#YL(O%L6^FF(OIjJY'%#<G2^XGH'/D9%K.J%94)H7.<%)&jW;-0;&#AD)&O+.)N###$PS$'$#%#$#%#$%&%4C1D7MeJ^IPBI*JK#)PKS6<F79Mj:M(J$)j#j(C5?j*UO/XE7j8O#$,)#+FjI'2O##%&/'(9@'>C*Y'NH8W)K'8:>*GQPXI^8]/^2]1UHL#OYRKj8YWZML%$#7F9D3HjAN$NK#GH%$%235iO-$V+=7$#,Cj;#####>=):<Q#49S)0a6M&[NF,KE$)R@IY.c3KT1YN.-F$E'FEMR##&%&E@RO'#########,E:##VO-##$jQ%##*NU%=H-(#<6OW]F&CM)P/&EF'+*+%'(+,-_UCBTbQiHGC77LVGQ@D0IG+,/J(R=++)AH/DA##&NjQ=7.:.OM3,F(&##<`7$V##$SR%##%$HKGH#4H^QDZII'@R%WA>R6-=M9P]5'YGR_%[O'%*_2;14K->*6>(M;'6R.%/',jS7=('J?%:-Y5R$Q'DJ>1KW$J>@)I?172L'GDJM5_MIXJ3G&#%#$#%.?8%VG5O@02/'%,3$L6%#+',jQ)$S*72/2&6C#W,%ZJ'3AW<B*:4?Q9-%,_BOW-2XJEb#].^?N]M)##AD''Q8FJ9MET()(N;G,##j+K#+F6QK-L6H=`*H'(`PT,5MS&PZ^K4>)$NUI:_)IE/&NV+7GI<0'2@-C7,DH'*1/.4jS)$+7A8:6G`1*>>)PI^0DP=`-RN,AS++.g4-SQ'.12NH(AU'0=)&*(@L#3%E7,@$+<6%?A2N$+*-+*2jS+(##*-//;#B6$-[K#DV*fE#>]6E[%JR'5'84jW#'#*#"],c:["k(##%$##%###%######&$#%%$##%####%########&$##'$#%##%#######.##%####'$####'$%$###'#$#%#####%#########0######%####$%#%###$#%#%#######%##%$###'#$#%####%$##%#############0##############%#$##%##%##$%###%##$#%#%####%#%###%#$#%##########################0##########################%##$%##%#$##%%###%###'#########%$#%################################0#########################%#$%##%###%#$%%##%%##%#$%##################################0############################%#$%#%$%#%##%##'####%#$#%#################################0###########################%#$%%#%#%%$##'#####%$#%#######################################0###############################%#$%%$%'$##%##%%#####%##########################################0###############################%##%###'$$%%#%%##%$%#####################################0###############################%#$%#%###%###%##'##%$%########################################0################################%$#%%##%##%#'#####%######################################0################################%$#%#%$%%#%%$'##$'$%#######################################0##################################%#$%#%##%##%%$'##$'##############################################0#################################%###%$%#%#$%%%$'#$%%$%#########################################0###############################%##%$%%$%#%%$#'###%$#%#########################################0###############################%#%#%###%###'#####%#######################################0#################################%###%###%###'$##%###%$%#%#################################0###############################%$%#%##%$%%#%%$%$%#%##############################0########################%$%#%#%##%#'#%$%$%####################################0##########################%$%#%$%%#%#%$#'######%$##%#######################################0#########################%#$###%%###%##%%$#%%##%$%##########################0#################%##$%###%###$#%#%##$%#%####'#$#%##%######################0###########%#$%#%####%#$#%#%###'$%#%$#%###########################0########%#$#%###%#$%%#####'$#####%%##############%##$##%######################.#####%######%######%#####%%$#%######(#%#%#","j|##%###'###%######*$#%'$$%#'####%#######*$$%)$$%'##%######6##'$##%'$####)$%$###'###%##%###%##$#%###:######%#######'###$#%%%##$%###'#$'$###'#$%###%%###$%%######$%####<####%#########%#$##%#%'$#$%##%%##$#%#'####%%###'###$'#######$%#################<#################%#$%##$%#'$#$%%#%#$##%'###'###'#%#$#%%####$'################################<###################%#####%#$%##'###'#$%'##'##'###%##################################<#####################%#$%###'$$%#'$%#'##'##'%$#%%####%################################<######################%#$%#'$$%'#'#%'$##'###'#####%###$%#################################<###########################%###'$$%'$%)$$%'##%%##'#$'##########################################<############################%##'$#'$%%'$$%'#%%#'##%#$%##################################<###########################%###'$##%%###'$%%%##'#'##%#$%#####################################<#############################%##'$##'##'$%'#'%$'#$'######################################<###########################%#$%#%#$%%%$%'#'%$'#%$'###%##$%#################################<#############################%####'$$%%%##'$%'%$'#%$'###%$%########################################<#############################%###'$#%%$%#'$#%'%$'##%%#%#########################################<###########################%###%##'$%'$%#'%$#'##'#$%%#########################################<###########################%###%#'#'#%$'$%$)%$%%###%#$%##################################<############################%#$%#%###'###'##$+$##%#%$%#'##%################################<#########################%#####%$%#'##'$%'#%'$##'$%#%#$%#########################<##################%#####%##%%#'$%'#'#'####%##$%###############################<####################%#$%##%##%%$%'#%%%$#'%$##'####$%%######################################<#################%##$#%##'$##$#%'$%#'##'%$$)##%%#%##########################<##########%#$%###'$#$%##%'$##$#%#'##$%#%%###'#$%%%#%######################<####%#$#%##%#$%%%##%#%#$#%#'###'#%%####%####$%####################<##%#####%######%%#$%'##%$%'$#####%%####%$##%%###########%########$%###########6$#%##%#####%#%#####'#####'#####%%#$#*#%#%#","jt##'$##'###%######*$#%'$$%%%###%########*$$%)$$'%#%#######8##'$##%)$####)$%$#%$)#$#%#%###%#########<######%######%%##%$##%'##$%###'#$'$###)#$#%##%#%$##%#############>####%#########%######%'$##%$%#'##$#%#'####'#%##%%#$#%##########################>#################%#$%##$%#'$###%#%##$#%)#$%'###)$%###%###%$#%################################>###################%#####'$####)$##)#$%'##'%#%%#$%##################################>#####################%#$%###'$###'$%#)##'##)###%#%$#%#################################>######################%#$%#'$$%'#)#%'$##)###%#%$#%#######################################>###########################%###'$$%'##+$$%'##%'##%##%##########################################>############################%##'$#)$%%'$$%'#%'#%%$%#####################################>###########################%###'$#%#%##%'$%%%##)#%%$%########################################>#############################%##'$#%%#%'$%'#)##%##%######################################>###########################%#$%#'$$%%%$%)#'%$)##$'#%$%#####################################>#############################%####'$##%%##)$%'%$)##$'#%$%##########################################>#############################%###'$#%%$%#)$#%'%$)#$'%$%#########################################>###########################%###%##'$%)$%#'%$$+##%%$#%#########################################>###########################%###%#'#)$%#'$%$+##%##%#######################################>############################%#$%#%###'###)##$+$##%%##%$'#%#################################>#########################%#####%$%#'##)$#)#%'$%$'##%#############################>##################%####%###%%%'$%'#)#'$%$%####################################>####################%#####'$#%%$%)#%%%$#)####%#%$##%#######################################>#################%##$%###'$##$%#'##%'##'%$$)%#%%$%##########################>##########%#$%###'#$####%)&######)##$%#%%###)#&%'##%######################>####%##$%##%###%%##%#'#$#%#'###)$%%%$#%###########################>##%#####%#####%#%###)##%$#)$####%#'########%#####%##$##%######################8#####%#####%%%#####'#####'%$#%#%####,#%#'#"],a:"j-#################&%##$%%#$#%##$%#######,$#%%$#%%#%###%####%#(%#%#$$*$)''$,*%)$/.%.1%),'#($&+)$#&%$1#$$###'$$##%###$$#%'&$%#$#$#''('$2-#''##2%-#'##('%$#&,2/-#-#</%-%%##&$)###&$$'#%#%&#####%##(%%'#$#$$%'#$&#)#$&$)%&#%$%$#$**#7$##$$(*++'#$&##'%#$#'$#####%##$#&#%%%#$%#*#%'##%#$$#$%'$#$%#%#$#%##$%$&%'$##$$%##%#$$#%'#$$&&)%#%%#&#####$$%'$%##$%%##$####%#$###%$#%$##&#'%#$&#%%%#$$'#&%%#()#('##$##%####%##$$&('+#%#$$#%%$&(')%#$%&#'##$#%##$$#%##$####&%'$#$#'%#$#$'###$%#&#%&#'#(%'$####$'#$%%$&'$'#&$$%#$'%%##&#%$%$%###%##&%%#$$$##&#'##,#)''#$$)##$#&)$##$%##$%###%$###%##&$'%$$$#'#*%%'$$$,%3##&$$$'%%######%#$###&%%#$$#)$&#&$#$))##0('/%##$'#$&'%&&)#%####%#########$%##$*%)#%&$&+#&%%2#3%$###($%)#$#'###$%##$#$%#*'#%#%$#%%#$*$'%'###%&###%&$##$#'#%$%#'$%###########$%$#$$%%&'&#'%#$&$$)$)$$#%%#$%##$#%$0%%)'%$##%#$$(.*)9%#$#####$$'#$&%'$(%)$%####%$%$#%##$#()%$$#$#%#$%&%#'#((&/#$''$$()%#####%$#%$&$&(#/%%$%%#&$%&2,'A#&$$+$#$#'#(%'$%$########$##%&%#%(%'#$&)#$%#$##$#&,$+)%'#$$#*$)'#$+$###$*.))#%)%#(%8&-#9$&(%+$'&*+#'#&%%###$%(&-*(-%&$#'%#*%)#,%-&'###$%$&$'2%')%'%(#%&$#)#&)#%$$#$)##&$$&$.-'+%$4)+$'%2++$%#(.3%%$(+%$&)&%%*$-*(/#&##%%$&'%%*'#'&%$'#&%#%$$#$%#%#%$#$#%##$'#$$%#%#$$%#$%##$#$#&##%'#,'#'%$(''$%,$/%.))#(#)#$$'%$#%$##$#%#$%####%#B)5'%%#$$0)'+$##$$$)%$$'$#%#$##%#$%#$##%&&$''$%#$#$&#)#%#$$'%$$'$&&+&&+##$%%2-'%,''$$%#(-#&&+##$&<--+'$$$,*&;%($+%#$&%%#$'#$$%##$%###%#*$#'%#%#%$#&&%)##%#######$%&%#$&%)$*$/$,-$$'(#)#&&%)*$(##+%)*#$&$+'#%#$$&')##&$%%%&'%#&%#&%&%'%#$##$.#1##%$###%######$#%#&$'#(&+#%$.-%%&&)%$$#%$#%&%$'&&(1$&#+#&#$#%%###$$#'%$%%##$(()'%%#$#0$-'%#%$#&#%%#$,'+%&(%)$$#()#(-#&$+$###%#&#'#&%#$'#&%%#$$&$)%#%*''##$%###&(+%*(%)##%#$&$+$#*&)+#&$)()$'&)&'#$$%%#$$#'$$%####%#$%#&$)####&$'%$#%####$%##$##%#$#(#'%$##$#%$#%$#$%'#$$)$$'$##&%%$#(''$&%##'#$($)#%&&+%#$#$#%%###&#%##%%#*'%#####%##$#$##&''#$##&#'%#$$$#%%###%$$$'#%###$%$$'$&%%$('&'$$)(''$('#$##)#&%###&%#%######%###$#%%&###$%%#$#$$'%%##&#$#'%##&##%%$#######$%###%$###%$#$%%(#%%$%%$#$'###$#%##$$#%#$$#%%(%#'$%$$%%###%########$#%##$##%&#'######$$%%###$%######$#%##$%$####%$##$#%$'$#$#%##%##$$#%#%###$$%#$%#%###$###$%%##$%#$$#'####$%#$%###$#%###$##%###&%%##$$%%##$#####%#####",f:"K#################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################",i:"#%K#+-#-%#IS#KI#S+%%I#+%%)+#+Q#IG#QI%%M#+-#-%#KU#MK#U+%+%%)+#+%%)+#+Q#QI%+%#M+%)+#+-#-%%+-#-%%+I%EM#MO#O%%)%#M)%')#)+#+%%)K#KA%GO#OQ#Q%%O%%MO#OE%%Q#-/#/%#OY#QO#Y-%%O%%O#OM%+U#OM#UO%%Q#-/#/%#OW#QO#W-)%M#+%%)+#+Q#MK#QM%+%#M+%)+%-/#/%%-I%EI#IK#K%%+%#I+%)+%-G#G%%EG#G?%AG#GI#I%%G%%EG#G%%EG#G=%%j##hj/#j#h#j/-%%j##j#h%%h%)j+#hf#j+h%%j'#j%j1#j'j%#j1+'%j%%'j%#j%j#%j)j/#j/'%+j5#j)h#j5j)%j+%%j)j+#j+j5#j5)%-j-#j-%%j+j-%j/%%j-j/#j/j1#j1%%j/j1#j1%%j/j#%%jG#+-#-%#jEjU#jGjE#jU+%%jE#+%%)+#+jS#jEjC#jSjE%%jO#/1#1%#jMj^#jOjM#j^/%/%%-/#/1#1%%%jK#/%%-/#/jW#jKjI#jWjK%%jS#13#3%#jQjb#jSjQ#jb1%13#3%%1%%/1#1%%/1#13#3%%1jK%%jU#13#3%#jSjd#jUjS#jd1%1%%/1)-jM#jM%%jKjM#jMj=%/%#jU/%-/'%jQ#jQjC%%jQ#+%#jQjO%)+#+j^#jQjO#j^jQ%jIjW#jWjY#jY%%jW)%/1#1%%/jU%jQj[#j[%%%-#jYj[#j[%%-+#jYj[#j[jh#jh-%/j^#j^%%j[j^#j^%%j[j^#j^jI'j^%%j[j^#j^j`#j`%%j^jQ%%jp#13#3%#jnk&#jpjn#k&1%%jn#13#3%%%jn#1%#jnjl%/1#1j~#jnjl#j~jn%%jp#13#3%#jnj~#jpjn#j~1%%jn#1%%/1#1j|#jnjl#j|jn%35#5%#jt3%35#5%%3%%%jr#13#35#5%#jrjp)%jn#1%%/1#1jz#jnjl#jzjn%3%#jdjv#jvk*#k*3%13#3%%13#35#5%+%jl#/%%-/#/jz#jljj#jzjl%3%#jvk(#k(3%13#35#5%)35#5%%%jn#3%%%jn#13#3%#jnjl%13#3jx#jnjl#jxjn%35#5%#jt3)13#3%%1%%/1#13#3%%13#3%%1jr#jrjh%1%#jdjn#jn1%/1)/1#1%%/1#1%%/jd%j`jf#jfjh#jh%%-%#jf-%+-%79#9%%7jb#jb%%j`jb#jbjW%j[jf#jfjh#jh%%jf%%jdjf#jfjh#jh%%%/#jf%%/-#jdjf#jf/%/1#1%%/1#1%%/jb#jb%%j`jb#jbjM'jYjl#jl%%jjjl#jl%%jjjl#jl%%jjjl#jljU%%k4#/1#1%#k2kJ#k4k2#kJ/%%k4#/1#1%#k4k2%%k4#/%#k4k2%%k2#-/#/%%-/#/kD#k2k0#kDk2%%k@#79#9%#k>kR#k@k>#kR7+3%%%k8#13%%k:#k8k6#k:k8%%k8#1%%%k8#/1#1%#k8k6%/1#1kB#k8k6#kBk8%57#7%#k>kL#kL5-/%%%k4#-/#/%%-/#/k@#k4k2#k@k4%%k<#35#5%#k:kF#k<k:#kF3%3%%13'1%%%k4#/1#1%%%k4#/1#1%#k4k2%/1#1k:#k4k2#k:k4%13#3%#k61%13#3%+-%%+-#-k4#k4k,%-%#k(k0#k0-%+-#-%%+-%-/#/%%-k*%k&k.#k.k0#k0%%k.k0#k0%%k.)%-/#/%%-k,#k,j|%-%#k(k4#k4-%+-%79#9%%7k0#k0%%k.k0#k0j~%5%#k*k6#k65%35#5%%35#5%%35#57#7%%5%%35%9;#;%%9k*#k*%%k(k*#k*jx%k$k0#k0k2#k2%%k0k2#k2%%k0k2#k2%%1%#k01%/1#13#3%%13#3%%1%%/1#13#3%%1k(#k(%%k&k(#k(jp%j~k4#k4k6#k6%%-/#/%#k4-%-k4#k4%%k2k4#k4k6#k6%%k4%%k2k4#k4jv%k*k<#k<%%k:k<#k<k*%%kJ#35#5%#kHk]#kJkH#k]3%%kH#3%%%kJ#13#3%#kHkF#kJkH%%kH#13#3%%%kJ#13#35#5%#kHkF#kJkH%%kH#3%%13#3kR#kHkF#kRkH%%kN#;=#=%#kLkZ#kNkL#kZ;-5%%35#57#7%%%kB#5%%%kB#35#5%#kBk@%%kB#35#5%#kBk@%35#5kH#kBk@#kHkB%%kD#79#9%#kBkP#kDkB#kP71-%%+-#-kB#kBk6%%k>#13#3%#k<1#k>k<%13#3%)%k8#/%%%k8#-/#/%#k8k6%-/#/k@#k8k6#k@k8%/1#1%#k.k<#k<kD#kD/-)k<#k<k4%+-#-%#k8k@#k@+'%k6#+%%)+#+k<#k6k4#k<k6%+%#k8+%)+%/%%-/#/k4%/%#k0k6#k6/%-/#/%%-/#/%%-/%13#3%%1k.#k.k(%k*k.#k.k0#k0%%/%#k./%-/#/1#1%'13#3%%1k(#k(%%k&k(#k(j|%/%#j~k(#k(/%-/#/%%-/%79#9%%79#9%%7j|#j|jv%jxj~#j~k$#k$%%5%#j~5%35#5%%35#5%%35#5%%35%=?#?%%=?#?%%=jr#jr%%jpjr#jrjh%jljt#jtjv#jv%%jtjv#jv%%jtjv#jv%%5%#jt5%35#5%%35%57#7%%5jn#jn%%jljn#jnjp#jp%%jn%%jljn#jn%%jljn#jnjW%jbjv#jvjx#jx%%jvjx#jx%%jv%%jtjv#jv%%jtjv#jvj[%%k6#13#3%#k4kD#k6k4#kD1%%k6#1%#k6k4%%k4#/1#1%%%k4#/1#1%#k4k2%/1#1k>#k4k2#k>k4%%k6#k67%%k8#k6k4#k8k6-%k0#-%%%k2#+-#-%#k0k.#k2k0%+-#-k6#k6k0%%k2#k0k>#k2k0#k>1%j~k0)%k,%)k6#k,k*#k6k,%%k2#k01#k2k0'%k0#/%%%k0#-/#/1#1%#k0k.%%k0#/1#1%#k0k.%/k:#k0k.#k:k0%%k6#k4k>#k6k4#k>1%j~k4)+%%)+#+k.%%k2#+-#-%#k0k8#k2k0#k8+'+%%)+#+k4#k.k&#k4k.%+%#k0k6#k6+%)+')k,%)%#k.)%')%)k4#k,k&#k4k,%k(k.#k.k0#k0%%k.'%+k8#k8k.%k*k2#k2k4#k4%%k2)%)+#+%%)k0%k,k4#k4)%-/#/%%-k2#k2k*%k.k4#k4k6#k6%%k4+%9;#;%%9;#;%%9k0#k0k(%k,k4#k4k6#k6%%7%#k47%57#7%%57%=?#?%%=%%;=#=?#?%%=?#?%%=?#?%%=k&#k&%%k$k&#k&jv%j|k&#k&k(#k(%%k&k(#k(%%k&k(#k(%%5%#k&5%35#5%%35#57#7%%5j~#j~%%j|j~#j~%%j|j~#j~%%j|j~#j~%%j|j~#j~%%j|j~#j~jh%jpk$#k$k&#k&%%k$%%j~k$#k$%%j~k$#k$jl%%k2#-/#/%#k0k:#k2k0#k:-%%k0#-%%+-#-k8#k0k.#k8k0%%k2#35#5%#k0k@#k2k0#k@3%%k2#k2k0)%k.%%k.#-%#k.k,%+-#-k6#k.k,#k6k.%%k2#k0k<#k2k0#k<1+%k.#k.k,%)k,%%k0#k.k@#k0k.#k@1'%k2#k0k&#k2k0%%k0#-%%%k0#+-#-%#k0k.%+-#-k8#k0k.#k8k0%%k4#k2k@#k4k2#k@5+%k.%%k.#-%#k.k,%+-#-k6#k.k,#k6k.%%k0#-/#/%#k.k6#k0k.#k6-%%k.%k.k,%+-#-%%+k0#k0k,%k,+')%%')#)k(%k$k(#k()%)%%')#)k.#k&j~#k.k&%j~k*#k*k2#k2)%+%%)+#+k(%+%#k,+%)+%-/#/%%-k2#k(j|#k2k(%k$k,#k,k.#k.%%+%#k,+%)+%+%%)+#+k(%k$k.#k.k0#k0%%k.)%+-#-%%+k,#k,j|%+%#k(k2#k2k:#k:+%)+%/k2#k2%%k0k2#k2k$%k2%%k0k2#k2k4#k4%%k2)%9;#;%%9k0#k0k&%k,k2#k2k4#k4%%k2%%k0k2#k2k4#k4%%k23%79#9%%79#9%%7%%57#79#9%%7k*#k*%%k(k*#k*%%k(k*#k*jv%j~k0#k0%%k.k0#k0k2#k2%%k0k2#k2%%-%#k0-%+-#-k0#k0%%k.k0#k0k2#k2%%k0%%k.k0#k0jr%k&k4#k4%%k2k4#k4k&%%k6#k6k@#k@-%%k8#k6k4#k8k6%+k>#k>k6%%k6#k63%%k8#k6k4#k8k6'%k8#k8k6%%k6%+kD#k6k4#kDk6%%k<#/1#1%#k:kN#k<k:#kN/%%k:%k&k:#k:k8%%-#-k<%-+%%kD#57#7%#kBkT#kDkB#kT5)%kB#k@k2#kBk@%%kB#kBk@%%k@%%kB#k@k>#kBk@%%k@#+%%)+#+kF#k@k>#kFk@%kBkL#kL1)%k>%+k>#k>k<%%k>#k>+%%k@#k>k<#k@k>''k>#k>k6%k6k>#k>'%'kF#k@k:#kFk@%k:kB#kBkJ#kJ+%%kB#+%%)+#+kB#kBk@%%kD#+-#-%#kBkJ#kDkB#kJ+'+-#-%%+kF#k@k:#kFk@%+%#kB+%)+%-%%+-#-k>%-%#k:k@#k@-%+-#-%%+-%/1#1%%/k:#k:k4%k6k<#k<k>#k>%%-%#k<-%+-#-%%+-%1k8#k8%%k6k8#k8k.%k2k:#k:k<#k<%%k:k<#k<%%%+#k:%%+)#k8k:#k:kF#kF+%-k:#k:%%k8k:#k:k*')%#k>)%')%3kN#k<k0#kNk<%k8k@#k@kB#kB%%1%#k@1%/1#13#3%%1k>#k>%%k<k>#k>1%=kT#k>%#kTk>%k<k>#k>k@#k@%'k2k@#k@kB#kB%%k@%%k>k@#k@k0%k0k@#k@kB#kB%%1%#k@1%/1#1%%/1%13#3%%1k:#k:%%k8k:#k:k<#k<%'k2k:#k:k<#k<%%k:k<#k<%%k:%%k8k:#k:%%k8k:#k:k,%%kB#kB-%%kD#kBk@#kDkB%+kB%%9#97%%kD#kD7%k8kD#kDkB%%kH#kFk:#kHkF%%kH#kHkF%%kF#1%%/1#1kV#kFkD#kVkF%%kL#79#9%#kJka#kLkJ#ka7%%kJ%%kJ#kJkH%%kJ#kJkH%k0kJ#kJkH%1%%%kH#/1#1%%%kH#/1#1%#kHkF%/1#1kR#kHkF#kRkH%%kN#57#7%#kLkV#kNkL#kV5/%kD%%kD#kDkB%)kH#kDkB#kHkD%-/#/%#kDkL#kL-'%kB%+kH#kBk@#kHkB%%-#-+%kB+')kF#kFk@%%kB#k@kJ#kBk@#kJ+%k:k@%)kH#kHk@%%kD#+-#-%#kBkJ#kDkB#kJ+'%kB%)kF#kBk@#kFkB%kB+'%k@#)%%')#)kD#k@k>#kDk@%k:k@#k@)%)+#+%%)k>%k:k>#k>kD#kD)%-k>#k>%%k<k>#k>k8%+%#k>+%)+%35#5%%3k:#k:k4%k6k<#k<k>#k>%%k<k>#k>%%/%#k</%-/#/%%-/%/1#1%%/k6#k6%%k4k6#k6k*%k0k8#k8k:#k:%%+%#k8+%)+%5kD#k8%#kDk8%k6k8#k8k*%k0k8#k8k:#k:%%1%#k81%/1%3%%13%9k2#k2%%k0k2#k2k4#k4%'k*k2#k2k4#k4%%k2k4#k4%%k2%%k0k2#k2k4#k4%%k2%%k0k2#k2k>#k>+%13#3%%1k0#k0%%k.k0#k0jx%k6k8#k8%%-%#k6-%+-#-/#/%%-k4#k4k6#k6%%k4%%k2k4#k4j~%k,k4#k4k6#k6%%k4%%k2k4#k4k*%%1#1/%%/%/-%%k0#/%#k0k>#k>/%-/#/k>#k0k.#k>k0%%k4#k2=#k4k2%%k2%%k4#k2k0#k4k2%%k4#k4k2'%k2%%k4#3%#k2k0#k4k2%%k2#13#3%%13#3kD#k2k0#kDk2%%k4#k4kJ#kJ9%%k4#k4k2%%k4#k4k2%%k4#k4k2%jtk4#k4k2)%k4#-%%%k4#+-#-%#k4k2%+-#-k:#k4k2#k:k4%%k4#k4-%k4k2)'k8#k8k0%k*k4#k4k>#k>+%%k4%)k4#k4k2%%k8#)+#+%#k6k@#k8k6#k@)')k>#k6k.#k>k6%k:kB#kB-'%k8#+%%)+#+k>#k8k6#k>k8%%k:#k8k@#k:k8#k@+)'k<#k<k6%k8)%%k8%'k<#k8k6#k<k8%k2k8#k8'%)k>#k>k8%k4k8#k8k>#k>)%)+#+%%)k>#k>k8%k8k>#k>)%/k8#k8k:#k:%'k8k:#k:%%+%#k8+%)+%1kF#k8k:#k:%#kFk8%k8k,%k0k8#k8k:#k:%%k8k:#k:%%k8+%%1#/k8#1/#k8k:#k:%%k8k:#k:%'k0k:#k:k<#k<%%k:+%7k:#k:%%k8k:#k:k,'k2k:#k:k<#k<%%1%#k:1%/1#13#3%%1k8#k8%%k6k8#k8%%k6k8#k8/%5kP#k:%#kPk:%k8k:#k:k&%k,k<#k<k>#k>%%k<%%k:k<#k<k*%k,k<#k<%%k:k<#k<kF#kF+%-kH#k>%#kHk>%k<k>#k>k@#k@%'k>%%k<k>#k>k@#k@%'%k@#13#3%#k>1#k@k>%%k>%%k>#1%#k>k<%/1#1kP#k>k<#kPk>%%A#A?%%A#A?%%kB#kB?%k0kB#kBk@)%kD#kDkB%%kD#kDkB%%kB#5%%35#5kR#kBk@#kRkB%%kB#kB9%%kD#kBk@#kDkB%%kD#kDkB%%kD#kDkB%%kB%%kB#kBk@%k&kB#kBk@'%k@%)kH#k@k>#kHk@%%k@#k@kL#kL-%k,k@#k@k>%%kB#+%%)+#+kH#kBk@#kHkB%%kD#-/#/%#kBkJ#kDkB#kJ-)+kF#kFk@%%kB#-/#/%#k@kH#kBk@#kH-)%k>#+%%)+#+kB#k>k<#kBk>%+-#-%#k>kD#kD+))k@#k@k:%k<kB#kB+'%k:#)%%')#)k>#k:k8#k>k:%k:k>#k>)''k>#k>k8%k8k>#k>'%)k@#k@k:%k:)%%+#)kD#+)#k:k<#k<%#kDk:'k4k:#k:kB#kB)%/kH#kHk>'k<%%k:k<#k<kD#kD+%%3#1kF#31#k<k>#k>%#kFk<%k<k>#k>%'k<k>#k>%%-%#k<-%+-%13#3%%1k8'k2k8#k8k:#k:%%k8k:#k:%%k8+%79#9%%7k6#k6%%k4k6#k6k*%k0k8#k8k:#k:%%k8kL#kL3%5k:#k:%%k8k:#k:%%k8k:#k:kN#kN3%%;#9kT#;9#k<k>#k>%#kTk<%k<%%k:k<#k<%%k:k<#k<j~%k<%%k:k<#k<%%k:k<#k<k(%k>%%%-#k<k>#k>k@#k@%%%/#-+#/-#k>k@#k@%%k>k@#k@%/%7#75%%7#75%%5%53%%k6#?A#A%#k4kN#k6k4#kN?%%k4#?A#A%%%k4#?%#k4k2%=?#?kJ#k4k2#kJk4%%k6#k4kJ#k6k4#kJ?%%k4%%k4#k4k2%%k6#k4k2#k6k4%%k4%%k6#k4k2#k6k4%%k6#k6k4%3kB#kBk4%%9#97%%k4#k27#k4k2+%k.%k.k,%%k4#k4k2%+k2%%k2#k2/%%k2#k2k0%jzk2#k2k0%%k2#k2k*%)k2#k2k0%%k2#k2k>#k>+%k&k2#k2k0%)k<#k4k,#k<k4%%k6#k6k@#k@+%k6k4%%k6%'k<#k6k4#k<k6%k8)%%k8#)%%')#)k<#k8k6#k<k8%k2k8#k8k<#k<)''k6%k6k<#k<'%)k@#k8k2#k@k8%k8)%%+#)kD#+)#k:k<#k<%#kDk:'k2k:#k:)%-kF#kFk>'%+#k4k<#k<%%+)#k:k<#k<+%%/#-kF#/-#k<k>#k>%#kFk<)k4k<#k<kB#kB+%-kB#k<k>#k>%#kBk<))%#k:)%')%/k8%k4k8#k8k:#k:%%k8k:#k:%%+%#k8+%)+%=kP#k6k8#k8%#kPk6%k6k,%k0k8#k8k:#k:%%k8%%%7#k6k8#k8k:#k:%%75#k87%79#9%%7k6#k6%%%7#k4k6#k6%%75#k4k6#k67%;k6#k6k8#k8%%k6k8#k8%%k6%%k4k6'k$k6#k6%%k4k6#k6%%k4k6#k6j~'j~k6#k6%%k4k6#k6k8#k8%%k6k8#k8%%k6jz%%k<#+%#k:kH#k<k:#kH+%)+#+kH#kHk:%%kB#=?#?%#k@kZ#kBk@#kZ=%%kB#kBk@'%kB#kBk@%%kB#9%#kBk@%%kB#79#kBk@%%k@%%kB#k@k>#kBk@%%5#5k@%%kB#53#k@5#kBk@%%kB#kBk@%%kB#kBk@%1k@%k@7+%k:#k:k.%k.k:#k:k8%%k@#k>k2#k@k>%+k>%%1#1/%%k<#k</%k,k<#k<k:%%k@#k>k6#k@k>%+kF#kFk>%%k>#k>/%%k>#k>k<%k0k>#k>k<%%k>#+%%)+#+kF#k>k<#kFk>%%k>#k>-%k2k>#k>k<'%k>#)%%')#)kD#k>k<#kDk>%k4k>#k>)''k>%k8k>#k>kD#kD'%)kF#k@k:#kFk@%%)#k@kB#kB%%)'#k@)%+kH#kHk@%%-#-+%k:k@#k@+%-kJ#k@%#kJk@%k>k@%%k@#k@kH#kH+%k8k@#k@k>%%-#+kH#-+#k@kB#kB%#kHk@'+%#k@+%)+%-k@'k8k@#k@kB#kB%%k@)%)k@#k@%%k>k@#k@k6%k:kB#kBkJ#kJ'%-kP#kDk:#kPkD%kFkH#kH%%+%#kF+%)+%=kX#kFkH#kH%#kXkF'k>kF#kFkH#kH%%kF%%kDkF#kFkH#kH%%5%#kF5%35%79#9%%7%%57%;k>#k>%%k<k>#k>%%k<k>#k>k@#k@%'k4k>#k>k@#k@%%k>k@#k@%%k>k@#k@%%k>%%k<k>#k>k@#k@%%k>k@#k@%%)+#+%#k>)%)k>#k>%%k<k>#k>k&%k8kJ#kJkL#kL%%kJk8%%kJ#kJ1%1kJ#kJkH%%kN#35#5%#kLk]#kNkL#k]3%%kL#3%%13#3kZ#kLkJ#kZkL%%kL#kL=%%kN#kLkJ#kNkL%k<kL%%kN#kLk<#kNkL%%kN#kNkL)%kL#kLkJ%%kJ#/%%%/#-/#/kT#kJkH#kTkJ%%1#/-#1/%%/%/-%k2kH#kHkZ#kZ3'%kH%%kH#kHkF%%kJ#kHkF#kJkH%%+#+kH%+)%%kL#kJkV#kLkJ#kV1'%kL#kJk@#kLkJ%%kL#kLkJ%+kJ%%1#1/%%kJ#kH/#kJkH'%kJ#kHkB#kJkH%+kN#kNkH%%/#/-%%kF#kF-%k<kF#kFkD%%kH#kHkF%)kF%%+#+)%k<kD#kDkN#kN)%)kH#kHk@%%kH#kH)%kHkF%)kP#kJkB#kPkJ%)%#kBkJ#kJ)%')%+kP#kPkJ%+%#kDkJ#kJkP#kP+%)+%-kP#kHkJ#kJ%#kPkH'%-#-+#kHkJ#kJ%%kH+%+-#-%%+kF%%kF#kF+%k@kF#kFkD%-/#/%%-kD#kDk>%k>kD#kD%%kBkD#kD+%-/#/%%-kB#kB%%k@kB#kBk:%k<kB#kBkP#kP+%%1#/kZ#1/#kHkJ#kJ%#kZkH%kH%%kFkH#kHk8%kH%%kFkH#kHkT#kT+%%7#5k_#75#kNkP#kP%#k_kN)kL%%kJkL#kL%%kJkL#kLkN#kN%%kLkT#kT-%;=#=%%;k]#kLkN#kN%#k]kL)kJkL#kL%%5%#kJ5%35#5%%35#57#7%%5kF#kFkH#kH%%5%#kF5%35%5kV#kD%#kVkD%kBkD#kD%%kBkD%k8kD#kDkF#kF%%kD%%kBkD#kD%%kBkD#kDk4%k4kD#kDkF#kF%%kD%%kBkD%%3%31%%kB#35#5%#k@kT#kBk@#kT3%%k@%%k@#k@k>%1kP#k@k>#kPk@%%;#;9%%kD#kD9%%kF#kDkB#kFkD%%kF#kFkD)%kB%%kD#kBk@#kDkB%%kB#-%%%kB#+-#-%#kBk@%+-#-kL#kBk@#kLkB%%kD#kDkT#kT5%k.kD#kDkB)%kB%%kB#-%#kBk@%+-#-kJ#kBk@#kJkB%%kD#/1#1%#kBkN#kDkB#kN/%%kD#kDkB)%k@%)kF#k@k>#kFk@%kBkJ#kJ-'%kB#kBk@%)kF#kFk@%%-#-+%k@+%%+#+k@%+)%%k>#k>kF#kF-%k8k>#k>k<%%+#+k>#k>k8%+)%%k<#k<kD#kD+%k<k:%%k>#k<k6#k>k<%)kD#kDk<%k<kD#kD)%%+#)kF#+)#k>k@#k@%#kFk>'k>kD#kD)%+k@'k>%%k<k>#k>)%)kH#k@k8#kHk@%%)%)'#k8k>#k>kF#kF)%+kJ#kJkB'k@kH#kH)%3kT#kBkD#kD%#kTkB'%1#kB%%1/#k@kB#kBkP#kP1%%5#5kD#kD%%%7#53#75#kBkD#kDkF#kF%%kDkF#kF%%kD%%kBkD'%/#kB%%%/#/-#k@kB#kB%%/-#k@kB#kBkJ#kJ/%%5#3kN#53#kDk2#kNkD-k>%%k<k>#k>kD#kD+%%5#3kR#53#k>k@#k@%#kRk>)k<%%k:k<#k<kL#kL/%3kP#k@%#kPk@%k>k@#k@kP#kP3%5kR#kBkD#kD%#kRkB)k@%%k>k@#k@kB#kB%%k@kB#kB%'k@%%k>k@#k@kB#kB%'%k@#k@7%%k@#k@k>%%kB#k@k>#kBk@%%k@#3%%%kB#13#35#5%#k@k>#kBk@%%k@#3%%13#3kR#k@k>#kRk@%%;#;9%%kB#k@9#kBk@%%k@%k,k@#k@k>+%kB%-kB#kBk@%%kD#35#5%#kBkR#kDkB#kR3%%kB%%kB#kBk@%k*kB#kBk@%%kB#kBk8%%kD#kBk@#kDkB%+kH#kHkB%%kD#kBkL#kDkB#kL/)%kB#kBk@%)k@%%kB#+-#-%#k@kH#kBk@#kH+'%k@#k@k:%)k@#k@k>%)+#+%#k@kD#kD)')kB#k>k:#kBk>%k>+')kD#kDk<%%k<#k<+%k6k<#k<k:%%-#+kF#-+#kFk>'k4k<#k<kD#kD+%%-#+kF#-+#k>k@#k@%#kFk>)k<kB#kB)%%+#+k>%+)%k<%%k:k<#k<kB#kB)%%k>#k<k6#k>k<%+kD#kDk<%%+#k<%%+)#k:k<#k<kB#kB+%%-#+kF#-+#k<k>#k>%#kFk<'%+%+)#k:kB#kB+%5kN#kNk>)%1#k:%%1/#k8k:#k:kH#kH1%57#7%%5k<#k<%%k:k<#k<k>#k>%%k<k>#k>%)k:%%k8k:#k:kF#kF+%%/#-k<#/-#k<k>#k>%%k<%%k:k<#k<k*%k>%%k<k>#k>kJ#kJ)%7kX#kBk2#kXkB'kD%%%3#kBkD#kD%%%3#31#kBkD#kDkF#kF%%%5#31#53#kDkF#kF%%kD%%%3#kBkD#kD%%%5#31#53#kBkD#kD%%kBkD#kDkF#kF%5%9#97%%7%%9#75#97%%9#97%%k.#k.7%%k0#k.k,#k0k.%5k.%%k0#;=#=%#k.kH#k0k.#kH;%%k.%%k0#k.k,#k0k.%%k.%%k.#k.k,%%k0#k.k,#k0k.%%k.%jvk.#k.k,%%k2#k0jx#k2k0%-k0%%k0#k03%%k2#k0k.#k2k0)%k4#k2k&#k4k2%%k4#k4k2%)k2%%k2#k2-%j|k2#k2k0%%k:#k8k,#k:k8%)k8%%k8#k8+%k(k8#k8k6%%k<#k:k2#k<k:%'k:%k0k:#k:kB#kB'%'kF#k>k6#kFk>%k>kF#kF)%+kJ#kJkB%%-#-+%k@+%%-#+kL#-+#kBkD#kD%#kLkB'%kB#kBkL#kL+%k8kB#kBk@%+kD'%)#kD%%)'#kBkD#kDkL#kL)%)kF#kFk<'kF)%%-#+kF#-+#kFk@'k@kD#kD%%kBkD#kD)%-kN#kFk>#kNkF'%+#k>kD#kD%%+)#kBkD#kDkL#kL+%%5#3kR#53#kDkF#kF%#kRkD)%1#kD%%%1#1/#kBkD#kDkF#kF%%1/#kD1%57#7%%5kB#kBkD#kD%+%/%/-#k6k>#k>kD#kD/%35#5%%35#5%%3k:#k:%%k8k:#k:k0'%/#k8%%/-#k6k8#k8kF#kF/%%;#9k<#;9#k<k>#k>%%k<%%k:k<#k<%%k:k<#k<k*'k:%%k8k:#k:%%k8k:#k:%%k8k:#k:%%k8k:#k:%%k8k:#k:k<#k<%%k:k&'%9#97%%7%75%%k4#k4=%%k4#k4k2%%k4#k4k2%%k4#k4k2%%k6#k4k2#k6k4%%7#5k4#75%%k4#k45%%k4#k4k2%%k6#k4k2#k6k4%%k4%/k4#k4k2%%7#75%%k2#k25%jvk2#k2k0%%k2#k2j~%j~k2#k2k0%%/#/k8#k8k(%%/#/-%/-%%k4#k43%%k4#k4k2%j|k4#k4k2%%k8#k6k,#k8k6%%k8#k8k6%%+#+k6%+)%%/#/-%k$k2#k2-%%k:#k8k.#k:k8%%+#+k8%+)%%-#-+%k(k4#k4k<#k<+%%+#+k8#k8k0%+)%%-#-+%k4k:#k:+%%-#+k<#-+#k6k0#k<k6'%/#/-%k2-%-k8#k8k4'%-%%/#-+#/-%k(k.#k.-%%k.#-%%+-#-k6#k.k,#k6k.'%k,#k,+%k$k,#k,k*%)k4#k,%#k4k,%k*k,%k$k,#k,k2#k2'%+k6#k6k.%k.k0#k0%%k.k4#k4)%%-#+k6#-+#k.k0#k0%#k6k.'+%#k.k4#k4+%)+%1k.'k,%%k*k,#k,k.#k.%%+%#k,+%)+%-k*#k*k,#k,%%k*j|%k$k*#k*k,#k,%%k*)%5k<#k*%#k<k*%k(k*#k*j|%k$k*#k*k,#k,%%%1#k*%%%3#1/#31#k(k*#k*%%k(k*#k*k4#k41%79#9%%7k*#k*%%k(k*#k*%%k(k*)k&%%k$k&#k&k(#k(%%k&%%k$k&#k&k(#k(%%k&%%k$k&#k&jr%%k(#k&k4#k(k&#k4;%%k(#k(k&%%k&%%k&#k&k$%%k(#k&k$#k(k&%3k.#k.k&%%5#53%%3%%3#31%%3#31%31%%jz#jx7#jzjx'%jz%%jz#jzjx%%jz#jzjx%%j|#jzjx#j|jz%%-#-jz%-+%%3#31%%jv#jv1%jdjv#jvjt%%jz#jxjp#jzjx%%-#-jx%%-#-+%-+%%jt#jt/%jhjt#jtjr%%jz#jxjn#jzjx%%+#+jx%%+#+)%+)%jhjt#jtj|#j|+%%jx#jvjp#jxjv%%)#)jv%)'%jt)%%)#)jt#jtjp%)'%jnjr#jrjx#jx)%%jt#jrjn#jtjr%'jr%jr+%%+#+jv#jrjn#jvjr%+)%%-#-+%jjjn#jn+%+jn'%jl#jl)%jfjl#jljj%+jx#jnjf#jxjn%jfjn#jn%%jljn#jnjv#jv)%+jp#jpjr#jr%'%)#jp%%)'#jnjp#jpjx#jx)%-j~#jtjh#j~jt'jr%%jpjr#jrjz#jz)%-k*#jtjv#jv%#k*jt'jt%%jrjt#jtk&#k&)%5k4#j|j~#j~%#k4j|'j|%%jzj|#j|%%jzj|#j|j~#j~%%%-#j|%%-+#jzj|#j|k*#k*-%3k0#j~k$#k$%#k0j~%j~k$#k$%)j|%%jzj|#j|j~#j~%%j|%%jzj|#j|j~#j~%'%j|#j|1%%j|#j|jz%%j~#j|jz#j~j|%%j~#j~j|%%+#+j|%+)%%jz#jzk2#k25%jnjz#jzjx%%k&#k$jt#k&k$%%k$%%k&#k$j~#k&k$%%k&#k&k$%%+#+k$%+)%%1#1/%j|/%%k(#k&jx#k(k&%%-#-k&%-+%%1#1/%%j~#j~/%jpj~#j~j|%%k&#k$jx#k&k$%%k$%)k*#k$j~#k*k$%%k$#k$+%jrk$#k$j~%%k&#k&k$%'k$%jxk$#k$k*#k*'%'k*#k&j|#k*k&%k&)%%k(#k(k&%'k&%j|k&#k&'%'k4#k*j~#k4k*%j~k*#k*k4#k4)%+k<#k<k0%%+%+)#k.k:#k:+%%/#-kB#/-#k4k6#k6%#kBk4)%+#k2%%+)#k0k2#k2k<#k<+%/k8)%+#k4%%+)#k2k4#k4k>#k>+%%/#-kH#/-#k8k:#k:%#kHk8%k8k,'%+#k6%%+)#k4k6#k6kB#kB+%5kR#kRk>)%1#k:%%%3#1/#31#k8k:#k:%%%1#k8k:#k:%%1/#k8k:#k:kH#kH1%%9#7kR#97#k@kB#kB%#kRk@%k@kB#kB%-k:%%k8k:#k:kF#kF-%%3#1kJ#31#k>k@#k@%#kJk>%k>k@#k@%)k<%%k:k<#k<k>#k>%%k<k>#k>%)%1#1/%%/%%1#/-#1/%%/%/-%%9#97%%k.#k.7%%k.#k.k,%%k.#k.k,%%k0#k.k,#k0k.%%1#1k.%%k.#1/#k.1%%k.#k.k,%%k0#k.k,#k0k.%-k.%%3#31%jvk,#k,1%%k0#k0j|%j|k0#k0k.%%k6#k4k$#k6k4%+k4%%k6#k41#k6k4%%k4%jzk4#k4k2%%k:#k8k,#k:k8%%k:#k:k8%)k8%%k8#k8+%k&k8#k8k6%%)#)k@#k@k2%)'%k0k>#k>kF#kF)%%kB#k@k:#kBk@%'k@%k@)%%+#+kJ#kBk<#kJkB%+)%k:k@#k@kH#kH+%%/#-kJ#/-#kBkD#kD%#kJkB%%-%-+%%-#k@%%-+#k>k@#k@kD#kD-%%/#/kF#kFk@%%1#/-#1/'%/%%/#/-#k:%%/-#k8k:#k:k>#k>/%%3#1k@#31#k@k:+%-%%-#-+#k2%%-+#k0k2#k2k6#k6-%%1#/k:#1/#k:k2)%-%-+#k,k4#k4-%%5#3k@#53#k.k0#k0%#k@k.+%/#k*%%%/#/-#k(k*#k*k,#k,%%/-#k*k6#k6/%%9#7kB#97#k0k2#k2%#kBk0%%9#97+k*k,#k,%%%1#k*%%1/#k(k*#k*k6#k61%%7#5k:#75#k.k0#k0%#k:k.%%7#75#k.k0#k0%-%/#k(%%%1#/-#1/#k&k(#k(%%%1#1/#k&k(#k(k*#k*%3%7#75%%7#75%%jt#jt5%%jv#jtjr#jvjt%3jt%%5#53%%3%%3#31%31%%;#;9%%jj#jj9%jbjj#jjjh%%jl#jljd%%jl#jljj%%jn#jljj#jnjl%%jn#jnjl%%/#/jl%/-%%7#75%%7#75%%jf#jf5%jSjf#jfjd%%jn#jlj`#jnjl%%1#1jl%%1#1/%1/%%3#31%%jf#jf1%%jf#jfjd%jSjf#jfjd%%jl#jjj^#jljj%%jl#jljj%)jj%%jj#jj+%jWjj#jjjh%%)#)jt#jtjd%)'%jbjr#jrj~#j~)%%-#+k(#-+#jzjn#k(jz'%+#jx%%+)#jvjx#jxk$#k$+%+j|)jxk$#k$'%)k&#j|jt#k&j|%j|%%jzj|#j|k$#k$'%)j|%j|%%jzj|#j|k&#k&'%+k.#j~jv#k.j~%%+#j~%%+)#j|j~#j~k,#k,+%5k8#k&k(#k(%#k8k&)k$%%j~k$#k$k2#k2/%%7#5k8#75#k&k(#k(%#k8k&%%7#75#k&k(#k(%%%7#75#k&k(#k(%%k&k(#k(%'k&%%k$k&#k&k(#k(%%%/#k&%%%1#/-#1/#k$k&#k&k(#k(%%%1#1/3%-#-+%%+%+)%%jn#jn5%%jp#jnjl#jpjn%%jn%%jp#jnjl#jpjn%%/#/jn%%/#/-%%/#/-%/-%%jh#jh5%j[jh#jhjf%%jn#jljb#jnjl%%jn#jnjl%%/#/jl%%/#/-%/-%%7#75%%7#75%jUjd#jd5%%jj#jhj`#jjjh%%3#3jh%%3#31%%5#31#53'%5#53%%5#53%%5#53%jQj[#j[3%%j`#j^jW#j`j^%%j`#j`j^%%/#/j^%/-%%/%%1#/-#1/%%jW#jW/%jKjW#jWjU%%/#-j^#/-#j^jQ)%+%+)#jKjW#jWj`#j`+%%+#+j[#j[jS%+)%%+%+)#jWj^#j^+%%jY#jWjS#jYjW%)jW'jUj^#j^'%+jh#jYjQ#jhjY%jY%%jWjY#jYjf#jf)%%1#/jt#1/#j`jb#jb%#jtj`'j`%%%-#j^j`#j`%%-+#j^j`#j`jn#jn-%%7#5jz#75#jhjj#jj%#jzjh+%1#jd%%1/#jbjd#jdjr#jr1%5jv#jhjj#jj%#jvjh%jh%%jfjh#jhjj#jj%+jd%%jbjd#jdjf#jf%%jdjf#jf%'%1#1/%%jb#jb/%%jd#jbj`#jdjb%%-#-jb%-+%%3#31%%j^#j^1%jUj^#j^j[%%jb#j`jW#jbj`%%jb#jbj`%%+#+j`%+)%%-%-+#jOj[#j[jl#jl-%%jf#jdjW#jfjd%%jf#jfjd%)jd%%1#1/%jb/%%/#/jf#jfj^%%1#/-#1/'%1#1/%%j`#j`/%jUj`#j`j^%%jf#jdjY#jfjd%%+#+jd%+)%%jb#jb+%jSjb#jbj`%%jl#jjj[#jljj%'jj%jYjj#jjj|#j|)%%+#+jx#jxjf%+)%%+#jv%%+)#jtjv#jvk0#k0+%%3#1kB#31#k,jp#kBk,)%/#k(%%%/#/-#k&k(#k(%%/-#k&k(#k(k:#k:/%%9#7kF#97#k4k6#k6%#kFk4-%1#k.%%1/#k,k.#k.k<#k<1%%7#5k@#75#k2k4#k4%#k@k2%%5#k2k4#k4%%%7#53#75#k2k4#k4%+%1#k.%%%1#1/#k,k.#k.%%%3#1/#31#k,k.#k.k0#k0%5%-#-+%%+%+)%%1#1/%%1#1/%%1#1/%%/%%/#/-%/-%%5#53%%jh#jh3%%jh#jhjf%%jh#jhjf%%jj#jhjf#jjjh%%jj#jjjh%%+#+jh%+)%%-%-+#jWjd#jdjr#jr-%%jn#jlj`#jnjl%-jl%%3#31%%1%%1#1/#jh%%1/#jfjh#jhjt#jt1%%1#1jp#jpjb%1/%%5#53%%3%%3#31%%3#31%31#jfjr#jr3%%7#5jn#75#jnjb%%5%53%%5%%7#53#75%%7#75%%5%%5#53#jb%%53#j`jb#jbjl#jl5%%=#;jr#=;#jhj[#jrjh%%;%;9'%9%%9#97%%;#97#;9%%9%%9#97#jY%%%9#97#jWjY#jY%%%;#97#;9#jWjY#jY%%%;#;9#jWjY#jYj[#j[%%%9%%;#97#;9+%5%%7#53#75%%5%%7#53#75%%7#75%%5%%7#53#75+%1%%3#1/#31%%3#315%1#1/%%/%%/#/-%%/#/-%%/#/-%/-%%1%%1#1/%%1#1/%%1#1/%%3#1/#31%%1%1/'%/%%1#/-#1/%%M#M/%%/#/M#MK%%1#/-#1/'%/%%1#/-#1/%AE#EI#I/%%1#/I#1/#EA#IE%%/%/-'%-%%/#-+#/-#=%%%-#;=%%/#-+#/-1%'%'%%%)#)'"},sheephead:{n:902,t:5400,s:70638e-8,o:[-.5683,-.2898,-.3398],p:["z)j;j3kCjIj;kCjAj9m9jMk$k$jApVj+k0jxjtjrq'j5jhm8jpq;j)k2j|jxjvodjUk&j|jOmIjKj?m;jIk$k$j=pij?k,j~k$j|j;rgj#qXbsIr|`s=j#qg`ruj9j[msjYj7p}jWk&j|jOm7j9j3lqj9jvjUnyj;jtjzk(jQt_jYk.j1qLj7k2jKz$jrjItWj^j`y|jWj9t~jIjQwpKtp`tXj%q_`rVj3k(j~j|jzj5pZjMj|j|jAly%kSjnj^k2jQp{j;k8jvjrk4j7rojtjIm_jUjSwbj)k(k,jSoZj5jvk$j[{Yj?k4j[s*j5j~k6j5}Mj)|%j#}CjCjOxIjdj5|qj-k0j+u.j?jfwhGtAtwj=jAqFj?tRj+k$k(j|j|j~jfrujGk&jzjzk&j;r8j3k2j^k2jbrVj5jfjrkXjbk4jGtPj?j9qejGj5v:j)tpj'yWj;j~j;u*jGk0h}K}@[~#83~#8c~#89}FY}7j=j^v[j7k6fyYuoMvRv;OvD^u,Outj-k(k&jzjvk&jjq-UmmUo%jOj~j~jCq#jUk(j~j~k.jItRbsBjCj3wQYvUdx*Wx7j#~#:MjQk$k$j|j;xIjKjpk.k$jE~#C6jMk.j~jO~#8kjYj~k(jE~#E:jrk$j~jA~#9%jMj~k$jb~#E:j^k$j|jzj-|?fk4j~k$jM~#=ij1jIxQjEj5z{Yx'`y)Iw_w1v?Ov2j5jYl%jKj=l%jfq`j9m:j7paj3k(j~j~j|j/s|j7jIqNjIj3v>j%u>`w|CxYEyry_Q~#:WjOk&k(j1|-jAk(k2j9~#CPj9~#B&jAjM~#E{oRjCjG{gjKj=n=j#~#ELjbk*j~k*j%{ujUjjk*k8jS~#=L{Hzwyk^yd^w}dwrbu.Outj)k*k.jvjnk0jpq=hmVhpmjKj~j~j~j~j9t:j/t=j+wMIwqxXIxpAz0zS~#:Cj3j~j|jO{Djjj|j`~#A@jCjrj~j|jY{2jpj~k0jpj+~#D?j;k$j|j|j~zCk:jvk(k2f~#D5j1j~jElt{0m.jQj^~#;q{u{M{(z6jQj;u&j?jEw[j7jWq,jYj7t6jUjzj|j|jtjOo#jEj;o/jYk$j|jvk*jGtRj+tWj'wWMw{xqyHAz4zWzgzxzkz`z8yN?ytyRSzJzpzBj-xIfyYj;jfs(j7j~j1unjIj5n-jEjEpej3k.k$j3mAj[jKoGjbjOmXj`jOt]j'tdj#wWIw{xey<;ytz/z8zCz4y_CyUGxd?y-WvYj3j+y9jSjGtWj[j1y7j7k.j-qcj1k0j-wSjYj5q:jQj?stj+jpk0k(jQmbjYjKkpj^jKoGjbjOmXj`jOtXj#tffwOCwoxB7xf9yGy<7yGCxj?yCGxSCy-Qwgvqhtr[unj9jCq4j/rTj-j?n7j9j3pkjOk0k(jGo#j9k$k$j-m'jGj=o+jQk$j~jxk*j?t>ht[[v_vMWwl;x/xJAx3xLGwqw3j%u8bvDht[fulj;jWo]j7jlj;s|jOj;mqjCjCpej=k2k(j9mOj`jQo)j=j~j~k$jvj7svj3jKq>j7tcUu.OvRv1UvR^u<YvDfthduxj3jOqFjMj3t@jYk$j~j~jzjMrJjEjrj|k,jtj-p<j/j~j[kjjGj=m3jEj~j~j9pgjSjvk$k$jljQs~j%jWq,jEtJj-j9qcj?t]hjSqBjGsAjdjbkkjQjxjWr]j?k4jhk(jzj9pajKj~j~jAnoj7j~j~j-o#j[j~k$jGo^jzj~j~jhojjhj~j~jUo5jSjjk(j;lw7","w<$+j3##jA).m9F0;Gk&_'8=.k$####jKY(AD+jWU,'Xjf'*r><.5?jj_X.7^dj?RO#k$##k&WZ%jY[Q(V_k&;AF<up#'jr](#kq]V05bj~48a/j-*;jO%#%$$j^I(#)Pjr^0aku[0VjIS[18]Xj|)##*zm#jUV,GCjlR=694YjK+RK##koB>&JTf7-;jI,P-0/(K[jY%$#k*/S&HZjQGEd4c2kF&%j~)^4Tj?d#?*+@+j?;$27*<|_@8*#AkBe6X23QMjb0]3SYjO##%kagN8+9bYj)e^k.%k*fZj1hM34iVki$#j|##j|S>RjSSj-$<C,j*jO$%$~#9{4*/7j`j,<*/WYjxj,D[dk<aiYk0($bjr@81JH/EG2?Aj`R3%'$$&*YjS#%#&*1$$$jS7$<Wj)2j$B7$:jth`(ggkg$'Rj^b3k&j%j*jAj1`&.5,j*jA$'&~#9}@Z09[Cjhg_)dj%hZ/YkJj,S[jOebk>VN0,')7dCj^j,,7j7jWj/H%(3=8]jlK*LDj-0j$QM6,k,#k(YTj9j)>Zkg[*j.jWUj/$8?,j,jK#%&~#:%_T07`[j`j.5j/k*_,jn_Aj-j^%ki46&F+A)5k(a(%#&$)#4[Kj/#%-T5*&S0$Xjf/',f%c+(ka#k*$jMj1?&Jj2k(YW,XZk01?#$B2~#9}&)j^gT*1`dj`j*3j/k0j.5j~]j-jf#j~#j|#j|d]jtJQjz#k(W4PjIK`;>gLk(j?M(egjt?=D:~#9q(-j[j&J)Uj#jbj*3j/k8j,/j~Lj-jU#j~#j~f]jtWNTkL(j-aSj=(QL%#jI^&^<P)gk.W/+X:jpQj5+4j0jh+.~#9}*-j^j&J'Wj#jdj,7j/k<c.k$VY^j?##k&Y_#j~#+RjnY%jxU(j,jb^Y0LjSd`2eekm%IJ#j9?3:@~#8)&+jbgT*/dbjjj.K`j=j&`kmZ$j~##jOU&k,^:Tk&##$j?YUABa]k8OQD.XkDQ7@Xj~/4{/@Z09^Ajri]+Uk0P5Ojd##k(Y_#j~###jYSO0TXk_#Y/6T%j;`'$3VHk$b/$jC+0y96*15j`N@,3EQk4c,$#k$####jOW(%#j|%W9:Z'jKW4#3(]k*?18>r:6.77j+####j~####k$####jGY1NDjj#","3(+.(-%(-jf>.7?-Nj.,5j-Aj$c+j+[Rj0,5j-7:@G=3(+jhF2=G2ZV09^`j$X+j/Bj$j+2X)j+7ZR)Wb2T-&YkB&)$0.11XJ0M,S06RA3;58>V1KE)0j6;j'/#_1bj*Z9SKLJ.5QU$4.35k,#>0(%;&Dj$(/j'G@j0<%Qj'AH:#c<Aj/:;#j641./0UdLj(1j1-j8.%OfCJ@PQ.MCj.;Yj4P)[j/Rj(138$j)?:#36-=k(@X*ACGHj46.1UU5j8F+^j#Lj,5j/H#(a1W+`eLU*#$ZY'$)g^%YHj$j1@gj-(RAUCc'%('#,j'#%#jjB09Ca$X07KK@#j&YbEcj([fj4Gd2>6(3i3dB39A6FT*)%*1YGBR0/,5.*9U14#5:b@VK2)9j&Aj&1UXjEj$AQ?a0###############kTX###/bLNJ5QUj(]=U$$$YP_^+%##(#+$3ZQ&dP0=54+2371>@,(&_`,BY*Ae;#(TU'%#URWT$Z`($%##+g#$#k_##########?L10aj)#%#j(31(Q.B%0*5C)2Q2<16:83=126;.&11<<$/%*j##g+&d####+[2T%JSU*XV/S(#%$Vks2AL#2V`+##################^Z%UP%#%U.TR^.bZ&eb/[6NR)U(*]ka##################%####j#]2SBR@j1[j.i=j)C%_g)IdC,>gJ13j5DZ6,j#1IJ#X-2kX############e^+*SNZ`Kj,W`Dj,1j+XZ#^'*SJ#iYW.JZj)j#,j&iSj'+6j(8?3:@k8+0^%#EH'$%#3PAj)_j0`+cj/4i`-3^0XFj+6j,0bY;:ec9[f.j4B;^ENa+-2j|^###,c/`W0N)UHTMbj*?^0j*(j+6j,,f^(cgCj+=+.Dj,49U3H@>$;AB(-0k&7/48;UI-0JZ4Yj5,j.Lj1d,j(e^j3,j*4j/;+*Fj.2Aj#/B]@+3+.4jv3+.4?I18H9S/6P&K16J./'&4*%"],c:["k,########################################################################j4######j5#############################################j4###################j5##j4####j5##################################################j4#######################j5##j4#j5#######################################j4##################################################j5j4########j5###j4###j5###########################j4#######################3#&.###11>9&C6,5<.j5#j47A(2(&,j-##j43%5Fj5########################j4###################U#6@###K-###6@###K-#####6@###I/#####&M#J%#I######################j4############################j5##########################j4#############################j5j4##j5#############################j2############$%##%$$#%$####################j5###############j.##%##%$####%$#'$('#(%#&###################j5#j4#j5#######j&%####&#'%$##%$$%%&($'$*########################j5#####i%##$%#####$#%###$%###*$###,##################7##############,####(&#%%&#","k(########################################################################jL######jM#############################################jL###################jM##jL####jM##################################################jL#######################jM##jL#jM#######################################jL##################################################jMjL########jM###jL###jM###########################jL#######################-%&*###-+41$90(/4*jM#jL17&.&$(jG##jL-%/:jM########################jL###################E#06###?)###06###=+#####06###=+#####&j/#j,%#j+######################jL############################jM##########################jL#############################jMjL##jM#############################jJ############$%##%$$%#$####################jM###############jF##%###$%####$%%$&%#&%#&###################jM#jL#jM#######jB%####$#%%#$#%$##%$($'$(########################jM#####j<###$%######$%###$%###($%#$(#$##%#$###########3##############(####($$%%&#","j|########################################################################jJ######jK#############################################jJ###################jK##jJ####jK##################################################jJ#######################jK##jJ#jK#######################################jJ##################################################jKjJ########jK###jJ###jK###########################jJ#######################-%&*###-+41$90(/4*jK#jJ17&.&$(jE##jJ-%/:jK########################jJ###################E#06###?)###06###=+#####06###=+#####&j-#j*%#j)######################jJ############################jK##########################jJ#############################jKjJ##jK#############################jH############$%####$#%$####################jK###############jF##%#########$%%$$%#&%#&###################jK#jJ#jK#######jB%####$#%%$##%$##%$&$%#(########################jK#####j>######%##$###%#$##%#$&$%#$(##################1##############(####($#%#$#"],a:"j-######################################$######%##$$%%#$#%$#%#$#%###$%#$%#$$#&%##('####)$$#$'#'$&#%#'$&###'$#$%#%#$%###$%##$#%#%######$%$####$##$%#%#&&%#$%%'#%&(##+%&%%#&%#&#'##$(%##'*)#%####%%$$%$%%##$##%#######$%######$#%#$$&%#$%#$##&)(#)($#+'&%$.+*1$,##-%$)##$%###$%##################$%##$&%%$&##%)$$*'##$$-%###$*$&+)%##$$0&''-%%#$&.%)#(%-%%*%&%%#$$%%%$%%%$%##$#%###################$%$#&%#$$%$+$$*%$#+%%##$%##40/#,13##$&,$#%.1+'%.#+###%$%##%$%##$##%################$##$%#$(#+$&,'%&+''$$(,%'&-'%%#$&(0)#$/)%%$#&&0#1)%*#+$'$###%$###########%##############$##$%$$#&#$$%%$%%$)#'##$%$###%#$#%$##%##$#%############$####$###$#%$###$%%##$'&#%#%##$###'$#######%####################$#%$#########$%##$#%#$%$%$#####%#%&#%%##$%#####################$#%$####%##$########%$#########%##$%##################################$##%####$#%$#%#$###%###########################################################################",f:"K########################################################################D######E#############################################D###################E##D###E###################################################D#######################E##D#E#######################################D##############################ED##################ED########E###D###E###########################D#########################################E#D#######E##D####E########################D########################################################E#D##E######################D############################E##########################D#############################ED#E##############################D#######################################ED#E###############D#########################################E##D#E#######D###############################################E#####D########################################################################",i:"#%E#)+#+%#CO#EC#O)%%C#)%%')#)M#CA#MC%)%#I)%')#)+#+%%)G%CM#MO#O%%M%%KM#MA%%j'#/1#1%#j%j3#j'j%#j3/%%j%#/1#1%%%j'#/%#j%j##j'j%%%j%#-/#/1#1%%/j-#j%j##j-j%%%j)#/1#1%#j'j/#j)j'#j//%/1#1%)-%%+-#-h%-%#j#-%+-#-/#/%'/1#1%%/j%#d^#j%d%`f#fh#h%%-%#f-%+-#-/#/%%-/#/%%-/#/%%-`%[d#df#f%%+%#d+%)+#+-#-%%+b#b%%`b#bU%[f#fh#h%%f%%df#fY%%j3#/1#1%#j1jA#j3j1#jA/%%j3#/%#j3j1%%j1#-/#/1#1%%%j1#/%#j1j/%-/#/j;#j1j/#j;j1%%j7#13#3%#j5jE#j7j5#jE1-%j/#+%%)+#+j;#j/j-#j;j/%j7+')+#+%%)j3%j/j;#j;)%+%%)+#+j9#j9j-%+%#j5j?#j?+%)+%/1#1%%/j;#j;j1%j7j=#j=j?#j?%%-%#j=-%+-%/1#1%%/j9#j9%%j7j9#j9j/%j3j;#j;j=#j=%%j;%%j9j;#j;j=#j=%%j;%%j9j;#j;j-%%j[#+-#-%#jYjh#j[jY#jh+%%jY#+%%)+#+jf#jYjW#jfjY%%jb#-/#/%#j`jr#jbj`#jr-%-/#/%%-%%+-#-jn#jnj^%%jj#35#5%#jhj|#jjjh#j|3+%jd%-jt#jdjb#jtjd%%jn#35#5%#jlj~#jnjl#j~3%%jn#35#5%#jnjl)%jj%%jj#/%#jjjh%%jj#-/#/%#jjjh%-/#/jr#jjjh#jrjj%/%#jn/%-/#/1#1%'/%%-/#/1#1%%/jf%jbjj#jjjl#jl%%-%#jj-%+-%-/#/%%-jf#jf%%jdjf#jfjY%j`jl#jljn#jn%%jl)%-jl#jl%%jjjl#jlj[%+%#jfjp#jp+%)+%13#3%%1jl#jljb%jhjn#jnjp#jp%%/%#jn/%-/#/1#1%%/%%-/#/1#1%%/jh#jh%%jfjh#jhj^%jbjl#jljn#jn%%jljn#jn%%jl%%jjjl#jl%%jjjl#jlj[%%k&#)+#+%#k$k2#k&k$#k2)%)k2#k2k$%%k.#/1#1%#k,k<#k.k,#k</%/1#1%%%k,#/%%%k,#-/#/%#k,k*%-/#/k6#k,k*#k6k,%%k2#13#3%#k0k<#k2k0#k<1%13#3%)/1#1%%%k*#/%%-/#/k2#k*k(#k2k*%57#7%#k.k:#k:5)3%%13#3%%13#3k2#k2k&%%k*#7%#k(k8#k*k(#k87%%k*#57#79#9%#k*k(%%k*#79#9%#k*k(+3%%%j~#13#3%%%j~#13#3%#j~j|%13#3k(#j~j|#k(j~%57#7%#k$k*#k*51%jt#+%%)+#+jx#jtjr#jxjt%+%#jt+%)+%/1#1%%/jp%/%#jljp#jp/%-/#/%%-/%35#5%%3jj#jj%%jhjj#jjjd%jdjj#jjjl#jl%%jjjl#jl%%-%#jj-%+-%-jh#jh%%jfjh#jh%%jfjh#jhjY%)%#j`jj#jj)%')%-jn#jhj^#jnjh%-%#jdjj#jj-%+-#-%%+-%35#5%%3jd%j`jf#jfjh#jh%%1%#jf1%/1#1%%/1#1%%/1#13#3%%13#3%%13#3%%1j[#j[jS%jWj`#j`jb#jb%%j`%%j^j`#j`jb#jb%%j`%%j^j`#j`jb#jb%%j`jb#jb%%j`jM%%jt#13#3%#jrk&#jtjr#k&1%%jt#13#3%#jtjr%%jt#jtjr%%jr#1%%%jr#/1#1%#jrjp%/1#1jz#jrjp#jzjr%%jv#35#5%#jt3#jvjt%35#5%-%jl#-%%+-#-jt#jljj#jtjl%/1#1%#jdjp#jpjx#jx/+%jj#+%%)+#+jp#jjjh#jpjj%/1#1%#jlj|#j|/'/%%-/#/jx#jxjh%%jp#jpk.#k.3%%jr#jpjn#jrjp+%jl%%jl#)%#jljj%')#)j~#jljj#j~jl%jz)''jx%jtk,#k,'%)kD#k,jt#kDk,%k(k<#k<kL#kL)%13#3%%1kR#kRk>%kF%%kDkF#kFkH#kH%%kF-%-/#/%%-kD#kD%%kBkD#kDkF#kF%'k<kF#kF)%)+#+%%)kL#kDk:#kLkD%k@kH#kHkL#kL)%+-#-%%+kF%+%#kF+%)+%5kD#kD%%kBkD#kDk>%k>kD#kDkF#kF%%kDkF#kF%%/%#kD/%-/#/kD#kD%%kBkD#kDkF#kF%%-/#/%#kD-%-kD#kD%%kBkD#kDk2%k8kD#kD%%kBkD#kDk8%k:kD#kDkF#kF%%kDk:%%kH#/1#1%#kFkV#kHkF#kV/%%kH#/%#kHkF%%kF#-/#/1#1%%%kF#/%#kFkD%-/#/kP#kFkD#kPkF%%kL#kJkV#kLkJ#kV3-%kD#+%%)+#+kL#kDkB#kLkD%%kH#kFkP#kHkF#kP/)%kD#+%%)+#+kJ#kDkB#kJkD%%kF#+-#-%#kDkL#kFkD#kL+))kH#kHkB%35#5%#kDkR#kR3'%kB#3%%13#3kN#kBk@#kNkB%%kD#=?#?%#kBkX#kDkB#kX=%%kD#=?#?%#kDkB%%kD#=?#?%#kDkB%%kD#kDkB+%k>%%k>#5%#k>k<%%k>#35#5%#k>k<%%k@#35#5%#k>k<#k@k>%35#5kF#kFk>%%k@#79#9%#k>kH#k@k>#kH7%7%%57#7%%57#79#9%'7%%57#79#9%%79#9%%%k4#7%%57#7k4#k4k2%7%#k47%57#79#9%%79#9%%7%%57%;=#=%%;%%9;#;%%9;#;=#=%%;kJ#k2j|#kJk2%j|k2#k2k4#k4%%k2k4#k4%%k2%%k0k2#k2k4#k4%%%3#k2%%31#k0k2#k2k@#k@3%%9#7k@#97#k2k4#k4%#k@k2%k2%%k0k2#k2k4#k4%%k2%%k0k2#k2k4#k4%)-%#k0k4#k4-%+-%-/#/%%-k,'+%#k*+%)+%+k(#k(%%k&k(#k(j~%j~k(#k(k*#k*%%k('%)k2#k(j|#k2k(%k$k*#k*k2#k2)%5k>#k,%#k>k,%k*k,%k,%%k*k,#k,%%k*k,#k,k8#k8/%/k8#k,k.#k.%#k8k,%k,%%k*k,#k,k6#k6-%-k6#k,k.#k.%#k6k,'k,k.#k.%'k,%%k*k,%%k.#35#5%#k,k<#k.k,#k<3%%k,%%k,#k,k*%%k.#k,k*#k.k,%%k.#k.k,%%k,#-%%+-#-k2#k,k*#k2k,%%k.#/1#1%#k,k6#k.k,#k6/+%k(#+%%)+#+k.#k(k&#k.k(%k*k0#k0-))k,#k,k&%%k(#k&k.#k(k&#k.+'%k&#)%%')#)k*#k&k$#k*k&%k&1'/k$%%k$#k$9%%k&#k$j~#k&k$%%k&#k&k$%%k$%jtk$#k$j~%%k&#k$jt#k&k$%%k$%%k&#k$j~#k&k$%%+#+k$%+)%%j~#j~-%jjj~#j~j|%%k2#k0jx#k2k0%%k0%5k0#k0k.%jtk0#k0kH#kH5%%;#9kL#;9#k4k6#k6%#kLk4%%9#k4%%97#k2k4#k4kJ#kJ9%%;#9kJ#;9#k4k6#k6%#kJk4%%9#k4%%97#k2k4#k4kH#kH9%%=#;kJ#=;#k6k8#k8%#kJk6%k6jz%k6%%k4k6#k6k8#k8%%k6k8#k8%)k4k>#k>1%1k>#k>k4'k2%%k0k2#k2k4#k4%)k0k4#k4'%)k4#k4k0%k0k4#k4)%+-#-%%+k.%k.%%k,k.#k.k8#k8)%-k@#k2%#k@k2%k0k2#k2k&%%+#k2%%+)#k0k2#k2k<#k<+%5kF#k6k8#k8%#kFk6)k4%%%/#k2k4#k4k6#k6%%/-#k4%%k2k4#k4%%%/#/-#k2k4#k4%%k2k4#k4k6#k6%/%k2#k23%%k4#k2k0#k4k2%%k4#k4k2%%k2%%k4#k2k0#k4k2%%k4#k4k2%)k2%%k4#k2k<#k4k2#k<-%j~k2%%k2#k2k,%)k2#k2k0%%k4#)+#+%#k2k8#k4k2#k8)')k6#k2k,#k6k2%k2+'%k2#k2k0%'k4#k4k0%k*k0#k0k4#k4/%/k4#k4k0%%9#97%%9#97%%9#97%%9#97%k(7%%7#7k(%%7#75%%7#75%75%%=#=;%%=#=;%%;%%=#;9#=;%%;%;9#jpjt#jtjx#jx;%%=#;jt#=;#jtjp%%;%%=#;9#=;%%;%%=#;9#=;'%;%%;#;9%%=#;9#=;)j`9%9jb#jbj['%7%%9#75#971jIjO#jOjU#jU-%-jU#jQjK#jUjQ+jK'%'jS#jSjK%jGjK#jKjS#jS'%/j^#j^jO%jO%%%-#jMjO#jO%%-+#jMjO#jOjY#jY-%%3#1jb#31#jQjS#jS%#jbjQ%jQjS#jS%)%-#jO%%-+#jMjO#jOjY#jY-%%5#3j`#53#jSjU#jU%#j`jS+jO%%jMjO#jOjQ#jQ%%jO%%jMjO#jOjQ#jQ%)%jO#-/#/%#jMjW#jOjM#jW-%%jM#-%%+-#-jU#jMjK#jUjM%%jM#jM3%%jO#jMjK#jOjM)%jK%%jM#jKjI#jMjK%)jK%%jK#jK-%j=jK#jKjI%%jK#jKjE%)jQ#jKjI#jQjK%%jM#jK)#jMjK%jAjK%'jK%jEjK#jKjQ#jQ)%%jK#jKjG%'jK#jKjI%jKjO#jO'%'jO#jKjG#jOjK%jK'%'jK%jGjK#jK'%)jU#jMjG#jUjM%jGjM#jMjU#jU)%%+#)jO#+)#jOjQ#jQ%'jOjY#jY)%%jU#jSjI#jUjS%'jS%jSj`#j`'%+jl#j[jO#jlj[%%+#j[%%+)#jYj[#j[jj#jj+%%3#1jr#31#jdjf#jf%#jrjd)jb%%j`jb#jbjl#jl-%%5#3jt#53#jdjf#jf%#jtjd%jdjf#jf%)jb%%%-#j`jb#jb%%-+#j`jb#jbjj#jj-%%1#/jl#1/#jdjf#jf%#jljd+j`%%j^j`#j`jb#jb%)%j`#j^-#j`j^%%j^%+j^#j^j[%%j^#j^1%%j`#j^j[#j`j^%jSj^%%j^#j^jU%%j`#j^j[#j`j^%)j^%%j`#j^-#j`j^%jOj^%%j^#j^jW%)jd#j^j[#jdj^%%j^#j^)%jSj^#j^j[%'j^%jWj^#j^)%%jb#j`jY#jbj`%'j`%jWj`#j`'%'jj#jbj[#jjjb%j[jb#jbjj#jj'%)jn#jnjf%jfjn#jn)%%-#+jp#-+#jhjj#jj%#jpjh'%+#jh%%+)#jfjh#jhjl#jl+%-jp#jpjh'%-%-+#jdjl#jl-%%1#/jr#1/#jfjh#jh%#jrjf%%/%/-%%/%%/#/-#jb%%/-#j`jb#jbjj#jj/%%5#3jr#53#jrjf%%5#53)%1%%1#1/#j^%%1/#j[j^#j^jh#jh1%%3#1jn#31#jbjd#jd%#jnjb%%3#31+%-%-+#jYjd#jd-%3jj#jjj`+jY%%%+#jWjY#jY%%%-#+)#-+#jWjY#jYj[#j[%%jY%%jWjY+%jS#jS-%%jU#jSjQ#jUjS%+jS%%jU#jSjd#jUjS#jd1%%jS%jIjS#jSjQ%%jW#jUjK#jWjU%%jU%)jU#jUjS%%jW#jUj^#jWjU#j^-'%jW#jUjO#jWjU%)jU%%+#+)%jS)%)j[#jUjO#j[jU%%jU#jU+%jMjU#jUjS%%)#)jU%)'%jMjS#jSjY#jY)%%-#+jU#-+#jUjO'%+#jS%%+)#jQjS#jSjW#jW+%%-#+j[#-+#jSjM#j[jS'%+%+)#jOjW#jW+%+j[#j[jS)jOjW#jW'%+jb#jbjS%%+#jS%%+)#jQjS#jSj`#j`+%/jh#jYj[#j[%#jhjY)%+#jW%%+)#jUjW#jWjb#jb+%%1#/jh#1/#j[j^#j^%#jhj[)%-#jY%%-+#jWjY#jYjb#jb-%%1#/jd#1/#j[j^#j^%#jdj[)%-%%-#-+#jW%%%/#-+#/-#jUjW#jWjY#jY%%%/#/-1%/#/-%%-%-+%%jE#jE3%%jG#jEjC#jGjE%%jE%%jG#jEjC#jGjE%%jE%%jG#jEjC#jGjE%)jE%%jE#jE+%j5jE#jEjC%%)#)jI#jIj?%)'%j=jG#jGjO#jO+%%jK#jIjC#jKjI%)jI%%+#+)%jG)%)jQ#jIjC#jQjI%%)%)'#jAjG#jGjO#jO)%)jS#jSjK'jIjQ#jQ'%+jY#jYjM%%+#jM%%+)#jKjM#jMjW#jW+%%-#+jb#-+#jQjS#jS%#jbjQ'%+%+)#jOj^#j^+%%3#1jh#31#jhjY)%/#jU%%/-#jSjU#jUjb#jb/%%3#1jf#31#jYj[#j[%#jfjY%%3#31#jYj[#j[%+%-#jU%%-+#jSjU#jUj[#j[-%%1#/j^#1/#j^jW+%+#jQ%%%-#+)#-+#jOjQ#jQjS#jS%/%5#53%%jG#jG3%%jI#jGjE#jIjG%%jG%%jI#jGjE#jIjG%%-#-jG%-+%%/#/-%%jC#jC-%j7jC#jCjA%%jK#jIj=#jKjI%)jI%%jI#jI+%j9jI#jIjG%%)#)jM#jMjC%)'%jAjK#jKjU#jU)%%+#+jQ#jQjG%+)%%+#jO%%+)#jMjO#jOjW#jW+%%+#+jS#jSjI%+)%%+%+)#jOj^#j^+%%1#/jh#1/#jYjK#jhjY)%-#jU%%-+#jSjU#jUjb#jb-%%5#3jh#53#j[j^#j^%#jhj[)%1%%1#1/#jW%%%3#1/#31#jUjW#jWjY#jY%%%1#jW%%%3#1/#31#jUjW#jWjY#jY%%%3#31)%/%%1#/-#1/%%1#1/-%)%%+#)'#+)-%1#1/%%1#1/%%/%%/#/-%/-%%5#53%%j-#j-3%%j/#j-j+#j/j-%%j-%%j/#j-j+#j/j-%%-#-j-%-+%%/#/-%%/#/-%dj'#j'j1#j1-%%-#-j7#j-j##j7j-%-+%%-%%/#-+#/-%j'-%%/#-j-#/-)%+%+)#dj'#j'j1#j1+%%3#1j7#31#j-j##j7j-'%1%%1#1/#j)%%1/#j'j)#j)j1#j11%%3#1j1#31#j)j+#j+%#j1j)%%3#31#j)j+#j+%%%3#31)%/%%1#/-#1/#j#%%%/#hj#%%1#/-#1/3%/#/-%%/#/-%%-%%-#-+%-+%%/#/-%%-%%/#-+#/-%%-%-+%%-%%/#-+#/-%%-%%/#-+#/-'%-%%-#-+%%/#-+#/-%%/#/-)%+%+)"},trunk:{n:2053,t:11868,s:.0025249,o:[-1.3649,-.2129,-1.419],p:["q<7jt9k?Mj?Sj>+j@-k(AkO)j~Kjghbjij-j%kKkkkKjGj-jshdj]d`k+kg7l.l'5khj-jCOkIYj#jNOUjTj#j7Wk~l5l*kk?kb[jKUj_SppIjj9tHSjEUp#[jCMtZEk_ogS[splIl0=k.SkfGjMbjcfW21oiWk(+s[j+hnbOks5tD;kqAjthfjWj7j=`sllMMj=j?hj^j'j'rqlOMj?jGOoK7ksbj;j/n$j1j3j1jAbmUYj?SjNCjRdj/j;j;j-k_UjMbrgMjn^j?jCj/j1Wk.Itej)[kwMj;j?j9Sl55uOOj7ma9ku[jAj9tkQj+ouKj?j=[tHGjIKo,^j7drij+`ljj#jEYpX`j?QjzWjAj1nkj%hjCj3j9dmGKjAj)jAYlRj%OjD=6-*'sfj;j5Qn/Oj/nj[j7j;fzmfjGj#mch`o&U^jvdQzZj'jGMl+IjESrx?yMfWk}9t[t{tK9tZ9r1Wj1sj7q([j?SsGAj+oqfj#qxj1j)nMj3UqUj#jCUkkhfoU[j;j'jlKj^AoEWj;j1jU^j7ncWj;j5jGhj+nTUj;j?j-j1j%nLMjAj7j?j)dmWhj5jAj+`mAQj7jAj-YlVhjEj/SlPdjEj7IlLbjMOkW^j?juYj;jkSj7jeQj/j]Qj)jTQfjLSYj@QQt@k2ffmZCr)?yxUl+bdjvErxO[zNShk.Oj?jAMsqIyU^j;j5j;j+td?xLWj5j=j#tj;vTj)j#tCtgUse3sO3rrr{5q$Yfr,pYj/Kqjoa=j5psoXYSpeoVAovoR;ofMn|9ojj%n`oKjCSmgoAj7dmZo9j3j#ltWo+j/j%kwYj-o%j+j)kqWj1n{j%j/kiYj/nuhj5k]`j-nmbj9kRdj+ne[j?kHhj)n]WjCk<j%j)nTMjMk,j1j#mljAj#j'jI^mWj1j%j5jCQmGj'j#j9jCIm=[j/j;jCGlHUjCjCGl@=jQjGAkEY[tgj;j1j'lfErlyGbjlj%j/j;j3[rx5yEWWm2;t#+xNMx=wb^YvQveWj)u4uYb^s{/tJUsRs)9rSr_7r#5rB5q_qn5pzGqS1ptKq;pdMq1p#dEq+o}hpeo{fpaoyfp_ouhpZosfpToohpPoihpHo_j#p@oVj%p6oJj)p.o@j/p*-o(j9ozntj?oln`j=oYnOj5oEbmej-o)`mRj-nsd^l%Oj1mlfj1jQj%`mGfh^sA3m(Ass;xZ`j9j7jAOt-GxiUjG^v)SUxZ^wVMxDWOvvIwKAvdEvT?u.Ct}Ss{CtTIsTOt>Ir^;r_r)r$qmqd;q@q`Cq6qWGq,&qKIpz7qYMppAqYOpbq1SpWq)Up`EqSUpOSqQUpKUqSYpEWqU[pE^qbbpO`qvj'p[j#Wrmj;Mp+[j'rmd^p'[jEYsO/j9ooj'j9jAIsndoTj=j7jA[sbMoBjQj'jAj/sfCoFj)jbj%j#sOO[nYWoOj#lSj)?m=^j7j/j%pNCtGuvj#St~CwW[j9Su6OWxJ^`vlExDO^vfw+Gv3;va;v+5v$uJu1tW;t]+s<Qsbs(GsGrz?s;rlrirdrcr^rXrWrPr-?r@r?(r0r/r(r)4qjqo%qjqg-qjq_3qjqVGq|qZGr$rQ?rkrYKr{sNCs`Os_?tJbt5Ut8p-dSkodWu++ouKjUj1j5j5fuMCom-l5Qj3jESuSUm{EnQj%[tXbj3j9j-olsst$tEj'j9`wSGuqYfw[=v/OYwdvW;vmuPGud;tvEuQAswKtZCsiItL=rnSs7rYQs)rUErwr?r:r-r&qqqhqVqOqFq=q<#q/1p~q-1p|q)1p~3q;3pr;q91pn;q5)pt=qKqD/r@GrGs#IrvCtXW`swKvHOj7`tnOwW[j;j9^tnSxqj+j;j/j+pbj)blhOyxj1j=Qjx;p#Kjl^l[IzeGm&3osAl'^Yk0Iu~bdm0Emi[j?j-teSj=j;Wp)YSwWt-Sjpj%j-x2t^^j1jGj)xe9wmIxN5vpQwYv-KvLu4?uE-tWtBsi7sfs4r}rA=rNr+9r>qkqjq<Kqbq6=qOq0;qGq*=qA%p|?q=%q(5q9%pppmpjpeppAq+p`Mq/pbMqC-pnUqdq8bra?qmj)sAr[j/StwGs2OjKUv_At#Ajxf[xXIt[j)Wk(dbytMlnj#j)oNj=hhk(f`{^Mdj|j%`jnhQn5=j1j^ffk&hU|TQj=jA`l#Mj'mwYSk{^dk(S|aIjC^moj%fj#k$`dmq[jCj+t&j7j5Up)YSwYErjj/^jdj-j`Eyd=suhj9Yk0`OydAw0bWxwvjM`wnvO=vVtMj%Uu[/syj%tNrp`fszrEhrs7q.Oj%rN+pvj%Ur<'pd[qC'pbWq=)pUpZ+pMpR+pGpN+pCp<p)5p4o&UWp*nzQ[o|nrQ[olWn+Q^ovfn%S^pDGhn)S^pPOnpWbqIUbnzYhqhSkm7m*^j%rs^j#k*W`lz^j'j`MubYdkyfj'lj`j#jbj'dw[Ubl%[j;j/l^``j|WjC`xyWl-Yj3jAj-lWbUkydjAbzg;l|Ok}QlWj79l|dj?b{jlAKmmfj?j=dn^djAW|LOjKdnrOjGj/boqj#YrVGoOSj9^px=l|djMKyhIs(IjIj9j5jEj3Sz$sw1j[j7j?hx0t3jGjKSvkEsVjCj+uhGsJj?YuEOj%qw1r_j/Upv;rJbhpGqdMj;mo5jz9pqj9mX^j/p(j9mFhj+ozjC9lxj'j%orj5Gltj)fojj/Ok0'jrj+`obj)Yk&1jnj)[oYj#bjrGjdj'WoQfhjhYjWj+MoI`j)jbj)jAWn][j/jYj#jIm~Uj5jOj%jImxMj;jGj+jGm9j+j?j1jEmvOjEj+j=jCmzYj;j;j3jAnqUj5j;j;j3j?o%fj7j5jAj3j9p&fjC[jfj-j5j/pwbjAhkgj%j7j'qnbj?j9Uk}fj7hrmhj=jAYlv`j9ds`YjAj;dmyYj;^s^`jAj3Sn5Uj=QsCOjAWj%[j7j9j1j?bmoMsY7l%9j|5nlsQsq/sSSrv3sM[hqu7rXj'Op|;rB[^nzWjEEqAMjf5l+^j5j-oxj+dkej#j9`oYfjEj'j;j9j/YoAWjCj-j/jf/n<QjAj1j%lR=jOj5hkzj5j5j%krj5j#j/klfjEbkh`jWOk`Yjh9kQQjt)kGG@94/,)&%ncjEj-^jpGjlbWk*WYsSWjUj1j1j?jGGm&;rcj'j7j7j;jAmXIr_[j3j3j=j9mPbqdYj)jAj9lIfj5pcIjGjGGjvbj?fonj/j?j)j9jAj3WoMfj7j3j?bmS9jrdhjTWWpajAQnjIjvKrebfn%?lWlyAkedlkYj;j1j)lXSj?j1^lBMj;YjN=,GjlQkl^j9j#k^^j3dkIUW8f[jP[W","j=N#K1W(Pj7#j@JF^?I?@j/%4k#6Sj%#jK7Df/0k^45[)MU$#jA?@Hj53(lN*)O>3[U#j=?@j'Q8>j5&m`D)Oj/<,IB''Tj[DIJ+$j^$jAE$DSM$$h'4nH%BXOMhL=3>-Jj|P1A&(7D(AHjG$-(&#</(jM###+>j7Q:&'%j;;B*,'j1G6FjK&pw'%(##I>6'jALI'&*CBD9?jO$N:M*>I&?RjzH$<&;'A8j-##KH$)Bj-E+IL#00jU&#5-0LjA=(K6@1#SA3$*+$QI+24&j^$Fj^#j7%b#u~&E76>'#%)3+S;0$%#%J/,+EGA?2=5J>.IFj?%(S>9j5;RjM?5*<j/%CD-Bj'OEJ#)j7*;88.j`#0?()8j?#$#=D9JjS####$'j5%$#%$%j7##%#&%h?(%#$%j7##%&%UE+#$%j7#%$#j9##%>jQ#%BjW##j7%#j7##j7%#j7##j9##j7%$h$4~#=_HGKBDICj+=_;;+FLEI=IEj2G%/@;#bC3:)%$#W9?.#&Bj=?%%UAKPjC=2YCE*<j9(/JjYGL+j7#$>jU%$j9##j=CNHjf##j9*=4j9$#%j7##GBj5$#CB#j9#####j7#####j9#####j9$##%#j7#$%##j9$####`C$%##j9%3>-$j9$'$%$j9&'$%#QE/$%$j7'&%#US2/LjK4-~#Ck$7/8$#j;&N(;E&:5?EMEj0%$IfC&^W;N^E?@d;;%Pj7=$j7A>j7%3PjU#'j5#C>OE-#j7%$j93:<jY#%j7$'j5#%j7$'j5#%j7#$j;$%j9$#j9#$j;$&j=#&j-O@#j9$)j5$)j5$'j/94%j9$##f=7%B1j9&+#@,j-8?/~#D=#$D*#j7.1)D4Q$j)=.B(GI`$#$UIE@#^E#BjMQ*@jAAH%j9$,BjEA3PjU&j=$j1=4j9#$j;#=@j;#$%j9#%<jO#$j;#$j9#$Ad$%#j7###j9###j7#'$j7#'&j7%%$Ab'EJ%&j?&#$%*=CQ(&'#%MY(.-%$$j=#,3'((j9%&#F5&j#MGP@jS/C&]j1C;F,~#D5F*j^D&$Aj9@(D1CC[$#+<j+C##j9#A>j#=&BjW%j7;Nj;Q'@j3$%j7$BjY%j7#j9#j7%j7GBj5&Dj^%j7&Ad##j9$#j9##j7#$j;JAjC&AdJAj?@Qb90S17?CKI'+L+GQ?<%DM&($SC-J$9C.AOY5g,+0j?KCT,~#Dt%j90=#/j18<A#j=>bHJj^'BjSA>j1=6@jW#5:j=#+8j3=/:j=$'j7&@jY#j9$j;&j;&j=$j9?PjQEJj7##j9#(=j####j9###j9BE$j9JGjfF$j1#@QjC@'2OjIH(#0O`#%$=LMf%%'#-&-NOh'D2SAD#DY:E9#'K,F-W;j*=j5f((c*GIDO?7<2*-0~#DU/E46)j+<+6C+jE:/Hj`<GNjU+LjY?Pj'Q.j9=PjK%j79:j;(Hjf%j5;:j9%$j9##j7%$jAEL#j7#-<j5=(j7#j9(=j###j9##jQP9$j9#&jbN+.j?'4Cj/NK&*Ij5P9#F=Gj=D#+Ej&;Cf%I.&:C(5j(=Aj=B+I8PA&?(>-8G=j(?Gd'*'@,I$',D5G?j$;Y=-6+)Y#*>@#IABh0&,'-0~#D[DK'K8X&`j3<*.0&j7BRjQFj-@FjYMLFj[$HjbK#Xj'O0/j-522jG(+j=E.F+j7#(&Fjf#&'j7%*Bj`#$j;#$j9##j'=*j9KDj1KD(j9$%$j9###j5=:##j9####jYB>=##j9$%##jdD>7##j5#=#:##jE>:j#B#%#$=#j3D>O&#%###$?j;H@d>%#%##:?*AU<j+BD9)###8?*?j%POF&C'*F9?,Ah1P;?&(*>?(C9O/L.K*%<#'.j7%~#D94L.G#GH2K^@M/1<,9<<j`FI$$)@jS%$1@jKAF%)j3%&22j5C;&>jG&=BDjd#&'j%=.S$4VjU&%*+j9#$%%j5)GL%#j7#####j9$%K#L%#j7#######j9$%#$%##j7#####+<jK###&):jM###$'j7###$%WE'%$%j7##$'jWB&#%%j7###$'jbF($%$%j7#&#)&'jK>+@?%$'jG<+%$%$%jM@+&DI#$%jK<))@;%$%jIB/%%$%&%j;#$*H)+)/d;$6~#C@2(?@%&4=^?J&+#Aj=*Ab?:#d;72#j9&C<$UC+K0@JjACI$#B#'j3%&%$)$j7'0G6#,Hjb'*-(N#jf#$'$j%=*%$j9#%$j9)%*j9$%$j9###j9$#%j7#F#j^$j9#j7#j9#[#~#9iNbG&#F0D+OIE[D4&-/<3#j?$&&''&$YG%%$%##QE1&#7<+^E$#E2<+#j9#&'&):2j^%&)&@j7%=+([3,q|2I#J2Cj'7,`J(j9$EBj9$-0)j7'$*DjGC0DjA$nHHTAjI#78j;%#Bj1%(kl4GK-.","SP$Q%@%=#%;C(&8=FC&%E`$'#&,<C;,5h%$%%EJ2SD>;K$2+9-$C1,%%&%HC'(%A#%j?F#OcA*#E>+?DCJO*%F$#B,EIF4Q'$3j7%L'#LK'%9F'FK##G$,74N+)'Bd&8C&*#<HW%$=J#>Y(#:D=^0#(6772)j3V$C$5&>-89H$O21=HDj1D=02R?6,70K%M8><*%&'CSB@<93173<H:-^)'*6D#4GU$&JB%9,AI&e$Y475<4S81.(9(,/&+$W)71&<L(A+&>U0$;*H2,3.j#DLj%*)1(N@&IHj/$)JDE$##(D&'EAT0/;A1TF;?56J%O9+6D(03>SA@$:6C%O%>$:>[(E<#>>d(=6$J:j'*9,(J6j%.1*P0j'0/&V*j%2$P#j#4*L)d2.J5S:F+CD'CB'AB+;@13<7)45%03Q$$#(DS>/D??;+FAHFY@<(/S%HIPW><&7&GPf4,247Dj)*J/M@.#'@;GBJ#G#05CFHS7@>f'N0^N&Wa>WIVFK%F&I+<2E3:8,=G8>03?=8@27;?6B45=A6B43;C2B6-?C0B4#EE0B4(IE.D20U3NPG2b/>]O@h-6cM@f+#j,K>b&eK>`#J=<M6C@b1'>QR3,U)D.*+@G@(MCj0'j-L4?2'&BE?@<ACB<=#C>&#DE?P5#MP'QPLC[FTY0Ff@L-j%JH/=B/7>/3:/18/-81+81+81+83):1->11#@13<11:7%4=<<=A)Z5C5V2#?C*B+$?7''4(;%j/DLQJ+35(>0OJ;M-j2MMeSBOj(IGLOcC'EL$DE(>9M&NEA&B(%#&'&(HO)RM)P3A%PCUFNY?FNM'LM%JW7@HEC:F=C6D7E8B1G6D%O0F*S74R4+G?/_4#A97/HJ%;';;8V19($G#]A9&639_E?$0$5VDh5>88C(%*)%E/G+H3Q<Ae3S5j*IIj*IGBEj,CUN*OiA8C*C<()(#'$F?+4O<)IN$%&)*-,-P=72O<'&*JS1aS5cQ7aM?V9K>2-FAE@),#9V?#M42ED98&<U3]G$]I)HACj(C1Pj322-3H/&-3.368$/2jE#&%#73a=F9QBKj.KON&=6?<'GL@3Q#>@O0>.GA:#'DA.BO./2123.-##)$'IJ,SH4S:CcQ<KcS>MHC]U8NMOD(7P;#CBNO#O8T4Q#GD<,$E$C:$5<:M**#E$++PB=OD$*C3%,F-IP(B%?'%OR#?<27FU0#39$)U-E6.%.4?6>W-<&GBDG$%$#%##$#%$%#$##09,+KR##O@.Ia;CeE;cUG>_CQ>V3A)*'&%PO'RO'PM#)LG1F9#?>#I,P3%O)@L5%I+#@FYD59+&<FAPG'=B'97$:HYJL-C'>[3%X>7I;$<J^T:CEeCG)X:=G=$>C:,7]51C0>>/A7<:90<'%*jdC4J2K(<[,:G'F)MJ9FDj+:>5MFD?+>9O4<##ED#E6L?5>5E(J>/U,T2/S0L'UF8+U0HU,LW,NK')KH#G$V5G,XAC,XM;$,XAG&.X0YA&0T$[-.L@OK#,H0S1#$*F*C=#.$).D>$7G?*>+30H4'&/IA*6F?=8L*)'*OA%BH2SA8T'+#*G%)B4AO4]-)#*G'#&[D-F@+#,G%%#DK@'.&-0%#jv>)E>R%75FA@Yi37$+.4IIL.E@4C(&/@CCJ0&&UT,&$SA4B#K-NF1E5:H9;I&D(85G#.N5?*<0AK<08*1Y>46&-['%B<2#-W''>F.'+U)#8N()+Q1*2V$+)O9..c/+MA@'])OEH/_'OIL3]OKP5]%YEX9X#KGR=]+&GERAT-2;OREN)&.=EPGH/%2-ENGF11:.1CLG>-524'ALI69/0<&?JI0M*H2%;HC29$4k$D%#'A$#@AFK%)&F&%B??%R2G=%R.K?4V,-Y9#DV%EY(#,(D3K8%:&>-O0OXF)0-K@^V>#'KBYP4E@WJ7FQ@5HA*/:3$+4%)'*,)+$2%-',),'(%&%jS%/F$%'b5,LFM5=]%0+W.N+E&7D*SNH/=Q@.EJJ/`.,?0F8C1'G04@23+&b@V&(/%,bL<%+(I@.96jS3BC$DA8-,6M'JY9BJd'2P*M(B,%;2,-*j9IUDPS1@@1(.(%&jE32*-,"],c:["jS#0$3%0&/$)&,$3#0&1((/&&-01((/&$'%&%&%%*'+#*#/$&$%#&)#&$#)*$1%.&1&0#)'&'+(.''%(%%('%#(+)*()+$*/$(-$2''#%+(2%1$,%%&1%,,'+%,#&/-.,)),#$1)**%$&1+,+,,1+,-,*5&03&23%,')$,-(,3#2%%3#&.&)(1)2$3%%$2#%&$-))&0+*#-%'#4#/0++%.&#1$.3**/((1#,(3#01%2-)21'&',+'&%##6)/#'&2'&/+#8)-#)*.%&'3$%*)&$#+,*3%$&$''(#%$%'0)+()4#5#*+&0'1#*,#-+#&0%$3(+$0#-,5,+$0%/23'&0'-21)(.++41'&0+-63*(-)43.&1'2101%21./#,-,/&.)-$*-#*+#*-&&+&$+*'%*)%*./+#&)&%4%/$(()'%%.)+&&($+#'%'&*(#)'+$(,#)%#($-,#1$*'+0'&/'**3#(&,5&&$-&&*1*(5$.&7*&/0(-+0(/).(3%#0$%%+'0$%%+'.&'#+'.&'%)',(%')),*%)%+**$-#-(.$1('(/23.'(/492)*1470).5250$3450$365./21.'/%2(%%%1%$**$#%#''*$##/'25%&27&,(3,(%$)('(%)*%/$.%34%3%6%1%0/#.$1$*&3,(5,*5,(5,*5*,5*,5*,5*,5,(3,(1*#(1*(1*(1*(1$*&1,$$1.#$%&3(&&)$-$2+)(%+#2-(+'#%(.-(''#0-)$#()'#$,+)$,))$4'-*(++,(-)**$)&'$#&'%(''*+()*'%',#+%,#/.#/.'/$0#3$.$3#0$3%0&1)2$/+2$-)#0('%1&&,%#1',-4#%++(%.&+)'&#**5%%&&&*5%$$&&&#/$0#+()'%,%/&'$#*/$&$&&1%#*$&/%($(/&(+%#&'%$##$%%#2++0/#(+#*+*+('$%,+#%&%%&'&#$'$&)$&+((1.(-())2%+0/#,'%$#$$#$))#*$'$$+/,(%*'-*-%4##%#)#-&0#%+)'4-.%$)+'%2&7##6#9$$23$0%+*&-+,(#+'*'+$&,+%(1*%+.##$#$#&'&%##$#'&#)(#)-0&)/0&'/2%$/,#%)(#)($#-&(##/$($$%+$$%#&%'$%)#2)&)%##'%#((/2#+%#%+&(+2#$%%-%,)&$&$%#)$('%$#%%#()%&(#'/($&+&($)'*&%%#$%#%&)#(+*)).1)610-+4-%./$*-$()#%,))#0')&'&)',')*%+*$#-*&/(#*3(,1&%#0++*)#0'1&&)$.+)%$$#&+$*&/%###$(#$''##,*+&1&'%#$&$$%'%%&2+')&'%$$$#%%$0)$%$'%'$$#(#$'$#%&&5,,%'&5&.1(*&'$3&.#'+$,%-&*3,/&%$*1(0-+&03#'2$3()0++.-2+$-6/$-0'-.'+,%)(+#&'4-#+4+%-6+#/(0+#/*,)#+'*,)#+'4)%)%#2)%+%6$')#/##,(()'#)'%$#(*&''#')%#$$%$,(')$)'%##&%%&,()'$-%#$$%%#4$)/,/#$%()#0/2+$/##$$%%#014)#/$#&%*&*#'(+$##1$.&3+0($%10&1+.(-.-/,%$.-/$&21)%&,%*50()(9,./-&4#%3&%2#+1(2#--&0-,+-&2/,+-&0-,%#)/(0+,'%'/(.)*#+#/&0'&$-#-&.%#$+,/,%%*1#*#).3$*#).3.%+05&*')25&,%-25%&.%-25%&0%/27#$&*%+27&%#$()25&#%%#()45$&#'%&'43'&*''$'43%$()%&'43%#$#0#($)%()%$%(%$#)#%$&$/&#($3&&*)1*&('$+-,.)%&$#/+*%0%$1),)052#/',+470)%&+69.%+67*+45()4/%)0+'%,%+#*#)#$$%%##%$%$%$#4&$#-#&5#8''&$$#)$#/(#*$%)&#+#.#%-&&')0'1*($'-*-&(/.(+-%**5.,-+%(.70*7#.1,#-(2$#9&4'$#$1+.'+6'+-.*#/+.,%/+.(3&%(.%5,,'1**#3*(%&#'&#","j9#,-#$$'$#'%&%$##%###%$####$#%$&+$$'*(/((-$&&)#$-$&)$*(12+&$)%&$)$0-3$#&(&,//#($,&/+0$%'$$$+$(-$(+#21+#.)&0#9%4'&&/',*%5'8%&-+,*)/4)(-)(*%#&/)*+,*/)*+**3$01$01#*%/%4-(*/#.#%1%&.$'&-)0$7$#$0#%$$-/&&.+*#1)&$2#-,)-#.&#/#.1((-((/%,&1$.1%0+'./%$%*)'$###+&(%%&0'&/)#)&(#'*,%$'/##%&$&%+,(/%$$&')#(+#('0)+*+4%1%*+(,%/%*,%+)%&0%$1&+&.%+,3,-$0%-03%$0'-21'&.)-4/)(.++2/((-)2/,$-)210/%././#,-,-$.)+#*+#*-$(+$&+(#)*''*)%*3&&$&)$#-$,&&()'%%1&*($($+#'-($*(#+)'$(,#/'*($-,#/#*').'&-),(3$($*3&&$-&&(/*(5$.&5(&-.(-+0&-).&/%#.$%%+%.$'#+%,&'#+%,&'%)',(%')'**%)%+**#+#+(,#/(%&-01,'(/25.'*1250),323.$123.$123.-0/5$*$0&#A%0#$*($#'=#&:#$#;$85#&05&*(1*(%$)('&%'(%-$,#10#1'4#1%0-%.$1$*&3,(3,&3,(3**3**3(,3(,3*(1*(1*(1,#&1,&1,&/((/#*&/*$$/,#$%&1&&&)$+$0+'1$($0-5,&%#&.-3(*#.+''&()'$#,+'#,)'$2'-*(+)*&))(*#'&'$#$%%&%'()()(%%'*#)%*#-,#-,%-#.#/#.#/%0#/'0$/'.&-+0$++#0&%%/&$,%#1%*+2#%+)&%.&+')&$((1%%&$&(1%#&$&&#/&,$+&''#*%/$#$%&)$&#&#+%#($&/#&$(/&(+%$$'#$#%&%%#0+).-%()#*+()&'$#*+#%&#%$'&#$%#&)$(+&(/,(+&))2%+.-$*'%$#$$##')#*$'$$+-*(%(%-*-%2####)#-(,##+''2-(&)$))#,#/#$,%-$$,-$,#+*$+)*(#+%(')#(*+#&/*%+,##$#$#&'&%##$#'&#)&$)+.$'-.$%/0##-,#%)(#)($#-&&$#/$($$%+&#%#&%%#%'#0)&)##%'%#((-0#+%##+&&+2#$%%-#*)&$&$%%'$&%%$#/*#()#+0$'-&)&#&)&&%%,%%$$%#%$'#(+*)',/)410-+4-#,-#*+#()#%,))$.')&'&)',%+*#+*##+(&/(#*1&,1&##,)+*)#.%/$&'#.+'%$#$$)#*&/####$&#$'%%#,()&1&%%##&&##)%#&.'))('%#$&%%#$.'#%$'%%#&#&#$'$#9#(&,*#'&7%*#(($%#3#4#'5.,%5.*3,/&##*/&0-+&01#'0$3()0+),+0+$+2-$+.'+,%+*%)()%()4-#+4+#-4+#-(,)#-(,)#)'(,)#+%2)%)%#2)%)%4#%)#-##*(&''#''%##(*&''#')##$$%$*(')$)%%##&'#$,()'$-###&%%#2$)-*-###&'#.-0+$-###&%%#./0'#-#$$%#+##'(6$##3)'(*).(##3-&0-.(9*(-,/(*'+#&0/)#$,%(30&'&5*,+-&0##3&%0#)/&0#+-&0-,+-&0-*)-&0-*##)-&0+*%%'-&.)*%'%-&.'&#+#+&,%#$+,/,%%*1#*#',3$*#).3.%+03&(%+23&*%+05#$.%+05#&,#-05##((%+25$#%$()25(#'%$&'23$&#)%('23%&(''$%23%&&'%$%0/'#&%.)-%)#,-'@%9#$&-:9$,$/&((&3(,()/((('$++*,'%&$#/)*%.%#/'*'.30#/%*)25.'%$+45,%+45*+43&)4/%'.)'%*%)#(#'%&$%'$%#######23'%+$4)$&+)<%9#)$4'%+0-')&4++,#%-(2/+0#-(.#+-0+&(-,&++#(*3,*+)'(.5.(5#./*#+(,3'&&$$,+1,',))4)'+,*+%+,*))),(1$%(&%+**%1**#3*(%&#'&#","^#*%)#(#'$'#(#)#(#'$$)$$'()&$)$$'$##$$'&#)$&#)#&'#$#%$&'()&$)%&&+$*%)%$#%&*)'%&#&$''&$%'&$%'$&+$&)#,''%&'$,#/#,%#$+%((#+'.%$))((''*%$))(&##$+'()*&+'()(&-$*+$*-#(%)#,)$(+#*#%-#$*$%$+',$/##$*$'&#))#$*'&#+%#$,#)(')#*$#+#*-(&+&&+%*$-$*+%,)',-%$#&'%$%$%(%%#%$,%$+'#(%#%%&*%$%+##$%$$#)((-##$$%'$$%#$',')().#-%()&*')%((#)'%&*%$-&)$*#)(-()$*#+,-%$*%),+'$,)).+'&*)',+&&)',+($+%,+*+%,-*+#*+*+$*')#()#()#&'#&)&#'&%%('%(#'%$$'$%&#%$&&'%%##%#&$$$)$'%%&&&#'''$&(#)%$(#)(#+#(''*%$)'(&-$$$(-$$$)$&&-(&/$*$/&$)*&))*&)'*$+%#*$%#)%*$%#)%*$%#)%(&%%'%(&%%''((%'#)((#)#)&($+$%&+,-*%&+,/*%(-,/,'(-,/,#-./,#+,-*+,+%#%#,$#-#%#$&&$#%+##*$##/#./#$,/$(&-(&##'&%$#'&#+$(#-,#-%.#+%,+#($-$($-(&/*&/((/(&-(&-&(-&(-&(-(&-(&-(#&-(&-(&-(&+#&&+(#$-*#$%$+$$&'#'#,''%#%$*)%##%#$*)%#$%,)'##()%$#(''#(%'#.''&&')(&)'(&#%$%##$%#$#'&'&'&%#%&#'%(#)(#)(%)#*#+#*#+#*#+%*$+%*$+',$))#,$%%)$$(%#+%(),##)'&%*$'''$$&&-%#$$$(/##$$$$$+$*#'$'%#(%+$###&)#&#$$+##&$$+#&#&+&$'%$#%#$%#$#%#,)'*)%&'#&'&'$%$%('#%&%##%&##%#&'$$'$&+(&)&'',#)*)#(%%$#$###%'#&$%$#'+(&%&%)(+#,####'#)$*##)%%,)(#%#)%#*$/#$*#-#$*+$*%'&$)'(&#''(''#&()#$+(%'($###$%&%$%#$##%$#'&#')*$%+,#%)*##)(#%'&#%&##)$&##+$&#$#)$##%&%%$%'#,'&)###%%#&$),#'%#%'$&).%$%#)%('$$$$%#%#&%%$#'#$$'##(#')&%$%$$$%%$&#%$#%##$'#&'&''*+'.+*)).)#(+$(+$&'#%(''$*%'$%$'%(%'(%'&##'&$+&#&+&(-&%#*')('#*%+$$'$*)%%#$#$'#($+####$$#$%'##(('$-&'###$$$%%%#$,'''&'##$$#%%$*%###%%%#$#&#####)#&)((#%$/#*)&&$%$-#,#%+&(#-&(-(+$##(+$,))&*-#%,#-&',)'('*'#',)#'*''(%'&#'&)#&'.)#).'%).'%)&*'%)&*'%'%&('#'%,%%'%#,%%)#.#%'#)##(&$%'$''###&($%'#%'###$%$(&'%#'%###$%#$(&'%#)###$%##,$'+()###&'#*+,'#)###$%##*+,'#)##&%$#$#%&&###-#$&''*&##-$$#)*&-*%+('$(')#&*+'#$(#&/,$%$/(())$,##-$%,#'+$,#))$,)())$,)())$,)(#%')$,)(#'%)$,'&#'%)$*%$$)#)$*%#$)(+*%%(-#(#%(-#(#'*-*%'*-$&%',/&(%),/#$*%),/#$*#+,/##&&%',/$%#$&',/&#%%$$%,-#&%%%&%,-%$&%%$%,-%$&'###,-%#$#*%##'%('%*%%%$$)()$&#)$$$&/&&&'+&&&'$')((%%$$#+'&#*%$-%('*-,#+%(',/*%%$)./(#)./().-$'.+%%*''#(%'#&#%%$$%%#########.'#%'#(+$*'',#)#'$()#%*%%'$()%($%)$(''*#+&(#')('$&+*$')#&&-(()'%&*/*&/#*+(#)&*'#+$*#$%%''*%).%')((%)'((%)'((-$%&(%+&(#-&(#-&&#$#%$#"],a:")###%`*Vf#g####=CDO#*_##/&^'*-#&g##%#;?#(9%&(-##j$#####7=&9'(+%$&)#j$###-,#+337]E457)',$/%#&%'#$'#$i#####%$#/*GHG.+'%%%'--$4%&#-%%)'.%&%+$##%&%)&)&&%)()$&)$i#########'&'+(('&##75((%)#,/';*'*((#7%)%(&$+##'#&%&#%#%%#&##%##%&#%#$%%&$'%&%%(%'('%#%('%####j$###########I)D($%'*###+C;$0%.&,$?(9&&*$3&-$$'$%%&%&#)#&'&$#)#&&#%)#$(#%%&+$&#%(-,-#&$'()%#&#'(%'#&%%(%'#&%%&#%##%&#%#%#&#%%#('#%$()#%$&'%$#%#$%#$%$#'&#'&#'('#&g#######b%c%)+,(%9M%#H-,#&1'?#&**&+'/$$($'#'$#%$#'#$#'&#&''$*-#$*%)#*#+%*#+*%+$,'+$*-&#(+$#(+$#$#'$#&$%)$#&$%)$#&$%)$#(#%)$#&$#+$$$#$+$$$%&+$&#%()&+().+&+&'.)$+&','#)&'*$/('($+&'('()i######I82###%$+-Q%#T#1)E#69#$,/$$$'$########%$#%#$#%$%$'$#$%#$%#&%##$'$&+&(-(&-(&-((/((/((/*&/,#-.%-0#'-0'+.''('$'#$&%'#&#'&'##%&#%##'.+)j$#####+*####-$S#.2%-+7&.%3##,%-#(#)#&#%$##%$#%%$&#%$'&'#&'#&'#&#'$$$'##&'#$%#$#%('%$#%#$##%&#%'(#%'($%+*$')#*$#%+,'*#)+#43.*--%#0%0/-'#4+,-''%2+*+#''.)&$')*##$%%+4']##/.'$)M.&*+)/+&&)#+$$''&'###%########('%('%&'%()&'&'$#()##&'$%#&'('%('#()$(-&('#%'*%'*+#0.?$0&5#26)+9#%2)6;.+''%.#(-#%%'#*%%*-%%(#'2'_#-,#'71&&3+($7##*/#('#$%$'$#&#)$&)##*#+./#*-$*+,-,-()()(#)#()#()#()$%('##()##&#'(#+$&)&#%'$()#%#&(+#%#&,$3##$&(%@+'?##$*&%%6)#+3%$$,)0'')%)#(%(%(+%'#,*/,(7%#j&#####)(##'A)(A#0(=#./#(%###$'&#'()*''&+&$'*+#*''*''*''%,''%(%%#*+*+&'#*+#*+##,-#*+##*-#,-$%#,')###0'-##%#8-)'##%#4%'*/#%'%####(((#+%.%&'-)%####$&&&)%,)*+)%%###$$#$&%&(-%'%#,$&(7%#j&########-*#$##f&T=.M#$*/##()#$(-#$#(+$&#)$()%#,$/$%.%-$%,$-%(&+%*)%*+#*+#(+$&',#'),#%+.%%+$,%%+$,%%+#$,%#-#0'#-##0'$/#*%,)&1##&&#*)*1'%$#(&#('.7'#%$#($$$$'4;%%#%$&&&%$#'4;%%$%#*&%#$+69#%$%(#$+*##)#%####&&+,$%+%#&%j$###########++#0$Q&BK8)))1%%4)1%%#0'-%$*%)%#&&$-&#&#+&$#)#(%#%$%&%$)$$##'$&%##'#&#$%'#&#$###)#(#####)#(####$+#(####$+#(%$#%(-&##$'%&###%%&#%$%&#'$'#&#'&'#(#'&)##(#'&)#$&$)&)##$$&)&+$%$&&+()#%$$$&+()%$##$&)()%##$$$'()%##$$#%()%##$j$########)/4###'[6%=#.&5#$&&-$%$&)$#%#%*'$$#)##%&#&)#%#('*-&#'#('(+(%%$'*+&#'()$%()$%(%'#('%#&%%%&#%%$$#%#########j$###########CCH<#)),%$d&,*(#1(9#&$.$3$)##,&1###%*$+%###%(&-$##%#(&-$#%#*+$&)$i######C/@36%A'7*(-)#$(+%$#&)##%#j$###-3C65)%&'%#e##-30",f:"#####################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################",i:"#+%#7?#?+%)+#+-#-%%+-#-%%+7%79#9%%)%#7=#=)%')#)7#7%%57#7/%7%%57#71%%-#-+%7=#=+'+7'59#9)%)+#+%%)3#3/%35#5%%3%%13#3-%9)''9%39#9?#?'%)?#95#?9%)%#;)%')#)+#+%%)9%5;#;=#=%%;%%9;#;3%C)''C%=C#CK#K)%%E#)%#E?%')#)I#EC#IE%EI#I)%+-#-%%+C%+%#C+%)+#+-#-%%+A#A%%?A#A;%;A#AC#C%%A%%?A#A9%%+#+)%%)%)'%%I#I+%%K#IG#KI%%I%'I#IG%AQ#Q^#^'%)S#SE%Y)%+-#-%%+W#WM%SW#WY#Y%%)+#+%#W)%)W#W%%UW#WO%QY#Y[#[%%YQ%35#5%#fj/#j/3%3%%13#35#5%%3f%%5#53%%d#d3%%f#db#fd%1j+#j+d%1%#fj5#j51%/1#13#3%%1d#d%%bd#dU%%d#d/%Sd#db%-j1#j1d%j'j)#j)%%j'%%j%j'#j'U%Wj'#j'j9#j9'%+j9#j9j'%+%#j5+%)+%+-#-%%+j1%j-j9#j9j;#j;%%)%#j9)%')#)+#+%%)j7#j7j)%j3j=#j=j?#j?%%j=%%j;j=#j=j1%1%#jQjf#jf1%/1#1jf#jfjQ%jYjp#jp3'%1#1jY%1/%%jY#jWjr#jYjW#jr3'1jp#jpjW%%jb#9;#;%#j`jx#jbj`#jx9';jb#jbjK'%jd#jbjz#jdjb#jz9'%jb#7%%57#7jv#jbj`#jvjb%%jd#79#9%#jbjv#jdjb#jv7%%jb#7%%57#7jt#jbj`#jtjb%79#9%#jb7%79#9%%7j`#j`%%j^j`#j`jI%jdjv#jv5%57#7%%%jb#57#7%%5%#jbj`%35#57#7%%5j`%jMj`#j`jb#jb%%j`%%j^j`#j`jK%jd/%1%%/1#1%%/1#13#3%%1j^#j^%%j[j^#j^jM%jWjh#jhjj#jj%%jhjv#jv-%/1#1%%/1#1%%/1#1%%/jb#jbjO%/%#jl/%-/#/1#1%%/1#1%%/jh#jh%%jfjh#jh%%jfjh#jhjU%j`jn#jnjp#jp%%)+#+%#jn)%)jn#jn%%jljn#jnj[%jhjv#jvjx#jx%%jvjh%79#9%#kJkc#kc7'7%%57#79#9%%7%%57#7kZ#kZkB%9;#;%#kDk]#k]9'%9#9kD%97%kNkk#kk=';%%9;#;=#=%%;=#=%%%kF#;%%%kH#9;#;=#=%#kFkD#kHkF)%kH#kFk.#kHkF%9kF%%kR#;=#=%#kPkc#kRkP#kc;%%kR#kRkP)7%%57'5%%35%7kR#kDkF#kF%#kRkD%kDk0%%kL#57#7%#kJkP#kLkJ#kP5%57#7%+35#5%%3%%13#35#5%%3k>%3%#k>3%13#3%%13%57#7%%5%%35#57#7%%5k4#k4%%k2k4#k4k.%k.k4#k4k6#k6%%1%#k41%/1#1%%/1%57#7%%5k.#k.%%k,k.#k.%%k,k.#k.j~%1%#k&k0#k01%/1#1%%/1%57#7%%57#7%%5k(#k(%%k&k(#k(jx%j~k.#k.k0#k0%%1%#k.1%/1#1%%/1%13#3%%1%%/1#13#3%%1k$#k$jr%j|k*#k*k,#k,%%/%#k*/%-/#/%%-/#/%%-/#/1#1%%/1#1%%/j~#j~jr%jzk*#k*k,#k,%%-%#k*-%+-#-/#/%%-k(#k(%%k&k(#k(%%k&k(#k(jr%)+#+%#j|k.#k.k>#k>)%)k.#k.%%k,k.#k.jz%')#)%#k8kF#kF'%'kF#k8k(#kFk8%')#)%#kB'%'kB%k>kL#kLkN#kN%%kLk>%;%#lh;%9;#;=#=%%;%%9;#;lh%;=#=%#lhl|#l|;%;%%9;%;%%9;#;=#=%'%;#;lb%;9%lOl`#l`lb#lb%%;%#l`;%9;#;%%9;#;lt#l^lO#ltl^%?A#A%#ldlz#lz?%?A#A%-%l^#l[lI#l^l[%%7#7l[%75%lGl[#l[l^#l^%%5%#l[5%%l[#35#5%%35#5l[#l[lY%%l`#57#7%#l^lp#l`l^#lp5+1l[#l[lG'lIl[#l[l^#l^%%l[%%lYl[#l[lI%l^ll#ll)')ll#l^lM#lll^%lf)%/lp#lflh#lh%#lplf'-%#l`lj#lj-%+-%/1#1%%/1#1%%/ld%/%#l`lf#lf/%-/%13#3%%13#3%%1l`#l`%%l^l`#l`lW%lYl`#l`lb#lb%%-%#l`-%+-%/1#1%%/1#1%%/lY#lYlQ%/1#1%#lUl[#l[ld#ld/%/%%-/%5lW#lW%%lUlW#lW%%lUlW#lWlM%13#3%#lWl`#l`1%13#3%%1%%/1%3%%13#35#5%%3lM#lMlE%35#5%#lQlY#lY3%35#5%%3%%13%35#5%%35#5%%3lG#lG%%lElG#lGl=%13#3%#lI1%13#3%%1%%/1%13#3%%13#3%%1l?#l?l7%1%#l;lC#lClI#lI1%/1#13#3%%1%%/1%13#3%%13#3%%1l9#l9l1%1%#l;1%/1#13#3%%13#3%%13#3%%1%%/1#1%%/1#1l1#l1l+%l-l3#l3l5#l5%%/%#l3/%-/#/1#1%%/1#1%%/%%-/#/%%-/#/l3#l+l##l3l+%/%#l'l/#l//%-/#/1#1%%/%%-/#/%%-/#/%%-/#/l/#l/l'%l#l)#l)l+#l+%%-%#l)-%+-#-%%+-#-%%+-#-%%+-#-l+#l+l#%-%#k{l'#l'l/#l/-%+-#-%%+-#-%%+-#-/#/%%-k}%-%#l%l/#l/-%+-#-%%+-#-/#/%%-k}#k}%%k{k}#k}ks%+%#l%l1#l1+%)+#+-#-%%+l##l#%%k}l##l#ks%)%#l)l5#l5)%')#)+#+%%)l3#l'kw#l3l'%)%#l/l;#l;)%')#)+#+%%)l9#l9l-%)%#l5lA#lA)%')#)+#+%%)l?#l?l3%)%#l;lG#lG)%')#)+#+%%)lE#lEl9%)%#lAlM#lM)%')#)+#+%%)lK#lKl?%)%#lGlS#lS)%')#)+#+%%)lQ#lQlE%)+#+%#lM)%)+#+%%)lK%lGlQ#lQlS#lS%%lQ%%lOlQ#lQlE%m8mF#mF3)1mF#mFm8%m:mL#mL7'%5#5m8%53%7%#m67%57%%m:#9%#m:m8%%m8#79#9%%79#9mH#m8m6#mHm8%%m:#9;#;%#m8mH#m:m8#mH9'%m:#m8m&#m:m8%%7#7m8%75%l~m6#m6%%5%#m4m6#m65%35'57#7%%%m4#57#7%#m4m2)%3#3m8#m2m$#m8m2%31%m$m0#m0m2#m2%%1%#m01%/1#13#3%%13#3%%13#3%'%3#1m0#31#m0m('l~m&#m&m(#m(%%m&m(#m(%%-%#m&-%+-#-/#/%'-l~'lxl~#l~m$#m$%%)%#l~)%')%+m*#l|lt#m*l|%lxl~#l~m$#m$%%l~)%+m*#l~%#m*l~%l|l~%)%#lxm$#m$)%')%-m(#m(l~%lzl~#l~m$#m$%%l~+%+%%)+#+-#-%%+lz%lvl|#l|+%-/#/%%-lz#lz%%lxlz#lzlr%ltl|#l|+%+-#-%%+-#-%%+lx#lxlp%ltlz#lz+%+-#-%%+lx#lx%%lvlx#lxlp%lrlz#lzm$#m$)%)+#+%%)l~#lxlp#l~lx%lzm$#m$)%+-#-%%+lx%+%#lz+%)+%+lx#lx%%lvlx#lxlp%)%#lrlz#lz)%')%+l~#lxlp#l~lx%+-#-%#ltlz#lz+%+%%)+%+l|#l|lv%+-#-%#lrlx#lx+%+%%)+%-lz#lzlt%-/#/%#lplv#lv-%-%%+-%/1#1%%/lp%/%#lllr#lr/%-/#/%%-/%/1#1%%/1#1%%/lj#ljld%/%#lfll#lllr#lr/%-/#/%%-/%/1#1%%/%%-/#/lj#ldl^#ljld%/%#lfll#ll/%-/#/%%-/%/1#1%%/1#1%%/l^%/%#l`lf#lf/%-/#/1#1%'/1#1%%/1#1%%/l^#lWlQ#l^lW%/%#lYl`#l`/%-/#/1#1%'/1#1%%/1#1%%/lW#lWlQ%/%#lSlY#lY/%-/#/1#1%'/1#1%%/1#1%%/lQ#lQlK%/%#lM/%-/#/1#1%'/1#1%%/1#1%%/lE%lAlG#lGlI#lI%%-%#lG-%+-%/1#1%%/%%-/#/lA#lAl9%/%#l=lC#lClI#lI/%-/#/%%-/#/1#1%%/%%-/#/%%-/#/lA#l;l5#lAl;%/%#l=lC#lC/%-/#/1#1%%/%%-/#/%%-/#/%%-/#/l;#l;l5%/%#l7/%-/#/1#1%%/%%-/#/%%-/#/%%-/#/l7#l7l/%l+l1#l1l3#l3%%-%#l1-%+-#-/#/%%-%%+-#-%%+-#-l3#l3l+%-%#l'l/#l/-%+-#-/#/%%-%%+-#-/#/%%-l)%l%l-#l-l/#l/%%+%#l-+%)+#+-#-%%+l+#l+%%l)l+#l+k{%l%l/#l/l1#l1%%l/%%l-l/#l/l#%%3#31%l91%%1#1l9%1/%57#7%#l9lI#lI5'5l7%%7%75#l+l7#l7lG#lG7%%l9#l7l+#l9l7%%l7%%l9#l7l5#l9l7%%l9#35#5%#l9l7)%1#1l5#l5l%%1/'%/#l3%%/-#l1l3#l3l?#l?/)%l3#l3l'%)l;#l3l1#l;l3'l3l;#l;'%+l5%l7%%)%#l5l7#l7l?#l?)%')%+l7#l7l-%l9l;#l;%%)%#l9)%')%-lA#l7l/#lAl7%l3l9#l9l;#l;%%+%#l9+%)+%+l7#l7%%l5l7%l1l7#l7l9#l9%%l7'%)l7#l7l/%)%#l3l;#l;)%')%+lC#l9l1#lCl9%+-#-%#l5l=#l=lC#lC+'+lA#l;l=#l=%#lAl;')+#+%#l;l?#l?)'+l=#l=l9%+%#l9+%)+%+-#-%%+l5%l1l5#l5l7#l7%%l5)%)%%')#)l3#l3l-%l/l5#l5)%+-#-%%+l3#l3l-%l/l5#l5+%+-#-%%+l3#l3%%l1l3#l3l+%l-l5#l5)%)%%')#)l3#l3l+%l/l7#l7)%)%%')#)l=#l5l-#l=l5%l1l9#l9)%)%%')#)l7%l3l9#l9)%)%%')#)l7#l7l1%l3l9#l9)%)%%')#)l?#l7l1#l?l7%l3l;#l;)%)+#+%%)lA#lAl9%l5l=#l=lE#lE)%)%%')#)l;%l?lG#lG)%)%%')#)lE#l=l5#lEl=%lAlI#lI)%)+#+%%)lG#lGl?%lClK#lK)%)+#+%%)lI#lIlA%lE)%+%%)+#+lO#lOlC%l?lI#lIlK#lK%%lI)%)%%')#)lS#lSlG%lClO#lOl^#l^)%)+#+%%)l[#l[lM%lWlf#lf)%)+#+%%)ld#ldlU%l`ln#ln)%+-#-%%+l^%+%#lh+%)+%+-#-%%+lr#ldlU#lrld%+%#l`ln#ln+%)+%/1#1%%/lj%lflt#ltlv#lv%%-%#lt-%+-%/1#1%%/%%-/#/lz#lnl^#lzln%/%#ljlr#lr/%-/#/%%-/#/1#1%%/ln#ln%%llln#lnlp#lp%'lfln#lnlp#lp%%ln%%llln#ln%%llln#lnlb%%/%/-%35#5%#ll3'3%%13#3lj%%3%%3#31%%5#31#53%%ld#ld3%l[ld#ldlb'/%%-/#/ln#lblY#lnlb'%1#1/%%l`#l`/%lSl`#l`l^'%lb#+%%)+#+ll#lbl`#lllb%%+%+)#lSlb#lbll#ll+%-%%+-#-ln#lnld'%+#ld%%+)#lbld#ldlj#lj+%+-#-%%+ld'lblj#lj)%-ld#ld%%lbld#ldl[%ld%%lbld#ldlj#lj)%+-#-%%+lb#lblY%+%#ld+%)+%+-#-%%+l`#l`lY%+%#l[l`#l`+%)+%-l^#l^%%l[l^#l^lW%lWl^#l^l`#l`%%l^)%)l^#l^%%l[l^#l^lS%lWl^#l^ld#ld'%'l^#l^lW%l`lf#lf'%)lf#l`lY#lfl`%)%#lb)%')%)ld#ldl`%)+#+%#l[l`#l`)'+l^%+-#-%#lYl^#l^+'+-#-%%+lY#lYlU%+-#-%#lUlY#lY+'+-#-%%+lU#lUlQ%+-#-%#lQlU#lU+'+lS#lS%%lQlS#lSlM%)+#+%#lMlS#lS)')lQ#lQlK%)+#+%#lMlS#lS)')lQ#lQlK%+-#-%#lMlQ#lQ+'%lQ#+%#lOlK#lQlO%)+#+lU#lUlO%+-#-%#lIlO#lO+'+-#-%%+lM%+-#-%#lGlM#lM+'+-#-%%+lK#lKlE%+-#-%#lElK#lKlQ#lQ+'+-#-%%+lI#lIlC%+%#lIlO#lO+%)+%+-#-%%+lG#lGlA%+%#lGlM#lM+%)+%+%%)+#+lI#lEl?#lIlE%-%#lE-%+-%/1#1%%%lA#/%%-/#/lA#lAl?%/1#1%#l;lA#lA/%/%%-/%/1#1%%/%%-/#/l?#l;l5#l?l;%1%#l5l;#l;1%/1#13#3%'13#3%%13#3%%%l3#1%%/1#1l9#l3l1#l9l3%l-l3#l3l5#l5%%1%#l31%/1%13#3%%1%%/1#13#3%%%l+#1%%/1#1l+#l+l)%1%#l%l-#l-l3#l31%/1%1%%/1#1%%/1#13#3%%13#3%%1l/#l#ky#l/l#%13#3%#l%l3#l31'13#3%%1l##l#l%#l%%%1%#l#1%/1#13#3%%1k}%1%#l%l7#l71%/1%35#5%%3l7#l%kq#l7l%%kql%#l%%%l#l%#l%%%l#l%#l%ko%l)l+#l+%%+%#l)+%)+%/l;#l'l)#l)%#l;l''k}l1#l1l3#l3%%l1+%/1#1%%/lA#l/l1#l1%#lAl/'l)l5#l5l7#l7%%l5%%l3l5#l5l7#l7%%l5%%l3l5%%-#-+%l3+%+l7#l7l3%%1#1/%%1#1/%l+l/#l//%%l/#/%%-/#/l9#l/l-#l9l/%%3#31%%3#31%%l/#l/1%l#l/#l/l-'%l-#-%%+-#-l7#l-l+#l7l-%%-%%/#-+#/-%k}l+#l+l5#l5-%-l-#l-%%l+l-'%)%)'#l+l1#l1)%+l3#l+l##l3l+%%+%+)#l+l1#l1+%+-#-%%+l3#l3l+'l)l1#l1)%)l+#l+l-#l-%'l+l3#l3'%)l7#l/l%#l7l/%l/l7#l7)%-l;#l1l3#l3%#l;l1'l1%%l/l1#l1l7#l7)%)+#+%%)l7#l7l1%l1)%)+#+%%)l1%l+l1#l1)%)l7#l1%#l7l1%l/l1#l1l+%l+l1#l1'%'l5#l5l1%l-l1#l1'%'l5#l5l1%l-l1#l1'%'l1%l-l1#l1'%)l5#l1l-#l5l1%l-l1#l1)%)+#+%%)l/%l+l/#l/)%)l/#l/%%l-l/#l/l)%l)l/#l/l5#l5'%'l7#l1l)#l7l1%l1l7#l7)%%)#)l3%)'%l1l9#l9)%%+#)l;#+)#l3l-#l;l3'l3l;#l;)%%+#)l5#+)'l5)%%+#)l?#+)#l7l/#l?l7'l/l7#l7l?#l?)%%)#)l?#l?l9%)'%l9)%%l9%'l?#l9l7#l?l9%l3l;#l;lA#lA)%%)#)l;%)'%l;)%%l=#l;l5#l=l;%'l;%l5l?#l?)%%l?#l?l7%)lI#l?l=#lIl?%+%#l9lE#lE+%)+%%lE#lElC%)lC%l=lI#lIlK#lK%%lI)%%lI#/%#lIl=%-/#/l[#lIlG#l[lI%lClQ#lQlf#lf1%%3#3lh#lQlS#lS%#lhlQ%31#lQlS#lS%%lQlh#lh3%57#7%%%lO#5%%35#5lO#lOlM%%5#lWlY#lY%%53#lW5%%7#5ll#75#lllW'lWlY#lY%%3%#lW3%13#3%%13#3%%13#3lj#lSl=#ljlS'lElY#lY3%7lY'lGlY#lYl[#l[%%lYl[#l[%%1%#lY1%%lY#/1#1%%/1#1lY#lYlW%lIlY#lY%%lWlY#lYlj#lj/%5l[#l[%%lYl[#l[lE%lKl^#l^l`#l`%%l^%%l[l^#l^lK%l^%%l[l^#l^l`#l`%%l^%%l[l^#l^l`#l`%%l^lI%ldlp#lp'%'lp#lpld%lllz#lz/%%ll%%ln#-%#lllj#lnll%%ln#+-#-/#/%#lnll%-lt#ltll%%/#/-%lnlv#lv-'-/#/%%-lt#ltlj%%ll#lllt#lt-%lllj%+-#-%%+lj#lj%%lhlj%lj)%+lj#lj%%lhlj#ljlb%ldlj#ljlp#lp)%%-#+lr#-+#ljll#ll%#lrlj%ljlb%%+#lj%%+)#lhlj#ljln#ln+%-lj'%-#-+%lfll#ll+%%-#+ll#-+#lflh#lh%#lllf%lfl`%%+%+)#ldlh#lh+%-ld)l`)%%+#)lf#+)#l`lb#lb%#lfl`%l`lY%lYl`#l`)%%+#)lf#+)#lfl`'lYl`#l`)%)l`'lYl^#l^'%'lf#l`lY#lfl`%lYl`#l`'%'lh#lhlb%l[lb#lb'%'ld%l^ld#ld'%'lf#lfl`%l`lf#lfln#ln'%)lj#ljlb%ljlr#lr)%+lt#llln#ln%#ltll%llld%%)#ll%%)'#ljll#lllp#lp)%)lp#lpll%%+#+)%ljln#ln)%)ln#lnlj%%-#-+%lhln#ln+%%lj#+%#ljlh%)+#+ln#lnlh%%-#-+%lfll#ll+%+-#-%%+ll#lllf%%-#-+%ld+%+-#-%%+ll#llld%%ld#ld+%l[ld#ldlb%)%%')#)lj#ljld%l[ld#ld+')ld%%lf#)+#+%#ldll#lfld#ll)%l[ld%)lf#lfl^%-%#lflp#lp-%+-%%lh#lfl`#lhlf%+lf%%lh#/1#1%#lflt#lhlf#lt/%/%%-/%%lj#lhl^#ljlh%-lh%%lj#/1#1%#lh/#ljlh%/%%-/#/%%-/%%ll#ljl^#lllj%/lj%13#3%#l[ll#lll|#l|1%1%%/1#13#3%%1%%/1%%ln#lll^#lnll%5ll%79#9%#ln7%79#9%%79#9%%7lj#lj%%lhlj#ljm,#m,7%9;#;%%9ll#ll%%ljll#llm2#m29%%lr#lplY#lrlp%9lp%;=#=%#lYlt#lt;%;lt#lt%%lrlt#ltlv#lv%%ltlU%7%#lt7%57%79#9%%7lx#lxlU%lx%%lvlx#lxm<#m<5%%l~#9%#l|lY#l~l|%79#9l|%l[m$#m$%%l~m$#m$l[%l`m&#m&%%m$m&#m&mB#mB3%9mL#m*m,#m,%#mLm*%m*ld%m*%%5%#m(m*#m*mH#mH5%35'5mH#m*lf#mHm*%m2%%%3#m0m2#m2%%31#m0m2#m2mD#mD3%7mH#m6m8#m8%#mHm6'm6%%3%#m4m6#m6mD#mD3%13#35#5%%3mD#mDm6'm4%%m2m4#m4%%m2m4#m4m6#m6%'m4%%m2m4#m4m6#m6%'m4mH#mH/%/%%-/#/mJ#mJm8%/%#m8mJ#mJ/%-/#/%%-/#/mJ#mJm8%m<mN#mN1'%m@#m@m>'+-#-%%+mJ#mJm>%%mB#+-#-%#m@mJ#mBm@#mJ+'-mL#mB%#mLmB%m@mB%mBmJ#mJ+'+mJ#mBmD#mD%#mJmB'mBmH#mH)%+mL#mBmD#mD%#mLmB'mB)%+mN#mDmF#mF%#mNmD'm<mD#mD%%mBmD#mD'%)mN#mNmF%m@mF#mF)%)mP#mHmJ#mJ%#mPmH'm@mH#mH'%)mJ%mDmJ#mJmT#mT)%)+#+%%)mN#mNmD%mNmX#mX)%)mR#mRmT#mT%%mRmH%mRmZ#mZ'%)m_#mVmL#m_mV%mVm_#m_)%%+#)ma#+)#mXmZ#mZ%#mamX'mXm_#m_)%%)#)ma#mamZ%)'%mXm_#m_)%%)#)ma#mamZ%)'%mXm_#m_)%%+#+ma#mamZ%+)%%+#mX%%+)#mVmX#mXm]#m]+%%-#+m_#-+#m_mX'%+%+)#mTmZ#mZ+%+m_#m_mV)mRmZ#mZ'%'m_#m_mV%mV'%'mc#mcmZ%mRmZ#mZ)%%)#)m_%)'%mTm]#m]mg#mg)%%+#)mm#+)#mcmX#mmmc'ma+%%+#+mg%+)%%me#me+%mXme#memc%%+#)mk#+)#mkm_'m]mi#mi+%%-#+mo#-+#mome'%mm#mm+%mamm#mmmk%%+#)n%#+)#msmg#n%ms'memq#mq-%%/#-n1#/-#n1m{%%/#/-'%mw#mw1%mgmw#mwmu%%1#/n'#1/%%n)#n'/#n)n'%%/#/n'%/-%%n%#n%3%min%#n%n#%%1#1n1#n1mw%1/#mwn1#n1nK#nK1%%n3#n1mw#n3n1%%1#1n1%1/%%n/#35#5%#n/3%mqn/#n/n-%%9#9n=#n=n#%%9#97#n=%%97#n;n=#n=nW#nW9%%n?#n=n##n?n=%%9#9n=%97%=%#m{n;#n;nY#nY=%;=%AnY#n=n?#n?%#nYn=%%A#n=%%A?#n;n=#n=nW#nWA%%G#En^#GE#nCn'#n^nC'%E#nA%%EC#n?nA#nAnY#nYE%%nC#nAn'#nCnA%%E#EnA%EC%%nA#GI#I%#n?nY#nAn?#nYG%G%%EG%GI#I%%Gn;#n;n=#n=%'%E%%E#EC#n9%%EC#n7n9#n9nO#nOE%%G#EnU#GE#n;n=#n=%#nUn;%%G#GE)%C#n7%%CA#n5n7#n7nM#nMC%%n9#n7m{#n9n7%%C#Cn7%CA%C%#n5C%AC#C%%AC#CE#E%%Cn1#n1%%n/n1#n1ms'%?%?=#n-nG#nG?%%G#EnM#GE#nMn3+%A#n-%%A?#n+n-#n-nE#nEA%%n/#n-ms#n/n-%AnE#nEn-%mqn-#n-n/#n/%%n-n/#n/%%n-%%n+n-#n-mm'n+%%%5#n)n+#n+%%53#n)n+#n+n7#n75%%7#5n7#75#n+n-#n-%#n7n++%1#n'%%%3#1/#31#n%n'#n'n)#n)%)n%n'#n'%/m{n3#n37'%7#5n##75%%5%53%m{5'5%%35#5n3#n3m{%%m}#57#7%#m{n3#m}m{#n35'%n##m}mm#n#m}%%n##n#m}%%m}%mim}#m}m{%%1#/n3#1/#m}n##n#%#n3m}%m}%%m{m}%m}-'%/#-n3#/-#n'n)#n)%#n3n')msn%#n%+%%-#+n5#-+#n)n+#n+%#n5n))myn'#n'n1#n1)%-n7#n7n-'n+n5#n5+%%/#-n;#/-#n-n/#n/%#n;n-%n-n/#n/%'n-%%n+n-#n-n5#n5)%%-#+n;#-+#n;n1'n/+%%-#+n=#-+#n3n5#n5%#n=n3)n'n1#n1n9#n9)%%/#-nC#/-#nCn5'%-#n3%%-+#n1n3#n3n?#n?-%%/#-n9#/-#n9n;#n;%%%/#/-'%/#/-%n5n?#n?-%%/#-nE#/-#n;n/#nEn;)%-#-+%n5n?#n?+%%-#+nG#-+#nGn;'%-#-+%n7+%+n?'%+#+)%n/n;#n;)%)nC#nCn7%%+#+)%n5nA#nA)%)n^#nMn=#n^nM%%)%)'#n;nK#nKn[#n[)%)nh#nhnW'nU'%)nr#nrnb%nQnb#nb)%%-#+n|#-+#nlnn#nn%#n|nl'n[nl#nl+%%-#+o&#-+#ntnv#nv%#o&nt%%-#-+'ndnr#nr+%%+#+nz%%+#+)%+)%njnv#nvo&#o&+%%/#-n~#/-#n~nr%%-%-+%%-#nz%%-+#nxnz#nzo(#o(-%%/#-o$#/-#o$nt%%-%-+%%1#1/%nz/%%/#/o$#o$nv%%/#/-%/-%%1#1/%%nz#nz/%nnnz#nznx%%-#-o$#o$nt%%/#-+#/-'%1#1/%nnnz#nz/%%/#/o&#o&nv%%/#/-%/-%%1#1/%%n|#n|/%nnn|#n|nz%%3#1o(#31#o(nv%%1%1/%%5#53%npn~#n~3%%7#5o4#75#o$%#o4o$%n~o$#o$o4#o45%%7#5o(#75#o(nv%%5%53%%=#=;%%n~#n~;%nnn~#n~n|%%;#9o4#;9#n~o$#o$%#o4n~%%9%97#n~9%%;#9o&#;9#o&nr%%;#;9'%9%97%%?#?=%%nx#nx=%nfnx#nxnv%%?#=o0#?=#o0nz%%=%=;#nhnx#nx=%%=#=n|#n|nl%%?#=;#?='%=%%=#=;%=;%%A#A?%%np#np?%n^np#npnn%%A#?o*#A?#nrnt#nt%#o*nr%%?%%?#?=%?=#n^np#npo&#o&?%%?#?nt#ntnb%%?#?=%?='%=%%=#=;%=;%%nh#nhA%nSnh#nhnf%%A#?n~#A?#njnl#nl%#n~nj)%=%=;#nfnx#nx=%%=#=nj#njnW%%?#=;#?=)%;%%;#;9%;9%%n^#n^=%nIn^#n^n[%=nb)n^np#np9%%?#=nt#?=#nbnO#ntnb+%9%%9#97%97%nCnU#nUnh#nh;%?nl#nYn[#n[%#nlnY%nYnG%%=#nY%%%=#=;#nWnY#nYn[#n[%%%?#=;#?=#nYn[#n[%%%?#?=)%;%%;#;9%;9%nO%%nMnO#nOnQ#nQ%%nOnQ#nQ%+%1#1/379#9%#n=nO#nO7+%3#3nQ#nQnC%31%%9#97%%9#97%%7%75%n;7'%7#5nA#75%%7#75%%7#75%%7#75%%7#75+n'n3#n31%%n5#n3n/#n5n3%%/#/n3%%/#/-%%1#/-#1/)n%n+#n+n3#n3-%%/#/n9#n/n'#n9n/%%1#/-#1/)%-#n)%%-+#n'n)#n)n1#n1-%%/#-n7#/-#n7n-%%/#/-'%-%-+#n'n1#n1-%1n;#n;n-+%+#n'%%+)#n%n'#n'n3#n3+%%/#-n?#/-#n-n/#n/%#n?n-'%/#/-%%-#n+%%-+#n)n+#n+n9#n9-%-n5'%+%%-#+)#-+%n/n=#n=+%1nI#n9n+#nIn9'%/%/-#n5nE#nE/%%/#/nK#n;n=#n=%#nKn;%/-#n;nK#nK/%/nK#n;n=#n=%#nKn;'%-%-+#n9-%%/#-n?#/-%%-#n?nA#nA%%-+%%-%-+#n/n=#n=nG#nG-%%1#/nC#1/#nCn5%%/%/-%%1#1/%%/#n=%%/-#n;n=#n=nE#nE/%%/#/nA#nAn7%%/#/-%/-%%1#1/%%1#1/%n9/%%3#3n=#n=n5%%5#31#53'%5#53%%5#53%n-n5#n53%%3#3n=#n5n7#n7%#n=n5%31#n5n=#n=3%%3#3n=#n5n-#n=n5%%5#31#53'%5#53%%5#53%n%n-#n-3%%3#3n-%31#n-3%%3#3n-%%5#31#53'%3%%3#31%31#myn%#n%3%%3#3n%#n%my%31#myn%#n%3%%3#3n%#n%my%%5#31#53'%3%%3#31%31#mqmy#my3%%3#3my#mymq%31#mqmy#myn%#n%3%%5#3n%#53#mymq#n%my)%1%%1#1/%1/#mimq#mq1%%3#1mq#31#mqmi%%1#mqms#ms%%1/'%/%%/#/-%/-#mcmk#mk/%%1#/mk#1/#mkmc%%/%/-%%/%%/#/-%/-#m_mc#mc/%%1#/mc#1/#mcm_%%/%/-'%-%-+#mVmZ#mZ-%%/#-mZ#/-#mZmV%%/#/-'%1#1/%mPmT#mTmX#mX/%%1#/mX#1/#mTmP#mXmT%%/%/-%%1#1/%%1#1/%%1#1/#mL%%%/#mJmL%%/#/-%/-%%3#31%%3#31%%3#31%%1%%1#1/%1/%%3#31%%3#31%%3#31%%3#31%%1%%3#1/#31'%5#53%%5#53'%3%%3#31%%5#31#53'%7#75%%7#75)%3%%3#31%%5#31#53'%7#75%%5%%7#53#75'%5%%5#53%%7#53#75'%9#97%%7%%9#75#97)%5%%7#53#75%%7#75'%9#97%%7%%9#75#97)%5%%7#53#75%%7#75'%7#75%%5%%7#53#75%%7#75'%5%%5#53%%7#53#75'%5%%7#53#75%%7#75957#7%#kgl##l#5)%5#3kg#53%kg3%%3#3kg%31#kg3'1km%km%%kkkm#km/%%kq#kokV#kqko%kVko%%ko#kokV%kVko#kokm%'l'#ksk_#l'ks%kaks#ksl'#l')%%+#+l#%+)%%+#k}%%+)#k{k}#k}l/#l/+%%/#-l+#/-#l+kw)%+#l'%%+)#l%l'#l'l5#l5+%%-#-l1#l1k}%-+%%-%%-#-+#l-%%-+#l+l-#l-l=#l=-%%3#1lI#31#l9l'#lIl9)%/%/-#l3lC#lC/%%7#5lK#75#l;l=#l=%#lKl;%%7#75#l;l=#l=%+l7lC#lC1%%3#1lC#31#l7%#lCl7%l5l7#l7lC#lC1%%3#1lE#31#l9l;#l;%#lEl9%%1%%1#1/%1/%%3#31#l5%%%1#l3l5%1/#l5l;#l;1%%3#3l=#l=l7%%5#31#53%%5#53'%5#53%%5#53%%3#l-%%%5#31#53#l+l-#l-l/#l/%'%5#53)%3#31%%3#31%%3#31%%3#31+%-%%/#-+#/-%%/#/-%%/#/-)%+%%-#+)#-+%%-#-+'%+%%-#+)#-+%%-#-+'%-#-+'%+%+)%%-#-+'%+%+)%%-#-+'%+%+)%%-#-+'%+%+)%%-#-++%)#)''%)#)''%)#)''%)#)'+jxk*#k*;'%;#;jx%;9%%;%;9%%=#=;%jp;)%7#7jp%75%jn%%%7#75#jljn#jn%%%7#75#jljn#jnj`%%7#75%%7#75%%5%%jh#53#jh5%jWjh#jhjf%%5#3jh#53#jhj['%3%%5#31#53%%5#53%%5#53%%5#53%jUj[#j[jd#jd3%%5#3j`#53#j`jW)%1%%3#1/#31%%3#31%%1%1/#jS1%%5#3jd#53#jYjO#jdjY)%1%%3#1/#31%%1%1/#jEjO#jOjY#jY1%%7#5j^#75#jSjU#jU%#j^jS%%5%53'%3%%5#31#53%%3#jK%%31#jIjK#jKjQ#jQ3%%5#3jQ#53#jKjM#jM%#jQjK%%3%%5#31#53'%3%%5#31#53%%5#53%%3#jAjC#jC%%%5#31#53+%1#1/'%/%%1#/-#1/-%)%%+#)'#+)-%3#31%%1%1/%`h#h3)/h#h`+%+#+)%W)%+d#d[%%+%+)#QY#Yb#b+%%/#-d#/-#[^#^%#d['%/#/-%%-#Y%%%/#-+#/-#WY#Y[#[%%%/#/-'%-%%/#-+#/-%%/#/-+%+#+)-%-#-+%?E#E+'+E#E?%%-#-+%%+#=%%%-#+)#-+#;=#=?#?%'%+%%-#+)#-+/%+#+)%%)%)'"},slab:{n:824,t:4572,s:.0017942,o:[-1.4242,-.1176,-1.0229],p:["sFbjMjSjSjQjSjQjSjSjSjSj/w`[jSjSjSjQjSjQjSjSjSjSj7vej-jWjOjQjSjSjQj[jIjSj'snj#jQjSjSjQj9vZbjfj'x'j;j=}-j#j^fx9j1jE}+bjGj[jSj5qsdjSjQjQj3z_j=jQjWjMjSjSjSjQj[jKjQjSj#~#7k^jYb}Xj7b~#;cYjM~#8<j%j)~#:fj9jOdzxj7jEj'~#9<j3jQjUjSjQjSjQjSjSjQjSjQjSjSjMjW^{=bjSjQjSjSjQjSjQjSjQj)|uj-h~#;;bj/~#>Qj/b~#<:j#~#>Ij#jAj+~#9bj5j-~#<zbjIjWj=x)j-jIj^jGj/~#8%j;jIjSjQjSjSjQjSjQjSjQjQjSb~#:AQ~#?tW~#@zS~#?zU~#@tj#j-~#=Ij/j#~#?Pj%jKjQj%|#j;jSjOj+~#:Uj'jWjQjSjQjSjSjQjSjQjSjQjSjQjIj3~#<-S~#AMK~#B[~#B:G~#B9U~#@,`~#@+j7jYj%~#8Jj/jQjQh~#<zhjSjSjQjSjQjSjSjQjSjQjSjQjSjQjSjQj-~#>MA~#C%K~#CqA~#C-K~#Ca`j%~#A`K~#BAdjhj)~#:yj%jWj=~#>IdjMjQjSjQjSjQjSjQjSjSjQjSjQjSjQjSjQjSj#~#@#~#Do?~#E8~#E%9~#DpS~#BuU~#Bjj9jM~#=/j+jj[~#?PdjSjQjSjQjSjQjSjSjQjSjQjSjQjSjQjSjQjSjMh~#AT~#E??~#Ec~#EK?~#E.O~#D.E~#D[Wj[jE~#>DjAj/~#?cj#jSjQjSjQjSjQjSjSjQjSjQjSjQjSjQjSjQjSjQj+~#Ao~#Ez~#F'~#F2~#E_~#DqO~#DldjWjA~#>Vj3j7~#?qj)jSjQjSjQjSjQjSjQjSjSjQjQjSjSjQjSjQjSjSj7~#A{~#Ex~#F#~#F.~#EZ~#DkO~#Df`jWj1~#>ej5j7~#@%j9jSjQjSjQjSjQjSjQjSjSjQjQjSjSjQjSjQjSjSj5~#Ag~#E7?~#EX~#EAA~#E,M~#D(G~#DWWjWj+~#>cj?j-~#@#jAjSjQjSjQjSjQjSjSjQjSjQjSjQjSjQjSjQjSjQj-~#A6K~#D6A~#E.~#Du;~#DlO~#BkY~#Bbj3j?~#=S`j``~#?Zj+jSjQjSjQjSjQjSjQjSjSjQjSjQjSjQjSjQjSjY`~#@rC~#ByM~#CiC~#C#M~#C_bj%~#AQQ~#B;djbj3~#;#j#jMj3~#>Ej%jIjQjSjQjSjQjSjQjSjSjQjSjQjSjQjSjQj[j/~#>jS~#AEQ~#BMU~#ASI~#B9j%j+~#>{^~#?}j)jdjIjQj#zpj1j[jKjQh~#<p`jQjMjWjSjQjSjQjSjSjQjSjQjSjQjOjUj;~#<A`~#=rdj%~#@)[~#>s`~#?sj'j3~#<4j3j)~#>Kj1jWjQjMj?vlj+jOjUjUjGj/~#8'j=jIjQjSjQjSjSjQjQjSjSjQj%~#87jAf~#9vj9f~#=Vj7~#:wj)j)~#=>j7jQh}Bj?jEj%~#;ij/jKj[j[jIjQj'oP^jSjSjQjSjIj[`{?djQjOjUjSjSj^jEjSj+zFhj^bz|j1j;~#9Tj-jA{yj)jC~#9NfjSjQj+w,hjSjGj7}-j5jQjSjSjOjUjSjSj^jGjQj[jKjQ`u+j/jSjSj=t0fj[jMj#s8j/jSj;zVj)jQj3tOdjSjCzPbjQjWjOjSj;lUj%jSj[jQjKj)wnj-jQjSj[jIjUjOjSjSj5t4j+j[jSjSjSjQjSjQj)t*j9jQjSjSjSjQjSj[fsrj%jSj[jIjUjQjQj9nkbj1","jOR.###%$#####bQ/##########j'9A*####-486jI+-'$**l4F5B7##jU#.C6##b?I.K/)(6D)JjM3/&=1%$,8#020k|N.LS,EYK%###j7?C;0H*Rj^9A9+')'$#$%(*BB60jQ))'%$(%%%((ml'D:O-jU#GF#dS1M6FFjC3AW/#(.HF.jQ)1-)$*,')#(2((mGH)#jU%$#`QK-HNjG5MK-&*@N4jM-3-+)$(,%'%&,4,#mpLQKj--DjM`)Fj-OE/%(DP6jK+5-+')#$*##%#*4&*(mn#FIjW$YN`YQJDj7A`/%.DLj7)/1/$%##'+&(*)%2&&0(ml'Mj++DjO`9Lj#QG',ZBjG----$$#$'+$&$)'(&(.2&mlDGjUYNjQKPNjCCU;$FTj?---+&&$&#-#')+'%&.*20mp#jW#jW;_jASM1(BTj7)//-**'($'%/3'#'#&,28mt#jW#jU=_j=SS1*DRj9)//)*(#&#%'/1%%)%(,28mrHGjWWLjOKPNjAEd7.JPjE--'%&&&$'%)+'%'1$(,26mxLUKj--FjK`7Jj)WC)2a@jQ/'$$%##)+)$$#'++$$,:0mOFBIjW%WNYWSJFj??^3'(HTj=)'#%'%')-)&(#''#&&2(mx%$Mj/$-DjIOI0Fj)=[+)%#&(<R:jK%%')'+)/)&*##$0.#&mn#XM/jU###j7KG:DHjY7G73'#,&2:H.jI'))-1+$.0$(,&mj*LW,Ej=####j5CC50F,Rj[33C;')'%($&<:>.0jQ%')3-$4.$#mQD#NW##jU###%$f==?9'2J%LjM3-?73%##%40@.6.jU)%#&mUD+,N3I##jU###UL*#b;K0G3)'(4B-B:jK/5+(1.),.0l@D-######Kj-#######+Fj;779*/664jA%#","jE0@>0*#&%-7==12BB0*#$%-7=?+0(8.('-7'//)**&%+)jM8a4'IO3BZ2%ES?2:X.&&'/1W5%446+$%##.5371jS<g2'bE-@a4SW(LL,/5^90<6(.*,&'%$'1A*$O5#,.,,&'%#%31jMcB(=f)g>;^?:c43IM-:L-H$9A.'O*H##$%######$M3jEP8`+a.`?PL*KO)P($L1G(%K*F%%#$##%##$##%'M`L[QX+OT#BE$#)F*I#'O#L&##############$KjI_6M=_0M[RLEC/F5B2I$$`P,#################Kj''MP'MN$TM-##<E4G<###################+Od@E&ZO5D3E?N&##$#%#####################jQ###################################jS###################################jS?D)WL8C,DFS/$##%$#####################j^KRLO$LM#GH###MJ$JK###################%HjUIKHJ`ALgSO<B6K*CAN,#XO+##############%#-BjY^NPK[TN/KK0D@G2795#0H'&N.+;C(###########)>6jr`+>gG`@_)KG2HN7G(#&I/:B-%(L%K%########)J6jtb5*_B?[/PR)KG/.4]81;A,.795+64:'%#L4#-9C(##/B6*jW;d/&FT,KS1BZ:5II/%,8V2%9C,#(=+$>%%->>0)/+#,jM7QE'$.PH(CM='*PJ637S3+'%&.(R64$19-7,/4022jU1=1'&*0:.);91'&.,>0(//#/,%0,,%#"],c:["jt$$($%$%$##$%/&$##&&##$#'%&#+%)%&&$(&%)%/##$&&&)&('%'%$&$##%&(#%')&$$'#(%'%+%##$&#$%&'&#$%%#%%$(%###*$+')*&''%#)%&$%#$%#%&%%#&%'$$$#%#%#0##)$$&'%#$('#$3$($#%+##%%##%&#$#%&#&%#%%#%%2%&$'$'#(%%3($$$)#%)#$%#(#'##$$&$#%%##%'%0%,#+&$%))$$%#%'###$$##'###&&####%#%'##*$($)$#&+%##$)$$''#$#&###'%#$#&$##%###%%%#(,&1.&1##$)$$)$#&###%%%%$$$%$##%#&#%%%$($$-,$-#,%/#&$#%$#$%#'%#$%#$#$$%##$#%#$&$1014%3#(&%#&%$%'%##$%##%$#$##%&###$&-.34$5%(&%#$#$'%%#####%#$###$#$$#%$($-0'-&,#5##&#%('$''%$#%####$$#$##$$##&$(%-.'+(&&1)#&#&&-#%'%$#%%#$$#$&#%$#$#$$&,$1$*$/&/4#3'%#&#$,1%#%%###%$#$$$#$%$%$#*#0#1%0$+-+8$;'$###*%##,(7%#%%####$$&$%%&$%#,#(&$/$($/-'2(#;$%#$%*$%#$&(7%#$$%##($%#$$*#%($&+'(#$3'##,'&&3###%#&&%#$$%#$##/$&&%%#$$##,#)%&$&'%'(#&/%%#$$&$$'-$%#&(%%##%##$($)%#%#$####$$$#)#$$'$$&-%$$$*&('++'($)#$&&$$)')$$#(&$%'%###%$&&#%'%##'(,$$'+'.$#","jU&#*$####$#$'1&&%$&*%$$%'%&#-'+%(($*&#-%3%$$&*&)$*'%+#$(&%$'&*##)+&$&'%*%)'-%%$$(#&'('$$$%%%%'&*'$##,&/)),&')%%)'($%#$%%#('%#&%)$&$#%#%#4##+$$*)'$#,)$#9&*&%%-%##)$#%&$$%%(#&#%%%%#'6#&&+&'#*%'9(&&$+#%-$#%$*%'##$&&$##'%$')#4'0$-&&'-)&#%%%'###$&#%'###&(##$%%#%)##.$(&+$#(-%%#&+$#%+$&%(%$%%'#$#&&$#'%$#'%%#,.(72(7##&-$&+&#&###%'%%#&$%&#%%#(#'%#$(&&1.&1%0%3#&&#%&##%#)%#$#%&%&$%%$#$%%&($545:%9#*&%#(%#%'%####%###$##$%$&%#&(349<#;%((%#&##%)%$###%%#$#$#$%&$##$(&16'3&2#;#%(#%*'#'''$#%##%$$$$#$#$&#%(&(%/2'/(((7)#&#(&/#''%$#'##$#$&$$'$$$$#&(0#3#.$3(3:#9''#(#&.7#%'%#$%###&&##$%&%$#.#4#7%6$-1/@&E'$##%.%%$.,?%#'%#$%#&#($%%(&'%0#,&&3$*$11)6*$C$%##%.$%#$*(?%#&#%$#($##$$.%%,$&-'($$9)##0)((;#$#'$&(%#$$%#&%$5$(('#%&#$#0#-%($(''),%(3%%##($&$'1$%#&*%%#%#%#$*&+%%###$###&$#$+#&$)&$&1%$&$.&*'-/)*$)%&(($$+))$$#*(##)%##%%$*(%'''$%'*0$&)-)2$$","j=$#($####$##%-$&%#&(##$#'%&%)')%(&$(&%)'/##$&($'$(%%)##($##'&*#%')$&$'%*%)%+'##&&#&'('$$$'#%%%$*'$##*$-''*$''%%''&$%$#%##&%%#$#)$$$##%#%4#%)$$()%$#*'#$5$(&%%+%##'$#%$$##%&$$#%%%##%2#&$)&'#(%%5($$$)%#+$#%$(%%###&$$##%%#%'%2%.#+$&%+)&#'#%'##$$$%#'###&&$%$%##%'%#.#(&+$#&)'##$)$#%)#&#&%##%'#$$$$$#%%$#'%%#,,&3.(3##&-$&+$$&#%#%%%##$$%$##%#&#%%#$($&/,$-#,%/%&$#%&##%#'%#$#%&%$$%##$#%#$($1014#5%*$%#(%#%'#####%###$####$$##$(/056#5'(&#%&##%'%#$%$%%$##$###$$$%$($-2'/&.#7#%&##('#'%%##%###$#$$###&$#%(&&#-.'-(&(3+$$#(&/#%'%$#%##$#$$$#%$$$##(&,$1#*&1&-4#5''#&$$.5#%%%######&$##$%&%#$,#0#3#0$+--:$=)$###,%%$,*;#%%%####$$&$%#$&'#.#*&$1$(&/-)2($=$%%$%*$###*(;%#&#%##($%$$#.%#($$+%&$$5'##,'&(7###%#&(%#$#%#&##1$&&%#%&###0%)%(#&%''*%(1%%$#&$&#'-##%&(#'$%%##$*$+%###$####$$$#)#$$'&$$-%$$$,$*'+-'($)##(&&#)')$$$($$#)%$#%%$(&#'%'##'(.$$'+)0#$"],a:"92###########5A'%#$##%##$#/%'#$##%##$$)######j$######W#$+(#%-%'$'####$#$'###%########$c*#####E5#%$#3%#%#$#(+%###############$%###########j&#####Y#+*#/'#%#$$'%########$%######$#%#####j&###Y###/'%#$&)%###############$###%#####j&##'U#,;'#$'#######$%########$#######%#j&###[$-*/%%$$)#############$###%#$#####%##j&#%Y#.;'#$'########$%##$############%##j&##Y-*1%$&)%######$#%###$######%$#%####j&#W%3%&'%#####$##%#$#######%#$%#####j&#W%3%&'%######$#%#$######%#$#%#####j&##Y/*/%$$'%#########$%$#########%#####j&##%W'0;'##%#####$%##$############%#####j&###Y#/,-'%#&'%#####$%##$####%##$####%####j&##%Y##,9'##$'##########$%#$#%$#%####$#%####j&####[$##1'##$&+###########$%#$##%###$#%##j&#####Y$%#%/%%##$#&+###############$%#$#%####$%j&######W%##%$-'%%###$#$'%#############$%####j&########Y$##/*$#-%'#%####$##$$)#%#######$j$########%U######%%.7%%%###$$)##",f:"########################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################",i:"#=?#?%#j;jI#jI=%=?#?%%=%%;=#=%%;=#=%%;=#=%%;=#=%%;=#=?#?%%=?#?%%=?#?%%=?#?%%=%%;=#=j'%j/j1#j1%%;%#j/;%9;#;%%9;#;=#=%%;=#=%%;=#=%%;%%9;#;%%9;#;%%9;#;=#=%%;=#=%%;=#=%%;b#bS%^j%#j%j'#j'%%j%j'#j'%%7%#j%7%57#79#9%%79#9%%7%%57#7%%57#79#9%%7b#b%%`b#bd#d%%b%%`b#bI%Wj%#j%j'#j'%%j%%%j#j%#j%%%j#j%#j%j'#j'%%j%j'#j'%%j%%%j#j%#j%M%13#3%#j1j?#j?1%1%%/1'1%%/1#1%%/1#1j)%1%#j11%/1#13#3%%1%%/1%;=#=%%;=#=%%;j'#j'b%j#j-#j-j/#j/%%j-j/#j/%%7%#j-7%57#7%%57#7%%57%AC#C%%AC#C%%AC#C%%AC#C%%Af#f%%df#fU%`j'#j'j)#j)%%j'j)#j)%%j'j)#j)%%j'%%j%j'#j'%%j%j'#j'%%j%j'#j'j)#j)%%j'j)#j)%%j'j)#j)%%j'%%j%j'#j'%%j%j'#j'j)#j)%%j'%%j%j'#j'G%13#3%#jEjQ#jQ1%13#3%)/1#1%%/%%-/#/jI#jIj?%jCjE#jE%%-%#jC-%+-%35#5%%35#5%%3j=%j9jC#jCjE#jE%%1%#jC1%/1#1%%/1%IK#K%%IK#K%%Ij;#j;%%j9j;#j;j-%j5jA#jAjC#jC%%jAjC#jC%%C%#jAC%AC#CE#E%%CE#E%%CE#E%%CE#E%%C%%AC#C%%AC#CE#E%%C%%AC#C%%AC#CE#E%%Cj-#j-%%j+j-#j-j/#j/%%j-j/#j/%%j-%%j+j-#j-[%hj1#j1j3#j3%%j1j3#j3%%j1j3#j3%%j1j3#j3%%j1j3#j3%%j1%%j/j1#j1%%j/j1#j1%%j/j1#j1%%j/j1#j1%%j/j1#j1%%j/j1#j1S%/%#j7j?#j?/%-/)-%%+-#-j/%-%#j3-%+-#-%%+-%13#3%%1j-#j-j%%j)j1#j1j3#j3%%/%#j1/%-/#/%%-/%;=#=%%;j+#j+%%j)j+#j+f%j%j/#j/j1#j1%%j/j1#j1%%j/j1#j1%%3%#j/3%13%GI#I%%GI#I%%Gj)#j)%%j'j)#j)j+#j+%%j)%%j'j)#j)Y%fj-#j-j/#j/%%j-j/#j/%%j-%%j+j-#j-%%j+j-#j-%%j+j-#j-j/#j/%%j-j/#j/%%j-%%j+j-#j-%%j+j-#j-j/#j/%%j-j/#j/%%j-j/#j/%%j-%%j+j-#j-%%j+j-#j-K%+-#-%#j/j7#j7+'+-#-%%+j-%+%#j/+%)+%/1#1%%/j+#j+j%%j'j-#j-j/#j/%%-%#j--%+-%9;#;%%9j)#j)%%j'j)#j)f%j#j)#j)j+#j+%%j)%%j'j)#j)j+#j+%%1%#j)1%/1%KM#M%%Kj%#j%%%j#j%#j%j'#j'%%j%%%j#j%#j%Y%bj)#j)j+#j+%%j)%%j'j)#j)%%j'j)#j)%%j'j)#j)%%j'j)#j)j+#j+%%j)j+#j+%%j)j+#j+%%j)j+#j+%%j)j+#j+%%j)j+#j+%%j)j+#j+%%j)j+#j+%%j)j+#j+%%j)%%j'j)#j)%%j'j)#j)C%j-+')%%')#)j3#j3j+%j%j-#j-)%-j-#j-%%j+j-%j'j/#j/j1#j1%%j/)%57#7%%5j-#j-j#%j)j1#j1%%j/j1#j1j3#j3%%1%#j11%/1%OQ#Q%%Oj-#j-%%j+j-#j-j/#j/%%j-%%j+j-#j-b%j#j/#j/j1#j1%%j/j1#j1%%j/%%j-j/#j/%%j-j/#j/j1#j1%%j/j1#j1%%j/j1#j1%%j/j1#j1%%j/j1#j1%%j/j1#j1%%j/j1#j1%%j/%%j-j/#j/j1#j1%%j/j1#j1%%j/j1#j1%%j/j1#j1%%j/j1#j1%%j/%%j-j/#j/G%+%#j1j7#j7+%)+'+j-%+%#j/+%)+%-/#/%%-j+#j+j%%j'j-#j-j/#j/%%+%#j-+%)+%5j+#j+%%j)j+#j+h%j%j+#j+j-#j-%%j+%%/%#j)j+#j+/%-/%QS#S%%Qj'#j'%%j%j'#j'j)#j)%%j'`%fj)#j)j+#j+%%j)j+#j+%%j)%%j'j)#j)%%j'j)#j)%%j'j)#j)%%j'j)#j)j+#j+%%j)j+#j+%%j)j+#j+%%j)j+#j+%%j)%%j'j)#j)%%j'j)#j)%%j'j)#j)%%j'j)#j)j+#j+%%j)j+#j+%%j)j+#j+%%j)j+#j+%%j)j+#j+%%j)%%j'j)#j)?%j+)%)%%')#)j1#j1j+%j%j+#j+)%-j+#j+%%j)j+%j%j+#j+j-#j-%%j+)%13#3%%1j)#j)h%j%j-#j-j/#j/%%j-j/#j/%%j-j5#j5-%SU#U%%Sj+#j+j-#j-%%j+%%j)j+#j+b%j+j-#j-%%j+%%j)j+#j+j-#j-%%j+j-#j-%%j+%%j)j+#j+%%j)j+#j+%%j)j+#j+%%j)j+#j+j-#j-%%j+j-#j-%%j+j-#j-%%j+j-#j-%%j+%%j)j+#j+%%j)j+#j+%%j)j+#j+j-#j-%%j+j-#j-%%j+j-#j-%%j+j-#j-%%j+%%j)j+#j+%%j)j+#j+A%j+)')j-#j-j)%j%j)#j)j-#j-)%+-#-%%+j'%+%#j'+%)+%3j%#j%%%j#j%#j%f%fj%#j%j'#j'%%j%%%j#j%#j%j'#j'%%j%j-#j-+%SjU#j%%#jUj%%j#j%#j%j'#j'%%j%[%j%j'#j'%%j%j'#j'%%j%j'#j'%%j%%%j#j%#j%%%j#j%#j%%%j#j%#j%%%j#j%#j%%%j#j%#j%j'#j'%%j%j'#j'%%j%j'#j'%%j%j'#j'%%j%%%j#j%#j%%%j#j%#j%%%j#j%#j%j'#j'%%j%j'#j'%%j%j'#j'%%j%j'#j'%%j%j'#j'%%j%%%j#j%%j%j)#j)'%'j%%j%'%)j+#j%h#j+j%%hj%#j%)%3j5#j%%#j5j%%j#j%%fj%#j%j'#j'%%j%j'#j'%%j%j'#j'%%j%j-#j-+%Sj%#j%%%j#j%#j%%%j#j%%j%j'#j'%%j%%%j#j%#j%%%j#j%#j%j'#j'%%j%%%j#j%#j%%%j#j%#j%%%j#j%#j%%%j#j%#j%%%j#j%#j%j'#j'%%j%j'#j'%%j%j'#j'%%j%j'#j'%%j%j'#j'%%j%j'#j'%%j%j'#j'%%j%j'#j'%%j%j'#j'%%j%j'#j'%%j%j'#j'%%j%j'#j'%%j%;%j%j+#j+'%'j'%j''%)j1#j)j##j1j)%j#j)#j)j1#j1)%3j;#j+j-#j-%#j;j+'j+%%j)j+#j+j-#j-%%j+j-#j-%%j+j3#j3+%Sj+#j+j-#j-%%j+%%j)j+%j+j-#j-%%j+%%j)j+#j+%%j)j+#j+j-#j-%%j+%%j)j+#j+%%j)j+#j+%%j)j+#j+%%j)j+#j+%%j)j+#j+%%j)j+#j+%%j)j+#j+%%j)j+#j+j-#j-%%j+j-#j-%%j+j-#j-%%j+j-#j-%%j+j-#j-%%j+%%j)j+#j+%%j)j+#j+%%j)j+#j+j-#j-%%j+A%j+j3#j3)')j-%j-j3#j3)%%-#+j7#-+#j-j/#j/%#j7j-%j-j'%%+#j-%%+)#j+j-#j-j3#j3+%3j=#j=j/)j+%%j)j+#j+%%j)j+#j++%Sj^#j-j/#j/%#j^j-%j-j/#j/%'j#j-#j-%%j+j-#j-j/#j/%%j-j/#j/%%j-j/#j/%%j-%%j+j-#j-%%j+j-#j-%%j+j-#j-%%j+j-#j-%%j+j-#j-%%j+j-#j-%%j+j-#j-%%j+j-#j-j/#j/%%j-j/#j/%%j-j/#j/%%j-j/#j/%%j-%%j+j-#j-%%j+j-#j-%%j+j-#j-%%j+j-#j-j/#j/%'j-+'%)#)j/%)'%j%j-#j-j5#j5)%-j;#j1j)#j;j1'j/%%j-j/#j/j7#j7)%%3#1jC#31#j1j3#j3%#jCj1'j1%%j/j1#j1j3#j3%%j1j=#j=-%%U#Sjd#US#j5j7#j7%#jdj5%j5j7#j7%)j3%%j1j3#j3%%j1j3#j3j5#j5%%j3j5#j5%%j3%%j1j3#j3%%j1j3#j3%%j1j3#j3%%j1j3#j3%%j1j3#j3%%j1j3#j3%%j1j3#j3j5#j5%%j3j5#j5%%j3j5#j5%%j3j5#j5%%j3%%j1j3#j3%%j1j3#j3%%j1j3#j3%%j1j3#j3j5#j5%)%-#-+%j/+'+j1%%+%+)#j'j/#j/j7#j7+%%/#-j=#/-#j1j3#j3%#j=j1%j1j)'%+#j/%%+)#j-j/#j/j7#j7+%5jK#jKj3)j/%%%/#j-j/#j/%%/-#j-j/#j/jC#jC/%%S#Qjf#SQ#j9j;#j;%#jfj9%j9%%j7j9#j9j;#j;%)j7%%j5j7#j7%%j5j7#j7%%j5j7#j7j9#j9%%j7j9#j9%%j7%%j5j7#j7%%j5j7#j7%%j5j7#j7%%j5j7#j7j9#j9%%j7j9#j9%%j7%%j5j7#j7j9#j9%%j7%%j5j7#j7%%j5j7#j7%%j5j7#j7j9#j9%%j7j9#j9%)%+%+)#j3+%%+#+jA#jAj9%+)%%+%+)#j+j5#j5j=#j=+%/jE#jEj9)%+#j5%%+)#j3j5#j5j?#j?+%%=#;jU#=;#j9j;#j;%#jUj9)j7%%%7#j5j7#j7j9#j9%%%9#75#97#j7%%%7#j5j7#j7%%75#j5j7#j7jI#jI7%%Q#Ojb#QO#j=j?#j?%#jbj=%%Q#QO#j=j?#j?%%j=%%j;j=#j=j?#j?%/j5%%j3j5#j5%%j3j5#j5j7#j7%%j5j7#j7%%j5j7#j7%%j5j7#j7%%j5j7#j7%%j5%%j3j5#j5%%j3j5#j5%%j3j5#j5%%j3j5#j5j7#j7%%j5j7#j7%+%/#/-%j/j;#j;-'%+#+j5%+)%%+%+)#j1j;#j;+%%1#/jG#1/#j7j-#jGj7)%-#j3%%-+#j1j3#j3jA#jA-%%A#?j`#A?#j;j=#j=%#j`j;+j7%%j5j7#j7%%j5j7#j7j9#j9%%%5#j7%%53#j5j7#j7jQ#jQ5%%I#Gjd#IG#jCjE#jE%#jdjC%%I#IG#jCjE#jE%%jC%%jAjC#jCjE#jE%%jCjE#jE%+j?%%j=j?#j?%%j=j?#j?%%j=j?#j?jA#jA%%j?jA#jA%%j?%%j=j?#j?%%j=j?#j?jA#jA%%j?jA#jA%%j?jA#jA%+%1#1/%j9/'%/#-jM#/-#jMjA%%-%-+%%-%-+#j-j;#j;jG#jG-%%5#3jW#53#jWjC%%5#53)%1#j=%%%1#1/#j;j=#j=%%1/#j;j=#j=jM#jM1%%I#Gjj#IG#jGjI#jI%#jjjG%%I#IG-j?%%j=j?#j?jA#jA%%%=#j?jA#jA%%%?#=;#?=#j?%%%=#j=j?#j?%%=;#j=j?#j?jU#jU=%%E#Cj[#EC#jEjG#jG%#j[jE%%C#jEjG#jG%%%E#CA#EC#jE%%jCjE#jE%%jCjE#jEjG#jG%%jEjG#jG%1j;%%j9j;#j;%%j9j;#j;j=#j=%%j;j=#j=%-%3#31%%1%1/#j11'%/#/jM#jMj=%%/#/-%/-%%/%%/#/-%/-#j#j5#j5jE#jE/%%9#7j^#97#j^jA%%9#97+%3#j9%%%3#31#j7j9#j9%%31#j7j9#j9jQ#jQ3%%G#Ejd#GE#jIjK#jK%#jdjI%%G#GE#jIjK#jK%%%G#GE-jA%%j?jA#jAjC#jC%%jAjC#jC%%%9#jA%%%;#97#;9#j?jA#jA%%%9#j?jA#jA%%%;#97#;9#j?jA#jAjC#jC%%jAjC#jC%%jA%%j?jA#jAjC#jC%7%7#75%%5%%7#53#75%j+5)%5#3j7#53%%3%31%%3%%3#31%%5#31#53%`j-#j-jA#jA3%%A#?jO#A?#j;j=#j=%#jOj;%%A#A?#j;j'%%A#A?+%;%%;#;9#j1%%%;#;9#j/j1#j1j3#j3%%%;#;9#j1%%;9#j/j1#j1j=#j=;%%?#=j?#?=#j3j5#j5%#j?j3%%=#j3%%%?#=;#?=#j1j3#j3j5#j5%%%?#?=3j%%%j#j%#j%j'#j'%/%9#97%%7%%7#75%%9#75#97%%9#97%%9#97%%9#97%%7%%7#75%75%%7%%7#75%%7#75%%9#75#97%%7%%9#75#97%%9#97%%9#97/%/%%1#/-#1/"},peak:{n:819,t:4578,s:.0010077,o:[-.734,-.1198,-.6223],p:["sajAk&k*k*k,k6jAtujEk.k*k*k,k.jOtujKj|k,k,k:jxj?rij9k,k,jhsMjWjQsojCjQxsj;w*j1y3jfjbq{j7k0j=xVj=kDjzk,k,k:jzj[uEjbk*k,k,k*j~jArojGjvk>j~jCmbjnj9tej'zn^|8j'znj'|ij-yTj9j7|(j9jIwPj#xwjIjlsPjWj?vojfk*j3n?j[jKs1jOjzkBj|jYoYjSkDjzj/mAj3u)^}0j%~#8Mj3~#7x~#8t^}*h|ob{$j%|*j3jCwafxij;jUt#jCj7vcjKjKqmjEsQjIjUl^j7k*jIrij-k&kDjzjbmrjUjQw+U~#91Q~#:`~#:@O~#:[j)~#8mY~#9eb}$W|Xd{,QzZj-w_dx_jAj;ucj#vi[sij=jAt{jKjQn?j^jKqWjSk0k.k&jAo=jQk.jAyG~#;G~#;a~#;z~#<%~#:TY~#:)[~#8Pb~#87j#{_S|B^{$SzJhy$Sxc`uwj%v}j5jKsuWtwjGjSo}j5qbjIk>k.k(jAoQjbk6jOmKj7jYwz~#<&j%~#=4~#<ud~#=J~#<$jO~#<3Q~#9)j'jn~#:r~#8<jMjA~#9eY|`j;|oj#yqSz_Yy<YxgbuuWvij7j?siWtijAj;pS`qY[nGjSj1oYjjk2jMm^jOk.jOkU7wx~#<NjIjd~#?.~#>BjUjA~#@b~#><jOjA~#?PK~#<Nj|f~#>zG~#:LjGjj~#<-Q}NjGjzj1~#:M|bj-|cdyXYy?wywOQugSu5ds6r,UpOGpsIoRnoj=l1j?l4j-xX;~#>@jnjO~#ARG~#@RjQf~#B|M~#AzY~#Bfj7~#?j`~#?Pb~#=rf~#=e[~#8wj;jU~#:Aj#{NjUjC~#8'[yThy9`w,wIfu:Ytw`r-`qbj%owWpkj+jKlCj/n*jOkPjUl2j/zJj/~#A`jOj'~#Dpj1~#CpC~#E*j5~#CnE~#DzjOjU~#AjG~#BhjGk.j;~#<Xj#~#=ijAj3~#8yjWj5~#;T[zzj^jp}+j'w@j9xkj=jIs{j#u-j?jQp3jAj=tHj5k$k.k,k8j9q)jGk&k.jQmSjCk(j7kKYzi`~#CtW~#EX~#Ex~#F#~#F*~#ERj3~#CtG~#C8jbk.k.j/~#<(~#<Md~#8oj?jO~#:1bu}j7k(k0k$|sj;jIsgjEj^vojCk@j[l;jIjzj=s#jWk8k*k.jAoMjUk,jQ|]b~#B6jGj-~#ET~#EGE~#Ew~#F&~#EHj-~#CxG~#C@jlk.k,jvjC~#9/f~#:Ij+|tjpj-~#9Xj1jCr'jdjzk*k,j[zojEk@k*k,k*j`q^j`k4k&k*j9m5UzXj?jdmyb~#8kjUjM~#Co~#DeU~#E.j#~#Cn^~#Dnj?k8k.k.k(jOsw3t9j;j-~#BljGk.k(k2jvjGpEjEjtjhp#j`j9~#8Gj5ooj[k.k0k$k,k(jl|ej=k>k.j|k,k0k,k*k,j9xgjhk,k,jE|$j-k2k,j|k4k*j;pOj3jzk:k8jzk$k2j5~#Brj?kDjrk6k,jWtxjpjrmijbjO~#C4j3kPjtk8k(j|jIp/jMj|jhp%jMjE~#AVjdk0k*k.k*j~jYl5jSk0jvk8k(jhkkj|j+~#7oj?k:k$k:jKkyjnk$k:jrjn{+jfk0jYp#jAk,jUxcjEk0j;o5jAk4k*kBjpj7n`j9j1~#;25p%jUk,k0k4k2j5l5jpjzj^~#;]5p'jOk2k*k.k,j5lEjdk,jty9j`k$jMp3jCk:jAviMu{%v]^ZY","jr_&$%$(WjY#######jE`+#$3NJj~7-,2m~%V6^/k*##%k.&OK<XTk,Y8K+*F3&jU[*(%%*ik4MQ4*gkD$<sQ#4Qjl##%k*#fij$k@d[e$jlUM>X_kPI^?LPNk*Y%?N+j^[+aNk>#v{Rj$fk<%%j`Y9Pk0`c]k(j)hJRjYf`*aak<Y[e#k,/^-JPHj[OW2/Hjb'0y7aj'$k.'%k<Yj*_k8YMXjtj/__kqY*Zj=hj'c#jG`j%cak4j7E$Z4jQW5@-ek0;%B{%&k.'k.O_jzj3iXk}`BXjM`%$j^j/JZkc[#VjEj%d_TjzWd4VjjQC%XTkg$/Vj`A'~#8j#UjS)&k04-j~j5:_)k.&*_kLj1RPkmb<ZjO^)XkXW;cj)j'j#eZk.fj#4]jfUWaj&kcM>*j[h#j&jj#~#<+ZSbjO#.Sjf$##k:hj0/Vj^h[N3jjj1&RcHl)'Tk(j/Ij4k6#jEj;5j0k4j/Vk<dPj2jdf5k(j;8j:jl(~#<A#cSSjh#j*dj-jC%$_jz[j7aj+j5/Xk*j/CLj6ki^%j.Pk.^j#j4k<[ZjCbCj.k0j3?_k$UP_jlj/j'LNk(U.]jr*~#;eVihj1j5%RWk(#YXjK`MN_jr#j3U9_j-hj+&j0Tk<WdLikX[>j4k.fbFPk0/b(j&ik&j#1U$NVjt`+%$j[U<ek8$~#:OZYj;j7#k0$jxj;Lj2j~5#j'Oj(j[Wj%Zj*kZ^94)TZjzf`j*8TkP[O3+<j(akPY:%;ak$9&8{7_&j#j1j5LUk&$k$j5Zj2k6A'2j+E*]jx&j-j0]k0j'fB6J%8@kDSM+2P#jU9G)LLj|#xLj6>/$09j3j[-hjM[j$#jY`W-D:E7%#j&j.k27+@=fU(c-b-X_kL'$$#*E)6Rk0WG*X#c()#,kJ9+6<tVH](5%._,M^2-6+QAj3#3#.%$&(]f#$jd^@%/&3Y,NJ;%##jYA+L6d-d&_&+0Q?g/Vj~Y2#1_-^0*/HkP%$$j*-'*k8=*@s-T+$6fI#$'k$#j*$(#+$$SX%%j=#MW:&/c4j1###j[W&X2=Q(j;#.#mC#S#","j30<.($G7(F26&'CC1,H*+?%9'0$'/jjj:D(7jA-j<<jC)j402%j%h)Fj$4)%$Cj%+8H)'-I=(6,*79.%/jnj2C`&j2*j34j28j)j)0j&cGj30ZN3bj#FNa87f`#Jj6#Mj3$D&G?4#k.ej2dj'j&-d_PU%]b^(ia?WCZV#j%j#>Z_9j/3j:@(7`h7LX8j#-9$1j#a;j1Bgj3LVj+^:R8U0%+fgR8bj%]_&j3?aj*j#j#c,a(3j=-R>(j#K*.&=j=##&'N[.#/^j0c/fEP>j5N%%dj&_)YYc]d`.Ra5WK]L*j#b2N5A=0#jE0O@j0j5&@j+R#ibj)gPj??j,#7Qj.a+dKT)W@RHbj7igUS/cg5`EXXbj%aX%j;1H%I=#j7LOWXaj5?Xj&^j/j.e-j1bNPZ=j3J#iWj#Cj0.UH#$#%#$$'#$#%'XU#d_((%'#$%kZj0:MQ$j44dj9Jj.Yh&]j8b7#8S:$j(d+/^e0Uj.Y*#&YTcd##'%WZ2S@a<j1j/2]@^.c:$lOZibj%>j.(WKj0B`j)aH=WEa<WjL`Zdj%i,Wj2W*#$)[a#TdbBPRj9G.j&g(Kj3;&Va4=^0],-.03(ksZ^#&'()(#)#$%''j#j*DU2##'b/DT+#TbbLj60E[Q1)0j.iACb)aN*/%0kiU5ej&j)IR/#%#&#%$#(7f0]Lj-N+Z8j+j#4_&'$#@OI-$8j6%1&#&B(#l#)U+%#X*$,ij=^_j8KQG/<*G1'%j$j83?/B$j%f$@3/)V]%j9&Z<M)#0H<j#W%Fj6<)-&.G;#<:jxE?Oi$jE='@D:K'B_<5j%b+_<dI***c_*Uj+3j&>j)5,B%;=Vj8-?)J<Mj3C%DjH=j;'7(j8X&Oj5#j4]G99ODR(S(V4-)*%5&:k6A`+NV6#'&%#?j;Y&PaD,+56<%EAb0j&@03I,2(1(4#/%(0#&#k<$(&"],c:["jI$'%$$&$)&%'$($#+%#$##$&+$&%%%$#&&)'#,''$'$#$$##+($%%$$#%$###%$#&#%#'*#%-###'$&$#%#%#*$%)%,%%%%%('*$)%'#*(%%)&&#%'&#+%##&'&##+$,$1$*$#-%*%%#%'(#&%%$$$&#)%##&$%$'#$)%(##%$##)&##-&(#+#&##%#$$##'$('###$(#)%$$$'#%$$'#()*-#$'%$$%$##'$&&-%,&3&*#-(#($-$$%##$$#'#$$%%$#%%(&12#/($1#*$&/.$#/%4#7#2&7$.$/%,$+%#*%'$$%#$###%#$%##$'%(#'$(*96&#=4$&=$4$#9$2$%-$2')$-6%9$,*1#$##%##&)&%$%$%&%#%&%%#(,$7':##;%<#9%2#3#0%-#0%#1':'%1#0(3%(##%##%#$'$$$%#'($'%&###&%,$$1%2#/)0$-'#($)%%%,%-%%.$$7#4%#/&,#1#&$&)'$&$#%'####&'$%#&#%$&)$,#&(/.-&)%$$'%%#',/$*#&5&($$%#+(#%$&+&%%&$'$%%###&'#%#0),$&/.#3./%.#-%##'#0$3%,$&5&&##$###%$####%##%#(%)#,+%%%2($)*#1'0#1#####%)$2$$/%###)&%'$(&(#/&%''&&#$&'&$#')#$#$###$#'(''%$+*#$%$'#&&,&/')#%#&&'#,&(1')#$#(#'%%#2&$5%#'(#$$$'+$',$&$&5((#+)&&#&#$#&%''#$$&$#''#$$%##'$$-#*(&%%#'+&$$-#,#&#'%%)$&('#$%-&(&%###*#%#","jG#'##&&$)$%'$($#)%#$%#$&+&$#%%$%&&')$*'%#%#$$#$%)&$#%#$#%&%#####&#%#%(#%+#%$'$&####%%,#%'',%%%%%(%($''%#((%%)&&#%'&#+#%$&)(%#)$*$/%,$#-#(#'$'%'&*%#%($$#'')&($##-&&)#&#$%###'$#$-#*#)#&'&%+%$,#+&*%#-%(.#'1((('%+&(%#&'(+#$'%$###$%%$&$1%2$3$.#1%#4#3&&$#%#&#%#$##%$#%%&&/2#1*$1#*$&/,$#/%4#5%2&5%2$1%.#)%#(#'$#####$%%$$'$##'#(#'$&*74&#;2&$9#4##7$2#%+$0''%)4%7$,(/#$%####$'$#$'$#$##%$#'$(*$7%8##9%:#7%0#3$.#-#0'%-'8')+#.(1%(#%#%$'$$'$$#%$'(#%%&###$%,$$1%2#-)0#+'/2$5%##4#1'%*((5%(##%'4'+'%.&)+#*&'$''&##&'$%#&#%$$'#.%&(/.-&))*$5%%#$25#&&.7$,)%##%%$,$-'#$#,&'$1$$&$&-##$0',#&-,#1,/)2#9#%#$$4$9&%0&5(#$#+%###$#$*$%/##**'+$,)%%%0(&+*#/'.#1)'%#$#&#4$#;#%#$$*%''#.*$/&%''%%$$.%&##''%)%##*#&$%(')#$+*#$%$'#&&*&-)'#%#$('#*(&1%)#$'#(#%%#0&$7'%$%$,$$'+$'#*($(5(&#))%%$#(,%&#)1#$$0&%''$$###%%$#+#*&&#'#%+$&$-#*$$$)%#)$&&%###-$*$%$%#*###","j[$'##$&$)&%'$&$#)%#$##$$)$$#%###&$''#*%'$'$#$#$%'&&%'$#$%$%#$%$#$#%#%(#%)#%$'$$$#%#%#*##)%*#'#%%('($'%%#&(%%'$&#%'&#)%#$$'&##)$($-*###+#(%&)%%B-1%%.+$$#'%4+'%##4--'#&##%$##'$##).)#)#(*-%<2)E#,#)'#>*-7#'B-+-'#8+/%%&'()%&'%$###$%%$&$*#-$'0/$*4,G$0))+##*%'%#$#%#$#%%&$+.#-&$-#(#&+*##+%0#1$*&3,$$-*%$)%#(#'$#######%$#%$##%%(%%$&(30&#70$$7$0##3$.##+$.''(/2%5$*(-#$%&'##$'$#$%##$##%$#%#&*$3%4##5%6#5$,#/%.%+#.#&5%6$(=$,&/%(#%#()%#$%#$###'(#%%&###$%*$$/%0#-',$+%DA$F#'+=%$&$6/13(N&%O:54=.4?&'((/$03'0+'#$%###$#%$$'$*#&$+,+&)23$H#%#57,,4'C%*+B*##?<+G$N1.)19$'$B)+7%&6'-)('*#$+,%-*-4-#F%##5)-#.7NC'-#0/#J$$#''$)?'#J$/?$',+$)%#'0&$'(%-%,#-68##%/A#,$#D%##'A-%%6<=)#-&%'#<2%)9)$$#''(B($#=%'-%&%'##)(#$%$'#&&(&-''#%#&&'#*&&/%'%$04/5#%%.&$).&7>);$#%%%'D3)$&1&&#)'8<101;#&%'B#*+?$#''$$##%#%$#)#(&$#%#%)$$$+#(&##'$''#&&%###+,%$%#(#####"],a:")#######G#&%%##%5+$#%#$$)%###g#####C%-#3%%%#$$)###%#$%#%#$###%$%#######%j&###C#/%-#-$$)%##$'####$%#%$###%####$%######j&###E$1-+%$)#$#%%##$%#%$###%#$##%#$#%#$%#$#%$##j$###C3%1'&&-#$#%%$$'####$%##$%%##$##%##$####%$###j$#C5/%$+#&$+#&#'#$#%$%$%#%#$##%#$###%$####%$######j$##G/*9#&/#&$#+&$#)#$#%#########%$########%$#########%#####j&###E(.;7(%'+%(##'%$#'################%$##########%######j&####C%D3?3##*1%##%$'#$#%%$$#%#############%#$#######%$#%#####j&####A#:7C#)&)%##$%#$#+$&##)##(%#%###&%%###$%#####%$##########%$##%#j&###?$C%-%$$%&$#%'&%)##&%$$%%####&%$'#%#$#$$'#%#$#%#$#j$####=69A#/'&&)$&$%%)$&#)##&%#$###%#######&'#####%$j$#######;%39',$1%##(##&#+$&+#$(%%#$$%%'##&%$##%%#%#$#%$#$##%#%##$##j$################=#+#(%%$.25#'E)&#$%'%$$$$$#%1#$*%%#%#&$#%'#$%&'#%#&&%)#%#####$#%###%$#j$#########S#2#&%)#&+:%%A#-)##$$$$$%#-##&#%##'###6#/#",f:"###################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################",i:"#35#5%#`j%#j%3%35#5%%3%%13#3%%13#35#5%%35#5%%3%%13#3`#`W%3%#[3%13#3%%13#35#5%%3%%13#3%%13#35#5%%35#5%%3O%KS#SU#U%%1%#S1%/1#1%%/1#13#3%%13#3%%1M#M%%KM#M%%KM#M?%ES#SU#U%%S%%QS#SU#U%%S%%QS#S?%/1#1%#j5j=#j=/++%%)+#+j5#j5j-%+%#j1+%)+%13#3%%1j-%1%#j)j1#j11%/1#1%%/1%79#9%%79#9%%7j)#j)%%j'j)#j)f%j#j-#j-j/#j/%%3%#j-3%13#35#5%%3%%13#35#5%%35#5%%3%%13#35#5%%3h#h[%dj%#j%j'#j'%%1%#j%1%/1#1%%/1#13#3%%13#3%%13#3%%1d#d%%bd#dW%^h#hj##j#%%hj##j#%%+%#h+%)+#+-#-%%+f#f%%df#fU%`j%#j%j'#j'%%j%%%j#j%#j%^%+%#j7j?#j?+%)+%+%%)+#+j;#j;j5%+%#j7+%)+%-/#/%%-j3%-%#j/j5#j5-%+-%/1#1%%/j1#j1%%j/j1#j1j)%j+j1#j1j3#j3%%+%#j1+%)+%/1#1%%/j-#j-j%%j)j1#j1j3#j3%%-%#j1-%+-%35#5%%3j-#j-%%j+j-#j-h%j'j/#j/j1#j1%%/%#j//%-/#/%%-/%13#3%%1j)#j)%%j'j)#j)d%j#j-#j-j/#j/%%-%#j--%+-#-%%+-#-/#/%%-%%+-#-j'#j'b%j#j+#j+j-#j-%%+%#j++%)+#+j+#j+%%j)j+#j+%%j)j+#j+d%j#j1#j1j3#j3%%j1j#%+-#-%#j;jC#jC+))j9%)%#j;)%')%+j9#j9j3%j5j;#j;j=#j=%%j;)%+-#-%%+j9#j9j1%+%#j5j=#j=+%)+%/j;#j;%%j9j;#j;j1%j5j;#j;j=#j=%%+%#j;+%)+%/1#1%%/j7#j7j/%j3j9#j9j;#j;%%-%#j9-%+-%/1#1%%/j5#j5%%j3j5#j5j+%j/j7#j7j9#j9%%+%#j7+%)+%13#3%%1j3#j3j)%1%#j/j7#j7j?#j?1%/1#1%%/1%13#3%%13#3%%1j/#j/%%j-j/#j/j%%j1j3#j3%%j1j3#j3%%+%#j1+%)+#+-#-%%+j/#j/%%j-j/#j/h%j)j3#j3j5#j5%%j3%%j1j3#j3j'%j?+')+#+%%)j?#j?j;%j7j;#j;j?#j?)%+-#-%%+j9%+%#j9+%)+%-j7#j7%%j5j7#j7j1%j1j7#j7j9#j9%%j7)%+-#-%%+j5#j5j-%j1j7#j7j9#j9%%j7)%-j7#j7%%j5j7#j7j-%+%#j1j9#j9+%)+%-/#/%%-j5#j5j-%j1j7#j7j9#j9%%+%#j7+%)+%-/#/%%-j3#j3j+%j/j5#j5j7#j7%%j5+%13#3%%1j3#j3%%j1j3#j3j)%j-j5#j5j7#j7%%-%#j5-%+-%/1#1%%/1#1%%/j/#j/j%%j+j3#j3j5#j5%%-%#j3-%+-#-/#/%%-/#/%%-j/#j/%%j-j/#j/j#%j)j1#j1j3#j3%%j1%%j/j1#j1%%j/j1#j1j%%jA'%'jG#jGjA%j=jC#jCjI#jI'%)jI#jIjC%jE)%+-#-%%+jC%j?jE#jE%%jCjE#jEjM#jM)%-jE#jE%%jCjE#jEj;%+%#jG+%)+%+-#-%%+jC#jCj;%j?jG#jGjI#jI%%jG)%+-#-%%+jE#jEj;%jAjG#jGjI#jI%%jG)%-jG#jG%%jEjG#jGj=%+%#jAjI#jI+%)+%-/#/%%-jE#jEj=%jAjG#jGjI#jI%%+%#jG+%)+%/jE#jE%%jCjE#jEj;%j?jG#jGjI#jI%%+%#jG+%)+%/1#1%%/jC#jCj9%j?jG#jGjI#jI%%-%#jG-%+-#-%%+-#-/#/%%-jC#jC%%jAjC#jCj7%+%#j=jE#jE+%)+#+-#-%%+jC#jC%%jAjC#jCj9%j=jE#jEjG#jG%%jE%%jCjE#jEj;%jS)%)%%')#)jY#jYjS%jMjU#jUj^#j^)%)%%')#)jS%jW)%-/#/%%-j`#jUjM#j`jU%jQjY#jYj[#j[%%jY+%+-#-%%+-#-%%+jU%jQj[#j[+%-/#/%%-jY#jY%%jWjY#jYjM%jSj[#j[%%jYj[#j[jf#jf)%-j[#j[%%jYj[#j[jO%+%#j`+%)+%+-#-%%+j[#j[jQ%jWj^#j^j`#j`%%j^)%-j^#j^%%j[j^#j^jS%+%#jWj^#j^+%)+%-/#/%%-jY#jYjS%jUjY#jYj[#j[%%+%#jY+%)+%/jW#jW%%jUjW#jWjO%jQjW#jWjY#jY%%+%#jW+%)+%-/#/%%-jS#jSjK%jOjS#jSjU#jU%%jS+%-/#/%%-jQ#jQ%%jOjQ#jQjI%+%#jKjS#jS+%)+#+-#-%%+-#-%%+jO#jOjG%jKjO#jOjQ#jQ%%)+#+%#jO)%)jO#jO%%jMjO#jOjG%jIjO#jOjQ#jQ%%jOjI%jQj[#j[+')%%')#)jW#jWjO%jS+%+-#-%%%jQ#+%%)+#+jY#jQjO#jYjQ%jKjU#jUj^#j^+%-%%+-#-/#/%%-jQ%-%#jU-%+-%/1#1%%/jQ#jQ%%jOjQ#jQjG%jKjQ#jQjS#jS%%jQ+%/1#1%%/%%-/#/jY#jMjE#jYjM%jIjO#jOjQ#jQ%%jO-%-/#/%%-jM#jM%%jKjM#jM%%jKjM%jEjM#jMjW#jW)%-jO#jO%%jMjO#jOjC%jQ%%jOjQ#jQjW#jW)%)jQ#jQ%%jOjQ#jQjE%jQjW#jW'%+j[#jSjK#j[jS%jS%%jQjS#jSjY#jY)%+jS#jS%%jQjS%jSjU#jU%%jSjY#jY'%+j^#jUjK#j^jU%+%#jUj^#j^+%)+%+jb#jUjW#jW%#jbjU'jU%%jSjU#jUj^#j^'%+jb#jbjY%jY%%jWjY#jYj`#j`)%)j`#jYj[#j[%#j`jY'jYj[#j[%'-%#j[jf#jf-%+-'+%%)+#+j`#j`jW%-/#/%#j[-)%jW#+%%)+#+j`#jWjU#j`jW%+%#jQjY#jY+%)+%-jW#jW%%jUjW%jQjY#jYj[#j[%%jY)%+-#-%%+jW#jWjM%jSj[#j[j^#j^%%j[jd#jd)%/j^#j^%%j[j^#j^jO%j^%%j[j^#j^jh#jh+%/1#1%%/j^#j^%%j[j^#j^jQ%%-#j`%%-+#j^j`#j`jh#jh-%/j`#j`jb#jb%%j`%%j^j`#j`jQ'j^jf#jf)%+j`#j`%%j^j`#j`jS%%)#j`%%)'#j^j`#j`jh#jh)%+jp#jdjW#jpjd'jb)%-jx#jhjj#jj%#jxjh'j[jh#jh%%jfjh#jhjt#jt)%%-#+jz#-+#jnjp#jp%#jzjn'%+#jn%%+)#jljn#jnjv#jv+%/jz#jzjr)%+#jn%%+)#jljn#jnjt#jt+%%-#+jt#-+#jnjp#jp%#jtjn)%+#+)#jl%%jjjl+-/#/%#jfjn#jn-)+%%)+#+jh#jhjd%+%#jd+%)+'+jd#jdj`%+%#j[j`#j`+%)+%-/#/%%-j[%jWj[#j[j^#j^%%+%#j[+%)+%1jY#jY%%jWjY#jYjQ%jSjY#jYj[#j[%%jYj[#j[%%%+#jY%%+)#jWjY#jYj`#j`+%/1#1%%/jY#jYjK'%-#jW%%-+#jUjW#jWj`#j`-%1jj#jWjY#jY%#jjjW%jW%%jUjW#jWjM'jUjd#jd+%/jl#j[j^#j^%#jlj[%j[%%jYj[%%+#j[%%+)#jYj[#j[jf#jf+%/jr#j`jb#jb%#jrj`)%+#j^%%+)#j[j^#j^jl#jl+%%1#/jt#1/#jfjh#jh%#jtjf'%/%%/#/-#jd%%/-#jbjd#jdjn#jn/%%5#3jr#53#jhjj#jj%#jrjh+%/%%/#/-#jb%%%/#/-#j`jb#jb%%%1#/-#1/#j`jb#jbjd#jd%+%+%%-#+)#-+%%-#-+)%+#+)-jI+)'jK%jAjK#jK'%'jM#jMjG%jGjM#jM'%+jU#jMjI#jUjM%jIjM#jMjO#jO%%jMjS#jS)%1jM#jM%%jKjM%jMjO#jO%%jMjO#jO%%jMjO#jO%%%)#jM%%)'#jKjM#jMjU#jU)%-j[#jQj?#j[jQ'jOjY#jY+%5jQ#jQ%%jOjQ#jQjS#jS%'%1#jQ%%1/#jOjQ#jQjb#jb1%%5#3jl#53#jUjW#jW%#jljU%%5#53#jUjW#jW%%jU%%jSjU#jUjW#jW%%jUj?'%-#jS%%-+#jQjS#jSj`#j`-%%7#5jh#75#jhj[+%1#jU%%%1#1/#jSjU#jU%%1/#jSjU#jUj^#j^1%%3#1j^#31#jUjW#jW%#j^jU%%3#31#jUjW#jW%+%-%%/#-+#/-#jO%%%/#/-#jMjO1jC-)%)#)jK%)'%j9jI#jI)%%jK#jIjE#jKjI%'jI%jCjI#jIjQ#jQ'%+jf#jMjE#jfjM%jM%%jKjM#jMjd#jd)%5j|#j^j`#j`%#j|j^'j^%%j[j^#j^%%j[j^#j^j`#j`%%j^j`#j`%%%+#j^%%+)#j[j^#j^jp#jp+%%/#-k$#/-#jjjl#jl%#k$jj'%-%-+#jhj|#j|-%9k2#jvjx#jx%#k2jv+%3#jr%%31#jpjr#jrk*#k*3%%;#9k0#;9#jxjz#jz%#k0jx%jx%%jvjx#jx%%jvjx#jx%%jvjx#jxjz#jz%)%/#jv%%%/#/-#jtjv#jvjx#jx%%%/#/-#jv%%%1#/-#1/#jtjv#jvjx#jx%%%1#1/+%+%+)-jd31'k4#k4jv%jSjv#jvk4#k4)%%+#+k0%+)%%+#k.%%+)#k,k.#k.kJ#kJ+%%=#;kk#=;#kFk(#kkkF)%9#kB%%%;#97#;9#k@kB#kB%%%9#k@kB#kB%%%9#97#k@kB#kB%%%9#97#k@kB#kB%%97#k@kB#kBk]#k]9%%=#=ke#kJ%#kekJ%=;#kHkJ#kJke#ke=%%C#Akm#CA#kRkT#kT%#kmkR3%5#kF%%53#kDkF#kFk]#k]5%%7#5ka#75#kJkL#kL%#kakJ%%5%%5#53#kJ%%53#kHkJ#kJk]#k]5%%;#9ka#;9#kNkP#kP%#kakN)%7%75#kJkZ#kZ7%%=#;k_#=;#k_kN%%=#=;%%=#=;%%;#kJ%%%;#;9#kHkJ#kJkL#kL%%%=#;9#=;#kJkL#kL%+%7#kF%%%9#75#97#kDkF#kF%%%9#97#kDkF#kFkH#kH%%%9#97;%G#GE%%E%%E#EC%%G#EC#GE%%E%%G#EC#GE%k$E+%A#?k(#A?%%A#A?%k&?'%=#=k&%%=#=;%=;%%=%%?#=;#?=%%jz#jzk8#k8=%%=#=k8#jzjx#k8jz%%=#=;%%=#=;%=;#j^jv#jvk4#k4=%%E#Ck>#EC#k$jh#k>k$%%k$#k$C%jfk$#k$j~%%A#Ak@#k&jh#k@k&%%C#A?#CA)%?%%A#?=#A?#jz%%%?#jxjz%%?#?=%%?#?=%%?#?=#jv%%?=#jtjv#jvk.#k.?%%E#Ck2#EC#jzj|#j|%#k2jz%%E#EC#jzj|#j|%%%C%CA#j`jz#jzk.#k.C%%G#Gj~%%I#GE#IG1%=%%=#=;#jn%%=;#jljn#jnj|#j|=%%?#=j|#?=#jnjp#jp%#j|jn%%?#?='%=%%=#=;#jj%%%=#=;#jhjj#jj%%=;#jhjj#jjjr#jr=%%?#=jr#?=#jjjY#jrjj+%;#;9%%9#jbjd#jd%%%9#97%97)%5%%7#53#75%%7#75#jWjY#jY%)%3%%5#31#53%%5#537%=#=;%%;%%=#;9#=;%%=#=;%%;%%;#;9%;9%%?#?=%%=%=;%%?#?='%=%%?#=;#?=%%j##hj%#j#h#j%=%%=#=j%#j%h%%?#=;#?=%%?#?='%?#?=%%?#?=%%=%=;+%7%%7#75#QS#S%%%9#75#97+%3%%3#31%%5#31#53)%3#31-%+%+)-%)#)'"},spoon:{n:1579,t:10440,s:.0017661,o:[-.5796,-.1589,-.5796],p:["oRMj#Sk/[j%j#GkjYj#j%GkjYj#j%Em5Qfj'j#j%d[nsMhj'hj#j%j#j%OodOj+fj)hj3Sj3UojQSjIYj#j%fj'Sn4Wj#j#j%[n0Ihj#j'j#j%j#j#Op@Mhj#dj)j#j#`j1hOq9Yj1[j#j#j#j#j'`j-^q[fj+j#hj#j#j#j%j%j'j+?q~Yj#Qm_Mj'j#Go^Yj#j#j%^n:Qfj)j+^j)j-`WpRWfj#j%j#j)fj'hj#Wr$Qj7Ufj%j#j#j%j'fWj7QrqIj5hSmaQhj7UEs`j'hOo:Mhj%KsQQUplIfOp6Gj#j#j%Km~Kj'hj#j#j%j%hQpLUhj#j%j#j)fj'hj%Ur(Oj9[fj#Qj[Kj#j#^j7OsOKj9QWo,YQj9Kt<?j;QpdQIj/tRhUr+Ej5tRMMs$Aq7[dj#j#j%f^obMfj3^j#j#j#dj1dQqxOj7Wdj'j#j#j%j)dYj7OsKKj9OYo.YOj9Kt>j/GQppOIj1u+;jC?r?Mj;7unGj#sZKhutOKsyIOpP[j#j%In$Oj#fj3Yj+dj-QpVYj/[j'j%j#j#j)dj%hIriIj7dSmkGhSj9Kt6=j;QphQIj/u)=jAArAKj=7upj/3si5j3v6j3;tKfv*7uD1q9Wj)j#j%dOoKEj#j#dj-j#h^j-j+GqrMj9Qj+fSjUOhj%Wj3SsKIj9WIouQj;EtLj3Ar3Cj?=uj5j1sc5j1v4j79tCj95vZMu6h=vP+v=)r_Ij+j#j%j#j#So[Kj%j'hhj#j#j#j+fQr&Oj9[UmVMhj9Os`Cj9OpfSj5Cu)9j=CrGCj==uvj/5su9j5vi1j5u,j/+w??buL3j-wI)w$5rkYj#j#j%j#j#`opQdj)j)hj#j#j#[j5Yr4Mj7j%Cn=j#j/QsjAj3SptCQj7u3;j?=s&j19v*j19t#7j=vu/j/u8-j1wKj'3umj+wS1vz5rkYhj%j%j#j#`opQbj)j)j#j#j#j#^j3Yr4Mj7j%An?dMj9slCj1Uq>Mj5u3;j?=r~;j3v,j39t=j7vw1j/u:+j1wKj'3umj+wS3vx5rcQj#j#j%j#j#WobM`j;`hj#j#j%j+dSr*Oj9^Qm_Ij-j-QsbCj7OphMj;Eu+;j;ArKIj99u|j/9sw7j9vk/j5u.j/-wA1j)uN3j-wI'w$5rZMfj#j#j%hMoOEj+j-bdj#hdj+j+GqvMj7Qj+YkyYh[j/UsOIj7YIo{Qj9EtyEj9Ar7Cj?;uhj-5sg5j1v:j7;tKj55w3/j)u>`Cw9CKv?+qpKj#j#j%Mn,Oj-j'dhdj)j'Sp]^j1`j)dj#hj'fj3`IroIj7[o$YSj9Kt<=j=OppOIj1u-9jACrEKj=3urj1/ss9j5vDj3=tQ`v&3uH/q|Yj#j#j#j%j%hGp>Oj#j%j#fj'dj-fj#Wr$Oj7^fj#Kk:^j#^j7OsQIj9OWo:QSj9KtDj1GOqR=j;Gu^9jAArGKj=5utQ^seS[utOItf/q1Qj#j#j%Sn0Wfj#j)dbj/fYpVUj7Yhhj'j#j%^j7Ur0Oj7Yj'Ql/Mj+`j1MsSIj9OWo:QSj9KtB=j=OppOIj1tVj%Mr3Mj95tw?scYAqhIj#j#j#j%j#Mnw`dj'hhhj'fbp]Uj7Yhhj'j#j%^j7Ur,Oj7^fj#Kk:^j#^j7Orwj1QYn~YQj9Kt2Cj3WpOUj1Kt4MhGqLYOq)Kj#j#j#j%j#MnqWfj#j)bdj/fYpNOj#j%j#fj'dj-hhWqtEhj+fj#j#j%hj%fj3`IrZCj3j%bfj%j'j)ddj/^YraIfdk,Uj'[k.WdSoYQj#j#j#WmO[hj%j#j)hhGoWOj'Ol7KhUotbdSl9Ubj)=pDKj=Uj+hj-Wj?YCm/1j<[bbkxQ[jE`OlgIl)GloQ[jO[Wk;[Ij(+j.QdYk9kTkK9k0k3?j-KjqGj%Kj}=jSEk;kHk7Gj+Oj65j6Mj'Uk3kHk=Mj/SjDCj8Cj3Ek#5jd=k57jb=jVj#Ej6IjBIj3Ok/3k,k1?j3Oj{Aj1Kk#1k*k3Ij1QjBEL^Gjw9jS?k+7j`=k)Gj/Ij45j:Sj%[kAkXkISj'^k'Ej'Kk#Sj'[kKkkkbk]kCIj+Qk#Kj'Sk;kZkQ;k6k;Aj/OjuCj/Ej}7j`=k37jf9jXj)Aj:QjH9jW?k-3jf5jRj'=j2IjD;jSAk/3k&j_j%Gj4CjBAjKGk11k*k+=j1Kj6?j@CjGIk7kBk1Ej+Mj69j<EjAMk9kFk5Gj+Qj61j8Ij9Qk;kLk=Kj+Sj6+j4Kj3Uk?kRkAMj+Wj8'j4YbbkAkVkEUf`j<+j6Qj)[kCkZkKKj?OjD9j>Qj)[kEk_kOEjQIjPMjJSj'[kEkakSAj^AjVhAj{Sj'[kGkekW=k.jgj#Ij{Qj'[kIkgkU9k6k7?j-Mk#Qj'[kIkikbkZk?Ij'Qk%Kj1Ok5Aj`GkAEjIQk/MfSj:Cj6Cj/GjsIfQj,'","nE&$'K##)?)'#&&kY(#))b24'##%;j%:&)0#1(#;S%S#@$=#J&O)&#'#&'#&lP*(#'+j'08+0#))/3j%<$6A$$+'6#=O%/2'$#%(1.%j%SP'8,$-9(UX9C#$*$+'#.m3*&$))j#02.(#'/13h66G.0#//H77j+856#6*$+9&769U%%(:&='$+AGKJ<(?A)DU$($)',mv&&$')f.6.(#'15/d8:Q0##$1R=7j':;64.(#'/37<;j1<166&774?Q%):(970fKH07*S$*)'n*(2*$+3)j'.FW0(#'1XE1j#<A4@*(#')A5@=j+>7::$9;8?U5::(=92j=:%6*A(3YUR%EHO)*&-#nm&#''d.<2*#++C/bFS480#-;5VM3SFGF*$+=A<AWD7>$==:j?<#:(A&9W/2,3,j+%>EG'$&)ns(,$+/)j#.B<h*$'/]I1f@G8D,$#%+=?LIj%B=J0/E<GK;D*G,?W@70A8j%#:='?j5L4`TQ()&ng,4*$+11j%:B^6*#)3]C=dDE@8#/GFEj)F;D&G@Gj5>'D&=*GM5@,E*jE>$'0?UUc,A(K)'&no22*$+15j%>B^6,#+35PAfFEH,-ILIj'FAJ$7M8j5F'<K:CY/F*?'jAH-*9&`7NC*O)$%ns42*#)17j#>@[4,#)37PAdDEH,-C?<j'FAJ9I8j5F'<CA0Y-F?$j?F-*9(b5NE*O)$%no02*$+13j#:@W2*$+3]A?fFEB4$/KLIj'F;D&A8Ej7F-D&E0ES5F*=#jC<$%0?^I_.C&K)'$ni(0*$+1)j%0H[.*$+/]I1f>E8D*$)=ANIj'B=L./E<Gj1F3D*E(=M744A6j'$<C#=j)-H6dTG1.-(nc(&#''d.D.h#i/=9`HU<8&#%7;TM5QFGD#;A>AWD7<&=?:j=:$:(C.CS/0.7&j'&@KK#&$'n**4,#)7-+d2FY0$(--Z?;j#<?<6,&%-7=@=j+@7:8&/G:AS5:<=5,C^:%8*A%$j#UV*[HI',-&m~((#')f*@**d_+A-d8E2*6'+13D9j%<=68*$+79>;j1>368&=-.=W$%:(97,dCH(?9%1&%$,m+*.&#'+-`42.W#V-17f6?.4/*%+1@7j+:7002()/3/67d104&3/,=`3:(09CNI/&*-%(lH,.(#'/+d:%2&SN3&;j%:$7.0+&7>13j5@('&#####'$#=M%G>0-$#'.1G.DK-$&%1%0&)&$kb*($)+b8%8$;&;1W8':(?'#j#Q'4%/%J?/%)+E%B,,$,j'#kd*$+j#::&;9Y%$%M=G#:Dh#*kW#bH(IW$j-=BE3+6jo2$/K<(=j+#MC)@k##dL(I^#WO)JW%jy4&5K<&;j'G'<S#2j{#fN(Kj#=DM;3Dj6:.CM<?WQ)L[#k'#/WH*=j)=+<E7%2j{#[N&Kb#j#?'>C1%.k#F(E^#j)#I=':k#>(?S#j/;@G7-:ju2$1I:*=j%E):O#2jy#dH,GYI+:O$2ju$fL*I^G>['8jw$bJ*Ij%;@E9-<jw$`J*If#GA+@j{#^J*If#KE)Bj}#[L(Kb#QG)Dk##YL(Kb#UI)Fk%#WN(Mb#YO'JQ#j}L(K`#^K'FO%k%J(I`#bI'DQ#k)H(G`#fG%8I#0j{F(G^#j#E@U'4k#D(E[#j/=BE3-8k#D(C[#j)#G;):k#6$3Y8,;j)9):G3%.j}#j'>*;7C'>`#","3$$',(#)-&$#''f&#''(*(.$+1)%,:6&#%5;/*81BK#X+79-$)e)%*CA#j%*&$))',0:$#'15/%.D2^,#'/VE1*FS28,#+75TG,6?@.(#)+A435$:<($)?;+d*(#'+%020(#)/11#8:Q0###/R;9+<A2B*(#'+A5B=*FIH,$)IHK9F)44$1A8K,8<$19=j'(*#))&02(*#))/3&66I0.$//H77':=84.(#'/57<;1>7<8$9;8?*D7>&??>#'4$90=8<E&j=<#$#%$;+>$9(,#+'6%;#876#8*#)9$7671>386&772=67:<&;;4A>#8(A(;$:)07#5:<(=;j)*#++.8#%,$#3,94$10')#(*5.)?D#'*<$39/,;B#):(97.7:%8(A(3012.5,$->E,%#.#j;6+##'='>*#)*$5%,&;*0-2+:.$-;####5:'$:?###&%%###;:#$%##$%:;%=>%$$9L$Q#b6)#$%####($-#$%'%*######29(#######$)&36'#:9%#&$)###?<$'%(14'4;*5#2#j##########-*$####%$####%:9&-(#+*#@=)$###:7+&###B?'####%$#%$%$####j##%###$###(+$##########%=>####&-(#####)=B#############%$##%$###j%##########$####$&+###$%#58&$-####/0$'####?@*-#$%/4):;$#&)#129:'##$%I=)###$<$=$*/##%,+':-1,1*;':$%#$0;(%?D###FG'&##%81(3&%#$%=>#<*=+$)46AAN#[-/#*.17*-8%9,'$#)(#(/#.)&%#<?%$#32.+:?%$;)86-49$9+@##%,/18))(?F+$$7#C;$###'<0-;%6-1('4=02#96113)(.2.760?077'<*-<54;=<4-B-=#;)@-B+5&/*'B;?@%I++#(*';$3'PM2'8'7>/5,)$*0A6&;<97+%*68?:0?6;;%.F;>-C6='<>;/05)@#>G&36@j'+/)#&.*+71/V%U,04#9B1+9(*00C8(=@=9-'&*8<A:7BA;'<>=@%A6G'</@,=93,:<f+-)#&,*'-A)+a`,>.$1IZ/$%$(Y>:,3MV=%2$3'8SJ4%?.53&@$?-0,5J,+;=%0$1%'<Dh)-#**)+A+#&@.,+1C/%,<8-3(<$5326+&S<-#.;N'*d#7;%:*=?%<<'E+F,;$6=83%=-#C$$)###:;9:##IA)<57-:$##$#%Q#=#####$&#'5#=?+8/9/<($<;%&;G#3)#(*>G/8)'U;#&%;<#*%)3$^$>?%58%:*=A<(9I%3'#&$#):(=E4(3O%##$#######j%#####)=B07(#I?+:351:&#C<()6j1######$@='&7[########$#%j#######89;:$%j############j############j############j############Y#3'#&######;#Q%#$########j%###$#######j%#####$%89$%;Q#########$%j######(<C16)#j############W=':7;':,;)<DA'>f#(5%0(1%.(#"],c:["jx(#+$*%/#**)/$#(,-)*)',*/',&'-$,$/#.##)-*,)/(.'#+'**+-*,'+)(,)-4%++*,-).$%&'-%,&/%0'+,&-)$,#/$.'-.$-)(,'-(,+-$0#-',(++#&'$.'/4%)+&,'-.$'&#-)(.-).%-&&('+%**/'0#3&#(*+)&*'-((-.#'&)+&*'($/'$*+%&,)+2%)+$.'/0$)(#+)$.'-.%-$&,')+$0)-0#1*+$.&%$++*(3$.&/)$03*(1$01&('&$)+(,)-,$&#+)$.'/0%-#(,%)+$.'/0$3*+$.$#$++,(3(&&-)&0/%$&+(*%+'$&($/'&(($5*,-)2%+)(*)-2#)(#)+$.'/0%/('&,#%-,#/,(3%,&+)(.-'#&)*&%')#,$%%-$0%-%2#/)*,-+*&&#+)$.'-.'+#(*#)+#2)/0$3*)%.&$+-2$3$&)(('#%).$)$/$2/%#'4))'#*%()+*,-),#&#+)$.'/2)+#(*#'-,$/,-%,&+'0#)''&%*#'&/#2$/,#10/#.)+2%/,#%'()+*,-).'(#)+$.'/,#-$&,#%#'+,-%*(-'**)''$,'%(1#2$1.#10#10/%01.%#'()+*,/'.'(#)+$.'/,#-$&,#%$'-,-%*(1**)''$,$+(1#41.#10#10/%01.%#'()+*,-),#&#+)$.'/2)+#(*#'+*#-,-%,&+)4%)''&#(%%&/#2$/,%/0/#.'-0#/,#%'&))*,-)*$&#-)(,'/2)+$&,%+)&)0$3,+#,&$-+2#+'#&'($%#-$0#+&/$2/%,'-4)+,+'*%)%*,-+4%-)(,)+0#)(#++(,'/0))()&,##'-.&3%.&/%&,-%$&)*#%%)#.$)%)$0'/%4#'+)*,-)0#'&#++(,'-0'-$(*'+)$&'0%/*-$.&%$-+2$5,&$1&,'+%(&+(('+%&(&%/#&.%/'*,-+4'+),()+0%#$'))(.-).)+((('-'$#2++*+$.$'$++0&3$.$3#$03.$1&.%/(#(#)')*,-)**)+%**/'0'&$-)#,&-%.-),&#))$&)&.++*#*')*+),&/(*)+',(-*&'/(()'%**/%*&)+#.$-#.)(%++(*#/(,-+0$%-',*+-,*1%&*&-)#,&-',(/)(,$++0%/#.+)&'&,$1#$'(,%1*,''''$%**+#+$(%*#/%&'&*#/$*$+'(%&*)-$((-)*'('()*$3&*#-%2##$+-0/0$32%1%2$/'0$3%212%1#.%&#-)210#1#,),$1'2$3#0$5$0/'0)*$1'2$30$1'2$/)2#10$1'0'(-'0$3%2#1%2$/)0%$&/).-.&/)2#-'.&-+,+,-0#-)0&-+.-.$10$/)2$/'.$1%0$1%2/%0)&$/'0$1%2-'0'$$/'0$34/'0'$$/'0$32$/'0%#$-)./2$/'0%%&+),/0&-)0#'&+)*-0&-)0#'&)+*-.(-)0#)(%/(+.(++0#)('-(+,(+)2')*%/&)*())2')(#-$)*&)'0')$(#-#'(&+0%+#*$/#'(&+((#+#(&-%'&%(($+%(&-%&&+#(&-$(&+*$/(&)'(&)(#","jS.#3$2)7$..-3$%005-0-'2,5+4()3$2&7#8%#-1,2-3*6+$1+2./3,4)1+*4-3>'1-,43/8&%&)3)4*7):'34(5-&4$9&4)58&3-*4)7,411$:%3+6*/3#,-(6+5<#/1*2+38&+*#5+,43-6'3&,,)3'005)6#;(#*.--*.+5.*16#+*-3*.),$5+&0/)(6-1:#/1(6+56(-*$1/(6-38'5&*2'1-$:-38$;,-$8&'&/10,=#8(5-$:=.,9$:=,,-*(//*4-32$($1/&6)58%5#,2%/1(4)58$;./#6(##-14*?,*(3+(87'((1*2'/-((,$7'&,,$=,41/:#1/.0/1:#-,$-3(6+56%5*)&6#)10#54*?#2(1+(83)#(-.*')/$4&)'1$:%7'>#7+.23/.(($1-&6+58)1$*0#/1$<-56(=./#2*&11:&;$&+,,)%%/8&/(7#>7%#)>+1'#.%,-/.25+2#($/1(6+5<-3$*2#+32&701%0*1+<#/))(%,$)(5#<$74%;<9#8-1:#94%%).1-.25+6)*$/1(6+52#3$(4#)&+145%.*1),0+)+&4+),7#<$96%9:#;:9%896'#).1-.25+6)*$-3(6+52#3$(4#)&'545%.*7,0+)+&2&3,7#>96%9:#;:9%896'#),/-.25+2#($3-(6+5<-3$*2#+12%323%0*3)<#/))(%0''(5#<$96%;<9#8)5:#94%%)*--.25-0(&#1-(6+5:-/$*0#1-*-8$;01#4*$3/<#1+$(+.&)#1$8$1(5#>7%2)3>+10--0%+'.23/>%3-*4/1:#+,%//*4+56+/,+(4##-38(?#2*7',23)&(+.$')+$4&/%/&8'7%>#)/-.23-8$)(%1-*4+5:+3(*0'1-$*-:'503$6(%#/1:&?0((;*2)1',*3.*'1),**'7%*6%9'.23/>)1+0.-18%%(+-+,43-6/-*,*)1)#$:-103(6$)&3-8(?&8$=%(8?6(;*4%7*$,#-++.25+0.+1)005+:+(&3-%4*7%63+0*$//&,1*6/1.$.)/23-4*7*0+1)0.5.('9,.-+'2,7%2&+1#6&5#4+,%1/(2#7*45-8&'5'0011009)*2&3/$4(7'2*5+*4#//:%9%81+()&4$9#&)*2%9.2+'-)('0,-#3&.)0#5)*)*0'5&0$1+.'*.-3$,.3-,',-.+.&=(.#3%<%#&1187:$;:'9%<$5-:&=%<;<'9%8'*#5+:9:%9%4-4#7)<$?#<$?#:7':/0#7)<$?<#7)<$7+:$=<#7):-.5+:$;%:$;%:&7+8'(&5-658$5+<#5+8(5-2123:#7):&5-456(=<$7+:&5+6&;%8&;%<7)<-(&9'8&;%<7':+&&7)8&=<5+<+&&7)8$;:&5-<)#(5+67:&5-<'%(3-458(5-<%)*1/238(3/<#+*-3016*11<#-,)5,/4,/3<%-,'5*-2,1/<%-,%7*-0*/->)-,#5&+.*-+:++#.$7$),(18%/#,&5%'*(1.*&1%.(5''&',,&1%,(1'((1$**3&,(1.&5**/',(/.#","j%.%1$2)7#0.-3##.25-0-'2,5+4()3#4&9$8%#-3.2-5,6+#/+2./5.4)3+,4-5@'1/.43/8&%&)3)4*7):)14(5-&4$9&4)58&3/,4)7,413$<%3+6*/3#,-(6+5<#/1*2+38&+*#5-.43/8'5(,,)3'007)8#=*#*.--(0+5.*38%)*-3*.),$5+&0/)(6-1:#/1(6-58(-*$1/(6-38'5&*2'1/&:/18$=./$:&'&/10,?$8(7-&:?0,;&:=*.-*(//*4-54#*$1/&6)7:%5#*4%/1&6)58$=.-#6(##-34,?,*(5+(:7'((3,2'1+((,$7)(,,$?.43/<#1/.0/3<#-,$/1&8+78%7,+(6#)10#52,?%2*1-*83)#&+.*')/$4$''1$:'5'>#7-.43/.(($1/(6+58)1#,0#/1#>-78(?0/#2*&11:&=$(+,,)%'-8&/&7$>7%#)>-/'%0%,-1025-2$($1/(6+7>-3$*2#+32&703%2*1+<#/))(%,$)&5$<$74%;<9#8-3<#94%%),//025-8)*$/1(6-52#3$*4#)&+145'.,3).0-))&4+),9#>$;8%;<#;:9%896'#).1/025-8)*$/1(6-54%3$*4#)&)345'.,9.0-))&2&3,9#@;8%;<#;:9%896'#),//025-4#($3-(6+7>/1$*2#+12%325%2*3+>#/))(%0''(7$<$96%;<9#8)7<#94%%)*/-025-0(&#1-(6+7<-1&*0#1-*/:$=21#4*$31>#1+$&),()#1#:$1(7$>9%4)5@+10/+0'+'025->%5-,4/1:#+,%/1*6+78+/,+(4##-38(?%4*7',23)$*+.#%)-$6&/%/&8'9%@#)1-023/:$)(%1/*6+5:+3&,0)//&(+:'725&6(%#11<&A2((;*2)3'.*3,,'3',(,'9#*6%9)0231@)1-2./1:%%(+--.43/8//,*,)3)$$://03&8$)&3/:(?&8$=%(8?6(=,4%7*$,#--+025-2.+1)005+:+(&3-%4*7%63-2*#-/&*/(8/1.#0)/23-4*9,0+1+2.5.('9,.-+'2,7%2&+3$6&7#6+,%11*2#7*45/:&'5'001320;'*0(3/$4(7'2*5-,4#/1<%9%81-()(4$9#&+,2'9.4+'-)&%0,/#1&.)0#7'*+,0'7(0$1+.'*.-5&,.5+,),+.+.&?(0%1'>%#&1187:$=<'9'>$5-:&='>;<'9%8'*#5-<9:%9%4-4#9)>$?#<$A$:7)</0#9)>$?<#7+>$9+<$=<#7+<-,3+:$;'<$=%<&9)8'(&5/878&5->#5+8(5/4125<#7+<&5-456(=<$7-<&5-8&;':&=%>7)</*&9):&=%>7)<-(&9):&?>5+<+$(7+:$=<&7+<)#(5+69<&5-<'%(3-47:(5-<%)*1/25:(3/<#-,/1038*3/<#-,)7.16,/3<%-,'5*/4*//<%/.'5(-0,/->)-,#5&-.,-+:+-$.$7$+,*3:%/%.&5%),(1.*&1%.&5%'&',,&1%,(1)*(1$**3&,(1.&7,*/),*/.#"],a:"j-########################################$#%#####$%####$%####################&####'####&#######'###$$####%$'#####$###%####################(###%#'####&#$#%###$%'###&#####'###$#$##%%###$##%####################(%###$)####&$##%####$)###&#####'###&####'#$#$%%##$%############&#$###)####&#####$#%$)###&##$#%'##&####$)##&###'###$##%##$#%##################&$#%$%$%'####&##$###)###&###$)##&##$)##&#$%'#$$%%#$%############&#$##)####(#%$%$%###'###&##$#)##&#$#)###&$#)#&##'##$$'#$#%############(%#$#%'####&$#%##'###(#%#'###&#$#)##(%$#)##&#'###&#%%###############(#%$%$#)###&#$#%'###(#%$#)##&#$)##&#$%'##&##'#$$%%###############(##%##$)###&##$%#'##(%$#)##&$%#'#&##'##&##'#$$%%###############(%#$#%'####(%#$#%'###(#%#'###&#$%'##(##%'##&#'###&#%%###############(%#$#%'####(####%##'###(##%$)###&$##)##&$#%'#&##'###&#'###$%###########&$)#####(#######)####(####)###&$###)##&#$#)##&###'#&##'#$#%############(#####)####(########)###(#####)##&##$#)###&###'###&#'##$#%############()#####(#######)###(#######)###&$###%'###&#$%#'#$$#%%##$%##############(#)#####(#######)###(########)##&#$#%#'###$$#%%###$##%#$##%######$##&'%####$&##$%#'#%###(#$%####'%###$$#$%%&%#%%###$#$%%$##%#$################$%#$%####$#%##%$###%#$###%##$###$%###$######%%$$'#$##$%#$###%$%#%$########$#%%$#%#$%#$###%$#%#$%#$#%#$####%#$%#####$%####$%########$#%#$%########$%$%###########################################$%######$%#$%###########################################################################################################################################################################################################",f:"###########################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################################",i:"#%b#+-#-%#`+#b`%%`#+-#-%%%`#+%#`^%)+#+`#`^%-%#Wj%#j%-%+-#-%%+-#-%%%j%#+-#-%#j%W%+-#-j%#j%j#%bj/#j/%%j-j/#j/%%j-j/#j/j1#j1%%j/%%j-j/#j/b%%jG#13#3%#jE1#jGjE%%jE#13#3%%%jG#1%#jEjC#jGjE%%jE#/1#1%%/1#1jE#jEjC%%jO#57#7%#jM5#jOjM%%jM#5%%35#5%#j7jM#jMjK%35#57#7%%5%%35#57#7%%%jO#5%#jMj7#jOjM%35#5jM%%jS#79#9%#jS7%7%#j;jS#jSjQ%57#79#9%+79#9%%79#9%%%jU#7%#jSj;#jUjS%57#7jS%7%#j?jW#jW7%57#7%%57#7jr#jWjY#jY%#jrjW%%9#97#jW%%%9#97#jUjW#jW%%%7#jUjW#jWjY#jY%%%9#75#97#jW%%79#9%#jUjW#jWjj#jj7%79#9%%7jW#jWj?%jCj^#j^j`#j`%%j^%%j[j^-jU%%jSjU#jU%%jSjU#jUjC%%jl#35#5%#jj3#jljj%%jj#35#5%%%jj#35#5%#jjjh%%jl#3%#jjjh#jljj%%jj#13#3%%13#3k$#jjjh#k$jj%%jr#9;#;%#jp9#jrjp%%jp#9;#;%%9%#jYjp#jpjn%79+%jr#9;#;%#jrjp%%jp#9%%79#9jp#jpjn%%jt#;=#=%#jtk4#k4;%;%#jYjt#jtjr%9;%%;#;jt#jt%%%;#;9#jrjt#jt%%%=#;9#=;#jrjt#jt%%%;#jrjt#jtjv#jv%%%;#;9#jt%%;9#jrjt#jtk,#k,;%;=#=%%%jv#;%#jtjY#jvjt%9;#;k,#k,jt%;%#jx;%9;%%=#;k2#=;#jxjz#jz%#k2jx%%=#=;#jxj[%%=#=;%%=#=;%%;%%;#;9%%=#;9#=;#jp%%jnjp#jpk&#k&;%;=#=%%;jp%=%#j`jv#jv=%%?#;=#=k,#?=#jv%#k,jv%%?#?=#jtjv/%5%%5#53#jjjl#jl%%53#57#7%#jjjx#jx5%%jj#5%#jjjW%35#5jj#jjjh%j[jn#jnjp#jp%/jf%%jdjf#jf%%jdjf#jfjW%%jz#35#5%#jxk2#jzjx#k23%%jz#3%#jzjx%%jz#13#3%#jzjx%%jx#13#35#5%%%jx#3%#jxjv%13#3k2#jxjv#k2jx%%k$#9;#;%#j~k<#k$j~#k<9%%j~#9%%79#j~j|'%9#9j~#j~%%97#j|j~#j~9'%k$#9;#;%#k$j~%%j~#9%%79#9k<#j~j|#k<j~%%k(#=%#k&kD#k(k&#kD=%;=%%=#=k&#k&%%%?#=;#?=#k$k&#k&%%%?#?=#k$k&#k&k(#k(%%%?#?=#k&jh%%=#jhk&#k&%%%=#=;#k$k&#k&k(#k(%%%?#=;#?=#k&k(#k(%%k&=%%k&#=?#?%%=k8#k&k$#k8k&%%k,#?A#A%#k*k>#k,k*#k>?'%A#?k>#A?#k*k,#k,%#k>k*%%A#A?#k*jh/%7%%7#75#jhjz#jz%%75#jxjz#jzk.#k.7%%jz#7%%57#7jz#jzjx%9%#j~9%%;#79#9k2#;9#j~%#k2j~%%;#;9#j|j~+%5%%5#53#jvjx#jx%%53#5%#jvk&#k&5%%jx#35#57#7%#jvjf#jxjv%5k&#k&jv%5%#jhjx#jx5%%7#35#5k(#75#k(jx+%1%%3#1/#31#jpjr#jr%%13#3%#jp1%1jp%jfjr#jrjt#jt%-jbjl#jl%%jjjl#jljb%%jp#35#5%#jn3#jpjn%%jp#3%#jpjn%%jp#13#3%#jpjn%%jn#13#35#5%%%jn#3%#jnjl%13#3jn#jnjl%%jt#9;#;%#jr9#jtjr%%jr#9%%79#j^jr#jrjp-%jt#9;#;%#jrj^#jtjr%%jr#9%%79#9jr#jrjp%%jv#=?#?%#jvk8#k8=%j[jv#jvjt%%=#=jv#jv%%%=#=;#jtjv#jvjx#jx%%%?#=;#?=#jvjx#jx%%jvjx#jx%%%=#jv%%%?#=;#?=#jtjv#jv%%%?#?=#jtjv#jvjx#jx%%jv=%%jx#=%#jvj[#jxjv%;=#=k,#k,jv%%j|#AC#C%#jzA#j|jz'%C#Ak2#CA#jzj|#j|%#k2jz%jzj[1%5#j[jn#jn%%53#jljn#jnj~#j~5%%jn#5%%35#5jn#jnjl%%jp#79#9%#jpk&#k&7%j[jp#jpjn%%9#7k&#97#jpjr#jr%#k&jp+%3#jl%%31#jjjl#jljz#jz3%%jn#35#5%#jlj[#jnjl%3jz#jzjl%3%#jn3%%5#13#3j~#53#jn%#j~jn%jljn)%/#jj%%/-#jhjj#jjjv#jv/%/jj%/%#j^jn#jn/%%1#-/#/jz#1/#jzjn)jjjv#jv-%-jj#jjj^%jbjn#jnjp#jp%)jl%%jjjl#jlj`%%j|#7%#jz7#j|jz%%jz#57%%jz#jzjx%%jz#jzjx%%j|#jzjx#j|jz%%jz%%jz#79#9%#jzjx%7jz#jzjx%%j~#=%#j|k<#j~j|#k<=%%j|#;=%jfj|#j|jz%%?#=k<#?=#j|j~#j~%#k<j|%%=#j|%%%=#=;#jzj|#j|%%%?#=;#?=#jzj|#j|j~#j~%%%=#j|j~#j~%%=;#j|k4#k4=%%j~#j|jf#j~j|%%j|#=?#?%%=j|#j|jz%%k$#AC#C%#j~k:#k$j~#k:A'%C#Ak:#CA#j~k$#k$%#k:j~%j~k$#k$%/jv%%%5#jtjv#jv%%53#jtjv#jvk*#k*5%%jv#5%#jvjb%35#5k*#jvjt#k*jv%%jz#7%#jxk.#jzjx#k.7%57%%9#7k.#97#jxjz#jz%#k.jx+%3#jt%%31#jrjt#jtk&#k&3%%jv#35#5%#jvjt%3k&#k&jt%jv5%%7#5k*#75#jvjx#jx%#k*jv+%1#jr%%1/#jpjr#jrj~#j~1%1jr%%jt#3%#jtk$#k$3%13#jdjt#jtjr%3k$#k$jt)%/#jpjr#jr%%%jr#/-#/1#1%#jpjd#jpjz#jrjp#jz/%/jp%/%#jp/%%1#-/#/jz#1/#jp%#jzjp%jnjp%%/%/-#/1#1%#jnjv#jv/%/jn#jnjd%jdjn#jnjp#jp%+jj%%jhjj#jjjb%%jn#35#5%#jl3#jnjl%%jn#3%#jnjl%%jl#13#35#5%%%jl#3%#jljj%13#3jl#jljj%%jr#9%#jp9#jrjp%%jp#79%%jp#jpjn%j[jp#jpjn%%9#9jp#jpjr#jr%%97#jp9'%jr#jpj[#jrjp%%jp#9;#;%%9jp#jpjn%%jt#jt?%jYjt#jtjr%%A#?k6#A?#jt%#k6jt%jrjt#jt%%jrjt#jtjv#jv%%jtjY%jYjt#jt%%jrjt#jtjv#jv%%%7#jtjv#jv%%%9#75#97#jtjv#jv%%%jv#jtjY#jt7#jvjt%%jt#79#9%%7k(#jtjr#k(jt%%jv#jv;%%;#;jv#jWjv#jvjt#jv%%;9#jtjv#jvjx#jx%-%3#j`jp#jp%%31#jnjp#jpj|#j|3%%jp#35#5%%3j|#jpjn#j|jp%%jp#jpk$#k$5%%5#5jp#j^jp#jpjn#jp%%53#jnjp#jpj^)%1#jl%%1/#jjjl#jljx#jx1%1jl%%jp#3%#jnjz#jpjn#jz3%13%3jz#jnj^#jzjn)%1#1/#jjjl#jl%%%jl#/1#1%#jjj^#jj/#jljj%/jt#jtjj%jj/%%1#/jv#1/#jjjl#jl%#jvjj)j^jh#jhjr#jr-%-jh%j^jj#jj-%-jt#jtjj'%+#jh%%+)#jfjh#jhj^%j`jj#jj%%jhjj)%jn#7%#jl7#jnjl%%jl#57%%jl#jljj%%jn#jljj#jnjl%%jl%%jl#79#9%#jljj%7k$#jljj#k$jl%%jn#=%#jlk*#jnjl#k*=%%jl#;=%%jl#jljj%%=#=jl#jWjl#jljj#jl%%%?#=;#?=#jjjl#jl%%jjjl#jljn#jn%%%=#jl%%%=#=;#jjjl#jl%%=;#jjjl#jlj~#j~=%%jn#jnjl%%jl#=?#?%%=j~#jljj#j~jl%%jn#AC#C%#jlk&#jnjl#k&A'%C#Ak&#CA#jljn#jn%#k&jl%jl%%jjjl#jljQ-jd%%jbjd#jdjf#jf%%jd3%%jd%3jd#jdjb%%jf#5%#jdjv#jfjd#jv5%35%5jd#jdjf#jf%)jSjb#jb%%j`jb#jbjp#jp/%%jd#jbjS#jdjb%/jp#jpjb%jd3%3jt#jd%#jtjd%jbjd#jdjQ%jd%%jbjd#jdjp#jp/%%jd#/1#1%%/jp#jdjb#jpjd%%jd#jd/%%/#/jd#jSjd#jdjb#jd%%/-#jbjd%jdjf#jf%%jd-%-jd%jWjf#jfjr#jr/%/jr#jfjW#jrjf'jYjd#jdjp#jp-%%jd#-/#/%#jdjY%-jp#jdjb#jpjd%%/#/-#jfjh#jh%'jfjh#jh%%+-#-%#jfjn#jn+%+jf)jfjh#jh%%jfj^%%jh#7%#jfjz#jhjf#jz7%%jf#57%%jf#jfjd%%jf#jfjd%%jh#jfjd#jhjf%%jh#jhjf%%jf%7jf#jfjd%%jh#jf=#jhjf%%jf%jfjd%=k$#jf%#k$jf%jdjf#jf%%jdjf#jf%%jdjf#jfjh#jh%%jf%%%7#75#jdjf#jfjh#jh%%%jh#jfjQ#jf5#jhjf%%jf%5jf#jfjd%%jh#jf9#jhjf%jKjf%9jf#jf%%jdjf#jfjh#jh%)jSjd#jd%%jbjd#jdjr#jr1%%jf#jdjS#jfjd%1jd%%jd#jdjv#jv5%jOjd#jdjb%5jv#jdjf#jf%#jvjd%jdjO%jd%%%3#31#jbjd#jdjf#jf%%%jf#jdjU#jd1#jfjd%1jd%%jf#3%#jdjr#jfjd#jr3%13%3jr#jdjf#jf%#jrjd)jUjb#jbjn#jn/%%jd#jbjU#jdjb%/jn#jnjb%jb1%1jb#jb%%j`jb%jb%%j`jb#jbjl#jl-%-jb%%jd#/%#jbjn#jdjb#jn/%-/#jSjb%/jn#jbjS#jnjb%%1#1/#jbjd#jd%%%jd#jbjW#jb/#jdjb%/jl#jljb%/%#jb/%-/#/jl#jb%#jljb%j`jb'jUj`#j`+%+j`%jUj`#j`%%j^j`%jWj`#j`jb#jb%%j`jW%%jb#j`7#jbj`%%j`%%j`#j`j^%%jb#j`j^#jbj`%%j`%%jb#j`j^#jbj`%%j`%7jt#j`j^#jtj`%%jb#j`=#jbj`%%j`%%=#=j`#jKj`#j`j^#j`jb#jb%%=;#j`jb#jb%%j`%%j^j`#j`%%j^j`#j`jb#jb%%j`jb#jb%%j`%%%j`#j^j`#j`jp#jp3%%j`#j`j^%3j`#j`j^%%jb#j`7#jbj`%jEj`%7j`#j`%%j^j`#j`jE'j`jb#jb%%%3#31#j`jb#jb%%%jb#j`jO#j`1#jbj`%1jl#jlj`%%j`#j`jp#jp5%%5#5j`#jKj`#j`j^#j`%%53#j^j`#j`jb#jb%%j`jK'jQj^#j^%%%j^#j[j^#j^jj#jj/%/j^#j^j[%%j^#j^jl#jl1%j^j[%1jl#j^jM#jlj^'%1#1/#j^j`#j`%%%j`#j^jQ#j^/#j`j^%/jh#jhj^%j^jj#jj1%1jj#j^%#jjj^%j[j^'jQj[#j[-%-jf#jfj[%%j[#j[jh#jh/%j[jY%/jh#jhj[%jQj[#j[%%%j[#jYj[#j[jf#jf-%-jf#j[jY#jfj[%j[-%-jf#j[%#jfj[%jYj[%j[+%+j[%jQj[#j[%%jYj[%jSj[#j[j^#j^%%j[jS%%j[#j[jp#jp7%%j^#j[jY#j^j[%%j^#j^j[%%j[%%j[#j[jY%%j[#j[jY%%j^#j[jY#j^j[%7jp#jpj[%%j[#j[jv#jv=%%j^#j[jY#j^j[%=%%;=#=j[#j[%%jYj[#j[j^#j^%%j[j^#j^%%j[%%jYj[#j[%%jYj[#j[%%%j[#jYj[#j[jn#jn3%%j^#j[jY#j^j[%3jn#jnj[%%j[#j[jr#jr7%j[jY%7jr#j[j^#j^%#jrj[%j[%%jYj[#j[jA%j^j`#j`%%j^%%%j^#j[j^#j^jl#jl/%/jl#j^j[#jlj^%%j`#j^3#j`j^%3%%13#3j^#j^%%j[j^%j`%%%j`#j^j`#j`jn#jn/%/jn#j`j^#jnj`%%jb#j`1#jbj`%jMj`%1j`#j`%%j^j`#j`jM%jb%%%jb#j`jb#jbjn#jn-%-jb#jbj`%jQjb#jb/%/jb#jbjd#jd%%jbjQ%jd-%-jn#jdjW#jnjd%%jd#jd/%jUjd#jdjb%/jd#jdjU%jYjd#jd%%%jd#jbjd#jdjp#jp-%-jd#jdjb%jWjd#jd-%-jd#jdjf#jf%%jdjW%jfjn#jn+%+jn#jfjY#jnjf%jYjf#jfjh#jh%%jfjY%jf%%jdjf%%jf#jf7%%jf#jfjd%%jh#jfjd#jhjf%%jh#jhjf%%jf%%jf#jfjd%%jh#jfjd#jhjf%7jf%%jf#jf=%%jf#jfjd%jQjf#jfjd%=jf#jf%%jdjf#jf%%jdjf#jfjh#jh%%jf%%jdjf#jfjh#jh%%57#7%#jf5%%jf#jfjQ%%jh#jfjd#jhjf%5jf%%jf#jf9%jKjf#jfjd%9jf#jfjh#jh%%jfjh#jh%%jfjK%jSjj#jjjl#jl%%jj%%13#3%#jhjj#jj1%%jj#jjjS%1jz#jjjh#jzjj%%jj#jj5%jOjj#jjjh%5j~#jj%#j~jj%jhjj#jjjO%j[jl#jljn#jn%%1%#jl1%%jl#/1%1jl#jljj%%jl#jl3%jWjl#jljj%3jl#jljn#jn%'j^jl#jljn#jn%%/1#1%#jl/%%jn#jlj^#jnjl%/jl%j[jl#jljx#jx1%1jl#jl%%jjjl#jlj[%j`jl#jljn#jn%%jl-%-jv#jlj`#jvjl%%/%/-#jjjx#jx/%/jj#jjj^%/1#1%#jbjl#jl/%%jn#jnjl%/jl%%jl#jl/%/jx#jljj#jl%#jxjl%jjjl#jlj^%j`jl#jl%%jjjl#jl+%+jv#jlj`#jvjl%j`jl#jl%%jjjl%jdjn#jn%%jljn%%7%%jl#75#jlj|#j|7%%jl#jljj%%jl#jljj%%jn#jljj#jnjl%%jn#jnjl%%9#7j|#97#j|jl'%=%%jh#=;#jhj~#j~=%%jj#jhjf#jjjh%=?#?%%=j~#jhjj#jj%#j~jh%jh%%jfjh#jh%%9%#jfjh#jhj~#j~9%%jh#79%%jj#jhjf#jjjh%%;#9j~#;9#j~jh'%?#?=%%jf#jdk$#jfjd#k$=%=?#?%%=jd#jdjf#jf%%jd%%jbjd%jhjj#jj%%jh%%jfjh#jh%%%jh#jfjh#jhjx#jx3%%jj#jhjf#jjjh%3jh%%9#97%%jh#jfjz#jhjf#jz7%7jz#jfjh#jh%#jzjf%jf%%jdjf#jfjI%jhjj#jj%%jh1%%jj#jhjW#jjjh%1jh%%3%%jh#31#jfjx#jhjf#jx3%3jx#jfjh#jh%#jxjf'jYjj#jjjl#jl%%jj/%%1#/jx#1/#jjjY#jxjj'%jj#jh/#jjjh%/1#1%%/jh%j^jl#jl%%%jl#jjjl#jljx#jx-%-jl#jljj%j[jl#jljx#jx1%1jx#jl%#jxjl%jjjl#jlj[%jn/%%1#/jn#1/#jnjb'%/%/-#/1#1%#jjjt#jt/%/jj%jbjl#jl%%%/#/-#jjjl#jljb)jh%%jfjh#jhj^)%5#53%%3%%5#31#53%%5#53%%3%31%%9%%jY#97#jYjp#jp9%%j[#jYjW#j[jY%%j[#9%#j[jY%%jY#79#9;#;%%%jY#9;#;%#jYjW%%jY#jYjW%%j[#jYjW#j[jY%%j[#j[jY%9jY%%jY#jY?%%j[#jYjW#j[jY%?jt#jYj[#j[%#jtjY%jYj[#j[%%jY%%jWjY#jYj[#j[%%jYj[#j[%%jY%%jWjY#jY%%35#5%#jWjY#jYjr#jr3%%j[#jYjC#j[jY%%5#3jr#53#jrjY'%jW#jW7%7%#j=jW#jWjU%57#7jW#jW%%jUjW%jbjd#jd%%3%#jb3%%jd#13#jdjb%%5#3jb#53'%j`#j`5%5%#jCj`#j`j^%35#5j`#j`%%j^j`#j`jC%jQjd#jdjf#jf%%1%#jd1%%jd#/1#jdjQ%1jd#jdjb%%3%31#jMjb#jbjt#jt3%3jb#jb%%j`jb#jbjM%jUjd#jdjf#jf%%/1#1%#jd/%%jf#jdjU#jfjd%/jd%%jf#jd/#jfjd%/1#1%%/jd#jdjQ%jWjh#jh%%jfjh#jh-%-jt#jhjW#jtjh%jWjh#jhjt#jt-%-jh#jhjj#jj%%jhjW%+%#j^jj#jj+%)+#+jt#jtjj%jj%%jhjj#jjj^%jbjl#jl%%jjjl%%9%%jj#97#jjjz#jz9%%jj#jjjh%%jj#jjjh%%jl#jjjh#jljj%%jl#jljj%%;#9jz#;9#jzjj%%9%97%%=%%jd#=;#jdjz#jz=%%jf#=%#jdjb#jfjd%;=#=%%;=#=?#?%%=jz#jdjf#jf%#jzjd%jd%%;%#jbjd#jdjz#jz;%%jd#9;#;=#=%%%jf#jdjb#jfjd%%;#;jd%;9%%A#A?%%jb#j`?#jbj`%?A#A%%?j`#j`%%j^j`#j`%%j^j`#j`%%j^j`%jbjd#jd%%jbjd#jd%%5%#jb5%%jb#35#jbjK%%5#5jb#jbj`%53%%7%%j^#75#j^jx#jx7%79#9%#jCj^#j^j[%7j^#j^%%j[j^#j^jC%jOjf#jfjh#jh%%jf%%%jh#jdjf#jfjO#jfjx#jhjf#jx1%%1#1jx#jxjf%1/%%jf#jd5#jfjd%57#7%%5jd#jd%%jbjd#jdjI%3%#jj3%%jl#13#jljj%%3#3jj%31%%3%31#jQjf#jfjv#jv3%3jf#jfjh#jh%%jfjQ%jYjj#jjjl#jl%%/%#jj/%%1#-/#/jv#1/#jjjY#jvjj'%/%/-#/1#1%#jfjt#jt/%/jf#jfjU%j^jj#jjjl#jl%%%jl#jjjt#jljj#jt-%-jj'jh%%jfjh#jhjY%jjjl#jl%%jjj`%%5#53%%3%%3#31%%5#31#53%%3%31%%9%%j[#97#j[jn#jn9%%j[#j[jY%%j^#j[jY#j^j[%%j^#9%#j^j[%%j[#79#9;#;%%%j[#j[jY%%j^#j[jY#j^j[%%;#9jn#;9#jnj['%?#?=%%jW#jW=%=?#?%#jWjU%=?#?%%=jn#jWjY#jY%#jnjW%jW%%jUjW#jW%%9%#jUjW#jW9%79#9%%%jY#79#jYjW%%9#9jW%97%%?#?=%%jS#jS=%=?#?%#j=jS#jSjQ%=jS#jS%%jQjS#jS%%jQjS%jAjW#jWjY#jY%%jWjY#jY%%5%#jW5%%jY#35#57#7%#jWjA#jYjW%%5#5jW%53%%9#97%%jS#jS7%79#9%#j9jS#jSjQ%7jS#jS%%jQjS#jSj9%jEj^#j^j`#j`%%3%#j^3%%j`#13#j^jE#j`j^%%5#3j^#53'%3%31#35#5%#j?jY#jY3%3jY#jY%%jWjY#jYj?%jMj^#j^j`#j`%%/%#j^/%%j^#-/#j^jM%/jn#j^j[#jnj^%%j^#j^1%1jn#jIj^#j^j[#j^j`#j`%#jnj^%j^jI%jQjb#jbjd#jd%%-%#jb-%%/#+-#-jp#/-#jpjb'jOj`#j`%%j^j`%jWjf#jfjh#jh%)%7#75%%5%%5#53%%7#53#75%%7#75%%7#75%%5%53%%;#;9%%jQ#jQjd#jd9%%jS#jQjO#jSjQ%%jS#9%#jSjQ%%jQ#79#9;#;%%%jQ#9;#;%#jQjO%%jQ#jQjO%%jS#jQjO#jSjQ%%9#9jd#jdjQ%97%%=%%jO#=;#jMjd#jOjM#jd=%=?#?%%=?#?%%=?#?%%=jd#jMjO#jO%#jdjM%jM%%;%#jKjM#jMjd#jd;%9;#;%%%jM#9;%%=#;jM#=;#jMjK'%=%%jK#=;#jIjd#jKjI#jd=%=?#?%%=jd#jIjK#jK%#jdjI%jIjK#jK%%jI%%jGjI%jKjM#jM%%jK%%3%#jIjK#jKjf#jf3%%jM#13#jKj5#jMjK%%3#3jf#jfjK%31%%jK#jIjf#jKjI#jf7%79#9%%7jI#jIjK#jK%'jU%%3%#jSjU#jU3%%jU#13%%5#3jr#53#jUjS#jrjU'%3%31#3%#jQjn#jn3%13#35#5%%3jQ#jQj5%jEjb#jbjd#jd%%1%#jb1%%3#/1#1jz#31#jzjb)j^%%j[j^#j^%%j[j^#j^jA%jSjl#jljn#jn%)%7#75%%7#75%%5%%5#53%%7#53#75%%7#75%%5%53%%;#;9%%9%%jU#97#jUjd#jd9%%jW#jUjS#jWjU%%jW#9%#jWjU%%jU#79#9;#;%%%jW#jUjS#jWjU%%;#9jd#;9#jdjU%%9%97%%?#?=%%=%%jO#=;#=%#jMjb#jOjM#jb=%;=#=?#?%%=?#?%%=%%;=#=%%;=#=%%%jM#;=#=?#?%%%jO#jMjK#jOjM%%=#=jM%=;%%A#A?%%?%%jI#?=#?A#A%#jGjW#jIjG#jW?%?%%=?#?%%=?#?A#A%%?A#A%%?%%=?#?A#A%%?%%=?#?%%%A#=?#?jS#A?#jCj3#jSjC%%A#A?'%?%%?#?=%?=#?A#A%#j;jM#jM?%?j;#j;j=#j=%%j;j=#j=%%=%#j;=%;=#=?#?%%=?#?%%=j7#j7%%j5j7#j7%%;%#j5j7#j7;%%j9#9;#;=#=%#j9j7%%=#;jM#=;#jMj7+j1%%j/j1#j1f%hj3#j3j5#j5%%j3%%j1j3#j3%%j1j3#j3d%fj5#j5%%j3j5#j5j7#j7%)%3#31%%3#31%%3#31%%1%%1#1/%1/%%9#97%%9#97%%j'#j'7%%j'#j'j%%%j)#j'j%#j)j'%%3#3j'%%3#31%%3#31%31%%3%%3#31%%d#31#dj)#j)3%Yd#db%%j##h^#j#h%%3#3j)#j)h%%5#31#53'%5%53%5%#`h#h5%35%9;#;%%9j%#j%`%%;#;9%%9%97)UW#W%%UW#W%%1%#U1%/1#1U#U%%SU#UW#W%-GO#O%%MO#OG%%/#/-%%O#O-%%-#-O#OM%-+%%1#1/%%K#K/%EK#KI%%M#KE#MK%%+#+K%+)%%+%+)#?G#G+%%1#/M#1/#GC#MG)?C#CE#E%%C+%+-#-%%+A';A#AC#C%%A%%?A#A9%%+#+)'%=#=+%%=#=;%%?#=;#?=%'=%5=#=E#E'%)E#A9#EA%)%#A)%')%+?%;?#?A#A%%?%%=?#?A#A%%?7%%-#-+%%=#=+%%+#+=#=;%+)%%;#;+%5;#;9%%=#;5#=;%';%3;#;'%+;#;7%7;#;%%9;#;%%9;#;=#=%%;3%%+#+)'%;#;+%%;#;9%%=#;9#=;%';%3;#;'%+G#?7#G?%7?#?A#A%%)%#?)%')#)?#?%%=?%9?#?%%=?#?9%%-#-+%%?#?+%%+#+?#?=%+)%%=#=+%7=#=;%%?#=7#?=%+C#C=%5=#=?#?%%=)%)+#+%%);%7=#=?#?%%=%%;=#=5%%+#+)'%9#9+%%;#97#;9%%9%)9#97%)%#19#9)%')%+9#93%39#9;#;%%9%%79#9;#;%%91%%-#-+%%;#;+%%=#;9#=;%);%%;#;)%3;#;9%+=#=5%5=#=?#?%%)%#=)%')#)=#=%%;=#=5%7?#?A#A%%?7%%C#A+#CA%%+#+A%+)%%?#?+%9?#?=%%A#?9#A?%+?%+%#7?#?+%)+%+-#-%%+;#;7%7;#;=#=%%;=#=%%;%%9;#;3%%+#+)'%A#?+#A?%%A#A?%%?%'?#?=%7?#?'%+C#?;#C?%+%#;?#?+%)+#+-#-%%+-#-%%+;%7;#;=#=%%;=#=%%;%%9;#;3%%=#;+#=;%%=#=;%%;%'?#;9#?;%3;#;'%'A#A;%7;#;A#A'%+=%=%%;=#=?#?%%=?#?%%=5%%=#=+%%=#=;%%?#=;#?=%'=%5=#=E#E'%)A#A9%%)#A%%)'#?A#AG#G)%+I#C;#IC'A%%?A#AC#C%'%-#-+%%?#?+%%+#+?#?=%+)%%=#=+%7=#=;%%?#=7#?=%+=%5=#=?#?%%=)%%+#)C#+)#=?#?%#C=%=5%7=#=%%;='%?#=C#?=#C)%)C#C=%%=#=+%=;%%?#?=%+C#C=%5=#=%%;=#=A#A)%)+#+%%);%;=#=%%;%%9;#;5%%=#;A#=;#A)%)A#A;%%;#;+%;9%%=#=;%)A#A;%3;#;=#=%%;'%);%7=#=?#?%%=?#?%%=5%%?#=C#?=#C)%)C#C=%%=#=E#E+%=;%%?#?=%)A#A=%)%#=)%')%+;%7;#;=#=%%;%%9;#;=#=%%;3%%=#;A#=;#A)%)A#A;%%;#;C#C+%;9%%=#=;%';%;'%+;#;7%7;#;%%9;#;%%9;#;=#=%%;3%%=#;A#=;#A)%)A#A;%%;#;C#C+%;9%%=#=;%';%;'%+;#;7%7;#;%%9;#;%%9;#;=#=%%;3%%=#;A#=;#A)%)A#A;%%;#;C#C+%;9%%=#=;%';%;'%+;#;7%7;#;%%9;#;%%9;#;=#=%%;3%%=#;)#=;%);%%;#;C#C+%5;#;9%%=#;5#=;%';%;'%+;#;7%7;#;%%9;#;%%9;#;=#=%%;3%%+#+)'%=#;+#=;%%=#=;%%;%';#;9%3;#;'%+;#;7%7;#;=#=%%)%#;)%')#);#;%%9;#;3%5;#;%%9;#;5%%=#;+#=;%%=#=;%%;%';#;9%3;#;'%+;#;7%7;#;=#=%%;A#A)%)A#;%#A;%9;#;3%;%%9;%%=#;+#=;%%=#=;%%;%';#;9%3;#;'%+;#;7%7;#;=#=%%;A#A)%);#;%%9;#;3%;%%9;#;5%%?#=+#?=%%?#?=%%=%'=#=;%5=#='%+C#=9#C=%9=#=%%;=#=A#A)%)+#+%%);%;=#=%%;%%9;#;5%%=#;+#=;%%=#=;%%;%';#;9%3;#;'%)A#;7#A;%7;#;=#=%%;'%)C#C;%7=#=?#?%%=%%;=%%?#=+#?=%%?#?=%%=%'=#=;%5=#=A#A'%)A#=9#A=%)%#=)%')%+C#C;%7;#;=#=%%;%%9;#;%%9;%%;#;+%%;#;9%%=#;9#=;%';%3;#;C#C'%'G#?7#G?%?G#G'%+K#KC%C%%AC#C%%AC#CE#E%'%-#-+%%A#A+%%+#+A#A?%+)%%?#?G#G+%9?#?=%%A#?9#A?%+G#G?%%+#?%%+)#=?#?E#E+%%-#+E#-+#?A#A%#E?)=%%;='%+#+)'%+%%-#+)#-+%%-#-+)%)%)'"}};var ce=Math.PI*2,He=(i,t=0,e=1)=>i<t?t:i>e?e:i,de=(i,t,e)=>i+(t-i)*e,Oe=(i,t,e)=>{let n=He((e-i)/(t-i));return n*n*(3-2*n)};var Je=Math.hypot,fn=(i=0,t=0,e=0)=>new C(i,t,e),Xi=(Date.now()^2654435769)>>>0,Yl=i=>{Xi=i>>>0},gt=(i=1,t)=>{Xi=Xi+1831565813>>>0;let e=Math.imul(Xi^Xi>>>15,1|Xi);e=e+Math.imul(e^e>>>7,61|e)^e;let n=((e^e>>>14)>>>0)/4294967296;return t===void 0?n*i:i+n*(t-i)};var Gn=new yt,an=i=>(Gn.setHex(i),[Gn.r,Gn.g,Gn.b]),lj={out:i=>1-(1-i)**3,in:i=>i*i*i,io:i=>i*i*(3-2*i),back:i=>1+(1.9+1)*(i-1)**3+1.9*(i-1)**2,elastic:i=>i<=0?0:i>=1?1:2**(-9*i)*Math.sin((i*9-.75)*(ce/3))+1};var qi=new Uint8Array(128);{let i=0;for(let t=35;t<127;t++)t!==92&&(qi[t]=i++)}var Ql=i=>{let t=[];for(let e=0;e<i.length;){let n=qi[i.charCodeAt(e++)];n===90?(n=qi[i.charCodeAt(e++)]*8281,n+=qi[i.charCodeAt(e++)]*91,n+=qi[i.charCodeAt(e++)]):n>=70&&(n=70+(n-70)*91+qi[i.charCodeAt(e++)]),t.push(n&1?-(n+1)/2:n/2)}return t},Tr=i=>{let t=Ql(i);for(let e=1;e<t.length;e++)t[e]+=t[e-1];return t};function Cr(i,t=10513016){let e=Vl[i],n=e.n,s=new ae,r=e.p.map(Tr),o=e.c.map(Tr),a=Tr(e.a),j=Tr(e.f),l=Ql(e.i),h=new Float32Array(n*3),f=new Float32Array(n*3),c=new Float32Array(n),u=new Uint16Array(l.length),m=an(t);for(let d=0;d<n;d++){Gn.setRGB(o[0][d]*3/255,o[1][d]*3/255,o[2][d]*3/255,"srgb");let p=[Gn.r,Gn.g,Gn.b],v=a[d]/40;for(let g=0;g<3;g++)h[d*3+g]=e.o[g]+r[g][d]*e.s,f[d*3+g]=p[g]*de(m[g]*.8,1,v);c[d]=j[d]/20}let x=0;for(let d=0;d<l.length;d+=3)x+=l[d],u[d]=x,u[d+1]=x+l[d+1],u[d+2]=x+l[d+2];return s.setAttribute("position",new Ht(h,3)),s.setAttribute("color",new Ht(f,3)),s.setAttribute("aFur",new Ht(c,1)),s.setIndex(new Ht(u,1)),s.computeVertexNormals(),s}var um=new zt,dm=new Ue,pm=new Pe,Se=new C,De=new C,he=(i,t=[0,0,0],e=1)=>new zt().compose(De.set(...i),dm.setFromEuler(pm.set(...t)),typeof e=="number"?Se.set(e,e,e):Se.set(...e)),Ke=class{constructor(){this.p=[],this.n=[],this.c=[],this.x=[]}add(t,e,n,s={}){t=t.index?t.toNonIndexed():t,e=e||um.identity();let r=new zt().copy(e).invert().transpose(),o=t.attributes.position,a=t.attributes.normal,j=t.attributes.color,l=an(n),h=s.low!==void 0?an(s.low):l,f=1e9,c=-1e9,u=this.p.length;for(let m=0;m<o.count;m++)De.fromBufferAttribute(o,m).applyMatrix4(e),f=Math.min(f,De.y),c=Math.max(c,De.y),this.p.push(De.x,De.y,De.z),Se.fromBufferAttribute(a,m).transformDirection(r),this.n.push(Se.x,Se.y,Se.z),this.x.push(s.tag||0);for(let m=0;m<o.count;m++){let x=s.grad?s.grad(this.p[u+m*3],this.p[u+m*3+1],this.p[u+m*3+2]):(this.p[u+m*3+1]-f)/(c-f||1);for(let d=0;d<3;d++)this.c.push(de(h[d],l[d],x)*(j?j.array[m*3+d]:1))}return this}geo(){let t=new ae;for(let[e,n,s]of[["position",this.p,3],["normal",this.n,3],["color",this.c,3],["aTag",this.x,1]])t.setAttribute(e,new Ht(new Float32Array(n),s));return t}};function ye(i,t,e,n=.06,s=3){let r=new ci(i,t,e,s*2,s*2,s*2),o=r.attributes.position,a=r.attributes.normal;n=Math.min(n,i/2,t/2,e/2);let j=(l,h)=>{let f=Math.sign(l),c=Math.abs(l)/h,u=h-n;return c>.999?f*h:f*de(u,h,He((c-1/s)/(1-1/s)))*(c<.01?0:1)};for(let l=0;l<o.count;l++){De.set(j(o.getX(l),i/2),j(o.getY(l),t/2),j(o.getZ(l),e/2));let h=He(De.x,-i/2+n,i/2-n),f=He(De.y,-t/2+n,t/2-n),c=He(De.z,-e/2+n,e/2-n);Se.set(De.x-h,De.y-f,De.z-c),Se.lengthSq()<1e-9&&Se.set(a.getX(l),a.getY(l),a.getZ(l)),Se.normalize(),o.setXYZ(l,h+Se.x*n,f+Se.y*n,c+Se.z*n),a.setXYZ(l,Se.x,Se.y,Se.z)}return r}var di={t:{value:0},rim:{value:new yt(12574975)},wind:{value:1},push:{value:Array.from({length:8},()=>new ne(0,0,0,0))}},Kl=`vec3 h33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z);}`;function Ir(i,t,{vh:e="",vb:n="",fh:s="",f0:r="",fc:o="",fn:a="",fe:j="",fo:l="",uni:h={},flat:f=0}){return i.customProgramCacheKey=()=>t,i.onBeforeCompile=c=>{Object.assign(c.uniforms,{uT:di.t,uRim:di.rim},h),c.vertexShader=c.vertexShader.replace("#include <common>",`#include <common>
uniform float uT;`+e).replace("#include <begin_vertex>",`#include <begin_vertex>
`+n),f&&(c.fragmentShader=c.fragmentShader.replace("#include <normal_fragment_begin>","vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;float faceDirection=1.;")),c.fragmentShader=c.fragmentShader.replace("#include <common>",`#include <common>
uniform float uT;uniform vec3 uRim;`+Kl+s).replace("#include <clipping_planes_fragment>",`#include <clipping_planes_fragment>
`+r).replace("#include <color_fragment>",`#include <color_fragment>
`+o).replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
`+a).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
`+j).replace("#include <opaque_fragment>",l+`
#include <opaque_fragment>`)},i}var Jl="{float fr=1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.);outgoingLight+=uRim*diffuseColor.rgb*pow(fr,3.)*.45;}",cj=(i={})=>Ir(new Qe({vertexColors:!0,roughness:.86,...i}),"solid",{vh:"varying vec3 vP;",vb:"vP=(modelMatrix*vec4(position,1.)).xyz;",fh:"varying vec3 vP;",fc:"{float n=vn(vP*7.)*.5+vn(vP*23.)*.3+vn(vP*61.)*.2;diffuseColor.rgb*=.86+.28*n;}",fo:Jl}),hj=(i={})=>Ir(new Qe({vertexColors:!0,roughness:.7,...i}),"soft"+(i.side||0),{vh:"varying vec3 vP;",vb:"vP=position;",fh:"varying vec3 vP;",fc:"diffuseColor.rgb*=.93+.14*vn(vP*26.);",fo:Jl});var mm=13;var bm=`uniform vec3 uSeed[${mm}];
vec3 tri3(vec3 x){return abs(fract(x)-.5)*4.-1.;}
vec3 warp(vec3 d){return d+.085*tri3(d.yzx*2.3+vec3(.1,.4,.7))+.04*tri3(d.zxy*5.1+vec3(.3,.6,.2));}
float ringEdge(float a){return 1.36+.13*(abs(fract(a*11./6.2831853)-.5)*4.-1.)+.05*(abs(fract(a*4./6.2831853+.3)-.5)*4.-1.);}`;var Rr=(i={})=>{let t=new Qe({vertexColors:!0,roughness:.8,side:$e});return Ir(t,"blade"+(i.key||""),{flat:1,vh:"uniform vec4 uPush[8];",vb:`{vec4 o=modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.);float h=position.y;
vec2 w=vec2(sin(uT*1.5+o.x*.55+o.z*.4)+.45*sin(uT*3.7+o.x*1.7),cos(uT*1.2+o.z*.7)*.5)*.09;
for(int i=0;i<8;i++){vec2 d=o.xz-uPush[i].xy;float r=uPush[i].z;float q=length(d);if(r>0.&&q<r)w+=d/max(q,.05)*(1.-q/r)*uPush[i].w;}
vec3 lw=vec3(w.x,-dot(w,w)*.35,w.y)*h*2.2;transformed+=lw*mat3(instanceMatrix)/dot(instanceMatrix[0].xyz,instanceMatrix[0].xyz);}`,uni:{uPush:di.push},fo:"{outgoingLight+=diffuseColor.rgb*.05;}"})};var Xl=()=>Ir(new Qe({roughness:.06,transparent:!0,color:16777215}),"water",{vh:"varying vec3 vW;varying float vE;attribute float aE;",vb:"vW=(modelMatrix*vec4(position,1.)).xyz;vE=aE;",fh:"varying vec3 vW;varying float vE;uniform vec4 uRip[6];",uni:{uRip:di.rip={value:Array.from({length:6},()=>new ne(0,0,-99,0))}},fc:`float e=vE+.035*sin(vW.x*5.+uT*1.2)+.025*sin(vW.z*8.-uT*1.6);diffuseColor.rgb=mix(vec3(.045,.42,.55),vec3(.26,.78,.76),smoothstep(.25,.95,e));
float fo=smoothstep(.9,.965,e)*(.75+.25*sin(vW.x*9.+vW.z*7.+uT*2.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.93,1.,.98),fo*.8);diffuseColor.a=mix(.93,1.,fo);`,fn:`{vec2 g=vec2(0.);g+=.05*vec2(cos(vW.x*5.+uT*1.7+vW.z*2.),cos(vW.z*6.-uT*1.3+vW.x));g+=.03*vec2(cos(vW.x*13.-uT*2.4),cos(vW.z*11.+uT*2.));
for(int i=0;i<6;i++){float a=uT-uRip[i].z;if(a<2.2){vec2 d=vW.xz-uRip[i].xy;float q=length(d);float w=sin(q*15.-a*16.)*exp(-pow((q-a*1.35)*3.2,2.))*exp(-a*1.4)*uRip[i].w;g+=d/max(q,.02)*w*.9;}}
normal=normalize((viewMatrix*vec4(normalize(vec3(-g.x,1.,-g.y)),0.)).xyz);}`}),ql=()=>new We({side:xe,depthWrite:!1,uniforms:{a:{value:new yt(6141936)},b:{value:new yt(13496059)},c:{value:new yt(16773327)},st:{value:0},uT:di.t},vertexShader:"varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:`varying vec3 d;uniform vec3 a,b,c;uniform float st,uT;${Kl}
void main(){vec3 n=normalize(d);float h=n.y+.44;vec3 k=mix(c,b,smoothstep(-.01,.045,h));k=mix(k,a,smoothstep(.03,.15,h));
if(st>0.){vec3 g=n*46.,i=floor(g),q=h33(i);float s=smoothstep(.16*q.y+.04,0.,length(g-i-.5-(q-.5)*.6))*step(.8,q.z);k+=st*s*(.6+.4*sin(uT*2.+q.x*40.))*vec3(1.,.95,.8);}
gl_FragColor=vec4(k,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});function Zl(i){let t=new Yi,e=new oe(new Me(20,32,24),new We({side:xe,vertexShader:"varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:"varying vec3 d;void main(){vec3 n=normalize(d);vec3 k=mix(vec3(.42,.55,.26),vec3(.86,.93,.98),smoothstep(-.12,.1,n.y));k=mix(k,vec3(.42,.68,1.),smoothstep(.1,.8,n.y));k=mix(k,vec3(.3,.36,.18),smoothstep(-.1,-.7,n.y));gl_FragColor=vec4(k*.95,1.);}"}));t.add(e);let n=(o,a,j,l,h,f,c)=>{let u=new oe(new Bn(l,h),new Wi({color:new yt(f).multiplyScalar(c),side:$e}));u.position.set(o,a,j),u.lookAt(0,0,0),t.add(u)};n(-6,9,6,6,5,16773592,9),n(8,6,3,2.4,6,15267071,4),n(2,3,-10,10,3,16770760,1.6);let s=new Vi(i),r=s.fromScene(t,.025).texture;return s.dispose(),r}var Xe={x:.2,z:3.05,rx:1.95,rz:1.2},es={x:-.35,z:-2.75,r:1.35,y:.33},ns={x:2.35,z:-1.75,r:.72,h:1.05},ln={x:4.35,z:.75,r:1.75},Hn={x:-4.55,z:1.75},un={x:6.15,z:-3.1,r:.62},pi={x:-5.5,z:-3.6,a:.42},vs=(i,t)=>Je((i-Xe.x)/Xe.rx,(t-Xe.z)/Xe.rz),km=i=>1+.35*Math.sin(i*.55+.4),fj=(i,t)=>Math.abs(t-km(i))-.55*Oe(-6.5,-4.5,i)*(.8+.2*Math.sin(i*2.1));function Wn(i,t){let e=.05*Math.sin(i*.9+1)*Math.cos(t*1.1);e-=.5*Oe(1.18,.6,vs(i,t)),e+=.07*Oe(.35,0,Math.abs(vs(i,t)-1.28)),t<-4.6&&(e-=(t+4.6)**2*.1);let n=Math.abs(i)-8.5;return n>0&&(e-=n*n*.05),t>5.5&&(e-=(t-5.5)**2*.05),e}var mi=new zt,jn=new Ue,me=new C,ts=new C,Ur=new Pe,Vn=new yt,uj=(i,t)=>.5+.25*Math.sin(i*1.7+1.3*Math.sin(t*1.1))+.25*Math.sin(t*2.3+1.7*Math.sin(i*.8+2));function tc(i){Yl(20261230);let t={tick:[]},e=cj(),n=hj({side:$e}),s=(f,c=e,u=!0,m=!0)=>{let x=new oe(f,c);return x.castShadow=u,x.receiveShadow=m,x.matrixAutoUpdate=!1,x.updateMatrix(),i.add(x),x},r=[[ln.x,ln.z,2.5,.55],[Hn.x,Hn.z,1.9,.4],[un.x,un.z,2.2,.6],[pi.x,pi.z,2.9,.6],[es.x,es.z,1.95,.55],[ns.x,ns.z,1.3,.6]],o=[an(8370256),an(10669154),an(6069580)],a=[an(16177574),an(14857852)],j=an(14270604),l=an(7305818),h=(f,c)=>{let u=uj(f,c),m=uj(f*2.7+5,c*2.9),x=[0,0,0],d=Oe(.18,-.12,fj(f,c)+.13*(m-.5)),p=vs(f,c),v=Oe(1.42,1.22,p+.08*(m-.5)),g=1;for(let _ of r)g*=1-_[3]*Oe(_[2],_[2]*.5,Je(f-_[0],(c-_[1])*1.1));for(let _=0;_<3;_++){let w=de(de(o[0][_],o[1][_],u),o[2][_],.45*Oe(.6,1,m));w=de(w,de(a[0][_],a[1][_],m),d*.92),w=de(w,j[_],v*.9),x[_]=w*de(l[_]*1.3,1,g)}return x};{let p=[],v=[],g=[];for(let w=0;w<=100;w++)for(let S=0;S<=170;S++){let M=de(-17,17,S/170),E=de(-11,9,w/100);p.push(M,Wn(M,E),E),v.push(...h(M,E))}for(let w=0;w<100;w++)for(let S=0;S<170;S++){let M=w*171+S;g.push(M,M+170+1,M+1,M+1,M+170+1,M+170+2)}let _=new ae;_.setAttribute("position",new Ht(new Float32Array(p),3)),_.setAttribute("color",new Ht(new Float32Array(v),3)),_.setIndex(g),_.computeVertexNormals(),s(_,e,!1)}{let f=[],c=[],u=[];for(let g=0;g<7;g++){let _=g/7*ce+gt(.6),w=gt(.02,.1),S=gt(.55,1),M=gt(.05,.075),E=gt(.16,.4),P=Math.cos(_),k=Math.sin(_),y=-k*M,D=P*M,L=H=>[P*(w+E*H*H),S*H*(1-.15*H),k*(w+E*H*H)],z=[0,.5,1].map(H=>{let O=L(H),J=1-H*.98;return[[O[0]-y*J,O[1],O[2]-D*J],[O[0]+y*J,O[1],O[2]+D*J],H]});for(let H=0;H<2;H++){let[O,J,G]=z[H],[rt,jt,ut]=z[H+1];for(let[Dt,Gt]of[[O,G],[J,G],[rt,ut],[J,G],[jt,ut],[rt,ut]]){f.push(...Dt),c.push(P*.35,1,k*.35);let V=de(.72,1.22,Gt);u.push(V,V,V*.9)}}}let x=new ae;x.setAttribute("position",new Ht(new Float32Array(f),3)),x.setAttribute("normal",new Ht(new Float32Array(c),3)),x.setAttribute("color",new Ht(new Float32Array(u),3));let d=[],p=0;for(;d.length<3600&&p++<6e4;){let g=gt(-9.5,9.5),_=gt(-6.6,6.2),w=vs(g,_);if(w<1.34||fj(g,_)<.12)continue;let S=uj(g*1.3+3,_*1.4),M=0;for(let E of r){let P=Je(g-E[0],_-E[1]);P<E[2]*.62?S=-1:M=Math.max(M,Oe(E[2]*1.15,E[2]*.7,P))}M=Math.max(M,Oe(1.6,1.36,w),Oe(.5,.15,fj(g,_))*.7,Oe(4.6,5.6,_),Oe(-4.2,-5.4,_)),!(S<0||gt()>S*S*.75+M)&&d.push([g,_,gt(.2,.34)*(1+M*.5)])}let v=new An(x,Rr(),d.length);d.forEach(([g,_,w],S)=>{v.setMatrixAt(S,mi.compose(me.set(g,Wn(g,_)-.02,_),jn.setFromEuler(Ur.set(0,gt(ce),0)),ts.set(w,w*gt(.85,1.25),w)));let M=h(g,_),E=gt(.95,1.22);v.setColorAt(S,Vn.setRGB(M[0]*E,M[1]*E,M[2]*E*.9))}),v.receiveShadow=!0,v.frustumCulled=!1,i.add(v)}{let f=[0,0,0],c=[0],u=[],m=10,x=72;for(let S=1;S<=m;S++)for(let M=0;M<x;M++){let E=M/x*ce,P=S/m*1.1;f.push(Math.cos(E)*P*Xe.rx,0,Math.sin(E)*P*Xe.rz),c.push(S/m)}for(let S=0;S<x;S++)u.push(0,1+(S+1)%x,1+S);for(let S=1;S<m;S++)for(let M=0;M<x;M++){let E=1+(S-1)*x+M,P=1+(S-1)*x+(M+1)%x;u.push(E,P,E+x,P,P+x,E+x)}let d=new ae;d.setAttribute("position",new Ht(new Float32Array(f),3)),d.setAttribute("aE",new Ht(new Float32Array(c),1)),d.setIndex(u),d.computeVertexNormals();let p=s(d,Xl(),!1);p.position.set(Xe.x,-.13,Xe.z),p.updateMatrix(),t.water=p;let v=new Ke,g=new Qi(1,2);for(let S=0;S<40;S++){let M=S/40*ce+gt(-.05,.05),E=gt(1.19,1.27),P=Xe.x+Math.cos(M)*Xe.rx*E,k=Xe.z+Math.sin(M)*Xe.rz*E;if(Math.sin(S*12.3)>.75)continue;let y=gt(.1,.19),D=g.clone(),L=D.attributes.position,z=gt(9);for(let O=0;O<L.count;O++){let J=1+.14*Math.sin(L.getX(O)*3+z)*Math.cos(L.getZ(O)*2.6+z);L.setXYZ(O,L.getX(O)*J,L.getY(O)*J,L.getZ(O)*J)}D.computeVertexNormals();let H=D.attributes.normal;for(let O=0;O<L.count;O++)me.fromBufferAttribute(L,O).normalize(),H.setXYZ(O,me.x,me.y,me.z);v.add(D,he([P,Wn(P,k)+y*.25,k],[gt(-.2,.2),gt(ce),0],[y*gt(1,1.5),y*.72,y]),[14998998,13617615,15786959,14208443][S%4],{low:10129302})}s(v.geo());let _=new Ke,w=(S,M,E,P)=>{let k=new vr(1,22,.28,ce-.56),y=k.attributes.position;for(let D=0;D<y.count;D++){let L=y.getX(D),z=y.getY(D),H=Je(L,z);y.setXYZ(D,L,.1*H*H,-z)}k.computeVertexNormals(),_.add(k,he([S,-.105,M],[0,P,0],E),8177256,{low:5217624,grad:(D,L,z)=>He(Je(D-S,z-M)/E)})};w(-1,2.62,.3,.6),w(-.72,3.6,.24,2.6),w(1.45,3.35,.28,4),t.pads=[[-1,2.62],[1.45,3.35]];for(let S=0;S<2;S++)for(let M=0;M<7-S*2;M++){let E=M/(7-S*2)*ce+S*.4;_.add(new Me(1,8,6),he([-1+Math.cos(E)*(.1-S*.04),-0+S*.05,2.62+Math.sin(E)*(.1-S*.04)],[Math.sin(E)*(.75-S*.45),0,-Math.cos(E)*(.75-S*.45)],[.05,.1,.05]),S?16765922:16752576,{low:16773365})}_.add(new Me(.035,8,6),he([-1,.07,2.62]),16765773),s(_.geo(),n,!1)}{let f=s(Cr("slab",11563626));f.position.set(es.x,0,es.z),f.rotation.y=.15,f.updateMatrix();let c=s(Cr("peak",8022676));c.position.set(ns.x,0,ns.z),c.scale.setScalar(1.05),c.updateMatrix();let u=s(Cr("trunk"));u.position.set(un.x,0,un.z),u.scale.set(.95,.86,.95),u.updateMatrix()}{let f=[[0,4.05,0,1.35],[-1.25,3.5,.35,1],[1.25,3.6,.4,1.1],[-.5,3.45,1,.85],[.6,4.85,-.2,.9],[-.8,4.6,.1,.9],[.6,3.4,.95,.75],[-1.95,3.1,.45,.6]],c=new ae,u=[[0,0],[.075,.03],[.1,.11],[.06,.185],[0,.165],[-.06,.185],[-.1,.11],[-.075,.03]].map(M=>[M[0],M[1],Math.abs(M[0])*.25]),m=[];for(let M=0;M<8;M++)m.push(0,.095,-.02,...u[M],...u[(M+1)%8]);c.setAttribute("position",new Ht(new Float32Array(m),3)),c.setAttribute("normal",new Ht(new Float32Array(Array(24).fill([0,0,1]).flat()),3)),c.setAttribute("color",new Ht(new Float32Array(72).fill(1),3));let x=2600,d=new An(c,Rr({key:"leaf"}),x),p=f.reduce((M,E)=>M+E[3]**2,0),v=fn(0,0,1),g=fn(),_=[16752061,16762070,16770026,15761320].map(M=>new yt(M)),w=0;for(let M of f){let E=Math.round(x*M[3]**2/p);for(let P=0;P<E&&w<x;P++){g.set(gt(-1,1),gt(-.75,1),gt(-.55,1)).normalize(),me.set(un.x+M[0]+g.x*M[3],M[1]+g.y*M[3]*.85,un.z+M[2]+g.z*M[3]).addScaledVector(g,gt(-.14,.06)),jn.setFromUnitVectors(v,g);let k=new Ue().setFromAxisAngle(v,gt(ce));jn.multiply(k);let y=new Ue().setFromEuler(Ur.set(gt(-.6,.3),gt(-.4,.4),0));jn.multiply(y),d.setMatrixAt(w,mi.compose(me,jn,ts.setScalar(gt(.75,1.3))));let D=.5+.5*g.y+(M[1]-3.9)*.12;Vn.copy(_[3]).lerp(_[0],He(D*2)).lerp(_[1],He(D*1.6-.6)).lerp(_[2],gt()<.18?.9:He(D-.75)),d.setColorAt(w++,Vn)}}d.count=w,d.castShadow=!1,d.receiveShadow=!1,d.frustumCulled=!1,i.add(d);let S=new Ke;for(let M of f)S.add(new Qi(M[3]*.93,3),he([un.x+M[0],M[1],un.z+M[2]],[0,0,0],[1,.85,1]),16093106,{low:12081798});s(S.geo(),e,!0,!1)}{let f=new Ke,c=he([pi.x,.05,pi.z],[0,pi.a,0]),u=(v,g,_)=>c.clone().multiply(he(v,g,_)),m=16761520,x=16164758,d=16774368,p=[15226221,15755388,14371428];for(let[v,g]of[[-1.15,.85],[1.15,.85],[-1.15,-.85],[1.15,-.85]])f.add(ye(.2,.6,.2,.05),u([v,.2,g]),d,{low:13216138});f.add(ye(2.7,.16,2.1,.06),u([0,.5,0]),15320986,{low:12159586});for(let v=0;v<9;v++){let g=-1.12+v*.28;Math.abs(g)>.5?f.add(ye(.27,1.35,.1,.04),u([g,1.24,.85]),v%2?m:x,{low:14256768}):f.add(ye(.27,.36,.1,.04),u([g,1.76,.85]),v%2?m:x)}for(let v of[-1,1])for(let g=0;g<6;g++)f.add(ye(.1,1.35,.28,.04),u([v*1.24,1.24,-.7+g*.29]),g%2?m:x,{low:14256768});f.add(ye(2.4,1.3,.1,.03),u([0,1.24,-.8]),x),f.add(ye(1,1.05,.5,.05),u([0,1.08,.5]),7027262,{low:4071976});for(let[v,g,_,w]of[[-.52,1.1,.12,1.1],[.52,1.1,.12,1.1],[0,1.64,1.2,.14]])f.add(ye(_,w,.16,.04),u([v,g,.9]),d);for(let v of[-1.27,1.27])f.add(ye(.16,1.45,.16,.05),u([v,1.24,.87]),d,{low:14466974});for(let v=0;v<7;v++){let g=-.96+v*.32,_=1-Math.abs(g)*.83;_>.08&&f.add(ye(.31,_,.1,.04),u([g,1.92+_/2,.85]),v%2?m:x)}{let v=new Ke;for(let _ of[-1,1])v.add(new Me(.12,12,10),he([_*.075,.05,0]),16777215);v.add(new Me(.155,12,10),he([0,-.05,0],[0,0,.785],[.9,.9,.9]),16777215);let g=v.geo();f.add(g,u([0,2.3,.92],[0,0,0],[1.15,1.15,.45]),15226221)}{let v=new hi(.155,.17,.56,12,1,!1),g=.72;for(let _ of[-1,1])for(let w=0;w<4;w++)for(let S=0;S<9;S++){let M=.3+w*.44;f.add(v,u([_*Math.cos(g)*M,3.02-Math.sin(g)*M+.035*(w%2?0:1)-.01*w,-1.14+S*.285],[0,0,_*(Math.PI/2-g)],[.62,1,1]),p[(w*3+S*5+(_>0?1:0))%3],{low:12730204})}for(let _ of[-1,1])f.add(ye(1.95,.08,2.5,.03),u([_*.72,2.32,0],[0,0,-_*g]),13208186)}f.add(new hi(.13,.13,2.55,10),u([0,3.06,0],[Math.PI/2,0,0]),d),f.add(ye(.8,.07,1.35,.03),u([0,.27,1.55],[.42,0,0]),15121286,{low:12159580});for(let v=0;v<4;v++)f.add(ye(.8,.06,.07,.02),u([0,.47-v*.135,1.2+v*.3],[.42,0,0]),12881757);s(f.geo())}{let f=new Ke;for(let[m,x,d]of[[-13,-7.6,-4.4],[-3.2,4.4,-5],[7.8,13,-4.6]]){let p=Math.round((x-m)/.62);for(let v=0;v<=p;v++){let g=de(m,x,v/p);f.add(ye(.2,.86,.09,.045),he([g,Wn(g,d)+.36,d],[0,0,gt(-.05,.05)]),16775920,{low:14272952})}for(let v of[.24,.56])for(let g=0;g<p;g++){let _=de(m,x,g/p),w=de(m,x,(g+1)/p),S=Wn(_,d)+v,M=Wn(w,d)+v;f.add(ye(Je(w-_,M-S)+.05,.1,.06,.03),he([(_+w)/2,(S+M)/2,d-.06],[0,0,Math.atan2(M-S,w-_)]),16181976,{low:14272952})}}s(f.geo());let c=new Ke,u=new Me(1,40,20);for(let[m,x,d,p,v,g,_]of[[-13,-15.2,-24,13,6.4,8,10474092],[9,-15.6,-25,15,6.6,8,9358192],[-1,-17.6,-34,21,8,8,9425056],[-24,-18,-40,16,9.6,8,9423544],[22,-18.6,-40,18,9.8,8,9686459]])c.add(u,he([m,x,d],[0,0,0],[p,v,g]),_,{low:6270591});for(let m=0;m<60;m++){let x=gt(-20,20),d=[[-13,-15.2,-24,13,6.4,8],[9,-15.6,-25,15,6.6,8]][x<-1?0:1],p=(x-d[0])/d[3];if(Math.abs(p)>.95)continue;let v=gt(-.3,.75),g=1-p*p-v*v;if(g<.05)continue;let _=d[1]+d[4]*Math.sqrt(g),w=gt(.35,.65);c.add(new Qi(w,2),he([x,_+w*.6,d[2]+v*d[5]],[0,0,0],[1,1.15,1]),m%5?m%2?7322467:8833375:16757707,{low:m%5?4164186:14122915})}t.far=s(c.geo(),new Qe({vertexColors:!0,roughness:1}),!1,!1)}{let f=new oe(new Me(90,48,32),ql());f.frustumCulled=!1,f.renderOrder=-10,i.add(f),t.sky=f.material,t.skyMesh=f}{let f=[];for(let u=0;u<6;u++){let m=-22+u*9+gt(-2,2),x=gt(-6.3,-4.6),d=-36-gt(6),p=gt(.8,1.35);for(let v=0;v<7;v++)f.push([u,m+(v-3)*.95*p,x+gt(.5)*p,d+gt(-.5,.5),p*(1.35-Math.abs(v-3)*.24)*gt(.85,1.1)])}let c=new An(new Me(1,20,14),new Qe({color:16777215,roughness:1,emissive:11455456,emissiveIntensity:.42}),f.length);c.frustumCulled=!1,i.add(c),t.cloud=c.material,t.tick.push((u,m)=>{f.forEach((x,d)=>{let p=(x[1]+m*.12+30)%60-30;c.setMatrixAt(d,mi.compose(me.set(p,x[2],x[3]),jn.identity(),ts.set(x[4],x[4]*.78,x[4])))}),c.instanceMatrix.needsUpdate=!0})}{let f=(S,M)=>{let E=new hi(.016,.02,1,4,6,!0),P=E.attributes.position;for(let k=0;k<P.count;k++){let y=P.getY(k);P.setZ(k,P.getZ(k)+S*(.25-y*y)),P.setX(k,P.getX(k)+M*Math.sin(y*5))}return E.computeVertexNormals(),E.setAttribute("color",new Ht(new Float32Array(P.count*3).fill(1),3)),E},c=hj(),u=[16042333,15249479,16768908,13998652,16372331].map(S=>new yt(S)),m=new An(f(.55,.03),c,620),x=fn(),d=fn(),p=fn(),v=new zt;for(let S=0;S<620;S++){let M=gt(ce),E=gt(-.35,2.75),P=ln.r-.42,k=.44+gt(-.06,.05);me.set(ln.x+Math.cos(M)*(P+Math.cos(E)*k),.1+Math.max(-.05,Math.sin(E)*k*1.15),ln.z+Math.sin(M)*(P+Math.cos(E)*k)*.92),x.set(-Math.sin(M),gt(-.4,.4),Math.cos(M)).addScaledVector(fn(Math.cos(M),0,Math.sin(M)),gt(-.45,.45)).normalize(),d.set(-Math.cos(M),0,-Math.sin(M)).addScaledVector(x,-d.dot(x)).normalize(),p.crossVectors(x,d).normalize(),d.crossVectors(p,x),v.makeBasis(p,x,d),jn.setFromRotationMatrix(v),m.setMatrixAt(S,mi.compose(me,jn,ts.set(1.5,gt(.8,1.35),1)));let y=.62+.45*Oe(0,.5,me.y);Vn.copy(u[S%5]).multiplyScalar(y),m.setColorAt(S,Vn)}m.castShadow=m.receiveShadow=!0,m.frustumCulled=!1,i.add(m),t.nestStraw=m;let g=new Ke,_=new _r([[0,.12],[.9,.15],[1.15,.3],[1.3,.46],[1.5,.36],[1.72,-.05]].map(S=>new kt(S[0],S[1])),40);g.add(_,he([ln.x,0,ln.z],[0,0,0],[1,1,.92]),12945978,{low:9065766}),g.add(new Me(1,24,10),he([Hn.x,.02,Hn.z],[0,0,0],[1.75,.16,.95]),14262858,{low:10119730}),s(g.geo(),cj({side:$e}));let w=new An(f(.2,.05),c,520);for(let S=0;S<520;S++){let M=S<230,E=gt(ce),P=Math.sqrt(gt());M?me.set(ln.x+Math.cos(E)*P*1.1,.17+P*P*.12+gt(.05),ln.z+Math.sin(E)*P*1):(me.set(Hn.x+Math.cos(E)*P*1.8,0,Hn.z+Math.sin(E)*P*1),me.y=Wn(me.x,me.z)+.17*(1-P*P)+gt(.05)),jn.setFromEuler(Ur.set(Math.PI/2+gt(-.28,.28),gt(ce),0,"YXZ")),w.setMatrixAt(S,mi.compose(me,jn,ts.set(1.3,gt(.5,.95),1))),w.setColorAt(S,Vn.copy(u[S%5]).multiplyScalar(gt(.85,1.1)))}w.receiveShadow=!0,w.castShadow=!0,w.frustumCulled=!1,i.add(w)}return t}var Pr=class{constructor(t,e=260){let n=new Ke;n.add(new hi(.018,.024,.42,5),he([0,.2,0]),7319626,{low:5081660});for(let o of[-1,1])n.add(new Me(1,7,5),he([o*.075,.12,0],[0,0,o*-.75],[.09,.018,.04]),8176213);for(let o=0;o<6;o++){let a=o/6*ce;n.add(new Me(1,8,6),he([Math.cos(a)*.105,.42+0,Math.sin(a)*.105],[0,-a,.32],[.085,.026,.06]),16777215,{tag:1})}n.add(new Me(1,10,8),he([0,.435,0],[0,0,0],[.062,.045,.062]),16763196);let s=Rr({key:"fl"}),r=s.onBeforeCompile;s.onBeforeCompile=o=>{r(o),o.vertexShader=o.vertexShader.replace("#include <common>",`#include <common>
attribute float aTag;`).replace("#include <color_vertex>","vColor=color*mix(vec3(1.),instanceColor.xyz,aTag);")},this.im=new An(n.geo(),s,e),this.im.frustumCulled=!1,this.im.castShadow=!0,this.im.receiveShadow=!0;for(let o=0;o<e;o++)this.im.setMatrixAt(o,mi.makeScale(0,0,0)),this.im.setColorAt(o,Vn.setHex(16777215));t.add(this.im),this.L=[],this.cap=e,this.k=0}ok(t,e){return vs(t,e)>1.4&&Je(t-ln.x,e-ln.z)>1.95&&Je((t-Hn.x)/1.25,e-Hn.z)>1.35&&Je(t-es.x,e-es.z)>1.6&&Je(t-ns.x,e-ns.z)>.95&&Math.abs(t)<7.6&&e>-4.4&&e<5.2&&!(t<-3.8&&e<-2)}add(t,e,n,s=0){if(!this.ok(t,e))return!1;for(let a of this.L)if(Je(a.x-t,a.z-e)<.24)return!1;let r={x:t,z:e,y:Wn(t,e),s:gt(.72,1.12),a:gt(ce),t:-s},o=this.k++%this.cap;return this.L[o]=r,this.im.setColorAt(o,Vn.setHex(n)),this.im.instanceColor.needsUpdate=!0,!0}ring(t,e,n,s=9,r=.75,o=1.35){let a=0;for(let j=0;j<s*2&&a<s;j++){let l=j/s*ce*1.31+gt(.5),h=gt(r,o);this.add(t+Math.cos(l)*h,e+Math.sin(l)*h*.9,n[a%n.length],a*.07)&&a++}return a}step(t){let e=!1;this.L.forEach((n,s)=>{if(n.t>1.2)return;e=!0,n.t+=t;let r=n.t<=0?0:n.s*lj.elastic(He(n.t/1.1));this.im.setMatrixAt(s,mi.compose(me.set(n.x,n.y-.02,n.z),jn.setFromEuler(Ur.set(.2,n.a,.1)),ts.set(r,r,r)))}),e&&(this.im.instanceMatrix.needsUpdate=!0)}},Zi=256,Dr=class{constructor(t){this.c=document.createElement("canvas"),this.c.width=Zi*4,this.c.height=Zi*2,this.g=this.c.getContext("2d"),this.tex=new ks(this.c),this.tex.colorSpace=Ge,this.tex.anisotropy=4;let e=fn(pi.x+1,3,pi.z+.3),n=fn(un.x-1,3.05,un.z+.2);this.at=o=>fn(de(e.x,n.x,o),de(e.y,n.y,o)-.75*4*o*(1-o),de(e.z,n.z,o));let s=new oe(new $r(new gs(Array.from({length:24},(o,a)=>this.at(a/23))),60,.025,6),new Qe({color:13212266,roughness:.9}));s.castShadow=!0,t.add(s);let r=new Qe({map:this.tex,roughness:.85,side:$e,transparent:!1,alphaTest:.5});this.m=[],this.got=Array(8).fill(0);for(let o=0;o<8;o++){let a=new Bn(.98,1.02,6,6);a.translate(0,-.5,0);let j=a.attributes.uv;for(let h=0;h<j.count;h++)j.setXY(h,(j.getX(h)*.98+.01+o%4)/4,(j.getY(h)*.98+.01+(o<4?1:0))/2);let l=new oe(a,r);l.position.copy(this.at(.115+o/7*.76)),l.castShadow=!0,t.add(l),this.m.push({m:l,spin:0,s:1,v:0}),this.draw(o)}this.tex.needsUpdate=!0}world(t){return this.m[t].m.position}open(t,e){return this.got[t]?!1:(this.got[t]=1,e?(this.draw(t),this.tex.needsUpdate=!0):this.m[t].spin=1e-4,!0)}step(t,e){this.m.forEach((n,s)=>{let r=0;if(n.spin>0){let o=n.spin;n.spin+=t*1.25,o<.42&&n.spin>=.42&&(this.draw(s),this.tex.needsUpdate=!0),r=lj.io(He(n.spin))*ce*2,n.m.scale.setScalar(1+.45*Math.sin(He(n.spin)*Math.PI)),n.spin>=1.3&&(n.spin=0,n.m.scale.setScalar(1))}n.m.rotation.set(-.18+.09*Math.sin(e*1.4+s*.8),r,.05*Math.sin(e*1.1+s*1.3))})}draw(t){let e=this.g,n=this.got[t],s=t%4*Zi,r=t<4?0:Zi;e.save(),e.setTransform(1,0,0,1,s,r),e.clearRect(0,0,Zi,Zi);let o=["#bfe8a0","#ffd9a0","#a9e3f2","#fbe3cf","#ffc9d6","#d8c7f5","#c9d8f2","#fff0a8"][t];e.beginPath(),e.moveTo(10,4),e.lineTo(246,4),e.lineTo(246,206),e.quadraticCurveTo(128,296,10,206),e.closePath(),e.fillStyle=n?o:"#f3ead9",e.fill(),e.lineWidth=12,e.strokeStyle=n?"#ffffff":"#ded0b8",e.stroke(),e.translate(128,118),this.icon(e,t,n),e.restore()}icon(t,e,n){let s=c=>n?c:"#cdbda3",r=(c,u,m,x,d,p=0)=>{t.fillStyle=s(d),t.beginPath(),t.ellipse(c,u,m,x,p,0,7),t.fill()},o=(c,u)=>{t.fillStyle=s(u),t.beginPath(),c.forEach((m,x)=>t[x?"lineTo":"moveTo"](m[0],m[1])),t.fill()},a=(c,u,m,x=1)=>{if(n){t.fillStyle="#33201f";for(let d of[-1,1])t.beginPath(),t.ellipse(c+d*15*m,u,5.5*m,7.5*m,0,0,7),t.fill();t.strokeStyle="#33201f",t.lineWidth=4.5*m,t.lineCap="round",t.beginPath(),t.arc(c,u+5*m,8*m,.2,Math.PI-.2),t.stroke()}},j=(c,u,m)=>{t.fillStyle=s("#fff"),t.beginPath();for(let x=0;x<=60;x++){let d=x/60*ce,p=1+.1*Math.sin(d*5+1);t.lineTo(Math.cos(d)*u*p,c+Math.sin(d)*m*p)}t.fill()},l="#ffb81f",h=()=>{n||(t.strokeStyle="#f3ead9",t.lineWidth=7,t.stroke())},f=(c,u,m,x="#fff8ea")=>o([[-36,0],[-24,-10],[-12,2],[0,-10],[12,2],[24,-10],[36,0],[30,-26],[14,-44],[-14,-44],[-30,-26]].map(d=>[c+d[0]*m,u+d[1]*m]),x);if(e===0){j(46,86,26),r(0,12,50,46,l),h(),a(0,10,1.1);for(let[c,u]of[[-84,10],[84,4],[70,56]]){for(let m=0;m<5;m++)r(c+Math.cos(m*1.257)*10,u+Math.sin(m*1.257)*10,8,8,"#ff8fb0");r(c,u,6,6,"#fff3a0")}}if(e===1){j(30,92,46),r(0,14,44,38,l),h(),o([[-42,0],[-4,0],[-8,20],[-34,20]],"#3a3350"),o([[42,0],[4,0],[8,20],[34,20]],"#3a3350"),r(74,-66,20,20,"#ff8a3c");for(let c=0;c<8;c++){let u=c/8*ce;r(74+Math.cos(u)*32,-66+Math.sin(u)*32,5,5,"#ff8a3c")}}if(e===2){r(0,-4,42,40,l),h(),a(0,-8,1),t.lineWidth=24;for(let c=0;c<10;c++)t.strokeStyle=s(c%2?"#fff":"#ff6a7d"),t.beginPath(),t.ellipse(0,30,62,22,0,c*.628,c*.628+.63),t.stroke();t.strokeStyle=s("#3aa9cf"),t.lineWidth=9;for(let c of[66,84]){t.beginPath();for(let u=-90;u<=90;u+=6)t.lineTo(u,c+6*Math.sin(u*.12+c));t.stroke()}}if(e===3){for(let[c,u,m]of[[-46,6,26],[46,6,26],[0,-14,34],[-26,-10,28],[26,-10,28]])r(c,u,m,m,"#fff");r(-60,32,22,11,"#8a5f54",-.3),r(60,32,22,11,"#8a5f54",.3),r(0,40,44,42,"#8a5f54"),h(),a(0,34,1.1),r(0,-46,34,28,l),h(),a(0,-50,.7)}if(e===4&&(r(0,34,58,54,"#fffaf0"),h(),o([[-9,40],[9,40],[0,58]],"#f7a531"),n&&a(0,26,.9),r(0,-36,38,32,l),h(),a(0,-40,.75),r(-8,64,8,11,"#f0523f"),r(8,64,8,11,"#f0523f")),e===5&&(o([[-20,-96],[66,-96],[60,96],[-34,96]],"#b98457"),t.fillStyle=s("#fff"),t.beginPath(),t.moveTo(-14,-74),t.lineTo(26,-74),t.lineTo(34,20),t.lineTo(-22,20),t.fill(),r(6,30,44,42,l),h(),a(6,28,1)),e===6&&(o([[-86,92],[-40,18],[0,64],[40,18],[86,92]],"#9a97b8"),r(-46,6,34,26,"#fff8ea",-.5),r(46,6,34,26,"#fff8ea",.5),r(0,-10,40,38,l),h(),a(0,-8,.95),o([[-40,-30],[40,-30],[40,-18],[-40,-18]],"#fff"),r(0,-24,8,8,"#ff4b4b"),n)){t.strokeStyle="#ffd23c",t.lineWidth=7;for(let c=0;c<7;c++){let u=-Math.PI*(.1+c*.133);t.beginPath(),t.moveTo(Math.cos(u)*62,-14+Math.sin(u)*58),t.lineTo(Math.cos(u)*88,-14+Math.sin(u)*84),t.stroke()}}if(e===7){for(let c=0;c<12;c++){let u=c/12*ce,m=c%2?84:66;r(Math.cos(u)*m,Math.sin(u)*m*.95,9,9,["#ff6f91","#ffb81f","#5cc6e8","#9ad45c"][c%4])}r(0,0,40,50,"#f5b921"),h(),n&&r(-14,-20,9,13,"#fff3b0",.5)}}};var wn=new mr({canvas:document.getElementById("c"),antialias:!0,powerPreference:"high-performance"});wn.setPixelRatio(Math.min(devicePixelRatio,2));wn.setSize(innerWidth,innerHeight,!1);wn.toneMapping=Ja;wn.toneMappingExposure=1;wn.shadowMap.enabled=!0;wn.shadowMap.type=Ka;var Yn=new Yi;Yn.environment=Zl(wn);Yn.environmentIntensity=.55;var dj=new Ae(28,innerWidth/innerHeight,1,140),ec=19,nc=.565;dj.position.set(0,.6+ec*Math.sin(nc),.3+ec*Math.cos(nc));dj.lookAt(0,.6,.3);var En=new br(16773330,2.9);En.position.set(-6,11,7.5);En.castShadow=!0;En.shadow.mapSize.set(2048,2048);Object.assign(En.shadow.camera,{left:-10,right:10,top:8,bottom:-7,near:1,far:30});En.shadow.bias=-6e-4;En.shadow.normalBias=.03;En.shadow.radius=3;Yn.add(En,En.target);Yn.add(new yr(13625087,12175754,.75));var gm=tc(Yn),$s=new Dr(Yn),ic=new Pr(Yn);ic.ring(-1.5,-.4,[16748464,16777215,16766556]);ic.step(2);$s.got[0]=$s.got[3]=1;$s.draw(0);$s.draw(3);var Or=0,sc=()=>{Or+=1/60,di.t.value=Or,gm.tick.forEach(i=>i(1/60,Or)),$s.step(1/60,Or),wn.render(Yn,dj)};sc();window.__game={ready:!0,frame:sc,info:()=>wn.info.render};
